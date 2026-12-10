// Zahnrad-Aufgaben nach Machine World Kap. 4.5 (Seiten von Elias, 10.12.2026). Eigene Worte und Bilder.
import { task, type Begriff, type Task } from '../../../../core/types';
import { eq, f, l, r as res } from '../../../../core/text';
import { fmt, pick, rng } from '../../../../core/zahl';
import { buch, ord, RF, W } from '../../hilfe';
import { FEIN, ohneTreffer } from '../aufgaben';
import * as B from './bilder';
import type { Kegel, Kurve, Verz } from './bilder';

const MW = 'nach Machine World, Aufgabe ';
const PI = Math.PI;
type F2 = [string, string][];
const mm = (x: number, d = 2) => `${fmt(x, d)} mm`;
const N = (x: number) => `${fmt(x, 0)} N`;
/** n verschiedene Einträge in zufälliger Reihenfolge. */
const zieh = <T>(a: readonly T[], n: number): T[] => {
  const b = [...a], o: T[] = [];
  while (o.length < n) o.push(b.splice(Math.floor(Math.random() * b.length), 1)[0]);
  return o;
};

// ---------- Eigenschaften (4.5.1) ----------
const VOR: [string, string][] = [
  ['kein Schlupf, die Übersetzung bleibt genau', 'Die Zähne greifen formschlüssig ineinander. Darum rutscht nichts.'],
  ['überträgt auch grosse Drehmomente', 'Die Kraft geht von Zahn zu Zahn und hängt nicht von der Reibung ab.'],
  ['braucht wenig Platz zwischen den Wellen', 'Die Wellen liegen nahe beieinander. Ein Riemen braucht mehr Abstand.'],
  ['hoher Wirkungsgrad bei guter Schmierung', 'Die Flanken wälzen sich vor allem ab. Es gibt wenig Reibung.'],
];
const NACH: [string, string][] = [
  ['läuft lauter als ein Riementrieb', 'Jeder Zahn, der neu in den Eingriff kommt, gibt einen kleinen Stoss.'],
  ['braucht Schmierung, meist ein Ölbad', 'Metall läuft auf Metall. Ohne Öl verschleissen die Flanken.'],
  ['gibt Stösse hart an die Welle weiter', 'Stahl auf Stahl federt fast nicht. Ein Riemen dämpft Stösse.'],
  ['teure Fertigung mit engen Toleranzen', 'Flankenform, Teilung und Achsabstand müssen genau stimmen.'],
];

// ---------- Formeltabelle (4.5.2) ----------
const FT = {
  p: { k: 'Zahnteilung p', r: 'p = π · m', falsch: [['p = m : π', 'Umgekehrt: m = p : π. Die Teilung ist grösser als der Modul.'], ['p = 2 · m', 'Das ist die Zahnhöhe ohne Kopfspiel.']] as F2 },
  m: { k: 'Modul m', r: 'm = d : z', falsch: [['m = z : d', 'Verkehrt geteilt. Der Modul ist Teilkreisdurchmesser pro Zahn.'], ['m = d · z', 'd = m · z. Nach m umgestellt wird geteilt.']] as F2 },
  ha: { k: 'Kopfhöhe h_a', r: 'h_a = m', falsch: [['h_a = m + c', 'Das ist die Fusshöhe. Das Kopfspiel liegt am Zahnfuss.'], ['h_a = 2 · m', 'So viel macht es am Durchmesser aus, weil zwei Zähne gegenüber liegen.']] as F2 },
  hf: { k: 'Fusshöhe h_f (allgemein)', r: 'h_f = m + c', falsch: [['h_f = m − c', 'Die Lücke muss tiefer sein als der Zahnkopf, nicht flacher.'], ['h_f = 2 · m + c', 'Das ist die ganze Zahnhöhe h.']] as F2 },
  h: { k: 'Zahnhöhe h (mit c = 0,25 · m)', r: 'h = 2,25 · m', falsch: [['h = 1,25 · m', 'Das ist nur die Fusshöhe. Die Kopfhöhe m fehlt.'], ['h = 2,5 · m', 'Das Kopfspiel zählt nur einmal: m + m + 0,25 · m.']] as F2 },
  d: { k: 'Teilkreisdurchmesser d', r: 'd = m · z', falsch: [['d = π · m', 'Das ist die Teilung p.'], ['d = m · (z + 2)', 'Das ist der Kopfkreisdurchmesser.']] as F2 },
  da: { k: 'Kopfkreisdurchmesser d_a', r: 'd_a = d + 2 · m', falsch: [['d_a = d + m', 'Die Kopfhöhe zählt auf beiden Seiten.'], ['d_a = d + 2,5 · m', 'Die 2,5 gehört zum Fusskreis. Am Kopf gibt es kein Kopfspiel.']] as F2 },
  c: { k: 'Kopfspiel c (üblicher Bereich)', r: 'c = 0,1 … 0,3 · m', falsch: [['c = 1,0 … 1,3 · m', 'Das wäre mehr als eine ganze Kopfhöhe.'], ['c = 0,01 … 0,03 · m', 'Das ist zu wenig. Schmutz und Öl hätten keinen Platz.']] as F2 },
  df: { k: 'Fusskreisdurchmesser d_f (allgemein)', r: 'd_f = d − 2 · (m + c)', falsch: [['d_f = d − (m + c)', 'Die Fusshöhe zählt auf beiden Seiten.'], ['d_f = d − 2 · (m − c)', 'h_f = m + c. Mit Minus wäre die Lücke zu flach.']] as F2 },
  a: { k: 'Achsabstand a', r: 'a = (d_1 + d_2) : 2', falsch: [['a = d_1 + d_2', 'Es zählen die Radien, nicht die Durchmesser.'], ['a = (d_a1 + d_a2) : 2', 'Die Räder berühren sich auf den Teilkreisen, nicht auf den Kopfkreisen.']] as F2 },
};
type FK = keyof typeof FT;
const ZAHN: FK[] = ['p', 'm', 'ha', 'hf', 'h'], KREIS: FK[] = ['d', 'da', 'c', 'df', 'a'];
const formelFragen = (k: FK[], o: number[][]) => k.map((x, i) => W(`${'abcde'[i]}) ${FT[x].k}`, o[i], FT[x].r, FT[x].falsch));

// ---------- Verzahnungsarten ----------
const VZ: Record<Verz, { name: string; kraft: string; grund: string }> = {
  gerade: { name: 'geradverzahnt', kraft: 'Es gibt keine Axialkraft.', grund: 'Die Zähne liegen parallel zur Achse. Es wirkt nur die Umfangskraft.' },
  schraeg: { name: 'schrägverzahnt', kraft: 'Sie schiebt das Rad nach einer Seite.', grund: 'Alle Zähne sind gleich geneigt. Die Axialkraft wirkt darum nur in eine Richtung.' },
  pfeil: { name: 'pfeilverzahnt', kraft: 'Zwei Axialkräfte heben sich auf.', grund: 'Die Zähne bilden ein V ohne Lücke. Links und rechts sind die Axialkräfte gleich gross und entgegengesetzt.' },
  doppel: { name: 'doppelschrägverzahnt', kraft: 'Zwei Axialkräfte heben sich auf.', grund: 'Zwei schräge Hälften mit einer Rille dazwischen. Ihre Axialkräfte sind gleich gross und entgegengesetzt.' },
};
const KRAFTFALSCH: Record<string, string> = {
  'Es gibt keine Axialkraft.': 'Nur bei geraden Zähnen. Schräge Zähne drücken auch in Achsrichtung.',
  'Sie schiebt das Rad nach einer Seite.': 'Das gilt, wenn alle Zähne in die gleiche Richtung geneigt sind.',
  'Zwei Axialkräfte heben sich auf.': 'Dazu braucht es zwei Zahnhälften mit entgegengesetzter Neigung.',
};

// ---------- Flankenkurven ----------
const KU: Record<Kurve, { name: string; wie: string; wo: string }> = {
  evolvente: { name: 'Evolvente', wie: 'Eine Gerade rollt auf einem Kreis ab.', wo: 'Getriebe in Maschinen und Autos' },
  ortho: { name: 'Orthozykloide', wie: 'Ein Kreis rollt auf einer Geraden ab.', wo: 'Räder in mechanischen Uhren' },
  epi: { name: 'Epizykloide', wie: 'Ein Kreis rollt aussen auf einem Kreis ab.', wo: 'Räder in mechanischen Uhren' },
  hypo: { name: 'Hypozykloide', wie: 'Ein Kreis rollt innen in einem Kreis ab.', wo: 'Räder in mechanischen Uhren' },
};

const KG: Record<Kegel, string> = {
  gerade: 'Die Zähne zeigen genau auf die Mitte (Kegelspitze).',
  schraeg: 'Die Zähne sind gerade, zielen aber neben der Mitte vorbei.',
  bogen: 'Die Zähne sind gekrümmt.',
};

/** Genormter Modul nach der Tabelle: nächster Wert nach oben. */
function modulZufall() {
  const [a, b, sp] = pick(B.REIHE.slice(0, 3));
  const n = Math.round((b - a) / sp), m = a + sp * rng(1, n, 1);
  return { min: +(m - sp * pick([0.28, 0.4, 0.6])).toFixed(2), m, a, b, sp, z: rng(18, 45, 1) };
}

const LISTE: Task[] = [
  task({
    id: 'z20', karte: 'flanken', stufe: 1, familie: 'begruenden', src: MW + '4.5.1', title: 'Vor- und Nachteile von Zahnrädern',
    gen: () => ({ v: zieh([0, 1, 2, 3], 2), n: zieh([0, 1, 2, 3], 3), o: ord(3, 3, 3) }),
    draw: () => B.eingriff(),
    text: () => 'Zwei Wellen kann man mit einem Riemen oder mit Zahnrädern verbinden. Vergleiche das Zahnradpaar mit einem Keilriemen.',
    asks: (p) => [
      W('a) Vorteil der Zahnräder', p.o[0], VOR[p.v[0]][0], p.n.slice(0, 2).map((i) => [NACH[i][0], `Das stimmt, ist aber ein Nachteil. ${NACH[i][1]}`])),
      W('b) Nachteil der Zahnräder', p.o[1], NACH[p.n[2]][0], p.v.map((i) => [VOR[i][0], `Das stimmt, ist aber ein Vorteil. ${VOR[i][1]}`])),
      W('c) Die Maschine blockiert plötzlich. Was passiert am Zahnradpaar?', p.o[2], 'Es kann nicht rutschen. Zähne können brechen.', [
        ['Es rutscht kurz durch. Danach läuft es weiter.', 'Das macht ein Riemen (kraftschlüssig). Zähne sind formschlüssig.'],
        ['Es kuppelt sich aus. Die Wellen stehen still.', 'Ein Zahnradpaar trennt nicht von selbst. Dafür braucht es eine Kupplung.'],
      ]),
    ],
    tipps: () => ['Zähne greifen formschlüssig ineinander. Was heisst das für das Rutschen?', 'Vorteil = nützt dir. Nachteil = kostet Geld, Lärm oder Wartung.', 'Riemen: leise und federnd. Zahnrad: genau und hart.'],
    loesung: () => [
      `Vorteile: ${VOR.map((x) => x[0]).join('; ')}.`,
      `Nachteile: ${NACH.map((x) => x[0]).join('; ')}.`,
      'c) Formschluss heisst: Es rutscht nie. Bei einer Blockade steigt die Kraft am Zahn, bis etwas bricht. Darum baut man bei Gefahr eine Rutschkupplung ein.',
    ],
  }),

  task({
    id: 'z21', karte: 'kreise', stufe: 1, familie: 'bild', src: MW + '4.5.2', title: 'Formeltabelle: der Zahn',
    gen: () => ({ o: ord(3, 3, 3, 3, 3) }),
    draw: () => B.eingriff({ ha: 'h_a', hf: 'h_f', h: 'h', p: 'p', c: 'c' }),
    text: () => 'Ergänze die Formeltabelle für ein geradverzahntes Aussenstirnrad. m ist der Modul, z die Zähnezahl, c das Kopfspiel.',
    asks: (p) => formelFragen(ZAHN, p.o),
    tipps: () => ['Der Kopf ist genau einen Modul hoch.', 'Der Fuss ist um das Kopfspiel tiefer als der Kopf hoch ist.', 'Teilkreisumfang: π · d = z · p. Daraus folgt p = π · m.'],
    loesung: () => [
      eq(l('p') + ' = π · m'), eq('m = ' + l('d') + ' : z = ' + l('p') + ' : π'), eq(l('h_a') + ' = m'),
      `${eq(l('h_f') + ' = m + c')}. Mit c = 0,25 · m wird h_f = 1,25 · m.`,
      `${eq(l('h') + ' = h_a + h_f = 2 · m + c')}. Mit c = 0,25 · m wird h = 2,25 · m.`,
    ],
  }),
  task({
    id: 'z22', karte: 'kreise', stufe: 2, familie: 'bild', src: MW + '4.5.2', title: 'Formeltabelle: Kreise und Achsabstand',
    gen: () => ({ o: ord(3, 3, 3, 3, 3) }),
    draw: () => B.eingriff({ d: 'd', da: 'd_a', df: 'd_f', c: 'c' }),
    text: () => 'Ergänze den zweiten Teil der Formeltabelle. Das untere Rad ist angeschrieben. m ist der Modul, z die Zähnezahl, c das Kopfspiel.',
    asks: (p) => formelFragen(KREIS, p.o),
    tipps: () => ['Durchmesser gehen über das ganze Rad. Höhen zählen darum doppelt.', 'Kopfkreis: aussen dazu. Fusskreis: innen weg, mit Kopfspiel.', 'Die Teilkreise berühren sich. Von Mitte zu Mitte liegen zwei Radien.'],
    loesung: () => [
      eq(l('d') + ' = m · z'), eq(l('d_a') + ' = d + 2 · m = m · (z + 2)'),
      `Das Kopfspiel wählt man zwischen 0,1 · m und 0,3 · m. Üblich ist ${eq(l('c') + ' = 0,25 · m')}.`,
      `${eq(l('d_f') + ' = d − 2 · (m + c)')}. Mit c = 0,25 · m wird d_f = m · (z − 2,5).`,
      eq(l('a') + ' = (d_1 + d_2) : 2 = m · (z_1 + z_2) : 2'),
    ],
  }),
  task({
    id: 'z23', karte: 'kreise', stufe: 2, familie: 'kette', src: MW + '4.5.3', title: 'Beschädigtes Zahnrad nachrechnen',
    gen: buch({ m: 2, z: 61 }, () => ({ m: pick([1, 1.25, 1.5, 2, 2.5, 3, 4]), z: rng(24, 75, 1) })),
    draw: () => B.eingriff({ d: 'd = ?', da: 'd_a', df: 'd_f = ?', p: 'p = ?' }),
    text: (p) => `Ein Zahnrad ist beschädigt und muss ersetzt werden. Du zählst ${eq('z = ' + p.z)} Zähne und misst den Kopfkreis ${l('d_a = ' + mm(p.m * (p.z + 2)))}. Das Kopfspiel ist ${eq('c = 0,25 · m')}. Berechne a) den Modul m, b) den Teilkreisdurchmesser d, c) die Teilung p, d) den Fusskreisdurchmesser d_f.`,
    asks: (p) => [
      { k: 'a) m', unit: 'mm', v: p.m },
      { k: 'b) d', unit: 'mm', v: p.m * p.z, d: 2 },
      { k: 'c) p', unit: 'mm', v: PI * p.m, d: 2 },
      { k: 'd) d_f', unit: 'mm', v: p.m * (p.z - 2.5), d: 2, tol: FEIN },
    ],
    fehler: (p) => [
      { ask: 0, v: (p.m * (p.z + 2)) / p.z, msg: 'Gemessen ist der Kopfkreis. Teile durch (z + 2), nicht durch z.' },
      { ask: 2, v: p.m / PI, msg: 'Verkehrt: p = π · m.' },
      { ask: 3, v: p.m * (p.z - 2), msg: 'Das Kopfspiel fehlt: h_f = 1,25 · m.' },
      { ask: 3, v: p.m * (p.z + 2) - 2.5 * p.m, msg: 'Geh vom Teilkreis d aus, nicht vom Kopfkreis.' },
    ],
    tipps: () => ['Beginne mit dem Modul. Er steckt in jeder anderen Formel.', 'd_a = m · (z + 2), also m = d_a : (z + 2).', 'Dann d = m · z, p = π · m, d_f = d − 2,5 · m.'],
    loesung: (p) => {
      const d = p.m * p.z;
      return [
        `a) ${eq('m = ' + l('d_a') + ' : (z + 2) = ' + mm(p.m * (p.z + 2)) + ' : ' + (p.z + 2) + ' = ' + mm(p.m))}`,
        `b) ${eq(l('d') + ' = m · z = ' + mm(p.m) + ' · ' + p.z + ' = ' + mm(d))}`,
        `c) ${eq(l('p') + ' = π · m = π · ' + mm(p.m) + ' = ' + mm(PI * p.m))}`,
        `d) ${eq(l('d_f') + ' = d − 2,5 · m = ' + mm(d) + ' − 2,5 · ' + mm(p.m) + ' = ' + mm(d - 2.5 * p.m))}`,
        'Kontrolle: Der Modul ist ein genormter Wert. Also ist richtig gemessen und gezählt.',
      ];
    },
  }),

  // ---------- Verzahnungsarten ----------
  task({
    id: 'z24', karte: 'verzahnung', stufe: 1, familie: 'begruenden', src: MW + '4.5.5', title: 'Rückwärtsgang im Auto',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.verzahnung('gerade'),
    text: () => 'In vielen Autos sind die Zahnräder des Rückwärtsgangs geradverzahnt, die der Vorwärtsgänge schrägverzahnt. Das Bild zeigt ein Rad des Rückwärtsgangs von der Seite.',
    asks: (p) => [
      W('a) Was merkst du beim Rückwärtsfahren?', p.o[0], 'Das Getriebe heult deutlich lauter.', [
        ['Das Getriebe läuft deutlich leiser.', 'Umgekehrt. Gerade Zähne sind lauter als schräge.'],
        ['Das Getriebe rutscht spürbar durch.', 'Zähne sind formschlüssig. Sie rutschen nie.'],
      ]),
      W('b) Woher kommt das?', p.o[1], 'Jeder Zahn greift auf ganzer Breite auf einmal ein.', [
        ['Jeder Zahn gleitet langsam von einer Seite her ein.', 'So arbeiten schräge Zähne. Das ist gerade die leise Art.'],
        ['Jeder Zahn drückt das Rad in Richtung der Achse.', 'Das machen schräge Zähne. Gerade Zähne haben keine Axialkraft.'],
      ]),
      W('c) Warum nimmt man hier trotzdem gerade Zähne?', p.o[2], 'Das Rad lässt sich axial einschieben und ist günstig.', [
        ['Das Rad verträgt höhere Drehzahlen und ist leiser.', 'Für hohe Drehzahlen eignen sich schräge Zähne besser.'],
        ['Das Rad hat immer mehrere Zähne zugleich im Eingriff.', 'Das ist der Vorteil der schrägen Zähne.'],
      ]),
    ],
    tipps: () => ['Denk an das Geräusch, wenn ein Auto schnell rückwärts fährt.', 'Gerade Zähne: Die ganze Zahnbreite trifft gleichzeitig auf.', 'Man fährt nur kurz und langsam rückwärts. Da stört der Lärm wenig.'],
    loesung: () => [
      'a) Man hört ein lautes Heulen oder Singen.',
      'b) Bei geraden Zähnen trifft jeder Zahn auf ganzer Breite auf einmal auf. Jeder Eingriff gibt einen kleinen Stoss. Viele Stösse pro Sekunde ergeben einen Ton.',
      'c) Gerade Räder kann man zum Schalten längs der Welle ineinanderschieben. Sie sind einfach herzustellen und geben keine Axialkraft. Für die kurze Fahrt reicht das.',
    ],
  }),
  task({
    id: 'z25', karte: 'verzahnung', stufe: 1, familie: 'begruenden', src: MW + '4.5.6', title: 'Warum laufen schräge Zähne ruhiger?',
    gen: () => ({ r: pick<[Verz, Verz]>([['gerade', 'schraeg'], ['schraeg', 'gerade']]), o: ord(3, 3) }),
    draw: (p) => B.zweiRaeder(p.r),
    text: () => 'Zwei Stirnräder haben gleich viele Zähne und laufen gleich schnell. Nur die Lage der Zähne ist verschieden.',
    asks: (p) => {
      const a = p.r.indexOf('schraeg');
      return [
        { kind: 'choice', k: 'a) Welches Rad läuft ruhiger?', opts: ['Rad A', 'Rad B'], a, why: ['Dieses Rad hat gerade Zähne. Sie treffen auf ganzer Breite auf einmal auf.', 'Dieses Rad hat gerade Zähne. Sie treffen auf ganzer Breite auf einmal auf.'] },
        W('b) Grund', p.o[0], 'Es sind immer mehrere Zähne zugleich im Eingriff.', [
          ['Es ist immer nur genau ein Zahn im Eingriff.', 'Dann würde die ganze Last stossartig von Zahn zu Zahn springen.'],
          ['Es gibt immer mehr Spiel zwischen den Zähnen.', 'Mehr Spiel macht ein Getriebe lauter, nicht leiser.'],
        ]),
        W('c) Preis für die Laufruhe', p.o[1], 'Eine Axialkraft belastet die Lager.', [
          ['Ein Schlupf verändert die Drehzahl.', 'Auch schräge Zähne sind formschlüssig. Es gibt keinen Schlupf.'],
          ['Ein Zahnformfehler stört viel stärker.', 'Umgekehrt. Schräge Zähne sind gegen Formfehler weniger empfindlich.'],
        ]),
      ];
    },
    tipps: () => ['Verfolge einen schrägen Zahn: Er beginnt an einer Seite und greift dann nach und nach.', 'Bevor ein Zahn den Eingriff verlässt, tragen die nächsten schon mit.', 'Schräge Fläche: Die Kraft hat auch einen Anteil längs der Achse.'],
    loesung: (p) => [
      `a) Rad ${'AB'[p.r.indexOf('schraeg')]} ist schrägverzahnt und läuft ruhiger.`,
      'b) Ein schräger Zahn kommt nicht schlagartig, sondern von einer Seite her in den Eingriff. Es tragen immer mehrere Zähne zugleich. Die Kraft springt nicht.',
      'c) Schräge Zähne erzeugen eine Axialkraft. Ein Lager muss sie aufnehmen. Die Reibung ist etwas grösser.',
    ],
  }),
  task({
    id: 'z26', karte: 'verzahnung', stufe: 1, familie: 'bild', src: 'nach Machine World, 4.5.1 Verzahnungsarten', title: 'Verzahnungsart erkennen',
    gen: () => ({ a: pick(B.VERZ), o: ord(4, 3) }),
    draw: (p) => B.verzahnung(p.a),
    text: () => 'Du siehst ein Stirnrad von der Seite. Die Welle liegt waagrecht.',
    asks: (p) => [
      W('a) Verzahnungsart', p.o[0], VZ[p.a].name, B.VERZ.filter((x) => x !== p.a).map((x) => [VZ[x].name, `So sieht «${VZ[x].name}» aus: ${VZ[x].grund}`])),
      W('b) Axialkraft', p.o[1], VZ[p.a].kraft, Object.entries(KRAFTFALSCH).filter(([t]) => t !== VZ[p.a].kraft)),
    ],
    tipps: () => ['Vergleiche die Zahnlinien mit der Mittellinie der Welle.', 'Gibt es eine Richtung oder zwei? Gibt es eine Rille in der Mitte?', 'Jede Schräge drückt in Achsrichtung. Zwei entgegengesetzte Schrägen gleichen sich aus.'],
    loesung: (p) => [`a) ${VZ[p.a].name}. ${VZ[p.a].grund}`, `b) ${VZ[p.a].kraft}`],
  }),
  task({
    id: 'z27', karte: 'verzahnung', stufe: 2, familie: 'rechnen', src: 'Kreativ · Rechnen', title: 'Axialkraft am Schrägstirnrad',
    gen: () => ({ F: rng(800, 6000, 100), b: pick([10, 12, 15, 18, 20]), o: ord(3) }),
    draw: (p) => B.zahnkraft(p.b, { b: `β = ${p.b}°`, fa: 'F_a = ?', fu: `F_u = ${N(p.F)}` }),
    text: (p) => `Der Zahn eines Schrägstirnrades ist um ${eq(`β = ${p.b}°`)} zur Achse geneigt. Die Umfangskraft ist ${f('F_u = ' + N(p.F))}. Die Zahnkraft ${res('F')} steht senkrecht auf dem Zahn. a) Wie gross ist die Axialkraft F_a? b) Wer nimmt sie auf?`,
    asks: (p) => [
      { k: 'a) F_a', unit: 'N', v: p.F * Math.tan((p.b * PI) / 180), d: 0, tol: 0.006 },
      W('b) Die Axialkraft übernimmt', p.o[0], 'das Festlager der Welle', [
        ['das Loslager der Welle', 'Das Loslager lässt sich axial verschieben. Es hält keine Axialkraft.'],
        ['die Passfeder im Rad', 'Die Passfeder überträgt das Drehmoment, also die Umfangskraft.'],
      ]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.F * Math.sin((p.b * PI) / 180), msg: 'Mit sin müsstest du von der schrägen Zahnkraft F ausgehen. Gegeben ist F_u: F_a = F_u · tan β.' },
      { ask: 0, v: p.F * Math.cos((p.b * PI) / 180), msg: 'F_a liegt dem Winkel β gegenüber. F_u liegt am Winkel an: tan β = F_a : F_u.' },
      { ask: 0, v: p.F / Math.tan((p.b * PI) / 180), msg: 'Verkehrt umgestellt. Die Axialkraft ist viel kleiner als die Umfangskraft.' },
    ],
    tipps: () => ['F_u und F_a stehen rechtwinklig aufeinander. F ist die Diagonale.', 'Im Kraftdreieck liegt der Winkel β zwischen F_u und F.', 'tan β = F_a : F_u'],
    loesung: (p) => [
      `Formel: ${eq(f('F_a') + ' = ' + f('F_u') + ' · tan β')}`,
      `Einsetzen: ${eq(f('F_a') + ` = ${N(p.F)} · tan ${p.b}°`)}`,
      `Resultat: ${eq(f('F_a = ' + N(p.F * Math.tan((p.b * PI) / 180))))}`,
      'b) Das Festlager hält die Welle axial. Es nimmt F_a auf. Das Loslager muss sich verschieben können.',
    ],
  }),
  task({
    id: 'z28', karte: 'verzahnung', stufe: 3, familie: 'waswaere', src: 'Kreativ · Was wäre wenn', title: 'Was wäre, wenn …? Axialkraft',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.verzahnung('schraeg', { kraefte: true }),
    text: () => `Das Bild zeigt ein Schrägstirnrad. Auf den Zahn wirken die Umfangskraft (senkrecht) und die ${f('Axialkraft')} (waagrecht, nach rechts). Nun ändert sich jeweils nur eine Sache.`,
    asks: (p) => [
      W('a) Die Umfangskraft kehrt ihre Richtung um.', p.o[0], 'Die Axialkraft zeigt nach links.', [
        ['Die Axialkraft zeigt weiter nach rechts.', 'Jetzt drückt die andere Zahnflanke. Damit kehrt auch die Axialkraft um.'],
        ['Die Axialkraft fällt ganz weg.', 'Der Zahn bleibt schräg. Also gibt es weiter eine Axialkraft.'],
      ]),
      W('b) Das Rad bekommt eine Pfeilverzahnung.', p.o[1], 'Die Lager spüren keine Axialkraft.', [
        ['Die Lager spüren die doppelte Axialkraft.', 'Die zwei Hälften drücken gegeneinander, nicht in die gleiche Richtung.'],
        ['Die Lager spüren die halbe Axialkraft.', 'Beide Hälften tragen gleich viel. Es bleibt nichts übrig.'],
      ]),
      W('c) Der Schrägungswinkel β wird grösser.', p.o[2], 'Ruhigerer Lauf, grössere Axialkraft', [
        ['Ruhigerer Lauf, kleinere Axialkraft', 'F_a = F_u · tan β. Mit β wächst auch F_a.'],
        ['Lauterer Lauf, grössere Axialkraft', 'Je schräger die Zähne, desto mehr Zähne greifen zugleich. Das ist leiser.'],
      ]),
    ],
    tipps: () => ['Die Kraft steht immer senkrecht auf der Zahnflanke, die gerade drückt.', 'F_a = F_u · tan β', 'Pfeilverzahnung: zwei Hälften mit entgegengesetzter Neigung.'],
    loesung: () => [
      'a) Die andere Flanke trägt. Umfangskraft und Axialkraft kehren beide um. Ein Lager muss darum oft in beide Richtungen halten.',
      'b) Links und rechts entstehen gleich grosse, entgegengesetzte Axialkräfte. Sie heben sich im Rad auf.',
      `c) ${eq(f('F_a') + ' = ' + f('F_u') + ' · tan β')}. Grosses β: mehr Zähne im Eingriff und leiser, aber mehr Axialkraft.`,
    ],
    loesungsbild: () => B.verzahnung('pfeil', { kraefte: true }),
  }),
  task({
    id: 'z29', karte: 'verzahnung', stufe: 2, familie: 'bild', src: 'nach Machine World, 4.5.1 Verzahnungsarten', title: 'Kegelräder vergleichen',
    gen: () => ({ r: zieh(B.KEGEL, 3), o: ord(3) }),
    draw: (p) => B.kegelraeder(p.r),
    text: () => 'Drei Kegelräder in Achsrichtung gesehen. Das Kreuz in der Mitte liegt auf der Kegelspitze.',
    asks: (p) => {
      const opts = ['Rad A', 'Rad B', 'Rad C'];
      const wahl = (k: string, art: Kegel) => ({ kind: 'choice' as const, k, opts, a: p.r.indexOf(art), why: p.r.map((x) => (x === art ? undefined : KG[x])) });
      return [
        wahl('a) Geradverzahnt ist', 'gerade'),
        wahl('b) Am ruhigsten läuft', 'bogen'),
        W('c) Was ist bei Hypoidrädern besonders?', p.o[0], 'Die Wellenachsen sind leicht versetzt.', [
          ['Die Wellenachsen liegen genau parallel.', 'Parallele Wellen verbindet man mit Stirnrädern.'],
          ['Die Wellenachsen treffen sich in einem Punkt.', 'Das gilt für normale Kegelräder. Hypoidräder haben einen Versatz e.'],
        ]),
      ];
    },
    tipps: () => ['Verlängere einen Zahn in Gedanken bis zur Mitte.', 'Gerade, schräg, bogenförmig: In dieser Reihenfolge wird der Lauf ruhiger.', 'Hypoidräder sitzen oft im Hinterachsgetriebe. Dort liegt die Antriebswelle tiefer als die Achse.'],
    loesung: (p) => [
      ...p.r.map((x, i) => `Rad ${'ABC'[i]}: ${{ gerade: 'geradverzahnt', schraeg: 'schrägverzahnt', bogen: 'bogenverzahnt' }[x]}. ${KG[x]}`),
      'Laufruhe und Eignung für hohe Drehzahlen: gerade, dann schräg, dann bogenverzahnt (am besten).',
      'c) Bogenverzahnte Kegelräder erlauben einen kleinen Versatz der Wellen. Man nennt sie dann Hypoidräder.',
    ],
  }),

  // ---------- Modul, Kopfspiel, Hohlrad ----------
  task({
    id: 'z30', karte: 'grund', stufe: 2, familie: 'kette', src: 'nach Machine World, 4.5.1 Modulreihe', title: 'Genormten Modul wählen',
    gen: modulZufall,
    draw: () => B.modulTabelle(),
    text: (p) => `Die Festigkeitsrechnung verlangt einen Modul von mindestens ${l(mm(p.min))}. Fräser gibt es nur für genormte Werte. Der Sprung sagt, um wie viel der Modul in einem Bereich jeweils steigt. a) Welchen genormten Modul wählst du? b) Wie gross wird der Teilkreisdurchmesser mit ${eq('z = ' + p.z)} Zähnen?`,
    asks: (p) => [{ k: 'a) m', unit: 'mm', v: p.m, tol: 0.004 }, { k: 'b) d', unit: 'mm', v: p.m * p.z, d: 2 }],
    fehler: (p) => [
      { ask: 0, v: p.m - p.sp, msg: 'Dieser Wert ist genormt, aber kleiner als verlangt. Wähle den nächsten nach oben.' },
      { ask: 0, v: p.min, msg: 'Dieser Wert steht nicht in der Reihe. Dafür gibt es keinen Fräser.' },
      { ask: 1, v: p.min * p.z, msg: 'Rechne mit dem genormten Modul, nicht mit dem verlangten.' },
    ],
    tipps: (p) => [`Suche den Bereich, in dem ${mm(p.min)} liegt.`, `Beginne bei ${fmt(p.a)} und zähle den Sprung ${fmt(p.sp)} dazu, bis du über dem verlangten Wert bist.`, 'Dann d = m · z.'],
    loesung: (p) => [
      `a) Bereich ${fmt(p.a)} bis ${fmt(p.b)} mm, Sprung ${fmt(p.sp)} mm. Der nächste Wert über ${mm(p.min)} ist ${eq('m = ' + mm(p.m))}.`,
      `b) ${eq(l('d') + ' = m · z = ' + mm(p.m) + ' · ' + p.z + ' = ' + mm(p.m * p.z))}`,
    ],
  }),
  task({
    id: 'z31', karte: 'pruefen', stufe: 3, familie: 'umgekehrt', src: 'Kreativ · Umgekehrt', title: 'Kopfspiel aus dem Fusskreis prüfen',
    gen: () => {
      const m = pick([2, 2.5, 3, 4, 5]), q = pick([0.1, 0.15, 0.2, 0.25, 0.3, 0.05, 0.4]);
      return { m, q, z: rng(20, 40, 1) };
    },
    draw: () => B.eingriff({ hf: 'h_f', c: 'c = ?', d: 'd', df: 'd_f' }),
    text: (p) => `Ein Rad hat ${eq('z = ' + p.z)} Zähne und den Modul ${l('m = ' + mm(p.m))}. Gemessen ist der Fusskreis ${l('d_f = ' + mm(p.m * p.z - 2 * p.m * (1 + p.q)))}. Berechne a) die Fusshöhe h_f und b) das Kopfspiel c. c) Liegt es im üblichen Bereich von 0,1 · m bis 0,3 · m?`,
    asks: (p) => [
      { k: 'a) h_f', unit: 'mm', v: p.m * (1 + p.q), d: 3 },
      { k: 'b) c', unit: 'mm', v: p.m * p.q, d: 3 },
      { kind: 'choice', k: 'c) Das Kopfspiel ist', opts: ['zu klein', 'im üblichen Bereich', 'zu gross'], a: p.q < 0.1 ? 0 : p.q > 0.3 ? 2 : 1, why: ['Teile c durch m und vergleiche mit 0,1.', 'Teile c durch m. Der Wert muss zwischen 0,1 und 0,3 liegen.', 'Teile c durch m und vergleiche mit 0,3.'] },
    ],
    fehler: (p) => [
      { ask: 0, v: 2 * p.m * (1 + p.q), msg: 'Die Differenz d − d_f enthält die Fusshöhe zweimal. Durch 2 teilen.' },
      { ask: 1, v: 2 * p.m * p.q, msg: 'Zuerst h_f allein berechnen: (d − d_f) : 2. Dann m abziehen.' },
    ],
    tipps: () => ['Zuerst den Teilkreis: d = m · z.', 'h_f = (d − d_f) : 2', 'c = h_f − m, denn der Zahnkopf des Gegenrades ist m hoch.'],
    loesung: (p) => {
      const d = p.m * p.z, hf = p.m * (1 + p.q);
      return [
        `Teilkreis: ${eq(l('d') + ' = m · z = ' + mm(p.m) + ' · ' + p.z + ' = ' + mm(d))}`,
        `a) ${eq(l('h_f') + ' = (d − d_f) : 2 = (' + mm(d) + ' − ' + mm(d - 2 * hf) + ') : 2 = ' + mm(hf, 3))}`,
        `b) ${eq(l('c') + ' = h_f − m = ' + mm(hf, 3) + ' − ' + mm(p.m) + ' = ' + mm(hf - p.m, 3))}`,
        `c) ${eq('c : m = ' + fmt(p.q, 2))}. ${p.q < 0.1 ? 'Das ist zu klein. Öl und Schmutz haben zu wenig Platz, der Zahnkopf kann aufsitzen.' : p.q > 0.3 ? 'Das ist zu gross. Der Zahn wird unnötig lang und am Fuss schwächer.' : 'Das liegt im üblichen Bereich.'}`,
      ];
    },
  }),
  task({
    id: 'z32', karte: 'paar', stufe: 2, familie: 'rechnen', src: 'Kreativ · Rechnen', title: 'Ritzel im Hohlrad',
    gen: () => ({ m: pick([1, 1.5, 2, 2.5, 3]), z1: rng(18, 24, 1), z2: rng(54, 72, 1) }),
    draw: (p) => B.hohlrad(p, { a: 'a = ?' }),
    text: (p) => `Ein Ritzel mit ${p.z1} Zähnen läuft innen in einem Hohlrad mit ${p.z2} Zähnen (innenverzahnt). Der Modul ist ${l('m = ' + mm(p.m))}. a) Berechne den Achsabstand a. b) Wie dreht das Hohlrad, wenn das Ritzel im Uhrzeigersinn dreht?`,
    asks: (p) => [
      { k: 'a) a', unit: 'mm', v: (p.m * (p.z2 - p.z1)) / 2, d: 2 },
      { kind: 'choice', k: 'b) Das Hohlrad dreht', opts: ['im Uhrzeigersinn', 'im Gegenuhrzeigersinn'], a: 0, why: [undefined, 'Das gilt für zwei Aussenräder. Innen schiebt der Zahn das Hohlrad in die gleiche Richtung mit.'] },
    ],
    fehler: (p) => [
      { ask: 0, v: (p.m * (p.z1 + p.z2)) / 2, msg: 'Das gilt für zwei Aussenräder. Hier liegt das Ritzel innen: Radien abziehen.' },
      { ask: 0, v: p.m * (p.z2 - p.z1), msg: 'Das ist der Unterschied der Durchmesser. Für die Radien durch 2 teilen.' },
    ],
    tipps: () => ['Die Teilkreise berühren sich unten. Beide Mitten liegen auf der gleichen Seite.', 'Der Achsabstand ist grosser Radius minus kleiner Radius.', 'Am Berührpunkt bewegen sich beide Räder in die gleiche Richtung.'],
    loesung: (p) => [
      `Formel: ${eq(l('a') + ' = (d_2 − d_1) : 2 = m · (z_2 − z_1) : 2')}`,
      `Einsetzen: ${eq(l('a') + ' = ' + mm(p.m) + ' · (' + p.z2 + ' − ' + p.z1 + ') : 2')}`,
      `Resultat: ${eq(l('a = ' + mm((p.m * (p.z2 - p.z1)) / 2)))}`,
      'b) Beide drehen gleich herum, im Uhrzeigersinn. Das ist anders als bei zwei Aussenrädern.',
    ],
    loesungsbild: (p) => B.hohlrad(p, { beide: true }),
  }),

  // ---------- Zahnflanken und Werkstoff ----------
  task({
    id: 'z33', karte: 'flanken', stufe: 2, familie: 'bild', src: 'nach Machine World, 4.5.1 Zahnflankenformen', title: 'Welche Kurve entsteht hier?',
    gen: () => ({ a: pick([...B.KURVEN, 'evolvente' as Kurve]), o: ord(4, 4, 3) }),
    draw: (p) => B.kurve(p.a),
    text: () => 'Der orange Punkt zeichnet eine Kurve. Aus solchen Kurven macht man Zahnflanken.',
    asks: (p) => {
      const x = B.KURVEN.filter((k) => k !== p.a), uhr = p.a !== 'evolvente';
      return [
        W('a) So entsteht die Kurve', p.o[0], KU[p.a].wie, x.map((k) => [KU[k].wie, `So entsteht die ${KU[k].name}.`])),
        W('b) Name der Kurve', p.o[1], KU[p.a].name, x.map((k) => [KU[k].name, `${KU[k].name}: ${KU[k].wie}`])),
        W(`c) Typischer Einsatz ${uhr ? 'der Zykloidenverzahnung' : 'dieser Verzahnung'}`, p.o[2], KU[p.a].wo, [
          uhr ? [KU.evolvente.wo, 'Im Maschinenbau nimmt man fast immer die Evolvente.'] : [KU.epi.wo, 'In Uhren nimmt man die Zykloide.'],
          ['Keilriemen und ihre Scheiben', 'Ein Keilriemen hat keine Zähne und keine Zahnflanken.'],
        ]),
      ];
    },
    tipps: () => ['Was bewegt sich: eine gerade Linie oder ein Kreis?', 'Epi = darauf (aussen), hypo = darunter (innen), ortho = auf einer geraden Linie.', 'Uhren: Zykloide. Maschinen: Evolvente.'],
    loesung: (p) => [`a) ${KU[p.a].wie}`, `b) ${KU[p.a].name}`, `c) ${KU[p.a].wo}`, p.a === 'evolvente' ? 'Stell dir einen gespannten Faden vor, der von einer Rolle abgewickelt wird. Sein Ende zeichnet eine Evolvente.' : 'Stell dir einen Reflektor am Veloreifen vor. Er zeichnet beim Fahren eine Zykloide.'],
  }),
  task({
    id: 'z34', karte: 'flanken', stufe: 2, familie: 'begruenden', src: 'Kreativ · Richtig/Falsch', title: 'Richtig oder falsch: Zähne und Flanken',
    gen: () => ({ w: zieh([0, 1, 2, 3, 4, 5, 6, 7], 4) }),
    draw: () => B.zahnHart(),
    text: () => 'Das Bild zeigt einen Zahn im Schnitt. 1 ist eine dünne, gehärtete Randschicht. 2 ist der Kern. Beurteile die Aussagen.',
    asks: (p) => p.w.map((i, n) => RF(`${'abcd'[n]}) ${AUS[i][0]}`, AUS[i][1], AUS[i][2])),
    tipps: () => ['An der Flanke gibt es Reibung und Druck. Am Zahnfuss gibt es Biegung.', 'Hart heisst verschleissfest, aber spröd. Zäh heisst, der Zahn bricht nicht sofort.', 'Wälzen macht weniger Reibung als Gleiten.'],
    loesung: (p) => p.w.map((i, n) => `${'abcd'[n]}) ${AUS[i][1] ? 'Richtig' : 'Falsch'}. ${AUS[i][2]}`),
  }),
];

const AUS: [string, boolean, string][] = [
  ['Schicht 1 soll hart sein, damit die Flanke wenig verschleisst.', true, 'Die Flanken reiben und drücken aufeinander. Eine harte Oberfläche hält länger.'],
  ['Teil 2 soll zäh bleiben, damit der Zahn nicht abbricht.', true, 'Der Zahn wird bei jedem Eingriff gebogen. Ein zäher Kern hält Stösse aus.'],
  ['Am besten härtet man den ganzen Zahn durch und durch.', false, 'Ganz harter Stahl ist spröd. Der Zahn würde bei einem Stoss brechen.'],
  ['Die Zahnflanken sollen vor allem aufeinander gleiten.', false, 'Sie sollen sich abwälzen. Gleiten macht Reibung, Wärme und Verschleiss.'],
  ['Evolventenzähne lassen sich mit einfachen Werkzeugen herstellen.', true, 'Das Werkzeug hat fast gerade Flanken. Darum ist die Evolvente im Maschinenbau so verbreitet.'],
  ['Räder mit verschiedenem Modul passen, wenn beide Evolventen haben.', false, 'Auch bei gleicher Flankenform muss der Modul gleich sein. Sonst stimmt die Teilung nicht.'],
  ['Evolvente und Gegenevolvente bilden die zwei Flanken eines Zahns.', true, 'Die linke Flanke ist das Spiegelbild der rechten.'],
  ['Öl ist nur bei schrägen Zähnen nötig, nicht bei geraden.', false, 'Beide Arten brauchen Schmierung. Überall läuft Metall auf Metall.'],
];

export const AUFGABEN_MW: Task[] = ohneTreffer(LISTE);

type Opt = Omit<Begriff, 'wort' | 'erkl' | 'frage'>;
const q = (frage: string, wort: string, erkl: string, o: Opt = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE_MW: Begriff[] = [
  q('Ein Faden wird gespannt von einer Rolle abgewickelt. Welche Kurve zeichnet sein Ende?', 'Evolvente',
    'Eine Gerade rollt auf einem Kreis ab. Ein Punkt darauf zeichnet die Kurve. Sie ist die übliche Zahnflanke im Maschinenbau und Fahrzeugbau.',
    { merk: 'Evolvente = Abwicklung. Einfaches Werkzeug, wenig Reibung.', bild: () => B.kurve('evolvente') }),
  q('Ein Kreis rollt ab. Welche Kurve zeichnet ein Punkt auf seinem Umfang? Man braucht sie in Uhren.', 'Zykloide',
    'Auf einer Geraden: Orthozykloide. Aussen auf einem Kreis: Epizykloide. Innen in einem Kreis: Hypozykloide.',
    { bsp: 'Reflektor am Veloreifen. Zahnräder in mechanischen Uhren.', bild: () => B.kurve('epi') }),
  q('Bei welcher Verzahnung liegen die Zähne parallel zur Drehachse?', 'Geradverzahnung',
    'Jeder Zahn greift auf ganzer Breite auf einmal ein. Wenig Reibung, keine Axialkraft, aber laut und empfindlich gegen Formfehler.',
    { bsp: 'Rückwärtsgang im Auto, Schieberad-Getriebe.', bild: () => B.verzahnung('gerade') }),
  q('Welche Verzahnung sieht aus wie ein V und hebt die Axialkraft im Rad selbst auf?', 'Pfeilverzahnung',
    'Zwei Hälften mit entgegengesetzter Neigung stossen in der Mitte zusammen. Ihre Axialkräfte sind gleich gross und entgegengesetzt.',
    { merk: 'Leise wie schräg, aber ohne Schub auf die Lager.', falle: 'Mit einer Rille in der Mitte heisst sie Doppelschrägverzahnung.', bild: () => B.verzahnung('pfeil', { kraefte: true }) }),
  q('Wie heisst der Winkel β zwischen dem Zahn und der Radachse?', 'Schrägungswinkel',
    'Je grösser β, desto ruhiger der Lauf und desto grösser die Axialkraft: F_a = F_u · tan β.',
    { falle: 'β = 0° heisst geradverzahnt.', bild: () => B.zahnkraft(20) }),
  q('Wie heisst ein Rad mit Zähnen auf der Innenseite, in dem ein kleines Rad läuft?', 'Hohlrad',
    'Ritzel und Hohlrad drehen gleich herum. Der Achsabstand ist a = (d_2 − d_1) : 2.',
    { bsp: 'Planetengetriebe.', falle: 'Nicht die Radien addieren. Das gilt nur für zwei Aussenräder.', bild: () => B.hohlrad({ z1: 20, z2: 60 }, { beide: true }) }),
  q('Bogenverzahnte Kegelräder, deren Wellen etwas aneinander vorbeigehen: Wie heissen sie?', 'Hypoidräder',
    'Die Achsen haben einen kleinen Versatz e. Sie laufen sehr ruhig, auch bei hohen Drehzahlen.',
    { bsp: 'Achsantrieb im Auto: Die Antriebswelle liegt tiefer.', bild: () => B.kegelraeder(['bogen'], ['bogenverzahnt']) }),
  q('Zähne greifen ineinander, es gibt keinen Schlupf. Wie nennt man diese Art der Kraftübertragung?', 'Formschlüssig',
    'Die Kraft geht über die Form der Teile, nicht über Reibung. Bei Überlast rutscht nichts durch.',
    { merk: 'Zahnrad, Kette, Zahnriemen: formschlüssig. Keilriemen, Reibrad: kraftschlüssig.', falle: 'Bei Blockade brechen Zähne. Dagegen hilft eine Rutschkupplung.', bild: () => B.eingriff() }),
];
