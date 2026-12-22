// Lösungsbilder zu «Abwechslung Runde 2» (22.12.2026): einfaches Diagramm mit Achsen, auch für Glühen/Härten, Vergüten,
// Korrosion, Logik und Pneumatik. Eigene Zeichnung im weissen Stil. Schrift mindestens 18 Einheiten (Handy).
import { blatt, C, el, line, ref, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';

export type Pkt = [number, number];
export interface Serie { pts: Pkt[]; f?: string; dash?: boolean; punkte?: boolean; ohneLinie?: boolean }
export interface Achse { von: number; bis: number; schritt: number; text: string }
export interface DiagrammO {
  titel: string; x: Achse; y: Achse; serien: Serie[];
  /** waagrechte Hilfslinien mit Text (Datenwert y); links = Text am linken Rand */
  linien?: { y: number; t: string; f?: string; links?: boolean }[];
  /** Texte an Datenpunkten */
  marken?: { x: number; y: number; t: string; f?: string; dx?: number; dy?: number; anker?: string; punkt?: boolean }[];
}

/** Liniendiagramm 640 × 370 mit Raster, Messpunkten und Beschriftung. */
export function diagramm(o: DiagrammO): SVGSVGElement {
  const s = blatt(370, o.titel);
  const x0 = 84, x1 = 612, y0 = 306, y1 = 48;
  const X = (v: number) => x0 + ((v - o.x.von) / (o.x.bis - o.x.von)) * (x1 - x0);
  const Y = (v: number) => y0 - ((v - o.y.von) / (o.y.bis - o.y.von)) * (y0 - y1);
  for (let v = o.x.von; v <= o.x.bis + 1e-9; v += o.x.schritt) {
    line(s, X(v), y0, X(v), y1, { stroke: '#dfe4ea' });
    txt(s, X(v), y0 + 24, fmt(v), { 'font-size': 18, 'text-anchor': 'middle', fill: C.GRAU });
  }
  for (let v = o.y.von; v <= o.y.bis + 1e-9; v += o.y.schritt) {
    line(s, x0, Y(v), x1, Y(v), { stroke: '#dfe4ea' });
    txt(s, x0 - 8, Y(v) + 6, fmt(v), { 'font-size': 18, 'text-anchor': 'end', fill: C.GRAU });
  }
  line(s, x0, y0, x1 + 14, y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, x0, y0, x0, y1 - 14, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  txt(s, 12, 22, o.y.text, { 'font-size': 18, 'font-weight': 600 });
  txt(s, x1, y0 + 52, o.x.text, { 'font-size': 18, 'text-anchor': 'end', 'font-weight': 600 });
  for (const h of o.linien ?? []) {
    line(s, x0, Y(h.y), x1, Y(h.y), { stroke: h.f ?? C.GRAU, 'stroke-width': 1.5, 'stroke-dasharray': '7 5' });
    txt(s, h.links ? x0 + 8 : x1 - 4, Y(h.y) - 7, h.t, { 'font-size': 18, 'text-anchor': h.links ? 'start' : 'end', fill: h.f ?? C.GRAU });
  }
  for (const r of o.serien) {
    const f = r.f ?? C.V;
    if (!r.ohneLinie) s.append(el('polyline', { points: r.pts.map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(' '), fill: 'none', stroke: f, 'stroke-width': 3, 'stroke-linejoin': 'round', ...(r.dash ? { 'stroke-dasharray': '9 6' } : {}) }));
    if (r.punkte) for (const [a, b] of r.pts) s.append(el('circle', { cx: X(a), cy: Y(b), r: 5, fill: '#fff', stroke: f, 'stroke-width': 2.5 }));
  }
  for (const m of o.marken ?? []) {
    if (m.punkt !== false) s.append(el('circle', { cx: X(m.x), cy: Y(m.y), r: 6, fill: m.f ?? C.INK }));
    txt(s, X(m.x) + (m.dx ?? 10), Y(m.y) + (m.dy ?? -10), m.t, { 'font-size': 18, 'font-weight': 600, fill: m.f ?? C.INK, 'text-anchor': m.anker ?? 'start' });
  }
  return s;
}

/** Senkrechte Säulen mit Wert oben und Namen unten (1–5 Säulen). */
export function saeulen(titel: string, zeilen: { n: string; w: number; t: string; f?: string }[], max: number): SVGSVGElement {
  const s = blatt(330, titel);
  txt(s, 320, 26, titel, { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle' });
  const y0 = 280, h = 200, dx = 560 / zeilen.length, bw = Math.min(110, dx * 0.55);
  zeilen.forEach((z, i) => {
    const cx = 40 + dx * (i + 0.5), hz = (z.w / max) * h;
    s.append(el('rect', { x: cx - bw / 2, y: y0 - hz, width: bw, height: hz, fill: z.f ?? C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
    txt(s, cx, y0 - hz - 10, z.t, { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle' });
    txt(s, cx, y0 + 28, z.n, { 'font-size': 18, 'text-anchor': 'middle' });
  });
  line(s, 40, y0, 600, y0, { 'stroke-width': 2 });
  return s;
}
