import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN } from './aufgaben';

export const vergueten: Kapitel = {
  id: 'vergueten',
  title: 'Vergüten und Oberflächenhärten',
  kurz: 'Vergütungsschaubild, Härtetabelle, Randschicht, Einsatzhärten, Nitrieren',
  formeln: [
    { name: 'Vergüten', f: 'Härten + Anlassen bei FK 500 … 700 °C (TB 400 … 650 °C)', g: 'hohe Festigkeit und grosse Zähigkeit · hart vergütet: tiefer, zäh vergütet: höher angelassen' },
    { name: 'Härten mit Anlassen', f: 'Anlassen bei FK 200 … 350 °C (TB 100 … 300 °C)', g: 'grosse Härte bleibt' },
    { name: 'Vergütungsschaubild', f: 'höher anlassen: R<sub>m</sub> ↓, R<sub>e</sub> ↓, A ↑', g: 'Beispiel FK S. 379: C45E bei 550 °C: R<sub>m</sub> = 730 N/mm², R<sub>e</sub> = 390 N/mm², A = 16 %' },
    { name: 'Kraft bis zum Fliessen', f: 'F = R<sub>e</sub> · S · S = π · d² : 4', g: 'F in N, R<sub>e</sub> in N/mm², S in mm²' },
    { name: 'Randschichthärten', f: 'Rand rasch erwärmen → sofort abschrecken', g: 'Flamme, Induktion, Laser · Stähle wie C45E, 42CrMo4 · Tiefe über Vorschub bzw. Frequenz' },
    { name: 'Einsatzhärten', f: 'Aufkohlen (880 … 980 °C) → Härten → Anlassen (150 … 200 °C)', g: 'Einsatzstahl 0,1 … 0,2 % C, Rand danach 0,6 … 0,8 % C · Pulver, Salzbad, Gas' },
    { name: 'Nitrieren', f: 'Gas 500 … 520 °C · Salzbad 560 … 580 °C', g: 'harte Nitride bis 1200 HV, ohne Abschrecken · Härte bleibt bis ca. 500 °C · vorher anlassen ≥ ϑ<sub>N</sub> + 50 °C (TB S. 170)' },
    { name: 'Zeichnungsangabe (NA S. 325)', f: 'SHD · CHD · CD · NHD · CLT', g: 'Randschicht-, Einsatzhärtungs-, Aufkohlungs-, Nitrier-Härtetiefe, Verbindungsschicht' },
  ],
  karten: [
    { id: 'vergueten', title: 'Vergüten', ziel: 'Du erklärst Ziel und Ablauf des Vergütens und den Unterschied zum Härten.' },
    { id: 'schaubild', title: 'Vergütungsschaubild', ziel: 'Du liest R_m, R_e und A bei einer Anlasstemperatur ab und wählst die Anlasstemperatur für eine Anforderung.', hilfreich: ['vergueten'] },
    { id: 'tabelle', title: 'Härtebedingungen aus der Tabelle', ziel: 'Du ermittelst Härtetemperatur, Abschreckmittel und Anlasstemperatur für einen Werkzeugstahl.' },
    { id: 'rand', title: 'Randschicht, Einsatzhärten, Nitrieren', ziel: 'Du unterscheidest die Verfahren zum Härten der Oberfläche und wählst das passende.' },
  ],
  erkl: ERKL['vergueten'],
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
