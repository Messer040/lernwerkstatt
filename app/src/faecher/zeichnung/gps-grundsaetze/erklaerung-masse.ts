// Bild-Erklärung Grössenmassmerkmale (g20–g24): Buchstaben lesen, Bedeutung am unrunden Teil sehen, Gruppe bestimmen.
import type { SchrittMap } from '../../../core/erklaerung';
import { C } from '../../../core/draw/svg';
import { E, dazu, hebe, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import * as G from './bilderGrund';
import { huelleDeutung } from './bilderHuelle';
import { AB, LPW, R, RQ, bildVon, feld, merk, quer, rang, ring, zylinder } from './erklaerung-bilder';

type Gruppe = 'örtlich' | 'global' | 'kombi' | 'rang';
interface M { s: string; n: string; g: Gruppe }
const GR: Record<Gruppe, string> = { örtlich: 'Örtliches Grössenmass', global: 'Globales Grössenmass', kombi: 'Kombination aus örtlichem und globalem Grössenmass', rang: 'Rangordnungsgrössenmass' };
/** Was die Gruppe bedeutet, in einem Satz. */
const GRUND: Record<Gruppe, string> = {
  örtlich: 'Örtlich heisst: Es gilt an <b>einer Stelle</b>. Woanders kann der Wert anders sein.',
  global: 'Global heisst: <b>Ein einziger Wert</b> für das ganze Element, von Stirnseite zu Stirnseite.',
  kombi: 'Kombination heisst: ein örtliches Mass für die eine Grenze, ein globales für die andere.',
  rang: 'Rangordnung heisst: Zuerst misst du viele örtliche Masse. Dann wählst oder rechnest du <b>einen</b> Wert daraus.',
};
const fx = (v: number, d = 2) => v.toFixed(d).replace('.', ',');
const SA = LPW.reduce((a, b) => a + b, 0) / 5, SD = (LPW[0] + LPW[4]) / 2, SR = LPW[4] - LPW[0];
const SQ = Math.sqrt(LPW.reduce((a, x) => a + (x - SA) ** 2, 0) / 4);
/** Bedeutung (Satz) und Prinzipbild. Radien der angepassten Zylinder kommen aus dem gezeichneten Formfehler. */
const SINN: Record<string, [string, Bild]> = {
  LP: ['Du misst zwischen zwei gegenüberliegenden Punkten, wie mit dem Messschieber. Jede Stelle liefert einen eigenen Wert.', zylinder({ lp: true, text: 'LP: Punkt zu Punkt', farbe: C.L })],
  LS: ['Du denkst dir die grösste Kugel, die an dieser Stelle hineinpasst. Ihr Durchmesser ist das Mass.', zylinder({ kugel: true, text: 'LS: Kugel an einer Stelle', farbe: C.L })],
  CC: ['Du misst in einem Querschnitt den Umfang und teilst durch π. Das gibt den Durchmesser.', quer({ umfang: true, text: ['Umfang U rundherum', 'CC = U : π'] })],
  CA: ['Du misst in einem Querschnitt die Fläche. Das Mass ist der Durchmesser des Kreises mit gleicher Fläche.', quer({ flaeche: true, text: ['Fläche A', 'gleich grosser Kreis:', 'CA = √(4 · A : π)'] })],
  GG: ['Ein idealer Zylinder wird so gelegt, dass die Summe aller quadrierten Abweichungen am kleinsten ist (Gauss). Er liegt mitten in den Wellen.', zylinder({ r: AB.mittel, stufen: true, text: 'GG: Summe der Quadrate am kleinsten' })],
  GC: ['Ein idealer Zylinder wird so gelegt, dass die <b>grösste</b> Abweichung möglichst klein wird. Sie ist dann aussen und innen gleich gross.', zylinder({ r: (AB.max + AB.min) / 2, text: 'GC: grösste Abweichung am kleinsten' })],
  GX: ['Gesucht ist der <b>grösste</b> ideale Zylinder, der innen hineinpasst. Bei einer Bohrung ist das der dickste Dorn, der noch durchgeht.', zylinder({ r: AB.min, text: 'GX: grösster Zylinder innen' })],
  GN: ['Gesucht ist der <b>kleinste</b> ideale Zylinder, der aussen herum passt. Bei einer Welle ist das die engste Hülle.', zylinder({ r: AB.max, text: 'GN: kleinster Zylinder aussen' })],
  CV: ['Du bestimmst das Volumen des ganzen Zylinders. Das Mass ist der Durchmesser des idealen Zylinders mit gleichem Volumen.', zylinder({ r: AB.volumen, flaeche: true, text: 'CV: gleiches Volumen, gleiche Länge' })],
  E: ['Bei der Welle: Oben gilt eine Hülle mit dem Höchstmass, unten jedes Zweipunktmass. So begrenzt das Mass auch die Form.', () => huelleDeutung({ form: 'krumm', huelle: 'Hülle mit Höchstmass', lp: 'jedes LP ≥ Mindestmass' })],
  SX: [`Im Beispiel gibt es fünf Messwerte. Der <b>grösste</b> zählt: ${fx(LPW[4])} mm.`, rang({ w: LPW[4], name: `SX = ${fx(LPW[4])}`, punkt: 4 })],
  SN: [`Im Beispiel gibt es fünf Messwerte. Der <b>kleinste</b> zählt: ${fx(LPW[0])} mm.`, rang({ w: LPW[0], name: `SN = ${fx(LPW[0])}`, punkt: 0 })],
  SA: [`Alle fünf Messwerte addieren und durch 5 teilen. Im Beispiel gibt das ${fx(SA, 3)} mm.`, rang({ w: SA, name: `SA = Summe : 5 = ${fx(SA, 3)}` })],
  SM: [`Die Messwerte der Grösse nach ordnen. Der Wert in der Mitte zählt: der dritte von fünf, ${fx(LPW[2])} mm.`, rang({ w: LPW[2], name: `SM = ${fx(LPW[2])} (Mitte)`, punkt: 2 })],
  SD: [`Nur der kleinste und der grösste Wert zählen. Die Mitte dazwischen ist im Beispiel ${fx(SD, 3)} mm.`, rang({ w: SD, name: `SD = (${fx(LPW[0])} + ${fx(LPW[4])}) : 2` })],
  SR: [`Es zählt der Abstand vom kleinsten bis zum grössten Wert. Im Beispiel sind das ${fx(SR)} mm.`, rang({ spanne: true, name: `SR = ${fx(LPW[4])} − ${fx(LPW[0])} = ${fx(SR)}` })],
  SQ: [`Es zählt, wie stark die Werte um den Mittelwert streuen. Im Beispiel ist die Standardabweichung ${fx(SQ, 3)} mm.`, rang({ streu: true, name: `SQ = ${fx(SQ, 3)} (Streuung)` })],
};
const ERST = (s: string) => ({ L: 'L = örtlich (lokal)', G: 'G = global', C: 'C = berechnet aus Umfang, Fläche oder Volumen', S: 'S = Rangordnung', E: 'E = Hülle (englisch «envelope»)' })[s[0]]!;
/** Zweiter Buchstabe als Eselsbrücke. */
const ZWEIT: Record<string, string> = {
  LP: 'P = Punkte', LS: 'S = Kugel (englisch «sphere»)', CC: 'C = Umfang (englisch «circumference»)', CA: 'A = Fläche (englisch «area»)', CV: 'V = Volumen', GG: 'G = Gauss', GC: 'C = Tschebyschow (englisch «Chebyshev»), das ist Minimax',
  GX: 'X = maximal, also der grösste', GN: 'N = minimal, also der kleinste', E: 'E steht allein', SX: 'X = maximal', SN: 'N = minimal', SA: 'A = Durchschnitt (englisch «average»)', SM: 'M = Median', SD: 'D = Mitte zwischen Kleinstem und Grösstem', SR: 'R = Spanne (englisch «range»)', SQ: 'Q = quadratische Streuung',
};
/** Prinzipbild ohne das gesuchte Zeichen (g21): «SX = 20,05» wird «? = 20,05». */
const ohneZeichen = (b: Bild, s: string): Bild => dazu(b, (svg) => svg.querySelectorAll('text').forEach((t) => { if (new RegExp(`^${s}(?![A-Za-zÄÖÜäöü])`).test(t.textContent ?? '')) t.textContent = t.textContent!.replace(s, '?'); }));
/** Zeile des Symbols in der Übersicht massmerkmale() [x, y, w, h]. */
const ORT: Record<Gruppe, [number, number, string[]]> = {
  örtlich: [8, 10, ['LP', 'LS', 'ACS', 'CC', 'CA']], global: [324, 10, ['GG', 'GC', 'GX', 'GN', 'CV']], kombi: [8, 222, ['E']], rang: [324, 222, ['SX', 'SN', 'SA', 'SM', 'SD', 'SR', 'SQ']],
};
const zeile = (m: M): [number, number, number, number] => { const [x, y, l] = ORT[m.g]; return [x, y + 42 + l.indexOf(m.s) * 32, 308, 28]; };
const kopf = (g: Gruppe): [number, number, number, number] => [ORT[g][0], ORT[g][1], 308, 36];
const spezVon = (m: M): Bild => () => G.welleAngabe({ spez: m.g === 'rang' ? ['⌀20 ±0,1', '(LP)', `(${m.s})`] : ['⌀20 ±0,1', `(${m.s})`] });
const uebersicht: Bild = () => B.massmerkmale();

export const MASSE: SchrittMap = {
  g20: (p: { m: M; ab: M[] }) => {
    const { m, ab } = p, b = bildVon('g20', p), f = ab[0];
    return E([
      [m.g === 'rang' ? `Hinter dem Mass stehen zwei Zeichen. Gefragt ist das zweite, ${m.s}. Lies die Buchstaben einzeln.` : m.s === 'E' ? 'Hinter dem Mass steht E im Kreis. Überlege, für welches Wort dieser Buchstabe steht.' : `Hinter dem Mass steht ${m.s}. Lies die Buchstaben einzeln, dann musst du nichts auswendig lernen.`, hebe(b, m.s)],
      [m.s === 'E' ? `${ERST('E')}. Es ist das einzige Zeichen mit nur einem Buchstaben und einem runden Kreis.` : `Erster Buchstabe: ${ERST(m.s)}. Zweiter Buchstabe: ${ZWEIT[m.s]}.`, merk(hebe(b, m.s), `${m.s === 'E' ? '' : `${m.s}: `}${ERST(m.s).split(' (')[0].replace(' aus Umfang, Fläche oder Volumen', '')}`)],
      [SINN[m.s][0], SINN[m.s][1]],
      [`Der Name dazu ist <b>«${m.n}»</b>. ${GRUND[m.g]}`, merk(SINN[m.s][1], `${m.s} = ${GR[m.g].split(' aus')[0]}`)],
      [`«${f.n}» hat das Symbol ${f.s}. ${SINN[f.s][0]}`, SINN[f.s][1]],
      [`Kontrolle in der Übersicht: ${m.s} steht unter «${m.g === 'kombi' ? 'Kombination' : m.g === 'rang' ? 'Rangordnung' : GR[m.g]}».`, feld(uebersicht, zeile(m))],
    ]);
  },
  g21: (p: { m: M; ab: M[] }) => {
    const { m, ab } = p, f = ab[0];
    return E([
      [`Du kennst den Namen und suchst das Zeichen. Überlege zuerst, was «${m.n}» am Teil bedeutet.`, bildVon('g21', p)],
      [SINN[m.s][0], ohneZeichen(SINN[m.s][1], m.s)],
      [`${GRUND[m.g]} ${m.s === 'E' ? `Hier genügt ein einziger Buchstabe: ${ERST(m.s)}.` : m.s[0] === 'C' ? `Der erste Buchstabe ist hier aber nicht ${m.g === 'global' ? 'G' : 'L'}, sondern ${ERST(m.s)}.` : `Das hilft beim ersten Buchstaben: ${ERST(m.s)}.`}`, feld(uebersicht, kopf(m.g))],
      [`${m.s === 'E' ? 'Mehr Buchstaben braucht es nicht' : `Jetzt der zweite Buchstabe: ${ZWEIT[m.s]}`}. Das Symbol ist <b>${m.s}</b>.`, hebe(spezVon(m), m.s)],
      [`${f.s} wäre falsch. Es steht für «${f.n}». ${SINN[f.s][0]}`, SINN[f.s][1]],
      ...(m.g === 'rang' ? [[`Beachte: ${m.s} steht nie allein. Davor gehört ein örtliches Mass wie LP, denn es braucht zuerst Messwerte.`, hebe(spezVon(m), 'LP', m.s)] as [string, Bild]] : []),
    ]);
  },
  g22: (p: { m: M }) => {
    const { m } = p;
    const nah: Record<Gruppe, string> = {
      örtlich: '«Globales Grössenmass» stimmt nicht: Dort gibt es nur einen Wert für das ganze Element.',
      global: '«Örtliches Grössenmass» stimmt nicht: Dort hat jede Stelle einen eigenen Wert.',
      kombi: '«Globales Grössenmass» ist nur die halbe Wahrheit: Die Hülle ist global, das Mindestmass prüft man örtlich mit LP.',
      rang: '«Örtliches Grössenmass» stimmt nicht: Die örtlichen Masse sind erst die Messwerte. Die Rangordnung macht daraus einen einzigen.',
    };
    return E([
      ['Vier Felder, vier Gruppen. Lies zuerst nur die Überschriften.', feld(uebersicht, kopf('örtlich'), kopf('global'), kopf('kombi'), kopf('rang'))],
      [`Suche jetzt ${m.s}. Tipp: ${ERST(m.s)}. ${m.s === 'E' ? 'Die Hülle arbeitet mit dem Zweipunktmass zusammen.' : m.s[0] === 'C' ? `C kommt in zwei Gruppen vor. Schau darum auf den zweiten Buchstaben: ${ZWEIT[m.s]}.` : 'Damit weisst du schon, wo du anfangen musst.'}`, bildVon('g22', p)],
      [`Gefunden. Fahre mit dem Finger nach oben zur Überschrift. ${m.s} gehört zu: <b>«${GR[m.g]}»</b>.`, feld(uebersicht, zeile(m), kopf(m.g))],
      [`Passt das zur Bedeutung? ${SINN[m.s][0]}`, SINN[m.s][1]],
      [`${GRUND[m.g]} ${nah[m.g]}`, merk(SINN[m.s][1], `${m.s}: ${m.g === 'kombi' ? 'örtlich + global' : m.g === 'rang' ? 'ein Wert aus vielen' : m.g === 'global' ? 'ein Wert fürs ganze Element' : 'ein Wert pro Stelle'}`)],
    ]);
  },
  g23: (p) => {
    const b = bildVon('g23', p), gut: Bild = () => G.welleAngabe({ spez: ['⌀16 ±0,1', '(LP)', '(SX)'], lp: true });
    return E([
      ['Der Kollege schreibt nur SX hinter das Mass. Überlege: Das Grösste <b>wovon</b>?', hebe(b, 'SX')],
      ['Um das Grösste zu finden, brauchst du zuerst mehrere Messwerte. Wie diese gemessen werden, sagt SX nicht.', rang({ basis: 16 })],
      ['Mit Punkten, mit Kugeln oder über den Umfang: Je nachdem kommen andere Werte heraus. Die Angabe ist unvollständig.', ring(b, 356, 40, 30, 24)],
      [`Rangordnungsgrössenmasse stehen darum nie allein. Der Fehler ist: ${R('g23', p)}.`, merk(b, 'SX braucht ein Mass davor')],
      ['Richtig wird es mit LP davor: Miss viele Zweipunktmasse und nimm das grösste davon.', hebe(gut, 'LP', 'SX')],
      ['«Das Symbol SX ist nicht gültig» stimmt nicht. Das Symbol gibt es, und es ist nützlich. Falsch ist nur, dass es ohne Partner dasteht.', rang({ w: LPW[4], name: `LP + SX: ${fx(LPW[4] - 4)}`, punkt: 4, basis: 16 })],
    ]);
  },
  g24: (p) => {
    const b = bildVon('g24', p), k = (n: number): Bild => quer({ kreise: [{ ...RQ.aussen, t: 'GN aussen herum', farbe: C.R }, { ...RQ.innen, t: 'GX innen hinein', farbe: C.L }, { ...RQ.mittel, t: 'GG, GC dazwischen', farbe: C.V }].slice(0, n) });
    return E([
      ['Im Symbol steht ein Fragezeichen, dahinter ACS. Was muss an die Stelle des Fragezeichens?', hebe(b, '?')],
      ['ACS heisst beliebiger Querschnitt. Du schneidest die Welle an irgendeiner Stelle und schaust auf die Schnittfläche.', zylinder({ schnitt: true, text: 'ACS: Schnitt an beliebiger Stelle', farbe: C.V })],
      ['Der Schnitt ist nie genau rund. In diese Form wird ein idealer Kreis gelegt. Wie? Das nennt man das Assoziationskriterium.', quer({ text: ['Welcher Kreis passt?'] })],
      ['Aussen anliegend ist GN, innen anliegend GX. Dazwischen liegen GG (Gauss) und GC (Minimax).', k(3)],
      [`Genau diese vier können im Symbol stehen: ${R('g24', p)}.`, merk(k(3), 'GG · GC · GX · GN')],
      ['«Für GG, GC, CV oder E» enthält zwei Fremde. CV wird aus dem Volumen berechnet, und E ist eine Kombination. Beide legen keinen Kreis in den Schnitt.', feld(uebersicht, [324, 52, 308, 124])],
    ]);
  },
};
