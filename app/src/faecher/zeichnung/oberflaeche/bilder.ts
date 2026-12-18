// Bilder für «Oberflächenbeschaffenheit» (umgezogen aus zeichnung/ Kap. 11, 03.12.2026). Eigene Zeichnungen.
// Symbol nach ISO 1302 / 21920 vereinfacht: Grundsymbol (offen), mit Querstrich (spanend), mit Kreis (spanlos).
import { C, blatt, el, txt, strichpunkt } from '../../../core/draw/svg';
import { massS, massW } from '../bemassung/bilder';

type S = SVGSVGElement;
export type Art = 'frei' | 'spanend' | 'spanlos';
export interface SymOpt { art?: Art; ra?: string; ra2?: string; verf?: string; rille?: string; zugabe?: string; lbl?: string; lang?: boolean; w?: number; dreh?: number; farbe?: string; k?: number; fs?: number; rund?: boolean }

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
  // Ringsum-Kreis: am Knick zwischen langem Schenkel und waagrechter Linie
  if (o.rund) g.append(el('circle', { cx: x + 6.35 * K, cy: y - 11 * K, r: 1.1 * K, fill: '#fff', stroke: f, 'stroke-width': 1.6 }));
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
  s.append(el('line', { x1: x0, y1: y, x2: x0 + 5 * b, y2: y, stroke: C.GRAU, 'stroke-dasharray': strichpunkt(5 * b) }));
  for (let i = 0; i <= 5; i++) s.append(el('line', { x1: x0 + i * b, y1: 30, x2: x0 + i * b, y2: 170, stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': '5 4' }));
  z.forEach((zi, i) => txt(s, x0 + i * b + b / 2, 198, `Z${i + 1} = ${zi}`, { 'text-anchor': 'middle', 'font-size': 17, fill: C.L, 'font-weight': 600 }));
  txt(s, x0, 24, 'Einzelrautiefen in µm', { 'font-size': 18, fill: C.GRAU });
  return s;
}

/** Tabelle der alten Rauheitsklassen N1–N12 (zwei Zeilen, damit die Schrift am Handy gross bleibt). */
export function nKlassen(hervor?: number) {
  const s = blatt(250, 'Rauheitsklassen N1 bis N12 mit Ra in µm');
  const ra = ['0,025', '0,05', '0,1', '0,2', '0,4', '0,8', '1,6', '3,2', '6,3', '12,5', '25', '50'];
  const x0 = 20, w = 100, h = 92;
  ra.forEach((v, i) => {
    const x = x0 + (i % 6) * w, y = 42 + Math.floor(i / 6) * (h + 14), on = hervor === i + 1;
    s.append(el('rect', { x, y, width: w, height: h, fill: on ? '#fff3cd' : i % 2 ? '#f4f6f9' : '#fff', stroke: '#c9ced6' }));
    txt(s, x + w / 2, y + 36, `N${i + 1}`, { 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700 });
    txt(s, x + w / 2, y + 74, v, { 'text-anchor': 'middle', 'font-size': 24, fill: C.L });
  });
  txt(s, x0, 28, 'Ra in µm (alte Rauheitsklassen)', { 'font-size': 22, fill: C.GRAU });
  return s;
}

/** Vollständiges Symbol mit den Positionen a–e wie im Normen-Auszug (Fig. 88/2). */
export function symbolLesen() {
  const s = blatt(300, 'Vollständiges Oberflächensymbol mit Positionen a bis e');
  const x = 250, y = 220, k = 8;
  symbol(s, x, y, { art: 'spanend', ra: 'Ra 3,2', ra2: 'Rz 16', verf: 'gefräst', rille: '⊥', zugabe: '0,25', w: 22, k, fs: 26 });
  const B = (cx: number, cy: number, t: string, zx: number, zy: number) => {
    s.append(el('line', { x1: cx, y1: cy, x2: zx, y2: zy, stroke: C.L, 'stroke-width': 1.4 }));
    s.append(el('circle', { cx: zx, cy: zy, r: 3, fill: C.L }));
    s.append(el('circle', { cx, cy, r: 16, fill: '#fff', stroke: C.L, 'stroke-width': 1.8 }));
    txt(s, cx, cy + 6, t, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 18, fill: C.L });
  };
  B(560, 150, 'a', 400, 160);
  B(560, 215, 'b', 380, 194);
  B(560, 70, 'c', 406, 112);
  B(330, 276, 'd', 290, 224);
  B(80, 120, 'e', 180, 192);
  return s;
}

/** Rz je Einzelmessstrecke: höchste Spitze Zp und tiefstes Tal Zv, ab der Mittellinie. */
export function zpZv(zp: number[], zv: number[]) {
  const s = blatt(290, 'Fünf Einzelmessstrecken mit Zp und Zv');
  const x0 = 40, b = 112, y = 140, k = 7.5;
  let d = `M${x0},${y}`;
  zp.forEach((p, i) => {
    const hoch = [0.35 * p, p, 0.4 * p, 0.3 * p, 0.45 * p, 0.3 * p];
    const tief = [0.3 * zv[i], 0.4 * zv[i], 0.35 * zv[i], zv[i], 0.3 * zv[i], 0.4 * zv[i]];
    for (let j = 0; j < 6; j++) {
      const xa = x0 + i * b + j * (b / 6);
      d += ` L${(xa + b / 12).toFixed(1)},${(y - hoch[j] * k).toFixed(1)} L${(xa + b / 6).toFixed(1)},${(y + tief[j] * k).toFixed(1)}`;
    }
    const xp = x0 + i * b + b / 6 + b / 12, xv = x0 + i * b + 4 * (b / 6) + b / 6;
    s.append(el('line', { x1: xp + 10, y1: y, x2: xp + 10, y2: y - p * k, stroke: C.L, 'stroke-width': 2 }));
    s.append(el('line', { x1: xv - 10, y1: y, x2: xv - 10, y2: y + zv[i] * k, stroke: C.L, 'stroke-width': 2 }));
    txt(s, x0 + i * b + b / 2, 36, `Zp = ${p}`, { 'text-anchor': 'middle', 'font-size': 17, fill: C.L, 'font-weight': 600 });
    txt(s, x0 + i * b + b / 2, 252, `Zv = ${zv[i]}`, { 'text-anchor': 'middle', 'font-size': 17, fill: C.L, 'font-weight': 600 });
    txt(s, x0 + i * b + b / 2, 280, `Lr ${i + 1}`, { 'text-anchor': 'middle', 'font-size': 16, fill: C.GRAU });
  });
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));
  s.append(el('line', { x1: x0, y1: y, x2: x0 + 5 * b, y2: y, stroke: C.GRAU, 'stroke-dasharray': strichpunkt(5 * b) }));
  for (let i = 0; i <= 5; i++) s.append(el('line', { x1: x0 + i * b, y1: 48, x2: x0 + i * b, y2: 232, stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': '5 4' }));
  return s;
}

/** Ra als Rechteck: gleiche Fläche wie die Flächen zwischen Profil und Mittellinie. */
export function raRechteck() {
  const s = blatt(250, 'Mittenrauwert Ra als flächengleiches Rechteck');
  const x0 = 60, x1 = 580, y = 120, n = 10, st = (x1 - x0) / n;
  const amp = [30, 22, 36, 18, 28, 34, 20, 26, 32, 24];
  let d = `M${x0},${y}`;
  amp.forEach((a, i) => { d += ` L${x0 + i * st + st / 4},${y - a} L${x0 + i * st + (3 * st) / 4},${y + a * 0.9} L${x0 + (i + 1) * st},${y}`; });
  s.append(el('path', { d: d + ` L${x0},${y} Z`, fill: '#dbe7f5', stroke: 'none' }));
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));
  s.append(el('line', { x1: x0 - 20, y1: y, x2: x1 + 20, y2: y, stroke: C.GRAU, 'stroke-dasharray': strichpunkt(x1 - x0 + 40) }));
  txt(s, x1 + 20, y - 44, 'Mittellinie', { 'text-anchor': 'end', 'font-size': 18, fill: C.GRAU });
  // Rechteck Ra × Lr unten
  const yr = 190, ra = 16;
  s.append(el('rect', { x: x0, y: yr - ra, width: x1 - x0, height: ra, fill: '#dbe7f5', stroke: C.L, 'stroke-width': 1.6 }));
  massS(s, yr - ra, yr, x0 - 22, 'Ra', x0);
  massW(s, x0, x1, 232, 'Lr', yr);
  txt(s, x0 + 10, 30, 'Fläche oben + unten = Fläche des Rechtecks', { 'font-size': 17, fill: C.INK });
  return s;
}

/** Tabelle: Grenzwellenlänge λc = Einzelmessstrecke Lr nach Ra-Bereich (Auszug). */
export function cutoff() {
  const s = blatt(250, 'Einzelmessstrecke Lr nach dem Ra-Wert');
  const Z = [['Ra in µm', 'λc = Lr in mm'], ['über 0,02 bis 0,1', '0,25'], ['über 0,1 bis 2', '0,8'], ['über 2 bis 10', '2,5'], ['über 10 bis 80', '8']];
  const x0 = 70, w1 = 300, w2 = 200, h = 42;
  Z.forEach((r, i) => {
    const yy = 20 + i * h;
    s.append(el('rect', { x: x0, y: yy, width: w1, height: h, fill: i === 0 ? '#eef2f7' : '#fff', stroke: '#c9ced6' }));
    s.append(el('rect', { x: x0 + w1, y: yy, width: w2, height: h, fill: i === 0 ? '#eef2f7' : '#fff', stroke: '#c9ced6' }));
    const o = { 'font-size': 18, 'font-weight': i === 0 ? 700 : 400 };
    txt(s, x0 + 14, yy + 28, r[0], o);
    txt(s, x0 + w1 + w2 / 2, yy + 28, r[1], { ...o, 'text-anchor': 'middle', fill: i === 0 ? C.INK : C.L });
  });
  txt(s, x0, 242, 'Regelfall: 5 Einzelmessstrecken hintereinander', { 'font-size': 16, fill: C.GRAU });
  return s;
}

/** L-förmiges Profil mit Ringsum-Symbol (gleiche Oberfläche rund um die Kontur). */
export function ringsum() {
  const s = blatt(300, 'Symbol für Oberflächen rund um die Kontur');
  const P = [[80, 250], [400, 250], [400, 180], [230, 180], [230, 80], [80, 80]];
  s.append(el('polygon', { points: P.map((p) => p.join(',')).join(' '), fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }));
  // Bezugslinie mit Pfeil auf die obere Fläche, Symbol auf der waagrechten Linie
  const yB = 40;
  s.append(el('line', { x1: 300, y1: 180, x2: 360, y2: yB + 0, stroke: C.INK, 'stroke-width': 1.2, 'marker-start': `url(#${s.getAttribute('data-mid')}D)` }));
  s.append(el('line', { x1: 360, y1: yB, x2: 500, y2: yB, stroke: C.INK, 'stroke-width': 1.2 }));
  symbol(s, 380, yB + 0.01, { art: 'spanend', ra: 'Ra 3,2', rund: true, k: 3.2, fs: 17, w: 20 });
  const nr = (x: number, y: number, n: number) => {
    s.append(el('circle', { cx: x, cy: y, r: 13, fill: '#fff', stroke: C.L, 'stroke-width': 1.6 }));
    txt(s, x, y + 6, String(n), { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 17, fill: C.L });
  };
  nr(240, 272, 1); nr(424, 215, 2); nr(262, 158, 3); nr(254, 120, 4); nr(155, 58, 5); nr(56, 165, 6);
  return s;
}

/** Gussteil mit Bearbeitungszugabe an Ober- und Unterseite. */
export function gussteil(h: number, z: string) {
  const s = blatt(300, 'Gussteil mit Bearbeitungszugabe');
  const x0 = 110, x1 = 390, yo = 90, yu = 210;
  s.append(el('rect', { x: x0, y: yo, width: x1 - x0, height: yu - yo, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6 }));
  massS(s, yo, yu, x1 + 50, String(h), x1);
  // Oberseite: Symbol direkt auf der Fläche
  symbol(s, 200, yo, { art: 'spanend', ra: 'Ra 3,2', zugabe: z, k: 3.6, fs: 18, w: 14 });
  // Unterseite: Bezugslinie mit Masspfeil
  const yB = 262;
  s.append(el('line', { x1: 300, y1: yu, x2: 330, y2: yB, stroke: C.INK, 'stroke-width': 1.2, 'marker-start': `url(#${s.getAttribute('data-mid')}D)` }));
  s.append(el('line', { x1: 330, y1: yB, x2: 470, y2: yB, stroke: C.INK, 'stroke-width': 1.2 }));
  symbol(s, 390, yB, { art: 'spanend', ra: 'Ra 3,2', zugabe: z, k: 3.6, fs: 18, w: 14 });
  txt(s, x0 + 16, 160, 'Guss', { 'font-size': 18, fill: C.GRAU });
  return s;
}

/** Sechs Rillenrichtungen. */
export function rillen() {
  const s = blatt(300, 'Sechs Zeichen für die Rillenrichtung');
  ['=', '⊥', 'X', 'M', 'C', 'R'].forEach((r, i) => symbol(s, 100 + (i % 3) * 210, 125 + Math.floor(i / 3) * 140, { art: 'spanend', rille: r, lang: false, k: 9, fs: 30 }));
  return s;
}

/** Vier Symbole A–D mit Ra 3,2 (für Zuordnung), zwei Reihen. */
export function vierSymbole() {
  const s = blatt(390, 'Vier Oberflächensymbole A bis D');
  const o = { k: 8, fs: 26, w: 11 };
  symbol(s, 110, 140, { ...o, art: 'spanend', ra: 'Ra 3,2', lbl: 'A' });
  symbol(s, 410, 140, { ...o, art: 'spanlos', ra: 'Ra 3,2', lbl: 'B' });
  symbol(s, 110, 320, { ...o, ra: 'Ra 3,2', lbl: 'C' });
  symbol(s, 410, 320, { ...o, art: 'spanend', ra: 'Ra 3,2', ra2: 'Ra 0,8', lbl: 'D' });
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
  s.append(el('line', { x1: x1 - 25, y1: y, x2: x2 + 25, y2: y, stroke: C.GRAU, 'stroke-dasharray': strichpunkt(x2 - x1 + 50) }));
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
  s.append(el('line', { x1: X(12), y1: Y(45), x2: X(150), y2: Y(45), stroke: C.GRAU, 'stroke-dasharray': strichpunkt(X(150) - X(12)) }));
  s.append(el('circle', { cx: X(105), cy: Y(45), r: 6 * k, fill: '#fff', stroke: C.INK, 'stroke-width': 2.6 }));
  s.append(el('line', { x1: X(105), y1: Y(36), x2: X(105), y2: Y(54), stroke: C.GRAU, 'stroke-dasharray': strichpunkt(Math.abs(Y(54) - Y(36))) }));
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
