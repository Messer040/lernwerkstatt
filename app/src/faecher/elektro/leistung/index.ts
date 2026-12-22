// Kapitel «Elektrische Leistung und Arbeit» nach Tabellenbuch Metall S. 54–56, Rechenbuch Metall S. 143–151, 293–295 und Fachkunde Metall S. 500–501.
import type { Kapitel } from '../../../core/types';
import { eq, l as sp, m as st, v as le } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_HERLEITEN } from './herleiten';
import { AUFGABEN_AP } from './arbeitsbuch';
import { ABWECHSLUNG } from './abwechslung';
import { BEGRIFFE, ERKLAERUNG } from './extra';

export const elektroLeistung: Kapitel = {
  id: 'eleistung',
  title: 'Elektrische Leistung und Arbeit',
  kurz: 'P = U · I, Arbeit in kW·h, Stromkosten, Wechsel- und Drehstrom, Motor und Wirkungsgrad, Transformator',
  formeln: [
    { name: 'Leistung bei Gleich- oder Wechselstrom', f: eq(`${le('P')} = ${sp('U')} · ${st('I')}`), g: 'P in W, U in V, I in A. Gleichstrom: immer. Wechselstrom: nur bei ohmscher Belastung (Wärmegeräte). 1 W = 1 V · 1 A' },
    { name: 'Leistung mit Widerstand', f: eq(`${le('P')} = ${st('I')}² · R`) + ' · ' + eq(`${le('P')} = ${sp('U')}² : R`), g: 'R in Ω. In Reihe ist I gleich, parallel ist U gleich. Herleitung: in P = U · I für I = U : R oder für U = I · R einsetzen' },
    { name: 'Leistung bei Drehstrom', f: eq(`${le('P')} = √3 · ${sp('U')} · ${st('I')}`), g: 'ohmsche Belastung. U = Leiterspannung (400 V)' },
    { name: 'Wirkleistung bei Wechselstrom', f: eq(`${le('P')} = ${sp('U')} · ${st('I')} · cos φ`), g: 'cos φ = Leistungsfaktor (Phasenverschiebung φ durch Spulen), zum Beispiel bei Motoren' },
    { name: 'Wirkleistung bei Drehstrom', f: eq(`${le('P')} = √3 · ${sp('U')} · ${st('I')} · cos φ`), g: 'Drehstrommotor am Netz 400 V. √3 = Verkettungsfaktor' },
    { name: 'Wirkungsgrad', f: eq(`η = ${le('P_2')} : ${le('P_1')}`) + ' · ' + eq(`${le('P_2')} = η · ${le('P_1')}`), g: 'P_1 zugeführt (aus dem Netz), P_2 abgegeben (an der Welle, steht auf dem Schild)' },
    { name: 'Elektrische Arbeit', f: eq(`${le('W')} = ${le('P')} · t`), g: 'W in kW·h, P in kW, t in h. 1 kW·h = 3,6 MJ = 3 600 000 W·s' },
    { name: 'Kosten', f: eq(`K = ${le('W')} · K_p`), g: 'K_p = Verbrauchspreis in Fr. pro kW·h' },
    { name: 'Verlust in der Leitung', f: eq(`${le('P_v')} = ${st('I')}² · R_L`) + ' · ' + eq(`${sp('U_a')} = ${st('I')} · R_L`) + ' · ' + eq('R_L = ρ · 2 · l : A'), g: 'R_L = Hin- und Rückleiter zusammen. Doppelte Spannung bei gleicher Leistung: halber Strom, ein Viertel des Verlusts' },
    { name: 'Ladung und Akku', f: eq(`Q = ${st('I')} · t`) + ' · ' + eq(`η = ${le('W_2')} : ${le('W_1')}`), g: 'Q = Fläche im I-t-Diagramm, 1 Ah = 3600 As. W_1 = Laden, W_2 = Entladen. Batterien parallel: Q addieren. In Reihe: U addieren' },
    { name: 'Wechselspannung', f: eq('f = 1 : T') + ' · ' + eq('ω = 2 · π · f') + ' · ' + eq(`${sp('U_max')} = √2 · ${sp('U_eff')}`), g: 'f in Hz, T in s, ω = Kreisfrequenz in 1/s. Gleich für den Strom: I_max = √2 · I_eff' },
    { name: 'Momentanwert', f: eq(`${sp('u')} = ${sp('U_max')} · sin(ω · t)`) + ' · ' + eq(`${st('i')} = ${st('I_max')} · sin(ω · t)`), g: 'Rechner auf RAD. Rückwärts: t_1 = sin⁻¹(u : U_max) : ω, zweiter Zeitpunkt t_2 = T : 2 − t_1' },
    { name: 'Transformator', f: eq(`ü = ${sp('U_1')} : ${sp('U_2')} = N_1 : N_2 = ${st('I_2')} : ${st('I_1')}`), g: 'N = Windungszahl. Seite 1 = Eingang (primär), Seite 2 = Ausgang (sekundär). Ohne Verluste' },
  ],
  karten: [
    { id: 'leist', title: 'Elektrische Leistung', ziel: 'Du rechnest P = U · I, P = I² · R und P = U² : R vorwärts und rückwärts, liest die Leistungshyperbel und rechnest mit dem Wirkungsgrad.' },
    { id: 'schalt', title: 'Leistung in Reihe und parallel', ziel: 'Du rechnest Einzel- und Gesamtleistung und erklärst, welcher Widerstand wärmer wird.', hilfreich: ['leist'] },
    { id: 'arbeit', title: 'Elektrische Arbeit und Stromkosten', ziel: 'Du rechnest W = P · t in kW·h und MJ, die Kosten K und die Laufzeit.', hilfreich: ['leist'] },
    { id: 'verlust', title: 'Verluste in der Leitung', ziel: 'Du rechnest Verlustleistung und Energieverlust einer Leitung und begründest, warum man mit hoher Spannung überträgt.', hilfreich: ['leist', 'arbeit'] },
    { id: 'akku', title: 'Akku und Ladung', ziel: 'Du liest die Ladung als Fläche im Diagramm ab, rechnest den Wirkungsgrad eines Akkus und schaltest Batterien parallel und in Reihe.', hilfreich: ['arbeit'] },
    { id: 'wechsel', title: 'Wechselspannung', ziel: 'Du rechnest T, f, ω, Effektivwert, Maximalwert und Momentanwert (auch rückwärts) und liest ein Oszillogramm.' },
    { id: 'motor', title: 'Motoren und Absicherung', ziel: 'Du liest ein Leistungsschild, rechnest mit √3, cos φ und η und wählst die passende Sicherung.', hilfreich: ['leist', 'wechsel'] },
    { id: 'trafo', title: 'Transformator', ziel: 'Du rechnest Spannungen, Windungszahlen und Ströme und erklärst, warum er Wechselspannung braucht.', hilfreich: ['wechsel'] },
  ],
  erkl: ERKLAERUNG,
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN, ...AUFGABEN_HERLEITEN, ...AUFGABEN_AP, ...ABWECHSLUNG],
};
