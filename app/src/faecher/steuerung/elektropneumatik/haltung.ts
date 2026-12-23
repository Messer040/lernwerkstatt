// Karte «Selbsthaltung verdrahten», ep21–ep28 und ep45 (ep1 steht in einstieg.ts). Anleitung: docs/SCHALTPLAN.md.
// Referenz: RB S. 111–113 (Tabellen Lösch- und Setzdominanz, Spannvorrichtung, Aufgaben 2, 4 und 5), FK S. 590 Bild 2 und Tabelle 1, TB S. 446–447.
// Nicht doppelt zu Logik lo29–lo33: Dort wird die Selbsthaltung nur gelesen, hier verdrahtet, umgebaut und durchgespielt.
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { planBild, schaltplan, zustandsbild, type PlanDef, type PlatzDef } from '../schaltung/plan';
import { Anlage, type Schritt } from '../schaltung/sim';
import { E, NICHT, ODER, UND, schreibe, type Ausdruck, type Dominanz } from '../logik/logik';
import type { Teil } from '../schaltung/teile';

const RB = (s: string) => `nach Rechenbuch Metall S. ${s}`;
const FK = (s: string) => `nach Fachkunde Metall S. ${s}`;
/** Auswahl mit Überstrich (HTML) in den Antworten. */
const wahlHtml = (k: string, o: number[], richtig: string, falsch: [string, string][]): ChoiceAsk => ({ ...wahl(k, o, richtig, falsch), html: true });
/** Gleichung mit mehr Zeilenabstand: Sonst sieht der Überstrich nach einem Umbruch wie ein Unterstrich der oberen Zeile aus. */
const gl = (x: Ausdruck) => `<span style="line-height:1.9">${schreibe(x, 'rb')}</span>`;

// ---------- ep21: löschdominant ----------
type Last = { n: string; art: 'leuchte' | 'magnet' };
const ausTaster = (msg: string): PlatzDef => ({
  teil: '–SF2', name: 'Taster –SF2 (AUS)',
  optionen: [
    { id: 's', label: 'Schliesser', aendert: { art: 's' }, msg },
    { id: 'o', label: 'Öffner', aendert: { art: 'o' } },
  ],
  richtig: 'o', warum: 'AUS ist immer ein Öffner. Bricht der Draht, fällt das Relais ab und die Anlage schaltet sicher aus.',
});
export const loeschdominant = (l: Last): PlanDef => ({
  hoehe: 385,
  teile: [
    { t: 'netz', x: 90, x2: 540, yo: 50, yu: 350, pfade: [170, 300, 430] },
    { t: 'kontakt', n: '–SF1', x: 170, y: 75, art: 's' },
    { t: 'kontakt', n: '–SF2', x: 170, y: 170, art: 'o' },
    { t: 'last', n: '–KF1', x: 170, y: 265, art: 'relais' },
    { t: 'kontakt', n: '–KF1', id: 'KF1a', x: 300, y: 75, art: 's', bet: 'relais', nr: ['13', '14'] },
    { t: 'kontakt', n: '–KF1', id: 'KF1b', x: 430, y: 75, art: 's', bet: 'relais', nr: ['23', '24'] },
    { t: 'last', n: l.n, x: 430, y: 265, art: l.art },
  ],
  fest: ['–SF1.o > +', '–KF1.u > -', 'KF1b.o > +', `${l.n}.u > -`],
  plaetze: [ausTaster('Ein Schliesser ist in Ruhe offen. So bekommt die Spule beim Einschalten keinen Strom.')],
  soll: [
    ['–SF1.u > –SF2.o', 'AUS liegt in Reihe zu EIN. Darum kann AUS immer unterbrechen.'],
    ['–SF2.u > –KF1.o', 'Hinter dem AUS-Taster kommt die Spule.'],
    ['KF1a.o > +', 'Der Haltekontakt braucht 24 V.'],
    ['KF1a.u > –SF1.u', 'Der Haltekontakt überbrückt nur den EIN-Taster. Er muss vor –SF2 enden.'],
    [`KF1b.u > ${l.n}.o`, 'Der zweite Schliesser schaltet den Verbraucher.'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SF1'], dann: { [l.n]: 1 } }, { tippe: ['–SF2'], dann: { [l.n]: 0 } }] },
    { schritte: [{ druecke: ['–SF1', '–SF2'], dann: { [l.n]: 0 } }] },
    { name: 'Zuerst EIN', schritte: [{ tippe: ['–SF1'], dann: { [l.n]: 1 } }, { druecke: ['–SF1', '–SF2'], dann: { [l.n]: 0 } }] },
  ],
});

// ---------- Pneumatik mit monostabilem 5/2-Magnetventil (fertig verbunden) ----------
const antrieb = (x: number): Teil[] => [
  { t: 'zyl', n: '–MM1', x, y: 40 },
  { t: 'ventil', n: '–QM1', x, y: 150, art: '5/2', links: 'magnet', rechts: 'feder', mb: ['–MB1'] },
  { t: 'quelle', x, x2: x + 130, y: 240 },
];
const LUFT = ['P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'];

// ---------- ep22: setzdominant ----------
export const setzdominant: PlanDef = {
  hoehe: 635,
  teile: [
    ...antrieb(170),
    { t: 'netz', x: 90, x2: 560, yo: 305, yu: 605, pfade: [170, 300, 430] },
    { t: 'kontakt', n: '–SF1', x: 170, y: 330, art: 's' },
    { t: 'last', n: '–KF1', x: 170, y: 520, art: 'relais' },
    { t: 'kontakt', n: '–KF1', id: 'KF1a', x: 300, y: 330, art: 's', bet: 'relais', nr: ['13', '14'] },
    { t: 'kontakt', n: '–SF2', x: 300, y: 425, art: 'o' },
    { t: 'kontakt', n: '–KF1', id: 'KF1b', x: 430, y: 330, art: 's', bet: 'relais', nr: ['23', '24'] },
    { t: 'last', n: '–MB1', x: 430, y: 520, art: 'magnet' },
  ],
  fest: [...LUFT, '–SF1.o > +', '–KF1.u > -', '–MB1.u > -'],
  soll: [
    ['–SF1.u > –KF1.o', 'Der EIN-Taster hat einen eigenen Weg zur Spule, an AUS vorbei. Darum gewinnt EIN.'],
    ['KF1a.o > +', 'Der Haltekontakt braucht 24 V.'],
    ['KF1a.u > –SF2.o', 'AUS liegt nur in Reihe zum Haltekontakt.'],
    ['–SF2.u > –KF1.o', 'Der Haltepfad endet ebenfalls an der Spule, parallel zum EIN-Taster.'],
    ['KF1b.o > +', 'Der zweite Schliesser braucht auch 24 V.'],
    ['KF1b.u > –MB1.o', 'Zieht –KF1 an, bekommt der Magnet –MB1 Strom.'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SF1'], dann: { '–MM1': 1 } }, { tippe: ['–SF2'], dann: { '–MM1': 0 } }] },
    { schritte: [{ druecke: ['–SF1', '–SF2'], dann: { '–MM1': 1 } }, { los: ['–SF1'], dann: { '–MM1': 0 } }] },
  ],
};

// ---------- ep23: beide Arten nebeneinander ----------
export const vergleich: PlanDef = {
  hoehe: 385,
  teile: [
    { t: 'netz', x: 76, x2: 560, yo: 50, yu: 350, pfade: [140, 250, 390, 510] },
    { t: 'kontakt', n: '–SF1', id: 'S1a', x: 140, y: 75, art: 's' },
    { t: 'kontakt', n: '–SF2', id: 'S2a', x: 140, y: 170, art: 'o' },
    { t: 'last', n: '–KF1', x: 140, y: 265, art: 'relais' },
    { t: 'kontakt', n: '–KF1', id: 'K1', x: 250, y: 75, art: 's', bet: 'relais' },
    { t: 'kontakt', n: '–SF1', id: 'S1b', x: 390, y: 75, art: 's' },
    { t: 'last', n: '–KF2', x: 390, y: 265, art: 'relais' },
    { t: 'kontakt', n: '–KF2', id: 'K2', x: 510, y: 75, art: 's', bet: 'relais' },
    { t: 'kontakt', n: '–SF2', id: 'S2b', x: 510, y: 170, art: 'o' },
  ],
  soll: [
    'S1a.o > +', 'S1a.u > S2a.o', 'S2a.u > –KF1.o', '–KF1.u > -', 'K1.o > +', 'K1.u > S1a.u',
    'S1b.o > +', 'S1b.u > –KF2.o', '–KF2.u > -', 'K2.o > +', 'K2.u > S2b.o', 'S2b.u > –KF2.o',
  ],
  faelle: [],
};
/** warum: Begründung für [–KF1, –KF2] */
const VERLAUF: { text: string; vor: Schritt[]; warum: [string, string] }[] = [
  { text: 'Danach lässt du zuerst –SF1 los. –SF2 bleibt gedrückt.', vor: [{ druecke: ['–SF1', '–SF2'] }, { los: ['–SF1'] }], warum: ['–KF1: –SF2 ist noch offen und unterbricht beide Wege.', '–KF2: –SF1 ist offen, und –SF2 unterbricht den Haltepfad. Die Spule ist stromlos.'] },
  { text: 'Danach lässt du zuerst –SF2 los. –SF1 bleibt gedrückt.', vor: [{ druecke: ['–SF1', '–SF2'] }, { los: ['–SF2'] }], warum: ['–KF1: –SF2 ist wieder geschlossen und –SF1 noch gedrückt. Die Spule bekommt Strom.', '–KF2: –SF1 ist noch gedrückt und führt direkt zur Spule.'] },
  { text: 'Neuer Versuch: Beide Relais sind angezogen, kein Taster ist gedrückt. Jetzt hältst du beide Taster gedrückt.', vor: [{ tippe: ['–SF1'] }, { druecke: ['–SF1', '–SF2'] }], warum: ['–KF1: –SF2 unterbricht beide Wege, auch den Haltepfad. Das Relais fällt ab.', '–KF2: Der Haltepfad ist offen, aber –SF1 gibt weiter Strom.'] },
];
const RELAIS = { '10': 'nur –KF1', '01': 'nur –KF2', '11': 'beide Relais', '00': 'kein Relais' } as const;
/** Spielt die Schritte durch und liefert, welche Relais angezogen sind. */
function angezogen(schritte: Schritt[]): keyof typeof RELAIS {
  const a = new Anlage(vergleich.teile, schaltplan(vergleich).soll);
  a.laufe();
  schritte.forEach((s) => a.schritt(s));
  return `${a.z.relais.has('–KF1') ? 1 : 0}${a.z.relais.has('–KF2') ? 1 : 0}` as keyof typeof RELAIS;
}
/** Falsche Antwort: nur zu den Relais etwas sagen, die nicht stimmen. */
const relaisFrage = (k: string, o: number[], schritte: Schritt[], warum: [string, string]) => {
  const r = angezogen(schritte);
  return wahl(k, o, RELAIS[r], (Object.keys(RELAIS) as (keyof typeof RELAIS)[]).filter((x) => x !== r).map((x) => [RELAIS[x], warum.filter((_, i) => x[i] !== r[i]).join(' ')]));
};

// ---------- ep24: Spannvorrichtung ----------
export const spannvorrichtung = (d: Dominanz): PlanDef => {
  const l = d === 'loesch';
  return {
    hoehe: 635,
    teile: [
      ...antrieb(170),
      { t: 'netz', x: 80, x2: 570, yo: 305, yu: 605, pfade: [150, 260, 370, 480] },
      { t: 'kontakt', n: '–SF1', x: 150, y: 330, art: 's' },
      { t: 'kontakt', n: '–SF2', x: 260, y: 330, art: 's' },
      { t: 'kontakt', n: '–SF3', x: l ? 150 : 370, y: 425, art: 'o' },
      { t: 'last', n: '–KF1', x: 150, y: 520, art: 'relais' },
      { t: 'kontakt', n: '–KF1', id: 'KF1a', x: 370, y: 330, art: 's', bet: 'relais', nr: ['13', '14'] },
      { t: 'kontakt', n: '–KF1', id: 'KF1b', x: 480, y: 330, art: 's', bet: 'relais', nr: ['23', '24'] },
      { t: 'last', n: '–MB1', x: 480, y: 520, art: 'magnet' },
    ],
    fest: [...LUFT, '–SF1.o > +', '–SF2.o > +', 'KF1b.o > +', '–KF1.u > -', '–MB1.u > -'],
    soll: [
      l ? ['–SF1.u > –SF3.o', 'Alle Wege zur Spule gehen durch –SF3. Darum gewinnt AUS.'] : ['–SF1.u > –KF1.o', '–SF1 geht direkt zur Spule, an –SF3 vorbei. Darum gewinnt EIN.'],
      ['–SF2.u > –SF1.u', '–SF2 liegt parallel zu –SF1: Ein Taster genügt (ODER).'],
      ['KF1a.o > +', 'Der Haltekontakt braucht 24 V.'],
      l ? ['KF1a.u > –SF1.u', 'Der Haltekontakt liegt parallel zu beiden EIN-Tastern, aber vor –SF3.'] : ['KF1a.u > –SF3.o', '–SF3 liegt nur in Reihe zum Haltekontakt.'],
      ['–SF3.u > –KF1.o', 'Hinter –SF3 kommt die Spule.'],
      ['KF1b.u > –MB1.o', 'Der zweite Schliesser schaltet den Magneten –MB1.'],
    ],
    faelle: [
      { name: 'Start mit –SF1', schritte: [{ tippe: ['–SF1'], dann: { '–MM1': 1 } }, { tippe: ['–SF3'], dann: { '–MM1': 0 } }] },
      { name: 'Start mit –SF2', schritte: [{ tippe: ['–SF2'], dann: { '–MM1': 1 } }, { tippe: ['–SF3'], dann: { '–MM1': 0 } }] },
      { schritte: [{ druecke: ['–SF1', '–SF3'], dann: { '–MM1': l ? 0 : 1 } }] },
      { schritte: [{ druecke: ['–SF2', '–SF3'], dann: { '–MM1': l ? 0 : 1 } }] },
    ],
  };
};
const S1 = E('–SF1'), S2 = E('–SF2'), S3 = E('–SF3'), S4 = E('–SF4'), K = E('–KF1'), G = E('–BG1');
const SPANN: Record<Dominanz | 'und' | 'schliesser', Ausdruck> = {
  loesch: UND(ODER(S1, S2, K), NICHT(S3)),
  setz: ODER(S1, S2, UND(K, NICHT(S3))),
  und: UND(ODER(UND(S1, S2), K), NICHT(S3)),
  schliesser: UND(ODER(S1, S2, K), S3),
};
const SPANN_WARUM: Record<keyof typeof SPANN, string> = {
  loesch: 'Hier wirkt –SF3 auf alle Wege. AUS hätte Vorrang.',
  setz: 'Hier wirkt –SF3 nur auf den Haltekontakt. EIN hätte Vorrang.',
  und: 'So müsste man –SF1 und –SF2 zusammen drücken. Einer soll genügen.',
  schliesser: 'Ohne Strich über –SF3 zieht das Relais nur an, wenn AUS gedrückt ist.',
};

// ---------- ep25: Ofentür, langsam auf und zu ----------
export const ofentuer: PlanDef = {
  hoehe: 725,
  teile: [
    { t: 'zyl', n: '–MM1', x: 200, y: 25, b: 150 },
    { t: 'drossel', n: '–RZ1', x: 196.2, y: 150 },
    { t: 'drossel', n: '–RZ2', x: 328.2, y: 150 },
    { t: 'ventil', n: '–QM1', x: 200, y: 245, art: '5/2', links: 'magnet', rechts: 'feder', mb: ['–MB1'] },
    { t: 'quelle', x: 200, x2: 330, y: 335 },
    { t: 'netz', x: 90, x2: 560, yo: 395, yu: 695, pfade: [170, 300, 430] },
    { t: 'kontakt', n: '–SF1', x: 170, y: 420, art: 's' },
    { t: 'kontakt', n: '–SF2', x: 170, y: 515, art: 'o' },
    { t: 'last', n: '–KF1', x: 170, y: 610, art: 'relais' },
    { t: 'kontakt', n: '–KF1', id: 'KF1a', x: 300, y: 420, art: 's', bet: 'relais', nr: ['13', '14'] },
    { t: 'kontakt', n: '–KF1', id: 'KF1b', x: 430, y: 420, art: 's', bet: 'relais', nr: ['23', '24'] },
    { t: 'last', n: '–MB1', x: 430, y: 610, art: 'magnet' },
  ],
  fest: ['P > –QM1.1', '–RZ1.o > –MM1.A', '–RZ2.o > –MM1.B', '–SF1.o > +', 'KF1b.o > +', '–KF1.u > -', '–MB1.u > -'],
  soll: [
    ['–QM1.4 > –RZ1.u', 'Mit Strom verbindet das Ventil 1 mit 4. Die Tür soll dann aufgehen: 4 auf die Kolbenseite.'],
    ['–QM1.2 > –RZ2.u', 'Ohne Strom ist 1 mit 2 verbunden. Das hält die Tür zu: 2 auf die Stangenseite.'],
    ['–SF1.u > –SF2.o', 'Der AUS-Taster –SF2 liegt in Reihe zu –SF1. Schliessen hat Vorrang.'],
    ['–SF2.u > –KF1.o', 'Hinter –SF2 kommt die Spule.'],
    ['KF1a.o > +', 'Der Haltekontakt braucht 24 V.'],
    ['KF1a.u > –SF1.u', 'Der Haltekontakt überbrückt –SF1. So bleibt die Tür nach dem Loslassen offen.'],
    ['KF1b.u > –MB1.o', 'Der zweite Schliesser schaltet den Magneten –MB1.'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SF1'], weg: { '–MM1': [0, 1] }, gedrosselt: { '–MM1': { '+': 'ab' } } }, { tippe: ['–SF2'], weg: { '–MM1': [1, 0] }, gedrosselt: { '–MM1': { '-': 'ab' } } }] },
    { schritte: [{ druecke: ['–SF1', '–SF2'], dann: { '–MM1': 0 } }] },
  ],
};

// ---------- ep26: Schütz –QA1, Haltekontakt falsch angeschlossen ----------
export const schuetz: PlanDef = {
  hoehe: 415,
  teile: [
    { t: 'netz', x: 90, x2: 540, yo: 50, yu: 380, pfade: [170, 300, 430] },
    { t: 'kontakt', n: '–SF1', x: 170, y: 75, art: 'o' },
    { t: 'kontakt', n: '–SF2', x: 170, y: 170, art: 's' },
    { t: 'last', n: '–QA1', x: 170, y: 295, art: 'relais' },
    { t: 'kontakt', n: '–QA1', id: 'QA1a', x: 300, y: 170, art: 's', bet: 'relais', nr: ['13', '14'] },
    { t: 'kontakt', n: '–QA1', id: 'QA1b', x: 430, y: 75, art: 's', bet: 'relais', nr: ['23', '24'] },
    { t: 'last', n: '–PF1', x: 430, y: 295, art: 'leuchte' },
  ],
  fest: ['–SF1.o > +', '–QA1.u > -', 'QA1b.o > +', '–PF1.u > -'],
  soll: [
    ['–SF1.u > –SF2.o', 'Der Strom geht zuerst durch AUS. Darum kann –SF1 immer unterbrechen.'],
    ['–SF2.u > –QA1.o', 'Hinter dem EIN-Taster kommt die Spule des Schützes.'],
    ['QA1a.o > –SF2.o', 'Der Haltekontakt beginnt hinter –SF1, nicht direkt an 24 V.'],
    ['QA1a.u > –SF2.u', 'Er endet hinter –SF2. So überbrückt er nur den EIN-Taster.'],
    ['QA1b.u > –PF1.o', 'Der zweite Hilfskontakt schaltet die Leuchte «Motor läuft».'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SF2'], dann: { '–QA1': 1, '–PF1': 1 } }, { tippe: ['–SF1'], dann: { '–QA1': 0, '–PF1': 0 } }] },
    { schritte: [{ druecke: ['–SF1', '–SF2'], dann: { '–QA1': 0 } }] },
  ],
};
type Falsch = 'bruecke' | 'reihe' | 'aus' | 'oeffner';
const LEUCHTE = ['QA1b.u > –PF1.o'];
const FALSCH: Record<Falsch, { soll: string[]; oeffner?: boolean; folge: string; /** Rückmeldung, wenn diese Folge falsch gewählt ist */ sonst: string; grund: string }> = {
  bruecke: { soll: ['–SF1.u > –SF2.o', '–SF2.u > –QA1.o', 'QA1a.o > +', 'QA1a.u > –SF2.u', ...LEUCHTE], folge: 'Der Motor startet, aber AUS hält ihn nicht an.', sonst: 'Dazu müsste der Haltekontakt an beiden Tastern vorbeiführen, von 24 V bis zur Spule.', grund: 'Der Haltekontakt kommt direkt von 24 V und überbrückt auch –SF1. Drückt man AUS, fliesst der Strom einfach daran vorbei. Warnung: Der Motor lässt sich nicht mehr abstellen.' },
  reihe: { soll: ['–SF1.u > –SF2.o', '–SF2.u > QA1a.o', 'QA1a.u > –QA1.o', ...LEUCHTE], folge: 'Der Motor startet nie, auch wenn man EIN hält.', sonst: 'Dazu müsste der Haltekontakt in Reihe zu –SF2 liegen. Hier liegt er nicht in Reihe.', grund: 'Der Haltekontakt liegt in Reihe zu –SF2. Er schliesst erst, wenn das Schütz anzieht. Das Schütz zieht aber erst an, wenn er geschlossen ist.' },
  aus: { soll: ['–SF1.u > –SF2.o', '–SF2.u > –QA1.o', 'QA1a.o > +', 'QA1a.u > –SF1.u', ...LEUCHTE], folge: 'Der Motor läuft nur, solange man EIN drückt.', sonst: 'Dazu müsste der Haltekontakt nur –SF1 überbrücken. Beim Loslassen von EIN wäre der Weg dann offen.', grund: 'Der Haltekontakt liegt parallel zu –SF1 statt zu –SF2. Beim Loslassen öffnet –SF2, und nichts überbrückt ihn.' },
  oeffner: { soll: ['–SF1.u > –SF2.o', '–SF2.u > –QA1.o', 'QA1a.o > –SF2.o', 'QA1a.u > –SF2.u', ...LEUCHTE], oeffner: true, folge: 'Das Schütz zieht an und fällt dauernd wieder ab.', sonst: 'Dazu müsste der Haltekontakt ein Öffner sein. Schau auf das Schaltzeichen und die Anschlusszahlen.', grund: 'Als Haltekontakt ist ein Öffner (21–22) angeschlossen. In Ruhe ist er geschlossen: Das Schütz zieht ohne Taster an, öffnet ihn dabei und fällt wieder ab. Das wiederholt sich dauernd.' },
};
export const schuetzFalsch = (f: Falsch): PlanDef => ({
  ...schuetz, soll: FALSCH[f].soll,
  teile: schuetz.teile.map((t) => (FALSCH[f].oeffner && t.t === 'kontakt' && t.id === 'QA1a' ? { ...t, art: 'o', nr: ['21', '22'] } : t)),
});

// ---------- ep27: Gleichung und Plan ----------
type Form = 'start' | 'setz' | 'immer';
const FORM: Record<Form | 'oder', Ausdruck> = {
  start: UND(ODER(UND(S1, G), K), NICHT(S2)),
  setz: ODER(UND(S1, G), UND(K, NICHT(S2))),
  immer: UND(ODER(S1, K), G, NICHT(S2)),
  oder: UND(ODER(S1, G, K), NICHT(S2)),
};
const FORM_WARUM: Record<Form | 'oder', string> = {
  start: 'Dazu müsste –BG1 nur im Startpfad liegen und –SF2 im gemeinsamen Pfad.',
  setz: 'Dazu müsste –SF2 nur im Haltepfad liegen, in Reihe zum Kontakt –KF1.',
  immer: 'Dazu müsste –BG1 im gemeinsamen Pfad liegen, direkt vor der Spule.',
  oder: 'Dazu müsste –BG1 parallel zu –SF1 liegen. Im Plan liegt er in Reihe.',
};
export const gleichungsplan = (f: Form): PlanDef => {
  const kontakte: Record<Form, { x: number; y: number }[]> = { // –BG1, –SF2
    start: [{ x: 170, y: 170 }, { x: 170, y: 265 }], setz: [{ x: 170, y: 170 }, { x: 330, y: 170 }], immer: [{ x: 170, y: 170 }, { x: 170, y: 265 }],
  };
  const [bg, s2] = kontakte[f], yk = f === 'setz' ? 265 : 360;
  return {
    hoehe: yk + 120,
    teile: [
      { t: 'netz', x: 90, x2: 420, yo: 50, yu: yk + 85, pfade: [170, 330] },
      { t: 'kontakt', n: '–SF1', x: 170, y: 75, art: 's' },
      { t: 'kontakt', n: '–BG1', ...bg, art: 's', bet: 'sensor' },
      { t: 'kontakt', n: '–SF2', ...s2, art: 'o' },
      { t: 'last', n: '–KF1', x: 170, y: yk, art: 'relais' },
      { t: 'kontakt', n: '–KF1', id: 'KF1a', x: 330, y: 75, art: 's', bet: 'relais', nr: ['13', '14'] },
    ],
    soll: ['–SF1.o > +', '–SF1.u > –BG1.o', 'KF1a.o > +', '–KF1.u > -',
      ...(f === 'start' ? ['–BG1.u > –SF2.o', '–SF2.u > –KF1.o', 'KF1a.u > –BG1.u'] : f === 'setz' ? ['–BG1.u > –KF1.o', 'KF1a.u > –SF2.o', '–SF2.u > –KF1.o'] : ['–BG1.u > –SF2.o', '–SF2.u > –KF1.o', 'KF1a.u > –SF1.u'])],
    faelle: [],
  };
};
const UMBAU = ['–SF2 nur in den Haltepfad legen', '–SF2 in den gemeinsamen Pfad legen', '–BG1 nur in den Startpfad legen', '–BG1 in den gemeinsamen Pfad legen'];
/** [vorher, nachher, richtiger Umbau] */
const WECHSEL: [Form, Form, number][] = [['start', 'setz', 0], ['setz', 'start', 1], ['immer', 'start', 2], ['start', 'immer', 3]];

// ---------- ep45: Gitterabsperrung (ep20 löst sie mit Impulsventil) ----------
export const gitterFeder: PlanDef = {
  hoehe: 830,
  teile: [
    { t: 'zyl', n: '–MM1', x: 170, y: 50, bg: ['–BG1', '–BG2'] },
    { t: 'ventil', n: '–QM1', x: 170, y: 160, art: '5/2', links: 'magnet', rechts: 'feder', mb: ['–MB1'] },
    { t: 'quelle', x: 170, x2: 300, y: 250 },
    { t: 'netz', x: 80, x2: 570, yo: 305, yu: 800, pfade: [150, 260, 370, 480] },
    { t: 'kontakt', n: '–SF1', x: 150, y: 330, art: 's' },
    { t: 'kontakt', n: '–SF2', x: 260, y: 330, art: 's' },
    { t: 'kontakt', n: '–BG1', x: 150, y: 428, art: 's', bet: 'sensor', betaetigt: true },
    { t: 'kontakt', n: '–SF3', x: 150, y: 525, art: 'o' },
    { t: 'kontakt', n: '–SF4', x: 150, y: 620, art: 'o' },
    { t: 'last', n: '–KF1', x: 150, y: 715, art: 'relais' },
    { t: 'kontakt', n: '–KF1', id: 'KF1a', x: 370, y: 330, art: 's', bet: 'relais', nr: ['13', '14'] },
    { t: 'kontakt', n: '–KF1', id: 'KF1b', x: 480, y: 330, art: 's', bet: 'relais', nr: ['23', '24'] },
    { t: 'last', n: '–MB1', x: 480, y: 715, art: 'magnet' },
  ],
  fest: [...LUFT, '–SF1.o > +', '–SF2.o > +', 'KF1b.o > +', '–SF4.u > –KF1.o', '–KF1.u > -', '–MB1.u > -'],
  soll: [
    ['–SF1.u > –BG1.o', 'Der Start geht durch –BG1. Er wirkt nur, wenn das Gitter ganz oben ist.'],
    ['–SF2.u > –SF1.u', '–SF2 liegt parallel zu –SF1 (ODER). Auch er muss durch –BG1.'],
    ['–BG1.u > –SF3.o', 'Hinter –BG1 kommen die beiden AUS-Taster.'],
    ['KF1a.o > +', 'Der Haltekontakt braucht 24 V.'],
    ['KF1a.u > –BG1.u', 'Der Haltekontakt überbrückt auch –BG1. Dieser öffnet, sobald das Gitter losfährt.'],
    ['–SF3.u > –SF4.o', 'Beide Öffner in Reihe: Jeder allein unterbricht den Strom.'],
    ['KF1b.u > –MB1.o', 'Der zweite Schliesser schaltet den Magneten –MB1.'],
  ],
  faelle: [
    { name: 'Start mit –SF1', schritte: [{ tippe: ['–SF1'], weg: { '–MM1': [0, 1] } }, { tippe: ['–SF3'], weg: { '–MM1': [1, 0] } }] },
    { name: 'Start mit –SF2', schritte: [{ tippe: ['–SF2'], weg: { '–MM1': [0, 1] } }, { tippe: ['–SF4'], weg: { '–MM1': [1, 0] } }] },
    { schritte: [{ druecke: ['–SF1', '–SF3'], dann: { '–MM1': 0 } }] },
    { schritte: [{ druecke: ['–SF2', '–SF4'], dann: { '–MM1': 0 } }] },
    // Start gehalten: Unterwegs ist –BG1 offen, der Start wirkt erst wieder ganz oben
    { name: 'Start bleibt gedrückt', schritte: [{ druecke: ['–SF1'], dann: { '–MM1': 1 } }, { tippe: ['–SF3'], weg: { '–MM1': [1, 0, 1] } }] },
    { name: 'Start bleibt gedrückt', schritte: [{ druecke: ['–SF2'], dann: { '–MM1': 1 } }, { tippe: ['–SF4'], weg: { '–MM1': [1, 0, 1] } }] },
  ],
};
const EIN12 = ODER(S1, S2), AUS34 = [NICHT(S3), NICHT(S4)] as const;
const GITTER = {
  richtig: UND(ODER(UND(EIN12, G), K), ...AUS34),
  gemeinsam: UND(ODER(S1, S2, K), G, ...AUS34),
  parallel: UND(ODER(S1, S2, G, K), ...AUS34),
  beideAus: UND(ODER(UND(EIN12, G), K), ODER(...AUS34)),
};

// ---------- ep28: Federventil und Impulsventil ----------
export const stellglieder: PlanDef = {
  hoehe: 285,
  teile: [
    { t: 'zyl', n: '–MM1', x: 90, y: 40, b: 130 },
    { t: 'ventil', n: '–QM1', x: 90, y: 160, art: '5/2', links: 'magnet', rechts: 'feder', mb: ['–MB1'] },
    { t: 'zyl', n: '–MM2', x: 400, y: 40, b: 130 },
    { t: 'ventil', n: '–QM2', x: 400, y: 160, art: '5/2', links: 'magnet', rechts: 'magnet', mb: ['–MB2', '–MB3'] },
    { t: 'quelle', x: 90, x2: 540, y: 250 },
  ],
  soll: ['P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B', 'P > –QM2.1', '–QM2.4 > –MM2.A', '–QM2.2 > –MM2.B'],
  faelle: [],
};
const FAELLE28: { impuls: boolean; text: string; warum: string }[] = [
  { impuls: true, text: 'Ein Spanner hält ein Werkstück beim Fräsen. Ausgefahren ist gespannt. Fällt der Strom aus, muss das Werkstück gespannt bleiben.', warum: 'Das Impulsventil bleibt ohne Strom in seiner Schaltstellung. Solange Druckluft da ist, bleibt gespannt.' },
  { impuls: false, text: 'Ein Prägestempel fährt zum Prägen aus. Fällt der Strom aus, muss er sofort von selbst nach oben in die Grundstellung zurück.', warum: 'Ohne Strom schaltet die Feder das Ventil zurück. Der Zylinder fährt ein, solange Druckluft da ist.' },
];

export const AUFGABEN: Task[] = [
  task<{ l: Last; o: number[] }>({
    id: 'ep21', karte: 'haltung', stufe: 1, familie: 'bild', src: RB('111'),
    title: 'Kurz tippen, lange an',
    gen: () => ({ l: pick<Last>([{ n: '–PF1', art: 'leuchte' }, { n: '–MB1', art: 'magnet' }]), o: mische(4) }),
    text: (p) => `${p.l.art === 'leuchte'
      ? 'An der Tür zu einem Prüfraum hängt die Warnleuchte –PF1. Ein kurzer Druck auf –SF1 schaltet sie ein, und sie leuchtet weiter.'
      : 'An einer Fräsmaschine öffnet der Magnet –MB1 das Ventil für den Kühlschmierstoff. Ein kurzer Druck auf –SF1 schaltet ihn ein, und der Kühlschmierstoff läuft weiter.'} Ein kurzer Druck auf –SF2 schaltet aus. <b>Drückt jemand beide Taster, bleibt es aus.</b> Wähle den Kontakt für –SF2 und verdrahte die Selbsthaltung.`,
    asks: (p) => [schaltplan(loeschdominant(p.l))],
    tipps: () => ['Woher bekommt die Spule –KF1 Strom, wenn du –SF1 loslässt?', 'AUS soll immer gewinnen. Darum muss jeder Weg zur Spule durch –SF2 gehen.', 'Der Kontakt 13–14 liegt parallel zu –SF1. Er endet vor –SF2, nicht dahinter.'],
    loesung: (p) => ['–SF2 ist ein Öffner: in Ruhe geschlossen, gedrückt offen. Auch ein Drahtbruch schaltet dann aus.', '–SF1, –SF2 und die Spule –KF1 liegen in Reihe.', 'Der Schliesser 13–14 liegt parallel zu –SF1 und hält das Relais nach dem Loslassen.', `Der Schliesser 23–24 schaltet ${p.l.art === 'leuchte' ? 'die Leuchte –PF1' : 'den Magneten –MB1'}.`, 'AUS liegt in Reihe zu beiden Wegen. Das heisst löschdominant: AUS gewinnt.'],
    loesungsbild: (p) => zustandsbild(loeschdominant(p.l), [{ tippe: ['–SF1'] }], { titel: '–SF1 wieder losgelassen: –KF1 hält sich selbst' }),
  }),
  task({
    id: 'ep22', karte: 'haltung', stufe: 2, familie: 'bild', src: RB('112'),
    title: 'Öffnen hat Vorrang',
    gen: () => ({}),
    text: () => 'Über einem Schweissplatz sitzt eine Absaugklappe. Fährt –MM1 aus, ist sie offen. Ein kurzer Druck auf –SF1 öffnet sie, und sie bleibt offen. Ein kurzer Druck auf –SF2 schliesst sie. <b>Drückt jemand beide Taster, muss die Klappe öffnen</b>: Der Rauch muss weg. Verdrahte den Stromlaufplan.',
    asks: () => [schaltplan(setzdominant)],
    tipps: () => ['Welcher Taster gewinnt, wenn beide gedrückt sind? Dieser Taster braucht einen freien Weg zur Spule.', '–SF1 geht direkt zur Spule, ohne Umweg über –SF2.', '–SF2 unterbricht nur den Haltepfad: Er liegt in Reihe zum Kontakt 13–14.'],
    loesung: () => ['–SF1 geht direkt auf die Spule –KF1. Gedrückt zieht das Relais immer an.', 'Der Schliesser 13–14 und der Öffner –SF2 liegen in Reihe. Zusammen bilden sie den Haltepfad, parallel zu –SF1.', 'Der Schliesser 23–24 schaltet den Magneten –MB1.', 'Beide gedrückt: Der Haltepfad ist offen, aber –SF1 gibt Strom. Das heisst setzdominant: EIN gewinnt.', 'Warnung: Für gefährliche Bewegungen nimmt man das nicht. Dort muss AUS gewinnen (löschdominant).'],
    loesungsbild: () => zustandsbild(setzdominant, [{ druecke: ['–SF1', '–SF2'] }], { titel: 'Beide Taster gedrückt: Die Klappe öffnet' }),
  }),
  task<{ v: number; o: number[]; o2: number[]; o3: number[] }>({
    id: 'ep23', karte: 'haltung', stufe: 2, familie: 'begruenden', src: FK('590'),
    title: 'Beide Taster gedrückt',
    gen: () => ({ v: pick([0, 1, 2]), o: mische(4), o2: mische(4), o3: mische(3) }),
    draw: () => planBild(vergleich, 'Zwei Selbsthaltungen mit den gleichen Tastern'),
    text: (p) => `Zwei Selbsthaltungen hängen an den gleichen Tastern. Jeder Taster hat zwei Kontakte. –SF1 ist EIN, –SF2 ist AUS.<br>a) Am Anfang ist alles aus. Du drückst <b>beide Taster und hältst sie</b>.<br>b) ${VERLAUF[p.v].text}`,
    asks: (p) => [
      relaisFrage('a) Angezogen ist', p.o, [{ druecke: ['–SF1', '–SF2'] }], ['–KF1: Jeder Weg zur Spule geht durch –SF2, und der ist offen.', '–KF2: –SF1 führt direkt zur Spule, an –SF2 vorbei.']),
      relaisFrage('b) Angezogen ist jetzt', p.o2, VERLAUF[p.v].vor, VERLAUF[p.v].warum),
      wahl('c) Für eine Presse passt', p.o3, 'links, löschdominant', [
        ['rechts, setzdominant', 'Rechts gewinnt EIN. Die Presse würde trotz gedrücktem AUS schliessen.'],
        ['beide, gleich sicher', 'Der Unterschied zeigt sich, wenn beide Taster gedrückt sind. Bei der Presse muss dann AUS gewinnen.'],
      ]),
    ],
    tipps: () => ['Fahre mit dem Finger von +24 V zu jeder Spule. Welche Kontakte sind gerade geschlossen?', '–SF2 ist ein Öffner: Gedrückt ist er offen, an beiden Stellen.', 'Links liegt –SF2 vor der Spule. Rechts liegt er nur im Haltepfad.'],
    loesung: (p) => ['a) Nur –KF2. Links unterbricht –SF2 den einzigen Weg. Rechts bekommt die Spule über –SF1 Strom.', `b) ${RELAIS[angezogen(VERLAUF[p.v].vor)].replace(/^./, (c) => c.toUpperCase())}. ${VERLAUF[p.v].warum.join(' ')}`, 'c) Links ist löschdominant: AUS gewinnt. Das braucht die Presse. Rechts ist setzdominant: EIN gewinnt.'],
    loesungsbild: () => zustandsbild(vergleich, [{ druecke: ['–SF1', '–SF2'] }], { titel: 'a) Beide Taster gedrückt: orange = an 24 V' }),
  }),
  task<{ d: Dominanz; o: number[] }>({
    id: 'ep24', karte: 'haltung', stufe: 2, familie: 'kette', src: RB('112'),
    title: 'Spannen von zwei Stellen',
    gen: erst({ d: 'loesch' as Dominanz, o: mische(4) }, () => ({ d: pick<Dominanz>(['loesch', 'setz']), o: mische(4) })),
    text: (p) => `Der Zylinder –MM1 spannt ein Werkstück, wenn er ausfährt. Er soll sich von zwei Seiten der Vorrichtung bedienen lassen: <b>–SF1 oder –SF2</b> kurz drücken spannt, <b>–SF3</b> kurz drücken löst. Sind EIN und AUS gleichzeitig gedrückt, hat <b>${p.d === 'loesch' ? 'das Lösen (–SF3)' : 'das Spannen (–SF1 oder –SF2)'} Vorrang</b>.<br>a) Welche Funktionsgleichung gilt für –KF1? Links vom Gleichheitszeichen steht der neue Zustand von –KF1 (im Buch A<sub>n+1</sub>), rechts der Zustand vorher (A<sub>n</sub>). Der Strich bedeutet «nicht gedrückt».<br>b) Verdrahte den Plan nach dieser Gleichung.`,
    asks: (p) => [
      wahlHtml('a) –KF1 =', p.o, gl(SPANN[p.d]), (['loesch', 'setz', 'und', 'schliesser'] as const).filter((x) => x !== p.d).map((x) => [gl(SPANN[x]), SPANN_WARUM[x]])),
      { ...schaltplan(spannvorrichtung(p.d)), k: 'b) Leitungen verbinden' },
    ],
    tipps: (p) => ['ODER heisst parallel, UND heisst in Reihe.', 'Haben –SF1, –SF2 und der Haltekontakt den gleichen Endpunkt? Schau in der Gleichung, was in der Klammer steht.', p.d === 'loesch' ? '–SF3 steht ausserhalb der Klammer. Er liegt also in Reihe zu allen drei Kontakten.' : '–SF3 steht nur mit –KF1 in der Klammer. Er liegt also nur in Reihe zum Haltekontakt.'],
    loesung: (p) => [`a) –KF1 = ${gl(SPANN[p.d])}`, 'b) –SF1 und –SF2 liegen parallel: Ein Taster genügt.', ...(p.d === 'loesch'
      ? ['Der Schliesser 13–14 liegt parallel zu beiden und hält das Relais.', 'Der Öffner –SF3 liegt in Reihe zu allen drei Wegen. AUS gewinnt: löschdominant.']
      : ['Der Schliesser 13–14 liegt in Reihe mit dem Öffner –SF3. Das ist der Haltepfad.', '–SF1 und –SF2 gehen direkt zur Spule. EIN gewinnt: setzdominant.']), 'Der Schliesser 23–24 schaltet –MB1. Der Zylinder fährt aus und spannt.', 'Warnung: Bei Stromausfall fällt –KF1 ab, die Feder schaltet –QM1 zurück und das Werkstück wird gelöst. Muss es gespannt bleiben, nimmt man ein Impulsventil.'],
    loesungsbild: (p) => zustandsbild(spannvorrichtung(p.d), [{ tippe: ['–SF2'] }], { titel: '–SF2 kurz gedrückt: Das Werkstück bleibt gespannt' }),
  }),
  task<{ o: number[] }>({
    id: 'ep25', karte: 'haltung', stufe: 3, familie: 'kette', src: `${RB('113')} Nr. 2`,
    title: 'Ofentür, langsam auf und zu',
    gen: () => ({ o: mische(4) }),
    text: () => 'Der Zylinder –MM1 schiebt die Tür eines Sinterofens. <b>Ausfahren öffnet die Tür</b>, Einfahren schliesst sie. Ein kurzer Druck auf –SF1 öffnet die Tür, und sie bleibt offen. Ein kurzer Druck auf –SF2 schliesst sie. Sind beide gedrückt, hat Schliessen Vorrang. Die Tür fährt in beide Richtungen langsam: Dafür sind –RZ1 und –RZ2 schon eingebaut. Das Ventil hat eine Rückstellfeder.<br>a) Verdrahte Pneumatik und Stromlaufplan.<br>b) Welches Drosselrückschlagventil bremst die Tür beim Öffnen?',
    asks: (p) => [
      { ...schaltplan(ofentuer), k: 'a) Leitungen verbinden' },
      wahl('b) Beim Öffnen drosselt', p.o, '–RZ2 die Abluft der Stangenseite', [
        ['–RZ1 die Zuluft der Kolbenseite', 'Die Zuluft strömt durch das Rückschlagventil von –RZ1 frei nach oben.'],
        ['–RZ1 die Abluft der Kolbenseite', 'Beim Ausfahren bekommt die Kolbenseite Druck. Ihre Abluft drosselt –RZ1 erst beim Schliessen.'],
        ['–RZ2 die Zuluft der Stangenseite', 'Beim Ausfahren strömt die Luft aus der Stangenseite heraus. Das ist Abluft.'],
      ]),
    ],
    tipps: () => ['Ohne Strom steht das Ventil in der Federstellung: 1 ist mit 2 verbunden. Die Tür soll dann zu sein.', '–SF1 und –SF2 liegen in Reihe vor der Spule, der Haltekontakt 13–14 liegt parallel zu –SF1.', 'Zu b) Welche Seite des Kolbens wird beim Öffnen leer? Dort geht die Abluft hinaus.'],
    loesung: () => ['a) Anschluss 4 geht über –RZ1 auf die Kolbenseite, Anschluss 2 über –RZ2 auf die Stangenseite.', '–SF1, –SF2 (Öffner) und die Spule –KF1 liegen in Reihe. Der Schliesser 13–14 liegt parallel zu –SF1.', 'Der Schliesser 23–24 schaltet –MB1. Die Tür fährt langsam auf und bleibt offen.', '–SF2 löscht die Selbsthaltung. Die Feder schaltet –QM1 zurück, die Tür fährt langsam zu.', 'b) Beim Ausfahren wird die Stangenseite leer. Ihre Abluft muss durch die Drossel von –RZ2, das Rückschlagventil sperrt. Beim Schliessen drosselt –RZ1 die Abluft der Kolbenseite.', `Als Gleichung: –KF1 = ${gl(UND(ODER(S1, K), NICHT(S2)))}`],
    loesungsbild: () => zustandsbild(ofentuer, [{ tippe: ['–SF1'] }], { titel: '–SF1 kurz gedrückt: Die Tür bleibt offen' }),
  }),
  task<{ f: Falsch; o: number[] }>({
    id: 'ep26', karte: 'haltung', stufe: 3, familie: 'fehler', src: `${RB('113')} Nr. 5`,
    title: 'Motorschütz hält nicht richtig',
    gen: () => ({ f: pick<Falsch>(['bruecke', 'reihe', 'aus', 'oeffner']), o: mische(4) }),
    draw: (p) => planBild(schuetzFalsch(p.f), 'So wurde das Schütz angeschlossen'),
    text: () => 'Ein Förderband hat einen Drehstrommotor. Das Schütz –QA1 schaltet ihn. Ein Schütz ist ein Relais für grosse Ströme. Der Hauptstromkreis mit dem Motor ist nicht gezeichnet: Zieht –QA1 an, läuft der Motor. <b>Hier ist –SF1 AUS und –SF2 EIN.</b> Die Leuchte –PF1 zeigt «Motor läuft». Der Steuerstromkreis hat hier 24\u00a0V. Beim Anschliessen des Haltekontakts im Strompfad 2 ging etwas schief.<br>a) Was passiert mit diesem Plan?<br>b) Verdrahte ihn richtig: EIN kurz drücken startet, AUS stoppt und hat Vorrang.',
    asks: (p) => [
      wahl('a) Folge des Fehlers', p.o, FALSCH[p.f].folge, (Object.keys(FALSCH) as Falsch[]).filter((x) => x !== p.f).map((x) => [FALSCH[x].folge, FALSCH[x].sonst])),
      { ...schaltplan(schuetz), k: 'b) Leitungen verbinden' },
    ],
    tipps: () => ['Spiele durch: EIN drücken, EIN loslassen, AUS drücken. Wo fliesst der Strom zur Spule?', 'Der Haltekontakt ist ein Schliesser. Er darf nur den EIN-Taster überbrücken.', 'Er beginnt zwischen –SF1 und –SF2 und endet an der Spule.'],
    loesung: (p) => [`a) ${FALSCH[p.f].folge} ${FALSCH[p.f].grund}`, 'b) –SF1 (Öffner), –SF2 (Schliesser) und die Spule –QA1 liegen in Reihe.', 'Der Schliesser 13–14 liegt parallel zu –SF2, also hinter –SF1.', 'AUS unterbricht beide Wege. Die Selbsthaltung ist löschdominant.', 'Fällt der Strom aus, fällt auch das Schütz ab. Der Motor läuft danach nicht von selbst wieder an.'],
    loesungsbild: () => zustandsbild(schuetz, [{ tippe: ['–SF2'] }], { titel: 'Richtig: –SF2 losgelassen, der Motor läuft weiter' }),
  }),
  task<{ w: number; o: number[]; o2: number[] }>({
    id: 'ep27', karte: 'haltung', stufe: 3, familie: 'umgekehrt', src: `${RB('111–113')}`,
    title: 'Plan und Gleichung',
    gen: () => ({ w: pick([0, 1, 2, 3]), o: mische(4), o2: mische(4) }),
    draw: (p) => planBild(gleichungsplan(WECHSEL[p.w][0]), 'Vorschub einer Bohreinheit'),
    text: (p) => `Das Relais –KF1 schaltet den Vorschub einer Bohreinheit. –SF1 ist EIN, –SF2 ist AUS. Der Sensor –BG1 schliesst, wenn ein Werkstück eingelegt ist. <b>Startpfad</b> = Weg über –SF1. <b>Haltepfad</b> = Weg über den Kontakt –KF1. <b>Gemeinsamer Pfad</b> = das Stück vor der Spule, durch das beide Wege gehen. In den Gleichungen ist –KF1 rechts der Zustand vorher (A<sub>n</sub>), der Strich bedeutet «nicht gedrückt».<br>a) Welche Gleichung gehört zum Plan?<br>b) Neu soll gelten: <b>–KF1 = ${gl(FORM[WECHSEL[p.w][1]])}</b>. Was änderst du am Plan?`,
    asks: (p) => {
      const [von, nach, r] = WECHSEL[p.w];
      const da = (i: number) => (i === (von === 'setz' ? 0 : 1) || i === (von === 'immer' ? 3 : 2));
      return [
        wahlHtml('a) –KF1 =', p.o, gl(FORM[von]), (['start', 'setz', 'immer', 'oder'] as const).filter((x) => x !== von).map((x) => [gl(FORM[x]), FORM_WARUM[x]])),
        wahl('b) Änderung am Plan', p.o2, UMBAU[r], UMBAU.map((u, i) => [u, i] as const).filter(([, i]) => i !== r).map(([u, i]) => [u, da(i) ? 'Dort liegt dieser Kontakt schon. Damit ändert sich nichts.' : `Vergleiche die Gleichungen: ${nach === 'setz' || von === 'setz' ? '–SF2' : '–BG1'} wechselt den Platz, der andere Kontakt bleibt.`])),
      ];
    },
    tipps: () => ['In Reihe = UND (∧). Parallel = ODER (∨). Öffner = Strich.', 'Schreibe zuerst jeden Weg einzeln auf: Startpfad, dann Haltepfad. Verbinde sie mit ∨.', 'Was im gemeinsamen Pfad liegt, steht ausserhalb der Klammer.'],
    loesung: (p) => {
      const [von, nach, r] = WECHSEL[p.w];
      const heute: Record<Form, string> = {
        start: '–SF1 und –BG1 in Reihe, parallel dazu –KF1. –SF2 liegt im gemeinsamen Pfad.',
        setz: '–SF1 und –BG1 in Reihe. Parallel dazu –KF1 und –SF2 in Reihe.',
        immer: '–SF1 und –KF1 parallel. –BG1 und –SF2 liegen im gemeinsamen Pfad.',
      };
      const wirkung: Record<Form, string> = {
        start: 'AUS gewinnt. Das Werkstück muss nur beim Start da sein.',
        setz: 'EIN gewinnt, wenn ein Werkstück da ist. AUS löscht nur das Halten.',
        immer: 'AUS gewinnt. Nimmt man das Werkstück heraus, fällt –KF1 sofort ab.',
      };
      return [`a) ${heute[von]}`, `–KF1 = ${gl(FORM[von])}`, `b) ${UMBAU[r]}. ${heute[nach]}`, `Wirkung vorher: ${wirkung[von]}`, `Wirkung nachher: ${wirkung[nach]}`];
    },
    loesungsbild: (p) => planBild(gleichungsplan(WECHSEL[p.w][1]), 'b) Geänderter Plan'),
  }),
  task<{ f: number; o: number[]; o2: number[]; o3: number[] }>({
    id: 'ep28', karte: 'haltung', stufe: 2, familie: 'begruenden', src: `${FK('590')}, ${RB('113').replace('nach ', '')} Nr. 3 und 4`,
    title: 'Selbsthaltung nötig oder nicht?',
    gen: () => ({ f: pick([0, 1]), o: mische(4), o2: mische(4), o3: mische(4) }),
    draw: () => planBild(stellglieder, 'Zwei Stellglieder für doppeltwirkende Zylinder'),
    text: (p) => `Links das Ventil –QM1 mit einem Magneten und Rückstellfeder. Rechts das Impulsventil –QM2 mit zwei Magneten.<br>a) Ein Taster gibt nur einen kurzen Impuls. Trotzdem soll der Zylinder ganz ausfahren und draussen bleiben. Welches Ventil braucht dafür eine Selbsthaltung?<br>b) ${FAELLE28[p.f].text} Welches Ventil wählst du?<br>c) –MM1 ist ausgefahren. Ein Relais mit Selbsthaltung hält den Magneten von –QM1. Der Strom fällt aus und kommt nach einer Minute wieder. Die Druckluft bleibt da. Niemand drückt eine Taste.`,
    asks: (p) => {
      const imp = FAELLE28[p.f].impuls, w = FAELLE28[p.f].warum;
      const O: [string, string][] = [
        ['–QM1, es schaltet ohne Strom zurück', `Das stimmt für –QM1, passt hier aber nicht. ${w}`],
        ['–QM2, es bleibt ohne Strom stehen', `Das stimmt für –QM2, passt hier aber nicht. ${w}`],
        ['–QM1, es bleibt ohne Strom stehen', '–QM1 hat eine Feder. Ohne Strom drückt sie das Ventil zurück.'],
        ['–QM2, es schaltet ohne Strom zurück', '–QM2 hat keine Feder. Zum Umschalten braucht es einen Impuls auf den anderen Magneten.'],
      ];
      const r = imp ? 1 : 0;
      return [
        wahl('a) Selbsthaltung braucht', p.o, 'nur –QM1', [
          ['nur –QM2', '–QM2 speichert selbst. Ein kurzer Impuls genügt, dann bleibt es stehen.'],
          ['beide Ventile', '–QM2 hat keine Feder. Es bleibt nach dem Impuls stehen und braucht kein Relais zum Halten.'],
          ['kein Ventil', 'Bei –QM1 drückt die Feder das Ventil zurück, sobald der Strom weg ist.'],
        ]),
        wahl('b) Du wählst', p.o2, O[r][0], O.filter((_, i) => i !== r)),
        wahl('c) Der Zylinder –MM1', p.o3, 'fährt ein und bleibt eingefahren', [
          ['fährt ein und danach wieder aus', 'Das Relais ist abgefallen, sein Haltekontakt ist offen. Es zieht erst wieder an, wenn jemand EIN drückt.'],
          ['bleibt immer ganz ausgefahren', 'Ohne Strom fällt der Magnet ab. Die Feder schaltet –QM1 zurück, der Zylinder fährt ein.'],
          ['bleibt in der Mitte des Hubs stehen', '–QM1 hat keine Mittelstellung. Die Feder schaltet es ganz zurück.'],
        ]),
      ];
    },
    tipps: () => ['Was drückt das Ventil zurück, wenn der Magnet keinen Strom mehr hat?', '–QM1 hat nur eine stabile Stellung (monostabil). –QM2 hat zwei stabile Stellungen (bistabil).', 'Eine Selbsthaltung lebt vom Strom. Ist er einmal weg, ist das Signal gelöscht.'],
    loesung: (p) => ['a) Nur –QM1: Die Feder schaltet es zurück, sobald der Magnet stromlos ist. Das Relais muss den Strom halten. –QM2 speichert das Signal mechanisch.', `b) ${FAELLE28[p.f].impuls ? '–QM2' : '–QM1'}. ${FAELLE28[p.f].warum}`, 'c) Das Relais fällt ab, die Feder schaltet –QM1 zurück, der Zylinder fährt ein. Kommt der Strom wieder, ist der Haltekontakt offen. Erst ein neuer Druck auf EIN startet wieder.', 'Das ist ein Vorteil: Die Maschine läuft nach einem Stromausfall nicht von selbst an.'],
    loesungsbild: () => zustandsbild(stellglieder, [], { start: { '–QM2': 1, '–MM2': 1 }, titel: 'Vorher beide ausgefahren, jetzt Stromausfall: orange = unter Druck' }),
  }),
  task<{ o: number[] }>({
    id: 'ep45', karte: 'haltung', stufe: 3, familie: 'kette', knobel: true, src: `${RB('113')} Nr. 4`,
    title: 'Gitterabsperrung mit Federventil',
    gen: () => ({ o: mische(4) }),
    text: () => 'Ein Gitter sperrt den Weg zu einer Anlage. Zylinder ausgefahren = Gitter unten. Bei Stromausfall soll es von selbst nach oben fahren. Darum hat –QM1 eine Rückstellfeder. <b>Ab</b> geht es mit –SF1 oder –SF2, aber der Start wirkt nur, wenn das Gitter ganz oben ist (–BG1). Das gilt auch, wenn jemand den Taster gedrückt hält. Kurz tippen genügt, das Gitter bleibt unten. <b>Auf</b> geht es mit –SF3 oder –SF4. «Auf» hat Vorrang. –BG1 ist ein Schliesser. Er ist in Grundstellung betätigt gezeichnet, also geschlossen (Doppelpfeil). –BG2 brauchst du hier nicht.<br>a) Welche Funktionsgleichung gilt für –KF1? Rechts vom Gleichheitszeichen ist –KF1 der Zustand vorher (A<sub>n</sub>), der Strich bedeutet «nicht gedrückt».<br>b) Verdrahte den Plan.',
    asks: (p) => [
      wahlHtml('a) –KF1 =', p.o, gl(GITTER.richtig), [
        [gl(GITTER.gemeinsam), 'So wirkt –BG1 auch auf das Halten. Sobald das Gitter losfährt, öffnet –BG1 und das Relais fällt ab.'],
        [gl(GITTER.parallel), 'So startet das Gitter ohne Taster, sobald es oben ist. –BG1 muss mit UND zu den EIN-Tastern.'],
        [gl(GITTER.beideAus), 'So müsste man –SF3 und –SF4 zusammen drücken. Einer allein soll genügen.'],
      ]),
      { ...schaltplan(gitterFeder), k: 'b) Leitungen verbinden' },
    ],
    tipps: () => ['Welche Bedingung gilt nur beim Start, welche immer? Was passiert mit –BG1, wenn das Gitter losfährt?', '–SF1 und –SF2 parallel, danach –BG1 in Reihe. Das ist der Startpfad.', 'Der Haltekontakt 13–14 endet hinter –BG1. –SF3 und –SF4 liegen danach in Reihe vor der Spule.'],
    loesung: () => [`a) –KF1 = ${gl(GITTER.richtig)}`, 'b) Startpfad: –SF1 und –SF2 parallel, dann –BG1 in Reihe. In Grundstellung ist das Gitter oben, –BG1 ist geschlossen.', 'Der Schliesser 13–14 überbrückt den ganzen Startpfad. Beim Losfahren öffnet –BG1, das Relais hält sich trotzdem.', 'Hält jemand «Ab» gedrückt, wirkt der Start nach «Auf» erst wieder, wenn das Gitter ganz oben ist: Unterwegs ist –BG1 offen.', '–SF3 und –SF4 sind Öffner in Reihe vor der Spule. Jeder allein löscht, und «Auf» gewinnt: löschdominant.', 'Fällt der Strom aus, fällt –KF1 ab. Die Feder schaltet –QM1 zurück, das Gitter fährt nach oben, solange Druckluft da ist.'],
    loesungsbild: () => zustandsbild(gitterFeder, [{ tippe: ['–SF2'] }], { titel: '–SF2 kurz gedrückt: Das Gitter bleibt unten' }),
  }),
];
