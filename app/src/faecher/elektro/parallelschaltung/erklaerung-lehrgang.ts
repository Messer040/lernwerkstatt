// Bild-Erklärung zu al5–al10. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen } from '../../../core/schritte';
import { f, l, m, r } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { fuehre } from '../../../core/schaltplan';
import { el } from '../../../core/draw/svg';
import { al5, al6, al7, al8, KLEMMEN, kO, mA, SOLL10, V, type Al5, type Al6, type Al7, type Al8 } from './lehrgang';
import { anzahlDiagramm, bausatz, falscherAufbau, messParallel, protokoll } from './lehrgang-bilder';

const SPERR: [number, number, number, number][] = [[188, 38, 44, 44], [46, 170, 48, 80], [188, 206, 44, 48], [366, 200, 28, 60], [506, 200, 28, 60]];
/** Bausatz mit den ersten Leitungen der Musterlösung. */
const verdrahtet = (z: 'ges' | 'R2', idx: number[]) => () => {
  const s = bausatz(), w = fuehre({ klemmen: KLEMMEN, sperr: SPERR }, idx.map((i) => SOLL10[z][i]));
  w.strecken.forEach((q) => s.append(el('line', { x1: q.x1, y1: q.y1, x2: q.x2, y2: q.y2, stroke: '#c2410c', 'stroke-width': 3, 'stroke-linecap': 'round' })));
  w.punkte.forEach((q) => s.append(el('circle', { cx: q.x, cy: q.y, r: 5, fill: '#c2410c' })));
  return s;
};

export const LEHRGANG: SchrittMap = {
  al5: (p: Al5) => {
    const x = al5(p), a = [mA(x.p1, 1), mA(x.p2, 1), mA(x.p3, 1)], b = (n: number[], ohneR1 = false) => () => messParallel({ R: p.R.map(kO), a: [...[0, 1, 2].map((i) => (n.includes(i) ? a[i] : undefined)), V(p.U)], ohneR1 });
    return E([
      [gegGes(`${l('U = ' + V(p.U))}, ${p.R.map((q, i) => `R${i + 1} = ${kO(q)}`).join(', ')}`, 'die Anzeige von P1, P2 und P3'), b([])],
      [`An jedem Zweig liegt dieselbe Spannung. Rechne zuerst alle Teilströme: ${x.i.map((i, k) => f(`I${k + 1} = ${mA(i, 2)}`)).join(', ')}.`, mitZeilen(b([]), x.i.map((i, k) => `I${k + 1} = ${V(p.U)} : ${kO(p.R[k])} = ${mA(i, 2)}`))],
      ['Fange hinten an, dort ist es am einfachsten. P3 sitzt im Zweig von R3. Durch ihn fliesst nur I3.', hebe(b([]), 'P3', 'R3')],
      [`c) P3 zeigt ${f(mA(x.p3, 2))}.`, mitZeilen(b([2]), [`P3: I3 = ${mA(x.p3, 2)}`], { resultat: true })],
      [`P2 sitzt in der Sammelleitung. Der Weg zu R1 ist schon abgezweigt. Hinter P2 kommen R2 und R3. b) ${fmt(x.i[1], 2)} + ${fmt(x.i[2], 2)} = ${f(mA(x.p2, 1))}.`, mitZeilen(hebe(b([1, 2]), 'P2', 'R2', 'R3'), [`P2: I2 + I3 = ${mA(x.p2, 1)}`], { resultat: true })],
      [`P1 sitzt vor allen Abzweigen. Durch ihn fliesst alles. a) ${m(`I = ${mA(x.p1, 1)}`)}.`, mitZeilen(hebe(b([0, 1, 2]), 'P1'), [`P1: I1 + I2 + I3 = ${mA(x.p1, 1)}`], { resultat: true })],
      [`Kontrolle mit der Knotenregel: P1 − P2 = ${fmt(x.p1, 1)} − ${fmt(x.p2, 1)} = ${mA(x.p1 - x.p2, 1)}. Das ist I1. d) Fällt R1 weg, fehlt dieser Strom nur in P1.`, b([1, 2], true)],
    ], { falle: 'P2 sitzt über R2, misst aber nicht nur R2. Es zählt, was hinter dem Gerät noch kommt.', alltag: 'Drei Haltestellen: Bei P1 sind alle im Bus. Nach der ersten Haltestelle (R1) sitzen bei P2 nur noch die Leute für R2 und R3.' });
  },
  al6: (p: Al6) => {
    const x = al6(p.R1, p.n), a = () => anzahlDiagramm(p.R1, 12), b = () => anzahlDiagramm(p.R1, 12, { namen: true }), c = () => anzahlDiagramm(p.R1, 12, { n: p.n, namen: true });
    return E([
      [gegGes(`${l('U = 12 V')}, jeder Widerstand ${kO(p.R1)}, Ziel ${r('R = ' + kO(x.R))}`, `Kurve für R, Anzahl n, ${m('I')}`), a],
      [`Lies den ersten Punkt bei n = 1. Kurve A beginnt bei ${fmt(p.R1)}, Kurve B bei ${fmt(12 / p.R1, 2)}. Ein einziger Widerstand hat ${kO(p.R1)}. A ist also der Widerstand.`, hebe(a, 'A')],
      ['Das passt zur Regel: Jeder neue Zweig ist ein zusätzlicher Weg. Der Strom steigt, der Ersatzwiderstand sinkt.', b],
      [`b) Aus R = R1 : n wird n = R1 : R. ${kO(p.R1)} : ${kO(x.R)} = ${p.n}. Du brauchst ${p.n} Widerstände.`, mitZeilen(c, [`n = ${kO(p.R1)} : ${kO(x.R)} = ${p.n}`], { resultat: true })],
      [`c) Durch einen Widerstand fliessen 12 V : ${kO(p.R1)} = ${mA(12 / p.R1, 2)}. ${p.n} Stück: ${m(`I = ${p.n} · ${mA(12 / p.R1, 2)} = ${mA(x.I, 2)}`)}.`, mitZeilen(c, [`I = ${p.n} · ${mA(12 / p.R1, 2)} = ${mA(x.I, 2)}`], { resultat: true })],
      [`Kontrolle über den Ersatzwiderstand: 12 V : ${kO(x.R)} = ${mA(12 / x.R, 2)}. Gleich viel. Im Diagramm liegen beide Punkte bei n = ${p.n}.`, c],
      [`d) Von 1 auf 2 sinkt R um ${kO(p.R1 / 2)}. Von 5 auf 6 nur noch um ${kO(p.R1 / 30)}. Die Kurve wird flach, erreicht aber nie 0 kΩ.`, mitZeilen(c, [`1 → 2: − ${kO(p.R1 / 2)}`, `5 → 6: − ${kO(p.R1 / 30)}`])],
    ]);
  },
  al7: (p: Al7) => {
    const x = al7(p), I = mA(x.I, 1), b = (ohm?: string) => () => protokoll({ R: p.R.map(kO), U: V(p.U), I, ohm }), so = fmt(x.soll, 0);
    return E([
      [gegGes(`${l('U = ' + V(p.U))}, ${m('I = ' + I)}, ${p.R.map((q, i) => `R${i + 1} = ${kO(q)}`).join(', ')}, Toleranz ± 5 %`, 'R gemessen, R gerechnet, kleinster erlaubter Wert'), b()],
      ['Es gibt zwei unabhängige Wege zum Ersatzwiderstand: aus den Messgeräten und aus den aufgedruckten Werten. Beide müssen zusammenpassen.', hebe(b(), 'P1', 'P2')],
      [`a) Weg über die Messgeräte: R = ${V(p.U)} : ${fmt(x.I / 1000, 4)} A = ${r(fmt(x.ist, 0) + ' Ω')}.`, mitZeilen(b(), [`R = ${V(p.U)} : ${I} = ${fmt(x.ist, 0)} Ω`], { resultat: true })],
      [`b) Weg über die Werte: ${p.R.map((q) => fmt(1 / q, 4)).join(' + ')} = ${fmt(1000 / x.soll, 3)} mS. Kehrwert: ${r(so + ' Ω')}.`, mitZeilen(hebe(b(), 'R1', 'R2', 'R3'), [`1 : ${fmt(1000 / x.soll, 3)} mS = ${so} Ω`], { resultat: true })],
      [`c) Sind alle drei Widerstände 5 % kleiner, ist auch der Ersatzwiderstand 5 % kleiner: 0,95 · ${so} Ω = ${fmt(x.min, 0)} Ω.`, mitZeilen(b(), [`0,95 · ${so} Ω = ${fmt(x.min, 0)} Ω`], { resultat: true })],
      [`d) Nach oben gilt 1,05 · ${so} Ω = ${fmt(x.max, 0)} Ω. Der Messwert ${fmt(x.ist, 0)} Ω liegt ${x.ok ? 'zwischen den Grenzen. Alles in Ordnung.' : 'nicht dazwischen. Hier stimmt etwas nicht.'}`, mitZeilen(b(), [`erlaubt: ${fmt(x.min, 0)} Ω bis ${fmt(x.max, 0)} Ω`, `gemessen: ${fmt(x.ist, 0)} Ω`])],
      ['Kontrolle mit dem Ohmmeter P3: Zuerst die Quelle abtrennen. Das Ohmmeter schickt selbst einen kleinen Strom durch die Widerstände.', hebe(b(`${so} Ω ± 5 %`), 'P3')],
      ['e) Mit angeschlossener Quelle fliesst fremder Strom durch das Ohmmeter. Dann ist die Anzeige falsch, und das Gerät kann kaputtgehen.', b(`${so} Ω ± 5 %`)],
    ], { falle: 'Die Toleranzen addieren (3 · 5 % = 15 %). Der Ersatzwiderstand weicht höchstens 5 % ab.' });
  },
  al8: (p: Al8) => {
    const x = al8(p), I = mA(x.ist, 1), b = (o: { offen?: number; i?: (string | undefined)[] } = {}) => () => protokoll({ R: p.R.map(kO), U: V(p.U), I, ohneOhm: true, ...o }), ii = x.i.map((i) => mA(i, 2)), n = p.k + 1;
    return E([
      [gegGes(`${l('U = ' + V(p.U))}, gemessen ${m(I)}, ${p.R.map((q, i) => `R${i + 1} = ${kO(q)}`).join(', ')}`, 'richtiger Strom, fehlender Strom, loser Widerstand'), b()],
      ['Parallel sind die Zweige unabhängig. Fällt einer aus, bleiben die anderen Ströme gleich. Es fehlt genau ein Teilstrom.', hebe(b(), 'R1', 'R2', 'R3')],
      [`Teilströme rechnen: ${x.i.map((_, k) => f(`I${k + 1} = ${ii[k]}`)).join(', ')}.`, b({ i: ii })],
      [`a) Alle zusammen: ${x.i.map((i) => fmt(i, 2)).join(' + ')} = ${m(mA(x.soll, 1))}.`, mitZeilen(b({ i: ii }), [`I = I1 + I2 + I3 = ${mA(x.soll, 1)}`], { resultat: true })],
      [`b) Es fehlen ${mA(x.soll, 1)} − ${I} = ${f(ii[p.k])} (gerundet).`, mitZeilen(b({ i: ii }), [`${mA(x.soll, 1)} − ${I} = ${mA(x.i[p.k], 1)}`], { resultat: true })],
      [`c) Vergleiche: ${ii[p.k]} ist genau der Strom I${n}. Der Draht zu R${n} hat keinen Kontakt.`, b({ offen: p.k, i: ii.map((t, k) => (k === p.k ? '0 mA' : t)) })],
      [`Kontrolle: Die zwei anderen Zweige geben zusammen ${mA(x.ist, 1)}. Das ist die Anzeige von P1. d) P2 liegt direkt an der Quelle und merkt vom losen Draht nichts.`, mitZeilen(b({ offen: p.k, i: ii.map((t, k) => (k === p.k ? '0 mA' : t)) }), [`${x.i.filter((_, k) => k !== p.k).map((i) => fmt(i, 2)).join(' + ')} = ${mA(x.ist, 1)}`])],
    ], { test: 'Parallel: Fehlt Strom, vergleiche die Differenz mit den Teilströmen. So findest du den toten Zweig.' });
  },
  al9: () => E([
    ['Prüfe jedes Messgerät einzeln. A muss in Reihe liegen, V muss parallel liegen.', () => falscherAufbau()],
    ['P1 ist ein Strommesser in der Zuleitung. Der ganze Strom geht hindurch. Richtig. P4 ist ein Spannungsmesser neben der Quelle. Auch richtig.', hebe(() => falscherAufbau(), 'P1', 'P4')],
    ['P2 ist ein Strommesser. Er verbindet die obere und die untere Leitung direkt. Er liegt parallel zu R2. Das ist der erste Fehler.', () => falscherAufbau(false, 'P2')],
    ['b) Ein Strommesser hat fast keinen Widerstand. Der Strom fliesst von Plus durch P2 zu Minus: ein Kurzschluss. Die Sicherung im Gerät brennt durch.', () => falscherAufbau(false, 'weg')],
    ['P3 ist ein Spannungsmesser. Der Strom von R3 müsste durch ihn hindurch. Er liegt in Reihe. Das ist der zweite Fehler.', () => falscherAufbau(false, 'P3')],
    ['c) Der Spannungsmesser hat sehr viele Ohm. In Reihe mit R3 lässt er fast keinen Strom durch. Er zeigt fast die ganze Spannung an.', hebe(() => falscherAufbau(false, 'P3'), 'R3')],
    ['So ist es richtig: Die zwei Geräte P2 und P3 tauschen die Plätze.', () => falscherAufbau(true)],
  ]),
  al10: (p: { z: 'ges' | 'R2' }) => E([
    ['Lies zuerst den Auftrag: R1 und R2 parallel, P1 für den Strom, P2 für die Spannung. Noch ist nichts verbunden.', () => bausatz()],
    p.z === 'ges'
      ? ['Beginne beim Pluspol. Der Gesamtstrom soll durch P1. Also geht der erste Draht direkt zu P1.', verdrahtet('ges', [0])]
      : ['Beginne beim Pluspol. P1 soll nur I2 messen. Die Verzweigung kommt also vor P1.', verdrahtet('R2', [0, 1, 2])],
    p.z === 'ges'
      ? ['Hinter P1 beginnt die obere Sammelleitung. Dort hängen R1 und R2. Jetzt verzweigt sich der Strom.', verdrahtet('ges', [0, 1, 3])]
      : ['R1 hängt schon direkt an Plus. Nur R2 kommt hinter P1. So fliesst nur I2 durch P1.', verdrahtet('R2', [0, 1, 2, 3])],
    ['Unten werden alle Enden miteinander und mit Minus verbunden. Das ist die untere Sammelleitung.', verdrahtet(p.z, p.z === 'ges' ? [0, 1, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6])],
    ['P2 liegt zwischen oberer und unterer Sammelleitung. Er misst die Spannung an R1 und R2. Fertig.', hebe(verdrahtet(p.z, [0, 1, 2, 3, 4, 5, 6]), 'P2')],
    ['Kontrolle: Denke dir P1 weg. ' + (p.z === 'ges' ? 'Dann bekommt kein Widerstand mehr Strom. P1 misst also alles.' : 'Dann bekommt R1 weiter Strom, R2 nicht. P1 misst also nur I2.') + ' b) Wären P1 und P2 vertauscht, läge der Strommesser parallel: Kurzschluss.', hebe(verdrahtet(p.z, [0, 1, 2, 3, 4, 5, 6]), 'P1')],
  ], { lesen: ['Orange Linien: deine Leitungen.', 'Kreis mit A: Strommesser P1. Kreis mit V: Spannungsmesser P2.', 'Orange Punkte: Knotenpunkte.'] }),
};
