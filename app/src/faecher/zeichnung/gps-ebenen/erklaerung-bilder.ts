// Bausteine für die Bild-Erklärungen «Ringsum und Ebenen-Indikatoren»: Schnitt durch den Quader, Tabelle, Zonen gross.
import { C, el, ref, txt } from '../../../core/draw/svg';
import { indikatorBreite } from '../../../core/draw/gps';
import type { GtZeile } from '../../../core/gps';
import { dazu, type Bild } from '../../../core/schritte';
import type { ChoiceAsk } from '../../../core/types';
import { fmt } from '../../../core/zahl';
import { bild, kante, linie, zahl, type S } from '../bemassung/erklaerung-bilder';
import { band, gruen, punkt, wo } from '../bezuege/erklaerung-bilder';
import { AUFGABEN } from './aufgaben';
import { indBreite, type Ind } from './bilder';

export const GOLD = '#e0b400';
export const h = (n: number) => fmt(n / 100, 3);
/** Richtige Antwort der i-ten Frage im Wortlaut. */
export const antwort = (id: string, p: unknown, i: number) => { const a = AUFGABEN.find((t) => t.id === id)!.asks(p as never)[i] as ChoiceAsk; return a.opts[a.a]; };
export const kasten = (b: Bild, ...r: [number, number, number, number][]): Bild => dazu(b, (s) => r.forEach(([x, y, width, height]) => s.append(el('rect', { x, y, width, height, rx: 5, fill: 'none', stroke: GOLD, 'stroke-width': 4 }))));
/** Kästchen der Indikatoren rechts am Rahmen gelb umranden (i = Nummern der angehängten Kästchen). */
export const indGelb = (b: Bild, x: number, y: number, z: GtZeile, inds: Ind[], ...i: number[]): Bild => kasten(b, ...i.map((k): [number, number, number, number] => [x + indikatorBreite([z]) + inds.slice(0, k).reduce((a, d) => a + indBreite(d), 0) - 3, y - 5, indBreite(inds[k]) + 6, 40]));

/** Tabelle mit gelben (g) und grauen (w = weg) Zellen. Schlüssel «zeile,spalte». */
export const tab = (zeilen: string[][], breiten: number[], g: string[] = [], weg: string[] = [], unten = ''): Bild => bild(zeilen.length * 38 + (unten ? 60 : 30), 'Messwerte', (s) => {
  const x0 = (640 - breiten.reduce((a, b) => a + b, 0)) / 2;
  zeilen.forEach((z, r) => { let x = x0; z.forEach((t, c) => {
    const k = `${r},${c}`, kopf = !r || !c;
    s.append(el('rect', { x, y: 12 + r * 38, width: breiten[c], height: 38, fill: g.includes(k) ? '#ffe98a' : kopf ? '#eef2f7' : '#fff', stroke: C.INK, 'stroke-width': 1.2 }));
    zahl(s, x + breiten[c] / 2, 38 + r * 38, t, { fill: weg.includes(k) ? '#a3abb5' : kopf ? C.INK : C.L, 'font-size': 18, 'font-weight': g.includes(k) || kopf ? 600 : 400 }); x += breiten[c];
  }); });
  if (unten) txt(s, 320, zeilen.length * 38 + 42, unten, { 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 600 });
});

// ---------- Quader (Eckpunkte wie quader3d in bilder.ts) ----------
type P = [number, number];
const V: P = [300, 380], L: P = [135, 285], R: P = [430, 305], H: P = [265, 210], HO = 105;
const mix = (a: P, b: P, t = 0.5): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const hoch = ([x, y]: P, t = 1): P => [x, y - HO * t];
/** Kontur, die eine Ebene parallel zu A, B oder C aus dem Quader schneidet. Sichtbar voll, verdeckt gestrichelt. */
export const kontur = (b: Bild, e: 'A' | 'B' | 'C', farbe: string = C.R): Bild => dazu(b, (s) => {
  const vor = Array.from(s.children).find((x) => x.tagName === 'circle' && x.getAttribute('r') === '11.5')!;
  const l = (a: P, c: P, voll: boolean) => { linie(s, ...a, ...c, 5, { stroke: farbe, 'stroke-linecap': 'round', 'stroke-opacity': voll ? 0.95 : 0.55, ...(voll ? {} : { 'stroke-dasharray': '4 9' }) }); vor.before(s.lastElementChild!); };
  if (e === 'B') { const q = [V, R, H, L].map((p) => hoch(p, 0.6)); l(q[0], q[1], true); l(q[3], q[0], true); l(q[1], q[2], false); l(q[2], q[3], false); return; }
  const [a, c] = e === 'A' ? [mix(L, H, 0.3), mix(V, R, 0.3)] : [mix(H, R, 0.72), mix(L, V, 0.72)]; // a = verdeckte, c = sichtbare Seite
  l(hoch(a), hoch(c), true); l(hoch(c), c, true); l(hoch(a), a, false); l(a, c, false);
});

// ---------- Zone an der Rundung ----------
export const rundung = (R0: number, a: string, i: string, t: string, zeig: 'halb' | 'aussen' | 'innen'): Bild => bild(300, 'Zone an der Rundung', (s) => {
  const cx = 150, cy = 270, r = 170, d = 26, bg = (q: number) => `M${cx},${cy - q} A${q} ${q} 0 0 1 ${cx + q},${cy}`;
  s.append(el('path', { d: bg(r), fill: 'none', stroke: '#fbd5bd', 'stroke-width': 2 * d }));
  for (const [q, w] of [[r + d, zeig === 'aussen' ? 5 : 1.8], [r - d, zeig === 'innen' ? 5 : 1.8]]) s.append(el('path', { d: bg(q), fill: 'none', stroke: C.V, 'stroke-width': w }));
  s.append(el('path', { d: bg(r), fill: 'none', stroke: C.INK, 'stroke-width': 2.6 }));
  punkt(s, cx, cy, C.INK, 5);
  const strahl = (w: number, q: number, text: string, x: number, y: number, f: string) => { linie(s, cx, cy, cx + q * Math.cos(w), cy - q * Math.sin(w), 1.6, { stroke: C.L, 'marker-end': ref(s, 'L') }); wo(s, x, y, text, f); };
  strahl(1.2, r, `R = ${R0}`, 182, 206, C.INK);
  if (zeig === 'halb') { wo(s, 370, 180, `aussen ${t}`); wo(s, 370, 212, `innen ${t}`); } else if (zeig === 'aussen') strahl(0.55, r + d, `R_max = ${a}`, 370, 170, C.V); else strahl(0.55, r - d, `R_min = ${i}`, 370, 170, C.V);
});

// ---------- Zapfen von oben ----------
/** Draufsicht auf den Flansch: Ebenen der Zone parallel oder rechtwinklig zur Vorderseite B. */
export const draufsicht = (lage: 'keine' | 'par' | 'senk' | 'beide', t: string, t2 = ''): Bild => bild(300, 'Zapfen von oben', (s) => {
  kante(s, 'M190,20 H410 V240 H190 Z'); s.append(el('circle', { cx: 300, cy: 130, r: 62, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
  gruen(s, 194, 240, 406, 240); wo(s, 300, 268, 'B = Vorderseite', C.M, 'middle');
  if (lage === 'par' || lage === 'beide') { const q = 12; for (const y of [130 - q, 130 + q]) linie(s, 150, y, 450, y, 3, { stroke: C.V }); linie(s, 460, 92, 460, 130 - q, 1.6, { 'marker-end': ref(s, 'D') }); linie(s, 460, 168, 460, 130 + q, 1.6, { 'marker-end': ref(s, 'D') }); wo(s, 474, 128, t); wo(s, 474, 150, 'vorn–hinten', C.GRAU); }
  if (lage === 'senk' || lage === 'beide') { const q = 20, tt = lage === 'beide' ? t2 : t; for (const x of [300 - q, 300 + q]) linie(s, x, 50, x, 210, 3, { stroke: C.V }); linie(s, 246, 40, 300 - q, 40, 1.6, { 'marker-end': ref(s, 'D') }); linie(s, 354, 40, 300 + q, 40, 1.6, { 'marker-end': ref(s, 'D') }); wo(s, 424, 46, `${tt} links–rechts`); }
  punkt(s, 300, 130, C.R, 6);
});
export { band };
export type { S };
