// Bilder zur Probeklausur Bemassung (Stoff TopDesign Kap. 5). Eigene Teile und Masse. Linien nach Normen-Auszug S. 57–59.
import { C, blatt, el, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { massS, massW } from './bilder';

type S = SVGSVGElement;
const K = 2.6, D = 1.1, FS = 20;
const ln = (s: S, x1: number, y1: number, x2: number, y2: number, w = K, o: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...o }));
const achse = (s: S, x1: number, y1: number, x2: number, y2: number) => ln(s, x1, y1, x2, y2, 1, { 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
const pfad = (s: S, d: string, fill = 'none', w = K) => s.append(el('path', { d, fill, stroke: w ? C.INK : 'none', 'stroke-width': w, 'stroke-linejoin': 'round' }));
const kreis = (s: S, x: number, y: number, r: number) => { s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': K })); achse(s, x - r - 12, y, x + r + 12, y); achse(s, x, y - r - 12, x, y + r + 12); };
/** Durchmesser mit Hinweislinie: Pfeil von aussen auf den Kreis, Richtung Mitte. */
const durchm = (s: S, x: number, y: number, r: number, t: string, xk: number, yk: number) => {
  const e = Math.hypot(xk - x, yk - y), w = [...t].length * 11.5 + 8;
  ln(s, xk, yk, x + ((xk - x) * r) / e, y + ((yk - y) * r) / e, D, { 'marker-end': ref(s, 'D') });
  ln(s, xk, yk, xk + w, yk, D); txt(s, xk + 4, yk - 6, t, { 'font-size': FS, fill: C.L });
};
const marke = (s: S, x: number, y: number, n: number) => {
  s.append(el('circle', { cx: x, cy: y, r: 15, fill: '#fff', stroke: C.V, 'stroke-width': 1.8 }));
  txt(s, x, y + 7, String(n), { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: C.V });
};

/** Winkelplatte mit vier Bemassungsfehlern: ⌀ fehlt, verdeckte Kante, doppelt bemasst, Mass bis Lochrand. nr = null: richtig bemasst. */
export function fehlerPlatte(nr: number[] | null): S {
  const s = blatt(350, nr ? 'Platte mit vier Bemassungsfehlern' : 'Platte richtig bemasst');
  const yo = 120, yu = 240;
  pfad(s, `M130,${yo} L390,${yo} L390,160 L530,160 L530,${yu} L130,${yu} Z`, '#fff');
  if (nr) {
    pfad(s, 'M440,240 L440,204 L490,204 L490,240', 'none', 0);
    for (const [a, b, c, d] of [[440, 240, 440, 204], [440, 204, 490, 204], [490, 204, 490, 240]]) ln(s, a, b, c, d, 1.4, { 'stroke-dasharray': '9 4' });
  } else {
    const id = `${s.getAttribute('data-mid')}kb`;
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(45)' },
      el('rect', { width: 9, height: 9, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 1 })));
    pfad(s, 'M418,240 C410,222 424,206 418,192 C434,180 452,192 466,185 C482,180 500,192 512,190 C506,208 518,222 511,240 Z', `url(#${id})`, D);
    pfad(s, 'M440,240 L440,204 L490,204 L490,240 Z', '#fff', 0);
    pfad(s, 'M440,240 L440,204 L490,204 L490,240'); ln(s, 130, 240, 440, 240); ln(s, 490, 240, 530, 240);
  }
  kreis(s, 240, 180, 24);
  durchm(s, 240, 180, 24, nr ? '24' : '⌀24', 296, 156);
  massW(s, 130, 390, 78, '130', yo); massW(s, 390, 530, 78, nr ? '70' : '(70)', yo, 160); massW(s, 130, 530, 34, '200', yo, 160);
  massW(s, 130, nr ? 216 : 240, 290, nr ? '43' : '55', yu, nr ? 180 : 216);
  massW(s, 440, 490, 290, '25', yu);
  massS(s, yo, yu, 80, '60', 130); massS(s, 160, yu, 586, '40', 530);
  if (nr) { marke(s, 350, 150, nr[0]); marke(s, 512, 300, nr[1]); marke(s, 510, 70, nr[2]); marke(s, 150 + 90, 306, nr[3]); }
  return s;
}

export const BLECHMASSE = ['Breite', 'Höhe', 'Lochabstand', 'Lochhöhe', 'Lochdurchmesser', 'Blechdicke'] as const;
export interface Blech { B: number; H: number; a: number; h: number; d: number; t: number }
/** Symmetrisches Blech mit zwei Löchern und Ausschnitt. fehlt = Index des Masses, das nicht eingetragen ist. */
export function symBlech(p: Blech, fehlt: number): S {
  const s = blatt(370, 'Symmetrisches Blech mit zwei Löchern');
  const k = 380 / p.B, xm = 340, yu = 290, x = (mm: number) => xm + mm * k, y = (mm: number) => yu - mm * k, r = (p.d / 2) * k;
  pfad(s, `M${x(-p.B / 2)},${yu} L${x(-p.B / 2)},${y(p.H)} L${x(p.B / 2)},${y(p.H)} L${x(p.B / 2)},${yu} Z`, '#fff');
  for (const v of [-1, 1]) kreis(s, x((v * p.a) / 2), y(p.h), r);
  achse(s, xm, y(p.H) - 16, xm, yu + 16);
  if (fehlt !== 0) massW(s, x(-p.B / 2), x(p.B / 2), yu + 58, String(p.B), yu);
  if (fehlt !== 1) massS(s, y(p.H), yu, 56, String(p.H), x(-p.B / 2));
  if (fehlt !== 2) massW(s, x(-p.a / 2), x(p.a / 2), y(p.H) - 38, String(p.a), y(p.h) - r - 12);
  if (fehlt !== 3) massS(s, y(p.h), yu, 108, String(p.h), x(-p.a / 2) - r - 12, x(-p.B / 2));
  if (fehlt !== 4) durchm(s, x(p.a / 2), y(p.h), r, `2× ⌀${p.d}`, x(p.a / 2) + 46, y(p.H) - 14);
  if (fehlt !== 5) txt(s, xm - 60, yu - 18, `t=${p.t}`, { 'font-size': FS, fill: C.L, 'text-anchor': 'middle' });
  return s;
}

export interface Bund { L1: number; L2: number; L: number; d: [number, number, number] }
/** Abgesetzter Bolzen, Längen parallel ab der rechten Stirnfläche. */
export function absatzBolzen(p: Bund): S {
  const s = blatt(400, 'Abgesetzter Bolzen mit Parallelbemassung');
  const xr = 560, k = 420 / p.L, x = (mm: number) => xr - mm * k, cy = 120, r = p.d.map((v) => v * 2.2);
  const f = 8;
  const oben = (v: number) => `M${x(p.L)},${cy} L${x(p.L)},${cy + v * r[0]} L${x(p.L2)},${cy + v * r[0]} L${x(p.L2)},${cy + v * r[1]} L${x(p.L1)},${cy + v * r[1]} L${x(p.L1)},${cy + v * r[2]} L${xr - f},${cy + v * r[2]} L${xr},${cy + v * (r[2] - f)} L${xr},${cy}`;
  pfad(s, oben(1)); pfad(s, oben(-1));
  ln(s, x(p.L2), cy - r[1], x(p.L2), cy + r[1]); ln(s, x(p.L1), cy - r[2], x(p.L1), cy + r[2]); ln(s, xr - f, cy - r[2], xr - f, cy + r[2]);
  achse(s, x(p.L) - 20, cy, xr + 20, cy);
  massW(s, x(p.L1), xr, 250, String(p.L1), cy + r[1], cy + r[2] - f); massW(s, x(p.L2), xr, 300, String(p.L2), cy + r[0], cy + r[2] - f); massW(s, x(p.L), xr, 350, String(p.L), cy + r[0], cy + r[2] - f);
  massS(s, cy - r[0], cy + r[0], 84, `⌀${p.d[0]}`, x(p.L));
  return s;
}

/** Platte mit Anschrägung oben rechts: Länge l und Winkel a. h eintragen = Lösung. */
export function schraege(p: { H: number; l: number; a: number }, loes?: string): S {
  const s = blatt(330, 'Platte mit Anschrägung');
  const h = p.l * Math.tan((p.a * Math.PI) / 180), k = Math.min(250 / p.l, 150 / p.H), xr = 450, yu = 250, yo = yu - p.H * k, xk = xr - p.l * k, yk = yo + h * k;
  pfad(s, `M110,${yu} L110,${yo} L${xk},${yo} L${xr},${yk} L${xr},${yu} Z`, '#fff');
  massW(s, xk, xr, yo - 34, String(p.l), yo, yk);
  massS(s, yo, yu, 66, String(p.H), 110);
  // Winkel an der verlängerten Oberkante
  const b = (p.a * Math.PI) / 180, R = (p.l * k) / Math.cos(b) + 34, E = R + 12;
  ln(s, xk, yo, xk + E, yo, D); ln(s, xr, yk, xk + E * Math.cos(b), yo + E * Math.sin(b), D);
  s.append(el('path', { d: `M${xk + R},${yo} A${R},${R} 0 0 1 ${xk + R * Math.cos(b)},${yo + R * Math.sin(b)}`, fill: 'none', stroke: C.INK, 'stroke-width': D, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
  txt(s, xk + R * Math.cos(b / 2) + 8, yo + R * Math.sin(b / 2) + 7, `${p.a}°`, { 'font-size': FS, fill: C.L });
  if (loes) massS(s, yo, yk, 596, loes, xk + E, xr);
  return s;
}
