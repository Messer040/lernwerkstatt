// Bilder zum Kapitel «Elektrische Leistung und Arbeit».
// Farben wie im Fach Elektro: Strom grün (C.M), Spannung blau (C.L), Leistung und Arbeit orange (C.V).
// Schaltzeichen wie in den anderen Elektro-Kapiteln: Widerstand = Rechteck, Lampe = Kreis mit Kreuz, Quelle = G, Motor = M.
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';

type A = Record<string, string | number>;
const D: A = { 'stroke-width': 2 };
const FS = 21;
const mitte: A = { 'text-anchor': 'middle' };
const ende: A = { 'text-anchor': 'end' };
const T = (s: SVGSVGElement, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': FS, ...o });
const fett = (farbe: string): A => ({ fill: farbe, 'font-weight': 600 });
const kasten = (s: SVGSVGElement, x: number, y: number, w: number, h: number, fill = '#fff', o: A = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, rx: 3, fill, stroke: C.INK, 'stroke-width': 2, ...o }));
const punkt = (s: SVGSVGElement, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 4.5, fill: C.INK }));
const pfeil = (s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, art: 'M' | 'L' | 'V') =>
  line(s, x1, y1, x2, y2, { stroke: C[art], 'stroke-width': 3, 'marker-end': ref(s, art) });

/** Quelle mit Mitte (x, y). ac: Wechselspannung (Kreis mit Sinuszeichen), sonst Gleichspannung (G mit + und −). */
function quelle(s: SVGSVGElement, x: number, y: number, ac?: boolean) {
  if (ac) {
    s.append(el('circle', { cx: x, cy: y, r: 30, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('path', { d: `M${x - 16},${y} q8,-15 16,0 t16,0`, fill: 'none', stroke: C.INK, 'stroke-width': 2.4 }));
    return;
  }
  kasten(s, x - 28, y - 30, 56, 60, C.STAHL, { rx: 6, stroke: C.STAHLRAND });
  T(s, x, y + 7, 'G', { ...mitte, 'font-weight': 600 });
  T(s, x + 10, y - 38, '+', { 'font-weight': 600 });
  T(s, x + 10, y + 52, '−', { 'font-weight': 600 });
}

export type Last = 'R' | 'lampe' | 'spule' | 'motor';
/** Einfacher Stromkreis: Quelle links, ein Verbraucher rechts. */
export function kreis(o: { U?: string; I?: string; P?: string; R?: string; name: string; last?: Last; ac?: boolean }) {
  const s = blatt(290, 'Stromkreis mit einem Verbraucher');
  const XL = 100, XR = 410, YT = 80, YB = 240, YM = 160;
  line(s, XL, YT, XR, YT, D); line(s, XL, YB, XR, YB, D);
  line(s, XL, YT, XL, YM - 30, D); line(s, XL, YM + 30, XL, YB, D);
  const r = o.last === 'lampe' || o.last === 'motor' ? 28 : 42;
  line(s, XR, YT, XR, YM - r, D); line(s, XR, YM + r, XR, YB, D);
  quelle(s, XL, YM, o.ac);
  if (r === 28) {
    s.append(el('circle', { cx: XR, cy: YM, r, fill: o.last === 'lampe' ? '#fff6c8' : '#fff', stroke: C.INK, 'stroke-width': 2 }));
    if (o.last === 'lampe') {
      const k = r * Math.SQRT1_2;
      line(s, XR - k, YM - k, XR + k, YM + k, D); line(s, XR - k, YM + k, XR + k, YM - k, D);
    } else {
      T(s, XR, YM + 4, 'M', { ...mitte, 'font-weight': 600 });
      line(s, XR - 10, YM + 13, XR + 10, YM + 13, D);
    }
  } else kasten(s, XR - 18, YM - r, 36, 2 * r, o.last === 'spule' ? '#d7dbe2' : '#fff');
  T(s, XR - r - 6 + (r === 42 ? 18 : 0), YM - 4, o.name, ende);
  if (o.R) T(s, XR - r - 6 + (r === 42 ? 18 : 0), YM + 24, o.R, { ...ende, 'font-weight': 600 });
  if (o.I) { pfeil(s, 150, YT - 16, 260, YT - 16, 'M'); T(s, 150, YT - 30, o.I, fett(C.M)); }
  if (o.U) { pfeil(s, XR + 46, YT + 12, XR + 46, YB - 12, 'L'); T(s, XR + 58, YM - 8, o.U, fett(C.L)); }
  if (o.P) T(s, XR + 58, YM + 26, o.P, fett(C.V));
  return s;
}

export interface RP { name: string; R: string; P?: string }
/** Zwei Widerstände in Reihe an einer Quelle. */
export function reihe(a: RP, b: RP, o: { U?: string; I?: string } = {}) {
  const s = blatt(300, 'Zwei Heizwiderstände in einer Schaltung');
  const XL = 80, XR = 600, YT = 100, YB = 250, YM = 175;
  line(s, XL, YT, XR, YT, D); line(s, XR, YT, XR, YB, D); line(s, XL, YB, XR, YB, D);
  line(s, XL, YT, XL, YM - 30, D); line(s, XL, YM + 30, XL, YB, D);
  quelle(s, XL, YM);
  ([[a, 270], [b, 470]] as [RP, number][]).forEach(([r, x]) => {
    kasten(s, x - 45, YT - 18, 90, 36);
    T(s, x, YT - 30, `${r.name} = ${r.R}`, mitte);
    if (r.P) T(s, x, YT + 48, r.P, { ...mitte, ...fett(C.V) });
  });
  if (o.I) { pfeil(s, 100, YT - 16, 180, YT - 16, 'M'); T(s, 94, YT - 30, o.I, fett(C.M)); }
  if (o.U) { pfeil(s, 170, YB - 26, 560, YB - 26, 'L'); T(s, 365, YB - 38, o.U, { ...mitte, ...fett(C.L) }); }
  return s;
}

/** Zwei Widerstände parallel an einer Quelle. */
export function parallel(a: RP, b: RP, o: { U?: string; I?: string } = {}) {
  const s = blatt(300, 'Zwei Heizwiderstände in einer Schaltung');
  const XL = 80, X1 = 290, X2 = 470, YT = 70, YB = 265, YM = 168;
  line(s, XL, YT, X2, YT, D); line(s, XL, YB, X2, YB, D);
  line(s, XL, YT, XL, YM - 30, D); line(s, XL, YM + 30, XL, YB, D);
  quelle(s, XL, YM);
  ([[a, X1], [b, X2]] as [RP, number][]).forEach(([r, x]) => {
    line(s, x, YT, x, YB, D);
    kasten(s, x - 18, YM - 42, 36, 84);
    T(s, x + 28, YM - 18, r.name);
    T(s, x + 28, YM + 8, r.R);
    if (r.P) T(s, x + 28, YM + 36, r.P, fett(C.V));
  });
  punkt(s, X1, YT); punkt(s, X1, YB);
  if (o.I) { pfeil(s, 110, YT - 16, 200, YT - 16, 'M'); T(s, 110, YT - 30, o.I, fett(C.M)); }
  if (o.U) { pfeil(s, 150, YT + 20, 150, YB - 20, 'L'); T(s, 160, YM + 7, o.U, fett(C.L)); }
  return s;
}

/** Drei Schaltungen A, B, C aus zwei gleichen Heizstäben zwischen L1 und N. */
export function stufen() {
  const s = blatt(320, 'Drei Schaltungen A, B und C mit zwei gleichen Heizstäben');
  const YT = 50, YB = 250;
  line(s, 50, YT, 620, YT, { 'stroke-width': 3 }); line(s, 50, YB, 620, YB, { 'stroke-width': 3 });
  T(s, 40, YT + 7, 'L1', ende); T(s, 40, YB + 7, 'N', ende);
  const R = (x: number, y: number, h = 60) => kasten(s, x - 15, y - h / 2, 30, h, '#fde3cf');
  line(s, 130, YT, 130, YB, D); R(130, 104); R(130, 196); T(s, 154, 111, 'R'); T(s, 154, 203, 'R');
  line(s, 320, YT, 320, YB, D); R(320, 150); T(s, 344, 157, 'R');
  line(s, 480, YT, 480, YB, D); line(s, 570, YT, 570, YB, D); R(480, 150); R(570, 150); T(s, 504, 157, 'R'); T(s, 594, 157, 'R');
  [130, 320, 480, 570].forEach((x) => { punkt(s, x, YT); punkt(s, x, YB); });
  T(s, 130, 294, 'A', { ...mitte, 'font-weight': 700 }); T(s, 320, 294, 'B', { ...mitte, 'font-weight': 700 }); T(s, 525, 294, 'C', { ...mitte, 'font-weight': 700 });
  return s;
}

/** U-I-Diagramm mit Leistungshyperbel. P in W, R in Ω (Widerstandsgerade), zeige: Schnittpunkt mit Hilfslinien. */
export function hyperbel(o: { P: number; R?: number; rName?: string; zeige?: boolean }) {
  const s = blatt(350, 'Spannungs-Strom-Schaubild mit Leistungshyperbel');
  const X0 = 80, Y0 = 290, W = 440, H = 230, UM = 100, IM = 0.05;
  const X = (u: number) => X0 + (u / UM) * W, Y = (i: number) => Y0 - (i / IM) * H;
  // verbotener Bereich rechts oben
  let d = '';
  for (let u = Math.max(o.P / IM, 1); u <= UM; u += 1) d += `${d ? 'L' : 'M'}${X(u).toFixed(1)},${Y(o.P / u).toFixed(1)}`;
  d += `L${X(UM)},${Y(o.P / UM)}`;
  s.append(el('path', { d: `${d}L${X(UM)},${Y(IM)}L${X(Math.max(o.P / IM, 1))},${Y(IM)}Z`, fill: '#fdeadf', stroke: 'none' }));
  for (let k = 1; k <= 5; k++) {
    line(s, X(k * 20), Y0, X(k * 20), Y(IM), { stroke: '#d5dae0' });
    line(s, X0, Y(k * 0.01), X(UM), Y(k * 0.01), { stroke: '#d5dae0' });
    T(s, X(k * 20), Y0 + 25, String(k * 20), mitte);
    T(s, X0 - 8, Y(k * 0.01) + 7, String(k * 10), ende);
  }
  s.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 3 }));
  line(s, X0, Y0, X(UM) + 34, Y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, X0, Y0, X0, Y(IM) - 26, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  T(s, X(UM) + 40, Y0 + 7, 'U in V', fett(C.L)); T(s, X0 + 10, Y(IM) - 16, 'I in mA', fett(C.M));
  T(s, X(UM) + 8, Y(o.P / UM) - 6, `P = ${String(o.P).replace('.', ',')} W`, fett(C.V));
  if (o.R) {
    const uE = Math.min(UM, IM * o.R), iE = uE / o.R;
    line(s, X0, Y0, X(uE), Y(iE), { 'stroke-width': 2.4 });
    const rechts = uE >= UM;
    T(s, X(uE) + (rechts ? 8 : 0), Y(iE) + (rechts ? 7 : -10), o.rName ?? 'R', rechts ? { 'font-weight': 600 } : { ...mitte, 'font-weight': 600 });
    if (o.zeige) {
      const u = Math.sqrt(o.P * o.R), i = u / o.R;
      line(s, X(u), Y(i), X(u), Y0, { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
      line(s, X(u), Y(i), X0, Y(i), { stroke: C.M, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
      s.append(el('circle', { cx: X(u), cy: Y(i), r: 6, fill: C.R }));
    }
  }
  return s;
}

/** P-t-Diagramm: Die Fläche ist die elektrische Arbeit W. */
export function flaeche(o: { P: string; t: string; W?: string }) {
  const s = blatt(290, 'Leistung über der Zeit');
  const X0 = 170, Y0 = 230, XE = 500, YP = 90;
  s.append(el('rect', { x: X0, y: YP, width: XE - X0, height: Y0 - YP, fill: '#fdeadf', stroke: C.V, 'stroke-width': 2.4 }));
  line(s, X0, Y0, 580, Y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, X0, Y0, X0, 45, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  T(s, X0 - 12, 56, 'P', { ...ende, ...fett(C.V) }); T(s, 590, Y0 + 7, 't', { 'font-weight': 600 });
  T(s, X0 - 12, YP + 8, o.P, { ...ende, ...fett(C.V) });
  T(s, XE, Y0 + 28, o.t, mitte); line(s, XE, Y0, XE, Y0 + 8, D);
  T(s, (X0 + XE) / 2, (YP + Y0) / 2 + 7, o.W ?? 'W = P · t', { ...mitte, ...fett(C.V) });
  return s;
}

/** Schnellkocher im Schnitt: Wasser, Heizstab, Netzanschluss. */
export function kocher(o: { m: string; von: string; bis: string; P: string }) {
  const s = blatt(300, 'Schnellkocher');
  // Wasser und Behälterwand
  s.append(el('rect', { x: 122, y: 95, width: 176, height: 133, fill: '#cfe6f7' }));
  line(s, 122, 95, 298, 95, { stroke: C.L, 'stroke-width': 2 });
  s.append(el('path', { d: 'M110,50 V240 H310 V50 H298 V228 H122 V50 Z', fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  s.append(el('path', { d: 'M310,90 H352 V190 H310', fill: 'none', stroke: C.INK, 'stroke-width': 9, 'stroke-linejoin': 'round' }));
  // Heizstab (Rohrheizkörper) im Wasser, Anschluss durch den Boden
  s.append(el('path', { d: 'M180,240 V205 H150 V190 H270 V205 H240 V240', fill: 'none', stroke: '#b4532a', 'stroke-width': 9, 'stroke-linejoin': 'round' }));
  line(s, 180, 240, 180, 268, D); line(s, 240, 240, 240, 268, D);
  T(s, 168, 274, 'L1', ende); T(s, 252, 274, 'N');
  T(s, 210, 140, o.m, { ...mitte, ...fett(C.L) });
  T(s, 380, 90, 'Wasser', { 'font-weight': 600 });
  T(s, 380, 120, `von ${o.von}`); T(s, 380, 148, `auf ${o.bis}`);
  T(s, 380, 200, 'Heizstab', { 'font-weight': 600 }); T(s, 380, 230, o.P, fett(C.V));
  return s;
}

/** Wechselspannung über der Zeit. f = 50 Hz, eine Periode. */
export function sinus(o: { max?: string; eff?: string; T?: string; t?: number; tText?: string; uText?: string; achse?: boolean; gr?: 'u' | 'i' } = {}) {
  const s = blatt(330, 'Wechselspannung über der Zeit');
  const X0 = 120, Y0 = 165, W = 400, H = 105;
  const X = (ms: number) => X0 + (ms / 20) * W, Y = (a: number) => Y0 - a * H;
  let d = `M${X0},${Y0}`;
  for (let k = 1; k <= 110; k++) d += `L${X((k / 100) * 20).toFixed(1)},${Y(Math.sin((k / 100) * 2 * Math.PI)).toFixed(1)}`;
  if (o.eff) {
    line(s, X0, Y(Math.SQRT1_2), X(20), Y(Math.SQRT1_2), { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '7 5' });
    T(s, X(12), Y(Math.SQRT1_2) - 8, o.eff, fett(C.L));
  }
  if (o.max) {
    line(s, X0, Y(1), X(20), Y(1), { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '7 5' });
    T(s, X(12), Y(1) - 8, o.max, fett(C.L));
  }
  s.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 3.2 }));
  line(s, X0, Y0, X(22) + 22, Y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, X0, Y(-1.1), X0, Y(1) - 40, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  T(s, X0 - 12, Y(1) - 26, o.gr ?? 'u', { ...ende, ...fett(o.gr === 'i' ? C.M : C.L) }); T(s, X(22) + 28, Y0 + 7, 't');
  if (o.achse) [5, 10, 15, 20].forEach((ms) => { line(s, X(ms), Y0 - 5, X(ms), Y0 + 5, D); T(s, X(ms) + (ms === 10 ? -16 : ms === 20 ? 20 : 0), Y0 + 27, String(ms), mitte); });
  if (o.achse) T(s, 612, Y0 + 34, 'in ms', mitte);
  if (o.t !== undefined) {
    const a = Math.sin((o.t / 20) * 2 * Math.PI);
    line(s, X(o.t), Y0, X(o.t), Y(a), { stroke: C.R, 'stroke-width': 2.4 });
    line(s, X0, Y(a), X(o.t), Y(a), { stroke: C.R, 'stroke-width': 2, 'stroke-dasharray': '5 4' });
    s.append(el('circle', { cx: X(o.t), cy: Y(a), r: 6, fill: C.R }));
    T(s, X0 - 10, Y(a) + 7, o.uText ?? 'u = ?', { ...ende, ...fett(C.R) });
  }
  if (o.T) {
    line(s, X0, Y(-1.1), X0, 300); line(s, X(20), Y0, X(20), 300);
    line(s, X0, 294, X(20), 294, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    T(s, X(10), 320, o.T, mitte);
  }
  return s;
}

/** Sinus über eine Periode mit einem Pegel a (0 bis 1): Die Kurve erreicht ihn zweimal, bei t_1 und t_2. */
export function pegel(o: { a: number; uText: string; t1: string; t2: string }) {
  const s = blatt(330, 'Zeitpunkte zu einem Momentanwert');
  const X0 = 120, Y0 = 175, W = 400, H = 115;
  const X = (ph: number) => X0 + ph * W, Y = (a: number) => Y0 - a * H;
  let d = `M${X0},${Y0}`;
  for (let k = 1; k <= 110; k++) d += `L${X(k / 100).toFixed(1)},${Y(Math.sin((k / 100) * 2 * Math.PI)).toFixed(1)}`;
  const p1 = Math.asin(o.a) / (2 * Math.PI), p2 = 0.5 - p1;
  line(s, X0, Y(o.a), X(0.75), Y(o.a), { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '7 5' });
  s.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 3.2 }));
  line(s, X0, Y0, X(1.1) + 22, Y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, X0, Y(-1.1), X0, Y(1) - 34, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  T(s, X0 - 12, Y(1) - 20, 'u', { ...ende, ...fett(C.L) }); T(s, X(1.1) + 28, Y0 + 7, 't');
  T(s, X0 - 10, Y(o.a) + 7, o.uText, { ...ende, ...fett(C.L) });
  [[p1, o.t1], [p2, o.t2]].forEach(([ph, n], i) => {
    const x = X(ph as number);
    // t_2 eine Zeile tiefer und links der Hilfslinie: rechts läuft die Kurve durch den Text, daneben steht t_1
    const yt = Y0 + (i ? 58 : 32);
    line(s, x, Y(o.a), x, yt - 24 + (i ? 22 : 0), { stroke: C.INK, 'stroke-width': 2, 'stroke-dasharray': '4 4' });
    s.append(el('circle', { cx: x, cy: Y(o.a), r: 6, fill: C.R }));
    const links = i === 1 || x - X0 > 72;
    T(s, x + (links ? -6 : 6), yt, n as string, { 'text-anchor': links ? 'end' : 'start', 'font-weight': 600 });
  });
  line(s, X(1), Y0 - 6, X(1), Y0 + 6, D); line(s, X(0.5), Y0 - 6, X(0.5), Y0 + 6, D);
  T(s, X(1) + 8, Y0 + 30, 'T');
  return s;
}

/** Oszillogramm: 10 × 6 Skalenteile. tSkt = Skalenteile pro Periode, aSkt = Amplitude in Skalenteilen. */
export function oszi(o: { tSkt: number; aSkt: number; x: string; y: string }) {
  const s = blatt(330, 'Oszillogramm einer Wechselspannung');
  const X0 = 20, Y0 = 22, G = 47;
  s.append(el('rect', { x: X0, y: Y0, width: 10 * G, height: 6 * G, rx: 4, fill: '#eef6ee', stroke: C.INK, 'stroke-width': 2 }));
  for (let i = 1; i < 10; i++) line(s, X0 + i * G, Y0, X0 + i * G, Y0 + 6 * G, { stroke: '#9db5a3', 'stroke-width': i === 5 ? 2.2 : 1 });
  for (let i = 1; i < 6; i++) line(s, X0, Y0 + i * G, X0 + 10 * G, Y0 + i * G, { stroke: '#9db5a3', 'stroke-width': i === 3 ? 2.2 : 1 });
  let d = '';
  for (let k = 0; k <= 400; k++) {
    const x = (k / 400) * 10;
    d += `${k ? 'L' : 'M'}${(X0 + x * G).toFixed(1)},${(Y0 + 3 * G - o.aSkt * G * Math.sin((x / o.tSkt) * 2 * Math.PI)).toFixed(1)}`;
  }
  s.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 3.2 }));
  T(s, 508, 70, 'waagrecht', { 'font-size': 20 }); T(s, 508, 98, '1 Skt ='); T(s, 508, 126, o.x, { 'font-weight': 600 });
  T(s, 508, 190, 'senkrecht', { 'font-size': 20 }); T(s, 508, 218, '1 Skt ='); T(s, 508, 246, o.y, { 'font-weight': 600 });
  return s;
}

/** Drehstrom: drei um 120° versetzte Wechselspannungen. */
export function drehstrom() {
  const s = blatt(310, 'Drei versetzte Wechselspannungen');
  const X0 = 70, Y0 = 170, W = 480, H = 95;
  ([['L1', C.V, 0], ['L2', C.L, 120], ['L3', C.M, 240]] as [string, string, number][]).forEach(([n, f, ph]) => {
    let d = '';
    for (let g = 0; g <= 400; g += 4) d += `${d ? 'L' : 'M'}${(X0 + (g / 400) * W).toFixed(1)},${(Y0 - H * Math.sin(((g - ph) * Math.PI) / 180)).toFixed(1)}`;
    s.append(el('path', { d, fill: 'none', stroke: f, 'stroke-width': 3 }));
    T(s, X0 + ((90 + ph) / 400) * W, Y0 - H - 12, n, { ...mitte, ...fett(f) });
  });
  line(s, X0, Y0, 590, Y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, X0, Y0 + H + 10, X0, 34, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  T(s, X0 - 12, 46, 'u', ende); T(s, 600, Y0 + 7, 't');
  // Versatz zwischen den Scheitelwerten unten bei L1 und L2
  const a = X0 + (270 / 400) * W, b = X0 + (390 / 400) * W;
  line(s, a, Y0 + H, a, Y0 + H + 28); line(s, b, Y0 + H, b, Y0 + H + 28);
  line(s, a, Y0 + H + 22, b, Y0 + H + 22, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  T(s, a - 10, Y0 + H + 29, '120°', ende);
  return s;
}

/** Motor am Netz (Schaltbild mit Leitern) und daneben das Leistungsschild. */
export function motor(o: { phasen: 1 | 3; schild: string[]; I?: string; P?: string }) {
  const drei = o.phasen === 3;
  const s = blatt(330, drei ? 'Drehstrommotor mit Leistungsschild' : 'Wechselstrommotor mit Leistungsschild');
  const leiter = drei ? ['L1', 'L2', 'L3'] : ['L1', 'N'];
  const XM = 170, YM = 235, r = 46;
  leiter.forEach((n, i) => {
    const y = 40 + i * 30, x = XM + (i - (leiter.length - 1) / 2) * 34;
    line(s, 60, y, 600, y, { 'stroke-width': 2.4 });
    T(s, 50, y + 7, n, ende);
    line(s, x, y, x, YM - Math.sqrt(r * r - (x - XM) ** 2), D);
    punkt(s, x, y);
  });
  s.append(el('circle', { cx: XM, cy: YM, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
  T(s, XM, YM - 2, 'M', { ...mitte, 'font-weight': 600, 'font-size': 24 });
  T(s, XM, YM + 24, drei ? '3 ~' : '1 ~', mitte);
  if (o.I) { pfeil(s, XM - 54, 124, XM - 54, 178, 'M'); T(s, XM - 64, 158, o.I, { ...ende, ...fett(C.M) }); }
  if (o.P) { T(s, XM, 312, o.P, { ...mitte, ...fett(C.V) }); }
  // Leistungsschild
  const h = 30 + o.schild.length * 31, y0 = 130;
  kasten(s, 310, y0, 300, h, '#eceff3', { rx: 10, stroke: C.STAHLRAND });
  ([[324, y0 + h / 2], [596, y0 + h / 2]] as [number, number][]).forEach(([x, y]) => s.append(el('circle', { cx: x, cy: y, r: 5, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 1.6 })));
  o.schild.forEach((z, i) => T(s, 460, y0 + 37 + i * 31, z, mitte));
  return s;
}

/** Kette von Energiewandlern mit Leistungen dazwischen: P_1 → Motor → P_2 → Hubwerk → P_3. */
export function kette(gl: { name: string; eta: string }[], P: string[]) {
  const s = blatt(210, 'Antrieb als Kette');
  const n = gl.length, w = 140, gap = (620 - n * w) / (n + 1);
  gl.forEach((g, i) => {
    const x = 10 + gap + i * (w + gap);
    kasten(s, x, 70, w, 84, C.STAHL, { rx: 8, stroke: C.STAHLRAND });
    T(s, x + w / 2, 104, g.name, { ...mitte, 'font-weight': 600 });
    T(s, x + w / 2, 136, g.eta, mitte);
  });
  for (let i = 0; i <= n; i++) {
    const x = 10 + i * (w + gap);
    pfeil(s, x + 8, 112, x + gap - 5, 112, 'V');
    T(s, x + gap / 2, 50, P[i], { ...mitte, ...fett(C.V) });
    line(s, x + gap / 2, 58, x + gap / 2, 102, { stroke: C.V, 'stroke-dasharray': '3 4' });
  }
  return s;
}

/** Heizgerät am Drehstromnetz: drei Leiter, in jedem eine Sicherung (F1 bis F3). */
export function ofenDrehstrom(o: { name: string; P: string; F: string; I?: string }) {
  const s = blatt(330, 'Heizgerät am Drehstromnetz mit drei Sicherungen');
  ['L1', 'L2', 'L3'].forEach((n, i) => {
    const y = 36 + i * 30, x = 250 + i * 70;
    line(s, 60, y, 600, y, { 'stroke-width': 2.4 });
    T(s, 50, y + 7, n, ende);
    kasten(s, x - 11, 130, 22, 56);
    line(s, x, y, x, 236, D);
    punkt(s, x, y);
  });
  T(s, 226, 166, 'F1 bis F3', { ...ende, 'font-weight': 600 });
  if (o.I) { pfeil(s, 416, 176, 416, 226, 'M'); T(s, 428, 208, o.I, fett(C.M)); }
  T(s, 426, 160, o.F);
  kasten(s, 215, 236, 210, 78, '#fde3cf', { rx: 6 });
  T(s, 320, 267, o.name, { ...mitte, 'font-weight': 600 });
  T(s, 320, 298, o.P, { ...mitte, ...fett(C.V) });
  return s;
}

/** Sicherungsautomat schematisch: 1 Bimetallstreifen, 2 Elektromagnet mit Anker, 3 Schaltkontakt. */
export function automat() {
  const s = blatt(300, 'Sicherungsautomat, schematisch');
  kasten(s, 60, 60, 520, 190, '#f2f4f7', { rx: 12, stroke: C.STAHLRAND });
  const Y = 190;
  // Klemme links, Bimetall: zwei Metallschichten, rechts frei, der Strom fliesst hindurch
  line(s, 20, Y, 110, Y, { stroke: C.M, 'stroke-width': 4 });
  s.append(el('rect', { x: 110, y: Y - 8, width: 130, height: 8, fill: '#e0915a', stroke: C.INK, 'stroke-width': 1.4 }));
  s.append(el('rect', { x: 110, y: Y, width: 130, height: 8, fill: '#b9c2cc', stroke: C.INK, 'stroke-width': 1.4 }));
  line(s, 240, Y, 290, Y, { stroke: C.M, 'stroke-width': 4 });
  // Elektromagnet: senkrechter Eisenkern mit Wicklung, darüber mit Luftspalt der Anker
  s.append(el('rect', { x: 330, y: 136, width: 30, height: 104, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 1.6 }));
  for (let i = 0; i < 6; i++) line(s, 321, 152 + i * 15, 369, 152 + i * 15, { stroke: C.M, 'stroke-width': 5, 'stroke-linecap': 'round' });
  s.append(el('polyline', { points: `288,${Y} 300,${Y} 300,227 324,227`, fill: 'none', stroke: C.M, 'stroke-width': 4 }));
  s.append(el('polyline', { points: `366,152 390,152 390,${Y} 450,${Y}`, fill: 'none', stroke: C.M, 'stroke-width': 4 }));
  s.append(el('rect', { x: 300, y: 108, width: 90, height: 14, fill: '#8d96a3', stroke: C.INK, 'stroke-width': 1.6 }));
  // Schaltkontakt geschlossen: Schaltstück liegt auf dem festen Kontakt
  s.append(el('circle', { cx: 450, cy: Y, r: 6, fill: C.INK }));
  line(s, 450, Y, 520, Y - 4, { 'stroke-width': 5 });
  line(s, 512, Y, 620, Y, { stroke: C.M, 'stroke-width': 4 });
  s.append(el('circle', { cx: 518, cy: Y, r: 6, fill: C.INK }));
  // Hinweisnummern
  ([[175, Y + 8, 175, 278, '1'], [345, 108, 345, 34, '2'], [485, Y - 4, 485, 34, '3']] as [number, number, number, number, string][]).forEach(([x1, y1, x2, y2, n]) => {
    line(s, x1, y1, x2, y2 + (y2 > y1 ? -16 : 16));
    s.append(el('circle', { cx: x2, cy: y2, r: 16, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    T(s, x2, y2 + 7, n, { ...mitte, 'font-weight': 700 });
  });
  return s;
}

/** Transformator: zwei Spulen auf einem geschlossenen Eisenkern. */
export function trafo(o: { U1?: string; U2?: string; N1?: string; N2?: string; I1?: string; I2?: string }) {
  const s = blatt(310, 'Zwei Spulen auf einem Eisenkern');
  s.append(el('path', { d: 'M220,60 H420 V250 H220 Z M266,106 V204 H374 V106 Z', fill: '#b9c2cc', stroke: C.INK, 'stroke-width': 2, 'fill-rule': 'evenodd' }));
  // Bleche angedeutet
  [228, 236, 244, 252, 260].forEach((x) => line(s, x, 66, x, 244, { stroke: '#98a3ae', 'stroke-width': 0.8 }));
  [380, 388, 396, 404, 412].forEach((x) => line(s, x, 66, x, 244, { stroke: '#98a3ae', 'stroke-width': 0.8 }));
  const spule = (xa: number, xi: number, n: number, xk: number) => {
    const y0 = 112, y1 = 198, st = (y1 - y0) / (n - 1);
    for (let k = 0; k < n; k++) line(s, xa, y0 + k * st, xi, y0 + k * st, { stroke: '#9a5426', 'stroke-width': 5, 'stroke-linecap': 'round' });
    line(s, xa, y0, xk, y0, { stroke: '#9a5426', 'stroke-width': 2.4 }); line(s, xa, y1, xk, y1, { stroke: '#9a5426', 'stroke-width': 2.4 });
    [y0, y1].forEach((y) => s.append(el('circle', { cx: xk, cy: y, r: 5, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })));
  };
  spule(212, 274, 10, 150); spule(428, 366, 5, 490);
  pfeil(s, 150, 122, 150, 188, 'L'); pfeil(s, 490, 122, 490, 188, 'L');
  T(s, 140, 162, o.U1 ?? 'U_1', { ...ende, ...fett(C.L) }); T(s, 500, 162, o.U2 ?? 'U_2', fett(C.L));
  T(s, 243, 284, o.N1 ?? 'N_1', { ...mitte, 'font-weight': 600 }); T(s, 403, 284, o.N2 ?? 'N_2', { ...mitte, 'font-weight': 600 });
  if (o.I1) { pfeil(s, 152, 92, 206, 92, 'M'); T(s, 206, 78, o.I1, { ...ende, ...fett(C.M) }); }
  if (o.I2) { pfeil(s, 434, 92, 488, 92, 'M'); T(s, 434, 78, o.I2, fett(C.M)); }
  return s;
}
