// Bild zu «Abwechslung Runde 2», Kapitel Einheiten (eh24): Regal mit Kisten und Zwischenräumen, Ansicht von vorne.
import { C, LB, blatt, el, gross, massH, txt } from '../../../core/draw/svg';

/** Kisten der Breiten b (mm) mit Zwischenraum z im Regal der inneren Breite B. Rechts bleibt der Rest. */
export function regal(o: { b: number[]; z: number; B: number; rest: string }) {
  const s = blatt(300, 'Regal mit Kisten von vorne'), k = 520 / o.B, x0 = 60, yB = 210, rand = 12, ob = 78;
  // Seitenwände und Tablar
  for (const x of [x0 - rand, x0 + o.B * k]) s.append(el('rect', { x, y: ob, width: rand, height: yB - ob + 14, fill: C.GESTELL, stroke: C.INK, 'stroke-width': LB.breit }));
  s.append(el('rect', { x: x0, y: yB, width: o.B * k, height: 14, fill: C.GESTELL, stroke: C.INK, 'stroke-width': LB.breit }));
  massH(s, x0, x0 + o.B * k, 44, `${o.B}`, ob);
  let x = 0;
  o.b.forEach((b, i) => {
    x += o.z;
    s.append(el('rect', { x: x0 + x * k, y: yB - 70 - (i % 2) * 16, width: b * k, height: 70 + (i % 2) * 16, fill: C.HOLZ, stroke: C.INK, 'stroke-width': LB.breit }));
    txt(s, x0 + (x + b / 2) * k, yB - 28, `${b}`, { fill: C.L, 'text-anchor': 'middle' });
    x += b;
  });
  x += o.z;
  txt(s, x0 + 4, 266, `${o.b.length + 1} Zwischenräume zu ${o.z}, ${o.rest}`, { fill: C.R });
  return gross(s, 20);
}
