// Lösungsbilder zu «Abwechslung Runde 2», Kapitel Dichtungen (di28–di31). Eigene Motive.
// Referenz: Tabellenbuch, Radial-Wellendichtringe (Einbaumasse, Fase an der Welle) und O-Ringe (Einbauraum h, b); Ringquerschnitt wie bilder.ts.
import { C, blatt, el, line, massH, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type P = [number, number];
const M = { 'text-anchor': 'middle' } as const, T = { 'font-size': 20 } as const;
const OEL = '#f8d3a2', WASSER = '#cfe6f7', WELLE = '#e6ebf1', FETT = '#f9d949';

function bild(titel: string, h: number) {
  const s = blatt(h, titel), id = `${s.getAttribute('data-mid')}g`;
  s.querySelector('defs')!.append(
    el('pattern', { id: `${id}K`, patternUnits: 'userSpaceOnUse', width: 8, height: 8, patternTransform: 'rotate(45)' }, el('rect', { width: 8, height: 8, fill: '#8b9097' }), el('path', { d: 'M4,0V8M0,4H8', stroke: '#23282f', 'stroke-width': 1 })),
    el('pattern', { id: `${id}H`, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(-45)' }, el('rect', { width: 9, height: 9, fill: '#cfe0f1' }), el('line', { x1: 4, y1: 0, x2: 4, y2: 9, stroke: '#3d4b5c', 'stroke-width': 1 })));
  return { s, K: `url(#${id}K)`, H: `url(#${id}H)` };
}
const poly = (s: S, p: P[], fill: string, w = 1.8) => s.append(el('polygon', { points: p.map((q) => q.map((c) => c.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round' }));
const fl = (s: S, x: number, y: number, w: number, h: number, fill: string) => s.append(el('rect', { x, y, width: w, height: h, fill }));
/** Senkrechtes Mass über die halbe Höhe (Halbschnitt): Pfeil oben, unten bis zur Mittellinie. */
function halbMass(s: S, x: number, y: number, ax: number, xa: number, t: string, tx = 8) {
  line(s, xa, y, x + (x > xa ? 8 : -8), y); line(s, x, ax + 14, x, y, { 'marker-end': ref(s, 'D') });
  txt(s, x + tx, (y + ax) / 2 + 7, t, { ...T, fill: C.L });
}

/** Einbauraum für einen Radial-Wellendichtring: links Bohrung mit Tiefe, rechts Wellenende mit Fase. */
export function rwdrEinbau(o: { d2: string; t: string; d1: string; d3: string }): S {
  const { s, H } = bild('Bohrung und Wellenende für einen Wellendichtring', 360), ax = 320;
  poly(s, [[60, 60], [280, 60], [280, 200], [180, 200], [180, 120], [60, 120]], H);
  line(s, 60, 120, 60, ax, { 'stroke-width': 1.8 }); line(s, 180, 200, 180, ax, { 'stroke-width': 1.8 }); line(s, 280, 200, 280, ax, { 'stroke-width': 1.8 });
  mittellinie(s, 40, ax, 300, ax); massH(s, 60, 180, 42, '', 60, 120); txt(s, 120, 32, o.t, { ...T, ...M, fill: C.L });
  halbMass(s, 90, 120, ax, 90, o.d2); 
  const y1 = 150, y3 = 172, xf = 414;
  s.append(el('polyline', { points: `${xf},${ax} ${xf},${y3} ${xf + 60},${y1} 616,${y1} 616,${ax}`, fill: WELLE, stroke: C.INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round' })); // unten offen: dort liegt nur die Mittellinie
  line(s, xf + 60, y1, xf + 60, ax, { 'stroke-width': 1.8 });
  mittellinie(s, 340, ax, 630, ax); halbMass(s, 360, y3, ax, xf, o.d3, -8); halbMass(s, 500, y1, ax, 500, o.d1);
  s.querySelectorAll('text').forEach((t) => { if (t.textContent === o.d3) { t.setAttribute('x', '338'); t.setAttribute('y', '154'); } });
  line(s, xf, y1 - 2, xf + 60, y1 - 2, { stroke: C.GRAU, 'stroke-dasharray': '4 4' }); txt(s, xf + 40, 116, 'Fase', { ...T, ...M });
  return s;
}

/** O-Ring in einer Stirnnut eines Flanschdeckels, Halbschnitt mit senkrechter Achse. Der Druck kommt von innen. */
export function stirnnut(o: { h: string; b: string; da: string }): S {
  const { s, H, K } = bild('O-Ring in der Stirnnut eines Deckels', 380), ax = 110, yf = 190, x1 = 330, x2 = 436, yn = 136;
  // Behälter mit Öffnung unten, Deckel oben mit Nut
  fl(s, ax, yf, 130, 100, OEL);
  poly(s, [[240, yf], [600, yf], [600, 290], [240, 290]], '#dfe5ec'); 
  for (let x = 250; x < 690; x += 14) { const a = Math.max(240, x - 100), b = Math.min(600, x); if (b > a) line(s, a, 290 - (a - (x - 100)), b, 290 - (b - (x - 100)), { stroke: '#7c8896', 'stroke-width': 1 }); }
  poly(s, [[ax, 70], [600, 70], [600, yf], [x2, yf], [x2, yn], [x1, yn], [x1, yf], [ax, yf]], H);
  fl(s, x1 + 1, yn + 1, x2 - x1 - 2, yf - yn - 2, OEL);
  s.append(el('rect', { x: x2 - 80, y: yn, width: 80, height: yf - yn, rx: 24, fill: K, stroke: C.INK, 'stroke-width': 1.8 }));
  line(s, ax, 290, 240, 290, { 'stroke-width': 1.8 }); // Kante der offenen Bohrung
  line(s, 240, yf, 600, yf, { 'stroke-width': 2 }); mittellinie(s, ax, 30, ax, 366);
  massH(s, x1, x2, 330, '', yf, yf); txt(s, 383, 356, o.b, { ...T, ...M, fill: C.L });
  line(s, x2, yn, 540, yn); line(s, 526, yn, 526, yf, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); 
  s.append(el('rect', { x: 534, y: 148, width: 62, height: 28, fill: '#fff', rx: 4 })); txt(s, 565, 170, o.h, { ...T, ...M, fill: C.L });
  line(s, x2, yn, x2, 38); line(s, ax - 14, 46, x2, 46, { 'marker-end': ref(s, 'D') }); txt(s, 270, 36, o.da, { ...T, ...M, fill: C.L });
  txt(s, 175, 260, 'Druck', { ...T, ...M }); line(s, 210, 232, 300, 232, { stroke: C.V, 'stroke-width': 3.5, 'marker-end': ref(s, 'V') });
  txt(s, 520, 104, 'Deckel', { ...T, ...M, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' });
  return s;
}

/** Ringquerschnitt Form A oder AS. Feder und Lippe zeigen nach rechts, mit links gespiegelt. x = linke Kante, yo = Bohrung, k = Massstab. */
function ring(s: S, K: string, x: number, yo: number, k: number, links: boolean, as = false) {
  const Q = (p: P[]): P[] => p.map(([u, v]) => [x + (links ? 110 - u : u) * k, yo + (v - 80) * k]);
  const hinten: P[] = as ? [[40, 202], [28, 204], [5, 221], [0, 212]] : [[16, 198], [0, 194]];
  poly(s, Q([[0, 86], [6, 80], [106, 80], [110, 84], [110, 106], [28, 106], [28, 168], [62, 178], [66, 187], [90, 187], [95, 172], [102, 176], [102, 198], [80, 221], [58, 202], ...hinten]), K, 1.6);
  poly(s, Q([[12, 88], [101, 88], [101, 98], [22, 98], [22, 182], [12, 182]]), '#fff', 1.2);
  const [f] = Q([[78, 177]]);
  s.append(el('circle', { cx: f[0], cy: f[1], r: 9 * k, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
}
/** Zwei Ringe Rücken an Rücken zwischen Öl und Wasser. oelRechts: Lage des Öls. */
export function zweiRinge(oelRechts: boolean): S {
  const { s, K, H } = bild('Zwei Wellendichtringe zwischen Öl und Wasser', 350), w = 220, yb = 88, ax = 300;
  fl(s, 40, yb, 280, w - yb, oelRechts ? WASSER : OEL); fl(s, 320, yb, 280, w - yb, oelRechts ? OEL : WASSER);
  fl(s, 300, yb, 40, w - yb, FETT); fl(s, 284, 150, 72, w - 150, FETT);
  for (const x of [130, 510]) line(s, x, yb, x, w, { 'stroke-width': 1.8 }); // Kanten der offenen Bohrung
  s.append(el('rect', { x: 40, y: w, width: 560, height: ax - w, fill: WELLE })); line(s, 40, w, 600, w, { 'stroke-width': 2 });
  mittellinie(s, 24, ax, 616, ax);
  poly(s, [[130, 34], [510, 34], [510, yb], [130, yb]], H);
  const k = 0.93; ring(s, K, 204, yb, k, true); ring(s, K, 334, yb, k, false);
  txt(s, 256, 70, oelRechts ? '2' : '1', { ...T, ...M, 'font-weight': 700, stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke' }); txt(s, 386, 70, oelRechts ? '1' : '2', { ...T, ...M, 'font-weight': 700, stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke' });
  txt(s, 84, 160, oelRechts ? 'Wasser' : 'Öl', { ...T, ...M, 'font-weight': 600 }); txt(s, 556, 160, oelRechts ? 'Öl' : 'Wasser', { ...T, ...M, 'font-weight': 600 });
  txt(s, 320, 336, 'gelb: Fett zwischen den Ringen', { ...T, ...M }); txt(s, 320, 268, 'Welle', { ...T, ...M });
  return s;
}
