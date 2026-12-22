// Bilder zu «Abwechslung Bewegungen» (Aufgaben v58 bis v63, 22.12.2026). Eigene Motive. Geschwindigkeit orange, Längen blau.
// Referenz im Bildkatalog: K0481 (abrollendes Rad mit Punkten P und Q), K0588 und K0591 (v-t- und s-t-Graphen).
import { C, blatt, boden, el, geschw, line, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type O = Record<string, string | number>;
const FS = 21, FETT = { 'font-weight': 600 };
const text = (s: S, x: number, y: number, t: string, o: O = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const mitte = (s: S, x: number, y: number, t: string, o: O = {}) => text(s, x, y, t, { 'text-anchor': 'middle', ...o });

function rad(s: S, cx: number, cy: number, r: number) {
  s.append(el('circle', { cx, cy, r, fill: '#4a525c', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx, cy, r: r * 0.68, fill: '#e6eaef', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx, cy, r: r * 0.2, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 1.6 }));
  for (let i = 0; i < 5; i++) { const a = (i * 72 + 18) * (Math.PI / 180); s.append(el('circle', { cx: (cx + r * 0.44 * Math.cos(a)).toFixed(1), cy: (cy + r * 0.44 * Math.sin(a)).toFixed(1), r: r * 0.09, fill: '#fff', stroke: C.INK, 'stroke-width': 1.4 })); }
}
function drehpfeil(s: S, cx: number, cy: number, r: number) {
  const P = (g: number) => { const a = (g * Math.PI) / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; };
  s.append(el('path', { d: `M${P(-160)} A${r},${r} 0 0 1 ${P(-112)}`, fill: 'none', stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') }));
}
const punkt = (s: S, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 6.5, fill: '#fff', stroke: C.INK, 'stroke-width': 2.2 }));

/** Rad rollt nach rechts. loes: zusammengesetzte Geschwindigkeiten an P, M und Q. */
export function rollrad(o: { v: string; loes?: boolean; q?: string }): S {
  const s = blatt(340, 'Rad rollt auf der Strasse nach rechts'), cx = 190, cy = 170, r = 110;
  boden(s, 20, cy + r, 600, 16);
  line(s, 20, cy + r, 620, cy + r, { 'stroke-width': 2 });
  rad(s, cx, cy, r);
  mittellinie(s, cx, cy - r - 24, cx, cy + r + 24); mittellinie(s, cx - r - 16, cy, cx + r + 16, cy);
  drehpfeil(s, cx, cy, r + 22);
  if (!o.loes) geschw(s, cx + 6, cy, cx + 220, cy, o.v, cx + 128, cy - 14, { 'font-size': FS });
  else {
    geschw(s, cx + 6, cy, cx + 126, cy, 'v', cx + 134, cy + 7, { 'font-size': FS });
    geschw(s, cx + 6, cy - r, cx + 126, cy - r); geschw(s, cx + 128, cy - r, cx + 248, cy - r, `v + v = ${o.q}`, cx + 256, cy - r + 7, { 'font-size': FS });
    geschw(s, cx + 6, cy + r, cx + 126, cy + r); geschw(s, cx - 6, cy + r, cx - 126, cy + r);
    text(s, cx + 142, cy + r - 14, 'v − v = 0', { fill: C.V, ...FETT });
  }
  for (const y of [cy - r, cy, cy + r]) punkt(s, cx, y);
  text(s, cx - 16, cy - r - 12, 'Q', { 'text-anchor': 'end', ...FETT }); text(s, cx - 14, cy + 42, 'M', { 'text-anchor': 'end', ...FETT }); text(s, cx - 18, cy + r - 14, 'P', { 'text-anchor': 'end', fill: '#fff', ...FETT });
  return s;
}

/** Lösungsskizze: Autorad mit d, v und ω. */
export function autorad(o: { d: string; v: string; w: string; n: string }): S {
  const s = blatt(320, 'Skizze: Autorad mit Durchmesser und Geschwindigkeit'), cx = 230, cy = 150, r = 105;
  boden(s, 20, cy + r, 600, 16);
  line(s, 20, cy + r, 620, cy + r, { 'stroke-width': 2 });
  rad(s, cx, cy, r);
  mittellinie(s, cx, cy - r - 20, cx, cy + r + 20); mittellinie(s, cx - r - 16, cy, cx + r + 16, cy);
  drehpfeil(s, cx, cy, r + 20);
  massV(s, cy - r, cy + r, 74, o.d, cx);
  s.querySelectorAll('text').forEach((t) => t.setAttribute('font-size', String(FS)));
  geschw(s, cx + 6, cy, cx + 180, cy, o.v, cx + 126, cy - 14, { 'font-size': FS });
  text(s, 396, 60, o.w, { fill: C.M, ...FETT }); text(s, 396, 92, o.n, { fill: C.M, ...FETT });
  return s;
}

export type Art = 0 | 1 | 2; // 0 gleichförmig, 1 beschleunigt aus dem Stand, 2 gebremst bis zum Stand
/** Oben drei v-t-Graphen (1, 2, 3), unten drei s-t-Graphen (A, B, C). verb: zusammengehörende Farben (Lösung). */
export function graphen(o: { vt: number[]; st: number[]; loes?: boolean }): S {
  const s = blatt(430, 'Drei v-t-Graphen und drei s-t-Graphen'), B = 150, H = 110, FARBE = [C.L, C.V, C.M];
  const feld = (i: number, y0: number, zeichen: string, name: string, art: number, f: (x: number) => number) => {
    const x0 = 52 + i * 204;
    line(s, x0, y0, x0 + B + 14, y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') }); line(s, x0, y0, x0, y0 - H - 24, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
    text(s, x0 - 10, y0 - H - 8, zeichen, { 'text-anchor': 'end', 'font-style': 'italic' }); text(s, x0 + B + 8, y0 + 24, 't', { 'text-anchor': 'middle', 'font-style': 'italic' });
    const p: string[] = [];
    for (let k = 0; k <= 40; k++) p.push(`${(x0 + (k / 40) * (B - 10)).toFixed(1)},${(y0 - f(k / 40) * H).toFixed(1)}`);
    s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: o.loes ? FARBE[art] : C.V, 'stroke-width': 4, 'stroke-linecap': 'round' }));
    mitte(s, x0 + B / 2, y0 + 30, name, { ...FETT, 'font-size': 24, ...(o.loes ? { fill: FARBE[art] } : {}) });
  };
  const VT = [() => 0.6, (x: number) => 0.95 * x, (x: number) => 0.95 * (1 - x)];
  const ST = [(x: number) => 0.95 * x, (x: number) => 0.95 * x * x, (x: number) => 0.95 * (1 - (1 - x) ** 2)];
  o.vt.forEach((a, i) => feld(i, 160, 'v', String(i + 1), a, VT[a]));
  o.st.forEach((a, i) => feld(i, 370, 's', 'ABC'[i], a, ST[a]));
  return s;
}
