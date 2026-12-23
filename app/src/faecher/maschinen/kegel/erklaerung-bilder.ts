// Bausteine und eigene Bilder für die Bild-Erklärungen «Kegel» (Durchmesseränderung, Winkel, Grad/Minuten/Sekunden, Keilwirkung,
// Werkzeugkegel, Lehren). Prinzipbilder, nicht massstäblich. Farben wie in bilder.ts: Längen und Winkel blau, Kräfte magenta.
import { C, el, kraft, line, massH, massV, mittellinie, ref } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import { bild, ring, strich, wort, type S } from '../../zeichnung/bemassung/erklaerung-bilder';

export { bild, ring, strich, type S };
type A = Record<string, string | number>;
const STAHL = C.STAHL, RAND = C.STAHLRAND, GOLD = '#f0b400', HELL = '#fff3bf', ROT = '#d32f2f';
export const R1 = { resultat: true };
/** Feld gelb umranden, ohne Füllung. */
export const feld = (b: Bild, ...r: [number, number, number, number][]): Bild =>
  dazu(b, (s) => r.forEach(([x, y, width, height]) => s.append(el('rect', { x, y, width, height, rx: 6, fill: 'none', stroke: GOLD, 'stroke-width': 5 }))));
const poly = (s: S, p: number[][], o: A = {}) => s.append(el('polygon', { points: p.map((q) => q.map((v) => +v.toFixed(1)).join(',')).join(' '), fill: STAHL, stroke: RAND, 'stroke-width': 1.8, ...o }));
const mitte = (s: S, x: number, y: number, t: string, o: A = {}) => wort(s, x, y, t, { 'text-anchor': 'middle', 'font-size': 20, fill: C.INK, ...o });
const gelb = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { stroke: GOLD, 'stroke-width': 6 });
const hilf = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
const bogen = (s: S, cx: number, cy: number, r: number, a0: number, a1: number, o: A = {}) => {
  const p = (a: number) => `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1)},${(cy + r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  s.append(el('path', { d: `M${p(a0)} A${r},${r} 0 0 ${a1 > a0 ? 1 : 0} ${p(a1)}`, fill: 'none', stroke: C.L, 'stroke-width': 2.4, ...o }));
};
const haken = (s: S, x: number, y: number, gut: boolean) => s.append(el('path', { d: gut ? `M${x - 10},${y} L${x - 3},${y + 8} L${x + 12},${y - 10}` : `M${x - 9},${y - 9} L${x + 9},${y + 9} M${x + 9},${y - 9} L${x - 9},${y + 9}`, fill: 'none', stroke: gut ? C.M : ROT, 'stroke-width': 4.5, 'stroke-linecap': 'round' }));
/** Haken oder Kreuz an einer Stelle im Bild. */
export const urteil = (b: Bild, x: number, y: number, gut: boolean): Bild => dazu(b, (s) => haken(s, x, y, gut));

// ================= Durchmesseränderung =================
/** Im Aufgabenbild «Kegel» (aussen): Was zum Zylinder ⌀D fehlt, am dünnen Ende gelb. */
export const fehlt = (b: Bild): Bild => dazu(b, (s) => {
  for (const v of [-1, 1]) { hilf(s, 150, 165 + v * 85, 370, 165 + v * 85); gelb(s, 370, 165 + v * 85, 370, 165 + v * 40); }
});
/** Im Aufgabenbild «Hülse» (innen): Was die Bohrung am grossen Ende weiter ist, gelb. */
export const weiter = (b: Bild): Bild => dazu(b, (s) => {
  for (const v of [-1, 1]) { hilf(s, 170, 160 + v * 40, 400, 160 + v * 40); gelb(s, 400, 160 + v * 40, 400, 160 + v * 82); }
});
/** Länge L im Aufgabenbild gelb (aussen). */
export const laenge = (b: Bild): Bild => dazu(b, (s) => gelb(s, 150, 286, 370, 286));
/** Kegelstück: auf der Länge L wird jede Seite um s dünner. */
export const stueck = (o: { L: string; s: string; D?: string; d?: string; titel?: string }): Bild => bild(296, o.titel ?? 'Kegelstück: Änderung auf jeder Seite', (s) => {
  const y = 130, x0 = 150, x1 = 440, R = 92, r = 58;
  poly(s, [[x0, y - R], [x1, y - r], [x1, y + r], [x0, y + R]]); mittellinie(s, x0 - 14, y, x1 + 14, y);
  for (const v of [-1, 1]) { hilf(s, x0, y + v * R, x1 + 8, y + v * R); gelb(s, x1, y + v * R, x1, y + v * r); mitte(s, x1 + 14, y + v * 76 + 7, o.s, { 'text-anchor': 'start', fill: C.L }); }
  massH(s, x0, x1, y + R + 40, o.L, y + R, y + r);
  if (o.D) massV(s, y - R, y + R, x0 - 46, o.D, x0);
  if (o.d) mitte(s, x1 - 12, y - 14, o.d, { fill: C.L, 'text-anchor': 'end' });
});
/** Kegel in gleich lange Stücke geteilt. unten = Länge, oben = Änderung pro Stück. */
export const teile = (n: number, unten: string, oben: string, an?: number): Bild => bild(276, 'Kegel in gleiche Stücke geteilt', (s) => {
  const y = 128, x0 = 60, x1 = 580, R = 76, r = 32, w = (x1 - x0) / n, ry = (x: number) => R - ((R - r) * (x - x0)) / (x1 - x0);
  poly(s, [[x0, y - R], [x1, y - r], [x1, y + r], [x0, y + R]]);
  for (let i = 0; i < n; i++) {
    const a = x0 + i * w, b = a + w;
    if (an !== undefined && i < an) poly(s, [[a, y - ry(a)], [b, y - ry(b)], [b, y + ry(b)], [a, y + ry(a)]], { fill: HELL });
    if (i) hilf(s, a, y - ry(a), a, y + ry(a));
    mitte(s, a + w / 2, y + 7 - 18, oben, { fill: C.L, 'font-weight': 600 });
    massH(s, a, b, y + R + 34, '', y + ry(a), y + ry(b)); mitte(s, a + w / 2, y + R + 60, unten, { fill: C.L });
  }
  mittellinie(s, x0 - 14, y, x1 + 14, y);
});
/** Kegel mit echtem Winkel nebeneinander: [x von 1 : x, Beschriftung]. */
export const vergleich = (reihe: [number, string][], an?: number): Bild => bild(226, 'Kegel mit echtem Winkel im Vergleich', (s) => {
  const w = 620 / reihe.length, R = 66;
  reihe.forEach(([x, t], i) => {
    const L = Math.min(170, w - 60, (R - 14) * 2 * x), cx = 10 + w * i + w / 2, x0 = cx - L / 2, x1 = cx + L / 2, y = 90, r = R - L / (2 * x);
    if (i === an) s.append(el('rect', { x: cx - w / 2 + 5, y: 8, width: w - 10, height: 208, rx: 8, fill: '#fffbe9', stroke: GOLD, 'stroke-width': 4 }));
    poly(s, [[x0, y - R], [x1, y - r], [x1, y + r], [x0, y + R]]); mittellinie(s, x0 - 12, y, x1 + 12, y);
    hilf(s, x0, y - R, x1, y - R); mitte(s, cx, 196, t, { 'font-weight': 600 });
  });
});

// ================= Winkel =================
/** Kegel mit Spitze. ganz = Winkel α, halb = α/2 oben, beide = zweimal α/2. */
export const winkel = (o: { teil: 'ganz' | 'halb' | 'beide'; ganz?: string; halb?: string }): Bild => bild(252, 'Winkel an der Kegelspitze', (s) => {
  const y = 122, x0 = 60, sx = 590, R = 104, xk = 330, k = R / (sx - x0), g = (Math.atan(k) * 180) / Math.PI, rk = k * (sx - xk);
  const keil = (v: number, fill: string) => s.append(el('path', { d: `M${sx},${y} L${sx - 210},${y} A210,210 0 0 ${v < 0 ? 1 : 0} ${(sx - 210 * Math.cos((g * Math.PI) / 180)).toFixed(1)},${(y + v * 210 * Math.sin((g * Math.PI) / 180)).toFixed(1)} Z`, fill, stroke: 'none' }));
  poly(s, [[x0, y - R], [xk, y - rk], [xk, y + rk], [x0, y + R]]);
  if (o.teil !== 'halb') keil(1, o.teil === 'ganz' ? '#ffe58a' : '#d6e6f7');
  keil(-1, '#ffe58a');
  hilf(s, xk, y - rk, sx, y); hilf(s, xk, y + rk, sx, y); mittellinie(s, x0 - 16, y, sx + 16, y);
  bogen(s, sx, y, 210, o.teil === 'halb' ? 180 : 180 - g, 180 + g);
  const h = o.halb ?? 'α/2';
  if (o.teil === 'ganz') mitte(s, 470, y + 74, o.ganz ?? 'α', { fill: C.L, 'font-weight': 700 });
  else { mitte(s, 470, y - 46, h, { fill: C.L, 'font-weight': 700 }); if (o.teil === 'beide') mitte(s, 470, y + 62, h, { fill: C.L, 'font-weight': 700 }); }
  mitte(s, 196, y - 16, 'Achse', { fill: C.GRAU }); mitte(s, 210, 34, 'Mantellinie', { fill: C.GRAU, 'text-anchor': 'start' });
});
/** Rechtwinkliges Dreieck zu tan(α/2) = gegen : an. */
export const tanDreieck = (gegen: string, an: string, halb = 'α/2'): Bild => bild(212, 'Dreieck am Kegel: tan = Gegenkathete durch Ankathete', (s) => {
  const x0 = 70, x1 = 440, y = 154, h = 104, g = (Math.atan(h / (x1 - x0)) * 180) / Math.PI;
  poly(s, [[x0, y], [x1, y], [x1, y - h]], { fill: '#d6e6f7' });
  s.append(el('path', { d: `M${x1 - 18},${y} v-18 h18`, fill: 'none', stroke: C.INK, 'stroke-width': 1.4 }));
  bogen(s, x0, y, 118, -g, 0); mitte(s, x0 + 130, y - 12, halb, { fill: C.L, 'font-weight': 700, 'text-anchor': 'start' });
  mitte(s, x1 + 12, y - h / 2 + 7, gegen, { fill: C.L, 'text-anchor': 'start' }); mitte(s, (x0 + x1) / 2, y + 34, an, { fill: C.L });
});
/** Leisten: oben 1° in 60 Minuten geteilt, unten 1 Minute in 60 Sekunden. teil 2 zeigt beide. */
export const leiste = (o: { g: number; m: number; s: number; teil: 1 | 2 }): Bild => bild(o.teil === 2 ? 236 : 124, 'Grad, Minuten, Sekunden auf der Leiste', (s) => {
  const x0 = 60, w = 520;
  const zeig = (y: number, anteil: number, a: string, b: string, t: string, mitteT: string) => {
    s.append(el('rect', { x: x0, y, width: w, height: 28, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }), el('rect', { x: x0, y, width: +(w * anteil).toFixed(1), height: 28, fill: '#ffe58a', stroke: 'none' }));
    for (let i = 0; i <= 12; i++) line(s, x0 + (w * i) / 12, y + (i % 2 ? 18 : 10), x0 + (w * i) / 12, y + 28, { 'stroke-width': 1.2 });
    line(s, x0 + w * anteil, y - 6, x0 + w * anteil, y + 34, { stroke: C.L, 'stroke-width': 4 });
    mitte(s, x0, y + 56, a); mitte(s, x0 + w, y + 56, b); mitte(s, x0 + w / 2, y + 56, mitteT, { fill: C.GRAU });
    mitte(s, Math.min(560, Math.max(80, x0 + w * anteil)), y - 13, t, { fill: C.L, 'font-weight': 700 });
  };
  zeig(46, (o.m + o.s / 60) / 60, `${o.g}°`, `${o.g + 1}°`, o.teil === 1 ? `${o.m}′ und ein Rest` : `${o.m}′ und Rest`, '1° = 60′');
  if (o.teil === 2) zeig(158, o.s / 60, `${o.m}′`, `${o.m + 1}′`, `${fmt(o.s, 0)}″`, '1′ = 60″');
});

// ================= Kräfte, Weg, Reibung =================
/** Kraftdreiecke für gleiche F_a: steil (links) und flach (rechts). fn = Werte von F_N. */
export const kraftdreieck = (o: { reihe?: ('steil' | 'flach')[]; an?: number; fn?: [string, string]; fa?: string } = {}): Bild => bild(318, 'Kraftdreieck: gleiche Axialkraft, andere Normalkraft', (s) => {
  (o.reihe ?? ['steil', 'flach']).forEach((art, i) => {
    const x = 196 + i * 320, b = -62, h = art === 'steil' ? 118 : 216, y = 268;
    if (o.an === i) s.append(el('rect', { x: i * 320 + 8, y: 6, width: 304, height: 304, rx: 8, fill: 'none', stroke: GOLD, 'stroke-width': 5 }));
    hilf(s, x, y - h, x, y);
    kraft(s, x, y, x + b, y, o.fa ?? 'F_a', x + b - 10, y + 7, { 'font-size': 21, 'text-anchor': 'end' });
    s.append(el('line', { x1: x, y1: y - h, x2: x + b, y2: y - 6, stroke: C.F, 'stroke-width': 4, 'marker-end': ref(s, 'F') }));
    mitte(s, x + b * 0.5 - 18, y - h * 0.52, o.fn?.[i] ?? 'F_N', { fill: C.F, 'font-weight': 700, 'text-anchor': 'end' });
    const g = (Math.atan(b / h) * 180) / Math.PI; bogen(s, x, y - h, 58, 90 - g, 90); mitte(s, x + 12, y - h + 40, 'α/2', { fill: C.L, 'text-anchor': 'start' });
    mitte(s, i * 320 + 34, 40, 'AB'[i], { 'font-weight': 700, 'font-size': 23 }); mitte(s, x - 20, y + 36, art === 'steil' ? 'steil' : 'flach', { fill: C.GRAU });
  });
});
/** Gleicher Schiebeweg s: Die Nabe wird am steilen Kegel stärker gedehnt (h). */
export const schieben = (o: { reihe?: ('steil' | 'flach')[]; s?: string; h?: [string, string]; an?: number } = {}): Bild => bild(250, 'Nabe wird um s weitergeschoben und um h gedehnt', (s) => {
  (o.reihe ?? ['steil', 'flach']).forEach((art, i) => {
    const px = i * 320, x0 = px + 40, x1 = px + 270, k = art === 'steil' ? 0.34 : 0.11, y0 = art === 'steil' ? 84 : 110, fy = (x: number) => y0 + k * (x - x0), xa = px + 100, xb = px + 210;
    if (o.an === i) s.append(el('rect', { x: px + 6, y: 6, width: 308, height: 238, rx: 8, fill: 'none', stroke: GOLD, 'stroke-width': 5 }));
    poly(s, [[x0, fy(x0)], [x1, fy(x1)], [x1, 196], [x0, 196]]);
    line(s, xb, fy(xb), xa, fy(xb), { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') }); mitte(s, (xa + xb) / 2, fy(xb) + 26, o.s ?? 's', { fill: C.V, 'font-weight': 700 });
    gelb(s, xa, fy(xa), xa, fy(xb)); mitte(s, xa - 12, (fy(xa) + fy(xb)) / 2 + (art === 'steil' ? 7 : 20), 'h', { fill: C.L, 'font-weight': 700, 'text-anchor': 'end' });
    mitte(s, px + 34, 38, 'AB'[i], { 'font-weight': 700, 'font-size': 23 });
    mitte(s, px + 166, 38, o.h?.[i] ?? (art === 'steil' ? 'steil: h gross' : 'flach: h klein'), { fill: C.L });
    mitte(s, px + 155, 224, 'Welle', { fill: C.GRAU });
  });
});
/** α/2 und Reibungswinkel ρ von der gleichen Linie aus (dreifach vergrössert). */
export const reibwinkel = (a: number, rho: number, o: { a?: boolean; r?: boolean } = {}): Bild => bild(262, 'Halber Kegelwinkel und Reibungswinkel', (s) => {
  const x0 = 50, y = 236, r = 440, strahl = (w: number, c: string, t: string, an: boolean) => {
    const g = (3 * w * Math.PI) / 180, x = x0 + r * Math.cos(g), yy = y - r * Math.sin(g);
    line(s, x0, y, x, yy, { stroke: c, 'stroke-width': an ? 5 : 3 }); mitte(s, x + 10, yy + 8, t, { fill: c, 'text-anchor': 'start', 'font-weight': 700 });
  };
  line(s, x0, y, 540, y, { 'stroke-width': 1.6 });
  if (o.a !== false) strahl(a, C.L, `α/2 = ${fmt(a, 2)}°`, a < rho);
  if (o.r !== false) strahl(rho, C.F, `ρ = ${fmt(rho, 2)}°`, a >= rho);
  mitte(s, 20, 34, 'Winkel dreifach vergrössert', { fill: C.GRAU, 'text-anchor': 'start' });
});

// ================= Werkzeugkegel, Lehren =================
export type Wkz = 'morse' | 'steil' | 'hsk';
/** Morse-, Steil- und Hohlschaftkegel (nur der Schaft). plan = Planfläche gelb, zug = Zugstange. */
export const wkz = (o: { an?: Wkz; zug?: boolean; plan?: boolean; namen?: boolean } = {}): Bild => bild(262, 'Drei Werkzeugkegel', (s) => {
  const y = 116, H = ref(s, 'hat');
  const x: Record<Wkz, number> = { morse: 8, steil: 220, hsk: 432 };
  if (o.an) s.append(el('rect', { x: x[o.an], y: 6, width: 200, height: 250, rx: 8, fill: 'none', stroke: GOLD, 'stroke-width': 5 }));
  // Morsekegel: flach, links der Austreiblappen
  poly(s, [[22, y - 15], [44, y - 15], [44, y + 15], [22, y + 15]]); poly(s, [[44, y - 26], [170, y - 33], [170, y + 33], [44, y + 26]]); poly(s, [[170, y - 27], [196, y - 27], [196, y + 27], [170, y + 27]]);
  mittellinie(s, 14, y, 204, y);
  // Steilkegel 7 : 24 mit Bund und Anzugsbolzen
  poly(s, [[246, y - 13], [274, y - 13], [274, y + 13], [246, y + 13]]); poly(s, [[274, y - 30], [372, y - 59], [372, y + 59], [274, y + 30]]); poly(s, [[372, y - 72], [396, y - 72], [396, y + 72], [372, y + 72]]);
  mittellinie(s, 230, y, 408, y);
  if (o.zug) line(s, 270, y - 60, 230, y - 60, { stroke: C.F, 'stroke-width': 4, 'marker-end': ref(s, 'F') });
  // Hohlschaftkegel im Schnitt: kurze, hohle Wand, Planfläche am Bund
  poly(s, [[480, y - 40], [560, y - 44], [560, y - 72], [606, y - 72], [606, y + 72], [560, y + 72], [560, y + 44], [480, y + 40], [480, y + 28], [576, y + 28], [576, y - 28], [480, y - 28]], { fill: H });
  line(s, 480, y - 28, 480, y + 28, { stroke: RAND, 'stroke-width': 2 }); mittellinie(s, 466, y, 618, y);
  if (o.plan) for (const v of [-1, 1]) gelb(s, 560, y + v * 44, 560, y + v * 72);
  if (o.namen !== false) { mitte(s, 108, 222, 'Morsekegel'); mitte(s, 320, 222, 'Steilkegel'); mitte(s, 532, 222, 'Hohlschaftkegel', { 'font-size': 19 }); }
  if (o.zug) mitte(s, 320, 248, 'Zugstange zieht', { fill: C.F, 'font-size': 18 });
  if (o.plan) mitte(s, 532, 248, 'Planfläche', { fill: '#8a6d00', 'font-size': 18 });
});
/** Kegellehrdorn geht in den Innenkegel, Kegellehrhülse über den Aussenkegel. */
export const lehren = (o: { an?: 'innen' | 'aussen'; namen?: boolean } = {}): Bild => bild(284, 'Zwei Kegellehren', (s) => {
  const y = 116, H = ref(s, 'hat'), GR = '#d9dde3';
  if (o.an) s.append(el('rect', { x: o.an === 'innen' ? 6 : 326, y: 6, width: 308, height: 270, rx: 8, fill: 'none', stroke: GOLD, 'stroke-width': 5 }));
  for (const v of [-1, 1]) poly(s, [[30, y + v * 90], [150, y + v * 90], [150, y + v * 52], [30, y + v * 36]], { fill: H, stroke: C.INK });
  line(s, 30, y - 36, 30, y + 36, { 'stroke-width': 2 }); line(s, 150, y - 52, 150, y + 52, { 'stroke-width': 2 });
  poly(s, [[110, y - 34], [232, y - 50], [232, y + 50], [110, y + 34]], { fill: GR, stroke: C.INK }); poly(s, [[232, y - 20], [296, y - 20], [296, y + 20], [232, y + 20]], { fill: '#b9c0ca', stroke: C.INK });
  mittellinie(s, 16, y, 306, y);
  poly(s, [[350, y - 56], [540, y - 32], [540, y + 32], [350, y + 56]]);
  for (const v of [-1, 1]) poly(s, [[430, y + v * 76], [590, y + v * 76], [590, y + v * 27], [430, y + v * 47]], { fill: H, stroke: C.INK });
  line(s, 590, y - 27, 590, y + 27, { 'stroke-width': 2 }); mittellinie(s, 338, y, 606, y);
  mitte(s, 160, 240, 'Innenkegel', { fill: C.GRAU }); mitte(s, 480, 240, 'Aussenkegel', { fill: C.GRAU });
  if (o.namen !== false) { mitte(s, 160, 266, 'Kegellehrdorn', { 'font-weight': 600 }); mitte(s, 480, 266, 'Kegellehrhülse', { 'font-weight': 600 }); }
});
/** Kegel in der Lehre (Schnitt). nicht = Seite mit Spalt, null = trägt überall. */
export const spalt = (nicht: 'gross' | 'klein' | null): Bild => bild(262, 'Kegel in der Lehre im Schnitt', (s) => {
  const y = 128, x0 = 150, x1 = 490, H = ref(s, 'hat'), R = 80, r = 44, g = nicht === 'gross' ? 18 : 0, k = nicht === 'klein' ? 18 : 0;
  poly(s, [[x0, y - R + g], [x1, y - r + k], [x1, y + r - k], [x0, y + R - g]]);
  for (const v of [-1, 1]) {
    poly(s, [[x0 + 14, y + v * 112], [x1 + 30, y + v * 112], [x1 + 30, y + v * (r - 4)], [x0 + 14, y + v * (R - 1)]], { fill: H, stroke: C.INK });
    if (nicht) { const a = nicht === 'gross'; poly(s, a ? [[x0 + 14, y + v * 79], [x1, y + v * 43.5], [x0 + 14, y + v * 61.3]] : [[x1, y + v * 43.3], [x0 + 14, y + v * 78.5], [x1, y + v * (r - k)]], { fill: '#ffd84d', stroke: 'none' }); }
  }
  line(s, x1 + 30, y - r + 4, x1 + 30, y + r - 4, { 'stroke-width': 2 }); mittellinie(s, x0 - 16, y, x1 + 46, y);
  if (nicht) mitte(s, nicht === 'gross' ? x0 + 70 : x1 - 60, y - 14, 'Spalt', { fill: '#8a6d00', 'font-weight': 700 });
  mitte(s, 60, y - 40, 'gross', { fill: C.GRAU }); mitte(s, 582, y - 40, 'klein', { fill: C.GRAU });
});
/** Kreidestrich längs (gut) oder ringsum (nicht gut). */
export const strichArt = (): Bild => bild(222, 'Kreidestrich: längs, nicht ringsum', (s) => {
  [40, 360].forEach((x, i) => {
    const y = 100; poly(s, [[x, y - 62], [x + 230, y - 34], [x + 230, y + 34], [x, y + 62]]); mittellinie(s, x - 12, y, x + 242, y);
    line(s, i ? x + 110 : x + 10, i ? y - 48 : y - 42, i ? x + 110 : x + 220, i ? y + 48 : y - 17, { stroke: '#2b2b2b', 'stroke-width': 3 });
    mitte(s, x + 100, 204, i ? 'ringsum' : 'längs, dünn'); haken(s, x + 196, 197, !i);
  });
});
/** Sinnbilder gross: gleichschenklig = Kegel, rechtwinklig = Neigung. */
export const zeichen = (an?: 0 | 1): Bild => bild(176, 'Sinnbild für Kegel und für Neigung', (s) => {
  if (an !== undefined) s.append(el('rect', { x: an * 320 + 10, y: 6, width: 300, height: 164, rx: 8, fill: 'none', stroke: GOLD, 'stroke-width': 5 }));
  [100, 420].forEach((x, i) => {
    line(s, x - 40, 78, x + 160, 78, { 'stroke-width': 1.6 });
    poly(s, i ? [[x, 78], [x + 96, 78], [x, 34]] : [[x, 46], [x + 96, 78], [x, 110]], { fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 });
    mitte(s, x + 60, 150, i ? 'Neigung' : 'Kegel', { 'font-weight': 600 });
  });
});
/** Gewindeprofil mit den drei Grössen, die zum Gewinde gehören. */
export const gewinde = (an?: string): Bild => bild(258, 'Gewinde: Grössen am Gewindeprofil', (s) => {
  const y = 70, z: number[][] = [[112, y + 90]]; for (let i = 0; i < 4; i++) z.push([112 + i * 104 + 52, y], [112 + i * 104 + 104, y + 90]);
  poly(s, [...z, [528, 200], [112, 200]]);
  massH(s, 164, 268, 44, '', y, y); mitte(s, 216, 34, 'P', { fill: C.L }); line(s, 90, y + 45, 550, y + 45, { stroke: C.L, 'stroke-width': an === 'Flankendurchmesser' ? 4 : 1.8, 'stroke-dasharray': '8 5' });
  bogen(s, 372, y, 62, 60, 120, { stroke: an === 'Flankenwinkel' ? GOLD : C.L, 'stroke-width': an === 'Flankenwinkel' ? 6 : 2.4 }); mitte(s, 372, y + 118, 'Flankenwinkel', { fill: C.L });
  if (an === 'Steigung P') gelb(s, 164, 44, 268, 44);
  mitte(s, 320, 238, 'P Steigung, gestrichelt: Flankendurchmesser', { fill: C.GRAU });
});
/** Vorgedrehter Kegel steht um Δl aus dem Lehrring vor. dreieck = Zusammenhang Δd/2 und Δl. */
export const vorstehen = (dl: string, zu: string): Bild => bild(306, 'Vorgedrehter Kegel im Kegel-Lehrring', (s) => {
  const y = 158, H = ref(s, 'hat'), k = 0.12, r = (x: number) => 78 - k * (x - 200);
  poly(s, [[200, y - r(200)], [520, y - r(520)], [520, y + r(520)], [200, y + r(200)]]);
  for (const v of [-1, 1]) {
    poly(s, [[290, y + v * 108], [560, y + v * 108], [560, y + v * r(560)], [290, y + v * r(290)]], { fill: H, stroke: C.INK });
    hilf(s, 200, y + v * r(290), 290, y + v * r(290)); gelb(s, 200, y + v * r(290), 200, y + v * r(200));
  }
  line(s, 560, y - r(560), 560, y + r(560), { 'stroke-width': 2 }); mittellinie(s, 184, y, 576, y);
  massH(s, 200, 290, 34, dl, y - r(200), y - 108); mitte(s, 188, y - 62, zu, { fill: C.L, 'text-anchor': 'end' }); mitte(s, 188, y + 78, zu, { fill: C.L, 'text-anchor': 'end' });
  mitte(s, 425, y + 134, 'Lehrring', { fill: C.GRAU });
});
/** Zeile in der Kegeltabelle (breit = Fassung mit d₁). */
export const zeile = (b: Bild, n: number, breit = false): Bild => feld(b, breit ? [38, 51 + 34 * n, 564, 36] : [108, 51 + 34 * n, 424, 36]);
/** Hälfte A oder B im Bild «Kegelsitz». */
export const haelfte = (b: Bild, i: number): Bild => feld(b, [i * 320 + 5, 5, 310, 330]);
/** Feld A bis D in der Angabentafel. */
export const angabe = (b: Bild, i: number): Bild => feld(b, [(i % 2) * 320 + 6, Math.floor(i / 2) * 190 + 5, 308, 180]);
/** Kegelteil im Bild «Drehteil» gelb. */
export const amDrehteil = (b: Bild): Bild => strich(b, [300, 60, 450, 116], [300, 240, 450, 184], [300, 60, 300, 240], [450, 116, 450, 184]);
