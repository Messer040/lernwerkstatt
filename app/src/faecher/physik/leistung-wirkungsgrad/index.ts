import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l, m, v as w } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_PRUEFSTAND } from './pruefstand';
import { AUFGABEN_AUSWAHL } from './auswahl';
import { AUFGABEN_PUMPSPEICHER } from './pumpspeicher';
import { AUFGABEN_HERLEITEN } from './herleiten';
import { AUFGABEN_ERNEUERBAR } from './erneuerbar';
import { ABWECHSLUNG } from './abwechslung';

// Formelzeichen und Namen wie im Tabellenbuch Metall S. 37 (Leistung und Wirkungsgrad):
// P_1 zugeführte Leistung, P_2 abgegebene Leistung, η Gesamtwirkungsgrad, η_1, η_2 Teilwirkungsgrade.
export const leistungWirkungsgrad: Kapitel = {
  id: 'leistung',
  title: 'Leistung, Wirkungsgrad',
  kurz: 'Leistung, Leistung bei Drehbewegung, Wirkungsgrad, Gesamtwirkungsgrad, Energie und Stromkosten',
  formeln: [
    { name: 'Leistung', f: eq(w('P') + ' = ' + w('W') + ' : t'), g: 'P in W = J/s, W = Arbeit in J, t = Zeit in s. Mit W = F · s auch P = F · s : t' },
    { name: 'Leistung bei geradliniger Bewegung', f: eq(w('P') + ' = ' + f('F') + ' · v'), g: 'F in N (in Wegrichtung), v in m/s. km/h : 3,6 = m/s' },
    { name: 'Leistung bei kreisförmiger Bewegung', f: eq(w('P') + ' = ' + f('F') + ' · π · ' + l('d') + ' · n') + ' &nbsp;·&nbsp; ' + eq(w('P') + ' = ' + m('M') + ' · 2 · π · n = ' + m('M') + ' · ω'), g: 'F = Umfangskraft in N, d in m, M in N·m, n in 1/s (1/min : 60), ω = Winkelgeschwindigkeit in 1/s. Rechenbuch S. 87 schreibt P = 2 · π · n · M' },
    { name: 'Leistung (Zahlenwertgleichung)', f: eq(w('P') + ' = ' + m('M') + ' · n : 9550'), g: 'nur so einsetzen: M in N·m, n in 1/min. P kommt in kW heraus' },
    { name: 'Wirkungsgrad', f: eq('η = ' + w('P_2') + ' : ' + w('P_1') + ' = ' + w('W_2') + ' : ' + w('W_1')), g: 'P_1 zugeführte, P_2 abgegebene Leistung (W_1, W_2: Arbeit). η ist immer kleiner als 1' },
    { name: 'Gesamtwirkungsgrad', f: eq('η = η_1 · η_2 · η_3 · …'), g: 'η_1, η_2 … = Teilwirkungsgrade. Multiplizieren, nie addieren. η ist kleiner als der kleinste Teilwirkungsgrad. Rückwärts rechnen: P_1 = P_2 : η. Richtwerte im Tabellenbuch, z. B. Zahnradgetriebe 0,97, Drehstrom-Motor 0,85' },
    { name: 'Verlustleistung', f: eq(w('P_V') + ' = ' + w('P_1') + ' − ' + w('P_2')), g: 'geht als Wärme verloren' },
    { name: 'Wirkungsgrad aus Messwerten', f: eq('η = ' + w('P_2') + ' : (' + w('P_2') + ' + ' + w('P_V') + ')') + ' &nbsp;·&nbsp; ' + eq('η = (' + w('P_1') + ' − ' + w('P_V') + ') : ' + w('P_1')), g: 'wenn nur P_2 und P_V (oder P_1 und P_V) gemessen werden. Prüfstand-Tabelle: Zeile für Zeile rechnen, dann vergleichen. Im Leerlauf (P_2 = 0) ist η = 0' },
    { name: 'Mittlerer Wirkungsgrad (Arbeitswirkungsgrad)', f: eq('η = ' + w('W_2') + ' : ' + w('W_1')) + ' &nbsp;·&nbsp; ' + eq(w('W_1') + ' = ' + w('P_2a') + ' · t_a : η_a + ' + w('P_2b') + ' · t_b : η_b'), g: 'η je Last aus der Kennlinie ablesen. Nie die η-Werte einfach mitteln' },
    { name: 'Energie aus Leistung', f: eq(w('W') + ' = P · t'), g: 'P in kW, t in h gibt kWh. 1 kWh = 3,6 MJ' },
    { name: 'Hubleistung', f: eq(w('P') + ' = m · g · ' + l('h') + ' : t'), g: 'm in kg, g = 9,81 m/s², h in m, t in s. Auch Pumpe und Turbine: 1 l Wasser = 1 kg, also m : t aus l/s' },
    { name: 'Leistung im Wind', f: eq(w('P_1') + ' = ρ · A · v³ : 2'), g: 'ρ = Dichte der Luft in kg/m³, A = Kreisfläche des Rotors in m², v in m/s. Doppelter Wind: achtfache Leistung. Turbine: P_2 = η · P_1' },
    { name: 'Leistung der Sonne auf ein Modul', f: eq(w('P_1') + ' = E · A'), g: 'E = Bestrahlungsstärke in W/m² (volle Sonne: 1000 W/m²), A = Modulfläche in m². Modul: P_2 = η · E · A' },
  ],
  karten: [
    { id: 'leistung', title: 'Leistung = Arbeit pro Zeit', ziel: 'Du rechnest P = W : t und P = F · v und rechnest kW, W und km/h richtig um.' },
    { id: 'kreis', title: 'Leistung bei Drehbewegung', ziel: 'Du rechnest P = M · 2 · π · n, P = M · ω und P = F · π · d · n und nutzt die Zahlenwertgleichung P = M · n : 9550.', hilfreich: ['leistung'] },
    { id: 'wirkungsgrad', title: 'Wirkungsgrad und Verlust', ziel: 'Du rechnest η = P_2 : P_1, stellst nach P_1 um und erkennst, dass die zugeführte Leistung P_1 immer grösser ist als die abgegebene P_2.', hilfreich: ['leistung'] },
    { id: 'kette', title: 'Gesamtwirkungsgrad', ziel: 'Du multiplizierst die Teilwirkungsgrade einer Kette und rechnest vom Ausgang zurück zur Motorleistung.', hilfreich: ['wirkungsgrad'] },
    { id: 'kosten', title: 'Energie und Stromkosten', ziel: 'Du rechnest W = P · t in kWh und berechnest Stromkosten mit der zugeführten Leistung P_1.', hilfreich: ['wirkungsgrad'] },
    { id: 'pruefstand', title: 'Prüfstand: Messwerte und Kennlinie', ziel: 'Du wertest eine Messwert-Tabelle Zeile für Zeile aus (P_1, η, bestes η), findest Fehler in einem Protokoll, liest η aus einer Kennlinie und rechnest den mittleren Wirkungsgrad über einen Tag.', hilfreich: ['wirkungsgrad', 'kreis', 'kosten'] },
    { id: 'auswahl', title: 'Auswahlfragen: Begriffe und Einheiten', ziel: 'Du unterscheidest Arbeit, Leistung, Verlustleistung und Wirkungsgrad, prüfst Formeln mit den Einheiten und begründest ohne lange Rechnung.', hilfreich: ['leistung', 'wirkungsgrad'] },
  ],
  erkl: ERKL['leistung'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_PRUEFSTAND, ...AUFGABEN_AUSWAHL, ...AUFGABEN_PUMPSPEICHER, ...AUFGABEN_HERLEITEN, ...AUFGABEN_ERNEUERBAR, ...ABWECHSLUNG],
};
