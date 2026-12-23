// Lösungsbilder zu «Abwechslung Runde 2», Längen und Teilung (lg30–lg34). Massstäblich aus den Werten, eigene Motive.
// Biegeteil mit Aussenmassen und Radius: Darstellung wie Tabellenbuch Metall S. 387.
import { C, blatt, line, mittellinie } from '../../../core/draw/svg';
import { HELL, bogen, dicke, hinweis, kr, mass, pol, poly, re, schraff, text, zug, type P } from './bilder';

/** Drei gleiche Rohre im Dreieck, Stahlband straff aussen herum (lg30). */
export function rohrbund(tD: string) {
  const s = blatt(400, 'Drei Rohre mit Stahlband'), r = 88, h = r * Math.sqrt(3);
  const A: P = [232, 290], B: P = [232 + 2 * r, 290], T: P = [232 + r, 290 - h], rb = r + 5;
  for (const c of [A, B, T]) {
    kr(s, c, r, HELL); kr(s, c, r - 12, '#fff');
    mittellinie(s, c[0] - 16, c[1], c[0] + 16, c[1]); mittellinie(s, c[0], c[1] - 16, c[0], c[1] + 16);
  }
  const band = [...bogen(B, rb, -90, 30), ...bogen(T, rb, 30, 150), ...bogen(A, rb, 150, 270)];
  zug(s, [...band, band[0]], { stroke: C.R, 'stroke-width': 4 });
  // Übergang Bogen/Gerade: Berührungsradien
  for (const [c, w] of [[A, 150], [A, 270], [B, -90], [B, 30], [T, 30], [T, 150]] as [P, number][]) { const q = pol(c, rb, w); line(s, c[0], c[1], q[0], q[1], { stroke: C.GRAU, 'stroke-dasharray': '5 4' }); }
  zug(s, [A, B, T, A], { stroke: C.L, 'stroke-width': 1.5 });
  text(s, A[0] + 46, A[1] - 9, tD, { fill: C.L });
  hinweis(s, pol(T, rb, 60), [470, 60], 'Bogen 120°', { fill: C.R });
  hinweis(s, [B[0] + rb * Math.cos(Math.PI / 6) - r * 0.6, B[1] - rb / 2 - r * 0.6 * Math.sqrt(3)], [508, 150], 'gerade = D', { fill: C.R });
  return s;
}

/** U-Halter aus Blech im Schnitt: Aussenmasse l_1 (links), l_2 (Boden), l_3 (rechts), Innenradius r, Dicke s (lg32). */
export function uHalter(o: { l1: number; l2: number; l3: number; r: number; s: number }) {
  const s = blatt(370, 'U-Halter aus Blech'), k = Math.min(330 / o.l2, 200 / Math.max(o.l1, o.l3)), x0 = 150, yu = 290;
  const X = (v: number) => x0 + v * k, Y = (v: number) => yu - v * k, ra = o.r + o.s;
  const cl: P = [X(ra), Y(ra)], cr: P = [X(o.l2 - ra), Y(ra)];
  poly(s, [[X(0), Y(o.l1)], ...bogen(cl, ra * k, 180, 270), ...bogen(cr, ra * k, 270, 360), [X(o.l2), Y(o.l3)], [X(o.l2 - o.s), Y(o.l3)], ...bogen(cr, o.r * k, 360, 270), ...bogen(cl, o.r * k, 270, 180), [X(o.s), Y(o.l1)]], schraff(s, 45));
  mass(s, [X(0), yu], [X(o.l2), yu], 46, `l_2 = ${o.l2}`);
  mass(s, [X(0), yu], [X(0), Y(o.l1)], -46, `l_1 = ${o.l1}`);
  mass(s, [X(o.l2), yu], [X(o.l2), Y(o.l3)], 56, `l_3 = ${o.l3}`);
  const i = pol(cl, o.r * k, 225);
  hinweis(s, i, [cl[0] + 56, cl[1] - 50], `R${String(o.r).replace('.', ',')}`, { fill: C.L });
  dicke(s, [X(o.l2 - o.s), Y(o.l3 * 0.72)], [X(o.l2), Y(o.l3 * 0.72)], `s = ${String(o.s).replace('.', ',')}`, 74);
  return s;
}

/** Eine Stange mit den Stücken eines Schnittplans (lg33). */
export function schnittplan(o: { stange: number; teile: number[]; n: number }) {
  const s = blatt(206, 'Schnittplan für eine Stange'), k = 560 / o.stange, y = 84;
  let v = 0;
  const farbe = new Map([...new Set(o.teile)].map((l, i) => [l, [HELL, '#b9d1ee', '#e7defa'][i]]));
  for (const l of o.teile) {
    const a = 40 + v * k, b = 40 + (v + l) * k;
    re(s, a, b, y, y + 44, farbe.get(l)!);
    text(s, (a + b) / 2, y + 30, String(l), { fill: C.L });
    v += l;
  }
  re(s, 40 + v * k, 600, y, y + 44, '#dfe2e6');
  mass(s, [40, y], [600, y], -34, `Stange ${o.stange}`);
  hinweis(s, [(40 + v * k + 600) / 2, y + 34], [560, 172], 'Rest', { fill: C.GRAU }, 'end');
  text(s, 40, 178, `${o.n} Stangen, alle gleich`, { 'text-anchor': 'start' });
  return s;
}

/** Kabeltrommel im Schnitt, zwei Lagen (lg34). */
export function trommel(o: { d: number; b: number; k: number }) {
  const m = Math.min(330 / o.b, 250 / (o.d + 7 * o.k)), xm = 330, ym = 205, X = (v: number) => xm + v * m, s = blatt(410, 'Kabeltrommel mit zwei Lagen');
  const R = (o.d / 2) * m, kk = o.k * m, F = R + 3 * kk, w = Math.floor(o.b / o.k), sch = schraff(s, 45);
  re(s, X(-o.b / 2) - 12, X(-o.b / 2), ym - F, ym + F, sch); re(s, X(o.b / 2), X(o.b / 2) + 12, ym - F, ym + F, sch);
  re(s, X(-o.b / 2), X(o.b / 2), ym - R, ym + R, sch);
  for (let lage = 0; lage < 2; lage++) for (let i = 0; i < w; i++) for (const q of [-1, 1]) kr(s, [X(-o.b / 2 + (i + 0.5) * o.k), ym + q * (R + (lage + 0.5) * kk)], kk / 2, lage ? '#e7defa' : '#fff', { 'stroke-width': 1.2 });
  mittellinie(s, X(-o.b / 2) - 26, ym, X(o.b / 2) + 26, ym);
  const xl = X(-o.b / 2);
  mass(s, [xl + o.b * m * 0.3, ym + R], [xl + o.b * m * 0.3, ym - R], 0, `⌀${o.d}`);
  const rechts = X(o.b / 2) - kk / 2, r1 = R + kk / 2, r2 = R + 1.5 * kk;
  mass(s, [rechts, ym + r1], [rechts, ym - r1], 60, 'd_m1');
  mass(s, [rechts, ym + r2], [rechts, ym - r2], 100, 'd_m2');
  mass(s, [xl, ym + F], [X(o.b / 2), ym + F], 36, `b = ${o.b}`);
  return s;
}
