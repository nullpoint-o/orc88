import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import type { BloomEffect } from 'postprocessing';
import gsap from 'gsap';
import Particles, { ParticlesProvider } from '@tsparticles/react';
import type { Container as TsParticlesContainer, Engine as TsParticlesEngine, ISourceOptions } from '@tsparticles/engine';
import { loadSlim } from '@tsparticles/slim';

/* ============================================================================
 * PARÁMETROS EDITABLES DEL FONDO ANIMADO (ajusta aquí intensidad y estética)
 * ============================================================================ */
export const BACKGROUND_CONFIG = {
  /** Opacidad de la capa animada */
  canvasOpacity: 0.88,

  /** Suave desenfoque óptico aplicado solo al fondo animado (en px) */
  canvasBlurPx: 0.75,

  /** Velo oscuro muy sutil para mantener el fondo profundo sin apagar el brillo de líneas y nodos */
  darkOverlayColor: 'rgba(2, 10, 24, 0.12)',

  /** Número total de nodos en escritorio y en móvil/equipos lentos */
  nodeCount: 96,
  lowPowerNodeCount: 48,

  /** Velocidad de deriva orgánica de los nodos (lenta y suave) */
  speed: 0.13,

  /** Distancia máxima 3D para enlazar dos nodos y máximo de vecinos (2–4) */
  maxLinkDistance: 3.45,
  maxNeighborsPerNode: 4,

  /** Opacidad base de las líneas de la red */
  linkOpacity: 0.78,

  /** Postprocesado selectivo (Bloom mipmapBlur) que ilumina y difumina solo líneas y nodos */
  bloomEnabled: true,
  bloomIntensity: 1.55,
  bloomThreshold: 0.34,
  bloomRadius: 0.74,
  bloomPulseBoost: 0.38,

  /** Intensidad del parallax del ratón y avance suave de cámara en el pulso */
  parallaxIntensity: 0.35,
  cameraPulsePush: 0.28,

  /** Esferas/discos bokeh sutiles flotando en profundidad */
  bokehCount: 10,

  /** Paleta: fondo muy oscuro + líneas y nodos turquesa/azul eléctrico luminosos */
  colors: {
    bgEdge: '#010711',
    bgCenter: '#031324',
    nodeCyan: '#00E2EC',
    nodeBlue: '#4DA6FF',
    nodeWhite: '#9DF0FA',
    bokehCyan: '#009AA6',
    bokehBlue: '#1B66AB',
  },
} as const;

export interface BackgroundHandle {
  triggerPulse: () => void;
}

export interface BackgroundProps {
  visible: boolean;
}

interface WebGLCapability {
  supported: boolean;
  isSoftwareGl: boolean;
}

function detectWebGLCapability(): WebGLCapability {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: true };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2', { powerPreference: 'high-performance' }) as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      return { supported: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) || '');
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

const initTsParticlesEngine = async (engine: TsParticlesEngine): Promise<void> => {
  await loadSlim(engine);
};

/* Determinismo ligero para la distribución inicial de nodos y bokeh */
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/* Ruido orgánico suave 3D libre de asignaciones en memoria para la deriva */
function organicOffset(seed: number, freq: number, t: number): number {
  return (
    Math.sin(t * freq + seed) * 0.58 +
    Math.cos(t * freq * 0.63 + seed * 1.71) * 0.3 +
    Math.sin(t * freq * 1.41 - seed * 0.87) * 0.12
  );
}

/* ============================================================================
 * SHADERS GLSL (Backdrop FBM, Nodos con falloff circular, Bokeh suave)
 * ============================================================================ */

const BACKDROP_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BACKDROP_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform vec2 uParallax;
  uniform vec3 uColorEdge;
  uniform vec3 uColorCenter;
  varying vec2 vUv;

  // Simplex 2D Noise
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
    vec2 i = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);
    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;
    i = mod289(i);
    vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
    vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
    m = m * m;
    m = m * m;
    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;
    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 3; i++) {
      v += a * snoise(p);
      p = rot * p * 2.04 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 centered = (vUv - 0.5) * vec2(1.42, 1.15) - uParallax * 0.035;
    float radial = clamp(1.0 - length(centered), 0.0, 1.0);
    float coreGrad = smoothstep(0.0, 0.92, radial);

    vec2 noiseUv = vUv * 2.3 + vec2(uTime * 0.018, -uTime * 0.013) - uParallax * 0.04;
    float fogNoise = fbm(noiseUv) * 0.5 + 0.5;
    float breath = 0.5 + 0.5 * sin(uTime * 0.35);

    vec3 baseCol = mix(uColorEdge, uColorCenter, coreGrad * (0.86 + 0.14 * breath));
    vec3 mistTint = vec3(0.012, 0.075, 0.14);
    baseCol = mix(baseCol, mistTint, fogNoise * 0.16 * (0.35 + 0.65 * coreGrad));
    baseCol += uColorCenter * (uPulse * 0.08 * (0.35 + 0.65 * coreGrad));

    gl_FragColor = vec4(baseCol, 1.0);
  }
`;

const NODE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPulse;
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;
  attribute float aPulseAmp;
  attribute float aHero;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(1.0, -mvPosition.z);

    float twinkle = 1.0 + aPulseAmp * 0.22 * sin(uTime * 1.1 + aPhase);
    float pulseBoost = 1.0 + uPulse * 0.18;

    gl_PointSize = clamp(aSize * twinkle * pulseBoost * uPixelRatio * (15.5 / dist), 3.0, 34.0);
    gl_Position = projectionMatrix * mvPosition;

    // Atenuación por profundidad y atenuación extra en zona central/título
    float depthFade = smoothstep(23.5, 9.0, dist);
    float centerDist = length(vec2(position.x / 4.2, (position.y - 0.5) / 2.6));
    float centerFade = smoothstep(0.55, 1.35, centerDist);

    // Emisión HDR (> 1.0) solo en nodos para disparar Bloom selectivo sin aclarar el fondo
    vColor = aColor * (1.85 + aHero * 0.85 + uPulse * 0.38) * twinkle * (0.45 + 0.55 * centerFade);
    vAlpha = clamp(depthFade * (0.42 + 0.58 * centerFade), 0.16, 0.98);
  }
`;

const NODE_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv) * 2.0;
    if (d > 1.0) discard;

    // Núcleo luminoso + halo suave difuminado
    float core = exp(-d * d * 4.2);
    float softHalo = pow(max(0.0, 1.0 - d), 1.8) * 0.56;
    float intensity = core + softHalo;

    gl_FragColor = vec4(vColor * intensity, clamp(intensity * vAlpha, 0.0, 1.0));
  }
`;

const BOKEH_VERTEX_SHADER = /* glsl */ `
  uniform float uPixelRatio;
  uniform float uTime;
  attribute float aSize;
  attribute vec3 aColor;
  attribute float aAlpha;
  attribute float aPhase;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(1.0, -mvPosition.z);
    float shimmer = 0.88 + 0.12 * sin(uTime * 0.55 + aPhase);
    gl_PointSize = clamp(aSize * uPixelRatio * (14.0 / dist), 18.0, 340.0);
    gl_Position = projectionMatrix * mvPosition;
    vColor = aColor;
    vAlpha = aAlpha * shimmer * smoothstep(24.0, 10.0, dist);
  }
`;

const BOKEH_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv) * 2.0;
    if (d > 1.0) discard;

    // Disco óptico desenfocado con borde cremoso
    float softDisc = smoothstep(1.0, 0.18, d);
    float softCore = exp(-d * d * 2.6);
    float alpha = (softDisc * 0.55 + softCore * 0.45) * vAlpha;
    gl_FragColor = vec4(vColor, alpha);
  }
`;

/* ============================================================================
 * ESCENA 3D PLEXUS + BOKEH + POSTPROCESADO BLOOM / VIGNETTE
 * ============================================================================ */

interface ContainerBounds {
  width: number;
  height: number;
  left: number;
  top: number;
}

interface PlexusSceneProps {
  activeNodeCount: number;
  bloomEnabled: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
  isSoftwareGl: boolean;
  isPaused: boolean;
  containerBoundsRef: React.MutableRefObject<ContainerBounds>;
  parallaxRef: React.MutableRefObject<{ x: number; y: number }>;
  pulseStateRef: React.MutableRefObject<{ bloomBoost: number; camPush: number }>;
  onFramePerformanceSample: (delta: number) => void;
}

const PlexusScene: React.FC<PlexusSceneProps> = ({
  activeNodeCount,
  bloomEnabled,
  reducedMotion,
  isMobile,
  isSoftwareGl,
  isPaused,
  containerBoundsRef,
  parallaxRef,
  pulseStateRef,
  onFramePerformanceSample,
}) => {
  const { camera, gl, invalidate } = useThree();
  const backdropMatRef = useRef<THREE.ShaderMaterial>(null);
  const nodeMatRef = useRef<THREE.ShaderMaterial>(null);
  const bokehMatRef = useRef<THREE.ShaderMaterial>(null);
  const plexusGroupRef = useRef<THREE.Group>(null);
  const bokehGroupRef = useRef<THREE.Group>(null);
  const bloomRef = useRef<BloomEffect>(null);

  const maxNodes = BACKGROUND_CONFIG.nodeCount;
  const maxNeighbors = BACKGROUND_CONFIG.maxNeighborsPerNode;
  const maxSegments = maxNodes * maxNeighbors;

  // Pre-alocar buffers y estructuras espaciales fuera del loop por frame
  const simData = useMemo(() => {
    const rand = createSeededRandom(20261211);
    const colCyan = new THREE.Color(BACKGROUND_CONFIG.colors.nodeCyan);
    const colBlue = new THREE.Color(BACKGROUND_CONFIG.colors.nodeBlue);
    const colWhite = new THREE.Color(BACKGROUND_CONFIG.colors.nodeWhite);

    const homePositions = new Float32Array(maxNodes * 3);
    const driftPhases = new Float32Array(maxNodes * 3);
    const driftFreqs = new Float32Array(maxNodes * 3);
    const nodePositions = new Float32Array(maxNodes * 3);
    const nodeColors = new Float32Array(maxNodes * 3);
    const nodeSizes = new Float32Array(maxNodes);
    const nodePhases = new Float32Array(maxNodes);
    const nodePulseAmps = new Float32Array(maxNodes);
    const nodeHeroes = new Float32Array(maxNodes);

    for (let i = 0; i < maxNodes; i++) {
      // Distribución concentrada en laterales y esquinas; centro y franja superior del título limpios
      const band = rand();
      let x = 0;
      let y = 0;
      let z = 0;

      if (band < 0.46) {
        // Banda izquierda + esquinas izquierdas
        const edgeBias = Math.pow(rand(), 0.72);
        x = -3.3 - edgeBias * 6.4;
        y = (rand() - 0.5) * 9.8;
        z = -5.2 + rand() * 6.5;
      } else if (band < 0.92) {
        // Banda derecha + esquinas derechas
        const edgeBias = Math.pow(rand(), 0.72);
        x = 3.3 + edgeBias * 6.4;
        y = (rand() - 0.5) * 9.8;
        z = -5.2 + rand() * 6.5;
      } else {
        // Pocos nodos muy tenues en esquinas inferiores exteriores (nunca encima del título)
        const side = rand() < 0.5 ? -1 : 1;
        x = side * (2.6 + rand() * 4.2);
        y = -(2.8 + rand() * 2.1);
        z = -6.8 + rand() * 3.0;
      }

      homePositions[i * 3] = x;
      homePositions[i * 3 + 1] = y;
      homePositions[i * 3 + 2] = z;

      nodePositions[i * 3] = x;
      nodePositions[i * 3 + 1] = y;
      nodePositions[i * 3 + 2] = z;

      driftPhases[i * 3] = rand() * Math.PI * 2;
      driftPhases[i * 3 + 1] = rand() * Math.PI * 2;
      driftPhases[i * 3 + 2] = rand() * Math.PI * 2;

      driftFreqs[i * 3] = 0.2 + rand() * 0.24;
      driftFreqs[i * 3 + 1] = 0.18 + rand() * 0.22;
      driftFreqs[i * 3 + 2] = 0.14 + rand() * 0.18;

      const heroRoll = rand();
      const isHero = heroRoll > 0.9 ? 1.0 : 0.0;
      const isMedium = !isHero && heroRoll > 0.62;

      nodeHeroes[i] = isHero;
      nodeSizes[i] = isHero ? 10.5 + rand() * 3.5 : isMedium ? 7.0 + rand() * 2.5 : 4.5 + rand() * 2.2;
      nodePhases[i] = rand() * Math.PI * 2;
      nodePulseAmps[i] = isHero ? 0.55 : rand() > 0.6 ? 0.35 : 0.1;

      const colorRoll = rand();
      let chosen = colCyan;
      if (colorRoll < 0.55) {
        chosen = colCyan;
      } else if (colorRoll < 0.9) {
        chosen = colBlue;
      } else {
        chosen = colWhite;
      }

      nodeColors[i * 3] = chosen.r;
      nodeColors[i * 3 + 1] = chosen.g;
      nodeColors[i * 3 + 2] = chosen.b;
    }

    const linePositions = new Float32Array(maxSegments * 6);
    const lineColors = new Float32Array(maxSegments * 6);
    const edgeSeen = new Uint8Array(maxNodes * maxNodes);
    const bestIdx = new Int32Array(maxNeighbors);
    const bestDistSq = new Float32Array(maxNeighbors);

    // Geometría de puntos
    const pointsGeometry = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(nodePositions, 3);
    posAttr.setUsage(THREE.DynamicDrawUsage);
    pointsGeometry.setAttribute('position', posAttr);
    pointsGeometry.setAttribute('aColor', new THREE.BufferAttribute(nodeColors, 3));
    pointsGeometry.setAttribute('aSize', new THREE.BufferAttribute(nodeSizes, 1));
    pointsGeometry.setAttribute('aPhase', new THREE.BufferAttribute(nodePhases, 1));
    pointsGeometry.setAttribute('aPulseAmp', new THREE.BufferAttribute(nodePulseAmps, 1));
    pointsGeometry.setAttribute('aHero', new THREE.BufferAttribute(nodeHeroes, 1));

    // Geometría de enlaces
    const linesGeometry = new THREE.BufferGeometry();
    const linePosAttr = new THREE.BufferAttribute(linePositions, 3);
    linePosAttr.setUsage(THREE.DynamicDrawUsage);
    const lineColAttr = new THREE.BufferAttribute(lineColors, 3);
    lineColAttr.setUsage(THREE.DynamicDrawUsage);
    linesGeometry.setAttribute('position', linePosAttr);
    linesGeometry.setAttribute('color', lineColAttr);

    // Capa Bokeh discreta en laterales profundos
    const bokehCount = BACKGROUND_CONFIG.bokehCount;
    const bokehHome = new Float32Array(bokehCount * 3);
    const bokehPos = new Float32Array(bokehCount * 3);
    const bokehColors = new Float32Array(bokehCount * 3);
    const bokehSizes = new Float32Array(bokehCount);
    const bokehAlphas = new Float32Array(bokehCount);
    const bokehPhases = new Float32Array(bokehCount);
    const bokehCyan = new THREE.Color(BACKGROUND_CONFIG.colors.bokehCyan);
    const bokehBlue = new THREE.Color(BACKGROUND_CONFIG.colors.bokehBlue);

    for (let i = 0; i < bokehCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const bx = side * (3.6 + rand() * 6.0) + (rand() - 0.5) * 1.0;
      const by = (rand() - 0.5) * 9.0;
      const bz = -9.0 + rand() * 5.2;

      bokehHome[i * 3] = bx;
      bokehHome[i * 3 + 1] = by;
      bokehHome[i * 3 + 2] = bz;
      bokehPos[i * 3] = bx;
      bokehPos[i * 3 + 1] = by;
      bokehPos[i * 3 + 2] = bz;

      bokehSizes[i] = 90 + rand() * 95;
      bokehAlphas[i] = 0.035 + rand() * 0.045;
      bokehPhases[i] = rand() * Math.PI * 2;
      const c = rand() < 0.55 ? bokehCyan : bokehBlue;
      bokehColors[i * 3] = c.r;
      bokehColors[i * 3 + 1] = c.g;
      bokehColors[i * 3 + 2] = c.b;
    }

    const bokehGeometry = new THREE.BufferGeometry();
    const bokehPosAttr = new THREE.BufferAttribute(bokehPos, 3);
    bokehPosAttr.setUsage(THREE.DynamicDrawUsage);
    bokehGeometry.setAttribute('position', bokehPosAttr);
    bokehGeometry.setAttribute('aColor', new THREE.BufferAttribute(bokehColors, 3));
    bokehGeometry.setAttribute('aSize', new THREE.BufferAttribute(bokehSizes, 1));
    bokehGeometry.setAttribute('aAlpha', new THREE.BufferAttribute(bokehAlphas, 1));
    bokehGeometry.setAttribute('aPhase', new THREE.BufferAttribute(bokehPhases, 1));

    // Cuadrícula espacial reutilizable para búsqueda eficiente de enlaces
    const gridCols = 12;
    const gridRows = 8;
    const gridSlices = 6;
    const totalCells = gridCols * gridRows * gridSlices;
    const gridHead = new Int32Array(totalCells);
    const gridNext = new Int32Array(maxNodes);

    return {
      homePositions,
      driftPhases,
      driftFreqs,
      nodePositions,
      nodeColors,
      linePositions,
      lineColors,
      edgeSeen,
      bestIdx,
      bestDistSq,
      pointsGeometry,
      linesGeometry,
      bokehCount,
      bokehHome,
      bokehPos,
      bokehPhases,
      bokehGeometry,
      gridCols,
      gridRows,
      gridSlices,
      gridHead,
      gridNext,
    };
  }, [maxNodes, maxNeighbors, maxSegments]);

  // Materiales y geometría backdrop con limpieza explícita al desmontar
  const backdropGeometry = useMemo(() => new THREE.PlaneGeometry(54, 34), []);
  const backdropMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPulse: { value: 0 },
          uParallax: { value: new THREE.Vector2(0, 0) },
          uColorEdge: { value: new THREE.Color(BACKGROUND_CONFIG.colors.bgEdge) },
          uColorCenter: { value: new THREE.Color(BACKGROUND_CONFIG.colors.bgCenter) },
        },
        vertexShader: BACKDROP_VERTEX_SHADER,
        fragmentShader: BACKDROP_FRAGMENT_SHADER,
        depthWrite: false,
      }),
    [],
  );

  const nodeMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
          uPulse: { value: 0 },
        },
        vertexShader: NODE_VERTEX_SHADER,
        fragmentShader: NODE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const lineMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: BACKGROUND_CONFIG.linkOpacity,
        depthWrite: false,
        toneMapped: false,
        blending: THREE.AdditiveBlending,
        fog: true,
      }),
    [],
  );

  const bokehMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
        },
        vertexShader: BOKEH_VERTEX_SHADER,
        fragmentShader: BOKEH_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      simData.pointsGeometry.dispose();
      simData.linesGeometry.dispose();
      simData.bokehGeometry.dispose();
      backdropGeometry.dispose();
      backdropMaterial.dispose();
      nodeMaterial.dispose();
      lineMaterial.dispose();
      bokehMaterial.dispose();
    };
  }, [
    simData,
    backdropGeometry,
    backdropMaterial,
    nodeMaterial,
    lineMaterial,
    bokehMaterial,
  ]);

  const simTimeRef = useRef(0);
  const initializedStaticRef = useRef(false);

  const updateNetworkGeometry = useCallback(
    (t: number, count: number) => {
      const {
        homePositions,
        driftPhases,
        driftFreqs,
        nodePositions,
        nodeColors,
        linePositions,
        lineColors,
        edgeSeen,
        bestIdx,
        bestDistSq,
        pointsGeometry,
        linesGeometry,
        bokehCount,
        bokehHome,
        bokehPos,
        bokehPhases,
        bokehGeometry,
        gridCols,
        gridRows,
        gridSlices,
        gridHead,
        gridNext,
      } = simData;

      const maxDist = BACKGROUND_CONFIG.maxLinkDistance;
      const maxDistSq = maxDist * maxDist;
      const cellSize = maxDist;

      // 1. Actualizar posiciones de nodos e insertarlos en la cuadrícula espacial
      gridHead.fill(-1);
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const dx = organicOffset(driftPhases[i3], driftFreqs[i3], t) * 0.55;
        const dy = organicOffset(driftPhases[i3 + 1], driftFreqs[i3 + 1], t) * 0.48;
        const dz = organicOffset(driftPhases[i3 + 2], driftFreqs[i3 + 2], t) * 0.36;

        const px = homePositions[i3] + dx;
        const py = homePositions[i3 + 1] + dy;
        const pz = homePositions[i3 + 2] + dz;

        nodePositions[i3] = px;
        nodePositions[i3 + 1] = py;
        nodePositions[i3 + 2] = pz;

        const cx = Math.max(0, Math.min(gridCols - 1, Math.floor((px + 12) / cellSize)));
        const cy = Math.max(0, Math.min(gridRows - 1, Math.floor((py + 8) / cellSize)));
        const cz = Math.max(0, Math.min(gridSlices - 1, Math.floor((pz + 8) / cellSize)));
        const cellIndex = (cz * gridRows + cy) * gridCols + cx;

        gridNext[i] = gridHead[cellIndex];
        gridHead[cellIndex] = i;
      }

      // 2. Enlazar cada nodo con sus 2–4 vecinos más cercanos dentro de maxLinkDistance
      edgeSeen.fill(0);
      let segmentCursor = 0;

      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const ax = nodePositions[i3];
        const ay = nodePositions[i3 + 1];
        const az = nodePositions[i3 + 2];

        const cx = Math.max(0, Math.min(gridCols - 1, Math.floor((ax + 12) / cellSize)));
        const cy = Math.max(0, Math.min(gridRows - 1, Math.floor((ay + 8) / cellSize)));
        const cz = Math.max(0, Math.min(gridSlices - 1, Math.floor((az + 8) / cellSize)));

        for (let k = 0; k < maxNeighbors; k++) {
          bestIdx[k] = -1;
          bestDistSq[k] = maxDistSq;
        }

        const zMin = Math.max(0, cz - 1);
        const zMax = Math.min(gridSlices - 1, cz + 1);
        const yMin = Math.max(0, cy - 1);
        const yMax = Math.min(gridRows - 1, cy + 1);
        const xMin = Math.max(0, cx - 1);
        const xMax = Math.min(gridCols - 1, cx + 1);

        for (let nz = zMin; nz <= zMax; nz++) {
          for (let ny = yMin; ny <= yMax; ny++) {
            for (let nx = xMin; nx <= xMax; nx++) {
              const cellIdx = (nz * gridRows + ny) * gridCols + nx;
              let j = gridHead[cellIdx];
              while (j !== -1) {
                if (j !== i) {
                  const j3 = j * 3;
                  const vx = nodePositions[j3] - ax;
                  const vy = nodePositions[j3 + 1] - ay;
                  const vz = nodePositions[j3 + 2] - az;
                  const dSq = vx * vx + vy * vy + vz * vz;
                  if (dSq < bestDistSq[maxNeighbors - 1]) {
                    let insertAt = maxNeighbors - 1;
                    while (insertAt > 0 && dSq < bestDistSq[insertAt - 1]) {
                      bestDistSq[insertAt] = bestDistSq[insertAt - 1];
                      bestIdx[insertAt] = bestIdx[insertAt - 1];
                      insertAt--;
                    }
                    bestDistSq[insertAt] = dSq;
                    bestIdx[insertAt] = j;
                  }
                }
                j = gridNext[j];
              }
            }
          }
        }

        for (let k = 0; k < maxNeighbors; k++) {
          const j = bestIdx[k];
          if (j === -1) break;
          const pairKeyA = i * maxNodes + j;
          if (edgeSeen[pairKeyA]) continue;
          edgeSeen[pairKeyA] = 1;
          edgeSeen[j * maxNodes + i] = 1;

          const j3 = j * 3;
          const bx = nodePositions[j3];
          const by = nodePositions[j3 + 1];
          const bz = nodePositions[j3 + 2];

          const dist = Math.sqrt(bestDistSq[k]);
          const distFade = Math.pow(1 - dist / maxDist, 1.35);

          // Atenuar enlaces que cruzan el centro para mantener máxima legibilidad del texto
          const midX = (ax + bx) * 0.5;
          const midY = (ay + by) * 0.5;
          const centerNorm = Math.hypot(midX / 4.2, midY / 2.8);
          const centerAtten = Math.min(1, 0.2 + Math.max(0, centerNorm - 0.35) * 0.95);
          const alpha = distFade * centerAtten;

          const v6 = segmentCursor * 6;
          linePositions[v6] = ax;
          linePositions[v6 + 1] = ay;
          linePositions[v6 + 2] = az;
          linePositions[v6 + 3] = bx;
          linePositions[v6 + 4] = by;
          linePositions[v6 + 5] = bz;

          // Emisión HDR en enlaces para que también reciban el bloom y blur suave
          const lineHdrBoost = 1.95;
          const lineStrength = alpha * lineHdrBoost;

          lineColors[v6] = nodeColors[i3] * lineStrength;
          lineColors[v6 + 1] = nodeColors[i3 + 1] * lineStrength;
          lineColors[v6 + 2] = nodeColors[i3 + 2] * lineStrength;
          lineColors[v6 + 3] = nodeColors[j3] * lineStrength;
          lineColors[v6 + 4] = nodeColors[j3 + 1] * lineStrength;
          lineColors[v6 + 5] = nodeColors[j3 + 2] * lineStrength;

          segmentCursor++;
          if (segmentCursor >= maxSegments) break;
        }
        if (segmentCursor >= maxSegments) break;
      }

      const posAttr = pointsGeometry.getAttribute('position') as THREE.BufferAttribute;
      posAttr.needsUpdate = true;
      pointsGeometry.setDrawRange(0, count);

      const linePosAttr = linesGeometry.getAttribute('position') as THREE.BufferAttribute;
      const lineColAttr = linesGeometry.getAttribute('color') as THREE.BufferAttribute;
      linePosAttr.needsUpdate = true;
      lineColAttr.needsUpdate = true;
      linesGeometry.setDrawRange(0, segmentCursor * 2);

      // 3. Flotación lenta de esferas bokeh en distintas profundidades
      for (let i = 0; i < bokehCount; i++) {
        const i3 = i * 3;
        const phase = bokehPhases[i];
        bokehPos[i3] = bokehHome[i3] + Math.sin(t * 0.14 + phase) * 0.65;
        bokehPos[i3 + 1] = bokehHome[i3 + 1] + Math.cos(t * 0.11 + phase * 1.3) * 0.55;
        bokehPos[i3 + 2] = bokehHome[i3 + 2] + Math.sin(t * 0.09 + phase * 0.7) * 0.35;
      }
      const bokehPosAttr = bokehGeometry.getAttribute('position') as THREE.BufferAttribute;
      bokehPosAttr.needsUpdate = true;
    },
    [maxNeighbors, maxNodes, maxSegments, simData],
  );

  // Sincronizar tamaño del renderer con el contenedor real (getBoundingClientRect) y pixel ratio
  useEffect(() => {
    const syncRendererSize = () => {
      const parentEl = gl.domElement.parentElement;
      const rect = parentEl?.getBoundingClientRect();
      const width = rect && rect.width > 0 ? rect.width : containerBoundsRef.current.width;
      const height = rect && rect.height > 0 ? rect.height : containerBoundsRef.current.height;
      const pr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      gl.setPixelRatio(pr);
      nodeMaterial.uniforms.uPixelRatio.value = pr;
      bokehMaterial.uniforms.uPixelRatio.value = pr;
      if (width > 0 && height > 0) {
        const aspect = width / height;
        if ('aspect' in camera && Math.abs((camera as THREE.PerspectiveCamera).aspect - aspect) > 0.001) {
          (camera as THREE.PerspectiveCamera).aspect = aspect;
          (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
        }
        gl.setSize(width, height, false);
      }
      invalidate();
    };

    syncRendererSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncRendererSize) : null;
    if (ro && gl.domElement.parentElement) {
      ro.observe(gl.domElement.parentElement);
    }
    window.addEventListener('resize', syncRendererSize);
    document.addEventListener('fullscreenchange', syncRendererSize);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncRendererSize);
      document.removeEventListener('fullscreenchange', syncRendererSize);
    };
  }, [gl, camera, containerBoundsRef, isSoftwareGl, nodeMaterial, bokehMaterial, invalidate]);

  // Inicializar primer fotograma limpio (incluyendo prefers-reduced-motion estático)
  useEffect(() => {
    if (!initializedStaticRef.current || reducedMotion) {
      updateNetworkGeometry(simTimeRef.current, activeNodeCount);
      initializedStaticRef.current = true;
    }
  }, [activeNodeCount, reducedMotion, updateNetworkGeometry]);

  // Loop pausado en WebGL por software para no competir con las transiciones GSAP
  useEffect(() => {
    if (!isSoftwareGl || isPaused || reducedMotion) return;
    let cancelled = false;
    let timerId = 0;

    const scheduleNext = () => {
      if (cancelled) return;
      timerId = window.setTimeout(() => {
        if (cancelled) return;
        invalidate();
        scheduleNext();
      }, 75);
    };
    invalidate();
    scheduleNext();

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [isSoftwareGl, isPaused, reducedMotion, invalidate]);

  // Trigger a clean render frame when switching back to active or on reduced-motion init
  useEffect(() => {
    if (!isPaused) {
      invalidate();
    }
  }, [isPaused, activeNodeCount, invalidate]);

  const lastTickRef = useRef<number>(typeof performance !== 'undefined' ? performance.now() : 0);

  useFrame((_, rawDelta) => {
    const now = performance.now();
    const measuredDelta = isSoftwareGl ? Math.min((now - lastTickRef.current) / 1000, 0.12) : Math.min(rawDelta, 0.1);
    lastTickRef.current = now;
    onFramePerformanceSample(rawDelta);

    if (!reducedMotion) {
      simTimeRef.current += measuredDelta * BACKGROUND_CONFIG.speed;
    }
    const t = simTimeRef.current;

    // Parallax: ratón suavizado con GSAP quickTo respecto al recuadro de la diapositiva
    let px = parallaxRef.current.x;
    let py = parallaxRef.current.y;
    if (isMobile && !reducedMotion) {
      px = Math.sin(t * 0.45) * 0.4;
      py = Math.cos(t * 0.36) * 0.28;
    } else if (reducedMotion) {
      px = 0;
      py = 0;
    }

    const pStrength = BACKGROUND_CONFIG.parallaxIntensity;
    const pulse = pulseStateRef.current;

    // Cámara parallax + leve avance Z sincronizado con el pulso de transición
    camera.position.x = px * pStrength * 0.55;
    camera.position.y = py * pStrength * 0.36;
    camera.position.z = 12 - (reducedMotion ? 0 : pulse.camPush);
    camera.lookAt(px * pStrength * 0.15, py * pStrength * 0.1, -2);

    // Desplazamiento diferencial de capas centrado en el contenedor de la diapositiva
    if (plexusGroupRef.current) {
      plexusGroupRef.current.position.x = -px * pStrength * 0.32;
      plexusGroupRef.current.position.y = -py * pStrength * 0.22;
      plexusGroupRef.current.rotation.y = px * pStrength * 0.035;
      plexusGroupRef.current.rotation.x = -py * pStrength * 0.025;
    }
    if (bokehGroupRef.current) {
      bokehGroupRef.current.position.x = -px * pStrength * 0.18;
      bokehGroupRef.current.position.y = -py * pStrength * 0.12;
    }

    // Actualizar uniforms de shaders
    if (backdropMatRef.current) {
      backdropMatRef.current.uniforms.uTime.value = t / Math.max(0.05, BACKGROUND_CONFIG.speed);
      backdropMatRef.current.uniforms.uPulse.value = reducedMotion ? 0 : pulse.bloomBoost;
      backdropMatRef.current.uniforms.uParallax.value.set(px * pStrength, py * pStrength);
    }
    if (nodeMatRef.current) {
      nodeMatRef.current.uniforms.uTime.value = t / Math.max(0.05, BACKGROUND_CONFIG.speed);
      nodeMatRef.current.uniforms.uPulse.value = reducedMotion ? 0 : pulse.bloomBoost;
    }
    if (bokehMatRef.current) {
      bokehMatRef.current.uniforms.uTime.value = t / Math.max(0.05, BACKGROUND_CONFIG.speed);
    }

    // Pulso muy sutil del Bloom si está activado
    if (bloomRef.current) {
      bloomRef.current.intensity =
        BACKGROUND_CONFIG.bloomIntensity + (reducedMotion ? 0 : pulse.bloomBoost);
    }

    if (!reducedMotion) {
      updateNetworkGeometry(t, activeNodeCount);
    }
  });

  return (
    <>
      <fog attach="fog" args={[BACKGROUND_CONFIG.colors.bgEdge, 9.0, 23]} />

      {/* Fondo base profundo con niebla simplex/FBM animada */}
      <mesh position={[0, 0, -13]} geometry={backdropGeometry} frustumCulled={false}>
        <primitive object={backdropMaterial} ref={backdropMatRef} attach="material" />
      </mesh>

      {/* Capa bokeh muy sutil */}
      <group ref={bokehGroupRef}>
        <points geometry={simData.bokehGeometry} frustumCulled={false}>
          <primitive object={bokehMaterial} ref={bokehMatRef} attach="material" />
        </points>
      </group>

      {/* Red Plexus 3D discreta en laterales y esquinas */}
      <group ref={plexusGroupRef}>
        <lineSegments geometry={simData.linesGeometry} frustumCulled={false}>
          <primitive object={lineMaterial} attach="material" />
        </lineSegments>
        <points geometry={simData.pointsGeometry} frustumCulled={false}>
          <primitive object={nodeMaterial} ref={nodeMatRef} attach="material" />
        </points>
      </group>

      {/* Postprocesado selectivo: Bloom mipmapBlur solo en nodos y líneas HDR + viñeta suave */}
      {bloomEnabled && (
        <EffectComposer multisampling={0}>
          <Bloom
            ref={bloomRef}
            mipmapBlur
            intensity={BACKGROUND_CONFIG.bloomIntensity}
            luminanceThreshold={BACKGROUND_CONFIG.bloomThreshold}
            luminanceSmoothing={0.28}
            radius={BACKGROUND_CONFIG.bloomRadius}
          />
          <Vignette eskil={false} offset={0.25} darkness={0.58} />
        </EffectComposer>
      )}
    </>
  );
};

/* ============================================================================
 * RESPALDO TSPARTICLES (sin WebGL / context lost)
 * ============================================================================ */

interface TsParticlesFallbackProps {
  active: boolean;
  reducedMotion: boolean;
  isMobile: boolean;
}

const TsParticlesFallback: React.FC<TsParticlesFallbackProps> = ({
  active,
  reducedMotion,
  isMobile,
}) => {
  const containerRef = useRef<TsParticlesContainer | null>(null);

  useEffect(() => {
    const c = containerRef.current;
    if (!c) return;
    if (active && !reducedMotion) {
      c.play();
    } else {
      c.pause();
    }
  }, [active, reducedMotion]);

  const options: ISourceOptions = useMemo(
    () => ({
      fullScreen: { enable: false },
      fpsLimit: 60,
      detectRetina: true,
      pauseOnBlur: true,
      pauseOnOutsideViewport: true,
      particles: {
        number: {
          value: isMobile ? 36 : 64,
          density: { enable: true },
        },
        color: {
          value: [
            BACKGROUND_CONFIG.colors.nodeCyan,
            BACKGROUND_CONFIG.colors.nodeBlue,
            BACKGROUND_CONFIG.colors.nodeWhite,
          ],
        },
        shape: { type: 'circle' },
        opacity: {
          value: { min: 0.14, max: 0.36 },
          animation: {
            enable: !reducedMotion,
            speed: 0.35,
            sync: false,
          },
        },
        size: {
          value: { min: 1.0, max: 2.6 },
        },
        links: {
          enable: true,
          distance: 145,
          color: BACKGROUND_CONFIG.colors.nodeCyan,
          opacity: 0.18,
          width: 0.85,
        },
        move: {
          enable: !reducedMotion,
          speed: 0.22,
          direction: 'none',
          random: true,
          straight: false,
          outModes: { default: 'bounce' },
        },
      },
      interactivity: {
        events: {
          onHover: {
            enable: false,
          },
        },
      },
    }),
    [isMobile, reducedMotion],
  );

  return (
    <div
      className="w-full h-full relative"
      style={{
        background: `radial-gradient(ellipse 75% 75% at 50% 50%, ${BACKGROUND_CONFIG.colors.bgCenter} 0%, ${BACKGROUND_CONFIG.colors.bgEdge} 100%)`,
      }}
    >
      <ParticlesProvider init={initTsParticlesEngine}>
        <Particles
          id="ventocyl-particles-fallback"
          className="w-full h-full"
          options={options}
          particlesLoaded={(container) => {
            containerRef.current = container ?? null;
            if (!active || reducedMotion) {
              container?.pause();
            }
          }}
        />
      </ParticlesProvider>
    </div>
  );
};

/* ============================================================================
 * COMPONENTE PRINCIPAL CONTENIDO EN EL RECUADRO DE LA DIAPOSITIVA
 * ============================================================================ */

export const Background = forwardRef<BackgroundHandle, BackgroundProps>(({ visible }, ref) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pulseStateRef = useRef<{ bloomBoost: number; camPush: number }>({
    bloomBoost: 0,
    camPush: 0,
  });
  const pulseTlRef = useRef<gsap.core.Timeline | null>(null);

  const containerBoundsRef = useRef<ContainerBounds>({
    width: 1280,
    height: 720,
    left: 0,
    top: 0,
  });
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);

  const [webglCap] = useState<WebGLCapability>(() => detectWebGLCapability());
  const [webglLost, setWebglLost] = useState<boolean>(false);
  const [tabHidden, setTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.visibilityState === 'hidden' : false,
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768
      : false,
  );
  const [lowPerformance, setLowPerformance] = useState<boolean>(false);

  // Medir tamaño real del contenedor con getBoundingClientRect (ResizeObserver + resize + fullscreen)
  const measureContainer = useCallback(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      containerBoundsRef.current = {
        width: rect.width,
        height: rect.height,
        left: rect.left,
        top: rect.top,
      };
    }
  }, []);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    measureContainer();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureContainer) : null;
    ro?.observe(el);
    window.addEventListener('resize', measureContainer);
    document.addEventListener('fullscreenchange', measureContainer);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measureContainer);
      document.removeEventListener('fullscreenchange', measureContainer);
    };
  }, [measureContainer, visible]);

  // Detectar preferencia reduced-motion, tamaño móvil/coarse pointer y visibilitychange
  useEffect(() => {
    const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const cpQuery = window.matchMedia('(pointer: coarse)');

    const syncEnv = () => {
      setReducedMotion(rmQuery.matches);
      const rect = wrapperRef.current?.getBoundingClientRect();
      const width = rect && rect.width > 0 ? rect.width : window.innerWidth;
      setIsMobile(cpQuery.matches || width < 640);
    };
    const handleVisibility = () => {
      setTabHidden(document.visibilityState === 'hidden');
    };

    syncEnv();
    rmQuery.addEventListener('change', syncEnv);
    cpQuery.addEventListener('change', syncEnv);
    window.addEventListener('resize', syncEnv);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      rmQuery.removeEventListener('change', syncEnv);
      cpQuery.removeEventListener('change', syncEnv);
      window.removeEventListener('resize', syncEnv);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // GSAP quickTo para suavizar el parallax del ratón respecto al contenedor de la diapositiva
  useEffect(() => {
    if (reducedMotion || isMobile) {
      parallaxRef.current.x = 0;
      parallaxRef.current.y = 0;
      return;
    }

    const qx = gsap.quickTo(parallaxRef.current, 'x', { duration: 1.25, ease: 'power3.out' });
    const qy = gsap.quickTo(parallaxRef.current, 'y', { duration: 1.25, ease: 'power3.out' });

    const onPointerMove = (e: PointerEvent) => {
      const bounds = containerBoundsRef.current;
      const w = Math.max(1, bounds.width);
      const h = Math.max(1, bounds.height);
      const nx = Math.max(-1, Math.min(1, ((e.clientX - bounds.left) / w) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, -(((e.clientY - bounds.top) / h) * 2 - 1)));
      qx(nx);
      qy(ny);
    };

    const onPointerLeave = () => {
      qx(0);
      qy(0);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [reducedMotion, isMobile]);

  // Fundido GSAP entrada/salida al salir o volver a la portada
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    gsap.killTweensOf(el);
    gsap.to(el, {
      autoAlpha: visible ? 1 : 0,
      duration: visible ? (reducedMotion ? 0.18 : 0.65) : (reducedMotion ? 0.15 : 0.45),
      ease: visible ? 'power2.out' : 'power2.inOut',
    });
  }, [visible, reducedMotion]);

  // Estado inicial oculto en portada sin parpadeo
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    gsap.set(el, { autoAlpha: visible ? 1 : 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pulso sutil sincronizado con la transición de diapositivas
  const triggerPulse = useCallback(() => {
    if (reducedMotion) return;
    pulseTlRef.current?.kill();
    const state = pulseStateRef.current;
    state.bloomBoost = 0;
    state.camPush = 0;

    pulseTlRef.current = gsap
      .timeline()
      .to(state, {
        bloomBoost: BACKGROUND_CONFIG.bloomPulseBoost,
        camPush: BACKGROUND_CONFIG.cameraPulsePush,
        duration: 0.26,
        ease: 'power2.out',
      })
      .to(state, {
        bloomBoost: 0,
        camPush: 0,
        duration: 0.48,
        ease: 'power3.out',
      });
  }, [reducedMotion]);

  useImperativeHandle(ref, () => ({ triggerPulse }), [triggerPulse]);

  useEffect(() => {
    const onLost = (e: Event) => {
      e.preventDefault();
      setWebglLost(true);
    };
    const el = canvasElRef.current;
    if (el) el.addEventListener('webglcontextlost', onLost, false);
    return () => {
      pulseTlRef.current?.kill();
      if (el) el.removeEventListener('webglcontextlost', onLost, false);
    };
  }, []);

  // Detector simple de rendimiento de frames para reducir nodos en equipos lentos
  const perfStatsRef = useRef({ slowFrames: 0, totalSamples: 0 });
  const handleFramePerformanceSample = useCallback(
    (delta: number) => {
      if (lowPerformance || isMobile || webglCap.isSoftwareGl || reducedMotion || !visible || tabHidden) {
        return;
      }
      if (delta > 0.06) {
        perfStatsRef.current.slowFrames += 1;
      }
      perfStatsRef.current.totalSamples += 1;
      if (perfStatsRef.current.totalSamples >= 75) {
        if (perfStatsRef.current.slowFrames >= 45) {
          setLowPerformance(true);
        }
        perfStatsRef.current.slowFrames = 0;
        perfStatsRef.current.totalSamples = 0;
      }
    },
    [lowPerformance, isMobile, webglCap.isSoftwareGl, reducedMotion, visible, tabHidden],
  );

  const isPaused = !visible || tabHidden;
  const activeNodeCount =
    isMobile || lowPerformance ? BACKGROUND_CONFIG.lowPowerNodeCount : BACKGROUND_CONFIG.nodeCount;
  const bloomEnabled = BACKGROUND_CONFIG.bloomEnabled && !isMobile && !lowPerformance;
  const useWebGL = webglCap.supported && !webglLost;

  const frameloop: 'always' | 'demand' | 'never' = isPaused
    ? 'never'
    : reducedMotion || webglCap.isSoftwareGl
      ? 'demand'
      : 'always';

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      data-animated-background
      data-bg-active={String(!isPaused)}
      className="absolute inset-0 w-full h-full z-0 pointer-events-none select-none overflow-hidden"
    >
      {/* Capa animada con Bloom HDR y ligero blur óptico en líneas y nodos */}
      <div
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{
          opacity: BACKGROUND_CONFIG.canvasOpacity,
          filter: `blur(${BACKGROUND_CONFIG.canvasBlurPx}px)`,
        }}
      >
        {useWebGL ? (
          <Canvas
            frameloop={frameloop}
            dpr={webglCap.isSoftwareGl ? 1 : [1, 2]}
            style={{ width: '100%', height: '100%', display: 'block' }}
            camera={{ position: [0, 0, 12], fov: 48, near: 0.1, far: 60 }}
            gl={{
              antialias: !webglCap.isSoftwareGl && !isMobile,
              alpha: false,
              powerPreference: 'high-performance',
              stencil: false,
            }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 1.02;
              gl.outputColorSpace = THREE.SRGBColorSpace;
              canvasElRef.current = gl.domElement;
              measureContainer();
              gl.domElement.addEventListener(
                'webglcontextlost',
                (e) => {
                  e.preventDefault();
                  setWebglLost(true);
                },
                { once: true },
              );
            }}
          >
            <PlexusScene
              activeNodeCount={activeNodeCount}
              bloomEnabled={bloomEnabled}
              reducedMotion={reducedMotion}
              isMobile={isMobile}
              isSoftwareGl={webglCap.isSoftwareGl}
              isPaused={isPaused}
              containerBoundsRef={containerBoundsRef}
              parallaxRef={parallaxRef}
              pulseStateRef={pulseStateRef}
              onFramePerformanceSample={handleFramePerformanceSample}
            />
          </Canvas>
        ) : (
          <TsParticlesFallback
            active={!isPaused}
            reducedMotion={reducedMotion}
            isMobile={isMobile}
          />
        )}
      </div>

      {/* Capa oscura semitransparente para rebajar contraste y priorizar legibilidad */}
      <div
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ backgroundColor: BACKGROUND_CONFIG.darkOverlayColor }}
      />
    </div>
  );
});

Background.displayName = 'Background';
