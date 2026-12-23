// Karte «Selbst verdrahten» (nv9–nv12). Anleitung: docs/SCHALTPLAN.md. Referenz: Automatiker-Lehrgang s109-1 (Speicher, Störung), TB S. 447.
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { mischen } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { schaltplan, zustandsbild, type PlanDef } from '../schaltung/plan';
import type { Schritt } from '../schaltung/sim';
import { blatt2 } from './bilder';
import type { Defekt } from './anlage';

/** Niveauspeicher: –BL2 oben startet, –BL1 unten stoppt. */
export const speicher: PlanDef = {
  hoehe: 420,
  teile: [
    { t: 'netz', x: 90, x2: 590, yo: 50, yu: 390, pfade: [180, 330, 500] },
    { t: 'kontakt', n: '–BL1', x: 180, y: 80, art: 's', bet: 'rolle' },
    { t: 'kontakt', n: '–BL2', x: 180, y: 185, art: 's', bet: 'rolle' },
    { t: 'last', n: '–KF2', x: 180, y: 300, art: 'relais' },
    { t: 'kontakt', n: '–KF2', id: 'KF2a', x: 330, y: 185, art: 's', bet: 'relais', nr: ['13', '14'] },
    { t: 'kontakt', n: '–KF2', id: 'KF2b', x: 500, y: 185, art: 's', bet: 'relais', nr: ['23', '24'] },
    { t: 'last', n: '–QA1', x: 500, y: 300, art: 'relais' },
  ],
  fest: ['–BL1.o > +', '–KF2.u > -', '–QA1.u > -'],
  soll: [
    ['–BL1.u > –BL2.o', '–BL1 liegt in Reihe vor allem: Ist der Tank leer, ist der Pfad immer offen.'],
    ['–BL2.u > –KF2.o', 'Erreicht der Pegel –BL2, zieht –KF2 an.'],
    ['KF2a.o > –BL1.u', 'Der Haltekontakt beginnt nach –BL1. So kann –BL1 ihn löschen.'],
    ['KF2a.u > –KF2.o', 'Der Haltekontakt überbrückt –BL2. Sinkt der Pegel unter –BL2, läuft die Pumpe weiter.'],
    ['KF2b.o > +', 'Der zweite Schliesser schaltet das Schütz.'],
    ['KF2b.u > –QA1.o', 'Zieht –KF2 an, bekommt –QA1 Strom. Die Pumpe läuft.'],
  ],
  faelle: [
    { name: 'Tank füllt und leert sich', schritte: [{ druecke: ['–BL1'], dann: { '–QA1': 0 } }, { druecke: ['–BL2'], dann: { '–QA1': 1 } }, { los: ['–BL2'], dann: { '–QA1': 1 } }, { los: ['–BL1'], dann: { '–QA1': 0 } }, { druecke: ['–BL1'], dann: { '–QA1': 0 } }] },
    { name: '–BL1 meldet nicht', schritte: [{ druecke: ['–BL2'], dann: { '–QA1': 0 } }] },
  ],
};

/** Steuerung ein/aus mit Motorschutz und Störmeldung. */
export const freigabe: PlanDef = {
  hoehe: 540,
  teile: [
    { t: 'netz', x: 90, x2: 590, yo: 50, yu: 510, pfade: [190, 340, 500] },
    { t: 'kontakt', n: '–FC1', id: 'FC1a', x: 190, y: 80, art: 's', bet: 'relais', nr: ['13', '14'] },
    { t: 'kontakt', n: '–SF1', x: 190, y: 180, art: 'o' },
    { t: 'kontakt', n: '–SF2', x: 190, y: 295, art: 's' },
    { t: 'last', n: '–KF1', x: 190, y: 415, art: 'relais' },
    { t: 'kontakt', n: '–KF1', id: 'KF1a', x: 340, y: 295, art: 's', bet: 'relais', nr: ['13', '14'] },
    { t: 'kontakt', n: '–FC1', id: 'FC1b', x: 500, y: 180, art: 'o', bet: 'relais', nr: ['21', '22'] },
    { t: 'last', n: '–PF2', x: 500, y: 415, art: 'leuchte' },
  ],
  fest: ['FC1a.o > +', '–KF1.u > -', '–PF2.u > -', '–SF2.u > –KF1.o'],
  soll: [
    ['FC1a.u > –SF1.o', 'Der Schliesser des Motorschutzschalters liegt zuoberst. Löst er aus, ist die ganze Steuerung aus.'],
    ['–SF1.u > –SF2.o', 'AUS (Öffner) liegt in Reihe zu EIN.'],
    ['KF1a.o > –SF1.u', 'Der Haltekontakt beginnt nach AUS. Sonst liesse sich die Steuerung nicht abschalten.'],
    ['KF1a.u > –KF1.o', 'Der Haltekontakt liegt parallel zu EIN.'],
    ['FC1b.o > +', 'Die Meldung braucht 24 V direkt von der Schiene.'],
    ['FC1b.u > –PF2.o', 'Der Öffner ist zu, wenn der Motorschutzschalter aus oder ausgelöst ist. Dann leuchtet –PF2.'],
  ],
  faelle: [
    { name: 'Normal', schritte: [{ druecke: ['–FC1'], dann: { '–KF1': 0, '–PF2': 0 } }, { tippe: ['–SF2'], dann: { '–KF1': 1, '–PF2': 0 } }, { tippe: ['–SF1'], dann: { '–KF1': 0 } }] },
    { name: 'Motorschutz löst aus', schritte: [{ druecke: ['–FC1'] }, { tippe: ['–SF2'], dann: { '–KF1': 1 } }, { los: ['–FC1'], dann: { '–KF1': 0, '–PF2': 1 } }, { druecke: ['–FC1'], dann: { '–KF1': 0, '–PF2': 0 } }] },
    { name: 'AUS gehalten', schritte: [{ druecke: ['–FC1', '–SF1'] }, { druecke: ['–SF2'], dann: { '–KF1': 0 } }] },
    { name: 'Motorschutz aus', schritte: [{ druecke: ['–SF2'], dann: { '–KF1': 0, '–PF2': 1 } }] },
  ],
};

/** Umgekehrt: Frischtank füllen. Beide Schwimmer als Öffner. */
const ART = (falsch: string) => [{ id: 's', label: 'Schliesser', aendert: { art: 's' }, msg: falsch }, { id: 'o', label: 'Öffner', aendert: { art: 'o' } }];
export const fuellen: PlanDef = {
  hoehe: 420,
  teile: [
    { t: 'netz', x: 90, x2: 500, yo: 50, yu: 390, pfade: [200, 380] },
    { t: 'kontakt', n: '–BL2', x: 200, y: 80, art: 'o', bet: 'rolle' },
    { t: 'kontakt', n: '–BL1', x: 200, y: 185, art: 'o', bet: 'rolle' },
    { t: 'last', n: '–QA1', x: 200, y: 300, art: 'relais' },
    { t: 'kontakt', n: '–QA1', id: 'QA1a', x: 380, y: 185, art: 's', bet: 'relais', nr: ['13', '14'] },
  ],
  fest: ['–BL2.o > +', '–QA1.u > -'],
  soll: [
    ['–BL2.u > –BL1.o', '–BL2 (oben) liegt zuoberst in Reihe. Er schaltet die Pumpe ab, wenn der Tank voll ist.'],
    ['–BL1.u > –QA1.o', '–BL1 (unten) startet: Fällt der Pegel unter –BL1, geht der Öffner zu.'],
    ['QA1a.o > –BL2.u', 'Der Haltekontakt beginnt nach –BL2, damit «voll» ihn löscht.'],
    ['QA1a.u > –QA1.o', 'Der Haltekontakt überbrückt –BL1. Steigt der Pegel über –BL1, läuft die Pumpe weiter.'],
  ],
  plaetze: [
    { teil: '–BL2', name: 'Schwimmer oben –BL2', richtig: 'o', optionen: ART('Ein Schliesser wäre erst zu, wenn der Tank voll ist. Die Pumpe muss aber genau dann abschalten.'), warum: 'Öffner: Der Pfad ist zu, solange der Tank nicht voll ist.' },
    { teil: '–BL1', name: 'Schwimmer unten –BL1', richtig: 'o', optionen: ART('Ein Schliesser ist zu, wenn der Pegel über –BL1 liegt. Die Pumpe soll aber darunter starten.'), warum: 'Öffner: Er ist zu, wenn der Pegel unter –BL1 liegt.' },
  ],
  faelle: [
    { name: 'Tank leer, füllen', schritte: [{ dann: { '–QA1': 1 } }, { druecke: ['–BL1'], dann: { '–QA1': 1 } }, { druecke: ['–BL2'], dann: { '–QA1': 0 } }, { los: ['–BL2'], dann: { '–QA1': 0 } }, { los: ['–BL1'], dann: { '–QA1': 1 } }] },
    { name: 'Nur –BL2 meldet', schritte: [{ druecke: ['–BL2'], dann: { '–QA1': 0 } }] },
  ],
};

// ---------- nv12: Symptom → Ursache ----------

export interface Stoerfall { symptom: string; ursache: string; spalte: number; warum: string; def: Defekt; teil: string; test: { schritte: Schritt[]; pumpe: 0 | 1 } }
export const STOERFAELLE: Stoerfall[] = [
  { symptom: 'Oben bei –BL2 startet die Pumpe. Sinkt der Pegel nur wenig, stoppt sie sofort wieder. Das wiederholt sich viele Male pro Minute.', ursache: 'Der Haltekontakt –KF2 13–14 hat keinen Kontakt.', spalte: 4, warum: 'Ohne Haltekontakt fällt –KF2 ab, sobald –BL2 öffnet.', teil: 'KF2a', def: { offen: [['BL1.u', 'KF2a.o']] }, test: { schritte: [{ druecke: ['–FC1'] }, { tippe: ['–SF2'] }, { druecke: ['–BL1'] }, { druecke: ['–BL2'] }, { los: ['–BL2'] }], pumpe: 0 } },
  { symptom: 'Der Tank ist voll. Die Pumpe läuft nur, solange du EIN drückst. Beim Loslassen steht sie.', ursache: 'Der Haltekontakt –KF1 13–14 hat keinen Kontakt.', spalte: 2, warum: 'Ohne Selbsthaltung fällt –KF1 ab, sobald du –SF2 loslässt.', teil: 'KF1a', def: { offen: [['SF1.u', 'KF1a.o']] }, test: { schritte: [{ druecke: ['–FC1', '–BL1', '–BL2'] }, { tippe: ['–SF2'] }], pumpe: 0 } },
  { symptom: '–KF1 hat angezogen und hält. Der Tank ist randvoll, aber die Pumpe startet nie. Keine Störmeldung.', ursache: 'Die Ader zu –BL1 ist gebrochen.', spalte: 3, warum: '–BL1 liegt in Reihe vor –BL2 und dem Haltekontakt. Ist dieser Weg offen, kann –KF2 nie anziehen.', teil: 'BL1', def: { offen: [['KF1b.u', 'BL1.o']] }, test: { schritte: [{ druecke: ['–FC1', '–BL1', '–BL2'] }, { tippe: ['–SF2'] }], pumpe: 0 } },
  { symptom: 'Die Pumpe startet schon, wenn der Pegel –BL1 erreicht. Bei –BL1 stoppt sie wieder. Der Tank wird nie halb voll.', ursache: 'Der Schwimmerschalter –BL2 klebt geschlossen.', spalte: 3, warum: 'Ist –BL2 dauernd zu, entscheidet nur noch –BL1. Es gibt keinen Abstand mehr zwischen EIN und AUS.', teil: 'BL2', def: { klebt: 'BL2' }, test: { schritte: [{ druecke: ['–FC1'] }, { tippe: ['–SF2'] }, { druecke: ['–BL1'] }], pumpe: 1 } },
];

export const VERDRAHTEN: Task[] = [
  task({
    id: 'nv9', karte: 'verdrahten', stufe: 2, familie: 'bild', src: 'nach Automatiker-Lehrgang S. 109', title: 'Zwei Schwimmer, ein Speicher',
    gen: () => ({}),
    text: () => 'Eine Pumpe leert den Schmutztank. Sie <b>startet, wenn der Pegel –BL2 (oben) erreicht</b>, und <b>läuft, bis er unter –BL1 (unten) fällt</b>. Beide Schwimmerschalter sind Schliesser: zu, wenn der Pegel darüber liegt. –KF2 speichert, –QA1 schaltet die Pumpe. Verdrahte den Plan.',
    asks: () => [schaltplan(speicher)],
    tipps: () => ['Zwischen –BL2 und –BL1 muss sich das Relais merken, dass es pumpt.', 'Beide Schwimmer liegen in Reihe vor der Spule –KF2.', 'Der Haltekontakt 13–14 überbrückt nur –BL2, nicht –BL1.'],
    loesung: () => ['–BL1 und –BL2 in Reihe vor die Spule –KF2: Sie zieht an, wenn der Pegel oben ist.', 'Schliesser 13–14 parallel zu –BL2: Die Pumpe läuft weiter, wenn der Pegel unter –BL2 sinkt.', '–BL1 bleibt in Reihe: Ist der Tank leer, öffnet er und löscht den Speicher.', 'Schliesser 23–24 schaltet das Schütz –QA1.'],
    loesungsbild: () => zustandsbild(speicher, [{ druecke: ['–BL1'] }, { druecke: ['–BL2'] }, { los: ['–BL2'] }], { titel: 'Pegel zwischen –BL2 und –BL1: Der Haltekontakt führt den Strom' }),
  }),
  task({
    id: 'nv10', karte: 'verdrahten', stufe: 2, familie: 'bild', src: 'nach Automatiker-Lehrgang S. 109', title: 'Motorschutz und Störmeldung',
    gen: () => ({}),
    text: () => 'Die Steuerung wird mit –SF2 eingeschaltet und mit –SF1 ausgeschaltet. Löst der Motorschutzschalter –FC1 aus, <b>fällt –KF1 ab und die Leuchte –PF2 «Störung» leuchtet</b>. Nach dem Wiedereinschalten von –FC1 darf die Anlage <b>nicht von selbst</b> starten. –FC1 hat zwei Hilfskontakte. Gezeichnet ist: –FC1 ausgeschaltet.',
    asks: () => [schaltplan(freigabe)],
    tipps: () => ['Schliesser 13–14 ist zu, wenn –FC1 eingeschaltet ist. Öffner 21–22 ist zu, wenn er aus oder ausgelöst ist.', 'In Reihe: –FC1, –SF1, –SF2, Spule.', 'Der Haltekontakt beginnt nach –SF1. Die Störmeldung hat einen eigenen Strompfad.'],
    loesung: () => ['–FC1 (13–14), –SF1 und –SF2 liegen in Reihe vor der Spule –KF1.', 'Der Haltekontakt –KF1 liegt parallel zu –SF2 und beginnt nach –SF1.', 'Der Öffner –FC1 (21–22) hängt direkt an 24 V und schaltet die Leuchte –PF2.', 'Löst –FC1 aus, fällt –KF1 ab. Die Selbsthaltung ist gelöscht, darum braucht es wieder EIN.'],
    loesungsbild: () => zustandsbild(freigabe, [{ druecke: ['–FC1'] }, { tippe: ['–SF2'] }], { titel: 'Steuerung eingeschaltet' }),
  }),
  task({
    id: 'nv11', karte: 'verdrahten', stufe: 3, familie: 'umgekehrt', title: 'Umgekehrt: Frischtank füllen',
    gen: () => ({}),
    text: () => 'Neue Aufgabe für die gleichen Schwimmer: Eine Pumpe <b>füllt</b> den Frischtank. Sie startet, wenn der Pegel <b>unter –BL1 (unten)</b> fällt, und stoppt, wenn er <b>–BL2 (oben)</b> erreicht. Das Schütz –QA1 hält sich selbst. Wähle zuerst für beide Schwimmer Schliesser oder Öffner, dann verbinde. (Betätigt ist ein Schwimmer, wenn der Pegel darüber liegt.)',
    asks: () => [schaltplan(fuellen)],
    tipps: () => ['Welcher Kontakt ist zu, wenn der Tank leer ist?', 'Bei leerem Tank ist kein Schwimmer betätigt. Trotzdem muss Strom fliessen.', 'Zwei Öffner in Reihe. Der Haltekontakt überbrückt den unteren.'],
    loesung: () => ['Leerer Tank: Kein Schwimmer ist betätigt, die Pumpe soll laufen. Also beide Schwimmer als Öffner.', '–BL2 und –BL1 in Reihe vor die Spule –QA1.', 'Der Schliesser –QA1 13–14 überbrückt –BL1: Die Pumpe läuft über –BL1 hinaus weiter.', 'Oben öffnet –BL2 und löscht die Selbsthaltung.'],
    loesungsbild: () => zustandsbild(fuellen, [{ druecke: ['–BL1'] }], { titel: 'Pegel zwischen –BL1 und –BL2: Die Pumpe füllt weiter' }),
  }),
  task({
    id: 'nv12', karte: 'verdrahten', stufe: 3, familie: 'fehler', src: 'nach Automatiker-Lehrgang S. 120', title: 'Vom Symptom zur Ursache',
    gen: erst({ i: 0, o: [1, 2, 3] }, () => { const [i, ...o] = mischen([0, 1, 2, 3]); return { i, o }; }),
    draw: () => blatt2(),
    text: (p) => `Die Hebestation macht Ärger: <b>${STOERFAELLE[p.i].symptom}</b> Was ist die Ursache, und in welcher Spalte von Blatt 2 liegt das defekte Teil?`,
    asks: (p) => [
      { kind: 'choice', k: 'a) Ursache', opts: [p.i, ...p.o].map((j) => STOERFAELLE[j].ursache), a: 0, why: [undefined, ...p.o.map((j) => `Dann wäre das Symptom anders. ${STOERFAELLE[j].warum}`)] } as ChoiceAsk,
      { k: 'b) Spalte auf Blatt 2', unit: '', v: STOERFAELLE[p.i].spalte, exakt: true, d: 0 },
    ],
    tipps: () => ['Was funktioniert noch? Alles auf diesem Weg ist in Ordnung.', 'Frage dich: Welches Relais fällt ab, und welcher Kontakt hätte es halten müssen?', 'Gehe den Strompfad von oben nach unten durch und denke dir jeden Kontakt einmal defekt.'],
    loesung: (p) => [`Ursache: ${STOERFAELLE[p.i].ursache}`, STOERFAELLE[p.i].warum, `Das Teil steht auf Blatt 2 in Spalte ${STOERFAELLE[p.i].spalte}.`],
    loesungsbild: (p) => blatt2({ marke: [STOERFAELLE[p.i].teil] }),
  }),
];
