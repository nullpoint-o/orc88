import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { Flip } from 'gsap/Flip';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(CustomEase, DrawSVGPlugin, Flip, SplitText, useGSAP);

export const EASE_EDITORIAL = CustomEase.create('ventoEditorial', 'M0,0 C0.16,1 0.3,1 1,1');
export const EASE_CURTAIN = CustomEase.create('ventoCurtain', 'M0,0 C0.76,0 0.24,1 1,1');
export const EASE_POP = CustomEase.create('ventoPop', 'M0,0 C0.25,1.28 0.45,1.02 1,1');
export const EASE_COUNTER = CustomEase.create('ventoCounter', 'M0,0 C0.22,0.85 0.36,1 1,1');

export type SlideChoreography =
  | 'editorial-reveal'
  | 'directional-flow'
  | 'scale-pop'
  | 'diagonal-cascade'
  | 'timeline-rows';

export function getSlideChoreography(slideId: number): SlideChoreography {
  switch (slideId) {
    case 1:
    case 12:
      return 'editorial-reveal';
    case 2:
    case 4:
    case 7:
      return 'directional-flow';
    case 3:
    case 5:
    case 9:
      return 'scale-pop';
    case 6:
    case 8:
      return 'diagonal-cascade';
    case 10:
    case 11:
      return 'timeline-rows';
    default:
      return 'directional-flow';
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface ParsedCounter {
  prefix: string;
  target: number;
  suffix: string;
  useThousandsDot: boolean;
  rangeStart?: number;
  rangeSeparator?: string;
}

export function parseCounterTarget(rawValue: string): ParsedCounter | null {
  const trimmed = rawValue.trim();

  // Range format like "15–20 años"
  const rangeMatch = trimmed.match(/^([^\d]*)(\d+)\s*([–-])\s*(\d+)(.*)$/);
  if (rangeMatch) {
    return {
      prefix: rangeMatch[1],
      rangeStart: Number(rangeMatch[2]),
      rangeSeparator: rangeMatch[3],
      target: Number(rangeMatch[4]),
      suffix: rangeMatch[5],
      useThousandsDot: false,
    };
  }

  // Single number format like "+260", "≈ 7.000 MW", "< 45 min", "< 48 h", "0", "55%"
  const singleMatch = trimmed.match(/^([^\d]*)(\d{1,3}(?:\.\d{3})+|\d+)(.*)$/);
  if (!singleMatch) {
    return null;
  }

  const numStr = singleMatch[2];
  const useThousandsDot = numStr.includes('.');
  const cleanNum = Number(numStr.replace(/\./g, ''));
  if (!Number.isFinite(cleanNum)) {
    return null;
  }

  return {
    prefix: singleMatch[1],
    target: cleanNum,
    suffix: singleMatch[3],
    useThousandsDot,
  };
}

export function formatCounterValue(parsed: ParsedCounter, progress: number): string {
  const clamped = Math.max(0, Math.min(1, progress));
  const formatInt = (n: number) => {
    const rounded = Math.round(n);
    if (parsed.useThousandsDot) {
      return rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
    return String(rounded);
  };

  if (parsed.rangeStart !== undefined && parsed.rangeSeparator) {
    const curStart = formatInt(parsed.rangeStart * clamped);
    const curEnd = formatInt(parsed.target * clamped);
    return `${parsed.prefix}${curStart}${parsed.rangeSeparator}${curEnd}${parsed.suffix}`;
  }

  const cur = formatInt(parsed.target * clamped);
  return `${parsed.prefix}${cur}${parsed.suffix}`;
}

/**
 * Phase 1: Exit animation for the outgoing slide elements (0.40-0.48s) with reverse stagger.
 */
export function animateExitSlide(slideRoot: HTMLElement, direction: number): gsap.core.Timeline {
  const tl = gsap.timeline();
  if (prefersReducedMotion()) {
    tl.to(slideRoot, {
      opacity: 0,
      duration: 0.16,
      ease: 'power1.out',
      force3D: true,
    });
    return tl;
  }

  const items = Array.from(
    slideRoot.querySelectorAll<HTMLElement>(
      '[data-anim-title], [data-anim-eyebrow], [data-anim-text], [data-anim-card], [data-anim-media], [data-anim-row], [data-anim-step], [data-anim-rule]',
    ),
  );

  const shiftX = direction >= 0 ? -36 : 36;

  if (items.length > 0) {
    tl.to(items, {
      opacity: 0,
      x: shiftX,
      scale: 0.97,
      duration: 0.42,
      stagger: { each: 0.018, from: 'end' },
      ease: 'power2.in',
      force3D: true,
    });
  } else {
    tl.to(slideRoot, {
      opacity: 0,
      x: shiftX,
      duration: 0.42,
      ease: 'power2.in',
      force3D: true,
    });
  }

  return tl;
}

/**
 * Full two-phase page transition timeline:
 * Phase 1: Current slide exits (0.42s) + sliding curtain covers stage (-=0.20s overlap).
 * Swap callback fires when curtain covers stage.
 * Phase 2: Curtain exits revealing new slide (-=0.18s overlap) + new slide enters.
 */
export function runSlideTransitionTimeline(params: {
  stageEl: HTMLElement;
  curtainEl: HTMLElement;
  curtainAccentEl: HTMLElement | null;
  direction: number;
  onSwapSlide: () => void;
  onComplete: () => void;
}): gsap.core.Timeline {
  const { stageEl, curtainEl, curtainAccentEl, direction, onSwapSlide, onComplete } = params;

  const master = gsap.timeline({
    onComplete,
  });

  if (prefersReducedMotion()) {
    gsap.set(curtainEl, { autoAlpha: 1, xPercent: 0, opacity: 0 });
    master
      .to(curtainEl, { opacity: 1, duration: 0.14, ease: 'power1.out' })
      .add(() => onSwapSlide())
      .to(curtainEl, {
        opacity: 0,
        duration: 0.16,
        ease: 'power1.out',
        onComplete: () => {
          gsap.set(curtainEl, { autoAlpha: 0, opacity: 1 });
        },
      });
    return master;
  }

  const enterFromPercent = direction >= 0 ? 105 : -105;
  const exitToPercent = direction >= 0 ? -105 : 105;
  const curtainLogoEl = curtainAccentEl?.querySelector<HTMLElement>('[data-curtain-logo]') ?? null;

  const currentSlideEl = stageEl.querySelector<HTMLElement>('[data-slide-root]');
  if (currentSlideEl) {
    master.add(animateExitSlide(currentSlideEl, direction), 0);
  }

  gsap.set(curtainEl, {
    autoAlpha: 1,
    xPercent: enterFromPercent,
    opacity: 1,
    force3D: true,
  });
  if (curtainAccentEl) {
    gsap.set(curtainAccentEl, { y: 12, scale: 0.94, opacity: 0.4, force3D: true });
  }
  if (curtainLogoEl) {
    gsap.set(curtainLogoEl, {
      scale: 0.78,
      rotation: direction >= 0 ? -8 : 8,
      opacity: 0,
      force3D: true,
    });
  }

  master.to(
    curtainEl,
    {
      xPercent: 0,
      duration: 0.44,
      ease: EASE_CURTAIN,
      force3D: true,
    },
    currentSlideEl ? '-=0.22' : 0,
  );

  if (curtainAccentEl) {
    master.to(
      curtainAccentEl,
      {
        y: 0,
        scale: 1,
        opacity: 1,
        duration: 0.34,
        ease: EASE_EDITORIAL,
        force3D: true,
      },
      '<0.08',
    );
  }

  if (curtainLogoEl) {
    master.to(
      curtainLogoEl,
      {
        scale: 1,
        rotation: 0,
        opacity: 1,
        duration: 0.42,
        ease: EASE_POP,
        force3D: true,
      },
      '<0.02',
    );
  }

  master.add(() => {
    onSwapSlide();
  }, '+=0.14');

  if (curtainLogoEl) {
    master.to(
      curtainLogoEl,
      {
        scale: 0.9,
        rotation: direction >= 0 ? 5 : -5,
        opacity: 0.25,
        duration: 0.28,
        ease: 'power2.in',
        force3D: true,
      },
      '+=0.08',
    );
  }

  master.to(
    curtainEl,
    {
      xPercent: exitToPercent,
      duration: 0.45,
      ease: EASE_CURTAIN,
      force3D: true,
      onComplete: () => {
        gsap.set(curtainEl, { autoAlpha: 0 });
      },
    },
    curtainLogoEl ? '<0.06' : '+=0.08',
  );

  return master;
}

/**
 * Sidebar active thumbnail Flip transition.
 */
export function animateActiveThumbFlip(sidebarEl: HTMLElement | null, swapCallback: () => void): void {
  if (!sidebarEl || prefersReducedMotion()) {
    swapCallback();
    return;
  }
  const bars = sidebarEl.querySelectorAll<HTMLElement>('[data-flip-id="active-thumb-bar"]');
  if (bars.length === 0) {
    swapCallback();
    return;
  }
  const state = Flip.getState(bars);
  swapCallback();
  requestAnimationFrame(() => {
    const nextBars = sidebarEl.querySelectorAll<HTMLElement>('[data-flip-id="active-thumb-bar"]');
    if (nextBars.length > 0) {
      Flip.from(state, {
        targets: nextBars,
        duration: 0.42,
        ease: EASE_EDITORIAL,
        simple: true,
      });
    }
  });
}

/* ============================================================================
 * Per-element animation builders (used inside the main orchestrator)
 * ============================================================================ */

export function animateTitles(
  tl: gsap.core.Timeline,
  root: HTMLElement,
  slideId: number,
  position: number | string,
  splitsToRevert: SplitText[],
): void {
  const titleEls = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-title]'));
  if (titleEls.length === 0) return;

  for (const el of titleEls) {
    const isHeroCover = slideId === 1 && el.tagName === 'H1';
    const split = SplitText.create(el, {
      type: isHeroCover ? 'words,chars' : 'lines,words',
      mask: isHeroCover ? 'words' : 'lines',
    });
    splitsToRevert.push(split);

    const targets = isHeroCover ? split.chars : split.words;
    gsap.set(el, { opacity: 1 });
    gsap.set(targets, {
      yPercent: 112,
      opacity: 0,
      force3D: true,
    });

    tl.to(
      targets,
      {
        yPercent: 0,
        opacity: 1,
        duration: isHeroCover ? 0.95 : 0.88,
        stagger: isHeroCover ? 0.045 : 0.068,
        ease: 'expo.out',
        force3D: true,
      },
      position,
    );
  }
}

export function animateTextsAndBullets(
  tl: gsap.core.Timeline,
  root: HTMLElement,
  position: number | string,
): void {
  const eyebrowEls = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-eyebrow]'));
  const ruleEls = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-rule]'));
  const textEls = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-text]'));

  if (eyebrowEls.length > 0) {
    gsap.set(eyebrowEls, { opacity: 0, y: 18, force3D: true });
    tl.to(
      eyebrowEls,
      {
        opacity: 1,
        y: 0,
        duration: 0.72,
        stagger: 0.1,
        ease: EASE_EDITORIAL,
        force3D: true,
      },
      position,
    );
  }

  if (ruleEls.length > 0) {
    gsap.set(ruleEls, { scaleX: 0, opacity: 0, transformOrigin: 'left center', force3D: true });
    tl.to(
      ruleEls,
      {
        scaleX: 1,
        opacity: 1,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
        force3D: true,
      },
      typeof position === 'number' ? position + 0.22 : '>-0.4',
    );
  }

  if (textEls.length > 0) {
    gsap.set(textEls, { opacity: 0, y: 26, force3D: true });
    tl.to(
      textEls,
      {
        opacity: 1,
        y: 0,
        duration: 0.88,
        stagger: 0.16,
        ease: EASE_EDITORIAL,
        force3D: true,
      },
      typeof position === 'number' ? position + 0.36 : '>-0.25',
    );
  }
}

export function animateCardsAndIcons(
  tl: gsap.core.Timeline,
  root: HTMLElement,
  choreography: SlideChoreography,
  direction: number,
  position: number | string,
): void {
  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-card]'));
  const icons = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-icon]'));

  if (cards.length > 0) {
    const fromX =
      choreography === 'directional-flow'
        ? direction >= 0
          ? 44
          : -44
        : choreography === 'diagonal-cascade'
          ? 24
          : 0;
    const fromY =
      choreography === 'scale-pop'
        ? 24
        : choreography === 'diagonal-cascade'
          ? 30
          : choreography === 'directional-flow'
            ? 14
            : 28;

    gsap.set(cards, {
      opacity: 0,
      scale: 0.85,
      x: fromX,
      y: fromY,
      force3D: true,
    });

    tl.to(
      cards,
      {
        opacity: 1,
        scale: 1,
        x: 0,
        y: 0,
        duration: 1.05,
        stagger: choreography === 'diagonal-cascade' ? { each: 0.16, from: 'center' } : 0.2,
        ease: EASE_EDITORIAL,
        force3D: true,
      },
      position,
    );
  }

  if (icons.length > 0) {
    gsap.set(icons, { opacity: 0, scale: 0.45, force3D: true });
    tl.to(
      icons,
      {
        opacity: 1,
        scale: 1,
        duration: 0.72,
        stagger: 0.16,
        ease: 'back.out(1.7)',
        force3D: true,
      },
      typeof position === 'number' ? position + 0.26 : '<0.26',
    );
  }
}

export function animateCounters(
  tl: gsap.core.Timeline,
  root: HTMLElement,
  position: number | string,
): void {
  const counterEls = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-counter]'));
  if (counterEls.length === 0) return;

  counterEls.forEach((el, idx) => {
    const rawTarget = el.dataset.counterTarget || el.textContent || '';
    const parsed = parseCounterTarget(rawTarget);
    if (!parsed) return;

    const state = { progress: 0 };
    el.textContent = formatCounterValue(parsed, 0);

    tl.to(
      state,
      {
        progress: 1,
        duration: 2.1,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = formatCounterValue(parsed, state.progress);
        },
        onComplete: () => {
          el.textContent = rawTarget;
        },
      },
      typeof position === 'number' ? position + idx * 0.28 : `<${idx * 0.24}`,
    );
  });
}

export function animateImages(
  tl: gsap.core.Timeline,
  root: HTMLElement,
  direction: number,
  position: number | string,
): void {
  const mediaContainers = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-media]'));
  if (mediaContainers.length === 0) return;

  const shiftX = direction >= 0 ? 18 : -18;

  mediaContainers.forEach((container, idx) => {
    const img = container.querySelector<HTMLImageElement>('img');
    const isBg = container.dataset.animMedia === 'bg';

    if (isBg) {
      gsap.set(container, { opacity: 0 });
      tl.to(
        container,
        {
          opacity: 1,
          duration: 0.95,
          ease: 'power2.out',
        },
        position,
      );
    } else {
      gsap.set(container, {
        opacity: 0,
        x: shiftX,
        scale: 0.97,
        clearProps: 'clipPath',
        force3D: true,
      });
      tl.to(
        container,
        {
          opacity: 1,
          x: 0,
          scale: 1,
          duration: 0.88,
          ease: EASE_EDITORIAL,
          clearProps: 'transform',
        },
        typeof position === 'number' ? position + idx * 0.16 : position,
      );
    }

    if (img) {
      gsap.set(img, { scale: 1.08, force3D: true });
      tl.to(
        img,
        {
          scale: 1,
          duration: 8,
          ease: 'power1.out',
          force3D: true,
        },
        position,
      );
    }
  });
}

export function animateSvgDrawings(
  tl: gsap.core.Timeline,
  root: HTMLElement,
  position: number | string,
): void {
  const drawEls = Array.from(root.querySelectorAll<SVGGeometryElement>('[data-anim-draw]'));
  if (drawEls.length === 0) return;

  const rings = drawEls.filter((el) => el.dataset.animDraw === 'ring');
  const mapLines = drawEls.filter((el) => el.dataset.animDraw !== 'ring');

  if (rings.length > 0) {
    rings.forEach((ring, idx) => {
      const targetPct = Number(ring.dataset.ringPct || '80');
      gsap.set(ring, { drawSVG: '0%' });
      tl.to(
        ring,
        {
          drawSVG: `0% ${targetPct}%`,
          duration: 1.75,
          ease: EASE_EDITORIAL,
        },
        typeof position === 'number' ? position + idx * 0.28 : `<${idx * 0.24}`,
      );
    });
  }

  if (mapLines.length > 0) {
    gsap.set(mapLines, { drawSVG: '0%' });
    tl.to(
      mapLines,
      {
        drawSVG: '100%',
        duration: 1.55,
        stagger: 0.08,
        ease: 'power2.inOut',
      },
      position,
    );
  }
}

export function animateBarsAndGantt(
  tl: gsap.core.Timeline,
  root: HTMLElement,
  position: number | string,
): void {
  const barXEls = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-bar-x]'));
  const barYEls = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-bar-y]'));
  const doughnutEl = root.querySelector<SVGElement>('[data-anim-doughnut]');

  if (barXEls.length > 0) {
    gsap.set(barXEls, { scaleX: 0, transformOrigin: 'left center', force3D: true });
    tl.to(
      barXEls,
      {
        scaleX: 1,
        duration: 0.92,
        stagger: 0.15,
        ease: EASE_EDITORIAL,
        force3D: true,
      },
      position,
    );
  }

  if (barYEls.length > 0) {
    gsap.set(barYEls, { scaleY: 0, transformOrigin: 'bottom center', force3D: true });
    tl.to(
      barYEls,
      {
        scaleY: 1,
        duration: 1.25,
        stagger: 0.34,
        ease: EASE_EDITORIAL,
        force3D: true,
      },
      position,
    );
  }

  if (doughnutEl) {
    gsap.set(doughnutEl, { rotation: -145, scale: 0.86, opacity: 0, force3D: true });
    tl.to(
      doughnutEl,
      {
        rotation: -90,
        scale: 1,
        opacity: 1,
        duration: 1.4,
        ease: EASE_EDITORIAL,
        force3D: true,
      },
      position,
    );
  }
}

export function animateRowsAndSteps(
  tl: gsap.core.Timeline,
  root: HTMLElement,
  position: number | string,
): void {
  const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-row]'));
  const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-step]'));

  if (rows.length > 0) {
    gsap.set(rows, { opacity: 0, y: 18, x: -12, force3D: true });
    tl.to(
      rows,
      {
        opacity: 1,
        y: 0,
        x: 0,
        duration: 0.72,
        stagger: 0.14,
        ease: EASE_EDITORIAL,
        force3D: true,
      },
      position,
    );
  }

  if (steps.length > 0) {
    gsap.set(steps, { opacity: 0, y: 22, scale: 0.9, force3D: true });
    tl.to(
      steps,
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.72,
        stagger: 0.18,
        ease: EASE_POP,
        force3D: true,
      },
      position,
    );
  }
}

export function setupAmbientAndHover(root: HTMLElement): () => void {
  if (prefersReducedMotion()) {
    return () => {};
  }

  const ambientTweens: gsap.core.Tween[] = [];

  // Continuous slow rotor rotation centered strictly on SVG (0,0) inside hub-translated <g>
  const rotors = Array.from(root.querySelectorAll<SVGGElement>('[data-anim-rotor]'));
  rotors.forEach((rotor, idx) => {
    const tween = gsap.to(rotor, {
      rotation: 360,
      svgOrigin: '0 0',
      duration: 9 + idx * 1.4,
      repeat: -1,
      ease: 'none',
      force3D: true,
    });
    ambientTweens.push(tween);
  });

  // Gentle radar pulse
  const pulses = Array.from(root.querySelectorAll<SVGElement>('[data-anim-pulse]'));
  pulses.forEach((pulse) => {
    const tween = gsap.fromTo(
      pulse,
      { scale: 0.85, opacity: 0.58, svgOrigin: '0 0' },
      {
        scale: 1.25,
        opacity: 0.12,
        svgOrigin: '0 0',
        duration: 3.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      },
    );
    ambientTweens.push(tween);
  });

  // Discreet floating motion on decorative badges/icons
  const floaters = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-float]'));
  floaters.forEach((el, idx) => {
    const tween = gsap.to(el, {
      y: idx % 2 === 0 ? -4 : 4,
      duration: 3.2 + (idx % 3) * 0.45,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
      force3D: true,
    });
    ambientTweens.push(tween);
  });

  // Hover lift + scale 1.03 + border glow on interactive cards
  const hoverEls = Array.from(root.querySelectorAll<HTMLElement>('[data-anim-hover]'));
  const cleanups: Array<() => void> = [];

  hoverEls.forEach((el) => {
    const onEnter = () => {
      gsap.to(el, {
        y: -4,
        scale: 1.03,
        boxShadow: '0 14px 30px -10px rgba(0, 194, 203, 0.32)',
        duration: 0.25,
        ease: 'power2.out',
        force3D: true,
      });
    };
    const onLeave = () => {
      gsap.to(el, {
        y: 0,
        scale: 1,
        boxShadow: '0 0 0 0 rgba(0, 194, 203, 0)',
        duration: 0.28,
        ease: 'power2.out',
        force3D: true,
      });
    };
    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('mouseleave', onLeave);
    cleanups.push(() => {
      el.removeEventListener('mouseenter', onEnter);
      el.removeEventListener('mouseleave', onLeave);
    });
  });

  return () => {
    ambientTweens.forEach((t) => t.kill());
    cleanups.forEach((fn) => fn());
  };
}

/* ============================================================================
 * Main slide entrance orchestrator
 * ============================================================================ */

export function animateSlideEntrance(
  slideRoot: HTMLElement,
  slideId: number,
  direction: number,
): () => void {
  const splitsToRevert: SplitText[] = [];
  let cleanupAmbient: (() => void) | null = null;

  if (prefersReducedMotion()) {
    gsap.fromTo(
      slideRoot,
      { opacity: 0 },
      { opacity: 1, duration: 0.2, ease: 'power1.out' },
    );
    return () => {};
  }

  const choreography = getSlideChoreography(slideId);
  // Brief delay so elements begin revealing cleanly just as the transition curtain opens
  const tl = gsap.timeline({ delay: 0.18 });

  // Logical reading order: background/media -> eyebrow & title -> texts -> cards/icons/SVG -> bars/rows/counters
  animateImages(tl, slideRoot, direction, 0);
  animateTextsAndBullets(tl, slideRoot, 0.14);
  animateTitles(tl, slideRoot, slideId, 0.24, splitsToRevert);

  if (choreography === 'timeline-rows') {
    animateRowsAndSteps(tl, slideRoot, 0.78);
    animateCardsAndIcons(tl, slideRoot, choreography, direction, 0.86);
    animateSvgDrawings(tl, slideRoot, 0.96);
    animateCounters(tl, slideRoot, 0.96);
    animateBarsAndGantt(tl, slideRoot, 1.1);
  } else {
    animateCardsAndIcons(tl, slideRoot, choreography, direction, 0.68);
    animateSvgDrawings(tl, slideRoot, 0.86);
    animateCounters(tl, slideRoot, 0.92);
    animateRowsAndSteps(tl, slideRoot, 1.12);
    animateBarsAndGantt(tl, slideRoot, 1.08);
  }

  cleanupAmbient = setupAmbientAndHover(slideRoot);

  return () => {
    tl.kill();
    cleanupAmbient?.();
    splitsToRevert.forEach((s) => {
      try {
        s.revert();
      } catch {
        // Ignore if already reverted
      }
    });
  };
}
