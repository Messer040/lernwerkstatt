import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l, v as w } from '../../../core/text';
import { AUFGABEN } from './aufgaben';

// Formelzeichen und Namen wie Tabellenbuch Metall S. 34 (Federkraft), S. 35 (Arbeit) und S. 36 (Energie).
export const arbeitEnergie: Kapitel = {
  id: 'arbeit',
  title: 'Arbeit, Energie',
  kurz: 'Hubarbeit, Reibungsarbeit, Federkraft, Federenergie, potenzielle und kinetische Energie',
  formeln: [
    { name: 'Mechanische Arbeit', f: eq(w('W') + ' = ' + f('F') + ' · ' + l('s')), g: 'W in N·m = J, F in N (Kraft in Wegrichtung), s in m' },
    { name: 'Hubarbeit', f: eq(w('W') + ' = ' + f('F_G') + ' · ' + l('h') + ' = m · g · ' + l('h')), g: 'm in kg, g = 9,81 m/s², h = Hubhöhe in m' },
    { name: 'Reibungsarbeit', f: eq(w('W') + ' = ' + f('F_R') + ' · ' + l('s') + ' = μ · ' + f('F_N') + ' · ' + l('s')), g: 'μ = Reibungszahl, F_N = Normalkraft in N' },
    { name: 'Federkraft (Hooke’sches Gesetz)', f: eq(f('F') + ' = R · ' + l('s')), g: 'R = Federrate in N/mm, s = Federweg in mm. Gilt im elastischen Bereich' },
    { name: 'Federkraftänderung', f: eq('Δ' + f('F') + ' = R · Δ' + l('s')), g: 'Δs = Änderung des Federwegs, ΔF = Änderung der Federkraft' },
    { name: 'Federenergie (Federarbeit)', f: eq(w('W_p') + ' = ' + f('F') + ' · ' + l('s') + ' : 2 = R · ' + l('s') + '² : 2'), g: 'gespeicherte Verformungsarbeit. Rechenbuch S. 84: Feder-Spannarbeit W = R · s² : 2 (Dreiecksfläche im F-s-Diagramm). Mit N/mm und mm kommt N·mm heraus, durch 1000 für N·m' },
    { name: 'Lageenergie (potenzielle Energie)', f: eq(w('W_p') + ' = ' + f('F_G') + ' · ' + l('h') + ' = m · g · ' + l('h')), g: 'gespeicherte Hubarbeit. h = Hub- oder Fallhöhe in m' },
    { name: 'Kinetische Energie bei geradliniger Bewegung', f: eq(w('W_k') + ' = m · v² : 2'), g: 'Bewegungsenergie, m in kg, v in m/s. km/h : 3,6 = m/s' },
    { name: 'Energieerhaltung', f: eq(w('W_p') + ' = ' + w('W_k')), g: 'ohne Reibung. Daraus folgt v = √(2 · g · h)' },
    { name: 'Einheiten', f: eq('1 N·m = 1 J · 1 W·h = 3600 J · 1 kW·h = 3,6 · 10⁶ J'), g: 'J = Joule, W·h = Wattstunde' },
  ],
  karten: [
    { id: 'arbeit', title: 'Arbeit = Kraft mal Weg', ziel: 'Du rechnest Hubarbeit und Reibungsarbeit mit W = F · s und rechnest Einheiten um (N·m, kJ, W·h).' },
    { id: 'feder', title: 'Federkraft und Federenergie', ziel: 'Du rechnest F = R · s und ΔF = R · Δs, liest eine Federkennlinie und rechnest die Federenergie W_p = R · s² : 2.', hilfreich: ['arbeit'] },
    { id: 'energie', title: 'Potenzielle und kinetische Energie', ziel: 'Du rechnest W_p = m · g · h und W_k = m · v² : 2 und rechnest km/h in m/s um.', hilfreich: ['arbeit'] },
    { id: 'erhaltung', title: 'Energie wandelt sich um', ziel: 'Du setzt Energie vorher gleich Energie nachher und rechnest Fallgeschwindigkeit, Bremsweg und Federpuffer.', hilfreich: ['feder', 'energie'] },
  ],
  erkl: ERKL['arbeit'],
  aufgaben: AUFGABEN,
};
