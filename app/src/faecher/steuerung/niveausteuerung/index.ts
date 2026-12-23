// Kapitel «Schaltschrank-Projekt: Schemas lesen» (23.12.2026). Quelle: Automatiker-Lehrgang S. 98–113; Tabellenbuch Metall S. 431–433, 446–447, 465, 468.
// Eine eigene Anlage (KSS-Hebestation) geht durch alle Unterlagen. Verwandt: Grundschaltungen in Steuerung › Relaissteuerung und Elektropneumatik, Stücklisten in Zeichnung.
import type { Kapitel, Task } from '../../../core/types';
import { BEGRIFFE } from './extra';
import { LESEN } from './lesen';
import { VERDRAHTEN } from './verdrahten';
import { BAU } from './bau';

const aufgaben: Task[] = [...LESEN, ...VERDRAHTEN, ...BAU];

export const niveausteuerung: Kapitel = {
  id: 'niveausteuerung',
  title: 'Schaltschrank-Projekt: Schemas lesen',
  kurz: 'Eine Pumpensteuerung von A bis Z: Anlagenbild, Haupt- und Steuerstromkreis über mehrere Blätter, Querverweise, Klemmenplan, Leiterfarben und Querschnitte, Montageplatte, Stückliste, Prüfprotokoll',
  formeln: [
    { name: 'Laufzeit der Pumpe', f: 't = V : (Q_P − Q_Z)', g: 'V in l, Q_P Förderstrom, Q_Z Zulauf in l/min' },
    { name: 'Achsabstand auf der Platte', f: 'a = b_K : 2 + f + h : 2', g: 'b_K Kabelkanal, f freier Platz, h Gerätehöhe in mm' },
    { name: 'Länge der Klemmenleiste', f: 'L = n_1 · b_1 + n_2 · b_2 + 3 · b_H', g: 'n Anzahl Klemmen, b Breite, b_H Endhalter' },
    { name: 'Obergrenze Drehstromleistung', f: 'P_max = √3 · U · I', g: 'mit cos φ = 1, U zwischen zwei Aussenleitern' },
    { name: 'Querverweis', f: '/3.1', g: 'Blatt 3, Spalte 1' },
  ],
  karten: [
    { id: 'anlage', title: 'Anlage und Betriebsmittel', ziel: 'Du verstehst, was die Anlage tut, und ordnest jedem Kennzeichen seine Aufgabe zu.' },
    { id: 'blaetter', title: 'Über zwei Blätter lesen', ziel: 'Du findest mit Querverweis und Kontaktspiegel jeden Kontakt und sagst den Ablauf voraus.', hilfreich: ['anlage'] },
    { id: 'verdrahten', title: 'Selbst verdrahten', ziel: 'Du baust Niveauspeicher und Störmeldung und findest Fehler am Verhalten.', hilfreich: ['blaetter'] },
    { id: 'klemmen', title: 'Klemmen, Kabel, Leiter', ziel: 'Du findest Klemmen, wählst Farbe, Querschnitt und Kabel und misst dich zum Fehler.', hilfreich: ['blaetter'] },
    { id: 'platte', title: 'Montageplatte und Stückliste', ziel: 'Du planst Tragschienen, Abstände und Schranktiefe und ergänzt die Stückliste.' },
    { id: 'pruefen', title: 'Prüfen und in Betrieb nehmen', ziel: 'Du kennst die Reihenfolge der Prüfungen und beurteilst Messwerte.' },
  ],
  begriffe: BEGRIFFE,
  erkl: {
    lesen: ['Gezeichnet ist alles in Ruhe: ausgeschaltet, nicht betätigt, Tank leer.', 'Oben +24 V, unten 0 V. Die Zahlen am oberen Rand sind die Spalten.', 'Kreis mit Nummer = Klemme auf der Leiste –XG1.', 'Kreis auf der Wasserlinie = Schwimmerschalter.', '<span class="cL">Blau</span> = Querverweis, <span class="cV">orange</span> = an 24 V, gelb = hier hinschauen.'],
    alltag: 'Ein Schema ist wie eine Strassenkarte mit Suchgitter: Der Querverweis /3.1 sagt dir, auf welchem Blatt und in welchem Feld du suchen musst.',
    falle: 'Einen Kontakt nur am Namen erkennen. –KF2 hat zwei Kontakte. Erst die Anschlusszahlen machen ihn eindeutig.',
    test: 'Immer der gleiche Weg: Kennzeichen lesen, Spule suchen, Kontaktspiegel, Kontakt, Leitung verfolgen.',
  },
  aufgaben,
};
