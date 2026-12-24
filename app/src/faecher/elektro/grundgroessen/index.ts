import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, l, m } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_LEITUNG } from './leitung';
import { AUFGABEN_ABWECHSLUNG } from './abwechslung';
import { ABWECHSLUNG2 } from './abwechslung2';

export const grundgroessen: Kapitel = {
  id: 'grundgroessen',
  title: 'Grundgrössen: Strom, Stromdichte, Widerstand',
  kurz: 'Stromkreis, Messgeräte, Stromstärke, Ladung, AC/DC, Stromdichte, Ohmsches Gesetz, R = ρ · l : A, Leitwert, Temperatur, Farbcode',
  formeln: [
    { name: 'Einheiten Strom', f: eq('1 A = 1000 mA · 1 mA = 1000 µA'), g: 'Grössere Einheit: kleinere Zahl' },
    { name: 'Ladung', f: eq('Q = ' + m('I') + ' · ' + l('t')), g: 'Q in Ah oder As (= C). 1 Ah = 3600 As' },
    { name: 'Ohmsches Gesetz', f: eq(m('I') + ' = ' + l('U') + ' : R'), g: 'U in V, R in Ω, I in A. Umgestellt: U = R · I und R = U : I' },
    { name: 'Kreisfläche', f: eq('A = π · ' + l('d') + '² : 4'), g: 'Querschnitt in mm²' },
    { name: 'Stromdichte', f: eq('J = ' + m('I') + ' : A'), g: 'J in A/mm². Grosse Stromdichte: Leiter wird warm' },
    { name: 'Leiterwiderstand', f: eq('R = ρ · ' + l('l') + ' : A'), g: 'ρ in Ω · mm²/m, l in m, A in mm². Kupfer ρ = 0,0179 (Tabellenbuch, Stoffwerte; Fachkunde) oder 0,0178 (Rechenbuch). Gerechnet wird mit dem TB-Wert' },
    { name: 'Elektrische Leitfähigkeit', f: eq('γ = 1 : ρ') + ' · ' + eq('R = ' + l('l') + ' : (γ · A)'), g: 'γ in m/(Ω · mm²). Kehrwert des spezifischen Widerstands ρ' },
    { name: 'Spannungsabfall in Leitern', f: eq('U_a = 2 · ' + m('I') + ' · R_Ltg') + ' · ' + eq('U_v = ' + l('U') + ' − U_a'), g: 'R_Ltg = Widerstand eines Leiters (Hin- oder Rückleitung), U_v = Spannung am Verbraucher' },
    { name: 'Mindestquerschnitt', f: eq('A = 2 · ' + l('l') + ' · ρ · ' + m('I') + ' : U_a'), g: 'aus U_a = 2 · I · R_Ltg und R_Ltg = ρ · l : A. Dann auf den nächsten Normquerschnitt aufrunden: 1,5 – 2,5 – 4 – 6 – 10 – 16 mm² (Tabellenbuch, Leitungsquerschnitte)' },
    { name: 'Widerstand und Temperatur', f: eq('ΔR = α · R_20 · Δt') + ' · ' + eq('R_t = R_20 · (1 + α · Δt)'), g: 'α = Temperaturkoeffizient in 1/K (Kupfer 0,0039), Δt = Temperatur minus 20 °C, in K. Die Fachkunde schreibt ϑ statt t: ΔR = R_20 · α · Δϑ, R_ϑ = R_20 + ΔR' },
    { name: 'Messgeräte', f: 'Strommesser in Reihe · Spannungsmesser parallel', g: 'zum Verbraucher (Spannungsmesser auch parallel zur Quelle)' },
    { name: 'Leitwert', f: eq('G = 1 : R'), g: 'G in Siemens (S). 1 S = 1000 mS' },
    { name: 'Farbcode', f: eq('R = (Ziffer 1, Ziffer 2) · Multiplikator ± Toleranz'), g: 'Gold ± 5 %, Silber ± 10 %' },
  ],
  karten: [
    { id: 'strom', title: 'Stromstärke, Ladung, Stromrichtung', ziel: 'Du rechnest mA, A und µA um, rechnest mit Q = I · t und kennst Stromrichtung, Stromwirkungen und AC/DC.' },
    { id: 'ohm', title: 'Ohmsches Gesetz', ziel: 'Du rechnest I = U : R vorwärts und rückwärts und liest R aus einem Schaubild.', hilfreich: ['strom'] },
    { id: 'dichte', title: 'Stromdichte', ziel: 'Du rechnest J = I : A und bestimmst aus J den nötigen Drahtdurchmesser.', hilfreich: ['strom'] },
    { id: 'widerstand', title: 'Leiterwiderstand und Leitwert', ziel: 'Du rechnest R = ρ · l : A vorwärts und rückwärts, die Leitfähigkeit γ, den Leitwert G = 1 : R und den Spannungsabfall im Kabel.', hilfreich: ['dichte'] },
    { id: 'leitung', title: 'Leitung bemessen', ziel: 'Du rechnest aus dem erlaubten Spannungsabfall den Mindestquerschnitt, holst ρ aus dem Tabellenbuch, wählst den Normquerschnitt und rechnest umgekehrt die grösste Leitungslänge.', hilfreich: ['widerstand'] },
    { id: 'temp', title: 'Widerstand und Temperatur', ziel: 'Du rechnest ΔR und R_t, findest die Temperatur aus dem Widerstand und kennst Kaltleiter und Heissleiter.', hilfreich: ['widerstand'] },
    { id: 'farbcode', title: 'Farbcode', ziel: 'Du liest Widerstände mit 4 Ringen ab, bestimmst Toleranz und Kleinstwert und findest die Farben zu einem Wert.' },
  ],
  erkl: ERKL['grundgroessen'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_LEITUNG, ...AUFGABEN_ABWECHSLUNG, ...ABWECHSLUNG2],
};
