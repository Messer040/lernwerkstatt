// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel «Diagramme und Funktionen» (Paket P25).
import type { Wissen } from '../../../core/types';
import * as B from './bilder';
import { kennlinie, TELLER } from './rechnen';

/** Leer: Jede Rechenaufgabe schreibt «Formel ohne Zahlen» selbst in die erste Zeile. */
export const FORMELN: Record<string, string[]> = {};

const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `dg-${id}`, thema: 'Diagramme und Funktionen', art, titel, text, kapitel: 'diagramme', quelle: `${quelle}, 11.12.2026`, datum: '2026-12-11', ...o,
});
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;

export const WISSEN: Wissen[] = [
  w('achsen', 'begriff', 'Koordinatensystem', 'Die waagrechte Achse heisst Abszisse (x-Achse), die senkrechte Ordinate (y-Achse). Ein Punkt hat zuerst den x-Wert, dann den y-Wert. Schreibweisen: P(x｜y), P(x; y), P(x, y), im Rechenbuch P(x/y). Positive Werte nach rechts und oben, negative nach links und unten.', `${TB('58')}, ${RB('62')}`, { bild: 'dg-koord' }),
  w('zeichnen', 'merksatz', 'Diagramm richtig zeichnen', 'Pfeilspitzen an den Achsen. Formelzeichen kursiv: an der Abszisse unter der Pfeilspitze, an der Ordinate links daneben. Einheit zwischen den beiden letzten Zahlen oder hinter dem Formelzeichen («s in mm»). Teilung meist linear, gleiche Schritte. Linienbreiten Netz : Achsen : Kennlinie = 1 : 2 : 4. Der Nullpunkt darf unterdrückt werden (Ausschnitt).', TB('58')),
  w('ablesen', 'merksatz', 'Werte ablesen', 'Senkrechte Linie beim bekannten x-Wert bis zur Kennlinie, dann waagrecht zur y-Achse. Umgekehrt: waagrecht beim y-Wert, dann senkrecht zur x-Achse. Beispiel Tellerfeder: s = 0,9 mm gibt F ≈ 1250 N.', `${TB('58')}, ${RB('63')}`, { bild: 'dg-teller' }),
  w('gerade', 'formel', 'Lineare Funktion', 'Die Gerade y = m · x + b hat die Steigung m und schneidet die y-Achse bei b. Ist b = 0, geht sie durch den Nullpunkt: direkt proportional, Dreisatz erlaubt. Steigung aus zwei Punkten: m = (y_2 − y_1) : (x_2 − x_1).', 'Lernwerkstatt', { formel: 'y = m · x + b · m = Δy : Δx' }),
  w('kurven', 'begriff', 'Gerade, Parabel, Hyperbel', 'Gerade: gleichmässige Zunahme (Federkennlinie). Parabel: y wächst mit dem Quadrat (Kreisfläche über dem Durchmesser). Hyperbel: x · y bleibt gleich (Arbeiter und Zeit, Durchmesser und Drehzahl). Mit logarithmisch geteilten Achsen wird die Hyperbel zur Geraden.', `${RB('62–63')}`),
  w('technik', 'merksatz', 'Steigung in technischen Diagrammen', 'Weg-Zeit-Diagramm: Steigung = Geschwindigkeit. Geschwindigkeit-Zeit-Diagramm: Steigung = Beschleunigung, Fläche = Weg. Kraft-Weg-Diagramm einer Feder: Steigung = Federrate. Kosten-Stückzahl: Steigung = Kosten pro Stück, b = Rüstkosten.', 'Lernwerkstatt'),
  w('kreis', 'formel', 'Kreisflächendiagramm', 'Der Umfang der Kreisfläche entspricht 100 % = 360°. Mittelpunktswinkel α = 360° · x : 100 %. Beispiel CuZn36Pb3: Blei 3 % gibt α = 10,8°.', TB('59'), { formel: 'α = 360° · x : 100 %', bild: 'dg-kreis' }),
  w('saeulen', 'begriff', 'Säulen, Histogramm, Pareto', 'Säulen- oder Balkendiagramm: gleich dicke Säulen, die Höhe zeigt den Wert. Histogramm: Häufigkeit von Messwerten in Klassen, Säulen ohne Lücke. Paretodiagramm: Säulen nach Grösse sortiert, grösste links, dazu die Summenlinie in %. ABC-Analyse: wenige Fehlerarten machen etwa 80 % aller Fehler.', `${RB('61')}, ${TB('59')}`),
  w('polar', 'begriff', 'Polarkoordinaten', 'Nullpunkt = Pol. Die waagrechte Achse rechts vom Pol ist 0°. Positive Winkel zählen gegen den Uhrzeigersinn. Der Radius ist der Wert. Beispiel: Rundheitsmessung einer Buchse.', TB('59')),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'dg-koord': () => B.linien({ x: { max: 6, schritt: 1, zeichen: 'x', einheit: '' }, y: { max: 5, schritt: 1, zeichen: 'y', einheit: '' }, punkte: [{ x: 4, y: 3, t: 'P(4｜3)', ablesen: true, lage: 'or' }], titel: 'Koordinatensystem', h: 360 }),
  'dg-teller': () => B.linien({ x: { max: 1.4, schritt: 0.2, zeichen: 's', einheit: 'mm', d: 1, teil: 2 }, y: { max: 1600, schritt: 200, zeichen: 'F', einheit: 'N', teil: 2 }, kurven: [{ f: kennlinie(TELLER), bis: 1.3, pts: TELLER, marken: true }], punkte: [{ x: 0.9, y: kennlinie(TELLER)(0.9), t: 'A', lage: 'ul', ablesen: true, tx: '0,9', ty: '*≈ 1250' }], titel: 'Tellerfeder' }),
  'dg-kreis': () => B.kreis({ st: [{ t: 'Kupfer', p: 61, w: '61 %' }, { t: 'Zink', p: 36, w: '36 %' }, { t: 'Blei', p: 3, w: '*α = 10,8°' }], hervor: 2, titel: 'CuZn36Pb3' }),
};
