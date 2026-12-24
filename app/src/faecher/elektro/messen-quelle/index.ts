// Kapitel «Brücke, Messen, Spannungsquelle» nach Fachkunde Elektrotechnik S. 54–59 und S. 61.
// Bilder für das Nachschlagen (elektro/wissen.ts) stehen hier in BILDER.
import type { Kapitel } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { schaltung as masche } from '../masche/bilder';
import { knoten } from '../parallelschaltung/bilder';
import { bezug } from '../parallelschaltung/bilder-abe';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_MESSBEREICH } from './messbereich';
import { AUFGABEN_AP, AUFGABEN_AP_MESSEN } from './arbeitsbuch';
import { AUFGABEN_LEHRGANG } from './lehrgang';
import { begrenzung } from './lehrgang-bilder';
import { ABWECHSLUNG } from './abwechslung';
import { bruecke, ersatzquelle, kennlinie, messen, zelle } from './bilder';

export const BILDER: Record<string, () => SVGSVGElement> = {
  'wsq-bruecke': () => bruecke(),
  'wsq-bruecke-null': () => bruecke({ r: ['20 Ω', '40 Ω', '25 Ω', '50 Ω'], uab: 'U_AB = 0 V', teil: false }),
  'wsq-bruecke-ntc': () => bruecke({ r: ['1 kΩ', '1 kΩ', '1,2 kΩ', undefined], U: '10 V', ntc: true }),
  'wsq-spannungsfehler': () => messen('spannung'),
  'wsq-stromfehler': () => messen('strom'),
  'wsq-quelle': () => ersatzquelle(),
  'wsq-kennlinie': () => kennlinie({ punkte: [{ t: 0.4, u: 'U', i: 'I', n: 'A' }], last: true }),
  'wsq-zelle': () => zelle(),
  'wsq-knoten': () => knoten([{ name: 'I1', rein: true }, { name: 'I3', rein: false }, { name: 'I4', rein: false }, { name: 'I5', rein: false }, { name: 'I2', rein: true }]),
  'wsq-bezug': () => bezug(true),
  'wsq-masche': () => masche({ u01: 'U01', u02: 'U02', gleich: true, r1: '', r2: '', r3: '', strom: 'I' }),
};

export const messenQuelle: Kapitel = {
  id: 'messenquelle',
  title: 'Brücke, Messen, Spannungsquelle',
  kurz: 'Brückenschaltung, Widerstand messen mit Strom und Spannung, Messbereich erweitern (Vorwiderstand, Shunt), Innenwiderstand der Quelle',
  formeln: [
    { name: 'Abgeglichene Brücke', f: eq('R_1 : R_2 = R_3 : R_4') + ' · ' + eq(`${l('U_AB')} = 0 V`), g: 'R_1 über R_2 links, R_3 über R_4 rechts' },
    { name: 'Messbrücke', f: eq('R_x = R_3 · R_2 : R_1'), g: 'R_3 verstellen, bis U_AB = 0 V. Hängt nicht von U ab' },
    { name: 'Brückenspannung', f: eq(`${l('U_AB')} = ${l('U_2')} − ${l('U_4')}`), g: 'U_2 = U · R_2 : (R_1 + R_2), U_4 = U · R_4 : (R_3 + R_4)' },
    { name: 'Spannungsfehlerschaltung', f: eq(`R = ${l('U')} : ${m('I')} − R_iA`), g: 'stromrichtig, gut für grosse Widerstände. R_iA = Innenwiderstand des Strommessers' },
    { name: 'Stromfehlerschaltung', f: eq(`R = ${l('U')} : (${m('I')} − ${f('I_iV')})`) + ' · ' + eq(`${f('I_iV')} = ${l('U')} : R_iV`), g: 'spannungsrichtig, gut für kleine Widerstände. R_iV = Innenwiderstand des Spannungsmessers' },
    { name: 'Vorwiderstand (Spannungsmesser)', f: eq('R_V = (U − U_m) : I_m') + ' · ' + eq('I_m = U_m : R_m'), g: 'R_V in Reihe zum Messwerk (Fachkunde Elektrotechnik S. 48). R_m, U_m, I_m = Messwerk bei Vollausschlag' },
    { name: 'Nebenwiderstand (Shunt)', f: eq('R_p = U_m : (I − I_m)') + ' · ' + eq('U_m = I_m · R_m'), g: 'R_p parallel zum Messwerk. Er führt den Strom über I_m vorbei' },
    { name: 'Skalenkonstante', f: eq('c = M_E : S_E') + ' · ' + eq('M_g = c · a'), g: 'M_E = eingestellter Messbereich, S_E = Skalen-Endwert, a = Anzeige (Mehrbereichs-Messgerät)' },
    { name: 'Klasse (Zeigergerät)', f: eq('G = Klasse : 100 · M_E') + ' · ' + eq('Abweichung = G : Messwert · 100 %'), g: 'G = Fehlergrenze, auf der ganzen Skala gleich gross. Darum den Bereich so wählen, dass der Zeiger weit ausschlägt' },
    { name: 'Klemmenspannung', f: eq(`${l('U')} = ${l('U_0')} − ${m('I')} · R_i`), g: 'U_0 = Quellenspannung (Leerlaufspannung)' },
    { name: 'Innenwiderstand', f: eq('R_i = (U_1 − U_2) : (I_2 − I_1)') + ' · ' + eq('I_K = U_0 : R_i'), g: 'zwei Messungen mit verschiedener Last. I_K = Kurzschlussstrom' },
    { name: 'Leistungsanpassung', f: eq('R_L = R_i') + ' · ' + eq('P_max = U_0² : (4 · R_i)'), g: 'Klemmenspannung = U_0 : 2, Wirkungsgrad 50 %' },
    { name: 'Solarmodul', f: eq('P_MPP = U_MPP · I_MPP') + ' · ' + eq('η = P_MPP : (S · A)'), g: 'MPP = Punkt mit der grössten Leistung. S = Bestrahlungsstärke in W/m², A = wirksame Fläche in m²' },
    { name: 'Galvanisches Element', f: eq(`${l('U_0')} = φ_edel − φ_unedel`), g: 'φ = Potenzial gegen Wasserstoff in V. Zellen in Reihe: Spannungen addieren' },
  ],
  karten: [
    { id: 'bruecke', title: 'Brückenschaltung', ziel: 'Du erkennst eine abgeglichene Brücke, rechnest den vierten Widerstand und die Brückenspannung.' },
    { id: 'messen', title: 'Widerstand messen', ziel: 'Du unterscheidest Spannungsfehler- und Stromfehlerschaltung und korrigierst den Messwert.' },
    { id: 'messbereich', title: 'Messbereich erweitern', ziel: 'Du rechnest Vorwiderstand und Shunt, liest ein Mehrbereichs-Messgerät ab und erklärst, warum ein Spannungsmesser einen grossen und ein Strommesser einen kleinen Innenwiderstand braucht.', hilfreich: ['messen'] },
    { id: 'quelle', title: 'Spannungsquelle mit Innenwiderstand', ziel: 'Du rechnest Klemmenspannung, Innenwiderstand und Kurzschlussstrom, liest Kennlinien (auch vom Solarmodul) und kennst die drei Anpassungen.' },
    { id: 'galvanisch', title: 'Galvanische Elemente', ziel: 'Du findest den Pluspol einer Zelle, rechnest ihre Spannung und schaltest Zellen in Reihe.' },
  ],
  erkl: {
    lesen: ['Blaue Pfeile: Spannungen, immer von plus nach minus.', 'Magenta und grüne Pfeile: Ströme.', 'Kreis mit V: Spannungsmesser. Kreis mit A: Strommesser. Kästchen: Widerstand.'],
    alltag: 'Eine Brücke ist wie eine Balkenwaage: Sie zeigt null, wenn beide Seiten im gleichen Verhältnis stehen.',
    falle: 'Den Innenwiderstand vergessen. Messgeräte und Quellen sind nie ideal.',
    test: 'Abgeglichen: R_1 : R_2 = R_3 : R_4. Quelle unter Last: U = U_0 − I · R_i.',
  },
  begriffe: [
    { wort: 'Brückenschaltung', erkl: 'Zwei Spannungsteiler parallel an derselben Spannung. Zwischen den Mittelpunkten A und B misst man die Brückenspannung.', frage: 'Wie heisst die Schaltung aus zwei parallelen Spannungsteilern mit einem Messgerät dazwischen?', bild: () => bruecke() },
    { wort: 'Abgeglichene Brücke', erkl: 'Beide Seiten teilen die Spannung im gleichen Verhältnis. Zwischen A und B liegen 0 V.', frage: 'Wie nennt man eine Brücke, deren Spannungsmesser null zeigt?', merk: 'R_1 : R_2 = R_3 : R_4' },
    { wort: 'Spannungsfehlerschaltung', erkl: 'Der Spannungsmesser liegt vor dem Strommesser. Er misst den Spannungsfall am Strommesser mit, der Strom stimmt.', frage: 'Welche Messschaltung misst den Strom richtig, die Spannung aber etwas zu gross?', merk: 'Gut für grosse Widerstände.', bild: () => messen('spannung') },
    { wort: 'Stromfehlerschaltung', erkl: 'Der Spannungsmesser liegt direkt am Widerstand. Der Strommesser misst den Strom durch den Spannungsmesser mit.', frage: 'Welche Messschaltung misst die Spannung richtig, den Strom aber etwas zu gross?', merk: 'Gut für kleine Widerstände.', bild: () => messen('strom') },
    { wort: 'Innenwiderstand R_i', erkl: 'Widerstand in der Quelle selbst. An ihm geht unter Last Spannung verloren.', frage: 'Warum sinkt die Spannung einer Batterie, sobald Strom fliesst? Welche Grösse ist schuld?', bsp: 'Licht wird beim Anlassen des Autos dunkler.', bild: () => ersatzquelle() },
    { wort: 'Klemmenspannung U', erkl: 'Spannung, die man an den Anschlüssen der Quelle misst. Unter Last ist sie kleiner als die Quellenspannung U_0.', frage: 'Wie heisst die Spannung an den Anschlüssen einer belasteten Quelle?', merk: 'U = U_0 − I · R_i' },
    { wort: 'Strombegrenzung', erkl: 'Einstellung am Netzgerät: Der Strom steigt nie über diesen Wert. Verlangt die Last mehr, sinkt die Spannung.', frage: 'Welche Einstellung am Netzgerät schützt deine Schaltung bei einem Kurzschluss?', merk: 'In der Begrenzung gilt U = I_max · R.', bild: () => begrenzung(12, 0.5) },
  ],
  aufgaben: [...AUFGABEN, ...AUFGABEN_MESSBEREICH, ...AUFGABEN_AP_MESSEN, ...AUFGABEN_AP, ...ABWECHSLUNG, ...AUFGABEN_LEHRGANG],
};
