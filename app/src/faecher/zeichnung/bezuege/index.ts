import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

export const bezuege: Kapitel = {
  id: 'bezuege',
  title: 'Bezüge und Bezugssysteme',
  kurz: 'Bezugselement, A-B, A | B | C, Freiheitsgrade, Bezugsstellen',
  formeln: [
    { name: 'Bezugselement → Bezug', f: 'reale Fläche am Teil → ideales Element (Ebene, Achse, Punkt)', g: 'liegt von aussen an, ausserhalb des Materials (wie der Messtisch)' },
    { name: 'Dreieck setzen', f: 'Fläche → Dreieck auf die Fläche · Achse/Mittelebene → Dreieck an die Masslinie', g: 'Dreieck leer oder ausgefüllt: kein Unterschied' },
    { name: 'Einzelbezug', f: 'A', g: 'ein Bezugselement' },
    { name: 'Gemeinsamer Bezug', f: 'A-B in einem Feld', g: 'zwei Elemente zusammen, z. B. zwei Lagersitze = eine Achse' },
    { name: 'Bezugssystem', f: 'A | B | C in drei Feldern', g: 'Reihenfolge = Reihenfolge beim Ausrichten, nicht das Alphabet' },
    { name: 'Freiheitsgrade', f: '6 = 3 Verschiebungen + 3 Drehungen', g: 'frei = 6 − gesperrt' },
    { name: '3-2-1', f: 'primär 3 + sekundär 2 + tertiär 1 = 6', g: 'Berührpunkte = gesperrte Freiheitsgrade (drei Ebenen)' },
    { name: 'Gesperrt je Bezug', f: 'Ebene 3 · Achse 4 · Kugelmitte 3', g: 'Ebene: 1 Verschiebung + 2 Drehungen; Achse: 2 + 2; Punkt: 3 Verschiebungen' },
    { name: 'Situationselement', f: 'Ebene → Ebene · Zylinder → Gerade · Kugel → Punkt · Kegel → Gerade + Punkt', g: 'davon aus werden Richtung und Ort gemessen' },
    { name: 'Modifikator ><', f: 'B >< im Bezugsfeld', g: 'B richtet nur die Richtung aus (Drehungen), nicht den Ort' },
    { name: 'Bezugsstellen', f: 'Punkt: × · Linie: ×—× · Fläche: schraffiert', g: 'Kreis: oben Grösse, unten A1; Lage mit TED-Mass' },
  ],
  karten: [
    { id: 'begriffe', title: 'Bezugselement und Bezug', ziel: 'Du unterscheidest die reale Fläche vom idealen Bezug und setzt das Bezugsdreieck richtig.' },
    { id: 'arten', title: 'Einzel, gemeinsam, System', ziel: 'Du erkennst Einzelbezug, gemeinsamen Bezug A-B und Bezugssystem A | B | C und füllst sie im Rahmen aus.', hilfreich: ['begriffe'] },
    { id: 'reihenfolge', title: 'Primär, sekundär, tertiär', ziel: 'Du ordnest die Bezüge nach der Auflage (3-2-1) und weisst, warum die Reihenfolge zählt.', hilfreich: ['arten'] },
    { id: 'freiheit', title: 'Freiheitsgrade', ziel: 'Du zählst gesperrte und freie Freiheitsgrade und nennst das Situationselement eines Bezugs.', hilfreich: ['reihenfolge'] },
    { id: 'stellen', title: 'Bezugsstellen', ziel: 'Du liest Bezugsstellen (Punkt, Linie, Fläche) und ihre Kreise und weisst, wozu man sie bei rohen Flächen braucht.', hilfreich: ['reihenfolge'] },
  ],
  erkl: ERKL['bezuege'],
  aufgaben: AUFGABEN,
};
