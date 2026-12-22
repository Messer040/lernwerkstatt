import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_KAP8 } from './aufgaben-kap8';

export const gpsWerkstatt: Kapitel = {
  id: 'werkstatt',
  title: 'GPS-Werkstatt: Rahmen ausfüllen',
  kurz: 'Toleranzindikator mit dem Dialog wie in SolidWorks ausfüllen',
  formeln: [
    { name: 'Aufbau', f: 'Symbol | Toleranz 1 | Primär | Sekundär | Tertiär', g: 'Bezugsfelder nur, wenn es einen Bezug braucht' },
    { name: 'Formtoleranz', f: 'Geradheit, Ebenheit, Rundheit, Zylindrizität', g: 'nie ein Bezug' },
    { name: 'Richtungstoleranz', f: 'Parallelität, Rechtwinkligkeit, Neigungswinkel', g: 'immer ein Bezug' },
    { name: 'Ortstoleranz', f: 'Position, Koaxialität, Symmetrie', g: 'Koaxialität und Symmetrie immer mit Bezug' },
    { name: 'Lauftoleranz', f: 'Einfacher Lauf (auch Rund-/Planlauf), Gesamtlauf', g: 'immer mit Bezugsachse, gemessen beim Drehen' },
    { name: '⌀ vor dem Wert', f: 'Achse toleriert → Zone ist ein Zylinder → ⌀', g: 'Fläche toleriert → Zone zwischen zwei Ebenen → kein ⌀' },
    { name: 'Achse oder Fläche?', f: 'Pfeil in Verlängerung der Masslinie = Achse oder Mittelebene', g: 'Pfeil deutlich neben der Masslinie = Fläche' },
    { name: 'Gemeinsamer Bezug', f: 'A-B in einem Feld', g: 'zwei Lagersitze bilden zusammen eine Achse' },
    { name: 'Modifikator (M)', f: 'direkt hinter dem Toleranzwert', g: 'Maximum-Material-Bedingung, z. B. für Bolzen und Bohrung' },
    { name: 'Gestapelt', f: 'grössere Toleranz oben, kleinere unten', g: 'z. B. Parallelität 0,05 A über Ebenheit 0,02' },
  ],
  karten: [
    { id: 'form', title: 'Formtoleranzen', ziel: 'Du füllst Rahmen für Formtoleranzen aus und lässt den Bezug weg.' },
    { id: 'richtung', title: 'Richtung mit Bezug', ziel: 'Du wählst Parallelität, Rechtwinkligkeit oder Neigungswinkel und setzt ⌀ nur bei Achsen.', hilfreich: ['form'] },
    { id: 'ort', title: 'Ort und Lauf', ziel: 'Du unterscheidest Koaxialität, Symmetrie, Einfachen Lauf und Gesamtlauf.', hilfreich: ['richtung'] },
    { id: 'setzen', title: 'Hinweispfeil und Bezug setzen', ziel: 'Du setzt den Hinweispfeil auf die Fläche oder in Verlängerung der Masslinie und das Bezugsdreieck an die richtige Stelle.', hilfreich: ['richtung'] },
    { id: 'lesen', title: 'Rahmen lesen', ziel: 'Du liest einen fertigen Toleranzindikator: Was ist toleriert, wie sieht die Zone aus, wie wird geprüft?', hilfreich: ['setzen'] },
    { id: 'fehler', title: 'Fehler finden', ziel: 'Du findest Fehler in fremden Zeichnungen: falsches Symbol, fehlender Bezug, ⌀ zu viel oder zu wenig, Pfeil oder Dreieck am falschen Ort.', hilfreich: ['lesen'] },
    { id: 'pruefen', title: 'Prüfen mit der Messuhr', ziel: 'Du wertest Messuhr-Anzeigen aus und entscheidest: gut oder Ausschuss. Du unterscheidest Einfachen Lauf und Gesamtlauf.', hilfreich: ['lesen'] },
    { id: 'baukasten', title: 'Baukasten (Zufall)', ziel: 'Endlos üben: zufälliges Teil, zufälliger Wert und Bezug. Rahmen ausfüllen oder Fehler finden.', hilfreich: ['fehler'] },
    { id: 'mehr', title: 'Gestapelt, Modifikator, drei Bezüge', ziel: 'Du füllst zusammengesetzte Rahmen aus, setzt (M) und ordnest Primär, Sekundär, Tertiär.', hilfreich: ['ort'] },
  ],
  erkl: ERKL['werkstatt'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_KAP8],
};
