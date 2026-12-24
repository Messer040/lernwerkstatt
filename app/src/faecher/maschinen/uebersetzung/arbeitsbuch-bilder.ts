// Bilder zu u52–u54 (Abgleich Arbeitsbuch Physik, 22.12.2026). Eigene Motive.
// Referenz Kegelradstufe: K0317, K0319 (Achsen schneiden sich in einem Punkt, Teilkegel treffen sich dort).
import { C, blatt, drehsinn, el, geschw, gross, line, massH, massV, mittellinie, ref, txt, zahnrad } from '../../../core/draw/svg';

type S = SVGSVGElement;
const T = { 'font-size': 20 };
const VT = { ...T, fill: C.V, 'font-weight': 600 };
const teil = (s: S, x: number, y: number, b: number, h: number, fill: string) => s.append(el('rect', { x, y, width: b, height: h, fill, stroke: C.INK, 'stroke-width': 2 }));
const viel = (s: S, p: number[][], fill: string, o: Record<string, string | number> = {}) => s.append(el('polygon', { points: p.map((q) => q.map((x) => x.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));

/** Winkelschleifer im Schema: Motor waagrecht, Kegelradpaar 90°, Spindel mit Schleifteller nach unten. */
export function winkelschleifer(p: { z1: number; z2: number }, o: { d: string; n1: string; n2: string; v: string }): S {
  const s = blatt(410, 'Winkelschleifer: Motor, Kegelradpaar und Schleifteller'), xs = 440, ya = 104, r2 = 92, r1 = Math.max(13, (r2 * p.z1) / p.z2);
  const b = 24, q = (r2 - b) / r2; // Zahnbreite entlang der Welle, Verjüngung zur Spitze (Achsenschnittpunkt)
  // Gehäuse
  s.append(el('path', { d: `M30,46 H${xs + r2 + 24} V${ya + r1 + 58} H${xs - r2 - 24} V${ya + 52} H30 Z`, fill: '#eef1f5', stroke: '#8a8f98', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  // Motor und Welle
  teil(s, 50, ya - 40, 130, 80, '#b9cbb4');
  txt(s, 115, ya + 7, 'Motor', { ...T, 'text-anchor': 'middle' });
  teil(s, 180, ya - 7, xs - r2 - 180, 14, '#d7dbe2');
  for (const y of [ya - 25, ya + 7]) s.append(el('rect', { x: 292, y, width: 26, height: 18, fill: ref(s, 'hat'), stroke: '#333', 'stroke-width': 1.5 }));
  // Spindel und Teller
  const yT = 326;
  teil(s, xs - 8, ya + r1 + 26, 16, yT - ya - r1 - 26, '#d7dbe2');
  for (const x of [xs - 34, xs + 8]) s.append(el('rect', { x, y: ya + r1 + 58, width: 26, height: 24, fill: ref(s, 'hat'), stroke: '#333', 'stroke-width': 1.5 }));
  viel(s, [[xs - 30, yT - 12], [xs + 30, yT - 12], [xs + 100, yT], [xs + 100, yT + 12], [xs - 100, yT + 12], [xs - 100, yT]], '#e0b26a');
  // Tellerrad unter der Motorwelle, Ritzel darüber: beide Teilkegel laufen zum Punkt (xs, ya)
  viel(s, [[xs - r2, ya + r1], [xs - r2 + b, ya + r1 * q], [xs + r2 - b, ya + r1 * q], [xs + r2, ya + r1], [xs + r2 - 10, ya + r1 + 26], [xs - r2 + 10, ya + r1 + 26]], '#bcd3ee');
  viel(s, [[xs - r2, ya - r1], [xs - r2 + b, ya - r1 * q], [xs - r2 + b, ya + r1 * q], [xs - r2, ya + r1]], C.HOLZ);
  mittellinie(s, 184, ya, xs + 20, ya); // erst ab dem Motor, sonst läuft sie durch die Schrift
  mittellinie(s, xs, ya - 20, xs, yT + 26);
  // Beschriftung
  txt(s, xs - r2 - 2, ya - r1 - 14, `z_1 = ${p.z1}`, { ...T, 'text-anchor': 'middle' });
  txt(s, xs + 26, ya - 14, `z_2 = ${p.z2}`, T);
  line(s, xs + 56, ya - 8, xs + 62, ya + r1 + 8);
  drehsinn(s, 238, ya, 26, true, -90, 120);
  txt(s, 238, ya - 34, o.n1, { ...VT, 'text-anchor': 'middle' });
  txt(s, xs + 46, ya + r1 + 118, o.n2, VT);
  txt(s, xs - 116, yT + 2, o.v, { ...VT, 'text-anchor': 'end' });
  txt(s, xs - 116, yT - 26, 'Schleifteller', { ...T, 'text-anchor': 'end' });
  massH(s, xs - 100, xs + 100, yT + 58, o.d, yT + 12);
  return gross(s, 20); // am Handy sonst unter 9 px
}

/** Äussere Tangenten an zwei Kreise (offener Kettentrieb). */
function kette(s: S, x1: number, y1: number, r1: number, x2: number, y2: number, r2: number) {
  const L = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1), b = Math.acos((r1 - r2) / L);
  for (const q of [-1, 1]) {
    const w = a + q * b, c = Math.cos(w), d = Math.sin(w);
    line(s, x1 + r1 * c, y1 + r1 * d, x2 + r2 * c, y2 + r2 * d, { stroke: '#333', 'stroke-width': 4, 'stroke-dasharray': '7 3' });
  }
}

/** Velo von der Seite (fährt nach rechts), Räder und Kettenräder ungefähr im gleichen Massstab. */
export function velo(p: { z1: number; z2: number; d: number }, o: { d: string; n1: string[]; v: string }): S {
  const s = blatt(430, 'Velo mit Kettentrieb'), k = 0.32, R = (p.d / 2) * k, yB = 390, y = yB - R;
  const H = [180, y], V = [510, y], B = [318, y + 16], St = [276, y - 150], Lk = [462, y - 158];
  const r = (z: number) => ((12.7 * z) / (2 * Math.PI)) * k; // Teilkreis der Rollenkette, Teilung 12,7 mm
  line(s, 20, yB, 620, yB, { 'stroke-width': 2 });
  for (const [x] of [H, V]) {
    s.append(el('circle', { cx: x, cy: y, r: R - 3, fill: 'none', stroke: '#333', 'stroke-width': 6 }));
    s.append(el('circle', { cx: x, cy: y, r: R - 9, fill: 'none', stroke: '#9aa0a8', 'stroke-width': 2 }));
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6 + 0.13; line(s, x + 6 * Math.cos(a), y + 6 * Math.sin(a), x + (R - 10) * Math.cos(a), y + (R - 10) * Math.sin(a), { stroke: '#c3c8cf' }); }
  }
  const rohr = (a: number[], b: number[], d = 8) => { line(s, a[0], a[1], b[0], b[1], { stroke: '#2c5f93', 'stroke-width': d, 'stroke-linecap': 'round' }); };
  const ob = [St[0] + 7, St[1] + 28], un = [Lk[0] + 8, Lk[1] + 28];
  rohr(H, B, 6); rohr(H, ob, 6); rohr(B, St); rohr(ob, [Lk[0] + 3, Lk[1] + 10]); rohr(B, un); rohr(Lk, V, 7);
  line(s, St[0] - 26, St[1] - 6, St[0] + 22, St[1] - 6, { stroke: '#333', 'stroke-width': 11, 'stroke-linecap': 'round' });
  s.append(el('path', { d: `M${Lk[0]},${Lk[1]} l-4,-16 h34 q14,0 14,12 q0,12 -14,12`, fill: 'none', stroke: '#333', 'stroke-width': 6, 'stroke-linecap': 'round' }));
  // Kettentrieb
  kette(s, B[0], B[1], r(p.z1), H[0], H[1], r(p.z2));
  zahnrad(s, H[0], H[1], r(p.z2), p.z2, { h: 4, fill: '#e0b26a', nabe: false });
  zahnrad(s, B[0], B[1], r(p.z1), p.z1, { h: 4, fill: '#e0b26a', nabe: false });
  const u = [Math.cos(-0.5), Math.sin(-0.5)], K = 170 * k;
  for (const q of [-1, 1]) {
    const e = [B[0] + q * K * u[0], B[1] + q * K * u[1]];
    line(s, B[0], B[1], e[0], e[1], { stroke: '#555', 'stroke-width': 6, 'stroke-linecap': 'round' });
    line(s, e[0] - 11, e[1], e[0] + 11, e[1], { stroke: '#222', 'stroke-width': 7, 'stroke-linecap': 'round' });
  }
  for (const m of [H, V, B]) s.append(el('circle', { cx: m[0], cy: m[1], r: 4, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
  // Beschriftung
  const halo = { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };
  txt(s, 330, yB - 6, `z_1 = ${p.z1}`, { ...T, ...halo, 'text-anchor': 'middle' });
  line(s, 324, yB - 26, B[0] + 3, B[1] + r(p.z1) - 4);
  txt(s, 90, y - R - 34, `z_2 = ${p.z2}`, { ...T, 'text-anchor': 'middle' });
  line(s, 100, y - R - 26, H[0] - 4, H[1] - r(p.z2) + 4);
  drehsinn(s, B[0], B[1], K + 16, true, 10, 60);
  o.n1.forEach((t, i) => txt(s, 360, y - 98 + i * 24, t, { ...VT, 'text-anchor': 'middle' })); // im Rahmendreieck
  massV(s, y - R, y + R, 44, o.d, H[0]);
  geschw(s, 540, 60, 622, 60, o.v, 581, 44, { ...T, 'text-anchor': 'middle' });
  return gross(s, 20); // am Handy sonst unter 9 px
}
