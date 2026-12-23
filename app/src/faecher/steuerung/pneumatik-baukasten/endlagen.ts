// Karte «Endlagen und Drossel», pb17–pb23. Anleitung: docs/SCHALTPLAN.md.
// Referenz: FK S. 565 Bild 2 (selbständiger Rückhub), FK S. 566 Bild 3–6 (Drossel), FK S. 574 Bild 3–4 (Verschlussautomat), FK S. 576 (Signalüberschneidung), RB S. 113 Bild 3.
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { leitung, planBild, schaltplan, zustandsbild, type PlanDef } from '../schaltung/plan';
import { Anlage, type Schritt } from '../schaltung/sim';
import type { TVentil, TZyl } from '../schaltung/teile';

const FK = (s: string) => `nach Fachkunde Metall S. ${s}`;
/** 3/2-Signalventil mit Feder: Taster oder Rolle (Endlage). */
export const sig = (n: string, x: number, y: number, links: TVentil['links'] = 'druckknopf'): TVentil => ({ t: 'ventil', n, x, y, art: '3/2', links, rechts: 'feder' });
/** Hintere Endlage –BG1: in Grundstellung betätigt gezeichnet (FK S. 574). Anschlüsse am linken Rechteck, bei x statt x + 50. */
export const bg1 = (x: number, y: number): TVentil => ({ ...sig('–BG1', x, y, 'rolle'), betaetigt: true });
/** Hebel mit Raste: ohne Feder gezeichnet, bleibt in jeder Stellung stehen. */
export const raste = (n: string, x: number, y: number): TVentil => ({ t: 'ventil', n, x, y, art: '3/2', links: 'hebel', rechts: null });
export const impuls = (x: number, y: number): TVentil => ({ t: 'ventil', n: '–QM1', x, y, art: '5/2', links: 'pneu', rechts: 'pneu' });
export const zylBG = (x: number, y = 50, b?: number): TZyl => ({ t: 'zyl', n: '–MM1', x, y, bg: ['–BG1', '–BG2'], b });
/** Satz für alle Pläne mit –BG1 (Doppelpfeil am Namen). */
export const HINWEIS = 'Der Doppelpfeil ⇑ bei –BG1 heisst: Das Ventil ist in der Grundstellung schon betätigt, denn der Zylinder steht hinten.';

const AUS4: [string, string] = ['–QM1.4 > –MM1.A', 'Signal 14 verbindet 1 mit 4. Der Zylinder soll dann ausfahren: 4 auf die Kolbenseite.'];
const EIN2: [string, string] = ['–QM1.2 > –MM1.B', 'Signal 12 verbindet 1 mit 2. Der Zylinder soll dann einfahren: 2 auf die Stangenseite.'];
const BG12: [string, string] = ['–BG2.2 > –QM1.R', 'Vorne betätigt der Zylinder –BG2. Das Signal geht auf 12 und schaltet das Impulsventil zurück.'];

/** Automatischer Rückhub: –SJ1 auf 14, –BG2 auf 12. */
export const rueckhub: PlanDef = {
  hoehe: 480,
  teile: [zylBG(200), impuls(200, 190), sig('–SJ1', 90, 330), sig('–BG2', 352, 330, 'rolle'), { t: 'quelle', x: 60, x2: 460, y: 440 }],
  fest: ['P > –SJ1.1', 'P > –BG2.1', 'P > –QM1.1'],
  soll: [['–SJ1.2 > –QM1.L', 'Der Taster gibt das Signal 14. Das Impulsventil schaltet und merkt sich die Stellung.'], BG12, AUS4, EIN2],
  faelle: [{ schritte: [{ tippe: ['–SJ1'], weg: { '–MM1': [0, 1, 0] } }, { tippe: ['–SJ1'], weg: { '–MM1': [0, 1, 0] } }] }],
};

/** Wie rueckhub, dazu –BG1 in Reihe zum Start. */
export const mitBG1: PlanDef = {
  hoehe: 590,
  teile: [zylBG(200), impuls(200, 190), bg1(140, 320), sig('–SJ1', 90, 440), sig('–BG2', 352, 440, 'rolle'), { t: 'quelle', x: 60, x2: 460, y: 550 }],
  fest: ['P > –BG2.1', 'P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'],
  soll: [
    ['P > –SJ1.1', 'Die Reihe beginnt an der Druckluft.'],
    ['–SJ1.2 > –BG1.1', 'Reihenschaltung: –BG1 bekommt nur Luft, wenn –SJ1 gedrückt ist.'],
    ['–BG1.2 > –QM1.L', 'Nur wenn beide Ventile betätigt sind, kommt das Signal 14.'],
    BG12,
  ],
  faelle: [
    { schritte: [{ tippe: ['–SJ1'], weg: { '–MM1': [0, 1, 0] } }] },
    { schritte: [{ druecke: ['–SJ1'], weg: { '–MM1': 'dauernd' } }, { los: ['–SJ1'], dann: { '–MM1': 0 } }] },
  ],
};

/** Drosselrückschlagventil einbauen. r = Richtung, die langsam sein soll. */
export const drosselPlan = (r: '+' | '-'): PlanDef => ({
  hoehe: 560,
  teile: [
    { t: 'zyl', n: '–MM1', x: 160, y: 40 },
    { t: 'drossel', n: '–RZ1', x: 227, y: 170 },
    { t: 'ventil', n: '–QM1', x: 180, y: 290, art: '5/2', links: 'pneu', rechts: 'feder' },
    sig('–SJ1', 62, 410),
    { t: 'quelle', x: 32, x2: 360, y: 520 },
  ],
  fest: ['P > –SJ1.1', 'P > –QM1.1', '–SJ1.2 > –QM1.L'],
  plaetze: [{
    teil: '–RZ1', name: 'Einbaulage von –RZ1',
    optionen: [
      { id: 'ab', label: 'nach oben frei, nach unten gedrosselt', aendert: { um: false }, msg: 'So ist die Luft zum Zylinder hin frei. Die Luft aus dem Zylinder ist gedrosselt.' },
      { id: 'zu', label: 'nach unten frei, nach oben gedrosselt', aendert: { um: true }, msg: 'So ist die Zuluft gedrosselt. Verlangt ist die Abluft: die Luft, die aus dem Zylinder kommt.' },
    ],
    richtig: 'ab', warum: 'Abluft strömt vom Zylinder nach unten zum Ventil. Diese Richtung muss durch die Drossel.',
  }],
  soll: r === '+'
    ? [
      ['–QM1.2 > –RZ1.u', 'Beim Ausfahren kommt die Abluft aus der Stangenseite. Darum sitzt –RZ1 in der Leitung von Anschluss 2.'],
      ['–RZ1.o > –MM1.B', 'Der obere Anschluss führt zur Stangenseite.'],
      ['–QM1.4 > –MM1.A', 'Die Kolbenseite bekommt ihre Luft ungedrosselt.'],
    ]
    : [
      ['–QM1.4 > –RZ1.u', 'Beim Einfahren kommt die Abluft aus der Kolbenseite. Darum sitzt –RZ1 in der Leitung von Anschluss 4.'],
      ['–RZ1.o > –MM1.A', 'Der obere Anschluss führt zur Kolbenseite.'],
      ['–QM1.2 > –MM1.B', 'Die Stangenseite bekommt ihre Luft ungedrosselt.'],
    ],
  faelle: [{
    schritte: [
      { druecke: ['–SJ1'], dann: { '–MM1': 1 }, ...(r === '+' ? { gedrosselt: { '–MM1': { '+': 'ab' } } } : {}) },
      { los: ['–SJ1'], dann: { '–MM1': 0 }, ...(r === '-' ? { gedrosselt: { '–MM1': { '-': 'ab' } } } : {}) },
    ],
  }],
});

/** Fertiger Plan zum Lesen: Seite A (Kolben) oder B (Stange), Einbaulage um. */
const drosselLesen = (seite: 'A' | 'B', um: boolean): PlanDef => {
  const d = drosselPlan(seite === 'B' ? '+' : '-');
  return { ...d, plaetze: undefined, teile: d.teile.map((t) => (t.t === 'drossel' ? { ...t, x: seite === 'B' ? 298 : 157, um } : t)) };
};
const DROSSEL: [string, string][] = [
  ['Ausfahren langsam, Abluft gedrosselt', 'Beim Ausfahren kommt die Abluft aus der Stangenseite.'],
  ['Ausfahren langsam, Zuluft gedrosselt', 'Beim Ausfahren strömt die Zuluft in die Kolbenseite.'],
  ['Einfahren langsam, Abluft gedrosselt', 'Beim Einfahren kommt die Abluft aus der Kolbenseite.'],
  ['Einfahren langsam, Zuluft gedrosselt', 'Beim Einfahren strömt die Zuluft in die Stangenseite.'],
];
/** Welche Richtung ist gedrosselt? Antwort aus der Simulation. */
export function drosselWirkung(seite: 'A' | 'B', um: boolean): number {
  const d = drosselLesen(seite, um), a = new Anlage(d.teile, [...d.fest!, ...d.soll.map((x) => x[0])].map(leitung));
  a.laufe();
  const aus = a.schritt({ druecke: ['–SJ1'] }).drossel.get('–MM1')!, ein = a.schritt({ los: ['–SJ1'] }).drossel.get('–MM1')!;
  return aus['+'] ? (aus['+'] === 'ab' ? 0 : 1) : ein['-'] === 'ab' ? 2 : 3;
}
const drosselFrage = (k: string, o: number[], i: number): ChoiceAsk => wahl(k, o, DROSSEL[i][0], DROSSEL.filter((_, j) => j !== i).map(([t, w]) => [t, `${w} Schau, auf welcher Seite –RZ1 sitzt und in welche Richtung das Rückschlagventil öffnet.`]));

/** Verschlussautomat, vereinfacht ohne Druckschalter. */
export const automat: PlanDef = {
  hoehe: 640,
  teile: [
    zylBG(251.6), impuls(294, 180),
    { t: 'kh', n: '–KH1', x: 190, y: 290, art: 'und' },
    sig('–SJ2', 55, 380, 'pedal'), bg1(240, 380), sig('–BG2', 442, 380, 'rolle'),
    raste('–SJ1', 55, 510), { t: 'quelle', x: 25, x2: 260, y: 600 },
  ],
  fest: ['–SJ2.1 > –BG1.1', '–BG1.1 > –BG2.1', '–BG2.1 > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'],
  plaetze: [{
    teil: '–KH1', name: 'Bauteil am Platz –KH1',
    optionen: [
      { id: 'oder', label: 'Wechselventil', aendert: { art: 'oder' }, msg: 'Beim Wechselventil genügt –BG1 allein. Die Presse würde ohne Fusstaster losfahren.' },
      { id: 'und', label: 'Zweidruckventil', aendert: { art: 'und' }, msg: 'Beim Zweidruckventil braucht es beide Signale gleichzeitig.' },
    ],
    richtig: 'und', warum: 'Fusstaster UND hintere Endlage: Beide Signale müssen da sein. Das macht das Zweidruckventil.',
  }],
  soll: [
    ['P > –SJ1.1', 'Der Hauptschalter sitzt ganz am Anfang.'],
    ['–SJ1.2 > –SJ2.1', 'Hinter dem Hauptschalter werden alle Ventile versorgt. Ist er aus, geht nichts.'],
    ['–SJ2.2 > –KH1.l', 'Der Fusstaster ist das eine Startsignal.'],
    ['–BG1.2 > –KH1.r', 'Die hintere Endlage ist das andere Startsignal.'],
    ['–KH1.a > –QM1.L', 'Sind beide Signale da, kommt der Impuls auf 14.'],
    BG12,
  ],
  faelle: [
    { name: 'Hauptschalter aus', schritte: [{ tippe: ['–SJ2'], weg: { '–MM1': [0] } }] },
    // Auch –BG2 und –QM1 dürfen ohne Hauptschalter keine Luft haben
    { name: 'Hauptschalter aus, Zylinder vorne', start: { '–MM1': 1 }, schritte: [{ tippe: ['–SJ2'], weg: { '–MM1': [1] } }] },
    { name: 'Hauptschalter ein', schritte: [{ druecke: ['–SJ1'], dann: { '–MM1': 0 } }, { tippe: ['–SJ2'], weg: { '–MM1': [0, 1, 0] } }] },
    // Ohne –BG1 bliebe der Zylinder hier vorne stehen
    { name: 'Hauptschalter ein, Fusstaster gehalten', schritte: [{ druecke: ['–SJ1', '–SJ2'], weg: { '–MM1': 'dauernd' } }] },
  ],
};

/** Zwei Startventile über ein Wechselventil, dann –BG1. Dauerlauf mit Raste oder zweiter Taster (Rechenbuch S. 113 Nr. 3). */
export const zweiStarts = (dauer: boolean): PlanDef => ({
  hoehe: 660,
  teile: [
    zylBG(239.6), impuls(282, 190), bg1(190, 310),
    { t: 'kh', n: '–KH1', x: 205, y: 430, art: 'oder' },
    sig('–SJ1', 55, 510), dauer ? raste('–SJ2', 225, 510) : sig('–SJ2', 225, 510), sig('–BG2', 432, 510, 'rolle'),
    { t: 'quelle', x: 25, x2: 540, y: 620 },
  ],
  fest: ['P > –SJ1.1', 'P > –SJ2.1', 'P > –BG2.1', 'P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'],
  soll: [
    ['–SJ1.2 > –KH1.l', 'Der Taster für den Einzelhub geht auf einen Eingang des Wechselventils.'],
    ['–SJ2.2 > –KH1.r', 'Der Rasthebel für den Dauerlauf geht auf den anderen Eingang.'],
    ['–KH1.a > –BG1.1', 'Das Startsignal läuft durch –BG1. So startet jeder Hub erst hinten.'],
    ['–BG1.2 > –QM1.L', 'Startsignal UND hintere Endlage geben das Signal 14.'],
    BG12,
  ],
  faelle: [
    { name: 'Einzelhub', schritte: [{ tippe: ['–SJ1'], weg: { '–MM1': [0, 1, 0] } }] },
    { name: 'Dauerlauf', schritte: [{ druecke: ['–SJ2'], weg: { '–MM1': 'dauernd' } }, { los: ['–SJ2'], dann: { '–MM1': 0 } }] },
  ],
});

// ---------- Weg vorhersagen ----------
interface WegFall { plan: PlanDef; s: Schritt; tun: string; grund: number }
/** –BG1 statt –BG2 auf 12: startet nie, weil 12 hinten schon Druck hat. */
const vertauscht: PlanDef = { ...rueckhub, teile: rueckhub.teile.map((t) => ('n' in t && t.n === '–BG2' ? bg1(375, 330) : t)), fest: ['P > –SJ1.1', 'P > –BG1.1', 'P > –QM1.1'], soll: ['–SJ1.2 > –QM1.L', '–BG1.2 > –QM1.R', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'], faelle: [] };
const TIPP: Schritt = { tippe: ['–SJ1'] }, HALT: Schritt = { druecke: ['–SJ1'] };
const T_KURZ = 'Du drückst –SJ1 <b>nur kurz</b> und lässt sofort los.', T_HALT = 'Du drückst –SJ1 und <b>hältst ihn gedrückt</b>.';
export const WEGE: WegFall[] = [
  { plan: rueckhub, s: TIPP, tun: T_KURZ, grund: 0 },
  { plan: rueckhub, s: HALT, tun: T_HALT, grund: 1 },
  { plan: mitBG1, s: HALT, tun: T_HALT, grund: 2 },
  { plan: vertauscht, s: HALT, tun: T_HALT, grund: 3 },
  { plan: mitBG1, s: TIPP, tun: T_KURZ, grund: 0 },
];
const VERLAUF: [string, string][] = [
  ['Er fährt aus und selbständig zurück.', 'Dafür muss vorne 12 allein Druck haben. Hinten darf kein neues Signal 14 kommen.'],
  ['Er fährt aus und bleibt vorne stehen.', 'Dafür müsste vorne noch Druck auf 14 liegen oder das Signal 12 fehlen.'],
  ['Er fährt dauernd aus und wieder ein.', 'Dafür müsste hinten jedes Mal ein neues Signal 14 kommen.'],
  ['Er bleibt hinten stehen, nichts bewegt sich.', 'Dafür dürfte das Ventil auf das Signal 14 nicht schalten.'],
];
const GRUND: [string, string][] = [
  ['Vorne hat nur 12 Druck. Zurück hinten fehlt 14.', 'Verfolge –SJ1: Ist er in diesem Moment noch gedrückt?'],
  ['Vorne haben 14 und 12 gleichzeitig Druck.', 'Verfolge 14: Kommt die Luft vorne noch durch bis zum Stellglied?'],
  ['Vorne hat nur 12 Druck. Zurück hinten kommt 14.', 'Verfolge 14: Kommt hinten nochmals ein Startsignal?'],
  ['Hinten haben 14 und 12 gleichzeitig Druck.', 'Verfolge 12: Welche Endlage ist angeschlossen? Ist sie hinten betätigt?'],
];
/** Verlauf aus der Simulation: Index in VERLAUF. */
export function verlauf(w: WegFall): number {
  const a = new Anlage(w.plan.teile, [...w.plan.fest!, ...w.plan.soll.map((x) => (typeof x === 'string' ? x : x[0]))].map(leitung));
  a.laufe();
  const l = a.schritt(w.s), weg = l.weg.get('–MM1')!;
  return l.dauernd ? 2 : weg.length === 1 ? 3 : weg[weg.length - 1] ? 1 : 0;
}
const aus = (k: string, o: number[], L: [string, string][], i: number) => wahl(k, o, L[i][0], L.filter((_, j) => j !== i));

export const AUFGABEN: Task[] = [
  task<{ i: number }>({
    id: 'pb17', karte: 'endlagen', stufe: 1, familie: 'bild', src: FK('565'),
    title: 'Selbständig zurück',
    gen: () => ({ i: pick([0, 1, 2]) }),
    text: (p) => `${[
      'Ein Zylinder stösst fertige Teile vom Förderband in eine Kiste.',
      'Ein Zylinder schiebt Kartons vom Rollentisch auf eine Palette.',
      'Ein Zylinder drückt einen Datumstempel auf eine Schachtel.',
    ][p.i]} Du tippst kurz auf –SJ1. Der Zylinder fährt <b>ganz aus und dann selbständig zurück</b>. Vorne betätigt er das Rollenventil –BG2. Das Stellglied –QM1 ist ein Impulsventil. Verbinde den Plan.`,
    asks: () => [schaltplan(rueckhub)],
    tipps: () => ['Ein Impulsventil braucht zwei Signale: eines zum Ausfahren, eines zum Einfahren. Wer gibt welches?', '14 = ausfahren, 12 = einfahren.', '–BG2 wird vorne betätigt. Dort soll der Zylinder umkehren.'],
    loesung: () => ['–SJ1 auf 14: Der kurze Druck genügt, das Impulsventil bleibt in dieser Stellung.', '4 auf die Kolbenseite: Der Zylinder fährt aus.', 'Vorne drückt der Zylinder auf –BG2. Das Signal geht auf 12.', '–QM1 schaltet zurück, 2 versorgt die Stangenseite: Der Zylinder fährt ein.'],
    loesungsbild: () => zustandsbild(rueckhub, [], { titel: 'Fertiger Plan in Grundstellung: orange = unter Druck' }),
  }),
  task<{ o: number[] }>({
    id: 'pb18', karte: 'endlagen', stufe: 2, familie: 'waswaere', src: `${FK('576')}, Rechenbuch Metall S. 113 Nr. 3`,
    title: 'Start nur in der hinteren Endlage',
    gen: () => ({ o: mische(4) }),
    draw: () => planBild(rueckhub, 'Alter Plan ohne –BG1'),
    text: () => `Oben siehst du den alten Plan einer Stanze. Manchmal hält jemand –SJ1 gedrückt. a) Was macht der Zylinder dann? b) Baue um: –SJ1 darf nur wirken, wenn der Zylinder <b>ganz hinten</b> steht (–BG1). Schalte –BG1 mit –SJ1 in Reihe. Hält jemand –SJ1 gedrückt, soll nach dem Einfahren der nächste Hub kommen. ${HINWEIS}`,
    asks: (p) => [
      wahl('a) –SJ1 bleibt gedrückt', p.o, 'Er fährt aus und bleibt vorne stehen.', [
        ['Er fährt aus und selbständig zurück.', 'Das stimmt nur, wenn –SJ1 vorne schon losgelassen ist. Hier liegt noch Druck auf 14.'],
        ['Er fährt dauernd aus und wieder ein.', 'Dafür müsste das Signal 14 vorne verschwinden. Es bleibt aber stehen.'],
        ['Er bleibt hinten stehen und fährt nicht.', 'Hinten ist –BG2 nicht betätigt. 14 kommt allein und schaltet das Ventil.'],
      ]),
      schaltplan({ ...mitBG1, k: 'b) Neuer Plan mit –BG1' }),
    ],
    tipps: () => ['Schau –QM1 an, wenn der Zylinder vorne ist: Welche Signale haben Druck?', 'Haben 14 und 12 gleichzeitig Druck, bleibt das Impulsventil stehen, wo es ist.', 'Reihe: Die Luft muss zuerst durch das eine Ventil, dann durch das andere.'],
    loesung: () => ['a) –SJ1 hält 14 unter Druck. Vorne kommt 12 dazu. Beide drücken gleich stark, das Ventil schaltet nicht um. Das heisst Signalüberschneidung. Der Zylinder bleibt vorne.', 'b) –SJ1.2 an –BG1.1, –BG1.2 an 14: UND durch Reihenschaltung.', 'Sobald der Zylinder losfährt, ist –BG1 frei. 14 wird drucklos, auch wenn –SJ1 gedrückt bleibt.', 'Vorne kann 12 darum immer umschalten.'],
    loesungsbild: () => zustandsbild(mitBG1, [], { titel: 'Grundstellung: –BG1 ist betätigt, bereit zum Start' }),
  }),
  task<{ r: '+' | '-' }>({
    id: 'pb19', karte: 'endlagen', stufe: 2, familie: 'bild', src: FK('566'),
    title: 'Drosselrückschlagventil einbauen',
    gen: () => ({ r: pick(['+', '-'] as const) }),
    text: (p) => `${p.r === '+'
      ? 'Ein Zylinder drückt einen Glasdeckel auf eine Dose. Er soll <b>langsam ausfahren</b> und schnell zurückfahren.'
      : 'Ein Zylinder schiebt ein Blech in die Stanze und zieht es wieder heraus. Er soll schnell ausfahren und <b>langsam einfahren</b>.'} Gedrosselt wird die <b>Abluft</b>. Wähle die Einbaulage von –RZ1 und verbinde. Der untere Anschluss von –RZ1 zeigt zum Ventil –QM1.`,
    asks: (p) => [schaltplan(drosselPlan(p.r))],
    tipps: (p) => [`Abluft = Luft, die aus dem Zylinder herausströmt. Aus welcher Seite kommt sie beim ${p.r === '+' ? 'Ausfahren' : 'Einfahren'}?`, 'In dieser Leitung sitzt –RZ1.', 'Die Abluft strömt im Plan von oben nach unten. Diese Richtung muss gedrosselt sein.'],
    loesung: (p) => (p.r === '+'
      ? ['Beim Ausfahren kommt die Abluft aus der Stangenseite. –RZ1 gehört in die Leitung zwischen 2 und Stangenseite.', 'Nach unten gedrosselt: Die Abluft staut sich, der Kolben fährt langsam und gleichmässig.', 'Nach oben frei: Beim Einfahren strömt die Zuluft ungehindert, der Zylinder fährt schnell.']
      : ['Beim Einfahren kommt die Abluft aus der Kolbenseite. –RZ1 gehört in die Leitung zwischen 4 und Kolbenseite.', 'Nach unten gedrosselt: Die Abluft staut sich, der Kolben fährt langsam und gleichmässig.', 'Nach oben frei: Beim Ausfahren strömt die Zuluft ungehindert, der Zylinder fährt schnell.']),
    loesungsbild: (p) => zustandsbild(drosselPlan(p.r), [{ druecke: ['–SJ1'] }], { titel: 'Ausgefahren: orange = unter Druck' }),
  }),
  task<{ s: 'A' | 'B'; um: boolean; o: number[]; o2: number[] }>({
    id: 'pb20', karte: 'endlagen', stufe: 2, familie: 'umgekehrt', src: FK('566'),
    title: 'Was bremst diese Drossel?',
    gen: () => ({ s: pick(['A', 'B'] as const), um: Math.random() < 0.5, o: mische(4), o2: mische(4) }),
    draw: (p) => planBild(drosselLesen(p.s, p.um)),
    text: () => 'In einer Biegevorrichtung ist das Drosselrückschlagventil –RZ1 so eingebaut wie im Bild. a) Welche Bewegung ist langsam und welche Luft ist gedrosselt? b) Beim Service wird –RZ1 aus Versehen <b>umgekehrt</b> eingebaut (oben und unten vertauscht). Was gilt jetzt?',
    asks: (p) => [drosselFrage('a) wie im Bild', p.o, drosselWirkung(p.s, p.um)), drosselFrage('b) umgekehrt eingebaut', p.o2, drosselWirkung(p.s, !p.um))],
    tipps: () => ['In welche Richtung hebt die Luft die Kugel vom Sitz? Dort ist der Weg frei.', 'In der Gegenrichtung muss die Luft durch die Drossel.', 'Strömt die gedrosselte Luft zum Zylinder, ist es Zuluft. Strömt sie vom Zylinder weg, ist es Abluft.'],
    loesung: (p) => {
      const richt = (um: boolean) => (um ? 'nach oben, also zum Zylinder (Zuluft)' : 'nach unten, also vom Zylinder weg (Abluft)');
      return [`–RZ1 sitzt in der Leitung zur ${p.s === 'A' ? 'Kolbenseite' : 'Stangenseite'}.`, `a) Gedrosselt ist die Luft ${richt(p.um)}. ${DROSSEL[drosselWirkung(p.s, p.um)][0]}.`, `b) Umgekehrt ist die Luft ${richt(!p.um)} gedrosselt. ${DROSSEL[drosselWirkung(p.s, !p.um)][0]}.`, 'Üblich ist Abluftdrosselung: Der Kolben ist zwischen zwei Luftpolstern eingespannt und fährt gleichmässiger.'];
    },
  }),
  task({
    id: 'pb21', karte: 'endlagen', stufe: 3, familie: 'kette', src: FK('574'),
    title: 'Presse mit Hauptschalter und Fusstaster',
    gen: () => ({}),
    text: () => `Eine kleine Presse drückt Buchsen auf Wellen. Der Hebel –SJ1 (mit Raste) ist der <b>Hauptschalter</b>: Ist er aus, bekommt kein Ventil Luft. Der Zylinder fährt aus, wenn du <b>kurz auf den Fusstaster –SJ2 trittst und</b> er ganz hinten steht (–BG1). Vorne kehrt er selbständig um (–BG2). Bleibst du auf dem Fusstaster, folgt hinten gleich der nächste Hub. Wähle das Bauteil für –KH1 und verbinde. ${HINWEIS}`,
    asks: () => [schaltplan(automat)],
    tipps: () => ['Schreibe zuerst auf, welche Signale für 14 nötig sind. Sind sie mit UND oder ODER verknüpft?', '14 = –SJ2 ∧ –BG1 und 12 = –BG2. Der Hauptschalter liegt vor allen Ventilen.', 'Die Versorgung geht zuerst nur an –SJ1. Von dort weiter an alle Anschlüsse 1.'],
    loesung: () => ['Druckluft an –SJ1.1, von –SJ1.2 an alle anderen Ventile. Hauptschalter aus = alles drucklos.', 'Fusstaster UND hintere Endlage: Zweidruckventil –KH1, Ausgang auf 14.', '–BG2 auf 12: Vorne schaltet –QM1 um, der Zylinder fährt zurück.', 'In der Fachkunde kommt für 12 noch ein Druckschalter dazu. Er lässt den Rückhub erst bei 5 bar Anpressdruck zu.', 'Warnung: Eine echte Presse braucht dazu einen Schutz, z. B. ein Schutzgitter oder eine Zweihandbedienung.'],
    loesungsbild: () => zustandsbild(automat, [{ druecke: ['–SJ1'] }], { titel: 'Hauptschalter ein, bereit: orange = unter Druck' }),
  }),
  task({
    id: 'pb22', karte: 'endlagen', stufe: 3, familie: 'kette', src: 'nach Rechenbuch Metall S. 113 Nr. 3',
    title: 'Einzelhub oder Dauerlauf',
    gen: () => ({}),
    text: () => `Ein Zylinder rüttelt einen Trichter, damit das Granulat nachrutscht. Ein kurzer Druck auf den Taster –SJ1 gibt <b>einen Hub</b>: aus und zurück. Mit dem Hebel –SJ2 (mit Raste) läuft er <b>dauernd hin und her</b>. Stellst du –SJ2 aus, fährt er noch ein und bleibt hinten stehen. Jeder Hub darf erst in der hinteren Endlage starten (–BG1). –KH1 ist ein Wechselventil. ${HINWEIS}`,
    asks: () => [schaltplan(zweiStarts(true))],
    tipps: () => ['Wer darf starten? Verknüpfe zuerst die beiden Startventile.', '–SJ1 ODER –SJ2, danach UND –BG1.', 'UND ohne eigenes Bauteil: –BG1 liegt in Reihe zwischen –KH1 und 14.'],
    loesung: () => ['–SJ1 und –SJ2 auf die Eingänge des Wechselventils: Einer genügt.', 'Der Ausgang geht durch –BG1 auf 14: (–SJ1 ∨ –SJ2) ∧ –BG1.', '–BG2 auf 12: Vorne kehrt der Zylinder um.', 'Bei eingerastetem –SJ2 kommt hinten jedes Mal wieder 14. Der Zylinder pendelt, bis du ausschaltest.'],
    loesungsbild: () => zustandsbild(zweiStarts(true), [], { titel: 'Fertiger Plan in Grundstellung: –BG1 betätigt' }),
  }),
  task<{ i: number; o: number[]; o2: number[] }>({
    id: 'pb23', karte: 'endlagen', stufe: 3, familie: 'umgekehrt', src: FK('565, 576'),
    title: 'Wohin fährt der Zylinder?',
    gen: () => ({ i: pick([0, 1, 2, 3, 4]), o: mische(4), o2: mische(4) }),
    draw: (p) => planBild(WEGE[p.i].plan),
    text: (p) => `Lies den Plan einer Zuführung, bevor du sie einschaltest. Am Anfang steht der Zylinder hinten. ${WEGE[p.i].tun} a) Was macht der Zylinder? b) Welcher Grund stimmt? ${p.i === 0 || p.i === 1 ? '' : HINWEIS}`,
    asks: (p) => [aus('a) Bewegung', p.o, VERLAUF, verlauf(WEGE[p.i])), aus('b) Grund am Stellglied', p.o2, GRUND, WEGE[p.i].grund)],
    tipps: () => ['Spiele den Ablauf mit dem Finger durch: hinten, unterwegs, vorne. Welche Endlage ist wann betätigt?', 'Notiere für hinten und vorne: Hat 14 Druck? Hat 12 Druck?', 'Haben beide Seiten Druck, bleibt das Impulsventil in seiner Stellung.'],
    loesung: (p) => [[
      ['Hinten: –SJ1 gibt 14, der Zylinder fährt aus.', '–SJ1 ist losgelassen. Vorne gibt –BG2 das Signal 12 allein.', '–QM1 schaltet um, der Zylinder fährt zurück und bleibt hinten.'],
      ['Hinten: –SJ1 gibt 14, der Zylinder fährt aus.', 'Vorne gibt –BG2 das Signal 12. –SJ1 ist aber noch gedrückt, 14 hat auch Druck.', 'Beide Seiten gleich (Signalüberschneidung): –QM1 schaltet nicht. Erst beim Loslassen fährt der Zylinder zurück.'],
      ['Hinten: –SJ1 und –BG1 sind betätigt, 14 kommt. Der Zylinder fährt aus.', 'Unterwegs ist –BG1 frei, 14 wird drucklos. Vorne kommt 12 allein, der Zylinder fährt zurück.', 'Hinten ist –BG1 wieder betätigt und –SJ1 noch gedrückt: 14 kommt erneut. Der Zylinder pendelt.'],
      ['12 ist mit –BG1 verbunden, nicht mit –BG2. Hinten ist –BG1 betätigt.', '12 hat also schon Druck, bevor du drückst.', 'Mit –SJ1 kommt 14 dazu. Beide Seiten gleich: –QM1 bleibt, der Zylinder steht.'],
      ['Hinten: –SJ1 und –BG1 sind betätigt, 14 kommt. Der Zylinder fährt aus.', 'Vorne kommt 12 allein, der Zylinder fährt zurück.', 'Hinten ist –BG1 wieder betätigt, –SJ1 aber losgelassen: kein neuer Start.'],
    ][p.i], `Also: ${VERLAUF[verlauf(WEGE[p.i])][0]}`].flat(),
    loesungsbild: (p) => zustandsbild(WEGE[p.i].plan, p.i === 1 || p.i === 3 ? [WEGE[p.i].s] : [], { titel: p.i === 1 ? '–SJ1 gedrückt: 14 und 12 unter Druck' : p.i === 3 ? '–SJ1 gedrückt: beide Seiten unter Druck' : 'Grundstellung: orange = unter Druck' }),
  }),
];
