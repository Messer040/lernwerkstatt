import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { blattBild, hinweisBild, linienTafel, normzahlLeiter, schriftfeldBild, schriftRaster } from './bilder';

// Kapitel «Zeichnungsgrundlagen» nach Tabellenbuch S. 64–69 und Normen-Auszug S. 8–30, 39–44, 85–86 (Heilige Bibliothek, Buchtreue).
// Prüfung: «Klausur 1 Zeichnungstechnik ohne Unterlagen» (Formate, Massstäbe, Linien, Normschrift, Normung).
export const grundlagen: Kapitel = {
  id: 'grundlagen',
  title: 'Zeichnungsgrundlagen',
  kurz: 'Normung (DIN, ISO, SNV), Formate und Schriftfeld, Massstäbe, Linienarten und Linienbreiten, Normschrift, Normzahlen',
  formeln: [
    { name: 'Formate Reihe A', f: 'A0 = 841 × 1189 mm (1 m²) · nächstes Format: lange Seite halbieren', g: 'A1 594 × 841 · A2 420 × 594 · A3 297 × 420 · A4 210 × 297 · A5 148 × 210 · Seiten 1 : √2' },
    { name: 'Zeichenfläche und Schriftfeld', f: 'A4: 180 × 277 · A3: 277 × 390 · A2: 400 × 564 · A1: 574 × 811 · A0: 821 × 1159', g: 'A0 bis A3 nur quer, A4 quer oder hoch · Schriftfeld 180 mm breit, rechts unten · Massstab ausserhalb des Schriftfeldes' },
    { name: 'Massstab', f: 'l_Z = l_W · M', g: 'l_Z = Länge auf der Zeichnung, l_W = wirkliche Länge, M = 1 : 2 → 0,5 · Masszahl = immer das wirkliche Mass' },
    { name: 'Genormte Massstäbe', f: '50 : 1 · 20 : 1 · 10 : 1 · 5 : 1 · 2 : 1 · 1 : 1 · 1 : 2 · 1 : 5 · 1 : 10 · 1 : 20 · 1 : 50 · 1 : 100 …', g: 'Vergrösserung · natürlicher Massstab · Verkleinerung' },
    { name: 'Linienbreiten', f: 'A4, A3, A2: breit 0,5 · schmal 0,25 · A1, A0: breit 0,7 · schmal 0,35 (mm)', g: 'breit : schmal = 2 : 1 · Linienabstand ≥ 2 · d, mindestens 0,7 mm' },
    { name: 'Linienarten', f: '01.2 breit voll: sichtbare Kanten · 01.1 schmal voll: Masse, Schraffur · 02.1 Strichlinie: verdeckt · 04.1 Strich-Punkt: Mitten · 05.1 Strich-Zweipunkt: Nachbarteile', g: 'Rangordnung: sichtbar, verdeckt, Schnittebene, Mittellinie, Schwerpunktlinie, Hilfslinie' },
    { name: 'Linienelemente', f: 'Strich = 12 · d · Lücke = 3 · d · langer Strich = 24 · d · Punkt < 0,5 · d', g: 'd = Linienbreite' },
    { name: 'Normschrift Form B', f: 'd = h/10 · a = 2 · d · c ≈ 0,7 · h', g: 'h mindestens 3,5 mm (Index 2,5 mm) · senkrecht oder 15° nach rechts · Form A: d = h/14' },
    { name: 'Normzahlen', f: 'q = ⁿ√10 · R5 ≈ 1,6 · R10 ≈ 1,25 · R20 ≈ 1,12 · R40 ≈ 1,06', g: 'R5: 1 · 1,6 · 2,5 · 4 · 6,3 · 10 · R5 vor R10 vor R20 vor R40' },
  ],
  karten: [
    { id: 'normung', title: 'Normung und Normen', ziel: 'Du schreibst DIN, ISO und SNV aus und nennst Aufgaben und Ziele der Normung.' },
    { id: 'formate', title: 'Formate und Schriftfeld', ziel: 'Du kennst die Blattgrössen A0 bis A5, die Lage des Schriftfeldes und seine Datenfelder.' },
    { id: 'massstab', title: 'Massstäbe', ziel: 'Du kennst die genormten Massstäbe und rechnest zwischen Zeichnung und Teil um.', hilfreich: ['formate'] },
    { id: 'linien', title: 'Linienarten und Linienbreiten', ziel: 'Du wählst für jede Anwendung die richtige Linie und die richtige Breite.' },
    { id: 'schrift', title: 'Normschrift', ziel: 'Du kennst Schriftform B und die Schrifthöhen und rechnest Linienbreite und Abstände.', hilfreich: ['linien'] },
    { id: 'normzahlen', title: 'Normzahlen', ziel: 'Du kennst die Reihen R5 bis R40, ihren Stufensprung und die Vorzugsradien.' },
  ],
  begriffe: [
    { wort: 'Zeichenfläche', erkl: 'Teil des Blattes innerhalb des Randes. Darin stehen die Ansichten und das Schriftfeld. A4: 180 × 277 mm.', frage: 'Wie heisst der Teil des Blattes innerhalb des Randes?', bild: () => blattBild({ f: 'A4', masse: true }) },
    { wort: 'Schriftfeld', erkl: 'Feld rechts unten in der Zeichenfläche, 180 mm breit. Enthält z. B. Titel, Sachnummer, Ersteller und Datum.', frage: 'In welchem Feld stehen Titel, Sachnummer und Ersteller einer Zeichnung?', merk: 'Massstab und Toleranzen stehen nach Tabellenbuch ausserhalb.', bild: () => schriftfeldBild() },
    { wort: 'Massstab', erkl: 'Verhältnis Länge auf der Zeichnung : wirkliche Länge. 1 : 2 = halb so gross, 2 : 1 = doppelt so gross.', frage: 'Wie heisst das Verhältnis zwischen der Länge auf der Zeichnung und der wirklichen Länge?', falle: 'Die Masszahl ist immer das wirkliche Mass.' },
    { wort: 'Liniengruppe', erkl: 'Satz aus breiter und schmaler Linienbreite im Verhältnis 2 : 1, z. B. 0,5 und 0,25 mm.', frage: 'Wie heisst ein Satz aus breiter und schmaler Linienbreite, z. B. 0,5 und 0,25 mm?' },
    { wort: 'Strich-Punktlinie, schmal', erkl: 'Linie 04.1 für Mittellinien, Symmetrielinien, Lochkreise und Teilkreise bei Verzahnungen.', frage: 'Mit welcher Linie zeichnet man Mittellinien und Lochkreise?', bild: () => linienTafel({ ids: ['04.1', '04.2', '05.1'] }) },
    { wort: 'Punktlinie, breit', erkl: 'Linie K im Normen-Auszug (ISO Nr. 07.2). Kennzeichnet Bereiche, in denen eine Wärmebehandlung nicht zulässig ist. Breite 0,5 mm (A4–A2) oder 0,7 mm (A1, A0).', frage: 'Mit welcher Linie kennzeichnet man Bereiche, in denen keine Wärmebehandlung zulässig ist?', bild: () => linienTafel({ ids: ['punkt', '04.2', '02.2'] }) },
    { wort: 'Hinweislinie', erkl: 'Schmale Linie zu einem Element, mit Bezugslinie. Endet mit Punkt (in der Fläche), Pfeil (am Umriss) oder ohne (an der Masslinie).', frage: 'Welche Linie zeigt auf ein Element und endet mit Punkt, Pfeil oder ohne beides?', bild: () => hinweisBild() },
    { wort: 'Schriftform B', erkl: 'Empfohlene Normschrift mit Linienbreite d = h/10. Senkrecht oder 15° nach rechts geneigt.', frage: 'Welche Normschrift hat die Linienbreite d = h/10?', bild: () => schriftRaster({ masse: true }) },
    { wort: 'Normzahl', erkl: 'Vorzugszahl aus einer geometrischen Reihe R5, R10, R20 oder R40. Nachbarn haben das gleiche Verhältnis.', frage: 'Wie heissen die Vorzugszahlen der Reihen R5 bis R40?', bild: () => normzahlLeiter() },
    { wort: 'Stufensprung', erkl: 'Faktor zwischen zwei benachbarten Normzahlen: R5 ≈ 1,6, R10 ≈ 1,25, R20 ≈ 1,12, R40 ≈ 1,06.', frage: 'Wie heisst der Faktor zwischen zwei benachbarten Werten einer Normzahlreihe?' },
  ],
  erkl: {
    lesen: [
      'Schwarz: Linien wie auf einer echten Zeichnung, breit und schmal.',
      'Blau: Masse, Nummern und gesuchte Werte («?»).',
      'Grau: Hilfslinien und Hinweise, die nicht zur Zeichnung gehören.',
      'Oranger Rahmen: das Feld, nach dem gefragt ist.',
    ],
    alltag: 'Ein Blatt A4 aus dem Drucker ist genormt. Darum passt es in jeden Ordner und in jedes Couvert, in der Schweiz wie in Japan.',
    falle: 'Die Masszahl ist immer das wirkliche Mass, auch bei 1 : 5 oder 5 : 1. Und: Normnummern verwechseln sich leicht mit Normzahlen.',
    test: 'A0 = 1 m², Seiten 1 : √2. Linien auf A4–A2: breit 0,5, schmal 0,25 mm. Normschrift Form B: d = h/10, mindestens 3,5 mm hoch.',
  },
  aufgaben: AUFGABEN,
};
