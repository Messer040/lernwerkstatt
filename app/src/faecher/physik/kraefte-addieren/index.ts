import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l, r } from '../../../core/text';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN } from './aufgaben';
import { RB } from './rb';
import { ABGLEICH_AP } from './abgleich-ap';

// Formelzeichen und Namen wie Tabellenbuch Metall S. 32–33 (Kräfte: Resultierende, Kräftemassstab, Gleichgewicht).
import { ERKL_ADDIEREN } from './erklaerung';
import { mitSchritten } from '../../../core/erklaerung';

export const kraefteAddieren: Kapitel = {
  id: 'addieren',
  title: 'Kräfte addieren',
  kurz: 'Resultierende: auf einer Linie, rechtwinklig, unter Winkel',
  formeln: [
    { name: 'Resultierende', f: eq(r('F_r') + ' = Σ' + f('F_i')), g: 'Ersatzkraft mit gleicher Wirkung wie die Teilkräfte F_1, F_2 … zusammen' },
    { name: 'Gleiche Richtung', f: eq(r('F_r') + ' = ' + f('F₁') + ' + ' + f('F₂')), g: 'F in N, Kräfte auf einer Wirkungslinie' },
    { name: 'Entgegengesetzt', f: eq(r('F_r') + ' = ' + f('F₁') + ' − ' + f('F₂')), g: 'Die grössere Kraft bestimmt die Richtung' },
    { name: 'Gleichgewicht in der Ebene', f: eq('Σ' + f('F_x') + ' = 0') + ' &nbsp;·&nbsp; ' + eq('Σ' + f('F_y') + ' = 0'), g: 'Zentrales Kräftesystem. Die Resultierende ist null, der Kräfteplan schliesst sich' },
    { name: 'Rechtwinklig', f: eq(r('F_r') + ' = √(' + f('F₁') + '² + ' + f('F₂') + '²)'), g: 'tan α = F₂ : F₁, α = Winkel zwischen F_r und F₁' },
    { name: 'Gleich grosse Kräfte', f: eq(r('F_r') + ' = 2 · F · cos(γ : 2)'), g: 'γ = Winkel zwischen den beiden Kräften' },
    { name: 'Kräftemassstab', f: eq(l('l') + ' = ' + f('F') + ' : M_k') + ' &nbsp;·&nbsp; ' + eq(r('F_r') + ' = ' + l('l_r') + ' · M_k'), g: 'M_k in N/mm (Rechenbuch), l = Pfeillänge in mm, l_r = gemessene Länge der Resultierenden. An der Tafel: M_F in N/cm, z. B. 1 cm ≙ 10 kN (l in cm)' },
    { name: 'Resultierende aus Komponenten', f: eq(r('F_r') + ' = √((Σ' + f('F_x') + ')² + (Σ' + f('F_y') + ')²)'), g: 'F_x = F · cos α, F_y = F · sin α, α = spitzer Winkel zur x-Achse. Nach rechts und oben +' },
  ],
  karten: [
    { id: 'linie', title: 'Auf einer Wirkungslinie', ziel: 'Du addierst und subtrahierst Kräfte auf einer Linie und erkennst Gleichgewicht.' },
    { id: 'plan', title: 'Kräfteplan und Massstab', ziel: 'Du rechnest Pfeillängen mit dem Kräftemassstab und liest F_r aus dem Plan.', hilfreich: ['linie'] },
    { id: 'rechtwinklig', title: 'Rechtwinklige Kräfte', ziel: 'Du berechnest F_r und den Winkel mit Pythagoras und Tangens.', hilfreich: ['linie'] },
    { id: 'winkel', title: 'Kräfte unter beliebigem Winkel', ziel: 'Du setzt zwei Kräfte unter einem Winkel zusammen, rechnerisch und im Kräfteplan.', hilfreich: ['rechtwinklig', 'plan'] },
    { id: 'komponenten', title: 'Zentrales Kräftesystem: Komponenten', ziel: 'Du zerlegst jede Kraft in F_x und F_y, addierst die Komponenten mit Vorzeichen und rechnest F_r und den Winkel zur x-Achse.', hilfreich: ['winkel'] },
  ],
  erkl: ERKL['addieren'],
  aufgaben: mitSchritten([...AUFGABEN, ...RB, ...ABGLEICH_AP, ...ABWECHSLUNG], ERKL_ADDIEREN),
};
