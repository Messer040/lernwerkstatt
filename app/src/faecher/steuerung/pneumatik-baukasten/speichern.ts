// Karte «Signale speichern», pb24–pb29. Anleitung: docs/SCHALTPLAN.md.
// Referenz: RB S. 111 Tabelle 1 (löschdominant), RB S. 112 Tabelle 1 (setzdominant), RB S. 113 Nr. 1, 3 und 4.
import { blatt, C, el, line, txt } from '../../../core/draw/svg';
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { E, NICHT, ODER, UND, schreibe, speicherAusdruck, type Ausdruck, type Dominanz } from '../logik/logik';
import { planBild, schaltplan, zustandsbild, type PlanDef, type PlatzDef } from '../schaltung/plan';
import type { TVentil } from '../schaltung/teile';
import { bg1, HINWEIS, impuls, sig, zweiStarts, zylBG } from './endlagen';

const RB = (s: string) => `nach Rechenbuch Metall S. ${s}`;
/** 3/2-Ventil mit Durchfluss-Ruhestellung: in Ruhe 1 → 2, betätigt gesperrt. */
const offen = (n: string, x: number, y: number, links: TVentil['links'] = 'druckknopf'): TVentil => ({ ...sig(n, x, y, links), art: '3/2o' });
const feder52 = (x: number, y: number): TVentil => ({ t: 'ventil', n: '–QM1', x, y, art: '5/2', links: 'pneu', rechts: 'feder' });

/** Platz: Ruhestellung des Ventils, das den Speicher löscht. */
const ruhe = (n: string, wer: string): PlatzDef => ({
  teil: n, name: `3/2-Wegeventil am Platz ${n}`,
  optionen: [
    { id: 'zu', label: 'Sperr-Ruhestellung', aendert: { art: '3/2' }, msg: `In Ruhe lässt es keine Luft durch. Dann kann sich das Signal nie halten.` },
    { id: 'offen', label: 'Durchfluss-Ruhestellung', aendert: { art: '3/2o' }, msg: 'In Ruhe strömt die Luft von 1 nach 2.' },
  ],
  richtig: 'offen', warum: `${wer} soll das Signal unterbrechen. In Ruhe muss die Luft also durch. Betätigt sperrt das Ventil (NICHT).`,
});

/** Selbsthaltung mit 3/2-Stellglied und einfachwirkendem Zylinder. */
const selbst = (d: Dominanz): PlanDef => (d === 'loesch' ? {
  hoehe: 620,
  teile: [
    { t: 'zyl', n: '–MM1', x: 255, y: 40, ew: true, b: 140 },
    { t: 'ventil', n: '–QM1', x: 255, y: 170, art: '3/2', links: 'pneu', rechts: 'feder' },
    offen('–SJ2', 75, 280), { t: 'kh', n: '–KH1', x: 140, y: 400, art: 'oder' }, sig('–SJ1', 165, 480),
    { t: 'quelle', x: 15, x2: 395, y: 590 },
  ],
  fest: ['P > –SJ1.1', 'P > –QM1.1', '–QM1.2 > –MM1.A'],
  plaetze: [ruhe('–SJ2', '–SJ2')],
  soll: [
    ['–SJ1.2 > –KH1.r', 'Das Einschaltsignal geht auf einen Eingang des Wechselventils.'],
    ['–KH1.a > –SJ2.1', '–SJ2 liegt hinter der ODER-Verknüpfung. So unterbricht er beide Wege.'],
    ['–SJ2.2 > –QM1.L', 'Kommt die Luft durch –SJ2, schaltet das Stellglied.'],
    ['–QM1.2 > –KH1.l', 'Rückführung: Der Ausgang hält sich über das Wechselventil selbst.'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SJ1'], dann: { '–MM1': 1 } }, { tippe: ['–SJ2'], dann: { '–MM1': 0 } }] },
    { name: 'Beide Taster', schritte: [{ druecke: ['–SJ1', '–SJ2'], dann: { '–MM1': 0 } }] },
  ],
} : {
  hoehe: 600,
  teile: [
    { t: 'zyl', n: '–MM1', x: 350, y: 40, ew: true, b: 130 },
    { t: 'ventil', n: '–QM1', x: 352, y: 170, art: '3/2', links: 'pneu', rechts: 'feder' },
    { t: 'kh', n: '–KH1', x: 225, y: 320, art: 'oder' }, offen('–SJ2', 90, 430), sig('–SJ1', 265, 430),
    { t: 'quelle', x: 60, x2: 460, y: 560 },
  ],
  fest: ['P > –SJ1.1', 'P > –QM1.1', '–QM1.2 > –MM1.A'],
  plaetze: [ruhe('–SJ2', '–SJ2')],
  soll: [
    ['–SJ1.2 > –KH1.r', 'Das Einschaltsignal geht direkt auf das Wechselventil. –SJ2 kann es nicht sperren.'],
    ['–KH1.a > –QM1.L', 'Der Ausgang des Wechselventils schaltet das Stellglied.'],
    ['–QM1.2 > –SJ2.1', 'Rückführung: Die Luft vom Ausgang läuft zuerst durch –SJ2.'],
    ['–SJ2.2 > –KH1.l', '–SJ2 sperrt nur den Halteweg, nicht das Einschaltsignal.'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SJ1'], dann: { '–MM1': 1 } }, { tippe: ['–SJ2'], dann: { '–MM1': 0 } }] },
    { name: 'Beide Taster', schritte: [{ druecke: ['–SJ1', '–SJ2'], dann: { '–MM1': 1 } }] },
  ],
});

/** Schwenkantrieb nach Funktionsplan: 14 = (An ∧ NICHT –BG2) ∨ (–SJ1 ∧ –BG1). */
const schwenk: PlanDef = {
  hoehe: 710,
  teile: [
    zylBG(285.4, 50, 140), feder52(309, 180),
    { t: 'kh', n: '–KH1', x: 200, y: 310, art: 'oder' },
    offen('–BG2', 72, 420, 'rolle'), bg1(254, 420), sig('–SJ1', 204, 540),
    { t: 'quelle', x: 42, x2: 455, y: 660 },
  ],
  fest: ['P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'],
  plaetze: [ruhe('–BG2', 'Die Endlage –BG2')],
  soll: [
    ['P > –SJ1.1', 'Der Starttaster braucht Druckluft.'],
    ['–SJ1.2 > –BG1.1', 'Start UND 0°: –SJ1 und –BG1 liegen in Reihe.'],
    ['–BG1.2 > –KH1.r', 'Das Startsignal geht auf einen Eingang der ODER-Verknüpfung.'],
    ['–KH1.a > –QM1.L', 'Der Ausgang der ODER-Verknüpfung steuert Anschluss 14.'],
    ['–QM1.4 > –BG2.1', 'Der alte Zustand liegt am Anschluss 4. Er wird zurückgeführt.'],
    ['–BG2.2 > –KH1.l', 'Alter Zustand UND NICHT 180°: Die Rückführung läuft durch –BG2.'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SJ1'], weg: { '–MM1': [0, 1, 0] } }, { tippe: ['–SJ1'], weg: { '–MM1': [0, 1, 0] } }] },
    { schritte: [{ druecke: ['–SJ1'], weg: { '–MM1': 'dauernd' } }] },
  ],
};

/** Impulsventil durch Federventil ersetzt: zwei Starttaster, –BG1, Selbsthaltung, –BG2 löscht. */
const umbau: PlanDef = {
  k: 'b) Neuer Plan mit Federventil',
  hoehe: 810,
  teile: [
    zylBG(326.4, 50, 140), feder52(350, 180),
    offen('–BG2', 155, 290, 'rolle'), { t: 'kh', n: '–KH2', x: 220, y: 410, art: 'oder' }, bg1(294, 460),
    { t: 'kh', n: '–KH1', x: 210, y: 590, art: 'oder' }, sig('–SJ1', 60, 670), sig('–SJ2', 230, 670),
    { t: 'quelle', x: 30, x2: 480, y: 780 },
  ],
  fest: ['P > –SJ1.1', 'P > –SJ2.1', 'P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B', '–SJ1.2 > –KH1.l', '–SJ2.2 > –KH1.r', '–KH1.a > –BG1.1'],
  plaetze: [ruhe('–BG2', 'Die Endlage –BG2')],
  soll: [
    ['–BG1.2 > –KH2.r', 'Das Startsignal bleibt, wie es war. Es geht jetzt auf das zweite Wechselventil.'],
    ['–KH2.a > –BG2.1', '–BG2 liegt hinter der ODER-Verknüpfung und kann das Signal löschen.'],
    ['–BG2.2 > –QM1.L', 'Solange –BG2 frei ist, kommt die Luft bis Anschluss 14.'],
    ['–QM1.4 > –KH2.l', 'Selbsthaltung: Der Ausgang 4 ersetzt den Taster, wenn er losgelassen ist.'],
  ],
  faelle: [
    { schritte: [{ tippe: ['–SJ1'], weg: { '–MM1': [0, 1, 0] } }] },
    { schritte: [{ tippe: ['–SJ2'], weg: { '–MM1': [0, 1, 0] } }] },
    // Ohne –BG1 bliebe der Zylinder hier vorne stehen
    { schritte: [{ druecke: ['–SJ1'], weg: { '–MM1': 'dauernd' } }] },
  ],
};

/** Zwei Lösungen für EIN (–SJ1) und AUS (–SJ2) mit doppeltwirkendem Zylinder. */
const einAus = (imp: boolean): PlanDef => (imp ? {
  hoehe: 480,
  teile: [{ t: 'zyl', n: '–MM1', x: 200, y: 40 }, impuls(200, 180), sig('–SJ1', 90, 320), sig('–SJ2', 352, 320), { t: 'quelle', x: 60, x2: 460, y: 430 }],
  fest: ['P > –SJ1.1', 'P > –SJ2.1', 'P > –QM1.1'],
  soll: ['–SJ1.2 > –QM1.L', '–SJ2.2 > –QM1.R', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'], faelle: [],
} : {
  hoehe: 620,
  teile: [
    { t: 'zyl', n: '–MM1', x: 275, y: 40, b: 140 }, feder52(255, 170),
    offen('–SJ2', 75, 280), { t: 'kh', n: '–KH1', x: 140, y: 400, art: 'oder' }, sig('–SJ1', 165, 480), { t: 'quelle', x: 15, x2: 395, y: 590 },
  ],
  fest: ['P > –SJ1.1', 'P > –QM1.1', '–QM1.4 > –MM1.A', '–QM1.2 > –MM1.B'],
  soll: ['–SJ1.2 > –KH1.r', '–KH1.a > –SJ2.1', '–SJ2.2 > –QM1.L', '–QM1.4 > –KH1.l'], faelle: [],
});

// ---------- Funktionsplan des Schwenkantriebs (Referenz: RB S. 113 Bild 1, eigene Anordnung) ----------
function funktionsplan(): SVGSVGElement {
  const s = blatt(290, 'Funktionsplan Schwenkantrieb'), W = { 'stroke-width': 2 }, F = { 'font-size': 20, 'font-weight': 600 };
  const L = (...p: number[]) => { for (let i = 0; i + 3 < p.length; i += 2) line(s, p[i], p[i + 1], p[i + 2], p[i + 3], W); };
  const kasten = (x: number, y: number, t: string) => { s.append(el('rect', { x, y, width: 70, height: 80, fill: '#fff', stroke: C.INK, ...W })); txt(s, x + 35, y + 47, t, { ...F, 'font-size': 22, 'text-anchor': 'middle' }); };
  const punkt = (x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 4, fill: C.INK }));
  const name = (y: number, t: string) => txt(s, 160, y + 7, t, { ...F, 'text-anchor': 'end' });
  const zustand = (x: number, y: number, tief: string, anker: string) => { txt(s, x, y, 'A', { ...F, 'text-anchor': anker }).innerHTML = `A<tspan dy="5" font-size="18">${tief}</tspan>`; };
  kasten(250, 50, '&'); kasten(250, 175, '&'); kasten(400, 110, '≥1');
  L(170, 70, 250, 70); L(170, 110, 238, 110); s.append(el('circle', { cx: 244, cy: 110, r: 6, fill: '#fff', stroke: C.INK, ...W }));
  L(170, 195, 250, 195); L(170, 235, 250, 235);
  L(320, 90, 360, 90, 360, 130, 400, 130); L(320, 215, 360, 215, 360, 170, 400, 170);
  L(470, 150, 580, 150); L(510, 150, 510, 20, 210, 20, 210, 70); punkt(510, 150); punkt(210, 70);
  zustand(160, 77, 'n', 'end'); name(110, '–BG2 (180°)'); name(195, '–SJ1 (Start)'); name(235, '–BG1 (0°)');
  zustand(525, 138, 'n+1', 'start');
  return s;
}

// ---------- Gleichungen ----------
const sub = (t: string) => t.replace(/A_n/g, 'A<sub>n</sub>');
const gl = (x: Ausdruck) => sub(`A<sub>n+1</sub> = ${schreibe(x, 'rb')}`).replace(/E1/g, '–SJ1').replace(/E2/g, '–SJ2');
const html = (a: ChoiceAsk): ChoiceAsk => ({ ...a, html: true });
const E1 = E('E1'), E2 = E('E2'), AN = E('A_n');
const DOM: Record<Dominanz, string> = { loesch: 'löschdominant', setz: 'setzdominant' };

export const AUFGABEN: Task[] = [
  task<{ i: number }>({
    id: 'pb24', karte: 'speichern', stufe: 2, familie: 'bild', src: RB('111'),
    title: 'Selbsthaltung mit Luft',
    gen: () => ({ i: pick([0, 1]) }),
    text: (p) => `${p.i ? 'Ein Zylinder öffnet die Klappe an einem Getreidesilo.' : 'Ein Zylinder hebt den Deckel einer Waschanlage für Drehteile.'} Du tippst kurz auf –SJ1: Er fährt aus und <b>bleibt ausgefahren</b>. Ein kurzer Druck auf –SJ2 lässt ihn wieder einfahren. Drückst du beide zugleich, gewinnt AUS (–SJ2). Das Stellglied –QM1 hat eine Feder, es merkt sich nichts. Wähle das Ventil für –SJ2 und baue die Selbsthaltung.`,
    asks: () => [schaltplan(selbst('loesch'))],
    tipps: () => ['Woher kann die Luft für Anschluss 12 kommen, wenn –SJ1 losgelassen ist?', 'Der Ausgang 2 von –QM1 führt über das Wechselventil zurück zum eigenen Steueranschluss.', 'AUS soll immer gewinnen: –SJ2 muss nach dem Wechselventil sitzen, dort laufen beide Wege durch.'],
    loesung: () => ['–SJ1 auf das Wechselventil, weiter durch –SJ2 auf 12: Der Zylinder fährt aus.', 'Ausgang 2 von –QM1 auf den anderen Eingang von –KH1: Das Signal hält sich selbst.', '–SJ2 ist in Ruhe offen. Gedrückt sperrt er und entlüftet 12. Die Feder schaltet zurück.', 'Reisst die Steuerleitung, wirkt das wie AUS: 12 wird drucklos, der Zylinder fährt ein.'],
    loesungsbild: () => zustandsbild(selbst('loesch'), [{ tippe: ['–SJ1'] }], { titel: '–SJ1 wieder losgelassen: Das Signal hält sich selbst' }),
  }),
  task({
    id: 'pb25', karte: 'speichern', stufe: 3, familie: 'bild', src: RB('112'),
    title: 'EIN hat Vorrang',
    gen: () => ({}),
    text: () => 'Eine Absaugklappe sitzt über einem Schweissplatz. –SJ1 öffnet sie (Zylinder fährt aus, bleibt aussen), –SJ2 schliesst sie. Es genügt je ein kurzer Druck. Drückst du beide zugleich, soll die Klappe <b>offen</b> sein: Öffnen hat Vorrang. Wähle das Ventil für –SJ2 und verbinde die setzdominante Selbsthaltung.',
    asks: () => [schaltplan(selbst('setz'))],
    tipps: () => ['Welcher Weg darf durch –SJ2 laufen, welcher nicht?', '–SJ2 darf nur den Halteweg unterbrechen.', '–SJ1 geht direkt auf das Wechselventil. –SJ2 sitzt in der Rückführung davor.'],
    loesung: () => ['–SJ1 direkt auf –KH1, der Ausgang auf 12: Öffnen wirkt immer.', 'Rückführung: Ausgang 2 von –QM1 durch –SJ2 auf den anderen Eingang von –KH1.', '–SJ2 gedrückt: Der Halteweg ist gesperrt. Ohne –SJ1 fährt der Zylinder ein.', 'Beide gedrückt: –SJ1 liefert trotzdem ein Signal. Darum heisst sie setzdominant.'],
    loesungsbild: () => zustandsbild(selbst('setz'), [{ druecke: ['–SJ1', '–SJ2'] }], { titel: 'Beide gedrückt: –SJ1 gewinnt' }),
  }),
  task<{ d: Dominanz; o: number[]; o2: number[]; o3: number[] }>({
    id: 'pb26', karte: 'speichern', stufe: 3, familie: 'umgekehrt', src: RB('111–112'),
    title: 'Plan und Gleichung',
    gen: () => ({ d: pick(['loesch', 'setz'] as const), o: mische(3), o2: mische(4), o3: mische(4) }),
    draw: (p) => planBild(selbst(p.d)),
    text: () => sub('Der Plan steuert den Schieber an einem Sandtrichter. A_n ist der Zustand <b>vor</b> dem Drücken, A<sub>n+1</sub> der Zustand <b>danach</b> (1 = Zylinder ausgefahren). ∧ heisst UND, ∨ heisst ODER, der Strich über dem Namen heisst NICHT. a) Beide Taster sind gedrückt. Was gilt? b) Welche Gleichung passt? c) Wo greift der Plan den alten Zustand A_n ab?'),
    asks: (p) => {
      const l = p.d === 'loesch';
      const s = (t: string) => sub(t).replace(/A\+/g, 'A<sub>n+1</sub>');
      return [
        html(wahl('a) beide gedrückt', p.o, s(l ? 'A+ = 0, der Zylinder ist eingefahren.' : 'A+ = 1, der Zylinder ist ausgefahren.'), [
          [s(l ? 'A+ = 1, der Zylinder ist ausgefahren.' : 'A+ = 0, der Zylinder ist eingefahren.'), l ? 'Alle Wege zu 12 laufen durch –SJ2. Gedrückt sperrt er.' : '–SJ1 hat einen eigenen Weg am –SJ2 vorbei.'],
          [s('A+ = A_n, der Zylinder bleibt, wie er war.'), 'So ist es nur, wenn kein Taster gedrückt ist.'],
        ])),
        html(wahl('b) Gleichung', p.o2, gl(speicherAusdruck(p.d)), [
          [gl(speicherAusdruck(l ? 'setz' : 'loesch')), `Das ist die ${DOM[l ? 'setz' : 'loesch']}e Selbsthaltung. Schau, ob –SJ2 vor oder nach dem Wechselventil sitzt.`],
          [gl(l ? UND(ODER(AN, NICHT(E1)), E2) : ODER(NICHT(E1), UND(E2, AN))), 'NICHT gehört zum Ventil mit Durchfluss-Ruhestellung. Das ist –SJ2.'],
          [gl(l ? ODER(UND(AN, E1), NICHT(E2)) : UND(E1, ODER(NICHT(E2), AN))), 'UND und ODER sind vertauscht. Das Wechselventil ist die ODER-Verknüpfung.'],
        ])),
        html(wahl('c) Alter Zustand kommt von', p.o3, 'Anschluss 2 von –QM1', [
          ['Anschluss 2 von –SJ1', 'Das ist das Einschaltsignal, nicht der gespeicherte Zustand.'],
          ['Anschluss 2 von –SJ2', 'Hier ist das Signal schon mit –SJ2 verknüpft.'],
          ['Ausgang von –KH1', 'Hier ist das Signal schon mit –SJ1 verknüpft.'],
        ])),
      ];
    },
    tipps: () => ['Fahre mit dem Finger alle Wege zum Steueranschluss 12 ab. Welche laufen durch –SJ2?', 'Wechselventil = ODER. Ventile hintereinander = UND. Durchfluss-Ruhestellung = NICHT.', 'Der alte Zustand wird am Ausgang des Stellglieds abgegriffen und zurückgeführt.'],
    loesung: (p) => (p.d === 'loesch'
      ? ['a) –SJ2 sitzt nach dem Wechselventil und sperrt beide Wege. 12 ist drucklos: löschdominant.', `b) (alter Zustand ODER –SJ1) UND NICHT –SJ2: ${gl(speicherAusdruck('loesch'))}`, 'c) Die Rückführung beginnt am Anschluss 2 von –QM1. Das ist der Ausgang.']
      : ['a) –SJ1 geht direkt auf das Wechselventil. –SJ2 sperrt nur die Rückführung: setzdominant.', `b) –SJ1 ODER (NICHT –SJ2 UND alter Zustand): ${gl(speicherAusdruck('setz'))}`, 'c) Die Rückführung beginnt am Anschluss 2 von –QM1. Das ist der Ausgang.']),
    loesungsbild: (p) => zustandsbild(selbst(p.d), [{ druecke: ['–SJ1', '–SJ2'] }], { titel: 'Beide Taster gedrückt' }),
  }),
  task({
    id: 'pb27', karte: 'speichern', stufe: 3, familie: 'kette', src: `${RB('113')} Nr. 1`,
    title: 'Schwenkantrieb: vom Funktionsplan zum Schaltplan',
    gen: () => ({}),
    draw: () => funktionsplan(),
    text: () => `Ein Schwenkantrieb wendet Bleche. Nach einem kurzen Druck auf –SJ1 dreht er von 0° auf 180° und <b>selbständig zurück</b>. Bleibt –SJ1 gedrückt, folgt gleich die nächste Drehung. Setze den Funktionsplan in einen Schaltplan um. A<sub>n</sub> ist der alte, A<sub>n+1</sub> der neue Zustand von –QM1. Der Antrieb ist hier als doppeltwirkender Zylinder gezeichnet: eingefahren = 0° (–BG1), ausgefahren = 180° (–BG2). –QM1 hat eine Feder. ${HINWEIS}`,
    asks: () => [schaltplan(schwenk)],
    tipps: () => ['Übersetze jedes Symbol: Womit baust du UND, ODER und NICHT in der Pneumatik?', 'ODER = Wechselventil. UND = Ventile in Reihe. NICHT = Durchfluss-Ruhestellung.', 'Der alte Zustand liegt am Anschluss 4. Von dort geht die Rückführung durch –BG2 auf –KH1.'],
    loesung: () => ['Start UND 0°: –SJ1 und –BG1 in Reihe, dann auf –KH1.', 'ODER: –KH1 ist ein Wechselventil, der Ausgang geht auf 14.', 'Alter Zustand UND NICHT 180°: von Anschluss 4 durch –BG2 (in Ruhe offen) auf den anderen Eingang.', 'Bei 180° sperrt –BG2, die Selbsthaltung fällt ab. Die Feder schaltet –QM1 zurück, der Antrieb dreht auf 0°.'],
    loesungsbild: () => zustandsbild(schwenk, [], { titel: 'Fertiger Plan in Grundstellung (0°): –BG1 betätigt' }),
  }),
  task<{ o: number[] }>({
    id: 'pb28', karte: 'speichern', stufe: 3, familie: 'kette', knobel: true, src: `${RB('113')} Nr. 3`,
    title: 'Impulsventil ersetzen',
    gen: () => ({ o: mische(4) }),
    draw: () => planBild(zweiStarts(false), 'Alter Plan mit Impulsventil'),
    text: () => `Oben: eine Prägepresse mit Impulsventil. Ein kurzer Druck auf –SJ1 <b>oder</b> –SJ2 startet, der Zylinder fährt aus und selbständig zurück. Bleibt der Taster gedrückt, folgt hinten gleich der nächste Hub. Das Impulsventil wird durch ein <b>5/2-Wegeventil mit Feder</b> ersetzt. Der Ablauf soll gleich bleiben. a) Was fehlt dem neuen Ventil? b) Wähle das Ventil für –BG2 und verbinde den neuen Plan. Die Startseite bis –BG1 ist schon fertig. ${HINWEIS}`,
    asks: (p) => [
      wahl('a) Das Federventil kann nicht', p.o, 'das Startsignal nach dem Loslassen speichern', [
        ['den Zylinder in beide Richtungen bewegen', 'Doch. Auch das Federventil versorgt abwechselnd die Anschlüsse 4 und 2.'],
        ['von einem Druckluftsignal geschaltet werden', 'Doch. Das Signal 14 schaltet es. Nur zurück geht es mit der Feder.'],
        ['die Luft aus dem Zylinder ins Freie leiten', 'Doch. Die Entlüftungen 5 und 3 sind bei beiden Ventilen vorhanden.'],
      ]),
      schaltplan(umbau),
    ],
    tipps: () => ['Was passiert mit dem Signal 14, sobald der Zylinder –BG1 verlässt?', 'Eine Selbsthaltung muss das Signal 14 übernehmen: vom Anschluss 4 zurück auf –KH2.', '–BG2 schaltet jetzt nicht mehr 12. Er unterbricht das Signal 14, wenn der Zylinder vorne ist.'],
    loesung: () => ['a) Das Federventil fällt ohne Signal sofort zurück. Es speichert nicht.', 'b) Startsignal (nach –BG1) auf –KH2, dazu als zweiter Eingang die Rückführung von Anschluss 4.', '–BG2 mit Durchfluss-Ruhestellung zwischen –KH2 und 14. Unterwegs ist er offen, das Signal hält sich.', 'Vorne sperrt –BG2 und entlüftet 14. Die Feder schaltet zurück, der Zylinder fährt ein.', 'Auch richtig: –BG2 nur in die Rückführung einbauen. Start und vordere Endlage kommen nie gleichzeitig vor.'],
    loesungsbild: () => zustandsbild(umbau, [], { titel: 'Neuer Plan in Grundstellung: –BG1 betätigt' }),
  }),
  task<{ imp: boolean; s: 0 | 1; o: number[]; o2: number[]; o3: number[] }>({
    id: 'pb29', karte: 'speichern', stufe: 2, familie: 'waswaere', src: `${RB('113')} Nr. 3 und 4`,
    title: 'Die Druckluft fällt aus',
    gen: () => ({ imp: Math.random() < 0.5, s: pick([0, 1] as const), o: mische(3), o2: mische(3), o3: mische(3) }),
    draw: (p) => zustandsbild(einAus(p.imp), [{ tippe: ['–SJ1'] }], { titel: 'Nach kurzem Druck auf –SJ1' }),
    text: (p) => `Eine Schiebetür ist mit –SJ1 geöffnet worden: Der Zylinder ist ausgefahren (Bild, orange = unter Druck). Jetzt fällt die Druckluft ganz aus und kommt nach einer Minute wieder. Niemand drückt einen Taster und niemand bewegt die Tür. a) Was macht der Zylinder, wenn die Luft wieder da ist? b) Warum? c) ${p.s ? 'Für ein Schutzgitter gilt: Ist die Luft wieder da, muss der Zylinder <b>von selbst in die Grundstellung</b> (eingefahren) fahren.' : 'Für eine andere Tür gilt: Nach dem Ausfall soll sie <b>gleich stehen wie vorher</b>, offen oder zu.'} Ein kurzer Druck soll weiterhin genügen. Welche Lösung wählst du?`,
    asks: (p) => {
      const A: [string, string][] = [
        ['Er bleibt ausgefahren stehen.', 'Schau –QM1 an: In welcher Stellung ist es, wenn die Luft wiederkommt? Hat es eine Feder?'],
        ['Er fährt selbständig ein.', 'Schau –QM1 an: Nichts drückt das Impulsventil in die andere Stellung.'],
      ];
      const G: [string, string][] = [
        ['–QM1 bleibt ohne Luft in seiner Stellung.', 'Das gilt für ein Impulsventil. Dieses Ventil hat eine Feder.'],
        ['Die Feder schaltet –QM1 ohne Luft zurück.', 'Dieses Ventil hat keine Feder, auf beiden Seiten ist ein Druckluftanschluss.'],
      ];
      const i = p.imp ? 0 : 1;
      return [
        wahl('a) Luft wieder da', p.o, A[i][0], [A[1 - i], ['Er fährt einmal ein und wieder aus.', 'Dafür bräuchte es ein neues Signal. Niemand drückt einen Taster.']]),
        wahl('b) Grund', p.o2, G[i][0], [G[1 - i], ['–SJ2 gibt ohne Luft ein Signal an –QM1.', '–SJ2 wird von Hand betätigt. Er schaltet nicht von selbst.']]),
        wahl('c) Lösung', p.o3, p.s ? 'Federventil mit Selbsthaltung' : 'Impulsventil ohne Selbsthaltung', [
          p.s ? ['Impulsventil ohne Selbsthaltung', 'Es bleibt nach dem Ausfall in der alten Stellung. Verlangt ist die Grundstellung.'] : ['Federventil mit Selbsthaltung', 'Die Selbsthaltung fällt beim Ausfall ab. Die Tür würde immer einfahren.'],
          ['Federventil ohne Selbsthaltung', 'Damit genügt ein kurzer Druck nicht. Beim Loslassen fährt der Zylinder gleich zurück.'],
        ]),
      ];
    },
    tipps: () => ['Decke die Druckluft im Bild in Gedanken ab. Welche Kraft wirkt dann noch auf –QM1?', 'Impulsventil: keine Feder, es bleibt stehen. Federventil: Die Feder schiebt es zurück.', 'Kommt die Luft wieder, zählt nur die Stellung von –QM1.'],
    loesung: (p) => [
      p.imp ? 'a) und b) Das Impulsventil speichert mechanisch, es bleibt ohne Luft in seiner Stellung. Der Zylinder bleibt ausgefahren.' : 'a) und b) Ohne Luft fällt die Selbsthaltung ab, die Feder schaltet –QM1 zurück. Kommt die Luft wieder, fährt der Zylinder ein.',
      p.s ? 'c) Grundstellung verlangt: Federventil (monostabil) mit Selbsthaltung.' : 'c) Stellung behalten: Impulsventil (bistabil). Es braucht keine Selbsthaltung.',
      'Warnung: Kommt die Luft wieder, kann sich ein Zylinder ohne Tastendruck bewegen. Hände weg, zuerst absperren und entlüften.',
    ],
    loesungsbild: (p) => zustandsbild(einAus(p.imp), [], { start: { '–MM1': p.imp ? 1 : 0, '–QM1': p.imp ? 1 : 0 }, titel: 'Luft wieder da, Endzustand' }),
  }),
];
