// Stufenlose Getriebe und Hauptspindel-Antrieb. Eigene, vereinfachte Zeichnungen (keine Buchbilder).
// Breitkeilriemen-Getriebe, Reibrad-Getriebe, Leistungskennlinie, Spindelantrieb, Blockbild Getriebemotor.
// Wirksame Durchmesser und Verstellweg blau, Drehzahl und Leistung orange, Drehmoment grün.
import { C, blatt, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { welleBalken } from '../../../core/draw/getriebe';
import { fmt } from '../../../core/zahl';

type S = SVGSVGElement;
const FS = 21; // am Handy mindestens 9 px
const RIEMEN = '#b07a45', RIEMEN_R = '#6e4a22';
const MOTOR = '#cfe3c8', MOTOR_R = '#4c7a3f';

const poly = (s: S | SVGGElement, p: [number, number][], fill: string, stroke: string, sw = 1.4) =>
  s.append(el('polygon', { points: p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '), fill, stroke, 'stroke-width': sw }));
const rect = (s: S | SVGGElement, x: number, y: number, w: number, h: number, fill: string, stroke: string, sw = 1.4) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke, 'stroke-width': sw }));
const kreis = (s: S, cx: number, cy: number, r: number, a: Record<string, string | number>) => s.append(el('circle', { cx, cy, r, ...a }));

// ---------- Breitkeilriemen-Getriebe ----------
const TAN = Math.tan((12 * Math.PI) / 180); // Schräge der Kegelscheiben
const RA = 88; // Aussenradius der Kegelscheiben im Bild
const BREITE = 40; // Riemenbreite

/** Kegelscheibenpaar im Schnitt. r = wirksamer Radius: je enger die Scheiben, desto weiter aussen läuft der Riemen. */
function kegelpaar(s: S, xm: number, y: number, r: number) {
  const g = BREITE / 2 - r * TAN; // halber Scheibenabstand an der Achse
  for (const k of [-1, 1]) {
    const xi = xm + k * g, xa = xi + k * RA * TAN, xr = xa + k * 9;
    poly(s, [[xi, y], [xa, y - RA], [xr, y - RA], [xr, y + RA], [xa, y + RA]], C.STAHL, C.STAHLRAND);
  }
  const b = (d: number) => BREITE / 2 + d * TAN;
  for (const k of [-1, 1])
    poly(s, [[xm - b(8), y + k * (r + 8)], [xm + b(8), y + k * (r + 8)], [xm + b(-8), y + k * (r - 8)], [xm - b(-8), y + k * (r - 8)]], RIEMEN, RIEMEN_R);
}

/**
 * Breitkeilriemen-Getriebe: links im Schnitt, rechts von vorne. Antrieb unten (d1), Abtrieb oben (d2), d in mm (80 bis 200).
 * masse: Durchmesser anschreiben.
 */
export function breitkeil(d1: number, d2: number, o: { masse?: boolean } = {}): S {
  const s = blatt(440, 'Breitkeilriemen-Getriebe im Schnitt und von vorne');
  const Y1 = 314, Y2 = 114, XM = 180, XV = 440, k = 0.4;
  const r1 = d1 * k, r2 = d2 * k;
  rect(s, XM - BREITE / 2, Y2, BREITE, Y1 - Y2, '#d9b48c', RIEMEN_R, 1); // Riemen hinter den Scheiben
  welleBalken(s, 20, 290, Y2, 9);
  welleBalken(s, 20, 290, Y1, 9);
  kegelpaar(s, XM, Y2, r2);
  kegelpaar(s, XM, Y1, r1);
  mittellinie(s, 10, Y2, 300, Y2);
  mittellinie(s, 10, Y1, 300, Y1);
  txt(s, 14, Y2 - 20, 'Abtrieb', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  txt(s, 14, Y1 - 20, 'Antrieb', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  // Verstellweg der Antriebsscheiben
  line(s, XM, 422, XM + 50, 422, { stroke: C.L, 'stroke-width': 3.5, 'marker-end': ref(s, 'L') });
  line(s, XM, 422, XM - 50, 422, { stroke: C.L, 'stroke-width': 3.5, 'marker-end': ref(s, 'L') });
  txt(s, XM + 62, 429, 'Scheibenabstand', { 'font-size': FS, fill: C.L });
  // Ansicht von vorne
  for (const y of [Y1, Y2]) kreis(s, XV, y, RA, { fill: '#e3eefa', stroke: C.STAHLRAND, 'stroke-width': 1.4 });
  const ny = (r2 - r1) / (Y1 - Y2), nx = Math.sqrt(1 - ny * ny);
  const P = (y: number, r: number, q: number) => `${(XV + q * r * nx).toFixed(1)},${(y + r * ny).toFixed(1)}`;
  s.append(el('path', {
    d: `M${P(Y2, r2, 1)} L${P(Y1, r1, 1)} A${r1},${r1} 0 ${r1 > r2 ? 1 : 0} 1 ${P(Y1, r1, -1)} L${P(Y2, r2, -1)} A${r2},${r2} 0 ${r2 > r1 ? 1 : 0} 1 ${P(Y2, r2, 1)}z`,
    fill: 'none', stroke: RIEMEN, 'stroke-width': 9, 'stroke-linejoin': 'round',
  }));
  for (const [y, r] of [[Y1, r1], [Y2, r2]]) {
    kreis(s, XV, y, r, { fill: 'none', stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '7 4' });
    kreis(s, XV, y, 9, { fill: '#cfd6de', stroke: '#59636e', 'stroke-width': 1.4 });
  }
  const lab = (n: number, d: number) => (o.masse ? `d_${n} = ${d}` : `d_${n}`);
  txt(s, 538, Y2 + 7, lab(2, d2), { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  txt(s, 538, Y1 + 7, lab(1, d1), { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  return s;
}

// ---------- Reibrad-Getriebe ----------
/**
 * Reibrad-Getriebe: links im Schnitt, rechts die wirksamen Kreise. d1 (80 bis 240 mm) ändert sich, d2 (150 bis 200 mm) bleibt.
 * Die Motorachse steht leicht schräg. So berührt die Kegelscheibe den Reibring nur unten.
 */
export function reibrad(d1: number, d2: number, o: { masse?: boolean; geist?: [number, number] } = {}): S {
  const s = blatt(350, 'Reibrad-Getriebe im Schnitt und wirksame Kreise');
  const k = 0.344, YC = 250, XK = 150, XV = 530, RS = 92, DELTA = 8;
  const r1 = d1 * k, r2 = d2 * k, ya = YC - r2, ym = YC - r1;
  // Antrieb: Motor mit Kegelscheibe, um die Berührlinie gekippt
  const g = el('g', { transform: `rotate(${DELTA} ${XK} ${ym})` });
  const sn = Math.sin((DELTA * Math.PI) / 180) * RS, cs = Math.cos((DELTA * Math.PI) / 180) * RS;
  rect(g, XK + 10, ym - 8, 80, 16, '#cfd6de', '#59636e', 1);
  poly(g, [[XK, ym], [XK + sn, ym - cs], [XK + sn + 11, ym - cs], [XK + sn + 11, ym + cs], [XK + sn, ym + cs]], C.STAHL, C.STAHLRAND);
  rect(g, XK + 66, ym - 38, 110, 76, MOTOR, MOTOR_R);
  for (let x = XK + 73; x < XK + 98; x += 7) g.append(el('line', { x1: x, y1: ym - 34, x2: x, y2: ym + 34, stroke: MOTOR_R, 'stroke-width': 0.8 }));
  s.append(g);
  txt(s, XK + 133, ym + 25, 'Motor', { 'font-size': FS, 'text-anchor': 'middle', fill: '#2f5a24' });
  // Verstellweg
  line(s, 362, 190, 362, 132, { stroke: C.L, 'stroke-width': 3.5, 'marker-end': ref(s, 'L') });
  line(s, 362, 190, 362, 248, { stroke: C.L, 'stroke-width': 3.5, 'marker-end': ref(s, 'L') });
  txt(s, 362, 112, 'verstellen', { 'font-size': FS, fill: C.L, 'text-anchor': 'middle' });
  // Abtrieb mit Reibring
  welleBalken(s, 14, 112, ya, 9);
  rect(s, 112, ya - r2 - 9, 22, 2 * r2 + 18, '#cfd6de', '#59636e');
  for (const q of [-1, 1]) rect(s, 134, ya + q * r2 - 8, 16, 16, RIEMEN, RIEMEN_R);
  mittellinie(s, 6, ya, 130, ya);
  txt(s, 10, ya - 20, 'Abtrieb', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  txt(s, 10, 320, 'Reibring', { 'font-size': FS, fill: RIEMEN_R });
  line(s, 70, 301, 138, YC + 6, { stroke: RIEMEN_R });
  kreis(s, XK, YC, 5, { fill: C.F });
  // Wirksame Kreise: berühren sich unten
  for (const d of o.geist ?? []) kreis(s, XV, YC - d * k, d * k, { fill: 'none', stroke: C.GRAU, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' });
  kreis(s, XV, ya, r2, { fill: 'none', stroke: RIEMEN, 'stroke-width': 5 });
  kreis(s, XV, ym, r1, { fill: 'none', stroke: C.L, 'stroke-width': 3 });
  kreis(s, XV, YC, 5, { fill: C.F });
  txt(s, XV, 288, o.masse ? `d_1 = ${d1}` : 'd_1 verstellbar', { 'font-size': FS, fill: C.L, 'font-weight': 600, 'text-anchor': 'middle' });
  txt(s, XV, 318, o.masse ? `d_2 = ${d2}` : 'd_2 fest', { 'font-size': FS, fill: RIEMEN_R, 'font-weight': 600, 'text-anchor': 'middle' });
  return s;
}

// ---------- Hauptspindel-Antrieb ----------
export interface Kenn { P: number; nE: number; nM: number; nX: number }

/** Leistungskennlinie: P steigt bis zur Eckdrehzahl nE und bleibt dann gleich. moment: M über n grün dazu. */
export function kennlinieP(p: Kenn, o: { moment?: boolean; mitte?: boolean } = {}): S {
  const s = blatt(350, 'Leistungskennlinie eines Hauptspindelmotors');
  const X0 = 74, Y0 = 280, W = 490, H = 190;
  const x = (n: number) => X0 + (n / p.nX) * W, yP = Y0 - H;
  rect(s, X0, yP, x(p.nE) - X0, H, '#eaf2fb', 'none', 0);
  line(s, X0, Y0, X0 + W + 46, Y0, { 'stroke-width': 2 });
  line(s, X0, Y0, X0, 34, { 'stroke-width': 2 });
  poly(s, [[X0 + W + 56, Y0], [X0 + W + 44, Y0 - 5], [X0 + W + 44, Y0 + 5]], C.INK, C.INK, 0);
  poly(s, [[X0, 24], [X0 - 5, 36], [X0 + 5, 36]], C.INK, C.INK, 0);
  for (const n of [p.nE, ...(o.mitte ? [p.nM] : []), p.nX]) line(s, x(n), yP - 10, x(n), Y0 + 6, { 'stroke-dasharray': '6 5', stroke: C.GRAU });
  if (o.moment) {
    const ym = (n: number) => Y0 - (n <= p.nE ? 1 : p.nE / n) * H * 0.8;
    let d = `M${X0},${ym(0)}`;
    for (let i = 0; i <= 60; i++) {
      const n = p.nE + ((p.nX - p.nE) * i) / 60;
      d += ` L${x(n).toFixed(1)},${ym(n).toFixed(1)}`;
    }
    s.append(el('path', { d, fill: 'none', stroke: C.M, 'stroke-width': 3.5 }));
    const nT = o.mitte ? p.nM : p.nX * 0.36; // mit Hilfslinie bei nM rechts davon anschreiben
    txt(s, x(nT) + (o.mitte ? 10 : 0), ym(o.mitte ? nT : p.nX * 0.3) - 14, 'Drehmoment M', { 'font-size': FS, fill: C.M, 'font-weight': 600 });
  }
  s.append(el('path', { d: `M${X0},${Y0} L${x(p.nE)},${yP} L${x(p.nX)},${yP}`, fill: 'none', stroke: C.V, 'stroke-width': 4 }));
  txt(s, x(p.nX * 0.4), yP - 14, `P = ${fmt(p.P)} kW`, { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  txt(s, X0 + 14, 42, o.moment ? 'P, M' : 'Leistung P', { 'font-size': FS });
  txt(s, X0 - 8, Y0 + 28, '0', { 'font-size': FS, 'text-anchor': 'middle' });
  txt(s, x(p.nE), Y0 + 28, String(p.nE), { 'font-size': FS, 'text-anchor': 'middle' });
  if (o.mitte) txt(s, x(p.nM), Y0 + 28, String(p.nM), { 'font-size': FS, 'text-anchor': 'middle' });
  txt(s, x(p.nX), Y0 + 28, String(p.nX), { 'font-size': FS, 'text-anchor': 'middle' });
  txt(s, 630, Y0 + 58, 'Drehzahl n in 1/min', { 'font-size': FS, 'text-anchor': 'end' });
  return s;
}

/** Hauptspindel-Antrieb: Motor unten, Zahnriemen links, Arbeitsspindel mit Spannfutter oben. i = Übersetzung des Zahnriemens. */
export function spindelantrieb(i: number): S {
  const s = blatt(390, 'Hauptspindel-Antrieb einer Drehmaschine mit Zahnriemen');
  const YS = 112, YM = 290, rM = 24, rS = Math.min(rM * i, 96);
  rect(s, 60, YS - rS, 52, YM - YS + rS + rM, RIEMEN, RIEMEN_R);
  for (let y = YS - rS + 9; y < YM + rM; y += 9) line(s, 60, y, 112, y, { stroke: RIEMEN_R, 'stroke-width': 0.8 });
  rect(s, 112, YS - 8, 66, 16, '#cfd6de', '#59636e');
  rect(s, 178, YS - 26, 250, 52, C.STAHL, C.STAHLRAND);
  for (const x of [184, 378]) for (const q of [-1, 1]) {
    rect(s, x, YS + (q < 0 ? -50 : 26), 44, 24, '#fff', C.INK);
    line(s, x + 14, YS + q * 38, x + 30, YS + q * 38);
    line(s, x + 22, YS + q * 38 - 8, x + 22, YS + q * 38 + 8);
  }
  rect(s, 428, YS - 60, 40, 120, '#b9c2cc', '#59636e');
  for (const q of [-1, 1]) rect(s, 468, YS + q * 34 - 12, 22, 24, '#8e99a5', '#59636e');
  rect(s, 112, YM - 8, 50, 16, '#cfd6de', '#59636e');
  rect(s, 162, YM - 46, 260, 92, MOTOR, MOTOR_R);
  for (let x = 170; x < 206; x += 8) line(s, x, YM - 42, x, YM + 42, { stroke: MOTOR_R, 'stroke-width': 0.8 });
  mittellinie(s, 46, YS, 520, YS);
  mittellinie(s, 46, YM, 440, YM);
  txt(s, 312, YM - 14, 'Motor', { 'font-size': FS, 'text-anchor': 'middle', fill: '#2f5a24' });
  txt(s, 303, YS - 36, 'Spindel', { 'font-size': FS, 'text-anchor': 'middle', fill: C.STAHLRAND });
  txt(s, 504, YS - 14, 'n_S, M_S', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  txt(s, 446, YM + 7, 'n_M, M_M', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  txt(s, 130, 212, `Zahnriemen, i = ${fmt(i)}`, { 'font-size': FS, fill: RIEMEN_R, 'font-weight': 600 });
  return s;
}

/** Blockbild: Motor → Getriebe (?) → Abtrieb. */
export function getriebeBlock(n1: number, iGes: number): S {
  const s = blatt(220, 'Getriebemotor als Blockbild');
  rect(s, 20, 66, 130, 80, MOTOR, MOTOR_R);
  txt(s, 85, 113, 'Motor', { 'font-size': FS, 'text-anchor': 'middle', fill: '#2f5a24' });
  welleBalken(s, 150, 236, 106, 8);
  rect(s, 236, 30, 190, 152, '#e3eefa', C.STAHLRAND, 2);
  txt(s, 331, 64, 'Getriebe', { 'font-size': FS, 'text-anchor': 'middle' });
  txt(s, 331, 108, '? Stufen', { 'font-size': 26, 'text-anchor': 'middle', 'font-weight': 700, fill: C.STAHLRAND });
  txt(s, 331, 150, `i_ges = ${iGes}`, { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600 });
  welleBalken(s, 426, 620, 106, 12);
  txt(s, 20, 178, `n_1 = ${n1} /min`, { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  txt(s, 446, 82, 'Abtrieb n_2', { 'font-size': FS, fill: C.V, 'font-weight': 600 });
  return s;
}
