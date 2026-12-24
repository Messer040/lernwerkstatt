// Probeklausur «Kegel» im Stil der Klausur 1 Maschinentechnik. Der Lehrer baut die Tests aus Machine World (Elias 13.12.):
// darum Fragen entlang MW 2.5.1 und 2.5.2 (S. 53–58). Eigene Worte, eigene Werte. Resultate aus rechnen.ts.
// Tabellenwerte: Morsekegel Tabellenbuch S. 254 (Spalte Verjüngung), Angabe auf der Zeichnung Tabellenbuch S. 79.
// Punkte im Aufgabentitel, total 30 P.
import { task, type NumAsk, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, rfListe, rfLoesung, sauber, vierAus, W, type Aussage } from '../hilfe';
import * as B from './bilder';
import { MORSE, einsZu, einstellwinkel, gms, gmsText, kegelwinkel } from './rechnen';

const SRC = 'Probeklausur Kegel (Stil Klausur, nach Machine World 2.5)';

const mm = (k: string, v: number): NumAsk => ({ k, unit: 'mm', v, d: 2, tol: 0.011 / v });
const grad = (k: string, v: number): NumAsk => ({ k, unit: '°', v, d: 3, tol: 0.0051 / v });
const tanC = (x: number) => (Math.atan(1 / x) * 180) / Math.PI;
/** Typische Fehler bei α/2. Liegen beide falschen Werte fast gleich, gibt es eine gemeinsame Meldung. */
const winkelFehler = (ask: number, x: number) => {
  const a = kegelwinkel(1 / x), t = tanC(x);
  return Math.abs(a - t) < 0.03
    ? [{ ask, v: a, msg: 'Das ist etwa doppelt so viel. Rechne tan(α/2) = C : 2 und gib nur den halben Winkel an.' }]
    : [{ ask, v: a, msg: 'Das ist der ganze Kegelwinkel α. Gefragt ist α/2.' }, { ask, v: t, msg: 'Du hast tan(α/2) = C gerechnet. Richtig: tan(α/2) = C : 2.' }];
};

/** MW S. 53–57. */
const AUSSAGEN: Aussage[] = [
  ['Eine Kegelverbindung überträgt das Drehmoment durch Reibung.', true, 'Sie ist kraftschlüssig. Die Axialkraft presst die Mantelflächen zusammen.'],
  ['Eine Kegelverbindung ist formschlüssig wie eine Passfeder.', false, 'Es greift nichts ineinander. Die Reibung an der Mantelfläche überträgt das Moment.'],
  ['Ein Kegel zentriert das Werkzeug genau in der Aufnahme.', true, 'Die Mantelfläche liegt rundum ohne Spiel an.'],
  ['Ein Morsekegel klemmt von selbst in der Aufnahme.', true, 'Er ist flach, etwa 1 : 20. Die Reibung hält ihn fest.'],
  ['Ein Steilkegel klemmt von selbst und hält den Fräser ohne Anzugsstange.', false, 'Er ist zu steil für Selbsthemmung. Eine Anzugsstange oder Spannzange zieht ihn an.'],
  ['Späne auf der Kegelfläche stören nicht, weil der Kegel sich selbst reinigt.', false, 'Schon ein kleiner Span stellt das Werkzeug schief. Beide Flächen müssen sauber sein.'],
  ['Beim Hohlschaftkegel liegt neben dem Kegel auch eine Planfläche an.', true, 'Darum sitzt das Werkzeug nach jedem Wechsel sehr genau an der gleichen Stelle.'],
  ['Bei einem Kegel 1 : 50 nimmt der Durchmesser schneller ab als bei 1 : 5.', false, 'Bei 1 : 5 sind es 1 mm auf 5 mm Länge, bei 1 : 50 erst auf 50 mm.'],
];

const ARTEN = ['verkehrt', 'neigung', 'ohne'] as const;
const FEHLER_OPT: Record<(typeof ARTEN)[number], string> = {
  verkehrt: 'Die Spitze des Sinnbilds zeigt in die falsche Richtung.',
  neigung: 'Das Sinnbild gehört zur Neigung, nicht zum Kegel.',
  ohne: 'Vor der Zahl fehlt das Sinnbild für den Kegel.',
};

export const KLAUSUR: Task[] = sauber([
  // 1) Begriff (2 P), MW S. 54, Aufgaben 2.5.1 und 2.5.2
  task({
    id: 'kgk1', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 1: Begriff Konizität (2 P)',
    gen: () => ({ x: pick([6, 8, 15, 25, 30, 40]), o: ord(3), k: pick([2, 3, 4]) }),
    draw: (p) => B.kegel({ D: 'D', d: 'd', L: 'L', C: einsZu(p.x) }),
    text: (p) => `a) Erklären Sie die Konizität (das Kegelverhältnis) ${einsZu(p.x)}. b) Um wie viele mm nimmt der Radius auf ${p.x * p.k} mm Länge ab?`,
    asks: (p) => [
      W('a) Bedeutung', p.o[0], `Auf ${p.x} mm Länge ändert sich der Durchmesser um 1 mm.`, [
        [`Auf ${p.x} mm Länge ändert sich der Radius um 1 mm.`, 'Das Kegelverhältnis gilt für den Durchmesser. Der Radius ändert sich halb so viel.'],
        [`Auf 1 mm Länge ändert sich der Durchmesser um ${p.x} mm.`, 'Verwechselt: So wäre der Kegel fast eine flache Scheibe.'],
      ]),
      { k: 'b) Radiusänderung', unit: 'mm', v: p.k / 2, d: 2 },
    ],
    fehler: (p) => [{ ask: 1, v: p.k, msg: 'Das ist die Änderung des Durchmessers. Der Radius ändert sich halb so viel.' }],
    tipps: () => ['C = Durchmesseränderung : Länge.', 'Rechne zuerst Δd = L : x. Der Radius ist der halbe Durchmesser.'],
    loesung: (p) => [`a) Auf ${p.x} mm Länge wird der Durchmesser 1 mm kleiner.`, eq('Δd = L : x'), `b) ${eq(`Δd = ${p.x * p.k} mm : ${p.x} = ${p.k} mm`)}, der Radius ändert sich um ${fmt(p.k / 2)} mm.`],
  }),
  // 2) Werkzeugkegel (3 P), MW S. 56, Aufgabe 2.5.4; TB S. 254
  task({
    id: 'kgk2', karte: 'klausur', stufe: 1, familie: 'begruenden', src: `${SRC}; Morsekegel: TB S. 254`,
    title: 'Klausur 2: Werkzeugkegel (3 P)',
    gen: () => ({ m: mischen([0, 1, 2, 3, 4, 5, 6]).slice(0, 3), o: ord(3, 3, 3) }),
    text: (p) => `Arbeiten Sie mit dem Tabellenbuch. a) Welches Kegelverhältnis hat der Morsekegel ${p.m[0]}? b) Welches Kegelverhältnis hat der Steilkegel? c) Wo setzt man den Steilkegel ein?`,
    asks: (p) => [
      W(`a) Morsekegel ${p.m[0]}`, p.o[0], `1 : ${MORSE[p.m[0]]}`, p.m.slice(1).map((n) => [`1 : ${MORSE[n]}`, `Das ist die Zeile für den Morsekegel ${n}.`] as [string, string])),
      W('b) Steilkegel', p.o[1], '7 : 24', [['1 : 24', 'Vorne steht 7, nicht 1. Auf 24 mm Länge ändert sich der Durchmesser um 7 mm.'], ['1 : 20', '1 : 20 gehört zum metrischen Kegel. Der Steilkegel ist viel steiler.']]),
      W('c) Einsatz', p.o[2], 'Fräsdorn in der Frässpindel', [
        ['Spiralbohrer in der Pinole', 'Dort sitzt ein Morsekegel. Er klemmt von selbst.'],
        ['Zentrierspitze in der Pinole', 'Auch die Zentrierspitze hat einen Morsekegel.'],
      ]),
    ],
    tipps: () => ['Suche im Tabellenbuch die Seite mit Morsekegel und Steilkegel.', 'Alle Morsekegel liegen nahe bei 1 : 20. Der Steilkegel ist viel steiler.', 'Wo wechselt eine Maschine das Werkzeug schnell und automatisch?'],
    loesung: (p) => [`a) Morsekegel ${p.m[0]}: C = 1 : ${MORSE[p.m[0]]}.`, 'b) Steilkegel: C = 7 : 24, für alle Grössen gleich.', 'c) An Fräsmaschinen. Er löst sich leicht und eignet sich für den Werkzeugwechsel.'],
  }),
  // 3) Angabe auf der Zeichnung (2 P), TB S. 79
  task({
    id: 'kgk3', karte: 'klausur', stufe: 2, familie: 'fehler', src: `${SRC}; TB S. 79`,
    title: 'Klausur 3: Kegel auf der Zeichnung (2 P)',
    gen: () => ({ r: mischen<B.Angabe>(['richtig', ...ARTEN]), x: pick([5, 8, 10, 15, 20]), z: pick([...ARTEN]), o: ord(3) }),
    draw: (p) => B.angabenTafel(p.r, einsZu(p.x)),
    text: (p) => `Vier Lernende haben das Kegelverhältnis ${einsZu(p.x)} eingetragen. a) Welche Angabe ist richtig? b) Was ist bei ${'ABCD'[p.r.indexOf(p.z)]} falsch?`,
    asks: (p) => [
      { kind: 'choice', k: 'a) Richtige Angabe', opts: ['A', 'B', 'C', 'D'], a: p.r.indexOf('richtig'), why: p.r.map((x) => (x === 'richtig' ? undefined : B.ANGABE_WHY[x])) },
      W(`b) Fehler bei ${'ABCD'[p.r.indexOf(p.z)]}`, p.o[0], FEHLER_OPT[p.z], ARTEN.filter((x) => x !== p.z).map((x) => [FEHLER_OPT[x], `Dieser Fehler steckt in ${'ABCD'[p.r.indexOf(x)]}.`] as [string, string])),
    ],
    tipps: () => ['Das Sinnbild ist ein gleichschenkliges Dreieck vor der Zahl.', 'Vergleiche die Spitze des Sinnbilds mit der Form des Kegels.'],
    loesung: (p) => [`a) ${'ABCD'[p.r.indexOf('richtig')]}: Sinnbild vor der Zahl, Spitze in Richtung des dünnen Endes.`, `b) ${FEHLER_OPT[p.z]}`],
  }),
  // 4) Fehlende Masse (3 P), MW S. 54–55
  task({
    id: 'kgk4', karte: 'klausur', stufe: 2, familie: 'rechnen', src: SRC,
    title: 'Klausur 4: Kegeliges Wellenende (3 P)',
    gen: () => { const x = pick([5, 8, 10, 12]), dd = pick([4, 5, 6]); return { x, dd, L: x * dd, D: pick([32, 38, 42, 48, 55]) }; },
    draw: (p) => B.kegel({ D: `D = ${p.D}`, d: 'd = ?', L: `L = ${p.L}`, C: einsZu(p.x) }),
    text: (p) => `Ein Wellenende ist kegelig: ${l(`D = ${p.D} mm`)}, ${l(`L = ${p.L} mm`)}, C = ${einsZu(p.x)}. Berechnen Sie a) die Durchmesseränderung Δd, b) den kleinen Durchmesser d und c) den Durchmesser genau in der Mitte der Kegellänge.`,
    asks: (p) => [mm('a) Δd', p.dd), mm('b) d', p.D - p.dd), mm('c) Durchmesser in der Mitte', p.D - p.dd / 2)],
    fehler: (p) => [
      { ask: 0, v: p.dd / 2, msg: 'Das ist die Änderung des Radius. Gefragt ist der Durchmesser.' },
      { ask: 1, v: p.D + p.dd, msg: 'd ist das dünne Ende. Δd wird abgezogen.' },
      { ask: 1, v: p.D - 2 * p.dd, msg: 'Δd gilt schon für den ganzen Durchmesser. Nicht nochmals verdoppeln.' },
      { ask: 2, v: (p.D - p.dd) / 2, msg: 'Nicht d halbieren. In der Mitte hat der Durchmesser erst um die Hälfte von Δd abgenommen.' },
    ],
    tipps: () => ['Δd = L : x.', 'd = D − Δd.', 'Bis zur Mitte ist es nur die halbe Länge.'],
    loesung: (p) => [
      eq('Δd = L : x'),
      `a) ${eq(`Δd = ${p.L} mm : ${p.x} = ${p.dd} mm`)}`,
      `b) ${eq(`d = D − Δd = ${p.D} mm − ${p.dd} mm = ${p.D - p.dd} mm`)}`,
      `c) ${eq(`D − Δd : 2 = ${p.D} mm − ${fmt(p.dd / 2)} mm = ${fmt(p.D - p.dd / 2)} mm`)}`,
    ],
  }),
  // 5) Winkel (4 P), MW S. 55 und 58, Aufgabe 2.5.7
  task({
    id: 'kgk5', karte: 'klausur', stufe: 2, familie: 'rechnen', src: SRC,
    title: 'Klausur 5: Kegelwinkel in Grad, Minuten, Sekunden (4 P)',
    // nur Werte, bei denen die Sekunden nicht nahe bei 0 oder 60 liegen
    gen: () => ({ x: pick([6, 7, 9, 14, 16, 18].filter((x) => { const s = gms(kegelwinkel(1 / x)).s; return s > 4 && s < 56; })) }),
    draw: (p) => B.kegel({ C: einsZu(p.x), spitze: 'α' }),
    text: (p) => `Auf einer Zeichnung steht das Kegelverhältnis ${einsZu(p.x)}. Berechnen Sie a) den Kegelerzeugungswinkel α/2 als Dezimalzahl und b) bis d) den Kegelwinkel α in Grad, Minuten und Sekunden.`,
    asks: (p) => {
      const w = gms(kegelwinkel(1 / p.x));
      return [grad('a) α/2', einstellwinkel(1 / p.x)), { k: 'b) α: Grad', unit: '°', v: w.g, exakt: true }, { k: 'c) α: Minuten', unit: '′', v: w.m, exakt: true }, { k: 'd) α: Sekunden', unit: '″', v: w.s, d: 0, tol: 2 / w.s }];
    },
    fehler: (p) => winkelFehler(0, p.x),
    tipps: (p) => [`tan(α/2) = C : 2 = 1 : ${2 * p.x}. Den Nenner nicht kürzen.`, 'α = 2 · α/2. Rechne mit allen Stellen weiter.', 'Kommastellen · 60 = Minuten. Deren Kommastellen · 60 = Sekunden.'],
    loesung: (p) => [
      eq('tan(α/2) = C : 2'),
      `a) ${eq(`tan(α/2) = 1 : ${2 * p.x}`)} → ${eq(`α/2 = ${fmt(einstellwinkel(1 / p.x), 3)}°`)}`,
      `b) bis d) ${eq(`α = 2 · α/2 = ${fmt(kegelwinkel(1 / p.x), 4)}° = ${gmsText(kegelwinkel(1 / p.x))}`)}`,
    ],
  }),
  // 6) Aussagen (4 P), MW S. 53–56
  task({
    id: 'kgk6', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 6: Kegelverbindungen, richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(AUSSAGEN) }),
    text: () => 'Beurteilen Sie die Aussagen mit «richtig» oder «falsch».',
    asks: (p) => rfListe(AUSSAGEN, p.i),
    tipps: () => ['Was hält den Kegel: ein Mitnehmer oder die Reibung?', 'Flacher Kegel: klemmt. Steiler Kegel: löst sich leicht.'],
    loesung: (p) => rfLoesung(AUSSAGEN, p.i),
  }),
  // 7) Kraftverhältnisse (3 P), MW S. 55, Aufgabe 2.5.3
  task({
    id: 'kgk7', karte: 'klausur', stufe: 3, familie: 'waswaere', src: SRC,
    title: 'Klausur 7: Steiler und flacher Kegel (3 P)',
    gen: () => ({ r: mischen<'steil' | 'flach'>(['steil', 'flach']) }),
    draw: (p) => B.kegelsitz({ reihe: p.r, gleich: true }),
    loesungsbild: (p) => B.kegelsitz({ reihe: p.r }),
    text: () => `Beide Naben werden mit der gleichen Axialkraft ${f('F_a')} aufgedrückt. Die Pfeile ${f('F_N')} sind nicht massstäblich. a) Wo ist die Normalkraft ${f('F_N')} grösser? b) Welche Nabe löst sich leichter? c) Beide Naben werden 1 mm weiter geschoben. Welche wird stärker aufgeweitet?`,
    asks: (p) => {
      const st = p.r.indexOf('steil'), fl = 1 - st;
      const q = (k: string, a: number, w: string) => ({ kind: 'choice' as const, k, opts: ['Kegel A', 'Kegel B'], a, why: [0, 1].map((j) => (j === a ? undefined : w)) });
      return [
        q('a) Grössere Normalkraft', fl, 'Der flache Kegel wirkt wie ein schlanker Keil. Er macht aus wenig Axialkraft viel Normalkraft.'),
        q('b) Löst sich leichter', st, 'Der flache Kegel klemmt stärker. Ist er flach genug, hemmt er sich selbst.'),
        q('c) Stärker aufgeweitet', st, 'Beim flachen Kegel ändert sich der Durchmesser auf 1 mm Weg nur wenig.'),
      ];
    },
    tipps: () => ['Denk an einen Keil zum Holzspalten: schlank oder stumpf?', 'Wie viel ändert sich der Durchmesser auf 1 mm Länge?'],
    loesung: (p) => { const s = 'AB'[p.r.indexOf('steil')], g = 'AB'[p.r.indexOf('flach')]; return [`a) Kegel ${g} (flach): grosse Normalkraft und grosse Flächenpressung.`, `b) Kegel ${s} (steil): Er klemmt wenig und löst sich leicht.`, `c) Kegel ${s} (steil): Auf dem gleichen Weg ändert sich der Durchmesser stärker.`]; },
  }),
  // 8) Hülse (3 P), MW S. 57, Aufgabe 2.5.5
  task({
    id: 'kgk8', karte: 'klausur', stufe: 3, familie: 'umgekehrt', src: SRC,
    title: 'Klausur 8: Kegelige Bohrung (3 P)',
    gen: () => { const x = pick([8, 10, 12, 16]), L = pick([32, 40, 48, 60]), d = pick([20, 25, 30, 35]); return { x, L, d, D: d + L / x }; },
    draw: (p) => B.kegel({ innen: true, D: 'D = ?', d: `d = ${p.d}`, L: `L = ${p.L}` }),
    text: (p) => `Eine Hülse hat eine kegelige Bohrung: ${l(`d = ${p.d} mm`)}, ${l(`L = ${p.L} mm`)}, Kegelerzeugungswinkel α/2 = ${fmt(einstellwinkel(1 / p.x), 3)}°. Berechnen Sie a) den Kegelwinkel α, b) das Kegelverhältnis 1 : x und c) den grossen Durchmesser D.`,
    asks: (p) => [
      grad('a) α', 2 * +einstellwinkel(1 / p.x).toFixed(3)), // aus dem gegebenen, gerundeten Winkel
      { k: 'b) C = 1 :', unit: '', v: p.x, d: 2, tol: 0.005 },
      mm('c) D', p.D),
    ],
    fehler: (p) => [
      { ask: 1, v: 2 * p.x, msg: 'Das ist die Neigung. C = 2 · tan(α/2).' },
      { ask: 2, v: p.d + p.L / (2 * p.x), msg: 'Auf beiden Seiten wächst der Radius. Rechne mit dem ganzen Kegelverhältnis C.' },
      { ask: 2, v: p.d - p.L / p.x, msg: 'D ist der grosse Durchmesser. Δd wird dazugezählt.' },
    ],
    tipps: () => ['α = 2 · α/2.', 'C = 2 · tan(α/2). Dann x = 1 : C.', 'D = d + L : x.'],
    loesung: (p) => [
      eq('C = 2 · tan(α/2)'),
      `a) ${eq(`α = 2 · ${fmt(einstellwinkel(1 / p.x), 3)}° = ${fmt(2 * +einstellwinkel(1 / p.x).toFixed(3), 3)}°`)}`,
      `b) ${eq(`C = 2 · tan ${fmt(einstellwinkel(1 / p.x), 3)}° = ${fmt(1 / p.x, 4)} = ${einsZu(p.x)}`)}`,
      `c) ${eq(`D = d + L : x = ${p.d} mm + ${p.L} mm : ${p.x} = ${fmt(p.D, 2)} mm`)}`,
    ],
  }),
  // 9) Kegel prüfen (2 P), Fachkunde S. 70
  task({
    id: 'kgk9', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC}; Kegelprüfung: Fachkunde S. 70`,
    title: 'Klausur 9: Kegel prüfen (2 P)',
    gen: () => ({ n: pick(['gross', 'klein'] as const), o: ord(3, 3) }),
    draw: (p) => B.kreidestrich(p.n),
    text: () => 'Ein Aussenkegel bekam einen Kreidestrich und wurde in der Lehre verdreht. Das Bild zeigt den Strich danach. a) Mit welcher Lehre prüft man einen Aussenkegel? b) Wo trägt dieser Kegel?',
    asks: (p) => [
      W('a) Lehre', p.o[0], 'Kegellehrhülse', [['Kegellehrdorn', 'Der Lehrdorn prüft die kegelige Bohrung, also den Innenkegel.'], ['Grenzrachenlehre', 'Die Rachenlehre prüft zylindrische Wellen.']]),
      W('b) Tragbild', p.o[1], `nur am ${p.n === 'gross' ? 'kleinen' : 'grossen'} Durchmesser`, [
        [`nur am ${p.n === 'gross' ? 'grossen' : 'kleinen'} Durchmesser`, 'Dort ist der Strich noch da. Die Lehre hat ihn nicht berührt.'],
        ['überall auf der ganzen Länge', 'Dann wäre der Strich überall verwischt.'],
      ]),
    ],
    tipps: () => ['Aussenkegel: Die Lehre muss darüber passen.', 'Wo sich die Flächen berühren, verwischt die Kreide.'],
    loesung: (p) => ['a) Kegellehrhülse. Sie wird über den Kegel geschoben.', `b) Er trägt nur am ${p.n === 'gross' ? 'kleinen' : 'grossen'} Durchmesser. Dort ist die Kreide verwischt. Der Kegelwinkel stimmt nicht.`],
  }),
  // 10) Drehteil (4 P), MW S. 58, Aufgabe 2.5.6
  task({
    id: 'kgk10', karte: 'klausur', stufe: 3, familie: 'kette', src: SRC,
    title: 'Klausur 10: Kegel auf der Drehmaschine (4 P)',
    gen: () => { const x = pick([3, 4, 5]), dd = pick([6, 8, 10, 12]), b = pick([12, 15, 18]); return { x, D: pick([36, 40, 45, 52]), dd, L: x * dd, a: x * dd + b, b, ges: x * dd + b + pick([25, 35]), o: ord(3) }; },
    draw: (p) => B.drehteil({ D: `⌀${p.D}`, d: '⌀d = ?', a: `${p.a}`, b: `${p.b}`, ges: `${p.ges}` }),
    loesungsbild: (p) => B.drehteil({ D: `⌀${p.D}`, d: `⌀${p.D - p.dd}`, a: `${p.a}`, b: `${p.b}`, ges: `${p.ges}`, L: `L = ${p.L}` }),
    text: (p) => `Der Kegel am Drehteil hat C = ${einsZu(p.x)}. Das Bild ist nicht massstäblich. a) Wie lang ist der Kegel? b) Wie gross ist der Durchmesser d am Zapfen? c) Welchen Winkel stellt man am Oberschlitten ein? d) Warum wählt man hier den Oberschlitten und nicht die Reitstockverstellung?`,
    asks: (p) => [
      { k: 'a) L', unit: 'mm', v: p.L, exakt: true }, { k: 'b) d', unit: 'mm', v: p.D - p.dd, exakt: true }, grad('c) Einstellwinkel', einstellwinkel(1 / p.x)),
      W('d) Begründung', p.o[0], 'Der Kegel ist kurz und steil.', [['Der Kegel ist lang und schlank.', 'Für lange, schlanke Kegel nimmt man die Reitstockverstellung.'], ['Der Kegel ist hart und glatt.', 'Härte und Oberfläche entscheiden hier nicht. Es geht um Länge und Winkel.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.a, msg: `In ${p.a} mm ist der Zapfen mit ${p.b} mm enthalten.` },
      { ask: 1, v: p.D - p.a / p.x, msg: 'Nimm nur die Länge des Kegels, ohne Zapfen.' },
      { ask: 1, v: p.D - p.dd / 2, msg: 'L : x ist schon die Änderung des Durchmessers. Nicht halbieren.' },
      ...winkelFehler(2, p.x),
    ],
    tipps: () => ['Kegellänge = Mass bis zur Kegelkante minus Zapfenlänge.', 'd = D − L : x.', 'tan(α/2) = C : 2.', 'Der Reitstock lässt sich nur wenig verschieben.'],
    loesung: (p) => [
      eq('d = D − L : x'), eq('tan(α/2) = C : 2'),
      `a) ${eq(`L = ${p.a} mm − ${p.b} mm = ${p.L} mm`)}`,
      `b) ${eq(`d = ${p.D} mm − ${p.L} mm : ${p.x} = ${p.D - p.dd} mm`)}`,
      `c) ${eq(`tan(α/2) = 1 : ${2 * p.x}`)} → ${eq(`α/2 = ${fmt(einstellwinkel(1 / p.x), 3)}°`)}`,
      'd) Der Kegel ist kurz und steil. Der Reitstock lässt sich nur wenig verstellen. Er passt für lange, schlanke Kegel.',
    ],
  }),
]);
