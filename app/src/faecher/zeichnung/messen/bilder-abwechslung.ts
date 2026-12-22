// Lösungsbilder für «Messen und Prüfen», Abwechslung Runde 2 (22.12.2026). Eigene Rechenbilder im weissen Stil, Längen blau.
import { C, blatt, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { massW } from '../bemassung/bilder';

type S = SVGSVGElement;
const FUELL = '#eef2f7';
const f2 = (x: number) => x.toFixed(2).replace('.', ',');

/** Zahlenstrahl: Toleranzband mit Anzeige x und berichtigtem Wert y. */
export function strahl(o: { gu: number; go: number; x: number; y: number }): S {
  const s = blatt(250, 'Zahlenstrahl mit Toleranz, Anzeige und berichtigtem Wert');
  const lo = Math.min(o.gu, o.x, o.y) - 0.012, hi = Math.max(o.go, o.x, o.y) + 0.012, X = (v: number) => 60 + ((v - lo) / (hi - lo)) * 520, y = 130;
  s.append(el('rect', { x: X(o.gu), y: y - 26, width: X(o.go) - X(o.gu), height: 26, fill: '#dff3e4' }));
  txt(s, (X(o.gu) + X(o.go)) / 2, y - 6, 'gut', { 'text-anchor': 'middle', 'font-size': 18, fill: C.M });
  line(s, 40, y, 600, y, { stroke: C.INK, 'stroke-width': 2 });
  for (const [v, t] of [[o.gu, f2(o.gu)], [o.go, f2(o.go)]] as const) {
    line(s, X(v), y - 30, X(v), y + 10, { stroke: C.INK, 'stroke-width': 2 });
    txt(s, X(v), y + 34, t, { 'text-anchor': 'middle', 'font-size': 20 });
  }
  const punkt = (v: number, t: string, yy: number, farbe: string) => {
    line(s, X(v), yy + 8, X(v), y - 4, { stroke: farbe, 'stroke-width': 1.4 });
    s.append(el('circle', { cx: X(v), cy: y, r: 7, fill: farbe }));
    const rechts = X(v) > 320;
    txt(s, X(v) + (rechts ? 8 : -8), yy, `${t} ${f2(v)}`, { 'text-anchor': rechts ? 'end' : 'start', 'font-size': 20, fill: farbe, 'font-weight': 700 });
  };
  punkt(o.x, 'Anzeige', 36, C.GRAU);
  punkt(o.y, 'berichtigt', 76, C.L);
  txt(s, 320, 220, 'Masse in mm', { 'text-anchor': 'middle', 'font-size': 18, fill: C.GRAU });
  return s;
}

/** Leiste mit zwei verschiedenen Bohrungen, Draufsicht: gemessene Strecken oben, Achsmasse unten. */
export function zweiBohrungen(o: { w: number; d1: number; s: number; d2: number }): S {
  const s = blatt(330, 'Leiste mit zwei Bohrungen: Wandabstand, Steg und Achsabstand');
  const ges = o.w + o.d1 + o.s + o.d2 + o.w, k = 500 / ges, x0 = 70, y0 = 110, h = Math.max(80, o.d2 * k + 34), cy = y0 + h / 2;
  s.append(el('rect', { x: x0, y: y0, width: 500, height: h, fill: FUELL, stroke: C.INK, 'stroke-width': 2.6 }));
  const a = x0 + o.w * k, c1 = a + (o.d1 * k) / 2, b = a + o.d1 * k, c = b + o.s * k, c2 = c + (o.d2 * k) / 2, d = c + o.d2 * k;
  for (const [cx, r] of [[c1, (o.d1 * k) / 2], [c2, (o.d2 * k) / 2]]) {
    s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2.6 }));
    mittellinie(s, cx, cy - r - 10, cx, cy + r + 10);
  }
  mittellinie(s, x0 - 12, cy, x0 + 512, cy);
  massW(s, x0, a, 78, f2(o.w), y0, cy);
  massW(s, b, c, 78, f2(o.s), cy);
  massW(s, a, d, 38, f2(o.s + o.d1 + o.d2), cy);
  massW(s, x0, c1, y0 + h + 40, f2(o.w + o.d1 / 2), y0 + h, cy + (o.d1 * k) / 2 + 10);
  massW(s, c1, c2, y0 + h + 40, f2(o.s + (o.d1 + o.d2) / 2), cy + (o.d1 * k) / 2 + 10, cy + (o.d2 * k) / 2 + 10);
  txt(s, 600, 34, 'oben: gemessen', { 'text-anchor': 'end', 'font-size': 18, fill: C.GRAU });
  txt(s, 600, y0 + h + 72, 'unten: gerechnet', { 'text-anchor': 'end', 'font-size': 18, fill: C.GRAU });
  return s;
}

export type Form = 'kegelig' | 'tonnenförmig' | 'sattelförmig';
/** Welle mit stark übertriebener Formabweichung und drei Messstellen. */
export function wellenForm(form: Form, links: boolean): S {
  const s = blatt(270, `Welle ${form}, stark übertrieben gezeichnet`);
  const cy = 120, x0 = 90, x1 = 550, R = 56, g = 16;
  const [l, m, r] = form === 'kegelig' ? (links ? [R, R - g / 2, R - g] : [R - g, R - g / 2, R]) : form === 'tonnenförmig' ? [R - g, R, R - g] : [R, R - g, R];
  const q = 2 * m - (l + r) / 2, xm = (x0 + x1) / 2;
  s.append(el('path', { d: `M${x0},${cy - l} Q${xm},${cy - q} ${x1},${cy - r} V${cy + r} Q${xm},${cy + q} ${x0},${cy + l} Z`, fill: FUELL, stroke: C.INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }));
  mittellinie(s, x0 - 16, cy, x1 + 16, cy);
  for (const [x, rr, t] of [[x0 + 46, null, 'links'], [xm, null, 'Mitte'], [x1 - 46, null, 'rechts']] as [number, null, string][]) {
    const u = (x - x0) / (x1 - x0), h = (1 - u) ** 2 * l + 2 * u * (1 - u) * q + u ** 2 * r + (rr ?? 0);
    line(s, x, cy - h, x, cy + h, { stroke: C.L, 'stroke-width': 1.4, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, x, 208, t, { 'text-anchor': 'middle', 'font-size': 20, fill: C.L });
  }
  txt(s, 320, 246, `${form} (stark übertrieben)`, { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700 });
  return s;
}
