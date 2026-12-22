import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';

export const beanspruchung: Kapitel = {
  id: 'beanspruchung',
  title: 'Beanspruchung und zulässige Spannung',
  kurz: 'Beanspruchungsarten, Belastungsfälle, Kerbwirkung, σ_zul = σ_lim : ν',
  formeln: [
    { name: 'Beanspruchungsarten', f: 'Zug · Druck · Abscherung · Biegung · Verdrehung', g: 'Sonderfälle: Knickung (schlank auf Druck), Flächenpressung (Berührflächen)' },
    { name: 'Belastungsfälle', f: 'I statisch · II schwellend (0 … max) · III wechselnd (+ … −)', g: 'dazu allgemein-dynamisch: ungleichmässig zwischen Höchst- und Tiefstwert' },
    { name: 'Spannungsverhältnis (Tabellenbuch)', f: 'S = σ<sub>u</sub> : σ<sub>o</sub>', g: 'ruhend S = 1 · schwellend S = 0 · wechselnd S = −1' },
    { name: 'Spannung', f: 'σ = F : S · S = π · d² : 4', g: 'σ in N/mm², F in N, S in mm², d in mm' },
    { name: 'Massgebende Grenzspannung σ<sub>lim</sub>', f: 'statisch zäh: R<sub>e</sub> (R<sub>p0,2</sub>) · statisch spröde: R<sub>m</sub> · dynamisch: Dauerfestigkeit', g: 'alle in N/mm²' },
    { name: 'Zulässige Spannung', f: 'σ<sub>zul</sub> = σ<sub>lim</sub> : ν', g: 'ν = Sicherheitszahl > 1 (zäh ca. 1,5, spröde ca. 2). Buch: 540 N/mm² : 1,8 = 300 N/mm²' },
    { name: 'Tabellenbuch: Grenzspannung σ<sub>grenz</sub>', f: 'σ<sub>zul</sub> = σ<sub>grenz</sub> : ν · σ<sub>vorh</sub> ≤ σ<sub>zul</sub>', g: 'σ_grenz = σ_lim. ν statisch: zäh 1,5 (Nachweis) / 1,7 (Vordimensionierung), spröde 2,0 / 2,1. Stahl: σ_dF ≈ R_e, σ_bF ≈ 1,2 · R_e, τ_tF ≈ 0,7 · R_e, τ_aF ≈ 0,6 · R_e' },
    { name: 'Mit Kerbe (dynamisch)', f: 'σ<sub>zul</sub> = σ<sub>lim</sub> : (β<sub>K</sub> · ν)', g: 'Kerbwirkungszahl β<sub>K</sub> ≈ 1,3 … 3' },
    { name: 'Kerbwirkung vermindern', f: 'Radien, Entlastungskerben, glatte Oberflächen', g: 'scharfe Ecken, Nuten, Riefen wirken als Kerben' },
  ],
  karten: [
    { id: 'arten', title: 'Beanspruchungsarten', ziel: 'Du erkennst Zug, Druck, Abscherung, Biegung, Torsion, Knickung und Flächenpressung an Bauteilen.' },
    { id: 'belastung', title: 'Belastungsfälle', ziel: 'Du unterscheidest statische, schwellende, wechselnde und allgemein-dynamische Belastung und rechnest das Spannungsverhältnis S.' },
    { id: 'kerb', title: 'Kerbwirkung', ziel: 'Du erklärst die Kerbwirkung, nennst Gegenmassnahmen und rechnest mit β_K.', hilfreich: ['belastung'] },
    { id: 'zul', title: 'Zulässige Spannung', ziel: 'Du wählst die Grenzspannung und die Sicherheitszahl und rechnest σ_zul, ν und die zulässige Kraft.', hilfreich: ['belastung'] },
  ],
  erkl: ERKL['beanspruchung'],
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
