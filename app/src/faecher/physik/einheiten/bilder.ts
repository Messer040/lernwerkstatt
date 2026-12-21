// Bilder zum Kapitel «Einheiten umrechnen» (Niveau-Check N14, 21.12.2026). Eigene Motive.
// Drehteil: Ansicht mit Absatzkante (docs/ZEICHENNORM.md), daneben die Stirnansicht mit Drehsinn und v_c.
// Längen blau, Geschwindigkeit orange (feste Farben).
import { C, LB, blatt, drehsinn, el, geschw, line, mittellinie, ref, txt } from '../../../core/draw/svg';
export { tabelle } from '../../werkstoff/kunststoffe/bilder';

type S = SVGSVGElement;
const MASSZ = { fill: C.L, 'font-size': 20 };

/** Innenmass senkrecht (Durchmesser in der Ansicht), Masszahl gedreht links der Masslinie. */
function durchmesser(s: S, x: number, y1: number, y2: number, label: string) {
  line(s, x, y1, x, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const my = (y1 + y2) / 2, tx = x - 8;
  txt(s, tx, my, label, { ...MASSZ, 'text-anchor': 'middle', transform: `rotate(-90 ${tx} ${my})` });
}

/**
 * Drehteil im Futter beim Längsdrehen (Ansicht) und Stirnansicht.
 * d: Beschriftung des bearbeiteten (grossen) Durchmessers, n: Drehzahl, v: Schnittgeschwindigkeit.
 */
export function drehteil(o: { d: string; n: string; v: string }): S {
  const s = blatt(300, 'Drehteil beim Längsdrehen');
  const y = 150, R = 70, r = 42, x0 = 110, xa = 300, x1 = 430;
  // Futter mit zwei Backen
  s.append(el('rect', { x: 30, y: 50, width: 70, height: 200, rx: 6, fill: '#c9ced6', stroke: '#555' }));
  s.append(el('rect', { x: 92, y: y - R - 22, width: 24, height: 22, fill: '#8c9198', stroke: '#555' }));
  s.append(el('rect', { x: 92, y: y + R, width: 24, height: 22, fill: '#8c9198', stroke: '#555' }));
  // Werkstück: Umriss, dann Absatzkante über den ganzen grossen Durchmesser
  const pts = [[x0, y - R], [xa, y - R], [xa, y - r], [x1, y - r], [x1, y + r], [xa, y + r], [xa, y + R], [x0, y + R]];
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  line(s, xa, y - R, xa, y + R, { stroke: C.STAHLRAND, 'stroke-width': LB.breit });
  mittellinie(s, 20, y, x1 + 22, y);
  durchmesser(s, 200, y - R, y + R, o.d);
  // Drehmeissel (Hartmetall) unten am grossen Durchmesser
  s.append(el('polygon', { points: `250,${y + R + 2} 238,${y + R + 30} 262,${y + R + 70} 300,${y + R + 70} 284,${y + R + 22}`, fill: '#f3d98b', stroke: C.INK, 'stroke-width': 1.2 }));
  // Stirnansicht rechts (von rechts gesehen): kleiner Zapfen vorne, Absatz dahinter
  const cx = 540, cy = y;
  s.append(el('circle', { cx, cy, r: R, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('circle', { cx, cy, r, fill: '#c3daf2', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  mittellinie(s, cx - R - 14, cy, cx + R + 14, cy);
  mittellinie(s, cx, cy - R - 14, cx, cy + R + 14);
  drehsinn(s, cx, cy, R + 22, true, -60, 70);
  txt(s, cx - 24, cy - R - 26, o.n, { fill: C.V, 'font-size': 20, 'font-weight': 600, 'text-anchor': 'end' });
  // v_c tangential am Umfang unten (Schneide)
  geschw(s, cx + 6, cy + R, cx - 66, cy + R);
  txt(s, cx - 66, cy + R + 30, o.v, { fill: C.V, 'font-size': 20, 'font-weight': 600 });
  txt(s, 30, 285, 'Ansicht', { 'font-size': 18, fill: C.GRAU });
  txt(s, cx - 40, 285, 'von rechts', { 'font-size': 18, fill: C.GRAU });
  return s;
}

/** Quader (Rohteil) schräg von vorne, Masse in mm. */
export function quader(o: { l: string; b: string; h: string; mat: string }): S {
  const s = blatt(270, 'Rohteil als Quader');
  const x = 150, y = 110, L = 300, H = 110, dx = 80, dy = -55;
  const fl = (p: number[][], fill: string) => s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': LB.breit }));
  fl([[x, y], [x + L, y], [x + L, y + H], [x, y + H]], '#d9dde3');
  fl([[x, y], [x + dx, y + dy], [x + L + dx, y + dy], [x + L, y]], '#eceef2');
  fl([[x + L, y], [x + L + dx, y + dy], [x + L + dx, y + H + dy], [x + L, y + H]], '#c3c8d0');
  // Masse als Beschriftung an den Kanten (blau)
  txt(s, x + L / 2, y + H + 32, o.l, { ...MASSZ, 'text-anchor': 'middle' });
  txt(s, x - 12, y + H / 2 + 7, o.h, { ...MASSZ, 'text-anchor': 'end' });
  txt(s, x + L + dx / 2 + 16, y + H + dy / 2 + 26, o.b, { ...MASSZ });
  txt(s, x + L / 2, y + H / 2 + 7, o.mat, { 'font-size': 20, 'text-anchor': 'middle', fill: C.INK, 'font-weight': 600 });
  txt(s, 30, 255, 'Masse in mm', { 'font-size': 18, fill: C.GRAU });
  return s;
}
