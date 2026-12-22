// Bilder zu «Abwechslung Runde 2», Kapitel Welle-Nabe (wn51, wn53). Eigene Zeichnungen, nicht massstäblich.
// Referenz Nutmasse: Tabellenbuch S. 253 (t_1, t_2, d_1); Schraffur nach S. 74. Katalog: K0062 (Nabe mit Passfeder).
import { C, LB, blatt, el, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = { stroke: C.INK, 'stroke-width': LB.breit };
const pfad = (s: S, d: string, o: Record<string, string | number>) => s.append(el('path', { d, ...o }));
const rect = (s: S, x: number, y: number, w: number, h: number, fill: string) => s.append(el('rect', { x, y, width: w, height: h, fill, ...B }));
const T = { 'font-size': 19, fill: C.L } as const;
/** Senkrechtes Mass mit waagrechter Masszahl neben der Linie. */
function mV(s: S, y1: number, y2: number, x: number, t: string, xa: number) {
  massV(s, y1, y2, x, '', xa);
  const links = x < xa;
  txt(s, x + (links ? -8 : 8), (y1 + y2) / 2 + 6, t, { ...T, 'text-anchor': links ? 'end' : 'start' });
}
function hat2(s: S): string {
  const id = `${s.getAttribute('data-mid')}hat2`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 6, height: 6, patternTransform: 'rotate(-45)' },
    el('rect', { width: 6, height: 6, fill: '#bdbdbd' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#8a8a8a', 'stroke-width': 1.2 })));
  return `url(#${id})`;
}

/** Wellennut und Nabennut getrennt im Querschnitt, mit den Prüfmassen d_1 − t_1 und d_1 + t_2. */
export function nutMasse(o: { b: string; welle: string; nabe: string }): S {
  const s = blatt(380, 'Nutmasse an Welle und Nabe');
  const cy = 200, R = 78, b2 = 22, xW = 190, xN = 450, RN = 118;
  const yw = cy - Math.sqrt(R * R - b2 * b2), yg = cy - R + 34, yn = cy - R - 22;
  // Welle im Querschnitt
  pfad(s, `M${xW - b2},${yw.toFixed(1)} A${R},${R} 0 1 0 ${xW + b2},${yw.toFixed(1)} V${yg} H${xW - b2} Z`, { fill: ref(s, 'hat'), ...B });
  mittellinie(s, xW - R - 12, cy, xW + R + 12, cy);
  mittellinie(s, xW, cy - R - 12, xW, cy + R + 12);
  mV(s, yg, cy + R, 84, o.welle, xW - b2);
  massH(s, xW - b2, xW + b2, 84, '', yw, yw);
  txt(s, xW, 76, o.b, { ...T, 'text-anchor': 'middle' });
  // Nabe im Querschnitt
  pfad(s, `M${xN - RN},${cy} a${RN},${RN} 0 1 0 ${2 * RN},0 a${RN},${RN} 0 1 0 ${-2 * RN},0 Z M${xN - b2},${yw.toFixed(1)} A${R},${R} 0 1 0 ${xN + b2},${yw.toFixed(1)} V${yn} H${xN - b2} Z`,
    { fill: ref(s, 'hat'), 'fill-rule': 'evenodd', ...B });
  mittellinie(s, xN - RN - 12, cy, xN + RN + 12, cy);
  mittellinie(s, xN, cy - RN - 12, xN, cy + RN + 12);
  // Prüfmass in der freien Bohrung
  line(s, xN + 12, yn, xN + 12, cy + R - 1, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, xN - 8, cy + 34, o.nabe, { ...T, 'text-anchor': 'end' });
  txt(s, xW, 356, 'Welle', { 'font-size': 19, fill: C.GRAU, 'text-anchor': 'middle' });
  txt(s, xN, 356, 'Nabe', { 'font-size': 19, fill: C.GRAU, 'text-anchor': 'middle' });
  return s;
}

/** Flanschkupplung mit einem Abscherstift parallel zur Achse. Ansicht mit Teilschnitt am Stift. */
export function abscherstift(o: { r: string; F: string; d: string; unten: string }): S {
  const s = blatt(400, 'Kupplung mit Abscherstift');
  const cy = 236, x0 = 226, xm = 310, x1 = 394, RF = 138, rS = 34, yS = 134;
  rect(s, 90, cy - rS, x0 - 90, 2 * rS, C.STAHL);
  rect(s, x1, cy - rS, 550 - x1, 2 * rS, C.STAHL);
  rect(s, x0, cy - RF, xm - x0, 2 * RF, C.STAHL);
  rect(s, xm, cy - RF, x1 - xm, 2 * RF, C.STAHL);
  // Teilschnitt um den Stift, Bruchlinie schmal und frei
  const h2 = hat2(s), yo = cy - RF, yu = 176;
  pfad(s, `M${x0},${yo} H${xm} V${yu} q-14,8 -28,0 q-14,-8 -28,1 q-14,8 -28,-1 Z`, { fill: ref(s, 'hat'), stroke: 'none' });
  pfad(s, `M${xm},${yo} H${x1} V${yu} q-14,8 -28,0 q-14,-8 -28,1 q-14,8 -28,-1 Z`, { fill: h2, stroke: 'none' });
  for (const x of [xm, x1]) pfad(s, `M${x},${yu} q-14,8 -28,0 q-14,-8 -28,1 q-14,8 -28,-1`, { fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal });
  for (const [xa, xb] of [[x0, xm], [xm, x1]]) pfad(s, `M${xa},${yu} V${yo} H${xb} V${yu}`, { fill: 'none', ...B });
  rect(s, x0 + 14, yS - 11, x1 - x0 - 28, 22, '#f3d98b');
  line(s, xm, yS - 11, xm, yS + 11, { stroke: C.V, 'stroke-width': 5 });
  mittellinie(s, 70, cy, 570, cy);
  mittellinie(s, x0 - 14, yS, x1 + 14, yS);
  mV(s, yS, cy, 190, o.r, x0 - 14);
  line(s, 452, 84, xm + 4, yS - 6, { stroke: C.INK });
  txt(s, 458, 78, 'Scherfläche', { 'font-size': 19, fill: C.V, 'font-weight': 600 });
  txt(s, 458, 102, o.d, { ...T });
  txt(s, 458, 150, o.F, { 'font-size': 19, fill: C.F, 'font-weight': 600 });
  txt(s, 458, 174, 'senkrecht zum Blatt', { 'font-size': 17, fill: C.F });
  txt(s, 310, 394, o.unten, { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'middle' });
  return s;
}
