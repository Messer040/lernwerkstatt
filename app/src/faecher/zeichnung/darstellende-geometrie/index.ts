// Kapitel «Darstellende Geometrie» (S5, 22.12.2026). Quelle: TopDesign Kap. 14–15.
import type { Kapitel } from '../../../core/types';
import * as k14 from './kap14';
import * as k15 from './kap15';

export const darstellendeGeometrie: Kapitel = {
  id: 'geometrie',
  title: 'Darstellende Geometrie',
  kurz: 'Punkt, Gerade, wahre Länge, Schnitte, Durchdringung, Abwicklung',
  formeln: [...k14.FORMELN, ...k15.FORMELN],
  karten: [...k14.KARTEN, ...k15.KARTEN],
  erkl: { ...k14.ERKL },
  begriffe: [...k14.BEGRIFFE, ...k15.BEGRIFFE],
  aufgaben: [...k14.AUFGABEN, ...k15.AUFGABEN],
};
