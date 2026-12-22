// Nachschlagen und Formeln ohne Zahlen zum Kapitel «Konstruktionsmethodik» (TopDesign Kap. 13, 12.12.2026). Eigene Worte, keine Buchtexte.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `km-${id}`, thema, art, titel, text, kapitel: 'konstruktionsmethodik', quelle: `${quelle}, 12.12.2026`, datum: '2026-12-12', ...o,
});
const TD = (s: string) => `TopDesign Kap. 13 S. ${s}`;
const T1 = 'Konstruktionsmethodik: Prozess und Planen', T2 = 'Konstruktionsmethodik: Lösungssuche', T3 = 'Konstruktionsmethodik: Bewerten';

export const WISSEN: Wissen[] = [
  w('prozess', T1, 'merksatz', 'Konstruktionsprozess in 4 Phasen', '1. Planen: Funktionsbeschreibung, Pflichtenheft erarbeiten und interpretieren, Zeitplan. 2. Konzipieren: Lösungssuche intuitiv (Brainstorming, 635, Kärtchentechnik) oder systematisch (morphologischer Kasten, Konstruktionskataloge, Black-Box), Entscheidungsfindung. 3. Entwerfen: funktionelle Lösungen erarbeiten (massstäbliche Entwürfe, Prinzipskizzen) und auswählen (S-Diagramm). 4. Ausarbeiten: technische Unterlagen und Dokumentation. Vorher: Produktideen finden und auswählen. Umsetzung mit IPERKA.', TD('214'), { bild: 'km-phasen' }),
  w('quellen', T1, 'merksatz', 'Quellen von Produktideen', 'Trendstudien, Kundenwünsche, Marktanalysen, Patentlage, interne Wünsche des Unternehmens, Analyse eigener oder fremder Produkte (Umkonstruktion).', TD('215')),
  w('pflichtenheft', T1, 'begriff', 'Pflichtenheft', 'Beschreibt die Anforderungen an ein Produkt und die Rahmenbedingungen: Kosten, Termine, Funktionen, Qualität, Markt, Fertigung, Umwelt. Beim Interpretieren filtert man die Angaben, ordnet sie und teilt sie in Mussziele (M, harte Grenze) und Wunschziele (W, möglichst gut) ein. Buchbeispiel Lampen-Drehgelenk: 360° drehbar = M, Lebensdauer mindestens 5 Jahre = W.', TD('216–217'), { bild: 'km-pflichtenheft' }),
  w('zeitplan', T1, 'merksatz', 'Zeitplan und Kostenplan', 'Zeitplan als Balkendiagramm mit Phasen, Teilzielen und Meilensteinen, bei grossen Projekten mit Reserve. Bei jedem Meilenstein Soll und Ist vergleichen und den Zeitplan nachführen. Kostenplan: Personal (mit Sozialkosten), Raum und Energie, Verwaltung (Konstruktionsarbeitsplatz), Herstellung (Produktion, Montage), Einkaufsteile, Stückzahl.', TD('218–219')),
  w('iperka', T1, 'begriff', 'IPERKA', 'Informieren, Planen, Entscheiden, Realisieren, Kontrollieren, Auswerten. Mit jedem Auftrag wächst die Erfahrung (Spirale).', TD('214'), { bild: 'km-iperka' }),
  w('intuitiv', T2, 'merksatz', 'Intuitive Lösungssuche', 'Brainstorming (ca. 20 min): spontan, keine Kritik, möglichst viele Ideen, sichtbar notieren. Kärtchentechnik (20–30 min): zuerst Ideen still auf Kärtchen, dann aufhängen und kommentieren. Methode 635 (30–40 min): 6 Personen notieren je 3 Ideen, Blatt weitergeben, 5-mal wiederholen → 6 · 3 · 6 = 108 Ideen. Auswertung: sofort ausarbeiten, eventuell später aufgreifen, nicht geeignet.', TD('220–221, 225'), { formel: 'N = 6 · 3 · 6 = 108' }),
  w('morph', T2, 'merksatz', 'Morphologischer Kasten', '1. Aufgabe definieren. 2. Teilfunktionen bestimmen (Zeilen). 3. Kasten erstellen. 4. Lösungsmöglichkeiten suchen (Spalten). Danach sinnvolle Teillösungen mit Linien zu Varianten verbinden, erst später bewerten. Anzahl möglicher Kombinationen = Produkt der Teillösungen aller Zeilen.', TD('222, 226'), { formel: 'N = m_1 · m_2 · … · m_k', bild: 'km-morph' }),
  w('kataloge', T2, 'merksatz', 'Konstruktionskataloge', 'Objektkataloge: allgemeine Sachverhalte (Volumen, Schwerpunkt, Werkstoffwerte). Operationskataloge: Verfahren für bestimmte Aufgaben (Festigkeitsberechnung, Gestaltungsrichtlinien). Lösungskataloge: Lösungsprinzipien für Funktionen wie «Kraft erzeugen». Richtlinie VDI 2222 Blatt 2. Gestaltvariation: Form, Zahl, Lage, Abmessung (Geometrie) und Werkstoff.', TD('223')),
  w('blackbox', T2, 'begriff', 'Black-Box-Analyse', 'Das System wird als schwarzer Kasten gezeichnet. Wichtig ist nur, was hineingeht (Input) und herauskommt (Output). Die Umwelt gibt Randbedingungen vor. Buchbeispiel Kaffeemaschine: Input Kaffee und Wasser, Betätigungssignal, Energie; Output Kaffee und Kaffeesatz. Die Inputs lassen sich als Stoff, Signal und Energie einteilen.', TD('224'), { bild: 'km-blackbox' }),
  w('bewertung', T3, 'formel', 'Bewertung mit Gewichtung', 'Kriterien aus dem Pflichtenheft, immer positiv formulieren. Technische Kriterien → x, wirtschaftliche → y. Punkte n: 5 ideal, 4 gut, 3 ausreichend, 2 gerade noch brauchbar, 1 unbefriedigend. Gewichtungsfaktor g z. B. 1 bis 5. Wert = g · n, Gesamtwert = Σ(g · n), Idealwert = 5 · Σg, Wertigkeit = Gesamtwert : Idealwert. Hinweis: Der Buchtext sagt «durch die Summe der Gewichtungsfaktoren teilen», die Tabelle S. 229 teilt durch den Idealwert. Nur so liegt die Wertigkeit zwischen 0 und 1. In der Tabelle S. 229 hat «einfacher Zusammenbau» g = 3, auf S. 228 g = 2.', TD('228–229'), { formel: 'x = Σ(g · n) : (5 · Σg)' }),
  w('sdiagramm', T3, 'bild', 'S-Diagramm (Stärken-Diagramm)', 'x = technische Wertigkeit, y = wirtschaftliche Wertigkeit. Grenzlinien bei 0,7. Feld 1 oben rechts: technisch und wirtschaftlich gut (ideal). Feld 2: technisch gut, wirtschaftlich unbefriedigend. Feld 3: technisch unbefriedigend, wirtschaftlich gut. Feld 4: beides unbefriedigend. Lösungen unter 0,7 verwerfen oder überarbeiten. Buchbeispiel: Variante 1 x = 0,44, y = 0,57; Variante 2 x = 0,69, y = 0,63.', TD('227–229'), { bild: 'km-sdiagramm' }),
  w('doku', T3, 'merksatz', 'Ausarbeiten und Dokumentation', 'Von der gewählten Lösung entstehen Detail- und Zusammenstellungszeichnungen. Dokumentation: Titelblatt, Inhaltsverzeichnis, Planungs-, Konzipierungs-, Entwurfsunterlagen, technische Unterlagen, Auswertung (Reflexion, Arbeits- oder Schlussbericht, Verbesserungen).', TD('230'), { bild: 'km-doku' }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'km-phasen': () => B.phasen(),
  'km-pflichtenheft': () => B.pflichtenheft(),
  'km-iperka': () => B.iperka(),
  'km-morph': () => B.morphKasten(['Energie bereitstellen', 'Energie speichern', 'Bewegung erzeugen', 'Takt regeln'], [['Muskelkraft', 'Schwerkraft', 'Druckluft', 'Elektromotor'], ['Feder', 'Gewicht', 'Druckspeicher', 'Akku'], ['Schieben', 'Rollbahn', 'Zylinder', 'Förderband'], ['von Hand', 'Neigung', 'Ventil', 'Elektronik']], { weg: [2, 2, 2, 2] }),
  'km-blackbox': () => B.blackBox({ titel: 'Trinkfertigen Kaffee herstellen', ein: ['Kaffee, Wasser', 'Tastendruck', 'Strom'], aus: ['Kaffee', 'Kaffeesatz'], rand: ['max. 20 s', '40 Tassen'] }),
  'km-sdiagramm': () => B.sDiagramm([{ x: 0.44, y: 0.57, name: 'Var. 1' }, { x: 0.69, y: 0.63, name: 'Var. 2' }]),
  'km-doku': () => B.doku(),
};

/** Formel ohne Zahlen (faecher/formeln.ts). Leer = Auswahlaufgabe ohne Formel. */
export const FORMELN: Record<string, string[]> = { km5: [], km6: [] }; // «P = Planen» ist keine Formel und würde die Antwort verraten
