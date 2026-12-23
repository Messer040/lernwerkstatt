// Bild-Erklärung zu al20–al23. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen } from '../../../core/schritte';
import { l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { A, al23, BLOCK, innen, netz, O, Oi, tab20, V, type Al20, type Al21, type Al22, type Al23 } from './lehrgang';
import { batterietest, begrenzung, ersatzquelleBild, netzgeraet } from './lehrgang-bilder';

export const LEHRGANG: SchrittMap = {
  al20: (p: Al20) => {
    const [u, v] = p.tausch ? [p.Ub, p.Ua] : [p.Ua, p.Ub], a = innen(p.U0, u, p.R), b = innen(p.U0, v, p.R), R = O(p.R), U0 = V(p.U0);
    return E([
      [gegGes(`Leerlauf ${l(V(p.U0))}, unter Last A: ${l(V(u))}, B: ${l(V(v))}, R = ${R}`, `${m('I')} bei A, R_i von A und B`), () => batterietest({ zu: false, R })],
      [`Schalter offen: Es fliesst kein Strom. An R_i geht nichts verloren. Der Spannungsmesser zeigt ${l(U0)}, auch bei einer alten Batterie.`, () => batterietest({ zu: false, R, U: U0, U0 })],
      [`a) Schalter zu: P1 liegt jetzt auch an R. Bei A sind es ${V(u)}. ${m('I')} = ${V(u)} : ${R} = ${m(A(a.I, 3))}.`, mitZeilen(() => batterietest({ zu: true, R, U: V(u), U0, I: A(a.I, 3) }), [`I = ${V(u)} : ${R} = ${A(a.I, 3)}`], { resultat: true })],
      [`b) In der Batterie gehen ${fmt(p.U0)} − ${fmt(u)} = ${V(p.U0 - u, 2)} verloren. R_i = ${V(p.U0 - u, 2)} : ${A(a.I, 3)} = ${Oi(a.Ri)}.`, mitZeilen(() => batterietest({ zu: true, R, U: V(u), U0, I: A(a.I, 3), Ri: Oi(a.Ri) }), [`R_i = ${V(p.U0 - u, 2)} : ${A(a.I, 3)} = ${Oi(a.Ri)}`], { resultat: true })],
      [`c) Gleich für B: ${m('I')} = ${V(v)} : ${R} = ${m(A(b.I, 3))}. R_i = ${V(p.U0 - v, 2)} : ${A(b.I, 3)} = ${Oi(b.Ri)}.`, mitZeilen(() => batterietest({ zu: true, R, U: V(v), U0, I: A(b.I, 3), Ri: Oi(b.Ri) }), [`R_i = ${V(p.U0 - v, 2)} : ${A(b.I, 3)} = ${Oi(b.Ri)}`], { resultat: true })],
      [`Kontrolle für B: ${A(b.I, 3)} · (${fmt(b.Ri, b.Ri < 1 ? 3 : 2)} + ${fmt(p.R)}) Ω = ${V(b.I * (b.Ri + p.R), 2)}. Das ist U_0.`, () => tab20(p, 2)],
      [`d) Batterie ${p.tausch ? 'A' : 'B'} hat den viel grösseren Innenwiderstand. Sie ist alt. e) Das sieht man nur, wenn Strom fliesst.`, hebe(() => tab20(p, 2), p.tausch ? 'A' : 'B')],
    ], { alltag: 'Eine alte Taschenlampe: Die Batterie misst noch fast volle Spannung, aber die Lampe glimmt nur.', test: 'Batterie immer unter Last prüfen. R_i = (U_0 − U) : I.' });
  },
  al21: (p: Al21) => {
    const a = netz(p.U, p.Im, p.Ra), b = netz(p.U, p.Im, p.Rb), g = (n: number) => () => begrenzung(p.U, p.Im, [{ x: a.I, y: a.U, n: 'a', links: true }, { x: b.I, y: b.U, n: 'b' }].slice(0, n), [{ R: p.Ra, n: O(p.Ra) }, { R: p.Rb, n: O(p.Rb) }].slice(0, n));
    return E([
      [gegGes(`${l('U = ' + V(p.U))}, Grenze ${m(A(p.Im))}, R = ${O(p.Ra)} und ${O(p.Rb)}`, `${m('I')} bei ${O(p.Ra)}, ${l('U')} bei ${O(p.Rb)}, kleinstes R`), g(0)],
      ['Lies die Kennlinie. Waagrecht: Die Spannung ist fest, der Strom richtet sich nach der Last. Senkrecht: Der Strom ist fest, die Spannung gibt nach.', g(0)],
      [`a) ${V(p.U)} : ${O(p.Ra)} = ${m(A(a.I, 3))}. Das liegt unter ${A(p.Im)}. Der Punkt liegt auf dem waagrechten Teil.`, mitZeilen(g(1), [`I = ${V(p.U)} : ${O(p.Ra)} = ${A(a.I, 3)}`], { resultat: true })],
      [`b) ${V(p.U)} : ${O(p.Rb)} wären ${A(p.U / p.Rb, 2)}. Mehr als erlaubt. Das Gerät hält den Strom bei ${m(A(p.Im))} fest.`, mitZeilen(g(1), [`${A(p.U / p.Rb, 2)} > ${A(p.Im)}: Begrenzung`])],
      [`Also gilt ${l('U')} = ${A(p.Im)} · ${O(p.Rb)} = ${l(V(b.U))}. Der Punkt liegt auf dem senkrechten Teil.`, mitZeilen(g(2), [`U = ${A(p.Im)} · ${O(p.Rb)} = ${V(b.U)}`], { resultat: true })],
      [`c) Die Ecke ist die Grenze: volle Spannung und voller Strom. R = ${V(p.U)} : ${A(p.Im)} = ${O(p.U / p.Im)}. Kontrolle: ${O(p.Ra)} ist grösser, ${O(p.Rb)} ist kleiner.`, mitZeilen(g(2), [`R = ${V(p.U)} : ${A(p.Im)} = ${O(p.U / p.Im)}`], { resultat: true })],
      [`d) Kurzschluss heisst R fast 0 Ω. Der Punkt rutscht ganz nach unten: ${A(p.Im)} und fast 0 V. Die Schaltung ist geschützt.`, () => begrenzung(p.U, p.Im, [{ x: p.Im, y: 0, n: 'd' }])],
    ], { lesen: ['Blau: Kennlinie des Netzgeräts.', 'Grau: Widerstandsgerade. Je kleiner R, desto flacher ist sie hier.', 'Der Schnittpunkt ist der Arbeitspunkt.'], falle: 'Glauben, das Netzgerät «drücke» den eingestellten Strom immer hinein. Es ist nur die Obergrenze.' });
  },
  al22: (p: Al22) => E([
    ['Links kommen 230 V Wechselspannung hinein, rechts kommt eine einstellbare Gleichspannung heraus. Folge zuerst dem oberen Weg von links nach rechts.', () => netzgeraet()],
    ['Block 1: zwei Kreise, das ist ein Transformator. Er macht die Wechselspannung kleiner. Block 2 hat ~ und −: Gleichrichter.', () => netzgeraet({ namen: [BLOCK[0], BLOCK[1], '3', '4'], hebe: 1 })],
    ['Block 3 hat zweimal −: Gleichspannung hinein, Gleichspannung heraus. Er stellt die Höhe ein: Spannungsumsetzer.', () => netzgeraet({ namen: [BLOCK[0], BLOCK[1], BLOCK[2], '4'], hebe: 2 })],
    ['Block 4 bekommt zwei Werte: am − die gemessene Spannung, am + den Sollwert. Er vergleicht und wirkt mit einem Pfeil auf Block 3.', () => netzgeraet({ namen: BLOCK, hebe: 3 })],
    ['c) Mehr Last: U sinkt kurz. Istwert kleiner als Sollwert. Block 4 steuert Block 3 höher, bis beide wieder gleich sind.', hebe(() => netzgeraet({ namen: BLOCK, hebe: 2 }), 'Sollwert', 'U')],
    p.bruch
      ? ['d) Die Rückleitung ist gebrochen. Block 4 sieht 0 V, also immer «zu klein». Er steuert Block 3 bis zum Anschlag hoch. U steigt zum grössten Wert.', () => netzgeraet({ namen: BLOCK, bruch: true })]
      : ['d) Sollwert höher: Jetzt ist der Istwert zu klein. Block 3 wird höher gesteuert, bis U den neuen Sollwert erreicht. Dann ist wieder Ruhe.', hebe(() => netzgeraet({ namen: BLOCK, hebe: 3 }), 'Sollwert')],
  ], { lesen: ['~: Wechselspannung. −: Gleichspannung.', 'Pfeile: Dorthin geht ein Signal.', 'Orange: Name oder Nummer des Blocks.'], alltag: 'Wie der Tempomat im Auto: Am Berg wird das Auto langsamer, die Regelung gibt mehr Gas.', falle: 'Den Vergleicher für einen Teil des Stromwegs halten. Er liefert nur ein Signal.', test: 'Regeln heisst: messen, vergleichen, nachstellen. Ohne Rückmeldung keine Regelung.' }),
  al23: (p: Al23) => {
    const x = al23(p), U0 = V(p.U0), Ri = O(x.Ri);
    return E([
      [gegGes(`ohne Last ${l(U0)}, bei ${m(A(p.IN))} noch ${l(V(p.UN))}, Gerät braucht ${m(A(x.I, 3))}`, 'R_i, Spannung am Gerät, Wärmeleistung'), () => ersatzquelleBild({ U0, Ri: '?', U: 'U', I: 'I' })],
      [`Die aufgedruckten ${V(p.UN)} gelten nur beim Nennstrom. Ohne Strom siehst du die ganze Quellenspannung ${l(U0)}.`, () => ersatzquelleBild({ U0, Ri: '?', U: U0, I: '0 A', last: 'offen' })],
      [`a) Beim Nennstrom gehen ${fmt(p.U0)} − ${fmt(p.UN)} = ${V(p.U0 - p.UN)} an R_i verloren. R_i = ${V(p.U0 - p.UN)} : ${A(p.IN)} = ${Ri}.`, mitZeilen(() => ersatzquelleBild({ U0, Ri, U: V(p.UN), I: A(p.IN), Ui: V(p.U0 - p.UN), last: 'Last' }), [`R_i = ${V(p.U0 - p.UN)} : ${A(p.IN)} = ${Ri}`], { resultat: true })],
      [`b) Das Gerät zieht nur ${m(A(x.I, 3))}. An R_i gehen ${A(x.I, 3)} · ${Ri} = ${V(x.I * x.Ri, 2)} verloren. ${l('U')} = ${fmt(p.U0)} − ${fmt(x.I * x.Ri)} = ${l(V(x.U, 2))}.`, mitZeilen(() => ersatzquelleBild({ U0, Ri, U: V(x.U, 2), I: A(x.I, 3), Ui: V(x.I * x.Ri, 2) }), [`U = ${U0} − ${V(x.I * x.Ri, 2)} = ${V(x.U, 2)}`], { resultat: true })],
      [`c) Beim Nennstrom: P_i = (${A(p.IN)})² · ${Ri} = ${fmt(x.Pv, 2)} W. Kontrolle: ${V(p.U0 - p.UN)} · ${A(p.IN)} = ${fmt(x.Pv, 2)} W.`, mitZeilen(() => ersatzquelleBild({ U0, Ri, U: V(p.UN), I: A(p.IN), Ui: V(p.U0 - p.UN), last: 'Last' }), [`P_i = ${fmt(p.IN)}² · ${fmt(x.Ri)} = ${fmt(x.Pv, 2)} W`], { resultat: true })],
      [`d) Erlaubt sind ${V(p.Uz)}, es liegen ${V(x.U, 2)} an. Das ist zu viel. Du brauchst ein geregeltes Netzteil.`, hebe(() => ersatzquelleBild({ U0, Ri, U: V(x.U, 2), I: A(x.I, 3), Ui: V(x.I * x.Ri, 2) }), V(x.U, 2))],
    ], { falle: 'Die Spannung auf dem Schild für jeden Strom einsetzen.', alltag: 'Mehrere Duschen an einer dünnen Leitung: Läuft nur eine, ist der Druck hoch. Laufen alle, sinkt er.' });
  },
};
