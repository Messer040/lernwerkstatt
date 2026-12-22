// Bild-Erklärung im Prüfungsstil, Teil 3: Schaltplan selbst zeichnen (p49 bis p56) und Probetest (pt1 bis pt10).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { versuchsTabelle } from '../grundgroessen/bilder';
import { reihe } from '../reihenschaltung/bilder';
import { knoten, leitungEntlang, parallel } from './bilder';
import { bezug, type Pfeile } from './bilder-abe';
import { FEHLT, knFormel } from './aufgaben-blatt';
import { belastbar, kette, r2Fuer, zusatzR } from './abwechslung';
import { fehltR, parallelR as par } from './rechnen';
import { anwRegel, anwSchritte, knotenSchritte, polFarben, polRing, quelleAnschliessen, rUndStroeme } from './erklaerung-2';
import {
  A, FG, FK, FR, FT, V, Z, RZ, bilanz, bisZweig, einer, ersatz, feld, gl, knotenAn, mA, om, plus, rd, seiten, summe, vergleich, weg, zweig, type Balken,
} from './erklaerung-bausteine';

const N3 = [0, 1, 2];
/** leitungEntlang: nur diese Ventile und Strommesser zeigen (Nummern ab 0). */
const nur = (b: Bild, ventile: number[], messer: number[]): Bild => dazu(b, (s) => {
  const xv = [206, 362, 518], xa = [138, 284, 440];
  for (const e of Array.from(s.children)) {
    if (e.tagName === 'defs' || e.getAttribute('width') === '640') continue;
    const n = (a: string) => Number(e.getAttribute(a));
    const xs = e.tagName === 'line' ? [n('x1'), n('x2')] : [n(e.tagName === 'circle' ? 'cx' : 'x')];
    const ist = (x: number, l: number, r: number) => xs.every((v) => v >= x - l && v <= x + r);
    if (N3.some((k) => !ventile.includes(k) && ist(xv[k], 16, 30)) || N3.some((k) => !messer.includes(k) && ist(xa[k], 27, 27))) e.remove();
  }
});

/** Eigenschaften im Probetest 4 (gleiche Reihenfolge wie EIGENSCHAFTEN in klausur.ts), mit Beispielzahlen 20 V an 10 Ω und 20 Ω. */
const bsp = () => parallel([{ name: 'R1', wert: '10 Ω', i: 'I1 = 2 A' }, { name: 'R2', wert: '20 Ω', i: 'I2 = 1 A' }], { U: 'U = 20 V', I: 'I = 3 A' });
const EIG: [string, Bild][] = [
  ['Gleiche Spannung an allen? Beide hängen an denselben zwei Leitungen, beide haben 20 V. <b>Richtig.</b>', seiten(bsp)],
  ['Gesamtstrom = Summe der Teilströme? 2 A + 1 A = 3 A, am Knoten geht nichts verloren. <b>Richtig.</b>', knotenAn(bsp)],
  ['Ersatzwiderstand kleiner als der kleinste? 20 V : 3 A = 6,67 Ω, das ist weniger als 10 Ω. <b>Richtig.</b>', vergleich([['R1', 10, '10 Ω'], ['R2', 20, '20 Ω'], ['R', 20 / 3, '6,67 Ω']])],
  ['Kleinster Widerstand, grösster Strom? Durch die 10 Ω fliessen 2 A, durch die 20 Ω nur 1 A. <b>Richtig.</b>', zweig(bsp, 0)],
  ['Leitwerte addieren? 1 : 10 Ω + 1 : 20 Ω = 0,15 S. Und 1 : 0,15 S = 6,67 Ω. Das passt. <b>Richtig.</b>', summe([['G1', 0.1, '0,1 S'], ['G2', 0.05, '0,05 S']], ['G', 0.15, '0,15 S'], { teil: FR, ganz: FK })],
  ['Überall derselbe Strom? Hier sind es 2 A und 1 A, also nicht gleich. Das wäre in Reihe so. <b>Falsch.</b>', hebe(bsp, 'I1 = 2 A', 'I2 = 1 A')],
  ['R als Summe? 10 Ω + 20 Ω = 30 Ω. Aber 20 V : 3 A gibt nur 6,67 Ω. Die Summe gilt in Reihe. <b>Falsch.</b>', vergleich([['Summe', 30, '30 Ω'], ['R', 20 / 3, '6,67 Ω']])],
  ['Am grössten Widerstand die grösste Spannung? Beide haben 20 V. Aufgeteilt wird die Spannung nur in Reihe. <b>Falsch.</b>', hebe(seiten(bsp), 'U = 20 V')],
  ['Strom proportional zum Widerstand? Von 10 Ω auf 20 Ω halbiert sich der Strom. Das ist umgekehrt proportional. <b>Falsch.</b>', vergleich([['I1', 2, '10 Ω: 2 A'], ['I2', 1, '20 Ω: 1 A']], FT)],
  ['Fällt einer aus, sind alle aus? Der Weg durch R1 geht nicht durch R2. R1 läuft weiter. <b>Falsch.</b>', weg(bsp, 0)],
];

export const TEIL3: SchrittMap = {
  // ---------- Schaltplan selbst zeichnen ----------
  p49: (p) => {
    const r: number[] = p.r, i = r.map((x) => 24 / x), a1 = i[0] + i[1] + i[2], a2 = i[1] + i[2], a3 = i[2], A3 = (x: number) => A(x, 3);
    const b = (ii = false, a: string[] = ['?', '?', '?']): Bild => () => leitungEntlang({ r: r.map((x) => om(x)), i: ii ? i.map(A3) : ['?', '?', '?'], a, U: 'U = 24 V' });
    const hinter = (k: number, bb: Bild) => feld(bb, [[112, 258, 414][k], 82, [488, 342, 186][k], 226]);
    return E([
      [gegGes(`${l('U = 24 V')}, R1 = ${om(r[0])}, R2 = ${om(r[1])}, R3 = ${om(r[2])}, drei Strommesser in der Plus-Ader`, 'Schaltplan, Anzeige von A1, A2, A3, und A2 ohne Ventil 1'), nur(b(), [], [])],
      ['Schaltplan, Anfang: Zeichne die Quelle und zwei lange Leitungen, oben Plus, unten Minus. Ventil 1 liegt <b>zwischen</b> den Leitungen, wie eine Sprosse in einer Leiter.', nur(b(), [0], [])],
      ['Ventil 2 und Ventil 3 genauso dazwischen. Alle drei hängen an Plus und Minus, also parallel. Die Meter-Angaben brauchst du nicht.', nur(b(), N3, [])],
      ['Jetzt die Strommesser in die obere Leitung: A1 vor Ventil 1, A2 zwischen 1 und 2, A3 zwischen 2 und 3. Der Schaltplan ist fertig.', b()],
      [`Teilströme, an jedem Ventil liegen 24 V: ${i.map((x, k) => eq(`${f(`I${k + 1}`)} = 24 V : ${om(r[k])} = ${f(A3(x))}`)).join(', ')}`, Z(b(true), ...i.map((x, k) => `I${k + 1} = 24 V : ${om(r[k])} = ${A3(x)}`))],
      [`a) Durch A1 fliesst alles, was hinter ihm kommt. Das sind alle drei Ventile: ${eq(`A1 = ${i.map(A3).join(' + ')} ${gl(i.reduce((s, x) => s + rd(x, 3), 0), rd(a1, 3))} ${m(A3(a1))}`)}`, RZ(hinter(0, b(true, [A3(a1), '?', '?'])), 'A1 = I1 + I2 + I3', `A1 = ${A3(a1)}`)],
      [`b) Vor A2 ist I1 schon nach unten abgebogen. Es bleiben Ventil 2 und 3: ${eq(`A2 = ${A3(i[1])} + ${A3(i[2])} ${gl(rd(i[1], 3) + rd(i[2], 3), rd(a2, 3))} ${m(A3(a2))}`)}`, RZ(hinter(1, b(true, [A3(a1), A3(a2), '?'])), 'A2 = I2 + I3', `A2 = ${A3(a2)}`)],
      [`c) Hinter A3 kommt nur noch Ventil 3: ${eq(`A3 = I3 = ${m(A3(a3))}`)}`, RZ(hinter(2, b(true, [A3(a1), A3(a2), A3(a3)])), `A3 = I3 = ${A3(a3)}`)],
      [`d) Ohne Ventil 1 fehlt nur I1. Dieser Strom floss nie durch A2. An Ventil 2 und 3 liegen weiter 24 V. A2 zeigt also <b>gleich viel wie vorher</b>: ${A3(a2)}.`, nur(b(true, [A3(a2), A3(a2), A3(a3)]), [1, 2], N3)],
      [`Kontrolle am ersten Knoten: A1 − I1 muss A2 geben. ${A3(a1)} − ${A3(i[0])} ${gl(rd(a1, 3) - rd(i[0], 3), rd(a2, 3))} ${A3(a2)}. Der Strom wird von links nach rechts kleiner.`, vergleich([['A1', a1, A3(a1)], ['A2', a2, A3(a2)], ['A3', a3, A3(a3)]], FG)],
    ], { alltag: 'Wie Wasserleitungen im Haus: Nach jedem Abzweig fliesst weniger weiter.', falle: 'Am Ende der Leitung den ganzen Strom erwarten. Dort fliesst nur noch der Strom vom letzten Ventil.' });
  },

  p50: (p) => {
    const r: number[] = p.r, R = par(...r), g = 1 / R, I = p.u / R, i = r.map((x) => p.u / x), kl = Math.min(...r), A3 = (x: number) => A(x, 3);
    const b = (ii = false, gi = 'I = ?'): Bild => () => parallel(r.map((x, k) => ({ name: `R${k + 1}`, wert: om(x), i: ii ? `I${k + 1} = ${A3(i[k])}` : `I${k + 1}`, typ: 'heiz' as const })), { U: `U = ${p.u} V`, I: gi, titel: 'Schaltplan zur Aufgabe' });
    const luca = `${fmt(g, 4)} Ω`;
    return E([
      [gegGes(`${r.map((x, k) => `R${k + 1} = ${om(x)}`).join(', ')}, ${l(`U = ${p.u} V`)}, Lucas Wert R = ${luca}`, `Schaltplan, a) Fehler, b) R, c) ${m('I')}`), bisZweig(nurBis(b(), 'bauteil'), 0)],
      ['Schaltplan: Zuerst Quelle und zwei Leitungen. Dann Heizstab 1 zwischen die Leitungen. Schreibe den Wert gleich dazu.', bisZweig(nurBis(b(), 'bauteil'), 1)],
      ['Heizstab 2 und 3 darunter, mit den gleichen zwei Knoten verbunden. Dann die Pfeile: Teilströme in den Zweigen, I in der Zuleitung, U von plus nach minus.', b()],
      [`a) Prüfe Lucas Wert: ${luca} ist viel zu klein. Drei Wege können höchstens dreimal besser sein als der beste. R muss zwischen ${om(kl / 3)} und ${om(kl)} liegen.`, vergleich([['ein Drittel', kl / 3, om(kl / 3)], ['kleinster', kl, om(kl)], ['Luca', g, luca]])],
      [`Seine Summe ${fmt(g, 4)} stimmt. Aber sie ist <b>1 : R</b>, mit der Einheit 1/Ω. Er hat am Schluss den Kehrwert nicht gebildet.`, summe(r.map((x, k): Balken => [`1 : R${k + 1}`, 1 / x, fmt(1 / x, 4)]), ['1 : R', g, `${fmt(g, 4)} 1/Ω`], { teil: FR, ganz: FK })],
      [`b) Diesen Schritt nachholen: ${eq(`R = 1 : ${fmt(g, 4)} 1/Ω ${gl(rd(1 / rd(g, 4)), rd(R))} ${om(R)}`)}. Rechne im Taschenrechner mit allen Stellen.`, RZ(ersatz(om(R), { U: `U = ${p.u} V`, I: 'I = ?' }), `R = 1 : ${fmt(g, 4)} 1/Ω`, `R = ${om(R)}`)],
      [`c) ${eq(`${m('I')} = ${l(`${p.u} V`)} : ${om(R)} = ${m(A3(I))}`)}`, RZ(ersatz(om(R), { U: `U = ${p.u} V`, I: `I = ${A3(I)}` }), `I = U : R = ${p.u} V : ${om(R)}`, `I = ${A3(I)}`)],
      [`Kontrolle mit den Teilströmen: ${i.map(A3).join(' + ')} ${gl(i.reduce((s, x) => s + rd(x, 3), 0), rd(I, 3))} ${A3(I)}. Mit Lucas Wert wären es ${p.u} V : ${luca} = ${fmt(p.u / g)} A. Viel zu viel.`, knotenAn(b(true, `I = ${A3(I)}`))],
    ], { falle: 'Nach dem Addieren der Kehrwerte aufhören. Merke: Kehrwerte addieren, dann nochmals Kehrwert.' });
  },

  p51: (p) => {
    const r: number[] = p.r, U = Math.min(...p.u), k = p.u.indexOf(U), im = r.map((x, n) => p.u[n] / x), i = r.map((x) => U / x), I = i[0] + i[1] + i[2], R = par(...r), M = (x: number) => mA(1000 * x);
    const b = (t: string[], u = 'U = ?', g = 'I'): Bild => () => parallel(r.map((x, n) => ({ name: `R${n + 1}`, wert: om(x), i: t[n] })), { U: u, I: g, titel: 'Schaltplan zur Aufgabe' });
    const max = im.map((x) => `max. ${M(x)}`), jetzt = i.map((x, n) => `I${n + 1} = ${M(x)}`), u = `U = ${V(U)}`;
    return E([
      [gegGes(r.map((x, n) => `R${n + 1} = ${om(x)} (${f(`höchstens ${M(im[n])}`)})`).join(', '), `a) höchste Spannung ${l('U')}, b) Teilströme, c) ${m('I')}, d) R`), bisZweig(nurBis(b(['I1', 'I2', 'I3']), 'bauteil'), 1)],
      ['Schaltplan: drei Zweige zwischen zwei Knoten. In jeden Zweig ein Strompfeil, rechts der Spannungspfeil U. Schreibe den Höchststrom zu jedem Zweig.', b(max)],
      ['Alle drei haben dieselbe Spannung. Drehst du sie höher, steigen alle drei Ströme. Irgendwann ist <b>einer</b> am Limit. Welcher zuerst?', seiten(b(max))],
      [`Rechne für jeden einzeln, bei welcher Spannung sein Höchststrom fliesst: ${r.map((x, n) => eq(`R${n + 1}: ${om(x)} · ${A(im[n], 3)} = ${l(V(p.u[n]))}`)).join(', ')}`, Z(b(max), ...r.map((x, n) => `R${n + 1}: U = ${om(x)} · ${A(im[n], 3)} = ${V(p.u[n])}`))],
      [`a) Der schwächste bestimmt. Das ist R${k + 1}: ${eq(`${l('U')} = ${l(V(U))}`)}. Bei mehr Spannung würde er zu heiss, auch wenn die anderen noch mehr vertragen.`, RZ(vergleich(p.u.map((x: number, n: number): Balken => [`R${n + 1}`, x, V(x)]), '#1d5a9e', 'Erlaubte Spannung', k), `U = ${V(U)} (R${k + 1} ist am Limit)`)],
      [`b) Jetzt fliessen bei ${V(U)}: ${i.map((x, n) => eq(`${f(`I${n + 1}`)} = ${V(U)} : ${om(r[n])} = ${f(M(x))}`)).join(', ')}`, Z(b(jetzt, u), ...i.map((x, n) => `I${n + 1} = ${V(U)} : ${om(r[n])} = ${M(x)}`))],
      [`c) Am Knoten addieren: ${eq(`${m('I')} = ${plus(i.map((x) => 1000 * x), 'mA').teile} = ${m(M(I))}`)}`, RZ(knotenAn(b(jetzt, u, `I = ${M(I)}`)), `I = I1 + I2 + I3`, `I = ${M(I)}`)],
      [`d) mA in A umrechnen, dann teilen: ${eq(`R = ${l(V(U))} : ${m(A(I, 3))} = ${om(R)}`)}`, RZ(ersatz(om(R), { U: u, I: `I = ${M(I)}` }), `R = U : I = ${V(U)} : ${A(I, 3)}`, `R = ${om(R)}`)],
      [`Kontrolle: Kein Strom ist über dem Limit. ${i.map((x, n) => `I${n + 1}: ${M(x)} von ${M(im[n])}`).join(', ')}. Nur R${k + 1} ist voll ausgelastet.`, zweig(b(jetzt, u, `I = ${M(I)}`), k)],
    ], { falle: 'Die drei Höchstströme addieren. Diese fliessen nie gleichzeitig, denn alle haben dieselbe Spannung.' });
  },

  p52: (p) => {
    const b = belastbar(p.R, p.P), k = b.k, tab = () => versuchsTabelle(['', 'R', 'P höchstens'], N3.map((i) => [`R${i + 1}`, om(p.R[i]), `${fmt(p.P[i])} W`]), 'Aufdruck');
    const pl = (u: string, i?: string[]): Bild => () => parallel(N3.map((n) => ({ name: `R${n + 1}`, wert: i ? `${om(p.R[n])}, ${i[n]}` : `${om(p.R[n])}, max. ${fmt(p.P[n])} W` })), { U: u, I: 'I' });
    const W = (x: number) => `${fmt(x, 2)} W`;
    return E([
      [gegGes(N3.map((i) => `R${i + 1} = ${om(p.R[i])} mit höchstens ${fmt(p.P[i])} W`).join(', '), `a) höchste Spannung für jeden, b) ${l('U')} für die Schaltung, c) P gesamt`), tab],
      ['Schaltplan: drei Zweige zwischen denselben zwei Knoten. Schreibe Widerstand und erlaubte Leistung an jeden Zweig.', pl('U = ?')],
      ['Umstellen: Aus P = U² : R wird U² = P · R. Dann ziehst du die Wurzel: <b>U = √(P · R)</b>. So weisst du, wie viel Spannung ein Widerstand allein verträgt.', Z(zweig(pl('U = ?'), 0), 'U² = P · R', 'U = √(P · R)')],
      [`a) ${N3.map((i) => eq(`U${i + 1} = √(${fmt(p.P[i])} W · ${om(p.R[i])}) = ${l(V(b.u[i]))}`)).join(', ')}`, Z(pl('U = ?'), ...N3.map((i) => `U${i + 1} = √(${fmt(p.P[i])} · ${fmt(p.R[i])}) V = ${V(b.u[i])}`))],
      [`b) Parallel haben alle dieselbe Spannung. Also darf sie nur so gross sein, dass auch der schwächste hält. Das ist R${k + 1}: ${eq(l(`U = ${V(b.U)}`))}`, RZ(vergleich(N3.map((i): Balken => [`R${i + 1}`, b.u[i], V(b.u[i])]), '#1d5a9e', 'Erlaubte Spannung', k), `U = ${V(b.U)}`)],
      [`c) Bei dieser Spannung nimmt jeder P = U² : R auf. ${N3.map((i) => `P${i + 1} = ${W(b.p[i])}`).join(', ')}. Nur R${k + 1} ist voll belastet.`, Z(zweig(pl(`U = ${V(b.U)}`, b.p.map(W)), k), ...N3.map((i) => `P${i + 1} = (${V(b.U)})² : ${om(p.R[i])} = ${W(b.p[i])}`))],
      [`Zusammenzählen: ${eq(`P = ${b.p.map(W).join(' + ')} = ${W(b.ges)}`)}`, summe(b.p.map((x, i): Balken => [`P${i + 1}`, x, W(x)]), ['P', b.ges, W(b.ges)], { teil: '#c2410c', ganz: '#c2410c' })],
      [`Kontrolle: Alle Leistungen sind höchstens so gross wie der Aufdruck. ${N3.map((i) => `R${i + 1}: ${W(b.p[i])} von ${fmt(p.P[i])} W`).join(', ')}.`, zweig(pl(`U = ${V(b.U)}`, b.p.map(W)), 0, 1, 2)],
    ], { falle: 'Den Widerstand mit der kleinsten Watt-Zahl für den schwächsten halten. Es zählt P · R, nicht P allein.' });
  },

  p53: (p) => {
    const x = r2Fuer(p.U, p.R1, p.P), p1 = (p.U * p.U) / p.R1, p2 = p.P - p1, A3 = (y: number) => A(y, 3), W = (y: number) => `${fmt(y)} W`, u = `U = ${p.U} V`;
    const z1 = (i = 'I1') => ({ name: 'R1', wert: om(p.R1), i, typ: 'heiz' as const });
    const b = (i1: string, i2: string, w: string, g: string): Bild => () => parallel([z1(i1), { name: 'R2', wert: w, i: i2, typ: 'heiz' }], { U: u, I: g });
    const i1 = `I1 = ${A3(x.I1)}`, i2 = `I2 = ${A3(x.I2)}`, g = `I = ${A3(x.I)}`;
    return E([
      [gegGes(`R1 = ${om(p.R1)}, ${l(u)}, zusammen P = ${p.P} W`, `a) P1 von R1 allein, b) ${m('I')} neu, c) R2`), einer({ ...z1(), i: undefined }, { U: u })],
      [`a) Zeichne zuerst nur R1 an der Quelle. Spannung und Widerstand sind bekannt: ${eq(`P1 = U² : R1 = (${p.U} V)² : ${om(p.R1)} = ${W(p1)}`)}`, RZ(einer(z1('I1'), { U: u }), `P1 = (${p.U} V)² : ${om(p.R1)}`, `P1 = ${W(p1)}`)],
      [`Jetzt R2 darunter, an denselben zwei Leitungen. R1 merkt nichts davon und bringt weiter ${W(p1)}. R2 muss den Rest liefern: ${p.P} W − ${W(p1)} = ${W(p2)}.`, Z(zweig(b('I1', 'I2', '? Ω', 'I = ?'), 1), `P2 = ${p.P} W − ${W(p1)} = ${W(p2)}`)],
      [`b) Für die ganze Schaltung gilt P = U · I. Umgestellt: ${eq(`${m('I')} = ${p.P} W : ${p.U} V = ${m(A3(x.I))}`)}`, RZ(b('I1', 'I2', '? Ω', g), `I = P : U = ${p.P} W : ${p.U} V`, g)],
      [`c) Davon fliesst ein Teil durch R1: ${eq(`${f('I1')} = ${p.U} V : ${om(p.R1)} = ${f(A3(x.I1))}`)}. Der Rest geht durch R2: ${eq(`${f('I2')} = ${A3(x.I)} − ${A3(x.I1)} ${gl(rd(x.I, 3) - rd(x.I1, 3), rd(x.I2, 3))} ${f(A3(x.I2))}`)}`, Z(knotenAn(b(i1, i2, '? Ω', g)), `I1 = ${p.U} V : ${om(p.R1)} = ${A3(x.I1)}`, `I2 = I − I1 = ${A3(x.I2)}`)],
      [`Spannung und Strom von Zweig 2 sind da: ${eq(`R2 = ${l(`${p.U} V`)} : ${f(A3(x.I2))} = ${om(x.R2)}`)}`, RZ(zweig(b(i1, i2, om(x.R2), g), 1), `R2 = U : I2 = ${p.U} V : ${A3(x.I2)}`, `R2 = ${om(x.R2)}`)],
      [`Kontrolle über die Leistung: R2 = U² : P2 = ${p.U * p.U} : ${fmt(p2)} ${gl((p.U * p.U) / rd(p2), rd(x.R2))} ${om(x.R2)}. Gleich. Und ${W(p1)} + ${W(p2)} = ${p.P} W.`, summe([['P1', p1, W(p1)], ['P2', p2, W(p2)]], ['P', p.P, `${p.P} W`], { teil: '#c2410c', ganz: '#c2410c' })],
    ], { falle: `Mit P = ${p.P} W und U direkt R rechnen. Das gibt den Ersatzwiderstand von beiden zusammen, nicht R2.` });
  },

  p54: (p) => {
    const k = kette(230, p.n, p.I, p.I1), i2 = mA(1000 * k.I2, 0);
    const st = (o: { u?: string; i1?: string; i2?: string; r?: string; aus?: boolean } = {}): Bild => () => parallel([{ name: 'Lampe', i: o.aus ? undefined : o.i1 ?? `I1 = ${A(p.I1)}`, typ: o.aus ? 'offen' : 'lampe' }, { name: 'NTC', wert: o.r ?? 'Heissleiter', i: o.i2 ?? 'I2 = ?' }], { U: o.u ?? 'U1 = ?', I: `I = ${A(p.I)}`, titel: 'Eine Stufe der Lichterkette' });
    const ganz = (u?: string): Bild => () => reihe([{ name: '1', wert: 'Stufe 1', u }, { name: '2', wert: 'Stufe 2', u }, { name: '…' }, { name: String(p.n), wert: `Stufe ${p.n}`, u }], { U: 'U = 230 V', I: `I = ${A(p.I)}` });
    return E([
      [gegGes(`${p.n} gleiche Stufen in Reihe an ${l('230 V')}, ${m(`I = ${A(p.I)}`)}, ${f(`I1 = ${A(p.I1)}`)} durch die Lampe`, 'a) U1, b) I2 in mA, c) R2, d) R gesamt, e) Grund'), st()],
      ['Hier steckt beides drin. Die Stufen liegen hintereinander, also in <b>Reihe</b>. Innerhalb einer Stufe sind Lampe und Heissleiter <b>parallel</b>. Zuerst die Reihe ansehen.', ganz()],
      [`a) Alle Stufen sind gleich. Die Spannung teilt sich gleichmässig auf: ${eq(`${l('U1')} = 230 V : ${p.n} = ${l(V(k.U1))}`)}`, RZ(ganz(V(k.U1)), `U1 = U : n = 230 V : ${p.n}`, `U1 = ${V(k.U1)}`)],
      [`b) Jetzt nur eine Stufe. Am Knoten teilt sich I auf: ${eq(`${f('I2')} = ${A(p.I)} − ${A(p.I1)} = ${A(k.I2)} = ${f(i2)}`)}`, RZ(knotenAn(st({ u: `U1 = ${V(k.U1)}`, i2: `I2 = ${i2}` })), `I2 = I − I1 = ${A(p.I)} − ${A(p.I1)}`, `I2 = ${A(k.I2)} = ${i2}`)],
      [`c) Am Heissleiter liegt dieselbe Spannung wie an der Lampe, nämlich U1: ${eq(`R2 = ${V(k.U1)} : ${A(k.I2)} = ${om(k.R2, 0)}`)}`, RZ(zweig(st({ u: `U1 = ${V(k.U1)}`, i2: `I2 = ${i2}`, r: om(k.R2, 0) }), 1), `R2 = U1 : I2 = ${V(k.U1)} : ${A(k.I2)}`, `R2 = ${om(k.R2, 0)}`)],
      [`d) Für die ganze Kette nimmst du die ganze Spannung und den ganzen Strom: ${eq(`R = 230 V : ${A(p.I)} = ${om(k.R, 0)}`)}`, RZ(ganz(V(k.U1)), `R = U : I = 230 V : ${A(p.I)}`, `R = ${om(k.R, 0)}`)],
      ['e) Die Lampe brennt durch. Jetzt muss der ganze Strom durch den Heissleiter. Er <b>wird warm, und sein Widerstand sinkt</b>. So bleibt der Kreis geschlossen.', weg(st({ u: 'U1', i2: 'I2 = I', aus: true }), 1)],
      [`Kontrolle: Eine Stufe hat ${V(k.U1)} : ${A(p.I)} = ${om(k.U1 / p.I)}. Mal ${p.n} gibt ${gl(rd(k.U1 / p.I) * p.n, rd(k.R, 0)) === '=' ? '' : 'rund '}${om(k.R, 0)}. Das passt zu d).`, ganz(V(k.U1))],
    ], { alltag: 'Darum leuchtet eine moderne Lichterkette weiter, wenn eine Lampe defekt ist.', falle: 'Am Heissleiter mit 230 V rechnen. An einer Stufe liegt nur ein kleiner Teil davon.' });
  },

  p55: (p) => {
    const n = p.n, x = n * n, Rr = n * p.R, Rp = p.R / n, Ir = p.U / Rr, Ip = p.U / Rp, ein = p.U / p.R, A2 = (y: number) => A(y, 2);
    const re = (I: string): Bild => () => reihe(Array.from({ length: n }, (_, i) => ({ name: `R${i + 1}`, wert: om(p.R) })), { U: 'U = 230 V', I });
    const pa = (I: string, i: string): Bild => () => parallel(Array.from({ length: n }, (_, k) => ({ name: `R${k + 1}`, wert: om(p.R), i, typ: 'heiz' as const })), { U: 'U = 230 V', I });
    return E([
      [gegGes(`${n} gleiche Heizstäbe, je R = ${om(p.R)}, ${l('U = 230 V')}, zuerst in Reihe, dann parallel`, 'a) Änderung vom Gesamtstrom, b) I in Reihe, c) I parallel'), einer({ name: 'R1', wert: om(p.R), typ: 'heiz' }, { U: 'U = 230 V' })],
      [`Skizze 1, <b>Reihe</b>: Die Stäbe liegen hintereinander. Der Strom muss durch ${n === 2 ? 'beide' : `alle ${n}`}. Der Widerstand ist ${n}-mal so gross wie bei einem Stab.`, Z(re('I = ?'), `R_R = ${n} · R = ${om(Rr)}`)],
      [`Skizze 2, <b>parallel</b>: Jeder Stab hängt direkt an 230 V. Es gibt ${n} Wege. Der Widerstand ist ${n}-mal kleiner als bei einem Stab.`, Z(pa('I = ?', 'I = ?'), `R_P = R : ${n} = ${om(Rp)}`)],
      [`a) Vergleiche die zwei: von ${n} · R auf R : ${n}. Das ist ein Faktor ${n} · ${n} = ${x}. Der Widerstand ist ${x}-mal kleiner, also wird der Strom <b>${x}-mal so gross</b>.`, vergleich([['Reihe', Rr, om(Rr)], ['parallel', Rp, om(Rp)]])],
      [`b) In Reihe: ${eq(`${m('I_R')} = 230 V : ${om(Rr)} = ${m(A2(Ir))}`)}`, RZ(re(`I = ${A2(Ir)}`), `I_R = U : (${n} · R) = 230 V : ${om(Rr)}`, `I_R = ${A2(Ir)}`)],
      [`c) Parallel zieht jeder Stab 230 V : ${om(p.R)} = ${f(A2(ein))}. ${n === 2 ? 'Beide' : `Alle ${n}`} zusammen: ${eq(`${m('I_P')} = ${n} · ${A2(ein)} ${gl(n * rd(ein, 2), rd(Ip, 2))} ${m(A2(Ip))}`)}`, RZ(knotenAn(pa(`I = ${A2(Ip)}`, A2(ein))), `I_P = U : (R : ${n}) = 230 V : ${om(Rp)}`, `I_P = ${A2(Ip)}`)],
      [`Kontrolle: ${A2(Ip)} : ${A2(Ir)} ${gl(rd(Ip, 2) / rd(Ir, 2), x)} ${x}. Der Faktor aus a) stimmt. Warnung: Der hohe Strom kann die Sicherung auslösen. Vor dem Umschalten Leitung und Sicherung prüfen.`, vergleich([['Reihe', Ir, A2(Ir)], ['parallel', Ip, A2(Ip)]], FG)],
    ], { falle: `Nur mit ${n} rechnen. Der Faktor ${n} kommt zweimal vor: einmal beim Strom pro Stab und einmal bei der Anzahl Wege.` });
  },

  p56: (p) => {
    const a = 1000 / p.g1, z = 1000 / p.g2, gx = p.g2 - p.g1, R = 1000 * zusatzR(p.g1, p.g2), S = (x: number) => `${fmt(x)} mS`, nina = a - z;
    const b = (w: string, o: { alt?: string } = {}): Bild => () => parallel([{ name: 'alt', wert: o.alt ?? `G = ${S(p.g1)}` }, { name: 'R_x', wert: w }], { U: 'U', I: 'I' });
    const nt = om(nina), pr = par(a, rd(nina));
    return E([
      [gegGes(`Leitwert vorher ${S(p.g1)}, nachher ${S(p.g2)}, Ninas Wert R_x = ${nt}`, 'a) Fehler, b) G_x, c) R_x'), einer({ name: 'alt', wert: `G = ${S(p.g1)}` }, { U: 'U', I: 'I' })],
      ['Zeichne den Schaltplan: Die alte Schaltung ist ein Kasten mit ihrem Leitwert. R_x kommt darunter, an dieselben zwei Knoten. Also parallel.', zweig(b('? Ω'), 1)],
      [`a) Prüfe Ninas Wert: ${om(a)} parallel ${nt} gibt ${om(pr)}. Sie braucht aber ${om(z)}. Ihr Resultat stimmt nicht.`, vergleich([['Nina', pr, om(pr)], ['Ziel', z, om(z)]])],
      ['Ihr Fehler: Sie zieht <b>Widerstände</b> voneinander ab. Das geht nur in Reihe. Parallel kommen Wege dazu, also addiert man die <b>Leitwerte</b>.', Z(weg(b('? Ω'), 0, 1), 'G_neu = G_alt + G_x')],
      [`b) Es fehlt der Unterschied der Leitwerte: ${eq(`G_x = ${S(p.g2)} − ${S(p.g1)} = ${S(gx)}`)}`, summe([['G_alt', p.g1, S(p.g1)], ['G_x', gx, S(gx)]], ['G_neu', p.g2, S(p.g2)], { teil: FR, ganz: FK })],
      [`c) Erst in S umrechnen: ${S(gx)} = ${fmt(gx / 1000, 3)} S. Dann den Kehrwert: ${eq(`R_x = 1 : ${fmt(gx / 1000, 3)} S = ${om(R)}`)}`, RZ(zweig(b(om(R)), 1), `R_x = 1 : G_x = 1 : ${fmt(gx / 1000, 3)} S`, `R_x = ${om(R)}`)],
      [`Kontrolle: ${om(a)} parallel ${om(R)} gibt ${gl(par(rd(a), rd(R)), rd(z)) === '=' ? '' : 'rund '}${om(z)}. Und 1 : ${om(z)} sind ${S(p.g2)}. Ziel erreicht.`, ersatz(om(z), { U: 'U', I: 'I' })],
    ]);
  },

  // ---------- Probetest ----------
  pt1: (p) => {
    const o = p.oben, k = p.k, [r, u] = o ? ['rechts', 'unten'] : ['links', 'oben'];
    const b = (pf: Pfeile): Bild => polFarben(() => bezug(o, pf), o), s1: Pfeile = { ...FEHLT, I: 'ok' }, s2: Pfeile = { ...s1, [`I${k}`]: 'ok' }, s3: Pfeile = { ...s2, U: 'ok' }, s4: Pfeile = { ...s3, [`U${k}`]: 'ok' };
    return E([
      [`Vier Pfeile sind gefragt: I, I${k}, U und U${k}. Jeder gibt einen Punkt. Entscheidend ist nur eines: Wo ist der Pluspol?`, () => bezug(o, FEHLT)],
      [`Langer, dünner Strich = Pluspol. Er liegt ${o ? 'oben' : 'unten'}. Male dir die ${o ? 'obere' : 'untere'} Leitung als Plus-Leitung an.`, polRing(b(FEHLT), o)],
      [`a) Der Strom ${o ? 'verlässt die Quelle beim Plus und fliesst' : 'kommt in der oberen Leitung zum Minuspol zurück. I zeigt'} nach <b>${r}</b>.`, hebe(b(s1), 'I')],
      [`b) I${k} fliesst durch R${k} von der Plus-Leitung zur Minus-Leitung, also nach <b>${u}</b>.`, hebe(b(s2), `I${k}`)],
      [`c) U zeigt von plus nach minus, nach <b>${u}</b>.`, hebe(b(s3), 'U')],
      [`d) R${k} liegt an denselben Leitungen wie die Quelle. U${k} zeigt gleich wie U, nach <b>${u}</b>.`, hebe(b(s4), `U${k}`)],
      [`Kontrolle: Am Widerstand R${k} zeigen I${k} und U${k} in dieselbe Richtung. Das muss immer so sein.`, hebe(() => bezug(o), `I${k}`, `U${k}`)],
    ], { test: 'Im Test zuerst + und − an die Leitungen schreiben. Dann sind alle Pfeile schnell gesetzt.' });
  },

  pt2: () => {
    const b = () => parallel([{ name: 'R1', i: 'I1' }, { name: 'R2', i: 'I2' }], { U: 'U', I: 'I' });
    return E([
      ['Drei Formeln für zwei parallele Widerstände. Prüfe jede mit einem Zahlenbeispiel, dann musst du nicht raten.', b],
      ['a) I kommt am Knoten an und teilt sich in I1 und I2. Zusammen gibt das wieder I: <b>I = I1 + I2</b>. Ein Minus wäre nur richtig, wenn einer zurückflösse.', Z(hebe(knotenAn(b), 'I', 'I1', 'I2'), 'I = I1 + I2')],
      ['Beispiel mit 20 V, 10 Ω und 20 Ω: I1 = 2 A und I2 = 1 A. Der kleine Widerstand bekommt den grossen Strom.', bsp],
      ['b) I1 : I2 = 2, aber R1 : R2 = 0,5. Es passt nur umgekehrt: <b>I1 : I2 = R2 : R1</b>.', Z(bsp, 'I1 : I2 = 2 A : 1 A = 2', 'R2 : R1 = 20 Ω : 10 Ω = 2')],
      ['c) Einheiten prüfen: Ω · Ω : Ω gibt Ω. Umgekehrt käme 1 : Ω heraus. Darum <b>R = R1 · R2 : (R1 + R2)</b>, «Produkt durch Summe».', Z(ersatz('6,67 Ω', { U: 'U = 20 V', I: 'I = 3 A' }), 'R = 10 · 20 : (10 + 20) = 6,67 Ω')],
      ['Kontrolle: 20 V : 3 A gibt auch 6,67 Ω. Mit R1 − R2 im Nenner käme eine negative Zahl heraus. Das gibt es nicht.', vergleich([['R1', 10, '10 Ω'], ['R2', 20, '20 Ω'], ['R', 20 / 3, '6,67 Ω']])],
    ]);
  },

  pt3: (p) => E([...anwRegel, ...anwSchritte(p.idx)], { test: 'Frage dich bei jedem Beispiel: gleiche Spannung (parallel) oder gleicher Strom (Reihe)?' }),

  pt4: (p) => E([
    ['Der Trick für solche Aussagen: Nimm einfache Zahlen und rechne nach. Hier 20 V an 10 Ω und 20 Ω. Das gibt 2 A und 1 A, zusammen 3 A.', bsp],
    ...p.idx.map((i: number, n: number): [string, Bild] => [`${'abcd'[n]}) ${EIG[i][0]}`, EIG[i][1]]),
  ], { falle: 'Reihe und parallel vertauschen. Reihe: gleicher Strom, Spannung geteilt. Parallel: gleiche Spannung, Strom geteilt.' }),

  pt5: (p) => {
    const plan = (n: 2 | 3, I: string, r3 = p.dazu ? 'R3 (neu)' : 'R3'): Bild => { const b: Bild = () => parallel([{ name: 'R1', i: 'I1' }, { name: 'R2', i: 'I2' }, { name: r3, i: 'I3' }], { U: 'U fest', I }); return n === 2 ? bisZweig(b, 2) : b; };
    const vor = p.dazu ? 2 : 3, nach = p.dazu ? 3 : 2;
    return E([
      [`Vorher: ${vor === 2 ? 'zwei Zweige, R1 und R2' : 'drei Zweige, R1, R2 und R3'}. In der Zuleitung fliesst ${vor === 2 ? 'I1 + I2' : 'I1 + I2 + I3'}.`, plan(vor as 2 | 3, vor === 2 ? 'I1 + I2' : 'alle drei')],
      [`Nachher: R3 ist ${p.dazu ? 'neu dabei. Es gibt einen Weg mehr' : 'weg. Es gibt einen Weg weniger'}. Beginne bei dem, was fest ist: der Spannung.`, p.dazu ? zweig(plan(nach as 2 | 3, 'alle drei'), 2) : plan(nach as 2 | 3, 'I1 + I2')],
      ['b) Die Quelle hält die Spannung. R1 und R2 hängen weiter direkt an Plus und Minus. Die Spannung <b>bleibt gleich</b>. Darum bleiben auch I1 und I2 gleich.', seiten(plan(nach as 2 | 3, 'I'))],
      [`a) I1 und I2 sind gleich geblieben, aber I3 ${p.dazu ? 'kommt dazu' : 'fällt weg'}. Der Strom in der Zuleitung <b>nimmt ${p.dazu ? 'zu' : 'ab'}</b>.`, knotenAn(plan(nach as 2 | 3, p.dazu ? 'I + I3' : 'I − I3'))],
      [`c) R = U : I. U ist gleich, I ist ${p.dazu ? 'grösser' : 'kleiner'}. Also wird R ${p.dazu ? 'kleiner' : 'grösser'}: Der Gesamtwiderstand <b>nimmt ${p.dazu ? 'ab' : 'zu'}</b>.`, Z(plan(nach as 2 | 3, 'I'), 'R = U : I', `U gleich, I ${p.dazu ? 'grösser: R kleiner' : 'kleiner: R grösser'}`)],
      [`Kontrolle mit Zahlen: 20 V, dreimal 20 Ω. Zwei Zweige: 2 A und 10 Ω. Drei Zweige: 3 A und 6,67 Ω. ${p.dazu ? 'Mehr Zweige, mehr Strom, weniger Widerstand.' : 'Weniger Zweige, weniger Strom, mehr Widerstand.'}`, vergleich(p.dazu ? [['vorher', 10, '10 Ω'], ['nachher', 20 / 3, '6,67 Ω']] : [['vorher', 20 / 3, '6,67 Ω'], ['nachher', 10, '10 Ω']])],
    ]);
  },

  pt6: () => {
    const b = (w = false): Bild => () => knoten([{ name: w ? 'I1 = 5 A' : 'I1', rein: true }, { name: w ? 'I2 = 2 A' : 'I2', rein: false }, { name: w ? 'I3 = 3 A' : 'I3', rein: false }], 'Knotenpunkt');
    return E([
      ['Gefragt sind die Regel in Worten und die Formel. Schau auf die Pfeile: I1 zeigt zum Knoten, I2 und I3 zeigen weg.', b()],
      ['a) Setze Zahlen ein: 5 A kommen an. 2 A gehen den einen Weg, dann bleiben 3 A für den anderen. Im Knoten bleibt nichts stecken.', b(true)],
      ['Darum die Regel: In jedem Knoten fliesst <b>gleich viel Strom zu wie ab</b>. Sie heisst auch 1. Kirchhoffsche Regel.', bilanz([['I1', 5, '5 A']], [['I2', 2, '2 A'], ['I3', 3, '3 A']])],
      [`b) Σ heisst Summe. zu = zufliessend, ab = abfliessend. Also ${eq('ΣI_zu = ΣI_ab')}. Hier: I1 = I2 + I3.`, Z(hebe(b(), 'I1', 'I2', 'I3'), 'ΣI_zu = ΣI_ab', 'I1 = I2 + I3')],
      ['Nicht verwechseln: Die Regel mit den Spannungen in einer Masche ist die 2. Kirchhoffsche Regel. Knoten: Ströme. Masche: Spannungen.', b(true)],
    ]);
  },

  pt7: (p) => {
    const k = knotenSchritte(p), i5 = p.rein[4];
    return E([
      [gegGes('das Bild mit vier Stromwerten', 'a) Richtung von I5, b) Formel, c) I5'), k.b],
      [`a) Schau nur auf die Pfeilspitze von I5. Sie zeigt ${i5 ? 'zum Punkt. I5 fliesst <b>zum Knoten hin</b>' : 'weg vom Punkt. I5 fliesst <b>vom Knoten weg</b>'}.`, hebe(k.b, 'I5 = ?')],
      [`Jetzt alle anderen gleich sortieren. Diese Ströme fliessen zu: ${k.zu.map((x) => x.split(' = ')[0]).join(', ')}. Die restlichen fliessen ab.`, hebe(k.b, ...k.zu)],
      [`b) ${k.formel[0]}`, Z(hebe(k.b, ...k.ab), knFormel(p))],
      k.bild,
      [`c) ${k.rechnen[0]}`, k.rechnen[1]],
      k.kontrolle,
    ], { test: 'Schreib «zu» oder «ab» neben jeden Pfeil. Dann passt die Formel sofort.' });
  },

  pt8: (p) => {
    const I = 2 * p.i, q = quelleAnschliessen(p.oben, { i1: `${p.i} A`, i2: `${p.i} A`, im: 'I = ?' });
    return E([
      [gegGes(`zwei gleiche Quellen parallel, jede liefert ${f(`${p.i} A`)}`, `a) Anschluss von Klemme A, b) Motorstrom ${m('I')}, c) Grund`), q.offen],
      [`Suche den langen Strich bei der zweiten Quelle: Plus liegt ${p.oben ? 'oben, bei A' : 'unten, bei B'}. Bei der linken Quelle liegt plus oben, also ist die obere Leitung plus.`, q.plus2(q.farbe(q.offen))],
      [`a) Plus an plus, minus an minus. Klemme A ist ${p.oben ? 'plus und kommt an die <b>obere</b>' : 'minus und kommt an die <b>untere</b>'} Leitung.`, q.farbe(q.dran(2))],
      [`b) Beide Ströme treffen sich in der oberen Leitung und fliessen zum Motor. Also addieren: ${eq(`${m('I')} = ${p.i} A + ${p.i} A = ${m(`${I} A`)}`)}`, RZ(q.dran(4, { im: `${I} A` }), `I = I1 + I2 = ${p.i} A + ${p.i} A`, `I = ${I} A`)],
      ['c) Die Spannung am Motor ist gleich wie bei einer Quelle. Aber der Strom ist doppelt so gross. Man schaltet parallel, damit die Quellen <b>einen grösseren Strom liefern</b>.', bilanz([['Quelle 1', p.i, `${p.i} A`], ['Quelle 2', p.i, `${p.i} A`]], [['Motor', I, `${I} A`]])],
      [`Kontrolle: ${I} A : 2 = ${p.i} A. Jede Quelle liefert genau die Hälfte. Mehr Spannung gäbe es nur mit Quellen in Reihe.`, hebe(q.farbe(q.dran(4, { im: `${I} A` })), 'U')],
    ]);
  },

  pt9: (p) => rUndStroeme(p, true),

  pt10: (p) => {
    const r2 = fehltR(p.R, p.R1), i2 = p.u / r2, A3 = (x: number) => A(x, 3), I = p.u / p.R, i1 = p.u / p.R1;
    const b = (): SVGSVGElement => parallel([{ name: 'R1', wert: om(p.R1) }, { name: 'R2', wert: '? Ω', i: 'I2 = ?' }], { U: `U = ${p.u} V`, I: 'I', titel: `Ersatzwiderstand ${p.R} Ω` });
    const b1 = tausche(b, ['? Ω', om(r2)]);
    return E([
      [gegGes(`R1 = ${om(p.R1)}, Ersatzwiderstand R = ${om(p.R)}, ${l(`U = ${p.u} V`)}`, `a) R2, b) ${f('I2')}`), nurBis(b, 'mass')],
      [`R soll von ${om(p.R1)} auf ${om(p.R)} sinken. Dafür braucht es einen zweiten Weg. Seinen Beitrag findest du über die Kehrwerte: 1 : R2 = 1 : R − 1 : R1.`, summe([['1 : R1', 1 / p.R1, fmt(1 / p.R1, 4)], ['1 : R2', 1 / r2, '?']], ['1 : R', 1 / p.R, fmt(1 / p.R, 4)], { teil: FR, ganz: FK })],
      ['Auf einen Bruch gebracht und umgedreht wird daraus <b>R2 = R · R1 : (R1 − R)</b>. Im Nenner steht der grosse minus der kleine Widerstand.', Z(zweig(nurBis(b, 'mass'), 1), '1 : R2 = (R1 − R) : (R · R1)', 'R2 = R · R1 : (R1 − R)')],
      [`a) Einsetzen: ${eq(`R2 = ${p.R} · ${p.R1} : (${p.R1} − ${p.R}) = ${p.R * p.R1} : ${p.R1 - p.R} = ${om(r2)}`)}`, RZ(zweig(b1, 1), `R2 = ${p.R} · ${p.R1} : (${p.R1} − ${p.R}) = ${p.R * p.R1} : ${p.R1 - p.R}`, `R2 = ${om(r2)}`)],
      [`b) An R2 liegt die volle Spannung: ${eq(`${f('I2')} = ${l(`${p.u} V`)} : ${om(r2)} = ${f(A3(i2))}`)}`, RZ(zweig(tausche(b1, ['I2 = ?', `I2 = ${A3(i2)}`]), 1), `I2 = U : R2 = ${p.u} V : ${om(r2)}`, `I2 = ${A3(i2)}`)],
      [`Kontrolle: I1 = ${p.u} V : ${om(p.R1)} = ${A3(i1)}. Mit I2 zusammen ${A3(I)}. Und ${p.u} V : ${A3(I)} ${gl(p.u / rd(I, 3), p.R)} ${om(p.R)}. Das ist der gewünschte Ersatzwiderstand.`, summe([['I1', i1, A3(i1)], ['I2', i2, A3(i2)]], ['I', I, A3(I)])],
    ], { falle: 'R1 − R rechnen. Das gilt nur in Reihe.' });
  },
};
