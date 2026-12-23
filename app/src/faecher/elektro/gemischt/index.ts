// Kapitel «Gemischte Schaltungen» (Buchpaket P26, 11.12.2026): Rechenbuch Metall S. 139–142 und 268,
// Tabellenbuch Metall S. 54, Fachkunde Metall S. 498–499, Fachkunde Elektrotechnik S. 52–53.
import type { Kapitel } from '../../../core/types';
import { eq, l as sp, m as st, r as ev } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_OHNE_BILD } from './ohne-bild';
import { AUFGABEN_ABWECHSLUNG } from './abwechslung';
import { AUFGABEN_LEHRGANG } from './lehrgang';
import { ABWECHSLUNG2 } from './abwechslung2';
import { KLAUSUR } from './klausur';
import { BEGRIFFE, ERKLAERUNG } from './extra';

export const gemischt: Kapitel = {
  id: 'gemischt',
  title: 'Gemischte Schaltungen',
  kurz: 'Ersatzwiderstand Schritt für Schritt, Ströme und Spannungen pro Zweig, Schalter, belasteter Spannungsteiler',
  formeln: [
    { name: 'Reihe', f: eq(`${ev('R')} = R_1 + R_2 + …`) + ' · ' + eq(`${st('I')} = ${st('I_1')} = ${st('I_2')}`) + ' · ' + eq(`${sp('U')} = ${sp('U_1')} + ${sp('U_2')}`), g: 'kein Knoten dazwischen: derselbe Strom' },
    { name: 'Parallel', f: eq(`${ev('R')} = R_1 · R_2 : (R_1 + R_2)`) + ' · ' + eq(`${sp('U')} = ${sp('U_1')} = ${sp('U_2')}`) + ' · ' + eq(`${st('I')} = ${st('I_1')} + ${st('I_2')}`), g: 'beide Enden an denselben zwei Knoten. R ist kleiner als der kleinste Zweig' },
    { name: 'Vorgehen', f: eq(`R_34 = R_3 + R_4 → ${ev('R_234')} = R_2 · R_34 : (R_2 + R_34) → ${ev('R')} = R_1 + R_234`), g: 'von innen nach aussen, jeden Schritt neu zeichnen (Beispiel Rechenbuch S. 141)' },
    { name: 'Rückwärts', f: eq(`${st('I')} = ${sp('U')} : R`) + ' · ' + eq(`${sp('U_1')} = ${st('I')} · R_1`) + ' · ' + eq(`${sp('U_2')} = ${sp('U')} − ${sp('U_1')}`) + ' · ' + eq(`${st('I_2')} = ${sp('U_2')} : R_2`), g: 'Gesamtstrom, dann Zuleitung, dann Parallelgruppe' },
    { name: 'Leitwert', f: eq(`G = 1 : ${ev('R')}`), g: 'G in S (Siemens), R in Ω' },
    { name: 'Schalter', f: 'zu = 0 Ω (überbrückt) · offen = Unterbruch', g: 'geschlossener Schalter parallel zu R: R fällt weg' },
    { name: 'Belasteter Teiler', f: eq(`${ev('R_2L')} = R_2 · R_L : (R_2 + R_L)`) + ' · ' + eq(`${sp('U_2')} = ${sp('U')} · R_2L : (R_1 + R_2L)`), g: 'ohne Last: U_20 = U · R_2 : (R_1 + R_2) (Leerlauf)' },
    { name: 'Querstromverhältnis', f: eq(`q = ${st('I_q')} : ${st('I_L')} = R_L : R_2`) + ' · ' + eq(`${st('I')} = ${st('I_q')} + ${st('I_L')}`), g: 'q von 2 bis 10. Grösser = stabiler, aber mehr Verlust' },
    { name: 'Zuleitung', f: eq(`${sp('U_a')} = 2 · ${st('I')} · R_Ltg`) + ' · ' + eq(`${sp('U_v')} = ${sp('U')} − ${sp('U_a')}`), g: 'Tabellenbuch S. 54: Hin- und Rückleitung' },
  ],
  karten: [
    { id: 'ersatz', title: 'Ersatzwiderstand Schritt für Schritt', ziel: 'Du erkennst Reihen und Parallelgruppen in einer Schaltung und fasst sie von innen nach aussen zum Ersatzwiderstand zusammen.' },
    { id: 'zweig', title: 'Ströme und Spannungen pro Zweig', ziel: 'Du rechnest Gesamtstrom, Teilspannungen und Teilströme, auch rückwärts aus einer Messung.', hilfreich: ['ersatz'] },
    { id: 'schalter', title: 'Messschaltung mit Schaltern', ziel: 'Du sagst und rechnest, was passiert, wenn ein Schalter einen Widerstand überbrückt oder ein Zweig unterbrochen wird.', hilfreich: ['ersatz'] },
    { id: 'teiler', title: 'Belasteter Spannungsteiler', ziel: 'Du rechnest den Spannungsteiler mit Last als gemischte Schaltung, mit Querstrom und Querstromverhältnis.', hilfreich: ['zweig'] },
    { id: 'pruefung', title: 'Prüfungsaufgaben (QN-Stil)', ziel: 'Du löst gemischte Schaltungen wie an der Prüfung: geg., ges., Formel, Einsetzen mit Einheiten, Resultat.', hilfreich: ['ersatz', 'zweig'] },
    { id: 'klausur', title: 'Probetest Gemischte Schaltungen (30 P)', ziel: 'Du löst einen Test im Stil der Arbeitsblätter: Aufbau erkennen, Eigenschaften, Ersatzwiderstand, Ströme und Spannungen, Messwerte und Vorwiderstand. Die Punkte stehen im Titel.', hilfreich: ['ersatz', 'zweig', 'schalter'] },
  ],
  erkl: ERKLAERUNG,
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN, ...AUFGABEN_OHNE_BILD, ...AUFGABEN_ABWECHSLUNG, ...ABWECHSLUNG2, ...AUFGABEN_LEHRGANG, ...KLAUSUR],
};
