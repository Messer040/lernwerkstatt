// Alle Stromlaufpläne des Kapitels «Relais- und Schützsteuerungen». Anleitung: docs/SCHALTPLAN.md.
// Referenz: Automatiker-Lehrgang s084-1 bis s096-3 (Aufbau der Pfade), TB S. 446–447 (Schaltzeichen, Klemmen). Eigene Situationen, Namen nach TB S. 432.
import type { PlanDef, PlatzDef } from '../schaltung/plan';
import type { TKontakt, TLast, Teil } from '../schaltung/teile';
import { Anlage, type Fall } from '../schaltung/sim';
import { leitung } from '../schaltung/plan';
import { E, NICHT, ODER, UND, type Ausdruck } from '../logik/logik';

const ko = (n: string, x: number, y: number, art: 's' | 'o', o: Partial<TKontakt> = {}): TKontakt => ({ t: 'kontakt', n, x, y, art, ...o });
/** Relaiskontakt mit Klemmen */
const rk = (id: string, n: string, x: number, y: number, art: 's' | 'o', nr?: [string, string], bet: TKontakt['bet'] = 'relais'): TKontakt => ({ t: 'kontakt', id, n, x, y, art, bet, ...(nr ? { nr } : {}) });
const la = (n: string, x: number, y: number, art: TLast['art'], o: Partial<TLast> = {}): TLast => ({ t: 'last', n, x, y, art, ...o });
const netz = (pfade: number[], yu: number): Teil => ({ t: 'netz', x: pfade[0] - 40, x2: pfade[pfade.length - 1] + 40, yo: 50, yu, pfade });

// ---------- rs1: Grundschaltungen ----------
export type Grund = 'und' | 'oder' | 'nicht';
export const grundschaltung = (g: Grund): PlanDef => {
  const kf = ['Der Schliesser –KF1 schaltet die Leuchte. Er braucht 24 V.', 'Zieht –KF1 an, leuchtet –PF1.'];
  if (g === 'und') return {
    hoehe: 385,
    teile: [netz([240, 400], 350), ko('–SF1', 240, 75, 's'), ko('–SF2', 240, 170, 's'), la('–KF1', 240, 265, 'relais'), rk('KF1a', '–KF1', 400, 75, 's', ['13', '14']), la('–PF1', 400, 265, 'leuchte')],
    fest: ['–KF1.u > -', '–PF1.u > -'],
    soll: [['–SF1.o > +', 'Der Strompfad beginnt an +24 V.'], ['–SF1.u > –SF2.o', 'UND: beide Taster in Reihe.'], ['–SF2.u > –KF1.o', 'Erst hinter beiden Tastern kommt die Spule.'], ['KF1a.o > +', kf[0]], ['KF1a.u > –PF1.o', kf[1]]],
    faelle: [{ schritte: [{ druecke: ['–SF1'], dann: { '–PF1': 0 } }] }, { schritte: [{ druecke: ['–SF2'], dann: { '–PF1': 0 } }] }, { schritte: [{ druecke: ['–SF1', '–SF2'], dann: { '–KF1': 1, '–PF1': 1 } }, { los: ['–SF1', '–SF2'], dann: { '–PF1': 0 } }] }],
  };
  if (g === 'oder') return {
    hoehe: 330,
    teile: [netz([180, 310, 450], 295), ko('–SF1', 180, 75, 's'), ko('–SF2', 310, 75, 's'), la('–KF1', 180, 210, 'relais'), rk('KF1a', '–KF1', 450, 75, 's', ['13', '14']), la('–PF1', 450, 210, 'leuchte')],
    fest: ['–KF1.u > -', '–PF1.u > -', '–SF1.o > +'],
    soll: [['–SF2.o > +', 'Auch der zweite Taster braucht 24 V.'], ['–SF1.u > –KF1.o', '–SF1 allein kann das Relais einschalten.'], ['–SF2.u > –KF1.o', 'ODER: –SF2 liegt parallel zu –SF1.'], ['KF1a.o > +', kf[0]], ['KF1a.u > –PF1.o', kf[1]]],
    faelle: [{ schritte: [{ druecke: ['–SF1'], dann: { '–KF1': 1, '–PF1': 1 } }, { los: ['–SF1'], dann: { '–PF1': 0 } }] }, { schritte: [{ druecke: ['–SF2'], dann: { '–KF1': 1, '–PF1': 1 } }] }],
  };
  return {
    hoehe: 290,
    teile: [netz([240, 400], 255), ko('–SF1', 240, 75, 'o'), la('–KF1', 240, 170, 'relais'), rk('KF1a', '–KF1', 400, 75, 's', ['13', '14']), la('–PF1', 400, 170, 'leuchte')],
    fest: ['–KF1.u > -', '–PF1.u > -'],
    plaetze: [{ teil: '–SF1', name: 'Taster –SF1', optionen: [{ id: 's', label: 'Schliesser', aendert: { art: 's' }, msg: 'Mit einem Schliesser leuchtet –PF1 nur, wenn du drückst. Verlangt ist das Gegenteil.' }, { id: 'o', label: 'Öffner', aendert: { art: 'o' } }], richtig: 'o', warum: 'Der Öffner kehrt das Signal um: gedrückt = kein Strom.' }],
    soll: [['–SF1.o > +', 'Der Strompfad beginnt an +24 V.'], ['–SF1.u > –KF1.o', 'In Ruhe fliesst Strom durch die Spule, –KF1 ist angezogen.'], ['KF1a.o > +', kf[0]], ['KF1a.u > –PF1.o', 'Solange –KF1 angezogen ist, leuchtet –PF1.']],
    faelle: [{ schritte: [{ druecke: ['–SF1'], dann: { '–KF1': 0, '–PF1': 0 } }, { los: ['–SF1'], dann: { '–KF1': 1, '–PF1': 1 } }] }],
  };
};

// ---------- rs2: zwei Wege zum NICHT ----------
export const zweiNicht: PlanDef = {
  hoehe: 290,
  teile: [
    netz([130, 260, 430, 560], 255),
    ko('–SF1', 130, 75, 'o'), la('–KF1', 130, 170, 'relais'), rk('KF1a', '–KF1', 260, 75, 's', ['13', '14']), la('–PF1', 260, 170, 'leuchte'),
    ko('–SF2', 430, 75, 's'), la('–KF2', 430, 170, 'relais'), rk('KF2a', '–KF2', 560, 75, 'o', ['21', '22']), la('–PF2', 560, 170, 'leuchte'),
  ],
  fest: ['–SF1.o > +', '–SF1.u > –KF1.o', '–KF1.u > -', 'KF1a.o > +', 'KF1a.u > –PF1.o', '–PF1.u > -', '–SF2.o > +', '–SF2.u > –KF2.o', '–KF2.u > -', 'KF2a.o > +', 'KF2a.u > –PF2.o', '–PF2.u > -'],
  soll: [], faelle: [],
};

// ---------- rs3, rs4: Kombinationen ----------
export type Kombi = 'a' | 'b' | 'c' | 'd';
const S1 = E('S1'), S2 = E('S2'), S3 = E('S3');
export const FORMEL: Record<Kombi, Ausdruck> = { a: ODER(UND(S1, S2), S3), b: UND(ODER(S1, S2), NICHT(S3)), c: UND(ODER(S1, S2), S3), d: UND(S1, ODER(NICHT(S2), S3)) };
export const WORTE: Record<Kombi, string> = { a: '(–SF1 und –SF2) oder –SF3', b: '(–SF1 oder –SF2) und nicht –SF3', c: '(–SF1 oder –SF2) und –SF3', d: '–SF1 und (nicht –SF2 oder –SF3)' };
/** Alle Drückfälle mit 3 Tastern, aus der Gleichung gerechnet. */
const alleFaelle = (f: (s: [boolean, boolean, boolean]) => boolean): Fall[] => [1, 2, 3, 4, 5, 6, 7].map((i) => {
  const d = [1, 2, 4].map((b) => !!(i & b)) as [boolean, boolean, boolean];
  return { schritte: [{ druecke: ['–SF1', '–SF2', '–SF3'].filter((_, j) => d[j]), dann: { '–KF1': f(d) ? 1 : 0, '–PF1': f(d) ? 1 : 0 } }] };
});
export const kombi = (k: Kombi): PlanDef => {
  const X = [180, 310, 460], rest: Teil[] = [rk('KF1a', '–KF1', X[2], 75, 's', ['13', '14']), la('–PF1', X[2], 265, 'leuchte'), la('–KF1', X[0], 265, 'relais')];
  const fest = ['–KF1.u > -', '–PF1.u > -', 'KF1a.o > +', 'KF1a.u > –PF1.o'];
  if (k === 'a') return {
    hoehe: 385, fest, teile: [netz(X, 350), ko('–SF1', X[0], 75, 's'), ko('–SF2', X[0], 170, 's'), ko('–SF3', X[1], 75, 's'), ...rest],
    soll: [['–SF1.o > +', '–SF1 beginnt an 24 V.'], ['–SF1.u > –SF2.o', '–SF1 und –SF2 in Reihe: UND.'], ['–SF2.u > –KF1.o', 'Hinter –SF2 kommt die Spule.'], ['–SF3.o > +', '–SF3 beginnt auch an 24 V.'], ['–SF3.u > –KF1.o', '–SF3 überbrückt beide Taster zusammen: ODER.']],
    faelle: alleFaelle(([a, b, c]) => (a && b) || c),
  };
  if (k === 'd') return {
    hoehe: 385, fest, teile: [netz(X, 350), ko('–SF1', X[0], 75, 's'), ko('–SF2', X[0], 170, 'o'), ko('–SF3', X[1], 170, 's'), ...rest],
    soll: [['–SF1.o > +', '–SF1 beginnt an 24 V.'], ['–SF1.u > –SF2.o', 'Alles liegt hinter –SF1.'], ['–SF3.o > –SF1.u', '–SF3 liegt parallel zu –SF2.'], ['–SF2.u > –KF1.o', 'Hinter –SF2 kommt die Spule.'], ['–SF3.u > –KF1.o', 'Auch –SF3 führt zur Spule.']],
    faelle: alleFaelle(([a, b, c]) => a && (!b || c)),
  };
  return {
    hoehe: 385, fest, teile: [netz(X, 350), ko('–SF1', X[0], 75, 's'), ko('–SF2', X[1], 75, 's'), ko('–SF3', X[0], 170, k === 'b' ? 'o' : 's'), ...rest],
    ...(k === 'b' ? { plaetze: [{ teil: '–SF3', name: 'Taster –SF3', optionen: [{ id: 's', label: 'Schliesser', aendert: { art: 's' }, msg: 'Das wäre «und –SF3». Verlangt ist «und nicht –SF3».' }, { id: 'o', label: 'Öffner', aendert: { art: 'o' } }], richtig: 'o', warum: '«nicht –SF3» = Öffner: Gedrückt unterbricht er.' }] satisfies PlatzDef[] } : {}),
    soll: [['–SF1.o > +', '–SF1 beginnt an 24 V.'], ['–SF2.o > +', '–SF2 beginnt auch an 24 V.'], ['–SF1.u > –SF3.o', 'Die ODER-Gruppe führt auf –SF3.'], ['–SF2.u > –SF3.o', '–SF2 liegt parallel zu –SF1: ODER.'], ['–SF3.u > –KF1.o', '–SF3 liegt in Reihe zu beiden: UND.']],
    faelle: alleFaelle(([a, b, c]) => (a || b) && (k === 'b' ? !c : c)),
  };
};

// ---------- rs5: Licht von zwei Enden schalten ----------
export const zweiEnden: PlanDef = {
  hoehe: 385,
  teile: [
    netz([140, 260, 390, 520], 350),
    ko('–SF1', 140, 75, 's', { bet: 'schalter' }), la('–KF1', 140, 265, 'relais'), ko('–SF2', 260, 75, 's', { bet: 'schalter' }), la('–KF2', 260, 265, 'relais'),
    rk('KF1a', '–KF1', 390, 75, 's', ['13', '14']), rk('KF2b', '–KF2', 390, 170, 'o', ['21', '22']), rk('KF1b', '–KF1', 520, 75, 'o', ['21', '22']), rk('KF2a', '–KF2', 520, 170, 's', ['13', '14']),
    la('–PF1', 390, 265, 'leuchte'),
  ],
  fest: ['–SF1.o > +', '–SF1.u > –KF1.o', '–KF1.u > -', '–SF2.o > +', '–SF2.u > –KF2.o', '–KF2.u > -', '–PF1.u > -'],
  soll: [
    ['KF1a.o > +', 'Weg 1 beginnt an 24 V.'], ['KF1a.u > KF2b.o', 'Weg 1: –KF1 angezogen und –KF2 abgefallen.'], ['KF2b.u > –PF1.o', 'Weg 1 führt zur Leuchte.'],
    ['KF1b.o > +', 'Weg 2 beginnt auch an 24 V.'], ['KF1b.u > KF2a.o', 'Weg 2: –KF1 abgefallen und –KF2 angezogen.'], ['KF2a.u > –PF1.o', 'Beide Wege liegen parallel: ODER.'],
  ],
  faelle: [
    { name: 'Von links nach rechts', schritte: [{ druecke: ['–SF1'], dann: { '–PF1': 1 } }, { druecke: ['–SF2'], dann: { '–PF1': 0 } }, { los: ['–SF1'], dann: { '–PF1': 1 } }, { los: ['–SF2'], dann: { '–PF1': 0 } }] },
    { name: 'Von rechts nach links', schritte: [{ druecke: ['–SF2'], dann: { '–PF1': 1 } }, { druecke: ['–SF1'], dann: { '–PF1': 0 } }] },
  ],
};

// ---------- rs7, rs8: zwei Bedienstellen ----------
export const zweiStellen: PlanDef = {
  hoehe: 480,
  teile: [
    netz([150, 260, 370, 500], 445),
    ko('–SF1', 150, 75, 'o'), ko('–SF3', 150, 170, 'o'), ko('–SF2', 150, 265, 's'), ko('–SF4', 260, 265, 's'), rk('KF1a', '–KF1', 370, 265, 's', ['13', '14']),
    la('–KF1', 150, 360, 'relais'), rk('KF1b', '–KF1', 500, 75, 's', ['23', '24']), la('–PF1', 500, 360, 'leuchte'),
  ],
  fest: ['–SF1.o > +', '–KF1.u > -', 'KF1b.o > +', 'KF1b.u > –PF1.o', '–PF1.u > -', '–SF2.u > –KF1.o'],
  soll: [
    ['–SF1.u > –SF3.o', 'Beide AUS in Reihe: Jeder allein unterbricht.'], ['–SF3.u > –SF2.o', 'Hinter beiden AUS kommt der EIN-Taster.'],
    ['–SF4.o > –SF2.o', 'Der zweite EIN-Taster liegt parallel zum ersten.'], ['–SF4.u > –SF2.u', 'Jeder EIN-Taster allein genügt.'],
    ['KF1a.o > –SF2.o', 'Der Haltekontakt beginnt hinter den AUS-Tastern.'], ['KF1a.u > –SF2.u', 'Der Haltekontakt liegt parallel zu beiden EIN-Tastern.'],
  ],
  faelle: [
    { name: 'Halle ein, Büro aus', schritte: [{ tippe: ['–SF2'], dann: { '–PF1': 1 } }, { tippe: ['–SF3'], dann: { '–PF1': 0 } }] },
    { name: 'Büro ein, Halle aus', schritte: [{ tippe: ['–SF4'], dann: { '–PF1': 1 } }, { tippe: ['–SF1'], dann: { '–PF1': 0 } }] },
    { name: 'EIN und AUS zugleich', schritte: [{ druecke: ['–SF2', '–SF1'], dann: { '–PF1': 0 } }] },
    { name: 'EIN und AUS zugleich', schritte: [{ druecke: ['–SF4', '–SF3'], dann: { '–PF1': 0 } }] },
  ],
};
/** rs8: AUS-Taster parallel statt in Reihe */
export const ausParallel: PlanDef = {
  hoehe: 385,
  teile: [
    netz([150, 280, 400, 520], 350),
    ko('–SF1', 150, 75, 'o'), ko('–SF3', 280, 75, 'o'), ko('–SF2', 150, 170, 's'), ko('–SF4', 280, 170, 's'), rk('KF1a', '–KF1', 400, 170, 's', ['13', '14']),
    la('–KF1', 150, 265, 'relais'), rk('KF1b', '–KF1', 520, 75, 's', ['23', '24']), la('–PF1', 520, 265, 'leuchte'),
  ],
  fest: ['–SF1.o > +', '–SF3.o > +', '–SF1.u > –SF2.o', '–SF3.u > –SF1.u', '–SF4.o > –SF3.u', 'KF1a.o > –SF4.o', '–SF2.u > –KF1.o', '–SF4.u > –SF2.u', 'KF1a.u > –SF4.u', '–KF1.u > -', 'KF1b.o > +', 'KF1b.u > –PF1.o', '–PF1.u > -'],
  soll: [], faelle: [],
};

// ---------- rs9: Leuchte «frei» ----------
export const frei: PlanDef = {
  hoehe: 385,
  teile: [
    netz([130, 230, 340, 440, 550], 350),
    ko('–SF3', 130, 75, 'o'), ko('–SF1', 130, 170, 's'), rk('KF1a', '–KF1', 230, 170, 's', ['13', '14']), la('–KF1', 130, 265, 'relais'),
    ko('–SF2', 340, 170, 's'), rk('KF2a', '–KF2', 440, 170, 's', ['13', '14']), la('–KF2', 340, 265, 'relais'),
    rk('KF1b', '–KF1', 550, 75, 'o', ['21', '22']), rk('KF2b', '–KF2', 550, 170, 'o', ['21', '22']), la('–PF1', 550, 265, 'leuchte'),
  ],
  fest: ['–SF3.o > +', '–SF3.u > –SF1.o', '–SF1.u > –KF1.o', 'KF1a.o > –SF1.o', 'KF1a.u > –SF1.u', '–KF1.u > -', '–KF2.u > -', '–PF1.u > -', '–SF2.u > –KF2.o'],
  soll: [
    ['–SF2.o > –SF3.u', '–SF3 muss auch –KF2 abschalten. Darum beginnt der zweite Zweig hinter –SF3.'], ['KF2a.o > –SF2.o', 'Der Haltekontakt von –KF2 beginnt auch hinter –SF3.'], ['KF2a.u > –SF2.u', 'Der Haltekontakt liegt parallel zu –SF2.'],
    ['KF1b.o > +', 'Der Leuchtenpfad beginnt an 24 V.'], ['KF1b.u > KF2b.o', 'Beide Öffner in Reihe: nur wenn keines der Relais angezogen hat.'], ['KF2b.u > –PF1.o', 'Hinter beiden Öffnern kommt die Leuchte.'],
  ],
  faelle: [
    { name: 'Platz 1', schritte: [{ tippe: ['–SF1'], dann: { '–KF1': 1, '–KF2': 0, '–PF1': 0 } }, { druecke: ['–SF3'], dann: { '–KF1': 0, '–PF1': 1 } }] },
    { name: 'Platz 2', schritte: [{ tippe: ['–SF2'], dann: { '–KF1': 0, '–KF2': 1, '–PF1': 0 } }, { tippe: ['–SF3'], dann: { '–KF2': 0, '–PF1': 1 } }] },
    { name: 'Beide Plätze', schritte: [{ tippe: ['–SF1'], dann: { '–PF1': 0 } }, { tippe: ['–SF2'], dann: { '–KF1': 1, '–KF2': 1, '–PF1': 0 } }, { tippe: ['–SF3'], dann: { '–KF1': 0, '–KF2': 0, '–PF1': 1 } }] },
  ],
};

// ---------- rs10: Verriegelung am Hallentor ----------
const X6 = [116, 208, 310, 402, 496, 592];
const verrOpt = (teil: string, eigen: string, fremd: string): PlatzDef => ({
  teil, name: `Kontakt ${fremd} vor der Spule ${eigen}`,
  optionen: [{ id: 's', label: 'Schliesser', aendert: { art: 's', nr: ['23', '24'] }, msg: `Ein Schliesser ist in Ruhe offen. ${eigen} könnte nie anziehen.` }, { id: 'o', label: 'Öffner', aendert: { art: 'o' } }],
  richtig: 'o', warum: `Zieht ${fremd} an, öffnet er den Weg zur Spule ${eigen}.`,
});
export const tor: PlanDef = {
  hoehe: 480,
  teile: [
    netz(X6, 445),
    ko('–SF1', X6[0], 75, 'o'), ko('–SF2', X6[0], 170, 's'), rk('QA1a', '–QA1', X6[1], 170, 's', ['13', '14']), rk('QA2b', '–QA2', X6[0], 265, 'o', ['21', '22']), la('–QA1', X6[0], 360, 'relais'),
    ko('–SF3', X6[2], 170, 's'), rk('QA2a', '–QA2', X6[3], 170, 's', ['13', '14']), rk('QA1b', '–QA1', X6[2], 265, 'o', ['21', '22']), la('–QA2', X6[2], 360, 'relais'),
    rk('QA1c', '–QA1', X6[4], 75, 's'), la('–PF1', X6[4], 360, 'leuchte'), rk('QA2c', '–QA2', X6[5], 75, 's'), la('–PF2', X6[5], 360, 'leuchte'),
  ],
  fest: ['–SF1.o > +', '–SF1.u > –SF2.o', '–SF3.o > –SF1.u', 'QA1a.o > –SF1.u', 'QA2a.o > –SF1.u', 'QA1a.u > –SF2.u', '–QA1.u > -', '–QA2.u > -', 'QA1c.o > +', 'QA1c.u > –PF1.o', '–PF1.u > -', 'QA2c.o > +', 'QA2c.u > –PF2.o', '–PF2.u > -'],
  plaetze: [verrOpt('QA2b', '–QA1', '–QA2'), verrOpt('QA1b', '–QA2', '–QA1')],
  soll: [
    ['–SF2.u > QA2b.o', 'Der Weg zur Spule –QA1 geht durch den Kontakt von –QA2.'], ['QA2b.u > –QA1.o', 'Nur wenn –QA2 abgefallen ist, bekommt –QA1 Strom.'],
    ['–SF3.u > QA1b.o', 'Der Weg zur Spule –QA2 geht durch den Kontakt von –QA1.'], ['QA1b.u > –QA2.o', 'Nur wenn –QA1 abgefallen ist, bekommt –QA2 Strom.'],
    ['QA2a.u > –SF3.u', 'Der Haltekontakt von –QA2 liegt parallel zu –SF3.'],
  ],
  faelle: [
    { name: 'Tor auf', schritte: [{ tippe: ['–SF2'], dann: { '–QA1': 1, '–QA2': 0 } }, { tippe: ['–SF3'], dann: { '–QA1': 1, '–QA2': 0 } }, { tippe: ['–SF1'], dann: { '–QA1': 0 } }] },
    { name: 'Tor zu', schritte: [{ tippe: ['–SF3'], dann: { '–QA1': 0, '–QA2': 1 } }, { tippe: ['–SF2'], dann: { '–QA1': 0, '–QA2': 1 } }, { tippe: ['–SF1'], dann: { '–QA2': 0 } }] },
  ],
};

// ---------- rs11, rs14: Verriegelung zum Lesen ----------
/** falsch: Die Namen der beiden Verriegelungskontakte sind vertauscht (jedes Relais unterbricht sich selbst). */
export const verriegelt = (falsch = false): PlanDef => ({
  hoehe: 480,
  teile: [
    netz(X6, 445),
    ko('–SF1', X6[0], 75, 'o'), ko('–SF2', X6[0], 170, 's'), rk('KF1a', '–KF1', X6[1], 170, 's', ['13', '14']), rk('V1', falsch ? '–KF1' : '–KF2', X6[0], 265, 'o', ['21', '22']), la('–KF1', X6[0], 360, 'relais'),
    ko('–SF3', X6[2], 75, 'o'), ko('–SF4', X6[2], 170, 's'), rk('KF2a', '–KF2', X6[3], 170, 's', ['13', '14']), rk('V2', falsch ? '–KF2' : '–KF1', X6[2], 265, 'o', ['21', '22']), la('–KF2', X6[2], 360, 'relais'),
    rk('KF1c', '–KF1', X6[4], 75, 's'), la('–PF1', X6[4], 360, 'leuchte'), rk('KF2c', '–KF2', X6[5], 75, 's'), la('–PF2', X6[5], 360, 'leuchte'),
  ],
  fest: ['–SF1.o > +', '–SF1.u > –SF2.o', 'KF1a.o > –SF2.o', 'KF1a.u > –SF2.u', '–SF2.u > V1.o', 'V1.u > –KF1.o', '–KF1.u > -', '–SF3.o > +', '–SF3.u > –SF4.o', 'KF2a.o > –SF4.o', 'KF2a.u > –SF4.u', '–SF4.u > V2.o', 'V2.u > –KF2.o', '–KF2.u > -', 'KF1c.o > +', 'KF1c.u > –PF1.o', '–PF1.u > -', 'KF2c.o > +', 'KF2c.u > –PF2.o', '–PF2.u > -'],
  soll: [], faelle: [],
});
export type Reaktion = 'K1an' | 'K1ab' | 'K2an' | 'K2ab' | 'nichts';
/** Tastenfolge am Plan durchspielen: Was ändert sich bei jedem Tastendruck? */
export function protokoll(d: PlanDef, tasten: string[]): Reaktion[] {
  const a = new Anlage(d.teile, (d.fest ?? []).map(leitung));
  a.laufe();
  return tasten.map((t) => {
    const v = [a.z.relais.has('–KF1'), a.z.relais.has('–KF2')]; a.schritt({ tippe: [t] });
    const n = [a.z.relais.has('–KF1'), a.z.relais.has('–KF2')];
    return v[0] !== n[0] ? (n[0] ? 'K1an' : 'K1ab') : v[1] !== n[1] ? (n[1] ? 'K2an' : 'K2ab') : 'nichts';
  });
}

// ---------- rs12, rs13: Umschalten ohne AUS ----------
export const umschalten: PlanDef = {
  hoehe: 480,
  teile: [
    netz(X6, 445),
    ko('–SF1', X6[0], 75, 'o'), ko('–SF2', X6[0], 170, 's'), rk('KF1a', '–KF1', X6[1], 170, 's', ['13', '14']), rk('KF2b', '–KF2', X6[1], 265, 'o', ['21', '22']), la('–KF1', X6[0], 360, 'relais'),
    ko('–SF3', X6[2], 170, 's'), rk('KF2a', '–KF2', X6[3], 170, 's', ['13', '14']), rk('KF1b', '–KF1', X6[3], 265, 'o', ['21', '22']), la('–KF2', X6[2], 360, 'relais'),
    rk('KF1c', '–KF1', X6[4], 75, 's'), la('–PF1', X6[4], 360, 'leuchte'), rk('KF2c', '–KF2', X6[5], 75, 's'), la('–PF2', X6[5], 360, 'leuchte'),
  ],
  fest: ['–SF1.o > +', '–SF1.u > –SF2.o', '–SF3.o > –SF1.u', 'KF1a.o > –SF1.u', 'KF2a.o > –SF1.u', '–KF1.u > -', '–KF2.u > -', 'KF1c.o > +', 'KF1c.u > –PF1.o', '–PF1.u > -', 'KF2c.o > +', 'KF2c.u > –PF2.o', '–PF2.u > -'],
  soll: [
    ['–SF2.u > –KF1.o', '–SF2 führt direkt zur Spule. So kann er –KF1 immer einschalten.'], ['KF1a.u > KF2b.o', 'Der Öffner von –KF2 liegt im Haltepfad von –KF1.'], ['KF2b.u > –KF1.o', 'Zieht –KF2 an, reisst die Selbsthaltung von –KF1 ab.'],
    ['–SF3.u > –KF2.o', '–SF3 führt direkt zur Spule –KF2.'], ['KF2a.u > KF1b.o', 'Der Öffner von –KF1 liegt im Haltepfad von –KF2.'], ['KF1b.u > –KF2.o', 'Zieht –KF1 an, reisst die Selbsthaltung von –KF2 ab.'],
  ],
  faelle: [
    { name: 'Rüsten zuerst', schritte: [{ tippe: ['–SF2'], dann: { '–PF1': 1, '–PF2': 0 } }, { tippe: ['–SF3'], dann: { '–PF1': 0, '–PF2': 1 } }, { tippe: ['–SF2'], dann: { '–PF1': 1, '–PF2': 0 } }, { tippe: ['–SF1'], dann: { '–PF1': 0, '–PF2': 0 } }] },
    { name: 'Automatik zuerst', schritte: [{ tippe: ['–SF3'], dann: { '–PF1': 0, '–PF2': 1 } }, { tippe: ['–SF1'], dann: { '–PF2': 0 } }] },
  ],
};

// ---------- Zeitrelais ----------
const zeitWahl = (teil: string, abfall: boolean, msg: string, warum: string): PlatzDef => ({
  teil, name: 'Zeitrelais –KF1',
  optionen: [{ id: 'an', label: 'anzugverzögert', aendert: { rueck: false }, ...(abfall ? { msg } : {}) }, { id: 'ab', label: 'abfallverzögert', aendert: { rueck: true }, ...(abfall ? {} : { msg }) }],
  richtig: abfall ? 'ab' : 'an', warum,
});
/** rs15: Warnleuchte sofort, Band später */
export const anlaufwarnung: PlanDef = {
  hoehe: 385,
  teile: [
    netz([170, 300, 470], 350), ko('–SF1', 170, 75, 's', { bet: 'schalter' }), la('–KF1', 170, 265, 'zeit'), la('–PF1', 300, 265, 'leuchte'),
    rk('KF1a', '–KF1', 470, 75, 's', ['17', '18'], 'zeit'), la('–QA1', 470, 265, 'relais'),
  ],
  fest: ['–KF1.u > -', '–PF1.u > -', '–QA1.u > -'],
  plaetze: [zeitWahl('–KF1', false, 'Dieses Relais zieht sofort an. Das Band würde ohne Warnung anlaufen.', 'Das Relais zieht erst nach der eingestellten Zeit an. So bleibt Zeit für die Warnung.')],
  soll: [
    ['–SF1.o > +', 'Der Schalter beginnt an 24 V.'], ['–SF1.u > –KF1.o', 'Der Schalter startet die Zeit.'], ['–SF1.u > –PF1.o', 'Die Warnleuchte liegt parallel zur Spule. Sie leuchtet sofort.'],
    ['KF1a.o > +', 'Der verzögerte Schliesser braucht 24 V.'], ['KF1a.u > –QA1.o', 'Nach der Zeit schaltet er das Schütz ein.'],
  ],
  faelle: [{ schritte: [{ druecke: ['–SF1'], vorZeit: { '–PF1': 1, '–QA1': 0 }, dann: { '–PF1': 1, '–QA1': 1 } }, { los: ['–SF1'], dann: { '–PF1': 0, '–QA1': 0 } }] }],
};
/** rs17: Treppenlicht */
export const treppenlicht: PlanDef = {
  hoehe: 385,
  teile: [
    netz([150, 270, 410, 530], 350), ko('–SF1', 150, 75, 's'), ko('–SF2', 270, 75, 's'), la('–KF1', 150, 265, 'zeit', { rueck: true }),
    rk('KF1a', '–KF1', 410, 75, 's', ['17', '18'], 'zeitrueck'), la('–PF1', 410, 265, 'leuchte'), la('–PF2', 530, 265, 'leuchte'),
  ],
  fest: ['–SF1.o > +', '–KF1.u > -', '–PF1.u > -', '–PF2.u > -'],
  plaetze: [zeitWahl('–KF1', true, 'Beim kurzen Tippen käme dieses Relais gar nie zum Anziehen.', 'Es zieht sofort an und fällt erst nach der eingestellten Zeit ab.')],
  soll: [
    ['–SF2.o > +', 'Der Taster im Obergeschoss braucht auch 24 V.'], ['–SF1.u > –KF1.o', '–SF1 schaltet das Zeitrelais.'], ['–SF2.u > –KF1.o', '–SF2 liegt parallel: Jeder Taster allein genügt.'],
    ['KF1a.o > +', 'Der verzögerte Schliesser braucht 24 V.'], ['KF1a.u > –PF1.o', 'Er schaltet das Licht unten.'], ['–PF2.o > –PF1.o', 'Das Licht oben liegt parallel dazu.'],
  ],
  faelle: [
    { name: 'Erdgeschoss', schritte: [{ tippe: ['–SF1'], vorZeit: { '–PF1': 1, '–PF2': 1 }, dann: { '–PF1': 0, '–PF2': 0 } }] },
    { name: 'Obergeschoss', schritte: [{ tippe: ['–SF2'], vorZeit: { '–PF1': 1, '–PF2': 1 }, dann: { '–PF1': 0, '–PF2': 0 } }] },
    { name: 'Taster festgehalten', schritte: [{ druecke: ['–SF1'], dann: { '–PF1': 1 } }, { los: ['–SF1'], vorZeit: { '–PF1': 1 }, dann: { '–PF1': 0 } }] },
  ],
};
/** rs18: Zeitlicht mit anzugverzögertem Relais, vorzeitiges AUS */
export const zeitlicht: PlanDef = {
  hoehe: 480,
  teile: [
    netz([150, 270, 400, 520], 445), ko('–SF2', 150, 75, 'o'), ko('–SF1', 150, 170, 's'), rk('KF1a', '–KF1', 270, 170, 's', ['13', '14']), rk('KF2a', '–KF2', 150, 265, 'o', ['15', '16'], 'zeit'), la('–KF1', 150, 360, 'relais'),
    la('–KF2', 400, 360, 'zeit'), rk('KF1b', '–KF1', 520, 75, 's', ['23', '24']), la('–PF1', 520, 360, 'leuchte'),
  ],
  fest: ['–SF2.o > +', '–KF1.u > -', '–KF2.u > -', '–PF1.u > -', 'KF1b.o > +', 'KF1b.u > –PF1.o'],
  soll: [
    ['–SF2.u > –SF1.o', 'AUS liegt vor allem anderen.'], ['KF1a.o > –SF1.o', 'Der Haltekontakt beginnt hinter AUS.'], ['KF1a.u > –SF1.u', 'Er liegt parallel zu –SF1.'],
    ['–SF1.u > KF2a.o', 'Der Weg zur Spule –KF1 geht durch den Öffner des Zeitrelais.'], ['KF2a.u > –KF1.o', 'Läuft die Zeit ab, fällt –KF1 ab.'], ['–KF2.o > –SF1.u', 'Das Zeitrelais startet gleichzeitig. Es liegt vor seinem eigenen Öffner.'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SF1'], vorZeit: { '–PF1': 1 }, dann: { '–PF1': 0 } }] },
    { name: 'Taster festgehalten', schritte: [{ druecke: ['–SF1'], vorZeit: { '–PF1': 1 }, dann: { '–PF1': 0 } }, { los: ['–SF1'], dann: { '–PF1': 0 } }] },
    { name: 'Früher löschen', schritte: [{ tippe: ['–SF1'], zeitLaeuft: true, dann: { '–PF1': 1 } }, { tippe: ['–SF2'], zeitLaeuft: true, dann: { '–PF1': 0 } }] },
    { name: 'AUS gedrückt', schritte: [{ druecke: ['–SF1', '–SF2'], dann: { '–PF1': 0, '–KF2': 0 } }] },
  ],
};
/** rs19: zweite Leuchte später */
export const nacheinander: PlanDef = {
  hoehe: 385,
  teile: [
    netz([130, 250, 370, 490], 350), ko('–SF1', 130, 75, 's'), rk('KF1a', '–KF1', 250, 75, 's', ['13', '14']), ko('–SF2', 130, 170, 'o'), la('–KF1', 130, 265, 'relais'), la('–KF2', 250, 265, 'zeit'),
    rk('KF1b', '–KF1', 370, 75, 's', ['23', '24']), la('–PF1', 370, 265, 'leuchte'), rk('KF2a', '–KF2', 490, 75, 's', ['17', '18'], 'zeit'), la('–PF2', 490, 265, 'leuchte'),
  ],
  fest: ['–SF1.o > +', 'KF1a.o > +', '–SF1.u > –SF2.o', 'KF1a.u > –SF1.u', '–SF2.u > –KF1.o', '–KF2.o > –SF2.u', '–KF1.u > -', '–KF2.u > -', 'KF1b.o > +', 'KF1b.u > –PF1.o', '–PF1.u > -', 'KF2a.o > +', 'KF2a.u > –PF2.o', '–PF2.u > -'],
  soll: [], faelle: [],
};

// ---------- Motor ----------
/** rs21: Steuerstromkreis Direktanlauf. luegt: Leuchte falsch angeschlossen (rs23). */
export const direktanlauf = (luegt = false): PlanDef => ({
  hoehe: 480,
  teile: [
    netz(luegt ? [180, 300, 430] : [180, 310, 460], 445), ko('–FC2', 180, luegt ? 265 : 75, 'o', { bet: 'thermo', nr: ['95', '96'] }), ko('–SF1', 180, luegt ? 170 : 170, 'o'), ko('–SF2', 180, luegt ? 75 : 265, 's'), la('–QA1', 180, 360, 'relais'),
    rk('QA1a', '–QA1', luegt ? 300 : 310, luegt ? 75 : 265, 's', ['13', '14']), ...(luegt ? [] : [rk('QA1b', '–QA1', 460, 75, 's', ['23', '24'])]), la('–PF1', luegt ? 430 : 460, 360, 'leuchte'),
  ],
  fest: luegt
    ? ['–SF2.o > +', 'QA1a.o > +', '–SF2.u > –SF1.o', 'QA1a.u > –SF2.u', '–SF1.u > –FC2.o', '–FC2.u > –QA1.o', '–QA1.u > -', '–PF1.o > QA1a.u', '–PF1.u > -']
    : ['–FC2.o > +', '–QA1.u > -', '–PF1.u > -'],
  soll: luegt ? [] : [
    ['–FC2.u > –SF1.o', 'Der Motorschutz liegt vor allem anderen. Löst er aus, fällt das Schütz ab.'], ['–SF1.u > –SF2.o', 'AUS in Reihe vor EIN.'], ['–SF2.u > –QA1.o', 'EIN schaltet die Spule des Schützes.'],
    ['QA1a.o > –SF2.o', 'Der Haltekontakt beginnt hinter AUS.'], ['QA1a.u > –SF2.u', 'Er liegt parallel zu EIN.'], ['QA1b.o > +', 'Der zweite Hilfskontakt braucht 24 V.'], ['QA1b.u > –PF1.o', 'Die Leuchte zeigt nur an, wenn das Schütz wirklich angezogen hat.'],
  ],
  faelle: luegt ? [] : [
    { schritte: [{ tippe: ['–SF2'], dann: { '–QA1': 1, '–PF1': 1 } }, { tippe: ['–SF1'], dann: { '–QA1': 0, '–PF1': 0 } }] },
    { name: 'Überlast', schritte: [{ tippe: ['–SF2'], dann: { '–QA1': 1 } }, { druecke: ['–FC2'], dann: { '–QA1': 0, '–PF1': 0 } }, { los: ['–FC2'], dann: { '–QA1': 0 } }] },
    { name: 'EIN und AUS zugleich', schritte: [{ druecke: ['–SF1', '–SF2'], dann: { '–QA1': 0, '–PF1': 0 } }] },
    { name: 'EIN bei ausgelöstem Motorschutz', schritte: [{ druecke: ['–FC2', '–SF2'], dann: { '–QA1': 0, '–PF1': 0 } }] },
  ],
});
