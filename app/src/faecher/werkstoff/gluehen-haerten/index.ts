import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN } from './aufgaben';

export const gluehenHaerten: Kapitel = {
  id: 'haerten',
  title: 'Glühen und Härten',
  kurz: 'Glühverfahren, Härtetemperatur, Abschrecken, Härteverzug',
  formeln: [
    { name: 'Härtetemperatur unlegiert', f: 'ϑ<sub>H</sub> ≈ ϑ<sub>GSK</sub> + 40 °C', g: 'FK S. 376 · ϑ<sub>GSK</sub> aus dem Fe-C-Diagramm: Linie G–S (unter 0,8 % C) oder S–K = 723 °C (ab 0,8 % C) · Beispiel 0,4 % C: 788 °C + 40 °C = 828 °C' },
    { name: 'Härtetemperatur aus der Tabelle', f: 'unterer Wert: Wasser · oberer Wert: Öl', g: 'TB S. 168–169, z. B. C45E 820 … 860 °C · legierte Stähle nur nach Tabelle' },
    { name: 'Normalglühen', f: 'knapp über G–S–K, kurz', g: 'grobes Korn → feines Korn («Rückfeinen»)' },
    { name: 'Weichglühen', f: '680 … 750 °C, um P–S–K, mehrere Stunden', g: 'Streifenzementit → körniger Zementit, gut spanbar · auch Pendelglühen' },
    { name: 'Spannungsarm- / Rekristallisationsglühen', f: '550 … 650 °C', g: 'unter P–S–K, Gefüge wandelt nicht um · spannungsarm 1 … 2 h' },
    { name: 'Diffusionsglühen', f: '1050 … 1250 °C, sehr lange', g: 'gleicht Seigerungen im Gussstück aus' },
    { name: 'Härten', f: 'Erwärmen → Halten → Abschrecken → Anlassen', g: 'nur Stähle mit mehr als 0,2 % C · Abschrecken gibt Martensit (hart, spröde)' },
    { name: 'Anlassen nach dem Härten', f: 'FK 200 … 350 °C · TB 100 … 300 °C', g: 'hochlegierte Stähle 500 … 700 °C · Anlassfarben auf blanker Stelle' },
    { name: 'Abschreckwirkung', f: 'Wasser > Emulsion > Öl > Warmbad > Luft', g: 'unlegiert: Wasser (C60U) · niedrig legiert: Öl (50CrMo4) · hochlegiert: Luft (HS6-5-2-5)' },
    { name: 'Kern nicht durchgehärtet', f: 'd<sub>K</sub> = d − 2 · Einhärtetiefe', g: 'TB S. 168: unlegierte Kaltarbeitsstähle 3 … 3,5 mm, durchgehärtet nur bis ⌀ 10 … 15 mm' },
  ],
  karten: [
    { id: 'gluehen', title: 'Glühverfahren', ziel: 'Du nennst die fünf Glühverfahren, ihren Zweck und ihren Temperaturbereich im Fe-C-Diagramm.' },
    { id: 'haerten', title: 'Härten und Härtetemperatur', ziel: 'Du kennst die Arbeitsgänge beim Härten und bestimmst die Härtetemperatur aus dem Fe-C-Diagramm.', hilfreich: ['gluehen'] },
    { id: 'abschrecken', title: 'Abschrecken und Härteverzug', ziel: 'Du wählst das Abschreckmittel und erklärst, wie Härteverzug und Härterisse entstehen.', hilfreich: ['haerten'] },
  ],
  erkl: ERKL['haerten'],
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
