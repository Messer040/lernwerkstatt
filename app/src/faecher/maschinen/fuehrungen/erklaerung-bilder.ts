// Bilder und kleine Helfer für die Bild-Erklärung Führungen. Eigene, vereinfachte Zeichnungen.
// Referenz für die Darstellung: die Bilder des Kapitels (bilder.ts, mw-lager/bilder.ts). Gelb = darum geht es im Satz.
import { C, blatt, drehsinn, el, geschw, kraft, line, massH, mittellinie, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import type { ChoiceAsk, Task } from '../../../core/types';
import * as M from '../mw-lager/bilder';
import * as B from './bilder';

type S = SVGSVGElement;
type L4 = [number, number, number, number];
const FS = 20, GELB = '#ffd21f', RAND = '#a87800', OEL = '#f6dc8a';
const HALO = { stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' };
const T = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const kasten = (s: S, x: number, y: number, w: number, h: number, fill: string, o: Record<string, string | number> = {}) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 1.6, ...o }));

/** Frage k der Aufgabe. */
export const frage = (ts: Task[], id: string, p: unknown, k = 0) => ts.find((t) => t.id === id)!.asks(p)[k] as ChoiceAsk;

// ---------- Hervorheben ----------
/** Kanten oder Flächen (Linien) gelb nachziehen. */
export const kante = (b: Bild, ...k: L4[]): Bild => dazu(b, (s) => k.forEach(([a, c, d, e]) => { for (const [w, f] of [[12, RAND], [8, GELB]] as [number, string][]) line(s, a, c, d, e, { stroke: f, 'stroke-width': w, 'stroke-linecap': 'round' }); }));
/** Gelber Ring um eine Stelle. */
export const ring = (b: Bild, ...k: [number, number, number][]): Bild => dazu(b, (s) => k.forEach(([cx, cy, r]) => { for (const [w, f] of [[8, RAND], [5, GELB]] as [number, string][]) s.append(el('circle', { cx, cy, r, fill: 'none', stroke: f, 'stroke-width': w })); }));
/** Gelber Rahmen. */
export const rahmen = (b: Bild, ...r: L4[]): Bild => dazu(b, (s) => r.forEach(([x, y, w, h]) => s.append(el('rect', { x, y, width: w, height: h, rx: 7, fill: GELB, 'fill-opacity': 0.2, stroke: '#e0a800', 'stroke-width': 4 }))));
/** Kraftpfeil dazu. */
export const druck = (b: Bild, ...k: L4[]): Bild => dazu(b, (s) => k.forEach(([a, c, d, e]) => kraft(s, a, c, d, e)));
/** Text dazu. */
export const wort2 = (b: Bild, x: number, y: number, t: string, o: Record<string, string | number> = {}): Bild => dazu(b, (s) => { T(s, x, y, t, { 'font-weight': 700, ...HALO, ...o }); });

// ---------- Die vier Führungen ----------
export const QUER: Bild[] = [() => B.fuehrungQuer('flach'), () => B.fuehrungQuer('prisma'), () => B.fuehrungQuer('schwalbe'), () => M.rollenfuehrung()];
/** Berührflächen, die die Form verraten. */
export const QUER_HELL: Bild[] = [
  kante(QUER[0], [176, 160, 464, 160]),
  kante(QUER[1], [287, 163, 312, 138], [328, 138, 353, 163]),
  kante(QUER[2], [202, 146, 217, 191], [438, 146, 423, 191]),
  ring(QUER[3], [262, 160, 20], [378, 160, 20]),
];
/** Schwalbenschwanz: waagrechte Auflage, schräge Flächen, Leiste. */
export const AUFLAGE: L4[] = [[207, 140, 276, 140], [364, 140, 433, 140]], SCHRAEG: L4[] = [[202, 146, 217, 191], [438, 146, 423, 191]], LEISTE: L4[] = [[446, 146, 429, 192]];

// ---------- Eigene Bilder ----------
/** Schlitten zwischen zwei Leisten, von oben. Mit Spiel steht er schief. */
export const spiel = (viel: boolean): Bild => () => {
  const s = blatt(270, 'Schlitten zwischen zwei Führungsleisten, von oben'), h = viel ? 84 : 112;
  for (const y of [40, 186]) kasten(s, 30, y, 580, 30, ref(s, 'hat'));
  const g = el('g', viel ? { transform: 'rotate(7 300 128)' } : {});
  s.append(g);
  g.append(el('rect', { x: 200, y: 128 - h / 2, width: 200, height: h, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.8 }));
  mittellinie(s, 40, 128, 600, 128);
  if (viel) { line(s, 210, 117, 392, 139, { stroke: '#c0392b', 'stroke-width': 3, 'stroke-dasharray': '9 5' }); }
  geschw(s, 440, 110, 540, 110);
  T(s, 300, 262, viel ? 'viel Spiel: Der Schlitten steht schief' : 'kaum Spiel: Der Schlitten bleibt gerade', { 'text-anchor': 'middle', 'font-weight': 600 });
  return s;
};

/** Schlitten an der Feder. 0 = Feder wird gespannt, 1 = kurz vor dem Losreissen, 2 = gesprungen. */
export const feder = (z: 0 | 1 | 2): Bild => () => {
  const s = blatt(220, 'Schlitten wird an einer Feder gezogen'), xs = z === 2 ? 270 : 90, xe = z === 0 ? 330 : 500, n = 10;
  kasten(s, 30, 130, 580, 18, ref(s, 'hat'));
  if (z === 2) s.append(el('rect', { x: 90, y: 72, width: 130, height: 58, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.6, 'stroke-dasharray': '7 5' }));
  kasten(s, xs, 72, 130, 58, C.STAHL, { stroke: C.STAHLRAND });
  T(s, xs + 65, 108, 'Schlitten', { 'text-anchor': 'middle' });
  let d = `M${xs + 130},100`;
  for (let i = 1; i < n; i++) d += ` L${xs + 130 + (i * (xe - xs - 130)) / n},${i % 2 ? 88 : 112}`;
  s.append(el('path', { d: `${d} L${xe},100`, fill: 'none', stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  geschw(s, xe, 100, xe + 70, 100); T(s, xe + 35, 78, 'Antrieb', { fill: C.V, 'text-anchor': 'middle', 'font-weight': 600 });
  if (z === 2) geschw(s, 120, 50, 280, 50);
  T(s, 320, 196, ['Er haftet. Die Feder wird gespannt.', 'Er haftet noch. Die Feder zieht mit F_H.', 'Losgerissen: Er springt vor, die Feder wird kurz.'][z], { 'text-anchor': 'middle', 'font-weight': 600 });
  return s;
};

export type Kontakt = 'trocken' | 'oel' | 'statisch' | 'rollen';
/** Berührstelle zwischen Schlitten und Bett, stark vergrössert. */
export const kontakt = (a: Kontakt): Bild => () => {
  const s = blatt(286, 'Berührstelle stark vergrössert'), yB = 172, h = a === 'rollen' ? 44 : a === 'trocken' ? 0 : a === 'oel' ? 7 : 24, yS = yB - h - (a === 'rollen' ? 0 : 12), x1 = 60, x2 = 460;
  const zack = (y: number, k: number) => { let d = ''; for (let i = 0; i <= 20; i++) d += ` L${x1 + i * 20},${y + (i % 2 ? k : 0) * (i % 4 === 1 ? 12 : 8)}`; return d; };
  const glatt = a === 'rollen';
  if (h && !glatt) s.append(el('rect', { x: x1, y: yS - 2, width: x2 - x1, height: h + 16, fill: OEL }));
  s.append(el('path', { d: `M${x1},${yB + 58}${glatt ? ` L${x1},${yB} L${x2},${yB}` : zack(yB, -1)} L${x2},${yB + 58} Z`, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 1.6 }));
  s.append(el('path', { d: `M${x1},${yS - 62}${glatt ? ` L${x1},${yS} L${x2},${yS}` : zack(yS, 1).replace(/^/, '')} L${x2},${yS - 62} Z`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
  if (glatt) for (let x = 100; x < x2 - 10; x += 80) { s.append(el('circle', { cx: x, cy: yB - h / 2, r: h / 2, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1.8 })); drehsinn(s, x, yB - h / 2, 11, true, -90, 200); }
  if (a === 'statisch') {
    s.append(el('path', { d: `M260,${yB + 12} L260,264 L540,264`, fill: 'none', stroke: RAND, 'stroke-width': 13 }), el('path', { d: `M260,${yB - 2} L260,264 L540,264`, fill: 'none', stroke: OEL, 'stroke-width': 9 }));
    s.append(el('circle', { cx: 560, cy: 250, r: 24, fill: '#fff', stroke: C.INK, 'stroke-width': 1.8 }), el('path', { d: 'M560,228 L546,250 L574,250 Z', fill: C.INK }));
    T(s, 560, 216, 'Pumpe', { 'text-anchor': 'middle', 'font-weight': 600 });
    for (const x of [140, 380]) kraft(s, x, yS + 34, x, yS - 34);
  }
  T(s, 476, yS - 26, 'Schlitten'); T(s, 476, yB + (a === 'statisch' ? 30 : 40), 'Bett');
  if (!glatt && h) T(s, 476, yB - h / 2 - 1, 'Öl', { fill: '#8a6a00', 'font-weight': 700 });
  return s;
};

const teile = (t: string, n: number) => { const z = ['']; for (const w of t.split(' ')) { if ((z[z.length - 1] + ' ' + w).length > n) z.push(w); else z[z.length - 1] = `${z[z.length - 1]} ${w}`.trim(); } return z; };
/** Aussagen als Liste. zust: ok = Haken, falsch = Kreuz, jetzt = gelb. */
export const aussagen = (a: string[], zust: ('ok' | 'falsch' | 'jetzt' | '')[] = []): Bild => () => {
  const z = a.map((t) => teile(t.replace(/\.$/, ''), 52)), H = z.map((q) => 18 + q.length * 26), s = blatt(16 + H.reduce((x, y) => x + y + 10, 0), 'Aussagen');
  let y = 10;
  z.forEach((q, i) => {
    const k = zust[i] ?? '';
    s.append(el('rect', { x: 10, y, width: 620, height: H[i], rx: 6, fill: k === 'falsch' ? '#fde0e0' : k === 'jetzt' ? '#fff3bf' : '#f5f7fa', stroke: k === 'falsch' ? '#c0392b' : k === 'jetzt' ? '#e0b400' : '#c3c9d1', 'stroke-width': 1.6 }));
    q.forEach((t, j) => T(s, 24, y + 28 + j * 26, t, { 'font-weight': k === 'jetzt' || k === 'falsch' ? 600 : 400 }));
    const m = y + H[i] / 2;
    if (k === 'ok') s.append(el('path', { d: `M592,${m} l8,9 l14,-19`, fill: 'none', stroke: C.M, 'stroke-width': 4 }));
    if (k === 'falsch') s.append(el('path', { d: `M594,${m - 9} l18,18 M612,${m - 9} l-18,18`, fill: 'none', stroke: '#c0392b', 'stroke-width': 4 }));
    y += H[i] + 10;
  });
  return s;
};

/** Trapezgewinde im Halbschnitt, vergrössert: rechte Flanken liegen an (gelb), links ist Spiel. */
export const trapez = (umkehr = false): Bild => () => {
  const s = blatt(260, 'Trapezgewinde im Schnitt, vergrössert'), p = 120, y0 = 176, y1 = 104, sp = 12, v = umkehr ? 0 : sp;
  let d = 'M20,236 L20,176', m = 'M20,44 L20,168';
  for (let i = 0; i < 5; i++) { const x = 40 + i * p; d += ` L${x},${y0} L${x + 18},${y1} L${x + 54},${y1} L${x + 72},${y0}`; }
  d += ' L620,176 L620,236 Z';
  // Muttergewinde: gleiche Lücken plus Spiel, oben 8 px Kopfspiel
  for (let i = 0; i < 5; i++) { const x = 40 + i * p - v, b = 72 + sp; m += ` L${x + 1.5},168 L${x + 19.5},96 L${x + b - 19.5},96 L${x + b - 1.5},168`; }
  m += ' L620,168 L620,44 Z';
  s.append(el('path', { d: m, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 1.6 }), el('path', { d, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.8 }));
  for (let i = 0; i < 5; i++) { const x = 40 + i * p; const q: L4 = umkehr ? [x + 3, 166, x + 17, 110] : [x + 69, 166, x + 55, 110]; for (const [w, f] of [[9, RAND], [6, GELB]] as [number, string][]) line(s, ...q, { stroke: f, 'stroke-width': w, 'stroke-linecap': 'round' }); }
  T(s, 30, 32, 'Mutter', { 'font-weight': 600 }); T(s, 320, 216, 'Spindel', { 'text-anchor': 'middle', 'font-weight': 600 });
  return s;
};

/** Senkrechte Achse mit Last, ohne Antrieb. haelt: Die Mutter bleibt stehen. */
export const senkrecht = (haelt: boolean): Bild => () => {
  const s = blatt(300, 'Senkrechte Spindel mit Last');
  kasten(s, 302, 16, 36, 268, C.STAHL, { stroke: C.STAHLRAND });
  for (let y = 28; y < 280; y += 14) line(s, 302, y + 6, 338, y - 6, { stroke: C.STAHLRAND, 'stroke-width': 1.6 });
  kasten(s, 250, 110, 140, 56, ref(s, 'hat')); T(s, 236, 145, 'Mutter', { 'text-anchor': 'end' });
  kasten(s, 390, 122, 90, 32, C.HOLZ); T(s, 435, 145, 'Last', { 'text-anchor': 'middle' });
  mittellinie(s, 320, 6, 320, 294);
  kraft(s, 435, 158, 435, 236, 'F', 449, 226);
  if (haelt) { line(s, 236, 180, 404, 180, { stroke: C.M, 'stroke-width': 7 }); T(s, 236, 216, 'hält von selbst', { fill: C.M, 'font-weight': 700, 'text-anchor': 'end' }); }
  else { geschw(s, 270, 176, 270, 256); T(s, 250, 226, 'läuft zurück', { fill: C.V, 'font-weight': 700, 'text-anchor': 'end' }); s.append(el('path', { d: 'M284,40 A40,12 0 0 0 356,40', fill: 'none', stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') })); }
  return s;
};

/** Weg der Mutter: Jede Umdrehung bringt eine Steigung P. */
export const hub = (P: number, unten: string): Bild => () => {
  const s = blatt(180, 'Weg der Mutter, Umdrehung für Umdrehung'), w = 108, x0 = 50;
  for (let i = 0; i < 5; i++) {
    kasten(s, x0 + i * w, 66, w, 34, i ? '#cfe0f3' : '#ffe27a', { stroke: i ? C.STAHLRAND : RAND });
    T(s, x0 + (i + 0.5) * w, 90, `${i + 1}. Umdr.`, { 'text-anchor': 'middle' });
  }
  massH(s, x0, x0 + w, 40, '', 66); T(s, x0 + w / 2, 30, `P = ${P} mm`, { 'text-anchor': 'middle', fill: C.L, 'font-weight': 700 });
  geschw(s, x0, 124, x0 + 5 * w, 124);
  T(s, 320, 160, unten, { 'text-anchor': 'middle', 'font-weight': 600 });
  return s;
};

/** Gleitfläche des Schlittens von unten: Schmiernuten verteilen das Öl. */
export const nuten = (mit: boolean): Bild => () => {
  const s = blatt(250, 'Gleitfläche von unten');
  kasten(s, 60, 50, 520, 130, C.STAHL, { stroke: C.STAHLRAND });
  if (mit) {
    const d = 'M100,115 L150,70 L210,160 L270,70 L330,160 L390,70 L450,160 L510,70 L540,115';
    s.append(el('path', { d, fill: 'none', stroke: '#8a6a00', 'stroke-width': 15, 'stroke-linejoin': 'round' }), el('path', { d, fill: 'none', stroke: OEL, 'stroke-width': 11, 'stroke-linejoin': 'round' }));
    s.append(el('circle', { cx: 300, cy: 115, r: 9, fill: '#fff', stroke: C.INK, 'stroke-width': 1.8 }));
    line(s, 300, 106, 300, 34); T(s, 312, 36, 'Hier kommt das Öl hinein');
    T(s, 320, 222, 'Die Nut verteilt es auf die ganze Fläche', { 'text-anchor': 'middle', 'font-weight': 600 });
  } else T(s, 320, 222, 'Glatte Fläche: Wie kommt Öl in die Mitte?', { 'text-anchor': 'middle', 'font-weight': 600 });
  geschw(s, 560, 30, 620, 30);
  return s;
};

/** Balken für eine Eigenschaft im Vergleich (ohne Zahlen). */
export const stark = (titel: string, z: [string, number][], hell?: number): Bild => () => {
  const s = blatt(52 + z.length * 60, titel);
  T(s, 20, 30, titel, { 'font-weight': 700 });
  z.forEach(([n, w], i) => { const y = 46 + i * 60; T(s, 20, y + 18, n); kasten(s, 20, y + 26, w * 580, 20, hell === i ? GELB : '#b9c6d6'); });
  return s;
};
