// Bild zu «Abwechslung Runde 2», Kapitel Leistung (p63): Schrägaufzug an einer Hauswand, Seitenansicht. Länge und Höhe blau.
import { C, LB, blatt, boden, el, geschw, gross, line, massV, ref, txt } from '../../../core/draw/svg';

type P = [number, number];
export function bauaufzug(o: { al: number; s: string; h: string }) {
  const a = (o.al * Math.PI) / 180, H = 220, L = H / Math.sin(a), y0 = 292, xW = 440, A: P = [xW - L * Math.cos(a), y0], u: P = [Math.cos(a), -Math.sin(a)], n: P = [-Math.sin(a), -Math.cos(a)];
  const s = blatt(330, 'Schrägaufzug an einer Hauswand'), Q = (t: number, q: number): P => [A[0] + u[0] * t + n[0] * q, A[1] + u[1] * t + n[1] * q];
  boden(s, 60, y0, 520, 12);
  // Hauswand mit Dachrand
  s.append(el('rect', { x: xW, y: y0 - H, width: 34, height: H, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit }));
  s.append(el('polygon', { points: `${xW - 8},${y0 - H} ${xW + 120},${y0 - H - 52} ${xW + 120},${y0 - H - 40} ${xW + 34},${y0 - H}`, fill: '#c98b6b', stroke: C.INK, 'stroke-width': LB.breit }));
  // Schiene als schmales Rechteck
  s.append(el('polygon', { points: [Q(0, 0), Q(L, 0), Q(L, 9), Q(0, 9)].map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  // Schlitten mit Ladung
  const t = L * 0.36;
  s.append(el('polygon', { points: [Q(t - 26, 11), Q(t + 26, 11), Q(t + 26, 47), Q(t - 26, 47)].map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), fill: C.HOLZ, stroke: C.INK, 'stroke-width': LB.breit }));
  const g1 = Q(t + 34, 30), g2 = Q(t + 84, 30);
  geschw(s, g1[0], g1[1], g2[0], g2[1]);
  // Schienenlänge parallel zur Schiene
  const m1 = Q(0, 78), m2 = Q(L, 78), k1 = Q(0, 12), k2 = Q(L, 12), e1 = Q(0, 84), e2 = Q(L, 84), mt = Q(L / 2, 86);
  line(s, k1[0], k1[1], e1[0], e1[1]); line(s, k2[0], k2[1], e2[0], e2[1]);
  line(s, m1[0], m1[1], m2[0], m2[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, mt[0], mt[1], o.s, { fill: C.L, 'text-anchor': 'middle', transform: `rotate(${-o.al} ${mt[0].toFixed(1)} ${mt[1].toFixed(1)})` });
  // Winkel am Boden und Höhe
  s.append(el('path', { d: `M${A[0] + 72},${y0} A72,72 0 0 0 ${(A[0] + 72 * u[0]).toFixed(1)},${(y0 + 72 * u[1]).toFixed(1)}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
  txt(s, A[0] + 20, y0 - 9, `${o.al}°`);
  massV(s, y0 - H, y0, xW + 90, o.h, xW + 34);
  return gross(s, 20);
}
