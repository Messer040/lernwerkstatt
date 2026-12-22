// Bausteine für die Bild-Erklärungen Bezüge, Ebenen und Form/Lage-Zeichnungen: Rahmen Feld für Feld, Ebenen zeigen, Pfeil und Dreieck setzen.
import { C, blatt, drehsinn, el, mittellinie, ref, txt } from '../../../core/draw/svg';
import { bezug, indikator, indikatorBreite } from '../../../core/draw/gps';
import type { GtZeile } from '../../../core/gps';
import { dazu, type Bild } from '../../../core/schritte';
import type { Ask } from '../../../core/types';
import { bild, kante, linie, paar, wort, zahl, type S } from '../bemassung/erklaerung-bilder';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';

export const ROT = '#d32f2f', GOLD = '#e0b400', ZONE = '#fbc9a8';

// ---------- Rahmen Feld für Feld ----------
/** Lage der Felder eines Toleranzindikators: Symbol, Wert, Bezüge. */
export function felder(x: number, z: GtZeile): { x: number; w: number }[] {
  const n = z.bezug.filter(Boolean).length;
  const bis = [0, 30, ...Array.from({ length: n + 1 }, (_, i) => indikatorBreite([{ ...z, bezug: [0, 1, 2].map((k) => (k < i ? z.bezug[k] : '')) as GtZeile['bezug'] }]))];
  return bis.slice(1).map((b, i) => ({ x: x + bis[i], w: b - bis[i] }));
}
export const rahmenGelb = (s: S, x: number, y: number, z: GtZeile, ...n: number[]) => {
  const f = felder(x, z);
  for (const i of n) s.append(el('rect', { x: f[i].x, y, width: f[i].w, height: 30, fill: '#ffe98a', style: 'mix-blend-mode:multiply', stroke: GOLD, 'stroke-width': 3.5 }));
};
/** Platzhalter «?» des leeren Rahmens entfernen. */
const frageWeg = (s: S) => { for (const t of Array.from(s.querySelectorAll('text'))) if (t.textContent === '?') t.remove(); };
/** Rahmen ins Bild, nur die ersten n Felder sind ausgefüllt, der Rest zeigt «?». gelb = Felder hervorheben (sonst das letzte). */
export const mitRahmen = (b: Bild, x: number, y: number, z: GtZeile, n: number, gelb: number[] = n ? [n - 1] : []): Bild => dazu(b, (s) => {
  frageWeg(s);
  const g = el('g', {});
  indikator(g, x, y, [z]);
  s.append(g);
  felder(x, z).forEach((f, i) => {
    if (i < n) return;
    if (!i) g.querySelector('g')?.remove(); // Symbol
    for (const t of Array.from(g.querySelectorAll('text'))) { const tx = Number(t.getAttribute('x')); if (tx > f.x && tx < f.x + f.w) t.remove(); }
    s.append(el('rect', { x: f.x, y, width: f.w, height: 30, fill: '#fff', stroke: C.GRAU, 'stroke-width': 1.3 }));
    zahl(s, f.x + f.w / 2, y + 21, '?', { fill: C.GRAU, 'font-size': 17 });
  });
  rahmenGelb(s, x, y, z, ...gelb);
});
/** Nur der Rahmen, gross. Felder gelb. */
export const nurRahmen = (z: GtZeile, ...gelb: number[]): Bild => dazu(() => B.nurRahmen([z], 'Toleranzindikator'), (s) => rahmenGelb(s, 200, 30, z, ...gelb));

// ---------- Marken ----------
export const haken = (s: S, x: number, y: number) => s.append(el('path', { d: `M${x - 9},${y} L${x - 3},${y + 7} L${x + 10},${y - 8}`, fill: 'none', stroke: C.M, 'stroke-width': 4, 'stroke-linecap': 'round' }));
export const kreuz = (s: S, x: number, y: number, r = 9) => s.append(el('path', { d: `M${x - r},${y - r} L${x + r},${y + r} M${x + r},${y - r} L${x - r},${y + r}`, fill: 'none', stroke: ROT, 'stroke-width': 4, 'stroke-linecap': 'round' }));
export const punkt = (s: S, x: number, y: number, farbe: string = C.M, r = 6) => s.append(el('circle', { cx: x, cy: y, r, fill: farbe, stroke: '#fff', 'stroke-width': 1.4 }));
export const wo = (s: S, x: number, y: number, t: string, farbe: string = C.V, anker = 'start') => txt(s, x, y, t, { 'font-size': 18, fill: farbe, 'font-weight': 600, 'text-anchor': anker });
/** Doppelpfeil einer Bewegung. zu = gesperrt (grau, mit Kreuz). */
export const doppel = (s: S, x1: number, y1: number, x2: number, y2: number, farbe: 'L' | 'M' | 'V' | 'R' | 'F' = 'L', zu = false) => {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  for (const [x, y] of [[x1, y1], [x2, y2]]) linie(s, mx, my, x, y, 3, zu ? { stroke: '#9aa3ad' } : { stroke: C[farbe], 'marker-end': ref(s, farbe) });
  if (zu) kreuz(s, mx, my, 8);
};
export const dreh = (s: S, x: number, y: number, r: number, mitte = -90, spanne = 200) => drehsinn(s, x, y, r, true, mitte, spanne);
/** Toleranzzone als Band (Rechteck) mit Rand. */
export const band = (s: S, x: number, y: number, w: number, h: number, o: Record<string, string | number> = {}) =>
  s.insertBefore(el('rect', { x, y, width: w, height: h, fill: ZONE, 'fill-opacity': 0.6, stroke: C.V, 'stroke-width': 1.8, ...o }), Array.from(s.children).find((e) => e.tagName === 'text') ?? null);
/** Fläche grün nachziehen (Bezug). */
export const gruen = (s: S, x1: number, y1: number, x2: number, y2: number, w = 7) => linie(s, x1, y1, x2, y2, w, { stroke: C.M, 'stroke-opacity': 0.7, 'stroke-linecap': 'round' });
export const winkel90 = (s: S, x: number, y: number, vx: number, vy: number) => s.append(el('path', { d: `M${x + 16 * vx},${y} V${y + 16 * vy} H${x}`, fill: 'none', stroke: C.M, 'stroke-width': 2 }));

// ---------- Pfeil und Dreieck setzen (Aufgabenbild der Setzen-Aufgaben) ----------
/** Teil mit gesetztem Pfeil und Bezugsdreiecken. Orte wie in der Aufgabe, '' = noch nicht gesetzt. */
export const setz = (id: string, pfeil: string, bez: string[] = [], rahmen = true): Bild => () => {
  const t = AUFGABEN.find((a) => a.id === id)!;
  const a = (t.asks(t.gen()) as Ask[]).find((x) => 'kind' in x && x.kind === 'setzen') as Extract<Ask, { kind: 'setzen' }>;
  const s = a.basis(), g = el('g', {});
  if (rahmen && a.fertig) { frageWeg(s); a.fertig(g); }
  a.vorschau(g, a.pfeilOrte.find((o) => o.id === pfeil) ?? null, a.bezuege.map((b, i) => b.orte.find((o) => o.id === bez[i]) ?? null));
  s.append(g);
  return s;
};
export const aufgabe = (id: string): Bild => () => { const t = AUFGABEN.find((a) => a.id === id)!; return t.draw!(t.gen()); };

// ---------- Quader an drei Ebenen (Masse wie in bilder.ts) ----------
const COS = Math.cos(Math.PI / 6);
const iso = (x: number, y: number, z: number) => `${(330 + (x - y) * COS * 3.1).toFixed(1)},${(118 + (x + y) * 1.55 - z * 3.1).toFixed(1)}`;
const EBENEN = {
  unten: [[0, 0, 0], [80, 0, 0], [80, 60, 0], [0, 60, 0]],
  hinten: [[0, 0, 0], [80, 0, 0], [80, 0, 38], [0, 0, 38]],
  links: [[0, 0, 0], [0, 60, 0], [0, 60, 38], [0, 0, 38]],
} as const;
export type Ebene = keyof typeof EBENEN;
/** Quader nach 3-2-1, eine oder mehrere Ebenen gelb. */
export const quader = (namen: [string, string, string], ...gelb: Ebene[]): Bild => dazu(() => B.aufnahme321({ namen }), (s) => {
  const vor = s.querySelectorAll('polygon')[2];
  for (const g of gelb) vor.after(el('polygon', { points: EBENEN[g].map((p) => iso(p[0], p[1], p[2])).join(' '), fill: '#ffe14d', 'fill-opacity': 0.8, stroke: GOLD, 'stroke-width': 3 }));
});

// ---------- Eigene Bilder ----------
/** Wellige Unterseite gross. aussen: Ebene berührt die höchsten Stellen. mitte: Ebene geht durch das Material. */
export const wellen = (art: 'aussen' | 'mitte') => (s: S) => {
  const Y = (x: number) => 124 - 13 * (1 - Math.cos(((x - 20) / 264) * 2 * Math.PI * 2)) / 2 - (x > 100 && x < 200 ? 5 * Math.sin(((x - 100) / 100) * Math.PI) : 0);
  const p: string[] = [];
  for (let x = 20; x <= 284; x += 4) p.push(`${x},${Y(x).toFixed(1)}`);
  if (art === 'aussen') s.append(el('rect', { x: 6, y: 124, width: 292, height: 26, fill: '#d9dde3', stroke: C.INK, 'stroke-width': 1.4 }));
  kante(s, `M20,40 H284 L${p.slice().reverse().join(' L')} Z`);
  s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: C.M, 'stroke-width': 4 }));
  const ye = art === 'aussen' ? 124 : 116;
  if (art === 'mitte') s.append(el('polygon', { points: `20,${ye} ${p.filter((q) => Number(q.split(',')[1]) >= ye).join(' ')}`, fill: 'none' }));
  linie(s, 6, ye, 298, ye, 2.2, { stroke: art === 'aussen' ? C.M : ROT, 'stroke-dasharray': '10 5' });
  if (art === 'aussen') [20, 284].forEach((x) => punkt(s, x, 124));
};
/** Teil mit schiefer Seite, zuerst auf A oder zuerst an B angelegt. Orange Kreuz = genaue Lage der Bohrung. */
export const schief = (zuerst: 'A' | 'B') => (s: S) => {
  s.append(el('rect', { x: 26, y: 152, width: 262, height: 14, fill: '#d9dde3', stroke: C.INK, 'stroke-width': 1.4 }));
  s.append(el('rect', { x: 26, y: 38, width: 14, height: 114, fill: '#d9dde3', stroke: C.INK, 'stroke-width': 1.4 }));
  const t = zuerst === 'A' ? 'translate(52.6 152)' : 'translate(40 128.3) rotate(8)';
  s.append(el('g', { transform: t },
    el('path', { d: 'M0,0 H170 V-90 H-12.6 Z', fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }),
    el('circle', { cx: 100, cy: -45, r: 16, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 })));
  linie(s, 152.6 - 26, 107, 152.6 + 26, 107, 2, { stroke: C.V }); linie(s, 152.6, 107 - 26, 152.6, 107 + 26, 2, { stroke: C.V });
  if (zuerst === 'A') gruen(s, 56, 152, 220, 152); else gruen(s, 40, 41, 40, 126);
  zahl(s, 270, 146, 'A', { fill: C.M }); zahl(s, 33, 30, 'B', { fill: C.M });
};
export { bild, blatt, bezug, kante, linie, mittellinie, paar, wort, zahl, C, el, txt, type S };
