import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_MW_FUEHRUNGEN } from '../mw-lager/aufgaben';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';

export const fuehrungen: Kapitel = {
  id: 'fuehrungen',
  title: 'Führungen',
  kurz: 'Eigenschaften, Stick-Slip, Gleitführungen (Flach, Prisma, Schwalbenschwanz), Schmierung, Kugelbüchse, Profilschienenführung, Kugelgewindetrieb',
  formeln: [
    { name: 'Eigenschaften', f: 'genau · reibungsarm · verschleissarm · spielfrei oder nachstellbar', g: 'Dazu: steif, gut schmierbar, vor Spänen geschützt' },
    { name: 'Stick-Slip', f: 'F_H = μ_H · F_N > F_G = μ_G · F_N', g: 'Haften > Gleiten: Schlitten bleibt hängen und springt los. Abhilfe: Wälzführung, hydrostatisch, Gleitbelag' },
    { name: 'Gleitführungen', f: 'Flach · Prisma (V) · Schwalbenschwanz · Rund · Rollen', g: 'Schwalbenschwanz: kann nicht abheben, Keilleiste stellt das Spiel nach. V-Führung: stellt sich durch das Gewicht selbst nach' },
    { name: 'Schmierung Gleitführung', f: 'Öl oder Fett über Schmiernuten und -taschen', g: 'Hydrodynamisch: Bewegung baut Ölkeil auf. Hydrostatisch: Pumpe drückt Öl, trägt schon im Stillstand (teuer)' },
    { name: 'Wälzführung', f: 'wenig Reibung · praktisch spielfrei · kein Stick-Slip', g: 'Kugelbüchse, Profilschienenführung. Fett oder Öl. Werkzeugmaschinen, 3D-Drucker' },
    { name: 'Kugelgewindetrieb', f: 'v_f = n · P', g: 'Drehbewegung → Längsbewegung, Rollreibung, hoher Wirkungsgrad, nicht selbsthemmend. Kugelrückführung intern (Umlenkstücke) oder extern (Rohr)' },
    { name: 'Drehmoment Gewindetrieb', f: 'M = F · P : (2 · π · η)', g: 'P Steigung, η Wirkungsgrad. Kugelgewinde etwa 0,9, Trapezgewinde etwa 0,3' },
  ],
  karten: [
    { id: 'grund', title: 'Aufgaben und Stick-Slip', ziel: 'Du nennst die Eigenschaften einer Führung, erklärst Stick-Slip und wählst Gleit- oder Wälzführung.' },
    { id: 'gleit', title: 'Gleitführungen', ziel: 'Du erkennst Führungsformen, beschreibst die Schwalbenschwanzführung und erklärst die Schmierung.', hilfreich: ['grund'] },
    { id: 'waelz', title: 'Wälzführungen und Gewindetrieb', ziel: 'Du kennst Kugelbüchse und Kugelgewindetrieb, ihre Vorteile und Anwendungen und rechnest den Vorschub.', hilfreich: ['grund'] },
    { id: 'klausur', title: 'Probeklausur Führungen (30 P)', ziel: 'Du löst eine Klausur wie beim Lehrer: Führungsformen, Anforderungen, Ruckgleiten, Schwalbenschwanz, Schmierung, Wälzführungen und Kugelgewindetrieb nach Machine World 4.2.' },
  ],
  erkl: ERKL['fuehrungen'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_MW_FUEHRUNGEN, ...KLAUSUR, ...ABWECHSLUNG],
};
