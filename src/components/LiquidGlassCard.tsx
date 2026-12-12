import React, { useEffect, useId, useRef, useState } from 'react';

export interface LiquidGlassCardProps {
  children: React.ReactNode;
  className?: string;
  /** Radio de esquina en píxeles (consistente con la tarjeta original) */
  borderRadius?: number;
  /** Fuerza base de refracción óptica para feDisplacementMap (recomendado: 20–48) */
  refractionStrength?: number;
  /** Desenfoque ligero del cristal en px (recomendado: 2–6) */
  blurAmount?: number;
  /** Intensidad del brillo especular interactivo (0.15–0.75) */
  specularIntensity?: number;
  /** Opacidad del tinte blanco translúcido sobre el cristal (0.04–0.10) */
  tintOpacity?: number;
  /** Intensidad máxima de inclinación 3D en grados (4–6) */
  tiltIntensity?: number;
  /** Atributo para mantener la coreografía GSAP de entrada */
  animateCard?: boolean;
}

const MAX_CANVAS_SIDE = 800;
const BEZEL_WIDTH_PX = 38;
const FILTER_PAD_PX = 36;
const DISPLACEMENT_MAP_CACHE = new Map<string, string>();

/**
 * Detecta soporte real de `backdrop-filter: url(#svgFilter)` (motores Chromium).
 * Safari/WebKit y Firefox usan un fallback elegante de cristal esmerilado sin errores.
 */
function detectChromiumBackdropUrlSupport(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  const isFirefox = /Firefox|FxiOS/i.test(ua);
  const isSafariOnly = /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|CriOS/i.test(ua);
  const isChromium = /Chrome|Chromium|Edg|OPR|Brave|HeadlessChrome/i.test(ua);
  const cssSupports =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('backdrop-filter', 'url(#lg-probe)');
  return isChromium && !isFirefox && !isSafariOnly && cssSupports;
}

/**
 * Genera el mapa de desplazamiento óptico en Canvas 2D para un rectángulo redondeado.
 * - Canal Rojo (R): desplazamiento horizontal X (128 = neutro)
 * - Canal Azul (B): desplazamiento vertical Y (128 = neutro)
 * - Centro plano y nítido (128, 128, 128) para preservar la legibilidad del contenido.
 * - Canto curvo con perfil convexo tipo lente gruesa en todo el perímetro.
 */
function generateDisplacementMapDataUrl(
  width: number,
  height: number,
  borderRadius: number,
  bezelWidth: number,
): string {
  if (typeof document === 'undefined') return '';
  const safeW = Math.max(40, Math.min(MAX_CANVAS_SIDE, Math.round(width)));
  const safeH = Math.max(40, Math.min(MAX_CANVAS_SIDE, Math.round(height)));
  const cacheKey = `${safeW}x${safeH}x${borderRadius}x${bezelWidth}`;
  const cached = DISPLACEMENT_MAP_CACHE.get(cacheKey);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = safeW;
  canvas.height = safeH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const imgData = ctx.createImageData(safeW, safeH);
  const data = imgData.data;

  const halfW = safeW / 2;
  const halfH = safeH / 2;
  const r = Math.max(4, Math.min(borderRadius, Math.min(halfW, halfH) - 1));
  const innerHalfW = halfW - r;
  const innerHalfH = halfH - r;

  for (let y = 0; y < safeH; y++) {
    const py = y + 0.5 - halfH;
    const ay = Math.abs(py) - innerHalfH;
    const qy = Math.max(ay, 0);

    for (let x = 0; x < safeW; x++) {
      const px = x + 0.5 - halfW;
      const ax = Math.abs(px) - innerHalfW;
      const qx = Math.max(ax, 0);

      // Distancia con signo al borde del rectángulo redondeado (negativa = interior)
      const outsideDist = Math.hypot(qx, qy);
      const insideDist = Math.min(Math.max(ax, ay), 0);
      const sdf = outsideDist + insideDist - r;

      // Distancia hacia el interior desde el borde (0 en el borde, +bezelWidth hacia el centro)
      const distFromEdge = -sdf;
      const idx = (y * safeW + x) * 4;

      if (distFromEdge <= 0 || distFromEdge >= bezelWidth) {
        // Centro óptico plano (sin distorsión)
        data[idx] = 128;
        data[idx + 1] = 128;
        data[idx + 2] = 128;
        data[idx + 3] = 255;
        continue;
      }

      // Normal hacia el exterior en el borde redondeado
      let nx = 0;
      let ny = 0;
      if (ax > 0 && ay > 0) {
        const len = outsideDist || 1;
        nx = (Math.sign(px) * qx) / len;
        ny = (Math.sign(py) * qy) / len;
      } else if (ax >= ay) {
        nx = Math.sign(px);
        ny = 0;
      } else {
        nx = 0;
        ny = Math.sign(py);
      }

      // Perfil de refracción convexo tipo Liquid Glass (máximo en el canto, caída suave a 0)
      const t = 1 - distFromEdge / bezelWidth; // 1 en el borde -> 0 en el interior
      const lensSlope = Math.pow(t, 1.95) * (0.62 + 0.38 * Math.sin((t * Math.PI) / 2));

      // Gradiente Rojo en X y Azul en Y
      const dispX = Math.max(0, Math.min(255, Math.round(128 + nx * lensSlope * 127)));
      const dispY = Math.max(0, Math.min(255, Math.round(128 + ny * lensSlope * 127)));

      data[idx] = dispX;
      data[idx + 1] = 128;
      data[idx + 2] = dispY;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  const url = canvas.toDataURL('image/png');
  DISPLACEMENT_MAP_CACHE.set(cacheKey, url);
  return url;
}

export const LiquidGlassCard: React.FC<LiquidGlassCardProps> = ({
  children,
  className = '',
  borderRadius = 26,
  refractionStrength = 34,
  blurAmount = 3.5,
  specularIntensity = 0.42,
  tintOpacity = 0.06,
  tiltIntensity = 5,
  animateCard = true,
}) => {
  const uid = useId().replace(/:/g, '');
  const filterId = `liquid-glass-refract-${uid}`;
  const grainId = `liquid-glass-grain-${uid}`;

  const outerRef = useRef<HTMLDivElement>(null);
  const tiltLayerRef = useRef<HTMLDivElement>(null);
  const specularLayerRef = useRef<HTMLDivElement>(null);

  const dispRedRef = useRef<SVGFEDisplacementMapElement>(null);
  const dispGreenRef = useRef<SVGFEDisplacementMapElement>(null);
  const dispBlueRef = useRef<SVGFEDisplacementMapElement>(null);

  const [supportsRefraction, setSupportsRefraction] = useState<boolean>(() =>
    detectChromiumBackdropUrlSupport(),
  );
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 410, h: 632 });
  const [dispMapUrl, setDispMapUrl] = useState<string>(() =>
    detectChromiumBackdropUrlSupport()
      ? generateDisplacementMapDataUrl(410, 632, borderRadius, BEZEL_WIDTH_PX)
      : '',
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [reducedTransparency, setReducedTransparency] = useState<boolean>(false);
  const [coarsePointer, setCoarsePointer] = useState<boolean>(false);

  // Estado elástico para animación 60fps de tilt + refracción en hover
  const springStateRef = useRef({
    hovered: false,
    targetRx: 0,
    targetRy: 0,
    rx: 0,
    ry: 0,
    vrx: 0,
    vry: 0,
    targetLift: 0,
    lift: 0,
    vLift: 0,
    targetRefract: refractionStrength,
    refract: refractionStrength,
    vRefract: 0,
    targetMx: 28,
    targetMy: 16,
    mx: 28,
    my: 16,
    rafId: 0 as number,
    running: false,
  });

  // Detectar capacidades del navegador y preferencias de accesibilidad
  useEffect(() => {
    setSupportsRefraction(detectChromiumBackdropUrlSupport());

    const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const rtQuery = window.matchMedia('(prefers-reduced-transparency: reduce)');
    const cpQuery = window.matchMedia('(pointer: coarse)');

    const syncPrefs = () => {
      setReducedMotion(rmQuery.matches);
      setReducedTransparency(rtQuery.matches);
      setCoarsePointer(cpQuery.matches);
    };
    syncPrefs();

    rmQuery.addEventListener('change', syncPrefs);
    rtQuery.addEventListener('change', syncPrefs);
    cpQuery.addEventListener('change', syncPrefs);
    return () => {
      rmQuery.removeEventListener('change', syncPrefs);
      rtQuery.removeEventListener('change', syncPrefs);
      cpQuery.removeEventListener('change', syncPrefs);
    };
  }, []);

  // Sincronizar escala base si cambia prop refractionStrength
  useEffect(() => {
    springStateRef.current.refract = refractionStrength;
    springStateRef.current.targetRefract = springStateRef.current.hovered
      ? refractionStrength * 1.32
      : refractionStrength;
  }, [refractionStrength]);

  // ResizeObserver: regenerar el mapa de desplazamiento SOLO cuando cambia el tamaño de la tarjeta
  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;

    const updateSize = (w: number, h: number) => {
      const clampedW = Math.max(40, Math.min(MAX_CANVAS_SIDE, Math.round(w)));
      const clampedH = Math.max(40, Math.min(MAX_CANVAS_SIDE, Math.round(h)));
      setSize((prev) => (prev.w === clampedW && prev.h === clampedH ? prev : { w: clampedW, h: clampedH }));
    };

    // Lectura inicial basada en layout sin afectar por transform scale del viewport
    updateSize(el.offsetWidth || 410, el.offsetHeight || 632);

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const box = entry.borderBoxSize?.[0];
        if (box) {
          updateSize(box.inlineSize, box.blockSize);
        } else {
          updateSize(el.offsetWidth, el.offsetHeight);
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!supportsRefraction || reducedTransparency) return;
    const url = generateDisplacementMapDataUrl(size.w, size.h, borderRadius, BEZEL_WIDTH_PX);
    if (url) setDispMapUrl(url);
  }, [size.w, size.h, borderRadius, supportsRefraction, reducedTransparency]);

  // Bucle spring a 60fps para tilt 3D, elevación, brillo especular y refracción elástica
  const startSpringLoop = () => {
    const s = springStateRef.current;
    if (s.running) return;
    s.running = true;

    const step = () => {
      const stiffness = 0.14;
      const damping = 0.76;

      s.vrx = (s.vrx + (s.targetRx - s.rx) * stiffness) * damping;
      s.rx += s.vrx;

      s.vry = (s.vry + (s.targetRy - s.ry) * stiffness) * damping;
      s.ry += s.vry;

      s.vLift = (s.vLift + (s.targetLift - s.lift) * stiffness) * damping;
      s.lift += s.vLift;

      s.vRefract = (s.vRefract + (s.targetRefract - s.refract) * 0.16) * 0.72;
      s.refract += s.vRefract;

      s.mx += (s.targetMx - s.mx) * 0.16;
      s.my += (s.targetMy - s.my) * 0.16;

      if (tiltLayerRef.current) {
        tiltLayerRef.current.style.transform =
          reducedMotion || coarsePointer
            ? 'translate3d(0, 0, 0)'
            : `perspective(960px) translate3d(0, ${s.lift.toFixed(2)}px, 0) rotateX(${s.rx.toFixed(3)}deg) rotateY(${s.ry.toFixed(3)}deg)`;
      }

      if (specularLayerRef.current) {
        specularLayerRef.current.style.setProperty('--lg-mx', `${s.mx.toFixed(1)}%`);
        specularLayerRef.current.style.setProperty('--lg-my', `${s.my.toFixed(1)}%`);
      }

      // Actualizar las tres pasadas RGB de aberración cromática de forma elástica
      if (dispRedRef.current && dispGreenRef.current && dispBlueRef.current) {
        dispRedRef.current.setAttribute('scale', (s.refract * 1.18).toFixed(2));
        dispGreenRef.current.setAttribute('scale', s.refract.toFixed(2));
        dispBlueRef.current.setAttribute('scale', (s.refract * 0.82).toFixed(2));
      }

      const settled =
        Math.abs(s.targetRx - s.rx) < 0.01 &&
        Math.abs(s.vrx) < 0.01 &&
        Math.abs(s.targetRy - s.ry) < 0.01 &&
        Math.abs(s.vry) < 0.01 &&
        Math.abs(s.targetLift - s.lift) < 0.02 &&
        Math.abs(s.vLift) < 0.02 &&
        Math.abs(s.targetRefract - s.refract) < 0.05 &&
        Math.abs(s.vRefract) < 0.05 &&
        Math.abs(s.targetMx - s.mx) < 0.1 &&
        Math.abs(s.targetMy - s.my) < 0.1;

      if (settled && !s.hovered) {
        s.running = false;
        return;
      }
      s.rafId = requestAnimationFrame(step);
    };

    s.rafId = requestAnimationFrame(step);
  };

  useEffect(() => {
    return () => {
      if (springStateRef.current.rafId) {
        cancelAnimationFrame(springStateRef.current.rafId);
      }
    };
  }, []);

  const interactiveEnabled = !reducedMotion && !coarsePointer;

  const handlePointerEnter = () => {
    if (!interactiveEnabled) return;
    const s = springStateRef.current;
    s.hovered = true;
    s.targetLift = -5;
    s.targetRefract = refractionStrength * 1.32;
    startSpringLoop();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactiveEnabled || !outerRef.current) return;
    const rect = outerRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));

    const maxTilt = Math.max(4, Math.min(6, tiltIntensity));
    const s = springStateRef.current;
    s.hovered = true;
    s.targetRy = (nx - 0.5) * 2 * maxTilt;
    s.targetRx = (0.5 - ny) * 2 * maxTilt;
    s.targetMx = nx * 100;
    s.targetMy = ny * 100;
    startSpringLoop();
  };

  const handlePointerLeave = () => {
    const s = springStateRef.current;
    s.hovered = false;
    s.targetRx = 0;
    s.targetRy = 0;
    s.targetLift = 0;
    s.targetRefract = refractionStrength;
    s.targetMx = 28;
    s.targetMy = 16;
    startSpringLoop();
  };

  const clampedBlur = Math.max(2, Math.min(6, blurAmount));
  const useOpticalShader = supportsRefraction && Boolean(dispMapUrl) && !reducedTransparency;
  // Si hay capa base CSS frosted por debajo, reducimos el feGaussianBlur previo para no duplicar desenfoque
  const svgBlurStdDev = Number((useOpticalShader ? clampedBlur * 0.25 : clampedBlur * 0.62).toFixed(2));
  const clampedTint = Math.max(0.04, Math.min(0.1, tintOpacity));

  const fallbackBackdropFilter = `blur(${Math.max(12, clampedBlur * 3.2)}px) saturate(1.62) brightness(1.09)`;
  const baseFrostFilter = `blur(${Math.max(9, clampedBlur * 2.6)}px) saturate(1.42) brightness(1.05)`;

  // En Chromium `url(#id)` debe ir solo en backdrop-filter para que Blink ejecute el SVG completo
  // (desplazamiento RGB + aberración cromática + blur + saturate + brightness integrados en el filtro).
  // En Safari/Firefox aplica el fallback frosted glass equivalente.
  const backdropFilterValue = reducedTransparency
    ? 'none'
    : useOpticalShader
      ? `url(#${filterId})`
      : fallbackBackdropFilter;

  return (
    <div
      ref={outerRef}
      {...(animateCard ? { 'data-anim-card': true } : {})}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative shrink-0 select-none ${className}`}
      style={{ borderRadius: `${borderRadius}px` }}
    >
      {/* Filtro SVG de refracción óptica real + aberración cromática por canal RGB */}
      {supportsRefraction && !reducedTransparency && dispMapUrl && (
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          className="absolute pointer-events-none overflow-hidden"
          style={{ position: 'absolute', width: 0, height: 0 }}
        >
          <defs>
            <filter
              id={filterId}
              colorInterpolationFilters="sRGB"
              filterUnits="userSpaceOnUse"
              x={-FILTER_PAD_PX}
              y={-FILTER_PAD_PX}
              width={size.w + FILTER_PAD_PX * 2}
              height={size.h + FILTER_PAD_PX * 2}
            >
              {/* Desenfoque ligero previo para suavizar el fondo manteniendo nítido el borde cromático */}
              <feGaussianBlur in="SourceGraphic" stdDeviation={svgBlurStdDev} result="softBackdrop" />
              <feImage
                href={dispMapUrl}
                x={0}
                y={0}
                width={size.w}
                height={size.h}
                preserveAspectRatio="none"
                result="dispMap"
              />
              {/* Pasada Canal Rojo */}
              <feDisplacementMap
                ref={dispRedRef}
                in="softBackdrop"
                in2="dispMap"
                scale={refractionStrength * 1.18}
                xChannelSelector="R"
                yChannelSelector="B"
                result="dispR"
              />
              <feColorMatrix
                in="dispR"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="redOnly"
              />
              {/* Pasada Canal Verde */}
              <feDisplacementMap
                ref={dispGreenRef}
                in="softBackdrop"
                in2="dispMap"
                scale={refractionStrength}
                xChannelSelector="R"
                yChannelSelector="B"
                result="dispG"
              />
              <feColorMatrix
                in="dispG"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="greenOnly"
              />
              {/* Pasada Canal Azul */}
              <feDisplacementMap
                ref={dispBlueRef}
                in="softBackdrop"
                in2="dispMap"
                scale={refractionStrength * 0.82}
                xChannelSelector="R"
                yChannelSelector="B"
                result="dispB"
              />
              <feColorMatrix
                in="dispB"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="blueOnly"
              />
              {/* Recombinación screen para aberración cromática en los bordes */}
              <feBlend in="redOnly" in2="greenOnly" mode="screen" result="rgBlend" />
              <feBlend in="rgBlend" in2="blueOnly" mode="screen" result="refractedRgb" />
              {/* Saturación (1.62) y brillo (1.09) equivalentes integrados en el filtro */}
              <feColorMatrix in="refractedRgb" type="saturate" values="1.28" result="saturatedGlass" />
              <feComponentTransfer in="saturatedGlass" result="finalGlass">
                <feFuncR type="linear" slope="1.05" />
                <feFuncG type="linear" slope="1.05" />
                <feFuncB type="linear" slope="1.05" />
              </feComponentTransfer>
            </filter>
          </defs>
        </svg>
      )}

      {/* Contenedor 3D animado únicamente por transform y opacity (60 fps) */}
      <div
        ref={tiltLayerRef}
        className="relative w-full h-full"
        style={{
          borderRadius: `${borderRadius}px`,
          boxShadow:
            '0 32px 72px -12px rgba(2, 8, 20, 0.72), 0 14px 34px -8px rgba(0, 194, 203, 0.16)',
        }}
      >
        {/* Capa 0.5: Base frosted nativa en GPU activa desde el frame 0 incluso durante transiciones/tilt */}
        {!reducedTransparency && useOpticalShader && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              borderRadius: `${borderRadius}px`,
              backdropFilter: baseFrostFilter,
              WebkitBackdropFilter: baseFrostFilter,
            }}
          />
        )}

        {/* Capa 1: Refracción óptica del fondo (no afecta al contenido frontal) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            borderRadius: `${borderRadius}px`,
            backgroundColor: reducedTransparency
              ? 'rgba(11, 31, 58, 0.94)'
              : `rgba(255, 255, 255, ${clampedTint})`,
            backdropFilter: backdropFilterValue,
            WebkitBackdropFilter: backdropFilterValue,
          }}
        />

        {/* Capa 2: Grano fino casi imperceptible para textura física del cristal */}
        {!reducedTransparency && (
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.038]"
            style={{ borderRadius: `${borderRadius}px` }}
          >
            <filter id={grainId}>
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
            </filter>
            <rect width="100%" height="100%" filter={`url(#${grainId})`} />
          </svg>
        )}

        {/* Capa 3: Brillo especular interactivo que sigue al puntero + reflejo en borde superior/esquina */}
        {!reducedTransparency && (
          <div
            ref={specularLayerRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={
              {
                borderRadius: `${borderRadius}px`,
                '--lg-mx': '28%',
                '--lg-my': '16%',
                background: `
                  radial-gradient(280px circle at var(--lg-mx) var(--lg-my), rgba(255, 255, 255, ${specularIntensity}) 0%, rgba(185, 244, 255, ${(specularIntensity * 0.34).toFixed(3)}) 34%, rgba(255, 255, 255, 0) 72%),
                  linear-gradient(180deg, rgba(255, 255, 255, ${(specularIntensity * 0.45).toFixed(3)}) 0%, rgba(255, 255, 255, 0) 24%),
                  radial-gradient(210px circle at 14% 8%, rgba(255, 255, 255, ${(specularIntensity * 0.5).toFixed(3)}) 0%, rgba(255, 255, 255, 0) 70%)
                `,
              } as React.CSSProperties
            }
          />
        )}

        {/* Capa 4: Sombra interior volumétrica (clara arriba, oscura abajo) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            borderRadius: `${borderRadius}px`,
            boxShadow:
              'inset 0 1.5px 1px rgba(255, 255, 255, 0.46), inset 0 -18px 34px rgba(3, 10, 24, 0.38), inset 0 -1px 1px rgba(255, 255, 255, 0.16)',
          }}
        />

        {/* Capa 5: Canto del cristal — borde de 1 px con degradado blanco brillante en TL y BR */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 p-[1px]"
          style={{
            borderRadius: `${borderRadius}px`,
            background:
              'linear-gradient(135deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.08) 28%, rgba(255, 255, 255, 0.03) 52%, rgba(255, 255, 255, 0.08) 74%, rgba(255, 255, 255, 0.68) 100%)',
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
          }}
        />

        {/* Capa 6: Contenido nítido e intacto (por encima de la refracción) */}
        <div className="relative z-10 w-full h-full px-8 py-8 flex flex-col items-center justify-between">
          {children}
        </div>
      </div>
    </div>
  );
};
