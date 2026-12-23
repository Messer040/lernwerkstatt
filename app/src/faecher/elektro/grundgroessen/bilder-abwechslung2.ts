// Bild zu «Abwechslung Runde 2», Kapitel Grundgrössen (g52): Stromschiene mit Bohrung, Ansicht und Schnitt an der engsten Stelle.
import { C, blatt, el, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

/** b Breite, t Dicke, d Bohrung in mm. */
export function stromschiene(o: { b: number; t: number; d: number; I: string }) {
  const s = blatt(400, 'Stromschiene mit Bohrung: Ansicht und Schnitt A–A');
  const k = 130 / o.b, cy = 160, h = o.b * k, r = (o.d * k) / 2, xb = 270, y0 = cy - h / 2, y1 = cy + h / 2;
  // Ansicht von oben mit Bruchkanten
  const bruch = (x: number) => `C${x + 8},${y0 + h * 0.3} ${x - 8},${y0 + h * 0.7} ${x},${y1}`;
  s.append(el('path', { d: `M90,${y0} L430,${y0} ${bruch(430)} L90,${y1} C82,${y0 + h * 0.7} 98,${y0 + h * 0.3} 90,${y0} Z`, fill: '#e9b48a', stroke: 'none' }));
  for (const y of [y0, y1]) line(s, 90, y, 430, y, { 'stroke-width': 2 });
  for (const x of [90, 430]) s.append(el('path', { d: `M${x},${y0} ${bruch(x)}`, fill: 'none', stroke: C.INK }));
  // Stromlinien drängen sich an der Bohrung vorbei
  [-1, 1].forEach((v) => [0.35, 0.78].forEach((q) => {
    const ya = cy + v * (h / 2) * q, ym = cy + v * (r + (h / 2 - r) * (q < 0.5 ? 0.3 : 0.75));
    s.append(el('path', { d: `M104,${ya} C190,${ya} 210,${ym} ${xb},${ym} C330,${ym} 350,${ya} 410,${ya}`, fill: 'none', stroke: C.M, 'stroke-width': 2.6, 'marker-end': ref(s, 'M') }));
  }));
  s.append(el('circle', { cx: xb, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, xb - r - 12, cy, xb + r + 12, cy); mittellinie(s, xb, cy - r - 12, xb, cy + r + 12);
  txt(s, 104, y0 - 14, o.I, { 'font-size': 20, fill: C.M, 'font-weight': 600 });
  // Schnittverlauf
  for (const [a, b, yt] of [[y0 - 30, y0 - 8, y0 - 36], [y1 + 8, y1 + 30, y1 + 50]] as const) {
    line(s, xb, a, xb, b, { 'stroke-width': 2.6 });
    // Schnittpfeil: Blick von links, Spitze berührt die Schnittlinie (NA Fig. 50/1)
    const yp = a < y0 ? a + 4 : b - 4;
    line(s, xb - 34, yp, xb - 1, yp, { 'marker-end': ref(s, 'D') });
    txt(s, xb, yt, 'A', { 'font-size': 20, 'font-weight': 600, 'text-anchor': 'middle' });
  }
  massV(s, y0, y1, 46, String(o.b), 82);
  // Schnitt A–A: zwei Restflächen, Kanten der Bohrung dazwischen
  const xs = 502, w = Math.max(o.t * k, 24);
  for (const [a, b] of [[y0, cy - r], [cy + r, y1]]) s.append(el('rect', { x: xs, y: a, width: w, height: b - a, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 }));
  for (const x of [xs, xs + w]) line(s, x, cy - r, x, cy + r, { 'stroke-width': 2 });
  mittellinie(s, xs - 14, cy, xs + w + 14, cy);
  txt(s, xs + w / 2, y0 - 36, 'A–A', { 'font-size': 20, 'font-weight': 600, 'text-anchor': 'middle' });
  massV(s, cy - r, cy + r, xs - 30, `⌀${o.d}`, xs - 4);
  massH(s, xs, xs + w, y1 + 36, String(o.t), y1 + 4);
  txt(s, 60, 350, 'An der Bohrung bleiben zwei kleine Rechtecke.', { 'font-size': 20 });
  txt(s, 60, 378, 'Dort drängt sich der Strom, J ist am grössten.', { 'font-size': 20, fill: C.M });
  return s;
}
