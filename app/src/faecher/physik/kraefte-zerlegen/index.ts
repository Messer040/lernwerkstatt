import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN } from './aufgaben';
import { RB } from './rb';
import { ABGLEICH_AP } from './abgleich-ap';

// Formelzeichen und Namen wie Tabellenbuch Metall S. 32–33 (Kräfte, Kraftkomponenten im X-Y-Koordinatensystem).
import { ERKL_ZERLEGEN } from './erklaerung';
import { mitSchritten } from '../../../core/erklaerung';

export const kraefteZerlegen: Kapitel = {
  id: 'zerlegen',
  title: 'Kräfte zerlegen',
  kurz: 'Teilkräfte: rechtwinklig, symmetrisch, an Streben und Seilen',
  formeln: [
    { name: 'X-Komponente, Y-Komponente der Kraft', f: eq(f('F_x') + ' = ' + f('F') + ' · cos α') + ' &nbsp;·&nbsp; ' + eq(f('F_y') + ' = ' + f('F') + ' · sin α'), g: 'α = spitzer Winkel zur x-Achse, F in N' },
    { name: 'Betrag der Kraft', f: eq(f('F') + ' = √(' + f('F_x') + '² + ' + f('F_y') + '²)'), g: 'Pythagoras: F ist die Hypotenuse, die schräge Kraft ist die grösste' },
    { name: 'Schiefe Ebene', f: eq(f('F_N') + ' = ' + f('F_G') + ' · cos α') + ' &nbsp;·&nbsp; ' + eq(f('F_H') + ' = ' + f('F_G') + ' · sin α'), g: 'F_N = Normalkraft, F_H = Hangabtriebskraft, α = Neigungswinkel' },
    { name: 'Pfeillänge', f: eq(l('l') + ' = ' + f('F') + ' : M_k'), g: 'M_k = Kräftemassstab in N/mm. Zeichnerisch zerlegen: Kräfteparallelogramm, Teilkräfte ausmessen' },
    { name: 'Schräge Kraft', f: eq(f('F') + ' = ' + f('F_senkrecht') + ' : cos α'), g: 'α = Winkel zwischen F und der senkrechten Teilkraft' },
    { name: 'Zwei gleiche Teilkräfte', f: eq(f('F₁') + ' = ' + f('F_G') + ' : (2 · cos β)'), g: 'β = Winkel jeder Teilkraft zur Senkrechten' },
    { name: 'Flache Seile', f: eq(f('F₁') + ' = ' + f('F_G') + ' : (2 · sin α)'), g: 'α = Winkel zur Waagrechten, kleines α gibt grosse F₁' },
    { name: 'Sinussatz', f: eq(f('F₁') + ' = ' + f('F_G') + ' · sin β₂ : sin(β₁ + β₂)'), g: 'Jede Kraft ist proportional zum Sinus des gegenüberliegenden Winkels' },
  ],
  karten: [
    { id: 'rechtwinklig', title: 'Rechtwinklig zerlegen', ziel: 'Du zerlegst eine schräge Kraft in zwei rechtwinklige Teilkräfte mit sin, cos und Pythagoras.' },
    { id: 'symmetrisch', title: 'Zwei gleiche Teilkräfte', ziel: 'Du berechnest die Kräfte in zwei symmetrischen Schenkeln, Seilen oder Flächen.', hilfreich: ['rechtwinklig'] },
    { id: 'flach', title: 'Kleine Winkel, grosse Kräfte', ziel: 'Du erkennst, warum flache Seile und Kniehebel riesige Kräfte erzeugen.', hilfreich: ['symmetrisch'] },
    { id: 'streben', title: 'Streben, Seile und Keile', ziel: 'Du machst Bauteile frei und findest Zug- und Druckkräfte aus dem Kräftedreieck.', hilfreich: ['rechtwinklig'] },
    { id: 'ungleich', title: 'Ungleiche Seile und räumlich', ziel: 'Du zerlegst mit dem Sinussatz und in drei Dimensionen.', hilfreich: ['streben', 'symmetrisch'] },
  ],
  erkl: ERKL['zerlegen'],
  aufgaben: mitSchritten([...AUFGABEN, ...RB, ...ABGLEICH_AP, ...ABWECHSLUNG], ERKL_ZERLEGEN),
};
