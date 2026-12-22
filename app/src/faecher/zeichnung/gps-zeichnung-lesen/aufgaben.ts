// Kapitel «GPS: Ganze Zeichnung lesen» (GPS-Paket G4, 22.12.2026).
// Quellen privat: ISO-GPS-Guide s013-1 (K0794), s014-1 (K0795), s017-1 (K0803), s146-1 … s147-3 (K1027–K1031).
// Begriffe, Darstellung und Werte nach Normen-Auszug: S. 113–121 (Allgemeintoleranzen, Tab. 114/1, 116/1–116/3, Fig. 121/1),
// S. 126–141 (geometrische Tolerierung). Eigene Teile, eigene Werte. Alle Resultate werden hier gerechnet.
import { task, type Ask, type ChoiceAsk } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { z, zeileText, type GtZeile } from '../../../core/gps';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { tabelle } from '../gps-werkstatt/aufgaben';
import { ab2768m } from '../gps-grundsaetze/aufgaben4';
import { LAUF, RECHTW } from '../passungen/aufgaben';
import * as B from './bilder';

const reihen = (n: number) => Array.from({ length: n }, () => mische(6));
/** Rechtwinkligkeit nach ISO 2768-K: Spalte nach dem kürzeren Winkelschenkel (NA Tab. 116/2). */
export const rechtwK = (kurz: number) => RECHTW.K[[100, 300, 1000, 3000].findIndex((g) => kurz <= g)];
const BEREICH = (l: number) => (l <= 6 ? 'über 3 bis 6' : l <= 30 ? 'über 6 bis 30' : l <= 120 ? 'über 30 bis 120' : 'über 120 bis 400');
/** Hundertstel → Text */
const h = (n: number) => fmt(n / 100, 3);

// ---------- Karte «lesen» ----------
interface F { tE: string; tR: string; tK: string; tP: string; o: number[][] }
const genF = (): F => ({ tE: pick(['0,02', '0,03']), tR: pick(['0,02', '0,04']), tK: pick(['0,03', '0,05']), tP: pick(['0,1', '0,2']), o: reihen(5) });
const FLANSCH = 'Der Lagerflansch liegt mit seiner Planfläche am Gehäuse an. Der Ansatz ⌀70 g6 zentriert ihn, in ⌀47 H7 sitzt das Kugellager. Vier gleichmässig verteilte Schrauben halten ihn.';

const gz1 = task<F>({
  id: 'gz1', karte: 'lesen', stufe: 1, familie: 'bild', title: 'Lagerflansch: Welche Angabe gilt für was?', src: 'nach ISO-GPS-Guide S. 13; NA S. 131, 134–135',
  gen: genF,
  draw: (p) => B.flansch({ ...p, nr: true }),
  text: () => `${FLANSCH} Lies die nummerierten Angaben 1 bis 4 und die Bezüge.`,
  asks: (p) => [
    wahl('a) Angabe 1: Was ist toleriert?', p.o[0], 'die Planfläche rechts am Flansch', [
      ['die Stirnfläche links am Flansch', 'Die Hilfslinie mit dem Pfeil kommt von der rechten Seite des Flansches.'],
      ['die Mittelebene des Flansches', 'Für die Mittelebene müsste der Pfeil in Verlängerung einer Masslinie stehen.'],
      ['die Stirnfläche am Zentrieransatz', 'Diese Fläche liegt ganz rechts, am Ende der Länge 45. Der Pfeil zeigt auf die Hilfslinie am Flansch.'],
    ]),
    wahl('b) Angabe 2: Was ist toleriert?', p.o[1], 'die Achse des Zentrieransatzes', [
      ['die Mantelfläche des Zentrieransatzes', 'Der Pfeil steht in Verlängerung der Masslinie. Das heisst Achse, nicht Fläche.'],
      ['die Achse der Lagerbohrung', 'Die Lagerbohrung hat das Mass ⌀47 H7. Angabe 2 steht am Mass ⌀70 g6.'],
      ['die Stirnfläche des Zentrieransatzes', 'Dann müsste der Pfeil auf die Stirnfläche oder ihre Hilfslinie zeigen.'],
    ]),
    wahl('c) Was ist der Bezug B?', p.o[2], 'die Achse von ⌀70 g6', [
      ['die Mantelfläche von ⌀70 g6', 'Das Bezugsdreieck steht in Verlängerung der Masslinie. Darum ist es die Achse.'],
      ['die Achse von ⌀47 H7', 'Das Dreieck B steht an der Masslinie von ⌀70, nicht an ⌀47.'],
      ['die Achse des Lochkreises ⌀85', '⌀85 ist ein theoretisch genaues Mass. Es trägt keinen Bezug.'],
    ]),
    wahl('d) Angabe 3: Wozu ist die Achse von ⌀47 H7 toleriert?', p.o[3], 'zur Achse des Zentrieransatzes', [
      ['zur Planfläche am Flansch', 'Die Planfläche ist Bezug A. In Angabe 3 steht nur B.'],
      ['zur Achse der vier Bohrungen', 'Die Bohrungen sind selber toleriert (Angabe 4). Bezug ist B.'],
      ['zur Mantelfläche ⌀100', '⌀100 hat keinen Bezugsbuchstaben.'],
    ]),
    wahl('e) Angabe 4: Für welche Elemente gilt sie?', p.o[4], 'für die Achsen aller vier Bohrungen', [
      ['nur für die Achse der oberen Bohrung', '«4×» über dem Toleranzindikator heisst: gilt für vier Bohrungen.'],
      ['für die Mantelflächen der vier Bohrungen', 'Der Pfeil steht in Verlängerung der Masslinie ⌀9, und vor dem Wert steht ⌀: Achsen.'],
      ['für die Mittellinie des Lochkreises', 'Der Lochkreis ⌀85 legt nur den Sollort fest. Toleriert sind die Bohrungsachsen.'],
    ]),
  ],
  tipps: () => [
    'Schau genau, wo der Pfeil endet: an einer Fläche oder an einer Masslinie.',
    'Pfeil oder Bezugsdreieck in Verlängerung der Masslinie: Achse oder Mittelebene. Seitlich davon oder auf einer Hilfslinie: Fläche.',
    'Lies den Bezug im letzten Feld und suche das Dreieck mit diesem Buchstaben.',
  ],
  loesung: (p) => [
    `a) Angabe 1, Ebenheit ${p.tE}: Der Pfeil zeigt auf die Masshilfslinie der Planfläche. Toleriert ist die Fläche.`,
    `b) Angabe 2, Rechtwinkligkeit ⌀${p.tR} zu A: Der Pfeil steht in Verlängerung der Masslinie ⌀70 g6. Toleriert ist die Achse.`,
    'c) Auch das Bezugsdreieck B steht in Verlängerung der Masslinie ⌀70 g6. Bezug ist die Achse. A steht auf der Hilfslinie: Bezug ist die Planfläche.',
    `d) Angabe 3, Koaxialität ⌀${p.tK} zu B: Lagerbohrung zur Achse des Zentrieransatzes.`,
    `e) Angabe 4, Position ⌀${p.tP} CZ zu A und B: Sie gilt für die vier Bohrungsachsen. CZ hält sie auch untereinander fest.`,
  ],
  loesungsbild: (p) => B.flansch({ ...p, nr: true, mark: true }),
});

const ART = ['theoretisch genaues Mass', 'Hilfsmass', 'Grössenmass', 'Abstand (kein Grössenmass)'] as const;
const MASSE: { t: string; a: number; w: string }[] = [
  { t: '[⌀85] im Rechteck', a: 0, w: 'Das Rechteck sagt: theoretisch genau. Die Abweichung begrenzt die Position der Bohrungen.' },
  { t: '(31) in Klammern', a: 1, w: 'Runde Klammern: nur zur Information, ohne Toleranz. 45 − 14 = 31.' },
  { t: '⌀35', a: 2, w: 'Ein Zylinder hat einen Durchmesser: Grössenmass.' },
  { t: '14', a: 2, w: 'Die Flanschdicke liegt zwischen zwei parallelen Flächen, die sich gegenüberliegen: Grössenmass.' },
  { t: '32', a: 3, w: 'Beide Flächen schauen nach links (Stirnfläche und Schulter). Das ist eine Stufe, also ein Abstand.' },
];
const gz2 = task<F & { r: number[] }>({
  id: 'gz2', karte: 'lesen', stufe: 2, familie: 'begruenden', title: 'Lagerflansch: Welche Art von Mass ist das?', src: 'nach ISO-GPS-Guide S. 13, 17, 147; NA S. 114, 138',
  gen: () => ({ ...genF(), r: mische(5) }),
  draw: (p) => B.flansch(p),
  text: () => `${FLANSCH} Ordne fünf Masse der Zeichnung ein. Ein <b>Grössenmass</b> gehört zu einem Zylinder oder zu zwei parallelen Flächen, die sich gegenüberliegen.`,
  asks: (p) => p.r.map((m, i): ChoiceAsk => {
    const M = MASSE[m], ord = p.o[i].filter((j) => j < 4);
    return { kind: 'choice', k: `${'abcde'[i]}) ${M.t}`, opts: ord.map((j) => ART[j]), a: ord.indexOf(M.a), why: ord.map((j) => (j === M.a ? undefined : M.w)) };
  }),
  tipps: () => [
    'Zuerst die Schreibweise: Rechteck oder runde Klammern?',
    'Dann die Flächen: Kann man sie mit dem Messschieber von beiden Seiten fassen (oder innen spreizen)? Dann ist es ein Grössenmass.',
    'Schauen beide Flächen in dieselbe Richtung, ist es eine Stufe. Stufen sind Abstände, keine Grössenmasse.',
  ],
  loesung: (p) => [
    ...p.r.map((m, i) => `${'abcde'[i]}) ${MASSE[m].t}: ${ART[MASSE[m].a]}. ${MASSE[m].w}`),
    'Die Hüllbedingung Ⓔ ist nur an Grössenmassen möglich, zum Beispiel an ⌀47 H7 und ⌀70 g6.',
  ],
});

interface K { L: number; h: number; tP: number; tR: string; tB: number; o: number[][] }
const gz6 = task<K>({
  id: 'gz6', karte: 'lesen', stufe: 3, familie: 'bild', title: 'Konsole: Toleranzzonen beschreiben', src: 'nach ISO-GPS-Guide S. 88, 146; NA S. 126, 138, 140–141',
  gen: () => ({ L: pick([80, 90, 110, 130]), h: pick([38, 40, 42]), tP: pick([10, 20, 30]), tR: pick(['0,05', '0,08']), tB: pick([10, 15]), o: reihen(4) }),
  draw: (p) => B.konsole({ ...p, tP: h(p.tP), tB: h(p.tB), nr: true }),
  text: () => 'Die Konsole steht mit der Unterseite A auf einem Tisch. In der Bohrung sitzt ein Bolzen. Beschreibe die Toleranzzonen. Achtung bei Angabe 1: Schau, ob ein ⌀ vor dem Wert steht.',
  asks: (p) => [
    wahl('a) Angabe 1: Welche Form hat die Zone der Bohrungsachse?', p.o[0], `zwei Ebenen, Abstand ${h(p.tP)}, parallel zu A`, [
      [`ein Zylinder ⌀${h(p.tP)}, parallel zu A`, 'Vor dem Wert steht kein ⌀. Darum ist die Zone kein Zylinder.'],
      [`zwei Ebenen, Abstand ${h(p.tP)}, rechtwinklig zu A`, `Der Sollort ist die Höhe ${p.h} über A. Die Zone liegt flach auf dieser Höhe.`],
      [`zwei Kreise, Abstand ${h(p.tP)}, rund um die Achse`, 'Zwei konzentrische Kreise gibt es bei Rundheit und Lauf, nicht bei der Position einer Achse.'],
    ]),
    { k: 'b) Tiefste zulässige Lage der Achse über A', unit: 'mm', v: p.h - p.tP / 200, exakt: true, d: 3 },
    { k: 'c) Höchste zulässige Lage der Achse über A', unit: 'mm', v: p.h + p.tP / 200, exakt: true, d: 3 },
    wahl('d) Angabe 2: Wo muss die linke Fläche liegen?', p.o[1], `zwischen zwei Ebenen im Abstand ${p.tR}, 90° zu A`, [
      [`zwischen zwei Ebenen im Abstand ${p.tR}, parallel zu A`, 'Das Symbol ⊥ verlangt 90° zum Bezug, nicht parallel.'],
      [`in einem Zylinder mit ⌀${p.tR}, 90° zu A`, 'Toleriert ist eine ebene Fläche, und es steht kein ⌀ vor dem Wert.'],
      [`zwischen zwei Ebenen im Abstand ${p.tR}, 18 mm neben B`, 'Rechtwinkligkeit begrenzt die Richtung, keinen Ort. Zudem ist die Fläche selber der Bezug B.'],
    ]),
    wahl('e) Angabe 3: Was begrenzt sie an der Oberseite der Grundplatte noch?', p.o[2], `die Ebenheit: höchstens ${h(p.tB)}`, [
      [`die Dicke: höchstens 16 + ${h(p.tB)}`, 'Parallelität ist eine Richtungstoleranz. Die Dicke 16 regelt die Allgemeintoleranz.'],
      [`die Ebenheit von A: höchstens ${h(p.tB)}`, 'A ist der Bezug und hat eine eigene Ebenheit (Angabe 4). Toleriert ist die Oberseite.'],
      ['nichts, nur die Richtung zu A', 'Die ganze Fläche muss in der Zone liegen. Darum begrenzt die Zone auch ihre Form (NA S. 126).'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: p.h - p.tP / 100, msg: `${h(p.tP)} ist der ganze Abstand der zwei Ebenen. Nach unten bleibt nur die Hälfte.` },
    { ask: 2, v: p.h + p.tP / 100, msg: `${h(p.tP)} ist der ganze Abstand der zwei Ebenen. Nach oben bleibt nur die Hälfte.` },
  ],
  tipps: (p) => [
    'Mit ⌀ vor dem Wert ist die Zone ein Zylinder. Ohne ⌀ sind es zwei Ebenen.',
    `Bei der Position liegt die Zone symmetrisch um den Sollort [${p.h}].`,
    'h_min = h − t : 2 und h_max = h + t : 2. Eine Richtungszone begrenzt immer auch die Form der Fläche.',
  ],
  loesung: (p) => [
    `a) Kein ⌀: Zwei Ebenen im Abstand ${h(p.tP)}, parallel zu A, symmetrisch um die Höhe [${p.h}]. Die Lage nach vorn und hinten ist damit nicht begrenzt.`,
    'h_min = h − t : 2',
    `b) h_min = ${p.h} − ${h(p.tP)} : 2 = ${fmt(p.h - p.tP / 200, 3)} mm.`,
    'h_max = h + t : 2',
    `c) h_max = ${p.h} + ${h(p.tP)} : 2 = ${fmt(p.h + p.tP / 200, 3)} mm.`,
    `d) Zwei Ebenen im Abstand ${p.tR}, genau 90° zu A.`,
    `e) Die ganze Oberseite liegt zwischen zwei Ebenen im Abstand ${h(p.tB)}. Sie kann also höchstens ${h(p.tB)} uneben sein.`,
  ],
  loesungsbild: (p) => B.konsole({ ...p, tP: h(p.tP), tB: h(p.tB), nr: true, zone: true }),
});

// ---------- Karte «allgemein» ----------
const wellenRahmen = (): Record<B.WellenNr, GtZeile[]> => ({
  1: [z('zylinderform', '0,005')],
  2: [z('lauf', '0,02', ['A-B'])],
  3: [z('koaxialitaet', '0,03', ['A-B'], { zone: '⌀' })],
  4: [z('lauf', '0,02', ['A-B'])],
});
interface W { l: [number, number, number, number, number]; T: number; o: number[][] }
const gz3 = task<W>({
  id: 'gz3', karte: 'allgemein', stufe: 2, familie: 'rechnen', title: 'Welle: Masse ohne eigene Toleranz', src: 'NA S. 114–116, 121 (Tab. 114/1, 116/3); TB S. 112',
  gen() {
    const T = pick([115, 120, 122, 125]), b = pick([6, 8, 10]);
    return { l: [22, b, 40, 22, T - 84 - b], T, o: reihen(3) };
  },
  draw: (p) => B.welle({ l: p.l, rahmen: wellenRahmen(), hilfsmass: true }),
  text: () => 'Die Welle läuft in zwei Kugellagern (Sitze A und B). Neben dem Schriftfeld steht «Allgemeintoleranzen ISO 2768-mK». Schlage die Werte im Tabellenbuch oder Normen-Auszug nach.',
  asks: (p) => [
    { k: `a) Höchstmass der Gesamtlänge ${p.T}`, unit: 'mm', v: p.T + ab2768m(p.T), exakt: true, d: 1 },
    { k: `b) Mindestmass der Bundbreite ${p.l[1]}`, unit: 'mm', v: p.l[1] - ab2768m(p.l[1]), exakt: true, d: 1 },
    { k: 'c) Mindestmass des Bundes ⌀34', unit: 'mm', v: 34 - ab2768m(34), exakt: true, d: 1 },
    { k: 'd) Zulässiger Rundlauf am Mantel des Bundes ⌀34 (keine Angabe)', unit: 'mm', v: LAUF.K, exakt: true, d: 1 },
    wahl('e) Welche Länge hat hier keine Toleranz?', p.o[0], '(40)', [
      [String(p.T), 'Die Gesamtlänge hat kein ±, also gilt die Allgemeintoleranz.'],
      ['22', 'Die Lagersitz-Länge hat kein ±, also gilt die Allgemeintoleranz.'],
      [String(p.l[4]), 'Die Zapfenlänge hat kein ±, also gilt die Allgemeintoleranz.'],
    ]),
  ],
  fehler: (p) => {
    const f = [
      { ask: 0, v: p.T - ab2768m(p.T), msg: 'Das ist das Mindestmass. Gefragt ist das Höchstmass.' },
      { ask: 1, v: p.l[1] + ab2768m(p.l[1]), msg: 'Das ist das Höchstmass. Gefragt ist das Mindestmass.' },
      { ask: 3, v: 0.3, msg: '±0,3 ist die Masstoleranz für ⌀34. Für den Lauf zählt der Buchstabe K, eigene Tabelle.' },
    ];
    f.push(p.T > 120
      ? { ask: 0, v: p.T + 0.3, msg: `${p.T} liegt über 120. Es gilt die nächste Spalte: über 120 bis 400.` }
      : { ask: 0, v: p.T + 0.5, msg: `${p.T} liegt noch im Bereich über 30 bis 120.` });
    if (p.l[1] === 6) f.push({ ask: 1, v: 5.8, msg: '6 gehört noch zur Spalte über 3 bis 6: ±0,1.' });
    return f;
  },
  tipps: () => [
    'Der Kleinbuchstabe m gilt für Längen und Durchmesser, der Grossbuchstabe K für Form und Lage.',
    'Suche die Spalte nach dem Nennmass. Der obere Wert (6, 30, 120) gehört noch zur Spalte.',
    'Klasse m: über 3 bis 6 ±0,1 · über 6 bis 30 ±0,2 · über 30 bis 120 ±0,3 · über 120 bis 400 ±0,5. Lauf hat in Klasse K nur einen einzigen Wert.',
  ],
  loesung: (p) => [
    'Höchstmass = Nennmass + Grenzabmass',
    `a) ${p.T} (${BEREICH(p.T)}): ±${fmt(ab2768m(p.T))}. Höchstmass = ${fmt(p.T + ab2768m(p.T), 1)} mm.`,
    'Mindestmass = Nennmass − Grenzabmass',
    `b) ${p.l[1]} (${BEREICH(p.l[1])}): ±${fmt(ab2768m(p.l[1]))}. Mindestmass = ${fmt(p.l[1] - ab2768m(p.l[1]), 1)} mm.`,
    `c) ⌀34 (über 30 bis 120): ±0,3. Mindestmass = ${fmt(34 - ab2768m(34), 1)} mm.`,
    `d) Lauf, Klasse K: ${fmt(LAUF.K)} mm. Bezug sind die gekennzeichneten Lagerstellen A und B.`,
    'e) (40) ist ein Hilfsmass. Hilfsmasse und theoretisch genaue Masse haben keine Allgemeintoleranz.',
    'Hinweis, neu: ISO 22081 löst ISO 2768-2 ab (GPS-Guide). Im Normen-Auszug steht weiterhin ISO 2768-mK.',
  ],
});

const MERK = ['Länge L', 'Höhe der Bohrungsachse', 'Rechtwinkligkeit linke Fläche', 'Rechtwinkligkeit rechte Stirnfläche', 'Wanddicke 18'];
interface M extends K { ist: string[]; f: number; dh: number; schlecht: number }
const gz7 = task<M>({
  id: 'gz7', karte: 'allgemein', stufe: 3, familie: 'kette', knobel: true, title: 'Messprotokoll der Konsole beurteilen', src: 'nach ISO-GPS-Guide S. 146; NA S. 114–116, 141',
  gen() {
    const L = pick([80, 110, 130, 150]), hh = pick([38, 40, 42]), tP = pick([10, 20]), schlecht = pick([0, 1, 2, 3, 4]);
    const vz = () => (Math.random() < 0.5 ? -1 : 1);
    const aL = ab2768m(L), mal = (i: number, gut: number, bad: number) => (schlecht === i ? bad : gut);
    const dh = mal(1, tP * 0.4, tP * 0.7) / 100; // gut: unter t/2, schlecht: über t/2 aber unter t
    const f = 2 * dh;
    const vh = vz();
    return {
      L, h: hh, tP, tR: '0,05', tB: 10, schlecht, f, dh,
      ist: [
        fmt(L + vz() * mal(0, aL - 0.1, aL + 0.1), 2),
        fmt(hh + vh * dh, 3),
        fmt(mal(2, 0.04, 0.07), 2),
        fmt(mal(3, 0.3, 0.5), 2),
        fmt(18 + vz() * mal(4, 0.15, 0.25), 2),
      ],
      o: reihen(4),
    };
  },
  draw: (p) => B.konsole({ ...p, tP: h(p.tP), tB: h(p.tB) }),
  text: (p) =>
    'Die Konsole ist gefertigt und gemessen. Suche zu jedem Merkmal zuerst die Toleranz: in der Zeichnung oder in den Tabellen zu ISO 2768-mK. <b>Genau ein</b> Merkmal ist nicht in Ordnung.' +
    tabelle(['Merkmal', 'Ist (mm)'], [[`Länge ${p.L}`, p.ist[0]], [`Höhe der Bohrungsachse über A`, p.ist[1]], ['Rechtwinkligkeit linke Fläche zu A', p.ist[2]], ['Rechtwinkligkeit rechte Stirnfläche zu A', p.ist[3]], ['Wanddicke 18', p.ist[4]]]),
  asks: (p) => {
    const ord = p.o[0].filter((i) => i < 5);
    const why = [
      `${p.L} hat die Allgemeintoleranz ±${fmt(ab2768m(p.L))}. ${p.ist[0]} liegt darin.`,
      `Die Abweichung ${fmt(p.dh, 3)} ist kleiner als t : 2 = ${fmt(p.tP / 200, 3)}.`,
      `${p.ist[2]} ist kleiner als die Angabe ${p.tR}.`,
      `Keine eigene Angabe: Klasse K, kürzerer Schenkel 16 mm, also ${fmt(rechtwK(16))}. ${p.ist[3]} ist kleiner.`,
      `18 hat die Allgemeintoleranz ±0,2. ${p.ist[4]} liegt darin.`,
    ];
    return [
      { k: `a) Grenzabmass (±) der Länge ${p.L}`, unit: 'mm', v: ab2768m(p.L), exakt: true, d: 1 },
      { k: 'b) Zulässige Rechtwinkligkeit der rechten Stirnfläche (keine Angabe)', unit: 'mm', v: rechtwK(16), exakt: true, d: 1 },
      { k: 'c) Positionsabweichung f der Bohrungsachse', unit: 'mm', v: p.f, d: 3 },
      { kind: 'choice', k: 'd) Welches Merkmal ist nicht in Ordnung?', opts: ord.map((i) => MERK[i]), a: ord.indexOf(p.schlecht), why: ord.map((i) => (i === p.schlecht ? undefined : why[i])) },
      wahl('e) Zusatz (neu, nur GPS-Guide): Statt K steht die Allgemeintoleranz ISO 22081 mit Flächenprofil 0,5 zu A und B. Für welche Fläche gilt sie?', p.o[1], 'für die rechte Stirnfläche', [
        ['für die Unterseite A', 'Bezugselemente sind ausgenommen. A hat zudem eine eigene Ebenheit.'],
        ['für die linke Fläche B', 'B ist Bezug und hat eine eigene Rechtwinkligkeit.'],
        ['für die Oberseite der Platte', 'Diese Fläche hat eine eigene Angabe (Parallelität). Die eigene Angabe geht vor.'],
      ]),
    ] as Ask[];
  },
  fehler: (p) => [
    { ask: 1, v: 0.6, msg: 'Es zählt der kürzere Winkelschenkel, also die Plattendicke 16. Das ist die Spalte bis 100.' },
    { ask: 1, v: 0.05, msg: 'Diese Angabe steht an der linken Fläche. Die rechte Stirnfläche hat keine eigene Angabe.' },
    { ask: 2, v: p.f / 2, msg: 'Das ist der Abstand zum Sollort. Die Zone liegt beidseitig: f = 2 · Abstand.' },
    { ask: 0, v: ab2768m(p.L) === 0.3 ? 0.5 : 0.3, msg: `Falsche Spalte. ${p.L} liegt im Bereich ${BEREICH(p.L)}.` },
  ],
  tipps: (p) => [
    'Reihenfolge: Hat das Merkmal eine eigene Angabe? Wenn nein, gilt m (Masse) oder K (Form und Lage).',
    'Rechtwinkligkeit ohne Angabe: Spalte nach dem kürzeren Schenkel. An der rechten Stirnfläche ist das die Plattendicke 16.',
    `Position: f = 2 · |h_ist − h|. Vergleiche f mit t = ${h(p.tP)}.`,
  ],
  loesung: (p) => [
    `a) ${p.L} (${BEREICH(p.L)}), Klasse m: ±${fmt(ab2768m(p.L))} mm.`,
    `b) Klasse K, kürzerer Schenkel 16 mm (bis 100): ${fmt(rechtwK(16))} mm.`,
    'f = 2 · |h_ist − h|',
    `c) f = 2 · |${p.ist[1]} − ${p.h}| = 2 · ${fmt(p.dh, 3)} = ${fmt(p.f, 3)} mm. Zulässig: ${h(p.tP)} mm.`,
    `d) Nicht in Ordnung: ${MERK[p.schlecht]}, Ist ${p.ist[p.schlecht]}. ${[
      `Zulässig ist ${p.L} ±${fmt(ab2768m(p.L))}.`,
      `f = ${fmt(p.f, 3)} ist grösser als ${h(p.tP)}.`,
      `Zulässig ist ${p.tR}.`,
      `Zulässig ist ${fmt(rechtwK(16))} (Klasse K).`,
      'Zulässig ist 18 ±0,2.',
    ][p.schlecht]} Alle anderen Merkmale sind gut.`,
    'e) ISO 22081 gilt nur für Flächen ohne eigene Angabe, die nicht Bezug sind. Das ist hier die rechte Stirnfläche (orange). Zusatzwissen aus dem GPS-Guide.',
  ],
  loesungsbild: (p) => B.konsole({ ...p, tP: h(p.tP), tB: h(p.tB), stirn: true }),
});

// ---------- Karte «funktion» ----------
const gz4 = task<F>({
  id: 'gz4', karte: 'funktion', stufe: 2, familie: 'umgekehrt', title: 'Lagerflansch: Von der Funktion zur Angabe', src: 'nach ISO-GPS-Guide S. 12–13; NA S. 131, 140–141',
  gen: genF,
  draw: (p) => B.flansch({ ...p, leer: true }),
  text: (p) =>
    `${FLANSCH} Zwei Toleranzindikatoren fehlen noch:<br><b>1:</b> Der Zentrieransatz soll gerade in das Gehäuse gleiten. Seine Achse muss senkrecht auf der Planfläche A stehen. Zone: Zylinder mit Durchmesser ${p.tR} mm.<br><b>2:</b> Das Lager soll auf derselben Achse sitzen wie der Zentrieransatz. Zone: Zylinder mit Durchmesser ${p.tK} mm.`,
  asks: (p) => [
    { kind: 'rahmen', k: 'a) Toleranzindikator 1', soll: [z('rechtwinkligkeit', p.tR, ['A'], { zone: '⌀' })], hilfe: { bezug: 'Die Planfläche ist der Bezug. Welcher Buchstabe steht dort?' } },
    { kind: 'rahmen', k: 'b) Toleranzindikator 2', soll: [z('koaxialitaet', p.tK, ['B'], { zone: '⌀' })], hilfe: { bezug: 'Der Bezug ist die Achse des Zentrieransatzes. Welcher Buchstabe steht dort?' } },
    wahl('c) Die vier Schrauben müssen in die Gewinde im Gehäuse passen. Welche Angabe sichert das?', p.o[0], `Position ⌀${p.tP} CZ zu A und B`, [
      [`Ebenheit ${p.tE} an der Planfläche`, 'Die Ebenheit sichert die Auflage, nicht die Lage der Löcher.'],
      ['Durchmesser ⌀9 der Bohrungen', 'Der Durchmesser allein sagt nichts über den Ort der Löcher.'],
      ['Allgemeintoleranz am Lochkreis', '⌀85 steht im Rechteck. Dafür gilt keine Allgemeintoleranz.'],
    ]),
    wahl('d) ⌀70 g6 hat eine Hüllbedingung Ⓔ. Was sichert sie?', p.o[1], 'Der Ansatz passt in eine ideale Hülle mit Höchstmass.', [
      ['Der Ansatz liegt genau in der Mitte des Flansches.', 'Die Lage regeln Bezug und Lagetoleranz. Ⓔ betrifft nur Mass und Form.'],
      ['Der Ansatz hat überall genau das Mindestmass.', 'Örtliche Masse dürfen zwischen Mindest- und Höchstmass liegen.'],
      ['Der Ansatz steht genau senkrecht auf der Fläche A.', 'Das regelt der Toleranzindikator 1, nicht die Hüllbedingung.'],
    ]),
  ],
  tipps: () => [
    '«Senkrecht auf» ist eine Richtung. «Auf derselben Achse» ist ein Ort.',
    'Beide Zonen sind Zylinder. Darum steht ⌀ vor dem Wert.',
    'Bezug: der Partner, zu dem es passen muss. Bei 1 die Planfläche, bei 2 die Achse des Zentrieransatzes.',
  ],
  loesung: (p) => [
    `a) ${zeileText(z('rechtwinkligkeit', p.tR, ['A'], { zone: '⌀' }))}: Richtung der Achse zur Planfläche.`,
    `b) ${zeileText(z('koaxialitaet', p.tK, ['B'], { zone: '⌀' }))}: Lagerachse zur Achse des Zentrieransatzes.`,
    `c) Position ⌀${p.tP} CZ zu A und B: Der Lochkreis liegt zentrisch zu B, die Löcher passen auch zueinander.`,
    'd) Hüllbedingung: Der ganze Ansatz muss in eine ideale zylindrische Hülle mit dem Höchstmass passen. Krumm und gleichzeitig dick geht nicht.',
  ],
  loesungsbild: (p) => B.flansch(p),
});

// Fehler finden: 5 Stellen, genau 2 falsch
const FALSCH: Record<B.WellenNr, { z: GtZeile; w: string }[]> = {
  1: [{ z: z('zylinderform', '0,005', ['A-B']), w: 'Zylindrizität ist eine Formtoleranz. Formtoleranzen haben keinen Bezug.' }],
  2: [
    { z: z('lauf', '0,02', ['A-B'], { zone: '⌀' }), w: 'Beim Lauf steht nie ⌀ vor dem Wert. Die Zone liegt zwischen zwei Kreisen.' },
    { z: z('lauf', '0,02'), w: 'Lauf braucht immer eine Bezugsachse, hier A-B.' },
  ],
  3: [
    { z: z('koaxialitaet', '0,03', ['A-B']), w: 'Toleriert ist eine Achse. Die Zone ist ein Zylinder, darum fehlt ⌀ vor dem Wert.' },
    { z: z('koaxialitaet', '0,03', ['C'], { zone: '⌀' }), w: 'Der Bezug C kommt in der Zeichnung nicht vor.' },
  ],
  4: [
    { z: z('lauf', '0,02'), w: 'Lauf braucht immer eine Bezugsachse, hier A-B.' },
    { z: z('lauf', '0,02', ['D']), w: 'Der Bezug D kommt in der Zeichnung nicht vor.' },
  ],
};
const RICHTIG: Record<number, string> = {
  1: 'Formtoleranz am Lagersitz, ohne Bezug.',
  2: 'Einfacher Lauf am Zahnradsitz, mit der gemeinsamen Bezugsachse A-B.',
  3: 'Achse des Zapfens, Zone mit ⌀, Bezug A-B.',
  4: 'Planlauf der Schulter, mit der gemeinsamen Bezugsachse A-B.',
  5: 'Hilfsmass in Klammern. Die Masskette bleibt offen.',
};
const W5 = 'Alle Teillängen und die Gesamtlänge sind verlangt. Die Kette ist überbestimmt. Ein Mass gehört als Hilfsmass in Klammern.';
interface FW { falsch: number[]; v: number[]; T: number }
const frRahmen = (p: FW) => {
  const r = wellenRahmen();
  for (const n of [1, 2, 3, 4] as const) if (p.falsch.includes(n)) r[n] = [FALSCH[n][p.v[n - 1] % FALSCH[n].length].z];
  return r;
};
const warumFalsch = (p: FW, n: number) => (n === 5 ? W5 : FALSCH[n as B.WellenNr][p.v[n - 1] % FALSCH[n as B.WellenNr].length].w);
const laengen = (T: number): W['l'] => [22, 10, 40, 22, T - 94];
const ersterRahmen = (p: FW) => Math.min(...p.falsch) as B.WellenNr;
const gz5 = task<FW>({
  id: 'gz5', karte: 'funktion', stufe: 3, familie: 'fehler', title: 'Welle: Zwei Fehler in der Zeichnung', src: 'nach ISO-GPS-Guide S. 13; NA S. 114, 127, 131, 139–141',
  gen: () => ({ falsch: mische(5).slice(0, 2).map((i) => i + 1).sort(), v: Array.from({ length: 4 }, () => pick([0, 1])), T: pick([118, 120, 122]) }),
  draw: (p) => B.welle({ l: laengen(p.T), rahmen: frRahmen(p), hilfsmass: !p.falsch.includes(5), nr: true }),
  text: () => 'Der Lernende hat die Welle gezeichnet. Die Sitze A und B tragen die Lager, auf ⌀30 sitzt ein Zahnrad, auf ⌀18 eine Kupplung. Kontrolliere die Stellen 1 bis 5. <b>Genau zwei</b> sind falsch.',
  asks: (p) => {
    const r = ersterRahmen(p);
    return [
      ...[1, 2, 3, 4, 5].map((n): ChoiceAsk => {
        const f = p.falsch.includes(n);
        return { kind: 'choice', k: n === 5 ? 'Stelle 5: Längenmass am Zahnradsitz' : `Stelle ${n}`, opts: ['richtig', 'falsch'], a: f ? 1 : 0, why: f ? [warumFalsch(p, n), undefined] : [undefined, RICHTIG[n]] };
      }),
      { kind: 'rahmen', k: `Schreibe den Toleranzindikator ${r} richtig`, soll: wellenRahmen()[r], start: frRahmen(p)[r] },
    ];
  },
  tipps: () => [
    'Prüfe jeden Rahmen in drei Schritten: Passt der Bezug zum Symbol? Gibt es den Buchstaben? Stimmt das ⌀?',
    'Form: nie ein Bezug. Lauf und Koaxialität: immer ein Bezug. ⌀ nur bei Achsen mit zylindrischer Zone.',
    'Zähle die Längen zusammen. Sind alle Teillängen und das Gesamtmass ohne Klammer da, ist die Kette überbestimmt.',
  ],
  loesung: (p) => [1, 2, 3, 4, 5].map((n) => (p.falsch.includes(n) ? `Stelle ${n}: <b>falsch</b>. ${warumFalsch(p, n)}${n < 5 ? ` Richtig: ${zeileText(wellenRahmen()[n as B.WellenNr][0])}` : ' Richtig: (40)'}` : `Stelle ${n}: richtig. ${RICHTIG[n]}`)),
  loesungsbild: (p) => B.welle({ l: laengen(p.T), rahmen: wellenRahmen(), hilfsmass: true, nr: true, falsch: p.falsch }),
});

interface Bu { tK: string; tR: string; L: number; o: number[][] }
const gz8 = task<Bu>({
  id: 'gz8', karte: 'funktion', stufe: 3, familie: 'umgekehrt', title: 'Skizze selbst: Lagerbuchse mit Bund', src: 'kreativ; NA S. 114, 131, 134–135, 140–141',
  gen: () => ({ tK: pick(['0,02', '0,03']), tR: pick(['0,03', '0,05']), L: pick([25, 28, 32, 36]), o: reihen(2) }),
  text: (p) =>
    `<b>Nimm Papier und Bleistift.</b> Skizziere eine Lagerbuchse im Vollschnitt: Bohrung ⌀20 H7, aussen ⌀28 r6, links ein Bund ⌀36 × 5, Gesamtlänge ${p.L}. Trage ein:<br>· Die Achse der Bohrung ist der Bezug A.<br>· Die Achse von ⌀28 fluchtet mit A, zylindrische Zone, Durchmesser ${p.tK} mm.<br>· Die Anlagefläche des Bundes (rechte Seite) steht 90° zu A, Zone ${p.tR} mm. Es wird nur die Richtung verlangt, kein Lauf.<br>· Allgemeintoleranzen ISO 2768-mK.<br>Beantworte dann die Fragen und vergleiche mit dem Lösungsbild.`,
  asks: (p) => [
    wahl('a) Wo sitzt das Bezugsdreieck A?', p.o[0], 'in Verlängerung der Masslinie von ⌀20 H7', [
      ['auf der Mittellinie der ganzen Buchse', 'Direkt auf die Mittellinie wird kein Bezug gesetzt: Man wüsste nicht, welcher Durchmesser gemeint ist.'],
      ['neben der Masslinie auf der Kontur von ⌀20', 'Seitlich der Masslinie wäre der Bezug die Fläche (Mantellinie), nicht die Achse.'],
      ['in Verlängerung der Masslinie von ⌀28 r6', 'Dann wäre die Achse von ⌀28 der Bezug. Verlangt ist die Achse der Bohrung.'],
    ]),
    { kind: 'rahmen', k: 'b) Toleranzindikator an ⌀28 r6', soll: [z('koaxialitaet', p.tK, ['A'], { zone: '⌀' })] },
    { kind: 'rahmen', k: 'c) Toleranzindikator an der Anlagefläche', soll: [z('rechtwinkligkeit', p.tR, ['A'])] },
    { k: `d) Mindestmass der Gesamtlänge ${p.L}`, unit: 'mm', v: p.L - ab2768m(p.L), exakt: true, d: 1 },
    wahl('e) Wohin zeigt der Pfeil von b)?', p.o[1], 'auf die Hilfslinie, in Flucht mit der Masslinie ⌀28', [
      ['auf die Kontur von ⌀28, neben der Masslinie', 'So wäre die Mantelfläche toleriert. Koaxialität gilt für die Achse.'],
      ['auf die Mittellinie, neben der Buchse', 'Die Mittellinie gehört zu mehreren Durchmessern. Das ist nicht eindeutig.'],
      ['auf die Stirnfläche, neben der Bohrung', 'Die Stirnfläche ist eine Ebene. Sie hat keine Koaxialität.'],
    ]),
  ],
  fehler: (p) => [{ ask: 3, v: p.L + ab2768m(p.L), msg: 'Das ist das Höchstmass. Gefragt ist das Mindestmass.' }],
  tipps: (p) => [
    'Beginne mit der Mittellinie, dann Bohrung, Aussendurchmesser, Bund. Nur das Material wird schraffiert.',
    'Achsen: Pfeil und Dreieck in Verlängerung der Masslinie. Flächen: Pfeil auf die Kontur oder ihre Hilfslinie.',
    `Fläche: Zone ohne ⌀. Achse mit zylindrischer Zone: mit ⌀. ${p.L} liegt im Bereich ${BEREICH(p.L)}.`,
  ],
  loesung: (p) => [
    'a) In Verlängerung der Masslinie ⌀20 H7: Bezug ist die Achse der Bohrung.',
    `b) ${zeileText(z('koaxialitaet', p.tK, ['A'], { zone: '⌀' }))}.`,
    `c) ${zeileText(z('rechtwinkligkeit', p.tR, ['A']))}. Toleriert ist eine Fläche, darum kein ⌀.`,
    'Mindestmass = Nennmass − Grenzabmass',
    `d) ${p.L} (${BEREICH(p.L)}), Klasse m: ±${fmt(ab2768m(p.L))}. Mindestmass = ${fmt(p.L - ab2768m(p.L), 1)} mm.`,
    'e) Pfeil in Verlängerung der Masslinie ⌀28 r6. Bei der Anlagefläche zeigt er auf die Masshilfslinie der Fläche.',
  ],
  loesungsbild: (p) => B.buchse(p),
});

export const AUFGABEN = [gz1, gz2, gz6, gz3, gz7, gz4, gz5, gz8];
