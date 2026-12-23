// Karte «Einstieg»: Musteraufgaben. Anleitung: docs/SCHALTPLAN.md. Referenz: RB S. 112–113, FK S. 565–566, TB S. 428–433.
import { task, type Task } from '../../../core/types';
import { schaltplan, zustandsbild, type PlanDef } from '../schaltung/plan';

/** Spannstift: einfachwirkender Zylinder direkt mit einem 3/2-Wegeventil. */
export const direkt: PlanDef = {
  hoehe: 330,
  teile: [
    { t: 'zyl', n: '–MM1', x: 200, y: 40, ew: true },
    { t: 'ventil', n: '–SJ1', x: 190, y: 170, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'quelle', x: 80, x2: 420, y: 290 },
  ],
  soll: [
    ['P > –SJ1.1', 'Anschluss 1 ist der Druckanschluss.'],
    ['–SJ1.2 > –MM1.A', 'Anschluss 2 ist der Arbeitsanschluss. Er führt zum Zylinder.'],
  ],
  faelle: [{ schritte: [{ druecke: ['–SJ1'], dann: { '–MM1': 1 } }, { los: ['–SJ1'], dann: { '–MM1': 0 } }] }],
};

/** Presse von zwei Stellen: Wechselventil oder Zweidruckventil. */
export const zweiStellen = (und: boolean): PlanDef => ({
  hoehe: 540,
  teile: [
    { t: 'zyl', n: '–MM1', x: 305, y: 40 },
    { t: 'ventil', n: '–QM1', x: 300, y: 180, art: '5/2', links: 'pneu', rechts: 'feder' },
    { t: 'kh', n: '–KH1', x: 215, y: 300, art: 'oder' },
    { t: 'ventil', n: '–SJ1', x: 60, y: 380, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'ventil', n: '–SJ2', x: 240, y: 380, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'quelle', x: 20, x2: 500, y: 490 },
  ],
  fest: ['P > –SJ1.1', 'P > –SJ2.1', 'P > –QM1.1'],
  plaetze: [{
    teil: '–KH1', name: 'Bauteil am Platz –KH1',
    optionen: [
      { id: 'oder', label: 'Wechselventil', aendert: { art: 'oder' }, msg: 'Beim Wechselventil genügt ein einziges Signal.' },
      { id: 'und', label: 'Zweidruckventil', aendert: { art: 'und' }, msg: 'Beim Zweidruckventil braucht es beide Signale gleichzeitig.' },
    ],
    richtig: und ? 'und' : 'oder', warum: und ? 'Zweidruckventil = UND: Luft kommt nur durch, wenn beide Signale da sind.' : 'Wechselventil = ODER: Ein Signal genügt.',
  }],
  soll: [
    ['–SJ1.2 > –KH1.l', 'Das erste Signal geht auf einen Eingang der Verknüpfung.'],
    ['–SJ2.2 > –KH1.r', 'Das zweite Signal geht auf den anderen Eingang.'],
    ['–KH1.a > –QM1.L', 'Der Ausgang steuert Anschluss 14 des Stellglieds.'],
    ['–QM1.4 > –MM1.A', 'Signal 14 verbindet 1 mit 4. Der Zylinder muss dann ausfahren: 4 auf die Kolbenseite.'],
    ['–QM1.2 > –MM1.B', 'In Ruhe ist 1 mit 2 verbunden. Das hält den Zylinder eingefahren: 2 auf die Stangenseite.'],
  ],
  faelle: [
    { schritte: [{ druecke: ['–SJ1'], dann: { '–MM1': und ? 0 : 1 } }] },
    { schritte: [{ druecke: ['–SJ2'], dann: { '–MM1': und ? 0 : 1 } }] },
    { schritte: [{ druecke: ['–SJ1', '–SJ2'], dann: { '–MM1': 1 } }, { los: ['–SJ1', '–SJ2'], dann: { '–MM1': 0 } }] },
  ],
});

export const EINSTIEG: Task[] = [
  task({
    id: 'pb1', karte: 'einstieg', stufe: 1, familie: 'bild', src: 'nach Fachkunde Metall S. 565',
    title: 'Direkte Steuerung verbinden',
    gen: () => ({}),
    text: () => 'Ein einfachwirkender Zylinder schiebt einen Spannstift aus. Solange du –SJ1 drückst, soll er ausgefahren sein. Lässt du los, fährt er wieder ein. <b>Verbinde die Anschlüsse</b>: Tippe zwei blaue Kreise nacheinander an. Die Druckluft-Leitung unten kannst du überall antippen.',
    asks: () => [schaltplan(direkt)],
    tipps: () => ['Die Luft geht von unten nach oben: Druckluft, Ventil, Zylinder.', 'Anschluss 1 ist der Druckanschluss, Anschluss 2 der Arbeitsanschluss.'],
    loesung: () => ['Druckluft an Anschluss 1 von –SJ1.', 'Anschluss 2 an den Zylinder.', 'Gedrückt ist 1 mit 2 verbunden, der Zylinder fährt aus. Losgelassen entlüftet 2 über 3, die Feder drückt den Kolben zurück.'],
    loesungsbild: () => zustandsbild(direkt, [{ druecke: ['–SJ1'] }], { titel: '–SJ1 gedrückt: orange = unter Druck' }),
  }),
  task<{ und: boolean }>({
    id: 'pb2', karte: 'einstieg', stufe: 2, familie: 'bild', src: 'nach Fachkunde Metall S. 565–566',
    title: 'Zwei Taster, ein Zylinder',
    gen: () => ({ und: Math.random() < 0.5 }),
    text: (p) => (p.und
      ? 'Eine kleine Presse darf nur schliessen, wenn die Bedienperson <b>beide Taster gleichzeitig</b> drückt. So sind beide Hände weg von der Gefahrenstelle. Fährt –MM1 aus, schliesst die Presse. Losgelassen fährt er wieder ein. Wähle das Bauteil –KH1 und verbinde den Plan.'
      : 'Eine Klappe soll sich von <b>zwei Stellen</b> aus öffnen lassen. Ein Taster genügt. Fährt –MM1 aus, ist die Klappe offen. Losgelassen fährt er wieder ein. Wähle das Bauteil –KH1 und verbinde den Plan.'),
    asks: (p) => [schaltplan(zweiStellen(p.und))],
    tipps: () => ['Muss ein Signal genügen oder braucht es beide?', 'Signal 14 verbindet Anschluss 1 mit 4.', '4 gehört auf die Kolbenseite, 2 auf die Stangenseite.'],
    loesung: (p) => [p.und ? 'Beide Signale nötig = UND = Zweidruckventil.' : 'Ein Signal genügt = ODER = Wechselventil.', '–SJ1 und –SJ2 auf die beiden Eingänge, der Ausgang auf 14 von –QM1.', '4 auf die Kolbenseite (ausfahren), 2 auf die Stangenseite (einfahren).', ...(p.und ? ['Warnung: An gefährlichen Maschinen reicht das allein nicht. Man könnte einen Taster festklemmen. Dort müssen beide Signale gleichzeitig kommen und vor jedem Hub gelöscht sein.'] : [])],
    loesungsbild: (p) => zustandsbild(zweiStellen(p.und), [{ druecke: p.und ? ['–SJ1', '–SJ2'] : ['–SJ1'] }], { titel: 'Betätigt: orange = unter Druck' }),
  }),
];
