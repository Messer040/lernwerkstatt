// Karteikarten, Formeln ohne Zahlen und «Nachschlagen» zum Kapitel «niveausteuerung». Eigene Worte, keine Buchtexte. ids beginnen mit «nv-».
import type { Begriff, Wissen } from '../../../core/types';
import * as B from './bilder';
import { VOLL, laufen } from './anlage';

/** [] = Aufgabe ohne Rechenformel (ablesen, suchen, zählen). */
export const FORMELN: Record<string, string[]> = { nv5: [], nv6: [], nv12: [], nv13: [], nv17: [],
  nv16: ['L = n_1 · b_1 + n_2 · b_2 + 3 · b_H'], nv18: ['L = l_b · (1 + r)'], nv24: ['P_max = √3 · U · I'] };

const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE: Begriff[] = [
  q('Wie heisst die Liste unter einer Relaisspule, die zeigt, wo die Kontakte des Relais gezeichnet sind?', 'Kontaktspiegel', 'Anschlusszahlen und Fundort jedes Kontakts, zum Beispiel 23–24 /3.1. Auch Kontakttabelle.', { bild: () => B.blatt2({ marke: ['S:–KF2'] }) }),
  q('Wie heisst eine Angabe wie /3.1 im Schema?', 'Querverweis', 'Blatt 3, Spalte 1. Er verbindet Spule und Kontakt über mehrere Blätter.', { merk: 'Vor dem Punkt das Blatt, danach die Spalte.' }),
  q('Wie heisst die Zeichnung, die zeigt, wo jedes Gerät auf der Montageplatte sitzt?', 'Apparatedisposition', 'Ansicht der Platte mit Tragschienen, Kabelkanälen, Geräten und Massen. Auch Aufbauplan.', { bild: () => B.platte() }),
  q('Auf welcher genormten 35 mm breiten Metallschiene rasten Schütze, Relais und Klemmen ein?', 'Tragschiene (Hutschiene)', 'Die Geräte werden aufgeschnappt und lassen sich verschieben.'),
  q('Wo werden die Adern der äusseren Kabel im Schaltschrank angeschlossen?', 'Klemmenleiste', 'Reihe nummerierter Klemmen, zum Beispiel –XG1. Eine Seite geht in den Schrank, die andere nach aussen.', { bild: () => B.klemmenplan() }),
  q('Welcher Kontakt sitzt an einem Schütz oder Motorschutzschalter, schaltet aber nur den Steuerstrom?', 'Hilfskontakt', 'Zum Beispiel 13–14 oder 21–22. Die Hauptkontakte 1–6 schalten den Motor.'),
  q('Welches Gerät schaltet den Motor bei Überlast und Kurzschluss selbständig ab?', 'Motorschutzschalter', 'Eingestellt auf den Nennstrom des Motors. Seine Hilfskontakte melden die Störung.', { bild: () => B.blatt1({ marke: ['–FC1'] }) }),
  q('Welches Bauteil meldet mit einem Auftriebskörper, ob der Pegel eine bestimmte Höhe erreicht hat?', 'Schwimmerschalter', 'Steigt der Pegel, schwimmt er auf und schaltet den Kontakt. Kennzeichen –BL.', { bild: () => B.anlage({ pegel: 0.5 }) }),
  q('Wie heisst eine Steuerung mit einem oberen und einem unteren Schaltpunkt, die dazwischen ihren Zustand behält?', 'Zweipunktsteuerung', 'Der Abstand der Schaltpunkte verhindert, dass die Pumpe ständig ein- und ausschaltet.', { bild: () => B.pegelbild({ punkte: [[0, 0.1], [6, 0.75], [10, 0.25], [16, 0.75], [20, 0.25]], ende: 20, ein: [[6, 10], [16, 20]] }) }),
  q('Welche Bemassung beginnt immer an der gleichen Kante und zählt von dort hoch?', 'steigende Bemassung', 'Alle Masse einer Montageplatte ab Unterkante. So addieren sich keine Toleranzen.'),
];

const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({ id: `nv-${id}`, thema: 'Schaltschrank: Unterlagen und Aufbau', art, titel, text, kapitel: 'niveausteuerung', quelle: `${quelle}, 23.12.2026`, datum: '2026-12-23', ...o });
const LG = (s: string) => `Automatiker-Lehrgang S. ${s}`;
export const WISSEN: Wissen[] = [
  w('unterlagen', 'merksatz', 'Welche Unterlage beantwortet welche Frage?', 'Anlagenbild: Was soll passieren? Hauptstromkreis: Wie kommt die Energie zum Motor? Steuerstromkreis: Wann schaltet was? Apparatedisposition: Wo sitzt welches Gerät? Klemmenplan: Welche Ader kommt wohin? Stückliste: Was bestelle ich? Prüfprotokoll: Ist alles sicher und richtig?', LG('98–113')),
  w('querverweis', 'begriff', 'Querverweis /Blatt.Spalte', '/3.1 heisst: Blatt 3, Spalte 1. Unter der Spule steht der Kontaktspiegel mit den Orten aller Kontakte. Am Kontakt steht der Ort der Spule. So findest du in beide Richtungen.', LG('108–110'), { bild: 'nv-blatt2' }),
  w('kennzeichen', 'begriff', 'Alte und neue Kennzeichen', 'Neue Schreibweise: –KF1 Relais, –SF1 Taster, –PF1 Leuchte, –QA1 Schütz, –FC1 Schutzgerät, –MA1 Motor, –BL1 Füllstandsschalter. Im Lehrgang steht vorne das Blatt und nur ein Buchstabe: –2K1, –2S1, –2P1, –2Q1, –1F1, –1M1, –3B1. Vorzeichen: – was, + wo.', `${LG('108–110')}, Tabellenbuch Metall S. 431–433`),
  w('zweipunkt', 'merksatz', 'Niveausteuerung mit zwei Schwimmern', 'Leeren: Beide Schwimmer als Schliesser in Reihe, der Haltekontakt überbrückt den oberen. Füllen: beide als Öffner in Reihe, der Haltekontakt überbrückt den unteren. Der Schwimmer, der ausschaltet, liegt immer vor beiden Wegen.', LG('98, 109'), { bild: 'nv-tank' }),
  w('farben', 'merksatz', 'Leiterfarben im Schaltschrank', 'Hauptstromkreis schwarz, Neutralleiter hellblau, Schutzleiter grün-gelb (nur dafür). Steuerung im Lehrgang: +24 V DC blau, 0 V DC weiss-blau. Diese zwei Steuerfarben stehen nicht im Tabellenbuch.', `Tabellenbuch Metall S. 468, ${LG('111')}`, { bild: 'nv-farben' }),
  w('querschnitt', 'formel', 'Leiterquerschnitt: Schrank oder verlegte Leitung', 'Im Schaltschrank (Lehrgang): bis 10 A 1 mm², bis 16 A 1,5 mm², bis 20 A 2,5 mm², Steuerung 24 V DC 0,5 mm². Verlegte Leitungen (Tabellenbuch, B2, 3 belastete Adern): 10 A 1,5 mm², 16 A 2,5 mm², 20 A 2,5 mm². Die Werte sind verschieden, weil sich in Rohr und Kanal die Wärme staut.', `${LG('111')}, Tabellenbuch Metall S. 465`),
  w('platte', 'bild', 'Montageplatte planen', 'Schutzgeräte und Netzteil oben, Schütz und Relais in der Mitte, Klemmen unten bei den Kabeleinführungen. Dazwischen Kabelkanäle. Platz zum Verdrahten lassen und Reserve auf der Schiene einplanen. Bemasst wird steigend ab Unterkante.', LG('101'), { bild: 'nv-platte' }),
  w('pruefen', 'merksatz', 'Prüfen vor dem Einschalten', '1. Sichtkontrolle, 2. Schutzleiter, 3. Kurzschluss: alles spannungsfrei. 4. Spannungen, 5. Funktionen: unter Spannung. Warnung: Unter Spannung prüft nur eine Elektrofachperson. Ein Stromschlag mit 230 oder 400 V kann tödlich sein.', LG('112–113'), { bild: 'nv-pruefen' }),
];
export const BILDER: Record<string, () => SVGSVGElement> = {
  'nv-blatt2': () => B.blatt2({ a: laufen(VOLL), marke: ['S:–KF1', 'S:–KF2'] }), 'nv-tank': () => B.anlage({ pegel: 0.5 }), 'nv-farben': () => B.leiterbild(), 'nv-platte': () => B.platte(),
  'nv-pruefen': () => B.pruefkette([{ t: 'Sichtkontrolle' }, { t: 'Schutzleiter messen' }, { t: 'Auf Kurzschluss prüfen' }, { t: 'Spannungen messen', spannung: true }, { t: 'Funktionen durchspielen', spannung: true }]),
};
