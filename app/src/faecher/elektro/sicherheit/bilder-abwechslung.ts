// Bilder zu «Abwechslung Runde 2», Kapitel Elektrische Sicherheit (si31, si32).
// Grenzlinien der Zonen AC-1 bis AC-4 vereinfacht nach Tabellenbuch Metall S. 465 (Wirkung von Wechselstrom), eigene Zeichnung.
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';

const T = { 'font-size': 20 };
const mitte = { 'text-anchor': 'middle' };
const D = { 'stroke-width': 2 };
const ROT = '#d32f2f';

/** Teilung der Achsen im Tabellenbuch: jede Gitterlinie ein Wert der Reihe 1-2-5. */
const STROM = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000];
const ZEIT = [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
type Pt = [number, number]; // Gitterplatz Strom, Gitterplatz Zeit
const GRENZE: Pt[][] = [
  [[2, 9], [2, 0]],
  [[6, 9], [6, 7], [10, 0]],
  [[7.45, 9], [7.48, 7.6], [7.62, 6.9], [8, 6], [9.38, 5], [10.38, 3.9], [10.69, 2.7], [11, 0]],
  [[8, 9], [8.02, 7.4], [8.22, 6.6], [8.65, 6], [10.28, 5], [11.4, 3.75], [11.7, 2.7], [12, 0]],
  [[8.83, 9], [8.91, 7], [9.38, 6.17], [10, 5.6], [11.02, 5], [12, 3.9], [12.43, 3], [12.76, 0]],
  [[13, 9], [13, 0]],
];
const FARBE = ['#fbf6d6', '#cfe5f7', '#fdeae3', '#fbd2c0', '#f6b79f', '#f09a80', '#e57368'];
export const ZONEN = ['AC-1', 'AC-2', 'AC-3', 'AC-4.1', 'AC-4.2', 'AC-4.3', 'AC-4'] as const;

/** Zone aus Strom (mA) und Dauer (ms); beide müssen Werte der Gitterteilung sein. */
export function zone(I: number, t: number): number {
  const x = STROM.indexOf(I), y = ZEIT.indexOf(t);
  return GRENZE.filter((g) => {
    const i = g.findIndex((q, k) => k > 0 && q[1] <= y), [a, b] = [g[i - 1], g[i]];
    return x > a[0] + ((a[1] - y) / (a[1] - b[1] || 1)) * (b[0] - a[0]);
  }).length;
}

/** Zonen der Stromwirkung mit markierten Punkten. */
export function zonen(punkte: { I: number; t: number; n: string; links?: boolean }[]) {
  const s = blatt(430, 'Wirkung von Wechselstrom: Zonen nach Strom und Dauer');
  const X0 = 96, XE = 612, YA = 50, YE = 340, X = (i: number) => X0 + (i / 14) * (XE - X0), Y = (j: number) => YE - (j / 9) * (YE - YA);
  const pfad = (g: Pt[]) => g.map(([i, j]) => `${X(i).toFixed(1)},${Y(j).toFixed(1)}`).join(' L');
  s.append(el('rect', { x: X0, y: YA, width: XE - X0, height: YE - YA, fill: FARBE[0] }));
  GRENZE.forEach((g, k) => s.append(el('path', { d: `M${pfad(g)} L${XE},${YE} L${XE},${YA} Z`, fill: FARBE[k + 1] })));
  STROM.forEach((_, i) => line(s, X(i), YA, X(i), YE, { stroke: '#8d97a3', 'stroke-width': 0.7 }));
  ZEIT.forEach((_, j) => line(s, X0, Y(j), XE, Y(j), { stroke: '#8d97a3', 'stroke-width': 0.7 }));
  GRENZE.forEach((g) => s.append(el('path', { d: `M${pfad(g)}`, fill: 'none', stroke: C.INK, 'stroke-width': 2.6 })));
  [[0, '0,1'], [2, '0,5'], [4, '2'], [6, '10'], [8, '50'], [10, '200'], [12, '1000']].forEach(([i, t]) => txt(s, X(i as number), YE + 26, String(t), { ...T, ...mitte }));
  [[0, '10'], [2, '50'], [4, '200'], [6, '1000'], [9, "10'000"]].forEach(([j, t]) => txt(s, X0 - 8, Y(j as number) + 7, String(t), { ...T, 'text-anchor': 'end' }));
  txt(s, XE, YE + 60, 'Körperstrom in mA', { ...T, 'text-anchor': 'end' });
  txt(s, 10, 28, 'Dauer in ms', T);
  const name = (i: number, j: number, t: string) => txt(s, X(i), Y(j) + 7, t, { ...T, ...mitte, 'font-weight': 600, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' });
  name(1, 3.5, '1'); name(4, 3.5, '2'); name(9.35, 2.4, '3'); name(11.2, 1.4, '4.1'); name(12.22, 0.55, '4.2'); name(11.6, 6.6, '4.3'); name(13.5, 3.5, '4');
  txt(s, X0, YE + 60, 'Zahlen im Bild: Zone AC-…', { ...T, fill: C.GRAU });
  punkte.forEach((p) => {
    const x = X(STROM.indexOf(p.I)), y = Y(ZEIT.indexOf(p.t));
    s.append(el('circle', { cx: x, cy: y, r: 7, fill: '#fff', stroke: C.M, 'stroke-width': 4 }));
    txt(s, x - 13, y - 9, p.n, { ...T, 'text-anchor': 'end', 'font-weight': 700, fill: C.M, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' });
  });
  return s;
}

/** Fehlerstromkreis bei Körperschluss ohne Schutzleiter: Mensch und Schuhe in Reihe (Ersatzschaltbild). */
export function fehlerkreis(o: { U: string; RK: string; RS: string; I: string; UB: string }) {
  const s = blatt(390, 'Fehlerstromkreis durch den Menschen'), XL = 90, X = 380;
  line(s, XL, 50, X, 50, D); line(s, XL, 50, XL, 320, D); line(s, X, 50, X, 320, D);
  line(s, XL, 320, X, 320, { stroke: '#7a5c3a', 'stroke-width': 5 });
  txt(s, (XL + X) / 2, 350, 'Erde (Rückweg)', { ...T, ...mitte });
  s.append(el('circle', { cx: XL, cy: 185, r: 28, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, XL, 192, '~', { 'font-size': 28, ...mitte });
  txt(s, XL + 40, 192, o.U, { ...T, fill: C.L, 'font-weight': 600 });
  txt(s, 200, 34, 'Aussenleiter L', { ...T, ...mitte });
  s.append(el('circle', { cx: X, cy: 86, r: 5, fill: ROT }));
  txt(s, X + 16, 74, 'Körperschluss', { ...T, fill: ROT, 'font-weight': 600 });
  txt(s, X + 16, 98, 'am Gehäuse', { ...T, fill: ROT, 'font-weight': 600 });
  ([[118, 'R_K', o.RK, 'Körper'], [222, 'R_S', o.RS, 'Schuhe, Boden']] as const).forEach(([y, n, w, t]) => {
    s.append(el('rect', { x: X - 15, y, width: 30, height: 74, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    txt(s, X - 28, y + 32, n, { ...T, 'text-anchor': 'end', 'font-weight': 600 });
    txt(s, X - 28, y + 58, w, { ...T, 'text-anchor': 'end' });
    txt(s, X + 74, y + (n === 'R_K' ? 62 : 44), t, { ...T, fill: C.GRAU });
  });
  line(s, X + 38, 120, X + 38, 190, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
  txt(s, X + 50, 146, o.UB, { ...T, fill: C.L, 'font-weight': 600 });
  line(s, X + 38, 228, X + 38, 292, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
  txt(s, X + 50, 314, o.I, { ...T, fill: C.M, 'font-weight': 600 });
  return s;
}
