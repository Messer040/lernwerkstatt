// Bilder zu TopDesign Kap. 14.1–14.2 (S. 232–234): Zylinderschnitte. Eigene Motive, Projektionsmethode 1.
// Alle Punkte sind aus ⌀, Winkel und Höhe gerechnet. α = Winkel zwischen Schnittebene und Zylinderachse (wie TopDesign S. 233).
// Im Bildkatalog gibt es keine passende Referenz (gesucht: ellipse, abwicklung, hilfsebene, zylinderschnitt). Vorlage für die Darstellung: TopDesign S. 232–234.
import { C, LB, blatt, el, line, massH, massV, strichpunkt, txt } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { schraffurMuster } from '../ansichten/koerper';

type S = SVGSVGElement;
type Pt = [number, number];
const RAD = Math.PI / 180;
const FS = 21;
const breit = { 'stroke-width': LB.breit, 'stroke-linecap': 'round' };
const HILF = { stroke: C.GRAU, 'stroke-width': LB.schmal };
const n1 = (x: number) => x.toFixed(2);

// ---------- Geometrie (auch im Test benutzt) ----------
/** Lange Achse der Schnittellipse in wahrer Grösse. */
export const langeAchse = (d: number, al: number) => d / Math.sin(al * RAD);
/** Länge der Ellipse in der Ansicht rechtwinklig zur Achse (Draufsicht bzw. Seitenansicht). */
export const projLaenge = (d: number, al: number) => d / Math.tan(al * RAD);
/** Breite der Schnittfläche im Abstand x von der Achse (Sehne im Kreis). */
export const breiteBei = (d: number, x: number) => 2 * Math.sqrt((d / 2) ** 2 - x ** 2);

// ---------- Bausteine ----------
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) =>
  line(s, x1, y1, x2, y2, { 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
const poly = (s: S, p: Pt[], fill = 'none') =>
  s.append(el('polygon', { points: p.map(([x, y]) => `${n1(x)},${n1(y)}`).join(' '), fill, stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));
const oval = (s: S, x: number, y: number, rx: number, ry: number, fill = 'none', w = 0, a: Record<string, string | number> = {}) =>
  s.append(el('ellipse', { cx: n1(x), cy: n1(y), rx: n1(rx), ry: n1(ry), fill, stroke: C.INK, 'stroke-width': LB.breit, ...(w ? { transform: `rotate(${n1(w)} ${n1(x)} ${n1(y)})` } : {}), ...a }));
const wort = (s: S, x: number, y: number, t: string, a: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': FS, 'text-anchor': 'middle', ...a });
const blau = { fill: C.L, 'font-weight': 600 };
const kreuz = (s: S, x: number, y: number, r: number) => { mitte(s, x - r, y, x + r, y); mitte(s, x, y - r, x, y + r); };
/** Masse mit handytauglicher Schrift (letzte Masszahl im Blatt vergrössern). */
const gr = (s: S) => { const t = s.querySelectorAll('text'); t[t.length - 1].setAttribute('font-size', String(FS)); };
const mH = (s: S, x1: number, x2: number, y: number, l: string, ya: number, yb?: number) => { massH(s, x1, x2, y, l, ya, yb); gr(s); };
const mV = (s: S, y1: number, y2: number, x: number, l: string, xa: number) => { massV(s, y1, y2, x, l, xa); gr(s); };
/** Winkelbogen um (x,y) von Winkel a1 nach a2 (Grad, math. positiv), Text auf der Winkelhalbierenden. */
function winkel(s: S, x: number, y: number, r: number, a1: number, a2: number, l: string, rt = r + 24) {
  const p = (a: number, q = r): Pt => [x + q * Math.cos(a * RAD), y - q * Math.sin(a * RAD)];
  const [A, B] = [p(a1), p(a2)];
  s.append(el('path', { d: `M${n1(A[0])},${n1(A[1])}A${r},${r} 0 0 0 ${n1(B[0])},${n1(B[1])}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal }));
  const T = p((a1 + a2) / 2, rt);
  wort(s, T[0], T[1] + 7, l, { fill: C.L });
}

// ================================================================= dg1: drei Schnittlagen
export type Lage = 'recht' | 'parallel' | 'schraeg';
const SD = 40, SL = 110, SAL = 40, SAB = 10; // mm: ⌀, Länge, Schnittwinkel, Abstand des parallelen Schnitts von der Achse
/** Drei gleiche Rundstäbe untereinander mit den Schnitten A-A, B-B, C-C. los: rechts die Schnittflächen in wahrer Grösse. */
export function dreiSchnitte(ord: Lage[], los = false): S {
  const s = blatt(530, los ? 'Drei Schnittlagen am Zylinder mit den Schnittflächen' : 'Drei Schnittlagen am Zylinder');
  const k = 2.1, x0 = 82, l = SL * k, r = (SD / 2) * k, xf = 490, hat = schraffurMuster(s, 'z', { abstand: 9 });
  ord.forEach((lage, i) => {
    const y = 98 + i * 168, n = 'ABC'[i], cx = x0 + l / 2;
    s.append(el('rect', { x: x0, y: y - r, width: l, height: 2 * r, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit }));
    mitte(s, x0 - 12, y, x0 + l + 12, y);
    // Schnittlinie: Punkt P, Richtung u, Blickrichtung b
    const w = lage === 'recht' ? 90 : lage === 'parallel' ? 0 : SAL;
    const u: Pt = [Math.cos(w * RAD), -Math.sin(w * RAD)], b: Pt = lage === 'recht' ? [1, 0] : [Math.sin(w * RAD), Math.cos(w * RAD)];
    const P: Pt = lage === 'parallel' ? [cx, y - SAB * k] : [cx, y];
    const halb = lage === 'parallel' ? l / 2 + 26 : lage === 'recht' ? r + 24 : r / Math.sin(SAL * RAD) + 24;
    const at = (t: number, q = 0): Pt => [P[0] + u[0] * t + b[0] * q, P[1] + u[1] * t + b[1] * q];
    mitte(s, ...at(-halb + 14), ...at(halb - 14));
    for (const v of [-1, 1]) {
      line(s, ...at(v * halb), ...at(v * (halb - 16)), breit);
      const f = at(v * (halb - 4)), g = at(v * (halb - 4), -26), q = (a: number, c: number): Pt => at(v * (halb - 4) + c, a);
      line(s, ...g, ...at(v * (halb - 4), -9), breit);
      s.append(el('polygon', { points: [f, q(-11, 4), q(-11, -4)].map((e) => e.map(n1).join(',')).join(' '), fill: C.INK }));
      // Buchstabe in der Verlängerung der Schnittlinie; beim Schnitt quer neben dem Pfeil
      const T = lage === 'recht' ? at(v * (halb - 4), -40) : at(v * (halb + 14), lage === 'parallel' ? -4 : 0);
      wort(s, T[0], T[1] + 7, n, blau);
    }
    if (!los) { wort(s, xf, y + 8, '?', { ...blau, 'font-size': 34 }); wort(s, xf, y - 40, `${n}-${n}`, blau); return; }
    wort(s, xf, y - r - 16, `${n}-${n}`, blau);
    if (lage === 'recht') { oval(s, xf, y, r, r, hat); kreuz(s, xf, y, r + 10); }
    else if (lage === 'parallel') { const h = breiteBei(SD, SAB) * k; s.append(el('rect', { x: xf - l / 2, y: y - h / 2, width: l, height: h, fill: hat, stroke: C.INK, 'stroke-width': LB.breit })); mitte(s, xf - l / 2 - 10, y, xf + l / 2 + 10, y); }
    else { const a = (langeAchse(SD, SAL) / 2) * k; oval(s, xf, y, a, r, hat); mitte(s, xf - a - 10, y, xf + a + 10, y); mitte(s, xf, y - r - 10, xf, y + r + 10); }
    wort(s, xf, y + r + 32, { recht: 'Kreis', parallel: 'Rechteck', schraeg: 'Ellipse' }[lage], { fill: C.L });
  });
  return s;
}

// ================================================================= dg2: Draufsicht wählen
/** Antwort-Bild: Länge der Ellipse in mm oder «gerade» = nur eine gerade Kante. */
export type Drauf = number | 'gerade';
/** Draufsicht des liegenden Zapfens (⌀d, Länge l unten), linkes Ende abgeschrägt, Ellipsenlänge e. */
function draufsicht(s: S, x: number, y: number, k: number, d: number, l: number, e: Drauf) {
  const r = (d / 2) * k, L = l * k;
  if (e === 'gerade') {
    s.append(el('rect', { x, y: y - r, width: L, height: 2 * r, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit }));
    line(s, x + projLaenge(d, 45) * k, y - r, x + projLaenge(d, 45) * k, y + r, breit);
  } else {
    const a = (e / 2) * k;
    oval(s, x + a, y, a, r);
    s.append(el('polyline', { points: `${n1(x + a)},${n1(y - r)} ${n1(x + L)},${n1(y - r)} ${n1(x + L)},${n1(y + r)} ${n1(x + a)},${n1(y + r)}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit }));
    mitte(s, x + a, y - r - 9, x + a, y + r + 9);
  }
  mitte(s, x - 10, y, x + L + 10, y);
}
/** Vorderansicht und Seitenansicht von links des Zapfens. */
function zapfen(s: S, x: number, y: number, xs: number, k: number, d: number, l: number, al: number) {
  const r = (d / 2) * k, L = l * k, e = projLaenge(d, al) * k;
  poly(s, [[x, y + r], [x + e, y - r], [x + L, y - r], [x + L, y + r]]);
  mitte(s, x - 10, y, x + L + 10, y);
  winkel(s, x + e / 2, y, 34, 0, al, `${al}°`, 62);
  mV(s, y - r, y + r, x + L + 40, `⌀${d}`, x + L);
  oval(s, xs, y, r, r);
  kreuz(s, xs, y, r + 10);
}
export function zapfenWahl(p: { d: number; l: number; al: number; ord: Drauf[] }): S {
  const s = blatt(560, 'Abgeschrägter Zapfen: welche Draufsicht passt?');
  const k = 104 / p.d, L = p.l * k, x = 80;
  wort(s, x + L / 2, 28, 'V'); wort(s, 500, 28, 'SL');
  zapfen(s, x, 98, 500, k, p.d, p.l, p.al);
  p.ord.forEach((e, i) => {
    const xi = i % 2 ? 372 : 48, yi = 262 + Math.floor(i / 2) * 176;
    wort(s, xi - 26, yi - 46, 'ABCD'[i], blau);
    draufsicht(s, xi, yi, k, p.d, p.l, e);
  });
  return s;
}
export function zapfenLoesung(p: { d: number; l: number; al: number }): S {
  const s = blatt(430, 'Abgeschrägter Zapfen in drei Ansichten');
  const k = 104 / p.d, L = p.l * k, x = 80, r = 52, e = projLaenge(p.d, p.al) * k, y = 98, yd = 280, xs = 500;
  for (const px of [x, x + e]) line(s, px, px === x ? y + r : y - r, px, yd, HILF);
  zapfen(s, x, y, xs, k, p.d, p.l, p.al);
  wort(s, x + L / 2, 28, 'V'); wort(s, xs, 28, 'SL'); wort(s, x + L + 30, yd + 8, 'D');
  draufsicht(s, x, yd, k, p.d, p.l, projLaenge(p.d, p.al));
  mH(s, x, x + e, yd + r + 52, fmt(projLaenge(p.d, p.al), 1), yd, yd);
  return s;
}

// ================================================================= dg3: Schnittfläche konstruieren
export interface Stutzen { d: number; al: number; h: number }
/** Gegeben: Vorderansicht mit Massen, leere Seitenansicht. */
export function stutzenAufgabe(p: Stutzen): S {
  const e = projLaenge(p.d, p.al), k = Math.min(130 / p.d, 250 / (e + p.h)), r = (p.d / 2) * k, H = (e + p.h) * k;
  const s = blatt(H + 140, 'Schräg geschnittener Stopfen, Seitenansicht fehlt');
  const xm = 230, xs = 480, yb = 46 + H, yl = yb - p.h * k, yt = yl - e * k;
  poly(s, [[xm - r, yb], [xm + r, yb], [xm + r, yt], [xm - r, yl]]);
  mitte(s, xm, yt - 6, xm, yb + 12);
  winkel(s, xm + r, yt, 58, 270 - p.al, 270, `${p.al}°`, 86);
  mV(s, yl, yb, xm - r - 40, String(p.h), xm - r);
  mH(s, xm - r, xm + r, yb + 48, `⌀${p.d}`, yb);
  s.append(el('polyline', { points: [[xs - r, yb - 40], [xs - r, yb], [xs + r, yb], [xs + r, yb - 40]].map((q) => q.map(n1).join(',')).join(' '), fill: 'none', stroke: C.INK, 'stroke-width': LB.breit }));
  mitte(s, xs, yt - 6, xs, yb + 12);
  wort(s, xs, yb - 70, '?', { ...blau, 'font-size': 34, 'text-anchor': 'start', dx: 14 });
  wort(s, xm, 26, 'V'); wort(s, xs, 26, 'SL');
  return s;
}
/** Lösung: SL mit Ellipse, D mit Hilfsebene, Ansicht auf die Schnittebene. Die Breite b kommt in drei Ansichten vor. */
export function stutzenLoesung(p: Stutzen & { x: number }): S {
  const e = projLaenge(p.d, p.al), l = langeAchse(p.d, p.al), b = breiteBei(p.d, p.x), k = Math.min(2.3, 215 / (e + p.h), 108 / p.d), r = (p.d / 2) * k;
  const ta = 1 / Math.tan(p.al * RAD); // Steigung der Schnittlinie
  const u: Pt = [Math.sin(p.al * RAD), -Math.cos(p.al * RAD)], n: Pt = [-Math.cos(p.al * RAD), -Math.sin(p.al * RAD)]; // entlang / rechtwinklig zur Schnittebene
  const xm = 330, xs = 540, ab = r + 58;
  const obenRand = 34 + Math.max(0, (l / 2) * k * -u[1] - (e / 2) * k + ab * -n[1] + r * 0.6);
  const yt = obenRand + 8, yl = yt + e * k, yb = yl + p.h * k, yc = (yt + yl) / 2, yd = yb + r + 40;
  const s = blatt(yd + r + 62, 'Schräg geschnittener Stopfen: Konstruktion mit einer Hilfsebene');
  const Y = (x: number) => yc - x * ta * k; // Höhe der Schnittlinie bei x (mm ab Achse)
  const xh = xm + p.x * k, yh = Y(p.x), hb = (b / 2) * k;
  const A: Pt = [xm + n[0] * ab, yc + n[1] * ab]; // Mitte der Ansicht auf die Schnittebene
  const H: Pt = [A[0] + u[0] * (p.x / Math.sin(p.al * RAD)) * k, A[1] + u[1] * (p.x / Math.sin(p.al * RAD)) * k];
  // Projektionslinien (schmal)
  for (const [x, xe] of [[-p.d / 2, xs], [p.d / 2, xs]] as Pt[]) line(s, xm + x * k, Y(x), xe, Y(x), HILF);
  line(s, xh - 22, yh, xs + r + 14, yh, { stroke: C.L, 'stroke-width': LB.schmal });
  line(s, xh, yh, xh, yd + hb, HILF);
  for (const v of [-1, 1]) line(s, xm + v * r, yb, xm + v * r, yd, HILF);
  for (const x of [-p.d / 2, p.d / 2]) line(s, xm + x * k, Y(x), A[0] + u[0] * (x / Math.sin(p.al * RAD)) * k, A[1] + u[1] * (x / Math.sin(p.al * RAD)) * k, HILF);
  line(s, xh, yh, H[0] + n[0] * hb, H[1] + n[1] * hb, HILF);
  // V, SL, D, Ansicht auf die Schnittebene
  poly(s, [[xm - r, yb], [xm + r, yb], [xm + r, yt], [xm - r, yl]]);
  mitte(s, xm, yt - 6, xm, yd + r + 10);
  s.append(el('path', { d: `M${n1(xs - r)},${n1(yc)}V${n1(yb)}H${n1(xs + r)}V${n1(yc)}`, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit }));
  oval(s, xs, yc, r, (e / 2) * k);
  mitte(s, xs, yt - 10, xs, yb + 10); mitte(s, xs - r - 10, yc, xs + r + 10, yc);
  oval(s, xm, yd, r, r); mitte(s, xm - r - 10, yd, xm + r + 10, yd);
  oval(s, A[0], A[1], (l / 2) * k, r, 'none', p.al - 90);
  const g = (l / 2) * k + 10;
  mitte(s, A[0] - u[0] * g, A[1] - u[1] * g, A[0] + u[0] * g, A[1] + u[1] * g);
  mitte(s, A[0] - n[0] * (r + 10), A[1] - n[1] * (r + 10), A[0] + n[0] * (r + 10), A[1] + n[1] * (r + 10));
  // gleiche Breite b dreimal (blau, breit)
  const bl = { stroke: C.L, 'stroke-width': 3.2 };
  line(s, xs - hb, yh, xs + hb, yh, bl);
  line(s, xh, yd - hb, xh, yd + hb, bl);
  line(s, H[0] - n[0] * hb, H[1] - n[1] * hb, H[0] + n[0] * hb, H[1] + n[1] * hb, bl);
  wort(s, xs + r + 24, yh - 8, 'b', blau);
  wort(s, xh - 12, yd + 26, 'b', blau);
  wort(s, H[0] + n[0] * hb * 0.45 - u[0] * 15, H[1] + n[1] * hb * 0.45 - u[1] * 15 + 7, 'b', blau);
  wort(s, xs, yt - 24, 'SL'); wort(s, xm - r - 26, yb - 6, 'V'); wort(s, xm - r - 28, yd + 7, 'D');
  txt(s, 24, yb + 24, 'Links oben:', { 'font-size': 19 }); txt(s, 24, yb + 50, 'wahre Grösse', { 'font-size': 19 }); txt(s, 24, yb + 76, `${fmt(l, 1)} × ${p.d}`, { 'font-size': 19, fill: C.L });
  return s;
}

// ================================================================= dg4: Schablone passt nicht
/** Schräg gesägtes Rohr (Vorderansicht) mit der ausgeschnittenen Schablone; los: richtige Schnittfläche dahinter. */
export function schablone(p: { d: number; al: number; f: number }, los = false): S {
  const s = blatt(los ? 440 : 470, los ? 'Schablone und wahre Schnittfläche' : 'Schräg gesägtes Rohr und Schablone');
  const k = 100 / p.d, r = 50, e = projLaenge(p.d, p.al) * k, l = 330, x = 110, y = 96, xm = 320;
  poly(s, [[x, y - r], [x + l, y - r], [x + l + 0, y - r], [x + l + e, y + r], [x, y + r]].filter((_, i) => i !== 2) as Pt[]);
  mitte(s, x - 12, y, x + l + e + 12, y);
  winkel(s, x + l + e / 2, y, 38, 180 - p.al, 180, `${p.al}°`, 70);
  mV(s, y - r, y + r, x - 38, `⌀${p.d}`, x);
  const yo = 296;
  const fa = (p.f / 2) * k, la = (langeAchse(p.d, p.al) / 2) * k;
  if (los) {
    const hat = schraffurMuster(s, 'l', { abstand: 9 });
    oval(s, xm, yo, la, r, hat);
    oval(s, xm, yo, fa, r, '#fff', 0, { stroke: C.L });
    mH(s, xm - la, xm + la, yo + r + 58, `${fmt(langeAchse(p.d, p.al), 1)}`, yo, yo);
    wort(s, xm, yo + 7, 'Schablone', { fill: C.L, 'font-size': 18 });
    wort(s, xm, yo - r - 18, 'Schraffiert fehlt');
  } else {
    oval(s, xm, yo, fa, r, '#f3d98b');
    mitte(s, xm - fa - 10, yo, xm + fa + 10, yo); mitte(s, xm, yo - r - 10, xm, yo + r + 10);
    mH(s, xm - fa, xm + fa, yo + r + 58, fmt(p.f, 1), yo, yo);
    mV(s, yo - r, yo + r, xm - fa - 46, String(p.d), xm);
    wort(s, xm, yo - r - 24, 'Schablone');
  }
  return s;
}
