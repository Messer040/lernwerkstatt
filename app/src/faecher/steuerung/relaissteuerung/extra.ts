// Formeln ohne Zahlen, «Nachschlagen» und Karteikarten zum Kapitel «relaissteuerung». Eigene Worte, keine Buchtexte. ids beginnen mit «rs-».
import type { Begriff, Wissen } from '../../../core/types';
import { planBild, zustandsbild } from '../schaltung/plan';
import { funktionsdiagramm, hauptkreis, wende } from './bilder';
import { dia16 } from './zeit';
import * as PL from './plaene';

export const FORMELN: Record<string, string[]> = {
  rs4: [], rs8: [], // zählen: keine Formel
  rs16: ['t_A = t_E − t_V', 't_A = t_E + t_V'],
  rs19: ['t_PF1 = t_1', 't_PF2 = t_1 − t_V'],
  rs22: ['P_1 = P_2 : η', 'I_N = P_1 : (√3 · U · cos φ)', 'I_A = 6 · I_N'],
};

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `rs-${id}`, thema, art, titel, text, kapitel: 'relaissteuerung', quelle: `${quelle}, 23.12.2026`, datum: '2026-12-23', ...o,
});
const AL = (s: string) => `Automatiker-Lehrgang S. ${s}`;
const T1 = 'Relaissteuerung: Grundschaltungen', T2 = 'Schütz und Drehstrommotor';

const zweiSpulen = () => zustandsbild(PL.tor, [{ tippe: ['–SF2'] }], { titel: '–QA1 sperrt –QA2' });
const umschalten = () => zustandsbild(PL.umschalten, [{ tippe: ['–SF2'] }], { titel: 'Öffner im Haltepfad' });
const anzug = () => funktionsdiagramm(dia16({ abfall: false, tv: 4, an: [[2, 10], [13, 18]], o: [] }, true));
const abfall = () => funktionsdiagramm(dia16({ abfall: true, tv: 4, an: [[2, 6], [12, 15]], o: [] }, true));
const steuer = () => planBild(PL.direktanlauf(), 'Steuerstromkreis Direktanlauf');

export const WISSEN: Wissen[] = [
  w('namen', T1, 'begriff', 'Alte und neue Kennzeichen', 'Im Automatiker-Lehrgang stehen kurze Kennzeichen: –S1 Taster, –K1 Relais, –K1T Zeitrelais, –P1 Leuchte, –Q1 Schütz, –F1 Schutzeinrichtung, –M1 Motor. Nach Tabellenbuch: –SF1, –KF1, –PF1, –QA1, –FC1, –MA1. Gemeint ist das Gleiche.', `${AL('84–96')}, Tabellenbuch Metall S. 432`),
  w('grund', T1, 'merksatz', 'UND, ODER, NICHT mit Relais', 'UND: Kontakte in Reihe. ODER: Kontakte parallel. NICHT: Öffner. Die Taster schalten die Spule, der Schliesser des Relais schaltet die Leuchte. Bei einer Gleichung zuerst die Klammer als eigene kleine Schaltung bauen.', AL('84–85'), { bild: 'rs-kombi' }),
  w('dauerimpuls', T1, 'begriff', 'Dauerkontakt, Tippbetrieb, Impulskontakt', 'Dauerkontakt: Der Schalter rastet ein und bleibt geschlossen. Tippbetrieb: Es läuft nur, solange jemand drückt. Impulskontakt mit Selbsthaltung: Ein kurzer Druck genügt, das Relais merkt sich den Zustand. Warnung: Mit Dauerkontakt läuft eine Maschine nach einem Stromausfall von selbst wieder an.', AL('85')),
  w('stellen', T1, 'merksatz', 'Mehrere Bedienstellen', 'Alle AUS-Taster sind Öffner in Reihe. Alle EIN-Taster sind Schliesser und liegen parallel, zusammen mit dem Haltekontakt.', AL('86'), { bild: 'rs-stellen' }),
  w('verriegelung', T1, 'merksatz', 'Verriegelung', 'Der Öffner des anderen Relais liegt direkt vor der eigenen Spule. Zieht ein Relais an, ist das andere gesperrt. Beispiele: Links-/Rechtslauf, tiefe und hohe Drehzahl. Wechsel erst nach AUS.', AL('86–87'), { bild: 'rs-verriegelung' }),
  w('umschalten', T1, 'merksatz', 'Umschalten ohne AUS', 'Der Öffner des anderen Relais liegt nur im Haltepfad. Das neue Relais löscht das alte. Drückt man beide EIN-Taster, ziehen aber beide an. Darum nicht für Links-/Rechtslauf verwenden.', AL('89'), { bild: 'rs-umschalten' }),
  w('protokoll', T1, 'begriff', 'Prüfprotokoll', 'Tabelle zum Prüfen einer Schaltung: Handlung, erwartete Reaktion, in Ordnung oder nicht in Ordnung, dazu Name, Datum, Unterschrift. Auch «keine Reaktion» ist ein Prüfpunkt. So lässt sich die Prüfung gleich wiederholen.', AL('87–88')),
  w('zeit', T1, 'merksatz', 'Funktionsdiagramm von Zeitrelais', 'Anzugverzögert: später ein, sofort aus. Ist das Signal kürzer als die Zeit, passiert nichts. Abfallverzögert: sofort ein, später aus. Ist die Pause kürzer als die Zeit, fällt das Relais nicht ab.', AL('91'), { formel: 't_A = t_E − t_V  oder  t_A = t_E + t_V', bild: 'rs-anzug' }),
  w('b1', T1, 'begriff', 'Zeitrelais mit Steuereingang B1', 'Ein elektronisches Zeitrelais mit Abfallverzögerung muss auch nach dem Loslassen arbeiten. Darum hat es an A1 und A2 dauernd Spannung. Der Taster gibt nur das Signal an B1. Häufiger Fehler: den Taster in die Zuleitung A1 setzen.', AL('91–92'), { bild: 'rs-abfall' }),
  w('haupt', T2, 'bild', 'Hauptstromkreis beim Direktanlauf', 'L1, L2, L3 gehen durch den Leitungsschutzschalter (Kurzschluss), das Schütz (schalten) und das Motorschutzrelais (Überlast) zu U1, V1, W1. PE liegt am Gehäuse. N braucht der Motor nicht. Warnung: 400 V sind lebensgefährlich, Arbeiten nur durch Elektrofachpersonen.', AL('96'), { bild: 'rs-haupt' }),
  w('steuer', T2, 'bild', 'Steuerstromkreis beim Direktanlauf', 'In Reihe zur Schützspule: Motorschutz 95–96, AUS (Öffner), EIN (Schliesser). Parallel zu EIN der Haltekontakt 13–14. Die Leuchte «läuft» hängt an einem eigenen Schliesser 23–24, sonst zeigt sie etwas Falsches an. 97–98 am Motorschutzrelais schaltet eine Leuchte «Störung».', AL('96'), { bild: 'rs-steuer' }),
  w('anlauf', T2, 'formel', 'Anlaufstrom beim Direktanlauf', 'Beim Start fliesst kurz etwa der 6-fache Bemessungsstrom. Der Lehrgang nennt etwa 3 kW als Grenze für den Direktanlauf (je nach Elektrizitätswerk mehr). Fachkunde: höchstens 60 A Anlaufstrom. Darüber: Stern-Dreieck-Anlauf oder Sanftanlaufgerät.', `${AL('96')}, Fachkunde Metall S. 481`, { formel: 'I_A = 6 · I_N' }),
  w('wende', T2, 'merksatz', 'Drehrichtung umkehren', 'Zwei Aussenleiter tauschen, dann dreht der Motor in die andere Richtung. Dafür nimmt man zwei Schütze. Sind beide zu, gibt es einen Kurzschluss. Darum immer verriegeln.', AL('86, 96'), { bild: 'rs-wende' }),
];
export const BILDER: Record<string, () => SVGSVGElement> = {
  'rs-kombi': () => planBild(PL.kombi('b')), 'rs-stellen': () => planBild(PL.zweiStellen), 'rs-verriegelung': zweiSpulen, 'rs-umschalten': umschalten,
  'rs-anzug': anzug, 'rs-abfall': abfall, 'rs-haupt': () => hauptkreis(), 'rs-steuer': steuer, 'rs-wende': () => wende([2, 1, 0]),
};

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE: Begriff[] = [
  q('Wie heisst eine Steuerung, deren Funktion durch die Drähte zwischen den Relais festgelegt ist?', 'verbindungsprogrammierte Steuerung', 'Kurz VPS. Für eine neue Funktion muss man umverdrahten. Gegenteil: speicherprogrammierte Steuerung (SPS).', { merk: 'Fehlersuche einfach, Änderungen teuer.' }),
  q('Wie heisst die Betätigung mit einem Schalter, der einrastet und geschlossen bleibt?', 'Dauerkontakt', 'Kein Relais muss den Zustand speichern, der Schalter merkt ihn sich.', { falle: 'Nach einem Stromausfall läuft die Maschine von selbst wieder an.' }),
  q('Eine Maschine läuft nur, solange jemand den Taster drückt. Wie heisst diese Betriebsart?', 'Tippbetrieb', 'Taster ohne Selbsthaltung. Üblich beim Einrichten einer Maschine.'),
  q('Wie heisst die Schaltung, bei der zwei Relais sich gegenseitig mit einem Öffner sperren?', 'Verriegelung', 'Der Öffner des anderen Relais liegt direkt vor der Spule. Beide können nie gleichzeitig anziehen.', { bsp: 'Links- und Rechtslauf eines Motors.', bild: zweiSpulen }),
  q('Mit welcher Tabelle dokumentiert man Handlung, erwartete Reaktion und Urteil beim Prüfen einer Schaltung?', 'Prüfprotokoll', 'So kann jede Person die Prüfung gleich wiederholen.', { falle: 'Auch «keine Reaktion» muss geprüft werden.' }),
  q('Welche Verzögerung hat ein Zeitrelais, dessen Kontakt sofort schliesst und erst später öffnet?', 'Abfallverzögerung', 'Auch Ausschaltverzögerung. Zeichen an der Spule: schwarzes Feld.', { bsp: 'Treppenlicht, Lüfter mit Nachlauf.', bild: abfall }),
  q('Welche Verzögerung hat ein Zeitrelais, das ein zu kurzes Signal ganz ignoriert?', 'Anzugverzögerung', 'Auch Einschaltverzögerung. Zeichen an der Spule: Feld mit Kreuz.', { bild: anzug }),
  q('Wie heisst das ferngesteuerte Schaltgerät für grosse Ströme, z. B. für einen Drehstrommotor?', 'Schütz', 'Arbeitet wie ein Relais: Die Spule liegt im Steuerstromkreis, die drei Hauptkontakte im Hauptstromkreis. Kennzeichen –QA.', { bild: () => hauptkreis({ zeige: 'QA1' }) }),
  q('Welches Gerät im Hauptstromkreis löst aus, wenn der Motor zu lange überlastet ist?', 'Motorschutzrelais', 'Es öffnet den Hilfskontakt 95–96, das Schütz fällt ab. Bei Kurzschluss ist es zu langsam, dafür ist der Leitungsschutzschalter da.', { bild: () => hauptkreis({ zeige: 'FC2' }) }),
  q('Wie heisst das Einschalten eines Drehstrommotors ohne Anlassgerät, gleich mit voller Spannung?', 'Direktanlauf', 'Der Anlaufstrom ist etwa 6-mal so gross wie der Bemessungsstrom.', { falle: 'Nur bei kleinen Motoren erlaubt, etwa bis 3 kW.' }),
  q('Wie heisst der Stromkreis mit L1, L2, L3 und dem Motor, im Unterschied zum Teil mit Tastern und Spulen?', 'Hauptstromkreis', 'Der andere Teil heisst Steuerstromkreis und arbeitet oft mit 24 V.', { bild: () => hauptkreis() }),
];
