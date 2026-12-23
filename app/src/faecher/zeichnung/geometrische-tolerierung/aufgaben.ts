// Kapitel «Geometrische Tolerierung» (umgezogen aus dem alten Trainer, Kap. 10 «Form und Lage: Grundlagen»).
// Alt k10a–k10g, k10k–k10n. Die Rahmen-Aufgaben k10h–k10w stehen schon in der GPS-Werkstatt (w1–w15, s1–s9).
// Messwerte in Hundertstel mm (ganze Zahlen), damit Anzeige und Rechnung genau gleich sind.
import { task, type ChoiceAsk, type Fehler, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { ARTEN, SYMBOLE, type Art, type SymId } from '../../../core/gps';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { hs, tabelle, urteilOpts, zufall } from '../gps-werkstatt/aufgaben';
import * as B from './bilder';
import { geradheitDiagramm } from './pruefbilder';
import { minimumZone } from './pruefung';

/** Toleranz in Hundertstel → Text in mm, z. B. 40 → «0,4» */
const tt = (h: number) => fmt(h / 100);
/** Fünf neue Reihenfolgen für bis zu 5 Teilfragen */
const reihen5 = () => [0, 1, 2, 3, 4].map(() => mische(5));

/** n Messwerte von lo bis lo + spann. Kleinster und grösster Wert kommen sicher vor. */
function reihe(n: number, spann: number, lo: number): number[] {
  const w = Array.from({ length: n }, () => zufall(lo, lo + spann));
  const i1 = zufall(0, n - 1);
  let i2 = zufall(0, n - 1);
  if (i2 === i1) i2 = (i1 + 1) % n;
  w[i1] = lo;
  w[i2] = lo + spann;
  return w;
}
const spann = (w: number[]) => Math.max(...w) - Math.min(...w);

/** Urteil gut / Ausschuss mit Erklärung pro falscher Antwort. */
function urteil(k: string, abw: number, tol: number): ChoiceAsk {
  const gut = abw <= tol;
  return {
    kind: 'choice', k, opts: urteilOpts, a: gut ? 0 : 1,
    why: [
      gut ? undefined : `${tt(abw)} mm ist grösser als ${tt(tol)} mm.`,
      gut ? `${tt(abw)} mm ist nicht grösser als ${tt(tol)} mm.` : undefined,
      abw === tol ? 'Genau an der Grenze ist noch gut. Die Toleranz gilt einschliesslich.' : `Die Abweichung ist ${tt(abw)} mm, nicht genau ${tt(tol)} mm. Und an der Grenze wäre das Teil noch gut.`,
      'Auch knapp über der Toleranz ist Ausschuss. Die Grenze gilt genau.',
    ],
  };
}

const urteilSatz = (abw: number, tol: number) =>
  abw <= tol ? `${tt(abw)} mm ≤ ${tt(tol)} mm: gut.` : `${tt(abw)} mm > ${tt(tol)} mm: Ausschuss.`;

// ---------- Karte «arten»: Gruppen und Symbole ----------
const GRUPPE: Record<Art, string> = { form: 'Form', profil: 'Profil', richtung: 'Richtung', ort: 'Ort', lauf: 'Lauf' };
const ZWOELF: SymId[] = ['geradheit', 'ebenheit', 'rundheit', 'zylinderform', 'parallelitaet', 'rechtwinkligkeit', 'neigung', 'position', 'koaxialitaet', 'symmetrie', 'lauf', 'gesamtlauf'];
const VIER: Art[] = ['form', 'richtung', 'ort', 'lauf'];
const GRUND: Record<Art, string> = {
  form: 'Formtoleranzen begrenzen nur die Form eines Elements, ohne Bezug.',
  profil: '',
  richtung: 'Richtungstoleranzen legen den Winkel zum Bezug fest.',
  ort: 'Ortstoleranzen legen den Ort zum Bezug fest.',
  lauf: 'Lauftoleranzen prüft man beim Drehen um eine Bezugsachse.',
};

/** Frage «Zu welcher Gruppe gehört X?» */
function gruppeFrage(k: string, o: number[], s: SymId): ChoiceAsk {
  const art = SYMBOLE[s].art;
  return wahl(k, o, GRUPPE[art], VIER.filter((a) => a !== art).map((a) => [GRUPPE[a], `${SYMBOLE[s].n} ist eine ${ARTEN[art]}. ${GRUND[art]}`] as [string, string]));
}

interface PArten { o: number[][]; s1: SymId; s2: SymId; f: SymId; fx: SymId[] }
const t1 = task<PArten>({
  id: 't1', karte: 'arten', stufe: 1, familie: 'begruenden', title: 'Form, Richtung, Ort oder Lauf?',
  gen() {
    const [s1, s2] = mische(8).slice(0, 2).map((i) => ZWOELF[4 + i]);
    const f = pick(ZWOELF.slice(0, 4));
    // Position kann auch ohne Bezug stehen: nicht als «braucht immer einen Bezug» anbieten
    const fx = mische(7).slice(0, 3).map((i) => ZWOELF.filter((s) => SYMBOLE[s].art !== 'form' && s !== 'position')[i]);
    return { o: reihen5(), s1, s2, f, fx };
  },
  draw: () => B.symbolTafel(),
  text: () =>
    'Form- und Lagetoleranzen heissen zusammen <b>geometrische Toleranzen</b>. Es gibt vier Gruppen: Form, Richtung, Ort und Lauf. Das Bild zeigt die zwölf Symbole, die du kennen musst.',
  asks: (p) => [
    wahl('a) Welche Gruppe begrenzt die Form eines einzelnen Elements ohne Bezug?', p.o[0], 'Formtoleranzen', [
      ['Richtungstoleranzen', 'Richtungstoleranzen brauchen immer einen Bezug. Sie legen einen Winkel fest.'],
      ['Ortstoleranzen', 'Ortstoleranzen legen den Ort zu einem Bezug fest.'],
      ['Lauftoleranzen', 'Lauftoleranzen brauchen eine Bezugsachse, um die das Teil dreht.'],
    ]),
    gruppeFrage(`b) Zu welcher Gruppe gehört «${SYMBOLE[p.s1].n}»?`, p.o[1], p.s1),
    gruppeFrage(`c) Zu welcher Gruppe gehört «${SYMBOLE[p.s2].n}»?`, p.o[2], p.s2),
    wahl('d) Welche dieser Toleranzen hat nie einen Bezug?', p.o[3], SYMBOLE[p.f].n, p.fx.map((s) => [SYMBOLE[s].n, `${SYMBOLE[s].n} ist eine ${ARTEN[SYMBOLE[s].art]}. Sie braucht immer einen Bezug.`] as [string, string])),
    wahl('e) Ein Stab hält alle Masstoleranzen ein, ist aber gebogen. Was fehlt in der Zeichnung?', p.o[4], 'eine Geradheitstoleranz', [
      ['eine engere Masstoleranz', 'Ein gleichmässig dicker, aber gebogener Stab hält auch eine enge Masstoleranz ein. Das Zweipunktmass merkt die Krümmung nicht.'],
      ['eine Rauheitsangabe', 'Die Rauheit beschreibt die Oberfläche im Kleinen, nicht die Form des ganzen Stabes.'],
      ['ein zusätzlicher Bezug', 'Ein Bezug allein toleriert nichts. Es braucht eine Toleranz, die die Krümmung begrenzt.'],
    ]),
  ],
  tipps: () => [
    'Form: Geradheit, Ebenheit, Rundheit, Zylindrizität. Richtung: Parallelität, Rechtwinkligkeit, Neigungswinkel (auch Neigung).',
    'Ort: Position, Koaxialität, Symmetrie. Lauf: Einfacher Lauf (auch Rund- oder Planlauf), Gesamtlauf.',
    'Formtoleranzen haben nie einen Bezug. Richtung, Ort (ausser Position) und Lauf haben immer einen Bezug.',
  ],
  loesung: (p) => [
    'a) Formtoleranzen: Sie brauchen nie einen Bezug.',
    `b) ${SYMBOLE[p.s1].n}: ${ARTEN[SYMBOLE[p.s1].art]}. c) ${SYMBOLE[p.s2].n}: ${ARTEN[SYMBOLE[p.s2].art]}.`,
    `d) ${SYMBOLE[p.f].n} ist eine Formtoleranz. Die anderen sind Richtungs-, Orts- oder Lauftoleranzen mit Bezug.`,
    'e) Masstoleranzen prüfen nur örtliche Masse (Zweipunktmass). Erst eine Geradheitstoleranz verbietet die Krümmung (Grundsatz der Unabhängigkeit).',
  ],
});

interface PLesen { w: number; o: number[][] }
const t2 = task<PLesen>({
  id: 't2', karte: 'arten', stufe: 1, familie: 'bild', title: 'Was steht im Toleranzrahmen?',
  gen: () => ({ w: pick([2, 4, 5, 8]), o: reihen5() }),
  draw: (p) => B.winkelRahmen(tt(p.w)),
  text: () => 'Lies den Toleranzrahmen am Winkelstück. <span class="cV">Orange</span> = toleriertes Element.',
  asks: (p) => [
    wahl('a) Welche Eigenschaft ist toleriert?', p.o[0], 'Rechtwinkligkeit', [
      ['Parallelität', 'Parallelität hat zwei schräge Striche (∥). Hier steht ⊥.'],
      ['Neigungswinkel', 'Neigungswinkel hat einen schrägen Strich auf einer Linie. Hier steht ⊥.'],
      ['Ebenheit', 'Ebenheit ist ein schiefes Viereck und hätte keinen Bezug.'],
    ]),
    { k: 'b) Breite der Toleranzzone', unit: 'mm', v: p.w / 100 },
    wahl('c) Was bedeutet A?', p.o[2], 'den Bezug: die Unterseite', [
      ['die Ansicht A der Zeichnung', 'Eine Ansicht steht nie im Toleranzrahmen.'],
      ['die Toleranzklasse A', 'Toleranzklassen stehen beim Mass oder im Schriftfeld, nicht im Rahmen.'],
      ['die Fläche mit dem Pfeil', 'Der Pfeil zeigt auf das tolerierte Element. A ist die Fläche mit dem Dreieck.'],
    ]),
    wahl('d) Wie sieht die Toleranzzone aus?', p.o[3], `zwei Ebenen im Abstand ${tt(p.w)}, senkrecht zu A`, [
      [`zwei Ebenen im Abstand ${tt(p.w)}, parallel zu A`, 'Das wäre Parallelität. ⊥ heisst senkrecht.'],
      [`ein Zylinder mit ⌀${tt(p.w)}, senkrecht zu A`, 'Im Rahmen steht kein ⌀. Toleriert ist eine Fläche, nicht eine Achse.'],
      [`zwei Ebenen je ${tt(p.w)} neben der Fläche`, `Der Wert ist die ganze Breite der Zone. Also total ${tt(p.w)}, nicht je ${tt(p.w)} auf jeder Seite.`],
    ]),
  ],
  fehler: (p) => [{ ask: 1, v: p.w / 200, msg: 'Der Wert im Rahmen ist schon die ganze Breite der Zone. Nicht halbieren.' }],
  tipps: () => [
    'Ein Rahmen hat drei Felder: Symbol, Toleranzwert, Bezug.',
    'Der Toleranzwert ist die ganze Breite der Zone in mm. Ein ⌀ davor heisst: Zone ist ein Zylinder.',
    'Das Dreieck mit dem Kästchen A markiert die Bezugsfläche. Der Pfeil zeigt auf die tolerierte Fläche.',
  ],
  loesung: (p) => [
    `Symbol ⊥ = Rechtwinkligkeit (Richtungstoleranz). Zone: ${tt(p.w)} mm.`,
    'A ist der Bezug: die Unterseite mit dem Bezugsdreieck.',
    `Die senkrechte Fläche muss zwischen zwei Ebenen im Abstand ${tt(p.w)} mm liegen. Die Ebenen stehen senkrecht zu A. Kein ⌀, weil eine Fläche toleriert ist.`,
  ],
});

// ---------- Karte «pruefen»: Stichprobe mit der Messuhr ----------
interface PPruef { tol: number; teile: number[][]; k: number }

/** Spannweiten für mehrere Teile: mindestens eines gut und eines Ausschuss, gemischt. */
function spannen(n: number, tol: number, gutVon: number, schlechtBis: number): number[] {
  const s = [zufall(gutVon, tol), zufall(tol + 1, schlechtBis)];
  while (s.length < n) s.push(Math.random() < 0.5 ? zufall(gutVon, tol) : zufall(tol + 1, schlechtBis));
  return mische(n).map((i) => s[i]);
}

/** Teile erzeugen. Teil k (für die Rechenfrage) startet sicher nicht bei 0. */
function teileGen(n: number, stellen: number, tol: number, gutVon: number, schlechtBis: number, loMin: number, loMax: number): PPruef {
  const sp = spannen(n, tol, gutVon, schlechtBis);
  const k = zufall(0, n - 1);
  const teile = sp.map((s, i) => {
    let lo = zufall(Math.max(loMin, -s), loMax);
    if (i === k) while (lo === 0) lo = zufall(Math.max(loMin, -s), loMax);
    return reihe(stellen, s, lo);
  });
  return { tol, teile, k };
}

interface PruefDef {
  id: string;
  title: string;
  stufe: 1 | 2 | 3;
  gen(): PPruef;
  draw(p: PPruef): SVGSVGElement;
  text(p: PPruef): string;
  stellen: string[];
  /** Was wird geprüft, z. B. «Rechtwinkligkeitsabweichung» */
  was: string;
  zusatz: string;
}

function pruefAufgabe(d: PruefDef): Task<PPruef> {
  return task<PPruef>({
    id: d.id, karte: 'pruefen', stufe: d.stufe, familie: 'bild', title: d.title,
    gen: d.gen,
    draw: d.draw,
    text: (p) => d.text(p) + tabelle(['Teil', ...d.stellen], p.teile.map((w, i) => [i + 1, ...w.map(hs)])) + '<small>Anzeigen in mm.</small>',
    asks: (p) => [
      { k: `${d.was} von Teil ${p.k + 1}`, unit: 'mm', v: spann(p.teile[p.k]) / 100 },
      ...p.teile.map((w, i) => urteil(`Teil ${i + 1}: Urteil?`, spann(w), p.tol)),
    ],
    fehler(p) {
      const w = p.teile[p.k], mx = Math.max(...w), sp = spann(w);
      const f: Fehler[] = [];
      if (mx > 0 && mx !== sp) f.push({ ask: 0, v: mx / 100, msg: 'Das ist der grösste Zeigerwert. Massgebend ist grösster minus kleinster Wert.' });
      if (Math.abs(sp / 2 - mx) > 0.5) f.push({ ask: 0, v: sp / 200, msg: 'Nicht halbieren. Die Toleranzzone ist die ganze Spannweite der Anzeige, nicht ± die Hälfte.' });
      return f;
    },
    tipps: (p) => {
      const w = p.teile[p.k];
      return [
        'Abweichung = grösster minus kleinster Zeigerwert. Die Uhr muss dafür nicht auf 0 stehen.',
        `Teil ${p.k + 1}: grösster Wert ${hs(Math.max(...w))}, kleinster Wert ${hs(Math.min(...w))}. Negative Werte zählen mit.`,
        `${hs(Math.max(...w))} − (${hs(Math.min(...w))}) = ${tt(spann(w))} mm. Dann jedes Teil mit ${tt(p.tol)} mm vergleichen.`,
      ];
    },
    loesung: (p) => [
      ...p.teile.map((w, i) => `Teil ${i + 1}: ${hs(Math.max(...w))} − (${hs(Math.min(...w))}) = ${tt(spann(w))} mm. ${urteilSatz(spann(w), p.tol)}`),
      d.zusatz,
    ],
  });
}

const t3 = pruefAufgabe({
  id: 't3', title: 'Stichprobe: Rechtwinkligkeit', stufe: 2,
  gen: () => teileGen(3, 2, pick([4, 5, 6]), 1, 9, -3, 4),
  draw: (p) => B.winkelPruefen(tt(p.tol), p.teile[0][1], 1, true),
  text: (p) =>
    `Aus einer Serie wurden drei Winkel geprüft. Gefordert: Rechtwinkligkeit ${tt(p.tol)} mm zu A. Der Winkel steht mit der Fläche A auf dem Messtisch. Eine liegende Messuhr fährt an der senkrechten Fläche von unten (Stelle 1) nach oben (Stelle 2).`,
  stellen: ['Stelle 1 (unten)', 'Stelle 2 (oben)'],
  was: 'Rechtwinkligkeitsabweichung',
  zusatz: 'Der Tisch ist der Bezug A. Die Säule der Messuhr steht senkrecht zum Tisch. So misst die Uhr, wie schief die Fläche zu A steht.',
});

const t4 = pruefAufgabe({
  id: 't4', title: 'Stichprobe: Geradheit einer Leiste', stufe: 2,
  gen() {
    const tol = pick([30, 40, 50]);
    return teileGen(3, 3, tol, tol - 15, tol + 9, -10, 6);
  },
  draw: (p) => B.leistePruefen(tt(p.tol), p.teile[0][2], 1),
  text: (p) =>
    `Leisten mit 2000 mm Länge haben die Geradheitstoleranz ${tt(p.tol)} mm. Jede Leiste liegt auf zwei gleich hohen Auflagen auf dem Messtisch. Eine Messuhr fährt über die Oberkante und misst an Anfang (Stelle 1), Mitte (Stelle 2) und Ende (Stelle 3). Vereinfachung: Die Abweichung ist grösster minus kleinster Zeigerwert.`,
  stellen: ['Stelle 1', 'Stelle 2', 'Stelle 3'],
  was: 'Geradheitsabweichung',
  zusatz: 'Geradheit ist eine Formtoleranz. Darum gibt es keinen Bezug. Der Tisch ist hier nur die Unterlage. Vereinfachung: Die Spannweite stimmt nur, wenn beide Enden gleich hoch liegen. Genau zählt die Abweichung von der Verbindungsgeraden der Endpunkte (Aufgabe «Endpunkte ausrichten»). Die Spannweite ist nie kleiner. Ist sie unter der Toleranz, ist die Leiste sicher gut.',
});

/** Leiste: Bogen b (Hundertstel, nur auf einer Seite, Enden 0), Schieflage s pro Stelle vor dem Ausrichten. */
interface PAusrichten { tol: number; r: number[]; s: number; o: number[] }
const vorher = (p: PAusrichten) => p.r.map((v, k) => v + p.s * k);
const fA = (p: PAusrichten) => Math.max(...p.r.map(Math.abs));
const t14 = task<PAusrichten>({
  id: 't14', karte: 'pruefen', stufe: 3, familie: 'rechnen', title: 'Geradheit: Endpunkte ausrichten',
  gen() {
    for (;;) {
      const sg = Math.random() < 0.5 ? 1 : -1;
      const r = [0, zufall(1, 8), zufall(1, 8), zufall(1, 8), 0].map((v) => sg * v);
      const p = { tol: pick([3, 4, 5, 6]), r, s: pick([2, 3, 4, 5]), o: mische(4) };
      const f = fA(p);
      // Nur Fälle, in denen die Endpunkt-Gerade auch die kleinste Zone ist (Minimumbedingung)
      if (f < 2 || Math.abs(minimumZone(r) - f) > 1e-9 || Math.abs(f - p.tol) > 3) continue;
      return p;
    }
  },
  draw: (p) => B.leisteAusrichten(tt(p.tol), p.r[2]),
  loesungsbild: (p) => geradheitDiagramm(p.r, { a: p.r.some((v) => v < 0) ? -fA(p) : 0, b: 0, f: fA(p) }),
  text: (p) =>
    `Eine Leiste (1000 mm) hat die Geradheitstoleranz ${tt(p.tol)} mm. Sie liegt links auf einer festen Auflage, rechts auf einer Stellschraube. Die Uhr wird an Stelle 1 auf 0 gestellt. Vor dem Ausrichten zeigt sie an Stelle 5 ${hs(vorher(p)[4])} mm. Dann senkst du Stelle 5 mit der Stellschraube, bis die Uhr dort auch 0,00 zeigt. Jetzt liegt die Verbindungsgerade der Endpunkte parallel zum Tisch.` +
    tabelle(['Stelle', '1', '2', '3', '4', '5'], [['vor dem Ausrichten', ...vorher(p).map(hs)], ['nach dem Ausrichten', ...p.r.map(hs)]]) +
    '<small>Anzeigen in mm. Geradheitsabweichung f = grösste Abweichung von der Verbindungsgeraden der Endpunkte.</small>',
  asks: (p) => [
    { k: 'a) Um wie viel senkst du Stelle 5?', unit: 'mm', v: vorher(p)[4] / 100 },
    { k: 'b) Spannweite vor dem Ausrichten (grösster − kleinster Wert)', unit: 'mm', v: spann(vorher(p)) / 100 },
    { k: 'c) Geradheitsabweichung f nach dem Ausrichten', unit: 'mm', v: fA(p) / 100 },
    urteil('d) Ist die Leiste gut?', fA(p), p.tol),
    wahl('e) Warum ist die Spannweite vor dem Ausrichten grösser?', p.o, 'Die Schieflage der Leiste zählt mit.', [
      ['Die Uhr war an Stelle 1 nicht genullt.', 'Die Uhr startet bei 0. Der Nullpunkt ändert die Spannweite nicht.'],
      ['Die Leiste biegt sich beim Ausrichten.', 'Die Stellschraube kippt die Leiste nur. Ihre Form bleibt gleich.'],
      ['Der Messtisch ist nicht eben genug.', 'Der Tisch ist die Unterlage und gilt als eben. Die Ursache ist die Schieflage.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 2, v: spann(vorher(p)) / 100, msg: 'Das ist die Spannweite vor dem Ausrichten. Darin steckt die Schieflage. Nimm die Werte nach dem Ausrichten.' },
  ],
  tipps: (p) => [
    'Nach dem Ausrichten zeigen beide Enden 0. Die Anzeigen sind dann direkt die Abweichungen von der Verbindungsgeraden.',
    `a) Stelle 5 zeigte ${hs(vorher(p)[4])} mm, soll aber 0,00 zeigen. c) Der grösste Betrag in der Zeile «nach dem Ausrichten».`,
    `c) f = ${tt(fA(p))} mm. Vergleiche mit ${tt(p.tol)} mm.`,
  ],
  loesung: (p) => [
    `a) Stelle 5 um ${tt(vorher(p)[4])} mm senken, dann zeigt die Uhr dort 0,00.`,
    `b) Vorher: ${hs(Math.max(...vorher(p)))} − (${hs(Math.min(...vorher(p)))}) = ${tt(spann(vorher(p)))} mm. Darin steckt die Schieflage von ${tt(vorher(p)[4])} mm.`,
    `c) Nachher liegen alle Werte auf einer Seite der Geraden: ${p.r.map(hs).join(' · ')}. f = ${tt(fA(p))} mm. Hier ist das auch die kleinste Zone (Minimumbedingung).`,
    `d) ${urteilSatz(fA(p), p.tol)}${spann(vorher(p)) > p.tol && fA(p) <= p.tol ? ' Mit der Spannweite hättest du eine gute Leiste weggeworfen.' : ''}`,
    'e) Die Schieflage auf den Auflagen ist keine Formabweichung. Darum zuerst die Endpunkte ausrichten.',
  ],
});

const t5 = pruefAufgabe({
  id: 't5', title: 'Stichprobe: Parallelität am Z-Profil', stufe: 2,
  gen: () => teileGen(2, 3, pick([8, 10, 12]), 3, 16, -4, 4),
  draw: (p) => B.zProfilPruefen(tt(p.tol), p.teile[0][2], 1),
  text: (p) =>
    `Ein abgekantetes Z-Profil liegt mit der unteren Fläche A auf dem Messtisch. Die Messuhr tastet die obere Fläche an drei Stellen ab. Gefordert: Parallelität ${tt(p.tol)} mm zu A.`,
  stellen: ['Stelle 1', 'Stelle 2', 'Stelle 3'],
  was: 'Parallelitätsabweichung',
  zusatz: 'Der Tisch verkörpert den Bezug A. Die Uhr misst den Abstand der oberen Fläche zum Tisch. Die Spannweite ist die Parallelitätsabweichung.',
});

interface PWandern { tol: number; s: number; r: number }
const t6 = task<PWandern>({
  id: 't6', karte: 'pruefen', stufe: 2, familie: 'umgekehrt', title: 'Bis wohin darf die Messuhr ausschlagen?',
  gen() {
    const tol = pick([5, 6, 8, 10]);
    const s = -zufall(1, 3);
    return { tol, s, r: zufall(1, tol + s + 3) };
  },
  draw: (p) => B.platteWandern(tt(p.tol), p.s),
  text: (p) =>
    `Gefordert: Parallelität ${tt(p.tol)} mm zu A. Die Platte liegt mit A auf dem Messtisch. Am Start (S) zeigt die Messuhr ${hs(p.s)} mm. Dann fährt dieselbe Uhr über die ganze Fläche. Der Startwert bleibt der kleinste Wert.`,
  asks: (p) => [
    { k: 'a) Grösster Zeigerwert, der noch erlaubt ist', unit: 'mm', v: (p.s + p.tol) / 100 },
    { k: `b) Am Ende (?) zeigt die Uhr ${hs(p.r)} mm. Abweichung`, unit: 'mm', v: (p.r - p.s) / 100 },
    urteil('c) Ist die Platte gut?', p.r - p.s, p.tol),
  ],
  fehler: (p) => [
    { ask: 0, v: p.tol / 100, msg: `Die Uhr startet nicht bei 0, sondern bei ${hs(p.s)}. Der grösste Wert darf nur ${tt(p.tol)} mm über dem kleinsten liegen.` },
    { ask: 0, v: (p.tol - p.s) / 100, msg: `Vorzeichen: ${hs(p.s)} + ${tt(p.tol)} ergibt weniger als ${tt(p.tol)}, nicht mehr.` },
    { ask: 1, v: p.r / 100, msg: `Das ist nur der Endwert. Abweichung = grösster − kleinster Wert = ${hs(p.r)} − (${hs(p.s)}).` },
  ],
  tipps: (p) => [
    'Abweichung = grösster − kleinster Wert. Sie darf höchstens so gross sein wie die Toleranz.',
    `Grösster Wert ≤ kleinster Wert + Toleranz = ${hs(p.s)} + ${tt(p.tol)}.`,
    `a) ${hs(p.s)} + ${tt(p.tol)} = ${hs(p.s + p.tol)} mm. b) ${hs(p.r)} − (${hs(p.s)}) = ${tt(p.r - p.s)} mm.`,
  ],
  loesung: (p) => [
    `a) Grösster Wert − kleinster Wert ≤ ${tt(p.tol)} mm. Also grösster Wert ≤ ${hs(p.s)} + ${tt(p.tol)} = ${hs(p.s + p.tol)} mm.`,
    `b) ${hs(p.r)} − (${hs(p.s)}) = ${tt(p.r - p.s)} mm. Negative Werte zählen mit.`,
    `c) ${urteilSatz(p.r - p.s, p.tol)}`,
  ],
});

interface PKollege { tol: number; u: number; o: number; oo: number[] }
const t7 = task<PKollege>({
  id: 't7', karte: 'pruefen', stufe: 3, familie: 'fehler', title: 'Falsch beurteilt?',
  gen() {
    const tol = pick([4, 5, 6]);
    const u = zufall(1, 4);
    const o = u + zufall(tol - u + 1, tol);
    return { tol, u, o, oo: mische(4) };
  },
  draw: (p) => B.winkelPruefen(tt(p.tol), p.o, 0, true),
  text: (p) =>
    `Ein Kollege prüft einen Winkel. Gefordert: Rechtwinkligkeit ${tt(p.tol)} mm zu A. Er misst unten ${hs(p.u)} mm und oben ${hs(p.o)} mm. Er schreibt: «${tt(p.o)} > ${tt(p.tol)}, Ausschuss.»`,
  asks: (p) => [
    wahl('a) Was ist falsch?', p.oo, 'Er nimmt den grössten Wert statt der Differenz.', [
      ['Er hätte den Wert wegen ± halbieren müssen.', 'Die Zone ist die ganze Breite. Halbieren ist falsch.'],
      ['Er hätte den Bezug B nehmen müssen.', 'Im Rahmen steht A. Und A ist die Fläche auf dem Tisch.'],
      ['Mit der Messuhr prüft man nur Ebenheit.', 'Die Uhr misst den Abstand zur Säule, die senkrecht auf A steht. Das ist Rechtwinkligkeit.'],
    ]),
    { k: 'b) Wie gross ist die Abweichung wirklich?', unit: 'mm', v: (p.o - p.u) / 100 },
    urteil('c) Ist der Winkel gut?', p.o - p.u, p.tol),
  ],
  fehler: (p) => [{ ask: 1, v: p.o / 100, msg: 'Das ist der Fehler des Kollegen: nur der obere Wert. Rechne oben − unten.' }],
  tipps: (p) => [
    'Die Uhr kann vor dem Messen beliebig eingestellt sein. Was sagt dann ein einzelner Wert?',
    'Abweichung = grösster − kleinster Zeigerwert.',
    `${hs(p.o)} − ${hs(p.u)} = ${tt(p.o - p.u)} mm. Vergleiche mit ${tt(p.tol)} mm.`,
  ],
  loesung: (p) => [
    'Ein einzelner Zeigerwert hängt davon ab, wo die Uhr auf 0 gestellt wurde. Er sagt nichts über die Abweichung.',
    `Massgebend: ${hs(p.o)} − ${hs(p.u)} = ${tt(p.o - p.u)} mm.`,
    `${urteilSatz(p.o - p.u, p.tol)} Der Kollege hat ein gutes Teil weggeworfen.`,
  ],
});

// ---------- Karte «rechnen»: Abweichungen rechnen ----------
/** Nut: Wandstärken x, y in Hundertstel über 15 mm. Versatz e = |x − y| : 2. */
interface Nut { a: number; b: number }
const nut = (e: number): Nut => {
  const m = zufall(-3, 3), sg = Math.random() < 0.5 ? 1 : -1;
  return { a: m + sg * e, b: m - sg * e };
};
const xmm = (h: number) => fmt(15 + h / 100, 2);
const eH = (n: Nut) => Math.abs(n.a - n.b) / 2;

interface PSym { tol: number; teile: Nut[]; k: number; o: number[] }
const t8 = task<PSym>({
  id: 't8', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Symmetrie einer Nut',
  gen() {
    const tol = pick([6, 8, 10]), h = tol / 2;
    const es = mische(3).map((i) => [zufall(1, h), zufall(h + 1, h + 4), zufall(1, h + 3)][i]);
    return { tol, teile: es.map(nut), k: zufall(0, 2), o: mische(5) };
  },
  draw: (p) => B.nutSymmetrie(tt(p.tol)),
  text: (p) =>
    `Ein Block (Breite 45) hat eine Nut 15 H7. Gefordert: Symmetrie ${tt(p.tol)} mm zur Mittelebene A des Blocks. Gemessen werden die Wandstärken x (links) und y (rechts).` +
    tabelle(['Teil', 'x in mm', 'y in mm'], p.teile.map((n, i) => [i + 1, xmm(n.a), xmm(n.b)])),
  asks: (p) => [
    { k: `a) Versatz e der Nut bei Teil ${p.k + 1}`, unit: 'mm', v: eH(p.teile[p.k]) / 100 },
    ...p.teile.map((n, i) => urteil(`Teil ${i + 1}: Urteil?`, eH(n), p.tol / 2)),
    wahl(`Warum vergleichst du e mit ${tt(p.tol / 2)} und nicht mit ${tt(p.tol)}?`, p.o, `Die Zone liegt mittig zu A: je ${tt(p.tol / 2)} auf jeder Seite.`, [
      ['Weil die Messung mit dem Messschieber ungenau ist.', 'Die Messunsicherheit ändert die Toleranz nicht. Es geht um die Lage der Zone.'],
      ['Weil die Passung H7 die Toleranz halbiert.', 'H7 betrifft nur die Nutbreite, nicht die Lage.'],
    ]),
  ],
  fehler: (p) => [{ ask: 0, v: (2 * eH(p.teile[p.k])) / 100, msg: 'Das ist |x − y|. Verschiebt sich die Nut um e, wird eine Wand um e dicker und die andere um e dünner. Darum durch 2 teilen.' }],
  tipps: (p) => [
    'Liegt die Nut um e nach rechts, ist x um e grösser und y um e kleiner als die Mitte.',
    'Also: x − y = 2 · e. Daraus e = |x − y| : 2.',
    `Teil ${p.k + 1}: e = |${xmm(p.teile[p.k].a)} − ${xmm(p.teile[p.k].b)}| : 2 = ${tt(eH(p.teile[p.k]))} mm. Erlaubt: e ≤ ${tt(p.tol)} : 2 = ${tt(p.tol / 2)} mm.`,
  ],
  loesung: (p) => [
    ...p.teile.map((n, i) => `Teil ${i + 1}: e = |${xmm(n.a)} − ${xmm(n.b)}| : 2 = ${tt(eH(n))} mm. ${urteilSatz(eH(n), p.tol / 2)}`),
    `Die Toleranzzone ist ${tt(p.tol)} mm breit und liegt symmetrisch zu A. Die Mittelebene der Nut darf also höchstens ${tt(p.tol / 2)} mm neben A liegen.`,
  ],
});

interface PSymF { tol: number; n: Nut; o: number[] }
const t9 = task<PSymF>({
  id: 't9', karte: 'rechnen', stufe: 3, familie: 'fehler', title: 'Symmetrie: Fehler finden',
  gen() {
    const tol = pick([6, 8, 10]);
    return { tol, n: nut(zufall(tol / 2 + 1, tol)), o: mische(4) };
  },
  draw: (p) => B.nutSymmetrie(tt(p.tol), `x = ${xmm(p.n.a)}`, `y = ${xmm(p.n.b)}`),
  text: (p) =>
    `Ein Kollege prüft die Nut. Gefordert: Symmetrie ${tt(p.tol)} mm zu A. Er misst x = ${xmm(p.n.a)} mm und y = ${xmm(p.n.b)} mm. Er rechnet e = ${tt(eH(p.n))} mm und schreibt: «${tt(eH(p.n))} ≤ ${tt(p.tol)}, gut.»`,
  asks: (p) => [
    wahl('a) Was ist falsch?', p.o, `Er vergleicht e mit ${tt(p.tol)} statt mit ${tt(p.tol / 2)}.`, [
      ['Er hätte e nicht durch 2 teilen dürfen.', 'Doch: x − y = 2 · e. Das Teilen durch 2 stimmt.'],
      ['Symmetrie prüft man nur mit der Messuhr.', 'Wandstärken messen ist ein gutes Verfahren für eine Nut.'],
      ['Er hätte den Bezug B nehmen müssen.', 'Im Rahmen steht A, die Mittelebene des Blocks.'],
    ]),
    { k: 'b) Versatz e', unit: 'mm', v: eH(p.n) / 100 },
    urteil('c) Ist das Teil gut?', eH(p.n), p.tol / 2),
  ],
  fehler: (p) => [{ ask: 1, v: (2 * eH(p.n)) / 100, msg: 'Das ist |x − y|. Der Versatz ist die Hälfte davon.' }],
  tipps: (p) => [
    'Die Zone liegt symmetrisch zu A. Wie weit darf die Mittelebene der Nut höchstens neben A liegen?',
    `Halbe Zone: ${tt(p.tol)} : 2 = ${tt(p.tol / 2)} mm.`,
    `e = ${tt(eH(p.n))} mm > ${tt(p.tol / 2)} mm.`,
  ],
  loesung: (p) => [
    `e = |${xmm(p.n.a)} − ${xmm(p.n.b)}| : 2 = ${tt(eH(p.n))} mm. Das hat der Kollege richtig gerechnet.`,
    `Die Zone ist ${tt(p.tol)} mm breit, aber mittig zu A. Pro Seite bleiben ${tt(p.tol / 2)} mm.`,
    `${tt(eH(p.n))} mm > ${tt(p.tol / 2)} mm: Ausschuss.`,
  ],
});

const rad = (g: number) => (g * Math.PI) / 180;
const grad = (r: number) => (r * 180) / Math.PI;

interface PBohr { t: number; a: number; tol: number }
const gk = (p: PBohr) => p.t * Math.tan(rad(p.a));
const t10 = task<PBohr>({
  id: 't10', karte: 'rechnen', stufe: 3, familie: 'rechnen', title: 'Schiefe Bohrung',
  gen() {
    for (;;) {
      const p = { t: pick([10, 12, 15, 20, 25]), a: pick([0.5, 0.8, 1, 1.5]), tol: pick([0.1, 0.2, 0.3]) };
      if (gk(p) >= 0.17) return p;
    }
  },
  draw: (p) => B.bohrungSchief(fmt(p.tol), fmt(p.t), `${fmt(p.a)}°`),
  text: (p) =>
    `Eine Bohrung in einer ${fmt(p.t)} mm dicken Platte (Dicke h) soll senkrecht zur Unterseite A stehen. Gefordert: Rechtwinkligkeit ⌀${fmt(p.tol)} mm zu A. Die Bohrung ist um ${fmt(p.a)}° schief gebohrt. Über die Plattendicke wandert die Achse seitlich um GK (Gegenkathete).`,
  asks: (p) => [
    { k: 'a) GK', unit: 'mm', v: gk(p), tol: 0.03 },
    urteil('b) Ist die Bohrung gut?', Math.round(gk(p) * 100), Math.round(p.tol * 100)),
    { k: 'c) Grösster Winkel, der noch gut ist', unit: '°', v: grad(Math.atan(p.tol / p.t)), tol: 0.03 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.t * Math.tan(p.a), msg: 'Der Rechner steht auf RAD. Stelle ihn auf DEG (Grad).' },
    { ask: 2, v: Math.atan(p.tol / p.t), msg: 'Das ist das Bogenmass (RAD). Gefragt ist der Winkel in Grad (DEG).' },
  ],
  tipps: (p) => [
    'Die Plattendicke ist die Ankathete, der seitliche Versatz die Gegenkathete: tan α = GK : h.',
    `GK = ${fmt(p.t)} mm · tan ${fmt(p.a)}°. Die Zone ⌀${fmt(p.tol)} erlaubt einen Versatz bis ${fmt(p.tol)} mm.`,
    `c) Umgekehrt: tan α = ${fmt(p.tol)} : ${fmt(p.t)}, dann α = arctan(…) in Grad.`,
  ],
  loesung: (p) => [
    `a) GK = ${fmt(p.t)} · tan ${fmt(p.a)}° = ${fmt(gk(p), 3)} mm.`,
    `b) Die Achse muss in einem Zylinder ⌀${fmt(p.tol)} liegen. ${gk(p) <= p.tol ? `${fmt(gk(p), 3)} mm ≤ ${fmt(p.tol)} mm: gut.` : `${fmt(gk(p), 3)} mm > ${fmt(p.tol)} mm: Ausschuss.`}`,
    `c) tan α = ${fmt(p.tol)} : ${fmt(p.t)} = ${fmt(p.tol / p.t, 4)} → α = ${fmt(grad(Math.atan(p.tol / p.t)), 2)}°. Kleine Winkel, grosse Wirkung.`,
  ],
});

interface PSchaetz { L: number; a: number }
const delta = (p: PSchaetz) => p.L * Math.tan(rad(p.a));
const t11 = task<PSchaetz>({
  id: 't11', karte: 'rechnen', stufe: 2, familie: 'schaetzen', title: 'Kopfrechnen: Wie viel macht 1°?',
  gen: () => ({ L: pick([50, 80, 100, 150, 200]), a: pick([0.5, 1, 2]) }),
  draw: (p) => B.anschlagSchief(fmt(p.L), `${fmt(p.a)}°`),
  text: (p) =>
    `Ein Anschlag ist h = ${fmt(p.L)} mm hoch. Seine Fläche steht ${fmt(p.a)}° schief. Schätze ohne Taschenrechner: Wie weit (Δ) steht die Fläche oben vor? Faustregel: 1° ergibt auf 100 mm etwa 1,75 mm.`,
  asks: (p) => [{ k: 'Δ (geschätzt)', unit: 'mm', v: delta(p), tol: 0.08 }],
  fehler: (p) => [
    { ask: 0, v: (p.L * p.a) / 100, msg: '1° ergibt auf 100 mm nicht 1 mm, sondern etwa 1,75 mm.' },
    { ask: 0, v: p.L * p.a, msg: 'Der Winkel ist keine Länge. Rechne: Länge · Winkel · 1,75 : 100.' },
  ],
  tipps: (p) => [
    'Bei kleinen Winkeln wächst der Versatz gleichmässig mit Länge und Winkel.',
    '1° auf 100 mm ≈ 1,75 mm. Also Δ ≈ h · α · 1,75 : 100.',
    `Δ ≈ ${fmt(p.L)} · ${fmt(p.a)} · 1,75 : 100 ≈ ${fmt((p.L * p.a * 1.75) / 100, 2)} mm.`,
  ],
  loesung: (p) => [
    `Schätzung: ${fmt(p.L)} · ${fmt(p.a)} · 1,75 : 100 ≈ ${fmt((p.L * p.a * 1.75) / 100, 2)} mm.`,
    `Genau: ${fmt(p.L)} · tan ${fmt(p.a)}° = ${fmt(delta(p), 3)} mm.`,
    'Merke: Schon 1° ist für Toleranzen von 0,1 mm riesig. Darum braucht es Haarwinkel, Messuhr und Messtisch, nicht den Winkelmesser.',
  ],
});

// ---------- Karte «werkstatt»: Prüfmittel und Anforderungen ----------
const t12 = task<{ o: number[][] }>({
  id: 't12', karte: 'werkstatt', stufe: 1, familie: 'begruenden', title: 'Womit prüfe ich das in der Werkstatt?',
  gen: () => ({ o: reihen5() }),
  draw: () => B.dreiRahmen(),
  text: () => 'Wähle für jeden Rahmen ein passendes Prüfmittel.',
  asks: (p) => [
    wahl('1) Ebenheit 0,05', p.o[0], 'Haarlineal und Fühlerlehre', [
      ['Bügelmessschraube an vier Stellen', 'Die Bügelmessschraube misst die Dicke. Eine gewölbte Platte kann überall gleich dick sein.'],
      ['Haarwinkel und Fühlerlehre', 'Der Haarwinkel prüft einen rechten Winkel zu einer anderen Fläche. Ebenheit hat keinen Bezug.'],
      ['Grenzlehrdorn und Lehrring', 'Lehren prüfen Durchmesser von Bohrungen und Wellen, nicht die Form einer Fläche.'],
    ]),
    wahl('2) Parallelität 0,01 zu A', p.o[1], 'Messtisch und Messuhr am Stativ', [
      ['Messschieber an zwei Stellen', 'Der Messschieber ist für 0,01 mm zu ungenau. Und er misst die Dicke, nicht den Abstand zu A.'],
      ['Haarwinkel und Fühlerlehre', 'Der Haarwinkel prüft Rechtwinkligkeit, nicht Parallelität.'],
      ['Prisma und Messuhr beim Drehen', 'Drehen im Prisma prüft den Lauf einer Welle, nicht eine ebene Fläche.'],
    ]),
    wahl('3) Rechtwinkligkeit 0,02 zu A', p.o[2], 'Haarwinkel und Fühlerlehre', [
      ['Winkelmesser mit 1°-Teilung', '1° ergibt auf 100 mm schon etwa 1,75 mm. Viel zu ungenau für 0,02 mm.'],
      ['Haarlineal und Fühlerlehre', 'Das Haarlineal prüft Geradheit oder Ebenheit. Es hat keinen Bezug zu A.'],
      ['Grenzlehrdorn und Lehrring', 'Lehren prüfen Durchmesser, nicht Winkel.'],
    ]),
  ],
  tipps: () => [
    'Formtoleranzen ohne Bezug: Man legt ein gerades Lineal an und misst den Spalt.',
    'Richtung zu A: A liegt auf dem Messtisch. Die Uhr misst den Abstand zum Tisch oder zur Säule.',
    'Rechtwinkligkeit: Haarwinkel auf A stellen, Lichtspalt mit der Fühlerlehre messen (oder Messuhr an der Säule).',
  ],
  loesung: () => [
    '1) Ebenheit: Haarlineal in mehreren Richtungen auflegen, grössten Spalt mit der Fühlerlehre messen. Das ist nur annähernd, denn das Lineal prüft immer nur eine Linie. Genauer: Teil auf die Messplatte legen und mit dem Messtaster abtasten.',
    '2) Parallelität: Teil mit A auf den Messtisch legen, Messuhr über die Fläche führen. Spannweite = Abweichung.',
    '3) Rechtwinkligkeit: Haarwinkel auf A stellen, Spalt messen. Oder Messtisch, Säule und liegende Messuhr.',
  ],
});

const t13 = task<{ o: number[][] }>({
  id: 't13', karte: 'werkstatt', stufe: 3, familie: 'kette', title: 'Gestell: Anforderungen in Symbole übersetzen',
  gen: () => ({ o: reihen5() }),
  draw: () => B.gestell(),
  text: () =>
    'Ein Gussgestell hat vier Auflagestellen (Bezug A), eine Bohrung ⌀60H7 (Bezug B), ein Stiftloch ⌀4H7 (Bezug C) und eine Planfläche D an der Bohrung. Wähle für jede Anforderung den passenden Rahmen.',
  asks: (p) => [
    wahl('a) Die vier Auflagestellen liegen in einer gemeinsamen Zone von 0,1.', p.o[0], 'Ebenheit 0,1', [
      ['Geradheit 0,1', 'Geradheit gilt für Linien. Die Auflagestellen bilden zusammen eine Ebene.'],
      ['Parallelität 0,1 A', 'Die Auflagestellen sind selbst der Bezug A. Sie können nicht zu sich selbst parallel sein.'],
      ['Position 0,1 A', 'Gefragt ist die Form der gemeinsamen Ebene, nicht ein Ort.'],
    ]),
    wahl('b) Die Achse der Bohrung ⌀60 liegt zwischen zwei Ebenen im Abstand 0,1, parallel zu A.', p.o[1], 'Parallelität 0,1 A', [
      ['Parallelität ⌀0,1 A', 'Der Text nennt zwei Ebenen, keinen Zylinder. Ohne zweiten Bezug ist die Richtung eines Zylinders zu einer Ebene nicht festgelegt.'],
      ['Koaxialität ⌀0,1 A', 'Koaxialität braucht eine Bezugsachse. A ist eine Ebene.'],
      ['Rechtwinkligkeit 0,1 A', 'Die Achse soll parallel zu A liegen, nicht senkrecht.'],
    ]),
    wahl('c) Die Planfläche D steht rechtwinklig zur Achse B, Zone 0,02.', p.o[2], 'Rechtwinkligkeit 0,02 B', [
      ['Parallelität 0,02 B', 'Eine Fläche kann nicht parallel zu einer Achse sein, die durch sie hindurchgeht.'],
      ['Neigungswinkel 0,02 B', 'Neigungswinkel braucht einen Winkel im Kästchen. Hier ist 90° gemeint: Rechtwinkligkeit.'],
      ['Ebenheit 0,02', 'Ebenheit hat keinen Bezug. Gefordert ist die Richtung zu B.'],
    ]),
    wahl('d) Das Stiftloch ⌀4 ist auf D (Primär) und B (Sekundär) bezogen, Zone Zylinder ⌀0,1.', p.o[3], 'Position ⌀0,1 D B', [
      ['Position ⌀0,1 B D', 'Die Reihenfolge stimmt nicht. Der Primärbezug D steht zuerst.'],
      ['Koaxialität ⌀0,1 D B', 'Koaxialität verlangt eine gemeinsame Achse. Das Stiftloch liegt neben der Bohrung.'],
      ['Symmetrie 0,1 D B', 'Symmetrie gilt für Mittelebenen, ohne ⌀. Hier ist der Ort einer Achse gefragt.'],
    ]),
  ],
  tipps: () => [
    'Zuerst die Gruppe: Form (ohne Bezug), Richtung (Winkel zum Bezug), Ort (Lage zum Bezug).',
    '⌀ nur, wenn die Zone ein Zylinder ist (Achse toleriert und Richtung festgelegt).',
    'Mehrere Bezüge: Primär zuerst, dann Sekundär. Die Reihenfolge ändert die Bedeutung.',
  ],
  loesung: () => [
    'a) Ebenheit 0,1 (gemeinsame Zone der vier Stellen). Formtoleranz, kein Bezug.',
    'b) Parallelität 0,1 A. Zone zwischen zwei Ebenen, darum kein ⌀.',
    'c) Rechtwinkligkeit 0,02 B: Fläche senkrecht zu einer Achse.',
    'd) Position ⌀0,1 D B: Ort einer Achse zu zwei Bezügen, Primär D zuerst.',
  ],
});

export const AUFGABEN: Task[] = [t1, t2, t3, t4, t14, t5, t6, t7, t8, t9, t10, t11, t12, t13] as Task[];
