import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l, m, v } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { MW_UEBERSETZUNG } from '../getriebearten/mw/aufgaben';
import { AUFGABEN_RB } from './rb/aufgaben';
import { ANTRIEBE } from './rb/antriebe';
import { ARBEITSBUCH } from './arbeitsbuch';
import { ABWECHSLUNG } from './abwechslung';

// Stirnräder: Übersetzung, Drehsinn, mehrstufige Getriebe, Drehmoment.
export const uebersetzung: Kapitel = {
  id: 'uebersetzung',
  title: 'Zahnräder: Übersetzung und Getriebe',
  kurz: 'i = z_2 : z_1 = n_1 : n_2, Zwischenrad, mehrstufig, gleiche Welle, Drehmoment',
  formeln: [
    { name: 'Übersetzung', f: eq('i = z_2 : z_1 = ' + v('n_1 : n_2') + ' = ' + l('d_2 : d_1')), g: 'Index 1 = treibendes Rad, Index 2 = getriebenes Rad. i hat keine Einheit' },
    { name: 'Antriebsformel', f: eq(v('n_1') + ' · z_1 = ' + v('n_2') + ' · z_2') + ' · ' + eq(v('n_1') + ' · ' + l('d_1') + ' = ' + v('n_2') + ' · ' + l('d_2')), g: 'So heisst sie im Tabellenbuch (S. 269). Zahnrad, Zahnriemen, Kette: Zähnezahlen. Riemen: Durchmesser (Keilriemen: Wirkdurchmesser d_w)' },
    { name: 'Drehzahl am Abtrieb', f: eq(v('n_2') + ' = ' + v('n_1') + ' : i = ' + v('n_1') + ' · z_1 : z_2'), g: 'n in 1/min' },
    { name: 'Ins Langsame, ins Schnelle', f: eq('i > 1: ' + v('n_2') + ' < ' + v('n_1') + '   ·   i < 1: ' + v('n_2') + ' > ' + v('n_1')), g: 'Das grössere Rad dreht immer langsamer' },
    { name: 'Umfangsgeschwindigkeit', f: eq(v('v') + ' = π · ' + l('d_1') + ' · ' + v('n_1') + ' = π · ' + l('d_2') + ' · ' + v('n_2')), g: 'Beide Teilkreise haben dasselbe v. d in m, n in 1/min gibt m/min' },
    { name: 'Gleiche Welle', f: eq(v('n') + ' gleich, ') + eq(v('v') + ' = π · ' + l('d') + ' · ' + v('n') + ' verschieden'), g: 'Zwei Räder fest auf einer Welle: dieselbe Drehzahl, aber je nach Durchmesser ein anderes v' },
    { name: 'Zwischenrad', f: eq('i = (z_Z : z_1) · (z_3 : z_Z) = z_3 : z_1'), g: 'Ändert den Drehsinn, nicht die Übersetzung' },
    { name: 'Mehrstufig', f: eq('i_ges = i_1 · i_2 · i_3 …') + ' · ' + eq('η_ges = η_1 · η_2 · …'), g: 'Stufen werden multipliziert, nie addiert' },
    { name: 'Gesamtübersetzung (Buch)', f: eq('i = ' + v('n_a : n_e') + ' = (z_2 · z_4 · …) : (z_1 · z_3 · …)'), g: 'RB S. 179, TB S. 269: n_a = Anfangsdrehzahl, n_e = Enddrehzahl, i = Gesamtübersetzungsverhältnis (hier im Tool auch i_ges)' },
    { name: 'Drehmoment', f: eq(m('M_2') + ' = ' + m('M_1') + ' · i · η'), g: 'M in Nm, η = Wirkungsgrad (0 bis 1)' },
    { name: 'Leistung', f: eq('P = ' + m('M') + ' · ω = ' + m('M') + ' · 2 · π · ' + v('n') + ' : 60'), g: 'P in W, n in 1/min. P_2 = P_1 · η' },
    { name: 'Kräfte am Zahnradpaar', f: eq(f('F_1') + ' = ' + f('F_2')) + ' · ' + eq(v('v_u1') + ' = ' + v('v_u2')), g: 'Kraft und Umfangsgeschwindigkeit sind an beiden Rädern gleich. Die Drehmomente sind verschieden, weil die Radien verschieden sind' },
    { name: 'Vorschub mit Zahnstange', f: eq(v('v_f') + ' = π · ' + l('m') + ' · z · ' + v('n')), g: 'm = Modul in mm, z und n vom Ritzel, v_f in mm/min. Schnecke davor: n_2 = n_1 · z_1 : z_2' },
    { name: 'Zahnstangenweg', f: eq(l('s') + ' = z · ' + l('p') + ' · α : 360°') + ' · ' + eq(v('v_f') + ' = π · ' + l('d') + ' · ' + v('n')), g: 'α = Drehwinkel des Zahnrades. Eine Umdrehung: s = z · p = π · d (RB S. 177)' },
  ],
  karten: [
    { id: 'einstufig', title: 'Ein Radpaar', ziel: 'Du rechnest i, n_2 und z_2 und weisst, ob es ins Langsame oder ins Schnelle geht.' },
    { id: 'drehsinn', title: 'Drehsinn und Zwischenrad', ziel: 'Du bestimmst den Drehsinn jedes Rades und weisst, dass ein Zwischenrad die Übersetzung nicht ändert.', hilfreich: ['einstufig'] },
    { id: 'mehrstufig', title: 'Mehrstufige Getriebe', ziel: 'Du zählst die Stufen, multiplizierst sie zu i_ges, legst eine fehlende Stufe aus und weisst, was zwei Räder auf einer gemeinsamen Welle teilen.', hilfreich: ['einstufig'] },
    { id: 'andere', title: 'Kegelrad, Schnecke, Kette', ziel: 'Du rechnest die Übersetzung von Kegelrad-, Schnecken- und Kettentrieb und kennst ihre Besonderheiten.', hilfreich: ['einstufig'] },
    { id: 'moment', title: 'Drehmoment und Wirkungsgrad', ziel: 'Du rechnest M_2 = M_1 · i · η, auch rückwärts, und weisst, dass ein Getriebe keine Leistung gewinnt.', hilfreich: ['mehrstufig'] },
  ],
  erkl: ERKL['uebersetzung'],
  aufgaben: [...AUFGABEN, ...MW_UEBERSETZUNG, ...AUFGABEN_RB, ...ANTRIEBE, ...ARBEITSBUCH, ...ABWECHSLUNG],
};
