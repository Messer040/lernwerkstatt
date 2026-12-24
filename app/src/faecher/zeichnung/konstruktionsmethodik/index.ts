// Kapitel «Konstruktionsmethodik» (TopDesign Kap. 13, Buchseiten 213–230; 12.12.2026).
// Prüfungsblock «Konstruktionsmethodik» der Teilprüfung (Konstruktionsprozess, systematische Lösungssuche, Entscheidungstechnik).
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';
import { KLAUSUR } from './klausur';

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const BEGRIFFE_KM: Begriff[] = [
  q('Wie heisst das Dokument mit allen Anforderungen an ein Produkt und den Rahmenbedingungen?', 'Pflichtenheft',
    'Beschreibt Kosten, Termine, Funktionen, Qualität, Markt, Fertigung und Umwelt. Klar gegliedert, klare Ziele.', { bild: () => B.pflichtenheft(), merk: 'Pflichtenheft = Phase 1 Planen.' }),
  q('Wie heisst eine Anforderung, die sicher erfüllt sein muss, sonst ist die Lösung unbrauchbar?', 'Mussziel',
    'Kurzzeichen M. Grenzwerte, «muss», «darf nicht übersteigen». Beispiel: 360° drehbar.', { falle: '«sollte mindestens …» ist im Buchbeispiel ein Wunschziel (W).' }),
  q('Wie heisst eine Anforderung, die möglichst gut erfüllt sein soll und die Lösung verbessert?', 'Wunschziel',
    'Kurzzeichen W. «sollte», «möglichst», «wäre schön». Beispiel: Lebensdauer mindestens 5 Jahre (Buch).'),
  q('Wie heisst die Lern- und Arbeitsmethode mit den sechs Schritten Informieren bis Auswerten?', 'IPERKA',
    'Informieren, Planen, Entscheiden, Realisieren, Kontrollieren, Auswerten. Hilft bei der Umsetzung.', { bild: () => B.iperka() }),
  q('Wie heisst die intuitive Methode, bei der alle spontan und ohne Kritik Ideen nennen (ca. 20 min)?', 'Brainstorming',
    'Möglichst viele, auch originelle Ideen. Für alle sichtbar notieren. Bewertet wird erst später.'),
  q('Wie heisst die Methode, bei der 6 Personen je 3 Ideen notieren und das Blatt weitergeben?', 'Methode 635',
    '6 Personen · 3 Ideen · 6 Runden = 108 Ideen in 30–40 min.', { merk: 'N = 6 · 3 · 6 = 108', bild: () => B.blatt635(6, 3, 2) }),
  q('Wie heisst die intuitive Methode, bei der man Ideen zuerst still auf Karten schreibt und dann aufhängt?', 'Kärtchentechnik',
    'Zwei Phasen: Ideen notieren oder skizzieren, dann für alle sichtbar aufhängen und kommentieren. 20–30 min.', { bild: () => B.pinnwand() }),
  q('Wie heisst die Matrix aus Teilfunktionen (Zeilen) und Teillösungen (Spalten)?', 'Morphologischer Kasten',
    'Systematische Lösungssuche. Sinnvolle Kombinationen verbindet man mit Linien. Anzahl = Produkt der Teillösungen.', { bild: () => B.morphKasten(['Energie bereitstellen', 'Bewegung erzeugen'], [['Muskelkraft', 'Druckluft', 'Elektromotor'], ['Schieben', 'Zylinder', 'Förderband']], { weg: [1, 1] }) }),
  q('Wie heisst die Analyse, die nur Input und Output eines Systems betrachtet, nicht den Inhalt?', 'Black-Box',
    'Input links, Output rechts, Randbedingungen der Umwelt von unten.', { bild: () => B.blackBox({ titel: 'Trinkfertigen Kaffee herstellen', ein: ['Kaffee, Wasser', 'Tastendruck', 'Strom'], aus: ['Kaffee', 'Kaffeesatz'], rand: ['max. 20 s', '40 Tassen'] }) }),
  q('Wie heisst der Katalog mit Lösungsprinzipien für eine Funktion wie «Kraft erzeugen»?', 'Lösungskatalog',
    'Daneben gibt es Objektkataloge (Sachverhalte) und Operationskataloge (Verfahren). Richtlinie VDI 2222 Blatt 2.'),
  q('Wie heisst das Diagramm mit technischer Wertigkeit x und wirtschaftlicher Wertigkeit y?', 'S-Diagramm',
    'Stärken-Diagramm. Grenze 0,7. Feld 1 oben rechts = technisch und wirtschaftlich gut.', { bild: () => B.sDiagramm([{ x: 0.82, y: 0.88, name: 'Lösung 2' }, { x: 0.48, y: 0.58, name: 'Lösung 1' }]) }),
  q('Wie heisst die Zahl, mit der man die Wichtigkeit eines Bewertungskriteriums angibt (z. B. 1 bis 5)?', 'Gewichtungsfaktor',
    'Zeichen g. Wert pro Kriterium = g · n.'),
  q('Wie heisst die Punktzahl n von 1 bis 5, mit der eine Lösung ein Kriterium erfüllt?', 'Zielerfüllungsgrad',
    '5 ideal, 4 gut, 3 ausreichend, 2 gerade noch brauchbar, 1 unbefriedigend.'),
  q('Wie heisst die Summe aller g · 5, also der Wert der Ideallösung?', 'Idealwert',
    'Idealwert = 5 · Σg. Wertigkeit = Gesamtwert : Idealwert.'),
];

export const konstruktionsmethodik: Kapitel = {
  id: 'konstruktionsmethodik',
  title: 'Konstruktionsmethodik',
  kurz: 'Konstruktionsprozess in 4 Phasen, IPERKA, Pflichtenheft mit Muss- und Wunschzielen, Zeit- und Kostenplan, Brainstorming, Methode 635, Kärtchentechnik, morphologischer Kasten, Konstruktionskataloge, Black-Box, Bewertung mit Gewichtung, S-Diagramm, Dokumentation',
  formeln: [
    { name: 'Konstruktionsprozess', f: eq('Planen → Konzipieren → Entwerfen → Ausarbeiten'), g: 'Vier Hauptphasen (TopDesign S. 214). Bei der Umsetzung hilft IPERKA: Informieren, Planen, Entscheiden, Realisieren, Kontrollieren, Auswerten' },
    { name: 'Pflichtenheft', f: eq('Kosten, Termine, Funktionen, Qualität, Markt, Fertigung, Umwelt'), g: 'Anforderungen filtern und in Mussziele (M) und Wunschziele (W) einteilen' },
    { name: 'Methode 635', f: eq('N = n_P · n_I · n_R = 6 · 3 · 6 = 108'), g: 'n_P Personen, n_I Ideen pro Runde, n_R Runden (= Personen: 1 + 5 Weitergaben)' },
    { name: 'Morphologischer Kasten', f: eq('N = m_1 · m_2 · … · m_k'), g: 'm = Anzahl Teillösungen je Teilfunktion, N = theoretisch mögliche Gesamtlösungen' },
    { name: 'Punkteskala', f: eq('n = 5 ideal · 4 gut · 3 ausreichend · 2 gerade noch brauchbar · 1 unbefriedigend'), g: 'n = Zielerfüllungsgrad, Kriterien immer positiv formulieren' },
    { name: 'Wertigkeit', f: eq('x = Σ(g · n) : (5 · Σg)'), g: 'g = Gewichtungsfaktor, n = Zielerfüllungsgrad. Gesamtwert : Idealwert (Tabelle S. 229). Gleich für y (wirtschaftlich)' },
    { name: 'S-Diagramm', f: eq('x ≥ 0,7 und y ≥ 0,7 → Feld 1 (ideal)'), g: 'x technisch (waagrecht), y wirtschaftlich (senkrecht). Unter 0,7: verwerfen oder überarbeiten' },
  ],
  karten: [
    { id: 'prozess', title: 'Konstruktionsprozess und IPERKA', ziel: 'Du nennst die vier Phasen in der richtigen Reihenfolge, ordnest Tätigkeiten zu und kennst Ideenquellen und IPERKA.' },
    { id: 'planen', title: 'Planen: Pflichtenheft, Zeit und Kosten', ziel: 'Du ordnest Angaben den sieben Punkten des Pflichtenhefts zu, unterscheidest Muss- und Wunschziele und rechnest mit Zeit- und Kostenplan.', hilfreich: ['prozess'] },
    { id: 'intuitiv', title: 'Intuitive Lösungssuche', ziel: 'Du unterscheidest Brainstorming, Kärtchentechnik und Methode 635, kennst ihre Regeln und rechnest die Ideenzahl.', hilfreich: ['prozess'] },
    { id: 'system', title: 'Systematische Lösungssuche', ziel: 'Du arbeitest mit morphologischem Kasten, Konstruktionskatalogen, Gestaltvariation und Black-Box.', hilfreich: ['intuitiv'] },
    { id: 'bewerten', title: 'Entscheiden und bewerten', ziel: 'Du ordnest Ideen in drei Kategorien, bewertest mit Gewichtung, berechnest die Wertigkeit und liest das S-Diagramm.', hilfreich: ['system', 'planen'] },
    { id: 'ausarbeiten', title: 'Ausarbeiten und Dokumentation', ziel: 'Du gliederst eine Dokumentation und planst ein eigenes Projekt von der Idee bis zur Zeichnung.', hilfreich: ['bewerten'] },
    { id: 'klausur', title: 'Probeklausur Konstruktionsmethodik (30 P)', ziel: 'Du führst ein Projekt durch alle vier Phasen: Ziele, Zeit, Kosten, Ideen, Black-Box, Bewertung und Dokumentation.', hilfreich: ['planen', 'intuitiv', 'system', 'bewerten'] },
  ],
  erkl: {
    lesen: [
      'Die Phasen stehen als Treppe von oben nach unten: Planen, Konzipieren, Entwerfen, Ausarbeiten.',
      '<span class="cV">Orange</span> markiert das Gesuchte: Fragezeichen, gewählte Teillösungen, Lösungspunkte im S-Diagramm, Werte g · n.',
      '<span class="cL">Blau</span> zeigt Sollzeiten, Achsen und Überschriften.',
    ],
    alltag: 'Eine Klassenreise planen: Zuerst klärt ihr Budget, Datum und Wünsche (Pflichtenheft). Dann sammelt ihr Ideen (Brainstorming). Dann bewertet ihr die Ziele nach Kosten und Spass (S-Diagramm). Zuletzt bucht ihr und schreibt das Programm (Ausarbeiten).',
    falle: 'Beim Sammeln nicht kritisieren. Kriterien positiv formulieren. Die Wertigkeit durch den Idealwert 5 · Σg teilen, nicht nur durch Σg.',
    test: 'P-K-E-A merken. Wertigkeit = Gesamtwert : Idealwert, Grenze 0,7. Morphologischer Kasten: Teillösungen multiplizieren.',
  },
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG, ...KLAUSUR],
  begriffe: BEGRIFFE_KM,
};
