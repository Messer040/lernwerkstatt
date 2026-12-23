// Bilder für das Paket «Gussteil: roh und bearbeitet». Eigene Teile: Lagerbock, Zapfen, Kipphebel, Deckel.
// Darstellung nach Normen-Auszug 2022 S. 532–539 und 560/561. Referenz: K1111–K1116, K1097, K1098 (nichts nachgezeichnet).
// Teilungsebene und Formschräge nach NA 2.15 (ISO 10135), Fig. 152 und 155.
import { C, LB, MASS, blatt, el, gross, line, massH, massV, ref, txt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator, kreisBuchstabe, symbol as gps } from '../../../core/draw/gps';
import { kantenEcke, kantenSymbol } from '../../../core/draw/werkstueck';
import { z } from '../../../core/gps';
import { symbol as oSym } from '../oberflaeche/bilder';
import { ORANGE, hervor, marke, mitte, schraffur, verdeckt, zweipunkt } from '../zeichnungen-lesen/bilder';

type S = SVGSVGElement;
type P2 = [number, number];
const B = LB.breit, FS = 16.5;

// ---------------------------------------------------------------- Bausteine

/** Linienzug mit Rundungen: jeder Punkt [x, y, r]. */
function zug(p: [number, number, number][], zu = false): string {
  const n = p.length, teile: string[] = [];
  for (let i = 0; i < n; i++) {
    const [x, y, r] = p[i], a = p[(i - 1 + n) % n], b = p[(i + 1) % n];
    if (!r || (!zu && (i === 0 || i === n - 1))) { teile.push(`${x},${y}`); continue; }
    const la = Math.hypot(a[0] - x, a[1] - y), lb = Math.hypot(b[0] - x, b[1] - y);
    const ua: P2 = [(a[0] - x) / la, (a[1] - y) / la], ub: P2 = [(b[0] - x) / lb, (b[1] - y) / lb];
    const w = Math.acos(ua[0] * ub[0] + ua[1] * ub[1]), t = r / Math.tan(w / 2);
    const dreh = ua[0] * ub[1] - ua[1] * ub[0] < 0 ? 1 : 0;
    teile.push(`${x + ua[0] * t},${y + ua[1] * t} A${r},${r} 0 0 ${dreh} ${x + ub[0] * t},${y + ub[1] * t}`);
  }
  return `M${teile.join(' L')}${zu ? ' Z' : ''}`;
}
const pfad = (s: S, d: string, fill = '#fff') =>
  s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': B, 'stroke-linejoin': 'round' }));

/** Theoretisch genaues Mass im Rahmen, gedreht um die Mitte. */
function ted(s: S, x: number, y: number, t: string, dreh = 0) {
  const w = t.length * 9.6 + 9, g = el('g', { transform: `rotate(${dreh} ${x} ${y})` });
  g.append(el('rect', { x: x - w / 2, y: y - 10.5, width: w, height: 21, fill: '#fff', stroke: C.INK, 'stroke-width': 1.1 }));
  const e = el('text', { x, y: y + 5.8, 'text-anchor': 'middle', 'font-size': FS, fill: C.L });
  e.textContent = t;
  g.append(e);
  s.append(g);
}
const tedV = (s: S, y1: number, y2: number, x: number, t: string, xa: number) => { massV(s, y1, y2, x, '', xa); ted(s, x - 13, (y1 + y2) / 2, t, -90); };
const tedH = (s: S, x1: number, x2: number, y: number, t: string, ya: number, yb?: number) => { massH(s, x1, x2, y, '', ya, yb); ted(s, (x1 + x2) / 2, y - 13, t); };

/** Teilungsebene: schmale Volllinie von x1 bis x2, Raute mit M, Neigungssymbol mit Angabe (NA Fig. 152/3, 155/2). */
export function teilung(s: S, x1: number, x2: number, y: number, xDreieck: number, o: { oben?: string; unten?: string } = {}) {
  const r = 9, xr = x1 + 24;
  line(s, x1, y, xr - r, y); line(s, xr + r, y, xDreieck, y); line(s, xDreieck + 9, y, x2, y);
  s.append(el('polygon', { points: `${xr - r},${y} ${xr},${y - r} ${xr + r},${y} ${xr},${y + r}`, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
  txt(s, x1 + 6, y - 7, 'M', { 'font-size': FS, 'text-anchor': 'middle' });
  s.append(el('polygon', { points: `${xDreieck},${y - 13} ${xDreieck + 9},${y} ${xDreieck},${y + 13}`, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
  if (o.oben) txt(s, xDreieck + 13, y - 6, o.oben, { 'font-size': FS });
  if (o.unten) txt(s, xDreieck + 13, y + 18, o.unten, { 'font-size': FS });
}

/** Masse mit eingekreistem Buchstaben, z. B. «⌀36 H7 Ⓔ». */
function mitKreis(s: S, x: number, y: number, t: string, k?: string) {
  txt(s, x, y, t, { 'font-size': FS, fill: C.L });
  if (k) kreisBuchstabe(s, k, x + t.length * 9.1 + 11, y - 6, 8.6);
}

// ---------------------------------------------------------------- Lagerbock (Vorderansicht und Draufsicht)

/** Masse des fertigen Lagerbocks in mm. zF, zN, zB = Zugabe am Fuss, je Nabenstirnseite, je Seite der Bohrung. */
export interface BockMass { H: number; D: number; b: number; zF: number; zN: number; zB: number }
/** feste Masse: Fuss 120 × 60 × 14, Nabe R26, Schraubenlöcher ⌀11 im Abstand 90 */
export const FUSS = { L: 120, T: 60, h: 14, R: 26, a: 90, d: 11 } as const;
export const MUSTER: BockMass = { H: 60, D: 36, b: 40, zF: 3, zN: 3, zB: 3 };
export const rohH = (m: BockMass) => m.H + m.zF;
export const rohB = (m: BockMass) => m.b + 2 * m.zN;
export const rohD = (m: BockMass) => m.D - 2 * m.zB;

export type Flaeche = 'unten' | 'bohrung' | 'stirn' | 'loch' | 'fussoben' | 'mantel' | 'fussseite';
export interface BockOpt {
  m: BockMass;
  /** Text statt der Masszahl, z. B. { H: '?' } */
  t?: Partial<Record<'H' | 'D' | 'b' | 'h', string>>;
  /** Formschräge an der Teilungsebene */
  schraege?: string;
  /** Angaben beim Schriftfeld darunter */
  angaben?: boolean;
  /** Fehler für die Suchaufgabe (nur roh) */
  falsch?: boolean;
  /** Rohkontur am Fuss als Strich-Zweipunktlinie (nur fertig) */
  rohkontur?: boolean;
  flaechen?: Flaeche[];
  ohneMasse?: boolean;
  /** ohne Masse, aber mit Oberflächensymbolen */
  nurRa?: boolean;
  grad?: number;
}
const k = 2.4, cx = 310, y0 = 262, yt = 446;
export const BOCK = { cx, y0, yt, k, yAng: yt + 130 } as const;

const ORT: Record<Flaeche, [P2, P2]> = {
  unten: [[290, y0 + 46], [270, y0]],
  bohrung: [[250, 40], [cx - 18, 0]],
  stirn: [[385, yt - 92], [cx + 40, 0]],
  loch: [[90, yt - 92], [cx - 45 * k, yt]],
  fussoben: [[120, y0 - 88], [226, y0 - FUSS.h * k]],
  mantel: [[400, 40], [cx + 26 * k * 0.8, 0]],
  fussseite: [[520, y0 - 60], [cx + 60 * k, y0 - 16]],
};

/** Lagerbock als Rohteil (Guss) oder Fertigteil. */
export function bock(zustand: 'roh' | 'fertig', o: BockOpt): S {
  const roh = zustand === 'roh', { m } = o, t = o.t ?? {}, mm = !o.ohneMasse && !o.nurRa;
  const s = blatt(o.angaben ? 760 : 620, roh ? 'Lagerbock, Rohteil' : 'Lagerbock, Fertigteil');
  const X = (v: number) => cx + v * k, Z = (v: number) => y0 - v * k, Y = (v: number) => yt + v * k;
  const { L, T, h, R, a } = FUSS, zF = roh ? m.zF : 0, b = roh ? rohB(m) : m.b, D = roh ? rohD(m) : m.D, r = 3 * k, ax = Z(m.H);
  // Vorderansicht: Fuss, Ständer, Nabe
  const halb = (v: 1 | -1): [number, number, number][] => [[X(v * L / 2), Z(-zF), roh ? r : 0], [X(v * L / 2), Z(h), r], [X(v * R), Z(h), r], [X(v * R), ax, 0]];
  const links = zug([[X(0), Z(-zF), 0], ...halb(-1)]), rechts = zug([...halb(1).reverse(), [X(0), Z(-zF), 0]]);
  pfad(s, `${links} A${R * k},${R * k} 0 0 1 ${rechts.slice(1)} Z`);
  s.append(el('circle', { cx, cy: ax, r: (D * k) / 2, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  mitte(s, cx, Z(m.H + R) - 14, cx, Z(-zF) + 12); mitte(s, 172, ax, X(R) + 14, ax);
  // Draufsicht: Fuss und Nabe
  pfad(s, zug([[X(-L / 2), Y(-T / 2), r], [X(L / 2), Y(-T / 2), r], [X(L / 2), Y(T / 2), r], [X(-L / 2), Y(T / 2), r]], true));
  const rn = roh ? r : 0;
  pfad(s, zug([[X(-R), Y(-b / 2), rn], [X(R), Y(-b / 2), rn], [X(R), Y(b / 2), rn], [X(-R), Y(b / 2), rn]], true));
  for (const v of [-1, 1]) verdeckt(s, X(v * D / 2), Y(-b / 2), X(v * D / 2), Y(b / 2));
  mitte(s, cx, Y(-T / 2) - 12, cx, Y(T / 2) + 12);
  if (!roh) {
    for (const v of [-1, 1]) {
      const xl = X(v * a / 2), rl = (FUSS.d * k) / 2;
      verdeckt(s, xl - rl, Z(0), xl - rl, Z(h)); verdeckt(s, xl + rl, Z(0), xl + rl, Z(h)); mitte(s, xl, Z(h) - 12, xl, Z(0) + 12);
      s.append(el('circle', { cx: xl, cy: yt, r: rl, fill: '#fff', stroke: C.INK, 'stroke-width': B })); mitte(s, xl, yt - 26, xl, yt + 26);
    }
    mitte(s, X(-L / 2) - 12, yt, X(L / 2) + 12, yt);
  } else teilung(s, 122, 532, yt, 478, { oben: o.schraege ?? '2°TP' });

  if (mm) {
    // Bohrung: Hinweislinie aus Richtung 35°
    const pB: P2 = [cx + (D * k * 0.5) * Math.cos(0.6), ax - (D * k * 0.5) * Math.sin(0.6)];
    if (roh) {
      massV(s, Z(m.H), Z(-zF), 118, t.H ?? String(rohH(m)), X(-L / 2)); line(s, X(-L / 2), ax, 172, ax);
      massV(s, Z(h), Z(-zF), 502, t.h ?? String(h + zF), X(L / 2));
      massH(s, X(-L / 2), X(L / 2), y0 + 62, String(L), Z(-zF));
      massV(s, Y(-T / 2), Y(T / 2), 108, String(T), X(-L / 2));
      massV(s, Y(-b / 2), Y(b / 2), 562, t.b ?? String(b), X(R));
      hinweislinie(s, [[436, 84], pB]); line(s, 436, 84, 498, 84);
      txt(s, 440, 79, o.falsch ? `⌀${D} H7` : t.D ?? `⌀${D}`, { 'font-size': FS, fill: C.L });
      hinweislinie(s, [[205, 60], [X(-R * 0.77), ax - R * k * 0.64]]); line(s, 205, 60, 163, 60); txt(s, 166, 55, `R${R}`, { 'font-size': FS, fill: C.L });
      bezug(s, 146, Z(-zF), 'A', 'down'); bezug(s, X(L / 2), y0 + 34, 'B', 'right'); bezug(s, 240, Y(T / 2), 'C', 'down');
    } else {
      tedV(s, ax, Z(0), 118, t.H ?? String(m.H), X(-L / 2)); line(s, X(-L / 2), ax, 172, ax);
      massV(s, Z(h), Z(0), 502, t.h ?? String(h), X(L / 2));
      tedH(s, X(-a / 2), X(a / 2), y0 + 46, String(a), Z(0));
      massH(s, X(-L / 2), X(L / 2), y0 + 78, `(${L})`, Z(0)); bezug(s, X(L / 2), y0 + 78, 'B', 'right', 14);
      massV(s, Y(-T / 2), Y(T / 2), 108, `(${T})`, X(-L / 2)); bezug(s, 108, Y(-T / 2), 'C', 'up', 12);
      massV(s, Y(-b / 2), Y(b / 2), 562, t.b ?? String(b), X(R));
      hinweislinie(s, [[442, 100], [412, 100], pB]);
      indikator(s, 442, 86, [z('position', '0,1', ['A', 'B'], { zone: '⌀' })]);
      mitKreis(s, 442, 79, t.D ?? `⌀${D} H7`, 'E'); oSym(s, 456, 60, { art: 'spanend', ra: 'Ra 1,6', fs: FS, w: 17 });
      // Nabenbreite: Symmetrie und Oberfläche
      line(s, 562, Y(b / 2), 562, yt + 122); line(s, 562, yt + 122, 550, yt + 122);
      indikator(s, 444, yt + 108, [z('symmetrie', '0,5', ['C'])]); oSym(s, 466, yt + 108, { art: 'spanend', ra: 'Ra 3,2', fs: FS, w: 17 });
      // Fussfläche
      bezug(s, 150, y0, 'A', 'down');
      hinweislinie(s, [[20, y0 + 52], [106, y0 + 52], [130, y0]]); oSym(s, 30, y0 + 52, { art: 'spanend', ra: 'Ra 3,2', fs: FS, w: 15 });
      // Schraubenlöcher
      const xl = X(-a / 2);
      hinweislinie(s, [[212, yt + 158], [224, yt + 158], [xl + 5, yt + 12]]);
      indikator(s, 48, yt + 144, [z('position', '0,3', ['A', 'B', 'C'], { zone: '⌀' })]);
      txt(s, 48, yt + 137, `2× ⌀${FUSS.d}`, { 'font-size': FS, fill: C.L }); oSym(s, 62, yt + 118, { art: 'spanend', ra: 'Ra 6,3', fs: FS, w: 17 });
    }
  }
  // Nur Oberflächensymbole (für «welche Fläche bleibt roh?»)
  if (!roh && o.nurRa) {
    const ys = Y(-b / 2), xl = X(-a / 2);
    line(s, 118, y0, X(-L / 2), y0); hinweislinie(s, [[34, y0 + 58], [120, y0 + 58], [142, y0]]); oSym(s, 44, y0 + 58, { art: 'spanend', ra: 'Ra 3,2', fs: FS, w: 15 });
    hinweislinie(s, [[520, 96], [440, 96], [cx + D * k * 0.5 * 0.94, ax - D * k * 0.5 * 0.34]]); oSym(s, 454, 96, { art: 'spanend', ra: 'Ra 1,6', fs: FS, w: 17 });
    line(s, X(R), ys, 556, ys); oSym(s, 484, ys, { art: 'spanend', ra: 'Ra 3,2', fs: FS, w: 17 });
    line(s, X(R), Y(b / 2), 556, Y(b / 2)); hinweislinie(s, [[560, yt + 112], [476, yt + 112], [466, Y(b / 2)]]); oSym(s, 488, yt + 112, { art: 'spanend', ra: 'Ra 3,2', fs: FS, w: 17 });
    hinweislinie(s, [[62, yt + 116], [152, yt + 116], [xl - 4, yt + 12]]); oSym(s, 74, yt + 116, { art: 'spanend', ra: 'Ra 6,3', fs: FS, w: 17 }); txt(s, 34, yt + 113, '2×', { 'font-size': FS });
  }
  if (!roh && o.rohkontur) {
    const u = Z(-m.zF);
    zweipunkt(s, [[X(-L / 2), Z(0)], [X(-L / 2), u], [X(L / 2), u], [X(L / 2), Z(0)]]);
    // Hilfsmass mit Pfeilen von aussen
    line(s, X(L / 2), u, 534, u); line(s, 508, Z(0), 534, Z(0));
    line(s, 528, Z(0) - 24, 528, Z(0), { 'marker-end': ref(s, 'D') }); line(s, 528, u + 26, 528, u, { 'marker-end': ref(s, 'D') });
    txt(s, 535, u + 22, `(${m.zF})`, { 'font-size': FS, fill: C.L });
  }
  if (o.angaben) (roh ? angabenRoh : angabenFertig)(s, yt + 175, o);
  (o.flaechen ?? []).forEach((f, i) => {
    const [n, p] = ORT[f];
    const zy = f === 'bohrung' ? ax - (m.D * k * 0.5) * 0.9 : f === 'mantel' ? ax - R * k * 0.6 : f === 'stirn' ? Y(-b / 2) : p[1];
    const zx = f === 'bohrung' ? cx - (m.D * k * 0.5) * 0.44 : p[0];
    marke(s, n[0], n[1], String(i + 1), { zu: [zx, zy] });
  });
  return gross(s, FS);
}

function angabenRoh(s: S, y: number, o: BockOpt) {
  oSym(s, 62, y + 8, { art: 'spanlos', verf: 'sandgestrahlt', fs: FS, w: 34 });
  ['Tolerierung ISO 8015', 'Nicht bemasste Radien R3', `Formschräge ${o.falsch ? 'EN 128090' : 'EN 12890'}-H2`].forEach((t, i) => txt(s, 48, y + 42 + i * 32, t, { 'font-size': FS }));
  const g = o.grad ?? 9;
  txt(s, 318, y + 10, 'Allgemeintoleranzen', { 'font-size': FS });
  txt(s, 318, y + 42, o.falsch ? 'ISO 2768-mK' : `ISO 8062-3 DCTG ${g}`, { 'font-size': FS });
  txt(s, 318, y + 74, 'ISO 8062-3 GCTG 5', { 'font-size': FS });
  txt(s, 318, y + 106, 'ISO 8062-3 DS', { 'font-size': FS });
  dsRahmen(s, 436, y + 88);
}
function dsRahmen(s: S, x: number, y: number, g = 25) {
  ['A', 'B', 'C'].forEach((b, i) => {
    s.append(el('rect', { x: x + i * g, y, width: g, height: g, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
    txt(s, x + (i + 0.5) * g, y + g / 2 + 6, b, { 'font-size': FS, 'text-anchor': 'middle' });
  });
}
function angabenFertig(s: S, y: number) {
  ['Tolerierung ISO 8015', 'Allgemeintoleranzen ISO 2768-mK'].forEach((t, i) => txt(s, 48, y + 42 + i * 28, t, { 'font-size': FS }));
  oSym(s, 358, y + 72, { art: 'spanlos', k: 3.4 }); txt(s, 386, y + 68, '(', { 'font-size': 36, 'font-weight': 300 });
  oSym(s, 410, y + 66, { k: 2.8 }); txt(s, 434, y + 68, ')', { 'font-size': 36, 'font-weight': 300 });
  kantenEcke(s, 494, y + 80, 'aussen', 13); kantenSymbol(s, 494, y + 80, { a1: '−0,4', a3: '−0,2', lang: 30 });
  [...s.querySelectorAll('text')].slice(-2).forEach((e) => e.setAttribute('font-size', String(FS)));
  txt(s, 508, y + 28, 'ISO 13715', { 'font-size': FS, 'text-anchor': 'end' });
}

// ---------------------------------------------------------------- Zwei Blätter: Schnitt durch die Nabe, roh und fertig

export type VMass = 'H' | 'b' | 'D' | 'h';
const VK = 2.3, VY = 262;
/** Lage der beiden Schnitte und der Masslinien (auch für «Masse setzen»). */
export function vergleichLage(m: BockMass) {
  const mk = (roh: boolean) => {
    const xm = roh ? 168 : 458, b = (roh ? rohB(m) : m.b) * VK, zF = roh ? m.zF : 0, D = (roh ? rohD(m) : m.D) * VK, yu = VY + zF * VK, ya = VY - m.H * VK, T = 30 * VK;
    return { xm, b, D, yu, ya, T, yo: ya - 26 * VK, yh: VY - FUSS.h * VK, xH: xm - T - 34, xD: xm + b / 2 + 40, xh: xm + T + 34, yb: ya - 26 * VK - 34 };
  };
  return { roh: mk(true), fertig: mk(false) };
}
/** Schnitt A–A durch Nabe und Fuss: links Rohteil, rechts Fertigteil. masse = welche Masse, t = Texte. */
export function vergleich(m: BockMass, o: { roh?: Partial<Record<VMass, string>>; fertig?: Partial<Record<VMass, string>>; nur?: 'roh' | 'fertig'; kontur?: boolean } = {}): S {
  const s = blatt(330, 'Lagerbock im Schnitt: Rohteil und Fertigteil'), hat = schraffur(s, 'v', 45, 8), lage = vergleichLage(m), r = 3 * VK;
  for (const art of ['roh', 'fertig'] as const) {
    if (o.nur && o.nur !== art) continue;
    const g = lage[art], roh = art === 'roh', ro = roh ? r : 0, rs = Math.min(r, (g.T - g.b / 2) / 2), q = g.D / 2;
    pfad(s, zug([[g.xm - g.T, g.yu, ro], [g.xm - g.T, g.yh, rs], [g.xm - g.b / 2, g.yh, rs], [g.xm - g.b / 2, g.yo, ro], [g.xm + g.b / 2, g.yo, ro], [g.xm + g.b / 2, g.yh, rs], [g.xm + g.T, g.yh, rs], [g.xm + g.T, g.yu, ro]], true), hat);
    s.append(el('rect', { x: g.xm - g.b / 2, y: g.ya - q, width: g.b, height: g.D, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
    mitte(s, g.xm - g.b / 2 - 12, g.ya, g.xm + g.b / 2 + 14, g.ya); mitte(s, g.xm, g.yo - 10, g.xm, g.yu + 12);
    txt(s, g.xm, VY + 56, roh ? 'Blatt 1: roh' : 'Blatt 2: bearbeitet', { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 600 });
    const t = o[art] ?? {};
    if (t.H) { massV(s, g.ya, g.yu, g.xH, t.H, g.xm - g.T); line(s, g.xm - g.T, g.ya, g.xm - g.b / 2 - 12, g.ya); }
    if (t.b) massH(s, g.xm - g.b / 2, g.xm + g.b / 2, g.yb, t.b, g.yo);
    if (t.D) massV(s, g.ya - q, g.ya + q, g.xD, t.D, g.xm + g.b / 2);
    if (t.h) massV(s, g.yh, g.yu, g.xh, t.h, g.xm + g.T);
    if (!roh && o.kontur) {
      const R = lage.roh, x1 = g.xm - R.b / 2, x2 = g.xm + R.b / 2, yo = g.yo;
      zweipunkt(s, [[g.xm - g.T, VY], [g.xm - g.T, R.yu], [g.xm + g.T, R.yu], [g.xm + g.T, VY]]);
      zweipunkt(s, [[g.xm - g.b / 2, g.yh - 2], [x1, g.yh - 2], [x1, yo], [g.xm - g.b / 2, yo]]); zweipunkt(s, [[g.xm + g.b / 2, g.yh - 2], [x2, g.yh - 2], [x2, yo], [g.xm + g.b / 2, yo]]);
      for (const v of [-1, 1]) line(s, g.xm - g.b / 2, g.ya + (v * R.D) / 2, g.xm + g.b / 2, g.ya + (v * R.D) / 2, { 'stroke-dasharray': '20 3 2 3 2 3' });
    }
  }
  return gross(s, FS);
}

// ---------------------------------------------------------------- Zapfen: Teilungsebene mit TP / TM

export interface ZapfenMass { art: 'TP' | 'TM'; d: number; ho: number; hu: number; w: number }
/** Durchmesser an der oberen Kante, in der Teilungsebene und an der unteren Kante (NA Fig. 155/2, Text zu TM). */
export function zapfenD(p: ZapfenMass) {
  const q = 2 * Math.tan((p.w * Math.PI) / 180), T = p.art === 'TP' ? p.d + q * p.ho : p.d;
  return { o: T - q * p.ho, t: T, u: T - q * p.hu };
}
/** Zapfen: links Zeichnungsangabe, rechts (o.bedeutung) die gegossene Form mit übertriebener Schräge. */
export function zapfen(p: ZapfenMass, o: { bedeutung?: boolean; lbl?: { o?: string; t?: string; u?: string }; ohneMasse?: boolean } = {}): S {
  const s = blatt(330, 'Zapfen mit Teilungsebene und Formschräge'), f = 2.1, ym = 60 + p.ho * f + 20, yo = ym - p.ho * f, yu = ym + p.hu * f;
  const w = p.d * f * 0.95, x = o.bedeutung ? 170 : 300;
  s.append(el('rect', { x: x - w / 2, y: yo, width: w, height: yu - yo, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  mitte(s, x, yo - 14, x, yu + 14);
  teilung(s, x - w / 2 - 62, x + w / 2 + 84, ym, x + w / 2 + 28, { oben: `${p.w}°${p.art}` });
  if (!o.ohneMasse) {
    massH(s, x - w / 2, x + w / 2, yu + 40, `⌀${p.d}`, yu);
    if (!o.bedeutung) { massV(s, yo, ym, x + w / 2 + 122, String(p.ho), x + w / 2 + 84); line(s, x + w / 2, yo, x + w / 2 + 84, yo); massV(s, ym, yu, x + w / 2 + 122, String(p.hu), x + w / 2 + 84); line(s, x + w / 2, yu, x + w / 2 + 84, yu); }
  }
  if (o.bedeutung) {
    const X = 470, e = 0.2, wt = w + (p.art === 'TP' ? 2 * e * p.ho * f : 0), wo = wt - 2 * e * p.ho * f, wu = wt - 2 * e * p.hu * f, L = o.lbl ?? {};
    s.append(el('polygon', { points: `${X - wo / 2},${yo} ${X + wo / 2},${yo} ${X + wt / 2},${ym} ${X + wu / 2},${yu} ${X - wu / 2},${yu} ${X - wt / 2},${ym}`, fill: '#fff', stroke: C.INK, 'stroke-width': B, 'stroke-linejoin': 'round' }));
    line(s, X - wt / 2, ym, X + wt / 2, ym, { 'stroke-width': B });
    mitte(s, X, yo - 10, X, yu + 10);
    if (L.o) massH(s, X - wo / 2, X + wo / 2, yo - 30, L.o, yo);
    if (L.t) { massH(s, X - wt / 2 + 1, X + wt / 2 - 1, ym, '', ym); s.append(el('rect', { x: X - L.t.length * 4.8 - 3, y: ym - 25, width: L.t.length * 9.6 + 6, height: 20, fill: '#fff' })); txt(s, X, ym - 9, L.t, { 'text-anchor': 'middle', 'font-size': FS, fill: C.L }); }
    if (L.u) massH(s, X - wu / 2, X + wu / 2, yu + 40, L.u, yu);
  }
  return gross(s, FS);
}

// ---------------------------------------------------------------- Kipphebel: Flächenprofil ringsum (NA 2022 S. 535: UF, Kollektionsebene)

/** Kipphebel roh: grosses Auge R, kleines Auge r, Abstand a. t = Flächenprofiltoleranz. zone = Toleranzzone zeigen. */
export interface HebelMass { R: number; r: number; a: number; t: number }
export function kipphebel(p: HebelMass, o: { zone?: boolean; frage?: boolean; laenge?: string; hervor?: 'uf' | 'kreis' | 'ebene' | 'wert' } = {}): S {
  const s = blatt(390, 'Kipphebel, Rohteil: Flächenprofil ringsum'), f = 3, x1 = 150, y = 206, x2 = x1 + p.a * f;
  const kontur = (d: number) => {
    const R = p.R * f + d, r = p.r * f + d, c = (p.R - p.r) / p.a, q = Math.sqrt(1 - c * c);
    return `M${x1 + R * c},${y - R * q} L${x2 + r * c},${y - r * q} A${r},${r} 0 0 1 ${x2 + r * c},${y + r * q} L${x1 + R * c},${y + R * q} A${R},${R} 0 1 1 ${x1 + R * c},${y - R * q} Z`;
  };
  if (o.zone) s.append(el('path', { d: `${kontur(7)} ${kontur(-7)}`, 'fill-rule': 'evenodd', fill: '#fbdcae', stroke: ORANGE, 'stroke-width': 1.2 }));
  s.append(el('path', { d: kontur(0), fill: o.zone ? 'none' : '#fff', stroke: C.INK, 'stroke-width': B }));
  mitte(s, x1 - p.R * f - 14, y, x2 + p.r * f + 14, y); mitte(s, x1, y - p.R * f - 12, x1, y + p.R * f + 12); mitte(s, x2, y - p.r * f - 12, x2, y + p.r * f + 12);
  tedH(s, x1, x2, y + p.R * f + 44, String(p.a), y + p.R * f + 12, y + p.r * f + 12);
  const pf = (cx0: number, ra: number, w: number, t: string, lang: number) => {
    const c = Math.cos(w), q = -Math.sin(w);
    line(s, cx0, y, cx0 + ra * c, y + ra * q, { 'marker-end': ref(s, 'D') });
    if (lang > 1) line(s, cx0 + ra * c, y + ra * q, cx0 + ra * c * lang, y + ra * q * lang); // Masslinie bis zum Mass verlängert
    ted(s, cx0 + ra * c * lang, y + ra * q * lang, t);
  };
  pf(x1, p.R * f, Math.PI * 0.8, `R${p.R}`, 0.46); pf(x2, p.r * f, Math.PI * 0.27, `R${p.r}`, 2.1);
  // Seitenansicht (Dicke 16), Bezug A = Auflagefläche
  const xs = x2 + p.r * f + 62;
  pfad(s, zug([[xs, y - p.R * f, 8], [xs + 48, y - p.R * f, 8], [xs + 48, y + p.R * f, 8], [xs, y + p.R * f, 8]], true));
  mitte(s, xs - 10, y, xs + 58, y); bezug(s, xs + 48, y + 34, 'A', 'right', 12);
  // Rahmen: UF darüber, Kreis = ringsum, rechts Indikator der Kollektionsebene
  const xi = 214, yi = 52, m = indikator(s, xi, yi, [z('flaechenprofil', String(p.t).replace('.', ','))]), xk = xi + m.w + 9;
  s.append(el('circle', { cx: xk, cy: yi + 14, r: 9, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
  for (const [i, w] of [30, 28].entries()) s.append(el('rect', { x: xk + 9 + i * 30, y: yi, width: w, height: 28, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
  gps(s, 'parallelitaet', xk + 24, yi + 14, 20); txt(s, xk + 53, yi + 20, 'A', { 'text-anchor': 'middle', 'font-size': FS });
  txt(s, xi + 2, yi - 8, 'UF', { 'font-size': FS });
  const xz = x1 + (x2 - x1) * 0.3, c = (p.R - p.r) / p.a, ys = y - (p.R * f) / Math.sqrt(1 - c * c) + (xz - x1) * (c / Math.sqrt(1 - c * c));
  hinweislinie(s, [[xi, yi + 14], [176, yi + 14], [xz, ys]]);
  s.append(el('circle', { cx: 176, cy: yi + 14, r: 7, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
  if (o.laenge) massH(s, x1 - p.R * f, x2 + p.r * f, y + p.R * f + 92, o.laenge, y);
  if (o.hervor) {
    const F = { uf: [xi - 6, yi - 26, 36, 24], kreis: [162, yi, 28, 28], wert: [xi + 26, yi - 3, m.w - 24, 34], ebene: [xk - 12, yi - 5, 84, 38] }[o.hervor];
    hervor(s, F[0], F[1], F[2], F[3]);
  }
  return gross(s, FS);
}

// ---------------------------------------------------------------- Deckel: Stiftlöcher mit Position ⌀0 Ⓜ

export function deckel(p: { d: number; a: number }, o: { frage?: boolean; ist?: string; zone?: boolean } = {}): S {
  const s = blatt(320, 'Gussdeckel bearbeitet: zwei Stiftlöcher'), x1 = 210, x2 = 430, y = 150, r = 15;
  pfad(s, zug([[140, 80, 20], [500, 80, 20], [500, 220, 20], [140, 220, 20]], true));
  s.append(el('circle', { cx: 320, cy: y, r: 36, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
  mitte(s, 126, y, 514, y); mitte(s, 320, 68, 320, 232);
  for (const x of [x1, x2]) { s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': B })); mitte(s, x, y - 26, x, y + 26); mitte(s, x - 26, y, x + 26, y); }
  // Lage der Löcher: genaue Masse ab B, ab C und untereinander
  tedH(s, 140, x1, 262, '20', 206, y + 26); tedH(s, x1, x2, 262, String(p.a), y + 26); tedV(s, y, 220, 556, '20', 514);
  bezug(s, 140, 116, 'B', 'left', 12); bezug(s, 470, 220, 'C', 'down', 12);
  hinweislinie(s, [[318, 40], [300, 40], [x1 + 8, y - 13]]);
  indikator(s, 318, 26, [z('position', '0\u00a0', ['A', 'B', 'C'], { zone: '⌀', mod: ['M'] })]);
  txt(s, 318, 18, `2× ⌀${p.d} H7`, { 'font-size': FS, fill: C.L });
  txt(s, 508, 252, 'A: Auflage', { 'font-size': FS, fill: C.GRAU }); txt(s, 508, 272, '(Rückseite)', { 'font-size': FS, fill: C.GRAU });
  if (o.ist) { txt(s, 60, 48, o.ist, { 'font-size': FS, fill: C.L, 'font-weight': 600 }); hervor(s, x1 - 23, y - 23, 46, 46); }
  if (o.zone) s.append(el('circle', { cx: x1, cy: y, r: 5.5, fill: '#fbdcae', stroke: ORANGE, 'stroke-width': 2 }));
  return gross(s, FS);
}

// ---------------------------------------------------------------- Angaben beim Schriftfeld (Rohteil)

export type Angabe = 'strahl' | 'radius' | 'schraege' | 'dctg' | 'gctg' | 'ds';
export const ANGABEN: Angabe[] = ['strahl', 'radius', 'schraege', 'dctg', 'gctg', 'ds'];
/** Sammelangaben des Rohteils als Liste mit Schriftfeld. marken = Nummern 1, 2 … in dieser Reihenfolge. */
export function angabenBild(o: { marken?: Angabe[]; hervor?: Angabe; werkstoff?: string } = {}): S {
  const s = blatt(414, 'Angaben beim Schriftfeld des Rohteils'), fs = 19, x = 150;
  const Y: Record<Angabe, number> = { strahl: 76, radius: 116, schraege: 152, dctg: 188, gctg: 224, ds: 260 };
  oSym(s, x + 12, Y.strahl, { art: 'spanlos', verf: 'sandgestrahlt', fs, w: 38 });
  txt(s, x, Y.radius, 'Nicht bemasste Radien R3', { 'font-size': fs }); txt(s, x, Y.schraege, 'Formschräge EN 12890-H2', { 'font-size': fs });
  txt(s, x, Y.dctg, 'ISO 8062-3 DCTG 9', { 'font-size': fs }); txt(s, x, Y.gctg, 'ISO 8062-3 GCTG 5', { 'font-size': fs });
  txt(s, x, Y.ds, 'ISO 8062-3 DS', { 'font-size': fs }); dsRahmen(s, x + 136, Y.ds - 20, 27);
  const F = (fx: number, fy: number, w: number, kopf: string, t: string, fett = false) => {
    s.append(el('rect', { x: fx, y: fy, width: w, height: 54, fill: '#fff', stroke: C.INK, 'stroke-width': LB.schmal }));
    txt(s, fx + 6, fy + 18, kopf, { 'font-size': FS, fill: C.GRAU }); txt(s, fx + 8, fy + 43, t, { 'font-size': 19, 'font-weight': fett ? 700 : 400 });
  };
  F(100, 290, 220, 'Werkstoff', o.werkstoff ?? 'EN-GJL-200'); F(320, 290, 160, 'Dokumentenstatus', 'Freigegeben');
  F(100, 344, 220, 'Titel', 'Lagerbock roh', true); F(320, 344, 160, 'Blatt', '1/2');
  s.append(el('rect', { x: 100, y: 290, width: 380, height: 108, fill: 'none', stroke: C.INK, 'stroke-width': B }));
  (o.marken ?? []).forEach((a, i) => marke(s, 118, Y[a] - 7, String(i + 1)));
  if (o.hervor) hervor(s, x - 8, Y[o.hervor] - (o.hervor === 'strahl' ? 52 : 25), 260, o.hervor === 'strahl' ? 60 : 34);
  return s;
}

// ---------------------------------------------------------------- Auszug Gusstoleranzen

/** Kleiner Tabellenauszug: Zeilen [Bereich, T, T], gewählte Felder gelb. */
export function tabelle(koepfe: string[], zeilen: string[][], hell: [number, number][] = []): S {
  const s = blatt(70 + zeilen.length * 40, 'Auszug Gusstoleranzen T in mm'), w = [170, 110, 110, 110], x0 = 90;
  [koepfe, ...zeilen].forEach((r, i) => r.forEach((t, j) => {
    const x = x0 + w.slice(0, j).reduce((a, b) => a + b, 0), an = hell.some(([a, b]) => a === i - 1 && b === j - 1);
    s.append(el('rect', { x, y: 14 + i * 40, width: w[j], height: 40, fill: an ? '#fff3bf' : i ? '#fff' : '#e9eef4', stroke: C.INK, 'stroke-width': 1 }));
    txt(s, x + w[j] / 2, 40 + i * 40, t, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': an || !i ? 700 : 400 });
  }));
  return s;
}
export { hervor, MASS };
