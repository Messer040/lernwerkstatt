// Lösungsbilder für «Normteile», Abwechslung Runde 2 (22.12.2026). Eigene Motive; Stifte nach TB S. 249, Stift im Schnitt nicht schraffiert (NA 2.3).
import { C, blatt, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { massS } from '../bemassung/bilder';
import { hatch } from '../passungen/bilder-abwechslung';

type S = SVGSVGElement;
const de = (x: number) => String(x).replace('.', ',');

/** Deckel und Grundplatte im Schnitt mit Zylinderstift: Deckeldicke, Lochtiefe, Luft, Stiftlänge. */
export function stiftBild(o: { d: number; h: number; t: number; l: number }): S {
  const k = 250 / (o.h + o.t + 8), y0 = 40, s = blatt(350, 'Deckel und Grundplatte im Schnitt mit Zylinderstift');
  const cx = 320, r = (o.d / 2) * k, yF = y0 + o.h * k, yG = yF + o.t * k, yE = y0 + o.l * k, yU = yF + (o.t + 8) * k;
  const rect = (y: number, h: number, w: number, fill: string) => s.append(el('rect', { x: 200, y, width: 240, height: h, fill, stroke: C.INK, 'stroke-width': w }));
  rect(y0, yF - y0, 2.4, hatch(s, 'a', 45, 11));
  rect(yF, yU - yF, 2.4, hatch(s, 'b', -45, 11));
  const sp = yG + r * Math.tan(Math.PI / 6);
  s.append(el('path', { d: `M${cx - r},${y0} V${yG} L${cx},${sp} L${cx + r},${yG} V${y0} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  line(s, cx - r, yG, cx + r, yG, { stroke: C.INK, 'stroke-width': 2.4 });
  // Stift: kurze Fasen an beiden Enden
  const f = Math.min(5, r * 0.3);
  s.append(el('path', { d: `M${cx - r + f},${y0} H${cx + r - f} L${cx + r},${y0 + 2 * f} V${yE - 2 * f} L${cx + r - f},${yE} H${cx - r + f} L${cx - r},${yE - 2 * f} V${y0 + 2 * f} Z`, fill: '#dbe7f5', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  for (const y of [y0 + 2 * f, yE - 2 * f]) line(s, cx - r, y, cx + r, y, { stroke: C.INK, 'stroke-width': 2.4 });
  mittellinie(s, cx, y0 - 14, cx, sp + 12);
  massS(s, y0, yF, 150, de(o.h), 200);
  massS(s, yF, yG, 150, de(o.t), 200, cx - r);
  massS(s, y0, yE, 500, `l = ${de(o.l)}`, 440, cx + r);
  txt(s, 212, y0 + 24, 'Deckel', { 'font-size': 18, stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke' });
  txt(s, 212, yF + 26, 'Platte', { 'font-size': 18, stroke: '#fff', 'stroke-width': 6, 'paint-order': 'stroke' });
  return s;
}

/** Spannstift in der Stirnansicht: links frei, rechts eingebaut (Schlitz enger, aber offen). */
export function spannstift(o: { d: number; max: number; s: number }): S {
  const s = blatt(300, 'Spannstift frei und eingebaut, Stirnansicht'), cy = 150;
  const ring = (cx: number, r: number, spalt: number, t: string) => {
    const ri = r * (1 - (2 * o.s) / o.max), p = (rr: number, a: number) => `${cx + rr * Math.cos(a)},${cy - rr * Math.sin(a)}`, a = spalt / r;
    s.append(el('path', { d: `M${p(r, a)} A${r},${r} 0 1 0 ${p(r, -a)} L${p(ri, -a)} A${ri},${ri} 0 1 1 ${p(ri, a)} Z`, fill: '#dbe7f5', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
    mittellinie(s, cx - r - 14, cy, cx + r + 14, cy); mittellinie(s, cx, cy - r - 14, cx, cy + r + 14);
    txt(s, cx, 272, t, { 'text-anchor': 'middle', 'font-size': 20 });
  };
  // Aufnahmebohrung rechts, Blick auf die Stirnseite (kein Schnitt)
  s.append(el('rect', { x: 380, y: 50, width: 200, height: 200, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4 }));
  s.append(el('circle', { cx: 480, cy, r: 65, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
  ring(190, 65 * (1 + ((o.max - o.d) / o.d) * 1.6), 13, 'frei');
  ring(480, 64, 5, 'eingebaut');
  const R = 65 * (1 + ((o.max - o.d) / o.d) * 1.6);
  massS(s, cy - R, cy + R, 74, `⌀${de(o.max)} max.`, 190);
  line(s, 480 - 46, cy - 46, 396, 32, { stroke: C.INK, 'stroke-width': 1.1, 'marker-start': ref(s, 'D') });
  line(s, 396, 32, 388, 32, { stroke: C.INK, 'stroke-width': 1.1 });
  txt(s, 382, 38, `⌀${de(o.d)} H12`, { 'text-anchor': 'end', 'font-size': 20, fill: C.L });
  return s;
}
