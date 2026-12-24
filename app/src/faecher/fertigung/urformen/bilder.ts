// Bilder zum Kapitel «Urformen und additive Fertigung» (Paket P46, 12.12.2026). Eigene Zeichnungen, keine Buchbilder.
// Weiss (blatt): Sandform, Gussfehler, Masse, Diagramme, Kräfte. Blueprint (bpBlatt): Maschinen und Abläufe (Extruder, Spritzgiessmaschine, Druckgiessen, 3D-Druck).
// Farben: Längen blau (C.L), Kräfte magenta (C.F), Zeit und Bewegung orange (C.V).
import { blatt, C, el, gross, kraft, line, massH, massV, ref, txt, strichpunkt } from '../../../core/draw/svg';
import { freieLage } from '../../mathe/lage';
import { fmt } from '../../../core/zahl';
import { BP, bpBlatt, e, glanz, hilfslinie, mass, metall, strahl, titel, url } from '../../../core/draw/blueprint';

type S = SVGSVGElement;
const SAND = '#ead9ad';
const SANDPUNKT = '#b89c5e';
const KERN = '#c99a5b';
const GUSS = '#8f99a6';
const HOLZ = '#f3d98b';

const rect = (s: S, x: number, y: number, w: number, h: number, fill: string, a: Record<string, string | number> = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 1.6, ...a }));
const poly = (s: S, pts: [number, number][], fill: string, a: Record<string, string | number> = {}) =>
  s.append(el('polygon', { points: pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': 1.6, ...a }));
const pfad = (s: S, d: string, a: Record<string, string | number> = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 1.6, ...a }));

/** Sandkörner als Punkte in einem Rechteck (fest verteilt, keine Zufallszahlen). */
function koerner(s: S, x: number, y: number, w: number, h: number) {
  const g = el('g', { fill: SANDPUNKT });
  for (let i = 0; i < (w * h) / 450; i++) {
    const px = x + ((i * 37.3) % w), py = y + ((i * 23.7 + (i % 7) * 11) % h);
    g.append(el('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: 1.3 }));
  }
  s.append(g);
}

/** Blueprint: kleine Schriften auf 18 anheben (Handy 390 px: mindestens 9 px). */
function bpGross(s: S, min = 18): S {
  s.querySelectorAll('text').forEach((t) => { if (Number(t.getAttribute('font-size') ?? 0) < min) t.setAttribute('font-size', String(min)); });
  return s;
}

/** Nummer im Kreis mit Hinweislinie zum Punkt (x, y). */
function nummer(s: S, n: string, x: number, y: number, tx: number, ty: number) {
  line(s, tx, ty, x, y, { stroke: C.INK, 'stroke-width': 1.2 });
  s.append(el('circle', { cx: x, cy: y, r: 3.5, fill: C.INK }));
  s.append(el('circle', { cx: tx, cy: ty, r: 16, fill: 'white', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, tx, ty + 6, n, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 17 });
}
/** Name mit Hinweislinie. */
function name(s: S, t: string, x: number, y: number, tx: number, ty: number, anker: 'start' | 'end' | 'middle' = 'start') {
  // Hinweislinie beginnt über (unter) dem Wort, wenn sie sonst durch die Buchstaben ginge
  const quer = anker === 'middle' || (anker === 'start' ? x > tx : x < tx);
  line(s, tx, quer ? (y < ty ? ty - 18 : ty + 6) : ty - 5, x, y, { stroke: C.INK, 'stroke-width': 1.1 });
  s.append(el('circle', { cx: x, cy: y, r: 3, fill: C.INK }));
  txt(s, anker === 'start' ? tx + 4 : anker === 'end' ? tx - 4 : tx, ty, t, { 'text-anchor': anker, 'font-size': 17 });
}

// ======================= Hauptgruppen =======================

export const HAUPTGRUPPEN = ['Urformen', 'Umformen', 'Trennen', 'Fügen', 'Beschichten', 'Stoffeigenschaft ändern'] as const;

/** Sechs Hauptgruppen der Fertigungsverfahren als Kästchen (FK S. 96). `hervor` = Index der markierten Gruppe, `ohne` = Namen weglassen (nur Nummern). */
export function hauptgruppen(o: { hervor?: number; ohne?: boolean } = {}): S {
  const s = blatt(300, 'Hauptgruppen der Fertigungsverfahren');
  txt(s, 320, 36, 'Fertigungsverfahren: 6 Hauptgruppen', { 'text-anchor': 'middle', 'font-weight': 700 });
  HAUPTGRUPPEN.forEach((g, i) => {
    const x = 20 + (i % 3) * 205, y = 60 + Math.floor(i / 3) * 115;
    const an = o.hervor === i;
    rect(s, x, y, 190, 95, an ? '#ffe7cc' : '#f2f4f7', { rx: 8, stroke: an ? C.V : C.INK, 'stroke-width': an ? 3 : 1.6 });
    txt(s, x + 14, y + 30, `${i + 1}`, { 'font-weight': 700, 'font-size': 20, fill: C.GRAU });
    if (!o.ohne) {
      const teile = g === 'Stoffeigenschaft ändern' ? ['Stoffeigen-', 'schaft ändern'] : [g];
      teile.forEach((t, k) => txt(s, x + 95, y + 55 + k * 22 - (teile.length - 1) * 11, t, { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': 18 }));
    }
  });
  return gross(s, 18);
}

// ======================= Sandform =======================

export const FORMTEILE = ['Einguss', 'Anschnitt', 'Speiser', 'Kern', 'Kernlager', 'Oberkasten', 'Unterkasten'] as const;
export interface SandformOpt { nummern?: boolean; namen?: boolean; gegossen?: boolean; ohneSpeiser?: boolean; titel?: string }

/** Zweiteilige Sandform im Schnitt: Ober- und Unterkasten, Hohlraum für eine Buchse, liegender Kern, Einguss mit Lauf und Anschnitt, Speiser. */
export function sandform(o: SandformOpt = {}): S {
  const s = blatt(470, o.titel ?? 'Sandform im Schnitt');
  const X0 = 40, X1 = 600, Y0 = 70, YT = 230, Y1 = 390;
  // Formkästen (Rahmen aus Stahl)
  rect(s, X0 - 10, Y0, 10, YT - Y0, '#9aa3ad'); rect(s, X1, Y0, 10, YT - Y0, '#9aa3ad');
  rect(s, X0 - 10, YT, 10, Y1 - YT, '#7d8792'); rect(s, X1, YT, 10, Y1 - YT, '#7d8792');
  rect(s, X0, Y0, X1 - X0, Y1 - Y0, SAND, { stroke: 'none' });
  koerner(s, X0, Y0, X1 - X0, Y1 - Y0);
  const hohl = o.gegossen ? GUSS : 'white';
  // Hohlraum (Buchse): x 200 … 470, y 165 … 295
  const hx0 = 200, hx1 = 470, hy0 = 165, hy1 = 295;
  rect(s, hx0, hy0, hx1 - hx0, hy1 - hy0, hohl);
  // Einguss (Trichter + Kanal), Lauf in der Teilungsebene, Anschnitt zum Hohlraum
  poly(s, [[88, Y0], [142, Y0], [124, Y0 + 30], [106, Y0 + 30]], hohl);
  rect(s, 106, Y0 + 30, 18, 118 - 30, hohl);
  rect(s, 106, Y0 + 98, hx0 - 106 + 1, 22, hohl);
  // Speiser über dem Hohlraum
  if (!o.ohneSpeiser) rect(s, 380, Y0, 56, hy0 - Y0 + 1, hohl);
  // Kern mit Kernmarken in den Kernlagern
  rect(s, 150, 205, 370, 50, KERN);
  koerner(s, 150, 205, 370, 50);
  // Teilungsebene
  line(s, X0 - 22, YT, X1 + 22, YT, { stroke: C.V, 'stroke-width': 1.6, 'stroke-dasharray': '10 5' });
  txt(s, X0 + 8, YT - 8, 'T', { fill: C.V, 'font-weight': 700 });
  rect(s, X0, Y0, X1 - X0, Y1 - Y0, 'none');
  const pkt = {
    Einguss: [115, Y0 + 60], Anschnitt: [hx0 - 12, Y0 + 109], Speiser: [408, 120], Kern: [330, 230], Kernlager: [170, 230],
    Oberkasten: [560, 110], Unterkasten: [560, 350],
  } as Record<(typeof FORMTEILE)[number], [number, number]>;
  if (o.nummern) {
    const ziel: [number, number][] = [[70, 40], [150, 430], [480, 40], [330, 430], [70, 430], [600, 40], [600, 430]];
    FORMTEILE.forEach((t, i) => nummer(s, String(i + 1), pkt[t][0], pkt[t][1], ziel[i][0], ziel[i][1]));
  } else if (o.namen !== false) {
    name(s, 'Einguss', pkt.Einguss[0], pkt.Einguss[1], 24, 40, 'start');
    name(s, 'Speiser', pkt.Speiser[0], pkt.Speiser[1], 470, 40, 'start');
    name(s, 'Anschnitt', pkt.Anschnitt[0], pkt.Anschnitt[1], 70, 430, 'start');
    name(s, 'Kern', pkt.Kern[0], pkt.Kern[1], 330, 430, 'middle');
    name(s, 'Kernlager', 505, 230, 520, 430, 'start');
    txt(s, 590, 95, 'Oberkasten', { 'text-anchor': 'end', 'font-size': 17 });
    txt(s, 350, 378, 'Unterkasten', { 'text-anchor': 'start', 'font-size': 17 });
  }
  return gross(s, 18);
}

// ======================= Modell und Schwindung =======================

/** Modell (bzw. Formhohlraum) und fertiges Werkstück übereinander, mit l_1 und l. */
export function modell(o: { l1?: string; l?: string; S?: string; kunst?: boolean } = {}): S {
  const s = blatt(330, o.kunst ? 'Formhohlraum und Formteil' : 'Modell und Gussstück');
  const x0 = 90, w1 = 460, w = 420;
  rect(s, x0, 60, w1, 70, o.kunst ? '#dbe8f5' : HOLZ);
  txt(s, x0 + w1 / 2, 102, o.kunst ? 'Formhohlraum (Werkzeug)' : 'Modell (Holz)', { 'text-anchor': 'middle', 'font-weight': 600 });
  rect(s, x0, 190, w, 70, GUSS);
  txt(s, x0 + w / 2, 232, o.kunst ? 'Formteil nach 16 h' : 'Gussstück, kalt', { 'text-anchor': 'middle', 'font-weight': 600, fill: 'white' });
  line(s, x0 + w, 130, x0 + w, 190, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  line(s, x0 + w1, 130, x0 + w1, 190, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  massH(s, x0, x0 + w1, 36, o.l1 ?? 'l_1', 60);
  massH(s, x0, x0 + w, 298, o.l ?? 'l', 260);
  if (o.S) txt(s, x0 + w1 + 8, 168, o.S, { fill: C.V, 'font-weight': 700 });
  return gross(s, 18);
}

/** Modell in der Form mit Formschräge T an der Aushebefläche (Höhe H). */
export function formschraege(o: { H?: string; T?: string } = {}): S {
  const s = blatt(330, 'Formschräge');
  rect(s, 60, 70, 520, 200, SAND, { stroke: 'none' });
  koerner(s, 60, 70, 520, 200);
  // Modell: Trapez, oben schmaler (Aushebeseite oben)
  poly(s, [[200, 110], [440, 110], [470, 270], [170, 270]], HOLZ);
  rect(s, 60, 70, 520, 200, 'none');
  line(s, 440, 110, 440, 270, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  geschwPfeil(s, 320, 140, 320, 40);
  txt(s, 335, 56, 'ausheben', { fill: C.V, 'font-weight': 600 });
  massV(s, 110, 270, 610, o.H ?? 'H', 470);
  massH(s, 440, 470, 305, o.T ?? 'T', 270, 270, { aussen: true });
  return gross(s, 18);
}
function geschwPfeil(s: S, x1: number, y1: number, x2: number, y2: number) {
  line(s, x1, y1, x2, y2, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
}

/** Rohgussteil um das Fertigteil: R = F + 2 · RMA + T/2. */
export function rohguss(o: { F?: string; RMA?: string; R?: string } = {}): S {
  const s = blatt(330, 'Rohgussmass');
  rect(s, 120, 80, 400, 160, GUSS);
  rect(s, 160, 110, 320, 100, '#d4dbe3', { 'stroke-dasharray': '8 4' });
  txt(s, 320, 168, 'Fertigteil', { 'text-anchor': 'middle', 'font-weight': 600 });
  txt(s, 320, 232, 'Rohgussstück', { 'text-anchor': 'middle', 'font-weight': 600, fill: 'white' });
  massH(s, 120, 520, 40, o.R ?? 'R', 80);
  massH(s, 160, 480, 285, o.F ?? 'F', 210);
  massH(s, 120, 160, 285, '', 240, 210);
  massH(s, 480, 520, 285, '', 210, 240);
  txt(s, 140, 318, o.RMA ?? 'RMA', { 'text-anchor': 'middle', fill: C.L, 'font-size': 15 });
  txt(s, 500, 318, o.RMA ?? 'RMA', { 'text-anchor': 'middle', fill: C.L, 'font-size': 15 });
  return gross(s, 18);
}


/** Holzmodell einer Lagerplatte, farbig nach TB S. 175: Grundfarbe, gestreifte Bearbeitungsfläche, schwarze Kernmarken. */
export function modellFarben(grund: string, streifen: string): S {
  const FARBE: Record<string, string> = { blau: '#1f8fd6', violett: '#9c1f8a', rot: '#e03a2f', grau: '#cfd3d8', gelb: '#f2d81b', grün: '#4aa35a' };
  const s = blatt(300, 'Modell mit Farbkennzeichnung');
  const g = FARBE[grund] ?? '#cccccc', st = streifen.startsWith('rot') ? FARBE.rot : FARBE.gelb;
  rect(s, 140, 120, 360, 110, g);
  // gestreifte Fläche oben (wird bearbeitet)
  for (let i = 0; i < 9; i++) rect(s, 140 + i * 40, 100, 40, 20, i % 2 ? 'white' : st, { 'stroke-width': 1 });
  // Kernmarken links und rechts
  rect(s, 90, 155, 50, 40, '#111'); rect(s, 500, 155, 50, 40, '#111');
  name(s, 'Kernmarke', 110, 190, 90, 270, 'middle');
  name(s, 'Grundfarbe', 360, 200, 420, 270, 'start');
  return gross(s, 18);
}

/** Feingiessen: Modelltraube aus Wachs mit Keramikschale (Schnitt). */
export function traube(): S {
  const s = blatt(360, 'Modelltraube');
  const sch = '#d9d2c3';
  poly(s, [[270, 40], [370, 40], [340, 90], [300, 90]], sch);
  poly(s, [[285, 48], [355, 48], [332, 84], [308, 84]], '#f6e7a6');
  rect(s, 300, 90, 40, 240, sch); rect(s, 308, 84, 24, 238, '#f6e7a6', { stroke: 'none' });
  [[130, 140], [130, 240], [370, 140], [370, 240]].forEach(([x, y]) => {
    const links = x < 320;
    rect(s, links ? x - 6 : 334, y + 14, links ? 306 - x + 6 : x + 54 - 334, 12, '#f6e7a6');
    poly(s, links ? [[x - 90, y], [x, y + 8], [x, y + 32], [x - 90, y + 40]] : [[x + 140, y], [x + 50, y + 8], [x + 50, y + 32], [x + 140, y + 40]], '#f6e7a6', { stroke: '#8a7a5a', 'stroke-width': 6 });
  });
  name(s, 'Wachsmodell', 80, 160, 20, 330, 'start');
  name(s, 'Keramikschale', 516, 141, 500, 330, 'middle');
  name(s, 'Einguss', 290, 52, 180, 30, 'end');
  return gross(s, 18);
}

// ======================= Gussfehler =======================

export const FEHLER = ['Lunker', 'Gasblasen', 'Versetzter Guss', 'Schülpe', 'Spannungsriss', 'Schlackeneinschluss'] as const;
export type FehlerArt = (typeof FEHLER)[number];

/** Gussstück im Schnitt (dicke Nabe, dünner Steg) mit einem Gussfehler. Ohne `art`: fehlerfrei. */
export function gussfehler(art?: FehlerArt, o: { name?: boolean } = {}): S {
  const s = blatt(330, 'Gussstück im Schnitt');
  const versetzt = art === 'Versetzter Guss' ? 26 : 0;
  // Unterteil: Fuss mit Nabe
  const unten: [number, number][] = [[80, 180], [560, 180], [560, 260], [80, 260]];
  const oben: [number, number][] = [[80 + versetzt, 180], [80 + versetzt, 140], [260 + versetzt, 140], [260 + versetzt, 70], [380 + versetzt, 70], [380 + versetzt, 140], [560 + versetzt, 140], [560 + versetzt, 180]];
  poly(s, unten, GUSS);
  poly(s, oben, GUSS);
  line(s, 60, 180, 600, 180, { stroke: C.V, 'stroke-dasharray': '10 5', 'stroke-width': 1.4 });
  const hinweis = (x: number, y: number, t: string) => { if (o.name) { line(s, x, y, x + 40, 300, { stroke: C.INK }); txt(s, x + 44, 306, t, { 'font-weight': 600 }); } };
  if (art === 'Lunker') {
    pfad(s, 'M 300 150 C 290 175, 312 200, 318 222 C 326 198, 344 182, 336 150 C 328 162, 312 160, 300 150 Z', { fill: '#1b2128' });
    hinweis(318, 210, 'Lunker');
  } else if (art === 'Gasblasen') {
    [[290, 95, 7], [330, 110, 9], [355, 90, 6], [150, 160, 6], [470, 158, 7], [310, 130, 5]].forEach(([x, y, r]) => s.append(el('circle', { cx: x, cy: y, r, fill: 'white', stroke: C.INK, 'stroke-width': 1.4 })));
    hinweis(330, 118, 'Gasblasen');
  } else if (art === 'Schülpe') {
    pfad(s, 'M 420 140 q 8 -14 16 -2 q 8 -16 16 -1 q 8 -12 16 0 q 6 -10 14 0', { fill: GUSS, 'stroke-width': 2 });
    pfad(s, 'M 120 140 q 8 -12 16 0 q 6 -10 14 0', { fill: GUSS, 'stroke-width': 2 });
    hinweis(450, 132, 'Schülpe');
  } else if (art === 'Spannungsriss') {
    pfad(s, 'M 380 140 l 8 14 l -6 8 l 10 12 l -4 8', { stroke: '#b3261e', 'stroke-width': 3 });
    hinweis(386, 165, 'Riss');
  } else if (art === 'Schlackeneinschluss') {
    pfad(s, 'M 280 70 q 20 14 40 0', { fill: 'white', 'stroke-width': 1.6 });
    pfad(s, 'M 470 140 q 25 12 50 0', { fill: 'white', 'stroke-width': 1.6 });
    s.append(el('ellipse', { cx: 300, cy: 76, rx: 10, ry: 4, fill: '#4a4036' }));
    s.append(el('ellipse', { cx: 495, cy: 146, rx: 14, ry: 4, fill: '#4a4036' }));
    hinweis(495, 148, 'Schlacke');
  }
  if (!o.name && art) txt(s, 320, 310, 'Wo liegt der Fehler?', { 'text-anchor': 'middle', fill: C.GRAU });
  return gross(s, 18);
}

// ======================= Druckgiessen (Blueprint) =======================

/** Druckgiessmaschine schematisch: Warmkammer (Druckkammer in der Schmelze) oder Kaltkammer (Schmelze wird eingefüllt). */
export function druckguss(art: 'warm' | 'kalt', o: { namen?: boolean } = {}): S {
  const s = bpBlatt(380, art === 'warm' ? 'Warmkammer-Druckgiessen' : 'Kaltkammer-Druckgiessen');
  titel(s, 320, 40, art === 'warm' ? 'Druckkammer in der Schmelze' : 'Schmelze wird eingefüllt', { 'font-size': 17 });
  // Form (zwei Hälften) rechts
  metall(s, 450, 90, 60, 200, 'platte');
  metall(s, 520, 90, 60, 200, 'platte');
  s.append(e('rect', { x: 505, y: 150, width: 20, height: 80, fill: '#ff9b4a', filter: url(s, 'schein') }));
  if (art === 'warm') {
    // Tiegel mit Schmelze, Kolben senkrecht, Düse (Schwanenhals) zur Form
    s.append(e('rect', { x: 70, y: 200, width: 260, height: 140, fill: url(s, 'gussH') }));
    s.append(e('rect', { x: 82, y: 220, width: 236, height: 108, fill: '#ff8a3a', filter: url(s, 'schein') }));
    metall(s, 180, 120, 40, 170);
    metall(s, 186, 80, 28, 60, 'silber');
    s.append(e('path', { d: 'M 220 280 L 300 280 L 300 190 L 450 190', fill: 'none', stroke: '#ff8a3a', 'stroke-width': 12 }));
    mass(s, 200, 60, 200, 110, undefined, { farbe: BP.F });
    if (o.namen !== false) { titel(s, 200, 370, 'Tiegel mit Schmelze', { 'font-size': 15 }); titel(s, 545, 320, 'Form', { 'font-size': 15 }); }
  } else {
    // Waagrechte Druckkammer mit Einfüllöffnung, Kolben drückt nach rechts
    metall(s, 120, 170, 330, 40);
    s.append(e('rect', { x: 330, y: 176, width: 120, height: 28, fill: '#ff8a3a', filter: url(s, 'schein') }));
    metall(s, 60, 178, 200, 24, 'silber');
    s.append(e('path', { d: 'M 300 100 L 300 160', fill: 'none', stroke: '#ff8a3a', 'stroke-width': 10 }));
    metall(s, 270, 70, 60, 26, 'guss');
    mass(s, 140, 240, 260, 240, undefined, { farbe: BP.F });
    if (o.namen !== false) { titel(s, 380, 90, 'Löffel', { 'font-size': 15 }); titel(s, 200, 290, 'Kolben', { 'font-size': 15 }); titel(s, 545, 320, 'Form', { 'font-size': 15 }); }
  }
  return bpGross(s);
}

// ======================= Extruder (Blueprint) =======================

export const ZONEN = ['Einzugszone', 'Kompressionszone', 'Meteringzone'] as const;

/** Extruder mit Dreizonenschnecke, Trichter, Heizbändern, Profildüse, Strang. `nummern`: Zonen 1–3 statt Namen. */
export function extruder(o: { nummern?: boolean; namen?: boolean } = {}): S {
  const s = bpBlatt(360, 'Extruder mit Dreizonenschnecke');
  const y = 190, x0 = 40, x1 = 500;
  // Trichter
  s.append(e('polygon', { points: `${x0 + 30},70 ${x0 + 120},70 ${x0 + 95},150 ${x0 + 55},150`, fill: url(s, 'silberV') }));
  for (let i = 0; i < 12; i++) s.append(e('circle', { cx: x0 + 50 + (i % 4) * 16, cy: 90 + Math.floor(i / 4) * 16, r: 5, fill: '#e8eef6' }));
  // Zylinder
  metall(s, x0, y - 45, x1 - x0, 90, 'guss');
  s.append(e('rect', { x: x0 + 10, y: y - 32, width: x1 - x0 - 20, height: 64, fill: '#0e1726' }));
  // Schnecke: Kern wird von Zone 1 zu Zone 3 dicker
  const z = [x0 + 10, 200, 340, x1 - 10];
  for (let x = z[0] + 10; x < z[3] - 10; x += 26) s.append(e('line', { x1: x, y1: y - 30, x2: x + 14, y2: y + 30, stroke: '#8d929c', 'stroke-width': 4 }));
  s.append(e('polygon', { points: `${z[0]},${y - 8} ${z[1]},${y - 8} ${z[2]},${y - 22} ${z[3]},${y - 22} ${z[3]},${y + 22} ${z[2]},${y + 22} ${z[1]},${y + 8} ${z[0]},${y + 8}`, fill: url(s, 'silberH') }));
  // Schmelze in Zone 3
  s.append(e('rect', { x: z[2], y: y - 30, width: z[3] - z[2], height: 8, fill: '#ffb05c', opacity: 0.8 }));
  s.append(e('rect', { x: z[2], y: y + 22, width: z[3] - z[2], height: 8, fill: '#ffb05c', opacity: 0.8 }));
  // Heizbänder
  for (let x = 160; x < x1 - 20; x += 70) s.append(e('rect', { x, y: y - 52, width: 40, height: 8, fill: BP.STRAHL_ROT, filter: url(s, 'schein') }));
  // Düse und Strang
  s.append(e('polygon', { points: `${x1},${y - 45} ${x1 + 30},${y - 25} ${x1 + 30},${y + 25} ${x1},${y + 45}`, fill: url(s, 'silberV') }));
  s.append(e('rect', { x: x1 + 30, y: y - 14, width: 90, height: 28, fill: '#ffb05c' }));
  mass(s, x1 + 60, y + 50, x1 + 110, y + 50, undefined, { farbe: BP.V });
  // Zonen beschriften
  [[z[0], z[1]], [z[1], z[2]], [z[2], z[3]]].forEach(([a, b], i) => {
    hilfslinie(s, a, y + 48, a, y + 80); if (i === 2) hilfslinie(s, b, y + 48, b, y + 80);
    titel(s, (a + b) / 2, y + 100, o.nummern ? String(i + 1) : ['Einzug', 'Kompression', 'Metering'][i], { 'font-size': 16 });
  });
  if (o.namen !== false) {
    titel(s, x0 + 75, 56, 'Granulat', { 'font-size': 15 });
    titel(s, 430, 120, 'Heizung', { 'font-size': 15 });
    titel(s, x1 + 75, y - 26, 'Strang', { 'font-size': 15 });
    titel(s, 320, 340, 'Zylinder mit Schnecke', { 'font-size': 15 });
  }
  return bpGross(s);
}

// ======================= Spritzgiessmaschine (Blueprint) =======================

export const BAUGRUPPEN = ['Schliesseinheit', 'Werkzeug', 'Plastifiziereinheit', 'Trichter'] as const;

/** Spritzgiessmaschine: Schliesseinheit links, Werkzeug, Plastifizier- und Spritzeinheit mit Schnecke rechts. */
export function spritzmaschine(o: { nummern?: boolean; kraefte?: boolean } = {}): S {
  const s = bpBlatt(360, 'Spritzgiessmaschine');
  const y = 180;
  // Maschinenbett
  metall(s, 20, 290, 600, 24, 'guss');
  // Schliesseinheit: Zylinder, Kolbenstange, bewegliche Platte
  metall(s, 30, y - 50, 90, 100, 'platte');
  metall(s, 120, y - 10, 70, 20);
  metall(s, 190, y - 80, 22, 160, 'platte');
  // Werkzeug: zwei Hälften mit Kavität
  metall(s, 212, y - 60, 40, 120, 'messing');
  metall(s, 256, y - 60, 40, 120, 'messing');
  s.append(e('rect', { x: 244, y: y - 25, width: 20, height: 50, fill: '#ffb05c' }));
  // feste Platte, Düse, Zylinder, Schnecke, Trichter
  metall(s, 296, y - 80, 22, 160, 'platte');
  s.append(e('polygon', { points: `${318},${y - 12} ${340},${y - 18} ${340},${y + 18} ${318},${y + 12}`, fill: url(s, 'silberV') }));
  metall(s, 340, y - 32, 220, 64, 'guss');
  s.append(e('rect', { x: 350, y: y - 18, width: 200, height: 36, fill: '#0e1726' }));
  metall(s, 352, y - 9, 196, 18);
  for (let x = 360; x < 540; x += 20) s.append(e('line', { x1: x, y1: y - 16, x2: x + 10, y2: y + 16, stroke: '#c8ccd4', 'stroke-width': 4 }));
  for (let x = 380; x < 540; x += 60) s.append(e('rect', { x, y: y - 40, width: 30, height: 7, fill: BP.STRAHL_ROT, filter: url(s, 'schein') }));
  s.append(e('polygon', { points: `500,${y - 100} 560,${y - 100} 542,${y - 34} 518,${y - 34}`, fill: url(s, 'silberV') }));
  metall(s, 560, y - 22, 50, 44, 'platte');
  if (o.nummern) {
    const nr = (n: string, x: number, yy: number) => { s.append(e('circle', { cx: x, cy: yy, r: 16, fill: '#0b1830', stroke: BP.TEXT, 'stroke-width': 1.5 })); titel(s, x, yy + 6, n, { 'font-size': 17 }); };
    nr('1', 100, 92); nr('2', 254, 90); nr('3', 440, 240); nr('4', 470, 66);
  } else {
    titel(s, 100, 100, 'Schliess-', { 'font-size': 14 }); titel(s, 100, 118, 'einheit', { 'font-size': 14 });
    titel(s, 254, 92, 'Werkzeug', { 'font-size': 14 });
    titel(s, 450, 250, 'Plastifiziereinheit', { 'font-size': 14 });
    titel(s, 450, 72, 'Trichter', { 'font-size': 14 });
  }
  if (o.kraefte) {
    mass(s, 130, 336, 200, 336, undefined, { farbe: BP.F });
    titel(s, 300, 342, 'Zuhaltekraft', { 'font-size': 14, fill: BP.F });
  }
  return bpGross(s);
}

// ======================= Kavitäten, projizierte Fläche, Kräfte (weiss) =======================

/** Formnest von oben: n runde Kavitäten um den Anguss, Verteilerkanäle. Mit Auftriebskraft F_A und Zuhaltekraft F_Z (Seitenansicht rechts). */
export function formnest(o: { n?: number; d?: string; kanal?: string; kraefte?: boolean; pw?: string } = {}): S {
  const n = o.n ?? 2;
  const s = blatt(360, 'Formnest und Kräfte');
  const cx = o.kraefte ? 200 : 320, cy = 190, R = n === 1 ? 0 : n === 2 ? (o.kraefte ? 105 : 170) : n > 4 ? 95 : 85, r = n === 1 ? 80 : n > 4 ? 30 : n > 2 ? 38 : 48;
  rect(s, cx - (o.kraefte ? 190 : 300), 50, o.kraefte ? 380 : 600, 280, '#eef2f6');
  txt(s, cx, 40, 'Trennebene von oben', { 'text-anchor': 'middle', fill: C.GRAU });
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n + (n === 2 ? 0 : -Math.PI / 2);
    const x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
    if (R) line(s, cx, cy, x, y, { stroke: '#7aa7d6', 'stroke-width': 8 });
    s.append(el('circle', { cx: x, cy: y, r, fill: '#a9cbee', stroke: C.STAHLRAND, 'stroke-width': 2 }));
    if (i === 0 && o.d) { line(s, x - r, y, x + r, y, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); txt(s, x, y - 8, o.d, { 'text-anchor': 'middle', fill: C.L, 'font-size': 16 }); }
  }
  if (n > 1) s.append(el('circle', { cx, cy, r: 12, fill: '#7aa7d6', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  if (o.kanal && n === 2) txt(s, cx + R / 2, cy + 28, o.kanal, { 'text-anchor': 'middle', fill: C.L, 'font-size': 16 });
  if (o.kraefte) {
    // Seitenansicht: zwei Werkzeughälften, F_A drückt auseinander, F_Z hält zu
    rect(s, 430, 90, 70, 200, '#c8ccd2'); rect(s, 500, 90, 70, 200, '#c8ccd2');
    rect(s, 490, 150, 20, 80, '#a9cbee', { stroke: 'none' });
    kraft(s, 520, 190, 600, 190, 'F_A', 578, 178);
    kraft(s, 630, 250, 575, 250, 'F_Z', 590, 278);
    if (o.pw) txt(s, 500, 320, o.pw, { 'text-anchor': 'middle', 'font-size': 16 });
  }
  return gross(s, 18);
}

// ======================= Kühlzeit-Diagramm und Zyklus =======================

/** Kühlzeit t_K über der Formteildicke s für Werkzeug bis 60 °C und über 60 °C (RB S. 253). Optional Punkt bei s. */
export function kuehlDiagramm(o: { s?: number; heiss?: boolean; zeige?: boolean } = {}): S {
  const sv = blatt(380, 'Kühlzeit und Formteildicke');
  const X0 = 80, X1 = 600, Y0 = 330, Y1 = 50, sMax = 3.5, tMax = 50;
  const px = (v: number) => X0 + (v / sMax) * (X1 - X0), py = (t: number) => Y0 - (t / tMax) * (Y0 - Y1);
  for (let t = 0; t <= tMax; t += 10) { line(sv, X0, py(t), X1, py(t), { stroke: '#dde3ea' }); txt(sv, X0 - 8, py(t) + 5, String(t), { 'text-anchor': 'end', 'font-size': 15 }); }
  for (let v = 0; v <= 3.5; v += 0.5) { line(sv, px(v), Y0, px(v), Y1, { stroke: '#dde3ea' }); if (v % 1 === 0) txt(sv, px(v), Y0 + 22, String(v), { 'text-anchor': 'middle', 'font-size': 15 }); }
  line(sv, X0, Y0, X1, Y0, { 'stroke-width': 1.6 }); line(sv, X0, Y0, X0, Y1, { 'stroke-width': 1.6 });
  txt(sv, X1, Y0 + 44, 's in mm', { 'text-anchor': 'end', fill: C.L, 'font-size': 15 });
  txt(sv, X0 - 50, Y1 - 14, 't_K in s', { fill: C.V, 'font-size': 15 });
  const kurve = (k: number) => { let d = ''; for (let v = 0; v <= sMax + 1e-9; v += 0.05) { const t = k * v * (1 + 2 * v); if (t > tMax) break; d += `${d ? 'L' : 'M'} ${px(v).toFixed(1)} ${py(t).toFixed(1)} `; } return d; };
  pfad(sv, kurve(1), { stroke: C.V, 'stroke-width': 2.6 });
  pfad(sv, kurve(1.3), { stroke: C.V, 'stroke-width': 2.6, 'stroke-dasharray': '8 5' });
  if (o.s !== undefined && o.s <= sMax) {
    const t = (o.heiss ? 1.3 : 1) * o.s * (1 + 2 * o.s);
    line(sv, px(o.s), Y0, px(o.s), py(Math.min(t, tMax)), { stroke: C.L, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' });
    if (o.zeige && t <= tMax) { line(sv, X0, py(t), px(o.s), py(t), { stroke: C.V, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }); sv.append(el('circle', { cx: px(o.s), cy: py(t), r: 5, fill: C.V })); }
  }
  // Namen der Kurven dort, wo keine Ablese-Linie durchgeht
  const namen = (t: string, k: number, unten: boolean) => {
    const q = freieLage(sv, t, [2.55, 2.9, 2.2, 1.9, 1.6].map((v) => ({ x: px(v) + (unten ? 8 : -8), y: py(k * v * (1 + 2 * v)) + (unten ? 18 : -4), a: unten ? 'start' as const : 'end' as const })), { gr: 18 });
    txt(sv, q.x, q.y, t, { fill: C.V, 'font-size': 18, 'text-anchor': q.a! });
  };
  namen('≤ 60 °C', 1, true); namen('> 60 °C', 1.3, false);
  return gross(sv, 18);
}

/** Spritzzyklus als Zeitbalken (Gantt). `teile`: Name und Zeit in s; `frage`: Index, dessen Zeit «?» zeigt. */
export function zyklus(teile: { name: string; t: number }[], o: { frage?: number; kuehl?: [number, number] } = {}): S {
  const h = 70 + teile.length * 40;
  const s = blatt(h, 'Spritzzyklus');
  const sum = teile.reduce((a, b) => a + b.t, 0), X0 = 250, X1 = 610, k = (X1 - X0) / sum;
  let t0 = 0;
  teile.forEach((p, i) => {
    const y = 40 + i * 40;
    txt(s, 16, y + 20, p.name, { 'font-size': 16 });
    rect(s, X0 + t0 * k, y + 4, Math.max(p.t * k, 3), 22, i === o.frage ? '#ffe7cc' : '#f3c89b', { stroke: C.V });
    txt(s, X0 - 10, y + 21, i === o.frage ? '?' : `${fmt(p.t, 2)} s`, { 'font-size': 15, fill: C.V, 'text-anchor': 'end' });
    t0 += p.t;
  });
  if (o.kuehl) {
    const [a, b] = o.kuehl, ta = teile.slice(0, a).reduce((x, y) => x + y.t, 0), tb = teile.slice(0, b + 1).reduce((x, y) => x + y.t, 0);
    const y = 46 + teile.length * 40;
    line(s, X0 + ta * k, y, X0 + tb * k, y, { stroke: C.V, 'stroke-width': 2, 'marker-start': ref(s, 'V'), 'marker-end': ref(s, 'V') });
    txt(s, X0 + ((ta + tb) / 2) * k, y + 18, 'Kühlzeit t_K', { 'text-anchor': 'middle', fill: C.V, 'font-size': 15 });
  }
  return gross(s, 18);
}

// ======================= Additive Fertigung (Blueprint) =======================

export type DruckArt = 'sl' | 'flm' | '3dp' | 'slm';

/** Prinzip eines additiven Verfahrens: Stereolithografie (Harzbad + Laser), Extrusion FLM (Düse + Draht), 3D-Printing (Pulver + Binder), selektives Laserschmelzen (Pulverbett + Laser). */
export function druckverfahren(art: DruckArt, o: { namen?: boolean } = {}): S {
  const s = bpBlatt(380, 'Additives Verfahren');
  const namen = o.namen !== false;
  // Baukammer
  const bx = 200, bw = 240, by = 220, bh = 120;
  const bauteil = () => { for (let i = 0; i < 6; i++) s.append(e('rect', { x: bx + 70 + i * 2, y: by + 70 - i * 12, width: 100 - i * 4, height: 11, fill: art === 'slm' ? url(s, 'metallH') : '#d9e4f0', stroke: '#0b1830', 'stroke-width': 0.6 })); };
  const plattform = () => { metall(s, bx + 20, by + 82, bw - 40, 12, 'platte'); metall(s, bx + bw / 2 - 8, by + 94, 16, 40); mass(s, bx + bw / 2 + 40, by + 95, bx + bw / 2 + 40, by + 128, undefined, { farbe: BP.V }); };
  if (art === 'sl') {
    s.append(e('rect', { x: bx, y: by - 20, width: bw, height: bh + 20, fill: '#2a5a3a', opacity: 0.9 }));
    plattform(); bauteil();
    metall(s, 260, 50, 120, 40, 'silber');
    strahl(s, [[320, 90], [300, by - 10 + 18]], BP.STRAHL_BLAU, 3); glanz(s, 300, by + 8, 12, BP.STRAHL_BLAU);
    if (namen) { titel(s, 320, 40, 'UV-Laser', { 'font-size': 15 }); titel(s, 540, by + 30, 'flüssiges Harz', { 'font-size': 14 }); }
  } else if (art === 'flm') {
    plattform(); bauteil();
    metall(s, 280, 60, 60, 80, 'silber');
    s.append(e('polygon', { points: '300,140 320,140 312,160 308,160', fill: url(s, 'messingV') }));
    s.append(e('rect', { x: 300, y: 145, width: 20, height: 8, fill: BP.STRAHL_ROT, filter: url(s, 'schein') }));
    s.append(e('path', { d: 'M 310 10 C 380 20, 360 50, 310 62', fill: 'none', stroke: '#ffd27a', 'stroke-width': 5 }));
    mass(s, 360, 100, 440, 100, undefined, { farbe: BP.V });
    if (namen) { titel(s, 150, 40, 'Kunststoff-Draht', { 'font-size': 14 }); titel(s, 150, 160, 'beheizte Düse', { 'font-size': 14 }); }
  } else {
    // Pulverbett (3D-Printing und SLM)
    s.append(e('rect', { x: bx, y: by - 10, width: bw, height: bh + 10, fill: '#9aa6b5' }));
    for (let i = 0; i < 120; i++) s.append(e('circle', { cx: bx + 6 + ((i * 29) % (bw - 12)), cy: by - 4 + ((i * 17) % (bh - 20)), r: 2, fill: '#c9d1db' }));
    plattform(); bauteil();
    // Vorratsbehälter links, Beschichter
    s.append(e('rect', { x: 40, y: by - 10, width: 130, height: bh + 10, fill: '#9aa6b5' }));
    metall(s, 50, by + 60, 110, 12, 'platte');
    mass(s, 105, by + 125, 105, by + 78, undefined, { farbe: BP.V });
    metall(s, 150, by - 26, 34, 16, 'messing');
    mass(s, 190, by - 40, 250, by - 40, undefined, { farbe: BP.V });
    if (art === 'slm') {
      metall(s, 300, 50, 60, 36, 'silber');
      strahl(s, [[330, 86], [330, 120], [310, by - 8]], BP.STRAHL_GELB, 3); glanz(s, 310, by - 8, 14);
      if (namen) { titel(s, 330, 40, 'Laser mit Scanner', { 'font-size': 14 }); titel(s, 105, by - 46, 'Beschichter', { 'font-size': 14 }); titel(s, 540, by + 30, 'Metallpulver', { 'font-size': 14 }); }
    } else {
      metall(s, 280, 120, 80, 30, 'silber');
      for (let i = 0; i < 5; i++) s.append(e('circle', { cx: 300 + i * 10, cy: 165 + (i % 2) * 14, r: 3.5, fill: BP.STRAHL_BLAU }));
      if (namen) { titel(s, 320, 106, 'Druckkopf: Binder', { 'font-size': 14 }); titel(s, 105, by - 46, 'Beschichter', { 'font-size': 14 }); titel(s, 540, by + 30, 'Pulverbett', { 'font-size': 14 }); }
    }
  }
  if (namen) titel(s, 560, by + 110, 'Plattform', { 'font-size': 14 });
  return bpGross(s);
}

/** Bauteil aus Schichten (weiss): Bauhöhe h und Schichtdicke s, Plattform senkt sich. */
export function schichten(o: { h?: string; s?: string } = {}): S {
  const sv = blatt(360, 'Schichtaufbau');
  const n = 12, dh = 18, x0 = 200, yB = 300;
  for (let i = 0; i < n; i++) {
    const w = 260 - (i > 5 ? (i - 5) * 22 : 0);
    rect(sv, x0 + (260 - w) / 2, yB - (i + 1) * dh, w, dh, i % 2 ? '#a9cbee' : '#c7dcf3', { 'stroke-width': 1 });
  }
  rect(sv, x0 - 40, yB, 340, 14, '#c8ccd2');
  line(sv, x0 + 130, yB + 14, x0 + 130, yB + 50, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(sv, 'V') });
  massV(sv, yB - n * dh, yB, 150, o.h ?? 'h', x0 + 0);
  massV(sv, yB - n * dh, yB - (n - 1) * dh, 540, '', x0 + 190);
  txt(sv, 556, yB - n * dh + 14, o.s ?? 's', { fill: C.L, 'font-size': 17 });
  txt(sv, x0 + 150, yB + 44, 'Plattform senkt sich', { fill: C.V, 'font-size': 15 });
  return gross(sv, 18);
}

export const DATENFLUSS = ['3D-CAD-Modell', 'STL-Datei', 'Schichten (Slicen)', 'Bauprozess', 'Nachbearbeitung'] as const;

/** Datenfluss der additiven Fertigung als Kette von Kästchen. `luecke`: Index mit «?». */
export function datenfluss(o: { luecke?: number } = {}): S {
  const s = blatt(DATENFLUSS.length * 62 + 30, 'Datenfluss additive Fertigung');
  DATENFLUSS.forEach((t, i) => {
    const y = 20 + i * 62;
    rect(s, 170, y, 300, 42, i === o.luecke ? '#ffe7cc' : '#eef2f6', { rx: 8 });
    txt(s, 320, y + 28, i === o.luecke ? '?' : t, { 'text-anchor': 'middle', 'font-weight': 600, 'font-size': 18 });
    if (i < DATENFLUSS.length - 1) line(s, 320, y + 42, 320, y + 60, { stroke: C.V, 'stroke-width': 2.4, 'marker-end': ref(s, 'V') });
  });
  return gross(s, 18);
}

/** Konischer Becher im Schnitt mit Wanddicke s. */
export function becher(o: { D: string; d: string; h: string; s: string }): S {
  const s = blatt(350, 'Becher im Schnitt');
  const cx = 270, y = 90, H = 180, R = 125, r = 95, t = 10;
  const inn = (yy: number) => R - ((R - r) * yy) / H - t; // Innenradius in der Tiefe yy
  poly(s, [[cx - R, y], [cx - r, y + H], [cx + r, y + H], [cx + R, y], [cx + R - t, y], [cx + inn(H - t), y + H - t], [cx - inn(H - t), y + H - t], [cx - R + t, y]], '#7fb2e5');
  line(s, cx - R + t, y, cx + R - t, y, { stroke: C.INK, 'stroke-width': 2 }); // Kante der Öffnung hinter der Schnittebene
  line(s, cx, y - 14, cx, y + H + 14, { stroke: C.GRAU, 'stroke-dasharray': strichpunkt(H + 28) });
  massH(s, cx - R, cx + R, 36, o.D, y - 2);
  massH(s, cx - r, cx + r, y + H + 46, o.d, y + H + 2);
  massV(s, y, y + H, 470, o.h, cx + R + 4);
  line(s, cx + R - t - 4, y + 40, cx + 74, y + 62, { stroke: C.L, 'stroke-width': 1.2 });
  txt(s, cx + 12, y + 88, o.s, { fill: C.L, 'font-weight': 600 });
  return gross(s, 18);
}
