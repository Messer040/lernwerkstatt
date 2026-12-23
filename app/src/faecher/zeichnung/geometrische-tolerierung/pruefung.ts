// Form- und Lageprüfung nach Fachkunde Metall S. 58–67 (Abgleich P19, 11.12.2026).
// Kurzzeichen t und f mit Index wie in der Fachkunde (t_K, f_K = Rundheit usw.).
// Messwerte in Hundertstel mm (ganze Zahlen), damit Anzeige und Rechnung genau gleich sind.
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { hs, tabelle, zufall } from '../gps-werkstatt/aufgaben';
import { ERSATZ, ersatzTabelle, symbolTafel } from './bilder';
import * as B from './pruefbilder';

const reihen = (n = 5) => [0, 1, 2, 3, 4].map(() => mische(n));
const mm = (h: number) => fmt(h / 100, 3);
const spann = (w: number[]) => Math.max(...w) - Math.min(...w);

/** Gut / Ausschuss. abw und tol in gleicher Einheit, Text schon formatiert. */
function urteil(k: string, gut: boolean, abwT: string, tolT: string): ChoiceAsk {
  return {
    kind: 'choice', k, opts: ['Gut: innerhalb der Toleranz', 'Ausschuss: über der Toleranz', 'Nacharbeit: genau an der Grenze', 'Gut: knapp über der Toleranz'], a: gut ? 0 : 1,
    why: [
      gut ? undefined : `${abwT} ist grösser als ${tolT}.`,
      gut ? `${abwT} ist nicht grösser als ${tolT}. Genau an der Grenze ist noch gut.` : undefined,
      'Genau an der Grenze ist das Teil noch gut. Die Toleranz gilt einschliesslich.',
      'Auch knapp über der Toleranz ist Ausschuss. Die Grenze gilt genau.',
    ],
  };
}

// ---------- Karte «verfahren»: Kurzzeichen, Ursachen, ebene Flächen ----------
const KZ: [string, string][] = [
  ['P', 'Parallelität'], ['R', 'Rechtwinkligkeit'], ['N', 'Neigungswinkel'], ['PS', 'Position'], ['KO', 'Koaxialität'],
  ['S', 'Symmetrie'], ['G', 'Geradheit'], ['E', 'Ebenheit'], ['K', 'Rundheit'], ['Z', 'Zylindrizität'],
];

const p1 = task<{ o: number[][]; k: number; f: number[] }>({
  id: 'p1', karte: 'verfahren', stufe: 1, familie: 'begruenden', title: 'Kurzzeichen t und f', src: 'nach Fachkunde Metall S. 59',
  gen: () => {
    const k = zufall(0, KZ.length - 1);
    return { o: reihen(), k, f: mische(KZ.length).filter((i) => i !== k).slice(0, 3) };
  },
  draw: () => symbolTafel(),
  text: () =>
    'In der Werkstatt schreibt man für Toleranzen den Buchstaben <b>t</b> und für die gemessenen Abweichungen den Buchstaben <b>f</b>. Ein Index sagt, welche Toleranzart gemeint ist.',
  asks: (p) => [
    wahl('a) Was bedeutet f<sub>K</sub>?', p.o[0], 'die gemessene Rundheitsabweichung', [
      ['die vorgegebene Rundheitstoleranz', 't ist die Toleranz aus der Zeichnung. f ist die gemessene Abweichung.'],
      ['die gemessene Koaxialitätsabweichung', 'Koaxialität hat den Index KO: f<sub>KO</sub>. K steht für Kreisform = Rundheit.'],
      ['die gemessene Zylindrizitätsabweichung', 'Zylindrizität (Fachkunde auch: Zylinderform) hat den Index Z: f<sub>Z</sub>.'],
    ]),
    wahl(`b) Wofür steht t<sub>${KZ[p.k][0]}</sub>?`, p.o[1], `Toleranz für ${KZ[p.k][1]}`, p.f.map((i) => [`Toleranz für ${KZ[i][1]}`, `${KZ[i][1]} hat den Index ${KZ[i][0]}.`] as [string, string])),
    wahl('c) Zu welcher Gruppe gehören Geradheit und Ebenheit?', p.o[2], 'Flachformtoleranzen', [
      ['Rundformtoleranzen', 'Rundform sind Rundheit und Zylindrizität.'],
      ['Profiltoleranzen', 'Profil sind Linienprofil und Flächenprofil.'],
      ['Richtungstoleranzen', 'Richtung braucht einen Bezug. Geradheit und Ebenheit sind Formtoleranzen ohne Bezug.'],
    ]),
    wahl('d) Welche Gruppen fasst die Fachkunde als Lagetoleranzen zusammen?', p.o[3], 'Richtung, Ort und Lauf', [
      ['Form, Richtung und Ort', 'Form hat keinen Bezug. Sie gehört nicht zu den Lagetoleranzen.'],
      ['Richtung, Ort und Profil', 'Profiltoleranzen sind eine eigene Art.'],
      ['Form, Ort und Lauf', 'Form hat keinen Bezug. Lagetoleranzen beziehen sich immer auf einen Bezug.'],
    ]),
  ],
  tipps: () => ['t = Toleranz (Zeichnung), f = Abweichung (gemessen).', 'K = Kreisform (Rundheit), Z = Zylindrizität, KO = Koaxialität, PS = Position.', 'Lagetoleranzen haben immer einen Bezug.'],
  loesung: (p) => [
    'a) f<sub>K</sub> = gemessene Rundheitsabweichung (K für Kreisform).',
    `b) t<sub>${KZ[p.k][0]}</sub> = Toleranz für ${KZ[p.k][1]}.`,
    'c) Formtoleranzen: Flachform (Geradheit, Ebenheit) und Rundform (Rundheit, Zylindrizität).',
    'd) Lagetoleranzen: Richtung, Ort und Lauf. Sie haben immer einen Bezug. Dazu kommen die Profiltoleranzen.',
  ],
});

const p2 = task<{ o: number[][] }>({
  id: 'p2', karte: 'verfahren', stufe: 2, familie: 'bild', title: 'Gleichdick aus dem Dreibackenfutter', src: 'nach Fachkunde Metall S. 58 und 63',
  gen: () => ({ o: reihen() }),
  draw: () => B.dreibacken(),
  text: () =>
    'Ein dünner Ring wurde im Dreibackenfutter gedreht. Nach dem Ausspannen federt er zurück. Die Abweichung ist im Bild stark überhöht.',
  asks: (p) => [
    wahl('a) Welche Form hat der Ring nach dem Ausspannen?', p.o[0], 'ein 3-Bogen-Gleichdick', [
      ['ein 2-Bogen-Oval', 'Ein Oval entsteht eher mit zwei Spannstellen. Drei Backen geben drei Bogen.'],
      ['ein 5-Bogen-Gleichdick', 'Fünf Bogen passen nicht zu drei Backen.'],
      ['ein runder, aber versetzter Kreis', 'Ein versetzter Kreis ist rund. Er wäre ein Lagefehler, kein Formfehler.'],
    ]),
    wahl('b) Warum findet die Bügelmessschraube diesen Fehler nicht?', p.o[1], 'Der Durchmesser ist überall gleich.', [
      ['Die Messflächen sind zu klein.', 'Die Grösse der Messflächen ist nicht das Problem. Ein Gleichdick ist überall gleich breit.'],
      ['Sie misst nur auf 0,01 mm.', 'Auch eine genauere Zweipunktmessung zeigt beim Gleichdick überall denselben Wert.'],
      ['Die Messkraft verformt den Ring.', 'Das wäre ein anderer Fehler. Hier ist die Breite einfach überall gleich.'],
    ]),
    wahl('c) Womit wird die Rundheitsabweichung sichtbar?', p.o[2], 'Dreipunktmessung im Prisma', [
      ['Zweipunktmessung mit der Messuhr', 'Zweipunkt misst nur Durchmesser. Beim Gleichdick bleibt die Anzeige gleich.'],
      ['Messschieber an drei Stellen', 'Auch das ist Zweipunktmessung, nur dreimal.'],
      ['Haarlineal mit Lichtspalt', 'Das Haarlineal prüft Geradheit und Ebenheit, nicht die Kreisform.'],
    ]),
    wahl('d) Wie findest du die Bogenzahl n heraus?', p.o[3], 'Höchstwerte bei einer Umdrehung zählen', [
      ['Anzeige durch den Korrekturwert teilen', 'Damit rechnest du f<sub>K</sub>. Für k brauchst du die Bogenzahl schon.'],
      ['Durchmesser an zwei Stellen messen', 'Zweipunktmessung sieht ein Gleichdick nicht.'],
      ['Grössten und kleinsten Wert addieren', 'Die Summe sagt nichts über die Anzahl Bogen.'],
    ]),
    wahl('e) Welche Ursache führt eher zu einer Lageabweichung, z. B. bei der Parallelität von Achsen?', p.o[4], 'Abdrängkräfte beim Spanen', [
      ['Verschleiss an der Schneide', 'Verschleiss verändert vor allem das Mass.'],
      ['Eigenspannungen im Werkstück', 'Eigenspannungen führen vor allem zu Formabweichungen.'],
      ['Einstellung des Werkzeugs', 'Die Werkzeugeinstellung ergibt vor allem Massabweichungen.'],
    ]),
  ],
  tipps: () => [
    'Ein Gleichdick ist in jeder Richtung gleich breit. Zwei parallele Flächen merken nichts.',
    'Im Prisma liegt das Teil auf zwei Punkten. Die Uhr ist der dritte Punkt.',
    'Mass: Werkzeug, Verschleiss, Wärme. Form: Spannkräfte, Schwingungen, Eigenspannungen. Lage: Abdrängkräfte, Spannkräfte, Maschine.',
  ],
  loesung: () => [
    'a) Drei Backen drücken an drei Stellen: Es entsteht ein 3-Bogen-Gleichdick.',
    'b) Ein Gleichdick hat überall denselben Durchmesser. Zweipunktmessungen zeigen überall dasselbe.',
    'c) Dreipunktmessung im Prisma (oder Formmessgerät). d) Höchstwerte während einer Umdrehung zählen.',
    'e) Lageabweichungen kommen von Abdrängkräften, Spannkräften oder Positionsfehlern der Maschine.',
  ],
});

interface PGerade { w: number[]; s: number; bow: number[]; tol: number }
/** Kleinste Zone (senkrechter Abstand im Diagramm) über alle Geraden durch zwei Punkte. */
export function minimumZone(w: number[]): number {
  let best = Infinity;
  for (let i = 0; i < w.length; i++)
    for (let j = i + 1; j < w.length; j++) {
      const m = (w[j] - w[i]) / (j - i);
      const r = w.map((v, k) => v - (w[i] + m * (k - i)));
      best = Math.min(best, Math.max(...r) - Math.min(...r));
    }
  return best;
}
const fG = (p: PGerade) => Math.max(...p.bow);
const p7 = task<PGerade>({
  id: 'p7', karte: 'verfahren', stufe: 3, familie: 'rechnen', title: 'Geradheit nach der Minimumbedingung', src: 'nach Fachkunde Metall S. 60–61',
  gen() {
    for (;;) {
      const s = pick([2, 3, 4, -2, -3]);
      const bow = [0, zufall(0, 7), zufall(0, 7), zufall(0, 7), 0];
      const c = -zufall(0, 6);
      const w = bow.map((b, i) => c + s * i + b);
      const f = Math.max(...bow);
      if (f < 2 || Math.abs(minimumZone(w) - f) > 1e-9 || spann(w) === f) continue;
      return { w, s, bow, tol: pick([f - 1, f, f + 1, 5, 6].filter((t) => t >= 2)) };
    }
  },
  draw: (p) => B.geradheitDiagramm(p.w),
  loesungsbild: (p) => B.geradheitDiagramm(p.w, { a: p.w[0], b: p.s, f: fG(p) }),
  text: (p) =>
    `Eine Leiste mit der Geradheitstoleranz t<sub>G</sub> = ${mm(p.tol)} mm liegt auf zwei Auflagen. Eine Auflage ist etwas höher. Die Messuhr misst an fünf gleich weit entfernten Stellen.` +
    tabelle(['Stelle', '1', '2', '3', '4', '5'], [['Anzeige in mm', ...p.w.map(hs)]]) +
    '<small>Minimumbedingung: Zwei parallele Geraden schliessen alle Punkte ein. Ihr Abstand soll so klein wie möglich sein. Dieser Abstand ist f<sub>G</sub>.</small>',
  asks: (p) => [
    { k: 'a) Spannweite der Anzeigen (grösster − kleinster Wert)', unit: 'mm', v: spann(p.w) / 100 },
    { k: 'b) Geradheitsabweichung f<sub>G</sub> nach der Minimumbedingung', unit: 'mm', v: fG(p) / 100 },
    urteil('c) Ist die Leiste gut?', fG(p) <= p.tol, `${mm(fG(p))} mm`, `${mm(p.tol)} mm`),
  ],
  fehler: (p) => [{ ask: 1, v: spann(p.w) / 100, msg: 'Das ist die Spannweite. Sie enthält auch die Schieflage. Lege die Geraden schräg, durch Stelle 1 und Stelle 5.' }],
  tipps: (p) => [
    'Die Schieflage auf den Auflagen ist keine Formabweichung. Die Geraden dürfen schräg liegen.',
    `Die untere Gerade geht durch Stelle 1 (${hs(p.w[0])}) und Stelle 5 (${hs(p.w[4])}). Pro Stelle steigt sie um ${hs(p.s)} mm.`,
    `Gerade an den Stellen 2, 3, 4: ${[1, 2, 3].map((i) => hs(p.w[0] + p.s * i)).join(', ')}. Abstand zum Messwert: ${p.bow.slice(1, 4).map(mm).join(', ')} mm. Der grösste ist f<sub>G</sub>.`,
  ],
  loesung: (p) => [
    `a) Spannweite: ${hs(Math.max(...p.w))} − (${hs(Math.min(...p.w))}) = ${mm(spann(p.w))} mm. Darin steckt die Schieflage.`,
    `b) Gerade durch Stelle 1 und 5, Steigung ${hs(p.s)} mm pro Stelle. Abstände: ${p.bow.map(mm).join(' · ')} mm. Die parallele obere Gerade liegt ${mm(fG(p))} mm höher. f<sub>G</sub> = ${mm(fG(p))} mm.`,
    `c) ${fG(p) <= p.tol ? `${mm(fG(p))} mm ≤ ${mm(p.tol)} mm: gut.` : `${mm(fG(p))} mm > ${mm(p.tol)} mm: Ausschuss.`}`,
  ],
});

const p8 = task<{ n: number; o: number[] }>({
  id: 'p8', karte: 'verfahren', stufe: 1, familie: 'bild', title: 'Planglas: Streifen zählen', src: 'nach Fachkunde Metall S. 61',
  gen: () => ({ n: zufall(3, 7), o: mische(4) }),
  draw: (p) => B.planglas(p.n),
  text: () =>
    'Die Messfläche eines Endmasses wird mit einem Planglas geprüft. Das Licht bildet dunkle Streifen (Interferenz). Von einem Streifen zum nächsten ändert sich der Abstand zwischen Glas und Messfläche um etwa 0,3 µm.',
  asks: (p) => [
    { k: 'a) Wie viele dunkle Streifen siehst du?', unit: 'Stück', v: p.n, tol: 0.001 },
    { k: 'b) Abstandsänderung vom ersten bis zum letzten Streifen', unit: 'µm', v: (p.n - 1) * 0.3, tol: 0.02 },
    wahl('c) Wofür nimmt man ein Planglas?', p.o, 'Ebenheit sehr kleiner Messflächen', [
      ['Geradheit langer Führungsbahnen', 'Ein Planglas ist klein. Lange Bahnen prüft man mit Haarlineal, Messuhr oder Neigungsmessgerät.'],
      ['Rundheit kleiner Zylinderstifte', 'Rundheit prüft man im Prisma oder auf dem Formmessgerät.'],
      ['Parallelität grosser Grundplatten', 'Parallelität prüft man mit Messplatte und Feinzeiger.'],
    ]),
  ],
  fehler: (p) => [{ ask: 1, v: p.n * 0.3, msg: `Zwischen ${p.n} Streifen liegen nur ${p.n - 1} Abstände.` }],
  tipps: (p) => [
    'Zähle nur die dunklen Linien im Kreis.',
    `Zwischen ${p.n} Streifen liegen ${p.n - 1} Abstände.`,
    `${p.n - 1} · 0,3 µm = ${fmt((p.n - 1) * 0.3, 1)} µm.`,
  ],
  loesung: (p) => [
    `a) ${p.n} Streifen.`,
    `b) ${p.n - 1} Abstände · 0,3 µm = ${fmt((p.n - 1) * 0.3, 1)} µm. So fein kann man nur mit Licht prüfen.`,
    'c) Planglas: Ebenheit von Messflächen an Endmassen und Messschrauben.',
  ],
});

const p9 = task<{ n: number; L: number; o: number[] }>({
  id: 'p9', karte: 'verfahren', stufe: 2, familie: 'rechnen', title: 'Maschinenbett mit der Richtwaage', src: 'nach Fachkunde Metall S. 61',
  gen: () => ({ n: zufall(1, 4), L: pick([1.5, 2, 2.5, 3, 4]), o: mische(4) }),
  draw: (p) => B.richtwaage(p.n, `${fmt(p.L, 1)} m`),
  text: (p) =>
    `Ein Monteur stellt eine Maschine auf. Er legt eine Richtwaage auf das Bett (Länge ${fmt(p.L, 1)} m). Ein Teilstrich der Libelle entspricht 0,01 mm/m. Die Blase steht ${p.n} Teilstrich${p.n > 1 ? 'e' : ''} neben der Mitte.`,
  asks: (p) => [
    { k: 'a) Neigung', unit: 'mm/m', v: p.n * 0.01, d: 2 },
    { k: 'b) Höhenunterschied über die ganze Bettlänge', unit: 'mm', v: p.n * 0.01 * p.L, d: 3 },
    wahl('c) Wofür ist die Richtwaage vor allem da?', p.o, 'Maschinen waagrecht ausrichten', [
      ['Wellen auf Rundlauf prüfen', 'Rundlauf misst man mit der Messuhr, während die Welle dreht.'],
      ['Flächen auf Rauheit prüfen', 'Rauheit misst man mit dem Tastschnittgerät.'],
      ['Gewinde auf Steigung prüfen', 'Die Steigung prüft man mit Gewindeschablonen oder dem Koordinatenmessgerät.'],
    ]),
  ],
  fehler: (p) => [{ ask: 1, v: p.n * 0.01, msg: 'Das ist die Neigung pro Meter. Multipliziere mit der Länge in m.' }],
  tipps: (p) => [
    'Neigung = Anzahl Teilstriche · 0,01 mm/m.',
    'Höhenunterschied = Neigung · Länge in m.',
    `${fmt(p.n * 0.01, 2)} mm/m · ${fmt(p.L, 1)} m = ${fmt(p.n * 0.01 * p.L, 3)} mm.`,
  ],
  loesung: (p) => [
    `a) ${p.n} · 0,01 mm/m = ${fmt(p.n * 0.01, 2)} mm/m.`,
    `b) ${fmt(p.n * 0.01, 2)} mm/m · ${fmt(p.L, 1)} m = ${fmt(p.n * 0.01 * p.L, 3)} mm.`,
    'c) Richtwaagen (Wasserwaagen) richten Maschinen waagrecht aus. Für sehr kleine Neigungen gibt es elektronische Neigungsmessgeräte (bis 0,001 mm/m).',
  ],
});

// ---------- Karte «rund»: Rundheit, Rundlauf, Koaxialität ----------
const FALL = [
  { alpha: 90 as const, n: 2 as const, k: 1, wo: 'im 90°-Prisma', form: 'Oval (n = 2)' },
  { alpha: 90 as const, n: 3 as const, k: 2, wo: 'im 90°-Prisma', form: '3-Bogen-Gleichdick (n = 3)' },
  { alpha: 180 as const, n: 2 as const, k: 2, wo: 'auf der Messplatte (180°, Zweipunktmessung)', form: 'Oval (n = 2)' },
];
interface PRund { f: number; w: number[]; tol: number }
const fK = (p: PRund) => spann(p.w) / FALL[p.f].k;
const p3 = task<PRund>({
  id: 'p3', karte: 'rund', stufe: 2, familie: 'rechnen', title: 'Rundheit im Prisma', src: 'nach Fachkunde Metall S. 63–64',
  gen() {
    const f = zufall(0, 2), k = FALL[f].k;
    const sp = k * zufall(1, 4);
    const lo = -zufall(0, 3);
    // Messreihe passt zur Form: 3 Bögen wechseln alle 60° zwischen hoch und tief, das Oval wiederholt sich nach 180°
    const teil = FALL[f].n === 3 ? [[lo, lo + sp], [lo + sp, lo]][zufall(0, 1)] : mische(3).map((i) => [lo, lo + sp, zufall(lo, lo + sp)][i]);
    const w = Array.from({ length: 6 }, (_, i) => teil[i % teil.length]);
    return { f, w, tol: pick([1, 2, 3]) };
  },
  draw: (p) => B.prismaRundheit(FALL[p.f].alpha, FALL[p.f].n, p.w[0]),
  text: (p) =>
    `Eine Welle mit Rundheitstoleranz t<sub>K</sub> = ${mm(p.tol)} mm liegt ${FALL[p.f].wo}. Beim Drehen zählst du die Höchstwerte: Es ist ein ${FALL[p.f].form}. Anzeigen bei einer Umdrehung:` +
    tabelle(['Winkel', '0°', '60°', '120°', '180°', '240°', '300°'], [['Anzeige in mm', ...p.w.map(hs)]]) +
    '<small>Korrekturwerte k nach Fachkunde: Oval im 90°-Prisma k = 1 · 3-Bogen-Gleichdick im 90°-Prisma k = 2 · Oval auf der Messplatte (Zweipunkt) k = 2.</small>',
  asks: (p) => [
    { k: 'a) Korrekturwert k', unit: '', v: FALL[p.f].k, tol: 0.001 },
    { k: 'b) Rundheitsabweichung f<sub>K</sub> = (A<sub>max</sub> − A<sub>min</sub>) : k', unit: 'mm', v: fK(p) / 100, d: 3 },
    urteil('c) Ist die Welle gut?', fK(p) <= p.tol, `${mm(fK(p))} mm`, `${mm(p.tol)} mm`),
  ],
  fehler: (p) => (FALL[p.f].k === 1 ? [] : [{ ask: 1, v: spann(p.w) / 100, msg: `Noch durch k = ${FALL[p.f].k} teilen. Die Anzeige ist hier doppelt so gross wie die Rundheitsabweichung.` }]),
  tipps: (p) => [
    'Zuerst k aus der Liste unter der Tabelle holen.',
    `A<sub>max</sub> = ${hs(Math.max(...p.w))}, A<sub>min</sub> = ${hs(Math.min(...p.w))}. Negative Werte zählen mit.`,
    `f<sub>K</sub> = ${mm(spann(p.w))} : ${FALL[p.f].k} = ${mm(fK(p))} mm.`,
  ],
  loesung: (p) => [
    `a) ${FALL[p.f].form} ${FALL[p.f].wo}: k = ${FALL[p.f].k}.`,
    `b) f<sub>K</sub> = (${hs(Math.max(...p.w))} − (${hs(Math.min(...p.w))})) : ${FALL[p.f].k} = ${mm(fK(p))} mm.`,
    `c) ${fK(p) <= p.tol ? `${mm(fK(p))} mm ≤ ${mm(p.tol)} mm: gut.` : `${mm(fK(p))} mm > ${mm(p.tol)} mm: Ausschuss.`} Ein 3-Bogen-Gleichdick sieht man auf der Messplatte gar nicht.`,
  ],
});

interface PLauf { e: [number, number][]; tol: number; k: number }
const fL = (e: [number, number]) => e[1] - e[0];
const fLmax = (p: PLauf) => Math.max(...p.e.map(fL));
const p4 = task<PLauf>({
  id: 'p4', karte: 'rund', stufe: 2, familie: 'rechnen', title: 'Rundlauf in drei Messebenen', src: 'nach Fachkunde Metall S. 64 und 66',
  gen() {
    const tol = pick([3, 4, 5]);
    const e = [0, 1, 2].map(() => {
      const lo = -zufall(0, 4);
      return [lo, lo + zufall(1, tol + 2)] as [number, number];
    });
    return { e, tol, k: zufall(0, 2) };
  },
  draw: (p) => B.rundlaufBild('prismen', 'lauf', mm(p.tol), p.e[2][1]),
  text: (p) =>
    `Eine Getriebewelle liegt mit den Lagerzapfen A und B in Prismen. Gefordert: Rundlauf t<sub>L</sub> = ${mm(p.tol)} mm zu A-B. Die Welle wird eine ganze Umdrehung gedreht, in drei Messebenen.` +
    tabelle(['Messebene', 'A<sub>max</sub> in mm', 'A<sub>min</sub> in mm'], p.e.map((x, i) => [i + 1, hs(x[1]), hs(x[0])])),
  asks: (p) => [
    { k: `a) Rundlaufabweichung f<sub>L</sub> in Messebene ${p.k + 1}`, unit: 'mm', v: fL(p.e[p.k]) / 100 },
    { k: 'b) Massgebende Rundlaufabweichung der Welle', unit: 'mm', v: fLmax(p) / 100 },
    urteil('c) Ist die Welle gut?', fLmax(p) <= p.tol, `${mm(fLmax(p))} mm`, `${mm(p.tol)} mm`),
  ],
  fehler: (p) => [
    { ask: 0, v: p.e[p.k][1] / 100, msg: 'Das ist nur A<sub>max</sub>. f<sub>L</sub> = A<sub>max</sub> − A<sub>min</sub>.' },
    { ask: 1, v: p.e.reduce((s, x) => s + fL(x), 0) / 300, msg: 'Nicht mitteln. Die grösste Abweichung aller Messebenen zählt.' },
  ].filter((f) => Math.abs(f.v - (f.ask === 0 ? fL(p.e[p.k]) : fLmax(p)) / 100) > 0.002),
  tipps: () => ['f<sub>L</sub> = A<sub>max</sub> − A<sub>min</sub> in jeder Messebene.', 'Massgebend ist die grösste Abweichung aller Ebenen.', 'Diese mit t<sub>L</sub> vergleichen.'],
  loesung: (p) => [
    ...p.e.map((x, i) => `Ebene ${i + 1}: ${hs(x[1])} − (${hs(x[0])}) = ${mm(fL(x))} mm.`),
    `Massgebend: ${mm(fLmax(p))} mm. ${fLmax(p) <= p.tol ? 'Gut' : 'Ausschuss'} (t<sub>L</sub> = ${mm(p.tol)} mm). In Prismen an A und B dreht die Welle wie später in den Wälzlagern: funktionsgerecht.`,
  ],
});

interface PKoax { tol: number; f: number }
const KOAX_OPTS = ['Gut, keine weitere Messung nötig', 'Genauer messen, z. B. Formmessgerät', 'Ausschuss, ohne weitere Messung'];
const p5 = task<PKoax>({
  id: 'p5', karte: 'rund', stufe: 3, familie: 'umgekehrt', title: 'Koaxialität ersatzweise über den Rundlauf', src: 'nach Fachkunde Metall S. 66–67',
  gen() {
    const tol = pick([4, 6, 8, 10]);
    return { tol, f: zufall(2, tol + 4) };
  },
  draw: (p) => B.rundlaufBild('prismen', 'koaxialitaet', mm(p.tol), p.f),
  text: (p) =>
    `Gefordert: Koaxialität ⌀${mm(p.tol)} mm zu A-B. Ein Formmessgerät ist nicht frei. Du misst darum den Rundlauf am tolerierten Teil. Grösste Rundlaufabweichung: f<sub>L</sub> = ${mm(p.f)} mm. Die Rundheit ist gut, die Uhr zeigt also vor allem den Achsenversatz.`,
  asks: (p) => [
    { k: 'a) Achsenversatz (ungefähr)', unit: 'mm', v: p.f / 200, d: 3 },
    { k: 'b) Grösster erlaubter Achsenversatz', unit: 'mm', v: p.tol / 200, d: 3 },
    { kind: 'choice', k: 'c) Was machst du?', opts: KOAX_OPTS, a: p.f <= p.tol ? 0 : 1,
      why: p.f <= p.tol
        ? [undefined, 'Nicht nötig: Der Rundlauf liegt schon innerhalb der Koaxialitätstoleranz.', 'Nein: Der Rundlauf liegt innerhalb der Koaxialitätstoleranz.']
        : ['Nein: Der Rundlauf ist grösser als die Koaxialitätstoleranz. Das ist aber nur eine Näherung.', undefined, 'Zu schnell: Die Ersatzmessung ist nur eine Näherung. Erst genauer messen.'] },
  ],
  fehler: (p) => [
    { ask: 0, v: p.f / 100, msg: 'Beim Drehen geht die Achse auf beide Seiten. Die Uhr zeigt den doppelten Versatz: durch 2 teilen.' },
    { ask: 1, v: p.tol / 100, msg: 'Die Zone ⌀ ist ein Röhrchen um die Bezugsachse. Der Versatz darf nur den halben Durchmesser betragen.' },
  ],
  tipps: (p) => [
    'Die versetzte Achse kreist um die Bezugsachse. Die Uhr sieht den Versatz einmal nach oben, einmal nach unten.',
    `Versatz ≈ f<sub>L</sub> : 2 = ${mm(p.f)} : 2. Erlaubt: t<sub>KO</sub> : 2 = ${mm(p.tol)} : 2.`,
    'Gleichwertig: f<sub>L</sub> mit t<sub>KO</sub> vergleichen. Erst bei Überschreitung genauer messen.',
  ],
  loesung: (p) => [
    `a) Versatz ≈ ${mm(p.f)} : 2 = ${mm(p.f / 2)} mm. b) Erlaubt: ${mm(p.tol)} : 2 = ${mm(p.tol / 2)} mm.`,
    p.f <= p.tol
      ? `c) ${mm(p.f / 2)} mm ≤ ${mm(p.tol / 2)} mm: gut. Die einfache Rundlaufmessung genügt.`
      : `c) ${mm(p.f / 2)} mm > ${mm(p.tol / 2)} mm. Die Ersatzmessung ist nur eine Näherung (auch Rundheitsfehler stecken drin). Darum genauer messen, z. B. auf dem Formmessgerät.`,
  ],
});

const p6 = task<{ o: number[][] }>({
  id: 'p6', karte: 'rund', stufe: 2, familie: 'fehler', title: 'Richtig aufnehmen und ausrichten', src: 'nach Fachkunde Metall S. 58, 66 und 68',
  gen: () => ({ o: reihen() }),
  draw: () => B.rundlaufBild('spitzen', 'lauf', '0,03', 2),
  text: () => 'Eine Getriebewelle läuft später in zwei Wälzlagern an den Zapfen A und B. Gefordert ist der Rundlauf des Mittelteils zu A-B.',
  asks: (p) => [
    wahl('a) Ein Kollege spannt die Welle am Mittelteil und misst den Rundlauf am Zapfen A. Was ist falsch?', p.o[0], 'Bezug und toleriertes Element vertauscht', [
      ['Messuhr steht nicht senkrecht zur Fläche', 'Das kann auch stören. Der grosse Fehler ist aber: Er misst am falschen Element.'],
      ['Rundlauf nur zwischen Spitzen messbar', 'Rundlauf misst man auch in Prismen, oft sogar besser.'],
      ['Mittelteil vorher nicht entgratet', 'Entgraten ist gut, ändert aber nichts an der falschen Aufnahme.'],
    ]),
    wahl('b) Welche Aufnahme ist funktionsgerechter?', p.o[1], 'in Prismen an den Lagerzapfen A und B', [
      ['zwischen Spitzen in den Zentrierbohrungen', 'Zwischen Spitzen ist die Achse die Drehachse der Fertigung, nicht die der Lager. Das gibt eine zu kleine Abweichung.'],
      ['im Dreibackenfutter am Mittelteil', 'Dann wäre das tolerierte Element gespannt. Das ist unzulässig.'],
      ['auf der Messplatte ohne Prismen', 'Ohne Prismen dreht die Welle nicht um A-B.'],
    ]),
    wahl('c) Was wird bei einer Lageprüfung auf dem Formmessgerät ausgerichtet?', p.o[2], 'das Bezugselement', [
      ['das tolerierte Element', 'Das richtet man bei der Formprüfung aus, zum Beispiel bei der Rundheit.'],
      ['der Messtaster allein', 'Der Taster steht möglichst senkrecht zur Fläche. Ausgerichtet wird das Werkstück.'],
      ['der grösste Durchmesser', 'Nicht der Durchmesser zählt, sondern welches Element der Bezug ist.'],
    ]),
    wahl('d) Wo misst man den Planlauf an einer Stirnfläche?', p.o[3], 'möglichst am grössten Radius', [
      ['möglichst am kleinsten Radius', 'Innen ist die Abweichung am kleinsten. Man sucht die grösste.'],
      ['möglichst genau auf der Achse', 'Auf der Achse bewegt sich eine schiefe Fläche gar nicht.'],
      ['möglichst am mittleren Radius', 'Die grösste Planlaufabweichung erwartet man aussen.'],
    ]),
  ],
  tipps: () => [
    'Der Bezug bestimmt die Drehachse. Er wird aufgenommen oder ausgerichtet.',
    'Funktionsgerecht heisst: Das Teil dreht beim Prüfen so wie später in der Maschine.',
    'Eine schiefe Stirnfläche wackelt aussen am meisten.',
  ],
  loesung: () => [
    'a) Unzulässig: Das tolerierte Element wurde gespannt, gemessen wurde am Bezug. Es muss umgekehrt sein.',
    'b) In Prismen an A und B dreht die Welle wie in den Wälzlagern. Zwischen Spitzen ist die Achse die der Fertigung.',
    'c) Lageprüfung: Bezugselement ausrichten. Formprüfung: toleriertes Element ausrichten.',
    'd) Planlauf am grössten Radius messen: Dort ist die grösste Abweichung zu erwarten.',
  ],
});

const p10 = task<{ o: number[][] }>({
  id: 'p10', karte: 'rund', stufe: 2, familie: 'bild', title: 'Formmessgerät: Profil auswerten', src: 'nach Fachkunde Metall S. 65',
  gen: () => ({ o: reihen() }),
  draw: () => B.rundheitsprofil(),
  text: () => 'Ein Formmessgerät tastet eine Welle beim Drehen ab. Der Rechner zeichnet das Rundheitsprofil und legt zwei Kreise mit gemeinsamer Mitte darum.',
  asks: (p) => [
    wahl('a) Was ist die Rundheitsabweichung f<sub>K</sub>?', p.o[0], 'Abstand der beiden Kreise', [
      ['Radius des äusseren Kreises', 'Der Radius ist ein Mass, keine Formabweichung.'],
      ['Durchmesser des inneren Kreises', 'Der Durchmesser ist ein Mass, keine Formabweichung.'],
      ['Abstand der Mitte zum Profil', 'Das ist ungefähr der Radius. f<sub>K</sub> ist die Breite des Rings.'],
    ]),
    wahl('b) Welches Auswerteverfahren ist der Standard?', p.o[1], 'LSCI: Kreis der kleinsten Quadrate', [
      ['MZCI: Ring mit kleinster Breite', 'MZCI ist wählbar, aber nicht das Standardverfahren am Gerät.'],
      ['MICI: grösster einbeschriebener Kreis', 'MICI nimmt den Pferchkreis. Wählbar, aber nicht der Standard.'],
      ['MCCI: kleinster umschriebener Kreis', 'MCCI nimmt den Hüllkreis. Wählbar, aber nicht der Standard.'],
    ]),
    wahl('c) Warum ist LSCI robust?', p.o[2], 'Es berücksichtigt alle Profilpunkte.', [
      ['Es nimmt nur den höchsten Punkt.', 'Gerade das nicht. Einzelne Spitzen haben bei LSCI wenig Einfluss.'],
      ['Es nimmt nur den tiefsten Punkt.', 'Gerade das nicht. Einzelne Täler haben bei LSCI wenig Einfluss.'],
      ['Es misst nur an drei Punkten.', 'Das Gerät nimmt bis 3600 Punkte pro Umdrehung.'],
    ]),
    wahl('d) Das Teil ist schief und versetzt gespannt. Wie richtest du es aus?', p.o[3], 'zuerst kippen, dann zentrieren', [
      ['zuerst zentrieren, dann kippen', 'Kippen verschiebt die Mitte wieder. Darum zuerst kippen.'],
      ['nur zentrieren, nicht kippen', 'Eine schiefe Achse gibt in jeder Höhe eine andere Mitte.'],
      ['nur kippen, nicht zentrieren', 'Dann steht die Achse zwar gerade, aber neben der Messachse.'],
    ]),
    wahl('e) Welches globale Grössenmass passt zum Hüllkreis (MCCI)?', p.o[4], 'kleinstes umschriebenes Element', [
      ['grösstes einbeschriebenes Element', 'Das passt zum Pferchkreis (MICI).'],
      ['kleinste Abweichungsquadrate', 'Das passt zum Ausgleichskreis (LSCI).'],
      ['Minimax-Kriterium (Tschebyschow)', 'Das passt zum Ring mit kleinster Breite (MZCI).'],
    ]),
  ],
  tipps: () => [
    'f<sub>K</sub> = radialer Abstand zweier Kreise mit gleicher Mitte, die das Profil einschliessen.',
    'LSCI = kleinste Quadrate (Ausgleichskreis). MICI = grösster einbeschriebener Kreis (Pferchkreis). MCCI = kleinster umschriebener Kreis (Hüllkreis). MZCI = Ring mit kleinster Breite.',
    'Ausrichten: kippen, dann zentrieren. Die Auswerteverfahren geben Unterschiede im µm-Bereich.',
  ],
  loesung: () => [
    'a) f<sub>K</sub> ist der Abstand der zwei konzentrischen Kreise, die das Profil einschliessen.',
    'b) und c) Standard ist LSCI (Least Square Circle). Weil alle Punkte zählen, haben einzelne Ausreisser wenig Einfluss.',
    'd) Zuerst kippen, dann zentrieren. Je genauer ausgerichtet, desto genauer die Messung.',
    'e) Hüllkreis = kleinstes umschriebenes Element (GN), Pferchkreis = grösstes einbeschriebenes (GX), LSCI = Gauss (GG), MZCI = Minimax (GC).',
  ],
});

const p11 = task<{ o: number[][] }>({
  id: 'p11', karte: 'rund', stufe: 3, familie: 'waswaere', title: 'Ersatzweise prüfen', src: 'nach Fachkunde Metall S. 66–67 (Tabelle 1)',
  gen: () => ({ o: reihen() }),
  draw: () => B.rundlaufBild('prismen', 'koaxialitaet', '0,04', 3),
  loesungsbild: () => ersatzTabelle(),
  text: () =>
    'Zylindrizität und Koaxialität sind ohne Formmessgerät schwer zu messen. In der Werkstatt prüft man darum oft einfachere Teilmerkmale (Komponenten).',
  asks: (p) => [
    wahl('a) Aus welchen Abweichungen setzt sich die Zylindrizitätsabweichung zusammen?', p.o[0], 'Rundheit, Geradheit und Parallelität', [
      ['Rundheit, Ebenheit und Rechtwinkligkeit', 'Ebenheit und Rechtwinkligkeit betreffen ebene Flächen, nicht den Mantel.'],
      ['Rundlauf, Planlauf und Koaxialität', 'Das sind Lauf- und Ortstoleranzen mit Bezug. Zylindrizität hat keinen Bezug.'],
      ['Geradheit, Symmetrie und Position', 'Symmetrie und Position sind Ortstoleranzen mit Bezug.'],
    ]),
    wahl('b) Welche Komponenten prüft man laut Fachkunde ersatzweise für die Zylindrizität?', p.o[1], 'Geradheit, Rundheit und Parallelität', [
      ['Geradheit, Rundheit und Rundlauf', 'Das sind die Komponenten für den Gesamtrundlauf. Rundlauf hat einen Bezug.'],
      ['Geradheit, Ebenheit und Parallelität', 'Ebenheit betrifft ebene Flächen, nicht den Zylindermantel.'],
      ['Rundheit, Planlauf und Parallelität', 'Der Planlauf gehört zur Planfläche, nicht zum Mantel.'],
    ]),
    wahl('c) Welche Komponenten prüft man ersatzweise für die Koaxialität?', p.o[2], 'Rundlauf und Gesamtrundlauf', [
      ['Rundheit und Gesamtrundlauf', 'Die Rundheit sagt nichts über die Lage der Achse.'],
      ['Rundlauf und Geradheit', 'Die Geradheit sagt nichts über den Versatz der Achse.'],
      ['Planlauf und Gesamtrundlauf', 'Der Planlauf prüft die Planfläche, nicht die Achse.'],
    ]),
    wahl('d) Welche Komponenten prüft man ersatzweise für den Gesamtplanlauf?', p.o[3], 'Rechtwinkligkeit, Planlauf und Ebenheit', [
      ['Parallelität, Planlauf und Ebenheit', 'Parallelität braucht eine Bezugsfläche, keine Drehachse.'],
      ['Rechtwinkligkeit, Rundlauf und Ebenheit', 'Der Rundlauf gehört zum Mantel, nicht zur Planfläche.'],
      ['Rechtwinkligkeit, Planlauf und Rundheit', 'Die Rundheit gehört zum Mantel, nicht zur Planfläche.'],
    ]),
    wahl('e) Die Ersatzprüfung zeigt eine Überschreitung. Was jetzt?', p.o[4], 'mit dem genaueren Verfahren nachmessen', [
      ['das Teil sofort als Ausschuss ablegen', 'Die Ersatzprüfung ist nur eine Näherung. Vor dem Urteil genauer messen.'],
      ['die Toleranz in der Zeichnung vergrössern', 'Die Zeichnung ist bestimmend. Die prüfende Person ändert sie nicht.'],
      ['die Ersatzprüfung einfach wiederholen', 'Dieselbe Näherung gibt wieder dasselbe Resultat. Es braucht ein genaueres Verfahren.'],
    ]),
  ],
  tipps: () => [
    'Zylindrizität = Rundheit in den Querschnitten + Geradheit und Parallelität der Mantellinien.',
    'Fachkunde S. 67, Tabelle 1: Koaxialität → Rundlauf, Gesamtrundlauf. Gesamtplanlauf → Rechtwinkligkeit, Planlauf, Ebenheit.',
    'Ersatzprüfung zuerst. Erst bei Überschreitung das aufwendige Verfahren.',
  ],
  loesung: () => [
    'a) Zylindrizität (Fachkunde auch: Zylinderform): Rundheit, Geradheit und Parallelität der Mantellinien. b) Ersatzweise prüft man genau diese drei: Geradheit, Rundheit, Parallelität.',
    'c) Koaxialität ersatzweise über Rundlauf und Gesamtrundlauf (Versatz ≈ f<sub>L</sub> : 2).',
    'd) Gesamtplanlauf ersatzweise über Rechtwinkligkeit, Planlauf und Ebenheit (Fachkunde S. 67, Tabelle 1).',
    'e) Erst bei einer Überschreitung genauer messen (Formmessgerät, Koordinatenmessgerät).',
  ],
});


/** Pool für falsche Komponenten (nahe Verwandte). */
const KOMP_POOL = ['Geradheit', 'Ebenheit', 'Rundheit', 'Parallelität', 'Rundlauf', 'Planlauf', 'Rechtwinkligkeit', 'Gesamtrundlauf'];
const listeText = (k: string[]) => (k.length === 1 ? k[0] : `${k.slice(0, -1).join(', ')} und ${k[k.length - 1]}`);

const p12 = task<{ i: number; falsch: string[][]; o: number[][] }>({
  id: 'p12', karte: 'rund', stufe: 2, familie: 'bild', title: 'Tabelle: ersatzweise prüfbare Komponenten', src: 'nach Fachkunde Metall S. 67, Tabelle 1',
  gen: () => {
    const i = pick([0, 1, 2, 3, 4, 5]), k = ERSATZ[i].komp;
    const falsch: string[][] = [];
    const frei = KOMP_POOL.filter((x) => !k.includes(x));
    for (const j of mische(k.length * frei.length)) {
      const v = k.slice(); v[j % k.length] = frei[Math.floor(j / k.length)];
      if (falsch.length < 3 && !falsch.some((f) => f.join() === v.join())) falsch.push(v);
    }
    return { i, falsch, o: reihen() };
  },
  draw: (p) => ersatzTabelle(p.i),
  text: (p) => `Die Tabelle aus der Fachkunde zeigt, welche einfacheren Merkmale man ersatzweise prüft. Was gehört in die Zeile «${ERSATZ[p.i].name}»?`,
  asks: (p) => [wahl('Komponenten', p.o[0], listeText(ERSATZ[p.i].komp), p.falsch.map((f) => [listeText(f), `Nicht ganz. Für ${ERSATZ[p.i].name} gilt: ${listeText(ERSATZ[p.i].komp)}.`] as [string, string]))],
  tipps: () => ['Formtoleranz an der Fläche (Ebenheit): eine einfachere Form prüfen.', 'Am Mantel: Geradheit, Rundheit. Mit Drehachse: Rundlauf. An der Planfläche: Planlauf, Rechtwinkligkeit.'],
  loesung: (p) => [`${ERSATZ[p.i].name}: ${listeText(ERSATZ[p.i].komp)}.`, ...ERSATZ.map((r) => `${r.name} → ${r.komp.join(', ')}`)],
  loesungsbild: () => ersatzTabelle(),
});

export const PRUEFUNG: Task[] = [p1, p2, p7, p8, p9, p3, p4, p5, p6, p10, p11, p12] as Task[];
