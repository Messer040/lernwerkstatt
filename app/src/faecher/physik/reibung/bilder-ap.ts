// Bild zu ap.ts: Scheibenbremse im Schnitt, eigenes Motiv. Referenz: K0484 (Bremsbeläge beidseitig).
import { C, blatt, el, gross, kraft, line, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

type A = Record<string, string | number>;
const T = 18;

/** Scheibenbremse im Schnitt: Bremsscheibe auf Nabe, Sattel oben, zwei Kolben mit Belägen. r = mittlerer Reibradius. */
export function scheibenbremse(o: { FN: string; r: string }): SVGSVGElement {
  const s = blatt(470, 'Scheibenbremse im Schnitt mit zwei Bremsbelägen'), yB = 130, yA = 350;
  const R = (x: number, y: number, w: number, h: number, a: A = {}) => s.append(el('rect', { x, y, width: w, height: h, fill: '#e3e8ef', stroke: C.INK, 'stroke-width': 2, ...a }));
  const hat = ref(s, 'hat');
  // Bremssattel, oben über die Scheibe
  s.append(el('path', { d: `M190,40 H450 V104 H376 V70 H264 V104 H190 Z M190,156 H264 V186 H190 Z M376,156 H450 V186 H376 Z`, fill: hat, stroke: C.INK, 'stroke-width': 2 }));
  // Kolben (nicht geschnitten) und Beläge
  R(196, 106, 80, 48); R(364, 106, 80, 48);
  R(276, 94, 28, 72, { fill: '#a8683c' }); R(336, 94, 28, 72, { fill: '#a8683c' });
  // Bremsscheibe mit Nabe auf der Welle
  s.append(el('path', { d: `M306,84 H334 V290 H368 V322 H272 V290 H306 Z`, fill: hat, stroke: C.INK, 'stroke-width': 2 }));
  R(230, 322, 180, 56);
  s.append(el('path', { d: `M306,452 V404 H272 V378 H368 V404 H334 V452 Z`, fill: hat, stroke: 'none' }));
  s.append(el('path', { d: `M306,452 V404 H272 V378 H368 V404 H334 V452`, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('path', { d: 'M302,452 q9,-8 18,0 t18,0', fill: 'none', stroke: C.INK })); // Bruchlinie: Scheibe geht unten weiter
  mittellinie(s, 206, yA, 434, yA);
  mittellinie(s, 170, yB, 470, yB);
  kraft(s, 90, yB, 192, yB, o.FN, 40, yB - 18, { 'font-size': T });
  kraft(s, 550, yB, 448, yB, o.FN, 490, yB - 18, { 'font-size': T });
  massV(s, yB, yA, 520, o.r, 440);
  const wort = (t: string, x: number, y: number, x2: number, y2: number, ende = false) => {
    txt(s, x, y, t, { 'font-size': T, 'text-anchor': ende ? 'end' : 'start' });
    line(s, ende ? x + 4 : x - 4, y - 6, x2, y2);
    s.append(el('circle', { cx: x2, cy: y2, r: 2.6, fill: C.INK }));
  };
  wort('Bremsbelag', 170, 230, 286, 150, true);
  wort('Bremsscheibe', 190, 282, 316, 240, true);
  wort('Bremssattel', 170, 34, 210, 56, true);
  wort('Welle', 170, 380, 244, 364, true);
  return gross(s, T);
}
