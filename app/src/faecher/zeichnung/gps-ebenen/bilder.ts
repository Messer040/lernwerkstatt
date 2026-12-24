// Bilder für das Kapitel «Ringsum und Ebenen-Indikatoren» (GPS-Paket G7, A16, 22.12.2026). Eigene Motive.
// Form der Indikatoren nach Normen-Auszug: Fig. 128/2 (Schnittebene, links spitz), Fig. 129/1 (Orientierungsebene, beidseitig spitz),
// Fig. 129/2 (Kollektionsebene, Kreis links), Fig. 129/3 (Richtungselement, Pfeil links); direkt am Toleranzindikator angehängt.
// Ringsum-Kreis: NA Fig. 133/2, SZ und UF: Fig. 134/1–2, eingeschränkter Bereich: Fig. 138/1–4.
// Referenzen (privat, ISO-GPS-Guide): K0897, K0905, K0936, K0956, K0957, K0959–K0969, K0829.
import { C, blatt, el, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator, indikatorBreite, symbol, tedMass } from '../../../core/draw/gps';
import type { GtZeile, SymId } from '../../../core/gps';

type S = SVGSVGElement;
type P = [number, number];
const BREIT = 2.4;
const FUELL = '#eef2f7';
const ZONE = '#fde7d9';

const poly = (s: S, pts: number[][], a: Record<string, string | number> = {}) =>
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill: FUELL, stroke: C.INK, 'stroke-width': BREIT, 'stroke-linejoin': 'round', ...a }));
const ln = (s: S, x1: number, y1: number, x2: number, y2: number, a: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 1, ...a }));
const kante = (s: S, x1: number, y1: number, x2: number, y2: number) => ln(s, x1, y1, x2, y2, { 'stroke-width': BREIT });
const verdeckt = (s: S, x1: number, y1: number, x2: number, y2: number) => ln(s, x1, y1, x2, y2, { 'stroke-dasharray': '10 4', 'stroke-width': 1.3 });
const mitte = (s: S, x1: number, y1: number, x2: number, y2: number) => ln(s, x1, y1, x2, y2, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });
const mass = (s: S, x1: number, y1: number, x2: number, y2: number, f: 'D' | 'L' = 'D') =>
  ln(s, x1, y1, x2, y2, { stroke: f === 'L' ? C.L : C.INK, 'marker-start': ref(s, f), 'marker-end': ref(s, f) });
/** Nummer im Kreis */
function nummer(s: S, x: number, y: number, n: number | string, farbe: string = C.L) {
  s.append(el('circle', { cx: x, cy: y, r: 11.5, fill: '#fff', stroke: farbe, 'stroke-width': 1.4 }));
  txt(s, x, y + 6, String(n), { 'text-anchor': 'middle', 'font-size': 17, fill: farbe });
}

// ---------- Indikatoren ----------
export type IndArt = 'schnitt' | 'orient' | 'richtung' | 'kollektion';
export interface Ind { art: IndArt; sym: SymId; b: string }
const ZELLE = 29, HOCH = 30, SPITZ = 9;
const VOR: Record<IndArt, number> = { schnitt: SPITZ, orient: SPITZ, richtung: 24, kollektion: 14 };
export const indBreite = (i: Ind) => VOR[i.art] + 2 * ZELLE + (i.art === 'orient' ? SPITZ : 0);

/** Zeichnet einen Ebenen- oder Richtungselement-Indikator, linke Spitze bei (x, y + 15). Gibt die Breite zurück. */
export function ebenenIndikator(s: S, x: number, y: number, i: Ind, farbe: string = C.INK): number {
  const a = x + VOR[i.art], e = a + 2 * ZELLE, ym = y + HOCH / 2, st = { fill: '#fff', stroke: farbe, 'stroke-width': 1.3 };
  if (i.art === 'schnitt') poly(s, [[x, ym], [a, y], [e, y], [e, y + HOCH], [a, y + HOCH]], st);
  else if (i.art === 'orient') poly(s, [[x, ym], [a, y], [e, y], [e + SPITZ, ym], [e, y + HOCH], [a, y + HOCH]], st);
  else {
    if (i.art === 'kollektion') s.append(el('circle', { cx: x + 7, cy: ym, r: 7, ...st }));
    else hinweislinie(s, [[a, ym], [x, ym]], farbe);
    s.append(el('rect', { x: a, y, width: 2 * ZELLE, height: HOCH, ...st }));
  }
  if (i.art === 'schnitt' || i.art === 'orient') ln(s, a, y, a, y + HOCH, { stroke: farbe, 'stroke-width': 1.3 });
  ln(s, a + ZELLE, y, a + ZELLE, y + HOCH, { stroke: farbe, 'stroke-width': 1.3 });
  symbol(s, i.sym, a + ZELLE / 2, ym, 19, farbe);
  txt(s, a + 1.5 * ZELLE, y + 20.5, i.b, { 'text-anchor': 'middle', 'font-size': 16.6, fill: farbe });
  return indBreite(i);
}

/** Toleranzindikator mit angehängten Indikatoren. Gibt die ganze Breite zurück. */
export function angabe(s: S, x: number, y: number, z: GtZeile, inds: Ind[] = [], oben = ''): number {
  indikator(s, x, y, [z]);
  let cx = x + indikatorBreite([z]);
  for (const i of inds) cx += ebenenIndikator(s, cx, y, i);
  if (oben) txt(s, x, y - 7, oben, { 'font-size': 17 });
  return cx - x;
}

export type Rund = 'ohne' | 'ringsum' | 'rundherum';
/** Hinweislinie mit Knick; am Knick kein Kreis, Kreis (ringsum) oder Doppelkreis (rundherum). */
function hinweis(s: S, start: P, knick: P, ziel: P, rund: Rund, punkt = false) {
  if (punkt) {
    ln(s, ...start, ...knick, { 'stroke-width': 1.2 });
    ln(s, ...knick, ...ziel, { 'stroke-width': 1.2 });
    s.append(el('circle', { cx: ziel[0], cy: ziel[1], r: 3.5, fill: C.INK }));
  } else hinweislinie(s, [start, knick, ziel]);
  if (rund === 'ohne') return;
  const k = (r: number) => s.append(el('circle', { cx: knick[0], cy: knick[1], r, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
  k(rund === 'ringsum' ? 6 : 8.5);
  if (rund === 'rundherum') k(4.5);
}

// ---------- Profilteil: Vorderansicht und Seitenansicht von links ----------
export type ProfilArt = 'schraege' | 'stufe' | 'stufeFase' | 'tform';
/** Umriss in mm-ähnlichen Einheiten (y nach oben), Loch, sichtbare und verdeckte Höhen in der Seitenansicht. */
export const PROFILE: Record<ProfilArt, { pts: P[]; oben: number; loch: P; sicht: number[]; weg: number[] }> = {
  schraege: { pts: [[0, 0], [200, 0], [200, 130], [70, 130], [0, 60]], oben: 2, loch: [125, 62], sicht: [60], weg: [] },
  stufe: { pts: [[0, 0], [200, 0], [200, 130], [90, 130], [90, 70], [0, 70]], oben: 2, loch: [145, 62], sicht: [70], weg: [] },
  stufeFase: { pts: [[0, 0], [210, 0], [210, 85], [165, 130], [90, 130], [90, 65], [0, 65]], oben: 3, loch: [140, 58], sicht: [65], weg: [85] },
  tform: { pts: [[0, 0], [240, 0], [240, 70], [165, 70], [165, 130], [75, 130], [75, 70], [0, 70]], oben: 4, loch: [120, 60], sicht: [70], weg: [] },
};
export const flaechen = (a: ProfilArt) => PROFILE[a].pts.length;

export interface ProfilBild { art: ProfilArt; loch: boolean; wert: string; mod: 'CZ' | 'SZ' | 'UF'; rund: Rund; loesung?: boolean }
export function profilteil(o: ProfilBild): S {
  const s = blatt(345, 'Profilteil mit Flächenprofil ringsum');
  const p = PROFILE[o.art], k = 1.2, x0 = 60, yb = 310;
  const X = (x: number) => x0 + x * k, Y = (y: number) => yb - y * k;
  const pts = p.pts.map(([x, y]) => [X(x), Y(y)]);
  poly(s, pts);
  const r = 18 * k, [lx, ly] = [X(p.loch[0]), Y(p.loch[1])];
  if (o.loch) {
    s.append(el('circle', { cx: lx, cy: ly, r, fill: '#fff', stroke: C.INK, 'stroke-width': BREIT }));
    mitte(s, lx - r - 9, ly, lx + r + 9, ly);
    mitte(s, lx, ly - r - 9, lx, ly + r + 9);
  }
  // Seitenansicht von links (rechts daneben): rechte Kante = Vorderfläche
  const xs = 440, xe = 505, yo = Y(130);
  poly(s, [[xs, yb], [xe, yb], [xe, yo], [xs, yo]]);
  p.sicht.forEach((y) => kante(s, xs, Y(y), xe, Y(y)));
  p.weg.forEach((y) => verdeckt(s, xs, Y(y), xe, Y(y)));
  if (o.loch) {
    verdeckt(s, xs, ly - r, xe, ly - r);
    verdeckt(s, xs, ly + r, xe, ly + r);
    mitte(s, xs - 9, ly, xe + 9, ly);
  }
  bezug(s, xe, yo + 26, 'A', 'right', 12);
  // Angabe
  const rechts = pts[p.oben], links = pts[(p.oben + 1) % pts.length];
  const px = links[0] + (rechts[0] - links[0]) * 0.28;
  const z: GtZeile = { sym: 'flaechenprofil', zone: '', wert: o.mod === 'UF' ? o.wert : `${o.wert} ${o.mod}`, mod: [], bezug: ['', '', ''] };
  const ix = px + 50, iy = 45;
  hinweis(s, [ix, iy + 15], [px, iy + 15], [px, yo], o.rund);
  angabe(s, ix, iy, z, o.rund === 'rundherum' ? [] : [{ art: 'kollektion', sym: 'parallelitaet', b: 'A' }], o.mod === 'UF' ? 'UF' : '');
  if (o.loesung) {
    poly(s, pts, { fill: 'none', stroke: C.V, 'stroke-width': 5, 'stroke-opacity': 0.7 });
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length], t = i === p.oben ? 0.3 : 0.5;
      const mx = a[0] + (b[0] - a[0]) * t, my = a[1] + (b[1] - a[1]) * t, l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      nummer(s, mx + ((b[1] - a[1]) / l) * -20, my + ((b[0] - a[0]) / l) * 20, i + 1, C.V);
    });
  }
  return s;
}

// ---------- Quader im 3D-Modell: Kollektionsebene parallel zu A, B oder C ----------
export type Seite = 'vorn' | 'hinten' | 'links' | 'rechts' | 'oben' | 'unten';
/** nr = Nummer jeder Fläche. b = Bezug im Kollektionsebenen-Indikator. */
export function quader3d(o: { nr: Record<Seite, number>; b?: 'A' | 'B' | 'C'; wert: string; gefragt?: Seite[] }): S {
  const s = blatt(450, 'Quader im 3D-Modell mit nummerierten Flächen');
  const v: P = [300, 380], l: P = [135, 285], r: P = [430, 305], h: P = [265, 210], H = 105;
  const hoch = ([x, y]: P): P => [x, y - H];
  const farbe = (f: Seite) => ({ fill: o.gefragt?.includes(f) ? '#fbd5bd' : f === 'oben' ? '#f7f9fc' : f === 'vorn' ? FUELL : '#dde4ed' });
  poly(s, [l, v, hoch(v), hoch(l)], farbe('vorn'));
  poly(s, [v, r, hoch(r), hoch(v)], farbe('rechts'));
  poly(s, [hoch(l), hoch(v), hoch(r), hoch(h)], farbe('oben'));
  // verdeckte Kanten
  verdeckt(s, ...h, ...l); verdeckt(s, ...h, ...r); verdeckt(s, ...h, ...hoch(h));
  const M = (...p: P[]): P => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
  const mv = M(l, v, hoch(v), hoch(l)), mr = M(v, r, hoch(r), hoch(v)), mo = M(hoch(l), hoch(v), hoch(r), hoch(h));
  nummer(s, mv[0] + 25, mv[1] + 5, o.nr.vorn);
  nummer(s, mr[0] + 5, mr[1] + 18, o.nr.rechts);
  nummer(s, mo[0] + 35, mo[1] + 14, o.nr.oben);
  // verdeckte Flächen: offener Kreis, gestrichelte Hinweislinie, Nummer aussen
  const hinten = (von: P, nach: P, n: number, wort: string, anker: 'start' | 'middle' | 'end', wx: number, wy: number) => {
    ln(s, ...von, ...nach, { stroke: C.L, 'stroke-dasharray': '6 4', 'stroke-width': 1.2 });
    s.append(el('circle', { cx: von[0], cy: von[1], r: 4, fill: '#fff', stroke: C.L, 'stroke-width': 1.3 }));
    nummer(s, ...nach, n);
    txt(s, nach[0] + wx, nach[1] + wy, wort, { 'font-size': 16.6, fill: C.GRAU, 'text-anchor': anker });
  };
  hinten([372, 215], [475, 130], o.nr.hinten, 'hinten', 'start', 18, 6);
  hinten([195, 200], [80, 125], o.nr.links, 'links', 'end', -18, 6);
  hinten([265, 300], [190, 420], o.nr.unten, 'unten', 'end', -18, 6);
  // Bezüge
  // Punkt auf der Fläche, Hinweislinie mit waagrechtem Stück, darauf steht das Bezugsdreieck
  const bz = (von: P, ecke: P, b: string, dir: 'up' | 'down', dx: number, zu = false) => {
    ln(s, ...von, ...ecke, { 'stroke-width': 1.2, ...(zu ? { 'stroke-dasharray': '6 4' } : {}) });
    ln(s, ...ecke, ecke[0] + dx, ecke[1], { 'stroke-width': 1.2 });
    s.append(el('circle', { cx: von[0], cy: von[1], r: zu ? 4 : 3.5, fill: zu ? '#fff' : C.INK, stroke: C.INK, 'stroke-width': 1.2 }));
    bezug(s, ecke[0] + dx * 0.6, ecke[1], b, dir, 6);
  };
  bz([165, 235], [95, 315], 'A', 'down', -42);
  bz([410, 270], [470, 270], 'C', 'down', 42);
  bz([345, 318], [430, 415], 'B', 'up', 42, true);
  if (o.b) {
    const z: GtZeile = { sym: 'flaechenprofil', zone: '', wert: `${o.wert} CZ`, mod: [], bezug: ['', '', ''] };
    hinweis(s, [300, 45], [255, 45], [255, 150], 'ringsum', true);
    angabe(s, 300, 30, z, [{ art: 'kollektion', sym: 'parallelitaet', b: o.b }]);
  }
  return s;
}

// ---------- Kontur mit Radius: SZ, CZ, UF ----------
export type ZonMod = 'SZ' | 'CZ' | 'UF';
/** Abdeckplatte mit einer grossen Rundung oben rechts. zone: Toleranzzonen einzeichnen (stark vergrössert). */
export function abdeckplatte(o: { R: number; wert: string; mod: ZonMod; zone?: boolean }): S {
  const s = blatt(o.zone ? 330 : 370, 'Abdeckplatte mit Flächenprofil ringsum');
  const x0 = 110, yo = 130, w = 260, h = 160, r = o.R * 2, xr = x0 + w, yb = yo + h;
  if (o.zone) {
    const band = (d: string, dx = 0, dy = 0, dreh = 0) => {
      const g = el('g', { transform: `translate(${dx} ${dy}) rotate(${dreh} ${x0 + w / 2} ${yo + h / 2})` });
      g.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 19 }), el('path', { d, fill: 'none', stroke: ZONE, 'stroke-width': 16 }));
      s.append(g);
    };
    if (o.mod === 'SZ') {
      band(`M${x0 + 14} ${yo}H${xr - r - 12}`, 0, -10, -1);
      band(`M${xr - r + 6} ${yo}A${r} ${r} 0 0 1 ${xr} ${yo + r - 6}`, 14, -12);
      band(`M${xr} ${yo + r + 14}V${yb - 14}`, 10, 4, 1.5);
      band(`M${xr - 14} ${yb}H${x0 + 14}`, 0, 12, 1);
      band(`M${x0} ${yb - 14}V${yo + 14}`, -12, 0, -1.5);
    } else band(`M${x0} ${yo}H${xr - r}A${r} ${r} 0 0 1 ${xr} ${yo + r}V${yb}H${x0}Z`);
    s.append(el('path', { d: `M${x0} ${yo}H${xr - r}A${r} ${r} 0 0 1 ${xr} ${yo + r}V${yb}H${x0}Z`, fill: 'none', stroke: C.INK, 'stroke-width': 1.2 }));
    txt(s, x0, 40, o.mod === 'SZ' ? 'SZ: 5 getrennte Zonen, jede liegt für sich' : `${o.mod}: eine durchgehende Zone um die Kontur`, { 'font-size': 18, fill: C.V });
    txt(s, x0, 66, `Zonenbreite ${o.wert}, stark vergrössert${o.mod === 'SZ' ? ' und verschoben' : ''}`, { 'font-size': 16.6, fill: C.GRAU });
    return s;
  }
  s.append(el('path', { d: `M${x0} ${yo}H${xr - r}A${r} ${r} 0 0 1 ${xr} ${yo + r}V${yb}H${x0}Z`, fill: FUELL, stroke: C.INK, 'stroke-width': BREIT }));
  // Radius als theoretisch genaues Mass, Mittelpunkt mit Kreuz
  const cx = xr - r, cy = yo + r, q = Math.SQRT1_2;
  mitte(s, cx - 14, cy, cx + 14, cy);
  mitte(s, cx, cy - 14, cx, cy + 14);
  ln(s, cx, cy, cx + r * q, cy - r * q, { 'marker-end': ref(s, 'D') });
  // Masse
  const m = yb + 36;
  ln(s, x0, yb + 3, x0, m + 7); ln(s, xr, yb + 3, xr, m + 7);
  mass(s, x0, m, xr, m); tedMass(s, x0 + w / 2, m, String(w / 2));
  const mx = x0 - 34;
  ln(s, x0 - 3, yo, mx - 7, yo); ln(s, x0 - 3, yb, mx - 7, yb);
  mass(s, mx, yo, mx, yb); tedMass(s, mx, yo + h / 2, String(h / 2));
  tedMass(s, cx - 32, cy - 3, `R${o.R}`);
  // Bezug F = Vorderseite: Punkt auf der Fläche
  ln(s, x0 + 50, yb - 30, x0 + 110, yb - 30, { 'stroke-width': 1.2 });
  s.append(el('circle', { cx: x0 + 50, cy: yb - 30, r: 3.5, fill: C.INK }));
  bezug(s, x0 + 100, yb - 30, 'F', 'up', 6);
  const z: GtZeile = { sym: 'flaechenprofil', zone: '', wert: o.mod === 'UF' ? o.wert : `${o.wert} ${o.mod}`, mod: [], bezug: ['', '', ''] };
  const zx = cx + r * Math.cos(Math.PI * 0.32), zy = cy - r * Math.sin(Math.PI * 0.32);
  hinweis(s, [400, 65], [zx + 28, 65], [zx, zy], 'ringsum');
  angabe(s, 400, 50, z, [{ art: 'kollektion', sym: 'parallelitaet', b: 'F' }], o.mod === 'UF' ? 'UF' : '');
  return s;
}

// ---------- Vier Indikatoren zum Zuordnen ----------
export function indikatorTafel(inds: Ind[], worte?: string[]): S {
  const s = blatt(40 + inds.length * 62, 'Vier Indikatoren');
  inds.forEach((d, i) => {
    const y = 26 + i * 62;
    if (inds.length > 1) nummer(s, 60, y + 15, i + 1);
    s.append(el('rect', { x: 110, y, width: 110, height: 30, fill: '#fff', stroke: C.GRAU, 'stroke-width': 1.3 }));
    ln(s, 140, y, 140, y + 30, { stroke: C.GRAU, 'stroke-width': 1.3 });
    txt(s, 180, y + 19, '…', { 'text-anchor': 'middle', 'font-size': 18, fill: C.GRAU });
    ebenenIndikator(s, 220, y, d);
    if (worte) txt(s, 325, y + 21, worte[i], { 'font-size': 18, fill: C.V });
  });
  return s;
}

// ---------- Keilschuh: Linienprofil ringsum mit Schnitt- und Kollektionsebene ----------
export type AngabeFehler = 'folge' | 'kreis' | 'form' | 'seite';
export function keilschuh(o: { wert: string; fehler?: AngabeFehler }): S {
  const s = blatt(330, 'Keilschuh mit Linienprofil ringsum');
  const x0 = 60, yb = 290, xr = 300, yo = 160, yl = 245, xk = 190;
  s.append(el('path', { d: `M${x0} ${yb}H${xr}V${yo}H${xk}A170 170 0 0 1 ${x0} ${yl}Z`, fill: FUELL, stroke: C.INK, 'stroke-width': BREIT, 'stroke-linejoin': 'round' }));
  poly(s, [[430, yb], [500, yb], [500, yo], [430, yo]]);
  kante(s, 430, yl, 500, yl);
  bezug(s, xr, 225, 'B', 'right', 10);
  bezug(s, 500, 225, 'A', 'right', 10);
  const z: GtZeile = { sym: 'linienprofil', zone: '', wert: `${o.wert} CZ`, mod: [], bezug: ['', '', ''] };
  const sch: Ind = { art: 'schnitt', sym: 'rechtwinkligkeit', b: 'B' };
  const kol: Ind = { art: o.fehler === 'form' ? 'orient' : 'kollektion', sym: 'parallelitaet', b: 'A' };
  const ix = 280, iy = 50, kn: P = [235, iy + 15];
  if (o.fehler === 'seite') {
    const b = ebenenIndikator(s, ix, iy, sch);
    const c = ebenenIndikator(s, ix + b, iy, kol);
    indikator(s, ix + b + c, iy, [z]);
  } else angabe(s, ix, iy, z, o.fehler === 'folge' ? [kol, sch] : [sch, kol]);
  hinweis(s, [ix + (o.fehler === 'seite' ? 1 : 0), iy + 15], kn, [235, yo], o.fehler === 'kreis' ? 'ohne' : 'ringsum');
  return s;
}

// ---------- Auflageschiene: Linienelemente einer Fläche ----------
/** b1/b2: Bezug Unterseite und Vorderseite (leer = nicht zeichnen). ind fehlt: gestrichelter Platzhalter. */
export function schiene(o: { zeile?: GtZeile; ind?: Ind; unten?: string; vorn: string }): S {
  const s = blatt(o.unten ? 370 : 325, 'Auflageschiene mit Anschlag');
  const x0 = 50, yb = 290, yf = 210, yo = 170, xa = 310, xr = 350;
  poly(s, [[x0, yb], [xr, yb], [xr, yo], [xa, yo], [xa, yf], [x0, yf]]);
  poly(s, [[440, yb], [515, yb], [515, yo], [440, yo]]);
  kante(s, 440, yf, 515, yf);
  if (o.unten) bezug(s, 110, yb, o.unten, 'down', 10);
  bezug(s, 515, 255, o.vorn, 'right', 10);
  hinweislinie(s, [[180, 75], [135, 75], [135, yf]]);
  if (o.zeile) angabe(s, 180, 60, o.zeile, o.ind ? [o.ind] : []);
  else {
    s.append(el('rect', { x: 180, y: 60, width: 160, height: 30, fill: '#fff', stroke: C.GRAU, 'stroke-width': 1.3, 'stroke-dasharray': '5 3' }));
    txt(s, 260, 81, '?', { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 18 });
  }
  return s;
}
/** Draufsicht der Schiene mit Messraster 3 × 4. richtung: blaue Linien, die einzeln beurteilt werden. */
export function schieneOben(o: { richtung: 'laengs' | 'quer'; vorn: string; hervor?: number; stellen?: boolean }): S {
  const s = blatt(330, 'Draufsicht der Schiene mit Messlinien');
  const x0 = 110, x1 = 470, x2 = 520, yo = 80, yu = 230;
  poly(s, [[x0, yo], [x2, yo], [x2, yu], [x0, yu]]);
  kante(s, x1, yo, x1, yu);
  const xs = [155, 245, 335, 425], ys = [105, 155, 205];
  const fa = (i: number) => (o.hervor === i ? C.V : C.L), wd = (i: number) => (o.hervor === i ? 4 : 2.2);
  if (o.richtung === 'laengs') ys.forEach((y, i) => ln(s, x0 + 3, y, x1 - 3, y, { stroke: fa(i), 'stroke-width': wd(i) }));
  else xs.forEach((x, i) => ln(s, x, yo + 3, x, yu - 3, { stroke: fa(i), 'stroke-width': wd(i) }));
  if (o.stellen !== false) {
    xs.forEach((x, i) => { txt(s, x, yo - 12, String.fromCharCode(97 + i), { 'text-anchor': 'middle', 'font-size': 18, fill: C.GRAU }); ys.forEach((y) => s.append(el('circle', { cx: x, cy: y, r: 4, fill: C.INK }))); });
    ys.forEach((y, i) => txt(s, x0 - 14, y + 6, `Reihe ${i + 1}`, { 'text-anchor': 'end', 'font-size': 17, fill: C.GRAU }));
  }
  bezug(s, 290, yu, o.vorn, 'down', 12);
  txt(s, 20, 32, 'Draufsicht', { 'font-size': 17, fill: C.GRAU });
  return s;
}

// ---------- Zapfen auf Vierkantflansch: Rechtwinkligkeit in zwei Richtungen ----------
/** oben/unten: Zeilen des Toleranzindikators mit Orientierungsebenen-Indikator zu B. */
export function zapfen(o: { d: number; z1: string; s1: SymId; z2: string; s2: SymId }): S {
  const s = blatt(545, 'Zapfen auf Vierkantflansch, Vorderansicht und Draufsicht');
  const xm = 190, r = 34, f = 82, yo = 145, yf = 235, yb = 285;
  poly(s, [[xm - r, yf], [xm - r, yo + 8], [xm - r + 8, yo], [xm + r - 8, yo], [xm + r, yo + 8], [xm + r, yf]]);
  kante(s, xm - r, yo + 8, xm + r, yo + 8);
  poly(s, [[xm - f, yb], [xm + f, yb], [xm + f, yf], [xm - f, yf]]);
  mitte(s, xm, yo - 12, xm, yb + 12);
  // Draufsicht
  const yt = 325, ym = yt + f;
  poly(s, [[xm - f, yt], [xm + f, yt], [xm + f, yt + 2 * f], [xm - f, yt + 2 * f]]);
  s.append(el('circle', { cx: xm, cy: ym, r, fill: '#fff', stroke: C.INK, 'stroke-width': BREIT }));
  s.append(el('circle', { cx: xm, cy: ym, r: r - 8, fill: 'none', stroke: C.INK, 'stroke-width': BREIT }));
  mitte(s, xm - f - 12, ym, xm + f + 12, ym);
  mitte(s, xm, yt - 12, xm, yt + 2 * f + 12);
  // Bezüge: A Unterseite (Hilfslinie), B Vorderseite
  ln(s, xm + f + 2, yb, xm + f + 70, yb);
  bezug(s, xm + f + 45, yb, 'A', 'down', 8);
  bezug(s, xm + 45, yt + 2 * f, 'B', 'down', 6);
  // Durchmesser und Angabe in der Verlängerung der Masslinie (Achse toleriert)
  const y1 = 90;
  ln(s, xm - r, yo + 5, xm - r, y1 - 8); ln(s, xm + r, yo + 5, xm + r, y1 - 8);
  mass(s, xm - r, y1, xm + r, y1);
  txt(s, xm, y1 - 8, `⌀${o.d}`, { 'text-anchor': 'middle', 'font-size': 17 });
  const z = (w: string): GtZeile => ({ sym: 'rechtwinkligkeit', zone: '', wert: w, mod: [], bezug: ['A', '', ''] });
  hinweislinie(s, [[290, y1], [xm + r, y1]]);
  angabe(s, 290, y1 - 15, z(o.z1), [{ art: 'orient', sym: o.s1, b: 'B' }]);
  angabe(s, 290, y1 + 15, z(o.z2), [{ art: 'orient', sym: o.s2, b: 'B' }]);
  return s;
}
/** Ecke der Zone (Fuss der Achse) und Massstab in zapfenZone. Die Höhe passt sich der Zone an. */
export const zapfenEcke = (o: { ty: number; dy: number }) => ({ k: 6, x0: 180, y0: Math.round(108 + Math.max(o.ty, o.dy) * 6) });
/** Zone von oben gesehen: Rechteck tx × ty (Hundertstel), Achse vom Fuss (Ecke) bis oben (dx, dy). */
export function zapfenZone(o: { tx: number; ty: number; dx: number; dy: number; f: (n: number) => string }): S {
  const { k, x0, y0 } = zapfenEcke(o), w = o.tx * k, h = o.ty * k;
  const s = blatt(y0 + 80, 'Rechteckige Zone des Zapfens von oben');
  s.append(el('rect', { x: x0, y: y0 - h, width: w, height: h, fill: ZONE, stroke: C.V, 'stroke-width': 1.8 }));
  ln(s, x0, y0 + 3, x0, y0 + 36, { stroke: C.L }); ln(s, x0 + w, y0 + 3, x0 + w, y0 + 36, { stroke: C.L });
  mass(s, x0, y0 + 28, x0 + w, y0 + 28, 'L');
  txt(s, x0 + w + 12, y0 + 34, `${o.f(o.tx)} links–rechts`, { 'font-size': 18, fill: C.L });
  ln(s, x0 - 3, y0, x0 - 36, y0, { stroke: C.L }); ln(s, x0 - 3, y0 - h, x0 - 36, y0 - h, { stroke: C.L });
  mass(s, x0 - 28, y0 - h, x0 - 28, y0, 'L');
  txt(s, x0 - 40, y0 - h / 2 - 4, o.f(o.ty), { 'font-size': 18, fill: C.L, 'text-anchor': 'end' });
  txt(s, x0 - 40, y0 - h / 2 + 18, 'vorn–hinten', { 'font-size': 17, fill: C.L, 'text-anchor': 'end' });
  const ex = x0 + o.dx * k, ey = y0 - o.dy * k;
  ln(s, x0, y0, ex, ey, { stroke: C.R, 'stroke-width': 2.4 });
  s.append(el('circle', { cx: x0, cy: y0, r: 5, fill: C.R }), el('circle', { cx: ex, cy: ey, r: 5, fill: C.R }));
  txt(s, ex, Math.min(ey, y0 - h) - 14, 'Achse oben', { 'font-size': 17, fill: C.R, 'text-anchor': 'middle' });
  txt(s, 20, 30, 'Zone von oben gesehen, stark vergrössert', { 'font-size': 17, fill: C.GRAU });
  txt(s, 20, 54, 'Fuss der Achse in der Ecke: ungünstigste Lage', { 'font-size': 17, fill: C.GRAU });
  return s;
}

// ---------- Kufe: Bereich zwischen K und L ----------
export interface Kufe { l1: number; R1: number; l2: number; R2: number; l3: number }
/** R2 = 0: Bereich endet auf der senkrechten Fläche (3 Stücke). Sonst folgt Radius und waagrechte Fläche (5 Stücke). */
export function kufe(o: Kufe & { wert: string; loesung?: boolean }): S {
  const s = blatt(365, 'Gleitkufe mit Flächenprofil zwischen K und L');
  const k = 4, xK = 100, x0 = 50, yo = 120, r1 = o.R1 * k, r2 = o.R2 * k;
  const xc = xK + o.l1 * k, xv = xc + r1, y1 = yo + r1, y2 = y1 + o.l2 * k, lang = o.R2 > 0;
  const ys = y2 + r2, xl = xv + r2 + o.l3 * k;
  const yb = (lang ? ys : y2) + 46, xr = lang ? xl + 44 : xv;
  const weg = `H${xc}A${r1} ${r1} 0 0 1 ${xv} ${y1}V${y2}${lang ? `A${r2} ${r2} 0 0 0 ${xv + r2} ${ys}H${xl}` : ''}`;
  s.append(el('path', { d: `M${x0} ${yo}${weg}${lang ? `H${xr}` : ''}V${yb}H${x0}Z`, fill: FUELL, stroke: C.INK, 'stroke-width': BREIT, 'stroke-linejoin': 'round' }));
  if (o.loesung) s.append(el('path', { d: `M${xK} ${yo}${weg}`, fill: 'none', stroke: C.V, 'stroke-width': 6, 'stroke-opacity': 0.75 }));
  // theoretisch genaue Masse
  const m1 = yo - 32;
  ln(s, xK, yo - 3, xK, m1 - 7); ln(s, xc, yo - 3, xc, m1 - 7);
  mass(s, xK, m1, xc, m1); tedMass(s, (xK + xc) / 2, m1, String(o.l1));
  ln(s, xc, y1, xc + r1 * Math.SQRT1_2, y1 - r1 * Math.SQRT1_2, { 'marker-end': ref(s, 'D') });
  mitte(s, xc - 8, y1, xc + 8, y1); mitte(s, xc, y1 - 8, xc, y1 + 8);
  tedMass(s, xc - 32, y1 + 4, `R${o.R1}`);
  const m2 = xv + 24;
  ln(s, xv + 3, y1, m2 + 7, y1); ln(s, xv + 3, y2, m2 + 7, y2);
  mass(s, m2, y1, m2, y2); tedMass(s, m2, (y1 + y2) / 2, String(o.l2));
  if (lang) {
    const m3 = ys - 24;
    ln(s, xv + r2, ys - 3, xv + r2, m3 - 7); ln(s, xl, ys - 3, xl, m3 - 7);
    mass(s, xv + r2, m3, xl, m3); tedMass(s, xv + r2 + o.l3 * k / 2, m3, String(o.l3));
    ln(s, xv - 20, ys + 14, xv + r2 * 0.293, ys - r2 * 0.293, { 'marker-end': ref(s, 'D') });
    tedMass(s, xv - 40, ys + 18, `R${o.R2}`);
  }
  // Buchstaben mit Hinweislinie
  hinweislinie(s, [[xK - 28, yo - 34], [xK, yo]]);
  txt(s, xK - 42, yo - 36, 'K', { 'font-size': 18 });
  if (lang) { hinweislinie(s, [[xl + 26, ys - 34], [xl, ys]]); txt(s, xl + 28, ys - 38, 'L', { 'font-size': 18 }); }
  else { hinweislinie(s, [[xv + 34, y2 + 28], [xv, y2]]); txt(s, xv + 38, y2 + 38, 'L', { 'font-size': 18 }); }
  // Angabe: «UF K ↔ L» über dem Indikator
  const ix = 430, iy = 55, z: GtZeile = { sym: 'flaechenprofil', zone: '', wert: o.wert, mod: [], bezug: ['', '', ''] };
  txt(s, ix, iy - 9, 'UF K', { 'font-size': 17 });
  mass(s, ix + 42, iy - 15, ix + 76, iy - 15);
  txt(s, ix + 82, iy - 9, 'L', { 'font-size': 17 });
  hinweislinie(s, [[ix, iy + 15], [ix - 40, iy + 15], [xc + r1 * Math.cos(Math.PI / 3), y1 - r1 * Math.sin(Math.PI / 3)]]);
  indikator(s, ix, iy, [z]);
  return s;
}

// ---------- Toleranz für das ganze Element und für eine Teillänge ----------
/** Zusammengesetztes Wertfeld nach NA Fig. 138/2: oben Gesamttoleranz, unten Toleranz/Teillänge. */
export function kombiRahmen(s: S, x: number, y: number, oben: string, unten: string, b: string) {
  const w2 = 84, st = { fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 };
  s.append(el('rect', { x, y, width: 30, height: 60, ...st }));
  symbol(s, 'parallelitaet', x + 15, y + 30, 20);
  [oben, unten].forEach((t, i) => {
    s.append(el('rect', { x: x + 30, y: y + i * 30, width: w2, height: 30, ...st }));
    txt(s, x + 30 + w2 / 2, y + i * 30 + 21, t, { 'text-anchor': 'middle', 'font-size': 16.6 });
  });
  s.append(el('rect', { x: x + 30 + w2, y, width: 30, height: 60, ...st }));
  txt(s, x + 45 + w2, y + 36, b, { 'text-anchor': 'middle', 'font-size': 16.6 });
}
/** Verlauf der Messuhr über die Länge. fenster = Index des Beginns der ungünstigsten Teillänge (2 Schritte). */
export function messverlauf(o: { werte: number[]; fenster: number; oben: string; unten: string; f: (n: number) => string }): S {
  const s = blatt(400, 'Toleranzrahmen und Verlauf der Messwerte');
  kombiRahmen(s, 90, 20, o.oben, o.unten, 'A');
  const x0 = 90, y0 = 330, dx = 480 / (o.werte.length - 1), max = Math.max(...o.werte), k = 190 / Math.max(max, 1);
  const X = (i: number) => x0 + i * dx, Y = (v: number) => y0 - v * k;
  const w = o.werte.slice(o.fenster, o.fenster + 3), a = Math.min(...w), b = Math.max(...w);
  s.append(el('rect', { x: X(o.fenster), y: Y(b), width: 2 * dx, height: Y(a) - Y(b), fill: ZONE, stroke: C.V, 'stroke-width': 1.4 }));
  ln(s, x0, y0, x0 + 490, y0); ln(s, x0, y0, x0, y0 - 200);
  o.werte.forEach((_, i) => { ln(s, X(i), y0, X(i), y0 + 6); if (i % 2 === 0) txt(s, X(i), y0 + 25, String(i * 100), { 'text-anchor': 'middle', 'font-size': 16.6, fill: C.GRAU }); });
  s.append(el('polyline', { points: o.werte.map((v, i) => `${X(i)},${Y(v)}`).join(' '), fill: 'none', stroke: C.L, 'stroke-width': 2.4 }));
  o.werte.forEach((v, i) => s.append(el('circle', { cx: X(i), cy: Y(v), r: 4, fill: C.L })));
  ln(s, x0 - 5, Y(max), x0, Y(max));
  txt(s, x0 - 9, Y(max) + 6, o.f(max), { 'text-anchor': 'end', 'font-size': 16.6, fill: C.GRAU });
  txt(s, x0 - 9, y0 + 6, '0', { 'text-anchor': 'end', 'font-size': 16.6, fill: C.GRAU });
  txt(s, x0, y0 + 52, 'Stelle x in mm, Anzeige der Messuhr in mm', { 'font-size': 16.6, fill: C.GRAU });
  txt(s, 260, 56, `orange: schlechteste 200 mm, ${o.f(b - a)} mm`, { 'font-size': 17, fill: C.V });
  return s;
}

// ---------- Eingeschränkter Bereich: breite Strichpunktlinie ----------
export function leisteBereich(o: { a: number; b: number; wert: string; loesung?: boolean }): S {
  const s = blatt(345, 'Führungsleiste mit eingeschränktem Bereich');
  const x0 = 70, k = 4.4, L = 100, yo = 160, yb = 245, X = (x: number) => x0 + x * k;
  if (o.loesung) s.append(el('rect', { x: X(o.a), y: yo - 10, width: o.b * k, height: 10, fill: ZONE }));
  poly(s, [[X(0), yb], [X(L), yb], [X(L), yo + 12], [X(L) - 12, yo], [X(0) + 12, yo], [X(0), yo + 12]]);
  // breite Strichpunktlinie ausserhalb der Kante (NA Fig. 138/4)
  ln(s, X(o.a), yo - 8, X(o.a + o.b), yo - 8, { stroke: o.loesung ? C.V : C.INK, 'stroke-width': BREIT, 'stroke-dasharray': strichpunkt(o.b * k, { d: 1.2 }) });
  const m = yb + 40;
  [o.a, o.a + o.b].forEach((x) => ln(s, X(x), yo - 5, X(x), m + 7));
  ln(s, X(0), yb + 3, X(0), m + 7);
  mass(s, X(0), m, X(o.a), m); tedMass(s, X(o.a / 2), m, String(o.a));
  mass(s, X(o.a), m, X(o.a + o.b), m); tedMass(s, X(o.a + o.b / 2), m, String(o.b));
  bezug(s, X(93), yb, 'A', 'down', 10);
  const px = X(o.a + o.b * 0.35);
  hinweislinie(s, [[px + 45, 60], [px, 60], [px, yo - 8]]);
  angabe(s, px + 45, 45, { sym: 'parallelitaet', zone: '', wert: o.wert, mod: [], bezug: ['A', '', ''] });
  return s;
}
