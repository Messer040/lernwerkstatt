// Bilder zu al1–al4. Eigene Zeichnungen.
// Referenz: Automatiker-Lehrgang s057-2 (Reihe zum Messen), s057-1 (zwei Quellen), s065-1 (Potentiometer als Stellwiderstand).
import { C, el, line, ref } from '../../../core/draw/svg';
import { plan } from '../messen-quelle/lehrgang-bilder';

/** Reihenschaltung mit Strommesser in der Leitung und drei Spannungsmessern. v = Namen für [U, U1, U2]. */
export function messReihe(o: { R1: string; R2: string; U?: string; v: string[]; I?: string; u?: (string | undefined)[]; luecke?: boolean }) {
  const p = plan(400, 'Reihenschaltung mit vier Messgeräten'), yo = 90, yu = 370, ym = 230, u = o.u ?? [];
  p.q(50, yo, yu, 'G', o.U);
  p.L([50, yo], [180, yo]); p.L([224, yo], [525, yo]); p.L([50, yu], [525, yu]);
  if (o.luecke) { p.kl(180, yo); p.kl(224, yo); p.T(202, yo - 26, 'P1 ausgebaut', p.mitte); } else p.mh(202, yo, 'A', 'P1', o.I);
  p.mv(258, yo, yu, 'V', o.v[0], u[0]); p.k(258, yo); p.k(258, yu);
  p.rv(408, yo, ym, 'R1', o.R1); p.rv(408, ym, yu, 'R2', o.R2);
  p.L([408, ym], [525, ym]); p.k(408, yo); p.k(408, ym); p.k(408, yu);
  p.mv(525, yo, ym, 'V', o.v[1], u[1], 'r'); p.mv(525, ym, yu, 'V', o.v[2], u[2], 'r'); p.k(525, ym);
  return p.s;
}

/** Zwei Quellen übereinander, Wechsler wählt eine oder beide. */
export function zweistufen(o: { U: string; R1: string; R2: string; stufe: 1 | 2; I?: string; Uges?: string }) {
  const p = plan(400, 'Zweistufensteuerung mit zwei Spannungsquellen'), yo = 70, ym = 215, yu = 360;
  p.q(70, yo, ym, 'G2', o.U); p.q(70, ym, yu, 'G1', o.U);
  p.L([70, yo], [220, yo]); p.L([70, ym], [220, ym], [220, 170]); p.k(70, ym); p.L([220, yo], [220, 110]);
  p.L([70, yu], [470, yu]);
  // Wechsler: Drehpunkt rechts, Kontakte links oben (Stufe 2) und links unten (Stufe 1)
  p.kl(220, 110); p.kl(220, 170); p.kl(300, 140);
  line(p.s, 294, 140, 227, o.stufe === 2 ? 113 : 167, { 'stroke-width': 4 });
  p.T(236, 100, '2', { ...p.fett, fill: C.V }); p.T(236, 194, '1', { ...p.fett, fill: C.V }); p.T(316, 132, 'S', p.fett);
  p.L([306, 140], [470, 140]);
  p.rv(470, 140, 250, 'R1', o.R1, 'r', { fill: '#fde3cf' }); p.rv(470, 250, yu, 'R2', o.R2, 'r', { fill: '#fde3cf' });
  if (o.I) p.pf('M', 350, 124, 430, 124, o.I, 390, 110, p.mitte);
  if (o.Uges) p.pf('L', 330, 160, 330, 345, o.Uges, 342, 262);
  return p.s;
}

/** Fester Widerstand und Potentiometer als Stellwiderstand. Der Schleifer überbrückt den Teil unterhalb. x = 0 (unten) … 1 (oben). */
export function stellwiderstand(o: { U: string; R1: string; R2: string; x: number; xt: string; I?: string; rest?: string }) {
  const p = plan(400, 'Potentiometer als einstellbarer Widerstand'), yo = 60, yu = 370, x = 330;
  p.q(80, yo, yu, 'G', o.U); p.L([80, yo], [x, yo]); p.L([80, yu], [x, yu]);
  p.rv(x, yo, 160, 'R1', o.R1);
  const a = 185, b = 315, ys = b - o.x * (b - a);
  p.L([x, 160], [x, a]); p.L([x, b], [x, yu]);
  p.s.append(el('rect', { x: x - 13, y: a, width: 26, height: b - a, rx: 2, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  if (o.x > 0) p.s.append(el('rect', { x: x - 12, y: ys, width: 24, height: b - ys - 1, fill: '#d5d9df' }));
  p.T(x - 24, 246, 'R2', { 'text-anchor': 'end', ...p.fett }); p.T(x - 24, 270, o.R2, { 'text-anchor': 'end' });
  // Schleifer, unten angeschlossen
  p.L([x + 90, ys], [x + 90, 345], [x, 345]); p.k(x, 345);
  p.L([x + 90, ys], [x + 40, ys]); line(p.s, x + 40, ys, x + 14, ys, { 'stroke-width': 2, 'marker-end': ref(p.s, 'D') });
  p.T(x + 104, ys + 7, o.xt, { ...p.fett, fill: C.V });
  if (o.rest) p.T(x + 104, Math.max(a, ys - 26), o.rest, { fill: C.R, ...p.fett });
  if (o.I) p.pf('M', 150, yo - 14, 230, yo - 14, o.I, 240, yo - 8);
  return p.s;
}
