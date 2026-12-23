// Bild-Erklärung zu al1–al4. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen } from '../../../core/schritte';
import { l, m, r } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { al1, al2, al3, al4, b3, kO, mA, tab2, V, type Al1, type Al2, type Al3, type Al4 } from './lehrgang';
import { messReihe, stellwiderstand } from './lehrgang-bilder';

export const LEHRGANG: SchrittMap = {
  al1: (p: Al1) => {
    const x = al1(p), b = (I?: string, u: (string | undefined)[] = [], luecke = false) => () => messReihe({ U: V(p.U), R1: kO(p.R1), R2: kO(p.R2), v: p.v, I, u, luecke });
    const u = x.u.map((q) => V(q, 2)), i = mA(x.I, 2);
    return E([
      [gegGes(`${l('U = ' + V(p.U))}, R1 = ${kO(p.R1)}, R2 = ${kO(p.R2)}`, 'die Anzeige von P1, P2, P3 und P4'), b()],
      ['Zuerst P1. Der Buchstabe A heisst Strommesser. Er sitzt in der Leitung, also fliesst der ganze Strom durch ihn.', hebe(b(), 'P1')],
      [`R1 und R2 liegen in Reihe: ${kO(p.R1)} + ${kO(p.R2)} = ${kO(p.R1 + p.R2)}. ${m('I')} = ${V(p.U)} : ${kO(p.R1 + p.R2)} = ${m(i)}. P1 zeigt ${i}.`, mitZeilen(b(i), [`I = ${V(p.U)} : ${kO(p.R1 + p.R2)} = ${i}`], { resultat: true })],
      [`${p.v[0]} ist oben und unten an den langen Leitungen angeschlossen. Dazwischen liegt die ganze Reihe. ${p.v[0]} zeigt ${l(u[0])}.`, hebe(b(i, [u[0]]), p.v[0])],
      [`${p.v[1]} ist über und unter R1 angeschlossen. ${l('U1')} = ${kO(p.R1)} · ${mA(x.I, 3)} = ${l(u[1])}.`, hebe(b(i, [u[0], u[1]]), p.v[1])],
      [`${p.v[2]} ist an R2 angeschlossen. ${l('U2')} = ${kO(p.R2)} · ${mA(x.I, 3)} = ${l(u[2])}.`, hebe(b(i, u), p.v[2])],
      [`Kontrolle mit der Maschenregel: ${V(x.u[1], 2)} + ${V(x.u[2], 2)} = ${V(p.U)}. Der grössere Widerstand hat die grössere Spannung.`, mitZeilen(b(i, u), [`${fmt(x.u[1], 2)} V + ${fmt(x.u[2], 2)} V = ${V(p.U)}`], { resultat: true })],
      ['e) Ohne P1 ist die Leitung offen. Alles rechts der Lücke hat keine Verbindung mehr zum Pluspol. Alle drei Spannungsmesser zeigen 0 V.', b(undefined, ['0 V', '0 V', '0 V'], true)],
    ], { falle: 'Nicht auf die Nummern schauen, sondern auf die Anschlüsse. Die Nummern wechseln.' });
  },
  al2: (p: Al2) => {
    const x = al2(p), a = () => tab2(p), b = () => tab2(p, true), n = p.k + 1;
    const z = (i: number) => `R${i + 1} = ${V(x.ui[i], 2)} : ${mA(x.ist, 2)} = ${kO(x.ui[i] / x.ist)}`;
    return E([
      [gegGes('Spannungen und Strom, gerechnet und gemessen', 'der falsche Widerstand und sein Wert'), a],
      [`Prüfe zuerst die Quelle: ${x.ui.map((q) => fmt(q, 2)).join(' + ')} ≈ ${V(p.U)}. Die Summe stimmt. Die Quelle ist in Ordnung.`, mitZeilen(a, [`${x.ui.map((q) => fmt(q, 2)).join(' + ')} ≈ ${V(p.U)}`])],
      ['Alle drei Spannungen weichen ab. Das heisst noch nicht, dass alle Widerstände falsch sind. Sie teilen sich denselben Strom.', hebe(a, 'I')],
      [`Rechne darum jeden Widerstand aus den Messwerten nach: Spannung durch Strom. Der Strom ist überall ${m(mA(x.ist, 2))}.`, mitZeilen(a, [z(0), z(1), z(2)])],
      [`Vergleiche mit dem Schaltplan. Bei R${n} kommt ${kO(p.x)} heraus statt ${kO(p.R[p.k])}. Die anderen zwei stimmen.`, hebe(b, kO(x.ui[p.k] / x.ist))],
      [`Resultat: R${n} ist falsch. Eingebaut sind ${kO(p.x)}.`, mitZeilen(b, [`R${n} = ${kO(p.x)} statt ${kO(p.R[p.k])}`], { resultat: true })],
      [`Kontrolle: Mit ${kO(p.x)} wird ${m('I')} = ${V(p.U)} : ${kO(p.U / x.ist)} = ${m(mA(x.ist, 2))}. Das ist genau der Messwert. Der andere Strom ändert auch die anderen Spannungen.`, mitZeilen(b, [`${V(p.U)} : ${kO(p.U / x.ist)} = ${mA(x.ist, 2)}`])],
    ], { falle: 'Den Widerstand mit der grössten Abweichung bei der Spannung nehmen. Sicher ist nur U : I.', test: 'In der Reihe verändert ein falscher Widerstand alle Werte. Finde ihn mit R = U : I aus den Messwerten.' });
  },
  al3: (p: Al3) => {
    const x = al3(p), i1 = `I = ${fmt(x.I1, 2)} A`, i2 = `I = ${fmt(x.I2, 2)} A`;
    return E([
      [gegGes(`zwei Quellen zu ${l(V(p.U))}, R1 = ${fmt(p.R1)} Ω, R2 = ${fmt(p.R2)} Ω`, `${m('I')} in beiden Stufen, P in Stufe 2`), () => b3(p, 1)],
      ['Stufe 1: Der Umschalter liegt am unteren Kontakt. Der Weg geht von G1 über S durch R1 und R2 zurück. G2 ist nicht im Kreis.', () => b3(p, 1, undefined, V(p.U))],
      [`a) ${m('I')} = ${V(p.U)} : (${fmt(p.R1)} + ${fmt(p.R2)}) Ω = ${m(fmt(x.I1, 2) + ' A')}.`, mitZeilen(() => b3(p, 1, i1, V(p.U)), [`I = ${V(p.U)} : ${fmt(x.R)} Ω = ${fmt(x.I1, 2)} A`], { resultat: true })],
      [`Stufe 2: Jetzt führt der Weg durch G1 und G2. Beide zeigen in die gleiche Richtung. Die Spannungen addieren sich: ${l(V(2 * p.U))}.`, () => b3(p, 2, undefined, V(2 * p.U))],
      [`b) ${m('I')} = ${V(2 * p.U)} : ${fmt(x.R)} Ω = ${m(fmt(x.I2, 2) + ' A')}.`, mitZeilen(() => b3(p, 2, i2, V(2 * p.U)), [`I = ${V(2 * p.U)} : ${fmt(x.R)} Ω = ${fmt(x.I2, 2)} A`], { resultat: true })],
      [`c) P = U · I = ${V(2 * p.U)} · ${fmt(x.I2, 2)} A = ${fmt(x.P2)} W.`, mitZeilen(() => b3(p, 2, i2, V(2 * p.U)), [`P = ${V(2 * p.U)} · ${fmt(x.I2, 2)} A = ${fmt(x.P2)} W`], { resultat: true })],
      [`d) Kontrolle: Stufe 1 hat ${V(p.U)} · ${fmt(x.I1, 2)} A = ${fmt(x.P1)} W. Mal 4 gibt ${fmt(x.P2)} W. Doppelte Spannung heisst doppelter Strom, also vierfache Leistung.`, mitZeilen(() => b3(p, 2, i2, V(2 * p.U)), [`${fmt(x.P1)} W · 4 = ${fmt(x.P2)} W`])],
    ], { alltag: 'Zwei Leute schieben ein Auto hintereinander in die gleiche Richtung: Ihre Kräfte zählen zusammen. So ist es mit zwei Quellen in Reihe.' });
  },
  al4: (p: Al4) => {
    const x = al4(p), b = (pos: number, xt: string, o: { I?: string; rest?: string } = {}) => () => stellwiderstand({ U: V(p.U), R1: kO(p.R1), R2: kO(p.R2), x: pos, xt, ...o });
    const X = fmt(100 * x.x, 1);
    return E([
      [gegGes(`${l('U = ' + V(p.U))}, R1 = ${kO(p.R1)}, R2 = ${kO(p.R2)}`, `${m('I')} bei 0 % und 100 %, X für ${m(mA(p.I))}`), b(0.5, 'Stellung X')],
      ['Der Schleifer ist unten angeschlossen. Der Strom nimmt den Draht statt den grauen Teil. Es wirkt nur der weisse Teil oberhalb.', b(0.5, 'Stellung X', { rest: 'nur oben wirkt' })],
      [`a) X = 0 %: Nichts ist überbrückt. ${m('I')} = ${V(p.U)} : ${kO(p.R1 + p.R2)} = ${m(mA(x.min, 2))}.`, mitZeilen(b(0, 'X = 0 %', { I: mA(x.min, 2) }), [`${V(p.U)} : ${kO(p.R1 + p.R2)} = ${mA(x.min, 2)}`], { resultat: true })],
      [`b) X = 100 %: Alles ist überbrückt. Nur R1 bleibt. ${m('I')} = ${V(p.U)} : ${kO(p.R1)} = ${m(mA(x.max, 2))}.`, mitZeilen(b(1, 'X = 100 %', { I: mA(x.max, 2) }), [`${V(p.U)} : ${kO(p.R1)} = ${mA(x.max, 2)}`], { resultat: true })],
      [`c) Umgekehrt rechnen. Nötig ist R = ${V(p.U)} : ${mA(p.I)} = ${kO(x.Rg)}. R1 zieht davon ${kO(p.R1)} ab. Vom Potentiometer müssen ${r(kO(x.rest))} wirken.`, mitZeilen(b(0.5, 'Stellung X', { I: mA(p.I), rest: `wirkt: ${kO(x.rest)}` }), [`${kO(x.Rg)} − ${kO(p.R1)} = ${kO(x.rest)}`])],
      [`Anteil oben: ${kO(x.rest)} : ${kO(p.R2)} = ${fmt((100 * x.rest) / p.R2, 1)} %. X ist der Rest darunter: 100 % − ${fmt((100 * x.rest) / p.R2, 1)} % = ${X} %.`, mitZeilen(b(x.x, `X = ${X} %`, { I: mA(p.I), rest: `wirkt: ${kO(x.rest)}` }), [`X = ${X} %`], { resultat: true })],
      [`Kontrolle: ${mA(p.I)} liegt zwischen ${mA(x.min, 2)} und ${mA(x.max, 2)}. d) Ohne R1 gäbe es bei 100 % keinen Widerstand mehr. R1 schützt Quelle und Potentiometer.`, b(x.x, `X = ${X} %`, { I: mA(p.I) })],
    ], { falle: 'X mit dem wirksamen Teil verwechseln. Hier ist der Teil unter dem Schleifer kurzgeschlossen.' });
  },
};
