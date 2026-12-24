// Bilder für «Schweissnähte» (Tabellenbuch S. 127–130, DIN EN ISO 2553). Eigene Zeichnungen, Symbole und
// Begriffe wie im Buch: Pfeillinie, Bezugs-Volllinie, Bezugs-Strichlinie, Gabel, Stoss, Pfeilseite, Gegenseite.
// Symbol auf der Volllinie = Naht auf der Pfeilseite. Symbol an der Strichlinie = Naht auf der Gegenseite.
import { C, blatt, el, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const K = 1.8; // Körperkante
const NAHT = C.INK; // Schweissgut schwarz wie im Buch

/** Alle Grundsymbole der Buchseiten 127–128 (Nahtart → Name). */
export const SYM = {
  I: 'I-Naht',
  V: 'V-Naht',
  Y: 'Y-Naht',
  HV: 'HV-Naht',
  HY: 'HY-Naht',
  U: 'U-Naht',
  HU: 'HU-Naht',
  kehl: 'Kehlnaht',
  boerdel: 'Bördelnaht',
  loch: 'Lochnaht',
  stirn: 'Stirnnaht',
  steil: 'Steilflankennaht',
  halbsteil: 'Halbsteilflankennaht',
  punktW: 'widerstandsgeschweisste Punktnaht',
  punktS: 'schmelzgeschweisste Punktnaht',
  rolleW: 'Widerstandsrollenschweissnaht',
  linieS: 'schmelzgeschweisste Liniennaht',
  auftrag: 'Auftragsschweissung',
  bolzen: 'Bolzenschweissverbindung',
} as const;
export type Sym = keyof typeof SYM;

/** Symbolgeometrie in Einheiten, y nach oben, Grundlinie y = 0. */
const GEO: Record<Sym, { d: string; kreis?: [number, number, number][]; mitte?: number; voll?: boolean }> = {
  I: { d: 'M-1.6,0 V8 M1.6,0 V8' },
  V: { d: 'M-4,8 L0,0 L4,8' },
  Y: { d: 'M-4,8 L0,4 L4,8 M0,4 V0' },
  HV: { d: 'M0,0 V8 M0,0 L4.5,8', mitte: 2 },
  HY: { d: 'M0,0 V8 M0,4 L4,8', mitte: 2 },
  U: { d: 'M-4,8 A4,4 0 0 1 4,8 M0,4 V0' },
  HU: { d: 'M0,0 V8 M0,4 A4,4 0 0 1 4,8', mitte: 2 },
  kehl: { d: 'M0,0 V7 L7,0 Z', mitte: 3 },
  boerdel: { d: 'M-7,0 Q-2.5,0 -2.5,7 M7,0 Q2.5,0 2.5,7' },
  loch: { d: 'M-4,0 V5 H4 V0' },
  stirn: { d: 'M-4,0 V7 H4 V0 M0,0 V7' },
  steil: { d: 'M-3.2,8 L-1.2,0 M3.2,8 L1.2,0' },
  halbsteil: { d: 'M0,0 V8 M1.6,0 L3.6,8', mitte: 1.8 },
  punktW: { d: '', kreis: [[0, 0, 4]] },
  punktS: { d: '', kreis: [[0, 4, 4]] },
  rolleW: { d: 'M-6,1.3 H6 M-6,-1.3 H6', kreis: [[0, 0, 4]] },
  linieS: { d: 'M-6,5.3 H6 M-6,2.7 H6', kreis: [[0, 4, 4]] },
  auftrag: { d: 'M-6,0 A3,3 0 0 0 0,0 A3,3 0 0 0 6,0' },
  bolzen: { d: 'M-2.8,1.2 L2.8,6.8 M-2.8,6.8 L2.8,1.2', kreis: [[0, 4, 4]] },
};

export type Zusatz = 'flach' | 'konvex' | 'konkav';
const ZUS: Record<Zusatz, string> = {
  flach: 'M-4.5,10.5 H4.5',
  konvex: 'M-4.5,10 Q0,13.5 4.5,10',
  konkav: 'M-4.5,12.5 Q0,9 4.5,12.5',
};

/** Ein Symbol mit Grundlinie bei (x, y). u = Grösse einer Einheit. unten = gespiegelt (hängt unter der Linie). */
export function symbol(s: S | SVGGElement, sym: Sym, x: number, y: number, o: { u?: number; unten?: boolean; zusatz?: Zusatz; farbe?: string; w?: number } = {}) {
  const u = o.u ?? 2.6, f = o.farbe ?? C.INK, g0 = GEO[sym];
  const g = el('g', { transform: `translate(${x} ${y}) scale(${u} ${o.unten ? u : -u})` });
  const st = { fill: 'none', stroke: f, 'stroke-width': o.w ?? 1.7, 'vector-effect': 'non-scaling-stroke', 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
  if (g0.d) g.append(el('path', { d: g0.d, ...st }));
  for (const [cx, cy, r] of g0.kreis ?? []) g.append(el('circle', { cx, cy, r, ...st }));
  if (o.zusatz) g.append(el('path', { d: ZUS[o.zusatz], ...st, transform: `translate(${g0.mitte ?? 0} 0)` }));
  s.append(g);
}

/** Breite eines Symbols in Einheiten (für den Text rechts davon). */
const BREITE: Partial<Record<Sym, number>> = { kehl: 8, HV: 5.5, HY: 5, HU: 5, halbsteil: 4.5, boerdel: 8, rolleW: 7, linieS: 7, auftrag: 7 };
const LINKS: Partial<Record<Sym, number>> = { kehl: 0, HV: 0, HY: 0, HU: 0, halbsteil: 0 };

export interface NahtOpt {
  /** Anfang der Bezugslinie (Seite der Pfeillinie) */
  x: number;
  y: number;
  /** Spitze der Pfeillinie */
  ziel: [number, number];
  /** Bezugslinie läuft nach rechts (Standard) oder links vom Anschluss weg */
  richtung?: 1 | -1;
  L?: number;
  sym?: Sym;
  /** pfeil: Symbol auf der Volllinie, gegen: an der Strichlinie, beide: über und unter der Volllinie (ohne Strichlinie) */
  seite?: 'pfeil' | 'gegen' | 'beide';
  /** Strichlinie zeichnen (Standard: ja, ausser bei «beide») */
  strich?: boolean;
  /** Text links vom Symbol (z. B. a3) und rechts (z. B. 2×20 (10)); bei «beide» zweiter Text unten */
  mass?: string;
  rechts?: string;
  mass2?: string;
  rechts2?: string;
  gabel?: string[];
  ringsum?: boolean;
  baustelle?: boolean;
  zusatz?: Zusatz;
  gegenlage?: boolean;
  wurzel?: boolean;
  versetzt?: boolean;
  /** Symbol an Stelle x (Standard: 40 % der Linie) */
  symX?: number;
  farbe?: string;
  u?: number;
  fs?: number;
}

/** Pfeillinie mit Bezugslinie, Symbol und Angaben. Gibt die Lage des Symbols zurück. */
export function naht(s: S, o: NahtOpt) {
  const f = o.farbe ?? C.INK, L = o.L ?? 190, r = o.richtung ?? 1, u = o.u ?? 3.2, FS = o.fs ?? 22;
  const xa = o.x, xb = o.x + r * L, x0 = Math.min(xa, xb), x1 = Math.max(xa, xb), y = o.y;
  const ln = (a: number, b: number, c: number, d: number, extra: Record<string, string | number> = {}) =>
    s.append(el('line', { x1: a, y1: b, x2: c, y2: d, stroke: f, 'stroke-width': 1.7, ...extra }));
  // Pfeillinie mit gefüllter Spitze
  const [zx, zy] = o.ziel;
  ln(xa, y, zx, zy);
  const ang = Math.atan2(zy - y, zx - xa), la = 15, wa = 5;
  const bx = zx - la * Math.cos(ang), by = zy - la * Math.sin(ang);
  s.append(el('polygon', { points: `${zx},${zy} ${bx - wa * Math.sin(ang)},${by + wa * Math.cos(ang)} ${bx + wa * Math.sin(ang)},${by - wa * Math.cos(ang)}`, fill: f }));
  // Bezugs-Volllinie und -Strichlinie
  ln(x0, y, x1, y);
  const seite = o.seite ?? 'pfeil';
  const strich = o.strich ?? seite !== 'beide';
  const DY = 7;
  if (strich) ln(x0 + 6, y + DY, x1 - 2, y + DY, { 'stroke-dasharray': '11 6', 'stroke-width': 1.5 });
  if (o.gabel) {
    ln(xb, y, xb + r * 14, y - 13);
    ln(xb, y, xb + r * 14, y + 13);
    o.gabel.forEach((t, i) => txt(s, xb + r * 20, y + 6 - (o.gabel!.length - 1) * 10 + i * 20, t, { 'font-size': FS - 2, fill: f, 'text-anchor': r > 0 ? 'start' : 'end' }));
  }
  if (o.ringsum) s.append(el('circle', { cx: xa, cy: y, r: 6, fill: '#fff', stroke: f, 'stroke-width': 1.7 }));
  if (o.baustelle) {
    ln(xa, y, xa, y - 30);
    s.append(el('polygon', { points: `${xa},${y - 30} ${xa + 20},${y - 24} ${xa},${y - 18}`, fill: f }));
  }
  if (!o.sym) return { sx: 0 };
  const sx = o.symX ?? x0 + 0.42 * (x1 - x0);
  const links = (LINKS[o.sym] ?? -4.5) * u, rechtsW = (BREITE[o.sym] ?? 4.5) * u;
  const T = (tx: number, ty: number, t: string, anchor: string) => txt(s, tx, ty, t, { 'font-size': FS, fill: f, 'text-anchor': anchor });
  const oben = (yy: number) => {
    symbol(s, o.sym!, sx, yy, { u, zusatz: o.zusatz, farbe: f });
    if (o.mass) T(sx + links - 5, yy - 4, o.mass, 'end');
    if (o.rechts) T(sx + rechtsW + 6, yy - 4, o.rechts, 'start');
  };
  const unten = (yy: number, m?: string, re?: string) => {
    symbol(s, o.sym!, sx, yy, { u, unten: true, zusatz: o.zusatz, farbe: f });
    if (m) T(sx + links - 5, yy + FS + 1, m, 'end');
    if (re) T(sx + rechtsW + 6, yy + FS + 1, re, 'start');
  };
  if (seite === 'pfeil') oben(y);
  else if (seite === 'gegen') unten(y + (strich ? DY : 0), o.mass, o.rechts);
  else { oben(y); unten(y, o.mass2 ?? o.mass, o.rechts2 ?? o.rechts); }
  const st = { fill: 'none', stroke: f, 'stroke-width': 1.7 };
  if (o.gegenlage) s.append(el('path', { d: `M${sx - 11},${y + (strich ? DY : 0)} A11,11 0 0 0 ${sx + 11},${y + (strich ? DY : 0)}`, ...st }));
  if (o.wurzel) s.append(el('path', { d: `M${sx - 9},${y} A9,9 0 0 0 ${sx + 9},${y} Z`, fill: f }));
  if (o.versetzt) {
    const zx0 = sx + rechtsW + 6 + (o.rechts ? o.rechts.length * FS * 0.5 : 0) + 6;
    s.append(el('path', { d: `M${zx0},${y - 22} H${zx0 + 9} L${zx0},${y + 22} H${zx0 + 9}`, ...st }));
  }
  return { sx };
}

// ---------- Werkstücke im Schnitt ----------
function schraffur(s: S, id = 'sw', winkel = 45): string {
  const full = `${s.getAttribute('data-mid')}${id}`;
  if (!s.querySelector(`#${full}`))
    s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: `rotate(${winkel})` },
      el('rect', { width: 9, height: 9, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 0.9 })));
  return `url(#${full})`;
}
const poly = (s: S, pts: number[][], fill: string, w = K) =>
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round' }));
const rect = (s: S, x: number, y: number, w: number, h: number, fill: string) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': K }));
const notiz = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) =>
  txt(s, x, y, t, { 'font-size': 16, fill: C.GRAU, ...o });

/** Nummer im blauen Kreis. */
export function nummer(s: S, x: number, y: number, n: number | string) {
  s.append(el('circle', { cx: x, cy: y, r: 13, fill: '#fff', stroke: C.L, 'stroke-width': 1.8 }));
  txt(s, x, y + 6, String(n), { 'text-anchor': 'middle', 'font-size': 17, fill: C.L, 'font-weight': 700 });
}
const leiter = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.L, 'stroke-width': 1.2 }));

/** Grundbegriffe wie Buch S. 127: Stumpfstoss mit V-Naht. Mit Namen oder mit Nummern 1–6. */
export const BEGRIFFE = ['Pfeillinie', 'Naht-Sinnbild', 'Bezugs-Volllinie', 'Bezugs-Strichlinie', 'Gabel', 'Stoss'] as const;
export function grundbegriffe(o: { nummern?: boolean; reihe?: number[] } = {}) {
  const s = blatt(330, 'Grundbegriffe der Schweisssymbole');
  const sch = schraffur(s), sch2 = schraffur(s, 'sw2', -45);
  rect(s, 70, 250, 200, 26, sch);
  rect(s, 270, 250, 260, 26, sch2);
  naht(s, { x: 300, y: 150, ziel: [272, 248], L: 210, sym: 'V', gabel: [], u: 3.4 });
  // Gabel ohne Text: die Linien zeichnet naht() schon
  const reihe = o.reihe ?? [0, 1, 2, 3, 4, 5];
  // Ziele der Hinweise: [Punkt am Teil, Ort der Beschriftung]
  const Z: [number, number, number, number][] = [
    [289, 197, 150, 150], // Pfeillinie
    [345, 132, 300, 60], // Symbol
    [450, 150, 470, 70], // Volllinie
    [400, 157, 410, 220], // Strichlinie
    [516, 140, 590, 95], // Gabel
    [270, 262, 120, 215], // Stoss
  ];
  Z.forEach(([px, py, lx, ly], i) => {
    leiter(s, px, py, lx, ly + (ly < py ? 8 : -8));
    if (o.nummern) nummer(s, lx, ly, reihe.indexOf(i) + 1);
    else txt(s, lx, ly + 5, BEGRIFFE[i], { 'text-anchor': 'middle', 'font-size': 17, fill: C.L, 'font-weight': 600 });
  });
  return s;
}

/** T-Stoss im Schnitt (Buch S. 127 unten). Pfeil zeigt auf die linke oder rechte Ecke.
 *  naht: wo wirklich geschweisst ist (schwarz). sym: Kehlnaht-Symbol auf der Volllinie (pfeil) oder Strichlinie (gegen). */
export function tstoss(o: { pfeil?: 'links' | 'rechts'; naht?: 'links' | 'rechts' | 'beide' | null; sym?: 'pfeil' | 'gegen' | 'beide' | null; a?: number; seitenNamen?: boolean; frage?: boolean } = {}) {
  const s = blatt(300, 'T-Stoss mit Kehlnaht im Schnitt');
  const sch = schraffur(s), sch2 = schraffur(s, 'sw2', -45);
  const yb = 210, x1 = 300, x2 = 334, h = 22;
  rect(s, 110, yb, 420, 28, sch);
  rect(s, x1, 80, x2 - x1, yb - 80, sch2);
  const nl = () => poly(s, [[x1, yb], [x1 - h, yb], [x1, yb - h]], NAHT, 1.2);
  const nr = () => poly(s, [[x2, yb], [x2 + h, yb], [x2, yb - h]], NAHT, 1.2);
  if (o.naht === 'links' || o.naht === 'beide') nl();
  if (o.naht === 'rechts' || o.naht === 'beide') nr();
  const pfeil = o.pfeil ?? 'links';
  const ziel: [number, number] = pfeil === 'links' ? [x1 - 6, yb - 7] : [x2 + 6, yb - 7];
  const mass = o.a ? `a${o.a}` : undefined;
  if (pfeil === 'links')
    naht(s, { x: 230, y: 110, richtung: -1, L: 190, ziel, sym: o.sym ? 'kehl' : undefined, seite: o.sym ?? 'pfeil', mass, symX: 110 });
  else naht(s, { x: 404, y: 110, L: 190, ziel, sym: o.sym ? 'kehl' : undefined, seite: o.sym ?? 'pfeil', mass, symX: 500 });
  if (o.seitenNamen) {
    const pl = pfeil === 'links';
    txt(s, pl ? 200 : 440, 285, '«Pfeilseite»', { 'text-anchor': 'middle', 'font-size': 17, fill: C.L, 'font-weight': 600 });
    txt(s, pl ? 440 : 200, 285, '«Gegenseite»', { 'text-anchor': 'middle', 'font-size': 17, fill: C.L, 'font-weight': 600 });
  }
  if (o.frage) {
    txt(s, x1 - 32, yb - 14, '?', { 'text-anchor': 'middle', 'font-size': 24, fill: C.L, 'font-weight': 700 });
    txt(s, x2 + 32, yb - 14, '?', { 'text-anchor': 'middle', 'font-size': 24, fill: C.L, 'font-weight': 700 });
  }
  return s;
}

/** Ein Symbol gross auf einer Bezugslinie, für «Wie heisst diese Naht?». */
export function symbolGross(sym: Sym, o: { zusatz?: Zusatz; gegenlage?: boolean; wurzel?: boolean; ringsum?: boolean; baustelle?: boolean; seite?: 'pfeil' | 'beide'; mass?: string } = {}) {
  const s = blatt(210, 'Schweisssymbol');
  naht(s, { x: 170, y: 110, ziel: [110, 175], L: 330, sym, seite: o.seite ?? 'pfeil', strich: o.seite !== 'beide' && !o.gegenlage && !o.wurzel, u: 5, zusatz: o.zusatz, gegenlage: o.gegenlage, wurzel: o.wurzel, ringsum: o.ringsum, baustelle: o.baustelle, mass: o.mass, fs: 24, symX: 330 });
  return s;
}

/** Vier Symbole A–D nebeneinander, gross. */
export function symbolTafel(syms: { sym: Sym; zusatz?: Zusatz; beide?: boolean }[]) {
  const s = blatt(200, 'Vier Schweisssymbole A bis D');
  syms.forEach((q, i) => {
    const x = 80 + i * 160, y = 110;
    s.append(el('line', { x1: x - 55, y1: y, x2: x + 55, y2: y, stroke: C.INK, 'stroke-width': 1.7 }));
    symbol(s, q.sym, x - (GEO[q.sym].mitte ?? 0) * 5, y, { u: 5, zusatz: q.zusatz });
    if (q.beide) symbol(s, q.sym, x - (GEO[q.sym].mitte ?? 0) * 5, y, { u: 5, unten: true });
    txt(s, x, 180, 'ABCD'[i], { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: C.L });
  });
  return s;
}

/** Kehlnaht gross: gleichschenkliges Dreieck mit Nahtdicke a (Höhe) und Schenkellänge z. */
export function kehlnaht(o: { a?: string; z?: string; zeige?: 'a' | 'z' | 'beide' } = {}) {
  const s = blatt(340, 'Kehlnaht mit Nahtdicke a und Schenkellänge z');
  const sch = schraffur(s), sch2 = schraffur(s, 'sw2', -45);
  const yb = 250, xs = 230, Z = 150;
  rect(s, 100, yb, 440, 34, sch);
  rect(s, xs - 40, 40, 40, yb - 40, sch2);
  poly(s, [[xs, yb], [xs + Z, yb], [xs, yb - Z]], '#4a5561', 1.4);
  const zeige = o.zeige ?? 'beide';
  const blau = { stroke: C.L, 'stroke-width': 2.2 };
  const pf = (x1: number, y1: number, x2: number, y2: number) => {
    s.append(el('line', { x1, y1, x2, y2, ...blau }));
    for (const [px, py, qx, qy] of [[x1, y1, x2, y2], [x2, y2, x1, y1]]) {
      const a = Math.atan2(qy - py, qx - px), b = 12, w = 4.5;
      const bx = px + b * Math.cos(a), by = py + b * Math.sin(a);
      s.append(el('polygon', { points: `${px},${py} ${bx - w * Math.sin(a)},${by + w * Math.cos(a)} ${bx + w * Math.sin(a)},${by - w * Math.cos(a)}`, fill: C.L }));
    }
  };
  if (zeige !== 'a') {
    pf(xs, yb + 50, xs + Z, yb + 50);
    s.append(el('line', { x1: xs + Z, y1: yb + 4, x2: xs + Z, y2: yb + 58, stroke: C.L, 'stroke-width': 1 }));
    s.append(el('line', { x1: xs, y1: yb + 36, x2: xs, y2: yb + 58, stroke: C.L, 'stroke-width': 1 }));
    txt(s, xs + Z / 2, yb + 76, `z = ${o.z ?? 'z'}`, { 'text-anchor': 'middle', 'font-size': 20, fill: C.L, 'font-weight': 700 });
  }
  if (zeige !== 'z') {
    // Höhe vom rechten Winkel auf die Nahtoberfläche
    const mx = xs + Z / 2, my = yb - Z / 2;
    pf(xs, yb, mx, my);
    txt(s, mx + 20, my - 4, `a = ${o.a ?? 'a'}`, { 'font-size': 20, fill: C.L, 'font-weight': 700 });
    s.append(el('path', { d: `M${xs + 12},${yb} V${yb - 12} H${xs}`, fill: 'none', stroke: '#fff', 'stroke-width': 1.4 }));
  }
  // Hinweislinie oberhalb von a auf die Nahtoberfläche, damit sie nicht durch «a = …» läuft
  notiz(s, 340, 96, 'Nahtoberfläche', {});
  s.append(el('line', { x1: 334, y1: 94, x2: xs + Z * 0.25, y2: yb - Z * 0.75, stroke: C.GRAU, 'stroke-width': 1 }));
  return s;
}

/** Unterbrochene Kehlnaht in der Draufsicht (Buch S. 130). bildlich: Nähte mit Massen; symbolisch: Bezugslinie mit Angabe. */
export function unterbrochen(o: { n: number; l: number; e: number; v: number; a: number; bildlich?: boolean; symbolisch?: boolean; zeigeMasse?: boolean; vorFrage?: boolean }) {
  const bild = o.bildlich ?? true, sym = o.symbolisch ?? false;
  const s = blatt(bild && sym ? 330 : sym ? 250 : 230, 'Unterbrochene Kehlnaht in der Draufsicht');
  const total = o.v + o.n * o.l + (o.n - 1) * o.e + Math.max(o.v, 15);
  const x0 = 70, W = 500, k = W / total;
  const y0 = sym ? 150 : 70;
  // Grundplatte und aufgesetzte Platte (Draufsicht)
  rect(s, x0, y0, W, 60, '#fff');
  rect(s, x0, y0, Math.min(W - 6, (o.v + o.n * o.l + (o.n - 1) * o.e + 6) * k), 28, '#f1f3f6');
  // Nähte entlang der Kante y0+28
  for (let i = 0; i < o.n; i++) {
    const xa = x0 + (o.v + i * (o.l + o.e)) * k, xb = xa + o.l * k;
    for (let x = xa + 3; x < xb - 1; x += 6) s.append(el('path', { d: `M${x},${y0 + 29} q4,5 0,10`, fill: 'none', stroke: NAHT, 'stroke-width': 1.5 }));
    if (bild && o.zeigeMasse !== false) {
      dimW(s, xa, xb, y0 + 92, String(o.l), y0 + 40);
      if (i < o.n - 1) dimW(s, xb, xb + o.e * k, y0 + 92, `(${o.e})`, y0 + 40, true);
    }
  }
  if (bild && o.zeigeMasse !== false) dimW(s, x0, x0 + o.v * k, y0 - 18, o.vorFrage ? '?' : String(o.v), y0);
  if (sym) naht(s, { x: Math.min(x0 + (o.v + o.l / 2) * k + 60, 240), y: y0 - 80, ziel: [x0 + (o.v + o.l / 2) * k, y0 + 30], L: 380, sym: 'kehl', mass: `a${o.a}`, rechts: `${o.n}×${o.l} (${o.e})`, symX: x0 + (o.v + o.l / 2) * k + 135, fs: 26, u: 3.8 });
  return s;
}

function dimW(s: S, x1: number, x2: number, y: number, t: string, ya: number, klein = false) {
  const st = { stroke: C.INK, 'stroke-width': 1 };
  s.append(el('line', { x1, y1: ya, x2: x1, y2: y + (y > ya ? 6 : -6), ...st }));
  s.append(el('line', { x1: x2, y1: ya, x2, y2: y + (y > ya ? 6 : -6), ...st }));
  s.append(el('line', { x1, y1: y, x2, y2: y, ...st }));
  for (const [px, d] of [[x1, 1], [x2, -1]]) s.append(el('polygon', { points: `${px},${y} ${px + d * 9},${y - 3} ${px + d * 9},${y + 3}`, fill: C.INK }));
  const eng = Math.abs(x2 - x1) < 44;
  txt(s, (x1 + x2) / 2, eng ? y + 26 : y - 7, t, { 'text-anchor': 'middle', 'font-size': klein ? 19 : 22, fill: C.L, 'font-weight': 600 });
}

/** Stumpfstoss mit HV-Naht: ein Blech ist angeschrägt. Pfeil zeigt nach links oder rechts. */
export function hvNaht(o: { fase: 'links' | 'rechts'; pfeil?: 'links' | 'rechts' | null } = { fase: 'links' }) {
  const s = blatt(270, 'Stumpfstoss mit HV-Naht');
  const sch = schraffur(s), sch2 = schraffur(s, 'sw2', -45);
  const y1 = 150, y2 = 200, xm = 320, sp = 4, b = 40;
  const L = o.fase === 'links';
  // linkes Blech, rechtes Blech; das angeschrägte hat oben eine Fase bis zur Mitte
  poly(s, [[110, y1], [L ? xm - b : xm - sp, y1], [xm - sp, y2], [110, y2]], sch);
  poly(s, [[R0(L, xm, b, sp), y1], [530, y1], [530, y2], [xm + sp, y2]], sch2);
  // Naht (schwarz) in der Fuge
  if (L) poly(s, [[xm - b, y1], [xm + sp, y1], [xm + sp, y2], [xm - sp, y2]], NAHT, 1);
  else poly(s, [[xm - sp, y1], [xm + b, y1], [xm + sp, y2], [xm - sp, y2]], NAHT, 1);
  txt(s, 200, 240, 'Blech 1', { 'text-anchor': 'middle', 'font-size': 18, fill: C.L, 'font-weight': 600 });
  txt(s, 440, 240, 'Blech 2', { 'text-anchor': 'middle', 'font-size': 18, fill: C.L, 'font-weight': 600 });
  if (o.pfeil === 'links') naht(s, { x: 250, y: 70, richtung: -1, L: 180, ziel: [xm - 24, y1 + 6], sym: 'HV', symX: 140 });
  if (o.pfeil === 'rechts') naht(s, { x: 390, y: 70, L: 180, ziel: [xm + 24, y1 + 6], sym: 'HV', symX: 480 });
  return s;
}
const R0 = (L: boolean, xm: number, b: number, sp: number) => (L ? xm + sp : xm + b);

/** V-Naht mit Gegenlage und Angaben in der Gabel (Buch S. 129 unten). */
export function gabelBild(gabel: string[]) {
  const s = blatt(270, 'V-Naht mit Gegenlage und Angaben in der Gabel');
  const sch = schraffur(s), sch2 = schraffur(s, 'sw2', -45);
  const y1 = 190, y2 = 228, xm = 160;
  poly(s, [[40, y1], [xm - 18, y1], [xm - 3, y2], [40, y2]], sch);
  poly(s, [[xm + 18, y1], [330, y1], [330, y2], [xm + 3, y2]], sch2);
  poly(s, [[xm - 18, y1], [xm + 18, y1], [xm + 3, y2], [xm - 3, y2]], NAHT, 1);
  s.append(el('ellipse', { cx: xm, cy: y2 + 4, rx: 13, ry: 6, fill: NAHT }));
  naht(s, { x: 200, y: 100, ziel: [xm + 8, y1 - 2], L: 120, sym: 'V', gegenlage: true, strich: false, gabel, fs: 21, symX: 250 });
  return s;
}

/** Fertig gezeichnete Naht im Schnitt (bildlich) für die Zusatzsymbole: Oberfläche flach, gewölbt, hohl. */
export function oberflaeche(art: Zusatz) {
  const s = blatt(220, 'V-Naht im Schnitt mit Nahtoberfläche');
  const sch = schraffur(s), sch2 = schraffur(s, 'sw2', -45);
  const y1 = 110, y2 = 170, xm = 320;
  poly(s, [[120, y1], [xm - 40, y1], [xm - 5, y2], [120, y2]], sch);
  poly(s, [[xm + 40, y1], [520, y1], [520, y2], [xm + 5, y2]], sch2);
  const top = art === 'flach' ? `L${xm + 40},${y1}` : art === 'konvex' ? `Q${xm},${y1 - 34} ${xm + 40},${y1}` : `Q${xm},${y1 + 26} ${xm + 40},${y1}`;
  s.append(el('path', { d: `M${xm - 40},${y1} ${top} L${xm + 5},${y2} L${xm - 5},${y2} Z`, fill: NAHT }));
  return s;
}

/** Schweissstösse nach Machine World S. 93: Stumpfstoss, Überlappstoss, T-Stoss, Mehrfachstoss (Teile im Schnitt, A–D). */
export type StossArt = 'stumpf' | 'ueberlapp' | 't' | 'mehrfach';
export const STOSS_NAME: Record<StossArt, string> = { stumpf: 'Stumpfstoss', ueberlapp: 'Überlappstoss', t: 'T-Stoss', mehrfach: 'Mehrfachstoss' };
export function stoesse(reihe: StossArt[], o: { namen?: boolean } = {}) {
  const s = blatt(o.namen ? 250 : 220, 'Schweissstösse');
  const r = (x: number, y: number, w: number, h: number) =>
    s.append(el('rect', { x, y, width: w, height: h, fill: '#d9dee5', stroke: C.INK, 'stroke-width': K }));
  reihe.forEach((a, i) => {
    const cx = 85 + i * 157, cy = 120;
    txt(s, cx, 40, 'ABCD'[i], { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: C.L });
    if (a === 'stumpf') { r(cx - 62, cy, 60, 16); r(cx + 2, cy, 60, 16); }
    else if (a === 'ueberlapp') { r(cx - 62, cy, 80, 16); r(cx - 18, cy + 16, 80, 16); }
    else if (a === 't') { r(cx - 62, cy + 40, 124, 16); r(cx - 8, cy - 40, 16, 80); }
    else { r(cx - 62, cy + 40, 124, 16); r(cx - 8, cy - 40, 16, 80); r(cx - 40, cy - 40, 16, 80); r(cx + 24, cy - 40, 16, 80); }
    if (o.namen) txt(s, cx, 236, STOSS_NAME[a], { 'text-anchor': 'middle', 'font-size': 17, fill: C.GRAU });
  });
  return s;
}

// ---------- Schweissnähte bemassen (nach Machine World S. 366, eigenes Teil) ----------
/** Eine Zeichnungsangabe: Kehlnaht mit Mass, Seite, ringsum, Prozessnummer. */
export interface Angabe { mass: string; seite: 'pfeil' | 'beide' | 'gegen'; ringsum: boolean; nr: string }
/** Vier Angaben A–D im Raster 2 × 2 (gleicher Anschluss, Pfeil zeigt auf die Naht). */
export function vierAngaben(a: Angabe[]) {
  const s = blatt(330, 'Vier Zeichnungsangaben für eine Schweissnaht');
  a.forEach((q, i) => {
    const x = (i % 2) * 320, y = Math.floor(i / 2) * 165;
    txt(s, x + 22, y + 34, 'ABCD'[i], { 'font-size': 24, 'text-anchor': 'middle', 'font-weight': 700, fill: C.L });
    naht(s, { x: x + 92, y: y + 70, ziel: [x + 52, y + 130], L: 150, sym: 'kehl', seite: q.seite, mass: q.mass, ringsum: q.ringsum, gabel: [q.nr], symX: x + 168 });
  });
  return s;
}
/** Konsole im Schnitt: Rohr (1) und Steg (2) auf der Grundplatte, HV-Naht (3) an der Verlängerung. */
export function konsole(o: { a1: number; a2: number; v1: string; v2: string; loesung?: boolean }) {
  const s = blatt(o.loesung ? 400 : 330, o.loesung ? 'Konsole im Schnitt mit Schweissangaben' : 'Konsole im Schnitt, Nähte 1 bis 3');
  const dy = o.loesung ? 70 : 0, yb = 240 + dy, t = 34, yo = 110 + dy;
  const hp = schraffur(s, 'k1', 45), hr = schraffur(s, 'k2', -45);
  const xm = 520, b = 24;
  // Grundplatte links, Verlängerung rechts (angeschrägt)
  rect(s, 40, yb, xm - 3 - 40, t, hp);
  poly(s, [[xm + b, yb], [610, yb], [610, yb + t], [xm + 3, yb + t]], hr);
  poly(s, [[xm - 3, yb], [xm + b, yb], [xm + 3, yb + t], [xm - 3, yb + t]], NAHT, 1);
  // Rohr im Schnitt: zwei Wände, Kante oben und unten innen
  rect(s, 110, yo, 18, yb - yo, hr); rect(s, 212, yo, 18, yb - yo, hr);
  s.append(el('line', { x1: 128, y1: yo, x2: 212, y2: yo, stroke: C.INK, 'stroke-width': K }));
  s.append(el('line', { x1: 170, y1: yo - 14, x2: 170, y2: yb + t + 12, stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(yb + t + 26 - yo) }));
  const h = 16;
  poly(s, [[110, yb], [110 - h, yb], [110, yb - h]], NAHT, 1); poly(s, [[230, yb], [230 + h, yb], [230, yb - h]], NAHT, 1);
  // Steg
  rect(s, 370, yo, 26, yb - yo, hr);
  poly(s, [[370, yb], [370 - h, yb], [370, yb - h]], NAHT, 1); poly(s, [[396, yb], [396 + h, yb], [396, yb - h]], NAHT, 1);
  if (!o.loesung) {
    ([[280, 190, 238, yb - 6, 1], [450, 190, 404, yb - 6, 2], [590, 190, xm + 10, yb + 2, 3]] as const).forEach(([x, y, zx, zy, n]) => {
      s.append(el('line', { x1: x, y1: y, x2: zx, y2: zy, stroke: C.L, 'stroke-width': 1.4 })); nummer(s, x, y, n);
    });
    return s;
  }
  naht(s, { x: 262, y: 60, ziel: [238, yb - 8], L: 112, sym: 'kehl', mass: `a${o.a1}`, ringsum: true, gabel: [o.v1], symX: 322 });
  naht(s, { x: 438, y: 160, ziel: [404, yb - 8], L: 112, sym: 'kehl', seite: 'beide', mass: `a${o.a2}`, gabel: [o.v2], symX: 498 });
  naht(s, { x: 606, y: 245, richtung: -1, ziel: [xm + b + 1, yb], L: 80, sym: 'HV', gabel: [o.v1], symX: 560 });
  return s;
}
