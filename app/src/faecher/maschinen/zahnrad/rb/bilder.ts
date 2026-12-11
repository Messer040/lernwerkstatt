// Bilder zu P40 (Abgleich Rechenbuch/Tabellenbuch): Schrägverzahnung abgewickelt.
import { C, blatt, el, line, massH, ref, txt } from '../../../../core/draw/svg';

type S = SVGSVGElement;
const G = Math.PI / 180;
const n1 = (x: number) => x.toFixed(1);

/**
 * Schräge Zähne, auf dem Teilkreis abgewickelt (Blick von oben auf den Zahnkranz).
 * Waagrecht = Umfang (Stirnschnitt), senkrecht = Achsrichtung (Zahnbreite).
 * p_t waagrecht von Zahn zu Zahn, p_n senkrecht zum Zahn: p_n = p_t · cos β.
 */
export function abwicklung(o: { beta: number; pt?: string; pn?: string; b?: string; info?: string[] }): S {
  const info = o.info ?? [];
  const s = blatt(330 + info.length * 28, 'Schräge Zähne auf dem Teilkreis abgewickelt');
  const be = Math.max(8, Math.min(30, o.beta)) * G, tb = Math.tan(be);
  const x1 = 40, x2 = 600, yo = 84, yu = 254, pt = 150, zb = pt / 2;
  const id = (s.getAttribute('data-mid') ?? 'm') + 'clipAbw';
  const clip = el('clipPath', { id });
  clip.append(el('rect', { x: x1, y: yo, width: x2 - x1, height: yu - yo }));
  s.append(clip);
  s.append(el('rect', { x: x1, y: yo, width: x2 - x1, height: yu - yo, fill: '#e8eef5', stroke: C.STAHLRAND, 'stroke-width': 1.2 }));
  const g = el('g', { 'clip-path': `url(#${id})` });
  const h = yu - yo, xs = (k: number) => 70 + k * pt; // linke Zahnkante unten
  for (let k = -2; k < 5; k++) {
    const a = xs(k), pts = [[a, yu], [a + zb, yu], [a + zb + h * tb, yo], [a + h * tb, yo]];
    g.append(el('polygon', { points: pts.map((q) => q.map(n1).join(',')).join(' '), fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
  }
  s.append(g);
  // p_t: waagrecht oben, von linker Kante Zahn 1 zu linker Kante Zahn 2
  const xa = xs(1) + h * tb;
  massH(s, xa, xa + pt, yo - 28, o.pt ?? 'p_t', yo);
  // p_n: senkrecht zu den Zähnen, von linker Kante Zahn 1 zur linken Kante Zahn 2 (halbe Höhe)
  const ym = yo + h * 0.62, xP = xs(1) + (yu - ym) * tb, d = pt * Math.cos(be);
  const xQ = xP + d * Math.cos(be), yQ = ym + d * Math.sin(be);
  line(s, xP, ym, xQ, yQ, { stroke: C.L, 'stroke-width': 1.6, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, (xP + xQ) / 2 + 6, (ym + yQ) / 2 + 30, o.pn ?? 'p_n', { fill: C.L, 'font-weight': 600, 'font-size': 21, 'text-anchor': 'middle' });
  // β: zwischen Achsrichtung (senkrecht) und Zahnkante, am Fuss von Zahn 2
  const xb = xs(2) + zb, r = 70;
  line(s, xb, yu, xb, yu - r - 16, { stroke: C.INK, 'stroke-dasharray': '8 4' });
  const ex = xb + r * Math.sin(be), ey = yu - r * Math.cos(be);
  s.append(el('path', { d: `M${n1(xb)},${n1(yu - r)} A${r},${r} 0 0 1 ${n1(ex)},${n1(ey)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, xb + (r + 14) * Math.sin(be / 2), yu - (r + 14) * Math.cos(be / 2), o.b ?? 'β', { 'font-size': 21, 'font-weight': 600 });
  // Richtungen
  txt(s, x1, yu + 30, 'Umfang (Stirnschnitt) →', { 'font-size': 19, fill: C.GRAU });
  txt(s, x2, yu + 30, '↑ Achsrichtung', { 'font-size': 19, fill: C.GRAU, 'text-anchor': 'end' });
  info.forEach((t, i) => txt(s, x1, yu + 66 + i * 28, t, { 'font-size': 20 }));
  return s;
}

/** Antriebskette als Blöcke: Motor → Stufen → Abtrieb. Drehzahlen orange, Kraftfluss magenta. */
export function bloecke(o: { teile: string[]; unter: string[]; an?: string; ab?: string }): S {
  const n = o.teile.length, w = Math.min(130, (560 - (n - 1) * 26) / n), gap = (600 - n * w) / Math.max(1, n - 1);
  const s = blatt(250, 'Antrieb als Blockbild');
  const y = 80, hb = 70;
  o.teile.forEach((t, i) => {
    const x = 20 + i * (w + gap);
    s.append(el('rect', { x, y, width: w, height: hb, rx: 8, fill: i === 0 ? C.GESTELL : C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
    t.split('\n').forEach((z, k, a) => txt(s, x + w / 2, y + hb / 2 + 7 + (k - (a.length - 1) / 2) * 22, z, { 'text-anchor': 'middle', 'font-size': 18 }));
    if (o.unter[i]) txt(s, x + w / 2, y + hb + 34, o.unter[i], { 'text-anchor': 'middle', 'font-size': 19 });
    if (i < n - 1) line(s, x + w + 3, y + hb / 2, x + w + gap - 5, y + hb / 2, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
  });
  if (o.an) txt(s, 20, 50, o.an, { fill: C.V, 'font-weight': 600, 'font-size': 20 });
  if (o.ab) txt(s, 620, 50, o.ab, { fill: C.V, 'font-weight': 600, 'font-size': 20, 'text-anchor': 'end' });
  return s;
}
