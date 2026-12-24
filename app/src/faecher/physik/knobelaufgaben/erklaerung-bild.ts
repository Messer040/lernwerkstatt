// Bausteine für die Bild-Erklärungen in «Knobelaufgaben».
import { C, blatt, boden, el, gross, kraft, line, massH, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import { sinnPfeil } from '../lagerkraefte/erklaerung-bild';

type S = SVGSVGElement;
const HOF = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4, 'stroke-linejoin': 'round' };
const ring = (s: S, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 13, fill: 'none', stroke: C.M, 'stroke-width': 3 }));

/** Ein einzelner Stab als Hebel: links und rechts hängt eine Masse. Kistengrösse nach Masse (gl, gr). */
export function hebel2(o: { a: number; b: number; la: string; lb: string; L: string; R: string; gl: number; gr: number; P?: string; kippt?: 'L' | 'R' }): S {
  const k = 380 / (o.a + o.b), x1 = 130, xP = x1 + o.a * k, x2 = xP + o.b * k, y = 96, s = blatt(300, 'Ein Stab als Hebel mit zwei Massen');
  const w = o.kippt === 'L' ? -0.09 : o.kippt === 'R' ? 0.09 : 0, Y = (x: number) => y + (x - xP) * w, mx = Math.max(o.gl, o.gr);
  line(s, x1 - 8, Y(x1 - 8), x2 + 8, Y(x2 + 8), { 'stroke-width': 7, stroke: C.STAHLRAND });
  ([[x1, o.L, o.gl, false], [x2, o.R, o.gr, true]] as [number, string, number, boolean][]).forEach(([x, t, g, cw]) => {
    const q = 26 + 30 * Math.sqrt(g / mx), yy = Y(x);
    line(s, x, yy + 4, x, yy + 44, { stroke: '#444', 'stroke-width': 1.5 });
    s.append(el('rect', { x: x - q / 2, y: yy + 44, width: q, height: q, rx: 3, fill: cw ? C.STAHL : C.HOLZ, stroke: '#555', 'stroke-width': 1.5 }));
    txt(s, x, yy + 44 + q + 22, t, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600 });
    sinnPfeil(s, x + (cw ? 40 : -40), yy + 62, cw, 11);
  });
  ring(s, xP, y);
  txt(s, xP, y + 38, o.P ?? 'Drehpunkt', { fill: C.M, 'text-anchor': 'middle', 'font-size': 18 });
  // Kurzer Arm: Masszahl aussen neben der Masslinie (die Masse stehen auf zwei Höhen)
  const kurz = (u: number, v: number, t: string) => v - u < t.replace(/_/g, '').length * 9.5;
  massH(s, x1, xP, y - 34, kurz(x1, xP, o.la) ? '' : o.la, y - 12);
  if (kurz(x1, xP, o.la)) txt(s, x1 - 10, y - 29, o.la, { fill: C.L, 'text-anchor': 'end', 'font-size': 17 });
  massH(s, xP, x2, y - 34, kurz(xP, x2, o.lb) ? '' : o.lb, y - 12);
  if (kurz(xP, x2, o.lb)) txt(s, x2 + 10, y - 29, o.lb, { fill: C.L, 'font-size': 17 });
  return gross(s, 17);
}

/** Drehpunkt im Mobile zeigen (Lage wie in bilder.ts): oberer oder unterer Stab. */
export const punktMobile = (bild: Bild, p: { d: number }, wo: 'oben' | 'unten'): Bild => dazu(bild, (s) => ring(s, wo === 'oben' ? 300 : 300 + p.d * 6, wo === 'oben' ? 70 : 165));

/** Unteren Stab samt Figuren einrahmen: Der obere Stab sieht nur EIN Gewicht. */
export const einGewicht = (bild: Bild, p: { d: number; a: number; b: number }, t: string): Bild => dazu(bild, (s) => {
  const aussen = (l: number) => (l < 10 ? 68 : 40); // kurzer Arm: Die Masszahl steht aussen und gehört in den Rahmen
  const xR = 300 + p.d * 6, x1 = xR - p.a * 6 - aussen(p.a), x2 = xR + p.b * 6 + aussen(p.b);
  s.append(el('rect', { x: x1, y: 122, width: x2 - x1, height: 166, rx: 12, fill: 'none', stroke: C.V, 'stroke-width': 2.5, 'stroke-dasharray': '9 6' }));
  if (x2 + 150 < 640) txt(s, x2 + 8, 210, t, { fill: C.V, 'font-size': 17, 'font-weight': 600, ...HOF });
  else txt(s, x1 - 8, 262, t, { fill: C.V, 'font-size': 17, 'font-weight': 600, 'text-anchor': 'end', ...HOF });
  ring(s, 300, 70);
});

/** Kippkante K am Stapler mit Drehsinn von Last und Stapler (Lage wie in bilder.ts). */
export const kippt = (bild: Bild, p: { a: number; b: number }): Bild => dazu(bild, (s) => {
  ring(s, 250, 235);
  sinnPfeil(s, 250 - p.a * 0.16, 92, false, 12);
  sinnPfeil(s, 250 + p.b * 0.16, 128, true, 12);
});

/** Drei Wannen im Schnitt: gleiche Tafelbreite, verschiedene Höhe x. */
export function wannen(o: { B: number; xs: number[]; t: string[] }): S {
  const s = blatt(220, 'Wannen im Schnitt mit verschiedener Höhe'), k = 160 / o.B, y = 150;
  o.xs.forEach((x, i) => {
    const m = 115 + i * 205, w = (o.B - 2 * x) * k, h = x * k;
    s.append(el('rect', { x: m - w / 2, y: y - h, width: w, height: h, fill: '#f7d9a8', stroke: 'none' }));
    s.append(el('path', { d: `M${m - w / 2},${y - h - 6} V${y} H${m + w / 2} V${y - h - 6}`, fill: 'none', stroke: C.INK, 'stroke-width': 4 }));
    txt(s, m, y + 26, `x = ${x}`, { fill: C.L, 'font-size': 18, 'text-anchor': 'middle' });
    txt(s, m, y + 52, o.t[i], { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle' });
  });
  return gross(s, 17);
}

/** Kiste freigemacht: Gewichtskraft, Normalkraft, Reibung und Seilkraft mit ihren zwei Anteilen. */
export function kisteFrei(o: { al: number; F: string; teile?: boolean; FN?: string; FR?: string }): S {
  const s = blatt(330, 'Kräfte an der Kiste'), yB = 220, x = 230, w = 140, h = 90, a = (o.al * Math.PI) / 180, xs = x + w, ys = yB - h / 2, L = 150;
  boden(s, 60, yB, 520, 14);
  s.append(el('rect', { x, y: yB - h, width: w, height: h, fill: C.HOLZ, stroke: '#555', 'stroke-width': 1.5 }));
  kraft(s, x + w / 2, ys, x + w / 2, ys + 120, 'F_G', x + w / 2 + 12, ys + 116, { 'font-size': 18 });
  kraft(s, x + w / 2 - 40, yB, x + w / 2 - 40, yB - 130, o.FN ?? 'F_N', x + w / 2 - 50, yB - 118, { 'font-size': 18, 'text-anchor': 'end' });
  kraft(s, x, yB - 6, x - 90, yB - 6, o.FR ?? 'F_R', x - 98, yB - 16, { 'font-size': 18, 'text-anchor': 'end' });
  const ex = xs + L * Math.cos(a), ey = ys - L * Math.sin(a);
  kraft(s, xs, ys, ex, ey, o.F, ex + 10, ey + 2, { 'font-size': 18 });
  if (o.teile && o.al) {
    kraft(s, xs, ys, ex, ys, 'zieht', (xs + ex) / 2, ys + 24, { 'font-size': 18, 'text-anchor': 'middle' });
    kraft(s, ex, ys, ex, ey, 'hebt', ex + 10, (ys + ey) / 2 + 16, { 'font-size': 18 });
  }
  return gross(s, 17);
}

/** Ein Blech schräg von oben mit Länge, Breite und Dicke. */
export function blech(o: { L: string; B: string; s: string }): S {
  const s = blatt(230, 'Ein Stahlblech'), x = 90, y = 160, w = 340, dx = 110, dy = 80, t = 10;
  s.append(el('polygon', { points: `${x},${y} ${x + w},${y} ${x + w + dx},${y - dy} ${x + dx},${y - dy}`, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1.5 }));
  s.append(el('polygon', { points: `${x},${y} ${x + w},${y} ${x + w},${y + t} ${x},${y + t}`, fill: '#7fa3cc', stroke: C.INK, 'stroke-width': 1.5 }));
  s.append(el('polygon', { points: `${x + w},${y} ${x + w + dx},${y - dy} ${x + w + dx},${y - dy + t} ${x + w},${y + t}`, fill: '#9dbbe0', stroke: C.INK, 'stroke-width': 1.5 }));
  txt(s, x + w / 2, y + t + 30, o.L, { fill: C.L, 'font-size': 18, 'text-anchor': 'middle' });
  txt(s, x + w + dx / 2 + 18, y - dy / 2 + 28, o.B, { fill: C.L, 'font-size': 18 });
  txt(s, x - 8, y + t, o.s, { fill: C.L, 'font-size': 18, 'text-anchor': 'end' });
  return gross(s, 17);
}
