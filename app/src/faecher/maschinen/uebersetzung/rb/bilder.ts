// Bilder zu P40 (Übersetzungen nach Rechenbuch S. 176–180): Zahnstangentrieb mit Drehwinkel.
import { C, blatt, drehsinn, el, geschw, line, massH, txt } from '../../../../core/draw/svg';
import { kranz } from '../../zahnrad/bilder';

type S = SVGSVGElement;
const G = Math.PI / 180;
const n1 = (x: number) => x.toFixed(1);

/** Ritzel auf Zahnstange. Der Bogen zeigt den Drehwinkel α, darunter der Weg s der Zahnstange. */
export function zahnstange(o: { z: number; al?: number; m?: string; n?: string; s?: string; al_t?: string; vf?: string }): S {
  const s = blatt(330, 'Zahnstangentrieb mit Drehwinkel');
  const cx = 200, cy = 120, r = 88, zv = Math.max(14, Math.min(40, o.z)), mv = (2 * r) / zv, yt = cy + r;
  kranz(s, cx, cy, r, zv, '#cfe0f3', { echt: true, phase: Math.PI / 2 - 0.25 * ((2 * Math.PI) / zv) });
  // Zahnstange: Teilungslinie auf yt
  const p = Math.PI * mv, x0 = 30, x1 = 620;
  let d = `M${x0},${yt + 2 * mv + 18} L${x0},${yt + 1.25 * mv}`;
  for (let x = cx - Math.ceil((cx - x0) / p) * p; x < x1; x += p) {
    const b = p / 4, t = mv * Math.tan(20 * G);
    d += ` L${n1(x - b - 1.25 * mv * Math.tan(20 * G))},${n1(yt + 1.25 * mv)} L${n1(x - b + t)},${n1(yt - mv)} L${n1(x + b - t)},${n1(yt - mv)} L${n1(x + b + 1.25 * mv * Math.tan(20 * G))},${n1(yt + 1.25 * mv)}`;
  }
  d += ` L${x1},${yt + 1.25 * mv} L${x1},${yt + 2 * mv + 18} Z`;
  s.append(el('path', { d, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.4 }));
  line(s, x0, yt, x1, yt, { stroke: C.L, 'stroke-width': 1, 'stroke-dasharray': '12 3 2 3' });
  txt(s, x1, yt + 2 * mv + 44, 'Zahnstange', { 'text-anchor': 'end', 'font-size': 19, fill: C.GRAU });
  // Drehwinkel: Ritzel dreht gegen den Uhrzeigersinn, unten laufen die Zähne nach rechts (Zahnstange nach rechts)
  if (o.al !== undefined) {
    const a = Math.max(20, Math.min(300, o.al)) * G, ra = 50, a0 = Math.PI / 2;
    const P = (w: number, rr: number) => [cx + rr * Math.cos(w), cy + rr * Math.sin(w)];
    const [sx, sy] = P(a0, ra), [ex, ey] = P(a0 - a, ra);
    line(s, cx, cy, ...(P(a0, r - 6) as [number, number]), { stroke: C.INK, 'stroke-width': 1.4 });
    line(s, cx, cy, ...(P(a0 - a, r - 6) as [number, number]), { stroke: C.INK, 'stroke-width': 1.4 });
    s.append(el('path', { d: `M${n1(sx)},${n1(sy)} A${ra},${ra} 0 ${a > Math.PI ? 1 : 0} 0 ${n1(ex)},${n1(ey)}`, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
    const [tx, ty] = P(a0 - a / 2, ra - 22);
    txt(s, tx, ty + 7, o.al_t ?? 'α', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 600 });
  } else drehsinn(s, cx, cy, 44, false, -90, 120);
  // Weg der Zahnstange
  if (o.s) massH(s, cx, cx + 230, yt + 2 * mv + 70, o.s, yt + 2 * mv + 18);
  if (o.vf) geschw(s, 420, 60, 560, 60, o.vf, 566, 66, { 'font-size': 20 });
  txt(s, cx + r + 30, 40, `z = ${o.z}`, { 'font-size': 20 });
  if (o.m) txt(s, cx + r + 30, 68, o.m, { 'font-size': 20, fill: C.L, 'font-weight': 600 });
  if (o.n) txt(s, 20, 36, o.n, { 'font-size': 20, fill: C.V, 'font-weight': 600 });
  return s;
}
