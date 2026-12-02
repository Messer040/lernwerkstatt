import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

export const fertigungEn: Kapitel = {
  id: 'fertigung',
  title: 'Production engineering',
  kurz: 'Fertigungstechnik auf Englisch: Verfahren, Halbzeuge, Drehen, Schnittdaten, Aufgaben verstehen',
  formeln: [
    { name: 'spindle speed', f: 'n = v_c · 1000 : (π · d)', g: 'n in 1/min (rpm), v_c in m/min, d in mm' },
    { name: 'feed rate', f: 'v_f = f · n', g: 'v_f in mm/min, f (feed) in mm' },
    { name: 'developed length', f: 'L = a + b + c + … − n · v', g: 'v = compensation value (Ausgleichswert), n = number of bends' },
    { name: 'Match … to …', f: 'Ordne … zu', g: 'Determine = bestimme · Calculate = berechne · Project a working plan = erstelle einen Arbeitsplan' },
    { name: 'working plan', f: 'No. · working process · cutting data · tools', g: 'Nummer · Arbeitsgang · Schnittdaten · Werkzeuge' },
  ],
  karten: [
    { id: 'wortschatz', title: 'Verfahren und Halbzeuge', ziel: 'Du nennst Fertigungsverfahren und Halbzeuge auf Englisch und ordnest sie Bauteilen zu.' },
    { id: 'drehen', title: 'Turning techniques', ziel: 'Du erkennst Plandrehen, Längsdrehen, Abstechen und Innendrehen im Bild und kennst die englischen Namen.' },
    { id: 'daten', title: 'Cutting data und working plan', ziel: 'Du verstehst englische Rechenaufgaben zu Drehzahl und gestreckter Länge und ordnest einen Arbeitsplan.' },
    { id: 'fragen', title: 'Aufgabenstellung verstehen', ziel: 'Du verstehst, was Match, Determine, Calculate und Project verlangen.' },
  ],
  erkl: ERKL['fertigung'],
  aufgaben: AUFGABEN,
};
