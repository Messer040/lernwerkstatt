// Bilder für «GPS: Ganze Zeichnung lesen» (GPS-Paket G4, 22.12.2026). Eigene Teile, eigene Werte.
// Lagerflansch im Schnitt, abgesetzte Welle, Konsole im Schnitt, Lagerbuchse mit Bund.
// Referenzen (privat): K0794 (Guide s013-1), K1028, K1030, K1031 (s146-2, s147-2, s147-3), NA Fig. 121/1, 131/1–131/6, 138/6.
// Darstellung wie dort: Pfeil neben der Masslinie = Fläche, Pfeil in Verlängerung der Masslinie = Achse,
// theoretisch genaues Mass im Rechteck, Hilfsmass in Klammern, Allgemeintoleranz beim Schriftfeld.
import { C, blatt, el, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator, indikatorBreite, kreisBuchstabe, tedMass } from '../../../core/draw/gps';
import type { GtZeile } from '../../../core/gps';

type S = SVGSVGElement;
type P = [number, number];
const BREIT = 2.4;
const SCHRIFT = 17;

const poly = (s: S, pts: P[], fill: string) =>
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': BREIT, 'stroke-linejoin': 'round' }));
const schnitt = (s: S, pts: P[]) => poly(s, pts, ref(s, 'hat'));
const linie = (s: S, x1: number, y1: number, x2: number, y2: number, w = BREIT, farbe: string = C.INK) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: farbe, 'stroke-width': w }));
const hilf = (s: S, x1: number, y1: number, x2: number, y2: number) => linie(s, x1, y1, x2, y2, 1);
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) }));
const masslinie = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
/** Masszahl waagrecht, mit Ⓔ dahinter, wenn verlangt. x = links (anchor start) oder rechts (end). */
function zahl(s: S, x: number, y: number, t: string, o: { e?: boolean; anker?: 'start' | 'middle' | 'end' } = {}) {
  const b = [...t].reduce((a, c) => a + (c === ' ' ? 5 : 9.6), 0);
  const x0 = o.anker === 'end' ? x - b - (o.e ? 31 : 0) : x;
  txt(s, o.anker === 'middle' ? x : x0, y, t, { 'font-size': SCHRIFT, fill: C.L, ...(o.anker === 'middle' ? { 'text-anchor': 'middle' } : {}) });
  if (o.e) kreisBuchstabe(s, 'E', x0 + b + 17, y - 6, 11.5, C.L);
}
/** Senkrechtes Mass: Zahl gedreht links der Linie. */
function massV(s: S, x: number, y1: number, y2: number, t: string, yt = (y1 + y2) / 2) {
  masslinie(s, x, y1, x, y2);
  txt(s, x - 6, yt, t, { 'font-size': SCHRIFT, fill: C.L, 'text-anchor': 'middle', transform: `rotate(-90 ${x - 6} ${yt})` });
}
function massH(s: S, x1: number, x2: number, y: number, t: string) {
  // Platzmangel: Pfeile von aussen, Zahl daneben
  if (x2 - x1 < 26) {
    hinweislinie(s, [[x1 - 22, y], [x1, y]]);
    hinweislinie(s, [[x2 + 22, y], [x2, y]]);
    hilf(s, x1, y, x2, y);
  } else masslinie(s, x1, y, x2, y);
  zahl(s, (x1 + x2) / 2, y - 6, t, { anker: 'middle' });
}
/** Nummer einer Angabe (oranger Kreis), für die Fragen. */
function nummer(s: S, x: number, y: number, n: number) {
  s.append(el('circle', { cx: x, cy: y, r: 11, fill: '#fff', stroke: C.V, 'stroke-width': 1.6 }));
  txt(s, x, y + 6, String(n), { 'text-anchor': 'middle', 'font-size': SCHRIFT, fill: C.V, 'font-weight': 700 });
}
/** Leerer Platz für einen Toleranzindikator. */
function platzhalter(s: S, x: number, y: number, w: number) {
  s.append(el('rect', { x, y, width: w, height: 30, fill: '#fff', stroke: C.V, 'stroke-width': 1.6, 'stroke-dasharray': '5 3' }));
  txt(s, x + w / 2, y + 21, '?', { 'text-anchor': 'middle', 'font-size': 18, fill: C.V, 'font-weight': 700 });
}
const flaeche = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.V, 'stroke-width': 6, 'stroke-opacity': 0.8, 'stroke-linecap': 'round' }));
const achse = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.V, 'stroke-width': 3.4, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1), { d: 2 }) }));

/** Schriftfeld mit Allgemeintoleranzen (vereinfacht). */
function schriftfeld(s: S, x: number, y: number, name: string, werkstoff: string, allg = 'Allgemeintoleranzen ISO 2768-mK') {
  const w = 300;
  s.append(el('rect', { x, y, width: w, height: 78, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  hilf(s, x, y + 26, x + w, y + 26);
  hilf(s, x, y + 52, x + w, y + 52);
  hilf(s, x + 165, y + 52, x + 165, y + 78);
  txt(s, x + 8, y + 19, allg, { 'font-size': SCHRIFT });
  txt(s, x + 8, y + 45, 'Tolerierung ISO 8015', { 'font-size': SCHRIFT });
  txt(s, x + 8, y + 71, name, { 'font-size': SCHRIFT, 'font-weight': 600 });
  txt(s, x + 173, y + 71, werkstoff, { 'font-size': SCHRIFT });
}

// ---------- Lagerflansch ----------
export interface Flansch {
  tE: string; tR: string; tK: string; tP: string;
  /** Angaben 1–4 nummerieren */
  nr?: boolean;
  /** Indikatoren am Zentrieransatz (1) und am Lagersitz (2) als Platzhalter */
  leer?: boolean;
  /** Lösungsbild: tolerierte Elemente orange */
  mark?: boolean;
}
export const flanschRahmen = (o: Flansch): Record<'eben' | 'recht' | 'koax' | 'pos', GtZeile[]> => ({
  eben: [{ sym: 'ebenheit', zone: '', wert: o.tE, mod: [], bezug: ['', '', ''] }],
  recht: [{ sym: 'rechtwinkligkeit', zone: '⌀', wert: o.tR, mod: [], bezug: ['A', '', ''] }],
  koax: [{ sym: 'koaxialitaet', zone: '⌀', wert: o.tK, mod: [], bezug: ['B', '', ''] }],
  pos: [{ sym: 'position', zone: '⌀', wert: `${o.tP} CZ`, mod: [], bezug: ['A', 'B', ''] }],
});

/** Lagerflansch im Vollschnitt: Flansch ⌀100 × 14, Zentrieransatz ⌀70 g6, Lagersitz ⌀47 H7 × 32, Durchgang ⌀35, 4× ⌀9 auf ⌀85. */
export function flansch(o: Flansch): S {
  const s = blatt(680, 'Zeichnung Lagerflansch im Schnitt');
  const k = 3.2, cy = 290, x0 = 240, x1 = x0 + 14 * k, xs = x0 + 32 * k, x2 = x0 + 45 * k;
  const r = { a: 50 * k, z: 35 * k, l: 23.5 * k, d: 17.5 * k, lk: 42.5 * k, b: 4.5 * k };
  for (const v of [-1, 1]) {
    const y = (h: number) => cy + v * h;
    schnitt(s, [[x0, y(r.a)], [x1, y(r.a)], [x1, y(r.lk + r.b)], [x0, y(r.lk + r.b)]]);
    schnitt(s, [[x0, y(r.lk - r.b)], [x1, y(r.lk - r.b)], [x1, y(r.z)], [x2, y(r.z)], [x2, y(r.d)], [xs, y(r.d)], [xs, y(r.l)], [x0, y(r.l)]]);
    linie(s, x0, y(r.lk - r.b), x0, y(r.lk + r.b));
    linie(s, x1, y(r.lk - r.b), x1, y(r.lk + r.b));
    mitte(s, x0 - 10, y(r.lk), x1 + 10, y(r.lk));
  }
  linie(s, x0, cy - r.l, x0, cy + r.l);
  linie(s, xs, cy - r.l, xs, cy + r.l);
  linie(s, x2, cy - r.d, x2, cy + r.d);
  if (o.mark) {
    achse(s, x0 - 14, cy, x2 + 14, cy);
    for (const v of [-1, 1]) {
      achse(s, x0 - 8, cy + v * r.lk, x1 + 8, cy + v * r.lk);
      flaeche(s, x1, cy + v * (r.z + 3), x1, cy + v * (r.lk - r.b));
      flaeche(s, x1, cy + v * (r.lk + r.b), x1, cy + v * r.a);
    }
  } else mitte(s, x0 - 14, cy, x2 + 14, cy);
  const R = flanschRahmen(o);
  // links: ⌀100, Lagersitz ⌀47 H7
  for (const v of [-1, 1]) hilf(s, x0 - 3, cy + v * r.a, 24, cy + v * r.a);
  massV(s, 32, cy - r.a, cy + r.a, '⌀100');
  const xl = 180;
  for (const v of [-1, 1]) hilf(s, x0 - 3, cy + v * r.l, xl - 8, cy + v * r.l);
  masslinie(s, xl, cy - r.l, xl, cy + r.l);
  const wk = indikatorBreite(R.koax), xk = 160 - wk, yk = cy - r.l - 46;
  zahl(s, xk, yk - 8, '⌀47 H7', { e: true });
  hinweislinie(s, [[xk + wk, yk + 15], [xl, yk + 15], [xl, cy - r.l]]);
  if (o.leer) platzhalter(s, xk, yk, wk); else indikator(s, xk, yk, R.koax);
  // 4 Bohrungen: Hinweislinie in Verlängerung der Masslinie ⌀9
  const xb = 214;
  for (const v of [-1, 1]) hilf(s, x0 - 3, cy - r.lk + v * r.b, xb - 7, cy - r.lk + v * r.b);
  const wp = indikatorBreite(R.pos), xp = 194 - wp, yp = 62;
  zahl(s, xp, yp - 8, '4× ⌀9');
  hinweislinie(s, [[xp + wp, yp + 15], [xb, yp + 15], [xb, cy - r.lk - r.b]]);
  hinweislinie(s, [[xb, cy - r.lk + r.b + 24], [xb, cy - r.lk + r.b]]);
  hilf(s, xb, cy - r.lk - r.b, xb, cy - r.lk + r.b);
  indikator(s, xp, yp, R.pos);
  // Planfläche: Ebenheit und Bezug A auf der Masshilfslinie
  hilf(s, x1, cy - r.a - 3, x1, 66);
  hinweislinie(s, [[322, 87], [x1, 87]]);
  indikator(s, 322, 72, R.eben);
  bezug(s, x1, 113, 'A', 'right', 12);
  // rechts: Durchgang ⌀35, Zentrieransatz ⌀70 g6, Lochkreis ⌀85 (theoretisch genau)
  for (const v of [-1, 1]) {
    hilf(s, x2 + 3, cy + v * r.d, 424, cy + v * r.d);
    hilf(s, x2 + 3, cy + v * r.z, 466, cy + v * r.z);
    hilf(s, x1 + 12, cy + v * r.lk, 546, cy + v * r.lk);
  }
  massV(s, 416, cy - r.d, cy + r.d, '⌀35', cy - 26);
  const xz = 458;
  masslinie(s, xz, cy - r.z, xz, cy + r.z);
  const xr = 474, yr = 72, wr = indikatorBreite(R.recht);
  zahl(s, xr, yr - 8, '⌀70 g6', { e: true });
  hinweislinie(s, [[xr, yr + 15], [xz, yr + 15], [xz, cy - r.z]]);
  if (o.leer) platzhalter(s, xr, yr, wr); else indikator(s, xr, yr, R.recht);
  bezug(s, xz, cy + r.z, 'B', 'down', 30);
  masslinie(s, 538, cy - r.lk, 538, cy + r.lk);
  tedMass(s, 538, cy, '⌀85');
  // Längen
  masslinie(s, x0, cy + 40, xs, cy + 40);
  zahl(s, (x0 + xs) / 2, cy + 34, '32', { anker: 'middle' });
  const y1 = cy + r.a + 40, y2 = y1 + 34;
  hilf(s, x0, cy + r.a + 3, x0, y2 + 7);
  hilf(s, x1, cy + r.a + 3, x1, y1 + 7);
  hilf(s, x2, cy + r.z + 3, x2, y2 + 7);
  massH(s, x0, x1, y1, '14');
  massH(s, x1, x2, y1, '(31)');
  massH(s, x0, x2, y2, '45');
  if (o.nr) {
    nummer(s, 322 + indikatorBreite(R.eben) + 15, 87, 1);
    nummer(s, xr + 18, yr + 45, 2);
    nummer(s, xk + 16, yk + 45, 3);
    nummer(s, xp + wp + 8, yp - 12, 4);
  }
  if (o.leer) { nummer(s, xr + 18, yr + 45, 1); nummer(s, xk + 16, yk + 45, 2); }
  schriftfeld(s, 270, 555, 'Lagerflansch', 'S355J2');
  return s;
}

// ---------- Abgesetzte Welle ----------
export type WellenNr = 1 | 2 | 3 | 4;
export interface Welle {
  /** Längen in mm: Lagersitz links, Bund, Zahnradsitz, Lagersitz rechts, Zapfen */
  l: [number, number, number, number, number];
  rahmen: Record<WellenNr, GtZeile[]>;
  /** Zahnradsitz-Länge als Hilfsmass (in Klammern) */
  hilfsmass: boolean;
  nr?: boolean;
  /** Lösungsbild: Fehler orange umrahmt (5 = Mass am Zahnradsitz) */
  falsch?: number[];
}
export function welle(o: Welle): S {
  const s = blatt(640, 'Zeichnung abgesetzte Welle');
  const T = o.l.reduce((a, b) => a + b, 0), k = 480 / T, x0 = 70, cy = 290;
  const x = o.l.reduce<number[]>((a, b) => [...a, a[a.length - 1] + b * k], [x0]);
  const d = [25, 34, 30, 25, 18].map((v) => (v / 2) * k);
  const pts: P[] = [];
  d.forEach((r, i) => pts.push([x[i], cy - r], [x[i + 1], cy - r]));
  [...d].reverse().forEach((r, j) => { const i = 4 - j; pts.push([x[i + 1], cy + r], [x[i], cy + r]); });
  poly(s, pts, '#eef2f7');
  // Absatzkanten über den ganzen grösseren Durchmesser
  for (let i = 1; i < 5; i++) { const r = Math.max(d[i - 1], d[i]); linie(s, x[i], cy - r, x[i], cy + r); }
  mitte(s, x0 - 14, cy, x[5] + 14, cy);
  const dm = (xm: number, r: number, yo: number) => {
    masslinie(s, xm, cy - r, xm, cy + r);
    hilf(s, xm, cy - r, xm, yo);
  };
  const R = o.rahmen, B = (n: WellenNr) => indikatorBreite(R[n]);
  // Lagersitz links: Mass, Zylindrizität (1), Bezug A
  const xa = x[1] - 34, ys = 196;
  dm(xa, d[0], ys);
  hilf(s, xa - 90, ys, xa, ys);
  zahl(s, xa - 4, ys - 6, '⌀25 k6', { e: true, anker: 'end' });
  const x1r = Math.max(24, x[1] - 40 - B(1)), y1 = 92;
  hinweislinie(s, [[x1r + B(1), y1 + 15], [x[1] - 13, y1 + 15], [x[1] - 13, cy - d[0]]]);
  indikator(s, x1r, y1, R[1]);
  bezug(s, xa, cy + d[0], 'A', 'down', 22);
  // Bund ⌀34
  const xbu = (x[1] + x[2]) / 2;
  dm(xbu, d[1], 172);
  hilf(s, xbu, 172, xbu + 34, 172);
  zahl(s, xbu + 3, 166, '⌀34');
  // Zahnradsitz: Lauf (2), Mass
  const xm = x[3] - 26, x2l = x[2] + 34, x2r = x2l + 22;
  dm(xm, d[2], ys);
  hilf(s, xm - 66, ys, xm, ys);
  zahl(s, xm - 4, ys - 6, '⌀30 k6', { anker: 'end' });
  hinweislinie(s, [[x2r, y1 + 15], [x2l, y1 + 15], [x2l, cy - d[2]]]);
  indikator(s, x2r, y1, R[2]);
  // Lagersitz rechts
  const xb = x[3] + 34;
  dm(xb, d[3], ys);
  hilf(s, xb, ys, xb + 88, ys);
  zahl(s, xb + 4, ys - 6, '⌀25 k6', { e: true });
  bezug(s, xb, cy + d[3], 'B', 'down', 22);
  // Zapfen ⌀18 h6: Koaxialität (3) in Verlängerung der Masslinie
  const xz = x[5] + 34;
  for (const v of [-1, 1]) hilf(s, x[5] + 3, cy + v * d[4], xz + 8, cy + v * d[4]);
  masslinie(s, xz, cy - d[4], xz, cy + d[4]);
  const x3r = xz - 18 - B(3);
  hinweislinie(s, [[x3r + B(3), y1 + 15], [xz, y1 + 15], [xz, cy - d[4]]]);
  indikator(s, x3r, y1, R[3]);
  zahl(s, x3r, y1 - 8, '⌀18 h6');
  // Schulter am Bund: Planlauf (4) auf der Masshilfslinie
  const y4 = 396, x4r = x[2] + 26;
  hinweislinie(s, [[x4r, y4 + 15], [x[2], y4 + 15]]);
  indikator(s, x4r, y4, R[4]);
  // Längen
  const yl = 470, yg = 508;
  x.forEach((v, i) => {
    const r = i === 0 ? d[0] : i === 5 ? d[4] : Math.max(d[i - 1], d[i]);
    hilf(s, v, cy + r + 3, v, (i === 0 || i === 5 ? yg : yl) + 7);
  });
  o.l.forEach((l, i) => {
    if (i === 1 && l * k < 26) { // schmaler Bund: Pfeile von aussen auf eigener Höhe
      massH(s, x[1], x[2], yl - 34, String(l));
      hilf(s, x[1], yl - 34, x[2], yl - 34);
    } else massH(s, x[i], x[i + 1], yl, i === 2 && o.hilfsmass ? `(${l})` : String(l));
  });
  massH(s, x0, x[5], yg, String(T));
  const xn5 = (x[2] + x[3]) / 2 + 34;
  if (o.nr) {
    nummer(s, x1r + B(1) / 2, y1 - 16, 1);
    nummer(s, x2r + B(2) / 2, y1 - 16, 2);
    nummer(s, x3r + B(3) - 12, y1 - 16, 3);
    nummer(s, x4r + 18, y4 - 16, 4);
    nummer(s, xn5, yl - 14, 5);
  }
  const um = (a: number, b: number, w: number, h: number) => s.append(el('rect', { x: a - 4, y: b - 4, width: w + 8, height: h + 8, fill: 'none', stroke: C.V, 'stroke-width': 3 }));
  for (const f of o.falsch ?? []) {
    if (f === 1) um(x1r, y1, B(1), 30);
    if (f === 2) um(x2r, y1, B(2), 30);
    if (f === 3) um(x3r, y1, B(3), 30);
    if (f === 4) um(x4r, y4, B(4), 30);
    if (f === 5) um((x[2] + x[3]) / 2 - 18, yl - 24, 36, 20);
  }
  schriftfeld(s, 290, 540, 'Welle', 'C45E');
  return s;
}

// ---------- Konsole ----------
export interface Konsole {
  L: number; h: number; tP: string; tR: string; tB: string;
  nr?: boolean;
  /** Lösungsbild: Zone der Position vergrössert eingezeichnet */
  zone?: boolean;
  /** Fläche ohne eigene Angabe (rechte Stirnfläche) orange */
  stirn?: boolean;
}
/** Konsole im Schnitt: Grundplatte L × 16, Wand 18 × 64, Bohrung ⌀12 H7 in der Wand, Achse auf der Höhe [h]. */
export function konsole(o: Konsole): S {
  const s = blatt(620, 'Zeichnung Konsole im Schnitt');
  const k = Math.min(350 / o.L, 4.2), x0 = 170, yb = 370;
  const X = (v: number) => x0 + v * k, Y = (v: number) => yb - v * k;
  const yh = Y(o.h), r = 6 * k;
  schnitt(s, [[X(0), Y(64)], [X(18), Y(64)], [X(18), yh - r], [X(0), yh - r]]);
  schnitt(s, [[X(0), yh + r], [X(18), yh + r], [X(18), Y(16)], [X(o.L), Y(16)], [X(o.L), yb], [X(0), yb]]);
  linie(s, X(0), yh - r, X(0), yh + r);
  linie(s, X(18), yh - r, X(18), yh + r);
  if (o.zone) {
    s.append(el('rect', { x: X(0) - 16, y: yh - 7, width: 18 * k + 32, height: 14, fill: C.V, 'fill-opacity': 0.35, stroke: C.V, 'stroke-width': 1.6 }));
    mitte(s, X(0) - 24, yh, X(18) + 30, yh);
    txt(s, X(18) + 78, yh - 14, `Zone ${o.tP}`, { 'font-size': SCHRIFT, fill: C.V });
    hilf(s, X(18) + 74, yh - 18, X(18) + 12, yh - 3);
  } else mitte(s, X(0) - 12, yh, X(18) + 14, yh);
  // Höhe der Achse, theoretisch genau
  const xt = X(0) - 34;
  hilf(s, X(0) - 14, yh, xt - 8, yh);
  hilf(s, X(0) - 3, yb, 44, yb);
  masslinie(s, xt, yh, xt, yb);
  tedMass(s, xt, (yh + yb) / 2, String(o.h));
  // Gesamthöhe
  hilf(s, X(0) - 3, Y(64), 44, Y(64));
  massV(s, 52, Y(64), yb, '64');
  // Bohrung ⌀12 H7 mit Position (1): Verlängerung der Masslinie, rechts der Wand
  const xb = X(18) + 40, zp: GtZeile[] = [{ sym: 'position', zone: '', wert: o.tP, mod: [], bezug: ['A', '', ''] }];
  for (const v of [-1, 1]) hilf(s, X(18) + 3, yh + v * r, xb + 8, yh + v * r);
  masslinie(s, xb, yh - r, xb, yh + r);
  const xp = xb + 26, yp = Y(64) - 30;
  zahl(s, xp, yp - 8, '⌀12 H7', { e: true });
  hinweislinie(s, [[xp, yp + 15], [xb, yp + 15], [xb, yh - r]]);
  indikator(s, xp, yp, zp);
  // Rechtwinkligkeit (2) und Bezug B an der linken Anschlagfläche: Masshilfslinie nach oben
  const zr: GtZeile[] = [{ sym: 'rechtwinkligkeit', zone: '', wert: o.tR, mod: [], bezug: ['A', '', ''] }];
  const wr = indikatorBreite(zr), yr = Y(64) - 62;
  hilf(s, X(0), Y(64) - 3, X(0), yr - 34);
  hinweislinie(s, [[X(0) - 28, yr + 15], [X(0), yr + 15]]);
  indikator(s, X(0) - 28 - wr, yr, zr);
  bezug(s, X(0), yr - 20, 'B', 'left', 14);
  // Parallelität (3) auf der Oberseite der Grundplatte
  const zl: GtZeile[] = [{ sym: 'parallelitaet', zone: '', wert: o.tB, mod: [], bezug: ['A', '', ''] }];
  const wl = indikatorBreite(zl), xl = X(o.L) - wl + 40, yl = Y(16) - 84;
  hinweislinie(s, [[xl, yl + 15], [xl - 24, yl + 15], [xl - 24, Y(16)]]);
  indikator(s, xl, yl, zl);
  // Dicke der Grundplatte
  hilf(s, X(o.L) + 3, Y(16), X(o.L) + 40, Y(16));
  hilf(s, X(o.L) + 3, yb, X(o.L) + 40, yb);
  massV(s, X(o.L) + 32, Y(16), yb, '16');
  // Auflage: Ebenheit (4) und Bezug A
  const xe = X(o.L) - 100;
  hinweislinie(s, [[xe + 24, yb + 45], [xe, yb + 45], [xe, yb]]);
  const ze: GtZeile[] = [{ sym: 'ebenheit', zone: '', wert: '0,02', mod: [], bezug: ['', '', ''] }];
  indikator(s, xe + 24, yb + 30, ze);
  bezug(s, X(0) + 150, yb, 'A', 'down', 22);
  // Längen
  const yg = yb + 104;
  hilf(s, X(0), yb + 3, X(0), yg + 7);
  hilf(s, X(o.L), yb + 3, X(o.L), yg + 7);
  const yw = Y(64) - 28;
  hilf(s, X(18), Y(64) - 3, X(18), yw - 7);
  massH(s, X(0), X(18), yw, '18');
  massH(s, X(0), X(o.L), yg, String(o.L));
  if (o.stirn) flaeche(s, X(o.L), Y(16) + 4, X(o.L), yb - 4);
  if (o.nr) {
    nummer(s, xp + indikatorBreite(zp) + 15, yp + 15, 1);
    nummer(s, X(0) - 28 - wr - 15, yr + 15, 2);
    nummer(s, xl + wl + 15, yl + 15, 3);
    nummer(s, xe + 24 + indikatorBreite(ze) + 15, yb + 45, 4);
  }
  schriftfeld(s, 290, 500, 'Konsole', 'S235JR');
  return s;
}

// ---------- Lagerbuchse mit Bund (Lösungsskizze) ----------
export function buchse(o: { tK: string; tR: string; L: number }): S {
  const s = blatt(570, 'Lösungsskizze Lagerbuchse mit Bund');
  const k = 200 / o.L, cy = 235, x0 = 230, xb = x0 + 5 * k, x1 = x0 + o.L * k;
  const rb = 18 * k, ra = 14 * k, ri = 10 * k;
  for (const v of [-1, 1]) schnitt(s, [[x0, cy + v * rb], [xb, cy + v * rb], [xb, cy + v * ra], [x1, cy + v * ra], [x1, cy + v * ri], [x0, cy + v * ri]]);
  linie(s, x0, cy - ri, x0, cy + ri);
  linie(s, x1, cy - ri, x1, cy + ri);
  mitte(s, x0 - 14, cy, x1 + 14, cy);
  // Bund ⌀36 und Bohrung ⌀20 H7 mit Bezug A links
  for (const v of [-1, 1]) { hilf(s, x0 - 3, cy + v * rb, 92, cy + v * rb); hilf(s, x0 - 3, cy + v * ri, 158, cy + v * ri); hilf(s, x1 + 3, cy + v * ra, x1 + 48, cy + v * ra); }
  massV(s, 100, cy - rb, cy + rb, '⌀36');
  masslinie(s, 166, cy - ri, 166, cy + ri);
  txt(s, 160, cy, '⌀20 H7', { 'font-size': SCHRIFT, fill: C.L, 'text-anchor': 'middle', transform: `rotate(-90 160 ${cy})` });
  bezug(s, 166, cy + ri, 'A', 'down', 10);
  // Aussendurchmesser ⌀28 r6: Koaxialität in Verlängerung der Masslinie
  const xm = x1 + 40;
  masslinie(s, xm, cy - ra, xm, cy + ra);
  const zk: GtZeile[] = [{ sym: 'koaxialitaet', zone: '⌀', wert: o.tK, mod: [], bezug: ['A', '', ''] }];
  hinweislinie(s, [[xm + 16, 73], [xm, 73], [xm, cy - ra]]);
  indikator(s, xm + 16, 58, zk);
  zahl(s, xm + 16, 50, '⌀28 r6');
  // Anlagefläche am Bund: Rechtwinkligkeit auf der Masshilfslinie
  const zr: GtZeile[] = [{ sym: 'rechtwinkligkeit', zone: '', wert: o.tR, mod: [], bezug: ['A', '', ''] }];
  hilf(s, xb, cy - rb - 3, xb, 50);
  hinweislinie(s, [[xb + 28, 73], [xb, 73]]);
  indikator(s, xb + 28, 58, zr);
  hilf(s, x0, cy + rb + 3, x0, cy + rb + 74);
  hilf(s, xb, cy + rb + 3, xb, cy + rb + 40);
  hilf(s, x1, cy + ra + 3, x1, cy + rb + 74);
  massH(s, x0, xb, cy + rb + 33, '5');
  massH(s, x0, x1, cy + rb + 67, String(o.L));
  schriftfeld(s, 290, cy + rb + 90, 'Lagerbuchse', 'CuSn8');
  return s;
}
