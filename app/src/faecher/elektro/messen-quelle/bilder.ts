// Bilder zu Brückenschaltung, Widerstandsmessung und Spannungsquelle. Eigene Zeichnungen,
// Aufbau und Pfeilrichtungen nach Fachkunde Elektrotechnik S. 54–59. Spannung blau, Strom grün, Teilstrom bei einer Verzweigung magenta
// (wie im Kapitel Parallelschaltung).
import { C, blatt, el, line, ref, strichpunkt, txt } from '../../../core/draw/svg';

const D = { 'stroke-width': 2 };
const F = 22;
type Farbe = 'F' | 'M' | 'L';

const T = (s: SVGSVGElement, x: number, y: number, t: string, a: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': F, ...a });
const name = (s: SVGSVGElement, x: number, y: number, t: string, farbe: Farbe, anker = 'start') => T(s, x, y, t, { fill: C[farbe], 'font-weight': 600, 'text-anchor': anker });
const pfeil = (s: SVGSVGElement, farbe: Farbe, x1: number, y1: number, x2: number, y2: number) =>
  line(s, x1, y1, x2, y2, { stroke: C[farbe], 'stroke-width': 3, 'marker-end': ref(s, farbe) });
const punkt = (s: SVGSVGElement, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 4.5, fill: C.INK }));
const kreis = (s: SVGSVGElement, x: number, y: number, r: number, t = '') => {
  s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  if (t) T(s, x, y + 8, t, { 'text-anchor': 'middle', 'font-weight': 600 });
};
const rV = (s: SVGSVGElement, x: number, y1: number, y2: number) => s.append(el('rect', { x: x - 14, y: y1, width: 28, height: y2 - y1, rx: 2, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
/** Generator (Gleichspannung) links, + oben. */
function gen(s: SVGSVGElement, x: number, ym: number) {
  s.append(el('rect', { x: x - 26, y: ym - 28, width: 52, height: 56, rx: 4, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  T(s, x, ym + 8, 'G', { 'text-anchor': 'middle', 'font-weight': 600 });
  T(s, x + 10, ym - 36, '+', { 'font-weight': 600 });
  T(s, x + 10, ym + 50, '−', { 'font-weight': 600 });
}

/** Brückenschaltung: links R_1 und R_2, rechts R_3 und R_4, Spannungsmesser zwischen A und B. r = Werte unter den Namen. */
export function bruecke(o: { r?: (string | undefined)[]; namen?: string[]; U?: string; uab?: string; ntc?: boolean; teil?: boolean } = {}) {
  const s = blatt(370, 'Brückenschaltung');
  const n = o.namen ?? ['R_1', 'R_2', 'R_3', 'R_4'], r = o.r ?? [];
  const XG = 50, XL = 250, XR = 470, YT = 30, YB = 340, YM = 185;
  line(s, XG, YT, XR, YT, D); line(s, XG, YB, XR, YB, D); line(s, XG, YT, XG, YB, D);
  gen(s, XG, YM);
  line(s, XL, YM, XR, YM, D);
  for (const x of [XL, XR]) line(s, x, YT, x, YB, D);
  punkt(s, XL, YT); punkt(s, XL, YB); punkt(s, XL, YM); punkt(s, XR, YM);
  ([[XL, 72], [XL, 228], [XR, 72], [XR, 228]] as const).forEach(([x, y], k) => {
    rV(s, x, y, y + 66);
    T(s, x - 24, y + 28, n[k], { 'text-anchor': 'end', 'font-weight': 600 });
    if (r[k]) T(s, x - 24, y + 54, r[k]!, { 'text-anchor': 'end' });
    if (o.teil !== false) {
      pfeil(s, 'L', x + 30, y - 4, x + 30, y + 70);
      name(s, x + 40, y + 40, `U_${k + 1}`, 'L');
    }
  });
  if (o.ntc) { // Heissleiter: schräge Linie mit Fuss und Zeichen für die Temperatur
    line(s, XR - 24, 312, XR + 20, 222, { 'stroke-width': 2 });
    line(s, XR - 38, 312, XR - 24, 312, { 'stroke-width': 2 });
    T(s, XR - 44, 320, 'ϑ', { 'text-anchor': 'end' });
  }
  kreis(s, 360, YM, 23, 'V');
  T(s, XL - 12, YM - 8, 'A', { 'text-anchor': 'end', 'font-weight': 600 });
  T(s, XR + 12, YM - 8, 'B', { 'font-weight': 600 });
  pfeil(s, 'L', 320, YM + 34, 402, YM + 34);
  name(s, 362, YM - 32, o.uab ?? 'U_AB', 'L', 'middle');
  pfeil(s, 'L', 100, 44, 100, 326);
  name(s, 110, YM + 8, o.U ?? 'U', 'L');
  return s;
}

/** Widerstand messen. art: Spannungsfehlerschaltung (V vor dem Strommesser) oder Stromfehlerschaltung (V nach dem Strommesser). */
export function messen(art: 'spannung' | 'strom', o: { U?: string; I?: string; RiA?: string; RiV?: string; R?: string; ohneFehler?: boolean } = {}) {
  const s = blatt(350, art === 'spannung' ? 'Messschaltung mit Spannungsmesser vor dem Strommesser' : 'Messschaltung mit Spannungsmesser nach dem Strommesser');
  const XG = 50, XR = 520, YT = 100, YB = 320, YM = 210;
  line(s, XG, YT, XR, YT, D); line(s, XG, YB, XR, YB, D); line(s, XG, YT, XG, YB, D); line(s, XR, YT, XR, YB, D);
  gen(s, XG, YM);
  rV(s, XR, 172, 248);
  T(s, XR + 24, o.R ? 206 : 218, 'R', { 'font-weight': 600 });
  if (o.R) T(s, XR + 24, 234, o.R);
  const XV = art === 'spannung' ? 220 : 330, XA = art === 'spannung' ? 370 : 180;
  line(s, XV, YT, XV, YB, D); punkt(s, XV, YT); punkt(s, XV, YB);
  kreis(s, XV, YM, 25, 'V'); kreis(s, XA, YT, 25, 'A');
  T(s, XV - 34, YM + 8, o.RiV ?? 'R_iV', { 'text-anchor': 'end' });
  T(s, XA, YT + 52, o.RiA ?? 'R_iA', { 'text-anchor': 'middle' });
  pfeil(s, 'L', XV + 40, 150, XV + 40, 285);
  name(s, XV + 50, 225, o.U ?? 'U', 'L');
  if (art === 'spannung') {
    pfeil(s, 'M', 420, YT - 16, 490, YT - 16);
    name(s, 455, YT - 28, o.I ?? 'I', 'M', 'middle');
    if (!o.ohneFehler) {
      pfeil(s, 'L', 335, YT - 38, 405, YT - 38);
      name(s, 330, YT - 34, 'U_iA', 'L', 'end');
      pfeil(s, 'M', 95, YT - 16, 165, YT - 16);
      name(s, 130, YT - 28, 'I + I_iV', 'M', 'middle');
    }
  } else {
    pfeil(s, 'M', 225, YT - 16, 295, YT - 16);
    name(s, 260, YT - 28, o.I ?? 'I', 'M', 'middle');
    if (!o.ohneFehler) {
      pfeil(s, 'F', XV - 16, 118, XV - 16, 172);
      name(s, XV - 26, 152, 'I_iV', 'F', 'end');
      pfeil(s, 'F', 395, YT - 16, 465, YT - 16);
      name(s, 430, YT - 28, 'I − I_iV', 'F', 'middle');
    }
  }
  return s;
}

/** Ersatzschaltbild: ideale Quelle U_0 mit Innenwiderstand R_i in Reihe (gestrichelter Rahmen), rechts die Last R_L. */
export function ersatzquelle(o: { U0?: string; Ri?: string; RL?: string; U?: string; I?: string; Ui?: string } = {}) {
  const s = blatt(350, 'Ersatzschaltbild einer Spannungsquelle');
  const XQ = 80, XK = 350, XR = 500, YT = 110, YB = 290;
  s.append(el('rect', { x: 30, y: 50, width: 285, height: 280, rx: 4, fill: '#fff6c8', stroke: C.INK, 'stroke-width': 1.5, 'stroke-dasharray': strichpunkt(2 * (285 + 280), { zu: true, d: 1.5 }) }));
  T(s, 172, 318, 'reale Quelle', { 'text-anchor': 'middle', 'font-size': 19, fill: C.GRAU });
  line(s, XQ, YT, XR, YT, D); line(s, XQ, YB, XR, YB, D); line(s, XR, YT, XR, YB, D);
  s.append(el('circle', { cx: XQ, cy: 200, r: 26, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  line(s, XQ, YT, XQ, YB, D);
  s.append(el('rect', { x: 185, y: YT - 14, width: 66, height: 28, rx: 2, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  T(s, 218, YT - 26, o.Ri ?? 'R_i', { 'text-anchor': 'middle', 'font-weight': 600 });
  pfeil(s, 'L', 183, YT + 30, 253, YT + 30);
  name(s, 218, YT + 58, o.Ui ?? 'U_i', 'L', 'middle');
  pfeil(s, 'L', 122, 135, 122, 265);
  name(s, 132, 212, o.U0 ?? 'U_0', 'L');
  for (const y of [YT, YB]) s.append(el('circle', { cx: XK, cy: y, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  T(s, XK, YT - 14, '+', { 'text-anchor': 'middle', 'font-weight': 600 });
  T(s, XK, YB + 26, '−', { 'text-anchor': 'middle', 'font-weight': 600 });
  pfeil(s, 'L', XK, 125, XK, 275);
  name(s, XK + 10, 208, o.U ?? 'U', 'L');
  pfeil(s, 'M', 395, YT - 16, 465, YT - 16);
  name(s, 430, YT - 28, o.I ?? 'I', 'M', 'middle');
  rV(s, XR, 162, 238);
  T(s, XR + 24, o.RL ? 194 : 207, 'R_L', { 'font-weight': 600 });
  if (o.RL) T(s, XR + 24, 222, o.RL);
  return s;
}

/** U-I-Kennlinie der Quelle. punkte: Lage auf der Geraden (0 = Leerlauf, 1 = Kurzschluss) mit Beschriftung. last: Gerade von R_L durch den ersten Punkt. */
export function kennlinie(o: { U0?: string; IK?: string; punkte?: { t: number; u: string; i: string; n?: string }[]; last?: boolean; ohneNamen?: boolean } = {}) {
  const s = blatt(390, 'Kennlinie der Spannungsquelle');
  const X0 = 130, Y0 = 310, XE = 520, YA = 80;
  const X = (t: number) => X0 + (XE - X0) * t, Y = (t: number) => YA + (Y0 - YA) * t;
  line(s, X0, Y0, 590, Y0, { ...D, 'marker-end': ref(s, 'D') });
  line(s, X0, Y0, X0, 30, { ...D, 'marker-end': ref(s, 'D') });
  T(s, X0 - 12, 44, 'U', { 'text-anchor': 'end', 'font-weight': 600 });
  T(s, 594, Y0 + 26, 'I', { 'text-anchor': 'end', 'font-weight': 600 });
  line(s, X0, YA, XE, Y0, { 'stroke-width': 3, stroke: C.L });
  name(s, X0 - 12, YA + 8, o.U0 ?? 'U_0', 'L', 'end');
  name(s, XE, Y0 + 28, o.IK ?? 'I_K', 'M', 'middle');
  if (!o.ohneNamen) {
    T(s, X0 + 16, YA - 6, 'Leerlauf', { fill: C.GRAU });
    T(s, XE - 42, Y0 - 44, 'Kurzschluss', { fill: C.GRAU });
  }
  const p = o.punkte ?? [];
  if (o.last && p[0]) {
    const g = (Y0 - Y(p[0].t)) / (X(p[0].t) - X0), xe = Math.min(X(p[0].t) + 110, 560);
    line(s, X0, Y0, xe, Y0 - g * (xe - X0), { 'stroke-width': 2, stroke: C.GRAU });
    T(s, xe + 6, Y0 - g * (xe - X0) + 6, 'R_L', { fill: C.GRAU, 'font-weight': 600 });
  }
  for (const q of p) {
    const x = X(q.t), y = Y(q.t);
    line(s, X0, y, x, y, { 'stroke-dasharray': '6 4', stroke: C.L, 'stroke-width': 1.5 });
    line(s, x, y, x, Y0, { 'stroke-dasharray': '6 4', stroke: C.M, 'stroke-width': 1.5 });
    s.append(el('circle', { cx: x, cy: y, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    name(s, X0 - 12, y + 8, q.u, 'L', 'end');
    name(s, x, Y0 + 28, q.i, 'M', 'middle');
    if (q.n) T(s, o.last ? x + 24 : x + 10, o.last ? y + 8 : y - 10, q.n, { 'font-weight': 600 });
  }
  return s;
}

/** Galvanisches Element: zwei Elektroden im Elektrolyt, Spannungsmesser oben. Pfeil U_0 von plus nach minus (nach FK Elektrotechnik S. 61). */
export function zelle(o: { links?: string; rechts?: string; pole?: boolean; plusRechts?: boolean; u?: string } = {}) {
  const s = blatt(350, 'Galvanisches Element');
  const XL = 200, XR = 400, YO = 110, pr = o.plusRechts ?? true;
  s.append(el('path', { d: 'M 90 175 L 90 320 L 510 320 L 510 175 Z', fill: '#dbeafb', stroke: 'none' }));
  s.append(el('path', { d: 'M 90 140 L 90 320 L 510 320 L 510 140', fill: 'none', stroke: C.INK, 'stroke-width': 3 }));
  line(s, XL, YO, XL, 45, D); line(s, XL, 45, XR, 45, D); line(s, XR, 45, XR, YO, D);
  kreis(s, 300, 45, 26, 'V');
  ([[XL, o.links ?? 'Zn', !pr], [XR, o.rechts ?? 'Cu', pr]] as const).forEach(([x, n, plus]) => {
    s.append(el('rect', { x: x - 24, y: YO, width: 48, height: 160, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
    T(s, x, 216, n, { 'text-anchor': 'middle', 'font-weight': 600 });
    if (o.pole !== false) T(s, x, YO + 30, plus ? '+' : '−', { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 26 });
  });
  if (o.pole !== false) {
    if (pr) pfeil(s, 'L', XR - 34, 235, XL + 34, 235); else pfeil(s, 'L', XL + 34, 235, XR - 34, 235);
    name(s, 300, 218, o.u ?? 'U_0', 'L', 'middle');
  }
  T(s, 300, 304, 'Elektrolyt', { 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

/** Mehrere gleiche Zellen in Reihe (Schaltzeichen: langer Strich = plus), n als Text daneben. */
export function zellenReihe(o: { uz?: string; U?: string; n?: string } = {}) {
  const s = blatt(250, 'Zellen in Reihe');
  const Y = 90, xs = [130, 230, 400], XE = 530;
  line(s, 60, Y, xs[0] - 7, Y, D);
  line(s, xs[0] + 7, Y, xs[1] - 7, Y, D);
  line(s, xs[1] + 7, Y, 275, Y, D);
  line(s, 275, Y, 355, Y, { ...D, 'stroke-dasharray': '5 7' });
  line(s, 355, Y, xs[2] - 7, Y, D);
  line(s, xs[2] + 7, Y, XE, Y, D);
  for (const x of xs) {
    line(s, x - 7, Y - 30, x - 7, Y + 30, { 'stroke-width': 2.5 });
    line(s, x + 7, Y - 15, x + 7, Y + 15, { 'stroke-width': 6 });
  }
  for (const x of [60, XE]) s.append(el('circle', { cx: x, cy: Y, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  T(s, 60, Y - 16, '+', { 'text-anchor': 'middle', 'font-weight': 700 });
  T(s, XE, Y - 16, '−', { 'text-anchor': 'middle', 'font-weight': 700 });
  T(s, 315, Y - 48, o.n ?? 'n Zellen', { 'text-anchor': 'middle', 'font-weight': 600 });
  pfeil(s, 'L', xs[0] - 35, Y + 48, xs[0] + 35, Y + 48);
  name(s, xs[0], Y + 76, o.uz ?? 'U_Z', 'L', 'middle');
  pfeil(s, 'L', 70, Y + 100, XE - 10, Y + 100);
  name(s, 300, Y + 130, o.U ?? 'U_0', 'L', 'middle');
  return s;
}

/**
 * Messbereich erweitern (Fachkunde Elektrotechnik S. 48; Aufbau nach Arbeitsbuch Physik 7.2, eigene Zeichnung).
 * 'spannung': Vorwiderstand R_V in Reihe zum Messwerk. 'strom': Nebenwiderstand R_p (Shunt) parallel zum Messwerk.
 * Messwerk im gestrichelten Rahmen. Spannung blau, Teilspannung und Teilströme magenta, Gesamtstrom grün.
 */
export function messbereich(art: 'spannung' | 'strom', o: { Rm?: string; Im?: string; Rv?: string; Rp?: string; U?: string; Uv?: string; Um?: string; I?: string; Ip?: string } = {}) {
  const s = blatt(330, art === 'spannung' ? 'Spannungsmesser mit Vorwiderstand' : 'Strommesser mit Nebenwiderstand (Shunt)');
  const klemme = (x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 7, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  const rahmen = (x: number, y: number, w: number, h: number) =>
    s.append(el('rect', { x, y, width: w, height: h, rx: 8, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.5, 'stroke-dasharray': '7 5' }));
  if (art === 'spannung') {
    const y = 130;
    line(s, 60, y, 160, y, D); line(s, 280, y, 395, y, D); line(s, 455, y, 580, y, D);
    klemme(60, y); klemme(580, y);
    s.append(el('rect', { x: 160, y: y - 16, width: 120, height: 32, rx: 3, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    T(s, 220, y + 8, 'R_V', { 'text-anchor': 'middle', 'font-weight': 600 });
    if (o.Rv) T(s, 220, y - 28, o.Rv, { 'text-anchor': 'middle' });
    rahmen(360, 60, 130, 120);
    kreis(s, 425, y, 30, 'V');
    T(s, 425, 82, 'Messwerk', { 'text-anchor': 'middle', 'font-size': 17, fill: C.GRAU });
    if (o.Rm) T(s, 500, 92, o.Rm, { 'font-size': 19 });
    if (o.Im) { pfeil(s, 'M', 470, y - 14, 540, y - 14); name(s, 505, y - 26, o.Im, 'M', 'middle'); }
    pfeil(s, 'F', 165, y + 40, 275, y + 40); name(s, 220, y + 70, o.Uv ?? 'U_V', 'F', 'middle');
    pfeil(s, 'F', 380, y + 62, 470, y + 62); name(s, 425, y + 92, o.Um ?? 'U_m', 'F', 'middle');
    pfeil(s, 'L', 60, 290, 580, 290); name(s, 320, 280, o.U ?? 'U (neuer Messbereich)', 'L', 'middle');
    return s;
  }
  const yo = 95, yu = 220, xa = 170, xb = 470;
  line(s, 50, 158, xa, 158, D); line(s, xb, 158, 590, 158, D);
  line(s, xa, yo, xa, yu, D); line(s, xb, yo, xb, yu, D);
  line(s, xa, yo, 290, yo, D); line(s, 350, yo, xb, yo, D);
  line(s, xa, yu, 260, yu, D); line(s, 380, yu, xb, yu, D);
  punkt(s, xa, 158); punkt(s, xb, 158); klemme(50, 158); klemme(590, 158);
  rahmen(250, 40, 140, 110);
  kreis(s, 320, yo, 30, 'A');
  T(s, 320, 62, 'Messwerk', { 'text-anchor': 'middle', 'font-size': 17, fill: C.GRAU });
  if (o.Rm) T(s, 320, 176, o.Rm, { 'font-size': 19, 'text-anchor': 'middle' });
  s.append(el('rect', { x: 260, y: yu - 16, width: 120, height: 32, rx: 3, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  T(s, 320, yu + 8, 'R_p', { 'text-anchor': 'middle', 'font-weight': 600 });
  if (o.Rp) T(s, 320, yu + 48, o.Rp, { 'text-anchor': 'middle' });
  pfeil(s, 'M', 70, 140, 140, 140); name(s, 105, 128, o.I ?? 'I', 'M', 'middle');
  pfeil(s, 'F', 400, yo - 14, 460, yo - 14); name(s, 398, yo - 24, o.Im ?? 'I_m', 'F', 'start');
  pfeil(s, 'F', 395, yu - 14, 455, yu - 14); name(s, 425, yu - 24, o.Ip ?? 'I_p', 'F', 'middle');
  if (o.Um) { pfeil(s, 'L', 200, 280, 440, 280); name(s, 320, 270, o.Um, 'L', 'middle'); }
  return s;
}

/** Mehrbereich-Spannungsmesser: Messwerk und drei Vorwiderstände in Reihe, Anschlüsse für drei Messbereiche (AP 135/10, eigene Zeichnung). */
export function mehrbereich(o: { bereiche: string[]; r?: string[]; Rm?: string; aktiv?: number }) {
  const s = blatt(300, 'Spannungsmesser mit drei Messbereichen');
  const y = 190, xs = [250, 370, 490];
  line(s, 50, y, 100, y, D); line(s, 160, y, xs[0] - 45, y, D);
  xs.forEach((x, i) => { line(s, x + 45, y, i < 2 ? xs[i + 1] - 45 : x + 75, y, D); });
  s.append(el('circle', { cx: 50, cy: y, r: 7, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  T(s, 50, y + 40, 'COM', { 'text-anchor': 'middle', 'font-size': 17 });
  kreis(s, 130, y, 30, 'V');
  if (o.Rm) T(s, 130, y + 58, o.Rm, { 'text-anchor': 'middle', 'font-size': 18 });
  xs.forEach((x, i) => {
    s.append(el('rect', { x: x - 45, y: y - 16, width: 90, height: 32, rx: 3, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    T(s, x, y + 8, `R_${i + 1}`, { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': 20 });
    if (o.r?.[i]) T(s, x, y + 50, o.r[i], { 'text-anchor': 'middle', 'font-size': 18 });
    const xk = i < 2 ? (x + xs[i + 1]) / 2 : x + 75;
    line(s, xk, y, xk, 80, D); punkt(s, xk, y);
    s.append(el('circle', { cx: xk, cy: 72, r: 8, fill: o.aktiv === i ? C.F : '#fff', stroke: C.INK, 'stroke-width': 2 }));
    T(s, xk, 50, o.bereiche[i], { 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 600, fill: C.L });
  });
  return s;
}
