// Kapitel «Dioden und Gleichrichter» nach Automatiker-Lehrgang B3 (Swissmem) S. 69–82 (23.12.2026).
import type { Kapitel } from '../../../core/types';
import { eq, l, m, v } from '../../../core/text';
import { AUFGABEN_1 } from './aufgaben';
import { AUFGABEN_2 } from './aufgaben-2';
import { BEGRIFFE, ERKLAERUNG } from './extra';

export const gleichrichter: Kapitel = {
  id: 'gleichrichter',
  title: 'Dioden und Gleichrichter',
  kurz: 'Diode, Gleichrichter E1 und B2, Glättungskondensator, Freilaufdiode und Varistor, Z-Diode, Festspannungsregler',
  formeln: [
    { name: 'Verlustleistung der Diode', f: eq(`${v('P_V')} = ${l('U_F')} · ${m('I_F')}`), g: 'U_F = Durchlassspannung, bei Silizium etwa 0,7 V' },
    { name: 'Mittelwert bei E1', f: eq(`${l('U_d')} = 0,45 · ${l('U_S')}`), g: 'U_S = Effektivwert am Transformator. Genau: √2 : π. Dioden vernachlässigt' },
    { name: 'Mittelwert bei B2', f: eq(`${l('U_d')} = 0,9 · ${l('U_S')}`), g: 'Genau: 2 · √2 : π. Der Lehrgang schreibt «U_Leff», gemeint ist der Mittelwert' },
    { name: 'Spannung am Kondensator', f: eq(`${l('U_C')} = √2 · ${l('U_S')} − 2 · ${l('U_F')}`), g: 'hinter einer Brücke B2, wenig belastet. Immer zwei Dioden leiten' },
    { name: 'Welligkeit (Näherung)', f: eq(`${v('ΔU')} = ${m('I_L')} · t : C`), g: 't = 10 ms bei B2 und 50 Hz. mA · ms : µF = V' },
    { name: 'Innenwiderstand aus zwei Messungen', f: eq('R_i = ΔU : ΔI'), g: 'Steigung der Belastungskennlinie' },
    { name: 'Vorwiderstand der Z-Diode', f: eq(`R_V = (${l('U_E')} − ${l('U_Z')}) : (${m('I_L')} + ${m('I_Z')})`), g: 'I_L = Laststrom, I_Z = Strom durch die Z-Diode' },
    { name: 'Grösster Laststrom mit Z-Diode', f: eq(`${m('I_L max')} = (${l('U_E')} − ${l('U_Z')}) : R_V`), g: 'Dann bleibt für die Z-Diode nichts mehr übrig. Darüber sinkt die Spannung' },
    { name: 'Verlustleistung des Festspannungsreglers', f: eq(`${v('P_V')} = (${l('U_E')} − ${l('U_A')}) · ${m('I_L')}`), g: 'Eingang etwa 2 V höher als Ausgang' },
  ],
  karten: [
    { id: 'diode', title: 'Diode und Kennlinie', ziel: 'Du erkennst Anode und Kathode, sagst voraus, wo Strom fliesst, und liest die Kennlinie.' },
    { id: 'gleichrichter', title: 'Gleichrichter E1 und B2', ziel: 'Du verfolgst den Strom durch die Brücke, ordnest Kurven zu, rechnest den Mittelwert und findest Fehler.', hilfreich: ['diode'] },
    { id: 'glaetten', title: 'Glätten, belasten, messen', ziel: 'Du rechnest Welligkeit und Kondensator, wertest eine Belastungskennlinie aus und setzt Messgeräte richtig ein.', hilfreich: ['gleichrichter'] },
    { id: 'spule', title: 'Relaisspule schützen', ziel: 'Du baust die Freilaufdiode richtig gepolt ein, erklärst die Spannungsspitze und kennst den Varistor.', hilfreich: ['diode'] },
    { id: 'stabil', title: 'Spannung stabilisieren', ziel: 'Du rechnest Vorwiderstand und Verlustleistung bei Z-Diode und Festspannungsregler und weisst, wann nicht mehr geregelt wird.', hilfreich: ['glaetten'] },
  ],
  erkl: ERKLAERUNG,
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN_1, ...AUFGABEN_2],
};
