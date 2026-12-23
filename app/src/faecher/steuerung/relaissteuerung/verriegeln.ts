// Karte «Verriegeln und umschalten», rs10–rs14. Referenz: Automatiker-Lehrgang s086-3, s087-1, s087-2, s089-2.
import { task, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { planBild, schaltplan, zustandsbild } from '../schaltung/plan';
import * as PL from './plaene';
import { AL } from './grund';

export const REAKTION: Record<PL.Reaktion, string> = {
  K1an: '–KF1 zieht an, –PF1 leuchtet.', K1ab: '–KF1 fällt ab, –PF1 geht aus.', K2an: '–KF2 zieht an, –PF2 leuchtet.', K2ab: '–KF2 fällt ab, –PF2 geht aus.', nichts: 'Keine Reaktion.',
};
const R = Object.keys(REAKTION) as PL.Reaktion[];
export const FOLGEN: string[][] = [
  ['–SF2', '–SF4', '–SF1', '–SF4', '–SF2', '–SF3'],
  ['–SF4', '–SF1', '–SF2', '–SF3', '–SF2', '–SF1'],
  ['–SF1', '–SF4', '–SF3', '–SF2', '–SF4', '–SF1'],
  ['–SF2', '–SF3', '–SF1', '–SF4', '–SF1', '–SF3'],
];
/** Begründung pro Prüfschritt: Warum passiert genau das? */
export const grund = (taste: string, r: PL.Reaktion, vorher: PL.Reaktion[]): string => {
  const an = (k: 'K1' | 'K2') => { const l = vorher.filter((x) => x.startsWith(k)); return l[l.length - 1] === `${k}an`; };
  if (r === 'K1an') return '–KF2 ist abgefallen, sein Öffner ist zu. –KF1 zieht an und hält sich selbst.';
  if (r === 'K2an') return '–KF1 ist abgefallen, sein Öffner ist zu. –KF2 zieht an und hält sich selbst.';
  if (r === 'K1ab') return '–SF1 unterbricht den Zweig von –KF1. Die Selbsthaltung ist gelöscht.';
  if (r === 'K2ab') return '–SF3 unterbricht den Zweig von –KF2. Die Selbsthaltung ist gelöscht.';
  if (taste === '–SF2') return an('K2') ? '–KF2 ist angezogen. Sein Öffner sperrt die Spule –KF1 (Verriegelung).' : '–KF1 ist schon angezogen.';
  if (taste === '–SF4') return an('K1') ? '–KF1 ist angezogen. Sein Öffner sperrt die Spule –KF2 (Verriegelung).' : '–KF2 ist schon angezogen.';
  return taste === '–SF1' ? '–SF1 wirkt nur auf –KF1. Dieses Relais ist schon abgefallen.' : '–SF3 wirkt nur auf –KF2. Dieses Relais ist schon abgefallen.';
};

export const AUFGABEN: Task[] = [
  task({
    id: 'rs10', karte: 'verriegeln', stufe: 2, familie: 'bild', src: `${AL('86')} (eigenes Hallentor)`,
    title: 'Hallentor: nie auf und zu gleichzeitig',
    gen: () => ({}),
    text: () => 'Ein Motor öffnet und schliesst ein Hallentor. Das Schütz –QA1 schaltet «auf» (–SF2), das Schütz –QA2 schaltet «zu» (–SF3). –SF1 ist HALT. Ziehen beide Schütze gleichzeitig an, gibt es im Motorstromkreis einen Kurzschluss. Darum muss jedes Schütz das andere <b>sperren</b>. Wähle die zwei Sperrkontakte und verdrahte sie.',
    asks: () => [schaltplan(PL.tor)],
    tipps: () => ['Ist –QA1 angezogen, darf an die Spule –QA2 kein Strom kommen. Welcher Kontakt öffnet beim Anziehen?', 'Der Sperrkontakt vor der Spule –QA1 gehört zu –QA2, und umgekehrt.', 'Weg: EIN-Taster → Öffner des anderen Schützes → eigene Spule.'],
    loesung: () => ['Vor jeder Spule liegt ein Öffner des <b>anderen</b> Schützes.', 'Zieht –QA1 an, öffnet 21–22 vor der Spule –QA2. –SF3 bleibt ohne Wirkung.', 'Erst nach HALT (–SF1) fällt –QA1 ab, und –SF3 wirkt wieder.', 'Diese gegenseitige Sperre heisst Verriegelung. Beispiele: Links-/Rechtslauf, tiefe/hohe Drehzahl.'],
    loesungsbild: () => zustandsbild(PL.tor, [{ tippe: ['–SF2'] }], { titel: '–QA1 ist angezogen und sperrt –QA2' }),
  }),
  task<{ i: number; o: number[] }>({
    id: 'rs11', karte: 'verriegeln', stufe: 2, familie: 'kette', src: AL('87'),
    title: 'Prüfprotokoll ausfüllen',
    gen: erst({ i: 0, o: [0, 1, 2, 3, 4] }, () => ({ i: pick([0, 1, 2, 3]), o: [0, 1, 2, 3, 4] })),
    draw: () => planBild(PL.verriegelt(), 'Verriegelungsschaltung zum Prüfen'),
    text: (p) => `Vor der Übergabe wird die Schaltung geprüft. Ein Prüfprotokoll hält fest: Taste, erwartete Reaktion, in Ordnung oder nicht. Am Anfang sind beide Relais abgefallen. Du tippst die Taster nacheinander kurz an: <b>${FOLGEN[p.i].join(' → ')}</b>. Fülle die Spalte «erwartete Reaktion» aus.`,
    asks: (p) => {
      const f = FOLGEN[p.i], r = PL.protokoll(PL.verriegelt(), f);
      return f.map((t, k) => ({ kind: 'choice' as const, k: `Schritt ${k + 1}: ${t} betätigen`, opts: R.map((x) => REAKTION[x]), a: R.indexOf(r[k]), why: R.map((x) => (x === r[k] ? undefined : grund(t, r[k], r.slice(0, k)))) }));
    },
    tipps: () => ['Notiere nach jedem Schritt, welches Relais angezogen ist. Der nächste Schritt baut darauf auf.', '–SF1 und –SF2 gehören zu –KF1, –SF3 und –SF4 zu –KF2.', 'Ist ein Relais angezogen, sperrt sein Öffner das andere.'],
    loesung: (p) => { const f = FOLGEN[p.i], r = PL.protokoll(PL.verriegelt(), f); return [...f.map((t, k) => `${k + 1}. ${t}: ${REAKTION[r[k]]} ${grund(t, r[k], r.slice(0, k))}`), '«Keine Reaktion» gehört auch ins Protokoll. Gerade so prüft man die Verriegelung.']; },
    loesungsbild: (p) => zustandsbild(PL.verriegelt(), [{ tippe: [FOLGEN[p.i][0]] }], { titel: `Zustand nach dem ersten Schritt (${FOLGEN[p.i][0]})` }),
  }),
  task({
    id: 'rs12', karte: 'verriegeln', stufe: 3, familie: 'bild', src: AL('89'),
    title: 'Betriebsart umschalten ohne AUS',
    gen: () => ({}),
    text: () => 'Eine Fräsmaschine hat zwei Betriebsarten: –SF2 wählt «Rüsten» (–PF1), –SF3 wählt «Automatik» (–PF2). Anders als bei der Verriegelung soll man <b>direkt umschalten</b> können: Die neue Wahl löscht die alte, ohne dass man zuerst AUS drückt. –SF1 schaltet beide aus. Verdrahte.',
    asks: () => [schaltplan(PL.umschalten)],
    tipps: () => ['Der EIN-Taster muss sein Relais immer einschalten können. Darf vor ihm ein Sperrkontakt liegen?', 'Der Öffner des anderen Relais soll nur die Selbsthaltung unterbrechen.', 'Haltepfad von –KF1: 13–14 von –KF1, dann 21–22 von –KF2, dann Spule –KF1.'],
    loesung: () => ['–SF2 und –SF3 gehen direkt auf ihre Spule.', 'Im Haltepfad liegt zusätzlich der Öffner des anderen Relais.', 'Drückst du –SF3, zieht –KF2 an. Sein Öffner reisst die Selbsthaltung von –KF1 ab. –KF1 fällt ab.', 'Jetzt ist der Öffner von –KF1 wieder zu, und –KF2 hält sich selbst.', 'Unterschied: Verriegelung = Öffner vor der Spule. Umschalten = Öffner im Haltepfad.'],
    loesungsbild: () => zustandsbild(PL.umschalten, [{ tippe: ['–SF2'] }, { tippe: ['–SF3'] }], { titel: 'Zuerst –SF2, dann –SF3: Es wurde umgeschaltet' }),
  }),
  task<{ o: number[]; o2: number[]; o3: number[] }>({
    id: 'rs13', karte: 'verriegeln', stufe: 3, familie: 'begruenden', src: `${AL('86 und 89')} (verglichen)`,
    title: 'Reicht das für Links- und Rechtslauf?',
    gen: () => ({ o: mische(4), o2: mische(3), o3: mische(4) }),
    draw: () => planBild(PL.umschalten, 'Umschalten ohne AUS'),
    text: () => 'Jemand will mit dieser Umschalt-Schaltung einen Motor steuern: –KF1 = Linkslauf, –KF2 = Rechtslauf. Beide Schütze zusammen verbinden zwei Aussenleiter direkt.<br>a) Was passiert, wenn –SF2 und –SF3 <b>gleichzeitig</b> gedrückt werden?<br>b) Was heisst das für den Motorstromkreis?<br>c) Wie verhinderst du es?',
    asks: (p) => [
      wahl('a) Beide gedrückt', p.o, 'Beide Relais ziehen an.', [['Nur –KF1 zieht an.', 'Vor der Spule –KF2 liegt kein Sperrkontakt. –SF3 geht direkt auf die Spule.'], ['Nur –KF2 zieht an.', 'Vor der Spule –KF1 liegt kein Sperrkontakt. –SF2 geht direkt auf die Spule.'], ['Kein Relais zieht an.', 'Der Strom kommt über jeden Taster direkt zur Spule.']]),
      wahl('b) Im Motorstromkreis', p.o2, 'Es gibt einen Kurzschluss.', [['Der Motor bleibt einfach stehen.', 'Zwei Aussenleiter sind verbunden. Da fliesst ein sehr hoher Strom.'], ['Der Motor läuft doppelt so schnell.', 'Die Drehzahl hängt vom Netz ab, nicht von zwei Schützen.']]),
      wahl('c) Abhilfe', p.o3, 'Öffner des anderen Relais direkt vor jede Spule', [['Schliesser des anderen Relais direkt vor jede Spule', 'So könnte keines der Relais je anziehen.'], ['Öffner des eigenen Relais direkt vor jede Spule', 'Das Relais würde sich selbst abschalten und rattern.'], ['Zweiter AUS-Taster in Reihe zum ersten', 'Er hilft nicht, wenn jemand beide EIN-Taster drückt.']]),
    ],
    tipps: () => ['Verfolge den Strom von –SF2 zur Spule –KF1. Welche Kontakte liegen dazwischen?', 'Die Öffner im Haltepfad wirken nur auf die Selbsthaltung, nicht auf den Taster.', 'Vergleiche mit dem Hallentor: Dort liegt der Öffner vor der Spule.'],
    loesung: () => ['a) Beide ziehen an. Jeder Taster speist seine Spule direkt.', 'b) Kurzschluss zwischen zwei Aussenleitern (400 V). Die Sicherung löst aus, Schützkontakte können verschweissen.', 'c) Verriegelung: Öffner des anderen Relais direkt vor die Spule. Bei Schützen kommt oft noch eine mechanische Sperre dazu.', 'Warnung: 400 V sind lebensgefährlich. Den Motorstromkreis baut und prüft nur eine Elektrofachperson.'],
    loesungsbild: () => zustandsbild(PL.umschalten, [{ druecke: ['–SF2', '–SF3'] }], { titel: 'Beide Taster gedrückt: Beide Relais sind angezogen' }),
  }),
  task<{ o: number[]; o2: number[]; o3: number[] }>({
    id: 'rs14', karte: 'verriegeln', stufe: 3, familie: 'fehler', src: `${AL('86')} (Fehler eingebaut)`,
    title: 'Das Relais rattert',
    gen: () => ({ o: mische(4), o2: mische(3), o3: mische(3) }),
    draw: () => planBild(PL.verriegelt(true), 'So wurde verdrahtet'),
    text: () => 'Eine Verriegelung wurde frisch verdrahtet. Schau die zwei Öffner 21–22 vor den Spulen genau an.<br>a) Was passiert, wenn du –SF2 drückst und hältst?<br>b) Was ist falsch?<br>c) Wo wird dieser Effekt absichtlich genutzt?',
    asks: (p) => [
      wahl('a) –SF2 gehalten', p.o, '–KF1 zieht dauernd an und fällt wieder ab.', [['–KF1 zieht an und hält sich selbst.', 'Beim Anziehen öffnet –KF1 seinen eigenen Öffner. Die Spule verliert den Strom.'], ['–KF1 zieht nie an, nichts passiert.', 'In Ruhe ist der Öffner geschlossen. Die Spule bekommt zuerst Strom.'], ['–KF1 und –KF2 ziehen beide an.', '–SF2 speist nur den Zweig von –KF1.']]),
      wahl('b) Fehler', p.o2, 'Die beiden Öffner sind miteinander vertauscht.', [['Die beiden Öffner müssten Schliesser sein.', 'Ein Schliesser vor der Spule liesse das Relais nie anziehen.'], ['Die beiden Haltekontakte sind vertauscht.', 'Die Kontakte 13–14 stimmen: –KF1 hält –KF1, –KF2 hält –KF2.']]),
      wahl('c) Genutzt bei', p.o3, 'einer alten Türglocke mit Klöppel', [['einem Motorschutz mit Bimetall', 'Das Bimetall löst einmal aus, wenn es zu heiss wird.'], ['einem Treppenlicht mit Zeitrelais', 'Das Zeitrelais schaltet einmal ein und einmal aus.']]),
    ],
    tipps: () => ['Welches Relais öffnet den Kontakt vor der Spule –KF1?', 'Spiele es langsam durch: Spule hat Strom → Anker zieht an → Öffner öffnet → …', 'Ein Sperrkontakt gehört immer zum anderen Relais.'],
    loesung: () => ['a) Strom fliesst → –KF1 zieht an → sein eigener Öffner unterbricht → –KF1 fällt ab → der Öffner schliesst → alles beginnt neu. Das Relais rattert.', 'b) Vor der Spule –KF1 gehört der Öffner von –KF2, und umgekehrt. Hier sind sie vertauscht.', 'c) Die elektrische Glocke unterbricht sich selbst. Der Anker schlägt dabei schnell auf die Glocke.', 'Rattern verschleisst die Kontakte. Zuerst abschalten, dann suchen.'],
    loesungsbild: () => zustandsbild(PL.verriegelt(), [{ tippe: ['–SF2'] }], { titel: 'Richtig: Öffner vom anderen Relais' }),
  }),
];
