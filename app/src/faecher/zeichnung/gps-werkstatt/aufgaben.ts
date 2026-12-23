// GPS-Werkstatt, Stufe 1: Toleranzindikator aus Text ausfüllen, mit dem Dialog wie in SolidWorks.
// Übernommen und überarbeitet aus dem alten Trainer (k10h–k10w), dazu neue Aufgaben.
import { task, type Familie, type Stufe, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import type { Ort } from '../../../core/gps';
import { bezug as bezugZeichnen, hinweislinie, indikator, indikatorBreite } from '../../../core/draw/gps';
import { ARTEN, SYMBOLE, z, zeileText, type SymId, type GtHilfe, type GtZeile } from '../../../core/gps';
import { C, el } from '../../../core/draw/svg';
import { Zeichnung } from './bilder';

export interface RahmenDef {
  id: string;
  karte: string;
  stufe: Stufe;
  familie: Familie;
  title: string;
  src?: string;
  text: string;
  /** Name des tolerierten Elements */
  element: string;
  soll: GtZeile[];
  start?: GtZeile[];
  hilfe?: GtHilfe;
  /** Begründung in eigenen Worten */
  warum: string;
  /** Teil zeichnen; mit `loesung` auch Rahmen und Hinweislinie */
  bild(d: Zeichnung, loesung: boolean): void;
  hoehe: number;
}

const zeileWorte = (r: GtZeile) => {
  const s = r.sym ? SYMBOLE[r.sym] : null;
  const b = r.bezug.filter(Boolean);
  return [
    s ? `Symbol: <b>${s.n}</b> (${ARTEN[s.art]}).` : '',
    `Toleranz 1: <b>${r.zone}${r.wert}</b>${r.mod.map((m) => ` (${m})`).join('')}.`,
    b.length ? `Bezug: <b>${b.join(' | ')}</b>${b.length > 1 ? ' (Primär, Sekundär, Tertiär)' : ''}.` : 'Kein Bezug.',
  ].filter(Boolean).join(' ');
};

export function rahmenAufgabe(d: RahmenDef): Task<Record<string, never>> {
  const s0 = d.soll[0].sym ? SYMBOLE[d.soll[0].sym] : null;
  return task({
    id: d.id,
    karte: d.karte,
    stufe: d.stufe,
    familie: d.familie,
    title: d.title,
    src: d.src,
    gen: () => ({}),
    draw() {
      const z_ = new Zeichnung(d.hoehe, d.title);
      d.bild(z_, false);
      return z_.s;
    },
    text: () => `${d.text}<br><span style="color:${C.V}">Orange</span> = ${d.element}.`,
    asks: () => [{ kind: 'rahmen', k: d.start ? 'Korrigiere den Toleranzindikator' : 'Fülle den Toleranzindikator aus', soll: d.soll, start: d.start, hilfe: d.hilfe }],
    tipps: () => [
      'Frage dich zuerst: Geht es um Form, Richtung, Ort oder Lauf? Formtoleranzen haben nie einen Bezug.',
      s0
        ? `Gesucht ist eine ${ARTEN[s0.art]}. Ist das tolerierte Element eine Achse? Dann ist die Zone ein Zylinder und es braucht ⌀.`
        : 'Lies den Text Satz für Satz: Was ist toleriert, wie gross ist die Zone, wozu gilt sie?',
      ...d.soll.map((r, i) => (d.soll.length > 1 ? `Zeile ${i + 1}: ` : '') + zeileWorte(r)),
    ],
    loesung: () => [...d.soll.map((r, i) => (d.soll.length > 1 ? `Zeile ${i + 1}: ` : '') + zeileWorte(r)), d.warum],
    loesungsbild() {
      const z_ = new Zeichnung(d.hoehe, `${d.title}: Lösung`);
      d.bild(z_, true);
      return z_.s;
    },
  });
}

// ---------- Bauteile ----------
const platte = (d: Zeichnung, x0 = 35, x1 = 125) => {
  d.teil([[x0, 40], [x1, 40], [x1, 55], [x0, 55]]);
};

const AUFGABEN_DEF: RahmenDef[] = [
  // ---- Form ----
  {
    id: 'w1', karte: 'form', stufe: 1, familie: 'bild', title: 'Auflageplatte eben', src: 'alter Trainer k10o',
    text: 'Die Auflagefläche oben auf der Platte muss zwischen zwei parallelen Ebenen im Abstand 0,03 mm liegen. Die Lage zu anderen Flächen spielt keine Rolle.',
    element: 'Auflagefläche oben', soll: [z('ebenheit', '0,03')], hoehe: 70,
    warum: 'Ebenheit ist eine Formtoleranz. Formtoleranzen haben nie einen Bezug. Eine Fläche ist toleriert, die Zone liegt zwischen zwei Ebenen: kein ⌀.',
    bild(d, l) {
      platte(d);
      d.markiere(35, 40, 125, 40);
      if (l) d.rahmen(88, 14, this.soll, [[[75, 0], [75, 40]]]);
    },
  },
  {
    id: 'w2', karte: 'form', stufe: 2, familie: 'bild', title: 'Bolzen: Zylindrizität',
    text: 'Die ganze Mantelfläche des Bolzens muss zwischen zwei koaxialen Zylindern liegen. Ihr radialer Abstand ist 0,02 mm. Die Lage zu anderen Flächen spielt keine Rolle.',
    element: 'Mantelfläche', soll: [z('zylinderform', '0,02')], hoehe: 70,
    hilfe: { zone: 'Kein ⌀: Die Zone liegt zwischen zwei koaxialen Zylindern. Der Wert ist ihr radialer Abstand, kein Durchmesser.' },
    warum: 'Zylindrizität (auch: Zylinderform) ist eine Formtoleranz, also ohne Bezug. Die Zone ist ein Raum zwischen zwei Zylindern, darum steht kein ⌀ vor dem Wert.',
    bild(d, l) {
      d.teil([[30, 32], [130, 32], [130, 56], [30, 56]]);
      d.mitte(24, 44, 136, 44);
      d.mass(45, 32, 45, 56, '⌀24');
      d.markiere(30, 32, 130, 32);
      d.markiere(30, 56, 130, 56);
      if (l) d.rahmen(62, 8, this.soll, [[[100, 0], [100, 32]]]);
    },
  },
  {
    id: 'w3', karte: 'form', stufe: 2, familie: 'fehler', title: 'Fehler finden: Ebenheit',
    text: 'Ein Kollege hat den Rahmen so ausgefüllt (oben in der Zeichnung). Gemeint ist: Die Auflagefläche muss zwischen zwei parallelen Ebenen im Abstand 0,03 mm liegen, egal wie sie zur Unterseite steht. Korrigiere den Rahmen.',
    element: 'Auflagefläche oben',
    start: [z('ebenheit', '0,03', ['A'], { zone: '⌀' })],
    soll: [z('ebenheit', '0,03')], hoehe: 80,
    warum: 'Zwei Fehler: Formtoleranzen haben nie einen Bezug, also weg mit A. Und die Zone liegt zwischen zwei Ebenen, nicht in einem Zylinder, also kein ⌀.',
    bild(d, l) {
      platte(d);
      d.bezug(80, 55, 'A', 'down', 10);
      d.markiere(35, 40, 125, 40);
      d.rahmen(88, 14, l ? this.soll : this.start!, [[[75, 0], [75, 40]]], l ? C.INK : '#c4242a');
      if (!l) d.notiz(88, 11, 'Kollege:');
    },
  },
  // ---- Richtung ----
  {
    id: 'w4', karte: 'richtung', stufe: 1, familie: 'bild', title: 'Obere Fläche parallel', src: 'alter Trainer k10h, k10u',
    text: 'Die obere Fläche muss zwischen zwei Ebenen im Abstand 0,04 mm liegen. Die Ebenen sind parallel zur Unterseite A.',
    element: 'obere Fläche', soll: [z('parallelitaet', '0,04', ['A'])], hoehe: 80,
    warum: 'Parallelität ist eine Richtungstoleranz. Sie braucht immer einen Bezug. Eine Fläche ist toleriert, darum kein ⌀.',
    bild(d, l) {
      d.teil([[40, 40], [110, 40], [110, 58], [40, 58]]);
      d.bezug(75, 58, 'A', 'down', 10);
      d.markiere(40, 40, 110, 40);
      if (l) d.rahmen(90, 16, this.soll, [[[75, 0], [75, 40]]]);
    },
  },
  {
    id: 'w5', karte: 'richtung', stufe: 2, familie: 'bild', title: 'U-Profil: Seitenflächen rechtwinklig', src: 'alter Trainer k10i',
    text: 'Beide äusseren Seitenflächen des U-Profils müssen je zwischen zwei Ebenen im Abstand 0,15 mm liegen. Die Ebenen stehen senkrecht zum Boden A. Ein einziger Rahmen gilt für beide Flächen.',
    element: 'äussere Seitenflächen', soll: [z('rechtwinkligkeit', '0,15', ['A'])], hoehe: 86,
    warum: 'Rechtwinkligkeit ist eine Richtungstoleranz mit Bezug. Ein Rahmen darf mit zwei Hinweislinien zwei Flächen tolerieren. Flächen: kein ⌀.',
    bild(d, l) {
      d.teil([[50, 26], [60, 26], [60, 54], [100, 54], [100, 26], [110, 26], [110, 64], [50, 64]]);
      d.bezug(80, 64, 'A', 'down', 10);
      d.markiere(50, 26, 50, 64);
      d.markiere(110, 26, 110, 64);
      if (l) d.rahmen(62, 6, this.soll, [[[42, 0], [42, 40], [50, 40]], [[118, 0], [118, 40], [110, 40]]]);
    },
  },
  {
    id: 'w6', karte: 'richtung', stufe: 2, familie: 'bild', title: 'Schräge Fläche 45°', src: 'alter Trainer k10j',
    text: 'Die schräge Fläche muss zwischen zwei parallelen Ebenen im Abstand 0,05 mm liegen. Die Ebenen sind um 45° zur Unterseite A geneigt. Der Winkel 45° ist theoretisch exakt (im Kästchen).',
    element: 'schräge Fläche', soll: [z('neigung', '0,05', ['A'])], hoehe: 80,
    hilfe: { sym: 'Die Fläche steht weder parallel noch senkrecht zu A, sondern schräg. Dafür gibt es ein eigenes Richtungssymbol.' },
    warum: 'Neigungswinkel (auch Neigung) ist eine Richtungstoleranz. Der Winkel steht als theoretisch exaktes Mass im Kästchen, nicht im Rahmen.',
    bild(d, l) {
      d.teil([[40, 64], [124, 64], [124, 34], [70, 34]]);
      d.bezug(104, 64, 'A', 'down', 10);
      d.markiere(40, 64, 70, 34);
      d.bogen(40, 64, 18, 0, 45);
      d.ted(66, 58, '45°');
      if (l) d.rahmen(14, 10, this.soll, [[[46, 0], [46, 39], [55, 48]]]);
    },
  },
  {
    id: 'w7', karte: 'richtung', stufe: 2, familie: 'bild', title: 'Bohrung senkrecht zur Unterseite', src: 'alter Trainer k10q, k10t',
    text: 'Die Achse der Bohrung muss in einem Zylinder ⌀0,05 mm liegen. Dieser Zylinder steht senkrecht zur Unterseite A der Platte.',
    element: 'Achse der Bohrung', soll: [z('rechtwinkligkeit', '0,05', ['A'], { zone: '⌀' })], hoehe: 82,
    warum: 'Rechtwinkligkeit ist eine Richtungstoleranz. Toleriert ist eine Achse, die Zone ist ein Zylinder: ⌀ vor dem Wert. Die Hinweislinie endet in Verlängerung der Masslinie ⌀10, so gilt sie für die Achse.',
    bild(d, l) {
      d.schnitt([[30, 38], [70, 38], [70, 64], [30, 64]]);
      d.schnitt([[90, 38], [130, 38], [130, 64], [90, 64]]);
      d.linie(70, 38, 90, 38); d.linie(70, 64, 90, 64); // Kanten der leeren Bohrung (TB S. 74)
      d.mitte(80, 33, 80, 69);
      d.markiere(80, 36, 80, 66, true);
      d.hilf(70, 26, 70, 37); d.hilf(90, 26, 90, 37);
      d.mass(70, 28, 90, 28, '⌀10');
      d.bezug(110, 64, 'A', 'down', 10);
      if (l) d.rahmen(64, 4, this.soll, [[[108, 0], [108, 28], [90, 28]]]);
    },
  },
  {
    id: 'w8', karte: 'richtung', stufe: 2, familie: 'bild', title: 'Stirnfläche senkrecht zur Achse', src: 'alter Trainer k10w',
    text: 'Die rechte Stirnfläche der Welle muss zwischen zwei Ebenen im Abstand 0,04 mm liegen. Die Ebenen stehen senkrecht zur Achse A der Welle.',
    element: 'rechte Stirnfläche', soll: [z('rechtwinkligkeit', '0,04', ['A'])], hoehe: 80,
    hilfe: { sym: 'Es geht um die Richtung der Fläche zur Achse (senkrecht). Eine Lauftoleranz bräuchte im Text «beim Drehen».' },
    warum: 'Rechtwinkligkeit einer Fläche zu einer Achse. Die Zone liegt zwischen zwei Ebenen, darum kein ⌀. Der Bezug A sitzt in Verlängerung der Masslinie ⌀30, so ist die Achse gemeint.',
    bild(d, l) {
      d.teil([[30, 28], [120, 28], [120, 58], [30, 58]]);
      d.mitte(24, 43, 132, 43);
      d.mass(45, 28, 45, 58, '⌀30');
      d.bezug(45, 58, 'A', 'down', 6);
      d.markiere(120, 28, 120, 58);
      if (l) d.rahmen(74, 6, this.soll, [[[134, 0], [134, 36], [120, 36]]]);
    },
  },
  // ---- Ort und Lauf ----
  {
    id: 'w9', karte: 'ort', stufe: 2, familie: 'bild', title: 'Absatzwelle: Zapfen koaxial', src: 'alter Trainer k10p',
    text: 'Die Achse des dünnen Zapfens muss in einem Zylinder ⌀0,02 mm liegen. Die Achse dieses Zylinders ist die Achse A des dicken Wellenteils.',
    element: 'Achse des Zapfens', soll: [z('koaxialitaet', '0,02', ['A'], { zone: '⌀' })], hoehe: 82,
    warum: 'Koaxialität ist eine Ortstoleranz. Toleriert ist eine Achse, die Zone ist ein Zylinder: ⌀ vor dem Wert. Der Pfeil steht in Verlängerung der Masslinie ⌀20, so gilt er für die Achse und nicht für die Mantelfläche.',
    bild(d, l) {
      d.welle([[30, 30], [80, 30], [80, 38], [120, 38], [120, 52], [80, 52], [80, 60], [30, 60]]);
      d.mitte(24, 45, 128, 45);
      d.markiere(80, 45, 124, 45, true);
      d.mass(45, 30, 45, 60, '⌀40');
      d.bezug(45, 60, 'A', 'down', 6);
      d.mass(105, 38, 105, 52, '⌀20');
      if (l) d.rahmen(56, 6, this.soll, [[[105, 0], [105, 38]]]);
    },
  },
  {
    id: 'w10', karte: 'ort', stufe: 2, familie: 'fehler', title: 'Fehler finden: Koaxialität',
    text: 'Der Rahmen oben in der Zeichnung ist falsch ausgefüllt. Gemeint ist: Die Achse des Zapfens liegt in einem Zylinder ⌀0,02 mm um die Achse A. Korrigiere den Rahmen.',
    element: 'Achse des Zapfens',
    start: [z('koaxialitaet', '0,02')],
    soll: [z('koaxialitaet', '0,02', ['A'], { zone: '⌀' })], hoehe: 82,
    warum: 'Zwei Fehler: Koaxialität braucht immer einen Bezug (A). Und die Zone um eine Achse ist ein Zylinder, also ⌀ vor dem Wert.',
    bild(d, l) {
      d.welle([[30, 30], [80, 30], [80, 38], [120, 38], [120, 52], [80, 52], [80, 60], [30, 60]]);
      d.mitte(24, 45, 128, 45);
      d.markiere(80, 45, 124, 45, true);
      d.mass(45, 30, 45, 60, '⌀40');
      d.bezug(45, 60, 'A', 'down', 6);
      d.mass(105, 38, 105, 52, '⌀20');
      d.rahmen(62, 6, l ? this.soll : this.start!, [[[105, 0], [105, 38]]], l ? C.INK : '#c4242a');
    },
  },
  {
    id: 'w11', karte: 'ort', stufe: 2, familie: 'bild', title: 'Nut symmetrisch zur Platte', src: 'alter Trainer k10r, k10v',
    text: 'Die Mittelebene der Nut muss zwischen zwei Ebenen im Abstand 0,1 mm liegen. Die Ebenen liegen symmetrisch zur Mittelebene A der Platte (Breite 80).',
    element: 'Mittelebene der Nut', soll: [z('symmetrie', '0,1', ['A'])], hoehe: 96,
    warum: 'Symmetrie ist eine Ortstoleranz mit Bezug. Die Zone liegt zwischen zwei Ebenen, darum kein ⌀. Der Pfeil steht in Verlängerung der Masslinie 20, so ist die Mittelebene der Nut gemeint. Das Bezugsdreieck sitzt am Ende der Masslinie 80, so ist die Mittelebene der Platte gemeint.',
    bild(d, l) {
      d.teil([[40, 38], [70, 38], [70, 48], [90, 48], [90, 38], [120, 38], [120, 64], [40, 64]]);
      d.mitte(80, 33, 80, 70);
      d.markiere(80, 34, 80, 50, true);
      d.hilf(70, 26, 70, 37); d.hilf(90, 26, 90, 37);
      d.mass(70, 28, 90, 28, '20');
      d.hilf(40, 65, 40, 82); d.hilf(120, 65, 120, 82);
      d.mass(40, 80, 120, 80, '80', { dx: -40 });
      d.bezug(120, 80, 'A', 'down', 4);
      if (l) d.rahmen(104, 4, this.soll, [[[98, 0], [98, 28], [90, 28]]]);
    },
  },
  {
    id: 'w12', karte: 'ort', stufe: 2, familie: 'bild', title: 'Einfacher Lauf am Zapfen', src: 'alter Trainer k10s',
    text: 'Die Mantelfläche des dünnen Zapfens darf beim Drehen um die Achse A höchstens 0,03 mm schlagen. Die Achse A ist die Achse des dicken Wellenteils.',
    element: 'Mantelfläche des Zapfens', soll: [z('lauf', '0,03', ['A'])], hoehe: 82,
    hilfe: { sym: '«Beim Drehen» heisst: Man misst mit der Messuhr am drehenden Teil. Das ist eine Lauftoleranz. Hier wird an einer Stelle gemessen, nicht über die ganze Länge.' },
    warum: 'Einfacher Lauf (hier radial, auch Rundlauf) ist eine Lauftoleranz mit Bezugsachse. Die Zone liegt in jedem Querschnitt zwischen zwei Kreisen, darum kein ⌀. Der Pfeil zeigt auf die Mantelfläche, nicht auf die Masslinie.',
    bild(d, l) {
      d.welle([[25, 28], [75, 28], [75, 34], [125, 34], [125, 52], [75, 52], [75, 58], [25, 58]]);
      d.mitte(19, 43, 131, 43);
      d.mass(38, 28, 38, 58, '⌀30');
      d.bezug(38, 58, 'A', 'down', 6);
      d.mass(115, 34, 115, 52, '⌀18');
      d.markiere(75, 34, 125, 34);
      d.markiere(75, 52, 125, 52);
      if (l) d.rahmen(48, 6, this.soll, [[[98, 0], [98, 34]]]);
    },
  },
  {
    id: 'w13', karte: 'ort', stufe: 3, familie: 'bild', title: 'Gesamtlauf zwischen zwei Lagersitzen',
    text: 'Die Mantelfläche des Mittelteils darf beim Drehen um die gemeinsame Achse der beiden Lagersitze A und B höchstens 0,05 mm abweichen. Die Messuhr fährt dabei die ganze Länge ab.',
    element: 'Mantelfläche des Mittelteils', soll: [z('gesamtlauf', '0,05', ['A-B'])], hoehe: 84,
    hilfe: { sym: 'Die Messuhr fährt die ganze Länge ab, nicht nur einen Querschnitt. Das ist der «grosse Bruder» des Einfachen Laufs.' },
    warum: 'Gesamtlauf ist eine Lauftoleranz. Die zwei Lagersitze bilden zusammen einen gemeinsamen Bezug. Er steht als «A-B» in einem einzigen Feld (Primär), nicht A und B getrennt.',
    bild(d, l) {
      d.welle([[26, 36], [50, 36], [50, 28], [98, 28], [98, 36], [122, 36], [122, 52], [98, 52], [98, 60], [50, 60], [50, 52], [26, 52]]);
      d.mitte(20, 44, 128, 44);
      d.mass(34, 36, 34, 52, '⌀20');
      d.bezug(34, 52, 'A', 'down', 6);
      d.mass(114, 36, 114, 52, '⌀20');
      d.bezug(114, 52, 'B', 'down', 6);
      d.markiere(50, 28, 98, 28);
      d.markiere(50, 60, 98, 60);
      if (l) d.rahmen(26, 6, this.soll, [[[74, 0], [74, 28]]]);
    },
  },
  // ---- Mehr: gestapelt, Modifikator, drei Bezüge ----
  {
    id: 'w14', karte: 'mehr', stufe: 3, familie: 'kette', title: 'Zwei Anforderungen an eine Fläche',
    text: 'Die obere Fläche muss zwischen zwei Ebenen im Abstand 0,05 mm liegen, die parallel zur Unterseite A sind. Zusätzlich muss sie für sich allein in 0,02 mm eben sein. Setze beides in einen zusammengesetzten Rahmen (2. Zeile).',
    element: 'obere Fläche', soll: [z('parallelitaet', '0,05', ['A']), z('ebenheit', '0,02')], hoehe: 86,
    warum: 'Zwei Indikatoren werden gestapelt. Oben steht die grössere Toleranz (Parallelität 0,05 zu A), unten die kleinere (Ebenheit 0,02, ohne Bezug). Die Ebenheit muss kleiner sein, sonst bringt sie nichts: Die Parallelität begrenzt die Form schon.',
    bild(d, l) {
      platte(d, 30, 125);
      d.bezug(55, 55, 'A', 'down', 10);
      d.markiere(30, 40, 125, 40);
      if (l) d.rahmen(84, 8, this.soll, [[[72, 0], [72, 40]]]);
    },
  },
  {
    id: 'w15', karte: 'mehr', stufe: 3, familie: 'bild', title: 'Bohrung für einen Bolzen: Position',
    text: 'Die Achse der Bohrung ⌀12 muss in einem Zylinder ⌀0,1 mm um ihre theoretisch genaue Lage liegen (Masse im Kästchen). Weil ein Bolzen hindurch muss, gilt die Toleranz mit Maximum-Material-Bedingung. Bezüge: zuerst die Unterseite A (Auflage), dann die Kante B, dann die Kante C.',
    element: 'Achse der Bohrung', soll: [z('position', '0,1', ['A', 'B', 'C'], { zone: '⌀', mod: ['M'] })], hoehe: 90,
    hilfe: { bezug: 'Die Bezüge stehen in der Reihenfolge der Auflage: A (3 Punkte), B (2 Punkte), C (1 Punkt).' },
    warum: 'Position ist eine Ortstoleranz. Achse = zylindrische Zone, also ⌀. (M) steht direkt hinter dem Wert. Die Bezüge stehen in der Reihenfolge Primär A, Sekundär B, Tertiär C. Der Rahmen steht unter der Masszahl ⌀12, so gilt er für die Achse.',
    bild(d, l) {
      d.teil([[30, 20], [124, 20], [124, 70], [30, 70]]); // schmal genug, dass der Rahmen am Handy lesbar bleibt
      d.kreis(70, 45, 6);
      d.mitte(60, 45, 80, 45); d.mitte(70, 35, 70, 55);
      // theoretisch exakte Masse
      d.hilf(70, 52, 70, 80); d.hilf(30, 71, 30, 80); d.hilf(22, 70, 29, 70);
      d.mass(30, 78, 70, 78, '');
      d.ted(50, 78, '40');
      d.hilf(63, 45, 22, 45);
      d.mass(24, 45, 24, 70, '');
      d.ted(24, 57.5, '25');
      // Bohrungsmass: Masslinie schräg durch die Mitte, Absatz nach rechts
      const k = 6 * Math.SQRT1_2;
      d.pfeilLinie([[70 - k, 45 + k], [84, 31], [104, 31]]);
      d.notiz(86, 29.5, '⌀12');
      d.s.lastElementChild!.setAttribute('fill', C.L); // Masszahl blau wie die übrigen Masse
      d.markiere(70, 39, 70, 51, true);
      d.bezug(30, 30, 'B', 'left', 8);
      d.bezug(106, 70, 'C', 'down', 6);
      d.notiz(88, 66, 'A = Unterseite');
      if (l) d.rahmenUnter(84, 32, this.soll);
    },
  },
];

// ---------- Stufe 2: Pfeil und Bezug setzen ----------
// Gleiche Bauteile wie oben, ohne Bezug und ohne Hinweislinie.
const TEILE = {
  platte: (d: Zeichnung) => platte(d),
  platte4: (d: Zeichnung) => d.teil([[40, 40], [110, 40], [110, 58], [40, 58]]),
  koax: (d: Zeichnung) => {
    d.welle([[30, 30], [80, 30], [80, 38], [120, 38], [120, 52], [80, 52], [80, 60], [30, 60]]);
    d.mitte(24, 45, 128, 45);
    d.mass(45, 30, 45, 60, '⌀40');
    d.mass(105, 38, 105, 52, '⌀20');
  },
  rundlauf: (d: Zeichnung) => {
    d.welle([[25, 28], [75, 28], [75, 34], [125, 34], [125, 52], [75, 52], [75, 58], [25, 58]]);
    d.mitte(19, 43, 131, 43);
    d.mass(38, 28, 38, 58, '⌀30');
    d.mass(115, 34, 115, 52, '⌀18');
  },
  bohrung: (d: Zeichnung) => {
    d.schnitt([[30, 38], [70, 38], [70, 64], [30, 64]]);
    d.schnitt([[90, 38], [130, 38], [130, 64], [90, 64]]);
    d.linie(70, 38, 90, 38); d.linie(70, 64, 90, 64); // Kanten der leeren Bohrung (TB S. 74)
    d.mitte(80, 33, 80, 69);
    d.hilf(70, 26, 70, 37); d.hilf(90, 26, 90, 37);
    d.mass(70, 28, 90, 28, '⌀10');
  },
  stirn: (d: Zeichnung) => {
    d.teil([[30, 28], [120, 28], [120, 58], [30, 58]]);
    d.mitte(24, 43, 132, 43);
    d.mass(45, 28, 45, 58, '⌀30');
  },
  gesamtlauf: (d: Zeichnung) => {
    d.welle([[26, 36], [50, 36], [50, 28], [98, 28], [98, 36], [122, 36], [122, 52], [98, 52], [98, 60], [50, 60], [50, 52], [26, 52]]);
    d.mitte(20, 44, 128, 44);
    d.mass(34, 36, 34, 52, '⌀20');
    d.mass(114, 36, 114, 52, '⌀20');
  },
  nut: (d: Zeichnung) => {
    d.teil([[40, 38], [70, 38], [70, 48], [90, 48], [90, 38], [120, 38], [120, 64], [40, 64]]);
    d.mitte(80, 33, 80, 70);
    d.hilf(70, 26, 70, 37); d.hilf(90, 26, 90, 37);
    d.mass(70, 28, 90, 28, '20');
    d.hilf(40, 65, 40, 82); d.hilf(120, 65, 120, 82);
    d.mass(40, 80, 120, 80, '80', { dx: -40 });
  },
};

export type OrtE = [id: string, x: number, y: number, dir: Ort['dir'], msg?: string];
const ort = ([id, x, y, dir, msg]: OrtE): Ort => ({ id, x: x * 4, y: y * 4, dir, msg });

export interface SetzenDef {
  id: string;
  stufe: Stufe;
  title: string;
  text: string;
  zeile: GtZeile[];
  rahmen: [number, number];
  /** Name eines Teils aus TEILE oder eigene Zeichenfunktion */
  teil: keyof typeof TEILE | ((d: Zeichnung) => void);
  familie?: Familie;
  src?: string;
  markiere: (d: Zeichnung) => void;
  pfeilOrte: OrtE[];
  bezugOrte: OrtE[];
  pfeil: string;
  bezug?: string;
  /** zweites Bezugsdreieck (gemeinsamer Bezug A-B) */
  bezug2?: { name: string; orte: OrtE[]; richtig: string };
  /** weitere Bezugsdreiecke (Bezugssystem A|B|C) */
  weitere?: { name: string; orte: OrtE[]; richtig: string }[];
  /** Rahmen zuerst selbst ausfüllen, dann setzen */
  kombi?: boolean;
  karte?: string;
  warum: string;
  hoehe: number;
}

/** Hinweislinie vom Rahmen zum Ort. Liegt der Ort unter dem Rahmen, startet sie unten am Rahmen. */
function leiter(g: SVGElement, fx: number, fy: number, zeilen: GtZeile[], o: Ort) {
  const x = fx * 4, y = fy * 4, w = indikatorBreite(zeilen), ym = y + 15;
  const knick = o.dir === 'left' ? o.x - 32 : o.dir === 'right' ? o.x + 32 : o.x;
  const rest: [number, number][] = o.dir === 'up' ? [[o.x, o.y]] : [[knick, o.y], [o.x, o.y]];
  if (knick <= x) hinweislinie(g, [[x, ym], [knick, ym], ...rest]);
  else if (knick >= x + w) hinweislinie(g, [[x + w, ym], [knick, ym], ...rest]);
  else hinweislinie(g, [[knick, y + zeilen.length * 30], ...rest]);
}

export function setzenAufgabe(d: SetzenDef): Task<Record<string, never>> {
  const pfeilOrte = d.pfeilOrte.map(ort);
  const name = (d.zeile[0].bezug[0] || 'A').split('-')[0];
  const bezuege = [
    ...(d.bezug ? [{ name, orte: d.bezugOrte.map(ort), richtig: d.bezug }] : []),
    ...[...(d.bezug2 ? [d.bezug2] : []), ...(d.weitere ?? [])].map((b) => ({ name: b.name, orte: b.orte.map(ort), richtig: b.richtig })),
  ];
  const vorschau = (g: SVGGElement, p: Ort | null, bs: (Ort | null)[]) => {
    if (p) leiter(g, d.rahmen[0], d.rahmen[1], d.zeile, p);
    bs.forEach((b, i) => b && bezugZeichnen(g, b.x, b.y, bezuege[i].name, b.dir, 10));
  };
  const grund = (titel: string, leer: boolean) => {
    const z_ = new Zeichnung(d.hoehe, titel);
    if (typeof d.teil === 'function') d.teil(z_);
    else TEILE[d.teil](z_);
    d.markiere(z_);
    if (leer) z_.rahmenLeer(d.rahmen[0], d.rahmen[1], d.zeile);
    else z_.rahmen(d.rahmen[0], d.rahmen[1], d.zeile);
    return z_;
  };
  const setzenText = bezuege.length
    ? `Setze den Hinweispfeil und ${bezuege.length > 1 ? 'die Bezugsdreiecke' : 'das Bezugsdreieck'}.`
    : 'Setze den Hinweispfeil.';
  const zeilenWorte = d.zeile.map(zeileWorte);
  return task({
    id: d.id,
    karte: d.karte ?? 'setzen',
    stufe: d.stufe,
    familie: d.familie ?? (d.kombi ? 'kette' : 'bild'),
    title: d.title,
    src: d.src,
    gen: () => ({}),
    text: () =>
      d.kombi
        ? `${d.text}<br>Fülle zuerst den Rahmen aus. ${setzenText}<br><span style="color:${C.V}">Orange</span> = toleriertes Element.`
        : `${d.text}<br>Der Rahmen ist schon ausgefüllt: <b>${zeileText(d.zeile[0])}</b>. ${setzenText}<br><span style="color:${C.V}">Orange</span> = toleriertes Element.`,
    asks: () => [
      ...(d.kombi ? [{ kind: 'rahmen' as const, k: '1. Rahmen ausfüllen', soll: d.zeile }] : []),
      {
        kind: 'setzen' as const,
        k: d.kombi ? '2. Hinweispfeil und Bezug setzen' : bezuege.length ? 'Hinweispfeil und Bezug setzen' : 'Hinweispfeil setzen',
        basis: () => grund(d.title, !!d.kombi).s,
        vorschau, pfeilOrte, pfeil: d.pfeil, bezuege,
        ...(d.kombi ? { fertig: (g: SVGGElement) => indikator(g, d.rahmen[0] * 4, d.rahmen[1] * 4, d.zeile) } : {}),
      },
    ],
    tipps: () => [
      ...(d.kombi ? ['Rahmen: Geht es um Form, Richtung, Ort oder Lauf? Ist das tolerierte Element eine Achse? Dann ⌀ vor den Wert.'] : []),
      'Fläche oder Achse? Bei einer Fläche zeigt der Hinweispfeil deutlich neben die Masslinie. Bei einer Achse oder Mittelebene steht er in Verlängerung der Masslinie.',
      'Für das Bezugsdreieck gilt dasselbe: Bezug ist eine Achse oder Mittelebene → Dreieck an die Masslinie. Bezug ist eine Fläche → Dreieck auf die Fläche.',
      ...(d.kombi ? zeilenWorte : []),
      d.warum,
    ],
    loesung: () => [...(d.kombi ? zeilenWorte : []), d.warum],
    loesungsbild() {
      const z_ = grund(`${d.title}: Lösung`, false);
      const g = el('g', {});
      vorschau(g, pfeilOrte.find((o) => o.id === d.pfeil) ?? null, bezuege.map((b) => b.orte.find((o) => o.id === b.richtig) ?? null));
      z_.s.append(g);
      return z_.s;
    },
  });
}

const FLAECHE_NICHT_ACHSE = 'So zeigt der Pfeil auf die Mantelfläche. Für die Achse gehört er in Verlängerung der Masslinie.';

const SETZEN_DEF: SetzenDef[] = [
  {
    id: 's1', stufe: 1, title: 'Setzen: Ebenheit der Auflage', hoehe: 70, teil: 'platte', rahmen: [88, 14],
    text: 'Die obere Auflagefläche muss eben sein.',
    zeile: [z('ebenheit', '0,03')], markiere: (d) => d.markiere(35, 40, 125, 40),
    pfeilOrte: [['seite-r', 125, 47, 'right', 'Das ist die rechte Seitenfläche.'], ['oben', 75, 40, 'up'], ['seite-l', 35, 47, 'left', 'Das ist die linke Seitenfläche.']],
    bezugOrte: [], pfeil: 'oben',
    warum: 'Der Pfeil steht senkrecht auf der tolerierten Fläche, hier oben. Ebenheit ist eine Formtoleranz: kein Bezugsdreieck.',
  },
  {
    id: 's2', stufe: 2, title: 'Setzen: Parallelität', hoehe: 80, teil: 'platte4', rahmen: [90, 16],
    text: 'Die obere Fläche muss parallel zur Unterseite A sein.',
    zeile: [z('parallelitaet', '0,04', ['A'])], markiere: (d) => d.markiere(40, 40, 110, 40),
    pfeilOrte: [['oben', 75, 40, 'up'], ['seite-r', 110, 49, 'right', 'Das ist die rechte Seitenfläche.'], ['seite-l', 40, 49, 'left', 'Das ist die linke Seitenfläche.']],
    bezugOrte: [['oben', 58, 40, 'up', 'Die obere Fläche ist das tolerierte Element. Der Bezug A ist die Unterseite.'], ['unten', 75, 58, 'down']],
    pfeil: 'oben', bezug: 'unten',
    warum: 'Pfeil auf die obere Fläche (toleriertes Element), Bezugsdreieck A auf die Unterseite. Beides sind Flächen: deutlich weg von Masslinien.',
  },
  {
    id: 's3', stufe: 2, title: 'Setzen: Koaxialität', hoehe: 82, teil: 'koax', rahmen: [56, 6],
    text: 'Die Achse des Zapfens ⌀20 muss koaxial zur Achse A des dicken Teils ⌀40 sein.',
    zeile: [z('koaxialitaet', '0,02', ['A'], { zone: '⌀' })], markiere: (d) => d.markiere(80, 45, 124, 45, true),
    pfeilOrte: [['flaeche', 94, 38, 'up', FLAECHE_NICHT_ACHSE], ['stirn', 120, 45, 'right', 'Das ist die Stirnfläche des Zapfens, nicht seine Achse.'], ['mass', 105, 38, 'up']],
    bezugOrte: [['mass', 45, 60, 'down'], ['flaeche', 64, 60, 'down', 'So wäre die Mantelfläche des dicken Teils der Bezug. Für seine Achse gehört das Dreieck an die Masslinie ⌀40.'], ['stirn', 30, 45, 'left', 'Das wäre die linke Stirnfläche.']],
    pfeil: 'mass', bezug: 'mass',
    warum: 'Toleriert ist eine Achse: Der Pfeil steht in Verlängerung der Masslinie ⌀20. Der Bezug ist auch eine Achse: Das Dreieck sitzt am Ende der Masslinie ⌀40.',
  },
  {
    id: 's4', stufe: 2, title: 'Setzen: Einfacher Lauf', hoehe: 82, teil: 'rundlauf', rahmen: [48, 6],
    text: 'Die Mantelfläche des Zapfens darf beim Drehen um die Achse A des dicken Teils höchstens 0,03 mm schlagen.',
    zeile: [z('lauf', '0,03', ['A'])], markiere: (d) => { d.markiere(75, 34, 125, 34); d.markiere(75, 52, 125, 52); },
    pfeilOrte: [['mass', 115, 34, 'up', 'In Verlängerung der Masslinie gilt der Pfeil für die Achse. Rundlauf misst die Messuhr aber auf der Mantelfläche.'], ['flaeche', 96, 34, 'up'], ['stirn', 125, 43, 'right', 'Das wäre die Stirnfläche. Dort misst man Planlauf, nicht Rundlauf.']],
    bezugOrte: [['flaeche', 58, 58, 'down', 'So wäre die Mantelfläche der Bezug. Die Drehachse als Bezug: Dreieck an die Masslinie ⌀30.'], ['stirn', 25, 43, 'left', 'Das wäre die linke Stirnfläche.'], ['mass', 38, 58, 'down']],
    pfeil: 'flaeche', bezug: 'mass',
    warum: 'Rundlauf gilt für die Fläche, die man abtastet: Pfeil auf die Mantelfläche, deutlich neben der Masslinie. Der Bezug ist die Drehachse: Dreieck an die Masslinie ⌀30.',
  },
  {
    id: 's5', stufe: 2, title: 'Setzen: Bohrung senkrecht', hoehe: 82, teil: 'bohrung', rahmen: [62, 4],
    text: 'Die Achse der Bohrung ⌀10 muss senkrecht zur Unterseite A stehen.',
    zeile: [z('rechtwinkligkeit', '0,05', ['A'], { zone: '⌀' })], markiere: (d) => d.markiere(80, 36, 80, 66, true),
    pfeilOrte: [['oben', 112, 38, 'up', 'Das ist die Oberseite der Platte, nicht die Achse der Bohrung.'], ['mass', 90, 28, 'right'], ['seite', 30, 51, 'left', 'Das ist die linke Seitenfläche der Platte.']],
    bezugOrte: [['unten', 112, 64, 'down'], ['oben', 118, 38, 'up', 'Das ist die Oberseite. Gefordert ist die Unterseite A.'], ['seite', 130, 51, 'right', 'Das ist die rechte Seitenfläche.']],
    pfeil: 'mass', bezug: 'unten',
    warum: 'Toleriert ist die Achse der Bohrung: Pfeil auf das Ende der Masslinie ⌀10. Der Bezug A ist eine Fläche, die Unterseite: Dreieck direkt darauf.',
  },
  {
    id: 's6', stufe: 2, title: 'Setzen: Symmetrie der Nut', hoehe: 96, teil: 'nut', rahmen: [104, 4],
    text: 'Die Mittelebene der Nut muss symmetrisch zur Mittelebene A der Platte liegen.',
    zeile: [z('symmetrie', '0,1', ['A'])], markiere: (d) => d.markiere(80, 34, 80, 50, true),
    pfeilOrte: [['grund', 86, 48, 'up', 'Das ist der Nutgrund, eine Fläche. Für die Mittelebene gehört der Pfeil in Verlängerung der Masslinie 20.'], ['mass', 90, 28, 'right'], ['oben', 112, 38, 'up', 'Das ist die Oberseite der Platte.']],
    bezugOrte: [['unten', 60, 64, 'down', 'So wäre die Unterseite der Bezug, nicht die Mittelebene. Für die Mittelebene gehört das Dreieck an die Masslinie 80.'], ['seite', 40, 51, 'left', 'Das wäre die linke Seitenfläche, nicht die Mittelebene.'], ['mass', 120, 80, 'down']],
    pfeil: 'mass', bezug: 'mass',
    warum: 'Mittelebenen erkennt man an der Masslinie: Pfeil in Verlängerung der Masslinie 20 (Nut), Bezugsdreieck am Ende der Masslinie 80 (Platte).',
  },
  {
    id: 's7', stufe: 3, title: 'Setzen: Gesamtlauf zu A-B', hoehe: 84, teil: 'gesamtlauf', rahmen: [26, 6],
    text: 'Die Mantelfläche des Mittelteils darf beim Drehen um die gemeinsame Achse der Lagersitze A und B höchstens 0,05 mm abweichen.',
    zeile: [z('gesamtlauf', '0,05', ['A-B'])], markiere: (d) => { d.markiere(50, 28, 98, 28); d.markiere(50, 60, 98, 60); },
    pfeilOrte: [['schulter', 50, 32, 'left', 'Das ist die Schulter am Absatz. Gesamtlauf gilt hier für die Mantelfläche.'], ['flaeche', 74, 28, 'up'], ['sitz', 110, 36, 'up', 'Das ist der Lagersitz B. Er ist Bezug, nicht toleriert.']],
    bezugOrte: [['flaeche', 44, 52, 'down', 'So wäre die Mantelfläche des Lagersitzes der Bezug. Für seine Achse gehört das Dreieck an die Masslinie ⌀20.'], ['mass', 34, 52, 'down'], ['stirn', 26, 44, 'left', 'Das wäre die linke Stirnfläche.']],
    bezug2: { name: 'B', richtig: 'mass', orte: [['mass', 114, 52, 'down'], ['mitte', 86, 60, 'down', 'Das ist der Mittelteil, also das tolerierte Element, nicht der Lagersitz B.'], ['flaeche', 104, 52, 'down', 'So wäre die Mantelfläche des Lagersitzes der Bezug. Für seine Achse gehört das Dreieck an die Masslinie ⌀20.']] },
    pfeil: 'flaeche', bezug: 'mass',
    warum: 'Pfeil auf die Mantelfläche des Mittelteils (Lauftoleranz gilt für die abgetastete Fläche). A und B sind die Achsen der Lagersitze: beide Dreiecke an die Masslinien ⌀20. Im Rahmen steht der gemeinsame Bezug A-B.',
  },
  {
    id: 's8', stufe: 3, kombi: true, title: 'Ausfüllen und setzen: Koaxialität', hoehe: 82, teil: 'koax', rahmen: [56, 6],
    text: 'Die Achse des Zapfens ⌀20 muss in einem Zylinder ⌀0,02 mm liegen. Die Achse dieses Zylinders ist die Achse A des dicken Teils ⌀40.',
    zeile: [z('koaxialitaet', '0,02', ['A'], { zone: '⌀' })], markiere: (d) => d.markiere(80, 45, 124, 45, true),
    pfeilOrte: [['mass', 105, 38, 'up'], ['flaeche', 94, 38, 'up', FLAECHE_NICHT_ACHSE], ['stirn', 120, 45, 'right', 'Das ist die Stirnfläche des Zapfens, nicht seine Achse.']],
    bezugOrte: [['flaeche', 64, 60, 'down', 'So wäre die Mantelfläche des dicken Teils der Bezug. Für seine Achse gehört das Dreieck an die Masslinie ⌀40.'], ['mass', 45, 60, 'down'], ['stirn', 30, 45, 'left', 'Das wäre die linke Stirnfläche.']],
    pfeil: 'mass', bezug: 'mass',
    warum: 'Achse zu Achse: Pfeil in Verlängerung der Masslinie ⌀20, Dreieck A an die Masslinie ⌀40. Im Rahmen steht ⌀ vor dem Wert, weil die Zone ein Zylinder ist.',
  },
  {
    id: 's9', stufe: 3, kombi: true, title: 'Ausfüllen und setzen: Stirnfläche', hoehe: 80, teil: 'stirn', rahmen: [72, 6],
    text: 'Die rechte Stirnfläche der Welle muss zwischen zwei Ebenen im Abstand 0,04 mm liegen. Die Ebenen stehen senkrecht zur Achse A der Welle.',
    zeile: [z('rechtwinkligkeit', '0,04', ['A'])], markiere: (d) => d.markiere(120, 28, 120, 58),
    pfeilOrte: [['mantel', 100, 28, 'up', 'Das ist die Mantelfläche, nicht die Stirnfläche.'], ['links', 30, 36, 'left', 'Das ist die linke Stirnfläche.'], ['stirn', 120, 36, 'right']],
    bezugOrte: [['mantel', 72, 58, 'down', 'So wäre die Mantelfläche der Bezug, nicht die Achse. Für die Achse gehört das Dreieck an die Masslinie ⌀30.'], ['mass', 45, 58, 'down'], ['links', 30, 50, 'left', 'Das wäre die linke Stirnfläche.']],
    pfeil: 'stirn', bezug: 'mass',
    warum: 'Toleriert ist eine Fläche: Pfeil direkt auf die rechte Stirnfläche, kein ⌀ im Rahmen. Der Bezug ist die Achse: Dreieck A an die Masslinie ⌀30.',
  },
];

// ---------- Stufe 4: Rahmen lesen (umgekehrt) ----------
type Frage = { k: string; opts: string[]; a: number; why?: (string | undefined)[] };
interface LesenDef { id: string; basis: string; stufe: Stufe; title: string; fragen: Frage[] }

const LESEN_DEF: LesenDef[] = [
  {
    id: 'l1', basis: 'w1', stufe: 1, title: 'Lesen: Ebenheit',
    fragen: [
      { k: 'Was ist toleriert?', opts: ['die Unterseite der Platte', 'die Oberseite der Platte', 'die rechte Seitenfläche'], a: 1,
        why: ['Der Pfeil zeigt von oben auf die Oberseite.', undefined, 'Der Pfeil zeigt nicht auf die Seitenfläche.'] },
      { k: 'Wie sieht die Toleranzzone aus?', opts: ['zwei parallele Ebenen, Abstand 0,03 mm', 'ein Zylinder ⌀0,03 mm', 'zwei Ebenen parallel zu A, Abstand 0,03 mm'], a: 0,
        why: [undefined, 'Ein Zylinder bräuchte ⌀ vor dem Wert.', 'Im Rahmen steht kein Bezug. Die Lage der Ebenen ist frei.'] },
    ],
  },
  {
    id: 'l2', basis: 'w4', stufe: 1, title: 'Lesen: Parallelität',
    fragen: [
      { k: 'Was ist toleriert?', opts: ['die Unterseite A', 'die obere Fläche', 'die linke Seitenfläche'], a: 1,
        why: ['Die Unterseite trägt das Bezugsdreieck. Sie ist der Bezug.', undefined, 'Der Pfeil zeigt nicht auf die Seitenfläche.'] },
      { k: 'Wie sieht die Toleranzzone aus?', opts: ['zwei Ebenen senkrecht zu A, Abstand 0,04 mm', 'ein Zylinder ⌀0,04 mm parallel zu A', 'zwei Ebenen parallel zu A, Abstand 0,04 mm', 'zwei Ebenen parallel zu A, Abstand 0,02 mm'], a: 2,
        why: ['Senkrecht wäre das Symbol ⊥.', 'Ohne ⌀ ist die Zone kein Zylinder.', undefined, '0,04 ist die ganze Breite der Zone, nicht ± 0,02.'] },
    ],
  },
  {
    id: 'l3', basis: 'w7', stufe: 2, title: 'Lesen: Bohrung senkrecht',
    fragen: [
      { k: 'Was ist toleriert?', opts: ['die Bohrungswand', 'die Achse der Bohrung', 'die Oberseite der Platte'], a: 1,
        why: ['Der Pfeil steht in Verlängerung der Masslinie ⌀10. Das bedeutet: Achse, nicht Wand.', undefined, 'Der Pfeil zeigt auf die Masslinie, nicht auf die Oberseite.'] },
      { k: 'Wie sieht die Toleranzzone aus?', opts: ['ein Zylinder ⌀0,05 mm senkrecht zu A', 'zwei Ebenen senkrecht zu A, Abstand 0,05 mm', 'ein Zylinder ⌀0,05 mm parallel zu A'], a: 0,
        why: [undefined, 'Das ⌀ vor dem Wert macht die Zone zu einem Zylinder.', 'Das Symbol ⊥ heisst senkrecht.'] },
    ],
  },
  {
    id: 'l4', basis: 'w9', stufe: 2, title: 'Lesen: Koaxialität',
    fragen: [
      { k: 'Was ist toleriert?', opts: ['die Mantelfläche des Zapfens', 'die Achse des dicken Teils', 'die Achse des Zapfens', 'die Stirnfläche des Zapfens'], a: 2,
        why: ['Der Pfeil steht in Verlängerung der Masslinie ⌀20. Gemeint ist die Achse.', 'Das ist der Bezug A.', undefined, 'Der Pfeil zeigt nicht auf die Stirnfläche.'] },
      { k: 'Wie sieht die Toleranzzone aus?', opts: ['zwei koaxiale Zylinder, radialer Abstand 0,02 mm', 'ein Zylinder ⌀0,02 mm um die Achse A', 'ein Zylinder ⌀0,04 mm um die Achse A'], a: 1,
        why: ['Das wäre Zylindrizität. Hier steht ⌀ vor dem Wert.', undefined, 'Der Wert im Rahmen ist schon der Durchmesser der Zone: ⌀0,02.'] },
    ],
  },
  {
    id: 'l5', basis: 'w12', stufe: 2, title: 'Lesen: Einfacher Lauf',
    fragen: [
      { k: 'Was ist toleriert?', opts: ['die Achse des Zapfens', 'die Mantelfläche des Zapfens', 'die Stirnfläche des Zapfens'], a: 1,
        why: ['Der Pfeil steht deutlich neben der Masslinie ⌀18. Gemeint ist die Fläche.', undefined, 'Der Pfeil zeigt von oben auf den Mantel, nicht auf die Stirn.'] },
      { k: 'Wie prüft man das?', opts: ['Uhr auf den Mantel, Teil um A drehen, Ausschlag ≤ 0,06 mm', 'Uhr auf den Mantel, Teil um A drehen, Ausschlag ≤ 0,03 mm', 'Uhr auf die Stirn, Teil um A drehen, Ausschlag ≤ 0,03 mm', 'Teil auf A legen, Uhr über den Mantel schieben, Ausschlag ≤ 0,03 mm'], a: 1,
        why: ['0,03 ist schon der ganze erlaubte Ausschlag der Uhr.', undefined, 'Auf der Stirnfläche misst man Planlauf.', 'Beim Lauf dreht sich das Teil um die Bezugsachse A.'] },
    ],
  },
  {
    id: 'l6', basis: 'w15', stufe: 3, title: 'Lesen: Position mit (M)',
    fragen: [
      { k: 'Was bedeutet das (M) hinter dem Wert?', opts: ['Wird die Bohrung grösser, muss die Lage genauer sein', 'Die Lage gilt nur bei der kleinsten Bohrung, sonst ist sie frei', 'Wird die Bohrung grösser, darf die Lage mehr abweichen'], a: 2,
        why: ['Umgekehrt: Eine grössere Bohrung lässt dem Bolzen mehr Platz.', 'Die Lage gilt immer. Bei grösserer Bohrung darf sie nur mehr abweichen.', undefined] },
      { k: 'Wie liegt das Teil beim Prüfen an?', opts: ['zuerst an B, dann an C, dann auf A', 'zuerst auf A, dann an B, dann an C', 'zuerst an C, dann an B, dann auf A'], a: 1,
        why: ['Die Reihenfolge im Rahmen ist A, B, C. A ist der Primärbezug.', undefined, 'Die Reihenfolge im Rahmen ist A, B, C. A ist der Primärbezug.'] },
      { k: 'Wie sieht die Toleranzzone aus?', opts: ['ein Zylinder ⌀0,1 mm um die genaue Lage', 'ein Quadrat 0,1 × 0,1 mm um die genaue Lage', 'ein Zylinder ⌀0,1 mm um die Kante B'], a: 0,
        why: [undefined, 'Das ⌀ macht die Zone rund. Ein Quadrat entsteht bei ± Massen.', 'Die genaue Lage geben die Masse im Kästchen, von B und C aus.'] },
    ],
  },
];

function lesenAufgabe(l: LesenDef): Task<Record<string, never>> {
  const b = AUFGABEN_DEF.find((d) => d.id === l.basis)!;
  return task({
    id: l.id,
    karte: 'lesen',
    stufe: l.stufe,
    familie: 'umgekehrt',
    title: l.title,
    gen: () => ({}),
    draw() {
      const z_ = new Zeichnung(b.hoehe, l.title);
      z_.ohneMarke = true;
      b.bild(z_, true);
      return z_.s;
    },
    text: () => 'Lies den Toleranzindikator in der Zeichnung. Was verlangt er?',
    asks: () => l.fragen.map((f) => ({ kind: 'choice' as const, k: f.k, opts: f.opts, a: f.a, why: f.why })),
    tipps: () => [
      'Lies den Rahmen von links nach rechts: Symbol, dann Zone und Wert, dann Bezug.',
      'Pfeil in Verlängerung der Masslinie = Achse oder Mittelebene. Pfeil neben der Masslinie = Fläche. ⌀ vor dem Wert = Zone ist ein Zylinder.',
      b.warum,
    ],
    loesung: () => [...l.fragen.map((f) => `${f.k} <b>${f.opts[f.a]}</b>.`), b.warum],
  });
}

// ---------- Stufe 5: Fehler finden ----------
// a) Rahmen falsch ausgefüllt: Zeichnung zeigt den falschen Rahmen, Elias korrigiert ihn im Dialog.
interface FehlerRahmenDef { id: string; basis: string; stufe: Stufe; title: string; falsch: GtZeile[]; warum: string }

const FEHLER_RAHMEN: FehlerRahmenDef[] = [
  { id: 'f1', basis: 'w4', stufe: 1, title: 'Fehler: Parallelität ohne Bezug', falsch: [z('parallelitaet', '0,04')],
    warum: 'Parallel wozu? Richtungstoleranzen brauchen immer einen Bezug. Hier ist es die Unterseite A.' },
  { id: 'f2', basis: 'w12', stufe: 2, title: 'Fehler: Einfacher Lauf mit ⌀', falsch: [z('lauf', '0,03', ['A'], { zone: '⌀' })],
    warum: 'Beim Rundlauf liegt die Zone in jedem Querschnitt zwischen zwei Kreisen. Der Wert ist der erlaubte Ausschlag der Messuhr, kein Durchmesser: kein ⌀.' },
  { id: 'f3', basis: 'w7', stufe: 2, title: 'Fehler: Achse ohne ⌀', falsch: [z('rechtwinkligkeit', '0,05', ['A'])],
    warum: 'Der Pfeil steht in Verlängerung der Masslinie ⌀10, toleriert ist also die Achse. Eine Achse liegt in einem Zylinder: ⌀ vor den Wert.' },
  { id: 'f4', basis: 'w14', stufe: 3, title: 'Fehler: Zeilen vertauscht', falsch: [z('ebenheit', '0,02'), z('parallelitaet', '0,05', ['A'])],
    warum: 'Im zusammengesetzten Rahmen steht die grössere Toleranz oben: Parallelität 0,05 zu A oben, Ebenheit 0,02 unten.' },
  { id: 'f5', basis: 'w9', stufe: 2, title: 'Fehler: falsches Symbol', falsch: [z('rundheit', '0,02', ['A'], { zone: '⌀' })],
    warum: 'Rundheit ist eine Formtoleranz: nie mit Bezug, nie mit ⌀. Gemeint ist die Lage einer Achse zu einer anderen Achse: Koaxialität.' },
];

function fehlerRahmenAufgabe(f: FehlerRahmenDef): Task<Record<string, never>> {
  const b = AUFGABEN_DEF.find((d) => d.id === f.basis)!;
  const bild = (titel: string, zeilen: GtZeile[], farbe: string) => {
    const z_ = new Zeichnung(b.hoehe, titel);
    // gleiche Zeichnung wie die Grundaufgabe, aber mit dem falschen Rahmen
    const rahmen = z_.rahmen.bind(z_);
    z_.rahmen = (fx, fy, _z, linien, _f) => rahmen(fx, fy, zeilen, linien, farbe);
    b.bild.call({ ...b, soll: zeilen }, z_, true);
    return z_.s;
  };
  return task({
    id: f.id,
    karte: 'fehler',
    stufe: f.stufe,
    familie: 'fehler',
    title: f.title,
    gen: () => ({}),
    draw: () => bild(f.title, f.falsch, '#c4242a'),
    text: () => `Ein Kollege hat diese Zeichnung gemacht. Der rote Rahmen ist falsch. Gemeint ist: ${b.text}<br>Korrigiere den Rahmen.`,
    asks: () => [{ kind: 'rahmen', k: 'Korrigiere den Toleranzindikator', soll: b.soll, start: f.falsch, hilfe: b.hilfe }],
    tipps: () => [
      'Vergleiche Feld für Feld: Symbol, ⌀, Wert, Modifikator, Bezug, Reihenfolge.',
      'Formtoleranzen: nie ein Bezug. Richtung, Ort, Lauf: Bezug nötig. Achse: ⌀ vor den Wert.',
      f.warum,
    ],
    loesung: () => [...b.soll.map((r, i) => (b.soll.length > 1 ? `Zeile ${i + 1}: ` : '') + zeileWorte(r)), f.warum],
    loesungsbild: () => bild(`${f.title}: Lösung`, b.soll, C.INK),
  });
}

// b) Pfeil oder Bezug am falschen Ort: Elias sagt, was falsch ist.
interface FehlerOrtDef {
  id: string; basis: string; stufe: Stufe; title: string;
  pfeil: string; bezuege: string[];
  k: string; opts: string[]; a: number; why: (string | undefined)[];
}

const FEHLER_ORT: FehlerOrtDef[] = [
  { id: 'f6', basis: 's3', stufe: 2, title: 'Fehler: Pfeil auf der Mantelfläche', pfeil: 'flaeche', bezuege: ['mass'],
    k: 'Was ist an dieser Zeichnung falsch?',
    opts: ['Das Bezugsdreieck A gehört auf die Mantelfläche', 'Der Pfeil zeigt auf die Mantelfläche statt auf die Achse', 'Vor dem Wert 0,02 darf kein ⌀ stehen'], a: 1,
    why: ['Der Bezug ist die Achse des dicken Teils. Dafür sitzt das Dreieck richtig an der Masslinie ⌀40.', undefined, 'Koaxialität toleriert eine Achse. Die Zone ist ein Zylinder: ⌀ ist richtig.'] },
  { id: 'f7', basis: 's4', stufe: 2, title: 'Fehler: Einfacher Lauf an der Masslinie', pfeil: 'mass', bezuege: ['mass'],
    k: 'Was ist an dieser Zeichnung falsch?',
    opts: ['Der Pfeil steht in Verlängerung der Masslinie, gemeint ist aber die Fläche', 'Das Bezugsdreieck A gehört auf die Stirnfläche', 'Im Rahmen fehlt ⌀ vor dem Wert 0,03'], a: 0,
    why: [undefined, 'Die Drehachse ist der Bezug. Dafür sitzt das Dreieck richtig an der Masslinie ⌀30.', 'Beim Rundlauf steht nie ⌀. Der Wert ist der Ausschlag der Messuhr.'] },
  { id: 'f8', basis: 's6', stufe: 3, title: 'Fehler: Bezug auf der Unterseite', pfeil: 'mass', bezuege: ['unten'],
    k: 'Was ist an dieser Zeichnung falsch?',
    opts: ['Der Pfeil gehört auf den Nutgrund', 'Symmetrie braucht keinen Bezug', 'Bezug A ist die Unterseite statt die Mittelebene der Platte'], a: 2,
    why: ['Toleriert ist die Mittelebene der Nut. Dafür steht der Pfeil richtig in Verlängerung der Masslinie 20.', 'Symmetrie ist eine Ortstoleranz und braucht immer einen Bezug.', undefined] },
];

function fehlerOrtAufgabe(f: FehlerOrtDef): Task<Record<string, never>> {
  const b = SETZEN_DEF.find((d) => d.id === f.basis)!;
  const t = setzenAufgabe(b);
  const ask = t.asks({})[0];
  if (ask.kind !== 'setzen') throw new Error(f.id);
  const zeichne = (titel: string, pfeil: string, bez: string[]) => {
    const s0 = ask.basis();
    s0.querySelector('title')?.replaceChildren(titel);
    const g = el('g', {});
    ask.vorschau(g, ask.pfeilOrte.find((o) => o.id === pfeil) ?? null, ask.bezuege.map((bz, i) => bz.orte.find((o) => o.id === bez[i]) ?? null));
    s0.append(g);
    return s0;
  };
  return task({
    id: f.id,
    karte: 'fehler',
    stufe: f.stufe,
    familie: 'fehler',
    title: f.title,
    gen: () => ({}),
    draw: () => zeichne(f.title, f.pfeil, f.bezuege),
    text: () => `Ein Kollege hat Pfeil und Bezug gesetzt. Gemeint ist: ${b.text} Der Rahmen selbst stimmt.`,
    asks: () => [{ kind: 'choice', k: f.k, opts: f.opts, a: f.a, why: f.why }],
    tipps: () => [
      'Prüfe zuerst den Pfeil: Achse oder Fläche? Dann das Dreieck: Achse oder Fläche?',
      'In Verlängerung der Masslinie = Achse oder Mittelebene. Deutlich daneben = Fläche.',
      b.warum,
    ],
    loesung: () => [`Falsch ist: <b>${f.opts[f.a]}</b>.`, b.warum],
    loesungsbild: () => zeichne(`${f.title}: Lösung`, b.pfeil, [b.bezug ?? '', b.bezug2?.richtig ?? ''].filter(Boolean)),
  });
}

// ---------- Stufe 6: Prüfen mit der Messuhr ----------
export const hs = (n: number) => (n === 0 ? '0,00' : `${n > 0 ? '+' : '−'}0,${String(Math.abs(n)).padStart(2, '0')}`);
export const mmTxt = (n: number) => `0,${String(n).padStart(2, '0')}`;
export const zufall = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
/** Messwerte in Hundertstel mm: erster Wert 0 (Uhr genullt), Spannweite genau `spann`. */
function messreihe(n: number, spann: number): number[] {
  const lo = -zufall(0, spann);
  const w = [0];
  for (let i = 1; i < n; i++) w.push(zufall(lo, lo + spann));
  // Spannweite erzwingen: ein Wert unten, einer oben
  const i1 = zufall(1, n - 1);
  let i2 = zufall(1, n - 1);
  if (i2 === i1) i2 = i1 === n - 1 ? 1 : i1 + 1;
  w[i1] = lo; w[i2] = lo + spann;
  if (lo === 0) w[i1] = 0;
  return w;
}
export const tabelle = (kopf: (string | number)[], zeilen: (string | number)[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
export const urteilOpts = ['Gut: innerhalb der Toleranz', 'Ausschuss: über der Toleranz', 'Nacharbeit: genau an der Grenze', 'Gut: knapp über der Toleranz'];
const urteilWhy = (gut: boolean, spann: number, tol: number) => [
  gut ? undefined : `${mmTxt(spann)} mm ist grösser als ${mmTxt(tol)} mm.`,
  gut ? `${mmTxt(spann)} mm ist nicht grösser als ${mmTxt(tol)} mm.` : undefined,
  'Genau an der Grenze ist noch gut. Die Toleranz gilt einschliesslich.',
  'Auch knapp über der Toleranz ist Ausschuss. Die Grenze gilt genau.',
];

interface PParallel { w: number[]; tol: number }
const m1 = task<PParallel>({
  id: 'm1', karte: 'pruefen', stufe: 2, familie: 'bild', title: 'Prüfen: Parallelität',
  gen() {
    const tol = pick([4, 5, 6]);
    const spann = Math.random() < 0.6 ? zufall(tol - 3, tol) : zufall(tol + 1, tol + 3);
    return { w: messreihe(5, spann), tol };
  },
  draw(p) {
    const d = new Zeichnung(100, 'Prüfen: Parallelität');
    d.messtisch(20, 140, 78, 'Messtisch = Bezug A');
    d.teil([[30, 62], [110, 62], [110, 78], [30, 78]]);
    [38, 54, 70, 86, 102].forEach((x, i) => d.stelle(x, 70, i + 1));
    const imax = p.w.indexOf(Math.max(...p.w));
    d.messuhr([38, 54, 70, 86, 102][imax], 62, Math.max(...p.w) / 100, 78, 126);
    d.rahmen(4, 2, [z('parallelitaet', mmTxt(p.tol), ['A'])]);
    return d.s;
  },
  text: (p) =>
    `Die Platte liegt mit der Unterseite A auf dem Messtisch. Die Messuhr steht auf Stelle 1 auf 0. Dann fährst du über die ganze Oberseite. Gefordert: Parallelität ${mmTxt(p.tol)} mm zu A.` +
    tabelle(['Stelle', 'Anzeige in mm'], p.w.map((x, i) => [i + 1, hs(x)])),
  asks(p) {
    const spann = Math.max(...p.w) - Math.min(...p.w), gut = spann <= p.tol;
    return [
      { k: 'Parallelitätsabweichung', unit: 'mm', v: spann / 100 },
      { kind: 'choice', k: 'Ist die Platte gut?', opts: urteilOpts, a: gut ? 0 : 1, why: urteilWhy(gut, spann, p.tol) },
    ];
  },
  tipps: (p) => [
    'Die Abweichung ist der Unterschied zwischen dem grössten und dem kleinsten Wert der Uhr.',
    `Grösster Wert ${hs(Math.max(...p.w))}, kleinster Wert ${hs(Math.min(...p.w))}.`,
    `${hs(Math.max(...p.w))} − (${hs(Math.min(...p.w))}) = ${mmTxt(Math.max(...p.w) - Math.min(...p.w))} mm`,
  ],
  loesung: (p) => {
    const mx = Math.max(...p.w), mn = Math.min(...p.w), sp = mx - mn;
    return [
      `Grösster Wert: ${hs(mx)} mm. Kleinster Wert: ${hs(mn)} mm.`,
      `Abweichung = grösster − kleinster Wert = ${mmTxt(sp)} mm.`,
      sp <= p.tol ? `${mmTxt(sp)} mm ≤ ${mmTxt(p.tol)} mm: Die Platte ist gut.` : `${mmTxt(sp)} mm > ${mmTxt(p.tol)} mm: Die Platte ist Ausschuss.`,
      'Das Vorzeichen spielt keine Rolle. Es zählt nur die Spannweite der Anzeige.',
    ];
  },
});

const m2 = task<Record<string, never>>({
  id: 'm2', karte: 'pruefen', stufe: 3, familie: 'begruenden', title: 'Prüfen: Parallelität oder Ebenheit?',
  gen: () => ({}),
  draw() {
    const d = new Zeichnung(100, 'Parallelität oder Ebenheit');
    d.messtisch(20, 140, 78, 'Messtisch = Bezug A');
    d.teil([[30, 62], [110, 62], [110, 78], [30, 78]]);
    d.messuhr(70, 62, 0.04, 78, 126);
    return d.s;
  },
  text: () =>
    'Eine Platte liegt mit der Unterseite A auf dem Messtisch. Du fährst mit der Messuhr über die ganze Oberseite. Die Anzeige schwankt um 0,04 mm (grösster minus kleinster Wert).',
  asks: () => [{
    kind: 'choice', k: 'Was weisst du jetzt sicher über die Oberseite?',
    opts: [
      'Ebenheit genau 0,04 mm, Parallelität unbekannt',
      'Parallelität 0,04 mm, Ebenheit höchstens 0,04 mm',
      'Parallelität 0,02 mm, weil man ± rechnet',
      'Parallelität und Ebenheit genau 0,04 mm',
    ],
    a: 1,
    why: [
      'Die Uhr misst den Abstand zum Tisch, also zu A. Das ist Parallelität.',
      undefined,
      'Die Toleranzzone ist die ganze Breite, nicht ± die Hälfte.',
      'Eine schiefe, aber ganz ebene Platte zeigt auch 0,04 mm. Die Ebenheit kann also kleiner sein.',
    ],
  }],
  tipps: () => [
    'Wovon misst die Uhr den Abstand? Vom Messtisch, also von A.',
    'Eine Platte kann ganz eben, aber schief sein. Was zeigt die Uhr dann?',
    'Parallelität enthält die Ebenheit: Ist die Fläche parallel in 0,04 mm, ist sie auch eben in 0,04 mm. Umgekehrt nicht.',
  ],
  loesung: () => [
    'Die Uhr misst den Abstand der Oberseite zum Tisch (Bezug A). Die Spannweite ist die Parallelitätsabweichung: 0,04 mm.',
    'Ebenheit ist eine Formtoleranz ohne Bezug. Eine schiefe, aber ebene Fläche hat Ebenheit 0 und trotzdem Parallelität 0,04.',
    'Darum: Ebenheit ≤ Parallelität. Für eine echte Ebenheitsmessung muss man die Schräge herausrechnen oder das Teil ausrichten.',
  ],
});

interface PRund { w: number[]; tol: number }
const m3 = task<PRund>({
  id: 'm3', karte: 'pruefen', stufe: 2, familie: 'bild', title: 'Prüfen: Rundlauf',
  gen() {
    const tol = pick([2, 3, 4]);
    const spann = Math.random() < 0.6 ? zufall(Math.max(1, tol - 2), tol) : zufall(tol + 1, tol + 2);
    return { w: messreihe(8, spann), tol };
  },
  draw(p) {
    const d = new Zeichnung(104, 'Prüfen: Rundlauf');
    d.messtisch(10, 150, 84);
    TEILE.rundlauf(d);
    d.prisma(30, 50, 58, 84);
    d.messuhr(100, 34, Math.max(...p.w) / 100, 84, 140);
    d.notiz(56, 72, 'Teil drehen ↻');
    d.rahmen(4, 4, [z('lauf', mmTxt(p.tol), ['A'])]);
    return d.s;
  },
  text: (p) =>
    `Die Welle liegt mit dem dicken Teil (Achse A) im Prisma. Die Uhr steht auf dem Zapfen. Du drehst die Welle einmal ganz. Die Uhr wird bei 0° auf 0 gestellt. Gefordert: Rundlauf ${mmTxt(p.tol)} mm zu A.` +
    tabelle(['Winkel', 'Anzeige in mm'], p.w.map((x, i) => [`${i * 45}°`, hs(x)])),
  asks(p) {
    const spann = Math.max(...p.w) - Math.min(...p.w), gut = spann <= p.tol;
    return [
      { k: 'Rundlaufabweichung', unit: 'mm', v: spann / 100 },
      { kind: 'choice', k: 'Ist die Welle gut?', opts: urteilOpts, a: gut ? 0 : 1, why: urteilWhy(gut, spann, p.tol) },
    ];
  },
  tipps: (p) => [
    'Rundlauf = grösster minus kleinster Ausschlag während einer Umdrehung.',
    `Grösster Wert ${hs(Math.max(...p.w))}, kleinster Wert ${hs(Math.min(...p.w))}.`,
    `${hs(Math.max(...p.w))} − (${hs(Math.min(...p.w))}) = ${mmTxt(Math.max(...p.w) - Math.min(...p.w))} mm`,
  ],
  loesung: (p) => {
    const sp = Math.max(...p.w) - Math.min(...p.w);
    return [
      `Spannweite in einer Umdrehung: ${hs(Math.max(...p.w))} − (${hs(Math.min(...p.w))}) = ${mmTxt(sp)} mm.`,
      sp <= p.tol ? `${mmTxt(sp)} mm ≤ ${mmTxt(p.tol)} mm: gut.` : `${mmTxt(sp)} mm > ${mmTxt(p.tol)} mm: Ausschuss.`,
      'Die Uhr misst Rundheit und Lage zur Achse A zusammen. Darum ist Rundlauf eine gute Prüfung für drehende Teile.',
    ];
  },
});

interface PGesamt { w: number[][]; tol: number }
const m4 = task<PGesamt>({
  id: 'm4', karte: 'pruefen', stufe: 3, familie: 'kette', title: 'Prüfen: Rundlauf oder Gesamtlauf?',
  gen() {
    const tol = pick([5, 6]);
    // drei Stellen, je eine Umdrehung; die Stellen sind gegeneinander verschoben (Welle leicht konisch)
    const w = [0, 1, 2].map((i) => {
      const r = messreihe(4, zufall(1, 3));
      const off = i === 0 ? 0 : zufall(-2, 3) * i;
      return r.map((x) => x + off);
    });
    return { w, tol };
  },
  draw() {
    const d = new Zeichnung(104, 'Prüfen: Gesamtlauf');
    d.messtisch(10, 150, 84);
    TEILE.gesamtlauf(d);
    d.prisma(28, 44, 52, 84);
    d.prisma(104, 120, 52, 84);
    [58, 74, 90].forEach((x, i) => d.stelle(x, 66, i + 1));
    d.messuhr(74, 28.6, 0.02, 84, 138);
    d.notiz(56, 78, 'Teil drehen ↻');
    return d.s;
  },
  text: (p) =>
    `Die Welle liegt mit den Lagersitzen A und B in zwei Prismen. Du misst an drei Stellen des Mittelteils, an jeder Stelle eine ganze Umdrehung. Die Uhr bleibt dabei auf derselben Nullstellung.` +
    tabelle(['Stelle', '0°', '90°', '180°', '270°'], p.w.map((r, i) => [i + 1, ...r.map(hs)])),
  asks(p) {
    const rund = Math.max(...p.w.map((r) => Math.max(...r) - Math.min(...r)));
    const alle = p.w.flat();
    const ges = Math.max(...alle) - Math.min(...alle);
    return [
      { k: 'a) Rundlauf (grösster Wert einer Stelle)', unit: 'mm', v: rund / 100 },
      { k: 'b) Gesamtlauf (alle Stellen zusammen)', unit: 'mm', v: ges / 100 },
      {
        kind: 'choice', k: `c) Die Zeichnung verlangt Gesamtlauf ${mmTxt(p.tol)} A-B. Ist die Welle gut?`, opts: urteilOpts,
        a: ges <= p.tol ? 0 : 1, why: urteilWhy(ges <= p.tol, ges, p.tol),
      },
    ];
  },
  tipps: () => [
    'Rundlauf: an jeder Stelle einzeln grösster minus kleinster Wert. Dann den grössten dieser drei nehmen.',
    'Gesamtlauf: alle zwölf Werte zusammen. Grösster minus kleinster Wert über die ganze Länge.',
    'Gesamtlauf ist immer mindestens so gross wie der Rundlauf. Er merkt auch, wenn die Welle konisch oder krumm ist.',
  ],
  loesung: (p) => {
    const sp = p.w.map((r) => Math.max(...r) - Math.min(...r));
    const alle = p.w.flat();
    const ges = Math.max(...alle) - Math.min(...alle);
    return [
      `Spannweite pro Stelle: ${sp.map((x, i) => `Stelle ${i + 1}: ${mmTxt(x)}`).join(', ')} mm. Rundlauf = grösster davon = ${mmTxt(Math.max(...sp))} mm.`,
      `Alle Werte: grösster ${hs(Math.max(...alle))}, kleinster ${hs(Math.min(...alle))}. Gesamtlauf = ${mmTxt(ges)} mm.`,
      ges <= p.tol ? `${mmTxt(ges)} mm ≤ ${mmTxt(p.tol)} mm: gut.` : `${mmTxt(ges)} mm > ${mmTxt(p.tol)} mm: Ausschuss, auch wenn jede Stelle für sich gut rund läuft.`,
    ];
  },
});

// ---------- Stufe 7: Baukasten (Zufall) ----------
// Bauteil und Anforderung aus den Grundaufgaben, aber mit zufälligem Wert und Bezugsbuchstaben.
const BAUKASTEN_BASIS = ['w1', 'w2', 'w4', 'w5', 'w6', 'w7', 'w8', 'w9', 'w11', 'w12'];
const WERTE = ['0,01', '0,02', '0,03', '0,05', '0,06', '0,08', '0,1', '0,15', '0,2'];
const BUCHSTABEN = ['A', 'B', 'C', 'D', 'E', 'F'];

interface PBau { basis: string; wert: string; b: string; fehler?: GtZeile[]; art?: string }

/** Grundaufgabe mit neuem Wert und Buchstaben */
function variante(p: PBau) {
  const b = AUFGABEN_DEF.find((d) => d.id === p.basis)!;
  const alt = b.soll[0];
  const soll: GtZeile[] = [{ ...alt, wert: p.wert, mod: [...alt.mod], bezug: alt.bezug.map((x) => (x ? p.b : '')) as GtZeile['bezug'] }];
  const text = b.text.split(alt.wert).join(p.wert).replace(/\bA\b/g, p.b);
  const bild = (titel: string, zeilen: GtZeile[] | null, farbe: string = C.INK) => {
    const z_ = new Zeichnung(b.hoehe, titel);
    z_.umbenennen = { A: p.b };
    const rahmen = z_.rahmen.bind(z_);
    z_.rahmen = (fx, fy, _z, linien) => rahmen(fx, fy, zeilen ?? soll, linien, farbe);
    b.bild.call({ ...b, soll }, z_, zeilen !== null);
    return z_.s;
  };
  const warum = b.warum.replace(/\bA\b/g, p.b); // Bezugsbuchstabe ist zufällig
  return { b, soll, text, bild, warum };
}

const z1 = task<PBau>({
  id: 'z1', karte: 'baukasten', stufe: 2, familie: 'bild', title: 'Baukasten: Rahmen ausfüllen',
  gen: () => ({ basis: pick(BAUKASTEN_BASIS), wert: pick(WERTE), b: pick(BUCHSTABEN) }),
  draw: (p) => variante(p).bild('Baukasten', null),
  text: (p) => {
    const v = variante(p);
    return `${v.text}<br><span style="color:${C.V}">Orange</span> = ${v.b.element}. Mit «Neue Zahlen» kommt ein anderes Teil.`;
  },
  asks: (p) => {
    const v = variante(p);
    return [{ kind: 'rahmen', k: 'Fülle den Toleranzindikator aus', soll: v.soll, hilfe: v.b.hilfe }];
  },
  tipps: (p) => {
    const v = variante(p);
    return [
      'Form, Richtung, Ort oder Lauf? Formtoleranzen haben nie einen Bezug.',
      'Achse oder Mittelebene toleriert? Achse → ⌀ vor dem Wert. Fläche oder Mittelebene → kein ⌀.',
      zeileWorte(v.soll[0]),
    ];
  },
  loesung: (p) => {
    const v = variante(p);
    return [zeileWorte(v.soll[0]), v.warum];
  },
  loesungsbild: (p) => variante(p).bild('Baukasten: Lösung', variante(p).soll),
});

/** Ein Feld falsch machen. Gibt die falsche Zeile und eine kurze Beschreibung zurück. */
function verfaelschen(r: GtZeile, b: string): { z: GtZeile; art: string } {
  const NACHBARN: Record<string, SymId[]> = {
    form: ['geradheit', 'ebenheit', 'rundheit', 'zylinderform'],
    richtung: ['parallelitaet', 'rechtwinkligkeit', 'neigung'],
    ort: ['position', 'koaxialitaet', 'symmetrie'],
    lauf: ['lauf', 'gesamtlauf'],
    profil: ['linienprofil', 'flaechenprofil'],
  };
  const k = { ...r, mod: [...r.mod], bezug: [...r.bezug] as GtZeile['bezug'] };
  const arten = ['zone', 'bezug', 'symbol', 'wert'];
  const art = pick(arten);
  if (art === 'zone') k.zone = r.zone ? '' : '⌀';
  else if (art === 'bezug') k.bezug = r.bezug[0] ? ['', '', ''] : [b, '', ''];
  else if (art === 'symbol' && r.sym) {
    const n = NACHBARN[SYMBOLE[r.sym].art].filter((x) => x !== r.sym);
    k.sym = pick(n);
  } else {
    // typischer Denkfehler: halber Wert («±»)
    const w = parseFloat(r.wert.replace(',', '.')) / 2;
    k.wert = String(Math.round(w * 1000) / 1000).replace('.', ',');
  }
  return { z: k, art };
}

const z2 = task<PBau>({
  id: 'z2', karte: 'baukasten', stufe: 3, familie: 'fehler', title: 'Baukasten: Fehler finden',
  gen() {
    const p: PBau = { basis: pick(BAUKASTEN_BASIS), wert: pick(WERTE.filter((w) => w !== '0,01')), b: pick(BUCHSTABEN) };
    const v = variante(p);
    const f = verfaelschen(v.soll[0], p.b);
    return { ...p, fehler: [f.z], art: f.art };
  },
  draw: (p) => variante(p).bild('Baukasten: Fehler', p.fehler!, '#c4242a'),
  text: (p) => `Ein Kollege hat diese Zeichnung gemacht. Der rote Rahmen ist falsch. Gemeint ist: ${variante(p).text}<br>Korrigiere den Rahmen.`,
  asks: (p) => {
    const v = variante(p);
    return [{ kind: 'rahmen', k: 'Korrigiere den Toleranzindikator', soll: v.soll, start: p.fehler, hilfe: v.b.hilfe }];
  },
  tipps: (p) => [
    'Vergleiche Feld für Feld: Symbol, ⌀, Wert, Bezug.',
    'Der Wert im Rahmen ist die ganze Breite der Zone, nie ± die Hälfte.',
    zeileWorte(variante(p).soll[0]),
  ],
  loesung: (p) => {
    const v = variante(p);
    const was: Record<string, string> = {
      zone: 'Das ⌀ war falsch (zu viel oder zu wenig).',
      bezug: 'Der Bezug war falsch (zu viel oder fehlend).',
      symbol: 'Das Symbol war falsch.',
      wert: 'Der Wert war halbiert. Im Rahmen steht die ganze Breite der Zone.',
    };
    return [was[p.art ?? 'wert'], zeileWorte(v.soll[0]), v.warum];
  },
  loesungsbild: (p) => variante(p).bild('Baukasten: Lösung', variante(p).soll),
});

export const AUFGABEN: Task[] = [
  ...AUFGABEN_DEF.map(rahmenAufgabe),
  ...SETZEN_DEF.map(setzenAufgabe),
  ...LESEN_DEF.map(lesenAufgabe),
  ...FEHLER_RAHMEN.map(fehlerRahmenAufgabe),
  ...FEHLER_ORT.map(fehlerOrtAufgabe),
  m1, m2, m3, m4,
  z1, z2,
] as Task[];

