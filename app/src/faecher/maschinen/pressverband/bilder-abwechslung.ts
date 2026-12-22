// Bild zu «Abwechslung Runde 2», Kapitel Pressverband und Nieten (pv51). Eigene Zeichnung, nicht massstäblich.
// Niete in der Ansicht, aneinander grenzende Bleche in verschiedener Richtung schraffiert (TB S. 74).
import { C, LB, blatt, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = { stroke: C.INK, 'stroke-width': LB.breit };
const rect = (s: S, x: number, y: number, w: number, h: number, fill: string) => s.append(el('rect', { x, y, width: w, height: h, fill, ...B }));

/** Doppellaschennietung im Längsschnitt: zwei Bleche stossen aneinander, Laschen oben und unten, z Niete je Seite. */
export function doppellasche(o: { z: number; F: string; unten: string }): S {
  const s = blatt(340, 'Doppellaschennietung im Schnitt');
  const cx = 320, cy = 160, t = 32, tl = 22, sp = 6, ab = 58, halb = 32 + ab * o.z;
  s.querySelector('defs')!.append(el('pattern', { id: `${s.getAttribute('data-mid')}hat2`, patternUnits: 'userSpaceOnUse', width: 6, height: 6, patternTransform: 'rotate(-45)' },
    el('rect', { width: 6, height: 6, fill: '#bdbdbd' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#8a8a8a', 'stroke-width': 1.2 })));
  const h1 = ref(s, 'hat'), h2 = `url(#${s.getAttribute('data-mid')}hat2)`;
  rect(s, 86, cy - t / 2, cx - sp - 86, t, h1);
  rect(s, cx + sp, cy - t / 2, 554 - cx - sp, t, h1);
  for (const y of [cy - t / 2 - tl, cy + t / 2]) rect(s, cx - halb, y, 2 * halb, tl, h2);
  const yo = cy - t / 2 - tl, yu = cy + t / 2 + tl, r = 9;
  for (let i = 0; i < o.z; i++) for (const v of [-1, 1]) {
    const x = cx + v * (32 + ab * i + 4);
    s.append(el('path', { d: `M${x - 17},${yo} A17,15 0 0 1 ${x + 17},${yo} H${x + r} V${yu} H${x + 17} A17,15 0 0 1 ${x - 17},${yu} H${x - r} V${yo} Z`, fill: C.STAHL, ...B, 'stroke-linejoin': 'round' }));
    for (const y of [yo, yu]) line(s, x - r, y, x + r, y, B);
    for (const y of [cy - t / 2, cy + t / 2]) line(s, x - r, y, x + r, y, { stroke: C.V, 'stroke-width': 5 });
    mittellinie(s, x, yo - 26, x, yu + 26);
  }
  for (const v of [-1, 1]) {
    const x = cx + v * 236;
    line(s, x, cy, x + v * 62, cy, { stroke: C.F, 'stroke-width': 3.2, 'marker-end': ref(s, 'F') });
    txt(s, x + v * 32, cy - 26, o.F, { fill: C.F, 'font-weight': 600, 'font-size': 20, 'text-anchor': 'middle' });
  }
  txt(s, cx, 40, `${o.z} Niete je Seite`, { 'font-size': 20, 'text-anchor': 'middle' });
  txt(s, cx, 278, 'orange: Scherflächen, zwei an jedem Niet', { 'font-size': 19, fill: C.V, 'text-anchor': 'middle' });
  txt(s, cx, 310, o.unten, { 'font-size': 19, fill: C.GRAU, 'text-anchor': 'middle' });
  return s;
}

/** Buchse im Gehäuse im Schnitt: Pfeile zeigen, wie viel Bohrung und Buchse beim Erwärmen wachsen (stark überzeichnet). */
export function buchseWarm(o: { d: string; aussen: string; innen: string; rest: string }): S {
  const s = blatt(350, 'Buchse im Gehäuse, erwärmt');
  s.querySelector('defs')!.append(el('pattern', { id: `${s.getAttribute('data-mid')}hat2`, patternUnits: 'userSpaceOnUse', width: 6, height: 6, patternTransform: 'rotate(-45)' },
    el('rect', { width: 6, height: 6, fill: '#bdbdbd' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#8a8a8a', 'stroke-width': 1.2 })));
  const cy = 170, xa = 130, xb = 320, R = 74, r = 48, RA = 128, h1 = ref(s, 'hat'), h2 = `url(#${s.getAttribute('data-mid')}hat2)`;
  for (const v of [-1, 1]) {
    rect(s, xa, v < 0 ? cy - RA : cy + R, xb - xa, RA - R, h1);
    rect(s, xa, v < 0 ? cy - R : cy + r, xb - xa, R - r, h2);
  }
  for (const x of [xa, xb]) line(s, x, cy - r, x, cy + r, B);
  mittellinie(s, xa - 16, cy, xb + 16, cy);
  line(s, xa - 44, cy - R, xa - 44, cy + R, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  for (const y of [cy - R, cy + R]) line(s, xa - 52, y, xa - 3, y);
  txt(s, xa - 54, cy + 6, o.d, { 'font-size': 19, fill: C.L, 'text-anchor': 'end' });
  const pfeil = (y: number, n: number) => line(s, xb + 26, y, xb + 26, y - n, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  pfeil(cy - R - 6, 48);
  pfeil(cy - r + 4, 26);
  txt(s, xb + 46, cy - 104, 'Bohrung (Aluminium)', { 'font-size': 19 });
  txt(s, xb + 46, cy - 80, o.aussen, { 'font-size': 19, fill: C.V, 'font-weight': 600 });
  txt(s, xb + 46, cy - 46, 'Buchse (Stahl)', { 'font-size': 19 });
  txt(s, xb + 46, cy - 22, o.innen, { 'font-size': 19, fill: C.V, 'font-weight': 600 });
  txt(s, 320, 336, o.rest, { 'font-size': 19, fill: C.GRAU, 'text-anchor': 'middle' });
  return s;
}
