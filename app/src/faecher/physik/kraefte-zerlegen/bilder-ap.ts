// Bilder zu z28–z30 (Abgleich mit dem Arbeitsbuch Physik, 22.12.2026). Eigene Motive.
// Referenz Bildkatalog: K0774 (Kräfteskizze schiefe Ebene), K0557/K0559 (Dachbinder), K0425.
import { C, LB, blatt, bolzen, boden, el, kraft, line, ref, seil, stab, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';

type S = SVGSVGElement;
const rad = (a: number) => (a * Math.PI) / 180;

/** Diagramm: Anzeige eines Kraftmessers über dem Winkel zwischen den Seilen, mit Messpunkten. */
export function kurve(F: number, winkel: number[]) {
  const s = blatt(380, 'Seilkraft über dem Winkel');
  const x0 = 90, y0 = 320, X = (a: number) => x0 + a * 2.7, max = 3, Y = (v: number) => y0 - (v / max) * 250;
  for (let k = 0.5; k <= 3; k += 0.5) {
    line(s, x0, Y(k), X(180), Y(k), { stroke: '#dfe3e8' });
    txt(s, x0 - 8, Y(k) + 6, fmt(k * F), { 'font-size': 18, 'text-anchor': 'end' });
  }
  [0, 60, 90, 120, 180].forEach((a) => { line(s, X(a), y0, X(a), y0 + 6); txt(s, X(a), y0 + 26, `${a}°`, { 'font-size': 18, 'text-anchor': 'middle' }); });
  line(s, x0, y0, X(186), y0, { 'stroke-width': LB.breit });
  line(s, x0, y0, x0, 50, { 'stroke-width': LB.breit });
  txt(s, 20, 32, 'F_S in N', { 'font-size': 18, fill: C.F, 'font-weight': 600 });
  txt(s, X(180), y0 + 48, 'Winkel α', { 'font-size': 18, 'text-anchor': 'end' });
  const pts: string[] = [];
  for (let a = 0; a <= 160; a += 2) pts.push(`${X(a).toFixed(1)},${Y(0.5 / Math.cos(rad(a / 2))).toFixed(1)}`);
  s.append(el('polyline', { points: pts.join(' '), fill: 'none', stroke: C.F, 'stroke-width': 3 }));
  line(s, x0, Y(1), X(180), Y(1), { stroke: C.GRAU, 'stroke-dasharray': '6 4', 'stroke-width': 1.5 });
  txt(s, x0 + 12, Y(1) - 8, 'ganze Last', { 'font-size': 18, fill: C.GRAU });
  winkel.filter((a) => a <= 160).forEach((a) => s.append(el('circle', { cx: X(a), cy: Y(0.5 / Math.cos(rad(a / 2))), r: 6, fill: '#fff', stroke: C.F, 'stroke-width': 2.5 })));
  return s;
}

// ---------- Fass auf der Rampe, waagrecht gehalten ----------
export const FASS_R = 52;
/** Lage von Fassmitte M, Auflagepunkt P und Seilbefestigung Q. */
export function fassLage(al: number) {
  const a = rad(al), xT = 430, yT = 215, d = 45; // d = Abstand Auflagepunkt bis Rampenkante
  const P: [number, number] = [xT - d * Math.cos(a), yT + d * Math.sin(a)];
  const M: [number, number] = [P[0] - FASS_R * Math.sin(a), P[1] - FASS_R * Math.cos(a)];
  return { xT, yT, P, M, Q: [M[0] + FASS_R, M[1]] as [number, number] };
}
export function fassRampe(al: number) {
  const s = blatt(400, 'Fass auf einer Rampe, mit waagrechtem Seil gehalten');
  const { xT, yT, M } = fassLage(al), yu = 370, xu = xT - (yu - yT) / Math.tan(rad(al));
  s.append(el('polygon', { points: `${xu},${yu} ${xT},${yT} 620,${yT} 620,${yu}`, fill: ref(s, 'hat'), stroke: '#555', 'stroke-width': LB.breit }));
  // Pfosten mit Seil
  s.append(el('rect', { x: 570, y: 120, width: 20, height: yT - 120, fill: C.GESTELL, stroke: '#555', 'stroke-width': LB.breit }));
  seil(s, M[0], M[1], 570, M[1]);
  s.append(el('circle', { cx: M[0], cy: M[1], r: FASS_R, fill: C.HOLZ, stroke: C.INK, 'stroke-width': LB.breit }));
  s.append(el('circle', { cx: M[0], cy: M[1], r: FASS_R - 8, fill: 'none', stroke: '#9a7b2f' }));
  bolzen(s, M[0], M[1]);
  // Winkel an der Rampe unten
  const r = 90;
  line(s, xu, yu, xu + 130, yu, { stroke: C.INK });
  s.append(el('path', { d: `M${xu + r},${yu} A${r},${r} 0 0 0 ${xu + r * Math.cos(rad(al))},${yu - r * Math.sin(rad(al))}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
  txt(s, xu + 18, yu + 27, `α = ${al}°`, { 'font-size': 24 });
  txt(s, 566, M[1] - 10, 'Seil', { 'font-size': 24, 'text-anchor': 'end' });
  return s;
}
/** Kraftpfeil in die Gruppe g (für die Vorschau beim Setzen). Richtung in Grad, math. positiv. */
export function pfeil(g: SVGGElement, x: number, y: number, ang: number, len: number, lab?: string, dx = 10, dy = 0) {
  const s = g.closest('svg') as S, ex = x + len * Math.cos(rad(ang)), ey = y - len * Math.sin(rad(ang));
  g.append(el('line', { x1: x, y1: y, x2: ex, y2: ey, stroke: C.F, 'stroke-width': 4, 'marker-end': ref(s, 'F') }));
  if (lab) { txt(s, ex + dx, ey + dy, lab, { fill: C.F, 'font-weight': 600, 'font-size': 26 }); g.append(s.lastChild!); }
}

// ---------- Dachbinder, Knoten A ----------
/** al = Neigung Stab I (Sparren), be = Neigung Stab II zur Waagrechten. */
export function dachbinder(p: { FA: number; al: number; be: number }) {
  const s = blatt(400, 'Dachbinder mit Knoten A');
  const h = 205, xA = 90, xm = 320, y = 310;
  const hD = Math.min(h, (xm - xA) * Math.tan(rad(p.al))), b = hD / Math.tan(rad(p.al)); // halbe Spannweite
  const A = [xm - b, y], B2 = [xm + b, y], D = [xm, y - hD], Cc = [xm, y - b * Math.tan(rad(p.be))];
  stab(s, A[0], A[1], D[0], D[1], 9); stab(s, B2[0], B2[1], D[0], D[1], 9);
  stab(s, A[0], A[1], Cc[0], Cc[1], 9); stab(s, B2[0], B2[1], Cc[0], Cc[1], 9); stab(s, Cc[0], Cc[1], D[0], D[1], 9);
  boden(s, B2[0] - 34, y + 22, 68, 12);
  s.append(el('polygon', { points: `${B2[0]},${y} ${B2[0] - 16},${y + 22} ${B2[0] + 16},${y + 22}`, fill: C.GESTELL, stroke: '#555' }));
  // Knoten A: Auflagerkraft statt Lager (freigemacht)
  line(s, A[0], y, A[0] + 178, y, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  const bogen = (r: number, w: number, lab: string, rt: number, wt: number) => {
    s.append(el('path', { d: `M${A[0] + r},${y} A${r},${r} 0 0 0 ${A[0] + r * Math.cos(rad(w))},${y - r * Math.sin(rad(w))}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.3 }));
    txt(s, A[0] + rt * Math.cos(rad(wt)), y - rt * Math.sin(rad(wt)) + 6, lab, { 'font-size': 18 });
  };
  bogen(72, p.al, `${p.al}°`, 78, p.be + (p.al - p.be) * 0.42);
  bogen(150, p.be, `β`, 158, p.be / 2);
  [A, B2, D, Cc].forEach((q) => bolzen(s, q[0], q[1]));
  s.append(el('circle', { cx: A[0], cy: A[1], r: 17, fill: 'none', stroke: C.V, 'stroke-width': 2.5 }));
  kraft(s, A[0], y + 78, A[0], y + 20, `F_A = ${fmt(p.FA)} kN`, A[0] + 14, y + 66, { 'font-size': 19 });
  kraft(s, D[0], D[1] - 66, D[0], D[1] - 10, 'F', D[0] + 12, D[1] - 40, { 'font-size': 19 });
  txt(s, A[0] - 26, y - 14, 'A', { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle' });
  txt(s, (A[0] + D[0]) / 2 - 14, (A[1] + D[1]) / 2 - 10, 'I', { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'end' });
  txt(s, A[0] + b * 0.78, y - b * 0.78 * Math.tan(rad(p.be)) - 14, 'II', { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle' });
  txt(s, 20, 34, `β = ${fmt(p.be)}°`, { 'font-size': 19 });
  return s;
}
