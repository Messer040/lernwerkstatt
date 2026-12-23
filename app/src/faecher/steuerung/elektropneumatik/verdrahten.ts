// Karte «Stromlaufplan verdrahten», ep13–ep20. Anleitung: docs/SCHALTPLAN.md.
// Referenz: FK S. 588 Bild 2 und 3, TB S. 447 (Gestaltung von Stromlaufplänen) und S. 450, RB S. 113 Bild 3.
// Ohne Selbsthaltung und ohne Zeitrelais: Diese haben eigene Karten.
import { task, type ChoiceAsk, type NumAsk, type Task } from '../../../core/types';
import { C, blatt, el, line, txt } from '../../../core/draw/svg';
import { pick } from '../../../core/zahl';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { planBild, schaltplan, zustandsbild, type PlanDef } from '../schaltung/plan';
import type { TKontakt, Teil } from '../schaltung/teile';

const FK = (s: string) => `nach Fachkunde Metall S. ${s}`;
const muenze = () => Math.random() < 0.5;

// ---- Bausteine der Pläne ----
/** Leistungsteil oben: doppeltwirkender Zylinder mit 5/2-Magnetventil. impuls = zwei Magnete, sonst Rückstellfeder. */
const leistung = (impuls: boolean, bg = false): Teil[] => [
  { t: 'zyl', n: '–MM1', x: 130, y: bg ? 50 : 30, ...(bg ? { bg: ['–BG1', '–BG2'] as [string, string] } : {}) },
  { t: 'ventil', n: '–QM1', x: 130, y: 160, art: '5/2', links: 'magnet', rechts: impuls ? 'magnet' : 'feder', mb: impuls ? ['–MB1', '–MB2'] : ['–MB1'] },
  { t: 'quelle', x: 130, x2: 230, y: 250 },
];
const LUFT = ['P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'];
const YO = 310;
const kon = (n: string, x: number, y: number, o: Partial<TKontakt> = {}): TKontakt => ({ t: 'kontakt', n, x, y, art: 's', ...o });
/** Höhen: zwei bzw. drei Bauteile übereinander. */
const R1 = 335, R2 = 430, R3 = 525;

// ---- ep13: direkt ----
const direktMagnet: PlanDef = {
  hoehe: 590,
  teile: [
    { t: 'zyl', n: '–MM1', x: 200, y: 20, ew: true },
    { t: 'ventil', n: '–QM1', x: 190, y: 130, art: '3/2', links: 'magnet', rechts: 'feder', mb: ['–MB1'] },
    { t: 'quelle', x: 130, x2: 330, y: 220 },
    { t: 'netz', x: 120, x2: 400, yo: 290, yu: 550, pfade: [240] },
    kon('–SF1', 240, 330),
    { t: 'last', n: '–MB1', x: 240, y: 440, art: 'magnet' },
  ],
  soll: [
    ['+ > –SF1.o', 'Der Taster braucht 24 V.'],
    ['–SF1.u > –MB1.o', 'Gedrückt leitet der Schliesser den Strom zum Magneten.'],
    ['–MB1.u > -', 'Erst mit der Leitung zu 0 V ist der Stromkreis geschlossen.'],
    ['P > –QM1.1', 'Anschluss 1 ist der Druckanschluss.'],
    ['–QM1.2 > –MM1.A', 'Anschluss 2 ist der Arbeitsanschluss. Er führt zum Zylinder.'],
  ],
  faelle: [{ schritte: [{ dann: { '–MM1': 0 } }, { druecke: ['–SF1'], dann: { '–MB1': 1, '–MM1': 1 } }, { los: ['–SF1'], dann: { '–MM1': 0 } }] }],
};
const EINFACH = [
  'Ein einfachwirkender Zylinder stösst fertige Teile aus einem Stanzwerkzeug.',
  'Ein einfachwirkender Zylinder schiebt einen Anschlag auf eine Rollenbahn. Er hält die Kisten zurück.',
  'Ein einfachwirkender Zylinder drückt eine Klappe auf. Späne fallen in den Behälter.',
];

// ---- ep14: indirekt über Relais ----
const ueberRelais: PlanDef = {
  hoehe: 590,
  teile: [
    ...leistung(false),
    { t: 'netz', x: 90, x2: 500, yo: YO, yu: 555, pfade: [170, 300, 430] },
    kon('–SF1', 170, R1),
    { t: 'last', n: '–KF1', x: 170, y: 450, art: 'relais' },
    kon('–KF1', 300, R1, { id: 'KF1s', bet: 'relais', nr: ['13', '14'] }),
    { t: 'last', n: '–MB1', x: 300, y: 450, art: 'magnet' },
    kon('–KF1', 430, R1, { id: 'KF1o', bet: 'relais', art: 'o', nr: ['21', '22'] }),
    { t: 'last', n: '–PF1', x: 430, y: 450, art: 'leuchte' },
  ],
  fest: [...LUFT, '+ > –SF1.o', '–MB1.u > -', '–PF1.u > -'],
  soll: [
    ['–SF1.u > –KF1.o', 'Der Taster schaltet nur die Spule des Relais.'],
    ['–KF1.u > -', 'Die Spule braucht auch 0 V. Sonst fliesst kein Strom.'],
    ['+ > KF1s.o', 'Der Schliesser 13–14 bekommt eigene 24 V.'],
    ['KF1s.u > –MB1.o', 'Zieht das Relais an, bekommt der Magnet Strom.'],
    ['+ > KF1o.o', 'Auch der Öffner 21–22 bekommt 24 V.'],
    ['KF1o.u > –PF1.o', 'In Ruhe ist der Öffner geschlossen: Die Leuchte brennt.'],
  ],
  faelle: [{ schritte: [{ dann: { '–MM1': 0, '–PF1': 1 } }, { druecke: ['–SF1'], dann: { '–KF1': 1, '–MM1': 1, '–PF1': 0 } }, { los: ['–SF1'], dann: { '–MM1': 0, '–PF1': 1 } }] }],
};

// ---- ep15: Plan lesen, Reihe und parallel gemischt ----
/** haubeImmer: (–SF1 ∨ –SF2) ∧ –BG3, sonst –SF1 ∨ (–SF2 ∧ –BG3) */
const gemischt = (haubeImmer: boolean): PlanDef => ({
  hoehe: 350,
  teile: [
    { t: 'netz', x: 90, x2: 540, yo: 40, yu: 325, pfade: [170, 300, 450] },
    kon('–SF1', 170, 60), kon('–SF2', 300, 60),
    kon('–BG3', haubeImmer ? 170 : 300, 150, { bet: 'rolle' }),
    { t: 'last', n: '–KF1', x: 170, y: 245, art: 'relais' },
    kon('–KF1', 450, 60, { id: 'KF1s', bet: 'relais', nr: ['13', '14'] }),
    { t: 'last', n: '–MB1', x: 450, y: 245, art: 'magnet' },
  ],
  fest: ['+ > –SF1.o', '+ > –SF2.o', '–BG3.u > –KF1.o', '–KF1.u > -', '+ > KF1s.o', 'KF1s.u > –MB1.o', '–MB1.u > -', ...(haubeImmer ? ['–SF1.u > –BG3.o', '–SF2.u > –BG3.o'] : ['–SF1.u > –KF1.o', '–SF2.u > –BG3.o'])],
  soll: [],
  faelle: [],
});
/** Zieht –KF1 an? */
const gemischtWert = (haubeImmer: boolean, s1: boolean, s2: boolean, b3: boolean) => (haubeImmer ? (s1 || s2) && b3 : s1 || (s2 && b3));
const anzahlEin = (haubeImmer: boolean) => [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => gemischtWert(haubeImmer, !!(i & 1), !!(i & 2), !!(i & 4))).length;

// ---- ep16: Kontaktart wählen ----
/** voll: –BG3 sperrt (NICHT, Öffner). Sonst gibt –BG3 frei (UND, Schliesser). */
const kontaktart = (voll: boolean): PlanDef => {
  const opt = (msgS: string, msgO: string) => [
    { id: 's', label: 'Schliesser', aendert: { art: 's', nr: ['3', '4'] }, msg: msgS },
    { id: 'o', label: 'Öffner', aendert: { art: 'o', nr: ['1', '2'] }, msg: msgO },
  ];
  return {
    hoehe: 665,
    teile: [
      ...leistung(false),
      { t: 'netz', x: 90, x2: 400, yo: YO, yu: 630, pfade: [170, 310] },
      kon('–SF1', 170, R1), kon('–BG3', 170, R2, { bet: 'rolle' }),
      { t: 'last', n: '–KF1', x: 170, y: R3, art: 'relais' },
      kon('–KF1', 310, R1, { id: 'KF1s', bet: 'relais', nr: ['13', '14'] }),
      { t: 'last', n: '–MB1', x: 310, y: R3, art: 'magnet' },
    ],
    fest: [...LUFT, '–KF1.u > -', '–MB1.u > -'],
    plaetze: [
      { teil: '–SF1', name: 'Kontakt von –SF1', optionen: opt('Der Schliesser leitet erst, wenn du drückst.', 'Ein Öffner leitet schon in Ruhe. Der Zylinder würde ohne Tastendruck ausfahren.'), richtig: 's', warum: 'Schliesser: Strom fliesst nur, solange du drückst.' },
      {
        teil: '–BG3', name: 'Kontakt von –BG3',
        optionen: opt('Der Schliesser leitet nur, wenn –BG3 gedrückt ist.', 'Der Öffner unterbricht, sobald –BG3 gedrückt ist.'),
        richtig: voll ? 'o' : 's',
        warum: voll ? 'Öffner = NICHT: Sobald –BG3 gedrückt ist, unterbricht er den Strompfad.' : 'Schliesser = Freigabe: Ohne geschlossene Haube fliesst kein Strom, auch nicht bei einem Drahtbruch.',
      },
    ],
    soll: [
      ['+ > –SF1.o', 'Der Strompfad beginnt an 24 V.'],
      ['–SF1.u > –BG3.o', 'Beide Bedingungen müssen stimmen: Die Kontakte liegen in Reihe.'],
      ['–BG3.u > –KF1.o', 'Der Strom erreicht die Spule erst nach beiden Kontakten.'],
      ['+ > KF1s.o', 'Der Relaiskontakt braucht eigene 24 V.'],
      ['KF1s.u > –MB1.o', 'Zieht –KF1 an, bekommt der Magnet Strom.'],
    ],
    faelle: voll
      ? [
        { schritte: [{ druecke: ['–SF1'], dann: { '–MM1': 1 } }, { druecke: ['–BG3'], dann: { '–MM1': 0 } }] },
        { schritte: [{ dann: { '–MM1': 0 } }, { druecke: ['–BG3'], dann: { '–MM1': 0 } }] },
      ]
      : [
        { schritte: [{ druecke: ['–SF1'], dann: { '–MM1': 0 } }, { druecke: ['–BG3'], dann: { '–MM1': 1 } }, { los: ['–BG3'], dann: { '–MM1': 0 } }] },
        { schritte: [{ druecke: ['–BG3'], dann: { '–MM1': 0 } }] },
      ],
  };
};

// ---- ep17: Impulsventil mit zwei Tastern, Leuchte zeigt eine Endlage ----
const schiebetor = (offen: boolean): PlanDef => ({
  hoehe: 590,
  teile: [
    ...leistung(true, true),
    { t: 'netz', x: 90, x2: 500, yo: YO, yu: 555, pfade: [170, 300, 440] },
    kon('–SF1', 170, R1), { t: 'last', n: '–MB1', x: 170, y: 450, art: 'magnet' },
    kon('–SF2', 300, R1), { t: 'last', n: '–MB2', x: 300, y: 450, art: 'magnet' },
    kon('–BG?', 440, R1, { id: 'BG', bet: 'sensor' }), { t: 'last', n: '–PF1', x: 440, y: 450, art: 'leuchte' },
  ],
  fest: [...LUFT, '–MB1.u > -', '–MB2.u > -', '–PF1.u > -'],
  plaetze: [{
    teil: 'BG', name: 'Sensor für die Leuchte',
    optionen: [
      { id: 'BG1', label: '–BG1', aendert: { n: '–BG1', betaetigt: true }, msg: '–BG1 meldet die hintere Endlage: Kolben eingefahren, Tor zu.' },
      { id: 'BG2', label: '–BG2', aendert: { n: '–BG2' }, msg: '–BG2 meldet die vordere Endlage: Kolben ausgefahren, Tor offen.' },
    ],
    richtig: offen ? 'BG2' : 'BG1',
    warum: offen ? 'Tor offen = Kolben ausgefahren = vordere Endlage = –BG2.' : 'Tor zu = Kolben eingefahren = hintere Endlage = –BG1.',
  }],
  soll: [
    ['+ > –SF1.o', 'Der Taster «Auf» braucht 24 V.'],
    ['–SF1.u > –MB1.o', 'Links am Ventil sitzt –MB1. Er verbindet 1 mit 4: ausfahren.'],
    ['+ > –SF2.o', 'Der Taster «Zu» braucht 24 V.'],
    ['–SF2.u > –MB2.o', 'Rechts am Ventil sitzt –MB2. Er verbindet 1 mit 2: einfahren.'],
    ['+ > BG.o', 'Der Sensor braucht 24 V.'],
    ['BG.u > –PF1.o', 'Die Leuchte hängt nur am Sensor. So zeigt sie die Lage und nicht den Tastendruck.'],
  ],
  faelle: [
    { schritte: [{ dann: { '–MM1': 0, '–PF1': offen ? 0 : 1 } }, { tippe: ['–SF1'], dann: { '–MM1': 1, '–PF1': offen ? 1 : 0 } }, { tippe: ['–SF2'], dann: { '–MM1': 0, '–PF1': offen ? 0 : 1 } }] },
  ],
});

// ---- ep18: automatischer Rückhub, Start nur in der hinteren Endlage ----
const rueckhub: PlanDef = {
  hoehe: 665,
  teile: [
    ...leistung(true, true),
    { t: 'netz', x: 90, x2: 430, yo: YO, yu: 630, pfade: [180, 330] },
    kon('–SF1', 180, R1), kon('–BG1', 180, R2, { bet: 'sensor', betaetigt: true }), { t: 'last', n: '–MB1', x: 180, y: R3, art: 'magnet' },
    kon('–BG2', 330, R1, { bet: 'sensor' }), { t: 'last', n: '–MB2', x: 330, y: R3, art: 'magnet' },
  ],
  fest: [...LUFT, '–MB1.u > -', '–MB2.u > -'],
  soll: [
    ['+ > –SF1.o', 'Der Strompfad für den Start beginnt an 24 V.'],
    ['–SF1.u > –BG1.o', '–SF1 und –BG1 in Reihe: Start nur, wenn der Kolben hinten ist.'],
    ['–BG1.u > –MB1.o', '–MB1 schaltet das Ventil auf Ausfahren.'],
    ['+ > –BG2.o', 'Der Rückhub hat einen eigenen Strompfad.'],
    ['–BG2.u > –MB2.o', 'Vorne schliesst –BG2. –MB2 schaltet das Ventil auf Einfahren.'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SF1'], weg: { '–MM1': [0, 1, 0] } }] },
    { schritte: [{ druecke: ['–SF1'], weg: { '–MM1': 'dauernd' } }] },
  ],
};

// ---- ep19: Pneumatikplan übersetzen ----
const G3 = (und: boolean) => (und ? '–BG3' : '–SJ3');
const E3 = (und: boolean) => (und ? '–BG3' : '–SF3');
const altPneu = (und: boolean): PlanDef => ({
  hoehe: 540,
  teile: [
    { t: 'zyl', n: '–MM1', x: 288, y: 30 },
    { t: 'ventil', n: '–QM1', x: 288, y: 160, art: '5/2', links: 'pneu', rechts: 'pneu' },
    { t: 'kh', n: '–KH1', x: 206, y: 290, art: und ? 'und' : 'oder' },
    { t: 'ventil', n: '–SJ1', x: 52, y: 380, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'ventil', n: G3(und), x: 226, y: 380, art: '3/2', links: und ? 'rolle' : 'druckknopf', rechts: 'feder' },
    { t: 'ventil', n: '–SJ2', x: 452, y: 380, art: '3/2', links: 'druckknopf', rechts: 'feder' },
    { t: 'quelle', x: 24, x2: 560, y: 490 },
  ],
  fest: ['P > –SJ1.1', `P > ${G3(und)}.1`, 'P > –SJ2.1', 'P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B', '–SJ1.2 > –KH1.l', `${G3(und)}.2 > –KH1.r`, '–KH1.a > –QM1.L', '–SJ2.2 > –QM1.R'],
  soll: [],
  faelle: [],
});
const neuElektro = (und: boolean): PlanDef => {
  const g = E3(und), x2 = und ? 330 : 430;
  return {
    hoehe: 665,
    teile: [
      ...leistung(true),
      // UND: –BG3 im gleichen Strompfad unter –SF1. ODER: –SF3 im eigenen Strompfad daneben (TB S. 447).
      { t: 'netz', x: 90, x2: x2 + 80, yo: YO, yu: 630, pfade: und ? [170, x2] : [170, 300, x2] },
      kon('–SF1', 170, R1), und ? kon(g, 170, R2, { bet: 'rolle' }) : kon(g, 300, R1), { t: 'last', n: '–MB1', x: 170, y: R3, art: 'magnet' },
      kon('–SF2', x2, R1), { t: 'last', n: '–MB2', x: x2, y: R3, art: 'magnet' },
    ],
    fest: [...LUFT, '–MB1.u > -', '–MB2.u > -'],
    soll: [
      ['+ > –SF1.o', 'Wie im Pneumatikplan: Jedes Signalglied hängt an der Versorgung. Hier sind es 24 V.'],
      ...(und
        ? [
          [`–SF1.u > ${g}.o`, 'Zweidruckventil = UND. Im Stromlaufplan liegen die Schliesser in Reihe.'],
          [`${g}.u > –MB1.o`, 'Erst wenn beide Kontakte geschlossen sind, bekommt –MB1 Strom.'],
        ] as [string, string][]
        : [
          [`+ > ${g}.o`, 'Wechselventil = ODER. Jeder Taster bekommt eigene 24 V.'],
          ['–SF1.u > –MB1.o', 'Der Magnet –MB1 ersetzt den Steueranschluss 14.'],
          [`${g}.u > –MB1.o`, 'Parallel zu –SF1: Ein Taster genügt.'],
        ] as [string, string][]),
      ['+ > –SF2.o', 'Der Taster für das Lösen hat einen eigenen Strompfad.'],
      ['–SF2.u > –MB2.o', 'Der Magnet –MB2 ersetzt den Steueranschluss 12.'],
    ],
    faelle: und
      ? [
        { schritte: [{ druecke: ['–SF1'], dann: { '–MM1': 0 } }, { druecke: [g], dann: { '–MM1': 1 } }, { los: ['–SF1', g], dann: { '–MM1': 1 } }, { tippe: ['–SF2'], dann: { '–MM1': 0 } }] },
        { schritte: [{ druecke: [g], dann: { '–MM1': 0 } }] },
      ]
      : [
        { schritte: [{ tippe: ['–SF1'], dann: { '–MM1': 1 } }, { tippe: ['–SF2'], dann: { '–MM1': 0 } }] },
        { schritte: [{ tippe: [g], dann: { '–MM1': 1 } }, { tippe: ['–SF2'], dann: { '–MM1': 0 } }] },
      ],
  };
};

// ---- ep20: Gitterabsperrung ----
const gitter: PlanDef = {
  hoehe: 665,
  teile: [
    ...leistung(true, true),
    { t: 'netz', x: 90, x2: 560, yo: YO, yu: 630, pfade: [170, 290, 410, 530] },
    kon('–SF1', 170, R1), kon('–SF2', 290, R1), kon('–BG1', 170, R2, { bet: 'sensor', betaetigt: true }), { t: 'last', n: '–MB1', x: 170, y: R3, art: 'magnet' },
    kon('–SF3', 410, R1), kon('–SF4', 530, R1), { t: 'last', n: '–MB2', x: 410, y: R3, art: 'magnet' },
  ],
  fest: [...LUFT, '+ > –SF1.o', '+ > –SF3.o', '–MB1.u > -', '–MB2.u > -'],
  soll: [
    ['+ > –SF2.o', 'Der zweite Taster «Ab» braucht auch 24 V.'],
    ['–SF1.u > –BG1.o', 'Der Taster –SF1 wirkt nur, wenn das Gitter oben ist.'],
    ['–SF2.u > –BG1.o', '–SF2 liegt parallel zu –SF1. Ein Taster genügt. Auch hier gilt: nur aus der Lage oben.'],
    ['–BG1.u > –MB1.o', '–MB1 schaltet das Ventil auf Ausfahren: Gitter ab.'],
    ['+ > –SF4.o', 'Der zweite Taster «Auf» braucht auch 24 V.'],
    ['–SF3.u > –MB2.o', '–MB2 schaltet das Ventil auf Einfahren: Gitter auf.'],
    ['–SF4.u > –MB2.o', '–SF4 liegt parallel zu –SF3.'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SF1'], dann: { '–MM1': 1 } }, { tippe: ['–SF3'], dann: { '–MM1': 0 } }] },
    { schritte: [{ tippe: ['–SF2'], dann: { '–MM1': 1 } }, { tippe: ['–SF4'], dann: { '–MM1': 0 } }] },
    { name: '–SF1 klemmt', schritte: [{ druecke: ['–SF1'], dann: { '–MM1': 1 } }, { druecke: ['–SF3'], dann: { '–MM1': 0 } }] },
    { name: '–SF2 klemmt', schritte: [{ druecke: ['–SF2'], dann: { '–MM1': 1 } }, { druecke: ['–SF3'], dann: { '–MM1': 0 } }] },
  ],
};
/** Lageplan: Gitter in einem Durchgang, Zylinder senkrecht oben, zwei Bedienstellen. Eigenes Motiv. */
function gitterBild(): SVGSVGElement {
  const s = blatt(330, 'Lageplan der Gitterabsperrung'), D = { stroke: C.INK, 'stroke-width': 2 };
  const L = (x1: number, y1: number, x2: number, y2: number, w = 2) => line(s, x1, y1, x2, y2, { stroke: C.INK, 'stroke-width': w });
  const R = (x: number, y: number, w: number, h: number, fill: string) => s.append(el('rect', { x, y, width: w, height: h, fill, ...D }));
  const T = (x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 18, ...o });
  // Durchgang: Pfosten und Boden
  R(190, 130, 20, 170, '#e3e8ee'); R(430, 130, 20, 170, '#e3e8ee'); L(30, 300, 610, 300, 3);
  // Gitter oben (Grundstellung)
  R(212, 140, 216, 60, '#fff');
  for (let x = 239; x < 425; x += 27) L(x, 140, x, 200);
  L(212, 170, 428, 170);
  // Zylinder senkrecht, Kolbenstange nach unten
  R(302, 14, 36, 86, '#fff'); R(304, 28, 32, 12, '#cfd8e3'); R(316, 40, 8, 100, '#cfd8e3');
  L(302, 100, 338, 100);
  T(292, 64, '–MM1', { 'text-anchor': 'end', 'font-weight': 600 });
  L(338, 34, 356, 34); T(362, 40, '–BG1', { 'font-weight': 600 });
  // Weg nach unten
  L(320, 214, 320, 282, 3); s.append(el('path', { d: 'M311,272 L320,288 L329,272 Z', fill: C.INK }));
  T(334, 256, 'ab');
  // Bedienstellen
  for (const [x, a, b, n] of [[60, '–SF1', '–SF3', 'Stelle A'], [520, '–SF2', '–SF4', 'Stelle B']] as const) {
    T(x + 30, 118, n, { 'text-anchor': 'middle' });
    R(x, 130, 60, 104, '#f3f5f8'); L(x + 30, 234, x + 30, 300, 4);
    for (const [i, t] of ['ab', 'auf'].entries()) {
      s.append(el('circle', { cx: x + 30, cy: 154 + i * 48, r: 14, fill: '#fff', ...D }));
      T(x + 30, 160 + i * 48, ['↓', '↑'][i], { 'text-anchor': 'middle', 'font-weight': 700, 'aria-label': t });
    }
    const re = x < 300 ? x - 6 : x + 66, an = x < 300 ? 'end' : 'start';
    T(re, 160, a, { 'text-anchor': an, 'font-weight': 600 }); T(re, 208, b, { 'text-anchor': an, 'font-weight': 600 });
  }
  return s;
}

const frage = (k: string, o: number[], richtig: string, falsch: [string, string][]): ChoiceAsk => wahl(k, o, richtig, falsch);
const VERKN = ['Zwei Schliesser in Reihe', 'Zwei Schliesser parallel', 'Zwei Öffner in Reihe', 'Zwei Öffner parallel'];
const GLEICH = ['(–SF1 ∨ –SF2) ∧ –BG3', '–SF1 ∨ (–SF2 ∧ –BG3)', '(–SF1 ∧ –SF2) ∨ –BG3', '–SF1 ∧ (–SF2 ∨ –BG3)'];

export const AUFGABEN: Task[] = [
  task({
    id: 'ep13', karte: 'verdrahten', stufe: 1, familie: 'bild', src: FK('579, 581'),
    title: 'Taster schaltet Magnetventil direkt',
    gen: () => ({ s: pick(EINFACH), o: mische(4) }),
    text: (p) => `${p.s} Solange du –SF1 drückst, soll der Zylinder ausgefahren sein. Lässt du los, fährt er zurück. –QM1 ist ein 3/2-Magnetventil mit Rückstellfeder. a) Verbinde den <b>Stromkreis</b> und die <b>Luftleitungen</b>. b) Beantworte die Frage.`,
    asks: (p) => [
      schaltplan({ ...direktMagnet, k: 'a) Strom und Luft verbinden' }),
      frage('b) Du lässt –SF1 los. Was schiebt den Kolben zurück?', p.o, 'Die Feder im Zylinder', [
        ['Die Feder im Ventil', 'Diese Feder schaltet nur das Ventil zurück. Dann kann die Luft entweichen.'],
        ['Die Luft von Anschluss 2', 'Anschluss 2 ist jetzt mit 3 verbunden. Die Luft geht hinaus.'],
        ['Der Magnet am Ventil', 'Der Magnet hat keinen Strom mehr. Er bewegt nur das Ventil, nie den Kolben.'],
      ]),
    ],
    tipps: () => ['Es sind zwei getrennte Kreise: unten Strom, oben Luft. Wo treffen sie sich?', 'Der Magnet –MB1 kommt zweimal vor: im Stromlaufplan und links am Ventil –QM1. Es ist das gleiche Teil.', 'Strom fliesst nur im geschlossenen Kreis: +24 V, Taster, Magnet, 0 V.'],
    loesung: () => ['Strom: +24 V → –SF1 → –MB1 → 0 V.', 'Luft: Druckluft an 1, Anschluss 2 an den Zylinder.', '–SF1 gedrückt: –MB1 schaltet das Ventil, 1 ist mit 2 verbunden. Der Zylinder fährt aus.', 'Losgelassen: Die Feder im Ventil schaltet zurück, die Luft entweicht über 3. Dann schiebt die Feder im Zylinder den Kolben zurück.', 'Das ist eine direkte Ansteuerung: Der Taster schaltet den Magneten ohne Relais.'],
    loesungsbild: () => zustandsbild(direktMagnet, [{ druecke: ['–SF1'] }], { titel: '–SF1 gedrückt: orange = 24 V oder Druck' }),
  }),
  task({
    id: 'ep14', karte: 'verdrahten', stufe: 1, familie: 'bild', src: `${FK('580')}, Tabellenbuch Metall S. 447`,
    title: 'Ein Taster, zwei Aufgaben: mit Relais',
    gen: () => ({ o: mische(4) }),
    text: () => 'Eine kleine Nietpresse hat nur <b>einen Taster mit einem Schliesser</b>. Gedrückt: Der Zylinder –MM1 fährt aus und die Leuchte –PF1 ist aus. Losgelassen: Der Zylinder fährt ein und –PF1 leuchtet («Presse nicht angesteuert»). a) Wozu dient das Relais –KF1 hier? b) Verdrahte den Plan. –SF1 schaltet nur das Relais.',
    asks: (p) => [
      frage('a) Aufgabe von –KF1', p.o, 'Es vervielfacht das Signal', [
        ['Es speichert das Signal', 'Lässt du los, fällt das Relais ab. Gespeichert wird hier nichts.'],
        ['Es verzögert das Signal', 'Verzögern kann nur ein Zeitrelais. –KF1 schaltet sofort.'],
        ['Es begrenzt das Signal', 'Ein Relais begrenzt nichts. Es öffnet und schliesst Kontakte.'],
      ]),
      schaltplan({ ...ueberRelais, k: 'b) Stromlaufplan verdrahten' }),
    ],
    tipps: () => ['Wie viele Verbraucher müssen auf den einen Taster reagieren? Reagieren beide gleich?', 'Spule und Kontakte von –KF1 liegen in verschiedenen Strompfaden. Jeder Strompfad geht von +24 V bis 0 V.', '13–14 ist ein Schliesser, 21–22 ein Öffner. Welcher ist geschlossen, wenn niemand drückt?'],
    loesung: () => ['a) Aus einem Tasterkontakt werden zwei Kontakte: Das Relais vervielfacht das Signal. Der Öffner kehrt es zusätzlich um.', 'Strompfad 1: –SF1 → Spule –KF1 → 0 V.', 'Strompfad 2: Schliesser 13–14 → Magnet –MB1. Er ist ein, wenn das Relais angezogen ist.', 'Strompfad 3: Öffner 21–22 → Leuchte –PF1. Sie ist ein, wenn das Relais abgefallen ist.', 'Das ist eine indirekte Ansteuerung: Taster → Relais → Magnet.'],
    loesungsbild: () => zustandsbild(ueberRelais, [{ druecke: ['–SF1'] }], { titel: '–SF1 gedrückt: –KF1 zieht an' }),
  }),
  task({
    id: 'ep15', karte: 'verdrahten', stufe: 2, familie: 'umgekehrt', src: 'nach Rechenbuch Metall S. 109, 112',
    title: 'Reihe und parallel im gleichen Plan',
    gen: () => ({ h: muenze(), o: mische(4), o2: mische(4) }),
    draw: (p) => planBild(gemischt(p.h), 'Stromlaufplan des Hubtischs'),
    text: () => 'Der Plan gehört zu einem Hubtisch. Mit –SF1 am Tisch und –SF2 am Pult fährt er hoch. –BG3 sitzt an der Schutzhaube und ist gedrückt, <b>wenn die Haube zu ist</b>. Lies den Plan.',
    asks: (p): (ChoiceAsk | NumAsk)[] => {
      const r = p.h ? 0 : 1;
      const W = [
        'Dafür müsste –BG3 hinter beiden Tastern liegen.', 'Dafür müsste –BG3 nur hinter –SF2 liegen.',
        'Die beiden Taster liegen nicht in Reihe. Jeder hat einen eigenen Weg von +24 V.', '–SF1 allein liegt nicht vor den beiden anderen. –SF2 hat eine eigene Leitung zu +24 V.',
      ];
      const wer: [string, string][] = [['Keiner der beiden', 'Verfolge den Strom von –SF1 zur Spule. Liegt –BG3 auf diesem Weg?'], ['Nur der Taster –SF1', 'Verfolge den Strom von –SF1 zur Spule: Er muss auch durch –BG3.'], ['Nur der Taster –SF2', 'Hinter –SF2 liegt –BG3. Er ist bei offener Haube offen.'], ['Jeder der beiden', 'Mindestens hinter –SF2 liegt –BG3. Er ist bei offener Haube offen.']];
      return [
        frage('a) Wann zieht –KF1 an?', p.o, GLEICH[r], GLEICH.map((g, i): [string, string] => [g, W[i]]).filter((_, i) => i !== r)),
        { k: 'b) –SF1, –SF2 und –BG3 sind je gedrückt oder nicht. Bei wie vielen dieser 8 Kombinationen zieht –KF1 an?', unit: '', v: anzahlEin(p.h), exakt: true, d: 0 },
        frage('c) Die Haube ist offen. Welcher Taster hebt den Tisch?', p.o2, wer[r][0], wer.filter((_, i) => i !== r)),
      ];
    },
    tipps: () => ['Fahre mit dem Finger von +24 V zur Spule –KF1. Wie viele Wege gibt es? Welche Kontakte liegen auf jedem Weg?', 'Kontakte hintereinander = UND (∧). Wege nebeneinander = ODER (∨).', 'Für b) zählen: Drei Geber mit 0 oder 1 geben 2 · 2 · 2 = 8 Kombinationen. Beginne mit –BG3 = 1.'],
    loesung: (p) => [
      p.h ? 'a) –SF1 und –SF2 liegen parallel (ODER). Danach kommt –BG3 in Reihe (UND): (–SF1 ∨ –SF2) ∧ –BG3.' : 'a) –SF2 und –BG3 liegen in Reihe (UND). –SF1 liegt parallel zu diesem Zweig (ODER): –SF1 ∨ (–SF2 ∧ –BG3).',
      p.h ? 'b) –BG3 muss 1 sein. Dazu –SF1, –SF2 oder beide: 3 Kombinationen.' : 'b) Mit –SF1 = 1 sind es 4 Kombinationen. Mit –SF1 = 0 kommt noch –SF2 = 1 und –BG3 = 1 dazu: total 5.',
      p.h ? 'c) Keiner. Bei offener Haube ist –BG3 offen, und jeder Weg geht über –BG3. So ist es richtig.' : 'c) Nur –SF1. Sein Weg geht nicht über –BG3. Warnung: Diese Schaltung umgeht die Schutzhaube. –BG3 muss hinter beiden Tastern liegen.',
    ],
    loesungsbild: (p) => zustandsbild(gemischt(p.h), [{ druecke: p.h ? ['–SF2', '–BG3'] : ['–SF1'] }], { titel: p.h ? 'Haube zu, –SF2 gedrückt: –KF1 zieht an' : 'Haube offen, –SF1 gedrückt: –KF1 zieht trotzdem an' }),
  }),
  task({
    id: 'ep16', karte: 'verdrahten', stufe: 2, familie: 'bild', src: `${FK('579')}, Tabellenbuch Metall S. 446–447`,
    title: 'Schliesser oder Öffner?',
    gen: () => ({ voll: muenze() }),
    text: (p) => (p.voll
      ? 'Ein Zylinder öffnet den Schieber an einem Granulatsilo. Solange du –SF1 drückst, ist er ausgefahren und Granulat läuft in die Kiste. Ist die Kiste voll, sinkt die Waage und <b>drückt auf –BG3</b>. Dann muss der Schieber zugehen, auch wenn du –SF1 weiter drückst. Wähle die Kontakte und verdrahte.'
      : 'Ein Zylinder drückt einen Prägestempel auf ein Blech. Er darf nur ausfahren, wenn du –SF1 drückst und die Schutzhaube zu ist. Die <b>geschlossene Haube drückt auf –BG3</b>. Öffnest du die Haube, muss der Stempel zurückfahren. Wähle die Kontakte und verdrahte.'),
    asks: (p) => [schaltplan(kontaktart(p.voll))],
    tipps: (p) => [p.voll ? 'Soll Strom fliessen, wenn –BG3 gedrückt ist? Oder wenn er nicht gedrückt ist?' : 'Ist –BG3 im gewünschten Zustand (Haube zu) gedrückt oder nicht? Dann muss er leiten.', 'Schliesser: leitet, wenn er gedrückt ist. Öffner: leitet, wenn er nicht gedrückt ist.', 'Beide Bedingungen müssen gleichzeitig stimmen. Also liegen die Kontakte in Reihe.'],
    loesung: (p) => [
      '–SF1 als Schliesser: Strom nur, solange du drückst.',
      p.voll ? '–BG3 als Öffner: In Ruhe (Kiste nicht voll) leitet er. Volle Kiste: Er unterbricht, der Schieber geht zu.' : '–BG3 als Schliesser: Nur die geschlossene Haube drückt ihn zu.',
      p.voll ? 'In Reihe: –KF1 = –SF1 UND NICHT –BG3.' : 'In Reihe: –KF1 = –SF1 UND –BG3.',
      'Der Schliesser 13–14 von –KF1 schaltet den Magneten –MB1. Die Feder schaltet –QM1 zurück, sobald der Strom weg ist.',
      p.voll ? 'Reisst die Leitung zum Öffner –BG3, geht der Schieber zu. Das ist die sichere Seite.' : 'Reisst die Leitung zu –BG3, bleibt der Stempel zurück. Das ist die sichere Seite.',
    ],
    loesungsbild: (p) => zustandsbild(kontaktart(p.voll), [{ druecke: p.voll ? ['–SF1'] : ['–SF1', '–BG3'] }], { titel: p.voll ? 'Kiste nicht voll, –SF1 gedrückt' : 'Haube zu, –SF1 gedrückt' }),
  }),
  task({
    id: 'ep17', karte: 'verdrahten', stufe: 2, familie: 'bild', src: `${FK('576, 581, 588')}, Tabellenbuch Metall S. 450`,
    title: 'Schiebetor mit Impulsventil und Leuchte',
    gen: () => ({ offen: muenze(), o: mische(4) }),
    text: (p) => `Ein Schiebetor hängt am Zylinder –MM1. Tippst du auf –SF1, fährt der Zylinder aus: Tor offen. Tippst du auf –SF2, fährt er ein: Tor zu. Nach dem Loslassen fährt er fertig und bleibt dort. Die Leuchte –PF1 brennt nur, wenn das Tor <b>ganz ${p.offen ? 'offen' : 'zu'}</b> ist. a) Wähle den Sensor und verdrahte. b) Beantworte die Frage.`,
    asks: (p) => [
      schaltplan({ ...schiebetor(p.offen), k: 'a) Stromlaufplan verdrahten' }),
      frage('b) Das Tor ist offen, –SF1 bleibt gedrückt. Jemand drückt zusätzlich –SF2. Was macht das Tor?', p.o, 'Es bleibt offen stehen', [
        ['Es fährt sofort zu', '–MB1 hält das Ventil noch fest. –MB2 kann es nicht umschalten.'],
        ['Es fährt halb zu', 'Dieses Ventil hat nur zwei Stellungen. Eine Mitte gibt es nicht.'],
        ['Es geht auf und zu', 'Kein Signal wechselt. Beide Magnete haben dauernd Strom.'],
      ]),
    ],
    tipps: () => ['Schau –QM1 an: Es hat keine Feder. Was passiert, wenn kein Magnet Strom hat?', '–MB1 links schaltet auf Ausfahren, –MB2 rechts auf Einfahren. Jeder Magnet bekommt seinen Taster.', '–BG1 meldet hinten, –BG2 meldet vorne. Der Sensor schaltet die Leuchte, nicht der Taster.'],
    loesung: (p) => ['–SF1 → –MB1 (ausfahren), –SF2 → –MB2 (einfahren). Ein kurzer Impuls genügt: Das Impulsventil bleibt in der letzten Stellung.', `Tor ${p.offen ? 'offen = Kolben vorne = –BG2' : 'zu = Kolben hinten = –BG1'}. Dieser Sensor schaltet –PF1.`, 'Die Leuchte darf nicht am Magneten hängen. Dann zeigt sie nur den Tastendruck und nicht die Lage.', 'b) Beide Magnete haben Strom. Das Ventil bleibt, wo es ist (Signalüberschneidung). Das Tor bleibt offen.'],
    loesungsbild: (p) => zustandsbild(schiebetor(p.offen), p.offen ? [{ tippe: ['–SF1'] }] : [], { titel: p.offen ? 'Tor offen, kein Taster gedrückt: –PF1 leuchtet' : 'Tor zu, kein Taster gedrückt: –PF1 leuchtet' }),
  }),
  task({
    id: 'ep18', karte: 'verdrahten', stufe: 2, familie: 'waswaere', src: `${FK('588')}, Rechenbuch Metall S. 113`,
    title: 'Stempel fährt selbst zurück',
    gen: () => ({ o: mische(4) }),
    text: () => 'Ein Zylinder stempelt das Datum auf Kartons. Tippst du auf –SF1, fährt er aus und <b>von selbst wieder ein</b>. Er darf nur aus der hinteren Endlage starten. Hältst du –SF1 fest, stempelt er immer weiter. a) Verdrahte –SF1, –BG1 und –BG2. b) Was wäre ohne –BG1?',
    asks: (p) => [
      schaltplan({ ...rueckhub, k: 'a) Stromlaufplan verdrahten' }),
      frage('b) –SF1 liegt ohne –BG1 direkt an –MB1. Du hältst –SF1 fest. Was macht der Kolben?', p.o, 'Er fährt aus und bleibt vorne', [
        ['Er fährt aus und wieder ein', 'Für den Rückhub muss –MB1 ohne Strom sein. Du hältst –SF1 aber noch.'],
        ['Er fährt gar nicht erst aus', '–MB1 hat Strom und –MB2 hat keinen. Das Ventil schaltet auf Ausfahren.'],
        ['Er pendelt immer hin und her', 'Das macht nur die Schaltung mit –BG1. Dort wird –MB1 beim Ausfahren stromlos.'],
      ]),
    ],
    tipps: () => ['Welcher Sensor meldet «Hub fertig»? Welchen Magneten muss er schalten?', '–BG2 schliesst in der vorderen Endlage und schaltet –MB2.', '«Nur aus der hinteren Endlage» ist eine UND-Bedingung zum Taster: Reihe.'],
    loesung: () => ['Strompfad 1: –SF1 und –BG1 in Reihe → –MB1. Der Pfeil zeigt: –BG1 ist in der Grundstellung betätigt.', 'Der Kolben fährt los, –BG1 öffnet, –MB1 ist stromlos. Das Impulsventil bleibt trotzdem auf Ausfahren.', 'Strompfad 2: Vorne schliesst –BG2 → –MB2. Das Ventil schaltet um, der Kolben fährt ein.', 'b) Ohne –BG1 bleibt –MB1 unter Strom, solange du drückst. –MB2 kann nicht umschalten. Der Kolben bleibt vorne.'],
    loesungsbild: () => zustandsbild(rueckhub, [], { titel: 'Grundstellung: –BG1 ist betätigt' }),
  }),
  task({
    id: 'ep19', karte: 'verdrahten', stufe: 3, familie: 'umgekehrt', src: 'nach Rechenbuch Metall S. 113, Fachkunde Metall S. 588',
    title: 'Vom Pneumatikplan zum Stromlaufplan',
    gen: () => ({ und: muenze(), o: mische(4) }),
    draw: (p) => planBild(altPneu(p.und), 'Bisheriger Pneumatikplan der Spannvorrichtung'),
    text: (p) => `So arbeitet eine Spannvorrichtung an der Fräsmaschine heute: rein pneumatisch. ${p.und ? 'Das eingelegte Werkstück drückt auf –BG3.' : 'Spannen kann man an zwei Bedienstellen.'} Neu werden die Signale elektrisch. Aus –SJ1${p.und ? ' wird –SF1' : ', –SJ2, –SJ3 werden –SF1, –SF2, –SF3'}${p.und ? ', aus –SJ2 wird –SF2, –BG3 wird ein elektrischer Rollentaster' : ''}. –QM1 bekommt zwei Magnete. <b>Die Funktion bleibt gleich.</b> a) Was ersetzt –KH1? b) Verdrahte den Stromlaufplan.`,
    asks: (p) => {
      const r = p.und ? 0 : 1;
      const W = ['In Reihe müssen beide Kontakte geschlossen sein. –KH1 ist aber ein Wechselventil: Ein Signal genügt.', 'Parallel genügt ein Kontakt. –KH1 ist aber ein Zweidruckventil: Es braucht beide Signale.', 'Öffner leiten schon in Ruhe. Die Signalventile sind in Ruhe gesperrt.', 'Öffner leiten schon in Ruhe. Die Signalventile sind in Ruhe gesperrt.'];
      return [
        frage('a) Ersatz für –KH1', p.o, VERKN[r], VERKN.map((v, i): [string, string] => [v, W[i]]).filter((_, i) => i !== r)),
        schaltplan({ ...neuElektro(p.und), k: 'b) Stromlaufplan verdrahten' }),
      ];
    },
    tipps: (p) => ['Erkläre dir zuerst den alten Plan: Welche Signale kommen an 14, welches an 12?', '–KH1 mit Kugel = Wechselventil (ODER). –KH1 mit Doppelkolben = Zweidruckventil (UND).', `–MB1 ersetzt 14, –MB2 ersetzt 12. ${p.und ? 'UND wird zur Reihe.' : 'ODER wird zur Parallelschaltung.'}`],
    loesung: (p) => [
      p.und ? 'Alter Plan: –SJ1 UND –BG3 geben Luft auf 14 (spannen). –SJ2 gibt Luft auf 12 (lösen).' : 'Alter Plan: –SJ1 ODER –SJ3 geben Luft auf 14 (spannen). –SJ2 gibt Luft auf 12 (lösen).',
      p.und ? 'Zweidruckventil → zwei Schliesser in Reihe: –SF1, dann –BG3, dann –MB1.' : 'Wechselventil → zwei Schliesser parallel: –SF1 und –SF3 führen beide zu –MB1.',
      '14 → –MB1, 12 → –MB2. –SF2 schaltet –MB2 in einem eigenen Strompfad.',
      'In Ruhe gesperrtes 3/2-Ventil = Schliesser. Das Impulsventil speichert weiter, darum braucht es kein Relais.',
    ],
    loesungsbild: (p) => zustandsbild(neuElektro(p.und), [{ druecke: p.und ? ['–SF1', '–BG3'] : ['–SF3'] }], { titel: p.und ? '–SF1 und –BG3 gedrückt: Zylinder spannt' : '–SF3 gedrückt: Zylinder spannt' }),
  }),
  task({
    id: 'ep20', karte: 'verdrahten', stufe: 3, familie: 'kette', src: 'nach Rechenbuch Metall S. 113',
    title: 'Gitterabsperrung von zwei Stellen',
    gen: () => ({ o: mische(4), o2: mische(3) }),
    draw: gitterBild,
    text: () => 'Ein Gitter sperrt den Weg zu einer Anlage. Zylinder ausgefahren = Gitter unten. <b>Ab</b> geht es mit –SF1 oder –SF2, aber nur aus der Lage ganz oben (–BG1). <b>Auf</b> geht es mit –SF3 oder –SF4. Kurz tippen genügt immer. Klemmt –SF1 oder –SF2 und bleibt gedrückt, muss das Gitter trotzdem hochfahren und oben bleiben, <b>solange du «Auf» hältst</b>. a) Verdrahte den Plan mit Impulsventil. b) und c) Denk an einen Stromausfall.',
    asks: (p) => [
      schaltplan({ ...gitter, k: 'a) Stromlaufplan verdrahten' }),
      frage('b) Das Gitter ist unten. Der Strom fällt aus, Druckluft ist noch da. Was macht das Gitter?', p.o, 'Es bleibt ganz unten', [
        ['Es fährt ganz nach oben', 'Dafür müsste –MB2 Strom haben. Ohne Strom schaltet das Impulsventil nicht um.'],
        ['Es bleibt auf halber Höhe', 'Das Ventil bleibt in seiner Stellung. Die Druckluft hält den Kolben vorne.'],
        ['Es fährt auf und wieder ab', 'Ohne Strom schaltet kein Magnet. Es bewegt sich nichts.'],
      ]),
      frage('c) Bei Stromausfall soll das Gitter von selbst nach oben fahren. Welches 5/2-Ventil passt?', p.o2, 'Ein Magnet und eine Rückstellfeder', [
        ['Zwei Magnete ohne Rückstellfeder', 'Das ist das Impulsventil. Es bleibt ohne Strom stehen.'],
        ['Ein Magnet und ein Handhebel', 'Auch hier bleibt das Ventil stehen, bis jemand den Hebel bewegt.'],
      ]),
    ],
    tipps: () => ['Schreibe zuerst auf, wann –MB1 und wann –MB2 Strom haben soll.', '«oder» = parallel. «nur aus der Lage oben» = in Reihe.', '–BG1 muss für beide Taster gelten. Er liegt also hinter dem Punkt, wo –SF1 und –SF2 zusammenkommen.'],
    loesung: () => ['Ab: –MB1 = (–SF1 ∨ –SF2) ∧ –BG1. Zwei Taster parallel, danach –BG1 in Reihe.', 'Auf: –MB2 = –SF3 ∨ –SF4. Zwei Taster parallel.', 'Klemmt ein Taster «Ab», öffnet –BG1 trotzdem beim Ausfahren (siehe Bild). –MB1 ist dann stromlos und –MB2 kann umschalten. Oben schliesst –BG1 wieder. Lässt du «Auf» jetzt los, fährt das Gitter wieder ab, solange der Taster klemmt.', 'b) Das Impulsventil behält die letzte Stellung. Das Gitter bleibt unten.', 'c) Mit Rückstellfeder fährt das Gitter ohne Strom nach oben, solange noch Druckluft da ist. So verlangt es die Aufgabe im Rechenbuch. Dann muss aber ein Relais den kurzen Tastendruck speichern: siehe Karte «Selbsthaltung verdrahten».'],
    loesungsbild: () => zustandsbild(gitter, [{ druecke: ['–SF2'] }], { titel: '–SF2 klemmt, Gitter unten: –BG1 ist offen, –MB1 stromlos' }),
  }),
];
