// Bilder zum Kapitel Druck und Hydraulik. Eigene, vereinfachte Schnittzeichnungen (keine Buchbilder).
// Durchmesser, Wege, Volumen und Pfeile folgen den Werten der Aufgabe. Ausnahmen stehen im Bild.
import { C, MASS, blatt, bolzen, el, kraft, line, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type O = Record<string, string | number>;
const FS = 21;
const OEL = '#f0cf7c', OEL0 = '#faeecb', LUFT = '#b9d7f2', LUFT0 = '#e9f2fa', WASSER = '#c4e0f5';

const mu = (s: S, n: string) => `url(#${s.getAttribute('data-mid')}m${n})`;
/** Blatt mit zwei Schraffuren (A 45°, B −45°), damit benachbarte Teile verschieden schraffiert sind. */
function bild(titel: string, h: number): S {
  const s = blatt(h, titel), id = s.getAttribute('data-mid');
  const p = (n: string, f: string, w: number) => el('pattern', { id: `${id}m${n}`, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: `rotate(${w})` },
    el('rect', { width: 9, height: 9, fill: f }), el('line', { x1: 4.5, y1: 0, x2: 4.5, y2: 9, stroke: '#4a5666', 'stroke-width': 1 }));
  s.querySelector('defs')!.append(p('A', '#d5dbe3', 45), p('B', '#bcd3ee', -45));
  return s;
}
const T = (s: S, x: number, y: number, t: string, o: O = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const TM = (s: S, x: number, y: number, t: string, o: O = {}) => T(s, x, y, t, { 'text-anchor': 'middle', ...o });
const R = (s: S, x: number, y: number, w: number, h: number, fill: string, o: O = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 2, ...o }));
const pf = (s: S, d: string, fill: string, o: O = {}) => s.append(el('path', { d, fill, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round', ...o }));
/** Druck- oder Strömungspfeil (orange) */
const vPfeil = (s: S, x1: number, y1: number, x2: number, y2: number, w = 3) =>
  line(s, x1, y1, x2, y2, { stroke: C.V, 'stroke-width': w, 'marker-end': ref(s, 'V') });
const VT: O = { fill: C.V, 'font-weight': 600 };
const LT: O = { fill: C.L, 'font-weight': 600 };
const FT: O = { fill: C.F, 'font-weight': 600 };
const D2 = (s: S) => ({ 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });

/** Mass senkrecht, Zahl gedreht links der Masslinie. Hinter der Zahl ist die Mittellinie unterbrochen (Farbe grund). */
function mV(s: S, x: number, y1: number, y2: number, t: string, grund = '#fff') {
  line(s, x, y1, x, y2, D2(s));
  const my = (y1 + y2) / 2;
  TM(s, x - 7, my, t, { ...LT, 'paint-order': 'stroke', stroke: grund, 'stroke-width': 8, transform: `rotate(-90 ${x - 7} ${my})` });
}
/** Mass waagrecht, Zahl über der Linie oder rechts daneben */
function mH(s: S, x1: number, x2: number, y: number, t: string, ya: number, neben = false, yb = ya) {
  const ue = y < ya ? -MASS.ueberstand : MASS.ueberstand;
  line(s, x1, ya, x1, y + ue);
  line(s, x2, yb, x2, y + ue);
  line(s, x1, y, x2, y, D2(s));
  if (neben) T(s, x2 + 9, y + 7, t, LT); else TM(s, (x1 + x2) / 2, y - 7, t, LT);
}
/** O-Ring in seiner Nut. sg = Richtung von der Dichtfläche in das Teil hinein (−1 nach oben, 1 nach unten) */
function oring(s: S, x: number, yF: number, sg: number, fill = '#fff') {
  R(s, x - 9, sg < 0 ? yF - 14 : yF, 18, 14, fill, { 'stroke-width': 1.4 });
  s.append(el('circle', { cx: x, cy: yF + sg * 6, r: 7, fill: C.INK }));
}
/** Anschluss oben auf einem Rohr: Stutzen mit Bohrung. yo = Rohr aussen, yi = Rohr innen */
function anschluss(s: S, x: number, yo: number, yi: number, fill: string) {
  R(s, x - 18, yo - 22, 36, 22, mu(s, 'A'));
  s.append(el('rect', { x: x - 7, y: yo - 23, width: 14, height: yi - yo + 24, fill }));
  for (const d of [-7, 7]) line(s, x + d, yo - 22, x + d, yi, { 'stroke-width': 2 });
}

export interface ZylO {
  D: number; d: number;
  /** Wo tritt das Druckmittel ein? */
  ein?: 'kolben' | 'stange' | 'beide';
  medium?: 'oel' | 'luft';
  /** Masse zeigen */
  masse?: [string, string?];
  /** Text links bzw. rechts am Anschluss */
  tl?: string; tr?: string;
  /** Kräfte am Stangenende: [Text, Grösse]. Längen im Verhältnis der Grössen */
  aus?: [string, number]; zurueck?: [string, number];
  /** Geschwindigkeiten statt Kräfte */
  alsV?: boolean;
  /** einfachwirkend mit Rückstellfeder */
  feder?: boolean;
  h?: number;
}
/** Zylinder im Längsschnitt: Boden, Rohr, Deckel, Kolben und Stange mit Dichtungen, zwei Anschlüsse. D : d stimmt. */
export function zylinder(o: ZylO): S {
  const s = bild('Hydraulikzylinder im Längsschnitt', o.h ?? 300);
  const luft = o.medium === 'luft', P = luft ? LUFT : OEL, P0 = luft ? LUFT0 : OEL0;
  const yA = 190, r = 64, w = 16, rr = (r * o.d) / o.D, yo = yA - r - w;
  const xB = 46, xi = 78, xD = 362, xE = 406, xK = 190, kB = 46, xS = 488;
  const ein = o.ein ?? 'kolben', l1 = ein !== 'stange', l2 = ein !== 'kolben';
  R(s, xi, yA - r, xK - xi, 2 * r, l1 ? P : P0, { stroke: 'none' });
  R(s, xK + kB, yA - r, xD - xK - kB, 2 * r, l2 ? P : P0, { stroke: 'none' });
  // Boden, Rohr, Deckel
  R(s, xB, yo, xi - xB, 2 * (r + w), mu(s, 'B'));
  R(s, xi, yo, xD - xi, w, mu(s, 'A'));
  R(s, xi, yA + r, xD - xi, w, mu(s, 'A'));
  R(s, xD, yo, xE - xD, r + w - rr, mu(s, 'B'));
  R(s, xD, yA + rr, xE - xD, r + w - rr, mu(s, 'B'));
  anschluss(s, 102, yo, yA - r, l1 ? P : P0);
  if (o.feder) {
    // Entlüftungsbohrung statt zweitem Anschluss
    s.append(el('rect', { x: 337, y: yo - 1, width: 8, height: w + 2, fill: P0 }));
    for (const x of [337, 345]) line(s, x, yo, x, yA - r, { 'stroke-width': 2 });
  } else anschluss(s, 336, yo, yA - r, l2 ? P : P0);
  // Stange (Ansicht) und Kolben (Schnitt)
  R(s, xK + kB, yA - rr, xS - xK - kB, 2 * rr, C.STAHL, { stroke: C.STAHLRAND });
  R(s, xK, yA - r + 1, kB, 2 * r - 2, mu(s, 'A'));
  for (const g of [-1, 1]) { oring(s, xK + kB / 2, yA + g * r, -g, P0); oring(s, (xD + xE) / 2, yA + g * rr, g); }
  if (o.feder) {
    // Druckfeder im Schnitt: Drahtquerschnitte oben und unten
    const n = 5, x0 = xK + kB + 9, st = (xD - 18 - xK - kB) / (n - 1), ry = (r + rr) / 2;
    for (let i = 0; i < n; i++) for (const g of [-1, 1]) s.append(el('circle', { cx: x0 + i * st, cy: yA + g * ry, r: 7, fill: '#8c97a5', stroke: C.INK, 'stroke-width': 1.5 }));
  }
  mittellinie(s, xB - 12, yA, xS + 10, yA);
  // Masse: D im Zylinderraum, d an der Stange (Masslinie nach unten verlängert)
  if (o.masse) {
    mV(s, 162, yA - r, yA + r, o.masse[0], l1 ? P : P0);
    if (o.masse[1]) {
      line(s, 442, yA - rr, 442, yA + rr, D2(s));
      line(s, 442, yA + rr, 442, yA + rr + 34);
      T(s, 449, yA + rr + 33, o.masse[1], LT);
    }
  }
  // Strömung an den Anschlüssen
  const st = (x: number, rein: boolean, t?: string) => {
    vPfeil(s, x, rein ? 28 : 80, x, rein ? 80 : 28);
    if (t) T(s, x + 14, 52, t, VT);
  };
  st(102, l1, o.tl);
  if (!o.feder) st(336, l2, o.tr);
  // Kräfte oder Geschwindigkeiten am Stangenende
  const gr = Math.max(o.aus?.[1] ?? 0, o.zurueck?.[1] ?? 0), L = (x: number) => (118 * x) / gr, x0 = xS + 14;
  const zwei = o.aus && o.zurueck, pfeil = (x1: number, x2: number, y: number) => o.alsV ? vPfeil(s, x1, y, x2, y, 3.2) : kraft(s, x1, y, x2, y);
  const FO = o.alsV ? VT : FT;
  if (o.aus) { const y = yA - (zwei ? 12 : 0); pfeil(x0, x0 + L(o.aus[1]), y); T(s, 632, y - 16, o.aus[0], { ...FO, 'text-anchor': 'end' }); }
  if (o.zurueck) { const y = yA + (zwei ? 12 : 0); pfeil(x0 + L(o.zurueck[1]), x0, y); T(s, 632, y + (zwei ? 32 : -16), o.zurueck[0], { ...FO, 'text-anchor': 'end' }); }
  return s;
}

/** Kolben drückt auf eine Flüssigkeit: Der Druck wirkt nach allen Seiten gleich. */
export function stempel(o: { F?: string; A?: string; p?: string } = {}): S {
  const s = bild('Kolben drückt auf eine Flüssigkeit im Zylinder', 330);
  const x1 = 230, x2 = 410, yK = 130, yB = 280, w = 18;
  R(s, x1, yK + 30, x2 - x1, yB - yK - 30, OEL, { stroke: 'none' });
  pf(s, `M${x1 - w},80 L${x1},80 L${x1},${yB} L${x2},${yB} L${x2},80 L${x2 + w},80 L${x2 + w},${yB + w} L${x1 - w},${yB + w} Z`, mu(s, 'A'));
  R(s, x1 + 1, yK - 12, x2 - x1 - 2, 42, mu(s, 'B'));
  for (const [x, g] of [[x1, 1], [x2, -1]] as const) {
    R(s, g > 0 ? x : x - 14, yK, 14, 18, '#fff', { 'stroke-width': 1.4 });
    s.append(el('circle', { cx: x + g * 6, cy: yK + 9, r: 7, fill: C.INK }));
  }
  mittellinie(s, 320, 66, 320, yB + w + 12);
  kraft(s, 320, 22, 320, yK - 14, o.F ?? 'F', 336, 52, { 'font-size': FS });
  // gleich lange Druckpfeile auf alle Wände
  for (const y of [195, 245]) { vPfeil(s, x1 + 42, y, x1 + 4, y); vPfeil(s, x2 - 42, y, x2 - 4, y); }
  for (const x of [280, 360]) { vPfeil(s, x, yK + 70, x, yK + 34); vPfeil(s, x, yB - 40, x, yB - 4); }
  TM(s, 320, 228, o.p ?? 'p', { ...VT, 'paint-order': 'stroke', stroke: OEL, 'stroke-width': 12 });
  if (o.A) { line(s, x2 - 8, yK + 30, 470, 110); s.append(el('circle', { cx: x2 - 8, cy: yK + 30, r: 3, fill: C.L })); T(s, 474, 106, o.A, LT); }
  return s;
}

/** Zifferblatt eines Manometers um (cx, cy). Zeiger steht auf p, Skala 0 bis max über 270°. */
function uhr(s: S, cx: number, cy: number, r: number, p: number, max: number, zahlen: boolean) {
  s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': r > 60 ? 4 : 2.5 }));
  const a = (x: number) => ((135 + (270 * x) / max) * Math.PI) / 180, P = (x: number, q: number) => [cx + q * r * Math.cos(a(x)), cy + q * r * Math.sin(a(x))] as const;
  const n = zahlen ? 20 : 5;
  const [zx, zy] = P(p, 0.8);
  line(s, cx, cy, zx, zy, { stroke: C.V, 'stroke-width': r > 60 ? 4 : 2.5, 'stroke-linecap': 'round' });
  for (let i = 0; i <= n; i++) {
    const x = (max * i) / n, gr = !zahlen || i % 4 === 0, [x1, y1] = P(x, 0.94), [x2, y2] = P(x, gr ? 0.8 : 0.87);
    line(s, x1, y1, x2, y2, { 'stroke-width': gr ? 2 : 1 });
    if (zahlen && gr) { const [tx, ty] = P(x, 1.24); TM(s, tx, ty + 7, String(x).replace('.', ',')); }
  }
  s.append(el('circle', { cx, cy, r: r * 0.07 + 1, fill: C.INK }));
}
export function manometer(p: number, max: number): S {
  const s = bild('Manometer mit Zeiger', 290);
  R(s, 308, 234, 24, 42, C.GESTELL);
  uhr(s, 320, 142, 92, p, max, true);
  TM(s, 320, 206, 'bar', { 'font-weight': 600 });
  T(s, 474, 136, 'Anzeige:'); T(s, 474, 164, 'Überdruck p_e');
  return s;
}

/** Druckskala: oben Pfeile für p_abs, p_amb, p_e, unten die zwei Skalen. 125 Einheiten = 1 bar. */
export function skala(o: { pabs: number; tabs: string; te: string }): S {
  const s = bild('Druckskala mit absolutem Druck und Überdruck', 310);
  const X = (b: number) => 92 + 125 * b;
  for (const b of [0, 1]) for (const [a, e] of [[30, 192], [227, 258]]) line(s, X(b), a, X(b), e, { stroke: C.GRAU, 'stroke-dasharray': '7 5' });
  const pfeil = (y: number, a: number, b: number, t: string, x: number) => { vPfeil(s, X(a), y, X(b), y, 4); T(s, x, y - 16, t, { ...VT, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5 }); };
  pfeil(46, 0, o.pabs, o.tabs, X(0) + 4);
  pfeil(98, 0, 1, 'p_amb = 1 bar', X(0) + 4);
  pfeil(150, 1, o.pabs, o.te, X(1) + (o.pabs > 1 ? 4 : 10));
  ([[192, 'p_abs', 0], [258, 'p_e', 1]] as const).forEach(([y, n, d]) => {
    line(s, X(0) - 8, y, 620, y, { 'stroke-width': 2 });
    T(s, 14, y + 7, n, { 'font-weight': 600 });
    for (let i = 0; i <= 4; i++) { line(s, X(i), y - 7, X(i), y + 7, { 'stroke-width': 2 }); TM(s, X(i), y + 29, `${i - d < 0 ? '−' : ''}${Math.abs(i - d)}`); }
  });
  T(s, 606, 240, 'bar', { 'text-anchor': 'end' });
  return s;
}

/** Behälter mit Wasser: Druckpfeile an der Wand wachsen mit der Tiefe, Manometer auf Höhe des Bodens. */
export function tank(o: { h?: string; p?: string; zeiger?: number } = {}): S {
  const s = bild('Offener Behälter mit Wasser und Manometer', 330);
  const x1 = 150, x2 = 400, yw = 66, yB = 290, w = 16, yR = 276;
  R(s, x1, yw, x2 - x1, yB - yw, WASSER, { stroke: 'none' });
  pf(s, `M${x1 - w},36 L${x1},36 L${x1},${yB} L${x2},${yB} L${x2},36 L${x2 + w},36 L${x2 + w},${yB + w} L${x1 - w},${yB + w} Z`, mu(s, 'A'));
  // Messleitung
  s.append(el('rect', { x: x2 - 1, y: yR - 7, width: 121, height: 14, fill: WASSER }));
  for (const d of [-7, 7]) line(s, x2, yR + d, 520 - (d < 0 ? 7 : -7), yR + d, { 'stroke-width': 2 });
  s.append(el('rect', { x: 513, y: 214, width: 14, height: yR - 206, fill: WASSER }));
  line(s, 513, 214, 513, yR - 7, { 'stroke-width': 2 }); line(s, 527, 214, 527, yR + 7, { 'stroke-width': 2 });
  uhr(s, 520, 170, 46, o.zeiger ?? 0.5, 1, false);
  TM(s, 520, 112, o.p ?? 'p_e', VT);
  // Wasserspiegel mit Dreieck
  line(s, x1, yw, x2, yw, { stroke: C.L, 'stroke-width': 2 });
  pf(s, `M330,${yw - 2} l-9,-15 l18,0 Z`, '#fff', { stroke: C.L, 'stroke-width': 1.6 });
  for (let i = 1; i <= 5; i++) { const y = yw + (i * (yR - yw)) / 5, L = 22 * i; vPfeil(s, x2 - 4 - L, y, x2 - 4, y); }
  line(s, x1 - w, yw, 92, yw);
  line(s, x1 - w, yR, 92, yR);
  mV(s, 98, yw, yR, o.h ?? 'h');
  return s;
}

/** Drei Gefässe: gleiche Füllhöhe, gleiche Bodenfläche, andere Form. */
export function gefaesse(): S {
  const s = bild('Drei Gefässe mit gleicher Füllhöhe', 300);
  const yw = 80, yB = 226, yo = 50, b = 46;
  // [Mitte, Bodenhalbe, Halbe oben]
  ([[110, b, b], [315, b, 92], [520, b, 16]] as const).forEach(([cx, u, o], i) => {
    const at = (y: number) => u + ((o - u) * (yB - y)) / (yB - yo);
    pf(s, `M${cx - at(yw)},${yw} L${cx - u},${yB} L${cx + u},${yB} L${cx + at(yw)},${yw} Z`, WASSER, { stroke: 'none' });
    line(s, cx - at(yw), yw, cx + at(yw), yw, { stroke: C.L, 'stroke-width': 2 });
    const w = 9;
    pf(s, `M${cx - o - w},${yo} L${cx - o},${yo} L${cx - u},${yB} L${cx + u},${yB} L${cx + o},${yo} L${cx + o + w},${yo} L${cx + u + w},${yB + w} L${cx - u - w},${yB + w} Z`, mu(s, 'A'));
    TM(s, cx, 268, String(i + 1), { 'font-weight': 700 });
  });
  line(s, 8, yw, 632, yw, { stroke: C.L, 'stroke-dasharray': '7 5' });
  line(s, 8, yB + 9, 632, yB + 9, { 'stroke-width': 2 });
  line(s, 18, yw, 18, yB, D2(s));
  T(s, 26, 160, 'h', LT);
  return s;
}

/** Block hängt im Wasser am Seil, rechts das geschlossene Kräftebild im Verhältnis der Werte. */
export function auftrieb(o: { rho: number; FG: string; FA: string; FS: string }): S {
  const s = bild('Block hängt am Seil im Wasser, daneben die Kräfte', 330);
  const x1 = 50, x2 = 320, yw = 92, yB = 290, w = 14;
  R(s, x1, yw, x2 - x1, yB - yw, WASSER, { stroke: 'none' });
  pf(s, `M${x1 - w},60 L${x1},60 L${x1},${yB} L${x2},${yB} L${x2},60 L${x2 + w},60 L${x2 + w},${yB + w} L${x1 - w},${yB + w} Z`, mu(s, 'A'));
  line(s, x1, yw, x2, yw, { stroke: C.L, 'stroke-width': 2 });
  line(s, 185, 8, 185, 150, { stroke: '#444', 'stroke-width': 3 });
  s.append(el('circle', { cx: 185, cy: 143, r: 8, fill: 'none', stroke: C.INK, 'stroke-width': 3 }));
  R(s, 135, 150, 100, 100, C.STAHL, { stroke: C.STAHLRAND });
  // Kräftebild: F_G nach unten = F_A + F_S nach oben
  const L = 236, y0 = 52, y1 = y0 + L, LA = L / o.rho;
  TM(s, 490, 26, 'Kräftebild', { fill: C.GRAU });
  kraft(s, 470, y0, 470, y1); T(s, 458, y0 + L / 2, o.FG, { ...FT, 'text-anchor': 'end' });
  kraft(s, 500, y1, 500, y1 - LA); T(s, 513, y1 - LA / 2 + 8, o.FA, FT);
  kraft(s, 500, y1 - LA, 500, y0); T(s, 513, y0 + (L - LA) / 2, o.FS, FT);
  return s;
}

/** Vakuumsauger hält eine Platte. Der Luftdruck drückt von unten. */
export function sauger(o: { d: string; p: string; F?: string }): S {
  const s = bild('Vakuumsauger hält eine Blechplatte', 320);
  const yP = 176;
  for (const x of [220, 420]) line(s, x, yP - 4, x, 34);
  line(s, 220, 40, 420, 40, D2(s)); TM(s, 270, 33, o.d, LT);
  // Leitung und Manometer
  pf(s, 'M341,112 L341,78 L536,78 L536,64 L299,64 L299,112 Z', LUFT0);
  uhr(s, 566, 71, 32, 0.28, 1, false);
  T(s, 628, 130, o.p, { ...VT, 'text-anchor': 'end' });
  // Innenraum und Glocke aus Gummi
  pf(s, `M232,${yP} L296,112 L344,112 L408,${yP} Z`, LUFT0, { stroke: 'none' });
  for (const g of [-1, 1]) pf(s, `M${320 + g * 21},112 L${320 + g * 36},112 L${320 + g * 100},${yP - 8} L${320 + g * 100},${yP} L${320 + g * 84},${yP} Z`, '#39424d');
  R(s, 120, yP, 400, 22, mu(s, 'B'));
  for (const x of [232, 276, 364, 408]) vPfeil(s, x, 250, x, yP + 26);
  T(s, 428, 246, 'p_amb = 1 bar', VT);
  kraft(s, 320, yP + 24, 320, 296); T(s, 306, 288, 'F_G', { ...FT, 'text-anchor': 'end' });
  if (o.F) T(s, 24, 246, o.F, FT);
  return s;
}

interface PO {
  A1: number; A2: number;
  F1?: string; F2?: string; t1?: string; t2?: string; p?: string;
  /** Wege zeigen: Kolben sind schon verschoben, Startlage gestrichelt */
  s1?: string; s2?: string;
}
/** Gehäuse mit zwei Bohrungen, Verbindungskanal und zwei Kolben. yt = Oberkante Gehäuse. */
function pressblock(s: S, x: [number, number], d: [number, number], top: [number, number], bx: [number, number], yt: number) {
  const yB = yt + 124, K = 18;
  R(s, bx[0], yt, bx[1] - bx[0], yB + 22 - yt, mu(s, 'A'));
  const i = x[0] < x[1] ? [0, 1] : [1, 0], a = i.map((k) => [x[k] - d[k] / 2, x[k] + d[k] / 2]);
  pf(s, `M${a[0][0]},${yt} L${a[0][0]},${yB} L${a[1][1]},${yB} L${a[1][1]},${yt} L${a[1][0]},${yt} L${a[1][0]},${yB - K} L${a[0][1]},${yB - K} L${a[0][1]},${yt} Z`, OEL);
  for (const k of [0, 1]) {
    const unten = top[k] + 100;
    R(s, x[k] - d[k] / 2 + 1, top[k], d[k] - 2, unten - top[k], mu(s, 'B'));
    for (const g of [-1, 1]) {
      const xF = x[k] + (g * d[k]) / 2;
      R(s, g < 0 ? xF - 14 : xF, yt + 12, 14, 18, '#fff', { 'stroke-width': 1.4 });
      s.append(el('circle', { cx: xF + g * 6, cy: yt + 21, r: 7, fill: C.INK }));
    }
    mittellinie(s, x[k], top[k] - 8, x[k], yB + 32);
  }
  return yB;
}
/** Hydraulische Presse im Schnitt. Durchmesser folgen √(A_1 : A_2), die Wege A_2 : A_1. */
export function presse(o: PO): S {
  const wege = !!o.s1, k = o.A2 / o.A1, yt = wege ? 160 : 190, h = yt + 190;
  const s = bild('Hydraulische Presse im Schnitt', h);
  const d2 = 190, d1 = d2 / Math.sqrt(k), x: [number, number] = wege ? [190, 395] : [170, 430];
  const S1 = 64, S2 = S1 / k, y0 = wege ? 70 : yt - 36, top: [number, number] = wege ? [y0 + S1, y0 + 34 - S2] : [y0, y0];
  const yB = pressblock(s, x, [d1, d2], top, wege ? [60, 530] : [50, 590], yt);
  if (wege) {
    const st = (xl: number, xr: number, ys: number) => line(s, xl, ys, xr, ys, { stroke: C.L, 'stroke-width': 1.6, 'stroke-dasharray': '7 5' });
    const xl = x[0] - d1 / 2 - 34, xr = x[1] + d2 / 2 + 30, ys2 = y0 + 34;
    st(xl - 8, x[0] + d1 / 2, y0); line(s, x[0] - d1 / 2, top[0], xl - 8, top[0]);
    line(s, xl, y0, xl, top[0], D2(s)); T(s, xl - 10, y0 + S1 / 2 + 7, o.s1!, { ...LT, 'text-anchor': 'end' });
    st(x[1] - d2 / 2, xr + 8, ys2); line(s, x[1] + d2 / 2, top[1], xr + 8, top[1]);
    // kurzer Weg: Pfeile von aussen
    line(s, xr, top[1] - 26, xr, top[1], { 'marker-end': ref(s, 'D') }); line(s, xr, ys2 + 24, xr, ys2, { 'marker-end': ref(s, 'D') }); line(s, xr, top[1], xr, ys2);
    T(s, xr + 8, top[1] - 12, o.s2 ?? 's_2', LT);
    vPfeil(s, x[0], 18, x[0], 60); vPfeil(s, x[1], top[1] - 6, x[1], 34);
  } else {
    const gross = k > 8, L2 = 118, L1 = gross ? 48 : Math.max(L2 / k, 14);
    kraft(s, x[0], y0 - 3 - L1, x[0], y0 - 3); T(s, x[0] + 14, y0 - 14, o.F1 ?? 'F_1', FT);
    kraft(s, x[1], y0 - 3, x[1], y0 - 3 - L2); T(s, x[1] + 14, y0 - 70, o.F2 ?? 'F_2', FT);
    if (gross) T(s, 20, 30, 'Pfeile nicht massstäblich', { fill: C.GRAU });
  }
  TM(s, x[0], yB + 52, o.t1 ?? 'A_1', LT); TM(s, x[1], yB + 52, o.t2 ?? 'A_2', LT);
  T(s, x[1] + 12, yB - 12, o.p ?? 'p_e', VT);
  return s;
}
/** Presse mit Handhebel. Hebelarme und Flächen im richtigen Verhältnis. */
export function handpresse(o: { A1: number; A2: number; l1: number; l2: number; FH: string; F2?: string }): S {
  const s = bild('Hydraulische Presse mit Handhebel', 380);
  const yt = 190, yH = 110, xP = 300, xH = 590, L2 = ((xH - xP) * o.l2) / o.l1, x: [number, number] = [xP + L2, 140];
  const d2 = 140, d1 = d2 / Math.sqrt(o.A2 / o.A1), top: [number, number] = [yt - 34, yt - 34];
  const yB = pressblock(s, x, [d1, d2], top, [40, Math.max(x[0] + d1 / 2 + 34, 420)], yt);
  // Lagerbock, Lasche, Hebel
  pf(s, `M${xP - 16},${yt} L${xP - 7},${yH} L${xP + 7},${yH} L${xP + 10},${yt} Z`, C.GESTELL);
  R(s, x[0] - 7, yH, 14, top[0] - yH, C.STAHL, { stroke: C.STAHLRAND });
  R(s, xP - 12, yH - 8, xH + 18 - xP, 16, C.STAHL, { stroke: C.STAHLRAND, rx: 8 });
  bolzen(s, xP, yH); bolzen(s, x[0], yH);
  mH(s, xP, x[0], 70, `l_2 = ${o.l2}`, yH - 10, true);
  mH(s, xP, xH, 34, `l_1 = ${o.l1}`, 70, false, yH - 10);
  kraft(s, xH, yH + 10, xH, 172); T(s, 632, 200, o.FH, { ...FT, 'text-anchor': 'end' });
  kraft(s, x[1], top[1] - 3, x[1], 36); T(s, x[1] - 12, 90, o.F2 ?? 'F_2', { ...FT, 'text-anchor': 'end' });
  TM(s, x[1], yB + 52, 'A_2', LT);
  TM(s, x[0], yB + 52, 'A_1', LT);
  T(s, x[1] + 12, yB - 6, 'p_e', VT);
  return s;
}

/** Druckübersetzer: grosser Kolben (Luft) drückt einen kleinen Kolben ins Öl. d_1 : d_2 stimmt. */
export function uebersetzer(o: { d1: number; d2: number; p1: string; p2: string; m1?: string; m2?: string }): S {
  const s = bild('Druckübersetzer im Schnitt', 320);
  const yA = 198, r1 = 80, w = 16, r2 = (r1 * o.d2) / o.d1, yo = yA - r1 - w, xi = 70, xK = 156, kB = 36, xF = 270, xG = 300, xP = 400, xO = 500, xE = 526;
  const hO = r2 + 24;
  R(s, xi, yA - r1, xK - xi, 2 * r1, LUFT, { stroke: 'none' });
  R(s, xK + kB, yA - r1, xF - xK - kB, 2 * r1, '#fff', { stroke: 'none' });
  R(s, xi - 30, yo, 30, 2 * (r1 + w), mu(s, 'B'));
  for (const g of [-1, 1]) R(s, xi, g < 0 ? yo : yA + r1, xF - xi, w, mu(s, 'A'));
  // Entlüftung unten
  s.append(el('rect', { x: 246, y: yA + r1 - 1, width: 9, height: w + 2, fill: '#fff' }));
  for (const x of [246, 255]) line(s, x, yA + r1, x, yA + r1 + w, { 'stroke-width': 2 });
  // Ölteil mit Flansch (ein Stück), Bohrung d_2
  for (const g of [-1, 1]) pf(s, `M${xF},${yA + g * r2} L${xF},${yA + g * (r1 + w)} L${xG},${yA + g * (r1 + w)} L${xG},${yA + g * hO} L${xE},${yA + g * hO} L${xE},${yA} L${xO},${yA} L${xO},${yA + g * r2} Z`, mu(s, 'B'));
  s.append(el('rect', { x: xO + 1, y: yA - 2, width: xE - xO - 2, height: 4, fill: mu(s, 'B') }));
  R(s, xP, yA - r2, xO - xP, 2 * r2, OEL);
  anschluss(s, 96, yo, yA - r1, LUFT); anschluss(s, 480, yA - hO, yA - r2, OEL);
  // Kolben (Schnitt) und kleiner Kolben (Ansicht)
  R(s, xK + kB, yA - r2 + 1, xP - xK - kB, 2 * r2 - 2, C.STAHL, { stroke: C.STAHLRAND });
  R(s, xK, yA - r1 + 1, kB, 2 * r1 - 2, mu(s, 'A'));
  for (const g of [-1, 1]) { oring(s, xK + kB / 2, yA + g * r1, -g); oring(s, (xF + xG) / 2, yA + g * r2, g); }
  mittellinie(s, xi - 42, yA, xE + 12, yA);
  if (o.m1) mV(s, 142, yA - r1, yA + r1, o.m1, LUFT);
  if (o.m2) { line(s, 350, yA - r2 + 1, 350, yA + r2 - 1, D2(s)); line(s, 350, yA + r2, 350, yA + hO + 32); T(s, 357, yA + hO + 30, o.m2, LT); }
  vPfeil(s, 96, 24, 96, yo - 28); T(s, 110, 44, o.p1, VT);
  vPfeil(s, 480, yA - hO - 28, 480, yA - hO - 78); T(s, 470, yA - hO - 52, o.p2, { ...VT, 'text-anchor': 'end' });
  return s;
}

/** Rohr im Schnitt, mit oder ohne Querschnittsänderung. Durchmesser und Geschwindigkeitspfeile im richtigen Verhältnis. */
export function rohr(o: { d1: number; d2?: number; m1?: string; m2?: string; v1?: string; v2?: string; Q?: string; pfeile?: boolean }): S {
  const s = bild(o.d2 ? 'Rohrleitung mit Querschnittsänderung im Schnitt' : 'Rohrleitung im Schnitt', 250);
  const yA = 146, r1 = o.d2 ? 72 : 56, r2 = o.d2 ? (r1 * o.d2) / o.d1 : r1, w = 14, a = 300, b = o.d2 ? 350 : 300;
  const K = (g: number, t: number) => `${30},${yA + g * (r1 + t)} L${a},${yA + g * (r1 + t)} L${b},${yA + g * (r2 + t)} L${610},${yA + g * (r2 + t)}`;
  pf(s, `M${K(-1, 0)} L610,${yA + r2} L${b},${yA + r2} L${a},${yA + r1} L30,${yA + r1} Z`, OEL, { stroke: 'none' });
  for (const g of [-1, 1]) {
    pf(s, `M${K(g, 0)} L610,${yA + g * (r2 + w)} L${b},${yA + g * (r2 + w)} L${a},${yA + g * (r1 + w)} L30,${yA + g * (r1 + w)} Z`, mu(s, 'A'), { stroke: 'none' });
    pf(s, `M${K(g, 0)}`, 'none'); pf(s, `M${K(g, w)}`, 'none');
  }
  if (o.d2) for (const [x, r] of [[a, r1], [b, r2]] as const) line(s, x, yA - r, x, yA + r, { stroke: C.INK, 'stroke-width': 1 });
  mittellinie(s, 16, yA, 624, yA);
  if (o.m1) mV(s, 78, yA - r1, yA + r1, o.m1, OEL);
  if (o.d2 && o.m2) mV(s, 590, yA - r2, yA + r2, o.m2, OEL);
  if (o.pfeile !== false) {
    const k = o.d2 ? (o.d2 / o.d1) ** 2 : 1;
    vPfeil(s, 110, yA, 110 + 170 * k, yA, 4); if (o.v1) T(s, 110, yA - 13, o.v1, VT);
    if (o.d2) { vPfeil(s, 380, yA, 550, yA, 4); if (o.v2) T(s, 380, yA - 11, o.v2, VT); }
  } else {
    if (o.v1) T(s, 150, yA - 13, o.v1, VT);
    if (o.v2) T(s, 440, yA - 11, o.v2, VT);
  }
  if (o.Q) T(s, 30, 42, o.Q, VT);
  return s;
}

/** Elektromotor treibt Hydropumpe (Schaltzeichen), Öl fliesst aus dem Behälter in die Druckleitung. */
export function aggregat(o: { mot?: string; P1?: string; nP?: string; Q?: string; p?: string; P2?: string }): S {
  const s = bild('Elektromotor, Hydropumpe, Ölbehälter und Druckleitung als Schaltplan', 300);
  const y = 170, xM = 110, xP = 310, r = 42;
  for (const d of [-4, 4]) line(s, xM + r, y + d, xP - r, y + d, { 'stroke-width': 2 });
  // Drehsinn an der Welle
  s.append(el('path', { d: `M${xM + r + 34},${y + 20} a12,24 0 0 1 0,-40`, fill: 'none', stroke: C.V, 'stroke-width': 2.5, 'marker-end': ref(s, 'V') }));
  for (const x of [xM, xP]) s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  TM(s, xM, y + 8, 'M', { 'font-weight': 600 });
  pf(s, `M${xP},${y - r + 1} l-14,22 l28,0 Z`, C.INK);
  // Leitungen
  line(s, xP, y + r, xP, 268, { 'stroke-width': 2 });
  pf(s, `M${xP - 30},252 L${xP - 30},274 L${xP + 30},274 L${xP + 30},252`, 'none');
  pf(s, `M${xP},${y - r} L${xP},66 L570,66`, 'none');
  vPfeil(s, 560, 66, 622, 66);
  line(s, 470, 66, 470, 92, { 'stroke-width': 2 });
  uhr(s, 470, 120, 28, 0.6, 1, false);
  T(s, xP + 14, 50, o.Q ?? 'Q', VT);
  T(s, 508, 128, o.p ?? 'p_e', VT);
  if (o.mot) TM(s, xM, y + r + 28, o.mot);
  if (o.P1) TM(s, (xM + xP) / 2 + 4, y - 32, o.P1, VT);
  if (o.nP) T(s, xP + r + 12, y + 8, o.nP);
  if (o.P2) T(s, xP - 12, 94, o.P2, { ...VT, 'text-anchor': 'end' });
  T(s, xP + 42, 272, 'Ölbehälter', { fill: C.GRAU });
  return s;
}

// feste Punkte für die Gasteilchen (Anteil von Breite und Höhe)
const TEILCHEN = [[8, 12], [30, 22], [55, 9], [80, 18], [18, 40], [44, 35], [70, 42], [92, 33], [9, 63], [34, 58], [60, 66], [85, 60], [22, 84], [48, 88], [73, 82], [93, 90]] as const;
/** Gleiche Gasmenge vor und nach dem Verdichten. Höhen im Verhältnis V_1 : V_2. */
export function verdichten(o: { V1: number; V2: number; a: [string, string]; b: [string, string] }): S {
  const s = bild('Gas im Zylinder vor und nach dem Verdichten', 340);
  const b = 130, yB = 244, H = 150;
  ([[170, 1, o.a, '1'], [470, o.V2 / o.V1, o.b, '2']] as const).forEach(([cx, q, t, n]) => {
    const x1 = cx - b / 2, h = H * q, yK = yB - h;
    R(s, x1, yK, b, h, q < 1 ? '#8fbfea' : LUFT, { stroke: 'none' });
    pf(s, `M${x1 - 14},66 L${x1},66 L${x1},${yB} L${x1 + b},${yB} L${x1 + b},66 L${x1 + b + 14},66 L${x1 + b + 14},${yB + 14} L${x1 - 14},${yB + 14} Z`, mu(s, 'A'));
    R(s, x1 + 1, yK - 28, b - 2, 28, mu(s, 'B'));
    R(s, cx - 9, 44, 18, yK - 72, C.STAHL, { stroke: C.STAHLRAND });
    for (const [px, py] of TEILCHEN) s.append(el('circle', { cx: x1 + 6 + (px / 100) * (b - 12), cy: yK + 5 + (py / 100) * (h - 10), r: 3.4, fill: C.L }));
    TM(s, cx, 28, `Zustand ${n}`, { 'font-weight': 600 });
    TM(s, cx, 288, t[0], LT); TM(s, cx, 318, t[1], VT);
  });
  vPfeil(s, 285, 170, 355, 170, 4);
  return s;
}

/** Gasflasche kalt und warm. Die Zeiger stehen im Verhältnis der Drücke (Skala bis 300 bar). */
export function flaschen(o: { p1: number; p2: number; a: [string, string]; b: [string, string] }): S {
  const s = bild('Gasflasche im Schatten und in der Sonne', 340);
  ([[190, o.p1, o.a, false], [510, o.p2, o.b, true]] as const).forEach(([cx, p, t, warm]) => {
    pf(s, `M${cx - 42},262 L${cx - 42},130 Q${cx - 42},96 ${cx - 13},90 L${cx - 13},74 L${cx + 13},74 L${cx + 13},90 Q${cx + 42},96 ${cx + 42},130 L${cx + 42},262 Q${cx + 42},270 ${cx + 34},270 L${cx - 34},270 Q${cx - 42},270 ${cx - 42},262 Z`, warm ? '#f3c6a8' : '#bcd3ee');
    R(s, cx - 10, 52, 20, 22, C.GESTELL); R(s, cx + 10, 57, 30, 10, C.GESTELL);
    uhr(s, cx + 72, 56, 34, p, 300, false);
    TM(s, cx, 298, t[0]); TM(s, cx, 326, t[1], VT);
    if (warm) {
      const x = 372, y = 70;
      for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; line(s, x + 32 * Math.cos(a), y + 32 * Math.sin(a), x + 46 * Math.cos(a), y + 46 * Math.sin(a), { stroke: '#d99a00', 'stroke-width': 3 }); }
      s.append(el('circle', { cx: x, cy: y, r: 24, fill: '#ffd34d', stroke: '#d99a00', 'stroke-width': 2 }));
    }
  });
  return s;
}

// ---------- Niveau-Check N9 (21.12.2026): Bremsanlage als Kette, Gasgesetz ----------
// Referenz: K0523 (Flüssigkeitsbremsanlage), K0522 (Kupplung mit Druckwandler). Eigenes Motiv:
// hängender Pedalhebel (zweiseitig) und Scheibenbremse statt Trommelbremse.

/** Bremsleitung: dunkler Rand, Öl innen */
function leitung(s: S, d: string) {
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 13, 'stroke-linejoin': 'round' }));
  s.append(el('path', { d, fill: 'none', stroke: OEL, 'stroke-width': 8, 'stroke-linejoin': 'round' }));
}

export interface BremseO {
  /** Hebelarme in mm (Pedal l_1, Druckstange l_2), Durchmesser Hauptzylinder dK und Radzylinder dB in mm */
  l1: number; l2: number; dK: number; dB?: number;
  /** Texte: Masse, Kräfte, Druck. Fehlt ein Text, fehlt das Element. */
  ml1?: string; ml2?: string; mdK?: string; mdB?: string;
  F?: string; FK?: string; FB?: string; p?: string;
  /** false: ohne Radbremse (Leitung führt weg) */
  rad?: boolean;
}
/** Bremsanlage: Pedalhebel, Hauptzylinder, Leitung, Bremssattel mit Kolben. Hebelarme und Durchmesser im richtigen Verhältnis. */
export function bremse(o: BremseO): S {
  const rad = o.rad !== false, s = bild(rad ? 'Bremsanlage: Pedal, Hauptzylinder, Leitung und Bremssattel' : 'Bremspedal und Hauptzylinder', 372);
  const xL = 400, yP = 170, L1 = 160, L2 = Math.max(24, (L1 * o.l2) / o.l1), yJ = yP - L2, yF = yP + L1;
  // Hauptzylinder: Gehäuse, Bohrung, Kolben, Öl
  const rK = 0.6 * o.dK, xH = 470, xE = 600, xK = 505;
  R(s, xH, yJ - rK - 12, xE - xH, 2 * rK + 24, mu(s, 'A'));
  R(s, xH, yJ - rK, xE - 12 - xH, 2 * rK, '#fff', { stroke: 'none' });
  R(s, xK + 30, yJ - rK, xE - 12 - xK - 30, 2 * rK, OEL, { stroke: 'none' });
  line(s, xH, yJ - rK, xE - 12, yJ - rK, { 'stroke-width': 2 }); line(s, xH, yJ + rK, xE - 12, yJ + rK, { 'stroke-width': 2 }); line(s, xE - 12, yJ - rK, xE - 12, yJ + rK, { 'stroke-width': 2 });
  R(s, xK, yJ - rK + 1, 30, 2 * rK - 2, mu(s, 'B'));
  R(s, xL, yJ - 5, xK - xL, 10, C.STAHL, { stroke: C.STAHLRAND });
  // Anschluss oben und Leitung
  const xA = 582, yo = yJ - rK - 12;
  s.append(el('rect', { x: xA - 4, y: yo - 1, width: 8, height: 14, fill: OEL }));
  line(s, xA - 4, yo, xA - 4, yJ - rK); line(s, xA + 4, yo, xA + 4, yJ - rK);
  const xR = 100, yC = 262, rB = 0.6 * (o.dB ?? 35);
  if (rad) leitung(s, `M${xA},${yo} V40 H${xR} V${yC - rB - 16}`);
  else { leitung(s, `M${xA},${yo} V40 H190`); vPfeil(s, 186, 40, 130, 40, 3); T(s, 30, 70, 'zu den Radbremsen', { fill: C.GRAU }); }
  // Pedalhebel, Lagerbock an der Stirnwand
  pf(s, `M${xL + 8},${yP - 7} L600,190 L600,236 L${xL + 6},${yP + 8} Z`, C.GESTELL);
  R(s, 600, 170, 18, 96, mu(s, 'A'));
  line(s, xL, yJ, xL, yF, { stroke: C.STAHLRAND, 'stroke-width': 11, 'stroke-linecap': 'round' });
  line(s, xL, yJ, xL, yF, { stroke: C.STAHL, 'stroke-width': 7, 'stroke-linecap': 'round' });
  R(s, xL + 6, yF - 24, 12, 48, '#59606a', { rx: 3 });
  bolzen(s, xL, yP); bolzen(s, xL, yJ);
  // Masse links vom Hebel
  if (o.ml2 || o.ml1) {
    line(s, xL - 10, yJ, 322, yJ); line(s, xL - 10, yP, 322, yP); line(s, xL - 26, yF, 322, yF);
    if (o.ml2) { line(s, 360, yJ, 360, yP, D2(s)); TM(s, 352, yJ - 9, o.ml2, LT); }
    if (o.ml1) mV(s, 330, yP, yF, o.ml1);
  }
  // Kräfte
  if (o.F) { kraft(s, 494, yF, xL + 22, yF); T(s, 500, yF + 7, o.F, FT); }
  if (o.FK) { kraft(s, 418, yJ - 16, 466, yJ - 16); TM(s, 440, yJ - 26, o.FK, FT); }
  if (o.mdK) { line(s, 558, yJ - rK + 1, 558, yJ + rK - 1, D2(s)); line(s, 558, yJ - rK, 558, yo - 22); T(s, 552, yo - 26, o.mdK, { ...LT, 'text-anchor': 'end' }); }
  if (o.p) T(s, 300, 28, o.p, VT);
  if (rad) {
    // Bremsscheibe und Sattel (Schnitt)
    const yo2 = yC - rB - 16, yu = yC + rB + 16;
    R(s, 190, 175, 16, 185, C.STAHL, { stroke: C.STAHLRAND });
    R(s, 60, yo2, 115, yu - yo2, mu(s, 'A'));
    R(s, 175, yo2, 65, 16, mu(s, 'A')); R(s, 224, yo2 + 16, 16, yu - yo2 - 16, mu(s, 'A'));
    R(s, 88, yC - rB, 87, 2 * rB, OEL, { stroke: 'none' });
    line(s, 88, yC - rB, 175, yC - rB, { 'stroke-width': 2 }); line(s, 88, yC + rB, 175, yC + rB, { 'stroke-width': 2 }); line(s, 88, yC - rB, 88, yC + rB, { 'stroke-width': 2 });
    R(s, 128, yC - rB + 1, 32, 2 * rB - 2, mu(s, 'B'));
    R(s, 160, yC - rB + 3, 29, 2 * rB - 6, '#59606a'); R(s, 207, yC - rB + 3, 16, 2 * rB - 6, '#59606a');
    s.append(el('rect', { x: xR - 4, y: yo2 - 1, width: 8, height: 18, fill: OEL }));
    line(s, xR - 4, yo2, xR - 4, yC - rB); line(s, xR + 4, yo2, xR + 4, yC - rB);
    if (o.mdB) { line(s, 116, yC - rB + 1, 116, yC + rB - 1, D2(s)); line(s, 116, yC - rB, 116, yo2 - 22); T(s, 122, yo2 - 12, o.mdB, LT); }
    if (o.FB) { kraft(s, 122, yu + 24, 182, yu + 24); T(s, 114, yu + 31, o.FB, { ...FT, 'text-anchor': 'end' }); }
    T(s, 214, 356, 'Bremsscheibe', { fill: C.GRAU, 'font-size': 17 });
  }
  return s;
}

/** Schwimmerventil im offenen Behälter (S6, 22.12.2026). Referenz: K0533. Eigenes Motiv: einseitiger Hebel, Zufluss von oben.
 *  Hebelarme im richtigen Verhältnis, die Höhen sind schematisch. */
export function schwimmerventil(o: { l1: number; lS: number; l2: number; m1: string; mS: string; m2: string; h: string; p?: string; F1?: string; FG?: string; FA?: string }): S {
  const s = bild('Schwimmerventil: Hebel mit Drehpunkt links, Ventil und Schwimmer im Wasserbehälter', 470);
  const xi = 60, xa = 600, w = 14, yo = 150, yB = 440, yw = 304, yH = 222, xD = 130, k = 370 / o.l2;
  const x1 = xD + k * o.l1, xS = xD + k * o.lS, x2 = xD + k * o.l2, yF0 = 266, yF1 = 376, rF = 44;
  // Behälter im Schnitt
  R(s, xi, yw, xa - xi, yB - yw, WASSER, { stroke: 'none' });
  pf(s, `M${xi - w},${yo} L${xi},${yo} L${xi},${yB} L${xa},${yB} L${xa},${yo} L${xa + w},${yo} L${xa + w},${yB + w} L${xi - w},${yB + w} Z`, mu(s, 'A'));
  line(s, xi, yw, xa, yw, { stroke: C.L, 'stroke-width': 2 });
  pf(s, `M400,${yw - 2} l-9,-15 l18,0 Z`, '#fff', { stroke: C.L, 'stroke-width': 1.6 });
  // Zuflussrohr mit Bruchlinie oben, unten der Ventilsitz
  const yR = 112, yV = yH - 19, a = 21, i = 13;
  R(s, x1 - i, yR, 2 * i, yV - yR, WASSER, { stroke: 'none' });
  for (const g of [-1, 1]) R(s, g < 0 ? x1 - a : x1 + i, yR, a - i, yV - yR, mu(s, 'B'));
  s.append(el('path', { d: `M${x1 - a - 4},${yR} q${a / 2 + 2},-9 ${a + 4},0 q${a / 2 + 2},9 ${a + 4},0 L${x1 + a + 4},${yR - 12} L${x1 - a - 4},${yR - 12} Z`, fill: '#fff' }));
  s.append(el('path', { d: `M${x1 - a - 4},${yR} q${a / 2 + 2},-9 ${a + 4},0 q${a / 2 + 2},9 ${a + 4},0`, fill: 'none', stroke: C.INK, 'stroke-width': 1 }));
  // Schwimmer mit Stange, Hebel, Dichtplatte, Lagerbock an der Wand
  R(s, x2 - 5, yH, 10, yF0 - yH, C.STAHL, { stroke: C.STAHLRAND });
  R(s, x2 - rF, yF0, 2 * rF, yF1 - yF0, '#f3c6a8', { rx: 5 });
  pf(s, `M${xi},${yH - 22} L${xi + 14},${yH - 22} L${xD + 10},${yH - 9} L${xD + 10},${yH + 9} L${xi + 14},${yH + 22} L${xi},${yH + 22} Z`, C.GESTELL);
  R(s, xD - 12, yH - 7, x2 - xD + 24, 14, C.STAHL, { stroke: C.STAHLRAND, rx: 6 });
  R(s, x1 - a - 5, yV, 2 * a + 10, 12, '#39424d');
  bolzen(s, xD, yH);
  // Masse vom Drehpunkt aus
  mH(s, xD, x1, 92, o.m1, yH - 12, false, yR - 10);
  mH(s, xD, xS, 60, o.mS, yH - 12, false, yH - 9);
  mH(s, xD, x2, 28, o.m2, yH - 12, false, yH - 9);
  line(s, x2 + rF, yF1, 590, yF1);
  mV(s, 583, yw, yF1, o.h, WASSER);
  // Kräfte und Druck
  if (o.p) T(s, x1 - a - 8, 142, o.p, { ...VT, 'text-anchor': 'end' });
  if (o.F1) { kraft(s, x1, 128, x1, yV - 2); T(s, x1 - a - 10, 186, o.F1, { ...FT, 'text-anchor': 'end' }); }
  s.append(el('circle', { cx: xS, cy: yH, r: 5, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  T(s, xS + 9, yH - 14, 'S', { 'font-weight': 600 });
  if (o.FG) { kraft(s, xS, yH + 8, xS, yH + 64); T(s, xS + 12, yH + 50, o.FG, FT); }
  if (o.FA) { kraft(s, x2, yB - 8, x2, yF1 + 3); T(s, x2 - 14, yF1 + 40, o.FA, { ...FT, 'text-anchor': 'end' }); }
  T(s, xD - 6, yH + 38, 'D', { 'font-weight': 600 });
  return s;
}

/** Gasblase steigt im See auf. Die Kugeln stehen im Verhältnis der Volumen (Radius ~ ∛V). */
export function blase(o: { V1: number; V2: number; h: string; a: [string, string]; b: [string, string]; pamb?: string }): S {
  const s = bild('Gasblase steigt im See vom Grund an die Oberfläche', 340);
  const x1 = 40, x2 = 470, yw = 70, yB = 300;
  R(s, x1, yw, x2 - x1, yB - yw, WASSER, { stroke: 'none' });
  R(s, x1, yB, x2 - x1, 22, '#cdb89a', { stroke: 'none' });
  line(s, x1, yB, x2, yB, { 'stroke-width': 2 });
  line(s, x1, yw, x2, yw, { stroke: C.L, 'stroke-width': 2 });
  pf(s, `M420,${yw - 2} l-9,-15 l18,0 Z`, '#fff', { stroke: C.L, 'stroke-width': 1.6 });
  const k = 9 / Math.cbrt(o.V1), r1 = 9, r2 = Math.min(30, k * Math.cbrt(o.V2)), xb = 330;
  const y1 = yB - 14 - r1, y2 = yw + 10 + r2;
  for (let i = 1; i <= 3; i++) { const q = i / 4, r = r1 + (r2 - r1) * q * 0.8; s.append(el('circle', { cx: xb, cy: y1 + (y2 - y1) * q, r, fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-dasharray': '4 4' })); }
  for (const [y, r] of [[y1, r1], [y2, r2]] as const) {
    s.append(el('circle', { cx: xb, cy: y, r, fill: '#ffffff', stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('circle', { cx: xb - r * 0.35, cy: y - r * 0.35, r: r * 0.22, fill: LUFT }));
  }
  vPfeil(s, xb + 46, y1 - 10, xb + 46, y2 + 20, 3);
  T(s, xb - 22, y1 - 22, o.a[0], { ...LT, 'text-anchor': 'end' }); T(s, xb - 22, y1 + 6, o.a[1], { 'text-anchor': 'end' });
  T(s, xb - r2 - 16, y2 + 2, o.b[0], { ...LT, 'text-anchor': 'end' }); T(s, xb - r2 - 16, y2 + 30, o.b[1], { 'text-anchor': 'end' });
  line(s, x2, yw, 540, yw); line(s, xb + r1 + 4, y1, 540, y1);
  mV(s, 530, yw, y1, o.h, '#fff');
  T(s, x1, 40, o.pamb ?? 'p_amb = 1 bar', VT);
  return s;
}

/** Zwei Zustände eines Gases als Tabelle (Kopf links). Zellen mit «?» sind hervorgehoben. */
export function gastabelle(zeilen: [string, string, string][], titel = 'Gas in zwei Zuständen'): S {
  const RH = 46, kw = 230, w = 170, x0 = (640 - kw - 2 * w) / 2, s = bild(titel, 24 + (zeilen.length + 1) * RH);
  const zelle = (x: number, y: number, b: number, t: string, grau: boolean) => {
    const fr = t.includes('?');
    R(s, x, y, b, RH, grau ? '#eef1f5' : fr ? '#fdeef4' : '#fff', { stroke: C.GRAU, 'stroke-width': 1 });
    TM(s, x + b / 2, y + 30, t, fr ? FT : grau ? { 'font-weight': 600 } : {});
  };
  [['Grösse', 'Zustand 1', 'Zustand 2'] as [string, string, string], ...zeilen].forEach((z, r) => {
    const y = 12 + r * RH;
    z.forEach((t, c) => zelle(c === 0 ? x0 : x0 + kw + (c - 1) * w, y, c === 0 ? kw : w, t, r === 0 || c === 0));
  });
  return s;
}

// Bausteine für bilder-wasser.ts
export { bild, mu, mV, mH, pf, vPfeil, R, T, TM, VT, LT, FT, WASSER, OEL, LUFT, LUFT0 };
