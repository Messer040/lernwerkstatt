// Bilder zu a31–a34 (Abgleich mit dem Arbeitsbuch Physik, 22.12.2026). Eigene Motive.
// Referenz Bildkatalog: K0419 (Riementrieb mit Spannrolle), K0413 (Masten), K0422 (Drehmeissel räumlich).
import { C, LB, blatt, boden, el, kraft, kraftWinkel, line, resultierende, scheibe, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type V = [number, number];
const rad = (a: number) => (a * Math.PI) / 180;
const plus = (p: V, u: V, k: number): V => [p[0] + u[0] * k, p[1] + u[1] * k];

/** Winkelbogen um m von a0 bis a1 (Grad, math. positiv) mit Beschriftung. */
function winkel(s: S, m: V, r: number, a0: number, a1: number, lab: string, rt = r + 26) {
  const P = (a: number, k: number): V => [m[0] + k * Math.cos(rad(a)), m[1] - k * Math.sin(rad(a))];
  const [x0, y0] = P(a0, r), [x1, y1] = P(a1, r), [tx, ty] = P((a0 + a1) / 2, rt);
  s.append(el('path', { d: `M${x0},${y0} A${r},${r} 0 0 ${a1 > a0 ? 0 : 1} ${x1},${y1}`, fill: 'none', stroke: C.INK }));
  txt(s, tx, ty + 6, lab, { 'font-size': 18, 'text-anchor': 'middle' });
}

/**
 * Riementrieb mit Spannrolle von aussen. al/be = Neigung des oberen/unteren Trums zur Waagrechten (beide laufen nach links weg).
 * o.kraefte: Riemenkräfte an der Rolle, Andruckkraft und Richtung.
 */
export function spannrolle(p: { F: number; al: number; be: number }, o: { kraefte?: string } = {}) {
  const s = blatt(465, 'Riementrieb mit Spannrolle');
  const T: V = [235, 245], r = 32, RA = 66, RB = 40;
  const a = rad(p.al), b = rad(p.be);
  const u1: V = [-Math.cos(a), -Math.sin(a)], n1: V = [Math.sin(a), -Math.cos(a)];
  const u2: V = [-Math.cos(b), Math.sin(b)], n2: V = [Math.sin(b), Math.cos(b)];
  const P1 = plus(T, n1, r), P2 = plus(T, n2, r), Q1 = plus(P1, u1, 130), Q2 = plus(P2, u2, 120);
  const A = plus(Q1, n1, RA), B = plus(Q2, n2, RB);
  // äussere Tangente rechts
  const d: V = [B[0] - A[0], B[1] - A[1]], D = Math.hypot(...d), w = Math.atan2(d[1], d[0]) - Math.acos((RA - RB) / D);
  const n: V = [Math.cos(w), Math.sin(w)];
  const TA = plus(A, n, RA), TB = plus(B, n, RB);
  scheibe(s, A[0], A[1], RA, { speichen: true });
  scheibe(s, B[0], B[1], RB);
  // Umschlingung im Uhrzeigersinn: grosser Bogen, wenn mehr als 180°
  const um = (von: V, bis: V) => ((Math.atan2(bis[1], bis[0]) - Math.atan2(von[1], von[0]) + 4 * Math.PI) % (2 * Math.PI) > Math.PI ? 1 : 0);
  const minus = (q: V): V => [-q[0], -q[1]];
  const pt = (q: V) => q.map((x) => x.toFixed(1)).join(',');
  s.append(el('path', {
    d: `M${pt(P1)} L${pt(Q1)} A${RA},${RA} 0 ${um(minus(n1), n)} 1 ${pt(TA)} L${pt(TB)} A${RB},${RB} 0 ${um(n, minus(n2))} 1 ${pt(Q2)} L${pt(P2)} A${r},${r} 0 0 0 ${pt(P1)}`,
    fill: 'none', stroke: '#444', 'stroke-width': 5, 'stroke-linejoin': 'round',
  }));
  scheibe(s, T[0], T[1], r - 2, { fill: '#e6eef7' });
  // Winkel zur Waagrechten, Scheitel auf dem Trum
  const W1 = plus(P1, u1, 78), W2 = plus(P2, u2, 62);
  if (!o.kraefte) {
    [W1, W2].forEach((q) => line(s, q[0], q[1], q[0] - 84, q[1], { stroke: C.GRAU, 'stroke-dasharray': '5 4' }));
    winkel(s, W1, 46, 180, 180 - p.al, `${p.al}°`, 72);
    winkel(s, W2, 40, 180, 180 + p.be, `${p.be}°`, 64);
    txt(s, 330, T[1] + 6, 'Spannrolle', { 'font-size': 18 });
    line(s, 324, T[1], T[0] + 8, T[1], { stroke: C.GRAU });
    txt(s, 420, 110, `F_1 = F_2 = ${p.F} N`, { 'font-size': 19, fill: C.F, 'font-weight': 600 });
    txt(s, 420, 136, '(Zug im Riemen)', { 'font-size': 18, fill: C.GRAU });
  } else {
    kraftWinkel(s, T[0], T[1], 180 - p.al, 105, 'F_1', { dx: -10, dy: -6, t: { 'font-size': 19, 'text-anchor': 'end' } });
    kraftWinkel(s, T[0], T[1], 180 + p.be, 105, 'F_2', { dx: -12, dy: 12, t: { 'font-size': 19, 'text-anchor': 'end' } });
    line(s, T[0], T[1], T[0] + 170, T[1], { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
    kraftWinkel(s, T[0], T[1], (p.be - p.al) / 2, 170, o.kraefte, { res: true, dx: 10, dy: -4, t: { 'font-size': 19 } });
  }
  return s;
}

/** Geschlossenes Krafteck: Anfang A und Ende E fallen zusammen, darum nur A anschreiben. */
export function geschlossen(s: S): S {
  [...s.querySelectorAll('text')].filter((t) => t.textContent === 'E').forEach((t) => t.remove());
  return s;
}

/** Drei gleiche Rohrmasten mit gleich grosser Kraft. arten: Reihenfolge der Belastungen. */
export function masten(p: { F: number; arten: ('zug' | 'druck' | 'biegung')[] }, loesung = false) {
  const s = blatt(330, 'Drei Masten mit gleich grosser Kraft');
  boden(s, 30, 280, 580, 16);
  p.arten.forEach((art, i) => {
    const x = 110 + i * 195, yo = 110;
    s.append(el('rect', { x: x - 11, y: yo, width: 22, height: 170, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
    line(s, x - 5, yo + 4, x - 5, 276, { stroke: '#fff', 'stroke-width': 3 });
    const lab = `F = ${p.F} N`;
    if (art === 'zug') kraft(s, x, yo, x, yo - 66, lab, x + 12, yo - 40, { 'font-size': 18 });
    else if (art === 'druck') kraft(s, x, yo - 68, x, yo - 2, lab, x + 12, yo - 40, { 'font-size': 18 });
    else kraft(s, x + 12, yo + 14, x + 84, yo + 14, lab, x + 2, yo - 12, { 'font-size': 18 });
    txt(s, x, 320, loesung ? { zug: 'Zug', druck: 'Druck', biegung: 'Biegung' }[art] : `Mast ${i + 1}`, { 'font-size': 19, 'font-weight': 600, 'text-anchor': 'middle' });
  });
  return s;
}

/** Drehmeissel räumlich: F_c nach unten, F_f längs der Drehachse, F_p längs des Meissels zurück. */
export function drehmeissel(o: { Fc: string; Ff: string; Fp: string; Fr?: string }) {
  const s = blatt(400, 'Drehmeissel am Drehteil, räumlich');
  const cy = 130, R = 88, r = 60, k = 0.32, xa = 300, x0 = 60, x1 = 500;
  const rand = { stroke: C.STAHLRAND, 'stroke-width': LB.breit };
  // Zapfen, dann grosser Durchmesser mit Absatzfläche
  s.append(el('path', { d: `M${x0},${cy - R} L${xa},${cy - R} A${R * k},${R} 0 0 1 ${xa},${cy + R} L${x0},${cy + R} A${R * k},${R} 0 0 1 ${x0},${cy - R}z`, fill: C.STAHL, ...rand }));
  s.append(el('ellipse', { cx: xa, cy, rx: R * k, ry: R, fill: '#c3daf2', ...rand }));
  s.append(el('path', { d: `M${xa},${cy - r} L${x1},${cy - r} A${r * k},${r} 0 0 1 ${x1},${cy + r} L${xa},${cy + r} A${r * k},${r} 0 0 0 ${xa},${cy - r}z`, fill: C.STAHL, ...rand }));
  s.append(el('ellipse', { cx: x1, cy, rx: r * k, ry: r, fill: '#c3daf2', ...rand }));
  // Meissel: Schaft nach vorne links unten
  const P: V = [xa + 18, cy + 34], b: V = [-0.86, 0.51];
  const q = (l: number, dx: number, dy: number): string => { const m = plus(P, b, l); return `${(m[0] + dx).toFixed(1)},${(m[1] + dy).toFixed(1)}`; };
  s.append(el('polygon', { points: `${q(0, 0, 0)} ${q(26, -26, -4)} ${q(235, -26, -4)} ${q(235, 22, 12)} ${q(22, 22, 12)}`, fill: C.HOLZ, stroke: C.INK, 'stroke-width': LB.breit }));
  s.append(el('polygon', { points: `${q(22, 22, 12)} ${q(235, 22, 12)} ${q(235, 22, 50)} ${q(30, 22, 50)}`, fill: '#e0c36a', stroke: C.INK, 'stroke-width': LB.breit }));
  s.append(el('polygon', { points: `${q(235, -26, -4)} ${q(235, 22, 12)} ${q(235, 22, 50)} ${q(235, -26, 34)}`, fill: '#cfae4e', stroke: C.INK, 'stroke-width': LB.breit }));
  // Kräfte auf die Schneide
  const c: V = [0, 170], v: V = [110, 0], z: V = [-95, 56];
  if (o.Fr) {
    const e: V = [P[0] + c[0] + v[0] + z[0], P[1] + c[1] + v[1] + z[1]];
    resultierende(s, P[0], P[1], e[0], e[1], o.Fr, e[0] + 18, e[1] - 2);
  }
  kraft(s, P[0], P[1], P[0] + c[0], P[1] + c[1], o.Fc, P[0] + (o.Fr ? 44 : 14), P[1] + c[1] - (o.Fr ? 40 : 4), { 'font-size': 19 });
  kraft(s, P[0], P[1], P[0] + v[0], P[1] + v[1], o.Ff, P[0] + 60, P[1] + 58, { 'font-size': 19 });
  kraft(s, P[0], P[1], P[0] + z[0], P[1] + z[1], o.Fp, 40, 250, { 'font-size': 19 });
  s.append(el('circle', { cx: P[0], cy: P[1], r: 5, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  return s;
}
