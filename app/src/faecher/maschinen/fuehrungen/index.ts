import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

export const fuehrungen: Kapitel = {
  id: 'fuehrungen',
  title: 'Führungen',
  kurz: 'Eigenschaften, Stick-Slip, Gleitführungen (Flach, Prisma, Schwalbenschwanz), Schmierung, Kugelbüchse, Kugelgewindetrieb',
  formeln: [
    { name: 'Eigenschaften', f: 'genau · reibungsarm · verschleissarm · spielfrei oder nachstellbar', g: 'Dazu: steif, gut schmierbar, vor Spänen geschützt' },
    { name: 'Stick-Slip', f: 'F_H = μ_H · F_N > F_G = μ_G · F_N', g: 'Haften > Gleiten: Schlitten bleibt hängen und springt los. Abhilfe: Wälzführung, hydrostatisch, Gleitbelag' },
    { name: 'Gleitführungen', f: 'Flach · Prisma (V) · Schwalbenschwanz · Rund', g: 'Schwalbenschwanz: kann nicht abheben, Keilleiste stellt das Spiel nach. V-Führung: stellt sich durch das Gewicht selbst nach' },
    { name: 'Schmierung Gleitführung', f: 'Öl oder Fett über Schmiernuten und -taschen', g: 'Hydrodynamisch: Bewegung baut Ölkeil auf. Hydrostatisch: Pumpe drückt Öl, trägt schon im Stillstand (teuer)' },
    { name: 'Wälzführung', f: 'wenig Reibung · praktisch spielfrei · kein Stick-Slip', g: 'Kugelbüchse, Profilschienenführung. Fett oder Öl. Werkzeugmaschinen, 3D-Drucker' },
    { name: 'Kugelgewindetrieb', f: 'v_f = n · P', g: 'Drehbewegung → Längsbewegung, Rollreibung, hoher Wirkungsgrad, nicht selbsthemmend' },
  ],
  karten: [
    { id: 'grund', title: 'Aufgaben und Stick-Slip', ziel: 'Du nennst die Eigenschaften einer Führung, erklärst Stick-Slip und wählst Gleit- oder Wälzführung.' },
    { id: 'gleit', title: 'Gleitführungen', ziel: 'Du erkennst Führungsformen, beschreibst die Schwalbenschwanzführung und erklärst die Schmierung.', hilfreich: ['grund'] },
    { id: 'waelz', title: 'Wälzführungen und Gewindetrieb', ziel: 'Du kennst Kugelbüchse und Kugelgewindetrieb, ihre Vorteile und Anwendungen und rechnest den Vorschub.', hilfreich: ['grund'] },
  ],
  erkl: ERKL['fuehrungen'],
  aufgaben: AUFGABEN,
};
