import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import { anordnungBild, sinnbilder } from './bilder';
import { einzelheit, halbschnitte, kantenBild, oertlich, schnittverlauf } from './bilder-schnitt';
import { DREHTEILE } from './drehteil';
import { KLAUSUR } from './klausur';
import { KOERPER } from './koerper';

// Kapitel «Ansichten und Schnitte» nach Tabellenbuch S. 70–76 und Normen-Auszug S. 45–54 (Heilige Bibliothek, Buchtreue).
// Linienarten: Kapitel «Zeichnungsgrundlagen». Bemassung: Kapitel «Bemassung». Normteile im Schnitt: Kapitel «Zusammenstellung».
export const ansichten: Kapitel = {
  id: 'ansichten',
  title: 'Ansichten und Schnitte',
  kurz: 'Projektionsmethoden 1 und 3, Ansichten lesen und kennzeichnen, besondere Darstellungen, Voll-, Halb- und Teilschnitt, Schraffuren',
  formeln: [
    { name: 'Projektionsmethode 1', f: 'D unter V · SL rechts von V · SR links von V · U über V · R links oder rechts', g: 'Deutschland und die meisten europäischen Länder (bisher E) · Ansicht gegenüber der Blickrichtung' },
    { name: 'Projektionsmethode 3', f: 'D über V · SL links von V · SR rechts von V · U unter V · R links oder rechts', g: 'englischsprachige Länder, z. B. USA (bisher A) · Ansicht auf der Seite des Blicks · örtliche Ansichten immer Methode 3' },
    { name: 'Sinnbild', f: 'H = 2 · h; d = 0,1 · h', g: 'h = Schrifthöhe · im Schriftfeld oder in dessen Nähe · Methode 2 ist nicht vorgesehen' },
    { name: 'Kennzeichnung', f: 'h_K ≥ √2 · h; Pfeillänge = h_K; Pfeilwinkel 30°', g: 'Ansicht: Buchstabe über der Ansicht, senkrecht · Schnitt: «A-A» über dem Schnitt' },
    { name: 'Masse übertragen', f: 'Breite: V = D · Höhe: V = SL · Tiefe: D = SL', g: 'Ansichten fluchten · Vorderansicht = Ansicht mit den meisten Informationen' },
    { name: 'Schnittarten', f: 'Vollschnitt · Halbschnitt · Teilschnitt', g: 'Halbschnitt: Schnitthälfte unten bzw. rechts, keine verdeckten Kanten · Teilschnitt: schmale Freihand- oder Zickzacklinie' },
    { name: 'Schnittlinie', f: 'Strichpunktlinie, Enden breit · Umlenkstellen kurze breite Volllinien', g: 'Pfeile breite Volllinie, 30° · zwei gleiche Grossbuchstaben · gedrehter und herausgezogener Schnitt ohne Kennzeichnung' },
    { name: 'Im Schnitt', f: 'Umlaufkanten zeichnen · verdeckte Kanten weglassen', g: 'Längs nicht geschnitten: Rippen, Wellen, Schrauben, Stifte, Radspeichen' },
    { name: 'Schraffur', f: 'schmale Volllinie · 45° · Abstand ≥ 0,7 mm', g: 'gleiches Teil gleich · angrenzende Teile andere Richtung oder anderer Abstand · grosse Flächen: Randzone · geschwärzt: Abstand ≥ 0,7 mm' },
  ],
  karten: [
    { id: 'projektion', title: 'Projektionsmethoden', ziel: 'Du weisst, wo die Ansichten bei Methode 1 und 3 liegen, und erkennst das Sinnbild.' },
    { id: 'lesen', title: 'Ansichten lesen', ziel: 'Du ordnest Körper und Ansichten zu, ergänzt fehlende Ansichten und überträgst Masse.', hilfreich: ['projektion'] },
    { id: 'kennzeichnen', title: 'Ansichten wählen und kennzeichnen', ziel: 'Du wählst die Vorderansicht und die nötigen Ansichten und kennzeichnest Ansichten mit Pfeil und Buchstabe.', hilfreich: ['projektion'] },
    { id: 'besondere', title: 'Besondere Darstellungen', ziel: 'Du kennst halbe, örtliche und unterbrochene Ansichten, Einzelheiten, angrenzende Teile und Lichtkanten.' },
    { id: 'schnitt', title: 'Schnitte', ziel: 'Du erkennst Voll-, Halb- und Teilschnitt, liest den Schnittverlauf und weisst, was nicht geschnitten wird.', hilfreich: ['lesen'] },
    { id: 'schraffur', title: 'Schraffuren', ziel: 'Du schraffierst Einzelteile und Baugruppen richtig und kennst Randzone und geschwärzte Flächen.', hilfreich: ['schnitt'] },
    { id: 'klausur', title: 'Probeklausur Ansichten und Schnitte (30 P)', ziel: 'Du ordnest Ansichten zu, wählst die Schnittart, findest Fehler im Schnitt und deutest besondere Darstellungen.', hilfreich: ['lesen', 'besondere', 'schnitt', 'schraffur'] },
  ],
  begriffe: [
    { wort: 'Projektionsmethode 1', erkl: 'Draufsicht unter V, Seitenansicht von links rechts von V. Die Ansicht steht gegenüber der Blickrichtung. Bisher E.', frage: 'Bei welcher Methode steht die Draufsicht unter der Vorderansicht?', bild: () => anordnungBild(KOERPER[0], 1) },
    { wort: 'Projektionsmethode 3', erkl: 'Draufsicht über V, Seitenansicht von links links von V. In Europa wenig gebräuchlich, bisher A.', frage: 'Bei welcher Methode steht die Draufsicht über der Vorderansicht?', bild: () => anordnungBild(KOERPER[0], 3) },
    { wort: 'Vorderansicht', erkl: 'Hauptansicht: die Ansicht mit den meisten Informationen über das Werkstück.', frage: 'Welche Ansicht wählt man als Hauptansicht?' },
    { wort: 'Sinnbild', erkl: 'Kegelstumpf mit zwei Kreisen. Zeigt Methode 1 oder 3. Steht im Schriftfeld oder in dessen Nähe. H = 2 · h.', frage: 'Welches Zeichen zeigt, nach welcher Methode die Ansichten angeordnet sind?', bild: () => sinnbilder([1, 3]) },
    { wort: 'Örtliche Ansicht', erkl: 'Ansicht nur eines Elements, z. B. einer Nut. Immer nach Methode 3, mit schmaler Strichpunktlinie verbunden.', frage: 'Wie heisst eine Ansicht nur eines Elements, die immer nach Methode 3 steht?', bild: () => oertlich() },
    { wort: 'Einzelheit', erkl: 'Kleiner Bereich, mit schmaler Volllinie eingekreist und vergrössert gezeichnet, z. B. «Z (5 : 1)».', frage: 'Wie heisst ein eingekreister Bereich, der in grösserem Massstab gezeichnet ist?', bild: () => einzelheit(5) },
    { wort: 'Lichtkante', erkl: 'Gedachte Kante an einer Rundung. Schmale Volllinie, die die Umrisse nicht berührt.', frage: 'Wie heisst die gedachte Kante an einem gerundeten Übergang?', bild: () => kantenBild(['1', '2']) },
    { wort: 'Halbschnitt', erkl: 'Symmetrisches Teil halb als Ansicht, halb als Schnitt. Schnitthälfte bevorzugt unten oder rechts. Keine verdeckten Kanten.', frage: 'Wie heisst die Darstellung, die zur Hälfte Ansicht und zur Hälfte Schnitt ist?', bild: () => halbschnitte(DREHTEILE[0], [null]) },
    { wort: 'Teilschnitt', erkl: 'Nur ein Bereich ist geschnitten. Grenze: schmale Freihand- oder Zickzacklinie.', frage: 'Wie heisst ein Schnitt, der nur einen Bereich des Teils zeigt?' },
    { wort: 'Schnittlinie', erkl: 'Strichpunktlinie mit breiten Enden, markiert die Lage der Schnittebene. Umlenkstellen: kurze breite Volllinien.', frage: 'Welche Linie markiert die Lage der Schnittebene?', bild: () => schnittverlauf() },
    { wort: 'Umlaufkante', erkl: 'Kante, die durch das Schneiden sichtbar wird, z. B. ein Absatz in der Bohrung. Muss gezeichnet werden.', frage: 'Wie heisst eine Kante, die erst durch das Schneiden sichtbar wird?' },
    { wort: 'Randzone', erkl: 'Bei grossen Schnittflächen darf man nur den Rand entlang der Umrisse schraffieren.', frage: 'Wie heisst der Bereich, den man bei grossen Schnittflächen allein schraffieren darf?' },
  ],
  erkl: {
    lesen: [
      'Schwarz: Linien wie auf einer echten Zeichnung, breit und schmal.',
      'Blau: Buchstaben, Nummern und gesuchte Stellen («?»).',
      'Hellblau: Flächen im räumlichen Bild. Grau: Hilfslinien, die nicht zur Zeichnung gehören.',
      'Alle Ansichten sind aus dem Körper gerechnet. Sie fluchten genau.',
    ],
    alltag: 'Eine Montageanleitung zeigt ein Möbel von vorn, von oben und von der Seite. Damit jeder sie gleich liest, ist die Lage der Ansichten genormt.',
    falle: 'Methode 1 und 3 verwechseln. Bei Methode 1 steht, was du von links siehst, rechts. Und: Im Schnitt keine verdeckten Kanten, aber alle Umlaufkanten.',
    test: 'Methode 1: D unter V, SL rechts. Sinnbild H = 2 · h. Halbschnitt unten bzw. rechts. Schraffur schmal, 45°, angrenzende Teile anders.',
  },
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG, ...KLAUSUR],
};
