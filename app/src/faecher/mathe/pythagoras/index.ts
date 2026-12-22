// Kapitel «Pythagoras» (Paket P4, 10.12.2026). Quellen: Rechenbuch Metall S. 35–37, QN Pythagoras (BBZ BL).
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../formelsatz';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN, flach } from './aufgaben';
import * as B from './bilder';

const fo = (s: string) => eq(alsHtml(flach(s)));
const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const pythagoras: Kapitel = {
  id: 'pythagoras',
  title: 'Pythagoras',
  kurz: 'Hypotenuse und Katheten, Diagonalen, Höhen, Vierkant und Sechskant, Lochabstand, Achsabstand',
  formeln: [
    { name: 'Lehrsatz des Pythagoras', f: fo('c² = a² + b²'), g: 'c = Hypotenuse (gegenüber dem rechten Winkel), a und b = Katheten. Alle in der gleichen Einheit' },
    { name: 'Hypotenuse', f: fo('c = √[a² + b²]'), g: 'Hypotenuse gesucht: plus' },
    { name: 'Kathete', f: `${fo('a = √[c² − b²]')} &nbsp; ${fo('b = √[c² − a²]')}`, g: 'Kathete gesucht: minus, die Hypotenuse steht vorne' },
    { name: 'Raumdiagonale', f: fo('l_2 = √[a² + b² + c²]'), g: 'Quader mit den Kanten a, b, c' },
    { name: 'Höhe im gleichschenkligen Dreieck', f: fo('h = √[s² − ([b|2])²]'), g: 's = Schenkel, b = Grundseite. Gleich beim Kegel: Schenkel = Mantelhöhe h_s (TB, RB), b = Durchmesser' },
    { name: 'Höhe im gleichseitigen Dreieck', f: fo('h = [a|2] · √[3]'), g: 'a = Seite. h ≈ 0,866 · a' },
    { name: 'Vierkant', f: fo('e = SW · √[2]'), g: 'e = Eckmass = kleinster Rundstahl, SW = Schlüsselweite. SW ≈ 0,707 · e' },
    { name: 'Sechskant', f: fo('e = [2 · SW|√[3]]'), g: 'e = Eckmass = kleinster Rundstahl. e ≈ 1,155 · SW' },
    { name: 'Abflachung, Kreisabschnitt', f: fo('x = 2 · √[([d|2])² − ([d|2] − t)²]'), g: 'x = Breite der Fläche, d = Durchmesser, t = Frästiefe' },
  ],
  karten: [
    { id: 'satz', title: 'Satz und Umstellen', ziel: 'Du erkennst Hypotenuse und Katheten in jeder Lage, rechnest jede Seite aus und prüfst einen rechten Winkel.' },
    { id: 'koerper', title: 'Diagonalen, Höhen, Körper', ziel: 'Du findest das rechtwinklige Dreieck in Rahmen, Quader, Dachbinder, Kegel und Pyramidenstumpf.', hilfreich: ['satz'] },
    { id: 'kreis', title: 'Kreis und Rundstahl', ziel: 'Du rechnest Lochkreis, Vierkant, Sechskant, Abflachung, Kugelzapfen und Anschnitt mit dem Radius als Hilfslinie.', hilfreich: ['satz'] },
    { id: 'technik', title: 'Abstände in der Werkstatt', ziel: 'Du rechnest schräge Lochabstände, Achsabstände, Streben und Leitern, auch mit zwei Dreiecken.', hilfreich: ['satz'] },
  ],
  erkl: {
    lesen: [
      'Der <b>Viertelkreis mit Punkt</b> zeigt den rechten Winkel. Gegenüber liegt die Hypotenuse.',
      '<span class="cL">Blau</span> sind Längen und Masse. Ein Mass mit Fragezeichen ist gesucht.',
      'Im Lösungsbild ist das rechtwinklige Hilfsdreieck <b>gelb</b>. <span class="cR">Violett</span> ist die gesuchte Grösse.',
      'Alle Bilder sind im richtigen Verhältnis gezeichnet. Du kannst dein Resultat also abschätzen.',
    ],
    alltag: 'Du gehst quer über eine rechteckige Wiese statt aussen herum. Der schräge Weg ist die Hypotenuse. Er ist länger als jede einzelne Seite, aber kürzer als beide zusammen.',
    falle: 'Wurzel vergessen, bei einer Kathete addiert statt subtrahiert, oder den Durchmesser statt den Radius genommen.',
    test: 'Zuerst das rechtwinklige Dreieck suchen und einzeichnen. Dann fragen: Ist die Hypotenuse gesucht (plus) oder eine Kathete (minus)? Am Schluss Wurzel ziehen und prüfen: Die Hypotenuse muss die längste Seite sein.',
  },
  begriffe: [
    q('Wie heisst die längste Seite im rechtwinkligen Dreieck?', 'Hypotenuse', 'Sie liegt dem rechten Winkel gegenüber und berührt ihn nicht.', { merk: 'In der Formel steht sie allein: c² = a² + b².', falle: 'Die unterste Seite nehmen. Nur der rechte Winkel zählt.', bild: () => B.dreieck({ a: 100, b: 60, rot: 215, lc: 'c' }) }),
    q('Wie heissen die beiden Seiten, die den rechten Winkel einschliessen?', 'Katheten', 'Sie stehen senkrecht aufeinander. Ihre Quadrate ergeben zusammen das Quadrat der längsten Seite.', { bild: () => B.dreieck({ a: 100, b: 60, rot: 140, la: 'a', lb: 'b' }) }),
    q('Welcher Lehrsatz verbindet die drei Seiten im rechtwinkligen Dreieck?', 'Satz des Pythagoras', 'c² = a² + b². Aus zwei Seiten bekommt man die dritte.', { falle: 'Er gilt nur, wenn ein Winkel genau 90° ist.', bild: () => B.dreieck({ a: 4, b: 3, rot: 180, quadrate: ['a²', 'b²', 'c²'] }) }),
    q('Welche Rechenart hebt das Quadrat wieder auf?', 'Wurzel ziehen', 'Aus c² = 2500 mm² wird c = 50 mm. Auch die Einheit wird von mm² zu mm.', { falle: 'Die Wurzel gehört über die ganze Summe, nicht über jedes Glied einzeln.', bsp: '√(9 + 16) = 5, aber 3 + 4 = 7.' }),
    q('Wie heisst die schräge Strecke durch einen Quader, von einer Ecke zur gegenüberliegenden?', 'Raumdiagonale', 'Man rechnet zweimal Pythagoras: zuerst in der Grundfläche, dann mit der Höhe.', { merk: 'l = √(a² + b² + c²)', bild: () => B.quader({ a: 240, b: 150, c: 110, la: 'a', lb: 'b', lc: 'c', l1: 'l_1', l2: '*l_2', loes: true }) }),
    q('Wie heisst ein Dreieck mit zwei gleich langen Seiten?', 'Gleichschenklig', 'Die Höhe halbiert die Grundseite. So entstehen zwei gleiche rechtwinklige Dreiecke.', { falle: 'Mit der ganzen Grundseite rechnen statt mit der halben.', bsp: 'Dachbinder, Kegel von vorne.', bild: () => B.gleich({ art: 'platte', b: 120, h: 80, lb: 'b', ls: 's', lh: 'h' }) }),
    q('Wie heisst ein Dreieck mit drei gleich langen Seiten?', 'Gleichseitig', 'Alle Winkel sind 60°. Die Höhe ist h = a : 2 · √3.', { merk: 'h ≈ 0,866 · a', bild: () => B.gleich({ art: 'platte', b: 1, h: Math.sqrt(3) / 2, lb: 'a', ls: 'a', lh: 'h' }) }),
    q('Wie heisst beim Sechskant der Abstand zweier gegenüberliegender Flächen?', 'Schlüsselweite', 'Kurzzeichen SW. Der Gabelschlüssel greift an diesen Flächen.', { falle: 'Nicht mit dem grösseren Mass über die Ecken verwechseln.', bild: () => B.sechskant({ ld: 'e', lsw: 'SW' }) }),
    q('Wie heisst beim Vierkant oder Sechskant das Mass von Ecke zu Ecke?', 'Eckmass', 'Kurzzeichen e. So dick muss der Rundstahl mindestens sein, damit die Ecken scharf werden.', { merk: 'Vierkant: 1,414 · SW. Sechskant: 1,155 · SW.', bild: () => B.vierkant({ ld: 'e', lsw: 'SW' }) }),
    q('Wie heisst die gerade Strecke auf dem Kegelmantel vom Rand bis zur Spitze?', 'Mantelhöhe', 'Formelzeichen h_s (Tabellenbuch, Rechenbuch). Sie ist die Hypotenuse, Höhe und Radius sind die Katheten.', { falle: 'Mit der Höhe verwechseln. Die Höhe steht senkrecht und ist kürzer.', bild: () => B.gleich({ art: 'kegel', b: 90, h: 100, lb: '⌀d', ls: 'h_s', lh: 'h' }) }),
    q('Wie heisst die gerade Verbindung zweier Punkte auf einem Kreis?', 'Sehne', 'Sie entsteht zum Beispiel, wenn man eine Welle abflacht. Die Linie von der Kreismitte senkrecht darauf halbiert sie.', { merk: 'Hilfsdreieck: Radius, Abstand von der Mitte, halbe Breite.', bild: () => B.abflachung({ d: 100, t: 18, ld: '⌀d', lt: 't', lx: 'x' }) }),
    q('Wie heisst der Weg, den ein Fräser vom ersten Berühren bis zur vollen Frästiefe zurücklegt?', 'Anschnitt', 'Formelzeichen l_s. Beim Scheibenfräser gilt l_s = √(d · a − a²).', { bild: () => B.fraeser({ d: 100, a: 14, ld: '⌀d', la: 'a', ls: 'l_s' }) }),
  ],
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
