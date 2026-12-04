import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, l, m } from '../../../core/text';
import { AUFGABEN } from './aufgaben';

export const grundgroessen: Kapitel = {
  id: 'grundgroessen',
  title: 'Grundgrössen: Strom, Stromdichte, Widerstand',
  kurz: 'Stromstärke, Ladung, AC/DC, Stromdichte, R = ρ · l : A, Leitwert, Farbcode',
  formeln: [
    { name: 'Einheiten Strom', f: eq('1 A = 1000 mA · 1 mA = 1000 µA'), g: 'Grössere Einheit: kleinere Zahl' },
    { name: 'Ladung', f: eq('Q = ' + m('I') + ' · ' + l('t')), g: 'Q in Ah oder As (= C). 1 Ah = 3600 As' },
    { name: 'Kreisfläche', f: eq('A = π · ' + l('d') + '² : 4'), g: 'Querschnitt in mm²' },
    { name: 'Stromdichte', f: eq('J = ' + m('I') + ' : A'), g: 'J in A/mm². Grosse Stromdichte: Leiter wird warm' },
    { name: 'Leiterwiderstand', f: eq('R = ρ · ' + l('l') + ' : A'), g: 'ρ in Ω · mm²/m, l in m, A in mm². Kupfer ρ = 0,0178' },
    { name: 'Leitwert', f: eq('G = 1 : R'), g: 'G in Siemens (S). 1 S = 1000 mS' },
    { name: 'Farbcode', f: eq('R = (Ziffer 1, Ziffer 2) · Multiplikator ± Toleranz'), g: 'Gold ± 5 %, Silber ± 10 %' },
  ],
  karten: [
    { id: 'strom', title: 'Stromstärke, Ladung, Stromrichtung', ziel: 'Du rechnest mA, A und µA um, rechnest mit Q = I · t und kennst Stromrichtung, Stromwirkungen und AC/DC.' },
    { id: 'dichte', title: 'Stromdichte', ziel: 'Du rechnest J = I : A und bestimmst aus J den nötigen Drahtdurchmesser.', hilfreich: ['strom'] },
    { id: 'widerstand', title: 'Leiterwiderstand und Leitwert', ziel: 'Du rechnest R = ρ · l : A vorwärts und rückwärts, den Leitwert G = 1 : R und den Spannungsabfall im Kabel.', hilfreich: ['dichte'] },
    { id: 'farbcode', title: 'Farbcode', ziel: 'Du liest Widerstände mit 4 Ringen ab, bestimmst Toleranz und Kleinstwert und findest die Farben zu einem Wert.' },
  ],
  erkl: ERKL['grundgroessen'],
  aufgaben: AUFGABEN,
};
