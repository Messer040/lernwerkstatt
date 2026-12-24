// Bilder zu «Abwechslung Runde 2», Kapitel Schrauben (sv50, sv51, sv54). Eigene Zeichnungen, nicht massstäblich.
// Darstellung: Tabellenbuch S. 91 (Schraubenverbindung) und S. 220 (Grundlochgewinde), Schraffur aneinander grenzender Teile nach S. 74.
// Schraube, Mutter und Scheibe werden nicht geschnitten. Gewinde: Nenn-⌀ breit, Kern-⌀ schmal (Bolzen), beim Innengewinde umgekehrt.
import { C, LB, blatt, el, line, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = { stroke: C.INK, 'stroke-width': LB.breit };
const MS = 19;

/** Zweites Schraffurmuster in Gegenrichtung (aneinander grenzende Teile). */
function hat2(s: S): string {
  const id = `${s.getAttribute('data-mid')}hat2`;
  if (!s.querySelector(`[id="${id}"]`)) {
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 6, height: 6, patternTransform: 'rotate(-45)' },
      el('rect', { width: 6, height: 6, fill: '#bdbdbd' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: '#8a8a8a', 'stroke-width': 1.2 })));
  }
  return `url(#${id})`;
}
const poly = (s: S, pts: [number, number][], fill: string, o: Record<string, string | number> = {}) =>
  s.append(el('polygon', { points: pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), fill, ...B, 'stroke-linejoin': 'round', ...o }));
const rect = (s: S, x: number, y: number, w: number, h: number, fill: string) => s.append(el('rect', { x, y, width: w, height: h, fill, ...B }));
/** Senkrechtes Mass: Masszahl waagrecht neben der Masslinie, am Handy gut lesbar. */
function mV(s: S, y1: number, y2: number, x: number, t: string, xa: number) {
  massV(s, y1, y2, x, '', xa);
  const links = x < xa;
  txt(s, x + (links ? -9 : 9), (y1 + y2) / 2 + 6, t, { fill: C.L, 'font-size': MS, 'text-anchor': links ? 'end' : 'start' });
}
/** Hinweis mit Linie zu einer Stelle im Bild. */
function hinweis(s: S, x1: number, y1: number, x2: number, y2: number, t: string, rechts = true) {
  line(s, x1, y1, x2, y2);
  s.append(el('circle', { cx: x2, cy: y2, r: 3, fill: C.INK }));
  txt(s, x1 + (rechts ? 6 : -6), y1 + 6, t, { 'font-size': 18, fill: C.INK, 'text-anchor': rechts ? 'start' : 'end' });
}
/** Sechskantkopf oder Mutter in der Ansicht (drei Flächen). */
function sechskant(s: S, cx: number, y: number, w: number, h: number) {
  rect(s, cx - w / 2, y, w, h, C.GESTELL);
  for (const d of [-w / 4, w / 4]) line(s, cx + d, y, cx + d, y + h, B);
}
/** Schaft mit Gewinde ab yg bis yE: Nenn-⌀ breit, Kern-⌀ schmal, Kuppe am Ende. */
function schaft(s: S, cx: number, y: number, yg: number, yE: number, w: number) {
  const k = 5;
  poly(s, [[cx - w / 2, y], [cx + w / 2, y], [cx + w / 2, yE - k], [cx + w / 2 - k, yE], [cx - w / 2 + k, yE], [cx - w / 2, yE - k]], C.STAHL);
  line(s, cx - w / 2, yE - k, cx + w / 2, yE - k, B);
  if (yg > y + 1) line(s, cx - w / 2, yg, cx + w / 2, yg, B);
  for (const d of [-w / 2 + k, w / 2 - k]) line(s, cx + d, yg, cx + d, yE - k);
}

/** Sechskantschraube im Grundlochgewinde: Deckel (Dicke t), Einschraubtiefe l_e, Schraubenlänge l. */
export function grundloch(o: { t: string; le: string; l: string; d: string; unten: string }): S {
  const s = blatt(430, 'Sechskantschraube im Grundlochgewinde');
  const cx = 300, w = 50, spalt = 6, y0 = 92, y1 = 162, yE = 266, yG = 296, yK = 326, yU = 390;
  const h1 = ref(s, 'hat'), h2 = hat2(s), L = 150, R = 450, a = w / 2, k = a - 5;
  rect(s, L, y0, cx - a - spalt - L, y1 - y0, h1);
  rect(s, cx + a + spalt, y0, R - cx - a - spalt, y1 - y0, h1);
  // Gehäuse mit Grundloch: Kern-⌀ und Bohrspitze 120°
  const spitze = yK + k * Math.tan(Math.PI / 6);
  poly(s, [[L, y1], [R, y1], [R, yU], [L, yU]], h2);
  poly(s, [[cx - k, y1], [cx + k, y1], [cx + k, yK], [cx, spitze], [cx - k, yK]], '#fff');
  // Innengewinde unter der Schraube: Nenn-⌀ schmal, Gewindeende breit
  for (const d of [-a, a]) line(s, cx + d, yE - 5, cx + d, yG);
  line(s, cx - a, yG, cx + a, yG, B);
  line(s, cx - k, yK, cx + k, yK, B);
  // Kante der Trennfuge im Spalt neben dem Schaft
  for (const d of [-1, 1]) line(s, cx + d * a, y1, cx + d * (a + spalt), y1, B);
  schaft(s, cx, y0, y0 + 12, yE, w);
  sechskant(s, cx, y0 - 34, 88, 34);
  mittellinie(s, cx, 40, cx, yU + 14);
  mV(s, y0, y1, 118, o.t, L);
  mV(s, y1, yE, 118, o.le, cx - a);
  mV(s, y0, yE, 500, o.l, cx + a);
  hinweis(s, 372, 34, cx + 30, y0 - 20, o.d);
  txt(s, 300, 420, o.unten, { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'middle' });
  return s;
}

/** Durchsteckschraube mit Scheibe und Mutter im Schnitt. masse: Bemassung für sv51, namen: Hinweise für sv54. */
export function durchsteck(o: { masse?: { t1: string; t2: string; h: string; m: string; u: string; l: string }; namen?: boolean }): S {
  const s = blatt(400, 'Durchsteckschraube im Schnitt');
  const cx = 300, w = 46, spalt = 7, y0 = 86, y1 = 146, y2 = 206, y3 = 222, y4 = 272, yE = 302, a = w / 2;
  const h1 = ref(s, 'hat'), h2 = hat2(s), L = 170, R = 430;
  ([[y0, y1, h1], [y1, y2, h2]] as [number, number, string][]).forEach(([a1, b1, h]) => {
    rect(s, L, a1, cx - a - spalt - L, b1 - a1, h);
    rect(s, cx + a + spalt, a1, R - cx - a - spalt, b1 - a1, h);
  });
  for (const d of [-1, 1]) line(s, cx + d * a, y1, cx + d * (a + spalt), y1, B);
  schaft(s, cx, y0, y1 + 34, yE, w);
  sechskant(s, cx, y0 - 32, 84, 32);
  rect(s, cx - 52, y2, 104, y3 - y2, '#f3d98b');
  sechskant(s, cx, y3, 84, y4 - y3);
  mittellinie(s, cx, 34, cx, yE + 18);
  const q = o.masse;
  if (q) {
    mV(s, y0, y1, 140, q.t1, L);
    mV(s, y1, y2, 140, q.t2, L);
    mV(s, y3, y4, 220, q.m, cx - 42);
    mV(s, y4, yE, 220, q.u, cx - a + 5);
    line(s, cx + a - 3, yE, R + 2, yE); // Masshilfslinie bis zum Schraubenende
    mV(s, y0, yE, 480, q.l, R);
    hinweis(s, 392, 252, cx + 46, (y2 + y3) / 2, q.h);
    txt(s, 300, 372, 'Mutter ganz auf dem Gewinde, das Ende steht vor', { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'middle' });
  }
  if (o.namen) {
    hinweis(s, 150, 62, cx - 34, 66, 'Kopf', false);
    hinweis(s, 128, 214, cx - 46, 214, 'Scheibe', false);
    hinweis(s, 128, 252, cx - 34, 250, 'Mutter', false);
    hinweis(s, 452, 116, cx + a + spalt / 2, 116, 'Spalt');
    hinweis(s, 452, 176, 410, 176, 'Gegenrichtung');
    hinweis(s, 400, 300, cx + a - 5, 288, 'Kern-⌀: schmal');
    txt(s, 300, 354, 'Schraffiert sind nur die zwei Platten.', { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'middle' });
    txt(s, 300, 380, 'Schraube, Scheibe und Mutter bleiben in der Ansicht.', { 'font-size': 18, fill: C.GRAU, 'text-anchor': 'middle' });
  }
  return s;
}
