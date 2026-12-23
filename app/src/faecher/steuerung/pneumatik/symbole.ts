// Schaltzeichen der Pneumatik nach DIN ISO 1219-1, gezeichnet wie Tabellenbuch Metall S. 428–429 und Normen-Auszug S. 382–388
// (Paket P52, 12.12.2026). Eigene Zeichnungen, Masse frei gewählt (Modul M ≈ 10 Bildeinheiten).
// - Wegeventil: aneinandergefügte Rechtecke, jedes Rechteck = eine Schaltstellung. Anschlüsse am Rechteck der Ruhestellung.
//   Pfeil = Durchflussweg, ⊥/T = gesperrter Anschluss. Linke Betätigung → linke Stellung, rechte Betätigung → rechte Stellung.
// - Zylinder: Rohr als Rechteck, Kolben als schmales Rechteck, Stange als Rechteck (Darstellung ab ISO 1219-1:2012, TB S. 428).
// - Arbeitsleitung Volllinie, Steuerleitung gestrichelt, Druckluftstrom offenes Dreieck.
import { C, el, line, txt } from '../../../core/draw/svg';
import type { Bet, VentilTyp } from './pneu';

type S = SVGSVGElement;
export type Pt = [number, number];
const W2 = { 'stroke-width': 2 };
export const STRICH = '7 5';

const opt = (f: string, w = 2) => ({ stroke: f, 'stroke-width': w });
export const L = (s: S, x1: number, y1: number, x2: number, y2: number, f: string = C.INK, w = 2, dash?: string) =>
  line(s, x1, y1, x2, y2, { ...opt(f, w), ...(dash ? { 'stroke-dasharray': dash } : {}) });
export const rect = (s: S, x: number, y: number, w: number, h: number, a: Record<string, string | number> = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: '#fff', stroke: C.INK, 'stroke-width': 2, ...a }));
export const kreis = (s: S, cx: number, cy: number, r: number, a: Record<string, string | number> = {}) =>
  s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2, ...a }));
const poly = (s: S, pts: Pt[], a: Record<string, string | number> = {}) =>
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill: '#fff', stroke: C.INK, 'stroke-width': 2, ...a }));
const pfad = (s: S, d: string, a: Record<string, string | number> = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2, ...a }));

/** Linie mit gefüllter Pfeilspitze am Ende (Durchflussweg im Ventil). */
export function pfeil(s: S, x1: number, y1: number, x2: number, y2: number, f: string = C.INK, w = 2) {
  const a = Math.atan2(y2 - y1, x2 - x1), lp = 10, bp = 4.5;
  const bx = x2 - lp * Math.cos(a), by = y2 - lp * Math.sin(a);
  L(s, x1, y1, bx, by, f, w);
  poly(s, [[x2, y2], [bx - bp * Math.sin(a), by + bp * Math.cos(a)], [bx + bp * Math.sin(a), by - bp * Math.cos(a)]], { fill: f, stroke: f, 'stroke-width': 1 });
}
/** Schräger Pfeil für «verstellbar». */
export function verstell(s: S, x1: number, y1: number, x2: number, y2: number) { pfeil(s, x1, y1, x2, y2, C.INK, 1.6); }

/** Offenes Dreieck (Druckluftstrom), Spitze bei (x, y) in Richtung (dx, dy). */
export function dreieck(s: S, x: number, y: number, dx: number, dy: number, g = 9, fill = '#fff', f: string = C.INK) {
  const bx = x - dx * g * 1.1, by = y - dy * g * 1.1;
  poly(s, [[x, y], [bx - dy * g * 0.6, by + dx * g * 0.6], [bx + dy * g * 0.6, by - dx * g * 0.6]], { fill, stroke: f });
}
/** Entlüftung ohne Anschluss (offenes Dreieck unter dem Anschluss). */
export function entlueftung(s: S, x: number, y: number, f: string = C.INK) {
  L(s, x, y, x, y + 6, f); dreieck(s, x, y + 18, 0, 1, 8, '#fff', f);
}
/** Schalldämpfer (TB S. 428) senkrecht unter dem Anschluss. */
export function schalldaempfer(s: S, x: number, y: number) {
  L(s, x, y, x, y + 6); rect(s, x - 8, y + 6, 16, 20);
  for (const dx of [-3, 3]) L(s, x + dx, y + 9, x + dx, y + 23, C.INK, 1);
}

// ---------- Wegeventile ----------

type Inhalt = { a: [number, number] } | { t: number };
interface Aufbau { oben: Record<number, number>; unten: Record<number, number>; boxen: Inhalt[][]; ruhe: number }
const A = (p: number, q: number): Inhalt => ({ a: [p, q] });
const T = (p: number): Inhalt => ({ t: p });
const P32 = { oben: { 2: 0.3 }, unten: { 1: 0.3, 3: 0.7 } };
const P42 = { oben: { 4: 0.25, 2: 0.75 }, unten: { 1: 0.25, 3: 0.75 } };
const P52 = { oben: { 4: 0.2, 2: 0.8 }, unten: { 5: 0.2, 1: 0.5, 3: 0.8 } };

/** Ventilaufbau wie Tabellenbuch S. 429 («Bauarten von Wegeventilen»). Varianten mit «o»: Durchfluss-Ruhestellung. */
export type VentilArt = VentilTyp | '2/2o' | '3/2o';
export const AUFBAU: Record<VentilArt, Aufbau> = {
  '2/2': { oben: { 2: 0.5 }, unten: { 1: 0.5 }, boxen: [[A(1, 2)], [T(1), T(2)]], ruhe: 1 },
  '2/2o': { oben: { 2: 0.5 }, unten: { 1: 0.5 }, boxen: [[T(1), T(2)], [A(1, 2)]], ruhe: 1 },
  '3/2': { ...P32, boxen: [[A(1, 2), T(3)], [T(1), A(2, 3)]], ruhe: 1 },
  '3/2o': { ...P32, boxen: [[T(1), A(2, 3)], [A(1, 2), T(3)]], ruhe: 1 },
  '3/3': { ...P32, boxen: [[A(1, 2), T(3)], [T(2), T(1), T(3)], [T(1), A(2, 3)]], ruhe: 1 },
  '4/2': { ...P42, boxen: [[A(1, 4), A(2, 3)], [A(1, 2), A(4, 3)]], ruhe: 1 },
  '4/3': { ...P42, boxen: [[A(1, 4), A(2, 3)], [T(4), T(2), T(1), T(3)], [A(1, 2), A(4, 3)]], ruhe: 1 },
  '5/2': { ...P52, boxen: [[A(1, 4), A(2, 3), T(5)], [A(1, 2), A(4, 5), T(3)]], ruhe: 1 },
  '5/3': { ...P52, boxen: [[A(1, 4), A(2, 3), T(5)], [T(4), T(2), T(5), T(1), T(3)], [A(1, 2), A(4, 5), T(3)]], ruhe: 1 },
};
export const istOben = (art: VentilArt, p: number) => p in AUFBAU[art].oben;

/** Betätigung an einer Seite des Ventils. 'pneu' = Druckbetätigung pneumatisch, 'magnet' = Elektromagnet. */
export type Antrieb = Bet | 'feder' | 'pneu' | 'magnet';
export const ANTRIEB_NAME: Record<Antrieb, string> = {
  druckknopf: 'Druckknopf', hebel: 'Hebel', pedal: 'Pedal', rolle: 'Rollenstössel', rollhebel: 'Rollenhebel', stoessel: 'Stössel',
  feder: 'Feder', pneu: 'Druckluftsignal', magnet: 'Elektromagnet',
};

/**
 * Betätigung zeichnen. (x, y) = Mitte der Seitenkante des äussersten Rechtecks, dir = −1 links, +1 rechts.
 * Gibt beim Druckanschluss (pneu) den Punkt der Steuerleitung zurück.
 */
export function antrieb(s: S, x: number, y: number, dir: 1 | -1, art: Antrieb, f: string = C.INK): Pt | null {
  const X = (d: number) => x + dir * d;
  const stange = (l: number) => { L(s, x, y - 3, X(l), y - 3, f); L(s, x, y + 3, X(l), y + 3, f); };
  switch (art) {
    case 'feder': {
      const n = 4, st = 26 / (2 * n); let d = `M${x},${y}`;
      for (let i = 0; i < 2 * n; i++) d += ` L${X((i + 1) * st)},${y + (i % 2 ? 9 : -9)}`;
      pfad(s, d, { stroke: f }); return null;
    }
    case 'druckknopf': stange(16); L(s, X(16), y - 11, X(16), y + 11, f, 2.4); return null;
    case 'hebel': stange(12); L(s, X(12), y + 3, X(22), y - 16, f); kreis(s, X(24), y - 20, 4.5, { stroke: f }); return null;
    case 'pedal': stange(14); L(s, X(14), y - 6, X(20), y + 12, f); L(s, X(20), y + 12, X(26), y + 12, f); return null;
    case 'stoessel': stange(16); pfad(s, `M${X(16)},${y - 3} A3,3 0 0 ${dir > 0 ? 1 : 0} ${X(16)},${y + 3}`, { stroke: f }); return null;
    case 'rolle': stange(14); kreis(s, X(21), y, 7, { stroke: f }); s.append(el('circle', { cx: X(21), cy: y, r: 2, fill: f })); return null;
    case 'rollhebel': stange(10); L(s, X(10), y, X(24), y - 14, f, 4); L(s, X(10), y, X(24), y - 14, '#fff', 1.2); kreis(s, X(27), y - 17, 6, { stroke: f }); s.append(el('circle', { cx: X(27), cy: y - 17, r: 1.8, fill: f })); return null;
    case 'magnet': rect(s, Math.min(x, X(20)), y - 10, 20, 20, { stroke: f }); L(s, X(16), y + 10, X(4), y - 10, f); return null; // Strich oben innen, unten aussen (TB S. 429, 450)
    case 'pneu': dreieck(s, X(2), y, dir > 0 ? -1 : 1, 0, 8, '#fff', f); L(s, X(12), y, X(30), y, f, 2, STRICH); return [X(30), y];
  }
}

export interface VentilO {
  art: VentilArt;
  /** Breite eines Rechtecks */
  bw?: number;
  h?: number;
  links?: Antrieb | null;
  rechts?: Antrieb | null;
  /** Anschlusszahlen anschreiben */
  nummern?: boolean;
  /** Länge der Anschlussstummel */
  stummel?: number;
  /** Entlüftungen 3, 5 als Dreieck (sonst offen für Schalldämpfer o. ä.) */
  entlueft?: boolean;
  /** aktive Stellung hervorheben (Index des Rechtecks) */
  aktiv?: number;
  /** Farbe der Betätigung links/rechts (z. B. orange, wenn gedrückt) */
  farbeL?: string; farbeR?: string;
  /** Rechteck mit diesem Index orange umranden (Frage) */
  frageBox?: number;
  /** Rechteck mit den Anschlüssen, Standard: Ruhestellung. In Grundstellung betätigte Ventile: 0 (FK S. 574) */
  anschlussBox?: number;
}
export interface VentilPunkte { p: Record<number, Pt>; links: Pt | null; rechts: Pt | null; x0: number; x1: number; y0: number; y1: number }

/** Wegeventil bei (x, y) = linke obere Ecke des ersten Rechtecks. */
export function ventil(s: S, x: number, y: number, o: VentilO): VentilPunkte {
  const a = AUFBAU[o.art], bw = o.bw ?? 50, h = o.h ?? 40, n = a.boxen.length, st = o.stummel ?? 12;
  a.boxen.forEach((inh, i) => {
    const bx = x + i * bw;
    const hell = o.aktiv === i;
    rect(s, bx, y, bw, h, hell ? { fill: '#fdf1e8' } : {});
    const px = (p: number) => bx + bw * (p in a.oben ? a.oben[p] : a.unten[p]);
    const py = (p: number) => (p in a.oben ? y : y + h);
    for (const c of inh) {
      if ('a' in c) {
        const [p, q] = c.a;
        const y1 = py(p), y2 = py(q), d1 = y1 === y ? 4 : -4, d2 = y2 === y ? 4 : -4;
        pfeil(s, px(p), y1 + d1, px(q), y2 + d2);
      } else {
        const p = c.t, X = px(p), Y = py(p), d = Y === y ? 1 : -1;
        L(s, X, Y, X, Y + d * 11); L(s, X - 6, Y + d * 11, X + 6, Y + d * 11);
      }
    }
  });
  if (o.frageBox !== undefined) rect(s, x + o.frageBox * bw - 4, y - 4, bw + 8, h + 8, { fill: 'none', stroke: C.V, 'stroke-width': 3, 'stroke-dasharray': '6 4' });
  // Anschlüsse am Rechteck der Ruhestellung
  const rx = x + (o.anschlussBox ?? a.ruhe) * bw, p: Record<number, Pt> = {};
  for (const [k, fx] of Object.entries(a.oben)) { const X = rx + bw * fx; L(s, X, y, X, y - st); p[Number(k)] = [X, y - st]; }
  for (const [k, fx] of Object.entries(a.unten)) {
    const X = rx + bw * fx, kk = Number(k);
    if (o.entlueft && (kk === 3 || kk === 5 || kk === 7)) { entlueftung(s, X, y + h); p[kk] = [X, y + h + 18]; }
    else { L(s, X, y + h, X, y + h + st); p[kk] = [X, y + h + st]; }
  }
  if (o.nummern) {
    for (const [k, [X, Y]] of Object.entries(p)) {
      const oben = Y < y;
      const ent = o.entlueft && !oben && Number(k) % 2 === 1 && k !== '1';
      txt(s, X + (ent ? 9 : 4), oben ? Y + 6 : ent ? Y - 2 : Y + 4, k, { 'font-size': 18, 'font-weight': 600 });
    }
  }
  const links = o.links ? antrieb(s, x, y + h / 2, -1, o.links, o.farbeL) : null;
  const rechts = o.rechts ? antrieb(s, x + n * bw, y + h / 2, 1, o.rechts, o.farbeR) : null;
  return { p, links, rechts, x0: x, x1: x + n * bw, y0: y, y1: y + h };
}

// ---------- Zylinder ----------
export interface ZylPunkte { a: Pt; b: Pt | null; x1: number }
/**
 * Zylinder bei (x, y) mit Rohr w × h. ew = einfachwirkend mit Feder. aus = 0 (eingefahren) … 1 (ausgefahren).
 * daempfung: beidseitig einstellbare Endlagendämpfung, magnetischer Kolben (TB S. 428).
 */
export function zylinder(s: S, x: number, y: number, w: number, h: number, o: { ew?: boolean; aus?: number; daempfung?: boolean; f?: string } = {}): ZylPunkte {
  const aus = o.aus ?? 0, hub = w * 0.42, k0 = x + w * 0.11 + aus * hub, kb = w * 0.18, sh = h * 0.28, f = o.f ?? C.INK;
  rect(s, x, y, w, h, { stroke: f });
  if (o.ew) {
    const n = 3, xa = k0 + kb, xe = x + w, st = (xe - xa) / (2 * n);
    let d = `M${xa},${y}`;
    for (let i = 0; i < 2 * n; i++) d += ` L${xa + (i + 1) * st},${i % 2 ? y : y + h}`;
    pfad(s, d, { 'stroke-width': 1.8 });
  }
  rect(s, k0, y, kb, h, { stroke: f, fill: '#fff' });
  if (o.ew) { // Feder über dem Kolben wieder sichtbar
    const n = 3, xa = k0 + kb, xe = x + w, st = (xe - xa) / (2 * n);
    let d = `M${xa},${y}`;
    for (let i = 0; i < 2 * n; i++) d += ` L${xa + (i + 1) * st},${i % 2 ? y : y + h}`;
    pfad(s, d, { 'stroke-width': 1.8 });
  }
  const xs = k0 + kb, xe = x + w + w * 0.12 + aus * hub;
  rect(s, xs, y + h / 2 - sh / 2, xe - xs, sh, { stroke: f, fill: o.ew ? 'none' : '#fff' });
  if (o.daempfung) {
    for (const xx of [k0 - 10, k0 + kb]) rect(s, xx, y + h * 0.25, 10, h * 0.5);
    s.append(el('rect', { x: k0 + 6, y: y + h * 0.2, width: kb - 12, height: h * 0.6, fill: C.INK }));
    verstell(s, k0 - 6, y + h + 8, k0 + kb + 8, y - 12);
  }
  const ax = x + w * 0.06;
  L(s, ax, y + h, ax, y + h + 10, f);
  let b: Pt | null = null;
  if (o.ew) dreieck(s, x + w * 0.94, y + h + 9, 0, 1, 6);
  else { const bx = x + w * 0.94; L(s, bx, y + h, bx, y + h + 10, f); b = [bx, y + h + 10]; }
  return { a: [ax, y + h + 10], b, x1: xe };
}

// ---------- Sperr-, Strom-, Druckventile, Aufbereitung ----------

/** Rückschlagventil unbelastet, waagrecht, Durchfluss von links nach rechts (TB S. 428). */
export function rueckschlag(s: S, cx: number, cy: number, l = 70): [Pt, Pt] {
  L(s, cx - l / 2, cy, cx + l / 2, cy);
  kreis(s, cx, cy, 7); L(s, cx + 6, cy - 12, cx - 4, cy, C.INK, 2); L(s, cx - 4, cy, cx + 6, cy + 12, C.INK, 2);
  return [[cx - l / 2, cy], [cx + l / 2, cy]];
}
/** Wechselventil (ODER): Eingänge links und rechts, Ausgang oben (TB S. 428). */
export function wechselventil(s: S, cx: number, cy: number, w = 80, h = 34, f: string = C.INK): { l: Pt; r: Pt; o: Pt } {
  rect(s, cx - w / 2, cy - h / 2, w, h, { stroke: f });
  L(s, cx - w / 2 - 14, cy, cx + w / 2 + 14, cy, f);
  // links Kugel mit Sitz, rechts Sitz offen
  const xl = cx - w * 0.3;
  L(s, xl - 2, cy - 11, xl - 12, cy, f); L(s, xl - 12, cy, xl - 2, cy + 11, f);
  kreis(s, xl, cy, 6.5, { stroke: f });
  const xr = cx + w * 0.3;
  L(s, xr - 10, cy - 11, xr, cy, f); L(s, xr, cy, xr - 10, cy + 11, f);
  L(s, cx, cy - h / 2 - 14, cx, cy, f);
  return { l: [cx - w / 2 - 14, cy], r: [cx + w / 2 + 14, cy], o: [cx, cy - h / 2 - 14] };
}
/** Zweidruckventil (UND): Eingänge links und rechts, Ausgang oben (TB S. 428). */
export function zweidruckventil(s: S, cx: number, cy: number, w = 84, h = 36, f: string = C.INK): { l: Pt; r: Pt; o: Pt } {
  const x0 = cx - w / 2, y0 = cy - h / 2;
  rect(s, x0, y0, w, h, { stroke: f });
  L(s, x0 - 14, cy, x0, cy, f); L(s, x0 + w, cy, x0 + w + 14, cy, f);
  for (const xx of [x0 + w * 0.25, x0 + w * 0.75]) { L(s, xx, y0, xx, y0 + 8, f); L(s, xx, y0 + h, xx, y0 + h - 8, f); }
  const bl = x0 + w * 0.13, br = x0 + w * 0.87;
  pfad(s, `M${bl + 7},${cy - 11} L${bl},${cy - 11} L${bl},${cy + 11} L${bl + 7},${cy + 11}`, { stroke: f });
  pfad(s, `M${br - 7},${cy - 11} L${br},${cy - 11} L${br},${cy + 11} L${br - 7},${cy + 11}`, { stroke: f });
  L(s, bl, cy - 3, br, cy - 3, f); L(s, bl, cy + 3, br, cy + 3, f);
  L(s, cx, y0 - 14, cx, y0, f);
  return { l: [x0 - 14, cy], r: [x0 + w + 14, cy], o: [cx, y0 - 14] };
}
/** Schnellentlüftungsventil (TB S. 428): Eingang links, Ausgang oben, Entlüftung rechts. */
export function schnellentlueftung(s: S, cx: number, cy: number) {
  const w = 80, h = 34; wechselventil(s, cx, cy, w, h);
  L(s, cx + w / 2 + 14, cy, cx + w / 2 + 14, cy, '#fff');
  s.append(el('rect', { x: cx + w / 2 + 1, y: cy - 3, width: 15, height: 6, fill: '#fff' }));
  dreieck(s, cx + w / 2 + 12, cy, 1, 0, 7);
  pfad(s, `M${cx},${cy - h / 2 - 2} L${cx + 18},${cy - h / 2 - 16} L${cx + w / 2 + 6},${cy - h / 2 - 16} L${cx + w / 2 + 6},${cy - 8}`, { 'stroke-dasharray': '5 4' });
}
/** Drossel verstellbar (TB S. 428), senkrechte Leitung. */
export function drossel(s: S, cx: number, cy: number, l = 70, waag = false) {
  if (waag) {
    L(s, cx - l / 2, cy, cx + l / 2, cy);
    pfad(s, `M${cx - 12},${cy - 12} Q${cx},${cy - 3} ${cx + 12},${cy - 12}`); pfad(s, `M${cx - 12},${cy + 12} Q${cx},${cy + 3} ${cx + 12},${cy + 12}`);
    verstell(s, cx - 14, cy + 16, cx + 14, cy - 18);
  } else {
    L(s, cx, cy - l / 2, cx, cy + l / 2);
    pfad(s, `M${cx - 12},${cy - 12} Q${cx - 3},${cy} ${cx - 12},${cy + 12}`); pfad(s, `M${cx + 12},${cy - 12} Q${cx + 3},${cy} ${cx + 12},${cy + 12}`);
    verstell(s, cx - 18, cy + 14, cx + 16, cy - 14);
  }
}
/** Drosselrückschlagventil (TB S. 428), Leitung senkrecht durch die rechte Seite. Gibt oberen und unteren Anschluss. */
export function drosselRueckschlag(s: S, cx: number, cy: number, w = 64, h = 64, um = false): [Pt, Pt] {
  // um: Rückschlag lässt nach unten durch (Zeichen gespiegelt, Verstellpfeil bleibt)
  const x0 = cx - w / 2, y0 = cy - h / 2, xl = x0 + w * 0.7, v = um ? -1 : 1;
  rect(s, x0, y0, w, h);
  L(s, xl, y0 - 14, xl, y0 + h + 14);
  const yo = y0 + h * 0.18, yu = y0 + h * 0.82, xb = x0 + w * 0.3;
  pfad(s, `M${xl},${yo} L${xb},${yo} L${xb},${yu} L${xl},${yu}`);
  for (const yy of [yo, yu]) s.append(el('circle', { cx: xl, cy: yy, r: 3.5, fill: C.INK }));
  // Rückschlag im Bypass: lässt nach oben durch (Kugel unten am Sitz)
  s.append(el('rect', { x: xb - 3, y: um ? cy - 10 : cy - 4, width: 6, height: 14, fill: '#fff' }));
  L(s, xb - 9, cy - 4 * v, xb, cy + 4 * v); L(s, xb, cy + 4 * v, xb + 9, cy - 4 * v); kreis(s, xb, cy - 3 * v, 5);
  pfad(s, `M${xl - 9},${cy - 12} Q${xl - 3},${cy} ${xl - 9},${cy + 12}`); pfad(s, `M${xl + 9},${cy - 12} Q${xl + 3},${cy} ${xl + 9},${cy + 12}`);
  verstell(s, xl - 16, cy + 10, xl + 12, cy - 12);
  return [[xl, y0 - 14], [xl, y0 + h + 14]];
}
/** Druckbegrenzungsventil (TB S. 428): in Ruhe geschlossen, öffnet bei zu hohem Druck. */
export function druckbegrenzung(s: S, cx: number, cy: number) {
  const w = 40, h = 40, x0 = cx - w / 2, y0 = cy - h / 2;
  rect(s, x0, y0, w, h);
  pfeil(s, x0 + 13, y0 + 4, x0 + 13, y0 + h - 4);
  L(s, x0 + 13, y0, x0 + 13, y0 - 16); L(s, x0 + 13, y0 + h, x0 + 13, y0 + h + 16);
  antrieb(s, x0 + w, cy, 1, 'feder'); verstell(s, x0 + w + 2, cy + 14, x0 + w + 26, cy - 16);
  pfad(s, `M${x0 + 13},${y0 - 9} L${x0 - 12},${y0 - 9} L${x0 - 12},${y0 + 12} L${x0},${y0 + 12}`, { 'stroke-dasharray': '5 4' });
  dreieck(s, x0 + 13, y0 + h + 30, 0, 1, 7);
}
/** Druckregelventil (2-Wege-Druckreduzierventil, TB S. 428): in Ruhe offen. */
export function druckregel(s: S, cx: number, cy: number) {
  const w = 40, h = 40, x0 = cx - w / 2, y0 = cy - h / 2;
  rect(s, x0, y0, w, h);
  pfeil(s, x0 + 13, y0 + h - 4, x0 + 13, y0 + 4);
  L(s, x0 + 13, y0, x0 + 13, y0 - 16); L(s, x0 + 13, y0 + h, x0 + 13, y0 + h + 16);
  antrieb(s, x0 + w, cy, 1, 'feder'); verstell(s, x0 + w + 2, cy + 14, x0 + w + 26, cy - 16);
  pfad(s, `M${x0 + 13},${y0 - 9} L${x0 - 12},${y0 - 9} L${x0 - 12},${y0 + 12} L${x0},${y0 + 12}`, { 'stroke-dasharray': '5 4' });
}
/** Manometer (Kreis mit Pfeil). */
export function manometer(s: S, cx: number, cy: number, r = 14) {
  kreis(s, cx, cy, r); pfeil(s, cx + r * 0.5, cy + r * 0.5, cx - r * 0.55, cy - r * 0.55, C.INK, 1.8);
}
/** Aufbereitungsgeräte als Quadrat auf der Spitze (TB S. 428). */
export function raute(s: S, cx: number, cy: number, art: 'filter' | 'wasser' | 'trockner' | 'oeler', r = 22) {
  L(s, cx - r - 14, cy, cx - r, cy); L(s, cx + r, cy, cx + r + 14, cy);
  poly(s, [[cx, cy - r], [cx + r, cy], [cx, cy + r], [cx - r, cy]]);
  if (art === 'filter') L(s, cx, cy - r + 2, cx, cy + r - 2, C.INK, 2, '5 4');
  if (art === 'wasser') { L(s, cx - r * 0.55, cy + r * 0.45, cx + r * 0.55, cy + r * 0.45); L(s, cx, cy + r, cx, cy + r + 10); }
  if (art === 'trockner') { L(s, cx - r * 0.55, cy - r * 0.45, cx + r * 0.55, cy - r * 0.45); L(s, cx - r * 0.55, cy + r * 0.45, cx + r * 0.55, cy + r * 0.45); }
  if (art === 'oeler') L(s, cx, cy - r, cx, cy - r + 10);
}
/** Wartungseinheit vereinfacht (TB S. 428): Rechteck mit Manometer, Kondensatablass links, Öler-Strich rechts. */
export function wartungseinheit(s: S, cx: number, cy: number, w = 76, h = 40): [Pt, Pt] {
  const x0 = cx - w / 2, y0 = cy - h / 2;
  L(s, x0 - 14, cy, x0, cy); L(s, x0 + w, cy, x0 + w + 14, cy);
  rect(s, x0, y0, w, h);
  manometer(s, cx + 2, cy, 12);
  L(s, x0 + 11, y0 + 2, x0 + 11, y0 + h + 10, C.INK, 2, '5 4'); pfeil(s, x0 + 11, y0 + h + 2, x0 + 11, y0 + h + 16);
  L(s, x0 + w - 10, y0, x0 + w - 10, y0 + 12);
  return [[x0 - 14, cy], [x0 + w + 14, cy]];
}
/** Druckquelle pneumatisch (offenes Dreieck mit Leitung nach rechts). */
export function druckquelle(s: S, x: number, y: number, l = 20): Pt {
  dreieck(s, x + 14, y, 1, 0, 9); L(s, x + 14, y, x + 14 + l, y); return [x + 14 + l, y];
}
/** Kompressor (Verdichter), eine Drehrichtung (TB S. 428): Kreis mit offenem Dreieck, Welle links. */
export function kompressor(s: S, cx: number, cy: number, r = 22) {
  kreis(s, cx, cy, r);
  dreieck(s, cx, cy - r + 1, 0, -1, 9);
  L(s, cx - r - 16, cy - 3, cx - r, cy - 3); L(s, cx - r - 16, cy + 3, cx - r, cy + 3);
  L(s, cx, cy - r - 14, cx, cy - r);
}
/** Druckluftmotor, eine Drehrichtung (TB S. 428): Kreis mit Dreieck nach innen, Welle rechts. */
export function druckluftmotor(s: S, cx: number, cy: number, r = 22) {
  kreis(s, cx, cy, r);
  dreieck(s, cx, cy - r + 15, 0, 1, 9);
  L(s, cx + r, cy - 3, cx + r + 16, cy - 3); L(s, cx + r, cy + 3, cx + r + 16, cy + 3);
  L(s, cx, cy - r - 14, cx, cy - r); L(s, cx, cy + r, cx, cy + r + 14);
  pfad(s, `M${cx + r + 6},${cy - 18} A${r + 6},${r + 6} 0 0 1 ${cx + r + 6},${cy + 18}`, { 'stroke-width': 1.6 });
}
/** Druckbehälter (TB S. 428). */
export function druckbehaelter(s: S, cx: number, cy: number, w = 64, h = 30) {
  s.append(el('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, rx: h / 2, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  L(s, cx - w / 2 - 12, cy, cx - w / 2, cy); L(s, cx + w / 2, cy, cx + w / 2 + 12, cy);
}

export { W2 };
