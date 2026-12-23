// Bausteine für die Bild-Erklärungen GPS-Grundsätze (gps): Zusätze zu den Aufgabenbildern und eigene Prinzipbilder.
// Eigene Motive. Referenz: Normen-Auszug S. 33–38, 69–73 und ISO-GPS-Guide S. 8–14 (nur Inhalt, keine Bilder übernommen).
import { C, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { dazu, mitZeilen, type Bild } from '../../../core/schritte';
import type { ChoiceAsk } from '../../../core/types';
import { bild, ring, strich, type S } from '../bemassung/erklaerung-bilder';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN3 } from './aufgaben3';
import { AUFGABEN5 } from './aufgaben5';
import * as G from './bilderGrund';

export { bild, ring, strich, type S };
export const ROT = '#d32f2f';
const ALLE = [...AUFGABEN, ...AUFGABEN3, ...AUFGABEN5];
const auf = (id: string) => ALLE.find((t) => t.id === id)!;
/** Bild der Aufgabe selbst. */
export const bildVon = (id: string, p: unknown): Bild => () => auf(id).draw!(p);
/** Richtige Antwort der Teilfrage i im Wortlaut. */
export const roh = (id: string, p: unknown, i = 0) => { const a = auf(id).asks(p)[i] as ChoiceAsk; return a.opts[a.a as number]; };
export const R = (id: string, p: unknown, i = 0) => `<b>«${roh(id, p, i).replace(/\.$/, '')}»</b>`;
/** Merkzeile unter dem Bild, die letzte gelb. */
export const merk = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });

type A = Record<string, string | number>;
export const wort = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 18, 'text-anchor': 'middle', ...o });
/** Felder hellgelb tönen (deckt blaue Kästen besser als feld aus Bemassung). */
export const feld = (b: Bild, ...r: [number, number, number, number][]): Bild =>
  dazu(b, (s) => r.forEach(([x, y, width, height]) => s.append(el('rect', { x, y, width, height, rx: 4, fill: '#ffd400', 'fill-opacity': 0.34, stroke: '#e0b400', 'stroke-width': 3 }))));
export const kreuz = (b: Bild, x: number, y: number, rx = 26, ry = rx): Bild => dazu(b, (s) => {
  line(s, x - rx, y - ry, x + rx, y + ry, { stroke: ROT, 'stroke-width': 5, 'stroke-linecap': 'round' });
  line(s, x - rx, y + ry, x + rx, y - ry, { stroke: ROT, 'stroke-width': 5, 'stroke-linecap': 'round' });
});
export const hakenIn = (s: S, x: number, y: number, k = 1) =>
  s.append(el('path', { d: `M${x - 13 * k},${y} L${x - 4 * k},${y + 10 * k} L${x + 14 * k},${y - 12 * k}`, fill: 'none', stroke: C.M, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
export const haken = (b: Bild, x: number, y: number, k = 1): Bild => dazu(b, (s) => hakenIn(s, x, y, k));
export const pfeil = (s: S, x1: number, y1: number, x2: number, y2: number, m: 'L' | 'M' | 'V' | 'F' | 'R' = 'L', w = 3) =>
  line(s, x1, y1, x2, y2, { stroke: C[m], 'stroke-width': w, 'marker-end': ref(s, m) });
/** Masslinie mit Pfeilen an beiden Enden. */
export const mass = (s: S, x1: number, y1: number, x2: number, y2: number, farbe: string = C.INK) =>
  line(s, x1, y1, x2, y2, { stroke: farbe, 'stroke-width': 1.4, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });

/** Bücherregal des GPS-Regelwerks. an = herausgezogene (gelbe) Bände. */
export const BAENDE = ['Grundsätze', 'Grössenmass', 'Form', 'Richtung, Ort', 'Bezüge', 'Oberfläche', 'Prüfung'];
export const regal = (an: number[], unten?: string): Bild => bild(260, 'Regelwerk ISO GPS als Bücherregal', (s) => {
  BAENDE.forEach((t, i) => {
    const x = 52 + i * 77, y = an.includes(i) ? 22 : 34;
    s.append(el('rect', { x, y, width: 66, height: 168, rx: 4, fill: an.includes(i) ? '#ffe98a' : '#dbe8f6', stroke: an.includes(i) ? '#b98900' : C.STAHLRAND, 'stroke-width': 1.8 }));
    wort(s, x + 39, y + 84, t, { transform: `rotate(-90 ${x + 39} ${y + 84})`, 'font-weight': 600 });
  });
  s.append(el('rect', { x: 34, y: 202, width: 572, height: 10, fill: C.HOLZ, stroke: C.INK, 'stroke-width': 1.2 }));
  if (unten) wort(s, 320, 242, unten, { fill: C.GRAU });
});

/** Kästen in einer Kette mit Pfeilen (2 bis 4). an = gelb. Unterzeile je Kasten möglich. */
export const kette = (titel: string, teile: { t: string[]; u?: string }[], an: number[] = [], marken: string[] = []): Bild => bild(190, titel, (s) => {
  const n = teile.length, lu = marken.length ? 86 : 34, w = (616 - lu * (n - 1)) / n;
  teile.forEach((q, i) => {
    const x = 12 + i * (w + lu);
    G.kasten(s, x, 40, w, 74, q.t, { fill: an.includes(i) ? '#ffe98a' : '#dbe8f6', fett: true });
    if (q.u) wort(s, x + w / 2, 144, q.u, { fill: C.GRAU, 'font-size': 17.6 });
    if (i < n - 1) {
      pfeil(s, x + w + 4, 77, x + w + lu - 5, 77, 'L', 2.6);
      if (marken[i]) wort(s, x + w + lu / 2, 64, marken[i], { fill: C.V, 'font-size': 17 });
    }
  });
});

// ---------- Welle mit Formfehler (Längsansicht) und angepasster Zylinder ----------
const X0 = 90, X1 = 550, CY = 125, RR = 52;
/** Abweichung der Mantellinie (nach aussen positiv), u = 0 … 1. Eine hohe Stelle, sonst flache Wellen. */
const w0 = (u: number) => 15 * Math.exp(-(((u - 0.3) / 0.09) ** 2)) - 5 * Math.sin(u * 9);
const N = 90, WERTE = Array.from({ length: N + 1 }, (_, i) => w0(i / N));
export const AB = { max: Math.max(...WERTE), min: Math.min(...WERTE), mittel: WERTE.reduce((a, b) => a + b, 0) / WERTE.length, volumen: Math.sqrt(WERTE.reduce((a, b) => a + (RR + b) ** 2, 0) / WERTE.length) - RR };
export const zylinder = (o: { r?: number; text?: string; farbe?: string; lp?: boolean; stufen?: boolean; kugel?: boolean; flaeche?: boolean; schnitt?: boolean; unten?: string }): Bild => bild(o.unten ? 240 : 214, 'Welle mit übertriebenem Formfehler', (s) => {
  const pt = (vz: number) => WERTE.map((v, i) => [X0 + (i / N) * (X1 - X0), CY + vz * (RR + v)]);
  G.poly(s, [...pt(-1), ...pt(1).reverse()], o.flaeche ? '#ffe98a' : undefined);
  mittellinie(s, X0 - 16, CY, X1 + 16, CY);
  const farbe = o.farbe ?? C.R;
  if (o.stufen) for (let i = 4; i < N; i += 7) for (const vz of [-1, 1]) {
    const x = X0 + (i / N) * (X1 - X0);
    line(s, x, CY + vz * (RR + WERTE[i]), x, CY + vz * (RR + (o.r ?? 0)), { stroke: C.V, 'stroke-width': 2.6 });
  }
  if (o.r !== undefined) s.append(el('rect', { x: X0 - (o.flaeche ? 0 : 14), y: CY - RR - o.r, width: X1 - X0 + (o.flaeche ? 0 : 28), height: 2 * (RR + o.r), fill: 'none', stroke: farbe, 'stroke-width': 2.4, 'stroke-dasharray': '9 6' }));
  if (o.text) wort(s, 320, 32, o.text, { fill: farbe, 'font-weight': 600 });
  if (o.lp) for (const u of [0.12, 0.3, 0.62, 0.88]) {
    const x = X0 + u * (X1 - X0), r = RR + w0(u);
    mass(s, x, CY - r, x, CY + r, C.L); wort(s, x + 18, CY - 10, 'LP', { fill: C.L, 'font-weight': 600 });
  }
  if (o.kugel) {
    const u = 0.62, x = X0 + u * (X1 - X0), r = RR + Math.min(w0(u), w0(u - 0.03), w0(u + 0.03)) - 0.5;
    s.append(el('circle', { cx: x, cy: CY, r, fill: '#fff3bf', 'fill-opacity': 0.8, stroke: farbe, 'stroke-width': 2.4 }));
    mass(s, x, CY - r, x, CY + r, C.L);
  }
  if (o.schnitt) line(s, 400, CY - RR - 26, 400, CY + RR + 26, { stroke: C.V, 'stroke-width': 3 });
  if (o.unten) wort(s, 320, 228, o.unten, { fill: C.GRAU });
});

// ---------- Unrunder Querschnitt ----------
const rq = (a: number) => 78 + 6 * Math.cos(3 * a + 0.6) + 5 * Math.cos(2 * a - 0.4);
const RQW = Array.from({ length: 360 }, (_, i) => rq((i * Math.PI) / 180));
interface Kreis { r: number; m?: [number, number] }
/** Anliegender Kreis: Mitte suchen, bis der Umkreis am kleinsten bzw. der Inkreis am grössten ist (er berührt dann an mehreren Stellen). */
const anliegend = (aussen: boolean): Kreis => {
  let best: Required<Kreis> = { r: aussen ? 1e9 : 0, m: [0, 0] };
  for (let dx = -12; dx <= 12; dx += 0.5) for (let dy = -12; dy <= 12; dy += 0.5) {
    const d = RQW.map((w, i) => { const a = (i * Math.PI) / 180; return Math.hypot(w * Math.cos(a) - dx, -w * Math.sin(a) - dy); });
    const r = aussen ? Math.max(...d) : Math.min(...d);
    if (aussen ? r < best.r : r > best.r) best = { r, m: [dx, dy] };
  }
  return best;
};
export const RQ: Record<'aussen' | 'innen' | 'mittel', Kreis> = { aussen: anliegend(true), innen: anliegend(false), mittel: { r: 78 } };
/** kreise = angepasste Kreise (Radius, Mitte) mit Text rechts. */
export const quer = (o: { umfang?: boolean; flaeche?: boolean; lp?: boolean; kreise?: (Kreis & { t: string; farbe?: string })[]; text?: string[] }): Bild => bild(230, 'Querschnitt mit übertriebenem Formfehler', (s) => {
  const cx = 170, cy = 115, p = Array.from({ length: 120 }, (_, i) => { const a = (i * Math.PI) / 60; return [cx + rq(a) * Math.cos(a), cy - rq(a) * Math.sin(a)]; });
  G.poly(s, p, o.flaeche ? '#ffe98a' : undefined);
  if (o.umfang) s.append(el('polygon', { points: p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '), fill: 'none', stroke: '#e0b400', 'stroke-width': 6 }));
  mittellinie(s, cx - 104, cy, cx + 104, cy); mittellinie(s, cx, cy - 104, cx, cy + 104);
  (o.kreise ?? []).forEach((k) => s.append(el('circle', { cx: cx + (k.m?.[0] ?? 0), cy: cy + (k.m?.[1] ?? 0), r: k.r, fill: 'none', stroke: k.farbe ?? C.R, 'stroke-width': 2.4, 'stroke-dasharray': '9 6' })));
  if (o.lp) for (const a of [0.5, 1.9, 2.75]) {
    const q = (w: number) => [cx + rq(w) * Math.cos(w), cy - rq(w) * Math.sin(w)], [x1, y1] = q(a), [x2, y2] = q(a + Math.PI);
    mass(s, x1, y1, x2, y2, C.L);
  }
  const zeilen = o.text ?? (o.kreise ?? []).map((k) => k.t);
  zeilen.forEach((t, i) => txt(s, 300, 122 - (zeilen.length - 1) * 16 + i * 32, t, { 'font-size': 18, fill: o.text ? C.INK : o.kreise![i].farbe ?? C.R, 'font-weight': 600 }));
});

// ---------- Rangordnung: fünf Zweipunktmasse auf dem Zahlenstrahl ----------
export const LPW = [19.92, 19.94, 19.97, 20.03, 20.05];
export const rang = (o: { w?: number; name?: string; spanne?: boolean; streu?: boolean; punkt?: number; basis?: number }): Bild => bild(196, 'Fünf Zweipunktmasse einer Welle', (s) => {
  const X = (v: number) => 90 + (v - 19.9) * 2700;
  const f = (v: number, d = 2) => v.toFixed(d).replace('.', ',');
  line(s, 40, 100, 600, 100, { 'stroke-width': 2 });
  txt(s, 604, 128, 'mm', { 'font-size': 17, 'text-anchor': 'end', fill: C.GRAU });
  if (o.streu) s.append(el('rect', { x: X(19.982 - 0.056), y: 84, width: 0.112 * 2700, height: 32, fill: C.V, opacity: 0.2 }));
  LPW.forEach((v, i) => {
    s.append(el('circle', { cx: X(v), cy: 100, r: o.punkt === i ? 11 : 7, fill: o.punkt === i ? '#ffd84d' : C.L, stroke: C.INK, 'stroke-width': o.punkt === i ? 2 : 0 }));
    wort(s, X(v), i % 2 ? 142 : 166, f(v - 20 + (o.basis ?? 20)), { fill: C.L });
    if (!(i % 2)) line(s, X(v), 112, X(v), 150, { stroke: '#b9c3cf' });
  });
  if (o.w !== undefined) { line(s, X(o.w), 52, X(o.w), 96, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') }); wort(s, X(o.w), 42, o.name ?? '', { fill: C.V, 'font-weight': 700 }); }
  if (o.spanne) { mass(s, X(LPW[0]), 62, X(LPW[4]), 62, C.V); line(s, X(LPW[0]), 56, X(LPW[0]), 92); line(s, X(LPW[4]), 56, X(LPW[4]), 92); wort(s, X(19.985), 50, o.name ?? '', { fill: C.V, 'font-weight': 700 }); }
  if (o.streu) wort(s, X(19.982), 66, o.name ?? '', { fill: C.V, 'font-weight': 700 });
});
