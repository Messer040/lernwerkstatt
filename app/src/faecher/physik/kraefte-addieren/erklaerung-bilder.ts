// Stufenbilder für die Bild-Erklärungen «Kräfte addieren» (erklaerung2.ts).
// Referenz Bildkatalog: K0413 (Masten), K0422 (Drehmeissel). Eigene Motive.
import { C, LB, blatt, el, kiste, kraft, kraftWinkel, line, ref, resultierende, seil, txt } from '../../../core/draw/svg';
import type { Bild } from '../../../core/schritte';
import { HELL } from '../kraefte-zerlegen/erklaerung-bilder';

const rad = (a: number) => (a * Math.PI) / 180;
const HALO = { stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };

/** Hubseil mit zwei Strängen: Die Strangkräfte ziehen am Behälter in Seilrichtung nach oben. */
export const hub = (al: number, o: { FG?: string; F?: string; w?: string; senk?: string } = {}): Bild => () => {
  const s = blatt(340, 'Zweisträngiges Hubseil mit Behälter'), a = rad(al / 2), L = 150, hx = 320, hy = 50, yb = hy + L * Math.cos(a), dx = L * Math.sin(a);
  s.append(el('path', { d: `M${hx},${hy - 34} l0,20 a11,11 0 1 0 -11,11`, fill: 'none', stroke: '#444', 'stroke-width': 4 }));
  [-1, 1].forEach((g) => seil(s, hx, hy, hx + g * dx, yb));
  kiste(s, hx - dx - 34, yb, 2 * dx + 68, 58);
  const r = 46;
  s.append(el('path', { d: `M${hx - r * Math.sin(a)},${hy + r * Math.cos(a)} A${r},${r} 0 0 0 ${hx + r * Math.sin(a)},${hy + r * Math.cos(a)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
  const eng = al < 50; // enger Winkel: Zahl rechts neben die Stränge
  txt(s, eng ? hx + 30 : hx, eng ? hy + 24 : hy + r + 22, o.w ?? `α = ${al}°`, { 'font-size': 17, 'text-anchor': eng ? 'start' : 'middle', ...HALO });
  const T = { 'font-size': 18, ...HALO };
  if (o.F) [-1, 1].forEach((g) => {
    const x = hx + g * dx, q = [x - g * 82 * Math.sin(a), yb - 82 * Math.cos(a)];
    if (o.senk) { line(s, x, yb, x, q[1], { stroke: HELL, 'stroke-width': 3.2, 'marker-end': ref(s, 'F') }); if (g > 0) txt(s, x + 12, yb - 14, o.senk, { ...T, fill: C.F, 'font-weight': 600 }); }
    kraft(s, x, yb, q[0], q[1], o.F, (o.senk ? (x + q[0]) / 2 - g * 16 : q[0] + g * (al > 80 ? 6 : 14)), o.senk ? (yb + q[1]) / 2 + 12 : q[1] + (al > 80 ? -10 : 6), { ...T, 'text-anchor': (g > 0) !== !!o.senk ? 'start' : 'end' });
  });
  if (o.FG) kraft(s, hx, yb + 40, hx, yb + 104, o.FG, hx + 12, yb + 96, T);
  return s;
};

/** Kräfteplan auf einer Linie: jeder Pfeil in seiner Zeile, beginnt an der Spitze des vorigen. n = nur die ersten n. */
export const folge = (fs: { F: number; dir: 1 | -1; lab: string }[], o: { n?: number; R?: string } = {}): Bild => () => {
  const s = blatt(70 + fs.length * 42 + 40, 'Kräfte auf einer Linie aneinandergereiht'), p = [0];
  fs.forEach((q) => p.push(p[p.length - 1] + q.dir * q.F));
  const mn = Math.min(...p), mx = Math.max(...p), k = 420 / (mx - mn), X = (u: number) => 110 + (u - mn) * k, n = o.n ?? fs.length, yR = 72 + fs.length * 42;
  txt(s, 20, 26, 'Kräfteplan: Pfeile aneinanderhängen', { 'font-size': 17, fill: C.GRAU });
  line(s, X(0), 44, X(0), yR + 14, { stroke: C.GRAU, 'stroke-dasharray': '3 4' });
  fs.slice(0, n).forEach((q, i) => {
    const y = 68 + i * 42, a = X(p[i]), e = X(p[i + 1]);
    if (i) line(s, a, y - 42, a, y, { stroke: C.GRAU, 'stroke-dasharray': '3 4' });
    const kurz = Math.abs(e - a) < q.lab.length * 8; // kurzer Pfeil: Text daneben statt darüber
    kraft(s, a, y, e, y, q.lab, kurz ? Math.max(a, e) + 10 : (a + e) / 2, kurz ? y + 6 : y - 9, { 'font-size': 18, 'text-anchor': kurz ? 'start' : 'middle', ...HALO });
  });
  if (n === fs.length && o.R !== undefined) {
    const v = p[p.length - 1], T = { 'font-size': 18, fill: C.R, 'font-weight': 600 };
    if (Math.abs(v) < 1e-9) s.append(el('circle', { cx: X(0), cy: yR, r: 6, fill: C.R })); else resultierende(s, X(0), yR, X(v), yR, '', 0, 0);
    const re = Math.max(X(0), X(v)) + 12;
    txt(s, re > 500 ? Math.min(X(0), X(v)) - 8 : re, yR + 6, o.R, { ...T, 'text-anchor': re > 500 ? 'end' : 'start' });
  }
  return s;
};

export interface Pf { F: number; a: number; lab: string; x?: string; y?: string }
/** Kräfte am selben Punkt im x-y-Achsenkreuz. x, y = Beschriftung der Komponenten (hell), nur wenn angegeben. */
export const stern = (fs: Pf[], o: { titel?: string; res?: Pf; nur?: number } = {}): Bild => () => {
  const k = 150 / Math.max(...fs.map((q) => q.F), o.res?.F ?? 0), x0 = 320;
  const ys = fs.slice(0, o.nur ?? fs.length).concat(o.res ?? []).map((q) => q.F * k * Math.sin(rad(q.a))), oben = Math.max(60, ...ys), unten = Math.max(30, -Math.min(...ys)), y0 = oben + 70, h = y0 + unten + 50;
  const s = blatt(Math.round(h), 'Kräfte im x-y-Achsenkreuz');
  line(s, 110, y0, 540, y0, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  line(s, x0, y0 + unten + 20, x0, 40, { stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  txt(s, 548, y0 + 6, 'x', { fill: C.GRAU, 'font-size': 17 }); txt(s, x0 + 8, 46, 'y', { fill: C.GRAU, 'font-size': 17 });
  if (o.titel) txt(s, 20, 26, o.titel, { 'font-size': 17, fill: C.GRAU });
  const T = { 'font-size': 18, ...HALO };
  [...fs.slice(0, o.nur ?? fs.length), ...(o.res ? [o.res] : [])].forEach((q) => {
    const L = q.F * k, ex = x0 + L * Math.cos(rad(q.a)), ey = y0 - L * Math.sin(rad(q.a)), re = ex >= x0, ob = ey <= y0;
    if (q.x) { line(s, x0, y0, ex, y0, { stroke: HELL, 'stroke-width': 3.4, 'marker-end': ref(s, 'F') }); txt(s, (x0 + ex) / 2 + (re ? 6 : -6), y0 + (ob ? 24 : -12), q.x, { ...T, fill: C.F, 'text-anchor': 'middle' }); }
    if (q.y) { line(s, ex, y0, ex, ey, { stroke: HELL, 'stroke-width': 3.4, 'marker-end': ref(s, 'F') }); txt(s, ex + (re ? 12 : -12), (y0 + ey) / 2 + 6, q.y, { ...T, fill: C.F, 'text-anchor': re ? 'start' : 'end' }); }
    const flach = Math.abs(Math.sin(rad(q.a))) < 0.1;
    kraftWinkel(s, x0, y0, q.a, L, q.lab, { res: q === o.res, dx: flach ? 0 : re ? 8 : -8, dy: flach ? -14 : ob ? -8 : 20, t: { ...T, 'text-anchor': flach ? 'middle' : re ? 'start' : 'end' } });
  });
  s.append(el('circle', { cx: x0, cy: y0, r: 8, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  return s;
};

/** Ring mit drei Seilkräften. w = Winkel zwischen 1–2, 2–3 (Grad), Texte an den Winkeln. */
export const ring = (F: number[], w12: number, w23: number, labs: string[], w?: [string, string, string]): Bild => () => {
  const s = blatt(400, 'Ring mit drei Seilen'), x0 = 320, y0 = 200, k = 135 / Math.max(...F), dirs = [0, w12, w12 + w23];
  dirs.forEach((d, i) => {
    const c = Math.cos(rad(d));
    kraftWinkel(s, x0, y0, d, F[i] * k + 20, labs[i], { dx: Math.abs(c) < 0.35 ? 10 : c > 0 ? 10 : -10, dy: Math.sin(rad(d)) < -0.5 ? 14 : 4, t: { 'font-size': 18, 'text-anchor': c < -0.35 ? 'end' : 'start' } });
  });
  if (w) [[0, w12], [w12, w12 + w23], [w12 + w23, 360]].forEach(([a, b], i) => {
    if (!w[i]) return;
    const r = 34, P = (x: number, q = r) => `${(x0 + q * Math.cos(rad(x))).toFixed(1)},${(y0 - q * Math.sin(rad(x))).toFixed(1)}`;
    s.append(el('path', { d: `M${P(a)} A${r},${r} 0 0 0 ${P(b)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
    const m = (a + b) / 2;
    txt(s, x0 + 68 * Math.cos(rad(m)), y0 - 62 * Math.sin(rad(m)) + 6, w[i], { 'font-size': 17, 'text-anchor': 'middle', ...HALO });
  });
  s.append(el('circle', { cx: x0, cy: y0, r: 11, fill: '#fff', stroke: C.STAHLRAND, 'stroke-width': 5 }));
  return s;
};

/** Waagrechte Pfeilketten untereinander: jede Zeile reiht Kräfte aneinander. */
export const ketten = (zeilen: { t: string; fs: { F: number; dir: 1 | -1; lab: string }[] }[]): Bild => () => {
  const s = blatt(40 + zeilen.length * 96, 'Kräfte aneinandergereiht');
  const max = Math.max(...zeilen.map((z) => z.fs.reduce((a, q) => a + (q.dir > 0 ? q.F : 0), 0))), k = 480 / max;
  zeilen.forEach((z, i) => {
    const y = 72 + i * 96;
    txt(s, 80, y - 40, z.t, { 'font-size': 17, fill: C.GRAU });
    let x = 80;
    z.fs.forEach((q) => { const e = x + q.dir * q.F * k, yy = q.dir > 0 ? y : y + 16; kraft(s, x, yy, e, yy, q.lab, (x + e) / 2, q.dir > 0 ? yy - 9 : yy + 22, { 'font-size': 18, 'text-anchor': 'middle' }); x = e; });
  });
  return s;
};

/** Am Haken: zwei Gewichtskräfte nach unten, eine Seilkraft nach oben (nebeneinander, nicht massstäblich). */
export const lasten = (o: { K: string; H?: string; S?: string }): Bild => () => {
  const s = blatt(330, 'Gewichtskräfte und Seilkraft'), y = 40;
  line(s, 170, y, 470, y, { stroke: C.GRAU, 'stroke-dasharray': '5 4' }); line(s, 170, 290, 470, 290, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  const T = { 'font-size': 18 };
  if (o.H) kraft(s, 280, y, 280, y + 60, o.H, 266, y + 36, { ...T, 'text-anchor': 'end' });
  kraft(s, 280, y + 60, 280, 290, o.K, 266, 190, { ...T, 'text-anchor': 'end' });
  if (o.S) kraft(s, 370, 290, 370, y, o.S, 384, 170, T);
  return s;
};

/** Vergrösserter Kraftpfeil mit Millimeter-Teilung: 10 mm = 1 cm. */
export const lineal = (Mk: number, o: { cm?: boolean } = {}): Bild => () => {
  const s = blatt(220, 'Kraftpfeil mit Millimeter-Teilung'), x0 = 100, t = 42, y = 100;
  s.append(el('rect', { x: x0 - 20, y, width: 10 * t + 40, height: 54, fill: C.HOLZ, stroke: '#6b4f1d', 'stroke-width': LB.breit }));
  for (let i = 0; i <= 10; i++) { line(s, x0 + i * t, y, x0 + i * t, y + (i % 5 ? 14 : 24), { 'stroke-width': 1.5 }); if (i % 5 === 0) txt(s, x0 + i * t, y + 44, `${i}`, { 'font-size': 17, 'text-anchor': 'middle' }); }
  txt(s, x0 + 10 * t + 28, y + 44, 'mm', { 'font-size': 17 });
  if (o.cm) kraft(s, x0, y - 14, x0 + 10 * t, y - 14, `10 mm = 1 cm bedeuten 10 · ${Mk} N = ${Mk * 10} N`, x0, y - 34, { 'font-size': 18 });
  else kraft(s, x0, y - 14, x0 + t, y - 14, `1 mm bedeutet ${Mk} N`, x0, y - 34, { 'font-size': 18 });
  txt(s, x0 - 20, 190, 'Massstab vergrössert gezeichnet', { 'font-size': 17, fill: C.GRAU });
  return s;
};

/** Rahmen um den i-ten Mast (0…2) in B.masten. */
export const mastRahmen = (bild: Bild, i: number): Bild => () => {
  const s = bild();
  s.append(el('rect', { x: 40 + i * 195, y: 26, width: 172, height: 302, rx: 8, fill: 'none', stroke: '#e0b400', 'stroke-width': 3 }));
  return s;
};
