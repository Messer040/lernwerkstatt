// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel «Allgemeine Berechnungen» (Paket P9).
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

/** Leer: Jede Rechenaufgabe schreibt «Formel ohne Zahlen» selbst in die erste Zeile. */
export const FORMELN: Record<string, string[]> = {};

const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `ag-${id}`, thema: 'Schluss-, Prozent-, Zeit- und Winkelrechnung', art, titel, text, kapitel: 'allgemein', quelle: `${quelle}, 11.12.2026`, datum: '2026-12-11', ...o,
});
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const QN = 'QN Koordinaten, Zeit- und Winkelberechnungen (BBZ BL)';

export const WISSEN: Wissen[] = [
  w('dreisatz', 'formel', 'Dreisatz in drei Schritten', '1. Aussage: Was ist bekannt? 2. Auf 1 schliessen: direkt durch A_m teilen, indirekt mal A_m. 3. Auf die Endmenge schliessen: direkt mal E_m, indirekt durch E_m.', RB('19'), { formel: 'direkt: E_w = A_w : A_m · E_m · indirekt: E_w = A_m · A_w : E_m', bild: 'ag-kurven' }),
  w('test', 'merksatz', 'Direkt oder indirekt?', 'Mach den Test mit «doppelt so viel». Wird die andere Grösse auch doppelt so gross: direkt. Wird sie halb so gross: indirekt. Passt beides nicht (z. B. Grundtaxe beim Taxi): kein Dreisatz.', 'Lernwerkstatt'),
  w('prozent', 'formel', 'Prozentrechnung', 'Der Grundwert G_w ist das Ganze = 100 %. 1 % ist G_w : 100. Der Prozentwert P_w ist der Teil in der gleichen Einheit wie G_w.', RB('20'), { formel: 'P_w = G_w : 100 % · P_s', bild: 'ag-balken' }),
  w('vermehrt', 'merksatz', 'Zunahme und Abnahme', 'Nach +42 % ist der neue Wert 142 % des alten. Den alten Wert bekommst du mit neuer Wert : 142 % · 100 %, nicht mit −42 %. Zuerst +20 %, dann −20 % gibt nicht den alten Wert: 1,2 · 0,8 = 0,96.', RB('20')),
  w('legierung', 'merksatz', 'Prozente im Kurznamen', 'Die Zahl steht hinter dem Element, zu dem sie gehört. L-Sn63Pb37: 63 % Zinn, 37 % Blei. CuZn37: 37 % Zink, Rest (63 %) Kupfer.', RB('20')),
  w('zeit', 'formel', 'Zeit umrechnen', '1 h = 60 min, 1 min = 60 s, 1 d = 24 h. Dezimal → h min s: Rest nach dem Komma mal 60 (gibt min), den neuen Rest nochmals mal 60 (gibt s). Beispiel QN: 25,44 h = 25 h 26 min 24 s.', `${RB('21')}, ${QN}`, { formel: 't = h + min : 60 + s : 3600', bild: 'ag-lupe' }),
  w('zeit-qn', 'lehrer', 'Rückwärts wie an der QN', 'h min s in dezimale Stunden: von hinten rechnen. 52 s : 60 = 0,867 min, also 17,867 min. 17,867 min : 60 = 0,2978 h. Ergibt 32,2978 h.', QN),
  w('borgen', 'merksatz', 'Uhrzeit rechnen mit Borgen', 'Getrennt nach s, min und h rechnen, von hinten. Reichen die Sekunden nicht, borgst du 1 min = 60 s. Reichen die Minuten nicht, borgst du 1 h = 60 min. Beispiel QN: 12 h 8 min 5 s − 3 h 12 min 45 s = 8 h 55 min 20 s.', QN, { bild: 'ag-zeitstrahl' }),
  w('winkel', 'formel', 'Grad, Minuten, Sekunden', '1° = 60′ = 3600″. Gleich wie bei der Zeit. Taschenrechner: Taste ° ′ ″ zum Eingeben, SHIFT ° ′ ″ zum Umwandeln. Beispiel: 15,71° = 15° 42′ 36″.', RB('22'), { formel: 'α = ° + ′ : 60 + ″ : 3600' }),
  w('winkelarten', 'begriff', 'Winkelarten', 'Nebenwinkel ergeben zusammen 180°. Scheitelwinkel liegen sich am selben Schnittpunkt gegenüber und sind gleich gross. Stufenwinkel liegen an Parallelen an der gleichen Stelle und sind gleich gross. Im Dreieck ergeben alle Winkel 180°.', RB('22'), { bild: 'ag-parallelen' }),
  w('vieleck', 'formel', 'Regelmässiges Vieleck', 'Mittelpunktswinkel α = 360° : n, Eckenwinkel β = 180° − α. Beim Lochkreis mit n Bohrungen ist α der Winkel zwischen zwei Nachbarn.', RB('23'), { formel: 'α = 360° : n · β = 180° − α', bild: 'ag-vieleck' }),
  w('meissel', 'formel', 'Winkel am Drehmeissel', 'Freiwinkel α (zwischen Werkstück und Freifläche), Keilwinkel β, Spanwinkel γ (zur Senkrechten). Zusammen 90°. Weiche Werkstoffe: grosser Spanwinkel, harte Werkstoffe: grosser Keilwinkel.', RB('23'), { formel: 'α + β + γ = 90°', bild: 'ag-meissel' }),
  w('koord', 'merksatz', 'Koordinaten aus der Bemassung', 'Nullpunkt links unten. Für jeden Punkt die Masse vom Nullpunkt aus aneinanderreihen. Masse nach links oder unten abziehen. Schreibweise P(x|y). Lösungsweg als Tabelle wie an der QN.', QN, { bild: 'ag-werkstueck' }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'ag-kurven': () => B.zweiKurven(),
  'ag-balken': () => B.prozentBalken({ oben: 'G_w = 500 CHF = 100 %', teile: [{ v: 40, t: 'P_w = 200 CHF', p: '40 %' }, { v: 60, t: 'Rest 300 CHF', p: '60 %' }] }),
  'ag-lupe': () => B.lupe({ art: 'zeit', f1: 26.4, l0: '25,44 h = 25 h + 0,44 h', l1: '0,44 h = 26,4 min', l2: '0,4 min = 24 s' }),
  'ag-zeitstrahl': () => B.zeitstrahl({ teile: [{ d: 11565, art: 'fahrt', t: 'Fahrzeit 3 h 12 min 45 s' }], links: '*Abfahrt 8:55:20', rechts: 'Ankunft 12:08:05' }),
  'ag-parallelen': () => B.parallelen({ w: 50, t: { α: 'α', β: 'β', γ: 'γ', ε: 'ε' } }),
  'ag-vieleck': () => B.vieleck({ n: 6, art: 'vieleck', la: 'α = 60°', lb: 'β = 120°' }),
  'ag-meissel': () => B.meissel({ a: 8, b: 67, g: 15, la: 'α', lb: 'β', lg: 'γ' }),
  'ag-werkstueck': () => B.werkstueck({ a: 45, R: 16, c: 12, dx: 12, dy: 18, l: 33 }, { masse: { a: '45', R: 'R16', c: '12', dy: '18', dx: '12', l: '33' } }),
};
