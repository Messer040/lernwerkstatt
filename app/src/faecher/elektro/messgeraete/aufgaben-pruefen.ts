// Messgeräte, Teil 1: Durchgang und Spannung prüfen (mi1–mi5), Geräte kennen und anschliessen (mi6–mi12).
// Nach Automatiker-Lehrgang S. 8–16, 23, 24, eigene Situationen und Werte.
import { task, type Klemme, type Leitung, type SchaltplanAsk, type Task } from '../../../core/types';
import { netze } from '../../../core/schaltplan';
import { eq, l, m } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { blatt, C } from '../../../core/draw/svg';
import { zeichneLeitungen } from '../../../core/ui/schaltplan';
import * as B from './bilder';
import { messkreis } from './bilder';

const AL = 'nach Automatiker-Lehrgang S. ';

/** Kabelfehler: verb[i] = rechte Klemmen, die mit links i leiten. */
export function kabelfehler(art: 'tausch' | 'kurz', a: number, b: number, bruch: number): number[][] {
  return [0, 1, 2, 3].map((i) => (i === bruch ? [] : art === 'kurz' ? (i === a || i === b ? [a, b] : [i]) : i === a ? [b] : i === b ? [a] : [i]));
}

/** Messaufgaben für das Multimeter. */
const JOBS: { t: string; s: B.Stellung; rot: 'V' | 'A'; warum: string; frage: string }[] = [
  { t: 'die Spannung am 24-V-Gleichstrom-Netzgerät', s: 'V⎓', rot: 'V', warum: 'Gleichspannung', frage: 'Spannung' },
  { t: 'die Spannung am Ausgang eines Transformators (24 V, 50 Hz)', s: 'V~', rot: 'V', warum: 'Wechselspannung', frage: 'Spannung' },
  { t: 'den Strom von etwa 1,5 A durch einen Ventilmagneten an 24 V Gleichspannung', s: 'A⎓', rot: 'A', warum: 'Gleichstrom', frage: 'Strom' },
  { t: 'den Widerstand einer ausgebauten Relaisspule', s: 'Ω', rot: 'V', warum: 'Widerstand', frage: 'Widerstand' },
];
const STELL: Record<B.Stellung, string> = { 'V⎓': 'V= (Gleichspannung)', 'V~': 'V~ (Wechselspannung)', 'Ω': 'Ω (Widerstand)', 'A⎓': 'A= (Gleichstrom)', 'A~': 'A~ (Wechselstrom)' };

const WERK: Record<B.Messwerk, { n: string; art: string; kurz: string }> = {
  drehspul: { n: 'Drehspulmesswerk', art: 'nur Gleichspannung', kurz: 'Spule im Dauermagnet' },
  gleichrichter: { n: 'Drehspulmesswerk mit Gleichrichter', art: 'Gleichspannung und Sinus-Wechselspannung', kurz: 'Spule im Dauermagnet, dazu Diode' },
  dreheisen: { n: 'Dreheisenmesswerk', art: 'Gleich- und Wechselspannung jeder Form', kurz: 'feste Spule, bewegtes Weicheisen' },
};

// ---------- mi10: Messschaltung selbst verbinden ----------
const X = 300, XV = 470;
export const KL: Klemme[] = [
  { id: '+', name: '+24 V', x: 180, x2: 540, y: 40, ri: 'u' }, { id: '-', name: '0 V', x: 180, x2: 540, y: 400, ri: 'o' },
  { id: 'S.o', name: '–SF1 oben', x: X, y: 60, ri: 'o' }, { id: 'S.u', name: '–SF1 unten', x: X, y: 120, ri: 'u' },
  { id: 'A.o', name: 'Strommesser oben', x: X, y: 165, ri: 'o' }, { id: 'A.u', name: 'Strommesser unten', x: X, y: 235, ri: 'u' },
  { id: 'P.o', name: 'Verbraucher oben', x: X, y: 290, ri: 'o' }, { id: 'P.u', name: 'Verbraucher unten', x: X, y: 350, ri: 'u' },
  { id: 'V.o', name: 'Spannungsmesser oben', x: XV, y: 285, ri: 'o' }, { id: 'V.u', name: 'Spannungsmesser unten', x: XV, y: 355, ri: 'u' },
];
const SPERR: [number, number, number, number][] = [[X - 15, 72, 34, 34], [X - 26, 174, 52, 52], [X - 20, 304, 40, 30], [XV - 26, 294, 52, 52]];
export const FEST: Leitung[] = [['+', 'S.o'], ['P.u', '-']];
/** Strommesser in Reihe zwischen Taster und Verbraucher, Spannungsmesser genau am Verbraucher. Pole der Messgeräte dürfen getauscht sein. */
export function probeMess(leitungen: Leitung[]) {
  const n = netze(KL.map((k) => k.id), leitungen), g = (a: string, b: string) => n.get(a) === n.get(b), z: { text: string; ok: boolean }[] = [];
  const ok = (text: string, b: boolean) => { z.push({ text, ok: b }); return b; };
  ok(g('+', '-') ? 'Kurzschluss: 24 V liegt direkt an 0 V.' : 'Kein Kurzschluss zwischen 24 V und 0 V.', !g('+', '-'));
  const reihe = (g('S.u', 'A.o') && g('A.u', 'P.o')) || (g('S.u', 'A.u') && g('A.o', 'P.o'));
  ok('Der Strom fliesst durch –SF1, dann durch den Strommesser, dann durch den Verbraucher.', reihe && !g('A.o', 'A.u') && !g('S.o', 'S.u') && !g('P.o', 'P.u'));
  ok('Der Spannungsmesser liegt genau an den zwei Anschlüssen des Verbrauchers.', ((g('V.o', 'P.o') && g('V.u', 'P.u')) || (g('V.u', 'P.o') && g('V.o', 'P.u'))) && !g('V.o', 'V.u'));
  return { ok: z.every((q) => q.ok), zeilen: z };
}
export const messplan = (art: 'leuchte' | 'magnet'): SchaltplanAsk => {
  const a: SchaltplanAsk = {
    kind: 'schaltplan', k: 'a) Messschaltung', klemmen: KL, sperr: SPERR, fest: FEST,
    weich: [[280, 145, 60, 12], [200, 176, 66, 40], [205, 66, 66, 40], [215, 304, 60, 30], [500, 296, 60, 50]],
    soll: [['S.u', 'A.o'], ['A.u', 'P.o'], ['V.o', 'P.o'], ['V.u', '-']],
    warum: ['Der Strommesser liegt in Reihe.', 'Der ganze Strom geht weiter zum Verbraucher.', 'Der Spannungsmesser misst direkt am Verbraucher.', 'Der zweite Anschluss liegt am anderen Ende des Verbrauchers.'],
    basis: () => { const s = blatt(430, 'Bauteile für die Messschaltung'); zeichneLeitungen(s, a, FEST, 0, () => C.INK); messkreis(s, art); return s; },
    probe: (x) => probeMess(x),
  };
  return a;
};
export const messbild = (art: 'leuchte' | 'magnet', n = 4) => {
  const a = messplan(art), alle = [...FEST, ...a.soll.slice(0, n)], s = blatt(430, 'Messschaltung mit Strommesser und Spannungsmesser');
  zeichneLeitungen(s, a, alle, 0, (i) => (i >= FEST.length ? C.M : C.INK), 2.6); messkreis(s, art); return s;
};

export const AUFGABEN_PRUEFEN: Task[] = sauber([
  task({
    id: 'mi1', karte: 'pruefen', stufe: 1, familie: 'bild', src: AL + '9',
    title: 'Durchgangsprüfer: So funktioniert er',
    gen: () => ({ o: ord(3, 3, 3, 3) }),
    draw: () => B.pruefer({ nummern: true }),
    text: () => 'Mit diesem Gerät prüfst du, ob der Taster –SF1 leitet. a) Was ist Teil 2? b) Was passiert, wenn du –SF1 drückst? c) Warum muss die Schaltung vor dem Prüfen spannungsfrei sein? d) Messen oder prüfen: Was machst du hier?',
    asks: (p) => [
      W('a) Teil 2', p.o[0], 'die Batterie', [['der Summer', 'Der Summer ist Teil 1. Er macht den Ton.'], ['der Widerstand', 'Ein Widerstand ist als Rechteck gezeichnet. Zwei Striche, einer lang und einer kurz: Batterie.']]),
      W('b) –SF1 gedrückt', p.o[1], 'Der Stromkreis schliesst sich, der Summer piept', [
        ['Der Stromkreis öffnet sich, der Summer piept', '–SF1 ist ein Schliesser. Gedrückt leitet er. Ein offener Kreis hat keinen Strom.'],
        ['Der Stromkreis schliesst sich, der Summer verstummt', 'Der Prüfstrom fliesst durch den Summer. Mit Strom piept er.'],
      ]),
      W('c) Grund', p.o[2], 'Eine fremde Spannung zerstört das Gerät oder täuscht das Resultat', [
        ['Eine fremde Spannung lädt die Batterie und verlängert die Prüfzeit', 'Die Batterie wird nicht geladen. Das Gerät kann kaputtgehen, und du bist gefährdet.'],
        ['Eine fremde Spannung macht den Summer nur etwas lauter als sonst', 'Zu viel Spannung zerstört den Summer. Dazu kann er piepen, obwohl der Kontakt offen ist.'],
      ]),
      W('d) Vorgang', p.o[3], 'prüfen, das Resultat ist ja oder nein', [
        ['messen, das Resultat ist ein Zahlenwert', 'Das Gerät zeigt keine Zahl. Es sagt nur: leitet oder leitet nicht.'],
        ['messen, das Resultat ist ja oder nein', 'Ja oder nein gehört zum Prüfen. Messen gibt immer Zahl mal Einheit.'],
      ]),
    ],
    tipps: () => ['Verfolge den Stromkreis: Pluspol, Teil 1, rote Spitze, Taster, schwarze Spitze, Minuspol.', 'Ohne geschlossenen Kreis fliesst kein Strom. Dann bleibt der Summer still.', 'Messen gibt eine Zahl mit Einheit. Prüfen gibt gut oder schlecht.'],
    loesung: () => [
      'a) Teil 2 ist die Batterie. Teil 1 ist der Summer, Teil 3 die rote Prüfspitze (plus).',
      'b) –SF1 schliesst den Kreis. Der Prüfstrom fliesst, der Summer piept.',
      'c) Das Gerät hat eine eigene Spannung. Eine fremde Spannung kann es zerstören, dich gefährden oder ein falsches Resultat geben.',
      'd) Du prüfst: Es gibt nur «leitet» oder «leitet nicht».',
    ],
    loesungsbild: () => B.pruefer({ zu: true, weg: true }),
  }),

  task({
    id: 'mi2', karte: 'pruefen', stufe: 2, familie: 'fehler', src: AL + '9 (eigene Schaltung)',
    title: 'Öffner in der fertigen Schaltung prüfen',
    gen: () => { const [P, M, S] = pick([[48, 72, 1000], [36, 64, 1000], [58, 82, 40], [45, 75, 30], [30, 50, 500], [64, 96, 50]]); return { P, M, S, o: ord(3, 2, 3) }; },
    draw: (p) => B.umweg({ gedrueckt: true, R: [`${p.M} Ω`, `${p.P} Ω`] }),
    text: (p) => `Die Anlage ist spannungsfrei. Du willst prüfen, ob der Öffner –SF1 wirklich öffnet. Du hältst ihn gedrückt, die Prüfspitzen liegen oben und unten an –SF1. Gemessen sind: Leuchte –PF1 ${p.P} Ω, Magnet –MB1 ${p.M} Ω. a) Welchen Umweg nimmt der Prüfstrom? b) Wie gross ist der Widerstand des Umwegs? c) Der Summer piept bei weniger als ${fmt(p.S)} Ω. Piept er? d) Wie prüfst du richtig? (Im Lehrgang heissen die Teile –S1, –P1 und –K1. Die App nimmt die neuen Kennzeichen.)`,
    asks: (p) => {
      const ja = p.P + p.M < p.S, t = ['ja, obwohl –SF1 offen ist', 'nein, der Umweg hat zu viel Widerstand'];
      return [
        W('a) Umweg', p.o[0], 'über –PF1, die 0-V-Leitung und –MB1', [
          ['über –BG1, die 24-V-Leitung und –MB1', '–BG1 ist offen. Und von der 24-V-Leitung führt sonst nichts nach unten.'],
          ['über –PF1, die 24-V-Leitung und –BG1', '–PF1 liegt unten an 0 V, nicht an 24 V. Fahre mit dem Finger von Punkt zu Punkt.'],
        ]),
        { k: 'b) R', unit: 'Ω', v: p.P + p.M, exakt: true },
        W('c) Piept er?', p.o[1], t[ja ? 0 : 1], [[t[ja ? 1 : 0], ja ? `${p.P + p.M} Ω ist weniger als ${fmt(p.S)} Ω. Der Summer piept.` : `${p.P + p.M} Ω ist mehr als ${fmt(p.S)} Ω. Hier bleibt er still. Verlasse dich aber nie darauf.`]]),
        W('d) Richtig prüfen', p.o[2], 'die Leuchte –PF1 herausnehmen', [
          ['den Sensor –BG1 betätigen', 'Damit verbindest du nur die 24-V-Leitung. Der Umweg über die Leuchte bleibt.'],
          ['die zwei Prüfspitzen tauschen', 'Leuchte und Spule leiten in beide Richtungen. Der Umweg bleibt.'],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 1, v: (p.P * p.M) / (p.P + p.M), msg: 'Das wäre parallel. Der Prüfstrom geht zuerst durch die Leuchte und dann durch den Magneten: Reihe.' }, { ask: 1, v: p.P, msg: 'Der Magnet fehlt. Der Umweg geht durch beide Teile.' }],
    tipps: () => ['Starte bei der oberen Prüfspitze. Wohin kommst du, ohne durch –SF1 zu gehen?', 'Auf dem Umweg liegen zwei Teile hintereinander. Das ist eine Reihenschaltung.', 'R = R_P + R_M. Danach mit der Grenze des Summers vergleichen. Den Umweg unterbrichst du an einer Stelle.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('R = R_P + R_M')}`,
      'a) Oberer Punkt → –PF1 → 0-V-Leitung → –MB1 von unten nach oben → unterer Punkt.',
      `b) ${eq(`R = ${p.P} Ω + ${p.M} Ω = ${p.P + p.M} Ω`)}`,
      `c) ${p.P + p.M} Ω ist ${p.P + p.M < p.S ? 'weniger' : 'mehr'} als ${fmt(p.S)} Ω: Der Summer ${p.P + p.M < p.S ? 'piept. Du meinst, der Öffner sei defekt' : 'bleibt still'}.`,
      'd) –PF1 herausnehmen oder eine Leitung lösen. Dann gibt es nur noch den Weg durch –SF1.',
    ],
    loesungsbild: (p) => B.umweg({ gedrueckt: true, weg: 'umweg', R: [`${p.M} Ω`, `${p.P} Ω`] }),
  }),

  task({
    id: 'mi3', karte: 'pruefen', stufe: 3, familie: 'waswaere', src: AL + '10, Aufgabe 5 (eigene Schaltung)',
    title: 'Umweg mit Diode: Welche Spitze wohin?',
    gen: () => ({ plus: pick(['A', 'C'] as const), o: ord(3, 2, 2, 3) }),
    draw: (p) => B.diodenplan({ zu: ['–BG1'], ohneLampe: true, plus: p.plus }),
    text: (p) => `Du prüfst den Schliesser –SF1 zwischen A und C. Er ist nicht gedrückt, der Summer müsste also still bleiben. Die Leuchte –PF1 hast du herausgenommen, den Stecker am Magneten –MB1 abgezogen. Der Rollentaster –BG1 ist noch betätigt. Die rote Spitze (+) liegt an ${p.plus}. Die Prüfspannung reicht für die Diode. a) Wozu hast du –PF1 und –MB1 abgehängt? b) Piept der Summer? c) Du tauschst die Spitzen. Piept er jetzt? d) Was machst du für ein sicheres Resultat?`,
    asks: (p) => {
      const j = 'ja, die Diode leitet', n = 'nein, die Diode sperrt', ja = p.plus === 'C';
      const w = (x: boolean, o: number[], k: string) => W(k, o, x ? j : n, [[x ? n : j, x ? 'Plus liegt an C. Der Strom fliesst in Pfeilrichtung von C nach D, dann über –BG1 nach A.' : 'Plus liegt an A. Der Strom käme über –BG1 nach D und müsste gegen den Pfeil nach C. Das geht nicht.']]);
      return [
        W('a) Grund', p.o[0], 'Sonst führt ein Umweg über die 0-V-Leitung und die Spule –KF1', [
          ['Sonst führt ein Umweg über die 24-V-Leitung und den Taster –SF0', '–SF0 ist offen. –PF1 und –MB1 liegen an 0 V, nicht an 24 V.'],
          ['Sonst brennen die Leuchte und der Magnet beim Prüfen durch', 'Der Prüfstrom ist klein. Es geht um den Umweg, nicht um die Bauteile.'],
        ]),
        w(ja, p.o[1], 'b) so wie im Bild'), w(!ja, p.o[2], 'c) Spitzen getauscht'),
        W('d) sicher', p.o[3], '–BG1 loslassen, dann prüfen', [
          ['–SF0 schliessen, dann prüfen', '–SF0 verbindet nur mit der 24-V-Leitung. Der Umweg über –BG1 bleibt.'],
          ['–KF1 anziehen, dann prüfen', 'Dafür brauchst du Spannung. Prüfen darfst du nur spannungsfrei. Der Umweg über –BG1 bleibt auch so.'],
        ]),
      ];
    },
    tipps: () => ['Suche jeden Weg von A nach C, der nicht durch –SF1 führt.', 'Die Diode leitet nur in Pfeilrichtung, hier von C nach D. Der Prüfstrom geht von rot (+) nach schwarz (−).', 'Rot an C: C → D → –BG1 → A. Rot an A: A → –BG1 → D, dann gegen den Pfeil.'],
    loesung: (p) => [
      'a) Mit Leuchte: A → Öffner –KF1 → –PF1 → 0 V → Spule –KF1 → C. Mit Magnet: A → –BG1 → –MB1 → 0 V → Spule –KF1 → C.',
      `b) Rot an ${p.plus}: ${p.plus === 'C' ? 'C → Diode → D → –BG1 → A. Er piept, obwohl –SF1 offen ist.' : 'A → –BG1 → D. Weiter nach C sperrt die Diode. Er bleibt still.'}`,
      `c) Getauscht ist es umgekehrt: Er ${p.plus === 'C' ? 'bleibt still' : 'piept'}.`,
      'd) –BG1 loslassen. –PF1 und –MB1 bleiben abgehängt. Dann gibt es keinen Umweg mehr, egal wie herum du die Spitzen hältst.',
    ],
    loesungsbild: () => B.diodenplan({ zu: ['–BG1'], ohneLampe: true, plus: 'C', weg: 'diode' }),
  }),

  task({
    id: 'mi4', karte: 'pruefen', stufe: 2, familie: 'fehler', src: AL + '9 · eigene Idee',
    title: 'Kabel mit vier Adern durchpiepsen',
    gen: () => { const [a, b, c] = mischen([0, 1, 2, 3]); return { art: pick(['tausch', 'kurz'] as const), a: Math.min(a, b), b: Math.max(a, b), c, oc: mischen([0, 1, 2, 3]), op: ord(4)[0] }; },
    draw: (p) => B.kabel(kabelfehler(p.art, p.a, p.b, p.c)),
    text: () => 'Ein Steuerkabel macht Probleme. Du hast es ausgesteckt und jede linke Klemme mit jeder rechten geprüft. Orange Punkte: Der Summer piept. a) Welche Ader ist unterbrochen? b) Welcher zweite Fehler steckt im Kabel? c) Wie viele Punkte hätte die Tabelle bei einem guten Kabel?',
    asks: (p) => {
      const paar = `${p.a + 1} und ${p.b + 1}`, c = p.c + 1, frei = [1, 2, 3, 4].find((x) => x !== c && x !== p.a + 1 && x !== p.b + 1)!, paar2 = `${Math.min(p.b + 1, frei)} und ${Math.max(p.b + 1, frei)}`;
      const t = p.art === 'tausch', T = (x: string) => `Adern ${x} sind vertauscht`, K = (x: string) => `Adern ${x} berühren sich`;
      return [
        { kind: 'choice' as const, k: 'a) unterbrochen', opts: p.oc.map((i: number) => `Ader ${i + 1}`), a: p.oc.indexOf(p.c), why: p.oc.map((i: number) => (i === p.c ? undefined : `Klemme ${i + 1} links hat mindestens einen Punkt. Diese Ader leitet.`)) },
        W('b) zweiter Fehler', p.op, t ? T(paar) : K(paar), [
          [t ? K(paar) : T(paar), t ? 'Berühren sie sich, hätte jede der zwei Zeilen zwei Punkte.' : 'Vertauscht hiesse: pro Zeile nur ein Punkt, aber in der falschen Spalte.'],
          [t ? T(paar2) : K(paar2), `Ader ${frei} ist in Ordnung: ein Punkt, gleiche Nummer links und rechts.`],
          [t ? K(paar2) : T(paar2), `Ader ${frei} ist in Ordnung: ein Punkt, gleiche Nummer links und rechts.`],
        ]),
        { k: 'c) Punkte', unit: 'Stück', v: 4, exakt: true },
      ];
    },
    fehler: () => [{ ask: 2, v: 16, msg: '16 Prüfungen gibt es. Bei einem guten Kabel piept es nur dort, wo links und rechts die gleiche Nummer steht.' }],
    tipps: () => ['Eine gute Ader hat genau einen Punkt: gleiche Nummer links und rechts.', 'Leere Zeile: Diese Ader leitet nirgends hin.', 'Punkt in der falschen Spalte: vertauscht. Zwei Punkte in einer Zeile: Zwei Adern berühren sich.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('Punkte = Anzahl Adern')} (gutes Kabel)`,
      `a) Zeile ${p.c + 1} ist leer: Ader ${p.c + 1} ist unterbrochen.`,
      p.art === 'tausch' ? `b) Links ${p.a + 1} piept mit rechts ${p.b + 1} und umgekehrt: Die Adern ${p.a + 1} und ${p.b + 1} sind vertauscht.` : `b) Die Zeilen ${p.a + 1} und ${p.b + 1} haben je zwei Punkte: Die zwei Adern berühren sich (Schluss zwischen den Adern).`,
      `c) ${eq('Punkte = 4')}. Sie liegen auf der Diagonale 1–1, 2–2, 3–3, 4–4.`,
    ],
    loesungsbild: (p) => B.kabel(kabelfehler(p.art, p.a, p.b, p.c), { offen: true }),
  }),

  task({
    id: 'mi5', karte: 'pruefen', stufe: 1, familie: 'begruenden', src: AL + '8 und 11',
    title: 'Spannungsprüfer richtig einsetzen',
    gen: () => ({ u: pick([24, 120, 230, 400]), o: ord(3, 4, 3, 3) }),
    draw: (p) => B.spannungspruefer(p.u),
    text: () => 'Das Bild zeigt einen zweipoligen Spannungsprüfer. Warnung: An 230 V und 400 V kann ein Stromschlag tödlich sein. Dort prüft nur eine Elektrofachkraft. a) Welche Spannung zeigt das Gerät? b) Wie stellt man «spannungsfrei» sicher fest? c) Warum reicht ein berührungsloser Prüfstift dafür nicht? d) Im Schaltschrank ist eine Messkategorie vorgeschrieben. Was bedeutet das für das Gerät?',
    asks: (p) => {
      const i = B.STUFEN_U.indexOf(p.u), n = [B.STUFEN_U[i - 1], B.STUFEN_U[i + 1] ?? B.STUFEN_U[i - 2]];
      return [
        W('a) Spannung', p.o[0], `etwa ${p.u} V`, n.map((x): [string, string] => [`etwa ${x} V`, x < p.u ? 'Es zählt die höchste Stufe, die leuchtet, nicht die erste.' : 'Diese Stufe leuchtet nicht mehr.'])),
        W('b) Reihenfolge', p.o[1], 'Gerät testen, Anlage prüfen, Gerät nochmals testen', [
          ['Anlage prüfen, Gerät testen, danach sofort arbeiten', 'Zuerst testen. Sonst gehst du vielleicht mit einem defekten Gerät an die Anlage und glaubst einem falschen «nichts».'],
          ['Gerät testen, Anlage prüfen, danach sofort arbeiten', 'Das Gerät kann beim Prüfen kaputtgehen. Darum testet man es danach noch einmal.'],
          ['Anlage prüfen, Anlage nochmals prüfen, Gerät weglegen', 'Ein defektes Gerät zeigt zweimal nichts. Teste es an einer Spannung, die sicher da ist.'],
        ]),
        W('c) Prüfstift', p.o[2], 'Er kann nichts anzeigen, obwohl Spannung da ist', [
          ['Er kann nur Spannungen von mehr als 1000 V erkennen', 'Übliche Prüfstifte sind für das 230-V-Netz gemacht. Das Problem ist die unsichere Anzeige.'],
          ['Er kann nur dann anzeigen, wenn Strom fliesst', 'Er reagiert auf das elektrische Feld, nicht auf den Strom. Abschirmung oder schwache Batterie täuschen ihn.'],
        ]),
        W('d) Messkategorie', p.o[3], 'Es muss mindestens für diese Kategorie zugelassen sein', [
          ['Es darf höchstens für diese Kategorie zugelassen sein', 'Eine höhere Kategorie ist sicherer und erlaubt. Eine tiefere ist gefährlich.'],
          ['Es braucht nur bei Gleichspannung eine solche Zulassung', 'Die Kategorie gilt für Spannungsspitzen aus dem Netz, gerade bei Wechselspannung.'],
        ]),
      ];
    },
    tipps: () => ['Die LED leuchten der Reihe nach. Es zählt die letzte, die leuchtet.', 'Ein defektes Gerät zeigt nichts. Wie merkst du das?', 'Kategorie (CAT II, III, IV): Je näher am Netzanschluss, desto höher sind die Spannungsspitzen.'],
    loesung: (p) => [
      `a) Die höchste leuchtende Stufe ist ${p.u} V.`,
      'b) Zuerst an einer Spannung testen, die sicher da ist. Dann die Anlage zweipolig prüfen. Danach nochmals testen.',
      'c) Der Stift spürt nur das elektrische Feld. Abschirmung, feuchte Wände oder eine schwache Batterie täuschen ihn.',
      'd) Das Gerät braucht mindestens diese Messkategorie, zum Beispiel CAT III im Schaltschrank. Im Lehrgang heisst sie Überspannungskategorie.',
    ],
    loesungsbild: (p) => B.spannungspruefer(p.u, { hervor: true }),
  }),

  // ---------- Geräte kennen ----------
  task({
    id: 'mi6', karte: 'geraet', stufe: 1, familie: 'bild', src: AL + '13 und 16',
    title: 'Analog oder digital?',
    gen: () => ({ r: mischen(['analog', 'digital'] as const), x: pick([2.6, 3.7, 4.8, 5.6, 6.7]), o: ord(2, 3, 3) }),
    draw: (p) => B.kennlinien(p.r),
    text: (p) => `Zwei Messgeräte messen dieselbe Spannung von ${fmt(p.x)} V. Das eine zeigt mit einem Zeiger, das andere mit ganzen Ziffern. a) Welches Diagramm gehört zum Digitalgerät? b) Was zeigt das Digitalgerät an? Lies ab. c) Wie viel fehlt zur wirklichen Spannung? d) Wie heisst die kleinste Stufe der Anzeige? e) Wann ist ein Zeigergerät praktischer?`,
    asks: (p) => [
      W('a) digital', p.o[0], `Diagramm ${p.r[0] === 'digital' ? 'A' : 'B'}`, [[`Diagramm ${p.r[0] === 'digital' ? 'B' : 'A'}`, 'Die Gerade gehört zum Zeiger: Jeder Zwischenwert ist möglich.']]),
      { k: 'b) Anzeige', unit: 'V', v: Math.floor(p.x), exakt: true }, { k: 'c) Unterschied', unit: 'V', v: p.x - Math.floor(p.x), d: 1 },
      W('d) kleinste Stufe', p.o[1], '1 Digit', [['1 Skalenteil', 'Einen Skalenteil gibt es auf der Skala eines Zeigergeräts.'], ['1 Periode', 'Die Periode ist die Dauer einer Schwingung.']]),
      W('e) Zeiger praktischer', p.o[2], 'wenn du eine Veränderung beobachten willst', [['wenn du viele Stellen hinter dem Komma willst', 'Dafür ist die Ziffernanzeige besser.'], ['wenn das Gerät schräg liegt oder vibriert', 'Gerade dann stört es den Zeiger. Digitalgeräte sind lageunabhängig.']]),
    ],
    fehler: (p) => [{ ask: 1, v: Math.ceil(p.x), msg: 'Die Treppe springt erst bei der nächsten ganzen Zahl. Lies auf der Stufe ab.' }],
    tipps: () => ['Digital heisst in Schritten. Analog heisst stufenlos.', 'Gehe bei der Messgrösse senkrecht hinauf bis zur Treppe, dann waagrecht nach links.', 'Unterschied = Messgrösse − Anzeige.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('Unterschied = Messgrösse − Anzeige')}`,
      `a) Diagramm ${p.r[0] === 'digital' ? 'A' : 'B'}: Die Anzeige ändert sich in Stufen.`,
      `b) Auf der Treppe liest du ${l(Math.floor(p.x) + ' V')} ab.`,
      `c) ${eq(`${fmt(p.x)} V − ${Math.floor(p.x)} V = ${fmt(p.x - Math.floor(p.x), 1)} V`)}`,
      'd) Die kleinste Stufe heisst 1 Digit. Hier ist sie 1 V, bei echten Geräten viel kleiner.',
      'e) Am Zeiger siehst du sofort, ob ein Wert steigt, sinkt oder schwankt. Viele Digitalgeräte haben dafür eine Balkenanzeige.',
    ],
    loesungsbild: (p) => B.kennlinien(p.r, { x: p.x, namen: true }),
  }),

  task({
    id: 'mi7', karte: 'geraet', stufe: 2, familie: 'bild', src: AL + '14',
    title: 'Symbole auf dem Zeigergerät',
    gen: () => ({ w: pick(['drehspul', 'gleichrichter', 'dreheisen'] as const), st: pick(['stern', 'stern2'] as const), o: ord(3, 3, 3, 3) }),
    draw: (p) => B.symbolgeraet({ werk: p.w, stern: p.st }),
    text: () => 'Auf der Skala stehen vier Symbole. a) Welches Messwerk zeigt Symbol 1? b) Was darfst du nach Symbol 1 und 2 damit messen? c) Was sagt Symbol 3? d) Was bedeutet der Stern (Symbol 4)?',
    asks: (p) => {
      const g = p.w as B.Messwerk, and = (['drehspul', 'gleichrichter', 'dreheisen'] as const).filter((x) => x !== g), zwei = p.st === 'stern2';
      const hin: Record<B.Messwerk, string> = { drehspul: 'Ein Hufeisen (Dauermagnet) mit Spule, ohne Diode.', gleichrichter: 'Unter dem Hufeisen steht eine Diode: der Gleichrichter.', dreheisen: 'Kein Hufeisen, sondern eine Zickzack-Spule mit einem Strich (Eisen).' };
      return [
        W('a) Messwerk', p.o[0], WERK[g].n, and.map((x): [string, string] => [WERK[x].n, hin[g]])),
        W('b) erlaubt', p.o[1], WERK[g].art, and.map((x): [string, string] => [WERK[x].art, g === 'drehspul' ? 'Symbol 2 ist nur ein Strich: Gleichstrom. Bei Wechselspannung zittert der Zeiger um null.' : g === 'gleichrichter' ? 'Mit Gleichrichter geht auch Wechselspannung, aber nur bei Sinusform stimmt der Wert.' : 'Das Dreheisen wird in beiden Stromrichtungen angezogen. Es zeigt bei jeder Form den Effektivwert.'])),
        W('c) Symbol 3', p.o[2], 'Gerät beim Ablesen waagrecht hinlegen', [['Gerät beim Ablesen senkrecht hinstellen', 'Senkrecht wäre ein ⊥. Der Winkel mit zwei Füssen heisst waagrecht.'], ['Gerät nur im geschlossenen Gehäuse brauchen', 'Es geht um die Gebrauchslage. Schräg gehalten zeigt der Zeiger falsch.']]),
        W('d) Stern', p.o[3], `Isolation geprüft mit ${zwei ? 2000 : 500} V`, [[`Isolation geprüft mit ${zwei ? 500 : 2000} V`, 'Stern ohne Zahl: 500 V. Zahl im Stern: so viele Kilovolt.'], [`Messbereich reicht bis ${zwei ? 2000 : 500} V`, 'Warnung: Die Prüfspannung ist kein Messbereich. Der Messbereich steht am Schalter und auf der Skala. Mehr ist lebensgefährlich.']]),
      ];
    },
    tipps: () => ['Hufeisen = Dauermagnet mit Drehspule. Zickzack = Spule mit Eisen.', 'Strich = Gleichstrom, Welle = Wechselstrom, beides = beides.', 'Die Zahl im Stern sind Kilovolt. Ohne Zahl sind es 500 V.'],
    loesung: (p) => [
      `a) Symbol 1: ${WERK[p.w as B.Messwerk].n} (${WERK[p.w as B.Messwerk].kurz}).`,
      `b) Symbol 2 zeigt ${p.w === 'drehspul' ? 'nur Gleichstrom' : 'Gleich- und Wechselstrom'}. Erlaubt: ${WERK[p.w as B.Messwerk].art}.`,
      'c) Symbol 3: waagrechte Gebrauchslage. Sonst stimmt die Anzeige nicht.',
      `d) ${p.st === 'stern2' ? 'Stern mit 2: Prüfspannung 2000 V (2 kV)' : 'Stern ohne Zahl: Prüfspannung 500 V'}. Damit hat man die Isolation des Gehäuses geprüft.`,
    ],
    loesungsbild: (p) => B.symbolgeraet({ werk: p.w, stern: p.st }, { namen: ['Messwerk', p.w === 'drehspul' ? 'DC' : 'DC und AC', 'waagrecht', p.st === 'stern2' ? '2000 V' : '500 V'] }),
  }),

  task({
    id: 'mi8', karte: 'geraet', stufe: 1, familie: 'kette', src: AL + '12 und 26 · eigene Idee',
    title: 'Multimeter einstellen: Schalter und Buchsen',
    gen: () => ({ j: pick([0, 1, 2, 3]), o: ord(4, 2, 3) }),
    draw: () => B.multimeter({}),
    text: (p) => `Du willst ${JOBS[p.j].t} messen. Die schwarze Leitung steckt immer in COM. a) Wohin drehst du den Schalter? b) In welche Buchse kommt die rote Leitung? c) ${p.j === 2 ? 'Wie schliesst du das Gerät an?' : p.j === 3 ? 'Was gilt beim Widerstandsmessen?' : 'Wie schliesst du das Gerät an?'}`,
    asks: (p) => {
      const j = JOBS[p.j], f = (['V⎓', 'V~', 'Ω', 'A⎓', 'A~'] as B.Stellung[]).filter((x) => x !== j.s && (p.j === 2 ? x !== 'Ω' : x !== 'A~')).slice(0, 3);
      return [
        W('a) Schalter', p.o[0], STELL[j.s], f.map((x): [string, string] => [STELL[x], `Gesucht ist ${j.warum}. Achte auf Grösse und Stromart.`])),
        W('b) rote Leitung', p.o[1], j.rot === 'A' ? 'Buchse 10 A' : 'Buchse V Ω', [[j.rot === 'A' ? 'Buchse V Ω' : 'Buchse 10 A', j.rot === 'A' ? 'In V Ω ist der Innenwiderstand sehr gross. Es fliesst fast kein Strom.' : 'Warnung: Die 10-A-Buchse hat fast keinen Widerstand. An einer Spannung gibt das einen Kurzschluss.']]),
        p.j === 2 ? W('c) Anschluss', p.o[2], 'Leitung auftrennen, Gerät in Reihe', [['Leitung lassen, Gerät parallel', 'Parallel zum Verbraucher gibt der Strommesser einen Kurzschluss.'], ['Leitung auftrennen, Gerät parallel', 'Nach dem Auftrennen muss der ganze Strom durch das Gerät: in Reihe.']])
          : p.j === 3 ? W('c) Regel', p.o[2], 'Bauteil spannungsfrei und ausgebaut', [['Bauteil spannungsfrei, aber eingebaut', 'Eingebaut misst du Umwege über andere Teile mit.'], ['Bauteil an der Spannung und eingebaut', 'Warnung: Eine fremde Spannung zerstört das Gerät und gefährdet dich.']])
            : W('c) Anschluss', p.o[2], 'parallel, Leitung bleibt ganz', [['in Reihe, Leitung wird aufgetrennt', 'So misst du Strom. Spannung misst du zwischen zwei Punkten.'], ['parallel, Leitung wird aufgetrennt', 'Auftrennen ist nur für die Strommessung nötig.']]),
      ];
    },
    tipps: () => ['Zuerst: Welche Grösse? Spannung, Strom oder Widerstand.', 'Dann: Gleichstrom (=) oder Wechselstrom (~)? 50 Hz heisst Wechselstrom.', 'Strom: rote Leitung in 10 A und in Reihe. Alles andere: rote Leitung in V Ω.'],
    loesung: (p) => [
      `a) Gesucht ist ${JOBS[p.j].warum}: Schalter auf ${STELL[JOBS[p.j].s]}.`,
      `b) Rot in ${JOBS[p.j].rot === 'A' ? '10 A' : 'V Ω'}, schwarz in COM.`,
      p.j === 2 ? 'c) Ausschalten, Leitung auftrennen, Gerät in Reihe einsetzen. Danach die rote Leitung wieder in V Ω stecken.' : p.j === 3 ? 'c) Das Gerät schickt einen eigenen Strom durch das Bauteil. Fremde Spannung und Umwege stören.' : 'c) Die zwei Spitzen liegen an zwei Punkten, die Leitung bleibt ganz.',
      'Kennst du die Grösse des Werts nicht, beginne mit dem grössten Messbereich.',
    ],
    loesungsbild: (p) => B.multimeter({ stellung: JOBS[p.j].s, rot: JOBS[p.j].rot }),
  }),

  task({
    id: 'mi9', karte: 'geraet', stufe: 1, familie: 'bild', src: AL + '24',
    title: 'Welches Messgerät kommt wohin?',
    gen: () => ({ teil: pick([1, 2] as const), unten: pick([true, false]), o: ord(3, 3, 3, 3) }),
    draw: (p) => B.plaetze(p),
    text: () => 'Drei Plätze für Messgeräte sind leer. a) Was misst das Gerät an Platz 1? b) Was misst das Gerät an Platz 2? c) Was misst das Gerät an Platz 3? d) Welche Innenwiderstände brauchen die Geräte?',
    asks: (p) => [
      W('a) Platz 1', p.o[0], 'den Gesamtstrom', [['den Strom durch R_1', 'Durch Platz 1 fliesst auch der Strom von R_3. Er liegt vor (oder nach) der Verzweigung.'], ['die Spannung der Quelle', 'Platz 1 liegt in der Leitung, nicht zwischen plus und minus.']]),
      W('b) Platz 2', p.o[1], `die Spannung an R_${p.teil}`, [[`die Spannung an R_${3 - p.teil}`, `Schau, zwischen welchen Punkten das Gerät liegt: oben und unten an R_${p.teil}.`], [`den Strom durch R_${p.teil}`, `Platz 2 liegt neben R_${p.teil}, nicht in derselben Leitung.`]]),
      W('c) Platz 3', p.o[2], 'den Strom durch R_3', [['die Spannung an R_3', 'Platz 3 liegt in derselben Leitung wie R_3, also in Reihe.'], ['den Gesamtstrom', 'Ein Teil des Stroms fliesst durch R_1 und R_2 und kommt nicht hier vorbei.']]),
      W('d) Innenwiderstand', p.o[3], 'V sehr gross, A sehr klein', [['V sehr klein, A sehr gross', 'Umgekehrt. Ein kleiner Widerstand parallel zum Bauteil wäre fast ein Kurzschluss.'], ['V und A beide sehr gross', 'Der Strommesser liegt in Reihe. Ein grosser Widerstand würde den Strom drosseln.']]),
    ],
    tipps: () => ['In Reihe (in der Leitung): Strommesser. Parallel (neben dem Bauteil): Spannungsmesser.', 'Platz 1: Verzweigt sich der Strom vorher schon?', 'Das Messgerät soll die Schaltung möglichst nicht verändern.'],
    loesung: (p) => [
      `a) Platz 1 liegt in der Leitung ${p.unten ? 'zurück zur' : 'von der'} Quelle: Strommesser, Gesamtstrom.`,
      `b) Platz 2 liegt parallel zu R_${p.teil}: Spannungsmesser, Spannung an R_${p.teil}.`,
      'c) Platz 3 liegt in Reihe zu R_3: Strommesser, Teilstrom durch R_3.',
      'd) Spannungsmesser hochohmig, Strommesser niederohmig. So stören sie am wenigsten.',
    ],
    loesungsbild: (p) => B.plaetze({ ...p, antwort: true }),
  }),

  task({
    id: 'mi10', karte: 'geraet', stufe: 2, familie: 'kette', src: AL + '24, Spannungs- und Strommessung gleichzeitig',
    title: 'Messschaltung selbst verdrahten',
    gen: () => ({ art: pick(['leuchte', 'magnet'] as const), o: ord(3) }),
    text: (p) => `Verdrahte die Schaltung an 24 V: Der Taster –SF1 schaltet ${p.art === 'leuchte' ? 'die Leuchte –PF1' : 'den Magneten –MB1'}. Der Strommesser A soll den Strom durch ${p.art === 'leuchte' ? 'die Leuchte' : 'den Magneten'} messen. Der Spannungsmesser V soll genau die Spannung ${p.art === 'leuchte' ? 'an der Leuchte' : 'am Magneten'} messen. a) Verbinde die Anschlüsse. b) Welcher kleine Fehler bleibt bei dieser Schaltung?`,
    asks: (p) => [
      messplan(p.art),
      W('b) Fehler', p.o[0], 'A misst den kleinen Strom durch V mit', [['V misst die kleine Spannung an A mit', 'V liegt nach dem Strommesser, direkt am Verbraucher. Die Spannung stimmt.'], ['V misst den Spannungsabfall an –SF1 mit', '–SF1 liegt vor den Messpunkten. Er zählt nicht mit.']]),
    ],
    tipps: () => ['Der Strommesser gehört in die Leitung: zwischen –SF1 und Verbraucher.', 'Der Spannungsmesser gehört an die zwei Anschlüsse des Verbrauchers.', 'Unten darfst du ihn an die 0-V-Leitung hängen. Dort liegt auch der Verbraucher.'],
    loesung: () => [
      'a) 24 V → –SF1 → A → Verbraucher → 0 V. V liegt parallel zum Verbraucher.',
      'b) Durch V fliesst ein sehr kleiner Strom. A zählt ihn mit: Stromfehlerschaltung. Beim Digitalgerät (rund 10 MΩ) ist er fast null. Rechnen dazu: Kapitel «Brücke, Messen, Spannungsquelle».',
    ],
  }),

  task({
    id: 'mi11', karte: 'geraet', stufe: 3, familie: 'waswaere', src: 'eigene Idee zu Automatiker-Lehrgang S. 24',
    title: 'Fehler: Spannungsmesser in Reihe',
    gen: () => { const [U, R] = pick([[24, 48], [12, 24], [24, 96], [48, 160], [12, 36]]); return { U, R, o: ord(3, 3) }; },
    draw: (p) => B.fehlschaltung('vReihe', { U: `${p.U} V`, R: `${p.R} Ω`, Ri: '10 MΩ' }),
    text: (p) => `Mia will die Spannung an der Leuchte (${p.R} Ω) messen. Sie hat den Digital-Spannungsmesser (R_iV = 10 MΩ) in die Leitung gesetzt. a) Was macht die Leuchte? b) Welcher Strom fliesst noch, in µA? c) Welche Spannung zeigt das Gerät? d) Welchen falschen Schluss könnte Mia ziehen?`,
    asks: (p) => [
      W('a) Leuchte', p.o[0], 'Sie bleibt dunkel', [['Sie leuchtet normal', 'Der Strom muss durch 10 MΩ. Er ist viel zu klein.'], ['Sie brennt durch', 'Dafür bräuchte es zu viel Strom. Hier fliesst fast keiner.']]),
      { k: 'b) I', unit: 'µA', v: (p.U / (10e6 + p.R)) * 1e6 }, { k: 'c) Anzeige', unit: 'V', v: (p.U * 10e6) / (10e6 + p.R) },
      W('d) Trugschluss', p.o[1], `«An der Leuchte liegen ${p.U} V, sie ist defekt»`, [['«An der Leuchte liegen 0 V, die Quelle ist defekt»', `Das Gerät zeigt ja ${p.U} V an, nicht 0 V.`], ['«Die Leuchte ist gut, die Batterie im Gerät ist leer»', 'Das Gerät zeigt einen normalen Wert. Darauf kommt sie nicht.']]),
    ],
    fehler: (p) => [{ ask: 1, v: (p.U / p.R) * 1e6, msg: 'Das wäre der Strom ohne Messgerät. Jetzt liegen 10 MΩ in Reihe.' }, { ask: 1, v: p.U * 10, msg: 'Teilen, nicht malnehmen: I = U : R. V : MΩ = µA.' }],
    tipps: () => ['V und Leuchte liegen in Reihe. Welcher Widerstand ist viel grösser?', 'I = U : (R_iV + R). Die Leuchte kannst du neben 10 MΩ vergessen. V : MΩ = µA.', 'In Reihe bekommt der grosse Widerstand fast die ganze Spannung.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('I = U : (R_iV + R)')}, ${eq('U_V = I · R_iV')}`,
      'a) Dunkel: Der Spannungsmesser lässt fast keinen Strom durch.',
      `b) ${eq(`${m('I')} = ${p.U} V : (10 MΩ + ${p.R} Ω) ≈ ${p.U} V : 10 MΩ = ${m(fmt(p.U / 10) + ' µA')}`)}`,
      `c) ${eq(`${l('U_V')} = ${fmt(p.U / 10)} µA · 10 MΩ = ${l(p.U + ' V')}`)}. Er zeigt fast die ganze Quellenspannung.`,
      'd) Die Anzeige sieht gut aus, darum sucht man den Fehler am falschen Ort. Spannungsmesser immer parallel anschliessen.',
    ],
    loesungsbild: (p) => B.fehlschaltung('vReihe', { U: `${p.U} V`, R: `${p.R} Ω`, richtig: true }),
  }),

  task({
    id: 'mi12', karte: 'geraet', stufe: 2, familie: 'fehler', src: AL + '23 und 24 · eigene Idee',
    title: 'Fehler: rote Leitung noch in der 10-A-Buchse',
    gen: () => { const [U, R, r] = pick([[24, 48, 0.05], [12, 24, 0.04], [24, 60, 0.08], [12, 30, 0.06], [48, 96, 0.1]]); return { U, R, r, o: ord(3, 3) }; },
    draw: (p) => B.fehlschaltung('aParallel', { U: `${p.U} V`, R: `${p.R} Ω`, Ri: `${fmt(p.r)} Ω`, I: 'I = ?' }),
    text: (p) => `Leo hat zuerst Strom gemessen. Jetzt will er die Spannung an der Leuchte messen und dreht nur den Schalter auf V. Die rote Leitung steckt noch in «10 A». Der Weg durch das Gerät hat samt Leitungen nur ${fmt(p.r)} Ω. a) Welcher Strom fliesst normal durch die Leuchte? b) Welcher Strom würde durch das Gerät fliessen, wenn das Netzgerät ihn liefern könnte? c) Was passiert wirklich? d) Was hätte Leo tun müssen?`,
    asks: (p) => [
      { k: 'a) I Leuchte', unit: 'A', v: p.U / p.R }, { k: 'b) I Gerät', unit: 'A', v: p.U / p.r },
      W('c) Folge', p.o[0], 'Kurzschluss: Eine Sicherung löst aus', [['Leerlauf: Das Gerät zeigt genau 0 V an', 'Leerlauf heisst kein Strom. Hier ist der Widerstand fast null, der Strom also riesig.'], ['Normal: Das Gerät zeigt die Spannung an', 'Die 10-A-Buchse führt direkt über einen winzigen Widerstand. Der Schalter ändert daran nichts.']]),
      W('d) richtig', p.o[1], 'die rote Leitung in V Ω umstecken', [['die schwarze Leitung in V Ω umstecken', 'Schwarz bleibt immer in COM. Rot ist am falschen Ort.'], ['den Schalter zuerst auf Ω stellen', 'Der Weg über die 10-A-Buchse bliebe gleich. Dazu darfst du Ω nie an Spannung brauchen.']]),
    ],
    fehler: (p) => [{ ask: 1, v: p.U * p.r, msg: 'Teilen, nicht malnehmen: I = U : R.' }, { ask: 0, v: p.R / p.U, msg: 'Verkehrt geteilt. I = U : R.' }],
    tipps: () => ['Beide Male gilt das ohmsche Gesetz: I = U : R.', 'Das Gerät liegt parallel zur Leuchte. An ihm liegt die ganze Spannung.', 'Ein Strom von mehreren hundert Ampere heisst Kurzschluss.'],
    loesung: (p) => [
      `Formel ohne Zahlen: ${eq('I = U : R')}`,
      `a) ${eq(`${m('I')} = ${p.U} V : ${p.R} Ω = ${m(fmt(p.U / p.R) + ' A')}`)}`,
      `b) ${eq(`${m('I')} = ${p.U} V : ${fmt(p.r)} Ω = ${m(fmt(p.U / p.r) + ' A')}`)}`,
      'c) Das ist ein Kurzschluss. Die Sicherung im Messgerät oder im Netzgerät löst aus. Warnung: Am 230-V-Netz kann dabei ein Lichtbogen entstehen, der dich schwer verbrennt.',
      'd) Nach jeder Strommessung sofort rot zurück in V Ω. Ersetze die Sicherung nur durch den Typ, der auf dem Gerät steht.',
    ],
    loesungsbild: (p) => B.fehlschaltung('aParallel', { U: `${p.U} V`, R: `${p.R} Ω`, Ri: `${fmt(p.r)} Ω`, I: `${fmt(p.U / p.r)} A`, weg: true }),
  }),
]);
