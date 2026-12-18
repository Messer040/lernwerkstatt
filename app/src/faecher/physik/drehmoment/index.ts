import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { RB } from './rb';

// Formelzeichen und Namen wie Tabellenbuch Metall S. 35 (Drehmoment und Hebel) und S. 33 (Vorzeichen der Momente).
export const drehmoment: Kapitel = {
  id: 'dreh',
  title: 'Drehmoment, Hebelgesetz',
  kurz: 'Kraft mal Hebelarm, Gleichgewicht am Hebel',
  formeln: [
    { name: 'Drehmoment', f: eq(m('M') + ' = ' + f('F') + ' · ' + l('l')), g: 'M in N·m, F in N, l = wirksame Hebellänge in m: rechtwinkliger Abstand zwischen Drehpunkt und Wirkungslinie. Bei Scheiben ist l der Radius r' },
    { name: 'Hebelgesetz', f: eq(m('ΣM↻') + ' = ' + m('ΣM↺')), g: 'Summe der rechtsdrehenden (↻, im Uhrzeigersinn) = Summe der linksdrehenden (↺) Drehmomente. So schreibt es der Lehrer. Rechenbuch S. 76/78: ΣM_l = ΣM_r, gleiche Bedeutung' },
    { name: 'Hebelgesetz bei nur zwei Kräften', f: eq(f('F_1') + ' · ' + l('l_1') + ' = ' + f('F_2') + ' · ' + l('l_2')), g: 'l immer vom Drehpunkt aus messen' },
    { name: 'Gleichgewicht der Drehmomente', f: eq('ΣM(D) = 0') + ' &nbsp;·&nbsp; ' + eq(m('ΣM↺') + ' − ' + m('ΣM↻') + ' = 0'), g: 'D = Drehpunkt. Vorzeichen: linksdrehend +, rechtsdrehend −' },
    { name: 'Hebelarten', f: 'einseitig · zweiseitig · Winkelhebel', g: 'Einseitig: beide Kräfte auf der gleichen Seite des Drehpunkts (Nussknacker, Schubkarre). Zweiseitig: Drehpunkt zwischen den Kräften (Zange, Wippe). Winkelhebel: Arme bilden einen Winkel' },
    { name: 'Schräge Kraft', f: eq(l('l') + ' = L · sin α'), g: 'l = senkrechter Abstand zur Wirkungslinie' },
    { name: 'Schräge Kraft (Tafel)', f: eq(m('M') + ' = ' + f('F') + ' · r · sin α = ' + f('F_y') + ' · r = ' + f('F') + " · r'"), g: "r = Abstand Drehpunkt–Angriffspunkt, F_y = F · sin α, r' = r · sin α (wirksamer Hebelarm)" },
  ],
  karten: [
    { id: 'moment', title: 'Drehmoment berechnen', ziel: 'Du berechnest M = F · l und stellst die Formel um.' },
    { id: 'gleichgewicht', title: 'Gleichgewicht am Hebel', ziel: 'Du setzt rechtsdrehende und linksdrehende Momente gleich (ΣM↻ = ΣM↺) und rechnest mit Vorzeichen: ΣM(D) = 0.', hilfreich: ['moment'] },
    { id: 'einseitig', title: 'Hebel im Alltag', ziel: 'Du erkennst Drehpunkt und Hebelarme an echten Bauteilen.', hilfreich: ['gleichgewicht'] },
    { id: 'kombi', title: 'Kombiniert', ziel: 'Du verbindest Hebelgesetz mit Druck, Fläche oder Gewicht.', hilfreich: ['einseitig'] },
  ],
  erkl: ERKL['dreh'],
  aufgaben: [...AUFGABEN, ...RB],
};
