// Bild zu «Abwechslung Runde 2»: Spannung gegen Punkt A, wenn man einmal um die Masche läuft.
// Referenz für Achsen und Gitter: K0693 (Diagramm mit Gitter). Farben: Erzeugerspannung blau, Teilspannung magenta.
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';

import { schaltung, type Schalt } from './bilder';

const FS = 20;
const M = { 'text-anchor': 'middle' };

/** Punkte A, B, C … mit Spannung in V, dazwischen je ein Bauteil (quelle = blau, sonst magenta). werte = Beschriftung der Änderung. */
export function verlauf(v: number[], teile: { n: string; quelle?: boolean; wert?: string }[]) {
  const max = Math.max(...v) + 1, H = 430, s = blatt(H, 'Spannung gegen Punkt A entlang der Masche');
  const X0 = 74, XE = 600, YA = 52, YE = 340, n = v.length - 1;
  const X = (i: number) => X0 + (i / n) * (XE - X0), Y = (u: number) => YE - (u / max) * (YE - YA);
  for (let u = 0; u <= max; u++) {
    line(s, X0, Y(u), XE, Y(u), { stroke: u % 2 ? '#e6e9ed' : '#c8ced6' });
    if (u % 2 === 0) txt(s, X0 - 10, Y(u) + 7, String(u), { 'text-anchor': 'end', 'font-size': FS });
  }
  v.forEach((_, i) => {
    line(s, X(i), YE, X(i), YA, { stroke: '#c8ced6' });
    txt(s, X(i), YE + 26, 'ABCDEFG'[i === n ? 0 : i], { ...M, 'font-size': FS, 'font-weight': 700 });
  });
  line(s, X0, YE, XE + 24, YE, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, X0, YE, X0, YA - 24, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  txt(s, X0 + 12, YA - 14, 'U gegen A in V', { 'font-size': FS, 'font-weight': 600 });
  teile.forEach((t, i) => {
    const farbe = t.quelle ? C.L : C.F, xm = (X(i) + X(i + 1)) / 2;
    line(s, X(i), Y(v[i]), X(i + 1), Y(v[i + 1]), { stroke: farbe, 'stroke-width': 3.4 });
    txt(s, xm, YE + 54, t.n, { ...M, fill: farbe, 'font-size': FS, 'font-weight': 600 });
    if (t.wert) txt(s, xm, YE + 80, t.wert, { ...M, fill: farbe, 'font-size': FS });
  });
  v.forEach((u, i) => s.append(el('circle', { cx: X(i), cy: Y(u), r: 5.5, fill: '#fff', stroke: C.INK, 'stroke-width': 2.2 })));
  return s;
}

/** Masche mit zwei Quellen. Die Angabe rechts steht zweizeilig, sonst ragt «U02 = 12,6 V» aus dem Blatt. */
export function masche2(p: Omit<Schalt, 'u02'> & { u02: string }, titel: string) {
  const s = schaltung({ ...p, u02: 'U02 =' }, titel);
  txt(s, 552, 182, p.u02, { fill: C.L, 'font-weight': 600, 'font-size': 18 });
  return s;
}
