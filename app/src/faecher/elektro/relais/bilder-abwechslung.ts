// Bilder zu «Abwechslung Runde 2», Kapitel Relais (re21, re22). Kontakte und Anschlussnummern nach Tabellenbuch Metall S. 447 (Stromlaufpläne).
import { C, blatt, el, line, txt } from '../../../core/draw/svg';

const T = { 'font-size': 20 };
const mitte = { 'text-anchor': 'middle' };
const D = { 'stroke-width': 2 };

/** Zeitlinien für S1, S2 und das Relais K1. z[i] = [S1 gedrückt, S2 gedrückt, K1 angezogen] in Schritt i + 1. */
export function zeitlinien(z: [boolean, boolean, boolean][]) {
  const s = blatt(300, 'Zeitlinien S1, S2 und K1'), X0 = 120, b = 490 / z.length;
  z.forEach((_, i) => {
    txt(s, X0 + (i + 0.5) * b, 34, String(i + 1), { ...T, ...mitte });
    line(s, X0 + i * b, 44, X0 + i * b, 280, { stroke: '#c9d0d8' });
  });
  line(s, X0 + 490, 44, X0 + 490, 280, { stroke: '#c9d0d8' });
  txt(s, 104, 34, 'Schritt', { ...T, 'text-anchor': 'end' });
  (['S1', 'S2', 'K1'] as const).forEach((n, r) => {
    const y0 = 110 + r * 80, farbe = r === 2 ? C.M : C.INK;
    line(s, X0, y0, X0 + 490, y0, { stroke: '#c9d0d8' });
    const pts: string[] = [];
    z.forEach((q, i) => { const y = q[r] ? y0 - 42 : y0; pts.push(`${X0 + i * b},${y}`, `${X0 + (i + 1) * b},${y}`); });
    s.append(el('polyline', { points: pts.join(' '), fill: 'none', stroke: farbe, 'stroke-width': 3.4 }));
    txt(s, 104, y0 - 24, n, { ...T, 'text-anchor': 'end', 'font-weight': 600, fill: farbe });
    txt(s, 104, y0, r === 2 ? 'angezogen' : 'gedrückt', { 'font-size': 19, 'text-anchor': 'end', fill: C.GRAU });
  });
  return s;
}

/** Kontakt senkrecht von y1 bis y2: Schliesser offen, Öffner geschlossen (Ruhelage). */
function kontakt(s: SVGSVGElement, x: number, y1: number, y2: number, oeffner: boolean, o: { taster?: boolean; name: string; sub?: string; nr?: [string, string] }) {
  const ty = y1 + 16, py = y2 - 16, ex = oeffner ? x + 16 : x - 18, ey = ty + 3;
  line(s, x, y1, x, ty, D); line(s, x, y2, x, py, D);
  if (oeffner) line(s, x, ty, x + 20, ty, D);
  line(s, x, py, ex, ey, { 'stroke-width': 2.4 });
  if (o.taster) {
    const mx = (x + ex) / 2, my = (py + ey) / 2;
    line(s, x - 38, my, mx, my, { 'stroke-dasharray': '6 4', 'stroke-width': 1.4 });
    s.append(el('path', { d: `M${x - 46},${my - 10} H${x - 38} V${my + 10} H${x - 46}`, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
    txt(s, x - 54, my, o.name, { ...T, 'text-anchor': 'end', 'font-weight': 600 });
    txt(s, x - 54, my + 22, o.sub ?? '', { ...T, 'text-anchor': 'end', fill: C.GRAU });
  } else txt(s, x - 26, (y1 + y2) / 2 + 8, o.name, { ...T, 'text-anchor': 'end', 'font-weight': 600 });
  if (o.nr) { txt(s, x + (oeffner ? 26 : 8), y1 + 18, o.nr[0], T); txt(s, x + 8, y2 - 2, o.nr[1], T); }
}

/** Stromlaufplan: 1 Taster und Spule, 2 Selbsthaltung, 3 und 4 Meldelampen. l = [Farbe, Öffner?, Nummern]. */
export function stromlauf(l: { f: string; css: string; oeffner: boolean; nr: [string, string] }[]) {
  const s = blatt(440, 'Stromlaufplan mit Selbsthaltung und zwei Meldelampen'), YT = 56, YB = 410, X = [170, 290, 430, 560];
  line(s, 60, YT, 600, YT, { 'stroke-width': 2.4 }); line(s, 60, YB, 600, YB, { 'stroke-width': 2.4 });
  txt(s, 8, YT + 7, '24 V', T); txt(s, 8, YB + 7, '0 V', T);
  X.forEach((x, i) => txt(s, x, 40, String(i + 1), { ...T, ...mitte, fill: C.GRAU }));
  const p = (x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 4.5, fill: C.INK }));
  // Pfad 1 und 2
  p(X[0], YT); line(s, X[0], YT, X[0], 80, D);
  kontakt(s, X[0], 80, 156, true, { taster: true, name: 'S1', sub: 'Aus' });
  line(s, X[0], 156, X[0], 196, D); line(s, X[0], 176, X[1], 176, D); line(s, X[1], 176, X[1], 196, D);
  kontakt(s, X[0], 196, 272, false, { taster: true, name: 'S2', sub: 'Ein' });
  kontakt(s, X[1], 196, 272, false, { name: 'K1', nr: ['13', '14'] });
  line(s, X[0], 272, X[0], 324, D); line(s, X[1], 272, X[1], 294, D); line(s, X[0], 294, X[1], 294, D);
  p(X[0], 176); p(X[0], 294);
  s.append(el('rect', { x: X[0] - 34, y: 324, width: 68, height: 38, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, X[0] - 44, 350, 'K1', { ...T, 'text-anchor': 'end', 'font-weight': 600 });
  txt(s, X[0] + 8, 320, 'A1', T); txt(s, X[0] + 8, 382, 'A2', T);
  line(s, X[0], 362, X[0], YB, D); p(X[0], YB);
  // Pfad 3 und 4
  l.forEach((q, i) => {
    const x = X[i + 2];
    p(x, YT); p(x, YB); line(s, x, YT, x, 196, D);
    kontakt(s, x, 196, 272, q.oeffner, { name: 'K1', nr: q.nr });
    line(s, x, 272, x, 321, D); line(s, x, 365, x, YB, D);
    s.append(el('circle', { cx: x, cy: 343, r: 22, fill: q.css, stroke: C.INK, 'stroke-width': 2 }));
    const k = 22 * Math.SQRT1_2;
    line(s, x - k, 343 - k, x + k, 343 + k, D); line(s, x - k, 343 + k, x + k, 343 - k, D);
    txt(s, x - 30, 350, `P${i + 1}`, { ...T, 'text-anchor': 'end', 'font-weight': 600 });
    txt(s, x + 8, 392, q.f, { ...T });
  });
  return s;
}
