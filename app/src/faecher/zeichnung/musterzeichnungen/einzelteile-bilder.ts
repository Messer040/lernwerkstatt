// Bilder zum Paket «Einfache Einzelteile»: Gabelbolzen, Rändelschraube, Haltebolzen, Lasche. Eigene Teile mit eigenen Massen.
// Referenz für Darstellung und Schreibweise: K1117 (Schlitz, Querbohrung, Gewindegrundloch), K1118 (Rändel, Gewindefreistich),
// K1119 (Schlüsselfläche, Querschnitt), K1120 (Lasche). Nichts nachgezeichnet. Diagonalkreuz: Normen-Auszug S. 40.
import { C, LB, blatt, el, line, ref, txt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator } from '../../../core/draw/gps';
import { z } from '../../../core/gps';
import { symbol as oSym } from '../oberflaeche/bilder';
import { hervor, marke, mitte, schraffur, verdeckt } from '../zeichnungen-lesen/bilder';
import { REGEL_TB, freistichAussen } from '../gewinde/daten';

type S = SVGSVGElement;
type P = [number, number];
const K = LB.breit;
const FS = 17;
/** Zahl mit Komma, ohne unnötige Nullen. */
export const zk = (x: number, d = 2) => String(+x.toFixed(d)).replace('.', ',').replace('-', '−');

const pfad = (pts: P[], zu = false) => `M${pts.map((p) => p.map((v) => +v.toFixed(2)).join(',')).join('L')}${zu ? 'Z' : ''}`;
/** Fläche ohne Rand (Schraffur) oder mit breitem Rand. */
const flaeche = (s: S, pts: P[], fill: string, rand = 0) =>
  s.append(el('path', { d: pfad(pts, true), fill, stroke: rand ? C.INK : 'none', 'stroke-width': rand, 'stroke-linejoin': 'round' }));
const zug = (s: S, pts: P[], w: number = K) => s.append(el('path', { d: pfad(pts), fill: 'none', stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round' }));
const breit = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { 'stroke-width': K });

// ================================================================= Masse

export type Zahl = string | { n: string; o: string; u: string } | { ted: string };
const weite = (t: string) => t.length * FS * 0.54;
const breiteZ = (t: Zahl) => (typeof t === 'string' ? weite(t) : 'ted' in t ? weite(t.ted) + 10 : weite(t.n) + 8 + Math.max(weite(t.o), weite(t.u)));
/** Masszahl mit Grundlinie y, linker Rand x. Abmasse übereinander, theoretisch genaues Mass im Kästchen. */
function zahl(s: S, x: number, y: number, t: Zahl) {
  const a = { fill: C.L, 'font-size': FS };
  if (typeof t === 'string') { txt(s, x, y, t, a); return; }
  if ('ted' in t) {
    const w = breiteZ(t);
    s.append(el('rect', { x, y: y - FS + 0.5, width: w, height: FS + 3, fill: '#fff', stroke: C.L, 'stroke-width': 1.1 }));
    txt(s, x + w / 2, y - 1.5, t.ted, { ...a, 'text-anchor': 'middle' });
    return;
  }
  txt(s, x, y, t.n, a);
  const xa = x + weite(t.n) + 8;
  txt(s, t.u === '0' ? xa + FS * 0.6 : xa, y, t.u, a); // 0 steht unter der ersten Ziffer
  txt(s, xa, y - FS - 2, t.o, a);
}
const pfeile = (s: S) => ({ 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
/** Waagrechtes Mass. neben: Zahl neben der Masslinie auf deren Verlängerung, l/r mit Pfeilen von aussen (kleine Masse), L/R mit Pfeilen innen. */
function mH(s: S, x1: number, x2: number, y: number, t: Zahl, ya: number, yb = ya, neben?: 'l' | 'r' | 'L' | 'R') {
  const d = y < ya ? -6 : 6, w = breiteZ(t);
  line(s, x1, ya, x1, y + d); line(s, x2, yb, x2, y + d);
  if (!neben) { line(s, x1, y, x2, y, pfeile(s)); zahl(s, (x1 + x2) / 2 - w / 2, y - 6, t); return; }
  if (neben === 'L' || neben === 'R') {
    line(s, x1, y, x2, y, pfeile(s));
    if (neben === 'L') line(s, x1 - w - 14, y, x1, y); else line(s, x2, y, x2 + w + 14, y);
    zahl(s, neben === 'L' ? x1 - w - 10 : x2 + 10, y - 6, t);
    return;
  }
  line(s, x1, y, x2, y);
  const l = neben === 'l' ? w + 20 : 22, r = neben === 'r' ? w + 20 : 22;
  line(s, x1 - l, y, x1, y, { 'marker-end': ref(s, 'D') });
  line(s, x2 + r, y, x2, y, { 'marker-end': ref(s, 'D') });
  zahl(s, neben === 'l' ? x1 - w - 16 : x2 + 16, y - 6, t);
}
/** Senkrechtes Mass, Zahl links der Masslinie, von rechts lesbar. */
function mV(s: S, y1: number, y2: number, x: number, t: string, xa: number, xb = xa) {
  const d = x < xa ? -6 : 6;
  line(s, xa, y1, x + d, y1); line(s, xb, y2, x + d, y2);
  line(s, x, y1, x, y2, pfeile(s));
  const my = (y1 + y2) / 2;
  txt(s, x - 6, my, t, { 'text-anchor': 'middle', fill: C.L, 'font-size': FS, transform: `rotate(-90 ${x - 6} ${my})` });
}
/** Kleines senkrechtes Mass: Pfeile von aussen, Masslinie nach oben verlängert, Zahl auf dem Absatz (links oder rechts). */
function mVk(s: S, y1: number, y2: number, x: number, ys: number, t: Zahl, xa: number, seite: 'l' | 'r' = 'l') {
  const d = x < xa ? -6 : 6, w = breiteZ(t) + 10;
  line(s, xa, y1, x + d, y1); line(s, xa, y2, x + d, y2);
  line(s, x, y1, x, y2);
  line(s, x, ys, x, y1, { 'marker-end': ref(s, 'D') });
  line(s, x, y2 + 26, x, y2, { 'marker-end': ref(s, 'D') });
  line(s, x, ys, seite === 'l' ? x - w : x + w, ys);
  zahl(s, seite === 'l' ? x - w + 4 : x + 6, ys - 6, t);
}
/** Hinweislinie mit Pfeil an die Kante, Text auf der waagrechten Linie. */
function hin(s: S, x: number, y: number, kx: number, ky: number, t: string, links = false) {
  const w = weite(t) + 8;
  line(s, kx, ky, x, y, { 'marker-end': ref(s, 'D') });
  line(s, kx, ky, links ? kx - w : kx + w, ky);
  zahl(s, links ? kx - w + 4 : kx + 4, ky - 6, t);
}
/** Schnittverlauf: kurze breite Linie, Pfeil mit der Spitze auf der Schnittlinie (NA Fig. 50/1). */
function schnittpfeil(s: S, x: number, y: number, dx: number, dy: number) {
  const L = 34, b = 5.5, h = 15;
  line(s, x - dx * L, y - dy * L, x - dx * h, y - dy * h, { 'stroke-width': K + 0.4 });
  s.append(el('path', { d: pfad([[x, y], [x - dx * h - dy * b, y - dy * h - dx * b], [x - dx * h + dy * b, y - dy * h + dx * b]], true), fill: C.INK }));
}
const buchstabe = (s: S, x: number, y: number, t: string, fs = 22) => txt(s, x, y, t, { 'text-anchor': 'middle', 'font-size': fs });

// ================================================================= Gabelbolzen (K1117)

/** D Bolzen, b Schlitz, d Querbohrung, L Länge, a Bohrung ab rechter Fläche, sl Schlitzgrund ab rechter Fläche, M Gewinde, tb Gewindetiefe, tk Bohrtiefe. */
export interface Gabel { D: number; b: number; d: number; L: number; a: number; sl: number; M: 8 | 10 | 12; tb: number; tk: number }
export const GABELN: Gabel[] = [
  { D: 20, b: 8, d: 10, L: 80, a: 70, sl: 55, M: 10, tb: 24, tk: 34 },
  { D: 25, b: 10, d: 12, L: 95, a: 82, sl: 64, M: 12, tb: 28, tk: 38 },
  { D: 20, b: 6, d: 8, L: 72, a: 63, sl: 51, M: 8, tb: 20, tk: 28 },
];
/** Halbe Breite des Zinkens in der Schnittebene (Pythagoras). */
export const zinken = (g: Gabel) => Math.sqrt((g.D / 2) ** 2 - (g.b / 2) ** 2);
/** Tiefe des Durchdringungsbogens in der Ansicht. */
export const bogenTief = (g: Gabel) => g.D / 2 - Math.sqrt((g.D / 2) ** 2 - (g.d / 2) ** 2);

export type SchnittFalsch = 'zunge' | 'linien' | 'loch';
interface Lage { x0: number; k: number; y: number }

/** Ansicht mit Teilschnitt: Schlitz waagrecht, Querbohrung senkrecht. */
function gabelAnsicht(s: S, g: Gabel, { x0, k, y }: Lage, ohneBogen = false) {
  const X = (x: number) => x0 + x * k, R = (g.D / 2) * k, b = (g.b / 2) * k, r = g.d / 2;
  const S1 = g.L - g.sl, xh = g.L - g.a, xl = X(xh - r), xr = X(xh + r), br = X((xh + r + S1) / 2 + 1), hat = schraffur(s, `f${Math.round(y)}`);
  for (const v of [-1, 1]) {
    const Y = (t: number) => y + v * t;
    flaeche(s, [[X(0), Y(b)], [X(0), Y(R - 2 * k)], [X(2), Y(R)], [xl, Y(R)], [xl, Y(b)]], hat);
    const bruch: P[] = [[br + 2, Y(R)], [br - 1.5, Y(R - (R - b) * 0.3)], [br + 1.5, Y(R - (R - b) * 0.65)], [br - 1, Y(b)]];
    flaeche(s, [[xr, Y(b)], [xr, Y(R)], ...bruch], hat);
    zug(s, bruch, LB.schmal);
    zug(s, [[X(S1), y], [X(S1), Y(b)], [X(0), Y(b)], [X(0), Y(R - 2 * k)], [X(2), Y(R)], [xl, Y(R)]]);
    zug(s, [[xr, Y(R)], [X(g.L - 1), Y(R)], [X(g.L), Y(R - k)], [X(g.L), y]]);
    breit(s, xl, Y(b), xl, Y(R)); breit(s, xr, Y(b), xr, Y(R));
    if (ohneBogen) breit(s, xl, Y(R), xr, Y(R));
    else {
      const n = 16;
      zug(s, [...Array(n + 1)].map((_, i): P => { const q = -r + (2 * r * i) / n; return [X(xh + q), Y(Math.sqrt((g.D / 2) ** 2 - (r * r - q * q)) * k)]; }));
    }
  }
  breit(s, X(g.L - 1), y - R, X(g.L - 1), y + R);
  mitte(s, X(0) - 14, y, X(g.L) + 14, y);
  mitte(s, X(xh), y - R - 12, X(xh), y + R + 12);
}

/** Schnitt A-A: Schnittebene liegt im Schlitz. ohne = fehlende Kanten (zum Ergänzen). */
function gabelSchnitt(s: S, g: Gabel, { x0, k, y }: Lage, o: { falsch?: SchnittFalsch | null; ohneKanten?: boolean } = {}) {
  const X = (x: number) => x0 + x * k, R = (g.D / 2) * k, w = zinken(g) * k, S1 = g.L - g.sl, xh = g.L - g.a;
  const w0 = Math.sqrt((g.D / 2 - 2) ** 2 - (g.b / 2) ** 2) * k;
  const rk = (REGEL_TB[g.M].bohrer / 2) * k, rm = (g.M / 2) * k, xt = X(g.L - g.tb), xk = X(g.L - g.tk), sp = rk / Math.tan((59 * Math.PI) / 180);
  const hat = schraffur(s, `s${Math.round(y)}`);
  if (o.falsch === 'zunge') flaeche(s, [[X(0), y - w0], [X(2), y - w], [X(S1), y - w], [X(S1), y + w], [X(2), y + w], [X(0), y + w0]], hat);
  for (const v of [-1, 1]) {
    const Y = (t: number) => y + v * t;
    flaeche(s, [[X(S1), y], [X(S1), Y(R)], [X(g.L - 1), Y(R)], [X(g.L), Y(R - k)], [X(g.L), Y(rk)], [xk, Y(rk)], [xk - sp, y]], hat);
    zug(s, [[X(0), y], [X(0), Y(w0)], [X(2), Y(w)], [X(S1), Y(w)]]);
    zug(s, [[X(S1), Y(w)], [X(S1), Y(R)], [X(g.L - 1), Y(R)], [X(g.L), Y(R - k)], [X(g.L), Y(rk)]]);
    zug(s, [[xk, Y(rk)], [xk - sp, y]]);
    const dick = o.falsch === 'linien';
    line(s, xk, Y(rk), dick ? xt : X(g.L), Y(rk), { 'stroke-width': K });
    if (dick) line(s, xt, Y(rk), X(g.L), Y(rk));
    line(s, xt, Y(rm), X(g.L), Y(rm), { 'stroke-width': dick ? K : LB.schmal });
  }
  if (!o.ohneKanten) {
    breit(s, X(S1), y - w, X(S1), y + w);
    breit(s, xk, y - rk, xk, y + rk);
    breit(s, xt, y - rm, xt, y + rm);
    breit(s, X(g.L), y - rk, X(g.L), y + rk);
  }
  const r = (g.d / 2) * k;
  if (o.falsch === 'loch') { breit(s, X(xh) - r, y - w, X(xh) - r, y + w); breit(s, X(xh) + r, y - w, X(xh) + r, y + w); }
  else s.append(el('circle', { cx: X(xh), cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  mitte(s, X(0) - 14, y, X(g.L) + 14, y);
  mitte(s, X(xh), y - (o.falsch === 'loch' ? w : r) - 12, X(xh), y + (o.falsch === 'loch' ? w : r) + 12);
}

function schnittMarken(s: S, x1: number, x2: number, y: number) {
  for (const [x, d] of [[x1, -1], [x2, 1]] as const) {
    line(s, x - 9, y, x + 9, y, { 'stroke-width': K + 0.6 });
    schnittpfeil(s, x, y, 0, 1);
    buchstabe(s, x + d * 22, y + 2, 'A');
  }
}

export type GabelMarke = 'schlitz' | 'querbohrung' | 'teilschnitt' | 'gewinde' | 'spitze' | 'fase';
export type GabelMass = 'laengen' | 'schlitz' | 'bohrung' | 'D' | 'tiefen' | 'zinken';
/** Ganzes Blatt des Gabelbolzens: Ansicht mit Teilschnitt, darunter Schnitt A-A. */
export function gabelblatt(g: Gabel, o: { masse?: GabelMass[]; marken?: GabelMarke[]; hilf?: string; zinken?: string; rahmen?: 'hilf' | 'ted' | 'bogen' | 'zinken' } = {}): S {
  const k = 372 / g.L, R = (g.D / 2) * k, m = new Set(o.masse ?? []), x0 = 128;
  const X = (x: number) => x0 + x * k, xh = g.L - g.a, r = (g.d / 2) * k, S1 = g.L - g.sl;
  const yF = R + (m.has('schlitz') ? 74 : 54);
  const unten = yF + R + (m.has('bohrung') ? 42 : 0) + (m.has('laengen') ? 82 : 0);
  const yS = unten + 74 + R, ende = yS + R + (m.has('tiefen') ? 158 : m.has('laengen') ? 60 : o.marken ? 54 : 24);
  const s = blatt(ende, 'Gabelbolzen: Ansicht mit Teilschnitt und Schnitt A-A');
  gabelAnsicht(s, g, { x0, k, y: yF });
  schnittMarken(s, X(0) - 34, X(g.L) + 34, yF);
  buchstabe(s, X(g.L / 2), yS - R - 18, 'A-A');
  gabelSchnitt(s, g, { x0, k, y: yS });
  let y = yF + R;
  if (m.has('bohrung')) { y += 34; mH(s, X(xh) - r, X(xh) + r, y, `2× ⌀${g.d} E7`, yF + R, yF + R, 'r'); y += 8; }
  if (m.has('laengen')) {
    mH(s, X(0), X(xh), y + 38, o.hilf ?? `(${g.L - g.a})`, yF + R - 2 * k, yF + R + 12);
    mH(s, X(xh), X(g.L), y + 38, { ted: String(g.a) }, yF + R + 12, yF + R - k);
    mH(s, X(0), X(g.L), y + 74, `${g.L} ±0,5`, y + 38, y + 38);
    mH(s, X(S1), X(g.L), yS + R + (m.has('tiefen') ? 142 : 40), `${g.sl} ±0,5`, yS + R);
    if (o.rahmen === 'hilf') hervor(s, X(0) - 2, y + 12, X(xh) - X(0) + 2, 32);
    if (o.rahmen === 'ted') hervor(s, X((xh + g.L) / 2) - 28, y + 10, 56, 32);
  }
  if (m.has('schlitz')) mVk(s, yF - (g.b / 2) * k, yF + (g.b / 2) * k, X(0) - 14, yF - R - 24, { n: String(g.b), o: '+0,2', u: '+0,1' }, X(0));
  if (m.has('D')) mV(s, yF - R, yF + R, X(g.L) + 98, `⌀${g.D} h9`, X(g.L - 1));
  if (m.has('tiefen')) {
    const rm = (g.M / 2) * k;
    mH(s, X(g.L - g.tb), X(g.L), yS + R + 48, { n: String(g.tb), o: '+1', u: '0' }, yS + rm, yS + R);
    mH(s, X(g.L - g.tk), X(g.L), yS + R + 100, { n: String(g.tk), o: '+0,6', u: '0' }, yS + rm * 0.85, yS + R);
    if (!m.has('laengen')) mH(s, X(S1), X(g.L), yS + R + 142, `${g.sl} ±0,5`, yS + R);
    mV(s, yS - rm, yS + rm, X(g.L) + 44, `M${g.M}`, X(g.L));
  }
  if (m.has('zinken')) mV(s, yS - zinken(g) * k, yS + zinken(g) * k, X(0) - 34, o.zinken ?? 'w = ?', X(2));
  if (o.rahmen === 'bogen') hervor(s, X(xh) - r - 7, yF - R - 9, 2 * r + 14, 24);
  if (o.rahmen === 'zinken') hervor(s, X(0) - 6, yS - R - 6, X(S1) - X(0) + 10, 2 * R + 12);
  const ort: Record<GabelMarke, [P, P]> = {
    schlitz: [[X(-13), yF - (R + 12)], [X(1.2), yF - (g.b / 2) * k * 0.5]],
    querbohrung: [[X(xh) + 30, yF + R + 34], [X(xh) + r * 0.45, yF + R * 0.68]],
    teilschnitt: [[X(S1) + 26, yF - R - 28], [X((xh + g.d / 2 + S1) / 2) + 3, yF - R * 0.72]],
    gewinde: [[X(g.L - g.tb / 2), yS + R + 30], [X(g.L - g.tb / 2), yS + (g.M / 2) * k - 1]],
    spitze: [[X(g.L - g.tk) - 34, yS + R + 30], [X(g.L - g.tk) - 5, yS]],
    fase: [[X(g.L) - 26, yF - R - 32], [X(g.L - 0.5), yF - R + k * 0.5]],
  };
  (o.marken ?? []).forEach((a, i) => marke(s, ort[a][0][0], ort[a][0][1], String(i + 1), { zu: ort[a][1] }));
  return s;
}

/** Vier Schnitte A–D untereinander, einer passt zur Ansicht. */
export type SchnittArt = 'richtig' | SchnittFalsch;
export function schnittWahl(g: Gabel, reihe: SchnittArt[], o: { nur?: SchnittArt } = {}): S {
  const k = 300 / g.L, R = (g.D / 2) * k, x0 = 150, h = 2 * R + 26, y0 = R + 46;
  const s = blatt(y0 + R + 50 + reihe.length * h, 'Ansicht des Gabelbolzens und vier Schnitte zur Auswahl');
  gabelAnsicht(s, g, { x0, k, y: y0 });
  schnittMarken(s, x0 - 34, x0 + g.L * k + 34, y0);
  reihe.forEach((a, i) => {
    const y = y0 + R + 44 + R + i * h;
    gabelSchnitt(s, g, { x0, k, y }, { falsch: a === 'richtig' ? null : a });
    buchstabe(s, x0 - 60, y + 8, 'ABCD'[i], 24);
    if (o.nur === a) hervor(s, x0 - 8, y - R - 8, 316, 2 * R + 16);
  });
  return s;
}

/** Schnitt A-A gross zum Ergänzen der Kanten. Liefert Bild und Punkte. */
export function schnittKanten(g: Gabel) {
  const k = 430 / g.L, R = (g.D / 2) * k, x0 = 100, y = R + 40, X = (x: number) => Math.round(x0 + x * k);
  const rk = Math.round((REGEL_TB[g.M].bohrer / 2) * k), rm = Math.round((g.M / 2) * k), w = Math.round(zinken(g) * k);
  const xs = X(g.L - g.sl), xk = X(g.L - g.tk), xt = X(g.L - g.tb), xl = X(g.L), yy = Math.round(y);
  const bild = (fertig: boolean) => {
    const s = blatt(2 * R + 76, 'Schnitt A-A des Gabelbolzens');
    gabelSchnitt(s, g, { x0, k, y: yy }, { ohneKanten: !fertig });
    return s;
  };
  return { bild, xs, xk, xt, xl, y: yy, rk, rm, w, x1: X(2) };
}

/** Ansicht des Gabelbolzens mit Toleranzrahmen und Bezügen A (Achse) und C (rechte Fläche). */
export function gabelGps(g: Gabel, t: string, o: { nur?: 'sym' | 'recht' } = {}): S {
  const s = blatt(330, 'Gabelbolzen mit Toleranzrahmen am Schlitz');
  const k = 330 / g.L, x0 = 176, y = 210, X = (x: number) => x0 + x * k, R = (g.D / 2) * k, b = (g.b / 2) * k;
  gabelAnsicht(s, g, { x0, k, y });
  const xm = x0 - 26;
  line(s, X(0), y - b, xm - 6, y - b); line(s, X(0), y + b, xm - 6, y + b); line(s, xm, y - b, xm, y + b);
  line(s, xm, y + b + 28, xm, y + b, { 'marker-end': ref(s, 'D') });
  zahl(s, 22, 48, { n: String(g.b), o: '+0,2', u: '+0,1' });
  const f = indikator(s, 18, 56, [z('rechtwinkligkeit', '0,1', ['C']), z('symmetrie', t, ['A'])]);
  hinweislinie(s, [[f.x + f.w, f.ym], [xm, f.ym], [xm, y - b]]);
  // Bezug A an der Masslinie des Durchmessers (= Achse), Bezug C an der Planfläche
  const xd = X(g.L) + 66;
  line(s, X(g.L - 1), y - R, xd + 6, y - R); line(s, X(g.L - 1), y + R, xd + 6, y + R);
  line(s, xd, y - R, xd, y + R, pfeile(s));
  txt(s, xd - 6, y, `⌀${g.D} h9`, { 'text-anchor': 'middle', fill: C.L, 'font-size': FS, transform: `rotate(-90 ${xd - 6} ${y})` });
  bezug(s, xd, y + R, 'A', 'down', 12);
  line(s, X(g.L), y - R + k, X(g.L), y - R - 44);
  bezug(s, X(g.L), y - R - 32, 'C', 'right', 14);
  if (o.nur) hervor(s, f.x - 4, f.y + (o.nur === 'recht' ? 0 : 30) - 3, f.w + 8, 36);
  return s;
}

// ================================================================= Rändelschraube (K1118)

/** D Kopf (über dem Rändel), h Kopfhöhe, l Schaft, M Gewinde, p Rändelteilung (NA Tab. 223/1, Breite b = h − 3 mm). */
export interface Raendel { D: number; h: number; l: number; M: 8 | 10 | 12; p: number }
export const SCHRAUBEN: Raendel[] = [
  { D: 24, h: 8, l: 40, M: 10, p: 0.8 },
  { D: 18, h: 8, l: 32, M: 8, p: 0.6 },
  { D: 30, h: 10, l: 45, M: 12, p: 0.8 },
];
/** Gewindezapfen in der Ansicht: Freistich am Bund (xb), Gewinde bis zur Stirnfläche (xe). dir = Richtung vom Bund weg. */
function zapfen(s: S, xb: number, xe: number, y: number, k: number, M: 8 | 10 | 12, breitGrund = false) {
  const f = freistichAussen(M), dir = Math.sign(xe - xb), rm = (M / 2) * k, rf = (f.dg / 2) * k, rk = ((M - 1.2269 * REGEL_TB[M].P) / 2) * k;
  const xa = xb + dir * f.g * k, xg = xa + (dir * (rm - rf)) / Math.tan(Math.PI / 6), c = (rm - rk) * 1.05, r = f.r * k;
  for (const v of [-1, 1]) {
    const Y = (t: number) => y + v * t;
    s.append(el('path', { d: `M${xb},${Y(rf + r)}Q${xb},${Y(rf)} ${xb + dir * r},${Y(rf)}L${xa},${Y(rf)}L${xg},${Y(rm)}L${xe - dir * c},${Y(rm)}L${xe},${Y(rm - c)}L${xe},${y}`, fill: 'none', stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round' }));
    line(s, xg - dir * ((rm - rk) / Math.tan(Math.PI / 6)), Y(rk), xe, Y(rk), { 'stroke-width': breitGrund ? K + 0.6 : LB.schmal });
  }
  breit(s, xg, y - rm, xg, y + rm);
  breit(s, xe - dir * c, y - rm, xe - dir * c, y + rm);
  return { xa, xg, rm, rf, rk };
}

export interface RaendelOpt { falsch?: boolean; ohneMasse?: boolean; rahmen?: 'raendel' | 'freistich' | 'hilf' | 'gewinde' }
/** Rändelschraube in der Ansicht mit allen Massen. falsch = drei eingebaute Fehler (Gewindelinie, Masskette, ⌀-Zeichen). */
export function raendelschraube(g: Raendel, o: RaendelOpt = {}) {
  const k = 368 / (g.h + g.l), x0 = 134, R = (g.D / 2) * k, y = 118 + R, X = (x: number) => x0 + x * k;
  const s = blatt(y + R + 160, 'Rändelschraube, Ansicht');
  const xb = X(g.h), xe = X(g.h + g.l);
  // Rändel Typ B: gekreuzte Linien, breite Volllinie (Oberflächenstruktur)
  const xa = X(2), xr = X(g.h - 1), n = Math.round((2 * R) / 13), dy = (2 * R) / n, bw = xr - xa, st = dy * 2;
  const id = `${s.getAttribute('data-mid')}kn`;
  s.querySelector('defs')!.append(el('clipPath', { id }, el('rect', { x: xa, y: y - R, width: bw, height: 2 * R })));
  let d = '';
  for (let i = -6; i <= n + 6; i++) { const yy = y - R + i * dy; d += `M${xa},${yy}l${bw},${st}M${xa},${yy}l${bw},${-st}`; }
  s.append(el('path', { d, stroke: C.INK, 'stroke-width': 1.5, fill: 'none', 'clip-path': `url(#${id})` }));
  zug(s, [[x0, y], [x0, y - R + 2 * k], [xa, y - R], [xr, y - R], [xb, y - R + k], [xb, y + R - k], [xr, y + R], [xa, y + R], [x0, y + R - 2 * k], [x0, y]]);
  breit(s, xa, y - R, xa, y + R); breit(s, xr, y - R, xr, y + R);
  const zp = zapfen(s, xb, xe, y, k, g.M, o.falsch);
  mitte(s, x0 - 14, y, xe + 14, y);
  const f = freistichAussen(g.M), fText = `⌀${zk(f.dg)} h13×${zk(f.g)}×R${zk(f.r)}`;
  const yd = [y + R + 34, y + R + 66, y + R + 104, y + R + 140];
  if (!o.ohneMasse) {
    hin(s, (xa + xr) / 2, y - R, xb + 12, 40, `ISO 13444-B p${zk(g.p)}`);
    hin(s, (xb + zp.xa) / 2 + 3, y - zp.rf, xb + 62, 82, fText);
    line(s, xa, y - R, x0 - 50, y - R); line(s, xa, y + R, x0 - 50, y + R);
    line(s, x0 - 44, y - R, x0 - 44, y + R, pfeile(s));
    const grp = el('g', { transform: `rotate(-90 ${x0 - 50} ${y})` });
    const t = o.falsch ? String(g.D) : `⌀${g.D}`, w = weite(t) + 8 + weite('+0,6');
    s.append(grp);
    const alt = s.lastElementChild!;
    zahl(s, x0 - 50 - w / 2, y, { n: t, o: '+0,6', u: '0' });
    while (alt.nextSibling) alt.append(alt.nextSibling);
    mV(s, y - zp.rm, y + zp.rm, xe + 46, `M${g.M}`, xe - 6);
    mH(s, x0, xa, yd[0], '2×45°', y + R - 2 * k, y + R, 'l');
    mH(s, xr, xb, yd[1], '1×45°', y + R, y + R - k, 'r');
    mH(s, x0, xb, yd[2], o.falsch ? String(g.h) : `(${g.h})`, yd[0], yd[1]);
    mH(s, xb, xe, yd[2], String(g.l), yd[1], y + zp.rm - 6);
    mH(s, x0, xe, yd[3], String(g.h + g.l), yd[2], yd[2]);
  }
  if (o.rahmen === 'raendel') hervor(s, xb + 10, 16, 178, 30);
  if (o.rahmen === 'freistich') hervor(s, xb + 60, 58, weite(fText) + 14, 30);
  if (o.rahmen === 'gewinde') for (const v of [-1, 1]) hervor(s, zp.xg + 6, y + (v * (zp.rm + zp.rk)) / 2 - 12, xe - zp.xg - 20, 24);
  if (o.rahmen === 'hilf') hervor(s, x0 + 1, yd[2] - 26, xb - x0 - 2, 30);
  const orte = { x0, xb, xe, y, R, yd, rm: zp.rm, rk: zp.rk, xg: zp.xg, xd: x0 - 50, xM: xe + 40, kx: xb + 12, fText };
  return { s, orte };
}

// ================================================================= Haltebolzen (K1119)

/** D Rundstahl, sw Schlüsselweite, l1/l2/l3 Zapfen links, Schaft, Zapfen rechts, M Gewinde beidseitig. */
export interface Halter { D: number; sw: number; l1: number; l2: number; l3: number; M: 8 | 10 | 12 }
export const HALTER: Halter[] = [
  { D: 16, sw: 13, l1: 14, l2: 58, l3: 16, M: 10 },
  { D: 20, sw: 17, l1: 16, l2: 66, l3: 20, M: 12 },
  { D: 14, sw: 11, l1: 12, l2: 50, l3: 14, M: 8 },
];
/** Sichtbare Höhe der Schlüsselfläche in der Ansicht. */
export const flaechenHoehe = (h: Halter) => 2 * Math.sqrt((h.D / 2) ** 2 - (h.sw / 2) ** 2);

export type QArt = 'richtig' | 'waagrecht' | 'eine' | 'vier';
/** Querschnitt mit Abflachungen. */
function querschnitt(s: S, cx: number, cy: number, k: number, h: Halter, art: QArt) {
  const R = (h.D / 2) * k, a = (h.sw / 2) * k, q = Math.sqrt(R * R - a * a), hat = schraffur(s, `q${Math.round(cx)}${Math.round(cy)}`);
  const ll = art === 'richtig' || art === 'vier' || art === 'eine', rr = art === 'richtig' || art === 'vier', ob = art === 'waagrecht' || art === 'vier';
  s.append(el('circle', { cx, cy, r: R, fill: hat, stroke: C.INK, 'stroke-width': K }));
  const kappe = (d: string) => s.append(el('path', { d, fill: '#fff', stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round' }));
  if (rr) kappe(`M${cx + a},${cy - q}A${R},${R} 0 0 1 ${cx + a},${cy + q}Z`);
  if (ll) kappe(`M${cx - a},${cy - q}A${R},${R} 0 0 0 ${cx - a},${cy + q}Z`);
  if (ob) { kappe(`M${cx - q},${cy - a}A${R},${R} 0 0 1 ${cx + q},${cy - a}Z`); kappe(`M${cx - q},${cy + a}A${R},${R} 0 0 0 ${cx + q},${cy + a}Z`); }
  mitte(s, cx - R - 12, cy, cx + R + 12, cy); mitte(s, cx, cy - R - 12, cx, cy + R + 12);
}

export interface HalterOpt { masse?: boolean; quer?: boolean; wahl?: QArt[]; hoehe?: string; hilf?: string; roh?: boolean; rahmen?: 'kreuz' | 'hilf'; nur?: QArt }
/** Haltebolzen: Ansicht mit Schlüsselfläche (Diagonalkreuz), darunter der Querschnitt oder vier zur Auswahl. */
export function haltebolzen(h: Halter, o: HalterOpt = {}): S {
  const L = h.l1 + h.l2 + h.l3, k = 400 / L, R = (h.D / 2) * k, x0 = 124, y = (o.masse ? 170 : 64) + R, X = (x: number) => x0 + x * k;
  const yq = y + R + 92 + R;
  const s = blatt(o.wahl ? y + R + 218 : o.quer ? yq + R + 62 : y + R + 90, 'Haltebolzen, Ansicht mit Schlüsselfläche');
  const xa = X(h.l1), xb = X(h.l1 + h.l2), f1 = X(h.l1 + 3), fw = 8 * k, f2 = f1 + fw, fh = (flaechenHoehe(h) / 2) * k, xm = (f1 + f2) / 2;
  s.append(el('rect', { x: xa, y: y - R, width: xb - xa, height: 2 * R, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  const z1 = zapfen(s, xa, X(0), y, k, h.M);
  zapfen(s, xb, X(L), y, k, h.M);
  s.append(el('rect', { x: f1, y: y - fh, width: fw, height: 2 * fh, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  line(s, f1, y - fh, f2, y + fh); line(s, f1, y + fh, f2, y - fh);
  mitte(s, X(0) - 14, y, X(L) + 14, y);
  // Schnittverlauf durch die Schlüsselfläche, Blick nach rechts, ohne Buchstaben (Querschnitt in der Verlängerung)
  const yo = y - R - 22, yu = y + R + 24;
  for (const yy of [yo, yu]) { line(s, xm, yy - 9, xm, yy + 9, { 'stroke-width': K + 0.6 }); schnittpfeil(s, xm, yy, 1, 0); }
  mitte(s, xm, yo + 9, xm, y - R + 2); mitte(s, xm, y + R - 2, xm, yu - 9);
  if (o.roh) oSym(s, X(h.l1 + h.l2 * 0.6), y - R, { art: 'spanlos', lang: false });
  if (o.quer) {
    mitte(s, xm, yu + 9, xm, yq - R - 6);
    querschnitt(s, xm, yq, k, h, 'richtig');
    const a = (h.sw / 2) * k, q = Math.sqrt(R * R - a * a);
    mH(s, xm - a, xm + a, yq + R + 34, `${h.sw} h13`, yq + q, yq + q, 'r');
  }
  if (o.wahl) o.wahl.forEach((a, i) => {
    const cx = 110 + i * 140, cy = y + R + 118, kq = 46 / (h.D / 2);
    querschnitt(s, cx, cy, kq, h, a);
    buchstabe(s, cx, cy + 82, 'ABCD'[i], 22);
    if (o.nur === a) hervor(s, cx - 62, cy - 62, 124, 152);
  });
  if (o.masse) {
    const yk = y - R - 62, yl = 54;
    mH(s, X(0), xa, yk, { n: String(h.l1), o: '+0,5', u: '0' }, y - z1.rm + 6, y - R, 'L');
    line(s, xa, yk, xb, yk, pfeile(s)); zahl(s, (xa + xb) / 2 - weite(`${h.l2} ±1`) / 2, yk - 6, `${h.l2} ±1`);
    mH(s, xb, X(L), yk, { n: String(h.l3), o: '+0,5', u: '0' }, y - R, y - z1.rm + 6, 'R');
    mH(s, X(0), X(L), yl, o.hilf ?? `(${L})`, yk, yk);
    if (o.rahmen === 'hilf') hervor(s, X(L / 2) - 34, yl - 26, 68, 30);
  }
  if (o.masse || o.hoehe) {
    const xd = X(L) + 44, rm = z1.rm;
    mV(s, y - rm, y + rm, xd, `M${h.M}`, X(L) - 6);
  }
  if (o.hoehe) {
    // Höhe der Schlüsselfläche rechts neben der Fläche bemasst
    const xh = f2 + 40;
    line(s, f2, y - fh, xh + 6, y - fh); line(s, f2, y + fh, xh + 6, y + fh);
    line(s, xh, y - fh, xh, y + fh, pfeile(s));
    s.append(el('rect', { x: xh + 5, y: y - 12, width: weite(o.hoehe) + 6, height: 24, fill: '#fff' }));
    zahl(s, xh + 8, y + 6, o.hoehe);
  }
  if (o.masse) {
    const xd = 62;
    line(s, xa, y - R, xd - 6, y - R); line(s, xa, y + R, xd - 6, y + R);
    line(s, xd, y - R, xd, y + R, pfeile(s));
    txt(s, xd - 6, y, `⌀${h.D} h11`, { 'text-anchor': 'middle', fill: C.L, 'font-size': FS, transform: `rotate(-90 ${xd - 6} ${y})` });
  }
  if (o.rahmen === 'kreuz') hervor(s, f1 - 6, y - fh - 6, fw + 12, 2 * fh + 12);
  return s;
}

// ================================================================= Lasche und Gelenk (K1120)

/** t Dicke, d Bohrung, e halber Lochabstand, L Länge, B Breite, c Fase. */
export interface Lasche { t: number; d: number; e: number; L: number; B: number; c: number }
export const LASCHEN: Lasche[] = [
  { t: 8, d: 10, e: 16, L: 54, B: 18, c: 4 },
  { t: 6, d: 8, e: 14, L: 46, B: 16, c: 3 },
  { t: 10, d: 12, e: 20, L: 68, B: 22, c: 6 },
];
/** Lasche in zwei Ansichten: oben die Draufsicht auf die Fläche, unten die Seitenansicht mit Teilschnitt. */
export function laschenblatt(g: Lasche, o: { rahmen?: 'eben' | 'ted' | 'dicke' } = {}): S {
  const k = 290 / g.L, x0 = 180, X = (x: number) => x0 + x * k, H = g.B * k, y1 = 96, ym = y1 + H / 2, y2 = y1 + H, r = (g.d / 2) * k;
  const xl = X(g.L / 2 - g.e), xr = X(g.L / 2 + g.e), c = g.c * k, xc = X(g.L / 2);
  const yo = y2 + 186, T = g.t * k, yu = yo + T;
  const s = blatt(yu + 104, 'Lasche in zwei Ansichten');
  flaeche(s, [[x0, y1 + c], [x0 + c, y1], [X(g.L) - c, y1], [X(g.L), y1 + c], [X(g.L), y2 - c], [X(g.L) - c, y2], [x0 + c, y2], [x0, y2 - c]], '#fff', K);
  for (const x of [xl, xr]) {
    s.append(el('circle', { cx: x, cy: ym, r, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
    mitte(s, x, ym - r - 11, x, ym + r + 11);
  }
  mitte(s, x0 - 14, ym, X(g.L) + 14, ym); mitte(s, xc, y1 - 12, xc, y2 + 12);
  mH(s, x0, X(g.L), 28, String(g.L), y1 + c);
  mH(s, x0, x0 + c, 62, `4× ${g.c}×45°`, y1 + c, y1, 'r');
  mV(s, y1, y2, x0 - 64, String(g.B), x0 + c);
  bezug(s, x0 - 42, y1, 'C', 'up', 8);
  bezug(s, X(g.L), 28, 'B', 'right', 12);
  const yt = y2 + 46;
  mH(s, xl, xc, yt, { ted: String(g.e) }, ym + r + 11, y2 + 12); mH(s, xc, xr, yt, { ted: String(g.e) }, y2 + 12, ym + r + 11);
  // Seitenansicht: links aufgebrochen, rechts verdeckte Bohrung
  const hat = schraffur(s, 'la'), br = xl + r + 24;
  flaeche(s, [[x0, yo], [xl - r, yo], [xl - r, yu], [x0, yu]], hat);
  const bruch: P[] = [[br + 2, yo], [br - 2, yo + T * 0.35], [br + 1.5, yo + T * 0.7], [br - 1, yu]];
  flaeche(s, [[xl + r, yu], [xl + r, yo], ...bruch], hat);
  zug(s, bruch, LB.schmal);
  s.append(el('rect', { x: x0, y: yo, width: X(g.L) - x0, height: T, fill: 'none', stroke: C.INK, 'stroke-width': K }));
  breit(s, xl - r, yo, xl - r, yu); breit(s, xl + r, yo, xl + r, yu);
  breit(s, X(g.L) - c, yo, X(g.L) - c, yu);
  verdeckt(s, xr - r, yo, xr - r, yu); verdeckt(s, xr + r, yo, xr + r, yu);
  mitte(s, xl, yo - 11, xl, yu + 11); mitte(s, xr, yo - 11, xr, yu + 11);
  // Bohrung mit Position, Dicke, Bezug A, Ebenheit
  const yb = yo - 50;
  const fr = indikator(s, 14, yb - 15, [z('position', '0,05', ['A', 'B', 'C'], { zone: '⌀' })]);
  zahl(s, 16, yb - 22, `2× ⌀${g.d} P9`);
  line(s, xl - r, yo, xl - r, yb - 6); line(s, xl + r, yo, xl + r, yb - 6); line(s, xl - r, yb, xl + r, yb);
  if (fr.x + fr.w < xl - r - 14) hinweislinie(s, [[fr.x + fr.w, yb], [xl - r, yb]]);
  line(s, xl + r + 24, yb, xl + r, yb, { 'marker-end': ref(s, 'D') });
  mVk2(s, yo, yu, x0 - 62, `${g.t} h11`, x0);
  bezug(s, x0 + 18, yu, 'A', 'down', 14);
  indikator(s, xr - 46, yu + 36, [z('ebenheit', '0,1')]);
  hinweislinie(s, [[xr - 46, yu + 51], [xc + 20, yu + 51], [xc + 20, yu]]);
  if (o.rahmen === 'eben') hervor(s, xr - 52, yu + 30, 90, 42);
  if (o.rahmen === 'ted') hervor(s, xl - 4, yt - 28, xr - xl + 8, 36);
  if (o.rahmen === 'dicke') hervor(s, x0 - 86, yo - 26, 34, T + 100);
  return s;
}
/** Kleines senkrechtes Mass mit Pfeilen von aussen, Zahl von rechts lesbar auf der Verlängerung unten. */
function mVk2(s: S, y1: number, y2: number, x: number, t: string, xa: number) {
  const w = weite(t) + 18;
  line(s, xa, y1, x - 6, y1); line(s, xa, y2, x - 6, y2); line(s, x, y1, x, y2);
  line(s, x, y1 - 24, x, y1, { 'marker-end': ref(s, 'D') });
  line(s, x, y2 + w, x, y2, { 'marker-end': ref(s, 'D') });
  txt(s, x - 6, y2 + w, t, { fill: C.L, 'font-size': FS, transform: `rotate(-90 ${x - 6} ${y2 + w})` });
}

/** Gelenk im Schnitt: Lasche im Schlitz des Gabelbolzens, Zylinderstift durch beide. */
export function gelenk(g: Lasche, o: { ohneText?: boolean; hebe?: 'lasche' | 'bolzen' } = {}): S {
  const D = g.t === 10 ? 25 : 20, k = 7.2 * (20 / D), y = 156, R = (D / 2) * k, b = (g.t / 2) * k, r = (g.d / 2) * k, xs = 300, x0 = xs - g.d * k, x1 = xs + 1.5 * g.d * k;
  const s = blatt(330, 'Gelenk im Schnitt: Gabelbolzen, Lasche und Zylinderstift');
  const h1 = schraffur(s, 'gb', 45, 9), h2 = schraffur(s, 'gl', -45, 6), xe = x1 + 74;
  // Lasche, links abgebrochen
  const xa = x0 - 96, sp = 1.6; // Spiel im Bild vergrössert
  const bruch: P[] = [[xa + 3, y - b + sp], [xa - 3, y - b * 0.35], [xa + 3, y + b * 0.35], [xa - 2, y + b - sp]];
  flaeche(s, [...bruch, [xs + 11 * k * (g.d / 10), y + b - sp], [xs + 11 * k * (g.d / 10), y - b + sp]], h2);
  zug(s, [bruch[0], [xs + 11 * k * (g.d / 10), y - b + sp], [xs + 11 * k * (g.d / 10), y + b - sp], bruch[3]]);
  zug(s, bruch, LB.schmal);
  // Gabelbolzen, rechts abgebrochen
  const br: P[] = [[xe + 4, y - R], [xe - 4, y - R * 0.5], [xe + 4, y], [xe - 3, y + R * 0.5], [xe + 3, y + R]];
  const um: P[] = [[x0, y - b], [x0, y - R + 2 * k], [x0 + 2 * k, y - R], ...br, [x0 + 2 * k, y + R], [x0, y + R - 2 * k], [x0, y + b], [x1, y + b], [x1, y - b]];
  flaeche(s, um, h1);
  zug(s, [br[4], ...um.slice(8), um[0], um[1], um[2], br[0]]);
  zug(s, br, LB.schmal);
  // Stift: Normteil, nicht längs geschnitten
  const n = 16, bogen = (v: number) => [...Array(n + 1)].map((_, i): P => { const t = -g.d / 2 + (g.d * i) / n; return [xs + t * k, y + v * Math.sqrt((D / 2) ** 2 - ((g.d / 2) ** 2 - t * t)) * k]; });
  flaeche(s, [[xs - r, y - R - 2], [xs + r, y - R - 2], [xs + r, y + R + 2], [xs - r, y + R + 2]], '#fff');
  zug(s, bogen(-1)); zug(s, bogen(1));
  const c = 1.4 * k, q = R - 2 * k;
  flaeche(s, [[xs - r, y - q + c], [xs - r + c * 0.4, y - q], [xs + r - c * 0.4, y - q], [xs + r, y - q + c], [xs + r, y + q - c], [xs + r - c * 0.4, y + q], [xs - r + c * 0.4, y + q], [xs - r, y + q - c]], '#fff', K);
  for (const v of [-1, 1]) {
    breit(s, xs - r, y + v * (q - c), xs + r, y + v * (q - c));
    breit(s, xs - r, y + v * (q - c), xs - r, y + v * R); breit(s, xs + r, y + v * (q - c), xs + r, y + v * R);
  }
  mitte(s, xs, y - R - 14, xs, y + R + 14); mitte(s, xa - 14, y, xe + 14, y);
  if (!o.ohneText) {
    const f = (x: number, yy: number, zx: number, zy: number, t: string, links = false) => {
      line(s, x, yy, zx, zy, { stroke: C.L, 'stroke-width': 1.2 }); s.append(el('circle', { cx: zx, cy: zy, r: 2.8, fill: C.L }));
      txt(s, links ? x - 4 : x + 4, yy + 6, t, { 'font-size': FS + 1, fill: C.L, ...(links ? { 'text-anchor': 'end' } : {}) });
    };
    f(xs + 60, y - R - 34, xs + 4, y - q + 14, `Stift ⌀${g.d} m6`);
    f(xs + 60, y + R + 34, xs + r + 12, y + R - 12, `Gabelbolzen ⌀${g.d} E7`);
    f(xs - r - 60, y + R + 34, xs - r - 14, y + b * 0.5, `Lasche ⌀${g.d} P9`, true);
  }
  if (o.hebe === 'lasche') hervor(s, xs - r - 9, y - b, 2 * r + 18, 2 * b);
  if (o.hebe === 'bolzen') { hervor(s, xs - r - 9, y - R - 4, 2 * r + 18, R - b + 2); hervor(s, xs - r - 9, y + b + 2, 2 * r + 18, R - b + 2); }
  return s;
}

/** Dickste Lasche mit voller Ebenheitsabweichung, Krümmung stark übertrieben: örtliche Dicke t, Zone 0,1, Platzbedarf t + 0,1. */
export function laschenKrumm(t: number, platz = `${t} + 0,1`): S {
  const s = blatt(236, 'Krumme Lasche zwischen zwei Ebenen, übertrieben gezeichnet');
  const x1 = 150, x2 = 470, T = 92, h = 36, yu = 188, n = 24;
  const bogen = (dy: number) => [...Array(n + 1)].map((_, i): P => { const u = i / n; return [x1 + (x2 - x1) * u, yu - dy - 4 * h * u * (1 - u)]; });
  const unten = bogen(0), oben = bogen(T);
  flaeche(s, [...oben, ...unten.slice().reverse()], schraffur(s, 'kr'), K);
  mV(s, yu - T, yu, x1 - 46, String(t), x1);
  mV(s, yu - h, yu, x2 + 46, '0,1', (x1 + x2) / 2, x2);
  mV(s, yu - T - h, yu, x2 + 96, platz, (x1 + x2) / 2, x2);
  txt(s, (x1 + x2) / 2, 224, 'Krümmung stark übertrieben', { 'text-anchor': 'middle', 'font-size': FS, fill: C.GRAU });
  return s;
}

/** Gabelbolzen von links mit dem rechtwinkligen Dreieck für die Zinkenbreite oder den Durchdringungsbogen. */
export function gabelVonLinks(g: Gabel, art: 'zinken' | 'bogen'): S {
  const s = blatt(316, 'Gabelbolzen von links mit rechtwinkligem Dreieck');
  const k = 236 / g.D, x = 320, y = 158, R = (g.D / 2) * k, b = (g.b / 2) * k, d = (g.d / 2) * k, w = zinken(g) * k, h = Math.sqrt(R * R - d * d);
  const rf = R - 2 * k, wf = Math.sqrt(rf * rf - b * b);
  s.append(el('circle', { cx: x, cy: y, r: R, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  for (const v of [-1, 1]) {
    s.append(el('path', { d: `M${x - wf},${y + v * b}A${rf},${rf} 0 0 ${v < 0 ? 1 : 0} ${x + wf},${y + v * b}`, fill: 'none', stroke: C.INK, 'stroke-width': K }));
    breit(s, x - w, y + v * b, x + w, y + v * b);
    for (const q of [-1, 1]) verdeckt(s, x + q * d, y + v * b, x + q * d, y + v * h);
  }
  mitte(s, x - R - 14, y, x + R + 14, y); mitte(s, x, y - R - 14, x, y + R + 14);
  const L = { fill: C.L, 'font-size': FS };
  const dreieck = (pts: P[]) => s.append(el('path', { d: pfad(pts, true), fill: C.L, 'fill-opacity': 0.14, stroke: C.L, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
  if (art === 'zinken') {
    dreieck([[x, y], [x, y - b], [x + w, y - b]]);
    txt(s, x - 8, y - b / 2 + 6, `b/2 = ${zk(g.b / 2)}`, { ...L, 'text-anchor': 'end' });
    txt(s, x + w * 0.5, y + 24, `D/2 = ${zk(g.D / 2)}`, { ...L, 'text-anchor': 'middle' });
    line(s, x + w, y - b, x + w, y - R - 6); line(s, x, y - R - 6, x, y - R + 4);
    line(s, x, y - R, x + w, y - R, pfeile(s)); txt(s, x + w * 0.62, y - R - 6, 'w/2', { ...L, 'text-anchor': 'middle' });
  } else {
    dreieck([[x, y], [x + d, y], [x + d, y - h]]);
    txt(s, x + 8, y + 24, `d/2 = ${zk(g.d / 2)}`, L);
    line(s, x - R - 12, y - R + 14, x + d * 0.6, y - h * 0.6, { stroke: C.L, 'stroke-width': 1.2 }); s.append(el('circle', { cx: x + d * 0.6, cy: y - h * 0.6, r: 2.8, fill: C.L }));
    txt(s, x - R - 16, y - R + 20, `D/2 = ${zk(g.D / 2)}`, { ...L, 'text-anchor': 'end' });
    const xm = x + R + 40;
    line(s, x + d, y - h, xm + 6, y - h); line(s, x, y - R, xm + 6, y - R); line(s, xm, y - h, xm, y - R);
    line(s, xm, y - R - 24, xm, y - R, { 'marker-end': ref(s, 'D') }); line(s, xm, y - h + 24, xm, y - h, { 'marker-end': ref(s, 'D') });
    txt(s, xm + 12, y - (R + h) / 2 + 6, 'Tiefe', L);
  }
  return s;
}

/** Schriftfeld (vereinfacht) mit den Angaben darüber. */
export function kopf(o: { name: string; werkstoff: string; nr: string; spanend?: boolean; rahmen?: 'nr' | 'werkstoff' | 'schicht'; gut?: string }): S {
  const s = blatt(300, `Schriftfeld: ${o.name}`);
  // Lasche aus Flachstahl: gezogene Flächen bleiben roh (S. 543). Gabelbolzen: rundum bearbeitet, Ra 6,3 (S. 540).
  oSym(s, 60, 78, { ...(o.spanend ? { art: 'spanend', ra: 'Ra 6,3' } : { art: 'spanlos' }), verf: 'DIN 50938-Fe//A/T2', w: 52, fs: 18, k: 4 });
  txt(s, 330, 52, 'Tolerierung ISO 8015', { 'font-size': 18 });
  txt(s, 330, 80, 'Allgemeintoleranzen ISO 2768-mK', { 'font-size': 18 });
  const zeile = (y: number, h: number, k: string, t: string, fs = 24) => {
    txt(s, 34, y + 21, k, { 'font-size': 17, fill: C.GRAU }); txt(s, 34, y + h - 12, t, { 'font-size': fs });
    line(s, 24, y, 616, y, { 'stroke-width': K });
  };
  zeile(110, 62, 'Werkstoff / Werkstoff-Nr.', `${o.werkstoff} / ${o.gut ?? o.nr}`);
  const wb = o.werkstoff.length * 14.7; // Breite des Kurznamens
  zeile(172, 66, 'Titel, Zusätzlicher Titel', o.name, 26);
  zeile(238, 0, '', '');
  s.append(el('rect', { x: 24, y: 110, width: 592, height: 172, fill: 'none', stroke: C.INK, 'stroke-width': K }));
  txt(s, 34, 268, 'Übungsblatt', { 'font-size': 20 });
  txt(s, 420, 268, 'Format A4', { 'font-size': 18 });
  line(s, 400, 238, 400, 282, { 'stroke-width': K });
  if (o.rahmen === 'nr') hervor(s, 34 + wb + 23, 135, 88, 33);
  if (o.rahmen === 'werkstoff') hervor(s, 28, 135, wb + 11, 33);
  if (o.rahmen === 'schicht') hervor(s, 78, 10, 186, 30);
  return s;
}
