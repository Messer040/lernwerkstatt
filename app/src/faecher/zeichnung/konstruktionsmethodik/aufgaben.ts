// Kapitel «Konstruktionsmethodik» (TopDesign Kap. 13, 12.12.2026). Prüfungsblock «Konstruktionsmethodik» der Teilprüfung.
// Quelle: TopDesign (Swissmem, 5. Aufl. 2021) Kap. 13, Buchseiten 213–230. Eigene Worte und eigene Beispiele,
// Buchwerte (Lampen-Drehgelenk, Bewertungstabelle S. 229) als Buchwert gekennzeichnet.
// Wertigkeit wie Tabelle S. 229: x = Gesamtwert : Idealwert = Σ(g · n) : Σ(g · 5).
import { task, type ChoiceAsk, type Fehler, type NumAsk, type Task } from '../../../core/types';
import { eq, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import * as B from './bilder';

const TD = (s: string) => `TopDesign Kap. 13, S. ${s}`;
const ganz = (k: string, val: number, unit = ''): NumAsk => ({ k, unit, v: val, exakt: true, d: 0 });
const F0 = (f: string) => `Formel ohne Zahlen: ${eq(f)}`;
/** Auswahl aus einer Liste [Antwort, Erklärung]: richtige i, Falsche in Reihenfolge f. */
function ausListe(k: string, o: number[], f: number[], liste: [string, string][], i: number, n = 4): ChoiceAsk {
  const andere = f.filter((j) => j !== i && j < liste.length).map((j) => liste[j]);
  return wahl(k, o, liste[i][0], andere.slice(0, n - 1));
}
const zahl = (x: number, d = 2) => fmt(x, d);
/** Betrag in Franken, immer mit Rappen (1,50). */
const chf = (x: number) => x.toFixed(2).replace('.', ',');

// ===================== Konstruktionsprozess =====================
const PHASE_WARUM: [string, string][] = [
  ['Planen', 'Phase 1 Planen: Funktionsbeschreibung, Pflichtenheft, Muss-/Wunschziele, Zeit- und Kostenplan (S. 215–219).'],
  ['Konzipieren', 'Phase 2 Konzipieren: Lösungen suchen (intuitiv oder systematisch) und erste Entscheidungen (S. 220–226).'],
  ['Entwerfen', 'Phase 3 Entwerfen: massstäbliche Entwürfe und Prinzipskizzen, Auswahl mit S-Diagramm (S. 227–229).'],
  ['Ausarbeiten', 'Phase 4 Ausarbeiten: alle Zeichnungen für die Fertigung und die Dokumentation (S. 230).'],
];
const TAETIGKEIT: { t: string; ph: number }[] = [
  { t: 'Mit dem Kunden die gewünschten Funktionen notieren', ph: 0 },
  { t: 'Ein Pflichtenheft mit allen Anforderungen schreiben', ph: 0 },
  { t: 'Die Anforderungen in Muss- und Wunschziele einteilen', ph: 0 },
  { t: 'Einen Zeitplan mit Meilensteinen aufstellen', ph: 0 },
  { t: 'Im Team ein Brainstorming zur Befestigung machen', ph: 1 },
  { t: 'Einen morphologischen Kasten aufstellen', ph: 1 },
  { t: 'Eine Black-Box-Analyse der Maschine machen', ph: 1 },
  { t: 'Die gesammelten Ideen in drei Gruppen ordnen', ph: 1 },
  { t: 'Massstäbliche Entwürfe der Varianten zeichnen', ph: 2 },
  { t: 'Die Varianten im S-Diagramm vergleichen', ph: 2 },
  { t: 'Die technische Wertigkeit der Varianten berechnen', ph: 2 },
  { t: 'Detailzeichnungen mit allen Fertigungsangaben zeichnen', ph: 3 },
  { t: 'Zusammenstellungszeichnung und Stückliste erstellen', ph: 3 },
  { t: 'Die Dokumentation mit Schlussbericht zusammenstellen', ph: 3 },
];
const ORDNUNG = [
  'Planen → Konzipieren → Entwerfen → Ausarbeiten',
  'Planen → Entwerfen → Konzipieren → Ausarbeiten',
  'Konzipieren → Planen → Entwerfen → Ausarbeiten',
  'Planen → Konzipieren → Ausarbeiten → Entwerfen',
  'Entwerfen → Planen → Konzipieren → Ausarbeiten',
];
const QUELLE: [string, string, string][] = [
  ['Trendstudie', 'Eine Studie zeigt: Jedes Jahr kaufen mehr Leute ein E-Bike.', 'Trendstudien zeigen, wohin sich Gesellschaft und Technik entwickeln.'],
  ['Kundenwunsch', 'Ein Kunde will seine starre Tischlampe mit einem Drehgelenk.', 'Der Kunde äussert selbst einen Wunsch für ein Produkt.'],
  ['Marktanalyse', 'Die Verkaufszahlen der Konkurrenz für Akku-Sägen werden ausgewertet.', 'Eine Marktanalyse untersucht Angebot, Nachfrage und Konkurrenz.'],
  ['Patentlage', 'Ein Patent der Konkurrenz läuft im nächsten Jahr aus.', 'Aus der Patentlage: Was ist geschützt, was wird frei?'],
  ['interner Unternehmenswunsch', 'Die Geschäftsleitung will die eigene Montagezeit halbieren.', 'Der Wunsch kommt aus dem eigenen Unternehmen.'],
  ['Analyse eines Produkts', 'Ein eigenes Getriebe wird zerlegt und auf Schwachstellen geprüft.', 'Analyse eigener oder fremder Produkte führt zur Umkonstruktion.'],
];
const IPERKA_TUN: { t: string; i: number }[] = [
  { t: 'Du liest das Pflichtenheft und sammelst Unterlagen.', i: 0 },
  { t: 'Du legst Arbeitsschritte und einen Zeitplan fest.', i: 1 },
  { t: 'Du wählst aus drei Varianten die beste aus.', i: 2 },
  { t: 'Du zeichnest die Teile und baust den Prototyp.', i: 3 },
  { t: 'Du vergleichst das Ergebnis mit dem Pflichtenheft.', i: 4 },
  { t: 'Du hältst fest, was du nächstes Mal besser machst.', i: 5 },
];
const IPERKA_WARUM: string[] = [
  'I = Informieren: Auftrag verstehen, Unterlagen sammeln.',
  'P = Planen: Vorgehen, Arbeitsschritte und Termine festlegen.',
  'E = Entscheiden: Varianten vergleichen und eine wählen.',
  'R = Realisieren: ausführen, zeichnen, bauen.',
  'K = Kontrollieren: Ergebnis mit Auftrag und Zielen vergleichen.',
  'A = Auswerten: Rückblick, Erfahrung für den nächsten Auftrag.',
];
const PROZESS_WAHR = [
  'Der Prozess beginnt mit der Auswahl einer Aufgabe.',
  'Das Pflichtenheft entsteht in der Phase Planen.',
  'Das S-Diagramm gehört zur Phase Entwerfen.',
  'Im Konzipieren sucht man Lösungen und ordnet sie.',
  'IPERKA hilft bei der Umsetzung des Projekts.',
];
const PROZESS_FALSCH: [string, string][] = [
  ['Das Pflichtenheft entsteht in der Phase Entwerfen.', 'Falsch: Das Pflichtenheft gehört zur Phase 1 Planen (S. 214, 216).'],
  ['Das S-Diagramm gehört zur Phase Planen.', 'Falsch: Mit dem S-Diagramm wählt man in Phase 3 Entwerfen die beste Lösung (S. 227).'],
  ['Brainstorming gehört zur Phase Ausarbeiten.', 'Falsch: Brainstorming ist eine intuitive Lösungssuche in Phase 2 Konzipieren (S. 220).'],
  ['Der Prozess hat drei Hauptphasen.', 'Falsch: Der Konstruktionsprozess hat vier Hauptphasen (S. 214).'],
];

// ===================== Planen =====================
const PH_WARUM: string[] = [
  'Kosten: Herstellkosten, Preis, Budget.',
  'Termine: Entwicklungszeit, Prototyp, Serienstart.',
  'Funktionen: was das Produkt können muss.',
  'Qualität: Lebensdauer, Belastbarkeit, Sicherheit.',
  'Markt: Stückzahl, Zielgruppe, Verkaufskanal.',
  'Fertigung: wie und womit das Produkt hergestellt wird.',
  'Umwelt: Recycling, Energie, Schadstoffe.',
];
const PH_ANGABE: { t: string; i: number; buch?: boolean }[] = [
  { t: 'Die Herstellkosten betragen höchstens CHF 5.– pro Stück.', i: 0, buch: true },
  { t: 'Das Entwicklungsbudget beträgt CHF 12\'000.–.', i: 0 },
  { t: 'Die Serienfertigung beginnt ab der 5. Woche.', i: 1, buch: true },
  { t: 'Der Prototyp ist in der 4. Woche fertig.', i: 1, buch: true },
  { t: 'Das Gelenk lässt sich um 360° drehen.', i: 2, buch: true },
  { t: 'Die Halterung trägt ein Velo bis 25 kg.', i: 2 },
  { t: 'Die Lebensdauer beträgt mindestens 5 Jahre.', i: 3, buch: true },
  { t: 'Das Gelenk übersteht einen Sturz aus 1,5 m.', i: 3, buch: true },
  { t: 'Pro Jahr werden rund 10\'000 Stück verkauft.', i: 4, buch: true },
  { t: 'Das Produkt ist für Velofahrer in Städten gedacht.', i: 4 },
  { t: 'Alle Drehteile laufen auf dem eigenen Drehautomaten.', i: 5 },
  { t: 'Es werden möglichst viele Normteile verwendet.', i: 5 },
  { t: 'Die Werkstoffe lassen sich sortenrein trennen.', i: 6 },
  { t: 'Die Oberfläche wird ohne Lösungsmittel beschichtet.', i: 6 },
];
const MW: { t: string; m: boolean }[] = [
  { t: 'Das Gelenk muss 360° drehbar sein.', m: true },
  { t: 'Die Herstellkosten dürfen CHF 5.– nicht übersteigen.', m: true },
  { t: 'Der Platzbedarf darf 30 × 30 × 50 mm nicht übersteigen.', m: true },
  { t: 'Die Serienfertigung beginnt spätestens in Woche 5.', m: true },
  { t: 'Die Lebensdauer sollte mindestens 5 Jahre betragen.', m: false },
  { t: 'Das Gehäuse sollte möglichst leicht sein.', m: false },
  { t: 'Eine Farbe nach Wahl des Kunden wäre schön.', m: false },
  { t: 'Es sollten möglichst wenige Teile verwendet werden.', m: false },
];
const MW_LISTE: [string, string][] = [
  ['Mussziel (M)', 'Mussziel: muss sicher erfüllt sein (Grenzwert, «muss», «darf nicht»). Sonst ist die Lösung unbrauchbar.'],
  ['Wunschziel (W)', 'Wunschziel: soll möglichst gut erfüllt sein («sollte», «möglichst», «wäre schön»). Es macht die Lösung besser.'],
  ['Rahmenbedingung (R)', 'In TopDesign gibt es bei den Detailzielen nur zwei Spalten: M und W (S. 217).'],
];
const KOSTEN_ART: [string, string][] = [
  ['Personalaufwand', 'Personalaufwand: Löhne inklusive Sozialkosten (S. 219).'],
  ['Raumkosten', 'Raumkosten: Miete, Heizung und Energie der Räume.'],
  ['Verwaltungskosten', 'Verwaltungskosten: z. B. der Konstruktionsarbeitsplatz mit CAD.'],
  ['Herstellung', 'Herstellung: Produktionsarbeitsplatz und Montage.'],
  ['Einkaufsteile', 'Einkaufsteile: gekauftes Material und Normteile.'],
];
const KOSTEN_FALL: { t: string; i: number }[] = [
  { t: 'Lohn des Konstrukteurs mit AHV-Beiträgen', i: 0 },
  { t: 'Miete und Strom für das Konstruktionsbüro', i: 1 },
  { t: 'CAD-Lizenz und Rechner des Konstruktionsplatzes', i: 2 },
  { t: 'Zeit für die Montage der Baugruppe', i: 3 },
  { t: 'Kugellager und Schrauben vom Händler', i: 4 },
];

// ===================== Lösungssuche =====================
const METHODE: [string, string][] = [
  ['Brainstorming', 'Brainstorming: alle nennen spontan Ideen, alles wird sichtbar notiert, keine Kritik, ca. 20 min (S. 220).'],
  ['Kärtchentechnik', 'Kärtchentechnik: zuerst still Ideen auf Kärtchen schreiben oder skizzieren, dann aufhängen und kommentieren, 20–30 min (S. 220).'],
  ['Methode 635', 'Methode 635: 6 Personen, je 3 Ideen, Blatt weitergeben, bis jeder auf jedem Blatt war, 30–40 min (S. 221).'],
  ['Morphologischer Kasten', 'Morphologischer Kasten: Aufgabe in Teilfunktionen zerlegen, Teillösungen in einer Matrix sammeln (S. 222).'],
  ['Konstruktionskatalog', 'Konstruktionskataloge: geordnete Sammlungen von Sachverhalten, Verfahren und Lösungsprinzipien (S. 223).'],
  ['Black-Box', 'Black-Box: nur betrachten, was hineingeht (Input) und herauskommt (Output) (S. 224).'],
];
const METHODE_TXT: string[] = [
  'Alle rufen spontan Ideen in die Runde. Alles wird für alle sichtbar notiert. Kritik ist verboten.',
  'Jeder schreibt oder skizziert zuerst still Ideen auf Karten. Danach hängt man sie auf und kommentiert.',
  'Sechs Personen schreiben je drei Ideen auf ein Formular und geben es nach einigen Minuten weiter.',
  'Man zerlegt die Aufgabe in Teilfunktionen und sammelt zu jeder Teilfunktion Lösungen in einer Tabelle.',
  'Man sucht in geordneten Sammlungen von Lösungsprinzipien, zum Beispiel nach VDI 2222 Blatt 2.',
  'Man zeichnet das System als Kasten und schaut nur, was hineingeht und was herauskommt.',
];
const ART: [string, string][] = [
  ['intuitiv', 'Intuitiv: Ideen aus Eingebung und Erfahrung, ohne festes Schema (Brainstorming, 635, Kärtchentechnik).'],
  ['systematisch', 'Systematisch: nach einem festen, strukturierten Schema (morphologischer Kasten, Kataloge, Black-Box).'],
];
const REGEL_WAHR = ['positive Einstellung', 'keine Kritik beim Sammeln', 'möglichst viele Ideen', 'auch originelle Ideen zulassen', 'Ideen für alle sichtbar aufhängen'];
const REGEL_FALSCH: [string, string][] = [
  ['jede Idee sofort bewerten', 'Falsch: Beim Sammeln gibt es keine Kritik. Bewertet wird erst später (S. 220, 225).'],
  ['nur realisierbare Ideen nennen', 'Falsch: Die Realisierbarkeit beurteilt man erst später. Zuerst zählt die Menge (S. 220).'],
  ['der Chef schreibt alle Ideen', 'Falsch: Jeder bringt Ideen ein. Es zählt eine ungezwungene Atmosphäre (S. 220).'],
];
const DAUER: [string, string][] = [
  ['ca. 20 min', 'Brainstorming dauert ca. 20 min (S. 220).'],
  ['ca. 20 bis 30 min', 'Kärtchentechnik dauert ca. 20 bis 30 min (S. 220).'],
  ['ca. 30 bis 40 min', 'Methode 635 dauert ca. 30 bis 40 min (S. 221).'],
  ['ca. 60 bis 90 min', 'So lange dauert keine der drei Methoden in TopDesign.'],
];

/** Morphologische Kästen (eigene Beispiele, Stapelbehälter nach der Idee aus TopDesign S. 222). */
const KASTEN: { titel: string; fkt: string[]; loes: string[][] }[] = [
  { titel: 'Stapelbehälter mit Werkstücken von A nach B bewegen', fkt: ['Energie bereitstellen', 'Energie speichern', 'Bewegung erzeugen', 'Takt regeln'],
    loes: [['Muskelkraft', 'Schwerkraft', 'Druckluft', 'Elektromotor'], ['Feder', 'Gewicht', 'Druckspeicher', 'Akku'], ['Schieben', 'Rollbahn', 'Zylinder', 'Förderband'], ['von Hand', 'Neigung', 'Ventil', 'Elektronik']] },
  { titel: 'Drehgelenk einer Tischlampe', fkt: ['Befestigung am Sockel', 'Drehung lagern', 'Lage festhalten', 'Kabel führen'],
    loes: [['Schraube', 'Bajonett', 'Klemmung', 'Schnapphaken'], ['Gleitlager', 'Kugellager', 'PA-Buchse'], ['Reibung', 'Rastung', 'Klemmschraube'], ['innen hohl', 'Clip aussen', 'Spiralkabel']] },
  { titel: 'Velohalter für die Wand', fkt: ['Befestigung an der Wand', 'Rad halten', 'Schutz vor Kratzern', 'Schutz vor Diebstahl'],
    loes: [['Dübel', 'Klebeplatte', 'Schiene'], ['Haken', 'Bügel', 'Klemmbacke', 'Mulde'], ['Gummi', 'Filz', 'PE-Kappe'], ['Öse', 'Bügelschloss']] },
  { titel: 'Spannvorrichtung für eine Bohrmaschine', fkt: ['Werkstück ausrichten', 'Kraft erzeugen', 'Kraft übertragen', 'Spannung lösen'],
    loes: [['Anschlag', 'Prisma', 'Bolzen', 'Nut'], ['Hand', 'Druckluft', 'Hydraulik', 'Feder'], ['Schraube', 'Hebel', 'Keil', 'Exzenter'], ['Hand', 'Feder', 'Zylinder']] },
];
const KASTEN_SCHRITT = ['Aufgabe definieren', 'Teilfunktionen bestimmen', 'Morphologischen Kasten erstellen', 'Lösungsmöglichkeiten suchen', 'Teillösungen mit Linien kombinieren'];

const KATALOG: [string, string][] = [
  ['Objektkatalog', 'Objektkataloge: allgemeine Sachverhalte, z. B. Volumen und Schwerpunkt von Körpern, Werkstoffwerte (S. 223).'],
  ['Operationskatalog', 'Operationskataloge: Verfahren, wie man eine bestimmte Aufgabe löst, z. B. Festigkeitsberechnung (S. 223).'],
  ['Lösungskatalog', 'Lösungskataloge: Sammlung von Lösungsprinzipien für eine Funktion, z. B. «Kraft erzeugen» (S. 223).'],
];
const KATALOG_BSP: { t: string; i: number }[] = [
  { t: 'Tabelle mit Dichte und E-Modul vieler Werkstoffe', i: 0 },
  { t: 'Formeln für Oberfläche und Volumen von Körpern', i: 0 },
  { t: 'Anleitung zur Festigkeitsberechnung einer Welle', i: 1 },
  { t: 'Vorgehen zum Erarbeiten von Gestaltungsrichtlinien', i: 1 },
  { t: 'Sammlung von Prinzipien zur Funktion «Druck regeln»', i: 2 },
  { t: 'Sammlung von Prinzipien zur Funktion «Kraft erzeugen»', i: 2 },
];
const GESTALT_WARUM: Record<B.Gestalt, string> = {
  Form: 'Form: Die Form einer Fläche oder des ganzen Teils ändert sich (eckig → rund, Quadrat → Sechseck).',
  Zahl: 'Zahl: Die Anzahl gleicher Elemente ändert sich (z. B. 4 → 6 Bohrungen).',
  Lage: 'Lage: Die Elemente bleiben gleich, nur ihre Lage zueinander ändert sich (verdreht, verschoben).',
  Abmessung: 'Abmessung: Gleiche Form, aber grösser oder kleiner (Durchmesser, Dicke).',
  Werkstoff: 'Werkstoff: Gleiche Geometrie, anderer Werkstoff (z. B. Stahl → Kunststoff).',
};
// Reihenfolge wie in B.gestalt: [v = 0, v = 1]
const GESTALT_TEXT: Record<B.Gestalt, string[]> = {
  Form: ['Der quadratische Block wird sechseckig.', 'Die Platte bekommt runde Enden.'],
  Zahl: ['Der Flansch bekommt mehr Bohrungen.', 'Der Flansch bekommt mehr Bohrungen.'],
  Lage: ['Die Bohrung wandert auf die andere Seite.', 'Der Lochkreis wird um 45° verdreht.'],
  Abmessung: ['Die Leiste wird dicker.', 'Die Bohrungen werden grösser.'],
  Werkstoff: ['Der Block wird aus Kunststoff statt Stahl.', 'Der Block wird aus Aluminium statt Stahl.'],
};

type Typ = 'Stoff' | 'Energie' | 'Signal';
const BBOX: { titel: string; ein: [string, Typ][]; aus: [string, Typ][]; rand: string[]; buch?: boolean }[] = [
  { titel: 'Trinkfertigen Kaffee herstellen', ein: [['Kaffee, Wasser', 'Stoff'], ['Tastendruck', 'Signal'], ['Strom', 'Energie']], aus: [['Kaffee', 'Stoff'], ['Kaffeesatz', 'Stoff']], rand: ['max. 20 s', '40 Tassen'], buch: true },
  { titel: 'Loch in ein Werkstück bohren', ein: [['Werkstück', 'Stoff'], ['Schalter EIN', 'Signal'], ['Strom 230 V', 'Energie']], aus: [['Teil mit Loch', 'Stoff'], ['Späne', 'Stoff'], ['Wärme', 'Energie']], rand: ['max. 2 kg', 'max. 85 dB'] },
  { titel: 'Hände trocknen', ein: [['nasse Hände', 'Stoff'], ['Sensor: Hand', 'Signal'], ['Strom', 'Energie']], aus: [['trockene Hände', 'Stoff'], ['warme Luft', 'Energie']], rand: ['max. 15 s', 'leise'] },
  { titel: 'Getränkedose ausgeben', ein: [['Dosen', 'Stoff'], ['Münze erkannt', 'Signal'], ['Strom', 'Energie']], aus: [['Dose', 'Stoff'], ['Wechselgeld', 'Stoff']], rand: ['max. 5 s', 'Kühlung 6 °C'] },
];
const RAND_TEXT: Record<string, string> = {
  'max. 20 s': 'Herstelldauer höchstens 20 s', '40 Tassen': 'Kaffeesatz erst nach 40 Tassen leeren', 'max. 2 kg': 'Gewicht höchstens 2 kg',
  'max. 85 dB': 'Lärm höchstens 85 dB', 'max. 15 s': 'Trockenzeit höchstens 15 s', leise: 'leise genug für ein WC',
  'max. 5 s': 'Ausgabe in höchstens 5 s', 'Kühlung 6 °C': 'Dosen gekühlt auf 6 °C',
};
const ROLLE: [string, string][] = [
  ['Input', 'Input: geht von aussen in die Black-Box hinein (Pfeil links).'],
  ['Output', 'Output: kommt aus der Black-Box heraus (Pfeil rechts).'],
  ['Randbedingung', 'Randbedingung: Vorgabe der Umwelt (des übergeordneten Systems), Pfeile von unten.'],
];
const TYP: [Typ, string][] = [
  ['Stoff', 'Stoff: Material, das hinein- oder herauskommt (Wasser, Werkstück, Späne).'],
  ['Energie', 'Energie: Strom, Druckluft, Wärme, Muskelkraft.'],
  ['Signal', 'Signal (Information): Tastendruck, Sensor, Schalter, Messwert.'],
];

// ===================== Entscheiden und bewerten =====================
const KATEGORIE: [string, string][] = [
  ['sofort ausarbeiten', 'Sofort ausarbeiten und realisieren: erfüllt alle Mussziele und ist realisierbar (S. 225).'],
  ['später aufgreifen', 'Eventuell später aufgreifen: interessant, aber nicht für diese Aufgabe oder noch nicht reif.'],
  ['nicht geeignet', 'Nicht geeignet für die aktuelle Aufgabe: verletzt ein Mussziel.'],
];
const IDEE: { t: string; i: number }[] = [
  { t: 'Klemmung mit Schraube: CHF 3.–, 360° drehbar, passt in den Bauraum.', i: 0 },
  { t: 'Rastgelenk in 15°-Schritten: CHF 4.–, 360° drehbar, passt in den Bauraum.', i: 0 },
  { t: 'Motorgelenk mit Fernbedienung: 360° drehbar, aber CHF 25.– pro Stück.', i: 2 },
  { t: 'Kunststoff-Scharnier: CHF 1.–, passt, dreht aber nur um 180°.', i: 2 },
  { t: 'Kugelgelenk: CHF 4.–, 360° drehbar, aber 60 mm hoch statt 50 mm.', i: 2 },
  { t: 'Lampe mit Akku im Sockel: gute Idee für ein neues Modell, nicht für das Gelenk.', i: 1 },
  { t: 'Magnetkupplung: noch nie getestet, Kosten unklar, spannend für später.', i: 1 },
];
const SKALA: [string, number][] = [['sehr gut geeignet (ideal)', 5], ['gut', 4], ['ausreichend', 3], ['gerade noch brauchbar', 2], ['unbefriedigend', 1]];
/** Kriterien mit Gewichtungsfaktor g wie TopDesign S. 228/229 (Buchwerte). */
const TECH: [string, number][] = [['geringer Raumbedarf', 4], ['möglichst wenig Teile', 5], ['hohe Zuverlässigkeit', 4], ['hohe Sicherheit', 2], ['gute Ergonomie', 2], ['ansprechendes Design', 3]];
const WIRT: [string, number][] = [['tiefer Entwicklungsaufwand', 1], ['tiefe Ansprüche an Genauigkeit', 3], ['tiefe Kosten der Fertigung', 3], ['wenig Spezialmaschinen', 4], ['tiefe Kosten Fremdprodukte', 5], ['einfacher Zusammenbau', 3]];
/** Buchwerte Tabelle S. 229: Zielerfüllung n für Variante 1 und 2. */
const BUCH_N = { tech: [[2, 4, 1, 2, 1, 2], [3, 4, 4, 3, 3, 3]], wirt: [[4, 4, 3, 2, 3, 2], [1, 4, 3, 4, 2, 4]] };
const NEGATIV: [string, string][] = [
  ['hohe Herstellkosten', 'tiefe Herstellkosten'], ['viele Einzelteile', 'möglichst wenig Teile'], ['grosser Raumbedarf', 'geringer Raumbedarf'],
  ['lange Montagezeit', 'kurze Montagezeit'], ['hohes Gewicht', 'geringes Gewicht'],
];
const ACHSE: [string, string][] = [
  ['technisch (x-Achse)', 'Technische Kriterien: Funktion, Raum, Teilezahl, Zuverlässigkeit, Sicherheit, Ergonomie, Design (S. 228).'],
  ['wirtschaftlich (y-Achse)', 'Wirtschaftliche Kriterien: Aufwand und Kosten in Entwicklung, Fertigung, Einkauf und Montage (S. 228).'],
];
const KRIT_ACHSE: { t: string; i: number }[] = [
  ...TECH.map(([t]) => ({ t, i: 0 })), ...WIRT.map(([t]) => ({ t, i: 1 })),
  { t: 'geringes Gewicht', i: 0 }, { t: 'kurze Lieferzeit der Kaufteile', i: 1 },
];
export const FELD: [string, string][] = [
  ['Feld 1: technisch und wirtschaftlich gut', 'Feld 1 (oben rechts, x ≥ 0,7 und y ≥ 0,7): ideal, anzustreben.'],
  ['Feld 2: technisch gut, wirtschaftlich unbefriedigend', 'Feld 2 (unten rechts): x ≥ 0,7, aber y < 0,7. Kosten senken.'],
  ['Feld 3: technisch unbefriedigend, wirtschaftlich gut', 'Feld 3 (oben links): y ≥ 0,7, aber x < 0,7. Technik verbessern.'],
  ['Feld 4: technisch und wirtschaftlich unbefriedigend', 'Feld 4 (unten links): beide < 0,7. Verwerfen oder überarbeiten.'],
];
export const feldVon = (x: number, y: number) => (x >= 0.7 ? (y >= 0.7 ? 0 : 1) : y >= 0.7 ? 2 : 3);
/** Wert nicht zu nahe an der Grenze 0,7. */
const wert = () => { let a = 0.7; while (Math.abs(a - 0.7) < 0.05) a = rng(25, 95, 1) / 100; return a; };

export interface Bew { z: B.Zeile[]; sg: number; sgn: number; x: number }
export function bew(liste: [string, number][], n: number[]): Bew {
  const z = liste.map(([krit, g], i) => ({ krit, g, n: n[i] }));
  const sg = z.reduce((a, r) => a + r.g, 0), sgn = z.reduce((a, r) => a + r.g * r.n, 0);
  return { z, sg, sgn, x: sgn / (5 * sg) };
}
const zufallN = (k: number) => [...Array(k)].map(() => rng(1, 5, 1));
const auswahlKrit = (liste: [string, number][], k: number) => mische(liste.length).slice(0, k).sort((a, b) => a - b).map((i) => liste[i]);

const DOKU_UNT: { t: string; i: number }[] = [
  { t: 'Pflichtenheft', i: 2 }, { t: 'Zeitplan mit Meilensteinen', i: 2 }, { t: 'Morphologischer Kasten', i: 3 }, { t: 'Ideenliste aus dem Brainstorming', i: 3 },
  { t: 'Bewertungstabelle und S-Diagramm', i: 4 }, { t: 'Massstäbliche Entwürfe', i: 4 }, { t: 'Detailzeichnungen und Stückliste', i: 5 },
  { t: 'Verbesserungsvorschläge', i: 6 }, { t: 'Arbeitsbericht', i: 6 },
];
const DOKU_WARUM: string[] = [
  'Titelblatt: Titel, Name, Datum.', 'Inhaltsverzeichnis.', 'Planungsunterlagen: aus Phase 1 (Pflichtenheft, Zeitplan, Kostenplan).',
  'Konzipierungsunterlagen: aus Phase 2 (Ideen, morphologischer Kasten, Black-Box).', 'Entwurfsunterlagen: aus Phase 3 (Entwürfe, Bewertung, S-Diagramm).',
  'Technische Unterlagen: aus Phase 4 (Zeichnungen, Stückliste).', 'Auswertung: Reflexion, Arbeits- oder Schlussbericht, Verbesserungen.',
];

// ===================== Aufgaben =====================
export const AUFGABEN: Task[] = [
  // ----- Konstruktionsprozess -----
  task({
    id: 'km1', karte: 'prozess', stufe: 1, familie: 'begruenden', src: TD('214'),
    title: 'Tätigkeit einer Phase zuordnen',
    gen: () => ({ i: rng(0, TAETIGKEIT.length - 1, 1), o: mische(5), f: mische(4) }),
    draw: () => B.phasen({ inhalt: false }),
    text: (p) => `In welcher Phase des Konstruktionsprozesses machst du das?<br><b>${TAETIGKEIT[p.i].t}</b>`,
    asks: (p) => [ausListe('Phase', p.o, p.f, PHASE_WARUM, TAETIGKEIT[p.i].ph)],
    tipps: () => ['Planen = Was wird verlangt? Konzipieren = Welche Ideen gibt es?', 'Entwerfen = Varianten zeichnen und die beste wählen. Ausarbeiten = fertige Unterlagen.', 'Pflichtenheft → Planen, Brainstorming → Konzipieren, S-Diagramm → Entwerfen, Stückliste → Ausarbeiten.'],
    loesung: (p) => [`${PHASE_WARUM[TAETIGKEIT[p.i].ph][0]}. ${PHASE_WARUM[TAETIGKEIT[p.i].ph][1]}`],
    loesungsbild: (p) => B.phasen({ mark: TAETIGKEIT[p.i].ph }),
  }),
  task({
    id: 'km2', karte: 'prozess', stufe: 1, familie: 'bild', src: TD('214'),
    title: 'Welche Phase fehlt?',
    gen: () => ({ i: rng(0, 3, 1), o: mische(5), f: mische(4) }),
    draw: (p) => B.phasen({ frage: p.i }),
    text: () => 'Das Bild zeigt die vier Hauptphasen des Konstruktionsprozesses. Wie heisst die Phase mit dem Fragezeichen?',
    asks: (p) => [ausListe('Phase', p.o, p.f, PHASE_WARUM, p.i)],
    tipps: () => ['Der Prozess geht von der Idee bis zu den fertigen Zeichnungen.', 'Zuerst planen, zuletzt ausarbeiten.', 'Reihenfolge: Planen → Konzipieren → Entwerfen → Ausarbeiten.'],
    loesung: (p) => [`Phase ${p.i + 1} = ${PHASE_WARUM[p.i][0]}. ${PHASE_WARUM[p.i][1]}`],
    loesungsbild: () => B.phasen(),
  }),
  task({
    id: 'km3', karte: 'prozess', stufe: 1, familie: 'begruenden', src: TD('214'),
    title: 'Reihenfolge der Phasen',
    gen: () => ({ o: mische(5) }),
    draw: () => B.pinnwand('Projekt: Drehgelenk'),
    text: () => 'Ein neues Drehgelenk soll entstehen. In welcher Reihenfolge laufen die vier Hauptphasen ab?',
    asks: (p) => [wahl('Reihenfolge', p.o, ORDNUNG[0], ORDNUNG.slice(1).map((t) => [t, 'Falsch: Zuerst klärt man die Aufgabe (Planen), dann sucht man Lösungen (Konzipieren), dann zeichnet und bewertet man Varianten (Entwerfen), zuletzt entstehen die Fertigungsunterlagen (Ausarbeiten).'] as [string, string]))],
    tipps: () => ['Ohne Pflichtenheft weiss man nicht, was die Lösung können muss.', 'Ideen kommen vor den massstäblichen Entwürfen.', 'Die Detailzeichnungen kommen ganz am Schluss.'],
    loesung: () => [`${ORDNUNG[0]} (TopDesign S. 214).`, 'Merkhilfe: zuerst denken (Planen, Konzipieren), dann zeichnen (Entwerfen, Ausarbeiten).'],
    loesungsbild: () => B.phasen(),
  }),
  task({
    id: 'km4', karte: 'prozess', stufe: 1, familie: 'begruenden', src: TD('215'),
    title: 'Woher kommt die Produktidee?',
    gen: () => ({ i: rng(0, QUELLE.length - 1, 1), o: mische(5), f: mische(6) }),
    draw: () => B.pinnwand('Ideen für neue Produkte'),
    text: (p) => `Aus welcher Quelle kommt diese Produktidee?<br><b>${QUELLE[p.i][1]}</b>`,
    asks: (p) => [ausListe('Quelle', p.o, p.f, QUELLE.map((q) => [q[0], q[2]] as [string, string]), p.i)],
    tipps: () => ['Wer hat den Wunsch? Der Kunde, die eigene Firma, der Markt?', 'Studie über die Zukunft = Trend. Zahlen der Konkurrenz = Markt.', 'Ein bestehendes Produkt untersuchen = Analyse, führt zur Umkonstruktion.'],
    loesung: (p) => [`${QUELLE[p.i][0]}. ${QUELLE[p.i][2]}`, 'Quellen nach TopDesign S. 215: Trendstudien, Kundenwünsche, Marktanalysen, Patentlage, interne Wünsche, Analyse bestehender Produkte.'],
  }),
  task({
    id: 'km5', karte: 'prozess', stufe: 1, familie: 'bild', src: TD('214'),
    title: 'IPERKA: Was heisst der Buchstabe?',
    gen: () => ({ i: rng(0, 5, 1), o: mische(5), f: mische(6) }),
    draw: (p) => B.iperka(p.i),
    text: (p) => `Bei der Umsetzung hilft IPERKA. Wofür steht der Buchstabe <b>${B.IPERKA[p.i][0]}</b> an der Stelle ${p.i + 1}?`,
    asks: (p) => [ausListe('Schritt', p.o, p.f, B.IPERKA.map((w, j) => [w, IPERKA_WARUM[j]] as [string, string]), p.i)],
    tipps: () => ['I-P-E-R-K-A: sechs Schritte im Kreis.', 'Zuerst informieren und planen, dann entscheiden.', 'Am Schluss: kontrollieren und auswerten.'],
    loesung: (p) => [IPERKA_WARUM[p.i], 'Mit jedem Auftrag wächst die Erfahrung: Der Kreis wird zur Spirale (TopDesign S. 214).'],
    loesungsbild: () => B.iperka(),
  }),
  task({
    id: 'km6', karte: 'prozess', stufe: 2, familie: 'begruenden', src: TD('214'),
    title: 'IPERKA: Welcher Schritt ist das?',
    gen: () => ({ i: rng(0, 5, 1), o: mische(5), f: mische(6) }),
    draw: () => B.iperka(),
    text: (p) => `Zu welchem IPERKA-Schritt gehört diese Arbeit?<br><b>${IPERKA_TUN[p.i].t}</b>`,
    asks: (p) => [ausListe('Schritt', p.o, p.f, B.IPERKA.map((w, j) => [w, IPERKA_WARUM[j]] as [string, string]), IPERKA_TUN[p.i].i)],
    tipps: () => ['Planen = Wie gehe ich vor? Entscheiden = Welche Variante?', 'Kontrollieren = Soll und Ist vergleichen.', 'Auswerten = Was lerne ich für das nächste Mal?'],
    loesung: (p) => [IPERKA_WARUM[IPERKA_TUN[p.i].i]],
  }),
  task({
    id: 'km7', karte: 'prozess', stufe: 2, familie: 'fehler', src: TD('214–230'),
    title: 'Fehler finden: Aussagen zum Prozess',
    gen: () => ({ w: mische(PROZESS_WAHR.length), fi: rng(0, PROZESS_FALSCH.length - 1, 1), o: mische(4) }),
    draw: () => B.phasen(),
    text: () => 'Eine Mitlernende macht sich Notizen zum Konstruktionsprozess. Welche Aussage ist falsch?',
    asks: (p) => {
      const wahr = p.w.map((i) => PROZESS_WAHR[i]).filter((t) => !(p.fi === 0 && t.startsWith('Das Pflichtenheft')) && !(p.fi === 1 && t.startsWith('Das S-Diagramm')));
      return [wahl('falsche Aussage', p.o, PROZESS_FALSCH[p.fi][0], wahr.slice(0, 3).map((t) => [t, 'Diese Aussage stimmt (TopDesign S. 214).'] as [string, string]))];
    },
    tipps: () => ['Wie viele Hauptphasen gibt es?', 'Pflichtenheft → Planen, Brainstorming → Konzipieren, S-Diagramm → Entwerfen.', 'Vergleiche jede Aussage mit dem Phasenbild.'],
    loesung: (p) => [PROZESS_FALSCH[p.fi][1]],
  }),

  // ----- Planen -----
  task({
    id: 'km8', karte: 'planen', stufe: 1, familie: 'bild', src: TD('216'),
    title: 'Pflichtenheft: Welcher Punkt fehlt?',
    gen: () => ({ i: rng(0, 6, 1), o: mische(5), f: mische(7) }),
    draw: (p) => B.pflichtenheft(p.i),
    text: () => 'Ein Pflichtenheft beschreibt sieben Punkte. Welcher Punkt steht beim Fragezeichen?',
    asks: (p) => [ausListe('Punkt', p.o, p.f, B.PH_PUNKTE.map((w, j) => [w, PH_WARUM[j]] as [string, string]), p.i)],
    tipps: () => ['Was kostet es? Bis wann? Was kann es? Wie gut? Für wen? Wie hergestellt? Wie umweltfreundlich?', 'Die sieben Punkte: Kosten, Termine, Funktionen, Qualität, Markt, Fertigung, Umwelt.', 'Lies die Strahlen im Uhrzeigersinn.'],
    loesung: (p) => [`${B.PH_PUNKTE[p.i]}. ${PH_WARUM[p.i]}`],
    loesungsbild: () => B.pflichtenheft(),
  }),
  task({
    id: 'km9', karte: 'planen', stufe: 1, familie: 'begruenden', src: TD('216–217'),
    title: 'Angabe einem Punkt im Pflichtenheft zuordnen',
    gen: () => ({ i: rng(0, PH_ANGABE.length - 1, 1), o: mische(5), f: mische(7) }),
    draw: () => B.pflichtenheft(),
    text: (p) => `Zu welchem Punkt im Pflichtenheft gehört diese Angabe?<br><b>${PH_ANGABE[p.i].t}</b>${PH_ANGABE[p.i].buch ? ' (Lampen-Drehgelenk, Buchbeispiel)' : ''}`,
    asks: (p) => [ausListe('Punkt', p.o, p.f, B.PH_PUNKTE.map((w, j) => [w, PH_WARUM[j]] as [string, string]), PH_ANGABE[p.i].i)],
    tipps: () => ['Geld → Kosten. Datum oder Woche → Termine.', 'Was das Teil tut → Funktionen. Wie lange und wie robust → Qualität.', 'Stückzahl und Kunden → Markt. Maschinen und Teile → Fertigung. Recycling → Umwelt.'],
    loesung: (p) => [`${B.PH_PUNKTE[PH_ANGABE[p.i].i]}. ${PH_WARUM[PH_ANGABE[p.i].i]}`],
  }),
  task({
    id: 'km10', karte: 'planen', stufe: 2, familie: 'begruenden', src: TD('217'),
    title: 'Mussziel oder Wunschziel?',
    gen: () => ({ i: rng(0, MW.length - 1, 1), o: mische(3), f: [0, 1, 2] }),
    draw: () => B.pflichtenheft(),
    text: (p) => `Beim Interpretieren des Pflichtenhefts teilst du die Anforderungen ein. Was ist diese Anforderung?<br><b>${MW[p.i].t}</b>`,
    asks: (p) => [ausListe('Ziel', p.o, p.f, MW_LISTE, MW[p.i].m ? 0 : 1, 3)],
    tipps: () => ['Achte auf die Wörter: «muss», «darf nicht» oder «sollte», «möglichst».', 'Ein Mussziel ist eine harte Grenze.', 'TopDesign kennt bei den Detailzielen nur die Spalten M und W.'],
    loesung: (p) => [MW_LISTE[MW[p.i].m ? 0 : 1][1], 'Im Buchbeispiel ist «Lebensdauer mindestens 5 Jahre» ein Wunschziel, «360° drehbar» ein Mussziel (TopDesign S. 217).'],
  }),
  task({
    id: 'km11', karte: 'planen', stufe: 2, familie: 'rechnen', src: `${TD('218')}, eigene Werte`,
    title: 'Zeitplan: Reserve berechnen',
    gen: () => {
      let d = [0, 0, 0, 0];
      do d = [rng(2, 3, 1), rng(3, 5, 1), rng(3, 5, 1), rng(2, 3, 1)]; while (d.reduce((a, b) => a + b) > 14);
      return { d };
    },
    draw: (p) => {
      let t = 1;
      return B.zeitplan(B_PHASEN.map((n, i) => { const r: B.Balken = { name: n, soll: [t, t + p.d[i] - 1] }; t += p.d[i]; return r; }), 15, { titel: 'Entwicklung: 3 Wochen = 15 Arbeitstage' });
    },
    text: (p) => `Die Entwicklung inklusive Dokumentation dauert höchstens 3 Wochen (Buchbeispiel Lampen-Drehgelenk). Annahme: 5 Arbeitstage pro Woche. Geplant sind: Planen ${p.d[0]} Tage, Konzipieren ${p.d[1]} Tage, Entwerfen ${p.d[2]} Tage, Ausarbeiten ${p.d[3]} Tage, nacheinander.<br>a) An welchem Arbeitstag ist das Ausarbeiten fertig?<br>b) Wie viele Arbeitstage bleiben als Reserve?`,
    asks: (p) => {
      const s = p.d.reduce((a, b) => a + b);
      return [ganz('a) Ende Ausarbeiten', s, 'Tag'), ganz('b) Reserve', 15 - s, 'Tage')];
    },
    fehler: (p) => [{ ask: 1, v: 3 * 7 - p.d.reduce((a, b) => a + b), msg: 'Du hast mit 7 Tagen pro Woche gerechnet. Annahme: 5 Arbeitstage pro Woche.' }],
    tipps: () => ['Die Phasen laufen nacheinander: Tage addieren.', 'Verfügbar: 3 Wochen · 5 Arbeitstage = 15 Tage.', 'Reserve = verfügbare Tage − geplante Tage.'],
    loesung: (p) => {
      const s = p.d.reduce((a, b) => a + b);
      return [F0('t_Reserve = t_verfügbar − (t_1 + t_2 + t_3 + t_4)'), `Ende: ${p.d.join(' + ')} = ${v(String(s))} → Tag ${s}.`, `Verfügbar: 3 · 5 = 15 Tage. Reserve: 15 − ${s} = ${v(String(15 - s))} Tage.`, 'Grosse Projekte brauchen Reservezeit für Verzögerungen (TopDesign S. 218).'];
    },
  }),
  task({
    id: 'km12', karte: 'planen', stufe: 2, familie: 'bild', src: `${TD('218')}, eigene Werte`,
    title: 'Soll/Ist-Vergleich im Zeitplan',
    gen: () => ({ d: [2, rng(3, 4, 1), rng(3, 4, 1), 2], z: rng(1, 3, 1), w: rng(1, 2, 1), o: mische(4) }),
    draw: (p) => {
      let t = 1, ti = 1;
      return B.zeitplan(B_PHASEN.slice(0, 3).map((n, i) => {
        const istD = p.d[i] + (i === p.w ? p.z : 0);
        const r: B.Balken = { name: n, soll: [t, t + p.d[i] - 1], ist: i <= p.w ? [ti, ti + istD - 1] : undefined };
        t += p.d[i]; ti += istD; return r;
      }), 14, { titel: 'Meilenstein nach dem Konzipieren/Entwerfen', frage: p.w });
    },
    text: (p) => `Am Meilenstein vergleichst du Soll und Ist. Blau ist die Sollzeit, orange die Istzeit. Die Phase «${B_PHASEN[p.w]}» ist eben fertig.<br>a) Um wie viele Arbeitstage ist das Projekt im Verzug?<br>b) Was verlangt TopDesign jetzt?`,
    asks: (p) => [ganz('a) Verzug', p.z, 'Tage'), wahl('b) Massnahme', p.o, 'Zeitplan anpassen', [
      ['Zeitplan unverändert lassen', 'Falsch: Mit dem Soll/Ist-Vergleich und neuen Erkenntnissen muss der Zeitplan aktualisiert werden (S. 218).'],
      ['Projekt sofort abbrechen', 'Falsch: Ein Verzug ist kein Grund zum Abbruch. Dafür gibt es Reservezeit.'],
      ['Phase Planen wiederholen', 'Falsch: Das Pflichtenheft bleibt gültig. Angepasst wird der Zeitplan.'],
    ])],
    tipps: () => ['Vergleiche das Ende des orangen Balkens mit dem Ende des blauen Balkens derselben Phase.', 'Ein Kästchen = 1 Arbeitstag.', 'Bei jedem Meilenstein: Soll/Ist vergleichen, dann den Zeitplan nachführen.'],
    loesung: (p) => [F0('Verzug = t_Ist,Ende − t_Soll,Ende'), `Ist-Ende − Soll-Ende = ${v(String(p.z))} Arbeitstage Verzug.`, 'TopDesign S. 218: Bei jedem Meilenstein Zeitplan und Resultate vergleichen und den Zeitplan aktualisieren.'],
  }),
  task({
    id: 'km13', karte: 'planen', stufe: 2, familie: 'rechnen', src: `${TD('216, 219')}, eigene Werte`,
    title: 'Herstellkosten pro Stück prüfen',
    gen: () => {
      const k = [rng(80, 180, 5), rng(40, 120, 5), rng(100, 200, 5), rng(40, 100, 5)].map((c) => c / 100);
      return { k, o: mische(3) };
    },
    draw: () => B.pflichtenheft(),
    text: (p) => `Mussziel aus dem Pflichtenheft (Buchwert): Herstellkosten höchstens CHF 5.– pro Stück. Kalkulation pro Drehgelenk: Material CHF ${chf(p.k[0])}, Normteile CHF ${chf(p.k[1])}, Fertigung CHF ${chf(p.k[2])}, Montage CHF ${chf(p.k[3])}.<br>a) Wie hoch sind die Herstellkosten pro Stück?<br>b) Ist das Mussziel erfüllt?`,
    asks: (p) => {
      const s = p.k.reduce((a, b) => a + b);
      const ok = s <= 5 + 1e-9;
      return [{ k: 'a) Herstellkosten', unit: 'CHF', v: Math.round(s * 100) / 100, d: 2, exakt: true }, wahl('b) Mussziel', p.o, ok ? 'ja, erfüllt' : 'nein, nicht erfüllt', [
        [ok ? 'nein, nicht erfüllt' : 'ja, erfüllt', ok ? `Falsch: ${chf(s)} ≤ 5.– → erfüllt.` : `Falsch: ${chf(s)} > 5.– → nicht erfüllt.`],
        ['nur als Wunschziel erfüllt', 'Falsch: «darf nicht übersteigen» ist ein Mussziel. Es ist erfüllt oder nicht.'],
      ])];
    },
    tipps: () => ['Alle Kosten pro Stück zusammenzählen.', 'Vergleichen mit der Grenze CHF 5.–.', 'Mussziel verletzt → Lösung ist nicht brauchbar.'],
    loesung: (p) => {
      const s = p.k.reduce((a, b) => a + b);
      return [F0('K = K_Material + K_Normteile + K_Fertigung + K_Montage'), `K = ${p.k.map((c) => chf(c)).join(' + ')} = CHF ${v(chf(s))}`, s <= 5 + 1e-9 ? 'CHF ' + chf(s) + ' ≤ CHF 5.– → Mussziel erfüllt.' : 'CHF ' + chf(s) + ' > CHF 5.– → Mussziel nicht erfüllt, Lösung überarbeiten.'];
    },
  }),
  task({
    id: 'km14', karte: 'planen', stufe: 3, familie: 'kette', src: `${TD('216, 219')}, eigene Werte`,
    title: 'Entwicklungskosten auf die Stückzahl verteilen',
    gen: () => ({ h: pick([38, 40, 42]), w: 3, s: pick([100, 110, 120, 130]), n: pick([5000, 8000, 10000, 12000]) }),
    draw: () => B.pflichtenheft(),
    text: (p) => `Annahmen: Ein Konstrukteur entwickelt das Drehgelenk in ${p.w} Wochen zu je ${p.h} Stunden. Der Stundensatz (Personal, Raum, Arbeitsplatz) beträgt CHF ${p.s}.–. Im ersten Jahr werden ${fmt(p.n, 0)} Stück verkauft.<br>a) Wie hoch sind die Entwicklungskosten?<br>b) Wie viel Franken Entwicklungskosten trägt jedes Stück im ersten Jahr?`,
    asks: (p) => {
      const K = p.w * p.h * p.s;
      return [{ k: 'a) Entwicklungskosten', unit: 'CHF', v: K, d: 0 }, { k: 'b) pro Stück', unit: 'CHF', v: K / p.n, d: 2 }];
    },
    fehler: (p) => [{ ask: 1, v: (p.w * p.h * p.s) / (p.n / 1000), msg: 'Die Stückzahl ist ' + fmt(p.n, 0) + ', nicht ' + fmt(p.n / 1000, 0) + '.' }],
    tipps: () => ['Zuerst alle Stunden: Wochen · Stunden pro Woche.', 'Kosten = Stunden · Stundensatz.', 'Pro Stück: Kosten durch die Stückzahl teilen.'],
    loesung: (p) => {
      const t = p.w * p.h, K = t * p.s;
      return [F0('K_E = t · k_h;  K_Stück = K_E : n'), `t = ${p.w} · ${p.h} h = ${t} h`, `K_E = ${t} h · ${p.s} CHF/h = CHF ${v(fmt(K, 0))}`, `K_Stück = ${fmt(K, 0)} : ${fmt(p.n, 0)} = CHF ${v(chf(K / p.n))}`, 'Diese Kosten kommen zu den Herstellkosten dazu. Darum gehört die Stückzahl ins Pflichtenheft (Markt).'];
    },
  }),
  task({
    id: 'km15', karte: 'planen', stufe: 1, familie: 'begruenden', src: TD('219'),
    title: 'Kostenplan: Faktor zuordnen',
    gen: () => ({ i: rng(0, KOSTEN_FALL.length - 1, 1), o: mische(5), f: mische(5) }),
    draw: () => B.pflichtenheft(),
    text: (p) => `Zu welchem Faktor der Kostenplanung gehört dieser Posten?<br><b>${KOSTEN_FALL[p.i].t}</b>`,
    asks: (p) => [ausListe('Faktor', p.o, p.f, KOSTEN_ART, KOSTEN_FALL[p.i].i)],
    tipps: () => ['Menschen → Personal. Gebäude → Raum. Büro-Arbeitsplatz → Verwaltung.', 'Produktion und Montage → Herstellung.', 'Gekaufte Teile → Einkaufsteile.'],
    loesung: (p) => [KOSTEN_ART[KOSTEN_FALL[p.i].i][1], 'Viele Kostenanteile sind betriebsabhängig und von aussen nicht abschätzbar (TopDesign S. 219).'],
  }),

  // ----- Intuitive Lösungssuche -----
  task({
    id: 'km16', karte: 'intuitiv', stufe: 1, familie: 'begruenden', src: TD('220–224'),
    title: 'Methode erkennen',
    gen: () => ({ i: rng(0, 5, 1), o: mische(5), f: mische(6) }),
    draw: (p) => (p.i === 2 ? B.blatt635(6, 3) : p.i === 3 ? B.morphKasten(KASTEN[0].fkt, KASTEN[0].loes) : p.i === 5 ? B.blackBox({ titel: 'System', ein: ['?', '?'], aus: ['?'], rand: ['?'] }) : B.pinnwand('Lösungssuche im Team')),
    text: (p) => `Welche Methode der Lösungssuche ist das?<br><b>${METHODE_TXT[p.i]}</b>`,
    asks: (p) => [ausListe('Methode', p.o, p.f, METHODE, p.i)],
    tipps: () => ['Spontan rufen → Brainstorming. Still auf Karten → Kärtchentechnik. Formular weitergeben → 635.', 'Tabelle mit Teilfunktionen → morphologischer Kasten.', 'Nur Input und Output → Black-Box.'],
    loesung: (p) => [METHODE[p.i][1]],
  }),
  task({
    id: 'km17', karte: 'intuitiv', stufe: 1, familie: 'begruenden', src: TD('220'),
    title: 'Intuitiv oder systematisch?',
    gen: () => ({ i: rng(0, 5, 1), o: mische(2), f: [0, 1] }),
    draw: (p) => (p.i < 3 ? B.pinnwand('Lösungssuche') : B.morphKasten(KASTEN[2].fkt, KASTEN[2].loes)),
    text: (p) => `Die Kreativitätstechniken teilt man in zwei Gruppen. Zu welcher gehört <b>${METHODE[p.i][0]}</b>?`,
    asks: (p) => [ausListe('Gruppe', p.o, p.f, ART, p.i < 3 ? 0 : 1, 2)],
    tipps: () => ['Intuition = Eingebung, ohne Schema.', 'Systematisch = festes, strukturiertes Schema.', 'Brainstorming, 635, Kärtchen = intuitiv. Kasten, Katalog, Black-Box = systematisch.'],
    loesung: (p) => [ART[p.i < 3 ? 0 : 1][1]],
  }),
  task({
    id: 'km18', karte: 'intuitiv', stufe: 2, familie: 'rechnen', src: TD('221'),
    title: 'Methode 635: Anzahl Ideen',
    gen: () => ({ n: rng(4, 7, 1), i: rng(2, 4, 1) }),
    draw: (p) => B.blatt635(p.n, p.i, 2),
    text: (p) => `Die Methode 635 wird abgewandelt: ${p.n} Personen schreiben je ${p.i} Ideen pro Runde. Jedes Formular wandert, bis jede Person einmal darauf geschrieben hat.<br>a) Wie viele Runden gibt es?<br>b) Wie viele Ideen entstehen insgesamt?`,
    asks: (p) => [ganz('a) Runden', p.n), ganz('b) Ideen', p.n * p.i * p.n)],
    fehler: (p) => [{ ask: 1, v: p.n * p.i, msg: 'Das sind nur die Ideen der ersten Runde. Es gibt so viele Runden wie Personen.' }, { ask: 1, v: p.n * p.i * (p.n - 1), msg: 'Du hast nur die Weitergaben gezählt. Die erste Runde zählt auch: Runden = Personen.' }],
    tipps: () => ['6-3-5: 6 Personen, 3 Ideen, 5-mal weitergeben.', 'Runden = 1 + Weitergaben = Anzahl Personen.', 'Ideen = Personen · Ideen pro Runde · Runden. Buch: 6 · 3 · 6 = 108.'],
    loesung: (p) => [F0('N = n_P · n_I · n_R'), `Runden: ${p.n} (erste Runde + ${p.n - 1} Weitergaben).`, `N = ${p.n} · ${p.i} · ${p.n} = ${v(String(p.n * p.i * p.n))} Ideen`, 'Buchbeispiel: 6 · 3 · 6 = 108 Ideen in 30 bis 40 min (TopDesign S. 221).'],
  }),
  task({
    id: 'km19', karte: 'intuitiv', stufe: 2, familie: 'umgekehrt', src: TD('221'),
    title: 'Methode 635 umgekehrt',
    gen: () => ({ n: rng(4, 7, 1), i: rng(2, 4, 1), was: rng(0, 1, 1) }),
    draw: (p) => B.blatt635(p.n, p.i, p.n),
    text: (p) => p.was
      ? `Nach einer Runde «635» mit ${p.n} Personen liegen ${p.n * p.i * p.n} Ideen vor. Wie viele Ideen hat jede Person pro Runde notiert?`
      : `Bei der Methode 635 mit ${p.n} Personen und ${p.i} Ideen pro Runde ist jedes Formular am Schluss voll. Wie viele Ideen stehen auf einem Formular?`,
    asks: (p) => [p.was ? ganz('Ideen pro Runde', p.i) : ganz('Ideen pro Formular', p.i * p.n)],
    tipps: () => ['Jedes Formular hat eine Zeile pro Runde.', 'Runden = Personen.', 'N = n_P · n_I · n_R nach der gesuchten Grösse umstellen.'],
    loesung: (p) => p.was
      ? [F0('n_I = N : (n_P · n_R)'), `n_I = ${p.n * p.i * p.n} : (${p.n} · ${p.n}) = ${v(String(p.i))}`]
      : [F0('N_Formular = n_I · n_R'), `N_Formular = ${p.i} · ${p.n} = ${v(String(p.i * p.n))}`, 'Im Buchbeispiel: 3 · 6 = 18 Ideen pro Formular, 6 Formulare → 108.'],
  }),
  task({
    id: 'km20', karte: 'intuitiv', stufe: 2, familie: 'fehler', src: TD('220–221'),
    title: 'Fehler finden: Regeln beim Ideen sammeln',
    gen: () => ({ w: mische(REGEL_WAHR.length), fi: rng(0, REGEL_FALSCH.length - 1, 1), o: mische(4) }),
    draw: () => B.pinnwand('Brainstorming'),
    text: () => 'Für das Brainstorming hängt jemand diese Regeln auf. Welche Regel ist falsch?',
    asks: (p) => [wahl('falsche Regel', p.o, REGEL_FALSCH[p.fi][0], p.w.slice(0, 3).map((i) => [REGEL_WAHR[i], 'Diese Regel stimmt (TopDesign S. 220–221).'] as [string, string]))],
    tipps: () => ['Beim Sammeln zählt die Menge, nicht die Qualität.', 'Was bremst die Ideen im Team?', 'Bewerten kommt erst in der Entscheidungsfindung.'],
    loesung: (p) => [REGEL_FALSCH[p.fi][1]],
  }),
  task({
    id: 'km21', karte: 'intuitiv', stufe: 1, familie: 'schaetzen', src: TD('220–221'),
    title: 'Wie lange dauert die Methode?',
    gen: () => ({ i: rng(0, 2, 1), o: mische(4), f: [0, 1, 2, 3] }),
    draw: (p) => (p.i === 2 ? B.blatt635(6, 3) : B.pinnwand(METHODE[p.i][0])),
    text: (p) => `Wie lange dauert eine Sitzung mit <b>${METHODE[p.i][0]}</b> ungefähr?`,
    asks: (p) => [ausListe('Dauer', p.o, p.f, DAUER, p.i)],
    tipps: () => ['Je mehr Runden, desto länger.', 'Brainstorming ist am kürzesten.', '635 hat 6 Runden zu je 3–5 min.'],
    loesung: (p) => [DAUER[p.i][1]],
  }),

  // ----- Systematische Lösungssuche -----
  task({
    id: 'km22', karte: 'system', stufe: 2, familie: 'rechnen', src: `${TD('222, 226')}, eigene Beispiele`,
    title: 'Morphologischer Kasten: mögliche Kombinationen',
    gen: () => ({ k: rng(0, KASTEN.length - 1, 1) }),
    draw: (p) => B.morphKasten(KASTEN[p.k].fkt, KASTEN[p.k].loes),
    text: (p) => `Morphologischer Kasten «${KASTEN[p.k].titel}». Aus jeder Zeile wählt man genau eine Teillösung. Wie viele Gesamtlösungen sind theoretisch möglich?`,
    asks: (p) => [ganz('Kombinationen', KASTEN[p.k].loes.reduce((a, z) => a * z.length, 1))],
    fehler: (p) => [{ ask: 0, v: KASTEN[p.k].loes.reduce((a, z) => a + z.length, 0), msg: 'Du hast die Teillösungen addiert. Jede Teillösung lässt sich mit jeder anderen kombinieren: multiplizieren.' }],
    tipps: () => ['Pro Zeile wird genau eine Teillösung gewählt.', 'Jede Wahl in Zeile 1 lässt sich mit jeder Wahl in Zeile 2 kombinieren …', 'Anzahl = Produkt der Teillösungen aller Zeilen.'],
    loesung: (p) => {
      const n = KASTEN[p.k].loes.map((z) => z.length);
      return [F0('N = m_1 · m_2 · … · m_k'), `N = ${n.join(' · ')} = ${v(String(n.reduce((a, b) => a * b)))}`, 'Nicht jede Kombination ist sinnvoll. Sinnvolle Wege verbindet man mit Linien und bewertet sie später (TopDesign S. 226).'];
    },
  }),
  task({
    id: 'km23', karte: 'system', stufe: 3, familie: 'umgekehrt', src: `${TD('222')}, eigene Werte`,
    title: 'Morphologischer Kasten umgekehrt',
    gen: () => ({ k: rng(0, KASTEN.length - 1, 1), z: rng(0, 3, 1) }),
    draw: (p) => B.morphKasten(KASTEN[p.k].fkt, KASTEN[p.k].loes, { frage: p.z, leer: true }),
    text: (p) => {
      const N = KASTEN[p.k].loes.reduce((a, z) => a * z.length, 1);
      return `Im Kasten «${KASTEN[p.k].titel}» sind ${N} Kombinationen möglich. Die Zeile «${KASTEN[p.k].fkt[p.z]}» ist noch leer. Wie viele Teillösungen stehen in dieser Zeile?`;
    },
    asks: (p) => [ganz('Teillösungen', KASTEN[p.k].loes[p.z].length)],
    tipps: () => ['N = Produkt aller Zeilen.', 'Produkt der bekannten Zeilen bilden.', 'Gesuchte Zeile = N : Produkt der bekannten Zeilen.'],
    loesung: (p) => {
      const n = KASTEN[p.k].loes.map((z) => z.length), N = n.reduce((a, b) => a * b);
      const rest = n.filter((_, i) => i !== p.z);
      return [F0('m_x = N : (m_1 · m_2 · …)'), `m = ${N} : (${rest.join(' · ')}) = ${N} : ${rest.reduce((a, b) => a * b)} = ${v(String(n[p.z]))}`];
    },
    loesungsbild: (p) => B.morphKasten(KASTEN[p.k].fkt, KASTEN[p.k].loes),
  }),
  task({
    id: 'km24', karte: 'system', stufe: 2, familie: 'bild', src: TD('226'),
    title: 'Lösungsweg im morphologischen Kasten lesen',
    gen: () => {
      const k = rng(0, KASTEN.length - 1, 1);
      return { k, weg: KASTEN[k].loes.map((z) => rng(0, z.length - 1, 1)), z: rng(0, 3, 1), o: mische(5) };
    },
    draw: (p) => B.morphKasten(KASTEN[p.k].fkt, KASTEN[p.k].loes, { weg: p.weg }),
    text: (p) => `Die gestrichelte orange Linie verbindet eine Lösungsvariante «${KASTEN[p.k].titel}». Welche Teillösung wählt sie für «${KASTEN[p.k].fkt[p.z]}»?`,
    asks: (p) => {
      const z = KASTEN[p.k].loes[p.z];
      return [wahl('Teillösung', p.o, z[p.weg[p.z]], z.filter((_, j) => j !== p.weg[p.z]).map((t) => [t, `Nicht markiert: Die Linie läuft in dieser Zeile durch «${z[p.weg[p.z]]}».`] as [string, string]))];
    },
    tipps: () => ['Suche die Zeile der Teilfunktion.', 'Die Linie läuft durch ein orange umrandetes Feld.', 'Pro Zeile ist genau ein Feld markiert.'],
    loesung: (p) => [`${KASTEN[p.k].fkt[p.z]}: ${KASTEN[p.k].loes[p.z][p.weg[p.z]]}.`, `Ganze Variante: ${KASTEN[p.k].loes.map((z, i) => z[p.weg[i]]).join(' – ')}.`],
  }),
  task({
    id: 'km25', karte: 'system', stufe: 1, familie: 'begruenden', src: TD('222'),
    title: 'Vorgehen beim morphologischen Kasten',
    gen: () => ({ i: rng(0, 4, 1), o: mische(5), f: mische(5) }),
    draw: () => B.morphKasten(KASTEN[0].fkt, KASTEN[0].loes),
    text: (p) => `Welcher Schritt kommt beim morphologischen Kasten an ${p.i + 1}. Stelle?`,
    asks: (p) => [ausListe('Schritt', p.o, p.f, KASTEN_SCHRITT.map((t, j) => [t, `Das ist Schritt ${j + 1}.`] as [string, string]), p.i)],
    tipps: () => ['Zuerst muss klar sein, was die Aufgabe ist.', 'Dann zerlegt man sie in Teilfunktionen (Zeilen).', 'Erst danach Teillösungen suchen und kombinieren.'],
    loesung: () => [KASTEN_SCHRITT.map((t, j) => `${j + 1}. ${t}`).join('<br>'), 'Schritte 1–4 nach TopDesign S. 222, Kombinieren S. 226.'],
  }),
  task({
    id: 'km26', karte: 'system', stufe: 1, familie: 'begruenden', src: TD('223'),
    title: 'Welcher Konstruktionskatalog?',
    gen: () => ({ i: rng(0, KATALOG_BSP.length - 1, 1), o: mische(3), f: [0, 1, 2] }),
    draw: () => B.pinnwand('Konstruktionskataloge'),
    text: (p) => `In welchem Katalog findest du das?<br><b>${KATALOG_BSP[p.i].t}</b>`,
    asks: (p) => [ausListe('Katalog', p.o, p.f, KATALOG, KATALOG_BSP[p.i].i, 3)],
    tipps: () => ['Objekt = Wissen über Dinge (Körper, Werkstoffe).', 'Operation = Verfahren, wie man etwas macht.', 'Lösung = Prinzipien für eine Funktion.'],
    loesung: (p) => [KATALOG[KATALOG_BSP[p.i].i][1], 'Regeln und Hilfsmittel: Richtlinie VDI 2222 Blatt 2.'],
  }),
  task({
    id: 'km27', karte: 'system', stufe: 2, familie: 'bild', src: `${TD('223')} (VDI 2222 Blatt 2), eigene Motive`,
    title: 'Gestaltvariation erkennen',
    gen: () => ({ a: rng(0, 4, 1), v: rng(0, 1, 1), o: mische(5), f: mische(5) }),
    draw: (p) => B.gestalt(B.GESTALT[p.a], p.v),
    text: () => 'Ein Teil wird mit dem Katalog für Gestaltvariation verändert. Welches Merkmal wurde variiert?',
    asks: (p) => [ausListe('Merkmal', p.o, p.f, B.GESTALT.map((g) => [g, GESTALT_WARUM[g]] as [string, string]), p.a, 4)],
    tipps: () => ['Vergleiche vorher und nachher: Was ist gleich geblieben?', 'Mehr gleiche Elemente → Zahl. Gleiche Elemente, andere Stelle → Lage.', 'Gleiche Form, anderes Mass → Abmessung.'],
    loesung: (p) => [`${B.GESTALT[p.a]}: ${GESTALT_TEXT[B.GESTALT[p.a]][p.v]}`, GESTALT_WARUM[B.GESTALT[p.a]], 'Form, Zahl, Lage und Abmessung gehören zur Geometrie. Der Werkstoff ist eine eigene Gruppe.'],
  }),
  task({
    id: 'km28', karte: 'system', stufe: 1, familie: 'bild', src: TD('224'),
    title: 'Black-Box: Input, Output oder Randbedingung?',
    gen: () => {
      const b = rng(0, BBOX.length - 1, 1), x = BBOX[b];
      const alle: [string, number][] = [...x.ein.map(([t]) => [t, 0] as [string, number]), ...x.aus.map(([t]) => [t, 1] as [string, number]), ...x.rand.map((t) => [t, 2] as [string, number])];
      return { b, j: rng(0, alle.length - 1, 1), o: mische(3) };
    },
    draw: (p) => { const x = BBOX[p.b]; return B.blackBox({ titel: x.titel, ein: x.ein.map((e) => e[0]), aus: x.aus.map((e) => e[0]), rand: x.rand }, alle(p.b)[p.j][0]); },
    text: (p) => {
      const [t] = alle(p.b)[p.j];
      return `Black-Box-Analyse «${BBOX[p.b].titel}»${BBOX[p.b].buch ? ' (Buchbeispiel)' : ''}. Beim Fragezeichen steht: <b>${RAND_TEXT[t] ?? t}</b>. Was ist das?`;
    },
    asks: (p) => [ausListe('Rolle', p.o, [0, 1, 2], ROLLE, alle(p.b)[p.j][1], 3)],
    tipps: () => ['Pfeil links in den Kasten = Input.', 'Pfeil rechts heraus = Output.', 'Vorgaben der Umwelt (Zeit, Gewicht, Lärm) = Randbedingungen, Pfeile von unten.'],
    loesung: (p) => [ROLLE[alle(p.b)[p.j][1]][1], 'Den Inhalt der Black-Box betrachtet man vorerst nicht (TopDesign S. 224).'],
    loesungsbild: (p) => { const x = BBOX[p.b]; return B.blackBox({ titel: x.titel, ein: x.ein.map((e) => e[0]), aus: x.aus.map((e) => e[0]), rand: x.rand }); },
  }),
  task({
    id: 'km29', karte: 'system', stufe: 2, familie: 'begruenden', src: `${TD('224')}, Einteilung Stoff/Energie/Signal`,
    title: 'Black-Box: Stoff, Energie oder Signal?',
    gen: () => {
      const b = rng(0, BBOX.length - 1, 1), n = BBOX[b].ein.length + BBOX[b].aus.length;
      return { b, j: rng(0, n - 1, 1), o: mische(3) };
    },
    draw: (p) => { const x = BBOX[p.b]; return B.blackBox({ titel: x.titel, ein: x.ein.map((e) => e[0]), aus: x.aus.map((e) => e[0]), rand: x.rand }); },
    text: (p) => {
      const g = [...BBOX[p.b].ein, ...BBOX[p.b].aus][p.j];
      return `In der Black-Box «${BBOX[p.b].titel}» fliesst «<b>${g[0]}</b>». Welche Art von Grösse ist das?`;
    },
    asks: (p) => {
      const g = [...BBOX[p.b].ein, ...BBOX[p.b].aus][p.j];
      return [ausListe('Art', p.o, [0, 1, 2], TYP, TYP.findIndex((t) => t[0] === g[1]), 3)];
    },
    tipps: () => ['Kann man es anfassen oder wiegen? → Stoff.', 'Treibt es etwas an oder wird es warm? → Energie.', 'Sagt es nur «jetzt» oder «ja/nein»? → Signal.'],
    loesung: (p) => {
      const g = [...BBOX[p.b].ein, ...BBOX[p.b].aus][p.j];
      return [`${g[0]}: ${g[1]}. ${TYP.find((t) => t[0] === g[1])![1]}`, 'Im Buchbeispiel Kaffeemaschine fliessen alle drei Arten hinein: Kaffee und Wasser, Betätigungssignal, Energie.'];
    },
  }),

  // ----- Entscheiden und bewerten -----
  task({
    id: 'km30', karte: 'bewerten', stufe: 2, familie: 'begruenden', src: `${TD('225')}, eigene Ideen`,
    title: 'Ideen in drei Kategorien ordnen',
    gen: () => ({ i: rng(0, IDEE.length - 1, 1), o: mische(3), f: [0, 1, 2] }),
    draw: () => B.pinnwand('Ideen zum Drehgelenk'),
    text: (p) => `Lampen-Drehgelenk. Mussziele (Buch): 360° drehbar, höchstens CHF 5.–, Bauraum 30 × 30 × 50 mm. In welche Kategorie gehört diese Idee?<br><b>${IDEE[p.i].t}</b>`,
    asks: (p) => [ausListe('Kategorie', p.o, p.f, KATEGORIE, IDEE[p.i].i, 3)],
    tipps: () => ['Prüfe zuerst jedes Mussziel.', 'Ein verletztes Mussziel → nicht geeignet.', 'Interessant, aber für eine andere Aufgabe → später aufgreifen.'],
    loesung: (p) => [KATEGORIE[IDEE[p.i].i][1]],
  }),
  task({
    id: 'km31', karte: 'bewerten', stufe: 1, familie: 'rechnen', src: TD('228'),
    title: 'Punkteskala der Bewertung',
    gen: () => ({ i: rng(0, 4, 1) }),
    draw: (p) => B.bewertung('Punkteskala n (Zielerfüllung)', SKALA.map(([t, n], j) => ({ krit: t, g: 0, n: j === p.i ? null : n })), { kopf: ['Zielerfüllung', '', 'n', ''] }),
    text: (p) => `Für die Bewertung gibt es eine Punkteskala (Zielerfüllungsgrad n). Wie viele Punkte gibt eine Lösung, die <b>${SKALA[p.i][0]}</b> ist?`,
    asks: (p) => [ganz('n', SKALA[p.i][1], 'Punkte')],
    tipps: () => ['Die Skala hat 5 Stufen.', 'Ideal = höchste Punktzahl.', 'Unbefriedigend = 1 Punkt.'],
    loesung: (p) => [F0('n = 1 … 5'), `${SKALA[p.i][0]} = ${v(String(SKALA[p.i][1]))} Punkte.`, 'Skala: ideal 5, gut 4, ausreichend 3, gerade noch brauchbar 2, unbefriedigend 1 (TopDesign S. 228).'],
  }),
  task({
    id: 'km32', karte: 'bewerten', stufe: 1, familie: 'begruenden', src: TD('228'),
    title: 'Technisches oder wirtschaftliches Kriterium?',
    gen: () => ({ i: rng(0, KRIT_ACHSE.length - 1, 1), o: mische(2), f: [0, 1] }),
    draw: () => B.sDiagramm([], { felder: false }),
    text: (p) => `Du gruppierst die Bewertungskriterien für das S-Diagramm. Wohin gehört <b>${KRIT_ACHSE[p.i].t}</b>?`,
    asks: (p) => [ausListe('Gruppe', p.o, p.f, ACHSE, KRIT_ACHSE[p.i].i, 2)],
    tipps: () => ['Technisch: Was kann das Produkt, wie gut ist es?', 'Wirtschaftlich: Was kostet es, wie viel Aufwand?', 'x-Achse technisch, y-Achse wirtschaftlich.'],
    loesung: (p) => [ACHSE[KRIT_ACHSE[p.i].i][1]],
  }),
  task({
    id: 'km33', karte: 'bewerten', stufe: 2, familie: 'fehler', src: TD('228'),
    title: 'Fehler finden: Kriterium falsch formuliert',
    gen: () => ({ i: rng(0, NEGATIV.length - 1, 1), r: mische(NEGATIV.length), o: mische(4) }),
    draw: () => B.bewertung('Bewertungskriterien', [{ krit: 'geringer Raumbedarf', g: 4, n: null }, { krit: 'hohe Zuverlässigkeit', g: 4, n: null }, { krit: 'einfacher Zusammenbau', g: 3, n: null }]),
    text: () => 'Ein Team stellt Bewertungskriterien auf. Welches Kriterium ist falsch formuliert?',
    asks: (p) => {
      const gut = p.r.filter((j) => j !== p.i).slice(0, 3).map((j) => [NEGATIV[j][1], 'Richtig formuliert: Je besser erfüllt, desto mehr Punkte.'] as [string, string]);
      return [wahl('falsches Kriterium', p.o, NEGATIV[p.i][0], gut)];
    },
    tipps: () => ['Kriterien immer positiv formulieren (TopDesign S. 228).', 'Beste Eigenschaft = höchste Punktzahl.', 'Bekommt eine teure Lösung bei «hohe Kosten» 5 Punkte? Das wäre unsinnig.'],
    loesung: (p) => [`«${NEGATIV[p.i][0]}» ist negativ formuliert. Richtig: «${NEGATIV[p.i][1]}».`, 'Regel: Wird die Eigenschaft am besten erreicht, ist die Punktzahl am höchsten.'],
  }),
  task({
    id: 'km34', karte: 'bewerten', stufe: 2, familie: 'rechnen', src: `${TD('229')}, Gewichtung Buchwerte`,
    title: 'Idealwert berechnen',
    gen: () => ({ t: rng(0, 1, 1), k: rng(4, 6, 1), r: mische(6) }),
    draw: (p) => { const l = krit(p); return B.bewertung(p.t ? 'Wirtschaftliche Kriterien' : 'Technische Kriterien', l.map(([krit_, g]) => ({ krit: krit_, g, n: 5 })), { produkt: true }); },
    text: (p) => `Die Ideallösung erfüllt jedes Kriterium mit n = 5 Punkten. Berechne den Idealwert für diese ${p.t ? 'wirtschaftlichen' : 'technischen'} Kriterien.`,
    asks: (p) => [ganz('Idealwert', 5 * krit(p).reduce((a, [, g]) => a + g, 0), 'Punkte')],
    fehler: (p) => [{ ask: 0, v: krit(p).reduce((a, [, g]) => a + g, 0), msg: 'Das ist nur die Summe der Gewichtungsfaktoren. Ideal heisst n = 5: mal 5 rechnen.' }],
    tipps: () => ['Ideallösung: jedes Kriterium 5 Punkte.', 'Wert pro Zeile = g · 5.', 'Idealwert = 5 · Σg.'],
    loesung: (p) => {
      const g = krit(p).map(([, x]) => x);
      return [F0('W_ideal = Σ(g · 5) = 5 · Σg'), `Σg = ${g.join(' + ')} = ${g.reduce((a, b) => a + b)}`, `W_ideal = 5 · ${g.reduce((a, b) => a + b)} = ${v(String(5 * g.reduce((a, b) => a + b)))}`];
    },
  }),
  task({
    id: 'km35', karte: 'bewerten', stufe: 2, familie: 'rechnen', src: `${TD('228–229')}, Gewichtung Buchwerte`,
    title: 'Technische Wertigkeit x berechnen',
    gen: () => {
      for (;;) { // nicht knapp unter der Grenze: 0,697 würde als 0,7 angezeigt
        const p = { k: rng(4, 6, 1), r: mische(6), n: zufallN(6), t: 0 }, x = bw(p).x;
        if (x >= 0.7 || x < 0.695) return p;
      }
    },
    draw: (p) => B.bewertung('Lösungsvariante A: technische Kriterien', bw(p).z, { produkt: false }),
    text: () => 'Berechne die technische Wertigkeit x der Lösungsvariante A. g = Gewichtungsfaktor, n = Zielerfüllungsgrad (1 bis 5 Punkte). Runde auf 2 Stellen.',
    asks: (p) => [{ k: 'x', unit: '', v: bw(p).x, d: 2, tol: 0.03 }],
    fehler: (p) => [{ ask: 0, v: bw(p).sgn / bw(p).sg, msg: 'Du hast den Gesamtwert nur durch Σg geteilt. Teile durch den Idealwert 5 · Σg, dann liegt x zwischen 0 und 1.' }],
    tipps: () => ['Pro Zeile: Wert = g · n.', 'Gesamtwert = Summe aller Werte. Idealwert = 5 · Σg.', 'x = Gesamtwert : Idealwert.'],
    loesung: (p) => {
      const b = bw(p);
      return [F0('x = Σ(g · n) : (5 · Σg)'), `Σ(g · n) = ${b.z.map((r) => `${r.g} · ${r.n}`).join(' + ')} = ${b.sgn}`, `Idealwert = 5 · ${b.sg} = ${5 * b.sg}`, `x = ${b.sgn} : ${5 * b.sg} = ${v(zahl(b.x))}`, b.x < 0.7 ? 'x < 0,7: technisch nicht erfolgversprechend, überarbeiten.' : 'x ≥ 0,7: technisch erfolgversprechend.'];
    },
    loesungsbild: (p) => B.bewertung('Lösungsvariante A: technische Kriterien', bw(p).z, { produkt: true, summe: true }),
  }),
  task({
    id: 'km36', karte: 'bewerten', stufe: 3, familie: 'rechnen', src: TD('229') + ' (Buchwerte)',
    title: 'Buchbeispiel: Wertigkeiten der Varianten',
    gen: () => ({ var: rng(0, 1, 1), t: rng(0, 1, 1) }),
    draw: (p) => B.bewertung(`Variante ${p.var + 1}: ${p.t ? 'wirtschaftlich' : 'technisch'} (Buch)`, buchBew(p).z),
    text: (p) => `Buchbeispiel TopDesign S. 229, Lösungsvariante ${p.var + 1}. Berechne die ${p.t ? 'wirtschaftliche Wertigkeit y' : 'technische Wertigkeit x'} auf 2 Stellen.`,
    asks: (p) => [{ k: p.t ? 'y' : 'x', unit: '', v: buchBew(p).x, d: 2, tol: 0.03 }],
    fehler: (p) => [{ ask: 0, v: buchBew(p).sgn / buchBew(p).sg, msg: 'Nur durch Σg geteilt. Richtig: durch den Idealwert 5 · Σg.' }],
    tipps: () => ['Wert = g · n pro Zeile, dann addieren.', 'Idealwert: alle n = 5.', 'Wertigkeit = Gesamtwert : Idealwert.'],
    loesung: (p) => {
      const b = buchBew(p);
      const buch = p.t ? ['0,57', '0,63'][p.var] : ['0,44', '0,69'][p.var];
      return [F0(`${p.t ? 'y' : 'x'} = Σ(g · n) : (5 · Σg)`), `Gesamtwert = ${b.sgn}, Idealwert = ${5 * b.sg}`, `${p.t ? 'y' : 'x'} = ${b.sgn} : ${5 * b.sg} = ${v(zahl(b.x))} (Buch: ${buch})`,
        p.t ? 'Achtung Buch: Auf S. 228 hat «einfacher Zusammenbau» g = 2, in der Tabelle S. 229 g = 3 (Idealwert 95). Gerechnet wird mit der Tabelle.' : 'Variante 2 ist technisch besser, aber beide liegen unter 0,7.'];
    },
  }),
  task({
    id: 'km37', karte: 'bewerten', stufe: 2, familie: 'bild', src: TD('227'),
    title: 'S-Diagramm: In welchem Feld liegt die Lösung?',
    gen: () => ({ x: wert(), y: wert(), o: mische(4), f: [0, 1, 2, 3] }),
    draw: (p) => B.sDiagramm([{ x: p.x, y: p.y, name: 'Lösung A' }], { felder: false }),
    text: (p) => `Lösung A hat die technische Wertigkeit x = ${zahl(p.x)} und die wirtschaftliche Wertigkeit y = ${zahl(p.y)}. Was sagt das S-Diagramm (Grenze 0,7)?`,
    asks: (p) => [ausListe('Feld', p.o, p.f, FELD, feldVon(p.x, p.y))],
    tipps: () => ['Die gepunkteten Linien liegen bei 0,7.', 'Rechts = technisch gut, oben = wirtschaftlich gut.', 'Oben rechts = Feld 1, ideal.'],
    loesung: (p) => [`x = ${zahl(p.x)} ${p.x >= 0.7 ? '≥' : '<'} 0,7, y = ${zahl(p.y)} ${p.y >= 0.7 ? '≥' : '<'} 0,7.`, FELD[feldVon(p.x, p.y)][1]],
    loesungsbild: (p) => B.sDiagramm([{ x: p.x, y: p.y, name: 'Lösung A' }]),
  }),
  task({
    id: 'km38', karte: 'bewerten', stufe: 3, familie: 'waswaere', src: `${TD('229')}, eigene Werte`,
    title: 'Was wäre, wenn ein Kriterium besser erfüllt wird?',
    gen: () => {
      let p = { k: 5, r: mische(6), n: zufallN(6), t: 0, j: 0 };
      while (bw(p).z.every((r) => (r.n ?? 5) >= 5)) p = { ...p, n: zufallN(6) };
      p.j = bw(p).z.findIndex((r) => (r.n ?? 5) < 5);
      return p;
    },
    draw: (p) => B.bewertung('Lösungsvariante B: technische Kriterien', bw(p).z),
    text: (p) => { const r = bw(p).z[p.j]; return `Die Konstrukteurin verbessert die Lösung B: Beim Kriterium «${r.krit}» (g = ${r.g}) steigt n um 1 Punkt. Um wie viel steigt die technische Wertigkeit x? Runde auf 3 Stellen.`; },
    asks: (p) => [{ k: 'Δx', unit: '', v: bw(p).z[p.j].g / (5 * bw(p).sg), d: 3, tol: 0.06 }],
    tipps: () => ['Der Gesamtwert steigt um g · 1.', 'Der Idealwert 5 · Σg bleibt gleich.', 'Δx = g : (5 · Σg).'],
    loesung: (p) => { const b = bw(p), g = b.z[p.j].g; return [F0('Δx = g · Δn : (5 · Σg)'), `Δx = ${g} · 1 : (5 · ${b.sg}) = ${g} : ${5 * b.sg} = ${v(fmt(g / (5 * b.sg), 3))}`, 'Darum lohnt es sich, zuerst Kriterien mit grossem Gewichtungsfaktor zu verbessern.']; },
  }),
  task({
    id: 'km39', karte: 'bewerten', stufe: 3, familie: 'umgekehrt', src: `${TD('229')}, eigene Werte`,
    title: 'Wie viele Punkte fehlen bis 0,7?',
    gen: () => {
      let p = { k: rng(4, 6, 1), r: mische(6), n: zufallN(6), t: 0 };
      while (bw(p).x >= 0.66) p = { ...p, n: zufallN(6) };
      return p;
    },
    draw: (p) => B.bewertung('Lösungsvariante C: technische Kriterien', bw(p).z, { produkt: true, summe: true }),
    text: () => 'Lösung C soll mindestens die Wertigkeit x = 0,7 erreichen. Um wie viele Punkte muss der Gesamtwert Σ(g · n) mindestens steigen?',
    asks: (p) => { const b = bw(p); return [ganz('fehlender Gesamtwert', Math.ceil(0.7 * 5 * b.sg - 1e-9) - b.sgn, 'Punkte')]; },
    tipps: () => ['Nötiger Gesamtwert = 0,7 · Idealwert.', 'Aufrunden: Punkte sind ganze Zahlen.', 'Fehlend = nötig − vorhanden.'],
    loesung: (p) => { const b = bw(p), soll = Math.ceil(0.7 * 5 * b.sg - 1e-9); return [F0('ΔW = 0,7 · 5 · Σg − Σ(g · n)'), `Nötig: 0,7 · ${5 * b.sg} = ${fmt(0.7 * 5 * b.sg, 1)} → ${soll}`, `Fehlend: ${soll} − ${b.sgn} = ${v(String(soll - b.sgn))} Punkte`]; },
  }),
  task({
    id: 'km40', karte: 'bewerten', stufe: 3, familie: 'kette', src: TD('227–229'),
    title: 'Zwei Varianten vergleichen und entscheiden',
    gen: () => {
      // Gleich weit vom Idealpunkt (1;1) wäre nicht eindeutig: neu ziehen
      const ab = (x: number, y: number) => Math.hypot(1 - x, 1 - y);
      let xs = [wert(), wert()], ys = [wert(), wert()];
      for (let i = 0; i < 50 && Math.abs(ab(xs[0], ys[0]) - ab(xs[1], ys[1])) < 0.02; i++) { xs = [wert(), wert()]; ys = [wert(), wert()]; }
      return { xs, ys, o: mische(4) };
    },
    draw: (p) => B.sDiagramm([{ x: p.xs[0], y: p.ys[0], name: 'V1' }, { x: p.xs[1], y: p.ys[1], name: 'V2' }]),
    text: (p) => `Zwei Varianten: V1 (x = ${zahl(p.xs[0])}, y = ${zahl(p.ys[0])}) und V2 (x = ${zahl(p.xs[1])}, y = ${zahl(p.ys[1])}). Welche Aussage stimmt nach den Regeln aus TopDesign?`,
    asks: (p) => {
      const f = [feldVon(p.xs[0], p.ys[0]), feldVon(p.xs[1], p.ys[1])];
      const ok = f.map((x) => x === 0);
      // Abstand zum Idealpunkt (1;1): kleiner = besser
      const d = [0, 1].map((i) => Math.hypot(1 - p.xs[i], 1 - p.ys[i]));
      const besser = d[0] <= d[1] ? 0 : 1;
      const richtig = ok[0] && ok[1] ? `beide in Feld 1, V${besser + 1} liegt näher bei (1;1)`
        : ok[0] || ok[1] ? `nur V${ok[0] ? 1 : 2} liegt in Feld 1 und ist zu wählen`
          : `keine liegt in Feld 1, beide überarbeiten`;
      const alle_ = [`beide in Feld 1, V${besser + 1} liegt näher bei (1;1)`, `beide in Feld 1, V${2 - besser} liegt näher bei (1;1)`, 'nur V1 liegt in Feld 1 und ist zu wählen', 'nur V2 liegt in Feld 1 und ist zu wählen', 'keine liegt in Feld 1, beide überarbeiten'];
      const falsch = alle_.filter((t) => t !== richtig).slice(0, 3).map((t) => [t, 'Prüfe beide Werte jeder Variante gegen 0,7. Nur x ≥ 0,7 UND y ≥ 0,7 ist Feld 1.'] as [string, string]);
      return [wahl('Entscheid', p.o, richtig, falsch)];
    },
    tipps: () => ['Feld 1 heisst: x ≥ 0,7 UND y ≥ 0,7.', 'Lösungen unter 0,7 verwirft oder überarbeitet man.', 'Liegen beide in Feld 1: die Lösung näher beim Punkt (1;1) ist besser.'],
    loesung: (p) => [0, 1].map((i) => `V${i + 1}: ${FELD[feldVon(p.xs[i], p.ys[i])][0]}.`).concat(['Regel S. 229: Lösungen mit einer Bewertung < 0,7 sind nicht erfolgversprechend. Ideal ist Feld 1, möglichst nahe bei (1;1).']),
  }),

  // ----- Ausarbeiten und Dokumentation -----
  task({
    id: 'km41', karte: 'ausarbeiten', stufe: 1, familie: 'begruenden', src: TD('230'),
    title: 'In welchen Teil der Dokumentation?',
    gen: () => ({ i: rng(0, DOKU_UNT.length - 1, 1), o: mische(5), f: [2, 3, 4, 5, 6] }),
    draw: () => B.doku(),
    text: (p) => `Du stellst die Dokumentation zusammen. In welchen Teil kommt <b>${DOKU_UNT[p.i].t}</b>?`,
    asks: (p) => [ausListe('Teil', p.o, p.f, B.DOKU.map((d, j) => [d, DOKU_WARUM[j]] as [string, string]), DOKU_UNT[p.i].i)],
    tipps: () => ['Die Teile folgen den vier Phasen.', 'Planen → Planungsunterlagen, Konzipieren → Konzipierungsunterlagen …', 'Rückblick und Verbesserungen → Auswertung.'],
    loesung: (p) => [DOKU_WARUM[DOKU_UNT[p.i].i]],
    loesungsbild: (p) => B.doku(undefined, DOKU_UNT[p.i].i),
  }),
  task({
    id: 'km42', karte: 'ausarbeiten', stufe: 1, familie: 'bild', src: TD('230'),
    title: 'Gliederung der Dokumentation',
    gen: () => ({ i: rng(2, 6, 1), o: mische(5), f: [2, 3, 4, 5, 6] }),
    draw: (p) => B.doku(p.i),
    text: () => 'So kann man eine Dokumentation gliedern. Welcher Teil fehlt beim Fragezeichen?',
    asks: (p) => [ausListe('Teil', p.o, p.f, B.DOKU.map((d, j) => [d, DOKU_WARUM[j]] as [string, string]), p.i)],
    tipps: () => ['Nach dem Inhaltsverzeichnis folgen die Unterlagen der vier Phasen.', 'Ganz am Schluss steht der Rückblick.', 'Planung – Konzipierung – Entwurf – Technik – Auswertung.'],
    loesung: (p) => [DOKU_WARUM[p.i]],
    loesungsbild: (p) => B.doku(undefined, p.i),
  }),
  task({
    id: 'km43', karte: 'ausarbeiten', stufe: 2, familie: 'begruenden', src: TD('230'),
    title: 'Wozu eine Dokumentation?',
    gen: () => ({ o: mische(4) }),
    draw: () => B.doku(),
    text: () => 'Warum lohnt sich eine Dokumentation des Projekts, auch wenn die Zeichnungen fertig sind?',
    asks: (p) => [wahl('Grund', p.o, 'für spätere ähnliche Lösungen und Erweiterungen', [
      ['damit keine Stückliste nötig ist', 'Falsch: Die Stückliste gehört zu den technischen Unterlagen und bleibt nötig.'],
      ['weil die Werkstatt sie zum Fertigen braucht', 'Falsch: Die Werkstatt fertigt nach den Detailzeichnungen. Die Dokumentation beschreibt Produkt und Weg dorthin.'],
      ['weil das Pflichtenheft danach entfällt', 'Falsch: Das Pflichtenheft ist ein Teil der Dokumentation (Planungsunterlagen).'],
    ])],
    tipps: () => ['Denke an ein Projekt in zwei Jahren.', 'Was hilft, wenn man das Produkt erweitern will?', 'Die Dokumentation beschreibt Produkt und Funktion genau.'],
    loesung: () => ['Mit der Dokumentation lässt sich später eine ähnliche Lösung realisieren oder das Produkt erweitern. Sie beschreibt Produkt und Funktion genau (TopDesign S. 230).'],
  }),
  task({
    id: 'km44', karte: 'ausarbeiten', stufe: 3, familie: 'kette', src: TD('213–230'),
    title: 'Eigenes Projekt: richtige Reihenfolge',
    gen: () => ({ o: mische(4) }),
    draw: () => B.phasen({ inhalt: true }),
    text: () => 'Du sollst einen Velohalter entwickeln. Welche Reihenfolge der Arbeiten ist richtig?',
    asks: (p) => [wahl('Reihenfolge', p.o, 'Pflichtenheft → Kasten → S-Diagramm → Detailzeichnung', [
      ['Kasten → Pflichtenheft → S-Diagramm → Detailzeichnung', 'Falsch: Ohne Pflichtenheft fehlen die Teilfunktionen und die Mussziele.'],
      ['Pflichtenheft → S-Diagramm → Kasten → Detailzeichnung', 'Falsch: Bewerten kann man erst, wenn Varianten aus dem Kasten vorliegen.'],
      ['Pflichtenheft → Kasten → Detailzeichnung → S-Diagramm', 'Falsch: Detailzeichnungen macht man nur von der gewählten Lösung.'],
    ])],
    tipps: () => ['Kasten = Konzipieren, S-Diagramm = Entwerfen.', 'Zuerst die Anforderungen, zuletzt die Fertigungsunterlagen.', 'P – K – E – A.'],
    loesung: () => ['Pflichtenheft (Planen) → morphologischer Kasten (Konzipieren) → S-Diagramm (Entwerfen) → Detailzeichnung (Ausarbeiten).', 'Checkliste «Eigenes Projekt» TopDesign S. 230.'],
  }),
];

// ---------- Hilfen, die oben gebraucht werden ----------
const B_PHASEN = ['Planen', 'Konzipieren', 'Entwerfen', 'Ausarbeiten'];
function alle(b: number): [string, number][] {
  const x = BBOX[b];
  return [...x.ein.map(([t]) => [t, 0] as [string, number]), ...x.aus.map(([t]) => [t, 1] as [string, number]), ...x.rand.map((t) => [t, 2] as [string, number])];
}
function krit(p: { t: number; k: number; r: number[] }): [string, number][] {
  const liste = p.t ? WIRT : TECH;
  return p.r.slice(0, p.k).sort((a, b) => a - b).map((i) => liste[i]);
}
function bw(p: { t: number; k: number; r: number[]; n: number[] }): Bew {
  return bew(krit(p), p.n.slice(0, p.k));
}
function buchBew(p: { var: number; t: number }): Bew {
  return bew(p.t ? WIRT : TECH, (p.t ? BUCH_N.wirt : BUCH_N.tech)[p.var]);
}
void auswahlKrit;
export type { Fehler };
