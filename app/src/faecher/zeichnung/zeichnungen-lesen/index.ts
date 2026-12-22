import type { Kapitel } from '../../../core/types';
import { ANGABEN_TASKS, BLECH_TASKS, HEBEL_TASKS, VORRICHTUNG_TASKS, WELLE_TASKS } from './aufgaben';
import { bohrvorrichtung, einzelheitX, schriftfeld, welleAnsicht } from './bilder';
import { blechHebel, gehaeuse, schwenkhebel } from './bilder-hebel';
import { ZUSAMMENBAU_TASKS } from './aufgaben-zusammenbau';
import { lagerung } from './bilder-zusammenbau';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';

// Kapitel «Zeichnungen lesen» (Paket P37) nach Normen-Auszug Kap. 8 «Zeichnungsbeispiele» (S. 468–516).
// Eigene Bauteile: Antriebswelle (wie 8.2.6 Welle), Bohrvorrichtung (8.2.7), Schwenkhebel (8.2.15/8.2.16), Blechhebel (8.2.19).
export const zeichnungenLesen: Kapitel = {
  id: 'zlesen',
  title: 'Zeichnungen lesen',
  kurz: 'Einzelteil- und Gruppenzeichnungen lesen: Ansichten, Schnitte, Masse, Toleranzen, Oberflächen, Normteile, Schriftfeld',
  formeln: [
    { name: 'Grenzmasse', f: 'G_o = N + es (ES) · G_u = N + ei (EI)', g: 'Abmasse aus NA Tab. 106/1 (Wellen, Kleinbuchstaben) und 107/1 (Bohrungen, Grossbuchstaben)' },
    { name: 'Toleranz', f: 'T = G_o − G_u = es − ei', g: 'in µm; 1 µm = 0,001 mm' },
    { name: 'Spiel und Übermass', f: 'P_SH = ES − ei · P_SM = EI − es', g: 'negativ = Übermass (P_ÜH = EI − es). Spiel und Übermass möglich: Übergangspassung' },
    { name: 'Fehlendes Kettenmass', f: 'l_x = L − (l_1 + l_2 + …)', g: 'ein Mass der Kette bleibt offen, sonst ist die Kette überbestimmt' },
    { name: 'Massstab', f: 'wirkliche Länge = Länge auf dem Papier : Massstabsfaktor', g: '5 : 1 → Faktor 5, 1 : 2 → Faktor 0,5. Die Masszahl ist immer das wirkliche Mass' },
    { name: 'Allgemeintoleranz', f: 'ISO 2768-mK', g: 'm = mittel für Längen und Winkel ohne Angabe (6–30: ±0,2, 30–120: ±0,3), K = Form und Lage' },
    { name: 'Gestreckte Länge (90°)', f: 'L = a + b − v', g: 'a, b = Aussenmasse, v = Ausgleichswert je Biegestelle aus der Tabelle (nach Biegeradius r und Blechdicke s)' },
  ],
  karten: [
    { id: 'welle', title: 'Einzelteilzeichnung: Welle', ziel: 'Du liest Durchmesser, Toleranzklassen, Oberflächen, Bezüge, Freistich, Zentrierbohrung und Passfedernut einer Wellenzeichnung.' },
    { id: 'vorrichtung', title: 'Gruppenzeichnung: Bohrvorrichtung', ziel: 'Du benennst die Teile einer Gruppenzeichnung, kennst Schnittregeln und Stückliste und rechnest die Passungen der Bohrbuchse.' },
    { id: 'schwenkhebel', title: 'Explosionsdarstellung und Rohteil: Schwenkhebel', ziel: 'Du liest eine Explosionsdarstellung, leitest die Montagereihenfolge ab und unterscheidest Rohteil- und Fertigteilzeichnung.' },
    { id: 'blech', title: 'Blechteil: Hebel und Abwicklung', ziel: 'Du liest ein gebogenes Blechteil mit Abwicklung, die Angabe zum thermischen Schnitt und rechnest die gestreckte Länge.' },
    { id: 'zusammenbau', title: 'Zusammenbau lesen: Lagerung und Kupplung', ziel: 'Du liest Gruppenzeichnungen im Schnitt und Halbschnitt: Teile, Schraffur, ungeschnittene Normteile, geschwärzte Dichtungen und vereinfachte Wälzlager.', hilfreich: ['vorrichtung'] },
    { id: 'angaben', title: 'Schriftfeld und allgemeine Angaben', ziel: 'Du liest Schriftfeld, Massstab, Änderungen, Allgemeintoleranz, allgemeine Oberfläche und Kantenangaben.' },
    { id: 'klausur', title: 'Probeklausur Zeichnungslesen (30 P)', ziel: 'Du liest eine unbekannte Baugruppe im Schnitt: Teile und Aufgaben, Kraftfluss, Bewegung, Montage, Stückliste, Masse und Passung.', hilfreich: ['vorrichtung', 'schwenkhebel', 'zusammenbau'] },
  ],
  begriffe: [
    { wort: 'Einzelteilzeichnung', erkl: 'Zeichnung eines einzigen Teils mit allen Angaben für die Fertigung: Masse, Toleranzen, Oberflächen, Werkstoff.', frage: 'Wie heisst die Zeichnung eines einzigen Teils mit allen Fertigungsangaben?', bild: () => welleAnsicht() },
    { wort: 'Einzelheit', erkl: 'Vergrösserte Darstellung einer kleinen Stelle, z. B. «X (5 : 1)». Die Stelle ist in der Ansicht mit einem Kreis und Buchstaben markiert.', frage: 'Wie heisst die vergrösserte Darstellung einer kleinen Stelle, z. B. X (5 : 1)?', bild: () => einzelheitX() },
    { wort: 'Sammelangabe', erkl: 'Eine Angabe in der Nähe des Schriftfeldes, die für alle Flächen oder Kanten ohne eigene Angabe gilt, z. B. Ra 3,2 (✓).', frage: 'Wie heisst eine Angabe beim Schriftfeld, die für alle Flächen ohne eigenes Symbol gilt?', bild: () => schriftfeld({ hervor: 'ra' }) },
    { wort: 'Gruppenzeichnung', erkl: 'Zeichnung mehrerer zusammengebauter Teile mit Positionsnummern. Die Teile stehen in der Stückliste.', frage: 'Wie heisst die Zeichnung mehrerer zusammengebauter Teile mit Positionsnummern?', bild: () => bohrvorrichtung({ nummern: ['grundplatte', 'bohrplatte', 'buchse', 'schraube', 'stift', 'spann'] }) },
    { wort: 'Explosionsdarstellung', erkl: 'Alle Teile einer Baugruppe auseinandergezogen auf ihrer Montageachse. Für Montageanleitung und Ersatzteilkatalog (NA S. 474).', frage: 'Wie heisst die Darstellung, die alle Teile auseinandergezogen auf der Montageachse zeigt?', bild: () => schwenkhebel() },
    { wort: 'Rohteilzeichnung', erkl: 'Zeichnung des Teils vor der Bearbeitung, z. B. als Gussteil mit Formschrägen, Gussradien und Bearbeitungszugaben.', frage: 'Wie heisst die Zeichnung eines Gussteils vor der Bearbeitung?', bild: () => gehaeuse('roh') },
    { wort: 'Abwicklung', erkl: 'Blechteil flach ausgebreitet, vor dem Biegen. Biegelinien als schmale Volllinien. Die Gesamtlänge wird oft nicht bemasst.', frage: 'Wie heisst die flach ausgebreitete Darstellung eines Blechteils vor dem Biegen?', bild: () => blechHebel({ a: 80, b: 40, s: 3, r: 3 }) },
    { wort: 'Schmale Schnittfläche', erkl: 'Sehr dünne geschnittene Fläche, z. B. ein O-Ring oder eine Flachdichtung. Sie darf geschwärzt statt schraffiert werden (NA S. 54).', frage: 'Wie heisst eine sehr dünne geschnittene Fläche, die man schwarz ausfüllen darf?', bild: () => lagerung({ nummern: ['oring'] }) },
    { wort: 'Bohrbuchse', erkl: 'Gehärtete Hülse in der Bohrvorrichtung. Führt den Bohrer genau an die richtige Stelle. Innen z. B. F7, aussen n6.', frage: 'Wie heisst die gehärtete Hülse, die in einer Vorrichtung den Bohrer führt?' },
    { wort: 'Katalogteil', erkl: 'Fertig eingekauftes Teil. Man zeichnet es nicht selbst und verzichtet auf die Herstellbemassung.', frage: 'Wie heisst ein fertig eingekauftes Teil ohne eigene Fertigungszeichnung?' },
    { wort: 'Änderungsindex', erkl: 'Buchstabe A, B, C … im Änderungsfeld. Jede Änderung bekommt den nächsten Buchstaben. Es gilt der neueste Stand.', frage: 'Wie heisst der Buchstabe, der jede Änderung einer Zeichnung kennzeichnet?' },
  ],
  erkl: {
    lesen: [
      'Schwarz: die Zeichnung wie auf dem Blatt, breite und schmale Linien.',
      'Blau: Masszahlen, Nummern und gesuchte Werte («?»).',
      'Oranger Rahmen: das Feld oder Element, nach dem gefragt ist.',
    ],
    alltag: 'Wie ein Bauplan für Möbel: Die Stückliste sagt, was in der Schachtel ist, die Zeichnung, wie alles zusammengehört.',
    falle: 'Eigene Angaben gehen immer vor die Sammelangabe beim Schriftfeld. Und: Die Masszahl ist immer das wirkliche Mass.',
    test: 'Zuerst Schriftfeld lesen (Teil, Werkstoff, Massstab), dann Ansichten, dann Masse und Toleranzen.',
  },
  aufgaben: [...WELLE_TASKS, ...ANGABEN_TASKS, ...VORRICHTUNG_TASKS, ...ZUSAMMENBAU_TASKS, ...HEBEL_TASKS, ...BLECH_TASKS, ...ABWECHSLUNG, ...KLAUSUR],
};
