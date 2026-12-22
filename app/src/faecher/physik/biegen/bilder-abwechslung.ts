// Bilder zu «Abwechslung Runde 2», Kapitel Biegen (b27, b30). Echte Blechkontur mit Innenradius und Blechdicke, Seitenansicht.
// Referenz: Tabellenbuch Metall S. 386 (Zuschnitt, Lage der Aussenmasse) und S. 387. Im Bildkatalog gibt es keine Biegeteile.
import { C, LB, blatt, el, gross, line, massH, massV, ref, strichpunkt, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type P = [number, number];
/** gerades Stück (Länge in mm) oder Bogen (Winkel in Grad, + = nach links, Innenradius r) */
type Teil = { l: number } | { w: number; r: number };
const rad = (d: number) => (d * Math.PI) / 180;

/** Kontur (beide Seiten) und Mittellinie eines gebogenen Blechs in mm, y nach oben, Start (0|s/2) nach rechts. */
function kontur(teile: Teil[], s: number) {
  let x = 0, y = s / 2, a = 0;
  const L: P[] = [], R: P[] = [], M: P[] = [];
  const setze = () => {
    const n: P = [-Math.sin(rad(a)), Math.cos(rad(a))];
    M.push([x, y]); L.push([x + (n[0] * s) / 2, y + (n[1] * s) / 2]); R.push([x - (n[0] * s) / 2, y - (n[1] * s) / 2]);
  };
  setze();
  for (const t of teile) {
    if ('l' in t) { x += t.l * Math.cos(rad(a)); y += t.l * Math.sin(rad(a)); setze(); continue; }
    const v = Math.sign(t.w), rm = t.r + s / 2, cx = x - v * rm * Math.sin(rad(a)), cy = y + v * rm * Math.cos(rad(a)), n = 24, a0 = a;
    for (let i = 1; i <= n; i++) { a = a0 + (t.w * i) / n; x = cx + v * rm * Math.sin(rad(a)); y = cy - v * rm * Math.cos(rad(a)); setze(); }
  }
  return { aussen: [...L, ...R.reverse()], mitte: M };
}

const pfad = (p: P[], zu: boolean) => `M${p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' L')}${zu ? ' Z' : ''}`;

/** Hutprofil mit Aussenmassen f (Flansch), h (Höhe), t (Deckel) und der ganzen Breite b (Lösung b27). */
export function hut(o: { f: number; h: number; t: number; r: number; s: number; b: string }): S {
  const e = o.r + o.s, B = 2 * o.f + o.t - 2 * o.s;
  const k = Math.min(430 / B, 150 / o.h), W = B * k, H = o.h * k, x0 = 330 - W / 2, y0 = 96 + H;
  const s = blatt(Math.round(y0 + 112), 'Hutprofil von der Seite');
  const { aussen } = kontur([{ l: o.f - e }, { w: 90, r: o.r }, { l: o.h - 2 * e }, { w: -90, r: o.r }, { l: o.t - 2 * e }, { w: -90, r: o.r }, { l: o.h - 2 * e }, { w: 90, r: o.r }, { l: o.f - e }], o.s);
  const T = (p: P): P => [x0 + p[0] * k, y0 - p[1] * k], X = (x: number) => x0 + x * k;
  s.append(el('path', { d: pfad(aussen.map(T), true), fill: C.STAHL, stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));
  massH(s, X(0), X(o.f), y0 + 40, `${o.f}`, y0);
  massH(s, X(B - o.f), X(B), y0 + 40, `${o.f}`, y0);
  massH(s, X(0), X(B), y0 + 84, o.b, y0);
  massH(s, X(o.f - o.s), X(o.f - o.s + o.t), y0 - H - 34, `${o.t}`, y0 - H);
  massV(s, y0 - H, y0, X(0) - 34, `${o.h}`, X(o.f - o.s + e));
  // Innenradius: Masspfeil von aussen an den oberen linken Bogen, von der Innenseite her
  const c: P = [X(o.f - o.s + e), y0 - H + e * k], q: P = [c[0] - o.r * k * Math.SQRT1_2, c[1] - o.r * k * Math.SQRT1_2], w: P = [c[0] + 34, c[1] + 34];
  line(s, w[0], w[1], q[0], q[1], { 'marker-end': ref(s, 'D') });
  line(s, w[0], w[1], w[0] + 22, w[1]);
  txt(s, w[0] + 26, w[1] + 7, `R${o.r}`, { fill: C.L });
  return gross(s, 20);
}

/** Versatzbügel: zwei gleiche Bogen, Enden parallel. Neutrale Faser violett als Strichpunktlinie (Lösung b30). */
export function versatz(o: { l1: number; l2: number; l3: number; al: number; r: number; s: number; tb: string }): S {
  const { aussen, mitte } = kontur([{ l: o.l1 }, { w: o.al, r: o.r }, { l: o.l2 }, { w: -o.al, r: o.r }, { l: o.l3 }], o.s);
  const xs = aussen.map((p) => p[0]), ys = aussen.map((p) => p[1]), W = Math.max(...xs), H = Math.max(...ys);
  const k = Math.min(500 / W, 210 / H), x0 = 320 - (W * k) / 2, y0 = 74 + H * k, s = blatt(Math.round(y0 + 70), 'Versatzbügel von der Seite');
  const T = (p: P): P => [x0 + p[0] * k, y0 - p[1] * k];
  s.append(el('path', { d: pfad(aussen.map(T), true), fill: C.STAHL, stroke: C.INK, 'stroke-width': LB.breit, 'stroke-linejoin': 'round' }));
  const len = mitte.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - mitte[i][0], p[1] - mitte[i][1]), 0) * k;
  s.append(el('path', { d: pfad(mitte.map(T), false), fill: 'none', stroke: C.R, 'stroke-width': 1.6, 'stroke-dasharray': strichpunkt(len) }));
  // Grenzen zwischen geraden Stücken und Bogen: schmale Linien quer durch das Blech
  const n = mitte.length, idx = [1, 25, 26, 50];
  const g = idx.map((i) => T(mitte[i]));
  idx.forEach((i, j) => {
    const w = j === 1 || j === 2 ? o.al : 0, d = (o.s * k) / 2 + 7, u: P = [-Math.sin(rad(w)) * d, -Math.cos(rad(w)) * d];
    line(s, g[j][0] - u[0], g[j][1] - u[1], g[j][0] + u[0], g[j][1] + u[1], { stroke: C.R });
  });
  const a = T(mitte[0]), b = T(mitte[n - 1]), m = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], ab = (o.s * k) / 2;
  const o1 = m(a, g[0]), o2 = m(g[1], g[2]), o3 = m(g[3], b), t = { fill: C.L };
  txt(s, o1[0], o1[1] - ab - 12, `l_1 = ${o.l1}`, { ...t, 'text-anchor': 'middle' });
  txt(s, o2[0] - Math.sin(rad(o.al)) * (ab + 12), o2[1] - Math.cos(rad(o.al)) * (ab + 12), `l_2 = ${o.l2}`, { ...t, 'text-anchor': 'end' });
  txt(s, o3[0], o3[1] - ab - 12, `l_3 = ${o.l3}`, { ...t, 'text-anchor': 'middle' });
  const b1 = T(mitte[13]), b2 = T(mitte[38]);
  txt(s, b1[0] + 14, b1[1] + ab + 28, o.tb, { fill: C.R, 'text-anchor': 'start' });
  txt(s, b2[0] - 8, b2[1] - ab - 16, o.tb, { fill: C.R, 'text-anchor': 'end' });
  return gross(s, 20);
}
