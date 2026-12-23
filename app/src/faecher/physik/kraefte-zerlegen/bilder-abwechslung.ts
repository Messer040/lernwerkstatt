// Bilder zu «Abwechslung Runde 2», Kapitel Kräfte zerlegen (z32–z35). Eigene Motive.
// Referenzen Bildkatalog: K0505/K0506 (Keil und Krafteck), K0435 (Kranausleger), TB S. 228 (Ringschraube, zweisträngig).
import { C, LB, blatt, boden, bolzen, el, kraft, kraftWinkel, line, mittellinie, seil, stab, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type V = [number, number];
const T = { 'font-size': 20 };
const rad = (a: number) => (a * Math.PI) / 180;
const GR = { stroke: C.GRAU, 'stroke-dasharray': '5 4' };

/** Winkelbogen um m von a0 bis a1 (Grad, math. positiv, a1 > a0) mit Text. */
function bogen(s: S, m: V, r: number, a0: number, a1: number, lab: string, rt = r + 24) {
  const P = (a: number, k: number): V => [m[0] + k * Math.cos(rad(a)), m[1] - k * Math.sin(rad(a))];
  const [x0, y0] = P(a0, r), [x1, y1] = P(a1, r), [tx, ty] = P((a0 + a1) / 2, rt);
  s.append(el('path', { d: `M${x0},${y0} A${r},${r} 0 0 0 ${x1},${y1}`, fill: 'none', stroke: C.INK }));
  txt(s, tx, ty + 7, lab, { ...T, 'text-anchor': 'middle' });
}

/** Meissel als Keil: links Lageplan mit F und den zwei Normalkräften, rechts das geschlossene Krafteck. */
export function keilKrafteck(be: number, o: { F: string; FN: string }) {
  const s = blatt(430, 'Keil und Krafteck');
  const h = rad(be / 2);
  // Lageplan
  const xs = 160, yo = 120, yu = 330, b = (yu - yo) * Math.tan(h);
  s.append(el('polygon', { points: `${xs - b},${yo} ${xs + b},${yo} ${xs},${yu}`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  mittellinie(s, xs, yo - 14, xs, yu + 14);
  kraft(s, xs, yo - 78, xs, yo - 3, o.F, xs + 12, yo - 48, T);
  const ym = yo + 80, bm = (yu - ym) * Math.tan(h);
  kraft(s, xs - bm - 84 * Math.cos(h), ym + 84 * Math.sin(h), xs - bm - 2, ym + 1, 'F_N', xs - bm - 84 * Math.cos(h) - 4, ym + 84 * Math.sin(h) + 28, T);
  kraft(s, xs + bm + 84 * Math.cos(h), ym + 84 * Math.sin(h), xs + bm + 2, ym + 1, 'F_N', xs + bm + 84 * Math.cos(h) - 18, ym + 84 * Math.sin(h) + 28, T);
  bogen(s, [xs, yu], 74, 90 - be / 2, 90 + be / 2, '', 90);
  txt(s, xs + 46, yu + 6, 'β', T);
  line(s, xs + 42, yu - 6, xs + 6, yu - 66, { stroke: C.GRAU });
  txt(s, xs, 400, 'Lageplan', { ...T, 'text-anchor': 'middle', fill: C.GRAU });
  // Krafteck: F nach unten, F_N nach rechts oben, F_N nach links oben
  const L = Math.min(190 / Math.cos(h), 250 / (2 * Math.sin(h))), F = 2 * L * Math.sin(h), x0 = 380, ya = 215 - F / 2, ye = 215 + F / 2, xs2 = x0 + L * Math.cos(h);
  line(s, x0, 215, xs2, 215, GR);
  kraft(s, x0, ya, x0, ye - 3, '', 0, 0);
  kraft(s, x0, ye, xs2 - 3, 215 + 2, '', 0, 0);
  kraft(s, xs2, 215, x0 + 3, ya + 2, '', 0, 0);
  const lab = { ...T, fill: C.F, 'font-weight': 600 };
  txt(s, x0 - 12, 208, 'F', { ...lab, 'text-anchor': 'end' });
  txt(s, x0 + 0.5 * (xs2 - x0) + 8, 215 + F / 4 + 34, 'F_N', lab);
  txt(s, x0 + 0.5 * (xs2 - x0) + 8, 215 - F / 4 - 18, 'F_N', lab);
  bogen(s, [xs2, 215], 60, 180 - be / 2, 180, '', 0);
  txt(s, xs2 + 6, 168, 'β : 2', { ...T, 'text-anchor': 'middle' });
  line(s, xs2 - 10, 176, xs2 - 52, 215 - 56 * Math.sin(h / 2), { stroke: C.GRAU });
  txt(s, 480, 400, `Krafteck, ${o.FN}`, { ...T, 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

/** Maschinengehäuse an zwei Ringschrauben, Stränge unter w Grad zur Senkrechten. */
export function gehaeuse(w: number, o: { FG: string; FS: string }) {
  const s = blatt(440, 'Gehäuse an zwei Ringschrauben');
  const x = 320, yR = 236, h = 150, b = (h - 10) * Math.tan(rad(w)), yH = yR - h;
  s.append(el('path', { d: `M${x},${yH - 40} v14 a13,13 0 1 0 13,13`, fill: 'none', stroke: C.INK, 'stroke-width': 5 }));
  line(s, x, 26, x, yH - 40, { stroke: '#444', 'stroke-width': 2.2 });
  line(s, x, yH, x, yR - 10, GR);
  const xl = x - b - 34, br = 2 * b + 68;
  s.append(el('rect', { x: xl, y: yR + 22, width: br, height: 86, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  [-1, 1].forEach((v) => {
    const xr = x + v * b;
    s.append(el('rect', { x: xr - 13, y: yR + 15, width: 26, height: 7, fill: C.GESTELL, stroke: C.INK }));
    s.append(el('circle', { cx: xr, cy: yR, r: 13, fill: 'none', stroke: C.INK, 'stroke-width': 7 }));
    s.append(el('circle', { cx: xr, cy: yR, r: 13, fill: 'none', stroke: C.GESTELL, 'stroke-width': 4 }));
    seil(s, x, yH, xr, yR - 10);
    const u: V = [-v * Math.sin(rad(w)), -Math.cos(rad(w))];
    kraft(s, xr, yR - 10, xr + u[0] * 92, yR - 10 + u[1] * 92, o.FS, xr + v * 6 + u[0] * 46, yR - 26 + u[1] * 46, { ...T, 'text-anchor': v < 0 ? 'end' : 'start' });
  });
  bogen(s, [x, yH], 52, 270, 270 + w, `${w}°`, 74);
  kraft(s, x, yR + 64, x, yR + 176, o.FG, x + 14, yR + 168, T);
  return s;
}

/** Kranausleger (Lageplan links) mit Krafteck (rechts). h = Säule, l = Stab I, w = Winkel Säule–Stab I. */
export function kranPlan(p: { h: number; l: number; w: number }) {
  const s = blatt(430, 'Kranausleger: Lageplan und Krafteck');
  const st = rad(p.w - 90), ex = p.l * Math.cos(st), ey = p.l * Math.sin(st), k = Math.min(230 / ex, 260 / (p.h + ey));
  const x0 = 70, yB = 350, B: V = [x0, yB], A: V = [x0, yB - p.h * k], E: V = [x0 + ex * k, A[1] - ey * k];
  boden(s, 30, yB + 22, 80, 14);
  line(s, x0, yB + 22, x0, A[1] - 24, { stroke: C.STAHLRAND, 'stroke-width': 10 });
  stab(s, A[0], A[1], E[0], E[1], 9); stab(s, B[0], B[1], E[0], E[1], 9);
  [A, B, E].forEach((q) => bolzen(s, q[0], q[1]));
  kraft(s, E[0], E[1], E[0], E[1] + 74, 'F_G', E[0] + 10, E[1] + 70, T);
  txt(s, (A[0] + E[0]) / 2 - 6, (A[1] + E[1]) / 2 - 14, 'I', { ...T, 'font-weight': 700, 'text-anchor': 'end' });
  txt(s, (B[0] + E[0]) / 2 + 16, (B[1] + E[1]) / 2 + 22, 'II', { ...T, 'font-weight': 700 });
  bogen(s, A, 34, 270, 270 + p.w, '', 0);
  txt(s, A[0] + 40, A[1] + 26, `${p.w}°`, T);
  txt(s, 180, 412, 'Lageplan', { ...T, 'text-anchor': 'middle', fill: C.GRAU });
  // Krafteck: gleiche Form wie das Dreieck im Lageplan. F_G nach unten, F_II nach rechts oben, F_I nach links unten
  const q = Math.min(190 / ex, 270 / (p.h + ey)), X = 400, YB = 350, a: V = [X, YB - p.h * q], e: V = [X + ex * q, a[1] - ey * q], u: V = [X, YB];
  kraftWinkel(s, a[0], a[1], 270, p.h * q - 2); kraftWinkel(s, u[0], u[1], (Math.atan2(p.h + ey, ex) * 180) / Math.PI, Math.hypot(ex, p.h + ey) * q - 3); kraftWinkel(s, e[0], e[1], 180 + p.w - 90, p.l * q - 3);
  const lab = { ...T, fill: C.F, 'font-weight': 600 };
  txt(s, X - 10, (a[1] + YB) / 2 + 6, 'F_G', { ...lab, 'text-anchor': 'end' });
  txt(s, (a[0] + e[0]) / 2 - 8, (a[1] + e[1]) / 2 - 14, 'F_I', { ...lab, 'text-anchor': 'end' });
  txt(s, (u[0] + e[0]) / 2 + 16, (u[1] + e[1]) / 2 + 22, 'F_II', lab);
  txt(s, 490, 412, 'Krafteck', { ...T, 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

/** Wagen auf verstellbarer Rampe, parallel zur Rampe an einer Federwaage gehalten. */
export function rampenVersuch(al: number, o: { FH?: string; FG?: string; FN?: string } = {}) {
  const s = blatt(360, 'Wagen auf der Rampe an der Federwaage');
  const a = rad(al), x0 = 90, y0 = 310, L = 500, c = Math.cos(a), n = Math.sin(a);
  const P = (u: number, v: number): V => [x0 + u * c - v * n, y0 - u * n - v * c];
  boden(s, 40, y0 + 8, 560, 12);
  const [ex, ey] = P(L, 0);
  s.append(el('line', { x1: x0, y1: y0, x2: ex, y2: ey, stroke: C.HOLZ, 'stroke-width': 12, 'stroke-linecap': 'round' }));
  line(s, ex - 20, ey + 14, ex - 20, y0 + 8, { stroke: '#555', 'stroke-width': 7 });
  bogen(s, [x0, y0], 120, 0, al, 'α', 142);
  s.append(el('polygon', { points: [P(200, 24), P(290, 24), P(290, 66), P(200, 66)].map((q) => q.join(',')).join(' '), fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  [218, 272].forEach((u) => { const [x, y] = P(u, 17); s.append(el('circle', { cx: x, cy: y, r: 11, fill: C.GESTELL, stroke: C.INK, 'stroke-width': LB.breit })); });
  const h0 = P(290, 45), h1 = P(340, 45), h2 = P(420, 45), h3 = P(476, 45);
  seil(s, h0[0], h0[1], h1[0], h1[1]); seil(s, h2[0], h2[1], h3[0], h3[1]);
  s.append(el('polygon', { points: [P(340, 36), P(420, 36), P(420, 54), P(340, 54)].map((q) => q.join(',')).join(' '), fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  for (let i = 1; i < 8; i++) { const p = P(340 + i * 10, 36), q = P(340 + i * 10, 43); line(s, p[0], p[1], q[0], q[1]); }
  const k0 = P(476, 0), k1 = P(476, 58);
  line(s, k0[0], k0[1], k1[0], k1[1], { stroke: '#555', 'stroke-width': 8 });
  const w = P(380, 76);
  txt(s, w[0], w[1], 'Federwaage', { ...T, 'text-anchor': 'end' });
  if (o.FG) {
    const m = P(245, 45);
    kraft(s, m[0], m[1], m[0], m[1] + 100, o.FG, m[0] + 10, m[1] + 98, T);
    const t = P(245 - 100 * n, 45), v = P(245, 45 - 100 * c);
    kraft(s, m[0], m[1], t[0], t[1], o.FH, t[0] - 12, t[1] - 4, { ...T, 'text-anchor': 'end' });
    kraft(s, m[0], m[1], v[0], v[1], o.FN, v[0] + 12, v[1] + 6, T);
  }
  return s;
}
