// Bilder für «Oberflächenbeschaffenheit» (umgezogen aus zeichnung/ Kap. 11, 03.12.2026). Eigene Zeichnungen.
// Symbol nach ISO 1302 (Normen-Auszug S. 87–92): Grundsymbol (offen), mit Querstrich (spanend), mit Kreis (spanlos).
import { C, blatt, el, mittellinie, ref, txt, strichpunkt } from '../../../core/draw/svg';
import { hinweislinie, indikator } from '../../../core/draw/gps';
import { z as gtz } from '../../../core/gps';
import { massS, massW } from '../bemassung/bilder';

type S = SVGSVGElement;
export type Art = 'frei' | 'spanend' | 'spanlos';
export interface SymOpt { art?: Art; ra?: string; ra2?: string; verf?: string; rille?: string; zugabe?: string; lbl?: string; lang?: boolean; w?: number; dreh?: number; farbe?: string; k?: number; fs?: number; rund?: boolean; /** Form nach ISO 21920 (GPS-Guide): kurzer Strich links, Rillenrichtung über dem Strich */ neu?: boolean; /** Schnittebenen-Indikator, z. B. ['//', 'A'] (nur mit neu) */ ebene?: [string, string] }

/** Kenngrösse und Zahlenwert mit zwei Leerzeichen trennen (NA S. 88, Fussnote 1). */
export const abstand = (t: string) => t.replace(/^(R[az]\S*) (?=\d)/, '$1\u00a0\u00a0');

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
  if (o.ra) T(o.rund ? 7.9 : 7, -6.4, abstand(o.ra));
  if (o.ra2) T(7, -2.4, abstand(o.ra2));
  if (o.verf) T(7, -12.2, o.verf);
  if (o.rille && !o.neu) T(3.6, -0.9, o.rille);
  if (o.neu) {
    P([[-2.5, -7.8], [1.7, -7.8]]);
    const xr = 7 + (o.verf ? (o.verf.length * FS * 0.56 + FS * 0.6) / K : 0);
    if (o.rille) T(xr, -12.2, o.rille);
    if (o.ebene) {
      const h = FS * 1.35, x0 = x + xr * K + FS * 1.3, y0 = y - 11 * K - h - 3;
      const R = { fill: '#fff', stroke: f, 'stroke-width': 1.3, 'stroke-linejoin': 'round' } as const;
      g.append(el('path', { d: `M${x0},${y0 + h / 2} l${h * 0.55},${-h / 2} v${h} z`, ...R }));
      o.ebene.forEach((t, i) => {
        const xb = x0 + h * 0.55 + i * h;
        g.append(el('rect', { x: xb, y: y0, width: h, height: h, ...R }));
        const e = el('text', { x: xb + h / 2, y: y0 + h / 2 + FS * 0.36, 'text-anchor': 'middle', 'font-size': FS, fill: f });
        e.textContent = t;
        g.append(e);
      });
    }
  }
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

export interface Angaben { ra: string; ra2: string; verf: string; rille: string; zugabe: string }
/** Vollständiges Symbol mit den Positionen a–e wie im Normen-Auszug (Fig. 88/2). */
export function symbolLesen(a: Angaben = { ra: 'Ra 3,2', ra2: 'Rz 16', verf: 'gefräst', rille: '⊥', zugabe: '0,25' }) {
  const s = blatt(300, 'Vollständiges Oberflächensymbol mit Positionen a bis e');
  const x = 250, y = 220, k = 8;
  symbol(s, x, y, { art: 'spanend', ...a, w: 22, k, fs: 26 });
  const B = (cx: number, cy: number, t: string, zx: number, zy: number) => {
    s.append(el('line', { x1: cx, y1: cy, x2: zx, y2: zy, stroke: C.L, 'stroke-width': 1.4 }));
    s.append(el('circle', { cx: zx, cy: zy, r: 3, fill: C.L }));
    s.append(el('circle', { cx, cy, r: 16, fill: '#fff', stroke: C.L, 'stroke-width': 1.8 }));
    txt(s, cx, cy + 6, t, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 18, fill: C.L });
  };
  B(560, 150, 'a', 400, 160);
  B(560, 215, 'b', 388, 194);
  B(560, 70, 'c', Math.max(406, 310 + a.verf.length * 13.9), 108); // rechts vom Wort, auch bei langen Verfahren
  B(330, 276, 'd', 290, 224);
  B(80, 120, 'e', 156, 194);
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
  const s = blatt(266, 'Einzelmessstrecke Lr nach dem Ra-Wert');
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
  txt(s, x0, 254, 'Regelfall: 5 Einzelmessstrecken hintereinander', { 'font-size': 16, fill: C.GRAU });
  return s;
}

/** L-förmiges Profil mit Ringsum-Symbol (gleiche Oberfläche rund um die Kontur). */
export function ringsum() {
  const s = blatt(300, 'Symbol für Oberflächen rund um die Kontur');
  const P = [[80, 250], [400, 250], [400, 180], [230, 180], [230, 80], [80, 80]];
  s.append(el('polygon', { points: P.map((p) => p.join(',')).join(' '), fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }));
  // Hinweislinie mit Pfeil auf die obere Fläche, Symbol auf der waagrechten Linie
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
  // Unterseite: Hinweislinie mit Masspfeil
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
  // Stirnfläche: Hinweislinie mit Pfeil auf die Fläche, Symbol steht auf der Linie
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
  s.append(el('line', { x1: X(12), y1: Y(45), x2: X(143.5), y2: Y(45), stroke: C.GRAU, 'stroke-dasharray': strichpunkt(X(143.5) - X(12)) }));
  s.append(el('circle', { cx: X(105), cy: Y(45), r: 6 * k, fill: '#fff', stroke: C.INK, 'stroke-width': 2.6 }));
  s.append(el('line', { x1: X(105), y1: Y(36), x2: X(105), y2: Y(54), stroke: C.GRAU, 'stroke-dasharray': strichpunkt(Math.abs(Y(54) - Y(36))) }));
  massS(s, Y(35), Y(55), X(10), '⌀20 h6', X(22));
  massW(s, X(40), X(140), Y(96), '100', Y(70));
  massS(s, Y(20), Y(70), X(152), '50', X(140));
  const nr = (x: number, y: number, n: number) => {
    s.append(el('circle', { cx: X(x), cy: Y(y), r: 13, fill: '#fff', stroke: C.L, 'stroke-width': 1.6 }));
    txt(s, X(x), Y(y) + 6, String(n), { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 16, fill: C.L });
  };
  symbol(s, X(13.5), Y(35), { ...so, art: 'spanend', ra: 'Ra 0,8' }); nr(5.5, 28, 1);
  symbol(s, X(62), Y(45), { ...so, art: 'spanend', ra: 'Ra 3,2' }); nr(52, 52, 2);
  symbol(s, X(105), Y(39), { ...so, art: 'spanend', ra: 'Ra 1,6' }); nr(94, 32, 3);
  symbol(s, X(66), Y(20), { ...so, art: 'spanlos' }); nr(57, 10, 4);
  symbol(s, X(72), Y(70), { ...so, art: 'spanend', ra: 'Ra 3,2', dreh: 180 }); nr(82, 80, 5);
  symbol(s, X(92), Y(70), { ...so, art: 'spanend', ra: 'Ra 3,2' }); nr(82, 62, 6);
  txt(s, X(100), Y(112), 'Sammelangabe: Ra 3,2 ( Ra 0,8 )', { 'font-size': 16 });
  nr(92, 109, 7);
  return s;
}

// ---- Paket G1 (22.12.2026): ISO 1302 vertieft, alt und neu. Referenzen: NA S. 87–93, TB S. 99–102, Guide K0980–K1005 ----

const DICK = 2.6, FUELL = '#eef2f7';
const flaeche = (s: S, p: number[][], fill: string = FUELL) =>
  s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': DICK, 'stroke-linejoin': 'round' }));
const kante = (s: S, x1: number, y1: number, x2: number, y2: number, w = DICK, farbe: string = C.INK) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: farbe, 'stroke-width': w }));
const nummer = (s: S, x: number, y: number, n: number | string) => {
  s.append(el('circle', { cx: x, cy: y, r: 13, fill: '#fff', stroke: C.L, 'stroke-width': 1.6 }));
  txt(s, x, y + 6, String(n), { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 17, fill: C.L });
};
/** Länge des waagrechten Strichs (in Symbol-Einheiten), passend zum Text. */
const strich = (t: string, k: number, fs: number) => (abstand(t).length * fs * 0.54) / k + 1.6;
const sym = (s: S, x: number, y: number, ra: string, o: SymOpt = {}) => {
  const k = o.k ?? 4, fs = o.fs ?? 18;
  symbol(s, x, y, { art: 'spanend', k, fs, ra, w: strich(ra, k, fs), ...o });
};
/** Hinweislinie: Pfeil auf (px, py), Knick bei (kx, ky), waagrecht bis bx. Das Symbol steht auf dem waagrechten Teil. */
const hinweis = (s: S, px: number, py: number, kx: number, ky: number, bx: number) => hinweislinie(s, [[bx, ky], [kx, ky], [px, py]]);
/** Runde Klammer um ein oder mehrere Symbole. */
const klammer = (s: S, x: number, y: number, h: number, auf: boolean) =>
  s.append(el('path', { d: `M${x},${y - h} q${auf ? -14 : 14},${h / 2} 0,${h}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
/** Sammelangabe «Ra … (√)»: Grundsymbol ohne Angabe in Klammern. */
const sammel = (s: S, x: number, y: number, ra: string) => {
  sym(s, x, y, ra);
  klammer(s, x + 128, y + 6, 58, true);
  symbol(s, x + 142, y, { k: 4 });
  klammer(s, x + 176, y + 6, 58, false);
};

export type Rillen = 'waagrecht' | 'senkrecht' | 'kreuz';
/** Platte in drei Ansichten (Vorder-, Seitenansicht von links, Draufsicht) mit Bearbeitungsrillen in der Draufsicht. */
export function rillenAnsichten(r: Rillen, zeichen: [string, string] = ['?', '?']) {
  const s = blatt(400, 'Platte in drei Ansichten mit Bearbeitungsrillen');
  const x0 = 50, b = 260, t = 160, y0 = 110, h = 44, xs = 400, yd = 206;
  flaeche(s, [[x0, y0], [x0 + b, y0], [x0 + b, y0 + h], [x0, y0 + h]]);
  flaeche(s, [[xs, y0], [xs + t, y0], [xs + t, y0 + h], [xs, y0 + h]]);
  flaeche(s, [[x0, yd], [x0 + b, yd], [x0 + b, yd + t], [x0, yd + t]], '#fff');
  const L = (x1: number, y1: number, x2: number, y2: number) => kante(s, x1, y1, x2, y2, 1.4, C.V);
  if (r === 'waagrecht') for (let y = yd + 14; y < yd + t - 4; y += 14) L(x0 + 6, y, x0 + b - 6, y);
  if (r === 'senkrecht') for (let x = x0 + 14; x < x0 + b - 4; x += 14) L(x, yd + 6, x, yd + t - 6);
  if (r === 'kreuz') {
    const xa = x0 + 6, xb = x0 + b - 6, ya = yd + 6, yb = yd + t - 6;
    for (let c = xa - (yb - ya) + 10; c < xb; c += 22) {
      const u = Math.max(0, xa - c), v = Math.min(yb - ya, xb - c);
      if (v - u < 6) continue;
      L(c + u, ya + u, c + v, ya + v);
      L(c + u, yb - u, c + v, yb - v);
    }
  }
  symbol(s, x0 + 110, y0, { art: 'spanend', rille: zeichen[0], lang: false, k: 6, fs: 26 });
  symbol(s, xs + 60, y0, { art: 'spanend', rille: zeichen[1], lang: false, k: 6, fs: 26 });
  nummer(s, x0 + 62, y0 - 34, 1);
  nummer(s, xs + 12, y0 - 34, 2);
  const o = { 'font-size': 17, fill: C.GRAU };
  txt(s, x0, y0 + h + 22, 'Vorderansicht', o);
  txt(s, xs, y0 + h + 22, 'Seitenansicht von links', o);
  txt(s, x0, yd + t + 24, 'Draufsicht', o);
  txt(s, x0 + b + 24, yd + 84, 'orange: Rillen', { 'font-size': 17, fill: C.V });
  return s;
}

/** Bolzen mit drei Absätzen, zwei Einzelangaben und Sammelangabe. loes: Flächen nummeriert. */
export function stufenbolzen(ra: [string, string, string], loes = false) {
  const s = blatt(370, 'Abgesetzter Bolzen mit Sammelangabe');
  const y = 170, X = [90, 200, 340, 450], R = [30, 62, 40];
  const oben: number[][] = [], unten: number[][] = [];
  R.forEach((r, i) => { oben.push([X[i], y - r], [X[i + 1], y - r]); unten.unshift([X[i + 1], y + r], [X[i], y + r]); });
  flaeche(s, [...oben, ...unten]);
  kante(s, X[1], y - 62, X[1], y + 62);
  kante(s, X[2], y - 62, X[2], y + 62);
  mittellinie(s, X[0] - 20, y, X[3] + 20, y);
  sym(s, 385, y - 40, ra[0]);
  hinweis(s, X[3], y + 18, X[3] + 34, y + 84, X[3] + 90);
  sym(s, X[3] + 56, y + 84, ra[1]);
  if (loes) {
    // blau: Flächen mit der Sammelangabe
    const B = (x1: number, y1: number, x2: number, y2: number) => kante(s, x1, y1, x2, y2, 5, C.L);
    B(X[0], y - 30, X[0], y + 30); B(X[0], y - 30, X[1], y - 30); B(X[1], y - 62, X[1], y - 30); B(X[1], y - 62, X[2], y - 62); B(X[2], y - 62, X[2], y - 40);
    nummer(s, X[0] - 24, y - 18, 1); nummer(s, 140, y - 50, 2); nummer(s, X[1] - 20, y - 66, 3); nummer(s, 270, y - 82, 4); nummer(s, X[2] + 20, y - 72, 5);
  } else {
    nummer(s, 270, y - 82, 'A');
  }
  txt(s, 50, 330, 'Beim Schriftfeld:', { 'font-size': 17, fill: C.GRAU });
  sammel(s, 220, 344, ra[2]);
  return s;
}

/** Führungsleiste (Vorderansicht) mit abgekürzten Angaben x, y und z; z ist nicht erklärt. */
export function abgekuerzt(rx: string, ry: string, rs: string) {
  const s = blatt(470, 'Führungsleiste mit abgekürzten Oberflächenangaben');
  const y = 90, h = 110;
  flaeche(s, [[70, y], [230, y], [230, y + 44], [370, y + 44], [370, y], [530, y], [530, y + h], [70, y + h]]);
  const kurz = (x: number, yy: number, t: string) => symbol(s, x, yy, { art: 'spanend', ra: t, k: 4.4, fs: 21, w: 6 });
  kurz(130, y, 'x'); kurz(285, y + 44, 'y'); kurz(430, y, 'x');
  hinweis(s, 300, y + h, 330, y + h + 62, 396);
  kurz(352, y + h + 62, 'z');
  const yl = 356;
  txt(s, 40, 296, 'Erklärung beim Schriftfeld:', { 'font-size': 17, fill: C.GRAU });
  const gl = (x: number, t: string, ra: string) => {
    symbol(s, x, yl, { art: 'spanend', ra: t, k: 4, fs: 19, w: 5 });
    txt(s, x + 58, yl - 10, '=', { 'font-size': 20 });
    sym(s, x + 92, yl, ra);
  };
  gl(60, 'x', rx); gl(330, 'y', ry);
  sammel(s, 60, yl + 86, rs);
  return s;
}

/** Zapfen mit fünf nummerierten Oberflächenangaben (Fehler finden). */
export function zapfenFehler() {
  const s = blatt(400, 'Zapfen mit fünf Oberflächenangaben');
  const y = 190, X = [150, 330, 390, 500], R = [40, 76, 54];
  const oben: number[][] = [], unten: number[][] = [];
  R.forEach((r, i) => { oben.push([X[i], y - r], [X[i + 1], y - r]); unten.unshift([X[i + 1], y + r], [X[i], y + r]); });
  flaeche(s, [...oben, ...unten]);
  kante(s, X[1], y - 76, X[1], y + 76);
  kante(s, X[2], y - 76, X[2], y + 76);
  mittellinie(s, X[0] - 20, y, X[3] + 20, y);
  massS(s, y - 40, y + 40, 100, '⌀25 h6', X[0]);
  sym(s, 192, y - 40, 'Ra 0,8'); nummer(s, 160, y - 62, 1);
  hinweis(s, 290, y + 40, 256, y + 118, 120);
  sym(s, 140, y + 118, 'Ra 0,8'); nummer(s, 106, y + 100, 2);
  txt(s, 332, y - 88, abstand('Ra 6,3'), { 'font-size': 18 }); nummer(s, 412, y - 95, 3);
  symbol(s, 500, y + 26, { art: 'spanend', ra: 'Ra 3,2', k: 3.4, fs: 16, w: 16, dreh: -90 });
  // Mittellinie hinter dem Wert unterbrochen
  for (const [a, w] of Object.entries({ 'paint-order': 'stroke', stroke: FUELL, 'stroke-width': 5, 'stroke-linejoin': 'round' })) s.lastElementChild!.querySelector('text')!.setAttribute(a, String(w));
  nummer(s, 428, y + 28, 4);
  hinweis(s, 445, y + 54, 475, y + 124, 540);
  sym(s, 496, y + 124, 'Ra 1,6'); nummer(s, 616, y + 94, 5);
  txt(s, 150, 384, 'Beim Schriftfeld:', { 'font-size': 17, fill: C.GRAU });
  sammel(s, 330, 392, 'Ra 12,5');
  return s;
}

/** Messprotokoll: 20 oder 25 Ra-Werte in Zeilen zu fünf. markiert: Werte über dem Grenzwert hervorheben. */
export function messwerte(werte: number[], grenz: number, ra: string, markiert = false) {
  const zeilen = werte.length / 5, h = 44;
  const s = blatt(96 + zeilen * h, 'Messprotokoll mit Ra-Werten');
  txt(s, 40, 46, 'Messprotokoll: Ra in µm', { 'font-size': 20, 'font-weight': 600 });
  sym(s, 440, 68, ra);
  werte.forEach((v, i) => {
    const x = 40 + (i % 5) * 112, y = 82 + Math.floor(i / 5) * h, on = markiert && v > grenz + 1e-9;
    s.append(el('rect', { x, y, width: 112, height: h, fill: on ? '#fde2d3' : '#fff', stroke: '#c9ced6' }));
    txt(s, x + 56, y + 29, v.toFixed(1).replace('.', ','), { 'text-anchor': 'middle', 'font-size': 21, 'font-weight': on ? 700 : 400, fill: on ? C.V : C.INK });
  });
  return s;
}

/** Platte mit Bohrung im Schnitt: ein Symbol auf der Masslinie, eines auf dem Toleranzrahmen. */
export function anMassUndRahmen(d: string, raB: string, raO: string, loes = false) {
  const s = blatt(360, 'Platte mit Bohrung: Oberflächensymbol an Masslinie und Toleranzrahmen');
  const x0 = 90, xa = 230, xb = 310, x1 = 550, yo = 160, yu = 240;
  flaeche(s, [[x0, yo], [xa, yo], [xa, yu], [x0, yu]], ref(s, 'hat'));
  flaeche(s, [[xb, yo], [x1, yo], [x1, yu], [xb, yu]], ref(s, 'hat'));
  kante(s, xa, yo, xb, yo); kante(s, xa, yu, xb, yu);
  mittellinie(s, 270, yo - 18, 270, yu + 18);
  // Bohrungsmass unten, Masszahl und Symbol rechts auf der verlängerten Masslinie
  const ym = 312;
  for (const x of [xa, xb]) kante(s, x, yu, x, ym + 6, 1.1);
  kante(s, xa, ym, xb, ym, 1.1);
  s.lastElementChild!.setAttribute('marker-start', ref(s, 'D'));
  s.lastElementChild!.setAttribute('marker-end', ref(s, 'D'));
  kante(s, xb, ym, 520, ym, 1.1);
  txt(s, 322, ym - 7, d, { 'font-size': 20, fill: C.L });
  sym(s, 428, ym, raB);
  // Ebenheit an der Oberseite, Symbol steht auf dem Rahmen
  indikator(s, 400, 76, [gtz('ebenheit', '0,05')]);
  hinweislinie(s, [[400, 91], [370, 91], [370, yo]]);
  sym(s, 424, 76, raO);
  if (loes) {
    kante(s, xa, yo, xa, yu, 6, C.L); kante(s, xb, yo, xb, yu, 6, C.L);
    kante(s, x0, yo, xa, yo, 6, C.V); kante(s, xb, yo, x1, yo, 6, C.V);
    txt(s, 90, 280, 'blau: Bohrung', { 'font-size': 17, fill: C.L });
    txt(s, 90, 146, 'orange: Oberseite', { 'font-size': 17, fill: C.V });
  }
  return s;
}

/** Vier Symbole A–D in beliebiger Reihenfolge. */
export function symbolWahl(o: SymOpt[]) {
  const s = blatt(400, 'Vier Oberflächensymbole A bis D');
  o.forEach((x, i) => symbol(s, 110 + (i % 2) * 310, 142 + Math.floor(i / 2) * 190, { k: 7, fs: 25, w: 17, ...x, lbl: 'ABCD'[i] }));
  return s;
}

/** Übliche Ra-Bereiche nach TB S. 102 («übliche Fertigung»). Eigene Darstellung, Auswahl von sechs Verfahren. */
export const VERFAHREN: { n: string; von: number; bis: number }[] = [
  { n: 'Sandformgiessen', von: 12.5, bis: 50 },
  { n: 'Bohren ins Volle', von: 6.3, bis: 12.5 },
  { n: 'Fräsen', von: 1.6, bis: 12.5 },
  { n: 'Längsdrehen', von: 0.8, bis: 12.5 },
  { n: 'Rund-Längsschleifen', von: 0.2, bis: 0.8 },
  { n: 'Läppen', von: 0.025, bis: 0.2 },
];
export const RA_STUFEN = [0.025, 0.05, 0.1, 0.2, 0.4, 0.8, 1.6, 3.2, 6.3, 12.5, 25, 50];
export function verfahrenRa(marke?: number) {
  const s = blatt(350, 'Übliche Rauheit Ra nach Fertigungsverfahren');
  const x0 = 206, dx = 36.5, y0 = 82, h = 40;
  const X = (ra: number) => x0 + RA_STUFEN.indexOf(ra) * dx;
  txt(s, 14, 26, 'Ra in µm, übliche Fertigung', { 'font-size': 18, 'font-weight': 600 });
  RA_STUFEN.forEach((r, i) => {
    kante(s, x0 + i * dx, y0 - 6, x0 + i * dx, y0 + 6 * h, 1, '#c9ced6');
    txt(s, x0 + i * dx, y0 - (i % 2 ? 32 : 12), String(r).replace('.', ','), { 'text-anchor': 'middle', 'font-size': 17.5 });
  });
  VERFAHREN.forEach((v, i) => {
    const y = y0 + i * h;
    kante(s, 10, y + h, x0 + 11 * dx, y + h, 1, '#c9ced6');
    txt(s, 14, y + 26, v.n, { 'font-size': 17 });
    s.append(el('rect', { x: X(v.von), y: y + 10, width: X(v.bis) - X(v.von), height: 20, fill: C.L, rx: 2 }));
  });
  if (marke) kante(s, X(marke), y0 - 4, X(marke), y0 + 6 * h, 3, C.V);
  return s;
}

export type Umriss = 4 | 6 | 8;
const UMRISS: Record<Umriss, number[][]> = {
  4: [[80, 110], [340, 110], [340, 240], [80, 240]],
  6: [[80, 110], [220, 110], [220, 170], [340, 170], [340, 240], [80, 240]],
  8: [[80, 110], [340, 110], [340, 165], [250, 165], [250, 240], [170, 240], [170, 165], [80, 165]],
};
/** Profil mit Rundum-Symbol nach ISO 1302. loes: neue Angabe nach ISO 21920, jede Fläche einzeln nummeriert. */
export function rundumAltNeu(n: Umriss, ra: string, rs: string, loes = false) {
  const s = blatt(390, loes ? 'Neu: jede Fläche bekommt ihr eigenes Symbol' : 'Rundum-Symbol nach ISO 1302');
  const P = UMRISS[n];
  flaeche(s, P);
  const xs = 460, ho = 110, hu = 240;
  flaeche(s, [[xs, ho], [xs + 70, ho], [xs + 70, hu], [xs, hu]]);
  // L: Die Stufe liegt rechts, von links verdeckt
  if (n === 6) s.append(el('line', { x1: xs, y1: 170, x2: xs + 70, y2: 170, stroke: C.INK, 'stroke-width': 1.2, 'stroke-dasharray': '10 4' }));
  if (n === 8) kante(s, xs, 165, xs + 70, 165);
  const o = { 'font-size': 17, fill: C.GRAU };
  txt(s, 80, 34, loes ? 'neu (ISO 21920)' : 'alt (ISO 1302)', { 'font-size': 18, 'font-weight': 600 });
  txt(s, xs - 20, 34, 'Seitenansicht', o);
  symbol(s, 150, 110, { art: 'spanend', ra, k: 4, fs: 18, w: strich(ra, 4, 18) + 1, rund: !loes, neu: loes });
  if (loes) {
    P.forEach((a, i) => {
      const b = P[(i + 1) % P.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; // nach innen (Umlauf im Uhrzeigersinn)
      const r = i === 0 ? 20 : -20; // oben innen (dort steht das Symbol), sonst aussen
      nummer(s, mx + nx * r, my + ny * r, i + 1);
    });
    txt(s, 80, 292, `${n} Flächen: je ein Symbol ${abstand(ra)}`, { 'font-size': 18, fill: C.L });
  }
  txt(s, 80, 356, 'Beim Schriftfeld:', o);
  sym(s, 250, 370, rs, { neu: loes });
  klammer(s, 378, 376, 58, true);
  symbol(s, 394, 370, { k: 4, neu: loes, art: loes ? 'spanend' : undefined });
  klammer(s, 430, 376, 58, false);
  return s;
}

/** Gleiche Anforderung alt und neu geschrieben, links/rechts vertauschbar. */
export function altNeu(neuLinks: boolean, ra: string) {
  const s = blatt(230, 'Eine Angabe nach alter und eine nach neuer Norm');
  const a = { art: 'spanend', ra, verf: 'geschliffen', rille: '⊥', k: 6.4, fs: 20 } as const;
  const [xa, xn] = neuLinks ? [430, 70] : [90, 350];
  symbol(s, xa, 165, { ...a, w: 19 });
  symbol(s, xn, 165, { ...a, neu: true, ebene: ['//', 'A'], w: 32 });
  nummer(s, neuLinks ? xn : xa, 205, 'I');
  nummer(s, neuLinks ? xa : xn, 205, 'II');
  return s;
}

/** Drei Zeichnungen mit derselben Zahl, aber anderer Norm. */
export function dreiZeichnungen(ra: string) {
  const s = blatt(200, 'Drei Angaben: ISO 1302, ISO 21920 und ISO 21920 mit T16%');
  const T: [string, string, SymOpt][] = [['I', 'ISO 1302', {}], ['II', 'ISO 21920', { neu: true }], ['III', 'ISO 21920', { neu: true }]];
  T.forEach(([n, norm, o], i) => {
    const x = [50, 220, 390][i], t = i === 2 ? `${ra} T16%` : ra;
    symbol(s, x + 20, 110, { art: 'spanend', ra: t, k: 5, fs: 21, w: strich(t, 5, 21), ...o });
    nummer(s, x + 20, 152, n);
    txt(s, x + 42, 158, norm, { 'font-size': 18 });
  });
  return s;
}
