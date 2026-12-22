// Rest aus dem Abgleich mit dem Arbeitsbuch Physik (22.12.2026), v70 bis v74: Knoten, zwei Körper im s-t-Diagramm,
// s-t-Diagramm mit Beschleunigung, Zeitverlust durch einen Halt.
// Basis: Tabellenbuch Metall S. 30 (Bewegungen) und Tabelle der Einheiten (1 kn = 1,852 km/h).
// Aufgabenlogik nach Arbeitsbuch Physik 2018: 32/9–10, 83/5–6, 84/17, 85/24, 85/p4. Eigene Texte und Bilder.
// Referenz Bild: K0588 (zwei Körper im s-t-Diagramm), K0591 (s-t: Anfahren, Fahren, Bremsen).
import { task, type Task } from '../../../core/types';
import { eq, l, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { C } from '../../../core/draw/svg';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as D from '../../mathe/diagramme/bilder';
import { vt } from '../beschleunigung/bilder';

const AP = 'nach Arbeitsbuch Physik ';
const KN = 1.852;

// ---------- v70: Knoten ----------
interface P70 { kn: number; s: number; s2: number; t2: number }
const V70 = task<P70>({
  id: 'v70', karte: 'gerade', stufe: 2, familie: 'rechnen', title: 'Rheinschiff und Fähre: Wie schnell ist ein Knoten?', src: `${AP}32/9–10; 1 kn nach Tabellenbuch, Einheiten`,
  gen: erst<P70>({ kn: 16, s: 40, s2: 60, t2: 2.5 }, () => ({ kn: pick([8, 10, 12, 14, 18]), s: pick([20, 25, 30, 50]), ...pick([{ s2: 45, t2: 1.5 }, { s2: 70, t2: 2.5 }, { s2: 50, t2: 2 }, { s2: 24, t2: 0.75 }]) })),
  text: (p) => `Die Geschwindigkeit von Schiffen wird in Knoten (kn) angegeben. Wie viele km/h ein Knoten ist, steht im Tabellenbuch bei den Einheiten (Geschwindigkeit). Schlag dort nach. a) Ein Frachtschiff fährt mit ${w(`${p.kn} kn`)}. Wie viel ist das in km/h? b) Wie viele Minuten braucht es für ${l(`${p.s} km`)}? c) Eine Fähre legt ${l(`${p.s2} km`)} in ${fmt(p.t2)} h zurück. Wie viele Knoten sind das?`,
  asks: (p) => [
    { k: 'a) v', unit: 'km/h', v: p.kn * KN, d: 2 },
    { k: 'b) t', unit: 'min', v: (p.s / (p.kn * KN)) * 60 },
    { k: 'c) v Fähre', unit: 'kn', v: p.s2 / p.t2 / KN, d: 2 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.kn / KN, msg: 'Ein Knoten ist mehr als 1 km/h. Also mal, nicht geteilt.' },
    { ask: 0, v: p.kn * 3.6, msg: '3,6 gilt für m/s in km/h. Für Knoten gilt der Wert aus dem Tabellenbuch.' },
    { ask: 1, v: (p.s / p.kn) * 60, msg: 'Knoten sind nicht km/h. Nimm das Resultat aus a).' },
    { ask: 1, v: p.s / (p.kn * KN), msg: 'Das sind Stunden. Mal 60 gibt Minuten.' },
    { ask: 2, v: p.s2 / p.t2, msg: 'Das sind km/h. Für Knoten noch durch den Wert aus dem Tabellenbuch teilen.' },
    { ask: 2, v: (p.s2 / p.t2) * KN, msg: 'Umgekehrt: Von km/h in Knoten teilst du. Die Zahl wird kleiner.' },
  ],
  tipps: () => ['1 Knoten ist 1 Seemeile pro Stunde. Eine Seemeile ist 1852 m lang.', 'a) Knoten mal 1,852 gibt km/h. b) t = s : v, dann h in min.', 'c) Zuerst v in km/h, dann durch 1,852.'],
  loesung: (p) => {
    const v = p.kn * KN, t = p.s / v, v2 = p.s2 / p.t2;
    return [
      `Tabellenbuch: ${eq('1 kn = 1 Seemeile/h = 1,852 km/h')}`,
      `a) ${eq(`${w('v')} = ${p.kn} · 1,852 km/h = ${w(`<b>${fmt(v, 2)} km/h</b>`)}`)}`,
      `b) ${eq(`t = ${l('s')} : ${w('v')} = ${l(`${p.s} km`)} : ${w(`${fmt(v, 2)} km/h`)} = ${fmt(t, 3)} h · 60 = <b>${fmt(t * 60, 1)} min</b>`)}`,
      `c) ${eq(`${w('v')} = ${l(`${p.s2} km`)} : ${fmt(p.t2)} h = ${fmt(v2, 2)} km/h`)}, ${eq(`${fmt(v2, 2)} : 1,852 = ${w(`<b>${fmt(v2 / KN, 2)} kn</b>`)}`)}`,
    ];
  },
});

// ---------- v71: zwei Körper, Begegnung mit Beschleunigung ----------
interface P71 { d: number; te: number; tm: number; o: number[][] }
/** B fährt gleichförmig von d nach 0 (Dauer te), A beschleunigt aus dem Stand. Begegnung bei tm. */
export const zwei71 = (p: { d: number; te: number; tm: number }) => {
  const v = p.d / p.te, sm = p.d - v * p.tm, a = (2 * sm) / p.tm ** 2;
  return { v, sm, a, ende: (a * p.te ** 2) / 2 };
};
const bild71 = (p: P71, loes: boolean) => {
  const q = zwei71(p), ymax = Math.ceil(Math.max(p.d, q.ende) / 2) * 2;
  return D.linien({
    x: { max: p.te, schritt: 2, zeichen: 't', einheit: 's', teil: 2 }, y: { max: ymax, schritt: 2, zeichen: 's', einheit: 'm', teil: 2 },
    kurven: [{ f: (t) => (q.a * t * t) / 2, farbe: C.L }, { pts: [[0, p.d], [p.te, 0]], farbe: C.V }],
    punkte: [{ x: p.te * 0.2, y: p.d * 0.8, t: 'B', lage: 'or', farbe: C.V }, { x: p.te * 0.8, y: q.ende * 0.64, t: 'A', lage: 'ol', farbe: C.L },
      ...(loes ? [{ x: p.tm, y: q.sm, ablesen: true as const, tx: `*${p.tm}`, ty: `*${fmt(q.sm, 1)}` }] : [])],
    titel: 'Weg-Zeit-Diagramm von zwei Wagen',
  });
};
const V71 = task<P71>({
  id: 'v71', karte: 'diagramm', stufe: 3, familie: 'bild', title: 'Zwei Wagen kommen sich entgegen, einer beschleunigt', src: `${AP}83/6`,
  gen: erst<P71>({ d: 8, te: 10, tm: 6, o: ord(3) }, () => ({ ...pick([{ d: 12, te: 12, tm: 8 }, { d: 10, te: 10, tm: 6 }, { d: 6, te: 12, tm: 8 }, { d: 12, te: 8, tm: 6 }]), o: ord(3) })),
  draw: (p) => bild71(p, false),
  loesungsbild: (p) => bild71(p, true),
  text: (p) => `Zwei Transportwagen fahren auf benachbarten Spuren aufeinander zu. Wagen A steht bei t = 0 am Ort s = 0 und beschleunigt dann gleichmässig. Wagen B kommt ihm gleichförmig entgegen. Lies im Diagramm ab und rechne. a) Nach welcher Zeit begegnen sie sich? b) Geschwindigkeit von B? c) Beschleunigung von A? d) Was ist bei der Begegnung bei beiden gleich? e) Wie weit sind sie nach ${p.te} s auseinander?`,
  asks: (p) => {
    const q = zwei71(p);
    return [
      { k: 'a) t', unit: 's', v: p.tm, tol: 0.03 },
      { k: 'b) v_B', unit: 'm/s', v: q.v, d: 2 },
      { k: 'c) a_A', unit: 'm/s²', v: q.a, tol: 0.05, d: 3 },
      W('d) Bei der Begegnung ist gleich', p.o[0], 'der Ort s der beiden Wagen', [
        ['die Geschwindigkeit der Wagen', 'Die Geschwindigkeit ist die Steigung. Die Graphen sind am Schnittpunkt verschieden steil.'],
        ['der gefahrene Weg der Wagen', `A ist von 0 aus ${fmt(q.sm, 1)} m gefahren, B von ${p.d} m aus ${fmt(p.d - q.sm, 1)} m.`],
      ]),
      { k: 'e) Abstand', unit: 'm', v: q.ende, tol: 0.04, d: 1 },
    ];
  },
  fehler: (p) => {
    const q = zwei71(p);
    return [
      { ask: 1, v: q.sm / p.tm, msg: 'Das ist die mittlere Geschwindigkeit von A. B startet oben.' },
      { ask: 1, v: 1 / q.v, msg: 'Umgekehrt: v = Weg durch Zeit.' },
      { ask: 2, v: q.sm / p.tm ** 2, msg: 'Die 2 fehlt: s = a · t² : 2, also a = 2 · s : t².' },
      { ask: 2, v: q.sm / p.tm, msg: 'Das ist die mittlere Geschwindigkeit von A, noch keine Beschleunigung.' },
      { ask: 4, v: Math.abs(p.d - q.ende), msg: 'B ist nicht mehr am Start. Lies ab, wo B am Schluss ist.' },
    ];
  },
  tipps: () => ['Der Schnittpunkt sagt dir Zeit und Ort der Begegnung.', 'B ist eine Gerade: v = Δs : Δt, am besten über die ganze Linie.', 'A startet aus dem Stand: s = a · t² : 2. Setze Zeit und Ort der Begegnung ein und stelle nach a um.'],
  loesung: (p) => {
    const q = zwei71(p);
    return [
      `Formel ohne Zahlen: ${eq(`${w('v')} = Δ${l('s')} : Δt`)}, ${eq(`${w('a')} = 2 · ${l('s')} : t²`)}`,
      `a) Schnittpunkt ablesen: <b>t = ${p.tm} s</b>, ${eq(`${l('s')} = ${l(`${fmt(q.sm, 1)} m`)}`)}`,
      `b) ${eq(`${w('v_B')} = ${l(`${p.d} m`)} : ${p.te} s = ${w(`<b>${fmt(q.v, 2)} m/s</b>`)}`)}. B fährt nach unten, also A entgegen.`,
      `c) ${eq(`${w('a_A')} = 2 · ${l(`${fmt(q.sm, 1)} m`)} : (${p.tm} s)² = ${w(`<b>${fmt(q.a, 3)} m/s²</b>`)}`)}`,
      'd) Schnittpunkt heisst: gleiche Zeit und <b>gleicher Ort</b>. Mehr nicht.',
      `e) B ist bei ${p.te} s am Ort 0. A ist bei ${eq(`${fmt(q.a, 3)} · ${p.te}² : 2 = ${l(`<b>${fmt(q.ende, 1)} m</b>`)}`)}. Das ist der Abstand.`,
    ];
  },
});

// ---------- v72: zwei Körper in gleicher Richtung, wer überholt wen ----------
interface P72 { r1: number; r2: number; t0: number; s2: number; xm: number; xs: number; g: [number, number]; o: number[][] }
/** A: s = s2 · (t : r2)². B startet bei t0 = r1 · r2 : (r1 + r2) und schneidet A bei r1 und r2. */
export const B72 = (p: { r1: number; r2: number; s2: number }) => (p.s2 * (1 - (p.r1 / p.r2) ** 2)) / (p.r2 - p.r1);
const SAETZE72: Omit<P72, 'o'>[] = [
  { r1: 15, r2: 30, t0: 10, s2: 4, xm: 35, xs: 5, g: [2, 2] }, { r1: 12, r2: 24, t0: 8, s2: 4, xm: 28, xs: 4, g: [2, 2] },
  { r1: 20, r2: 60, t0: 15, s2: 4.5, xm: 70, xs: 10, g: [2, 2] }, { r1: 10, r2: 40, t0: 8, s2: 3.2, xm: 50, xs: 10, g: [5, 5] },
];
const V72 = task<P72>({
  id: 'v72', karte: 'diagramm', stufe: 2, familie: 'bild', title: 'Wer überholt wen?', src: `${AP}83/5`,
  gen: () => ({ ...pick(SAETZE72), o: ord(3, 3) }),
  draw: (p) => {
    const vB = B72(p), ymax = Math.ceil(p.s2 * 1.25), ende = Math.min(p.xm, p.t0 + ymax / vB);
    return D.linien({
      x: { max: p.xm, schritt: p.xs, zeichen: 't', einheit: 's', teil: p.g[0] }, y: { max: ymax, schritt: 1, zeichen: 's', einheit: 'm', teil: p.g[1] },
      kurven: [{ f: (t) => p.s2 * (t / p.r2) ** 2, farbe: C.L }, { pts: [[0, 0], [p.t0, 0], [ende, vB * (ende - p.t0)]], farbe: C.V }],
      punkte: [
        { x: p.r1, y: p.s2 * (p.r1 / p.r2) ** 2, t: '1', lage: 'ol', farbe: C.INK }, { x: p.r2, y: p.s2, t: '2', lage: 'ol', farbe: C.INK },
        { x: p.r1 * 0.55, y: p.s2 * ((p.r1 * 0.55) / p.r2) ** 2, t: 'A', lage: 'o', farbe: C.L }, { x: p.r1 + (p.r2 - p.r1) * 0.45, y: vB * (p.r1 + (p.r2 - p.r1) * 0.45 - p.t0), t: 'B', lage: 'ol', farbe: C.V },
      ],
      titel: 'Weg-Zeit-Diagramm: A beschleunigt, B startet später',
    });
  },
  text: () => 'Zwei Transportwagen A und B stehen nebeneinander am gleichen Ort und fahren in die gleiche Richtung. A fährt bei t = 0 los und beschleunigt gleichmässig. B wartet noch, dann fährt er sofort mit fester Geschwindigkeit. Das Diagramm zeigt beide Wege. a) Wie viele Sekunden wartet B? b) Wie schnell fährt B? c) Wer ist zwischen den Punkten 1 und 2 vorne? d) Was passiert im Punkt 2? e) Wie schnell ist A im Punkt 2?',
  asks: (p) => [
    { k: 'a) Wartezeit', unit: 's', v: p.t0, tol: 0.06 },
    { k: 'b) v_B', unit: 'm/s', v: B72(p), d: 2, tol: 0.05 },
    W('c) Vorne ist', p.o[0], 'Wagen B', [['Wagen A', 'Vorne ist, wer weiter gefahren ist. Dessen Graph liegt höher.'], ['keiner, sie sind gleichauf', 'Gleichauf sind sie nur in den Punkten 1 und 2.']]),
    W('d) Im Punkt 2', p.o[1], 'überholt A den Wagen B', [['überholt B den Wagen A', 'Das war im Punkt 1. Nach Punkt 2 liegt der Graph von A höher.'], ['sind beide gleich schnell', 'Sie sind am gleichen Ort. Gleich schnell wären sie, wenn die Graphen gleich steil wären.']]),
    { k: 'e) v_A', unit: 'm/s', v: (2 * p.s2) / p.r2, d: 3, tol: 0.04 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.r1, msg: 'Das ist Punkt 1. Gesucht ist die Zeit, bei der der Graph von B die Achse verlässt.' },
    { ask: 1, v: p.s2 / p.r2, msg: 'B fährt erst später los. Zieh die Wartezeit ab: v = Δs : Δt.' },
    { ask: 4, v: p.s2 / p.r2, msg: 'Das ist die mittlere Geschwindigkeit von A. Am Schluss ist er doppelt so schnell: v = 2 · s : t.' },
    { ask: 4, v: B72(p), msg: 'Das ist die Geschwindigkeit von B. Im Punkt 2 sind nur die Orte gleich.' },
  ],
  tipps: () => ['Wer weiter oben liegt, ist weiter gefahren. Schnittpunkt = gleicher Ort.', 'v_B = Steigung der Geraden. Nimm zwei Punkte, die du gut ablesen kannst, z. B. Start von B und Punkt 2.', 'A startet aus dem Stand: s = v · t : 2, also v = 2 · s : t.'],
  loesung: (p) => {
    const s1 = p.s2 * (p.r1 / p.r2) ** 2;
    return [
      `Formel ohne Zahlen: ${eq(`${w('v_B')} = Δ${l('s')} : Δt`)}, ${eq(`${w('v_A')} = 2 · ${l('s')} : t`)}`,
      `a) Der Graph von B verlässt die Achse bei <b>${p.t0} s</b>.`,
      `b) ${eq(`${w('v_B')} = ${l(`${fmt(p.s2)} m`)} : (${p.r2} − ${p.t0}) s = ${w(`<b>${fmt(B72(p), 2)} m/s</b>`)}`)}`,
      `c) Punkt 1 (${p.r1} s, ${fmt(s1)} m): B überholt A. Danach liegt der Graph von B höher: <b>B ist vorne.</b>`,
      `d) Punkt 2 (${p.r2} s, ${fmt(p.s2)} m): A ist inzwischen schneller und <b>überholt B</b>.`,
      `e) ${eq(`${w('v_A')} = 2 · ${l(`${fmt(p.s2)} m`)} : ${p.r2} s = ${w(`<b>${fmt((2 * p.s2) / p.r2, 3)} m/s</b>`)}`)}. Das ist mehr als v_B. Darum zieht A vorbei.`,
    ];
  },
});

// ---------- v73: s-t-Diagramm mit vier Abschnitten ----------
interface P73 { t: number[]; v: number; o: number[][] }
/** Orte am Ende der Abschnitte I bis IV. t = Dauer der vier Abschnitte. */
export const orte73 = (p: { t: number[]; v: number }) => { const [, a, k, b] = p.t, s1 = (p.v * a) / 2, s2 = s1 + p.v * k; return [0, s1, s2, s2 + (p.v * b) / 2]; };
const V73 = task<P73>({
  id: 'v73', karte: 'diagramm', stufe: 3, familie: 'bild', knobel: true, title: 'Weg-Zeit-Diagramm mit Anfahren und Bremsen', src: `${AP}85/24, 85/p4`,
  gen: erst<P73>({ t: [7, 6, 4, 8], v: 1.2, o: ord(5) }, () => ({ ...pick([{ t: [5, 4, 5, 8], v: 1.5 }, { t: [4, 6, 6, 5], v: 1 }, { t: [6, 5, 5, 10], v: 1.2 }, { t: [4, 8, 5, 6], v: 1.5 }]), o: ord(5) })),
  draw: (p) => {
    const z = p.t.map((_, i) => p.t.slice(0, i + 1).reduce((a, b) => a + b, 0)), s = orte73(p), a1 = p.v / p.t[1], a3 = p.v / p.t[3];
    const f = (t: number) => (t <= z[0] ? 0 : t <= z[1] ? (a1 * (t - z[0]) ** 2) / 2 : t <= z[2] ? s[1] + p.v * (t - z[1]) : s[3] - (a3 * (z[3] - t) ** 2) / 2);
    const mitte = [z[0] / 2, z[0] + p.t[1] * 0.45, z[1] + p.t[2] / 2, z[2] + p.t[3] * 0.55];
    const bild = D.linien({
      x: { max: Math.ceil(z[3] / 2) * 2, schritt: 2, zeichen: 't', einheit: 's' }, y: { max: Math.ceil(s[3] / 2) * 2, schritt: 2, zeichen: 's', einheit: 'm' },
      kurven: [{ f, bis: z[3], farbe: C.V }],
      punkte: [{ x: z[0], y: 0, tx: String(z[0]) }, ...[1, 2, 3].map((i) => ({ x: z[i], y: s[i], ablesen: true as const, tx: String(z[i]), ty: fmt(s[i], 2) })),
        ...mitte.map((x, i) => ({ x, y: f(x), t: ['I', 'II', 'III', 'IV'][i], lage: (['o', 'ol', 'ol', 'ur'] as const)[i], farbe: C.V }))],
      titel: 'Weg-Zeit-Diagramm eines Portalroboters',
    });
    return bild;
  },
  text: () => 'Ein Portalroboter fährt eine Achse. Das Weg-Zeit-Diagramm hat vier Abschnitte: I warten, II gleichmässig beschleunigen, III gleichförmig fahren, IV gleichmässig bremsen bis zum Stand. a) Geschwindigkeit in Abschnitt III? b) Beschleunigung in Abschnitt II? c) Verzögerung in Abschnitt IV? d) Welche Form hat Abschnitt IV im v-t-Diagramm?',
  asks: (p) => [
    { k: 'a) v', unit: 'm/s', v: p.v, d: 2 }, { k: 'b) a_II', unit: 'm/s²', v: p.v / p.t[1], d: 3, tol: 0.02 }, { k: 'c) a_IV', unit: 'm/s²', v: p.v / p.t[3], d: 3, tol: 0.02 },
    W('d) Abschnitt IV im v-t-Diagramm', p.o[0], 'fallende Gerade', [
      ['steigende Gerade', 'Steigend heisst im v-t-Diagramm: Er wird schneller. Das ist Abschnitt II.'],
      ['waagrechte Gerade', 'Waagrecht heisst: v bleibt gleich. Das ist Abschnitt III.'],
      ['flacher werdende Kurve', 'So sieht Abschnitt IV im s-t-Diagramm aus. Im v-t-Diagramm nimmt v gleichmässig ab.'],
      ['steiler werdende Kurve', 'So sieht Abschnitt II im s-t-Diagramm aus.'],
    ]),
  ],
  fehler: (p) => {
    const s = orte73(p), z = p.t.map((_, i) => p.t.slice(0, i + 1).reduce((a, b) => a + b, 0));
    return [
      { ask: 0, v: s[2] / z[2], msg: 'Nur Abschnitt III nehmen: Δs und Δt sind Differenzen (Ende minus Anfang).' },
      { ask: 0, v: s[2] / p.t[2], msg: 'Der Weg beginnt in III nicht bei 0. Zieh den Ort am Anfang von III ab.' },
      { ask: 1, v: s[1] / p.t[1] ** 2, msg: 'Die 2 fehlt: s = a · t² : 2, also a = 2 · s : t².' },
      { ask: 1, v: (2 * s[1]) / z[1] ** 2, msg: 'Die Wartezeit zählt nicht. Beschleunigt wird nur in Abschnitt II.' },
      { ask: 2, v: (2 * s[3]) / p.t[3] ** 2, msg: 'Bremsweg = Ort am Ende minus Ort am Anfang von IV.' },
      { ask: 2, v: p.v / z[3], msg: 'Nur die Dauer von Abschnitt IV zählt.' },
    ];
  },
  tipps: () => ['Schreib für jeden Abschnitt Δs und Δt auf (Ende minus Anfang).', 'In III ist der Graph gerade: v = Δs : Δt. Diese Geschwindigkeit ist das Ende von II und der Anfang von IV.', 'a = v : Δt. Kontrolle mit dem Weg: Δs = a · Δt² : 2.'],
  loesung: (p) => {
    const s = orte73(p), [, a, k, b] = p.t;
    return [
      `Formel ohne Zahlen: ${eq(`${w('v')} = Δ${l('s')} : Δt`)}, ${eq(`${w('a')} = ${w('v')} : Δt`)}`,
      `a) ${eq(`${w('v')} = (${fmt(s[2])} − ${fmt(s[1])}) m : ${k} s = ${w(`<b>${fmt(p.v, 2)} m/s</b>`)}`)}`,
      `b) In ${a} s von 0 auf v: ${eq(`${w('a')} = ${fmt(p.v, 2)} m/s : ${a} s = ${w(`<b>${fmt(p.v / a, 3)} m/s²</b>`)}`)}. Kontrolle: ${eq(`2 · ${fmt(s[1])} m : (${a} s)² = ${fmt((2 * s[1]) / a ** 2, 3)} m/s²`)}`,
      `c) In ${b} s von v auf 0: ${eq(`${w('a')} = ${fmt(p.v, 2)} m/s : ${b} s = ${w(`<b>${fmt(p.v / b, 3)} m/s²</b>`)}`)}`,
      'd) v nimmt gleichmässig bis 0 ab: <b>fallende Gerade</b>. Im s-t-Diagramm wird der Graph dabei immer flacher.',
    ];
  },
  loesungsbild: (p) => {
    const z = p.t.map((_, i) => p.t.slice(0, i + 1).reduce((a, b) => a + b, 0));
    return D.linien({
      x: { max: Math.ceil(z[3] / 2) * 2, schritt: 2, zeichen: 't', einheit: 's' }, y: { max: 2, schritt: 0.5, zeichen: 'v', einheit: 'm/s', d: 1 }, h: 300,
      kurven: [{ pts: [[0, 0], [z[0], 0], [z[1], p.v], [z[2], p.v], [z[3], 0]], farbe: C.V }],
      punkte: [{ x: z[2], y: p.v, ablesen: 'y', ty: fmt(p.v) }, { x: z[2] + p.t[3] * 0.5, y: p.v / 2, t: 'IV', lage: 'or', farbe: C.V }],
      titel: 'Gleiche Fahrt als v-t-Diagramm',
    });
  },
});

// ---------- v74: Zug mit Halt, wie viel Zeit geht verloren? ----------
interface P74 { v: number; ab: number; th: number; an: number }
export const halt74 = (p: P74) => {
  const v = p.v / 3.6, tb = v / p.ab, ta = v / p.an, sb = (v * tb) / 2, sa = (v * ta) / 2, tg = tb + p.th * 60 + ta;
  return { v, tb, ta, sb, sa, tg, td: (sb + sa) / v, verl: tg - (sb + sa) / v };
};
const V74 = task<P74>({
  id: 'v74', karte: 'beschleunigt', stufe: 3, familie: 'kette', title: 'Was kostet ein Halt am Bahnhof?', src: `${AP}84/17`,
  gen: erst<P74>({ v: 90, ab: 0.8, th: 2, an: 0.6 }, () => ({ v: pick([72, 90, 108, 126]), ab: pick([0.6, 0.8, 0.9]), th: pick([1, 1.5, 3]), an: pick([0.4, 0.5, 0.6]) })),
  text: (p) => `Ein Zug fährt mit ${w(`${p.v} km/h`)}. Er bremst mit ${w(`${fmt(p.ab)} m/s²`)} bis zum Stand, hält ${fmt(p.th)} min am Bahnhof und fährt mit ${w(`${fmt(p.an)} m/s²`)} wieder an, bis er ${w(`${p.v} km/h`)} hat. Zeichne zuerst das v-t-Diagramm als Skizze. a) Wie lang ist der Bremsweg? b) Wie lang ist der Weg beim Anfahren? c) Wie lange dauert das Ganze vom Beginn des Bremsens an? d) Wie viele Sekunden früher wäre der Zug am gleichen Ort, wenn er ohne Halt durchfährt?`,
  asks: (p) => { const q = halt74(p); return [{ k: 'a) s Bremsen', unit: 'm', v: q.sb }, { k: 'b) s Anfahren', unit: 'm', v: q.sa }, { k: 'c) t', unit: 's', v: q.tg }, { k: 'd) Zeitgewinn', unit: 's', v: q.verl }]; },
  fehler: (p) => {
    const q = halt74(p);
    return [
      { ask: 0, v: q.v * q.tb, msg: 'So weit käme er ohne Bremsen. Beim Bremsen ist die Fläche ein Dreieck: s = v · t : 2.' },
      { ask: 0, v: p.v ** 2 / (2 * p.ab), msg: 'km/h zuerst in m/s umrechnen: durch 3,6.' },
      { ask: 1, v: q.v * q.ta, msg: 'Beim Anfahren aus dem Stand gilt s = v · t : 2.' },
      { ask: 2, v: q.tb + q.ta, msg: 'Die Haltezeit fehlt noch.' },
      { ask: 2, v: q.tb + q.ta + p.th, msg: 'Die Haltezeit steht in Minuten. Rechne sie in s um.' },
      { ask: 3, v: p.th * 60, msg: 'Auch Bremsen und Anfahren kosten Zeit, nicht nur das Stehen.' },
      { ask: 3, v: q.tg, msg: 'Ohne Halt braucht der Zug für die gleiche Strecke auch Zeit. Zieh sie ab.' },
    ];
  },
  tipps: () => ['Drei Teile: bremsen, stehen, anfahren. t = v : a und s = v · t : 2 für Bremsen und Anfahren.', 'Ohne Halt fährt er die gleiche Strecke (Bremsweg + Anfahrweg) mit fester Geschwindigkeit: t = s : v.', 'Zeitgewinn = Zeit mit Halt minus Zeit ohne Halt.'],
  loesung: (p) => {
    const q = halt74(p);
    return [
      `Formel ohne Zahlen: ${eq(`t = ${w('v')} : ${w('a')}`)}, ${eq(`${l('s')} = ${w('v')} · t : 2`)}`,
      `Zuerst umrechnen: ${eq(`${w('v')} = ${p.v} : 3,6 = ${w(`${fmt(q.v, 2)} m/s`)}`)}`,
      `a) ${eq(`t_1 = ${fmt(q.v, 2)} : ${fmt(p.ab)} = ${fmt(q.tb, 1)} s`)}, ${eq(`${l('s_1')} = ${fmt(q.v, 2)} m/s · ${fmt(q.tb, 1)} s : 2 = ${l(`<b>${fmt(q.sb)} m</b>`)}`)}`,
      `b) ${eq(`t_2 = ${fmt(q.v, 2)} : ${fmt(p.an)} = ${fmt(q.ta, 1)} s`)}, ${eq(`${l('s_2')} = ${fmt(q.v, 2)} m/s · ${fmt(q.ta, 1)} s : 2 = ${l(`<b>${fmt(q.sa)} m</b>`)}`)}`,
      `c) ${eq(`t = ${fmt(q.tb, 1)} s + ${fmt(p.th * 60)} s + ${fmt(q.ta, 1)} s = <b>${fmt(q.tg)} s</b>`)}`,
      `d) Ohne Halt: ${eq(`t = (${fmt(q.sb)} + ${fmt(q.sa)}) m : ${fmt(q.v, 2)} m/s = ${fmt(q.td, 1)} s`)}. Zeitgewinn: ${eq(`${fmt(q.tg, 1)} s − ${fmt(q.td, 1)} s = <b>${fmt(q.verl)} s</b>`)}`,
      'Merke: Verloren geht die Haltezeit plus die halbe Brems- und Anfahrzeit.',
    ];
  },
  loesungsbild: (p) => {
    const q = halt74(p), x1 = q.tb + p.th * 60, dt = q.tg > 200 ? 60 : q.tg > 110 ? 30 : 20;
    return vt([[0, q.v], [q.tb, 0], [x1, 0], [q.tg, q.v]], { tmax: Math.ceil((q.tg + 10) / dt) * dt, dt, dv: 10, vmax: q.v * 1.15, titel: 'Zug mit Halt', marken: [{ t: (q.tb + x1) / 2, v: 0, dy: -12, text: 'Halt' }, { t: q.tb * 0.3, v: q.v * 0.3, text: 's₁' }, { t: q.tg - q.ta * 0.3, v: q.v * 0.3, text: 's₂' }] });
  },
});

export const AP_REST: Task[] = sauber([V70, V72, V71, V73, V74]);
