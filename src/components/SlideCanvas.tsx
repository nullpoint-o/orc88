import React, { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  CloudRain,
  Cpu,
  Euro,
  FileText,
  Flame,
  Globe,
  Handshake,
  Layers,
  Lightbulb,
  Rocket,
  Settings,
  ShieldCheck,
  Users,
  Wind,
  Zap,
} from 'lucide-react';
import {
  ADVANTAGES,
  CANVAS_BLOCKS,
  CONCLUSIONS,
  CYL_BORDER_POINTS,
  CYL_PROVINCE_LINES,
  CYL_PROVINCE_POLYGONS,
  CYL_RELIEF_PATCHES,
  CYL_RIVER_DUERO,
  CYL_TREVINO_POINTS,
  CYL_WIND_CLUSTERS,
  DOWNTIME_COMPARISON,
  FLOW_STEPS,
  GANTT_TASKS,
  IMAGES,
  METHODOLOGIES,
  PROBLEMS,
  REVENUE_MIX,
  RISKS,
  SECTOR_KPIS,
  SECTOR_NODES,
  SLIDES_META,
  SOLUTION_PILLARS,
} from '../data/slidesData';
import { animateSlideEntrance } from '../utils/animations';
import { LiquidGlassCard } from './LiquidGlassCard';

interface SlideCanvasProps {
  slideId: number;
  direction?: number;
}

function DroneIcon({
  className = 'w-4 h-4',
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true"
    >
      <circle cx="5.5" cy="5.5" r="2.75" />
      <circle cx="18.5" cy="5.5" r="2.75" />
      <circle cx="5.5" cy="18.5" r="2.75" />
      <circle cx="18.5" cy="18.5" r="2.75" />
      <path d="M7.5 7.5 L10 10 M16.5 7.5 L14 10 M7.5 16.5 L10 14 M16.5 16.5 L14 14" />
      <rect x="9.5" y="9" width="5" height="6" rx="1.5" />
      <circle cx="12" cy="12" r="0.95" fill="currentColor" stroke="none" />
    </svg>
  );
}

function SlideHeader({ slideId }: { slideId: number }) {
  const meta = SLIDES_META[slideId - 1];
  return (
    <div className="relative z-10 px-11 pt-6 pb-3 flex flex-col gap-1.5 shrink-0">
      <span
        data-anim-eyebrow
        className="text-[13px] font-semibold tracking-[0.14em] uppercase text-[#00C2CB]"
      >
        {meta.eyebrow}
      </span>
      <h2
        data-anim-title
        className="font-display text-[30px] leading-tight font-bold text-[#F4F7FB]"
      >
        {meta.title}
      </h2>
      <div
        data-anim-rule
        className="flex items-center gap-2 mt-1"
      >
        <span className="h-1 w-28 rounded-full bg-[#00C2CB]" />
        <span className="h-1 w-9 rounded-full bg-[#9BE564]" />
      </div>
    </div>
  );
}

function SlideFooter({ slideId }: { slideId: number }) {
  return (
    <div className="relative z-10 px-11 pb-4 pt-2 mt-auto shrink-0">
      <div className="border-t border-[#21497A] pt-2.5 flex items-center justify-between text-[12px] text-[#A9BCD4]">
        <span>Ventara</span>
        <span className="font-mono-num font-semibold text-[#00C2CB]">
          {String(slideId).padStart(2, '0')} / 12
        </span>
      </div>
    </div>
  );
}

function SlideBackgroundScrim() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0"
      style={{
        background:
          'radial-gradient(ellipse 68% 64% at 50% 50%, rgba(4, 22, 43, 0.42) 0%, rgba(4, 22, 43, 0.14) 60%, rgba(4, 22, 43, 0) 100%)',
      }}
    />
  );
}

function SectorKpiCard({
  id,
  index,
  value,
  label,
  detail,
  color,
}: {
  id: string;
  index: number;
  value: string;
  label: string;
  detail: string;
  pct: number;
  color: string;
}) {
  const isParks = id === 'parques';
  const isPower = id === 'mw';

  const kicker = isParks ? 'Red regional' : isPower ? 'Escala eólica' : 'Ciclo de vida';
  const parts = value.split(' ');
  const mainNum = isParks ? value : isPower ? `${parts[0]} ${parts[1]}` : parts[0];
  const unitLabel = isParks ? null : parts[parts.length - 1];
  const HeaderIcon = isParks ? Wind : isPower ? Zap : Clock;

  const spectrumHeights = [14, 19, 24, 30, 36, 44, 52, 61, 70];

  return (
    <div
      data-anim-card
      data-anim-hover
      className="bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col justify-between min-h-0 relative overflow-hidden"
    >
      {/* Subtle Top Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl"
        style={{ backgroundColor: color }}
      />

      {/* Recessed Architectural Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div
            data-anim-icon
            className="w-8 h-8 rounded-lg bg-[#08172C] border flex items-center justify-center shrink-0"
            style={{ borderColor: `${color}80` }}
          >
            <HeaderIcon className="w-4 h-4" style={{ color }} />
          </div>
          <span className="text-[11px] font-semibold text-[#A9BCD4] truncate">{kicker}</span>
        </div>
        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="font-mono-num text-[10.5px] font-semibold" style={{ color }}>
            0{index + 1}
          </span>
          <div data-anim-rule className="h-1 w-10 rounded-full" style={{ backgroundColor: color }} />
        </div>
      </div>

      {/* Hero Tabular Metric + Title */}
      <div className="relative z-10 my-auto py-3">
        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span
            data-anim-counter
            data-counter-target={mainNum}
            className="font-display font-extrabold text-[40px] leading-none tracking-tight text-[#F4F7FB] font-mono-num"
          >
            {mainNum}
          </span>
          {unitLabel && (
            <span
              className="text-[14px] font-bold uppercase tracking-wider font-mono-num"
              style={{ color }}
            >
              {unitLabel}
            </span>
          )}
        </div>
        <div className="text-[17px] font-bold mt-3 leading-tight" style={{ color }}>
          {label}
        </div>
        <div data-anim-text className="text-[12.5px] text-[#DCE7F5]/85 leading-snug mt-1">
          {detail}
        </div>
      </div>

      {/* Tailored Domain SVG Telemetry Footer */}
      <div className="relative z-10 border-t border-[#1E3E68]/80 pt-2.5 shrink-0">
        {isParks && (
          <svg
            viewBox="0 0 214 114"
            className="w-full h-[114px]"
            aria-label="Distribución de parques eólicos sobre la meseta de Castilla y León"
          >
            {/* Subtle Sky Matrix Dots */}
            {[24, 58, 92, 126, 160, 194].map((x, i) => (
              <circle
                key={`sky-${x}`}
                cx={x}
                cy={14 + (i % 2) * 10}
                r="1.4"
                fill="#00C2CB"
                fillOpacity="0.35"
              />
            ))}
            {/* Meseta Ridge Fill + Contour */}
            <path
              d="M 4 86 Q 48 64, 96 72 T 210 66 L 210 92 L 4 92 Z"
              fill="#00C2CB"
              fillOpacity="0.09"
            />
            <path
              data-anim-draw="line"
              d="M 4 86 Q 48 64, 96 72 T 210 66"
              fill="none"
              stroke="#00C2CB"
              strokeOpacity="0.72"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Stylized Wind Turbine Towers along Ridge */}
            {[
              { x: 30, y: 74, h: 30 },
              { x: 74, y: 69, h: 38 },
              { x: 118, y: 73, h: 33 },
              { x: 162, y: 69, h: 42 },
              { x: 194, y: 67, h: 28 },
            ].map((tb, idx) => {
              const hubY = tb.y - tb.h;
              return (
                <g key={tb.x}>
                  <line
                    x1={tb.x}
                    y1={tb.y}
                    x2={tb.x}
                    y2={hubY}
                    stroke="#A9BCD4"
                    strokeOpacity="0.75"
                    strokeWidth="1.4"
                  />
                  <g transform={`translate(${tb.x}, ${hubY}) rotate(${idx * 24})`}>
                    <line x1="0" y1="0" x2="0" y2="-10" stroke="#F4F7FB" strokeWidth="1.25" strokeLinecap="round" />
                    <line x1="0" y1="0" x2="8.6" y2="5" stroke="#F4F7FB" strokeWidth="1.25" strokeLinecap="round" />
                    <line x1="0" y1="0" x2="-8.6" y2="5" stroke="#F4F7FB" strokeWidth="1.25" strokeLinecap="round" />
                  </g>
                  <circle cx={tb.x} cy={hubY} r="2" fill="#00C2CB" />
                  <circle cx={tb.x} cy={tb.y} r="2.2" fill="#08172C" stroke="#00C2CB" strokeWidth="1.2" />
                </g>
              );
            })}
            <text x="107" y="109" textAnchor="middle" fill="#A9BCD4" fontSize="8.5" fontWeight="600" letterSpacing="0.8">
              9 PROVINCIAS · RED EN OPERACIÓN
            </text>
          </svg>
        )}

        {isPower && (
          <svg
            viewBox="0 0 214 114"
            className="w-full h-[114px]"
            aria-label="Espectro de potencia eólica instalada en Castilla y León"
          >
            {[24, 48, 72].map((y) => (
              <line
                key={`grid-${y}`}
                x1="10"
                y1={y}
                x2="204"
                y2={y}
                stroke="#21497A"
                strokeOpacity="0.55"
                strokeWidth="0.9"
                strokeDasharray="2 3"
              />
            ))}
            <line x1="10" y1="88" x2="204" y2="88" stroke="#21497A" strokeWidth="1.2" />
            {spectrumHeights.map((h, i) => {
              const x = 16 + i * 21;
              const y = 88 - h;
              const isPeak = i >= 6;
              return (
                <rect
                  key={x}
                  x={x}
                  y={y}
                  width="12"
                  height={h}
                  rx="2.5"
                  fill={isPeak ? '#9BE564' : i >= 3 ? '#00C2CB' : '#21497A'}
                  fillOpacity={isPeak ? 0.92 : i >= 3 ? 0.68 : 0.85}
                />
              );
            })}
            <path
              data-anim-draw="line"
              d="M 22 71 L 64 60 L 106 48 L 148 32 L 190 14"
              fill="none"
              stroke="#9BE564"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="190" cy="14" r="3.8" fill="#08172C" stroke="#9BE564" strokeWidth="1.8" />
            <text x="107" y="109" textAnchor="middle" fill="#A9BCD4" fontSize="8.5" fontWeight="600" letterSpacing="0.8">
              LÍDER NACIONAL · ESCALA GW
            </text>
          </svg>
        )}

        {!isParks && !isPower && (
          <svg
            viewBox="0 0 214 114"
            className="w-full h-[114px]"
            aria-label="Curva de fatiga estructural acumulada entre los 15 y 20 años"
          >
            {/* Highlighted 15-20 Year Inspection Window */}
            <rect x="116" y="10" width="54" height="74" rx="4" fill="#F2A541" fillOpacity="0.11" />
            <line x1="116" y1="10" x2="116" y2="84" stroke="#F2A541" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2.5 2.5" />
            <line x1="170" y1="10" x2="170" y2="84" stroke="#F2A541" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2.5 2.5" />

            {/* Baseline Axis */}
            <line x1="14" y1="84" x2="200" y2="84" stroke="#21497A" strokeWidth="1.2" />

            {/* Fatigue Escalation Curve */}
            <path
              d="M 14 78 C 58 76, 94 64, 124 38 C 146 20, 174 15, 198 14 L 198 84 L 14 84 Z"
              fill="#F2A541"
              fillOpacity="0.09"
            />
            <path
              data-anim-draw="line"
              d="M 14 78 C 58 76, 94 64, 124 38 C 146 20, 174 15, 198 14"
              fill="none"
              stroke="#F2A541"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
            <circle cx="143" cy="25" r="4.2" fill="#08172C" stroke="#F2A541" strokeWidth="2" />
            <text x="143" y="96" textAnchor="middle" fill="#F2A541" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              15–20a
            </text>
            <text x="20" y="96" textAnchor="start" fill="#A9BCD4" fontSize="8" fontFamily="JetBrains Mono, monospace">
              0a
            </text>
            <text x="72" y="96" textAnchor="middle" fill="#A9BCD4" fontSize="8" fontFamily="JetBrains Mono, monospace">
              10a
            </text>
            <text x="196" y="96" textAnchor="end" fill="#A9BCD4" fontSize="8" fontFamily="JetBrains Mono, monospace">
              25a
            </text>
            <text x="107" y="110" textAnchor="middle" fill="#A9BCD4" fontSize="8.5" fontWeight="600" letterSpacing="0.8">
              VENTANA CRÍTICA DE INSPECCIÓN
            </text>
          </svg>
        )}
      </div>
    </div>
  );
}

function SlideImageWithFallback({
  src,
  alt,
  className = '',
  imgClassName = '',
  isBackground = false,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  isBackground?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      data-anim-media={isBackground ? 'bg' : 'frame'}
      className={`${isBackground ? 'absolute inset-0 w-full h-full' : 'relative'} overflow-hidden bg-[#0E2544] ${className}`}
    >
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover ${imgClassName}`}
        />
      ) : (
        <div
          className="w-full h-full"
          style={{
            background:
              'radial-gradient(circle at 35% 35%, rgba(0,194,203,0.18), rgba(11,31,58,0.95) 70%)',
          }}
        />
      )}
    </div>
  );
}

function DroneVideoPlayer({ src, poster }: { src: string; poster: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = true;
    el.defaultMuted = true;
    el.playsInline = true;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Retry once metadata/canplay arrives if autoplay was deferred
      });
    }
  }, [src]);

  if (videoFailed) {
    return (
      <img
        src={poster}
        alt="Dron industrial Ventara inspeccionando pala de aerogenerador"
        loading="eager"
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      onCanPlay={(e) => {
        const el = e.currentTarget;
        el.muted = true;
        if (el.paused) {
          void el.play().catch(() => {});
        }
      }}
      onError={() => setVideoFailed(true)}
      aria-label="Vídeo de inspección aérea con dron Ventara sobre aerogenerador"
      className="w-full h-full object-cover"
    />
  );
}

export const SlideCanvas: React.FC<SlideCanvasProps> = ({ slideId, direction = 1 }) => {
  const slideRootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!slideRootRef.current) return;
      return animateSlideEntrance(slideRootRef.current, slideId, direction);
    },
    { scope: slideRootRef, dependencies: [slideId] },
  );

  if (slideId === 1) {
    return (
      <div
        ref={slideRootRef}
        data-slide-root={1}
        className="w-[1280px] h-[720px] relative bg-[#071529] text-[#F4F7FB] overflow-hidden select-none"
      >
        <SlideImageWithFallback
          src={IMAGES.portada}
          alt="Aerogeneradores en Castilla y León al atardecer"
          isBackground
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(7,21,41,0.94) 0%, rgba(7,21,41,0.74) 46%, rgba(11,31,58,0.18) 100%)',
          }}
        />
        <div className="relative z-10 h-full px-14 py-11 flex items-stretch justify-between gap-12">
          {/* Left Editorial Column */}
          <div className="flex-1 flex flex-col justify-center min-w-0 py-2">
            <div className="flex flex-col">
              <div
                data-anim-eyebrow
                className="flex items-center gap-3 text-[13px] font-semibold tracking-[0.16em] uppercase text-[#00C2CB] mb-6"
              >
                <span className="h-[2px] w-8 bg-[#00C2CB]" aria-hidden="true" />
                <span>Sector Energético</span>
              </div>

              <h1
                data-anim-title
                className="font-display text-[76px] font-extrabold leading-[1.02] tracking-tight mb-5"
              >
                Ventara
              </h1>

              <p
                data-anim-text
                className="text-[24px] text-[#DCE7F5] leading-snug max-w-xl mb-8"
              >
                Mantenimiento predictivo para parques eólicos en Castilla y León
              </p>

              <div
                data-anim-rule
                className="h-1 w-32 rounded-full bg-gradient-to-r from-[#00C2CB] via-[#9BE564] to-[#F2A541] mb-8"
              />

              <div className="grid grid-cols-3 gap-6 max-w-xl pt-1">
                <div data-anim-text className="border-t-2 border-[#00C2CB] pt-3">
                  <div className="text-[14px] font-bold text-[#F4F7FB]">Drones RGB</div>
                  <div className="text-[12.5px] text-[#A9BCD4] mt-0.5 leading-snug">
                    Inspección óptica de alta resolución
                  </div>
                </div>
                <div data-anim-text className="border-t-2 border-[#F2A541] pt-3">
                  <div className="text-[14px] font-bold text-[#F4F7FB]">Termografía IR</div>
                  <div className="text-[12.5px] text-[#A9BCD4] mt-0.5 leading-snug">
                    Detección interna sin contacto
                  </div>
                </div>
                <div data-anim-text className="border-t-2 border-[#9BE564] pt-3">
                  <div className="text-[14px] font-bold text-[#F4F7FB]">Visión Artificial</div>
                  <div className="text-[12.5px] text-[#A9BCD4] mt-0.5 leading-snug">
                    Diagnóstico georreferenciado
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Brand Focal Showcase (Liquid Glass Real iOS 26) */}
          <LiquidGlassCard
            className="w-[410px]"
            borderRadius={26}
            refractionStrength={34}
            blurAmount={3.5}
            specularIntensity={0.42}
            tintOpacity={0.06}
            tiltIntensity={5}
            animateCard
          >
            <div className="w-full flex items-center justify-between text-[11px] font-semibold tracking-[0.14em] uppercase text-[#EAF2FC]">
              <span>Inspección Inteligente</span>
              <span className="font-mono-num text-[#3DE8F0]">CyL · 9 provincias</span>
            </div>

            <div className="relative w-72 h-72 flex items-center justify-center my-auto">
              <svg
                className="absolute inset-0 w-full h-full -rotate-90"
                viewBox="0 0 280 280"
                aria-hidden="true"
              >
                <circle
                  cx="140"
                  cy="140"
                  r="132"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.24"
                  strokeWidth="1.5"
                />
                <circle
                  data-anim-draw="ring"
                  data-ring-pct="78"
                  cx="140"
                  cy="140"
                  r="132"
                  fill="none"
                  stroke="#00C2CB"
                  strokeOpacity="0.9"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>

              <div
                data-anim-float
                className="relative w-64 h-64 rounded-full flex items-center justify-center border border-white/55 px-4"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255, 255, 255, 0.97) 0%, rgba(235, 246, 255, 0.92) 66%, rgba(200, 232, 255, 0.20) 100%)',
                  boxShadow:
                    'inset 0 1px 2px rgba(255, 255, 255, 0.8), 0 14px 36px rgba(0, 194, 203, 0.28)',
                }}
              >
                <img
                  src={IMAGES.logo}
                  alt="Logo Ventara"
                  className="w-56 h-auto object-contain select-none"
                />
              </div>
            </div>

            <div className="w-full border-t border-white/25 pt-5 grid grid-cols-3 gap-3 text-center">
              <div>
                <div className="font-mono-num text-[17px] font-bold text-[#3DE8F0] drop-shadow-[0_1px_6px_rgba(4,12,26,0.55)]">
                  &lt; 45 min
                </div>
                <div className="text-[11px] text-[#EAF2FC] mt-0.5">Parada / unidad</div>
              </div>
              <div className="border-x border-white/25 px-2">
                <div className="font-mono-num text-[17px] font-bold text-[#9BE564] drop-shadow-[0_1px_6px_rgba(4,12,26,0.55)]">
                  0
                </div>
                <div className="text-[11px] text-[#EAF2FC] mt-0.5">Trabajo en altura</div>
              </div>
              <div>
                <div className="font-mono-num text-[17px] font-bold text-[#F7B65E] drop-shadow-[0_1px_6px_rgba(4,12,26,0.55)]">
                  &lt; 48 h
                </div>
                <div className="text-[11px] text-[#EAF2FC] mt-0.5">Cobertura CyL</div>
              </div>
            </div>
          </LiquidGlassCard>
        </div>
      </div>
    );
  }

  if (slideId === 2) {
    return (
      <div
        ref={slideRootRef}
        data-slide-root={2}
        className="w-[1280px] h-[720px] bg-transparent text-[#F4F7FB] flex flex-col relative overflow-hidden select-none"
      >
        <SlideBackgroundScrim />
        <SlideHeader slideId={2} />
        <div className="relative z-10 px-11 flex-1 grid grid-cols-12 gap-5 items-stretch pb-2">
          <div className="col-span-8 flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-4 flex-1 min-h-0">
              {SECTOR_KPIS.map((kpi, idx) => (
                <SectorKpiCard key={kpi.id} index={idx} {...kpi} />
              ))}
            </div>
            <div
              data-anim-card
              data-anim-hover
              className="bg-[#153560] border border-[#00C2CB]/50 rounded-2xl p-5 flex items-center gap-5"
            >
              <div
                data-anim-icon
                className="w-16 h-16 rounded-full bg-[#0B1F3A] border-2 border-[#00C2CB] flex items-center justify-center shrink-0"
              >
                <Wind className="w-8 h-8 text-[#00C2CB]" />
              </div>
              <div>
                <h3 data-anim-text className="text-[19px] font-bold text-[#F4F7FB] mb-1">
                  Desafío operativo: fatiga estructural acumulada
                </h3>
                <p data-anim-text className="text-[14.5px] text-[#A9BCD4] leading-snug">
                  La antigüedad eleva microgrietas, erosión en el borde de ataque y delaminaciones; exige inspecciones más precisas o planificar repotenciación.
                </p>
              </div>
            </div>
          </div>

          <div
            data-anim-card
            className="col-span-4 bg-[#112B4F] border border-[#21497A] rounded-2xl p-5 flex flex-col gap-3"
          >
            <div className="flex flex-col flex-1 min-h-0">
              <div data-anim-rule className="h-1 w-20 rounded-full bg-[#9BE564] mb-2.5 shrink-0" />
              <div className="flex items-center justify-between mb-2.5 shrink-0">
                <div className="text-[12px] font-bold tracking-[0.12em] uppercase text-[#9BE564]">
                  Mapa Eólico · Castilla y León
                </div>
                <span className="text-[10.5px] font-mono-num text-[#00C2CB] font-semibold">
                  9 provincias
                </span>
              </div>
              <div className="bg-[#08172C] border border-[#00C2CB]/45 rounded-xl p-2 relative flex-1 min-h-0 flex flex-col justify-between">
                <svg
                  viewBox="0 0 320 260"
                  className="w-full flex-1 min-h-0"
                  aria-label="Mapa de Castilla y León con delimitación provincial y polos eólicos"
                >
                  <defs>
                    <linearGradient id="cylRegionFill" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#143D66" />
                      <stop offset="55%" stopColor="#102F54" />
                      <stop offset="100%" stopColor="#0C2342" />
                    </linearGradient>
                    <clipPath id="cylMapClip">
                      <polygon points={CYL_BORDER_POINTS} />
                    </clipPath>
                  </defs>

                  {[52, 104, 156, 208].map((y) => (
                    <line
                      key={`h-${y}`}
                      x1="8"
                      y1={y}
                      x2="312"
                      y2={y}
                      stroke="#132E52"
                      strokeWidth="0.7"
                      strokeDasharray="2 4"
                    />
                  ))}
                  {[64, 128, 192, 256].map((x) => (
                    <line
                      key={`v-${x}`}
                      x1={x}
                      y1="8"
                      x2={x}
                      y2="252"
                      stroke="#132E52"
                      strokeWidth="0.7"
                      strokeDasharray="2 4"
                    />
                  ))}

                  <polygon
                    points={CYL_BORDER_POINTS}
                    fill="none"
                    stroke="#00C2CB"
                    strokeOpacity="0.22"
                    strokeWidth="6.5"
                    strokeLinejoin="round"
                  />

                  <polygon
                    points={CYL_BORDER_POINTS}
                    fill="url(#cylRegionFill)"
                    stroke="none"
                  />
                  <g clipPath="url(#cylMapClip)">
                    {CYL_PROVINCE_POLYGONS.map((prov, idx) => (
                      <path
                        key={prov.code}
                        d={prov.d}
                        fill={prov.highlight ? '#9BE564' : idx % 2 === 0 ? '#164270' : '#0E2C52'}
                        fillOpacity={prov.highlight ? 0.12 : 0.42}
                      />
                    ))}
                    {CYL_RELIEF_PATCHES.map((d, idx) => (
                      <path key={`rel-${idx}`} d={d} fill="#081A33" fillOpacity="0.46" />
                    ))}
                    <path
                      d={CYL_RIVER_DUERO}
                      fill="none"
                      stroke="#1D6BB0"
                      strokeWidth="3.2"
                      strokeOpacity="0.28"
                      strokeLinecap="round"
                    />
                    <path
                      data-anim-draw="line"
                      d={CYL_RIVER_DUERO}
                      fill="none"
                      stroke="#3991DB"
                      strokeWidth="1.45"
                      strokeOpacity="0.82"
                      strokeLinecap="round"
                    />
                    <text
                      x="189"
                      y="126.5"
                      fill="#6CB7F0"
                      fillOpacity="0.78"
                      fontSize="5.8"
                      fontStyle="italic"
                      fontWeight="600"
                    >
                      Río Duero
                    </text>
                  </g>

                  {CYL_PROVINCE_LINES.map((d, idx) => (
                    <path
                      key={idx}
                      d={d}
                      fill="none"
                      stroke="#4E94D4"
                      strokeOpacity="0.62"
                      strokeWidth="0.95"
                      strokeDasharray="2.2 2.2"
                      strokeLinecap="round"
                    />
                  ))}

                  <polygon
                    data-anim-draw="line"
                    points={CYL_BORDER_POINTS}
                    fill="none"
                    stroke="#00C2CB"
                    strokeWidth="2.0"
                    strokeLinejoin="round"
                  />

                  {/* Enclave Condado de Treviño (Burgos) */}
                  <polygon
                    points={CYL_TREVINO_POINTS}
                    fill="#123862"
                    stroke="#00C2CB"
                    strokeWidth="1.35"
                    strokeLinejoin="round"
                  />

                  {CYL_WIND_CLUSTERS.map((wc) => (
                    <g key={wc.name}>
                      <circle
                        cx={wc.x}
                        cy={wc.y}
                        r={wc.radius}
                        fill={wc.color}
                        fillOpacity="0.10"
                        stroke={wc.color}
                        strokeOpacity="0.30"
                        strokeWidth="0.8"
                        strokeDasharray="2 2"
                      />
                      <g transform={`translate(${wc.x}, ${wc.y})`} opacity="0.9">
                        <line x1="0" y1="0" x2="0" y2="7.5" stroke={wc.color} strokeWidth="1.2" />
                        <g data-anim-rotor>
                          <circle cx="0" cy="0" r="6" fill="transparent" pointerEvents="none" />
                          <line x1="0" y1="0" x2="0" y2="-5.2" stroke="#F4F7FB" strokeWidth="1" />
                          <line x1="0" y1="0" x2="4.5" y2="2.6" stroke="#F4F7FB" strokeWidth="1" />
                          <line x1="0" y1="0" x2="-4.5" y2="2.6" stroke="#F4F7FB" strokeWidth="1" />
                        </g>
                        <circle cx="0" cy="0" r="1.2" fill="#F4F7FB" />
                      </g>
                    </g>
                  ))}

                  <g transform="translate(90, 141.1)">
                    <circle
                      data-anim-pulse
                      cx={0}
                      cy={0}
                      r={20}
                      fill="none"
                      stroke="#9BE564"
                      strokeWidth="0.9"
                      strokeDasharray="3 3"
                    />
                  </g>
                  <circle
                    data-anim-draw="line"
                    cx={90}
                    cy={141.1}
                    r={10.5}
                    fill="none"
                    stroke="#9BE564"
                    strokeWidth="1.2"
                    strokeOpacity="0.7"
                  />

                  {SECTOR_NODES.map((n) => {
                    const side = n.labelSide ?? 'right';
                    const tx =
                      side === 'left'
                        ? n.x - 7.5
                        : side === 'right'
                          ? n.x + 7.5
                          : n.x;
                    const ty =
                      side === 'top'
                        ? n.y - 7.5
                        : side === 'bottom'
                          ? n.y + (n.highlight ? 15.5 : 12)
                          : n.y + 3;
                    const anchor =
                      side === 'left'
                        ? 'end'
                        : side === 'right'
                          ? 'start'
                          : 'middle';
                    return (
                      <g key={n.name}>
                        <circle
                          cx={n.x}
                          cy={n.y}
                          r={n.highlight ? 4.8 : 3.5}
                          fill={n.color}
                          stroke="#F4F7FB"
                          strokeWidth="1.25"
                        />
                        <text
                          x={tx}
                          y={ty}
                          textAnchor={anchor}
                          fill={n.highlight ? '#9BE564' : '#F4F7FB'}
                          stroke="#08172C"
                          strokeWidth="2.8"
                          paintOrder="stroke"
                          fontSize={n.highlight ? '9.5' : '8.5'}
                          fontWeight={n.highlight ? '700' : '600'}
                        >
                          {n.name}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="flex items-center justify-between px-2 pt-1.5 pb-0.5 border-t border-[#183862] text-[10px] text-[#A9BCD4] shrink-0">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#9BE564]" /> Base Zamora
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#00C2CB]" /> Nodos CyL
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#F2A541]" /> Polo eólico
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3.5 pt-1 shrink-0">
              <svg viewBox="0 0 90 95" className="w-16 h-16 shrink-0" aria-hidden="true">
                <polygon points="41,92 49,92 47,36 43,36" fill="#00C2CB" />
                <g transform="translate(45, 36)">
                  <g data-anim-rotor>
                    <circle cx="0" cy="0" r="31" fill="transparent" pointerEvents="none" />
                    <polygon points="-2.4,0 2.4,0 1.4,-30 -1.4,-30" fill="#F4F7FB" />
                    <polygon points="-2.4,0 2.4,0 1.4,-30 -1.4,-30" fill="#F4F7FB" transform="rotate(120)" />
                    <polygon points="-2.4,0 2.4,0 1.4,-30 -1.4,-30" fill="#F4F7FB" transform="rotate(240)" />
                  </g>
                </g>
                <circle cx="45" cy="36" r="4.5" fill="#F4F7FB" />
              </svg>
              <p data-anim-text className="text-[12.5px] text-[#A9BCD4] leading-snug">
                Cobertura ágil en las 9 provincias (&lt; 48 h) sobre los principales corredores eólicos.
              </p>
            </div>
          </div>
        </div>
        <SlideFooter slideId={2} />
      </div>
    );
  }

  if (slideId === 3) {
    const iconMap = {
      clock: Clock,
      alert: AlertTriangle,
      euro: Euro,
      bolt: Zap,
    };

    const renderProblemSvg = (id: string, color: string) => {
      if (id === 'parada') {
        return (
          <svg
            viewBox="0 0 260 66"
            className="w-full h-[66px]"
            aria-label="Caída de generación eléctrica durante parada manual prolongada"
          >
            {[16, 34].map((y) => (
              <line
                key={y}
                x1="8"
                y1={y}
                x2="252"
                y2={y}
                stroke="#21497A"
                strokeOpacity="0.55"
                strokeWidth="0.9"
                strokeDasharray="2 3"
              />
            ))}
            <line x1="8" y1="48" x2="252" y2="48" stroke="#21497A" strokeWidth="1.1" />
            {/* Zero-generation outage trough */}
            <rect x="66" y="14" width="128" height="34" rx="4" fill={color} fillOpacity="0.11" />
            <path
              data-anim-draw="line"
              d="M 10 17 L 64 17 L 70 46 L 190 46 L 196 17 L 250 17"
              fill="none"
              stroke={color}
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="70" cy="46" r="3" fill="#08172C" stroke={color} strokeWidth="1.6" />
            <circle cx="190" cy="46" r="3" fill="#08172C" stroke={color} strokeWidth="1.6" />
            <text x="130" y="31" textAnchor="middle" fill={color} fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              0 MW · PARADA
            </text>
            <text x="130" y="61" textAnchor="middle" fill="#A9BCD4" fontSize="8" fontWeight="600" letterSpacing="0.8">
              PÉRDIDA DE GENERACIÓN · HORAS / DÍAS
            </text>
          </svg>
        );
      }

      if (id === 'altura') {
        return (
          <svg
            viewBox="0 0 260 66"
            className="w-full h-[66px]"
            aria-label="Exposición vertical de técnicos suspendidos a más de 80-100 metros"
          >
            {/* Critical altitude band */}
            <rect x="118" y="6" width="134" height="32" rx="4" fill={color} fillOpacity="0.13" />
            <line x1="118" y1="6" x2="118" y2="48" stroke={color} strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2.5 2.5" />
            <line x1="8" y1="48" x2="252" y2="48" stroke="#21497A" strokeWidth="1.1" />
            {/* Tower & rotor silhouette + rope drop */}
            <line x1="42" y1="48" x2="42" y2="14" stroke="#A9BCD4" strokeWidth="1.8" />
            <circle cx="42" cy="14" r="2.5" fill={color} />
            <path
              data-anim-draw="line"
              d="M 42 14 L 106 29 L 244 29"
              fill="none"
              stroke={color}
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="106" cy="29" r="3.4" fill="#08172C" stroke={color} strokeWidth="1.8" />
            <circle cx="244" cy="29" r="3.4" fill={color} />
            <text x="185" y="18" textAnchor="middle" fill={color} fontSize="7.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              ZONA CRÍTICA &gt; 80–100 m
            </text>
            <text x="130" y="61" textAnchor="middle" fill="#A9BCD4" fontSize="8" fontWeight="600" letterSpacing="0.8">
              DESCUELGUE CON CUERDAS · RIESGO DIRECTO
            </text>
          </svg>
        );
      }

      if (id === 'coste') {
        const bars = [26, 32, 38, 46, 54, 62];
        return (
          <svg
            viewBox="0 0 260 66"
            className="w-full h-[66px]"
            aria-label="Estructura de costes logísticos y medios de acceso vertical"
          >
            {[16, 32].map((y) => (
              <line
                key={y}
                x1="12"
                y1={y}
                x2="248"
                y2={y}
                stroke="#21497A"
                strokeOpacity="0.55"
                strokeWidth="0.9"
                strokeDasharray="2 3"
              />
            ))}
            <line x1="12" y1="48" x2="248" y2="48" stroke="#21497A" strokeWidth="1.1" />
            {bars.map((h, i) => {
              const w = 22;
              const x = 24 + i * 38;
              const barH = Math.round(h * 0.62);
              const y = 48 - barH;
              const isHigh = i >= 4;
              return (
                <rect
                  key={x}
                  x={x}
                  y={y}
                  width={w}
                  height={barH}
                  rx="3"
                  fill={isHigh ? color : i >= 2 ? '#4E94D4' : '#21497A'}
                  fillOpacity={isHigh ? 0.92 : 0.8}
                />
              );
            })}
            <path
              data-anim-draw="line"
              d="M 35 34 L 111 26 L 187 17 L 225 10"
              fill="none"
              stroke={color}
              strokeWidth="1.9"
              strokeLinecap="round"
            />
            <circle cx="225" cy="10" r="3.4" fill="#08172C" stroke={color} strokeWidth="1.8" />
            <text x="130" y="61" textAnchor="middle" fill="#A9BCD4" fontSize="8" fontWeight="600" letterSpacing="0.8">
              ACCESO VERTICAL · PERSONAL · LOGÍSTICA
            </text>
          </svg>
        );
      }

      return (
        <svg
          viewBox="0 0 260 66"
          className="w-full h-[66px]"
          aria-label="Escalada exponencial del coste de reparación al esperar al fallo"
        >
          <rect x="156" y="8" width="92" height="40" rx="4" fill={color} fillOpacity="0.11" />
          <line x1="156" y1="8" x2="156" y2="48" stroke={color} strokeOpacity="0.45" strokeWidth="1" strokeDasharray="2.5 2.5" />
          <line x1="12" y1="48" x2="248" y2="48" stroke="#21497A" strokeWidth="1.1" />
          <path
            d="M 14 44 C 70 43, 122 36, 158 24 C 192 13, 222 10, 246 9 L 246 48 L 14 48 Z"
            fill={color}
            fillOpacity="0.1"
          />
          <path
            data-anim-draw="line"
            d="M 14 44 C 70 43, 122 36, 158 24 C 192 13, 222 10, 246 9"
            fill="none"
            stroke={color}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="158" cy="24" r="3.6" fill="#08172C" stroke={color} strokeWidth="1.8" />
          <circle cx="246" cy="9" r="3.6" fill={color} />
          <text x="202" y="34" textAnchor="middle" fill={color} fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            FALLO MAYOR
          </text>
          <text x="130" y="61" textAnchor="middle" fill="#A9BCD4" fontSize="8" fontWeight="600" letterSpacing="0.8">
            ESCALADA CORRECTIVA SIN DETECCIÓN
          </text>
        </svg>
      );
    };

    return (
      <div
        ref={slideRootRef}
        data-slide-root={3}
        className="w-[1280px] h-[720px] bg-transparent text-[#F4F7FB] flex flex-col relative overflow-hidden select-none"
      >
        <SlideBackgroundScrim />
        <SlideHeader slideId={3} />
        <div className="relative z-10 px-11 flex-1 grid grid-cols-12 gap-5 items-stretch pb-2 min-h-0">
          {/* Left 4 cols: Field Evidence Panel (Slide 02 style container + technician photo preserved) */}
          <div
            data-anim-card
            className="col-span-4 bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col gap-3 min-h-0 relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#FF6B6B]"
            />
            <div className="relative z-10 flex flex-col flex-1 min-h-0">
              <div data-anim-rule className="h-1 w-20 rounded-full bg-[#FF6B6B] mb-2.5 shrink-0" />
              <div className="flex items-center justify-between gap-2 mb-2.5 shrink-0">
                <div className="text-[11.5px] font-bold tracking-[0.11em] uppercase text-[#FF6B6B] truncate">
                  Inspección tradicional
                </div>
                <span className="text-[10.5px] font-mono-num text-[#F2A541] font-semibold whitespace-nowrap shrink-0">
                  Enfoque reactivo
                </span>
              </div>

              <div className="bg-[#08172C] border border-[#FF6B6B]/45 rounded-xl overflow-hidden relative flex-1 min-h-0 flex flex-col justify-end">
                <SlideImageWithFallback
                  src={IMAGES.tecnico}
                  alt="Técnico de mantenimiento eólico colgado de una pala a gran altura"
                  className="!absolute inset-0 w-full h-full"
                  imgClassName="object-[center_28%]"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(8,23,44,0.96) 0%, rgba(8,23,44,0.68) 38%, rgba(8,23,44,0.08) 100%)',
                  }}
                />
                <div className="relative z-10 p-4 flex flex-col gap-1.5">
                  <div className="flex items-baseline gap-2">
                    <span
                      data-anim-counter
                      data-counter-target="> 80–100"
                      className="font-display font-extrabold text-[28px] leading-none text-[#F4F7FB] font-mono-num"
                    >
                      &gt; 80–100
                    </span>
                    <span className="text-[12px] font-bold uppercase tracking-wider text-[#FF6B6B] font-mono-num">
                      m altura
                    </span>
                  </div>
                  <p data-anim-text className="text-[12.5px] text-[#DCE7F5] leading-snug">
                    Descuelgue vertical con cuerdas y aerogenerador detenido sin producir energía.
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-3 border-t border-[#1E3E68]/80 pt-2.5 shrink-0">
              <div
                data-anim-icon
                className="w-10 h-10 rounded-xl bg-[#08172C] border border-[#FF6B6B]/55 flex items-center justify-center shrink-0"
              >
                <AlertTriangle className="w-5 h-5 text-[#FF6B6B]" />
              </div>
              <p data-anim-text className="text-[12px] text-[#A9BCD4] leading-snug">
                Cuatro cuellos de botella críticos penalizan seguridad, disponibilidad y margen operativo.
              </p>
            </div>
          </div>

          {/* Right 8 cols: 2x2 Slide-02-style Telemetry Cards for the 4 Problems */}
          <div className="col-span-8 grid grid-cols-2 grid-rows-2 gap-4 min-h-0">
            {PROBLEMS.map((p, idx) => {
              const Icon = iconMap[p.icon];
              const isAltitude = p.id === 'altura';
              return (
                <div
                  key={p.id}
                  data-anim-card
                  data-anim-hover
                  className="bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col justify-between min-h-0 relative overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl"
                    style={{ backgroundColor: p.accent }}
                  />

                  {/* Recessed Architectural Header */}
                  <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        data-anim-icon
                        className="w-8 h-8 rounded-lg bg-[#08172C] border flex items-center justify-center shrink-0"
                        style={{ borderColor: `${p.accent}80` }}
                      >
                        <Icon className="w-4 h-4" style={{ color: p.accent }} />
                      </div>
                      <span className="text-[11px] font-semibold text-[#A9BCD4] truncate">
                        {p.kicker}
                      </span>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="font-mono-num text-[10.5px] font-semibold" style={{ color: p.accent }}>
                        0{idx + 1}
                      </span>
                      <div data-anim-rule className="h-1 w-10 rounded-full" style={{ backgroundColor: p.accent }} />
                    </div>
                  </div>

                  {/* Hero Tabular Metric + Title */}
                  <div className="relative z-10 my-auto py-1.5">
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      {isAltitude ? (
                        <>
                          <span
                            data-anim-counter
                            data-counter-target="> 80–100"
                            className="font-display font-extrabold text-[30px] leading-none tracking-tight text-[#F4F7FB] font-mono-num"
                          >
                            &gt; 80–100
                          </span>
                          <span
                            className="text-[13px] font-bold uppercase tracking-wider font-mono-num"
                            style={{ color: p.accent }}
                          >
                            metros
                          </span>
                        </>
                      ) : (
                        <span className="font-display font-extrabold text-[28px] leading-none tracking-tight text-[#F4F7FB] font-mono-num">
                          {p.metric}
                        </span>
                      )}
                    </div>
                    <div className="text-[16px] font-bold mt-2 leading-tight" style={{ color: p.accent }}>
                      {p.title}
                    </div>
                    <div data-anim-text className="text-[12px] text-[#DCE7F5]/85 leading-snug mt-0.5">
                      {p.desc}
                    </div>
                  </div>

                  {/* Tailored Domain SVG Telemetry Footer */}
                  <div className="relative z-10 border-t border-[#1E3E68]/80 pt-2 shrink-0">
                    {renderProblemSvg(p.id, p.accent)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <SlideFooter slideId={3} />
      </div>
    );
  }

  if (slideId === 4) {
    const iconMap = {
      drone: DroneIcon,
      flame: Flame,
      cpu: Cpu,
    };
    const sensorChannels = ['ÓPTICO · RGB ULTRA HD', 'TÉRMICO · TERMOGRAFÍA IR', 'ANALÍTICA · VISIÓN IA'];
    const flowIcons = [DroneIcon, Flame, Cpu, FileText, ShieldCheck, CheckCircle2];
    return (
      <div
        ref={slideRootRef}
        data-slide-root={4}
        className="w-[1280px] h-[720px] bg-transparent text-[#F4F7FB] flex flex-col relative overflow-hidden select-none"
      >
        <SlideBackgroundScrim />
        <SlideHeader slideId={4} />
        <div className="relative z-10 px-11 flex-1 flex flex-col gap-4 pb-2 min-h-0">
          {/* Top Split: Multimodal Stack (Left) + Muted Drone Inspection Video (Right) */}
          <div className="grid grid-cols-12 gap-5 items-stretch flex-1 min-h-0">
            <div
              data-anim-card
              className="col-span-6 bg-[#112B4F] border border-[#00C2CB]/55 rounded-2xl p-5 flex flex-col justify-between min-h-0 relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#00C2CB]"
              />
              <div className="relative z-10 flex items-center justify-between gap-3 shrink-0">
                <div>
                  <div data-anim-rule className="h-1 w-20 rounded-full bg-[#00C2CB] mb-2" />
                  <h3 data-anim-text className="text-[18.5px] font-bold text-[#F4F7FB] leading-tight">
                    Inspección multimodal sin contacto
                  </h3>
                </div>
                <span className="font-mono-num text-[11px] font-semibold text-[#00C2CB] shrink-0">
                  RGB + IR + IA
                </span>
              </div>

              <div className="relative z-10 flex flex-col gap-2.5 my-auto py-1">
                {SOLUTION_PILLARS.map((pil, idx) => {
                  const Icon = iconMap[pil.icon];
                  return (
                    <div
                      key={pil.title}
                      data-anim-row
                      data-anim-hover
                      className="relative overflow-hidden flex items-center gap-3.5 bg-[#08172C]/85 border border-[#21497A]/80 rounded-xl px-3.5 py-2.5"
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-8 -right-8 w-24 h-24 rounded-full opacity-15 blur-2xl"
                        style={{ backgroundColor: pil.accent }}
                      />
                      <div
                        data-anim-icon
                        className="relative z-10 w-10 h-10 rounded-full bg-[#071529] border-2 flex items-center justify-center shrink-0"
                        style={{
                          borderColor: pil.accent,
                          boxShadow: `0 0 12px ${pil.accent}24`,
                        }}
                      >
                        <Icon className="w-4 h-4" style={{ color: pil.accent }} />
                      </div>
                      <div className="relative z-10 min-w-0 flex-1">
                        <div
                          className="text-[10px] font-mono-num font-bold tracking-wider uppercase"
                          style={{ color: pil.accent }}
                        >
                          {sensorChannels[idx]}
                        </div>
                        <div className="text-[14.5px] font-bold text-[#F4F7FB] leading-tight">{pil.title}</div>
                        <div className="text-[12px] text-[#A9BCD4] leading-snug">{pil.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Compact SVG Multimodal Sensor Fusion Bus */}
              <div className="relative z-10 border-t border-[#1E3E68]/80 pt-2 shrink-0">
                <svg viewBox="0 0 480 38" className="w-full h-9" aria-hidden="true">
                  <line
                    data-anim-draw="line"
                    x1="46"
                    y1="11"
                    x2="434"
                    y2="11"
                    stroke="#00C2CB"
                    strokeOpacity="0.6"
                    strokeWidth="1.6"
                    strokeDasharray="3 3"
                  />
                  {[
                    { x: 46, label: 'Captura RGB', color: '#00C2CB', anchor: 'start' as const },
                    { x: 175, label: 'Sensor IR', color: '#F2A541', anchor: 'middle' as const },
                    { x: 305, label: 'Motor IA', color: '#9BE564', anchor: 'middle' as const },
                    { x: 434, label: 'Informe CyL', color: '#00C2CB', anchor: 'end' as const },
                  ].map((node) => (
                    <g key={node.label}>
                      <circle cx={node.x} cy="11" r="4.5" fill="#08172C" stroke={node.color} strokeWidth="2" />
                      <text
                        x={node.x}
                        y="32"
                        textAnchor={node.anchor}
                        fill="#A9BCD4"
                        fontSize="10"
                        fontWeight="600"
                      >
                        {node.label}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>

            <div
              data-anim-card
              className="col-span-6 bg-[#08172C] border border-[#21497A] rounded-2xl p-3.5 flex flex-col justify-between min-h-0 relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#00C2CB]"
              />
              <div className="relative z-10 flex items-center justify-between px-1 pb-2 shrink-0">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#00C2CB]">
                  Captación aérea en tiempo real
                </span>
                <span className="font-mono-num text-[11px] text-[#A9BCD4]">
                  LiDAR · Dual RGB/IR
                </span>
              </div>

              <div
                data-anim-media="frame"
                className="relative z-10 w-full aspect-video rounded-xl overflow-hidden bg-[#071529] border border-[#21497A]/80 my-auto"
              >
                <DroneVideoPlayer src={IMAGES.dronVideo} poster={IMAGES.dron} />
              </div>

              <div className="relative z-10 flex items-center justify-between gap-3 px-1 pt-2 shrink-0">
                <span data-anim-text className="text-[12.5px] font-semibold text-[#DCE7F5] truncate">
                  Dron industrial con carga dual RGB + sensor térmico IR
                </span>
                <span className="font-mono-num text-[11.5px] font-semibold text-[#9BE564] shrink-0">
                  Diagnóstico &lt; 45 min
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Row: Connected 6-Node Operational Pipeline */}
          <div
            data-anim-card
            className="bg-[#112B4F]/95 border border-[#21497A] rounded-2xl px-6 py-3.5 shrink-0 relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#9BE564]"
            />
            <div className="relative z-10 flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div data-anim-rule className="h-1 w-10 rounded-full bg-[#9BE564]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9BE564]">
                  Flujo operativo completo
                </span>
              </div>
              <span className="text-[11.5px] text-[#A9BCD4]">
                Del vuelo en parque al informe técnico georreferenciado
              </span>
            </div>

            <div className="relative z-10">
              <svg
                viewBox="0 0 1200 4"
                preserveAspectRatio="none"
                className="absolute left-0 right-0 top-[18px] w-full h-1 pointer-events-none"
                aria-hidden="true"
              >
                <line
                  data-anim-draw="line"
                  x1="100"
                  y1="2"
                  x2="1100"
                  y2="2"
                  stroke="#00C2CB"
                  strokeOpacity="0.55"
                  strokeWidth="2.5"
                />
              </svg>
              <div className="grid grid-cols-6 gap-0">
                {FLOW_STEPS.map((st, idx) => {
                  const FIcon = flowIcons[idx];
                  return (
                    <div
                      key={st.step}
                      data-anim-step
                      data-anim-hover
                      className="relative z-10 flex flex-col items-center text-center px-2"
                    >
                      <div
                        data-anim-icon
                        className="w-9 h-9 rounded-full bg-[#08172C] border-2 flex items-center justify-center mb-1.5"
                        style={{
                          borderColor: st.color,
                          boxShadow: `0 0 12px ${st.color}28`,
                        }}
                      >
                        <FIcon className="w-4 h-4" style={{ color: st.color }} />
                      </div>
                      <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#F4F7FB] leading-tight">
                        <span className="font-mono-num text-[11px] font-bold" style={{ color: st.color }}>
                          0{st.step}
                        </span>
                        <span>{st.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        <SlideFooter slideId={4} />
      </div>
    );
  }

  if (slideId === 5) {
    const icons = [Clock, Zap, ShieldCheck, FileText];
    const maxHours = 45;
    const opShifts = [
      { label: 'Exposición en altura', before: '> 80–100 m', after: '0 m', afterColor: '#9BE564' },
      { label: 'Respuesta en CyL', before: 'Días', after: '< 48 h', afterColor: '#00C2CB' },
      { label: 'Entregable técnico', before: 'Partes manuales', after: 'Georreferenciado', afterColor: '#F2A541' },
    ];
    return (
      <div
        ref={slideRootRef}
        data-slide-root={5}
        className="w-[1280px] h-[720px] bg-transparent text-[#F4F7FB] flex flex-col relative overflow-hidden select-none"
      >
        <SlideBackgroundScrim />
        <SlideHeader slideId={5} />
        <div className="relative z-10 px-11 flex-1 flex flex-col gap-4 pb-2 min-h-0">
          {/* Top 4-KPI Bento Row */}
          <div className="grid grid-cols-4 gap-4 shrink-0">
            {ADVANTAGES.map((adv, idx) => {
              const Icon = icons[idx];
              return (
                <div
                  key={adv.metric}
                  data-anim-card
                  data-anim-hover
                  className="bg-[#112B4F] border border-[#21497A] rounded-2xl px-5 py-4 flex flex-col justify-between min-h-[152px] relative overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl"
                    style={{ backgroundColor: adv.color }}
                  />
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <div
                      data-anim-rule
                      className="h-1 w-14 rounded-full"
                      style={{ backgroundColor: adv.color }}
                    />
                    <div
                      data-anim-icon
                      className="w-8 h-8 rounded-lg bg-[#08172C] border border-[#21497A] flex items-center justify-center shrink-0"
                    >
                      <Icon className="w-4 h-4" style={{ color: adv.color }} />
                    </div>
                  </div>
                  <div
                    data-anim-counter
                    data-counter-target={adv.metric}
                    className="relative z-10 font-display text-[34px] leading-none font-extrabold font-mono-num my-2.5 whitespace-nowrap"
                    style={{ color: adv.color }}
                  >
                    {adv.metric}
                  </div>
                  <div data-anim-text className="relative z-10 text-[13px] text-[#DCE7F5] leading-snug">
                    {adv.label}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Asymmetric Split: Horizontal Bar Benchmark + Operational Shift */}
          <div className="flex-1 grid grid-cols-12 gap-5 min-h-0">
            <div
              data-anim-card
              className="col-span-7 bg-[#112B4F] border border-[#00C2CB]/55 rounded-2xl px-6 py-5 flex flex-col justify-between min-h-0 relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#00C2CB]"
              />
              <div className="relative z-10 flex items-start justify-between gap-4 shrink-0">
                <div>
                  <div data-anim-rule className="h-1 w-20 rounded-full bg-[#00C2CB] mb-2.5" />
                  <h3 data-anim-text className="text-[18px] font-bold text-[#F4F7FB] leading-tight">
                    Tiempo de parada por aerogenerador (horas)
                  </h3>
                  <p data-anim-text className="text-[12.5px] text-[#A9BCD4] mt-0.5">
                    Comparativa ilustrativa entre método tradicional y dron + IA
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] font-medium text-[#A9BCD4]">Escala visual</div>
                  <div className="font-mono-num text-[13px] font-bold text-[#00C2CB]">0 – 45 h</div>
                </div>
              </div>

              {/* Horizontal Comparative Bars */}
              <div className="relative z-10 flex-1 flex flex-col justify-center gap-6 my-2 px-1">
                {/* Vertical reference grid lines */}
                <div className="absolute inset-0 pointer-events-none flex justify-between px-1">
                  {[0, 15, 30, 45].map((tick) => (
                    <div
                      key={tick}
                      className="h-full border-l border-dashed border-[#1E3E68] relative"
                    >
                      <span className="absolute -bottom-5 -translate-x-1/2 text-[10.5px] font-mono-num text-[#7D95B5]">
                        {tick}h
                      </span>
                    </div>
                  ))}
                </div>

                {DOWNTIME_COMPARISON.map((bar) => {
                  const widthPct = Math.max(3.5, (bar.hours / maxHours) * 100);
                  const isPredicted = bar.color === '#00C2CB';
                  return (
                    <div key={bar.label} data-anim-row className="relative z-10 flex flex-col gap-2">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[14px] font-semibold text-[#F4F7FB]">
                          {bar.label}
                        </span>
                        <span
                          className="font-mono-num text-[15px] font-bold whitespace-nowrap"
                          style={{ color: bar.color }}
                        >
                          {bar.display}
                        </span>
                      </div>
                      <div className="w-full h-7 rounded-lg bg-[#08172C] border border-[#21497A] p-1 flex items-center">
                        <div
                          data-anim-bar-x
                          className="h-full rounded-md"
                          style={{
                            width: `${widthPct}%`,
                            backgroundColor: bar.color,
                            boxShadow: isPredicted ? '0 0 14px rgba(0, 194, 203, 0.45)' : 'none',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="relative z-10 pt-4 border-t border-[#21497A]/80 flex items-center justify-between text-[11.5px] text-[#A9BCD4] shrink-0">
                <span>* Gráfico ilustrativo para comparación visual del caso práctico.</span>
                <span className="font-mono-num font-semibold text-[#9BE564]">Días → &lt; 45 min</span>
              </div>
            </div>

            <div
              data-anim-card
              className="col-span-5 bg-[#08172C] border border-[#21497A] rounded-2xl px-6 py-5 flex flex-col justify-between min-h-0 relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#9BE564]"
              />
              <div className="relative z-10 shrink-0">
                <div data-anim-rule className="h-1 w-20 rounded-full bg-[#9BE564] mb-2.5" />
                <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9BE564]">
                  Salto operativo
                </div>
                <h3 data-anim-text className="text-[18px] font-bold text-[#F4F7FB] leading-tight mt-0.5">
                  Antes vs. Ventara
                </h3>
              </div>

              <div className="relative z-10 flex-1 flex flex-col justify-center divide-y divide-[#21497A]/80 my-1">
                {opShifts.map((row) => (
                  <div
                    key={row.label}
                    data-anim-row
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#F4F7FB]">{row.label}</div>
                      <div className="text-[11.5px] font-mono-num text-[#7D95B5] line-through decoration-[#FF6B6B]/70 mt-0.5">
                        {row.before}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <ArrowRight className="w-4 h-4 text-[#6A84A8]" aria-hidden="true" />
                      <span
                        className="font-mono-num text-[14.5px] font-bold whitespace-nowrap"
                        style={{ color: row.afterColor }}
                      >
                        {row.after}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="relative z-10 pt-3 border-t border-[#21497A]/80 text-[12px] text-[#A9BCD4] leading-snug shrink-0">
                Sin descuelgue con cuerdas, mínima pérdida energética y trazabilidad histórica por turbina.
              </div>
            </div>
          </div>
        </div>
        <SlideFooter slideId={5} />
      </div>
    );
  }

  if (slideId === 6) {
    const renderCanvasCell = (
      key: keyof typeof CANVAS_BLOCKS,
      highlighted = false,
      extraClass = '',
    ) => {
      const blk = CANVAS_BLOCKS[key];
      return (
        <div
          data-anim-card
          data-anim-hover
          className={`relative overflow-hidden rounded-xl px-3 py-2.5 flex flex-col border ${
            highlighted ? 'bg-[#153560]' : 'bg-[#112B4F]'
          } ${extraClass}`}
          style={{ borderColor: highlighted ? blk.color : '#21497A' }}
        >
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl ${
              highlighted ? 'opacity-20' : 'opacity-15'
            }`}
            style={{ backgroundColor: blk.color }}
          />
          <div data-anim-rule className="relative z-10 h-1 w-14 rounded-full mb-1.5" style={{ backgroundColor: blk.color }} />
          <div className="relative z-10 flex items-center gap-2 mb-1.5">
            <span
              data-anim-icon
              className="w-6 h-6 rounded-full bg-[#071529] border flex items-center justify-center text-[11px] font-bold font-mono-num shrink-0"
              style={{ borderColor: blk.color, color: blk.color }}
            >
              {blk.number}
            </span>
            <span className="text-[12.5px] font-bold leading-tight" style={{ color: blk.color }}>
              {blk.title}
            </span>
          </div>
          <ul className="relative z-10 space-y-0.5 text-[10.5px] text-[#E6EFFA] leading-snug">
            {blk.items.map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <span style={{ color: blk.color }} className="font-bold">▸</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    };

    return (
      <div
        ref={slideRootRef}
        data-slide-root={6}
        className="w-[1280px] h-[720px] bg-transparent text-[#F4F7FB] flex flex-col relative overflow-hidden select-none"
      >
        <SlideBackgroundScrim />
        <SlideHeader slideId={6} />
        <div className="relative z-10 px-11 flex-1 min-h-0 flex flex-col gap-2.5 pb-1">
          <div className="grid grid-cols-5 gap-2.5 flex-1 min-h-0">
            {renderCanvasCell('partners', false, 'h-full')}
            <div className="flex flex-col gap-2.5 min-h-0">
              {renderCanvasCell('activities', false, 'flex-1')}
              {renderCanvasCell('resources', false, 'flex-1')}
            </div>
            {renderCanvasCell('value', true, 'h-full')}
            <div className="flex flex-col gap-2.5 min-h-0">
              {renderCanvasCell('relationships', false, 'flex-1')}
              {renderCanvasCell('channels', false, 'flex-1')}
            </div>
            {renderCanvasCell('segments', false, 'h-full')}
          </div>
          <div className="grid grid-cols-2 gap-2.5 shrink-0">
            {renderCanvasCell('costs', false, '')}
            {renderCanvasCell('revenue', false, '')}
          </div>
        </div>
        <SlideFooter slideId={6} />
      </div>
    );
  }

  if (slideId === 7) {
    const segBlk = CANVAS_BLOCKS.segments;
    const relBlk = CANVAS_BLOCKS.relationships;
    const chanBlk = CANVAS_BLOCKS.channels;
    const revBlk = CANVAS_BLOCKS.revenue;

    const segmentVisuals = [
      { tag: 'PyMEs', icon: Wind },
      { tag: 'O&M', icon: Settings },
      { tag: 'Comunidades', icon: Handshake },
      { tag: 'Veteranos', icon: Clock },
    ];
    const relIcons = [Users, Globe, ShieldCheck, Zap];
    const channelVisuals = [
      { tag: 'Web', icon: Globe },
      { tag: 'B2B', icon: Handshake },
      { tag: 'Sector', icon: Users },
      { tag: 'Alianzas', icon: Rocket },
    ];

    const r = 54;
    const circ = 2 * Math.PI * r;
    let cumulative = 0;

    return (
      <div
        ref={slideRootRef}
        data-slide-root={7}
        className="w-[1280px] h-[720px] bg-transparent text-[#F4F7FB] flex flex-col relative overflow-hidden select-none"
      >
        <SlideBackgroundScrim />
        <SlideHeader slideId={7} />
        <div className="relative z-10 px-11 flex-1 grid grid-cols-12 gap-5 pb-2 items-stretch min-h-0">
          {/* Left External Market Engine (Blocks 1, 4 & 3) matching Slide 8 visual grammar */}
          <div className="col-span-8 flex flex-col gap-3.5 min-h-0">
            <div className="grid grid-cols-2 gap-4 flex-1 min-h-0">
              {/* Block 1: Segmentos de Clientes (2x2 Visual Medallion Matrix + Mini SVG Corridor) */}
              <div
                data-anim-card
                data-anim-hover
                className="relative overflow-hidden bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col justify-between min-h-0"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl"
                  style={{ backgroundColor: segBlk.color }}
                />
                <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div
                      data-anim-icon
                      className="w-8 h-8 rounded-lg bg-[#08172C] border border-[#9BE564]/50 flex items-center justify-center shrink-0"
                    >
                      <Users className="w-4 h-4" style={{ color: segBlk.color }} />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-bold text-[#F4F7FB] leading-tight">{segBlk.title}</h3>
                      <div className="text-[10.5px] text-[#A9BCD4]">Mercado objetivo en CyL</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="font-mono-num text-[10.5px] font-semibold" style={{ color: segBlk.color }}>
                      Bloque 01
                    </span>
                    <div data-anim-rule className="h-1 w-12 rounded-full" style={{ backgroundColor: segBlk.color }} />
                  </div>
                </div>

                {/* 2x2 Visual Medallion Segment Grid */}
                <div className="relative z-10 grid grid-cols-2 gap-x-3.5 gap-y-3 my-auto py-2">
                  {segBlk.items.map((item, idx) => {
                    const vis = segmentVisuals[idx];
                    const SIcon = vis.icon;
                    return (
                      <div key={item} data-anim-row className="flex items-start gap-2.5">
                        <div
                          className="w-9 h-9 rounded-full bg-[#08172C] border border-[#9BE564]/65 flex items-center justify-center shrink-0 mt-0.5"
                          style={{ boxShadow: '0 0 12px rgba(155, 229, 100, 0.14)' }}
                        >
                          <SIcon className="w-4 h-4" style={{ color: segBlk.color }} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono-num font-bold uppercase tracking-wider text-[#9BE564]">
                            {vis.tag}
                          </div>
                          <div className="text-[11.5px] text-[#DCE7F5] leading-snug">{item}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Mini SVG Target Reach Line */}
                <div className="relative z-10 border-t border-[#1E3E68]/80 pt-2 shrink-0">
                  <svg viewBox="0 0 340 36" className="w-full h-9" aria-hidden="true">
                    <line
                      data-anim-draw="line"
                      x1="34"
                      y1="10"
                      x2="306"
                      y2="10"
                      stroke="#9BE564"
                      strokeOpacity="0.6"
                      strokeWidth="1.6"
                      strokeDasharray="3 3"
                    />
                    {[
                      { x: 34, label: 'Parques CyL' },
                      { x: 170, label: 'Flotas O&M' },
                      { x: 306, label: 'Repotenciación' },
                    ].map((n) => (
                      <g key={n.label}>
                        <circle cx={n.x} cy="10" r="4.5" fill="#08172C" stroke="#9BE564" strokeWidth="1.8" />
                        <text
                          x={n.x}
                          y="31"
                          textAnchor={n.x === 34 ? 'start' : n.x === 306 ? 'end' : 'middle'}
                          fill="#A9BCD4"
                          fontSize="9.5"
                          fontWeight="600"
                        >
                          {n.label}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              </div>

              {/* Block 4: Relación con Clientes (Connected Vertical Pipeline) */}
              <div
                data-anim-card
                data-anim-hover
                className="relative overflow-hidden bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col justify-between min-h-0"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#00C2CB]"
                />
                <div className="relative z-10 flex items-center justify-between gap-2 shrink-0 mb-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      data-anim-icon
                      className="w-8 h-8 rounded-lg bg-[#08172C] border border-[#00C2CB]/50 flex items-center justify-center shrink-0"
                    >
                      <Handshake className="w-4 h-4 text-[#00C2CB]" />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-bold text-[#F4F7FB] leading-tight">{relBlk.title}</h3>
                      <div className="text-[10.5px] text-[#A9BCD4]">Fidelización y soporte continuo</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="font-mono-num text-[10.5px] font-semibold text-[#00C2CB]">
                      Bloque 04
                    </span>
                    <div data-anim-rule className="h-1 w-12 rounded-full bg-[#00C2CB]" />
                  </div>
                </div>

                <div className="relative z-10 flex-1 flex flex-col justify-between py-2">
                  <svg
                    className="absolute left-[12px] top-[18px] bottom-[18px] w-[4px] h-[calc(100%-36px)] pointer-events-none"
                    viewBox="0 0 4 180"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <line
                      data-anim-draw="line"
                      x1="2"
                      y1="0"
                      x2="2"
                      y2="180"
                      stroke="#00C2CB"
                      strokeOpacity="0.65"
                      strokeWidth="2"
                    />
                  </svg>

                  {relBlk.items.map((item, idx) => {
                    const RIcon = relIcons[idx];
                    return (
                      <div
                        key={item}
                        data-anim-row
                        className="relative z-10 flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-full bg-[#08172C] border-2 border-[#00C2CB] flex items-center justify-center font-mono-num text-[10.5px] font-bold text-[#00C2CB] shrink-0">
                            {idx + 1}
                          </span>
                          <span className="text-[12px] text-[#DCE7F5] leading-snug">{item}</span>
                        </div>
                        <RIcon className="w-3.5 h-3.5 text-[#00C2CB]/75 shrink-0" aria-hidden="true" />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Block 3: Canales (Visual Distribution Bus Constellation) */}
            <div
              data-anim-card
              data-anim-hover
              className="relative overflow-hidden bg-[#112B4F] border border-[#21497A] rounded-2xl px-5 py-3.5 flex flex-col gap-2 shrink-0"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl"
                style={{ backgroundColor: chanBlk.color }}
              />
              <div className="relative z-10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div
                    data-anim-icon
                    className="w-7 h-7 rounded-lg bg-[#08172C] border border-[#F2A541]/50 flex items-center justify-center shrink-0"
                  >
                    <Globe className="w-4 h-4" style={{ color: chanBlk.color }} />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-[15.5px] font-bold text-[#F4F7FB]">
                      {chanBlk.number}. {chanBlk.title}
                    </h3>
                    <span className="text-[11px] text-[#A9BCD4]">
                      · Captación digital, venta técnica B2B y alianzas
                    </span>
                  </div>
                </div>
                <div data-anim-rule className="h-1 w-16 rounded-full shrink-0" style={{ backgroundColor: chanBlk.color }} />
              </div>

              <div className="relative z-10 pt-1">
                <svg
                  viewBox="0 0 1000 4"
                  preserveAspectRatio="none"
                  className="absolute left-0 right-0 top-[7px] w-full h-[3px] pointer-events-none"
                  aria-hidden="true"
                >
                  <line
                    data-anim-draw="line"
                    x1="125"
                    y1="2"
                    x2="875"
                    y2="2"
                    stroke="#F2A541"
                    strokeOpacity="0.65"
                    strokeWidth="2.5"
                  />
                </svg>

                <div className="grid grid-cols-4 gap-0 text-center">
                  {chanBlk.items.map((item, idx) => {
                    const vis = channelVisuals[idx];
                    const CIcon = vis.icon;
                    return (
                      <div key={item} data-anim-step className="relative z-10 flex flex-col items-center px-2">
                        <span className="w-2 h-2 rounded-full bg-[#F2A541]" aria-hidden="true" />
                        <span className="w-[1.5px] h-3 bg-[#F2A541]/60" aria-hidden="true" />
                        <div
                          className="w-9 h-9 rounded-full bg-[#08172C] border border-[#F2A541]/70 flex items-center justify-center mb-1.5"
                          style={{ boxShadow: '0 0 12px rgba(242, 165, 65, 0.16)' }}
                        >
                          <CIcon className="w-4 h-4" style={{ color: chanBlk.color }} />
                        </div>
                        <span className="text-[11px] text-[#DCE7F5] leading-tight">{item}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Revenue Architecture Column (Block 5 with Doughnut SVG & Mix Bars) */}
          <div
            data-anim-card
            className="relative overflow-hidden col-span-4 bg-[#08172C] border border-[#00C2CB]/45 rounded-2xl p-5 flex flex-col justify-between min-h-0"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#00C2CB]"
            />
            <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5">
                <div
                  data-anim-icon
                  className="w-8 h-8 rounded-lg bg-[#112B4F] border border-[#00C2CB]/50 flex items-center justify-center shrink-0"
                >
                  <Euro className="w-4 h-4 text-[#00C2CB]" />
                </div>
                <div>
                  <h3 className="text-[16px] font-bold text-[#F4F7FB] leading-tight">{revBlk.title}</h3>
                  <div className="text-[10.5px] text-[#A9BCD4]">Modelo recurrente + servicios</div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="font-mono-num text-[10.5px] font-semibold" style={{ color: revBlk.color }}>
                  Bloque 05
                </span>
                <div data-anim-rule className="h-1 w-12 rounded-full" style={{ backgroundColor: revBlk.color }} />
              </div>
            </div>

            {/* Doughnut Chart with Dotted Architectural Ring */}
            <div className="relative z-10 flex items-center justify-center my-1 shrink-0">
              <svg
                className="absolute w-44 h-44 pointer-events-none"
                viewBox="0 0 160 160"
                aria-hidden="true"
              >
                <circle
                  cx="80"
                  cy="80"
                  r="74"
                  fill="none"
                  stroke="#21497A"
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                />
              </svg>
              <svg
                data-anim-doughnut
                viewBox="0 0 160 160"
                className="w-40 h-40"
                aria-label="Gráfico de anillo fuentes de ingresos"
              >
                {REVENUE_MIX.map((seg) => {
                  const len = (seg.pct / 100) * circ;
                  const dashOffset = -cumulative;
                  cumulative += len;
                  return (
                    <circle
                      key={seg.label}
                      cx="80"
                      cy="80"
                      r={r}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="19"
                      strokeDasharray={`${len} ${circ - len}`}
                      strokeDashoffset={dashOffset}
                    />
                  );
                })}
              </svg>
              <div className="absolute text-center">
                <div
                  data-anim-counter
                  data-counter-target="55%"
                  className="font-display text-[21px] font-extrabold text-[#00C2CB] font-mono-num leading-none"
                >
                  55%
                </div>
                <div className="text-[8.5px] uppercase tracking-wider text-[#A9BCD4] mt-0.5">Recurrente</div>
              </div>
            </div>

            {/* 4 Revenue Drivers with Mini Mix Bars */}
            <div className="relative z-10 border-t border-[#21497A] pt-2.5 flex-1 flex flex-col justify-between min-h-0">
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-[#00C2CB] mb-1.5 shrink-0">
                <span>Desglose de ingresos</span>
                <span className="font-mono-num">Mix ilustrativo</span>
              </div>
              <div className="flex-1 flex flex-col justify-evenly gap-2">
                {revBlk.items.map((item, idx) => {
                  const seg = REVENUE_MIX[idx];
                  return (
                    <div key={item} data-anim-row className="flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2 text-[11.5px] text-[#DCE7F5]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-sm shrink-0"
                            style={{ backgroundColor: seg.color }}
                          />
                          <span className="truncate leading-tight">{item}</span>
                        </div>
                        <span className="font-mono-num font-bold text-[11px] shrink-0" style={{ color: seg.color }}>
                          {seg.pct}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#112B4F] overflow-hidden">
                        <div
                          data-anim-bar-x
                          className="h-full rounded-full"
                          style={{ width: `${Math.max(18, seg.pct * 1.45)}%`, backgroundColor: seg.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        <SlideFooter slideId={7} />
      </div>
    );
  }

  if (slideId === 8) {
    const resBlk = CANVAS_BLOCKS.resources;
    const actBlk = CANVAS_BLOCKS.activities;
    const partBlk = CANVAS_BLOCKS.partners;
    const costBlk = CANVAS_BLOCKS.costs;
    const capexItem = costBlk.items[0];
    const opexItems = costBlk.items.slice(1);

    const resourceVisuals = [
      { tag: 'Flota', icon: DroneIcon },
      { tag: 'Motor IA', icon: Cpu },
      { tag: 'Equipo', icon: Users },
      { tag: 'Cloud', icon: Layers },
    ];
    const activityIcons = [DroneIcon, Cpu, Globe, CheckCircle2, Settings];
    const partnerIcons = [Cpu, Rocket, Wind, ShieldCheck, DroneIcon];
    const opexIcons = [Layers, Users, ShieldCheck, Globe];
    const opexWidths = ['68%', '92%', '54%', '46%'];

    return (
      <div
        ref={slideRootRef}
        data-slide-root={8}
        className="w-[1280px] h-[720px] bg-transparent text-[#F4F7FB] flex flex-col relative overflow-hidden select-none"
      >
        <SlideBackgroundScrim />
        <SlideHeader slideId={8} />
        <div className="relative z-10 px-11 flex-1 grid grid-cols-12 gap-5 pb-2 items-stretch min-h-0">
          {/* Left Operational Engine (Blocks 6, 7 & 8) */}
          <div className="col-span-8 flex flex-col gap-3.5 min-h-0">
            <div className="grid grid-cols-2 gap-4 flex-1 min-h-0">
              {/* Block 6: Recursos Clave (2x2 Visual Resource Matrix + Architecture Strip) */}
              <div
                data-anim-card
                data-anim-hover
                className="relative overflow-hidden bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col justify-between min-h-0"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl"
                  style={{ backgroundColor: resBlk.color }}
                />
                <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5">
                    <div
                      data-anim-icon
                      className="w-8 h-8 rounded-lg bg-[#08172C] border border-[#9BE564]/50 flex items-center justify-center shrink-0"
                    >
                      <Layers className="w-4 h-4" style={{ color: resBlk.color }} />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-bold text-[#F4F7FB] leading-tight">{resBlk.title}</h3>
                      <div className="text-[10.5px] text-[#A9BCD4]">Activos técnicos y equipo</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="font-mono-num text-[10.5px] font-semibold" style={{ color: resBlk.color }}>
                      Bloque 06
                    </span>
                    <div data-anim-rule className="h-1 w-12 rounded-full" style={{ backgroundColor: resBlk.color }} />
                  </div>
                </div>

                {/* 2x2 Visual Medallion Resource Grid */}
                <div className="relative z-10 grid grid-cols-2 gap-x-3.5 gap-y-3 my-auto py-2">
                  {resBlk.items.map((item, idx) => {
                    const vis = resourceVisuals[idx];
                    const RIcon = vis.icon;
                    return (
                      <div key={item} data-anim-row className="flex items-start gap-2.5">
                        <div
                          className="w-9 h-9 rounded-full bg-[#08172C] border border-[#9BE564]/65 flex items-center justify-center shrink-0 mt-0.5"
                          style={{ boxShadow: '0 0 12px rgba(155, 229, 100, 0.14)' }}
                        >
                          <RIcon className="w-4 h-4" style={{ color: resBlk.color }} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-mono-num font-bold uppercase tracking-wider text-[#9BE564]">
                            {vis.tag}
                          </div>
                          <div className="text-[11.5px] text-[#DCE7F5] leading-snug">{item}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Mini SVG Stack Flow */}
                <div className="relative z-10 border-t border-[#1E3E68]/80 pt-2 shrink-0">
                  <svg viewBox="0 0 340 36" className="w-full h-9" aria-hidden="true">
                    <line
                      data-anim-draw="line"
                      x1="34"
                      y1="10"
                      x2="306"
                      y2="10"
                      stroke="#9BE564"
                      strokeOpacity="0.6"
                      strokeWidth="1.6"
                      strokeDasharray="3 3"
                    />
                    {[
                      { x: 34, label: 'Campo RGB+IR' },
                      { x: 170, label: 'Motor IA' },
                      { x: 306, label: 'Cloud CyL' },
                    ].map((n) => (
                      <g key={n.label}>
                        <circle cx={n.x} cy="10" r="4.5" fill="#08172C" stroke="#9BE564" strokeWidth="1.8" />
                        <text
                          x={n.x}
                          y="31"
                          textAnchor={n.x === 34 ? 'start' : n.x === 306 ? 'end' : 'middle'}
                          fill="#A9BCD4"
                          fontSize="9.5"
                          fontWeight="600"
                        >
                          {n.label}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
              </div>

              {/* Block 7: Actividades Clave (Connected Vertical Pipeline) */}
              <div
                data-anim-card
                data-anim-hover
                className="relative overflow-hidden bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col justify-between min-h-0"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl"
                  style={{ backgroundColor: actBlk.color }}
                />
                <div className="relative z-10 flex items-center justify-between gap-2 shrink-0 mb-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      data-anim-icon
                      className="w-8 h-8 rounded-lg bg-[#08172C] border border-[#00C2CB]/50 flex items-center justify-center shrink-0"
                    >
                      <Settings className="w-4 h-4" style={{ color: actBlk.color }} />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-bold text-[#F4F7FB] leading-tight">{actBlk.title}</h3>
                      <div className="text-[10.5px] text-[#A9BCD4]">Flujo operativo continuo</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="font-mono-num text-[10.5px] font-semibold" style={{ color: actBlk.color }}>
                      Bloque 07
                    </span>
                    <div data-anim-rule className="h-1 w-12 rounded-full" style={{ backgroundColor: actBlk.color }} />
                  </div>
                </div>

                <div className="relative z-10 flex-1 flex flex-col justify-between py-1">
                  {/* Vertical SVG Connector Line */}
                  <svg
                    className="absolute left-[12px] top-[18px] bottom-[18px] w-[4px] h-[calc(100%-36px)] pointer-events-none"
                    viewBox="0 0 4 180"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <line
                      data-anim-draw="line"
                      x1="2"
                      y1="0"
                      x2="2"
                      y2="180"
                      stroke="#00C2CB"
                      strokeOpacity="0.65"
                      strokeWidth="2"
                    />
                  </svg>

                  {actBlk.items.map((item, idx) => {
                    const AIcon = activityIcons[idx];
                    return (
                      <div
                        key={item}
                        data-anim-row
                        className="relative z-10 flex items-center justify-between gap-2.5"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-7 h-7 rounded-full bg-[#08172C] border-2 border-[#00C2CB] flex items-center justify-center font-mono-num text-[10.5px] font-bold text-[#00C2CB] shrink-0"
                          >
                            {idx + 1}
                          </span>
                          <span className="text-[12px] text-[#DCE7F5] leading-snug truncate">{item}</span>
                        </div>
                        <AIcon className="w-3.5 h-3.5 text-[#00C2CB]/75 shrink-0" aria-hidden="true" />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Block 8: Socios Clave Visual Ecosystem Constellation */}
            <div
              data-anim-card
              data-anim-hover
              className="relative overflow-hidden bg-[#112B4F] border border-[#21497A] rounded-2xl px-5 py-3.5 flex flex-col gap-1.5 shrink-0"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl"
                style={{ backgroundColor: partBlk.color }}
              />
              <div className="relative z-10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <div
                    data-anim-icon
                    className="w-7 h-7 rounded-lg bg-[#08172C] border border-[#F2A541]/50 flex items-center justify-center shrink-0"
                  >
                    <Handshake className="w-4 h-4" style={{ color: partBlk.color }} />
                  </div>
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-[15.5px] font-bold text-[#F4F7FB]">
                      {partBlk.number}. {partBlk.title}
                    </h3>
                    <span className="text-[11px] text-[#A9BCD4]">
                      · Red de alianzas, I+D y regulación aeronáutica
                    </span>
                  </div>
                </div>
                <div data-anim-rule className="h-1 w-16 rounded-full shrink-0" style={{ backgroundColor: partBlk.color }} />
              </div>

              {/* SVG Bus Line Perfectly Centered Over Each of the 5 Partner Nodes */}
              <div className="relative z-10 pt-1">
                <svg
                  viewBox="0 0 1000 4"
                  preserveAspectRatio="none"
                  className="absolute left-0 right-0 top-[7px] w-full h-[3px] pointer-events-none"
                  aria-hidden="true"
                >
                  <line
                    data-anim-draw="line"
                    x1="100"
                    y1="2"
                    x2="900"
                    y2="2"
                    stroke="#F2A541"
                    strokeOpacity="0.65"
                    strokeWidth="2.5"
                  />
                </svg>

                <div className="grid grid-cols-5 gap-0 text-center">
                  {partBlk.items.map((item, idx) => {
                    const PIcon = partnerIcons[idx];
                    return (
                      <div key={item} data-anim-step className="relative z-10 flex flex-col items-center px-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#F2A541]" aria-hidden="true" />
                        <span className="w-[1.5px] h-3 bg-[#F2A541]/60" aria-hidden="true" />
                        <div
                          className="w-9 h-9 rounded-full bg-[#08172C] border border-[#F2A541]/70 flex items-center justify-center mb-1.5"
                          style={{ boxShadow: '0 0 12px rgba(242, 165, 65, 0.16)' }}
                        >
                          <PIcon className="w-4 h-4" style={{ color: partBlk.color }} />
                        </div>
                        <span className="text-[11px] text-[#DCE7F5] leading-tight">{item}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Cost Architecture Column (Block 9 with Semi-Circular Cost SVG Gauge) */}
          <div
            data-anim-card
            className="relative overflow-hidden col-span-4 bg-[#08172C] border border-[#FF6B6B]/45 rounded-2xl p-5 flex flex-col justify-between min-h-0"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl"
              style={{ backgroundColor: costBlk.color }}
            />
            <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5">
                <div
                  data-anim-icon
                  className="w-8 h-8 rounded-lg bg-[#112B4F] border border-[#FF6B6B]/50 flex items-center justify-center shrink-0"
                >
                  <Euro className="w-4 h-4" style={{ color: costBlk.color }} />
                </div>
                <div>
                  <h3 className="text-[16px] font-bold text-[#F4F7FB] leading-tight">{costBlk.title}</h3>
                  <div className="text-[10.5px] text-[#A9BCD4]">CAPEX inicial + OPEX operativo</div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="font-mono-num text-[10.5px] font-semibold" style={{ color: costBlk.color }}>
                  Bloque 09
                </span>
                <div data-anim-rule className="h-1 w-12 rounded-full" style={{ backgroundColor: costBlk.color }} />
              </div>
            </div>

            {/* Bespoke SVG Cost Architecture Semi-Donut Gauge */}
            <div className="relative z-10 flex flex-col items-center justify-center shrink-0">
              <svg
                viewBox="0 0 260 126"
                className="w-full max-w-[252px] h-[118px]"
                aria-label="Esquema gráfico de equilibrio entre inversión CAPEX y operación OPEX"
              >
                {/* Background Arc Track */}
                <path
                  d="M 34 92 A 96 96 0 0 1 226 92"
                  fill="none"
                  stroke="#112B4F"
                  strokeWidth="15"
                  strokeLinecap="round"
                />
                {/* Inner Dotted Architectural Arc */}
                <path
                  d="M 52 92 A 78 78 0 0 1 208 92"
                  fill="none"
                  stroke="#21497A"
                  strokeWidth="1.2"
                  strokeDasharray="3 4"
                />
                {/* CAPEX Left Segment */}
                <path
                  data-anim-draw="line"
                  d="M 34 92 A 96 96 0 0 1 102 16"
                  fill="none"
                  stroke="#F2A541"
                  strokeWidth="15"
                  strokeLinecap="round"
                />
                {/* OPEX Right Segment */}
                <path
                  data-anim-draw="line"
                  d="M 118 11 A 96 96 0 0 1 226 92"
                  fill="none"
                  stroke="#FF6B6B"
                  strokeWidth="15"
                  strokeLinecap="round"
                />
                {/* Center Metric Text */}
                <text
                  x="130"
                  y="70"
                  textAnchor="middle"
                  fill="#F4F7FB"
                  fontSize="14"
                  fontWeight="700"
                >
                  CAPEX + OPEX
                </text>
                <text
                  x="130"
                  y="88"
                  textAnchor="middle"
                  fill="#A9BCD4"
                  fontSize="9.5"
                >
                  Equilibrio operativo
                </text>
                <text x="34" y="120" textAnchor="middle" fill="#F2A541" fontSize="9.5" fontWeight="700">
                  Flota
                </text>
                <text x="226" y="120" textAnchor="middle" fill="#FF6B6B" fontSize="9.5" fontWeight="700">
                  Recurrente
                </text>
              </svg>
            </div>

            {/* CAPEX Driver */}
            <div className="relative z-10 border-t border-[#21497A] pt-2.5 pb-2 shrink-0">
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F2A541] mb-1.5">
                <span>Inversión inicial · CAPEX</span>
                <span className="font-mono-num">Equipo</span>
              </div>
              <div data-anim-row className="flex items-center gap-2.5 text-[12px] font-medium text-[#F4F7FB]">
                <span className="w-6 h-6 rounded-md bg-[#112B4F] border border-[#F2A541]/50 flex items-center justify-center shrink-0">
                  <DroneIcon className="w-3.5 h-3.5 text-[#F2A541]" />
                </span>
                <span className="leading-snug flex-1">{capexItem}</span>
              </div>
            </div>

            {/* OPEX Drivers with Icons & Mini Visual Bars */}
            <div className="relative z-10 border-t border-[#21497A] pt-2.5 flex-1 flex flex-col justify-between min-h-0">
              <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.12em] text-[#FF6B6B] mb-2 shrink-0">
                <span>Operación recurrente · OPEX</span>
                <span className="font-mono-num">Peso relativo</span>
              </div>
              <div className="flex-1 flex flex-col justify-evenly gap-2">
                {opexItems.map((item, idx) => {
                  const OIcon = opexIcons[idx];
                  return (
                    <div key={item} data-anim-row className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2 text-[11.5px] text-[#DCE7F5]">
                        <OIcon className="w-3.5 h-3.5 text-[#FF6B6B] shrink-0" aria-hidden="true" />
                        <span className="truncate leading-tight">{item}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#112B4F] overflow-hidden">
                        <div
                          data-anim-bar-x
                          className="h-full rounded-full bg-[#FF6B6B]/85"
                          style={{ width: opexWidths[idx] }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        <SlideFooter slideId={8} />
      </div>
    );
  }

  if (slideId === 9) {
    const [mDesign, mLean, mBlue, mScrum, mHats] = METHODOLOGIES;
    const digitalTools = [
      {
        name: 'Canvanizer',
        role: 'Canvas',
        color: '#00C2CB',
        glyph: (
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <rect x="2" y="2.5" width="12" height="11" rx="1.5" />
            <line x1="6" y1="2.5" x2="6" y2="10.5" />
            <line x1="10" y1="2.5" x2="10" y2="10.5" />
            <line x1="2" y1="10.5" x2="14" y2="10.5" />
          </svg>
        ),
      },
      {
        name: 'Trello',
        role: 'Kanban',
        color: '#9BE564',
        glyph: (
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <rect x="2" y="2.5" width="12" height="11" rx="1.5" />
            <rect x="4.3" y="4.5" width="2.6" height="6.5" rx="0.6" fill="currentColor" stroke="none" />
            <rect x="9.1" y="4.5" width="2.6" height="4.2" rx="0.6" fill="currentColor" stroke="none" />
          </svg>
        ),
      },
      {
        name: 'Mermaid',
        role: 'Gantt',
        color: '#F2A541',
        glyph: (
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <line x1="2.5" y1="4.5" x2="8.5" y2="4.5" />
            <line x1="5" y1="8" x2="12" y2="8" />
            <line x1="8" y1="11.5" x2="13.5" y2="11.5" />
          </svg>
        ),
      },
      {
        name: 'Canva',
        role: 'Diseño',
        color: '#00C2CB',
        glyph: (
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 2 L13.5 8 L8 14 L2.5 8 Z" />
            <circle cx="8" cy="8" r="1.7" fill="currentColor" stroke="none" />
          </svg>
        ),
      },
    ];

    const scrumSprints = [
      { code: 'S1', title: 'Modelo IA', weeks: 'Sem 8–9', pct: 82 },
      { code: 'S2', title: 'Panel web', weeks: 'Sem 10–11', pct: 88 },
      { code: 'S3', title: 'Integración', weeks: 'Sem 12–13', pct: 94 },
    ];

    const hatNodes = [
      { label: 'Control', x: 118, y: 20, tx: 118, ty: 10, anchor: 'middle' as const, color: '#00C2CB' },
      { label: 'Hechos', x: 168, y: 48, tx: 181, ty: 51, anchor: 'start' as const, color: '#F4F7FB' },
      { label: 'Beneficio', x: 168, y: 108, tx: 181, ty: 111, anchor: 'start' as const, color: '#F2A541' },
      { label: 'Riesgos', x: 118, y: 136, tx: 118, ty: 151, anchor: 'middle' as const, color: '#FF6B6B' },
      { label: 'Criterio', x: 68, y: 108, tx: 55, ty: 111, anchor: 'end' as const, color: '#A9BCD4' },
      { label: 'Ideas', x: 68, y: 48, tx: 55, ty: 51, anchor: 'end' as const, color: '#9BE564' },
    ];

    return (
      <div
        ref={slideRootRef}
        data-slide-root={9}
        className="w-[1280px] h-[720px] bg-transparent text-[#F4F7FB] flex flex-col relative overflow-hidden select-none"
      >
        <SlideBackgroundScrim />
        <SlideHeader slideId={9} />
        <div className="relative z-10 px-11 flex-1 flex flex-col gap-3.5 pb-2 min-h-0">
          {/* Upper Tier: 3 Discovery & Strategy Methodologies with Bespoke SVG Diagrams */}
          <div className="grid grid-cols-3 gap-4 flex-1 min-h-0">
            {/* 01 · Design Thinking */}
            <div
              data-anim-card
              data-anim-hover
              className="bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col justify-between min-h-0 relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#00C2CB]"
              />
              <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    data-anim-icon
                    className="w-8 h-8 rounded-lg bg-[#08172C] border border-[#00C2CB]/50 flex items-center justify-center shrink-0"
                  >
                    <Users className="w-4 h-4 text-[#00C2CB]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-bold text-[#F4F7FB] leading-tight truncate">{mDesign.name}</h3>
                    <div className="text-[10.5px] text-[#A9BCD4]">Investigación en campo</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="font-mono-num text-[10.5px] font-semibold text-[#00C2CB]">Fase 01</span>
                  <div data-anim-rule className="h-1 w-12 rounded-full bg-[#00C2CB]" />
                </div>
              </div>

              <p data-anim-text className="relative z-10 text-[13px] text-[#DCE7F5] leading-snug my-auto py-1">
                {mDesign.desc}
              </p>

              {/* Bespoke SVG: Iterative Human-Centered Loop */}
              <div className="relative z-10 border-t border-[#1E3E68]/80 pt-2.5 shrink-0">
                <svg
                  viewBox="0 0 320 94"
                  className="w-full h-[94px]"
                  aria-label="Ciclo iterativo de Design Thinking: empatizar, definir, idear y validar"
                >
                  <path
                    data-anim-draw="line"
                    d="M 274 34 C 234 4, 86 4, 46 34"
                    fill="none"
                    stroke="#00C2CB"
                    strokeOpacity="0.45"
                    strokeWidth="1.4"
                    strokeDasharray="3 3"
                  />
                  <line
                    data-anim-draw="line"
                    x1="46"
                    y1="44"
                    x2="274"
                    y2="44"
                    stroke="#00C2CB"
                    strokeOpacity="0.7"
                    strokeWidth="1.8"
                  />
                  {[
                    { x: 46, n: '01', label: 'Empatizar' },
                    { x: 122, n: '02', label: 'Definir' },
                    { x: 198, n: '03', label: 'Idear' },
                    { x: 274, n: '04', label: 'Validar' },
                  ].map((st) => (
                    <g key={st.n}>
                      <circle cx={st.x} cy="44" r="12" fill="#08172C" stroke="#00C2CB" strokeWidth="1.6" />
                      <text
                        x={st.x}
                        y="47.5"
                        textAnchor="middle"
                        fill="#00C2CB"
                        fontSize="9"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {st.n}
                      </text>
                      <text x={st.x} y="73" textAnchor="middle" fill="#DCE7F5" fontSize="9.5" fontWeight="600">
                        {st.label}
                      </text>
                    </g>
                  ))}
                  <text x="160" y="90" textAnchor="middle" fill="#A9BCD4" fontSize="8.5" letterSpacing="0.8">
                    ENTREVISTAS · TÉCNICOS Y JEFES DE PARQUE
                  </text>
                </svg>
              </div>
            </div>

            {/* 02 · Lean Startup */}
            <div
              data-anim-card
              data-anim-hover
              className="bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col justify-between min-h-0 relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#9BE564]"
              />
              <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    data-anim-icon
                    className="w-8 h-8 rounded-lg bg-[#08172C] border border-[#9BE564]/50 flex items-center justify-center shrink-0"
                  >
                    <Rocket className="w-4 h-4 text-[#9BE564]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-bold text-[#F4F7FB] leading-tight truncate">{mLean.name}</h3>
                    <div className="text-[10.5px] text-[#A9BCD4]">Validación por métricas</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="font-mono-num text-[10.5px] font-semibold text-[#9BE564]">Fase 02</span>
                  <div data-anim-rule className="h-1 w-12 rounded-full bg-[#9BE564]" />
                </div>
              </div>

              <p data-anim-text className="relative z-10 text-[13px] text-[#DCE7F5] leading-snug my-auto py-1">
                {mLean.desc}
              </p>

              {/* Bespoke SVG: Orbital Build - Measure - Learn Engine centered at (0,0) */}
              <div className="relative z-10 border-t border-[#1E3E68]/80 pt-2.5 shrink-0">
                <svg
                  viewBox="-160 -47 320 94"
                  className="w-full h-[94px]"
                  aria-label="Ciclo Build Measure Learn de Lean Startup"
                >
                  <circle
                    cx="0"
                    cy="0"
                    r="38"
                    fill="none"
                    stroke="#21497A"
                    strokeWidth="1.2"
                    strokeDasharray="3 4"
                  />
                  <g data-anim-rotor>
                    <circle
                      cx="0"
                      cy="0"
                      r="30"
                      fill="none"
                      stroke="#9BE564"
                      strokeOpacity="0.85"
                      strokeWidth="2.8"
                      strokeDasharray="42 20.8"
                      strokeLinecap="round"
                    />
                  </g>
                  <circle cx="0" cy="0" r="20" fill="#08172C" stroke="#9BE564" strokeOpacity="0.7" strokeWidth="1.5" />
                  <text
                    x="0"
                    y="-1"
                    textAnchor="middle"
                    fill="#9BE564"
                    fontSize="10"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    MVP
                  </text>
                  <text x="0" y="9.5" textAnchor="middle" fill="#A9BCD4" fontSize="7.5" fontWeight="600">
                    CyL
                  </text>

                  {/* Orbit Vectors & Satellites */}
                  <polyline
                    data-anim-draw="line"
                    points="-36,-10 -56,-22 -84,-22"
                    fill="none"
                    stroke="#9BE564"
                    strokeOpacity="0.55"
                    strokeWidth="1.2"
                  />
                  <circle cx="-36" cy="-10" r="2.5" fill="#9BE564" />
                  <text x="-89" y="-23" textAnchor="end" fill="#9BE564" fontSize="9.5" fontWeight="700">
                    01 Crear
                  </text>
                  <text x="-89" y="-12" textAnchor="end" fill="#A9BCD4" fontSize="8.5">
                    Piloto en parque
                  </text>

                  <polyline
                    data-anim-draw="line"
                    points="36,-10 56,-22 84,-22"
                    fill="none"
                    stroke="#00C2CB"
                    strokeOpacity="0.6"
                    strokeWidth="1.2"
                  />
                  <circle cx="36" cy="-10" r="2.5" fill="#00C2CB" />
                  <text x="89" y="-23" textAnchor="start" fill="#00C2CB" fontSize="9.5" fontWeight="700">
                    02 Medir
                  </text>
                  <text x="89" y="-12" textAnchor="start" fill="#A9BCD4" fontSize="8.5">
                    % grietas IA
                  </text>

                  <polyline
                    data-anim-draw="line"
                    points="34,14 56,24 84,24"
                    fill="none"
                    stroke="#F2A541"
                    strokeOpacity="0.6"
                    strokeWidth="1.2"
                  />
                  <circle cx="34" cy="14" r="2.5" fill="#F2A541" />
                  <text x="89" y="21" textAnchor="start" fill="#F2A541" fontSize="9.5" fontWeight="700">
                    03 Aprender
                  </text>
                  <text x="89" y="32" textAnchor="start" fill="#A9BCD4" fontSize="8.5">
                    Horas ahorradas
                  </text>

                  <polyline
                    data-anim-draw="line"
                    points="-34,14 -56,24 -84,24"
                    fill="none"
                    stroke="#9BE564"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                  />
                  <circle cx="-34" cy="14" r="2.5" fill="#9BE564" />
                  <text x="-89" y="21" textAnchor="end" fill="#F4F7FB" fontSize="9.5" fontWeight="700">
                    Iterar
                  </text>
                  <text x="-89" y="32" textAnchor="end" fill="#A9BCD4" fontSize="8.5">
                    Ajuste continuo
                  </text>
                </svg>
              </div>
            </div>

            {/* 03 · Blue Ocean Strategy */}
            <div
              data-anim-card
              data-anim-hover
              className="bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col justify-between min-h-0 relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#F2A541]"
              />
              <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    data-anim-icon
                    className="w-8 h-8 rounded-lg bg-[#08172C] border border-[#F2A541]/50 flex items-center justify-center shrink-0"
                  >
                    <Globe className="w-4 h-4 text-[#F2A541]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-bold text-[#F4F7FB] leading-tight truncate">{mBlue.name}</h3>
                    <div className="text-[10.5px] text-[#A9BCD4]">Diferenciación sin rivalidad</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="font-mono-num text-[10.5px] font-semibold text-[#F2A541]">Fase 03</span>
                  <div data-anim-rule className="h-1 w-12 rounded-full bg-[#F2A541]" />
                </div>
              </div>

              <p data-anim-text className="relative z-10 text-[13px] text-[#DCE7F5] leading-snug my-auto py-1">
                {mBlue.desc}
              </p>

              {/* Bespoke SVG: Value Curve Canvas */}
              <div className="relative z-10 border-t border-[#1E3E68]/80 pt-2.5 shrink-0">
                <svg
                  viewBox="0 0 320 94"
                  className="w-full h-[94px]"
                  aria-label="Curva de valor de Blue Ocean Strategy frente a la inspección tradicional"
                >
                  {/* Vertical Factor Axes */}
                  {[44, 120, 196, 276].map((x) => (
                    <line
                      key={x}
                      x1={x}
                      y1="14"
                      x2={x}
                      y2="64"
                      stroke="#21497A"
                      strokeWidth="1"
                      strokeDasharray="2 3"
                    />
                  ))}
                  {/* Soft Value Area Fill */}
                  <polygon
                    points="44,56 120,54 196,18 276,16 276,64 44,64"
                    fill="#F2A541"
                    fillOpacity="0.11"
                  />
                  {/* Red Ocean Curve (Traditional) */}
                  <path
                    data-anim-draw="line"
                    d="M 44 20 L 120 18 L 196 54 L 276 56"
                    fill="none"
                    stroke="#FF6B6B"
                    strokeOpacity="0.65"
                    strokeWidth="1.6"
                    strokeDasharray="4 3"
                  />
                  {/* Blue Ocean Ventara Curve */}
                  <path
                    data-anim-draw="line"
                    d="M 44 56 L 120 54 L 196 18 L 276 16"
                    fill="none"
                    stroke="#F2A541"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {[
                    { x: 44, y: 56, label: 'Riesgo altura' },
                    { x: 120, y: 54, label: 'Parada' },
                    { x: 196, y: 18, label: 'Datos IA' },
                    { x: 276, y: 16, label: 'Valor CyL' },
                  ].map((pt) => (
                    <g key={pt.label}>
                      <circle cx={pt.x} cy={pt.y} r="3.8" fill="#08172C" stroke="#F2A541" strokeWidth="1.8" />
                      <text x={pt.x} y="76" textAnchor="middle" fill="#DCE7F5" fontSize="8.5" fontWeight="600">
                        {pt.label}
                      </text>
                    </g>
                  ))}
                  <line x1="56" y1="88" x2="72" y2="88" stroke="#F2A541" strokeWidth="2.2" />
                  <text x="77" y="91" fill="#F2A541" fontSize="8.5" fontWeight="700">
                    Ventara (Océano Azul)
                  </text>
                  <line x1="188" y1="88" x2="204" y2="88" stroke="#FF6B6B" strokeOpacity="0.7" strokeWidth="1.6" strokeDasharray="3 2" />
                  <text x="209" y="91" fill="#A9BCD4" fontSize="8.5">
                    Tradicional (Océano Rojo)
                  </text>
                </svg>
              </div>
            </div>
          </div>

          {/* Middle Tier: 2 Execution & Decision Power Panels */}
          <div className="grid grid-cols-12 gap-4 h-[194px] shrink-0">
            {/* 04 · Scrum (Sprint Cadence Rail) */}
            <div
              data-anim-card
              data-anim-hover
              className="col-span-6 bg-[#08172C] border border-[#00C2CB]/45 rounded-2xl p-4.5 flex flex-col justify-between min-h-0 relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#00C2CB]"
              />
              <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5">
                  <div
                    data-anim-icon
                    className="w-8 h-8 rounded-lg bg-[#112B4F] border border-[#00C2CB]/50 flex items-center justify-center shrink-0"
                  >
                    <Cpu className="w-4 h-4 text-[#00C2CB]" />
                  </div>
                  <div>
                    <h3 className="text-[16px] font-bold text-[#F4F7FB] leading-tight">{mScrum.name}</h3>
                    <div className="text-[10.5px] text-[#A9BCD4]">Desarrollo iterativo · 3 sprints de 2 semanas</div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="font-mono-num text-[10.5px] font-semibold text-[#00C2CB]">Fase 04</span>
                  <div data-anim-rule className="h-1 w-12 rounded-full bg-[#00C2CB]" />
                </div>
              </div>

              <p data-anim-text className="relative z-10 text-[12.5px] text-[#DCE7F5] leading-snug">
                {mScrum.desc}
              </p>

              {/* Connected 3-Sprint SVG Bus */}
              <div className="relative z-10 border-t border-[#1E3E68]/80 pt-2.5">
                <svg
                  viewBox="0 0 900 4"
                  preserveAspectRatio="none"
                  className="absolute left-0 right-0 top-[29px] w-full h-[3px] pointer-events-none"
                  aria-hidden="true"
                >
                  <line
                    data-anim-draw="line"
                    x1="150"
                    y1="2"
                    x2="750"
                    y2="2"
                    stroke="#00C2CB"
                    strokeOpacity="0.65"
                    strokeWidth="2.5"
                  />
                </svg>

                <div className="grid grid-cols-3 gap-0">
                  {scrumSprints.map((sp) => (
                    <div key={sp.code} data-anim-step className="relative z-10 flex flex-col items-center px-2">
                      <div
                        className="w-10 h-10 rounded-full bg-[#071529] border-2 border-[#00C2CB] flex items-center justify-center font-mono-num text-[11px] font-extrabold text-[#00C2CB] mb-1"
                        style={{ boxShadow: '0 0 14px rgba(0, 194, 203, 0.22)' }}
                      >
                        {sp.code}
                      </div>
                      <div className="text-[12px] font-bold text-[#F4F7FB] leading-tight">{sp.title}</div>
                      <div className="font-mono-num text-[10px] text-[#A9BCD4] mt-0.5">{sp.weeks}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 05 · Six Thinking Hats (Hexagonal 6-Perspective Constellation) */}
            <div
              data-anim-card
              data-anim-hover
              className="col-span-6 bg-[#08172C] border border-[#9BE564]/45 rounded-2xl p-4.5 flex items-center justify-between gap-4 min-h-0 relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#9BE564]"
              />
              <div className="relative z-10 flex-1 flex flex-col justify-between h-full min-w-0">
                <div className="flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      data-anim-icon
                      className="w-8 h-8 rounded-lg bg-[#112B4F] border border-[#9BE564]/50 flex items-center justify-center shrink-0"
                    >
                      <Lightbulb className="w-4 h-4 text-[#9BE564]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[16px] font-bold text-[#F4F7FB] leading-tight truncate">{mHats.name}</h3>
                      <div className="text-[10.5px] text-[#A9BCD4]">Decisión estratégica 360°</div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="font-mono-num text-[10.5px] font-semibold text-[#9BE564]">Fase 05</span>
                    <div data-anim-rule className="h-1 w-12 rounded-full bg-[#9BE564]" />
                  </div>
                </div>

                <p data-anim-text className="text-[12.5px] text-[#DCE7F5] leading-snug my-auto">
                  {mHats.desc}
                </p>

                <div className="border-t border-[#1E3E68]/80 pt-2 flex items-center justify-between gap-2 text-[11px] shrink-0">
                  <span className="text-[#A9BCD4] uppercase tracking-wider font-semibold text-[10px]">
                    Decisión clave
                  </span>
                  <span className="font-semibold text-[#9BE564] truncate">
                    Tarifa por turbina · Nuevas líneas
                  </span>
                </div>
              </div>

              {/* Bespoke 6-Perspective Hexagonal SVG Radar */}
              <div className="relative z-10 w-[232px] h-full flex items-center justify-center shrink-0">
                <svg
                  viewBox="0 0 236 156"
                  className="w-full h-full"
                  aria-label="Hexágono de seis perspectivas para Six Thinking Hats"
                >
                  {/* Outer Architectural Hex Ring */}
                  <polygon
                    points="118,20 168,48 168,108 118,136 68,108 68,48"
                    fill="#112B4F"
                    fillOpacity="0.48"
                    stroke="#21497A"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                  />
                  {/* Inner Decision Polygon */}
                  <polygon
                    points="118,36 154,57 154,99 118,120 82,99 82,57"
                    fill="#9BE564"
                    fillOpacity="0.08"
                    stroke="#9BE564"
                    strokeOpacity="0.45"
                    strokeWidth="1.2"
                  />
                  {/* Radial Spokes */}
                  {hatNodes.map((hn) => (
                    <g key={hn.label}>
                      <line
                        data-anim-draw="line"
                        x1="118"
                        y1="78"
                        x2={hn.x}
                        y2={hn.y}
                        stroke={hn.color}
                        strokeOpacity="0.5"
                        strokeWidth="1.3"
                      />
                      <circle cx={hn.x} cy={hn.y} r="5.5" fill="#071529" stroke={hn.color} strokeWidth="1.7" />
                      <text
                        x={hn.tx}
                        y={hn.ty}
                        textAnchor={hn.anchor}
                        fill="#DCE7F5"
                        fontSize="9.5"
                        fontWeight="600"
                      >
                        {hn.label}
                      </text>
                    </g>
                  ))}
                  {/* Center Core */}
                  <circle cx="118" cy="78" r="16" fill="#071529" stroke="#9BE564" strokeWidth="1.8" />
                  <text
                    x="118"
                    y="81.5"
                    textAnchor="middle"
                    fill="#9BE564"
                    fontSize="10"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    360°
                  </text>
                </svg>
              </div>
            </div>
          </div>

          {/* Bottom Tier: Connected Stack Digital Bus */}
          <div
            data-anim-card
            className="h-[62px] bg-[#112B4F] border border-[#21497A] rounded-2xl px-5 flex items-center gap-5 shrink-0 relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-15 blur-2xl bg-[#00C2CB]"
            />
            <div className="relative z-10 flex items-center gap-2.5 shrink-0">
              <div
                data-anim-icon
                className="w-8 h-8 rounded-lg bg-[#08172C] border border-[#00C2CB]/50 flex items-center justify-center shrink-0"
              >
                <Layers className="w-4 h-4 text-[#00C2CB]" />
              </div>
              <div className="leading-tight">
                <div className="text-[12.5px] font-bold text-[#F4F7FB]">Stack Digital</div>
                <div className="text-[10px] text-[#A9BCD4]">Soporte del equipo</div>
              </div>
            </div>

            <div className="relative z-10 w-px h-8 bg-[#21497A] shrink-0" aria-hidden="true" />

            <div className="relative z-10 flex-1 min-w-0">
              <svg
                viewBox="0 0 1000 4"
                preserveAspectRatio="none"
                className="absolute left-0 right-0 top-1/2 -translate-y-1/2 w-full h-[2px] pointer-events-none"
                aria-hidden="true"
              >
                <line
                  data-anim-draw="line"
                  x1="125"
                  y1="2"
                  x2="875"
                  y2="2"
                  stroke="#00C2CB"
                  strokeOpacity="0.4"
                  strokeWidth="2"
                />
              </svg>
              <div className="grid grid-cols-4 gap-2 relative z-10">
                {digitalTools.map((tool) => (
                  <div
                    key={tool.name}
                    data-anim-step
                    className="flex items-center justify-center px-1"
                  >
                    <div className="inline-flex items-center gap-2.5 bg-[#112B4F] px-3 py-0.5 rounded-full min-w-0">
                      <div
                        className="w-8 h-8 rounded-full bg-[#08172C] border flex items-center justify-center shrink-0"
                        style={{ borderColor: tool.color, color: tool.color }}
                      >
                        {tool.glyph}
                      </div>
                      <div className="leading-tight min-w-0">
                        <div className="text-[12.5px] font-bold text-[#F4F7FB] truncate">{tool.name}</div>
                        <div className="text-[10.5px] text-[#A9BCD4] truncate">{tool.role}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <SlideFooter slideId={9} />
      </div>
    );
  }

  if (slideId === 10) {
    const weeks = Array.from({ length: 19 }, (_, idx) => idx + 1);
    const ganttKpis = [
      {
        id: 'horizonte',
        kicker: 'Planificación total',
        num: '19',
        unit: 'semanas',
        title: 'Horizonte del cronograma',
        detail: 'De la idea inicial al lanzamiento operativo',
        color: '#F2A541',
        Icon: Clock,
      },
      {
        id: 'sprints',
        kicker: 'Ejecución ágil',
        num: '3',
        unit: 'sprints',
        title: 'Desarrollo iterativo Scrum',
        detail: 'Ciclos de 2 semanas en etapa central',
        color: '#00C2CB',
        Icon: Cpu,
      },
      {
        id: 'etapas',
        kicker: 'Estructura del plan',
        num: '6',
        unit: 'etapas',
        title: 'Fases secuenciales',
        detail: 'Definición, construcción y validación',
        color: '#9BE564',
        Icon: Rocket,
      },
    ];

    const phaseBreakdown = [
      { label: 'Definición y cierre', weeks: '7 sem.', pct: 37, color: '#F2A541', range: 'S1–S5 · S18–S19' },
      { label: 'Sprints Scrum (2 sem.)', weeks: '6 sem.', pct: 31.5, color: '#00C2CB', range: 'S8–S13' },
      { label: 'Planif. y validación', weeks: '6 sem.', pct: 31.5, color: '#9BE564', range: 'S6–S7 · S14–S17' },
    ];

    return (
      <div
        ref={slideRootRef}
        data-slide-root={10}
        className="w-[1280px] h-[720px] bg-transparent text-[#F4F7FB] flex flex-col relative overflow-hidden select-none"
      >
        <SlideBackgroundScrim />
        <SlideHeader slideId={10} />
        <div className="relative z-10 px-11 flex-1 flex flex-col gap-3.5 pb-2 min-h-0">
          {/* Top Tier: 3 Slide-02-style Architectural KPI & SVG Telemetry Cards */}
          <div className="grid grid-cols-12 gap-4 h-[182px] shrink-0">
            {ganttKpis.map((item, idx) => {
              const Icon = item.Icon;
              return (
                <div
                  key={item.id}
                  data-anim-card
                  data-anim-hover
                  className="col-span-4 bg-[#112B4F] border border-[#21497A] rounded-2xl px-4.5 py-3.5 flex flex-col justify-between min-h-0 relative overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-15 blur-2xl"
                    style={{ backgroundColor: item.color }}
                  />
                  <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        data-anim-icon
                        className="w-7 h-7 rounded-lg bg-[#08172C] border flex items-center justify-center shrink-0"
                        style={{ borderColor: `${item.color}80` }}
                      >
                        <Icon className="w-3.5 h-3.5" style={{ color: item.color }} />
                      </div>
                      <span className="text-[11px] font-semibold text-[#A9BCD4] truncate">
                        {item.kicker}
                      </span>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="font-mono-num text-[10px] font-semibold" style={{ color: item.color }}>
                        0{idx + 1}
                      </span>
                      <div data-anim-rule className="h-1 w-9 rounded-full" style={{ backgroundColor: item.color }} />
                    </div>
                  </div>

                  <div className="relative z-10 flex items-baseline justify-between gap-2 my-auto py-1">
                    <div>
                      <div className="flex items-baseline gap-1.5">
                        <span
                          data-anim-counter
                          data-counter-target={item.num}
                          className="font-display font-extrabold text-[32px] leading-none tracking-tight text-[#F4F7FB] font-mono-num"
                        >
                          {item.num}
                        </span>
                        <span
                          className="text-[12px] font-bold uppercase tracking-wider font-mono-num"
                          style={{ color: item.color }}
                        >
                          {item.unit}
                        </span>
                      </div>
                      <div className="text-[14.5px] font-bold mt-1 leading-tight" style={{ color: item.color }}>
                        {item.title}
                      </div>
                      <div data-anim-text className="text-[11.5px] text-[#DCE7F5]/85 leading-snug">
                        {item.detail}
                      </div>
                    </div>

                    {/* Right-aligned Mini Slide-02-style Telemetry SVG */}
                    <div className="w-[120px] shrink-0">
                      {item.id === 'horizonte' && (
                        <svg viewBox="0 0 120 60" className="w-full h-[60px]" aria-hidden="true">
                          <line x1="6" y1="46" x2="114" y2="46" stroke="#21497A" strokeWidth="1" />
                          <path
                            d="M 8 44 Q 36 30, 62 34 T 112 16 L 112 46 L 8 46 Z"
                            fill="#F2A541"
                            fillOpacity="0.1"
                          />
                          <path
                            data-anim-draw="line"
                            d="M 8 44 Q 36 30, 62 34 T 112 16"
                            fill="none"
                            stroke="#F2A541"
                            strokeWidth="2"
                            strokeLinecap="round"
                          />
                          {[
                            { x: 10, y: 42 },
                            { x: 44, y: 33 },
                            { x: 78, y: 29 },
                            { x: 110, y: 16 },
                          ].map((pt) => (
                            <circle key={pt.x} cx={pt.x} cy={pt.y} r="2.8" fill="#08172C" stroke="#F2A541" strokeWidth="1.6" />
                          ))}
                          <text x="60" y="57" textAnchor="middle" fill="#A9BCD4" fontSize="7.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
                            S1 → S19
                          </text>
                        </svg>
                      )}
                      {item.id === 'sprints' && (
                        <svg viewBox="0 0 120 60" className="w-full h-[60px]" aria-hidden="true">
                          <line x1="6" y1="46" x2="114" y2="46" stroke="#21497A" strokeWidth="1" />
                          {[
                            { x: 14, h: 18, label: 'SP1' },
                            { x: 48, h: 26, label: 'SP2' },
                            { x: 82, h: 34, label: 'SP3' },
                          ].map((b) => (
                            <g key={b.label}>
                              <rect
                                x={b.x}
                                y={46 - b.h}
                                width="24"
                                height={b.h}
                                rx="3"
                                fill="#00C2CB"
                                fillOpacity="0.32"
                                stroke="#00C2CB"
                                strokeWidth="1.2"
                              />
                              <text
                                x={b.x + 12}
                                y={57}
                                textAnchor="middle"
                                fill="#A9BCD4"
                                fontSize="7.5"
                                fontWeight="600"
                                fontFamily="JetBrains Mono, monospace"
                              >
                                {b.label}
                              </text>
                            </g>
                          ))}
                          <path
                            data-anim-draw="line"
                            d="M 26 24 L 60 16 L 94 8"
                            fill="none"
                            stroke="#00C2CB"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </svg>
                      )}
                      {item.id === 'etapas' && (
                        <svg viewBox="0 0 120 60" className="w-full h-[60px]" aria-hidden="true">
                          <rect x="66" y="10" width="44" height="36" rx="4" fill="#9BE564" fillOpacity="0.1" />
                          <line x1="6" y1="46" x2="114" y2="46" stroke="#21497A" strokeWidth="1" />
                          <path
                            data-anim-draw="line"
                            d="M 10 41 C 34 40, 52 30, 74 21 C 90 15, 102 13, 110 12"
                            fill="none"
                            stroke="#9BE564"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                          />
                          <circle cx="74" cy="21" r="3" fill="#08172C" stroke="#9BE564" strokeWidth="1.6" />
                          <circle cx="110" cy="12" r="3.2" fill="#9BE564" />
                          <text x="60" y="57" textAnchor="middle" fill="#A9BCD4" fontSize="7.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
                            E1 → E6
                          </text>
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Tier: Framed Gantt Well (9 cols) + Phase Distribution Panel (3 cols) */}
          <div className="flex-1 grid grid-cols-12 gap-4 min-h-0">
            {/* Left 9 cols: Slide 02-style Framed Dark Well containing the 19-week Gantt */}
            <div
              data-anim-card
              className="col-span-9 bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col gap-2.5 min-h-0 relative overflow-hidden"
            >
              <div className="flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div data-anim-rule className="h-1 w-14 rounded-full bg-[#00C2CB]" />
                  <span className="text-[11.5px] font-bold tracking-[0.12em] uppercase text-[#00C2CB]">
                    Cronograma de ejecución · 19 semanas
                  </span>
                </div>
                <span className="text-[10.5px] font-mono-num text-[#9BE564] font-semibold">
                  S1 – S19
                </span>
              </div>

              {/* Recessed Dark Well matching Slide 02's Map Well */}
              <div className="bg-[#08172C] border border-[#00C2CB]/40 rounded-xl px-4 py-3 flex-1 min-h-0 flex flex-col justify-between">
                <div className="grid grid-cols-12 items-center border-b border-[#183862] pb-2 shrink-0">
                  <div className="col-span-4 text-[11px] font-bold uppercase tracking-wider text-[#A9BCD4]">
                    Etapa / Sprint
                  </div>
                  <div className="col-span-8 grid grid-cols-[repeat(19,minmax(0,1fr))] gap-0.5 text-center">
                    {weeks.map((w) => (
                      <span
                        key={w}
                        className={`font-mono-num text-[10px] font-semibold ${
                          w >= 8 && w <= 13 ? 'text-[#00C2CB]' : 'text-[#A9BCD4]'
                        }`}
                      >
                        S{w}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 flex-1 justify-center py-1">
                  {GANTT_TASKS.map((task) => {
                    const startCol = task.startWeek;
                    const span = task.endWeek - task.startWeek + 1;
                    return (
                      <div key={task.id} data-anim-row className="grid grid-cols-12 items-center">
                        <div className="col-span-4 pr-3 text-[12.5px] font-semibold text-[#DCE7F5] truncate">
                          {task.name}
                        </div>
                        <div className="col-span-8 relative h-6 bg-[#112B4F]/45 rounded-md grid grid-cols-[repeat(19,minmax(0,1fr))] items-center">
                          {weeks.map((w) => (
                            <div
                              key={w}
                              className={`h-full border-r last:border-r-0 ${
                                w >= 8 && w <= 13 ? 'border-[#00C2CB]/20' : 'border-[#1E3E68]/45'
                              }`}
                            />
                          ))}
                          <div
                            data-anim-bar-x
                            className="absolute h-4.5 rounded flex items-center justify-center font-mono-num text-[10px] font-bold text-[#071529] shadow-sm"
                            style={{
                              left: `${((startCol - 1) / 19) * 100}%`,
                              width: `${(span / 19) * 100}%`,
                              backgroundColor: task.color,
                            }}
                          >
                            S{task.startWeek}–{task.endWeek}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-1.5 border-t border-[#183862] text-[10.5px] text-[#A9BCD4] shrink-0">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#F2A541]" /> Definición y cierre
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#00C2CB]" /> Sprints Scrum (2 sem.)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#9BE564]" /> Planificación y validación
                  </span>
                </div>
              </div>
            </div>

            {/* Right 3 cols: Phase Distribution Donut & Milestone Breakdown */}
            <div
              data-anim-card
              data-anim-hover
              className="col-span-3 bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col justify-between min-h-0 relative overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-32 h-32 rounded-full opacity-15 blur-2xl bg-[#9BE564]"
              />
              <div className="relative z-10 shrink-0">
                <div data-anim-rule className="h-1 w-14 rounded-full bg-[#9BE564] mb-2" />
                <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#9BE564]">
                  Reparto temporal
                </div>
                <h3 className="text-[15.5px] font-bold text-[#F4F7FB] leading-tight mt-0.5">
                  Carga por bloque
                </h3>
              </div>

              {/* Recessed SVG Ring Breakdown */}
              <div className="relative z-10 bg-[#08172C] border border-[#1E3E68] rounded-xl p-2 flex items-center justify-center my-1 shrink-0">
                <svg viewBox="0 0 180 112" className="w-full h-[108px]" aria-label="Reparto de las 19 semanas por bloque">
                  <circle cx="90" cy="56" r="40" fill="none" stroke="#112B4F" strokeWidth="11" />
                  {/* 7/19 = 36.8% (~92.5 of 251.3) */}
                  <circle
                    cx="90"
                    cy="56"
                    r="40"
                    fill="none"
                    stroke="#F2A541"
                    strokeWidth="11"
                    strokeDasharray="90 251.3"
                    strokeDashoffset="0"
                    transform="rotate(-90 90 56)"
                  />
                  {/* 6/19 = 31.6% (~79.3) */}
                  <circle
                    cx="90"
                    cy="56"
                    r="40"
                    fill="none"
                    stroke="#00C2CB"
                    strokeWidth="11"
                    strokeDasharray="77 251.3"
                    strokeDashoffset="-93"
                    transform="rotate(-90 90 56)"
                  />
                  {/* 6/19 = 31.6% (~79.3) */}
                  <circle
                    cx="90"
                    cy="56"
                    r="40"
                    fill="none"
                    stroke="#9BE564"
                    strokeWidth="11"
                    strokeDasharray="77 251.3"
                    strokeDashoffset="-173"
                    transform="rotate(-90 90 56)"
                  />
                  <text
                    x="90"
                    y="54"
                    textAnchor="middle"
                    fill="#F4F7FB"
                    fontSize="16"
                    fontWeight="800"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    19
                  </text>
                  <text x="90" y="67" textAnchor="middle" fill="#A9BCD4" fontSize="8" fontWeight="600">
                    SEMANAS
                  </text>
                </svg>
              </div>

              {/* 3 Block Rows */}
              <div className="relative z-10 space-y-2 border-t border-[#1E3E68]/80 pt-2 shrink-0">
                {phaseBreakdown.map((pb) => (
                  <div key={pb.label} data-anim-row className="space-y-0.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#DCE7F5] truncate">{pb.label}</span>
                      <span className="font-mono-num font-bold shrink-0 ml-1" style={{ color: pb.color }}>
                        {pb.weeks}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-[#08172C] overflow-hidden">
                        <div
                          data-anim-bar-x
                          className="h-full rounded-full"
                          style={{ width: `${pb.pct * 2.2}%`, backgroundColor: pb.color }}
                        />
                      </div>
                      <span className="font-mono-num text-[9.5px] text-[#A9BCD4] shrink-0">
                        {pb.range}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <SlideFooter slideId={10} />
      </div>
    );
  }

  if (slideId === 11) {
    const riskIcons = [DroneIcon, Cpu, CloudRain, Wind];
    const conciseRisks = [
      {
        kicker: 'Normativa aérea',
        title: 'Permisos aeronáuticos',
        risk: 'Restricciones en zonas ZEPA y líneas AT.',
        plan: 'Pilotos AESA y permisos anticipados.',
        color: '#F2A541',
      },
      {
        kicker: 'Validación IA',
        title: 'Falsos positivos de la IA',
        risk: 'Sombras o suciedad confundidas con grietas.',
        plan: 'Revisión técnica obligatoria por informe.',
        color: '#FF6B6B',
      },
      {
        kicker: 'Condiciones meteo',
        title: 'Meteorología adversa',
        risk: 'Viento > 10–12 m/s, lluvia o niebla.',
        plan: 'Ventanas flexibles de varias semanas.',
        color: '#00C2CB',
      },
      {
        kicker: 'Posicionamiento',
        title: 'Competencia de fabricantes',
        risk: 'Grandes OEMs con diagnóstico propio.',
        plan: 'Foco multimarca en CyL · < 48 h.',
        color: '#9BE564',
      },
    ];

    const renderRiskTelemetrySvg = (idx: number, color: string) => {
      if (idx === 0) {
        return (
          <svg
            viewBox="0 0 260 72"
            className="w-full h-[72px]"
            aria-label="Corredor aéreo autorizado AESA evitando zonas ZEPA y líneas eléctricas"
          >
            <line x1="10" y1="52" x2="250" y2="52" stroke="#21497A" strokeWidth="1" />
            <rect
              x="92"
              y="22"
              width="76"
              height="26"
              rx="4"
              fill="#FF6B6B"
              fillOpacity="0.12"
              stroke="#FF6B6B"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="3 2"
            />
            <text x="130" y="38" textAnchor="middle" fill="#FF6B6B" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              ZEPA / AT
            </text>
            <path
              data-anim-draw="line"
              d="M 16 42 C 54 42, 70 12, 98 12 L 162 12 C 190 12, 206 42, 244 42"
              fill="none"
              stroke={color}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="16" cy="42" r="3.4" fill="#08172C" stroke={color} strokeWidth="1.8" />
            <circle cx="130" cy="12" r="3.4" fill="#08172C" stroke="#9BE564" strokeWidth="1.8" />
            <circle cx="244" cy="42" r="3.6" fill="#9BE564" />
            <text x="130" y="66" textAnchor="middle" fill="#A9BCD4" fontSize="8" fontWeight="600" letterSpacing="0.8">
              CORREDOR AESA · PERMISOS PREVIOS
            </text>
          </svg>
        );
      }

      if (idx === 1) {
        return (
          <svg
            viewBox="0 0 260 72"
            className="w-full h-[72px]"
            aria-label="Doble filtro de detección IA y revisión técnica humana"
          >
            <line x1="10" y1="52" x2="250" y2="52" stroke="#21497A" strokeWidth="1" />
            <polyline
              data-anim-draw="line"
              points="14,30 26,30 33,14 40,39 48,16 56,30 74,30"
              fill="none"
              stroke="#FF6B6B"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="82" y="17" width="54" height="24" rx="4" fill="#08172C" stroke="#FF6B6B" strokeOpacity="0.6" strokeWidth="1.1" />
            <text x="109" y="32" textAnchor="middle" fill="#DCE7F5" fontSize="8" fontWeight="700">
              Filtro IA
            </text>
            <line data-anim-draw="line" x1="136" y1="29" x2="156" y2="29" stroke="#00C2CB" strokeWidth="1.8" />
            <rect x="156" y="17" width="64" height="24" rx="4" fill="#08172C" stroke="#00C2CB" strokeOpacity="0.7" strokeWidth="1.1" />
            <text x="188" y="32" textAnchor="middle" fill="#00C2CB" fontSize="8" fontWeight="700">
              Técnico
            </text>
            <line data-anim-draw="line" x1="220" y1="29" x2="237" y2="29" stroke="#9BE564" strokeWidth="2" />
            <circle cx="244" cy="29" r="5" fill="#9BE564" fillOpacity="0.2" stroke="#9BE564" strokeWidth="1.8" />
            <path d="M 241.5 29 L 243.5 31 L 246.5 27" fill="none" stroke="#9BE564" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <text x="130" y="66" textAnchor="middle" fill="#A9BCD4" fontSize="8" fontWeight="600" letterSpacing="0.8">
              DOBLE FILTRO · IA + REVISIÓN HUMANA
            </text>
          </svg>
        );
      }

      if (idx === 2) {
        return (
          <svg
            viewBox="0 0 260 72"
            className="w-full h-[72px]"
            aria-label="Ventana operativa de viento hasta 10-12 m/s"
          >
            <rect x="14" y="18" width="146" height="16" rx="4" fill="#00C2CB" fillOpacity="0.16" />
            <rect x="14" y="18" width="112" height="16" rx="4" fill="#00C2CB" fillOpacity="0.38" />
            <rect x="164" y="18" width="82" height="16" rx="4" fill="#FF6B6B" fillOpacity="0.14" stroke="#FF6B6B" strokeOpacity="0.4" strokeDasharray="3 2" />
            <line x1="12" y1="52" x2="248" y2="52" stroke="#21497A" strokeWidth="1" />
            <path
              data-anim-draw="line"
              d="M 16 29 C 54 21, 98 22, 140 26 C 166 28, 198 15, 244 12"
              fill="none"
              stroke={color}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <line x1="160" y1="10" x2="160" y2="40" stroke="#F2A541" strokeWidth="1.6" strokeDasharray="2.5 2" />
            <circle cx="160" cy="27" r="3.2" fill="#F2A541" />
            <text x="86" y="46" textAnchor="middle" fill="#00C2CB" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              0–10 m/s
            </text>
            <text x="205" y="46" textAnchor="middle" fill="#FF6B6B" fontSize="7.5" fontWeight="600" fontFamily="JetBrains Mono, monospace">
              &gt; 12 m/s
            </text>
            <text x="130" y="66" textAnchor="middle" fill="#A9BCD4" fontSize="8" fontWeight="600" letterSpacing="0.8">
              VENTANAS FLEXIBLES DE VUELO
            </text>
          </svg>
        );
      }

      return (
        <svg
          viewBox="0 0 260 72"
          className="w-full h-[72px]"
          aria-label="Cobertura multimarca en Castilla y León en menos de 48 horas"
        >
          <line x1="10" y1="52" x2="250" y2="52" stroke="#21497A" strokeWidth="1" />
          <rect x="14" y="16" width="66" height="26" rx="4" fill="#08172C" stroke="#21497A" strokeWidth="1" strokeDasharray="3 2" />
          <text x="47" y="32" textAnchor="middle" fill="#A9BCD4" fontSize="7.5" fontWeight="600">
            OEM único
          </text>
          <circle cx="128" cy="29" r="15" fill="#08172C" stroke="#9BE564" strokeWidth="1.8" />
          <text x="128" y="27.5" textAnchor="middle" fill="#9BE564" fontSize="7.5" fontWeight="800">
            CyL
          </text>
          <text x="128" y="36" textAnchor="middle" fill="#F4F7FB" fontSize="6.5" fontFamily="JetBrains Mono, monospace">
            &lt;48h
          </text>
          <line data-anim-draw="line" x1="143" y1="24" x2="194" y2="14" stroke="#9BE564" strokeWidth="1.6" />
          <line data-anim-draw="line" x1="143" y1="29" x2="194" y2="29" stroke="#9BE564" strokeWidth="1.6" />
          <line data-anim-draw="line" x1="143" y1="34" x2="194" y2="44" stroke="#9BE564" strokeWidth="1.6" />
          {[
            { y: 14, label: 'Marca A' },
            { y: 29, label: 'Marca B' },
            { y: 44, label: 'Marca C' },
          ].map((b) => (
            <g key={b.label}>
              <circle cx="198" cy={b.y} r="3" fill="#9BE564" />
              <text x="207" y={b.y + 3} fill="#DCE7F5" fontSize="7.8" fontWeight="600">
                {b.label}
              </text>
            </g>
          ))}
          <text x="130" y="66" textAnchor="middle" fill="#A9BCD4" fontSize="8" fontWeight="600" letterSpacing="0.8">
            FOCO MULTIMARCA REGIONAL
          </text>
        </svg>
      );
    };

    return (
      <div
        ref={slideRootRef}
        data-slide-root={11}
        className="w-[1280px] h-[720px] bg-transparent text-[#F4F7FB] flex flex-col relative overflow-hidden select-none"
      >
        <SlideBackgroundScrim />
        <SlideHeader slideId={11} />
        <div className="relative z-10 px-11 flex-1 grid grid-cols-12 gap-5 items-stretch pb-2 min-h-0">
          {/* Left 8 cols: 2x2 Airy Slide-02-style Risk Cards */}
          <div className="col-span-8 grid grid-cols-2 grid-rows-2 gap-4 min-h-0">
            {conciseRisks.map((r, idx) => {
              const Icon = riskIcons[idx];
              return (
                <div
                  key={r.title}
                  data-anim-card
                  data-anim-hover
                  className="bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col justify-between min-h-0 relative overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl"
                    style={{ backgroundColor: r.color }}
                  />

                  {/* Recessed Architectural Header */}
                  <div className="relative z-10 flex items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        data-anim-icon
                        className="w-8 h-8 rounded-lg bg-[#08172C] border flex items-center justify-center shrink-0"
                        style={{ borderColor: `${r.color}80` }}
                      >
                        <Icon className="w-4 h-4" style={{ color: r.color }} />
                      </div>
                      <span className="text-[11px] font-semibold text-[#A9BCD4] truncate">
                        {r.kicker}
                      </span>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <span className="font-mono-num text-[10.5px] font-semibold" style={{ color: r.color }}>
                        0{idx + 1}
                      </span>
                      <div data-anim-rule className="h-1 w-10 rounded-full" style={{ backgroundColor: r.color }} />
                    </div>
                  </div>

                  {/* Clean, Scannable Title + 2 Crisp Lines */}
                  <div className="relative z-10 my-auto py-2">
                    <h3 className="text-[18px] font-bold leading-tight" style={{ color: r.color }}>
                      {r.title}
                    </h3>
                    <p data-anim-text className="text-[12.5px] text-[#A9BCD4] leading-snug mt-2">
                      <span className="font-semibold text-[#FF6B6B]">Riesgo: </span>
                      {r.risk}
                    </p>
                    <p data-anim-text className="text-[13px] text-[#F4F7FB] font-semibold leading-snug mt-1">
                      <span className="text-[#9BE564]">Plan: </span>
                      {r.plan}
                    </p>
                  </div>

                  {/* Open Domain SVG Telemetry Footer */}
                  <div className="relative z-10 border-t border-[#1E3E68]/80 pt-2 shrink-0">
                    {renderRiskTelemetrySvg(idx, r.color)}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right 4 cols: Clean, Single-Focus Risk Control Radar Panel (Slide 02 style) */}
          <div
            data-anim-card
            className="col-span-4 bg-[#112B4F] border border-[#21497A] rounded-2xl p-4.5 flex flex-col gap-3 min-h-0 relative overflow-hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-15 blur-2xl bg-[#00C2CB]"
            />

            <div className="relative z-10 flex flex-col flex-1 min-h-0">
              <div data-anim-rule className="h-1 w-20 rounded-full bg-[#00C2CB] mb-2.5 shrink-0" />
              <div className="flex items-center justify-between mb-2.5 shrink-0">
                <div className="text-[11.5px] font-bold tracking-[0.12em] uppercase text-[#00C2CB]">
                  Matriz de Mitigación
                </div>
                <span className="text-[10.5px] font-mono-num text-[#9BE564] font-semibold">
                  4 ejes clave
                </span>
              </div>

              {/* Spacious Dark Recessed Radar Well (mirrors Slide 02 Map Well) */}
              <div className="bg-[#08172C] border border-[#00C2CB]/45 rounded-xl p-3 flex-1 min-h-0 flex flex-col justify-between">
                <svg
                  viewBox="0 0 320 260"
                  className="w-full flex-1 min-h-0"
                  aria-label="Radar comparativo entre exposición inicial y control operativo Ventara"
                >
                  {[30, 60, 90].map((r) => (
                    <polygon
                      key={r}
                      points={`160,${132 - r} ${160 + r},132 160,${132 + r} ${160 - r},132`}
                      fill={r === 90 ? '#112B4F' : 'none'}
                      fillOpacity={r === 90 ? '0.38' : undefined}
                      stroke="#21497A"
                      strokeWidth="1"
                      strokeDasharray={r === 60 ? '3 3' : undefined}
                    />
                  ))}
                  <line x1="160" y1="36" x2="160" y2="228" stroke="#21497A" strokeWidth="1" />
                  <line x1="64" y1="132" x2="256" y2="132" stroke="#21497A" strokeWidth="1" />

                  <polygon
                    points="160,48 242,132 160,214 78,132"
                    fill="#FF6B6B"
                    fillOpacity="0.12"
                    stroke="#FF6B6B"
                    strokeOpacity="0.78"
                    strokeWidth="1.8"
                    strokeDasharray="4 3"
                  />

                  <polygon
                    data-anim-draw="line"
                    points="160,100 192,132 160,164 128,132"
                    fill="#00C2CB"
                    fillOpacity="0.24"
                    stroke="#00C2CB"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />

                  {[
                    { x: 160, y: 48 },
                    { x: 242, y: 132 },
                    { x: 160, y: 214 },
                    { x: 78, y: 132 },
                  ].map((pt, i) => (
                    <circle key={`i-${i}`} cx={pt.x} cy={pt.y} r="3.4" fill="#08172C" stroke="#FF6B6B" strokeWidth="1.7" />
                  ))}

                  {[
                    { x: 160, y: 100, color: '#F2A541' },
                    { x: 192, y: 132, color: '#FF6B6B' },
                    { x: 160, y: 164, color: '#00C2CB' },
                    { x: 128, y: 132, color: '#9BE564' },
                  ].map((pt, i) => (
                    <circle key={`r-${i}`} cx={pt.x} cy={pt.y} r="4" fill="#08172C" stroke={pt.color} strokeWidth="2" />
                  ))}

                  <circle cx="160" cy="132" r="6.5" fill="#00C2CB" fillOpacity="0.22" stroke="#00C2CB" strokeWidth="1.4" />

                  <text x="160" y="22" textAnchor="middle" fill="#F2A541" fontSize="10.5" fontWeight="700">
                    AESA / ZEPA
                  </text>
                  <text x="262" y="135" textAnchor="start" fill="#FF6B6B" fontSize="10.5" fontWeight="700">
                    IA
                  </text>
                  <text x="160" y="246" textAnchor="middle" fill="#00C2CB" fontSize="10.5" fontWeight="700">
                    Meteo CyL
                  </text>
                  <text x="58" y="135" textAnchor="end" fill="#9BE564" fontSize="10.5" fontWeight="700">
                    OEM
                  </text>
                </svg>

                <div className="flex items-center justify-center gap-6 px-2 pt-2 pb-0.5 border-t border-[#183862] text-[10.5px] text-[#A9BCD4] shrink-0">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B6B]" /> Exposición inicial
                  </span>
                  <span className="flex items-center gap-1.5 text-[#00C2CB] font-semibold">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00C2CB]" /> Control Ventara
                  </span>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex items-center gap-3 pt-1 shrink-0">
              <div
                data-anim-icon
                className="w-11 h-11 rounded-xl bg-[#08172C] border border-[#00C2CB]/55 flex items-center justify-center shrink-0"
              >
                <ShieldCheck className="w-5.5 h-5.5 text-[#00C2CB]" />
              </div>
              <p data-anim-text className="text-[12.5px] text-[#A9BCD4] leading-snug">
                Cuatro barreras preventivas reducen el impacto operativo antes de cada vuelo.
              </p>
            </div>
          </div>
        </div>
        <SlideFooter slideId={11} />
      </div>
    );
  }

  // Slide 12: Conclusiones + Cierre (Liquid Glass matching Slide 01)
  return (
    <div
      ref={slideRootRef}
      data-slide-root={12}
      className="w-[1280px] h-[720px] relative bg-[#071529] text-[#F4F7FB] overflow-hidden select-none"
    >
      <SlideImageWithFallback
        src={IMAGES.cierre}
        alt="Flota de drones Ventara inspeccionando aerogeneradores"
        isBackground
      />
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(100deg, rgba(7,21,41,0.97) 0%, rgba(7,21,41,0.84) 44%, rgba(7,21,41,0.36) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, rgba(7,21,41,0.42) 0%, rgba(7,21,41,0.06) 36%, rgba(7,21,41,0.56) 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 42% 24% at 18% 9%, rgba(7,21,41,1) 0%, rgba(7,21,41,1) 58%, rgba(7,21,41,0) 100%)',
        }}
      />

      <div className="relative z-10 h-full px-14 py-11 flex items-stretch justify-between gap-12">
        {/* Left Editorial Conclusions Column */}
        <div className="flex-1 flex flex-col justify-center min-w-0 py-2">
          <div
            data-anim-eyebrow
            className="flex items-center gap-3 text-[13px] font-semibold tracking-[0.16em] uppercase text-[#00C2CB] mb-4"
          >
            <span className="h-[2px] w-8 bg-[#00C2CB]" aria-hidden="true" />
            <span>Conclusiones del caso práctico</span>
          </div>

          <h2
            data-anim-title
            className="font-display text-[46px] font-extrabold leading-[1.06] tracking-tight text-[#F4F7FB] mb-3.5"
          >
            Tres claves de Ventara
          </h2>

          <div
            data-anim-rule
            className="h-1 w-32 rounded-full bg-gradient-to-r from-[#00C2CB] via-[#9BE564] to-[#F2A541] mb-6"
          />

          <div className="flex flex-col gap-3.5 max-w-[660px]">
            {CONCLUSIONS.map((con) => (
              <div
                key={con.num}
                data-anim-card
                data-anim-hover
                className="bg-[#0B1F3A]/84 backdrop-blur-md border border-[#21497A] rounded-2xl px-5 py-4 flex items-center gap-4.5 relative overflow-hidden"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full opacity-15 blur-2xl"
                  style={{ backgroundColor: con.color }}
                />

                <div
                  data-anim-icon
                  className="relative z-10 w-12 h-12 rounded-xl bg-[#08172C] border flex items-center justify-center font-display font-extrabold text-[18px] font-mono-num shrink-0"
                  style={{ borderColor: `${con.color}88`, color: con.color }}
                >
                  {con.num}
                </div>

                <div className="relative z-10 min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <h3 data-anim-text className="text-[17px] font-bold text-[#F4F7FB] leading-snug">
                      {con.title}
                    </h3>
                    <span
                      data-anim-rule
                      className="h-1 w-8 rounded-full shrink-0"
                      style={{ backgroundColor: con.color }}
                    />
                  </div>
                  <p data-anim-text className="text-[13px] text-[#DCE7F5]/85 leading-snug mt-1">
                    {con.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Liquid Glass Closing Showcase (exact same style as Slide 01) */}
        <LiquidGlassCard
          className="w-[410px]"
          borderRadius={26}
          refractionStrength={34}
          blurAmount={3.5}
          specularIntensity={0.42}
          tintOpacity={0.07}
          tiltIntensity={5}
          animateCard
        >
          <div className="w-full flex items-center justify-between text-[11px] font-semibold tracking-[0.14em] uppercase text-[#EAF2FC] drop-shadow-[0_1px_6px_rgba(4,12,26,0.7)]">
            <span>Conclusión · Cierre</span>
            <span className="font-mono-num text-[#3DE8F0]">Ventara · CyL</span>
          </div>

          <div className="flex flex-col items-center justify-center my-auto text-center gap-3.5">
            <div className="relative w-52 h-52 flex items-center justify-center">
              <svg
                className="absolute inset-0 w-full h-full -rotate-90"
                viewBox="0 0 220 220"
                aria-hidden="true"
              >
                <circle
                  cx="110"
                  cy="110"
                  r="102"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeOpacity="0.28"
                  strokeWidth="1.5"
                />
                <circle
                  data-anim-draw="ring"
                  data-ring-pct="84"
                  cx="110"
                  cy="110"
                  r="102"
                  fill="none"
                  stroke="#00C2CB"
                  strokeOpacity="0.95"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>

              <div
                data-anim-float
                className="relative w-44 h-44 rounded-full flex items-center justify-center border border-white/65 px-4 pt-1"
                style={{
                  background:
                    'radial-gradient(circle, rgba(255, 255, 255, 0.99) 0%, rgba(238, 247, 255, 0.96) 76%, rgba(208, 236, 255, 0.72) 100%)',
                  boxShadow:
                    'inset 0 1px 2px rgba(255, 255, 255, 0.85), 0 14px 36px rgba(0, 194, 203, 0.30)',
                }}
              >
                <img
                  src={IMAGES.emblema}
                  alt="Emblema Ventara"
                  referrerPolicy="no-referrer"
                  className="w-28 h-28 object-contain select-none"
                />
              </div>
            </div>

            <div
              data-anim-title
              className="font-display text-[46px] font-extrabold leading-none tracking-tight text-[#F4F7FB] drop-shadow-[0_2px_14px_rgba(4,12,26,0.75)]"
            >
              ¡Gracias!
            </div>

            <div
              data-anim-rule
              className="h-1 w-24 rounded-full bg-gradient-to-r from-[#00C2CB] via-[#9BE564] to-[#F2A541]"
            />

            <div
              data-anim-text
              className="text-[13px] font-medium text-[#F4F7FB] drop-shadow-[0_1px_8px_rgba(4,12,26,0.8)]"
            >
              Mantenimiento predictivo eólico · Castilla y León
            </div>
          </div>

          <div className="w-full border-t border-white/25 pt-4 grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="font-mono-num text-[17px] font-bold text-[#3DE8F0] drop-shadow-[0_1px_8px_rgba(4,12,26,0.75)]">
                &lt; 45 min
              </div>
              <div className="text-[11px] text-[#F4F7FB]/95 mt-0.5 drop-shadow-[0_1px_6px_rgba(4,12,26,0.7)]">
                Parada / unidad
              </div>
            </div>
            <div className="border-x border-white/25 px-2">
              <div className="font-mono-num text-[17px] font-bold text-[#9BE564] drop-shadow-[0_1px_8px_rgba(4,12,26,0.75)]">
                0
              </div>
              <div className="text-[11px] text-[#F4F7FB]/95 mt-0.5 drop-shadow-[0_1px_6px_rgba(4,12,26,0.7)]">
                Trabajo en altura
              </div>
            </div>
            <div>
              <div className="font-mono-num text-[17px] font-bold text-[#F7B65E] drop-shadow-[0_1px_8px_rgba(4,12,26,0.75)]">
                9
              </div>
              <div className="text-[11px] text-[#F4F7FB]/95 mt-0.5 drop-shadow-[0_1px_6px_rgba(4,12,26,0.7)]">
                Bloques Canvas
              </div>
            </div>
          </div>
        </LiquidGlassCard>
      </div>
    </div>
  );
};
