// Kapitel «GPS: Richtung und Ort mit Bezugssystem» (A16, GPS-Paket G6, 22.12.2026).
// Namen nach Normen-Auszug S. 127: Neigungswinkel, Einfacher Lauf, Gesamtlauf.
import type { Begriff, Kapitel } from '../../../core/types';
import { z } from '../../../core/gps';
import { nurRahmen } from '../bezuege/bilder';
import { AUFGABEN } from './aufgaben';

const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const gpsRichtungOrt: Kapitel = {
  id: 'richtungort',
  title: 'GPS: Richtung und Ort mit Bezugssystem',
  kurz: 'Zone wählen, Neigungswinkel, zweiter Bezug, Profil, Geradheit, Koaxialität, Einfacher Lauf und Gesamtlauf',
  formeln: [
    { name: 'Achse zu Achse', f: '∥ | ⌀t | A → Zylinder parallel zu A', g: 'Zone ist rund, darum ⌀ (NA S. 140)' },
    { name: 'Achse zu Ebene', f: '∥ | t | B → zwei Ebenen parallel zu B', g: 'kein ⌀; seitliches Schwenken bleibt frei (NA S. 140)' },
    { name: 'Neigungswinkel ∠ (auch Neigung)', f: 'Winkel im Rechteck (TED), Zone t in mm', g: 'nur für Winkel, die nicht 0° oder 90° sind; Achse: ⌀t' },
    { name: 'Winkelfehler in mm', f: 'f = L · tan Δα ≤ t', g: 'L = Länge des Elements in mm, Δα = Winkelfehler in °, 1° = 60′' },
    { name: 'Messlänge umrechnen', f: 'f = Δh · L : L_M', g: 'Δh = gemessener Unterschied, L_M = Messlänge, L = Länge des Elements, alles in mm' },
    { name: 'Zweiter Bezug bei der Richtung', f: '⊥ | t | A | B', g: 'nur A: Zone darf sich um die Senkrechte zu A drehen; mit B steht sie fest' },
    { name: 'Geradheit am Zylinder', f: 'Pfeil am Mantel: Mantellinie · Pfeil an der Masslinie mit ⌀: Achse', g: 'Tonne: Mantel krumm, Achse gerade (NA S. 139)' },
    { name: 'Profil ⌒ ⌓', f: 'Zone je t : 2 auf beiden Seiten der idealen Fläche', g: 'ohne Bezug: nur Form; mit Bezug: auch Richtung und Ort; Form mit TED' },
    { name: 'Koaxialität', f: 'f = 2 · e ≤ t', g: 'e = Achsversatz in mm, t = ⌀ der Zone in mm (NA S. 141)' },
    { name: 'Achsversatz aus 4 Werten', f: 'e = √(e_x² + e_y²)', g: 'e_x = (Wert 0° − Wert 180°) : 2, e_y = (Wert 90° − Wert 270°) : 2' },
    { name: 'Einfacher Lauf ↗', f: 'jede Stelle für sich, grösste Spannweite zählt', g: 'radial: Uhr auf dem Mantel (auch Rundlauf); axial: Uhr auf der Planfläche (auch Planlauf)' },
    { name: 'Gesamtlauf ⌰', f: 'grösster − kleinster Wert der ganzen Fläche', g: 'radial: zwei Zylinder; axial: zwei Ebenen senkrecht zur Achse; immer ≥ Einfacher Lauf' },
    { name: 'Gemeinsamer Bezug', f: 'A-B in einem Feld', g: 'beide Lagersitze bilden eine Achse (NA S. 137); A | B wäre eine Rangordnung' },
  ],
  karten: [
    { id: 'richtung', title: 'Richtung: Zone und zweiter Bezug', ziel: 'Du wählst zwischen Zylinder und zwei Ebenen und weisst, wann ein zweiter Bezug nötig ist.' },
    { id: 'neigung', title: 'Neigungswinkel an Fläche und Achse', ziel: 'Du rechnest Winkelfehler in mm um und tolerierst eine schräge Bohrung mit theoretisch genauem Winkel.', hilfreich: ['richtung'] },
    { id: 'profil', title: 'Geradheit und Profil', ziel: 'Du unterscheidest Mantellinie und Achse und erklärst, was ein Bezug beim Profil ändert.' },
    { id: 'lauf', title: 'Koaxialität, Einfacher Lauf, Gesamtlauf', ziel: 'Du wählst den richtigen Lauf (radial oder axial), wertest Messprotokolle aus und rechnest den Achsversatz.', hilfreich: ['richtung'] },
  ],
  erkl: {
    lesen: ['Orange: toleriertes Element oder Toleranzzone.', 'Violett: Bezug oder Bezugsachse.', 'Winkel und Masse im Rechteck: theoretisch genau, ohne Toleranz.', 'Pfeil an der Masslinie: Achse. Pfeil daneben: Fläche oder Mantellinie.'],
    alltag: 'Ein Bild an der Wand: Die Wand (A) sagt nur, dass es flach anliegt. Erst mit dem Boden (B) weisst du, ob es gerade hängt.',
    falle: 'Beim Achsversatz den Radius mit dem ⌀ der Zone vergleichen. Die Koaxialitätsabweichung ist der doppelte Versatz.',
    test: '⌀ nur bei runder Zone. Winkel im Rechteck, Toleranz in mm. Einfacher Lauf = Stelle für Stelle, Gesamtlauf = ganze Fläche. Koaxialität f = 2 · e.',
  },
  begriffe: [
    q('Wie heisst die Richtungstoleranz ∠, wenn eine Fläche oder Achse schräg zum Bezug steht?', 'Neigungswinkel',
      'Auch «Neigung» genannt. Der Winkel steht als theoretisch genaues Mass im Rechteck. Der Toleranzwert ist trotzdem in mm (NA S. 127, 138).',
      { falle: 'Bei 0° nimmt man Parallelität, bei 90° Rechtwinkligkeit.', bild: () => nurRahmen([z('neigung', '0,05', ['A', 'B'], { zone: '⌀' })], 'Neigungswinkel einer Achse') }),
    q('Welche Lauftoleranz prüft jede Messstelle einzeln, ohne dass die Uhr der Fläche entlang fährt?', 'Einfacher Lauf',
      'Symbol ↗. Radial misst man auf dem Mantel (auch Rundlauf), axial auf der Planfläche (auch Planlauf). Die grösste Spannweite einer Stelle zählt (NA S. 127).',
      { bild: () => nurRahmen([z('lauf', '0,02', ['A-B'])], 'Einfacher Lauf zu A-B') }),
    q('Welche Lauftoleranz findet auch eine kegelige Planfläche oder einen kegeligen Mantel?', 'Gesamtlauf',
      'Symbol ⌰. Die Uhr fährt beim Drehen die ganze Fläche ab. Es zählt der grösste minus der kleinste Wert von allen (NA S. 127, 142).',
      { merk: 'Gesamtlauf ist nie kleiner als der Einfache Lauf.', bild: () => nurRahmen([z('gesamtlauf', '0,03', ['A-B'])], 'Gesamtlauf zu A-B') }),
    q('Wie heisst ein Bezug aus zwei Lagersitzen, der mit Bindestrich in einem Feld steht?', 'Gemeinsamer Bezug',
      'A-B: Beide Elemente bilden zusammen eine Bezugsachse. Keiner ist wichtiger als der andere (NA S. 137).',
      { falle: 'A | B in zwei Feldern ist ein Bezugssystem mit Rangordnung.' }),
    q('Welche Ortstoleranz verlangt, dass eine Achse in einem Zylinder um die Bezugsachse liegt?', 'Koaxialität',
      'Die Abweichung ist der doppelte Achsversatz: f = 2 · e. Vor dem Wert steht immer ⌀ (NA S. 141).',
      { bsp: 'Versatz 0,02 mm → Abweichung 0,04 mm.', bild: () => nurRahmen([z('koaxialitaet', '0,04', ['A-B'], { zone: '⌀' })], 'Koaxialität zu A-B') }),
  ],
  aufgaben: AUFGABEN,
};
