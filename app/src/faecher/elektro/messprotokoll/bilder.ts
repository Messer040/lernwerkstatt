// Bilder zum Kapitel «Messprotokoll und Kennlinien». Eigene Zeichnungen, Schwarz auf Weiss.
// Spannung blau, Strom grün, Leistung orange, Resultat violett. Kennzeichen nach DIN EN 81346 (TB S. 432): –PG1 Messgerät, –PF1 Meldeleuchte, –FB1 RCD, –TA1 Transformator, –MA1 Motor.
// Referenz: Automatiker-Lehrgang s029-1, s032-1, s038-1, s039-1, s042-1, s042-2, s044-1, s045-1, s050-1, s051-1, s053-2.
import { C, blatt, el, line, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { diagramm } from '../leistung/bilder-ap';
import { diode, lampe, type P2 } from './rechnen';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const D: A = { 'stroke-width': 2 };
const FS = 20;
const mitte: A = { 'text-anchor': 'middle' };
const ende: A = { 'text-anchor': 'end' };
const fett = (farbe: string): A => ({ fill: farbe, 'font-weight': 600 });
const HOF: A = { 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round' };
const T = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const punkt = (s: S, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 4.5, fill: C.INK }));
const klemme = (s: S, x: number, y: number, r = 6) => s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
const pfeil = (s: S, farbe: 'L' | 'M' | 'F' | 'V', x1: number, y1: number, x2: number, y2: number) =>
  line(s, x1, y1, x2, y2, { stroke: C[farbe], 'stroke-width': 3, 'marker-end': ref(s, farbe) });
/** Messgerät: Kreis mit Einheitenzeichen. */
export const geraet = (s: S, x: number, y: number, t: string, r = 24) => {
  s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  T(s, x, y + 7, t, { ...mitte, 'font-weight': 600 });
};
/** Widerstand senkrecht bzw. waagrecht. */
export const rV = (s: S, x: number, y1: number, y2: number) => s.append(el('rect', { x: x - 13, y: y1, width: 26, height: y2 - y1, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
const rH = (s: S, x1: number, x2: number, y: number) => s.append(el('rect', { x: x1, y: y - 13, width: x2 - x1, height: 26, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
const pfad = (s: S, d: string, o: A = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2, ...o }));
/** Lampe: Kreis mit Kreuz. */
const lampenzeichen = (s: S, x: number, y: number, r = 22) => {
  s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  const d = r * 0.707;
  line(s, x - d, y - d, x + d, y + d, D); line(s, x - d, y + d, x + d, y - d, D);
};
const strichRahmen = (s: S, x: number, y: number, w: number, h: number) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: 'none', stroke: C.INK, 'stroke-width': 1.5, 'stroke-dasharray': strichpunkt(2 * (w + h), { zu: true, d: 1.5 }) }));

// ---------- Tabelle ----------
/** Wertetabelle. hervor = Zeile gelb. */
export function tabelle(kopf: string[], zeilen: string[][], titel: string, o: { hervor?: number } = {}) {
  const B = Math.min(580, kopf.length * 175), x0 = (640 - B) / 2, w = B / kopf.length, zh = 34;
  const s = blatt(20 + zh * (zeilen.length + 1) + 14, titel);
  [kopf, ...zeilen].forEach((z, i) => {
    const y = 16 + i * zh;
    s.append(el('rect', { x: x0, y, width: B, height: zh, fill: i === 0 ? '#e6ecf5' : o.hervor === i - 1 ? '#fff3bf' : '#fff', stroke: C.INK, 'stroke-width': 1 }));
    z.forEach((t, k) => T(s, x0 + (k + 0.5) * w, y + 24, t, { ...mitte, ...(i === 0 ? { 'font-weight': 600 } : {}) }));
  });
  for (let k = 1; k < kopf.length; k++) line(s, x0 + k * w, 16, x0 + k * w, 16 + zh * (zeilen.length + 1));
  return s;
}

// ---------- Messprotokoll (Formular) ----------
export const FELDER = ['Messaufgabe', 'Messobjekt', 'Messschaltung', 'Messmittel', 'Messresultat', 'Bemerkung'] as const;
/** Ausgefülltes Formular. leer = Felder ohne Titel (A, B), hervor = Feld gelb, titel = Titel trotzdem zeigen. */
export function protokoll(o: { leer?: number[]; hervor?: number; loesung?: boolean } = {}) {
  const s = blatt(600, 'Ausgefülltes Messprotokoll');
  const X = 60, B = 520, H = [62, 62, 150, 62, 96, 62];
  const TXT = ['Strom und Spannung am Heizwiderstand R_1', 'R_1, Drahtwiderstand, 47 Ω / 5 W / ± 5 %', '', '–PG1 Multimeter, Serien-Nr. 20417', '', 'Ab 15,3 V wird R_1 zu heiss.'];
  let y = 12;
  FELDER.forEach((t, i) => {
    const n = o.leer?.indexOf(i) ?? -1, zu = n >= 0 && !o.loesung;
    s.append(el('rect', { x: X, y, width: B, height: H[i], fill: o.hervor === i ? '#fff3bf' : '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
    if (zu) {
      s.append(el('rect', { x: X + 10, y: y + 7, width: 150, height: 24, fill: '#efe8fb', stroke: C.R, 'stroke-width': 1.5 }));
      T(s, X + 85, y + 26, `Feld ${'AB'[n]}`, { ...mitte, ...fett(C.R) });
    } else T(s, X + 12, y + 25, t, n >= 0 ? fett(C.R) : { 'font-weight': 600 });
    if (TXT[i]) T(s, X + 12, y + 51, TXT[i]);
    if (i === 2) { // kleine Messschaltung
      const yo = y + 52, yu = y + 132, xl = X + 60;
      pfad(s, `M${xl},${yo}H${xl + 330}V${yu}H${xl}M${xl + 210},${yo}V${yu}`);
      klemme(s, xl, yo); klemme(s, xl, yu);
      T(s, xl - 14, yo + 6, '+', ende); T(s, xl - 14, yu + 6, '−', ende);
      geraet(s, xl + 100, yo, 'A', 18); geraet(s, xl + 330, y + 92, 'V', 18); rV(s, xl + 210, y + 68, y + 116);
      punkt(s, xl + 210, yo); punkt(s, xl + 210, yu);
      T(s, xl + 230, y + 99, 'R_1');
    }
    if (i === 4) {
      [['U in V', '3', '6', '9', '12', '15'], ['I in mA', '63', '127', '191', '256', '320']].forEach((z, r) => z.forEach((v, k) => T(s, X + 60 + k * 82, y + 54 + r * 28, v, mitte)));
      line(s, X + 12, y + 61, X + B - 12, y + 61);
    }
    y += H[i];
  });
  s.append(el('rect', { x: X, y, width: B, height: 74, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
  T(s, X + 12, y + 28, 'Name, Vorname:'); T(s, X + 12, y + 58, 'Ort, Datum:'); T(s, X + 262, y + 58, 'Unterschrift:');
  line(s, X + 165, y + 32, X + B - 14, y + 32); line(s, X + 124, y + 62, X + 250, y + 62); line(s, X + 382, y + 62, X + B - 14, y + 62);
  return s;
}

// ---------- Kennlinien ----------
const strecke = (R: number, bis: number): P2[] => [[0, 0], [bis, (bis / R) * 1000]];
/** Drei Geraden im U-I-Diagramm. */
export function geraden(o: { rs: number[]; namen: string[]; bis: number[]; ymax: number; dy: number; werte?: boolean; hervor?: number; punkt?: { u: number; k: number } }) {
  const FARB = [C.M, C.F, C.L];
  return diagramm({
    titel: 'U-I-Kennlinien von drei Widerständen', x: [0, 30, 5], y: [0, o.ymax, o.dy], xn: 'U in V', yn: 'I in mA',
    kurven: o.rs.map((R, k) => ({ pts: strecke(R, o.bis[k]), farbe: o.hervor === undefined || o.hervor === k ? FARB[k] : '#b9c1ca', name: o.werte ? `${o.namen[k]}: ${R} Ω` : o.namen[k], ...(o.werte ? { nx: o.bis[k] - 5.5, ny: ((o.bis[k] - (k === 2 ? 8.5 : 2.4)) / R) * 1000 + o.ymax * (k === 2 ? -0.09 : 0.025) } : { nx: o.bis[k] - 1.6, ny: ((o.bis[k] - 1.6) / R) * 1000 + o.ymax * 0.035 }) })),
    punkte: o.punkt ? [{ x: o.punkt.u, y: (o.punkt.u / o.rs[o.punkt.k]) * 1000, lot: true }] : [],
  });
}

export type Bauteil = 'widerstand' | 'lampe' | 'diode';
/** Drei kleine Diagramme A, B, C. namen: Schaltzeichen darunter zeigen. */
export function dreiKennlinien(art: Bauteil[], o: { namen?: boolean; hervor?: number } = {}) {
  const s = blatt(o.namen ? 344 : 270, 'Drei Kennlinien A, B und C');
  art.forEach((a, i) => {
    const x0 = 34 + i * 208, y0 = 226, b = 150, h = 160;
    if (o.hervor === i) s.append(el('rect', { x: x0 - 26, y: 8, width: 204, height: 250, rx: 6, fill: '#fff8dc' }));
    line(s, x0, y0, x0 + b + 14, y0, { ...D, 'marker-end': ref(s, 'D') });
    line(s, x0, y0, x0, y0 - h - 14, { ...D, 'marker-end': ref(s, 'D') });
    T(s, x0 + b + 12, y0 + 24, 'U', ende); T(s, x0 - 10, y0 - h - 2, 'I', ende);
    const pts: P2[] = [];
    for (let k = 0; k <= 60; k++) {
      const u = k / 60;
      const v = a === 'widerstand' ? 0.85 * u : a === 'lampe' ? lampe(u, 1, 0.9, 0.45) : diode(u * 0.95) / 180;
      if (v <= 1) pts.push([x0 + u * b, y0 - v * h]);
    }
    pfad(s, pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(''), { stroke: C.M, 'stroke-width': 3.5 });
    T(s, x0 + 14, y0 - h + 8, 'ABC'[i], { 'font-weight': 700, 'font-size': 24 });
    if (o.namen) {
      const xm = x0 + 75, y = 288;
      line(s, xm - 60, y, xm + 60, y, D);
      if (a === 'widerstand') rH(s, xm - 28, xm + 28, y);
      else if (a === 'lampe') lampenzeichen(s, xm, y, 20);
      else { s.append(el('path', { d: `M${xm - 14},${y - 16}V${y + 16}L${xm + 14},${y}Z`, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); line(s, xm - 14, y, xm + 14, y, D); line(s, xm + 14, y - 16, xm + 14, y + 16, { 'stroke-width': 3 }); }
      T(s, xm, y + 40, a === 'widerstand' ? 'Widerstand' : a === 'lampe' ? 'Glühlampe' : 'Diode', { ...mitte, ...fett(C.R) });
    }
  });
  return s;
}

export interface Lampe { UN: number; IN: number; y: [number, number, number, number?]; x: [number, number, number, number?]; tab?: readonly number[] }
export const lampenPunkte = (p: Lampe): P2[] => (p.tab ? [[0, 0], ...p.tab.map((i, k): P2 => [k + 1, i])] : Array.from({ length: 97 }, (_, k): P2 => [(k / 96) * p.UN, lampe((k / 96) * p.UN, p.UN, p.IN)]));
export function lampenKennlinie(p: Lampe, o: { punkte?: { u: number; i: number; n?: string; links?: boolean }[]; r?: { R: number; bis: number } } = {}) {
  return diagramm({
    titel: `Kennlinie einer ${p.UN}-V-Glühlampe`, x: p.x, y: p.y, xn: 'U in V', yn: 'I in mA',
    kurven: [{ pts: lampenPunkte(p), farbe: C.M }, ...(o.r ? [{ pts: strecke(o.r.R, o.r.bis), farbe: C.R }] : [])],
    punkte: (o.punkte ?? []).map((q) => ({ x: q.u, y: q.i, n: q.n, lot: true, links: q.links })),
  });
}

/** Diagramm mit drei Fehlern (gut = richtig gezeichnet). Punkte einer Lampenkennlinie. */
export function fehlerDiagramm(gut = false, hervor?: 'einheit' | 'teilung' | 'zickzack') {
  const s = blatt(400, gut ? 'Richtig gezeichnetes Diagramm' : 'Diagramm mit Zeichenfehlern');
  const X0 = 100, YE = 320, bx = 84, by = 48;
  for (let i = 0; i <= 5; i++) { line(s, X0 + i * bx, YE - 5 * by, X0 + i * bx, YE, { stroke: '#c9d0d8' }); line(s, X0, YE - i * by, X0 + 5 * bx, YE - i * by, { stroke: '#c9d0d8' }); }
  const xz = gut ? [0, 2, 4, 6, 8, 10] : [0, 2, 4, 5, 8, 10];
  xz.forEach((v, i) => T(s, X0 + i * bx, YE + 26, String(v), { ...mitte, ...(hervor === 'teilung' && i === 3 ? fett(C.V) : {}) }));
  for (let i = 0; i <= 5; i++) T(s, X0 - 12, YE - i * by + 7, String(i * 20), ende);
  line(s, X0, YE, X0 + 5 * bx + 30, YE, { ...D, 'marker-end': ref(s, 'D') }); line(s, X0, YE, X0, 48, { ...D, 'marker-end': ref(s, 'D') });
  T(s, X0 + 5 * bx + 30, YE + 56, 'U in V', { ...ende, 'font-weight': 600 });
  T(s, X0 + 12, 60, gut ? 'I in mA' : 'I', { 'font-weight': 600, ...(hervor === 'einheit' ? fett(C.V) : {}) });
  T(s, 330, 30, 'Kennlinie Glühlampe 10 V', { ...mitte, 'font-weight': 600 });
  const m: P2[] = [[0, 0], [1, 41], [2, 66], [3, 74], [4, 91], [5, 98]];
  const px = ([a, b]: P2): P2 => [X0 + a * bx, YE - (b / 20) * by];
  if (gut) pfad(s, Array.from({ length: 61 }, (_, k) => px([(k / 60) * 5, lampe(k, 60, 100, 0.5)])).map(([x, y], k) => `${k ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(''), { stroke: C.M, 'stroke-width': 3 });
  else pfad(s, m.map(px).map(([x, y], k) => `${k ? 'L' : 'M'}${x},${y}`).join(''), { stroke: hervor === 'zickzack' ? C.V : C.M, 'stroke-width': hervor === 'zickzack' ? 5 : 3 });
  for (const q of m.slice(1)) { const [x, y] = px(q); line(s, x - 7, y - 7, x + 7, y + 7, { 'stroke-width': 2.5 }); line(s, x - 7, y + 7, x + 7, y - 7, { 'stroke-width': 2.5 }); }
  return s;
}

/** Erwärmungskurve mit Messpunkten. */
export function erwaermung(pts: P2[], kurve: P2[], o: { ymax: number; xmax: number; punkt?: P2; ende?: number; ohneKurve?: boolean }) {
  return diagramm({
    titel: 'Temperatur eines Widerstands über der Zeit', x: [0, o.xmax, 1, 2], y: [0, o.ymax, 10], xn: 't in min', yn: 'ϑ in °C', h: 430,
    kurven: [...(o.ohneKurve ? [] : [{ pts: kurve, farbe: C.F }]), ...(o.ende ? [{ pts: [[0, o.ende], [o.xmax, o.ende]] as P2[], farbe: C.R }] : [])],
    punkte: [...pts.map(([x, y]) => ({ x, y })), ...(o.punkt ? [{ x: o.punkt[0], y: o.punkt[1], n: `${fmt(o.punkt[1])} °C`, lot: true, links: true }] : [])],
  });
}

// ---------- Messschaltungen ----------
/** Strom- und Spannungsmesser an einem Verbraucher. vor = Spannungsmesser vor dem Strommesser. */
export function messung(o: { last: 'R' | 'lampe' | 'motor'; quelle: string; ac?: boolean; I?: string; U?: string; W?: string; name?: string; vor?: boolean; werte?: string }) {
  const s = blatt(330, 'Messschaltung mit Strommesser und Spannungsmesser');
  const yo = 90, yu = 280, xl = 90, xv = o.vor ? 220 : o.W ? 325 : 370, xa = o.vor ? 330 : 210, xr = 520, ym = 185;
  pfad(s, `M${xl},${yo}H${xr}V${yu}H${xl}M${xv},${yo}V${yu}`);
  punkt(s, xv, yo); punkt(s, xv, yu); klemme(s, xl, yo); klemme(s, xl, yu);
  T(s, xl - 14, yo + 7, o.ac ? 'L1' : '+', ende); T(s, xl - 14, yu + 7, o.ac ? 'N' : '−', ende);
  T(s, xl - 4, ym + 7, o.quelle, mitte);
  geraet(s, xa, yo, 'A'); T(s, xa, yo + 50, '–PG1', mitte);
  geraet(s, xv, ym, 'V'); T(s, xv - 32, ym + 7, '–PG2', ende);
  if (o.last === 'R') rV(s, xr, ym - 36, ym + 36);
  else if (o.last === 'lampe') lampenzeichen(s, xr, ym);
  else { geraet(s, xr, ym, '', 32); T(s, xr, ym + 1, 'M', { ...mitte, 'font-weight': 600 }); T(s, xr, ym + 20, '1 ~', mitte); }
  T(s, xr + (o.last === 'motor' ? 40 : 30), ym + 7, o.name ?? 'R_x', { 'font-weight': 600 });
  if (o.W) { geraet(s, 455, yo, 'W'); T(s, 455, 52, o.W, { ...mitte, ...fett(C.V) }); pfad(s, `M446,113V${yu}M455,66`); punkt(s, 446, yu); pfad(s, `M464,113V135H492V${yo}`); punkt(s, 492, yo); }
  if (o.I) { pfeil(s, 'M', xa - 85, yo - 14, xa - 35, yo - 14); T(s, xa, yo - 34, o.I, { ...mitte, ...fett(C.M) }); }
  if (o.U) { pfeil(s, 'L', xv + 34, ym - 52, xv + 34, ym + 52); T(s, xv + 42, ym + 7, o.U, { ...fett(C.L), ...HOF }); }
  if (o.werte) T(s, 320, 322, o.werte, { ...mitte, ...fett(C.R) });
  return s;
}

/** Messprinzip des Ohmmeters: Batterie, Messwerk, Abgleichwiderstand im Gerät, aussen R_x. */
export function ohmmeter(o: { U: string; I0: string; Rv?: string; Rx?: string; I?: string; kurz?: boolean; skala?: number; zahlen?: boolean }) {
  const s = blatt(o.skala === undefined ? 290 : 440, 'Messprinzip des Ohmmeters');
  const yo = 90, yu = 240, xk = 440;
  strichRahmen(s, 40, 36, xk - 40, 240);
  T(s, 54, 62, 'im Messgerät', { fill: C.GRAU, 'font-size': 18 });
  pfad(s, `M100,150V${yo}H${xk}M100,162V${yu}H${xk}`);
  line(s, 78, 150, 122, 150, { 'stroke-width': 2.5 }); line(s, 89, 162, 111, 162, { 'stroke-width': 6 });
  T(s, 82, 140, '+', ende); T(s, 130, 182, o.U, fett(C.L));
  geraet(s, 200, yo, 'A'); T(s, 200, yo + 48, `voll: ${o.I0}`, mitte);
  rH(s, 300, 370, yo); line(s, 296, yo + 24, 366, yo - 24, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  T(s, 340, yo + 48, o.Rv ?? 'R_V = ?', { ...mitte, 'font-weight': 600 });
  klemme(s, xk, yo); klemme(s, xk, yu);
  if (o.kurz) { pfad(s, `M${xk + 6},${yo}H540V${yu}H${xk + 6}`); T(s, 552, 172, 'R_x = 0', { 'font-size': 18 }); }
  else { pfad(s, `M${xk + 6},${yo}H520V${yu}H${xk + 6}`); rV(s, 520, 128, 202); T(s, 542, 172, o.Rx ?? 'R_x', { 'font-weight': 600, 'font-size': 18 }); }
  if (o.I) { pfeil(s, 'M', 236, yo - 18, 290, yo - 18); T(s, 262, yo - 30, o.I, { ...mitte, ...fett(C.M) }); }
  if (o.skala !== undefined) { // Zeigerskala: Strom von links nach rechts
    const cx = 320, cy = 428, r = 112, w = (t: number) => Math.PI * (0.85 - 0.7 * t), P = (t: number, q: number): P2 => [cx + q * Math.cos(w(t)), cy - q * Math.sin(w(t))];
    const [ax, ay] = P(0, r), [bx, by] = P(1, r);
    pfad(s, `M${ax},${ay}A${r},${r} 0 0 1 ${bx},${by}`);
    for (let k = 0; k <= 4; k++) { const [a, b] = P(k / 4, r), [c, d] = P(k / 4, r - 14); line(s, a, b, c, d, D); }
    const [zx, zy] = P(o.skala, r - 8);
    line(s, cx, cy, zx, zy, { stroke: C.F, 'stroke-width': 3 }); s.append(el('circle', { cx, cy, r: 6, fill: C.INK }));
    T(s, ax - 10, ay + 6, o.zahlen ? '∞ Ω' : 'I = 0', ende); T(s, bx + 10, by + 6, o.zahlen ? '0 Ω' : `I = ${o.I0}`);
  }
  return s;
}

/** Widerstand zwischen zwei Messspitzen, beide Hände am Metall. schema = Ersatzschaltbild rechts. */
export function finger(o: { Rx: string; RH: string; anzeige: string; ohneHand?: boolean; schema?: boolean }) {
  const s = blatt(330, 'Widerstand messen mit den Fingern an den Messspitzen');
  const cx = o.schema ? 200 : 320;
  s.append(el('rect', { x: cx - 62, y: 14, width: 124, height: 118, rx: 10, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  s.append(el('rect', { x: cx - 50, y: 26, width: 100, height: 36, fill: '#eef5e6', stroke: C.INK, 'stroke-width': 1.5 }));
  T(s, cx, 51, o.anzeige, { ...mitte, 'font-weight': 600, 'font-size': 18 });
  s.append(el('circle', { cx, cy: 94, r: 22, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); T(s, cx, 101, 'Ω', { ...mitte, 'font-weight': 600 });
  const y = 262, xl = cx - 80, xr = cx + 80;
  pfad(s, `M${cx - 40},132C${cx - 40},180 ${xl - 40},150 ${xl - 34},184`, { stroke: C.F, 'stroke-width': 4 });
  pfad(s, `M${cx + 40},132C${cx + 40},180 ${xr + 40},150 ${xr + 34},184`, { 'stroke-width': 4 });
  // Messspitzen: Griff, dann Metallspitze bis zum Draht
  for (const [x, k, f] of [[xl, -1, C.F], [xr, 1, '#3b4652']] as const) {
    line(s, x + k * 34, 184, x + k * 18, 222, { stroke: f, 'stroke-width': 13, 'stroke-linecap': 'round' });
    line(s, x + k * 17, 224, x, y - 2, { stroke: '#7d858e', 'stroke-width': 5 });
  }
  line(s, cx - 120, y, cx + 120, y, { stroke: '#7d858e', 'stroke-width': 4 });
  s.append(el('rect', { x: cx - 44, y: y - 17, width: 88, height: 34, rx: 14, fill: '#e9d6ac', stroke: '#8b7340', 'stroke-width': 1.6 }));
  T(s, cx, y + 46, `R_x = ${o.Rx}`, { ...mitte, 'font-weight': 600 });
  if (!o.ohneHand) for (const [x, k] of [[xl, -1], [xr, 1]] as const) { // Finger auf dem Metall
    const h = el('path', { d: `M${x + k * 100},300C${x + k * 78},296 ${x + k * 70},270 ${x + k * 44},262L${x + k * 14},252Q${x - k * 2},246 ${x + k * 6},236Q${x + k * 16},230 ${x + k * 34},236L${x + k * 66},232Q${x + k * 96},232 ${x + k * 118},254Z`, fill: '#f0c6a4', stroke: '#8a5a3a', 'stroke-width': 2, 'stroke-linejoin': 'round' });
    s.append(h);
  }
  if (o.schema) {
    pfad(s, 'M440,80H580V250H440ZM510,80V250'); s.append(el('circle', { cx: 440, cy: 165, r: 22, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); T(s, 440, 172, 'Ω', { ...mitte, 'font-weight': 600 });
    rV(s, 510, 130, 200); rV(s, 580, 130, 200); punkt(s, 510, 80); punkt(s, 510, 250);
    T(s, 510, 282, o.Rx, { ...mitte, 'font-size': 18 }); T(s, 590, 282, o.RH, { ...mitte, ...fett(C.F), 'font-size': 18 });
    T(s, 510, 66, 'R_x', mitte); T(s, 585, 66, 'Körper', { ...mitte, ...fett(C.F), 'font-size': 18 });
  }
  return s;
}

/** Ohmmeter an einem Widerstand in der fertigen Schaltung. aus = Quelle abgeklemmt, gelöst = R_1 einseitig abgelötet. */
export function inSchaltung(o: { U: string; R1: string; R2: string; anzeige: string; aus?: boolean; geloest?: boolean; weg?: boolean }) {
  const s = blatt(330, 'Ohmmeter an einem Widerstand in der Schaltung');
  const yo = 60, yu = 280, x1 = 330, x2 = 530;
  pfad(s, o.aus ? `M210,${yo}H${x2}V${yu}H210` : `M80,${yo}H${x2}V${yu}H80Z`);
  if (o.aus) { pfad(s, `M80,${yo}H160M80,${yu}H160M80,${yo}V${yu}`); for (const y of [yo, yu]) { klemme(s, 160, y); klemme(s, 210, y); } }
  s.append(el('rect', { x: 54, y: 138, width: 52, height: 64, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  T(s, 80, 177, 'G', { ...mitte, 'font-weight': 600 }); T(s, 116, 177, o.U, fett(C.L));
  if (o.geloest) { pfad(s, `M${x1},${yo + 34}V${yu}`); klemme(s, x1, yo + 34); T(s, x1 + 16, yo + 38, 'abgelötet', { ...fett(C.V), 'font-size': 18 }); } else { line(s, x1, yo, x1, yu, D); punkt(s, x1, yo); }
  punkt(s, x1, yu);
  rV(s, x1, 130, 210); rV(s, x2, 130, 210);
  T(s, x1 + 24, 166, 'R_1', { 'font-weight': 600 }); T(s, x1 + 24, 192, o.R1);
  T(s, x2 + 24, 166, 'R_2', { 'font-weight': 600 }); T(s, x2 + 24, 192, o.R2);
  const xo = 240;
  pfad(s, `M${xo},146V112H${x1}M${xo},194V230H${x1}`, { stroke: C.F });
  punkt(s, x1, 112); punkt(s, x1, 230);
  geraet(s, xo, 170, 'Ω'); T(s, xo, 262, o.anzeige, { ...mitte, ...fett(C.R) });
  if (o.weg) pfad(s, `M${x1 + 6},105V${yo + 10}H${x2 - 10}V122M${x2 - 10},218V${yu - 10}H${x1 + 8}V238`, { stroke: C.V, 'stroke-width': 4, 'stroke-dasharray': '10 6' });
  return s;
}

/** RCD mit Kleinspannung prüfen. durch = Rückweg läuft durch den RCD (falsch). */
export function rcd(o: { U: string; R1: string; R2: string; I?: string; durch?: boolean; weg?: boolean; aus?: boolean; Rpoti?: string }) {
  const s = blatt(390, 'Prüfschaltung für einen Fehlerstrom-Schutzschalter');
  const yo = 110, yu = 330, yn = 200, st = o.weg ? { stroke: C.M, 'stroke-width': 3.5 } : D;
  // Transformator: zwei Wicklungen
  for (const [x, k] of [[92, 1], [118, -1]] as const) { let d = `M${x},${yo + 70}`; for (let i = 0; i < 4; i++) d += `a10,10 0 0 ${k === 1 ? 1 : 0} 0,20`; pfad(s, d); }
  line(s, 105, yo + 64, 105, yo + 156, { 'stroke-width': 2.5 });
  pfad(s, `M40,${yo + 70}H92M40,${yo + 150}H92`); klemme(s, 40, yo + 70); klemme(s, 40, yo + 150);
  T(s, 62, yo + 117, '230 V', mitte); T(s, 105, yo + 44, '–TA1', mitte);
  // Strompfad
  const xf = 280;
  pfad(s, `M118,${yo + 70}H150V${yo}H${xf - 40}`, st);
  line(s, xf - 40, yo, xf + 2, o.aus ? yo - 24 : yo - 5, { ...st, 'stroke-width': 3.5 }); line(s, xf + 2, yo - 8, xf + 2, yo, D);
  pfad(s, `M${xf + 2},${yo}H560V${yu}`, st);
  if (o.durch) pfad(s, `M560,${yu}H440V${yn}H${xf + 2}M${xf - 40},${yn}H190V${yu}H150V${yo + 150}H118`, st); else pfad(s, `M560,${yu}H150V${yo + 150}H118`, st);
  if (!o.durch) pfad(s, `M${xf - 80},${yn}H${xf - 40}M${xf + 2},${yn}H${xf + 90}`);
  line(s, xf - 40, yn, xf + 2, o.aus ? yn - 24 : yn - 5, { ...(o.durch ? st : D), 'stroke-width': 3.5 }); line(s, xf + 2, yn - 8, xf + 2, yn, D);
  line(s, xf - 19, yo - 12, xf - 19, yn + 32, { 'stroke-width': 1.5, 'stroke-dasharray': '6 4' });
  // Summenstromwandler um beide Leiter
  s.append(el('rect', { x: xf + 30, y: yo - 26, width: 16, height: yn - yo + 52, rx: 8, fill: 'none', stroke: C.INK, 'stroke-width': 2.5 }));
  strichRahmen(s, xf - 70, yo - 48, 142, yn - yo + 106);
  T(s, xf - 46, yo - 12, '1', mitte); T(s, xf + 60, yo - 12, '2', mitte); T(s, xf - 52, yn - 10, 'N', mitte); T(s, xf + 60, yn - 10, 'N', mitte);
  T(s, xf - 5, yn + 50, 'I', { ...mitte, 'font-weight': 600 }); T(s, xf + 6, yn + 55, 'Δ', { ...mitte, 'font-size': 16 });
  T(s, xf, 46, '–FB1, 30 mA', { ...mitte, 'font-weight': 600 });
  geraet(s, 430, yo, 'A'); T(s, 430, yo + 48, '–PG1', mitte);
  if (o.I) T(s, 430, yo - 36, o.I, { ...mitte, ...fett(C.M) });
  // Potentiometer als Stellwiderstand und Vorwiderstand
  rV(s, 560, 138, 206); pfad(s, `M600,172V222H560`); line(s, 600, 172, 576, 172, { ...D, 'marker-end': ref(s, 'D') }); punkt(s, 560, 222);
  rV(s, 560, 242, 306);
  T(s, 540, 168, 'R_2', { ...ende, 'font-weight': 600 }); T(s, 540, 192, o.Rpoti ?? o.R2, { ...ende, 'font-size': 18 });
  T(s, 540, 270, 'R_1', { ...ende, 'font-weight': 600 }); T(s, 540, 294, o.R1, { ...ende, 'font-size': 18 });
  T(s, o.durch ? 202 : 158, o.durch ? 292 : yo + 118, o.U, fett(C.L));
  if (!o.durch || o.weg) T(s, 330, 374, o.durch ? 'Rückweg über Klemmen N' : 'Rückweg direkt zum Transformator', { ...mitte, ...(o.weg ? fett(C.M) : { fill: C.GRAU }) });
  return s;
}

// ---------- Wattmeter ----------
/** Gehäuse mit Strompfad 1–3 (dick) und Spannungspfad 2–5. */
export function wattGehaeuse(s: S, x: number, y: number, o: { d?: number } = {}) {
  const d = o.d ?? 60, X = [x, x + d, x + 2 * d, x + 3 * d];
  strichRahmen(s, x - 34, y - 126, 3 * d + 68, 150);
  pfad(s, `M${X[0]},${y}V${y - 62}H${X[2]}V${y}`, { 'stroke-width': 5 });
  pfad(s, `M${X[1]},${y}V${y - 104}H${X[3]}V${y}`);
  s.append(el('circle', { cx: X[1], cy: y - 62, r: 21, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  rV(s, X[3], y - 84, y - 36);
  X.forEach((q, i) => { s.append(el('circle', { cx: q, cy: y, r: 14, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); T(s, q, y + 7, '1235'[i], mitte); });
  return X;
}
/** Wattmeter einphasig. vI = Klemmen 1 und 3 vertauscht, vU = Klemmen 2 und 5 vertauscht. */
export function wattmeter(o: { vI?: boolean; vU?: boolean; U?: string; I?: string; anzeige?: string; farbe?: boolean } = {}) {
  const s = blatt(400, 'Wattmeter zwischen Netz und Verbraucher');
  const y = 150, [k1, k2, k3, k5] = wattGehaeuse(s, 210, y), yl = 290, yn = 360, xr = 540, g: A = o.farbe ? { stroke: C.M, 'stroke-width': 3.5 } : D, b: A = o.farbe ? { stroke: C.L, 'stroke-width': 3 } : D;
  T(s, 60, yl + 7, 'L1', ende); T(s, 60, yn + 7, 'N', ende); klemme(s, 72, yl); klemme(s, 72, yn);
  if (o.vI) { pfad(s, `M78,${yl}H${k3}V${y + 14}`, g); pfad(s, `M${k1},${y + 14}V250H470V${yl}H${xr}V${yn}`, g); } else { pfad(s, `M78,${yl}H${k1}V${y + 14}`, g); pfad(s, `M${k3},${y + 14}V${yl}H${xr}V${yn}`, g); }
  line(s, 78, yn, xr, yn, D);
  const [auf, ab] = o.vU ? [k5, k2] : [k2, k5];
  pfad(s, `M130,${yl}V210H${auf}V${y + 14}`, b); pfad(s, `M${ab},${y + 14}V${yn}`, b);
  punkt(s, 130, yl); punkt(s, ab, yn);
  rV(s, xr, yl + 12, yn - 12); T(s, xr + 22, 332, 'R');
  T(s, 210 + 90, 20, o.anzeige ?? '–PG1', { ...mitte, ...(o.anzeige ? fett(C.R) : { 'font-weight': 600 }) });
  if (o.U) T(s, 74, 332, o.U, fett(C.L));
  if (o.I) { pfeil(s, 'M', 80, yl - 14, 120, yl - 14); T(s, 72, yl - 28, o.I, fett(C.M)); }
  return s;
}

/** Drehstrom mit N: Wattmeter in L1, drei Widerstände im Stern. defekt = R_3 unterbrochen. */
export function einWatt(o: { R: string; P1?: string; I?: string; defekt?: boolean; alle?: string }) {
  const s = blatt(430, 'Drei gleiche Heizwiderstände am Drehstromnetz mit einem Wattmeter');
  const y = 150, [k1, k2, k3, k5] = wattGehaeuse(s, 130, y, { d: 48 }), yl = [230, 268, 306], yn = 400, xs = [390, 470, 550];
  ['L1', 'L2', 'L3'].forEach((t, i) => T(s, 40, yl[i] + 7, t, ende)); T(s, 40, yn + 7, 'N', ende);
  line(s, 48, yl[0], k1, yl[0], D); line(s, k3, yl[0], 590, yl[0], D); line(s, 48, yl[1], 590, yl[1], D); line(s, 48, yl[2], 590, yl[2], D); line(s, 48, yn, 590, yn, D);
  line(s, k1, yl[0], k1, y + 14, D); line(s, k3, y + 14, k3, yl[0], D);
  pfad(s, `M90,${yl[0]}V196H${k2}V${y + 14}M${k5},${y + 14}V${yn}`); punkt(s, 90, yl[0]); punkt(s, k5, yn);
  xs.forEach((x, i) => {
    const weg = o.defekt && i === 2;
    if (weg) { line(s, x, yl[i], x, 322, D); line(s, x, 384, x, yn, D); } else line(s, x, yl[i], x, yn, D);
    punkt(s, x, yl[i]); punkt(s, x, yn);
    rV(s, x, 326, 384);
    if (weg) { line(s, x - 20, 336, x + 20, 374, { stroke: C.F, 'stroke-width': 4 }); line(s, x - 20, 374, x + 20, 336, { stroke: C.F, 'stroke-width': 4 }); }
    T(s, x - 20, 362, `R_${i + 1}`, { ...ende, 'font-weight': 600, ...HOF });
    if (o.alle && !weg) T(s, x, 424, o.alle, { ...mitte, ...fett(C.V), 'font-size': 18 });
  });
  T(s, 370, 60, `R_1 = R_2 = R_3 = ${o.R}`); T(s, 370, 92, 'zwischen L und N: 230 V', fett(C.L));
  if (o.I) T(s, 370, 124, o.I, fett(C.M));
  if (o.P1) T(s, 370, 156, o.P1, fett(C.V));
  return s;
}

/** Drehstrommotor: drei Strommesser und ein Leistungsmesser. */
export function motor3(o: { I: string[]; U: string; P?: string; hervor?: 'I' | 'P'; unten?: string }) {
  const s = blatt(o.unten ? 370 : 335, 'Strom und Leistung an einem Drehstrommotor messen');
  const Y = [80, 170, 260];
  Y.forEach((y, i) => {
    T(s, 44, y + 7, `L${i + 1}`, ende); line(s, 52, y, i === 1 ? 488 : 440, y, D);
    geraet(s, 200, y, 'A'); T(s, 200, y - 32, o.I[i], { ...mitte, ...fett(C.M), ...(o.hervor === 'I' ? { 'font-size': 23 } : {}) });
  });
  line(s, 440, 80, 500, 140, D); line(s, 440, 260, 500, 200, D);
  // Leistungsmesser: Strompfad in L1, Spannungsanschlüsse an L1, L2, L3
  geraet(s, 350, 80, 'W', 27); T(s, 350, 40, o.P ?? 'P = ?', { ...mitte, ...fett(C.V), ...(o.hervor === 'P' ? { 'font-size': 23 } : {}) });
  pfad(s, `M296,80V122H331V99M342,106V170M362,104V260`); punkt(s, 296, 80); punkt(s, 342, 170); punkt(s, 362, 260);
  geraet(s, 530, 170, '', 44); T(s, 530, 168, 'M', { ...mitte, 'font-weight': 600, 'font-size': 24 }); T(s, 530, 192, '3 ~', mitte); T(s, 530, 240, '–MA1', mitte);
  pfeil(s, 'L', 96, 92, 96, 158); T(s, 106, 132, o.U, fett(C.L));
  T(s, 200, 318, '–PG1 bis –PG3', mitte); T(s, 352, 318, '–PG4', mitte);
  if (o.unten) T(s, 320, 358, o.unten, { ...mitte, ...fett(C.R) });
  return s;
}

/** pk11 b): Strommesser aus Versehen parallel zu R_x. Orange: Weg des Kurzschlussstroms. */
export function amParallel() {
  const s = blatt(340, 'Fehler: Der Strommesser liegt parallel zum Widerstand');
  const yo = 60, yu = 280, heiss: A = { stroke: C.V, 'stroke-width': 4 };
  s.append(el('rect', { x: 50, y: 110, width: 80, height: 120, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  T(s, 90, 164, '0–12 V', { ...mitte, 'font-size': 18 }); T(s, 90, 188, '=', { ...mitte, 'font-weight': 700 });
  T(s, 66, 96, '+', { ...mitte, 'font-weight': 700 }); T(s, 66, 258, '−', { ...mitte, 'font-weight': 700 });
  pfad(s, `M240,${yo}H520V${yu}H240M380,${yo}V${yu}`);
  pfad(s, `M90,110V${yo}H240V${yu}H90V230`, heiss);
  for (const x of [240, 380]) { punkt(s, x, yo); punkt(s, x, yu); }
  geraet(s, 240, 170, 'A'); rV(s, 380, 135, 205); geraet(s, 520, 170, 'V');
  T(s, 206, 177, '–PG1', ende); T(s, 356, 177, 'R_x', { ...ende, 'font-weight': 600 }); T(s, 552, 177, '–PG2');
  T(s, 165, 40, 'I sehr gross', { ...mitte, fill: C.V, 'font-weight': 600 });
  return s;
}
