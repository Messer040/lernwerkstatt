// Bilder für «Schweissgruppe: Rohrbogen und Hebel». Referenz: K1121 (NA 2022 S. 544), K1100 (S. 563).
// Eigene Motive: 90°-Rohrkrümmer mit zwei Flanschen, Muffe und Fuss; Haltewinkel mit Rippe. Nichts 1:1.
// Darstellung wie im Normen-Auszug: Nähte im Schnitt schwarz, Rippen längs nicht schraffiert, Positionslinie mit Punkt in der Fläche.
import { C, LB, blatt, el, gross, line, massH, massV, ref, txt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator } from '../../../core/draw/gps';
import { z } from '../../../core/gps';
import { mitte, schraffur, verdeckt } from '../zeichnungen-lesen/bilder';
import { naht, symbol, type NahtOpt, type Sym } from '../schweissen/bilder';

type S = SVGSVGElement;
type P2 = [number, number];
const K = LB.breit;
const st = (fill: string) => ({ fill, stroke: C.INK, 'stroke-width': K, 'stroke-linejoin': 'round' });
const poly = (s: S, pts: number[][], fill = '#fff') => s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), ...st(fill) }));
const pfad = (s: S, d: string, fill = '#fff') => s.append(el('path', { d, ...st(fill) }));
/** Nahtquerschnitt: schwarz gefüllt (NA S. 178). leer = falsch gezeichnet, nur Umriss. */
const gut = (s: S, pts: number[][], leer = false) => s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill: leer ? '#fff' : C.INK, stroke: C.INK, 'stroke-width': 1.2 }));
const kante = (s: S, x1: number, y1: number, x2: number, y2: number) => line(s, x1, y1, x2, y2, { 'stroke-width': K });
/** Positionsnummer: grosse Zahl, Hinweislinie endet mit Punkt in der Fläche. */
function pos(s: S, x: number, y: number, t: string, zu: P2, dx = 0) {
  const oben = zu[1] > y;
  line(s, x + dx, oben ? y + 6 : y - 20, zu[0], zu[1]);
  s.append(el('circle', { cx: zu[0], cy: zu[1], r: 3.2, fill: C.INK }));
  txt(s, x, y, t, { 'font-size': 24, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
}
/** Bruchlinie (Freihand, schmal) waagrecht. */
const bruch = (s: S, x1: number, x2: number, y: number) => {
  const q = (x2 - x1) / 4;
  s.append(el('path', { d: `M${x1},${y} q${q / 2},6 ${q},0 t${q},0 t${q},0 t${q},0`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
};
/** Zweite Pfeillinie an derselben Schweissangabe, gleich dick wie in naht(). */
function pfeilarm(s: S, x1: number, y1: number, x2: number, y2: number) {
  const a = Math.atan2(y2 - y1, x2 - x1), c = Math.cos(a), n = Math.sin(a), bx = x2 - 15 * c, by = y2 - 15 * n;
  line(s, x1, y1, x2, y2, { 'stroke-width': 1.7 });
  s.append(el('polygon', { points: `${x2},${y2} ${bx - 5 * n},${by + 5 * c} ${bx + 5 * n},${by - 5 * c}`, fill: C.INK }));
}
const N = (s: S, o: NahtOpt) => naht(s, { fs: 19, u: 2.7, L: 130, ...o });

// ---------- Rohrkrümmer: ganze Gruppe im Schnitt ----------
export type TeilId = 'rohr' | 'flansch' | 'rippe' | 'muffe' | 'stuetze' | 'fuss';
export interface Gruppe {
  R: number;
  /** Rippen am unteren (rechten) Flansch: 2 oder 4. Oben sind es immer 3, links sitzt die Muffe. */
  n2?: 2 | 4;
  /** Positionsnummern je Teil */
  nr?: Record<TeilId, number>;
  masse?: { senkrecht?: string; waagrecht?: string; muffe?: string; gerade?: string; r?: string; e?: string };
  bezugA?: boolean;
  /** dieses Teil orange füllen */
  hell?: TeilId;
}
/** Feste Masse des Krümmers in mm: Rohr ⌀100×5, Flansch ⌀220×20, Rohrende 8 mm hinter der Dichtfläche, gerades Stück 80 mm. */
export const KR = { D: 100, s: 5, Da: 220, t: 20, e: 8, l: 80, rippe: 50, muffe: 50, dm: 40, fuss: 70 } as const;

export function kruemmer(o: Gruppe): S {
  const m = o.masse, s = blatt(m ? 500 : 470, 'Rohrkrümmer mit Flanschen, Schweissbaugruppe im Schnitt');
  const k = 1.08, ax = m ? 200 : 175, yt = m ? 62 : 48;
  const X = (x: number) => ax + x * k, Y = (y: number) => yt + y * k;
  const { D, s: sw, Da, t, e, l, rippe: b } = KR, R = o.R, r = D / 2, E = e + l + R, yc = e + l;
  const h1 = schraffur(s, 'g1', 45, 6), h2 = schraffur(s, 'g2', -45, 6), F = (id: TeilId, f: string) => (o.hell === id ? '#f6c27a' : f);
  // Rohr: äussere und innere Wand
  const wand = (ra: number, ri: number) => {
    const a = R + ra, i = R + ri;
    return `M${X(-ra)},${Y(e)} L${X(-ra)},${Y(yc)} A${a * k},${a * k} 0 0 0 ${X(R)},${Y(yc + a)} L${X(E - e)},${Y(yc + a)} L${X(E - e)},${Y(yc + i)} L${X(R)},${Y(yc + i)} A${i * k},${i * k} 0 0 1 ${X(-ri)},${Y(yc)} L${X(-ri)},${Y(e)} Z`;
  };
  pfad(s, wand(r, r - sw), F('rohr', h2));
  pfad(s, wand(-r + sw, -r), F('rohr', h2));
  // Zeichnet ein Teil im Flansch-System (q = quer zur Achse, h = ab Dichtfläche), einmal oben, einmal rechts
  const oben = (q: number, h: number): P2 => [X(q), Y(h)];
  const rechts = (q: number, h: number): P2 => [X(E - h), Y(yc + R + q)];
  for (const [g, seiten, hinten] of [[oben, [1], true], [rechts, [-1, 1], (o.n2 ?? 4) === 4]] as const) {
    const lin = (a: P2, c: P2) => kante(s, a[0], a[1], c[0], c[1]);
    for (const sg of [-1, 1]) {
      const q = (x: number) => sg * x;
      poly(s, [g(q(r + 0.5), 0), g(q(Da / 2), 0), g(q(Da / 2), t), g(q(r + 0.5), t)], F('flansch', h1));
      const a = g(q(80), 0), c = g(q(98), t);
      s.append(el('rect', { x: Math.min(a[0], c[0]), y: Math.min(a[1], c[1]), width: Math.abs(c[0] - a[0]), height: Math.abs(c[1] - a[1]), ...st('#fff') }));
      const m1 = g(q(89), -6), m2 = g(q(89), t + 6);
      mitte(s, m1[0], m1[1], m2[0], m2[1]);
      gut(s, [g(q(r + 0.5), e), g(q(r + 0.5), e - 6), g(q(r - 5), e)]);
      gut(s, [g(q(r), t), g(q(r + 8), t), g(q(r), t - 8)]);
    }
    for (const sg of seiten) {
      const q = (x: number) => sg * x;
      poly(s, [g(q(r + 10), t), g(q(r + b), t), g(q(r + b), t + 10), g(q(r + 10), t + b), g(q(r), t + b), g(q(r), t + 10)], F('rippe', '#fff'));
      gut(s, [g(q(r + b), t), g(q(r + b + 7), t), g(q(r + b), t + 7)]);
      gut(s, [g(q(r), t + b), g(q(r + 7), t + b), g(q(r), t + b + 7)]);
    }
    // Dichtfläche und Rohrende über die offene Bohrung
    lin(g(-r - 0.5, 0), g(r + 0.5, 0)); lin(g(-r + sw, e), g(r - sw, e));
    // hintere Rippe verdeckt
    if (hinten) {
      const p = [g(-5, t), g(5, t), g(5, t + b), g(-5, t + b)];
      p.forEach((a, i) => { const c = p[(i + 1) % 4]; verdeckt(s, a[0], a[1], c[0], c[1]); });
    }
  }
  // Muffe links, mit Innengewinde
  const my = KR.muffe, rm = KR.dm / 2, xa = -r - 32;
  poly(s, [[X(xa), Y(my - rm)], [X(-r + sw), Y(my - rm)], [X(-r + sw), Y(my + rm)], [X(xa), Y(my + rm)]], F('muffe', h1));
  s.append(el('rect', { x: X(xa), y: Y(my - 9.3), width: (32 + sw) * k, height: 18.6 * k, ...st('#fff') }));
  for (const q of [-10.8, 10.8]) line(s, X(xa), Y(my + q), X(-r + sw), Y(my + q));
  for (const q of [-1, 1]) gut(s, [[X(-r), Y(my + q * rm)], [X(-r), Y(my + q * (rm + 6))], [X(-r + sw), Y(my + q * rm)]]);
  mitte(s, X(xa) - 12, Y(my), X(-r + sw) + 10, Y(my));
  // Stütze und Fussplatte (quer geschnitten: schraffiert)
  // Die Stütze sitzt 8 mm vor dem Bogenende. So bleibt Platz bis zur Naht der unteren Rippe.
  const xs = R - 8, yu = yc + R + r, yf = yu + KR.fuss;
  poly(s, [[X(xs - 5), Y(yu)], [X(xs + 5), Y(yu)], [X(xs + 5), Y(yf - 10)], [X(xs - 5), Y(yf - 10)]], F('stuetze', h1));
  poly(s, [[X(xs - 45), Y(yf - 10)], [X(xs + 45), Y(yf - 10)], [X(xs + 45), Y(yf)], [X(xs - 45), Y(yf)]], F('fuss', h2));
  for (const q of [-1, 1]) {
    gut(s, [[X(xs + q * 5), Y(yu)], [X(xs + q * 12), Y(yu)], [X(xs + q * 5), Y(yu + 7)]]);
    gut(s, [[X(xs + q * 5), Y(yf - 10)], [X(xs + q * 12), Y(yf - 10)], [X(xs + q * 5), Y(yf - 17)]]);
  }
  // Achse
  mitte(s, ax, yt - 14, ax, Y(yc));
  s.append(el('path', { d: `M${ax},${Y(yc)} A${R * k},${R * k} 0 0 0 ${X(R)},${Y(yc + R)}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, 'stroke-dasharray': '24 3 2 3' }));
  mitte(s, X(R), Y(yc + R), X(E) + 14, Y(yc + R));
  if (o.nr) {
    const n = o.nr;
    pos(s, X(-75), Y(yc + 90), String(n.rohr), [X(-r + sw / 2) + 5, Y(yc + 40)]);
    pos(s, X(150), Y(-14) + 4, String(n.flansch), [X(104), Y(12)]);
    pos(s, X(165), Y(62), `${n.rippe} (3×)`, [X(r + 22), Y(t + 20)], -30);
    pos(s, X(E - 60), Y(yc + R - 135), `${n.rippe} (${o.n2 ?? 4}×)`, [X(E - t - 20), Y(yc + R - r - 22)]);
    pos(s, X(-105), Y(my + 72), String(n.muffe), [X(-r - 22), Y(my + 15)]);
    pos(s, X(xs - 75), Y(yf - 28), String(n.stuetze), [X(xs), Y(yu + 28)], 8);
    pos(s, X(R + 88), Y(yf + 14), String(n.fuss), [X(xs + 32), Y(yf - 5)], -14);
  }
  if (m) {
    if (m.senkrecht) { // unten schliesst die Hilfslinie an die Mittellinie an, oben am Flansch
      massV(s, Y(0), Y(yc + R), X(E) + 84, m.senkrecht, X(E) + 14);
      line(s, X(110), Y(0), X(E) + 14, Y(0));
    }
    if (m.waagrecht) massH(s, X(0), X(E), Y(yf) + 34, m.waagrecht, Y(yc), Y(yc + R + 110));
    if (m.muffe) massV(s, Y(0), Y(my), X(-110) - 32, m.muffe, X(xa));
    if (m.gerade) massV(s, Y(e), Y(yc), X(150), m.gerade, X(r));
    if (m.e) {
      const xe = X(150) + 34;
      line(s, xe, Y(0) - 26, xe, Y(0), { 'marker-end': ref(s, 'D') }); line(s, xe, Y(e) + 26, xe, Y(e), { 'marker-end': ref(s, 'D') });
      line(s, X(150), Y(e), xe + 6, Y(e));
      txt(s, xe + 6, Y(0) - 12, m.e, { fill: C.L });
    }
    if (m.r) {
      const w = Math.PI * 0.8, cx = X(R), cy = Y(yc);
      line(s, cx, cy, cx + R * k * Math.cos(w), cy + R * k * Math.sin(w), { 'marker-end': ref(s, 'D') });
      mitte(s, cx - 10, cy, cx + 10, cy); mitte(s, cx, cy - 10, cx, cy + 10);
      txt(s, cx + 0.42 * R * k * Math.cos(w) + 6, cy + 0.42 * R * k * Math.sin(w) + 20, m.r, { fill: C.L });
    }
  }
  if (o.bezugA) bezug(s, X(-85), Y(0), 'A', 'up', 8);
  return gross(s, 18);
}

// ---------- Oberer Flansch gross im Schnitt ----------
export interface FlanschOpt {
  D: number;
  rippen?: boolean;
  /** Nähte Rohr–Flansch gezeichnet (Standard ja) */
  naehte?: boolean;
  /** Text der Angabe innen (Kehlnaht) und aussen (HV) */
  innen?: { mass: string; l: string };
  aussen?: { l: string };
  /** eingebaute Fehler */
  falsch?: { schraffur?: boolean; leer?: boolean; tausch?: boolean };
  /** Kanten über die Bohrung zeichnen */
  kanten?: boolean;
  nummern?: boolean;
  dBohrung?: string;
  fs?: number;
}
const FY = 150, FK = 2;
/** Lage der wichtigen Punkte im Flanschbild (für Tippflächen). */
export const flanschOrte = (D: number) => {
  const k = FK, x = (q: number) => 320 + q * k;
  return { yt: FY, yu: FY + 40, y0: FY + 16, x, r: D / 2 };
};
export function flansch(o: FlanschOpt): S {
  const s = blatt(380, 'Oberer Flansch mit Rohr im Schnitt'), k = FK;
  const { yt, yu, y0, x, r } = flanschOrte(o.D), b = 50 * k, yb = yu + b + 40;
  const h1 = schraffur(s, 'f1', 45, 8), h2 = schraffur(s, 'f2', -45, 6), f = o.falsch ?? {};
  for (const q of [-1, 1]) {
    const X = (d: number) => 320 + q * d * k;
    s.append(el('polygon', { points: `${X(r)},${y0} ${X(r)},${yb} ${X(r - 5)},${yb} ${X(r - 5)},${y0}`, fill: h2, stroke: 'none' }));
    kante(s, X(r), y0, X(r), yb); kante(s, X(r - 5), y0, X(r - 5), yb); kante(s, X(r), y0, X(r - 5), y0);
    poly(s, [[X(r + 0.5), yt], [X(r + 60), yt], [X(r + 60), yu], [X(r + 0.5), yu]], h1);
    s.append(el('rect', { x: Math.min(X(r + 31), X(r + 49)), y: yt, width: 18 * k, height: yu - yt, ...st('#fff') }));
    mitte(s, X(r + 40), yt - 12, X(r + 40), yu + 12);
    if (o.rippen) {
      poly(s, [[X(r + 10), yu], [X(r + 50), yu], [X(r + 50), yu + 20], [X(r + 10), yu + b], [X(r), yu + b], [X(r), yu + 20]], f.schraffur && q < 0 ? h1 : '#fff');
      gut(s, [[X(r + 50), yu], [X(r + 57), yu], [X(r + 50), yu + 14]]); gut(s, [[X(r), yu + b], [X(r + 7), yu + b], [X(r), yu + b + 14]]);
    }
    if (o.naehte !== false) {
      gut(s, [[X(r + 0.5), y0], [X(r + 0.5), y0 - 11], [X(r - 5), y0]]);
      gut(s, [[X(r), yu], [X(r + 9), yu], [X(r), yu - 18]], f.leer && q > 0);
    } else { // offene Fuge vor dem Schweissen
      s.append(el('polygon', { points: `${X(r + 0.5)},${yu - 18} ${X(r + 9)},${yu} ${X(r + 9)},${yu + 2} ${X(r + 0.5)},${yu + 2}`, fill: '#fff' }));
      kante(s, X(r + 0.5), yu - 18, X(r + 9), yu); kante(s, X(r), y0, X(r), yb);
    }
  }
  if (o.kanten !== false) { kante(s, x(-r - 0.5), yt, x(r + 0.5), yt); kante(s, x(-r + 5), y0, x(r - 5), y0); }
  bruch(s, x(-r), x(r), yb);
  mitte(s, 320, yt - 20, 320, yb + 16);
  const FS = o.fs ?? 20;
  if (o.innen) {
    const zu: P2 = [x(-r - 0.5) + 4, y0 - 5];
    if (f.tausch) N(s, { x: 190, y: 66, richtung: -1, ziel: zu, L: 150, sym: 'kehl', mass: o.innen.l, rechts: o.innen.mass, ringsum: true, symX: 104, fs: FS });
    else N(s, { x: 190, y: 66, richtung: -1, ziel: zu, L: 150, sym: 'kehl', mass: o.innen.mass, rechts: o.innen.l, ringsum: true, symX: 92, fs: FS });
  }
  if (o.aussen) N(s, { x: 70, y: 340, ziel: [x(-r) - 8, yu], L: 128, sym: 'HV', zusatz: 'konvex', rechts: o.aussen.l, ringsum: true, symX: 116, fs: FS });
  if (o.dBohrung) massH(s, x(-r - 0.5), x(r + 0.5), 100, o.dBohrung, yt);
  if (o.nummern) { pos(s, 590, 90, '2', [x(r + 55), yt + 20]); pos(s, x(-r) + 70, yb - 14, '1', [x(-r) + 5, yb - 50], -8); if (o.rippen) pos(s, x(r) + 130, yb + 6, '3', [x(r + 18), yu + 45], -10); }
  return gross(s, 18);
}

// ---------- Kanten ergänzen: kleiner Flansch, gross gezeichnet, noch ohne Nähte ----------
export const KANTE = { xb: 132, xi: 114, xa: 270, yt: 70, y0: 106, yu: 142, yb: 260 } as const;
export function flanschKanten(voll: boolean): S {
  const s = blatt(310, 'Flansch und Rohr im Schnitt'), { xb, xi, xa, yt, y0, yu, yb } = KANTE;
  const h1 = schraffur(s, 'f1', 45, 9), h2 = schraffur(s, 'f2', -45, 7);
  for (const q of [-1, 1]) {
    const X = (d: number) => 320 + q * d;
    s.append(el('polygon', { points: `${X(xb)},${y0} ${X(xb)},${yb} ${X(xi)},${yb} ${X(xi)},${y0}`, fill: h2, stroke: 'none' }));
    kante(s, X(xb), y0, X(xb), yb); kante(s, X(xi), y0, X(xi), yb); kante(s, X(xb), y0, X(xi), y0);
    poly(s, [[X(xb), yt], [X(xa), yt], [X(xa), yu], [X(xb), yu]], h1);
    s.append(el('rect', { x: Math.min(X(174), X(222)), y: yt, width: 48, height: yu - yt, ...st('#fff') }));
    mitte(s, X(198), yt - 14, X(198), yu + 14);
  }
  bruch(s, 320 - xb, 320 + xb, yb);
  mitte(s, 320, yt - 26, 320, yb + 20);
  txt(s, 60, 200, 'Flansch', { 'font-size': 19 }); line(s, 92, 184, 76, 122); s.append(el('circle', { cx: 76, cy: 122, r: 3.2 }));
  txt(s, 500, 230, 'Rohr', { 'font-size': 19 }); line(s, 496, 224, 320 + 123, 200); s.append(el('circle', { cx: 443, cy: 200, r: 3.2 }));
  if (voll) { kante(s, 320 - xb, yt, 320 + xb, yt); kante(s, 320 - xi, y0, 320 + xi, y0); }
  return s;
}

// ---------- Muffe am Rohr ----------
/** Muffe im Schnitt, HV-Naht ringsum mit Gegenlage, Rechtwinkligkeit zu A. */
export function muffe(o: { d: number; l: string; tol: string; ohneNaht?: boolean; hervor?: 'bogen' | 'kreis' | 'naht'; zone?: boolean }): S {
  const s = blatt(400, 'Muffe am Rohr im Schnitt'), k = 2.6;
  const h1 = schraffur(s, 'm1', 45, 8), h2 = schraffur(s, 'm2', -45, 7);
  const xr = 390, w = 16, yt = 80, yu = yt + 20 * k, ym = 232, rm = (o.d / 2) * k, xa = xr - 34 * k, y0 = yt + 8 * k, yb = 368;
  // Flansch und Rohrwand (oben, unten), Öffnung angeschrägt
  poly(s, [[xr - 1, yt], [xr - 60 * k, yt], [xr - 60 * k, yu], [xr - 1, yu]], h1);
  const q = 17;
  s.append(el('path', { d: `M${xr},${y0} L${xr + w},${y0} L${xr + w},${ym - rm - 1} L${xr},${ym - rm - q} Z`, ...st(h2) }));
  s.append(el('path', { d: `M${xr},${yb} L${xr},${ym + rm + q} L${xr + w},${ym + rm + 1} L${xr + w},${yb}`, ...st(h2) }));
  gut(s, [[xr - 1, y0], [xr - 1, y0 - 11], [xr + 10, y0]]); gut(s, [[xr, yu], [xr - 20, yu], [xr, yu - 20]]);
  kante(s, xr - 1, yt, 480, yt); kante(s, xr + w, y0, 480, y0);
  // Muffe mit Innengewinde: Kernlinie breit, Aussen-⌀ schmal
  poly(s, [[xa, ym - rm], [xr + w, ym - rm], [xr + w, ym + rm], [xa, ym + rm]], h1);
  const kern = 9.3 * k, gew = 10.5 * k;
  s.append(el('rect', { x: xa, y: ym - kern, width: xr + w - xa, height: 2 * kern, fill: '#fff', stroke: 'none' }));
  for (const g of [-1, 1]) { kante(s, xa, ym + g * kern, xr + w, ym + g * kern); line(s, xa, ym + g * gew, xr + w, ym + g * gew); }
  kante(s, xa, ym - kern, xa, ym + kern); kante(s, xr + w, ym - kern, xr + w, ym + kern);
  mitte(s, xa - 20, ym, xr + w + 26, ym);
  if (!o.ohneNaht) for (const g of [-1, 1]) {
    const y = (d: number) => ym + g * (rm + d);
    // Naht in der Fuge, aussen gewölbt, innen Gegenlage
    s.append(el('path', { d: `M${xr},${y(0)} Q${xr - 13},${y(q / 2)} ${xr},${y(q + 2)} L${xr + w},${y(1)} L${xr + w},${y(0)} Z`, fill: C.INK, stroke: C.INK, 'stroke-width': 1 }));
    s.append(el('ellipse', { cx: xr + w, cy: y(1), rx: 5.5, ry: 8, fill: C.INK }));
  }
  s.append(el('path', { d: `M480,${yt} q9,${(yb - yt) / 8} 0,${(yb - yt) / 4} t0,${(yb - yt) / 4} t0,${(yb - yt) / 4} t0,${(yb - yt) / 4}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
  bruch(s, xr, 480, yb);
  bezug(s, 290, yt, 'A', 'up', 8);
  // Rechtwinkligkeit der Stirnfläche zu A
  const ind = indikator(s, 24, ym - 14, [z('rechtwinkligkeit', o.tol, ['A'])]);
  hinweislinie(s, [[ind.x + ind.w, ym - 0], [ind.x + ind.w + 20, ym], [ind.x + ind.w + 20, ym + 40], [xa, ym + 40]]);
  if (o.zone) for (const d of [-5, 5]) line(s, xa + d, ym - rm - 14, xa + d, ym + rm + 14, { stroke: '#e8890c', 'stroke-width': 2 });
  // Schweissangabe
  if (!o.ohneNaht) {
    const nx = 300, ny = 345; // Pfeil von aussen: Dort ist die Fuge offen (Pfeilseite)
    N(s, { x: nx, y: ny, ziel: [xr - 6, ym + rm + 11], richtung: -1, L: 135, sym: 'HV', zusatz: 'konvex', gegenlage: true, ringsum: true, rechts: o.l, symX: 205, u: 3 });
    const ring = (cx: number, cy: number, r: number) => s.append(el('circle', { cx, cy, r, fill: 'none', stroke: '#e8890c', 'stroke-width': 3 }));
    if (o.hervor === 'bogen') ring(211, ny - 33, 17);
    if (o.hervor === 'kreis') ring(205, ny + 13, 17);
    if (o.hervor === 'naht') ring(210, ny - 12, 18);
  }
  return gross(s, 18);
}

// ---------- Nahtquerschnitt und vier Symbole ----------
export type Fuge = 'V' | 'HV' | 'Y' | 'HY';
export function fuge(o: { art: Fuge; t: number; c: number; reihe?: Sym[]; richtig?: string; zeigeS?: string }): S {
  const s = blatt(o.reihe ? 370 : 230, 'Nahtquerschnitt im Schnitt');
  const h1 = schraffur(s, 'n1', 45, 8), h2 = schraffur(s, 'n2', -45, 8);
  const y1 = 60, H = 100, y2 = y1 + H, xm = 320, steg = o.art.endsWith('Y') ? (o.c / o.t) * H : 0, yk = y2 - steg, w = (yk - y1) * 0.62, halb = o.art.startsWith('H');
  const l: P2[] = [[130, y1], [halb ? xm - 2 : xm - w, y1], [xm - 2, yk], [xm - 2, y2], [130, y2]];
  const r: P2[] = [[510, y1], [xm + w, y1], [xm + 2, yk], [xm + 2, y2], [510, y2]];
  poly(s, l, h1); poly(s, r, h2);
  gut(s, [[halb ? xm - 2 : xm - w, y1], [xm + w, y1], [xm + 2, yk], [xm - 2, yk]]);
  for (const [x, lab] of [[130, 1], [510, 2]] as const) line(s, x, y1, x, y2, { stroke: '#fff', 'stroke-width': 4, 'data-n': lab });
  for (const x of [130, 510]) s.append(el('path', { d: `M${x},${y1} q8,${H / 4} 0,${H / 2} t0,${H / 2}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
  massV(s, y1, y2, 86, String(o.t), 128);
  if (steg) massV(s, yk, y2, 566, String(o.c), 512);
  if (o.zeigeS) { s.append(el('rect', { x: 416, y: (y1 + yk) / 2 - 27, width: 20, height: 54, fill: '#fff' })); massV(s, y1, yk, 440, o.zeigeS, xm + 4); }
  o.reihe?.forEach((q, i) => {
    const x = 82 + i * 156, y = 300;
    line(s, x - 50, y, x + 50, y, { 'stroke-width': 1.7 }); line(s, x - 44, y + 7, x + 48, y + 7, { 'stroke-dasharray': '11 6', 'stroke-width': 1.5 });
    symbol(s, q, x - (q.startsWith('H') ? 8 : 0), y, { u: 5 });
    txt(s, x, 348, 'ABCD'[i], { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: C.L });
    if (o.richtig === q) s.append(el('rect', { x: x - 58, y: 240, width: 116, height: 118, rx: 8, fill: 'none', stroke: '#e8890c', 'stroke-width': 3 }));
  });
  return gross(s, 19);
}

// ---------- Rippe in der Ecke ----------
export function rippe(o: { b: number; c: number; l?: string; ende?: string; hervor?: 'schenkel' | 'ende' }): S {
  const s = blatt(430, 'Rippe zwischen Flansch und Rohr'), k = 200 / o.b, x0 = 210, y0 = 110, B = 200, c = o.c * k, e = 10 * k;
  const h1 = schraffur(s, 'r1', 45, 9), h2 = schraffur(s, 'r2', -45, 8);
  poly(s, [[x0, 60], [480, 60], [480, y0], [x0, y0]], h1);
  poly(s, [[x0 - 20, 80], [x0, 80], [x0, 380], [x0 - 20, 380]], h2);
  gut(s, [[x0, y0], [x0 + 22, y0], [x0, y0 - 30]]);
  line(s, x0 - 22, 380, x0 + 2, 380, { stroke: '#fff', 'stroke-width': 5 }); bruch(s, x0 - 21, x0 + 1, 379);
  poly(s, [[x0 + c, y0], [x0 + B, y0], [x0 + B, y0 + e], [x0 + e, y0 + B], [x0, y0 + B], [x0, y0 + c]], '#fff');
  const zz = 24;
  gut(s, [[x0 + B, y0], [x0 + B + zz, y0], [x0 + B, y0 + zz]]); gut(s, [[x0, y0 + B], [x0 + zz, y0 + B], [x0, y0 + B + zz]]);
  if (o.hervor === 'schenkel') { line(s, x0 + c, y0, x0 + B, y0, { stroke: '#e8890c', 'stroke-width': 6 }); line(s, x0, y0 + c, x0, y0 + B, { stroke: '#e8890c', 'stroke-width': 6 }); }
  if (o.hervor === 'ende') for (const p of [[x0 + B + 10, y0 + 10], [x0 + 10, y0 + B + 10]]) s.append(el('circle', { cx: p[0], cy: p[1], r: 24, fill: 'none', stroke: '#e8890c', 'stroke-width': 3 }));
  massH(s, x0, x0 + B, 30, String(o.b), y0);
  massV(s, y0, y0 + B, 130, String(o.b), x0 - 22);
  massV(s, y0, y0 + c, 168, String(o.c), x0 - 22);
  txt(s, x0 + 48, y0 + 62, `${o.c}×45°`, { fill: C.L }); line(s, x0 + 46, y0 + 50, x0 + c / 2 + 1, y0 + c / 2 + 1, { 'marker-end': ref(s, 'D') });
  N(s, { x: 470, y: 270, ziel: [x0 + 1, y0 + 115], L: 150, sym: 'kehl', seite: 'beide', mass: 'a5', rechts: o.l ?? '?', symX: 520, fs: 21, u: 3 });
  pfeilarm(s, 470, 270, x0 + 122, y0 + 1);
  N(s, { x: 470, y: 180, ziel: [x0 + B + 13, y0 + 13], L: 150, sym: 'kehl', mass: 'a5', rechts: o.ende ?? '10', symX: 520, fs: 21, u: 3 });
  N(s, { x: 330, y: 380, ziel: [x0 + 13, y0 + B + 13], L: 150, sym: 'kehl', mass: 'a5', rechts: o.ende ?? '10', symX: 380, fs: 21, u: 3 });
  return gross(s, 19);
}

// ---------- Rohrbogen als Einzelteil ----------
export function rohrbogen(o: { D: number; R: number; alpha: number; l1: number; l2: number; bogen: string; hervor?: 'bogen' | 'gerade' }): S {
  const s = blatt(410, 'Rohrbogen, Einzelteil'), a = (o.alpha * Math.PI) / 180, r = o.D / 2;
  // Achse: gerade l1 nach rechts, Bogen nach oben, gerade l2. Mittelpunkt des Bogens über dem Bogenanfang.
  const PA = (q: number): P2[] => { // Parallele im Abstand q (positiv = aussen, unten)
    const E: P2 = [o.l1 + (o.R + q) * Math.sin(a), -o.R + (o.R + q) * Math.cos(a)];
    return [[0, q], [o.l1, q], E, [E[0] + o.l2 * Math.cos(a), E[1] - o.l2 * Math.sin(a)]];
  };
  const alle = [...PA(r), ...PA(-r), [o.l1, -o.R] as P2];
  const xs = alle.map((p) => p[0]), ys = alle.map((p) => p[1]);
  const k = Math.min(380 / (Math.max(...xs) - Math.min(...xs)), 270 / (Math.max(...ys) - Math.min(...ys)));
  const ox = 120 - Math.min(...xs) * k, oy = 40 - Math.min(...ys) * k;
  const T = (p: P2): P2 => [ox + p[0] * k, oy + p[1] * k];
  const bahn = (q: number, rueck = false) => {
    const [p0, p1, p2, p3] = PA(q).map(T), rr = (o.R + q) * k;
    return rueck ? `L${p3} L${p2} A${rr},${rr} 0 0 1 ${p1} L${p0}` : `M${p0} L${p1} A${rr},${rr} 0 0 0 ${p2} L${p3}`;
  };
  const h = schraffur(s, 'b1', 45, 6), w = Math.max(5, 7 / k);
  pfad(s, `${bahn(r)} ${bahn(r - w, true)} Z`, h); pfad(s, `${bahn(-r + w)} ${bahn(-r, true)} Z`, h);
  for (const i of [0, 3]) { const p = T(PA(r)[i]), q = T(PA(-r)[i]); kante(s, p[0], p[1], q[0], q[1]); }
  s.append(el('path', { d: bahn(0), fill: 'none', stroke: o.hervor ? '#e8890c' : C.INK, 'stroke-width': o.hervor ? 3.5 : LB.schmal, 'stroke-dasharray': '24 3 2 3' }));
  // Bogenmittelpunkt, Radien, Winkel
  const M = T([o.l1, -o.R]), Ra = (o.R + r) * k + 34, an = (g: number, rr: number): P2 => [M[0] + rr * Math.sin(g), M[1] + rr * Math.cos(g)];
  for (const g of [0, a]) { const p = an(g, Ra + 6); line(s, M[0], M[1], p[0], p[1]); }
  const b1 = an(0, Ra), b2 = an(a, Ra);
  s.append(el('path', { d: `M${b1} A${Ra},${Ra} 0 0 0 ${b2}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
  const bt = an(a * 0.56, Ra + 14);
  txt(s, bt[0] + 2, bt[1] + 14, o.bogen.replace('(', '(\u2003'), { fill: C.L });
  s.append(el('path', { d: `M${bt[0] + 10},${bt[1] + 7} q7,-9 14,0`, fill: 'none', stroke: C.L, 'stroke-width': 1.6 }));
  // steil genug: Mass R entlang der Linie zwischen Winkelbogen und Wand. Bei 30° (und 45° mit kleinem R) ist dort kein Platz, darum im Rohr.
  const wand = (o.R - r) * k, eng = o.alpha < 45 || (o.alpha < 60 && o.R < 180), rw = eng ? Math.min(105, wand * 0.68) : Math.min(62, wand * 0.42);
  const w1 = an(0, rw), w2 = an(a, rw), wt = an(a * (eng ? 0.4 : 0.27), rw + (eng ? 16 : o.alpha > 45 ? 18 : 24));
  s.append(el('path', { d: `M${w1} A${rw},${rw} 0 0 0 ${w2}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
  txt(s, wt[0], wt[1] + 6, `${o.alpha}°`, { fill: C.L, 'text-anchor': 'middle' });
  const gr = a * (eng ? 0.8 : 0.64), ri = an(gr, o.R * k), rm = an(gr, eng ? (o.R - r * (o.alpha < 45 ? 0.28 : 0.36)) * k : (rw + wand) / 2 + (o.alpha > 45 ? 0 : 5));
  line(s, M[0], M[1], ri[0], ri[1], { 'marker-end': ref(s, 'D') });
  if (eng) txt(s, rm[0] - 7, rm[1] + 9, `R${o.R}`, { fill: C.L, 'text-anchor': 'end' });
  else {
    const x = rm[0] + 5 * Math.cos(gr), y = rm[1] - 5 * Math.sin(gr);
    txt(s, x, y, `R${o.R}`, { fill: C.L, 'text-anchor': 'middle', transform: `rotate(${90 - (gr * 180) / Math.PI} ${x} ${y})` });
  }
  const g0 = T([0, r]), g1 = T([o.l1, r]);
  massH(s, g0[0], g1[0], g0[1] + 34, String(o.l1), g0[1]);
  // gerades Stück am Ende, Mass parallel dazu (aussen, gleiche Höhe wie das Bogenmass)
  const e1 = T(PA(r)[2]), e2 = T(PA(r)[3]), n: P2 = [Math.sin(a), Math.cos(a)], dd = 34;
  const f1: P2 = [e1[0] + n[0] * dd, e1[1] + n[1] * dd], f2: P2 = [e2[0] + n[0] * dd, e2[1] + n[1] * dd];
  line(s, e1[0], e1[1], f1[0] + n[0] * 6, f1[1] + n[1] * 6); line(s, e2[0], e2[1], f2[0] + n[0] * 6, f2[1] + n[1] * 6);
  line(s, f1[0], f1[1], f2[0], f2[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const mt: P2 = [(f1[0] + f2[0]) / 2 - n[0] * 6, (f1[1] + f2[1]) / 2 - n[1] * 6];
  txt(s, mt[0], mt[1], String(o.l2), { fill: C.L, 'text-anchor': 'middle', transform: `rotate(${-o.alpha} ${mt[0]} ${mt[1]})` });
  // Durchmesser links
  massV(s, T([0, -r])[1], T([0, r])[1], 84, `⌀${o.D}×5`, g0[0]);
  return gross(s, 18);
}

// ---------- Haltewinkel mit Rippe ----------
export interface Halter { A: number; hl: number; hr: number; n: number; l: number; e: number; v: number }
export function halter(o: Halter & { zeigeEnde?: string; naht?: string }): S {
  const s = blatt(490, 'Haltewinkel mit Rippe, zwei Ansichten'), k = 440 / o.A, x0 = 90, yb = 190, sd = 3 * k, X = (x: number) => x0 + x * k, R = 3 * k;
  const A = o.A, H = (h: number) => yb - h * k;
  // Vorderansicht: gebogenes Blech von der Kante her, Rippe davor
  pfad(s, `M${X(0)},${H(o.hl)} L${X(0)},${yb - 2 * R} A${2 * R},${2 * R} 0 0 0 ${X(0) + 2 * R},${yb} L${X(A) - 2 * R},${yb} A${2 * R},${2 * R} 0 0 0 ${X(A)},${yb - 2 * R} L${X(A)},${H(o.hr)} L${X(A - 3)},${H(o.hr)} L${X(A - 3)},${yb - 2 * R} A${R},${R} 0 0 1 ${X(A) - 2 * R},${yb - sd} L${X(0) + 2 * R},${yb - sd} A${R},${R} 0 0 1 ${X(3)},${yb - 2 * R} L${X(3)},${H(o.hl)} Z`);
  poly(s, [[X(3.5), H(o.hl)], [X(20), H(o.hl)], [X(A - 20), H(o.hr)], [X(A - 3.5), H(o.hr)], [X(A - 3.5), yb - 2 * R - 2], [X(A - 9), yb - sd], [X(9), yb - sd], [X(3.5), yb - 2 * R - 2]]);
  // Draufsicht: Winkel und Rippe als schmaler Streifen
  const y1 = 262, y2 = 412, yr = 330;
  poly(s, [[X(0), y1], [X(A), y1], [X(A), y2], [X(0), y2]]);
  kante(s, X(3), y1, X(3), y2); kante(s, X(A - 3), y1, X(A - 3), y2);
  poly(s, [[X(3.5), yr - sd], [X(A - 3.5), yr - sd], [X(A - 3.5), yr], [X(3.5), yr]]);
  kante(s, X(20), yr - sd, X(20), yr); kante(s, X(A - 20), yr - sd, X(A - 20), yr);
  gut(s, [[X(3), yr], [X(3) + 11, yr], [X(3), yr + 11]]); gut(s, [[X(A - 3), yr], [X(A - 3) - 11, yr], [X(A - 3), yr + 11]]);
  massH(s, X(0), X(A), 221, `(${A})`, yb, yb);
  // Hilfsmass Spalt
  const spalt = (x: number, li: boolean) => { line(s, x, 50, x, H(li ? o.hl : o.hr) - 2); };
  spalt(X(3), true); spalt(X(3.5), true);
  line(s, X(3) - 34, 56, X(3), 56, { 'marker-end': ref(s, 'D') }); line(s, X(3.5) + 24, 56, X(3.5), 56, { 'marker-end': ref(s, 'D') });
  txt(s, X(3) - 38, 50, '(0,5)', { fill: C.L, 'text-anchor': 'middle' });
  massV(s, H(o.hr), yb, X(A) + 44, `(${o.hr})`, X(A));
  massV(s, H(o.hl), yb, X(0) - 34, `(${o.hl})`, X(0));
  // Stirnnähte und unterbrochene Naht
  N(s, { x: 210, y: 60, ziel: [X(3.5), H(o.hl) + 14], L: 125, sym: 'kehl', mass: 'a2', rechts: '10', symX: 255 });
  N(s, { x: 440, y: 40, ziel: [X(A - 3.5), H(o.hr) + 14], richtung: -1, L: 80, sym: 'kehl', mass: 'a2', rechts: '10', symX: 385, fs: 18, u: 2.3 });
  const xn = X(3.5 + o.v);
  massH(s, X(3.5), xn, 372, String(o.v), yr + 12, yr);
  N(s, { x: xn + 60, y: 456, ziel: [xn, yr], L: 250, sym: 'kehl', mass: 'a2', rechts: o.naht ?? `${o.n}×${o.l} (${o.e})`, symX: xn + 105 });
  if (o.zeigeEnde) {
    for (let i = 0; i < o.n; i++) { const xa = xn + i * (o.l + o.e) * k; s.append(el('rect', { x: xa, y: yr, width: o.l * k, height: 8, fill: '#e8890c' })); }
    const xe = xn + (o.n * o.l + (o.n - 1) * o.e) * k;
    massH(s, X(3.5), xe, 251, o.zeigeEnde, yr - sd, yr);
  }
  pos(s, 300, 162, '2', [X(A * 0.62), 142], 10);
  pos(s, 440, 398, '1', [X(A * 0.66), 356], -4);
  return gross(s, 18);
}

// ---------- Angaben über dem Schriftfeld und Stückliste ----------
export const TEILE: Record<TeilId, [string, string]> = {
  rohr: ['Rohrbogen', '⌀100×5'], flansch: ['Flansch', '⌀220×20'], rippe: ['Blech', '10×50×50'],
  muffe: ['Rund', '⌀40×37'], stuetze: ['Blech', '10×60×80'], fuss: ['Blech', '10×90×80'],
};
export const NR: Record<TeilId, number> = { rohr: 1, flansch: 2, rippe: 3, muffe: 4, stuetze: 5, fuss: 6 };
export function menge(id: TeilId, n2: number) { return id === 'flansch' ? 2 : id === 'rippe' ? 3 + n2 : 1; }

export function liste(o: { nr?: Record<TeilId, number>; n2?: number; angaben?: string[]; hervorZeile?: string; hervorTeil?: TeilId } = {}): S {
  const nr = o.nr ?? NR, A = o.angaben ?? [], h = 32, yl = 24 + A.length * 27, ids = (Object.keys(nr) as TeilId[]).sort((a, b) => nr[b] - nr[a]);
  const s = blatt(yl + (ids.length + 1) * h + 84, 'Angaben, Stückliste und Schriftfeld');
  const oran = (x: number, y: number, w: number, hh: number) => s.append(el('rect', { x, y, width: w, height: hh, rx: 5, fill: 'none', stroke: '#e8890c', 'stroke-width': 3 }));
  A.forEach((t, i) => { txt(s, 60, 30 + i * 27, t, { 'font-size': 19 }); if (o.hervorZeile && t.startsWith(o.hervorZeile)) oran(50, 11 + i * 27, 460, 27); });
  const X = [40, 96, 172, 300, 600];
  const zeile = (y: number, z: string[], kopf = false) => {
    X.slice(0, 4).forEach((x, i) => {
      s.append(el('rect', { x, y, width: X[i + 1] - x, height: h, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
      txt(s, i < 2 ? (x + X[i + 1]) / 2 : x + 10, y + 22, z[i], { 'font-size': kopf ? 16.5 : 18, ...(i < 2 ? { 'text-anchor': 'middle' } : {}) });
    });
    if (z[4]) txt(s, 450, y + 22, z[4], { 'font-size': 18 });
  };
  ids.forEach((id, i) => {
    zeile(yl + i * h, [String(nr[id]), String(menge(id, o.n2 ?? 4)), `70-41${nr[id]}`, TEILE[id][0], TEILE[id][1]]);
    if (o.hervorTeil === id) oran(38, yl + i * h, 564, h);
  });
  const yk = yl + ids.length * h;
  zeile(yk, ['Pos.', 'Menge', 'Sachnummer', 'Benennung/Merkmale'], true);
  s.append(el('rect', { x: 40, y: yk + h, width: 560, height: 44, fill: '#fff', stroke: C.INK, 'stroke-width': K }));
  line(s, 440, yk + h, 440, yk + h + 44, { 'stroke-width': K });
  txt(s, 52, yk + h + 29, 'Rohrkrümmer komplett', { 'font-size': 20, 'font-weight': 600 });
  line(s, 530, yk + h, 530, yk + h + 44, { 'stroke-width': K });
  txt(s, 452, yk + h + 28, '70-410', { 'font-size': 18 }); txt(s, 565, yk + h + 28, '1:2', { 'font-size': 18, 'text-anchor': 'middle' });
  return s;
}

// ---------- Allgemeintoleranzen ISO 13920 ----------
/** Tab. 117/1 im Normen-Auszug (Auszug bis 1000 mm), Klassen A bis D. */
export const T13920 = { bis: [30, 120, 400, 1000], A: [1, 1, 1, 2], B: [1, 2, 2, 3], C: [1, 3, 4, 6], D: [1, 4, 7, 9] } as const;
export type Klasse = 'A' | 'B' | 'C' | 'D';
export const ab13920 = (n: number, kl: Klasse) => T13920[kl][T13920.bis.findIndex((g) => n <= g)];
export function tabelle13920(o: { hervor?: [Klasse, number] } = {}): S {
  const s = blatt(270, 'Grenzabmasse für Längenmasse nach ISO 13920'), kopf = ['Klasse', 'bis 30', '> 30 bis 120', '> 120 bis 400', '> 400 bis 1000'], ws = [80, 90, 136, 144, 154];
  txt(s, 18, 28, 'Grenzabmasse in mm für Längenmasse', { 'font-size': 19, 'font-weight': 600 });
  [kopf, ...(['A', 'B', 'C', 'D'] as const).map((q) => [q, ...T13920[q].map((x) => `±${x}`)])].forEach((zz, i) => {
    let x = 18;
    zz.forEach((t, j) => {
      const h = o.hervor && i > 0 && 'ABCD'[i - 1] === o.hervor[0] && j - 1 === T13920.bis.findIndex((g) => o.hervor![1] <= g);
      s.append(el('rect', { x, y: 44 + i * 40, width: ws[j], height: 40, fill: h ? '#fff3bf' : i ? '#fff' : '#eef1f5', stroke: C.INK, 'stroke-width': 1.2 }));
      txt(s, x + ws[j] / 2, 70 + i * 40, t, { 'text-anchor': 'middle', 'font-size': 17, 'font-weight': h || !i ? 700 : 400 });
      x += ws[j];
    });
  });
  return s;
}
