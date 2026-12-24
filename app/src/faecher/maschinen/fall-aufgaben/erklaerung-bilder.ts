// Bilder nur für die Bild-Erklärung «Fall-Aufgaben»: Blick auf die Welle von vorne (Kraft am Radius), Passfeder im Schnitt und von oben,
// Hebel mit Lagerkräften, Biegemomentenverlauf, Normleistungen, Reibfuge. Eigene Motive, Darstellung wie bilder.ts dieses Kapitels.
import { C, blatt, el, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import type { Bild } from '../../../core/schritte';

type S = SVGSVGElement;
type A = Record<string, string | number>;
const FEDER = '#f3d98b', GELB = '#fff8dc', RAND = '#e0b400', ROT = '#d32f2f';
const bild = (h: number, titel: string, z: (s: S) => void): Bild => () => { const s = blatt(h, titel); z(s); return s; };
const rect = (s: S, x: number, y: number, w: number, h: number, fill: string, o: A = {}) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 1.8, ...o }));
const wort = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 20, 'text-anchor': 'middle', ...o });
const links = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 20, ...o });
const kreis = (s: S, cx: number, cy: number, r: number, fill: string, o: A = {}) => s.append(el('circle', { cx, cy, r, fill, stroke: C.INK, 'stroke-width': 2, ...o }));
const dreh = (s: S, cx: number, cy: number, r: number) => s.append(el('path', { d: `M${cx - r * 0.77},${cy + r * 0.64} A${r},${r} 0 0 1 ${cx + r * 0.64},${cy - r * 0.77}`, fill: 'none', stroke: C.M, 'stroke-width': 3.5, 'marker-end': ref(s, 'M') }));

/** Blick in Richtung der Welle: Kraft F am Radius, Moment M. art = was aussen sitzt. */
export const vorne = (o: { art: 'feder' | 'trommel' | 'rad' | 'loch'; F: string; M: string; r: string; d: string; n?: number }): Bild => bild(290, 'Kraft am Radius', (s) => {
  const cx = 170, cy = 146, R = 92;
  if (o.art === 'feder') { kreis(s, cx, cy, 124, 'url(#hat)', { fill: ref(s, 'hat') }); kreis(s, cx, cy, R, C.STAHL); rect(s, cx - 17, cy - R - 16, 34, 34, FEDER); }
  else if (o.art === 'trommel') { kreis(s, cx, cy, R, C.STAHL); kreis(s, cx, cy, 16, '#fff'); }
  else {
    kreis(s, cx, cy, o.art === 'rad' ? R + 10 : R + 30, '#e6ebf1'); kreis(s, cx, cy, R, 'none', { 'stroke-dasharray': '14 4 3 4', 'stroke-width': 1.4 }); kreis(s, cx, cy, 26, C.STAHL);
    for (let i = 0; i < (o.n ?? 0); i++) { const w = (2 * Math.PI * i) / o.n! - Math.PI / 2; kreis(s, cx + R * Math.cos(w), cy + R * Math.sin(w), 12, '#fff'); }
  }
  mittellinie(s, cx - 134, cy, cx + 134, cy); mittellinie(s, cx, cy - 138, cx, cy + 138);
  dreh(s, cx, cy, 56);
  if (o.art === 'trommel') { line(s, cx + R, cy, cx + R, cy + 60, { stroke: C.INK, 'stroke-width': 3 }); kraft(s, cx + R, cy + 60, cx + R, cy + 128); }
  else kraft(s, cx + 2, cy - R, cx + 118, cy - R);
  if (o.art === 'trommel') massH(s, cx, cx + R, cy - 104, '', cy, cy); else line(s, cx, cy, cx, cy - R, { stroke: C.L, 'stroke-width': 3 });
  links(s, 350, 60, o.F, { fill: C.F, 'font-weight': 600 }); links(s, 350, 104, o.r, { fill: C.L, 'font-weight': 600 }); links(s, 350, 148, o.d, { fill: C.L }); links(s, 350, 192, o.M, { fill: C.M, 'font-weight': 600 });
});

/** Passfeder im Querschnitt, gross: Höhe h, t_1 in der Welle, h − t_1 in der Nabe. */
export const federSchnitt = (o: { b: string; h: string; t1: string; htr: string; anteil: number; gelb?: boolean }): Bild => bild(300, 'Passfeder im Schnitt', (s) => {
  const x = 210, y = 40, w = 170, h = 160, t = h * o.anteil, yW = y + h - t;
  rect(s, 60, 14, 470, yW - 14, ref(s, 'hat')); rect(s, 60, yW, 470, 226 - yW, C.STAHL);
  rect(s, x, y, w, h, FEDER); if (o.gelb) rect(s, x, y, w, yW - y, '#ffe27a', { stroke: RAND, 'stroke-width': 3 });
  const tafel = (tx: number, ty: number, t2: string) => { rect(s, tx - 38, ty - 20, 76, 28, '#fff', { 'stroke-width': 1 }); wort(s, tx, ty, t2, { 'font-size': 19 }); };
  tafel(122, 66, 'Nabe'); tafel(122, yW + 50, 'Welle');
  massH(s, x, x + w, 256, '', y + h); wort(s, x + w / 2, 284, o.b, { fill: C.L, 'font-weight': 600 });
  wort(s, x + w / 2, y + (yW - y) / 2 + 7, o.htr, { fill: C.L, 'font-weight': 600 }); wort(s, x + w / 2, yW + t / 2 + 7, o.t1, { fill: C.L });
  massV(s, y, y + h, 570, '', x + w); wort(s, 588, y + h / 2 + 6, o.h, { fill: C.L, 'font-weight': 600 });
});

/** Passfeder Form A von oben: tragende Länge gerade, Enden rund. */
export const federOben = (o: { ltr: string; l: string }): Bild => bild(220, 'Passfeder Form A von oben', (s) => {
  const x = 70, y = 30, w = 500, h = 100;
  s.append(el('rect', { x, y, width: w, height: h, rx: h / 2, fill: FEDER, stroke: C.INK, 'stroke-width': 2 }));
  rect(s, x + h / 2, y, w - h, h, '#ffe27a', { 'stroke-width': 1.4 });
  mittellinie(s, 52, 80, 588, 80);
  for (const q of [x + 27, x + w - 27]) wort(s, q, 68, 'b/2', { 'font-size': 19, fill: C.L });
  wort(s, 320, 66, o.ltr, { fill: C.L, 'font-weight': 600 }); massH(s, x + h / 2, x + w - h / 2, 154, '', y + h);
  massH(s, x, x + w, 184, '', y + h / 2); wort(s, 320, 212, o.l, { fill: C.L, 'font-weight': 600 });
});

/** Umlaufbetrachtung am Lager: Welle dreht, Last zeigt immer nach unten. */
export const umfang = (urteil: string): Bild => bild(260, 'Innenring dreht, Last steht', (s) => {
  [0, 1, 2].forEach((i) => {
    const cx = 108 + i * 212, cy = 112, w = -Math.PI / 2 + (i * Math.PI) / 2;
    kreis(s, cx, cy, 78, '#e6ebf1'); kreis(s, cx, cy, 60, '#fff'); for (let j = 0; j < 8; j++) kreis(s, cx + 50 * Math.cos((j * Math.PI) / 4), cy + 50 * Math.sin((j * Math.PI) / 4), 9, '#eef2f7', { 'stroke-width': 1.2 });
    kreis(s, cx, cy, 40, '#e6ebf1'); kreis(s, cx, cy, 28, C.STAHL); kraft(s, cx, cy - 16, cx, cy + 27);
    kreis(s, cx + 34 * Math.cos(w), cy + 34 * Math.sin(w), 6, ROT, { 'stroke-width': 1 });
    if (i < 2) line(s, cx + 88, cy, cx + 122, cy, { 'stroke-width': 2.5, 'marker-end': ref(s, 'D') });
  });
  wort(s, 320, 222, 'Roter Punkt = eine Stelle am Innenring', { 'font-size': 19 }); wort(s, 320, 250, urteil, { 'font-size': 19, 'font-weight': 600 });
});

/** Welle als Balken: A, B, F_n mit Hebelarmen. dreh = Drehpunkt in A markiert. */
export const hebel = (o: { q: number; Fn: string; FA: string; FB: string; a: string; l: string; dreh?: boolean; rest?: string }): Bild => bild(300, 'Kräfte an der Welle', (s) => {
  const xA = 90, xB = 550, xg = xA + (xB - xA) * o.q, y = 128;
  rect(s, 60, y - 8, 520, 16, C.STAHL);
  if (o.dreh) { kreis(s, xA, y, 12, '#ffe27a', { stroke: RAND, 'stroke-width': 3 }); wort(s, xA, 100, 'Drehpunkt A', { 'font-size': 19 }); }
  kraft(s, xg, 34, xg, y - 10); links(s, xg + 14, 54, o.Fn, { fill: C.F, 'font-weight': 600 });
  if (!o.dreh) { kraft(s, xA, 196, xA, y + 10); links(s, xA + 12, 186, o.FA, { fill: C.F, 'font-weight': 600 }); }
  kraft(s, xB, 196, xB, y + 10); txt(s, xB - 12, 186, o.FB, { 'font-size': 20, 'text-anchor': 'end', fill: C.F, 'font-weight': 600 });
  massH(s, xA, xg, 226, '', y + 8, y + 8); wort(s, (xA + xg) / 2, 220, o.a, { fill: C.L, 'font-weight': 600 });
  if (o.rest) { massH(s, xg, xB, 226, '', y + 8, y + 8); wort(s, (xg + xB) / 2, 220, o.rest, { fill: C.L, 'font-weight': 600 }); }
  massH(s, xA, xB, 262, '', y + 8, y + 8); wort(s, 320, 285, o.l, { fill: C.L, 'font-weight': 600 });
});

/** Biegemoment über der Welle: Dreieck mit Spitze unter dem Rad. */
export const biege = (o: { q: number; Mb: string; FA: string; FB: string; a: string; rest: string }): Bild => bild(300, 'Biegemoment entlang der Welle', (s) => {
  const xA = 90, xB = 550, xg = xA + (xB - xA) * o.q;
  rect(s, 60, 56, 520, 14, C.STAHL); kraft(s, xg, 6, xg, 54); kraft(s, xA, 122, xA, 72); kraft(s, xB, 122, xB, 72);
  links(s, xA + 12, 116, o.FA, { fill: C.F, 'font-weight': 600 }); txt(s, xB - 12, 116, o.FB, { 'font-size': 20, 'text-anchor': 'end', fill: C.F, 'font-weight': 600 });
  s.append(el('path', { d: `M${xA},146 L${xg},226 L${xB},146z`, fill: '#dcebdc', stroke: C.M, 'stroke-width': 2.4 })); line(s, xg, 146, xg, 226, { stroke: C.M, 'stroke-width': 2 });
  txt(s, o.q < 0.5 ? xg + 12 : xg - 12, 246, o.Mb, { 'font-size': 20, 'text-anchor': o.q < 0.5 ? 'start' : 'end', fill: C.M, 'font-weight': 600 });
  massH(s, xA, xg, 260, '', 146, 226); massH(s, xg, xB, 260, '', 226, 146); wort(s, (xA + xg) / 2, 286, o.a, { fill: C.L, 'font-weight': 600 }); wort(s, (xg + xB) / 2, 286, o.rest, { fill: C.L, 'font-weight': 600 });
});

/** Stufen (Normleistungen, Gewinde) als Treppe mit Bedarfslinie. werte = [Name, Wert]. */
export const stufen = (o: { titel: string; werte: [string, number][]; bedarf: number; text: string; gelb?: number; einheit: string; zahl: (x: number) => string }): Bild => bild(292, o.titel, (s) => {
  const mx = Math.max(...o.werte.map((x) => x[1])), dx = 560 / o.werte.length, y0 = 226, hoch = (w: number) => (150 * w) / mx;
  const linie = () => line(s, 30, y0 - hoch(o.bedarf), 620, y0 - hoch(o.bedarf), { stroke: C.V, 'stroke-width': 2.4, 'stroke-dasharray': '8 5' });
  o.werte.forEach(([, w], i) => {
    const x = 50 + i * dx, gut = w >= o.bedarf;
    rect(s, x, y0 - hoch(w), dx * 0.66, hoch(w), i === o.gelb ? '#ffe27a' : gut ? '#dcebdc' : '#f3d4d4');
  });
  linie();
  o.werte.forEach(([n, w], i) => {
    const x = 50 + i * dx, gut = w >= o.bedarf;
    wort(s, x + dx * 0.33, y0 + 24, n, { 'font-size': 19, 'font-weight': i === o.gelb ? 700 : 400 }); wort(s, x + dx * 0.33, y0 - hoch(w) - 8, o.zahl(w), { 'font-size': 18, fill: gut ? C.M : ROT, stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke' });
  });
  line(s, 30, y0, 620, y0, { 'stroke-width': 1.8 }); 
  links(s, 36, 26, o.text, { fill: C.V, 'font-weight': 600 }); wort(s, 330, 276, o.einheit, { 'font-size': 18, fill: C.GRAU });
});

/** Trennfuge gross: Schraube presst die Flansche (F_V), Reibkraft in der Fuge (F_R). */
export const fuge = (o: { FV: string; FR: string; satz: string }): Bild => bild(280, 'Reibung in der Trennfuge', (s) => {
  rect(s, 200, 30, 118, 200, ref(s, 'hat')); rect(s, 322, 30, 118, 200, ref(s, 'hat')); 
  rect(s, 200, 116, 240, 40, '#fff', { stroke: 'none' }); for (const y of [116, 156]) line(s, 200, y, 440, y, { 'stroke-width': 1.8 });
  rect(s, 160, 122, 320, 28, '#e6ebf1'); rect(s, 134, 100, 66, 72, '#e6ebf1'); rect(s, 440, 100, 56, 72, '#e6ebf1'); mittellinie(s, 60, 136, 580, 136);
  line(s, 320, 30, 320, 116, { stroke: C.V, 'stroke-width': 5 }); line(s, 320, 156, 320, 230, { stroke: C.V, 'stroke-width': 5 });
  kraft(s, 60, 78, 194, 78); kraft(s, 580, 78, 446, 78); wort(s, 92, 62, o.FV, { fill: C.F, 'font-weight': 600 }); wort(s, 548, 62, o.FV, { fill: C.F, 'font-weight': 600 });
  kraft(s, 300, 216, 300, 166); kraft(s, 340, 166, 340, 216); links(s, 460, 210, o.FR, { fill: C.F, 'font-weight': 600 });
  wort(s, 320, 268, o.satz, { 'font-size': 19, 'font-weight': 600 });
});

/** Weg des Wertes durch die Aufgabe: Kästchen in Reihen, gelb = aktueller Schritt. */
export const kette = (teile: string[], gelb?: number): Bild => {
  const je = 4, n = Math.ceil(teile.length / je);
  return bild(20 + n * 82, 'Reihenfolge der Rechnung', (s) => teile.forEach((t, i) => {
    const x = 10 + (i % je) * 158, y = 14 + Math.floor(i / je) * 82;
    rect(s, x, y, 130, 52, i === gelb ? GELB : '#fff', { rx: 8, stroke: i === gelb ? RAND : C.GRAU, 'stroke-width': i === gelb ? 3.5 : 1.8 }); wort(s, x + 65, y + 33, t, { 'font-weight': 600 });
    if (i % je < je - 1 && i < teile.length - 1) line(s, x + 131, y + 26, x + 155, y + 26, { 'stroke-width': 2.5, 'marker-end': ref(s, 'D') });
  }));
};
