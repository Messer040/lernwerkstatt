// Karte «Eingeschlossene Merkmale» (GPS-Paket G2, A14, 21.12.2026).
// Quelle: Guide S. 100 (Zusammenfassung der eingeschlossenen geometrischen Merkmale, K0929–K0934), S. 29 (Ⓔ, K0821),
// NA 2.13.1.4–2.13.1.6 (Anmerkungen: Richtung begrenzt auch Form, Ort auch Form und Richtung, Lauf z. B. Rundheit und Konzentrizität).
// Namen: Einfacher Lauf, Gesamtlauf nach NA S. 127 (Guide: Rundlauf, Gesamtrundlauf). Zylindrizität: Entscheid Elias 22.12. (NA: Zylinderform).
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { z, type GtZeile, type SymId } from '../../../core/gps';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { tabelle, zufall } from '../gps-werkstatt/aufgaben';
import * as B from './bilderEingeschlossen';

/** Hundertstel → mm-Text, z. B. 5 → «0,05» */
const tt = (h: number) => fmt(h / 100);
const reihen = (n = 4) => Array.from({ length: n }, () => mische(5));

const KARTE = 'eingeschlossen';
const SRC = 'nach ISO-GPS-Guide S. 100 und NA 2.13.1';

// ---------- ei1: Ebenheit an der Platte ----------
interface P1 { t: number; o: number[][] }
const ei1 = task<P1>({
  id: 'ei1', karte: KARTE, stufe: 1, familie: 'bild', title: 'Ebenheit: Was ist mit drin?', src: SRC,
  gen: () => ({ t: pick([3, 4, 5, 6, 8]), o: reihen(3) }),
  draw: (p) => B.platteEbenheit(tt(p.t)),
  text: (p) =>
    `Die Oberseite der Platte hat nur eine Angabe: Ebenheit ${tt(p.t)} mm. Weitere Formtoleranzen stehen nicht in der Zeichnung.`,
  asks: (p) => [
    wahl('a) Welches Merkmal begrenzt die Ebenheit automatisch mit?', p.o[0], 'die Geradheit jeder Linie der Fläche', [
      ['die Rundheit jedes Schnitts der Fläche', 'Rundheit gibt es nur bei runden Elementen. Die Oberseite ist eben.'],
      ['die Parallelität der Fläche zur Unterseite', 'Parallelität braucht einen Bezug. Die Ebenheit hat keinen Bezug, sie sagt nichts über die Lage zur Unterseite.'],
      ['die Rechtwinkligkeit der Fläche zur Seite', 'Rechtwinkligkeit ist eine Richtungstoleranz mit Bezug. Eine Formtoleranz begrenzt keine Richtung.'],
    ]),
    { k: 'b) Wie gross darf die Geradheitsabweichung einer Linie auf der Oberseite höchstens sein?', unit: 'mm', v: p.t / 100 },
    wahl('c) Welche Formtoleranz schliesst kein anderes Merkmal ein?', p.o[2], 'Geradheit', [
      ['Ebenheit', 'Die Ebenheit schliesst die Geradheit ein, wie in a).'],
      ['Zylindrizität', 'Die Zylindrizität schliesst Rundheit, Geradheit und Parallelität der Mantellinien ein.'],
      ['Flächenprofil', 'Das Flächenprofil ohne Bezug schliesst das Linienprofil und je nach Fläche Ebenheit oder Zylindrizität ein.'],
    ]),
  ],
  fehler: (p) => [{ ask: 1, v: p.t / 200, msg: 'Nicht halbieren. Jede Linie liegt in der Zone der Fläche. Die Zone ist ganz so breit wie der Wert im Indikator.' }],
  tipps: () => [
    'Eine Fläche besteht aus vielen Linien. Liegt die ganze Fläche zwischen zwei Ebenen, liegt auch jede Linie dazwischen.',
    'Rundheit und Geradheit schliessen nichts ein. Ebenheit und Zylindrizität schon.',
    'Was mit drin ist, darf höchstens so gross sein wie der Wert im Indikator.',
  ],
  loesung: (p) => [
    'Formel ohne Zahlen: f<sub>G</sub> ≤ t<sub>E</sub> (jede Linie liegt in der Zone der Fläche)',
    'a) Ebenheit schliesst die Geradheit ein (Guide S. 100, Formtoleranzen).',
    `b) Jede Linie der Fläche liegt in der Zone von ${tt(p.t)} mm. Also Geradheit höchstens ${tt(p.t)} mm.`,
    'c) Geradheit und Rundheit schliessen nichts ein (Tabelle: «–»).',
  ],
});

// ---------- ei2: Tabelle ergänzen ----------
type Offen = 'zylinderform' | 'parallelitaet' | 'position' | 'koaxialitaet' | 'laufAxial' | 'gesamtAxial';
const OFFEN: Record<Offen, { sym: SymId; name: string; r: string; f: [string, string][] }> = {
  zylinderform: {
    sym: 'zylinderform', name: 'Zylindrizität', r: 'Rundheit, Geradheit, Parallelität der Mantellinien',
    f: [
      ['Rundheit, Koaxialität, Rechtwinkligkeit zur Achse', 'Koaxialität und Rechtwinkligkeit brauchen einen Bezug. Die Zylindrizität hat keinen.'],
      ['Rundheit, Geradheit, Position der Mantellinien', 'Position ist eine Ortstoleranz mit Bezug. Eine Formtoleranz legt keinen Ort fest.'],
      ['keine, jede Formtoleranz steht ganz für sich', 'Doch: Die Zylindrizität schliesst Rundheit, Geradheit und Parallelität der Mantellinien ein.'],
    ],
  },
  parallelitaet: {
    sym: 'parallelitaet', name: 'Parallelität', r: 'Geradheit und Ebenheit der Fläche',
    f: [
      ['Rechtwinkligkeit und Neigung zu A', 'Die Parallelität legt nur die Richtung 0° zum Bezug fest. Andere Richtungen sind nicht dabei.'],
      ['Position und Ebenheit der Fläche', 'Die Parallelität legt keinen Abstand zum Bezug fest. Position (Ort) ist nicht dabei.'],
      ['keine, die Form gibt man immer extra an', 'Eine Richtungstoleranz begrenzt auch die Form (NA 2.13.1.4, Anmerkung).'],
    ],
  },
  position: {
    sym: 'position', name: 'Position', r: 'Form und Richtung, z. B. Parallelität',
    f: [
      ['nur die Form, aber nicht die Richtung', 'Die Position begrenzt auch die Richtung (NA 2.13.1.5, Anmerkung).'],
      ['nur die Richtung, aber nicht die Form', 'Die Position begrenzt auch die Form, z. B. die Geradheit einer Achse.'],
      ['Einfacher Lauf und Gesamtlauf zu A', 'Lauf ist eine eigene Gruppe. Die Position schliesst Form-, Richtungs- und Ortsmerkmale ein, keinen Lauf.'],
    ],
  },
  koaxialitaet: {
    sym: 'koaxialitaet', name: 'Koaxialität', r: 'Geradheit und Parallelität der Achse',
    f: [
      ['Rundheit und Zylindrizität der Fläche', 'Die Koaxialität toleriert die Achse, nicht die Mantelfläche. Rundheit der Fläche ist nicht dabei.'],
      ['Rechtwinkligkeit und Ebenheit der Fläche', 'Die Koaxialität betrifft eine Achse. Ebenheit und Rechtwinkligkeit einer Fläche sind nicht dabei.'],
      ['keine, sie legt nur den Ort der Achse fest', 'Eine Ortstoleranz begrenzt auch Form und Richtung: Die Achse muss gerade und parallel zum Bezug sein.'],
    ],
  },
  laufAxial: {
    sym: 'lauf', name: 'Einfacher Lauf axial', r: 'keine, es werden nur einzelne Kreise geprüft',
    f: [
      ['die Ebenheit der ganzen Stirnfläche', 'Der einfache Lauf axial prüft nur einzelne Kreise. Die Fläche dazwischen ist frei.'],
      ['die Rechtwinkligkeit der Stirnfläche zu A', 'Das schafft erst der Gesamtlauf axial. Er prüft die ganze Fläche.'],
      ['die Rundheit und Koaxialität zur Achse A', 'Das ist der einfache Lauf radial (am Mantel), nicht axial (an der Stirnfläche).'],
    ],
  },
  gesamtAxial: {
    sym: 'gesamtlauf', name: 'Gesamtlauf axial', r: 'Ebenheit und Rechtwinkligkeit zur Achse',
    f: [
      ['Rundheit und Koaxialität zur Achse', 'Das gehört zum Lauf radial am Mantel. Axial betrifft die Stirnfläche.'],
      ['keine, es werden nur einzelne Kreise geprüft', 'Das gilt für den einfachen Lauf axial. Der Gesamtlauf prüft die ganze Fläche.'],
      ['Zylindrizität und Parallelität zur Achse', 'Das schliesst der Gesamtlauf radial ein (Mantelfläche), nicht der axiale.'],
    ],
  },
};
const OFFEN_IDS = Object.keys(OFFEN) as Offen[];

interface P2 { offen: Offen[]; o: number[][] }
const ei2 = task<P2>({
  id: 'ei2', karte: KARTE, stufe: 1, familie: 'begruenden', title: 'Tabelle ergänzen: eingeschlossene Merkmale', src: 'nach ISO-GPS-Guide S. 100',
  gen: () => ({ offen: mische(OFFEN_IDS.length).slice(0, 4).map((i) => OFFEN_IDS[i]), o: reihen(4) }),
  draw: (p) =>
    B.einschlussTabelle([
      { sym: 'geradheit', name: 'Geradheit', rechts: '–' },
      { sym: 'ebenheit', name: 'Ebenheit', rechts: 'Geradheit' },
      ...p.offen.map((k) => ({ sym: OFFEN[k].sym, name: OFFEN[k].name, rechts: '?' })),
    ]),
  text: () =>
    'Eine geometrische Toleranz begrenzt oft andere Merkmale automatisch mit. Man sagt: Sie <b>schliesst</b> diese Merkmale <b>ein</b>. Ergänze die Tabelle. Die ersten zwei Zeilen sind ausgefüllt.',
  asks: (p) => p.offen.map((k, i) => wahl(`${String.fromCharCode(97 + i)}) ${OFFEN[k].name} schliesst ein:`, p.o[i], OFFEN[k].r, OFFEN[k].f)),
  tipps: () => [
    'Reihenfolge: Form ⊂ Richtung ⊂ Ort. Wer den Ort festlegt, legt auch Richtung und Form fest. Umgekehrt nicht.',
    'Einfacher Lauf prüft einzelne Kreise, Gesamtlauf die ganze Fläche. Radial = Mantel, axial = Stirnfläche.',
    'Eine Toleranz ohne Bezug kann nie eine Richtung oder einen Ort begrenzen.',
  ],
  loesung: (p) => [
    ...p.offen.map((k, i) => `${String.fromCharCode(97 + i)}) ${OFFEN[k].name}: ${OFFEN[k].r}.`),
    'Ganze Tabelle: Guide S. 100. Der Guide sagt «Rundlauf», «Gesamtrundlauf». Der Normen-Auszug sagt «Zylinderform» für Zylindrizität, dazu «Einfacher Lauf» und «Gesamtlauf».',
  ],
});

// ---------- ei3: Zusätzliche Ebenheit nötig? ----------
interface P3 { tp: number; te: number; o: number[][] }
const ei3 = task<P3>({
  id: 'ei3', karte: KARTE, stufe: 2, familie: 'waswaere', title: 'Zusätzliche Ebenheit: nötig oder überflüssig?', src: SRC,
  gen() {
    const tp = pick([4, 5, 6, 8]);
    const te = Math.random() < 0.5 ? tp + zufall(2, 4) : tp - zufall(2, 3);
    return { tp, te, o: reihen(3) };
  },
  draw: (p) => B.leisteGestapelt([z('parallelitaet', tt(p.tp), ['A']), z('ebenheit', tt(p.te))]),
  text: (p) =>
    `Die Oberseite der Führungsleiste hat zwei Angaben: Parallelität ${tt(p.tp)} mm zu A und Ebenheit ${tt(p.te)} mm.`,
  asks: (p) => {
    const noetig = p.te < p.tp;
    const a: ChoiceAsk = wahl('a) Braucht es die Zeile mit der Ebenheit?', p.o[0],
      noetig ? 'Ja, sie begrenzt die Ebenheit enger als die Parallelität' : 'Nein, die Parallelität begrenzt die Ebenheit schon enger',
      [
        noetig
          ? ['Nein, die Parallelität begrenzt die Ebenheit schon enger', `Die Parallelität begrenzt die Ebenheit nur auf ${tt(p.tp)} mm. Die Zeile verlangt ${tt(p.te)} mm, also mehr.`]
          : ['Ja, sie begrenzt die Ebenheit enger als die Parallelität', `${tt(p.te)} mm ist grösser als ${tt(p.tp)} mm. Die Zeile verlangt weniger als die Parallelität schon verlangt.`],
        ['Ja, ohne diese Zeile wäre die Ebenheit ganz frei', 'Die Parallelität schliesst die Ebenheit ein. Ganz frei ist sie nie.'],
        ['Nein, Ebenheit darf nie unter Parallelität stehen', 'Doch, das ist erlaubt und sinnvoll, wenn der Ebenheitswert kleiner ist.'],
      ]);
    return [
      a,
      { k: 'b) Wie gross darf die Ebenheitsabweichung der Oberseite höchstens sein?', unit: 'mm', v: Math.min(p.te, p.tp) / 100 },
      { k: 'c) Wie gross darf die Parallelitätsabweichung zu A höchstens sein?', unit: 'mm', v: p.tp / 100 },
    ];
  },
  fehler: (p) => [
    ...(p.te > p.tp ? [{ ask: 1, v: p.te / 100, msg: `Die Parallelität begrenzt die Ebenheit schon auf ${tt(p.tp)} mm. Es gilt der kleinere Wert.` }] : []),
    ...(p.te < p.tp ? [{ ask: 1, v: p.tp / 100, msg: `Die Zeile Ebenheit verlangt mehr: ${tt(p.te)} mm. Es gilt der kleinere Wert.` }] : []),
    ...(p.te < p.tp ? [{ ask: 2, v: p.te / 100, msg: 'Die Ebenheit begrenzt die Parallelität nicht. Eine ganz ebene Fläche kann trotzdem schief liegen.' }] : []),
  ],
  tipps: () => [
    'Eine Richtungstoleranz begrenzt auch die Form (NA 2.13.1.4, Anmerkung).',
    'Eine zusätzliche Formtoleranz hat nur Sinn, wenn ihr Wert kleiner ist.',
    'Für die Ebenheit gilt der kleinere der beiden Werte. Für die Parallelität gilt nur ihr eigener Wert.',
  ],
  loesung: (p) => [
    'Formel ohne Zahlen: f<sub>E</sub> ≤ kleinerer Wert von t<sub>E</sub> und t<sub>P</sub> · f<sub>P</sub> ≤ t<sub>P</sub>',
    p.te < p.tp
      ? `a) Ja. ${tt(p.te)} mm < ${tt(p.tp)} mm: Die Fläche muss ebener sein, als die Parallelität allein verlangt.`
      : `a) Nein. ${tt(p.te)} mm ≥ ${tt(p.tp)} mm: Die Parallelität begrenzt die Ebenheit schon auf ${tt(p.tp)} mm. Die Zeile ist überflüssig.`,
    `b) Ebenheit höchstens ${tt(Math.min(p.te, p.tp))} mm (der kleinere Wert).`,
    `c) Parallelität höchstens ${tt(p.tp)} mm. Die Ebenheit ändert daran nichts.`,
  ],
});

// ---------- ei4: Welle, umgekehrt gefragt ----------
const LAEUFE = ['Einfacher Lauf radial', 'Einfacher Lauf axial', 'Gesamtlauf radial', 'Gesamtlauf axial'] as const;
const LAUF_WHY: Record<(typeof LAEUFE)[number], string> = {
  'Einfacher Lauf radial': 'Einfacher Lauf radial prüft einzelne Kreise am Mantel: Rundheit und Koaxialität.',
  'Einfacher Lauf axial': 'Einfacher Lauf axial prüft nur einzelne Kreise auf der Stirnfläche. Er schliesst nichts ein.',
  'Gesamtlauf radial': 'Gesamtlauf radial prüft den ganzen Mantel: Rundheit, Zylindrizität, Koaxialität, Parallelität der Mantellinien.',
  'Gesamtlauf axial': 'Gesamtlauf axial prüft die ganze Stirnfläche: Geradheit, Ebenheit, Rechtwinkligkeit zur Achse.',
};
function laufFrage(k: string, o: number[], richtig: (typeof LAEUFE)[number], extra: [string, string]): ChoiceAsk {
  return wahl(k, o, richtig, [...LAEUFE.filter((l) => l !== richtig).map((l) => [l, LAUF_WHY[l]] as [string, string]), extra]);
}
interface P4 { o: number[][] }
const ei4 = task<P4>({
  id: 'ei4', karte: KARTE, stufe: 2, familie: 'umgekehrt', title: 'Welle: welche Lauftoleranz deckt das ab?', src: 'nach ISO-GPS-Guide S. 99–100',
  gen: () => ({ o: reihen(3) }),
  draw: () => B.welleLauf(false),
  loesungsbild: () => B.welleLauf(true),
  text: () =>
    'Die Welle dreht im Lagersitz A. Der Konstrukteur will an drei Stellen mit <b>je einer einzigen</b> Angabe mehrere Merkmale begrenzen. Geprüft wird mit der Messuhr, während die Welle um A dreht. Welche Lauftoleranz passt?',
  asks: (p) => [
    laufFrage('a) Stelle 1, Mantel des Bunds: Rundheit und Koaxialität zu A, in einzelnen Querschnitten', p.o[0], 'Einfacher Lauf radial',
      ['Koaxialität', 'Koaxialität begrenzt nur die Achse. Die Rundheit des Mantels schliesst sie nicht ein.']),
    laufFrage('b) Stelle 2, Bundfläche: Ebenheit und Rechtwinkligkeit zu A', p.o[1], 'Gesamtlauf axial',
      ['Rechtwinkligkeit', 'Rechtwinkligkeit schliesst die Ebenheit ein, wird aber nicht beim Drehen geprüft. Gesucht ist eine Lauftoleranz.']),
    laufFrage('c) Stelle 3, Zapfen über die ganze Länge: Zylindrizität, Rundheit und Koaxialität zu A', p.o[2], 'Gesamtlauf radial',
      ['Zylindrizität', 'Die Zylindrizität hat keinen Bezug. Die Koaxialität zu A schliesst sie nicht ein.']),
  ],
  tipps: () => [
    'Radial = am Mantel (Messuhr senkrecht zur Achse). Axial = an der Stirnfläche (Messuhr parallel zur Achse).',
    'Einfacher Lauf: einzelne Kreise. Gesamtlauf: die ganze Fläche, die Messuhr fährt dabei die Fläche ab.',
    'Einfacher Lauf axial schliesst nichts ein. Für Ebenheit und Rechtwinkligkeit braucht es den Gesamtlauf axial.',
  ],
  loesung: () => [
    'a) Einfacher Lauf radial (Guide: Rundlauf radial) schliesst Rundheit und Koaxialität ein.',
    'b) Gesamtlauf axial (Guide: Gesamtrundlauf axial) schliesst Geradheit, Ebenheit und Rechtwinkligkeit ein.',
    'c) Gesamtlauf radial schliesst Rundheit, Zylindrizität, Koaxialität und Parallelität der Mantellinien ein.',
    'Das Lösungsbild zeigt die drei Indikatoren mit Beispielwerten.',
  ],
});

// ---------- ei5: Position an der Bohrung ----------
interface P5 { tp: number; tr: number; o: number[][] }
const ei5 = task<P5>({
  id: 'ei5', karte: KARTE, stufe: 2, familie: 'bild', title: 'Position: Rechtwinkligkeit inbegriffen?', src: SRC,
  gen: () => {
    const tp = pick([10, 12, 15, 20]);
    return { tp, tr: pick([2, 3, 4, 5]), o: reihen(3) };
  },
  draw: (p) => B.plattePosition([z('position', tt(p.tp), ['A', 'B', 'C'], { zone: '⌀' })]),
  text: (p) =>
    `Die Achse der Bohrung ⌀12 hat eine Position ⌀${tt(p.tp)} mm zu A, B, C. A ist die Unterseite. Weitere Angaben zur Bohrung gibt es nicht.`,
  asks: (p) => [
    wahl('a) Was begrenzt die Position der Bohrungsachse automatisch mit?', p.o[0], 'die Rechtwinkligkeit zu A und die Geradheit', [
      ['nur die Geradheit, die Richtung bleibt frei', 'Die Zone ist ein Zylinder senkrecht zu A. Eine schiefe Achse passt nur bis ⌀t hinein. Die Richtung ist also auch begrenzt.'],
      ['nur die Rechtwinkligkeit, die Form bleibt frei', 'Eine krumme Achse muss auch ganz im Zylinder liegen. Die Form ist also auch begrenzt.'],
      ['die Rundheit und Zylindrizität der Bohrung', 'Die Position toleriert die Achse, nicht die Bohrungswand.'],
    ]),
    { k: 'b) Wie gross darf die Rechtwinkligkeitsabweichung der Achse zu A höchstens sein (Zone ⌀)?', unit: 'mm', v: p.tp / 100 },
    wahl(`c) Die Achse soll genauer senkrecht stehen: höchstens ⌀${tt(p.tr)} mm. Was trägst du ein?`, p.o[2], `zweite Zeile: Rechtwinkligkeit ⌀${tt(p.tr)} zu A`, [
      [`zweite Zeile: Rechtwinkligkeit ⌀${tt(p.tp * 2)} zu A`, 'Ein grösserer Wert als die Position bringt nichts. Die Position begrenzt die Richtung schon enger.'],
      [`Position verkleinern auf ⌀${tt(p.tr)} mm`, 'Das geht, macht aber auch den Ort viel enger und teurer. Gefragt ist nur die Richtung.'],
      ['zweite Zeile: Ebenheit der Unterseite A', 'Eine ebene Unterseite macht die Bohrung nicht senkrechter. Die Richtung der Achse braucht eine Richtungstoleranz.'],
    ]),
  ],
  fehler: (p) => [{ ask: 1, v: p.tp / 200, msg: 'Nicht halbieren. Die Rechtwinkligkeit wird als Zone ⌀ angegeben, genau wie die Position.' }],
  tipps: () => [
    'Eine Ortstoleranz begrenzt auch Richtung und Form (NA 2.13.1.5, Anmerkung).',
    'Die Achse muss ganz im Zylinder ⌀t liegen. So schief, wie sie darin Platz hat, darf sie höchstens sein.',
    'Zusätzliche Richtungs- oder Formtoleranzen haben nur Sinn mit kleinerem Wert. Man setzt sie als zweite Zeile unter den Indikator.',
  ],
  loesung: (p) => [
    'Formel ohne Zahlen: f<sub>R</sub> ≤ t<sub>PS</sub> (beide als Zone ⌀)',
    'a) Position schliesst Geradheit, Ebenheit, Parallelität, Rechtwinkligkeit, Neigung, Koaxialität und Symmetrie ein (Guide S. 100).',
    `b) Die Achse liegt im Zylinder ⌀${tt(p.tp)} mm, der senkrecht zu A steht. Rechtwinkligkeit also höchstens ⌀${tt(p.tp)} mm.`,
    `c) Zweite Zeile Rechtwinkligkeit ⌀${tt(p.tr)} A unter der Position. Sie hat Sinn, weil ${tt(p.tr)} < ${tt(p.tp)}.`,
  ],
  loesungsbild: (p) => B.plattePosition([z('position', tt(p.tp), ['A', 'B', 'C'], { zone: '⌀' }), z('rechtwinkligkeit', tt(p.tr), ['A'], { zone: '⌀' })]),
});

// ---------- ei6: Hüllbedingung ----------
interface P6 { dm: number; o: number[][] }
const ei6 = task<P6>({
  id: 'ei6', karte: KARTE, stufe: 2, familie: 'rechnen', title: 'Hüllbedingung: was begrenzt Ⓔ mit, was nicht?', src: 'nach ISO-GPS-Guide S. 29 und S. 100',
  gen: () => ({ dm: 20000 - zufall(5, 18), o: reihen(3) }),
  draw: () => B.bolzenHuelle(),
  text: (p) =>
    `Am Zapfen steht ⌀20 h7 Ⓔ. Gemessen wurde überall das gleiche Zweipunktmass: <b>${fmt(p.dm / 1000, 3)} mm</b>. Die Achse des Zapfens ist aber gebogen.`,
  asks: (p) => [
    wahl('a) Welches Merkmal begrenzt die Hüllbedingung Ⓔ mit?', p.o[0], 'die Geradheit der Achse und der Mantellinien', [
      ['die Koaxialität des Zapfens zum Bund', 'Ⓔ hat keinen Bezug. Der Bund kommt darin nicht vor.'],
      ['die Rechtwinkligkeit des Zapfens zur Schulter', 'Ⓔ hat keinen Bezug. Eine Richtung zu einer anderen Fläche begrenzt es nicht.'],
      ['der einfache Lauf radial zur Achse des Bunds', 'Lauf braucht eine Bezugsachse. Ⓔ prüft nur den Zapfen selbst.'],
    ]),
    { k: 'b) Wie stark darf die Achse höchstens gebogen sein (Geradheitsabweichung)?', unit: 'mm', v: (20000 - p.dm) / 1000, d: 3 },
    wahl('c) Der Zapfen soll auch koaxial zum Bund sein. Was ist nötig?', p.o[2], 'eine Koaxialität mit dem Bund als Bezug', [
      ['nichts, Ⓔ begrenzt das schon mit', 'Ⓔ begrenzt nur Form innerhalb des Zapfens. Zum Bund sagt es nichts.'],
      ['eine engere Toleranz h6 statt h7', 'Eine engere Masstoleranz begrenzt die Form enger, aber nicht die Lage zum Bund.'],
      ['eine Zylindrizität ohne Bezug', 'Die Zylindrizität hat keinen Bezug. Sie sagt nichts über die Lage zum Bund.'],
    ]),
  ],
  fehler: () => [{ ask: 1, v: 0.021, msg: 'Nicht die ganze Masstoleranz. Die Hülle hat das Höchstmass 20,000 mm. Der Zapfen ist schon 20,000 − Zweipunktmass dünner, nur diese Lücke darf die Krümmung füllen.' }],
  tipps: () => [
    'Ⓔ heisst: Der Zapfen muss ganz in einen idealen Zylinder mit dem Höchstmass passen (Hülle).',
    'Ⓔ begrenzt Rundheit, Geradheit, Parallelität der Mantellinien und Zylindrizität (Guide S. 100). Kein Bezug, also keine Lage zu anderen Flächen.',
    'Krümmung höchstens = Höchstmass − Zweipunktmass. h7: Höchstmass 20,000 mm.',
  ],
  loesung: (p) => [
    'Formel ohne Zahlen: f<sub>G</sub> = Höchstmass − Zweipunktmass',
    'a) Ⓔ schliesst die Geradheit (Mantellinien, Achse) ein, dazu Rundheit, Parallelität der Mantellinien und Zylindrizität.',
    `b) f = 20,000 − ${fmt(p.dm / 1000, 3)} = ${fmt((20000 - p.dm) / 1000, 3)} mm.`,
    'c) Für die Lage zum Bund braucht es eine Orts- oder Lauftoleranz mit Bezug, z. B. Koaxialität ⌀… zum Bund.',
  ],
});

// ---------- ei7: Prüfprotokoll mit Messfehler (Knobel) ----------
interface P7 { t: number; fE: number[]; fP: number[]; aus: number; feh: number }
const ei7 = task<P7>({
  id: 'ei7', karte: KARTE, stufe: 3, familie: 'kette', knobel: true, title: 'Prüfprotokoll: Ausschuss und Messfehler', src: SRC,
  gen() {
    const t = pick([5, 6, 8]);
    const [aus, feh] = mische(4).slice(0, 2);
    const fE: number[] = [], fP: number[] = [];
    for (let i = 0; i < 4; i++) {
      if (i === aus) { fP.push(t + zufall(1, 3)); fE.push(zufall(1, t)); }
      else if (i === feh) { const p = zufall(2, t - 1); fP.push(p); fE.push(zufall(p + 1, t)); }
      else { const p = zufall(2, t); fP.push(p); fE.push(zufall(1, p)); }
    }
    return { t, fE, fP, aus, feh };
  },
  draw: (p) => B.leisteGestapelt([z('parallelitaet', tt(p.t), ['A'])], 'Leiste mit Parallelität'),
  text: (p) =>
    `Die Oberseite hat nur Parallelität ${tt(p.t)} mm zu A. Im Prüfprotokoll stehen für vier Teile die gemessene Ebenheitsabweichung f<sub>E</sub> und die Parallelitätsabweichung f<sub>P</sub> der Oberseite (in mm). In einer Zeile steckt ein Messfehler.` +
    tabelle(['Teil', 'f<sub>E</sub>', 'f<sub>P</sub>'], p.fE.map((e, i) => [i + 1, tt(e), tt(p.fP[i])])),
  asks: (p) => [
    {
      kind: 'choice', k: 'a) Welches Teil ist sicher Ausschuss?', opts: ['Teil 1', 'Teil 2', 'Teil 3', 'Teil 4'], a: p.aus,
      why: [0, 1, 2, 3].map((i) => (i === p.aus ? undefined : i === p.feh ? 'Bei diesem Teil stimmt die Messung nicht (siehe b). Über der Toleranz liegt aber f_P eines anderen Teils.' : `f_P = ${tt(p.fP[i])} mm ≤ ${tt(p.t)} mm: gut.`)),
    },
    {
      kind: 'choice', k: 'b) In welcher Zeile muss ein Messfehler stecken?', opts: ['Teil 1', 'Teil 2', 'Teil 3', 'Teil 4'], a: p.feh,
      why: [0, 1, 2, 3].map((i) => (i === p.feh ? undefined : `Hier ist f_E = ${tt(p.fE[i])} ≤ f_P = ${tt(p.fP[i])}. Das ist möglich.`)),
    },
    { k: 'c) Wie gross darf f<sub>E</sub> höchstens sein, obwohl keine Ebenheit eingetragen ist?', unit: 'mm', v: p.t / 100 },
  ],
  tipps: () => [
    'Ausschuss: f_P grösser als der Wert im Indikator.',
    'Die Parallelität schliesst die Ebenheit ein. Darum gilt bei jeder echten Messung f_E ≤ f_P.',
    'Eine Zeile mit f_E > f_P ist unmöglich: Dort wurde falsch gemessen oder falsch notiert.',
  ],
  loesung: (p) => [
    'Formel ohne Zahlen: f<sub>E</sub> ≤ f<sub>P</sub> ≤ t<sub>P</sub>',
    `a) Teil ${p.aus + 1}: f_P = ${tt(p.fP[p.aus])} mm > ${tt(p.t)} mm.`,
    `b) Teil ${p.feh + 1}: f_E = ${tt(p.fE[p.feh])} mm > f_P = ${tt(p.fP[p.feh])} mm. Die Zone der Parallelität ist auch eine Zone für die Ebenheit. Eine Fläche kann nicht unebener sein, als ihre Parallelität misst.`,
    `c) Die Parallelität begrenzt die Ebenheit mit: f_E ≤ ${tt(p.t)} mm.`,
  ],
});

// ---------- ei8: Fehler finden, vier gestapelte Indikatoren ----------
type Paar = [GtZeile, GtZeile];
interface P8 { falsch: number; o: number[] }
const paare = (falsch: number): Paar[] => {
  const p: [Paar, Paar][] = [
    // [sinnvoll, überflüssig]
    [[z('parallelitaet', '0,05', ['A']), z('ebenheit', '0,02')], [z('parallelitaet', '0,03', ['A']), z('ebenheit', '0,06')]],
    [[z('position', '0,1', ['A', 'B'], { zone: '⌀' }), z('rechtwinkligkeit', '0,04', ['A'], { zone: '⌀' })], [z('position', '0,05', ['A', 'B'], { zone: '⌀' }), z('rechtwinkligkeit', '0,08', ['A'], { zone: '⌀' })]],
    [[z('rechtwinkligkeit', '0,06', ['A']), z('ebenheit', '0,03')], [z('rechtwinkligkeit', '0,02', ['A']), z('ebenheit', '0,05')]],
    [[z('gesamtlauf', '0,05', ['A']), z('zylinderform', '0,02')], [z('gesamtlauf', '0,02', ['A']), z('zylinderform', '0,04')]],
  ];
  return p.map((x, i) => x[i === falsch ? 1 : 0]);
};
const ei8 = task<P8>({
  id: 'ei8', karte: KARTE, stufe: 2, familie: 'fehler', title: 'Fehler finden: überflüssige Zeile', src: SRC,
  gen: () => ({ falsch: zufall(0, 3), o: mische(5) }),
  draw: (p) => B.vierPaare(paare(p.falsch)),
  text: () =>
    'Vier Indikatoren mit je zwei Zeilen. Die obere Zeile ist eine Richtungs-, Orts- oder Lauftoleranz. Die untere Zeile begrenzt ein Merkmal, das die obere schon einschliesst. Bei einem Indikator ist die untere Zeile überflüssig.',
  asks: (p) => {
    const pp = paare(p.falsch);
    return [
      {
        kind: 'choice', k: 'a) Bei welchem Indikator ist die untere Zeile überflüssig?', opts: ['Indikator 1', 'Indikator 2', 'Indikator 3', 'Indikator 4'], a: p.falsch,
        why: pp.map((x, i) => (i === p.falsch ? undefined : `Unten ${x[1].zone}${x[1].wert} ist kleiner als oben ${x[0].zone}${x[0].wert}. Die untere Zeile verlangt mehr: sinnvoll.`)),
      },
      wahl('b) Welche Regel gilt für die untere Zeile?', p.o, 'Ihr Wert muss kleiner sein als der obere', [
        ['Ihr Wert muss grösser sein als der obere', 'Ein grösserer Wert verlangt weniger, als die obere Zeile schon verlangt. Die Zeile wirkt dann nicht.'],
        ['Ihr Wert muss gleich sein wie der obere', 'Bei gleichem Wert bringt die Zeile nichts. Sie wirkt nur mit kleinerem Wert.'],
        ['Sie braucht immer denselben Bezug', 'Formtoleranzen wie Ebenheit haben gar keinen Bezug.'],
      ]),
    ];
  },
  tipps: () => [
    'Eine Toleranz schliesst Merkmale ein: Richtung ⊃ Form, Ort ⊃ Richtung und Form, Gesamtlauf radial ⊃ Zylindrizität.',
    'Vergleiche in jedem Indikator den unteren Wert mit dem oberen.',
    'Unten grösser als oben: Die untere Zeile ist überflüssig.',
  ],
  loesung: (p) => {
    const x = paare(p.falsch)[p.falsch];
    return [
      `a) Indikator ${p.falsch + 1}: unten ${x[1].zone}${x[1].wert} ist grösser als oben ${x[0].zone}${x[0].wert}. Die obere Zeile begrenzt dieses Merkmal schon enger.`,
      'b) Eine zusätzliche Zeile für ein eingeschlossenes Merkmal hat nur mit kleinerem Wert Sinn.',
    ];
  },
});

export const EINGESCHLOSSEN: Task[] = [ei1, ei2, ei3, ei4, ei5, ei6, ei7, ei8] as Task[];
