// Bilder für das Kapitel «Materialbedingungen» (GPS-Paket G5, 22.12.2026).
// Eigene Motive: Grundplatte mit Bolzen, Deckel dazu, Halteplatte, Funktionslehre mit zwei Prüfstiften, Rollenbock, Passleiste, Buchse, Nabe mit Schlüsselflächen.
// Referenzen (privat, ISO-GPS-Guide): K1020–K1025 (s142-1 … s144-2), K0978 (s124-2). Darstellung nach Normen-Auszug S. 73 (Fig. 73/3), S. 130 (Fig. 130/1).
// Der Toleranzindikator steht am Pfeil der Masslinie (Achse oder Mittelebene ist toleriert), das Grenzmass darüber.
import { C, blatt, el, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator, kreisBuchstabe, tedMass } from '../../../core/draw/gps';
import { z, type GtZeile, type Mod } from '../../../core/gps';

const BREIT = 2.4;
const FUELL = '#eef2f7';
const ZONE = '#fde7d9';

type Pt = [number, number];
const punkte = (p: Pt[]) => p.map((q) => q.join(',')).join(' ');
function flaeche(s: SVGSVGElement, p: Pt[], schnitt = false) {
  s.append(el('polygon', { points: punkte(p), fill: schnitt ? ref(s, 'hat') : FUELL, stroke: C.INK, 'stroke-width': BREIT, 'stroke-linejoin': 'round' }));
}
function kante(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number) {
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': BREIT }));
}
function mitte(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, farbe: string = C.GRAU) {
  s.append(el('line', { x1, y1, x2, y2, stroke: farbe, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) }));
}
function hilf(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number) {
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 1 }));
}
function masslinie(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number) {
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
}
/** Grenze (wirksames Mass): violette Strichlinie. */
function grenze(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, farbe: string = C.R) {
  s.append(el('line', { x1, y1, x2, y2, stroke: farbe, 'stroke-width': 2, 'stroke-dasharray': '9 5' }));
}
const t17 = (s: SVGSVGElement, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 17, ...o });
/** Kurzer Pfeil (blau) mit Spitze am Ende. */
function pfeilBlau(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number) {
  hinweislinie(s, [[x1, y1], [x2, y2]], C.L);
}

/** Schmaler Abstand zwischen Wert und Modifikator im Kreis. */
const luft = (r: GtZeile): GtZeile => (r.mod.length ? { ...r, wert: `${r.wert}\u2009` } : r);

/** Mass über dem Indikator, Hinweislinie waagrecht oder mit Knick zum Pfeil der Masslinie. */
function massIndikator(s: SVGSVGElement, x: number, y: number, mass: string, zeile: GtZeile, weg: Pt[]) {
  t17(s, x, y - 8, mass);
  const m = indikator(s, x, y, [luft(zeile)]);
  hinweislinie(s, weg);
  return m;
}

// ---------- Grundplatte mit Bolzen ----------
export interface BolzenBild { d: string; zeile: GtZeile }
/** Bolzen mit Platte (Ansicht), Bolzen oben bei y0, Plattenoberseite yp, Masslinie bei ym. */
function platteMitBolzen(s: SVGSVGElement, o: BolzenBild, y0: number, yp: number, ym: number) {
  const cx = 240, w = 36, xl = 80, xr = 400, h = 56;
  flaeche(s, [[xl, yp], [cx - w, yp], [cx - w, y0], [cx + w, y0], [cx + w, yp], [xr, yp], [xr, yp + h], [xl, yp + h]]);
  kante(s, xl, yp, xr, yp); // Absatzkante über die ganze Platte
  mitte(s, cx, y0 - 14, cx, yp + h + 14);
  hilf(s, cx - w, y0 - 3, cx - w, ym - 7);
  hilf(s, cx + w, y0 - 3, cx + w, ym - 7);
  masslinie(s, cx - w, ym, cx + w, ym);
  massIndikator(s, 336, ym - 15, o.d, o.zeile, [[336, ym], [cx + w, ym]]);
  bezug(s, 125, yp, 'A', 'up', 10);
}
export function grundplatte(o: BolzenBild): SVGSVGElement {
  const s = blatt(330, 'Grundplatte mit Bolzen');
  platteMitBolzen(s, o, 130, 240, 80);
  return s;
}

/** Deckel (Schnitt) über der Grundplatte mit Bolzen. */
export function deckelUndBolzen(o: { bohrung: BolzenBild; bolzen: BolzenBild }): SVGSVGElement {
  const s = blatt(560, 'Deckel mit Bohrung und Grundplatte mit Bolzen');
  const cx = 240, w = 42, yo = 120, yu = 176, ym = 70;
  flaeche(s, [[80, yo], [cx - w, yo], [cx - w, yu], [80, yu]], true);
  flaeche(s, [[cx + w, yo], [400, yo], [400, yu], [cx + w, yu]], true);
  kante(s, cx - w, yo, cx + w, yo);
  kante(s, cx - w, yu, cx + w, yu);
  mitte(s, cx, yo - 14, cx, yu + 14);
  hilf(s, cx - w, yo - 3, cx - w, ym - 7);
  hilf(s, cx + w, yo - 3, cx + w, ym - 7);
  masslinie(s, cx - w, ym, cx + w, ym);
  massIndikator(s, 336, ym - 15, o.bohrung.d, o.bohrung.zeile, [[336, ym], [cx + w, ym]]);
  bezug(s, 125, yu, 'A', 'down', 10);
  t17(s, 420, 154, 'Deckel', { fill: C.GRAU });
  platteMitBolzen(s, o.bolzen, 360, 470, 310);
  t17(s, 420, 504, 'Grundplatte', { fill: C.GRAU });
  return s;
}

/** Fügen im ungünstigsten Fall: Grenzen der Bohrung (violett) und des Bolzens (orange) nebeneinander als Balken. */
export function grenzenVergleich(o: { mmsB: string; mmvsB: string; mmsW: string; mmvsW: string; spiel: number; spielText: string }): SVGSVGElement {
  const s = blatt(330, 'Wirksame Grenzmasse von Bohrung und Bolzen');
  const cx = 250, hb = 90;
  // Bolzengrenze relativ zur Bohrungsgrenze: Spiel positiv = kleiner. Schematisch, nicht massstäblich.
  const hw = o.spiel > 0 ? hb - 20 : o.spiel < 0 ? hb + 20 : hb;
  s.append(el('rect', { x: cx - hw, y: 165, width: 2 * hw, height: 95, fill: ZONE, stroke: C.V, 'stroke-width': 2 }));
  s.append(el('rect', { x: cx - 210, y: 60, width: 210 - hb, height: 95, fill: FUELL, stroke: C.GRAU, 'stroke-width': 1.2 }));
  s.append(el('rect', { x: cx + hb, y: 60, width: 210 - hb, height: 95, fill: FUELL, stroke: C.GRAU, 'stroke-width': 1.2 }));
  grenze(s, cx - hb, 50, cx - hb, 275);
  grenze(s, cx + hb, 50, cx + hb, 275);
  mitte(s, cx, 40, cx, 80);
  mitte(s, cx, 134, cx, 186);
  mitte(s, cx, 239, cx, 282);
  t17(s, cx, 100, 'freier Raum', { 'text-anchor': 'middle', fill: C.R });
  t17(s, cx, 124, `⌀${o.mmvsB}`, { 'text-anchor': 'middle', fill: C.R, 'font-weight': 700 });
  t17(s, cx, 205, 'Bolzen + t', { 'text-anchor': 'middle', fill: C.V });
  t17(s, cx, 229, `⌀${o.mmvsW}`, { 'text-anchor': 'middle', fill: C.V, 'font-weight': 700 });
  t17(s, 20, 30, 'Ungünstigster Fall, schematisch', { fill: C.GRAU });
  t17(s, 474, 104, `MMS ⌀${o.mmsB}`, { fill: C.GRAU });
  t17(s, 474, 128, 'Deckel', { fill: C.GRAU });
  t17(s, 474, 200, `MMS ⌀${o.mmsW}`, { fill: C.GRAU });
  t17(s, 474, 224, 'Bolzen', { fill: C.GRAU });
  t17(s, cx, 312, o.spielText, { 'text-anchor': 'middle', fill: o.spiel > 0 ? C.M : C.F, 'font-weight': 700 });
  return s;
}

/** Draufsicht im ungünstigsten Fall: Bohrung nach rechts, Bolzen nach links verschoben. */
export function versatzSkizze(o: { d: string; dw: string; mmvs: string; mitSpiel: boolean }): SVGSVGElement {
  const s = blatt(400, 'Bohrung und Bolzen gegeneinander verschoben');
  const cx = 230, cy = 205, R = 140, e = 26, g = o.mitSpiel ? 9 : 0, r = R - 2 * e - g;
  s.append(el('circle', { cx: cx + e, cy, r: R, fill: '#fff', stroke: C.INK, 'stroke-width': BREIT }));
  s.append(el('circle', { cx: cx - e, cy, r, fill: ZONE, stroke: C.INK, 'stroke-width': BREIT }));
  s.append(el('circle', { cx, cy, r: R - e, fill: 'none', stroke: C.R, 'stroke-width': 2, 'stroke-dasharray': '9 5' }));
  mitte(s, cx - R - 10, cy, cx + R + 40, cy);
  mitte(s, cx, cy - R - 22, cx, cy + R + 22);
  s.append(el('circle', { cx: cx + e, cy, r: 4.5, fill: C.INK }));
  s.append(el('circle', { cx: cx - e, cy, r: 4.5, fill: C.V }));
  const x = 420;
  t17(s, x, 90, `Bohrung ⌀${o.d}`);
  t17(s, x, 113, 'ganz nach rechts');
  t17(s, x, 170, `Schraube ⌀${o.dw}`, { fill: C.V });
  t17(s, x, 193, 'ganz nach links', { fill: C.V });
  t17(s, x, 250, 'immer frei', { fill: C.R });
  t17(s, x, 273, `MMVS ⌀${o.mmvs}`, { fill: C.R });
  t17(s, 20, 28, 'Draufsicht, Versatz stark vergrössert', { fill: C.GRAU });
  t17(s, 20, 385, 'Kreuz der Mittellinien = Sollage', { fill: C.GRAU });
  return s;
}

// ---------- Toleranzdiagramm: erlaubte Abweichung über dem Istmass ----------
export interface DiagPunkt { d: number; f: number; lab: string; ok: boolean }
/** innen = Bohrung (MMS links). mms, lms, t in mm. Hellblau = t, orange = Zusatztoleranz. */
export function toleranzDiagramm(o: { innen: boolean; mms: number; lms: number; t: number; stellen: number; punkte?: DiagPunkt[]; achse: string }): SVGSVGElement {
  const s = blatt(410, 'Erlaubte Abweichung über dem Istmass');
  const T = Math.abs(o.lms - o.mms);
  const x0 = 170, x1 = 500, yu = 330, yo = 90;
  const fMax = Math.max(o.t + T, ...(o.punkte ?? []).map((p) => p.f));
  const lo = Math.min(o.mms, o.lms);
  const X = (d: number) => x0 + ((d - lo) / T) * (x1 - x0);
  const Y = (f: number) => yu - (f / fMax) * (yu - yo);
  const f = (n: number) => n.toFixed(o.stellen).replace('.', ',');
  const xm = X(o.mms), xl = X(o.lms);
  s.append(el('polygon', { points: punkte([[x0, yu], [x1, yu], [x1, Y(o.t)], [x0, Y(o.t)]]), fill: '#dbe8f6', stroke: 'none' }));
  s.append(el('polygon', { points: punkte([[xm, Y(o.t)], [xl, Y(o.t)], [xl, Y(o.t + T)]]), fill: ZONE, stroke: 'none' }));
  s.append(el('line', { x1: xm, y1: Y(o.t), x2: xl, y2: Y(o.t + T), stroke: C.V, 'stroke-width': 2.4 }));
  s.append(el('line', { x1: x0, y1: Y(o.t), x2: x1, y2: Y(o.t), stroke: C.L, 'stroke-width': 1.6 }));
  [x0, x1].forEach((x) => s.append(el('line', { x1: x, y1: yu, x2: x, y2: yo - 12, stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': '5 4' })));
  // Achsen
  hinweislinie(s, [[90, yu], [600, yu]]);
  hinweislinie(s, [[90, yu], [90, 45]]);
  t17(s, 20, 28, 'erlaubte Abweichung in mm');
  t17(s, 330, 398, o.achse, { 'text-anchor': 'middle' });
  const mitteText = (x: number, y: number, t: string, fill: string = C.INK) => t17(s, x, y, t, { 'text-anchor': 'middle', fill });
  mitteText(xm, yu + 22, f(o.mms)); mitteText(xm, yu + 43, 'MMS', C.GRAU);
  mitteText(xl, yu + 22, f(o.lms)); mitteText(xl, yu + 43, 'LMS', C.GRAU);
  hilf(s, 86, Y(o.t), 94, Y(o.t));
  t17(s, 80, Y(o.t) + 6, f(o.t), { 'text-anchor': 'end', fill: C.L });
  hilf(s, 86, Y(o.t + T), 94, Y(o.t + T));
  t17(s, 80, Y(o.t + T) + 6, f(o.t + T), { 'text-anchor': 'end', fill: C.V });
  const xt = o.innen ? x0 + 14 : x1 - 14, anker = o.innen ? 'start' : 'end';
  t17(s, xt, yo + 6, 'Zusatztoleranz', { fill: C.V, 'text-anchor': anker });
  if (o.innen) kreisBuchstabe(s, 'M', xt + 136, yo, 11, C.V);
  // Punkte, Nummer jeweils an der ersten freien Stelle daneben
  const belegt: Pt[] = (o.punkte ?? []).map((p) => [X(p.d), Y(p.f)]);
  (o.punkte ?? []).forEach((p) => {
    const x = X(p.d), y = Y(p.f), farbe = p.ok ? C.M : C.F;
    s.append(el('circle', { cx: x, cy: y, r: 6, fill: farbe }));
    const orte: Pt[] = [[15, -14], [15, 14], [-15, -14], [-15, 14], [0, -21], [0, 21], [18, 0], [-18, 0]];
    // frei von Grenzlinien (senkrecht), Toleranz t (waagrecht) und der schrägen Grenze
    const frei = ([a, b]: Pt) => {
      const u = x + a, v = y + b, drin = u > x0 - 8 && u < x1 + 8;
      const schraeg = Y(o.t) + ((u - xm) / (xl - xm)) * (Y(o.t + T) - Y(o.t));
      return Math.abs(u - x0) > 9 && Math.abs(u - x1) > 9 && !(drin && (Math.abs(v - Y(o.t)) < 11 || Math.abs(v - schraeg) < 13));
    };
    const [dx, dy] = [...orte.filter(frei), ...orte].find(([a, b]) => belegt.every(([u, v]) => (u === x && v === y) || Math.abs(u - x - a) > 15 || Math.abs(v - y - b) > 17)) ?? orte[0];
    belegt.push([x + dx, y + dy]);
    t17(s, x + dx, y + dy + 6, p.lab, { fill: farbe, 'font-weight': 700, 'text-anchor': 'middle' });
  });
  return s;
}

// ---------- Halteplatte mit einer Bohrung (Draufsicht) ----------
export function halteplatte(o: { d: string; t: string; x: number; y: number }): SVGSVGElement {
  const s = blatt(400, 'Halteplatte mit Bohrung');
  const x0 = 120, y0 = 130, W = 260, H = 170, cx = x0 + 110, cy = y0 + H - 90, r = 24;
  flaeche(s, [[x0, y0], [x0 + W, y0], [x0 + W, y0 + H], [x0, y0 + H]]);
  s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': BREIT }));
  mitte(s, cx - r - 8, cy, cx + r + 8, cy);
  mitte(s, cx, cy - r - 8, cx, cy + r + 8);
  const ym = y0 + H + 34, xm = x0 - 34;
  hilf(s, x0, y0 + H + 3, x0, ym + 8);
  hilf(s, cx, cy + r + 9, cx, ym + 8);
  masslinie(s, x0, ym, cx, ym);
  tedMass(s, (x0 + cx) / 2, ym, String(o.x));
  hilf(s, x0 - 3, y0 + H, xm - 8, y0 + H);
  hilf(s, cx - r - 9, cy, xm - 8, cy);
  masslinie(s, xm, cy, xm, y0 + H);
  tedMass(s, xm, cy + 45, String(o.y));
  bezug(s, x0 + W - 40, y0 + H, 'B', 'down', 12);
  bezug(s, x0, y0 + 26, 'C', 'left', 8);
  t17(s, 400, 385, 'A = Rückseite', { fill: C.GRAU });
  const ix = 330, iy = 60;
  t17(s, ix, iy - 8, o.d);
  indikator(s, ix, iy, [luft(z('position', o.t, ['A', 'B', 'C'], { zone: '⌀', mod: ['M'] }))]);
  // Durchmesser-Masslinie durch die Bohrung, Hinweislinie vom Indikator
  const kx = cx + 60, ky = iy + 15, dl = Math.hypot(cx - kx, cy - ky);
  hinweislinie(s, [[ix, ky], [kx, ky], [cx + ((cx - kx) / dl) * r, cy + ((cy - ky) / dl) * r]]);
  return s;
}

// ---------- Platte mit zwei Bohrungen und Funktionslehre ----------
export function funktionslehre(o: { d: string; t: string; p: number; stift: string; loesung?: boolean }): SVGSVGElement {
  const s = blatt(480, 'Platte mit zwei Bohrungen und Funktionslehre');
  const xa = 160, xb = 320, r = 26, rs = 21, xl = 90, xr = 400, yo = 150, yu = 205;
  // Platte im Schnitt
  flaeche(s, [[xl, yo], [xa - r, yo], [xa - r, yu], [xl, yu]], true);
  flaeche(s, [[xa + r, yo], [xb - r, yo], [xb - r, yu], [xa + r, yu]], true);
  flaeche(s, [[xb + r, yo], [xr, yo], [xr, yu], [xb + r, yu]], true);
  [xa, xb].forEach((x) => { kante(s, x - r, yo, x + r, yo); kante(s, x - r, yu, x + r, yu); });
  // Masse über der Platte
  const ym = 105, yt = 52;
  [xa, xb].forEach((x) => mitte(s, x, yt - 8, x, yu + 14));
  masslinie(s, xa, yt, xb, yt);
  tedMass(s, (xa + xb) / 2, yt, String(o.p));
  hilf(s, xb - r, yo - 3, xb - r, ym - 7);
  hilf(s, xb + r, yo - 3, xb + r, ym - 7);
  masslinie(s, xb - r, ym, xb + r, ym);
  massIndikator(s, 374, ym - 15, `2× ${o.d}`, z('position', `${o.t} CZ`, ['A'], { zone: '⌀', mod: ['M'] }), [[374, ym], [xb + r, ym]]);
  bezug(s, 240, yu, 'A', 'down', 8);
  t17(s, 416, 184, 'Werkstück', { fill: C.GRAU });
  // Lehre in der Ansicht
  const ys = 290, yp = 365, ye = 415;
  flaeche(s, [[xl, yp], [xa - rs, yp], [xa - rs, ys], [xa + rs, ys], [xa + rs, yp], [xb - rs, yp], [xb - rs, ys], [xb + rs, ys], [xb + rs, yp], [xr, yp], [xr, ye], [xl, ye]]);
  [xa, xb].forEach((x) => { kante(s, x - rs, yp, x + rs, yp); mitte(s, x, ys - 14, x, ye + 44); });
  masslinie(s, xa, ye + 34, xb, ye + 34);
  tedMass(s, (xa + xb) / 2, ye + 34, String(o.p));
  t17(s, 416, 400, 'Funktionslehre', { fill: C.GRAU });
  // Stiftdurchmesser rechts am Prüfstift
  masslinie(s, xb - rs, ys + 34, xb + rs, ys + 34);
  hilf(s, xb + rs, ys + 34, 416, ys + 34);
  t17(s, 420, ys + 40, `2× ⌀${o.stift}`, { fill: o.loesung ? C.R : C.V, 'font-weight': 700 });
  return s;
}

// ---------- Rollenbock mit zwei fluchtenden Bohrungen ----------
export function rollenbock(o: { d: string; h: number }): SVGSVGElement {
  const s = blatt(470, 'Rollenbock mit zwei fluchtenden Bohrungen');
  const y1 = 170, y2 = 210, y3 = 254, y4 = 350, y5 = 400, ya = (y2 + y3) / 2;
  const a: Pt = [130, 190], b: Pt = [330, 390];
  // Schnitt: über den Bohrungen, unter den Bohrungen mit Grundplatte
  flaeche(s, [[a[0], y1], [a[1], y1], [a[1], y2], [a[0], y2]], true);
  flaeche(s, [[b[0], y1], [b[1], y1], [b[1], y2], [b[0], y2]], true);
  flaeche(s, [[80, y4], [a[0], y4], [a[0], y3], [a[1], y3], [a[1], y4], [b[0], y4], [b[0], y3], [b[1], y3], [b[1], y4], [440, y4], [440, y5], [80, y5]], true);
  [...a, ...b].forEach((x) => kante(s, x, y2, x, y3));
  mitte(s, a[0] - 18, ya, b[1] + 18, ya);
  // Bohrungsmass zwischen den Wangen
  const xm = 226;
  hilf(s, a[1] + 3, y2, xm + 7, y2);
  hilf(s, a[1] + 3, y3, xm + 7, y3);
  masslinie(s, xm, y2, xm, y3);
  massIndikator(s, 256, 60, o.d, z('position', '0 CZ', ['A', 'B'], { zone: '⌀', mod: ['M'] }), [[256, 75], [xm, 75], [xm, y2]]);
  // Höhe als TED
  const xr = 500;
  hilf(s, b[1] + 22, ya, xr + 8, ya);
  hilf(s, 443, y5, xr + 8, y5);
  masslinie(s, xr, ya, xr, y5);
  tedMass(s, xr, (ya + y5) / 2, String(o.h));
  t17(s, xr - 20, (ya + y5) / 2 + 6, '2×', { 'text-anchor': 'end' });
  bezug(s, 140, y5, 'A', 'down', 10);
  t17(s, 240, 452, 'B = Rückseite des Bocks', { fill: C.GRAU });
  return s;
}

/** Zwei Bohrungen gegeneinander versetzt, dazwischen passt der ideale Bolzen mit MMVS. Schematisch, stark vergrössert. */
export function achsversatz(o: { mmvs: string; ist: string; versatz: string }): SVGSVGElement {
  const s = blatt(380, 'Grösster Achsversatz der zwei Bohrungen');
  const g = 13; // halber Versatz in px
  const y0 = 160, y1 = 230; // Grenze MMVS
  const bohr = (xa: number, xb: number, hoch: boolean) => {
    const o1 = hoch ? y0 - 2 * g : y0, u1 = hoch ? y1 : y1 + 2 * g;
    flaeche(s, [[xa, 90], [xb, 90], [xb, o1], [xa, o1]], true);
    flaeche(s, [[xa, u1], [xb, u1], [xb, 300], [xa, 300]], true);
    kante(s, xa, o1, xa, u1);
    kante(s, xb, o1, xb, u1);
    return (o1 + u1) / 2;
  };
  const ml = bohr(90, 180, true), mr = bohr(320, 410, false);
  grenze(s, 60, y0, 440, y0);
  grenze(s, 60, y1, 440, y1);
  mitte(s, 70, ml, 470, ml, C.L);
  mitte(s, 318, mr, 470, mr, C.L);
  pfeilBlau(s, 456, ml - 34, 456, ml);
  pfeilBlau(s, 456, mr + 34, 456, mr);
  t17(s, 480, (ml + mr) / 2 - 4, 'Achsversatz', { fill: C.L });
  t17(s, 480, (ml + mr) / 2 + 20, o.versatz, { fill: C.L, 'font-weight': 700 });
  t17(s, 246, 203, `MMVS ⌀${o.mmvs}`, { fill: C.R, 'text-anchor': 'middle' });
  t17(s, 20, 34, 'Schematisch, Versatz stark vergrössert', { fill: C.GRAU });
  t17(s, 20, 62, `Beide Bohrungen ⌀${o.ist}`, {});
  t17(s, 20, 345, 'Der gerade Bolzen (violett) passt gerade noch durch beide Bohrungen.', { fill: C.R, 'font-size': 16 });
  return s;
}

// ---------- Passleiste: Ebenheit der Mittelebene ----------
export function passleiste(o: { d: string; t: string; mods: Mod[] }): SVGSVGElement {
  const s = blatt(280, 'Passleiste, Dicke mit Ebenheit der Mittelebene');
  const x0 = 60, x1 = 270, y0 = 150, y1 = 214;
  flaeche(s, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  mitte(s, x0 - 14, (y0 + y1) / 2, x1 + 14, (y0 + y1) / 2);
  const xm = 312;
  hilf(s, x1 + 3, y0, xm + 8, y0);
  hilf(s, x1 + 3, y1, xm + 8, y1);
  masslinie(s, xm, y0, xm, y1);
  massIndikator(s, 350, 60, o.d, z('ebenheit', o.t, [], { mod: o.mods }), [[350, 75], [xm, 75], [xm, y0]]);
  t17(s, 60, 256, 'Toleriert: Mittelebene der Leiste (Ansicht von vorne)', { fill: C.GRAU });
  return s;
}

/** Drei Zustände der Leiste zwischen den Grenzen MMVS: krumm bei MMS, gerade und dick, dünn und stark krumm. */
export function leistenZustaende(o: { mmvs: string; z: { d: string; f: string }[] }): SVGSVGElement {
  const s = blatt(330, 'Drei Leisten zwischen denselben Grenzen');
  const yo = 110, yu = 210, B = 160;
  grenze(s, 20, yo, 620, yo);
  grenze(s, 20, yu, 620, yu);
  const form = [{ h: 70, f: 30 }, { h: 100, f: 0 }, { h: 50, f: 50 }];
  form.forEach(({ h, f }, i) => {
    const x = 36 + i * 200;
    // Bogen: Unterseite liegt an den Enden auf der unteren Grenze, Oberseite berührt in der Mitte die obere Grenze
    const c = 2 * f;
    s.append(el('path', { d: `M${x},${yu} Q${x + B / 2},${yu - c} ${x + B},${yu} L${x + B},${yu - h} Q${x + B / 2},${yu - h - c} ${x},${yu - h} Z`, fill: FUELL, stroke: C.INK, 'stroke-width': BREIT, 'stroke-linejoin': 'round' }));
    t17(s, x + B / 2, 250, `Dicke ${o.z[i].d}`, { 'text-anchor': 'middle' });
    t17(s, x + B / 2, 276, `Ebenheit ${o.z[i].f}`, { 'text-anchor': 'middle', fill: C.V });
  });
  t17(s, 20, 34, `Grenzen: MMVS ${o.mmvs} (violett)`, { fill: C.R });
  t17(s, 20, 62, 'Krümmung stark vergrössert', { fill: C.GRAU });
  t17(s, 320, 314, 'Überall: Dicke + Ebenheit = MMVS', { 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

// ---------- Buchse: Koaxialität mit L, Mindestwanddicke ----------
export function buchse(o: { da: string; di: string; t: string; mod: Mod }): SVGSVGElement {
  const s = blatt(450, 'Buchse im Längsschnitt');
  const x0 = 190, x1 = 400, cy = 210, ra = 100, ri = 50;
  flaeche(s, [[x0, cy - ra], [x1, cy - ra], [x1, cy - ri], [x0, cy - ri]], true);
  flaeche(s, [[x0, cy + ri], [x1, cy + ri], [x1, cy + ra], [x0, cy + ra]], true);
  kante(s, x0, cy - ri, x0, cy + ri);
  kante(s, x1, cy - ri, x1, cy + ri);
  mitte(s, x0 - 16, cy, x1 + 16, cy);
  // aussen rechts, Bezug A an der Masslinie
  const xr = 460;
  hilf(s, x1 + 3, cy - ra, xr + 8, cy - ra);
  hilf(s, x1 + 3, cy + ra, xr + 8, cy + ra);
  masslinie(s, xr, cy - ra, xr, cy + ra);
  t17(s, xr - 8, cy, o.da, { 'text-anchor': 'middle', transform: `rotate(-90 ${xr - 8} ${cy})` });
  bezug(s, xr, cy - ra, 'A', 'up', 12);
  // innen links, Indikator unten
  const xl = 140;
  hilf(s, x0 - 3, cy - ri, xl - 8, cy - ri);
  hilf(s, x0 - 3, cy + ri, xl - 8, cy + ri);
  masslinie(s, xl, cy - ri, xl, cy + ri);
  massIndikator(s, 190, 380, o.di, z('koaxialitaet', o.t, ['A'], { zone: '⌀', mod: [o.mod] }), [[190, 395], [xl, 395], [xl, cy + ri]]);
  return s;
}

/** Stirnansicht: Bohrung verschoben, berührt innen die Grenze LMVS (violett). Dünnste Stelle links. */
export function wanddicke(o: { lmvs: string; da: string; s: string }): SVGSVGElement {
  const s = blatt(400, 'Dünnste Wand bei verschobener Bohrung');
  const cx = 220, cy = 210, R = 150, rg = 88, e = 14;
  s.append(el('circle', { cx, cy, r: R, fill: FUELL, stroke: C.INK, 'stroke-width': BREIT }));
  s.append(el('circle', { cx: cx - e, cy, r: rg - e, fill: '#fff', stroke: C.INK, 'stroke-width': BREIT }));
  s.append(el('circle', { cx, cy, r: rg, fill: 'none', stroke: C.R, 'stroke-width': 2, 'stroke-dasharray': '9 5' }));
  mitte(s, cx - R - 14, cy, cx + R + 14, cy);
  mitte(s, cx, cy - R - 14, cx, cy + R + 14);
  s.append(el('line', { x1: cx - R, y1: cy, x2: cx - rg, y2: cy, stroke: C.L, 'stroke-width': 2.4, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
  s.append(el('polyline', { points: `${cx - R + 31},${cy} ${cx - R + 31},${cy - 150} ${cx - R - 10},${cy - 150}`, fill: 'none', stroke: C.L, 'stroke-width': 1 }));
  t17(s, 20, 30, 's_min', { fill: C.L, 'font-weight': 700 });
  t17(s, 20, 52, `${o.s} mm`, { fill: C.L, 'font-weight': 700 });
  const x = 400;
  t17(s, x, 110, `aussen ⌀${o.da}`);
  t17(s, x, 134, '(kleinste Buchse)');
  t17(s, x, 200, `LMVS ⌀${o.lmvs}`, { fill: C.R });
  t17(s, x, 224, 'Die Bohrung bleibt', { fill: C.R });
  t17(s, x, 248, 'immer innerhalb.', { fill: C.R });
  t17(s, 330, 388, 'Versatz stark vergrössert', { fill: C.GRAU });
  return s;
}

// ---------- Nabe mit Schlüsselflächen: Position ebener Flächen zur Achse A ----------
export function flaechenNabe(o: { n: 4 | 6; e: number; t: string; bohrung: string; mod: 'CZ' | 'SZ'; zonen?: boolean }): SVGSVGElement {
  const s = blatt(450, 'Nabe mit ebenen Flächen um die Achse A');
  const cx = 280, cy = 205, a = o.n === 4 ? 105 : 115, rb = 38, g = 12;
  const ecke = (r: number, i: number): Pt => {
    const w = ((i + 0.5) * 2 * Math.PI) / o.n, R = r / Math.cos(Math.PI / o.n);
    return [cx + R * Math.cos(w), cy - R * Math.sin(w)];
  };
  const poly = (r: number) => Array.from({ length: o.n }, (_, i) => ecke(r, i));
  if (o.zonen) {
    s.append(el('polygon', { points: punkte(poly(a + g)), fill: ZONE, stroke: C.V, 'stroke-width': 1.4, 'stroke-dasharray': '8 4' }));
    s.append(el('polygon', { points: punkte(poly(a - g)), fill: FUELL, stroke: C.V, 'stroke-width': 1.4, 'stroke-dasharray': '8 4' }));
    s.append(el('polygon', { points: punkte(poly(a)), fill: 'none', stroke: C.INK, 'stroke-width': 1, 'stroke-dasharray': '12 4 2 4' }));
    s.append(el('path', { d: `M${cx - 9},${cy - 9}L${cx + 9},${cy + 9}M${cx - 9},${cy + 9}L${cx + 9},${cy - 9}`, stroke: C.F, 'stroke-width': 3 }));
    t17(s, cx + 14, cy - 14, 'Achse A', { fill: C.F });
    pfeilBlau(s, cx + a - g - 40, cy + 34, cx + a - g, cy + 34);
    pfeilBlau(s, cx + a + g + 40, cy + 34, cx + a + g, cy + 34);
    t17(s, cx + a + g + 46, cy + 40, `Zone ${o.t}`, { fill: C.L });
    masslinie(s, cx, cy + a + 45, cx + a, cy + a + 45);
    hilf(s, cx, cy + 14, cx, cy + a + 53);
    hilf(s, cx + a, cy + 20, cx + a, cy + a + 53);
    tedMass(s, cx + a / 2, cy + a + 45, String(o.e));
    t17(s, 20, 32, 'Zonen stark vergrössert', { fill: C.GRAU });
    t17(s, 20, 435, `${o.n} Zonen, je zwei parallele Ebenen um die Sollfläche`, { fill: C.V });
    return s;
  }
  flaeche(s, poly(a));
  s.append(el('circle', { cx, cy, r: rb, fill: '#fff', stroke: C.INK, 'stroke-width': BREIT }));
  const aussen = a / Math.cos(Math.PI / o.n) + 14;
  mitte(s, cx - a - 16, cy, cx + a + 16, cy);
  mitte(s, cx, cy - (o.n === 4 ? a + 16 : aussen), cx, cy + (o.n === 4 ? a + 16 : aussen));
  // Bohrung = Bezug A, Mass links
  const xl = 110;
  hilf(s, cx, cy - rb, xl - 8, cy - rb);
  hilf(s, cx, cy + rb, xl - 8, cy + rb);
  masslinie(s, xl, cy - rb, xl, cy + rb);
  t17(s, xl - 10, cy + 6, o.bohrung, { 'text-anchor': 'end' });
  bezug(s, xl, cy - rb, 'A', 'up', 14);
  // Abstand Achse – rechte Fläche als TED
  const ym = cy + (o.n === 4 ? a : aussen - 14) + 40;
  const yf = ecke(a, o.n - 1)[1];
  hilf(s, cx, ym - 20, cx, ym + 8);
  hilf(s, cx + a, yf + 3, cx + a, ym + 8);
  masslinie(s, cx, ym, cx + a, ym);
  tedMass(s, cx + a / 2, ym, String(o.e));
  t17(s, cx - 8, ym + 6, `${o.n}×`, { 'text-anchor': 'end' });
  if (o.n === 6) {
    // Innenwinkel an der Ecke rechts unten, theoretisch genau
    const [ex, ey] = ecke(a, 5), rr = 46;
    const c30 = Math.cos(Math.PI / 6) * rr, s30 = Math.sin(Math.PI / 6) * rr;
    s.append(el('path', { d: `M${ex},${ey - rr} A${rr} ${rr} 0 0 0 ${ex - c30},${ey + s30}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
    hilf(s, ex - c30, ey - s30, ex + 42, ey - s30);
    t17(s, ex + 48, ey - s30 + 6, '6×');
    tedMass(s, ex + 98, ey - s30, '120°');
  }
  // Indikator an der rechten Fläche
  const ix = 440, iy = 120;
  t17(s, ix, iy - 8, `${o.n}×`);
  indikator(s, ix, iy, [z('position', `${o.t} ${o.mod}`, ['A'])]);
  hinweislinie(s, [[ix, iy + 15], [cx + a + 24, iy + 15], [cx + a + 24, cy - 26], [cx + a, cy - 26]]);
  return s;
}
