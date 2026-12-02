import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

export const passungen: Kapitel = {
  id: 'passungen',
  title: 'Masstoleranzen und Passungen',
  kurz: 'Abmasse, Grenzmasse, ISO-Toleranzen, Spiel und Übermass, Allgemeintoleranz, Massketten',
  formeln: [
    { name: 'Grenzmass', f: 'G<sub>o</sub> = N + es (ES) &nbsp;·&nbsp; G<sub>u</sub> = N + ei (EI)', g: 'N = Nennmass, G_o = Höchstmass, G_u = Mindestmass, Abmasse mit Vorzeichen, alles in mm' },
    { name: 'Masstoleranz', f: 'T = G<sub>o</sub> − G<sub>u</sub> = ES − EI (Bohrung) = es − ei (Welle)', g: 'T ist immer positiv' },
    { name: 'Einheiten', f: '1 mm = 1000 µm', g: 'ISO-Tabellen zeigen Abmasse in µm, die Zeichnung in mm' },
    { name: 'Grösstspiel', f: 'S<sub>max</sub> = ES − ei', g: 'grösste Bohrung minus kleinste Welle' },
    { name: 'Kleinstspiel', f: 'S<sub>min</sub> = EI − es', g: 'kleinste Bohrung minus grösste Welle; negativ = Übermass' },
    { name: 'Übermass', f: 'Ü<sub>max</sub> = es − EI &nbsp;·&nbsp; Ü<sub>min</sub> = ei − ES', g: 'Welle minus Bohrung' },
    { name: 'Toleranzklasse', f: '⌀30 H7', g: '30 = Nennmass, H = Lage des Toleranzfelds (gross: Bohrung, klein: Welle), 7 = Toleranzgrad IT7' },
    { name: 'Masskette', f: 'T<sub>x</sub> = T<sub>1</sub> + T<sub>2</sub> + …', g: 'Die Toleranz des Schlussmasses ist die Summe der Einzeltoleranzen' },
  ],
  karten: [
    { id: 'begriffe', title: 'Abmasse und Grenzmasse', ziel: 'Du liest Nennmass und Abmasse und rechnest Höchstmass, Mindestmass und Masstoleranz.' },
    { id: 'beurteilen', title: 'Istmass beurteilen', ziel: 'Du entscheidest gut, Nacharbeit oder Ausschuss und kennst die Grenzlehren.', hilfreich: ['begriffe'] },
    { id: 'iso', title: 'ISO-Toleranzsystem', ziel: 'Du liest Toleranzklassen wie H7 oder g6 und findest die Abmasse in der Tabelle.', hilfreich: ['begriffe'] },
    { id: 'passung', title: 'Passungen', ziel: 'Du rechnest Spiel und Übermass, erkennst die Passungsart und wählst eine Passung für die Funktion.', hilfreich: ['iso'] },
    { id: 'ketten', title: 'Allgemeintoleranz und Massketten', ziel: 'Du liest Allgemeintoleranzen ab und rechnest Toleranzen in Massketten.', hilfreich: ['begriffe'] },
  ],
  erkl: ERKL['passungen'],
  aufgaben: AUFGABEN,
};
