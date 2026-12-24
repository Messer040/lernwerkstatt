import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';

export const passungen: Kapitel = {
  id: 'passungen',
  title: 'Masstoleranzen und Passungen',
  kurz: 'Abmasse, Grenzmasse, ISO-Toleranzen, Spiel und Übermass, Passtoleranz, Passungsauswahl, Allgemeintoleranz, Massketten',
  formeln: [
    { name: 'Grenzmass', f: 'G<sub>o</sub> = N + es (ES) &nbsp;·&nbsp; G<sub>u</sub> = N + ei (EI)', g: 'N = Nennmass, G_o = Höchstmass, G_u = Mindestmass, Abmasse mit Vorzeichen. Index B = Bohrung, W = Welle (G_oB, G_uW)' },
    { name: 'Masstoleranz', f: 'T<sub>B</sub> = ES − EI &nbsp;·&nbsp; T<sub>W</sub> = es − ei &nbsp;·&nbsp; T = G<sub>o</sub> − G<sub>u</sub>', g: 'T ist ein Betrag ohne Vorzeichen' },
    { name: 'Einheiten', f: '1 mm = 1000 µm', g: 'ISO-Tabellen zeigen Abmasse in µm, die Zeichnung in mm' },
    { name: 'Höchstspiel', f: 'P<sub>SH</sub> = G<sub>oB</sub> − G<sub>uW</sub> = ES − ei', g: 'grösste Bohrung minus kleinste Welle (früher: Grösstspiel)' },
    { name: 'Mindestspiel', f: 'P<sub>SM</sub> = G<sub>uB</sub> − G<sub>oW</sub> = EI − es', g: 'kleinste Bohrung minus grösste Welle (früher: Kleinstspiel)' },
    { name: 'Übermass', f: 'P<sub>ÜH</sub> = G<sub>uB</sub> − G<sub>oW</sub> &nbsp;·&nbsp; P<sub>ÜM</sub> = G<sub>oB</sub> − G<sub>uW</sub>', g: 'Höchst- und Mindestübermass bei der Übermasspassung (in der Schule auch «Presspassung»). Immer Bohrung − Welle: Übermass ist negativ' },
    { name: 'Passtoleranz', f: 'P<sub>T</sub> = T<sub>B</sub> + T<sub>W</sub>', g: 'Spielpassung: P_SH − P_SM. Übermasspassung: Betrag P_ÜH − Betrag P_ÜM. Übergangspassung: P_SH + Betrag P_ÜH' },
    { name: 'Toleranzklasse', f: '⌀30 H7', g: '30 = Nennmass, H = Grundabmass (Lage des Toleranzfelds; gross: Bohrung, klein: Welle), 7 = Grundtoleranzgrad IT7' },
    { name: 'Grundtoleranz', f: 'IT = k · i &nbsp;·&nbsp; i = 0,45 · ∛D + 0,001 · D &nbsp;·&nbsp; D = √(D<sub>1</sub> · D<sub>2</sub>)', g: 'i in µm, D in mm (geometrisches Mittel des Nennmassbereichs). k: IT6 = 10, IT7 = 16, IT8 = 25, IT9 = 40. Gilt bis 500 mm' },
    { name: 'Masskette', f: 'T<sub>x</sub> = T<sub>1</sub> + T<sub>2</sub> + …', g: 'Die Toleranz des Schlussmasses ist die Summe der Einzeltoleranzen' },
  ],
  karten: [
    { id: 'begriffe', title: 'Abmasse und Grenzmasse', ziel: 'Du liest Nennmass und Abmasse und rechnest Höchstmass, Mindestmass und Masstoleranz.' },
    { id: 'beurteilen', title: 'Istmass beurteilen', ziel: 'Du entscheidest gut, Nacharbeit oder Ausschuss und kennst die Grenzlehren.', hilfreich: ['begriffe'] },
    { id: 'iso', title: 'ISO-Toleranzsystem', ziel: 'Du liest Toleranzklassen wie H7 oder g6 und findest die Abmasse in der Tabelle.', hilfreich: ['begriffe'] },
    { id: 'passung', title: 'Passungen', ziel: 'Du rechnest Spiel und Übermass, erkennst die Passungsart und wählst eine Passung für die Funktion.', hilfreich: ['iso'] },
    { id: 'ketten', title: 'Allgemeintoleranz und Massketten', ziel: 'Du liest Allgemeintoleranzen ab und rechnest Toleranzen in Massketten.', hilfreich: ['begriffe'] },
    { id: 'klausur', title: 'Probeklausur Passungen (30 P)', ziel: 'Du schlägst Abmasse nach, beurteilst Istmasse, rechnest Spiel und Übermass und wählst die Passung für die Funktion.', hilfreich: ['begriffe', 'iso', 'passung'] },
  ],
  erkl: ERKL['passungen'],
  aufgaben: [...AUFGABEN, ...KLAUSUR, ...ABWECHSLUNG],
};
