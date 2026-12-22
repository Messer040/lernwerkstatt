// Stufenbilder für die Bild-Erklärungen «Reibung» (erklaerung.ts).
// Referenz Bildkatalog: K0482 (Gleitreibzahl), K0483 (Lagerreibung), K0486 (Mehrscheibenkupplung). Eigene Motive.
import { C, LB, blatt, boden, bolzen, el, geschw, kraft, line, massV, moment, ref, txt } from '../../../core/draw/svg';
import type { Bild } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import { HELL } from '../kraefte-zerlegen/erklaerung-bilder';
import * as B from './bilder';

const rad = (a: number) => (a * Math.PI) / 180;
const HALO = { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };
const T = { 'font-size': 18 };

/** Beladene Palette, wird nach rechts geschoben. Reibung wirkt nach links. */
export const palette = (o: { FG?: string; FN?: string; F?: string; FR?: string; v?: string; mu?: string; was?: string }): Bild => () => {
  const s = blatt(300, 'Palette wird geschoben'), y = 150;
  boden(s, 60, y + 40, 520, 14);
  s.append(el('rect', { x: 100, y: y + 28, width: 440, height: 12, fill: C.GESTELL, stroke: '#555' }));
  s.append(el('rect', { x: 200, y, width: 240, height: 28, fill: '#d7dbe2', stroke: '#555' }));
  s.append(el('rect', { x: 230, y: y - 46, width: 180, height: 46, rx: 3, fill: C.HOLZ, stroke: '#8a6a3a' }));
  txt(s, 385, y - 16, o.was ?? 'Last', { 'font-size': 17, 'text-anchor': 'middle' });
  if (o.F) kraft(s, 90, y + 12, 196, y + 12, o.F, 90, y - 4, T);
  if (o.FG) kraft(s, 320, y - 20, 320, y + 96, o.FG, 332, y + 92, { ...T, ...HALO });
  if (o.FN) kraft(s, 280, y + 128, 280, y + 32, o.FN, 268, y + 92, { ...T, ...HALO, 'text-anchor': 'end' });
  if (o.FR) kraft(s, 440, y + 24, 340, y + 24, o.FR, 452, y + 14, { ...T, ...HALO });
  if (o.v) geschw(s, 440, y - 74, 520, y - 74, o.v, 440, y - 86, T);
  if (o.mu) txt(s, 30, 34, o.mu, T);
  return s;
};

/** Körper auf der Schräge (steigt nach rechts an). auf = Reibung wirkt bergauf. h = Kräfte, die nur als Anteil hell gezeichnet werden. */
export const schraege = (al: number, o: { FG?: string; FN?: string; FH?: string; FR?: string; auf?: boolean; F?: string; Ff?: string; al?: string; was?: string } = {}): Bild => () => {
  const s = blatt(360, 'Körper auf der schiefen Ebene'), a = rad(al), LE = Math.min(440, 240 / Math.sin(a)), bw = LE * Math.cos(a), bh = LE * Math.sin(a), x0 = 320 - bw / 2, y0 = Math.min(310, 190 + bh / 2 + 20);
  const u = [Math.cos(a), -Math.sin(a)], n = [-Math.sin(a), -Math.cos(a)];
  s.append(el('polygon', { points: `${x0},${y0} ${x0 + bw},${y0} ${x0 + bw},${y0 - bh}`, fill: '#e3e5e9', stroke: '#555', 'stroke-width': LB.breit }));
  const M = [x0 + bw * 0.55, y0 - bh * 0.55], P = (du: number, dn: number) => [M[0] + u[0] * du + n[0] * dn, M[1] + u[1] * du + n[1] * dn], c = P(0, 24);
  s.append(el('rect', { x: M[0] - 38, y: M[1] - 48, width: 76, height: 48, rx: 3, fill: C.HOLZ, stroke: '#555', 'stroke-width': LB.breit, transform: `rotate(${-al} ${M[0]} ${M[1]})` }));
  const L = 100, TT = { ...T, ...HALO }, zeig = (p: number[], q: number[], lab: string, anker: string, dx: number, dy: number, hell = false) => {
    if (hell) { line(s, p[0], p[1], q[0], q[1], { stroke: HELL, 'stroke-width': 3.4, 'marker-end': ref(s, 'F') }); txt(s, q[0] + dx, q[1] + dy, lab, { ...TT, fill: C.F, 'font-weight': 600, 'text-anchor': anker }); }
    else kraft(s, p[0], p[1], q[0], q[1], lab, q[0] + dx, q[1] + dy, { ...TT, 'text-anchor': anker });
  };
  const gs = L * Math.sin(a), gc = L * Math.cos(a), h = [c[0] - u[0] * gs, c[1] - u[1] * gs], q = [c[0] - n[0] * gc, c[1] - n[1] * gc], g = [c[0], c[1] + L];
  if (o.FH && o.FN && o.FG) { line(s, h[0], h[1], g[0], g[1], { stroke: C.GRAU, 'stroke-dasharray': '4 4' }); line(s, q[0], q[1], g[0], g[1], { stroke: C.GRAU, 'stroke-dasharray': '4 4' }); }
  if (o.FN) zeig(c, q, o.FN, 'start', 10, 10, true);
  if (o.FH) zeig(c, h, o.FH, 'end', -8, -4, true);
  if (o.FG) zeig(c, g, o.FG, 'middle', -4, 22);
  if (o.FR) { const p = P(o.auf ? 38 : -38, 5); zeig(p, P(o.auf ? 118 : -118, 5), o.FR, o.auf ? 'start' : 'end', o.auf ? 4 : -4, o.auf ? 26 : -12); }
  if (o.F) zeig(P(38, 24), P(130, 24), o.F, 'end', -6, -10);
  if (o.Ff) zeig(P(130, 44), P(42, 44), o.Ff, 'end', -4, -18);
  if (o.al) {
    s.append(el('path', { d: `M${x0 + 66},${y0} A66,66 0 0 0 ${x0 + 66 * Math.cos(a)},${y0 - 66 * Math.sin(a)}`, fill: 'none', stroke: C.INK }));
    txt(s, x0 + 60, y0 + 24, o.al, { 'font-size': 17 });
  }
  return s;
};

/** Zwei oder mehr Kräfte als liegende Pfeile mit gleichem Anfang vergleichen. */
export const vergleich = (z: { t: string; v: number; lab: string }[]): Bild => () => {
  const s = blatt(20 + z.length * 82, 'Kräfte im Vergleich'), k = 420 / Math.max(...z.map((q) => q.v));
  line(s, 60, 14, 60, 8 + z.length * 82, { stroke: C.GRAU });
  z.forEach((q, i) => {
    const y = 58 + i * 82, L = Math.max(8, q.v * k);
    txt(s, 68, y - 20, q.t, { 'font-size': 17, fill: C.GRAU });
    kraft(s, 60, y, 60 + L, y, '', 0, 0);
    txt(s, L > 300 ? 64 + L / 2 : 72 + L, L > 300 ? y + 24 : y + 6, q.lab, { ...T, fill: C.F, 'font-weight': 600, 'text-anchor': L > 300 ? 'middle' : 'start' });
  });
  return s;
};

/** Reibscheibe von vorne: Reibungskraft am mittleren Radius bremst die Drehung. z = Anzahl Flächen als Text. */
export const scheibe = (o: { FR?: string; r?: string; M?: string; z?: string; belag?: boolean }): Bild => () => {
  const s = blatt(340, 'Reibscheibe von vorne'), cx = 300, cy = 185, r = 104;
  s.append(el('circle', { cx, cy, r: o.belag === false ? r : r + 18, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  if (o.belag !== false) {
    s.append(el('circle', { cx, cy, r: r + 12, fill: C.HOLZ, stroke: '#8a6a3a' }));
    s.append(el('circle', { cx, cy, r: r - 12, fill: C.STAHL, stroke: '#8a6a3a' }));
    s.append(el('circle', { cx, cy, r, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': '10 3 2 3' }));
  }
  s.append(el('circle', { cx, cy, r: 20, fill: C.GESTELL, stroke: '#555' }));
  if (o.M) { moment(s, cx, cy, 46, false); txt(s, cx, cy + 58, o.M, { ...T, ...HALO, fill: C.M, 'font-weight': 600, 'text-anchor': 'middle' }); }
  if (o.r) {
    line(s, cx, cy, cx, cy - r, { stroke: C.L, 'stroke-width': 3 });
    line(s, cx + 3, cy - 74, cx + 142, cy - 62, { stroke: C.L });
    txt(s, cx + 148, cy - 56, o.r, { ...T, fill: C.L, 'font-weight': 600 });
  }
  if (o.FR) kraft(s, cx, cy - r, cx - 130, cy - r, o.FR, cx - 136, cy - r - 12, { ...T, ...HALO, 'text-anchor': 'middle' });
  bolzen(s, cx, cy);
  if (o.z) txt(s, 620, 320, o.z, { 'font-size': 17, 'text-anchor': 'end' });
  return s;
};

/** Rollreibung vergrössert: Das Rad drückt die Bahn ein, F_N greift um f nach vorne verschoben an. */
export const rollen = (o: { FN?: string; FR?: string; F?: string; r?: string; f?: string }): Bild => () => {
  const s = blatt(350, 'Rollreibung, Eindrückung vergrössert'), cx = 300, cy = 150, r = 105, y = cy + r - 8, f = 38;
  s.append(el('path', { d: `M60,${y} H${cx - 40} Q${cx - 6},${y + 16} ${cx + f},${y + 1} Q${cx + 58},${y - 12} ${cx + 80},${y} H580 V${y + 34} H60 Z`, fill: C.GESTELL, stroke: '#555', 'stroke-width': LB.breit }));
  s.append(el('circle', { cx, cy, r, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  line(s, cx, cy - r - 10, cx, y + 60, { stroke: C.GRAU, 'stroke-dasharray': '12 4 2 4' });
  bolzen(s, cx, cy);
  if (o.F) kraft(s, cx + 8, cy, cx + 150, cy, o.F, cx + 158, cy + 6, { ...T, ...HALO });
  if (o.FN) { kraft(s, cx, 12, cx, cy - 8, o.FN, cx + 12, 32, { ...T, ...HALO }); kraft(s, cx + f, y + 86, cx + f, y + 4, 'F_N', cx + f + 12, y + 80, { ...T, ...HALO }); }
  if (o.FR) kraft(s, cx + 6, y + 6, cx - 110, y + 6, o.FR, cx - 116, y - 14, { ...T, ...HALO, 'text-anchor': 'end' });
  if (o.r) massV(s, cy, y + 6, cx - r - 60, o.r, cx - 8);
  if (o.f) { line(s, cx, y + 54, cx + f, y + 54, { stroke: C.L, 'stroke-width': 2.5 }); txt(s, cx - 10, y + 60, o.f, { ...T, ...HALO, fill: C.L, 'font-weight': 600, 'text-anchor': 'end' }); }
  return s;
};

/** Lamellenpaket mit nummerierten Reibflächen. bis = so viele Nummern zeigen. */
export const lamellenZahl = (n: number, o: { bis?: number; FN?: string; d?: string; M?: string } = {}): Bild => () => {
  const s = B.lamellen({ n, FN: o.FN ?? 'F_N', d: o.d, M: o.M, zaehl: false });
  for (let i = 0; i < Math.min(2 * n, o.bis ?? 99); i++) txt(s, 225 + i * 32 + 14, 98, `${i + 1}`, { 'font-size': 17, 'font-weight': 600, 'text-anchor': 'middle', fill: '#8a4b1a', ...HALO });
  return s;
};

/** Rangierlok mit Wagen. Die Schiene schiebt die Lok über alle Räder nach vorne (rechts). */
export const lok = (o: { FG?: string; F?: string; mL?: string; mW?: string; a?: string; laub?: boolean }): Bild => () => {
  const s = blatt(310, 'Rangierlok mit Wagen'), y = 200;
  s.append(el('rect', { x: 40, y: y + 16, width: 560, height: 10, fill: C.GESTELL, stroke: '#555' }));
  boden(s, 40, y + 26, 560, 12);
  if (o.laub) for (let i = 0; i < 9; i++) s.append(el('ellipse', { cx: 310 + i * 34, cy: y + 14, rx: 10, ry: 4, fill: '#c98a2b', stroke: '#7a5212' }));
  s.append(el('rect', { x: 60, y: y - 60, width: 200, height: 56, rx: 4, fill: C.HOLZ, stroke: '#555', 'stroke-width': LB.breit }));
  line(s, 260, y - 14, 316, y - 14, { stroke: '#444', 'stroke-width': 5 });
  s.append(el('path', { d: `M316,${y - 4} V${y - 66} H430 V${y - 106} H510 V${y - 66} H580 V${y - 4} Z`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('rect', { x: 444, y: y - 96, width: 52, height: 26, fill: '#fff', stroke: C.STAHLRAND }));
  [95, 225, 350, 415, 480, 545].forEach((x) => { s.append(el('circle', { cx: x, cy: y, r: 16, fill: x < 300 ? '#d7dbe2' : '#444', stroke: '#222', 'stroke-width': 2 })); bolzen(s, x, y); });
  if (o.mW) txt(s, 160, y - 26, o.mW, { ...T, 'text-anchor': 'middle' });
  if (o.mL) txt(s, 372, y - 30, o.mL, { ...T, 'text-anchor': 'middle' });
  if (o.FG) kraft(s, 447, y - 50, 447, y + 88, o.FG, 460, y + 84, { ...T, ...HALO });
  if (o.F) kraft(s, 320, y + 54, 425, y + 54, o.F, 308, y + 60, { ...T, 'text-anchor': 'end' });
  if (o.a) geschw(s, 420, 60, 540, 60, o.a, 420, 46, T);
  return s;
};

/** Messreihe F_R über F_N. Der Ausreisser ist rot, die Gerade geht durch den Nullpunkt. */
export const messreihe = (FN: number[], FR: number[], o: { z?: number; mu?: number; text?: string } = {}): Bild => () => {
  const s = blatt(360, 'Messreihe: F_R über F_N'), x0 = 90, y0 = 300, mx = Math.max(...FN) * 1.1, my = Math.max(...FR) * 1.2, X = (v: number) => x0 + (v / mx) * 480, Y = (v: number) => y0 - (v / my) * 240;
  line(s, x0, y0, 600, y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') }); line(s, x0, y0, x0, 34, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  txt(s, 604, 346, 'F_N in N', { 'font-size': 17, 'text-anchor': 'end' }); txt(s, x0 + 12, 40, 'F_R in N', { 'font-size': 17 });
  if (o.mu) line(s, x0, y0, X(Math.max(...FN) * 1.05), Y(Math.max(...FN) * 1.05 * o.mu), { stroke: C.F, 'stroke-width': 2, 'stroke-dasharray': '8 5' });
  FN.forEach((v, i) => {
    const aus = o.z === i;
    line(s, X(v), y0, X(v), y0 + 6); txt(s, X(v), y0 + 24, `${v}`, { 'font-size': 17, 'text-anchor': 'middle' });
    s.append(el('circle', { cx: X(v), cy: Y(FR[i]), r: aus ? 9 : 6, fill: aus ? '#fff' : C.F, stroke: aus ? '#c62828' : C.F, 'stroke-width': 3 }));
    txt(s, X(v) - 12, Y(FR[i]) - 12, `${FR[i]}`, { ...T, ...HALO, 'text-anchor': 'end', 'font-weight': 600, fill: aus ? '#c62828' : C.F });
  });
  if (o.text) txt(s, 600, 276, o.text, { ...T, 'text-anchor': 'end', 'font-weight': 600 });
  return s;
};

/** Hebel mit zwei Auflagern A und B und Lasten. Zeigt die Hebelarme ab A. x in beliebiger Einheit. */
export const hebel = (l: number, last: { x: number; lab: string; arm?: string }[], o: { FA?: string; FB?: string; arm?: string }): Bild => () => {
  const s = blatt(330, 'Drehpunkt in A mit Hebelarmen'), k = 400 / l, x0 = 110, y = 130;
  s.append(el('rect', { x: x0 - 16, y: y - 8, width: 432, height: 16, rx: 8, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('polygon', { points: `${x0},${y + 8} ${x0 - 16},${y + 34} ${x0 + 16},${y + 34}`, fill: C.GESTELL, stroke: '#555' }));
  txt(s, x0 - 26, y + 6, 'A', { ...T, 'font-weight': 600, 'text-anchor': 'end' }); txt(s, x0 + 426, y + 6, 'B', { ...T, 'font-weight': 600 });
  last.forEach((q, i) => {
    kraft(s, x0 + q.x * k, y - 88, x0 + q.x * k, y - 10, q.lab, x0 + q.x * k + 10, y - 70, { ...T, ...HALO });
    if (q.arm) { const yy = y + 62 + i * 44; line(s, x0 + q.x * k, y + 8, x0 + q.x * k, yy + 4, { stroke: C.GRAU }); line(s, x0, yy, x0 + q.x * k, yy, { stroke: C.L, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); txt(s, x0 + (q.x * k) / 2, yy - 6, q.arm, { ...T, ...HALO, fill: C.L, 'text-anchor': 'middle' }); }
  });
  if (o.arm) { const yy = y + 62 + last.length * 44; line(s, x0 + 400, y + 8, x0 + 400, yy + 4, { stroke: C.GRAU }); line(s, x0, yy, x0 + 400, yy, { stroke: C.L, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); txt(s, x0 + 230, yy - 6, o.arm, { ...T, ...HALO, fill: C.L, 'text-anchor': 'middle' }); line(s, x0, y + 34, x0, yy + 4, { stroke: C.GRAU }); }
  if (o.FB) kraft(s, x0 + 400, y + 90, x0 + 400, y + 10, o.FB, x0 + 412, y + 60, { ...T, ...HALO });
  if (o.FA) kraft(s, x0, y + 110, x0, y + 36, o.FA, x0 - 10, y + 80, { ...T, ...HALO, 'text-anchor': 'end' });
  return s;
};

/** Reibungszahlen einer Werkstoffpaarung als Tabelle, eine Zelle markiert. */
export const muTafel = (paar: string, w: string[], j?: number): Bild => () => {
  const s = blatt(230, `Reibungszahlen ${paar}`), x = [230, 420], y = [100, 154];
  txt(s, 30, 34, paar, { ...T, 'font-weight': 600 });
  ['Haften', 'Gleiten'].forEach((t, i) => txt(s, x[i] + 85, 76, t, { ...T, 'text-anchor': 'middle' }));
  ['trocken', 'geschmiert'].forEach((t, i) => txt(s, 210, y[i] + 34, t, { ...T, 'text-anchor': 'end' }));
  w.forEach((t, k) => {
    const X = x[k < 2 ? 0 : 1], Y = y[k % 2];
    s.append(el('rect', { x: X, y: Y, width: 170, height: 50, fill: k === j ? '#ffe89a' : '#fff', stroke: k === j ? '#e0b400' : '#8b93a1', 'stroke-width': k === j ? 3 : 1.5 }));
    txt(s, X + 85, Y + 33, t, { 'font-size': 20, 'font-weight': k === j ? 700 : 400, 'text-anchor': 'middle' });
  });
  return s;
};

export const dez = (x: number, d = 2) => fmt(x, d);
