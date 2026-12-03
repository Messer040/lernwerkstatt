// Bausteine für Getriebe in der Seitenansicht (Stil von Elias freigegeben am 02.12.2026).
// Zahnrad = Rechteck: Umriss = Kopfkreis, Strichpunktlinie = Teilkreis, dünne Linie = Fusskreis.
// Kämmende Räder: Teilkreise berühren sich, Zahnbereiche überlappen.
// Nach dem Buch (Getriebeplan, Kupplungs-Getriebe; Fotos privat 2026-12-02-schaltgetriebe), abgeglichen 03.12.:
// Lager = kurze Striche parallel zur Welle (oben und unten), Gehäuse = Rechteck, Kraftfluss = magenta Linie mit Pfeil.
import { C, el, line } from './svg';

type S = SVGSVGElement;
export const STRICHPUNKT = '12 3 2 3';
const AKTIV_FILL = '#fde2c4', AKTIV_RAND = '#9a3f0a';

export interface RadOpt {
  /** Modul im Bild (px). Kopfhöhe = mod, Fusshöhe = 1,25 · mod. */
  mod?: number;
  /** halbe Radbreite (px) */
  b?: number;
  fill?: string;
  /** Losrad: helle Nabe mit Lager auf der Welle */
  los?: boolean;
  /** eingeschaltetes Radpaar hervorheben */
  aktiv?: boolean;
}

/** Zahnrad in der Seitenansicht. r = Teilkreisradius im Bild. */
export function radSchnitt(s: S, x: number, y: number, r: number, o: RadOpt = {}) {
  const mod = Math.max(o.mod ?? r * 0.08, 2.5), b = o.b ?? 11;
  const ra = r + mod, rf = r - 1.25 * mod;
  const rand = o.aktiv ? AKTIV_RAND : C.STAHLRAND;
  s.append(el('rect', { x: x - b, y: y - ra, width: 2 * b, height: 2 * ra, fill: o.aktiv ? AKTIV_FILL : o.fill ?? C.STAHL, stroke: rand, 'stroke-width': 1.5 }));
  for (const k of [-1, 1]) {
    line(s, x - b, y + k * rf, x + b, y + k * rf, { stroke: rand, 'stroke-width': 0.7 });
    line(s, x - b - 6, y + k * r, x + b + 6, y + k * r, { stroke: C.INK, 'stroke-width': 0.9, 'stroke-dasharray': STRICHPUNKT });
  }
  if (o.los) s.append(el('rect', { x: x - b, y: y - 8, width: 2 * b, height: 16, fill: '#eef3f8', stroke: rand, 'stroke-width': 0.9 }));
}

/** Lager wie im Getriebeplan: je ein kurzer Strich parallel zur Welle, oben und unten. t = halbe Wellendicke. */
export function lagerX(s: S, x: number, y: number, t = 4) {
  for (const k of [-1, 1]) line(s, x - 12, y + k * (t + 4), x + 12, y + k * (t + 4), { stroke: C.INK, 'stroke-width': 2 });
}

/** Gehäuse als Rechteck (Getriebeplan). */
export function gehaeuse(s: S, x1: number, y1: number, x2: number, y2: number) {
  s.append(el('rect', { x: x1, y: y1, width: x2 - x1, height: y2 - y1, fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
}

/** Gehäusewand, schraffiert. */
export function wand(s: S, x: number, y1: number, y2: number, w = 10) {
  s.append(el('rect', { x, y: y1, width: w, height: y2 - y1, fill: '#eceef2', stroke: C.GRAU, 'stroke-width': 1 }));
  for (let y = y1 + w; y <= y2; y += 7) line(s, x, y, x + w, y - w, { stroke: C.GRAU, 'stroke-width': 0.7 });
}

/** Welle als grauer Balken. */
export function welleBalken(s: S, x1: number, x2: number, y: number, t = 4) {
  s.append(el('rect', { x: x1, y: y - t, width: x2 - x1, height: 2 * t, fill: '#cfd6de', stroke: '#59636e', 'stroke-width': 1 }));
}

/** Kraftfluss wie im Buch: magenta Linie mit Pfeilspitze am Ende. */
export function flussBand(s: S, pts: [number, number][]) {
  const d = pts.map(([x, y], i) => (i ? 'L' : 'M') + x + ',' + y).join(' ');
  s.append(el('path', { d, fill: 'none', stroke: C.F, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }));
  const [xa, ya] = pts[pts.length - 2], [xe, ye] = pts[pts.length - 1];
  const w = Math.atan2(ye - ya, xe - xa), c = Math.cos(w), sn = Math.sin(w);
  const p = (dx: number, dy: number) => `${xe + dx * c - dy * sn},${ye + dx * sn + dy * c}`;
  s.append(el('path', { d: `M${p(-12, -6)} L${p(2, 0)} L${p(-12, 6)}z`, fill: C.F }));
}
