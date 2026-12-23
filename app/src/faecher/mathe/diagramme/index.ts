// Kapitel «Diagramme und Funktionen» (Paket P25, 11.12.2026). Quellen: Rechenbuch Metall S. 61–64, Tabellenbuch Metall S. 58–59.
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../formelsatz';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';
import { kreisflaeche } from './rechnen';

const fo = (s: string) => eq(alsHtml(s));
const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const diagramme: Kapitel = {
  id: 'diagramme',
  title: 'Diagramme und Funktionen',
  kurz: 'Koordinaten ablesen, Massstab, Gerade y = m · x + b, Steigung, Schnittpunkt, Parabel, Hyperbel, Kennlinien, Kreis-, Säulen- und Paretodiagramm, Histogramm',
  formeln: [
    { name: 'Punkt im Koordinatensystem', f: fo('P(x｜y)'), g: 'Zuerst der x-Wert (Abszisse, waagrecht), dann der y-Wert (Ordinate, senkrecht). Tabellenbuch auch P(x; y), Rechenbuch P(x/y)' },
    { name: 'Lineare Funktion (Gerade)', f: fo('y = m · x + b'), g: 'm = Steigung, b = y-Achsenabschnitt (Schnitt mit der y-Achse bei x = 0)' },
    { name: 'Steigung', f: fo('m = [Δy|Δx] = [y_2 − y_1|x_2 − x_1]'), g: 'Steigungsdreieck: wie viel es hochgeht pro 1 nach rechts. Fallende Gerade: m negativ' },
    { name: 'Steigung in Prozent', f: fo('p = [Δh|Δl] · 100 %'), g: 'Δh = Höhenunterschied, Δl = waagrechte Länge. 6 % = 6 cm pro 1 m' },
    { name: 'Direkt proportional', f: fo('y = m · x'), g: 'Gerade durch den Nullpunkt (b = 0). Doppelt so viel → doppelt so viel. Beispiel Federkennlinie s = c · F' },
    { name: 'Umgekehrt (indirekt) proportional', f: `${fo('x · y = k')} &nbsp; ${fo('y = [k|x]')}`, g: 'Hyperbel. Das Produkt bleibt gleich. Beispiel Arbeiter und Auftragszeit' },
    { name: 'Parabel', f: fo('A = [π|4] · d²'), g: 'Quadratische Funktion: doppelter Durchmesser → vierfache Fläche' },
    { name: 'Schnittpunkt zweier Geraden', f: fo('x_S = [b_2 − b_1|m_1 − m_2]'), g: 'Gleichsetzen: m_1 · x + b_1 = m_2 · x + b_2, dann y_S einsetzen' },
    { name: 'Kreisflächendiagramm', f: fo('α = [360° · x|100 %]'), g: 'x = Prozentanteil, α = Mittelpunktswinkel. 1 % = 3,6°' },
    { name: 'Relative Häufigkeit', f: fo('h_rel = [h_abs|Σ h] · 100 %'), g: 'Paretodiagramm: Säulen nach Grösse, die grösste links, Summenlinie in %' },
    { name: 'Massstab der Achse', f: fo('M ≥ [y_max|L] · 10 mm'), g: 'L = Länge der Achse. Runde Teilung wählen (1, 2, 5 · 10ⁿ pro 10 mm)' },
  ],
  karten: [
    { id: 'lesen', title: 'Diagramm lesen und zeichnen', ziel: 'Du liest Punkte und Werte ab, kennst Abszisse und Ordinate und wählst Achsen, Einheiten und Massstab richtig.' },
    { id: 'linear', title: 'Gerade und Steigung', ziel: 'Du rechnest die Steigung, stellst y = m · x + b auf, rechnest x und y und findest den Schnittpunkt zweier Geraden.', hilfreich: ['lesen'] },
    { id: 'kurven', title: 'Parabel, Hyperbel, Kennlinien', ziel: 'Du liest Kennlinien aus der Technik ab (Feder, Weg-Zeit, v-t, Drehzahl) und erkennst Gerade, Parabel und Hyperbel.', hilfreich: ['linear'] },
    { id: 'arten', title: 'Kreis-, Säulen- und Paretodiagramm', ziel: 'Du rechnest Mittelpunktswinkel und Anteile, liest Säulen und Histogramme ab und ordnest Fehler im Paretodiagramm.', hilfreich: ['lesen'] },
  ],
  erkl: {
    lesen: [
      'Die <b>Kennlinie</b> ist die dicke Linie. Netzlinien sind dünn, Achsen mittel (1 : 2 : 4 wie im Tabellenbuch).',
      'An der Pfeilspitze stehen das Formelzeichen und die Einheit, z. B. «s in mm».',
      '<span class="cL">Blau</span> ist gegeben. <span class="cR">Violett</span> ist gesucht, im Lösungsbild steht dort das Resultat.',
      'Gestrichelte Linien zeigen, wie man abliest: senkrecht zur x-Achse, waagrecht zur y-Achse.',
    ],
    alltag: 'Auf der Tankstellen-Anzeige steigt der Preis gleichmässig mit den Litern: eine Gerade durch null. Beim Taxi kommt die Grundtaxe dazu: Die Gerade beginnt weiter oben.',
    falle: 'x und y vertauschen, Δx und Δy vertauschen, bei der Geraden b vergessen, eine Gerade mit Grundwert als proportional behandeln.',
    test: 'Zuerst die Achsen lesen: Was ist x, was ist y, welche Einheit, welcher Schritt pro Netzlinie? Dann ablesen oder rechnen und mit dem Bild kontrollieren.',
  },
  begriffe: [
    q('Wie heisst die waagrechte Achse in einem Diagramm?', 'Abszisse', 'Die x-Achse. Auf ihr trägt man die Grösse ab, die man wählt (z. B. die Kraft F).', { merk: 'Abszisse waagrecht, Ordinate senkrecht.', bild: () => B.linien({ x: { max: 6, schritt: 1, zeichen: 'x', einheit: '' }, y: { max: 5, schritt: 1, zeichen: 'y', einheit: '' }, punkte: [{ x: 4, y: 3, t: 'P(4｜3)', ablesen: true, lage: 'or' }], titel: 'Koordinatensystem', h: 360 }) }),
    q('Wie heisst die senkrechte Achse in einem Diagramm?', 'Ordinate', 'Die y-Achse. Auf ihr liest man die abhängige Grösse ab (z. B. den Federweg s).'),
    q('Wie heisst der Schnittpunkt der beiden Achsen?', 'Nullpunkt', 'Auch Ursprung oder Koordinatenanfang. Dort sind x = 0 und y = 0.', { falle: 'Bei einem Diagramm-Ausschnitt fehlt der Nullpunkt. Dann genau auf die Zahlen schauen.' }),
    q('Wie heisst die Linie, die die Messpunkte in einem technischen Diagramm verbindet?', 'Kennlinie', 'Sie wird am breitesten gezeichnet. Beispiele: Federkennlinie, Drehzahlkennlinie.', { bild: () => B.linien({ x: { max: 1.4, schritt: 0.2, zeichen: 's', einheit: 'mm', d: 1 }, y: { max: 1600, schritt: 200, zeichen: 'F', einheit: 'N' }, kurven: [{ pts: [[0, 0], [0.3, 600], [0.6, 1000], [1.0, 1300], [1.3, 1400]], marken: true }], titel: 'Kennlinie' }) }),
    q('Wie heisst das Verhältnis Δy : Δx einer Geraden?', 'Steigung', 'Formelzeichen m. Sie sagt, wie viel es hochgeht pro 1 nach rechts. Im Weg-Zeit-Diagramm ist sie die Geschwindigkeit.', { merk: 'm = Δy : Δx', falle: 'Δx : Δy rechnen. Immer «hoch durch weit».' }),
    q('Wie heisst der Wert b in y = m · x + b?', 'y-Achsenabschnitt', 'Dort schneidet die Gerade die y-Achse (bei x = 0). Beispiel: Rüstkosten, Grundtaxe.', { falle: 'Ist b nicht 0, ist der Zusammenhang nicht proportional. Dann geht kein Dreisatz.' }),
    q('Wie heisst die Kurve, wenn das Produkt von x und y immer gleich bleibt?', 'Hyperbel', 'Umgekehrt proportional: Doppelt so viele Arbeiter brauchen halb so lange. Sie berührt die Achsen nie.', { bild: () => B.linien({ x: { max: 10, schritt: 1, zeichen: 'n', einheit: '' }, y: { max: 1200, schritt: 300, zeichen: 't', einheit: 'h' }, kurven: [{ f: (n) => 1200 / n, von: 1, bis: 10 }], titel: 'Hyperbel' }) }),
    q('Wie heisst die Kurve der Kreisfläche über dem Durchmesser?', 'Parabel', 'A = π : 4 · d². Doppelter Durchmesser gibt vierfache Fläche, die Kurve wird immer steiler.', { bild: () => B.linien({ x: { max: 6, schritt: 1, zeichen: 'd', einheit: 'mm' }, y: { max: 30, schritt: 5, zeichen: 'A', einheit: 'mm²' }, kurven: [{ f: kreisflaeche, bis: 6 }], titel: 'Parabel' }) }),
    q('Wie heisst ein Diagramm, das die Aufteilung eines Ganzen als Kreisausschnitte zeigt?', 'Kreisdiagramm', 'Der ganze Kreis ist 100 % = 360°. Jeder Anteil bekommt den Mittelpunktswinkel α = 360° · x : 100 %.', { bild: () => B.kreis({ st: [{ t: 'Kupfer', p: 61, w: '61 %' }, { t: 'Zink', p: 36, w: '36 %' }, { t: 'Blei', p: 3, w: '3 %' }], titel: 'CuZn36Pb3' }) }),
    q('Wie heisst ein Säulendiagramm, das die Häufigkeit von Messwerten in Klassen zeigt?', 'Histogramm', 'Die Säulen stehen ohne Lücke nebeneinander. Viele Werte in der Mitte, wenige am Rand: Normalverteilung.'),
    q('Wie heisst ein Säulendiagramm mit nach Grösse sortierten Säulen und einer Summenlinie?', 'Paretodiagramm', 'Die grösste Säule steht links. So sieht man, welche wenigen Fehler die meisten Probleme machen (ABC-Analyse).', { falle: 'Die Säulen in der Reihenfolge der Liste zeichnen statt nach Grösse.' }),
  ],
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
