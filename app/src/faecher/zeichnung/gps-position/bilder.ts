// Bilder für das Kapitel «Lochbilder und Position» (GPS-Paket G3, 21.12.2026).
// Eigene Motive: Lochplatte, Flansch mit Lochkreis, Deckelplatte mit Stift- und Schraubenlöchern, Lagerwand, Anschlagleiste.
// Referenzen (privat, ISO-GPS-Guide): K0910 (s087-2), K0911 (s088-1), K0970 (s120-2), K0972–K0977 (s122-1 … s124-1).
// Darstellung wie dort: Toleranzindikator mit «n×» darüber, Hinweislinie als Durchmesser-Masslinie durch die Bohrung,
// theoretisch genaue Masse (TED) im Rechteck. Begriffe nach Normen-Auszug S. 127, 132, 138.
import { C, blatt, el, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator, indikatorBreite, symbol, tedMass } from '../../../core/draw/gps';
import type { GtZeile, SymId } from '../../../core/gps';

const BREIT = 2.4;
const FUELL = '#eef2f7';

function umriss(s: SVGSVGElement, pts: number[][]) {
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill: FUELL, stroke: C.INK, 'stroke-width': BREIT, 'stroke-linejoin': 'round' }));
}
function mitte(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number) {
  s.append(el('line', { x1, y1, x2, y2, stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) }));
}
function hilf(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number) {
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 1 }));
}
/** Masslinie mit zwei Masspfeilen (ohne Zahl; die Zahl steht im TED-Rechteck). */
function masslinie(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number) {
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
}
/** Bohrung in der Draufsicht mit Mittellinienkreuz. */
function loch(s: SVGSVGElement, cx: number, cy: number, r: number, markiert = false) {
  s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: markiert ? C.V : C.INK, 'stroke-width': BREIT }));
  mitte(s, cx - r - 7, cy, cx + r + 7, cy);
  mitte(s, cx, cy - r - 7, cx, cy + r + 7);
}
/** Hinweislinie vom Indikator zur Bohrung: letzter Abschnitt ist die Durchmesser-Masslinie, Pfeil auf der Gegenseite. */
function zurBohrung(s: SVGSVGElement, pts: [number, number][], cx: number, cy: number, r: number, farbe: string = C.INK) {
  const [kx, ky] = pts[pts.length - 1];
  const d = Math.hypot(cx - kx, cy - ky);
  const ux = (cx - kx) / d, uy = (cy - ky) / d;
  hinweislinie(s, [...pts, [cx + ux * r, cy + uy * r]], farbe);
}
/** Text «n× ⌀d» über dem Indikator und der Indikator selbst. Gibt die Masse des Indikators zurück. */
function indikatorMitZahl(s: SVGSVGElement, x: number, y: number, zeilen: GtZeile[], oben: string, rechts?: string) {
  if (oben) txt(s, x, y - 7, oben, { 'font-size': 17 });
  const m = indikator(s, x, y, zeilen);
  if (rechts) txt(s, x + m.w + 6, y + 21, rechts, { 'font-size': 17 });
  return m;
}
/** Orientierungsebenen-Indikator ‹ Symbol | Bezug › rechts neben einer Zeile (GPS-Guide S. 88). */
function ebenenIndikator(s: SVGSVGElement, x: number, y: number, sym: SymId, b: string) {
  const h = 30, w = 30;
  s.append(el('polygon', { points: `${x},${y + h / 2} ${x + 8},${y} ${x + 8 + 2 * w},${y} ${x + 16 + 2 * w},${y + h / 2} ${x + 8 + 2 * w},${y + h} ${x + 8},${y + h}`, fill: '#fff', stroke: C.INK, 'stroke-width': 1.3 }));
  s.append(el('line', { x1: x + 8 + w, y1: y, x2: x + 8 + w, y2: y + h, stroke: C.INK, 'stroke-width': 1.3 }));
  symbol(s, sym, x + 8 + w / 2, y + h / 2, 18);
  const t = el('text', { x: x + 8 + 1.5 * w, y: y + 20.5, 'font-size': 16.6, 'text-anchor': 'middle', fill: C.INK });
  t.textContent = b;
  s.append(t);
}

// ---------- Lochplatte mit einer Reihe Bohrungen ----------
export type PlattenFehler = '' | 'tedPlus' | 'ohneRechteck' | 'ohneAnzahl' | 'ohneDurchmesser';
export interface Platte {
  n: number; a: number; p: number; h: number; d: number; t: string;
  /** Lochplatte 120 × 60 mm (Massstab 3 px/mm) */
  fehler?: PlattenFehler;
  /** Bohrung, deren Mitte gefragt ist (1 … n), wird orange markiert */
  frage?: number;
}

export function lochplatte(o: Platte): SVGSVGElement {
  const s = blatt(420, 'Lochplatte mit Positionstoleranz');
  const k = 3, x0 = 110, y0 = 140, L = 130, H = 60;
  const yb = y0 + H * k;
  umriss(s, [[x0, y0], [x0 + L * k, y0], [x0 + L * k, yb], [x0, yb]]);
  const yh = yb - o.h * k, r = (o.d / 2) * k;
  const xs = Array.from({ length: o.n }, (_, i) => x0 + (o.a + i * o.p) * k);
  xs.forEach((x, i) => loch(s, x, yh, r, o.frage === i + 1));
  if (o.frage) txt(s, xs[o.frage - 1] - 6, yh - r - 12, '?', { 'font-size': 20, fill: C.V, 'font-weight': 700 });
  // Kette der theoretisch genauen Masse unten
  const ym = yb + 34;
  hilf(s, x0, yb + 3, x0, ym + 8);
  xs.forEach((x) => hilf(s, x, yh + r + 8, x, ym + 8));
  [x0, ...xs].forEach((x, i, arr) => {
    if (i === 0) return;
    masslinie(s, arr[i - 1], ym, x, ym);
    const wert = i === 1 ? String(o.a) : String(o.p);
    const mx = (arr[i - 1] + x) / 2;
    if (o.fehler === 'tedPlus' && i === 2) tedMass(s, mx, ym, `${wert} ±0,1`);
    else if (o.fehler === 'ohneRechteck' && i === 2) txt(s, mx, ym - 5, wert, { 'font-size': 16.6, 'text-anchor': 'middle' });
    else tedMass(s, mx, ym, wert);
  });
  // Höhe der Bohrungsachsen über der Unterkante
  const xm = x0 - 26;
  hilf(s, x0 - 3, yb, xm - 8, yb);
  hilf(s, xs[0] - r - 8, yh, xm - 8, yh);
  masslinie(s, xm, yh, xm, yb);
  tedMass(s, xm, (yh + yb) / 2, String(o.h));
  // Bezüge: B Unterkante, C linke Kante, A Rückseite (Notiz)
  bezug(s, x0 + L * k - 28, yb, 'B', 'down', 30);
  bezug(s, x0, y0 + 26, 'C', 'left', 8);
  txt(s, x0, 412, 'A = Rückseite (Auflagefläche)', { 'font-size': 16, fill: C.GRAU });
  // Toleranzindikator
  const zone = o.fehler === 'ohneDurchmesser' ? '' : '⌀';
  const zeilen: GtZeile[] = [{ sym: 'position', zone, wert: o.t, mod: [], bezug: ['A', 'B', 'C'] }];
  const ix = 250, iy = 66;
  const oben = `${o.fehler === 'ohneAnzahl' ? '' : `${o.n}× `}⌀${o.d}`;
  indikatorMitZahl(s, ix, iy, zeilen, oben);
  zurBohrung(s, [[ix, iy + 15], [xs[0] + 40, iy + 15]], xs[0], yh, r);
  return s;
}

// ---------- Vergrösserte Toleranzzone: ± in x und y gegen ⌀ ----------
/** Vergrösserte Zone einer Bohrung: Quadrat 2a × 2a (aus ±a, orange), umschriebener Kreis (violett), optional eingeschriebener Kreis (grün) und Ist-Achse. */
export function zonenVergleich(o: { a: string; seite: string; dUm: string; dEin?: string; ist?: [number, number] }): SVGSVGElement {
  const s = blatt(400, 'Toleranzzone vergrössert');
  const cx = 250, cy = 205, h = 95; // halbe Quadratseite in px
  const R = h * Math.SQRT2;
  s.append(el('rect', { x: cx - h, y: cy - h, width: 2 * h, height: 2 * h, fill: '#fde7d9', stroke: C.V, 'stroke-width': 2 }));
  s.append(el('circle', { cx, cy, r: R, fill: 'none', stroke: C.R, 'stroke-width': 2, 'stroke-dasharray': '7 4' }));
  if (o.dEin) s.append(el('circle', { cx, cy, r: h, fill: 'none', stroke: C.M, 'stroke-width': 1.6 }));
  mitte(s, cx - R - 20, cy, cx + R + 20, cy);
  mitte(s, cx, cy - R - 20, cx, cy + R + 20);
  const yu = cy + R + 26;
  hilf(s, cx - h, cy + h + 3, cx - h, yu + 6);
  hilf(s, cx + h, cy + h + 3, cx + h, yu + 6);
  s.append(el('line', { x1: cx - h, y1: yu, x2: cx + h, y2: yu, stroke: C.L, 'stroke-width': 1.2, 'marker-start': ref(s, 'L'), 'marker-end': ref(s, 'L') }));
  txt(s, cx, yu - 6, `${o.seite} (aus ±${o.a})`, { 'font-size': 17, 'text-anchor': 'middle', fill: C.L, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5 });
  const q = R * Math.SQRT1_2;
  s.append(el('line', { x1: cx - q, y1: cy + q, x2: cx + q, y2: cy - q, stroke: C.R, 'stroke-width': 1.2, 'marker-start': ref(s, 'R'), 'marker-end': ref(s, 'R') }));
  txt(s, cx + q + 6, cy - q - 4, `⌀${o.dUm}`, { 'font-size': 18, fill: C.R });
  if (o.dEin) txt(s, 20, 40, `⌀${o.dEin} eingeschrieben`, { 'font-size': 16, fill: C.M });
  txt(s, 20, o.dEin ? 64 : 40, 'Sollage = Kreuz der Mittellinien', { 'font-size': 16, fill: C.GRAU });
  if (o.ist) {
    const [dx, dy] = o.ist; // Anteil von R (−1 … 1)
    s.append(el('circle', { cx: cx + dx * R, cy: cy - dy * R, r: 6, fill: C.F }));
    txt(s, cx + dx * R - 30, cy - dy * R - 14, 'Ist-Achse', { 'font-size': 16, fill: C.F, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 5 });
  }
  return s;
}

// ---------- Flansch mit Lochkreis, Bezugsachse A in der Mitte ----------
export function flansch(o: { n: number; lk: number; d: number; t: string; mod: 'SZ' | 'CZ' | '' }): SVGSVGElement {
  const s = blatt(470, 'Flansch mit Lochkreis');
  const cx = 300, cy = 285, R = 150, rb = 42, k = 105 / (o.lk / 2);
  const rl = (o.lk / 2) * k, rh = (o.d / 2) * k;
  s.append(el('circle', { cx, cy, r: R, fill: FUELL, stroke: C.INK, 'stroke-width': BREIT }));
  s.append(el('circle', { cx, cy, r: rb, fill: '#fff', stroke: C.INK, 'stroke-width': BREIT }));
  s.append(el('circle', { cx, cy, r: rl, fill: 'none', stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': strichpunkt(2 * Math.PI * rl) }));
  mitte(s, cx - R - 14, cy, cx + R + 14, cy);
  mitte(s, cx, cy - R - 14, cx, cy + R + 14);
  const start = o.n === 4 ? 45 : o.n === 3 ? 30 : 0;
  const winkel = Array.from({ length: o.n }, (_, i) => start + (i * 360) / o.n);
  const pos = winkel.map((w) => [cx + rl * Math.cos((w * Math.PI) / 180), cy - rl * Math.sin((w * Math.PI) / 180)]);
  pos.forEach(([x, y]) => loch(s, x, y, rh));
  // Bezug A: Masslinie der Mittelbohrung senkrecht, Dreieck oben
  s.append(el('line', { x1: cx, y1: cy + rb, x2: cx, y2: cy - rb, stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D') }));
  // Mass der Mittelbohrung: Hinweislinie links oben zwischen den Bohrungen hindurch aus dem Teil
  const frei = (w: number) => Math.min(...winkel.map((v) => Math.abs(v - w)));
  const wb = ([150, 157, 163, 168].reduce((a, b) => (frei(b) > frei(a) ? b : a)) * Math.PI) / 180;
  const [mx, my] = [cx + (R + 20) * Math.cos(wb), cy - (R + 20) * Math.sin(wb)];
  s.append(el('polyline', { points: `${mx - 64},${my} ${mx},${my} ${cx + rb * Math.cos(wb)},${cy - rb * Math.sin(wb)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'marker-end': ref(s, 'D') }));
  txt(s, mx - 64, my - 5, '⌀40 H7', { 'font-size': 16 });
  bezug(s, cx, cy - rb, 'A', 'up', 12);
  // Lochkreis-Durchmesser als TED: Linie vom Lochkreis nach links unten aus dem Teil, Schulter mit Rechteck
  const wl = 205, rad = (wl * Math.PI) / 180;
  const px = cx + rl * Math.cos(rad), py = cy - rl * Math.sin(rad);
  const ax = cx + (R + 30) * Math.cos(rad), ay = cy - (R + 30) * Math.sin(rad);
  s.append(el('polyline', { points: `${ax - 40},${ay} ${ax},${ay} ${px},${py}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'marker-end': ref(s, 'D') }));
  tedMass(s, ax - 40 - 28, ay, `⌀${o.lk}`);
  // Teilungswinkel als TED zwischen zwei Bohrungen unten
  const w1 = winkel.find((w) => w > 180 && w < 360) ?? winkel[0];
  const w2 = w1 + 360 / o.n;
  const rr = rl - 28;
  const P = (w: number, r: number) => [cx + r * Math.cos((w * Math.PI) / 180), cy - r * Math.sin((w * Math.PI) / 180)];
  const [bx1, by1] = P(w1, rr), [bx2, by2] = P(w2, rr);
  s.append(el('path', { d: `M${bx1},${by1} A${rr} ${rr} 0 0 0 ${bx2},${by2}`, fill: 'none', stroke: C.INK, 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }));
  const [tx, ty] = P((w1 + w2) / 2, rr - 2);
  tedMass(s, tx, ty, `${360 / o.n}°`);
  // Indikator oben rechts
  const wert = o.mod ? `${o.t} ${o.mod}` : o.t;
  const zeilen: GtZeile[] = [{ sym: 'position', zone: '⌀', wert, mod: [], bezug: ['A', '', ''] }];
  const ix = 380, iy = 48;
  indikatorMitZahl(s, ix, iy, zeilen, `${o.n}× ⌀${o.d}`);
  // Hinweislinie zur Bohrung oben rechts (kleinster Winkel zwischen 0 und 90)
  const ziel = winkel.findIndex((w) => w >= 0 && w <= 90);
  const [hx, hy] = pos[ziel];
  zurBohrung(s, [[ix, iy + 15], [Math.min(hx + 30, ix - 14), iy + 15]], hx, hy, rh);
  return s;
}

// ---------- Deckelplatte: zwei Lochbilder mit SIM ----------
export function deckel(o: { sim: boolean; tS: string; tP: string; ax: number; ay: number; ap: number }): SVGSVGElement {
  const s = blatt(470, 'Deckelplatte mit zwei Lochbildern');
  const k = 2.5, cx = 320, cy = 235, W = 120, H = 80;
  umriss(s, [[cx - (W / 2) * k, cy - (H / 2) * k], [cx + (W / 2) * k, cy - (H / 2) * k], [cx + (W / 2) * k, cy + (H / 2) * k], [cx - (W / 2) * k, cy + (H / 2) * k]]);
  mitte(s, cx - (W / 2) * k - 16, cy, cx + (W / 2) * k + 16, cy);
  mitte(s, cx, cy - (H / 2) * k - 16, cx, cy + (H / 2) * k + 16);
  const rs = 4.5 * k, rp = 3 * k;
  const sx = (o.ax / 2) * k, sy = (o.ay / 2) * k, px = (o.ap / 2) * k;
  const schrauben = [[cx - sx, cy - sy], [cx + sx, cy - sy], [cx + sx, cy + sy], [cx - sx, cy + sy]];
  schrauben.forEach(([x, y]) => loch(s, x, y, rs));
  const stifte = [[cx - px, cy], [cx + px, cy]];
  stifte.forEach(([x, y]) => loch(s, x, y, rp));
  // TED: oben Abstand der Schraubenlöcher, rechts Höhe, unten Abstand der Stiftlöcher
  const yo = cy - (H / 2) * k - 30;
  hilf(s, cx - sx, cy - sy - rs - 6, cx - sx, yo - 8);
  hilf(s, cx + sx, cy - sy - rs - 6, cx + sx, yo - 8);
  masslinie(s, cx - sx, yo, cx + sx, yo);
  tedMass(s, cx, yo, String(o.ax));
  const xr = cx + (W / 2) * k + 30;
  hilf(s, cx + sx + rs + 6, cy - sy, xr + 8, cy - sy);
  hilf(s, cx + sx + rs + 6, cy + sy, xr + 8, cy + sy);
  masslinie(s, xr, cy - sy, xr, cy + sy);
  tedMass(s, xr, cy, String(o.ay));
  const yu = cy + (H / 2) * k + 30;
  hilf(s, cx - px, cy + rp + 6, cx - px, yu + 8);
  hilf(s, cx + px, cy + rp + 6, cx + px, yu + 8);
  masslinie(s, cx - px, yu, cx + px, yu);
  tedMass(s, cx, yu, String(o.ap));
  // Indikatoren
  const z1: GtZeile[] = [{ sym: 'position', zone: '⌀', wert: `${o.tS} CZ`, mod: [], bezug: ['', '', ''] }];
  const z2: GtZeile[] = [{ sym: 'position', zone: '⌀', wert: `${o.tP} CZ`, mod: [], bezug: ['', '', ''] }];
  const i1x = 40, i1y = 40, ende = i1x + indikatorBreite(z1) + (o.sim ? 60 : 14);
  // Knick links der Bohrung, sonst deutlich rechts davon (nicht auf der Masshilfslinie)
  const knick = ende <= cx - sx - 20 ? Math.max(ende, cx - sx - 34) : Math.max(ende, cx - sx + 44);
  indikatorMitZahl(s, i1x, i1y, z1, '4× ⌀9', o.sim ? 'SIM' : undefined);
  zurBohrung(s, [[i1x + indikatorBreite(z1) + (o.sim ? 44 : 0), i1y + 15], [knick, i1y + 15]], cx - sx, cy - sy, rs);
  const i2x = 40, i2y = 410;
  indikatorMitZahl(s, i2x, i2y, z2, '2× ⌀6 H7', o.sim ? 'SIM' : undefined);
  zurBohrung(s, [[i2x + indikatorBreite(z2) + (o.sim ? 44 : 0), i2y + 15], [Math.max(cx - px - 40, i2x + indikatorBreite(z2) + (o.sim ? 60 : 14)), i2y + 15]], cx - px, cy, rp);
  return s;
}

// ---------- Lagerwand mit zwei Bohrungen: Position ohne ⌀ (rechteckige Zone) ----------
export function lagerwand(o: { t1: string; t2: string; a: number; p: number; h: number; markiere?: boolean }): SVGSVGElement {
  const s = blatt(470, 'Lagerwand mit zwei Bohrungen');
  const k = 2.4, x0 = 150, yb = 360, L = 140, H = 80;
  const y0 = yb - H * k;
  umriss(s, [[x0, y0], [x0 + L * k, y0], [x0 + L * k, yb], [x0, yb]]);
  const r = 10 * k, yh = yb - o.h * k;
  const xs = [x0 + o.a * k, x0 + (o.a + o.p) * k];
  xs.forEach((x) => loch(s, x, yh, r, o.markiere));
  // TED unten
  const ym = yb + 32;
  hilf(s, x0, yb + 3, x0, ym + 8);
  xs.forEach((x) => hilf(s, x, yh + r + 8, x, ym + 8));
  masslinie(s, x0, ym, xs[0], ym); tedMass(s, (x0 + xs[0]) / 2, ym, String(o.a));
  masslinie(s, xs[0], ym, xs[1], ym); tedMass(s, (xs[0] + xs[1]) / 2, ym, String(o.p));
  // Höhe rechts
  const xr = x0 + L * k + 30;
  hilf(s, xs[1] + r + 8, yh, xr + 8, yh);
  hilf(s, x0 + L * k + 3, yb, xr + 8, yb);
  masslinie(s, xr, yh, xr, yb);
  tedMass(s, xr, (yh + yb) / 2, `2× ${o.h}`);
  bezug(s, x0 + L * k - 40, yb, 'A', 'down', 20);
  bezug(s, x0, y0 + 30, 'C', 'left', 8);
  txt(s, 20, 462, 'B = Rückseite der Wand', { 'font-size': 16, fill: C.GRAU });
  // zwei Indikatoren untereinander mit Orientierungsebenen-Indikator
  const z1: GtZeile[] = [{ sym: 'position', zone: '', wert: `${o.t1} CZ`, mod: [], bezug: ['A', 'B', ''] }];
  const z2: GtZeile[] = [{ sym: 'position', zone: '', wert: o.t2, mod: [], bezug: ['A', 'B', 'C'] }];
  const ix = 120, iy = 40;
  indikatorMitZahl(s, ix, iy, z1, '2× ⌀20 H7');
  ebenenIndikator(s, ix + indikatorBreite(z1) + 4, iy, 'parallelitaet', 'A');
  indikator(s, ix, iy + 30, z2);
  ebenenIndikator(s, ix + indikatorBreite(z2) + 4, iy + 30, 'rechtwinkligkeit', 'A');
  zurBohrung(s, [[ix, iy + 15], [ix - 30, iy + 15], [ix - 30, iy + 60]], xs[0], yh, r);
  return s;
}

/** Schema der Zone einer Bohrung: zwei Ebenenpaare (Ansicht von vorne), Breite t1 senkrecht, t2 waagrecht. */
export function rechteckZone(t1: string, t2: string, bw: number, bh: number): SVGSVGElement {
  const s = blatt(360, 'Rechteckige Toleranzzone');
  const cx = 320, cy = 185;
  const w = bw, h = bh;
  s.append(el('rect', { x: cx - w / 2, y: cy - h / 2, width: w, height: h, fill: '#fde7d9', stroke: 'none' }));
  // Ebenenpaar 1 (waagrecht, Abstand t1)
  [cy - h / 2, cy + h / 2].forEach((y) => s.append(el('line', { x1: cx - 200, y1: y, x2: cx + 200, y2: y, stroke: C.V, 'stroke-width': 1.6, 'stroke-dasharray': '8 4' })));
  // Ebenenpaar 2 (senkrecht, Abstand t2)
  [cx - w / 2, cx + w / 2].forEach((x) => s.append(el('line', { x1: x, y1: cy - 140, x2: x, y2: cy + 140, stroke: C.R, 'stroke-width': 1.6, 'stroke-dasharray': '8 4' })));
  mitte(s, cx - 220, cy, cx + 220, cy);
  mitte(s, cx, cy - 155, cx, cy + 155);
  const xl = cx - 170;
  s.append(el('line', { x1: xl, y1: cy - h / 2, x2: xl, y2: cy + h / 2, stroke: C.L, 'stroke-width': 1.2, 'marker-start': ref(s, 'L'), 'marker-end': ref(s, 'L') }));
  txt(s, xl - 12, cy - h / 2 - 10, t1, { 'font-size': 18, fill: C.L, 'text-anchor': 'middle' }); // über der Ebene, frei von der Mittellinie
  const yu = cy + 120;
  s.append(el('line', { x1: cx - w / 2, y1: yu, x2: cx + w / 2, y2: yu, stroke: C.L, 'stroke-width': 1.2, 'marker-start': ref(s, 'L'), 'marker-end': ref(s, 'L') }));
  txt(s, cx + w / 2 + 10, yu + 6, t2, { 'font-size': 18, fill: C.L });
  txt(s, 20, 30, 'Zone einer Bohrung, stark vergrössert', { 'font-size': 16, fill: C.GRAU });
  txt(s, cx + Math.max(30, w / 2 + 10), cy - h / 2 - 12, 'parallel zu A', { 'font-size': 16, fill: C.V });
  txt(s, cx + w / 2 + 8, cy - 110, 'rechtwinklig zu A', { 'font-size': 16, fill: C.R });
  return s;
}

// ---------- Anschlagleiste: Position zweier Flächen ----------
export function anschlag(o: { t: string; L: number; mitIndikator?: boolean; plusMinus?: string }): SVGSVGElement {
  const s = blatt(380, 'Anschlagleiste mit Stufe');
  const k = 5, x0 = 150, yb = 320;
  const xA = x0 + 60, xB = xA + o.L * k;
  // Stufe: linke Fläche bei xA (oben), rechte Fläche bei xB (unten)
  umriss(s, [[x0, yb], [x0, 160], [xA, 160], [xA, 240], [xB, 240], [xB, yb]]);
  if (o.plusMinus) {
    const ym = 120;
    hilf(s, xA, 157, xA, ym - 8);
    hilf(s, xB, 237, xB, ym - 8);
    masslinie(s, xA, ym, xB, ym);
    txt(s, (xA + xB) / 2, ym - 6, `${o.L} ${o.plusMinus}`, { 'font-size': 17, 'text-anchor': 'middle' });
    return s;
  }
  const ym = 120;
  hilf(s, xA, 157, xA, ym - 32);
  hilf(s, xB, 237, xB, ym - 32);
  masslinie(s, xA, ym, xB, ym);
  tedMass(s, (xA + xB) / 2, ym, String(o.L));
  if (o.mitIndikator !== false) {
    const zeilen: GtZeile[] = [{ sym: 'position', zone: '', wert: `${o.t} CZ`, mod: [], bezug: ['', '', ''] }];
    const ix = Math.max(xB + 30, 380), iy = 30;
    indikator(s, ix, iy, zeilen);
    // Hinweislinie mit Abzweigung: Pfeile auf die Masshilfslinien der zwei Flächen, oberhalb der Masslinie
    hinweislinie(s, [[ix, iy + 15], [xA, iy + 15], [xA, ym - 26]]);
    hinweislinie(s, [[xB, iy + 15], [xB, ym - 26]]);
  }
  return s;
}

// ---------- Vier Indikatoren 1–4 zum Zuordnen ----------
export function indikatorTafel(reihe: GtZeile[][]): SVGSVGElement {
  const s = blatt(60 + reihe.length * 62, 'Vier Toleranzindikatoren');
  reihe.forEach((z, i) => {
    const y = 30 + i * 62;
    txt(s, 120, y + 22, `${i + 1}`, { 'font-size': 22, 'font-weight': 700 });
    txt(s, 160, y - 4, '4× ⌀9', { 'font-size': 16 });
    indikator(s, 160, y + 2, z);
  });
  return s;
}
