import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';

export const stueckliste: Kapitel = {
  id: 'stueckliste',
  title: 'Gruppenzeichnung und Stückliste',
  kurz: 'Stückliste, Normbezeichnungen, Festigkeitsklassen, Werkstoffe, Teilzeichnung lesen, Montage',
  formeln: [
    { name: 'Stückliste', f: 'Pos. · Stk. · Benennung (Einzahl) · Norm-Kurzbezeichnung · Bemerkung', g: 'Pos. 1 unten über dem Schriftfeld, nach oben steigend' },
    { name: 'Schraube', f: 'Norm – Gewinde × Länge – Festigkeitsklasse', g: 'z. B. ISO 4762-M8×20-8.8; Länge ab Kopfauflage' },
    { name: 'Festigkeitsklasse a.b', f: 'Rm = a · 100 N/mm² · Re = a · b · 10 N/mm²', g: '8.8: Rm 800, Re 640' },
    { name: 'Werkstoffe', f: 'C-Kennzahl : 100 · niedriglegiert Cr, Mn, Ni, Si : 4 · X = hochlegiert (Zahlen = %)', g: 'S235: Re ≥ 235 N/mm²' },
    { name: 'Spiel', f: 'Höchstspiel = ES − ei · Mindestspiel = EI − es', g: 'auch für Einstich und Haltestück' },
    { name: 'Gestreckte Länge', f: 'Bogen = π · d_m · α : 360°', g: 'in der neutralen Faser' },
  ],
  karten: [
    { id: 'regeln', title: 'Regeln', ziel: 'Du füllst eine Stückliste richtig aus und kennst die Regeln der Gruppenzeichnung.' },
    { id: 'norm', title: 'Normteile und Werkstoffe', ziel: 'Du liest und bildest Normbezeichnungen, Festigkeitsklassen und Werkstoffkurzzeichen.' },
    { id: 'rechnen', title: 'Rechnen mit Zeichnungsangaben', ziel: 'Du rechnest Spiel, gestreckte Länge und Grenzmasse aus einer Zeichnung.', hilfreich: ['regeln'] },
    { id: 'lesen', title: 'Zeichnung lesen', ziel: 'Du verstehst Funktion und Montage einer Baugruppe aus der Zeichnung.', hilfreich: ['regeln'] },
  ],
  begriffe: [
    { wort: 'Stückliste', erkl: 'Liste aller Teile einer Baugruppe mit Position, Menge, Benennung, Norm und Werkstoff.', frage: 'Wie heisst die Liste auf der Gruppenzeichnung, die alle Teile nennt?' },
    { wort: 'Positionsnummer', erkl: 'Nummer im Kreis, die ein Teil der Gruppenzeichnung mit der Stückliste verbindet.', frage: 'Was verbindet ein Teil der Gruppenzeichnung mit seiner Zeile in der Stückliste?' },
    { wort: 'Festigkeitsklasse', erkl: 'Zwei Zahlen a.b bei Schrauben: Rm = a · 100, Re = a · b · 10 N/mm².', frage: 'Wie heisst die Angabe 8.8 bei einer Schraube?' },
    { wort: 'Gebrauchslage', erkl: 'Lage, in der eine Baugruppe eingebaut ist. So zeichnet man Gruppenzeichnungen.', frage: 'In welcher Lage zeichnet man Gruppenzeichnungen vorzugsweise?' },
    { wort: 'Strich-Zweipunkt-Linie', erkl: 'Schmale Linie für angrenzende Teile und Endlagen beweglicher Teile.', frage: 'Mit welcher Linie zeichnet man angrenzende Teile, die nicht zur Baugruppe gehören?' },
  ],
  erkl: ERKL['stueckliste'],
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
