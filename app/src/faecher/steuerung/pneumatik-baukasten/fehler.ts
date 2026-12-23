// Karte «Fehler im Plan finden», pb30–pb35: fremder Plan mit einem typischen Fehler, dazu das falsche Verhalten. Zuerst Ursache finden, dann richtig verbinden.
// Anleitung: docs/SCHALTPLAN.md. Referenz: FK S. 565–566 (Wechsel-, Zweidruck-, Drosselrückschlagventil), 574 (Endlagen), 576 (Signalüberschneidung), TB S. 428–429.
import { task, type Task, type TippStelle } from '../../../core/types';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { blatt, C } from '../../../core/draw/svg';
import { zeichneLeitungen } from '../../../core/ui/schaltplan';
import { fuehre, leitung, planBild, schaltplan, zustandsbild, type PlanDef } from '../schaltung/plan';
import { zeichneTeil, type Teil } from '../schaltung/teile';

const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
/** Falscher Plan: gleiche Bauteile, alle Leitungen schon gezeichnet. tausch ersetzt Leitungen, felder ändert Bauteile. */
function falsch(d: PlanDef, tausch: Record<string, string>, felder: Record<string, Partial<Record<string, unknown>>> = {}): PlanDef {
  const alle = [...(d.fest ?? []), ...d.soll.map((x) => (typeof x === 'string' ? x : x[0]))].map((l) => tausch[l] ?? l);
  return { ...d, fest: alle, soll: [], plaetze: undefined, teile: d.teile.map((t) => ('n' in t && felder[t.n] ? ({ ...t, ...felder[t.n] } as Teil) : t)) };
}
/** Antippbare Leitungen: auf dem längsten Stück jeder Leitung, q = Anteil von links bzw. oben (Standard Mitte). */
function anLeitungen(d: PlanDef, x: (Omit<TippStelle, 'x' | 'y'> & { l: string; q?: number })[]): TippStelle[] {
  const alle = d.fest!, st = fuehre(schaltplan(d), alle.map(leitung)).strecken;
  return x.map(({ l, q = 0.5, ...r }) => {
    const i = alle.indexOf(l);
    if (i < 0) throw new Error(`Leitung «${l}» fehlt im Plan`);
    const s = st.filter((k) => k.i === i).sort((a, b) => Math.hypot(b.x2 - b.x1, b.y2 - b.y1) - Math.hypot(a.x2 - a.x1, a.y2 - a.y1))[0];
    return { ...r, x: Math.min(s.x1, s.x2) + q * Math.abs(s.x2 - s.x1), y: Math.min(s.y1, s.y2) + q * Math.abs(s.y2 - s.y1) };
  });
}
const W4 = 'Signal 14 verbindet 1 mit 4. 4 führt auf die Kolbenseite, der Zylinder fährt aus.';
const W2 = 'In Ruhe ist 1 mit 2 verbunden. 2 führt auf die Stangenseite, der Zylinder ist eingefahren.';

// ---------- pb30: 2 und 4 vertauscht ----------
const stempel: PlanDef = {
  hoehe: 480,
  teile: [
    { t: 'zyl', n: '–MM1', x: 230, y: 40 },
    { t: 'ventil', n: '–QM1', x: 220, y: 200, art: '5/2', links: 'pneu', rechts: 'feder' },
    { t: 'ventil', n: '–SJ1', x: 80, y: 330, art: '3/2', links: 'pedal', rechts: 'feder' },
    { t: 'quelle', x: 40, x2: 440, y: 440 },
  ],
  fest: ['P > –SJ1.1'],
  soll: [
    ['P > –QM1.1', 'Das Stellglied braucht Druckluft an Anschluss 1.'],
    ['–SJ1.2 > –QM1.L', 'Das Pedal gibt das Signal 14.'],
    ['–QM1.4 > –MM1.A', W4],
    ['–QM1.2 > –MM1.B', W2],
  ],
  faelle: [{ schritte: [{ dann: { '–MM1': 0 } }, { druecke: ['–SJ1'], dann: { '–MM1': 1 } }, { los: ['–SJ1'], dann: { '–MM1': 0 } }] }],
};
const stempelF = falsch(stempel, { '–QM1.4 > –MM1.A': '–QM1.4 > –MM1.B', '–QM1.2 > –MM1.B': '–QM1.2 > –MM1.A' });
const PB30 = [
  { teil: 'Ein Zylinder drückt einen Prägestempel auf ein Blech. Der Stempel soll unten sein, solange du auf das Pedal –SJ1 trittst.', ist: 'Kaum ist die Druckluft offen, fährt der Stempel auf den Tisch. Trittst du auf das Pedal, fährt er hoch.' },
  { teil: 'Ein Zylinder stösst fertige Teile aus einer Vorrichtung. Er soll ausgefahren sein, solange du auf das Pedal –SJ1 trittst.', ist: 'Der Ausstosser steht schon ohne Pedal in der Vorrichtung. Trittst du auf das Pedal, fährt er zurück.' },
] as const;

// ---------- pb31: Drossel falsch herum ----------
/** aus: das Ausfahren soll langsam sein (Drossel auf der Stangenseite), sonst das Einfahren (Kolbenseite). */
export const drossel = (aus: boolean): PlanDef => ({
  hoehe: 600,
  teile: [
    { t: 'zyl', n: '–MM1', x: 230, y: 40 },
    { t: 'drossel', n: '–RZ1', x: aus ? 367.6 : 226.8, y: 180 },
    { t: 'ventil', n: '–QM1', x: 220, y: 310, art: '5/2', links: 'pneu', rechts: 'feder' },
    { t: 'ventil', n: '–SJ1', x: 80, y: 440, art: '3/2', links: 'hebel', rechts: 'feder' },
    { t: 'quelle', x: 40, x2: 440, y: 550 },
  ],
  fest: ['P > –SJ1.1', 'P > –QM1.1'],
  plaetze: [{
    teil: '–RZ1', name: 'Einbaurichtung von –RZ1',
    optionen: [
      { id: 'ab', label: 'frei zum Zylinder, gedrosselt zum Ventil', aendert: { um: false }, msg: 'So ist die Luft gedrosselt, die aus dem Zylinder kommt.' },
      { id: 'zu', label: 'frei zum Ventil, gedrosselt zum Zylinder', aendert: { um: true }, msg: 'So ist die Luft gedrosselt, die in den Zylinder strömt. Der andere Hub wird langsam.' },
    ],
    richtig: 'ab', warum: 'Die Abluft wird gedrosselt: Luft aus dem Zylinder muss durch die Drossel. In der Gegenrichtung öffnet das Rückschlagventil.',
  }],
  soll: aus
    ? [['–SJ1.2 > –QM1.L', 'Der Handhebel gibt das Signal 14.'], ['–QM1.4 > –MM1.A', W4], ['–QM1.2 > –RZ1.u', '–RZ1 sitzt in der Leitung der Stangenseite.'], ['–RZ1.o > –MM1.B', 'Beim Ausfahren kommt die Abluft aus der Stangenseite und muss durch die Drossel.']]
    : [['–SJ1.2 > –QM1.L', 'Der Handhebel gibt das Signal 14.'], ['–QM1.4 > –RZ1.u', '–RZ1 sitzt in der Leitung der Kolbenseite.'], ['–RZ1.o > –MM1.A', 'Beim Einfahren kommt die Abluft aus der Kolbenseite und muss durch die Drossel.'], ['–QM1.2 > –MM1.B', W2]],
  faelle: [{ schritte: [
    { druecke: ['–SJ1'], dann: { '–MM1': 1 }, ...(aus ? { gedrosselt: { '–MM1': { '+': 'ab' as const } } } : {}) },
    { los: ['–SJ1'], dann: { '–MM1': 0 }, ...(aus ? {} : { gedrosselt: { '–MM1': { '-': 'ab' as const } } }) },
  ] }],
});
const drosselF = (aus: boolean) => falsch(drossel(aus), {}, { '–RZ1': { um: true } });

// ---------- pb32: Wechselventil und Zweidruckventil verwechselt ----------
type V32 = 'gitter' | 'reihe' | 'oder';
const knopfe = (v: V32) => (v === 'oder' ? ['–SJ1', '–SJ2'] : ['–SJ1', '–BG1']);
const verkn = (v: V32): PlanDef => {
  const [a, b] = knopfe(v), und = v !== 'oder';
  return {
    hoehe: 540,
    teile: [
      { t: 'zyl', n: '–MM1', x: 305, y: 40 },
      { t: 'ventil', n: '–QM1', x: 300, y: 180, art: '5/2', links: 'pneu', rechts: 'feder' },
      { t: 'kh', n: '–KH1', x: 215, y: 300, art: und ? 'und' : 'oder' },
      { t: 'ventil', n: a, x: 60, y: 380, art: '3/2', links: und ? 'pedal' : 'druckknopf', rechts: 'feder' },
      { t: 'ventil', n: b, x: 240, y: 380, art: '3/2', links: und ? 'rollhebel' : 'druckknopf', rechts: 'feder' },
      { t: 'quelle', x: 20, x2: 500, y: 490 },
    ],
    fest: [`P > ${a}.1`, `P > ${b}.1`, 'P > –QM1.1', '–QM1.2 > –MM1.B'],
    plaetze: [{
      teil: '–KH1', name: 'Bauteil am Platz –KH1',
      optionen: [
        { id: 'oder', label: 'Wechselventil', aendert: { art: 'oder' }, msg: 'Das Wechselventil lässt schon ein einzelnes Signal durch.' },
        { id: 'und', label: 'Zweidruckventil', aendert: { art: 'und' }, msg: 'Das Zweidruckventil sperrt, solange nur ein Signal da ist.' },
      ],
      richtig: und ? 'und' : 'oder', warum: und ? 'Beide Bedingungen müssen erfüllt sein: UND = Zweidruckventil.' : 'Eine Bedienstelle genügt: ODER = Wechselventil.',
    }],
    soll: [
      [`${a}.2 > –KH1.l`, 'Das erste Signal geht auf einen Eingang.'],
      [`${b}.2 > –KH1.r`, 'Das zweite Signal geht auf den anderen Eingang.'],
      ['–KH1.a > –QM1.L', 'Erst der Ausgang der Verknüpfung gibt das Signal 14.'],
      ['–QM1.4 > –MM1.A', W4],
    ],
    faelle: [
      { schritte: [{ druecke: [a], dann: { '–MM1': und ? 0 : 1 } }] },
      { schritte: [{ druecke: [b], dann: { '–MM1': und ? 0 : 1 } }] },
      { schritte: [{ druecke: [a, b], dann: { '–MM1': 1 } }, { los: [a, b], dann: { '–MM1': 0 } }] },
    ],
  };
};
const verknF = (v: V32) => falsch(verkn(v), {}, { '–KH1': { art: v === 'oder' ? 'und' : 'oder' } });
/** Reparatur ohne Zweidruckventil: beide Signalventile in Reihe. */
const reihe: PlanDef = {
  hoehe: 590,
  teile: [
    { t: 'zyl', n: '–MM1', x: 260, y: 40 },
    { t: 'ventil', n: '–QM1', x: 250, y: 180, art: '5/2', links: 'pneu', rechts: 'feder' },
    { t: 'ventil', n: '–SJ1', x: 90, y: 310, art: '3/2', links: 'pedal', rechts: 'feder' },
    { t: 'ventil', n: '–BG1', x: 90, y: 430, art: '3/2', links: 'rollhebel', rechts: 'feder' },
    { t: 'quelle', x: 40, x2: 460, y: 540 },
  ],
  fest: ['P > –QM1.1', '–QM1.2 > –MM1.B'],
  soll: [
    ['P > –BG1.1', 'Das erste Ventil der Reihe bekommt Druckluft.'],
    ['–BG1.2 > –SJ1.1', 'Das zweite Ventil bekommt nur Luft, wenn das erste betätigt ist.'],
    ['–SJ1.2 > –QM1.L', 'Erst wenn beide betätigt sind, kommt das Signal 14.'],
    ['–QM1.4 > –MM1.A', W4],
  ],
  faelle: verkn('gitter').faelle,
};
const repariert32 = (v: V32) => (v === 'reihe' ? reihe : verkn(v));

// ---------- pb33: ODER ohne Wechselventil ----------
export const klappe: PlanDef = {
  hoehe: 540,
  teile: [
    { t: 'zyl', n: '–MM1', x: 350, y: 40, b: 130 },
    { t: 'ventil', n: '–QM1', x: 347, y: 180, art: '5/2', links: 'pneu', rechts: 'feder' },
    { t: 'kh', n: '–KH1', x: 215, y: 300, art: 'oder' },
    { t: 'ventil', n: '–SJ1', x: 60, y: 380, art: '3/2', links: 'hebel', rechts: 'feder' },
    { t: 'ventil', n: '–SJ2', x: 240, y: 380, art: '3/2', links: 'hebel', rechts: 'feder' },
    { t: 'quelle', x: 20, x2: 500, y: 490 },
  ],
  fest: ['P > –SJ1.1', 'P > –SJ2.1', 'P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'],
  plaetze: [{
    teil: '–KH1', name: 'Neues Bauteil –KH1',
    optionen: [
      { id: 'und', label: 'Zweidruckventil', aendert: { art: 'und' }, msg: 'Das Zweidruckventil gibt erst Luft ab, wenn beide Hebel betätigt sind.' },
      { id: 'oder', label: 'Wechselventil', aendert: { art: 'oder' } },
    ],
    richtig: 'oder', warum: 'Die Kugel im Wechselventil verschliesst den Eingang ohne Druck. Darum kann die Luft nicht über das andere Ventil entweichen.',
  }],
  soll: [
    ['–SJ1.2 > –KH1.l', 'Jedes Signal bekommt einen eigenen Eingang.'],
    ['–SJ2.2 > –KH1.r', 'Jedes Signal bekommt einen eigenen Eingang.'],
    ['–KH1.a > –QM1.L', 'Der Ausgang gibt das Signal 14.'],
  ],
  faelle: [
    { schritte: [{ druecke: ['–SJ1'], dann: { '–MM1': 1 } }, { los: ['–SJ1'], dann: { '–MM1': 0 } }] },
    { schritte: [{ druecke: ['–SJ2'], dann: { '–MM1': 1 } }, { los: ['–SJ2'], dann: { '–MM1': 0 } }] },
  ],
};
/** Falscher Plan mit einem betätigten Hebel. Eigenes Bild, weil die Simulation bei Luftverlust das Stellglied schon umschaltet: Hier reicht der Druck dafür nicht. */
const klappeBild = (s: 1 | 2) => {
  const bild = blatt(klappeF.hoehe, `Falscher Plan, –SJ${s} betätigt`), alle = klappeF.fest!.map(leitung);
  zeichneLeitungen(bild, schaltplan(klappeF), alle, 0, () => C.INK);
  klappeF.teile.forEach((t) => zeichneTeil(bild, t, { ventil: { '–QM1': 0, '–SJ1': s === 1 ? 1 : 0, '–SJ2': s === 2 ? 1 : 0 } }));
  return bild;
};
const klappeF: PlanDef = {
  ...klappe, plaetze: undefined, soll: [], teile: klappe.teile.filter((t) => t.t !== 'kh'),
  fest: [...klappe.fest!, '–SJ2.2 > –QM1.L', '–SJ1.2 > –QM1.L'],
};

// ---------- pb34: Endlagen vertauscht ----------
export const magazin: PlanDef = {
  hoehe: 590,
  teile: [
    { t: 'zyl', n: '–MM1', x: 288, y: 60, bg: ['–BG1', '–BG2'] },
    { t: 'ventil', n: '–QM1', x: 291, y: 200, art: '5/2', links: 'pneu', rechts: 'pneu' },
    { t: 'kh', n: '–KH1', x: 186, y: 340, art: 'und' },
    { t: 'ventil', n: '–SJ1', x: 60, y: 430, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'ventil', n: '–BG1', x: 232, y: 430, art: '3/2', links: 'rollhebel', rechts: 'feder', betaetigt: true },
    { t: 'ventil', n: '–BG2', x: 440, y: 430, art: '3/2', links: 'rollhebel', rechts: 'feder' },
    { t: 'quelle', x: 20, x2: 560, y: 540 },
  ],
  fest: ['P > –SJ1.1', 'P > –BG1.1', 'P > –BG2.1', 'P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'],
  soll: [
    ['–SJ1.2 > –KH1.l', 'Der Start ist die erste Bedingung zum Ausfahren.'],
    ['–BG1.2 > –KH1.r', 'Die zweite Bedingung: Der Zylinder ist ganz eingefahren. Das meldet –BG1.'],
    ['–KH1.a > –QM1.L', 'Beide Bedingungen zusammen geben das Signal 14.'],
    ['–BG2.2 > –QM1.R', 'Ist der Zylinder ganz ausgefahren, meldet –BG2. Das gibt das Signal 12 zum Einfahren.'],
  ],
  faelle: [{ schritte: [{ tippe: ['–SJ1'], weg: { '–MM1': [0, 1, 0] } }, { tippe: ['–SJ1'], weg: { '–MM1': [0, 1, 0] } }] }],
};
const magazinF = falsch(magazin, { '–BG1.2 > –KH1.r': '–BG2.2 > –KH1.r', '–BG2.2 > –QM1.R': '–QM1.R > –BG1.2' });
const PB34 = [
  { was: 'Ein Zylinder schiebt Rohlinge aus einem Magazin in die Bohrvorrichtung.', nix: 'Du tippst auf –SJ1. Kein Rohling kommt, der Zylinder bewegt sich nicht.' },
  { was: 'Ein Zylinder schiebt volle Kisten von der Waage auf die Rollenbahn.', nix: 'Du tippst auf –SJ1. Die Kiste bleibt auf der Waage, der Zylinder bewegt sich nicht.' },
] as const;

// ---------- pb35: Dauersignal am Impulsventil ----------
/** dauer: an diesem Steueranschluss liegt im falschen Plan dauernd Luft an. */
export const spanner = (dauer: 12 | 14): PlanDef => ({
  hoehe: 470,
  teile: [
    { t: 'zyl', n: '–MM1', x: 200, y: 40 },
    { t: 'ventil', n: '–QM1', x: 190, y: 180, art: '5/2', links: 'pneu', rechts: 'pneu' },
    { t: 'ventil', n: '–SJ1', x: 70, y: 310, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'ventil', n: '–SJ2', x: 345, y: 310, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'quelle', x: 30, x2: 490, y: 420 },
  ],
  fest: ['P > –SJ1.1', 'P > –SJ2.1', 'P > –QM1.1'],
  plaetze: [{
    teil: dauer === 12 ? '–SJ2' : '–SJ1', name: `Bauart von ${dauer === 12 ? '–SJ2' : '–SJ1'}`,
    optionen: [
      { id: 'offen', label: '3/2-Wegeventil mit Durchfluss-Ruhestellung', aendert: { art: '3/2o' }, msg: 'Dieses Ventil gibt schon in Ruhe Luft. Das Signal hört nie auf.' },
      { id: 'zu', label: '3/2-Wegeventil mit Sperr-Ruhestellung', aendert: { art: '3/2' } },
    ],
    richtig: 'zu', warum: 'In Ruhe ist 1 gesperrt, die Steuerleitung ist entlüftet. Luft kommt nur beim Drücken.',
  }],
  soll: [
    ['–SJ1.2 > –QM1.L', '–SJ1 gibt einen kurzen Impuls auf 14: spannen.'],
    ['–SJ2.2 > –QM1.R', '–SJ2 gibt einen kurzen Impuls auf 12: lösen.'],
    ['–QM1.4 > –MM1.A', W4],
    ['–QM1.2 > –MM1.B', 'Signal 12 verbindet 1 mit 2. 2 führt auf die Stangenseite, der Zylinder fährt ein.'],
  ],
  faelle: [{ schritte: [{ dann: { '–MM1': 0 } }, { tippe: ['–SJ1'], dann: { '–MM1': 1 } }, { tippe: ['–SJ2'], dann: { '–MM1': 0 } }] }],
});
const spannerF = (dauer: 12 | 14) => falsch(spanner(dauer), {}, { [dauer === 12 ? '–SJ2' : '–SJ1']: { art: '3/2o' } });

export const AUFGABEN: Task[] = [
  task<{ i: number }>({
    id: 'pb30', karte: 'fehler', stufe: 1, familie: 'fehler', src: 'nach Fachkunde Metall S. 565',
    title: 'Der Zylinder fährt verkehrt',
    gen: () => ({ i: pick([0, 1]) }),
    text: (p) => `${PB30[p.i].teil} Beim ersten Test läuft es falsch: ${PB30[p.i].ist}<br><b>a)</b> Tippe die <b>zwei falschen Leitungen</b> an.<br><b>b)</b> Verbinde den Plan richtig.`,
    asks: () => [
      {
        kind: 'fehlerbild', k: 'Zwei falsche Leitungen antippen', basis: () => planBild(stempelF, 'Falscher Plan'),
        stellen: anLeitungen(stempelF, [
          { id: '4', l: '–QM1.4 > –MM1.B', q: 0.7, name: 'Leitung ab Anschluss 4', fehler: true, msg: 'Anschluss 4 führt auf die Stangenseite. Beim Treten fährt der Zylinder darum ein. 4 gehört auf die Kolbenseite.' },
          { id: '2', l: '–QM1.2 > –MM1.A', q: 0.2, name: 'Leitung ab Anschluss 2', fehler: true, msg: 'Anschluss 2 führt auf die Kolbenseite. In Ruhe fährt der Zylinder darum aus. 2 gehört auf die Stangenseite.' },
          { id: '14', l: '–SJ1.2 > –QM1.L', name: 'Leitung an Anschluss 14', msg: 'Richtig: Das Pedal gibt das Signal 14.' },
          { id: 'q', l: 'P > –QM1.1', name: 'Druckluft an –QM1', msg: 'Richtig: Druckluft gehört an Anschluss 1.' },
          { id: 's', l: 'P > –SJ1.1', name: 'Druckluft an –SJ1', msg: 'Richtig: Druckluft gehört an Anschluss 1.' },
        ]),
      },
      schaltplan({ ...stempel, k: 'Plan richtig verbinden' }),
    ],
    tipps: () => ['Verfolge die Luft in Ruhe: Aus welchem Anschluss von –QM1 kommt sie, und auf welche Seite des Kolbens drückt sie?', 'In Ruhe wirkt die Feder: 1 ist mit 2 verbunden.', 'Luft auf der Kolbenseite schiebt den Kolben aus, Luft auf der Stangenseite holt ihn zurück.'],
    loesung: () => ['In Ruhe ist 1 mit 2 verbunden. Im falschen Plan drückt diese Luft auf die Kolbenseite, der Zylinder fährt aus.', 'Mit Signal 14 ist 1 mit 4 verbunden. Diese Luft kommt auf die Stangenseite, der Zylinder fährt ein.', 'Die Leitungen an 2 und 4 sind also vertauscht.', 'Richtig: 4 auf die Kolbenseite, 2 auf die Stangenseite.'],
    loesungsbild: () => zustandsbild(stempel, [{ druecke: ['–SJ1'] }], { titel: 'Repariert, –SJ1 betätigt: orange = unter Druck' }),
  }),
  task<{ aus: boolean; o: number[] }>({
    id: 'pb31', karte: 'fehler', stufe: 2, familie: 'begruenden', src: 'nach Fachkunde Metall S. 566',
    title: 'Der falsche Hub ist langsam',
    gen: () => ({ aus: Math.random() < 0.5, o: mische(4) }),
    draw: (p) => planBild(drosselF(p.aus), 'Falscher Plan'),
    text: (p) => (p.aus
      ? 'Ein Zylinder schiebt Gläser auf ein Förderband. Er ist ausgefahren, solange du den Hebel –SJ1 ziehst. Er soll <b>langsam ausfahren und schnell einfahren</b>. Die <b>Abluft</b> soll gedrosselt sein. Beim Test schiesst er aber hinaus, die Gläser fallen um. Zurück fährt er ganz langsam.'
      : 'Ein Zylinder hebt eine Abdeckhaube an. Sie ist offen (Zylinder ausgefahren), solange du den Hebel –SJ1 ziehst. Er soll <b>schnell ausfahren und langsam einfahren</b>. Die <b>Abluft</b> soll gedrosselt sein. Beim Test geht die Haube aber langsam auf und fällt dann hart zu.')
      + '<br><b>a)</b> Welche Luft drosselt –RZ1 im falschen Plan?<br><b>b)</b> Baue –RZ1 richtig herum ein und verbinde den Plan.',
    asks: (p) => {
      const t = ['die Zuluft beim Ausfahren', 'die Abluft beim Ausfahren', 'die Zuluft beim Einfahren', 'die Abluft beim Einfahren'];
      const seite = p.aus ? 'Stangenseite' : 'Kolbenseite';
      const w = ['Beim Ausfahren strömt die Zuluft in die Kolbenseite.', 'Beim Ausfahren kommt die Abluft aus der Stangenseite.', 'Beim Einfahren strömt die Zuluft in die Stangenseite.', 'Beim Einfahren kommt die Abluft aus der Kolbenseite.'];
      const r = p.aus ? 2 : 0;
      return [
        wahl('–RZ1 drosselt', p.o, t[r], [0, 1, 2, 3].filter((i) => i !== r).map((i) => [t[i], `${w[i]} –RZ1 sitzt an der ${seite} und lässt die Luft zum Ventil frei durch.`])),
        schaltplan({ ...drossel(p.aus), k: 'Plan richtig verbinden' }),
      ];
    },
    tipps: (p) => [`–RZ1 sitzt an der ${p.aus ? 'Stangenseite' : 'Kolbenseite'}. Wann strömt dort Luft hinein, wann heraus?`, 'Die Kugel des Rückschlagventils sperrt, wenn die Luft sie in den Sitz drückt. Dann bleibt nur der Weg durch die Drossel.', 'Abluft = Luft aus dem Zylinder zum Ventil. Genau diese Richtung muss gedrosselt sein.'],
    loesung: (p) => [
      `–RZ1 sitzt an der ${p.aus ? 'Stangenseite' : 'Kolbenseite'}. Im falschen Plan ist der Weg zum Ventil frei und der Weg zum Zylinder gedrosselt.`,
      p.aus ? 'Gedrosselt ist damit die Zuluft beim Einfahren: Der Rückhub ist langsam, das Ausfahren ungebremst.' : 'Gedrosselt ist damit die Zuluft beim Ausfahren: Die Haube geht langsam auf und fällt ungebremst zu.',
      'Umdrehen: frei zum Zylinder, gedrosselt zum Ventil. Jetzt staut sich die Abluft, der Kolben fährt langsam und gleichmässig.',
      p.aus ? 'Regel: Langsam ausfahren = Drossel in die Leitung der Stangenseite.' : 'Regel: Langsam einfahren = Drossel in die Leitung der Kolbenseite.',
    ],
    loesungsbild: (p) => zustandsbild(drossel(p.aus), p.aus ? [{ druecke: ['–SJ1'] }] : [{ druecke: ['–SJ1'] }, { los: ['–SJ1'] }], { titel: p.aus ? 'Repariert, –SJ1 betätigt: orange = unter Druck' : 'Repariert, –SJ1 losgelassen: orange = unter Druck' }),
  }),
  task<{ v: V32 }>({
    id: 'pb32', karte: 'fehler', stufe: 2, familie: 'waswaere', src: 'nach Fachkunde Metall S. 566 und 574',
    title: 'Falsches Bauteil an der Verknüpfung',
    gen: () => ({ v: pick(['gitter', 'reihe', 'oder'] as const) }),
    draw: (p) => planBild(verknF(p.v), 'Falscher Plan'),
    text: (p) => (p.v === 'oder'
      ? 'Ein Tor soll aufgehen, wenn jemand innen auf –SJ1 <b>oder</b> aussen auf –SJ2 drückt. Lassen alle los, geht es wieder zu. Beim Test bleibt es zu, wenn nur eine Person drückt.'
      : 'Eine Presse darf nur schliessen, wenn das <b>Schutzgitter zu</b> ist (Rolle –BG1 betätigt) <b>und</b> das Pedal –SJ1 getreten wird. Sonst geht sie auf. Warnung: Beim Test schliesst sie auch bei offenem Gitter.')
      + `<br><b>a)</b> Zwei Ventile geben 4 Fälle: keines, nur das erste, nur das zweite, beide betätigt. In wie vielen Fällen fährt der Zylinder aus?<br><b>b)</b> ${p.v === 'reihe' ? 'Im Lager liegt kein Zweidruckventil. Repariere den Plan <b>ohne –KH1</b>.' : 'Wähle das richtige Bauteil und verbinde den Plan.'}`,
    asks: (p) => [
      { k: 'Falscher Plan: fährt aus in', unit: 'Fällen', v: p.v === 'oder' ? 1 : 3, exakt: true, d: 0 },
      { k: 'Gewünscht: fährt aus in', unit: 'Fällen', v: p.v === 'oder' ? 3 : 1, exakt: true, d: 0 },
      schaltplan({ ...repariert32(p.v), k: 'Plan richtig verbinden' }),
    ],
    tipps: (p) => ['Spiele die 4 Fälle einzeln durch. Kommt am Ausgang von –KH1 Luft an?', 'Eine Kugel zwischen zwei Sitzen = Wechselventil. Ein Doppelkolben = Zweidruckventil.', p.v === 'reihe' ? 'In Reihe: Das zweite Ventil bekommt seine Druckluft vom ersten.' : 'ODER: Ein Signal genügt. UND: Es braucht beide.'],
    loesung: (p) => (p.v === 'oder'
      ? ['Eingebaut ist ein Zweidruckventil (UND). Der Zylinder fährt nur aus, wenn beide drücken: 1 Fall.', 'Gewünscht ist ODER: nur –SJ1, nur –SJ2 oder beide: 3 Fälle.', 'Ein Wechselventil einbauen, die Leitungen bleiben gleich.']
      : ['Eingebaut ist ein Wechselventil (ODER). Der Zylinder fährt bei nur –SJ1, nur –BG1 oder beiden aus: 3 Fälle.', 'Gewünscht ist UND: nur wenn beide betätigt sind: 1 Fall.', p.v === 'reihe' ? 'UND geht auch ohne –KH1: –BG1 und –SJ1 in Reihe. Bei offenem Gitter bekommt das Pedal gar keine Druckluft.' : 'Ein Zweidruckventil einbauen, die Leitungen bleiben gleich.']),
    loesungsbild: (p) => zustandsbild(repariert32(p.v), [{ druecke: p.v === 'oder' ? ['–SJ1'] : ['–SJ1', '–BG1'] }], { titel: p.v === 'oder' ? 'Repariert, nur –SJ1 gedrückt: orange = unter Druck' : 'Repariert, –SJ1 und –BG1 betätigt: orange = unter Druck' }),
  }),
  task<{ s: 1 | 2; o: number[] }>({
    id: 'pb33', karte: 'fehler', stufe: 3, familie: 'fehler', src: 'nach Fachkunde Metall S. 565',
    title: 'Es zischt, und nichts bewegt sich',
    gen: () => ({ s: pick([1, 2] as const), o: mische(4) }),
    text: (p) => `Eine Lüftungsklappe soll offen sein, solange jemand den Hebel –SJ1 <b>oder</b> den Hebel –SJ2 zieht. Dein Kollege hat die zwei Signalleitungen einfach zusammengeschlossen. Du ziehst –SJ${p.s}: Es zischt laut, die Klappe öffnet nicht.<br><b>a)</b> Tippe die Stelle an, an der die Luft ins Freie strömt.<br><b>b)</b> Warum?<br><b>c)</b> Setze –KH1 ein und verbinde den Plan.`,
    asks: (p) => {
      const stelle = (id: string, name: string, x: number, y: number, r: Partial<TippStelle>): TippStelle => ({ id, name, x, y, r: 22, msg: '', ...r });
      const leck = (n: 1 | 2): Partial<TippStelle> => (p.s === n
        ? { msg: `–SJ${n} ist betätigt: 1 ist mit 2 verbunden, 3 ist gesperrt.` }
        : { fehler: true, msg: `–SJ${n} ist in Ruhe: 2 ist mit 3 verbunden. Die Luft von –SJ${p.s} strömt hier ins Freie.` });
      return [
        {
          kind: 'fehlerbild', k: `–SJ${p.s} gezogen: Wo zischt es?`, basis: () => klappeBild(p.s),
          stellen: [
            stelle('s1', 'Entlüftung 3 von –SJ1', 145, 438, leck(1)),
            stelle('s2', 'Entlüftung 3 von –SJ2', 325, 438, leck(2)),
            stelle('q5', 'Entlüftung 5 von –QM1', 419, 238, { r: 17, msg: '–QM1 ist in Ruhe. An 5 ist nur die Kolbenseite entlüftet, dort steht keine Luft an.' }),
            stelle('q3', 'Entlüftung 3 von –QM1', 455, 238, { r: 17, msg: '–QM1 ist in Ruhe: 3 ist gesperrt.' }),
            stelle('l', 'Steueranschluss 14', 312, 200, { msg: 'Hier kommt kaum Druck an, die Luft bleibt aber in der Leitung.' }),
          ],
        },
        wahl('Ursache', p.o, 'Das Ventil in Ruhe entlüftet seinen Anschluss 2 über 3.', [
          ['Das betätigte Ventil entlüftet seinen Anschluss 1 über 3.', 'Im betätigten Ventil ist 3 gesperrt. 1 ist mit 2 verbunden.'],
          ['Das Stellglied braucht für Signal 14 den doppelten Druck.', 'Ein Signal mit normalem Druck genügt. Hier kommt der Druck gar nicht erst zustande.'],
          ['Die Feder im Stellglied sperrt das Signal am Anschluss 14.', 'Die Feder hält nur die Ruhestellung. Ein Signal mit vollem Druck überwindet sie.'],
        ]),
        schaltplan({ ...klappe, k: 'Plan richtig verbinden' }),
      ];
    },
    tipps: (p) => [`Verfolge die Luft ab –SJ${p.s}. Die Leitung teilt sich: Wohin kann sie überall strömen?`, `Schau –SJ${p.s === 1 ? 2 : 1} an. Es ist nicht betätigt. Womit ist sein Anschluss 2 in Ruhe verbunden?`, 'Du brauchst ein Bauteil, das den Eingang ohne Druck selbst verschliesst.'],
    loesung: (p) => [`–SJ${p.s} gibt Luft in die gemeinsame Leitung.`, `–SJ${p.s === 1 ? 2 : 1} ist in Ruhe: 2 ist mit 3 verbunden. Die Luft entweicht dort, für das Signal 14 bleibt zu wenig Druck.`, 'Ein Wechselventil trennt die beiden Signale. Die Kugel wird auf den Eingang ohne Druck geschoben und dichtet ihn ab.', 'Merke: Zwei 3/2-Wegeventile nie direkt zusammenschliessen. In der Elektrik geht das (Schliesser parallel), weil ein offener Kontakt nichts entweichen lässt.'],
    loesungsbild: (p) => zustandsbild(klappe, [{ druecke: [`–SJ${p.s}`] }], { titel: `Repariert, –SJ${p.s} betätigt: orange = unter Druck` }),
  }),
  task<{ i: number; o: number[] }>({
    id: 'pb34', karte: 'fehler', stufe: 3, familie: 'fehler', src: 'nach Fachkunde Metall S. 574',
    title: 'Start gedrückt, nichts passiert',
    gen: () => ({ i: pick([0, 1]), o: mische(4) }),
    draw: () => zustandsbild(magazinF, [], { titel: 'Falscher Plan in Grundstellung', ohneFarbe: true }),
    text: (p) => `${PB34[p.i].was} Ein kurzer Druck auf –SJ1 soll genügen: ausfahren, dann selbständig wieder einfahren. Starten darf er nur aus der eingefahrenen Stellung. ${PB34[p.i].nix} Druckluft ist da, alle Ventile sind in Ordnung.<br>Das Bild zeigt die Grundstellung. Der Doppelpfeil ⇑ bei –BG1 heisst: Dieses Ventil ist schon betätigt, denn der Zylinder ist eingefahren.<br><b>a)</b> Welche Signale stehen an –QM1 an, während du drückst?<br><b>b)</b> Verbinde den Plan richtig.`,
    asks: (p) => [
      wahl('An –QM1 steht an', p.o, 'nur Signal 12', [
        ['nur Signal 14', 'Für 14 braucht –KH1 zwei Signale. Im falschen Plan fehlt das Signal von –BG2, denn der Zylinder ist eingefahren.'],
        ['Signal 14 und 12', '12 stimmt. Für 14 fehlt aber das zweite Signal an –KH1.'],
        ['kein Signal', '–BG1 ist betätigt und gibt Luft. Verfolge die Leitung ab –BG1.2.'],
      ]),
      schaltplan({ ...magazin, k: 'Plan richtig verbinden' }),
    ],
    tipps: () => ['Der Doppelpfeil zeigt dir, welche Endlage jetzt schon Luft gibt. Verfolge diese Luft bis zum Ende der Leitung.', 'Signal 14 zum Ausfahren: Start UND Zylinder eingefahren.', 'Signal 12 zum Einfahren: Zylinder ganz ausgefahren.'],
    loesung: () => ['Eingefahren ist –BG1 betätigt. Im falschen Plan führt –BG1 auf 12: Das Signal «Einfahren» steht dauernd an.', 'Für 14 wartet –KH1 auf –BG2. Diese Endlage wird erst vorne betätigt. Der Zylinder kommt nie dorthin.', 'Die Leitungen der Endlagen –BG1 und –BG2 sind vertauscht.', 'Richtig: –SJ1 und –BG1 über –KH1 auf 14, –BG2 auf 12.'],
    loesungsbild: () => zustandsbild(magazin, [], { titel: 'Repariert, Grundstellung: orange = unter Druck' }),
  }),
  task<{ dauer: 12 | 14; o1: number[]; o2: number[] }>({
    id: 'pb35', karte: 'fehler', stufe: 3, familie: 'kette', src: 'nach Fachkunde Metall S. 576 und Tabellenbuch Metall S. 429',
    title: 'Das Impulsventil schaltet nicht um',
    gen: () => ({ dauer: pick([12, 14] as const), o1: mische(4), o2: mische(4) }),
    draw: (p) => planBild(spannerF(p.dauer), 'Falscher Plan'),
    text: (p) => 'Ein Zylinder spannt Werkstücke. Ein kurzer Druck auf –SJ1 soll spannen (ausfahren), ein kurzer Druck auf –SJ2 soll lösen (einfahren). Nach dem Loslassen bleibt er, wie er ist. Am Anfang ist der Spanner gelöst. '
      + (p.dauer === 12 ? 'Beim Test drückst du –SJ1, der Zylinder bleibt aber eingefahren.' : 'Beim Test spannt der Zylinder von selbst, sobald die Druckluft offen ist. Du drückst –SJ2, er bleibt aber ausgefahren.')
      + `<br><b>a)</b> Welche Signale stehen an –QM1 an, während du –SJ${p.dauer === 12 ? 1 : 2} drückst?<br><b>b)</b> Was muss sein, damit das Impulsventil umschaltet?<br><b>c)</b> Wähle das richtige Ventil und verbinde den Plan.`,
    asks: (p) => {
      const n = p.dauer === 12 ? 2 : 1, g = p.dauer === 12 ? 1 : 2, neu = p.dauer === 12 ? 14 : 12;
      return [
        wahl('An –QM1 steht an', p.o1, 'Signal 14 und 12', [
          ['nur Signal 14', p.dauer === 12 ? `14 stimmt. Schau aber –SJ${n} an: Ist 1 in Ruhe wirklich gesperrt?` : `–SJ${g} gibt Signal 12. Schau auch –SJ${n} an.`],
          ['nur Signal 12', p.dauer === 12 ? `–SJ${g} gibt Signal 14. Schau auch –SJ${n} an.` : `12 stimmt. Schau aber –SJ${n} an: Ist 1 in Ruhe wirklich gesperrt?`],
          ['kein Signal', `–SJ${g} ist gedrückt und gibt Luft weiter.`],
        ]),
        wahl('Damit –QM1 umschaltet, muss', p.o2, `Signal ${p.dauer} zuerst weg sein`, [
          [`Signal ${neu} zuerst weg sein`, `Signal ${neu} soll das Ventil ja umschalten. Es stört nicht, es fehlt nur die Wirkung.`],
          [`Signal ${neu} länger anstehen`, `Solange auch ${p.dauer} ansteht, drückt auf beiden Seiten gleich viel Luft. Warten ändert daran nichts.`],
          [`Signal ${p.dauer} länger anstehen`, `Signal ${p.dauer} hält das Ventil fest. Es steht schon dauernd an.`],
        ]),
        schaltplan({ ...spanner(p.dauer), k: 'Plan richtig verbinden' }),
      ];
    },
    tipps: () => ['Schau beide Tasterventile in Ruhe an. Sind sie wirklich gleich?', 'Durchfluss-Ruhestellung: In Ruhe ist 1 mit 2 verbunden, das Ventil gibt ohne Drücken Luft.', 'Ein Impulsventil hat keine Feder. Von beiden Seiten drückt gleich viel Luft.'],
    loesung: (p) => {
      const n = p.dauer === 12 ? 2 : 1;
      return [`–SJ${n} hat eine Durchfluss-Ruhestellung. An ${p.dauer} steht darum dauernd Luft an.`, `Kommt das Signal ${p.dauer === 12 ? 14 : 12} dazu, drückt auf beiden Seiten gleich viel Luft. Das Impulsventil bleibt, wo es ist.`, 'Das heisst Signalüberschneidung. Ein Impulsventil schaltet nur um, wenn das Gegensignal weg ist.', `Für –SJ${n} ein Ventil mit Sperr-Ruhestellung nehmen. Dann ist der Impuls nach dem Loslassen vorbei.`];
    },
    loesungsbild: (p) => zustandsbild(spanner(p.dauer), [{ druecke: ['–SJ1'] }], { titel: 'Repariert, –SJ1 gedrückt: orange = unter Druck' }),
  }),
];
