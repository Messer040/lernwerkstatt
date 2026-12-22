// Kapitel «Darstellende Geometrie» (S5, 22.12.2026). Quelle: TopDesign Kap. 14–15.
import type { Kapitel } from '../../../core/types';
import * as k14 from './kap14';
import * as k14b from './kap14b';
import * as k15 from './kap15';
import * as k15b from './kap15b';
import { KLAUSUR } from './klausur';

export const darstellendeGeometrie: Kapitel = {
  id: 'geometrie',
  title: 'Darstellende Geometrie',
  kurz: 'Punkt, Gerade, wahre Länge, Schnitte, Durchdringung, Abwicklung',
  formeln: [...k14.FORMELN, ...k14b.FORMELN, ...k15.FORMELN, ...k15b.FORMELN],
  karten: [...k14.KARTEN, ...k14b.KARTEN, ...k15.KARTEN, ...k15b.KARTEN,
    { id: 'klausur', title: 'Probeklausur Darstellende Geometrie (30 P)', ziel: 'Du bestimmst wahre Längen und Flächen, findest Durchstosspunkte und erkennst Schnitte, Durchdringungen und Abwicklungen.', hilfreich: ['zylinderschnitt', 'zylinder-mantel', 'wahr', 'durchstoss', 'kegelschnitt', 'kegelabwicklung'] }],
  erkl: { ...k14.ERKL },
  begriffe: [...k14.BEGRIFFE, ...k14b.BEGRIFFE, ...k15.BEGRIFFE, ...k15b.BEGRIFFE],
  aufgaben: [...k14.AUFGABEN, ...k14b.AUFGABEN, ...k15.AUFGABEN, ...k15b.AUFGABEN, ...KLAUSUR],
};
