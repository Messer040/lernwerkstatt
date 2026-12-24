// Bilder für das Kapitel «Kegel» (eigene Zeichnungen, nicht massstäblich: Der Kegel ist steiler gezeichnet).
// Farben: Längen und Winkelmasse blau, Kräfte magenta, Bewegung orange. Werkstück stahlblau, Schnitt schraffiert.
// Sinnbild für die Verjüngung nach Tabellenbuch S. 79: Dreieck vor der Zahl auf einer Bezugslinie,
// Spitze in Richtung der Verjüngung, Hinweislinie mit Pfeil zum Umriss.
import { C, LB, blatt, el, gross, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { MORSE, MORSE_D1 } from './rechnen';

type S = SVGSVGElement;
type Attrs = Record<string, string | number>;
const STAHL = C.STAHL, RAND = C.STAHLRAND;
const BREIT = { stroke: RAND, 'stroke-width': LB.breit };

const poly = (s: S, pts: number[][], o: Attrs = {}) =>
  s.append(el('polygon', { points: pts.map((p) => p.map((v) => +v.toFixed(1)).join(',')).join(' '), fill: STAHL, ...BREIT, ...o }));
const notiz = (s: S, x: number, y: number, t: string, o: Attrs = {}) => txt(s, x, y, t, { 'font-size': 17, fill: C.GRAU, ...o });
const strich = (s: S, x1: number, y1: number, x2: number, y2: number, o: Attrs = {}) =>
  line(s, x1, y1, x2, y2, { stroke: C.GRAU, 'stroke-dasharray': '6 4', ...o });

/** Bogen um (cx, cy) mit Radius r von Winkel a0 bis a1 (Grad, 0 = rechts, positiv = im Uhrzeigersinn wie SVG). */
function bogen(s: S, cx: number, cy: number, r: number, a0: number, a1: number, o: Attrs = {}) {
  const p = (a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  const gross = Math.abs(a1 - a0) > 180 ? 1 : 0, dreh = a1 > a0 ? 1 : 0;
  s.append(el('path', { d: `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${gross} ${dreh} ${x1.toFixed(1)},${y1.toFixed(1)}`, fill: 'none', stroke: C.L, 'stroke-width': 1.6 }));
}

/**
 * Sinnbild der Verjüngung mit Bezugslinie und Text, z. B. «▷ 1 : 10».
 * (x, y) = Anfang der Bezugslinie. rechts = Spitze zeigt nach rechts. art: 'kegel' (gleichschenklig) oder 'neigung' (Neigungs-Sinnbild).
 */
export function sinnbild(s: S, x: number, y: number, text: string, o: { rechts?: boolean; art?: 'kegel' | 'neigung' | 'ohne'; gross?: number } = {}) {
  const h = 16, w = 24, fs = o.gross ?? 18;
  const rechts = o.rechts ?? true, art = o.art ?? 'kegel';
  const x1 = x + 8, x2 = x1 + w;
  if (art === 'kegel') {
    const pts = rechts ? [[x1, y - h / 2], [x2, y], [x1, y + h / 2]] : [[x2, y - h / 2], [x1, y], [x2, y + h / 2]];
    s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill: '#fff', stroke: C.INK, 'stroke-width': 1.4 }));
  } else if (art === 'neigung') {
    const pts = rechts ? [[x1, y - h], [x2, y], [x1, y]] : [[x1, y], [x2, y - h], [x2, y]];
    s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill: '#fff', stroke: C.INK, 'stroke-width': 1.4 }));
  }
  const tx = art === 'ohne' ? x + 8 : x2 + 8;
  txt(s, tx, y - 5, text, { 'font-size': fs, fill: C.L });
  const ende = tx + text.length * fs * 0.52 + 4;
  line(s, x, y, ende, y, { 'stroke-width': LB.schmal });
  return ende;
}

/** Hinweislinie mit Pfeil an der Kante (Normen-Auszug S. 41). */
const hinweis = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  line(s, x1, y1, x2, y2, { 'stroke-width': LB.schmal, 'marker-end': ref(s, 'D') });

export interface KegelOpt {
  /** Masszahlen als Text (z. B. 'D = 60'). Fehlt eine, wird sie nicht bemasst. */
  D?: string; d?: string; L?: string;
  /** Verjüngung mit Sinnbild, z. B. '1 : 5' */
  C?: string;
  /** Einstellwinkel am Neigungsdreieck (Text, z. B. 'α/2') */
  halb?: string;
  /** Neigungsdreieck mit (D − d)/2 und L hervorheben */
  dreieck?: boolean;
  /** Kegelwinkel an der Spitze (Text, z. B. 'α'). Zeichnet die Mantellinien bis zur Spitze; d wird dann nicht bemasst. */
  spitze?: string;
  /** Innenkegel: Hülse im Schnitt, Bohrung wird nach links enger */
  innen?: boolean;
  titel?: string;
  /** Notiz unter dem Bild */
  name?: string;
}

/** Bauteilbild Kegel: Aussenkegel (wird nach rechts dünner) oder Innenkegel (Hülse im Schnitt), bemasst mit D, d, L, α/2. */
export function kegel(o: KegelOpt = {}): S {
  if (o.innen) return huelse(o);
  const y0 = 165, x0 = 150, x1 = 370, R = 85, r = 40;
  const k = (R - r) / (x1 - x0);
  const unten = y0 + R + (o.L ? 36 : 0) + (o.name ? 34 : 0);
  const s = blatt(unten + 30, o.titel ?? 'Kegel');
  const xa = x0 + R / k; // Kegelspitze
  if (o.dreieck) poly(s, [[x0, y0 + R], [x1, y0 + R], [x1, y0 + r]], { fill: '#d6e6f7', stroke: 'none' });
  poly(s, [[x0, y0 - R], [x1, y0 - r], [x1, y0 + r], [x0, y0 + R]]);
  mittellinie(s, x0 - 16, y0, (o.spitze ? xa : x1) + 16, y0);
  if (o.spitze) {
    strich(s, x1, y0 - r, xa, y0);
    strich(s, x1, y0 + r, xa, y0);
    const wHalb = (Math.atan(k) * 180) / Math.PI;
    bogen(s, xa, y0, 58, 180 - wHalb, 180 + wHalb);
    txt(s, xa - 56, y0 - 26, o.spitze, { 'font-size': 17, fill: C.L });
  }
  if (o.halb !== undefined || o.dreieck) strich(s, x0, y0 + R, x1, y0 + R);
  if (o.halb !== undefined) {
    const wHalb = (Math.atan(k) * 180) / Math.PI;
    bogen(s, x0, y0 + R, 118, -wHalb, 0);
    txt(s, x0 + 124, y0 + R - 5, o.halb, { 'font-size': 15.5, fill: C.L });
  }
  if (o.dreieck) txt(s, x1 + 10, y0 + (R + r) / 2 + 6, '(D − d)/2', { 'font-size': 17, fill: C.L });
  if (o.D) massV(s, y0 - R, y0 + R, x0 - 46, o.D, x0);
  if (o.d && !o.spitze) massV(s, y0 - r, y0 + r, x1 + 46, o.d, x1);
  if (o.L) massH(s, x0, x1, y0 + R + 36, o.L, y0 + R, y0 + r);
  if (o.C) {
    const xm = (x0 + x1) / 2 - 20, ym = y0 - R + k * (xm - x0);
    sinnbild(s, xm + 30, 40, o.C);
    hinweis(s, xm + 30, 40, xm, ym - 1);
  }
  if (o.name) notiz(s, (x0 + x1) / 2, unten + 8, o.name, { 'text-anchor': 'middle' });
  return s;
}

/** Hülse mit Innenkegel im Schnitt (Bohrung wird nach links enger): d links, D rechts, L unten. */
function huelse(o: KegelOpt): S {
  const y0 = 160, x0 = 170, x1 = 400, RO = 108, R = 82, r = 40;
  const unten = y0 + RO + (o.L ? 36 : 0) + (o.name ? 34 : 0);
  const s = blatt(unten + 30, o.titel ?? 'Hülse mit Innenkegel');
  const H = ref(s, 'hat');
  poly(s, [[x0, y0 - RO], [x1, y0 - RO], [x1, y0 - R], [x0, y0 - r]], { fill: H, stroke: C.INK });
  poly(s, [[x0, y0 + RO], [x1, y0 + RO], [x1, y0 + R], [x0, y0 + r]], { fill: H, stroke: C.INK });
  // Offene Bohrung: Kante an jeder Stirnseite als breite Volllinie quer über die Öffnung (TB S. 74)
  line(s, x0, y0 - r, x0, y0 + r, { stroke: C.INK, 'stroke-width': LB.breit });
  line(s, x1, y0 - R, x1, y0 + R, { stroke: C.INK, 'stroke-width': LB.breit });
  mittellinie(s, x0 - 16, y0, x1 + 16, y0);
  if (o.d) massV(s, y0 - r, y0 + r, x0 - 46, o.d, x0);
  if (o.D) massV(s, y0 - R, y0 + R, x1 + 46, o.D, x1);
  if (o.L) massH(s, x0, x1, y0 + RO + 36, o.L, y0 + RO, y0 + RO);
  if (o.C) {
    // Angabe in der Bohrung wie im Rechenbuch (Bild «Hülse»): Spitze zeigt zum kleinen Durchmesser (links)
    const ende = sinnbild(s, x0 + 30, y0 - 15, o.C, { rechts: false });
    const xe = ende + 30, ye = y0 - r - ((R - r) * (xe - x0)) / (x1 - x0);
    hinweis(s, ende, y0 - 15, xe, ye + 2);
  }
  if (o.name) notiz(s, (x0 + x1) / 2, unten + 8, o.name, { 'text-anchor': 'middle' });
  return s;
}

export type Angabe = 'richtig' | 'verkehrt' | 'neigung' | 'ohne';
export const ANGABE_WHY: Record<Angabe, string> = {
  richtig: 'Richtig: Sinnbild vor der Zahl, Spitze in Richtung der Verjüngung, Hinweislinie mit Pfeil zum Umriss.',
  verkehrt: 'Das Sinnbild zeigt in die falsche Richtung. Seine Spitze muss dorthin zeigen, wo der Kegel dünner wird.',
  neigung: 'Das ist das Sinnbild für eine Neigung (rechtwinkliges Dreieck). Ein Kegel bekommt das gleichschenklige Dreieck.',
  ohne: 'Hier fehlt das Sinnbild vor der Zahl. Die Zahl allein genügt nicht.',
};

/** Vier kleine Kegel A–D mit je einer Angabe der Verjüngung (für «Welche Angabe ist richtig?»). */
export function angabenTafel(reihe: Angabe[], text = '1 : 10'): S {
  const s = blatt(380, 'Angabe der Verjüngung');
  reihe.slice(0, 4).forEach((a, i) => {
    const px = (i % 2) * 320, py = Math.floor(i / 2) * 190;
    const y0 = py + 120, x0 = px + 60, x1 = px + 230, R = 44, r = 20;
    const k = (R - r) / (x1 - x0);
    poly(s, [[x0, y0 - R], [x1, y0 - r], [x1, y0 + r], [x0, y0 + R]]);
    mittellinie(s, x0 - 12, y0, x1 + 12, y0);
    const xm = x0 + 70, ym = y0 - R + k * (xm - x0);
    sinnbild(s, xm + 26, py + 44, text, { rechts: a !== 'verkehrt', art: a === 'neigung' ? 'neigung' : a === 'ohne' ? 'ohne' : 'kegel', gross: 20 });
    hinweis(s, xm + 26, py + 44, xm, ym - 1);
    s.append(el('circle', { cx: px + 26, cy: py + 34, r: 16, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
    txt(s, px + 26, py + 41, 'ABCD'[i], { 'font-size': 19, 'font-weight': 700, 'text-anchor': 'middle' });
  });
  line(s, 320, 10, 320, 370, { stroke: '#d0d5dc' });
  line(s, 10, 190, 630, 190, { stroke: '#d0d5dc' });
  return s;
}

export type Lage = 'gut' | 'tief' | 'flach';

/**
 * Kegellehrdorn im Innenkegel (Werkstück im Schnitt). Zwei Ringmarken am Dorn.
 * gut: Stirnfläche zwischen den Marken. tief: Dorn sinkt zu weit ein (Marken in der Bohrung). flach: Marken beide draussen.
 */
export function lehrdorn(lage: Lage, o: { frage?: boolean } = {}): S {
  const s = blatt(300, 'Kegellehrdorn im Innenkegel');
  const H = ref(s, 'hat');
  const y0 = 140, x0 = 80, x1 = 300, RO = 100;
  const dx = lage === 'tief' ? -34 : lage === 'flach' ? 34 : 0;
  const k = 0.16, rKlein = 36;
  const xs = x0 + 34 + dx; // kleines Ende des Dorns
  const rp = (x: number) => rKlein + k * (x - xs);
  // Werkstück: Bohrung passt zum Dorn
  poly(s, [[x0, y0 - RO], [x1, y0 - RO], [x1, y0 - rp(x1)], [x0, y0 - rp(x0)]], { fill: H, stroke: C.INK });
  poly(s, [[x0, y0 + RO], [x1, y0 + RO], [x1, y0 + rp(x1)], [x0, y0 + rp(x0)]], { fill: H, stroke: C.INK });
  // Dorn: Kegel bis xe, dann Griff
  const xe = x1 + 80;
  poly(s, [[xs, y0 - rKlein], [xe, y0 - rp(xe)], [xe, y0 + rp(xe)], [xs, y0 + rKlein]], { fill: '#d9dde3', stroke: C.INK });
  s.append(el('rect', { x: xe, y: y0 - 30, width: 150, height: 60, rx: 6, fill: '#b9c0ca', stroke: C.INK, 'stroke-width': LB.breit }));
  for (let x = xe + 20; x < xe + 140; x += 12) line(s, x, y0 - 30, x - 8, y0 + 30, { stroke: '#8a939f' });
  // Ringmarken
  for (const xm of [x1 - 12 + dx, x1 + 12 + dx]) line(s, xm, y0 - rp(xm), xm, y0 + rp(xm), { stroke: C.INK, 'stroke-width': 3 });
  mittellinie(s, x0 - 16, y0, xe + 166, y0);
  // Beschriftung
  const xm2 = x1 + 12 + dx;
  line(s, xm2, y0 - rp(xm2) - 2, 430, 36, { 'stroke-width': LB.schmal });
  line(s, x1 - 12 + dx, y0 - rp(x1 - 12 + dx) - 2, 430, 36, { 'stroke-width': LB.schmal });
  notiz(s, 436, 40, 'Ringmarken', { fill: C.INK });
  line(s, x1, y0 + RO, x1, y0 + RO + 26, { stroke: C.L, 'stroke-width': 1.6 });
  notiz(s, x1, y0 + RO + 48, o.frage ? 'Stirnfläche (grosser Durchmesser) ?' : 'Stirnfläche (grosser Durchmesser)', { fill: C.L, 'text-anchor': 'middle' });
  return s;
}

/** Tabelle Morsekegel 0–6 und Steilkegel (Tabellenbuch S. 254). hervor = Zeile (0–6 Morse, 7 Steilkegel). d1: Spalte Prüfmass d_1. */
export function kegelTabelle(o: { hervor?: number; frage?: number; d1?: boolean } = {}): S {
  const zeilen: [string, string, string][] = MORSE.map((x, i) => [`Morsekegel ${i}`, fmtD(MORSE_D1[i]), `1 : ${x}`]);
  zeilen.push([o.d1 ? 'Steilkegel 40' : 'Steilkegel', '44,45', '7 : 24']);
  const h0 = 52, zh = 34;
  const [x0, xa, xb, x1] = o.d1 ? [40, 250, 420, 600] : [110, 330, 330, 530];
  const s = blatt(h0 + zh * zeilen.length + 24, o.d1 ? 'Werkzeugkegel: Prüfmass d₁ und Kegelverhältnis C' : 'Werkzeugkegel: Kegelverhältnis C');
  s.append(el('rect', { x: x0, y: 14, width: x1 - x0, height: h0 - 14, fill: '#e8edf3', stroke: C.INK, 'stroke-width': 1.2 }));
  const kopf = { 'font-size': 18, 'font-weight': 700, 'text-anchor': 'middle' };
  txt(s, (x0 + xa) / 2, 40, 'Kegel', kopf);
  if (o.d1) txt(s, (xa + xb) / 2, 40, 'd₁ in mm', kopf);
  txt(s, (xb + x1) / 2, 40, 'Verjüngung C', kopf);
  zeilen.forEach(([a, d, c], i) => {
    const y = h0 + i * zh;
    const hell = i === o.hervor ? '#d6e6f7' : '#fff';
    s.append(el('rect', { x: x0, y, width: x1 - x0, height: zh, fill: hell, stroke: C.INK, 'stroke-width': 1 }));
    const w = { 'font-size': 18, fill: C.L, 'font-weight': i === o.hervor ? 700 : 400 };
    txt(s, x0 + 16, y + 23, a, { 'font-size': 18 });
    if (o.d1) txt(s, xa + 24, y + 23, d, w);
    txt(s, xb + 24, y + 23, i === o.frage ? '1 : ?' : c, w);
  });
  for (const x of o.d1 ? [xa, xb] : [xa]) line(s, x, 14, x, h0 + zh * zeilen.length, { 'stroke-width': 1.2 });
  return s;
}
const fmtD = (v: number) => v.toFixed(3).replace('.', ','); // 3 Stellen wie im Tabellenbuch (17,780)

/**
 * Morsekegel mit Kegel-Lehrring (nach Rechenbuch S. 213, Bild 5, eigene Zeichnung, steiler gezeichnet).
 * Grosses Ende D links, Lehrring rechts. 109 = Kegellänge von D bis zum Nenndurchmesser ⌀26,2 an der Prüffläche.
 */
export function morseRing(o: { D?: string } = {}): S {
  const s = blatt(330, 'Morsekegel 4 mit Kegel-Lehrring');
  const H = ref(s, 'hat');
  const y0 = 150, x0 = 120, x1 = 520, R = 82, r = 46, xr = 400;
  const rp = (x: number) => R - ((R - r) * (x - x0)) / (x1 - x0);
  poly(s, [[x0, y0 - R], [x1, y0 - r], [x1, y0 + r], [x0, y0 + R]]);
  // Lehrring im Schnitt: Bohrung passt zum Kegel, Stirnfläche (Prüffläche) bei xr
  const RO = 104, xe = 560;
  poly(s, [[xr, y0 - RO], [xe, y0 - RO], [xe, y0 - rp(xe)], [xr, y0 - rp(xr)]], { fill: H, stroke: C.INK });
  poly(s, [[xr, y0 + RO], [xe, y0 + RO], [xe, y0 + rp(xe)], [xr, y0 + rp(xr)]], { fill: H, stroke: C.INK });
  // Rechts ist die Bohrung leer (Kegel endet bei x1): Stirnkante quer über die Öffnung
  line(s, xe, y0 - rp(xe), xe, y0 + rp(xe), { stroke: C.INK, 'stroke-width': LB.breit });
  mittellinie(s, x0 - 16, y0, xe + 16, y0);
  massV(s, y0 - R, y0 + R, x0 - 46, '', x0);
  txt(s, x0 - 54, y0, o.D ?? 'D', { 'font-size': 19, fill: C.L, 'text-anchor': 'middle', transform: `rotate(-90 ${x0 - 54} ${y0})` });
  massH(s, x0, xr, y0 + RO + 34, '', y0 + R, y0 + RO);
  txt(s, (x0 + xr) / 2, y0 + RO + 27, '109', { 'font-size': 19, fill: C.L, 'text-anchor': 'middle' });
  notiz(s, xr - 6, y0 - RO - 14, 'Prüffläche ⌀26,2 (Nenndurchmesser)', { 'text-anchor': 'middle', fill: C.L, 'font-size': 19 });
  line(s, xr, y0 - RO - 8, xr, y0 - rp(xr), { stroke: C.L, 'stroke-width': 1.4, 'stroke-dasharray': '5 3' });
  notiz(s, 330, 322, 'C = 1 : 19,254', { 'text-anchor': 'middle', fill: C.L, 'font-size': 19 });
  return s;
}

/** Oberschlittenverstellung von oben: Oberschlitten um α/2 geschwenkt, Vorschub von Hand längs der Mantellinie. */
export function oberschlitten(o: { halb?: string } = {}): S {
  const s = blatt(348, 'Oberschlittenverstellung (von oben)');
  const y0 = 220, x0 = 90, x1 = 300, R = 85, r = 25;
  const k = (R - r) / (x1 - x0), w = Math.atan(k);
  s.append(el('rect', { x: 20, y: y0 - 100, width: 70, height: 200, rx: 6, fill: '#c3c8cf', stroke: C.INK, 'stroke-width': LB.breit }));
  notiz(s, 55, y0 + 120, 'Futter', { 'text-anchor': 'middle', 'font-size': 19 });
  poly(s, [[x0, y0 - R], [x1, y0 - r], [x1, y0 + r], [x0, y0 + R]]);
  mittellinie(s, 10, y0, x1 + 30, y0);
  // Meissel an der oberen Mantellinie, Oberschlitten parallel dazu
  const xt = 220, yt = y0 - R + k * (xt - x0);
  const ux = Math.cos(w), uy = Math.sin(w); // Richtung der Mantellinie (nach rechts unten)
  const nx = uy, ny = -ux; // Normale nach oben
  const cx = xt - 10 * ux + 62 * nx, cy = yt - 10 * uy + 62 * ny;
  const ecke = (a: number, b: number) => [cx + a * ux + b * nx, cy + a * uy + b * ny];
  poly(s, [ecke(-130, -26), ecke(130, -26), ecke(130, 26), ecke(-130, 26)], { fill: '#e3e6ea', stroke: C.INK });
  notiz(s, cx + 10, cy + 6, 'Oberschlitten', { 'text-anchor': 'middle', fill: C.INK, 'font-size': 19 });
  // Meissel
  const [ax, ay] = ecke(10, -26);
  poly(s, [[xt, yt - 2], [ax - 8, ay], [ax + 14, ay]], { fill: '#7d8794', stroke: C.INK, 'stroke-width': 1.2 });
  // Vorschub längs der Mantellinie (orange)
  const [vx1, vy1] = ecke(110, 48), [vx2, vy2] = ecke(-60, 48);
  line(s, vx1, vy1, vx2, vy2, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  txt(s, vx1 + 8, vy1 - 14, 'Vorschub von Hand', { 'font-size': 19, fill: C.V });
  // Winkel α/2 rechts vom Schlitten: Parallele zur Drehachse (gestrichelt) und Schlittenachse (Strichpunkt)
  const [px, py] = ecke(130, 0), [qx, qy] = ecke(250, 0);
  const [mx, my] = ecke(118, 0);
  mittellinie(s, mx, my, qx, qy);
  strich(s, px, py, px + 170, py);
  bogen(s, px, py, 110, 0, (w * 180) / Math.PI);
  txt(s, px + 118, py + 19, o.halb ?? 'α/2', { 'font-size': 19, fill: C.L });
  return s;
}

/**
 * Kegelsitz: Nabe (geschnitten) wird mit der Axialkraft F_a auf den Wellenkegel gedrückt. Normalkraft F_N senkrecht zur Mantelfläche.
 * Zwei Fälle nebeneinander: A steil, B flach. Länge von F_N ∼ 1 : sin(α/2) (ohne Reibung, gekappt).
 * gleich: F_N in beiden Fällen gleich lang gezeichnet (für die Frage, damit das Bild die Antwort nicht verrät).
 */
export function kegelsitz(o: { reihe?: ('steil' | 'flach')[]; gleich?: boolean } = {}): S {
  const s = blatt(340, 'Kegelsitz: gleiche Axialkraft F_a');
  const H = ref(s, 'hat');
  (o.reihe ?? ['steil', 'flach']).forEach((art, i) => {
    const px = i * 320, y0 = 190;
    const w = art === 'steil' ? 12 : 5; // gezeichneter Einstellwinkel in Grad
    const k = Math.tan((w * Math.PI) / 180);
    const x0 = px + 60, x1 = px + 250, R = 70;
    const r = R - k * (x1 - x0);
    poly(s, [[x0, y0 - R], [x1, y0 - r], [x1, y0 + r], [x0, y0 + R]]);
    // Nabe als Ring um den mittleren Teil (nur oben geschnitten gezeichnet)
    const xn0 = x0 + 50, xn1 = x1 - 30;
    const ry = (x: number) => R - k * (x - x0);
    poly(s, [[xn0, y0 - ry(xn0) - 1], [xn1, y0 - ry(xn1) - 1], [xn1, y0 - 112], [xn0, y0 - 112]], { fill: H, stroke: C.INK });
    poly(s, [[xn0, y0 + ry(xn0) + 1], [xn1, y0 + ry(xn1) + 1], [xn1, y0 + 112], [xn0, y0 + 112]], { fill: H, stroke: C.INK });
    mittellinie(s, x0 - 12, y0, x1 + 14, y0);
    // F_a auf die Nabe (von rechts nach links)
    const halo = { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', 'font-size': 19 };
    kraft(s, xn1 + 52, y0 - 92, xn1 + 6, y0 - 92, 'F_a', xn1 + 14, y0 - 106, halo);
    // F_N senkrecht auf die Mantelfläche (von der Nabe auf die Welle)
    const len = o.gleich ? 50 : Math.min(70, 9 / Math.sin((w * Math.PI) / 180));
    const xm = (xn0 + xn1) / 2, ym = y0 - ry(xm);
    const nx = -Math.sin((w * Math.PI) / 180), ny = Math.cos((w * Math.PI) / 180);
    const sx = xm - nx * len, sy = ym - ny * len;
    kraft(s, sx, sy, xm, ym - 2, 'F_N', sx + 8, sy + (o.gleich ? 24 : 6), halo);
    s.append(el('circle', { cx: px + 26, cy: 34, r: 16, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
    txt(s, px + 26, 41, 'AB'[i], { 'font-size': 19, 'font-weight': 700, 'text-anchor': 'middle' });
    notiz(s, px + 160, y0 + 134, art === 'steil' ? 'steiler Kegel' : 'flacher Kegel', { 'text-anchor': 'middle', 'font-size': 19 });
  });
  line(s, 320, 10, 320, 330, { stroke: '#d0d5dc' });
  return s;
}

/** Aussenkegel mit Fettkreidestrich längs einer Mantellinie nach dem Verdrehen. nicht = Seite, an der der Strich nicht verwischt ist. */
export function kreidestrich(nicht: 'gross' | 'klein' | null): S {
  const s = blatt(270, 'Fettkreidestrich nach dem Verdrehen');
  const y0 = 150, x0 = 150, x1 = 450, R = 80, r = 42;
  const k = (R - r) / (x1 - x0);
  poly(s, [[x0, y0 - R], [x1, y0 - r], [x1, y0 + r], [x0, y0 + R]]);
  mittellinie(s, x0 - 16, y0, x1 + 16, y0);
  const ys = (x: number) => y0 - R + k * (x - x0) + 14;
  const verwischt = { stroke: '#dcdcdc', 'stroke-width': 13, 'stroke-linecap': 'round' };
  const klar = { stroke: '#2b2b2b', 'stroke-width': 3, 'stroke-linecap': 'round' };
  const xa = x0 + 14, xb = x1 - 14, xm = (xa + xb) / 2;
  line(s, xa, ys(xa), xm, ys(xm), nicht === 'gross' ? klar : verwischt);
  line(s, xm, ys(xm), xb, ys(xb), nicht === 'klein' ? klar : verwischt);
  // Legende
  line(s, 130, 34, 170, 34, verwischt);
  notiz(s, 182, 40, 'verwischt', { fill: C.INK });
  line(s, 340, 34, 380, 34, klar);
  notiz(s, 392, 40, 'nicht verwischt', { fill: C.INK });
  notiz(s, x0, y0 + R + 30, 'grosser Durchmesser', { 'text-anchor': 'middle' });
  notiz(s, x1, y0 + R + 30, 'kleiner Durchmesser', { 'text-anchor': 'middle' });
  return s;
}

/**
 * Drehteil mit Kegel (Machine World Aufgabe 2.5.6, eigene Masse): Zylinder ⌀D links, Kegel, Zapfen ⌀d rechts.
 * Bemasst: Gesamtlänge, Länge a (Kegel + Zapfen) und Zapfenlänge b. Die Kegellänge L ist nicht bemasst.
 */
export function drehteil(o: { D: string; d: string; a: string; b: string; ges: string; L?: string }): S {
  const s = blatt(330, 'Drehteil mit Kegel');
  const y0 = 150, xa = 90, xk = 300, xz = 450, xe = 520, R = 90, r = 34;
  poly(s, [[xa, y0 - R], [xk, y0 - R], [xz, y0 - r], [xe, y0 - r], [xe, y0 + r], [xz, y0 + r], [xk, y0 + R], [xa, y0 + R]]);
  line(s, xk, y0 - R, xk, y0 + R, BREIT);
  line(s, xz, y0 - r, xz, y0 + r, BREIT);
  mittellinie(s, xa - 16, y0, xe + 16, y0);
  massV(s, y0 - R, y0 + R, xa - 34, o.D, xa);
  massV(s, y0 - r, y0 + r, xe + 40, o.d, xe);
  massH(s, xz, xe, y0 + R + 26, o.b, y0 + r, y0 + r);
  massH(s, xk, xe, y0 + R + 70, o.a, y0 + R, y0 + r);
  massH(s, xa, xe, y0 - R - 26, o.ges, y0 - R, y0 - r);
  if (o.L) massH(s, xk, xz, y0 + R + 26, o.L, y0 + R, y0 + r);
  return gross(s, 19);
}
