// Karte «Stellglied und Zylinder», pb3–pb9. Anleitung: docs/SCHALTPLAN.md.
// Referenz: FK S. 565 Bild 2 und 5, FK S. 573–574, TB S. 428–433, RB S. 113 Bild 3. Eigene Situationen.
import { blatt, C } from '../../../core/draw/svg';
import { task, type Leitung, type Task } from '../../../core/types';
import { zeichneLeitungen } from '../../../core/ui/schaltplan';
import { pick } from '../../../core/zahl';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import type { Antrieb } from '../pneumatik/symbole';
import { leitung, planBild, schaltplan, zustandsbild, type PlanDef } from '../schaltung/plan';
import { Anlage, type Schritt } from '../schaltung/sim';
import { leererPlatz, zeichneTeil } from '../schaltung/teile';

const FK = (s: string) => `nach Fachkunde Metall S. ${s}`;
const alle = (d: PlanDef): Leitung[] => [...(d.fest ?? []), ...d.soll.map((x) => (typeof x === 'string' ? x : x[0]))].map(leitung);
/** Endstellung der Zylinder nach den Schritten: 1 = ausgefahren. */
function ende(d: PlanDef, schritte: Schritt[]): Map<string, number> {
  const a = new Anlage(d.teile, alle(d));
  a.laufe();
  schritte.forEach((s) => a.schritt(s));
  return a.z.zyl;
}

/** pb3: doppeltwirkender Zylinder direkt mit einem handbetätigten 5/2-Wegeventil. */
const direktDw = (bet: Antrieb): PlanDef => ({
  k: 'a) Leitungen verbinden', hoehe: 330,
  teile: [
    { t: 'zyl', n: '–MM1', x: 180, y: 40 },
    { t: 'ventil', n: '–SJ1', x: 170, y: 170, art: '5/2', links: bet, rechts: 'feder' },
    { t: 'quelle', x: 80, x2: 420, y: 290 },
  ],
  soll: [
    ['P > –SJ1.1', 'Anschluss 1 ist der Druckanschluss.'],
    ['–SJ1.4 > –MM1.A', 'Betätigt ist 1 mit 4 verbunden. Dann muss die Kolbenseite Luft bekommen.'],
    ['–SJ1.2 > –MM1.B', 'In Ruhe ist 1 mit 2 verbunden. Diese Luft hält den Zylinder eingefahren.'],
  ],
  faelle: [{ schritte: [{ dann: { '–MM1': 0 } }, { druecke: ['–SJ1'], dann: { '–MM1': 1 } }, { los: ['–SJ1'], dann: { '–MM1': 0 } }] }],
});

/** pb4: indirekte Steuerung mit federrückgestelltem Stellglied, einfach- oder doppeltwirkend. */
const indirekt = (dw: boolean): PlanDef => ({
  k: 'a) Leitungen verbinden', hoehe: 480,
  teile: [
    { t: 'zyl', n: '–MM1', x: 270, y: 40, ew: !dw },
    { t: 'ventil', n: '–QM1', x: 270, y: 180, art: dw ? '5/2' : '3/2', links: 'pneu', rechts: 'feder' },
    { t: 'ventil', n: '–SJ1', x: 100, y: 310, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'quelle', x: 60, x2: 480, y: 430 },
  ],
  soll: [
    ['P > –SJ1.1', 'Auch das Signalventil braucht Druckluft an Anschluss 1.'],
    [`–SJ1.2 > –QM1.L`, `Das Signalventil schaltet nur das Stellglied: Steuerleitung an ${dw ? 14 : 12}.`],
    ['P > –QM1.1', 'Die Luft für den Zylinder fliesst durch das Stellglied.'],
    ...(dw
      ? ([['–QM1.4 > –MM1.A', 'Mit Signal ist 1 mit 4 verbunden: Kolbenseite, der Zylinder fährt aus.'], ['–QM1.2 > –MM1.B', 'Ohne Signal ist 1 mit 2 verbunden: Stangenseite, der Zylinder fährt ein.']] as [string, string][])
      : ([['–QM1.2 > –MM1.A', 'Mit Signal ist 1 mit 2 verbunden. Der Zylinder fährt aus.']] as [string, string][])),
  ],
  faelle: [{ schritte: [{ dann: { '–MM1': 0 } }, { druecke: ['–SJ1'], dann: { '–MM1': 1 } }, { los: ['–SJ1'], dann: { '–MM1': 0 } }] }],
});

/** pb5: 5/2-Impulsventil mit zwei Tastern. */
const impuls: PlanDef = {
  k: 'a) Leitungen verbinden', hoehe: 470,
  teile: [
    { t: 'zyl', n: '–MM1', x: 200, y: 40 },
    { t: 'ventil', n: '–QM1', x: 210, y: 180, art: '5/2', links: 'pneu', rechts: 'pneu' },
    { t: 'ventil', n: '–SJ1', x: 70, y: 310, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'ventil', n: '–SJ2', x: 380, y: 310, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'quelle', x: 40, x2: 510, y: 420 },
  ],
  fest: ['P > –SJ1.1', 'P > –SJ2.1'],
  soll: [
    ['P > –QM1.1', 'Das Stellglied braucht Druckluft an Anschluss 1.'],
    ['–SJ1.2 > –QM1.L', 'Signal 14 verbindet 1 mit 4. –SJ1 soll ausfahren.'],
    ['–SJ2.2 > –QM1.R', 'Signal 12 verbindet 1 mit 2. –SJ2 soll einfahren.'],
    ['–QM1.4 > –MM1.A', '4 auf die Kolbenseite: ausfahren.'],
    ['–QM1.2 > –MM1.B', '2 auf die Stangenseite: einfahren.'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SJ1'], weg: { '–MM1': [0, 1] } }, { tippe: ['–SJ2'], weg: { '–MM1': [1, 0] } }] },
    { schritte: [{ tippe: ['–SJ2'], weg: { '–MM1': [0] } }] },
  ],
};

/** pb6: gleiche Bedienung, links Federventil, rechts Impulsventil. */
const vergleich: PlanDef = {
  hoehe: 520,
  teile: [
    { t: 'zyl', n: '–MM1', x: 100, y: 40, b: 100 },
    { t: 'zyl', n: '–MM2', x: 322, y: 40, b: 100 },
    { t: 'ventil', n: '–QM1', x: 157, y: 160, art: '5/2', links: 'pneu', rechts: 'feder' },
    // tiefer als –QM1: So läuft die Steuerleitung frei unter –QM1 durch
    { t: 'ventil', n: '–QM2', x: 308, y: 265, art: '5/2', links: 'pneu', rechts: 'pneu' },
    { t: 'ventil', n: '–SJ1', x: 50, y: 385, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'ventil', n: '–SJ2', x: 452, y: 385, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'quelle', x: 20, x2: 560, y: 485 },
  ],
  soll: ['P > –SJ1.1', 'P > –SJ2.1', 'P > –QM1.1', 'P > –QM2.1', '–QM1.2 > –MM1.B', '–QM1.4 > –MM1.A', '–QM2.4 > –MM2.A', '–QM2.2 > –MM2.B', '–SJ1.2 > –QM1.L', '–SJ1.2 > –QM2.L', '–SJ2.2 > –QM2.R'],
  faelle: [],
};
const ABLAUF: { text: string; schritte: Schritt[]; satz: string }[] = [
  { text: 'Du tippst <b>kurz auf –SJ1</b> und lässt los.', schritte: [{ tippe: ['–SJ1'] }], satz: 'Nach dem Loslassen schaltet bei –QM1 die Feder zurück. –QM2 hat keine Feder und bleibt stehen.' },
  { text: 'Du drückst <b>–SJ1 und hältst</b> den Taster gedrückt.', schritte: [{ druecke: ['–SJ1'] }], satz: 'Das Signal 14 steht bei beiden Ventilen an. Beide verbinden 1 mit 4.' },
  { text: 'Du tippst <b>kurz auf –SJ1</b>, wartest und tippst danach <b>kurz auf –SJ2</b>.', schritte: [{ tippe: ['–SJ1'] }, { tippe: ['–SJ2'] }], satz: '–QM1 ist schon beim Loslassen von –SJ1 zurückgegangen. –QM2 schaltet erst mit dem Signal 12 von –SJ2 zurück.' },
];
const stell = (a: number, b: number) => `–MM1 ${a ? 'ausgefahren' : 'eingefahren'}, –MM2 ${b ? 'ausgefahren' : 'eingefahren'}`;

/** pb7: Zylinder in Ruhe ausgefahren. */
const ruheAus: PlanDef = {
  k: 'a) Leitungen verbinden', hoehe: 480,
  teile: [
    { t: 'zyl', n: '–MM1', x: 270, y: 40 },
    { t: 'ventil', n: '–QM1', x: 270, y: 190, art: '5/2', links: 'pneu', rechts: 'feder' },
    { t: 'ventil', n: '–SJ1', x: 100, y: 320, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'quelle', x: 60, x2: 480, y: 430 },
  ],
  fest: ['P > –SJ1.1'],
  soll: [
    ['P > –QM1.1', 'Das Stellglied braucht Druckluft an Anschluss 1.'],
    ['–SJ1.2 > –QM1.L', 'Der Taster gibt das Signal 14.'],
    ['–QM1.2 > –MM1.A', 'Ohne Signal ist 1 mit 2 verbunden. Diese Luft muss den Zylinder ausgefahren halten: 2 auf die Kolbenseite.'],
    ['–QM1.4 > –MM1.B', 'Mit Signal ist 1 mit 4 verbunden. Dann soll der Zylinder einfahren: 4 auf die Stangenseite.'],
  ],
  faelle: [{ schritte: [{ dann: { '–MM1': 1 } }, { druecke: ['–SJ1'], dann: { '–MM1': 0 } }, { los: ['–SJ1'], dann: { '–MM1': 1 } }] }],
};
const RUHE = [
  { sit: 'Ein Stopper hält Kisten auf einem Förderband an. <b>In Ruhe ist der Stopper ausgefahren</b> und sperrt das Band. Solange du –SJ1 drückst, fährt er ein und lässt die Kisten durch.', gut: 'Der Stopper bleibt ausgefahren, das Band ist gesperrt.', falsch: ['Der Stopper fährt ein, das Band ist frei.', 'Der Stopper fährt dauernd aus und wieder ein.', 'Der Stopper bleibt in der Mitte des Hubs stehen.'] },
  { sit: 'Ein Schieber verschliesst einen Behälter mit Granulat. <b>In Ruhe ist der Zylinder ausgefahren</b>, der Schieber ist zu. Solange du –SJ1 drückst, fährt der Zylinder ein und Granulat fliesst heraus.', gut: 'Der Schieber bleibt zu, es fliesst kein Granulat.', falsch: ['Der Schieber geht auf, das Granulat fliesst.', 'Der Schieber geht dauernd auf und wieder zu.', 'Der Schieber bleibt halb offen stehen.'] },
];

/** pb8: Stellglied wählen. Der Plan zeigt nur Zylinder und Signalventile. */
const wahlPlan = (dw: boolean, imp: boolean): PlanDef => ({
  hoehe: 470,
  teile: [
    { t: 'zyl', n: '–MM1', x: 200, y: 40, ew: !dw },
    { t: 'ventil', n: '–QM1', x: dw ? 210 : 200, y: 180, art: dw ? '5/2' : '3/2', links: 'pneu', rechts: imp ? 'pneu' : 'feder' },
    { t: 'ventil', n: '–SJ1', x: 70, y: 310, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    ...(imp ? [{ t: 'ventil' as const, n: '–SJ2', x: 380, y: 310, art: '3/2' as const, links: 'druckknopf' as const, rechts: 'feder' as const }] : []),
    { t: 'quelle', x: 40, x2: 510, y: 420 },
  ],
  soll: ['P > –SJ1.1', ...(imp ? ['P > –SJ2.1', '–SJ2.2 > –QM1.R'] : []), 'P > –QM1.1', '–SJ1.2 > –QM1.L', ...(dw ? ['–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'] : ['–QM1.2 > –MM1.A'])],
  faelle: [],
});
/** Plan ohne Stellglied: gestrichelter Platz mit Fragezeichen. */
function ohneStellglied(d: PlanDef): SVGSVGElement {
  const s = blatt(d.hoehe, 'Schaltplan, Stellglied –QM1 fehlt');
  zeichneLeitungen(s, schaltplan(d), alle(d), 0, () => C.INK);
  d.teile.forEach((t) => (t.t === 'ventil' && t.n === '–QM1' ? leererPlatz(s, t) : zeichneTeil(s, t)));
  return s;
}
const STELL = [
  { dw: false, imp: false, sit: 'Der Zylinder wirft ein Stanzteil aus. Er ist nur ausgefahren, <b>solange</b> du –SJ1 drückst.' },
  { dw: false, imp: true, sit: 'Der Zylinder schiebt einen Sperrstift aus. Ein <b>kurzer Druck</b> auf –SJ1 genügt, der Stift bleibt draussen. Erst –SJ2 holt ihn zurück.' },
  { dw: true, imp: false, sit: 'Der Zylinder drückt eine Klebestelle zusammen. Er ist nur ausgefahren, <b>solange</b> du –SJ1 drückst.' },
  { dw: true, imp: true, sit: 'Der Zylinder hebt eine Palette an. Ein <b>kurzer Druck</b> auf –SJ1 genügt, die Palette bleibt oben. Erst –SJ2 senkt sie wieder ab.' },
];
const VENTIL = (dw: boolean, imp: boolean) => `${dw ? '5/2' : '3/2'}-Wegeventil, Rückstellung durch ${imp ? 'Signal' : 'Feder'}`;

/** pb9: ein Impulsventil bewegt zwei Zylinder, gleichlaufend oder gegenläufig. */
const zweiZyl = (gegen: boolean): PlanDef => ({
  hoehe: 500,
  teile: [
    { t: 'zyl', n: '–MM1', x: 80, y: 40, b: 110 },
    { t: 'zyl', n: '–MM2', x: 370, y: 40, b: 110 },
    { t: 'ventil', n: '–QM1', x: 210, y: 210, art: '5/2', links: 'pneu', rechts: 'pneu' },
    { t: 'ventil', n: '–SJ1', x: 70, y: 340, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'ventil', n: '–SJ2', x: 380, y: 340, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'quelle', x: 40, x2: 520, y: 450 },
  ],
  fest: ['P > –SJ1.1', 'P > –SJ2.1', 'P > –QM1.1'],
  soll: [
    ['–SJ1.2 > –QM1.L', '–SJ1 gibt das Signal 14: 1 ist mit 4 verbunden.'],
    ['–SJ2.2 > –QM1.R', '–SJ2 gibt das Signal 12: 1 ist mit 2 verbunden.'],
    ['–QM1.4 > –MM1.A', 'Signal 14 soll –MM1 ausfahren: 4 auf die Kolbenseite.'],
    ['–QM1.2 > –MM1.B', 'Signal 12 soll –MM1 einfahren: 2 auf die Stangenseite.'],
    gegen ? ['–QM1.4 > –MM2.B', '–MM2 macht das Gegenteil. Mit Signal 14 fährt er ein: 4 auch auf die Stangenseite von –MM2.'] : ['–QM1.4 > –MM2.A', '–MM2 fährt gleichzeitig aus: 4 auch auf seine Kolbenseite.'],
    gegen ? ['–QM1.2 > –MM2.A', 'In der Grundstellung ist –MM2 ausgefahren: 2 auf seine Kolbenseite.'] : ['–QM1.2 > –MM2.B', '–MM2 fährt gleichzeitig ein: 2 auch auf seine Stangenseite.'],
  ],
  faelle: [{ schritte: [
    { dann: { '–MM1': 0, '–MM2': gegen ? 1 : 0 } },
    { tippe: ['–SJ1'], dann: { '–MM1': 1, '–MM2': gegen ? 0 : 1 } },
    { tippe: ['–SJ2'], dann: { '–MM1': 0, '–MM2': gegen ? 1 : 0 } },
  ] }],
});

export const AUFGABEN: Task[] = [
  task({
    id: 'pb3', karte: 'grund', stufe: 1, familie: 'bild', src: FK('565'),
    title: 'Doppeltwirkend direkt steuern',
    gen: () => ({ bet: pick(['hebel', 'pedal'] as Antrieb[]), o: mische(4) }),
    text: (p) => `Eine Bohrvorrichtung spannt das Werkstück mit einem doppeltwirkenden Zylinder. Das 5/2-Wegeventil –SJ1 hat ${p.bet === 'hebel' ? 'einen Handhebel' : 'ein Pedal'}. Solange du ${p.bet === 'hebel' ? 'den Hebel' : 'das Pedal'} betätigst, ist der Zylinder ausgefahren und spannt. Lässt du los, fährt er ein.<br>a) <b>Verbinde den Plan.</b><br>b) Niemand betätigt –SJ1. Welche Seite des Zylinders steht unter Druck?`,
    asks: (p) => [
      schaltplan(direktDw(p.bet)),
      wahl('b) Unter Druck in Ruhe', p.o, 'die Stangenseite', [
        ['die Kolbenseite', 'Dann wäre der Zylinder in Ruhe ausgefahren.'],
        ['beide Seiten', 'Beim 5/2-Wegeventil ist immer eine Seite entlüftet.'],
        ['keine Seite', 'In Ruhe ist 1 mit 2 verbunden. Eine Seite bekommt also immer Luft.'],
      ]),
    ],
    tipps: () => ['Schau das rechte Rechteck an, das ist die Ruhestellung. Wohin geht der Pfeil von Anschluss 1?', 'In Ruhe: 1 → 2. Betätigt: 1 → 4.', 'Der Zylinder fährt aus, wenn die Kolbenseite Luft bekommt.'],
    loesung: () => ['Druckluft an Anschluss 1.', '4 an die Kolbenseite: Betätigt ist 1 mit 4 verbunden, der Zylinder fährt aus. Die Stangenseite entlüftet über 2 und 3.', '2 an die Stangenseite: In Ruhe ist 1 mit 2 verbunden, der Zylinder bleibt eingefahren.', 'b) In Ruhe steht die Stangenseite unter Druck.'],
    loesungsbild: (p) => zustandsbild(direktDw(p.bet), [{ druecke: ['–SJ1'] }], { titel: '–SJ1 betätigt: orange = unter Druck' }),
  }),
  task({
    id: 'pb4', karte: 'grund', stufe: 2, familie: 'bild', src: FK('565'),
    title: 'Taster, Stellglied, Zylinder',
    gen: () => ({ dw: Math.random() < 0.5, o: mische(4) }),
    text: (p) => `${p.dw ? 'Ein doppeltwirkender Zylinder schiebt Bretter aus einem Magazin.' : 'Ein einfachwirkender Zylinder wirft fertige Teile aus einer Form.'} Der Taster –SJ1 sitzt am Bedienpult, 6 m entfernt. Darum schaltet er nur das Stellglied –QM1. Solange du –SJ1 drückst, ist der Zylinder ausgefahren. Lässt du los, fährt er ein.<br>a) <b>Verbinde den Plan.</b><br>b) Warum steuert –SJ1 den Zylinder nicht direkt?`,
    asks: (p) => [
      schaltplan(indirekt(p.dw)),
      wahl('b) Grund', p.o, 'Zum Pult genügt eine dünne Steuerleitung.', [
        ['Am Pult braucht es so keine Druckluft.', 'Doch, –SJ1 braucht Druckluft an Anschluss 1.'],
        ['Der Zylinder bekommt so einen höheren Druck.', 'Der Druck kommt vom Netz und ist gleich hoch.'],
        ['Der Zylinder bleibt so beim Loslassen stehen.', 'Nein, –QM1 hat eine Feder. Der Zylinder fährt beim Loslassen ein.'],
      ]),
    ],
    tipps: (p) => ['Es gibt zwei Wege: einen für das Signal und einen für die Kraft. Welche Leitung gehört zu welchem Weg?', `Signalweg: Druckluft → –SJ1 → Steueranschluss ${p.dw ? 14 : 12} von –QM1.`, `Kraftweg: Druckluft → Anschluss 1 von –QM1 → ${p.dw ? '4 zur Kolbenseite, 2 zur Stangenseite' : '2 zum Zylinder'}.`],
    loesung: (p) => ['Beide Ventile bekommen Druckluft an Anschluss 1.', `Anschluss 2 von –SJ1 geht an ${p.dw ? 14 : 12} von –QM1. Das ist nur ein Signal, darum gestrichelt.`, p.dw ? '4 an die Kolbenseite, 2 an die Stangenseite.' : 'Anschluss 2 von –QM1 geht an den Zylinder. Zurück holt ihn die Feder im Zylinder.', 'b) Das heisst indirekte Steuerung: Das grosse Ventil –QM1 sitzt nahe beim Zylinder. Zum Pult führt nur eine dünne Steuerleitung.'],
    loesungsbild: (p) => zustandsbild(indirekt(p.dw), [{ druecke: ['–SJ1'] }], { titel: '–SJ1 gedrückt: orange = unter Druck' }),
  }),
  task({
    id: 'pb5', karte: 'grund', stufe: 2, familie: 'bild', src: FK('574, 576'),
    title: 'Kurz drücken genügt',
    gen: () => ({ auf: Math.random() < 0.5, o: mische(4) }),
    text: (p) => `${p.auf
      ? 'Ein Zylinder drückt eine Dachluke auf: ausgefahren = Luke offen. –SJ1 öffnet die Luke, –SJ2 schliesst sie.'
      : 'Ein Zylinder schiebt die Tür einer Fräsmaschine zu: ausgefahren = Tür geschlossen. –SJ1 schliesst die Tür, –SJ2 öffnet sie.'} Du drückst nur <b>kurz</b>. ${p.auf ? 'Die Luke' : 'Die Tür'} fährt trotzdem ganz in die Endlage und bleibt dort, bis der andere Taster gedrückt wird.<br>a) <b>Verbinde den Plan.</b><br>b) –SJ1 ist gedrückt, der Zylinder ist ausgefahren. Jetzt drückt jemand <b>zusätzlich –SJ2</b>. Was passiert?`,
    asks: (p) => [
      schaltplan(impuls),
      wahl('b) –SJ2 zusätzlich', p.o, '–QM1 bleibt, wie es ist.', [
        ['–QM1 schaltet sofort um.', 'Das Signal 14 steht noch an. Es hält dagegen.'],
        ['–QM1 geht in die Mitte.', 'Ein 5/2-Wegeventil hat nur zwei Stellungen, keine Mitte.'],
        ['–QM1 schaltet hin und her.', 'Beide Signale stehen dauernd an. Es bewegt sich nichts.'],
      ]),
    ],
    tipps: () => ['–QM1 hat keine Feder. Wer schaltet es zurück?', 'Signal 14 (links): 1 → 4. Signal 12 (rechts): 1 → 2.', '–SJ1 soll ausfahren: also auf 14. –SJ2 soll einfahren: also auf 12.'],
    loesung: () => ['–SJ1 an 14, –SJ2 an 12.', '4 an die Kolbenseite, 2 an die Stangenseite, Druckluft an 1.', '–QM1 ist ein Impulsventil (bistabil). Es bleibt in der letzten Stellung, auch ohne Signal. Darum genügt ein kurzer Druck.', 'b) Stehen 14 und 12 gleichzeitig an, bleibt die alte Stellung. Das heisst Signalüberschneidung.'],
    loesungsbild: () => zustandsbild(impuls, [{ tippe: ['–SJ1'] }], { titel: 'Nach dem Loslassen von –SJ1: Der Zylinder bleibt ausgefahren' }),
  }),
  task({
    id: 'pb6', karte: 'grund', stufe: 2, familie: 'waswaere', src: FK('565, 573–574'),
    title: 'Feder oder Impuls: der Vergleich',
    gen: () => ({ i: pick([0, 0, 1, 2]), mono: Math.random() < 0.5, o: mische(4), q: mische(4) }),
    draw: () => planBild(vergleich),
    text: (p) => `Zwei Spannstellen hängen am gleichen Taster –SJ1. Links schaltet –QM1, rechts –QM2. Am Anfang sind beide Zylinder eingefahren. ${ABLAUF[p.i].text}<br>a) Wie stehen die Zylinder am Schluss?<br>b) Welches Ventil ist <b>${p.mono ? 'monostabil' : 'bistabil'}</b>, und warum?`,
    asks: (p) => {
      const z = ende(vergleich, ABLAUF[p.i].schritte), a = z.get('–MM1')!, b = z.get('–MM2')!;
      const andere = ([[0, 0], [0, 1], [1, 0], [1, 1]] as const).filter(([x, y]) => x !== a || y !== b);
      const M = '–QM1: Nur eine Stellung bleibt ohne Signal.', B = '–QM2: Beide Stellungen bleiben ohne Signal.';
      return [
        wahl('a) Am Schluss', p.o, stell(a, b), andere.map(([x, y]) => [stell(x, y), 'Schau, wer das Ventil zurückschaltet: Bei –QM1 macht es die Feder, bei –QM2 nur das Signal 12.'])),
        wahl(`b) ${p.mono ? 'Monostabil' : 'Bistabil'}`, p.q, p.mono ? M : B, [
          [p.mono ? B : M, p.mono ? 'Das ist bistabil: zwei stabile Stellungen.' : 'Das ist monostabil: eine stabile Stellung.'],
          ['–QM1: Die Feder hält beide Stellungen fest.', 'Die Feder drückt immer in die gleiche Stellung.'],
          ['–QM2: Die Feder schaltet immer wieder zurück.', '–QM2 hat keine Feder, sondern zwei Steueranschlüsse.'],
        ]),
      ];
    },
    tipps: () => ['Was hält das Ventil fest, wenn niemand mehr drückt?', '–QM1 hat rechts eine Feder. –QM2 hat rechts den Steueranschluss 12.', 'mono = eins, bi = zwei. Gemeint sind die Stellungen, die ohne Signal bleiben.'],
    loesung: (p) => {
      const z = ende(vergleich, ABLAUF[p.i].schritte);
      return [`${ABLAUF[p.i].satz}`, `Am Schluss: ${stell(z.get('–MM1')!, z.get('–MM2')!)}.`, 'Federventil = monostabil: Ohne Signal geht es immer in die Grundstellung.', 'Impulsventil = bistabil: Es speichert die letzte Stellung.'];
    },
    loesungsbild: (p) => zustandsbild(vergleich, ABLAUF[p.i].schritte, { titel: 'Zustand am Schluss: orange = unter Druck' }),
  }),
  task({
    id: 'pb7', karte: 'grund', stufe: 2, familie: 'umgekehrt', src: FK('565'),
    title: 'In Ruhe ausgefahren',
    gen: () => ({ i: pick([0, 1]), o: mische(4) }),
    text: (p) => `${RUHE[p.i].sit} Lässt du los, fährt er wieder aus. Im Plan ist der Zylinder noch ohne Druckluft gezeichnet, darum eingefahren.<br>a) <b>Verbinde den Plan.</b><br>b) Die Steuerleitung zwischen –SJ1 und –QM1 ist abgerissen. Du drückst –SJ1. Was passiert?`,
    asks: (p) => [
      schaltplan(ruheAus),
      wahl('b) Steuerleitung ab', p.o, RUHE[p.i].gut, [
        [RUHE[p.i].falsch[0], 'Dazu müsste das Signal an 14 ankommen.'],
        [RUHE[p.i].falsch[1], 'Ohne Signal schaltet –QM1 nicht. Es bewegt sich nichts.'],
        [RUHE[p.i].falsch[2], 'Die Kolbenseite steht weiter unter Druck. Der Zylinder bleibt in der Endlage.'],
      ]),
    ],
    tipps: () => ['Welche Seite des Zylinders muss in Ruhe Luft haben?', 'In Ruhe ist bei –QM1 der Anschluss 1 mit 2 verbunden.', 'Also gehört 2 diesmal auf die Kolbenseite.'],
    loesung: () => ['In Ruhe soll der Zylinder ausgefahren sein: Die Kolbenseite braucht Luft.', 'In Ruhe ist 1 mit 2 verbunden. Darum 2 an die Kolbenseite und 4 an die Stangenseite. Das ist gerade umgekehrt wie sonst.', '–SJ1 gibt Signal 14: 1 → 4, der Zylinder fährt ein.', 'b) Ohne Signal bleibt –QM1 durch die Feder in der Grundstellung. So plant man: Fällt das Signal aus, ist die Anlage in der sicheren Stellung.'],
    loesungsbild: () => zustandsbild(ruheAus, [], { titel: 'Grundstellung: Der Zylinder ist ausgefahren' }),
  }),
  task({
    id: 'pb8', karte: 'grund', stufe: 2, familie: 'begruenden', src: `${FK('565')}, Tabellenbuch Metall S. 429`,
    title: 'Welches Stellglied fehlt?',
    gen: () => ({ i: pick([0, 1, 2, 3]), o: mische(4), q: mische(4) }),
    draw: (p) => ohneStellglied(wahlPlan(STELL[p.i].dw, STELL[p.i].imp)),
    text: (p) => `${STELL[p.i].sit} Im Plan fehlt das Stellglied –QM1.<br>a) Welches Ventil gehört an den Platz?<br>b) Woran siehst du, ob es ein 3/2- oder ein 5/2-Wegeventil sein muss?`,
    asks: (p) => {
      const { dw, imp } = STELL[p.i];
      const w1 = dw ? 'Der Zylinder hat zwei Anschlüsse. Ein 3/2-Wegeventil hat nur einen Arbeitsanschluss.' : 'Der Zylinder hat nur einen Anschluss. Ein 5/2-Wegeventil hat zwei Arbeitsanschlüsse.';
      const w2 = imp ? 'Mit der Feder geht das Ventil beim Loslassen zurück. Hier soll es stehen bleiben.' : 'Ohne Feder bleibt das Ventil nach dem Loslassen stehen. Hier soll es zurückgehen.';
      return [
        wahl('a) –QM1', p.o, VENTIL(dw, imp), [[VENTIL(!dw, imp), w1], [VENTIL(dw, !imp), w2], [VENTIL(!dw, !imp), `${w1} ${w2}`]]),
        wahl('b) Merkmal', p.q, 'Anzahl Anschlüsse am Zylinder', [
          ['Anzahl Signalventile im Plan', 'Die Signalventile zeigen, ob es eine Feder oder ein zweites Signal braucht.'],
          ['Durchmesser des Zylinders', 'Der Durchmesser bestimmt die Kraft und die Grösse des Ventils, nicht die Bauart.'],
          ['Hublänge des Zylinders', 'Der Hub hat mit der Bauart des Ventils nichts zu tun.'],
        ]),
      ];
    },
    tipps: () => ['Stelle dir zwei Fragen: Wie viele Leitungen gehen zum Zylinder? Und was passiert beim Loslassen?', 'Ein Zylinderanschluss → 3/2. Zwei Zylinderanschlüsse → 5/2.', '«Solange du drückst» → Feder. «Kurzer Druck genügt» → zweites Signal (Impulsventil).'],
    loesung: (p) => {
      const { dw, imp } = STELL[p.i];
      return [dw ? 'Doppeltwirkend: zwei Anschlüsse, also zwei Arbeitsanschlüsse am Ventil → 5/2.' : 'Einfachwirkend: ein Anschluss, also ein Arbeitsanschluss am Ventil → 3/2.', imp ? 'Kurzer Druck genügt: Das Ventil muss die Stellung speichern → zwei Signale, keine Feder (Impulsventil).' : 'Nur solange gedrückt: Das Ventil muss von selbst zurückgehen → Feder.', `Gesucht: ${VENTIL(dw, imp)}.`];
    },
    loesungsbild: (p) => zustandsbild(wahlPlan(STELL[p.i].dw, STELL[p.i].imp), [STELL[p.i].imp ? { tippe: ['–SJ1'] } : { druecke: ['–SJ1'] }], { titel: STELL[p.i].imp ? 'Nach kurzem Druck auf –SJ1' : '–SJ1 gedrückt: orange = unter Druck' }),
  }),
  task({
    id: 'pb9', karte: 'grund', stufe: 3, familie: 'kette', src: FK('565, 573–574'),
    title: 'Ein Ventil, zwei Zylinder',
    gen: () => ({ gegen: Math.random() < 0.5 }),
    text: (p) => (p.gegen
      ? 'Auf einer Rutsche liegen Bolzen hintereinander. Ein Vereinzeler lässt immer nur einen Bolzen durch. Dazu arbeiten zwei Zylinder <b>gegenläufig</b>: Ist der eine ausgefahren, ist der andere eingefahren. In der Grundstellung ist –MM1 eingefahren und –MM2 ausgefahren. Ein kurzer Druck auf –SJ1 wechselt beide. Ein kurzer Druck auf –SJ2 wechselt beide zurück. Im Plan sind beide noch ohne Druckluft gezeichnet, darum eingefahren.'
      : 'Ein langes Blech wird an zwei Stellen gespannt. Beide Zylinder arbeiten <b>gemeinsam</b>. In der Grundstellung sind beide eingefahren. Ein kurzer Druck auf –SJ1 fährt beide aus. Ein kurzer Druck auf –SJ2 fährt beide ein.') + ' Es gibt nur ein Stellglied –QM1. <b>Verbinde den Plan.</b> An einen Anschluss dürfen mehrere Leitungen.',
    asks: (p) => [schaltplan(zweiZyl(p.gegen))],
    tipps: (p) => ['Verbinde zuerst nur –MM1, wie du es schon kennst. Danach überlegst du, was –MM2 zur gleichen Zeit machen soll.', 'Signal 14: 1 → 4. Signal 12: 1 → 2.', p.gegen ? 'Bei –MM2 sind die Leitungen vertauscht: 2 auf die Kolbenseite, 4 auf die Stangenseite.' : 'Bei –MM2 gleich wie bei –MM1: 4 auf die Kolbenseite, 2 auf die Stangenseite.'],
    loesung: (p) => ['–SJ1 an 14, –SJ2 an 12. Das Impulsventil speichert die Stellung.', '–MM1: 4 an die Kolbenseite, 2 an die Stangenseite.', p.gegen ? '–MM2 umgekehrt: 2 an die Kolbenseite, 4 an die Stangenseite. So ist –MM2 in der Grundstellung ausgefahren.' : '–MM2 gleich: 4 verzweigt auf beide Kolbenseiten, 2 auf beide Stangenseiten.', 'Die Zylinder laufen nicht genau gleich schnell. Der Zylinder mit weniger Last ist zuerst in der Endlage.'],
    loesungsbild: (p) => zustandsbild(zweiZyl(p.gegen), [{ tippe: ['–SJ1'] }], { titel: 'Nach kurzem Druck auf –SJ1: orange = unter Druck' }),
  }),
];
