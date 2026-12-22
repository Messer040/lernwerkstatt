// Bilder zu fuellen-schwimmen.ts: Ponton, Hausleitung, Taucherglocke, Tank füllen.
// Im Bildkatalog gibt es dazu keine passende Referenz. Behälter, Wasserspiegel und Masse wie bei K0533 (Behälter mit Schwimmer).
import { C, kraft, line, mittellinie, ref } from '../../../core/draw/svg';
import { FT, LT, LUFT0, R, T, TM, VT, WASSER, bild, mH, mV, mu, pf, vPfeil } from './bilder';

type S = SVGSVGElement;
/** Wasserspiegel: blaue Linie mit Dreieck */
const spiegel = (s: S, x1: number, x2: number, y: number, xd: number) => {
  line(s, x1, y, x2, y, { stroke: C.L, 'stroke-width': 2 });
  pf(s, `M${xd},${y - 2} l-9,-15 l18,0 Z`, '#fff', { stroke: C.L, 'stroke-width': 1.6 });
};

/** Offener Ponton im Querschnitt. Wandhöhe H, Eintauchtiefe h und Rand über Wasser im richtigen Verhältnis. */
export function ponton(o: { H: number; h: number; tH: string; th: string; tr: string; tb: string; kraefte?: boolean }): S {
  const s = bild('Offener Ponton schwimmt im Wasser, Querschnitt', 340);
  const x1 = 170, x2 = 450, hp = 130, yw = 170, yu = yw + (hp * o.h) / o.H, yo = yu - hp, w = 9;
  R(s, 30, yw, 580, 330 - yw, WASSER, { stroke: 'none' });
  spiegel(s, 30, 610, yw, 60);
  pf(s, `M${x1},${yo} L${x1},${yu} L${x2},${yu} L${x2},${yo} L${x2 - w},${yo} L${x2 - w},${yu - w} L${x1 + w},${yu - w} L${x1 + w},${yo} Z`, mu(s, 'A'));
  R(s, x1 + w + 1, yo, x2 - x1 - 2 * w - 2, hp - w - 1, '#fff', { stroke: 'none' });
  line(s, x1 + w, yo, x2 - w, yo, { 'stroke-width': 1, stroke: C.GRAU });
  // Last: Werkzeugkiste
  R(s, 210, yu - w - 48, 74, 48, '#e2c79a'); line(s, 210, yu - w - 32, 284, yu - w - 32);
  mV(s, 118, yo, yu, o.tH); line(s, x1, yo, 108, yo); line(s, x1, yu, 108, yu);
  line(s, x2, yo, 512, yo); line(s, x2, yu, 512, yu);
  for (const [a, b, t] of [[yo, yw, o.tr], [yw, yu, o.th]] as const) {
    line(s, 502, a, 502, b, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    T(s, 516, (a + b) / 2 + 7, t, LT);
  }
  if (o.kraefte) {
    kraft(s, 330, yu - 78, 330, yu - 14); T(s, 342, yu - 48, 'F_G', FT);
    kraft(s, 330, yu + 72, 330, yu + 6); T(s, 342, yu + 46, 'F_A', FT);
  } else T(s, 170, 322, o.tb, LT);
  return s;
}

/** Haus im Schnitt: Leitung vom Keller bis in den 2. Stock, unten das Manometer. */
export function hausleitung(o: { h: string; p1: string; p2: string }): S {
  const s = bild('Hausleitung vom Keller bis zum 2. Stock', 380);
  const xL = 130, xR = 430, yB = 350, st = [76, 150, 224, 280];
  pf(s, `M${xL - 24},78 L${(xL + xR) / 2},18 L${xR + 24},78 Z`, '#e9d9cf');
  R(s, xL, 78, xR - xL, yB - 78, '#fff');
  R(s, 20, 280, xL - 20, 70, '#d9cdb8', { stroke: 'none' }); R(s, xR, 280, 190, 70, '#d9cdb8', { stroke: 'none' });
  line(s, 20, 280, xL, 280, { 'stroke-width': 2 }); line(s, xR, 280, 620, 280, { 'stroke-width': 2 });
  for (const y of st.slice(1)) line(s, xL, y, xR, y, { 'stroke-width': 3 });
  [['2. OG', 116], ['1. OG', 193], ['EG', 258], ['Keller', 303]].forEach(([t, y]) => T(s, xL + 10, Number(y), String(t)));
  // Leitung mit Hahn
  const xl = 300, yM = 322, yH = 122;
  for (const [a, b, e] of [[9, C.INK, 0], [5, '#7db8e6', 0]] as const) pf(s, `M20,${yM} L${xl},${yM} L${xl},${yH} L${xl + 34},${yH}`, 'none', { stroke: b, 'stroke-width': a + e });
  pf(s, `M${xl + 34},${yH - 7} l22,0 l0,20 l-10,0 l0,-7 l-12,0 Z`, C.STAHL);
  // Manometer
  R(s, 222, 312, 8, 10, C.STAHL, { 'stroke-width': 1 });
  const m = (x: number, y: number) => { pf(s, `M${x - 15},${y} a15,15 0 1,0 30,0 a15,15 0 1,0 -30,0`, '#fff'); line(s, x, y, x + 8, y - 8, { stroke: C.V, 'stroke-width': 3 }); };
  m(226, 299);
  line(s, xl + 60, yH, 500, yH); line(s, xl + 6, yM, 500, yM); mV(s, 490, yH, yM, o.h);
  T(s, 510, yH + 7, o.p2, VT); T(s, 510, yM - 14, o.p1, VT);
  return s;
}

/** Taucherglocke: unten offen. Höhe der Luftsäule im Verhältnis l : H. */
export function glocke(o: { H: number; l: number; th: string; tl: string; tH: string; p: string }): S {
  const s = bild('Taucherglocke im Wasser, unten offen', 340), yw = 56, yo = 150, H = 130, x1 = 230, x2 = 390, yl = yo + (H * o.l) / o.H, yu = yo + H;
  R(s, 30, yw, 580, 274, WASSER, { stroke: 'none' });
  spiegel(s, 30, 610, yw, 60);
  R(s, x1, yo, x2 - x1, yl - yo, LUFT0, { stroke: 'none' });
  line(s, x1, yl, x2, yl, { stroke: C.L, 'stroke-width': 2 });
  pf(s, `M${x1 - 9},${yu} L${x1 - 9},${yo - 9} L${x2 + 9},${yo - 9} L${x2 + 9},${yu} L${x2},${yu} L${x2},${yo} L${x1},${yo} L${x1},${yu} Z`, mu(s, 'A'));
  line(s, 310, 20, 310, yo - 9, { 'stroke-width': 3 });
  TM(s, 310, yo + 34, o.p, VT);
  line(s, x1, yl, 118, yl); mV(s, 128, yw, yl, o.th, WASSER);
  line(s, x2 + 9, yo, 482, yo); line(s, x2, yl, 482, yl); mV(s, 472, yo, yl, o.tl, WASSER);
  line(s, x2 + 9, yu, 562, yu); line(s, 482, yo, 562, yo); mV(s, 552, yo, yu, o.tH, WASSER);
  for (const x of [265, 310, 355]) vPfeil(s, x, yu + 34, x, yl + 6);
  return s;
}

/** Stehender Tank wird durch ein Rohr gefüllt (nicht massstäblich). */
export function tankFuellen(o: { d1: string; d2: string; h: string; v1: string; v2: string }): S {
  const s = bild('Stehender Wassertank wird über ein Rohr gefüllt, nicht massstäblich', 370);
  const x1 = 210, x2 = 450, yo = 60, yB = 280, yw = 190, w = 9, yr = 236;
  R(s, x1, yw, x2 - x1, yB - yw, WASSER, { stroke: 'none' });
  R(s, 40, yr - 13, x1 - 38, 26, WASSER, { stroke: 'none' });
  for (const d of [-13, 13]) line(s, 40, yr + d, x1, yr + d, { 'stroke-width': 3 });
  pf(s, `M${x1 - w},${yo} L${x1},${yo} L${x1},${yr - 13} L${x1 - w},${yr - 13} Z`, mu(s, 'A'));
  pf(s, `M${x1 - w},${yr + 13} L${x1},${yr + 13} L${x1},${yB} L${x2},${yB} L${x2},${yo} L${x2 + w},${yo} L${x2 + w},${yB + w} L${x1 - w},${yB + w} Z`, mu(s, 'A'));
  line(s, x1, yw, x2, yw, { stroke: C.L, 'stroke-width': 2 });
  mittellinie(s, 330, yo - 14, 330, yB + 20);
  vPfeil(s, 90, yr, 190, yr, 4); T(s, 60, yr - 26, o.v1, VT);
  vPfeil(s, 390, yw - 4, 390, yw - 62, 4); T(s, 342, yw - 74, o.v2, VT);
  T(s, 60, yr + 42, o.d1, LT);
  mH(s, x1, x2, yB + 50, o.d2, yB + w);
  line(s, x2 + w, yo, 530, yo); line(s, x2 + w, yB, 530, yB); mV(s, 520, yo, yB, o.h);
  return s;
}
