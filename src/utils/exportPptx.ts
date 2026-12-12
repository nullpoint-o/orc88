import PptxGenJS from 'pptxgenjs';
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

const COLORS = {
  bg: '0B1F3A',
  bgDark: '071529',
  card: '112B4F',
  cardAlt: '153560',
  border: '21497A',
  teal: '00C2CB',
  lime: '9BE564',
  orange: 'F2A541',
  coral: 'FF6B6B',
  white: 'F4F7FB',
  muted: 'A9BCD4',
  grid: '1E3E68',
} as const;

const FONT = 'Calibri';

export type ImageResolver = (assetUrl: string) => Promise<string | null>;

function hexClean(hex: string): string {
  return hex.replace('#', '').toUpperCase();
}

export async function browserImageToDataUrl(assetUrl: string): Promise<string | null> {
  if (typeof fetch === 'undefined' || typeof FileReader === 'undefined') {
    return null;
  }
  try {
    const resolvedUrl =
      typeof document !== 'undefined' && document.baseURI
        ? new URL(assetUrl, document.baseURI).toString()
        : assetUrl;
    const res = await fetch(resolvedUrl);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(typeof reader.result === 'string' ? reader.result : null);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function browserCylMapToDataUrl(): Promise<string | null> {
  if (typeof document === 'undefined' || typeof Image === 'undefined' || typeof URL === 'undefined') {
    return null;
  }
  try {
    const provFills = CYL_PROVINCE_POLYGONS.map(
      (prov, idx) =>
        `<path d="${prov.d}" fill="${prov.highlight ? '#9BE564' : idx % 2 === 0 ? '#164270' : '#0E2C52'}" fill-opacity="${prov.highlight ? '0.12' : '0.42'}" />`,
    ).join('');

    const reliefPaths = CYL_RELIEF_PATCHES.map(
      (d) => `<path d="${d}" fill="#081A33" fill-opacity="0.46" />`,
    ).join('');

    const provPaths = CYL_PROVINCE_LINES.map(
      (d) =>
        `<path d="${d}" fill="none" stroke="#4E94D4" stroke-opacity="0.62" stroke-width="0.95" stroke-dasharray="2.2 2.2" stroke-linecap="round" />`,
    ).join('');

    const windSvg = CYL_WIND_CLUSTERS.map(
      (wc) =>
        `<circle cx="${wc.x}" cy="${wc.y}" r="${wc.radius}" fill="${wc.color}" fill-opacity="0.10" stroke="${wc.color}" stroke-opacity="0.30" stroke-width="0.8" stroke-dasharray="2 2" /><g transform="translate(${wc.x}, ${wc.y})" opacity="0.9"><line x1="0" y1="0" x2="0" y2="7.5" stroke="${wc.color}" stroke-width="1.2" /><line x1="0" y1="0" x2="0" y2="-5.2" stroke="#F4F7FB" stroke-width="1" /><line x1="0" y1="0" x2="4.5" y2="2.6" stroke="#F4F7FB" stroke-width="1" /><line x1="0" y1="0" x2="-4.5" y2="2.6" stroke="#F4F7FB" stroke-width="1" /></g>`,
    ).join('');

    const nodesSvg = SECTOR_NODES.map((n) => {
      const side = n.labelSide ?? 'right';
      const tx = side === 'left' ? n.x - 7.5 : side === 'right' ? n.x + 7.5 : n.x;
      const ty = side === 'top' ? n.y - 7.5 : side === 'bottom' ? n.y + (n.highlight ? 15.5 : 12) : n.y + 3;
      const anchor = side === 'left' ? 'end' : side === 'right' ? 'start' : 'middle';
      return `<circle cx="${n.x}" cy="${n.y}" r="${n.highlight ? 4.8 : 3.5}" fill="${n.color}" stroke="#F4F7FB" stroke-width="1.25" /><text x="${tx}" y="${ty}" text-anchor="${anchor}" fill="${n.highlight ? '#9BE564' : '#F4F7FB'}" stroke="#08172C" stroke-width="2.8" paint-order="stroke" font-family="Calibri, Arial, sans-serif" font-size="${n.highlight ? '9.5' : '8.5'}" font-weight="${n.highlight ? '700' : '600'}">${n.name}</text>`;
    }).join('');

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="520" viewBox="0 0 320 260"><defs><linearGradient id="cylFill" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#143D66"/><stop offset="55%" stop-color="#102F54"/><stop offset="100%" stop-color="#0C2342"/></linearGradient><clipPath id="cylClip"><polygon points="${CYL_BORDER_POINTS}"/></clipPath></defs><polygon points="${CYL_BORDER_POINTS}" fill="none" stroke="#00C2CB" stroke-opacity="0.22" stroke-width="6.5" stroke-linejoin="round"/><polygon points="${CYL_BORDER_POINTS}" fill="url(#cylFill)"/><g clip-path="url(#cylClip)">${provFills}${reliefPaths}<path d="${CYL_RIVER_DUERO}" fill="none" stroke="#1D6BB0" stroke-width="3.2" stroke-opacity="0.28" stroke-linecap="round"/><path d="${CYL_RIVER_DUERO}" fill="none" stroke="#3991DB" stroke-width="1.45" stroke-opacity="0.82" stroke-linecap="round"/><text x="189" y="126.5" fill="#6CB7F0" fill-opacity="0.78" font-family="Calibri, Arial, sans-serif" font-size="5.8" font-style="italic" font-weight="600">Río Duero</text></g>${provPaths}<polygon points="${CYL_BORDER_POINTS}" fill="none" stroke="#00C2CB" stroke-width="2.0" stroke-linejoin="round"/><polygon points="${CYL_TREVINO_POINTS}" fill="#123862" stroke="#00C2CB" stroke-width="1.35" stroke-linejoin="round"/>${windSvg}<circle cx="90" cy="141.1" r="20" fill="none" stroke="#9BE564" stroke-width="0.9" stroke-opacity="0.34" stroke-dasharray="3 3"/><circle cx="90" cy="141.1" r="10.5" fill="none" stroke="#9BE564" stroke-width="1.2" stroke-opacity="0.70"/>${nodesSvg}</svg>`;

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = url;
      });
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 520;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0, 640, 520);
      return canvas.toDataURL('image/png');
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return null;
  }
}

function addCard(
  pres: PptxGenJS,
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  w: number,
  h: number,
  opts?: {
    fill?: string;
    border?: string;
    topBar?: string;
    transparency?: number;
    rectRadius?: number;
  },
): void {
  slide.addShape(pres.ShapeType.roundRect, {
    x,
    y,
    w,
    h,
    rectRadius: opts?.rectRadius ?? 0.08,
    fill: { color: opts?.fill ?? COLORS.card, transparency: opts?.transparency ?? 0 },
    line: opts?.border ? { color: opts.border, pt: 1 } : { color: opts?.fill ?? COLORS.card, pt: 0 },
  });

  if (opts?.topBar) {
    slide.addShape(pres.ShapeType.roundRect, {
      x: x + 0.14,
      y: y + 0.08,
      w: Math.max(0.2, w - 0.28),
      h: 0.045,
      rectRadius: 0.5,
      fill: { color: opts.topBar },
      line: { color: opts.topBar, pt: 0 },
    });
  }
}

function addIconBadge(
  pres: PptxGenJS,
  slide: PptxGenJS.Slide,
  x: number,
  y: number,
  size: number,
  symbol: string,
  accentHex: string,
): void {
  const accent = hexClean(accentHex);
  slide.addShape(pres.ShapeType.ellipse, {
    x,
    y,
    w: size,
    h: size,
    fill: { color: COLORS.bgDark },
    line: { color: accent, pt: 1.5 },
  });
  slide.addText(symbol, {
    x,
    y,
    w: size,
    h: size,
    fontFace: FONT,
    fontSize: Math.max(10, Math.round(size * 24)),
    bold: true,
    color: accent,
    align: 'center',
    valign: 'middle',
    margin: 0,
  });
}

function addSlideChrome(
  pres: PptxGenJS,
  slide: PptxGenJS.Slide,
  slideNumber: number,
  eyebrow: string,
  title: string,
  speakerNotes: string,
): void {
  slide.background = { color: COLORS.bg };
  slide.addNotes(speakerNotes);

  // Subtle decorative translucent circles
  slide.addShape(pres.ShapeType.ellipse, {
    x: 11.1,
    y: -1.1,
    w: 3.3,
    h: 3.3,
    fill: { color: COLORS.teal, transparency: 93 },
    line: { color: COLORS.teal, pt: 0 },
  });
  slide.addShape(pres.ShapeType.ellipse, {
    x: -1.0,
    y: 5.5,
    w: 2.6,
    h: 2.6,
    fill: { color: COLORS.lime, transparency: 94 },
    line: { color: COLORS.lime, pt: 0 },
  });

  // Header
  slide.addText(eyebrow.toUpperCase(), {
    x: 0.55,
    y: 0.30,
    w: 11.2,
    h: 0.25,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: COLORS.teal,
    margin: 0,
  });

  slide.addText(title, {
    x: 0.55,
    y: 0.54,
    w: 12.1,
    h: 0.48,
    fontFace: FONT,
    fontSize: 23,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });

  slide.addShape(pres.ShapeType.roundRect, {
    x: 0.55,
    y: 1.10,
    w: 1.45,
    h: 0.045,
    rectRadius: 0.5,
    fill: { color: COLORS.teal },
    line: { color: COLORS.teal, pt: 0 },
  });
  slide.addShape(pres.ShapeType.roundRect, {
    x: 2.08,
    y: 1.10,
    w: 0.45,
    h: 0.045,
    rectRadius: 0.5,
    fill: { color: COLORS.lime },
    line: { color: COLORS.lime, pt: 0 },
  });

  // Footer
  slide.addShape(pres.ShapeType.rect, {
    x: 0.55,
    y: 7.04,
    w: 12.23,
    h: 0.015,
    fill: { color: COLORS.border },
    line: { color: COLORS.border, pt: 0 },
  });
  slide.addText('Ventara', {
    x: 0.55,
    y: 7.09,
    w: 9.2,
    h: 0.26,
    fontFace: FONT,
    fontSize: 9,
    color: COLORS.muted,
    margin: 0,
  });
  slide.addText(`${String(slideNumber).padStart(2, '0')} / 12`, {
    x: 11.4,
    y: 7.09,
    w: 1.38,
    h: 0.26,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: COLORS.teal,
    align: 'right',
    margin: 0,
  });
}

function drawVectorTurbine(pres: PptxGenJS, slide: PptxGenJS.Slide, cx: number, baseY: number, height: number, color: string): void {
  const towerW = height * 0.11;
  slide.addShape(pres.ShapeType.trapezoid, {
    x: cx - towerW / 2,
    y: baseY - height,
    w: towerW,
    h: height,
    fill: { color },
    line: { color, pt: 0 },
  });
  const hubR = height * 0.11;
  const topY = baseY - height;
  const bladeH = height * 0.46;
  const bladeW = height * 0.07;

  for (const angle of [0, 120, 240]) {
    const rad = ((angle - 90) * Math.PI) / 180;
    const mx = cx + Math.cos(rad) * (bladeH * 0.5);
    const my = topY + Math.sin(rad) * (bladeH * 0.5);
    slide.addShape(pres.ShapeType.triangle, {
      x: mx - bladeW / 2,
      y: my - bladeH / 2,
      w: bladeW,
      h: bladeH,
      rotate: angle,
      fill: { color: COLORS.white },
      line: { color: COLORS.white, pt: 0 },
    });
  }

  slide.addShape(pres.ShapeType.ellipse, {
    x: cx - hubR / 2,
    y: topY - hubR / 2,
    w: hubR,
    h: hubR,
    fill: { color: COLORS.white },
    line: { color: COLORS.white, pt: 0 },
  });
}

export async function buildPresentationPptx(
  imageResolver: ImageResolver = browserImageToDataUrl,
): Promise<PptxGenJS> {
  const pres = new PptxGenJS();
  pres.layout = 'LAYOUT_WIDE';
  pres.author = 'Ventara · FP Zamora';
  pres.company = 'Ventara';
  pres.subject = 'Business Model Canvas aplicado al Sector Energético en Castilla y León';
  pres.title = 'Ventara — Mantenimiento Predictivo Eólico';

  const [imgPortada, imgTecnico, imgDron, imgCierre, imgLogo, imgEmblema, imgCylMap] = await Promise.all([
    imageResolver(IMAGES.portada),
    imageResolver(IMAGES.tecnico),
    imageResolver(IMAGES.dron),
    imageResolver(IMAGES.cierre),
    imageResolver(IMAGES.logo),
    imageResolver(IMAGES.emblema),
    browserCylMapToDataUrl(),
  ]);

  // ---------------------------------------------------------------------------
  // SLIDE 1: PORTADA
  // ---------------------------------------------------------------------------
  const s1 = pres.addSlide();
  s1.background = { color: COLORS.bgDark };
  s1.addNotes(SLIDES_META[0].speakerNotes);
  if (imgPortada) {
    s1.addImage({ data: imgPortada, x: 0, y: 0, w: 13.333, h: 7.5 });
  }
  s1.addShape(pres.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 7.8,
    h: 7.5,
    fill: { color: COLORS.bgDark, transparency: 14 },
    line: { color: COLORS.bgDark, pt: 0 },
  });
  s1.addShape(pres.ShapeType.rect, {
    x: 7.8,
    y: 0,
    w: 5.533,
    h: 7.5,
    fill: { color: COLORS.bgDark, transparency: 42 },
    line: { color: COLORS.bgDark, pt: 0 },
  });

  // Left Editorial Column
  s1.addShape(pres.ShapeType.rect, {
    x: 0.72,
    y: 1.02,
    w: 0.45,
    h: 0.03,
    fill: { color: COLORS.teal },
    line: { color: COLORS.teal, pt: 0 },
  });
  s1.addText('SECTOR ENERGÉTICO', {
    x: 1.30,
    y: 0.88,
    w: 6.2,
    h: 0.30,
    fontFace: FONT,
    fontSize: 10,
    bold: true,
    color: COLORS.teal,
    valign: 'middle',
    margin: 0,
  });

  s1.addText('Ventara', {
    x: 0.70,
    y: 1.44,
    w: 7.4,
    h: 1.10,
    fontFace: FONT,
    fontSize: 52,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });

  s1.addText('Mantenimiento predictivo para parques eólicos en Castilla y León', {
    x: 0.72,
    y: 2.66,
    w: 6.8,
    h: 0.85,
    fontFace: FONT,
    fontSize: 21,
    color: COLORS.white,
    margin: 0,
  });

  s1.addShape(pres.ShapeType.roundRect, {
    x: 0.74,
    y: 3.74,
    w: 2.1,
    h: 0.045,
    rectRadius: 0.5,
    fill: { color: COLORS.lime },
    line: { color: COLORS.lime, pt: 0 },
  });

  const pillarsCover = [
    { title: 'Drones RGB', sub: 'Inspección óptica de alta resolución', x: 0.74, color: COLORS.teal },
    { title: 'Termografía IR', sub: 'Detección interna sin contacto', x: 2.94, color: COLORS.orange },
    { title: 'Visión Artificial', sub: 'Diagnóstico georreferenciado', x: 5.14, color: COLORS.lime },
  ];
  for (const p of pillarsCover) {
    s1.addShape(pres.ShapeType.rect, {
      x: p.x,
      y: 4.24,
      w: 1.98,
      h: 0.035,
      fill: { color: p.color },
      line: { color: p.color, pt: 0 },
    });
    s1.addText(p.title, {
      x: p.x,
      y: 4.38,
      w: 1.98,
      h: 0.30,
      fontFace: FONT,
      fontSize: 12,
      bold: true,
      color: COLORS.white,
      margin: 0,
    });
    s1.addText(p.sub, {
      x: p.x,
      y: 4.68,
      w: 1.98,
      h: 0.48,
      fontFace: FONT,
      fontSize: 9.5,
      color: COLORS.muted,
      margin: 0,
    });
  }


  // Right Brand Focal Showcase
  addCard(pres, s1, 8.38, 0.76, 4.28, 6.08, {
    fill: COLORS.bgDark,
    border: COLORS.border,
    transparency: 16,
    rectRadius: 0.16,
  });
  s1.addText('INSPECCIÓN INTELIGENTE', {
    x: 8.70,
    y: 1.04,
    w: 2.2,
    h: 0.24,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: COLORS.muted,
    margin: 0,
  });
  s1.addText('CyL · 9 provincias', {
    x: 10.72,
    y: 1.04,
    w: 1.62,
    h: 0.24,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: COLORS.teal,
    align: 'right',
    margin: 0,
  });

  s1.addShape(pres.ShapeType.ellipse, {
    x: 9.14,
    y: 1.72,
    w: 2.76,
    h: 2.76,
    fill: { color: COLORS.white, transparency: 5 },
    line: { color: COLORS.teal, pt: 1.5 },
  });
  if (imgLogo) {
    s1.addImage({ data: imgLogo, x: 9.26, y: 2.68, w: 2.52, h: 0.84 });
  }

  s1.addShape(pres.ShapeType.rect, {
    x: 8.72,
    y: 5.50,
    w: 3.60,
    h: 0.015,
    fill: { color: COLORS.border },
    line: { color: COLORS.border, pt: 0 },
  });
  const coverMetrics = [
    { val: '< 45 min', lbl: 'Parada / unidad', x: 8.70, color: COLORS.teal },
    { val: '0', lbl: 'Trabajo en altura', x: 9.92, color: COLORS.lime },
    { val: '< 48 h', lbl: 'Cobertura CyL', x: 11.14, color: COLORS.orange },
  ];
  for (const m of coverMetrics) {
    s1.addText(m.val, {
      x: m.x,
      y: 5.72,
      w: 1.18,
      h: 0.34,
      fontFace: FONT,
      fontSize: 13.5,
      bold: true,
      color: m.color,
      align: 'center',
      margin: 0,
    });
    s1.addText(m.lbl, {
      x: m.x,
      y: 6.08,
      w: 1.18,
      h: 0.28,
      fontFace: FONT,
      fontSize: 8.5,
      color: COLORS.muted,
      align: 'center',
      margin: 0,
    });
  }

  // ---------------------------------------------------------------------------
  // SLIDE 2: CONTEXTO DEL SECTOR
  // ---------------------------------------------------------------------------
  const s2 = pres.addSlide();
  addSlideChrome(pres, s2, 2, SLIDES_META[1].eyebrow, SLIDES_META[1].title, SLIDES_META[1].speakerNotes);

  SECTOR_KPIS.forEach((kpi, i) => {
    const kx = 0.55 + i * 2.78;
    const colHex = hexClean(kpi.color);
    addCard(pres, s2, kx, 1.42, 2.58, 3.45, { border: COLORS.border, topBar: colHex });
    s2.addShape(pres.ShapeType.donut, {
      x: kx + 0.44,
      y: 1.66,
      w: 1.70,
      h: 1.70,
      fill: { color: colHex },
      line: { color: COLORS.bgDark, pt: 1.5 },
    });
    s2.addText(kpi.value, {
      x: kx + 0.14,
      y: 2.15,
      w: 2.30,
      h: 0.70,
      fontFace: FONT,
      fontSize: kpi.value.length > 6 ? 19 : 26,
      bold: true,
      color: COLORS.white,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
    s2.addText(kpi.label, {
      x: kx + 0.14,
      y: 3.55,
      w: 2.30,
      h: 0.34,
      fontFace: FONT,
      fontSize: 13.5,
      bold: true,
      color: colHex,
      align: 'center',
      margin: 0,
    });
    s2.addText(kpi.detail, {
      x: kx + 0.14,
      y: 3.92,
      w: 2.30,
      h: 0.70,
      fontFace: FONT,
      fontSize: 11,
      color: COLORS.muted,
      align: 'center',
      margin: 0,
    });
  });

  addCard(pres, s2, 0.55, 5.08, 8.14, 1.72, { fill: COLORS.cardAlt, border: COLORS.teal });
  addIconBadge(pres, s2, 0.78, 5.50, 0.82, '⚡', COLORS.teal);
  s2.addText('Desafío operativo: fatiga estructural acumulada', {
    x: 1.82,
    y: 5.28,
    w: 6.55,
    h: 0.38,
    fontFace: FONT,
    fontSize: 16,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });
  s2.addText(
    'La antigüedad eleva microgrietas, erosión en el borde de ataque y delaminaciones; exige inspecciones más precisas o planificar repotenciación.',
    {
      x: 1.82,
      y: 5.72,
      w: 6.55,
      h: 0.88,
      fontFace: FONT,
      fontSize: 12.5,
      color: COLORS.muted,
      margin: 0,
    },
  );

  addCard(pres, s2, 8.92, 1.42, 3.86, 5.38, { border: COLORS.border, topBar: COLORS.lime });
  s2.addText('MAPA EÓLICO · CASTILLA Y LEÓN', {
    x: 9.15,
    y: 1.62,
    w: 3.40,
    h: 0.30,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: COLORS.lime,
    margin: 0,
  });

  // Castilla y Leon detailed outline + 9 province markers + wind clusters
  addCard(pres, s2, 9.14, 1.98, 3.42, 3.22, { fill: '08172C', border: COLORS.teal, rectRadius: 0.14 });
  if (imgCylMap) {
    s2.addImage({ data: imgCylMap, x: 9.18, y: 2.02, w: 3.34, h: 2.78 });
    s2.addText('● Base Zamora     ● Nodos CyL     ● Polos eólicos', {
      x: 9.20,
      y: 4.86,
      w: 3.30,
      h: 0.24,
      fontFace: FONT,
      fontSize: 8.5,
      color: COLORS.muted,
      align: 'center',
      margin: 0,
    });
  } else {
    for (const node of SECTOR_NODES) {
      const nx = 9.14 + (node.x / 320) * 3.42;
      const ny = 1.98 + (node.y / 260) * 3.12;
      const colHex = hexClean(node.color);
      s2.addShape(pres.ShapeType.ellipse, {
        x: nx - 0.07,
        y: ny - 0.07,
        w: 0.14,
        h: 0.14,
        fill: { color: colHex },
        line: { color: COLORS.white, pt: 1 },
      });
      const labelOffset = node.labelSide === 'left' ? -0.58 : 0.10;
      s2.addText(node.name, {
        x: nx + labelOffset,
        y: ny - 0.12,
        w: 0.88,
        h: 0.22,
        fontFace: FONT,
        fontSize: 8.5,
        bold: Boolean('highlight' in node && node.highlight),
        color: COLORS.white,
        margin: 0,
      });
    }
  }
  drawVectorTurbine(pres, s2, 9.75, 6.56, 1.00, COLORS.teal);
  drawVectorTurbine(pres, s2, 10.62, 6.58, 0.78, COLORS.lime);
  s2.addText('Cobertura ágil (< 48 h) en las 9 provincias y corredores eólicos.', {
    x: 11.12,
    y: 5.52,
    w: 1.52,
    h: 1.15,
    fontFace: FONT,
    fontSize: 10,
    color: COLORS.muted,
    margin: 0,
  });

  // ---------------------------------------------------------------------------
  // SLIDE 3: EL PROBLEMA
  // ---------------------------------------------------------------------------
  const s3 = pres.addSlide();
  addSlideChrome(pres, s3, 3, SLIDES_META[2].eyebrow, SLIDES_META[2].title, SLIDES_META[2].speakerNotes);

  // Left Visual Evidence Panel
  addCard(pres, s3, 0.55, 1.42, 4.86, 5.28, { fill: COLORS.bgDark, border: COLORS.coral, rectRadius: 0.14 });
  if (imgTecnico) {
    s3.addImage({ data: imgTecnico, x: 0.59, y: 1.46, w: 4.78, h: 5.20, rounding: true });
  }
  s3.addShape(pres.ShapeType.rect, {
    x: 0.57,
    y: 4.58,
    w: 4.82,
    h: 2.10,
    fill: { color: COLORS.bgDark, transparency: 14 },
    line: { color: COLORS.bgDark, pt: 0 },
  });
  s3.addShape(pres.ShapeType.roundRect, {
    x: 0.80,
    y: 4.78,
    w: 0.70,
    h: 0.045,
    rectRadius: 0.5,
    fill: { color: COLORS.coral },
    line: { color: COLORS.coral, pt: 0 },
  });
  s3.addText('INSPECCIÓN POR DESCUELGUE VERTICAL', {
    x: 0.80,
    y: 4.92,
    w: 4.36,
    h: 0.24,
    fontFace: FONT,
    fontSize: 9.5,
    bold: true,
    color: COLORS.coral,
    margin: 0,
  });
  s3.addText('> 80–100 m  de altura suspendida', {
    x: 0.80,
    y: 5.20,
    w: 4.36,
    h: 0.42,
    fontFace: FONT,
    fontSize: 19,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });
  s3.addText('Exposición directa con cuerdas y aerogenerador detenido durante horas o días completos sin producir energía.', {
    x: 0.80,
    y: 5.72,
    w: 4.36,
    h: 0.72,
    fontFace: FONT,
    fontSize: 11,
    color: COLORS.white,
    margin: 0,
  });

  // Right Top Bottleneck Strip
  addCard(pres, s3, 5.66, 1.42, 7.12, 0.90, { fill: '08172C', border: COLORS.border, rectRadius: 0.1 });
  const bottleneckCols = [
    { label: 'Parada por turbina', value: 'Horas o días', color: COLORS.orange, x: 5.88 },
    { label: 'Cota de trabajo', value: '> 80–100 m', color: COLORS.coral, x: 8.26 },
    { label: 'Enfoque habitual', value: 'Reactivo', color: COLORS.teal, x: 10.64 },
  ];
  bottleneckCols.forEach((b, i) => {
    if (i > 0) {
      s3.addShape(pres.ShapeType.rect, {
        x: b.x - 0.18,
        y: 1.56,
        w: 0.012,
        h: 0.62,
        fill: { color: COLORS.border },
        line: { color: COLORS.border, pt: 0 },
      });
    }
    s3.addText(b.label, {
      x: b.x,
      y: 1.54,
      w: 2.05,
      h: 0.24,
      fontFace: FONT,
      fontSize: 9.5,
      color: COLORS.muted,
      margin: 0,
    });
    s3.addText(b.value, {
      x: b.x,
      y: 1.80,
      w: 2.05,
      h: 0.36,
      fontFace: FONT,
      fontSize: 14.5,
      bold: true,
      color: b.color,
      margin: 0,
    });
  });

  // 4 Diagnostic Rows
  const probIcons = ['⏱', '▲', '€', '⚡'];
  PROBLEMS.forEach((p, idx) => {
    const ry = 2.50 + idx * 1.07;
    const acc = hexClean(p.accent);
    addCard(pres, s3, 5.66, ry, 7.12, 0.94, { border: COLORS.border, rectRadius: 0.1 });
    addIconBadge(pres, s3, 5.86, ry + 0.21, 0.52, probIcons[idx], acc);
    s3.addText(`${String(idx + 1).padStart(2, '0')} · ${p.kicker}`, {
      x: 6.54,
      y: ry + 0.10,
      w: 4.30,
      h: 0.20,
      fontFace: FONT,
      fontSize: 9,
      bold: true,
      color: acc,
      margin: 0,
    });
    s3.addText(p.title, {
      x: 6.54,
      y: ry + 0.30,
      w: 4.50,
      h: 0.28,
      fontFace: FONT,
      fontSize: 13.5,
      bold: true,
      color: COLORS.white,
      margin: 0,
    });
    s3.addText(p.desc, {
      x: 6.54,
      y: ry + 0.59,
      w: 4.65,
      h: 0.26,
      fontFace: FONT,
      fontSize: 10.5,
      color: COLORS.muted,
      margin: 0,
    });
    s3.addText(p.metric, {
      x: 11.24,
      y: ry + 0.22,
      w: 1.32,
      h: 0.24,
      fontFace: FONT,
      fontSize: 10.5,
      bold: true,
      color: acc,
      align: 'right',
      margin: 0,
    });
    s3.addShape(pres.ShapeType.roundRect, {
      x: 11.34,
      y: ry + 0.54,
      w: 1.22,
      h: 0.08,
      rectRadius: 0.5,
      fill: { color: '08172C' },
      line: { color: '08172C', pt: 0 },
    });
    s3.addShape(pres.ShapeType.roundRect, {
      x: 11.34,
      y: ry + 0.54,
      w: (1.22 * p.severityPct) / 100,
      h: 0.08,
      rectRadius: 0.5,
      fill: { color: acc },
      line: { color: acc, pt: 0 },
    });
  });

  // ---------------------------------------------------------------------------
  // SLIDE 4: LA SOLUCIÓN
  // ---------------------------------------------------------------------------
  const s4 = pres.addSlide();
  addSlideChrome(pres, s4, 4, SLIDES_META[3].eyebrow, SLIDES_META[3].title, SLIDES_META[3].speakerNotes);

  addCard(pres, s4, 0.55, 1.42, 7.05, 3.16, { border: COLORS.teal, topBar: COLORS.teal });
  s4.addText('Inspección multimodal sin contacto', {
    x: 0.78,
    y: 1.62,
    w: 6.50,
    h: 0.34,
    fontFace: FONT,
    fontSize: 16,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });

  const solIcons = ['✦', '◉', '◈'];
  SOLUTION_PILLARS.forEach((pil, i) => {
    const ry = 2.12 + i * 0.80;
    const acc = hexClean(pil.accent);
    addIconBadge(pres, s4, 0.78, ry, 0.54, solIcons[i], acc);
    s4.addText(pil.title, {
      x: 1.46,
      y: ry - 0.02,
      w: 5.95,
      h: 0.30,
      fontFace: FONT,
      fontSize: 12.5,
      bold: true,
      color: COLORS.white,
      margin: 0,
    });
    s4.addText(pil.desc, {
      x: 1.46,
      y: ry + 0.28,
      w: 5.95,
      h: 0.42,
      fontFace: FONT,
      fontSize: 10.5,
      color: COLORS.muted,
      margin: 0,
    });
  });

  addCard(pres, s4, 7.85, 1.42, 4.93, 3.16, { border: COLORS.border });
  if (imgDron) {
    s4.addImage({ data: imgDron, x: 7.95, y: 1.52, w: 4.73, h: 2.52, rounding: true });
  }
  s4.addText('Dron industrial con carga dual RGB + sensor térmico IR', {
    x: 8.05,
    y: 4.14,
    w: 4.55,
    h: 0.32,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: COLORS.teal,
    align: 'center',
    margin: 0,
  });

  addCard(pres, s4, 0.55, 4.82, 12.23, 2.00, { fill: COLORS.cardAlt, border: COLORS.border });
  s4.addText('FLUJO OPERATIVO COMPLETO', {
    x: 0.78,
    y: 4.94,
    w: 6.50,
    h: 0.28,
    fontFace: FONT,
    fontSize: 10.5,
    bold: true,
    color: COLORS.lime,
    margin: 0,
  });

  FLOW_STEPS.forEach((step, idx) => {
    const bx = 0.76 + idx * (1.72 + 0.29);
    const colHex = hexClean(step.color);
    addCard(pres, s4, bx, 5.32, 1.72, 1.32, { fill: COLORS.bgDark, border: colHex, rectRadius: 0.1 });
    addIconBadge(pres, s4, bx + 0.63, 5.44, 0.46, step.step, colHex);
    s4.addText(step.label, {
      x: bx + 0.08,
      y: 5.98,
      w: 1.56,
      h: 0.54,
      fontFace: FONT,
      fontSize: 10.5,
      bold: true,
      color: COLORS.white,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
    if (idx < FLOW_STEPS.length - 1) {
      s4.addShape(pres.ShapeType.rightArrow, {
        x: bx + 1.76,
        y: 5.86,
        w: 0.21,
        h: 0.22,
        fill: { color: COLORS.teal },
        line: { color: COLORS.teal, pt: 0 },
      });
    }
  });

  // ---------------------------------------------------------------------------
  // SLIDE 5: VENTAJAS CLAVE + GRÁFICO DE BARRAS NATIVO
  // ---------------------------------------------------------------------------
  const s5 = pres.addSlide();
  addSlideChrome(pres, s5, 5, SLIDES_META[4].eyebrow, SLIDES_META[4].title, SLIDES_META[4].speakerNotes);

  // Top 4-KPI Bento Row
  const advIcons = ['⏱', '⚡', '✓', '◈'];
  ADVANTAGES.forEach((adv, i) => {
    const vx = 0.55 + i * 3.105;
    const acc = hexClean(adv.color);
    addCard(pres, s5, vx, 1.42, 2.91, 1.88, { border: COLORS.border, topBar: acc, rectRadius: 0.12 });
    addIconBadge(pres, s5, vx + 2.24, 1.60, 0.44, advIcons[i], acc);
    s5.addText(adv.metric, {
      x: vx + 0.22,
      y: 2.02,
      w: 2.46,
      h: 0.56,
      fontFace: FONT,
      fontSize: 24,
      bold: true,
      color: acc,
      margin: 0,
    });
    s5.addText(adv.label, {
      x: vx + 0.22,
      y: 2.64,
      w: 2.46,
      h: 0.52,
      fontFace: FONT,
      fontSize: 10.5,
      color: COLORS.white,
      margin: 0,
    });
  });

  // Bottom Left: Horizontal Native Bar Chart
  addCard(pres, s5, 0.55, 3.50, 7.05, 3.28, { border: COLORS.teal, topBar: COLORS.teal, rectRadius: 0.12 });
  s5.addText('Tiempo de parada por aerogenerador (horas)', {
    x: 0.80,
    y: 3.68,
    w: 5.50,
    h: 0.34,
    fontFace: FONT,
    fontSize: 14.5,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });

  s5.addChart(
    pres.ChartType.bar,
    [
      {
        name: 'Horas de parada',
        labels: DOWNTIME_COMPARISON.map((d) => d.label),
        values: DOWNTIME_COMPARISON.map((d) => d.hours),
      },
    ],
    {
      x: 0.78,
      y: 4.06,
      w: 6.58,
      h: 2.26,
      barDir: 'bar',
      barGrouping: 'clustered',
      barGapWidthPct: 80,
      chartColors: [COLORS.coral, COLORS.teal],
      showLegend: false,
      showTitle: false,
      showValue: true,
      dataLabelPosition: 'outEnd',
      dataLabelColor: COLORS.white,
      dataLabelFontFace: FONT,
      dataLabelFontSize: 11,
      dataLabelFontBold: true,
      catAxisLabelColor: COLORS.white,
      catAxisLabelFontFace: FONT,
      catAxisLabelFontSize: 10.5,
      catAxisLineColor: COLORS.border,
      valAxisMinVal: 0,
      valAxisMaxVal: 45,
      valAxisMajorUnit: 15,
      valAxisLabelColor: COLORS.muted,
      valAxisLabelFontFace: FONT,
      valAxisLabelFontSize: 9.5,
      valGridLine: { color: COLORS.grid, size: 0.75, style: 'solid' },
      catGridLine: { style: 'none' },
      plotArea: { fill: { color: COLORS.card } },
      chartArea: { fill: { color: COLORS.card } },
    },
  );

  s5.addText('* Valores ilustrativos (24–48 h tradicional vs < 45 min con dron + IA).', {
    x: 0.80,
    y: 6.40,
    w: 6.54,
    h: 0.26,
    fontFace: FONT,
    fontSize: 9,
    color: COLORS.muted,
    margin: 0,
  });

  // Bottom Right: Antes vs. Ventara Shift Matrix
  addCard(pres, s5, 7.84, 3.50, 4.94, 3.28, { fill: '08172C', border: COLORS.border, topBar: COLORS.lime, rectRadius: 0.12 });
  s5.addText('SALTO OPERATIVO', {
    x: 8.10,
    y: 3.68,
    w: 4.40,
    h: 0.22,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: COLORS.lime,
    margin: 0,
  });
  s5.addText('Antes vs. Ventara', {
    x: 8.10,
    y: 3.90,
    w: 4.40,
    h: 0.34,
    fontFace: FONT,
    fontSize: 14.5,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });

  const opShiftsExport = [
    { label: 'Exposición en altura', before: '> 80–100 m', after: '0 m', color: COLORS.lime },
    { label: 'Respuesta en CyL', before: 'Días', after: '< 48 h', color: COLORS.teal },
    { label: 'Entregable técnico', before: 'Partes manuales', after: 'Georreferenciado', color: COLORS.orange },
  ];
  opShiftsExport.forEach((row, idx) => {
    const sy = 4.36 + idx * 0.64;
    if (idx > 0) {
      s5.addShape(pres.ShapeType.rect, {
        x: 8.10,
        y: sy - 0.06,
        w: 4.42,
        h: 0.01,
        fill: { color: COLORS.border },
        line: { color: COLORS.border, pt: 0 },
      });
    }
    s5.addText(row.label, {
      x: 8.10,
      y: sy + 0.02,
      w: 2.35,
      h: 0.24,
      fontFace: FONT,
      fontSize: 10.5,
      bold: true,
      color: COLORS.white,
      margin: 0,
    });
    s5.addText(row.before, {
      x: 8.10,
      y: sy + 0.26,
      w: 2.35,
      h: 0.22,
      fontFace: FONT,
      fontSize: 9.5,
      color: COLORS.muted,
      margin: 0,
    });
    s5.addText(`→  ${row.after}`, {
      x: 10.45,
      y: sy + 0.08,
      w: 2.08,
      h: 0.36,
      fontFace: FONT,
      fontSize: 11.5,
      bold: true,
      color: row.color,
      align: 'right',
      valign: 'middle',
      margin: 0,
    });
  });

  s5.addText('Sin descuelgue con cuerdas, mínima pérdida energética y trazabilidad histórica por turbina.', {
    x: 8.10,
    y: 6.32,
    w: 4.42,
    h: 0.36,
    fontFace: FONT,
    fontSize: 9,
    color: COLORS.muted,
    margin: 0,
  });

  // ---------------------------------------------------------------------------
  // SLIDE 6: BUSINESS MODEL CANVAS (PARTE 1 — 9 BLOQUES COMPLETOS)
  // ---------------------------------------------------------------------------
  const s6 = pres.addSlide();
  addSlideChrome(pres, s6, 6, SLIDES_META[5].eyebrow, SLIDES_META[5].title, SLIDES_META[5].speakerNotes);

  const drawCanvasCard = (
    x: number,
    y: number,
    w: number,
    h: number,
    blockKey: keyof typeof CANVAS_BLOCKS,
    highlighted = false,
  ) => {
    const blk = CANVAS_BLOCKS[blockKey];
    const colHex = hexClean(blk.color);
    addCard(pres, s6, x, y, w, h, {
      fill: highlighted ? COLORS.cardAlt : COLORS.card,
      border: highlighted ? colHex : COLORS.border,
      topBar: colHex,
      rectRadius: 0.05,
    });
    addIconBadge(pres, s6, x + 0.12, y + 0.18, 0.32, String(blk.number), colHex);
    s6.addText(blk.title, {
      x: x + 0.50,
      y: y + 0.17,
      w: w - 0.58,
      h: 0.34,
      fontFace: FONT,
      fontSize: 10.5,
      bold: true,
      color: colHex,
      valign: 'middle',
      margin: 0,
    });
    const textRuns = blk.items.map((item) => ({
      text: `▸ ${item}`,
      options: { breakLine: true, fontFace: FONT, fontSize: 8.5, color: COLORS.white, paraSpaceAfter: 2 },
    }));
    s6.addText(textRuns, {
      x: x + 0.12,
      y: y + 0.56,
      w: w - 0.24,
      h: h - 0.64,
      valign: 'top',
      margin: 0,
    });
  };

  const cw = 2.35;
  const cg = 0.12;
  const yTop = 1.38;
  const hFull = 3.74;
  const hHalf = 1.81;

  drawCanvasCard(0.55, yTop, cw, hFull, 'partners');
  drawCanvasCard(0.55 + (cw + cg), yTop, cw, hHalf, 'activities');
  drawCanvasCard(0.55 + (cw + cg), yTop + hHalf + cg, cw, hHalf, 'resources');
  drawCanvasCard(0.55 + 2 * (cw + cg), yTop, cw, hFull, 'value', true);
  drawCanvasCard(0.55 + 3 * (cw + cg), yTop, cw, hHalf, 'relationships');
  drawCanvasCard(0.55 + 3 * (cw + cg), yTop + hHalf + cg, cw, hHalf, 'channels');
  drawCanvasCard(0.55 + 4 * (cw + cg), yTop, cw, hFull, 'segments');

  const yBot = yTop + hFull + cg;
  const hw = 6.055;
  drawCanvasCard(0.55, yBot, hw, 1.66, 'costs');
  drawCanvasCard(0.55 + hw + cg, yBot, hw, 1.66, 'revenue');

  // ---------------------------------------------------------------------------
  // SLIDE 7: CANVAS PARTE 2 (LADO DERECHO + GRÁFICO DE ANILLO NATIVO)
  // ---------------------------------------------------------------------------
  const s7 = pres.addSlide();
  addSlideChrome(pres, s7, 7, SLIDES_META[6].eyebrow, SLIDES_META[6].title, SLIDES_META[6].speakerNotes);

  const rightKeys: Array<keyof typeof CANVAS_BLOCKS> = ['segments', 'relationships', 'channels', 'revenue'];
  rightKeys.forEach((key, idx) => {
    const blk = CANVAS_BLOCKS[key];
    const colHex = hexClean(blk.color);
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 0.55 + col * 3.92;
    const by = 1.42 + row * 2.74;
    addCard(pres, s7, bx, by, 3.74, 2.54, { border: COLORS.border, topBar: colHex });
    addIconBadge(pres, s7, bx + 0.18, by + 0.22, 0.46, String(blk.number), colHex);
    s7.addText(`${blk.number}. ${blk.title}`, {
      x: bx + 0.72,
      y: by + 0.22,
      w: 2.86,
      h: 0.44,
      fontFace: FONT,
      fontSize: 13,
      bold: true,
      color: COLORS.white,
      valign: 'middle',
      margin: 0,
    });
    s7.addText(
      blk.items.map((item) => ({
        text: `▸ ${item}`,
        options: { breakLine: true, fontFace: FONT, fontSize: 10, color: COLORS.muted, paraSpaceAfter: 4 },
      })),
      { x: bx + 0.18, y: by + 0.80, w: 3.38, h: 1.62, valign: 'top', margin: 0 },
    );
  });

  addCard(pres, s7, 8.45, 1.42, 4.33, 5.28, { border: COLORS.teal, topBar: COLORS.lime });
  s7.addText('Mix de ingresos (ilustrativo)', {
    x: 8.68,
    y: 1.60,
    w: 3.86,
    h: 0.34,
    fontFace: FONT,
    fontSize: 15,
    bold: true,
    color: COLORS.white,
    align: 'center',
    margin: 0,
  });

  s7.addChart(
    pres.ChartType.doughnut,
    [
      {
        name: 'Ingresos',
        labels: REVENUE_MIX.map((r) => r.label),
        values: REVENUE_MIX.map((r) => r.pct),
      },
    ],
    {
      x: 8.62,
      y: 2.00,
      w: 3.98,
      h: 4.12,
      holeSize: 58,
      chartColors: REVENUE_MIX.map((r) => hexClean(r.color)),
      showLegend: true,
      legendPos: 'b',
      legendColor: COLORS.white,
      legendFontFace: FONT,
      legendFontSize: 9.5,
      showPercent: true,
      showValue: false,
      dataLabelColor: COLORS.white,
      dataLabelFontFace: FONT,
      dataLabelFontSize: 10,
      dataLabelFontBold: true,
      plotArea: { fill: { color: COLORS.card } },
      chartArea: { fill: { color: COLORS.card } },
    },
  );

  s7.addText('* Proporción estimada de carácter ilustrativo.', {
    x: 8.65,
    y: 6.26,
    w: 3.92,
    h: 0.30,
    fontFace: FONT,
    fontSize: 9.5,
    color: COLORS.muted,
    align: 'center',
    margin: 0,
  });

  // ---------------------------------------------------------------------------
  // SLIDE 8: CANVAS PARTE 3 (LADO IZQUIERDO: OPERACIONES Y COSTES)
  // ---------------------------------------------------------------------------
  const s8 = pres.addSlide();
  addSlideChrome(pres, s8, 8, SLIDES_META[7].eyebrow, SLIDES_META[7].title, SLIDES_META[7].speakerNotes);

  // Block 6: Recursos Clave (2x2 Visual Resource Grid + Flow Nodes)
  const resBlkExport = CANVAS_BLOCKS.resources;
  const resHex = hexClean(resBlkExport.color);
  addCard(pres, s8, 0.55, 1.42, 4.10, 3.16, { border: COLORS.border, topBar: resHex, rectRadius: 0.12 });
  s8.addText('Bloque 06', {
    x: 3.35,
    y: 1.54,
    w: 1.08,
    h: 0.22,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: resHex,
    align: 'right',
    margin: 0,
  });
  addIconBadge(pres, s8, 0.77, 1.70, 0.44, '◈', resHex);
  s8.addText(resBlkExport.title, {
    x: 1.30,
    y: 1.68,
    w: 2.95,
    h: 0.26,
    fontFace: FONT,
    fontSize: 13.5,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });
  s8.addText('Activos técnicos y equipo', {
    x: 1.30,
    y: 1.94,
    w: 2.95,
    h: 0.20,
    fontFace: FONT,
    fontSize: 9,
    color: COLORS.muted,
    margin: 0,
  });

  const resMetaExport = [
    { tag: 'FLOTA', icon: '✦' },
    { tag: 'MOTOR IA', icon: '◈' },
    { tag: 'EQUIPO', icon: '▲' },
    { tag: 'CLOUD', icon: '◉' },
  ];
  resBlkExport.items.forEach((item, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const rx = 0.75 + col * 1.90;
    const ry = 2.30 + row * 0.86;
    addIconBadge(pres, s8, rx, ry + 0.04, 0.38, resMetaExport[idx].icon, resHex);
    s8.addText(resMetaExport[idx].tag, {
      x: rx + 0.44,
      y: ry,
      w: 1.38,
      h: 0.18,
      fontFace: FONT,
      fontSize: 8,
      bold: true,
      color: resHex,
      margin: 0,
    });
    s8.addText(item, {
      x: rx + 0.44,
      y: ry + 0.18,
      w: 1.40,
      h: 0.62,
      fontFace: FONT,
      fontSize: 8.8,
      color: COLORS.white,
      valign: 'top',
      margin: 0,
    });
  });
  s8.addShape(pres.ShapeType.rect, {
    x: 0.77,
    y: 4.10,
    w: 3.66,
    h: 0.01,
    fill: { color: COLORS.border },
    line: { color: COLORS.border, pt: 0 },
  });
  s8.addText('● Campo RGB+IR   ———   ● Motor IA   ———   ● Cloud CyL', {
    x: 0.77,
    y: 4.20,
    w: 3.66,
    h: 0.24,
    fontFace: FONT,
    fontSize: 8.5,
    bold: true,
    color: resHex,
    align: 'center',
    margin: 0,
  });

  // Block 7: Actividades Clave (Connected Vertical Pipeline)
  const actBlkExport = CANVAS_BLOCKS.activities;
  const actHex = hexClean(actBlkExport.color);
  addCard(pres, s8, 4.86, 1.42, 4.10, 3.16, { border: COLORS.border, topBar: actHex, rectRadius: 0.12 });
  s8.addText('Bloque 07', {
    x: 7.66,
    y: 1.54,
    w: 1.08,
    h: 0.22,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: actHex,
    align: 'right',
    margin: 0,
  });
  addIconBadge(pres, s8, 5.08, 1.70, 0.44, '⚙', actHex);
  s8.addText(actBlkExport.title, {
    x: 5.61,
    y: 1.68,
    w: 2.95,
    h: 0.26,
    fontFace: FONT,
    fontSize: 13.5,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });
  s8.addText('Flujo operativo continuo', {
    x: 5.61,
    y: 1.94,
    w: 2.95,
    h: 0.20,
    fontFace: FONT,
    fontSize: 9,
    color: COLORS.muted,
    margin: 0,
  });
  s8.addShape(pres.ShapeType.rect, {
    x: 5.23,
    y: 2.40,
    w: 0.02,
    h: 1.88,
    fill: { color: actHex },
    line: { color: actHex, pt: 0 },
  });
  actBlkExport.items.forEach((item, idx) => {
    const ay = 2.28 + idx * 0.43;
    addIconBadge(pres, s8, 5.08, ay, 0.32, String(idx + 1), actHex);
    s8.addText(item, {
      x: 5.50,
      y: ay + 0.02,
      w: 3.30,
      h: 0.30,
      fontFace: FONT,
      fontSize: 9.5,
      color: COLORS.white,
      valign: 'middle',
      margin: 0,
    });
  });

  // Bottom-Left: Block 8 Socios Clave Visual Constellation
  const partBlkExport = CANVAS_BLOCKS.partners;
  const partHex = hexClean(partBlkExport.color);
  addCard(pres, s8, 0.55, 4.76, 8.41, 1.98, { border: COLORS.border, topBar: partHex, rectRadius: 0.12 });
  addIconBadge(pres, s8, 0.77, 4.90, 0.36, '✦', partHex);
  s8.addText(`${partBlkExport.number}. ${partBlkExport.title}`, {
    x: 1.22,
    y: 4.92,
    w: 2.05,
    h: 0.30,
    fontFace: FONT,
    fontSize: 12.5,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });
  s8.addText('· Red de alianzas, I+D y regulación aeronáutica', {
    x: 3.18,
    y: 4.96,
    w: 5.40,
    h: 0.24,
    fontFace: FONT,
    fontSize: 9,
    color: COLORS.muted,
    margin: 0,
  });
  s8.addShape(pres.ShapeType.rect, {
    x: 1.48,
    y: 5.38,
    w: 6.56,
    h: 0.015,
    fill: { color: partHex },
    line: { color: partHex, pt: 0 },
  });
  const partnerSymbols = ['◈', '▲', '✦', '✓', '⚡'];
  partBlkExport.items.forEach((item, idx) => {
    const px = 0.75 + idx * 1.62;
    const cx = px + 0.74;
    s8.addShape(pres.ShapeType.rect, {
      x: cx,
      y: 5.38,
      w: 0.015,
      h: 0.18,
      fill: { color: partHex },
      line: { color: partHex, pt: 0 },
    });
    addIconBadge(pres, s8, cx - 0.19, 5.56, 0.38, partnerSymbols[idx], partHex);
    s8.addText(item, {
      x: px,
      y: 6.00,
      w: 1.48,
      h: 0.68,
      fontFace: FONT,
      fontSize: 8.8,
      color: COLORS.white,
      align: 'center',
      valign: 'top',
      margin: 0,
    });
  });

  // Right Column: Block 9 Estructura de Costes (Visual Gauge + Driver Bars)
  const costBlkExport = CANVAS_BLOCKS.costs;
  const costHex = hexClean(costBlkExport.color);
  addCard(pres, s8, 9.18, 1.42, 3.60, 5.32, { fill: '08172C', border: costHex, topBar: costHex, rectRadius: 0.12 });
  s8.addText('Bloque 09', {
    x: 11.40,
    y: 1.54,
    w: 1.18,
    h: 0.22,
    fontFace: FONT,
    fontSize: 9,
    bold: true,
    color: costHex,
    align: 'right',
    margin: 0,
  });
  addIconBadge(pres, s8, 9.40, 1.70, 0.44, '€', costHex);
  s8.addText(costBlkExport.title, {
    x: 9.94,
    y: 1.68,
    w: 2.62,
    h: 0.26,
    fontFace: FONT,
    fontSize: 13.5,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });
  s8.addText('CAPEX inicial + OPEX operativo', {
    x: 9.94,
    y: 1.94,
    w: 2.62,
    h: 0.20,
    fontFace: FONT,
    fontSize: 9,
    color: COLORS.muted,
    margin: 0,
  });

  // Visual Cost Balance Gauge Card Header
  s8.addShape(pres.ShapeType.roundRect, {
    x: 9.40,
    y: 2.28,
    w: 3.16,
    h: 0.92,
    rectRadius: 0.08,
    fill: { color: COLORS.card },
    line: { color: COLORS.border, pt: 0.75 },
  });
  s8.addText('CAPEX + OPEX', {
    x: 9.52,
    y: 2.36,
    w: 2.92,
    h: 0.26,
    fontFace: FONT,
    fontSize: 12,
    bold: true,
    color: COLORS.white,
    align: 'center',
    margin: 0,
  });
  s8.addShape(pres.ShapeType.roundRect, {
    x: 9.58,
    y: 2.70,
    w: 0.94,
    h: 0.14,
    rectRadius: 0.5,
    fill: { color: COLORS.orange },
    line: { color: COLORS.orange, pt: 0 },
  });
  s8.addShape(pres.ShapeType.roundRect, {
    x: 10.58,
    y: 2.70,
    w: 1.80,
    h: 0.14,
    rectRadius: 0.5,
    fill: { color: costHex },
    line: { color: costHex, pt: 0 },
  });
  s8.addText('Flota inicial', {
    x: 9.58,
    y: 2.90,
    w: 1.20,
    h: 0.20,
    fontFace: FONT,
    fontSize: 8.5,
    bold: true,
    color: COLORS.orange,
    margin: 0,
  });
  s8.addText('Operación recurrente', {
    x: 10.80,
    y: 2.90,
    w: 1.58,
    h: 0.20,
    fontFace: FONT,
    fontSize: 8.5,
    bold: true,
    color: costHex,
    align: 'right',
    margin: 0,
  });

  // CAPEX item
  s8.addText('INVERSIÓN INICIAL · CAPEX', {
    x: 9.40,
    y: 3.34,
    w: 3.16,
    h: 0.20,
    fontFace: FONT,
    fontSize: 8.5,
    bold: true,
    color: COLORS.orange,
    margin: 0,
  });
  s8.addText(`▸ ${costBlkExport.items[0]}`, {
    x: 9.40,
    y: 3.56,
    w: 3.16,
    h: 0.38,
    fontFace: FONT,
    fontSize: 9.8,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });

  // OPEX items with mini relative bars
  s8.addShape(pres.ShapeType.rect, {
    x: 9.40,
    y: 4.02,
    w: 3.16,
    h: 0.01,
    fill: { color: COLORS.border },
    line: { color: COLORS.border, pt: 0 },
  });
  s8.addText('OPERACIÓN RECURRENTE · OPEX', {
    x: 9.40,
    y: 4.10,
    w: 3.16,
    h: 0.20,
    fontFace: FONT,
    fontSize: 8.5,
    bold: true,
    color: costHex,
    margin: 0,
  });
  const opexPctExport = [0.68, 0.92, 0.54, 0.46];
  costBlkExport.items.slice(1).forEach((item, idx) => {
    const oy = 4.38 + idx * 0.56;
    s8.addText(`▸ ${item}`, {
      x: 9.40,
      y: oy,
      w: 3.16,
      h: 0.30,
      fontFace: FONT,
      fontSize: 9.5,
      color: COLORS.white,
      margin: 0,
    });
    s8.addShape(pres.ShapeType.roundRect, {
      x: 9.40,
      y: oy + 0.34,
      w: 3.16,
      h: 0.06,
      rectRadius: 0.5,
      fill: { color: COLORS.card },
      line: { color: COLORS.card, pt: 0 },
    });
    s8.addShape(pres.ShapeType.roundRect, {
      x: 9.40,
      y: oy + 0.34,
      w: 3.16 * opexPctExport[idx],
      h: 0.06,
      rectRadius: 0.5,
      fill: { color: costHex },
      line: { color: costHex, pt: 0 },
    });
  });

  // ---------------------------------------------------------------------------
  // SLIDE 9: METODOLOGÍAS APLICADAS
  // ---------------------------------------------------------------------------
  const s9 = pres.addSlide();
  addSlideChrome(pres, s9, 9, SLIDES_META[8].eyebrow, SLIDES_META[8].title, SLIDES_META[8].speakerNotes);

  const metIcons = ['✦', '◈', '▲', '⚡', '◉'];
  METHODOLOGIES.slice(0, 3).forEach((m, i) => {
    const mx = 0.55 + i * 4.16;
    const acc = hexClean(m.color);
    addCard(pres, s9, mx, 1.42, 3.91, 2.54, { border: COLORS.border, topBar: acc });
    addIconBadge(pres, s9, mx + 0.22, 1.66, 0.60, metIcons[i], acc);
    s9.addText(m.name, {
      x: mx + 0.94,
      y: 1.70,
      w: 2.75,
      h: 0.46,
      fontFace: FONT,
      fontSize: 15,
      bold: true,
      color: acc,
      valign: 'middle',
      margin: 0,
    });
    s9.addText(m.desc, {
      x: mx + 0.22,
      y: 2.42,
      w: 3.47,
      h: 1.38,
      fontFace: FONT,
      fontSize: 11.5,
      color: COLORS.white,
      margin: 0,
    });
  });

  METHODOLOGIES.slice(3).forEach((m, i) => {
    const mx = 0.55 + i * 6.24;
    const acc = hexClean(m.color);
    addCard(pres, s9, mx, 4.16, 5.99, 2.08, { border: COLORS.border, topBar: acc });
    addIconBadge(pres, s9, mx + 0.24, 4.44, 0.66, metIcons[3 + i], acc);
    s9.addText(m.name, {
      x: mx + 1.04,
      y: 4.44,
      w: 4.65,
      h: 0.42,
      fontFace: FONT,
      fontSize: 16,
      bold: true,
      color: acc,
      margin: 0,
    });
    s9.addText(m.desc, {
      x: mx + 1.04,
      y: 4.92,
      w: 4.65,
      h: 1.12,
      fontFace: FONT,
      fontSize: 12,
      color: COLORS.white,
      margin: 0,
    });
  });

  addCard(pres, s9, 0.55, 6.40, 12.23, 0.48, { fill: COLORS.cardAlt, border: COLORS.border, rectRadius: 0.25 });
  s9.addText(
    'Herramientas digitales del equipo:   Canvanizer (Canvas)   ·   Trello (Kanban)   ·   Mermaid (Gantt)   ·   Canva (Diseño)',
    {
      x: 0.78,
      y: 6.42,
      w: 11.75,
      h: 0.44,
      fontFace: FONT,
      fontSize: 11,
      bold: true,
      color: COLORS.teal,
      align: 'center',
      valign: 'middle',
      margin: 0,
    },
  );

  // ---------------------------------------------------------------------------
  // SLIDE 10: DIAGRAMA DE GANTT NATIVO (19 SEMANAS)
  // ---------------------------------------------------------------------------
  const s10 = pres.addSlide();
  addSlideChrome(pres, s10, 10, SLIDES_META[9].eyebrow, SLIDES_META[9].title, SLIDES_META[9].speakerNotes);

  addCard(pres, s10, 0.55, 1.40, 12.23, 4.92, { border: COLORS.border, topBar: COLORS.teal });

  const reversedGantt = [...GANTT_TASKS].reverse();
  const labelsGantt = reversedGantt.map((t) => t.name);
  const startOffset = reversedGantt.map((t) => t.startWeek - 1);
  const durDefCierre = reversedGantt.map((t) =>
    t.group === 'Definición' || t.group === 'Cierre' ? t.endWeek - t.startWeek + 1 : 0,
  );
  const durPlanVal = reversedGantt.map((t) =>
    t.group === 'Planificación' || t.group === 'Validación' ? t.endWeek - t.startWeek + 1 : 0,
  );
  const durScrum = reversedGantt.map((t) =>
    t.group === 'Scrum' ? t.endWeek - t.startWeek + 1 : 0,
  );

  s10.addChart(
    pres.ChartType.bar,
    [
      { name: 'Inicio', labels: labelsGantt, values: startOffset },
      { name: 'Definición / Cierre', labels: labelsGantt, values: durDefCierre },
      { name: 'Planificación / Validación', labels: labelsGantt, values: durPlanVal },
      { name: 'Sprints Scrum (2 sem.)', labels: labelsGantt, values: durScrum },
    ],
    {
      x: 0.75,
      y: 1.54,
      w: 11.83,
      h: 4.66,
      barDir: 'bar',
      barGrouping: 'stacked',
      barGapWidthPct: 48,
      chartColors: [COLORS.card, COLORS.orange, COLORS.lime, COLORS.teal],
      showLegend: false,
      showTitle: false,
      showValue: false,
      catAxisLabelColor: COLORS.white,
      catAxisLabelFontFace: FONT,
      catAxisLabelFontSize: 10.5,
      catAxisLineColor: COLORS.border,
      valAxisMinVal: 0,
      valAxisMaxVal: 19,
      valAxisMajorUnit: 1,
      valAxisLabelColor: COLORS.muted,
      valAxisLabelFontFace: FONT,
      valAxisLabelFontSize: 9.5,
      valGridLine: { color: COLORS.grid, size: 0.75, style: 'solid' },
      catGridLine: { style: 'none' },
      plotArea: { fill: { color: COLORS.card } },
      chartArea: { fill: { color: COLORS.card } },
    },
  );

  addCard(pres, s10, 0.55, 6.44, 12.23, 0.44, { fill: COLORS.cardAlt, border: COLORS.border, rectRadius: 0.25 });
  s10.addText(
    'Semanas 1–19   ·   Naranja: definición y cierre   ·   Turquesa: Sprints Scrum   ·   Verde: planificación y validación',
    {
      x: 0.78,
      y: 6.46,
      w: 11.75,
      h: 0.40,
      fontFace: FONT,
      fontSize: 10,
      bold: true,
      color: COLORS.muted,
      align: 'center',
      valign: 'middle',
      margin: 0,
    },
  );

  // ---------------------------------------------------------------------------
  // SLIDE 11: RIESGOS Y MITIGACIÓN
  // ---------------------------------------------------------------------------
  const s11 = pres.addSlide();
  addSlideChrome(pres, s11, 11, SLIDES_META[10].eyebrow, SLIDES_META[10].title, SLIDES_META[10].speakerNotes);

  const riskIcons = ['✈', '◈', '☁', '▲'];
  RISKS.forEach((r, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const rx = 0.55 + col * 6.25;
    const ry = 1.42 + row * 2.74;
    const acc = hexClean(r.color);

    addCard(pres, s11, rx, ry, 5.98, 2.54, { border: COLORS.border, topBar: acc });
    addIconBadge(pres, s11, rx + 0.22, ry + 0.22, 0.54, riskIcons[idx], acc);
    s11.addText(`${idx + 1}. ${r.title}`, {
      x: rx + 0.88,
      y: ry + 0.24,
      w: 4.88,
      h: 0.44,
      fontFace: FONT,
      fontSize: 15.5,
      bold: true,
      color: COLORS.white,
      valign: 'middle',
      margin: 0,
    });

    addCard(pres, s11, rx + 0.22, ry + 0.86, 5.54, 0.68, { fill: COLORS.bgDark, rectRadius: 0.08 });
    s11.addText('IMPACTO', {
      x: rx + 0.34,
      y: ry + 0.90,
      w: 1.2,
      h: 0.24,
      fontFace: FONT,
      fontSize: 9,
      bold: true,
      color: COLORS.coral,
      margin: 0,
    });
    s11.addText(r.impact, {
      x: rx + 0.34,
      y: ry + 1.14,
      w: 5.28,
      h: 0.36,
      fontFace: FONT,
      fontSize: 10.5,
      color: COLORS.muted,
      margin: 0,
    });

    addCard(pres, s11, rx + 0.22, ry + 1.64, 5.54, 0.74, { fill: COLORS.cardAlt, border: acc, rectRadius: 0.08 });
    s11.addText('MITIGACIÓN', {
      x: rx + 0.34,
      y: ry + 1.68,
      w: 1.4,
      h: 0.24,
      fontFace: FONT,
      fontSize: 9,
      bold: true,
      color: COLORS.lime,
      margin: 0,
    });
    s11.addText(r.mitigation, {
      x: rx + 0.34,
      y: ry + 1.92,
      w: 5.28,
      h: 0.42,
      fontFace: FONT,
      fontSize: 10.5,
      bold: true,
      color: COLORS.white,
      margin: 0,
    });
  });

  // ---------------------------------------------------------------------------
  // SLIDE 12: CONCLUSIONES + CIERRE
  // ---------------------------------------------------------------------------
  const s12 = pres.addSlide();
  s12.background = { color: COLORS.bgDark };
  s12.addNotes(SLIDES_META[11].speakerNotes);
  if (imgCierre) {
    s12.addImage({ data: imgCierre, x: 0, y: 0, w: 13.333, h: 7.5 });
  }
  s12.addShape(pres.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 13.333,
    h: 7.5,
    fill: { color: COLORS.bgDark, transparency: 34 },
    line: { color: COLORS.bgDark, pt: 0 },
  });

  s12.addText('CONCLUSIONES DEL CASO PRÁCTICO', {
    x: 0.65,
    y: 0.55,
    w: 7.2,
    h: 0.28,
    fontFace: FONT,
    fontSize: 11,
    bold: true,
    color: COLORS.teal,
    margin: 0,
  });
  s12.addText('Tres claves de Ventara', {
    x: 0.65,
    y: 0.86,
    w: 7.2,
    h: 0.54,
    fontFace: FONT,
    fontSize: 28,
    bold: true,
    color: COLORS.white,
    margin: 0,
  });

  CONCLUSIONS.forEach((con, i) => {
    const cy = 1.66 + i * 1.68;
    const acc = hexClean(con.color);
    addCard(pres, s12, 0.65, cy, 7.15, 1.46, { fill: COLORS.card, border: acc, transparency: 10 });
    s12.addShape(pres.ShapeType.ellipse, {
      x: 0.88,
      y: cy + 0.34,
      w: 0.76,
      h: 0.76,
      fill: { color: acc },
      line: { color: acc, pt: 0 },
    });
    s12.addText(con.num, {
      x: 0.88,
      y: cy + 0.34,
      w: 0.76,
      h: 0.76,
      fontFace: FONT,
      fontSize: 18,
      bold: true,
      color: COLORS.bgDark,
      align: 'center',
      valign: 'middle',
      margin: 0,
    });
    s12.addText(con.title, {
      x: 1.84,
      y: cy + 0.22,
      w: 5.75,
      h: 0.36,
      fontFace: FONT,
      fontSize: 15.5,
      bold: true,
      color: COLORS.white,
      margin: 0,
    });
    s12.addText(con.desc, {
      x: 1.84,
      y: cy + 0.60,
      w: 5.75,
      h: 0.76,
      fontFace: FONT,
      fontSize: 11.5,
      color: COLORS.muted,
      margin: 0,
    });
  });

  addCard(pres, s12, 8.22, 1.66, 4.48, 4.82, { fill: COLORS.bgDark, border: COLORS.teal, transparency: 12, topBar: COLORS.lime });
  if (imgEmblema) {
    s12.addShape(pres.ShapeType.ellipse, {
      x: 9.66,
      y: 2.04,
      w: 1.6,
      h: 1.6,
      fill: { color: COLORS.white },
      line: { color: COLORS.teal, pt: 1.5 },
    });
    s12.addImage({ data: imgEmblema, x: 9.94, y: 2.34, w: 1.04, h: 0.96, sizing: { type: 'contain', w: 1.04, h: 0.96 } });
  } else {
    drawVectorTurbine(pres, s12, 10.46, 3.48, 1.12, COLORS.teal);
  }
  s12.addText('¡Gracias!', {
    x: 8.45,
    y: 3.92,
    w: 4.02,
    h: 0.72,
    fontFace: FONT,
    fontSize: 40,
    bold: true,
    color: COLORS.white,
    align: 'center',
    margin: 0,
  });
  s12.addShape(pres.ShapeType.roundRect, {
    x: 9.55,
    y: 4.86,
    w: 1.82,
    h: 0.04,
    rectRadius: 0.5,
    fill: { color: COLORS.lime },
    line: { color: COLORS.lime, pt: 0 },
  });
  s12.addText('Ventara', {
    x: 8.45,
    y: 5.18,
    w: 4.02,
    h: 0.36,
    fontFace: FONT,
    fontSize: 15,
    bold: true,
    color: COLORS.white,
    align: 'center',
    margin: 0,
  });

  return pres;
}

export async function downloadPresentationPptx(): Promise<void> {
  const pres = await buildPresentationPptx(browserImageToDataUrl);
  await pres.writeFile({ fileName: 'Ventara_Presentacion.pptx' });
}
