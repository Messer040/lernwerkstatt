// Gemeinsame Zeichenbausteine für Bauteilbilder.
// Feste Farben: Kräfte magenta, Resultierende violett, Längen blau, Momente grün, Energie/Geschwindigkeit orange.

export const NS = 'http://www.w3.org/2000/svg';
export const C = {
  F: '#c2185b',
  R: '#6a3fb5',
  L: '#1d5a9e',
  M: '#2e7d4f',
  V: '#c2410c',
  INK: '#18212b',
  GRAU: '#5a6673',
  BLATT: '#ffffff',
  STAHL: '#a9cbee',
  STAHLRAND: '#2b4c7e',
  GESTELL: '#a7a9c4',
  HOLZ: '#f3d98b',
} as const;

type Attrs = Record<string, string | number>;

// ---------- Zeichennorm ----------
// Quellen (Details und Seiten in docs/ZEICHENNORM.md):
//   Normen-Auszug SNV 2018: Tab. 40/1 Linienarten (S. 40), Tab. 42/1 Schrift (S. 42), 2.5.2 Masseintragung (S. 57–59)
//   Tabellenbuch Metall 2022: Masseintragung (S. 77), Abstände der Masslinien
// Massstab am Bildschirm: 1 mm auf dem Papier = 3 Bildeinheiten. Die Verhältnisse folgen der Norm,
// die Grösse ist für das Handy gewählt (Blatt 640 Einheiten breit).

/** Bildeinheiten pro mm Papier. */
export const MM = 3;

/** Normwerte in mm (Papier), Format A4/A3/A2. */
export const NORM_MM = {
  /** Schrifthöhe h der Masszahl (Versalhöhe), mindestens 3,5 mm. Normen-Auszug S. 42. */
  h: 3.5,
  /** Volllinie schmal (B): Mass-, Masshilfs-, Hinweislinien, Schraffur. Tab. 40/1. */
  schmal: 0.25,
  /** Volllinie breit (A): sichtbare Kanten und Umrisse. Tab. 40/1. */
  breit: 0.5,
  /** Masspfeil: Länge = h, Pfeilwinkel 30°. Normen-Auszug S. 59, Fig. 59/1. */
  pfeilWinkel: 30,
  /** Masshilfslinie ragt ca. 8 × Linienbreite über die Masslinie. Normen-Auszug S. 58. */
  ueberstandFaktor: 8,
  /** Masslinie von der Körperkante mindestens 10 mm, untereinander mindestens 7 mm. Tabellenbuch S. 77. */
  abstandKante: 10,
  abstandMasslinien: 7,
  /** Punkt als Masslinienbegrenzung: Durchmesser 0,5 h. Normen-Auszug S. 59. */
  punktFaktor: 0.5,
} as const;

/** Versalhöhe / Schriftgrad der Schrift Geist (Grossbuchstaben sind ca. 0,7 × Schriftgrad hoch). */
const VERSAL = 0.7;

/**
 * Linienbreiten in Bildeinheiten. Schmal = 0,25 mm × 3 = 0,75 wäre am Handy kaum sichtbar.
 * Darum: schmal auf 1 aufgerundet, breit = 2 × schmal (Verhältnis 0,5 : 0,25 aus Tab. 40/1).
 */
export const LB = { schmal: 1, breit: 2 } as const;

/** Masseintragung in Bildeinheiten, aus NORM_MM abgeleitet. */
export const MASS = {
  /** Schriftgrad der Masszahl, so dass die Versalhöhe h = 3,5 mm ergibt (≈ 15). */
  schrift: Math.round((NORM_MM.h * MM) / VERSAL),
  /** Pfeillänge = h */
  pfeilL: NORM_MM.h * MM,
  /** Pfeilbreite aus 30° Pfeilwinkel: 2 · L · tan 15° */
  pfeilB: 2 * NORM_MM.h * MM * Math.tan(((NORM_MM.pfeilWinkel / 2) * Math.PI) / 180),
  /** Überstand der Masshilfslinie: 8 × 0,25 mm = 2 mm */
  ueberstand: NORM_MM.ueberstandFaktor * NORM_MM.schmal * MM,
  /** Mindestabstand Masslinie – Körperkante (10 mm) und Masslinie – Masslinie (7 mm) */
  abstandKante: NORM_MM.abstandKante * MM,
  abstandMasslinien: NORM_MM.abstandMasslinien * MM,
  /** Abstand der Masszahl über der Masslinie (Norm: «deutlicher Abstand», kein Zahlenwert) */
  zahlAbstand: 6,
} as const;

/** Linienelemente als Vielfache der Linienbreite d. Tabellenbuch S. 68 (DIN EN ISO 128-20). */
export const LINIENELEMENT = { langerStrich: 24, strich: 12, luecke: 3, punkt: 0.5 } as const;
/** Punkt am Bildschirm mindestens 2 Einheiten lang: Norm < 0,5 d wäre am Handy (390 px) unsichtbar. */
const PUNKT_MIN = 2;

/**
 * stroke-dasharray einer Strichpunktlinie (punkte = 1) oder Strich-Zweipunktlinie (punkte = 2) der Länge len.
 * Werte nach TB S. 68: langer Strich 24 d, Lücke 3 d, Punkt < 0,5 d (am Bildschirm mind. PUNKT_MIN).
 * Offene Linie: beginnt und endet mit einem langen Strich; die Striche werden gestreckt oder gestaucht,
 * damit das aufgeht. So hat auch eine kurze Linie mindestens einen Punkt.
 * zu = geschlossene Linie (Kreis, Rechteck): ganze Anzahl Strich-Punkt-Folgen auf dem Umfang len.
 */
export function strichpunkt(len: number, o: { d?: number; punkte?: 1 | 2; zu?: boolean } = {}): string {
  const d = o.d ?? LB.schmal, k = o.punkte ?? 1;
  const g = LINIENELEMENT.luecke * d, p = Math.max(LINIENELEMENT.punkt * d, PUNKT_MIN), l = LINIENELEMENT.langerStrich * d;
  const mitte = k * (p + g) + g;
  const r = (x: number) => +x.toFixed(2);
  const muster = (strich: number) => [strich, ...Array(k).fill([g, p]).flat(), g].map(r).join(' ');
  if (o.zu) {
    const n = Math.max(2, Math.round(len / (l + mitte)));
    return muster(Math.max(len / n - mitte, 2));
  }
  if (len < mitte + 4) return 'none';
  const n = Math.max(1, Math.round((len - l) / (l + mitte)));
  return muster((len - n * mitte) / (n + 1));
}

export function el<K extends keyof SVGElementTagNameMap>(t: K, a: Attrs = {}, ...k: Node[]): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, t);
  for (const i in a) e.setAttribute(i, String(a[i]));
  k.forEach((c) => e.append(c));
  return e;
}

let svgZaehler = 0;

/** Neues Zeichenblatt 640 × h mit eigenen Pfeilspitzen. */
export function blatt(h = 300, titel = 'Bauteilbild'): SVGSVGElement {
  const id = `s${++svgZaehler}`;
  const s = el('svg', { viewBox: `0 0 640 ${h}`, role: 'img', 'aria-label': titel, 'data-mid': id, 'data-blatt': `640 ${h}` });
  const mk = (n: string, fill: string, ref = 9) =>
    el(
      'marker',
      { id: `${id}${n}`, viewBox: '0 0 10 10', refX: ref, refY: 5, markerWidth: 5, markerHeight: 5, orient: 'auto' },
      el('path', { d: 'M0,0L10,5L0,10z', fill }),
    );
  const defs = el(
    'defs',
    {},
    mk('F', C.F),
    mk('M', C.M, 8),
    mk('R', C.R),
    mk('V', C.V),
    mk('L', C.L),
    el(
      'marker',
      {
        id: `${id}D`,
        viewBox: `0 0 ${MASS.pfeilL} ${MASS.pfeilB.toFixed(2)}`,
        refX: MASS.pfeilL,
        refY: (MASS.pfeilB / 2).toFixed(2),
        markerWidth: MASS.pfeilL,
        markerHeight: MASS.pfeilB.toFixed(2),
        orient: 'auto-start-reverse',
        markerUnits: 'userSpaceOnUse',
      },
      // Masspfeil: Länge h, Pfeilwinkel 30°, gefüllt
      el('path', { d: `M0,0L${MASS.pfeilL},${(MASS.pfeilB / 2).toFixed(2)}L0,${MASS.pfeilB.toFixed(2)}z`, fill: C.INK }),
    ),
    el(
      'pattern',
      { id: `${id}hat`, patternUnits: 'userSpaceOnUse', width: 6, height: 6, patternTransform: 'rotate(45)' },
      el('rect', { width: 6, height: 6, fill: '#bdbdbd' }),
      el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#8a8a8a', 'stroke-width': 1.2 }),
    ),
  );
  s.append(defs, el('rect', { x: 0, y: 0, width: 640, height: h, fill: C.BLATT }));
  return s;
}

const mid = (s: SVGSVGElement) => s.getAttribute('data-mid')!;
export const ref = (s: SVGSVGElement, n: string) => `url(#${mid(s)}${n})`;

/** «F_G» → F mit tiefgestelltem G */
function tief(t: string): string {
  return String(t)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/_(p0,2|[A-Za-z0-9ε]+(?:,(?:max|min|th|[A-Z](?![A-Za-z_])))?)/g, '<tspan dy="4" font-size="70%">$1</tspan><tspan dy="-4" font-size="1">​</tspan>');
}

export function txt(s: SVGSVGElement, x: number, y: number, t: string, o: Attrs = {}): SVGTextElement {
  const e = el('text', { x, y, 'font-size': 15, fill: C.INK, ...o });
  e.innerHTML = tief(t);
  s.append(e);
  return e;
}

/** Hebt alle kleineren Schriften im Bild auf `min` an, damit sie am Handy (360 px) lesbar bleiben. Als letzter Schritt aufrufen. */
export function gross(s: SVGSVGElement, min = 21): SVGSVGElement {
  s.querySelectorAll('text').forEach((t) => { if (Number(t.getAttribute('font-size') ?? 0) < min) t.setAttribute('font-size', String(min)); });
  return s;
}

/** Linie. Standard: Volllinie schmal (Linienart B). */
export function line(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, o: Attrs = {}) {
  const e = el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': LB.schmal, ...o });
  s.append(e);
  return e;
}

/** Kraftpfeil von (x1,y1) nach (x2,y2) mit Beschriftung. */
export function kraft(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, label?: string, lx = 0, ly = 0, o: Attrs = {}) {
  line(s, x1, y1, x2, y2, { stroke: C.F, 'stroke-width': 3.2, 'marker-end': ref(s, 'F') });
  if (label) txt(s, lx, ly, label, { fill: C.F, 'font-weight': 600, ...o });
}

/** Resultierende (violett). */
export function resultierende(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, label?: string, lx = 0, ly = 0) {
  line(s, x1, y1, x2, y2, { stroke: C.R, 'stroke-width': 4, 'marker-end': ref(s, 'R') });
  if (label) txt(s, lx, ly, label, { fill: C.R, 'font-weight': 600 });
}

/**
 * Waagrechte Bemassung auf Höhe y, Masshilfslinien ab ya (links) und yb (rechts).
 * Norm: Mass- und Masshilfslinien schmal, Hilfslinien rechtwinklig und 2 mm über die Masslinie,
 * Masspfeile Länge h mit 30°, Masszahl mittig über der Masslinie, von unten lesbar.
 * Liegt ein Mass zu nahe an der Kante, mit MASS.abstandKante (10 mm) und MASS.abstandMasslinien (7 mm) planen.
 */
export function massH(s: SVGSVGElement, x1: number, x2: number, y: number, label: string, ya: number, yb?: number, o: { aussen?: boolean } = {}) {
  const d = y < ya ? -MASS.ueberstand : MASS.ueberstand;
  line(s, x1, ya, x1, y + d);
  line(s, x2, yb ?? ya, x2, y + d);
  line(s, x1, y, x2, y, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  // Platzmangel: Masszahl in der Verlängerung der Masslinie (Normen-Auszug S. 60)
  if (o.aussen) txt(s, Math.max(x1, x2) + 8, y + 5, label, { fill: C.L, 'font-size': MASS.schrift });
  else txt(s, (x1 + x2) / 2, y - MASS.zahlAbstand, label, { 'text-anchor': 'middle', fill: C.L, 'font-size': MASS.schrift });
}

/** Senkrechte Bemassung bei x, Masshilfslinien ab xa. Masszahl links der Masslinie, von rechts lesbar. */
export function massV(s: SVGSVGElement, y1: number, y2: number, x: number, label: string, xa: number) {
  const d = x < xa ? -MASS.ueberstand : MASS.ueberstand;
  line(s, xa, y1, x + d, y1);
  line(s, xa, y2, x + d, y2);
  line(s, x, y1, x, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const my = (y1 + y2) / 2, tx = x - MASS.zahlAbstand;
  txt(s, tx, my, label, { 'text-anchor': 'middle', fill: C.L, 'font-size': MASS.schrift, transform: `rotate(-90 ${tx} ${my})` });
}

/**
 * Masslinienbegrenzung bei Platzmangel (Normen-Auszug S. 59, Fig. 59/2):
 * Punkt mit Durchmesser 0,5 h oder Schrägstrich mit Länge h (unter 45°).
 */
export function massEnde(s: SVGSVGElement, x: number, y: number, art: 'punkt' | 'strich') {
  if (art === 'punkt') s.append(el('circle', { cx: x, cy: y, r: (NORM_MM.punktFaktor * NORM_MM.h * MM) / 2, fill: C.INK }));
  else {
    const a = (NORM_MM.h * MM) / 2 / Math.SQRT2;
    line(s, x - a, y + a, x + a, y - a);
  }
}

export function boden(s: SVGSVGElement, x: number, y: number, w: number, h: number) {
  s.append(el('rect', { x, y, width: w, height: h, fill: ref(s, 'hat'), stroke: '#555', 'stroke-width': 1 }));
}

export function balken(s: SVGSVGElement, x1: number, x2: number, y: number, th = 14) {
  s.append(el('rect', { x: x1, y: y - th / 2, width: x2 - x1, height: th, rx: th / 2, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  line(s, x1 + 6, y, x2 - 6, y, { stroke: '#fff', 'stroke-dasharray': strichpunkt(Math.abs(x2 - x1) - 12) });
}

export function bolzen(s: SVGSVGElement, x: number, y: number) {
  s.append(el('circle', { cx: x, cy: y, r: 5.5, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  s.append(el('circle', { cx: x, cy: y, r: 1.6, fill: C.INK }));
}

export function drehbock(s: SVGSVGElement, x: number, y: number, h = 45) {
  s.append(el('polygon', { points: `${x},${y - 6} ${x - 24},${y + h} ${x + 24},${y + h}`, fill: C.GESTELL, stroke: '#555', 'stroke-width': LB.breit }));
}

export function kiste(s: SVGSVGElement, x: number, y: number, w: number, h: number) {
  s.append(el('rect', { x, y, width: w, height: h, rx: 4, fill: C.HOLZ, stroke: '#555', 'stroke-width': LB.breit }));
}

export function sechskant(s: SVGSVGElement, cx: number, cy: number, r = 22) {
  const p: string[] = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    p.push(`${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`);
  }
  s.append(el('polygon', { points: p.join(' '), fill: C.GESTELL, stroke: '#555', 'stroke-width': LB.breit }));
}

/** Drehpfeil (Moment) um (cx,cy). cw = im Uhrzeigersinn. */
export function moment(s: SVGSVGElement, cx: number, cy: number, r: number, cw: boolean) {
  const a1 = (-150 * Math.PI) / 180,
    a2 = (-30 * Math.PI) / 180;
  const p = (a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [A, B] = cw ? [p(a1), p(a2)] : [p(a2), p(a1)];
  s.append(
    el('path', {
      d: `M${A[0]},${A[1]} A${r},${r} 0 0 ${cw ? 1 : 0} ${B[0]},${B[1]}`,
      fill: 'none',
      stroke: C.M,
      'stroke-width': 2.5,
      'marker-end': ref(s, 'M'),
    }),
  );
}

/** Drehsinn (Bewegung, orange) als Bogenpfeil um (cx,cy). cw = im Uhrzeigersinn. mitte = Winkel der Bogenmitte in Grad (0 = rechts, −90 = oben). */
export function drehsinn(s: SVGSVGElement, cx: number, cy: number, r: number, cw: boolean, mitte = -90, spanne = 100) {
  const a1 = ((mitte - spanne / 2) * Math.PI) / 180,
    a2 = ((mitte + spanne / 2) * Math.PI) / 180;
  const p = (a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [A, B] = cw ? [p(a1), p(a2)] : [p(a2), p(a1)];
  s.append(
    el('path', {
      d: `M${A[0].toFixed(1)},${A[1].toFixed(1)} A${r},${r} 0 0 ${cw ? 1 : 0} ${B[0].toFixed(1)},${B[1].toFixed(1)}`,
      fill: 'none',
      stroke: C.V,
      'stroke-width': 2.5,
      'marker-end': ref(s, 'V'),
    }),
  );
}

/** Kraftpfeil unter Winkel ang (Grad, math. positiv = nach oben) mit Länge len. Gibt die Spitze zurück. */
export function kraftWinkel(
  s: SVGSVGElement, x: number, y: number, ang: number, len: number, lab?: string,
  o: { res?: boolean; dx?: number; dy?: number; t?: Record<string, string | number> } = {},
): [number, number] {
  const a = (ang * Math.PI) / 180;
  const ex = x + len * Math.cos(a), ey = y - len * Math.sin(a);
  const c = o.res ? C.R : C.F;
  line(s, x, y, ex, ey, { stroke: c, 'stroke-width': o.res ? 4 : 3.2, 'marker-end': ref(s, o.res ? 'R' : 'F') });
  if (lab) txt(s, ex + (o.dx ?? 8), ey + (o.dy ?? -6), lab, { fill: c, 'font-weight': 600, 'font-size': 14, ...(o.t ?? {}) });
  return [ex, ey];
}

/** Stab (Strebe, Schenkel, Leiter): blauer Stahlstab mit runden Enden. */
export function stab(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, wd = 7) {
  line(s, x1, y1, x2, y2, { stroke: C.STAHLRAND, 'stroke-width': wd, 'stroke-linecap': 'round' });
  line(s, x1, y1, x2, y2, { stroke: C.STAHL, 'stroke-width': wd - 3, 'stroke-linecap': 'round' });
}

/** Seil (dünne dunkle Linie). */
export function seil(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number) {
  line(s, x1, y1, x2, y2, { stroke: '#444', 'stroke-width': 2.2 });
}

/** Geschwindigkeitspfeil (orange). */
export function geschw(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, label?: string, lx = 0, ly = 0, o: Attrs = {}) {
  line(s, x1, y1, x2, y2, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  if (label) txt(s, lx, ly, label, { fill: C.V, 'font-weight': 600, ...o });
}

/** Mittellinie: Strichpunktlinie schmal (Linienart G, NA Tab. 40/1), Strichlängen nach TB S. 68 (siehe strichpunkt). */
export function mittellinie(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number) {
  return line(s, x1, y1, x2, y2, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)), 'stroke-width': LB.schmal });
}

/** Zahnrad mit Teilkreisradius r. Die Zähnezahl z wirkt nur auf die Optik (8 bis 46 Zähne). */
export function zahnrad(s: SVGSVGElement, cx: number, cy: number, r: number, z: number, o: { h?: number; fill?: string; nabe?: boolean; zahnAn?: number; lueckeAn?: number } = {}) {
  const n = Math.max(8, Math.min(46, Math.round(z))), h = o.h ?? 6, pts: string[] = [];
  // Drehlage: zahnAn = Winkel (rad), an dem die Mitte eines Zahns sitzt; lueckeAn = dort sitzt die Mitte einer Lücke.
  // So greift im Eingriff ein Zahn in eine Lücke (Zahnmitte bei q = 0,34, Lückenmitte bei q = 0,84 der Teilung).
  const t = (2 * Math.PI) / n, off = o.zahnAn !== undefined ? o.zahnAn - 0.34 * t : o.lueckeAn !== undefined ? o.lueckeAn - 0.84 * t : 0;
  // Zahnhöhe h = h_a + h_f mit h_a = 1 · m und h_f = 1,25 · m (Kopfspiel c = 0,25 · m, Unterricht): Teilkreis r liegt näher am Kopf.
  const ha = h / 2.25, hf = (1.25 * h) / 2.25;
  const prof: [number, number][] = [[0, -hf], [0.18, ha], [0.5, ha], [0.68, -hf]];
  for (let i = 0; i < n; i++) {
    const a0 = off + i * t, da = t;
    prof.forEach(([q, dr]) => pts.push(`${(cx + (r + dr) * Math.cos(a0 + q * da)).toFixed(1)},${(cy + (r + dr) * Math.sin(a0 + q * da)).toFixed(1)}`));
  }
  s.append(el('polygon', { points: pts.join(' '), fill: o.fill ?? C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  // Teilkreis (Strichpunktlinie) auf r: zwischen Zahnfuss und Zahnkopf; bei zwei Rädern im Eingriff berühren sich die Teilkreise.
  s.append(el('circle', { cx, cy, r, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': LB.schmal, 'stroke-dasharray': strichpunkt(2 * Math.PI * r, { zu: true }) }));
  if (o.nabe !== false) {
    s.append(el('circle', { cx, cy, r: Math.min(12, r * 0.3), fill: C.GESTELL, stroke: '#555' }));
    bolzen(s, cx, cy);
  }
}

/** Riemenscheibe oder Rolle (Draufsicht), optional mit Speichen. */
export function scheibe(s: SVGSVGElement, cx: number, cy: number, r: number, o: { fill?: string; speichen?: boolean } = {}) {
  s.append(el('circle', { cx, cy, r, fill: o.fill ?? C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  if (o.speichen)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      line(s, cx + 14 * Math.cos(a), cy + 14 * Math.sin(a), cx + (r - 8) * Math.cos(a), cy + (r - 8) * Math.sin(a), { stroke: C.STAHLRAND, 'stroke-width': 4 });
    }
  s.append(el('circle', { cx, cy, r: Math.min(14, r * 0.35), fill: C.GESTELL, stroke: '#555' }));
  bolzen(s, cx, cy);
}

/** Zahnrad in der Seitenansicht (Rechteck mit Schraffur). */
export function radSeite(s: SVGSVGElement, x: number, y: number, r: number, fill: string = C.STAHL) {
  s.append(el('rect', { x: x - 8, y: y - r, width: 16, height: 2 * r, fill, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  for (let yy = y - r + 4; yy < y + r - 2; yy += 6) line(s, x - 8, yy, x + 8, yy + 3, { stroke: C.STAHLRAND, 'stroke-width': 0.7 });
}

/** Kräfteplan: Pfeile aneinandergereiht (Winkel in Grad), Resultierende von A nach E. */
export function kraefteplan(
  fs: { F: number; a: number; lab: string }[],
  o: { h?: number; titel?: string; Mk?: number; R?: string | false; n?: number } = {},
) {
  const nZeig = o.n ?? fs.length; // für die Bild-Erklärung: nur die ersten n Pfeile, Resultierende erst am Schluss
  const h = o.h ?? 280;
  const s = blatt(h, 'Kräfteplan');
  let x = 0, y = 0;
  const pts: [number, number][] = [[0, 0]];
  fs.forEach((q) => {
    x += q.F * Math.cos((q.a * Math.PI) / 180);
    y += q.F * Math.sin((q.a * Math.PI) / 180);
    pts.push([x, y]);
  });
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const W = Math.max(...xs) - Math.min(...xs) || 1, Hh = Math.max(...ys) - Math.min(...ys) || 1;
  const kk = Math.min(420 / W, (h - 110) / Hh); // oben 65 frei für den Titel
  const X = (u: number) => 110 + (u - Math.min(...xs)) * kk;
  const Y = (v: number) => h - 45 - (v - Math.min(...ys)) * kk;
  txt(s, 20, 26, o.titel ?? 'Kräfteplan: Kräfte aneinanderreihen', { 'font-size': 17, fill: C.GRAU }); // 17: am Handy mind. 9 px
  const cxm = pts.reduce((a, p) => a + X(p[0]), 0) / pts.length, cym = pts.reduce((a, p) => a + Y(p[1]), 0) / pts.length;
  // Beschriftungen liegen immer auf der Seite ohne andere Pfeile (weg vom Schwerpunkt des Plans)
  const aussen = (px: number, py: number, t: string) => {
    let dx = px - cxm, dy = py - cym;
    const n = Math.hypot(dx, dy);
    if (n < 1) { dx = -1; dy = 1; } else { dx /= n; dy /= n; }
    if (Math.abs(dy) < 0.3) dy = 1;
    if (t === 'A' && fs.length && Math.sin((fs[0].a * Math.PI) / 180) < -0.9 && dy > 0) { dx = 0; dy = -1; } // erster Pfeil nach unten: A darüber, sonst liegt es auf dem Namen
    // Nur wenn dort ein Pfeil oder ein Name liegt: nächste freie Stelle rund um die Ecke suchen
    let [bx, by] = [px + dx * 18, py + dy * 18];
    if (!frei(bx, by, 1)) {
      const w0 = Math.atan2(dy, dx);
      const plaetze = [19, 25, 31].flatMap((r) => [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8].map((i) => [px + r * Math.cos(w0 + (i * Math.PI) / 8), py + r * Math.sin(w0 + (i * Math.PI) / 8)]));
      const ziel = plaetze.find(([u, v]) => frei(u, v, 5)) ?? plaetze.find(([u, v]) => frei(u, v, 1));
      if (ziel) [bx, by] = ziel;
    }
    belegt.push([bx - 6, by - 7, bx + 6, by + 7]);
    txt(s, bx, by + 5, t, { 'font-weight': 600, 'text-anchor': 'middle', 'font-size': 17 });
  };
  const seitlich = (x0: number, y0: number, x1: number, y1: number, t: string, oben: boolean) => {
    const len = Math.hypot(x1 - x0, y1 - y0) || 1, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
    const d = nx * (mx - cxm) + ny * (my - cym);
    if (Math.abs(d) < 1) { if (oben ? ny > 0 : ny < 0) { nx = -nx; ny = -ny; } } else if (d < 0) { nx = -nx; ny = -ny; }
    const w = t.replace(/_/g, '').length * 9.5;
    const off = 12 + (w / 2) * Math.abs(nx) + 9 * Math.abs(ny);
    return [mx + nx * off, my + ny * off + 5];
  };
  // Was A und E nicht decken dürfen: alle Pfeile und Namen (auch die noch nicht gezeigten, damit A von Schritt zu Schritt stehen bleibt)
  const [ax, ay] = [X(0), Y(0)], [zx, zy] = [X(pts[pts.length - 1][0]), Y(pts[pts.length - 1][1])];
  const pfeile = fs.map((_, i) => [X(pts[i][0]), Y(pts[i][1]), X(pts[i + 1][0]), Y(pts[i + 1][1])]);
  const namen: [number, number, string][] = fs.map((q, i) => { const [a, b, c, d] = pfeile[i], [lx, ly] = seitlich(a, b, c, d, q.lab, true); return [lx, ly - 4, q.lab]; });
  if (o.R !== false) { pfeile.push([ax, ay, zx, zy]); const [lx, ly] = seitlich(ax, ay, zx, zy, o.R ?? 'F_r', false); namen.push([lx, ly, o.R ?? 'F_r']); }
  const belegt = namen.map(([x0, y0, t]) => { const w = t.replace(/_/g, '').length * 4.6; return [x0 - w, y0 - 13, x0 + w, y0 + 6]; });
  belegt.push([0, 0, 20 + (o.titel ?? 'Kräfteplan: Kräfte aneinanderreihen').length * 9, 32]); // Titel
  if (o.Mk) belegt.push([0, 32, 160, 54]);
  const frei = (cx: number, cy: number, rand: number) => {
    const [l, r, ob, un] = [cx - 6 - rand, cx + 6 + rand, cy - 7 - rand, cy + 7 + rand];
    if (l < 0 || r > 640 || un > h) return false;
    if (belegt.some(([x0, y0, x1, y1]) => l < x1 && r > x0 && ob < y1 && un > y0)) return false;
    return !pfeile.some(([x0, y0, x1, y1]) => {
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 2));
      for (let i = 0; i <= n; i++) { const u = x0 + ((x1 - x0) * i) / n, v = y0 + ((y1 - y0) * i) / n; if (u > l && u < r && v > ob && v < un) return true; }
      return false;
    });
  };
  aussen(X(0), Y(0), 'A');
  fs.forEach((q, i) => {
    if (i >= nZeig) return;
    const [a, b] = pts[i], [c, d] = pts[i + 1];
    const [lx, ly] = seitlich(X(a), Y(b), X(c), Y(d), q.lab, true);
    kraft(s, X(a), Y(b), X(c), Y(d), q.lab, lx, ly - 4, { 'font-size': 17, 'text-anchor': 'middle' });
  });
  const [ex, ey] = pts[pts.length - 1];
  if (nZeig < fs.length) return s;
  const zu = Math.hypot(X(ex) - X(0), Y(ey) - Y(0)) < 8; // geschlossen: E liegt auf A, ein Name genügt
  if (!zu) aussen(X(ex), Y(ey), 'E');
  if (o.R !== false) {
    const [lx, ly] = seitlich(X(0), Y(0), X(ex), Y(ey), o.R ?? 'F_r', false);
    resultierende(s, X(0), Y(0), X(ex), Y(ey), o.R ?? 'F_r', lx, ly);
    s.lastElementChild!.setAttribute('text-anchor', 'middle');
    s.lastElementChild!.setAttribute('font-size', '17');
  }
  if (o.Mk) txt(s, 20, 50, `M_k = ${o.Mk} N/mm`, { 'font-size': 16, fill: C.GRAU });
  return s;
}

/** Waagrechte Balken (Anteil 0..1) mit Text rechts. */
export function saeulen(titel: string, rows: { v: number; t: string }[]) {
  const s = blatt(70 + rows.length * 46, titel);
  txt(s, 30, 34, titel, { 'font-weight': 600 });
  rows.forEach((r, i) => {
    const y = 56 + i * 46;
    s.append(el('rect', { x: 30, y, width: 420, height: 24, rx: 4, fill: '#fff', stroke: '#c9ced6' }));
    if (r.v > 0) s.append(el('rect', { x: 30, y, width: Math.max(3, 420 * Math.min(1, r.v)), height: 24, rx: 4, fill: C.F }));
    txt(s, 462, y + 17, r.t, { 'font-size': 14 });
  });
  return s;
}
