// Lösungsbilder zu «Abwechslung Runde 2», Kapitel Fräsen (fr45, fr46). Eigene Motive, Ansicht von oben.
// Referenz: K0062 (Wellenende mit Passfeder). Längen blau, Weg der Fräsermitte orange.
import { C, blatt, el, gross, line, massH, massV, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const FR = { fill: '#c3ccd6', 'fill-opacity': 0.75, stroke: C.INK, 'stroke-width': 1.6 };
const kreis = (s: S, x: number, y: number, r: number, a: Record<string, string | number>) => s.append(el('circle', { cx: x, cy: y, r, ...a }));

/** Passfedernut auf dem Wellenende von oben, Fräser am Anfang und am Ende (fr45). */
export function nutVonOben(o: { d: number; b: number; l: number; L: string }) {
  const s = blatt(380, 'Passfedernut von oben, Fräser am Anfang und am Ende');
  const k = Math.min(400 / o.l, 170 / o.d), y = 170, R = (o.d / 2) * k, r = (o.b / 2) * k, w = o.l * k, x1 = 290 - w / 2, x2 = x1 + w, xl = Math.max(28, x1 - 60), xr = Math.min(560, x2 + 60);
  // Welle mit Freihand-Bruchlinie links
  s.append(el('path', { d: `M${xl},${y - R} H${xr} V${y + R} H${xl}`, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('path', { d: `M${xl},${y - R} C${xl + 12},${y - R / 2} ${xl - 12},${y - R / 3} ${xl},${y} S${xl - 12},${y + R / 2} ${xl},${y + R}`, fill: C.STAHL, stroke: C.INK, 'stroke-width': 1 }));
  // Nut
  s.append(el('rect', { x: x1, y: y - r, width: w, height: 2 * r, rx: r, fill: '#e8f0f9', stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, xl - 16, y, xr + 16, y);
  kreis(s, x1 + r, y, r, FR);
  kreis(s, x2 - r, y, r, { fill: 'none', stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(2 * Math.PI * r, { punkte: 2, zu: true }) });
  mittellinie(s, x1 + r, y - R - 12, x1 + r, y + R + 12);
  mittellinie(s, x2 - r, y - R - 12, x2 - r, y + R + 12);
  line(s, x1 + r, y, x2 - r, y, { stroke: C.V, 'stroke-width': 3.2, 'marker-end': ref(s, 'V') });
  massH(s, x1, x2, y - R - 40, `Nut ${o.l}`, y - r);
  massH(s, x1 + r, x2 - r, y + R + 46, o.L, y + R + 14);
  massV(s, y - r, y + r, Math.min(xr + 46, 600), `${o.b}`, x2 - r);
  txt(s, 290, 366, 'Orange: Weg der Fräsermitte', { fill: C.V, 'text-anchor': 'middle' });
  return gross(s, 19);
}

/** Platte aussen umfahren: Kontur, Weg der Fräsermitte mit Bögen an den Ecken (fr46). */
export function umfahren(o: { a: number; b: number; D: number }) {
  const s = blatt(430, 'Platte aussen umfräsen, Weg der Fräsermitte');
  const r0 = o.D / 2, k = Math.min(380 / (o.a + 2 * o.D), 270 / (o.b + 2 * o.D)), w = o.a * k, h = o.b * k, r = r0 * k, x = 330 - w / 2, y = 185 - h / 2;
  s.append(el('rect', { x, y, width: w, height: h, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: x - r, y: y - r, width: w + 2 * r, height: h + 2 * r, rx: r, fill: 'none', stroke: C.V, 'stroke-width': 3 }));
  // Eckstücke hervorheben
  for (const [cx, cy, sx, sy] of [[x, y, -1, -1], [x + w, y, 1, -1], [x + w, y + h, 1, 1], [x, y + h, -1, 1]] as const) {
    line(s, cx, cy, cx + sx * r, cy, { 'stroke-width': 1 });
    line(s, cx, cy, cx, cy + sy * r, { 'stroke-width': 1 });
  }
  const fx = x + w * 0.3, fy = y - r;
  kreis(s, fx, fy, r, FR);
  mittellinie(s, fx - r - 10, fy, fx + r + 10, fy); mittellinie(s, fx, fy - r - 10, fx, fy + r + 10);
  line(s, fx + r + 14, fy, fx + r + 70, fy, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  massH(s, x, x + w, y + h + r + 50, `${o.a}`, y + h);
  massV(s, y, y + h, x - r - 44, `${o.b}`, x);
  txt(s, x + w / 2, y + h / 2 + 8, 'Platte', { 'text-anchor': 'middle' });
  txt(s, x + w + r * 0.75 + 10, y - r * 0.75 - 4, `Bogen R${r0}`, { fill: C.V });
  return gross(s, 19);
}
