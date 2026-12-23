import type { Kapitel } from '../../../core/types';
import { WELLE_BEGRIFFE, WELLE_FORMELN, WELLE_KARTE, WELLE_TASKS } from './welle';
import { RAEDER_BEGRIFFE, RAEDER_FORMELN, RAEDER_KARTE, RAEDER_TASKS } from './raeder';
import { VORRICHTUNG_BEGRIFFE, VORRICHTUNG_FORMELN, VORRICHTUNG_KARTE, VORRICHTUNG_TASKS } from './vorrichtung';
import { EINZELTEILE_BEGRIFFE, EINZELTEILE_FORMELN, EINZELTEILE_KARTE, EINZELTEILE_TASKS } from './einzelteile';
import { GUSS_BEGRIFFE, GUSS_FORMELN, GUSS_KARTE, GUSS_TASKS } from './guss';
import { SCHWEISSEN_BEGRIFFE, SCHWEISSEN_FORMELN, SCHWEISSEN_KARTE, SCHWEISSEN_TASKS } from './schweissen';
import { KUNSTSTOFF_BEGRIFFE, KUNSTSTOFF_FORMELN, KUNSTSTOFF_KARTE, KUNSTSTOFF_TASKS } from './kunststoff';
import { GRUPPEN_BEGRIFFE, GRUPPEN_FORMELN, GRUPPEN_KARTE, GRUPPEN_TASKS } from './gruppen';

// Kapitel «Musterzeichnungen» (23.12.2026) nach den Zeichnungsbeispielen im Normen-Auszug 2022, Kap. 8 (S. 521–567).
export const musterzeichnungen: Kapitel = {
  id: 'muster',
  title: 'Musterzeichnungen',
  kurz: 'Ganze Zeichnungen wie im Normen-Auszug Kap. 8: Welle, Zahnräder, Vorrichtung, Gussteil, Schweissgruppe, Kunststoffteil, Getriebe',
  formeln: [...WELLE_FORMELN, ...RAEDER_FORMELN, ...VORRICHTUNG_FORMELN, ...EINZELTEILE_FORMELN, ...GUSS_FORMELN, ...SCHWEISSEN_FORMELN, ...KUNSTSTOFF_FORMELN, ...GRUPPEN_FORMELN],
  karten: [WELLE_KARTE, RAEDER_KARTE, VORRICHTUNG_KARTE, EINZELTEILE_KARTE, GUSS_KARTE, SCHWEISSEN_KARTE, KUNSTSTOFF_KARTE, GRUPPEN_KARTE],
  begriffe: [...WELLE_BEGRIFFE, ...RAEDER_BEGRIFFE, ...VORRICHTUNG_BEGRIFFE, ...EINZELTEILE_BEGRIFFE, ...GUSS_BEGRIFFE, ...SCHWEISSEN_BEGRIFFE, ...KUNSTSTOFF_BEGRIFFE, ...GRUPPEN_BEGRIFFE],
  erkl: {
    lesen: [
      'Schwarz: die Zeichnung wie auf dem Blatt, breite und schmale Linien.',
      'Blau: Masszahlen, Nummern und gesuchte Werte («?»).',
      'Oranger Rahmen: das Feld oder Element, nach dem gefragt ist.',
    ],
    alltag: 'Wie ein Bauplan: Jedes Blatt sagt, was das Teil ist, woraus es ist und wie genau es sein muss.',
    falle: 'Nicht jede Zahl ist ein Fertigungsmass. Masse in Klammern sind Hilfsmasse.',
    test: 'Zuerst Schriftfeld, dann Ansichten und Schnitte, dann Bezüge, zuletzt Masse und Toleranzen.',
  },
  aufgaben: [...WELLE_TASKS, ...RAEDER_TASKS, ...VORRICHTUNG_TASKS, ...EINZELTEILE_TASKS, ...GUSS_TASKS, ...SCHWEISSEN_TASKS, ...KUNSTSTOFF_TASKS, ...GRUPPEN_TASKS],
};
