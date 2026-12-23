// Eigene Bild-Erklärungen zum Kapitel «Messprotokoll und Kennlinien» (pk1–pk24). Regeln: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { C, el } from '../../../core/draw/svg';
import { schaltplanLoesung } from '../../../core/ui/schaltplan';
import { eq } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { ringe } from '../grundgroessen/bilder';
import * as A from './aufgaben';
import * as M from './aufgaben-messen';
import * as B from './bilder';
import * as R from './rechnen';

const rz = (b: Bild, ...z: string[]) => mitZeilen(b, z, { resultat: true });
/** Schaltplan mit den ersten n Leitungen der Lösung. */
const bis = (a: typeof M.plan11, n: number): Bild => () => schaltplanLoesung({ ...a, soll: a.soll.slice(0, n), warum: a.warum!.slice(0, n) });
const kreis = (b: Bild, x: number, y: number, r = 34): Bild => dazu(b, (s) => s.append(el('circle', { cx: x, cy: y, r, fill: 'none', stroke: C.V, 'stroke-width': 4 })));

export const SCHRITTE: SchrittMap = {
  pk1: (p: A.P1) => { const [a, b] = p.leer; return E([
    ['Ein Messprotokoll beantwortet der Reihe nach: Was will ich wissen? Woran messe ich? Wie ist es verdrahtet? Womit messe ich? Was kam heraus? Was ist aufgefallen?', () => B.protokoll({ leer: p.leer })],
    [`Lies den Text in Feld A. Er passt zu <b>${B.FELDER[a]}</b>.`, () => B.protokoll({ leer: p.leer, hervor: a })],
    [`Lies den Text in Feld B. Er passt zu <b>${B.FELDER[b]}</b>.`, () => B.protokoll({ leer: p.leer, hervor: b })],
    ['Die Seriennummer zeigt genau, welches Gerät gemessen hat. Zeigt es später falsch an, weiss man, welche Messungen man wiederholen muss.', () => B.protokoll({ leer: p.leer, loesung: true, hervor: 3 })],
    ['Unterschrieben wird <b>nach der Messung</b>. Du bestätigst damit die Werte. Vorher gibt es noch keine.', () => B.protokoll({ leer: p.leer, loesung: true })],
  ]); },

  pk2: (p: A.P2) => { const I = R.iMax(p.P, p.R), U = R.uMax(p.P, p.R), s = R.letzteStufe(U, 3), b: Bild = () => B.messung({ last: 'R', quelle: '0–30 V', name: `${p.R} Ω` }); return E([
    [gegGes(`R = ${p.R} Ω, P = ${p.P} W, Stufen von 3 V`, 'I_max, U_max, letzte Stufe'), b],
    ['Der Widerstand wird durch P = I² · R warm. Mehr als die aufgedruckte Leistung hält er nicht aus. Stelle nach dem Strom um: I = √(P : R).', mitZeilen(b, ['P = I² · R', 'I_max = √(P : R)'])],
    [`Einsetzen: ${eq(`I_max = √(${p.P} W : ${p.R} Ω) = ${fmt(I, 3)} A = ${fmt(I * 1000, 0)} mA`)}`, rz(b, 'I_max = √(P : R)', `I_max = ${fmt(I * 1000, 0)} mA`)],
    [`Gleich für die Spannung. Aus P = U² : R wird ${eq(`U_max = √(P · R) = √(${p.P} W · ${p.R} Ω) = ${fmt(U, 1)} V`)}`, rz(b, 'U_max = √(P · R)', `U_max = ${fmt(U, 1)} V`)],
    [`Stufen: 3, 6, 9 … V. Die letzte erlaubte Stufe ist <b>${s} V</b>. Bei ${s + 3} V wäre die Grenze überschritten.`, rz(b, `${s} V < ${fmt(U, 1)} V < ${s + 3} V`, `Letzte Stufe: ${s} V`)],
    [`Kontrolle: ${fmt(U, 1)} V · ${fmt(I, 3)} A gibt wieder etwa ${p.P} W. Passt.`, b],
  ]); },

  pk3: (p: A.P3) => { const Z = A.werte3(p), z = Z[p.x], g = Z[p.x === 1 ? 0 : 1], u = (z.U / p.R) * 1000; return E([
    [gegGes('sechs Messpunkte U und I', 'falsche Zeile, R, richtiger Strom'), () => A.tab3(p)],
    ['Ein Widerstand hat immer gleich viel Ohm. Also muss U : I in jeder Zeile fast gleich sein. Häng eine dritte Spalte an und rechne sie aus.', () => A.tab3(p, { r: true })],
    [`Eine Zeile fällt auf: Bei <b>${z.U} V</b> kommt ${fmt((z.U / z.I) * 1000, 0)} Ω heraus. Dort liegt der Fehler.`, () => A.tab3(p, { r: true, hervor: p.x })],
    [`Alle anderen Zeilen geben etwa ${p.R} Ω. Zum Beispiel: ${eq(`${g.U} V : ${fmt(g.I / 1000, 4)} A ≈ ${p.R} Ω`)}`, rz(() => A.tab3(p, { r: true, hervor: p.x }), 'R = U : I', `R ≈ ${p.R} Ω`)],
    [`Richtiger Strom in dieser Zeile: ${eq(`I = ${z.U} V : ${p.R} Ω = ${fmt(u, 1)} mA`)}. In der Tabelle steht ${fmt(z.I, 1)} mA. Miss den Punkt nochmals.`, rz(() => A.tab3(p, { r: true, hervor: p.x }), 'I = U : R', `I = ${fmt(u, 1)} mA`)],
  ]); },

  pk4: (p: A.P4) => { const I = p.I / 1000, P = p.U * I, b: Bild = () => B.messung({ last: 'R', name: 'R = ?', quelle: 'U', U: `${fmt(p.U, 1)} V`, I: `${p.I} mA` }); return E([
    [gegGes(`U_max = ${fmt(p.U, 1)} V, I_max = ${p.I} mA`, 'P, R und P bei doppelter Spannung'), b],
    [`Zuerst die Einheit: ${p.I} mA : 1000 = ${fmt(I, 3)} A.`, mitZeilen(b, [`I = ${p.I} mA = ${fmt(I, 3)} A`])],
    [`Beide Werte gehören zum gleichen Punkt, der Grenze. ${eq(`P = U · I = ${fmt(p.U, 1)} V · ${fmt(I, 3)} A = ${fmt(P)} W`)}`, rz(b, 'P = U · I', `P = ${fmt(P)} W`)],
    [`Der Widerstand: ${eq(`R = U : I = ${fmt(p.U, 1)} V : ${fmt(I, 3)} A = ${fmt(p.U / I, 0)} Ω`)}`, rz(b, 'R = U : I', `R = ${fmt(p.U / I, 0)} Ω`)],
    [`Doppelte Spannung treibt doppelten Strom. Die Leistung wird 2 · 2 = 4-mal so gross: ${eq(`4 · ${fmt(P)} W = ${fmt(4 * P, 1)} W`)}. Der Widerstand verbrennt.`, rz(b, 'P = (2 · U) · (2 · I) = 4 · U · I', `P = ${fmt(4 * P, 1)} W`)],
  ]); },

  pk5: (p: A.P5) => { const i1 = 30 / p.rs[1], i2 = 30 / p.rs[2]; return E([
    [gegGes('drei Kennlinien im gleichen Diagramm', `kleinster R, R von ${p.n[1]}, Strom durch ${p.n[2]} bei 45 V`), () => A.g5(p)],
    [`Bei gleicher Spannung hat <b>Gerade ${p.n[0]}</b> den grössten Strom. Viel Strom heisst kleiner Widerstand. Steil = klein, flach = gross.`, () => A.g5(p, { hervor: 0 })],
    [`Für ${p.n[1]} liest du am Ende ab: bei 30 V etwa ${fmt(i1 * 1000, 0)} mA.`, () => A.g5(p, { hervor: 1, punkt: { u: 30, k: 1 } })],
    [`${eq(`R = U : I = 30 V : ${fmt(i1, 3)} A ≈ ${p.rs[1]} Ω`)}`, rz(() => A.g5(p, { hervor: 1, punkt: { u: 30, k: 1 } }), 'R = U : I', `R ≈ ${p.rs[1]} Ω`)],
    [`${p.n[2]} hat bei 30 V etwa ${fmt(i2 * 1000, 1)} mA. 45 V sind 1,5-mal so viel. Bei einer Geraden wächst der Strom gleich mit: ${eq(`I = 1,5 · ${fmt(i2 * 1000, 1)} mA = ${fmt(1500 * i2, 0)} mA`)}`, rz(() => A.g5(p, { hervor: 2, punkt: { u: 30, k: 2 } }), 'I = I(30 V) · 45 : 30', `I = ${fmt(1500 * i2, 0)} mA`)],
  ]); },

  pk6: (p: A.P6) => { const n = (b: B.Bauteil) => 'ABC'[p.a.indexOf(b)], h = (b: B.Bauteil): Bild => () => B.dreiKennlinien(p.a, { hervor: p.a.indexOf(b) }); return E([
    ['Eine Kennlinie zeigt zu jeder Spannung den Strom. Ihre Form verrät das Bauteil.', () => B.dreiKennlinien(p.a)],
    [`<b>Bild ${n('widerstand')}</b> ist eine Gerade ab dem Nullpunkt. Doppelte Spannung gibt doppelten Strom. Das ist der Widerstand.`, h('widerstand')],
    [`<b>Bild ${n('diode')}</b>: lange fast kein Strom, dann geht es steil hinauf. Eine Diode leitet erst ab etwa 0,7 V.`, h('diode')],
    [`<b>Bild ${n('lampe')}</b> wird immer flacher. Das ist die Glühlampe.`, h('lampe')],
    ['Warum flacher? Der Faden wird heiss. Heisses Metall leitet schlechter. Der Widerstand der Lampe <b>wird grösser</b>.', () => B.dreiKennlinien(p.a, { namen: true })],
  ]); },

  pk7: (p: A.P7) => { const i = A.iBei(p, p.u1), a = { u: p.u1, i, n: '1' }, b = { u: p.UN, i: p.IN, n: '2', links: true }, r1 = (p.u1 / i) * 1000, r2 = (p.UN / p.IN) * 1000; return E([
    [gegGes('Kennlinie einer Glühlampe', `R bei ${p.u1} V, R bei ${p.UN} V, Leistung P`), () => B.lampenKennlinie(p)],
    [`Punkt 1: bei ${p.u1} V hinauf zur Kurve, dann nach links. Abgelesen: etwa ${fmt(i)} mA.`, () => B.lampenKennlinie(p, { punkte: [a] })],
    [`a) ${eq(`R = ${p.u1} V : ${fmt(i / 1000, 4)} A = ${fmt(r1, 0)} Ω`)}`, rz(() => B.lampenKennlinie(p, { punkte: [a] }), 'R = U : I', `R = ${fmt(r1, 0)} Ω`)],
    [`b) Punkt 2: bei ${p.UN} V sind es etwa ${fmt(p.IN, 1)} mA. ${eq(`R = ${p.UN} V : ${fmt(p.IN / 1000, 4)} A = ${fmt(r2, 0)} Ω`)}`, rz(() => B.lampenKennlinie(p, { punkte: [a, b] }), 'R = U : I', `R = ${fmt(r2, 0)} Ω`)],
    [`c) ${eq(`P = ${p.UN} V · ${fmt(p.IN / 1000, 4)} A = ${fmt((p.UN * p.IN) / 1000)} W`)}`, rz(() => B.lampenKennlinie(p, { punkte: [b] }), 'P = U · I', `P = ${fmt((p.UN * p.IN) / 1000)} W`)],
    ['d) Violett: So wäre es, wenn der Widerstand gleich bliebe wie bei Punkt 1. In Wirklichkeit wird der Glühfaden heiss und leitet schlechter. Die Kurve biegt ab.', () => { const e = Math.min(p.UN, (p.y[1] / i) * p.u1 * 0.98); return B.lampenKennlinie(p, { punkte: [{ ...a, links: true }, b], r: { R: r1, bis: e } }); }],
  ]); },

  pk8: () => E([
    ['Prüfe ein Diagramm immer in der gleichen Reihenfolge: Achsen, Teilung, Kurve.', () => B.fehlerDiagramm()],
    ['Achsen: Unten steht «U in V». Links steht nur «I». Die <b>Einheit fehlt</b>. Niemand weiss, ob es A oder mA sind.', () => B.fehlerDiagramm(false, 'einheit')],
    ['Teilung: 0, 2, 4, <b>5</b>, 8, 10. Die Kästchen sind gleich breit, die Zahlen springen aber verschieden. Hier gehört die 6 hin. Den Messpunkt darüber liest man sonst bei der falschen Spannung ab.', () => B.fehlerDiagramm(false, 'teilung')],
    ['Kurve: Punkt mit Punkt verbunden gibt ein Zickzack. Damit zeichnest du auch die kleinen Messabweichungen mit.', () => B.fehlerDiagramm(false, 'zickzack')],
    ['Richtig: Die Kurve läuft ruhig zwischen den Punkten durch. Einige Punkte liegen knapp darüber, andere knapp darunter. Das ist die Ausgleichskurve.', () => B.fehlerDiagramm(true)],
  ]),

  pk9: (p: A.P9) => { const u = p.U / 2, i = A.iBei(p, u), P = (u * i) / 1000, PN = (p.UN * p.IN) / 1000, k: Bild = () => B.lampenKennlinie(p, { punkte: [{ u, i }] }); return E([
    [gegGes(`Kennlinie einer Lampe, zwei gleiche Lampen in Reihe an ${p.U} V`, 'U pro Lampe, I, P, Anteil in %'), () => B.lampenKennlinie(p)],
    [`a) In Reihe teilt sich die Spannung auf. Bei zwei gleichen Lampen bekommt jede die Hälfte: ${p.U} V : 2 = ${fmt(u)} V.`, mitZeilen(() => B.lampenKennlinie(p), [`U_1 = ${p.U} V : 2 = ${fmt(u)} V`])],
    [`b) Der Strom ist nicht einfach halb so gross. Geh bei ${fmt(u)} V zur Kurve: Es fliessen etwa ${fmt(i, 1)} mA.`, k],
    [`c) ${eq(`P_1 = ${fmt(u)} V · ${fmt(i / 1000, 4)} A = ${fmt(P)} W`)}`, rz(k, 'P_1 = U_1 · I', `P_1 = ${fmt(P)} W`)],
    [`d) Normal hat eine Lampe ${p.UN} V · ${fmt(p.IN / 1000, 4)} A = ${fmt(PN)} W. Anteil: ${eq(`${fmt(P)} : ${fmt(PN)} · 100 % = ${fmt((P / PN) * 100, 0)} %`)}`, rz(k, 'Anteil = P_1 : P_N · 100 %', `Anteil = ${fmt((P / PN) * 100, 0)} %`)],
    ['Kontrolle: Bei einem festen Widerstand wären es genau 25 %. Die Lampe ist aber kälter, ihr Widerstand kleiner. Darum ist es mehr als 25 %.', k],
  ]); },

  pk10: (p: A.P10) => { const w = A.w10(p, 5); return E([
    [gegGes('Messreihe Temperatur über der Zeit', 'Diagramm, ϑ bei 5 min, weiterer Verlauf'), () => A.tab10(p)],
    ['a) Was du vorgibst, kommt nach unten: <b>die Zeit t</b>. Was du misst, kommt nach links: die Temperatur ϑ. Schreib Formelzeichen und Einheit an jede Achse.', () => B.erwaermung([], [[0, p.t0]], { ymax: Math.ceil((p.t0 + p.d) / 10) * 10 + 10, xmax: 14, ohneKurve: true })],
    ['Trag die Messpunkte ein. Achtung: Ab 4 min wurde nur noch alle 2 min gemessen. Lass auf der Achse den richtigen Abstand.', () => A.bild10(p, { ohneKurve: true })],
    ['Zieh eine ruhige Ausgleichskurve. Zuerst steigt sie schnell, dann immer langsamer.', () => A.bild10(p)],
    [`b) Bei 5 min hinauf zur Kurve und nach links: etwa ${fmt(w, 1)} °C.`, () => A.bild10(p, { punkt: true })],
    [`c) Violett: Die Kurve <b>wird flacher und nähert sich einer Endtemperatur</b> von etwa ${p.t0 + p.d} °C. Dann gibt der Widerstand gleich viel Wärme ab, wie der Strom erzeugt.`, () => A.bild10(p, { punkt: true, ende: true })],
  ]); },

  pk11: () => E([
    ['Zwei Regeln reichen: Strommesser in Reihe, Spannungsmesser parallel.', () => M.plan11.basis()],
    ['Beginne am Pluspol. Der Strom geht in die Buchse mA von –PG1 hinein.', bis(M.plan11, 1)],
    ['Aus der Buchse COM kommt er wieder heraus und geht zu R_x.', bis(M.plan11, 2)],
    ['Von R_x geht es zurück zum Minuspol. Jetzt ist der Stromkreis geschlossen.', () => schaltplanLoesung({ ...M.plan11, soll: [0, 1, 4].map((i) => M.plan11.soll[i]), warum: [0, 1, 4].map((i) => M.plan11.warum![i]) })],
    ['Zuletzt kommt –PG2 direkt oben und unten an R_x. Beide Geräte zeigen positiv, weil Plus an mA und an V liegt.', bis(M.plan11, 5)],
    ['b) Liegt der Strommesser parallel, ist er fast ein Kurzschluss (orange). Der Strom geht an R_x vorbei: <b>Es fliesst ein sehr grosser Strom durch das Messgerät.</b> Die Sicherung im Gerät brennt durch.', () => B.amParallel()],
  ]),

  pk12: (p: M.P12) => { const r = (p.U / p.I) * 1000, a = R.abw(r, p.R), b: Bild = () => B.messung({ last: 'R', quelle: '12 V', U: `${fmt(p.U)} V`, I: `${fmt(p.I, 1)} mA` }), gut = Math.abs(a) <= 5; return E([
    [gegGes(`U = ${fmt(p.U)} V, I = ${fmt(p.I, 1)} mA, Aufdruck ${M.ohm(p.R)} ± 5 %`, 'R_x, Abweichung, Urteil'), b],
    [`Einheit: ${fmt(p.I, 1)} mA = ${fmt(p.I / 1000, 4)} A.`, mitZeilen(b, [`I = ${fmt(p.I / 1000, 4)} A`])],
    [`a) ${eq(`R_x = U : I = ${fmt(p.U)} V : ${fmt(p.I / 1000, 4)} A = ${fmt(r)} Ω`)}`, rz(b, 'R_x = U : I', `R_x = ${fmt(r)} Ω`)],
    [`b) Unterschied zum Aufdruck: ${fmt(Math.abs(r - p.R))} Ω. In Prozent vom Aufdruck: ${eq(`${fmt(Math.abs(r - p.R))} : ${fmt(p.R)} · 100 % = ${fmt(Math.abs(a))} %`)}`, rz(b, '(R_x − R) : R · 100 %', `Abweichung: ${a < 0 ? '−' : '+'}${fmt(Math.abs(a))} %`)],
    [`c) Erlaubt sind 5 %. Der Widerstand liegt <b>${gut ? 'innerhalb der Toleranz' : 'ausserhalb der Toleranz'}</b>.`, rz(b, `${fmt(Math.abs(a))} % ${gut ? '<' : '>'} 5 %`, gut ? 'in Ordnung' : 'nicht in Ordnung')],
    ['d) Bei 0,1 mA hat die Anzeige nur eine Ziffer. Der echte Strom liegt irgendwo zwischen 0,05 und 0,15 mA. <b>Stark gerundet</b> heisst: R wird sehr ungenau. Nimm dann das Ohmmeter.', kreis(b, 210, 90, 29)],
  ]); },

  pk13: (p: M.P13) => { const r = M.r13(p); return E([
    [gegGes(`U = ${fmt(p.U)} V, Vollausschlag ${fmt(p.I0)} mA, Strom mit R_x: ${fmt(r.I, 3)} mA`, 'R_V, R_x'), () => M.b13(p)],
    ['Zuerst hältst du die Messspitzen zusammen. R_x ist 0 Ω, im Kreis liegt nur noch R_V. Der Zeiger soll ganz rechts stehen.', () => M.b13(p, { kurz: true, skala: 1, I: `I = ${fmt(p.I0)} mA` })],
    [`a) ${eq(`R_V = U : I_0 = ${fmt(p.U)} V : ${fmt(p.I0 / 1000, 4)} A = ${fmt(r.Rv, 0)} Ω`)}`, rz(() => M.b13(p, { kurz: true, skala: undefined, I: `I = ${fmt(p.I0)} mA` }), 'R_V = U : I_0', `R_V = ${fmt(r.Rv, 0)} Ω`)],
    [`b) Mit R_x fliesst weniger Strom. Der ganze Kreis hat ${eq(`R_ges = ${fmt(p.U)} V : ${fmt(r.I / 1000, 6)} A = ${fmt(r.Rv + r.Rx, 0)} Ω`)}`, mitZeilen(() => M.b13(p, { skala: undefined, Rv: `R_V = ${M.ohm(r.Rv)}` }), ['R_ges = U : I', `R_ges = ${fmt(r.Rv + r.Rx, 0)} Ω`])],
    [`Davon gehört R_V zum Gerät. Es bleibt ${eq(`R_x = ${fmt(r.Rv + r.Rx, 0)} Ω − ${fmt(r.Rv, 0)} Ω = ${fmt(r.Rx, 0)} Ω`)}`, rz(() => M.b13(p, { skala: undefined, Rv: `R_V = ${M.ohm(r.Rv)}` }), 'R_x = R_ges − R_V', `R_x = ${fmt(r.Rx, 0)} Ω`)],
    ['c) Bei 0 Ω fliesst am meisten Strom. 0 Ω steht also <b>ganz rechts, beim Vollausschlag</b>. Offene Spitzen: kein Strom, der Zeiger bleibt links bei ∞.', () => M.b13(p, { zahlen: true, Rv: `R_V = ${M.ohm(r.Rv)}`, Rx: M.ohm(r.Rx) })],
  ]); },

  pk14: (p: M.P14) => { const g = R.parallel(p.Rx, p.RH), a = -R.abw(g, p.Rx); return E([
    [gegGes(`R_x = ${p.Rx} kΩ, Körper R_K = ${p.RH} kΩ`, 'Anzeige und Abweichung'), () => M.b14(p)],
    ['Das Ohmmeter schickt einen kleinen Strom von Spitze zu Spitze. Er hat jetzt zwei Wege: durch R_x und durch deinen Körper. Das ist eine Parallelschaltung.', () => M.b14(p, { schema: true })],
    [`a) ${eq(`R = ${p.Rx} · ${p.RH} : (${p.Rx} + ${p.RH}) kΩ = ${fmt(g, 1)} kΩ`)}`, rz(() => M.b14(p, { schema: true, anzeige: `${fmt(g, 1)} kΩ` }), 'R = R_x · R_K : (R_x + R_K)', `R = ${fmt(g, 1)} kΩ`)],
    [`b) Es fehlen ${fmt(p.Rx - g, 1)} kΩ. ${eq(`${fmt(p.Rx - g, 1)} : ${p.Rx} · 100 % = ${fmt(a, 1)} %`)}`, rz(() => M.b14(p, { anzeige: `${fmt(g, 1)} kΩ` }), '(R_x − R) : R_x · 100 %', `${fmt(a, 1)} % zu klein`)],
    ['c) Bei 100 Ω geht fast der ganze Strom durch den Widerstand. Dein Körper stört <b>fast gar nicht</b>. Bei grossen Widerständen stört er stark.', () => M.b14({ ...p }, { anzeige: '100 Ω', Rx: '100 Ω', schema: true })],
    ['Richtig: Nur die isolierten Griffe halten. Den Widerstand in Klemmen legen oder auf den Tisch.', () => M.b14(p, { anzeige: `${p.Rx} kΩ`, ohneHand: true })],
  ]); },

  pk15: (p: M.P15) => { const g = R.parallel(p.R1, p.R2); return E([
    [gegGes(`R_1 = ${M.ohm(p.R1)}, R_2 = ${M.ohm(p.R2)}, Schaltung an ${p.U} V`, 'Fehler, Anzeige, Abhilfe'), () => M.b15(p)],
    ['a) <b>Die Schaltung steht unter Spannung.</b> Das Ohmmeter hat eine eigene Batterie. Eine fremde Spannung verfälscht die Anzeige und kann das Gerät zerstören.', hebe(() => M.b15(p), 'G', `${p.U} V`)],
    ['Quelle ab. Schau nochmals: Der Messstrom kommt auch über R_2 von einer Spitze zur anderen (orange).', () => M.b15(p, { aus: true, weg: true })],
    [`b) Zwei Wege heisst parallel: ${eq(`R = ${p.R1} · ${p.R2} : (${p.R1} + ${p.R2}) Ω = ${fmt(g, 0)} Ω`)}`, rz(() => M.b15(p, { aus: true, weg: true, anzeige: `${fmt(g, 0)} Ω` }), 'R = R_1 · R_2 : (R_1 + R_2)', `R = ${fmt(g, 0)} Ω`)],
    ['c) <b>R_1 auf einer Seite lösen.</b> Der Weg über R_2 ist unterbrochen. Jetzt zeigt das Ohmmeter nur noch R_1.', () => M.b15(p, { aus: true, geloest: true, anzeige: M.ohm(p.R1) })],
  ]); },

  pk16: (p: M.P16) => { const r = M.r16(p), b: Bild = () => ringe(r.ring), g = r.d <= 5; return E([
    [gegGes(`Farbringe ${r.ring.join(', ')}, Messwert ${M.ohm(r.M)}`, 'Aufdruck, Abweichung, Entscheid'), b],
    [`Gold liegt rechts. Ring 1 und 2: ${r.ring[0]} = ${p.a}, ${r.ring[1]} = ${p.b}. Das gibt ${10 * p.a + p.b}.`, () => ringe(r.ring, { stufe: 2, deute: [String(p.a), String(p.b), `${p.n} Nullen`, '± 5 %'] })],
    [`Ring 3 heisst «Anzahl Nullen»: ${r.ring[2]} = ${p.n}. a) ${eq(`R = ${fmt(r.N, 0)} Ω`)}`, rz(b, `${10 * p.a + p.b} · 10^${p.n} Ω`.replace(/\^(\d)/, (_, x) => '⁰¹²³⁴'[+x]), `R = ${fmt(r.N, 0)} Ω`)],
    [`b) Unterschied: ${fmt(Math.abs(r.M - r.N), 1)} Ω. ${eq(`${fmt(Math.abs(r.M - r.N), 1)} : ${fmt(r.N, 0)} · 100 % = ${fmt(r.d, 1)} %`)}`, rz(b, '(R_mess − R) : R · 100 %', `Abweichung: ${r.M < r.N ? '−' : '+'}${fmt(r.d, 1)} %`)],
    [`c) Gold erlaubt ± 5 %. ${fmt(r.d, 1)} % ist ${g ? 'weniger. Du kannst ihn <b>verwenden</b>.' : 'mehr. Du musst ihn <b>aussortieren</b>.'}`, rz(b, `${fmt(r.d, 1)} % ${g ? '<' : '>'} 5 %`, g ? 'verwenden' : 'aussortieren')],
  ]); },

  pk17: (p: M.P17) => { const r = M.r17(p), k = p.I < 15 ? 1 : p.I > 30 ? 2 : 0; return E([
    [gegGes(`U = ${p.U} V, R_1 = ${p.R1} Ω, R_2 = 0 bis ${p.R2} Ω, Auslösung bei ${p.I} mA`, 'kleinster und grösster Strom, R_2, Urteil'), () => M.b17(p)],
    ['Der Strom geht vom Transformator durch den RCD, durch R_2 und R_1 und am RCD vorbei zurück. Der RCD sieht nur den Hinweg. Für ihn fehlt der Rückstrom: Das ist der künstliche Fehlerstrom.', () => M.b17(p, { weg: true })],
    [`a) Ganz eingestellt liegen beide in Reihe: ${eq(`I = ${p.U} V : (${p.R1} + ${p.R2}) Ω = ${fmt(r.min)} mA`)}`, rz(() => M.b17(p, { weg: true, Rpoti: M.ohm(p.R2), I: `${fmt(r.min)} mA` }), 'I = U : (R_1 + R_2)', `I = ${fmt(r.min)} mA`)],
    [`b) Steht R_2 auf 0 Ω, begrenzt nur noch R_1: ${eq(`I = ${p.U} V : ${p.R1} Ω = ${fmt(r.max, 1)} mA`)}`, rz(() => M.b17(p, { weg: true, Rpoti: '0 Ω', I: `${fmt(r.max, 1)} mA` }), 'I = U : R_1', `I = ${fmt(r.max, 1)} mA`)],
    [`c) Bei ${p.I} mA: ganzer Widerstand ${fmt((p.U / p.I) * 1000, 0)} Ω, minus R_1: ${eq(`R_2 = ${fmt((p.U / p.I) * 1000, 0)} Ω − ${p.R1} Ω = ${fmt(r.poti, 0)} Ω`)}`, rz(() => M.b17(p, { weg: true, Rpoti: `${fmt(r.poti, 0)} Ω`, I: `${p.I} mA` }), 'R_2 = U : I − R_1', `R_2 = ${fmt(r.poti, 0)} Ω`)],
    [`d) Gut ist 15 bis 30 mA. ${p.I} mA: Der RCD <b>${['ist in Ordnung', 'löst zu früh aus', 'löst zu spät aus'][k]}</b>. Nach dem Auslösen sind seine Kontakte offen. Es fliesst kein Strom mehr.`, () => M.b17(p, { aus: true, Rpoti: `${fmt(r.poti, 0)} Ω`, I: '0 mA' })],
  ]); },

  pk18: (p: M.P18) => E([
    ['Im RCD steckt ein Ring. Alle Leiter, die durch den RCD gehen, laufen durch diesen Ring. Er merkt nur einen Unterschied zwischen hin und zurück.', () => M.b18(p)],
    [p.durch ? 'Fahr den Weg nach (grün): Hin über 1–2, zurück über N–N. Der Strom geht zweimal durch den Ring, einmal in jede Richtung.' : 'Fahr den Weg nach (grün): Hin über 1–2, zurück aussen herum. Der Strom geht nur einmal durch den Ring.', () => M.b18(p, { weg: true })],
    [p.durch ? `a) Unterschied: ${p.I} mA − ${p.I} mA = <b>0 mA</b>. b) <b>Nein</b>, der RCD löst nicht aus.` : `a) Unterschied: ${p.I} mA − 0 mA = <b>${p.I} mA</b>. b) <b>Ja</b>, das ist mehr als 30 mA.`, rz(() => M.b18(p, { weg: true }), 'Differenz = Hinstrom − Rückstrom', `Differenz = ${p.durch ? 0 : p.I} mA`)],
    ['c) Richtig läuft der Rückweg <b>am RCD vorbei, direkt zum Transformator</b>. So fehlt dem RCD der Rückstrom, wie bei einem echten Fehler über die Erde.', () => M.b18({ ...p, durch: false }, { weg: true })],
  ]),

  pk19: (p: M.P19) => { const P = (p.U * p.I) / 1000, a = R.abw(P, p.PN), b: Bild = () => M.b19(p); return E([
    [gegGes(`U = ${fmt(p.U, 1)} V, I = ${fmt(p.I)} mA, Angabe ${p.PN} W`, 'P, Abweichung'), b],
    [`Strom in Ampere: ${fmt(p.I)} mA = ${fmt(p.I / 1000, 4)} A.`, mitZeilen(b, [`I = ${fmt(p.I / 1000, 4)} A`])],
    [`a) ${eq(`P = ${fmt(p.U, 1)} V · ${fmt(p.I / 1000, 4)} A = ${fmt(P)} W`)}. Du misst zwei Grössen und rechnest die dritte: indirekt.`, rz(b, 'P = U · I', `P = ${fmt(P)} W`)],
    [`b) Unterschied zur Angabe: ${fmt(Math.abs(P - p.PN))} W. ${eq(`${fmt(Math.abs(P - p.PN))} : ${p.PN} · 100 % = ${fmt(Math.abs(a), 1)} %`)}`, rz(b, '(P − P_N) : P_N · 100 %', `Abweichung: ${a < 0 ? '−' : '+'}${fmt(Math.abs(a), 1)} %`)],
    ['c) Beim <b>Elektromotor</b> stimmt U · I nicht. Seine Spulen verschieben Strom und Spannung. Dort nimmst du ein Wattmeter.', () => B.messung({ last: 'motor', name: '–MA1', quelle: '230 V', ac: true, W: 'P' })],
  ]); },

  pk20: () => E([
    ['Im Wattmeter stecken zwei Messgeräte: ein Strommesser (1–3, dick) und ein Spannungsmesser (2–5, dünn).', () => M.plan20.basis()],
    ['Strompfad in Reihe: Von L1 in Klemme 1 hinein.', bis(M.plan20, 1)],
    ['Bei Klemme 3 kommt der Strom heraus und geht zum Verbraucher. Von dort zurück zu N.', () => schaltplanLoesung({ ...M.plan20, soll: [0, 2, 4].map((i) => M.plan20.soll[i]), warum: [0, 2, 4].map((i) => M.plan20.warum![i]) })],
    ['Spannungspfad parallel: Klemme 2 an L1, Klemme 5 an N. Jetzt misst er die Spannung am Verbraucher.', bis(M.plan20, 5)],
    ['b) Merke: <b>1–3 wie ein Strommesser, 2–5 wie ein Spannungsmesser.</b> Beide Eingänge (1 und 2) liegen an L1. Dann ist die Anzeige positiv.', kreis(kreis(bis(M.plan20, 5), 190, 170, 22), 250, 170, 22)],
  ]),

  pk21: (p: M.P21) => { const n = p.vI !== p.vU, P = p.U * p.I, t = p.vI && p.vU ? 'Beide Pfade' : p.vI ? 'Nur der Strompfad' : p.vU ? 'Nur der Spannungspfad' : 'Nichts'; return E([
    [gegGes(`U = ${p.U} V, I = ${fmt(p.I)} A, Heizwiderstand`, 'P, Vorzeichen, Fehler'), () => M.b21(p)],
    [`a) Heizwiderstand: ${eq(`P = U · I = ${p.U} V · ${fmt(p.I)} A = ${fmt(P, 0)} W`)}`, rz(() => M.b21(p), 'P = U · I', `P = ${fmt(P, 0)} W`)],
    [`Grün, der Strompfad: L1 kommt an Klemme ${p.vI ? '3 an. Das ist verdreht, also minus.' : '1 an. Das ist richtig, also plus.'}`, () => M.b21(p, { farbe: true })],
    [`Blau, der Spannungspfad: L1 kommt an Klemme ${p.vU ? '5 an. Das ist verdreht, also minus.' : '2 an. Das ist richtig, also plus.'}`, mitZeilen(() => M.b21(p, { farbe: true }), [`Strom ${p.vI ? '−' : '+'}, Spannung ${p.vU ? '−' : '+'}`])],
    [`b) Multiplizieren wie beim Rechnen: Die Anzeige ist <b>${n ? 'negativ' : 'positiv'}</b>. c) <b>${t}</b> ${p.vI && p.vU ? 'sind' : 'ist'} vertauscht.`, () => M.b21(p, { farbe: true, anzeige: `${n ? '−' : '+'}${fmt(P, 0)} W` })],
  ]); },

  pk22: (p: M.P22) => { const S = 230 * p.I, b: Bild = () => M.b22(p); return E([
    [gegGes(`U = 230 V, I = ${fmt(p.I)} A, Wattmeter ${p.P} W`, 'U · I, cos φ, Abweichung'), b],
    [`a) ${eq(`S = U · I = 230 V · ${fmt(p.I)} A = ${fmt(S, 0)} VA`)}. Die Einheit heisst VA, nicht W.`, rz(b, 'S = U · I', `S = ${fmt(S, 0)} VA`)],
    [`Das Wattmeter zeigt nur ${p.P} W. Beim Motor pendelt ein Teil der Energie zwischen Netz und Spule hin und her. Er leistet keine Arbeit.`, kreis(b, 455, 90, 29)],
    [`b) ${eq(`cos φ = P : S = ${p.P} W : ${fmt(S, 0)} VA = ${fmt(p.P / S, 2)}`)}`, rz(b, 'cos φ = P : S', `cos φ = ${fmt(p.P / S, 2)}`)],
    [`c) Zu viel sind ${fmt(S - p.P, 0)}. ${eq(`${fmt(S - p.P, 0)} : ${p.P} · 100 % = ${fmt(R.abw(S, p.P), 1)} %`)}`, rz(b, '(S − P) : P · 100 %', `${fmt(R.abw(S, p.P), 1)} % zu hoch`)],
    [`d) Lena hat <b>die Scheinleistung S</b> berechnet. Ins Protokoll gehört die Wirkleistung P = ${p.P} W.`, rz(b, 'S = U · I (Scheinleistung)', `P = ${p.P} W (Wirkleistung)`)],
  ]); },

  pk23: (p: M.P23) => { const I = 230 / p.R, P = 230 * I, n = `${p.R} Ω`, i = `I = ${fmt(I)} A`, q = `P_1 = ${fmt(P, 0)} W`; return E([
    [gegGes(`3 × ${n}, je an 230 V`, 'I, P_1, P_tot, P ohne R_3'), () => B.einWatt({ R: n })],
    [`a) Heizstab 1 liegt zwischen L1 und N, also an 230 V: ${eq(`I = 230 V : ${n} = ${fmt(I)} A`)}`, rz(() => B.einWatt({ R: n, I: i }), 'I = U : R', i)],
    [`b) Durch das Wattmeter fliesst genau dieser Strom. Es zeigt ${eq(`P_1 = 230 V · ${fmt(I)} A = ${fmt(P, 0)} W`)}`, rz(() => B.einWatt({ R: n, I: i, P1: q }), 'P_1 = U · I', q)],
    [`c) Alle drei Heizstäbe sind gleich: ${eq(`P_tot = 3 · ${fmt(P, 0)} W = ${fmt(3 * P, 0)} W`)}`, rz(() => B.einWatt({ R: n, I: i, P1: q, alle: `${fmt(P, 0)} W` }), 'P_tot = 3 · P_1', `P_tot = ${fmt(3 * P, 0)} W`)],
    [`d) R_3 ist durchgebrannt. Es heizen noch zwei: ${eq(`2 · ${fmt(P, 0)} W = ${fmt(2 * P, 0)} W`)}`, rz(() => B.einWatt({ R: n, I: i, P1: q, alle: `${fmt(P, 0)} W`, defekt: true }), 'P = 2 · P_1', `P = ${fmt(2 * P, 0)} W`)],
    ['Das Wattmeter in L1 merkt davon nichts. Mal 3 rechnen darfst du nur, wenn alle drei Ströme gleich sind.', () => B.einWatt({ R: n, I: i, P1: q, defekt: true })],
  ]); },

  pk24: (p: M.P24) => { const r = M.r24(p), leer = r.c < 0.4, b: Bild = () => M.b24(p); return E([
    [gegGes(`Ströme ${p.I.map((x) => fmt(x)).join(' / ')} A, U = ${p.U} V, P_tot = ${fmt(p.P)} W`, 'I, S, cos φ, Urteil'), b],
    [`a) ${eq(`I = (${p.I.map((x) => fmt(x)).join(' + ')}) : 3 = ${fmt(r.I)} A`)}`, rz(() => M.b24(p, { hervor: 'I' }), 'I = (I_1 + I_2 + I_3) : 3', `I = ${fmt(r.I)} A`)],
    [`b) Drehstrom: mit √3. ${eq(`S = √3 · ${p.U} V · ${fmt(r.I)} A = ${fmt(r.S, 0)} VA`)}`, rz(b, 'S = √3 · U · I', `S = ${fmt(r.S, 0)} VA`)],
    [`c) ${eq(`cos φ = P : S = ${fmt(p.P)} W : ${fmt(r.S, 0)} VA = ${fmt(r.c, 3)}`)}`, rz(() => M.b24(p, { hervor: 'P' }), 'cos φ = P : S', `cos φ = ${fmt(r.c, 3)}`)],
    ['d) Die drei Ströme sind <b>praktisch gleich, also symmetrisch</b>. Darum genügt ein Leistungsmesser für alle drei Leiter.', () => M.b24(p, { hervor: 'I', unten: 'Drei fast gleiche Ströme: symmetrisch' })],
    [`e) cos φ = ${fmt(r.c, 3)} ist ${leer ? 'sehr klein. Der Motor läuft <b>leer</b>. Fast der ganze Strom baut nur das Magnetfeld auf.' : 'hoch. Der Motor ist <b>belastet</b> und gibt Leistung an der Welle ab.'}`, () => M.b24(p, { unten: leer ? 'cos φ klein: Leerlauf' : 'cos φ hoch: belastet' })],
  ]); },
};
