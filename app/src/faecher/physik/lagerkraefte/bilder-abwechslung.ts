// Bilder zu «Abwechslung» im Kapitel Lagerkräfte (22.12.2026). Eigene Motive, schematisch, nicht massstäblich.
// Referenzen: K0550 (Welle mit zwei Riemenscheiben), K0548 (getragener Balken), K0553 (Laufkran), K0556 (Schwerpunkt mit Waage).
// Farben: Kräfte magenta, Längen blau. Welle mit Absatzkanten über den ganzen grösseren ⌀.
import { C, LB, blatt, boden, el, gross, kraft, line, massH, mittellinie, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { breite, massLinks } from '../bild-hilfe';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const HOF: A = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' };
const R = (s: S, x: number, y: number, w: number, h: number, a: A = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit, ...a }));
const K = (s: S, cx: number, cy: number, r: number, a: A = {}) =>
  s.append(el('circle', { cx, cy, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit, ...a }));
const F = { 'font-weight': 700 };

/** Riemenwelle in zwei Ansichten: von vorn (Gewichte senkrecht) und von oben (Riemenzug waagrecht). */
export function riemenwelle(
  p: { l: number; a: number; c: number },
  o: { G1: string; G2: string; G3: string; F1: string; F2: string; Ay: string; By: string; Ax: string; Bx: string },
): S {
  const s = blatt(560, 'Riemenwelle von vorn und von oben');
  const xA = 110, xB = 530, k = (xB - xA) / p.l, x1 = xA + p.a * k, x2 = xB - p.c * k, xM = (xA + xB) / 2;
  const welle = (y: number) => {
    for (const x of [xA, xB]) for (const dy of [-26, 12]) R(s, x - 20, y + dy, 40, 14, { fill: ref(s, 'hat'), stroke: '#555', 'stroke-width': 1 });
    // Absätze: Lagersitze dünner, Mitte dicker; jedes Rechteck zeigt die Kanten über den ganzen Durchmesser
    R(s, xA - 34, y - 11, 68, 22);
    R(s, xB - 34, y - 11, 68, 22);
    R(s, xA + 34, y - 16, xB - xA - 68, 32);
    R(s, x1 - 14, y - 50, 28, 100, { fill: '#c6d3e2' });
    R(s, x2 - 14, y - 38, 28, 76, { fill: '#c6d3e2' });
    mittellinie(s, xA - 50, y, xB + 50, y);
  };
  const y1 = 150, y2 = 410;
  txt(s, 20, 24, 'von vorn', F);
  welle(y1);
  txt(s, xA - 42, y1 - 16, 'A', { ...F, 'text-anchor': 'end' });
  txt(s, xB + 42, y1 - 16, 'B', F);
  massH(s, xA, xB, 38, `${p.l}`, y1 - 28);
  massH(s, xA, x1, 72, `${p.a}`, y1 - 28, y1 - 52);
  massH(s, x2, xB, 72, `${p.c}`, y1 - 40, y1 - 28);
  kraft(s, x1, y1 + 52, x1, y1 + 92, o.G1, x1 + 10, y1 + 88);
  kraft(s, x2, y1 + 40, x2, y1 + 92, o.G2, x2 + 10, y1 + 88);
  kraft(s, xM, y1 + 4, xM, y1 + 56, o.G3, xM, y1 - 24, { 'text-anchor': 'middle', ...HOF });
  kraft(s, xA, y1 + 78, xA, y1 + 30, o.Ay, xA - 12, y1 + 74, { 'text-anchor': 'end' });
  kraft(s, xB, y1 + 78, xB, y1 + 30, o.By, xB + 10, y1 + 74);
  line(s, 20, 284, 620, 284, { stroke: C.GRAU, 'stroke-dasharray': '3 5' });
  txt(s, 20, 312, 'von oben', F);
  welle(y2);
  kraft(s, x1, y2 + 52, x1, y2 + 118, o.F1, x1 + 10, y2 + 112);
  kraft(s, x2, y2 + 40, x2, y2 + 118, o.F2, x2 + 10, y2 + 112);
  kraft(s, xA, y2 + 82, xA, y2 + 30, o.Ax, xA - 12, y2 + 76, { 'text-anchor': 'end' });
  kraft(s, xB, y2 + 82, xB, y2 + 30, o.Bx, xB + 10, y2 + 76);
  return gross(s, 18);
}

/** Lieferwagen mit Vorderrädern (A, links) und Hinterrädern (B) auf je einer Waage. */
export function waagen(o: { FA: string; FB: string; l: string; xs?: number; lab?: string; FG?: string }): S {
  const s = blatt(330, 'Lieferwagen auf zwei Waagen');
  const xA = 180, xB = 470, y = 190;
  boden(s, 40, y + 62, 560, 12);
  s.append(el('path', { d: `M110,${y} L110,${y - 46} L160,${y - 62} L206,${y - 122} L548,${y - 122} L548,${y} z`, fill: '#dbe6f2', stroke: C.STAHLRAND, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));
  s.append(el('path', { d: `M178,${y - 64} L214,${y - 110} L262,${y - 110} L262,${y - 64} z`, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  line(s, 280, y - 122, 280, y, { stroke: C.STAHLRAND });
  for (const x of [xA, xB]) {
    K(s, x, y + 6, 32, { fill: '#4b5563', stroke: '#222' });
    K(s, x, y + 6, 14, { fill: '#dfe5ec', stroke: '#222' });
    R(s, x - 56, y + 38, 112, 24, { rx: 4, fill: C.GESTELL, stroke: '#444' });
  }
  txt(s, xA - 10, y + 100, o.FA, { fill: C.F, 'font-weight': 600, 'text-anchor': 'end' });
  txt(s, xB + 10, y + 100, o.FB, { fill: C.F, 'font-weight': 600 });
  txt(s, xA - 62, y + 56, 'A', { ...F, 'text-anchor': 'end' });
  txt(s, xB + 62, y + 56, 'B', F);
  massH(s, xA, xB, y + 128, o.l, y + 64);
  if (o.xs !== undefined) {
    const x = xA + o.xs * (xB - xA);
    K(s, x, y - 40, 5, { fill: '#fff', stroke: C.R });
    txt(s, x + 10, y - 46, 'S', { fill: C.R, ...F });
    kraft(s, x, y - 34, x, y + 30, o.FG, x - 10, y + 24, { 'text-anchor': 'end', ...HOF });
    massH(s, xA, x, 40, o.lab ?? 'x_s', y - 28, y - 46);
  }
  return gross(s, 18);
}

export interface Frei {
  /** Länge des Körpers, Lage von A, B und Schwerpunkt ab linkem Ende */
  L: number; a: number; b: number; s: number;
  A: string; B: string; G: string;
  /** Masse: von, bis (ab linkem Ende), Text, Reihe */
  masse: [number, number, string, number][];
  /** zusätzliche Last am rechten Ende */
  last?: string;
  /** B zeigt (falsch) nach unten */
  Bunten?: boolean;
}
/** Freigemachter Träger: Lasten nach unten, Lagerkräfte nach oben. y = Trägermitte. */
function freiAuf(s: S, y: number, p: Frei) {
  const x0 = 100, k = 440 / p.L, X = (v: number) => x0 + v * k;
  R(s, X(0), y - 9, p.L * k, 18);
  mittellinie(s, X(0) - 14, y, X(p.L) + 14, y);
  K(s, X(p.s), y, 4.5, { fill: '#fff', stroke: C.R });
  kraft(s, X(p.s), y - 66, X(p.s), y - 12, p.G, X(p.s) + 10, y - 44);
  kraft(s, X(p.a), y + 66, X(p.a), y + 13, p.A, X(p.a) + 10, y + 58);
  const re = X(p.b) > 440, tx = re ? X(p.b) - 10 : X(p.b) + 10, ta: A = re ? { 'text-anchor': 'end' } : {};
  if (p.Bunten) kraft(s, X(p.b), y - 66, X(p.b), y - 12, p.B, tx, y - 44, ta);
  else kraft(s, X(p.b), y + 66, X(p.b), y + 13, p.B, tx, y + 58, ta);
  if (p.last) kraft(s, X(p.L), y - 66, X(p.L), y - 12, p.last, X(p.L) - 10, y - 44, { 'text-anchor': 'end' });
  p.masse.forEach(([v, b, t, r]) => {
    const y1 = y + (v === p.a || v === p.b ? 68 : 12), y2 = y + (b === p.b || b === p.a ? 68 : 12), ym = y + 98 + r * 32;
    // Kurzes Mass: Zahl aussen neben der Masslinie, links vom ersten oder rechts vom letzten Mass
    const eng = (b - v) * k < breite(t, 18) + 14;
    if (eng && v < p.L / 2) massLinks(s, X(v), X(b), ym, t, y1, y2);
    else massH(s, X(v), X(b), ym, t, y1, y2, { aussen: eng });
  });
}
/** Ein freigemachter Träger als Lösungsskizze. */
export function skizze(p: Frei, titel: string): S {
  const reihen = Math.max(...p.masse.map((m) => m[3]));
  const s = blatt(202 + reihen * 32, titel);
  freiAuf(s, 86, p);
  return gross(s, 18);
}
/** Drei Skizzen untereinander zum Auswählen. */
export function dreiSkizzen(q: Frei[]): S {
  const s = blatt(q.length * 236, 'Drei Skizzen zur Auswahl');
  q.forEach((p, i) => {
    const y = 236 * i + 88;
    if (i) line(s, 20, 236 * i, 620, 236 * i, { stroke: C.GRAU, 'stroke-dasharray': '3 5' });
    txt(s, 20, 236 * i + 24, `Skizze ${i + 1}`, F);
    freiAuf(s, y, p);
  });
  return gross(s, 18);
}

/** Diagramm: Lagerkräfte F_A und F_B über der Stellung x der Laufkatze. */
export function kranlinie(p: { L: number; A0: number; AL: number; B0: number; BL: number; x: number[] }): S {
  const s = blatt(360, 'Lagerkräfte über der Stellung der Laufkatze');
  const x0 = 90, y0 = 300, b = 440, h = 230, max = Math.ceil(Math.max(p.A0, p.BL) / 20) * 20, st = max / 4;
  const X = (v: number) => x0 + (v / p.L) * b, Y = (v: number) => y0 - (v / max) * h;
  for (let i = 0; i <= 4; i++) {
    line(s, x0, Y(i * st), x0 + b, Y(i * st), { stroke: '#cfd6de' });
    txt(s, x0 - 8, Y(i * st) + 6, fmt(i * st), { 'text-anchor': 'end' });
  }
  for (let v = 0; v <= p.L; v += 2) { line(s, X(v), y0, X(v), Y(max), { stroke: '#e3e8ee' }); txt(s, X(v), y0 + 24, String(v), { 'text-anchor': 'middle' }); }
  line(s, x0, y0, x0 + b + 30, y0, { 'marker-end': ref(s, 'D') });
  line(s, x0, y0, x0, Y(max) - 26, { 'marker-end': ref(s, 'D') });
  txt(s, x0 + b + 34, y0 + 24, 'x in m', { 'text-anchor': 'start' });
  txt(s, x0 + 10, Y(max) - 16, 'F in kN');
  line(s, X(0), Y(p.A0), X(p.L), Y(p.AL), { stroke: C.F, 'stroke-width': 3 });
  line(s, X(0), Y(p.B0), X(p.L), Y(p.BL), { stroke: C.F, 'stroke-width': 3, 'stroke-dasharray': '10 6' });
  p.x.forEach((v) => {
    const t = v / p.L;
    K(s, X(v), Y(p.A0 + (p.AL - p.A0) * t), 4.5, { fill: '#fff', stroke: C.F });
    K(s, X(v), Y(p.B0 + (p.BL - p.B0) * t), 4.5, { fill: '#fff', stroke: C.F });
  });
  txt(s, x0 + b + 10, Y(p.AL) + 6, 'F_A', { fill: C.F, ...F });
  txt(s, x0 + b + 10, Y(p.BL) + 6, 'F_B', { fill: C.F, ...F });
  return gross(s, 18);
}
