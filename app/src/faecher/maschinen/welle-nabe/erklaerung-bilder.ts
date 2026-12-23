// Bilder nur für die Bild-Erklärungen Welle-Nabe, Stifte und Bolzen: Nut gross, Hebelarm, Scherflächen, Vergleiche, Tabellen.
// Farben wie in bilder.ts: Welle stahlblau, Nabe schraffiert, Normteil gelb, tragende Flächen orange, Hinweis gelb umrandet.
// Darstellung der Passfeder- und Keilverbindung nach Tabellenbuch S. 251–253 und Normen-Auszug S. 277–278, eigene Motive.
import { C, LB, blatt, el, gross, kraft, line, massH, mittellinie, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import type { ChoiceAsk, NumAsk } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';
import { KLAUSUR } from './klausur';
import { PROBETEST, tabelle } from './probetest';
import { PASSFEDERN, feder } from './rechnen';

export type S = SVGSVGElement;
type A = Record<string, string | number>;
const STAHL = { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit };
const TEIL = { fill: '#f3d98b', stroke: C.INK, 'stroke-width': LB.breit };
const RAND = { stroke: C.INK, 'stroke-width': LB.breit };
const HOF = { stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' };
const MITTE = { 'text-anchor': 'middle' } as const;
const GELB = '#e0b400', ROT = '#d32f2f';
export const bild = (h: number, titel: string, z: (s: S) => void): Bild => () => { const s = blatt(h, titel); z(s); return gross(s, 19); };
const rect = (s: S, x: number, y: number, width: number, height: number, o: A) => s.append(el('rect', { x, y, width, height, ...o }));
const pfad = (s: S, d: string, o: A) => s.append(el('path', { d, ...o }));
const kreis = (s: S, cx: number, cy: number, r: number, o: A) => s.append(el('circle', { cx, cy, r, ...o }));
export const wort = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 20, ...HOF, ...o });
const orange = (s: S, x1: number, y1: number, x2: number, y2: number, w = 7) => line(s, x1, y1, x2, y2, { stroke: C.V, 'stroke-width': w });
const pfeil = (s: S, x1: number, y1: number, x2: number, y2: number, farbe: 'F' | 'V' | 'M' | 'L' = 'F') => line(s, x1, y1, x2, y2, { stroke: C[farbe], 'stroke-width': 3.2, 'marker-end': ref(s, farbe) });

/** Senkrechtes Mass. Masszahl links der Masslinie, von rechts lesbar, mit weissem Hof (liegt oft über Schraffur). */
function mass(s: S, y1: number, y2: number, x: number, t: string, xa: number) {
  const d = x < xa ? -6 : 6;
  line(s, xa, y1, x + d, y1); line(s, xa, y2, x + d, y2);
  line(s, x, y1, x, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const y = (y1 + y2) / 2;
  txt(s, x - 7, y, t, { ...MITTE, 'font-size': 20, fill: C.L, transform: `rotate(-90 ${x - 7} ${y})`, ...HOF });
}

// ---------- Aufgabe holen ----------
const ALLE = [...AUFGABEN, ...PROBETEST, ...KLAUSUR];
const auf = (id: string) => ALLE.find((t) => t.id === id)!;
/** Bild der Aufgabe selbst. */
export const roh = (id: string, p: unknown): Bild => () => auf(id).draw!(p);
/** Teilfragen der Aufgabe. */
export const fragen = (id: string, p: unknown) => auf(id).asks(p) as unknown as (Omit<ChoiceAsk, 'kind'> & Omit<NumAsk, 'kind'>)[];
/** Wortlaut der richtigen Antwort auf Teilfrage n. */
export const richtig = (id: string, p: unknown, n: number) => { const a = fragen(id, p)[n]; return a.opts[a.a]; };

// ---------- Hinweise auf fertige Bilder ----------
export const ring = (b: Bild, ...o: [x: number, y: number, rx: number, ry?: number][]): Bild =>
  dazu(b, (s) => o.forEach(([x, y, rx, ry]) => s.append(el('ellipse', { cx: x, cy: y, rx, ry: ry ?? rx, fill: 'none', stroke: GELB, 'stroke-width': 4.5 }))));
export const feld = (b: Bild, ...r: [number, number, number, number][]): Bild =>
  dazu(b, (s) => r.forEach(([x, y, width, height]) => rect(s, x, y, width, height, { fill: '#ffe98a', style: 'mix-blend-mode:multiply', stroke: GELB, 'stroke-width': 2.5 })));

// ---------- Nut gross (Querschnitt) ----------
/** Höhen im grossen Bild: Nutgrund Nabe, Rücken, Fuge, Nutgrund Welle. */
const Y = { nn: 92, ru: 116, fu: 206, nw: 326 }, XL = 240, XR = 400;
export interface NutOpt {
  b?: string; h?: string; t1?: string; t2?: string; htr?: string;
  /** Tragende Fläche orange: in der Nabe (rechts oben), in der Welle (links unten) */
  nabe?: boolean; welle?: boolean;
  /** Spiel über dem Rücken gelb */ spiel?: boolean | string;
  /** Kräfte: Welle drückt links, Nabe hält rechts dagegen */ F?: string;
  /** Kerben im Nutgrund einkreisen */ kerbe?: boolean;
  /** Keil statt Passfeder: liegt oben und unten an, seitlich Spiel */ keil?: boolean;
  titel?: string;
}
export const nut = (o: NutOpt = {}): Bild => bild(392, o.titel ?? (o.keil ? 'Keil in der Nut, vergrössert' : 'Passfeder in der Nut, vergrössert'), (s) => {
  const bogen = 'M90,236 A900,900 0 0 1 550,236', g = o.keil ? 14 : 0;
  rect(s, 90, 62, 460, 180, { fill: ref(s, 'hat'), stroke: 'none' });
  pfad(s, `${bogen} V372 H90 Z`, { fill: C.STAHL, stroke: 'none' });
  pfad(s, bogen, { fill: 'none', ...RAND });
  // Nuten (weiss), darin Passfeder oder Keil
  pfad(s, `M${XL - g},${Y.nw} V${Y.nn} H${XR + g} V${Y.nw} Z`, { fill: '#fff', ...RAND });
  rect(s, XL, o.keil ? Y.nn : Y.ru, XR - XL, Y.nw - (o.keil ? Y.nn : Y.ru), TEIL);
  if (o.spiel) {
    rect(s, XL, Y.nn, XR - XL, Y.ru - Y.nn, { fill: '#ffe98a', stroke: GELB, 'stroke-width': 3 });
    if (typeof o.spiel === 'string') wort(s, 320, Y.ru + 30, o.spiel, { ...MITTE, 'font-size': 19 });
  }
  if (o.keil && (o.nabe || o.welle)) { orange(s, XL, Y.nn + 3, XR, Y.nn + 3); orange(s, XL, Y.nw - 3, XR, Y.nw - 3); wort(s, 320, 216, 'trägt', { ...MITTE, fill: C.V, 'font-weight': 600 }); }
  else {
    if (o.nabe) orange(s, XR, Y.ru, XR, Y.fu + 3);
    if (o.welle) orange(s, XL, Y.fu + 3, XL, Y.nw);
  }
  if (o.F) {
    pfeil(s, 110, 280, XL - 7, 280); wort(s, 112, 266, o.F, { fill: C.F, 'font-weight': 600 });
    pfeil(s, 530, 162, XR + 9, 162); wort(s, 528, 148, o.F, { fill: C.F, 'font-weight': 600, 'text-anchor': 'end' });
  }
  if (o.b) massH(s, XL, XR, 40, o.b, Y.nn);
  if (o.htr) mass(s, Y.ru, Y.fu, 186, o.htr, XL);
  if (o.t1) mass(s, Y.fu, Y.nw, 186, o.t1, XL);
  if (o.h) mass(s, Y.ru, Y.nw, 456, o.h, XR);
  if (o.t2) mass(s, Y.nn, Y.fu, 520, o.t2, XR);
  if (o.kerbe) for (const x of [XL, XR]) kreis(s, x, Y.nw, 20, { fill: 'none', stroke: ROT, 'stroke-width': 4 });
  wort(s, 540, 362, 'Welle', { 'text-anchor': 'end', fill: C.GRAU, 'font-size': 19 });
  wort(s, 100, 88, 'Nabe', { fill: C.GRAU, 'font-size': 19 });
});

/** Passfeder von oben, gross. enden: runde Enden rot (tragen nicht), Mitte orange. */
export const oben = (o: { form: string; l?: string; b?: string; ltr?: string; enden?: boolean; fraeser?: boolean }): Bild => bild(280, `Passfeder Form ${o.form} von oben`, (s) => {
  const x = 80, y = 84, L = 420, H = 100, li = o.form === 'B' ? 0 : H / 2, re = o.form === 'A' || o.form === 'C' ? H / 2 : 0;
  const form = `M${x + li},${y} H${x + L - re} ${re ? `A50,50 0 0 1 ${x + L - re},${y + H}` : `V${y + H}`} H${x + li} ${li ? `A50,50 0 0 1 ${x + li},${y}` : ''} Z`;
  if (o.enden) {
    pfad(s, form, { fill: '#f6c9cc', stroke: 'none' });
    rect(s, x + li, y, L - li - re, H, { fill: '#f9d9b8', stroke: 'none' });
    pfad(s, form, { fill: 'none', ...RAND });
    orange(s, x + li, y + H, x + L - re, y + H);
    wort(s, x + L / 2, y + 70, 'trägt', { ...MITTE, fill: C.V, 'font-weight': 600 });
    for (const [r, v, m] of [[li, x + li, x + 24], [re, x + L - re, x + L - 24]]) if (r) {
      line(s, v, y, v, y + H, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
      pfad(s, `M${m - 9},${y + 41} l18,18 m0,-18 l-18,18`, { fill: 'none', stroke: ROT, 'stroke-width': 4 });
    }
  } else pfad(s, form, o.fraeser ? { fill: '#fff', ...RAND } : TEIL);
  if (o.fraeser) {
    kreis(s, x + li, y + 50, 48, { fill: '#cfe4f7', stroke: C.STAHLRAND, 'stroke-width': 2 }); kreis(s, x + li, y + 50, 5, { fill: C.INK });
    kreis(s, x + L - re, y + 50, 48, { fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 2, 'stroke-dasharray': '8 5' });
    pfeil(s, x + li + 58, y + 50, x + L - re - 58, y + 50, 'V'); wort(s, x, 34, 'Fräser taucht ein und fährt längs');
  }
  if (o.form === 'C') kreis(s, x + L / 2, y + 30, 13, { fill: '#fff', ...RAND });
  if (o.ltr) massH(s, x + li, x + L - re, 50, o.ltr, y);
  if (o.l) massH(s, x, x + L, y + H + 48, o.l, y + H / 2);
  if (o.b) mass(s, y, y + H, x + L + 52, o.b, x + L);
  wort(s, x, 268, o.fraeser ? 'Nut in der Welle, von oben' : `Passfeder Form ${o.form}`, { fill: C.GRAU, 'font-size': 19 });
});
/** Tragende Fläche an der Nabennut von der Seite: h_tr × l_tr, vergrössert. */
export const druck = (o: { l: string; h: string; F?: string; A?: string }): Bild => bild(230, 'Tragende Fläche', (s) => {
  rect(s, 120, 66, 400, 92, { fill: '#f9d9b8', stroke: C.V, 'stroke-width': 3 });
  massH(s, 120, 520, 36, o.l, 66); mass(s, 66, 158, 76, o.h, 120);
  wort(s, 320, 120, o.A ?? 'tragende Fläche', { ...MITTE, fill: C.V, 'font-weight': 600 });
  if (o.F) { wort(s, 320, 210, `darauf drückt ${o.F}`, { ...MITTE, fill: C.F, 'font-weight': 600 }); }
});

// ---------- Hebelarm ----------
export interface HebelOpt { M: string; r: string; F?: string; /** zweiter, grösserer Kreis */ r2?: string; F2?: string; titel?: string; feder?: boolean }
/** Moment, Radius und Umfangskraft. Mit r2/F2 zusätzlich der Teilkreis (grosser Radius, kleine Kraft). */
export const hebel = (o: HebelOpt): Bild => bild(o.r2 ? 372 : 290, o.titel ?? 'Hebelarm an der Welle', (s) => {
  const zwei = !!o.r2, cx = zwei ? 200 : 170, cy = zwei ? 200 : 158, r = zwei ? 84 : 110, R = 168;
  if (zwei) { kreis(s, cx, cy, R, { fill: '#e6ebf1', stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': '24 4 2 4' }); }
  kreis(s, cx, cy, r, STAHL);
  if (o.feder) rect(s, cx - 15, cy - r - 12, 30, 30, TEIL);
  mittellinie(s, cx - r - 12, cy, cx + r + 12, cy); mittellinie(s, cx, cy, cx, cy + r + 12);
  if (o.F) { pfeil(s, cx + (o.feder ? 15 : 0), cy - r, cx + (zwei ? 210 : 190), cy - r); wort(s, cx + (zwei ? 222 : 202), cy - r + 7, o.F, { fill: C.F, 'font-weight': 600 }); }
  line(s, cx, cy, cx, cy - r, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
  wort(s, cx + (zwei ? 222 : 130), cy + (zwei ? 6 : 6), o.r, { fill: C.L, 'font-weight': 600 });
  line(s, cx + 3, cy - r / 2, cx + (zwei ? 216 : 124), cy, { stroke: C.L });
  if (o.r2) {
    const a = (150 * Math.PI) / 180, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    line(s, cx, cy, x, y, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
    wort(s, cx + 222, cy + 60, o.r2, { fill: C.L, 'font-weight': 600 });
    line(s, (cx + x) / 2, (cy + y) / 2 + 3, cx + 216, cy + 56, { stroke: C.L });
    if (o.F2) { pfeil(s, cx, cy - R, cx + 100, cy - R); wort(s, cx + 112, cy - R + 7, o.F2, { fill: C.F, 'font-weight': 600 }); }
  }
  const rr = r * 0.52;
  pfad(s, `M${cx - rr},${cy + 14} A${rr},${rr} 0 0 0 ${cx + rr},${cy + 14}`, { fill: 'none', stroke: C.M, 'stroke-width': 3.2, 'marker-start': '' });
  pfad(s, `M${cx + rr},${cy + 14} A${rr},${rr} 0 0 1 ${cx - rr},${cy + 14}`, { fill: 'none', stroke: C.M, 'stroke-width': 3.2, 'marker-end': ref(s, 'M') });
  wort(s, cx + (zwei ? 222 : 130), cy + (zwei ? 114 : 66), o.M, { fill: C.M, 'font-weight': 600 });
});

/** Kreisquerschnitt des Stifts, n-mal, orange. */
export const flaeche = (o: { d: string; n: number; t?: string; mal?: string }): Bild => bild(250, 'Querschnitt des Stifts', (s) => {
  const X = o.n === 2 ? [210, 430] : [320];
  X.forEach((x, i) => {
    kreis(s, x, 116, 62, { fill: '#f9d9b8', stroke: C.V, 'stroke-width': 3 });
    mittellinie(s, x - 76, 116, x + 76, 116); mittellinie(s, x, 40, x, 192);
    if (!i) massH(s, x - 62, x + 62, 26, o.d, 116);
    wort(s, x, 152, o.n === 2 ? `Fläche ${i + 1}` : 'Fläche', { ...MITTE, 'font-size': 19 });
  });
  if (o.n === 2) wort(s, 320, 124, '+', { ...MITTE, 'font-size': 30, 'font-weight': 700 });
  if (o.t) wort(s, 320, 230, o.t, { ...MITTE, fill: C.V, 'font-weight': 600 });
});

// ---------- Vier Arten der Kraftübertragung ----------
export type Weg = 'form' | 'vor' | 'kraft' | 'stoff';
const WEG_TITEL: Record<Weg, string> = { form: 'Formschluss', vor: 'mit Vorspannung', kraft: 'Kraftschluss', stoff: 'Stoffschluss' };
/** 2 × 2 Felder: So geht das Moment von der Welle zur Nabe. hervor = gelber Rahmen. */
export const wege = (hervor: Weg[] = [], welche: Weg[] = ['form', 'vor', 'kraft', 'stoff']): Bild => bild(welche.length > 2 ? 452 : 228, 'So kommt das Moment in die Nabe', (s) => {
  welche.forEach((w, i) => {
    const x = 8 + (i % 2) * 316, y = 8 + Math.floor(i / 2) * 222, cx = x + 154, cy = y + 126, an = hervor.includes(w);
    rect(s, x, y, 308, 212, { rx: 8, fill: an ? '#fffbe6' : '#fafbfc', stroke: an ? GELB : '#d6d9dd', 'stroke-width': an ? 5 : 1.2 });
    wort(s, cx, y + 30, WEG_TITEL[w], { ...MITTE, 'font-weight': 600, 'font-size': 21 });
    if (w === 'vor') { // Längsschnitt: Keil, Neigung übertrieben
      rect(s, x + 20, cy + 22, 268, 48, STAHL); mittellinie(s, x + 10, cy + 46, x + 298, cy + 46);
      pfad(s, `M${x + 110},${cy - 54} H${x + 240} V${cy + 2} L${x + 110},${cy - 16} Z`, { fill: ref(s, 'hat'), ...RAND });
      pfad(s, `M${x + 80},${cy + 22} V${cy - 20} L${x + 240},${cy + 2} V${cy + 22} Z`, TEIL);
      pfeil(s, x + 22, cy + 2, x + 74, cy + 2);
      return;
    }
    kreis(s, cx, cy, 76, { fill: ref(s, 'hat'), ...RAND });
    if (w === 'stoff') kreis(s, cx, cy, 50, { fill: '#8fd0a8', ...RAND });
    if (w === 'form') pfad(s, `M${cx - 13},${cy} V${cy - 58} H${cx + 13} V${cy} Z`, { fill: '#fff', ...RAND });
    kreis(s, cx, cy, 42, STAHL);
    if (w === 'form') { rect(s, cx - 13, cy - 54, 26, 28, TEIL); orange(s, cx + 13, cy - 54, cx + 13, cy - 40, 5); orange(s, cx - 13, cy - 40, cx - 13, cy - 26, 5); }
    if (w === 'kraft') for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + 0.39, c = Math.cos(a), q = Math.sin(a);
      pfeil(s, cx + 72 * c, cy + 72 * q, cx + 45 * c, cy + 45 * q);
    }
  });
});

// ---------- Keil ----------
/** Keil von der Seite, Neigung stark übertrieben. */
export const keilDreieck = (o: { l: string; dh: string; titel?: string }): Bild => bild(262, o.titel ?? 'Neigung 1 : 100, stark übertrieben', (s) => {
  pfad(s, 'M60,180 V60 L470,120 V180 Z', TEIL);
  line(s, 60, 120, 470, 120, { stroke: C.GRAU, 'stroke-dasharray': '8 5' });
  pfad(s, 'M60,120 V60 L470,120 Z', { fill: '#f9d9b8', stroke: C.V, 'stroke-width': 2 });
  massH(s, 60, 470, 228, o.l, 180);
  line(s, 60, 60, 30, 60); line(s, 60, 120, 30, 120);
  line(s, 36, 60, 36, 120, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  wort(s, 96, 46, o.dh, { fill: C.L, 'font-weight': 600 });
  line(s, 92, 50, 40, 78, { stroke: C.L });
  wort(s, 330, 46, 'übertrieben gezeichnet', { fill: C.GRAU, 'font-size': 19 });
});
/** Nasenkeil wird um einen Weg weiter eingetrieben. */
export const keilTreiben = (weg: string): Bild => dazu(() => B.profil('keil', { titel: 'Keil eintreiben' }), (s) => {
  pfeil(s, 90, 168, 170, 168); wort(s, 88, 148, weg, { fill: C.F, 'font-weight': 600, ...MITTE, x: 110 });
  gross(s, 19);
});
/** Keil drückt die Nabe aus der Mitte (übertrieben). */
export const unwucht: Bild = bild(392, 'Keil verschiebt die Nabe', (s) => {
  const cx = 240, wy = 226, ny = 206;
  kreis(s, cx, ny, 168, { fill: ref(s, 'hat'), ...RAND });
  kreis(s, cx, ny, 112, { fill: '#fff', ...RAND });
  pfad(s, `M${cx - 26},${ny - 104} V${ny - 130} H${cx + 26} V${ny - 104}`, { fill: '#fff', ...RAND });
  kreis(s, cx, wy, 92, STAHL);
  rect(s, cx - 20, ny - 130, 40, 88, TEIL);
  mittellinie(s, cx - 186, ny, cx + 210, ny); mittellinie(s, cx - 100, wy, cx + 210, wy); mittellinie(s, cx, 22, cx, 386);
  kreis(s, cx, ny, 5, { fill: C.INK }); kreis(s, cx, wy, 5, { fill: C.V });
  wort(s, 456, ny - 6, 'Mitte der Nabe'); wort(s, 456, wy + 20, 'Mitte der Welle', { fill: C.V });
  wort(s, 456, 372, 'übertrieben', { fill: C.GRAU, 'font-size': 19 });
});

// ---------- Kraftschlüssige Elemente (halber Schnitt) ----------
export type Spann = 'ringfeder' | 'huelse' | 'stern' | 'buchse' | 'kegel' | 'geteilt';
export const spann = (a: Spann): Bild => bild(a === 'geteilt' ? 340 : 312, 'Kraftschlüssige Verbindung', (s) => {
  if (a === 'geteilt') {
    const cx = 300, cy = 164;
    for (const v of [-1, 1]) {
      pfad(s, `M${cx - 190},${cy + v * 8} H${cx - 71.5} A72,72 0 0 ${v < 0 ? 1 : 0} ${cx + 71.5},${cy + v * 8} H${cx + 190} V${cy + v * 54} H${cx + 112} A124,124 0 0 ${v < 0 ? 0 : 1} ${cx - 112},${cy + v * 54} H${cx - 190} Z`, { fill: ref(s, 'hat'), ...RAND });
    }
    kreis(s, cx, cy, 72, STAHL);
    for (const x of [cx - 158, cx + 158]) {
      rect(s, x - 8, cy - 76, 16, 142, TEIL); rect(s, x - 17, cy - 76, 34, 22, TEIL); rect(s, x - 17, cy + 54, 34, 18, TEIL);
      pfeil(s, x, cy - 122, x, cy - 82); pfeil(s, x, cy + 118, x, cy + 78);
    }
    wort(s, cx, 326, 'zwei Hälften, zwei Schrauben', { ...MITTE });
    return;
  }
  if (a === 'kegel') {
    pfad(s, 'M60,150 H200 L440,190 V290 H60 Z', { fill: C.STAHL, stroke: 'none' });
    pfad(s, 'M60,150 H200 L440,190 V290 M200,150 V290', { fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 2 });
    rect(s, 440, 232, 110, 58, { fill: C.STAHL, stroke: 'none' }); pfad(s, 'M440,232 H550 V290', { fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 2 });
    pfad(s, 'M216,60 H424 V187.3 L216,152.7 Z', { fill: ref(s, 'hat'), ...RAND });
    rect(s, 424, 176, 14, 56, { fill: '#e9eef4', ...RAND }); rect(s, 438, 188, 44, 44, TEIL);
    pfeil(s, 560, 206, 488, 206); wort(s, 488, 192, 'Mutter zieht', { fill: C.F });
    for (const x of [260, 320, 380]) pfeil(s, x, 128 + (x - 216) / 6, x - 3, 155 + (x - 216) / 6);
    orange(s, 216, 152.7, 424, 187.3, 5);
    mittellinie(s, 40, 290, 580, 290);
    wort(s, 330, 48, 'Nabe', { ...MITTE, fill: C.GRAU }); wort(s, 80, 230, 'Welle', { fill: C.GRAU });
    return;
  }
  rect(s, 60, 200, 480, 90, { fill: C.STAHL, stroke: 'none' }); pfad(s, 'M60,290 V200 H540 V290', { fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 2 });
  pfad(s, 'M160,50 H430 V130 H230 V196 H160 Z', { fill: ref(s, 'hat'), ...RAND });
  wort(s, 295, 98, 'Nabe', { ...MITTE, fill: C.GRAU }); wort(s, 80, 250, 'Welle', { fill: C.GRAU });
  mittellinie(s, 40, 290, 560, 290);
  const radial = (x: number) => { pfeil(s, x, 176, x, 197); pfeil(s, x, 154, x, 133); };
  if (a === 'ringfeder') {
    for (const x of [234, 312]) {
      pfad(s, `M${x},130 H${x + 74} V186 L${x},144 Z`, { fill: '#e5bd5b', ...RAND });
      pfad(s, `M${x},200 V148 L${x + 74},190 V200 Z`, TEIL);
    }
  } else if (a === 'huelse') {
    pfad(s, 'M234,130 H264 V178 H276 V130 H322 V178 H334 V130 H386 V200 H363 V152 H351 V200 H305 V152 H293 V200 H234 Z', TEIL);
  } else if (a === 'stern') {
    for (let i = 0; i < 6; i++) pfad(s, `M${236 + i * 23},199 L${252 + i * 23},131 h9 L${245 + i * 23},199 Z`, TEIL);
  } else {
    rect(s, 234, 130, 152, 70, TEIL); rect(s, 248, 157, 128, 16, { fill: '#f9b27a', stroke: C.V, 'stroke-width': 2 });
    for (const x of [270, 312, 354]) { pfeil(s, x, 157, x, 135); pfeil(s, x, 173, x, 195); }
    line(s, 318, 165, 470, 146, {}); wort(s, 474, 152, 'Druckmedium', { fill: C.V });
    return;
  }
  // Druckring mit Spannkraft
  rect(s, 390, 134, 30, 62, { fill: '#e9eef4', ...RAND });
  pfeil(s, 520, 165, 426, 165); wort(s, 434, 152, 'Spannkraft', { fill: C.F });
  if (a !== 'ringfeder') return;
  radial(250); radial(328);
});

// ---------- Keilwelle: Zentrierung ----------
export const zentrierung = (a: 'innen' | 'flanke' | 'offen'): Bild => bild(372, a === 'flanke' ? 'Flankenzentrierung' : 'Innenzentrierung', (s) => {
  const inn = a !== 'flanke', g = inn ? 12 : 0, yi = inn ? 220 : 204;
  rect(s, 90, 56, 460, yi - 56, { fill: ref(s, 'hat'), stroke: 'none' });
  if (!inn) rect(s, 90, yi, 460, 220 - yi, { fill: '#fff' });
  pfad(s, `M${230 - g},${yi} V102 H${410 + g} V${yi} Z`, { fill: '#fff', stroke: 'none' });
  pfad(s, `M90,${yi} H${230 - g} V102 H${410 + g} V${yi} H550`, { fill: 'none', ...RAND });
  pfad(s, 'M90,220 H230 V118 H410 V220 H550 V350 H90 Z', { fill: C.STAHL, stroke: 'none' });
  pfad(s, 'M90,220 H230 V118 H410 V220 H550', { fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 2 });
  wort(s, 320, 180, 'Keil der Welle', { ...MITTE, fill: C.GRAU }); wort(s, 104, 86, 'Nabe', { fill: C.GRAU }); wort(s, 104, 336, 'Welle', { fill: C.GRAU });
  if (a === 'innen') { orange(s, 90, 220, 216, 220); orange(s, 424, 220, 550, 220); wort(s, 320, 270, 'liegt am Innendurchmesser an', { ...MITTE, fill: C.V, 'font-weight': 600 }); }
  if (a === 'flanke') { orange(s, 230, 120, 230, 202); orange(s, 410, 120, 410, 202); wort(s, 320, 270, 'liegt an den Flanken an', { ...MITTE, fill: C.V, 'font-weight': 600 }); }
});
/** Umfangskräfte an 1 oder 6 Mitnehmern. */
export const mitnehmer = (n: 1 | 6): Bild => dazu(() => B.profil(n === 6 ? 'keilwelle' : 'passfeder', { titel: `${n} Mitnehmer` }), (s) => {
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 3, c = Math.cos(a), q = Math.sin(a), r = n === 6 ? 96 : 104;
    const x = 320 + r * c - 22 * -q, y = 190 + r * q - 22 * c, L = n === 6 ? 46 : 100;
    pfeil(s, x - L * -q, y - L * c, x, y);
  }
  wort(s, 320, 382, n === 6 ? 'viele kleine Kräfte' : 'eine grosse Kraft', { ...MITTE, fill: C.F, 'font-weight': 600 });
});

// ---------- Passfeder: Sitz und Schieberad ----------
/** Grenzabmasse in µm für b = 8 mm (Tabellenbuch S. 111, Bereich über 6 bis 10). */
const TOL: Record<string, [number, number]> = { h9: [-36, 0], H9: [0, 36], N9: [-36, 0], JS9: [-18, 18], P9: [-51, -15] };
/** Toleranzfelder der Breite b: Feder, Wellennut, Nabennut. sicht = wie viele Felder. */
export const sitz = (w: string, n: string, sicht = 3): Bild => bild(310, `Breite b: Feder h9, Welle ${w}, Nabe ${n}`, (s) => {
  const y = (v: number) => 118 - v * 2.1;
  wort(s, 20, 28, 'Breite b = 8 mm, Abmasse in µm', { fill: C.GRAU, 'font-size': 19 });
  line(s, 20, y(0), 620, y(0), { 'stroke-width': 2.6 });
  wort(s, 20, y(0) - 8, 'Nulllinie', { fill: C.GRAU, 'font-size': 19 });
  ([['Feder', 'h9', '#f3d98b'], ['Welle', w, '#cfe4f7'], ['Nabe', n, '#d9d9d9']] as const).slice(0, sicht).forEach(([t, k, f], i) => {
    const [lo, hi] = TOL[k], x = 130 + i * 170;
    rect(s, x, y(hi), 82, (hi - lo) * 2.1, { fill: f, ...RAND, 'stroke-width': 1.6 });
    wort(s, x + 41, (y(hi) + y(lo)) / 2 + 7, k, { ...MITTE, 'font-weight': 600, 'font-size': 21 });
    const z = (v: number) => (v === 0 ? '0' : `${v > 0 ? '+' : '−'}${Math.abs(v)}`);
    txt(s, x + 88, y(hi) + (hi === 0 ? -6 : 7), z(hi), { fill: C.L, 'font-size': 19, ...HOF });
    txt(s, x + 88, y(lo) + (lo === 0 ? 20 : 7), z(lo), { fill: C.L, 'font-size': 19, ...HOF });
    wort(s, x + 41, 276, t, { ...MITTE, 'font-weight': 600 });
  });
});
/** Schieberad über einer Passfeder mit Halteschraube (Längsschnitt). */
export const schieberad: Bild = bild(330, 'Schieberad auf der Passfeder', (s) => {
  rect(s, 50, 190, 540, 120, STAHL);
  rect(s, 130, 154, 380, 72, TEIL);
  pfad(s, 'M312,226 V286 H328 V226', { fill: '#dfe5ec', ...RAND });
  pfad(s, 'M298,168 H342 V190 L328,204 V226 H312 V204 L298,190 Z', { fill: '#dfe5ec', ...RAND });
  rect(s, 170, 50, 110, 96, { fill: ref(s, 'hat'), ...RAND });
  line(s, 170, 146, 170, 154, RAND); line(s, 280, 146, 280, 154, RAND);
  mittellinie(s, 36, 308, 604, 308);
  pfeil(s, 292, 100, 400, 100, 'V'); wort(s, 408, 107, 'Nabe schiebt', { fill: C.V, 'font-weight': 600 });
  wort(s, 380, 286, 'Halteschraube', {}); line(s, 376, 280, 330, 262, {});
});

/** Lange Welle: Die Nabe muss bis in die Mitte geschoben werden. */
export const langeWelle: Bild = bild(230, 'Nabe über eine lange Welle schieben', (s) => {
  rect(s, 40, 96, 570, 70, STAHL); rect(s, 330, 82, 110, 28, TEIL);
  for (const y of [40, 167]) rect(s, 60, y, 90, 55, { fill: ref(s, 'hat'), ...RAND });
  line(s, 60, 95, 60, 167, RAND); line(s, 150, 95, 150, 167, RAND);
  mittellinie(s, 24, 131, 626, 131);
  pfeil(s, 162, 62, 320, 62, 'V'); wort(s, 170, 48, 'langer Weg', { fill: C.V, 'font-weight': 600 });
  wort(s, 105, 32, 'Nabe', { ...MITTE, 'font-size': 19 }); wort(s, 385, 70, 'Passfeder', { ...MITTE, 'font-size': 19 });
});

// ---------- Tabellen und Balken ----------
/** Tabelle über die ganze Breite. hell = [Zeile (0 = Kopf), Spalte?] gelb. */
export const tab = (kopf: string[], zeilen: string[][], hell: [number, number?][] = [], breiten?: number[]): Bild => bild(46 + zeilen.length * 40 + 10, 'Tabelle', (s) => {
  const w = breiten ?? kopf.map(() => 1), sum = w.reduce((a, b) => a + b, 0), X = [12];
  w.forEach((b) => X.push(X[X.length - 1] + (b / sum) * 616));
  for (const [r, c] of hell) rect(s, c === undefined ? X[0] : X[c], 8 + r * 40, c === undefined ? 616 : X[c + 1] - X[c], 40, { fill: '#ffe98a' });
  tabelle(s, X, 8, kopf, zeilen, 40);
});
const k = (x: number) => String(x).replace('.', ',');
/** Ausschnitt aus der Passfedertabelle rund um d_1 (Tabellenbuch S. 253). sp = nur diese Spalten gelb. */
export const federTab = (d1: number, sp?: number[]): Bild => {
  const i = PASSFEDERN.indexOf(feder(d1)), a = Math.max(0, Math.min(i - 1, PASSFEDERN.length - 3)), z = PASSFEDERN.slice(a, a + 3), r = i - a + 1;
  return tab(['d_1 über … bis', 'b', 'h', 't_1', 't_2'], z.map((f) => [`${f.von} … ${f.bis}`, k(f.b), k(f.h), k(f.t1), k(f.t2)]), sp ? sp.map((c): [number, number] => [r, c]) : [[r]], [2.1, 1, 1, 1, 1]);
};
/** Waagrechte Balken mit Wert. farbe: V = vorhanden, M = erlaubt. */
export const balken = (titel: string, r: { t: string; v: number; w: string; f?: 'V' | 'M' | 'L' }[], grenze?: number): Bild => bild(46 + r.length * 66, titel, (s) => {
  const max = Math.max(...r.map((x) => x.v)), q = 440 / max;
  wort(s, 14, 26, titel, { fill: C.GRAU, 'font-size': 19 });
  r.forEach((x, i) => {
    const y = 42 + i * 66;
    rect(s, 14, y + 27, Math.max(4, x.v * q), 26, { rx: 3, fill: C[x.f ?? 'V'], opacity: 0.85 });
  });
  if (grenze !== undefined) line(s, 14 + grenze * q, 58, 14 + grenze * q, 40 + r.length * 66, { stroke: ROT, 'stroke-width': 3, 'stroke-dasharray': '9 5' });
  r.forEach((x, i) => {
    const y = 42 + i * 66;
    wort(s, 14, y + 19, x.t);
    wort(s, 24 + Math.max(4, x.v * q), y + 47, x.w, { 'font-weight': 600 });
  });
});
/** Kette von Kästchen, von klein nach gross. */
export const kette = (t: [string, string][], hell = -1): Bild => bild(30 + t.length * 62, 'Von klein nach gross', (s) => {
  t.forEach(([a, b], i) => {
    const y = 12 + i * 62, w = 330 + i * 84;
    rect(s, 14, y, w, 48, { rx: 8, fill: i === hell ? '#ffe98a' : '#eef2f7', stroke: i === hell ? GELB : C.INK, 'stroke-width': 1.6 });
    wort(s, 30, y + 31, a, { 'font-weight': 600, stroke: 'none' }); wort(s, 170, y + 31, b, { stroke: 'none' });
  });
});

// ---------- Stifte ----------
const PLATZ = (i: number): [number, number] => [60 + (i % 2) * 290 + 115, 90 + Math.floor(i / 2) * 140];
/** Stifte mit Namen, einer oder mehrere gelb umrahmt. */
export const stifte = (r: B.Stift[], hell: number[] = [], namen = true): Bild => dazu(() => B.stifte(r, { namen }), (s) => hell.forEach((i) => {
  const [x, y] = PLATZ(i); rect(s, x - 122, y - 42, 244, 110, { rx: 10, fill: 'none', stroke: GELB, 'stroke-width': 5 });
}));
export const REIHE: B.Stift[] = ['zylinder', 'kegel', 'kerb', 'spann'];
/** Stift vor dem Eintreiben: Bohrung von der Stirnseite. */
export const bohrung = (a: B.Stift): Bild => bild(290, `${B.STIFT_NAME[a]} und Bohrung von vorne`, (s) => {
  const y = 130;
  const loch = (cx: number) => { rect(s, cx - 110, 20, 220, 220, { fill: ref(s, 'hat'), ...RAND }); kreis(s, cx, y, 64, { fill: '#fff', ...RAND }); };
  loch(460);
  if (a === 'spann') {
    const c = (cx: number, r: number, w: number, o: number) => pfad(s, `M${cx + r * Math.cos(o)},${y - r * Math.sin(o)} A${r},${r} 0 1 0 ${cx + r * Math.cos(o)},${y + r * Math.sin(o)} L${cx + (r - w) * Math.cos(o)},${y + (r - w) * Math.sin(o)} A${r - w},${r - w} 0 1 1 ${cx + (r - w) * Math.cos(o)},${y - (r - w) * Math.sin(o)} Z`, TEIL);
    c(150, 74, 18, 0.32); c(460, 64, 18, 0.12);
    for (const v of [0.8, 2.4, 3.9, 5.5]) pfeil(s, 460 + 28 * Math.cos(v), y + 28 * Math.sin(v), 460 + 42 * Math.cos(v), y + 42 * Math.sin(v));
  } else if (a === 'kerb') {
    const st = (cx: number, h: number) => {
      const P: string[] = [];
      for (let i = 0; i < 720; i++) {
        const q = (i / 720) * 2 * Math.PI, d = ((q + Math.PI / 2) % ((2 * Math.PI) / 3)) - Math.PI / 3, e = Math.abs(d);
        const r = 62 - (e < 0.1 ? 14 * (1 - e / 0.1) : 0) + (e >= 0.1 && e < 0.5 ? h * Math.sin(((e - 0.1) / 0.4) * Math.PI) : 0);
        P.push(`${(cx + r * Math.cos(q)).toFixed(1)},${(y + r * Math.sin(q)).toFixed(1)}`);
      }
      pfad(s, `M${P.join(' L')} Z`, TEIL);
    };
    st(150, 8); st(460, 2);
  } else { kreis(s, 150, y, a === 'kegel' ? 68 : 63, TEIL); if (a === 'kegel') kreis(s, 150, y, 52, { fill: 'none', ...RAND, 'stroke-dasharray': '8 4' }); kreis(s, 460, y, 63, TEIL); }
  pfeil(s, 246, y, 330, y, 'V');
  wort(s, 150, 272, 'vorher', { ...MITTE }); wort(s, 460, 272, 'in der Bohrung', { ...MITTE });
});
/** Wie tief steckt der Stift: etwa d in jedem Teil. */
export const einstecken: Bild = bild(330, 'Stiftlänge in der Bohrung', (s) => {
  const x = 250, d = 66;
  for (const [y0, y1, a, b] of [[30, 160, 30, 94], [160, 290, 226, 290]]) {
    rect(s, 90, y0, 320, y1 - y0, { fill: ref(s, 'hat'), ...RAND });
    rect(s, x - d / 2, y0 + 1, d, y1 - y0 - 2, { fill: '#fff', stroke: 'none' });
    line(s, x - d / 2, y0, x - d / 2, y1, RAND); line(s, x + d / 2, y0, x + d / 2, y1, RAND);
    rect(s, x - d / 2 - 12, a, d + 24, b - a, { fill: '#fff', ...RAND });
  }
  pfad(s, `M${x - 29},94 H${x + 29} L${x + 33},98 V222 L${x + 29},226 H${x - 29} L${x - 33},222 V98 Z`, TEIL);
  mittellinie(s, x, 14, x, 306);
  mass(s, 94, 160, 448, '≈ d', x + 33); mass(s, 160, 226, 448, '≈ d', x + 33);
  massH(s, x - 33, x + 33, 318, '⌀d', 226, 226, { aussen: true });
});
/** Wanddicke s am Spannstift (Querschnitt, vergrössert). q = s : d. */
export const wand = (d: string, sT: string, q: number): Bild => bild(296, 'Spannstift im Querschnitt', (s) => {
  const cx = 250, cy = 164, R = 96, r = R - Math.max(10, 2 * R * q), a = 0.2, b = (a * R) / r, c = Math.cos, n = Math.sin;
  pfad(s, `M${cx + R * c(a)},${cy - R * n(a)} A${R},${R} 0 1 0 ${cx + R * c(a)},${cy + R * n(a)} L${cx + r * c(b)},${cy + r * n(b)} A${r},${r} 0 1 1 ${cx + r * c(b)},${cy - r * n(b)} Z`, TEIL);
  massH(s, cx - R, cx + R, 40, d, cy);
  const k = -0.75, x = (v: number) => cx + v * c(k), y = (v: number) => cy + v * n(k);
  pfeil(s, x(R + 52), y(R + 52), x(R + 2), y(R + 2), 'L'); pfeil(s, x(r - 46), y(r - 46), x(r - 2), y(r - 2), 'L');
  wort(s, x(R + 56) + 6, y(R + 56) + 2, sT, { fill: C.L, 'font-weight': 600 });
  wort(s, 400, 214, 'Schlitz'); line(s, 396, 206, cx + R + 4, cy + 4, {});
});
/** Deckel mit zwei Passstiften, richtig und um 180° gedreht. */
export const deckel = (sym: boolean): Bild => bild(300, sym ? 'Stifte symmetrisch' : 'Stifte unsymmetrisch', (s) => {
  const P: [number, number][] = sym ? [[-86, 56], [86, -56]] : [[-86, 56], [46, -56]];
  [170, 470].forEach((cx, i) => {
    rect(s, cx - 120, 44, 240, 180, { rx: 14, fill: '#e6ebf1', ...RAND });
    P.forEach(([x, y]) => kreis(s, cx + x, 134 + y, 17, { fill: '#fff', ...RAND }));
    (i ? P.map(([x, y]) => [-x, -y]) : P).forEach(([x, y]) => {
      const gut = P.some((q) => q[0] === x && q[1] === y);
      kreis(s, cx + x, 134 + y, 13, gut ? TEIL : { fill: '#f6c9cc', stroke: ROT, 'stroke-width': 3 });
    });
    wort(s, cx, 254, i ? 'Deckel verdreht' : 'Deckel richtig', { ...MITTE });
    wort(s, cx, 284, i && !sym ? 'passt nicht' : 'passt', { ...MITTE, 'font-weight': 600, fill: i && !sym ? ROT : C.M });
  });
  wort(s, 320, 28, 'weiss = Löcher, gelb oder rot = Stifte', { ...MITTE, fill: C.GRAU, 'font-size': 19 });
});
/** Ein Stift im Einsatz: Zweck in einem Bild. */
export const zweck = (a: 'lage' | 'fest' | 'sicher' | 'bau'): Bild => a === 'lage' ? deckel(false) : a === 'fest' ? () => B.querstift({ M: 'M', F: 'F : 2', schnitte: true }) : bild(260, a === 'bau' ? 'Stift hält eine Feder' : 'Stift mit Sollbruchstelle', (s) => {
  if (a === 'bau') {
    rect(s, 60, 150, 200, 80, { fill: ref(s, 'hat'), ...RAND }); rect(s, 140, 50, 34, 150, TEIL);
    pfad(s, `M174,84 h30 ${Array.from({ length: 9 }, () => 'l14,-22 l14,44 l0,-22').join(' ')} h40`, { fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 4 });
    pfeil(s, 500, 84, 590, 84); wort(s, 500, 60, 'Federkraft', { fill: C.F }); wort(s, 30, 40, 'Stift'); wort(s, 330, 200, 'Der Stift ist selbst das Bauteil');
    return;
  }
  rect(s, 120, 50, 200, 160, { fill: ref(s, 'hat'), ...RAND }); rect(s, 326, 50, 200, 160, { fill: ref(s, 'hat'), ...RAND });
  pfad(s, 'M190,106 H314 L323,120 L332,106 H456 V154 H332 L323,140 L314,154 H190 Z', TEIL);
  pfeil(s, 70, 200, 70, 90); pfeil(s, 576, 60, 576, 170); wort(s, 56, 230, 'F', { fill: C.F }); wort(s, 570, 210, 'F', { fill: C.F });
  s.append(el('ellipse', { cx: 323, cy: 130, rx: 30, ry: 40, fill: 'none', stroke: GELB, 'stroke-width': 5 }));
  wort(s, 323, 244, 'hier bricht er zuerst', { ...MITTE, fill: C.V, 'font-weight': 600 });
});
/** Schrauben über Kreuz oder der Reihe nach. */
export const kreuz: Bild = bild(300, 'Schrauben über Kreuz anziehen', (s) => {
  const cx = 320, cy = 150, folge = [1, 5, 3, 2, 6, 4];
  kreis(s, cx, cy, 134, { fill: '#e5bd5b', ...RAND }); kreis(s, cx, cy, 62, STAHL);
  mittellinie(s, cx - 146, cy, cx + 146, cy); mittellinie(s, cx, cy - 146, cx, cy + 146);
  folge.forEach((n, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 3, x = cx + 98 * Math.cos(a), y = cy + 98 * Math.sin(a);
    kreis(s, x, y, 21, { fill: '#fff', ...RAND }); txt(s, x, y + 8, String(n), { ...MITTE, 'font-size': 22, 'font-weight': 700 });
  });
});

/** Bolzen in der Ansicht: mit oder ohne Kopf, mit oder ohne Splintloch. */
export const bolzenForm = (kopf: boolean, loch: boolean, hell?: 'kopf' | 'loch', masse?: [string, string]): Bild => bild(masse ? 270 : 210, 'Bolzen', (s) => {
  const y = 106, x0 = 140, x1 = 500;
  if (kopf) pfad(s, `M${x0 - 34},${y - 66} H${x0} V${y + 66} H${x0 - 34} L${x0 - 38},${y + 62} V${y - 62} Z`, TEIL);
  pfad(s, `M${x0 + (kopf ? 0 : 6)},${y - 42} H${x1 - 6} L${x1},${y - 36} V${y + 36} L${x1 - 6},${y + 42} H${x0 + (kopf ? 0 : 6)} ${kopf ? '' : `L${x0},${y + 36} V${y - 36}`} Z`, TEIL);
  line(s, x1 - 6, y - 42, x1 - 6, y + 42, RAND); if (!kopf) line(s, x0 + 6, y - 42, x0 + 6, y + 42, RAND);
  const L = loch ? (kopf ? [x1 - 48] : [x0 + 48, x1 - 48]) : [];
  L.forEach((x) => { kreis(s, x, y, 11, { fill: '#fff', ...RAND }); mittellinie(s, x, y - 26, x, y + 26); });
  mittellinie(s, x0 - (kopf ? 54 : 16), y, x1 + 16, y);
  if (masse) { massH(s, x0, x1, 232, masse[1], y + (kopf ? 66 : 42), y + 42); mass(s, y - 42, y + 42, x1 + 60, masse[0], x1); }
  const gelb = { fill: 'none', stroke: GELB, 'stroke-width': 5 };
  if (hell === 'kopf') s.append(el('ellipse', { cx: x0 - 18, cy: y, rx: 40, ry: 84, ...gelb }));
  if (hell === 'loch') (loch ? L : [x1 - 48]).forEach((x) => kreis(s, x, y, 28, gelb));
});
export { kraft };
