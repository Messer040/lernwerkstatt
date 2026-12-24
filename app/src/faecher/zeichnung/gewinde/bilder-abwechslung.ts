// Lösungsbilder für «Gewinde», Abwechslung Runde 2 (22.12.2026). Eigene Motive, Darstellung nach NA S. 82–84.
import { C, blatt, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { massS } from '../bemassung/bilder';
import { drehteil, hoehe } from '../bemassung/bilder-abwechslung';
import { hatch } from '../passungen/bilder-abwechslung';

type S = SVGSVGElement;
const L = (s: S, x1: number, y1: number, x2: number, y2: number, w = 2.4) => line(s, x1, y1, x2, y2, { stroke: C.INK, 'stroke-width': w });
const de = (x: number) => String(x).replace('.', ',');

/** Platte mit Gewindegrundloch von oben, im Schnitt: b, t₁, Bohrspitze und Restwand. Masse in mm. */
export function grundloch(o: { H: number; d: number; db: number; b: number; t: number; rest: number }): S {
  const k = 270 / o.H, y0 = 40, s = blatt(400, 'Platte mit Gewindegrundloch im Schnitt');
  const cx = 320, yU = y0 + o.H * k, ra = (o.d / 2) * k, rk = (o.db / 2) * k, yb = y0 + o.b * k, yt = y0 + o.t * k, ys = yt + rk * Math.tan(Math.PI / 6);
  s.append(el('rect', { x: 200, y: y0, width: 240, height: yU - y0, fill: hatch(s, 'gl', 45, 11), stroke: C.INK, 'stroke-width': 2.4 }));
  s.append(el('path', { d: `M${cx - rk},${y0} V${yt} L${cx},${ys} L${cx + rk},${yt} V${y0} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  L(s, cx - rk, yt, cx + rk, yt);
  for (const v of [-1, 1]) L(s, cx + v * ra, y0, cx + v * ra, yb, 1);
  L(s, cx - ra, yb, cx + ra, yb); // Ende der nutzbaren Gewindetiefe
  mittellinie(s, cx, y0 - 14, cx, ys + 14);
  massS(s, y0, yb, 160, `b = ${de(o.b)}`, 200, cx - ra);
  massS(s, y0, yt, 112, `t₁ = ${de(o.t)}`, 200, cx - rk);
  massS(s, y0, yU, 64, `${de(o.H)}`, 200);
  massS(s, ys, yU, 480, '', cx, 440);
  txt(s, 492, (ys + yU) / 2 + 7, `mind. ${o.rest}`, { 'font-size': 20, fill: C.L });
  txt(s, cx + ra + 8, y0 - 12, `M${o.d}`, { 'font-size': 20, fill: C.L });
  return s;
}

/** Zapfen mit Gewinde: Vorderansicht (Kanten nummeriert) und darunter die Stirnansicht von rechts. */
export function zapfen(o: { D: number; m: number; kern: number; l1: number; l2: number; b: number; fl: number }): S {
  const { s, cy, k } = drehteil({ stufen: [{ d: o.D, l: o.l1 }, { d: o.m, l: o.l2 - o.b }, { d: o.m, l: o.b }], faseR: Math.ceil((o.m - o.kern) / 2), faseL: o.fl, kern: o.kern, zaehlen: true,
    dTexte: [`⌀${o.D}`, '', `M${o.m}`], titel: 'Schaft mit Gewindezapfen: Vorderansicht und Stirnansicht', masse: [{ i: 2, j: 3, t: String(o.b), zeile: 0 }] });
  const r = (x: number) => (x * k) / 2, y2 = cy + r(o.D) + 100 + r(o.D), cx = 320, hoch = y2 + r(o.D) + 24;
  hoehe(s, hoch);
  const kreis = (rr: number, w: number) => s.append(el('circle', { cx, cy: y2, r: rr, fill: '#eef2f7', stroke: C.INK, 'stroke-width': w }));
  kreis(r(o.D), 2.6);
  if (o.fl) txt(s, cx - r(o.D) - 20, y2 + r(o.D) - 4, 'Fase links: hinten', { 'text-anchor': 'end', 'font-size': 17, fill: C.GRAU });
  kreis(r(o.m), 2.6);
  const q = r(o.kern), p = (a: number) => `${cx + q * Math.cos((a * Math.PI) / 180)},${y2 + q * Math.sin((a * Math.PI) / 180)}`;
  s.append(el('path', { d: `M${p(10)} A${q},${q} 0 1 1 ${p(280)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.1 }));
  mittellinie(s, cx - r(o.D) - 14, y2, cx + r(o.D) + 14, y2);
  mittellinie(s, cx, y2 - r(o.D) - 14, cx, y2 + r(o.D) + 14);
  txt(s, cx + r(o.D) + 24, y2 - 24, 'Ansicht von rechts', { 'font-size': 18, fill: C.GRAU });
  return s;
}

/** Bund mit Gewindezapfen und Freistich, Freistich vereinfacht mit Hinweislinie bemasst (Referenz TB S. 90, NA 2022 S. 541: am gerundeten Übergang keine Kante). */
export function freistichFein(o: { m: string; text: string }): S {
  const s = blatt(300, 'Gewindezapfen mit Freistich');
  const cy = 170, ra = 50, rk = 44, rf = 38, x0 = 160, xf = 330, xs = 372, xe = 500, R = 92;
  s.append(el('path', { d: `M${x0},${cy - rk} L${x0 + 6},${cy - ra} H${xf} L${xf + 13},${cy - ra + 8.7} Q${xf + 18},${cy - rf} ${xf + 24},${cy - rf} H${xs - 6} Q${xs},${cy - rf} ${xs},${cy - rf - 6} V${cy - R} H${xe} V${cy + R} H${xs} V${cy + rf + 6} Q${xs},${cy + rf} ${xs - 6},${cy + rf} H${xf + 24} Q${xf + 18},${cy + rf} ${xf + 13},${cy + ra - 8.7} L${xf},${cy + ra} H${x0 + 6} L${x0},${cy + rk} Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  L(s, x0 + 6, cy - ra, x0 + 6, cy + ra); L(s, xf, cy - ra, xf, cy + ra); L(s, xs, cy - R, xs, cy + R);
  L(s, x0, cy - rk, xf, cy - rk, 1); L(s, x0, cy + rk, xf, cy + rk, 1);
  mittellinie(s, x0 - 16, cy, xe + 16, cy);
  massS(s, cy - ra, cy + ra, 112, o.m, x0 + 6);
  const px = xf + 26, py = cy - rf;
  line(s, px, py, 300, 44, { stroke: C.INK, 'stroke-width': 1.1, 'marker-start': ref(s, 'D') });
  line(s, 300, 44, 60, 44, { stroke: C.INK, 'stroke-width': 1.1 });
  txt(s, 64, 36, o.text, { 'font-size': 20, fill: C.L });
  return s;
}
