// Bilder: Zeigermessgerät mit zwei Skalen und Solarmodul-Kennlinien. Eigene Motive.
// Referenz im Bildkatalog: K0687 (Mehrbereichs-Messgerät), K0686 (Kennlinienschar), K0684 (Belastungskennlinie).
import { C, blatt, el, line, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { diagramm } from '../leistung/bilder-ap';

const T = (s: SVGSVGElement, x: number, y: number, t: string, a: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 21, ...a });
const M = { 'text-anchor': 'middle' };

/** Zeigermessgerät: Skala aussen 0–100, innen 0–30. t = Ausschlag 0…1. */
export function zeigergeraet(o: { t: number; bereich: string; klasse: string }) {
  const s = blatt(410, 'Zeigermessgerät mit zwei Skalen und eingestelltem Messbereich');
  s.append(el('rect', { x: 20, y: 10, width: 600, height: 390, rx: 18, fill: '#39424d', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: 36, y: 26, width: 568, height: 292, rx: 8, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  const cx = 320, cy = 350, w = (t: number) => ((-140 + 100 * t) * Math.PI) / 180;
  const P = (r: number, t: number): [number, number] => [cx + r * Math.cos(w(t)), cy + r * Math.sin(w(t))];
  const bogen = (r: number) => { const [a, b] = P(r, 0), [c, d] = P(r, 1); s.append(el('path', { d: `M${a},${b}A${r},${r} 0 0 1 ${c},${d}`, fill: 'none', stroke: C.INK, 'stroke-width': 2 })); };
  bogen(256); bogen(190);
  const strich = (r1: number, r2: number, t: number, d: number) => { const a = P(r1, t), b = P(r2, t); line(s, a[0], a[1], b[0], b[1], { 'stroke-width': d }); };
  for (let i = 0; i <= 50; i++) strich(256, i % 5 === 0 ? 272 : 264, i / 50, i % 5 === 0 ? 2 : 1);
  for (let i = 0; i <= 30; i++) strich(190, i % 5 === 0 ? 174 : 182, i / 30, i % 5 === 0 ? 2 : 1);
  for (let i = 0; i <= 100; i += 20) { const [x, y] = P(290, i / 100); T(s, x, y + 7, String(i), M); }
  // Zeiger bis zur äusseren Skala
  const a = P(48, o.t), b = P(262, o.t);
  line(s, a[0], a[1], b[0], b[1], { stroke: C.F, 'stroke-width': 3 });
  // innere Zahlen über dem Zeiger, mit weissem Rand: Der Zeiger läuft je nach Ausschlag durch eine Zahl
  for (let i = 0; i <= 30; i += 5) { const [x, y] = P(156, i / 30); T(s, x, y + 7, String(i), { ...M, fill: C.L, 'font-weight': 600, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 6 }); }
  T(s, 52, 304, `Kl. ${o.klasse}`, { 'font-weight': 600 });
  s.append(el('rect', { x: 190, y: 334, width: 260, height: 50, rx: 8, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  T(s, 320, 367, `Bereich: ${o.bereich}`, { ...M, 'font-weight': 600 });
  return s;
}

export interface Mpp { S: number; U: number; I: number }
const N = 12;
/** Kennlinie mit dem grössten Produkt U · I genau im Punkt (U, I): I = I_K · (1 − (U : U_0)^n). */
export function solarKurve(k: Mpp): [number, number][] {
  const Ik = (k.I * (N + 1)) / N, U0 = k.U * (N + 1) ** (1 / N);
  return Array.from({ length: 81 }, (_, i): [number, number] => { const u = (U0 * i) / 80; return [u, Math.max(0, Ik * (1 - (u / U0) ** N))]; });
}
/** Kennlinienschar eines Solarmoduls. wahl = Bestrahlungsstärke, deren Punkt mit Loten gezeigt wird. */
export function solar(ks: Mpp[], wahl?: number) {
  return diagramm({
    titel: 'Kennlinien eines Solarmoduls', x: [0, 26, 2, 2], y: [0, 10, 1, 2], xn: 'U in V', yn: 'I in A', h: 460,
    kurven: ks.map((k) => ({ pts: solarKurve(k), farbe: C.V, name: `${fmt(k.S)} W/m²`, nx: 1, ny: (k.I * (N + 1)) / N })),
    punkte: ks.map((k) => ({ x: k.U, y: k.I, n: k.S === ks[0].S ? 'MPP' : undefined, lot: k.S === wahl })),
  });
}
