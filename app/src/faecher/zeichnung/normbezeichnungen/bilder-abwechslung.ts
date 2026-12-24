// Bild zu «Abwechslung Runde 2», nb28: Zylinderschraube im Grundlochgewinde, massstäblich.
// Darstellung: Tabellenbuch S. 91 (Schraubenverbindung) und S. 220 (Grundlochgewinde), Schraffur aneinander grenzender Teile S. 74.
// Die Schraube wird nicht geschnitten. Bei diesen kurzen Längen geht das Gewinde bis fast zum Kopf (ISO 4762).
import { C, LB, blatt, el, line, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = { stroke: C.INK, 'stroke-width': LB.breit };

/** Zweites Schraffurmuster in Gegenrichtung (aneinander grenzende Teile). */
function hat2(s: S): string {
  const id = `${s.getAttribute('data-mid')}hat2`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 6, height: 6, patternTransform: 'rotate(-45)' },
    el('rect', { width: 6, height: 6, fill: '#bdbdbd' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#8a8a8a', 'stroke-width': 1.2 })));
  return `url(#${id})`;
}

/** Halter (Dicke t) mit Zylinderschraube d × l auf einem Gehäuse. dk Kopf-⌀, kh Kopfhöhe, dh Durchgangsloch. Masse in mm. */
export function zylImGrundloch(o: { d: number; l: number; t: number; dk: number; kh: number; dh: number }): S {
  const s = blatt(420, 'Zylinderschraube im Schnitt: Halter und Gehäuse');
  const k = 300 / (o.kh + o.l + 1.3 * o.d), cx = 310, yo = 44 + o.kh * k, Y = (mm: number) => yo + mm * k;
  const a = (o.d / 2) * k, kr = a * 0.84, h = (o.dh / 2) * k, L = 170, R = 450;
  const yf = Y(o.t), yE = Y(o.l), yG = Y(o.l + 0.35 * o.d), yK = Y(o.l + 0.7 * o.d), spitze = yK + kr * Math.tan(Math.PI / 6), yU = 382;
  const poly = (p: [number, number][], fill: string) => s.append(el('polygon', { points: p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '), fill, ...B, 'stroke-linejoin': 'round' }));
  // Gehäuse mit Kernloch und Bohrspitze 120°
  poly([[L, yf], [R, yf], [R, yU], [L, yU]], hat2(s));
  poly([[cx - kr, yf], [cx + kr, yf], [cx + kr, yK], [cx, spitze], [cx - kr, yK]], '#fff');
  line(s, cx - kr, yK, cx + kr, yK, B);
  // Innengewinde unter der Schraube: Nenn-⌀ schmal, Gewindeende breit
  for (const v of [-1, 1]) line(s, cx + v * a, yE - 4, cx + v * a, yG);
  line(s, cx - a, yG, cx + a, yG, B);
  // Halter mit Durchgangsloch, Kante der Trennfuge im Spalt
  for (const v of [-1, 1]) {
    poly([[cx + v * h, yo], [v < 0 ? L : R, yo], [v < 0 ? L : R, yf], [cx + v * h, yf]], ref(s, 'hat'));
    line(s, cx + v * a, yf, cx + v * h, yf, B);
  }
  // Schraube in der Ansicht: Nenn-⌀ breit, Kern-⌀ schmal
  poly([[cx - a, yo], [cx + a, yo], [cx + a, yE - 5], [cx + kr, yE], [cx - kr, yE], [cx - a, yE - 5]], C.STAHL);
  line(s, cx - a, yE - 5, cx + a, yE - 5, B);
  line(s, cx - a, yo + 7, cx + a, yo + 7, B);
  for (const v of [-1, 1]) line(s, cx + v * kr, yo + 7, cx + v * kr, yE - 5);
  const b = (o.dk / 2) * k;
  poly([[cx - b, yo], [cx - b, 48], [cx - b + 4, 44], [cx + b - 4, 44], [cx + b, 48], [cx + b, yo]], C.STAHL);
  mittellinie(s, cx, 28, cx, yU + 12);
  const mV = (y1: number, y2: number, x: number, t: string, xa: number) => {
    massV(s, y1, y2, x, '', xa);
    txt(s, x + (x < xa ? -9 : 9), (y1 + y2) / 2 + 6, t, { fill: C.L, 'font-size': 19, 'text-anchor': x < xa ? 'end' : 'start' });
  };
  mV(yo, yf, 134, `t = ${o.t}`, L);
  mV(yf, yE, 134, `${o.l - o.t}`, cx - kr);
  mV(yo, yE, 490, `l = ${o.l}`, cx + kr);
  txt(s, cx + b + 14, 40, `M${o.d}`, { 'font-size': 20 });
  txt(s, L + 12, yU - 12, 'Gehäuse', { 'font-size': 19, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5 });
  return s;
}
