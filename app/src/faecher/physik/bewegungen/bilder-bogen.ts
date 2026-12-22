// Bilder zur Karte «Winkel im Bogenmass, ω und Umlaufzeit» (v64 bis v68). Eigene Motive. Längen blau, Bewegung orange.
// Referenz im Bildkatalog: K0403 (Steuerhebel), K0404 (Bremsbacke). Bogenmass nach Normen-Auszug S. 62:
// Symbol «Bogen» vor der Zahl, bis 90° Masshilfslinien parallel zur Winkelhalbierenden, darüber zum Mittelpunkt.
import { C, bolzen, blatt, el, line, LB, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type P = [number, number];
type O = Record<string, string | number>;
const FS = 21;
const text = (s: S, x: number, y: number, t: string, o: O = {}) => txt(s, x, y, t, { 'font-size': FS, 'text-anchor': 'middle', ...o });
/** Punkt auf dem Kreis, a in rad gegen den Uhrzeigersinn, 0 = rechts. */
const pol = (c: P, r: number, a: number): P => [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)];
const z = (p: P) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
/** Bogen von a1 nach a2 (a2 > a1) als Pfadstück. */
const bogen = (c: P, r: number, a1: number, a2: number) => `M${z(pol(c, r, a1))} A${r},${r} 0 ${a2 - a1 > Math.PI ? 1 : 0} 0 ${z(pol(c, r, a2))}`;
const sektor = (s: S, c: P, r: number, a1: number, a2: number, o: O) => s.append(el('path', { d: `${bogen(c, r, a1, a2)} L${z(c)} Z`, ...o }));
const massbogen = (s: S, c: P, r: number, a1: number, a2: number, farbe: string = C.INK) =>
  s.append(el('path', { d: bogen(c, r, a1, a2), fill: 'none', stroke: farbe, 'stroke-width': LB.schmal, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
/** Masszahl mit Bogensymbol davor, Mitte bei (x, y). */
function bogenzahl(s: S, x: number, y: number, t: string) {
  const b = t.length * 11.5;
  s.append(el('path', { d: `M${x - b / 2 - 22},${y - 8} a13,13 0 0 1 20,0`, fill: 'none', stroke: C.L, 'stroke-width': 2 }));
  text(s, x + 6, y, t, { fill: C.L });
}

/** Steuerhebel: Segment mit Nabe, Bogenlänge b und Radius r gegeben, Winkel α gesucht. al in rad. */
export function hebel(o: { b: string; r: string; al: number; t: string }): S {
  const s = blatt(390, 'Steuerhebel mit Bogenlänge und Radius'), c: P = [80, 195], R = 330, h = o.al / 2, dx = 62;
  sektor(s, c, R, -h, h, { fill: '#d8e6f5', stroke: C.STAHLRAND, 'stroke-width': LB.breit });
  // Schaltbogen aussen
  s.append(el('path', { d: `${bogen(c, R, -h, h)} L${z(pol(c, R - 26, h))} A${R - 26},${R - 26} 0 0 1 ${z(pol(c, R - 26, -h))} Z`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('circle', { cx: c[0], cy: c[1], r: 44, fill: '#d8e6f5', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  // Winkelschenkel bis zum Mittelpunkt (Volllinie schmal)
  for (const a of [-h, h]) { const [x, y] = pol(c, R - 26, a); line(s, c[0], c[1], x, y, { 'stroke-width': LB.schmal }); }
  s.append(el('circle', { cx: c[0], cy: c[1], r: 16, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  mittellinie(s, c[0] - 58, c[1], c[0] + R + 30, c[1]); mittellinie(s, c[0], c[1] - 58, c[0], c[1] + 58);
  // Winkel
  massbogen(s, c, 190, -h, h);
  text(s, c[0] + 246, c[1] + 28, o.t, { fill: o.t.includes('?') ? C.R : C.INK, 'font-weight': 600 });
  // Radius
  const ar = h * 0.55, [rx, ry] = pol(c, R, ar);
  line(s, ...pol(c, 16, ar), rx, ry, { stroke: C.INK, 'stroke-width': LB.schmal, 'marker-end': ref(s, 'D') });
  const [tx, ty] = pol(c, 245, ar);
  text(s, tx, ty - 7, o.r, { fill: C.L, transform: `rotate(${((-ar * 180) / Math.PI).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})` });
  // Bogenmass: Hilfslinien parallel zur Winkelhalbierenden, Masslinie = verschobener Bogen
  for (const a of [-h, h]) { const [x, y] = pol(c, R, a); line(s, x, y, x + dx + 6, y, { 'stroke-width': LB.schmal }); }
  massbogen(s, [c[0] + dx, c[1]], R, -h, h);
  bogenzahl(s, c[0] + R + dx + 66, c[1] + 7, o.b);
  return s;
}

/** Bremsbacke mit Belag aussen: Lösungsskizze mit Bogenlänge, Radius und Winkel. al in rad (> 90°). */
export function backe(o: { b: string; r: string; al: number; t: string; A: string }): S {
  const s = blatt(350, 'Bremsbacke mit Bogenlänge, Radius und Winkel'), c: P = [320, 265], R = 180, a1 = Math.PI / 2 - o.al / 2, a2 = Math.PI / 2 + o.al / 2;
  const fuss = c[1] + 46;
  s.append(el('path', { d: `${bogen(c, R, a1, a2)} L${c[0] - 34},${fuss} A40,40 0 0 0 ${c[0] + 34},${fuss} Z`, fill: '#d8e6f5', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  // Bremsbelag
  s.append(el('path', { d: `${bogen(c, R, a1, a2)} L${z(pol(c, R - 14, a2))} A${R - 14},${R - 14} 0 ${o.al > Math.PI ? 1 : 0} 1 ${z(pol(c, R - 14, a1))} Z`, fill: C.GESTELL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  for (const a of [a1, a2]) { line(s, ...pol(c, 0, a), ...pol(c, R - 14, a), { 'stroke-width': LB.schmal }); line(s, ...pol(c, R + 2, a), ...pol(c, R + 38, a), { 'stroke-width': LB.schmal }); }
  s.append(el('circle', { cx: c[0], cy: c[1], r: 15, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  mittellinie(s, c[0], c[1] - R - 14, c[0], c[1] + 80); mittellinie(s, c[0] - 28, c[1], c[0] + 28, c[1]);
  massbogen(s, c, R + 32, a1, a2);
  bogenzahl(s, c[0], c[1] - R - 42, o.b);
  massbogen(s, c, 74, a1, a2);
  text(s, c[0] + 4, c[1] - 86, o.t, { fill: C.R, 'font-weight': 600, 'text-anchor': 'start' });
  const ar = Math.PI * 0.78, [rx, ry] = pol(c, R, ar), [tx, ty] = pol(c, 122, ar);
  line(s, ...pol(c, 15, ar), rx, ry, { 'stroke-width': LB.schmal, 'marker-end': ref(s, 'D') });
  text(s, tx, ty - 7, o.r, { fill: C.L, transform: `rotate(${(180 - (ar * 180) / Math.PI).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})` });
  text(s, 632, 330, o.A, { 'text-anchor': 'end' });
  return s;
}

/** Runde Scheibe von oben mit hervorgehobenem Drehwinkel. al in rad. Texte: Winkel, Bogen, Radius, Zeile rechts oben. */
export function scheibe(o: { al: number; w: string; b?: string; r?: string; zeilen?: string[] }): S {
  const s = blatt(340, 'Scheibe mit Drehwinkel'), c: P = [215, 175], R = 135, h0 = 0;
  s.append(el('circle', { cx: c[0], cy: c[1], r: R, fill: '#eef2f6', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  sektor(s, c, R, h0, o.al, { fill: '#fde3cf', stroke: C.STAHLRAND, 'stroke-width': LB.schmal });
  s.append(el('path', { d: bogen(c, R, h0, o.al), fill: 'none', stroke: o.b ? C.L : C.V, 'stroke-width': 5 }));
  mittellinie(s, c[0] - R - 14, c[1], c[0] + R + 14, c[1]); mittellinie(s, c[0], c[1] - R - 14, c[0], c[1] + R + 14);
  bolzen(s, c[0], c[1]);
  const ro = 62;
  s.append(el('path', { d: bogen(c, ro, h0 + 0.02, o.al), fill: 'none', stroke: C.V, 'stroke-width': 2.5, 'marker-end': ref(s, 'V') }));
  const [wx, wy] = pol(c, 96, Math.min(o.al / 2, 1.1)); text(s, wx, wy + 8, o.w, { fill: C.V, 'font-weight': 600 });
  if (o.r) { const a = -2.4, [x, y] = pol(c, R, a), [tx, ty] = pol(c, 78, a); line(s, c[0], c[1], x, y, { 'stroke-width': LB.schmal, 'marker-end': ref(s, 'D') }); text(s, tx + 6, ty + 28, o.r, { fill: C.L, 'text-anchor': 'start' }); }
  if (o.b) { const [x, y] = pol(c, R + 16, o.al / 2); text(s, x, y, o.b, { fill: C.L, 'text-anchor': 'start', 'font-weight': 600 }); }
  (o.zeilen ?? []).forEach((t, i) => text(s, 395, 226 + i * 32, t, { 'text-anchor': 'start', fill: C.V, 'font-weight': 600 }));
  return s;
}
