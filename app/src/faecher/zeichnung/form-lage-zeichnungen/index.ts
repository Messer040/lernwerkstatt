import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

export const formLageZeichnungen: Kapitel = {
  id: 'flzeichnung',
  title: 'Form und Lage: Zeichnungen lesen',
  kurz: 'Ganze Teilzeichnungen: Rahmen lesen, eintragen, Fehler finden, Toleranzzone prüfen',
  formeln: [
    { name: 'Pfeil an der Kontur', f: 'toleriert ist die Fläche oder Linie', g: 'Pfeil in Verlängerung der Masslinie: Achse oder Mittelebene' },
    { name: 'Bezugsdreieck', f: 'auf der Kontur = Fläche · in Verlängerung der Masslinie = Achse', g: 'jeder Buchstabe im Rahmen muss in der Zeichnung vorkommen' },
    { name: 'Bezug nötig?', f: 'Form: nie · Richtung, Lauf, Koaxialität, Symmetrie: immer · Position, Profil: frei', g: '' },
    { name: '⌀ vor dem Wert', f: 'nur wenn die Zone ein Zylinder oder Kreis ist', g: 'z. B. Achse einer Bohrung bei Position oder Rechtwinkligkeit' },
    { name: 'Positionsabweichung', f: 'e = √(Δx² + Δy²) · gut, wenn 2 · e ≤ Toleranz ⌀', g: 'Δx, Δy = gemessene Abweichungen in mm' },
  ],
  karten: [
    { id: 'lesen', title: 'Zeichnung lesen', ziel: 'Du erklärst, was jeder Toleranzrahmen in einer ganzen Teilzeichnung verlangt.' },
    { id: 'eintragen', title: 'Rahmen eintragen', ziel: 'Du wählst Symbol, Zone, Wert und Bezug aus der Funktion des Teils.', hilfreich: ['lesen'] },
    { id: 'fehler', title: 'Fehler finden', ziel: 'Du findest falsche Rahmen: Bezug bei Formtoleranz, fehlender Bezug, falsches ⌀, unbekannter Buchstabe.', hilfreich: ['lesen'] },
    { id: 'zone', title: 'Toleranzzone prüfen', ziel: 'Du beurteilst Messwerte: Liegt das Element in der Zone?', hilfreich: ['lesen'] },
  ],
  begriffe: [
    { wort: 'Toleranzrahmen', erkl: 'Kästchen mit Symbol, Toleranzwert und Bezügen. Ein Pfeil zeigt auf das tolerierte Element.', frage: 'Wie heisst das Kästchen mit Symbol, Wert und Bezug?' },
    { wort: 'Toleranzzone', erkl: 'Bereich, in dem das tolerierte Element liegen muss: zwischen zwei Geraden, zwei Ebenen oder in einem Zylinder.', frage: 'Wie heisst der Bereich, in dem das tolerierte Element liegen muss?' },
    { wort: 'Einschränkende Festlegung', erkl: 'Zusatz wie 0,01/100: Die Toleranz gilt auf jeder beliebigen Länge von 100 mm.', frage: 'Wie nennt man eine Angabe wie 0,01/100 im Toleranzrahmen?' },
  ],
  erkl: ERKL['flzeichnung'],
  aufgaben: AUFGABEN,
};
