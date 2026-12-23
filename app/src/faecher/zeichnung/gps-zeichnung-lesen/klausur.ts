// Probeklausur «GPS» (30 P) über die GPS-Kapitel: Ganze Zeichnung lesen, Materialbedingungen, Richtung und Ort,
// Lochbilder und Position, Bezüge, Geometrische Tolerierung. Stil Teilprüfung: kurze Teilfragen, 1 P pro Teilfrage.
// Begriffe und Namen nach Normen-Auszug S. 113–142 (Ausnahme Zylindrizität, Elias 22.12.). Bilder aus den GPS-Kapiteln.
// Eigene Werte. Alle Resultate werden hier gerechnet, Werte geprüft in tests/zeichnung-klausuren.test.ts.
import { task, type ChoiceAsk, type NumAsk, type Task } from '../../../core/types';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ARTEN, SYMBOLE, z, type Art, type SymId } from '../../../core/gps';
import { blatt } from '../../../core/draw/svg';
import { symbol } from '../../../core/draw/gps';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { tabelle } from '../gps-werkstatt/aufgaben';
import { mmvs, tZulM } from '../gps-material/aufgaben';
import { grundplatte } from '../gps-material/bilder';
import { keilstueck, planPruefen } from '../gps-richtung-ort/bilder';
import { einfacherLauf, gesamtLauf, neigungsAbweichung, spann, zulWinkelfehler } from '../gps-richtung-ort/rechnen';
import { lochplatte } from '../gps-position/bilder';
import { aufnahme321 } from '../bezuege/bilder';
import { flansch, konsole } from './bilder';

const SRC = 'Probeklausur GPS';
const reihen = (n: number) => Array.from({ length: n }, () => mische(6));
/** Hundertstel → Text kurz, z. B. 10 → «0,1» */
const h = (n: number) => fmt(n / 100, 3);
/** Hundertstel → Text mit 2 Stellen */
const f2 = (n: number) => (n / 100).toFixed(2).replace('.', ',');
/** Tausendstel → Text mit 3 Stellen und Vorzeichen */
const um = (n: number) => (n < 0 ? '−' : n > 0 ? '+' : '') + (Math.abs(n) / 1000).toFixed(3).replace('.', ',');
/** Hundertstel → Text mit 2 Stellen und Vorzeichen */
const hs = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + (Math.abs(n) / 100).toFixed(2).replace('.', ',');
const mm = (k: string, n: number): NumAsk => ({ k, unit: 'mm', v: n / 100, d: 2, exakt: true });
const urteil = (k: string, gut: boolean, warum: string): ChoiceAsk => ({
  kind: 'choice', k, opts: ['Gut', 'Ausschuss'], a: gut ? 0 : 1, why: gut ? [undefined, warum] : [warum, undefined],
});

// ---------- 1: Symbol erkennen ----------
const ZEICHEN: Record<SymId, string> = {
  geradheit: 'einen waagrechten Strich', ebenheit: 'ein schräges Parallelogramm', rundheit: 'einen Kreis', zylinderform: 'einen Kreis zwischen zwei schrägen Strichen',
  linienprofil: 'einen offenen Bogen', flaechenprofil: 'einen geschlossenen Bogen', parallelitaet: 'zwei schräge Striche', rechtwinkligkeit: 'ein auf dem Kopf stehendes T',
  neigung: 'einen spitzen Winkel', position: 'einen Kreis mit Kreuz', koaxialitaet: 'zwei Kreise ineinander', symmetrie: 'drei waagrechte Striche',
  lauf: 'einen schrägen Pfeil', gesamtlauf: 'zwei schräge Pfeile',
};
const SYM: SymId[] = ['geradheit', 'ebenheit', 'rundheit', 'zylinderform', 'linienprofil', 'flaechenprofil', 'parallelitaet', 'rechtwinkligkeit', 'neigung', 'position', 'koaxialitaet', 'symmetrie', 'lauf', 'gesamtlauf'];
const NACH_ART = (a: Art) => SYM.filter((s) => SYMBOLE[s].art === a).map((s) => SYMBOLE[s].n).join(', ');
const BEZUG = { nie: 'nie mit Bezug', immer: 'immer mit Bezug', frei: 'mit oder ohne Bezug' } as const;
const BEZUG_WARUM = {
  nie: 'Formtoleranzen haben nie einen Bezug. Sie prüfen nur die Form des Elements selbst.',
  immer: 'Richtungs-, Lauf-, Koaxialitäts- und Symmetrietoleranzen brauchen immer einen Bezug.',
  frei: 'Profile und Position gibt es mit und ohne Bezug.',
};

interface P1 { s: SymId; andere: SymId[]; arten: Art[]; o: number[][] }
const gpk1 = task<P1>({
  id: 'gpk1', karte: 'klausur', stufe: 1, familie: 'bild', title: 'Klausur 1: Symbol erkennen (3 P)', src: `${SRC}; NA S. 127`,
  gen() {
    const s = pick(SYM);
    const andere = mischen(SYM.filter((x) => x !== s)).slice(0, 3);
    const arten = mischen((Object.keys(ARTEN) as Art[]).filter((a) => a !== SYMBOLE[s].art)).slice(0, 3);
    return { s, andere, arten, o: reihen(3) };
  },
  draw(p) {
    const s = blatt(130, 'Ein Symbol der geometrischen Tolerierung');
    symbol(s, p.s, 320, 65, 80);
    return s;
  },
  text: () => 'Das Bild zeigt ein Symbol aus dem Toleranzindikator.',
  asks: (p) => [
    wahl('a) Wie heisst die Toleranz?', p.o[0], SYMBOLE[p.s].n, p.andere.map((x) => [SYMBOLE[x].n, `${SYMBOLE[x].n} hat als Zeichen ${ZEICHEN[x]}.`] as [string, string])),
    wahl('b) Zu welcher Art gehört sie?', p.o[1], ARTEN[SYMBOLE[p.s].art], p.arten.map((a) => [ARTEN[a], `${ARTEN[a]}: ${NACH_ART(a)}.`] as [string, string])),
    wahl('c) Wird sie mit Bezug angegeben?', p.o[2], BEZUG[SYMBOLE[p.s].bezug],
      (['nie', 'immer', 'frei'] as const).filter((b) => b !== SYMBOLE[p.s].bezug).map((b) => [BEZUG[b], BEZUG_WARUM[SYMBOLE[p.s].bezug]] as [string, string])),
  ],
  tipps: () => ['Stell dir vor, was das Zeichen zeigt: eine Linie, eine Fläche, einen Kreis, einen Winkel.', 'Form: Gerade, Ebene, Kreis, Zylinder. Richtung: ∥ ⊥ ∠. Ort: ⌖ ◎ und Symmetrie. Lauf: Pfeile.', 'Formtoleranzen brauchen nie einen Bezug.'],
  loesung: (p) => [
    `a) Das Zeichen (${ZEICHEN[p.s]}) heisst ${SYMBOLE[p.s].n}.`,
    `b) ${ARTEN[SYMBOLE[p.s].art]}. Dazu gehören: ${NACH_ART(SYMBOLE[p.s].art)}.`,
    `c) ${BEZUG[SYMBOLE[p.s].bezug]}: ${BEZUG_WARUM[SYMBOLE[p.s].bezug]}`,
  ],
});

// ---------- 2 und 3: Lagerflansch lesen ----------
interface F { tE: string; tR: string; tK: string; tP: string; r: number[]; o: number[][] }
const genF = (): F => ({ tE: pick(['0,02', '0,03']), tR: pick(['0,02', '0,04']), tK: pick(['0,03', '0,05']), tP: pick(['0,1', '0,2']), r: mische(5).slice(0, 3), o: reihen(3) });
const FLANSCH = 'Der Lagerflansch liegt mit der Planfläche am Gehäuse an. Der Ansatz ⌀70 g6 zentriert ihn, in ⌀47 H7 sitzt ein Kugellager. Vier Schrauben halten ihn.';

const gpk2 = task<F>({
  id: 'gpk2', karte: 'klausur', stufe: 2, familie: 'bild', title: 'Klausur 2: Angaben am Lagerflansch (3 P)', src: `${SRC}; NA S. 131, 134–135`,
  gen: genF,
  draw: (p) => flansch({ ...p, nr: true }),
  text: () => `${FLANSCH} Lies die Angaben 2 bis 4.`,
  asks: (p) => [
    wahl('a) Angabe 2: Welches Element ist toleriert?', p.o[0], 'die Achse von ⌀70 g6', [
      ['die Mantelfläche von ⌀70 g6', 'Der Pfeil steht in Verlängerung der Masslinie. Das heisst Achse, nicht Fläche.'],
      ['die Achse von ⌀47 H7', 'Angabe 2 steht an der Masslinie von ⌀70 g6.'],
      ['die Stirnfläche von ⌀70 g6', 'Dann müsste der Pfeil auf die Stirnfläche oder ihre Hilfslinie zeigen.'],
    ]),
    wahl('b) Angabe 3: Wozu ist die Lagerbohrung koaxial?', p.o[1], 'zur Achse von ⌀70 g6', [
      ['zur Planfläche am Flansch', 'Die Planfläche ist Bezug A. In Angabe 3 steht nur B.'],
      ['zur Mantelfläche von ⌀70 g6', 'Das Dreieck B steht in Verlängerung der Masslinie: Bezug ist die Achse.'],
      ['zur Achse des Lochkreises', 'Der Lochkreis ⌀85 ist ein theoretisch genaues Mass ohne Bezugsbuchstaben.'],
    ]),
    wahl(`c) Angabe 4: Was heisst «CZ» hinter ⌀${p.tP}?`, p.o[2], 'eine gemeinsame Zone für alle vier Bohrungen', [
      ['eine eigene Zone für jede Bohrung', 'Das wäre SZ, getrennte Zonen. CZ hält die Bohrungen auch untereinander fest.'],
      ['eine zylindrische Zone für jede Bohrung', 'Die Zylinderform der Zone sagt das ⌀ vor dem Wert, nicht CZ.'],
      ['eine Zone nur für die obere Bohrung', '«4×» und CZ gelten für alle vier Bohrungen zusammen.'],
    ]),
  ],
  tipps: () => ['Pfeil in Verlängerung der Masslinie: Achse. Seitlich davon: Fläche.', 'Lies den Bezug im letzten Feld und suche das Dreieck mit diesem Buchstaben.', 'CZ = combined zone, SZ = separate zones.'],
  loesung: (p) => [
    `a) Angabe 2, Rechtwinkligkeit ⌀${p.tR} zu A: Der Pfeil steht in Verlängerung der Masslinie ⌀70 g6. Toleriert ist die Achse.`,
    `b) Angabe 3, Koaxialität ⌀${p.tK} zu B: Bezug B ist die Achse von ⌀70 g6.`,
    `c) Position ⌀${p.tP} CZ zu A und B: Die vier Zonen bilden eine gemeinsame Zone. So liegen die Bohrungen auch zueinander richtig.`,
  ],
  loesungsbild: (p) => flansch({ ...p, nr: true, mark: true }),
});

const ART_MASS = ['theoretisch genaues Mass', 'Hilfsmass', 'Grössenmass', 'Abstand (kein Grössenmass)'] as const;
const MASSE: { t: string; a: number; w: string }[] = [
  { t: '[⌀85] im Rechteck', a: 0, w: 'Das Rechteck heisst theoretisch genau. Die Position der Bohrungen begrenzt die Abweichung.' },
  { t: '(31) in Klammern', a: 1, w: 'Runde Klammern: nur zur Information, ohne Toleranz.' },
  { t: '⌀35', a: 2, w: 'Ein Zylinder mit Durchmesser ist ein Grössenmass.' },
  { t: '14', a: 2, w: 'Die Flanschdicke liegt zwischen zwei Flächen, die sich gegenüberliegen: Grössenmass.' },
  { t: '32', a: 3, w: 'Beide Flächen schauen in dieselbe Richtung. Das ist eine Stufe, also ein Abstand.' },
];
const gpk3 = task<F>({
  id: 'gpk3', karte: 'klausur', stufe: 2, familie: 'begruenden', title: 'Klausur 3: Arten von Massen (3 P)', src: `${SRC}; NA S. 114, 138`,
  gen: genF,
  draw: (p) => flansch(p),
  text: () => `${FLANSCH} Ordne drei Masse der Zeichnung ein.`,
  asks: (p) => p.r.map((m, i): ChoiceAsk => {
    const M = MASSE[m], ord = p.o[i].filter((j) => j < 4);
    return { kind: 'choice', k: `${'abc'[i]}) ${M.t}`, opts: ord.map((j) => ART_MASS[j]), a: ord.indexOf(M.a), why: ord.map((j) => (j === M.a ? undefined : M.w)) };
  }),
  tipps: () => ['Zuerst die Schreibweise: Rechteck oder runde Klammern?', 'Grössenmass: Zylinder oder zwei Flächen, die sich gegenüberliegen.', 'Schauen beide Flächen in dieselbe Richtung, ist es eine Stufe.'],
  loesung: (p) => p.r.map((m, i) => `${'abc'[i]}) ${MASSE[m].t}: ${ART_MASS[MASSE[m].a]}. ${MASSE[m].w}`),
});

// ---------- 4: Konsole, Position ohne ⌀ ----------
interface K { L: number; h: number; tP: number; tR: string; tB: number; o: number[][] }
const gpk4 = task<K>({
  id: 'gpk4', karte: 'klausur', stufe: 2, familie: 'rechnen', title: 'Klausur 4: Position ohne ⌀ (3 P)', src: `${SRC}; NA S. 138, 141`,
  gen: () => ({ L: pick([80, 90, 110, 130]), h: pick([38, 40, 42]), tP: pick([10, 20, 30]), tR: pick(['0,05', '0,08']), tB: pick([10, 15]), o: reihen(1) }),
  draw: (p) => konsole({ ...p, tP: h(p.tP), tB: h(p.tB), nr: true }),
  text: (p) => `Die Konsole steht mit der Unterseite A auf dem Tisch. Angabe 1 toleriert die Achse der Bohrung mit Position ${h(p.tP)} zu A. Vor dem Wert steht kein ⌀.`,
  asks: (p) => [
    wahl('a) Welche Form hat die Toleranzzone?', p.o[0], `zwei Ebenen im Abstand ${h(p.tP)}, parallel zu A`, [
      [`ein Zylinder ⌀${h(p.tP)}, parallel zu A`, 'Ohne ⌀ vor dem Wert ist die Zone kein Zylinder.'],
      [`zwei Ebenen im Abstand ${h(p.tP)}, rechtwinklig zu A`, `Der Sollort ist die Höhe ${p.h} über A. Die Zone liegt flach auf dieser Höhe.`],
      [`zwei Kreise im Abstand ${h(p.tP)}, um die Achse`, 'Zwei Kreise gibt es bei Rundheit und Lauf, nicht bei der Position einer Achse.'],
    ]),
    { k: 'b) Tiefste zulässige Lage der Achse über A', unit: 'mm', v: p.h - p.tP / 200, exakt: true, d: 3 },
    { k: 'c) Höchste zulässige Lage der Achse über A', unit: 'mm', v: p.h + p.tP / 200, exakt: true, d: 3 },
  ],
  fehler: (p) => [
    { ask: 1, v: p.h - p.tP / 100, msg: `${h(p.tP)} ist der ganze Abstand der Ebenen. Nach unten bleibt nur die Hälfte.` },
    { ask: 2, v: p.h + p.tP / 100, msg: `${h(p.tP)} ist der ganze Abstand der Ebenen. Nach oben bleibt nur die Hälfte.` },
  ],
  tipps: (p) => ['Mit ⌀ ist die Zone ein Zylinder. Ohne ⌀ sind es zwei Ebenen.', `Die Zone liegt symmetrisch um den Sollort [${p.h}].`, 'h_min = h − t : 2 und h_max = h + t : 2'],
  loesung: (p) => [
    `a) Kein ⌀: zwei Ebenen im Abstand ${h(p.tP)}, parallel zu A, symmetrisch um die Höhe [${p.h}].`,
    'h_min = h − t : 2',
    `b) h_min = ${p.h} − ${h(p.tP)} : 2 = ${fmt(p.h - p.tP / 200, 3)} mm`,
    'h_max = h + t : 2',
    `c) h_max = ${p.h} + ${h(p.tP)} : 2 = ${fmt(p.h + p.tP / 200, 3)} mm`,
  ],
  loesungsbild: (p) => konsole({ ...p, tP: h(p.tP), tB: h(p.tB), nr: true, zone: true }),
});

// ---------- 5: Bolzen mit Ⓜ ----------
interface P5 { d: number; T: number; t: number; k: number; o: number[][] }
const gpk5 = task<P5>({
  id: 'gpk5', karte: 'klausur', stufe: 3, familie: 'rechnen', title: 'Klausur 5: Bolzen mit Ⓜ (4 P)', src: `${SRC}; NA S. 73, 101, 130`,
  gen: () => {
    const T = pick([10, 20]);
    return { d: pick([10, 12, 16, 20]), T, t: pick([5, 10]), k: pick([2, 3, 4, 6, 7, 8].filter((x) => x < T)), o: reihen(1) };
  },
  draw: (p) => grundplatte({ d: `⌀${p.d} 0/−${h(p.T)}`, zeile: z('rechtwinkligkeit', h(p.t), ['A'], { zone: '⌀', mod: ['M'] }) }),
  text: (p) => `Der Bolzen hat ⌀${p.d} 0/−${h(p.T)}. Seine Achse ist mit ⌀${h(p.t)} Ⓜ rechtwinklig zu A toleriert.`,
  asks: (p) => [
    mm('a) Wirksames Mass (MMVS)', mmvs(false, p.d * 100, p.t)),
    mm(`b) Erlaubte Abweichung bei Istmass ${f2(p.d * 100 - p.k)} mm`, tZulM(p.d * 100, p.t, p.d * 100 - p.k)),
    mm('c) Grösste erlaubte Abweichung überhaupt', p.t + p.T),
    wahl(`d) Ein Bolzen misst ${f2(p.d * 100 - p.T - 3)} mm und steht fast genau rechtwinklig. Urteil?`, p.o[0], 'Ausschuss, der Bolzen ist zu dünn.', [
      ['Gut, denn Ⓜ erlaubt dünnere Bolzen.', 'Ⓜ vergrössert nur die geometrische Toleranz. Die Masstoleranz bleibt.'],
      ['Gut, die Abweichung ist sehr klein.', 'Die Geometrie ist gut. Das Istmass liegt aber unter dem Mindestmass.'],
      ['Ausschuss, der Bolzen steht zu schief.', 'Die Rechtwinkligkeit ist gut. Falsch ist das Mass.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: (p.d * 100 - p.t) / 100, msg: 'Beim Bolzen (Aussenmass) wird t zum MMS addiert, nicht abgezogen.' },
    { ask: 1, v: p.t / 100, msg: 'Mit Ⓜ kommt der Abstand vom MMS dazu: t + (MMS − Istmass).' },
    { ask: 2, v: p.t / 100, msg: 'Am kleinsten Bolzen ist die ganze Masstoleranz frei. Sie kommt zu t dazu.' },
  ],
  tipps: () => ['MMS beim Bolzen = grösstes Mass.', 'MMVS = MMS + t (Aussenmass).', 'Zulässig = t + (MMS − Istmass). Am Mindestmass ist es am grössten.'],
  loesung: (p) => [
    'MMVS = MMS + t',
    `a) MMVS = ${p.d} + ${h(p.t)} = ${f2(mmvs(false, p.d * 100, p.t))} mm`,
    't_zul = t + (MMS − Istmass)',
    `b) t_zul = ${h(p.t)} + (${p.d} − ${f2(p.d * 100 - p.k)}) = ${f2(tZulM(p.d * 100, p.t, p.d * 100 - p.k))} mm`,
    `c) Am Mindestmass ${f2(p.d * 100 - p.T)}: ${h(p.t)} + ${h(p.T)} = ${f2(p.t + p.T)} mm`,
    `d) ${f2(p.d * 100 - p.T - 3)} mm < ${f2(p.d * 100 - p.T)} mm Mindestmass: Ausschuss. Ⓜ ändert die Masstoleranz nicht.`,
  ],
});

// ---------- 6: Keilstück, Neigungswinkel ----------
interface P6 { w: number; L: number; m: number; t: number }
const f6 = (p: P6) => neigungsAbweichung(p.L, p.m / 60);
/** Grad mit so vielen Stellen, dass «Grad · 60» die angezeigten Minuten ergibt. */
const gradText = (g: number) => fmt(g, fmt(Math.round(g * 1e4) / 1e4 * 60, 2) === fmt(g * 60, 2) ? 4 : 5);
const gpk6 = task<P6>({
  id: 'gpk6', karte: 'klausur', stufe: 2, familie: 'rechnen', title: 'Klausur 6: Neigungswinkel prüfen (3 P)', src: `${SRC}; NA S. 127, 138`,
  gen() {
    for (;;) {
      const p = { w: pick([15, 20, 25]), L: pick([50, 60, 80, 100]), m: pick([2, 3, 4, 5, 6]), t: pick([4, 5, 6, 8, 10]) };
      if (Math.abs(f6(p) - p.t / 100) > 0.006) return p;
    }
  },
  draw: (p) => keilstueck({ w: p.w, L: p.L, t: h(p.t) }),
  text: (p) => `Die schräge Fläche ist L = ${p.L} mm lang und eben. Der Winkelmesser zeigt ${p.w}° ${p.m}′. 60′ = 1°.`,
  asks: (p) => [
    { k: 'a) Neigungsabweichung f auf die Länge L', unit: 'mm', v: f6(p), d: 3 },
    urteil('b) Urteil', f6(p) <= p.t / 100, 'Vergleiche f mit dem Wert im Toleranzindikator.'),
    { k: 'c) Grösster erlaubter Winkelfehler', unit: '′', v: zulWinkelfehler(p.t / 100, p.L) * 60, d: 2 },
  ],
  fehler: (p) => [{ ask: 0, v: neigungsAbweichung(p.L, p.m / 100), msg: '1° hat 60 Winkelminuten, nicht 100.' }],
  tipps: (p) => [`${p.w}° im Rechteck ist theoretisch genau. Der Fehler ist nur ${p.m}′.`, 'f = L · tan Δα', 'Umgekehrt: tan Δα = t : L, dann Grad · 60 = Winkelminuten.'],
  loesung: (p) => [
    'f = L · tan Δα',
    `a) Δα = ${p.m} : 60 = ${fmt(p.m / 60, 5)}°, f = ${p.L} · tan ${fmt(p.m / 60, 5)}° = ${fmt(f6(p), 3)} mm`,
    `b) ${fmt(f6(p), 3)} mm ${f6(p) <= p.t / 100 ? '≤' : '>'} ${h(p.t)} mm: ${f6(p) <= p.t / 100 ? 'gut' : 'Ausschuss'}.`,
    'tan Δα = t : L',
    `c) Δα = arctan (${h(p.t)} : ${p.L}) = ${gradText(zulWinkelfehler(p.t / 100, p.L))}° = ${fmt(zulWinkelfehler(p.t / 100, p.L) * 60, 2)}′`,
  ],
  loesungsbild: (p) => keilstueck({ w: p.w, L: p.L, t: h(p.t), zone: h(p.t) }),
});

// ---------- 7: Bezugssystem 3-2-1 ----------
const PERMS = ['A | B | C', 'A | C | B', 'B | A | C', 'B | C | A', 'C | A | B', 'C | B | A'];
interface P7 { n: [string, string, string]; falsch: string[]; o: number[] }
const gpk7 = task<P7>({
  id: 'gpk7', karte: 'klausur', stufe: 2, familie: 'umgekehrt', title: 'Klausur 7: Bezugssystem aus dem Bild (3 P)', src: `${SRC}; nach ISO-GPS-Guide S. 70`,
  gen() {
    const m = mische(3), L = ['A', 'B', 'C'];
    const n = [L[m[0]], L[m[1]], L[m[2]]] as [string, string, string];
    return { n, falsch: mischen(PERMS.filter((x) => x !== n.join(' | '))).slice(0, 3), o: mische(4) };
  },
  draw: (p) => aufnahme321({ namen: p.n }),
  text: () => 'Das Bild zeigt, wie das Teil zum Prüfen ausgerichtet wird. Die grünen Punkte sind die Berührpunkte.',
  asks: (p) => [
    wahl('a) Bezugsfelder im Indikator (primär | sekundär | tertiär)', p.o, p.n.join(' | '), p.falsch.map((f) => [f, `Zuerst die Auflage ${p.n[0]} (3 Punkte), dann ${p.n[1]} (2 Punkte), dann ${p.n[2]} (1 Punkt).`] as [string, string])),
    { k: `b) Wie viele Freiheitsgrade sperrt ${p.n[0]}?`, unit: 'Freiheitsgrade', v: 3 },
    {
      kind: 'choice', k: 'c) Welcher Bezug sperrt nur noch eine Verschiebung?', opts: ['A', 'B', 'C'], a: ['A', 'B', 'C'].indexOf(p.n[2]),
      why: ['A', 'B', 'C'].map((b) => (b === p.n[2] ? undefined : b === p.n[0] ? `${b} ist die Auflage und sperrt 3 Freiheitsgrade.` : `${b} sperrt 2 Freiheitsgrade.`)),
    },
  ],
  fehler: () => [{ ask: 1, v: 1, msg: 'Die Auflage sperrt 1 Verschiebung und 2 Drehungen.' }],
  tipps: () => ['Zähle die Berührpunkte pro Fläche.', '3 Punkte = primär, 2 Punkte = sekundär, 1 Punkt = tertiär.', '3 + 2 + 1 = 6 Freiheitsgrade.'],
  loesung: (p) => [
    'gesperrte Freiheitsgrade = Anzahl Berührpunkte',
    `a) ${p.n.join(' | ')}: ${p.n[0]} hat 3 Punkte, ${p.n[1]} hat 2, ${p.n[2]} hat 1.`,
    `b) ${p.n[0]} sperrt 3: nicht mehr nach unten, nicht mehr kippen (2 Drehungen).`,
    `c) ${p.n[2]} sperrt die letzte Verschiebung.`,
  ],
});

// ---------- 8: Lauf aus dem Messprotokoll ----------
interface P8 { w: number[][]; tg: number }
const gpk8 = task<P8>({
  id: 'gpk8', karte: 'klausur', stufe: 3, familie: 'rechnen', title: 'Klausur 8: Lauf aus dem Messprotokoll (3 P)', src: `${SRC}; NA S. 127, 142`,
  gen() {
    for (;;) {
      const s = pick([-2, -1, 1, 2]);
      const w = [0, 1, 2].map((i) => [0, 1, 2, 3].map(() => i * s + pick([-1, 0, 0, 1])));
      w[0][0] = 0;
      const tg = pick([3, 4]);
      if (gesamtLauf(w) >= einfacherLauf(w) + 2 && w.every((x) => spann(x) > 0) && gesamtLauf(w) !== tg) return { w, tg };
    }
  },
  draw: (p) => planPruefen(p.w[0][0] / 100),
  text: (p) =>
    `Die Welle dreht um die Bezugsachse A. Die Messuhr tastet die Planfläche auf drei Radien ab. Sie wird nur einmal auf 0 gestellt. Gefordert ist Gesamtlauf ${h(p.tg)} mm zu A.` +
    tabelle(['Stelle', '0°', '90°', '180°', '270°'], p.w.map((x, i) => [`${i + 1}`, ...x.map(hs)])) + '<small>Anzeigen in mm.</small>',
  asks: (p) => [
    { k: 'a) Einfacher Lauf axial (schlechteste Stelle)', unit: 'mm', v: einfacherLauf(p.w) / 100, d: 2 },
    { k: 'b) Gesamtlauf axial', unit: 'mm', v: gesamtLauf(p.w) / 100, d: 2 },
    urteil('c) Urteil Gesamtlauf', gesamtLauf(p.w) <= p.tg, 'Vergleiche b) mit der Toleranz.'),
  ],
  fehler: (p) => {
    const f = [{ ask: 1, v: einfacherLauf(p.w) / 100, msg: 'Das ist der Einfache Lauf. Beim Gesamtlauf zählen alle zwölf Werte zusammen.' }];
    if (spann(p.w[0]) !== einfacherLauf(p.w)) f.push({ ask: 0, v: spann(p.w[0]) / 100, msg: 'Es zählt die schlechteste der drei Stellen.' });
    return f;
  },
  tipps: () => ['Ausschlag = grösster Wert − kleinster Wert. Minuswerte zählen mit.', 'Einfacher Lauf: jede Zeile für sich, dann die grösste Spannweite.', 'Gesamtlauf: grösster und kleinster Wert der ganzen Tabelle.'],
  loesung: (p) => {
    const alle = p.w.flat();
    return [
      'Ausschlag = grösster Wert − kleinster Wert',
      ...p.w.map((x, i) => `Stelle ${i + 1}: ${hs(Math.max(...x))} − (${hs(Math.min(...x))}) = ${f2(spann(x))} mm`),
      `a) Einfacher Lauf = ${f2(einfacherLauf(p.w))} mm`,
      `b) Gesamtlauf = ${hs(Math.max(...alle))} − (${hs(Math.min(...alle))}) = ${f2(gesamtLauf(p.w))} mm`,
      `c) ${f2(gesamtLauf(p.w))} ${gesamtLauf(p.w) <= p.tg ? '≤' : '>'} ${f2(p.tg)}: ${gesamtLauf(p.w) <= p.tg ? 'gut' : 'Ausschuss'}.`,
    ];
  },
});

// ---------- 9: Position einer Bohrung ----------
/** Abweichungen [Δx, Δy] in µm */
const DXY: [number, number][] = [[30, 40], [60, 80], [20, 30], [50, 50], [40, 60], [10, 40], [30, 60], [45, 60]];
const SOLL_X = [20, 50, 80, 110], SOLL_Y = 30;
interface P9 { i: number; d: [number, number]; t: number; o: number[][] }
const f9 = (p: P9) => 2 * Math.hypot(...p.d); // µm
const gpk9 = task<P9>({
  id: 'gpk9', karte: 'klausur', stufe: 3, familie: 'rechnen', title: 'Klausur 9: Position einer Bohrung (3 P)', src: `${SRC}; NA S. 141`,
  gen() {
    for (;;) {
      const [a, b] = pick(DXY), s = () => (Math.random() < 0.5 ? -1 : 1);
      const p = { i: pick([0, 1, 2, 3]), d: [s() * a, s() * b] as [number, number], t: pick([100, 150, 200]), o: reihen(1) };
      const f = f9(p);
      if (Math.abs(f - p.t) < 0.5 || Math.abs(f - p.t) > 8) return p;
    }
  },
  draw: (p) => lochplatte({ n: 4, a: 20, p: 30, h: SOLL_Y, d: 9, t: fmt(p.t / 1000, 2), frage: p.i + 1 }),
  text: (p) =>
    `Die Messmaschine hat die orange Bohrung ${p.i + 1} gemessen (x ab Kante C, y ab Kante B, Werte in mm).` +
    tabelle(['', 'Soll', 'Ist'], [['x', SOLL_X[p.i], fmt(SOLL_X[p.i] + p.d[0] / 1000, 3)], ['y', SOLL_Y, fmt(SOLL_Y + p.d[1] / 1000, 3)]]),
  asks: (p) => [
    { k: 'a) Positionsabweichung f (als Durchmesser)', unit: 'mm', v: f9(p) / 1000, d: 3 },
    urteil('b) Urteil', f9(p) <= p.t + 0.5, `Vergleiche f mit ⌀${fmt(p.t / 1000, 2)}. Genau an der Grenze ist noch gut.`),
    wahl('c) Wie sieht die Zone aus?', p.o[0], `Zylinder ⌀${fmt(p.t / 1000, 2)} um den Sollort`, [
      [`Quadrat mit Seite ${fmt(p.t / 1000, 2)} um den Sollort`, 'Mit ⌀ vor dem Wert ist die Zone ein Zylinder, im Bild ein Kreis.'],
      [`Zylinder ⌀${fmt(p.t / 1000, 2)} um die Ist-Achse`, 'Die Zone liegt am Sollort, den die theoretisch genauen Masse festlegen.'],
      [`Zylinder ⌀${fmt(p.t / 500, 2)} um den Sollort`, 'Der Wert im Indikator ist schon der Durchmesser der Zone.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: Math.hypot(...p.d) / 1000, msg: 'Das ist der Abstand r zur Sollage. Die Toleranz ist ein Durchmesser: f = 2 · r.' },
    { ask: 0, v: (2 * (Math.abs(p.d[0]) + Math.abs(p.d[1]))) / 1000, msg: 'Δx und Δy stehen rechtwinklig. Pythagoras statt addieren.' },
  ],
  tipps: () => ['Δx = x Ist − x Soll, Δy = y Ist − y Soll.', 'r = √(Δx² + Δy²)', 'f = 2 · r. Gut, wenn f ≤ t.'],
  loesung: (p) => [
    'f = 2 · √(Δx² + Δy²)',
    `a) Δx = ${um(p.d[0])}, Δy = ${um(p.d[1])} → f = 2 · √(${fmt(p.d[0] / 1000, 3)}² + ${fmt(p.d[1] / 1000, 3)}²) = ${fmt(f9(p) / 1000, 3)} mm`,
    `b) ${fmt(f9(p) / 1000, 3)} ${f9(p) <= p.t + 0.5 ? '≤' : '>'} ${fmt(p.t / 1000, 2)}: ${f9(p) <= p.t + 0.5 ? 'gut' : 'Ausschuss'}.`,
    `c) Zylinder ⌀${fmt(p.t / 1000, 2)} mit der Mitte am Sollort.`,
  ],
});

// ---------- 10: Richtig oder falsch ----------
type Aussage = [string, boolean, string];
const AUSSAGEN: Aussage[] = [
  ['Die Bezugsbuchstaben I, O, Q und X verwendet man nicht.', true, 'Sie sind leicht mit Ziffern oder Zeichen zu verwechseln (NA S. 137).'],
  ['Eine Richtungstoleranz begrenzt auch die Form des Elements.', true, 'Das ganze Element muss in der Zone liegen. Darum ist auch seine Form begrenzt (NA S. 126).'],
  ['Die Hüllbedingung Ⓔ ist nur an einem Grössenmass möglich.', true, 'Zum Beispiel an einem Durchmesser oder an einer Nutbreite.'],
  ['Mit ⌀ vor dem Toleranzwert ist die Zone ein Zylinder.', true, 'Ohne ⌀ sind es zwei Ebenen oder zwei Linien.'],
  ['Für theoretisch genaue Masse gilt die Allgemeintoleranz ISO 2768-m.', false, 'Masse im Rechteck haben keine Toleranz. Die Abweichung begrenzt der Toleranzindikator.'],
  ['Ⓜ vergrössert auch die Masstoleranz.', false, 'Ⓜ vergrössert nur die geometrische Toleranz. Das Grössenmass muss in seinen Grenzen bleiben.'],
  ['Formtoleranzen gibt man immer mit einem Bezug an.', false, 'Formtoleranzen haben nie einen Bezug.'],
  ['Der Gesamtlauf ist nie grösser als der Einfache Lauf.', false, 'Umgekehrt: Der Gesamtlauf nimmt alle Messwerte zusammen. Er ist mindestens so gross wie der Einfache Lauf.'],
];
interface P10 { i: number[] }
const gpk10 = task<P10>({
  id: 'gpk10', karte: 'klausur', stufe: 1, familie: 'begruenden', title: 'Klausur 10: Richtig oder falsch? (2 P)', src: `${SRC}; NA S. 126–141`,
  gen() {
    for (;;) {
      const i = mischen([...AUSSAGEN.keys()]).slice(0, 2);
      if (AUSSAGEN[i[0]][1] !== AUSSAGEN[i[1]][1] || Math.random() < 0.3) return { i };
    }
  },
  text: () => 'Sind die Aussagen richtig oder falsch?',
  asks: (p) => p.i.map((n, j): ChoiceAsk => {
    const [t, w, g] = AUSSAGEN[n];
    return { kind: 'choice', k: `${'ab'[j]}) ${t}`, opts: ['richtig', 'falsch'], a: w ? 0 : 1, why: w ? [undefined, g] : [g, undefined] };
  }),
  tipps: () => ['Denke an die Regeln aus den Kapiteln Bezüge, Materialbedingungen und Lauf.', 'Rechteck = theoretisch genau, ohne Toleranz.', 'Formtoleranzen: nie mit Bezug.'],
  loesung: (p) => p.i.map((n, j) => `${'ab'[j]}) ${AUSSAGEN[n][1] ? 'Richtig' : 'Falsch'}: ${AUSSAGEN[n][0]} ${AUSSAGEN[n][2]}`),
});

export const KLAUSUR: Task[] = [gpk1, gpk2, gpk3, gpk4, gpk5, gpk6, gpk7, gpk8, gpk9, gpk10] as Task[];
