// Lösungsbilder zu «Abwechslung Runde 2», Kapitel Federn (fe29–fe33). Eigene Motive.
// Referenz: Tabellenbuch, Zylindrische Schrauben-Druckfedern (Federkennlinie mit s_1, s_n, F_1, F_n).
import { C, blatt, boden, el, kraft, line, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import * as D from '../../mathe/diagramme/bilder';

type S = SVGSVGElement;
const T = { 'font-size': 20 } as const;
/** Feder als Sinnbild (Zickzack) zwischen zwei Punkten, senkrecht oder waagrecht. */
function zickzack(s: S, x1: number, y1: number, x2: number, y2: number, b: number, n: number) {
  const L = Math.hypot(x2 - x1, y2 - y1), u = [(x2 - x1) / L, (y2 - y1) / L], q = [-u[1], u[0]], p = [`${x1},${y1}`];
  for (let i = 0; i < 2 * n; i++) { const t = (L * (i + 0.5)) / (2 * n), k = i % 2 ? -b : b; p.push(`${(x1 + u[0] * t + q[0] * k).toFixed(1)},${(y1 + u[1] * t + q[1] * k).toFixed(1)}`); }
  s.append(el('polyline', { points: [...p, `${x2},${y2}`].join(' '), fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
}

/** Siebrahmen auf vier Ecken, je zwei Federn übereinander. Gezeichnet sind die zwei vorderen Ecken. */
export function siebrahmen(o: { FG: string; FE: string; R: string }): S {
  const s = blatt(370, 'Siebrahmen auf Federn');
  boden(s, 60, 322, 520, 16);
  for (const x of [130, 510]) {
    zickzack(s, x, 322, x, 236, 22, 4); zickzack(s, x, 226, x, 140, 22, 4);
    s.append(el('rect', { x: x - 34, y: 226, width: 68, height: 10, fill: '#c8d3df', stroke: C.INK, 'stroke-width': 1.5 }));
    kraft(s, x + 48, 214, x + 48, 144, o.FE, x === 130 ? x + 60 : x + 58, 186, T);
    txt(s, x - 34, 190, o.R, { ...T, 'text-anchor': 'end' }); txt(s, x - 34, 286, o.R, { ...T, 'text-anchor': 'end' });
  }
  s.append(el('rect', { x: 80, y: 96, width: 480, height: 44, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  txt(s, 110, 125, 'Siebrahmen', T);
  kraft(s, 320, 112, 320, 214, o.FG, 332, 204, T);
  txt(s, 320, 40, 'hinten stehen nochmals zwei gleiche Ecken', { ...T, 'text-anchor': 'middle' });
  txt(s, 320, 240, 'in jeder Ecke: Reihe', { ...T, 'text-anchor': 'middle' }); txt(s, 320, 268, '4 Ecken: parallel', { ...T, 'text-anchor': 'middle' });
  return s;
}

const teilung = (max: number) => { const k = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500].find((q) => max / q <= 6) ?? 1000; return { schritt: k, max: Math.ceil(max / k) * k }; };

/** Kennlinie aus Messpunkten, gestrichelt die Verlängerung des geraden Teils. */
export function messKennlinie(pts: [number, number][], R: number): S {
  const sm = pts[pts.length - 1][0], y = teilung(pts[pts.length - 1][1] * 1.05);
  return D.linien({ titel: 'Kennlinie aus Messwerten', x: { max: sm, schritt: 5, zeichen: 's', einheit: 'mm' }, y: { ...y, zeichen: 'F', einheit: 'N' },
    kurven: [{ pts: [[0, 0], [sm, R * sm]], strich: true, farbe: C.R }, { pts, marken: true, farbe: C.F }] });
}

/** Arbeitslinie einer Druckfeder mit Punkt bei F_1 und Endpunkt F_n. */
export function arbeitslinie(o: { R: number; s1: number; sn: number }): S {
  const x = teilung(o.sn * 1.08), y = teilung(o.sn * o.R * 1.1);
  return D.linien({ titel: 'Federkennlinie der Druckfeder', x: { ...x, zeichen: 's', einheit: 'mm' }, y: { ...y, zeichen: 'F', einheit: 'N' },
    kurven: [{ f: (q) => o.R * q, bis: o.sn, farbe: C.F }],
    punkte: [{ x: o.s1, y: o.R * o.s1, t: 'F_1', lage: 'ol', ablesen: true, tx: fmt(o.s1, 1), ty: fmt(o.R * o.s1, 0) }, { x: o.sn, y: o.R * o.sn, t: 'F_n', lage: 'ol', farbe: C.R }] });
}

/** Zugfeder ungespannt und mit Kraft: L_0, L und der Weg s. */
export function zugWeg(o: { L0: string; L: string; s: string; F: string; v: number }): S {
  const s = blatt(330, 'Zugfeder: Länge und Weg'), x0 = 80, a = 200, b = Math.min(430, a * o.v);
  const mass = (x1: number, x2: number, y: number, t: string) => { for (const x of [x1, x2]) line(s, x, y - 34, x, y + 6); line(s, x1, y, x2, y, { 'marker-start': `url(#${s.getAttribute('data-mid')}D)`, 'marker-end': `url(#${s.getAttribute('data-mid')}D)` }); txt(s, (x1 + x2) / 2, y - 8, t, { ...T, fill: C.L, 'text-anchor': 'middle' }); };
  ([[70, a], [210, b]] as [number, number][]).forEach(([y, len], i) => {
    s.append(el('rect', { x: x0 - 16, y: y - 36, width: 16, height: 72, fill: `url(#${s.getAttribute('data-mid')}hat)`, stroke: '#555' }));
    zickzack(s, x0, y, x0 + len, y, 18, 8);
    if (i) kraft(s, x0 + len, y, x0 + len + 70, y, o.F, x0 + len + 24, y - 14, T);
  });
  mass(x0, x0 + a, 124, o.L0); mass(x0, x0 + b, 304, o.L); mass(x0 + a, x0 + b, 262, o.s);
  return s;
}

/** Kennlinien von drei Federn mit verschieden vielen Windungen. */
export function windungen(R: number[], i: number[]): S {
  const y = teilung(R[0] * 10);
  return D.linien({ titel: 'Mehr Windungen, weichere Feder', x: { max: 12, schritt: 2, zeichen: 's', einheit: 'mm' }, y: { ...y, zeichen: 'F', einheit: 'N' },
    kurven: R.map((r, k) => ({ f: (q: number) => r * q, bis: 10, farbe: D.FARBEN[k], name: `i_f = ${fmt(i[k], 1)}` })) });
}
