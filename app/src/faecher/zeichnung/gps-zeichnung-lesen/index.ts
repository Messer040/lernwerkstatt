// Kapitel «GPS: Ganze Zeichnung lesen» (A16, GPS-Paket G4, 22.12.2026).
// Begriffe und Werte nach Normen-Auszug (NA 2.12 und 2.13). ISO 22081 nur als Zusatz aus dem ISO-GPS-Guide.
import type { Begriff, Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { KLAUSUR } from './klausur';

const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const gpsZeichnungLesen: Kapitel = {
  id: 'gpslesen',
  title: 'GPS: Ganze Zeichnung lesen',
  kurz: 'Fertigungszeichnung mit Bezügen, Toleranzindikatoren und ISO 2768-mK deuten',
  formeln: [
    { name: 'Fläche oder Achse?', f: 'Pfeil an der Masslinie = Achse', g: 'in Verlängerung der Masslinie: Achse oder Mittelebene; auf Kontur oder Hilfslinie, mindestens 4 mm daneben: Fläche (NA S. 131)' },
    { name: 'Schreibweise der Masse', f: '[30] · (30) · 30', g: '[30] im Rechteck: theoretisch genau; (30): Hilfsmass; 30 ohne Angabe: Allgemeintoleranz' },
    { name: 'Grössenmass', f: 'Zylinder oder zwei Flächen, die sich gegenüberliegen', g: 'Stufen und Achsabstände sind Abstände, keine Grössenmasse' },
    { name: 'ISO 2768-m, Längen', f: '±0,1 · ±0,2 · ±0,3 · ±0,5', g: 'bis 6 · über 6 bis 30 · über 30 bis 120 · über 120 bis 400 mm (NA Tab. 114/1)' },
    { name: 'ISO 2768-K, Rechtwinkligkeit', f: '0,4 · 0,6 · 0,8 · 1', g: 'kürzerer Schenkel bis 100 · 300 · 1000 · 3000 mm (NA Tab. 116/2)' },
    { name: 'ISO 2768-K, Lauf', f: '0,2', g: 'ein Wert für alle Grössen; gekennzeichnete Lagerstellen sind der Bezug (NA Tab. 116/3)' },
    { name: 'Position ohne ⌀, Höhe einer Achse', f: 'h_min = h − t : 2, h_max = h + t : 2', g: 'h = theoretisch genaue Höhe, t = Abstand der zwei Ebenen, alles in mm' },
  ],
  karten: [
    { id: 'lesen', title: 'Angaben lesen', ziel: 'Du sagst zu jeder Angabe, welches Element sie toleriert, was Bezug ist und wie die Zone aussieht.' },
    { id: 'allgemein', title: 'Was gilt ohne Angabe?', ziel: 'Du findest zu jedem Mass die Toleranz, in der Zeichnung oder über ISO 2768-mK, und beurteilst ein Messprotokoll.', hilfreich: ['lesen'] },
    { id: 'funktion', title: 'Funktion und Fehler', ziel: 'Du wählst die Angabe nach der Funktion, findest Fehler und skizzierst ein Teil mit allen Angaben selbst.', hilfreich: ['lesen'] },
    { id: 'klausur', title: 'Probeklausur GPS (30 P)', ziel: 'Du löst eine Klausur über alle GPS-Kapitel: Symbole, Zeichnung lesen, Position, Ⓜ, Neigung, Bezugssystem und Lauf.', hilfreich: ['lesen', 'allgemein'] },
  ],
  erkl: {
    lesen: ['Zahl im orangen Kreis: Nummer der Angabe für die Fragen.', 'Schwarzes Dreieck mit Buchstabe: Bezug.', 'Zahl im Rechteck: theoretisch genau. Zahl in Klammern: Hilfsmass.', 'Beim Schriftfeld: Allgemeintoleranzen für alles ohne eigene Angabe.'],
    alltag: 'Eine Zeichnung ist wie ein Vertrag. Du liest nicht nur die fette Zeile, sondern auch das Kleingedruckte beim Schriftfeld.',
    falle: 'Den Pfeil nur ungefähr anschauen. Ein paar Millimeter neben der Masslinie bedeutet Fläche statt Achse.',
    test: 'Reihenfolge beim Lesen: Teil und Funktion, Schriftfeld, Bezüge, Toleranzindikatoren, dann Masse ohne Angabe mit ISO 2768-mK.',
  },
  begriffe: [
    q('Welche Toleranz gilt für Masse ohne eigene Angabe, wenn beim Schriftfeld «ISO 2768-mK» steht?', 'Allgemeintoleranz',
      'm = mittel für Längen- und Winkelmasse, K = Klasse für Form und Lage. Der Wert hängt vom Nennmass ab (NA S. 114–116).',
      { falle: 'Sie gilt nicht für Hilfsmasse in Klammern und nicht für theoretisch genaue Masse.' }),
    q('Wie heisst ein Mass an einem Zylinder oder an zwei parallelen Flächen, die sich gegenüberliegen?', 'Grössenmass',
      'Zum Beispiel ein Durchmesser, eine Nutbreite oder eine Plattendicke. Nur hier ist die Hüllbedingung Ⓔ möglich.',
      { falle: 'Eine Stufe ist ein Abstand: Beide Flächen schauen in dieselbe Richtung.' }),
    q('Welches Element ist toleriert, wenn der Hinweispfeil in Verlängerung der Masslinie eines Durchmessers steht?', 'Achse',
      'Pfeil und Masslinie liegen in einer Flucht: Achse oder Mittelebene. Seitlich davon ist die Fläche gemeint (NA S. 131).',
      { merk: 'Das gilt genauso für das Bezugsdreieck.' }),
    q('Welche Fläche bestimmt bei der Allgemeintoleranz für Rechtwinkligkeit die Spalte der Tabelle?', 'Kürzerer Winkelschenkel',
      'Die Spalte richtet sich nach dem kürzeren Schenkel. Bezug ist das längere Formelement (NA S. 116).'),
  ],
  aufgaben: [...AUFGABEN, ...KLAUSUR],
};
