import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { RB } from './rb';
import { ABWECHSLUNG } from './abwechslung';
import { AP_ABGLEICH } from './ap';

// Formelzeichen und Namen wie Tabellenbuch Metall S. 34 (Lagerkräfte, Gleichgewicht der Momente um B).

export const lagerkraefte: Kapitel = {
  id: 'lager',
  title: 'Lagerkräfte',
  kurz: 'Träger, Wellen, Kragarme, Hebel und Kräne in ihren Lagern',
  formeln: [
    { name: 'Momentengleichgewicht', f: eq(m('ΣM↻') + ' = ' + m('ΣM↺')), g: 'Summe der rechtsdrehenden (↻) = Summe der linksdrehenden (↺) Momente, so schreibt es der Lehrer. Drehpunkt in ein Lager legen, dann fällt dessen Kraft weg. Rechenbuch S. 78: ΣM_l = ΣM_r, gleiche Bedeutung' },
    { name: 'Kräftegleichgewicht', f: eq('↑F = ↓F') + ' &nbsp;·&nbsp; ' + eq(f('F_A') + ' + ' + f('F_B') + ' = ' + f('F_1') + ' + ' + f('F_2') + ' …'), g: 'Summe der Kräfte nach oben = Summe der Kräfte nach unten: Lagerkräfte = Lasten' },
    { name: 'Eine Last auf zwei Lagern', f: eq(f('F_B') + ' = ' + f('F') + ' · ' + l('a') + ' : ' + l('l') + ',  ' + f('F_A') + ' = ' + f('F') + ' − ' + f('F_B')), g: 'a = Abstand der Last von A, l = Lagerabstand' },
    { name: 'Mehrere Lasten', f: eq(f('F_B') + ' · ' + l('l') + ' = ' + f('F_1') + ' · ' + l('l_1') + ' + ' + f('F_2') + ' · ' + l('l_2')), g: 'Drehpunkt A. Alle Hebelarme ab dem Drehpunkt messen' },
    { name: 'Lagerkraft in A (Tafel)', f: eq(f('F_A') + ' · ' + l('l_A') + ' = ' + f('F_1') + ' · ' + l('l_1') + ' + ' + f('F_G') + ' · ' + l('l_G')), g: 'Drehpunkt in B, wie an der Tafel. l_A, l_1, l_G = Hebelarme ab B. Tabellenbuch S. 34 schreibt dafür ΣM(B) = 0' },
    { name: 'Last ausserhalb der Lager', f: eq(f('F_B') + ' = ' + f('F') + ' · (' + l('l') + ' + ' + l('c') + ') : ' + l('l') + ',  ' + f('F_A') + ' = ' + f('F_B') + ' − ' + f('F')), g: 'c = Überstand. F_A wirkt dann nach unten' },
    { name: 'Eine Lagerstelle', f: eq(f('F_A') + ' = √(' + f('F_Ax') + '² + ' + f('F_Ay') + '²)'), g: 'Teilkräfte stehen rechtwinklig. tan α = F_Ay : F_Ax' },
    { name: 'Gewichtskraft', f: eq(f('F_G') + ' = m · g'), g: 'm in kg, g = 9,81 m/s², F_G in N' },
  ],
  karten: [
    { id: 'zwei', title: 'Träger auf zwei Lagern', ziel: 'Du legst den Drehpunkt in ein Lager und berechnest beide Lagerkräfte bei einer oder mehreren Lasten.' },
    { id: 'kragarm', title: 'Last ausserhalb der Lager', ziel: 'Du erkennst, warum ein Lager nach unten ziehen kann, und rechnest Überstände richtig.', hilfreich: ['zwei'] },
    { id: 'eine', title: 'Bauteil mit einer Lagerstelle', ziel: 'Du berechnest Lagerkraft und Winkel mit dem Krafteck, wenn nur ein Lager da ist.', hilfreich: ['zwei'] },
    { id: 'kran', title: 'Wandernde Last und Kombiniertes', ziel: 'Du verbindest Lagerkräfte mit Gewichtskraft und Drehmoment und rechnest rückwärts.', hilfreich: ['zwei', 'kragarm'] },
  ],
  erkl: ERKL['lager'],
  aufgaben: [...AUFGABEN, ...RB, ...ABWECHSLUNG, ...AP_ABGLEICH],
};
