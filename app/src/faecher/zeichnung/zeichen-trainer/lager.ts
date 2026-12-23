// Karte «Lager»: Lager einzeichnen, Fest- und Loslager sichern, Logikfehler korrigieren.
import type { Task } from '../../../core/types';
import { bruch, K, L } from '../../../core/zeichnen';
import { mm, zeichenAufgabe } from './aufgabe';

export const LAGER: Task[] = [
  zeichenAufgabe<{ x: 0 }>({
    id: 'zl1', karte: 'lager', stufe: 3, familie: 'fehler',
    title: 'Lager einzeichnen und als Festlager sichern',
    varianten: [{ x: 0 }],
    text: () => 'Zeichne das Rillenkugellager 6206 zwischen Welle und Gehäuse ein. Es muss ein <b>Festlager</b> sein. Ergänze darum den Sicherungsring in der Nut. Achtung: Am Deckel ist ein Logikfehler. Finde und korrigiere ihn. Gezeichnet ist nur die obere Hälfte.',
    tipps: () => ['Festlager heisst: Innenring und Aussenring sind auf beiden Seiten gehalten. Zähle die vier Stellen durch.', 'Rechts halten schon die Wellenschulter und die Gehäuseschulter.', 'Links aussen: Berührt der Deckel den Aussenring wirklich?', 'Radiere die Endkante des Deckels weg. Verlängere den Rand bis zum Lager.'],
    blatt: () => ({
      daten: [['Lager 6206', '30 / 62 × 16'], ['Innenring', '⌀30 bis ⌀40'], ['Aussenring', '⌀52 bis ⌀62'], ['Kugel', '⌀10 auf ⌀46'], ['Sicherungsring', '2 breit, aussen ⌀36']],
      box: [-2, -57, 90, 66], snap: 1, radier: true,
      info: (x, y) => `von links ${mm(x - 10)} · von Achse ${mm(-y)} (⌀${mm(-2 * y)})`,
      geg: [
        L('m', 3, 0, 82, 0), L('b', 10, 0, 10, -15), L('b', 10, -15, 28, -15), L('b', 28, 0, 28, -15), L('b', 28, -14, 30, -14), L('b', 30, 0, 30, -15), L('b', 30, -15, 46, -15), L('b', 46, 0, 46, -18), L('b', 46, -18, 75, -18), bruch(75, 0, -18, 2, 1),
        L('b', 22, -31, 46, -31), L('b', 46, -18, 46, -31), L('b', 46, -28, 65, -28), L('b', 65, -18, 65, -50), L('b', 22, -31, 22, -50), bruch(-50, 22, 65, 4, 1.2, true),
        L('b', 12, -15, 12, -44), L('b', 12, -44, 22, -44), L('b', 12, -21, 22, -21), L('b', 22, -15, 22, -27), L('b', 22, -27, 26, -27), L('b', 26, -15, 26, -31, { f: 0 }),
      ],
      gh: [[55, -40, 1]], text: [[67, -42, 'Gehäuse'], [2, -47, 'Deckel'], [60, -7, 'Welle', 'middle']],
      sol: [
        { n: 'Deckel drückt auf den Aussenring', w: 'Logikfehler: Zwischen Deckel und Lager war ein Spalt. Der Aussenring konnte nach links wandern. Beim Festlager ist er auf beiden Seiten fest.', s: [L('b', 26, -27, 30, -27)] },
        { n: 'Seitenkanten des Lagers', w: 'Das Lager ist 16 breit. Rechts liegt es an Wellenschulter und Gehäuseschulter an.', s: [L('b', 30, -15, 30, -31), L('b', 46, -15, 46, -31)] },
        { n: 'Innenring', w: 'Der Innenring geht bis ⌀40. An der Kugel ist die Linie unterbrochen.', s: [L('b', 30, -20, 34, -20), L('b', 42, -20, 46, -20)] },
        { n: 'Aussenring', w: 'Der Aussenring beginnt bei ⌀52. An der Kugel ist die Linie unterbrochen.', s: [L('b', 30, -26, 34, -26), L('b', 42, -26, 46, -26)] },
        { n: 'Kugel ⌀10', w: 'Die Kugelmitte liegt auf ⌀46, also 23 mm über der Achse.', s: [K(38, -23, 5)] },
        { n: 'Sicherungsring in der Nut', w: 'Er hält den Innenring links. Rechts hält die Wellenschulter. So ist auch der Innenring auf beiden Seiten fest.', s: [L('b', 28, -15, 28, -18), L('b', 28, -18, 30, -18)] },
        { n: 'Beide Ringe gleich schraffiert', w: 'Die Ringe gehören zum selben Lager. Die Kugel schraffiert man nie.', h: [[32, -17.5], [32, -28.5]], hg: 'A' },
        { n: 'Deckel gegengleich zum Gehäuse', w: 'Deckel und Gehäuse berühren sich. Darum verschiedene Richtungen.', h: [[17, -35]], hg: 'B', nicht: 1 },
      ],
      auch: [L('m', 31, -23, 45, -23), L('m', 38, -16, 38, -30)],
      leer: [[38, -23], [20, -7], [60, -12], [38, -7]], leerT: 'Kugel oder Welle schraffiert. Beide schneidet man längs nicht.',
      schwarz: [[29, -16.5]],
      beleg: { art: 'buch', text: 'Fest- und Loslagerung (KRBK 2, S. 114), Lagermasse nach Tabellenbuch. Vereinfacht: Sicherungsring 2 statt 1,5 mm breit, Deckelschrauben weggelassen.' },
    }),
  }),
];
