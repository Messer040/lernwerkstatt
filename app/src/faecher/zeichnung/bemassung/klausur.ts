// Probeklausur «Bemassung» (30 P). Stoff: TopDesign Kap. 5 (S. 71–90). Eigene Worte, eigene Teile und Werte.
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { bemassungsart } from './bilder';
import { BLECHMASSE, absatzBolzen, fehlerPlatte, schraege, symBlech, type Blech, type Bund } from './klausur-bilder';

const SRC = 'Probeklausur, Stoff TopDesign Kap. 5';
const ord = (n: number) => [...Array(n)].map(() => mische(6));

const FEHLER: { f: string; g: string; v: string }[] = [
  { f: 'Das Symbol ⌀ fehlt.', g: 'Der Kreis hat nur eine Zahl.', v: 'Vor die Zahl gehört ⌀: ⌀24.' },
  { f: 'Das Mass steht an verdeckten Kanten.', g: 'Die Masshilfslinien beginnen an Strichlinien.', v: 'Die Nut im Teilschnitt zeigen und dort bemassen.' },
  { f: 'Das Teil ist hier überbemasst.', g: '130, 70 und 200 bilden eine geschlossene Kette.', v: 'Ein Mass in Klammern setzen: (70).' },
  { f: 'Das Mass geht zum Lochrand.', g: 'Löcher bemasst man bis zur Mitte.', v: 'Das Mass bis zur Mittellinie ziehen: 55.' },
];
const SYMBOL: { t: string; r: string; g: string }[] = [
  { t: 'Kugelradius 12 mm', r: 'SR12', g: 'S steht für sphärisch, R für Radius.' }, { t: 'Kugeldurchmesser 12 mm', r: 'S⌀12', g: 'S steht für sphärisch, ⌀ für Durchmesser.' },
  { t: 'Schlüsselweite 12 mm', r: 'SW12', g: 'SW ist der Abstand von zwei parallelen Schlüsselflächen.' }, { t: 'Vierkant mit 12 mm Seitenlänge', r: '□12', g: 'Das kleine Quadrat steht für einen Vierkant.' },
  { t: 'Blechdicke 12 mm', r: 't=12', g: 't steht für die Dicke.' },
];
const AUSSAGEN: [string, boolean, string][] = [
  ['Die Mittellinie ragt über die Kanten vom symmetrischen Teil hinaus.', true, 'So erkennt man sofort, dass das Teil symmetrisch ist.'],
  ['Die Lage der Mittellinie muss man bei einem symmetrischen Teil bemassen.', false, 'Die Mittellinie wird nicht bemasst. Sie liegt immer in der Mitte.'],
  ['Bei einem Drehteil gehört die Fase ins Längenmass.', true, 'Das Mass geht bis zur Stirnfläche. Die Fase ist darin enthalten.'],
  ['Reihenmasse nimmt man, damit sich Abweichungen nicht addieren.', false, 'Gerade bei Reihenmassen addieren sich die Abweichungen.'],
  ['Ein Hilfsmass steht in Klammern und hat keine Toleranz.', true, 'Es dient nur zur Information.'],
  ['Ein unsymmetrisches Blech bemasst man von zwei Kanten aus, die rechtwinklig zueinander stehen.', true, 'Das sind die Massbezugskanten.'],
  ['Laufende Bemassung braucht mehr Platz als Parallelbemassung.', false, 'Sie braucht weniger Platz: Alle Masse liegen auf einer Linie.'],
  ['Ein Drehteil zeichnet man meistens mit senkrechter Achse.', false, 'Man zeichnet es so, wie es in der Drehmaschine liegt: mit waagrechter Achse.'],
];
/** Operationen am Quader (TopDesign S. 86): welche Masse braucht es? */
const OPERATION: { t: string; n: number; g: string }[] = [
  { t: 'durchgehende Bohrung', n: 3, g: 'Durchmesser und zwei Masse für die Lage der Mitte.' },
  { t: 'Eckausschnitt rechtwinklig, durchgehend', n: 2, g: 'Länge und Höhe. Die Ecke legt die Lage fest.' },
  { t: 'Grundkörper Quader', n: 3, g: 'Länge, Höhe und Tiefe.' },
  { t: 'Sackloch ohne Gewinde', n: 4, g: 'Durchmesser, Tiefe und zwei Masse für die Lage der Mitte.' },
];
const tan = (a: number) => Math.tan((a * Math.PI) / 180);

export const KLAUSUR: Task[] = [
  task({
    id: 'bmk1', karte: 'klausur', stufe: 2, familie: 'kette', src: `${SRC} (S. 72)`,
    title: 'Klausur 1: Zweipunktmass prüfen (3 P)',
    gen: () => { const d = pick([20, 24, 30, 36]), T = pick([0.1, 0.2]), gut = pick([true, false]), m = [0.5, -0.4, gut ? 0.8 : pick([1.3, -1.4])].map((x) => d + x * T); return { d, T, m: mischen(m), gut, o: ord(1) }; },
    text: (p) => `Auf der Zeichnung steht ⌀${p.d} ±${fmt(p.T, 1)}. Mit der Messschraube misst man an drei Stellen der Welle: ${p.m.map((x) => `${fmt(x, 2)} mm`).join(', ')}.`,
    asks: (p) => [
      { k: 'a) Höchstmass', unit: 'mm', v: p.d + p.T, d: 1, exakt: true }, { k: 'b) Mindestmass', unit: 'mm', v: p.d - p.T, d: 1, exakt: true },
      wahl('c) Urteil', p.o[0], p.gut ? 'Gut, weil jedes einzelne Mass passt' : 'Ausschuss, weil ein einzelnes Mass nicht passt', [
        [p.gut ? 'Ausschuss, weil die drei Masse verschieden sind' : 'Gut, weil der Durchschnitt der Masse passt', p.gut ? 'Die Masse dürfen verschieden sein. Sie müssen nur alle zwischen den Grenzen liegen.' : 'Der Durchschnitt zählt nicht. Jedes einzelne Zweipunktmass muss zwischen den Grenzen liegen.'],
        [p.gut ? 'Ausschuss, weil ein einzelnes Mass nicht passt' : 'Gut, weil zwei von drei Massen passen', p.gut ? 'Vergleiche noch einmal: Alle drei liegen zwischen den Grenzen.' : 'Es müssen alle Stellen passen, nicht nur die meisten.'],
      ]),
    ],
    tipps: () => ['Höchstmass: Nennmass plus oberes Abmass.', 'Vergleiche jede Messung einzeln mit beiden Grenzen.', 'Das Zweipunktmass gilt an jeder Stelle vom Zylinder.'],
    loesung: (p) => ['Höchstmass = Nennmass + Abmass', `a) ${p.d} + ${fmt(p.T, 1)} = ${fmt(p.d + p.T, 1)} mm`, `b) ${p.d} − ${fmt(p.T, 1)} = ${fmt(p.d - p.T, 1)} mm`, p.gut ? 'c) Alle drei Werte liegen zwischen den Grenzen: gut.' : `c) ${fmt(p.m.find((x) => Math.abs(x - p.d) > p.T)!, 2)} mm liegt ausserhalb: Ausschuss.`],
  }),
  task({
    id: 'bmk2', karte: 'klausur', stufe: 1, familie: 'umgekehrt', src: `${SRC} (S. 78, 82)`,
    title: 'Klausur 2: Masssymbole schreiben (2 P)',
    gen: () => ({ i: mischen([0, 1, 2, 3, 4]).slice(0, 2), o: ord(2) }),
    text: () => 'Wie schreibst du diese Masse auf die Zeichnung?',
    asks: (p) => p.i.map((x, n) => wahl(`${'ab'[n]}) ${SYMBOL[x].t}`, p.o[n], SYMBOL[x].r, SYMBOL.filter((y) => y !== SYMBOL[x]).slice(0, 3).map((y): [string, string] => [y.r, `${y.r} heisst: ${y.t}. ${y.g}`]))),
    tipps: () => ['Das Symbol steht immer vor der Zahl.', 'S allein vor einem anderen Symbol bedeutet Kugel.', 'SW sind zwei Buchstaben mit einer eigenen Bedeutung.'],
    loesung: (p) => p.i.map((x, n) => `${'ab'[n]}) ${SYMBOL[x].r}. ${SYMBOL[x].g}`),
  }),
  task({
    id: 'bmk3', karte: 'klausur', stufe: 3, familie: 'waswaere', src: `${SRC} (S. 75)`,
    title: 'Klausur 3: Laufende Bemassung und Toleranz (3 P)',
    gen: () => { const a = pick([15, 20, 25]), b = a + pick([30, 35]), c = b + pick([20, 25, 30]); return { x: [a, b, c], T: pick([0.1, 0.15, 0.2]), o: ord(1) }; },
    draw: (p) => bemassungsart('steigend', p.x),
    text: (p) => `Alle Masse haben die Toleranz ±${fmt(p.T)} mm. Wichtig für die Funktion ist der Abstand zwischen der ersten und der dritten Bohrung.`,
    asks: (p) => [
      { k: 'a) Nennabstand Bohrung 1 bis 3', unit: 'mm', v: p.x[2] - p.x[0], d: 0, exakt: true },
      { k: 'b) Grösste mögliche Abweichung von diesem Abstand (±)', unit: 'mm', v: 2 * p.T, d: 2, tol: 0.001 },
      wahl('c) Wie bemasst man besser?', p.o[0], 'Abstand 1 bis 3 direkt bemassen', [['Abstände 1 bis 2 und 2 bis 3 bemassen', 'Auch so addieren sich zwei Abweichungen. Das wichtige Mass muss direkt dastehen.'], ['Abstände ab der rechten Kante bemassen', 'Dann fehlt das direkte Mass immer noch. Es ändert sich nur der Ursprung.'], ['Abstand 1 bis 3 in Klammern ergänzen', 'Ein Mass in Klammern ist ein Hilfsmass ohne Toleranz. Das Funktionsmass muss verbindlich dastehen.']]),
    ],
    fehler: (p) => [{ ask: 1, v: p.T, msg: 'Der Abstand ergibt sich aus zwei Massen. Beide dürfen abweichen.' }, { ask: 0, v: p.x[2], msg: 'Das ist der Abstand von der linken Kante, nicht von der ersten Bohrung.' }],
    tipps: () => ['Alle Zahlen zählen ab dem Ursprung links.', 'Schlimmster Fall: Eine Bohrung ist zu weit links, die andere zu weit rechts.', 'Ein Funktionsmass trägt man direkt ein.'],
    loesung: (p) => ['a = x_3 − x_1', `a) ${p.x[2]} − ${p.x[0]} = ${p.x[2] - p.x[0]} mm`, `b) ${fmt(p.T)} + ${fmt(p.T)} = ${fmt(2 * p.T)} mm. Bei zwei Massen addieren sich die Abweichungen.`, 'c) Das Funktionsmass direkt eintragen. Das gibt eine kombinierte Bemassung.'],
  }),
  task({
    id: 'bmk4', karte: 'klausur', stufe: 2, familie: 'fehler', src: `${SRC} (S. 78–80); Normen-Auszug S. 57–59`,
    title: 'Klausur 4: Vier Fehler in der Zeichnung (4 P)',
    gen: () => ({ nr: mischen([1, 2, 3, 4]), o: ord(4) }),
    draw: (p) => fehlerPlatte(p.nr),
    loesungsbild: () => fehlerPlatte(null),
    text: () => 'An den vier nummerierten Stellen ist falsch bemasst. Was ist falsch? (Die Zeichnung ist noch nicht fertig: Einige Masse fehlen.)',
    asks: (p) => [1, 2, 3, 4].map((q) => { const y = p.nr.indexOf(q); return wahl(`Stelle ${q}`, p.o[q - 1], FEHLER[y].f, FEHLER.filter((_, i) => i !== y).map((x): [string, string] => [x.f, `Das trifft an einer anderen Stelle zu. Hier gilt: ${FEHLER[y].g}`])); }),
    tipps: () => ['Was bedeutet die gestrichelte Linie?', 'Rechne die obere Masskette nach. Braucht es alle Zahlen?', 'Wo setzt der Bohrer an: am Rand oder in der Mitte?'],
    loesung: (p) => [1, 2, 3, 4].map((q) => { const x = FEHLER[p.nr.indexOf(q)]; return `Stelle ${q}: ${x.f} ${x.v}`; }),
  }),
  task<{ b: Blech; f: number; o: number[][] }>({
    id: 'bmk5', karte: 'klausur', stufe: 2, familie: 'fehler', src: `${SRC} (S. 81–83)`,
    title: 'Klausur 5: Was fehlt am symmetrischen Blech? (3 P)',
    gen: () => ({ b: { B: pick([100, 110, 120]), H: pick([42, 46, 50]), a: pick([50, 60, 70]), h: pick([18, 20, 22]), d: pick([10, 12]), t: pick([2, 3]) }, f: pick([1, 3, 4, 5]), o: ord(2) }),
    draw: (p) => symBlech(p.b, p.f),
    loesungsbild: (p) => symBlech(p.b, -1),
    text: () => 'Das Blech ist symmetrisch. a) Welches Mass fehlt? b) Wie weit ist eine Lochmitte von der nächsten Seitenkante entfernt? c) Was ist die Bezugslinie für die Breitenmasse?',
    asks: (p) => [
      wahl('a) Fehlendes Mass', p.o[0], BLECHMASSE[p.f], BLECHMASSE.filter((_, i) => i !== p.f).slice(0, 3).map((x): [string, string] => [x, 'Dieses Mass steht in der Zeichnung. Geh die Masse der Reihe nach durch.'])),
      { k: 'b) Abstand zur Seitenkante', unit: 'mm', v: (p.b.B - p.b.a) / 2, d: 0, exakt: true },
      wahl('c) Bezugslinie', p.o[1], 'die Mittellinie', [['die linke Kante', 'Das gilt bei unsymmetrischen Teilen. Hier zählt die Symmetrie.'], ['die Unterkante', 'Die Unterkante ist die Bezugskante für die Höhen.'], ['die linke Lochmitte', 'Bei symmetrischen Teilen zählt die Symmetrielinie, nicht ein Loch.']]),
    ],
    fehler: (p) => [{ ask: 1, v: p.b.B - p.b.a, msg: 'Das sind beide Seiten zusammen. Teile durch zwei.' }],
    tipps: () => ['Prüfe: Aussenmasse, Lage der Löcher, Grösse der Löcher, Dicke.', 'Links und rechts bleibt gleich viel übrig.', 'Um welche Linie kann man das Blech spiegeln?'],
    loesung: (p) => [`a) Es fehlt: ${BLECHMASSE[p.f]}.`, 'e = (B − a) : 2', `b) (${p.b.B} − ${p.b.a}) : 2 = ${(p.b.B - p.b.a) / 2} mm. Dieses Mass trägt man nicht ein, die Symmetrie genügt.`, 'c) Breitenmasse liegen symmetrisch zur Mittellinie.'],
  }),
  task<{ b: Bund; T: number; o: number[][] }>({
    id: 'bmk6', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} (S. 77, 84)`,
    title: 'Klausur 6: Abgesetzter Bolzen (4 P)',
    gen: () => { const L1 = pick([18, 20, 22, 25]), L2 = L1 + pick([15, 17, 20]), L = L2 + pick([12, 14, 16]); return { b: { L1, L2, L, d: pick([[30, 22, 14], [28, 20, 12], [32, 24, 16]] as [number, number, number][]) }, T: pick([0.1, 0.2, 0.3]), o: ord(1) }; },
    draw: (p) => absatzBolzen(p.b),
    text: (p) => `Der Bolzen ist parallel von der rechten Stirnfläche aus bemasst. Jedes Längenmass hat die Toleranz ±${fmt(p.T, 1)} mm. (Von den Durchmessern ist nur der grösste eingetragen.)`,
    asks: (p) => [
      { k: 'a) Länge vom mittleren Absatz', unit: 'mm', v: p.b.L2 - p.b.L1, d: 0, exakt: true },
      { k: 'b) Länge vom dicken Bund', unit: 'mm', v: p.b.L - p.b.L2, d: 0, exakt: true },
      { k: 'c) Kleinste mögliche Bundlänge', unit: 'mm', v: p.b.L - p.b.L2 - 2 * p.T, d: 1, tol: 0.001 },
      wahl(`d) Wie weit reicht das Mass ${p.b.L1} nach rechts?`, p.o[0], 'bis zur Stirnfläche, mit der Fase', [['bis zum Anfang der Fase, ohne die Fase', 'Beim Drehen misst man bis zur Stirnfläche. Die Fase gehört zum Längenmass.'], ['bis zur Mitte der Fase, halb mit der Fase', 'Die Mitte der Fase ist keine messbare Kante.']]),
    ],
    fehler: (p) => [{ ask: 2, v: p.b.L - p.b.L2 - p.T, msg: 'Zwei Masse bestimmen den Bund. Beide können ungünstig liegen.' }],
    tipps: () => ['Alle drei Masse beginnen rechts.', 'Die Länge dazwischen ist die Differenz von zwei Massen.', 'Am kürzesten wird der Bund, wenn das Gesamtmass klein und das andere Mass gross ausfällt.'],
    loesung: (p) => ['l_Absatz = L_2 − L_1', `a) ${p.b.L2} − ${p.b.L1} = ${p.b.L2 - p.b.L1} mm`, `b) ${p.b.L} − ${p.b.L2} = ${p.b.L - p.b.L2} mm`, `c) (${p.b.L} − ${fmt(p.T, 1)}) − (${p.b.L2} + ${fmt(p.T, 1)}) = ${fmt(p.b.L - p.b.L2 - 2 * p.T, 1)} mm. Ist der Bund wichtig, bemasst man ihn direkt.`, 'd) Fasen gehören bei Drehteilen ins Längenmass.'],
  }),
  task({
    id: 'bmk7', karte: 'klausur', stufe: 2, familie: 'rechnen', src: `${SRC} (S. 77)`,
    title: 'Klausur 7: Anschrägung umrechnen (3 P)',
    gen: () => ({ H: pick([40, 45, 50]), l: pick([50, 60]), a: pick([18, 20, 25]), o: ord(1) }),
    draw: (p) => schraege(p),
    loesungsbild: (p) => schraege(p, fmt(p.l * tan(p.a), 1)),
    text: (p) => `Die Anschrägung ist mit der Länge ${p.l} mm und dem Winkel ${p.a}° bemasst. Die Prüferin will lieber zwei Längen.`,
    asks: (p) => [
      { k: 'a) Höhe der Anschrägung', unit: 'mm', v: p.l * tan(p.a), d: 1, tol: 0.006 },
      { k: 'b) Höhe der rechten Kante', unit: 'mm', v: p.H - p.l * tan(p.a), d: 1, tol: 0.006 },
      wahl('c) Darf man Länge, Höhe und Winkel eintragen?', p.o[0], 'Nein, das Teil wäre überbemasst.', [['Ja, das Teil ist dann genauer.', 'Drei Angaben können sich widersprechen. Zwei genügen.'], ['Nein, ein Winkel ist nie erlaubt.', 'Länge und Winkel sind erlaubt. Nur die dritte Angabe ist zu viel.'], ['Ja, wenn alle drei toleriert sind.', 'Dann widersprechen sich die Toleranzen. Die dritte Angabe dürfte nur in Klammern stehen.']]),
    ],
    fehler: (p) => [{ ask: 0, v: p.l * Math.sin((p.a * Math.PI) / 180), msg: 'Mit dem Sinus braucht es die schräge Länge. Bekannt ist die waagrechte Länge.' }],
    tipps: () => ['Die Anschrägung ist ein rechtwinkliges Dreieck.', 'Bekannt: Winkel und Ankathete. Gesucht: Gegenkathete.', 'Die rechte Kante ist der Rest von der ganzen Höhe.'],
    loesung: (p) => ['h = l · tan α', `a) ${p.l} mm · tan ${p.a}° = ${fmt(p.l * tan(p.a), 1)} mm`, `b) ${p.H} − ${fmt(p.l * tan(p.a), 1)} = ${fmt(p.H - p.l * tan(p.a), 1)} mm`, 'c) Zwei Angaben bestimmen die Schräge. Eine dritte dürfte nur als Hilfsmass in Klammern stehen.'],
  }),
  task({
    id: 'bmk8', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} (S. 79)`,
    title: 'Klausur 8: Lochreihe in der Leiste (3 P)',
    gen: () => { const n = rng(4, 7, 1), a = pick([15, 20, 25, 30]), e = pick([10, 12, 15, 18]); return { n, a, e, L: (n - 1) * a + 2 * e, o: ord(1) }; },
    text: (p) => `Eine Leiste ist ${p.L} mm lang. Sie hat ${p.n} Bohrungen ⌀8 mit gleichem Abstand ${p.a} mm. Die Lochreihe sitzt genau in der Mitte der Leiste.`,
    asks: (p) => [
      wahl('a) Vereinfachte Angabe der Abstände', p.o[0], `${p.n - 1}× ${p.a} = (${(p.n - 1) * p.a})`, [[`${p.n}× ${p.a} = (${p.n * p.a})`, 'Gezählt werden die Abstände, nicht die Bohrungen. Es gibt einen Abstand weniger.'], [`(${p.n - 1}× ${p.a}) = ${(p.n - 1) * p.a}`, 'Das Hilfsmass ist die Summe. Sie steht in Klammern, nicht die Teilung.'], [`${p.n - 1}× ${p.a} = ${(p.n - 1) * p.a}`, 'Die Summe ergibt sich aus der Teilung. Sie ist ein Hilfsmass und steht in Klammern.']]),
      { k: 'b) Abstand erste Bohrung bis Leistenende', unit: 'mm', v: p.e, d: 0, exakt: true },
      { k: 'c) Steg zwischen zwei Bohrungen', unit: 'mm', v: p.a - 8, d: 0, exakt: true },
    ],
    fehler: (p) => [{ ask: 1, v: 2 * p.e, msg: 'Das sind beide Enden zusammen. Teile durch zwei.' }, { ask: 2, v: p.a - 4, msg: 'Links und rechts geht je ein halber Durchmesser weg, also ein ganzer.' }],
    tipps: () => ['Zähle die Abstände mit den Fingern: Zwischen zwei Löchern gibt es einen.', 'Was bleibt von der Leiste übrig? Verteile es auf beide Enden.', 'Der Steg ist Werkstoff: Abstand der Mitten minus Durchmesser.'],
    loesung: (p) => ['e = (L − n · a) : 2', `a) ${p.n} Bohrungen haben ${p.n - 1} Abstände: ${p.n - 1}× ${p.a} = (${(p.n - 1) * p.a})`, `b) (${p.L} − ${(p.n - 1) * p.a}) : 2 = ${p.e} mm`, `c) ${p.a} − 8 = ${p.a - 8} mm`],
  }),
  task({
    id: 'bmk9', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} (S. 86)`,
    title: 'Klausur 9: Masse pro Arbeitsgang (2 P)',
    gen: () => ({ i: mischen([0, 1, 2, 3]).slice(0, 2) }),
    text: () => 'Bei einem prismatischen Teil bemasst man jede Operation für sich. Wie viele Masse braucht es?',
    asks: (p) => p.i.map((x, n) => ({ k: `${'ab'[n]}) ${OPERATION[x].t}`, unit: '', v: OPERATION[x].n, d: 0, exakt: true })),
    tipps: () => ['Frage zuerst: Wie gross ist die Form?', 'Frage dann: Wo liegt sie? Eine Mitte braucht zwei Masse.', 'Geht die Form ganz durch, braucht es keine Tiefe.'],
    loesung: (p) => ['Anzahl = Grösse + Lage', ...p.i.map((x, n) => `${'ab'[n]}) ${OPERATION[x].n}: ${OPERATION[x].g}`), 'Zusammengehörige Masse trägt man in der gleichen Ansicht ein.'],
  }),
  task({
    id: 'bmk10', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} (S. 73–84)`,
    title: 'Klausur 10: Regeln der Bemassung (3 P)',
    gen: () => { for (;;) { const i = mischen([...AUSSAGEN.keys()]).slice(0, 6), w = i.filter((x) => AUSSAGEN[x][1]).length; if (w > 1 && w < 5) return { i }; } },
    text: () => 'Richtig oder falsch?',
    asks: (p) => p.i.map((x, n) => { const [t, w, g] = AUSSAGEN[x]; return { kind: 'choice' as const, k: `${'abcdef'[n]}) ${t}`, opts: ['richtig', 'falsch'], a: w ? 0 : 1, why: w ? [undefined, g] : [g, undefined] }; }),
    tipps: () => ['Denke an ein Drehteil in der Maschine.', 'Frage dich: Könnte man das Teil ohne dieses Mass herstellen?', 'Reihe, parallel, laufend: Wo beginnt jedes Mass?'],
    loesung: (p) => p.i.map((x, n) => `${'abcdef'[n]}) ${AUSSAGEN[x][1] ? 'Richtig' : 'Falsch'}. ${AUSSAGEN[x][2]}`),
  }),
];
