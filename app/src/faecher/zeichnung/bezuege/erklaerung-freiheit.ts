// Bild-Erklärung Karten «Freiheitsgrade» (b12–b14) und «Bezugsstellen» (b15–b18).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { feld, nr, ring, strich } from '../bemassung/erklaerung-bilder';
import * as B from './bilder';
import { C, band, bild, doppel, dreh, el, gruen, haken, kante, linie, mittellinie, paar, punkt, winkel90, wo, wort, type S } from './erklaerung-bilder';

// ---------- b12: sieben Fälle ----------
type FG = B.FG;
const poly = (s: S, p: number[][], fill = '#eef2f7') => s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }));
const kreis = (s: S, x: number, y: number, r: number, fill = '#eef2f7') => s.append(el('circle', { cx: x, cy: y, r, fill, stroke: C.INK, 'stroke-width': 2.4 }));
const GEST = '#c9ced6';
/** Kleines Achsenkreuz links: a nach rechts, b nach oben. */
const achsen = (s: S, a = 'x', b = 'z') => {
  linie(s, 40, 190, 84, 190, 2, { stroke: C.L, 'marker-end': 'url(#' + s.getAttribute('data-mid') + 'L)' }); linie(s, 40, 190, 40, 146, 2, { stroke: C.L, 'marker-end': 'url(#' + s.getAttribute('data-mid') + 'L)' });
  wo(s, 92, 196, a, C.L); wo(s, 34, 134, b, C.L);
};
const tisch = (s: S, y = 180, x = 140, w = 400) => poly(s, [[x, y], [x + w, y], [x + w, y + 22], [x, y + 22]], GEST);
const Q = (seite = false) => (s: S) => { achsen(s); tisch(s); if (seite) poly(s, [[180, 60], [210, 60], [210, 180], [180, 180]], GEST); poly(s, [[210, 90], [440, 90], [440, 180], [210, 180]]); };
const wellePrisma = (bund = false) => (s: S) => {
  achsen(s); tisch(s, 190);
  if (bund) { poly(s, [[180, 104], [470, 104], [470, 146], [180, 146]]); poly(s, [[180, 84], [240, 84], [240, 166], [180, 166]]); } else poly(s, [[180, 104], [470, 104], [470, 146], [180, 146]]);
  poly(s, [[240, 134], [440, 134], [440, 190], [240, 190]], GEST); wort(s, 340, 170, 'Prisma', { 'text-anchor': 'middle', fill: C.INK }); // Prisma liegt davor und verdeckt den unteren Teil der Welle
  mittellinie(s, 160, 125, 490, 125);
};
const kugel = (s: S) => { achsen(s); tisch(s, 190); poly(s, [[220, 130], [420, 130], [420, 190], [220, 190]], GEST); s.append(el('path', { d: 'M268,130 L320,182 L372,130 Z', fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); kreis(s, 320, 108, 52); mittellinie(s, 255, 108, 385, 108); mittellinie(s, 320, 44, 320, 172); };
const stift = (s: S) => { achsen(s); tisch(s); poly(s, [[210, 90], [300, 90], [300, 180], [210, 180]], '#d7dde5'); poly(s, [[340, 90], [440, 90], [440, 180], [340, 180]], '#d7dde5'); poly(s, [[300, 76], [340, 76], [340, 180], [300, 180]], '#cfe4f7'); mittellinie(s, 320, 60, 320, 205); };
const lager2 = (s: S) => { achsen(s); poly(s, [[180, 146], [220, 146], [220, 190], [180, 190]], GEST); poly(s, [[420, 146], [460, 146], [460, 190], [420, 190]], GEST); tisch(s, 190); poly(s, [[160, 104], [260, 104], [260, 146], [160, 146]]); poly(s, [[380, 104], [480, 104], [480, 146], [380, 146]]); poly(s, [[260, 84], [380, 84], [380, 166], [260, 166]]); mittellinie(s, 140, 125, 500, 125); };
interface Fall { teil: (s: S) => void; geg: string; t1: string; g1: FG[]; z1: (s: S) => void; t2?: string; g2?: FG[]; z2?: (s: S) => void; frei: string; zf: (s: S) => void }
/** Drehpfeile grün wie im Achsenkreuz: um x (Ellipse steht), um y (Kreis in der Bildebene), um z (Ellipse liegt). */
const bogen = (s: S, d: string) => s.append(el('path', { d, fill: 'none', stroke: C.M, 'stroke-width': 3, 'marker-end': 'url(#' + s.getAttribute('data-mid') + 'M)' }));
const umX = (s: S, x: number, y: number) => bogen(s, `M${x + 7},${y - 24} A10 28 0 1 0 ${x + 7},${y + 24}`);
const umY = (s: S, x: number, y: number, r: number) => bogen(s, `M${x - r},${y} A${r} ${r} 0 1 1 ${x},${y + r}`);
const umZ = (s: S, x: number, y: number) => bogen(s, `M${x - 36},${y} A38 11 0 1 0 ${x + 36},${y}`);
/** Verschieben in y: Pfeil aus der Bildebene heraus. */
const inY = (s: S, x: number, y: number) => { s.append(el('circle', { cx: x, cy: y, r: 14, fill: '#fff', stroke: C.L, 'stroke-width': 3 })); punkt(s, x, y, C.L, 5); wo(s, x + 23, y + 6, 'y', C.L); };
const achse = (s: S) => linie(s, 150, 125, 500, 125, 5, { stroke: C.M, 'stroke-opacity': 0.75 });
const FALL: Fall[] = [
  { teil: Q(), geg: 'Bezug A ist eine Ebene, Normale in z', t1: 'Nach unten geht nichts: Verschieben in z ist weg. Satt aufliegen heisst auch: kein Kippen um x und kein Kippen um y. Eine Ebene sperrt 1 + 2 = 3.', g1: ['tz', 'rx', 'ry'], z1: (s) => gruen(s, 214, 180, 436, 180),
    frei: 'Schieb ein Buch auf dem Tisch. Es rutscht nach rechts, nach hinten und dreht sich um z. Das sind 3 freie Bewegungen.', zf: (s) => { doppel(s, 230, 140, 330, 140); inY(s, 376, 140); umZ(s, 325, 68); } },
  { teil: wellePrisma(), geg: 'Bezug A ist die Achse der Welle, in x-Richtung', t1: 'Das lange Prisma hält die Achse fest. Sie kann nicht in y und nicht in z weg: 2 Verschiebungen. Sie kann nicht schief stehen, also nicht um y und z drehen: 2 Drehungen.', g1: ['ty', 'tz', 'ry', 'rz'], z1: achse,
    frei: 'Fass die Welle an. Du kannst sie der Länge nach schieben (x) und um sich selbst drehen (um x). Das sind 2 freie Bewegungen.', zf: (s) => { doppel(s, 250, 70, 390, 70); umX(s, 520, 125); } },
  { teil: kugel, geg: 'Bezug A ist der Mittelpunkt der Kugel', t1: 'Die Aufnahme hält den Mittelpunkt fest. Er kann in keine Richtung weg: 3 Verschiebungen sind gesperrt. Drehungen sperrt ein Punkt keine.', g1: ['tx', 'ty', 'tz'], z1: (s) => punkt(s, 320, 108, C.M, 9),
    frei: 'Die Kugel lässt sich in der Pfanne in jede Richtung drehen: um x, um y und um z. Das sind 3 freie Bewegungen.', zf: (s) => { umX(s, 398, 88); umY(s, 320, 108, 32); umZ(s, 320, 40); } },
  { teil: Q(true), geg: 'A = Unterseite (Normale z), B = Seitenfläche (Normale x)', t1: 'A ist eine Ebene. Sie sperrt Verschieben in z, Kippen um x und Kippen um y. Das sind 3.', g1: ['tz', 'rx', 'ry'], z1: (s) => gruen(s, 214, 180, 436, 180),
    t2: 'B stoppt das Verschieben in x. Die Seite liegt am Anschlag an, darum dreht das Teil auch nicht mehr um z. Das Kippen sperrt schon A. Neu sind nur 2.', g2: ['tx', 'rz'], z2: (s) => gruen(s, 210, 94, 210, 176),
    frei: 'Drück das Teil auf A und an B. Es rutscht nur noch dem Anschlag entlang, nach vorn und hinten (y). Das ist 1 Bewegung.', zf: (s) => inY(s, 325, 135) },
  { teil: stift, geg: 'A = Unterseite (Normale z), B = Achse der senkrechten Bohrung', t1: 'A ist eine Ebene. Sie sperrt Verschieben in z, Kippen um x und Kippen um y. Das sind 3.', g1: ['tz', 'rx', 'ry'], z1: (s) => { gruen(s, 214, 180, 296, 180); gruen(s, 344, 180, 436, 180); },
    t2: 'Der Stift steckt in der Bohrung. Das Teil kann nicht mehr in x und nicht mehr in y weg. Schief stehen verhindert schon A. Neu sind nur 2.', g2: ['tx', 'ty'], z2: (s) => linie(s, 320, 64, 320, 200, 5, { stroke: C.M, 'stroke-opacity': 0.75 }),
    frei: 'Das Teil sitzt auf dem Stift wie ein Rad auf der Achse. Es kann nur noch um z drehen. Das ist 1 Bewegung.', zf: (s) => umZ(s, 320, 58) },
  { teil: wellePrisma(true), geg: 'A = Achse der Welle (x-Richtung), B = Stirnfläche am Bund', t1: 'Die Achse kann nicht in y und z weg: 2 Verschiebungen. Sie kann auch nicht schief stehen: 2 Drehungen (um y und z). Das sind 4.', g1: ['ty', 'tz', 'ry', 'rz'], z1: achse,
    t2: 'Der Bund stösst am Prisma an. Damit ist das Schieben in x gesperrt. Schief stehen verhindert schon A. Neu ist nur 1.', g2: ['tx'], z2: (s) => gruen(s, 240, 138, 240, 164),
    frei: 'Die Welle dreht noch um ihre eigene Achse, also um x. Bei einem runden Teil stört das nicht. Das ist 1 Bewegung.', zf: (s) => umX(s, 520, 125) },
  { teil: lager2, geg: 'A-B = gemeinsame Achse von zwei Lagersitzen, in x-Richtung', t1: 'Achtung, A-B ist nur <b>ein</b> Bezug: eine Achse. Sie kann nicht in y und z weg: 2 Verschiebungen. Sie kann nicht schief stehen: 2 Drehungen. Zusammen 4.', g1: ['ty', 'tz', 'ry', 'rz'], z1: achse,
    frei: 'In den Lagern dreht die Welle um x. In Längsrichtung (x) hält sie noch nichts fest. Das sind 2 freie Bewegungen.', zf: (s) => { doppel(s, 250, 60, 390, 60); umX(s, 530, 125); } },
];
function kreuzweg(s: S, x: number, y: number) { s.append(el('path', { d: `M${x - 9},${y - 4} L${x + 1},${y - 12} L${x + 6},${y + 2} Z`, fill: C.L })); }
const ALLE: FG[] = ['tx', 'ty', 'tz', 'rx', 'ry', 'rz'];

// ---------- b13: Körper ----------
const zyl = (s: S, x: number) => { kante(s, `M${x - 40},70 V170 A40 12 0 0 0 ${x + 40},170 V70 Z`); s.append(el('ellipse', { cx: x, cy: 70, rx: 40, ry: 12, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 })); };
const kug = (s: S, x: number) => { kreis(s, x, 122, 52); s.append(el('ellipse', { cx: x, cy: 122, rx: 52, ry: 14, fill: 'none', stroke: C.GRAU, 'stroke-width': 1 })); };
const keg = (s: S, x: number) => { kante(s, `M${x - 48},170 L${x},60 L${x + 48},170 A48 13 0 0 1 ${x - 48},170 Z`); };
const koerper = (nur: number, rest = false, weg = false): Bild => bild(220, 'Zylinder, Kugel, Kegel', (s) => {
  const x = nur < 0 ? [120, 320, 520] : [320, 320, 320];
  if (nur < 0 || nur === 0) zyl(s, x[0]); if (nur < 0 || nur === 1) kug(s, x[1]); if (nur < 0 || nur === 2) keg(s, x[2]);
  if (nur < 0) ['Bohrung', 'Kugel', 'Kegel'].forEach((t, i) => wort(s, x[i], 212, t, { 'text-anchor': 'middle', fill: C.INK }));
  if (weg) { if (nur === 0) doppel(s, 400, 60, 400, 180); if (nur !== 1) { s.append(el('path', { d: 'M284,40 A38 11 0 1 0 356,40', fill: 'none', stroke: C.L, 'stroke-width': 3 })); kreuzweg(s, 356, 40); } else { dreh(s, 320, 122, 68); s.append(el('path', { d: 'M240,112 A84 20 0 1 0 400,112', fill: 'none', stroke: C.L, 'stroke-width': 3 })); kreuzweg(s, 400, 112); } }
  if (nur === 2 && weg) { doppel(s, 400, 60, 400, 170, 'L', true); }
  if (rest) {
    if (nur !== 1) linie(s, 320, 24, 320, 200, 4, { stroke: C.M, 'stroke-dasharray': '26 4 4 4' });
    if (nur === 1) punkt(s, 320, 122, C.M, 9); if (nur === 2) punkt(s, 320, 60, C.M, 9);
  }
});

const roh = (stellen: boolean) => (s: S) => {
  s.append(el('rect', { x: 14, y: 128, width: 276, height: 22, fill: '#d9dde3', stroke: C.INK, 'stroke-width': 1.4 }));
  const g = el('g', stellen ? {} : { transform: 'rotate(4 120 128)' });
  if (stellen) for (const x of [50, 140, 252]) poly(s, [[x - 7, 128], [x + 7, 128], [x, 112]], C.M);
  g.append(el('path', { d: stellen ? 'M30,40 H274 V104 Q252,118 232,108 Q190,98 160,109 Q140,115 120,106 Q90,98 70,109 Q50,116 30,104 Z' : 'M30,56 H274 V116 Q240,118 210,112 Q160,106 120,128 Q90,112 60,116 L30,112 Z', fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2.4 }));
  s.append(g);
  if (!stellen) { dreh(s, 120, 46, 24, -90, 120); punkt(s, 120, 128, '#d32f2f'); }
};
/** Auflage von oben: n Punkte und die Linie, um die das Teil kippt. */
const auflage = (n: 2 | 3 | 4) => (s: S) => {
  poly(s, [[30, 30], [274, 30], [274, 146], [30, 146]]);
  const p = n === 2 ? [[70, 110], [234, 66]] : n === 3 ? [[70, 118], [234, 118], [152, 54]] : [[70, 118], [234, 118], [234, 54], [70, 54]];
  if (n === 2) linie(s, 34, 119.7, 270, 56.3, 2.4, { stroke: '#d32f2f', 'stroke-dasharray': '10 5' });
  if (n === 3) s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill: C.M, 'fill-opacity': 0.18, stroke: C.M, 'stroke-width': 2 }));
  if (n === 4) linie(s, 70, 118, 234, 54, 2.4, { stroke: '#d32f2f', 'stroke-dasharray': '10 5' });
  p.forEach(([x, y]) => punkt(s, x, y, C.M, 9));
};

export const FREIHEIT: SchrittMap = {
  b12: (p) => {
    const f = FALL[p.f as number], g = [...f.g1, ...(f.g2 ?? [])], n = g.length, frei = ALLE.filter((x) => !g.includes(x)), b = (...z: ((s: S) => void)[]): Bild => bild(230, 'Ausrichten', (s) => { f.teil(s); z.forEach((q) => q(s)); });
    const fg = (x: FG[], t: string, res = false): Bild => mitZeilen(() => B.freiheitsgrade(x, 'Freiheitsgrade'), [t], { resultat: res });
    return E([
      [gegGes(f.geg, 'wie viele der 6 Freiheitsgrade frei bleiben'), b()],
      [f.t1, b(f.z1)],
      ...(f.t2 ? [[f.t2, b(f.z1, f.z2!)] as [string, Bild]] : [['Streiche die gesperrten im Achsenkreuz durch. Grau mit Kreuz heisst: geht nicht mehr.', fg(f.g1, `gesperrt: ${n}`)] as [string, Bild]]),
      [`a) Zähl die gesperrten: ${f.g2 ? `${f.g1.length} + ${f.g2.length} = ${n}` : n}. Von 6 ziehst du sie ab: 6 − ${n} = <b>${6 - n}</b>. Achtung, gefragt sind die freien, nicht die gesperrten.`, fg(g, `6 − ${n} = ${6 - n}`, true)],
      ...(frei.length === 1 ? [[`b) Im Achsenkreuz ist nur noch ein Pfeil farbig. Frei bleibt: <b>${B.FG_NAME[frei[0]]}</b>.`, fg(g, B.FG_NAME[frei[0]])] as [string, Bild]] : []),
      [`Kontrolle am Teil: ${f.frei}`, b(f.zf)],
    ]);
  },
  b13: () => E([
    ['Stell dir jede Fläche ohne Marken vor. Frag: Welche Bewegung sieht man ihr <b>nicht</b> an? Was bei all diesen Bewegungen am gleichen Ort bleibt, ist gesucht.', koerper(-1)],
    ['a) Ein Zylinder darf sich drehen und der Länge nach rutschen. Er sieht immer gleich aus.', koerper(0, false, true)],
    ['Am gleichen Ort bleibt dabei nur die Achse. Das Situationselement ist <b>eine Gerade</b>.', koerper(0, true)],
    ['b) Eine Kugel darf sich in alle Richtungen drehen. Nur die Mitte bleibt stehen: <b>ein Punkt</b>. Eine Achse hat sie nicht, jede Richtung ist gleich.', koerper(1, true, true)],
    ['c) Ein Kegel darf sich nur um seine Achse drehen. Rutscht er der Achse entlang, ist er an einem anderen Ort. Das merkt man an der Spitze.', koerper(2, false, true)],
    ['Es bleiben die Achse <b>und</b> die Spitze: <b>Gerade und Punkt</b>. «Eine Gerade» reicht nur beim Zylinder, denn der hat keine Spitze.', koerper(2, true)],
  ]),
  b14: () => {
    const b: Bild = () => B.nurRichtung();
    return E([
      ['Zwei Bezüge teilen sich die Arbeit. Frag bei jedem: Hält er nur die <b>Richtung</b> fest oder auch den <b>Ort</b>? Hinter B steht ein zusätzliches Zeichen.', feld(b, [331, 56, 46, 30])],
      ['Das Zeichen >< nimmt B eine Aufgabe weg. B hält die Achse noch rechtwinklig. Aber in der Höhe dürfte sie an jeder Stelle liegen.', dazu(b, (s) => { gruen(s, 144, 84, 144, 250); winkel90(s, 146, 164, -1, 1); doppel(s, 172, 118, 172, 210, 'M'); })],
      ['a) Also: <b>B richtet nur die Richtung aus, nicht den Ort</b>. Umgekehrt wäre falsch: Dann läge die Höhe fest, aber die Achse dürfte schief stehen.', dazu(b, (s) => { gruen(s, 144, 84, 144, 250); winkel90(s, 146, 164, -1, 1); })],
      ['b) Such das Mass im Kästchen. Die 23 beginnt unten an der Fläche A. Von dort wird die Höhe gemessen: <b>Der sekundäre Bezug A</b> legt den Ort fest.', dazu(strich(b, [504, 164, 504, 256]), (s) => gruen(s, 204, 256, 468, 256))],
      ['Kontrolle mit der Zone: Der Zylinder ⌀0,2 steht rechtwinklig zu B und genau 23 über A. ⌀20 sagt nur, wie gross das Loch ist, nicht wo es liegt.', dazu(b, (s) => { band(s, 132, 157, 84, 14); wo(s, 16, 170, 'Zone ⌀0,2'); gruen(s, 204, 256, 468, 256); })],
    ]);
  },
  b15: () => {
    const b: Bild = () => B.bezugsstellen({ nummern: true }), v: Bild = () => B.bezugsstellen({ nummern: true, rahmen: true });
    return E([
      ['Hier liegt das Gussteil später auf. Frag bei jeder Stelle: Wie sieht das Gegenstück aus? Eine <b>Spitze</b>, eine <b>Kante</b> oder ein kleiner <b>Klotz</b>?', b],
      ['Nr. 1 ist ein einzelnes Kreuz. Das Teil liegt auf einer Spitze, also an einem Punkt: <b>punktförmige Bezugsstelle</b>.', ring(nr(b, 1), 160, 152, 18)],
      ['Nr. 2 hat zwei Kreuze mit einer dünnen Linie dazwischen. Es sind nicht zwei Punkte. Die Kreuze zeigen Anfang und Ende: <b>linienförmige Bezugsstelle</b>.', strich(nr(b, 2), [160, 248, 304, 248])],
      ['Nr. 3 ist ein schraffiertes Feld. Hier liegt ein kleiner Klotz an: <b>flächenförmige Bezugsstelle</b>. Nur eine Fläche hat eine Schraffur.', feld(nr(b, 3), [398, 134, 52, 52])],
      ['Beweglich ist keine. Eine bewegliche Stelle hat an ihrem Kreis ein Zusatzzeichen für die Richtung. Die fertigen Kreise hier sind ganz normal.', v],
    ]);
  },
  b16: () => {
    const b: Bild = () => B.bezugsstellen({ rahmen: true });
    return E([
      ['Der Kreis hat zwei Hälften, und jede sagt etwas anderes. Lies oben und unten <b>getrennt</b>. Folge dann der Linie zur Stelle am Teil.', ring(ring(ring(b, 64, 56, 27), 368, 340, 27), 560, 64, 27)],
      ['a) Unten steht der Name. A ist der Bezug, 1 ist die Nummer der Stelle: <b>Bezug A, Bezugsstelle Nummer 1</b>. Die nächsten heissen A2 und A3.', feld(b, [37, 56, 54, 28])],
      ['b) Oben steht 12×12. Folge der Linie: Sie führt zum schraffierten Quadrat, 12 mm breit und 12 mm hoch. Es ist <b>die Grösse der Bezugsfläche</b>.', feld(feld(b, [533, 36, 54, 28]), [400, 136, 48, 48])],
      ['c) Die Kreise A1 und A2 gehören zu einem Kreuz und einer Linie. Beide haben keine Breite mal Höhe: <b>Punkt und Linie haben keine Fläche</b>. Darum bleibt es oben leer.', ring(strich(feld(feld(b, [37, 28, 54, 28]), [341, 312, 54, 28]), [160, 248, 304, 248]), 160, 152, 18)],
      ['Und die Lage? Die steht nie im Kreis. Sie steht als Mass im Kästchen am Teil: Das Kreuz A1 ist genau 16 von der linken Kante entfernt.', ring(b, 128, 328, 24, 18)],
    ]);
  },
  b17: () => {
    const b: Bild = () => B.stellenRahmenSeite();
    return E([
      ['Zwei Dinge fallen auf: der Text neben dem Kästchen und die Kreuze an der Unterseite. Zähle beides und vergleiche.', b],
      ['a) Drei Nummern, drei Kreuze. Das A gilt für alle: A1, A2 und A3. Also: <b>A entsteht aus den Bezugsstellen A1, A2, A3</b>. Es sind keine Toleranzen.', ring(ring(ring(feld(b, [336, 158, 78, 28]), 176, 136, 15), 264, 136, 15), 464, 136, 15)],
      ['b) Gussflächen haben Beulen. Mit der ganzen Fläche kippt das Teil auf der höchsten Beule, jedes Mal ein wenig anders: <b>Die raue Fläche liegt nicht stabil auf</b>.', paar({ t: 'ganze Fläche', gut: false, z: roh(false) }, { t: 'drei Stellen', gut: true, z: roh(true) }, 165)],
      ['Drei feste Stellen treffen immer dieselben Orte. So misst jeder gleich. Die Stellen selber bleiben roh, sie werden nicht extra bearbeitet.', dazu(paar({ t: 'ganze Fläche', gut: false, z: roh(false) }, { t: 'drei Stellen', gut: true, z: roh(true) }, 165), (s) => { for (const x of [378, 468, 580]) s.append(el('circle', { cx: x, cy: 156, r: 16, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 })); })],
      ['c) Stell das Teil von oben gesehen auf Spitzen. Bei zwei Spitzen kippt es noch um die rote Linie. Erst die dritte daneben hält es: mindestens <b>3</b> Punkte.', paar({ t: '2 Punkte: kippt', gut: false, z: auflage(2) }, { t: '3 Punkte: steht', gut: true, z: auflage(3) }, 165)],
      ['Kontrolle: Wären 4 besser? Nein. Auf einer rohen Fläche liegen nie alle vier an. Das Teil wackelt über die Diagonale wie ein Tisch mit einem kurzen Bein.', paar({ t: '4 Punkte: wackelt', gut: false, z: auflage(4) }, { t: '3 Punkte: steht', gut: true, z: auflage(3) }, 165)],
    ]);
  },
  b18: (p) => {
    const kr = p.f === 'kreuz', b: Bild = () => B.bezugsstellen({ rahmen: true, fehler: p.f }), v: Bild = () => B.bezugsstellen({ rahmen: true });
    return E([
      ['Prüfe der Reihe nach vier Dinge: den Punkt, die Linie, die Fläche mit ihrer Grösse und zuletzt das Mass für die Lage.', b],
      ['Der Punkt A1 ist ein einzelnes Kreuz. Das stimmt. Die Fläche A3 ist schraffiert, und oben im Kreis steht 12×12. Das stimmt auch.', dazu(b, (s) => { haken(s, 186, 148); haken(s, 470, 160); })],
      kr
        ? ['Die Linie A2 beginnt links mit einem Kreuz. Rechts hört sie einfach auf. So weiss niemand, wo sie endet: <b>Die Linie hat nur an einem Ende ein Kreuz</b>.', ring(b, 304, 248, 18)]
        : ['Die Linie A2 hat an beiden Enden ein Kreuz. Das ist richtig. Jetzt bleibt nur noch das Mass unten.', dazu(b, (s) => haken(s, 330, 240))],
      kr
        ? ['Ist auch die Lage falsch? Nein. Die 16 steht im Kästchen, ohne Toleranz. So muss es sein.', ring(b, 128, 328, 24, 18)]
        : ['Die Bezugsstelle ist ein Ort in der Vorrichtung. Er muss genau festliegen. Hier steht aber 16±0,1: <b>Die Lage hat eine Toleranz statt TED</b>.', ring(b, 134, 316, 36, 16)],
      [kr ? 'Kontrolle an der richtigen Zeichnung: zwei Kreuze an der Linie, an jedem Ende eines.' : 'Kontrolle an der richtigen Zeichnung: Die 16 steht jetzt im Kästchen, ohne ±.', kr ? ring(ring(v, 160, 248, 18), 304, 248, 18) : ring(v, 128, 328, 24, 18)],
    ]);
  },
};
