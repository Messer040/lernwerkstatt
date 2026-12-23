// Bilder für das Paket «Welle für Motor und Achse». Eigene Welle (Gebläsewelle) und eigene Achse (Rollenachse).
// Referenz für Darstellung und Schreibweise: K1109 (Welle für Motor, NA 2022 S. 529), K1099 (Kalanderachse, S. 562),
// Schneckenwelle S. 525 (Freistich als Einzelheit). Nichts 1:1: andere Reihenfolge der Absätze, andere Masse.
import { C, LB, MASS, blatt, el, gross, line, massH, ref, txt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator, kreisBuchstabe } from '../../../core/draw/gps';
import { z } from '../../../core/gps';
import { freistichDetail, freistichPfad, kantenEcke, type FsMasse } from '../../../core/draw/werkstueck';
import { symbol as oSym } from '../oberflaeche/bilder';
import { hervor, marke, mitte, schraffur, verdeckt } from '../zeichnungen-lesen/bilder';

type S = SVGSVGElement;
type P = [number, number];
const B = { 'stroke-width': LB.breit };
const FS = 18;
export const komma = (x: number) => String(+x.toFixed(3)).replace('.', ',');

/** Toleranzrahmen, Wert mittig im Feld (die grössere Schrift passt so ohne die Feldlinie zu berühren). */
function indik(s: S, x: number, y: number, zeilen: Parameters<typeof indikator>[3]) {
  const vorher = new Set(s.children), m = indikator(s, x, y, zeilen), neu = [...s.children].filter((e) => !vorher.has(e));
  const feld = neu.filter((e) => e.tagName === 'rect')[1], wert = neu.find((e) => e.tagName === 'text');
  if (feld && wert) { wert.setAttribute('x', String(Number(feld.getAttribute('x')) + Number(feld.getAttribute('width')) / 2)); wert.setAttribute('text-anchor', 'middle'); }
  return m;
}

// ================================================================= Masse der Gebläsewelle

/** Absätze von links nach rechts (Längen in mm): Gewindezapfen, Kegelsitz, Zylinder ⌀40, Lagersitz A, Bund, Radsitz, Dichtsitz, Lagersitz B. */
export interface W { g: number; k: number; z: number; a: number; b: number; r: number; e: number; l: number; nut: number }
export const WELLEN: W[] = [
  { g: 25, k: 60, z: 15, a: 30, b: 20, r: 70, e: 24, l: 25, nut: 45 },
  { g: 26, k: 50, z: 16, a: 32, b: 18, r: 75, e: 24, l: 26, nut: 45 },
  { g: 28, k: 70, z: 15, a: 30, b: 20, r: 60, e: 24, l: 25, nut: 36 },
];
export const ABSATZ = ['g', 'k', 'z', 'a', 'b', 'r', 'e', 'l'] as const;
export type Absatz = (typeof ABSATZ)[number];
export const NAME: Record<Absatz, string> = {
  g: 'Gewindezapfen', k: 'Kegelsitz', z: 'Zylinder ⌀40', a: 'Lagersitz A', b: 'Bund', r: 'Radsitz', e: 'Dichtsitz', l: 'Lagersitz B',
};
/** Kegel 1 : 10, grosser Durchmesser 40. */
export const KEGEL_D = 40;
export const kegelKlein = (D: number, L: number, x = 10) => +(D - L / x).toFixed(3);
export const halberWinkel = (x = 10) => (Math.atan(1 / (2 * x)) * 180) / Math.PI;
/** Stationen x_0 … x_8 ab der linken Stirnfläche. */
export const stationen = (w: W) => ABSATZ.reduce<number[]>((r, k) => [...r, r[r.length - 1] + w[k]], [0]);
/** Ursprung = linke Planfläche des Bunds (Station 4). Laufende Werte ohne Vorzeichen, wie NA S. 529. */
export const laufend = (w: W) => { const x = stationen(w); return x.map((v) => Math.abs(v - x[4])); };
export const gesamt = (w: W) => stationen(w)[8];
/** Ringnut am Lagersitz B: Lager 18 breit, Ring 40 × 1,75 (TB S. 279: d₂ 37,5, m 1,85). */
export const RING = { d2: 37.5, m: 1.85, aussen: 19.75 };

// ================================================================= Bausteine

/** Durchmesser quer durch die Ansicht. kasten = theoretisch genaues Mass. */
function dm(s: S, x: number, cy: number, r: number, t: string, o: { kasten?: boolean; y?: number; ziel?: string } = {}) {
  line(s, x, cy - r, x, cy + r, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const tx = x - MASS.zahlAbstand, my = o.y ?? cy, b = [...t].length * FS * 0.52 + 8;
  s.append(el('rect', { x: tx - 15, y: my - b / 2, width: 18, height: b, fill: '#fff', ...(o.kasten ? { stroke: C.INK, 'stroke-width': 1.1 } : {}) }));
  txt(s, tx, my, t, { 'text-anchor': 'middle', fill: C.L, 'font-size': FS, transform: `rotate(-90 ${tx} ${my})` });
}

/** Durchmesser neben dem Teil: Hilfslinien ab xa, Masszahl links der Masslinie auf weissem Grund. */
function dmNeben(s: S, x: number, xa: number, cy: number, r: number, t: string) {
  for (const v of [-1, 1]) line(s, xa, cy + v * r, x + (x < xa ? -3 : MASS.ueberstand), cy + v * r);
  dm(s, x, cy, r, t);
}
/** x der Masslinie ⌀40 k6 rechts neben der Welle. */
const XR = 622;

/** Mass mit Abmassen übereinander. */
function abm(s: S, x: number, y: number, t: string, o: string, u: string, farbe: string = C.L) {
  txt(s, x, y, t, { fill: farbe, 'font-size': FS });
  const b = [...t].length * FS * 0.54 + 8;
  txt(s, x + b, y - 13, o, { fill: farbe, 'font-size': 17 });
  txt(s, x + b, y + 3, u, { fill: farbe, 'font-size': 17 });
  return x + b;
}

/** Freihand-Bruchlinie (schmal). */
const frei = (s: S, d: string, fill = 'none') => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': LB.schmal, 'stroke-linejoin': 'round' }));

interface Lage { X: (mm: number) => number; cy: number; u: number; w: W; x: number[] }

/** Teilschnitt am rechten Wellenende: Zentrierung 60° (⌀18 auf ⌀13) mit Gewinde M12. x8 = Stirnfläche. Gewindeauslauf e₁ = 8,3 (TB S. 90), darum Kernloch 9 tiefer. */
export const ZEN = { D: 18, d: 13, cyl: 8, gew: 20, kern: 29, kd: 10.2 };
export const kegelTiefe = (D: number, d: number) => (D - d) / 2 / Math.tan(Math.PI / 6);
function teilschnitt(s: S, x8: number, cy: number, u: number) {
  const X = (mm: number) => x8 - mm * u, r = (d: number) => (d / 2) * u, c = kegelTiefe(ZEN.D, ZEN.d);
  const hat = schraffur(s, 'ts', 45, u > 4 ? 9 : 5), f = 13 * u, k = ZEN.cyl + (ZEN.d - ZEN.kd) / 2;
  frei(s, `M${x8},${cy - f} C${X(8)},${cy - f * 1.05} ${X(18)},${cy - f * 0.85} ${X(26.5)},${cy - f * 0.8} S${X(35)},${cy - f * 0.4} ${X(34.5)},${cy} S${X(32.5)},${cy + f * 0.75} ${X(25)},${cy + f * 0.78} S${X(8)},${cy + f * 1.02} ${x8},${cy + f} Z`, hat);
  const spitze = r(ZEN.kd) / Math.tan((59 * Math.PI) / 180);
  const oben: P[] = [[x8, r(ZEN.D)], [X(c), r(ZEN.d)], [X(ZEN.cyl), r(ZEN.d)], [X(k), r(ZEN.kd)], [X(ZEN.kern), r(ZEN.kd)]];
  s.append(el('path', { d: `M${oben.map(([a, b]) => `${a},${cy - b}`).join(' L')} L${X(ZEN.kern) - spitze},${cy} L${[...oben].reverse().map(([a, b]) => `${a},${cy + b}`).join(' L')} Z`, fill: '#fff', stroke: C.INK, ...B, 'stroke-linejoin': 'round' }));
  for (const [t, d] of [[c, ZEN.d], [ZEN.cyl, ZEN.d], [k, ZEN.kd], [ZEN.kern, ZEN.kd]]) line(s, X(t), cy - r(d), X(t), cy + r(d), B);
  for (const v of [-1, 1]) {
    line(s, X(ZEN.cyl + (ZEN.d - 12) / 2), cy + v * r(12), X(ZEN.gew), cy + v * r(12));
    line(s, X(ZEN.gew), cy + v * r(ZEN.kd), X(ZEN.gew), cy + v * r(12), B);
  }
  line(s, x8, cy - f, x8, cy + f, B);
  return { X, r, c };
}

/** Zeichnet die ganze Welle (Ansicht). u = Bildeinheiten pro mm. */
function welle(s: S, w: W, X0: number, cy: number, u: number, o: { schnitt?: boolean; mitte?: boolean } = {}): Lage {
  const x = stationen(w), X = (mm: number) => X0 + mm * u, d1 = kegelKlein(KEGEL_D, w.k) / 2;
  const g2 = x[7] + RING.aussen, g1 = g2 - RING.m, ge = w.g - 6;
  const pr: P[] = [
    [0, 10.5], [1.5, 12], [ge, 12], [ge + 1.5, 10.5], [x[1], 10.5], [x[1], d1], [x[2], 20], [x[3], 20], [x[3], 22.5], [x[4], 22.5], [x[4], 30], [x[5], 30],
    [x[5], 25], [x[6], 25], [x[6], 24], [x[7], 24], [x[7], 20], [g1, 20], [g1, RING.d2 / 2], [g2, RING.d2 / 2], [g2, 20], [x[8] - 1, 20], [x[8], 19],
  ];
  const pts = [...pr.map(([a, r]) => [X(a), cy - r * u]), ...[...pr].reverse().map(([a, r]) => [X(a), cy + r * u])];
  s.append(el('polygon', { points: pts.map((p) => p.map((v) => +v.toFixed(2)).join(',')).join(' '), fill: '#fff', stroke: C.INK, ...B, 'stroke-linejoin': 'round' }));
  const kante = (a: number, r: number) => line(s, X(a), cy - r * u, X(a), cy + r * u, B);
  // Absätze, Fasen, Gewindeende, Freistiche (Auslauf), Ringnut, flacher Einstich Y
  for (const [a, r] of [[1.5, 12], [ge, 12], [ge + 1.5, 10.5], [x[1], d1], [x[2], 20], [x[3], 22.5], [x[4] - 2.5, 22.5], [x[4], 30], [x[5], 30], [x[6], 25], [x[7], 24], [x[7] + 2.5, 20], [g1, 20], [g2, 20], [x[8] - 1, 20]] as P[]) kante(a, r);
  const y = x[6] - 4.5;
  kante(y - 1.5, 25); kante(y + 1.5, 25);
  // Gewinde M24×2: Kernlinie schmal
  for (const v of [-1, 1]) line(s, X(0.3), cy + v * 10.77 * u, X(ge), cy + v * 10.77 * u);
  // Passfedernuten oben: Nutrand gesenkt (Nut in der Wölbung), Nutgrund verdeckt
  const nut = (n1: number, n2: number, R: (a: number) => number, t: number, b: number, sag: number) => {
    line(s, X(n1) + 1, cy - R(n1) * u, X(n2) - 1, cy - R(n2) * u, { stroke: '#fff', 'stroke-width': 4 });
    const Y = (a: number, q: number) => (cy - (R(a) - q) * u).toFixed(2), q = b / 2;
    s.append(el('path', { d: `M${X(n1)},${Y(n1, 0)} Q${X(n1 + q * 0.4)},${Y(n1 + q * 0.4, sag)} ${X(n1 + q)},${Y(n1 + q, sag)} L${X(n2 - q)},${Y(n2 - q, sag)} Q${X(n2 - q * 0.4)},${Y(n2 - q * 0.4, sag)} ${X(n2)},${Y(n2, 0)}`, fill: 'none', stroke: C.INK, ...B }));
    verdeckt(s, X(n1), +Y(n1, 0), X(n1), +Y(n1, t)); verdeckt(s, X(n1), +Y(n1, t), X(n2), +Y(n2, t)); verdeckt(s, X(n2), +Y(n2, t), X(n2), +Y(n2, 0));
  };
  nut(x[5] + 14, x[5] + 14 + w.nut, () => 25, 5.5, 14, 1);
  const kr = (a: number) => d1 + (a - x[1]) / 20, kn = kegelNut(w.k);
  nut(x[1] + 5, x[1] + 5 + kn, kr, 5, 10, 0.7);
  if (o.schnitt !== false) teilschnitt(s, X(x[8]), cy, u);
  if (o.mitte !== false) mitte(s, X0 - 9, cy, X(x[8]) + 10, cy);
  mitte(s, X(y), cy - 25 * u - 7, X(y), cy + 25 * u + 7);
  return { X, cy, u, w, x };
}
/** Länge der Nut im Kegel. */
export const kegelNut = (L: number) => (L >= 70 ? 56 : L >= 60 ? 45 : 36);

/** Unterkante der Welle an jeder Station (Radius in mm). */
const RAND = (w: W) => [10.5, kegelKlein(KEGEL_D, w.k) / 2, 20, 22.5, 30, 30, 25, 24, 19];

/** Laufende (steigende) Bemassung mit Ursprungskreis bei Station 4. zahl = null: keine Zahl. */
function lauf(s: S, L: Lage, y: number, o: { zahl?: (i: number) => string | null; stationen?: number[]; kreis?: boolean } = {}) {
  const v = laufend(L.w), R = RAND(L.w), xo = L.X(L.x[4]), nr = o.stationen ?? [0, 1, 2, 3, 4, 5, 6, 7, 8];
  nr.forEach((i) => line(s, L.X(L.x[i]), L.cy + R[i] * L.u + 2, L.X(L.x[i]), y + MASS.ueberstand));
  for (const i of nr) if (i !== 4) {
    const n = i < 4 ? nr.filter((j) => j > i && j <= 4)[0] : nr.filter((j) => j < i && j >= 4).pop()!;
    line(s, n === 4 ? xo : L.X(L.x[n]), y, L.X(L.x[i]), y, { 'marker-end': ref(s, 'D') });
  }
  if (o.kreis !== false) s.append(el('circle', { cx: xo, cy: y, r: 0.4 * MASS.pfeilL, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
  for (const i of nr) if (i !== 4) {
    const t = o.zahl ? o.zahl(i) : komma(v[i]);
    if (t !== null) laufZahl(s, L.X(L.x[i]), y, t, i === 2);
  }
}
/** Zahl der laufenden Bemassung: in der Verlängerung der Masshilfslinie, von rechts lesbar. */
export function laufZahl(s: S, x: number, y: number, t: string, kasten = false) {
  const b = [...t].length * FS * 0.58;
  if (kasten && t) s.append(el('rect', { x: x - 9, y: y + 9, width: 18, height: b + 8, fill: '#fff', stroke: C.INK, 'stroke-width': 1.1 }));
  txt(s, x + 6, y + 13, t, { 'text-anchor': 'end', fill: C.L, 'font-size': FS, transform: `rotate(-90 ${x + 6} ${y + 13})` });
}

/** Durchmesser an allen Absätzen der Welle. kl = Toleranzklasse am Dichtsitz. */
function durchmesser(s: S, L: Lage, o: { dicht?: string } = {}) {
  const { X, x, cy, u } = L;
  // Zahl ist höher als das Gewinde: Abstand zur Masslinie etwas grösser
  { const xg = X(0) - 16; for (const v of [-1, 1]) line(s, X(0), cy + v * 12 * u, xg - 3, cy + v * 12 * u); line(s, xg, cy - 12 * u, xg, cy + 12 * u, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); txt(s, xg - 9, cy, 'M24×2', { 'text-anchor': 'middle', fill: C.L, 'font-size': FS, transform: `rotate(-90 ${xg - 9} ${cy})` }); }
  dm(s, X(x[3]) - 8, cy, 20 * u, '⌀40', { kasten: true });
  dm(s, X(x[3]) + 34, cy, 22.5 * u, '⌀45 m6');
  dm(s, X(x[4]) + 27, cy, 30 * u, '⌀60');
  dm(s, X(x[5]) + 22, cy, 25 * u, '⌀50 s6');
  dm(s, X(x[6]) + 21, cy, 24 * u, o.dicht ?? '⌀48 h7');
  dmNeben(s, XR, X(x[8]), cy, 20 * u, '⌀40 k6');
}

const U = 2, X0 = 46;
export const uebersichtX = (w: W, i: number) => X0 + stationen(w)[i] * U;
export const LAUF_Y = 262;

// ================================================================= Bilder der Welle

export type Wo = Absatz;
/** Übersicht: Ansicht mit Durchmessern und laufender Bemassung. */
export function uebersicht(w: W, o: { zahl?: (i: number) => string | null; lang?: boolean; dm?: boolean; marken?: Absatz[]; rahmen?: Absatz[]; dicht?: string; laufend?: boolean; gesamt?: string } = {}): S {
  const mitL = o.laufend !== false, cy = 130, s = blatt(mitL ? 360 : 250, 'Gebläsewelle, Ansicht');
  const L = welle(s, w, X0, cy, U);
  if (o.dm !== false) durchmesser(s, L, { dicht: o.dicht });
  if (mitL) {
    lauf(s, L, LAUF_Y, { zahl: o.zahl });
    const xa = L.X(0), xe = L.X(L.x[8]), y = 344;
    line(s, xa, 322, xa, y + 6); line(s, xe, 322, xe, y + 6);
    line(s, xa, y, xe, y, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, (xa + xe) / 2, y - 6, o.gesamt ?? `(${gesamt(w)})`, { 'text-anchor': 'middle', fill: C.L, 'font-size': FS });
  }
    (o.marken ?? []).forEach((k, i) => {
    const n = ABSATZ.indexOf(k), mx = (L.X(L.x[n]) + L.X(L.x[n + 1])) / 2, q = { g: 12, k: 18, z: 20, a: 22.5, b: 30, r: 25, e: 24, l: 20 }[k] * U;
    const zx = mx - (k === 'a' ? 16 : k === 'b' ? 8 : 0);
    marke(s, zx, 24, String(i + 1), { zu: [zx, cy - q + (k === 'r' || k === 'k' ? 24 : 8)] });
  });
  (o.rahmen ?? []).forEach((k) => { const i = ABSATZ.indexOf(k); hervor(s, L.X(L.x[i]) - 3, cy - 68, w[k] * U + 6, 136); });
  return gross(s, 17.6);
}

/** Lage der Stationen im Bild der Tipp-Aufgabe. */
export const laufOrt = (w: W, i: number): P => [uebersichtX(w, i), LAUF_Y];

export type Gps = { koax?: 'frage' | 'ganz' | 'ohneD' | null; gesamtlauf?: boolean; rahmen?: 'koax' | 'gesamtlauf' | 'ab' | null; dicht?: string; achse?: boolean };
/** Welle mit Bezügen A und B, Koaxialität am Radsitz und Gesamtlauf an Bund und Dichtsitz. */
export function gpsBild(w: W, o: Gps = {}): S {
  const cy = 170, s = blatt(340, 'Gebläsewelle mit Bezügen und Toleranzen');
  const L = welle(s, w, X0, cy, U), { X, x } = L;
  if (o.achse) line(s, X0 - 9, cy, X(x[8]) + 10, cy, { stroke: C.V, 'stroke-width': 3 });
  durchmesser(s, L, { dicht: o.dicht });
  bezug(s, X(x[3]) + 34, cy + 45, 'A', 'down', 12);
  bezug(s, XR, cy + 40, 'B', 'down', 12);
  const xr = X(x[5]) + 22;
  if (o.koax) {
    const kx = xr + 34, ky = 26;
    if (o.koax === 'frage') {
      s.append(el('rect', { x: kx, y: ky, width: 120, height: 30, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
      txt(s, kx + 60, ky + 21, '?', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: C.L });
    } else indik(s, kx, ky, [z('koaxialitaet', '0,03', ['A-B'], { zone: o.koax === 'ohneD' ? '' : '⌀' })]);
    hinweislinie(s, [[kx, ky + 15], [xr, ky + 15], [xr, cy - 50]]);
    if (o.rahmen === 'koax') hervor(s, kx - 6, ky - 6, 132, 42);
  }
  if (o.gesamtlauf) {
    const y = 278, a = X(x[4]) + 12, b = X(x[6]) + 38, m = indik(s, (a + b) / 2 - 66, y, [z('gesamtlauf', '0,05', ['A-B'])]);
    hinweislinie(s, [[m.x, m.ym], [a, m.ym], [a, cy + 60]]);
    hinweislinie(s, [[m.x + m.w, m.ym], [b, m.ym], [b, cy + 48]]);
    if (o.rahmen === 'gesamtlauf') hervor(s, m.x - 6, y - 6, m.w + 12, 42);
  }
  if (o.rahmen === 'ab') { hervor(s, X(x[3]) + 15, cy + 63, 38, 36); hervor(s, XR - 19, cy + 58, 36, 36); }
  return gross(s, 17.6);
}

/** Das ganze Blatt als Skizze ohne Schrift. Nummern 1 … 5 an den Bereichen. */
export type Bereich = 'ansicht' | 'nuten' | 'einzel' | 'angaben' | 'feld';
export function blattBild(w: W, marken: Bereich[], hebeN?: number): S {
  const s = blatt(440, 'Zeichnungsblatt der Gebläsewelle, Übersicht ohne Schrift');
  s.append(el('rect', { x: 10, y: 10, width: 620, height: 420, fill: '#fff', stroke: C.INK, ...B }));
  const L = welle(s, w, 90, 175, 1.5);
  lauf(s, L, 250, { zahl: () => null });
  // Nuten, einzeln herausgezeichnet
  const nut = (x: number, y: number, l: number, h: number, a = 0) => {
    s.append(el('rect', { x, y, width: l, height: h, rx: h / 2, fill: '#fff', stroke: C.INK, ...B, transform: `rotate(${a} ${x + l / 2} ${y + h / 2})` }));
    const g = el('g', { transform: `rotate(${a} ${x + l / 2} ${y + h / 2})` }); s.append(g);
    mitte(s, x - 8, y + h / 2, x + l + 8, y + h / 2); if (a) g.append(s.lastChild!);
  };
  nut(L.X(L.x[1] + 5), 52, kegelNut(w.k) * 1.5, 15, -2.86);
  nut(L.X(L.x[5] + 14), 50, w.nut * 1.5, 21);
  // Einzelheiten
  detailX(s, 128, 330, 14, { klein: true }); detailY(s, 215, 330, 14, { klein: true }); detailZ(s, 305, 330, 7, { klein: true });
  // Allgemeine Angaben
  oSym(s, 440, 318, { art: 'spanend', ra: ' ', w: 12 }); oSym(s, 510, 318, {});
  kantenEcke(s, 560, 300, 'aussen', 12); kantenEcke(s, 590, 316, 'innen', 12);
  // Schriftfeld
  s.append(el('rect', { x: 400, y: 345, width: 230, height: 85, fill: '#fff', stroke: C.INK, ...B }));
  for (const y of [362, 379, 400]) line(s, 400, y, 630, y);
  for (const x of [470, 540]) line(s, x, 345, x, 400);
  line(s, 450, 400, 450, 430); line(s, 560, 400, 560, 430);
  const ORT: Record<Bereich, [number, number, number, number, number, number, number, number]> = {
    ansicht: [44, 122, 93, 162, 76, 122, 440, 150], nuten: [44, 60, L.X(L.x[1] + 5) + 4, 60, 124, 38, 300, 44],
    einzel: [44, 330, 82, 345, 72, 288, 272, 86], angaben: [398, 296, 426, 300, 420, 274, 196, 52], feld: [370, 390, 410, 390, 398, 342, 232, 90],
  };
  marken.forEach((m, i) => { const o = ORT[m]; if (hebeN === i) hervor(s, o[4], o[5], o[6], o[7]); marke(s, o[0], o[1], String(i + 1), { zu: [o[2], o[3]] }); });
  return s;
}

// ================================================================= Einzelheiten X, Y, Z

export const FS_X: FsMasse = { r: 1.2, t1: 0.2, f: 2.5 };
interface DetO { klein?: boolean; mass?: boolean; breite?: string; R?: number; t?: number }
/** X: Freistich, Bund rechts bei x, Zylinderfläche bei y. */
function detailX(s: S, x: number, y: number, k: number, o: DetO = {}) {
  const H = o.klein ? 26 : 62, xl = x - (o.klein ? 52 : 125), T = o.klein ? 28 : 62, xr = x + (o.klein ? 16 : 40);
  const g = el('g', { transform: `translate(${2 * x} 0) scale(-1 1)` });
  g.append(el('path', { d: freistichPfad('E', x, y, k, FS_X, H, 2 * x - xl), fill: 'none', stroke: C.INK, ...B }));
  s.append(g);
  line(s, x - FS_X.f * k, y, x - FS_X.f * k, y + T - 5, B); line(s, x, y - (FS_X.r - FS_X.t1) * k - 1, x, y + T - 1, B);
  frei(s, `M${xl},${y} q-5,${T / 2} 8,${T - 8} q${(x - xl) / 3},12 ${(x - xl) / 1.6},3 T${xr},${y + T - 6} q9,${-T / 2} -2,${-T * 0.7} T${x},${y - H}`);
  if (o.mass) {
    line(s, x - 62, y - 34, x - 0.4 * k, y - 0.16 * k, { 'marker-end': ref(s, 'D') }); line(s, x - 62, y - 34, x - 112, y - 34);
    txt(s, x - 110, y - 39, 'R1,2', { fill: C.L, 'font-size': FS });
  }
}
/** Y: flacher Einstich, Mitte x. */
function detailY(s: S, x: number, y: number, k: number, o: DetO = {}) {
  const R = o.R ?? 5, t = o.t ?? 0.25, b = (einstichBreite(R, t) / 2) * k, q = o.klein ? 34 : 88, T = o.klein ? 28 : 62;
  s.append(el('path', { d: `M${x - q},${y} L${x - b},${y} A${R * k},${R * k} 0 0 0 ${x + b},${y} L${x + q},${y}`, fill: 'none', stroke: C.INK, ...B }));
  line(s, x - b, y, x - b, y + T - 2, B); line(s, x + b, y, x + b, y + T - 2, B);
  frei(s, `M${x - q},${y} q-5,${T / 2} 8,${T - 6} q${q / 2},10 ${q - 8},2 T${x + q - 4},${y + T - 8} q8,${-T / 2} 4,${-T + 8}`);
  mitte(s, x, y - (o.klein ? 16 : 26), x, y + T + 14);
  if (o.mass) {
    line(s, x + 52, y - 48, x + b * 0.45, y + t * k * 0.75, { 'marker-end': ref(s, 'D') }); line(s, x + 52, y - 48, x + 84, y - 48);
    txt(s, x + 54, y - 53, `R${komma(R)}`, { fill: C.L, 'font-size': FS });
    // Einstichtiefe links, Pfeile von aussen
    const xt = x - q + 14;
    line(s, x - 4, y + t * k, xt - 6, y + t * k); line(s, xt, y - 26, xt, y, { 'marker-end': ref(s, 'D') }); line(s, xt, y + t * k + 26, xt, y + t * k, { 'marker-end': ref(s, 'D') });
    txt(s, xt - 6, y - 30, komma(t), { fill: C.L, 'font-size': FS });
    massH(s, x - b, x + b, y + T + 34, o.breite ?? '(?)', y + T, y + T);
  }
}
/** Breite eines Einstichs mit Radius R und Tiefe t (Kreisabschnitt). */
export const einstichBreite = (R: number, t: number) => 2 * Math.sqrt(R * R - (R - t) ** 2);
/** Z: Ringnut, äussere Nutwand rechts. x = Mitte. */
function detailZ(s: S, x: number, y: number, k: number, o: DetO = {}) {
  const m = RING.m * k, t = ((40 - RING.d2) / 2) * k, n = 5.25 * k, xl = x - (o.klein ? 34 : 88), a = x - m - 10 * (o.klein ? 0.4 : 1), b = a + m, e = b + n, T = o.klein ? 28 : 62;
  s.append(el('path', { d: `M${xl},${y} L${a},${y} L${a},${y + t} L${b},${y + t} L${b},${y} L${e - k},${y} L${e},${y + k} L${e},${y + T * 0.7}`, fill: 'none', stroke: C.INK, ...B }));
  line(s, a, y + t, a, y + T - 3, B); line(s, b, y + t, b, y + T - 2, B); line(s, e - k, y, e - k, y + T - 8, B);
  frei(s, `M${xl},${y} q-5,${T / 2} 8,${T - 6} q${(e - xl) / 4},10 ${(e - xl) / 2},2 T${e},${y + T * 0.7}`);
  if (o.mass) { massH(s, a, b, y - 34, '1,85 H13', y, y, { aussen: true }); }
}

export type Det = 'X' | 'Y' | 'Z';
/** Welle mit den Kreisen X, Y, Z und darunter drei Einzelheiten als Bild 1 bis 3 in der Reihenfolge `reihe`. */
export function einzelheiten(w: W, reihe: Det[], o: { R: number; t: number; breite?: string; namen?: boolean; hebe?: Det }): S {
  const s = blatt(400, 'Gebläsewelle und drei Einzelheiten'), cy = 96;
  const L = welle(s, w, X0, cy, U), { X, x } = L;
  const kreis = (mx: number, r: number, t: Det, dx = 0) => {
    s.append(el('circle', { cx: mx, cy: cy - r * U, r: 11, fill: 'none', stroke: o.hebe === t ? '#e8890c' : C.INK, 'stroke-width': o.hebe === t ? 3 : LB.schmal }));
    txt(s, mx + dx, cy - r * U - 17, t, { 'font-size': 21, 'font-weight': 600, 'text-anchor': 'middle' });
  };
  kreis(X(x[4]) - 3, 22.5, 'X', -14); kreis(X(x[6] - 4.5), 25, 'Y', -8); kreis(X(x[7]) + 3, 20, 'X', 6); kreis(X(x[7] + RING.aussen) - 2, 20, 'Z', 6);
  reihe.forEach((d, i) => {
    const mx = 108 + i * 212, y = 262;
    txt(s, mx - 88, 196, o.namen ? `Bild ${i + 1} = ${d}` : `Bild ${i + 1}`, { 'font-size': 20, 'font-weight': 700 });
    if (!o.namen) txt(s, mx - 20, 196, d === 'Z' ? '(5:1)' : '(10:1)', { 'font-size': FS });
    if (d === 'X') detailX(s, mx + 44, y, 30, { mass: true });
    if (d === 'Y') detailY(s, mx, y, 30, { mass: true, R: o.R, t: o.t, breite: o.breite });
    if (d === 'Z') detailZ(s, mx, y, 15, { mass: true });
    if (o.hebe === d) hervor(s, mx - 98, 174, 200, 216);
  });
  return gross(s, 17.6);
}

// ================================================================= Kegelsitz

/** Ausschnitt Kegelsitz: ⌀40, Kegel 1:10, kleiner Durchmesser als Hilfsmass, laufende Werte darunter. */
export function kegelBild(w: W, o: { klein?: string; laenge?: string; dreieck?: boolean } = {}): S {
  const s = blatt(420, 'Kegelsitz der Gebläsewelle'), u = 4.3, cy = 150, x = stationen(w), XX = 60;
  const X = (mm: number) => XX + mm * u, d1 = kegelKlein(KEGEL_D, w.k) / 2, ge = w.g - 6, xe = x[3] + 8;
  const pr: P[] = [[0, 10.5], [1.5, 12], [ge, 12], [ge + 1.5, 10.5], [x[1], 10.5], [x[1], d1], [x[2], 20], [x[3], 20], [x[3], 22.5], [xe, 22.5]];
  s.append(el('path', { d: `M${[...pr.map(([a, r]) => `${X(a)},${cy - r * u}`)].join(' L')} L${[...pr].reverse().map(([a, r]) => `${X(a)},${cy + r * u}`).join(' L')} Z`, fill: '#fff', stroke: C.INK, ...B, 'stroke-linejoin': 'round' }));
  line(s, X(xe), cy - 22.5 * u + 1, X(xe), cy + 22.5 * u - 1, { stroke: '#fff', 'stroke-width': 4 });
  frei(s, `M${X(xe)},${cy - 22.5 * u} q10,45 0,90 T${X(xe)},${cy + 22.5 * u}`);
  for (const [a, r] of [[1.5, 12], [ge, 12], [ge + 1.5, 10.5], [x[1], d1], [x[2], 20], [x[3], 22.5]]) line(s, X(a), cy - r * u, X(a), cy + r * u, B);
  for (const v of [-1, 1]) line(s, X(0.3), cy + v * 10.77 * u, X(ge), cy + v * 10.77 * u);
  mitte(s, XX - 14, cy, X(xe) + 14, cy);
  dm(s, X(ge / 2) + 10, cy, 12 * u, 'M24×2');
  // grosser Durchmesser im Kasten, kleiner Durchmesser als Hilfsmass: Masslinie neben der Kante, schräge Hilfslinien
  dm(s, X(x[3]) - 24, cy, 20 * u, '⌀40', { kasten: true });
  const xk = X(x[1]) + 30;
  for (const v of [-1, 1]) line(s, X(x[1]), cy + v * d1 * u, xk + 5, cy + v * (d1 * u - 14));
  dm(s, xk, cy, d1 * u - 12, o.klein ?? '(⌀?)');
  // Kegelangabe: Hinweislinie, Bezugslinie, Symbol (Spitze zeigt zum kleinen Durchmesser), Kasten
  const mx = X(x[1] + w.k * 0.62), my = cy - (d1 + (w.k * 0.62) / 20) * u, by = 40;
  line(s, mx - 24, by, mx, my, { 'marker-end': ref(s, 'D') }); line(s, mx - 24, by, mx - 110, by);
  s.append(el('polygon', { points: `${mx - 30},${by - 8} ${mx - 30},${by + 8} ${mx - 62},${by}`, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
  s.append(el('rect', { x: mx - 118, y: by - 26, width: 48, height: 23, fill: '#fff', stroke: C.INK, 'stroke-width': 1.1 }));
  txt(s, mx - 94, by - 8, '1:10', { 'text-anchor': 'middle', fill: C.L, 'font-size': FS });
  // Flächenprofil am Kegelmantel
  const px = X(x[1] + w.k * 0.1), py = cy + (d1 + (w.k * 0.1) / 20) * u;
  const m = indik(s, px + 26, 262, [z('flaechenprofil', '0,05', ['A-B', 'C'])]);
  hinweislinie(s, [[m.x, m.ym], [px, m.ym], [px, py]]);
  // laufende Werte (der Ursprung liegt weiter rechts am Bund)
  const v = laufend(w), y = 330, R = RAND(w);
  [0, 1, 2, 3].forEach((i) => { line(s, X(x[i]), cy + R[i] * u + 2, X(x[i]), y + 6); });
  line(s, X(xe) + 8, y, X(x[3]), y, { 'marker-end': ref(s, 'D') });
  [2, 1, 0].forEach((i) => line(s, X(x[i + 1]), y, X(x[i]), y, { 'marker-end': ref(s, 'D') }));
  [0, 1, 2, 3].forEach((i) => laufZahl(s, X(x[i]), y, komma(v[i]), i === 2));
  if (o.laenge) { massH(s, X(x[1]), X(x[2]), y + 72, o.laenge, y + 56, y + 56); }
  if (o.dreieck) s.append(el('polygon', { points: `${X(x[1])},${cy - d1 * u} ${X(x[2])},${cy - d1 * u} ${X(x[2])},${cy - 20 * u}`, fill: C.V, 'fill-opacity': 0.5, stroke: C.V, 'stroke-width': 1.5 }));
  return gross(s, 17.6);
}

// ================================================================= Zentrierung mit Gewinde

/** Rechtes Wellenende im Teilschnitt mit Zentrierung 60° und Gewinde M12. */
export function zentrierBild(o: { tiefe?: string; dreieck?: boolean; D?: number } = {}): S {
  const s = blatt(440, 'Rechtes Wellenende, Teilschnitt'), u = 6, cy = 250, x8 = 390, X = (mm: number) => x8 - mm * u;
  const g2 = 25 - RING.aussen, g1 = g2 + RING.m, xl = 42;
  const pr: P[] = [[xl, 24], [25, 24], [25, 20], [g1, 20], [g1, RING.d2 / 2], [g2, RING.d2 / 2], [g2, 20], [1, 20], [0, 19]];
  s.append(el('path', { d: `M${pr.map(([a, r]) => `${X(a)},${cy - r * u}`).join(' L')} L${[...pr].reverse().map(([a, r]) => `${X(a)},${cy + r * u}`).join(' L')}`, fill: '#fff', stroke: C.INK, ...B, 'stroke-linejoin': 'round' }));
  frei(s, `M${X(xl)},${cy - 24 * u} q-12,60 0,144 T${X(xl)},${cy + 24 * u}`);
  for (const [a, r] of [[25, 24], [22.5, 20], [g1, 20], [g2, 20], [1, 20]]) line(s, X(a), cy - r * u, X(a), cy + r * u, B);
  const T = teilschnitt(s, x8, cy, u);
  mitte(s, X(xl) - 14, cy, x8 + 190, cy);
  dm(s, X(14), cy, 6 * u, 'M12');
  // Tiefen oben
  massH(s, X(ZEN.cyl), x8, 92, '8', cy - 6.5 * u, cy - 19 * u);
  massH(s, X(ZEN.gew), x8, 66, '20 ±1', cy - 6 * u, cy - 19 * u);
  massH(s, X(ZEN.kern), x8, 40, String(ZEN.kern), cy - 5.1 * u, cy - 19 * u);
  // Durchmesser rechts
  const c = T.c;
  dmNeben(s, x8 + 36, X(c), cy, 6.5 * u, '⌀13');
  dmNeben(s, x8 + 72, x8, cy, 9 * u, '⌀18');
  // 60° mit Kasten
  const ap = X(9 / Math.tan(Math.PI / 6)), r = 232, dx = r * Math.cos(Math.PI / 6), dy = r / 2;
  for (const v of [-1, 1]) line(s, x8, cy + v * 9 * u, ap + dx + 8, cy + v * (dy + 5));
  s.append(el('path', { d: `M${ap + dx},${cy - dy} A${r},${r} 0 0 1 ${ap + dx},${cy + dy}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
  s.append(el('rect', { x: ap + r - 22, y: cy - 38, width: 46, height: 24, fill: '#fff', stroke: C.INK, 'stroke-width': 1.1 }));
  txt(s, ap + r + 1, cy - 20, '60°', { 'text-anchor': 'middle', fill: C.L, 'font-size': FS });
  if (o.tiefe) massH(s, X(c), x8, 418, o.tiefe, cy + 6.5 * u, cy + 19 * u, { aussen: true });
  if (o.dreieck) s.append(el('polygon', { points: `${X(c)},${cy - 6.5 * u} ${x8},${cy - 6.5 * u} ${x8},${cy - 9 * u}`, fill: C.V, 'fill-opacity': 0.6, stroke: C.V, 'stroke-width': 1.5 }));
  return gross(s, 17.6);
}

// ================================================================= Passfedernut, einzeln herausgezeichnet

/** Radsitz in der Ansicht, darüber die Nut als Draufsicht mit Breite, Tiefe, Länge und Symmetrie. */
export function nutBild(l: number, o: { marke?: 'b' | 'h' | 'l' | null; feder?: boolean } = {}): S {
  const s = blatt(430, 'Radsitz und herausgezeichnete Passfedernut'), u = 4.4, x0 = 90, cy = 330, n1 = 14, X = (mm: number) => x0 + mm * u, Lg = l + 25;
  const y0 = 262, hb = 7 * u, my = 112;
  // Ansicht: obere Hälfte des Radsitzes mit verdecktem Nutgrund, unten Bruchlinie
  s.append(el('path', { d: `M${X(-6)},${y0 - 5 * u} L${X(0)},${y0 - 5 * u} L${X(0)},${y0} L${X(n1)},${y0} Q${X(n1 + 3)},${y0 + u} ${X(n1 + 7)},${y0 + u} L${X(n1 + l - 7)},${y0 + u} Q${X(n1 + l - 3)},${y0 + u} ${X(n1 + l)},${y0} L${X(Lg)},${y0} L${X(Lg)},${y0 + 2 * u} L${X(Lg + 6)},${y0 + 2 * u}`, fill: 'none', stroke: C.INK, ...B, 'stroke-linejoin': 'round' }));
  line(s, X(0), y0, X(0), cy + 40, B); line(s, X(Lg), y0 + 2 * u, X(Lg), cy + 40, B);
  frei(s, `M${X(-6)},${y0 - 5 * u} q-9,60 2,${cy + 38 - y0 + 5 * u} q${Lg * u * 0.25},12 ${Lg * u * 0.5},2 T${X(Lg + 5)},${cy + 40} q9,-40 1,${-(cy + 40 - y0 - 2 * u)}`);
  verdeckt(s, X(n1), y0, X(n1), y0 + 5.5 * u); verdeckt(s, X(n1), y0 + 5.5 * u, X(n1 + l), y0 + 5.5 * u); verdeckt(s, X(n1 + l), y0 + 5.5 * u, X(n1 + l), y0);
  massH(s, X(0), X(n1), 222, '14', y0 - 5 * u, y0);
  line(s, X(n1), y0, X(n1), 216); line(s, X(n1 + l), y0, X(n1 + l), 216);
  line(s, X(n1), 222, X(n1 + l), 222, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  abm(s, X(n1 + l / 2) + 14, 214, String(l), '+0,3', '0');
  // Draufsicht der Nut
  if (o.feder) s.append(el('rect', { x: X(n1), y: my - hb, width: l * u, height: 2 * hb, rx: hb, fill: '#cfe3f7' }));
  s.append(el('rect', { x: X(n1), y: my - hb, width: l * u, height: 2 * hb, rx: hb, fill: o.feder ? 'none' : '#fff', stroke: C.INK, ...B }));
  mitte(s, X(n1) - 14, my, X(n1 + l) + 14, my); mitte(s, X(n1 + l / 2), my - hb - 14, X(n1 + l / 2), y0 + 5.5 * u + 12);
  // DIN-Angabe, Tiefe
  line(s, X(n1) + 60, 34, X(n1) + 40, my - hb, { 'marker-end': ref(s, 'D') }); line(s, X(n1) + 60, 34, X(n1) + 150, 34);
  txt(s, X(n1) + 62, 29, 'DIN 6885', { 'font-size': FS, fill: C.L });
  s.append(el('circle', { cx: X(n1) + 32, cy: my + 10, r: 3, fill: C.INK })); line(s, X(n1) + 32, my + 10, X(n1) - 22, my + 52); line(s, X(n1) - 22, my + 52, X(n1) - 128, my + 52);
  abm(s, X(n1) - 126, my + 47, 'h=5,5', '+0,2', '0');
  // Breite mit Symmetrie
  const xb = X(n1 + l) + 46;
  line(s, X(n1 + l - 7), my - hb, xb + 6, my - hb); line(s, X(n1 + l - 7), my + hb, xb + 6, my + hb);
  line(s, xb, my - hb, xb, my + hb, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const ix = Math.min(xb + 28, 640 - 142);
  txt(s, ix, my + 62, '14 H9', { fill: C.L, 'font-size': FS }); kreisBuchstabe(s, 'E', ix + 64, my + 56, 10);
  const m = indik(s, ix, my + 72, [z('symmetrie', '0,05', ['A-B'])]);
  hinweislinie(s, [[m.x, m.ym], [xb, m.ym], [xb, my + hb]]);
  if (o.marke === 'b') hervor(s, ix - 5, my + 42, 86, 28);
  if (o.marke === 'h') hervor(s, X(n1) - 132, my + 16, 112, 40);
  if (o.marke === 'l') hervor(s, X(n1 + l / 2) + 6, 180, 76, 40);
  txt(s, X(3), cy + 26, 'Radsitz ⌀50 s6', { 'font-size': FS });
  return gross(s, 17.6);
}

// ================================================================= Ringnut mit Lager und Ring

export interface Rn { d: number; kl: string; lager: string; B: number; s: number; d2: number; m: number; n: number; l: number }
/** Wellenende mit Ringnut. teile = Lager (Strich-Zweipunktlinie) und Sicherungsring eingesetzt. */
export function ringBild(p: Rn, o: { a?: string; n?: string; teile?: boolean; wand?: boolean } = {}): S {
  const s = blatt(400, 'Wellenende mit Ringnut'), u = 13, x0 = 120, y = 218, X = (mm: number) => x0 + mm * u;
  const a = p.B + p.s, t = (p.d - p.d2) / 2, yb = 300;
  s.append(el('path', { d: `M${X(-3)},${y - 3.5 * u} L${X(0)},${y - 3.5 * u} L${X(0)},${y} L${X(a - p.m)},${y} L${X(a - p.m)},${y + t * u} L${X(a)},${y + t * u} L${X(a)},${y} L${X(p.l - 1)},${y} L${X(p.l)},${y + u} L${X(p.l)},${yb - 12}`, fill: 'none', stroke: C.INK, ...B, 'stroke-linejoin': 'round' }));
  line(s, X(0), y, X(0), yb - 1, B); line(s, X(a - p.m), y + t * u, X(a - p.m), yb + 1, B); line(s, X(a), y + t * u, X(a), yb + 1, B); line(s, X(p.l - 1), y, X(p.l - 1), yb - 8, B);
  frei(s, `M${X(-3)},${y - 3.5 * u} q-10,70 3,${yb - y + 3.5 * u - 3} q90,8 180,3 T${X(p.l)},${yb - 12}`);
  if (o.teile !== false) {
    s.append(el('rect', { x: X(0), y: 96, width: p.B * u, height: y - 96, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': '24 3 2 3 2 3' }));
    txt(s, X(p.B / 2), 160, `Lager ${p.lager}`, { 'text-anchor': 'middle', 'font-size': FS });
    s.append(el('rect', { x: X(p.B), y: y - 1.5 * u, width: p.s * u, height: 1.5 * u + t * u, fill: '#59636e', stroke: C.INK, 'stroke-width': 1.4 }));
    line(s, X(p.B + p.s / 2) + 4, y - 14, X(p.B) + 60, 128); txt(s, X(p.B) + 56, 118, 'Ring', { 'font-size': FS });
    massH(s, X(0), X(p.B), 66, String(p.B), 94, 94);
  }
  if (o.wand) line(s, X(a), y, X(a), y + t * u, { stroke: '#e8890c', 'stroke-width': 6 });
  massH(s, X(a - p.m), X(a), 330, '', yb + 4, yb + 4);
  txt(s, X(a - p.m) - 8, 336, `${komma(p.m)} H13`, { 'text-anchor': 'end', fill: C.L, 'font-size': FS });
  massH(s, X(0), X(a), 372, o.a ?? 'a = ?', yb + 2, yb + 2);
  massH(s, X(a), X(p.l), 372, o.n ?? 'n = ?', yb + 2, yb - 8, { aussen: true });
  // Durchmesser: Hilfslinien nach rechts, Masslinie abgebrochen (nur ein Pfeil)
  const xr = X(p.l) + 34;
  line(s, X(p.l - 1), y, xr + 6, y); line(s, X(a), y + t * u, xr + 6, y + t * u);
  line(s, xr, y - 40, xr, y, { 'marker-end': ref(s, 'D') }); line(s, xr, y + t * u + 40, xr, y + t * u, { 'marker-end': ref(s, 'D') });
  txt(s, xr - 26, y - 48, `⌀${p.d} ${p.kl}`, { fill: C.L, 'font-size': FS }); txt(s, xr - 26, y + t * u + 60, `⌀${komma(p.d2)} h12`, { fill: C.L, 'font-size': FS });
  return gross(s, 17.6);
}

// ================================================================= Freistich als Einzelheit

export interface Fr { form: 'E' | 'F'; r: number; t1: number; t2: number; f: number; g: number; d: number; kl: string }
/** Einzelheit eines Freistichs mit Schraffur und Massen. flaechen = bearbeitete Flächen hervorheben. */
export function freistichBild(p: Fr, o: { zyl?: boolean; plan?: boolean; grund?: boolean } = {}): S {
  const s = blatt(380, 'Einzelheit eines Freistichs'), k = p.f > 2 ? 60 : 90, ox = 250, oy = 220;
  const m: FsMasse = { r: p.r, t1: p.t1, f: p.f, t2: p.t2, g: p.g };
  const H = 160, xe = 560, q = freistichDetail(s, p.form, ox, oy, k, m, { H, xl: 150, xe, tief: 90 });
  frei(s, `M${ox},${oy - H} q-50,-8 -100,0 q-10,120 0,${H + 90} q200,10 410,0 q8,-45 0,-90`);
  txt(s, 24, 36, 'X', { 'font-size': 22, 'font-weight': 700 }); 
  // Radius
  line(s, ox + 90, oy - 90, ox - (p.form === 'F' ? p.t2 * k : 0) + p.r * k * 0.3, oy + (p.t1 - p.r * 0.29) * k, { 'marker-end': ref(s, 'D') }); line(s, ox + 90, oy - 90, ox + 150, oy - 90);
  txt(s, ox + 94, oy - 96, `R${komma(p.r)}`, { fill: C.L, 'font-size': FS });
  // Tiefe t₁ am Zylinder
  const xt = 520;
  line(s, ox + p.r * k, q.yGrund, xt + 6, q.yGrund);
  line(s, xt, oy - 34, xt, oy, { 'marker-end': ref(s, 'D') }); line(s, xt, q.yGrund + 34, xt, q.yGrund, { 'marker-end': ref(s, 'D') });
  txt(s, xt + 8, oy - 18, komma(p.t1), { fill: C.L, 'font-size': FS });
  massH(s, ox, q.xRampe, 350, komma(p.f), oy + 96, oy + 96);
  if (p.form === 'F') {
    // Tiefe t₂ in der Planfläche
    const yq = 84; const x2 = ox - p.t2 * k;
    line(s, x2, oy - 0.7 * k, x2, yq - 6);
    line(s, x2 - 34, yq, x2, yq, { 'marker-end': ref(s, 'D') }); line(s, ox + 34, yq, ox, yq, { 'marker-end': ref(s, 'D') });
    txt(s, ox + 12, yq - 10, komma(p.t2), { fill: C.L, 'font-size': FS });
  }
  if (o.zyl) line(s, q.xRampe, oy, xe, oy, { stroke: '#e8890c', 'stroke-width': 6 });
  if (o.plan) line(s, ox, oy - H, ox, oy - (p.form === 'F' ? p.g * k : p.r * k), { stroke: '#e8890c', 'stroke-width': 6 });
  if (o.grund) line(s, ox + p.r * k, q.yGrund, q.xRampe - 67, q.yGrund, { stroke: '#e8890c', 'stroke-width': 6 });
  txt(s, 372, oy - 14, `Zapfen ⌀${p.d} ${p.kl}`, { fill: C.L, 'font-size': FS });
  return gross(s, 17.6);
}

// ================================================================= Rollenachse

/** Achse: Zapfen links, Schlüsselteil (2 Flächen), Hals, Bund, Zapfen rechts. Längen in mm. */
export interface A { l: number; s: number; h: number; b: number; r: number; dz: number; D: number; sw: number; dh: number; db: number }
export const ACHSEN: A[] = [
  { l: 30, s: 14, h: 12, b: 8, r: 20, dz: 16, D: 30, sw: 26, dh: 22, db: 26 },
  { l: 28, s: 16, h: 12, b: 7, r: 22, dz: 16, D: 32, sw: 27, dh: 22, db: 27 },
  { l: 32, s: 15, h: 11, b: 9, r: 18, dz: 18, D: 30, sw: 26, dh: 22, db: 26 },
];
export const achsMasse = (p: A) => ({ gesamt: p.l + p.s + p.h + p.b + p.r, mitte: p.s + p.h + p.b, rechts: p.h + p.b + p.r });
export function achseBild(p: A, o: { links?: string; bund?: string; schl?: string; frage?: boolean; rahmen?: 'l' | 'b' | 's' | 'sw' | null } = {}): S {
  const s = blatt(400, 'Rollenachse in zwei Ansichten'), u = 4.4, x0 = 52, cy = 190, X = (mm: number) => x0 + mm * u, M = achsMasse(p);
  const x = [0, p.l, p.l + p.s, p.l + p.s + p.h, M.gesamt - p.r, M.gesamt], z2 = p.dz / 2;
  const pr: P[] = [[0, z2 - 1], [1, z2], [x[1], z2], [x[1], p.D / 2], [x[2], p.D / 2], [x[2], p.dh / 2], [x[3], p.dh / 2], [x[3], p.db / 2], [x[4], p.db / 2], [x[4], z2], [x[5] - 1, z2], [x[5], z2 - 1]];
  s.append(el('polygon', { points: [...pr.map(([a, r]) => `${X(a)},${cy - r * u}`), ...[...pr].reverse().map(([a, r]) => `${X(a)},${cy + r * u}`)].join(' '), fill: '#fff', stroke: C.INK, ...B, 'stroke-linejoin': 'round' }));
  for (const [a, r] of [[1, z2], [x[1] - 2, z2], [x[1], p.D / 2], [x[2], p.D / 2], [x[3], p.db / 2], [x[4], p.db / 2], [x[4] + 2, z2], [x[5] - 1, z2]]) line(s, X(a), cy - r * u, X(a), cy + r * u, B);
  // Kanten der Schlüsselfläche
  const fl = Math.sqrt((p.D / 2) ** 2 - (p.sw / 2) ** 2);
  for (const v of [-1, 1]) line(s, X(x[1]), cy + v * fl * u, X(x[2]), cy + v * fl * u, B);
  mitte(s, x0 - 12, cy, X(x[5]) + 12, cy);
  // Seitenansicht von links: Schlüsselflächen links und rechts
  const cx = 545, R = (p.D / 2) * u, sw = (p.sw / 2) * u, h = fl * u;
  s.append(el('path', { d: `M${cx - sw},${cy - h} A${R},${R} 0 0 1 ${cx + sw},${cy - h} L${cx + sw},${cy + h} A${R},${R} 0 0 1 ${cx - sw},${cy + h} Z`, fill: '#fff', stroke: C.INK, ...B }));
  for (const r of [z2, z2 - 1]) s.append(el('circle', { cx, cy, r: r * u, fill: '#fff', stroke: C.INK, ...B }));
  mitte(s, cx - R - 14, cy, cx + R + 14, cy); mitte(s, cx, cy - R - 14, cx, cy + R + 14);
  massH(s, cx - sw, cx + sw, cy + R + 44, `${p.sw} h13`, cy + h, cy + h);
  hinweislinie(s, [[cx + 26, 88], [cx + 36, 88], [cx + R * 0.71, cy - R * 0.71]]); line(s, cx + 36, 88, cx - 36, 88); txt(s, cx - 34, 82, `⌀${p.D} h9`, { fill: C.L, 'font-size': FS });
  // Längen
  massH(s, X(0), X(x[5]), 30, String(M.gesamt), cy - z2 * u, cy - z2 * u);
  massH(s, X(x[2]), X(x[5]), 60, String(M.rechts), cy - (p.D / 2) * u, cy - z2 * u);
  massH(s, X(0), X(x[1]), 60, o.links ?? '(?)', cy - z2 * u, cy - (p.D / 2) * u);
  massH(s, X(x[2]), X(x[3]), 92, String(p.h), cy - (p.D / 2) * u, cy - (p.db / 2) * u); massH(s, X(x[4]), X(x[5]), 92, String(p.r), cy - (p.db / 2) * u, cy - z2 * u);
  massH(s, X(x[1]), X(x[4]), 306, `${M.mitte} ±0,1`, cy + (p.D / 2) * u, cy + (p.db / 2) * u);
  if (o.bund) massH(s, X(x[3]), X(x[4]), 280, o.bund, cy + (p.db / 2) * u, cy + (p.db / 2) * u);
  if (o.schl) massH(s, X(x[1]), X(x[2]), 280, o.schl, cy + (p.D / 2) * u, cy + (p.D / 2) * u);
  // Freistich an beiden Zapfen
  line(s, X(x[1]) - 1, cy + z2 * u, X(x[1]) - 24, 344, { 'marker-start': ref(s, 'D') }); line(s, X(x[1]) - 24, 344, 18, 344);
  txt(s, 20, 338, '2× ISO 18388-F', { 'font-size': 17, fill: C.L }); txt(s, 20, 362, '0,4×0,2', { 'font-size': 17, fill: C.L });
  if (o.rahmen === 'l') hervor(s, X(0), cy - z2 * u - 8, p.l * u, p.dz * u + 16);
  if (o.rahmen === 'b') hervor(s, X(x[3]) - 4, cy - (p.db / 2) * u - 6, p.b * u + 8, p.db * u + 12);
  if (o.rahmen === 's') hervor(s, X(x[1]) - 4, cy - (p.D / 2) * u - 6, p.s * u + 8, p.D * u + 12);
  if (o.rahmen === 'sw') hervor(s, cx + sw - 4, cy - h - 4, R - sw + 8, 2 * h + 8);
  return gross(s, 17.6);
}

// ================================================================= Fehlerbild

/** Welle mit laufender Bemassung und Toleranzen. falsch = drei Fehler eingebaut: H7, Koaxialität ohne ⌀, Länge statt Abstand vom Ursprung. */
export function fehlerBild(w: W, falsch: boolean): S {
  const cy = 170, s = blatt(370, 'Gebläsewelle zur Kontrolle'), L = welle(s, w, X0, cy, U), { X, x } = L;
  durchmesser(s, L, { dicht: falsch ? '⌀48 H7' : '⌀48 h7' });
  bezug(s, X(x[3]) + 34, cy + 45, 'A', 'down', 6); bezug(s, XR, cy + 40, 'B', 'down', 12);
  const xr = X(x[5]) + 22, m = indik(s, xr + 34, 26, [z('koaxialitaet', '0,03', ['A-B'], { zone: falsch ? '' : '⌀' })]);
  hinweislinie(s, [[m.x, m.ym], [xr, m.ym], [xr, cy - 50]]);
  const v = laufend(w);
  lauf(s, L, FEHLER_Y, { zahl: (i) => (falsch && i === 7 ? String(w.e) : String(v[i])) });
  return gross(s, 17.6);
}
export const FEHLER_Y = 296;
export const fehlerOrt = (w: W) => {
  const X = (i: number) => uebersichtX(w, i), xr = X(5) + 22;
  return { A: [X(3) + 34, 246], d45: [X(3) + 28, 170], d50: [xr - 6, 170], d46: [X(6) + 15, 170], d60: [X(4) + 21, 170], koax: [xr + 90, 41], z7: [X(7), 324], z0: [X(0), 324], z5: [X(5), 324], z8: [X(8), 324], kreis: [X(4), FEHLER_Y], d40: [XR - 6, 170], B: [XR, 245] } as Record<string, P>;
};

/** Messreihe als kleine Textliste (µm). */
export const REIHE_TEXT = (r: [number, number][]) => {
  const v = (x: number) => (x === 0 ? '0' : x > 0 ? `+${x}` : `−${-x}`);
  return r.map(([a, b], i) => `Stelle ${i + 1}: ${v(a)} bis ${v(b)} µm`).join('<br>');
};
