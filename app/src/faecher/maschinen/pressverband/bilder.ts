// Bauteilbilder «Pressverband und Nieten». Eigene Zeichnungen, Masse stark überzeichnet (sonst sieht man µm nicht).
// Farben: Längen und Masse blau (C.L), Temperaturen und Bewegung orange (C.V), Kräfte magenta (C.F).
// Schnitt: Nabe und Bleche schraffiert. Welle und Niet in der Ansicht (Normteile werden nicht geschnitten).
import { C, blatt, el, geschw, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { FELD_B, FELD_W } from '../../zeichnung/passungen/bilder';
import type { Abmass } from './daten';

type S = SVGSVGElement;
type A = Record<string, string | number>;

const KANTE = 2.4;
const WARM = '#fde2cc';
const KALT = '#d6ecf7';
const KALT_T = '#0e7490';
const DORN = '#cfd8e3';

const rect = (s: S, x: number, y: number, w: number, h: number, fill: string = C.STAHL, sw = KANTE, extra: A = {}) => {
  const r = el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': sw, ...extra });
  s.append(r);
  return r;
};
const poly = (s: S, pts: [number, number][], fill: string = C.STAHL, sw = KANTE) =>
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': sw, 'stroke-linejoin': 'round' }));
const notiz = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 18, fill: C.GRAU, ...o });
const temp = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 19, fill: C.V, 'font-weight': 600, 'text-anchor': 'middle', ...o });
const gestrichelt = (s: S, x1: number, y1: number, x2: number, y2: number, farbe: string = C.GRAU) =>
  line(s, x1, y1, x2, y2, { stroke: farbe, 'stroke-dasharray': '6 4', 'stroke-width': 1.2 });
const fett = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 22, 'font-weight': 700, 'text-anchor': 'middle', ...o });

/** Kante einer offenen Bohrung (Achse waagrecht): breite Volllinie bei x quer über die Öffnung ±h (TB S. 74). */
const bohrKante = (s: S, x: number, cy: number, h: number, sw = KANTE) => line(s, x, cy - h, x, cy + h, { stroke: C.INK, 'stroke-width': sw });

/** Kante am Beginn einer Fase (Drehteil in der Ansicht): breite Volllinie über den ganzen ⌀ (docs/ZEICHENNORM.md). */
const fasenKante = (s: S, x: number, cy: number, h: number, sw = KANTE) => line(s, x, cy - h, x, cy + h, { stroke: C.INK, 'stroke-width': sw });

/** Masszahl 18 statt 15: Die Bilder werden am Handy auf etwa 0,55 verkleinert, 15 gäbe nur 8 px. */
const MS = 18;
/** Weisser Rand um eine Masszahl: Mittel- und Hilfslinien laufen nicht durch den Text. */
const HALO: A = { stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' };
/** Waagrechtes Mass (Linien aus core, Masszahl grösser). */
function mH(s: S, x1: number, x2: number, y: number, label: string, ya: number, yb?: number, aussen = false) {
  massH(s, x1, x2, y, '', ya, yb);
  if (aussen) txt(s, Math.max(x1, x2) + 8, y + 6, label, { fill: C.L, 'font-size': MS });
  else txt(s, (x1 + x2) / 2, y - 7, label, { 'text-anchor': 'middle', fill: C.L, 'font-size': MS });
}
/** Senkrechtes Mass (Linien aus core, Masszahl grösser, gedreht). */
function mV(s: S, y1: number, y2: number, x: number, label: string, xa: number) {
  massV(s, y1, y2, x, '', xa);
  const my = (y1 + y2) / 2, tx = x - 8;
  txt(s, tx, my, label, { 'text-anchor': 'middle', fill: C.L, 'font-size': MS, ...HALO, transform: `rotate(-90 ${tx} ${my})` });
}

/** Senkrechtes Mass zwischen zwei Kanten, ohne Masshilfslinien (z. B. in einer Bohrung). Text gedreht. */
function massInnen(s: S, x: number, y1: number, y2: number, t: string) {
  line(s, x, y1, x, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const my = (y1 + y2) / 2, tx = x - 8;
  txt(s, tx, my, t, { 'text-anchor': 'middle', fill: C.L, 'font-size': MS, ...HALO, transform: `rotate(-90 ${tx} ${my})` });
}

/** Wärmewellen (orange) senkrecht bei x. */
function waerme(s: S, x: number, y: number, n = 3) {
  for (let i = 0; i < n; i++) {
    const xx = x + i * 14;
    s.append(el('path', { d: `M${xx},${y + 40} q8,-10 0,-20 q-8,-10 0,-20 q8,-10 0,-20 q-8,-10 0,-20`, fill: 'none', stroke: C.V, 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
  }
}

/** Kälte-Sternchen (petrol) um (x, y). */
function kaelte(s: S, x: number, y: number) {
  for (const a of [0, 60, 120]) {
    const r = (a * Math.PI) / 180, dx = 8 * Math.cos(r), dy = 8 * Math.sin(r);
    line(s, x - dx, y - dy, x + dx, y + dy, { stroke: KALT_T, 'stroke-width': 2 });
  }
}

/** Festpunkt: schraffierte Wand links. */
function wand(s: S, x: number, y1: number, y2: number) {
  rect(s, x - 20, y1, 20, y2 - y1, ref(s, 'hat'), 1.2);
}

// =====================================================================
// Längenänderung
// =====================================================================

/**
 * Stab, Rohr oder Schiene vor und nach der Temperaturänderung. Links fest, die Länge ändert sich nach rechts.
 * kuerzer: abkühlen (unterer Stab kürzer).
 */
export function stabDehnung(o: { teil?: string; l1?: string; dl?: string; t1?: string; t2?: string; kuerzer?: boolean; rohr?: boolean; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Längenänderung');
  const x0 = 60, e1 = 430, e2 = o.kuerzer ? 370 : 510;
  const y1 = 80, y2 = 170, h = 36;
  wand(s, x0, 60, 230);
  rect(s, x0, y1, e1 - x0, h, C.STAHL);
  rect(s, x0, y2, e2 - x0, h, o.kuerzer ? KALT : WARM);
  if (o.rohr) {
    for (const [y, e] of [[y1, e1], [y2, e2]] as const) {
      gestrichelt(s, x0, y + 6, e, y + 6, C.INK);
      gestrichelt(s, x0, y + h - 6, e, y + h - 6, C.INK);
    }
  }
  if (o.l1) mH(s, x0, e1, 50, o.l1, y1);
  temp(s, (x0 + e1) / 2, y1 + 25, o.t1 ?? 't_1');
  temp(s, (x0 + Math.min(e1, e2)) / 2, y2 + 25, o.t2 ?? 't_2');
  gestrichelt(s, e1, y1 + h, e1, 236);
  if (o.dl) mH(s, Math.min(e1, e2), Math.max(e1, e2), 240, o.dl, y2 + h, y2 + h);
  notiz(s, 40, 286, `${o.teil ?? 'Stab'}, links fest`);
  return s;
}

/** Zwei gleich lange Stäbe aus verschiedenen Werkstoffen, beide gleich stark erwärmt. k = α_2 : α_1 (Längen überzeichnet). */
export function zweiStaebe(o: { n1: string; n2: string; k: number; l1?: string; dl1?: string; dl2?: string; t?: string }): S {
  const s = blatt(300, 'Zwei Werkstoffe gleich erwärmt');
  const x0 = 60, e = 400, d1 = 40, d2 = Math.round(40 * o.k), h = 34;
  wand(s, x0, 60, 230);
  rect(s, x0, 70, e + d1 - x0, h, WARM);
  rect(s, x0, 166, e + d2 - x0, h, WARM);
  txt(s, 200, 93, o.n1, { 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 600 });
  txt(s, 200, 189, o.n2, { 'font-size': 18, 'text-anchor': 'middle', 'font-weight': 600 });
  gestrichelt(s, e, 50, e, 244);
  if (o.l1) mH(s, x0, e, 40, o.l1, 70);
  mH(s, e, e + d1, 130, o.dl1 ?? 'Δl', 104, 104, true);
  mH(s, e, e + d2, 226, o.dl2 ?? 'Δl', 200, 200, true);
  notiz(s, 40, 286, `beide gleich lang, ${o.t ?? 'gleich stark erwärmt'}`);
  return s;
}

/** Getriebewelle im Fest- und Loslager (eigenes Bild, Schrift fürs Handy gross genug). */
export function getriebewelle(o: { L: string; dl?: string }): S {
  const s = blatt(270, 'Getriebewelle im Fest- und Loslager');
  const y = 120, A = 130, Bx = 490;
  rect(s, 50, y - 14, 540, 28);
  mittellinie(s, 30, y, 610, y);
  const lager = (x: number, fest: boolean) => {
    rect(s, x - 18, y - 36, 36, 72, '#ffffff', 2);
    line(s, x - 18, y - 36, x + 18, y + 36, { stroke: C.INK, 'stroke-width': 1.4 });
    line(s, x - 18, y + 36, x + 18, y - 36, { stroke: C.INK, 'stroke-width': 1.4 });
    if (fest) for (const dx of [-26, 20]) rect(s, x + dx, y - 30, 6, 60, C.GRAU, 1.2);
    rect(s, x - 44, y + 40, 88, 14, ref(s, 'hat'), 1.2);
    notiz(s, x, y + 82, fest ? 'Festlager' : 'Loslager', { 'text-anchor': 'middle', fill: C.INK });
  };
  lager(A, true);
  lager(Bx, false);
  mH(s, A, Bx, 50, o.L, y - 38, y - 38);
  // Loslager lässt die Welle wandern
  line(s, Bx - 30, y + 116, Bx + 30, y + 116, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, Bx + 40, y + 122, o.dl ?? 'Δl', { fill: C.L, 'font-size': MS });
  return s;
}

/** Welle nach dem Drehen noch warm gemessen. */
export function welleMessen(o: { d: string; t: string; zeichnung: string }): S {
  const s = blatt(260, 'Welle warm gemessen');
  const y = 130, hw = 42;
  poly(s, [[130, y - hw + 8], [138, y - hw], [452, y - hw], [460, y - hw + 8], [460, y + hw - 8], [452, y + hw], [138, y + hw], [130, y + hw - 8]], WARM);
  for (const x of [138, 452]) fasenKante(s, x, y, hw);
  mittellinie(s, 105, y, 485, y);
  mV(s, y - hw, y + hw, 520, o.d, 452);
  temp(s, 295, 66, o.t);
  waerme(s, 150, 46, 2);
  waerme(s, 420, 46, 2);
  notiz(s, 295, 210, o.zeichnung, { 'text-anchor': 'middle' });
  return s;
}

// =====================================================================
// Welle und Nabe
// =====================================================================

export type Zustand = 'raum' | 'kuehlen' | 'erwaermen' | 'beide';

/**
 * Welle (Ansicht, links) und Nabe (Schnitt, rechts) vor dem Fügen. Masse stark überzeichnet.
 * raum: Welle grösser als Bohrung (Übermass). kuehlen: Welle kleiner (Fügespiel). erwaermen: Bohrung grösser (Fügespiel).
 */
export function welleNabe(o: { zustand: Zustand; dW?: string; dB?: string; tW?: string; tB?: string; welle?: string; nabe?: string; notiz?: string; titel?: string }): S {
  const s = blatt(345, o.titel ?? 'Welle und Nabe vor dem Fügen');
  const cy = 150;
  const kalt = o.zustand === 'kuehlen' || o.zustand === 'beide';
  const warm = o.zustand === 'erwaermen' || o.zustand === 'beide';
  const hw = kalt ? 44 : 64;
  const hb = warm ? 76 : 52;
  const xa = 40, xe = 240, xn = 340, xm = 540, ha = 118;
  // Nabe im Schnitt (erwärmt: hellorange über der Schraffur)
  rect(s, xn, cy - ha, xm - xn, ha - hb, ref(s, 'hat'));
  rect(s, xn, cy + hb, xm - xn, ha - hb, ref(s, 'hat'));
  if (warm) for (const yy of [cy - ha, cy + hb]) rect(s, xn, yy, xm - xn, ha - hb, WARM, 0, { 'fill-opacity': 0.55 });
  bohrKante(s, xn, cy, hb);
  bohrKante(s, xm, cy, hb);
  // Welle mit Einführfase
  poly(s, [[xa, cy - hw], [xe - 12, cy - hw], [xe, cy - hw + 10], [xe, cy + hw - 10], [xe - 12, cy + hw], [xa, cy + hw]], kalt ? KALT : C.STAHL);
  fasenKante(s, xe - 12, cy, hw);
  mittellinie(s, 20, cy, 620, cy);
  // Wellenkanten in die Nabe verlängert: zeigt Übermass oder Fügespiel
  gestrichelt(s, 286, cy - hw, xm, cy - hw);
  gestrichelt(s, 286, cy + hw, xm, cy + hw);
  if (o.dW) mV(s, cy - hw, cy + hw, 282, o.dW, xe - 12);
  if (o.dB) massInnen(s, 450, cy - hb, cy + hb, o.dB);
  if (o.tW) temp(s, (xa + xe) / 2, cy - hw - 16, o.tW);
  if (o.tB) temp(s, (xn + xm) / 2, cy - ha - 12, o.tB);
  if (warm) waerme(s, 560, cy - 40);
  if (kalt) for (const x of [90, 140, 190]) kaelte(s, x, cy + hw + 24);
  notiz(s, (xa + xe) / 2, 296, o.welle ?? 'Welle', { 'text-anchor': 'middle' });
  notiz(s, (xn + xm) / 2, 296, o.nabe ?? 'Nabe (Schnitt)', { 'text-anchor': 'middle' });
  if (o.notiz) notiz(s, 320, 330, o.notiz, { 'text-anchor': 'middle', fill: C.INK });
  return s;
}

export type Panel = 'kalt' | 'raum' | 'warm';

/** Drei Zustände wie in der Klausur: Welle gekühlt, beide bei Raumtemperatur, Nabe erwärmt. Buchstaben A–C in der Reihenfolge `reihe`. */
export function dreiZustaende(reihe: Panel[], o: { namen?: boolean } = {}): S {
  const s = blatt(270, 'Fügen: gekühlt, Raumtemperatur, erwärmt');
  const cy = 130, R = 44, B = 36;
  const NAME: Record<Panel, string> = { kalt: 'gekühlt', raum: 'Raumtemperatur', warm: 'erwärmt' };
  const welle = (x: number, h: number, fill: string) => {
    poly(s, [[x, cy - h], [x + 62, cy - h], [x + 70, cy - h + 7], [x + 70, cy + h - 7], [x + 62, cy + h], [x, cy + h]], fill, 2);
    fasenKante(s, x + 62, cy, h, 2);
  };
  const nabe = (x: number, hb: number, warm = false) => {
    rect(s, x, cy - 80, 70, 80 - hb, ref(s, 'hat'), 2);
    rect(s, x, cy + hb, 70, 80 - hb, ref(s, 'hat'), 2);
    if (warm) for (const yy of [cy - 80, cy + hb]) rect(s, x, yy, 70, 80 - hb, WARM, 0, { 'fill-opacity': 0.55 });
    bohrKante(s, x, cy, hb, 2);
    bohrKante(s, x + 70, cy, hb, 2);
  };
  reihe.forEach((p, i) => {
    const x0 = 20 + i * 210;
    fett(s, x0 + 12, 34, 'ABC'[i]);
    if (p === 'kalt') {
      gestrichelt(s, x0 + 50, cy - R, x0 + 160, cy - R);
      gestrichelt(s, x0 + 50, cy + R, x0 + 160, cy + R);
      welle(x0 + 60, R - 12, KALT);
      kaelte(s, x0 + 95, cy + R + 22);
    } else if (p === 'raum') {
      welle(x0 + 20, R, C.STAHL);
      nabe(x0 + 110, B);
    } else {
      gestrichelt(s, x0 + 50, cy - B, x0 + 160, cy - B);
      gestrichelt(s, x0 + 50, cy + B, x0 + 160, cy + B);
      nabe(x0 + 70, B + 14, true);
      waerme(s, x0 + 152, cy - 40, 2);
    }
    mittellinie(s, x0 + 10, cy, x0 + 190, cy);
    if (o.namen) notiz(s, x0 + 100, 250, NAME[p], { 'text-anchor': 'middle' });
  });
  return s;
}

// =====================================================================
// Übermass mit Toleranzfeldern (wie Bild in der Klausur Nr. 8c)
// =====================================================================

/**
 * Toleranzfelder von Welle (links) und Bohrung (rechts) über der Nulllinie, mit Pfeilen Ü_g und Ü_k.
 * B, W = [unteres, oberes] Abmass in µm. mm: Grenzmasse statt Abmasse anschreiben. g/k: Beschriftung der Pfeile (leer = kein Pfeil).
 */
export function uebermassFelder(o: { B: Abmass; W: Abmass; n: number; mm?: boolean; g?: string; k?: string; nameB?: string; nameW?: string; titel?: string }): S {
  const { B, W } = o;
  const hi = Math.max(0, B[1], W[1]), lo = Math.min(0, B[0], W[0]);
  let k = 240 / (hi - lo);
  const uk = W[0] - B[1];
  // Kleine Lücke grösser zeichnen, aber nie so, dass das Bild höher als ein Handy-Bildschirm wird
  if (o.k && uk > 0 && uk * k < 36) k = Math.min(36 / uk, 330 / (hi - lo));
  const top = 74;
  const y = (v: number) => top + (hi - v) * k;
  const h = Math.round(y(lo) + 60);
  const s = blatt(h, o.titel ?? 'Übermass');
  const xw = 130, xb = 380, bw = 100;
  const gm = (v: number) => (o.n + v / 1000).toFixed(3).replace('.', ',');
  const wert = (v: number) => (o.mm ? gm(v) : v === 0 ? '0' : (v > 0 ? '+' : '−') + Math.abs(v));
  // Nulllinie
  line(s, 30, y(0), 610, y(0), { 'stroke-width': 2.6 });
  txt(s, 610, y(0) - 8, 'Nulllinie', { 'font-size': 17, fill: C.GRAU, 'text-anchor': 'end' });
  // Felder
  const feld = (x: number, f: Abmass, farbe: string, name: string) => {
    const istmass = f[0] === f[1];
    if (istmass) rect(s, x, y(f[1]) - 2, bw, 4, C.INK, 0);
    else rect(s, x, y(f[1]), bw, y(f[0]) - y(f[1]), farbe, 1.6);
    const tx = x + bw / 2;
    if (istmass) {
      txt(s, tx, y(f[1]) - 10, wert(f[1]), { 'font-size': 18, fill: C.L, 'text-anchor': 'middle' });
      txt(s, tx, y(f[1]) - 34, name, { 'font-size': 19, 'font-weight': 600, 'text-anchor': 'middle' });
    } else {
      txt(s, tx, y(f[1]) + 21, wert(f[1]), { 'font-size': 18, fill: C.L, 'text-anchor': 'middle' });
      txt(s, tx, y(f[0]) - 7, wert(f[0]), { 'font-size': 18, fill: C.L, 'text-anchor': 'middle' });
      txt(s, tx, y(f[1]) - 10, name, { 'font-size': 19, 'font-weight': 600, 'text-anchor': 'middle' });
    }
  };
  feld(xw, W, FELD_W, o.nameW ?? 'Welle');
  feld(xb, B, FELD_B, o.nameB ?? 'Bohrung');
  // Pfeile: Ü_g links der Welle, Ü_k zwischen den Feldern
  const pfeil = (x: number, ya: number, yb: number, t: string, hl: [number, number][], quer = false) => {
    for (const [yy, xs] of hl) line(s, xs, yy, x + (xs < x ? 4 : -4), yy);
    line(s, x, ya, x, yb, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    const my = (ya + yb) / 2, tx = x - 11;
    // kurzer Pfeil: Text waagrecht links daneben (unter dem Wellenfeld ist Platz)
    if (quer) txt(s, x - 10, my + 6, t, { 'text-anchor': 'end', fill: C.L, 'font-size': 18, 'font-weight': 600 });
    else txt(s, tx, my, t, { 'text-anchor': 'middle', fill: C.L, 'font-size': 18, 'font-weight': 600, transform: `rotate(-90 ${tx} ${my})` });
  };
  if (o.g) pfeil(100, y(B[0]), y(W[1]), o.g, [[y(W[1]), xw - 4], [y(B[0]), xb - 4]]);
  if (o.k && uk > 0 && uk * k < 28) {
    // sehr kleine Lücke: Masspfeile von aussen, Text unter dem Wellenfeld
    const yo = y(W[0]), yu = y(B[1]);
    line(s, xw + bw + 4, yo, 309, yo);
    line(s, xb - 4, yu, 301, yu);
    line(s, 305, yo - 34, 305, yo, { 'marker-end': ref(s, 'D') });
    line(s, 305, yu + 34, 305, yu, { 'marker-end': ref(s, 'D') });
    txt(s, 295, yu + 26, o.k, { 'text-anchor': 'end', fill: C.L, 'font-size': 18, 'font-weight': 600 });
  } else if (o.k && uk > 0) pfeil(305, y(B[1]), y(W[0]), o.k, [[y(W[0]), xw + bw + 4], [y(B[1]), xb - 4]], true);
  return s;
}

// =====================================================================
// Einpressen (Längspressverband)
// =====================================================================

/** Welle mit Einführfase wird in die Nabe gepresst. frage: Hinweise weglassen (sie sind die Antwort). */
export function einpressen(o: { frage?: boolean } = {}): S {
  const s = blatt(330, 'Einpressen');
  const cy = 160, hw = 56, hb = 52, ha = 110;
  rect(s, 340, cy - ha, 200, ha - hb, ref(s, 'hat'));
  rect(s, 340, cy + hb, 200, ha - hb, ref(s, 'hat'));
  // Bohrungskanten vor der Welle: Die Welle deckt die linke Kante ab
  bohrKante(s, 340, cy, hb);
  bohrKante(s, 540, cy, hb);
  poly(s, [[96, cy - hw], [334, cy - hw], [348, cy - hw + 12], [348, cy + hw - 12], [334, cy + hw], [96, cy + hw]]);
  fasenKante(s, 334, cy, hw);
  mittellinie(s, 76, cy, 600, cy);
  kraft(s, 20, cy, 92, cy, 'F', 34, cy - 14, { 'font-size': 20 });
  if (o.frage) {
    txt(s, 300, cy - hw - 20, '?', { 'font-size': 30, 'font-weight': 700, fill: C.V, 'text-anchor': 'middle' });
    notiz(s, 96, 300, 'Wie bereitet man das vor? Worauf achtet man?');
    return s;
  }
  geschw(s, 20, cy + 72, 80, cy + 72, 'v ≤ 2 mm/s', 18, cy + 98, { 'font-size': 18 });
  notiz(s, 96, 34, 'Einführfase ≈ 5°, 2 … 3 mm lang', { fill: C.INK });
  line(s, 300, 42, 338, cy - hw + 4, { stroke: C.GRAU });
  notiz(s, 96, 300, 'Passflächen säubern und einfetten');
  notiz(s, 96, 322, 'Welle und Nabe genau ausrichten');
  return s;
}

// =====================================================================
// Nieten
// =====================================================================

export type NietArt = 'halbrund' | 'senk' | 'blind' | 'hohl';
export const NIET_NAME: Record<NietArt, string> = { halbrund: 'Halbrundniet', senk: 'Senkniet', blind: 'Blindniet', hohl: 'Hohlniet' };

/** Zwei Bleche im Schnitt (je Dicke t), Mitte cx, Trennfuge bei cy, halbe Breite pw. */
function bleche(s: S, cx: number, cy: number, t: number, pw: number) {
  rect(s, cx - pw, cy - t, 2 * pw, t, ref(s, 'hat'), 1.6);
  rect(s, cx - pw, cy, 2 * pw, t, ref(s, 'hat'), 1.6);
}

/** Niet in der Ansicht über den Blechen. t = Blechdicke, r = halber Schaftdurchmesser. */
function nietForm(s: S, art: NietArt, cx: number, cy: number, t: number, r: number) {
  const k = 1.8 * r, kh = 1.3 * r;
  if (art === 'halbrund') {
    rect(s, cx - r, cy - t, 2 * r, 2 * t, C.STAHL, 2);
    s.append(el('path', { d: `M${cx - k},${cy - t} A${k},${kh} 0 0 1 ${cx + k},${cy - t} Z`, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('path', { d: `M${cx - k},${cy + t} A${k},${kh} 0 0 0 ${cx + k},${cy + t} Z`, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
  } else if (art === 'senk') {
    const v = 0.8 * r;
    poly(s, [[cx - k, cy - t], [cx + k, cy - t], [cx + r, cy - t + v], [cx + r, cy + t - v], [cx + k, cy + t], [cx - k, cy + t], [cx - r, cy + t - v], [cx - r, cy - t + v]], C.STAHL, 2);
  } else if (art === 'blind') {
    rect(s, cx - r, cy - t, 2 * r, 2 * t + 0.7 * r, C.STAHL, 2);
    rect(s, cx - k, cy - t - 0.5 * r, 2 * k, 0.5 * r, C.STAHL, 2);
    rect(s, cx - 0.35 * r, cy - t - 3.4 * r, 0.7 * r, 2 * t + 4.1 * r, DORN, 1.6);
    s.append(el('ellipse', { cx, cy: cy + t + 1.05 * r, rx: 0.75 * r, ry: 0.45 * r, fill: DORN, stroke: C.INK, 'stroke-width': 1.6 }));
  } else {
    const w = 0.4 * r;
    rect(s, cx - 0.6 * r, cy - t, 1.2 * r, 2 * t, '#ffffff', 0);
    rect(s, cx - r, cy - t, w, 2 * t, C.STAHL, 2);
    rect(s, cx + r - w, cy - t, w, 2 * t, C.STAHL, 2);
    for (const yy of [cy - t - 0.6 * r, cy + t]) {
      rect(s, cx - 1.7 * r, yy, 1.1 * r, 0.6 * r, C.STAHL, 2);
      rect(s, cx + 0.6 * r, yy, 1.1 * r, 0.6 * r, C.STAHL, 2);
    }
    // Offene Bohrung des Hohlniets: Kante an beiden Enden quer über die Öffnung
    for (const yy of [cy - t - 0.6 * r, cy + t + 0.6 * r]) line(s, cx - 0.6 * r, yy, cx + 0.6 * r, yy, { stroke: C.INK, 'stroke-width': 2 });
  }
  mittellinie(s, cx, cy - t - (art === 'blind' ? 3.8 : 2) * r, cx, cy + t + 2 * r);
}

/** Vier Nietarten nebeneinander, Buchstaben A–D in der Reihenfolge `reihe`. */
export function nietArten(reihe: NietArt[], o: { namen?: boolean } = {}): S {
  const s = blatt(o.namen ? 280 : 250, 'Nietarten im Schnitt');
  const cy = 150, t = 26, r = 14, pw = 66;
  reihe.forEach((a, i) => {
    const cx = 85 + i * 157;
    fett(s, cx, 34, 'ABCD'[i]);
    bleche(s, cx, cy, t, pw);
    nietForm(s, a, cx, cy, t, r);
    if (o.namen) notiz(s, cx, 262, NIET_NAME[a], { 'text-anchor': 'middle', 'font-size': 17 });
  });
  return s;
}

/** Halbrundniet gross, Teile mit Nummern. nr[i] = angezeigte Nummer für Setzkopf, Nietschaft, Schliesskopf. */
export function nietTeile(nr?: [string, string, string], o: { temp?: string } = {}): S {
  const s = blatt(300, 'Teile einer Nietverbindung');
  const cx = 270, cy = 150, t = 52, r = 24;
  bleche(s, cx, cy, t, 150);
  nietForm(s, 'halbrund', cx, cy, t, r);
  const tag = (n: string, xz: number, yz: number, yt: number) => {
    line(s, xz, yz, 486, yt, { stroke: C.INK, 'stroke-width': 1.2 });
    s.append(el('circle', { cx: 500, cy: yt, r: 16, fill: '#fff', stroke: C.INK, 'stroke-width': 1.8 }));
    txt(s, 500, yt + 7, n, { 'font-size': 20, 'font-weight': 700, 'text-anchor': 'middle' });
  };
  if (nr) {
    tag(nr[0], cx + 22, cy - t - 18, 60);
    tag(nr[1], cx + 12, cy + 20, 150);
    tag(nr[2], cx + 22, cy + t + 18, 240);
  }
  if (o.temp) temp(s, 520, 160, o.temp);
  mV(s, cy - t, cy + t, 90, 'Klemmlänge', 120);
  return s;
}

/** Überlappungsnietung im Schnitt: zwei Bleche, ein Niet, Zugkräfte F. Lochleibung magenta. */
export function ueberlappung(o: { F: string; angaben: string }): S {
  const s = blatt(300, 'Überlappungsnietung');
  const cx = 320, cy = 140, t = 30, r = 14;
  rect(s, 90, cy - t, 330, t, ref(s, 'hat'), 1.6);
  rect(s, 220, cy, 330, t, ref(s, 'hat'), 1.6);
  nietForm(s, 'halbrund', cx, cy, t, r);
  // Lochleibung: hier drückt der Niet auf die Lochwand
  line(s, cx + r + 2, cy - t + 3, cx + r + 2, cy - 3, { stroke: C.F, 'stroke-width': 5 });
  line(s, cx - r - 2, cy + 3, cx - r - 2, cy + t - 3, { stroke: C.F, 'stroke-width': 5 });
  kraft(s, 88, cy - t / 2, 24, cy - t / 2, o.F, 24, cy - t - 12, { 'font-size': 19 });
  kraft(s, 552, cy + t / 2, 616, cy + t / 2, o.F, 520, cy + t + 32, { 'font-size': 19 });
  notiz(s, 40, 250, 'magenta: Lochleibung (Niet drückt auf die Lochwand)', { 'font-size': 18.5 });
  txt(s, 40, 280, o.angaben, { 'font-size': 18, fill: C.L });
  return s;
}

// ---------------- Machine World 3.1 (P59): Kalt- und Warmnietung, Blindniet nach Normen-Auszug ----------------

/** Kalt- und Warmnietung nebeneinander (MW 3.1.1). Links A, rechts B in der Reihenfolge `reihe`. */
export function kaltWarm(reihe: ('kalt' | 'warm')[], o: { namen?: boolean } = {}): S {
  const s = blatt(o.namen ? 310 : 290, 'Kalt- und Warmnietung');
  reihe.forEach((art, i) => {
    const cx = 165 + i * 310, cy = 150, t = 30, r = 14;
    fett(s, cx, 34, 'AB'[i]);
    rect(s, cx - 140, cy - t, 190, t, ref(s, 'hat'), 1.6);
    rect(s, cx - 50, cy, 190, t, ref(s, 'hat'), 1.6);
    nietForm(s, 'halbrund', cx, cy, t, r);
    if (art === 'kalt') {
      // Kräfte an den Blechen, Scherfuge magenta
      kraft(s, cx - 70, cy - t - 38, cx - 130, cy - t - 38, 'F', cx - 104, cy - t - 48, { 'font-size': 20 });
      kraft(s, cx + 70, cy + t + 38, cx + 130, cy + t + 38, 'F', cx + 94, cy + t + 66, { 'font-size': 20 });
      line(s, cx - r - 8, cy, cx + r + 8, cy, { stroke: C.F, 'stroke-width': 4 });
    } else {
      // Schaft schrumpft: Zug im Niet (magenta, nach oben und unten), warm orange
      s.append(el('rect', { x: cx - r, y: cy - t, width: 2 * r, height: 2 * t, fill: WARM, stroke: C.INK, 'stroke-width': 2 }));
      kraft(s, cx, cy - 8, cx, cy - t - 34);
      kraft(s, cx, cy + 8, cx, cy + t + 34);
      temp(s, cx - 70, cy + t + 62, '1000 °C → 20 °C', { 'font-size': 18 });
    }
    if (o.namen) notiz(s, cx, 296, art === 'kalt' ? 'Kaltnietung: Abscherung' : 'Warmnietung: Zug im Niet', { 'text-anchor': 'middle', 'font-size': 18 });
  });
  return s;
}

/** Offener Blindniet im Schnitt durch zwei Bleche, mit Klemmlänge x, Schaftlänge L und d₁ (NA Fig. 276/1). beispiel: Die Aufgabe kann einen anderen Kopf meinen. */
export function blindniet(o: { x?: string; L?: string; d1?: string; t1?: string; t2?: string; gesetzt?: boolean; beispiel?: boolean } = {}): S {
  const s = blatt(360, 'Blindniet');
  const cx = 300, top = 120, t = 34, r = 18;
  rect(s, cx - 170, top, 340, t, ref(s, 'hat'), 1.6);
  rect(s, cx - 170, top + t, 340, t, ref(s, 'hat'), 1.6);
  const unten = top + 2 * t;
  // Niethülse mit Flachkopf
  rect(s, cx - 2.2 * r, top - 0.6 * r, 4.4 * r, 0.6 * r, C.STAHL, 2);
  if (o.gesetzt) {
    s.append(el('path', { d: `M${cx - r},${unten} L${cx - 1.8 * r},${unten + 0.9 * r} L${cx + 1.8 * r},${unten + 0.9 * r} L${cx + r},${unten} Z`, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
    rect(s, cx - r, top, 2 * r, 2 * t, C.STAHL, 2);
    rect(s, cx - 0.35 * r, top - 0.6 * r - 10, 0.7 * r, 2 * t + 0.6 * r + 10, DORN, 1.6);
  } else {
    rect(s, cx - r, top, 2 * r, 2 * t + 1.6 * r, C.STAHL, 2);
    rect(s, cx - 0.35 * r, top - 0.6 * r - 70, 0.7 * r, 2 * t + 0.6 * r + 70 + 1.6 * r, DORN, 1.6);
    s.append(el('ellipse', { cx, cy: unten + 1.9 * r, rx: 0.8 * r, ry: 0.5 * r, fill: DORN, stroke: C.INK, 'stroke-width': 1.6 }));
    notiz(s, cx + 22, top - 0.6 * r - 50, 'Dorn mit Sollbruchstelle');
  }
  mittellinie(s, cx, top - 100, cx, unten + 3 * r);
  if (o.t1) mV(s, top, top + t, cx + 230, o.t1, cx + 170);
  if (o.t2) mV(s, top + t, unten, cx + 230, o.t2, cx + 170);
  if (o.x) mV(s, top, unten, cx - 250, o.x, cx - 170);
  if (o.L && !o.gesetzt) mV(s, top, unten + 1.6 * r, cx - 195, o.L, cx - r);
  if (o.d1) mH(s, cx - r, cx + r, unten + 1.6 * r + 80, o.d1, unten + 1.6 * r, unten + 1.6 * r, o.d1.length > 3);
  notiz(s, 30, 348, o.beispiel ? 'Niethülse hellblau, Dorn grau. Beispiel: offen, Flachkopf.' : 'Niethülse hellblau, Dorn grau. Setzkopf (Flachkopf) oben.', { 'font-size': 18 });
  return s;
}
