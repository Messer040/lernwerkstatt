// Lernkarte «Auswahlfragen: Begriffe und Einheiten» (S6 Teil b, 22.12.2026).
// Vorlage: programmierte Aufgaben im Arbeitsbuch Physik 2018, 43/p1–p4 (Arbeit, Einheiten) und 49/p1–p5 (Wirkungsgrad).
// Nur die Aufgabenlogik ist übernommen: eigene Situationen, eigene Worte. 49/p5 (Leerlauf) steht schon in pw6.
// Basis: Tabellenbuch Metall S. 37 (P = W : t, P = F · v, η = P_2 : P_1). In jeder Auswahl steht die richtige Antwort bei W() zuerst, gemischt wird über o.
import { C, blatt, boden, el, line, ref, txt } from '../../../core/draw/svg';
import { task, type Task } from '../../../core/types';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, W } from '../../maschinen/hilfe';

const AP = 'nach Arbeitsbuch Physik ';
const k1 = (x: number) => fmt(x, 1);
const k2 = (x: number) => fmt(x, 2);

// ---------- p47: Datenblatt eines Akkuschraubers (Einheit der Arbeit) ----------
type P47 = { W: number; P: number; M: number; n: number; o: number[][] };
const P47T: Task = task({
  id: 'p47', karte: 'auswahl', stufe: 1, familie: 'begruenden', title: 'Datenblatt: Welche Angabe ist Arbeit?', src: `${AP}43/p1 und 43/p4 (eigene Situation)`,
  gen: (): P47 => ({ W: pick([54, 72, 90, 108]), P: pick([400, 500, 600]), M: pick([40, 50, 60]), n: pick([1500, 1800, 2000]), o: ord(4, 4) }),
  text: (p) => `Auf dem Datenblatt eines Akkuschraubers stehen vier Angaben: ${p.W} W·h, ${p.P} W, ${p.M} N·m und ${p.n} 1/min. a) Welche Angabe sagt, wie viel Arbeit eine Akkuladung höchstens liefern kann? b) Arbeit kann man auch in W·s angeben. Was ist gleich viel wie 1 W·s?`,
  asks: (p) => [
    W('a) Arbeit pro Akkuladung', p.o[0], `${p.W} W·h`, [
      [`${p.P} W`, 'Watt ist Leistung: Arbeit pro Sekunde. Wie lange der Akku das liefert, sagt die Zahl nicht.'],
      [`${p.M} N·m`, 'Vorsicht: Hier ist N·m das Drehmoment der Spindel. Die Einheit ist wie bei der Arbeit, die Grösse ist eine andere.'],
      [`${p.n} 1/min`, 'Das ist die Drehzahl: Umdrehungen pro Minute. Sie sagt nichts über die Arbeit.'],
    ]),
    W('b) 1 W·s ist gleich', p.o[1], '1 N·m', [
      ['1 N·s', 'Arbeit ist Kraft mal Weg. Hier steht Kraft mal Zeit, der Weg in m fehlt.'],
      ['1 J/s', 'Joule pro Sekunde ist 1 W, also Leistung. Mal 1 s ergibt erst die Arbeit.'],
      ['1 kg·m', 'Das ist Masse mal Weg. Für die Arbeit braucht es die Kraft in N, nicht die Masse in kg.'],
    ]),
  ],
  tipps: () => ['Arbeit = Leistung · Zeit. Welche Einheit entsteht, wenn du W mit einer Zeit malnimmst?', 'Arbeit = Kraft · Weg. Setze nur die Einheiten ein.', '1 W = 1 J/s. Nimm beide Seiten mal 1 s.'],
  loesung: (p) => [
    `a) ${eq(w('W') + ' = ' + w('P') + ' · t')}: Watt mal Stunde ist Arbeit. Richtig ist <b>${p.W} W·h</b>.`,
    `Das sind ${eq(`${p.W} W · 3600 s = ${fmt(p.W * 3600)} W·s = ${fmt(p.W * 3.6, 1)} kJ`)}.`,
    `b) ${eq('1 W·s = 1 J = 1 N·m')}. Das sind drei Schreibweisen für dieselbe Arbeit.`,
    'Merke: N·m steht für Arbeit und für das Drehmoment. Beim Drehmoment schreibt man nie J.',
  ],
});

// ---------- p48: Zwei Hebebühnen, gleiche Last, andere Zeit (Arbeit und Leistung vergleichen) ----------
type P48 = { m: number; h: number; tA: number; x: number; o: number[][] };
const ZW: Record<number, string> = { 2: 'die Hälfte', 3: 'einen Drittel', 4: 'einen Viertel' };
const P48T: Task = task({
  id: 'p48', karte: 'auswahl', stufe: 1, familie: 'waswaere', title: 'Zwei Hebebühnen: gleich viel Arbeit?', src: `${AP}43/p2 (eigene Situation)`,
  gen: (): P48 => ({ m: pick([1200, 1500, 1800]), h: pick([1.6, 1.8, 2]), tA: pick([24, 36, 48]), x: pick([2, 3, 4]), o: ord(4, 4) }),
  text: (p) => `Zwei Hebebühnen heben je ein Auto mit m = ${p.m} kg um ${l('h = ' + k1(p.h) + ' m')}. Bühne A braucht ${p.tA} s, Bühne B nur ${p.tA / p.x} s. Reibung wird vernachlässigt. Vergleiche ohne Taschenrechner: a) die Hubarbeit W, b) die Hubleistung P.`,
  asks: (p) => [
    W('a) Die Hubarbeit von B ist', p.o[0], 'gleich gross wie bei A', [
      [`${p.x}-mal so gross wie bei A`, 'In W = m · g · h kommt die Zeit nicht vor. Schneller heben braucht nicht mehr Arbeit.'],
      [`${p.x}-mal kleiner als bei A`, 'Die kürzere Zeit spart keine Arbeit. Last und Höhe sind bei beiden gleich.'],
      ['ohne Kraft nicht bestimmbar', 'Die Kraft ist bekannt: F_G = m · g. Sie ist bei beiden Autos gleich.'],
    ]),
    W('b) Die Hubleistung von B ist', p.o[1], `${p.x}-mal so gross wie bei A`, [
      ['gleich gross wie bei A', 'Gleich ist die Arbeit. Leistung ist Arbeit pro Zeit, und die Zeit ist verschieden.'],
      [`${p.x}-mal kleiner als bei A`, 'Umgekehrt: Die Zeit steht bei P = W : t unten. Kleinere Zeit gibt grössere Leistung.'],
      [`${p.x * p.x}-mal so gross wie bei A`, `Nur die Zeit ändert sich, und zwar um den Faktor ${p.x}. Er zählt nur einmal.`],
    ]),
  ],
  tipps: () => ['Schreibe beide Formeln auf: W = m · g · h und P = W : t.', 'In welcher der zwei Formeln kommt die Zeit vor?', 'Arbeit gleich, Zeit kleiner: Was passiert mit W : t?'],
  loesung: (p) => {
    const Wh = p.m * 9.81 * p.h, PA = Wh / p.tA / 1000;
    return [
      `a) ${eq(w('W') + ' = m · g · ' + l('h'))}: Masse und Höhe sind gleich, also ist die Arbeit <b>gleich gross</b>.`,
      `b) ${eq(w('P') + ' = ' + w('W') + ' : t')}: B braucht nur ${ZW[p.x]} der Zeit. Die Leistung ist <b>${p.x}-mal so gross</b>.`,
      `Kontrolle mit Zahlen: ${eq(w('W') + ` = ${p.m} kg · 9,81 m/s² · ${k1(p.h)} m = ${fmt(Wh / 1000, 1)} kJ`)}, ${eq(w('P_A') + ` = ${k2(PA)} kW`)}, ${eq(w('P_B') + ` = ${k2(PA * p.x)} kW`)}`,
      'Darum braucht die schnelle Bühne einen stärkeren Motor. Ohne Verluste ist der Stromverbrauch pro Hub gleich.',
    ];
  },
});

// ---------- p49: Formel vergessen, Einheitenprobe ----------
type P49 = { o: number[][]; geg: 0 | 1 };
const P49T: Task = task({
  id: 'p49', karte: 'auswahl', stufe: 2, familie: 'begruenden', title: 'Formel vergessen: Die Einheit hilft', src: `${AP}43/p2–p3 (Einheitenprobe, eigene Situation)`,
  gen: (): P49 => ({ geg: pick([0, 1]), o: ord(4, 4) }),
  text: (p) => `An einem Schlitten misst du die Kraft ${f('F')} in N, den Weg ${l('s')} in m, die Zeit t in s und die Geschwindigkeit v in m/s. Die Formeln hast du vergessen. Prüfe nur mit den Einheiten: a) Was ergibt eine ${p.geg ? 'Leistung' : 'Arbeit'}? b) Was ergibt eine ${p.geg ? 'Arbeit' : 'Leistung'}?`,
  asks: (p) => {
    const arbeit = (b: string, o: number[]) => W(`${b}) Arbeit`, o, 'F · v · t', [
      ['F · s · t', 'N · m · s = J·s. Die Zeit ist zu viel: F · s allein ist schon Arbeit.'],
      ['F · v : t', 'N · m/s : s = W/s. Das wäre Leistung pro Zeit, keine Arbeit.'],
      ['F · s : v', 'N · m : (m/s) = N·s. Der Weg kürzt sich weg, darum ist es keine Arbeit.'],
    ]);
    const leistung = (b: string, o: number[]) => W(`${b}) Leistung`, o, 'F · s : t', [
      ['F · t : s', 'N · s : m. Zeit und Weg sind vertauscht: Die Zeit gehört nach unten.'],
      ['F · v · s', 'N · m/s · m = W·m. Der Weg ist zu viel: F · v allein ist schon Leistung.'],
      ['F : s · t', 'N : m · s. Der Weg gehört nach oben, die Zeit nach unten.'],
    ]);
    return p.geg ? [leistung('a', p.o[0]), arbeit('b', p.o[1])] : [arbeit('a', p.o[0]), leistung('b', p.o[1])];
  },
  tipps: () => ['Arbeit hat die Einheit N·m = J. Leistung hat die Einheit N·m/s = W.', 'Setze für jede Grösse nur die Einheit ein und kürze.', 'v · t ergibt m/s · s = m. Das ist wieder ein Weg.'],
  loesung: () => [
    `Arbeit: ${eq(f('F') + ' · v · t')} → N · m/s · s = N·m = <b>J</b>. Denn v · t ist der Weg s.`,
    `Leistung: ${eq(f('F') + ' · ' + l('s') + ' : t')} → N · m : s = J/s = <b>W</b>. Denn s : t ist die Geschwindigkeit v.`,
    `Daraus folgen die bekannten Formeln: ${eq(w('W') + ' = ' + f('F') + ' · ' + l('s'))} und ${eq(w('P') + ' = ' + f('F') + ' · v')}`,
    'Merke: Stimmt die Einheit nicht, ist die Formel sicher falsch. Stimmt sie, kann noch ein Zahlenfaktor fehlen, zum Beispiel 2 · π.',
  ],
});

// ---------- p50: Leistung entlang der Kette (Stellen A bis D) ----------
/** Antriebskette mit Messstellen. Alle Pfeile gleich dick, damit das Bild die Antwort nicht verrät. */
const ketteStellen = () => {
  const s = blatt(230, 'Antriebskette mit Messstellen'), y = 100;
  const pfeil = (x1: number, x2: number, t: string) => {
    line(s, x1, y, x2, y, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
    txt(s, (x1 + x2) / 2, y - 20, t, { 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: C.V });
  };
  const box = (x: number, b: number, t: string, e: string) => {
    s.append(el('rect', { x, y: y - 40, width: b, height: 80, rx: 6, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
    txt(s, x + b / 2, y - 6, t, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600 });
    txt(s, x + b / 2, y + 22, e, { 'text-anchor': 'middle', 'font-size': 18 });
  };
  txt(s, 14, y + 6, 'Netz', { 'font-size': 18, 'font-weight': 600 });
  pfeil(62, 122, 'A');
  box(128, 100, 'Motor', 'η_1');
  pfeil(234, 294, 'B');
  box(300, 100, 'Getriebe', 'η_2');
  pfeil(406, 466, 'C');
  // Förderband: zwei Rollen, Gurt, Kiste
  s.append(el('rect', { x: 474, y: y - 16, width: 150, height: 32, rx: 16, fill: '#fff', stroke: '#444', 'stroke-width': 4 }));
  [490, 608].forEach((x) => s.append(el('circle', { cx: x, cy: y, r: 11, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 })));
  s.append(el('rect', { x: 526, y: y - 54, width: 44, height: 36, fill: '#e2b469', stroke: '#8a6a1a', 'stroke-width': 1.5 }));
  txt(s, 549, y + 42, 'Förderband', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600 });
  [490, 608].forEach((x) => line(s, x, y + 50, x, y + 68, { stroke: '#777', 'stroke-width': 3 }));
  [150, 206, 322, 378].forEach((x) => line(s, x, y + 40, x, y + 68, { stroke: '#777', 'stroke-width': 3 }));
  boden(s, 120, y + 68, 506, 12);
  return s;
};
type P50 = { x: number; o: number[][] };
const MAL: Record<number, string> = { 2: 'doppelt', 3: 'dreimal' };
const P50T: Task = task({
  id: 'p50', karte: 'auswahl', stufe: 2, familie: 'bild', title: 'Wo in der Kette ist die Leistung am grössten?', src: `${AP}49/p1 (eigene Situation)`,
  gen: (): P50 => ({ x: pick([2, 3]), o: ord(4, 4, 4) }),
  draw: ketteStellen,
  text: (p) => `Ein Motor (η_1) treibt über ein Getriebe (η_2) ein Förderband. An den Stellen A, B und C wird die Leistung gemessen. a) Wo ist sie am grössten? b) Das Band braucht an der Stelle C die Leistung P_C. Mit welcher Formel rechnest du P_A? c) Neu soll an C ${MAL[p.x]} so viel Leistung ankommen. Die Wirkungsgrade bleiben gleich. Was gilt für P_A?`,
  asks: (p) => [
    W('a) Am grössten bei', p.o[0], 'A (vor dem Motor)', [
      ['B (nach dem Motor)', 'Im Motor ist schon ein Teil zu Wärme geworden. Davor war die Leistung grösser.'],
      ['C (nach dem Getriebe)', 'Ein Getriebe kann das Drehmoment vergrössern, aber nie die Leistung. C ist am kleinsten.'],
      ['überall (A = B = C)', 'Das wäre nur ohne Verluste so. Motor und Getriebe werden aber warm.'],
    ]),
    W('b) Formel', p.o[1], 'P_A = P_C : (η_1 · η_2)', [
      ['P_A = P_C · (η_1 · η_2)', 'Mal η macht die Zahl kleiner. P_A muss aber grösser sein als P_C: teilen.'],
      ['P_A = P_C : (η_1 + η_2)', 'Wirkungsgrade addiert man nie. Hintereinander heisst multiplizieren.'],
      ['P_A = (η_1 · η_2) : P_C', 'Der Bruch steht auf dem Kopf. Bei mehr Leistung an C würde P_A kleiner.'],
    ]),
    W('c) P_A wird', p.o[2], `${p.x}-mal so gross`, [
      ['nicht grösser', 'Mehr Leistung an C muss vom Netz kommen. Die Kette erzeugt selbst keine Leistung.'],
      [`um ${p.x} kW grösser`, `Es geht um einen Faktor, nicht um einen festen Zuschlag. Setze in die Formel ${p.x} · P_C ein.`],
      [`mehr als ${p.x}-mal so gross`, `Die Verluste wachsen hier im gleichen Verhältnis mit, weil η gleich bleibt. Es ist genau der Faktor ${p.x}.`],
    ]),
  ],
  tipps: () => ['Folge der Energie vom Netz zum Band. An jeder Maschine geht etwas als Wärme weg.', 'Vorwärts gilt P_C = P_A · η_1 · η_2. Stelle nach P_A um.', 'Für c) setze in die umgestellte Formel das neue P_C ein.'],
  loesung: (p) => [
    `a) ${eq(w('P_A') + ' > ' + w('P_B') + ' > ' + w('P_C'))}. Am grössten ist die Leistung bei <b>A</b>.`,
    `b) ${eq(w('P_C') + ' = ' + w('P_A') + ' · η_1 · η_2')} → ${eq(w('P_A') + ' = ' + w('P_C') + ' : (η_1 · η_2)')}`,
    `c) ${eq(`${p.x} · ${w('P_C')} : (η_1 · η_2) = ${p.x} · ${w('P_A')}`)}: P_A wird <b>${p.x}-mal so gross</b>.`,
    `Beispiel mit η_1 = 0,8 und η_2 = 0,9: Für 3,6 kW an C braucht es ${eq('3,6 kW : (0,8 · 0,9) = ' + k1(3.6 / (0.8 * 0.9)) + ' kW')} an A.`,
  ],
});

// ---------- p51: Verlustleistung und Wirkungsgrad sind nicht dasselbe ----------
type M51 = { P1: number; P2: number };
type P51 = { A: M51; B: M51; o: number[][] };
/** Alle vier Kombinationen kommen vor. */
export const FAELLE51: [M51, M51][] = [
  [{ P1: 10, P2: 9 }, { P1: 2, P2: 1.6 }], // A mehr Verlust, A besseres η
  [{ P1: 20, P2: 18 }, { P1: 5, P2: 4 }],
  [{ P1: 1, P2: 0.7 }, { P1: 10, P2: 8 }], // B mehr Verlust, B besseres η
  [{ P1: 4, P2: 3 }, { P1: 20, P2: 16 }],
  [{ P1: 10, P2: 7 }, { P1: 4, P2: 3.6 }], // A mehr Verlust, B besseres η
  [{ P1: 5, P2: 4.5 }, { P1: 10, P2: 8 }], // B mehr Verlust, A besseres η
];
export const vgl51 = (A: M51, B: M51) => ({ verlust: A.P1 - A.P2 > B.P1 - B.P2 ? 'A' : 'B', eta: A.P2 / A.P1 > B.P2 / B.P1 ? 'A' : 'B' });
const P51T: Task = task({
  id: 'p51', karte: 'auswahl', stufe: 2, familie: 'begruenden', title: 'Grosser Motor, kleiner Motor: Verlust oder η?', src: `${AP}49/p2 und 49/p4 (eigene Situation)`,
  gen: (): P51 => { const [A, B] = pick(FAELLE51); return { A, B, o: ord(4, 4) }; },
  text: (p) => `Zwei Motoren laufen nebeneinander:<table class="tabelle"><tr><th>Motor</th><th>P_1 (zugeführt)</th><th>P_2 (abgegeben)</th></tr><tr><td>A</td><td>${k1(p.A.P1)} kW</td><td>${k1(p.A.P2)} kW</td></tr><tr><td>B</td><td>${k1(p.B.P1)} kW</td><td>${k1(p.B.P2)} kW</td></tr></table>a) Rechne im Kopf: Welcher Motor hat die grössere Verlustleistung P_V, welcher den besseren Wirkungsgrad η? b) Du legst die Kühlung für einen Motor aus. Welche Grösse sagt dir direkt, wie viel Wärme wegmuss?`,
  asks: (p) => {
    const { verlust: v, eta: e } = vgl51(p.A, p.B), txtv = (a: string, b: string) => `P_V grösser bei ${a}, η besser bei ${b}`;
    const nv = v === 'A' ? 'B' : 'A', ne = e === 'A' ? 'B' : 'A';
    const PV = (m: M51) => `${k1(m.P1)} − ${k1(m.P2)} = ${k1(m.P1 - m.P2)} kW`, E = (m: M51) => `${k1(m.P2)} : ${k1(m.P1)} = ${k2(m.P2 / m.P1)}`;
    return [
      W('a) Vergleich', p.o[0], txtv(v, e), [
        [txtv(v, ne), `P_V stimmt. Rechne η nach: A ${E(p.A)}, B ${E(p.B)}.`],
        [txtv(nv, e), `η stimmt. Rechne P_V = P_1 − P_2 nach: A ${PV(p.A)}, B ${PV(p.B)}.`],
        [txtv(nv, ne), `Beides ist vertauscht. P_V ist eine Differenz (A ${k1(p.A.P1 - p.A.P2)} kW, B ${k1(p.B.P1 - p.B.P2)} kW), η ein Verhältnis (A ${k2(p.A.P2 / p.A.P1)}, B ${k2(p.B.P2 / p.B.P1)}).`],
      ]),
      W('b) Für die Kühlung zählt', p.o[1], 'die Verlustleistung P_V', [
        ['der Wirkungsgrad η', 'η ist nur ein Verhältnis. Ein grosser Motor mit gutem η kann mehr Wärme abgeben als ein kleiner mit schlechtem η.'],
        ['die abgegebene Leistung P_2', 'P_2 geht an die Welle und zur Maschine. Sie wird im Motor nicht zu Wärme.'],
        ['die zugeführte Leistung P_1', 'Nur ein Teil von P_1 wird im Motor zu Wärme. Der grössere Teil geht an die Welle.'],
      ]),
    ];
  },
  tipps: () => ['Verlust ist eine Differenz: P_V = P_1 − P_2, in kW.', 'Wirkungsgrad ist ein Verhältnis: η = P_2 : P_1, ohne Einheit.', 'Rechne für beide Motoren beides und vergleiche dann.'],
  loesung: (p) => {
    const { verlust, eta } = vgl51(p.A, p.B), z = (n: string, m: M51) => `${n}: ${eq(`${w('P_V')} = ${k1(m.P1)} kW − ${k1(m.P2)} kW = ${k1(m.P1 - m.P2)} kW`)}, ${eq(`η = ${k1(m.P2)} : ${k1(m.P1)} = ${k2(m.P2 / m.P1)}`)}`;
    return [
      z('A', p.A), z('B', p.B),
      `a) Mehr Verlust hat <b>${verlust}</b>, den besseren Wirkungsgrad hat <b>${eta}</b>.`,
      'b) Die Wärme, die wegmuss, ist die <b>Verlustleistung P_V</b> in kW.',
      verlust === eta ? 'Merke: Ein Motor kann den besseren Wirkungsgrad haben und trotzdem mehr Wärme abgeben, weil er viel grösser ist.' : 'Merke: P_V ist eine Differenz in kW, η ein Verhältnis ohne Einheit. Immer beides getrennt rechnen.',
    ];
  },
});

// ---------- p52: Was sagt η aus? (Satz deuten, Prozent) ----------
type P52 = { P1: number; e: number; o: number[][] };
const P52T: Task = task({
  id: 'p52', karte: 'auswahl', stufe: 1, familie: 'begruenden', title: 'Typenschild lesen: Was heisst η?', src: `${AP}49/p3 (eigene Situation)`,
  gen: (): P52 => ({ P1: 10, e: pick([0.6, 0.7, 0.8, 0.9]), o: ord(4, 4) }),
  text: (p) => `Auf dem Schild einer Hydraulikpumpe steht η = ${k1(p.e)}. a) Welcher Satz beschreibt das richtig? b) Eine zweite Pumpe hat bei gleicher abgegebener Leistung P_2 ein kleineres η. Was gilt für sie?`,
  asks: (p) => {
    const n = fmt(10 * p.e, 0), r = fmt(10 * (1 - p.e), 0);
    return [
      W('a) Richtig ist', p.o[0], `Von 10 kW an der Welle kommen ${n} kW im Öl an.`, [
        [`Von 10 kW an der Welle werden ${n} kW zu Wärme.`, `Zu Wärme wird der Rest: 10 kW − ${n} kW = ${r} kW. η nennt den Nutzen, nicht den Verlust.`],
        [`Für 10 kW im Öl braucht es ${n} kW an der Welle.`, 'Dann käme mehr heraus, als hineingeht. Der Nutzen ist immer kleiner als der Aufwand.'],
        [`Für 10 kW im Öl gehen ${r} kW als Wärme weg.`, `Die ${r} kW gelten für 10 kW Aufwand an der Welle. Für 10 kW im Öl ist der Aufwand grösser, also auch der Verlust.`],
      ]),
      W('b) Die zweite Pumpe', p.o[1], 'braucht mehr P_1 und wird wärmer', [
        ['braucht weniger P_1 und bleibt kühler', 'Umgekehrt: P_1 = P_2 : η. Teilst du durch eine kleinere Zahl, wird P_1 grösser.'],
        ['braucht gleich viel P_1, wird aber wärmer', 'Mehr Wärme muss irgendwoher kommen. Bei gleichem P_2 kommt sie aus einem grösseren P_1.'],
        ['braucht mehr P_1, bleibt aber gleich warm', 'Das zusätzliche P_1 kommt nicht im Öl an, P_2 ist ja gleich. Es wird zu Wärme.'],
      ]),
    ];
  },
  tipps: () => ['η = Nutzen : Aufwand = P_2 : P_1.', 'Bei der Pumpe ist der Aufwand die Leistung an der Welle, der Nutzen die Leistung im Ölstrom.', 'Für b): P_1 = P_2 : η und P_V = P_1 − P_2.'],
  loesung: (p) => {
    const P1 = 10 / p.e;
    return [
      `a) ${eq(`${w('P_2')} = η · ${w('P_1')} = ${k1(p.e)} · 10 kW = ${fmt(10 * p.e, 0)} kW`)}. Der Rest von ${fmt(10 * (1 - p.e), 0)} kW wird Wärme.`,
      `Sollen 10 kW im Öl ankommen, braucht es ${eq(`${w('P_1')} = 10 kW : ${k1(p.e)} = ${k2(P1)} kW`)}. Der Verlust ist dann ${eq(k2(P1 - 10) + ' kW')}.`,
      'b) Kleineres η bei gleichem P_2: <b>P_1 und P_V sind grösser</b>. Die Pumpe braucht mehr Strom und das Öl wird wärmer.',
      'Merke: Prozent beziehen sich beim Wirkungsgrad immer auf den Aufwand P_1.',
    ];
  },
});

export const AUFGABEN_AUSWAHL: Task[] = [P47T, P48T, P49T, P50T, P51T, P52T];
