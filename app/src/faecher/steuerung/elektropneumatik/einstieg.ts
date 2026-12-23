// Karte «Selbsthaltung verdrahten»: Musteraufgabe. Anleitung: docs/SCHALTPLAN.md. Referenz: FK S. 590 Bild 2, RB S. 112 Bild 3, TB S. 447.
import { task, type Task } from '../../../core/types';
import { schaltplan, zustandsbild, type PlanDef } from '../schaltung/plan';

/** Monostabiles 5/2-Magnetventil mit Selbsthaltung, Endlage –BG2 löscht. */
export const selbsthaltung: PlanDef = {
  hoehe: 640,
  teile: [
    { t: 'zyl', n: '–MM1', x: 130, y: 50, bg: ['–BG1', '–BG2'] },
    { t: 'ventil', n: '–QM1', x: 130, y: 160, art: '5/2', links: 'magnet', rechts: 'feder', mb: ['–MB1'] },
    { t: 'quelle', x: 130, x2: 230, y: 250 },
    { t: 'netz', x: 90, x2: 560, yo: 310, yu: 610, pfade: [170, 300, 430] },
    { t: 'kontakt', n: '–SF1', x: 170, y: 335, art: 's' },
    { t: 'kontakt', n: '–BG2', x: 170, y: 430, art: 'o', bet: 'sensor' },
    { t: 'last', n: '–KF1', x: 170, y: 525, art: 'relais' },
    { t: 'kontakt', n: '–KF1', id: 'KF1a', x: 300, y: 335, art: 's', bet: 'relais', nr: ['13', '14'] },
    { t: 'kontakt', n: '–KF1', id: 'KF1b', x: 430, y: 335, art: 's', bet: 'relais', nr: ['23', '24'] },
    { t: 'last', n: '–MB1', x: 430, y: 525, art: 'magnet' },
  ],
  fest: ['P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B', '–SF1.o > +', '–KF1.u > -', '–MB1.u > -'],
  soll: [
    ['–SF1.u > –BG2.o', 'Der Taster setzt das Relais. Der Öffner –BG2 liegt in Reihe und kann immer ausschalten.'],
    ['–BG2.u > –KF1.o', 'Strom fliesst durch die Spule –KF1.'],
    ['KF1a.o > +', 'Der Haltekontakt braucht 24 V.'],
    ['KF1a.u > –SF1.u', 'Der Haltekontakt liegt parallel zum Taster. Er hält das Relais nach dem Loslassen.'],
    ['KF1b.o > +', 'Der zweite Schliesser schaltet den Magneten.'],
    ['KF1b.u > –MB1.o', 'Zieht –KF1 an, bekommt der Magnet –MB1 Strom.'],
  ],
  faelle: [{ schritte: [{ tippe: ['–SF1'], weg: { '–MM1': [0, 1, 0] } }, { dann: { '–KF1': 0, '–MM1': 0 } }] }],
};

export const EINSTIEG: Task[] = [
  task({
    id: 'ep1', karte: 'haltung', stufe: 2, familie: 'bild', src: 'nach Fachkunde Metall S. 590',
    title: 'Selbsthaltung mit Endlage',
    gen: () => ({}),
    text: () => 'Du tippst kurz auf –SF1. Der Zylinder soll <b>ganz ausfahren und dann selbständig zurückfahren</b>. –BG2 meldet: ganz ausgefahren. –BG1 brauchst du hier nicht. Das Ventil hat eine Rückstellfeder. Darum muss das Relais –KF1 das Signal speichern. Verdrahte den Stromlaufplan.',
    asks: () => [schaltplan(selbsthaltung)],
    tipps: () => ['Was passiert, wenn du –SF1 loslässt? Der Zylinder ist dann erst unterwegs.', 'Ein Schliesser von –KF1 liegt parallel zu –SF1.', 'Der Öffner –BG2 liegt in Reihe vor der Spule. Er löscht die Selbsthaltung.'],
    loesung: () => ['–SF1 und –BG2 (Öffner) in Reihe vor die Spule –KF1.', 'Schliesser 13–14 parallel zu –SF1: Das Relais hält sich selbst.', 'Schliesser 23–24 schaltet den Magneten –MB1. Der Zylinder fährt aus.', 'In der vorderen Endlage öffnet –BG2. Das Relais fällt ab, die Feder schaltet –QM1 zurück, der Zylinder fährt ein.'],
    loesungsbild: () => zustandsbild(selbsthaltung, [], { titel: 'Fertiger Plan in Grundstellung' }),
  }),
];
