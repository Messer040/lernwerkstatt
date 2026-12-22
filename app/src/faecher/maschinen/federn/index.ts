// Kapitel «Federn» nach Machine World Kap. 4.8 (Seiten von Elias, 10.12.2026).
import type { Begriff, Kapitel } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';
import { PROBETEST } from './probetest';
import { federbild, kennArten, kombi, laengen, tellerReihe, vorspannung } from './bilder';

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });

const BEGRIFFE: Begriff[] = [
  q('Welche Grösse sagt, wie viele Newton eine Feder pro Millimeter braucht?', 'Federrate R (Federkonstante c)', 'R = F : s in N/mm. Grosse Zahl = harte Feder, kleine Zahl = weiche Feder.',
    { bsp: 'R = 40 N/mm: Für 5 mm braucht es 200 N.', merk: 'R ist die Steigung der Kennlinie.', falle: 'Nicht s : F rechnen.' }),
  q('Wie heisst die Linie im Kraft-Weg-Diagramm, die das Verhalten einer Feder zeigt?', 'Federkennlinie', 'Sie zeigt für jeden Federweg s die Kraft F. Steil = hart, flach = weich.', { merk: 'Steigung = Federrate, Fläche darunter = Arbeit.' }),
  q('Eine Feder wird beim Zusammendrücken immer härter. Wie heisst dieser Verlauf?', 'Progressive Kennlinie', 'Die Kurve wird immer steiler. Typisch für Gummifedern.',
    { bsp: 'Gummipuffer: weich bei kleiner Last, sicher bei grosser Last.', bild: () => kennArten('gummi', ['linear', 'progressiv', 'degressiv'], 'progressiv') }),
  q('Die Kraft wächst mit dem Weg immer weniger. Wie heisst dieser Verlauf?', 'Degressive Kennlinie', 'Die Kurve wird immer flacher. Typisch für Tellerfedern.', { bild: () => kennArten('saeule', ['linear', 'progressiv', 'degressiv'], 'degressiv') }),
  q('Was stellt die Fläche unter der Kennlinie dar?', 'Federarbeit W', 'Arbeit = Kraft mal Weg. Bei linearer Kennlinie ohne Vorspannung ist es ein Dreieck: W = F · s : 2.', { falle: 'Den Faktor 1/2 nicht vergessen. Mit Vorspannung ist es ein Trapez.' }),
  q('Wie heisst die Länge, bei der alle Windungen einer Druckfeder aufeinander liegen?', 'Blocklänge L_c', 'Kürzer geht es nicht mehr. Im Betrieb bleibt man darüber, bei der kleinsten zulässigen Länge L_n.', { bild: () => laengen(), falle: 'L_n und L_c verwechseln. Bei L_n ist noch ein Spalt da.' }),
  q('Eine Feder wird schon beim Einbau zusammengedrückt oder gezogen. Wie nennt man das?', 'Vorspannung', 'Die Feder hat schon in der Ruhelage eine Kraft. Die Federrate ändert sich nicht.',
    { merk: 'Vorspannen hebt die Kennlinie an, macht sie aber nicht steiler.', bsp: 'Die Ventilfeder hält das Ventil sicher zu.', bild: () => vorspannung(true) }),
  q('Zwei Federn liegen hintereinander, und die gleiche Kraft geht durch beide. Wie heisst das?', 'Reihenschaltung (Serieschaltung)', 'Die Wege addieren sich: s = s_1 + s_2. Das Paar ist weicher als jede einzelne Feder.', { bild: () => kombi('reihe', ['parallel', 'mittel', 'reihe'], true), falle: 'Die Federraten darf man hier nicht addieren.' }),
  q('Zwei Federn tragen gemeinsam und machen den gleichen Weg. Wie heisst das?', 'Parallelschaltung', 'Die Kräfte addieren sich: F = F_1 + F_2 und R = R_1 + R_2. Das Paar ist härter.', { bsp: 'Innen- und Aussenfeder am Ventil.', bild: () => kombi('parallel', ['parallel', 'mittel', 'reihe'], true) }),
  q('Wie schichtet man Tellerfedern, damit der Weg grösser wird und die Kraft gleich bleibt?', 'Wechselsinnig', 'Die Teller liegen gegeneinander. Das ist eine Reihenschaltung: i Teller geben den i-fachen Weg.', { bild: () => tellerReihe(4), merk: 'Gegeneinander = Weg. Ineinander = Kraft.' }),
  q('Wie schichtet man Tellerfedern, damit die Kraft grösser wird und der Weg gleich bleibt?', 'Gleichsinnig', 'Die Teller liegen ineinander. Das ist eine Parallelschaltung: n Teller geben die n-fache Kraft.', { merk: 'Ineinander = Kraft. Gegeneinander = Weg.' }),
  q('Welche Feder ist ein gerader Stab, der durch zwei entgegengesetzte Momente verdreht wird?', 'Drehstabfeder', 'Sie sitzt zwischen zwei Hebeln. Ihr Draht ist nicht gewickelt.', { bsp: 'Stabilisator im Auto.', bild: () => federbild('drehstab', true) }),
  q('Welche Feder besteht aus Aussen- und Innenringen mit kegeligen Flächen?', 'Ringfeder', 'Unter Druck werden die Aussenringe gedehnt und die Innenringe gestaucht. Die Reibung an den Kegeln dämpft stark.', { bsp: 'Puffer an Bahnwagen.', bild: () => federbild('ring', true) }),
  q('Welche Feder ist eine kegelige Scheibe mit Schlitzen und sitzt in der Autokupplung?', 'Membranfeder', 'Der geschlossene Aussenrand federt wie eine Tellerfeder. Die Zungen innen wirken als Hebel.', { bild: () => federbild('membran', true) }),
];

export const federn: Kapitel = {
  id: 'federn',
  title: 'Federn',
  kurz: 'Federarten und Belastung, Federwerkstoffe, Federrate, Kennlinien, Federlängen, Vorspannung, Reihe und parallel, Tellerfedern schichten',
  formeln: [
    { name: 'Federrate (Federkonstante)', f: eq(`R = c = ${f('F')} : ${l('s')}`), g: 'R in N/mm, F in N, s in mm. Gross = hart, klein = weich' },
    { name: 'Federkraft', f: eq(`${f('F')} = R · ${l('s')}`), g: 'Nur bei linearer Kennlinie und ohne Vorspannung ab s = 0' },
    { name: 'Federweg', f: eq(`${l('s')} = ${l('L_0')} − ${l('L')}`), g: 'Druckfeder. L_0 = ungespannte Länge, L = gespannte Länge' },
    { name: 'Federarbeit ohne Vorspannung', f: eq(`${v('W')} = ${f('F')} · ${l('s')} : 2`), g: 'Dreieck unter der Kennlinie. N·mm : 1000 = J' },
    { name: 'Federarbeit mit Vorspannung', f: eq(`${v('W')} = (${f('F_1')} + ${f('F_2')}) : 2 · (${l('s_2')} − ${l('s_1')})`), g: 'Trapez unter der Kennlinie zwischen s_1 und s_2' },
    { name: 'Blocklänge', f: eq(`${l('L_c')} = n_t · ${l('d')}`), g: 'n_t = alle Windungen, d = Drahtdurchmesser. Näherung für geschliffene Enden. Im Betrieb gilt L ≥ L_n > L_c' },
    { name: 'Reihenschaltung', f: eq(`${l('s')} = ${l('s_1')} + ${l('s_2')}`), g: 'Gleiche Kraft. 1 : R = 1 : R_1 + 1 : R_2. Weicher als jede einzelne Feder' },
    { name: 'Parallelschaltung', f: eq(`${f('F')} = ${f('F_1')} + ${f('F_2')}`), g: 'Gleicher Weg. R = R_1 + R_2. Härter als jede einzelne Feder' },
    { name: 'Tellerfedern gleichsinnig', f: eq(`${f('F')} = n · ${f('F_T')}`), g: 'n Teller ineinander: n-fache Kraft, gleicher Weg (ohne Reibung)' },
    { name: 'Tellerfedern wechselsinnig', f: eq(`${l('s')} = i · ${l('s_T')}`), g: 'i Schichten gegeneinander: i-facher Weg, gleiche Kraft' },
  ],
  karten: [
    { id: 'arten', title: 'Federarten und Belastung', ziel: 'Du benennst elf Federarten am Bild und zeigst, wo Kräfte oder Momente wirken.' },
    { id: 'einsatz', title: 'Verwendung und Werkstoff', ziel: 'Du nennst vier Aufgaben von Federn und die Anforderungen an den Werkstoff.', hilfreich: ['arten'] },
    { id: 'kenn', title: 'Federrate und Kennlinie', ziel: 'Du rechnest mit der Federrate und liest Kennlinien: hart, weich, linear, progressiv, degressiv.' },
    { id: 'laenge', title: 'Federlängen und Vorspannung', ziel: 'Du rechnest mit Federlängen und erklärst, was Vorspannen bringt.', hilfreich: ['kenn'] },
    { id: 'kombi', title: 'Federn kombinieren', ziel: 'Du rechnest Federn in Reihe und parallel und findest die Ersatzkennlinie.', hilfreich: ['kenn'] },
    { id: 'teller', title: 'Tellerfedern schichten', ziel: 'Du ordnest Tellerpakete den Kennlinien zu und legst ein Paket aus.', hilfreich: ['kombi'] },
    { id: 'klausur', title: 'Probeklausur Federn (30 P)', ziel: 'Du löst eine Klausur wie beim Lehrer: Grundlagen, Federarten, Verwendung, Werkstoffe, Federkonstante, Kennlinien, Schaltungen, Federlängen und Vorspannung nach Machine World 4.8.' },
    { id: 'probetest', title: 'Probetest: Angewandte Fachkenntnisse', ziel: 'Du löst mehrteilige Aufgaben an einer Baugruppe: Federkraft, Hebel, Reibung, Tellerfedern aus der Tabelle und Druck.', hilfreich: ['kenn', 'kombi', 'teller'] },
  ],
  erkl: {
    lesen: [
      'Magenta Pfeile sind Kräfte F, grüne Bogen sind Drehmomente M.',
      'Blau sind Wege s und Längen L, orange ist die Federarbeit W.',
      'Im Diagramm steht der Federweg s unten und die Federkraft F links.',
      'Steile Linie = harte Feder. Flache Linie = weiche Feder. Schraffiert = geschnitten.',
    ],
    alltag: 'Kugelschreiber: Beim Drücken spannst du die Feder. Beim Loslassen gibt sie die Arbeit zurück und schiebt die Mine zurück.',
    falle: 'Vorspannen macht eine Feder nicht härter. Und bei Federn hintereinander darf man die Federraten nicht addieren.',
    test: 'R = F : s. Reihe: gleiche Kraft, Wege addieren, weicher. Parallel: gleicher Weg, Kräfte addieren, härter. Fläche unter der Kennlinie = Arbeit.',
  },
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN, ...KLAUSUR, ...PROBETEST, ...ABWECHSLUNG],
};
