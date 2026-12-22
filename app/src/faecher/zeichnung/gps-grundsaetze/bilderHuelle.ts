// Bilder zur Hüllbedingung Ⓔ und ihrer Prüfung (eigene Zeichnungen, keine Buchbilder).
// huelleDeutung: Formfehler übertrieben, ideale Hülle gestrichelt, Zweipunktmasse.
// pruefmittel: 1 Messschieber (Zweipunktmass), 2 Lehrring bzw. Grenzlehrdorn (Paarung, Hülle).
// taylor: krumme Welle in Rachenlehre (geht drüber) und Lehrring (klemmt).
// protokoll: Welle mit 4 Messstellen und Messwerten.
import { C, LB, blatt, el, line, mittellinie, ref, txt } from '../../../core/draw/svg';
import { spez } from './bilder14405';

const FILL = '#eef2f7';
const GRIFF = '#d8dde3';
const ROT = '#d32f2f';
const FS = 19;

type S = SVGSVGElement;
const poly = (s: S, pts: number[][], fill = FILL, w: number = LB.breit) =>
  s.append(el('polygon', { points: pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': w, 'stroke-linejoin': 'round' }));
const rect = (s: S, x: number, y: number, w: number, h: number, fill = FILL, sw: number = LB.breit) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': sw }));
const schraffur = (s: S, x: number, y: number, w: number, h: number) => {
  rect(s, x, y, w, h, FILL);
  s.append(el('rect', { x, y, width: w, height: h, fill: ref(s, 'hat'), opacity: 0.55, stroke: C.INK, 'stroke-width': LB.breit }));
};
const punkt = (s: S, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 5, fill: ROT }));
const nummer = (s: S, x: number, y: number, n: string) => {
  s.append(el('circle', { cx: x, cy: y, r: 14, fill: '#fff', stroke: C.L, 'stroke-width': 2 }));
  txt(s, x, y + 7, n, { 'font-size': FS, 'text-anchor': 'middle', fill: C.L, 'font-weight': 700 });
};
/** Masslinie mit Pfeilen an beiden Enden (senkrecht). */
const pfeilV = (s: S, x: number, y1: number, y2: number, farbe: string = C.INK) =>
  line(s, x, y1, x, y2, { stroke: farbe, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });

export type Form = 'krumm' | 'tonne' | 'sattel';

/** Ober- und Unterkante einer Welle mit Formfehler. u = −1 … 1 entlang der Achse. */
function kanten(form: Form, cy: number, r: number, b: number) {
  return (u: number): [number, number] => {
    if (form === 'krumm') { const o = b * (1 - u * u); return [cy - r + o, cy + r + o]; }
    const rr = form === 'tonne' ? r + (b / 2) * (1 - u * u) : r + (b / 2) * u * u;
    return [cy - rr, cy + rr];
  };
}
/** Hülle (oben, unten) zur Form. */
const huelleY = (form: Form, cy: number, r: number, b: number): [number, number] =>
  form === 'krumm' ? [cy - r, cy + r + b] : [cy - r - b / 2, cy + r + b / 2];

/** Welle mit übertriebenem Formfehler in der idealen Hülle (gestrichelt). Optional Pfeilhöhe f der Krümmung. */
export function huelleDeutung(o: { form: Form; huelle: string; lp: string; f?: boolean }): S {
  const s = blatt(290, 'Welle mit Formfehler in der Hülle');
  const cy = 145, r = 50, b = 18, xa = 130, xb = 510, cx = (xa + xb) / 2, hl = (xb - xa) / 2;
  const k = kanten(o.form, cy, r, b);
  const n = 40, oben: number[][] = [], unten: number[][] = [];
  for (let i = 0; i <= n; i++) { const u = -1 + (2 * i) / n, [yo, yu] = k(u); oben.push([cx + u * hl, yo]); unten.push([cx + u * hl, yu]); }
  poly(s, [...oben, ...unten.reverse()]);
  const [ho, hu] = huelleY(o.form, cy, r, b);
  s.append(el('rect', { x: xa - 12, y: ho, width: xb - xa + 24, height: hu - ho, fill: 'none', stroke: C.L, 'stroke-width': 2.2, 'stroke-dasharray': '9 6' }));
  if (o.f) txt(s, xa - 12, ho - 14, o.huelle, { 'font-size': FS, fill: C.L, 'font-weight': 600 });
  else txt(s, cx, ho - 14, o.huelle, { 'font-size': FS, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  // Zweipunktmasse an zwei Stellen
  for (const u of [-0.55, 0.45]) {
    const x = cx + u * hl, [yo, yu] = k(u);
    pfeilV(s, x, yo, yu);
    txt(s, x + 8, (yo + yu) / 2 + 7, 'LP', { 'font-size': FS, fill: C.INK, 'font-weight': 600 });
  }
  txt(s, cx, hu + 32, o.lp, { 'font-size': FS, 'text-anchor': 'middle', fill: C.INK });
  if (o.f && o.form === 'krumm') {
    // Pfeilhöhe der Krümmung: Oberkante Mitte gegenüber Oberkante an den Enden
    const xf = cx;
    line(s, xb - 40, cy - r, xf + 30, cy - r, { stroke: C.L, 'stroke-dasharray': '4 3' });
    line(s, xf, cy - r - 18, xf, cy - r, { stroke: C.L, 'marker-end': ref(s, 'D') });
    line(s, xf, cy - r + b + 34, xf, cy - r + b, { stroke: C.L, 'marker-end': ref(s, 'D') });
    txt(s, xf + 8, cy - r + b + 30, 'f', { 'font-size': 22, fill: C.L, 'font-weight': 700, 'font-style': 'italic' });
  }
  return s;
}

/** Zwei Prüfmittel nebeneinander. Welle: 1 Messschieber, 2 Lehrring. Bohrung: 1 Messschieber innen, 2 Grenzlehrdorn (Gutseite). */
export function pruefmittel(art: 'welle' | 'bohrung'): S {
  const s = blatt(320, art === 'welle' ? 'Welle: Messschieber und Lehrring' : 'Bohrung: Messschieber und Grenzlehrdorn');
  line(s, 320, 20, 320, 300, { stroke: '#c5ccd4' });
  nummer(s, 30, 32, '1');
  txt(s, 52, 39, art === 'welle' ? 'Messschieber' : 'Messschieber, innen', { 'font-size': FS, 'font-weight': 600 });
  nummer(s, 350, 32, '2');
  txt(s, 372, 39, art === 'welle' ? 'Lehrring' : 'Grenzlehrdorn', { 'font-size': FS, 'font-weight': 600 });
  if (art === 'welle') {
    // 1: Stirnansicht der Welle zwischen den Messschnäbeln
    const cx = 190, cy = 175, r = 55;
    s.append(el('circle', { cx, cy, r, fill: FILL, stroke: C.INK, 'stroke-width': LB.breit }));
    mittellinie(s, cx - r - 10, cy, cx + r + 10, cy);
    mittellinie(s, cx, cy - r - 10, cx, cy + r + 10);
    rect(s, 40, 70, 24, 210, GRIFF, 1.4);
    poly(s, [[64, cy - r - 16], [270, cy - r - 16], [270, cy - r], [64, cy - r]], GRIFF, 1.4);
    poly(s, [[64, cy + r], [270, cy + r], [270, cy + r + 16], [64, cy + r + 16]], GRIFF, 1.4);
    punkt(s, cx, cy - r); punkt(s, cx, cy + r);
    txt(s, 175, 298, 'berührt an 2 Punkten', { 'font-size': FS, 'text-anchor': 'middle', fill: ROT });
    // 2: Lehrring über der Welle (Längsschnitt des Rings)
    const y0 = 150, y1 = 210;
    rect(s, 345, y0, 280, y1 - y0);
    mittellinie(s, 335, (y0 + y1) / 2, 635, (y0 + y1) / 2);
    schraffur(s, 470, y0 - 52, 42, 50);
    schraffur(s, 470, y1 + 2, 42, 50);
    line(s, 525, 82, 590, 82, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    txt(s, 490, 298, 'über die ganze Länge', { 'font-size': FS, 'text-anchor': 'middle', fill: C.V });
  } else {
    // 1: Stirnansicht der Platte mit Bohrung, Innenmessschnäbel waagrecht
    const cx = 175, cy = 172, r = 62;
    rect(s, 70, 70, 210, 205);
    s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
    mittellinie(s, cx - r - 12, cy, cx + r + 12, cy);
    mittellinie(s, cx, cy - r - 12, cx, cy + r + 12);
    poly(s, [[cx - r, cy - 6], [cx - r + 22, cy - 24], [cx - 12, cy - 24], [cx - 12, cy - 6]], GRIFF, 1.4);
    poly(s, [[cx + r, cy - 6], [cx + r - 22, cy - 24], [cx + 12, cy - 24], [cx + 12, cy - 6]], GRIFF, 1.4);
    punkt(s, cx - r, cy - 6); punkt(s, cx + r, cy - 6);
    txt(s, 175, 302, 'berührt an 2 Punkten', { 'font-size': FS, 'text-anchor': 'middle', fill: ROT });
    // 2: Grenzlehrdorn, Gutseite in der Bohrung (Platte im Schnitt)
    const y0 = 145, y1 = 205, xp = 430, xq = 610;
    schraffur(s, xp, 75, xq - xp, y0 - 75);
    schraffur(s, xp, y1, xq - xp, 270 - y1);
    rect(s, 340, 158, 58, 34, GRIFF, 1.4);
    rect(s, 398, y0 + 1, 170, y1 - y0 - 2);
    // Rechts ist die Bohrung leer: Kante an der Stirnseite (TB S. 74)
    line(s, xq, y0, xq, y1, { 'stroke-width': LB.breit });
    mittellinie(s, 332, (y0 + y1) / 2, 625, (y0 + y1) / 2);
    txt(s, 480, 302, 'Gutseite, ganze Länge', { 'font-size': FS, 'text-anchor': 'middle', fill: C.V });
  }
  return s;
}

/** Krumme Welle: 1 Grenzrachenlehre (Gutseite) geht drüber, 2 Lehrring klemmt. */
export function taylor(): S {
  const s = blatt(300, 'Krumme Welle: Rachenlehre und Lehrring');
  const cy = 150, r = 36, b = 26, xa = 70, xb = 560, cx = (xa + xb) / 2, hl = (xb - xa) / 2;
  const k = kanten('krumm', cy, r, b);
  const n = 40, oben: number[][] = [], unten: number[][] = [];
  for (let i = 0; i <= n; i++) { const u = -1 + (2 * i) / n, [yo, yu] = k(u); oben.push([cx + u * hl, yo]); unten.push([cx + u * hl, yu]); }
  poly(s, [...oben, ...unten.reverse()]);
  // 1: Rachenlehre, Gutseite: zwei Prüfbacken berühren oben und unten
  const xr = 190, [ro, ru] = k((xr - cx) / hl);
  poly(s, [[xr - 16, ro - 58], [xr + 16, ro - 58], [xr + 16, ro], [xr - 16, ro]], GRIFF, 1.4);
  poly(s, [[xr - 16, ru], [xr + 16, ru], [xr + 16, ru + 58], [xr - 16, ru + 58]], GRIFF, 1.4);
  nummer(s, xr - 42, ro - 34, '1');
  txt(s, xr, ru + 86, 'geht drüber', { 'font-size': FS, 'text-anchor': 'middle', fill: C.M, 'font-weight': 600 });
  // 2: Lehrring am rechten Ende, klemmt an der Krümmung
  const xl = 530, yo = cy - r - 2, yu = cy + r + 2;
  schraffur(s, xl, yo - 44, 34, 44);
  schraffur(s, xl, yu, 34, 44);
  line(s, xl - 8, 70, xl - 70, 70, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  nummer(s, xl + 60, yo - 22, '2');
  // Stelle, an der der Ring anstösst
  const xs = 430, [, su] = k((xs - cx) / hl);
  line(s, xs - 14, su + 4, xs + 14, su + 32, { stroke: ROT, 'stroke-width': 3 });
  line(s, xs + 14, su + 4, xs - 14, su + 32, { stroke: ROT, 'stroke-width': 3 });
  txt(s, xs + 40, 268, 'klemmt', { 'font-size': FS, 'text-anchor': 'middle', fill: ROT, 'font-weight': 600 });
  return s;
}

/** Welle mit vier Messstellen, Spezifikation und Tabelle der Zweipunktmasse. */
export function protokoll(teile: string[], werte: string[], lehre: string): S {
  const s = blatt(300, 'Prüfprotokoll einer Welle');
  spez(s, 320, 36, teile, { fs: 21 });
  const y0 = 58, y1 = 108, xa = 130, xb = 510;
  rect(s, xa, y0, xb - xa, y1 - y0);
  mittellinie(s, xa - 14, (y0 + y1) / 2, xb + 14, (y0 + y1) / 2);
  const xs = [175, 270, 370, 465];
  xs.forEach((x, i) => {
    line(s, x, y0 - 4, x, y1 + 4, { stroke: C.L, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' });
    nummer(s, x, y1 + 22, String(i + 1));
  });
  // Tabelle
  const ty = 150, zh = 38, w0 = 196, w = 104, x0 = (640 - w0 - 4 * w) / 2;
  const zeile = (y: number, kopf: string, zellen: string[], fett: boolean) => {
    s.append(el('rect', { x: x0, y, width: w0, height: zh, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 1 }));
    txt(s, x0 + 10, y + 26, kopf, { 'font-size': FS, 'font-weight': 600 });
    zellen.forEach((z, i) => {
      s.append(el('rect', { x: x0 + w0 + i * w, y, width: w, height: zh, fill: fett ? '#eef2f7' : '#fff', stroke: C.INK, 'stroke-width': 1 }));
      txt(s, x0 + w0 + i * w + w / 2, y + 26, z, { 'font-size': FS, 'text-anchor': 'middle', fill: fett ? C.INK : C.L, 'font-weight': fett ? 600 : 400 });
    });
  };
  zeile(ty, 'Messstelle', ['1', '2', '3', '4'], true);
  zeile(ty + zh, 'Zweipunkt (mm)', werte, false);
  txt(s, 320, ty + 2 * zh + 44, lehre, { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600 });
  return s;
}
