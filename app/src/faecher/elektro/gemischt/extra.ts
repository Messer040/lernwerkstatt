// Formeln ohne Zahlen, «Nachschlagen» (ergänzt elektro/wissen.ts, dort Vorgehen und Spannungsteiler; Bilder gm-schritte, gm-teiler), Bild-Erklärung und Karteikarten zum Kapitel «Gemischte Schaltungen».
// Quellen: Rechenbuch Metall S. 139–142 und 268, Tabellenbuch Metall S. 54, Fachkunde Metall S. 498–499,
// Fachkunde Elektrotechnik S. 52–53. Eigene Worte.
import type { Begriff, ErklTexte, Wissen } from '../../../core/types';
import { schaltung } from './bilder';
import { P, R, S, vereinfache } from './netz';

export const FORMELN: Record<string, string[]> = {
  gm2: ['R_34 = R_3 + R_4', 'R_234 = R_2 · R_34 : (R_2 + R_34)', 'R = R_1 + R_234', 'G = 1 : R'],
  gm3: ['R_12 = R_1 · R_2 : (R_1 + R_2)', 'R_123 = R_3 + R_12', 'R = R_123 · R_4 : (R_123 + R_4)'],
  gm4: ['R_34 = R_3 + R_4', 'R_4 = R_34 − R_3', 'R_234 = R_2 · R_34 : (R_2 + R_34)'],
  gm5: ['R_ges = U : I', 'R_ges = 5/8 · R', 'I_1 = U : R_1234', 'U_1 = I_1 · R_1', 'U_4 = I_1 · R_234'],
  gm6: ['R_Reihe = 2 · R', 'R_parallel = R : 2'],
  gm7: ['R = R_1 + R_2 · R_34 : (R_2 + R_34)'],
  gm8: ['R_2x = R − R_1', 'R_x = R_2 · R_2x : (R_2 − R_2x)'],
  gm9: ['R = R_1 + R_234', 'I = U : R', 'U_1 = I · R_1', 'U_2 = U − U_1', 'U_3 = U_2 · R_3 : R_34', 'I_2 = U_2 : R_2'],
  gm10: ['I_4 = U : R_4', 'I_3 = U : (R_3 + R_12)', 'U_12 = I_3 · R_12', 'I_1 = U_12 : R_1'],
  gm11: ['U_1 = I · R_1', 'U_2 = U − U_1', 'I_3 = I − U_2 : R_2', 'R_3 = U_2 : I_3'],
  gm13: ['R_ab = R_a · R_b : (R_a + R_b)', 'I = U : (2 · R_Ltg + R_ab)', 'U_a = 2 · I · R_Ltg', 'U_v = U − U_a'],
  gm16: ['I = U : (R_offen + R_4)'],
  gm17: ['U_20 = U · R_2 : (R_1 + R_2)', 'R_2L = R_2 · R_L : (R_2 + R_L)', 'U_2 = U · R_2L : (R_1 + R_2L)', 'I = U : (R_1 + R_2L)'],
  gm18: ['I = U : (R_1 + R_23)', 'I = U : R_1'],
  gm19: ['U_20 = U · R_2 : (R_1 + R_2)', 'R_2L = R_2 · R_L : (R_2 + R_L)', 'U_2 = U · R_2L : (R_1 + R_2L)'],
  gm20: ['U_2 = U · R_2L : (R_1 + R_2L)', 'I_q = U_2 : R_2', 'I_L = U_2 : R_L', 'q = I_q : I_L = R_L : R_2'],
  gm21: ['R_2 = R_L : q', 'I = I_q + I_L', 'R_1 = (U − U_2) : I'],
  gm22: ['R_2L = R_2 · R_L : (R_2 + R_L)', 'U_2 = U · R_2L : (R_1 + R_2L)'],
  gm23: ['I = (U − U_2) : R_1', 'I_q = U_2 : R_2', 'I_L = I − I_q', 'R_L = U_2 : I_L'],
  gm24: ['R_Reihe = R_1 + R_2', 'R_parallel = R_1 · R_2 : (R_1 + R_2)', 'I = U : R'],
  gm25: ['R = R_1 + R_2 · R_3 : (R_2 + R_3)', 'I = U : R', 'U_1 = I · R_1', 'U_2 = U − U_1', 'I_3 = U_2 : R_3'],
  gm26: ['R = R_12 + R_34', 'U_12 = I · R_12', 'I_3 = (U − U_12) : R_3'],
  gm27: ['U_2 = U · R_2 : (R_1 + R_2)'],
  gm28: ['R = R_1 + R_2 · R_3 : (R_2 + R_3)'],
};

const w = (id: string, buch: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `gm-${id}`, thema: 'Gemischte Schaltungen und Spannungsteiler', art, titel, text, kapitel: 'gemischt', quelle: `${buch}, 11.12.2026`, datum: '2026-12-11', ...o,
});
const RB = 'Rechenbuch Metall S. ';

// Buchbeispiel Fachkunde Elektrotechnik S. 52: 100/220/47/560 Ω, erster Schritt hervorgehoben
const buchB = () => P(S(R('R_3', 47), P(R('R_1', 100), R('R_2', 220))), R('R_4', 560));
const schritteBild = () => schaltung(vereinfache(buchB())[0].vorher);
const teilerBild = () => schaltung(S(R('R_1', 82), { ...P(R('R_2', 220, { i: 'I_q' }), R('R_L', 220, { i: 'I_L' })), u: 'U_2' }), { U: 'U = 40 V', I: 'I = I_q + I_L' });
const schalterBild = () => schaltung(S(R('R_1', 100), R('R_2', 100, { sch: 'S_1 zu', schZu: true }), R('R_3', 100)), { U: 'U', I: 'I' });

export const WISSEN: Wissen[] = [
  w('rueckwaerts', RB + '141', 'merksatz', 'Ströme und Spannungen: rückwärts aufklappen',
    'Zuerst R und I = U : R. Dann rückwärts: Durch Widerstände in der Zuleitung fliesst der ganze Strom (U_1 = I · R_1). Der Rest der Spannung liegt an der Parallelgruppe. Dort gilt in jedem Zweig dieselbe Spannung, die Ströme addieren sich (Knotenregel).',
    { formel: 'U_2 = U − U_1, I_2 = U_2 : R_2, I = I_2 + I_34' }),
  w('schalter', RB + '142, Buch 3.7.1 Nr. 11', 'bild', 'Schalter und Brücken',
    'Ein geschlossener Schalter oder eine Drahtbrücke hat fast 0 Ω. Liegt er parallel zu einem Widerstand, ist dieser kurzgeschlossen und fällt weg. Ein offener Schalter oder ein durchgebrannter Widerstand ist ein Unterbruch: Der Zweig fällt weg.',
    { bild: 'gm-schalter' }),
  w('leitung', 'Tabellenbuch Metall S. 54', 'formel', 'Lange Zuleitung',
    'Hin- und Rückleitung liegen in Reihe zum Verbraucher. Der Strom fliesst durch beide. Darum geht in der Leitung Spannung verloren, und am Verbraucher kommt weniger an.',
    { formel: 'U_a = 2 · I · R_Ltg, U_v = U − U_a' }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'gm-schritte': schritteBild,
  'gm-teiler': teilerBild,
  'gm-schalter': schalterBild,
};

export const ERKLAERUNG: ErklTexte = {
  lesen: ['Rechteck: Widerstand. Kreis mit Kreuz: Lampe. Kreis mit A: Strommesser. G: Quelle.', 'Blau: Spannung. Grün: Strom. Violett: Ersatzwiderstand und die Gruppe, die als Nächstes zusammengefasst wird.', 'Schwarzer Punkt: Knoten. Dort teilt sich der Strom.'],
  alltag: 'Wie ein Strassennetz: Auf der Hauptstrasse (in Reihe) fahren alle Autos. An einer Verzweigung teilen sie sich auf und treffen sich später wieder. Die breitere Strasse (kleinerer Widerstand) nimmt mehr Autos.',
  falle: 'Zwei Widerstände, die nebeneinander gezeichnet sind, sind nicht automatisch parallel. Parallel heisst: beide Enden an denselben zwei Knoten.',
  test: 'Immer zuerst die Schaltung Schritt für Schritt vereinfachen und jeden Ersatzwiderstand neu zeichnen. Dann I = U : R und rückwärts aufklappen.',
};

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE: Begriff[] = [
  q('Wie heisst eine Schaltung aus Reihen- und Parallelschaltungen zusammen, mit mindestens drei Bauteilen?', 'Gruppenschaltung', 'Anderer Name für gemischte Schaltung (Fachkunde Elektrotechnik).', { merk: 'Mehrere gemischte Schaltungen zusammen nennt man Netzwerk.', bild: schritteBild }),
  q('Wie heisst der eine Widerstand, der bei gleicher Spannung den gleichen Strom aufnimmt wie eine ganze Schaltung?', 'Ersatzwiderstand', 'Auch Gesamtwiderstand R. Man findet ihn, indem man Teilschaltungen Schritt für Schritt zusammenfasst.', { falle: 'Den Ersatz einer Parallelgruppe mit Produkt durch Summe rechnen, nicht addieren.' }),
  q('Wie nennt man mehrere miteinander verknüpfte gemischte Schaltungen?', 'Netzwerk', 'Viele Reihen und Parallelgruppen ineinander. Gerechnet wird gleich: von innen nach aussen.'),
  q('Wie heisst der Strom, der beim belasteten Spannungsteiler durch R_2 fliesst?', 'Querstrom I_q', 'Durch R_1 fliessen Querstrom und Laststrom zusammen: I = I_q + I_L.', { bild: teilerBild }),
  q('Wie heisst das Verhältnis aus Querstrom und Laststrom beim Spannungsteiler?', 'Querstromverhältnis q', 'q = I_q : I_L = R_L : R_2. Üblich sind Werte von 2 bis 10.', { merk: 'Grosses q: stabile Ausgangsspannung, aber mehr Verlust.' }),
  q('Wie heisst die Ausgangsspannung eines Spannungsteilers ohne angeschlossenen Verbraucher?', 'Leerlaufspannung U_20', 'U_20 = U · R_2 : (R_1 + R_2). Mit Last wird sie kleiner (U_2).'),
  q('Was macht ein geschlossener Schalter, der parallel zu einem Widerstand liegt?', 'Überbrücken', 'Der Widerstand ist kurzgeschlossen und zählt nicht mehr. Der Gesamtwiderstand sinkt, der Strom steigt.', { bild: schalterBild }),
];
