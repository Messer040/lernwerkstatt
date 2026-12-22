// Bilder zu ap.ts (Lagerkräfte, Abgleich mit dem Arbeitsbuch Physik, 22.12.2026). Eigene Motive, nicht massstäblich.
// Referenzen: K0556 (Pleuelstange auf Schneide und Waage), K0552 (fahrbarer Drehkran). Kräfte magenta, Ersatzkraft violett, Längen blau.
import { C, LB, blatt, boden, el, gross, kiste, kraft, line, massH, mittellinie, resultierende, seil, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const HOF: A = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' };
const F = { 'font-weight': 700 };
const R = (s: S, x: number, y: number, w: number, h: number, a: A = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit, ...a }));
const K = (s: S, cx: number, cy: number, r: number, a: A = {}) =>
  s.append(el('circle', { cx, cy, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit, ...a }));
const dreieck = (s: S, x: number, y: number, h: number) =>
  s.append(el('polygon', { points: `${x},${y} ${x - h * 0.6},${y + h} ${x + h * 0.6},${y + h}`, fill: C.GESTELL, stroke: '#444', 'stroke-width': LB.breit }));

/** Zwei parallele Kräfte auf einer Platte und ihre Ersatzkraft. q = Lage der Ersatzkraft als Anteil des Abstands. */
export function ersatzkraft(q: number, o: { F1: string; F2: string; F: string; l: string; a: string }): S {
  const s = blatt(300, 'Zwei parallele Kräfte und die Ersatzkraft'), x1 = 130, x2 = 510, x = x1 + q * (x2 - x1), y = 150;
  R(s, 80, y, 480, 24);
  kraft(s, x1, y - 90, x1, y - 4, o.F1, x1 - 10, y - 62, { 'text-anchor': 'end' });
  kraft(s, x2, y - 90, x2, y - 4, o.F2, x2 + 10, y - 62);
  resultierende(s, x, y - 118, x, y - 5, o.F, x - 12, y - 96);
  s.lastElementChild!.setAttribute('text-anchor', 'end');
  massH(s, x1, x, y + 68, o.a, y + 26);
  massH(s, x1, x2, y + 108, o.l, y + 26);
  return gross(s, 18);
}

/** Pleuelstange: kleines Auge auf der festen Schneide A, grosses Auge auf der Schneide B mit Waage. xs = Lage von S (Anteil von A aus). */
export function pleuelwaage(o: { l: string; w: string; xs?: number; lab?: string; FG?: string; FA?: string; FB?: string }): S {
  const s = blatt(380, 'Pleuelstange auf Schneide und Waage'), xA = 150, xB = 490, y = 130;
  s.append(el('path', { d: `M${xA},${y - 20} L${xB},${y - 34} L${xB},${y + 34} L${xA},${y + 20} Z`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  K(s, xA, y, 34); K(s, xA, y, 17, { fill: '#fff' });
  K(s, xB, y, 58); K(s, xB, y, 36, { fill: '#fff' });
  mittellinie(s, xA - 48, y, xB + 72, y);
  mittellinie(s, xA, y - 46, xA, y + 46); mittellinie(s, xB, y - 70, xB, y + 70);
  dreieck(s, xA, y + 35, 34);
  R(s, xA - 45, y + 69, 90, 108, { fill: '#d8d0c0', stroke: '#777' });
  dreieck(s, xB, y + 59, 26);
  R(s, xB - 74, y + 85, 148, 58, { rx: 6, fill: '#e3e8ef' });
  R(s, xB - 52, y + 96, 104, 36, { rx: 3, fill: '#223', 'stroke-width': 1 });
  txt(s, xB, y + 121, o.w, { 'text-anchor': 'middle', fill: '#bdf5c0', ...F });
  R(s, xB - 74, y + 143, 148, 34, { fill: '#d8d0c0', stroke: '#777' });
  boden(s, 60, y + 177, 540, 10);
  txt(s, xA - 34, y + 62, 'A', { ...F, 'text-anchor': 'end' });
  txt(s, xB + 28, y + 80, 'B', F);
  massH(s, xA, xB, y + 226, o.l, y + 190);
  if (o.xs !== undefined) {
    const x = xA + o.xs * (xB - xA);
    K(s, x, y, 5, { fill: '#fff', stroke: C.R });
    txt(s, x - 10, y - 8, 'S', { fill: C.R, ...F, 'text-anchor': 'end' });
    kraft(s, x, y + 6, x, y + 84, o.FG, x - 10, y + 78, { 'text-anchor': 'end', ...HOF });
    massH(s, xA, x, 34, o.lab ?? 'x_s', y - 48, y - 8);
  }
  if (o.FA) kraft(s, xA - 62, y + 130, xA - 62, y + 74, o.FA, xA - 72, y + 158, { 'text-anchor': 'middle', ...HOF });
  if (o.FB) kraft(s, xB + 92, y + 130, xB + 92, y + 74, o.FB, xB + 104, y + 158, { 'text-anchor': 'middle', ...HOF });
  return gross(s, 18);
}

/** Fahrbarer Drehkran auf den Achsen A und B, Masse in m. Gewichte: 1 Ausleger, 2 Drehwerk, 3 Gegengewicht, 4 Fahrgestell. */
export function drehkran(o: { F: string; FA?: string; FB?: string }): S {
  const s = blatt(500, 'Fahrbarer Drehkran mit Last'), k = 60, X = (v: number) => 125 + v * k, y = 330;
  boden(s, 20, y, 600, 12);
  // Ausleger, dann Oberwagen und Fahrgestell
  const u = [X(-0.2), y - 122], sp = [X(7), 66];
  line(s, u[0], u[1], sp[0], sp[1], { stroke: C.STAHLRAND, 'stroke-width': 20 });
  line(s, u[0], u[1], sp[0], sp[1], { stroke: '#cfe0f3', 'stroke-width': 15 });
  line(s, X(2.1), y - 100, X(2.9), 66 + ((7 - 2.9) / 7.2) * (u[1] - 66), { stroke: '#667', 'stroke-width': 7 });
  R(s, X(-1.7), y - 148, 66, 62, { fill: '#8d99a6' });
  R(s, X(-0.6), y - 112, 176, 34, { fill: C.STAHL });
  R(s, X(1.0), y - 166, 62, 66, { rx: 6, fill: C.STAHL });
  R(s, X(1.15), y - 156, 40, 30, { rx: 3, fill: '#fff', 'stroke-width': 1.5 });
  R(s, X(1.0), y - 78, 70, 12, { fill: '#777' });
  R(s, X(-0.9), y - 66, 5 * k - 10, 26, { fill: C.GESTELL });
  for (const v of [0, 3]) { K(s, X(v), y - 24, 24, { fill: '#4b5563', stroke: '#222' }); K(s, X(v), y - 24, 9, { fill: '#dfe5ec', stroke: '#222' }); }
  // Last
  seil(s, sp[0], sp[1], X(7), y - 136);
  kiste(s, X(7) - 26, y - 136, 52, 44);
  kraft(s, X(7), y - 92, X(7), y - 34, o.F, X(7) + 8, y - 6, { 'text-anchor': 'middle', ...HOF });
  const gew = (v: number, y1: number, len: number, t: string, dx: number, anc = 'start') => {
    K(s, X(v), y1, 4.5, { fill: '#fff', stroke: C.R });
    kraft(s, X(v), y1 + 5, X(v), y1 + len, t, X(v) + dx, y1 + len - 4, { 'text-anchor': anc, ...HOF });
  };
  gew(4, 66 + (3 / 7.2) * (u[1] - 66), 66, 'F_G1', 10);
  gew(-0.3, y - 98, 46, 'F_G2', 10);
  gew(-1.2, y - 116, 72, 'F_G3', 0, 'middle');
  s.lastElementChild!.setAttribute('y', String(y - 24));
  gew(1.5, y - 54, 48, 'F_G4', 10);
  // Achskräfte
  kraft(s, X(0), y + 66, X(0), y + 14, o.FA ?? 'F_A', X(0) + 10, y + 60, HOF);
  kraft(s, X(3), y + 66, X(3), y + 14, o.FB ?? 'F_B', X(3) + 10, y + 60, HOF);
  txt(s, X(0) - 34, y + 34, 'A', { ...F, 'text-anchor': 'end' });
  txt(s, X(3) - 16, y + 34, 'B', { ...F, 'text-anchor': 'end' });
  // Masse unten in zwei Reihen, Lage der Gewichte
  const m1 = y + 104, m2 = y + 146;
  massH(s, X(-1.2), X(0), m1, '1,2', y + 14, y + 70);
  massH(s, X(0), X(1.5), m1, '1,5', y + 70, y + 14);
  massH(s, X(3), X(4), m1, '1', y + 70, y + 14);
  massH(s, X(-0.3), X(0), m2, '', y + 14, y + 70);
  txt(s, X(-0.3) - 10, m2 + 6, '0,3', { fill: C.L, 'text-anchor': 'end' });
  massH(s, X(0), X(3), m2, '3', y + 70, y + 70);
  massH(s, X(3), X(7), m2, '4', y + 70, y + 14);
  return gross(s, 18);
}

/** Träger mit Festlager A und Loslager B, schräge Last. winkel gegen die Waagrechte. */
export function schraeglast(p: { l: number; a: number; al: number }, o: { F: string; Fx?: string; Fy?: string; Ax?: string; Ay?: string; B?: string }): S {
  const s = blatt(370, 'Träger mit Festlager und Loslager, schräge Last'), xA = 150, xB = 500, y = 170, x = xA + (p.a / p.l) * (xB - xA), a = (p.al * Math.PI) / 180;
  R(s, xA - 28, y - 10, xB - xA + 56, 20);
  mittellinie(s, xA - 40, y, xB + 40, y);
  dreieck(s, xA, y + 10, 34);
  dreieck(s, xB, y + 10, 24);
  for (const d of [-9, 9]) K(s, xB + d, y + 39.5, 5, { fill: '#fff', stroke: '#444', 'stroke-width': 1.5 });
  boden(s, xA - 38, y + 44, 76, 10); boden(s, xB - 38, y + 45, 76, 10);
  txt(s, xA - 36, y + 34, 'A', { ...F, 'text-anchor': 'end' });
  txt(s, xB + 34, y + 34, 'B', F);
  const L = 116, ex = x - L * Math.cos(a), ey = y - 12 - L * Math.sin(a);
  kraft(s, ex, ey, x - 2, y - 13, o.F, o.Fx ? (ex + x) / 2 - 16 : ex - 8, o.Fx ? (ey + y) / 2 + 4 : ey + 2, { 'text-anchor': 'end', ...HOF });
  if (o.Fx) {
    kraft(s, ex, ey, x - 3, ey, o.Fx, (ex + x) / 2, ey - 12, { 'text-anchor': 'middle', ...HOF });
    kraft(s, x + 4, ey, x + 4, y - 13, o.Fy, x + 16, (ey + y) / 2, HOF);
  } else {
    line(s, x - 108, y - 13, x, y - 13, { stroke: C.GRAU });
    s.append(el('path', { d: `M${x - 62},${y - 13} A62,62 0 0 1 ${x - 62 * Math.cos(a)},${y - 13 - 62 * Math.sin(a)}`, fill: 'none', stroke: C.INK }));
    txt(s, x - 70, y - 24, `${p.al}°`, { 'text-anchor': 'end', ...HOF });
  }
  if (o.Ay) kraft(s, xA, y + 116, xA, y + 60, o.Ay, xA + 10, y + 98, HOF);
  if (o.Ax) kraft(s, xA - 34, y, xA - 104, y, o.Ax, xA - 40, y - 26, { 'text-anchor': 'end', ...HOF });
  if (o.B) kraft(s, xB, y + 116, xB, y + 60, o.B, xB + 10, y + 98, HOF);
  massH(s, xA, x, y + 152, String(p.a), o.Ay ? y + 120 : y + 58, y + 14);
  massH(s, xA, xB, y + 186, String(p.l), o.Ay ? y + 120 : y + 58, o.B ? y + 120 : y + 58);
  return gross(s, 18);
}
