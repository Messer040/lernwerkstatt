// Formeln ohne Zahlen, «Nachschlagen», Erklärung und Karteikarten zum Kapitel «Messprotokoll und Kennlinien».
// Quelle: Automatiker-Lehrgang S. 27–54, Kennzeichen nach Tabellenbuch Metall S. 432. Eigene Worte, eigene Bilder.
import type { Begriff, ErklTexte, Wissen } from '../../../core/types';
import { schaltplanLoesung } from '../../../core/ui/schaltplan';
import { LAMPEN } from './aufgaben';
import { plan20 } from './aufgaben-messen';
import * as B from './bilder';

/** Nur wo die Formel nicht schon als erste Zeile in der Lösung steht. */
export const FORMELN: Record<string, string[]> = {
  pk2: ['I_max = √(P : R)', 'U_max = √(P · R)'],
  pk10: [],
  pk21: ['P = U · I'],
};

export const BILDER: Record<string, () => SVGSVGElement> = {
  'pk-protokoll': () => B.protokoll(),
  'pk-kennlinien': () => B.dreiKennlinien(['widerstand', 'lampe', 'diode'], { namen: true }),
  'pk-diagramm': () => B.fehlerDiagramm(true),
  'pk-stromfehler': () => B.messung({ last: 'R', quelle: 'U', I: 'I', U: 'U_x' }),
  'pk-ohmmeter': () => B.ohmmeter({ U: '1,5 V', I0: '1 mA', Rv: 'R_V', Rx: 'R_x', I: 'I', skala: 0.5, zahlen: true }),
  'pk-finger': () => B.finger({ Rx: '470 kΩ', RH: '220 kΩ', anzeige: '149,9 kΩ', schema: true }),
  'pk-rcd': () => B.rcd({ U: '24 V', R1: '680 Ω', R2: '0–2,5 kΩ', weg: true }),
  'pk-wattmeter': () => schaltplanLoesung(plan20),
  'pk-einwatt': () => B.einWatt({ R: '46 Ω', I: 'I = 5 A', P1: 'P_1 = 1150 W', alle: '1150 W' }),
};

const w = (id: string, seite: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `pk-${id}`, thema: 'Messprotokoll und Kennlinien', art, titel, text, kapitel: 'messprotokoll', quelle: `Automatiker-Lehrgang S. ${seite}, 23.12.2026`, datum: '2026-12-23', ...o,
});
export const WISSEN: Wissen[] = [
  w('protokoll', '27–30', 'bild', 'Messprotokoll', 'Reihenfolge: Messaufgabe, Messobjekt, Messschaltung, Messmittel, Messresultat, Bemerkung. Am Schluss Name, Ort, Datum und Unterschrift. Ziel: Eine andere Person kann die Messung gleich wiederholen.', { bild: 'pk-protokoll' }),
  w('grenze', '29', 'formel', 'Grenzwerte vor der Messung', 'Aus Leistung und Widerstand rechnest du aus, wie weit du aufdrehen darfst. P in W, R in Ω.', { formel: 'I_max = √(P : R), U_max = √(P · R)' }),
  w('kennlinie', '30–32 und 41', 'bild', 'Kennlinien erkennen', 'Gerade durch null: Widerstand. Wird flacher: Glühlampe (Faden wird heiss, R steigt). Lange null, dann steil: Diode. Steile Gerade heisst kleiner Widerstand.', { bild: 'pk-kennlinien' }),
  w('diagramm', '32', 'bild', 'Regeln für ein Messdiagramm', 'Eingestellte Grösse waagrecht, gemessene Grösse senkrecht. Formelzeichen und Einheit an jede Achse. Gleichmässige Teilung. Messpunkte als Kreuze. Eine ruhige Ausgleichskurve, kein Zickzack. Titel und Datum.', { bild: 'pk-diagramm' }),
  w('direkt', '42–43', 'merksatz', 'Direkt oder indirekt messen', 'Direkt: Das Gerät zeigt die gesuchte Grösse (Ohmmeter, Wattmeter). Indirekt: Du misst andere Grössen und rechnest (R = U : I, P = U · I).', { formel: 'R = U : I', bild: 'pk-stromfehler' }),
  w('ohmmeter', '44', 'bild', 'Ohmmeter', 'Es hat eine eigene Batterie und misst den Strom durch R_x. Darum: Messobjekt immer spannungsfrei. Beim Zeigergerät steht 0 Ω rechts.', { formel: 'R_x = U : I − R_V', bild: 'pk-ohmmeter' }),
  w('finger', '45', 'bild', 'Nicht mit den Fingern messen', 'Berührst du beide Messspitzen, liegt dein Körper parallel. Trocken sind es etwa 220 kΩ, feucht etwa 75 kΩ. Grosse Widerstände werden dadurch viel zu klein angezeigt.', { bild: 'pk-finger' }),
  w('rcd', '38', 'bild', 'RCD mit Kleinspannung prüfen', 'Der Prüfstrom geht nur einmal durch den RCD und kommt aussen herum zurück. Ein RCD mit 30 mA soll zwischen 15 und 30 mA auslösen. Warnung: Am 230-V-Netz prüft nur die Elektrofachperson, ein Stromschlag kann tödlich sein.', { bild: 'pk-rcd' }),
  w('wattmeter', '50', 'bild', 'Wattmeter anschliessen', 'Strompfad 1–3 in Reihe, Spannungspfad 2–5 parallel. Klemmen 1 und 2 an L1. Ein Pfad verdreht: Anzeige negativ. Beide verdreht: wieder positiv. Warnung: 230 V können tödlich sein, das macht die Elektrofachperson.', { bild: 'pk-wattmeter' }),
  w('einwatt', '51–53', 'bild', 'Leistung bei Drehstrom messen', 'Sind alle drei Leiter gleich belastet, genügt ein Wattmeter. Prüfe vorher die drei Ströme. U ist bei der Formel mit √3 die Spannung zwischen zwei Leitern.', { formel: 'P_tot = 3 · P_1, P = √3 · U · I · cos φ', bild: 'pk-einwatt' }),
];

export const ERKLAERUNG: ErklTexte = {
  lesen: ['Grün: Strom. Blau: Spannung. Orange: Leistung. Violett: Resultat.', 'Kreis mit A, V, Ω oder W: Messgerät. Kennzeichen hier: –PG1 Messgerät, –FB1 RCD, –TA1 Transformator, –MA1 Motor.', 'Im Lehrgang stehen noch die kurzen Kennzeichen –P1, –F1, –T1 und –M1. Gemeint ist das Gleiche.'],
  alltag: 'Ein Messprotokoll ist wie ein Kochrezept mit Foto: Jede andere Person kommt damit zum gleichen Resultat.',
  falle: 'Den Strom in mA in die Formel setzen. U : I gibt dann kΩ, U · I gibt mW. Zuerst in Ampere umrechnen.',
  test: 'Zuerst die Schaltung lesen: Was liegt in Reihe, was parallel? Dann Einheiten umrechnen, dann rechnen. Am Schluss prüfen, ob der Wert zum Aufdruck passt.',
};

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE: Begriff[] = [
  q('Wie heisst das Blatt, auf dem du Aufgabe, Schaltung, Geräte und Werte einer Messung festhältst?', 'Messprotokoll', 'Damit kann eine andere Person die Messung gleich wiederholen. Unterschrieben wird nach der Messung.', { merk: 'Aufgabe, Objekt, Schaltung, Mittel, Resultat, Bemerkung.', bild: BILDER['pk-protokoll'] }),
  q('Wie heisst im Protokoll das Teil, an dem gemessen wird?', 'Messobjekt', 'Bezeichnung, Typ und technische Daten gehören dazu.', { falle: 'Nicht mit den Messmitteln verwechseln. Das sind die Geräte.' }),
  q('Wie heisst die Kurve, die zu jeder Spannung den Strom eines Bauteils zeigt?', 'U-I-Kennlinie', 'Gerade: Widerstand. Flacher werdend: Glühlampe. Plötzlich steil: Diode.', { bild: BILDER['pk-kennlinien'] }),
  q('Wie heisst die ruhige Linie, die du zwischen den Messpunkten durchlegst?', 'Ausgleichskurve', 'Sie gleicht kleine Messabweichungen aus. Einzelne Punkte dürfen knapp daneben liegen.', { falle: 'Nicht Punkt mit Punkt verbinden.', bild: BILDER['pk-diagramm'] }),
  q('Wie heisst es, wenn du U und I misst und R daraus berechnest?', 'Indirekte Messung', 'Das Gerät zeigt die gesuchte Grösse nicht selbst an. Beim Ohmmeter ist es eine direkte Messung.', { bild: BILDER['pk-stromfehler'] }),
  q('Welches Messgerät hat eine eigene Batterie und darf nie an Spannung liegen?', 'Ohmmeter', 'Es misst den Strom durch den Widerstand. Fremde Spannung verfälscht die Anzeige und kann es zerstören.', { merk: 'Zuerst ausschalten, dann messen.', bild: BILDER['pk-ohmmeter'] }),
  q('Welches Messgerät zeigt die Wirkleistung direkt an?', 'Wattmeter', 'Es misst Strom und Spannung zugleich und berücksichtigt die Phasenverschiebung.', { merk: 'Strompfad in Reihe, Spannungspfad parallel.', bild: BILDER['pk-wattmeter'] }),
  q('Wie heisst im Wattmeter der Weg von Klemme 1 nach Klemme 3?', 'Strompfad', 'Er liegt in Reihe und führt den ganzen Strom des Verbrauchers. Der Spannungspfad geht von 2 nach 5.', { bild: BILDER['pk-wattmeter'] }),
  q('Wie heisst das Produkt U · I beim Wechselstrommotor?', 'Scheinleistung S', 'Einheit VA. Die Wirkleistung ist kleiner: P = S · cos φ. Bei Drehstrom: S = √3 · U · I.', { bild: () => B.messung({ last: 'motor', name: '–MA1', quelle: '230 V', ac: true, W: 'P', U: 'U', I: 'I' }) }),
  q('Wie heisst die Belastung, wenn alle drei Aussenleiter gleich viel Strom führen?', 'Symmetrische Belastung', 'Dann genügt ein Wattmeter: P_tot = 3 · P_1.', { bild: BILDER['pk-einwatt'] }),
  q('Warum wird die Kennlinie einer Glühlampe flacher? Nenne das Bauteil im Innern, das heiss wird.', 'Glühfaden', 'Heisses Metall leitet schlechter. Der Widerstand steigt.', { bild: () => B.lampenKennlinie(LAMPEN[0]) }),
];
