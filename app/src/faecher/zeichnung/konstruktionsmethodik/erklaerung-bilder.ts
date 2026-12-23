// Bilder nur für die Bild-Erklärung «Konstruktionsmethodik»: Phasenkette, Karten, Methodenbilder, Ziel-Skala, Kostenbalken,
// Zählbilder zum morphologischen Kasten, Tabellen und S-Diagramm, die sich Schritt für Schritt füllen. Eigene Motive.
import { C, blatt, el, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import type { ChoiceAsk, Task } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';
import { KLAUSUR } from './klausur';

export type S = SVGSVGElement;
type A = Record<string, string | number>;
export const ROT = '#b3261e';
export const mitte: A = { 'text-anchor': 'middle' };
const fett: A = { 'font-weight': 700 };
export const T = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 18, ...o });
export const R = (s: S, x: number, y: number, w: number, h: number, o: A = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5, rx: 6, ...o }));
export const L = (s: S, x1: number, y1: number, x2: number, y2: number, o: A = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 2, ...o }));
const K = (s: S, cx: number, cy: number, r: number, o: A = {}) => s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5, ...o }));
const Z = (s: S, points: string, o: A = {}) => s.append(el('polyline', { points, fill: 'none', stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', ...o }));
export function pfeil(s: S, x1: number, y1: number, x2: number, y2: number, farbe: string = C.INK, w = 3) {
  const a = Math.atan2(y2 - y1, x2 - x1), k = 12;
  L(s, x1, y1, x2 - Math.cos(a) * k * 0.8, y2 - Math.sin(a) * k * 0.8, { stroke: farbe, 'stroke-width': w });
  const p = [[x2, y2], [x2 - k * Math.cos(a - 0.4), y2 - k * Math.sin(a - 0.4)], [x2 - k * Math.cos(a + 0.4), y2 - k * Math.sin(a + 0.4)]];
  s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill: farbe }));
}
/** Haken (grün) und Kreuz (rot), Mitte bei x, y. */
export const haken = (s: S, x: number, y: number) => Z(s, `${x - 8},${y} ${x - 2},${y + 7} ${x + 9},${y - 8}`, { stroke: C.M, 'stroke-width': 4 });
export const kreuz = (s: S, x: number, y: number) => { for (const k of [1, -1]) L(s, x - 7, y - 7 * k, x + 7, y + 7 * k, { stroke: ROT, 'stroke-width': 4, 'stroke-linecap': 'round' }); };

/** Text in Zeilen mit höchstens n Zeichen. */
export function um(t: string, n: number): string[] {
  const z: string[] = [];
  for (const w of t.split(' ')) {
    if (z.length && (z[z.length - 1] + ' ' + w).length <= n) z[z.length - 1] += ' ' + w; else z.push(w);
  }
  return z;
}

// ---------- Aufgabe lesen ----------
const ALLE = [...AUFGABEN, ...KLAUSUR];
const auf = (id: string): Task => ALLE.find((t) => t.id === id)!;
/** Bild der Aufgabe selbst. */
export const roh = (id: string, p: unknown): Bild => () => auf(id).draw!(p);
/** Fett gedruckter Text der Aufgabe (die Angabe, die man zuordnen muss). */
export const angabe = (id: string, p: unknown) => /<b>(.*?)<\/b>/.exec(auf(id).text(p))![1];
export const frage = (id: string, p: unknown, n = 0) => auf(id).asks(p)[n] as ChoiceAsk;
export const antwort = (id: string, p: unknown, n = 0) => { const a = frage(id, p, n); return a.opts[a.a]; };
/** Eintrag, dessen Schlüssel am Anfang des Textes steht. Fehlt er, gibt es einen Fehler (Test merkt es). */
export function zu<X>(tab: Record<string, X>, text: string): X {
  const k = Object.keys(tab).find((x) => text.startsWith(x));
  if (!k) throw new Error(`Bild-Erklärung Konstruktionsmethodik: kein Eintrag für «${text}»`);
  return tab[k];
}

// ---------- Phasenkette ----------
const PF = ['#dbe7f5', '#e3f1e6', '#fdebd8', '#ece4f6'];
export const LEITFRAGE = ['Was wird verlangt?', 'Welche Ideen gibt es?', 'Welche Lösung ist die beste?', 'Wie wird das Teil gefertigt?'];
function phasenIcon(s: S, i: number, x: number, y: number) { // Mitte x, Oberkante y, Höhe 62
  if (i === 0) { // Klemmbrett mit Liste
    R(s, x - 24, y + 4, 48, 58, { rx: 3 }); R(s, x - 11, y, 22, 10, { fill: C.GRAU, rx: 2 });
    for (let k = 0; k < 3; k++) { Z(s, `${x - 18},${y + 22 + k * 14} ${x - 14},${y + 26 + k * 14} ${x - 8},${y + 17 + k * 14}`, { stroke: C.M }); L(s, x - 3, y + 22 + k * 14, x + 18, y + 22 + k * 14, { stroke: C.GRAU }); }
  } else if (i === 1) { // Glühlampe
    K(s, x, y + 26, 20, { fill: '#fff3bf', 'stroke-width': 2 }); R(s, x - 9, y + 45, 18, 14, { fill: C.STAHL, rx: 2 });
    Z(s, `${x - 7},${y + 28} ${x - 3},${y + 20} ${x + 3},${y + 28} ${x + 7},${y + 20}`, { stroke: C.V });
    for (const a of [200, 235, 270, 305, 340]) { const r = (a * Math.PI) / 180; L(s, x + 25 * Math.cos(r), y + 26 + 25 * Math.sin(r), x + 33 * Math.cos(r), y + 26 + 33 * Math.sin(r), { stroke: C.V }); }
  } else if (i === 2) { // zwei Varianten zum Vergleichen
    R(s, x - 50, y + 6, 46, 52, { rx: 2 }); R(s, x + 4, y + 6, 46, 52, { rx: 2 });
    s.append(el('rect', { x: x - 40, y: y + 24, width: 26, height: 16, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
    K(s, x + 27, y + 32, 12, { fill: C.STAHL, stroke: C.STAHLRAND });
  } else { // Zeichnungsblatt mit Mass und Schriftfeld
    R(s, x - 42, y + 2, 84, 58, { rx: 0 }); s.append(el('rect', { x: x - 28, y: y + 24, width: 40, height: 16, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    L(s, x - 28, y + 15, x + 12, y + 15, { stroke: C.L, 'stroke-width': 1 }); for (const q of [-28, 12]) L(s, x + q, y + 11, x + q, y + 24, { stroke: C.L, 'stroke-width': 1 });
    s.append(el('rect', { x: x + 14, y: y + 46, width: 28, height: 14, fill: '#dbe7f5', stroke: C.INK, 'stroke-width': 1 }));
  }
}
/** Vier Phasen nebeneinander. bis = nur die ersten n zeigen, zettel = Angabe unten, an = Phase, zu der sie gehört (sonst «?»). */
export function kette(o: { bis?: number; mark?: number; frage?: number; zettel?: string; an?: number; nein?: number; leit?: boolean; fest?: boolean } = {}): S {
  const z = o.zettel ? um(o.zettel, 34) : [], h = 206 + (z.length ? 34 + z.length * 22 + 20 : 0);
  const s = blatt(h, 'Phasen des Konstruktionsprozesses');
  for (let i = 0; i < 4; i++) {
    const x = 12 + i * 156, w = 142, da = i < (o.bis ?? 4), m = o.mark === i;
    R(s, x, 14, w, 44, { fill: da ? PF[i] : '#f4f6f8', stroke: m ? C.V : C.INK, 'stroke-width': m ? 4 : 2 });
    T(s, x + w / 2, 42, da ? (o.frage === i ? `${i + 1} ?` : `${i + 1} ${B.PHASEN[i]}`) : '?', { ...mitte, ...fett, fill: o.frage === i || !da ? C.V : C.INK });
    if (i < 3) pfeil(s, x + w, 36, x + w + 14, 36, C.L, 3);
    if (da) phasenIcon(s, i, x + w / 2, 68);
    if (da && (o.leit ?? true)) um(LEITFRAGE[i], 15).forEach((t, k) => T(s, x + w / 2, 156 + k * 22, t, { ...mitte, ...(m ? fett : {}), fill: m ? C.V : C.GRAU }));
    if (o.nein === i) kreuz(s, x + w - 12, 74);
  }
  if (z.length) {
    const bw = Math.max(...z.map((t) => t.length)) * 9.6 + 34, bh = z.length * 22 + 18, y = h - bh - 8;
    const cx = o.an === undefined ? 320 : Math.min(Math.max(83 + o.an * 156, bw / 2 + 8), 632 - bw / 2);
    if (o.an !== undefined) pfeil(s, 83 + o.an * 156, y, 83 + o.an * 156, 188, C.V, 4);
    R(s, cx - bw / 2, y, bw, bh, { fill: '#fff6a8', rx: 3 });
    z.forEach((t, k) => T(s, cx, y + 25 + k * 22, t, mitte));
    if (o.an === undefined && !o.fest) T(s, cx + bw / 2 + 16, y + bh / 2 + 8, '?', { ...mitte, ...fett, 'font-size': 26, fill: C.V });
  }
  return s;
}

// ---------- Karten nebeneinander ----------
export interface Karte { k: string; t?: string; ok?: boolean; mark?: boolean; matt?: boolean; farbe?: string }
/** Karten mit Titel und Text. ok = Haken / Kreuz, mark = orange umrandet. */
export function karten(titel: string, ks: Karte[], sp = 2): S {
  const w = (628 - (sp - 1) * 12) / sp, n = Math.floor((w - 20) / 9.1);
  const kz = ks.map((k) => um(k.k, Math.floor((w - (k.ok === undefined ? 20 : 48)) / 10.4))), tz = ks.map((k) => (k.t ? um(k.t, n) : []));
  const hs: number[] = [];
  for (let i = 0; i < ks.length; i += sp) hs.push(Math.max(...ks.slice(i, i + sp).map((_, j) => 20 + (kz[i + j].length + tz[i + j].length) * 23 + (tz[i + j].length ? 4 : 0))));
  const top = titel ? 42 : 8, s = blatt(top + hs.reduce((a, b) => a + b + 10, 0), titel || 'Vergleich');
  if (titel) T(s, 320, 28, titel, { ...mitte, ...fett, fill: C.L });
  let y = top;
  ks.forEach((k, i) => {
    const x = 6 + (i % sp) * (w + 12), h = hs[Math.floor(i / sp)];
    R(s, x, y, w, h, { fill: k.mark ? '#fdebd8' : k.farbe ?? '#fff', stroke: k.mark ? C.V : C.GRAU, 'stroke-width': k.mark ? 3.5 : 1.5 });
    kz[i].forEach((t, j) => T(s, x + 12, y + 27 + j * 23, t, { ...fett, fill: k.matt ? C.GRAU : C.INK }));
    tz[i].forEach((t, j) => T(s, x + 12, y + 31 + (kz[i].length + j) * 23, t, { fill: k.matt ? C.GRAU : C.INK }));
    if (k.ok === true) haken(s, x + w - 20, y + 20); if (k.ok === false) kreuz(s, x + w - 20, y + 20);
    if (i % sp === sp - 1) y += h + 10;
  });
  return s;
}
/** Zwei Fälle gegenüber: links der richtige, rechts der naheliegende falsche. */
export const statt = (a: string, at: string, b: string, bt: string, titel = ''): Bild => () => karten(titel, [{ k: a, t: at, ok: true, mark: true }, { k: b, t: bt, ok: false }]);

// ---------- Quellen einer Produktidee ----------
export const QUELLEN = ['Trendstudie', 'Kundenwunsch', 'Marktanalyse', 'Patentlage', 'interner Wunsch', 'Produktanalyse'];
export function quellen(mark?: number): S {
  const s = blatt(330, 'Quellen einer Produktidee');
  const wer = ['Zukunft', 'Kunde', 'Konkurrenz', 'Schutzrecht', 'eigene Firma', 'altes Produkt'];
  QUELLEN.forEach((q, i) => {
    const x = i % 2 ? 420 : 10, y = 12 + Math.floor(i / 2) * 104, m = i === mark;
    R(s, x, y, 210, 74, { fill: m ? '#fdebd8' : '#f4f6f8', stroke: m ? C.V : C.GRAU, 'stroke-width': m ? 4 : 1.5 });
    T(s, x + 105, y + 30, q, { ...mitte, ...fett }); T(s, x + 105, y + 56, wer[i], { ...mitte, fill: C.GRAU });
    pfeil(s, i % 2 ? 418 : 222, y + 37, i % 2 ? 374 : 266, 156 + (Math.floor(i / 2) - 1) * 22, m ? C.V : '#9aa6b2', m ? 5 : 3);
  });
  K(s, 320, 146, 26, { fill: '#fff3bf', 'stroke-width': 2 }); R(s, 309, 170, 22, 16, { fill: C.STAHL, rx: 2 });
  T(s, 320, 216, 'Produktidee', { ...mitte, ...fett, fill: C.L });
  return s;
}

// ---------- Muss- und Wunschziel ----------
/** Mussziel: Grenze mit verbotener Zone. Wunschziel: Pfeil «je mehr, desto besser». */
export function ziel(muss: boolean, titel: string, gut: string, schlecht: string, o: { frage?: boolean } = {}): S {
  const s = blatt(210, 'Mussziel oder Wunschziel');
  um(titel, 60).forEach((t, i) => T(s, 320, 28 + i * 22, t, { ...mitte, ...fett }));
  const y = 78;
  if (o.frage) {
    R(s, 20, y, 600, 52, { fill: '#f4f6f8', rx: 0 }); T(s, 320, y + 34, '?', { ...mitte, ...fett, 'font-size': 28, fill: C.V });
    T(s, 20, y + 84, muss ? 'erfüllt' : 'nicht erfüllt'); T(s, 620, y + 84, muss ? 'nicht erfüllt' : 'erfüllt', { 'text-anchor': 'end' });
    return s;
  }
  if (muss) {
    R(s, 20, y, 380, 52, { fill: '#cfe8d3', rx: 0 }); R(s, 400, y, 220, 52, { fill: '#f6c9c5', rx: 0 });
    L(s, 400, y - 14, 400, y + 66, { stroke: ROT, 'stroke-width': 5 });
    T(s, 210, y + 33, 'Lösung brauchbar', { ...mitte, fill: C.M, ...fett }); T(s, 510, y + 33, 'unbrauchbar', { ...mitte, fill: ROT, ...fett });
    T(s, 210, y + 84, gut, mitte); T(s, 510, y + 84, schlecht, mitte); T(s, 320, y + 116, 'feste Grenze = Mussziel (M)', { ...mitte, ...fett, fill: ROT });
  } else {
    ['#eaf4ec', '#d6ebda', '#bfe0c5', '#a5d3ae', '#8bc697'].forEach((f, i) => R(s, 20 + i * 120, y, 120, 52, { fill: f, rx: 0, 'stroke-width': 0 }));
    pfeil(s, 40, y + 26, 604, y + 26, C.M, 5);
    T(s, 20, y + 84, schlecht); T(s, 620, y + 84, gut, { 'text-anchor': 'end' }); T(s, 320, y + 116, 'keine Grenze, nur besser = Wunschziel (W)', { ...mitte, ...fett, fill: C.M });
  }
  return s;
}

// ---------- Kosten ----------
const KF = ['#a9c4e8', '#bfe0c5', '#f6b88f', '#d3c3ec'];
/** Gestapelter Kostenbalken mit Grenze. bis = Anzahl gezeigte Teile. */
export function kostenBalken(teile: [string, number][], grenze: number, o: { bis?: number; summe?: string; zeigGrenze?: boolean } = {}): S {
  const bis = o.bis ?? teile.length, max = 6.4, X = (c: number) => 20 + (c / max) * 600, s = blatt(218, 'Kosten pro Stück');
  let c = 0;
  teile.forEach(([n, k], i) => {
    if (i < bis) R(s, X(c), 70, X(c + k) - X(c), 50, { fill: KF[i], rx: 0 });
    R(s, 20 + (i % 2) * 300, 156 + Math.floor(i / 2) * 28, 18, 18, { fill: i < bis ? KF[i] : '#fff', rx: 0 });
    T(s, 46 + (i % 2) * 300, 171 + Math.floor(i / 2) * 28, `${n}: CHF ${k.toFixed(2).replace('.', ',')}`, { fill: i < bis ? C.INK : C.GRAU });
    if (i < bis) c += k;
  });
  L(s, 20, 120, 620, 120); for (let k = 0; k <= 6; k++) { L(s, X(k), 120, X(k), 127); T(s, X(k), 144, String(k), mitte); }
  if (o.zeigGrenze) { L(s, X(grenze), 40, X(grenze), 126, { stroke: ROT, 'stroke-width': 4 }); T(s, X(grenze), 30, 'Grenze CHF 5.–', { ...mitte, ...fett, fill: ROT }); }
  if (o.summe) T(s, Math.min(X(c), 330), 60, o.summe, { 'text-anchor': 'end', ...fett, fill: C.V });
  return s;
}
/** Kasten – Rechenzeichen – Kasten: ein Ergebnis nach dem andern. */
export function rechenweg(k: { n: string; w: string }[], z: string[], bis: number): S {
  const s = blatt(130, 'Rechenweg'), w = (628 - (k.length - 1) * 54) / k.length;
  k.forEach((q, i) => {
    const x = 6 + i * (w + 54), da = i < bis;
    R(s, x, 14, w, 92, { fill: i === bis - 1 ? '#fdebd8' : da ? '#dbe7f5' : '#fff', stroke: i === bis - 1 ? C.V : C.GRAU, 'stroke-width': i === bis - 1 ? 3 : 1.5 });
    um(q.n, Math.floor((w - 10) / 9)).forEach((t, j) => T(s, x + w / 2, 38 + j * 22, t, { ...mitte, fill: C.GRAU }));
    T(s, x + w / 2, 94, da ? q.w : '?', { ...mitte, ...fett, 'font-size': 20, fill: da ? C.INK : C.V });
    if (i < k.length - 1) { pfeil(s, x + w + 4, 76, x + w + 50, 76, C.L, 3); T(s, x + w + 27, 62, z[i], { ...mitte, ...fett, fill: C.L }); }
  });
  return s;
}

// ---------- Personen, Methodenbilder ----------
const person = (s: S, x: number, y: number, farbe: string = C.STAHL) => {
  s.append(el('path', { d: `M${x - 20},${y + 44} Q${x - 20},${y + 16} ${x},${y + 16} Q${x + 20},${y + 16} ${x + 20},${y + 44} Z`, fill: farbe, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  K(s, x, y, 13, { fill: '#f7dcc4' });
};
const blase = (s: S, x: number, y: number, t: string, zx: number, zy: number) => {
  s.append(el('polygon', { points: `${x - 8},${y + 12} ${x + 10},${y + 12} ${zx},${zy}`, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
  s.append(el('ellipse', { cx: x, cy: y, rx: t.length * 5.4 + 16, ry: 19, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 })); T(s, x, y + 6, t, mitte);
};
/** Personen im Kreis, jede mit einem Blatt. Nach r Runden stehen r Zeilen darauf. Pfeile = Weitergabe. */
export function kreis635(n: number, r: number, o: { pfeile?: boolean; text?: string; einBlatt?: boolean } = {}): S {
  const s = blatt(400, 'Methode 635: Blätter wandern im Kreis'), cx = 320, cy = 190;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n, x = cx + 230 * Math.cos(a), y = cy + 135 * Math.sin(a);
    person(s, x - 22, y - 8, KF[i % 4]);
    const hell = o.einBlatt && i > 0;
    R(s, x + 6, y - 22, 40, 58, { rx: 1, fill: hell ? '#eceff2' : '#fff' });
    if (!hell) for (let z = 0; z < n; z++) L(s, x + 11, y - 15 + (z * 46) / (n - 1), x + 41, y - 15 + (z * 46) / (n - 1), { stroke: z < r ? C.M : '#d4dae0', 'stroke-width': z < r ? 4 : 1.5 });
    if (o.pfeile ?? true) {
      const b = a + Math.PI / n, d = 0.13; const P = (q: number) => [cx + 160 * Math.cos(q), cy + 88 * Math.sin(q)];
      const [p1, p2] = [P(b - d - 0.12), P(b + d + 0.12)]; pfeil(s, p1[0], p1[1], p2[0], p2[1], C.V, 3);
    }
  }
  (o.text ? o.text.split('|') : []).forEach((t, i) => T(s, cx, cy - 2 + i * 26, t, { ...mitte, ...fett, fill: i ? C.V : C.L, 'font-size': 20 }));
  return s;
}
/** Kleines Szenenbild je Methode (Reihenfolge wie in aufgaben.ts). */
export function methode(i: number): S {
  if (i === 2) return kreis635(6, 1, { text: '3 Ideen|5-mal weiter' });
  if (i === 3) return B.morphKasten(['Teilfunktion 1', 'Teilfunktion 2', 'Teilfunktion 3'], [['Lösung 1.1', 'Lösung 1.2', 'Lösung 1.3'], ['Lösung 2.1', 'Lösung 2.2'], ['Lösung 3.1', 'Lösung 3.2', 'Lösung 3.3']]);
  if (i === 5) return B.blackBox({ titel: 'Was macht das System?', ein: ['geht hinein'], aus: ['kommt heraus'], rand: ['Umwelt'] });
  const s = blatt(300, 'Methode der Lösungssuche');
  if (i === 0) {
    R(s, 400, 20, 225, 190, { fill: '#2f4f46', rx: 3, stroke: '#8a6d3b', 'stroke-width': 5 });
    ['Klemme', 'Magnet', 'Bajonett', 'Klett', '…'].forEach((t, k) => T(s, 424, 54 + k * 32, `– ${t}`, { fill: '#fff' }));
    [70, 180, 290].forEach((x, k) => person(s, x, 200, KF[k])); blase(s, 70, 130, 'Magnet!', 72, 182); blase(s, 180, 62, 'Klett!', 180, 182); blase(s, 295, 130, 'Bajonett!', 290, 182);
    T(s, 320, 280, 'laut, spontan, für alle sichtbar notiert', { ...mitte, ...fett, fill: C.V });
  } else if (i === 1) {
    [60, 150].forEach((x, k) => { person(s, x, 100, KF[k]); R(s, x - 24, 160, 48, 32, { fill: '#fff6a8', rx: 1 }); L(s, x - 16, 172, x + 14, 170, { stroke: C.GRAU }); L(s, x - 16, 182, x + 6, 181, { stroke: C.GRAU }); });
    T(s, 105, 40, '1. still notieren', { ...mitte, ...fett, fill: C.L }); pfeil(s, 210, 140, 280, 140, C.V, 5);
    T(s, 455, 40, '2. aufhängen, kommentieren', { ...mitte, ...fett, fill: C.L }); R(s, 300, 60, 320, 170, { fill: '#e9d9b8', stroke: '#8a6d3b', 'stroke-width': 4, rx: 3 });
    ['Klemme', 'Magnet', 'Stift', 'Klett', 'Gewinde', 'Keil'].forEach((t, k) => { const x = 314 + (k % 3) * 100, y = 76 + Math.floor(k / 3) * 74; R(s, x, y, 92, 58, { fill: ['#fff6a8', '#cfe8ff', '#ffd6e0'][k % 3], rx: 0, 'stroke-width': 1 }); T(s, x + 46, y + 36, t, mitte); });
    T(s, 320, 276, 'zuerst jeder für sich, dann alle zusammen', { ...mitte, ...fett, fill: C.V });
  } else {
    [['Objekt-', 'Was ist es?'], ['Operations-', 'Wie geht es?'], ['Lösungs-', 'Welche Prinzipien?']].forEach(([a, b], k) => { const x = 20 + k * 204; R(s, x, 40, 190, 170, { fill: PF[k], 'stroke-width': 2.5, rx: 4 }); L(s, x + 20, 40, x + 20, 210); T(s, x + 105, 100, a, { ...mitte, ...fett, 'font-size': 20 }); T(s, x + 105, 126, 'katalog', { ...mitte, ...fett, 'font-size': 20 }); T(s, x + 105, 176, b, { ...mitte, fill: C.GRAU }); });
    T(s, 320, 262, 'geordnete Sammlungen zum Nachschlagen', { ...mitte, ...fett, fill: C.V });
  }
  return s;
}
/** Zwei Gruppen von Methoden. mark = 0 intuitiv, 1 systematisch; name = Methode, die man einordnet. */
export function gruppen(name?: string, wo?: number): S {
  const s = blatt(300, 'Intuitiv und systematisch');
  [['intuitiv', 'freie Eingebung', ['Brainstorming', 'Kärtchentechnik', 'Methode 635']], ['systematisch', 'festes Schema', ['Morphologischer Kasten', 'Konstruktionskatalog', 'Black-Box']]].forEach(([t, u, l], g) => {
    const x = 8 + g * 318, m = wo === g;
    R(s, x, 10, 306, 276, { fill: PF[1 - g], stroke: m ? C.V : C.GRAU, 'stroke-width': m ? 4 : 1.5 });
    T(s, x + 153, 42, t as string, { ...mitte, ...fett, 'font-size': 22 }); T(s, x + 153, 70, u as string, { ...mitte, fill: C.GRAU });
    (l as string[]).forEach((q, k) => { const z = wo !== undefined || !name, h = q === name; R(s, x + 20, 90 + k * 62, 266, 46, { fill: h && z ? '#fdebd8' : '#fff', stroke: h && z ? C.V : C.GRAU, 'stroke-width': h && z ? 3 : 1 }); T(s, x + 153, 119 + k * 62, h && !z ? '…' : q, { ...mitte, ...(h ? fett : {}) }); });
  });
  return s;
}
/** Dauer der drei Methoden als Balken in Minuten. */
export function dauer(bis: number, mark?: number): S {
  const s = blatt(250, 'Dauer der Methoden'), X = (v: number) => 200 + v * 9.4;
  T(s, 200, 28, 'Dauer in Minuten', { ...fett, fill: C.L });
  for (let k = 0; k <= 40; k += 10) { L(s, X(k), 44, X(k), 206, { stroke: '#c9d1da', 'stroke-width': 1 }); T(s, X(k), 230, String(k), mitte); }
  [['Brainstorming', 20, 20], ['Kärtchentechnik', 20, 30], ['Methode 635', 30, 40]].forEach(([n, a, b], i) => {
    const y = 54 + i * 52, m = i === mark; T(s, 10, y + 26, n as string, m ? { ...fett, fill: C.V } : {});
    if (i >= bis && !m) return;
    R(s, X(0), y + 6, X(a as number) - X(0), 30, { fill: '#a9c4e8', rx: 0, stroke: m ? C.V : C.L, 'stroke-width': m ? 3 : 1.5 });
    if (b !== a) R(s, X(a as number), y + 6, X(b as number) - X(a as number), 30, { fill: '#dbe7f5', rx: 0, stroke: m ? C.V : C.L, 'stroke-dasharray': '5 4', 'stroke-width': m ? 3 : 1.5 });
  });
  return s;
}

// ---------- Morphologischer Kasten zählen ----------
/** Pro Zeile die Anzahl Teillösungen als Kästchen. bis = Zeilen mit gezeigter Zahl, x = gesuchte Zeile. */
export function zaehlen(fkt: string[], n: number[], bis: number, o: { x?: number; fest?: number[]; zahl?: boolean } = {}): S {
  const s = blatt(26 + fkt.length * 50, 'Teillösungen pro Zeile zählen');
  fkt.forEach((t, i) => {
    const y = 16 + i * 50, a = i < bis, q = o.x === i;
    T(s, 8, y + 26, t);
    if (q && !o.zahl) R(s, 262, y + 2, 236, 34, { fill: '#fff', stroke: C.V, 'stroke-dasharray': '6 4', 'stroke-width': 2 });
    else for (let j = 0; j < n[i]; j++) { const f = o.fest?.[i] !== undefined, m = !f || o.fest![i] === j; R(s, 262 + j * 60, y + 2, 52, 34, { fill: !m ? '#fff' : a || q ? (q || f ? '#fdebd8' : '#dbe7f5') : '#f4f6f8', stroke: m && (a || q) ? (q || f ? C.V : C.L) : '#c9d1da', rx: 4 }); }
    T(s, 520, y + 27, q && !o.zahl ? `m_${i + 1} = ?` : a || q ? `m_${i + 1} = ${o.fest?.[i] !== undefined ? 1 : n[i]}` : '', { ...fett, fill: q || o.fest?.[i] !== undefined ? C.V : C.L, 'font-size': 20 });
  });
  return s;
}
/** Baum: Jede Wahl der ersten Zeile geht mit jeder Wahl der zweiten zusammen. */
export function baum(a: string[], b: string[]): S {
  const s = blatt(290, 'Jede mit jeder: Baum der Möglichkeiten'), n = a.length * b.length, dx = 600 / n;
  T(s, 320, 26, `${a.length} · ${b.length} = ${n} Wege`, { ...mitte, ...fett, fill: C.L, 'font-size': 20 });
  a.forEach((t, i) => {
    const x = 20 + dx * b.length * (i + 0.5); L(s, 320, 48, x, 84, { stroke: C.GRAU });
    b.forEach((_, j) => { const xx = 20 + dx * (i * b.length + j + 0.5); L(s, x, 118, xx, 184, { stroke: C.L, 'stroke-width': 1.5 }); R(s, xx - Math.min(15, dx / 2 - 2), 184, Math.min(30, dx - 4), 30, { fill: '#e3f1e6', rx: 3 }); T(s, xx, 206, String(j + 1), mitte); });
    const w = Math.min(dx * b.length - 6, t.length * 9.6 + 14); R(s, x - w / 2, 84, w, 34, { fill: '#dbe7f5', rx: 4 }); T(s, x, 107, t, mitte);
  });
  um(`1 bis ${b.length}: ${b.join(', ')}`, 62).forEach((t, i) => T(s, 320, 246 + i * 24, t, { ...mitte, fill: C.GRAU }));
  return s;
}
/** Zeile i im Kasten umrahmen (Geometrie von B.morphKasten). */
export const zeile = (bild: Bild, i: number): Bild => dazu(bild, (s) => s.append(el('rect', { x: 4, y: 51 + i * 56, width: 630, height: 54, fill: 'none', stroke: '#e0b400', 'stroke-width': 5, rx: 6 })));
export const spalteLinks = (bild: Bild, n: number): Bild => dazu(bild, (s) => s.append(el('rect', { x: 3, y: 10, width: 168, height: 44 + n * 56, fill: 'none', stroke: '#e0b400', 'stroke-width': 5, rx: 6 })));

// ---------- Bewertungstabelle füllen ----------
/** Tabelle: Produkte bis Zeile `bis`, Zeile `mark` umrahmt, dann Summe und Idealwert. */
export function tabelle(titel: string, z: B.Zeile[], o: { bis?: number; mark?: number; sg?: boolean; sgn?: boolean; ideal?: boolean; rest?: string } = {}): S {
  const s = B.bewertung(titel, z), h0 = 70 + z.length * 38 + 16, fuss = 38 * ((o.sg || o.sgn ? 1 : 0) + (o.ideal ? 1 : 0) + (o.rest ? 1 : 0));
  s.setAttribute('viewBox', `0 0 640 ${h0 + fuss}`); s.dataset.blatt = `640 ${h0 + fuss}`;
  z.forEach((r, i) => { if (i < (o.bis ?? 0) && r.n !== null) T(s, 585, 96 + i * 38, String(r.g * r.n), { ...mitte, fill: C.V, ...(i === o.mark ? fett : {}) }); });
  if (o.mark !== undefined) s.append(el('rect', { x: 8, y: 71 + o.mark * 38, width: 624, height: 36, fill: 'none', stroke: '#e0b400', 'stroke-width': 4, rx: 4 }));
  let y = 70 + z.length * 38 + 26;
  const sg = z.reduce((a, r) => a + r.g, 0), w = z.reduce((a, r) => a + r.g * (r.n ?? 0), 0);
  if (o.sg || o.sgn) { T(s, 18, y, 'Summe', fett); if (o.sg) T(s, 420, y, String(sg), { ...mitte, ...fett, fill: C.L }); if (o.sgn) T(s, 585, y, String(w), { ...mitte, ...fett, fill: C.V }); y += 38; }
  if (o.ideal) { T(s, 18, y, `Idealwert = 5 · ${sg} = ${5 * sg}`, { ...fett, fill: C.L }); y += 38; }
  if (o.rest) T(s, 18, y, o.rest, { ...fett, fill: C.V });
  return s;
}
/** Balken von 0 bis Idealwert mit erreichtem Gesamtwert und Grenze 0,7. */
export function anteil(w: number, ideal: number, o: { name?: string; wert?: string; grenze?: boolean; plus?: number; plusText?: string } = {}): S {
  const s = blatt(170, 'Gesamtwert im Vergleich zum Idealwert'), X = (v: number) => 20 + (v / ideal) * 600;
  R(s, 20, 62, 600, 44, { fill: '#f4f6f8', rx: 0 }); R(s, 20, 62, X(w) - 20, 44, { fill: '#f6b88f', rx: 0, stroke: C.V });
  if (o.plus) R(s, X(w), 62, X(w + o.plus) - X(w), 44, { fill: '#cfe8d3', rx: 0, stroke: C.M, 'stroke-dasharray': '5 3', 'stroke-width': 2 });
  T(s, 30, 91, `Gesamtwert ${w}`, fett);
  T(s, 20, 134, '0'); T(s, 620, 134, `Ideal ${ideal}`, { 'text-anchor': 'end', fill: C.L, ...fett });
  if (o.grenze) { L(s, X(0.7 * ideal), 46, X(0.7 * ideal), 114, { stroke: ROT, 'stroke-width': 4 }); T(s, X(0.7 * ideal), 134, '0,7', { ...mitte, ...fett, fill: ROT }); }
  if (o.wert) T(s, 320, 32, o.wert, { ...mitte, ...fett, 'font-size': 21, fill: C.V });
  if (o.plusText) T(s, 320, 162, o.plusText, { ...mitte, ...fett, fill: C.M });
  return s;
}
/** Punkteskala als Treppe 1 bis 5. */
export function skala(o: { bis?: number; mark?: number; texte?: string[] } = {}): S {
  const s = blatt(292, 'Punkteskala 1 bis 5'), t = o.texte ?? ['unbefriedigend', 'gerade noch brauchbar', 'ausreichend', 'gut', 'ideal'];
  for (let n = 1; n <= 5; n++) {
    const x = 8 + (n - 1) * 126, h = 34 + n * 34, m = o.mark === n, da = n === 5 || n === 1 || n > 5 - (o.bis ?? 5) || m;
    R(s, x, 228 - h, 120, h, { fill: m ? '#fdebd8' : '#dbe7f5', rx: 0, stroke: m ? C.V : C.L, 'stroke-width': m ? 4 : 1.5 });
    T(s, x + 60, 228 - h + 28, da ? String(n) : '?', { ...mitte, ...fett, 'font-size': 24, fill: m ? C.V : C.INK });
    um(da ? t[n - 1] : '…', 12).forEach((q, k) => T(s, x + 60, 250 + k * 21, q, { ...mitte, 'font-size': 18 }));
  }
  return s;
}

// ---------- S-Diagramm mit Hilfslinien ----------
const SX = (v: number) => 110 + v * 380, SY = (v: number) => 440 - v * 380;
export const FF = ['#bfe0c5', '#fff0b8', '#fff0b8', '#f6c9c5'];
/** S-Diagramm: flaeche = Feld einfärben (0–3), lotX / lotY = Hilfslinien der Lösung, ideal = Punkt (1;1). */
export function sDia(pkt: B.Punkt[], o: { flaeche?: number[]; rechts?: boolean; oben?: boolean; lotX?: number; lotY?: number; felder?: boolean; ideal?: boolean; weg?: [boolean, boolean] } = {}): S {
  const s = B.sDiagramm(pkt, { felder: o.felder ?? true });
  const erst = s.querySelectorAll('line')[0] ?? null;
  const davor = (x1: number, y1: number, x2: number, y2: number, fill: string) => s.insertBefore(el('rect', { x: SX(x1), y: SY(y2), width: SX(x2) - SX(x1), height: SY(y1) - SY(y2), fill }), s.querySelector(':scope > line') ?? erst);
  const F: [number, number, number, number][] = [[0.7, 0.7, 1, 1], [0.7, 0, 1, 0.7], [0, 0.7, 0.7, 1], [0, 0, 0.7, 0.7]];
  if (o.rechts) davor(0.7, 0, 1, 1, '#fff0b8'); if (o.oben) davor(0, 0.7, 1, 1, '#fff0b8');
  for (const f of o.flaeche ?? []) davor(...F[f], FF[f]);
  const lot = { stroke: C.V, 'stroke-width': 3, 'stroke-dasharray': '7 5' };
  const kreis = s.querySelector(':scope > circle'), lotLinie = (x1: number, y1: number, x2: number, y2: number) => s.insertBefore(el('line', { x1, y1, x2, y2, ...lot }), kreis);
  if (o.lotX !== undefined) lotLinie(SX(pkt[o.lotX].x), SY(pkt[o.lotX].y) + 9, SX(pkt[o.lotX].x), SY(0));
  if (o.lotY !== undefined) lotLinie(SX(pkt[o.lotY].x) - 9, SY(pkt[o.lotY].y), SX(0), SY(pkt[o.lotY].y));
  // Richtung der Verbesserung: weg = [Technik nach rechts, Kosten nach oben]
  if (o.weg?.[0]) pfeil(s, SX(pkt[0].x) + 12, SY(pkt[0].y), SX(0.8), SY(pkt[0].y), C.M, 5);
  if (o.weg?.[1]) pfeil(s, SX(pkt[0].x), SY(pkt[0].y) - 12, SX(pkt[0].x), SY(0.8), C.M, 5);
  // Feldnummer in eine freie Ecke des Feldes schieben, wenn dort ein Punkt mit Namen liegt
  if (o.felder ?? true) [...s.querySelectorAll(':scope > circle[r="15"]')].forEach((k, i) => {
    const [x1, y1, x2, y2] = F[i], alt: [number, number] = [+k.getAttribute('cx')!, +k.getAttribute('cy')!];
    const orte: [number, number][] = [alt, ...([[x1, y1], [x2, y1], [x1, y2], [x2, y2]] as const).map(([x, y]): [number, number] => [SX(x) + (x === x1 ? 24 : -24), SY(y) + (y === y1 ? -24 : 24)])];
    const frei = ([x, y]: [number, number]) => pkt.every((q) => { const px = SX(q.x), py = SY(q.y); return x + 18 < px - 10 || x - 18 > px + 20 + q.name.length * 11 || y + 18 < py - 30 || y - 18 > py + 12; });
    const neu = orte.find(frei) ?? alt; if (neu === alt) return;
    k.setAttribute('cx', String(neu[0])); k.setAttribute('cy', String(neu[1]));
    const t = k.nextElementSibling!; t.setAttribute('x', String(neu[0])); t.setAttribute('y', String(neu[1] + 6));
  });
  if (o.ideal) { K(s, SX(1), SY(1), 7, { fill: C.M, stroke: '#fff' }); T(s, SX(1) + 14, SY(1) + 6, 'ideal (1;1)', { ...fett, fill: C.M }); pkt.forEach((p) => L(s, SX(p.x), SY(p.y), SX(1), SY(1), { stroke: C.M, 'stroke-width': 2 })); }
  return s;
}

// ---------- Zeitplan mit Zusätzen ----------
const zx = (tage: number) => { const dx = Math.min(30, 445 / tage); return (d: number) => 175 + d * dx; };
/** Senkrechte Linie am Ende von Tag d, mit Text unten. */
export const tagEnde = (bild: Bild, tage: number, zeilen: number, d: number, farbe: string, t = '', links = false): Bild => dazu(bild, (s) => {
  const x = zx(tage)(d); L(s, x, 56, x, 66 + zeilen * 46, { stroke: farbe, 'stroke-width': 4 });
  if (t) T(s, x + (links ? -6 : 6), 60 + zeilen * 46 + 30, t, { ...fett, fill: farbe, 'text-anchor': links ? 'end' : 'start' });
});
/** Zeitspanne zwischen Ende Tag a und Ende Tag b in Zeile z grün/orange füllen. */
export const spanne = (bild: Bild, tage: number, z: number, a: number, b: number, t: string, farbe: string = C.M): Bild => dazu(bild, (s) => {
  const X = zx(tage), y = 60 + z * 46;
  R(s, X(a), y + 5, X(b) - X(a), 32, { fill: farbe === C.M ? '#cfe8d3' : '#fdebd8', stroke: farbe, 'stroke-width': 3, 'stroke-dasharray': '6 4', rx: 0 });
  if (t) T(s, (X(a) + X(b)) / 2, y + 28, t, { ...mitte, ...fett, fill: farbe });
});

// ---------- Mussziele prüfen ----------
/** Liste mit Haken (true), Kreuz (false), Fragezeichen (null). bis = geprüfte Zeilen. */
export function pruefliste(titel: string, z: [string, string, boolean | null][], bis: number): S {
  const s = blatt(52 + z.length * 44, 'Prüfliste'); um(titel, 58).slice(0, 1).forEach((t) => T(s, 10, 28, t, { ...fett, fill: C.L }));
  z.forEach(([a, b, ok], i) => {
    const y = 42 + i * 44; R(s, 8, y, 624, 38, { fill: i < bis && ok === false ? '#fbe3e1' : '#fff', rx: 4 }); T(s, 20, y + 26, a);
    if (i >= bis) return; T(s, 330, y + 26, b, fett);
    if (ok === true) haken(s, 608, y + 19); else if (ok === false) kreuz(s, 608, y + 19); else T(s, 608, y + 27, '?', { ...mitte, ...fett, 'font-size': 24, fill: C.V });
  });
  return s;
}

// ---------- Kostenvergleich: zwei Geraden ----------
export interface Gerade { fix: number; stk: number; name: string }
/** Gesamtkosten über der Stückzahl. n = Schnittpunkt, N = geplante Stückzahl, zeigen einzeln zuschaltbar. */
export function kostenLinien(a: Gerade, b: Gerade, n: number, N: number, o: { linien?: number; schnitt?: boolean; plan?: boolean } = {}): S {
  const s = blatt(350, 'Gesamtkosten über der Stückzahl'), xm = Math.max(n, N) * 1.35, k = (g: Gerade, x: number) => g.fix + g.stk * x, ym = Math.max(k(a, xm), k(b, xm)) * 1.05;
  const X = (x: number) => 60 + (x / xm) * 530, Y = (y: number) => 290 - (y / ym) * 236;
  pfeil(s, 60, 290, 620, 290, C.INK, 2); pfeil(s, 60, 290, 60, 36, C.INK, 2);
  T(s, 70, 24, 'Kosten in CHF', { ...fett, fill: C.L }); T(s, 620, 340, 'Stückzahl', { ...fett, fill: C.L, 'text-anchor': 'end' });
  ([[a, C.L], [b, C.V]] as const).forEach(([g, f], i) => {
    R(s, 260 + i * 170, 10, 26, 18, { fill: f, rx: 2, stroke: f }); T(s, 294 + i * 170, 25, g.name, { ...fett, fill: f });
    if (i < (o.linien ?? 2)) L(s, X(0), Y(k(g, 0)), X(xm), Y(k(g, xm)), { stroke: f, 'stroke-width': 4 });
  });
  const lot = (x: number, f: string, t: string, y: number, yy: number) => { L(s, X(x), Y(y), X(x), 290, { stroke: f, 'stroke-width': 3, 'stroke-dasharray': '6 5' }); T(s, X(x), yy, t, { ...mitte, ...fett, fill: f }); };
  if (o.schnitt) { lot(n, C.M, String(n), k(a, n), 312); K(s, X(n), Y(k(a, n)), 8, { fill: C.M, stroke: '#fff' }); }
  if (o.plan) { lot(N, C.INK, `geplant ${N}`, Math.max(k(a, N), k(b, N)), 336); K(s, X(N), Y(k(a, N)), 7, { fill: C.L, stroke: '#fff' }); K(s, X(N), Y(k(b, N)), 7, { fill: C.V, stroke: '#fff' }); }
  return s;
}
