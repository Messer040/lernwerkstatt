// Bilder zu «Abwechslung Runde 2», Kapitel Fügen (fg56, fg59). Eigene Zeichnungen, nicht massstäblich.
// Kehlnaht: a = Höhe des grössten gleichschenkligen Dreiecks, z = Schenkellänge (TB S. 97). Klebung Rohr: TB S. 412. Katalog: K0342.
import { C, LB, blatt, el, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = { stroke: C.INK, 'stroke-width': LB.breit };
const poly = (s: S, pts: number[][], o: Record<string, string | number>) => s.append(el('polygon', { points: pts.map((p) => p.map((v) => +v.toFixed(1)).join(',')).join(' '), ...B, 'stroke-linejoin': 'round', ...o }));
const T = { 'font-size': 20, fill: C.L } as const;
function hat2(s: S): string {
  const id = `${s.getAttribute('data-mid')}hat2`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 6, height: 6, patternTransform: 'rotate(-45)' },
    el('rect', { width: 6, height: 6, fill: '#bdbdbd' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#8a8a8a', 'stroke-width': 1.2 })));
  return `url(#${id})`;
}

/** Zwei Kehlnähte nebeneinander im gleichen Massstab: links Schenkellänge z wie bestellt, rechts a gleich gross wie z. */
export function zUndA(o: { z: string; a: string; a2: string; z2: string }): S {
  const s = blatt(340, 'Kehlnaht: z und a verglichen');
  const h2 = hat2(s), yb = 220, k = 78;
  ([[70, k, o.z, o.a, 'bestellt'], [380, k * Math.SQRT2, o.z2, o.a2, 'geschweisst']] as [number, number, string, string, string][]).forEach(([x, z, tz, ta, n]) => {
    poly(s, [[x - 40, yb], [x + 210, yb], [x + 210, yb + 32], [x - 40, yb + 32]], { fill: ref(s, 'hat') });
    poly(s, [[x, 70], [x + 32, 70], [x + 32, yb], [x, yb]], { fill: h2 });
    const cx = x + 32;
    poly(s, [[cx, yb], [cx + z, yb], [cx, yb - z]], { fill: '#e7c99a' });
    line(s, cx, yb, cx + z / 2, yb - z / 2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, cx + z / 2 + 10, yb - z / 2 - 6, ta, T);
    massH(s, cx, cx + z, yb + 64, '', yb + 32, yb + 32);
    txt(s, cx + z / 2, yb + 88, tz, { ...T, 'text-anchor': 'middle' });
    txt(s, x + 85, 40, n, { 'font-size': 20, 'text-anchor': 'middle', 'font-weight': 600 });
  });
  return s;
}

/** Rohr in Kappe geklebt (Längsschnitt), Druck drückt auf den Kappenboden. */
export function kappe(o: { d: string; l: string; F: string; p: string; unten: string }): S {
  const s = blatt(366, 'Aufgeklebte Kappe auf einem Rohr');
  const cy = 170, xR = 90, xK = 280, xE = 460, xB = 500, r = 58, R = 82, kl = 7, RK = 122, h2 = hat2(s);
  for (const v of [-1, 1]) {
    const q = (a: number, b: number, c: number, d: number, fill: string, o2: Record<string, string | number> = {}) => s.append(el('rect', { x: a, y: v < 0 ? cy - d : cy + c, width: b - a, height: d - c, fill, ...B, ...o2 }));
    q(xR, xE, r, R, ref(s, 'hat'));
    q(xK, xE, R, R + kl, '#f2d33a', { 'stroke-width': 1 });
  }
  // Kappe als Pfad: ein geschnittenes Teil mit Boden, keine abgesetzte Welle
  s.append(el('path', { d: `M${xK},${cy - RK} H${xB} V${cy + RK} H${xK} V${cy + R + kl} H${xE} V${cy - R - kl} H${xK} Z`, fill: h2, ...B, 'stroke-linejoin': 'round' }));
  for (const x of [xR, xE]) line(s, x, cy - r, x, cy + r, B);
  mittellinie(s, xR - 16, cy, xB + 16, cy);
  massV(s, cy - R, cy + R, xR - 24, '', xR);
  txt(s, xR - 32, cy, o.d, { ...T, 'text-anchor': 'middle', transform: `rotate(-90 ${xR - 32} ${cy})` });
  line(s, xK, cy + RK + 3, xK, cy + RK + 34); line(s, xE, cy + R + kl + 3, xE, cy + RK + 34);
  line(s, xK, cy + RK + 28, xE, cy + RK + 28, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, (xK + xE) / 2, cy + RK + 21, o.l, { ...T, 'text-anchor': 'middle' });
  txt(s, 190, cy - 16, o.p, { 'font-size': 20, fill: C.V, 'font-weight': 600, 'text-anchor': 'middle' });
  for (const y of [-36, 26]) line(s, 330, cy + y, xE - 6, cy + y, { stroke: C.V, 'stroke-width': 2.6, 'marker-end': ref(s, 'V') });
  line(s, xB + 4, cy, xB + 86, cy, { stroke: C.F, 'stroke-width': 3.4, 'marker-end': ref(s, 'F') });
  txt(s, xB + 56, cy - 16, o.F, { 'font-size': 20, fill: C.F, 'font-weight': 600, 'text-anchor': 'middle' });
  txt(s, 180, 42, 'Klebschicht (gelb)', { 'font-size': 19, 'text-anchor': 'middle' });
  line(s, 200, 50, xK + 20, cy - R - 3);
  txt(s, 320, 350, o.unten, { 'font-size': 19, fill: C.GRAU, 'text-anchor': 'middle' });
  return s;
}
