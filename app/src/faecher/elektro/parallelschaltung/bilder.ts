// Schaltbilder für das Kapitel Parallelschaltung.
// Farben: Spannung blau, Teilströme magenta, Gesamtstrom grün.
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';

export type Typ = 'R' | 'lampe' | 'heiz' | 'draht' | 'offen';
export interface Zweig {
  name: string;
  /** Wert über dem Bauteil, z. B. «40 Ω» */
  wert?: string;
  /** Teilstrom im Zweig, z. B. «I1 = ?» */
  i?: string;
  typ?: Typ;
}

const XQ = 60, XA = 150, XB = 400, XM = 280, Y0 = 80, DY = 74;
const draht = { 'stroke-width': 1.8 };

/** Breite des Kastens für einen Namen. */
const kasten = (name: string, fs: number) => Math.max(60, name.length * (fs - 5) + 18);

function bauteil(s: SVGSVGElement, y: number, z: Zweig, fs = 15) {
  const typ = z.typ ?? 'R';
  if (typ === 'draht') {
    line(s, XA, y, XB, y, { 'stroke-width': 2.6 });
    txt(s, XM, y - 10, z.name, { 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 600 });
    return;
  }
  if (typ === 'lampe' || typ === 'offen') {
    s.append(el('circle', { cx: XM, cy: y, r: 16, fill: typ === 'offen' ? '#e4e7ec' : '#fff6c8', stroke: C.INK, 'stroke-width': 1.6 }));
    line(s, XM - 11, y - 11, XM + 11, y + 11, { 'stroke-width': 1.4 });
    line(s, XM - 11, y + 11, XM + 11, y - 11, { 'stroke-width': 1.4 });
    line(s, XA, y, XM - 16, y, draht);
    line(s, XM + 16, y, XB, y, draht);
    txt(s, XM + 20, y - 9, z.name, { 'font-size': fs, 'font-weight': 600 });
    if (typ === 'offen') txt(s, XM - 19, y - 7, 'durchgebrannt', { 'text-anchor': 'end', 'font-size': 15, fill: C.GRAU });
    // Wert links über der Leitung, damit er nicht am Namen klebt
    else if (z.wert) txt(s, XM - 18, y - 7, z.wert, { 'text-anchor': 'end', 'font-size': 15 });
    return;
  }
  const w = kasten(z.name, fs);
  line(s, XA, y, XM - w / 2, y, draht);
  line(s, XM + w / 2, y, XB, y, draht);
  s.append(el('rect', { x: XM - w / 2, y: y - 13, width: w, height: 26, rx: 3, fill: typ === 'heiz' ? '#fde3cf' : '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, XM, y + 5, z.name, { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': fs + 1 });
  if (z.wert) txt(s, XM, y - 20, z.wert, { 'text-anchor': 'middle', 'font-size': 15 });
}

/** Parallelschaltung: Quelle links, 1 bis 4 Zweige zwischen zwei Sammelleitungen. */
export function parallel(zweige: Zweig[], o: { U?: string; I?: string; titel?: string; gross?: boolean } = {}) {
  const fs = o.gross ? 17 : 15;
  const n = zweige.length;
  const ys = zweige.map((_, k) => Y0 + k * DY);
  const yb = ys[n - 1] + 56;
  const s = blatt(yb + 34, o.titel ?? 'Parallelschaltung');

  // Leitungen
  line(s, XQ, Y0, XA, Y0, draht);
  line(s, XA, Y0, XA, ys[n - 1], draht);
  line(s, XB, Y0, XB, yb, draht);
  line(s, XQ, yb, XB, yb, draht);
  const ym = (Y0 + yb) / 2;
  line(s, XQ, Y0, XQ, ym - 30, draht);
  line(s, XQ, ym + 30, XQ, yb, draht);

  // Quelle
  s.append(el('rect', { x: XQ - 26, y: ym - 30, width: 52, height: 60, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  txt(s, XQ, ym + 6, 'G', { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': 18 });
  txt(s, XQ + 12, ym - 38, '+', { 'font-size': 15, 'font-weight': 600 });
  txt(s, XQ + 12, ym + 50, '−', { 'font-size': 15, 'font-weight': 600 });

  zweige.forEach((z, k) => {
    const y = ys[k];
    bauteil(s, y, z, fs);
    for (const x of [XA, XB]) if (k > 0 || x === XB) s.append(el('circle', { cx: x, cy: y, r: 3.5, fill: C.INK }));
    if (z.i) {
      // Breiter Kasten (z. B. «Wasserkocher»): Pfeil kürzer, sonst stösst die Spitze an die Ecke
      const bk = (z.typ ?? 'R') === 'R' || z.typ === 'heiz' ? kasten(z.name, fs) : 0;
      line(s, XA + 10, y + 13, Math.min(XA + 62, XM - bk / 2 - 8), y + 13, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
      txt(s, XA + 10, y + 32, z.i, { fill: C.F, 'font-weight': 600, 'font-size': 15 });
    }
  });
  if (n > 1) s.append(el('circle', { cx: XA, cy: Y0, r: 3.5, fill: C.INK }));

  // Gesamtstrom auf der Zuleitung
  if (o.I) {
    line(s, XQ + 30, Y0 - 12, XA - 20, Y0 - 12, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
    txt(s, XQ + 30, Y0 - 22, o.I, { fill: C.M, 'font-weight': 600, 'font-size': fs });
  }
  // Spannung: liegt an jedem Zweig gleich
  if (o.U) {
    const xu = XB + 26;
    line(s, xu, Y0, xu, n > 1 ? ys[n - 1] : yb, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
    txt(s, xu + 10, ((n > 1 ? ys[n - 1] : yb) + Y0) / 2 + 5, o.U, { fill: C.L, 'font-weight': 600, 'font-size': fs + 1 });
  }
  return s;
}

/** Knotenpunkt: Leitungen sternförmig, Ströme hinein oder hinaus (Knotenregel). */
/** rein fehlt: Leitung ohne Strompfeil (Richtung gesucht). */
export function knoten(stroeme: { name: string; rein?: boolean }[], titel = 'Knotenpunkt') {
  const s = blatt(330, titel);
  const cx = 320, cy = 165, R = 120;
  const n = stroeme.length;
  stroeme.forEach((st, k) => {
    const a = (-150 + (k * 300) / n) * (Math.PI / 180);
    const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    line(s, cx, cy, x, y, { 'stroke-width': 2 });
    // Strompfeil neben der Leitung
    const r1 = st.rein ? 95 : 35, r2 = st.rein ? 35 : 95;
    const ox = -Math.sin(a) * 14, oy = Math.cos(a) * 14;
    if (st.rein !== undefined) line(s, cx + r1 * Math.cos(a) + ox, cy + r1 * Math.sin(a) + oy, cx + r2 * Math.cos(a) + ox, cy + r2 * Math.sin(a) + oy, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    const lx = cx + (R + 22) * Math.cos(a), ly = cy + (R + 22) * Math.sin(a) + 5;
    txt(s, lx, ly, st.name, { 'text-anchor': Math.cos(a) > 0.3 ? 'start' : Math.cos(a) < -0.3 ? 'end' : 'middle', fill: C.F, 'font-weight': 600, 'font-size': 14 });
  });
  s.append(el('circle', { cx, cy, r: 6, fill: C.INK }));
  // Beschriftung in die Lücke zwischen letzter und erster Leitung (immer mindestens 100° breit)
  const am = (180 - 150 / n) * (Math.PI / 180);
  txt(s, cx + 50 * Math.cos(am) - 4, cy + 50 * Math.sin(am) + 5, 'Knoten', { 'text-anchor': 'end', 'font-size': 14, fill: C.GRAU });
  return s;
}

/** [Name, Wert], z. B. ['R_1', '220 Ω'] */
export type RW = [string, string];
/**
 * Gemischte Schaltung: ein oder zwei Widerstände in Reihe (oben), danach zwei parallele Zweige (links, rechts)
 * mit je einem oder zwei Widerständen in Reihe. I = Gesamtstrom, Il / Ir = Teilströme.
 */
export function gemischt(o: { oben: RW[]; links: RW[]; rechts: RW[]; U?: string; I?: string; Il?: string; Ir?: string }) {
  const s = blatt(330, 'Gemischte Schaltung');
  const D = { 'stroke-width': 2 }, F = 21, XQ = 60, X1 = 370, X2 = 520, YT = 80, YB = 296, YM = 188;
  const T = (x: number, y: number, t: string, a: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': F, ...a });
  line(s, XQ, YT, X2, YT, D); line(s, XQ, YB, X2, YB, D);
  line(s, XQ, YT, XQ, YM - 30, D); line(s, XQ, YM + 30, XQ, YB, D);
  s.append(el('rect', { x: XQ - 28, y: YM - 30, width: 56, height: 60, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  T(XQ, YM + 7, 'G', { 'text-anchor': 'middle', 'font-weight': 600 });
  T(XQ + 10, YM - 38, '+', { 'font-weight': 600 }); T(XQ + 10, YM + 52, '−', { 'font-weight': 600 });
  const r = (x: number, y: number, w: number, h: number) => s.append(el('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 3, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  const ox = o.oben.length === 1 ? [235] : [190, 300];
  o.oben.forEach(([n, v], i) => {
    r(ox[i], YT, 76, 34);
    T(ox[i], YT + 42, n, { 'text-anchor': 'middle', 'font-weight': 600 }); T(ox[i], YT + 68, v, { 'text-anchor': 'middle' });
  });
  ([[o.links, X1], [o.rechts, X2]] as [RW[], number][]).forEach(([zweig, x]) => {
    line(s, x, YT, x, YB, D);
    const ys = zweig.length === 1 ? [200] : [160, 246];
    zweig.forEach(([n, v], i) => {
      r(x, ys[i], 34, zweig.length === 1 ? 76 : 62);
      T(x + 26, ys[i] - 4, n, { 'font-weight': 600 }); T(x + 26, ys[i] + 22, v);
    });
  });
  for (const y of [YT, YB]) s.append(el('circle', { cx: X1, cy: y, r: 4.5, fill: C.INK }));
  if (o.I) { line(s, 72, YT - 16, 140, YT - 16, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') }); T(72, YT - 30, o.I, { fill: C.M, 'font-weight': 600 }); }
  if (o.U) { line(s, 120, YT + 24, 120, YB - 16, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') }); T(130, YM + 40, o.U, { fill: C.L, 'font-weight': 600 }); }
  ([[o.Il, X1], [o.Ir, X2]] as [string | undefined, number][]).forEach(([t, x]) => {
    if (!t) return;
    line(s, x + 12, YT + 6, x + 12, YT + 44, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    T(x + 4, YT - 14, t, { fill: C.F, 'font-weight': 600, 'text-anchor': 'middle' });
  });
  return s;
}

/**
 * Drei Verbraucher nacheinander an derselben Zweidrahtleitung, davor je ein Strommesser A1 bis A3 in der oberen Leitung.
 * `a` = Anzeige der Strommesser, `i` = Teilströme.
 */
export function leitungEntlang(o: { r: string[]; i: string[]; a: string[]; U: string }) {
  const s = blatt(330, 'Verbraucher entlang einer Leitung');
  const FS = 17, XQ = 70, YT = 92, YB = 300, YM = 196, xs = [206, 362, 518], xa = [138, 284, 440];
  line(s, XQ, YT, xs[2], YT, draht);
  line(s, XQ, YB, xs[2], YB, draht);
  line(s, XQ, YT, XQ, YM - 30, draht);
  line(s, XQ, YM + 30, XQ, YB, draht);
  s.append(el('rect', { x: XQ - 24, y: YM - 30, width: 48, height: 60, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  txt(s, XQ, YM + 6, 'G', { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': 18 });
  txt(s, XQ + 10, YM - 38, '+', { 'font-size': FS, 'font-weight': 600 });
  txt(s, XQ + 10, YM + 50, '−', { 'font-size': FS, 'font-weight': 600 });
  line(s, 34, YT + 14, 34, YB - 14, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
  txt(s, 24, YM, o.U, { fill: C.L, 'font-weight': 600, 'font-size': FS, 'text-anchor': 'middle', transform: `rotate(-90 24 ${YM})` });
  xs.forEach((x, k) => {
    line(s, x, YT, x, 172, draht);
    line(s, x, 236, x, YB, draht);
    s.append(el('rect', { x: x - 15, y: 172, width: 30, height: 64, rx: 3, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
    txt(s, x + 22, 202, `R${k + 1}`, { 'font-weight': 600, 'font-size': FS });
    txt(s, x + 22, 224, o.r[k], { 'font-size': FS });
    line(s, x + 14, YT + 14, x + 14, YT + 62, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    txt(s, x + 24, YT + 34, `I${k + 1} =`, { fill: C.F, 'font-weight': 600, 'font-size': FS });
    txt(s, x + 24, YT + 56, o.i[k], { fill: C.F, 'font-weight': 600, 'font-size': FS });
    if (k < 2) for (const y of [YT, YB]) s.append(el('circle', { cx: x, cy: y, r: 4, fill: C.INK }));
    s.append(el('circle', { cx: xa[k], cy: YT, r: 18, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
    txt(s, xa[k], YT + 6, `A${k + 1}`, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': FS });
    line(s, xa[k] - 26, YT - 28, xa[k] + 26, YT - 28, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
    txt(s, xa[k], YT - 40, o.a[k], { 'text-anchor': 'middle', fill: C.M, 'font-weight': 600, 'font-size': FS });
  });
  return s;
}
