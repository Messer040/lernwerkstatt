// Lösungsbilder zu «Abwechslung Runde 2», Kapitel Wellen (w39–w43). Eigene Motive.
// Referenz: Tabellenbuch, Sicherungsringe für Wellen (Nut d_2, m, n) und docs/ZEICHENNORM.md (Volllinie an jedem Absatz).
import { C, blatt, el, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const RAND = C.STAHLRAND;
const M = { 'text-anchor': 'middle' } as const;
/** Drehteil in der Ansicht: Umriss und breite Volllinie an jedem Absatz über den ganzen grösseren Durchmesser. teile = [Länge, Radius]. */
function drehteil(s: S, x0: number, cy: number, teile: [number, number][]): number[] {
  const xs = [x0], oben: string[] = [], unten: string[] = [];
  teile.forEach(([len, r], i) => { const a = xs[i], b = a + len; xs.push(b); oben.push(`${a},${cy - r} ${b},${cy - r}`); unten.unshift(`${b},${cy + r} ${a},${cy + r}`); });
  s.append(el('polygon', { points: [...oben, ...unten].join(' '), fill: C.STAHL, stroke: RAND, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  for (let i = 1; i < teile.length; i++) { const r = Math.max(teile[i - 1][1], teile[i][1]); line(s, xs[i], cy - r, xs[i], cy + r, { stroke: RAND, 'stroke-width': 2 }); }
  return xs;
}

/** Abgesetzte Welle nach Liste [⌀, Länge]. Die Volllinien an den Absätzen sind nummeriert. */
export function stufenwelle(teile: [number, number][]): S {
  const s = blatt(330, 'Abgesetzte Welle in der Ansicht'), L = teile.reduce((a, t) => a + t[1], 0), k = 560 / L, kr = 1.45, cy = 165;
  const xs = drehteil(s, 40, cy, teile.map(([d, len]) => [len * k, d * kr]));
  mittellinie(s, 26, cy, 614, cy);
  teile.forEach(([d], i) => txt(s, (xs[i] + xs[i + 1]) / 2, 28 + (i % 2) * 24, `⌀${d}`, { ...M, 'font-size': 20, fill: C.L }));
  teile.forEach(([d], i) => line(s, (xs[i] + xs[i + 1]) / 2, 34 + (i % 2) * 24, (xs[i] + xs[i + 1]) / 2, cy - d * kr, { stroke: C.GRAU }));
  for (let i = 1; i < teile.length; i++) {
    const r = Math.max(teile[i - 1][0], teile[i][0]) * kr;
    line(s, xs[i], cy + r, xs[i], 262, { stroke: C.GRAU, 'stroke-dasharray': '3 4' });
    s.append(el('circle', { cx: xs[i], cy: 274, r: 13, fill: '#fff', stroke: C.R, 'stroke-width': 1.8 }));
    txt(s, xs[i], 281, String(i), { ...M, 'font-size': 19, 'font-weight': 700, fill: C.R });
  }
  txt(s, 320, 320, `${teile.length - 1} Absätze = ${teile.length - 1} breite Volllinien`, { ...M, 'font-size': 20 });
  return s;
}

/** Achse mit Seilrolle in zwei Böcken: A fest verschraubt (Rolle dreht lose), B Achse dreht in Lagern (Rolle fest). */
export function seilrolle(o: { F: string; l: string }): S {
  const s = blatt(560, 'Achse mit Seilrolle, zwei Bauarten');
  ([[0, false], [285, true]] as [number, boolean][]).forEach(([dy, dreht]) => {
    const cy = 110 + dy, a = 130, b = 510, m = 320;
    // Böcke
    for (const x of [a, b]) s.append(el('polygon', { points: `${x - 22},${cy - 38} ${x + 22},${cy - 38} ${x + 22},${cy + 50} ${x + 40},${cy + 50} ${x + 40},${cy + 64} ${x - 40},${cy + 64} ${x - 40},${cy + 50} ${x - 22},${cy + 50}`, fill: C.GESTELL, stroke: '#555', 'stroke-width': 1.6 }));
    s.append(el('rect', { x: a - 48, y: cy - 11, width: b - a + 96, height: 22, fill: C.STAHL, stroke: RAND, 'stroke-width': 2 }));
    // Wälzlager vereinfacht: je ein Rechteck über und unter der Achse, freistehendes aufrechtes Kreuz
    if (dreht) for (const x of [a, b]) for (const q of [-1, 1]) {
      const y = cy + q * 20;
      s.append(el('rect', { x: x - 13, y: y - 9, width: 26, height: 18, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
      line(s, x - 7, y, x + 7, y, { 'stroke-width': 1.6 }); line(s, x, y - 5.5, x, y + 5.5, { 'stroke-width': 1.6 });
    }
    // Seilrolle in der Ansicht: zwei Borde, dazwischen die Rille mit dem Seil
    const rolle = (x: number, w: number, r: number, fill: string) => s.append(el('rect', { x: x - w / 2, y: cy - r, width: w, height: 2 * r, fill, stroke: C.INK, 'stroke-width': 1.6 }));
    rolle(m, 22, 44, '#c8d3df'); rolle(m - 17, 12, 56, '#c8d3df'); rolle(m + 17, 12, 56, '#c8d3df');
    if (!dreht) for (const q of [-1, 1]) s.append(el('rect', { x: m + q * 32 - 9, y: cy - 17, width: 18, height: 34, fill: '#e3c38f', stroke: '#8a6a3a', 'stroke-width': 1.4 }));
    mittellinie(s, a - 64, cy, b + 64, cy);
    kraft(s, m, cy + 58, m, cy + 118, o.F, m + 14, cy + 108, { 'font-size': 20 });
    for (const x of [a, b]) kraft(s, x, cy + 122, x, cy + 70, 'F : 2', x + 12, cy + 108, { 'font-size': 20 });
    txt(s, 24, cy - 78, dreht ? 'neu: Rolle fest auf der Achse, Achse dreht' : 'zuerst: Achse steht still, Rolle dreht auf Buchse', { 'font-size': 20, 'font-weight': 600 });
    if (!dreht) massH(s, a, b, cy + 150, '', cy + 126, cy + 126);
    if (!dreht) txt(s, m, cy + 144, o.l, { ...M, 'font-size': 20, fill: C.L });
    if (dreht) { s.append(el('path', { d: `M${b + 62},${cy - 22} A16,26 0 1 1 ${b + 62},${cy + 22}`, fill: 'none', stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') })); }
  });
  return s;
}

/** Wellenende mit Ringnut: ⌀d_1, Nutgrund ⌀d_2, Nutbreite m. */
export function ringnut(o: { d1: string; d2: string; m: string; n: string }): S {
  const s = blatt(330, 'Wellenende mit Nut für einen Sicherungsring'), cy = 175, r1 = 100, r2 = 84;
  const xs = drehteil(s, 150, cy, [[230, r1], [26, r2], [54, r1]]);
  mittellinie(s, 134, cy, xs[3] + 16, cy);
  massV(s, cy - r1, cy + r1, 100, o.d1, 150);
  // Nutgrund: Masshilfslinien aus der Nut nach rechts
  massV(s, cy - r2, cy + r2, 540, o.d2, xs[2]);
  massH(s, xs[1], xs[2], 40, '', cy - r1, cy - r1); txt(s, xs[1] - 10, 36, o.m, { 'text-anchor': 'end', fill: C.L });
  massH(s, xs[2], xs[3], 40, '', cy - r1, cy - r1); txt(s, xs[3] + 12, 36, o.n, { fill: C.L });
  txt(s, 262, 314, 'Welle', { ...M }); txt(s, xs[2], 314, 'Nut nahe am Ende', { ...M });
  s.querySelectorAll('text').forEach((t) => t.setAttribute('font-size', '20'));
  return s;
}

/** Zwei Wellen mit ⌀d und k · ⌀d, dazu die Faktoren. */
export function dickeWelle(k: number, t: { d1: string; d2: string; w: string; m: string }): S {
  const s = blatt(300, 'Dünne und dicke Welle'), cy = 140, r = 100 / k;
  ([[140, r, t.d1], [500, 100, t.d2]] as [number, number, string][]).forEach(([cx, ra, name]) => {
    s.append(el('circle', { cx, cy, r: ra, fill: C.STAHL, stroke: RAND, 'stroke-width': 2 }));
    mittellinie(s, cx - ra - 10, cy, cx + ra + 10, cy); mittellinie(s, cx, cy - ra - 10, cx, cy + ra + 10);
    txt(s, cx, 272, name, { ...M, 'font-size': 20, fill: C.L });
  });
  txt(s, 320, 120, t.w, { ...M, 'font-size': 20, fill: C.M, 'font-weight': 600 });
  txt(s, 320, 176, t.m, { ...M, 'font-size': 20 });
  return s;
}
