import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

export const gluehenHaerten: Kapitel = {
  id: 'haerten',
  title: 'Glühen und Härten',
  kurz: 'Glühverfahren, Härtetemperatur, Abschrecken, Härteverzug',
  formeln: [
    { name: 'Härtetemperatur unlegiert', f: 'ϑ<sub>H</sub> ≈ ϑ<sub>GSK</sub> + 40 °C', g: 'ϑ<sub>GSK</sub>: Linie GS (unter 0,8 % C) oder SK = 723 °C (ab 0,8 % C)' },
    { name: 'Normalglühen', f: '30 … 50 °C über GSK', g: 'grobes Korn → feines Korn («Rückfeinen»)' },
    { name: 'Weichglühen', f: 'um PSK, ca. 680 … 750 °C', g: 'Zementit kugelig, gut spanbar' },
    { name: 'Spannungsarm- / Rekristallisationsglühen', f: 'ca. 550 … 650 °C', g: 'unter PSK, Gefüge wandelt nicht um' },
    { name: 'Diffusionsglühen', f: 'ca. 1050 … 1250 °C', g: 'lange Dauer, gleicht Seigerungen aus' },
    { name: 'Härten', f: 'Erwärmen → Halten → Abschrecken → Anlassen', g: 'Abschrecken gibt Martensit (hart, spröde)' },
    { name: 'Abschreckwirkung', f: 'Wasser > Emulsion > Öl > Warmbad > Luft', g: 'unlegiert: Wasser · legiert: milder' },
  ],
  karten: [
    { id: 'gluehen', title: 'Glühverfahren', ziel: 'Du nennst die fünf Glühverfahren, ihren Zweck und ihren Temperaturbereich im Fe-C-Diagramm.' },
    { id: 'haerten', title: 'Härten und Härtetemperatur', ziel: 'Du kennst die Arbeitsgänge beim Härten und bestimmst die Härtetemperatur aus dem Fe-C-Diagramm.', hilfreich: ['gluehen'] },
    { id: 'abschrecken', title: 'Abschrecken und Härteverzug', ziel: 'Du wählst das Abschreckmittel und erklärst, wie Härteverzug und Härterisse entstehen.', hilfreich: ['haerten'] },
  ],
  erkl: ERKL['haerten'],
  aufgaben: AUFGABEN,
};
