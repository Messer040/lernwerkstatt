// Kapitel «Qualitätsmanagement» (Paket P24, 11.12.2026). Quellen: Fachkunde Metall 58. Aufl. S. 72–92,
// Tabellenbuch Metall 48. Aufl. S. 286–294. Eigene Worte, Begriffe und Formelzeichen wie dort.
import type { Begriff, Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_MESSREIHE } from './messreihe';
import * as B from './bilder';
import { verlauf } from './rechnen';

const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const qualitaet: Kapitel = {
  id: 'qualitaet',
  title: 'Qualitätsmanagement',
  kurz: 'Arbeitsbereiche, ISO 9000, Merkmale und Fehler, Qualitätswerkzeuge, Normalverteilung, Maschinen- und Prozessfähigkeit, Regelkarten, Stichprobe mit AQL, Audit und KVP',
  formeln: [
    { name: 'Wahrscheinlichkeit', f: 'P = g : m · 100 %', g: 'g = Anzahl fehlerhafte Teile, m = Gesamtanzahl der Teile' },
    { name: 'Fehleranteil (Fehlersammelkarte)', f: 'Fehler in % = ΣF : (n · m) · 100 %', g: 'ΣF = Fehler einer Art, n = Stichprobenumfang, m = Anzahl Stichproben' },
    { name: 'Zehnerregel', f: 'Kosten × 10 je Stufe', g: 'Entwicklung → Fertigung → Endprüfung → Kunde' },
    { name: 'Mittelwert und Spannweite', f: 'x̄ = (x_1 + x_2 + … + x_n) : n &nbsp; R = x_max − x_min', g: 'Medianwert x̃ = mittlerer Wert der geordneten Reihe' },
    { name: 'Standardabweichung', f: 's = √(Σ(x_i − x̄)² : (n − 1))', g: 'Taschenrechner σ_n−1. Geschätzte Prozessstandardabweichung σ̂' },
    { name: 'Klassen im Histogramm', f: 'k ≈ √n &nbsp; w = R : k', g: 'k = Anzahl Klassen, w = Klassenweite (auf bequemen Wert runden)' },
    { name: 'Normalverteilung', f: '± 1s: 68,27 % · ± 2s: 95,45 % · ± 3s: 99,73 %', g: 'Anteil der Werte um den Mittelwert' },
    { name: 'Maschinenfähigkeit', f: 'C_m = T : (6 · s) &nbsp; C_mk = Δkrit : (3 · s)', g: 'T = OGW − UGW, Δkrit = kleinster Abstand Mittelwert–Grenze. Forderung z. B. ≥ 1,67' },
    { name: 'Prozessfähigkeit', f: 'C_p = T : (6 · σ̂) &nbsp; C_pk = Δkrit : (3 · σ̂)', g: 'Langzeit, mit µ̂ und σ̂. Forderung z. B. ≥ 1,33' },
    { name: 'Prozessstandardabweichung schätzen', f: 'σ̂ = s̄ : a_n = R̄ : d_n', g: 'a_n, d_n aus der Faktorentabelle (Stichprobenumfang n)' },
    { name: 'Regelgrenzen', f: 'OEG, UEG = µ̂ ± A_E · σ̂ &nbsp; s-Spur: OEG = B_OEG · σ̂', g: 'Warngrenzen mit A_W. Faktoren nach DGQ, Tabellenbuch' },
  ],
  karten: [
    { id: 'grundlagen', title: 'QM, Normen, Audit', ziel: 'Du kennst die vier Arbeitsbereiche, die Normenreihe ISO 9000, Auditarten, Zertifizierung und KVP.' },
    { id: 'merkmale', title: 'Merkmale, Fehler, Prüfplanung', ziel: 'Du ordnest Merkmale und Fehler ein, rechnest Zehnerregel und Wahrscheinlichkeit und liest einen Prüfplan.', hilfreich: ['grundlagen'] },
    { id: 'werkzeuge', title: 'Qualitätswerkzeuge', ziel: 'Du wählst das passende Werkzeug und wertest Fehlersammelkarte, Pareto, Fischgräte und Histogramm aus.', hilfreich: ['merkmale'] },
    { id: 'statistik', title: 'Kennwerte und Fähigkeit', ziel: 'Du rechnest x̄, x̃, R, s, C_m, C_mk, C_p und C_pk und entscheidest, ob Maschine oder Prozess fähig ist.', hilfreich: ['werkzeuge'] },
    { id: 'regelkarte', title: 'Regelkarte und Stichprobe', ziel: 'Du liest Regelkarten, erkennst Run, Trend und Middle Third, greifst richtig ein und nutzt die AQL-Leittabelle.', hilfreich: ['statistik'] },
  ],
  erkl: {
    lesen: [
      '<span class="cL">Blau</span>: Messwerte, Balken und Masse. <span class="cF">Magenta</span>: Toleranzgrenzen UGW/OGW und Eingriffsgrenzen OEG/UEG.',
      '<span class="cV">Orange gestrichelt</span>: Warngrenzen. <span class="cM">Grün strichpunktiert</span>: Mittellinie M.',
      '<span class="cR">Violett</span>: Resultat, Summenlinie im Pareto, markierte Stichprobe.',
    ],
    alltag: 'Wie beim Fussball: Die Statistik zeigt nicht nur das Resultat, sondern ob die Mannschaft stabil spielt. Eine Regelkarte zeigt früh, wenn etwas kippt.',
    falle: 'C_mk mit 6 · s statt 3 · s rechnen, Δkrit von der Toleranzmitte statt vom Mittelwert messen, oder bei s durch n statt n − 1 teilen.',
    test: 'Fehler vermeiden ist billiger als Fehler finden (Zehnerregel). Fähig heisst: C_m, C_mk ≥ 1,67 (Maschine) oder C_p, C_pk ≥ 1,33 (Prozess). Über der Eingriffsgrenze: stoppen, seit der letzten Stichprobe 100 % prüfen.',
  },
  begriffe: [
    q('Wie heisst die erreichte Beschaffenheit eines Produkts im Vergleich zu den festgelegten und vorausgesetzten Kundenforderungen?', 'Qualität', 'Das Produkt erfüllt, was der Kunde verlangt und stillschweigend erwartet. Auch Liefertreue und Service gehören dazu.', { falle: 'Qualität heisst nicht «am teuersten».' }),
    q('Welcher Arbeitsbereich des QM überwacht die laufende Fertigung und beseitigt Fehlerursachen?', 'Qualitätslenkung', 'Vorbeugen, überwachen, korrigieren: damit gar keine fehlerhaften Teile entstehen.', { bild: () => B.bereiche() }),
    q('Welcher Arbeitsbereich des QM erbringt den Nachweis, dass die Forderungen erfüllt sind, und schafft Vertrauen?', 'Qualitätssicherung', 'Prüfen und dokumentieren, damit Kunde und Firma der Qualität vertrauen können.'),
    q('Nach welcher Regel steigen die Kosten eines Fehlers von Stufe zu Stufe etwa um das Zehnfache?', 'Zehnerregel', 'Ein Fehler, den erst der Kunde findet, kostet etwa 1000-mal mehr als in der Entwicklung.', { bild: () => B.zehnerregel() }),
    q('Welche Strategie verlangt, dass in jedem einzelnen Fertigungsschritt Fehler vermieden werden?', 'Null-Fehler-Strategie', '100 Schritte zu je 99 % ergeben nur noch 37 % fehlerfreie Teile. Motto: «Mach’s gleich richtig».'),
    q('Wie heisst ein Merkmal, das nur «in Ordnung» oder «nicht in Ordnung» kennt?', 'attributives Merkmal', 'Es betrifft eine Eigenschaft, keinen Messwert. Gehört zu den qualitativen Merkmalen.'),
    q('Wie heisst ein Fehler, der Personen gefährden kann, z. B. ein Riss im Bremssattel?', 'kritischer Fehler', 'Die schwerste Fehlerart. Danach kommen Hauptfehler und Nebenfehler.'),
    q('In welche Tabelle trägt man festgestellte Fehler nach Art mit Zählstrichen ein?', 'Fehlersammelkarte', 'Eine Leerzeile für neue Fehlerarten ist sinnvoll. Grundlage für das Pareto-Diagramm.', { bild: () => B.fehlersammelkarte({ n: 50, arten: [{ k: 'F1', name: 'Grat', n: [1, 0, 2, 1, 0] }, { k: 'F2', name: 'Druckstelle', n: [2, 3, 1, 2, 4] }, { k: 'F3', name: 'Kratzer', n: [0, 1, 0, 0, 1] }] }) }),
    q('Welches Diagramm ordnet Fehler nach Häufigkeit und zeigt, dass wenige Fehlerarten den grössten Teil ausmachen?', 'Pareto-Diagramm', 'Auch ABC-Analyse. Hilft zu entscheiden, wo man zuerst ansetzt.', { bild: () => B.pareto({ rows: [{ k: 'F2', n: 14 }, { k: 'F6', n: 12 }, { k: 'F1', n: 4 }, { k: 'F3', n: 3 }, { k: 'F4', n: 1 }], summe: true }) }),
    q('Wie heisst das Fischgräten-Diagramm, das mögliche Ursachen nach Mensch, Maschine, Material, Methode und Mitwelt ordnet?', 'Ursache-Wirkungs-Diagramm', 'Auch Ishikawa-Diagramm. Ursachen werden im Team gesammelt und an die Hauptäste gehängt.', { bild: () => B.ishikawa({ wirkung: ['Rautiefe', 'zu gross'], aeste: [{ name: 'Mensch', u: ['Zeitdruck'] }, { name: 'Maschine', u: ['Wärmeverzug'] }, { name: 'Material', u: ['andere Charge'] }, { name: 'Methode', u: ['Schnittdaten'] }, { name: 'Mitwelt', u: ['Staub'] }] }) }),
    q('Wie heisst das Balkendiagramm, dessen Balkenhöhen die Häufigkeiten von Messwerten in Klassen zeigen?', 'Histogramm', 'Es zeigt Lage und Streuung. Mit den Toleranzgrenzen sieht man sofort, ob es passt.'),
    q('Wie heisst der Kennwert s, der die Streuung um den Mittelwert beschreibt (Abstand zum Wendepunkt der Glockenkurve)?', 'Standardabweichung', 'Rechnung mit n − 1 im Nenner. Zwischen x̄ ± 3s liegen 99,73 % der Werte.', { bild: () => B.normalverteilung() }),
    q('Wie heisst der mittlere Wert einer der Grösse nach geordneten Messreihe?', 'Medianwert', 'Zeichen x̃ (x-Tilde). Bei gerader Anzahl: Mittel der beiden mittleren Werte.'),
    q('Wie heisst die Fähigkeit einer Maschine, bei gleichen Bedingungen fehlerfreie Teile zu fertigen (Kurzzeituntersuchung)?', 'Maschinenfähigkeit', 'MFU mit mindestens 50 Teilen am Stück. Fähig bei C_m und C_mk ≥ 1,67.', { bild: () => B.faehigkeit({ ugw: 79.95, ogw: 80.05, x: 79.997, s: 0.009, einheit: 'mm', ohneZahlen: true }) }),
    q('Wie heisst die Fähigkeit eines Fertigungsprozesses, langfristig mit allen 5 M fehlerfreie Teile zu liefern?', 'Prozessfähigkeit', 'PFU mit mindestens 25 Stichproben. Kennwerte C_p und C_pk, Forderung z. B. ≥ 1,33.'),
    q('Wie heissen die breiten Volllinien der Regelkarte, bei deren Überschreiten man den Prozess korrigieren muss?', 'Eingriffsgrenzen', 'OEG und UEG umfassen etwa 99 % der Werte. Darüber: stoppen, Teile seit der letzten Stichprobe prüfen.', { bild: () => B.regelkarte({ werte: verlauf('ueber') }) }),
    q('Wie heissen die gestrichelten Linien der Regelkarte, zwischen denen etwa 95 % der Werte liegen?', 'Warngrenzen', 'OWG und UWG. Liegt ein Wert zwischen Warn- und Eingriffsgrenze: Prüfintervall verkürzen.'),
    q('Wie heisst es, wenn 7 oder mehr Werte in Folge stetig steigen oder fallen?', 'Trend', 'Typisch für Verschleiss am Werkzeug. Prozess unterbrechen und Ursache suchen.', { bild: () => B.regelkarte({ werte: verlauf('trend'), sLinien: true }) }),
    q('Wie heisst es, wenn 7 oder mehr Werte in Folge auf derselben Seite der Mittellinie liegen?', 'Run', 'Die Lage hat sich verschoben, z. B. neue Charge oder neues Werkzeug. Nachstellen.'),
    q('Wie heisst es, wenn mindestens 15 Werte in Folge innerhalb ± s liegen?', 'Middle Third', 'Der Prozess wurde besser – oder die Werte wurden beschönigt. Beides klären.'),
    q('Wie heisst der Fehleranteil, bei dem gelieferte Lose meistens noch angenommen werden (Kurzzeichen aus drei Buchstaben)?', 'AQL', 'Annehmbare Qualitätsgrenzlage. Aus Losgrösse und AQL gibt die Leittabelle n und Ac.', { bild: () => B.aqlTabelle({ zeilen: [6, 7, 8], spalten: [5, 6, 7, 8, 9] }) }),
    q('Wie heisst die Zahl der fehlerhaften Teile, die eine Stichprobe höchstens haben darf, damit das Los angenommen wird?', 'Annahmezahl', 'Kurzzeichen Ac. In der Leittabelle die zweite Zahl im Feld.'),
    q('Wie heisst eine systematische und unabhängige Untersuchung, die Schwachstellen aufdeckt (lat. «hören»)?', 'Audit', 'Produkt-, Prozess- oder Systemaudit. Intern oder extern (Lieferanten-, Zertifizierungsaudit).'),
    q('Wie heisst das ständige Verbessern in kleinen Schritten mit allen Mitarbeitern (japanisch Kaizen)?', 'KVP', 'Kontinuierlicher Verbesserungsprozess. Gegenteil: Innovation mit grossen Sprüngen.'),
  ],
  aufgaben: [...AUFGABEN, ...AUFGABEN_MESSREIHE],
};
