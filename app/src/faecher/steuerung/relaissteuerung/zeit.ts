// Karte «Zeitrelais und Funktionsdiagramm», rs15–rs19. Referenz: Automatiker-Lehrgang s091-1 bis s094-1.
// Nicht doppelt zu Elektropneumatik ep29–ep33: Dort Zeitrelais mit Zylindern und Schaltzeichen, hier Leuchten, Mehrfachimpulse und Kombination mit Selbsthaltung.
import { task, type NumAsk, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { planBild, schaltplan, zustandsbild } from '../schaltung/plan';
import { funktionsdiagramm, type Dia } from './bilder';
import * as PL from './plaene';
import { AL } from './grund';

const sek = (k: string, v: number): NumAsk => ({ k, unit: 's', v, exakt: true, d: 0 });

// ---------- rs16: mehrere Impulse ----------
/** Einschaltzeiten des verzögerten Kontakts aus den Zeiten des Schalters. */
export function verzoegert(an: [number, number][], tv: number, abfall: boolean): [number, number][] {
  if (!abfall) return an.filter(([a, b]) => b - a > tv).map(([a, b]) => [a + tv, b]);
  const r: [number, number][] = [];
  for (const [a, b] of an) { const l = r[r.length - 1]; if (l && a <= l[1]) l[1] = b + tv; else r.push([a, b + tv]); }
  return r;
}
export const dauer = (x: [number, number][]) => x.reduce((s, [a, b]) => s + b - a, 0);
export interface P16 { abfall: boolean; tv: number; an: [number, number][]; o: number[] }
export const dia16 = (p: P16, zeige = false): Dia => ({
  titel: 'Funktionsdiagramm mit zwei Signalen', max: 20, skala: 2, hilfe: p.an.flat(),
  baender: [{ n: '–SF1', an: p.an }, { n: '–PF1', an: p.an }, { n: '–PF2', an: zeige ? verzoegert(p.an, p.tv, p.abfall) : [], frage: !zeige }],
});
const FAELLE16: Omit<P16, 'o'>[] = [
  { abfall: false, tv: 3, an: [[1, 9], [13, 15]] }, { abfall: false, tv: 4, an: [[2, 5], [8, 18]] }, { abfall: false, tv: 5, an: [[1, 10], [12, 16]] },
  { abfall: true, tv: 3, an: [[1, 5], [11, 15]] }, { abfall: true, tv: 4, an: [[2, 6], [8, 13]] }, { abfall: true, tv: 5, an: [[1, 4], [7, 12]] }, { abfall: true, tv: 2, an: [[2, 7], [12, 16]] },
];
/** Verschmelzen die zwei Lichtzeiten von –PF2 zu einer? */
export const verschmolzen = (p: P16) => p.abfall && verzoegert(p.an, p.tv, true).length === 1;

// ---------- rs19 ----------
export interface P19 { tv: number; t1: number; t2: number; o: number[] }
export const dia19 = (p: P19, zeige = true): Dia => ({
  titel: 'Ablauf bis zum Ausschalten', max: 14, skala: 2, hilfe: [1, 1 + p.t1],
  baender: [{ n: '–SF1', an: [[1, 1.4]] }, { n: '–SF2', an: [[1 + p.t1, 1.4 + p.t1]] }, { n: '–PF1', an: zeige ? [[1, 1 + p.t1]] : [], frage: !zeige }, { n: '–PF2', an: zeige ? [[1 + p.tv, 1 + p.t1]] : [], frage: !zeige }],
});

export const AUFGABEN: Task[] = [
  task<{ t: number }>({
    id: 'rs15', karte: 'zeit', stufe: 2, familie: 'bild', src: `${AL('91–92')} (eigenes Förderband)`,
    title: 'Zuerst warnen, dann anlaufen',
    gen: erst({ t: 5 }, () => ({ t: pick([3, 5, 8]) })),
    text: (p) => `Ein langes Förderband darf nicht plötzlich anlaufen. Nach dem Einschalten von –SF1 (rastend) soll die Warnleuchte –PF1 <b>sofort</b> brennen. Das Band (Schütz –QA1) läuft erst <b>${p.t} s später</b> an. Beim Ausschalten gehen beide sofort aus. Wähle das Zeitrelais und verdrahte.`,
    asks: () => [schaltplan(PL.anlaufwarnung)],
    tipps: () => ['Soll der Kontakt später schliessen oder später öffnen?', 'Die Warnleuchte wartet nicht. Sie liegt parallel zur Spule des Zeitrelais.', 'Der verzögerte Schliesser 17–18 schaltet das Schütz –QA1.'],
    loesung: (p) => ['Anzugverzögert (auch einschaltverzögert): Die Spule hat sofort Strom, der Kontakt schaltet erst nach der Zeit.', '–PF1 liegt parallel zur Spule –KF1 und brennt sofort.', `Nach ${p.t} s schliesst 17–18, das Schütz –QA1 zieht an und das Band läuft.`, 'Beim Ausschalten fällt das Zeitrelais sofort ab. Die Zeit beginnt beim nächsten Mal wieder bei null.', 'Schaltzeichen: Feld mit Kreuz = anzugverzögert, schwarzes Feld = abfallverzögert.'],
    loesungsbild: (p) => zustandsbild(PL.anlaufwarnung, [{ druecke: ['–SF1'] }], { titel: `Nach ${p.t} s: Das Band läuft`, }),
  }),
  task<P16>({
    id: 'rs16', karte: 'zeit', stufe: 2, familie: 'rechnen', src: `${AL('91')} (mit zwei Signalen)`,
    title: 'Wie lange leuchtet –PF2?',
    gen: erst({ ...FAELLE16[0], o: [0, 1, 2] }, () => ({ ...pick(FAELLE16), o: mische(3) })),
    draw: (p) => funktionsdiagramm(dia16(p)),
    text: (p) => `Ein Schalter –SF1 steuert ein <b>${p.abfall ? 'abfallverzögertes' : 'anzugverzögertes'}</b> Zeitrelais mit t_V = ${p.tv} s. –PF1 hängt direkt am Schalter. –PF2 hängt am verzögerten Schliesser. Der Schalter wird zweimal betätigt. Zeichne das Band für –PF2 zuerst selbst auf ein Blatt.<br>a) Wie lange leuchtet –PF2 insgesamt?<br>b) Wie oft geht –PF2 an?`,
    asks: (p) => {
      const n = verzoegert(p.an, p.tv, p.abfall).length;
      return [sek('a) –PF2 leuchtet', dauer(verzoegert(p.an, p.tv, p.abfall))), wahl('b) –PF2 geht an', p.o, n === 1 ? 'einmal' : 'zweimal', [
        n === 1 ? ['zweimal', p.abfall ? 'Die Pause ist kürzer als t_V. Das Relais fällt dazwischen gar nicht ab.' : 'Ein Signal ist kürzer als t_V. Dabei zieht das Relais nie an.'] : ['einmal', 'Die Pause ist länger als t_V. Das Relais fällt dazwischen ab.'], ['gar nie', 'Mindestens ein Signal genügt, damit das Relais anzieht.']])];
    },
    fehler: (p) => {
      const v = dauer(verzoegert(p.an, p.tv, p.abfall)), e = dauer(p.an);
      return [
        { ask: 0, v: e, msg: 'So lange ist der Schalter ein. –PF2 ist verzögert.' },
        { ask: 0, v: p.abfall ? e - 2 * p.tv : e + 2 * p.tv, msg: p.abfall ? 'Abfallverzögert heisst: Die Zeit kommt hinten dazu.' : 'Anzugverzögert heisst: Die Zeit fehlt am Anfang.' },
        ...(p.abfall ? [{ ask: 0, v: e + 2 * p.tv, msg: 'Die Pause ist kürzer als t_V. Der erste Nachlauf ist darum nicht ganz abgelaufen.' }] : [{ ask: 0, v: e - 2 * p.tv, msg: 'Ein Signal ist kürzer als t_V. Es zählt nicht, auch nicht negativ.' }]),
      ].filter((f) => f.v > 0 && f.v !== v);
    },
    tipps: (p) => [p.abfall ? 'Abfallverzögert: sofort ein, später aus.' : 'Anzugverzögert: später ein, sofort aus.', p.abfall ? 'Ist die Pause zwischen den Signalen kürzer als t_V?' : 'Ist jedes Signal länger als t_V?', p.abfall ? 'Verlängere jedes Band hinten um t_V. Überlappende Bänder werden eins.' : 'Schneide bei jedem Band vorne t_V weg. Ein zu kurzes Band verschwindet.'],
    loesung: (p) => {
      const d = p.an.map(([a, b]) => b - a), v = verzoegert(p.an, p.tv, p.abfall);
      const kopf = 't_E = Schalter ein, t_V = eingestellte Zeit, t_A = –PF2 ein.';
      if (!p.abfall) return [kopf, 't_A = t_E − t_V', ...d.map((x, i) => (x > p.tv ? `${i + 1}. Signal: ${x} s − ${p.tv} s = ${x - p.tv} s` : `${i + 1}. Signal: ${x} s ist kürzer als ${p.tv} s. Das Relais zieht nicht an: 0 s.`)), `Total: ${dauer(v)} s. –PF2 geht ${v.length === 1 ? 'einmal' : 'zweimal'} an.`];
      return verschmolzen(p)
        ? [kopf, 't_A = t_E + t_V', `Pause: ${p.an[1][0]} s − ${p.an[0][1]} s = ${p.an[1][0] - p.an[0][1]} s. Das ist kürzer als ${p.tv} s. Das Relais bleibt angezogen.`, `–PF2 leuchtet durchgehend von ${v[0][0]} s bis ${p.an[1][1]} s + ${p.tv} s = ${v[0][1]} s.`, `Dauer: ${v[0][1]} s − ${v[0][0]} s = ${dauer(v)} s. –PF2 geht einmal an.`]
        : [kopf, 't_A = t_E + t_V', ...d.map((x, i) => `${i + 1}. Signal: ${x} s + ${p.tv} s = ${x + p.tv} s`), `Total: ${dauer(v)} s. –PF2 geht zweimal an.`];
    },
    loesungsbild: (p) => funktionsdiagramm(dia16(p, true)),
  }),
  task<{ t: number }>({
    id: 'rs17', karte: 'zeit', stufe: 2, familie: 'bild', src: `${AL('91–92')} (eigenes Treppenhaus)`,
    title: 'Treppenlicht mit Nachlauf',
    gen: erst({ t: 60 }, () => ({ t: pick([60, 90, 120]) })),
    text: (p) => `Im Treppenhaus gibt es unten und oben je einen Taster (–SF1, –SF2) und je eine Leuchte (–PF1, –PF2). Tippt jemand <b>irgendeinen</b> Taster an, gehen beide Leuchten sofort an. ${p.t} s nach dem Loslassen gehen sie von selbst aus. Wir bauen das Modell mit 24 V. Wähle das Zeitrelais und verdrahte.`,
    asks: () => [schaltplan(PL.treppenlicht)],
    tipps: () => ['Das Licht kommt sofort und geht später. Welche Verzögerung ist das?', 'Beide Taster allein: parallel. Beide Leuchten an 24 V: auch parallel.', 'Nur ein Schliesser 17–18 schaltet beide Leuchten.'],
    loesung: (p) => ['Abfallverzögert (auch ausschaltverzögert): Das Relais zieht sofort an und fällt erst nach der Zeit ab.', '–SF1 und –SF2 parallel vor die Spule (ODER).', `Beim Loslassen beginnt die Zeit. Nach ${p.t} s öffnet 17–18.`, 'Beide Leuchten liegen parallel. In Reihe hätte jede nur die halbe Spannung und wäre viel zu dunkel.', 'Echte elektronische Relais brauchen für den Nachlauf dauernd 24 V an A1 und A2. Der Taster liegt dann am Steuereingang B1.', 'Warnung: Im Haus hat das Treppenlicht 230 V. Das darf nur eine Elektrofachperson anschliessen, sonst droht ein Stromschlag.'],
    loesungsbild: () => zustandsbild(PL.treppenlicht, [{ tippe: ['–SF2'] }], { titel: '–SF2 ist losgelassen, die Zeit läuft noch', vorZeit: true }),
  }),
  task<{ t: number }>({
    id: 'rs18', karte: 'zeit', stufe: 3, familie: 'kette', knobel: true, src: AL('92'),
    title: 'Zeitlicht, das man früher löschen kann',
    gen: erst({ t: 5 }, () => ({ t: pick([5, 8, 10]) })),
    text: (p) => `Du hast nur ein <b>anzugverzögertes</b> Zeitrelais –KF2. Trotzdem soll –PF1 nach einem kurzen Druck auf –SF1 genau <b>${p.t} s</b> leuchten. –SF2 löscht das Licht jederzeit früher. Klemmt der Taster –SF1, muss das Licht nach ${p.t} s trotzdem ausgehen. –KF1 hält sich selbst. Verdrahte.`,
    asks: () => [schaltplan(PL.zeitlicht)],
    tipps: () => ['–KF1 speichert den kurzen Druck. Wer löscht die Selbsthaltung, wenn niemand drückt?', 'Der verzögerte Öffner 15–16 von –KF2 liegt vor der Spule –KF1.', 'Die Spule –KF2 hängt <b>vor</b> diesem Öffner. Sonst schaltet sie sich selbst ab und das Licht geht bei klemmendem Taster wieder an.'],
    loesung: (p) => ['–SF1 und der Haltekontakt 13–14 liegen parallel hinter dem Öffner –SF2.', 'Beide Spulen bekommen gleichzeitig Strom. –KF1 zieht sofort an, das Licht brennt. –KF2 zählt.', `Nach ${p.t} s öffnet 15–16. –KF1 fällt ab, das Licht geht aus, die Selbsthaltung ist weg.`, 'Ist –SF1 losgelassen, wird auch –KF2 stromlos und ist bereit für das nächste Mal.', '–SF2 unterbricht alles. –KF1 fällt sofort ab, die Zeit beginnt neu.'],
    loesungsbild: () => zustandsbild(PL.zeitlicht, [{ tippe: ['–SF1'] }], { titel: 'Kurz nach dem Tippen: Das Licht brennt, –KF2 zählt', vorZeit: true }),
  }),
  task<P19>({
    id: 'rs19', karte: 'zeit', stufe: 3, familie: 'kette', src: AL('94'),
    title: 'Pumpe an, Rührwerk später',
    gen: erst({ tv: 5, t1: 9, t2: 3, o: [2, 0, 1] }, () => { const tv = pick([4, 5, 6]); return { tv, t1: tv + pick([2, 3, 5]), t2: tv - pick([1, 2]), o: mische(3) }; }),
    draw: (p) => { const s = planBild(PL.nacheinander, 'Zwei Leuchten nacheinander'); void p; return s; },
    text: (p) => `–PF1 meldet «Pumpe läuft», –PF2 meldet «Rührwerk läuft». Das Zeitrelais –KF2 ist auf t_V = ${p.tv} s eingestellt. Du tippst zur Zeit 0 kurz auf –SF1.<br>a) Du tippst nach t_1 = ${p.t1} s auf –SF2. Wie lange hat –PF1 geleuchtet?<br>b) Wie lange hat –PF2 dabei geleuchtet?<br>c) Zweiter Versuch: Du tippst schon nach ${p.t2} s auf –SF2. Was macht –PF2?`,
    asks: (p) => [
      sek('a) –PF1', p.t1), sek('b) –PF2', p.t1 - p.tv),
      wahl('c) –PF2 im zweiten Versuch', p.o, 'Sie bleibt die ganze Zeit dunkel.', [[`Sie leuchtet nach ${p.tv} s trotzdem auf.`, '–SF2 macht auch die Spule –KF2 stromlos. Die Zeit wird abgebrochen.'], ['Sie leuchtet beim Drücken von –SF2 kurz auf.', 'Der Kontakt 17–18 schliesst nur, wenn die Zeit ganz abgelaufen ist.']]),
    ],
    fehler: (p) => [{ ask: 1, v: p.t1, msg: '–PF2 beginnt erst, wenn die Zeit t_V abgelaufen ist.' }, { ask: 1, v: p.tv, msg: 'Das ist die Wartezeit. Gefragt ist die Zeit danach.' }].filter((f) => f.v !== p.t1 - p.tv),
    tipps: () => ['–KF1 hält sich nach dem Tippen selbst. Beide Spulen haben gleichzeitig Strom.', '–PF1 beginnt bei 0, –PF2 beginnt bei t_V. Beide enden mit –SF2.', 'Kommt –SF2 vor t_V, hat das Zeitrelais noch nie geschaltet.'],
    loesung: (p) => ['t_1 = Zeit bis –SF2, t_V = eingestellte Zeit.', 't_PF1 = t_1', `a) –PF1 brennt von 0 bis ${p.t1} s: ${p.t1} s.`, 't_PF2 = t_1 − t_V', `b) –PF2 brennt von ${p.tv} s bis ${p.t1} s: ${p.t1} s − ${p.tv} s = ${p.t1 - p.tv} s.`, `c) ${p.t2} s sind kürzer als ${p.tv} s. –KF2 zieht nie an, –PF2 bleibt dunkel.`],
    loesungsbild: (p) => funktionsdiagramm(dia19(p)),
  }),
];
