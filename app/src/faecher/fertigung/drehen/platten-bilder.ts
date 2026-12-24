// Bilder zur Karte «Wendeschneidplatten und Klemmhalter» (22.12.2026). Eigene Zeichnungen mit echten Winkeln.
// Referenz (nur angesehen): Tabellenbuch S. 316, 323, 324; Fachkunde S. 139, 159–161. Im Bildkatalog gibt es dazu keine Bilder.
// Blick immer auf die Spanfläche. Schaft oben: linker Halter schneidet nach links, rechter nach rechts.
import { blatt, C, el, geschw, gross, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { FORMEN, FREI, KAPPA_LAENGS, TYPEN, form, kappaN, type FormB, type FreiB, type SpannB, type TypB } from './platten-daten';

type S = SVGSVGElement;
type Pt = [number, number];
const GOLD = '#f3c766', GOLDHELL = '#fdf1d2', WS = '#dfe4ea', HALTER = '#b5bfcc';
const RAD = Math.PI / 180;
const plus = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
const hin = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const poly = (s: S, pts: Pt[], fill: string, a: Record<string, string | number> = {}) =>
  s.append(el('polygon', { points: pts.map((p) => p.map((x) => x.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': 2, ...a }));
const pfad = (s: S, d: string, a: Record<string, string | number> = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 2, ...a }));
const mitte = (p: Pt[]): Pt => [p.reduce((a, x) => a + x[0], 0) / p.length, p.reduce((a, x) => a + x[1], 0) / p.length];

/** Ecken der Platte ab der Schneidenecke T. grad = Richtung der ersten Kante (0° rechts, 90° unten), Platte liegt rechts davon. */
function ecken(f: FormB, L: number, T: Pt, grad: number): Pt[] {
  const w = form(f).winkel, quer = form(f).gruppe === 'ungleichseitig', p: Pt[] = [T];
  let h = grad;
  for (let i = 1; i < w.length; i++) {
    p.push(plus(p[i - 1], [Math.cos(h * RAD), Math.sin(h * RAD)], quer && i % 2 === 0 ? L * 0.5 : L));
    h += 180 - w[i];
  }
  return p;
}
/** Umriss mit runden Ecken (Radius r in Bildpunkten). */
function rund(p: Pt[], r: number, sweep = 1): string {
  let d = '';
  p.forEach((V, i) => {
    const A = p[(i + p.length - 1) % p.length], B = p[(i + 1) % p.length];
    const la = Math.hypot(A[0] - V[0], A[1] - V[1]), lb = Math.hypot(B[0] - V[0], B[1] - V[1]);
    const cos = ((A[0] - V[0]) * (B[0] - V[0]) + (A[1] - V[1]) * (B[1] - V[1])) / (la * lb);
    const t = r / Math.tan(Math.acos(cos) / 2), a = hin(V, A, t / la), b = hin(V, B, t / lb);
    d += `${i ? 'L' : 'M'} ${a[0].toFixed(1)} ${a[1].toFixed(1)} A ${r} ${r} 0 0 ${sweep} ${b[0].toFixed(1)} ${b[1].toFixed(1)} `;
  });
  return `${d}Z`;
}
/** Winkelbogen um M von Winkel a bis b (Bildgrad, 0° rechts, 90° unten). */
function bogen(s: S, M: Pt, r: number, a: number, b: number, o: { pfeile?: boolean; farbe?: string } = {}) {
  const p = (g: number): Pt => [M[0] + r * Math.cos(g * RAD), M[1] + r * Math.sin(g * RAD)];
  const A = p(a), B = p(b);
  pfad(s, `M ${A[0].toFixed(1)} ${A[1].toFixed(1)} A ${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${B[0].toFixed(1)} ${B[1].toFixed(1)}`,
    { 'stroke-width': 1.4, stroke: o.farbe ?? C.INK, ...(o.pfeile === false ? {} : { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }) });
}

/** Platte in der Draufsicht, Schneidenecke oben. gibt die Ecken zurück. */
function draufsicht(s: S, f: FormB, cx: number, cy: number, L: number, o: { r?: number; loch?: number } = {}): Pt[] {
  if (f === 'R') {
    s.append(el('circle', { cx, cy, r: L / 2, fill: GOLD, stroke: C.INK, 'stroke-width': 2.4 }));
    if (o.loch) s.append(el('circle', { cx, cy, r: o.loch, fill: 'white', stroke: C.INK, 'stroke-width': 1.8 }));
    return [];
  }
  const e = form(f).eps!, lang = form(f).gruppe === 'ungleichseitig';
  let p = ecken(f, L, [0, 0], lang ? 90 - e : 90 - e / 2);
  if (lang) p = ecken(f, L, [0, 0], 90);
  if (['S', 'H', 'O'].includes(f)) p = ecken(f, L, [0, 0], 0);
  // Mitte des Umrisses in die Bildmitte (W: Schwerpunkt der Ecken)
  const m = mitte(p);
  p = p.map((q) => [q[0] - m[0] + cx, q[1] - m[1] + cy]);
  pfad(s, rund(p, o.r ?? 5), { fill: GOLD, 'stroke-width': 2.4 });
  if (o.loch) s.append(el('circle', { cx, cy, r: o.loch, fill: 'white', stroke: C.INK, 'stroke-width': 1.8 }));
  return p;
}

/** dr50: Plattenform gross, bei ungleichwinkligen Formen mit Eckenwinkel. */
export function plattenform(f: FormB): S {
  const s = blatt(300, 'Plattenform');
  const F = form(f), L: Record<string, number> = { R: 200, S: 180, P: 130, H: 115, O: 88, T: 215, C: 160, D: 150, E: 155, M: 160, V: 140, W: 115, L: 200, A: 200, B: 200, K: 170 };
  const p = draufsicht(s, f, 320, 152, L[f]);
  if (F.gruppe !== 'regel' && f !== 'L') {
    // Winkel an der Schneidenecke: erste Kante und letzte Kante
    const T = p[0], a = Math.atan2(p[1][1] - T[1], p[1][0] - T[0]) / RAD, n = p[p.length - 1], b0 = Math.atan2(n[1] - T[1], n[0] - T[0]) / RAD;
    const b = b0 < a ? b0 + 360 : b0;
    bogen(s, T, 62, a, b);
    const g = F.gruppe === 'ungleichseitig' ? -90 : 0;
    const [tx, ty, anker] = g === 0 ? [T[0] + 60, T[1] + 24, 'start'] as const : [T[0] + 34, T[1] + 4, 'start'] as const;
    if (f === 'A' || f === 'B' || f === 'K') txt(s, T[0] + 30, T[1] + 40, `${F.eps}°`, { 'text-anchor': anker, 'font-weight': 600 });
    else txt(s, tx, ty, `${F.eps}°`, { 'text-anchor': anker, 'font-weight': 600 });
  }
  return gross(s, 22);
}

/** Schnitt durch die Platte: Freiwinkel echt, Bohrung und Spanleitstufen nach Kennzeichen 4. Oben = Spanfläche. */
function schnitt(s: S, cx: number, y0: number, w: number, h: number, frei: FreiB, typ: TypB) {
  const id = `${s.getAttribute('data-mid')}gold`;
  if (!s.querySelector(`#${id}`)) s.append(el('defs', {}, el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(45)' }, el('rect', { width: 9, height: 9, fill: GOLD }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 1 }))));
  const fill = `url(#${id})`, dx = h * Math.tan(FREI[frei] * RAD), t = TYPEN[typ], y1 = y0 + h;
  const nut = 34, tief = h * 0.2; // Spanleitstufe
  const eng = 17, weit = 34, hs = h * 0.34; // Bohrung halb, Senkung halb, Senktiefe
  for (const v of [-1, 1]) {
    const X = (x: number) => (cx + v * x).toFixed(1), R = w / 2;
    let d = `M ${X(R)} ${y0} `;
    if (t.stufen >= 1) d += `C ${X(R - 6)} ${y0 + tief * 1.5} ${X(R - nut + 8)} ${y0 + tief * 1.4} ${X(R - nut)} ${y0} `;
    if (t.bohrung === 0) d += `L ${X(-0.5)} ${y0} L ${X(-0.5)} ${y1} `;
    else {
      d += t.bohrung >= 2 ? `L ${X(weit)} ${y0} Q ${X(eng)} ${y0 + 3} ${X(eng)} ${y0 + hs} ` : `L ${X(eng)} ${y0} `;
      d += t.bohrung === 3 ? `L ${X(eng)} ${y1 - hs} Q ${X(eng)} ${y1 - 3} ${X(weit)} ${y1} ` : `L ${X(eng)} ${y1} `;
    }
    if (t.stufen === 2) d += `L ${X(R - dx - nut)} ${y1} C ${X(R - dx - nut + 8)} ${y1 - tief * 1.4} ${X(R - dx - 6)} ${y1 - tief * 1.5} ${X(R - dx)} ${y1} `;
    else d += `L ${X(R - dx)} ${y1} `;
    pfad(s, `${d}Z`, { fill, stroke: 'none' });
    if (t.bohrung) pfad(s, `${d}Z`, { 'stroke-width': 2.4 });
    else {
      // ohne Bohrung: oben und unten je ein Zug bis zur Mitte, dazu die Seitenkante
      const [oben, unten] = d.split(` L ${X(-0.5)} ${y0} L ${X(-0.5)} ${y1} `);
      pfad(s, `${oben} L ${X(0)} ${y0}`, { 'stroke-width': 2.4 });
      pfad(s, `M ${X(0)} ${y1} ${unten} L ${X(R)} ${y0}`, { 'stroke-width': 2.4 });
    }
  }
  if (t.bohrung === 0) {
    // Naht der beiden Hälften überdecken
    s.append(el('rect', { x: cx - 3, y: y0 + 1.4, width: 6, height: h - 2.8, fill }));
    line(s, cx - 4, y0, cx + 4, y0, { 'stroke-width': 2.4 }); line(s, cx - 4, y1, cx + 4, y1, { 'stroke-width': 2.4 });
  } else {
    const o = t.bohrung >= 2 ? weit : eng, u = t.bohrung === 3 ? weit : eng;
    line(s, cx - o, y0, cx + o, y0, { 'stroke-width': 2.4 }); line(s, cx - u, y1, cx + u, y1, { 'stroke-width': 2.4 });
    if (t.bohrung >= 2) line(s, cx - eng, y0 + hs, cx + eng, y0 + hs, { 'stroke-width': 2 });
    if (t.bohrung === 3) line(s, cx - eng, y1 - hs, cx + eng, y1 - hs, { 'stroke-width': 2 });
    mittellinie(s, cx, y0 - 16, cx, y1 + 16);
  }
}

/** dr54: Schnitt gross, Spanfläche oben. */
export function plattenschnitt(typ: TypB, frei: FreiB, label = true): S {
  const s = blatt(250, 'Schnitt durch eine Wendeschneidplatte');
  const w = 340, h = 110, x = 320, y = 74;
  txt(s, x, 34, 'Spanfläche oben', { 'text-anchor': 'middle', fill: C.GRAU });
  schnitt(s, x, y, w, h, frei, typ);
  if (label) freiwinkel(s, x + w / 2, y, h, FREI[frei], `α_n = ${FREI[frei]}°`);
  return gross(s, 20);
}
/** Freiwinkel an der rechten Kante: senkrechte Hilfslinie durch die Schneidkante. */
function freiwinkel(s: S, x: number, y: number, h: number, a: number, label: string) {
  const u = 34, xe = x - (h + u) * Math.tan(a * RAD);
  line(s, x, y - 6, x, y + h + u + 6, { stroke: C.GRAU });
  if (a) line(s, x - h * Math.tan(a * RAD), y + h, xe, y + h + u, { stroke: C.GRAU });
  const ye = y + h + u - 6;
  line(s, x + 34, ye, x + 1, ye, { 'marker-end': ref(s, 'D') });
  const xk = x - (h + u - 6) * Math.tan(a * RAD);
  line(s, xk - 34, ye, xk - 1, ye, { 'marker-end': ref(s, 'D') });
  txt(s, x + 40, ye + 7, label);
}

/** dr52: Platte in Draufsicht und Schnitt mit Angaben. */
export function platteMasse(o: { form: FormB; frei: FreiB; typ: TypB; l: string; r: string }): S {
  const s = blatt(330, 'Wendeschneidplatte mit Massen');
  const L: Record<string, number> = { S: 150, T: 185, C: 140, D: 135, V: 128, W: 100 };
  const p = draufsicht(s, o.form, 170, 150, L[o.form], { r: 9, loch: TYPEN[o.typ].bohrung ? (o.form === 'V' ? 9 : 17) : 0 });
  const T = p[0], a = Math.atan2(p[1][1] - T[1], p[1][0] - T[0]) / RAD, n = p[p.length - 1], b = Math.atan2(n[1] - T[1], n[0] - T[0]) / RAD;
  // Eckenwinkel
  if (o.form !== 'S') {
    bogen(s, T, 44, a, b < a ? b + 360 : b, { pfeile: o.form !== 'V' });
    txt(s, T[0] + 14, Math.max(26, T[1] + 4), `ε = ${form(o.form).eps}°`);
  } else { bogen(s, T, 34, 0, 90); txt(s, T[0] + 40, T[1] + 30, 'ε = 90°'); }
  // Schneidenlänge l an der unteren linken Kante (Masslinie parallel zur Kante)
  const A = o.form === 'S' ? p[3] : p[p.length - 1], B = o.form === 'S' ? p[2] : o.form === 'T' ? p[1] : p[p.length - 2];
  const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy);
  let nx = -dy / len, ny = dx / len;
  const m = mitte(p);
  if ((A[0] + nx * 10 - m[0]) ** 2 + (A[1] + ny * 10 - m[1]) ** 2 < (A[0] - m[0]) ** 2 + (A[1] - m[1]) ** 2) { nx = -nx; ny = -ny; }
  const k = 34, A1: Pt = [A[0] + nx * k, A[1] + ny * k], B1: Pt = [B[0] + nx * k, B[1] + ny * k];
  line(s, A[0], A[1], A[0] + nx * (k + 6), A[1] + ny * (k + 6)); line(s, B[0], B[1], B[0] + nx * (k + 6), B[1] + ny * (k + 6));
  line(s, A1[0], A1[1], B1[0], B1[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  const M: Pt = [(A1[0] + B1[0]) / 2 + nx * 8, (A1[1] + B1[1]) / 2 + ny * 8];
  txt(s, M[0], M[1] + (ny > 0.5 ? 14 : 6), `l = ${o.l}`, { fill: C.L, 'text-anchor': nx < -0.3 ? 'end' : 'middle' });
  // Eckenradius an einer gut sichtbaren Ecke rechts
  const V = o.form === 'S' ? p[1] : o.form === 'T' ? p[1] : o.form === 'W' ? p[2] : p[2];
  const w0 = hin(V, m, o.form === 'V' ? 0.18 : 0.06), rechts = ['S', 'T', 'W'].includes(o.form), ziel: Pt = rechts ? [V[0] + 22, V[1] - 20] : [262, 278];
  line(s, ziel[0], ziel[1], w0[0], w0[1], { stroke: C.L, 'marker-end': ref(s, 'L') });
  txt(s, ziel[0] + (rechts ? 4 : -6), ziel[1] + (rechts ? 2 : 20), `r_ε = ${o.r}`, { fill: C.L });
  // Schnitt
  txt(s, 480, 48, 'Schnitt', { 'text-anchor': 'middle', fill: C.GRAU });
  schnitt(s, 480, 80, 220, 82, o.frei, o.typ);
  freiwinkel(s, 590, 80, 82, FREI[o.frei], '');
  txt(s, 480, 246, `α_n = ${FREI[o.frei]}°`, { 'text-anchor': 'middle' });
  return gross(s, 20);
}

/** Bezeichnung in nummerierten Kästchen (Kennzeichen 1, 2, 3 …). */
export function kaesten(titel: string, teile: string[], nr?: (string | number)[]): S {
  const s = blatt(150, titel);
  txt(s, 320, 32, titel, { 'text-anchor': 'middle', 'font-weight': 600 });
  const b = Math.min(62, (610 - (teile.length - 1) * 5) / teile.length), x0 = 320 - (teile.length * b + (teile.length - 1) * 5) / 2;
  const F = ['#d9ead3', '#fce5cd', '#eadcc6', '#f4cccc', '#ead1ee', '#d0e6d5', '#cfe2f3', '#fff2cc', '#f0d9d0', '#e3eddc'];
  teile.forEach((t, i) => {
    const x = x0 + i * (b + 5);
    s.append(el('rect', { x, y: 50, width: b, height: 46, fill: F[i % F.length], stroke: C.INK, 'stroke-width': 1.6 }));
    txt(s, x + b / 2, 81, t, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': t.length > 3 ? 19 : 23 });
    txt(s, x + b / 2, 124, String(nr?.[i] ?? i + 1), { 'text-anchor': 'middle', fill: C.GRAU });
  });
  return gross(s, 19);
}

export interface EinsatzOpt {
  form: FormB; kappa: number; seite?: 'L' | 'R'; L?: number; ap?: number;
  /** fallende Kontur unter dem Winkel phi hinter der Schneidenecke */
  phi?: number;
  abgesetzt?: boolean; hoehe?: number; T?: Pt; titel?: string;
  lk?: string; leps?: string; lkN?: string; lap?: string; lb?: string; lphi?: string;
}
/** Halterkopf mit Platte am Werkstück, Blick auf die Spanfläche. Werkstück als halbe Ansicht bis zur Drehachse. */
export function einsatz(o: EinsatzOpt): S {
  const H = o.hoehe ?? 380, s = blatt(H, o.titel ?? 'Halter mit Platte am Werkstück');
  const L = o.L ?? (o.form === 'W' ? 62 : 105), seite = o.seite ?? 'L', T: Pt = o.T ?? [320, H - 110], ap = o.ap ?? 34, k = o.kappa, eps = form(o.form).eps!, kn = kappaN(k, eps);
  const X = (x: number) => (seite === 'L' ? x : 2 * T[0] - x), sp = (p: Pt): Pt => [X(p[0]), p[1]];
  const achse = H - 14, u1: Pt = [-Math.cos(k * RAD), -Math.sin(k * RAD)];
  const E: Pt = [T[0] + u1[0] * (ap / Math.sin(k * RAD)), T[1] - ap];
  const xl = 70, xr = 580;
  // Werkstück: links Rohteil, rechts fertige Kontur
  const hoch: Pt = o.phi ? [T[0] + (ap + 26) / Math.tan(o.phi * RAD), T[1] - ap - 26] : [xr, T[1]];
  if (o.phi && hoch[0] > xr - 20) { hoch[0] = xr - 20; hoch[1] = T[1] - (hoch[0] - T[0]) * Math.tan(o.phi * RAD); }
  const kontur: Pt[] = [[xl, achse], [xl, T[1] - ap], E, T, ...(o.phi ? [hoch, [xr, hoch[1]] as Pt] : [hoch]), [xr, achse]];
  poly(s, kontur.map(sp), WS, { stroke: 'none' });
  const zug = kontur.slice(1, -1).map(sp);
  pfad(s, zug.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' '), { 'stroke-width': 2.4 });
  // Kanten der Absätze bis zur Achse
  for (const p of [E, ...(k < 90 ? [T] : []), ...(o.phi ? [hoch] : [])]) line(s, X(p[0]), p[1], X(p[0]), achse, { 'stroke-width': 1.8 });
  mittellinie(s, 40, achse, 610, achse);
  // Platte und Halter
  const p0 = ecken(o.form, L, T, Math.atan2(u1[1], u1[0]) / RAD), p = p0.map(sp), m = mitte(p0), n = p0.length;
  const yS = Math.min(...p0.map((q) => q[1])) - 16, B = Math.max(110, Math.max(...p0.map((q) => q[0])) - T[0] + 14);
  const x0 = o.abgesetzt === false ? T[0] - B / 2 : T[0] + 20;
  const kopf: Pt[] = [[x0, yS], hin(p0[1], p0[2], 0.1), m, hin(p0[n - 1], p0[n - 2], 0.1), [x0 + B, yS], [x0 + B, 26], [x0, 26]];
  poly(s, kopf.map(sp), HALTER, { stroke: 'none' });
  pfad(s, kopf.map(sp).map((q, i, a) => `${i === 0 ? 'M' : 'L'} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`).slice(0, 6).join(' '), { 'stroke-width': 2 });
  line(s, X(x0), yS, X(x0), 26, { 'stroke-width': 2 });
  line(s, X(x0), yS, X(x0 + B), yS, { 'stroke-width': 1.4 });
  pfad(s, `M ${X(x0)} 26 q ${(X(x0 + B) - X(x0)) / 4} -14 ${(X(x0 + B) - X(x0)) / 2} 0 t ${(X(x0 + B) - X(x0)) / 2} 0`, { 'stroke-width': 1.2, fill: HALTER });
  pfad(s, rund(p, 4, seite === 'L' ? 1 : 0), { fill: GOLD, 'stroke-width': 2.4 });
  if (!o.leps) s.append(el('circle', { cx: X(m[0]), cy: m[1], r: Math.min(11, L * Math.sin(eps * RAD) * 0.16), fill: 'white', stroke: C.INK, 'stroke-width': 1.6 }));
  // Vorschub
  const yf = T[1] - ap - 40;
  geschw(s, X(T[0] - 100), yf - 40, X(T[0] - 180), yf - 40, 'f', X(T[0] - 140) - 4, yf - 52);
  // Winkel (Bildgrad): κ zwischen Vorschubrichtung und Hauptschneide
  const g = (a: number) => (seite === 'L' ? a : 180 - a), lab = (r: number, a: number): Pt => [X(T[0] + r * Math.cos(a * RAD)), T[1] + r * Math.sin(a * RAD)];
  if (o.lk) {
    line(s, X(T[0]), T[1], X(T[0] - 92), T[1], { stroke: C.GRAU, 'stroke-dasharray': '7 4' });
    bogen(s, T[0] ? [X(T[0]), T[1]] : T, 80, g(180), g(180 + k));
    const q = lab(92, 180 + Math.min(k * 0.62, 58));
    txt(s, q[0], q[1], o.lk, { 'text-anchor': seite === 'L' ? 'end' : 'start', 'font-weight': 600 });
  }
  if (o.leps) { const w = 180 + k + eps / 2, r = o.L && o.L > 130 ? 52 : 44; bogen(s, [X(T[0]), T[1]], r - 14, g(180 + k), g(180 + k + eps), { pfeile: false }); const q = lab(/\d/.test(o.leps) ? Math.max(r, 23 / Math.tan((eps / 2) * RAD)) : r, w); txt(s, q[0], q[1] + 6, o.leps, { 'text-anchor': 'middle', 'font-weight': 600 }); }
  if (o.lkN) {
    line(s, X(T[0]), T[1], X(T[0] + 200), T[1], { stroke: C.GRAU, 'stroke-dasharray': '7 4' });
    const e = plus(T, [Math.cos(kn * RAD), -Math.sin(kn * RAD)], 196), r = 186;
    if (L < 190) line(s, X(p0[n - 1][0]), p0[n - 1][1], X(e[0]), e[1], { stroke: C.GRAU });
    bogen(s, [X(T[0]), T[1]], r, g(0), g(-kn), { pfeile: kn > 12 });
    const q = lab(r + 10, kn < 28 ? -(kn + 6) : -kn * 0.75);
    txt(s, q[0], q[1], o.lkN, { 'text-anchor': seite === 'L' ? 'start' : 'end', 'font-weight': 600 });
  }
  if (o.lphi && o.phi) {
    bogen(s, [X(T[0]), T[1]], 96, g(0), g(-o.phi), { pfeile: o.phi > 20, farbe: C.L });
    // nicht auf die Kante am Ende des Kegels
    const hx = hoch[0] - T[0], auf = hx > 98 && hx < 112 + o.lphi.length * 12;
    txt(s, X(T[0] + (auf ? hx + 8 : 104)), T[1] + 26, o.lphi, { fill: C.L, 'font-weight': 600, 'text-anchor': seite === 'L' ? 'start' : 'end' });
  }
  if (o.lap) {
    const x = X(xl + 24);
    line(s, X(T[0]), T[1], X(xl + 14), T[1]);
    line(s, x, T[1] - ap, x, T[1], { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, x + 8, T[1] - ap / 2 + 6, o.lap, { fill: C.L, 'font-weight': 600 });
  }
  if (o.lb) {
    line(s, X(T[0]), T[1], X(E[0]), E[1], { stroke: C.L, 'stroke-width': 5 });
    const q: Pt = [X(Math.min(T[0], E[0]) - 7), (T[1] + E[1]) / 2 + 4];
    txt(s, q[0], q[1], o.lb, { fill: C.L, 'font-weight': 700, 'text-anchor': seite === 'L' ? 'end' : 'start' });
  }
  return gross(s, 20);
}

/** Halter am Werkstück für eine Bezeichnung (Form, Kennbuchstabe κ, R/L). */
export const halterBild = (f: FormB, kap: string, aus: 'R' | 'L', kLabel?: string) =>
  einsatz({ form: f, kappa: KAPPA_LAENGS[kap].k, abgesetzt: KAPPA_LAENGS[kap].abgesetzt, seite: aus, lk: kLabel, titel: 'Klemmhalter am Werkstück', T: [aus === 'L' ? 300 : 340, 270] });

/** Reihe der Drehplatten nach Eckenwinkel (ohne Lösung). */
export function formReihe(): S {
  const s = blatt(250, 'Plattenformen zum Drehen');
  const R: [FormB, number][] = [['R', 80], ['S', 74], ['C', 70], ['W', 41], ['T', 78], ['D', 68], ['V', 66]];
  R.forEach(([f, L], i) => {
    const x = 52 + i * 89;
    draufsicht(s, f, x, 90, L, { r: 3, loch: f === 'V' ? 5 : 8 });
    txt(s, x, 182, f, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 23 });
    txt(s, x, 210, FORMEN[f].winkel.length ? `${form(f).eps}°` : 'rund', { 'text-anchor': 'middle', fill: C.GRAU });
  });
  txt(s, 320, 240, 'Kennbuchstabe und Eckenwinkel ε', { 'text-anchor': 'middle', fill: C.GRAU });
  return gross(s, 19);
}

/** dr62: Plattenbefestigung schematisch (Halter von der Seite, Kraftpfeile magenta). */
export function befestigung(b: SpannB): S {
  const s = blatt(280, 'Plattenbefestigung');
  // Halter, Plattensitz bei y = 150, Platte 150 breit
  poly(s, [[60, 110], [300, 110], [300, 176], [456, 176], [440, 262], [60, 262]], HALTER);
  const y0 = 110, y1 = 172, xl = 304, xr = 474, cx = 389, pos = b === 'S' || b === 'C', a = pos ? 7 : 0, dx = (y1 - y0) * Math.tan(a * RAD);
  const loch = b === 'C' ? 0 : 15;
  poly(s, [[xl, y0], [xr, y0], [xr - dx, y1], [xl + dx, y1]], GOLD);
  if (loch) {
    s.append(el('rect', { x: cx - loch, y: y0 + 1, width: 2 * loch, height: y1 - y0 - 2, fill: GOLDHELL }));
    if (b === 'S') poly(s, [[cx - 32, y0], [cx + 32, y0], [cx + loch, y0 + 26], [cx - loch, y0 + 26]], GOLDHELL, { 'stroke-width': 1.6 });
    line(s, cx - loch, y0 + (b === 'S' ? 26 : 0), cx - loch, y1, { 'stroke-width': 1.6 }); line(s, cx + loch, y0 + (b === 'S' ? 26 : 0), cx + loch, y1, { 'stroke-width': 1.6 });
  }
  const F = (d: string) => pfad(s, d, { stroke: C.F, 'stroke-width': 3.2, 'marker-end': ref(s, 'F') });
  const G = (d: string) => pfad(s, d, { stroke: C.F, 'stroke-width': 3.2 });
  if (b === 'C') F(`M 210 110 L 210 50 L 365 50 L 365 106`);
  if (b === 'D') { G(`M 210 110 L 210 50 L 389 50`); F(`M 345 50 L 345 106`); F(`M 389 50 L 389 140 L 330 140`); }
  if (b === 'M') { F(`M 210 110 L 210 50 L 345 50 L 345 106`); F(`M 389 236 L 389 140 L 330 140`); }
  if (b === 'P') F(`M 210 180 L 210 226 L 389 226 L 389 140 L 330 140`);
  if (b === 'S') { G(`M 389 246 L 389 130`); F(`M 389 130 L 366 118`); F(`M 389 130 L 412 118`); }
  txt(s, 80, 150, 'Halter');
  txt(s, 486, 146, 'Platte');
  txt(s, 610, 34, 'Pfeile: Klemmkraft', { 'text-anchor': 'end', fill: C.F });
  return gross(s, 20);
}

/** dr63: mehrlagige Beschichtung, stark vergrössert, nicht massstäblich. */
export function schichten(namen = false): S {
  const s = blatt(276, 'Beschichtetes Hartmetall');
  const R: [string, string, number, string][] = [['1', '#e7b93c', 30, 'Titannitrid TiN'], ['2', '#4a4f57', 40, 'Aluminiumoxid Al₂O₃'], ['3', '#9aa3ae', 48, 'Titancarbonitrid TiCN'], ['', '#d3d8de', 92, 'Hartmetall']];
  let y = 34;
  R.forEach(([n, f, h, t], i) => {
    s.append(el('rect', { x: 40, y, width: 270, height: h, fill: f, stroke: C.INK, 'stroke-width': 1.6 }));
    line(s, 290, y + h / 2, 340, y + h / 2, { stroke: C.INK, 'stroke-width': 1.4 });
    txt(s, 348, y + h / 2 + 7, i === 3 ? t : namen ? `${n}: ${t}` : `Schicht ${n}`, { 'font-weight': 600 });
    y += h;
  });
  txt(s, 40, 24, 'Aussen (Span)', { fill: C.GRAU });
  txt(s, 40, 262, 'Schichten zusammen 2 … 15 µm, stark vergrössert', { fill: C.GRAU, 'font-size': 18 });
  return gross(s, 18);
}
