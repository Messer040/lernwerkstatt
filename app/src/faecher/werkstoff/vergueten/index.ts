import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

export const vergueten: Kapitel = {
  id: 'vergueten',
  title: 'Vergüten und Oberflächenhärten',
  kurz: 'Vergütungsschaubild, Härtetabelle, Randschicht, Einsatzhärten, Nitrieren',
  formeln: [
    { name: 'Vergüten', f: 'Härten + Anlassen bei ca. 450 … 700 °C', g: 'hohe Festigkeit, hohe Streckgrenze, genug Zähigkeit' },
    { name: 'Härten mit Anlassen', f: 'Anlassen bei ca. 100 … 300 °C', g: 'grosse Härte bleibt' },
    { name: 'Vergütungsschaubild', f: 'höher anlassen: R<sub>m</sub> ↓, R<sub>e</sub> ↓, A ↑', g: 'R<sub>m</sub> Zugfestigkeit, R<sub>e</sub> Streckgrenze in N/mm², A Bruchdehnung in %' },
    { name: 'Kraft bis zum Fliessen', f: 'F = R<sub>e</sub> · S · S = π · d² : 4', g: 'F in N, R<sub>e</sub> in N/mm², S in mm²' },
    { name: 'Randschichthärten', f: 'Rand rasch erwärmen → sofort abschrecken', g: 'Flamme, Induktion, Warmbad' },
    { name: 'Einsatzhärten', f: 'Aufkohlen → Härten → Anlassen', g: 'Einsatzstahl 0,1 … 0,2 % C · Pulver, Salzbad, Gas' },
    { name: 'Nitrieren', f: 'Stickstoff → harte Nitride, ohne Abschrecken', g: 'Härte bleibt bis ca. 500 °C' },
  ],
  karten: [
    { id: 'vergueten', title: 'Vergüten', ziel: 'Du erklärst Ziel und Ablauf des Vergütens und den Unterschied zum Härten.' },
    { id: 'schaubild', title: 'Vergütungsschaubild', ziel: 'Du liest R_m, R_e und A bei einer Anlasstemperatur ab und wählst die Anlasstemperatur für eine Anforderung.', hilfreich: ['vergueten'] },
    { id: 'tabelle', title: 'Härtebedingungen aus der Tabelle', ziel: 'Du ermittelst Härtetemperatur, Abschreckmittel und Anlasstemperatur für einen Werkzeugstahl.' },
    { id: 'rand', title: 'Randschicht, Einsatzhärten, Nitrieren', ziel: 'Du unterscheidest die Verfahren zum Härten der Oberfläche und wählst das passende.' },
  ],
  erkl: ERKL['vergueten'],
  aufgaben: AUFGABEN,
};
