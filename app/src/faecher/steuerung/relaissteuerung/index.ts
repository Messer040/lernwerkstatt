// Kapitel «Relais- und Schützsteuerungen» (23.12.2026). Quellen: Automatiker-Lehrgang (Swissmem) S. 83–97, Tabellenbuch Metall S. 432, 446–447, Fachkunde Metall S. 481, 502.
// Verwandt (nicht doppelt): elektropneumatik (gleiches Werkzeug mit Zylindern), elektro/relais (Spule rechnen), logik (Funktionstabellen).
import type { Kapitel, Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { AUFGABEN as GRUND } from './grund';
import { AUFGABEN as VERRIEGELN } from './verriegeln';
import { AUFGABEN as ZEIT } from './zeit';
import { AUFGABEN as MOTOR } from './motor';

const aufgaben: Task[] = [...GRUND, ...VERRIEGELN, ...ZEIT, ...MOTOR];

export const relaissteuerung: Kapitel = {
  id: 'relaissteuerung',
  title: 'Relais- und Schützsteuerungen',
  kurz: 'Leuchten und Motoren mit Relais steuern: UND/ODER/NICHT, Selbsthaltung, Verriegelung, Zeitrelais, Prüfprotokoll, Direktanlauf eines Drehstrommotors',
  formeln: [
    { name: 'UND mit Relais', f: 'P1 = S1 ∧ S2', g: 'Schliesser in Reihe (Serieschaltung) vor der Spule' },
    { name: 'ODER mit Relais', f: 'P1 = S1 ∨ S2', g: 'Schliesser parallel vor der Spule' },
    { name: 'NICHT mit Relais', f: 'P1 = <span style="text-decoration:overline">S1</span>', g: 'Öffner: am Taster oder am Relaiskontakt' },
    { name: 'Anzugverzögerung', f: eq('t_A = t_E − t_V'), g: 't_E = Signal ein, t_V = eingestellte Zeit, t_A = Kontakt geschlossen. Ist t_E kleiner als t_V: kein Anzug' },
    { name: 'Abfallverzögerung', f: eq('t_A = t_E + t_V'), g: 'Pause kürzer als t_V: Das Relais fällt nicht ab' },
    { name: 'Anlaufstrom beim Direktanlauf', f: eq('I_A = 6 · I_N'), g: 'Richtwert. I_N = Bemessungsstrom vom Leistungsschild in A. Über 60 A nicht direkt einschalten (Fachkunde)' },
    { name: 'Bemessungsstrom Drehstrommotor', f: eq('I_N = P_2 : (√3 · U · η · cos φ)'), g: 'P_2 in W, U = 400 V' },
  ],
  karten: [
    { id: 'grund', title: 'UND, ODER, NICHT mit Relais', ziel: 'Du baust aus einer Gleichung einen Stromlaufplan mit Relais und Leuchte und liest die Gleichung aus einem Plan.' },
    { id: 'haltung', title: 'Tippen, Dauerkontakt, Selbsthaltung', ziel: 'Du unterscheidest Tippbetrieb, Dauerkontakt und Selbsthaltung und bedienst eine Anlage von zwei Stellen aus.', hilfreich: ['grund'] },
    { id: 'verriegeln', title: 'Verriegeln, umschalten, prüfen', ziel: 'Du sperrst zwei Relais gegenseitig, schaltest direkt um und füllst ein Prüfprotokoll aus.', hilfreich: ['haltung'] },
    { id: 'zeit', title: 'Zeitrelais und Funktionsdiagramm', ziel: 'Du wählst Anzug- oder Abfallverzögerung, zeichnest das Funktionsdiagramm und baust ein Zeitlicht.', hilfreich: ['haltung'] },
    { id: 'motor', title: 'Schütz und Drehstrommotor', ziel: 'Du liest Haupt- und Steuerstromkreis beim Direktanlauf, rechnest den Anlaufstrom und grenzt Störungen ein.', hilfreich: ['haltung', 'verriegeln'] },
  ],
  erkl: {
    lesen: ['Oben +24 V, unten 0 V. Jeder Strompfad geht senkrecht.', 'Spule und Kontakte eines Relais haben den gleichen Namen. –KF1 = Relais, –QA1 = Schütz.', '<span class="cV">Orange</span> = an 24 V. Kreis mit Kreuz = Leuchte.', 'Im Automatiker-Lehrgang: –S1, –K1, –P1 statt –SF1, –KF1, –PF1.'],
    alltag: 'Ein Relais ist wie ein Kollege am Schalter: Du gibst ihm mit wenig Kraft ein Zeichen, er schaltet die grosse Last. Mit Selbsthaltung merkt er sich dein Zeichen.',
    falle: 'Öffner und Schliesser verwechseln oder den Sperrkontakt vom eigenen statt vom anderen Relais nehmen.',
    test: 'Spiele jeden Plan durch: in Ruhe, gedrückt, losgelassen, AUS. Erst danach antworten.',
  },
  aufgaben,
};
