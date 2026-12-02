import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { AUFGABEN } from './aufgaben';

export const festigkeit: Kapitel = {
  id: 'festigkeit',
  title: 'Festigkeitslehre rechnen',
  kurz: 'Zug, Druck, Flächenpressung, Abscherung: Spannung, Sicherheit, Querschnitt',
  formeln: [
    { name: 'Kreisfläche', f: eq('S = π · ' + l('d') + '² : 4 ≈ 0,8 · ' + l('d') + '²'), g: 'Rohr: S = π : 4 · (D² − d²)' },
    { name: 'Zug- und Druckspannung', f: eq('σ = ' + f('F') + ' : S'), g: 'σ in N/mm², F in N, S in mm²' },
    { name: 'Zulässige Spannung', f: eq('σ_zul = R_e : ν'), g: 'spröde auf Druck: σ_d zul = 2,5 · R_m : ν' },
    { name: 'Sicherheit', f: eq('ν = R_e : σ'), g: 'ohne Einheit, muss grösser als 1 sein' },
    { name: 'Flächenpressung', f: eq('p = ' + f('F') + ' : A'), g: 'Zapfen: A = d · l. 1 N/mm² = 100 N/cm²' },
    { name: 'Abscherung', f: eq('τ_a = ' + f('F') + ' : (n · S)'), g: 'n = Anzahl Scherflächen (ein- oder zweischnittig)' },
  ],
  karten: [
    { id: 'zug', title: 'Zug', ziel: 'Du rechnest Querschnitt, Zugspannung, Sicherheit und den nötigen Durchmesser, auch bei Seilen und Ketten.' },
    { id: 'druck', title: 'Druck', ziel: 'Du rechnest Druckspannung und zulässige Druckkraft, auch bei Rohren, mit Einheiten in cm² und MN und bei Gusseisen.', hilfreich: ['zug'] },
    { id: 'flaeche', title: 'Flächenpressung', ziel: 'Du rechnest p = F : A in N/mm² und N/cm², die Lagerlänge eines Zapfens und die Pressung in einer Prismenführung.', hilfreich: ['druck'] },
    { id: 'scher', title: 'Abscherung', ziel: 'Du erkennst ein- und zweischnittige Verbindungen und rechnest Scherspannung und Bolzendurchmesser.', hilfreich: ['zug'] },
  ],
  erkl: ERKL['festigkeit'],
  aufgaben: AUFGABEN,
};
