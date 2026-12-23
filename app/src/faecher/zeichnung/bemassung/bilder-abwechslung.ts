// Lösungsbilder für «Bemassung», Abwechslung Runde 2 (22.12.2026). Eigene Motive.
// Drehteil: Referenz K0060 (abgesetzter Wellenzapfen mit Fase); Lochreihe: Referenz K0840. An jedem Absatz eine breite Kante über den ganzen grösseren ⌀.
import { C, blatt, el, mittellinie, ref, txt } from '../../../core/draw/svg';
import { massS, massW } from './bilder';

type S = SVGSVGElement;
const FUELL = '#eef2f7';
const L = (s: S, x1: number, y1: number, x2: number, y2: number, w = 1.1, e: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w, ...e }));

export interface Stufe { d: number; l: number }
export interface Drehteil {
  stufen: Stufe[]; faseL?: number; faseR?: number; fase?: string; titel: string;
  /** Längenmasse unter dem Teil: von Stufe i bis Stufe j (Grenzen 0…n), Text, Zeile 0, 1, 2 … */
  masse: { i: number; j: number; t: string; zeile: number }[];
  dTexte?: string[];
  /** keine ⌀-Masse zeichnen */
  ohneD?: boolean;
  /** letzte Stufe ist ein Aussengewinde: Kern-⌀ schmal, Ende der nutzbaren Länge breit */
  kern?: number;
  /** breite senkrechte Volllinien mit Nummern zeigen */
  zaehlen?: boolean;
}

/** Drehteil in der Vorderansicht, Achse waagrecht, grösster ⌀ links. Gibt Blatt und Koordinaten zurück. */
export function drehteil(o: Drehteil): { s: S; X: number[]; cy: number; k: number } {
  const ges = o.stufen.reduce((a, b) => a + b.l, 0), dm = Math.max(...o.stufen.map((q) => q.d));
  const k = Math.min(420 / ges, 170 / dm), zeilen = Math.max(0, ...o.masse.map((m) => m.zeile + 1));
  const oben = o.zaehlen ? 74 : 62, cy = oben + (dm * k) / 2, unten = cy + (dm * k) / 2;
  const s = blatt(unten + 34 + zeilen * 36, o.titel);
  const x0 = 320 - (ges * k) / 2, X = [x0];
  o.stufen.forEach((q) => X.push(X[X.length - 1] + q.l * k));
  const n = o.stufen.length, xe = X[n], fl = (o.faseL ?? 0) * k, fr = (o.faseR ?? 0) * k;
  const r = o.stufen.map((q) => (q.d * k) / 2);
  // Umriss
  const p: number[][] = [[x0, cy - r[0] + fl]];
  if (fl) p.push([x0 + fl, cy - r[0]]);
  r.forEach((rr, i) => {
    if (i) p.push([X[i], cy - rr]);
    p.push([i === n - 1 ? xe - fr : X[i + 1], cy - rr]);
  });
  if (fr) p.push([xe, cy - r[n - 1] + fr]);
  const spiegel = [...p].reverse().map(([x, y]) => [x, 2 * cy - y]);
  s.append(el('polygon', { points: [...p, ...spiegel].map((q) => q.join(',')).join(' '), fill: FUELL, stroke: C.INK, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }));
  const kanten = [x0];
  if (fl) { L(s, x0 + fl, cy - r[0], x0 + fl, cy + r[0], 2.6); kanten.push(x0 + fl); }
  for (let i = 1; i < n; i++) { const g = Math.max(r[i - 1], r[i]); L(s, X[i], cy - g, X[i], cy + g, 2.6); kanten.push(X[i]); }
  if (fr) { L(s, xe - fr, cy - r[n - 1], xe - fr, cy + r[n - 1], 2.6); kanten.push(xe - fr); }
  kanten.push(xe);
  if (o.kern) for (const v of [-1, 1]) L(s, X[n - 1], cy + (v * o.kern * k) / 2, xe - Math.max(0, fr - (r[n - 1] - (o.kern * k) / 2)), cy + (v * o.kern * k) / 2, 1.1);
  mittellinie(s, x0 - 16, cy, xe + 16, cy);
  // ⌀-Masse
  if (!o.ohneD) o.stufen.forEach((q, i) => {
    const t = o.dTexte?.[i] ?? `⌀${q.d}`;
    if (!t) return;
    if (i === 0) massS(s, cy - r[0], cy + r[0], x0 - 40, t, x0);
    else if (i === n - 1) massS(s, cy - r[i], cy + r[i], xe + 52, t, xe);
    else {
      const x = (X[i] + X[i + 1]) / 2 + 12;
      L(s, x, cy - r[i], x, cy + r[i], 1.1, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
      txt(s, x - 7, cy - r[i] * 0.45, t, { 'text-anchor': 'middle', 'font-size': 20, fill: C.L, transform: `rotate(-90 ${x - 7} ${cy - r[i] * 0.45})` });
    }
  });
  o.masse.forEach((m) => {
    const y = unten + 40 + m.zeile * 36, u = (j: number) => cy + (j === 0 ? r[0] : j === n ? r[n - 1] - fr : Math.max(r[j - 1], r[j]));
    massW(s, X[m.i], X[m.j], y, m.t, u(m.i), u(m.j));
  });
  if (fr && o.fase) { // Fase mit Masslinie, Pfeile von aussen (NA 2022 S. 541, 562)
    const y = cy - r[n - 1] - 18, w = o.fase.length * 11 + 14;
    L(s, xe - fr, cy - r[n - 1], xe - fr, y - 6);
    L(s, xe, cy - r[n - 1] + fr, xe, y - 6);
    L(s, xe - fr - 24, y, xe - fr, y, 1.1, { 'marker-end': ref(s, 'D') });
    L(s, xe - fr, y, xe, y);
    L(s, xe + 16 + w, y, xe, y, 1.1, { 'marker-end': ref(s, 'D') });
    txt(s, xe + 18, y - 6, o.fase, { 'font-size': 20, fill: C.L });
  }
  if (o.zaehlen) kanten.forEach((x, i) => {
    const eng = (i && x - kanten[i - 1] < 18) || (i < kanten.length - 1 && kanten[i + 1] - x < 18);
    const dx = eng ? (i && x - kanten[i - 1] < 18 ? 7 : -7) : 0;
    txt(s, x + dx, 40, String(i + 1), { 'text-anchor': 'middle', 'font-size': 18, fill: C.M, 'font-weight': 700 });
    L(s, x + dx, 45, x, 58, 1, { stroke: C.M });
  });
  return { s, X, cy, k };
}

/** Blatthöhe nachträglich ändern, auch der weisse Hintergrund. */
export function hoehe(s: S, h: number): void {
  s.setAttribute('viewBox', `0 0 640 ${h}`); s.dataset.blatt = `640 ${h}`;
  s.querySelector(':scope > rect')!.setAttribute('height', String(h));
}

/** Flachstab mit einer Reihe gleicher Bohrungen: a, (n − 1) × t, a, L. */
export function lochreihe(o: { a: number; t: number; n: number; a1: string; tt: string; L: string }): S {
  const s = blatt(300, 'Flachstab mit Lochreihe');
  const ges = 2 * o.a + (o.n - 1) * o.t, k = 500 / ges, x0 = 70, y0 = 70, h = 80;
  s.append(el('rect', { x: x0, y: y0, width: 500, height: h, fill: FUELL, stroke: C.INK, 'stroke-width': 2.6 }));
  const x = (i: number) => x0 + (o.a + i * o.t) * k, r = Math.min(15, o.t * k * 0.28, o.a * k * 0.6);
  for (let i = 0; i < o.n; i++) {
    s.append(el('circle', { cx: x(i), cy: y0 + h / 2, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2.6 }));
    mittellinie(s, x(i), y0 + h / 2 - r - 10, x(i), y0 + h / 2 + r + 10);
  }
  mittellinie(s, x0 - 12, y0 + h / 2, x0 + 512, y0 + h / 2);
  const eng = x(0) - x0 < 44; // wenig Platz: Masszahl links neben die Masslinie
  massW(s, x0, x(0), 190, eng ? '' : o.a1, y0 + h, y0 + h / 2 + r + 10);
  if (eng) txt(s, x0 - 8, 197, o.a1, { 'text-anchor': 'end', 'font-size': 20, fill: C.L });
  massW(s, x(0), x(o.n - 1), 228, o.tt, y0 + h / 2 + r + 10);
  massW(s, x0, x0 + 500, 266, o.L, y0 + h);
  return s;
}

/** Platte mit einer Bohrung, von zwei Bezugskanten aus bemasst. */
export function platteBohrung(o: { b: number; h: number; x: number; y: number; d: number; t: number }): S {
  const k = 400 / o.b, s = blatt(o.h * k + 160, 'Platte mit Bohrung, richtig bemasst');
  const x0 = 130, y0 = 30, w = o.b * k, h = o.h * k, cx = x0 + o.x * k, cy = y0 + h - o.y * k, r = (o.d / 2) * k;
  s.append(el('rect', { x: x0, y: y0, width: w, height: h, fill: FUELL, stroke: C.INK, 'stroke-width': 2.6 }));
  s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2.6 }));
  mittellinie(s, cx - r - 12, cy, cx + r + 12, cy);
  mittellinie(s, cx, cy - r - 12, cx, cy + r + 12);
  const yb = y0 + h;
  massW(s, x0, cx, yb + 40, String(o.x), yb, cy + r + 12);
  massW(s, x0, x0 + w, yb + 82, String(o.b), yb);
  massS(s, cy, yb, x0 - 36, String(o.y), cx - r - 12, x0);
  massS(s, y0, yb, x0 - 80, String(o.h), x0);
  const q = Math.SQRT1_2 * r;
  L(s, cx + q, cy - q, cx + q + 44, cy - q - 44, 1.1, { 'marker-start': ref(s, 'D') });
  L(s, cx + q + 44, cy - q - 44, cx + q + 52, cy - q - 44);
  txt(s, cx + q + 57, cy - q - 38, `⌀${o.d}`, { 'font-size': 20, fill: C.L });
  txt(s, x0 + w - 14, yb - 16, `t = ${o.t}`, { 'font-size': 20, fill: C.L, 'text-anchor': 'end' });
  return s;
}
