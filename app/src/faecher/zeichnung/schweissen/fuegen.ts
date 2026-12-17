// Klebe-, Falz- und Druckfügeverbindungen (Tabellenbuch S. 130, DIN EN ISO 15785), neu 04.12.2026.
// Heilige Bibliothek: Namen, Symbole und Zeichnungsangaben wie im Buch. Eigene Zeichnungen.
import { C, blatt, el, strichpunkt, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
export type Fuege = 'flaeche' | 'schraeg' | 'falz' | 'druck';

/** Nahtart/Symbol wie im Buch (Spalte «Nahtart/Symbol») und Verbindungsart. */
export const FUEGE: Record<Fuege, { name: string; zeilen: string[]; art: string }> = {
  flaeche: { name: 'Flächennaht', zeilen: ['Flächennaht'], art: 'Klebeverbindung' },
  schraeg: { name: 'Schrägnaht', zeilen: ['Schrägnaht'], art: 'Klebeverbindung' },
  falz: { name: 'Falznaht', zeilen: ['Falznaht'], art: 'Falzverbindung' },
  druck: { name: 'Druckfügeverbindung', zeilen: ['Druckfüge-', 'verbindung'], art: 'Druckfügeverbindung' },
};

/** Symbolgeometrie in Einheiten, y nach unten, Grundlinie (Bezugslinie) bei y = 0. */
const GEO: Record<Fuege, string> = {
  flaeche: 'M-4,-2.6 H4 M-4,-5.6 H4',
  schraeg: 'M-5.5,-0.8 L1.5,-5.6 M-1.5,-0.8 L5.5,-5.6',
  falz: 'M-1.8,-7.7 H2.2 A2.4,2.4 0 0 1 2.2,-2.9 H-1.8 M1.6,-5.3 H-2.2 A2.4,2.4 0 0 0 -2.2,-0.5 H1.6',
  druck: 'M-4.1,-4.9 H-1.3 L-4.3,-0.5 H4.3 L1.3,-4.9 H3.9',
};
const BREITE: Record<Fuege, number> = { flaeche: 4, schraeg: 5.5, falz: 4.6, druck: 4.3 };

/** Symbol mit Grundlinie bei (x, y), u = Grösse einer Einheit. */
export function fuegeSymbol(s: S, art: Fuege, x: number, y: number, u = 3, w = 2) {
  s.append(el('path', {
    d: GEO[art], transform: `translate(${x} ${y}) scale(${u})`, fill: 'none', stroke: C.INK, 'stroke-width': w,
    'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
  }));
}

const K = 1.8;
const linie = (s: S, x1: number, y1: number, x2: number, y2: number, o: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': K, ...o }));
const rect = (s: S, x: number, y: number, w: number, h: number, fill = '#fff') =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': K }));
const spitze = (s: S, x: number, y: number, ang: number, farbe: string, la = 11, wa = 3.6) => {
  const bx = x - la * Math.cos(ang), by = y - la * Math.sin(ang);
  s.append(el('polygon', { points: `${x},${y} ${bx - wa * Math.sin(ang)},${by + wa * Math.cos(ang)} ${bx + wa * Math.sin(ang)},${by - wa * Math.cos(ang)}`, fill: farbe }));
};
function schraffur(s: S, id: string, winkel: number): string {
  const full = `${s.getAttribute('data-mid')}${id}`;
  if (!s.querySelector(`#${full}`))
    s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: 8, height: 8, patternTransform: `rotate(${winkel})` },
      el('rect', { width: 8, height: 8, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: C.INK, 'stroke-width': 0.9 })));
  return `url(#${full})`;
}

/** Waagrechtes Mass (blau). ya = Ende der Hilfslinien am Teil. aussen: Pfeile von aussen (enges Mass). */
function massH(s: S, x1: number, x2: number, y: number, ya: number, t: string, aussen = false) {
  const st = { stroke: C.L, 'stroke-width': 1.1 };
  for (const x of [x1, x2]) s.append(el('line', { x1: x, y1: ya, x2: x, y2: y - 6, ...st }));
  if (aussen) {
    s.append(el('line', { x1: x1 - 30, y1: y, x2: x2 + 30, y2: y, ...st }));
    spitze(s, x1, y, 0, C.L); spitze(s, x2, y, Math.PI, C.L);
  } else {
    s.append(el('line', { x1, y1: y, x2, y2: y, ...st }));
    spitze(s, x1, y, Math.PI, C.L); spitze(s, x2, y, 0, C.L);
  }
  txt(s, (x1 + x2) / 2, y - 7, t, { 'text-anchor': 'middle', 'font-size': 21, fill: C.L, 'font-weight': 600 });
}
/** Senkrechtes Mass rechts am Teil, Pfeile von aussen (dünne Bleche). xa = Anfang der Hilfslinien. */
function massV(s: S, x: number, y1: number, y2: number, xa: number, t: string) {
  const st = { stroke: C.L, 'stroke-width': 1.1 };
  for (const y of [y1, y2]) s.append(el('line', { x1: xa, y1: y, x2: x + 8, y2: y, ...st }));
  s.append(el('line', { x1: x, y1: y1 - 28, x2: x, y2: y2 + 28, ...st }));
  spitze(s, x, y1, Math.PI / 2, C.L); spitze(s, x, y2, -Math.PI / 2, C.L);
  txt(s, x + 10, (y1 + y2) / 2 + 7, t, { 'font-size': 21, fill: C.L, 'font-weight': 600 });
}
/** Pfeillinie mit Bezugs-Volllinie und Angabe «Text + Symbol» rechts vom Knick. */
function angabe(s: S, art: Fuege, knick: [number, number], ziel: [number, number], text: string, L: number) {
  const [kx, ky] = knick, [zx, zy] = ziel;
  linie(s, kx, ky, zx, zy, { 'stroke-width': 1.6 });
  spitze(s, zx, zy, Math.atan2(zy - ky, zx - kx), C.INK, 15, 5);
  linie(s, kx, ky, kx + L, ky, { 'stroke-width': 1.6 });
  const tw = text ? text.length * 11.5 : 0;
  if (text) txt(s, kx + 10, ky - 6, text, { 'font-size': 22, fill: C.INK });
  fuegeSymbol(s, art, kx + 14 + tw + BREITE[art] * 3.2, ky - 2, 3.2, 1.8);
}

/** Eine Zeile der Buchtabelle: links Nahtart und Symbol, rechts Bedeutung (oben) und Zeichnungsangabe (unten). */
export function fuegeBild(art: Fuege, o: { name?: boolean; masse?: boolean } = {}): S {
  const s = blatt(350, `${FUEGE[art].name}: Symbol, Bedeutung und Zeichnungsangabe`);
  const zeigeName = o.name ?? true, M = o.masse ?? true;
  // Spalten wie im Buch
  s.append(el('line', { x1: 190, y1: 14, x2: 190, y2: 336, stroke: '#c9d1da', 'stroke-width': 1.2 }));
  if (zeigeName) FUEGE[art].zeilen.forEach((z, i) => txt(s, 95, 70 + i * 26, z, { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700 }));
  else txt(s, 95, 80, '?', { 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 700, fill: C.L });
  fuegeSymbol(s, art, 95, 225, 8.5, 3.4);
  const grau = { 'font-size': 17, fill: C.GRAU };
  txt(s, 210, 30, 'Bedeutung', grau);
  txt(s, 210, 196, 'Zeichnungsangabe', grau);
  const ys = 225; // Oberkante der Ansicht von oben

  if (art === 'flaeche') {
    rect(s, 250, 80, 190, 16);
    rect(s, 320, 96, 230, 16);
    if (M) { massH(s, 320, 440, 56, 78, '20'); massV(s, 590, 80, 112, 444, '5'); }
    rect(s, 250, ys, 300, 90);
    linie(s, 440, ys, 440, ys + 90);
    linie(s, 320, ys + 8, 320, ys + 82, { 'stroke-width': 1.3, 'stroke-dasharray': '10 6' });
    angabe(s, art, [470, 205], [442, 270], M ? '5×20' : '', 120);
  } else if (art === 'schraeg') {
    rect(s, 250, 85, 300, 22);
    linie(s, 375, 107, 415, 85);
    rect(s, 250, ys, 300, 90);
    linie(s, 395, ys, 395, ys + 90);
    // kurze Bezugslinie links der Naht, Pfeil von links oben
    linie(s, 300, 252, 393, 290, { 'stroke-width': 1.6 });
    spitze(s, 393, 290, Math.atan2(38, 93), C.INK, 15, 5);
    linie(s, 300, 252, 378, 252, { 'stroke-width': 1.6 });
    fuegeSymbol(s, art, 352, 250, 2.8, 1.8);
  } else if (art === 'falz') {
    // Blech als Band: dunkle Kontur, weiss gefüllt
    const band = (d: string) => {
      s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 9, 'stroke-linejoin': 'round' }));
      s.append(el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linejoin': 'round' }));
    };
    band('M250,84 H420 A14,14 0 0 1 420,112 H380');
    band('M550,126 H372 A14,14 0 0 1 372,98 H408');
    if (M) { massH(s, 354, 438, 54, 78, '7', true); massV(s, 590, 80, 130, 556, '6'); }
    rect(s, 250, ys, 300, 90);
    linie(s, 438, ys, 438, ys + 90);
    angabe(s, art, [475, 205], [440, 268], M ? '6×7' : '', 120);
  } else {
    const sch1 = schraffur(s, 'f1', 45), sch2 = schraffur(s, 'f2', -45);
    const poly = (pts: number[][], fill: string) =>
      s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }));
    // Oberes Blech (mit Napf und Stempelabdruck Ø5), unteres Blech dünner
    poly([[250, 84], [450, 84], [450, 106], [490, 106], [490, 84], [550, 84], [550, 104], [508, 104], [498, 116], [442, 116], [432, 104], [250, 104]], sch1);
    poly([[250, 104], [432, 104], [442, 116], [498, 116], [508, 104], [550, 104], [550, 114], [512, 114], [502, 128], [438, 128], [428, 114], [250, 114]], sch2);
    for (const x of [300, 470]) linie(s, x, 72, x, 140, { 'stroke-width': 1, 'stroke-dasharray': strichpunkt(68) });
    if (M) { massH(s, 450, 490, 52, 80, 'Ø5', true); massV(s, 590, 84, 114, 556, '4'); }
    rect(s, 250, ys, 300, 90);
    linie(s, 270, ys + 45, 530, ys + 45, { 'stroke-width': 1, 'stroke-dasharray': strichpunkt(260) });
    for (const x of [300, 470]) {
      s.append(el('circle', { cx: x, cy: ys + 45, r: 18, fill: 'none', stroke: C.INK, 'stroke-width': K }));
      linie(s, x, ys + 20, x, ys + 70, { 'stroke-width': 1, 'stroke-dasharray': strichpunkt(50) });
    }
    angabe(s, art, [495, 205], [474, ys + 28], M ? '5×4' : '', 105);
  }
  return s;
}

/** Alle vier Symbole nebeneinander, mit Namen oder mit Buchstaben A–D. */
export function fuegeTafel(o: { reihe?: Fuege[]; namen?: boolean } = {}): S {
  const reihe = o.reihe ?? (['flaeche', 'schraeg', 'falz', 'druck'] as Fuege[]);
  const s = blatt(200, 'Symbole für Klebe-, Falz- und Druckfügeverbindungen');
  reihe.forEach((a, i) => {
    const x = 85 + i * 157;
    s.append(el('rect', { x: x - 70, y: 16, width: 140, height: 168, rx: 10, fill: '#f6f8fb', stroke: '#c9d1da' }));
    fuegeSymbol(s, a, x, 112, 7, 3);
    if (o.namen ?? true) FUEGE[a].zeilen.forEach((z, j) => txt(s, x, 148 + j * 22, z, { 'text-anchor': 'middle', 'font-size': z.length > 10 ? 17 : 19, 'font-weight': 600 }));
    else txt(s, x, 162, 'ABCD'[i], { 'text-anchor': 'middle', 'font-size': 24, 'font-weight': 700, fill: C.L });
  });
  return s;
}
