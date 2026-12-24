// Bilder zu abwechslung.ts (Abwechslung Runde 1, 22.12.2026). Eigene Motive.
// Referenzen im Bildkatalog: K0438 (Federkennlinie), K0604 (Rollbahn), K0484 (Scheibenbremse).
import { C, blatt, boden, el, geschw, gross, kraft, line, massH, massV, ref, txt } from '../../../core/draw/svg';
import { breite } from '../bild-hilfe';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const T = 17; // Schrift, am Handy (390 px) über 9 px
const HALO = { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };
const mitte = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'text-anchor': 'middle', 'font-size': T, ...o });

/** Feder als Zickzack-Sinnbild von (x1|y1) nach (x2|y2), mit geraden Enden. */
function feder(s: S, x1: number, y1: number, x2: number, y2: number, b = 15, n = 10) {
  const L = Math.hypot(x2 - x1, y2 - y1), e = [(x2 - x1) / L, (y2 - y1) / L], q = [-e[1], e[0]], r = 12;
  const P = (t: number, w: number) => `${x1 + e[0] * t + q[0] * w},${y1 + e[1] * t + q[1] * w}`;
  const p = [P(0, 0), P(r, 0)];
  for (let i = 0; i < n; i++) p.push(P(r + ((L - 2 * r) * (i + 0.5)) / n, i % 2 ? b : -b));
  p.push(P(L - r, 0), P(L, 0));
  s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
}

/** Zugfeder unbelastet und belastet: Länge L_0, Federweg s, Länge L. */
export function federLaenge(p: { L0: number; s: number }, o: { L0: string; s: string; L: string; F: string }) {
  const s = blatt(320, 'Zugfeder unbelastet und belastet'), k = Math.min(430 / (p.L0 + p.s), 1.3), x0 = 70;
  const x1 = x0 + p.L0 * k, x2 = x1 + p.s * k;
  boden(s, x0 - 22, 50, 22, 190);
  massH(s, x0, x1, 36, o.L0, 66, 66, { aussen: x1 - x0 < breite(o.L0, T) + 6 });
  feder(s, x0, 80, x1, 80);
  mitte(s, x1 + 80, 86, 'unbelastet', { fill: C.GRAU });
  massH(s, x1, x2, 146, '', 84, 192);
  txt(s, x2 + 10, 152, o.s, { fill: C.L, 'font-size': T });
  feder(s, x0, 208, x2, 208);
  kraft(s, x2, 208, Math.min(x2 + 70, 600), 208, o.F, x2 + 6, 240, HALO);
  massH(s, x0, x2, 286, o.L, 226, 214);
  return gross(s, T);
}

/** Drei Federanordnungen: 1 parallel, 2 in Reihe, 3 zwei parallel und eine in Reihe dazu. */
export function anordnungen(o: { F: string; R: string }) {
  const s = blatt(330, 'Drei Anordnungen mit gleichen Federn');
  const decke = (x: number, w: number, n: string) => { boden(s, x - w / 2, 48, w, 14); mitte(s, x, 36, n, { 'font-weight': 700, 'font-size': 20 }); };
  const steg = (x: number) => s.append(el('rect', { x: x - 44, y: 142, width: 88, height: 8, fill: C.GESTELL, stroke: '#555' }));
  const zug = (x: number, y: number) => { s.append(el('circle', { cx: x, cy: y, r: 4, fill: '#fff', stroke: C.INK })); kraft(s, x, y + 4, x, y + 58, o.F, x + 12, y + 46); };
  const paar = (x: number) => { [x - 30, x + 30].forEach((q) => feder(s, q, 62, q, 142, 13, 8)); steg(x); };
  decke(120, 120, '1'); paar(120); zug(120, 150);
  decke(320, 60, '2'); feder(s, 320, 62, 320, 142, 13, 8); feder(s, 320, 142, 320, 222, 13, 8); s.append(el('circle', { cx: 320, cy: 142, r: 3.5, fill: '#fff', stroke: C.INK })); zug(320, 222);
  decke(510, 120, '3'); paar(510); feder(s, 510, 150, 510, 230, 13, 8); zug(510, 230);
  txt(s, 30, 318, `jede Feder: ${o.R}`, { 'font-size': T });
  return gross(s, T);
}

/** Messpunkte einer Zugfeder im F-s-Diagramm mit Ausgleichsgerade. ab = Index des ersten Punkts neben der Geraden. */
export function messpunkte(pts: [number, number][], ab: number) {
  const s = blatt(330, 'Federkennlinie aus der Messreihe'), x0 = 90, y0 = 270, w = 440, h = 200;
  const sm = Math.max(...pts.map((p) => p[0])) * 1.05, Fm = Math.max(...pts.map((p) => p[1])) * 1.1;
  const X = (v: number) => x0 + (v / sm) * w, Y = (v: number) => y0 - (v / Fm) * h;
  line(s, x0, y0, x0 + w + 24, y0, { 'marker-end': ref(s, 'D') });
  line(s, x0, y0, x0, y0 - h - 24, { 'marker-end': ref(s, 'D') });
  const a = pts[ab - 1], R = a[1] / a[0], F1 = pts[pts.length - 1][1];
  line(s, x0, y0, X(a[0]), Y(a[1]), { stroke: C.STAHLRAND, 'stroke-width': 3 });
  line(s, X(a[0]), Y(a[1]), X(F1 / R), Y(F1), { stroke: C.STAHLRAND, 'stroke-width': 2, 'stroke-dasharray': '7 5' });
  s.append(el('polyline', { points: pts.slice(ab - 1).map((p) => `${X(p[0])},${Y(p[1])}`).join(' '), fill: 'none', stroke: C.F, 'stroke-width': 2.5 }));
  pts.forEach((p, i) => s.append(el('circle', { cx: X(p[0]), cy: Y(p[1]), r: 5.5, fill: i >= ab ? C.F : C.STAHLRAND })));
  txt(s, x0 + 12, y0 - h - 10, 'F in N', { fill: C.F, 'font-weight': 600, 'font-size': T });
  txt(s, x0 + w + 24, y0 + 28, 's in mm', { fill: C.L, 'font-weight': 600, 'font-size': T, 'text-anchor': 'end' });
  txt(s, X(a[0] * 0.5) + 16, Y(a[1] * 0.5) + 16, 'Gerade: F = R · s', { 'font-size': T });
  txt(s, x0 + w + 24, Y(a[1] * 0.72), 'überdehnt', { fill: C.F, 'font-size': T, 'text-anchor': 'end', 'font-weight': 600 });
  txt(s, x0 - 8, y0 + 22, '0', { 'font-size': T, 'text-anchor': 'end' });
  return gross(s, T);
}

/** Energie-Balken: unten W_p (hell), oben W_k (dunkel). p, k in px. Kleine Anteile werden aussen beschriftet. */
function balken(s: S, x: number, yB: number, p: number, k: number, name: string, unter?: string) {
  const b = 54;
  if (p > 0) s.append(el('rect', { x, y: yB - p, width: b, height: p, fill: '#fbd9c4', stroke: C.V, 'stroke-width': 1.5 }));
  if (k > 0) s.append(el('rect', { x, y: yB - p - k, width: b, height: Math.max(k, 3), fill: C.V, stroke: C.V, 'stroke-width': 1.5 }));
  if (p >= 26) mitte(s, x + b / 2, yB - p / 2 + 6, 'W_p', { fill: C.INK });
  if (k >= 26) mitte(s, x + b / 2, yB - p - k / 2 + 6, 'W_k', { fill: '#fff' });
  else if (k > 0) mitte(s, x + b / 2, yB - p - k - 8, 'W_k', { fill: C.V, 'font-weight': 600 });
  mitte(s, x + b / 2, yB + 22, name, { 'font-weight': 700 });
  if (unter) mitte(s, x + b / 2, yB + 44, unter, { fill: C.V, 'font-weight': 600 });
}

/**
 * Bahn A – B – C mit kleinem Wagen, darunter Energie-Balken. h1 = A über B, h2 = C über B (massstäblich).
 * Referenz K0604 (Profil mit Senke B und Plateau C), eigenes Motiv: Wagen statt Kugel.
 */
export function rollbahn(p: { h1: number; h2: number }, o: { h1: string; h2: string; v1: string }, bars: { p: number; k: number; name: string; unter?: string }[], titel: string) {
  const s = blatt(520, 'Rollbahn mit den Punkten A, B und C'), yB = 240, H = 150, y1 = yB - H, y2 = yB - (H * p.h2) / p.h1;
  const bahn = `M20,${y1} L150,${y1} C225,${y1} 235,${yB} 320,${yB} C395,${yB} 400,${y2} 470,${y2} L620,${y2}`;
  s.append(el('path', { d: `${bahn} L620,${yB + 26} L20,${yB + 26} Z`, fill: '#e9e2d3', stroke: 'none' }));
  s.append(el('path', { d: bahn, fill: 'none', stroke: C.INK, 'stroke-width': 3 }));
  line(s, 40, yB, 600, yB, { stroke: '#777', 'stroke-dasharray': '6 4' });
  // Wagen in A
  s.append(el('rect', { x: 102, y: y1 - 34, width: 56, height: 22, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  [116, 144].forEach((x) => s.append(el('circle', { cx: x, cy: y1 - 8, r: 7, fill: '#444' })));
  geschw(s, 164, y1 - 24, 224, y1 - 24, o.v1, 232, y1 - 18, { 'font-size': T });
  ([[130, y1, 'A', 24], [320, yB, 'B', -14], [500, y2, 'C', -14]] as [number, number, string, number][]).forEach(([x, y, n, dy]) => {
    s.append(el('circle', { cx: x, cy: y, r: 5, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    mitte(s, x, y + dy, n, { 'font-weight': 700, 'font-size': 20 });
  });
  massV(s, y1, yB, 60, o.h1, 60);
  massV(s, y2, yB, 590, '', 590);
  txt(s, 580, (y2 + yB) / 2 + 6, o.h2, { fill: C.L, 'text-anchor': 'end', 'font-size': T });
  const g = 640 / (bars.length + 1);
  mitte(s, 320, 296, titel, { 'font-weight': 600 });
  line(s, 60, 470, 580, 470, { stroke: C.INK, 'stroke-width': 1.5 });
  bars.forEach((b, i) => balken(s, g * (i + 1) - 27, 470, b.p, b.k, b.name, b.unter));
  return gross(s, T);
}

/** Kleiner Pkw, x0 = linke Kante, yG = Boden (Breite 150). */
function pkw(s: S, x0: number, yG: number, dreh = 0) {
  const g = el('g', dreh ? { transform: `rotate(${dreh} ${x0 + 75} ${yG})` } : {});
  g.append(el('path', { d: `M${x0},${yG - 14} V${yG - 34} Q${x0 + 4},${yG - 42} ${x0 + 30},${yG - 44} L${x0 + 52},${yG - 64} H${x0 + 98} L${x0 + 122},${yG - 44} Q${x0 + 148},${yG - 40} ${x0 + 150},${yG - 14} Z`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  [x0 + 32, x0 + 118].forEach((x) => { g.append(el('circle', { cx: x, cy: yG - 13, r: 13, fill: '#444' })); g.append(el('circle', { cx: x, cy: yG - 13, r: 5, fill: '#ccc' })); });
  s.append(g);
}

/** Lösungsskizze Vollbremsung: Bewegungsenergie geht als Wärme in vier Bremsscheiben. */
export function bremswaerme(o: { v: string; Wk: string; Q: string; m: string }) {
  const s = blatt(260, 'Bewegungsenergie wird Wärme in vier Bremsscheiben');
  boden(s, 20, 170, 220, 12);
  pkw(s, 40, 170);
  geschw(s, 60, 84, 150, 84, o.v, 60, 70, { 'font-size': T });
  mitte(s, 125, 212, o.Wk, { fill: C.V, 'font-weight': 600 });
  s.append(el('polygon', { points: '256,118 330,118 330,104 362,130 330,156 330,142 256,142', fill: C.V }));
  mitte(s, 308, 92, 'Bremsen', {});
  [[430, 80], [550, 80], [430, 180], [550, 180]].forEach(([x, y]) => {
    s.append(el('circle', { cx: x, cy: y, r: 40, fill: '#f3a27c', stroke: '#8a3a1a', 'stroke-width': 2 }));
    s.append(el('circle', { cx: x, cy: y, r: 19, fill: '#c9ced6', stroke: '#555', 'stroke-width': 1.5 }));
    s.append(el('circle', { cx: x, cy: y, r: 7, fill: '#fff', stroke: '#555' }));
    for (let i = 0; i < 5; i++) s.append(el('circle', { cx: x + 13 * Math.cos((i * 2 * Math.PI) / 5), cy: y + 13 * Math.sin((i * 2 * Math.PI) / 5), r: 2.2, fill: '#fff', stroke: '#555', 'stroke-width': 0.8 }));
  });
  mitte(s, 490, 24, o.m, {});
  mitte(s, 490, 248, o.Q, { fill: C.V, 'font-weight': 600 });
  return gross(s, T);
}

/** Lösungsskizze: Pkw rollt im Leerlauf eine Rampe hinauf. */
export function rampe(o: { v1: string; v2: string; h: string; l: string }) {
  const s = blatt(270, 'Pkw rollt eine Rampe hinauf'), yG = 210, x1 = 210, x2 = 430, yO = 130, w = (-Math.atan2(yG - yO, x2 - x1) * 180) / Math.PI;
  s.append(el('polygon', { points: `10,${yG} ${x1},${yG} ${x2},${yO} 600,${yO} 600,${yG + 16} 10,${yG + 16}`, fill: ref(s, 'hat'), stroke: '#555' }));
  pkw(s, 30, yG);
  pkw(s, 436, yO);
  geschw(s, 60, 126, 160, 126, o.v1, 60, 112, { 'font-size': T });
  geschw(s, 470, 46, 540, 46, o.v2, 470, 32, { 'font-size': T });
  massV(s, yO, yG, 628, o.h, 600);
  txt(s, 306, 158, o.l, { fill: C.L, 'font-size': T, 'text-anchor': 'middle', transform: `rotate(${w} 306 158)` });
  return gross(s, 18); // breites Bild, sonst unter 9 px
}
