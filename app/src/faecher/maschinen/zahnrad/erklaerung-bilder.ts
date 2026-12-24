// Bilder nur für die Bild-Erklärung der Zahnräder (eigene Schemas, Zahnhöhe vergrössert gezeichnet).
import { C, blatt, el, gross, kraft, line, massH, massV, mittellinie, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { dazu, mitZeilen, type Bild } from '../../../core/schritte';
import type { ChoiceAsk, Task } from '../../../core/types';
import { fmt } from '../../../core/zahl';
import type { Art } from '../getriebearten/bilder';
import * as Z from './bilder';
import type { Kurve, Verz } from './mw/bilder';

type S = SVGSVGElement;
type P = [number, number];
const G = Math.PI / 180, PI = Math.PI;
export const GELB = '#ffd84d', ZAHN = '#eef2f7', TAN = Math.tan(20 * G);

// ---------- Zahlen und Text ----------
/** Genauer Wert (Modul mal Zahl hat höchstens 5 Stellen), damit jede Rechnung aufgeht. */
export const X = (x: number) => fmt(x, 5);
export const mmx = (x: number) => `${X(x)} mm`;
/** Resultat: genau, bei mehr als 2 Stellen dazu gerundet. */
export const mmr = (x: number) => (X(x) === fmt(x, 2) ? mmx(x) : `${mmx(x)} ≈ ${fmt(x, 2)} mm`);
export const mm2 = (x: number) => `${fmt(x, 2)} mm`;
export const mm3 = (x: number) => `${fmt(x, 3)} mm`;
/** Richtige Antwort der i-ten Teilfrage im Wortlaut. */
export const antwort = (ts: Task[], id: string) => (p: unknown, i = 0) => {
  const a = ts.find((t) => t.id === id)!.asks(p)[i] as ChoiceAsk;
  return `«${a.opts[a.a]}»`;
};
/** Rechenzeilen unter dem Bild, die letzte ist das Resultat. */
export const rz = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
export const zl = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z);

const t21 = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 21, ...o });
const blau = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => t21(s, x, y, t, { fill: C.L, 'font-weight': 600, ...o });
const M = { 'text-anchor': 'middle' };
const poly = (s: S, p: P[], fill: string, o: Record<string, string | number> = {}) =>
  s.append(el('polygon', { points: p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' '), fill, stroke: C.STAHLRAND, 'stroke-width': 1.8, ...o }));
/** Polygon auf ein Rechteck zuschneiden (Sutherland-Hodgman), damit nichts ausserhalb des Blatts liegt. */
function zuschnitt(p: P[], x1: number, y1: number, x2: number, y2: number): P[] {
  let q = p;
  for (const [i, g, v] of [[0, x1, 1], [0, x2, -1], [1, y1, 1], [1, y2, -1]] as [0 | 1, number, number][]) {
    const o: P[] = [], in_ = (a: P) => v * (a[i] - g) >= 0;
    q.forEach((b, k) => {
      const a = q[(k + q.length - 1) % q.length];
      if (in_(a) !== in_(b)) { const t = (g - a[i]) / (b[i] - a[i]); o.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); }
      if (in_(b)) o.push(b);
    });
    q = o;
  }
  return q;
}
const pfeile = (s: S) => ({ 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
const strichP = (s: S, x1: number, y1: number, x2: number, y2: number, farbe: string = C.L) =>
  line(s, x1, y1, x2, y2, { stroke: farbe, 'stroke-width': 1.4, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) });

// ---------- Zahnrad von vorne: einen Kreis hervorheben ----------
export type Kreis = 'kopf' | 'teil' | 'fuss';
type RadT = NonNullable<Parameters<typeof Z.rad>[1]>;
/** Aufgabenbild Zahnrad, ein Kreis gelb. Gleiche Geometrie wie Z.rad. */
export const radK = (z: number, t: RadT, ...k: Kreis[]): Bild => dazu(() => Z.rad({ z }, t), (s) => {
  const ges = !!t.z?.includes('?'), r = ges ? 100 : Math.min(105, 112 / (1 + 2 / z)), zv = ges ? Math.max(18, Math.min(36, z)) : z, m = (2 * r) / zv;
  const R: Record<Kreis, number> = { kopf: r + m, teil: r, fuss: r - 1.25 * m };
  for (const x of k) s.append(el('circle', { cx: 185, cy: 150, r: R[x], fill: 'none', stroke: '#e0a800', 'stroke-width': 4 }));
});

// ---------- Stirnrad im Schnitt ----------
type SchnittT = { da?: string; d?: string; df?: string; ha?: string; hf?: string; hi?: 'a' | 'f' | 'af' };
/** Stirnrad im Schnitt. Zähne nicht schraffiert. Links die Durchmesser, rechts die Zahnhöhen. hi = Zone gelb. */
export const schnitt = (o: SchnittT): Bild => () => {
  const s = blatt(330, 'Stirnrad im Schnitt, Zahnhöhe vergrössert');
  const x1 = 250, x2 = 350, y = 158, ra = 130, r = 106, rf = 76, rb = 26;
  for (const v of [1, -1]) {
    const Y = (q: number) => y - v * q, re = (a: number, b: number, fill: string, w = 2) => s.append(el('rect', { x: x1, y: Math.min(Y(a), Y(b)), width: x2 - x1, height: b - a, fill, stroke: C.STAHLRAND, 'stroke-width': w }));
    re(rb, rf, ref(s, 'hat')); re(rf, ra, ZAHN);
    if (o.hi?.includes('a')) re(r, ra, GELB, 1.4);
    if (o.hi?.includes('f')) re(rf, r, GELB, 1.4);
    strichP(s, x1 - 12, Y(r), x2 + 12, Y(r));
    const h = (a: number, b: number, t?: string) => { if (t === undefined) return; line(s, 392, Y(a), 392, Y(b), { stroke: C.L, ...pfeile(s) }); blau(s, 410, (Y(a) + Y(b)) / 2 + 7, t); };
    if (o.ha !== undefined || o.hf !== undefined) for (const q of [ra, r, rf]) if ((q !== ra || o.ha) && (q !== rf || o.hf)) line(s, x2, Y(q), 398, Y(q));
    h(r, ra, o.ha); h(rf, r, o.hf);
  }
  for (const x of [x1, x2]) line(s, x, y - rb, x, y + rb, { stroke: C.STAHLRAND, 'stroke-width': 2 });
  mittellinie(s, x1 - 16, y, x2 + 16, y);
  const D: [number, string | undefined][] = [[rf, o.df], [r, o.d], [ra, o.da]];
  let x = 206;
  for (const [q, t] of D) if (t !== undefined) { massV(s, y - q, y + q, x, t, x1 - 2); x -= 62; }
  t21(s, 626, 318, 'Schnitt, Zahnhöhe vergrössert', { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'end' });
  return gross(s, 18) && (s.querySelectorAll('text[transform]').forEach((t) => t.setAttribute('font-size', '21')), s);
};

// ---------- Teilkreise zweier Räder ----------
type KreiseT = { r1?: string; r2?: string; a?: string; hi?: boolean; kopf?: boolean };
/** Schema: Die Teilkreise berühren sich, a = r_1 + r_2. kopf: Kopfkreise dazu, sie überdecken sich. */
export const teilkreise = (z1: number, z2: number, o: KreiseT = {}): Bild => () => {
  const s = blatt(o.a !== undefined ? 330 : 290, 'Teilkreise zweier Räder im Eingriff');
  const R2 = 118, R1 = R2 * Math.max(0.5, Math.min(1, z1 / z2)), cy = 142, c1 = 320 - (R1 + R2) + R1, c2 = c1 + R1 + R2, xb = c1 + R1;
  for (const [c, R, fill] of [[c1, R1, '#cfe0f3'], [c2, R2, C.STAHL]] as [number, number, string][]) {
    s.append(el('circle', { cx: c, cy, r: R, fill, opacity: 0.6 }), el('circle', { cx: c, cy, r: R, fill: 'none', stroke: C.L, 'stroke-width': 1.6, 'stroke-dasharray': strichpunkt(2 * PI * R, { zu: true }) }));
    if (o.kopf) s.append(el('circle', { cx: c, cy, r: R + 14, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
    mittellinie(s, c, cy - R - 10, c, cy + R + 10);
  }
  mittellinie(s, c1 - R1 - 14, cy, c2 + R2 + 14, cy);
  const rad = (x1: number, x2: number, t?: string) => {
    if (t === undefined) return;
    line(s, x1, cy, x2, cy, { stroke: o.hi ? '#e0a800' : C.L, 'stroke-width': 4.5 });
    // Kurzer Radius, langer Text: rechtsbündig vor den Wälzpunkt, damit er die Kreise nicht schneidet
    if (t.length > 4 && x2 - x1 < 90) blau(s, x2 - (o.kopf ? 19 : 12), cy - 14, t, { 'text-anchor': 'end' });
    else blau(s, (x1 + x2) / 2 + (o.kopf ? (x2 === xb ? -8 : 12) : 0), cy - 14, t, M);
  };
  rad(c1, xb, o.r1); rad(xb, c2, o.r2);
  for (const c of [c1, c2]) s.append(el('circle', { cx: c, cy, r: 5, fill: C.INK }));
  s.append(el('circle', { cx: xb, cy, r: 6, fill: C.F }));
  if (o.a !== undefined) { massH(s, c1, c2, 306, '', cy); blau(s, (c1 + c2) / 2, 298, o.a, M); }
  return s;
};
/** Hohlrad und Ritzel als Teilkreise: a = r_2 − r_1. */
export const innenkreise = (o: { r1?: string; r2?: string; a?: string } = {}): Bild => () => {
  const s = blatt(310, 'Teilkreise von Ritzel und Hohlrad'), cx = 300, cy = 146, R2 = 120, R1 = 46, y1 = cy + R2 - R1, yb = cy + R2;
  s.append(el('circle', { cx, cy, r: R2 + 22, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }), el('circle', { cx, cy, r: R2, fill: '#fff' }), el('circle', { cx, cy: y1, r: R1, fill: '#cfe0f3' }));
  for (const [y, R] of [[cy, R2], [y1, R1]]) s.append(el('circle', { cx, cy: y, r: R, fill: 'none', stroke: C.L, 'stroke-width': 1.6, 'stroke-dasharray': strichpunkt(2 * PI * R, { zu: true }) }));
  mittellinie(s, cx, 6, cx, 300); mittellinie(s, cx - 150, cy, cx + 150, cy); mittellinie(s, cx - 60, y1, cx + 60, y1);
  const v = (a: number, b: number, x: number, t: string | undefined) => { if (t === undefined) return; const re = x > cx; for (const y of [a, b]) line(s, cx, y, x + (re ? 6 : -6), y); line(s, x, a, x, b, pfeile(s)); blau(s, x + (re ? 10 : -10), (a + b) / 2 + 7, t, re ? {} : { 'text-anchor': 'end' }); };
  v(y1, yb, 460, o.r1); v(cy, yb, 540, o.r2); v(cy, y1, 130, o.a);
  s.append(el('circle', { cx, cy, r: 4.5, fill: C.INK }), el('circle', { cx, cy: y1, r: 4.5, fill: C.INK }), el('circle', { cx, cy: yb, r: 6, fill: C.F }));
  return s;
};

// ---------- Modul und Teilung ----------
/** Der Teilkreisdurchmesser in Stücke von einem Modul geteilt: pro Zahn ein Stück. Rest rot. */
export const stuecke = (o: { n: number; d: string; m: string; unten?: string }): Bild => () => {
  const s = blatt(210, 'Teilkreisdurchmesser in gleiche Stücke geteilt'), x0 = 40, w = 560 / o.n, ganz = Math.floor(o.n + 1e-9);
  for (let i = 0; i < ganz; i++) s.append(el('rect', { x: x0 + i * w, y: 84, width: w, height: 36, fill: i === 0 ? GELB : i % 2 ? '#cfe0f3' : C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 0.8 }));
  if (o.n - ganz > 0.01) s.append(el('rect', { x: x0 + ganz * w, y: 84, width: (o.n - ganz) * w, height: 36, fill: '#f7c6d6', stroke: C.F, 'stroke-width': 2 }));
  massH(s, x0, 600, 50, '', 84); blau(s, 320, 40, o.d, M);
  line(s, x0 + w / 2, 122, x0 + 22, 150, { stroke: C.L }); blau(s, x0, 172, o.m);
  if (o.unten) t21(s, 600, 172, o.unten, { 'text-anchor': 'end' });
  return s;
};
/** Teilkreis abgerollt: Umfang = z mal die Teilung. */
export const abgerollt = (o: { u: string; p: string; unten?: string }): Bild => () => {
  const s = blatt(250, 'Umfang des Teilkreises abgerollt'), x0 = 40, n = 10, w = 56, y = 130, m = w / PI;
  const pts: P[] = [[x0, y + 1.25 * m]];
  for (let i = 0; i < n; i++) { const c = x0 + (i + 0.5) * w, b = w / 4; pts.push([c - b - 1.25 * m * TAN, y + 1.25 * m], [c - b + m * TAN, y - m], [c + b - m * TAN, y - m], [c + b + 1.25 * m * TAN, y + 1.25 * m]); }
  pts.push([600, y + 1.25 * m], [600, y + 50], [x0, y + 50]);
  poly(s, pts, C.STAHL); strichP(s, x0 - 14, y, 616, y);
  massH(s, x0, 600, 60, '', y); blau(s, 320, 50, o.u, M);
  const a = x0 + w * 1.5;
  line(s, a, y, a + w, y, { stroke: '#e0a800', 'stroke-width': 6 });
  line(s, a, y, a, 212); line(s, a + w, y, a + w, 212); line(s, a, 206, a + w, 206, pfeile(s)); blau(s, a + w + 14, 212, o.p);
  if (o.unten) t21(s, 600, 236, o.unten, { 'text-anchor': 'end' });
  return s;
};
/** Zwei Zahnreihen gegeneinander. Verschiedener Modul: Zahn trifft auf Zahn. */
export const zahnreihen = (m1: number, m2: number, t1: string, t2: string): Bild => () => {
  const s = blatt(330, 'Zwei Zahnreihen im Eingriff'), k = 100 / PI / Math.max(m1, m2), a = m1 * k, b = m2 * k, P1 = PI * a, P2 = PI * b, x0 = 70, y = 160;
  const reihe = (m: number, p0: number, p: number, v: number, fill: string) => {
    const q: P[] = [[-100, y + v * 1.25 * m]], c: number[] = [];
    for (let x = p0 - p; x < 720; x += p) { c.push(x); const h = p / 4; q.push([x - h - 1.25 * m * TAN, y + v * 1.25 * m], [x - h + m * TAN, y - v * m], [x + h - m * TAN, y - v * m], [x + h + 1.25 * m * TAN, y + v * 1.25 * m]); }
    q.push([760, y + v * 1.25 * m], [760, y + v * 78], [-100, y + v * 78]);
    poly(s, zuschnitt(q, 30, 0, 610, 330), fill, { opacity: 0.8 });
    return c;
  };
  const c1 = reihe(a, x0, P1, 1, C.STAHL), c2 = reihe(b, x0 + P2 / 2, P2, -1, '#f3d98b');
  strichP(s, 30, y, 610, y);
  massH(s, x0, x0 + P1, 272, '', y); blau(s, x0 + P1 + 14, 280, t1);
  massH(s, x0 + P2 / 2, x0 + 1.5 * P2, 46, '', y); blau(s, x0 + 1.5 * P2 + 14, 52, t2);
  if (Math.abs(m1 - m2) > 1e-9) {
    let best: P = [0, 1e9];
    for (const u of c1) for (const w of c2) if (u > 140 && u < 560 && Math.abs(u - w) < best[1]) best = [(u + w) / 2, Math.abs(u - w)];
    s.append(el('circle', { cx: best[0], cy: y, r: 42, fill: 'none', stroke: C.F, 'stroke-width': 4 }));
    t21(s, 610, 316, 'Zahn trifft auf Zahn', { fill: C.F, 'font-weight': 600, 'text-anchor': 'end' });
  } else t21(s, 610, 316, 'Jeder Zahn hat seine Lücke', { 'text-anchor': 'end' });
  return s;
};

// ---------- Aussenrad und Hohlrad im Vergleich ----------
/** Zwei Zahnausschnitte: links Aussenrad, rechts Hohlrad. Die Radmitte liegt bei beiden unten. */
export const aussenInnen = (o: { nur?: 'innen'; hi?: Kreis } = {}): Bild => () => {
  const s = blatt(270, 'Zahn am Aussenrad und am Hohlrad'), m = 42, y = 128, p = PI * m;
  const teil = (xm: number, v: number, name: string, L: [string, string, string]) => {
    const xl = xm - 118, xr = xm + 62, q: P[] = [[xl, y + v * 1.25 * m]];
    q.push([xm - 28 - p / 4 - 1.25 * m * TAN, y + v * 1.25 * m], [xm - 28 - p / 4 + m * TAN, y - v * m], [xm - 28 + p / 4 - m * TAN, y - v * m], [xm - 28 + p / 4 + 1.25 * m * TAN, y + v * 1.25 * m], [xr, y + v * 1.25 * m], [xr, y + v * 84], [xl, y + v * 84]);
    poly(s, q, C.STAHL);
    const yk = y - v * m, yf = y + v * 1.25 * m;
    ([[yk, L[0], 'kopf'], [y, L[1], 'teil'], [yf, L[2], 'fuss']] as [number, string, Kreis][]).forEach(([yy, t, k]) => {
      if (k === 'teil') strichP(s, xl - 8, yy, xr + 34, yy); else line(s, xl - 8, yy, xr + 34, yy, { stroke: C.L });
      if (o.hi === k) line(s, xl - 8, yy, xr + 34, yy, { stroke: '#e0a800', 'stroke-width': 5, opacity: 0.8 });
      blau(s, xr + 40, yy + 7, t);
    });
    t21(s, xm - 28, 28, name, { ...M, 'font-weight': 700 });
    line(s, xm - 28, 222, xm - 28, 250, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
    t21(s, xm - 14, 250, 'zur Radmitte', { 'font-size': 19, fill: C.GRAU });
  };
  if (o.nur) teil(320, -1, 'Hohlrad', ['d_a', 'd', 'd_f']);
  else { teil(150, 1, 'Aussenrad', ['d_a', 'd', 'd_f']); teil(462, -1, 'Hohlrad', ['d_a', 'd', 'd_f']); }
  return s;
};

// ---------- Eingriff gerade / schräg ----------
/** Zahnkranz abgewickelt mit Eingriffszone. Wo Zähne die Zone kreuzen, tragen sie (magenta). */
export const eingriffsfeld = (art: Verz, namen = ''): Bild => () => {
  const s = blatt(290, 'Zahnkranz abgewickelt mit Eingriffszone'), xl = 60, xr = 440, yo = 34, yu = 234, za = 104, ze = 164, T = 62;
  s.append(el('rect', { x: xl, y: yo, width: xr - xl, height: yu - yo, fill: '#6f94c2', stroke: C.STAHLRAND, 'stroke-width': 1.8 }));
  const xm = (xl + xr) / 2, st = art === 'gerade' ? 0 : art === 'schraeg' ? 0.42 : 0.7;
  const f = (x: number) => (art === 'pfeil' || art === 'doppel' ? -Math.abs(x - xm) * st + 60 : (x - xm) * st);
  const xs = [xl, xm, xr], spaeter: [number, number, number, number][] = [];
  s.append(el('rect', { x: xl, y: za, width: xr - xl, height: ze - za, fill: '#fff3bf', opacity: 0.75 }));
  for (let i = -5; i <= 6; i++) {
    const y0 = 134 + i * T, o: P[] = xs.map((x) => [x, y0 + f(x) - 12]), u: P[] = xs.map((x): P => [x, y0 + f(x) + 12]).reverse();
    const z = zuschnitt([...o, ...u], xl, yo, xr, yu);
    if (z.length > 2) poly(s, z, '#d3e4f6', { 'stroke-width': 1 });
    // Zahnmitte innerhalb der Eingriffszone: dort trägt der Zahn
    for (const [a, b] of [[xl, xm], [xm, xr]]) {
      const drin = Array.from({ length: 96 }, (_, k) => a + ((b - a) * k) / 95).filter((x) => y0 + f(x) >= za && y0 + f(x) <= ze);
      if (drin.length > 2) spaeter.push([drin[0], y0 + f(drin[0]), drin[drin.length - 1], y0 + f(drin[drin.length - 1])]);
    }
  }
  for (const q of spaeter) line(s, ...q, { stroke: C.F, 'stroke-width': 6 });
  s.append(el('rect', { x: xl, y: za, width: xr - xl, height: ze - za, fill: 'none', stroke: '#e0a800', 'stroke-width': 2.5 }));
  t21(s, 456, 128, 'Eingriffszone'); t21(s, 456, 154, 'Zahn trägt', { fill: C.F, 'font-weight': 600 });
  t21(s, xl, 268, 'Achsrichtung →', { 'font-size': 19, fill: C.GRAU });
  if (namen) t21(s, 456, 56, namen, { 'font-weight': 700 });
  return s;
};

// ---------- Rechtwinkliges Dreieck ----------
/** Gleiches m_n, zwei Winkel: Zum grösseren β gehört die längere Seite m_t. neu = Winkel nach der Änderung (gelb). Winkel übertrieben. */
export const modulVergleich = (neu: 'gross' | 'klein'): Bild => () => {
  const s = blatt(330, 'm_t bei kleinem und grossem Schrägungswinkel'), x0 = 70, y0 = 280, L = 300;
  for (const [k, w] of [['klein', 16], ['gross', 38]] as ['klein' | 'gross', number][]) {
    const y = y0 - L * Math.tan(w * G), an = k === neu;
    if (an) line(s, x0, y0, x0 + L, y, { stroke: '#e0a800', 'stroke-width': 8, opacity: 0.8 });
    line(s, x0, y0, x0 + L, y, { stroke: C.L, 'stroke-width': 3 });
    blau(s, x0 + L + 14, y + 7, `m_t bei ${k === 'gross' ? 'grossem' : 'kleinem'} β${an ? ' (neu)' : ''}`);
  }
  line(s, x0, y0, x0 + L, y0, { stroke: C.L, 'stroke-width': 3 }); line(s, x0 + L, y0, x0 + L, y0 - L * Math.tan(38 * G), { 'stroke-dasharray': '6 5' });
  blau(s, x0 + L / 2, y0 + 30, 'm_n bleibt gleich', M);
  t21(s, 620, 26, 'Winkel übertrieben', { 'font-size': 19, fill: C.GRAU, 'text-anchor': 'end' });
  return s;
};
/** Rechtwinkliges Dreieck, Winkel links unten. an = waagrecht, geg = senkrecht, hyp = schräg. */
export const dreieck = (grad: number, o: { w: string; an: string; geg: string; hyp?: string; hi?: ('an' | 'geg' | 'hyp')[] }): Bild => () => {
  const s = blatt(270, 'Rechtwinkliges Dreieck zur Winkelrechnung'), w = Math.max(16, Math.min(44, grad)) * G, x0 = 110;
  const L = Math.min(330, 180 / Math.tan(w)), y0 = 222, H = L * Math.tan(w), xe = x0 + L;
  poly(s, [[x0, y0], [xe, y0], [xe, y0 - H]], '#f3f7fb', { stroke: C.L, 'stroke-width': 2.4 });
  const hi = (k: 'an' | 'geg' | 'hyp', a: P, b: P) => { if (o.hi?.includes(k)) line(s, a[0], a[1], b[0], b[1], { stroke: '#e0a800', 'stroke-width': 7, opacity: 0.8 }); };
  hi('an', [x0, y0], [xe, y0]); hi('geg', [xe, y0], [xe, y0 - H]); hi('hyp', [x0, y0], [xe, y0 - H]);
  s.append(el('path', { d: `M${xe - 18},${y0} L${xe - 18},${y0 - 18} L${xe},${y0 - 18}`, fill: 'none', stroke: C.INK }));
  const R = 78;
  s.append(el('path', { d: `M${x0 + R},${y0} A${R},${R} 0 0 0 ${(x0 + R * Math.cos(w)).toFixed(1)},${(y0 - R * Math.sin(w)).toFixed(1)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
  t21(s, x0 - 8, y0 - 12, o.w, { 'font-weight': 700, 'text-anchor': 'end' });
  blau(s, (x0 + xe) / 2, y0 + 32, o.an, M);
  blau(s, xe + 14, y0 - H / 2 + 7, o.geg);
  if (o.hyp) blau(s, x0 + L / 2 - 14, y0 - H / 2 - 18, o.hyp, { 'text-anchor': 'end' });
  return s;
};

// ---------- Kegelrad und Zahnstange ----------
/** Zahnkopf am Kegelrad: steht senkrecht auf dem Teilkegel, also schräg. Nur m · cos δ zählt für den Durchmesser. */
export const kopfSchraeg = (grad: number, o: { cos?: string; sin?: string; w?: string } = {}): Bild => () => {
  const s = blatt(324, 'Zahnkopf am Kegelrad, schräg zur Achse'), w = Math.max(18, Math.min(44, grad)) * G, S0: P = [40, 292], L = Math.min(420, 150 / Math.sin(w)), H = 112;
  const T: P = [S0[0] + L * Math.cos(w), S0[1] - L * Math.sin(w)], K: P = [T[0] - H * Math.sin(w), T[1] - H * Math.cos(w)];
  mittellinie(s, 20, S0[1], 620, S0[1]); t21(s, 620, S0[1] - 10, 'Radachse', { 'font-size': 19, fill: C.GRAU, 'text-anchor': 'end' });
  strichP(s, S0[0], S0[1], T[0], T[1]);
  t21(s, S0[0] + 0.52 * L * Math.cos(w) + 14, S0[1] - 0.52 * L * Math.sin(w) + 24, 'Teilkegel', { fill: C.L });
  const q = (r: number, a: number): string => `${(S0[0] + r * Math.cos(a)).toFixed(1)},${(S0[1] - r * Math.sin(a)).toFixed(1)}`;
  s.append(el('path', { d: `M${q(90, 0)} A90,90 0 0 0 ${q(90, w)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
  t21(s, S0[0] + 100, S0[1] - 12, 'δ', { 'font-weight': 700 });
  line(s, T[0], T[1], T[0], K[1], { stroke: '#e0a800', 'stroke-width': 6 });
  line(s, K[0], K[1], T[0], K[1], { stroke: o.sin ? '#e0a800' : C.GRAU, 'stroke-width': o.sin ? 6 : 1.4, 'stroke-dasharray': o.sin ? 'none' : '6 5' });
  line(s, T[0], T[1], K[0], K[1], { stroke: C.L, 'stroke-width': 4 });
  s.append(el('circle', { cx: T[0], cy: T[1], r: 5, fill: C.INK }), el('circle', { cx: K[0], cy: K[1], r: 5, fill: C.INK }));
  blau(s, (T[0] + K[0]) / 2 - 12, (T[1] + K[1]) / 2 + 2, 'm', { 'text-anchor': 'end' });
  blau(s, T[0] + 14, (T[1] + K[1]) / 2 + 7, o.cos ?? 'm · cos δ');
  if (o.sin) blau(s, (T[0] + K[0]) / 2, K[1] - 12, o.sin, M);
  return s;
};
/** Zahnstangenprofil mit Eingriffswinkel 20° an der Flanke. */
export const eingriffswinkel = (): Bild => dazu(() => Z.zahn({ ha: '', hf: '', h: '', c: '', p: 'p' }), (s) => {
  const x = 235 + (PI * 80) / 4, y = 152, r = 74;
  line(s, x, 60, x, 250, { stroke: C.F, 'stroke-width': 2, 'stroke-dasharray': '8 5' });
  line(s, x - 92 * TAN, y - 92, x + 98 * TAN, y + 98, { stroke: C.F, 'stroke-width': 4 });
  s.append(el('path', { d: `M${x},${y - r} A${r},${r} 0 0 0 ${(x - r * Math.sin(20 * G)).toFixed(1)},${(y - r * Math.cos(20 * G)).toFixed(1)}`, fill: 'none', stroke: C.F, 'stroke-width': 2.5 }));
  t21(s, x + 8, 100, '20°', { fill: C.F, 'font-weight': 700 });
});

// ---------- Tabelle ----------
/** Zweispaltige Liste, Zeile hi gelb. */
export const liste = (titel: string, reihen: [string, string][], hi: number | number[] = -1, b1 = 250): Bild => () => {
  const h = 38, s = blatt(56 + reihen.length * h, titel), H = [hi].flat();
  t21(s, 20, 30, titel, { 'font-weight': 700 });
  reihen.forEach(([a, b], i) => {
    const y = 44 + i * h, fill = H.includes(i) ? '#ffe98a' : i % 2 ? '#fff' : '#f3f7fb';
    s.append(el('rect', { x: 20, y, width: b1, height: h, fill, stroke: C.STAHLRAND, 'stroke-width': 0.8 }), el('rect', { x: 20 + b1, y, width: 600 - b1, height: h, fill, stroke: C.STAHLRAND, 'stroke-width': 0.8 }));
    t21(s, 32, y + 26, a, { 'font-size': 20, 'font-weight': 600 }); t21(s, 32 + b1, y + 26, b, { 'font-size': 20 });
  });
  return s;
};
/** Zahlenstrahl der genormten Module mit dem verlangten Mindestwert. */
export const modulStrahl = (o: { min: number; m: number; sp: number; von: number; bis: number; wahl?: boolean }): Bild => () => {
  const s = blatt(220, 'Zahlenstrahl mit genormten Modulen'), n = 3, X0 = 90, w = 150, v0 = o.m - 2 * o.sp, x = (v: number) => X0 + ((v - v0) / o.sp) * w;
  line(s, 40, 110, 600, 110, { 'stroke-width': 2 });
  for (let i = 0; i <= n; i++) {
    const v = v0 + i * o.sp;
    if (v < o.von - 1e-9 || v > o.bis + 1e-9) continue; // ausserhalb gilt ein anderer Sprung
    const g = i === 2 && o.wahl;
    if (g) s.append(el('rect', { x: x(v) - 40, y: 124, width: 80, height: 36, rx: 6, fill: GELB }));
    line(s, x(v), 96, x(v), 122, { 'stroke-width': 2.4 }); blau(s, x(v), 149, fmt(v, 2), M);
  }
  kraft(s, x(o.min), 58, x(o.min), 104); t21(s, x(o.min), 44, `mindestens ${fmt(o.min, 2)}`, { ...M, fill: C.F, 'font-weight': 600 });
  t21(s, 320, 200, `genormte Werte in mm, Sprung ${fmt(o.sp)}`, { ...M, 'font-size': 19, fill: C.GRAU });
  return s;
};

// ---------- Zusätze zu bestehenden Bildern ----------
/** Grundlinie einer Flankenkurve (Kreis oder Gerade) gelb. Gleiche Geometrie wie mw/bilder kurve(). */
export const grundlinie = (b: Bild, art: Kurve): Bild => dazu(b, (s) => {
  const o = { fill: 'none', stroke: '#e0a800', 'stroke-width': 7, opacity: 0.7 };
  if (art === 'evolvente') s.append(el('circle', { cx: 235, cy: 196, r: 84, ...o }));
  else if (art === 'ortho') line(s, 320 - PI * 46 - 40, 190, 320 + PI * 46 + 40, 190, { stroke: '#e0a800', 'stroke-width': 7, opacity: 0.7 });
  else {
    const R = art === 'epi' ? 170 : 200, r = art === 'epi' ? 42 : 46, cy = art === 'epi' ? 292 : 246, w = (PI * r) / R + 14 * G;
    const q = (a: number) => `${(320 + R * Math.sin(a)).toFixed(1)},${(cy - R * Math.cos(a)).toFixed(1)}`;
    s.append(el('path', { d: `M${q(-w)} A${R},${R} 0 0 1 ${q(w)}`, ...o }));
  }
});
/** Achsen eines Getriebes in der Übersicht orange nachziehen (Feld i). Punkt = Achse zeigt aus dem Blatt. */
export const achsen = (b: Bild, i: number, art: Art): Bild => dazu(b, (s) => {
  const X = (x: number) => i * 158 + 2 + 0.98 * x, Y = (y: number) => 4 + 0.98 * y;
  const L = (x1: number, y1: number, x2: number, y2: number) => line(s, X(x1), Y(y1), X(x2), Y(y2), { stroke: C.V, 'stroke-width': 5 });
  const K = (x: number, y: number) => s.append(el('circle', { cx: X(x), cy: Y(y), r: 8, fill: C.V, stroke: '#fff', 'stroke-width': 2 }));
  if (art === 'stirn') { L(8, 55, 152, 55); L(8, 135, 152, 135); }
  if (art === 'kegel') { L(50, 8, 50, 140); L(50, 140, 156, 140); K(50, 140); }
  if (art === 'schraube') { K(80, 72); L(8, 150, 152, 150); }
  if (art === 'schnecke') { K(80, 74); L(8, 158, 152, 158); }
  s.append(el('circle', { cx: i * 158 + 80, cy: 240, r: 17, fill: 'none', stroke: '#e0a800', 'stroke-width': 4 }));
});
/** Zahnlinie eines Kegelrads verlängern (Feld i von 3): Trifft sie die Kegelspitze? */
export const zahnlinie = (b: Bild, i: number, art: 'gerade' | 'schraeg' | 'bogen'): Bild => dazu(b, (s) => {
  const cx = 110 + i * 210, cy = 122, ra = 94, ri = 50, o = { fill: 'none', stroke: C.F, 'stroke-width': 4 }, a0 = -PI / 2;
  if (art === 'gerade') line(s, cx, cy - ra, cx, cy, { stroke: C.F, 'stroke-width': 4 });
  if (art === 'schraeg') {
    const c = a0 + Math.asin(26 / ri), n = c - PI / 2, fx = cx + 26 * Math.cos(n), fy = cy + 26 * Math.sin(n), L = Math.sqrt(ra * ra - 26 * 26);
    line(s, fx + L * Math.cos(c), fy + L * Math.sin(c), fx - 18 * Math.cos(c), fy - 18 * Math.sin(c), { stroke: C.F, 'stroke-width': 4 });
  }
  if (art === 'bogen') s.append(el('polyline', { points: Array.from({ length: 13 }, (_, j) => { const q = j / 12, r = ri + q * (ra - ri), a = a0 + 0.1 * q + 0.34 * q * q; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' '), ...o }));
  s.append(el('circle', { cx, cy, r: 5, fill: C.F }));
});
/** Kraft auf den Zahn und Biegestelle am Zahnfuss (Bild zahnHart). */
export const zahnBiegung = (b: Bild): Bild => dazu(b, (s) => {
  kraft(s, 150, 92, 254, 92); t21(s, 140, 99, 'F', { fill: C.F, 'font-weight': 700, 'text-anchor': 'end' });
  line(s, 214, 240, 386, 240, { stroke: C.F, 'stroke-width': 4, 'stroke-dasharray': '10 6' });
  t21(s, 200, 226, 'Biegung', { fill: C.F, 'font-weight': 600, 'text-anchor': 'end' });
});
/** Bewegungspfeil längs der Welle unter dem Rad (Bild verzahnung). */
export const achsenKraft = (b: Bild, t: string): Bild => dazu(b, (s) => {
  line(s, 60, 262, 200, 262, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') }); t21(s, 60, 246, t, { fill: C.V, 'font-weight': 600 });
});
/** Nummernkreis im Zahnschnitt gelb umranden. */
export const zahnTeil = (b: Bild, n: 1 | 2): Bild => dazu(b, (s) => { s.append(el('circle', { cx: 560, cy: n === 1 ? 70 : 200, r: 21, fill: 'none', stroke: '#e0a800', 'stroke-width': 6 })); });
