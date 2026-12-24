// Lösungsbilder zu «Abwechslung Runde 2», Winkelfunktionen (wf29–wf33). Massstäblich aus den Werten, eigene Motive.
// Morsekegel: Darstellung wie Tabellenbuch Metall S. 254 (d_1 am Prüfort, α : 2 zur Achse).
import { C, blatt, line, mittellinie, ref } from '../../../core/draw/svg';
import { HELL, HOF, add, hinweis, kr, mass, pol, poly, schraff, text, winkelM, type P } from '../laengen/bilder';

type S = SVGSVGElement;
const GELB = '#ffe38a', RAD = Math.PI / 180;
const pfeil = (s: S, a: P, b: P) => line(s, a[0], a[1], b[0], b[1], { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });

/** Lochkreis mit Koordinatenkreuz in der Mitte, Loch k mit X und Y (wf29). */
export function lochkreisXY(n: number, start: number, k: number) {
  const s = blatt(430, 'Lochkreis mit Koordinaten'), m: P = [310, 216], r = 145;
  kr(s, m, 188, HELL); kr(s, m, r, 'none', { stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': '14 4 2 4' });
  const w = start + ((k - 1) * 360) / n, p = pol(m, r, w);
  poly(s, [m, [p[0], m[1]], p], GELB, { stroke: 'none', 'fill-opacity': 0.75 });
  pfeil(s, [m[0] - 198, m[1]], [m[0] + 222, m[1]]); pfeil(s, [m[0], m[1] + 198], [m[0], m[1] - 206]);
  text(s, m[0] + 236, m[1] + 7, 'X'); text(s, m[0] + 18, m[1] - 192, 'Y', HOF);
  line(s, ...m, ...p, { stroke: C.L, 'stroke-width': 2 }); line(s, p[0], m[1], ...p, { stroke: C.R, 'stroke-width': 2.4 }); line(s, ...m, p[0], m[1], { stroke: C.R, 'stroke-width': 2.4 });
  for (let i = 0; i < n; i++) { const ww = start + (i * 360) / n, q = pol(m, r, ww), t = pol(m, 172, ww); kr(s, q, 12); if (Math.abs(Math.sin(ww * RAD)) > 0.12 && Math.abs(Math.cos(ww * RAD)) > 0.12) text(s, t[0], t[1] + 7, `${i + 1}`, { 'font-weight': 600, fill: i + 1 === k ? C.R : C.INK }); else { const v = pol(m, 172, ww - 7); text(s, v[0], v[1] + 7, `${i + 1}`, { 'font-weight': 600, fill: i + 1 === k ? C.R : C.INK }); } }
  // R auf der Seite der Schräge, die vom Dreieck wegzeigt
  const dx = p[0] - m[0], dy = p[1] - m[1], vz = -dy * dx > 0 ? -1 : 1, q = add(pol(m, r * 0.55, w), [(-dy / r) * vz, (dx / r) * vz], Math.min(Math.abs(dx), Math.abs(dy)) < 0.3 * r ? 36 : 16); // schmales Dreieck: jenseits der Achse
  text(s, q[0], q[1] + 7, 'R', { fill: C.L, ...HOF });
  return s;
}

/** Welle in V-Nut (wf30). */
export function vNut(o: { d: number; w: number; al: number; t: number; z: number }) {
  const oben = o.z + o.d / 2 - o.t, tief = o.t + 18, k = Math.min(300 / (Math.max(oben, 4) + tief), 330 / (o.w + 66)), s = blatt((oben + tief) * k + 110, 'Welle in einer V-Nut'), xm = 300, y0 = 50 + oben * k, X = (v: number) => xm + v * k, Y = (v: number) => y0 + v * k;
  const hw = o.w / 2, B = hw + 30;
  poly(s, [[X(-B), Y(0)], [X(-hw), Y(0)], [xm, Y(o.t)], [X(hw), Y(0)], [X(B), Y(0)], [X(B), Y(tief)], [X(-B), Y(tief)]], schraff(s, 45));
  const m: P = [xm, Y(o.t - o.z)], r = (o.d / 2) * k, a2 = (o.al / 2) * RAD, bp: P = [m[0] + r * Math.cos(a2), m[1] + r * Math.sin(a2)];
  kr(s, m, r, HELL);
  poly(s, [m, bp, [xm, Y(o.t)]], GELB, { stroke: 'none', 'fill-opacity': 0.8 });
  mittellinie(s, xm, m[1] - r - 12, xm, Y(tief) + 12); mittellinie(s, m[0] - r - 12, m[1], m[0] + r + 12, m[1]);
  line(s, ...m, ...bp, { stroke: C.L, 'stroke-width': 2.4 }); line(s, ...m, xm, Y(o.t), { stroke: C.R, 'stroke-width': 2.4 });
  text(s, (m[0] + bp[0]) / 2 + 8, (m[1] + bp[1]) / 2 - 8, 'r', { fill: C.L, ...HOF });
  text(s, xm - 9, (m[1] + Y(o.t)) / 2 + 7, 'z', { fill: C.R, 'text-anchor': 'end', ...HOF });
  mass(s, [X(-B), Y(o.t)], [X(-B), Y(0)], -36, 't'); line(s, X(-B) - 3, Y(o.t), xm - 6, Y(o.t));
  mass(s, [X(B), Y(0)], [X(B), m[1] - r], 40, 'H?'.replace('?', ''), { hb: -(X(B) - xm), ...(oben * k < 34 ? { lage: 'nach' as const } : {}) });
  mass(s, [X(-hw), Y(0)], [X(hw), Y(0)], tief * k + 40, `w = ${o.w}`);
  const rw = Math.min(o.t * k * 0.45, 70), c: P = [xm, Y(o.t)];
  winkelM(s, c, rw, 90 - o.al / 2, 90, '');
  hinweis(s, pol(c, rw * 0.8, 90 - o.al / 4), [X(hw) + 6, Y(o.t * 0.8)], 'α : 2', { fill: C.L });
  return s;
}

/** Morsekegel: d_1, Durchmesser d nach der Länge l, halber Kegelwinkel. Verjüngung stark übertrieben (wf31). */
export function kegelschaft(mk: number, l: number) {
  const s = blatt(330, 'Kegelschaft, Verjüngung übertrieben'), ym = 158, x1 = 130, x2 = 480, R = 78, r = 42;
  poly(s, [[x1, ym - r], [x2, ym - R], [x2, ym + R], [x1, ym + r]], HELL);
  poly(s, [[x2, ym - R - 5], [x2 + 40, ym - R - 5], [x2 + 40, ym + R + 5], [x2, ym + R + 5]], HELL);
  line(s, x2, ym - R, x2, ym + R, { 'stroke-width': 2 });
  poly(s, [[x1, ym - r], [x2, ym - r], [x2, ym - R]], GELB, { stroke: 'none', 'fill-opacity': 0.8 }); line(s, x1, ym - r, x2, ym - r, { stroke: C.GRAU, 'stroke-dasharray': '6 4' }); line(s, x1, ym - r, x2, ym - R, { 'stroke-width': 2 });
  mittellinie(s, x1 - 16, ym, x2 + 56, ym);
  mass(s, [x1, ym + r], [x1, ym - r], -40, 'd'); mass(s, [x2, ym + R], [x2, ym - R], -60, '', { ha: -3, hb: -3 });
  s.lastElementChild!.remove(); // leere Masszahl; d_1 steht unter der Mittellinie, damit sie nicht durch den Text geht
  text(s, x2 - 71, ym + 36, 'd_1', { fill: C.L, transform: `rotate(-90 ${x2 - 71} ${ym + 36})`, ...HOF });
  mass(s, [x1, ym + R + 8], [x2, ym + R + 8], 40, `l = ${l}`, { ha: r - R, hb: 0 });
  winkelM(s, [x1, ym - r], 170, 0, Math.atan((R - r) / (x2 - x1)) / RAD, 'α : 2', 214);
  text(s, 40, 318, `MK ${mk}, Verjüngung stark übertrieben`, { 'text-anchor': 'start', fill: C.GRAU });
  return s;
}

/** Bolzenende mit Einführfase, daneben das Dreieck an der Fase vergrössert (wf32). */
export function fase(o: { D: number; f: number; be: number }) {
  const s = blatt(330, 'Bolzenende mit Einführfase'), k = 200 / o.D, h = o.f * Math.tan(o.be * RAD), ym = 160, x0 = 40, L = Math.min(o.D * 1.05, 230 / k), X = (v: number) => x0 + v * k, R = (o.D / 2) * k, r = R - h * k, xe = X(L), xf = X(L - o.f);
  poly(s, [[x0, ym - R], [xf, ym - R], [xe, ym - r], [xe, ym + r], [xf, ym + R], [x0, ym + R]], HELL);
  line(s, xf, ym - R, xf, ym + R, { 'stroke-width': 2 });
  poly(s, [[xf, ym - R], [xe, ym - R], [xe, ym - r]], GELB, { stroke: C.R, 'stroke-width': 1.4 });
  mittellinie(s, x0 - 14, ym, xe + 14, ym);
  mass(s, [x0 + 50, ym + R], [x0 + 50, ym - R], 0, `⌀${o.D}`);
  mass(s, [xe, ym + r], [xe, ym - r], 46, 'd');
  // Dreieck vergrössert
  const m: P = [(xf + xe) / 2, ym - R + (h * k) / 2], A: P = [410, 110], B: P = [570, 110], T: P = [570, 110 + 160 * Math.tan(o.be * RAD)];
  kr(s, m, Math.max(o.f * k * 0.75, 16), 'none', { stroke: C.GRAU, 'stroke-width': 1 });
  line(s, m[0] + Math.max(o.f * k * 0.75, 16), m[1], 396, 104, { stroke: C.GRAU });
  poly(s, [A, B, T], GELB, { stroke: 'none' });
  line(s, ...A, ...B, { stroke: C.L, 'stroke-width': 2.4 }); line(s, ...B, ...T, { stroke: C.R, 'stroke-width': 2.4 }); line(s, ...A, ...T, { stroke: C.R, 'stroke-width': 2.4 });
  text(s, 490, 98, `f = ${o.f}`, { fill: C.L }); text(s, 580, (110 + T[1]) / 2 + 7, 'h', { fill: C.R, 'text-anchor': 'start' });
  text(s, 482, (110 + T[1]) / 2 + 30, 's', { fill: C.R });
  winkelM(s, A, 84, 0, -o.be, `${o.be}°`, 112);
  text(s, 490, T[1] + 62, 'Fase vergrössert', { fill: C.GRAU });
  return s;
}

/** Roboterarm: zwei Arme mit Innenwinkel am Ellbogen (wf33). */
export function roboterarm(o: { L1: number; L2: number; ga: number }) {
  const s = blatt(420, 'Roboterarm mit zwei Armen'), R = Math.sqrt(o.L1 ** 2 + o.L2 ** 2 - 2 * o.L1 * o.L2 * Math.cos(o.ga * RAD)), hE = (o.L1 * o.L2 * Math.sin(o.ga * RAD)) / R, k = Math.min(430 / R, 240 / hE), x0 = 90, y0 = 340;
  const xE = Math.sqrt(Math.max(o.L1 ** 2 - hE ** 2, 0)) * (o.L2 ** 2 > o.L1 ** 2 + R ** 2 ? -1 : 1), A: P = [x0, y0], E: P = [x0 + xE * k, y0 - hE * k], H: P = [x0 + R * k, y0];
  poly(s, [A, E, H], GELB, { stroke: 'none', 'fill-opacity': 0.45 });
  for (const [a, b] of [[A, E], [E, H]]) { line(s, ...a, ...b, { stroke: C.STAHLRAND, 'stroke-width': 22, 'stroke-linecap': 'round' }); line(s, ...a, ...b, { stroke: C.STAHL, 'stroke-width': 18, 'stroke-linecap': 'round' }); }
  line(s, ...A, ...H, { stroke: C.R, 'stroke-width': 2.6 });
  for (const c of [A, E, H]) kr(s, c, 7);
  const seite = (a: P, b: P, t: string, d: number) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n: P = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], q = add([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n, d); text(s, q[0], q[1] + 7, t, { fill: C.L, 'text-anchor': n[0] < -0.2 ? 'end' : n[0] > 0.2 ? 'start' : 'middle' }); };
  seite(A, E, `L_1 = ${o.L1}`, 20); seite(E, H, `L_2 = ${o.L2}`, 20);
  text(s, (A[0] + H[0]) / 2, y0 + 30, 'e', { fill: C.R });
  text(s, A[0], y0 + 34, 'Schulter'); text(s, H[0], y0 + 34, 'Greifer');
  const wA = Math.atan2(E[1] - A[1], A[0] - E[0]) / RAD, wH = Math.atan2(E[1] - H[1], H[0] - E[0]) / RAD;
  winkelM(s, E, 58, wA < 0 ? wA + 360 : wA, wH < 0 ? wH + 360 : wH, 'γ', 78);
  return s;
}
