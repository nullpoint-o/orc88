import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Maximize2,
  MessageSquareText,
  Minimize2,
} from 'lucide-react';
import { IMAGES, SLIDES_META } from './data/slidesData';
import { SlideCanvas } from './components/SlideCanvas';
import { SlideThumbnail } from './components/SlideThumbnail';
import { Background, type BackgroundHandle } from './components/Background';
import { downloadPresentationPptx } from './utils/exportPptx';
import {
  EASE_EDITORIAL,
  animateActiveThumbFlip,
  prefersReducedMotion,
  runSlideTransitionTimeline,
  setupAmbientAndHover,
} from './utils/animations';

function ScaledSlideFrame({
  slideId,
  direction,
  stageRef,
  backgroundRef,
  onWheelNav,
  onTouchStartNav,
  onTouchEndNav,
}: {
  slideId: number;
  direction: number;
  stageRef: React.RefObject<HTMLDivElement | null>;
  backgroundRef: React.RefObject<BackgroundHandle | null>;
  onWheelNav: (e: React.WheelEvent<HTMLDivElement>) => void;
  onTouchStartNav: (e: React.TouchEvent<HTMLDivElement>) => void;
  onTouchEndNav: (e: React.TouchEvent<HTMLDivElement>) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.75);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width > 0 && height > 0) {
        const nextScale = Math.min(width / 1280, height / 720);
        setScale(nextScale);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    window.addEventListener('resize', updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateScale);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      onWheel={onWheelNav}
      onTouchStart={onTouchStartNav}
      onTouchEnd={onTouchEndNav}
      className="w-full h-full flex items-center justify-center overflow-hidden touch-pan-y"
    >
      <div
        className={`relative shadow-2xl rounded-xl overflow-hidden border border-[#21497A]/80 shrink-0 ${
          slideId === 1 ? 'bg-[#071529]' : 'bg-[#030E1D]'
        }`}
        style={{
          width: `${1280 * scale}px`,
          height: `${720 * scale}px`,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.72)',
        }}
      >
        <Background ref={backgroundRef} visible={slideId !== 1} />
        <div
          ref={stageRef}
          className="relative z-10"
          style={{
            width: '1280px',
            height: '720px',
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          <SlideCanvas key={slideId} slideId={slideId} direction={direction} />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [activeSlide, setActiveSlide] = useState<number>(1);
  const [direction, setDirection] = useState<number>(1);
  const [showNotes, setShowNotes] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [exportStatus, setExportStatus] = useState<'idle' | 'generating' | 'done' | 'error'>('idle');

  const appRootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const curtainAccentRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const notesBodyRef = useRef<HTMLDivElement>(null);
  const backgroundRef = useRef<BackgroundHandle>(null);

  const hadNativeFullscreenRef = useRef<boolean>(false);
  const activeSlideRef = useRef<number>(1);
  const isTransitioningRef = useRef<boolean>(false);
  const targetInFlightRef = useRef<number>(1);
  const pendingSlideRef = useRef<number | null>(null);
  const transitionTlRef = useRef<gsap.core.Timeline | null>(null);
  const wheelLockUntilRef = useRef<number>(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const currentMeta = SLIDES_META[activeSlide - 1];

  const startSlideTransition = useCallback((rawNextId: number) => {
    const nextId = Math.max(1, Math.min(SLIDES_META.length, rawNextId));

    if (isTransitioningRef.current) {
      pendingSlideRef.current = nextId;
      return;
    }

    if (nextId === activeSlideRef.current) {
      return;
    }

    const stageEl = stageRef.current;
    const curtainEl = curtainRef.current;
    const nextDir = nextId > activeSlideRef.current ? 1 : -1;

    setDirection(nextDir);

    if (!stageEl || !curtainEl) {
      activeSlideRef.current = nextId;
      setActiveSlide(nextId);
      return;
    }

    isTransitioningRef.current = true;
    targetInFlightRef.current = nextId;
    transitionTlRef.current?.kill();

    const finishTransition = () => {
      isTransitioningRef.current = false;
      transitionTlRef.current = null;
      const queued = pendingSlideRef.current;
      pendingSlideRef.current = null;
      if (queued !== null && queued !== activeSlideRef.current) {
        startSlideTransition(queued);
      }
    };

    transitionTlRef.current = runSlideTransitionTimeline({
      stageEl,
      curtainEl,
      curtainAccentEl: curtainAccentRef.current,
      direction: nextDir,
      onSwapSlide: () => {
        if (nextId !== 1) {
          backgroundRef.current?.triggerPulse();
        }
        animateActiveThumbFlip(sidebarRef.current, () => {
          activeSlideRef.current = nextId;
          setActiveSlide(nextId);
        });
      },
      onComplete: finishTransition,
    });
  }, []);

  const stepSlide = useCallback(
    (delta: -1 | 1) => {
      const base = isTransitioningRef.current
        ? (pendingSlideRef.current ?? targetInFlightRef.current)
        : activeSlideRef.current;
      const candidate = Math.max(1, Math.min(SLIDES_META.length, base + delta));
      if (candidate !== base || (!isTransitioningRef.current && candidate !== activeSlideRef.current)) {
        startSlideTransition(candidate);
      }
    },
    [startSlideTransition],
  );

  const selectSlide = useCallback(
    (nextId: number) => {
      startSlideTransition(nextId);
    },
    [startSlideTransition],
  );

  const goPrev = useCallback(() => stepSlide(-1), [stepSlide]);
  const goNext = useCallback(() => stepSlide(1), [stepSlide]);

  const handleWheelNav = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      const dominant = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(dominant) < 26) return;

      const now = Date.now();
      if (isTransitioningRef.current) {
        // Save the last requested step without accumulating multiple jumps
        stepSlide(dominant > 0 ? 1 : -1);
        return;
      }

      if (now < wheelLockUntilRef.current) return;
      wheelLockUntilRef.current = now + 450;
      stepSlide(dominant > 0 ? 1 : -1);
    },
    [stepSlide],
  );

  const handleTouchStartNav = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  }, []);

  const handleTouchEndNav = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start) return;
      const t = e.changedTouches[0];
      if (!t) return;
      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy)) return;
      if (dx < 0) {
        goNext();
      } else {
        goPrev();
      }
    },
    [goNext, goPrev],
  );

  const enterFullscreen = useCallback(async () => {
    setIsFullscreen(true);
    try {
      const rootEl = document.documentElement;
      if (rootEl.requestFullscreen && !document.fullscreenElement) {
        await rootEl.requestFullscreen();
        hadNativeFullscreenRef.current = true;
      }
    } catch {
      hadNativeFullscreenRef.current = false;
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    setIsFullscreen(false);
    hadNativeFullscreenRef.current = false;
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore exitFullscreen rejections if already exited or blocked
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement && hadNativeFullscreenRef.current) {
        hadNativeFullscreenRef.current = false;
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isFormControl =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT';

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Escape' && isFullscreen) {
        void exitFullscreen();
      } else if (!isFormControl && (e.key === 'f' || e.key === 'F')) {
        if (isFullscreen) {
          void exitFullscreen();
        } else {
          void enterFullscreen();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enterFullscreen, exitFullscreen, goNext, goPrev, isFullscreen]);

  // Animate speaker notes smoothly on slide switch
  useGSAP(
    () => {
      const el = notesBodyRef.current;
      if (!el) return;
      if (prefersReducedMotion()) {
        gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.16 });
        return;
      }
      gsap.fromTo(
        el,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.68, delay: 0.22, ease: EASE_EDITORIAL, clearProps: 'transform' },
      );
    },
    { scope: appRootRef, dependencies: [activeSlide, isFullscreen, showNotes] },
  );

  // Attach GSAP hover effect to top bar interactive buttons
  useGSAP(
    () => {
      if (!appRootRef.current) return;
      return setupAmbientAndHover(appRootRef.current);
    },
    { scope: appRootRef, dependencies: [isFullscreen] },
  );

  // Cleanup active transition timeline on unmount
  useEffect(() => {
    return () => {
      transitionTlRef.current?.kill();
    };
  }, []);

  const handleExport = async () => {
    if (exportStatus === 'generating') return;
    setExportStatus('generating');
    try {
      await downloadPresentationPptx();
      setExportStatus('done');
      window.setTimeout(() => setExportStatus('idle'), 3500);
    } catch {
      setExportStatus('error');
      window.setTimeout(() => setExportStatus('idle'), 4000);
    }
  };

  const transitionCurtain = (
    <div
      ref={curtainRef}
      aria-hidden="true"
      className="fixed inset-0 z-[70] pointer-events-none invisible overflow-hidden bg-[#071529] flex items-center justify-between"
      style={{
        background:
          'linear-gradient(135deg, #071529 0%, #0B1F3A 55%, #112B4F 100%)',
      }}
    >
      <div className="h-full w-2 bg-gradient-to-b from-[#00C2CB] via-[#9BE564] to-[#F2A541]" />
      <div
        ref={curtainAccentRef}
        className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center gap-4 text-center px-6"
      >
        <div
          data-curtain-logo
          className="relative flex items-center justify-center w-[300px] sm:w-[390px] md:w-[480px] lg:w-[540px] px-8 py-6 md:px-11 md:py-8 rounded-[28px] bg-white/95 border border-white/80 shadow-[0_24px_70px_rgba(0,194,203,0.36)]"
        >
          <img
            src={IMAGES.logo}
            alt="Logo Ventara"
            className="w-full h-auto object-contain select-none"
          />
        </div>
        <span className="h-1 w-28 rounded-full bg-[#00C2CB]" />
        <span className="text-sm md:text-base font-semibold tracking-[0.18em] uppercase text-[#DCE7F5]">
          Sector Energético · Inspección Predictiva
        </span>
        <span className="h-1 w-16 rounded-full bg-[#9BE564]" />
      </div>
      <div className="h-full w-2 bg-gradient-to-b from-[#F2A541] via-[#9BE564] to-[#00C2CB]" />
    </div>
  );

  return (
    <div
      ref={appRootRef}
      className="relative h-screen w-screen overflow-hidden flex flex-col bg-[#081931] text-[#F4F7FB]"
    >
      {transitionCurtain}

      {isFullscreen ? (
        <div
          className="fixed inset-0 z-10 bg-[#081931] flex flex-col"
          data-fullscreen="true"
        >
          <div className="flex-1 min-h-0 p-3 md:p-6 overflow-hidden">
            <ScaledSlideFrame
              slideId={activeSlide}
              direction={direction}
              stageRef={stageRef}
              backgroundRef={backgroundRef}
              onWheelNav={handleWheelNav}
              onTouchStartNav={handleTouchStartNav}
              onTouchEndNav={handleTouchEndNav}
            />
          </div>
          {showNotes && (
            <div className="relative z-20 px-6 py-2.5 border-t border-[#1A355B] bg-[#081931]/95 shrink-0">
              <div ref={notesBodyRef}>
                <p className="max-w-5xl mx-auto text-xs md:text-sm text-[#DCE7F5] leading-snug text-center">
                  <span className="font-semibold text-[#00C2CB] mr-2">Notas:</span>
                  {currentMeta.speakerNotes}
                </p>
              </div>
            </div>
          )}
          <div className="relative z-20 h-14 px-4 md:px-6 border-t border-[#1A355B] bg-[#071529]/95 flex items-center justify-between gap-4 text-sm shrink-0">
            <span className="text-[#A9BCD4] truncate">
              {currentMeta.shortTitle}
            </span>
            <div className="flex items-center gap-2.5 md:gap-3 shrink-0">
              <button
                type="button"
                data-anim-hover
                onClick={goPrev}
                disabled={activeSlide === 1}
                aria-label="Diapositiva anterior"
                className="px-3 py-1.5 rounded-lg border border-[#21497A] text-[#F4F7FB] disabled:opacity-40 hover:bg-[#112B4F] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono-num text-[#00C2CB] font-semibold whitespace-nowrap">
                {String(activeSlide).padStart(2, '0')} / 12
              </span>
              <button
                type="button"
                data-anim-hover
                onClick={goNext}
                disabled={activeSlide === 12}
                aria-label="Diapositiva siguiente"
                className="px-3 py-1.5 rounded-lg border border-[#21497A] text-[#F4F7FB] disabled:opacity-40 hover:bg-[#112B4F] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                data-anim-hover
                onClick={() => setShowNotes((v) => !v)}
                aria-pressed={showNotes}
                className={`hidden sm:flex px-3 py-1.5 rounded-lg border border-[#21497A] transition-colors items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
                  showNotes ? 'text-[#00C2CB] bg-[#112B4F]/60' : 'text-[#A9BCD4] hover:bg-[#112B4F]'
                }`}
              >
                <MessageSquareText className="w-4 h-4" />
                <span>Notas</span>
              </button>
              <button
                type="button"
                data-anim-hover
                onClick={() => void exitFullscreen()}
                className="ml-1 px-3.5 py-1.5 rounded-lg border border-[#00C2CB]/60 text-[#F4F7FB] hover:bg-[#112B4F] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Minimize2 className="w-4 h-4 text-[#00C2CB]" />
                <span>Salir de pantalla completa</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Top Bar Contract: Brand wordmark — Navigation controls — Primary CTA */}
          <header className="relative z-20 h-14 px-5 border-b border-[#1A355B] bg-[#071529] flex items-center justify-between gap-8 shrink-0">
            <span className="font-display text-lg font-bold tracking-tight text-[#F4F7FB] whitespace-nowrap shrink-0">
              Ventara
            </span>

        <nav aria-label="Controles de diapositivas" className="hidden md:flex items-center gap-5 text-sm">
          <button
            type="button"
            data-anim-hover
            onClick={goPrev}
            disabled={activeSlide === 1}
            className="text-[#A9BCD4] hover:text-[#F4F7FB] disabled:opacity-35 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Anterior</span>
          </button>
          <span className="font-mono-num text-xs font-semibold text-[#00C2CB] whitespace-nowrap shrink-0">
            Diapositiva {String(activeSlide).padStart(2, '0')} / 12
          </span>
          <button
            type="button"
            data-anim-hover
            onClick={goNext}
            disabled={activeSlide === 12}
            className="text-[#A9BCD4] hover:text-[#F4F7FB] disabled:opacity-35 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Siguiente</span>
            <ChevronRight className="w-4 h-4" />
          </button>
          <span className="text-[#21497A]" aria-hidden="true">·</span>
          <button
            type="button"
            data-anim-hover
            onClick={() => setShowNotes((v) => !v)}
            aria-pressed={showNotes}
            className={`transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              showNotes ? 'text-[#00C2CB]' : 'text-[#A9BCD4] hover:text-[#F4F7FB]'
            }`}
          >
            <MessageSquareText className="w-4 h-4" />
            <span>Notas</span>
          </button>
          <button
            type="button"
            data-anim-hover
            onClick={() => void enterFullscreen()}
            aria-label="Poner presentación en pantalla completa"
            className="text-[#A9BCD4] hover:text-[#F4F7FB] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="w-4 h-4 text-[#00C2CB]" />
            <span>Pantalla completa</span>
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            data-anim-hover
            onClick={handleExport}
            disabled={exportStatus === 'generating'}
            className="px-4 py-2 rounded-lg bg-[#00C2CB] hover:bg-[#19D4DD] text-[#071529] text-xs font-bold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {exportStatus === 'generating' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>
              {exportStatus === 'generating'
                ? 'Generando .pptx...'
                : exportStatus === 'done'
                  ? 'PPTX descargado'
                  : exportStatus === 'error'
                    ? 'Reintentar descarga'
                    : 'Descargar .pptx'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Studio Body */}
      <div className="relative z-10 flex-1 min-h-0 flex flex-col lg:flex-row">
        {/* Desktop Sidebar */}
        <aside
          ref={sidebarRef}
          aria-label="Índice de diapositivas"
          className="relative z-20 hidden lg:flex w-64 border-r border-[#1A355B] bg-[#081931] flex-col shrink-0"
        >
          <div className="px-4 py-3 border-b border-[#1A355B] flex items-center justify-between text-xs text-[#A9BCD4]">
            <span className="font-semibold text-[#F4F7FB]">Diapositivas</span>
            <span className="font-mono-num">16:9</span>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {SLIDES_META.map((slide) => (
              <SlideThumbnail
                key={slide.id}
                slide={slide}
                isActive={slide.id === activeSlide}
                onSelect={() => selectSlide(slide.id)}
              />
            ))}
          </div>
        </aside>

        {/* Mobile Slide Bar */}
        <div className="lg:hidden relative z-20 px-3 py-2 border-b border-[#1A355B] bg-[#081931] flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={goPrev}
            disabled={activeSlide === 1}
            aria-label="Diapositiva anterior"
            className="p-2 rounded-lg border border-[#21497A] text-[#F4F7FB] disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <label htmlFor="mobile-slide-select" className="sr-only">
            Seleccionar diapositiva
          </label>
          <select
            id="mobile-slide-select"
            value={activeSlide}
            onChange={(e) => selectSlide(Number(e.target.value))}
            className="flex-1 bg-[#112B4F] border border-[#21497A] rounded-lg px-3 py-1.5 text-xs text-[#F4F7FB]"
          >
            {SLIDES_META.map((s) => (
              <option key={s.id} value={s.id}>
                {String(s.id).padStart(2, '0')} · {s.shortTitle}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={goNext}
            disabled={activeSlide === 12}
            aria-label="Diapositiva siguiente"
            className="p-2 rounded-lg border border-[#21497A] text-[#F4F7FB] disabled:opacity-40"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => void enterFullscreen()}
            aria-label="Poner presentación en pantalla completa"
            className="p-2 rounded-lg border border-[#00C2CB]/60 text-[#00C2CB] hover:bg-[#112B4F]"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        {/* Center Stage + Optional Speaker Notes */}
        <main className="flex-1 min-w-0 min-h-0 flex flex-col bg-[#081931] overflow-hidden">
          <div className="flex-1 min-h-0 p-4 md:p-6 overflow-hidden">
            <ScaledSlideFrame
              slideId={activeSlide}
              direction={direction}
              stageRef={stageRef}
              backgroundRef={backgroundRef}
              onWheelNav={handleWheelNav}
              onTouchStartNav={handleTouchStartNav}
              onTouchEndNav={handleTouchEndNav}
            />
          </div>

          {showNotes && (
            <section
              aria-label="Notas del orador"
              className="relative z-20 border-t border-[#1A355B] bg-[#081931] px-6 py-3.5 shrink-0"
            >
              <div
                ref={notesBodyRef}
                className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-5"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-[#00C2CB] shrink-0 pt-0.5">
                  Notas del orador ({String(activeSlide).padStart(2, '0')})
                </span>
                <p className="text-sm text-[#DCE7F5] leading-relaxed">
                  {currentMeta.speakerNotes}
                </p>
              </div>
            </section>
          )}
        </main>
      </div>
        </>
      )}
    </div>
  );
}
