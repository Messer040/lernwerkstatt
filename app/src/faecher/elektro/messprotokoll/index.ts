// Kapitel «Messprotokoll und Kennlinien» nach Automatiker-Lehrgang S. 27–54.
import type { Kapitel } from '../../../core/types';
import { eq, l, m, v } from '../../../core/text';
import { sauber } from '../../maschinen/hilfe';
import { TEIL1 } from './aufgaben';
import { TEIL2 } from './aufgaben-messen';
import { BEGRIFFE, ERKLAERUNG } from './extra';

export const messprotokoll: Kapitel = {
  id: 'messprotokoll',
  title: 'Messprotokoll und Kennlinien',
  kurz: 'Messung planen und festhalten, Kennlinien lesen, Widerstand und Leistung messen, RCD prüfen, Wattmeter',
  formeln: [
    { name: 'Grenze eines Widerstands', f: eq(`${m('I_max')} = √(${v('P')} : R)`) + ' · ' + eq(`${l('U_max')} = √(${v('P')} · R)`), g: 'P = aufgedruckte Leistung in W, R in Ω. Vor der Messung ausrechnen' },
    { name: 'Widerstand indirekt messen', f: eq(`R = ${l('U')} : ${m('I')}`), g: 'U in V, I in A. Strommesser in Reihe, Spannungsmesser parallel. Bei Glühlampen gilt R nur für diesen einen Punkt' },
    { name: 'Abweichung', f: eq('Abweichung = (Messwert − Sollwert) : Sollwert · 100 %'), g: 'mit der Toleranz vergleichen, zum Beispiel Gold ± 5 %' },
    { name: 'Ohmmeter', f: eq(`R_x = ${l('U')} : ${m('I')} − R_V`), g: 'R_V = Widerstand im Gerät. Messobjekt spannungsfrei, nicht mit den Fingern berühren' },
    { name: 'Körper parallel', f: eq('R = R_x · R_K : (R_x + R_K)'), g: 'R_K = Körper: trocken etwa 220 kΩ, feucht etwa 75 kΩ' },
    { name: 'Leistung indirekt', f: eq(`${v('P')} = ${l('U')} · ${m('I')}`), g: 'Gleichstrom und Heizwiderstände. Beim Motor ist U · I nur die Scheinleistung S in VA' },
    { name: 'Drehstrom, gleich belastet', f: eq(`${v('P_tot')} = 3 · ${v('P_1')}`) + ' · ' + eq(`${v('P')} = √3 · ${l('U')} · ${m('I')} · cos φ`), g: 'P_1 = Leistung eines Leiters gegen N. U = Spannung zwischen zwei Aussenleitern (400 V)' },
    { name: 'Scheinleistung und cos φ', f: eq(`S = √3 · ${l('U')} · ${m('I')}`) + ' · ' + eq(`cos φ = ${v('P')} : S`), g: 'einphasig: S = U · I. cos φ klein (0,1 bis 0,3): Motor läuft leer' },
  ],
  karten: [
    { id: 'protokoll', title: 'Messprotokoll', ziel: 'Du füllst ein Messprotokoll richtig aus, rechnest vorher die Grenzwerte und findest falsche Messwerte.' },
    { id: 'kennlinie', title: 'Kennlinien und Diagramme', ziel: 'Du liest Kennlinien ab, erkennst Widerstand, Glühlampe und Diode und zeichnest ein Diagramm nach den Regeln.' },
    { id: 'widerstand', title: 'Widerstand messen', ziel: 'Du verbindest die Messschaltung, misst direkt und indirekt und vermeidest die typischen Messfehler.', hilfreich: ['protokoll'] },
    { id: 'pruefen', title: 'Bauelemente prüfen', ziel: 'Du kontrollierst Widerstände mit Farbcode und Ohmmeter und erklärst die Prüfung eines RCD.', hilfreich: ['widerstand'] },
    { id: 'leistung', title: 'Leistung messen', ziel: 'Du misst Leistung indirekt und mit dem Wattmeter, auch bei Drehstrom, und rechnest S und cos φ.' },
  ],
  erkl: ERKLAERUNG,
  begriffe: BEGRIFFE,
  aufgaben: sauber([...TEIL1, ...TEIL2]),
};
