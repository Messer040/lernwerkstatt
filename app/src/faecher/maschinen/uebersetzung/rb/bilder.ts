// Bilder zu P40 (Übersetzungen nach Rechenbuch S. 176–180): Zahnstangentrieb mit Drehwinkel.
import { C, blatt, drehsinn, el, geschw, line, massH, txt, strichpunkt } from '../../../../core/draw/svg';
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
  for (let x = cx - Math.floor((cx - x0 - p / 2) / p) * p; x + p / 2 <= x1; x += p) { // nur ganze Zähne im Blatt
    const b = p / 4, t = mv * Math.tan(20 * G);
    d += ` L${n1(x - b - 1.25 * mv * Math.tan(20 * G))},${n1(yt + 1.25 * mv)} L${n1(x - b + t)},${n1(yt - mv)} L${n1(x + b - t)},${n1(yt - mv)} L${n1(x + b + 1.25 * mv * Math.tan(20 * G))},${n1(yt + 1.25 * mv)}`;
  }
  d += ` L${x1},${yt + 1.25 * mv} L${x1},${yt + 2 * mv + 18} Z`;
  s.append(el('path', { d, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.4 }));
  line(s, x0, yt, x1, yt, { stroke: C.L, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(Math.abs(x1 - x0)) });
  txt(s, x1, yt + 2 * mv + 44, 'Zahnstange', { 'text-anchor': 'end', 'font-size': 19, fill: C.GRAU });
  // Drehwinkel: Ritzel dreht gegen den Uhrzeigersinn, unten laufen die Zähne nach rechts (Zahnstange nach rechts)
  if (o.al !== undefined) {
    const a = Math.max(20, o.al) * G, ra = 50, a0 = Math.PI / 2;
    const P = (w: number, rr: number) => [cx + rr * Math.cos(w), cy + rr * Math.sin(w)];
    // Über 300° als Spirale: So sieht man auch mehr als eine Umdrehung
    const spirale = o.al > 300, R = (w: number) => (spirale ? 26 + (36 * w) / a : ra);
    const [sx, sy] = P(a0, ra), [ex, ey] = P(a0 - a, ra);
    line(s, cx, cy, ...(P(a0, r - 6) as [number, number]), { stroke: C.INK, 'stroke-width': 1.4 });
    line(s, cx, cy, ...(P(a0 - a, r - 6) as [number, number]), { stroke: C.INK, 'stroke-width': 1.4 });
    s.append(el('path', { d: spirale
      ? `M${Array.from({ length: 81 }, (_, i) => P(a0 - (a * i) / 80, R((a * i) / 80)).map(n1).join(',')).join(' L')}`
      : `M${n1(sx)},${n1(sy)} A${ra},${ra} 0 ${a > Math.PI ? 1 : 0} 0 ${n1(ex)},${n1(ey)}`, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
    // Beschriftung rechts neben dem Rad, mit Hinweislinie zum Bogen
    const wm = spirale ? a - ((a - Math.PI / 4) % (2 * Math.PI)) : a / 2, [mx, my] = P(a0 - wm, R(wm)), lx = cx + r + 18, ly = cy + r - 14;
    line(s, mx, my, lx - 4, ly - 6, { stroke: C.INK, 'stroke-width': 1 });
    txt(s, lx, ly, o.al_t ?? 'α', { 'font-size': 20, 'font-weight': 600 });
  } else drehsinn(s, cx, cy, 44, false, -90, 120);
  // Weg der Zahnstange
  if (o.s) {
    massH(s, cx, cx + 230, yt + 2 * mv + 70, '', yt + 2 * mv + 18);
    txt(s, cx + 115, yt + 2 * mv + 62, o.s, { fill: C.L, 'font-weight': 600, 'font-size': 20, 'text-anchor': 'middle' });
  }
  if (o.vf) geschw(s, 440, 66, 580, 66, o.vf, 620, 46, { 'font-size': 20, 'text-anchor': 'end' });
  txt(s, cx + r + 30, 40, `z = ${o.z}`, { 'font-size': 20 });
  if (o.m) txt(s, cx + r + 30, 68, o.m, { 'font-size': 20, fill: C.L, 'font-weight': 600 });
  if (o.n) txt(s, 20, 36, o.n, { 'font-size': 20, fill: C.V, 'font-weight': 600 });
  return s;
}
