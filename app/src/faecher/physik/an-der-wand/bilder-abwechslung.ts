// Bilder zu «Abwechslung Runde 2», Kapitel An der Wand (w14–w17). Eigene Motive.
// Referenzen Bildkatalog: K0776, K0777 (Kräfteskizzen Arbeitsbuch), K0506 (Krafteck als Pfeildreieck).
import { C, LB, blatt, boden, el, kraft, line, massH, massV, resultierende, stab, txt } from '../../../core/draw/svg';
import * as D from '../../mathe/diagramme/bilder';

const rad = (a: number) => (a * Math.PI) / 180;
const T = { 'font-size': 20 };
const HALO = { 'font-size': 20, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' };

/** Leiter mit den drei Wirkungslinien durch einen Punkt P (links) und Krafteck (rechts). t = Stelle der Person (0..1). */
export function dreiKraefte(p: { al: number; t: number }) {
  const s = blatt(430, 'Leiter: drei Wirkungslinien und Krafteck');
  const a = rad(p.al), k = Math.min(190 / Math.cos(a), 250 / Math.sin(a)), yG = 330, xW = 290, xF = xW - k * Math.cos(a), yT = yG - k * Math.sin(a);
  boden(s, xW, 40, 26, yG - 40); boden(s, 30, yG, 286, 14);
  stab(s, xF, yG, xW, yT, 9);
  const x = xF + (xW - xF) * p.t, y = yG + (yT - yG) * p.t, gr = { stroke: C.GRAU, 'stroke-dasharray': '6 5' };
  line(s, 60, yT, xW, yT, gr); line(s, x, yT - 24, x, y, gr); line(s, xF, yG, x, yT, gr);
  s.append(el('circle', { cx: x, cy: yT, r: 5, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  txt(s, x - 14, yT + 24, 'P', { ...HALO, 'font-weight': 700, 'text-anchor': 'end' });
  const len = Math.min(64, yG - y - 6);
  kraft(s, x, y, x, y + len, '', 0, 0);
  txt(s, x + 10, y + len, 'F_G', { ...HALO, fill: C.F, 'font-weight': 600 });
  kraft(s, xW, yT, xW - 58, yT, '', 0, 0);
  txt(s, xW - 48, yT - 14, 'F_W', { ...HALO, fill: C.F, 'font-weight': 600 });
  const h = yG - yT, d = Math.hypot(x - xF, h), u = [(x - xF) / d, -h / d];
  resultierende(s, xF, yG, xF + u[0] * 90, yG + u[1] * 90);
  txt(s, xF - 10, yG - 60, 'F_B', { ...HALO, fill: C.R, 'font-weight': 600, 'text-anchor': 'end' });
  txt(s, 170, 412, 'Lageplan', { ...T, 'text-anchor': 'middle', fill: C.GRAU });
  // Krafteck: F_G nach unten, F_W nach links, F_B schliesst
  const v = (x - xF) / h, q = Math.min(230, 170 / v), X = 380 + v * q, Y = 90;
  kraft(s, X, Y, X, Y + q - 3, 'F_G', X + 12, Y + q / 2, T);
  kraft(s, X, Y + q, X - v * q + 3, Y + q, 'F_W', X - (v * q) / 2, Y + q + 28, { ...T, 'text-anchor': 'middle' });
  resultierende(s, X - v * q, Y + q, X - 2, Y + 4);
  txt(s, X - (v * q) / 2 - 14, Y + q / 2, 'F_B', { ...T, fill: C.R, 'font-weight': 600, 'text-anchor': 'end' });
  txt(s, X - 4, Y - 14, 'δ oben zwischen F_G und F_B', { ...T, 'text-anchor': 'middle' });
  txt(s, 470, 412, 'Krafteck', { ...T, 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

/** Ofen- oder Schutzklappe an zwei Bändern, freigemacht (Lösungsbild w15). */
export function klappe(p: { b: number; h: number; hs: number }, o: { FG: string; FO: string; FU: string; FV: string }) {
  const s = blatt(430, 'Klappe an zwei Bändern');
  const k = Math.min(300 / p.b, 270 / p.h), x0 = 170, y0 = 70, B = p.b * k, H = p.h * k, e = ((p.h - p.hs) / 2) * k, yO = y0 + e, yU = y0 + H - e;
  boden(s, x0 - 36, 40, 30, 340);
  s.append(el('rect', { x: x0, y: y0, width: B, height: H, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  [yO, yU].forEach((y) => { s.append(el('rect', { x: x0 - 8, y: y - 10, width: 16, height: 20, rx: 2, fill: C.GESTELL, stroke: C.INK })); });
  const xs = x0 + B / 2, ys = y0 + H / 2;
  s.append(el('circle', { cx: xs, cy: ys, r: 5, fill: '#fff', stroke: C.INK }));
  txt(s, xs - 12, ys - 10, 'S', { ...T, 'text-anchor': 'end' });
  kraft(s, xs, ys, xs, ys + 70, o.FG, xs + 12, ys + 66, T);
  kraft(s, x0 + 84, yO, x0 + 10, yO, o.FO, x0 + 92, yO + 7, T);
  kraft(s, x0 + 10, yU, x0 + 84, yU, o.FU, x0 + 94, yU + 7, T);
  kraft(s, x0 + 4, yU + 82, x0 + 4, yU + 14, o.FV, x0 + 18, yU + 74 > y0 + H + 4 ? yU + 78 : yU + 74, HALO);
  massV(s, yO, yU, 78, String(p.hs), x0 - 10);
  massH(s, x0, x0 + B, 44, String(p.b), y0 - 2);
  return s;
}

/** Kennlinie: Wandkraft der Leiter über der Stelle der Person (w17). */
export function wandkraft(p: { F0: number; F5: number; max: number }, loes = false) {
  const F = (x: number) => p.F0 + ((p.F5 - p.F0) * x) / 5, x = ((p.max - p.F0) / (p.F5 - p.F0)) * 5;
  return D.linien({
    x: { max: 5, schritt: 1, zeichen: 's', einheit: 'm', teil: 2 },
    y: { max: p.F5 > 300 ? 400 : 300, schritt: 50, zeichen: 'F_W', einheit: 'N', teil: 5 },
    h: 460,
    kurven: [{ f: F, farbe: C.F }],
    punkte: loes ? [{ x: 0, y: p.F0, t: 'nur Leiter', lage: 'ur' }, { x: 3, y: F(3), ablesen: true, t: 's = 3 m', lage: x > 3 ? 'ur' : 'ol' }, { x, y: p.max, ablesen: true, t: 'Grenze', lage: x > 3 ? 'ol' : 'ur' }] : [],
    titel: 'Wandkraft über der Stelle der Person',
  });
}
