// Karte «Signale verknüpfen», pb10–pb16. Anleitung: docs/SCHALTPLAN.md.
// Referenz: RB S. 108–109 (UND, ODER pneumatisch), RB S. 113 Bild 3 und Nr. 4, FK S. 556–558, FK S. 565 Bild 5, FK S. 566 Bild 3. Eigene Situationen.
import { task, type ChoiceAsk, type NumAsk, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { belegungen, E, gleichung, NICHT, ODER, schreibe, UND, wert, type Ausdruck, type Belegung, type Schreib } from '../logik/logik';
import type { Antrieb } from '../pneumatik/symbole';
import { planBild, schaltplan, zustandsbild, type PlanDef, type PlatzDef } from '../schaltung/plan';
import type { Fall } from '../schaltung/sim';
import { zweiStellen } from './einstieg';

const FK = (s: string) => `nach Fachkunde Metall S. ${s}`;
const RB = (s: string) => `nach Rechenbuch Metall S. ${s}`;
const html = (a: ChoiceAsk): ChoiceAsk => ({ ...a, html: true });
const schrift = (x: Ausdruck) => schreibe(x, 'rb');
/** Schreibweise der Gleichung: Tabellenbuch (*, +) oder Rechenbuch (∧, ∨). Beide kommen dran. */
const buch = (): Schreib => pick(['tb', 'rb'] as const);
const zeichen = (s: Schreib) => (s === 'tb' ? '* = UND, + = ODER' : '∧ = UND, ∨ = ODER') + ', Überstrich = NICHT';
const ZEICHEN = 'UND: ∧ (Rechenbuch) oder * (Tabellenbuch). ODER: ∨ oder +. Überstrich = NICHT.';

const AN: [string, string][] = [
  ['–QM1.4 > –MM1.A', 'Mit Signal 14 ist 1 mit 4 verbunden. Der Zylinder fährt aus: 4 auf die Kolbenseite.'],
  ['–QM1.2 > –MM1.B', 'Ohne Signal ist 1 mit 2 verbunden. Der Zylinder bleibt eingefahren: 2 auf die Stangenseite.'],
];
/** Alle Kombinationen der Signale durchspielen, jede ab der Grundstellung. */
function alleFaelle(x: Ausdruck, namen: string[]): Fall[] {
  return belegungen(namen).map((b) => {
    const an = namen.filter((n) => b[n]);
    return { schritte: [an.length ? { druecke: an, dann: { '–MM1': wert(x, b) } } : { dann: { '–MM1': wert(x, b) } }] };
  });
}
const khPlatz = (teil: string, und: boolean, warum: string, was: string): PlatzDef => ({
  teil, name: `Bauteil am Platz ${teil}`,
  optionen: [
    { id: 'oder', label: 'Wechselventil', aendert: { art: 'oder' }, msg: `Das Wechselventil lässt schon ein einziges Signal durch. ${was}` },
    { id: 'und', label: 'Zweidruckventil', aendert: { art: 'und' }, msg: `Das Zweidruckventil sperrt, solange nur ein Signal da ist. ${was}` },
  ],
  richtig: und ? 'und' : 'oder', warum,
});

/** pb10: UND mit zwei 3/2-Wegeventilen in Reihe. */
const reihe: PlanDef = {
  k: 'a) Leitungen verbinden', hoehe: 590,
  teile: [
    { t: 'zyl', n: '–MM1', x: 250, y: 40 },
    { t: 'ventil', n: '–QM1', x: 250, y: 180, art: '5/2', links: 'pneu', rechts: 'feder' },
    { t: 'ventil', n: '–BG1', x: 80, y: 300, art: '3/2', links: 'rolle', rechts: 'feder' },
    { t: 'ventil', n: '–SJ1', x: 80, y: 430, art: '3/2', links: 'pedal', rechts: 'feder' },
    { t: 'quelle', x: 40, x2: 460, y: 540 },
  ],
  fest: ['P > –QM1.1'],
  soll: [
    ['P > –SJ1.1', 'Das erste Ventil in der Reihe bekommt Druckluft.'],
    ['–SJ1.2 > –BG1.1', 'Das zweite Ventil bekommt seine Luft nur über das erste. So müssen beide offen sein.'],
    ['–BG1.2 > –QM1.L', 'Erst nach dem zweiten Ventil geht das Signal an 14.'],
    ...AN,
  ],
  faelle: alleFaelle(UND(E('–SJ1'), E('–BG1')), ['–SJ1', '–BG1']).concat([{ schritte: [{ druecke: ['–SJ1', '–BG1'], dann: { '–MM1': 1 } }, { los: ['–BG1'], dann: { '–MM1': 0 } }] }, { schritte: [{ druecke: ['–SJ1', '–BG1'], dann: { '–MM1': 1 } }, { los: ['–SJ1'], dann: { '–MM1': 0 } }] }]),
};

/** pb11: falscher Plan, zwei Signalventile ohne Wechselventil zusammengeschlossen. */
const ohneKh: PlanDef = {
  hoehe: 480,
  teile: [
    { t: 'zyl', n: '–MM1', x: 270, y: 40 },
    { t: 'ventil', n: '–QM1', x: 270, y: 180, art: '5/2', links: 'pneu', rechts: 'feder' },
    { t: 'ventil', n: '–SJ1', x: 60, y: 320, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'ventil', n: '–SJ2', x: 280, y: 320, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'quelle', x: 20, x2: 500, y: 430 },
  ],
  soll: ['P > –SJ1.1', 'P > –SJ2.1', 'P > –QM1.1', '–SJ1.2 > –QM1.L', '–SJ2.2 > –QM1.L', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'],
  faelle: [],
};

type Art3 = '3/2' | '3/2o';
interface Sig { n: string; bet: Antrieb; art?: Art3 }
/** Drei Signale, zwei Verknüpfungen: (s1 ∘ s2) • s3 → 14. */
const dreiSignale = (s: [Sig, Sig, Sig], u1: boolean, u2: boolean): PlanDef => ({
  hoehe: 560,
  teile: [
    { t: 'zyl', n: '–MM1', x: 335.8, y: 40, b: 130 },
    { t: 'ventil', n: '–QM1', x: 350, y: 160, art: '5/2', links: 'pneu', rechts: 'feder' },
    { t: 'kh', n: '–KH2', x: 291, y: 270, art: u2 ? 'und' : 'oder' },
    { t: 'kh', n: '–KH1', x: 216, y: 350, art: u1 ? 'und' : 'oder' },
    ...s.map((q, i) => ({ t: 'ventil' as const, n: q.n, x: [64, 238, 412][i], y: 430, art: q.art ?? ('3/2' as const), links: q.bet, rechts: 'feder' as const })),
    { t: 'quelle', x: 30, x2: 570, y: 530 },
  ],
  fest: [...s.map((q) => `P > ${q.n}.1`), 'P > –QM1.1', ...AN.map((x) => x[0])],
  soll: [
    [`${s[0].n}.2 > –KH1.l`, `–KH1 verknüpft zuerst ${s[0].n} und ${s[1].n}.`],
    [`${s[1].n}.2 > –KH1.r`, `–KH1 verknüpft zuerst ${s[0].n} und ${s[1].n}.`],
    ['–KH1.a > –KH2.l', 'Das Zwischenresultat aus der Klammer geht auf –KH2.'],
    [`${s[2].n}.2 > –KH2.r`, `Als letztes kommt ${s[2].n} dazu.`],
    ['–KH2.a > –QM1.L', 'Das Resultat ist das Signal 14.'],
  ],
  faelle: [],
});

/** pb12: Gleichung gegeben, Plan gesucht. */
interface Gl { s: [Sig, Sig, Sig]; u1: boolean; u2: boolean; sit: string }
const GL: Gl[] = [
  { s: [{ n: '–SJ1', bet: 'druckknopf' }, { n: '–SJ2', bet: 'druckknopf' }, { n: '–SJ3', bet: 'druckknopf' }], u1: false, u2: false, sit: 'Ein Zylinder stoppt ein langes Förderband. An drei Stellen hängt ein Stopptaster.' },
  { s: [{ n: '–BG1', bet: 'rolle' }, { n: '–BG2', bet: 'rolle' }, { n: '–SJ1', bet: 'pedal' }], u1: true, u2: true, sit: 'Eine Nietpresse. –BG1 meldet: Werkstück liegt richtig. –BG2 meldet: Gitter ist zu. –SJ1 ist das Startpedal.' },
  { s: [{ n: '–BG1', bet: 'rolle' }, { n: '–BG2', bet: 'rolle' }, { n: '–SJ1', bet: 'druckknopf' }], u1: true, u2: false, sit: 'Eine Sortierweiche für Profile. Nur ein langes Profil drückt die Rollen –BG1 und –BG2 gleichzeitig. Mit –SJ1 kann man die Weiche auch von Hand stellen.' },
];
const glAusdruck = (g: Gl): Ausdruck => {
  const e = g.s.map((q) => (q.art === '3/2o' ? NICHT(E(q.n)) : E(q.n))), k = g.u1 ? UND(e[0], e[1]) : ODER(e[0], e[1]);
  return g.u2 ? UND(k, e[2]) : ODER(k, e[2]);
};
const glPlan = (g: Gl): PlanDef => {
  const d = dreiSignale(g.s, g.u1, g.u2), [a, b, c] = g.s.map((q) => q.n);
  return {
    ...d,
    plaetze: [
      khPlatz('–KH1', g.u1, `In der Klammer steht ${g.u1 ? 'UND: Zweidruckventil' : 'ODER: Wechselventil'}.`, `Schau das Zeichen zwischen ${a} und ${b} an.`),
      khPlatz('–KH2', g.u2, `Vor ${c} steht ${g.u2 ? 'UND: Zweidruckventil' : 'ODER: Wechselventil'}.`, `Schau das Zeichen vor ${c} an.`),
    ],
    faelle: alleFaelle(glAusdruck(g), g.s.map((q) => q.n)),
  };
};
/** Gleichung mit Klammer um den ersten Teil, auch wenn beide Zeichen gleich sind. */
const glText = (g: Gl, s: Schreib) => {
  const e = g.s.map((q) => schrift(q.art === '3/2o' ? NICHT(E(q.n)) : E(q.n)));
  const z = (u: boolean) => (s === 'tb' ? (u ? ' * ' : ' + ') : u ? ' ∧ ' : ' ∨ '), x = `(${e[0]}${z(g.u1)}${e[1]})${z(g.u2)}${e[2]}`;
  return s === 'tb' ? `A = ${x}` : `${x} = A`;
};

/** pb13: zwei Startstellen und ein Schutzgitter. */
const presseX = UND(ODER(E('–SJ1'), E('–SJ2')), E('–BG1'));
const presse: PlanDef = {
  k: 'a) Bauteile wählen und verbinden', hoehe: 560,
  teile: [
    { t: 'zyl', n: '–MM1', x: 335.8, y: 40, b: 130 },
    { t: 'ventil', n: '–QM1', x: 350, y: 160, art: '5/2', links: 'pneu', rechts: 'feder' },
    { t: 'kh', n: '–KH2', x: 240, y: 270, art: 'und' },
    { t: 'kh', n: '–KH1', x: 370, y: 350, art: 'oder' },
    { t: 'ventil', n: '–BG1', x: 64, y: 430, art: '3/2', links: 'rolle', rechts: 'feder' },
    { t: 'ventil', n: '–SJ1', x: 238, y: 430, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'ventil', n: '–SJ2', x: 412, y: 430, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'quelle', x: 30, x2: 570, y: 530 },
  ],
  fest: ['P > –BG1.1', 'P > –SJ1.1', 'P > –SJ2.1', 'P > –QM1.1', ...AN.map((x) => x[0])],
  plaetze: [
    khPlatz('–KH1', false, 'Ein Startsignal genügt: ODER = Wechselventil.', 'Es muss ein Startplatz allein genügen.'),
    khPlatz('–KH2', true, 'Start UND Gitter zu: Zweidruckventil.', 'Das Gitter muss immer zu sein.'),
  ],
  soll: [
    ['–SJ1.2 > –KH1.l', '–KH1 fasst die zwei Startstellen zusammen.'],
    ['–SJ2.2 > –KH1.r', '–KH1 fasst die zwei Startstellen zusammen.'],
    ['–KH1.a > –KH2.r', 'Das Startsignal geht auf das Zweidruckventil.'],
    ['–BG1.2 > –KH2.l', 'Das Schutzgitter gibt das zweite Signal.'],
    ['–KH2.a > –QM1.L', 'Erst mit beiden Signalen gibt es Luft an 14.'],
  ],
  faelle: [
    ...alleFaelle(presseX, ['–SJ1', '–SJ2', '–BG1']),
    { schritte: [{ druecke: ['–BG1', '–SJ1'], dann: { '–MM1': 1 } }, { los: ['–BG1'], dann: { '–MM1': 0 } }] },
    { schritte: [{ druecke: ['–BG1', '–SJ2'], dann: { '–MM1': 1 } }, { los: ['–SJ2'], dann: { '–MM1': 0 } }] },
  ],
};

/** pb14: NICHT mit einem 3/2-Wegeventil in Durchfluss-Ruhestellung. */
const nichtX = UND(E('–SJ1'), NICHT(E('–BG1')));
const nicht: PlanDef = {
  k: 'a) Bauteil wählen und verbinden', hoehe: 540,
  teile: [
    { t: 'zyl', n: '–MM1', x: 270, y: 40 },
    { t: 'ventil', n: '–QM1', x: 270, y: 180, art: '5/2', links: 'pneu', rechts: 'feder' },
    { t: 'kh', n: '–KH1', x: 190, y: 300, art: 'und' },
    { t: 'ventil', n: '–SJ1', x: 60, y: 380, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'ventil', n: '–BG1', x: 280, y: 380, art: '3/2o', links: 'rolle', rechts: 'feder' },
    { t: 'quelle', x: 20, x2: 500, y: 490 },
  ],
  fest: ['P > –SJ1.1', 'P > –BG1.1', 'P > –QM1.1'],
  plaetze: [{
    teil: '–BG1', name: 'Rollenventil am Platz –BG1',
    optionen: [
      { id: 'zu', label: 'Sperr-Ruhestellung', aendert: { art: '3/2' }, msg: 'Dieses Ventil gibt erst Luft, wenn die Rolle gedrückt ist. Dann würde der Zylinder nur bei voller Kiste ausfahren.' },
      { id: 'offen', label: 'Durchfluss-Ruhestellung', aendert: { art: '3/2o' }, msg: 'Dieses Ventil gibt Luft, solange die Rolle frei ist.' },
    ],
    richtig: 'offen', warum: 'Durchfluss-Ruhestellung = NICHT: Rolle frei → Luft, Rolle gedrückt → keine Luft.',
  }],
  soll: [
    ['–SJ1.2 > –KH1.l', 'Das Startsignal geht auf einen Eingang.'],
    ['–BG1.2 > –KH1.r', 'Das Signal «Kiste nicht voll» geht auf den anderen Eingang.'],
    ['–KH1.a > –QM1.L', 'Nur wenn beide Signale da sind, gibt es Luft an 14.'],
    ...AN,
  ],
  faelle: alleFaelle(nichtX, ['–SJ1', '–BG1']).concat([{ schritte: [{ druecke: ['–SJ1'], dann: { '–MM1': 1 } }, { los: ['–SJ1'], dann: { '–MM1': 0 } }] }]),
};

/** pb15: zufälliger Plan aus drei Signalen, höchstens ein Ventil in Durchfluss-Ruhestellung. */
interface P15 { u1: boolean; u2: boolean; nein: number; s: Schreib; o: number[] }
const lese = (p: P15): Gl => ({
  s: [1, 2, 3].map((i) => ({ n: `–SJ${i}`, bet: 'druckknopf' as Antrieb, art: p.nein === i ? ('3/2o' as const) : ('3/2' as const) })) as [Sig, Sig, Sig],
  u1: p.u1, u2: p.u2, sit: '',
});
const NAMEN3 = ['–SJ1', '–SJ2', '–SJ3'];
const erste = (p: P15): Belegung => belegungen(NAMEN3).find((b) => wert(glAusdruck(lese(p)), b))!;

/** pb16: Gitterabsperrung. Zwei Stellen senken, zwei Stellen heben, Selbsthaltung über die Kolbenseite. */
const gitter: PlanDef = {
  k: 'b) Bauteile wählen und verbinden', hoehe: 850,
  teile: [
    // Nur die Endlage «oben» wird abgefragt, darum hat der Zylinder hier nur einen Namen in der Liste
    { t: 'zyl', n: '–MM1', x: 386.8, y: 50, b: 130, bg: ['–BG1'] },
    { t: 'ventil', n: '–QM1', x: 401, y: 160, art: '5/2', links: 'pneu', rechts: 'feder' },
    { t: 'ventil', n: '–SJ4', x: 196, y: 250, art: '3/2o', links: 'druckknopf', rechts: 'feder' },
    { t: 'ventil', n: '–SJ3', x: 196, y: 360, art: '3/2o', links: 'druckknopf', rechts: 'feder' },
    { t: 'kh', n: '–KH2', x: 261, y: 480, art: 'oder' },
    // Grundstellung = Gitter oben: –BG1 ist schon betätigt (FK S. 574)
    { t: 'ventil', n: '–BG1', id: 'BG1v', x: 176, y: 540, art: '3/2', links: 'rolle', rechts: 'feder', betaetigt: true },
    { t: 'kh', n: '–KH1', x: 191, y: 660, art: 'oder' },
    { t: 'ventil', n: '–SJ1', x: 60, y: 720, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'ventil', n: '–SJ2', x: 260, y: 720, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'quelle', x: 20, x2: 540, y: 815 },
  ],
  fest: ['P > –SJ1.1', 'P > –SJ2.1', 'P > –QM1.1', '–SJ1.2 > –KH1.l', '–SJ2.2 > –KH1.r', ...AN.map((x) => x[0])],
  plaetze: [
    khPlatz('–KH1', false, 'Eine Startstelle genügt: ODER = Wechselventil.', 'Jede Startstelle muss allein genügen.'),
    khPlatz('–KH2', false, 'Startsignal ODER eigene Haltung: Wechselventil.', 'Beim Start ist die Haltung noch nicht da. Nach dem Loslassen ist das Startsignal weg.'),
  ],
  soll: [
    ['–KH1.a > BG1v.1', '–BG1 liegt in Reihe zum Startsignal: Start nur, wenn das Gitter oben ist.'],
    ['BG1v.2 > –KH2.l', 'Das geprüfte Startsignal geht auf –KH2.'],
    ['–QM1.4 > –KH2.r', 'Selbsthaltung: Die Luft auf der Kolbenseite hält das Signal, wenn du loslässt.'],
    ['–KH2.a > –SJ3.1', 'Das Haltesignal läuft durch die zwei Heben-Ventile.'],
    ['–SJ3.2 > –SJ4.1', 'Beide Heben-Ventile liegen in Reihe. Jedes allein kann das Signal unterbrechen.'],
    ['–SJ4.2 > –QM1.L', 'Nach beiden Ventilen kommt das Signal an 14.'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SJ1'], weg: { '–MM1': [0, 1] } }, { tippe: ['–SJ3'], weg: { '–MM1': [1, 0] } }] },
    { schritte: [{ tippe: ['–SJ2'], weg: { '–MM1': [0, 1] } }, { tippe: ['–SJ4'], weg: { '–MM1': [1, 0] } }] },
    { name: 'Heben hat Vorrang', schritte: [{ druecke: ['–SJ1', '–SJ3'], dann: { '–MM1': 0 } }] },
    // Ohne –BG1 würde das Gitter unterwegs umkehren
    { name: 'Start erst wieder ganz oben', schritte: [{ druecke: ['–SJ1'], dann: { '–MM1': 1 } }, { tippe: ['–SJ3'], weg: { '–MM1': [1, 0, 1] } }] },
  ],
};

export const AUFGABEN: Task[] = [
  task({
    id: 'pb10', karte: 'verknuepfung', stufe: 1, familie: 'bild', src: RB('108'),
    title: 'UND ohne Zweidruckventil',
    gen: () => ({ pedal: Math.random() < 0.5, o: mische(4) }),
    text: (p) => `Eine Schweissvorrichtung für Folien schliesst nur, wenn du das Pedal –SJ1 drückst <b>und</b> die Schutzhaube zu ist. Die geschlossene Haube drückt auf die Rolle von –BG1. Lässt du das Pedal los oder öffnest du die Haube, fährt der Zylinder ein. Im Lager gibt es kein Zweidruckventil. Baue die UND-Verknüpfung nur mit den zwei 3/2-Wegeventilen.<br>a) <b>Verbinde den Plan.</b><br>b) ${p.pedal ? 'Du drückst nur das Pedal –SJ1, die Haube ist offen' : 'Die Haube ist zu, aber niemand drückt das Pedal –SJ1'}. Bis wohin kommt die Druckluft auf dem Signalweg?`,
    asks: (p) => {
      const A = 'bis Anschluss 1 von –BG1', B = 'bis Anschluss 1 von –SJ1';
      return [
        schaltplan(reihe),
        wahl('b) Druckluft', p.o, p.pedal ? A : B, [
          [p.pedal ? B : A, p.pedal ? '–SJ1 ist gedrückt, also offen. Die Luft kommt weiter.' : '–SJ1 ist nicht gedrückt. Anschluss 1 ist dort gesperrt.'],
          ['bis Anschluss 2 von –BG1', 'Dafür müssten beide Ventile betätigt sein.'],
          ['bis Anschluss 14 von –QM1', 'Dann würde der Zylinder ausfahren. Es ist aber nur eine Bedingung erfüllt.'],
        ]),
      ];
    },
    tipps: () => ['Denke an zwei Türen hintereinander in einem Gang. Wann kommst du durch?', 'Nur –SJ1 bekommt Luft von der Druckluft-Leitung. –BG1 bekommt seine Luft von –SJ1.', 'Weg des Signals: Druckluft → 1 und 2 von –SJ1 → 1 und 2 von –BG1 → 14.'],
    loesung: (p) => ['Reihe: Anschluss 2 von –SJ1 geht an Anschluss 1 von –BG1. Die Reihenfolge der zwei Ventile ist egal.', 'Anschluss 2 von –BG1 geht an 14 von –QM1.', '4 an die Kolbenseite, 2 an die Stangenseite.', p.pedal ? 'b) –SJ1 ist offen, –BG1 ist gesperrt. Die Luft steht an Anschluss 1 von –BG1 an.' : 'b) –SJ1 ist gesperrt. Die Luft steht an Anschluss 1 von –SJ1 an.', 'UND geht also auf zwei Arten: mit einem Zweidruckventil oder mit zwei Ventilen in Reihe.'],
    loesungsbild: () => zustandsbild(reihe, [{ druecke: ['–SJ1', '–BG1'] }], { titel: 'Pedal gedrückt und Haube zu: orange = unter Druck' }),
  }),
  task({
    id: 'pb11', karte: 'verknuepfung', stufe: 2, familie: 'fehler', src: `${RB('109')}, ${FK('565')}`,
    title: 'ODER ohne Wechselventil?',
    gen: () => ({ i: pick([1, 2]), o: mische(4), q: mische(4) }),
    draw: () => planBild(ohneKh),
    text: (p) => `Ein Rolltor soll sich von innen (–SJ1) <b>oder</b> von aussen (–SJ2) öffnen lassen. Ein Kollege hat die Anschlüsse 2 von –SJ1 und –SJ2 einfach zusammengeschlossen. Jetzt drückt jemand nur <b>–SJ${p.i}</b>. Es zischt, und das Tor öffnet nicht richtig.<br>a) Wo geht die Druckluft verloren?<br>b) Welches Bauteil löst das Problem?`,
    asks: (p) => {
      const a = 3 - p.i;
      return [
        wahl('a) Luft entweicht', p.o, `an der Entlüftung von –SJ${a}`, [
          [`an der Entlüftung von –SJ${p.i}`, `–SJ${p.i} ist gedrückt. Dann ist 1 mit 2 verbunden und die Entlüftung gesperrt.`],
          ['an der Entlüftung von –QM1', 'Dort entweicht nur kurz die Luft aus dem Zylinder. Das ist richtig so.'],
          ['am Steueranschluss 14', '14 hat keine Öffnung ins Freie.'],
        ]),
        wahl('b) Bauteil', p.q, 'Wechselventil: sperrt den Eingang ohne Druck', [
          ['Zweidruckventil: sperrt, bis beide Drücke da sind', 'Das ist UND. Dann müssten beide Taster gedrückt sein.'],
          ['Drosselventil: lässt die Luft langsamer entweichen', 'Es würde weiter Luft verloren gehen, nur langsamer.'],
          ['Druckregelventil: gleicht den Verlust wieder aus', 'Es hält den Druck konstant. Das Loch bleibt aber offen.'],
        ]),
      ];
    },
    tipps: (p) => ['Verfolge die Luft mit dem Finger, ab dem gedrückten Taster. Wohin kann sie überall strömen?', `Niemand drückt –SJ${3 - p.i}. Womit ist dort der Anschluss 2 verbunden?`, 'Gesucht ist ein Bauteil mit zwei Eingängen. Es muss den Eingang ohne Druck zumachen.'],
    loesung: (p) => [`–SJ${p.i} gedrückt: Luft strömt von 1 nach 2.`, `–SJ${3 - p.i} ist in Ruhe: Dort ist 2 mit 3 verbunden. Die Luft strömt rückwärts durch –SJ${3 - p.i} ins Freie.`, 'Das Wechselventil hat eine Kugel. Der Druck schiebt sie vor den Eingang ohne Druck. So entweicht keine Luft.', 'Es gibt noch einen Weg mit zwei Wegeventilen: Anschluss 2 des einen Ventils kommt an Anschluss 3 des anderen. Einfach zusammenschliessen geht nie.'],
    loesungsbild: (p) => zustandsbild(zweiStellen(false), [{ druecke: [`–SJ${p.i}`] }], { titel: `Mit Wechselventil –KH1, –SJ${p.i} gedrückt` }),
  }),
  task({
    id: 'pb12', karte: 'verknuepfung', stufe: 2, familie: 'umgekehrt', src: RB('108–109'),
    title: 'Von der Gleichung zum Plan',
    gen: () => ({ i: rng(0, 2, 1), s: buch() }),
    text: (p) => `${GL[p.i].sit} Die Funktionsgleichung ist schon fertig (betätigt = 1, ausfahren = 1):<br>${eq(glText(GL[p.i], p.s))}<br>–KH1 verknüpft den Teil in der Klammer, –KH2 kommt danach. <b>Wähle beide Bauteile und verbinde den Plan.</b>`,
    asks: (p) => [schaltplan(glPlan(GL[p.i]))],
    tipps: (p) => ['Rechne wie in der Mathematik: zuerst die Klammer.', ZEICHEN, 'UND = Zweidruckventil, ODER = Wechselventil.', `${GL[p.i].s[2].n} steht nicht in der Klammer. Es geht direkt auf –KH2.`],
    loesung: (p) => {
      const g = GL[p.i], [a, b, c] = g.s.map((q) => q.n), t = (u: boolean) => (u ? 'UND = Zweidruckventil' : 'ODER = Wechselventil'), z = (u: boolean) => (p.s === 'tb' ? (u ? '*' : '+') : u ? '∧' : '∨');
      return [`Klammer: ${a} ${z(g.u1)} ${b} → ${t(g.u1)} am Platz –KH1.`, `Danach ${z(g.u2)} ${c} → ${t(g.u2)} am Platz –KH2.`, 'Der Ausgang von –KH1 ist ein Zwischenresultat. Er geht auf einen Eingang von –KH2.', 'Der Ausgang von –KH2 ist das Signal 14. Bei 1 fährt der Zylinder aus.', ZEICHEN];
    },
    loesungsbild: (p) => zustandsbild(glPlan(GL[p.i]), [{ druecke: GL[p.i].u2 ? GL[p.i].s.map((q) => q.n) : GL[p.i].u1 ? ['–BG1', '–BG2'] : ['–SJ1'] }], { titel: 'Ein Fall mit A = 1: orange = unter Druck' }),
  }),
  task({
    id: 'pb13', karte: 'verknuepfung', stufe: 3, familie: 'kette', src: `${RB('109')}, ${FK('566')}`,
    title: 'Zwei Startstellen, ein Schutzgitter',
    gen: () => ({ o: mische(4) }),
    text: () => 'Eine Einpressvorrichtung kann man von links (–SJ1) <b>oder</b> von rechts (–SJ2) starten. Der Zylinder darf aber nur ausfahren, <b>wenn das Schutzgitter zu ist</b>. Das geschlossene Gitter drückt auf die Rolle von –BG1. Lässt du den Taster los, fährt der Zylinder ein.<br>a) <b>Wähle beide Bauteile und verbinde den Plan.</b><br>b) Der Zylinder fährt aus. Da öffnet jemand das Gitter. Was passiert?',
    asks: (p) => [
      schaltplan(presse),
      wahl('b) Gitter wird geöffnet', p.o, 'Signal 14 fällt weg, der Zylinder fährt ein.', [
        ['Signal 14 bleibt, der Zylinder fährt weiter.', '–KH2 braucht beide Signale die ganze Zeit. –BG1 gibt keine Luft mehr.'],
        ['Signal 14 fällt weg, der Zylinder bleibt stehen.', '–QM1 geht mit der Feder in Ruhe. Dann bekommt die Stangenseite Luft.'],
        ['Signal 14 bleibt, der Zylinder wird langsamer.', '–KH2 drosselt nicht. Es lässt durch oder sperrt.'],
      ]),
    ],
    tipps: () => ['Schreibe den Auftrag als Satz mit UND und ODER. Was gehört in eine Klammer?', '(–SJ1 ODER –SJ2) UND –BG1. Die Klammer kommt zuerst.', '–KH1 = Wechselventil für die zwei Taster. –KH2 = Zweidruckventil für Start und Gitter.'],
    loesung: () => [`Gleichung: ${eq(gleichung(presseX, 'rb'))}<br>${ZEICHEN}`, '–KH1 fasst die zwei Startstellen zusammen: ODER = Wechselventil.', '–KH2 verknüpft Start und Gitter: UND = Zweidruckventil. Der Ausgang geht an 14.', 'b) Ist das Gitter offen, gibt –BG1 keine Luft mehr. –KH2 sperrt, die Feder schaltet –QM1 zurück, der Zylinder fährt ein.', 'Warnung: Ein Schutzgitter an einer echten Presse braucht geprüfte Sicherheitsbauteile. Dieser Plan zeigt nur die Logik.'],
    loesungsbild: () => zustandsbild(presse, [{ druecke: ['–SJ2', '–BG1'] }], { titel: '–SJ2 gedrückt und Gitter zu: orange = unter Druck' }),
  }),
  task({
    id: 'pb14', karte: 'verknuepfung', stufe: 2, familie: 'bild', src: `${FK('558')}, ${RB('107')}`,
    title: 'Nur wenn die Kiste nicht voll ist',
    gen: () => ({ s: buch(), o: mische(4) }),
    text: (p) => `Ein Zylinder schiebt Drehteile in eine Kiste, solange du –SJ1 drückst. Ist die Kiste voll, drücken die Teile auf die Rolle von –BG1. Dann darf der Zylinder <b>nicht mehr ausfahren</b>, auch wenn du –SJ1 drückst. Lässt du –SJ1 los, fährt er ein.<br>a) <b>Wähle das Rollenventil –BG1 und verbinde den Plan.</b><br>b) Welche Gleichung gehört zu diesem Plan? (betätigt = 1, A = 1: ausfahren; ${zeichen(p.s)})`,
    asks: (p) => {
      const S = E('–SJ1'), G = E('–BG1'), t = (x: Ausdruck) => gleichung(x, p.s).replace('*', ' * ');
      return [
        schaltplan(nicht),
        html(wahl('b) Gleichung', p.o, t(UND(S, NICHT(G))), [
          [t(UND(NICHT(S), G)), 'Hier steht der Strich über –SJ1. Dann würde der Zylinder ohne Druck auf den Taster ausfahren.'],
          [t(ODER(S, NICHT(G))), 'ODER: Dann würde der Zylinder schon ausfahren, wenn nur die Kiste nicht voll ist.'],
          [t(UND(S, G)), 'Ohne Strich müsste die Kiste voll sein, damit der Zylinder ausfährt.'],
        ])),
      ];
    },
    tipps: () => ['Wann soll –BG1 Luft geben: bei freier oder bei gedrückter Rolle?', 'Das Signal muss umgekehrt sein: NICHT voll = Luft. Das macht ein Ventil mit Durchfluss-Ruhestellung.', 'Auf –KH1 (Zweidruckventil) kommen «Start» und «nicht voll». Ein Strich über dem Namen heisst NICHT.'],
    loesung: (p) => ['–BG1 ist in Ruhe offen (Durchfluss-Ruhestellung). Rolle frei = Luft, Rolle gedrückt = keine Luft. Das ist NICHT.', '–KH1 verknüpft –SJ1 und das umgekehrte Signal von –BG1 mit UND.', 'Der Ausgang geht an 14. 4 an die Kolbenseite, 2 an die Stangenseite.', `b) ${eq(gleichung(nichtX, p.s).replace('*', ' * '))}<br>${ZEICHEN}`, 'Das ist auch sicher: Fällt der Schlauch bei –BG1 ab, fehlt das Signal. Der Zylinder bleibt eingefahren.'],
    loesungsbild: () => zustandsbild(nicht, [{ druecke: ['–SJ1'] }], { titel: '–SJ1 gedrückt, Kiste nicht voll: orange = unter Druck' }),
  }),
  task<P15>({
    id: 'pb15', karte: 'verknuepfung', stufe: 3, familie: 'umgekehrt', src: RB('108–109'),
    title: 'Vom Plan zur Gleichung',
    gen: () => { const u1 = Math.random() < 0.5; return { u1, u2: !u1, nein: rng(0, 3, 1), s: buch(), o: mische(4) }; },
    draw: (p) => planBild(dreiSignale(lese(p).s, p.u1, p.u2)),
    text: (p) => `Ein Zylinder verriegelt eine Drehvorrichtung. Du findest nur noch den Schaltplan (betätigt = 1, A = 1: Zylinder fährt aus).<br>a) Welche Funktionsgleichung gehört dazu? (${zeichen(p.s)})<br>b) Drei Taster ergeben 8 Kombinationen. Bei wie vielen ist der Zylinder ausgefahren?`,
    asks: (p) => {
      const g = lese(p), t = (x: Partial<P15>) => glText(lese({ ...p, ...x }), p.s);
      const anders = p.nein ? 0 : 3, n2 = p.nein ? (p.nein % 3) + 1 : 1;
      const zahl: NumAsk = { k: 'b) Anzahl', unit: '', v: belegungen(NAMEN3).filter((b) => wert(glAusdruck(g), b)).length, exakt: true, d: 0 };
      return [
        html(wahl('a) Gleichung', p.o, t({}), [
          [t({ u1: !p.u1, u2: !p.u2 }), 'UND und ODER sind vertauscht. Kugel = Wechselventil = ODER.'],
          [t({ nein: anders }), p.nein ? `–SJ${p.nein} ist in Ruhe offen. Das gibt einen Strich über dem Namen.` : 'Alle drei Ventile sind in Ruhe gesperrt. Es gibt keinen Strich.'],
          [t({ nein: n2 }), p.nein ? `Der Strich steht am falschen Ort. In Ruhe offen ist –SJ${p.nein}.` : 'Alle drei Ventile sind in Ruhe gesperrt. Es gibt keinen Strich.'],
        ])),
        zahl,
      ];
    },
    tipps: () => ['Fange unten an: Welche zwei Signale treffen sich zuerst? Das gibt die Klammer.', 'Kugel = Wechselventil = ODER. Doppelkolben = Zweidruckventil = UND.', 'Schau bei jedem Taster das rechte Rechteck an: Geht der Pfeil von 1 nach 2, ist er in Ruhe offen = NICHT.', 'Für b) schreibe alle 8 Zeilen von 000 bis 111 auf und rechne jede aus.'],
    loesung: (p) => {
      const g = lese(p), x = glAusdruck(g), an = belegungen(NAMEN3).filter((b) => wert(x, b));
      return [`–KH1 ist ein ${p.u1 ? 'Zweidruckventil (UND)' : 'Wechselventil (ODER)'}, –KH2 ein ${p.u2 ? 'Zweidruckventil (UND)' : 'Wechselventil (ODER)'}.`, p.nein ? `–SJ${p.nein} ist in Ruhe offen: NICHT, also ein Strich über dem Namen.` : 'Alle Taster sind in Ruhe gesperrt: kein NICHT.', `a) ${eq(glText(g, p.s))}<br>${ZEICHEN}`, `b) A = 1 bei –SJ1 –SJ2 –SJ3 = ${an.map((b) => NAMEN3.map((n) => b[n]).join('')).join(', ')}. Das sind ${an.length} Kombinationen.`];
    },
    loesungsbild: (p) => { const b = erste(p), an = NAMEN3.filter((n) => b[n]); return zustandsbild(dreiSignale(lese(p).s, p.u1, p.u2), an.length ? [{ druecke: an }] : [], { titel: `Ein Fall mit A = 1: ${an.length ? `${an.join(' und ')} gedrückt` : 'kein Taster gedrückt'}` }); },
  }),
  task({
    id: 'pb16', karte: 'verknuepfung', stufe: 3, familie: 'kette', knobel: true, src: RB('113, Nr. 4'),
    title: 'Gitterabsperrung von zwei Stellen',
    gen: () => ({ o: mische(4) }),
    text: () => 'Ein Zylinder senkt ein Absperrgitter: ausgefahren = Gitter unten. Du tippst <b>kurz</b> auf –SJ1 <b>oder</b> –SJ2, dann senkt sich das Gitter ganz und bleibt unten. Der Start geht nur, wenn das Gitter ganz oben ist (Rolle –BG1 gedrückt). Tippst du kurz auf –SJ3 <b>oder</b> –SJ4, geht das Gitter wieder hoch. Heben hat Vorrang. –QM1 hat eine Feder: Fällt die Steuerluft aus, geht das Gitter von selbst hoch. Der Plan zeigt die Grundstellung: Das Gitter ist oben. Darum ist –BG1 schon betätigt gezeichnet (Doppelpfeil).<br>a) –SJ3 und –SJ4 sollen beide das Signal 14 unterbrechen können. Wie baut man sie ein?<br>b) <b>Wähle die Bauteile und verbinde den Plan.</b>',
    asks: (p) => [
      wahl('a) –SJ3 und –SJ4', p.o, 'in Reihe, beide in Ruhe offen', [
        ['in Reihe, beide in Ruhe gesperrt', 'Dann käme das Signal nur durch, solange man beide drückt.'],
        ['parallel, beide in Ruhe offen', 'Drückst du nur einen, strömt die Luft durch den anderen weiter.'],
        ['parallel, beide in Ruhe gesperrt', 'Dann würde ein Druck auf –SJ3 das Signal einschalten statt unterbrechen.'],
      ]),
      schaltplan(gitter),
    ],
    tipps: () => ['Du lässt –SJ1 los. Woher kommt danach die Luft für 14? Suche eine Leitung, die Luft hat, solange das Gitter unten ist.', 'Selbsthaltung: Zweige bei Anschluss 4 von –QM1 ab und führe die Luft auf –KH2 zurück.', 'Weg des Startsignals: –KH1 → –BG1 → –KH2 → –SJ3 → –SJ4 → 14.', '–KH1: eine Startstelle genügt. –KH2: Start oder Haltung genügt.'],
    loesung: () => ['a) In Reihe und in Ruhe offen: Jeder Druck auf –SJ3 oder –SJ4 unterbricht das Signal.', '–KH1 (Wechselventil) fasst –SJ1 und –SJ2 zusammen. –BG1 liegt in Reihe dahinter: Start nur, wenn das Gitter oben ist.', '–KH2 (Wechselventil) lässt das Startsignal oder die Haltung durch. Die Haltung kommt von Anschluss 4.', 'Danach geht das Signal durch –SJ3 und –SJ4 an 14.', `Gleichung (H = Haltung von Anschluss 4):<br>${eq(`(((–SJ1 ∨ –SJ2) ∧ –BG1) ∨ H) ∧ ${schrift(NICHT(E('–SJ3')))} ∧ ${schrift(NICHT(E('–SJ4')))} = A`)}`, 'Warnung: Ein Gitter, das sich senkt, kann Personen einklemmen. In echt braucht es dazu Schutzeinrichtungen.'],
    loesungsbild: () => zustandsbild(gitter, [{ tippe: ['–SJ1'] }], { titel: 'Nach kurzem Druck auf –SJ1: Die Haltung hält das Gitter unten' }),
  }),
];
