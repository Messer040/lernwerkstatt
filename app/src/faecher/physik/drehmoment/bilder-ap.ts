// Bilder zu ap.ts (Abgleich Arbeitsbuch Physik, 22.12.2026). Eigene Motive.
// Referenzen im Bildkatalog: K0463 (Pedal mit Druckzylinder), K0457 (Endschalter), K0470 (Bundbuchse im Schnitt).
import { C, LB, blatt, boden, bolzen, drehbock, el, gross, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { freistellen } from '../bild-hilfe';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const T = 18;
const HALO: A = { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };
const R = (s: S, x: number, y: number, w: number, h: number, a: A = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit, ...a }));

/** Fusspedal einer Nietpresse: Drehpunkt links, Druckstange nahe am Drehpunkt, schräge Fusskraft rechts. */
export function fusspedal(p: { r1: number; r2: number; phi: number }, o: { r1: string; r2: string; F1: string; F2: string; phi: string; r0?: string }): S {
  const s = blatt(430, 'Fusspedal mit schräger Fusskraft und Druckstange'), k = 320 / p.r1, xD = 90, y = 200, x2 = xD + p.r2 * k, x1 = xD + p.r1 * k;
  drehbock(s, xD, y, 90);
  boden(s, xD - 44, y + 90, 88, 12);
  // Zylinder mit Kolben und Druckstange
  R(s, x2 - 8, y, 16, 100, { fill: '#c9d6e6' });
  R(s, x2 - 34, y + 104, 68, 80, { fill: '#eef1f5', stroke: '#555' });
  R(s, x2 - 32, y + 100, 64, 22, { fill: C.GESTELL, stroke: '#555' });
  // Hebel und Trittplatte
  R(s, xD - 14, y - 9, x1 - xD + 34, 18, { rx: 9 });
  R(s, x1 - 40, y - 17, 80, 8, { fill: '#8a5a3a', stroke: '#5b3a24' });
  bolzen(s, xD, y);
  bolzen(s, x2, y);
  txt(s, xD - 30, y - 16, 'D', { 'font-weight': 700, 'font-size': T });
  // Kräfte
  const a = (p.phi * Math.PI) / 180, L = 120, yA = y - 18;
  line(s, x1, yA, x1, yA - 140, { stroke: '#777', 'stroke-dasharray': '5 4' });
  kraft(s, x1 + L * Math.sin(a), yA - L * Math.cos(a), x1, yA, o.F1, x1 + L * Math.sin(a) + 10, yA - L * Math.cos(a) + 4, HALO);
  s.append(el('path', { d: `M${x1},${yA - 84} A84,84 0 0 1 ${x1 + 84 * Math.sin(a)},${yA - 84 * Math.cos(a)}`, fill: 'none', stroke: C.L, 'stroke-width': 1.4 }));
  txt(s, x1 - 10, yA - 104, o.phi, { fill: C.L, 'font-size': T, 'text-anchor': 'end' });
  kraft(s, x2 + 48, y + 80, x2 + 48, y + 18, o.F2, x2 + 60, y + 60);
  massH(s, xD, x2, y - 40, o.r2, y - 8, y - 8, { aussen: true });
  massH(s, xD, x1, y - 78, o.r1, y - 8, y - 18);
  if (o.r0) {
    // Wirkungslinie über die Trittplatte hinaus, wirksamer Hebelarm rechtwinklig dazu
    const h = (x1 - xD) * Math.cos(a), fx = xD + h * Math.cos(a), fy = y + h * Math.sin(a), dy = fy - yA;
    line(s, x1, yA, x1 - dy * Math.tan(a) - 14 * Math.sin(a), fy + 14 * Math.cos(a), { stroke: C.F, 'stroke-dasharray': '7 5' });
    line(s, xD, y, fx, fy, { stroke: C.L, 'stroke-width': 2.4 });
    txt(s, x2 + 42, fy + 34, o.r0, { fill: C.L, 'font-size': T, ...HALO });
    freistellen(s, o.F2); // der Hebelarm läuft dahinter durch
  }
  return gross(s, T);
}

/** Endschalter mit einseitigem Hebel: alte Länge gestrichelt, neue Länge voll. */
export function endschalter(p: { a: number; l: number; l2: number }, o: { a: string; l: string; l2: string; F1: string; F2: string }): S {
  const s = blatt(320, 'Endschalter: Hebel gekürzt'), k = 420 / p.l, xD = 110, y = 130, xa = xD + p.a * k, x2 = xD + p.l2 * k, x1 = xD + p.l * k;
  R(s, 70, y + 30, 270, 84, { fill: '#cfe3d2', stroke: '#4a6b50' });
  drehbock(s, xD, y, 30);
  R(s, xa - 6, y + 6, 12, 24, { fill: '#e8e8ee', stroke: '#555' });
  R(s, x2, y - 6, x1 - x2, 12, { fill: '#fff', stroke: C.STAHLRAND, 'stroke-dasharray': '5 4', 'stroke-width': 1.4 });
  R(s, xD - 8, y - 6, x2 - xD + 8, 12);
  bolzen(s, xD, y);
  txt(s, xD - 34, y + 4, 'D', { 'font-weight': 700, 'font-size': T });
  kraft(s, xa, y + 96, xa, y + 32, o.F1, xa + 12, y + 90);
  kraft(s, x2, y + 8, x2, y + 70, o.F2, x2 + 16, y + 62);
  massH(s, xD, xa, y - 32, o.a, y - 8, y - 8, { aussen: true });
  massH(s, xD, x1, y - 76, o.l, y - 8, y - 8);
  massH(s, xD, x2, y + 160, o.l2, y + 30, y + 8);
  return gross(s, T);
}

/** Bundbuchse im Vollschnitt, liegende Achse, Bund links. Mit Kanten an den Stirnseiten (docs/ZEICHENNORM.md). */
export function bundbuchse(p: { D1: number; D2: number; d: number; b: number; L: number }, o: { xs?: string } = {}): S {
  const s = blatt(430, 'Bundbuchse im Schnitt mit Teilvolumen'), k = Math.min(330 / p.L, 230 / p.D1), x0 = 130, cy = 180;
  const xb = x0 + p.b * k, xE = x0 + p.L * k, Y = (d: number) => (d * k) / 2;
  const hat = ref(s, 'hat'), rand: A = { fill: hat, stroke: C.INK, 'stroke-width': LB.breit };
  for (const z of [-1, 1]) {
    const q = (x: number, d: number) => `${x},${cy + z * Y(d)}`;
    s.append(el('polygon', { points: [q(x0, p.d), q(x0, p.D1), q(xb, p.D1), q(xb, p.D2), q(xE, p.D2), q(xE, p.d)].join(' '), ...rand }));
  }
  // Stirnkanten über der Bohrung
  for (const x of [x0, xE]) line(s, x, cy - Y(p.d), x, cy + Y(p.d), { 'stroke-width': LB.breit });
  mittellinie(s, x0 - 24, cy, xE + 24, cy);
  // Trennung der Teilvolumen
  line(s, xb, cy - Y(p.D2), xb, cy + Y(p.D2), { stroke: C.R, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
  txt(s, xb + 12, cy - Y(p.D1) + 4, 'V_1', { fill: C.R, 'font-weight': 700, 'font-size': 20 });
  line(s, xb + 10, cy - Y(p.D1) + 2, xb - (p.b * k) / 2, cy - Y(p.D1) + 14, { stroke: C.R });
  const xV = (xb + xE) / 2 + 20;
  txt(s, xV, cy - Y(p.D2) - 16, 'V_2', { fill: C.R, 'font-weight': 700, 'font-size': 20 });
  line(s, xV - 2, cy - Y(p.D2) - 12, xV - 16, cy - Y((p.D2 + p.d) / 2), { stroke: C.R });
  massV(s, cy - Y(p.D1), cy + Y(p.D1), x0 - 42, `⌀${p.D1}`, x0);
  massV(s, cy - Y(p.d), cy + Y(p.d), xE + 48, `⌀${p.d}`, xE);
  massV(s, cy - Y(p.D2), cy + Y(p.D2), xE + 92, `⌀${p.D2}`, xE);
  const yU = cy + Y(p.D1);
  massH(s, x0, xb, yU + 34, '', yU, yU);
  txt(s, xb + 10, yU + 40, String(p.b), { fill: C.L, 'font-size': T });
  massH(s, x0, xE, yU + 74, String(p.L), yU, cy + Y(p.D2));
  if (o.xs) {
    const A1 = p.D1 ** 2 - p.d ** 2, A2 = p.D2 ** 2 - p.d ** 2, V1 = A1 * p.b, V2 = A2 * (p.L - p.b);
    const xS = x0 + ((V1 * p.b) / 2 + V2 * (p.b + (p.L - p.b) / 2)) / (V1 + V2) * k;
    s.append(el('circle', { cx: xS, cy, r: 6, fill: '#fff', stroke: C.R, 'stroke-width': 2.4 }));
    txt(s, xS + 10, cy - 10, 'S', { fill: C.R, 'font-weight': 700, 'font-size': 20, ...HALO });
    line(s, xS, cy + 6, xS, cy + 30, { stroke: C.L });
    line(s, x0, cy + 24, xS, cy + 24, { stroke: C.L, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, (x0 + xS) / 2, cy + 46, o.xs, { fill: C.L, 'font-size': T, 'text-anchor': 'middle', ...HALO });
  }
  return gross(s, T);
}
