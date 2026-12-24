// Bilder zu «abwechslung.ts» (P64, 22.12.2026). Eigene Zeichnungen.
// Referenzen: K0655, K0663 (Kaltleiter, log. Achse), K0653 (Rundspule im Schnitt), K0646 (Laden und Entladen).
import { C, blatt, el, line, massH, mittellinie, ref, txt } from '../../../core/draw/svg';

const F = 19;
const mitte = { 'text-anchor': 'middle' };
const ende = { 'text-anchor': 'end' };
const fett = { 'font-weight': 600 };
const T = (s: SVGSVGElement, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': F, ...o });

// ---------- Kennlinien mit logarithmischer Widerstandsachse ----------
/** Stützpunkte [t in °C, R in Ω]. Die abgefragten Punkte liegen auf Gitterlinien. */
export const KENN = {
  ptc: [[0, 45], [20, 50], [40, 75], [60, 200], [70, 500], [80, 2000], [90, 10000]],
  ntc: [[-20, 10000], [20, 1000], [50, 200], [80, 50], [130, 10]],
} as const;
export type Kenn = keyof typeof KENN;

/** Glatte, monotone Kurve durch die Stützpunkte, gerechnet mit log R. */
export function kennR(art: Kenn, t: number): number {
  const x = KENN[art].map((p) => p[0]), y = KENN[art].map((p) => Math.log10(p[1])), n = x.length;
  const d = x.slice(1).map((v, i) => (y[i + 1] - y[i]) / (v - x[i]));
  const m = x.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  const i = Math.max(0, Math.min(n - 2, x.findIndex((v) => v > t) - 1 < 0 ? n - 2 : x.findIndex((v) => v > t) - 1));
  const h = x[i + 1] - x[i], u = (t - x[i]) / h;
  return 10 ** ((2 * u ** 3 - 3 * u ** 2 + 1) * y[i] + (u ** 3 - 2 * u ** 2 + u) * h * m[i] + (-2 * u ** 3 + 3 * u ** 2) * y[i + 1] + (u ** 3 - u ** 2) * h * m[i + 1]);
}

/** Kennlinie R über der Temperatur, R-Achse logarithmisch 10 Ω bis 10 000 Ω. ablesen: Temperaturen mit Hilfslinien. */
export function logKennlinie(art: Kenn, o: { ablesen?: number[] } = {}) {
  const s = blatt(430, 'Kennlinie: Widerstand über Temperatur, Widerstandsachse logarithmisch');
  const [ta, tb] = art === 'ptc' ? [0, 100] : [-20, 140];
  const X0 = 110, W = 460, Y0 = 370, H = 315;
  const X = (t: number) => X0 + ((t - ta) / (tb - ta)) * W, Y = (r: number) => Y0 - ((Math.log10(r) - 1) / 3) * H;
  for (let t = ta; t <= tb; t += 10) line(s, X(t), Y0, X(t), Y(10000), { stroke: t % 20 ? '#dde1e6' : '#b9c0c9' });
  for (const z of [10, 100, 1000]) for (let k = 1; k <= 9; k++) line(s, X0, Y(k * z), X(tb), Y(k * z), { stroke: [1, 2, 5].includes(k) ? '#b9c0c9' : '#e6e9ed' });
  line(s, X0, Y(10000), X(tb), Y(10000), { stroke: '#b9c0c9' });
  for (let t = ta; t <= tb; t += 20) T(s, X(t), Y0 + 25, String(t).replace('-', '−'), mitte);
  for (const r of [10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000]) T(s, X0 - 8, Y(r) + 6, r === 10000 ? "10'000" : String(r), ende);
  const p = KENN[art], t1 = p[0][0], t2 = p[p.length - 1][0];
  let d = '';
  for (let i = 0; i <= 120; i++) { const t = t1 + ((t2 - t1) * i) / 120; d += `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(kennR(art, t)).toFixed(1)}`; }
  s.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 3.4 }));
  for (const t of o.ablesen ?? []) {
    const r = kennR(art, t);
    line(s, X(t), Y0, X(t), Y(r), { stroke: C.L, 'stroke-width': 2.4, 'stroke-dasharray': '7 4' });
    line(s, X0, Y(r), X(t), Y(r), { stroke: C.R, 'stroke-width': 2.4, 'stroke-dasharray': '7 4' });
    s.append(el('circle', { cx: X(t), cy: Y(r), r: 5.5, fill: C.R }));
  }
  line(s, X0, Y0, X(tb) + 14, Y0, { 'stroke-width': 2 });
  line(s, X0, Y0, X0, Y(10000) - 12, { 'stroke-width': 2 });
  T(s, X0 - 8, 28, 'R in Ω', { ...ende, ...fett, fill: C.R });
  T(s, X(tb), Y0 + 52, 'Temperatur t in °C', { ...ende, ...fett, fill: C.L });
  return s;
}

// ---------- Rundspule im Schnitt ----------
/** Spulenkörper mit Wicklung im Längsschnitt, rechts der Draht vergrössert. */
export function rundspule(o: { b: string; d: string; h: string; d2: string; lack: string; dm?: string }) {
  const s = blatt(380, 'Rundspule im Längsschnitt, Draht vergrössert');
  const xa = 96, xb = 376, ym = 210, ri = 26, ra = 48, rw = 108, rf = 118, fl = 14;
  // Spulenkörper: oben und unten geschnitten, ein Teil
  for (const k of [-1, 1]) {
    const y = (r: number) => ym + k * r;
    const d = `M${xa - fl},${y(ri)}L${xb + fl},${y(ri)}L${xb + fl},${y(rf)}L${xb},${y(rf)}L${xb},${y(ra)}L${xa},${y(ra)}L${xa},${y(rf)}L${xa - fl},${y(rf)}Z`;
    s.append(el('path', { d, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 }));
    // Wicklung: nur die ersten und letzten Windungen, dazwischen schmale Linien
    line(s, xa, y(rw), xb, y(rw));
    for (let z = 0; z < 5; z++) for (let i = 0; i < 4; i++) for (const x of [xa + 6 + 12 * i, xb - 6 - 12 * i]) {
      s.append(el('circle', { cx: x, cy: y(ra + 6 + 12 * z), r: 5.4, fill: '#e0915a', stroke: '#9a5426', 'stroke-width': 1.2 }));
    }
  }
  for (const x of [xa - fl, xb + fl]) line(s, x, ym - ri, x, ym + ri, { 'stroke-width': 2 });
  mittellinie(s, xa - 34, ym, xb + 34, ym);
  massH(s, xa, xb, 62, o.b, ym - rf);
  const pf = { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') };
  // Körperdurchmesser und Wickelhöhe im freien Feld in der Mitte
  line(s, 190, ym - ra, 190, ym + ra, pf);
  s.append(el('rect', { x: 200, y: ym - 21, width: 100, height: 19, fill: C.BLATT }));
  txt(s, 200, ym - 6, o.d, { fill: C.L });
  line(s, 190, ym + ra, 190, ym + rw, pf);
  txt(s, 200, ym + ra + 36, o.h, { fill: C.L });
  if (o.dm) {
    const r = (ra + rw) / 2;
    for (const k of [-1, 1]) mittellinie(s, k > 0 ? xb - 66 : xa + 60, ym + k * r, xb - 54, ym + k * r);
    line(s, 316, ym - r, 316, ym + r, { ...pf, stroke: C.R });
    s.append(el('rect', { x: 196, y: ym - ra - 24, width: 116, height: 19, fill: C.BLATT }));
    txt(s, 310, ym - ra - 9, o.dm, { ...ende, fill: C.R, ...fett });
  }
  // Draht vergrössert
  const cx = 526, cy = 190, r2 = 52, r1 = 44;
  s.append(el('circle', { cx, cy, r: r2, fill: '#8a5a1f', stroke: C.INK, 'stroke-width': 2 }), el('circle', { cx, cy, r: r1, fill: '#e0915a', stroke: C.INK, 'stroke-width': 1.4 }));
  txt(s, cx, cy + 5, 'Kupfer', { ...mitte, ...fett });
  txt(s, cx, 98, 'Draht vergrössert', mitte);
  massH(s, cx - r2, cx + r2, cy + r2 + 34, o.d2, cy + 6);
  txt(s, cx, cy + r2 + 66, `Lackschicht ${o.lack}`, mitte);
  txt(s, (xa + xb) / 2, 362, 'Spulenkörper mit Wicklung (Schnitt)', mitte);
  s.querySelectorAll('text').forEach((t) => t.setAttribute('font-size', '17'));
  return s;
}

// ---------- Zulässiger Spannungsbereich ----------
/** Zahlenstrahl der Spannung mit drei Zonen: zu wenig, zulässig, zu viel. */
export function spannungsBereich(u1: string, u2: string) {
  const s = blatt(190, 'Zulässiger Spannungsbereich der Relaisspule');
  const X = [40, 200, 430, 590], Y = 84;
  ([['#e4e7ec', 'zieht nicht an', C.GRAU], ['#d8eedd', 'zulässig', C.M], ['#f9d9d3', 'zu heiss', '#b3261e']] as const).forEach(([f, t, c], i) => {
    s.append(el('rect', { x: X[i], y: Y - 44, width: X[i + 1] - X[i], height: 44, fill: f, stroke: C.INK, 'stroke-width': 1 }));
    T(s, (X[i] + X[i + 1]) / 2, Y - 16, t, { ...mitte, ...fett, fill: c });
  });
  line(s, 40, Y, 606, Y, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  T(s, 40, Y + 28, '0 V', mitte);
  ([[X[1], u1, 'U_min'], [X[2], u2, 'U_max']] as const).forEach(([x, u, n]) => {
    line(s, x, Y - 44, x, Y + 10, { 'stroke-width': 2.4 });
    T(s, x, Y + 32, n, { ...mitte, ...fett, fill: C.L });
    T(s, x, Y + 58, u, { ...mitte, fill: C.L });
  });
  T(s, 600, Y + 28, 'U', { ...mitte, ...fett, fill: C.L });
  return s;
}

// ---------- Laden und Entladen ----------
/** Strom eines Akkus über der Zeit: zuerst laden (positiv), dann entladen (negativ). */
export function ladeDiagramm(ein: number, aus: number, tl: number, te: number) {
  const s = blatt(310, 'Strom des Akkus über der Zeit');
  const X0 = 80, X = (t: number) => X0 + t * 48, Y0 = 150, Y = (i: number) => Y0 - i * 35;
  for (let i = -3; i <= 3; i++) { line(s, X0, Y(i), X(10), Y(i), { stroke: '#d5dae0' }); T(s, X0 - 10, Y(i) + 6, String(i).replace('-', '−'), ende); }
  for (let t = 1; t <= 10; t++) line(s, X(t), Y(-3), X(t), Y(3), { stroke: '#e6e9ed' });
  for (let t = 2; t <= 10; t += 2) T(s, X(t), Y(-3) + 24, String(t), mitte);
  s.append(el('path', { d: `M${X(0)},${Y(ein)}H${X(tl)}V${Y(-aus)}H${X(tl + te)}V${Y0}`, fill: 'none', stroke: C.M, 'stroke-width': 3.6 }));
  T(s, X(tl / 2), Y(ein) + 25, 'laden', { ...mitte, ...fett, fill: C.M });
  T(s, X(tl + te / 2), Y(-aus) + 25, 'entladen', { ...mitte, ...fett, fill: C.M });
  line(s, X0, Y0, X(10) + 24, Y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, X0, Y(-3), X0, 26, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  T(s, X0 + 12, 34, 'I in A', { ...fett, fill: C.M });
  T(s, X(10) + 24, Y0 - 12, 't in h', { ...ende, ...fett });
  return s;
}
