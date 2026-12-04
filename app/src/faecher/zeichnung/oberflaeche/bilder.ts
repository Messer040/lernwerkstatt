// Bilder für «Oberflächenbeschaffenheit» (umgezogen aus zeichnung/ Kap. 11, 03.12.2026). Eigene Zeichnungen.
// Symbol nach ISO 1302 / 21920 vereinfacht: Grundsymbol (offen), mit Querstrich (spanend), mit Kreis (spanlos).
import { C, blatt, el, txt } from '../../../core/draw/svg';
import { massS, massW } from '../bemassung/bilder';

type S = SVGSVGElement;
export type Art = 'frei' | 'spanend' | 'spanlos';
export interface SymOpt { art?: Art; ra?: string; ra2?: string; verf?: string; rille?: string; zugabe?: string; lbl?: string; lang?: boolean; w?: number; dreh?: number; farbe?: string; k?: number; fs?: number }

const K0 = 3.4; // Massstab gegenüber dem Normsymbol in mm (Höhe H1 ≈ 5 mm)
const FS0 = 15;

/** Oberflächensymbol mit Spitze bei (x, y). */
export function symbol(s: S | SVGGElement, x: number, y: number, o: SymOpt = {}) {
  const g = el('g', { transform: o.dreh ? `rotate(${o.dreh} ${x} ${y})` : '' });
  const f = o.farbe ?? C.INK;
  const K = o.k ?? K0, FS = o.fs ?? FS0;
  const P = (pts: number[][]) => g.append(el('polyline', { points: pts.map(([a, b]) => `${x + a * K},${y + b * K}`).join(' '), fill: 'none', stroke: f, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));
  const T = (a: number, b: number, t: string, extra: Record<string, string | number> = {}) => {
    const e = el('text', { x: x + a * K, y: y + b * K, 'font-size': FS, fill: f, ...extra });
    e.textContent = t;
    g.append(e);
  };
  const w = o.w ?? 15;
  P([[-2.89, -5], [0, 0], [6.35, -11]]);
  if (o.lang !== false && (o.ra || o.verf)) P([[6.35, -11], [6.35 + w, -11]]);
  if (o.art === 'spanend') P([[-2.89, -5], [2.89, -5]]);
  if (o.art === 'spanlos') g.append(el('circle', { cx: x, cy: y - 3.2 * K, r: 1.75 * K, fill: 'none', stroke: f, 'stroke-width': 1.6 }));
  if (o.ra) T(7, -6.4, o.ra);
  if (o.ra2) T(7, -2.4, o.ra2);
  if (o.verf) T(7, -12.2, o.verf);
  if (o.rille) T(3.6, -0.2, o.rille);
  if (o.zugabe) T(-4.4, -1.2, o.zugabe, { 'text-anchor': 'end' });
  if (o.lbl) T(0, 6.2, o.lbl, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': FS + 3 });
  s.append(g);
}

/** Drei Grundsymbole 1–3: spanend, spanlos, frei. */
export function grundsymbole() {
  const s = blatt(170, 'Drei Grundsymbole der Oberfläche');
  for (const [x, art, lbl] of [[130, 'spanend', '1'], [320, 'spanlos', '2'], [510, 'frei', '3']] as const) symbol(s, x, 120, { art, lbl, k: 7, fs: 20 });
  return s;
}

/** Rauheitsprofil über 5 Einzelmessstrecken mit Einzelrautiefen Z1–Z5. */
export function profil(z: number[]) {
  const s = blatt(220, 'Rauheitsprofil mit fünf Einzelmessstrecken');
  const x0 = 40, b = 112, y = 100, k = 3.2;
  let d = `M${x0},${y}`;
  z.forEach((zi, i) => {
    for (let j = 0; j < 6; j++) {
      const x = x0 + i * b + j * (b / 6);
      d += ` L${(x + b / 12).toFixed(1)},${(y - zi * k).toFixed(1)} L${(x + b / 6).toFixed(1)},${(y + zi * k).toFixed(1)}`;
    }
  });
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));
  s.append(el('line', { x1: x0, y1: y, x2: x0 + 5 * b, y2: y, stroke: C.GRAU, 'stroke-dasharray': '14 4 3 4' }));
  for (let i = 0; i <= 5; i++) s.append(el('line', { x1: x0 + i * b, y1: 30, x2: x0 + i * b, y2: 170, stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': '5 4' }));
  z.forEach((zi, i) => txt(s, x0 + i * b + b / 2, 198, `Z${i + 1} = ${zi}`, { 'text-anchor': 'middle', 'font-size': 17, fill: C.L, 'font-weight': 600 }));
  txt(s, x0, 24, 'Einzelrautiefen in µm', { 'font-size': 14, fill: C.GRAU });
  return s;
}

/** Tabelle der alten Rauheitsklassen N1–N12. */
export function nKlassen(hervor?: number) {
  const s = blatt(130, 'Rauheitsklassen N1 bis N12 mit Ra in µm');
  const ra = ['0,025', '0,05', '0,1', '0,2', '0,4', '0,8', '1,6', '3,2', '6,3', '12,5', '25', '50'];
  const x0 = 14, w = 51;
  ra.forEach((v, i) => {
    const x = x0 + i * w, on = hervor === i + 1;
    s.append(el('rect', { x, y: 30, width: w, height: 80, fill: on ? '#fff3cd' : i % 2 ? '#f4f6f9' : '#fff', stroke: '#c9ced6' }));
    txt(s, x + w / 2, 60, `N${i + 1}`, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700 });
    txt(s, x + w / 2, 94, v, { 'text-anchor': 'middle', 'font-size': 15, fill: C.L });
  });
  txt(s, x0, 22, 'Ra in µm (alte Rauheitsklassen)', { 'font-size': 14, fill: C.GRAU });
  return s;
}

/** Vollständiges Symbol mit Buchstaben A–D an den Positionen. */
export function symbolLesen() {
  const s = blatt(260, 'Vollständiges Oberflächensymbol');
  const x = 230, y = 200, k = 8;
  symbol(s, x, y, { art: 'spanend', ra: 'Ra 2,5', verf: 'gefräst', rille: '⊥', zugabe: '0,25', w: 20, k, fs: 26 });
  const B = (cx: number, cy: number, t: string, zx: number, zy: number) => {
    s.append(el('line', { x1: cx, y1: cy, x2: zx, y2: zy, stroke: C.L, 'stroke-width': 1.4 }));
    s.append(el('circle', { cx: zx, cy: zy, r: 3, fill: C.L }));
    s.append(el('circle', { cx, cy, r: 16, fill: '#fff', stroke: C.L, 'stroke-width': 1.8 }));
    txt(s, cx, cy + 6, t, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 17, fill: C.L });
  };
  B(90, 120, 'A', x - 4.4 * k - 30, y - 1.2 * k - 8);
  B(330, 245, 'B', x + 3.6 * k + 8, y - 0.2 * k - 4);
  B(560, 230, 'C', x + 7 * k + 70, y - 6.4 * k - 10);
  B(560, 40, 'D', x + 7 * k + 80, y - 12.2 * k - 10);
  return s;
}

/** Sechs Rillenrichtungen. */
export function rillen() {
  const s = blatt(140, 'Sechs Zeichen für die Rillenrichtung');
  ['=', '⊥', 'X', 'M', 'C', 'R'].forEach((r, i) => symbol(s, 50 + i * 104, 110, { art: 'spanend', rille: r, lang: false, k: 6, fs: 22 }));
  return s;
}

/** Vier Symbole A–D mit Ra 3,2 (für Zuordnung). */
export function vierSymbole() {
  const s = blatt(180, 'Vier Oberflächensymbole A bis D');
  const s2 = s;
  const o = { k: 5, fs: 17, w: 11 };
  symbol(s2, 40, 120, { ...o, art: 'spanend', ra: 'Ra 3,2', lbl: 'A' });
  symbol(s2, 200, 120, { ...o, art: 'spanlos', ra: 'Ra 3,2', lbl: 'B' });
  symbol(s2, 360, 120, { ...o, ra: 'Ra 3,2', lbl: 'C' });
  symbol(s2, 520, 120, { ...o, art: 'spanend', ra: 'Ra 3,2', ra2: 'Ra 0,8', lbl: 'D' });
  return s;
}

/** Bolzen mit Gewinde an beiden Enden, Stirnfläche Ra 6,3, Sammelangabe. */
export function bolzen() {
  const s = blatt(270, 'Bolzen mit Oberflächenangaben');
  const y = 130, x1 = 50, x2 = 430, r = 34;
  s.append(el('rect', { x: x1, y: y - r, width: x2 - x1, height: 2 * r, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6 }));
  for (const [a, b] of [[x1, x1 + 90], [x2 - 90, x2]]) {
    s.append(el('line', { x1: a, y1: y - r + 6, x2: b, y2: y - r + 6, stroke: C.INK, 'stroke-width': 1 }));
    s.append(el('line', { x1: a, y1: y + r - 6, x2: b, y2: y + r - 6, stroke: C.INK, 'stroke-width': 1 }));
    txt(s, (a + b) / 2, y - r - 10, 'M12', { 'text-anchor': 'middle', 'font-size': 16 });
  }
  s.append(el('line', { x1: x1 - 25, y1: y, x2: x2 + 25, y2: y, stroke: C.GRAU, 'stroke-dasharray': '18 4 3 4' }));
  // Stirnfläche: Bezugslinie mit Pfeil auf die Fläche, Symbol steht auf der Linie
  const yB = 56;
  s.append(el('line', { x1: x2 + 3, y1: y - 12, x2: x2 + 50, y2: yB, stroke: C.INK, 'stroke-width': 1.2, 'marker-start': `url(#${s.getAttribute('data-mid')}D)` }));
  s.append(el('line', { x1: x2 + 50, y1: yB, x2: x2 + 120, y2: yB, stroke: C.INK, 'stroke-width': 1.2 }));
  symbol(s, x2 + 68, yB, { art: 'spanend', ra: 'Ra 6,3', k: 4.5, fs: 16, w: 13 });
  // Sammelangabe
  txt(s, 50, 236, 'Sammelangabe:', { 'font-size': 16, fill: C.GRAU });
  symbol(s, 330, 255, { art: 'spanend', ra: 'Ra 12,5', k: 4.5, fs: 16, w: 14 });
  txt(s, 430, 233, '(', { 'font-size': 32 });
  symbol(s, 462, 255, { art: 'spanend', ra: 'Ra 6,3', k: 4.5, fs: 16, w: 13 });
  txt(s, 560, 233, ')', { 'font-size': 32 });
  return s;
}

/** Halter mit sieben nummerierten Oberflächenangaben (Fehler finden). */
export function halter() {
  const s = blatt(380, 'Halter mit sieben Oberflächenangaben');
  const so = { k: 4, fs: 16 };
  const k = 3.2, X = (v: number) => 20 + v * k, Y = (v: number) => v * k;
  const poly = (p: number[][]) => s.append(el('polyline', { points: p.map(([a, b]) => `${X(a)},${Y(b)}`).join(' '), fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }));
  poly([[40, 20], [140, 20], [140, 70], [40, 70], [40, 20]]);
  poly([[40, 35], [22, 35], [22, 55], [40, 55]]);
  s.append(el('line', { x1: X(12), y1: Y(45), x2: X(150), y2: Y(45), stroke: C.GRAU, 'stroke-dasharray': '18 4 3 4' }));
  s.append(el('circle', { cx: X(105), cy: Y(45), r: 6 * k, fill: '#fff', stroke: C.INK, 'stroke-width': 2.6 }));
  s.append(el('line', { x1: X(105), y1: Y(36), x2: X(105), y2: Y(54), stroke: C.GRAU, 'stroke-dasharray': '10 3 2 3' }));
  massS(s, Y(35), Y(55), X(10), '⌀20 h6', X(22));
  massW(s, X(40), X(140), Y(84), '100', Y(70));
  massS(s, Y(20), Y(70), X(152), '50', X(140));
  const nr = (x: number, y: number, n: number) => {
    s.append(el('circle', { cx: X(x), cy: Y(y), r: 13, fill: '#fff', stroke: C.L, 'stroke-width': 1.6 }));
    txt(s, X(x), Y(y) + 6, String(n), { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 16, fill: C.L });
  };
  symbol(s, X(30), Y(35), { ...so, art: 'spanend', ra: 'Ra 0,8' }); nr(14, 22, 1);
  symbol(s, X(117), Y(45), { ...so, art: 'spanend', ra: 'Ra 3,2', w: 12 }); nr(129, 57, 2);
  symbol(s, X(105), Y(39), { ...so, art: 'spanend', ra: 'Ra 1,6' }); nr(94, 32, 3);
  symbol(s, X(66), Y(20), { ...so, art: 'spanlos' }); nr(57, 10, 4);
  symbol(s, X(58), Y(70), { ...so, art: 'spanend', ra: 'Ra 3,2', dreh: 180 }); nr(66, 82, 5);
  symbol(s, X(92), Y(70), { ...so, art: 'spanend', ra: 'Ra 3,2' }); nr(82, 62, 6);
  txt(s, X(100), Y(112), 'Sammelangabe: Ra 3,2 ( Ra 0,8 )', { 'font-size': 16 });
  nr(92, 109, 7);
  return s;
}
