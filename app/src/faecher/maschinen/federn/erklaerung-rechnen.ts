// Bild-Erklärung Federn: Kennlinien, Längen, Kombinationen und Rechnen (fe6–fe19, fe23).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, line, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { AUFGABEN as A } from './aufgaben';
import * as B from './bilder';
import type { Ersatz, Form, Laenge } from './bilder';
import { richtig } from './erklaerung-arten';
import * as H from './erklaerung-bilder';
import { res, type P } from './erklaerung-bilder';

const ABC = 'ABCD';
/** Gerade durch null bis (sm | Fm) mit etwas Luft nach oben. */
const gerade = (sm: number, Fm: number): [P[], string?][] => [[[[0, 0], [sm, Fm]]]];

export const FORMSATZ: Record<Form, string> = { linear: 'immer gleich viel', progressiv: 'jedes Mal mehr', degressiv: 'jedes Mal weniger' };
/** Warum hat diese Feder diese Kennlinie? */
const GRUND: Record<'druck' | 'gummi' | 'saeule', [string, string]> = {
  druck: ['Stell dir vor, du drückst Millimeter um Millimeter. Alle Windungen sind gleich dick und gleich weit. Jeder Millimeter kostet gleich viel Kraft dazu.', 'gleich hohe Stufen'],
  gummi: ['Stell dir vor, du drückst Millimeter um Millimeter. Zuerst weicht der Gummi leicht zur Seite aus. Dann hat er immer weniger Platz. Jeder Millimeter kostet mehr Kraft als der vorige.', 'immer höhere Stufen'],
  saeule: ['Stell dir vor, du drückst Millimeter um Millimeter. Je flacher die Teller schon liegen, desto weniger Kraft braucht der nächste Millimeter dazu.', 'immer kleinere Stufen'],
};
/** Zustand der Feder: [Spalte, Woran erkennt man ihn?]. Reihenfolge a bis d. */
export const ZUSTAND: Record<Laenge, [number, string]> = {
  L0: [0, 'Über dieser Feder ist kein Pfeil. Es drückt also nichts. Die Null im Zeichen heisst: ohne Kraft.'],
  L1: [1, 'Hier wirkt der kürzeste Pfeil, also die erste Kraft. Zwischen den Windungen ist noch viel Luft.'],
  Ln: [2, 'Zwischen den Windungen ist nur noch wenig Luft, aber sie berühren sich nicht. Weiter soll die Feder im Betrieb nicht gehen.'],
  Lc: [3, 'Zwischen den Windungen ist gar keine Luft mehr. Draht liegt auf Draht wie ein Block.'],
};
const STEIG: Record<Ersatz, number> = { parallel: 1.6, mittel: 0.8, reihe: 0.375 };
export const kombiLinie = (b: Bild, e: Ersatz) => H.kombiGelb(b, STEIG[e]);

/** Schritte zu den Messungen an der Zugfeder (fe10 und Klausur 7). */
export const messung = (p: { F: number; ds: number; sa: number; sb: number }) => {
  const c = p.F / p.ds, F1 = c * p.sa, F2 = c * p.sb, cc = fmt(c, 4), n = p.sb * 1.25, a = fmt(F1), b = fmt(F2);
  const D = (tx: [number, string][], ty: [number, string][], fl: P[][] = [], W: [number, number, string][] = [], blass: P[][] = []) => H.dg({ sm: n, Fm: c * n, tx, ty, fl, W, blass, lin: gerade(n, c * n) });
  const s1: [number, string] = [p.sa, fmt(p.sa)], s2: [number, string] = [p.sb, fmt(p.sb)], f1: [number, string] = [F1, a], f2: [number, string] = [F2, b];
  return { c, cc, F1, F2, a, b, D, s1, s2, f1, f2, lesen: hebe(() => B.zugMessung(p), `${fmt(p.F)} N`, new RegExp(`^${fmt(p.ds)}$`)) };
};

export const RECHNEN: SchrittMap = {
  fe6: (p: { R: number; s: number }) => {
    const F = p.R * p.s, b: Bild = () => B.gedrueckt(`s = ${p.s}`), n = p.s * 1.3, D = (tx: [number, string][], ty: [number, string][]) => H.dg({ sm: n, Fm: p.R * n, tx, ty, lin: gerade(n, p.R * n) });
    return E([
      [gegGes(`R = ${p.R} N/mm, ${l(`s = ${p.s} mm`)}`, f('F')), b],
      [`Lies die Federrate laut: «${p.R} Newton pro Millimeter». Schon der erste Millimeter kostet ${f(`${p.R} N`)}.`, D([[1, '1']], [[p.R, `${p.R}`]])],
      [`Jeder weitere Millimeter kostet nochmals ${f(`${p.R} N`)}. Darum steigt die Kraft auf einer Geraden, und du rechnest mal.`, D(p.s > 9 ? [[1, '1'], [p.s / 2, fmt(p.s / 2)], [p.s, `${p.s}`]] : [[1, '1'], [p.s, `${p.s}`]], [])],
      [`Aus ${eq(`R = ${f('F')} : ${l('s')}`)} wird ${eq(`${f('F')} = R · ${l('s')}`)}. Die mm kürzen sich: N/mm · mm = N. Du musst nichts umrechnen.`, hebe(b, 'F', `s = ${p.s}`)],
      [`${eq(`${f('F')} = ${p.R} N/mm · ${p.s} mm = ${f(`${fmt(F)} N`)}`)}`, res(() => B.gedrueckt(`s = ${p.s}`, `F = ${fmt(F)} N`), `F = ${p.R} N/mm · ${p.s} mm = ${fmt(F)} N`)],
      [`Kontrolle rückwärts: ${eq(`${fmt(F)} N : ${p.s} mm = ${p.R} N/mm`)}. Das ist wieder die Federrate. Hättest du geteilt, käme ${fmt(p.R / p.s)} heraus. So wenig kostet nicht einmal der erste Millimeter.`, D([[p.s, `${p.s}`]], [[F, fmt(F)]])],
    ]);
  },
  fe7: (p: { R: number[] }) => {
    const b: Bild = () => B.hartWeich(p.R), so = [...p.R].sort((x, y) => x - y), [w, m, h] = so, K = (r: number) => ABC[p.R.indexOf(r)], X = (s: number) => 90 + 46 * s, Y = (F: number) => 290 - 1.15 * F, sh = 200 / h;
    const gelb = (r: number): Bild => dazu(b, (s) => { const e = Math.min(10, 200 / r); H.halo(s, `M90,290L${X(e)},${Y(r * e)}`, 18); });
    const punkt = (q: Bild, s0: number, r: number): Bild => dazu(q, (s) => { line(s, X(s0), 290, X(s0), Y(r * s0), { stroke: C.L, 'stroke-width': 3 }); line(s, 90, Y(r * s0), X(s0), Y(r * s0), { stroke: C.F, 'stroke-width': 3 }); s.append(el('circle', { cx: X(s0), cy: Y(r * s0), r: 7, fill: C.V })); });
    return E([
      [gegGes('drei Kennlinien', 'weichste Feder, R der härtesten, R der weichsten'), b],
      [`Gib allen drei Federn den gleichen Weg, hier ${l('4 mm')}. Dann vergleichst du nur noch die Höhe: Welche braucht am wenigsten Kraft?`, dazu(b, (s) => { line(s, X(4), 290, X(4), 60, { stroke: C.L, 'stroke-width': 3 }); for (const r of p.R) s.append(el('circle', { cx: X(4), cy: Y(r * 4), r: 7, fill: C.F })); })],
      [`a) Am tiefsten liegt der Punkt von <b>Feder ${K(w)}</b>. Ihre Linie ist die flachste. Flach heisst: viel Weg für wenig Kraft. Das ist weich.`, gelb(w)],
      ['R ist die Kraft für einen Millimeter. Bei 1 mm kann man im Raster schlecht ablesen. Nimm darum einen Punkt, der genau auf einer Gitterkreuzung liegt.', mitZeilen(b, ['R = Kraft am Punkt : Weg am Punkt'])],
      [`b) Am härtesten ist Feder ${K(h)}, die steilste. Ihr Endpunkt liegt bei ${l(`${fmt(sh)} mm`)} und ${f('200 N')}. ${eq(`R = 200 N : ${fmt(sh)} mm = ${h} N/mm`)}`, res(punkt(gelb(h), sh, h), `R = 200 N : ${fmt(sh)} mm = ${h} N/mm`)],
      [`c) Die Linie der Feder ${K(w)} endet bei ${l('10 mm')} und ${f(`${w * 10} N`)}. ${eq(`R = ${w * 10} N : 10 mm = ${w} N/mm`)}`, res(punkt(gelb(w), 10, w), `R = ${w * 10} N : 10 mm = ${w} N/mm`)],
      [`Kontrolle mit Feder ${K(m)}: Sie endet bei 10 mm und ${m * 10} N, also ${eq(`R = ${m} N/mm`)}. Ihre Linie liegt zwischen den anderen. Auch ihr Wert liegt dazwischen: ${w} < ${m} < ${h}.`, punkt(gelb(m), 10, m)],
    ]);
  },
  fe8: (p: { a: 'druck' | 'gummi' | 'saeule'; r: Form[] }) => {
    const g = ({ druck: 'linear', gummi: 'progressiv', saeule: 'degressiv' } as const)[p.a], b: Bild = () => B.kennArten(p.a, p.r), x: Form = g === 'linear' ? 'progressiv' : g === 'progressiv' ? 'degressiv' : 'linear', K = (q: Form) => ABC[p.r.indexOf(q)];
    return E([
      ['Eine Kennlinie erzählt, was beim Drücken passiert. Nach rechts geht der Weg, nach oben die Kraft. Schau, ob die Linie gerade bleibt oder sich biegt.', b],
      [GRUND[p.a][0], mitZeilen(H.stufen(g), [`Kraft pro Wegstück: ${GRUND[p.a][1]}`])],
      [`a) Diese Form hat nur <b>Kennlinie ${K(g)}</b>.`, H.formGelb(b, g)],
      [`b) Der Verlauf heisst <b>${g}</b>. ${{ linear: 'Linear kommt von Linie, also gerade.', progressiv: 'Progressiv heisst zunehmend: Die Linie wird immer steiler.', degressiv: 'Degressiv heisst abnehmend: Die Linie wird immer flacher.' }[g]}`, mitZeilen(H.formGelb(b, g), [g], { resultat: true })],
      [`Kennlinie ${K(x)} passt nicht. Sie ist ${x}. Dort kostet jedes gleich lange Wegstück ${FORMSATZ[x]} Kraft dazu.`, H.stufen(x)],
      ['c) Arbeit ist Kraft mal Weg. Kraft ist die Höhe, Weg ist die Breite. Höhe mal Breite ergibt <b>die Fläche unter der Kennlinie</b>. Die Steigung ist etwas anderes: Sie ist die Federrate R.', () => B.kennArten(p.a, p.r, g)],
    ]);
  },
  fe9: (p: { r: Form[]; F: number; s: number }) => {
    const b: Bild = () => B.gleicherEndpunkt(p.r, p.s, p.F), V = (q: Form): Bild => () => B.gleicherEndpunkt(p.r, p.s, p.F, q), K = (q: Form) => ABC[p.r.indexOf(q)], W = (p.F * p.s) / 2000, m = fmt(p.s / 1000, 3);
    return E([
      [gegGes(`${f(`F = ${p.F} N`)} bei ${l(`s = ${p.s} mm`)}, drei Kennlinien`, `meiste Arbeit, weichster Start, ${v('W')} der linearen Feder`), b],
      ['Alle drei enden am gleichen Punkt. Die Endkraft hilft dir also nicht. Es zählt, wie viel Kraft unterwegs schon da war. Das ist die Fläche unter der Linie.', V('linear')],
      [`a) Am meisten Fläche hat <b>Feder ${K('degressiv')}</b>. Ihre Kraft ist schon früh gross. Du drückst also fast den ganzen Weg kräftig.`, V('degressiv')],
      [`Zum Vergleich Feder ${K('progressiv')}: Sie bleibt lange schwach und wird erst am Schluss stark. Ihre Fläche ist die kleinste.`, V('progressiv')],
      [`b) Schau nur auf den Anfang. Am flachsten startet <b>Feder ${K('progressiv')}</b>. Wenig Kraft für den ersten Weg heisst: am Start weich.`, H.endGelb(b, 'progressiv', 0.35)],
      [`c) Unter der Geraden liegt ein Dreieck. Es ist halb so gross wie das Rechteck aus ${f('F')} und ${l('s')}. Daher kommt das «: 2».`, dazu(V('linear'), (s) => s.append(el('rect', { x: 110, y: 60, width: 400, height: 225, fill: 'none', stroke: C.V, 'stroke-width': 3 })))],
      [`Joule sind N · m. Der Weg muss also in Meter: ${eq(`${p.s} mm = ${m} m`)}. ${eq(`${v('W')} = ${p.F} N · ${m} m : 2 = ${v(`${fmt(W)} J`)}`)}`, res(V('linear'), `W = ${p.F} N · ${m} m : 2 = ${fmt(W)} J`)],
      [`Kontrolle mit der mittleren Kraft: Sie steigt von 0 auf ${p.F} N, im Mittel also ${eq(`${p.F / 2} N`)}. ${eq(`${p.F / 2} N · ${m} m = ${fmt(W)} J`)}. Stimmt.`, H.dg({ sm: p.s * 1.1, Fm: p.F * 1.1, tx: [[p.s / 2, 'Mitte'], [p.s, `${p.s}`]], ty: [[p.F / 2, `${p.F / 2}`], [p.F, `${p.F}`]], lin: gerade(p.s, p.F), fl: [[[0, 0], [0, p.F / 2], [p.s, p.F / 2], [p.s, 0]]] })],
    ]);
  },
  fe10: (p: { F: number; ds: number; sa: number; sb: number }) => {
    const M = messung(p), { cc, F1, F2, a, b, D, s1, s2, f1, f2 } = M, d = p.sb - p.sa, Fm = (F1 + F2) / 2, W = Fm * d, tr: P[][] = [[[p.sa, 0], [p.sa, F1], [p.sb, F2], [p.sb, 0]]], g = (M.c * p.sb ** 2) / 2, k = (M.c * p.sa ** 2) / 2, x3 = (x: number) => fmt(x, 3);
    return E([
      [gegGes(`drei Messungen im Bild, ${l(`s_1 = ${fmt(p.sa)} mm`)}, ${l(`s_2 = ${fmt(p.sb)} mm`)}`, `c, ${f('F_1')}, ${f('F_2')}, ${v('W')}`), () => B.zugMessung(p)],
      [`Lies ein Wertepaar ab: ${f(`${fmt(p.F)} N`)} ziehen die Öse auf ${l(`${p.ds} mm`)}. Doppelte Kraft gibt im Bild doppelten Weg. Die Feder ist also linear. Darum genügt ein Paar.`, M.lesen],
      [`a) c ist die Kraft pro Millimeter: ${eq(`c = ${fmt(p.F)} N : ${p.ds} mm = ${cc} N/mm`)}`, res(M.lesen, `c = ${fmt(p.F)} N : ${p.ds} mm = ${cc} N/mm`)],
      [`b) Zu Beginn des Arbeitsbereichs: ${eq(`${f('F_1')} = c · ${l('s_1')} = ${cc} N/mm · ${fmt(p.sa)} mm = ${f(`${a} N`)}`)}`, res(D([s1], [f1]), `F_1 = ${cc} · ${fmt(p.sa)} = ${a} N`)],
      [`c) Am Ende: ${eq(`${f('F_2')} = c · ${l('s_2')} = ${cc} N/mm · ${fmt(p.sb)} mm = ${f(`${b} N`)}`)}. Beide Wege zählen ab 0, nicht ab ${l('s_1')}.`, res(D([s1, s2], [f1, f2]), `F_2 = ${cc} · ${fmt(p.sb)} = ${b} N`)],
      [`d) Die Arbeit ist die Fläche zwischen ${l('s_1')} und ${l('s_2')}. Links ist sie schon ${a} N hoch, rechts ${b} N. Das ist ein Trapez. Rechne mit der mittleren Höhe.`, D([s1, s2], [f1, f2], tr, [[(p.sa + p.sb) / 2, F1 / 2, 'W']])],
      [`${eq(`${v('W')} = (${a} N + ${b} N) : 2 · ${fmt(d)} mm = ${x3(Fm)} N · ${fmt(d)} mm = ${v(`${fmt(W)} N·mm`)}`)}`, res(D([s1, s2], [f1, f2], tr, [[(p.sa + p.sb) / 2, F1 / 2, 'W']]), `W = ${x3(Fm)} N · ${fmt(d)} mm = ${fmt(W)} N·mm`)],
      [`Kontrolle: grosses Dreieck bis ${l('s_2')} minus graues Dreieck bis ${l('s_1')}. ${eq(`${b} N · ${fmt(p.sb)} mm : 2 − ${a} N · ${fmt(p.sa)} mm : 2 = ${x3(g)} − ${x3(k)} = ${fmt(W)} N·mm`)}. Gleich viel.`, D([s1, s2], [], tr, [], [[[0, 0], [p.sa, F1], [p.sa, 0]]])],
    ]);
  },
  fe11: (p: { l: boolean; r: boolean }) => {
    const b: Bild = () => B.zuordnung(p.l, p.r), vor = p.l ? 'B' : 'A', ohne = p.l ? 'A' : 'B', lang = p.r ? 'C' : 'D', kz = p.r ? 'D' : 'C';
    const gl = (q: Bild, d: string) => dazu(q, (s) => H.halo(s, d, 16));
    return E([
      ['Schau in jedem Diagramm auf zwei Dinge: Wo beginnt die Linie? Und wie steil ist sie?', b],
      [`a) Vorgespannt heisst: Die Windungen drücken schon gegeneinander, bevor du ziehst. Du musst zuerst diese Kraft überwinden. Die Linie beginnt darum über dem Nullpunkt. Das ist <b>Kennlinie ${vor}</b>.`, H.ring(gl(b, 'M50,157L195.2,55'), 50, 157, 16)],
      [`Kennlinie ${ohne} beginnt im Nullpunkt. Dort bewegt schon die kleinste Kraft die Feder. Härter oder weicher ist sie nicht: Beide Linien sind gleich steil.`, H.ring(gl(b, 'M50,225L270,70.3'), 50, 225, 16)],
      ['b) Drücke beide Druckfedern mit der gleichen Kraft. Folge der waagrechten Linie: Bei welcher Kennlinie kommst du weiter nach rechts?', dazu(b, (s) => { line(s, 370, 123, 552, 123, { stroke: C.F, 'stroke-width': 3 }); for (const x of [469, 552]) { line(s, x, 123, x, 225, { stroke: C.L, 'stroke-width': 3 }); s.append(el('circle', { cx: x, cy: 123, r: 6, fill: C.L })); } })],
      [`Weiter kommst du bei <b>Kennlinie ${lang}</b>. Mehr Weg bei gleicher Kraft heisst weicher. Das ist die lange Feder. Kennlinie ${kz} ist steiler und gehört zur kurzen.`, H.feld(gl(b, 'M370,225L590,99.2'), [498, 264, 84, 184])],
      ['c) Denk dir die lange Feder als zwei kurze übereinander. Durch beide geht die ganze Kraft. Jede gibt ihr Stück nach. Also: <b>mehr Windungen geben je ein Stück nach</b>. Die Kraft teilt sich dabei nicht auf.', () => B.schaltung('reihe', ['gleiche Kraft F', 'Weg 1 + Weg 2', '= mehr Weg'])],
    ]);
  },
  fe12: (p: { L: Laenge }) => {
    const [i, t] = ZUSTAND[p.L], b: Bild = () => B.laengen(p.L), ab: Record<Laenge, string> = { L0: 'Mit L_1 ist es nicht zu verwechseln: Dort drückt schon ein Pfeil.', L1: 'L_0 wäre ganz links, ohne Pfeil. Bei L_n wäre viel weniger Luft.', Ln: 'L_c wäre noch eine Spalte weiter rechts. Dort ist gar keine Luft mehr.', Lc: 'L_n wäre eine Spalte weiter links. Dort siehst du noch Luft zwischen den Windungen.' };
    return E([
      ['Von links nach rechts wird der Pfeil länger, also die Kraft grösser. Die Feder wird dabei kürzer. Suche das Fragezeichen.', b],
      [`Es steht bei Feder ${'abcd'[i]}. ${t}`, H.spalte(b, i)],
      [`a) Das Mass ist die <b>${richtig(A, 'fe12', p, 0)}</b>. ${ab[p.L]}`, H.spalte(() => B.laengen(), i)],
      ['b) Vergleiche c und d. Bei d liegt Draht auf Draht. Der nächste Stoss trifft hart auf Metall. Darum hört man bei c auf und behält etwas Luft.', H.spalte(H.spalte(() => B.laengen(), 2), 3)],
      [`Die Feder darf also höchstens <b>${richtig(A, 'fe12', p, 1)}</b>. L_1 wäre zu früh: Dort hat sie noch viel Weg übrig.`, H.spalte(() => B.laengen(), 2)],
    ]);
  },
  fe13: (p: { L0: number; L1: number; hub: number; R: number; Lc: number }) => {
    const s1 = p.L0 - p.L1, s2 = s1 + p.hub, L2 = p.L1 - p.hub, F1 = p.R * s1, F2 = p.R * s2, b: Bild = () => B.ventil(), W = (...z: [string, number, string, string?][]) => H.wege(p.L0, z), z0: [string, number, string] = ['frei', p.L0, `L_0 = ${p.L0} mm`], z1: [string, number, string, string] = ['Ventil zu', p.L1, `L_1 = ${p.L1} mm`, `s_1 = ${s1} mm`], z2: [string, number, string, string] = ['Ventil offen', L2, `L_2 = ${L2} mm`, `s_2 = ${s2} mm`];
    return E([
      [gegGes(`${l(`L_0 = ${p.L0} mm`)}, ${l(`L_1 = ${p.L1} mm`)}, ${l(`h = ${p.hub} mm`)}, ${l(`L_c = ${p.Lc} mm`)}, R = ${p.R} N/mm`, `${f('F_1')}, ${f('F_2')}, Abstand zum Block`), b],
      [`Die Kraft hängt nicht von der Länge ab, sondern vom Weg. Vergleiche mit der freien Feder: Schon bei geschlossenem Ventil fehlen ${eq(`${l('s_1')} = ${p.L0} mm − ${p.L1} mm = ${l(`${s1} mm`)}`)}.`, W(z0, z1)],
      [`a) ${eq(`${f('F_1')} = R · ${l('s_1')} = ${p.R} N/mm · ${s1} mm = ${f(`${fmt(F1)} N`)}`)}. Diese Kraft hält das Ventil dicht.`, res(hebe(b, 'L_1'), `F_1 = ${p.R} N/mm · ${s1} mm = ${fmt(F1)} N`)],
      [`Der Nocken drückt nochmals ${l(`${p.hub} mm`)} dazu. Der alte Weg bleibt: ${eq(`${l('s_2')} = ${s1} mm + ${p.hub} mm = ${l(`${s2} mm`)}`)}.`, W(z0, z1, z2)],
      [`b) ${eq(`${f('F_2')} = R · ${l('s_2')} = ${p.R} N/mm · ${s2} mm = ${f(`${fmt(F2)} N`)}`)}`, res(hebe(b, 'L_2'), `F_2 = ${p.R} N/mm · ${s2} mm = ${fmt(F2)} N`)],
      [`c) Am kürzesten ist die Feder bei offenem Ventil: ${eq(`${l('L_2')} = ${p.L1} mm − ${p.hub} mm = ${L2} mm`)}. Bis zum Block bleiben ${eq(`${L2} mm − ${p.Lc} mm = ${l(`${L2 - p.Lc} mm`)}`)}.`, res(W(z2, ['auf Block', p.Lc, `L_c = ${p.Lc} mm`]), `${L2} mm − ${p.Lc} mm = ${L2 - p.Lc} mm`)],
      [`Kontrolle nur mit dem Hub: Er bringt ${eq(`${p.R} N/mm · ${p.hub} mm = ${fmt(p.R * p.hub)} N`)} dazu. ${eq(`${fmt(F1)} N + ${fmt(p.R * p.hub)} N = ${fmt(F2)} N`)}. Stimmt.`, H.dg({ sm: s2 * 1.1, Fm: p.R * s2 * 1.1, tx: [[s1, `${s1}`], [s2, `${s2}`]], ty: [[F1, fmt(F1)], [F2, fmt(F2)]], lin: gerade(s2 * 1.1, p.R * s2 * 1.1) })],
    ]);
  },
  fe14: (p: { d: number; n: number; L0: number; R: number; s: number }) => {
    const Lc = p.n * p.d, sc = p.L0 - Lc, ok = p.s < sc, Lp = p.L0 - p.s, b: Bild = () => B.block(p);
    return E([
      [gegGes(`${p.n} Windungen, ${l(`d = ${p.d} mm`)}, ${l(`L_0 = ${p.L0} mm`)}, gewünscht ${l(`s = ${p.s} mm`)}`, `${l('L_c')}, ${l('s_c')}, geht der Plan?`), nurBis(b, 'mass')],
      [`Schau die rechte Feder an. Dort liegt Draht auf Draht, ${p.n}-mal übereinander. Jede Lage ist einen Drahtdurchmesser hoch.`, H.feld(b, [360, 305 - (Lc * 210) / p.L0 - 4, 120, (Lc * 210) / p.L0 + 8])],
      [`a) ${eq(`${l('L_c')} = n_t · ${l('d')} = ${p.n} · ${p.d} mm = ${l(`${Lc} mm`)}`)}`, res(hebe(b, 'L_c'), `L_c = ${p.n} · ${p.d} mm = ${Lc} mm`)],
      [`b) Von ${l('L_0')} bis zum Block ist nur die Luft zwischen den Windungen frei: ${eq(`${l('s_c')} = ${p.L0} mm − ${Lc} mm = ${l(`${sc} mm`)}`)}`, H.wege(p.L0, [['frei', p.L0, `L_0 = ${p.L0} mm`], ['auf Block', Lc, `L_c = ${Lc} mm`, `s_c = ${sc} mm`]])],
      [ok ? `c) Der Kollege will ${p.s} mm. Es hat ${sc} mm Platz. Also: <b>${richtig(A, 'fe14', p, 2)}</b>, genau ${sc - p.s} mm.` : `c) Der Kollege will ${p.s} mm. Es hat aber nur ${sc} mm Platz. Also: <b>${richtig(A, 'fe14', p, 2)}</b>. Es fehlen ${p.s - sc} mm.`, H.balken('Reicht der Platz?', ['Platz s_c', sc, `${sc} mm`], ['gewollt s', p.s, `${p.s} mm`])],
      [`Kontrolle über die Länge: Nach dem Plan wäre die Feder ${eq(`${p.L0} mm − ${p.s} mm = ${Lp} mm`)} lang. ${ok ? `Der Block ist ${Lc} mm hoch, also kürzer. Es geht.` : `Der Stahl allein ist aber schon ${Lc} mm hoch. Kürzer geht nicht.`}`, H.balken('Länge nach Plan und Block', ['nach Plan', Lp, `${Lp} mm`], ['Block L_c', Lc, `${Lc} mm`])],
    ]);
  },
  fe15: (p: unknown) => {
    const b: Bild = () => B.vorspannung(), X = (s: number) => 90 + 42 * s, Y = (F: number) => 290 - 22.5 * F;
    const stufe = dazu(b, (s) => { for (const u of [0, 3]) { const [x, y, e, g] = [X(6), Y(4.2 + u), X(8), Y(5.6 + u)]; line(s, x, y, e, y, { stroke: C.L, 'stroke-width': 3.5 }); line(s, e, y, e, g, { stroke: C.F, 'stroke-width': 3.5 }); } });
    return E([
      ['Vorspannen heisst: Beim Einbauen drückst du die Feder schon etwas zusammen. Der Weg s zählt erst danach. Vergleiche Anfang und Steigung der zwei Linien.', b],
      [`a) Geh bei beiden Linien gleich weit nach rechts. Beide steigen gleich viel. Also ist B <b>${richtig(A, 'fe15', p, 0)}</b>. Es ist ja der gleiche Draht mit gleich vielen Windungen.`, stufe],
      [`b) Schau auf den Weg 0. Linie A beginnt unten, B schon weiter oben. Diese Höhe ist die Vorspannkraft. Es braucht also <b>${richtig(A, 'fe15', p, 1)}</b>.`, H.ring(b, 90, 222.5, 18)],
      ['c) Jetzt die Flächen für den gleichen Weg. Unter A liegt ein Dreieck. Unter B liegt das gleiche Dreieck und darüber noch ein Streifen.', () => B.vorspannung(true)],
      [`Die Arbeit bei B ist <b>${richtig(A, 'fe15', p, 2)}</b>. «Gleiche Steigung» stimmt zwar, sagt aber nur etwas über die Härte. Arbeit ist die Fläche.`, H.tafel('Was ändert sich mit Vorspannung?', [['Steigung R', 'bleibt gleich'], ['Startkraft', 'wird grösser'], ['Arbeit W', 'wird grösser']], { gelb: [2] })],
    ]);
  },
  fe16: (p: { R: number; sv: number; ds: number }) => {
    const g = p.sv + p.ds, a = p.R * p.sv, b = p.R * g, m = (a + b) / 2, W = (m * p.ds) / 1000, md = fmt(p.ds / 1000, 3), W1 = (a * p.ds) / 1000, W2 = (p.R * p.ds ** 2) / 2000, fb: Bild = () => B.federbein(), n = g * 1.08;
    const D = (ty: [number, string][], fl: P[][] = [], w: [number, number, string][] = [], blass: P[][] = []) => H.dg({ sm: n, Fm: p.R * n, tx: [[p.sv, `${p.sv}`], [g, `${g}`]], ty, fl, W: w, blass, lin: gerade(n, p.R * n) }), F0: [number, string] = [a, fmt(a)], F1: [number, string] = [b, fmt(b)], tr: P[] = [[p.sv, 0], [p.sv, a], [g, b], [g, 0]];
    return E([
      [gegGes(`R = ${p.R} N/mm, ${l(`s_0 = ${p.sv} mm`)}, ${l(`Δs = ${p.ds} mm`)}`, `${f('F_0')}, ${f('F_1')}, ${v('W')}`), fb],
      [`Der Federteller drückt die Feder schon beim Einbauen um ${l(`${p.sv} mm`)} zusammen. Beim Loch kommen ${l(`${p.ds} mm`)} dazu. Die Fahrt beginnt also nicht im Nullpunkt der Kennlinie.`, D([])],
      [`a) ${eq(`${f('F_0')} = R · ${l('s_0')} = ${p.R} N/mm · ${p.sv} mm = ${f(`${fmt(a)} N`)}`)}`, res(D([F0]), `F_0 = ${p.R} N/mm · ${p.sv} mm = ${fmt(a)} N`)],
      [`b) Der ganze Weg ist ${eq(`${p.sv} mm + ${p.ds} mm = ${g} mm`)}. ${eq(`${f('F_1')} = ${p.R} N/mm · ${g} mm = ${f(`${fmt(b)} N`)}`)}`, res(D([F0, F1]), `F_1 = ${p.R} N/mm · ${g} mm = ${fmt(b)} N`)],
      [`c) Gefragt ist nur die Arbeit beim Loch. Das ist die Fläche von ${p.sv} bis ${g} mm, ein Trapez. Die mittlere Kraft ist ${eq(`(${fmt(a)} N + ${fmt(b)} N) : 2 = ${f(`${fmt(m)} N`)}`)}.`, D([F0, F1], [tr], [[(p.sv + g) / 2, a / 2, 'W']])],
      [`Für Joule muss der Weg in Meter: ${eq(`${p.ds} mm = ${md} m`)}. ${eq(`${v('W')} = ${fmt(m)} N · ${md} m = ${v(`${fmt(W)} J`)}`)}`, res(D([F0, F1], [tr], [[(p.sv + g) / 2, a / 2, 'W']]), `W = ${fmt(m)} N · ${md} m = ${fmt(W)} J`)],
      [`Kontrolle: Zerlege das Trapez. Rechteck ${eq(`${fmt(a)} N · ${md} m = ${fmt(W1)} J`)}, Dreieck darüber ${eq(`${fmt(b - a)} N · ${md} m : 2 = ${fmt(W2)} J`)}. Zusammen ${fmt(W)} J. Stimmt.`, D([F0, F1], [[[p.sv, 0], [p.sv, a], [g, a], [g, 0]], [[p.sv, a], [g, b], [g, a]]])],
    ]);
  },
  fe17: (p: { a: 'reihe' | 'parallel'; r: Ersatz[] }) => {
    const R = p.a === 'reihe', b: Bild = () => B.kombi(p.a, p.r), K = (e: Ersatz) => ABC[p.r.indexOf(e)], an = R ? 'parallel' : 'reihe';
    return E([
      ['Folge der Kraft F von oben nach unten. Geht sie zuerst durch die eine und dann durch die andere Feder? Oder teilt sie sich auf beide auf?', b],
      [R ? 'Hier steht Feder 1 auf Feder 2. Die ganze Kraft geht durch beide. Jede gibt für sich nach. Oben spürst du beide Wege zusammen.' : 'Hier steckt Feder 1 in Feder 2. Oben und unten liegen beide an den gleichen Platten. Beide machen den gleichen Weg, und jede trägt ihren Teil.', () => B.schaltung(p.a, R ? ['F geht durch beide', 'Wege: s_1 + s_2'] : ['s ist bei beiden gleich', 'Kräfte: F_1 + F_2'])],
      [R ? `So entsteht Linie 3: Zieh eine waagrechte Linie bei gleicher Kraft. Setze ${l('s_1')} und ${l('s_2')} nebeneinander. Dort liegt der Punkt von beiden zusammen.` : `So entsteht Linie 3: Zieh eine senkrechte Linie bei gleichem Weg. Setze ${f('F_1')} und ${f('F_2')} aufeinander. Dort liegt der Punkt von beiden zusammen.`, () => B.kombi(p.a, p.r, true)],
      [`a) Diese Linie ist ${R ? 'flacher als Linie 2' : 'steiler als Linie 1'}. Im ersten Bild ist das <b>Linie ${K(p.a)}</b>.`, kombiLinie(b, p.a)],
      [`Linie ${K('mittel')} ist die Falle. Sie liegt zwischen 1 und 2. Einen Durchschnitt gibt es aber nie: Entweder zählen die Wege zusammen oder die Kräfte.`, kombiLinie(b, 'mittel')],
      [`b) Es gilt <b>${richtig(A, 'fe17', p, 1)}</b>. Linie ${K(an)} würde zur anderen Einbauart passen.`, kombiLinie(b, an)],
      [`c) ${R ? 'Mehr Weg bei gleicher Kraft' : 'Mehr Kraft bei gleichem Weg'}: Zusammen sind sie <b>${richtig(A, 'fe17', p, 2)}</b>.`, () => B.kombi(p.a, p.r, true)],
    ]);
  },
  fe18: (p: { R1: number; R2: number; s: number }) => {
    const R = p.R1 + p.R2, F = R * p.s, F1 = p.R1 * p.s, F2 = p.R2 * p.s, Z = [`R_2 = ${p.R2} N/mm`, 'R_1 = ?', `F = ${F} N`, `bei s = ${p.s} mm`], b: Bild = () => B.schaltung('parallel', Z), n = p.s * 1.15;
    const D = (ty: [number, string][], lin: [number, string][]) => H.dg({ sm: n, Fm: R * n, tx: [[p.s, `${p.s}`]], ty, lin: lin.map(([r, c]) => [[[0, 0], [n, r * n]], c]) }), G: [number, string] = [R, C.R], Z2: [number, string] = [p.R2, '#2f6fb0'], Z1: [number, string] = [p.R1, '#3f8a3a'];
    return E([
      [gegGes(`R_2 = ${p.R2} N/mm, ${f(`F = ${F} N`)} bei ${l(`s = ${p.s} mm`)}`, `R_ges, R_1, ${f('F_1')}`), b],
      ['Beide Federn stehen zwischen den gleichen Platten. Geht die Platte 1 mm herunter, werden beide 1 mm kürzer. Beide drücken zurück, ihre Kräfte zählen zusammen.', () => B.schaltung('parallel', ['gleicher Weg s', 'F = F_1 + F_2'])],
      [`a) Betrachte das Paar zuerst wie eine einzige Feder: ${eq(`R_ges = ${f(`${F} N`)} : ${l(`${p.s} mm`)} = ${R} N/mm`)}`, res(D([[F, `${F}`]], [G]), `R_ges = ${F} N : ${p.s} mm = ${R} N/mm`)],
      [`b) Pro Millimeter braucht es ${R} N. Davon liefert die Aussenfeder ${p.R2} N. Den Rest muss die Innenfeder bringen: ${eq(`R_1 = ${R} − ${p.R2} = ${p.R1} N/mm`)}`, res(tausche(b, ['R_1 = ?', `R_1 = ${p.R1} N/mm`]), `R_1 = ${R} − ${p.R2} = ${p.R1} N/mm`)],
      [`c) Auch die Innenfeder macht ${l(`${p.s} mm`)} Weg: ${eq(`${f('F_1')} = ${p.R1} N/mm · ${p.s} mm = ${f(`${F1} N`)}`)}. Die Kraft teilt sich also nicht halb und halb. Die härtere Feder trägt mehr.`, res(D([[F1, `${F1}`]], [Z1]), `F_1 = ${p.R1} N/mm · ${p.s} mm = ${F1} N`)],
      [`Kontrolle: Die Aussenfeder trägt ${eq(`${p.R2} N/mm · ${p.s} mm = ${F2} N`)}. Zusammen ${eq(`${F1} N + ${F2} N = ${F} N`)}. Das ist die verlangte Kraft.`, D([[F1, `${F1}`], [F2, `${F2}`], [F, `${F}`]].filter((_, i) => i !== 0 || (F2 - F1) / F > 0.12) as [number, string][], [G, Z2, Z1])],
    ]);
  },
  fe19: (p: { R1: number; R2: number; F: number }) => {
    const s1 = p.F / p.R1, s2 = p.F / p.R2, s = s1 + s2, R = p.F / s, x = (q: number) => fmt(q, 2), b: Bild = () => B.schaltung('reihe', [`F = ${p.F} N`, `R_1 = ${p.R1} N/mm`, `R_2 = ${p.R2} N/mm`]), n = s * 1.08;
    const D = (tx: [number, string][], lin: [number, string][]) => H.dg({ sm: n, Fm: p.F * 1.15, tx, ty: [[p.F, `${p.F}`]], lin: lin.map(([r, c]) => { const e = Math.min(n, (p.F * 1.15) / r); return [[[0, 0], [e, r * e]], c]; }) }), G: [number, string] = [R, C.R], Z1: [number, string] = [p.R1, '#3f8a3a'], Z2: [number, string] = [p.R2, '#2f6fb0'];
    return E([
      [gegGes(`R_1 = ${p.R1} N/mm, R_2 = ${p.R2} N/mm, ${f(`F = ${p.F} N`)}`, `${l('s_1')}, ${l('s_2')}, ${l('s_ges')}, R_ges`), b],
      [`Feder 1 steht auf der mittleren Platte und drückt sie mit ${f(`${p.F} N`)} nach unten. Feder 2 muss die gleichen ${f(`${p.F} N`)} tragen. Die Kraft halbiert sich nicht.`, dazu(b, (g) => { for (const y of [120, 230]) txt(g, 14, y, `${p.F} N`, { 'font-size': 21, fill: C.F, 'font-weight': 700 }); })],
      [`a) Aus ${eq(`R = ${f('F')} : ${l('s')}`)} wird ${eq(`${l('s')} = ${f('F')} : R`)}. ${eq(`${l('s_1')} = ${p.F} N : ${p.R1} N/mm = ${l(`${x(s1)} mm`)}`)}`, res(D([[s1, x(s1)]], [Z1]), `s_1 = ${p.F} N : ${p.R1} N/mm = ${x(s1)} mm`)],
      [`b) Gleiche Kraft, härtere Feder, weniger Weg: ${eq(`${l('s_2')} = ${p.F} N : ${p.R2} N/mm = ${l(`${x(s2)} mm`)}`)}`, res(D([[s2, x(s2)]], [Z2]), `s_2 = ${p.F} N : ${p.R2} N/mm = ${x(s2)} mm`)],
      [`c) Die obere Platte sinkt um beide Wege: ${eq(`${l('s_ges')} = ${x(s1)} mm + ${x(s2)} mm = ${l(`${x(s)} mm`)}`)}`, res(H.balken('Beide Wege zusammen', ['Feder 1', s1, `${x(s1)} mm`], ['Feder 2', s2, `${x(s2)} mm`]), `s_ges = ${x(s1)} mm + ${x(s2)} mm = ${x(s)} mm`)],
      [`d) Nun betrachtest du das Paar wie eine einzige Feder: ${eq(`R_ges = ${p.F} N : ${x(s)} mm = ${x(R)} N/mm`)}`, res(D([[s, x(s)]], [G]), `R_ges = ${p.F} N : ${x(s)} mm = ${x(R)} N/mm`)],
      [`Kontrolle: Das Paar muss weicher sein als die weichere Feder. ${x(R)} ist kleiner als ${Math.min(p.R1, p.R2)}. Im Bild ist die violette Linie die flachste. Die Summe ${p.R1 + p.R2} N/mm gälte nur, wenn die Federn nebeneinander stehen.`, D([], [G, Z1, Z2])],
    ]);
  },
  fe23: (p: { F1: number; s1: number; n: number; i: number; F: number; s: number }) => {
    const a = p.F / p.F1, b = p.s / p.s1, FP = p.n * p.F1, sP = p.i * p.s1, pak: Bild = () => B.auslegung(p.n, p.i);
    return E([
      [gegGes(`nötig ${f(`F = ${fmt(p.F)} kN`)} und ${l(`s = ${fmt(p.s)} mm`)}, ein Teller: ${f(`F_T = ${fmt(p.F1)} kN`)}, ${l(`s_T = ${fmt(p.s1)} mm`)}`, `n, i, N, ${f('F_P')}`), () => B.einTeller()],
      ['Behandle Kraft und Weg getrennt. Ineinander legen gibt Kraft. Gegeneinander legen gibt Weg. So hast du zwei kleine Aufgaben statt einer grossen.', H.tafel('Zwei Fragen', [['Kraft zu klein?', 'mehr Teller ineinander: n'], ['Weg zu klein?', 'mehr Schichten gegeneinander: i']])],
      [`a) Wie oft passt ein Teller in die Kraft? ${eq(`n = ${fmt(p.F)} kN : ${fmt(p.F1)} kN = ${fmt(a, 2)}`)}. Mit ${p.n - 1} wäre die Kraft zu klein. Also aufrunden: <b>n = ${p.n}</b>.`, res(H.schichten([p.n]), `n = ${fmt(a, 2)} → ${p.n} Teller pro Schicht`)],
      [`b) Eine Schicht federt ${l(`${fmt(p.s1)} mm`)}. ${eq(`i = ${fmt(p.s, 2)} mm : ${fmt(p.s1)} mm = ${fmt(b, 2)}`)}. Auch hier aufrunden: <b>i = ${p.i}</b>.`, res(pak, `i = ${fmt(b, 2)} → ${p.i} Schichten`)],
      [`c) In jeder der ${p.i} Schichten liegen ${p.n} Teller: ${eq(`N = ${p.n} · ${p.i} = ${p.n * p.i}`)}`, res(H.schichten(Array<number>(p.i).fill(p.n)), `N = ${p.n} · ${p.i} = ${p.n * p.i} Teller`)],
      [`d) Für die Kraft zählen nur die Teller in einer Schicht: ${eq(`${f('F_P')} = ${p.n} · ${fmt(p.F1)} kN = ${f(`${fmt(FP)} kN`)}`)}. Mehr Schichten geben diese Kraft nur weiter.`, res(pak, `F_P = ${p.n} · ${fmt(p.F1)} kN = ${fmt(FP)} kN`)],
      [`Kontrolle: Kraft ${fmt(FP)} kN, nötig ${fmt(p.F)} kN. Weg ${eq(`${p.i} · ${fmt(p.s1)} mm = ${fmt(sP)} mm`)}, nötig ${fmt(p.s, 2)} mm. Beides reicht. Der Bolzen in der Mitte hält den Stapel gerade.`, H.tafel('Reicht das Paket?', [['Kraft', `${fmt(FP)} kN, nötig ${fmt(p.F)} kN`, true], ['Weg', `${fmt(sP)} mm, nötig ${fmt(p.s, 2)} mm`, true]])],
    ]);
  },
};
