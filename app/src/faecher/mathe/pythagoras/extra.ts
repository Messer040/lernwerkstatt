// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel Pythagoras.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

/** Leer: Jeder Lösungsweg zeigt seine Formel ohne Zahlen schon selbst, mit Wurzel- und Bruchstrich. */
export const FORMELN: Record<string, string[]> = {};

const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `py-${id}`, thema: 'Pythagoras', art, titel, text, kapitel: 'pythagoras', quelle: `${quelle}, 10.12.2026`, datum: '2026-12-10', ...o,
});
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;

export const WISSEN: Wissen[] = [
  w('satz', 'formel', 'Lehrsatz des Pythagoras', 'Er gilt nur im rechtwinkligen Dreieck. c ist die Hypotenuse, a und b sind die Katheten. Das Quadrat über c ist genau so gross wie die Quadrate über a und b zusammen.', RB('35'), { formel: 'c² = a² + b²', bild: 'py-quadrate' }),
  w('seiten', 'begriff', 'Hypotenuse und Katheten', 'Die <b>Hypotenuse</b> liegt dem rechten Winkel gegenüber und ist die längste Seite. Die beiden <b>Katheten</b> schliessen den rechten Winkel ein. Das gilt in jeder Lage, auch wenn das Dreieck gedreht ist.', RB('35'), { bild: 'py-dreieck' }),
  w('umstellen', 'formel', 'Plus oder minus?', 'Hypotenuse gesucht: Quadrate <b>addieren</b>. Kathete gesucht: Quadrat der Hypotenuse <b>minus</b> Quadrat der anderen Kathete. Am Schluss immer die Wurzel ziehen.', RB('35'), { formel: 'c = √(a² + b²) · b = √(c² − a²)' }),
  w('probe', 'merksatz', 'Rechten Winkel prüfen', 'Stimmt a² + b² = c², ist der Winkel genau 90°. Ist die gemessene Diagonale zu lang, ist der Winkel gegenüber grösser als 90°. Ist sie zu kurz, ist er kleiner. Merkzahlen: 3, 4 und 5, z. B. 300, 400 und 500 mm.', 'Lernwerkstatt'),
  w('raum', 'formel', 'Raumdiagonale im Quader', 'Zuerst die Diagonale der Grundfläche rechnen, dann mit der Höhe nochmals Pythagoras. In einem Schritt: alle drei Quadrate addieren und die Wurzel ziehen.', RB('36'), { formel: 'l_2 = √(a² + b² + c²)', bild: 'py-quader' }),
  w('hoehe', 'formel', 'Höhe im gleichschenkligen Dreieck', 'Die Höhe halbiert die Grundseite b. So entstehen zwei gleiche rechtwinklige Dreiecke mit der Schräge s als Hypotenuse. Sind alle drei Seiten gleich lang (a), gilt h = a : 2 · √3, also etwa 0,866 · a.', RB('35'), { formel: 'h = √(s² − (b : 2)²)', bild: 'py-hoehe' }),
  w('vierkant', 'formel', 'Vierkant aus Rundstahl', 'Das Eckmass e ist die Diagonale des Vierkants. Der Rundstahl muss mindestens so dick sein. Umgekehrt ist die grösste Schlüsselweite am Bolzen SW = d : √2, also etwa 0,707 · d.', RB('36'), { formel: 'e = SW · √2 ≈ 1,414 · SW', bild: 'py-vierkant' }),
  w('sechskant', 'formel', 'Sechskant aus Rundstahl', 'Die Seite des Sechskants ist so lang wie der Radius D : 2. Das Dreieck hat die Katheten SW : 2 und D : 4 und die Hypotenuse D : 2.', RB('36'), { formel: 'D = 2 · SW : √3 ≈ 1,155 · SW', bild: 'py-sechskant' }),
  w('sehne', 'formel', 'Abflachung an der Welle', 'Die Hypotenuse ist der Radius d : 2. Die eine Kathete geht von der Mitte zur Fläche: k = d : 2 − t. Die andere ist die halbe Breite. Gleich rechnet man den Kugelzapfen, den Brinell-Eindruck und den Anschnitt beim Fräsen.', RB('35–37'), { formel: 'x = 2 · √((d : 2)² − (d : 2 − t)²)', bild: 'py-abflachung' }),
  w('zahntrieb', 'merksatz', 'Schräger Achsabstand', 'Berühren sich zwei Teilkreise, ist der Achsabstand a = (d_1 + d_2) : 2. Liegen die Lager nicht auf gleicher Höhe, ist a die Hypotenuse. Das waagrechte Mass x ist dann kürzer als a.', `QN Pythagoras (BBZ BL), ${RB('36')}`, { formel: 'x = √(a² − h²)', bild: 'py-zahntrieb' }),
  w('fehler', 'merksatz', 'Die vier häufigsten Fehler', '1. Wurzel vergessen: Das Resultat ist riesig und hat die Einheit mm². 2. Plus statt minus bei einer Kathete: Sie wird länger als die Hypotenuse. 3. Durchmesser statt Radius. 4. Grundseite nicht halbiert.', 'Lernwerkstatt'),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'py-quadrate': () => B.dreieck({ a: 4, b: 3, rot: 180, quadrate: ['a² = 16', 'b² = 9', 'c² = 25'] }),
  'py-dreieck': () => B.dreieck({ a: 100, b: 60, rot: 35, la: 'Kathete a', lb: 'Kathete b', lc: 'Hypotenuse c' }),
  'py-quader': () => B.quader({ a: 240, b: 150, c: 110, la: 'a', lb: 'b', lc: 'c', l1: 'l_1', l2: '*l_2', loes: true }),
  'py-hoehe': () => B.gleich({ art: 'platte', b: 120, h: 80, lb: 'b', ls: 's', lh: '*h', loes: 'b : 2' }),
  'py-vierkant': () => B.vierkant({ ld: 'e', lsw: 'SW', loes: true }),
  'py-sechskant': () => B.sechskant({ ld: '⌀D', lsw: 'SW', loes: ['D : 4', 'SW : 2', 'D : 2'] }),
  'py-abflachung': () => B.abflachung({ d: 100, t: 18, ld: '⌀d', lt: 't', lx: '*x', loes: ['d : 2', 'k', ''] }),
  'py-zahntrieb': () => B.zahntrieb({ D: 160, d: 100, h: 42, lD: '⌀d_2', ld: '⌀d_1', lh: 'h', lx: '*x', loes: 'a' }),
};
