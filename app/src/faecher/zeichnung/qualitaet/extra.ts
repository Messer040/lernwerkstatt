// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel Qualitätsmanagement (Paket P24, 11.12.2026).
import type { Wissen } from '../../../core/types';
import * as B from './bilder';
import { verlauf } from './rechnen';

/** Formel ohne Zahlen je Rechenaufgabe. */
export const FORMELN: Record<string, string[]> = {
  qm7: ['K = K_0 · 10^i'],
  qm8: ['Anteil = q^n · 100 %'],
  qm9: ['P = g : m · 100 %', 'f_Los = f : n · N'],
  qm10: ['Teile = n · Stichproben pro Stunde'],
  qm12: ['Fehler = ΣF : (n · m) · 100 %'],
  qm13: ['Anteil = F : ΣF · 100 %'],
  qm15: ['k = √n', 'w = R : k'],
  qm17: ['x̄ = Σx : n', 'R = x_max − x_min', 's = √(Σ(x − x̄)² : (n − 1))'],
  qm29: ['x̄ = Σx : n', 's = √(Σ(x − x̄)² : (n − 1))'],
  qm30: ['x̄ = Σx : n', 's = √(Σ(x − x̄)² : (n − 1))'],
  qm18: ['ausserhalb = N · (100 % − 99,73 %)'],
  qm19: ['C_m = T : (6 · s)', 'C_mk = Δkrit : (3 · s)'],
  qm20: ['C_p = T : (6 · σ̂)', 'C_pk = Δkrit : (3 · σ̂)'],
  qm21: ['s = T : (6 · C_m)', 'Δkrit = C_mk · 3 · s'],
  qm22: ['C_mk = Δkrit : (3 · s)'],
  qm23: ['C_m = T : (6 · s)', 'C_mk = Δkrit : (3 · s)'],
  qm26: ['Teile = t : t_Takt'],
  qm27: ['OEG = B_OEG · σ̂', 'σ̂ = s̄ : a_n', 'OEG = µ̂ + A_E · σ̂'],
  qm28: ['annehmen, wenn fehlerhaft ≤ Ac'],
};

const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `qm-${id}`, thema: 'Qualitätsmanagement', art, titel, text, kapitel: 'qualitaet', quelle: `${quelle}, 11.12.2026`, datum: '2026-12-11', ...o,
});
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;

export const WISSEN: Wissen[] = [
  w('bereiche', 'begriff', 'Vier Arbeitsbereiche des QM', '<b>Planung</b> vor der Fertigung (Ziele, Abläufe, Mittel). <b>Lenkung</b> während der Fertigung (überwachen, Ursachen beseitigen). <b>Sicherung</b>: Nachweis, dass die Forderungen erfüllt sind. <b>Verbesserung</b>: laufend besser werden, Kunden zufriedener machen.', FK('72'), { bild: 'qm-bereiche' }),
  w('iso9000', 'begriff', 'Normenreihe ISO 9000', 'ISO 9000: Grundsätze und Begriffe. ISO 9001: Anforderungen an das QM-System, danach wird zertifiziert (Nachweisnorm). ISO 9004: Leitfaden zur Verbesserung, keine Zertifizierungsgrundlage. ISO 19011: Anleitung für Audits.', `${FK('73')}, ${TB('286')}`),
  w('fehler', 'merksatz', 'Fehlerarten und Zehnerregel', '<b>Kritischer Fehler</b>: gefährlich für Personen. <b>Hauptfehler</b>: Ausfall oder stark eingeschränkte Brauchbarkeit. <b>Nebenfehler</b>: Brauchbarkeit kaum eingeschränkt. Zehnerregel: Ein Fehler kostet von Stufe zu Stufe etwa 10-mal mehr. Darum: Fehler vermeiden statt beseitigen.', `${FK('74')}, ${TB('288')}`, { bild: 'qm-zehner' }),
  w('merkmale', 'begriff', 'Arten von Qualitätsmerkmalen', '<b>Quantitativ</b>: messbar (Durchmesser, Rautiefe) oder zählbar (Teile pro Stunde). <b>Qualitativ</b>: attributiv (i. O. / n. i. O.) oder Ordnungsmerkmal (Qualität 1, 2, 3).', FK('74')),
  w('werkzeuge', 'merksatz', 'Qualitätswerkzeuge', 'Fehlersammelkarte: Fehler nach Art zählen. Pareto: die wenigen häufigsten Fehler zeigen. Ursache-Wirkungs-Diagramm (Ishikawa, Fischgräte): Ursachen nach 5 M ordnen. Histogramm: Verteilung zeigen. Korrelationsdiagramm: Zusammenhang zweier Grössen. Flussdiagramm: Ablauf. Regelkarte: Verlauf über die Zeit.', FK('75–77'), { bild: 'qm-pareto' }),
  w('5m', 'merksatz', 'Die 5 M', 'Ursachen der Streuung: <b>Mensch</b> (Ausbildung, Müdigkeit), <b>Maschine</b> (Steifigkeit, Verschleiss, Wärme), <b>Material</b> (Härte, Abmessungen), <b>Methode</b> (Verfahren, Schnittdaten, Prüfverfahren), <b>Mitwelt</b> (Temperatur, Erschütterung). Manchmal erweitert um Messbarkeit, Management, Motivation.', `${FK('78')}, ${TB('288')}`, { bild: 'qm-ishikawa' }),
  w('kennwerte', 'formel', 'Kennwerte einer Stichprobe', 'Lage: Mittelwert x̄ und Medianwert x̃ (mittlerer Wert der geordneten Reihe). Streuung: Spannweite R = x_max − x_min und Standardabweichung s (Nenner n − 1, Taschenrechner σ_n−1). Geschätzte Prozesswerte tragen ein Dach: µ̂, σ̂.', `${FK('81')}, ${TB('290')}`, { formel: 's = √(Σ(x_i − x̄)² : (n − 1))' }),
  w('normal', 'merksatz', 'Normalverteilung', 'Viele zufällige Einflüsse geben eine Glockenkurve. Innerhalb ± 1s liegen 68,27 %, ± 2s 95,45 %, ± 3s 99,73 %. Systematische Einflüsse (Verschleiss, gemischte Serien) geben eine Mischverteilung: Dann gilt das Modell nicht.', `${FK('80')}, ${TB('290')}`, { bild: 'qm-normal' }),
  w('faehig', 'formel', 'Maschinen- und Prozessfähigkeit', 'Maschine (Kurzzeit, mindestens 50 Teile am Stück): C_m = T : (6 · s), C_mk = Δkrit : (3 · s), gefordert z. B. ≥ 1,67. Prozess (Langzeit, mindestens 25 Stichproben, alle 5 M): C_p und C_pk mit σ̂, gefordert z. B. ≥ 1,33. Δkrit = kleinerer Abstand vom Mittelwert zur Toleranzgrenze. C_p = C_pk heisst: genau in der Mitte.', `${FK('83–86')}, ${TB('291')}`, { formel: 'C_m = T : (6 · s) · C_mk = Δkrit : (3 · s)', bild: 'qm-faehig' }),
  w('qrk', 'begriff', 'Qualitätsregelkarte', 'Mittellinie M (Strich-Punkt), Warngrenzen OWG/UWG (gestrichelt, etwa 95 %), Eingriffsgrenzen OEG/UEG (breite Volllinie, etwa 99 %). Über der Eingriffsgrenze: stoppen, Teile seit der letzten Stichprobe 100 % prüfen, Ursache beseitigen. Von Hand: x̃-R-Karte, mit Rechner: x̄-s-Karte.', `${FK('87–89')}, ${TB('292–293')}`, { bild: 'qm-qrk' }),
  w('verlauf', 'merksatz', 'Prozessverläufe lesen', '<b>Run</b>: 7 oder mehr Werte in Folge auf einer Seite der Mittellinie. <b>Trend</b>: 7 oder mehr Werte in Folge steigend oder fallend. <b>Middle Third</b>: mindestens 15 Werte in Folge innerhalb ± s. <b>Perioden</b>: regelmässiges Auf und Ab.', TB('293'), { bild: 'qm-trend' }),
  w('aql', 'merksatz', 'Annahmestichprobe mit AQL', 'In der Leittabelle die Zeile der Losgrösse und die Spalte des AQL-Werts suchen. Erste Zahl = Stichprobenumfang n, zweite = Annahmezahl Ac. Pfeil: erstes Feld darunter nehmen. Höchstens Ac fehlerhafte Teile: Los annehmen, sonst zurückweisen.', TB('294'), { bild: 'qm-aql' }),
  w('audit', 'begriff', 'Audit, Zertifizierung, KVP', 'Audit = systematische, unabhängige Untersuchung: Produkt-, Prozess- oder Systemaudit, intern oder extern. Zertifizierung durch eine unabhängige, akkreditierte Stelle, freiwillig, meist für 3 Jahre. KVP (Kaizen): ständig in kleinen Schritten verbessern, alle Mitarbeiter, Verschwendung beseitigen.', FK('90–91')),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'qm-bereiche': () => B.bereiche(),
  'qm-zehner': () => B.zehnerregel(),
  'qm-pareto': () => B.pareto({ rows: [{ k: 'F2', n: 14 }, { k: 'F6', n: 12 }, { k: 'F1', n: 4 }, { k: 'F3', n: 3 }, { k: 'F4', n: 1 }, { k: 'F5', n: 1 }], summe: true }),
  'qm-ishikawa': () => B.ishikawa({ wirkung: ['Bohrung', 'zu gross'], aeste: [{ name: 'Mensch', u: ['nicht geschult'] }, { name: 'Maschine', u: ['Lager defekt'] }, { name: 'Material', u: ['Härte schwankt'] }, { name: 'Methode', u: ['Schnittdaten'] }, { name: 'Mitwelt', u: ['Halle zu warm'] }] }),
  'qm-normal': () => B.normalverteilung(),
  'qm-faehig': () => B.faehigkeit({ ugw: 79.95, ogw: 80.05, x: 79.997, s: 0.009, einheit: 'mm' }),
  'qm-qrk': () => B.regelkarte({ werte: verlauf('natuerlich', 14) }),
  'qm-trend': () => B.regelkarte({ werte: verlauf('trend'), sLinien: true }),
  'qm-aql': () => B.aqlTabelle({ zeilen: [5, 6, 7, 8], spalten: [5, 6, 7, 8, 9], mark: [7, 7] }),
};
