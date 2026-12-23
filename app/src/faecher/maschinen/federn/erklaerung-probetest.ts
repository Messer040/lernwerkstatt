// Bild-Erklärung Federn: Probetest «Angewandte Fachkenntnisse» (fe25–fe28).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { richtig } from './erklaerung-arten';
import * as H from './erklaerung-bilder';
import { res } from './erklaerung-bilder';
import { PROBETEST as T, TELLER_A, bremshebel, dreiLaengen, hang, hebel, klemmhebel, saeule, tellerpaket } from './probetest';

export const PROBETEST: SchrittMap = {
  fe25: (p: { L0: number; R: number; LP: number; FP: number; L1: number; ds: number }) => {
    const sP = p.L0 - p.LP, s1 = p.L0 - p.L1, s2 = s1 - p.ds, L2 = p.L1 + p.ds, F1 = p.R * s1, F2 = p.R * s2, ab = ((F1 - F2) / F1) * 100;
    const b: Bild = () => dreiLaengen(p.L0, [{ name: 'unbelastet', L: p.L0, zeichen: `L_0 = ${p.L0}` }, { name: 'Prüfung', L: p.LP, zeichen: `L_P = ${p.LP}`, F: `F_P = ${p.FP} N` }, { name: 'dickes Rohr', L: p.L1, zeichen: `L_1 = ${p.L1}`, F: 'F_1 = ?' }]);
    const zP: [string, number, string, string] = ['Prüfung', p.LP, `${p.LP} mm`, `s_P = ${sP} mm`], z1: [string, number, string, string] = ['dickes Rohr', p.L1, `${p.L1} mm`, `s_1 = ${s1} mm`], z2: [string, number, string, string] = ['dünnes Rohr', L2, `${L2} mm`, `s_2 = ${s2} mm`];
    return E([
      [gegGes(`${l(`L_0 = ${p.L0} mm`)}, Prüfung ${f(`F_P = ${p.FP} N`)} bei ${l(`${p.LP} mm`)}, ${l(`L_1 = ${p.L1} mm`)}, ${l(`L_2 = ${L2} mm`)}`, `R, ${f('F_1')}, Abnahme in %, Folge`), b],
      ['Im Bild stehen lauter Längen. Für die Kraft zählt aber nur, wie viel die Feder kürzer ist als frei. Das ist der blaue Teil.', H.wege(p.L0, [['frei', p.L0, `${p.L0} mm`], zP, z1])],
      [`a) Bei der Prüfung: ${eq(`${l('s_P')} = ${p.L0} mm − ${p.LP} mm = ${sP} mm`)}. ${eq(`R = ${p.FP} N : ${sP} mm = ${fmt(p.R)} N/mm`)}`, res(hebe(b, `F_P = ${p.FP} N`, `L_P = ${p.LP}`), `R = ${p.FP} N : ${sP} mm = ${fmt(p.R)} N/mm`)],
      [`b) R gilt für diese Feder immer. Beim dicken Rohr: ${eq(`${l('s_1')} = ${p.L0} mm − ${p.L1} mm = ${s1} mm`)}. ${eq(`${f('F_1')} = ${fmt(p.R)} N/mm · ${s1} mm = ${f(`${fmt(F1)} N`)}`)}`, res(hebe(b, 'F_1 = ?', `L_1 = ${p.L1}`), `F_1 = ${fmt(p.R)} N/mm · ${s1} mm = ${fmt(F1)} N`)],
      [`c) Beim dünnen Rohr ist die Feder ${p.ds} mm länger. Der Weg ist also ${p.ds} mm kleiner: ${eq(`${l('s_2')} = ${s2} mm`)}. ${eq(`${f('F_2')} = ${fmt(p.R)} N/mm · ${s2} mm = ${f(`${fmt(F2)} N`)}`)}`, res(H.wege(p.L0, [z1, z2]), `F_2 = ${fmt(p.R)} N/mm · ${s2} mm = ${fmt(F2)} N`)],
      [`Vergleiche mit der Kraft vom Anfang, also mit ${f('F_1')}: ${eq(`(${fmt(F1)} N − ${fmt(F2)} N) : ${fmt(F1)} N · 100 % = ${fmt(ab, 1)} %`)}`, res(H.balken('Federkraft', ['dickes Rohr', F1, `${fmt(F1)} N`], ['dünnes Rohr', F2, `${fmt(F2)} N`]), `${fmt(F1 - F2)} N : ${fmt(F1)} N · 100 % = ${fmt(ab, 1)} %`)],
      [`Kontrolle nur mit den Wegen: ${eq(`${p.ds} mm : ${s1} mm · 100 % = ${fmt(ab, 1)} %`)}. R kürzt sich weg. Darum kommt das Gleiche heraus.`, H.balken('Federweg', ['dickes Rohr', s1, `${s1} mm`], ['dünnes Rohr', s2, `${s2} mm`])],
      [`d) <b>${richtig(T, 'fe25', p, 3)}</b> Die Federrate ist gleich geblieben. Prüfe eine Klemme darum immer mit dem dünnsten Rohr.`, H.tafel('Vom dicken zum dünnen Rohr', [['Federrate R', 'bleibt gleich'], ['Federweg s', 'wird kleiner'], ['Kraft F = R · s', 'wird kleiner']], { gelb: [1, 2] })],
    ]);
  },
  fe26: (p: { F: number; a: number; b: number; mu: number; al: number; FG: number }) => {
    const FK = hebel(2 * p.F, p.a, p.b), k = fmt(FK, 1), FR = 2 * p.mu * FK, r = fmt(FR, 1), FH = hang(p.FG, p.al), h = fmt(FH, 1), nu = FR / FH, b: Bild = () => klemmhebel(`a = ${p.a}`, `b = ${p.b}`), kb: Bild = () => klemmhebel(`a = ${p.a}`, `b = ${p.b}`, true);
    return E([
      [gegGes(`${f(`F_F = ${p.F} N`)} pro Feder, 2 Federn, ${l(`a = ${p.a} mm`)}, ${l(`b = ${p.b} mm`)}, μ = ${fmt(p.mu)}, ${f(`F_G = ${p.FG} N`)}, α = ${p.al}°`, `${f('F_K')}, ${f('F_R')}, ν`), b],
      [`Der Bolzen ist der Drehpunkt. Links drücken zwei Federn nach oben, zusammen ${eq(`2 · ${p.F} N = ${f(`${2 * p.F} N`)}`)}. Rechts drückt der Hebel darum nach unten auf die Backe. Wie eine Wippe.`, kb],
      [`a) Links und rechts muss Kraft mal Arm gleich sein. ${eq(`${f('F_K')} = ${2 * p.F} N · ${p.a} mm : ${p.b} mm = ${f(`${k} N`)}`)}. Der rechte Arm ist kurz, darum wird die Kraft gross.`, res(hebe(b, `a = ${p.a}`, `b = ${p.b}`), `F_K = ${2 * p.F} N · ${p.a} : ${p.b} = ${k} N`)],
      [`b) Die Stange liegt zwischen zwei Backen. Oben reibt es und unten reibt es, beide Male mit ${f('F_K')}. ${eq(`${f('F_R')} = 2 · ${fmt(p.mu)} · ${k} N = ${f(`${r} N`)}`)}`, res(H.feld(b, [484, 144, 72, 50], [484, 250, 72, 42]), `F_R = 2 · ${fmt(p.mu)} · ${k} N = ${r} N`)],
      ['c) Dieses Bild zeigt die Stange von der Seite. Das Gewicht zieht senkrecht nach unten. Rutschen kann die Last aber nur entlang der Stange. Nur dieser Teil zählt.', H.hangBild(p.al, 'F_G')],
      [`Der Teil entlang der Stange liegt dem Winkel α gegenüber, also Sinus: ${eq(`${f('F_H')} = ${p.FG} N · sin ${p.al}° = ${f(`${h} N`)}`)}`, res(H.hangBild(p.al, 'F_G', 'F_H'), `F_H = ${p.FG} N · sin ${p.al}° = ${h} N`)],
      [`Die Sicherheit sagt, wievielmal grösser die Reibung ist als der Zug nach unten. ${eq(`ν = ${r} N : ${h} N = ${fmt(nu, 2)}`)}. ${nu > 1 ? 'Das ist mehr als 1, die Last hält.' : 'Das ist weniger als 1, die Last rutscht.'}`, res(H.balken('Hält die Klemme?', ['Reibung F_R', FR, `${r} N`], ['Last F_H', FH, `${h} N`]), `ν = ${r} N : ${h} N = ${fmt(nu, 2)}`)],
      [`Kontrolle am Hebel: ${eq(`${2 * p.F} N · ${p.a} mm = ${fmt(2 * p.F * p.a)} N·mm`)} links. Rechts ${eq(`${k} N · ${p.b} mm = ${fmt(Number(FK.toFixed(1)) * p.b)} N·mm`)}. Der Hebel ist im Gleichgewicht.`, kb],
      [`d) <b>${richtig(T, 'fe26', p, 3)}</b> Jeder Wert ist ein Vielfaches der Federkraft. Halbe Kraft vorne heisst halbe Werte bis zum Schluss: ${eq(`ν = ${fmt(nu, 2)} : 2 = ${fmt(nu / 2, 2)}`)}. ${nu / 2 > 1.5 ? 'Die Last hält noch, aber mit weniger Reserve.' : nu / 2 > 1 ? 'Die Last hält nur noch knapp.' : 'Die Last rutscht.'}`, H.balken('Sicherheit ν', ['zwei Federn', nu, fmt(nu, 2)], ['eine Feder', nu / 2, fmt(nu / 2, 2)])],
    ]);
  },
  fe27: (p: { zeilen: typeof TELLER_A; z: (typeof TELLER_A)[number]; i: number; d: number }) => {
    const q = saeule(p.z, p.i), S = (Math.PI / 4) * p.d ** 2, s = S.toFixed(0), F = p.z.F * 1000, b: Bild = () => tellerpaket(p.zeilen, p), zb = H.zeile(b, p.zeilen.findIndex((x) => x.De === p.z.De));
    return E([
      [gegGes(`${p.i} Teller Reihe A, ${l(`D_e = ${p.z.De} mm`)}, wechselsinnig, Stange ${l(`⌀${p.d} mm`)}`, `${l('L_0')}, ${l('s_S')}, ${f('F_S')}, σ_z`), b],
      [`Suche links in der Tabelle ${l(`D_e = ${p.z.De} mm`)} und bleib in dieser Zeile. Ein Teller hat: Höhe ${l(`l_0 = ${fmt(p.z.l0, 2)} mm`)}, Kraft ${f(`F = ${fmt(p.z.F, 1)} kN`)}, Weg ${l(`s = ${fmt(p.z.s, 2)} mm`)}.`, zb],
      [`a) Die Teller stehen gegeneinander. Jeder braucht seine ganze Höhe: ${eq(`${l('L_0')} = ${p.i} · ${fmt(p.z.l0, 2)} mm = ${l(`${fmt(q.L0, 1)} mm`)}`)}. Die Dicke t wäre falsch, denn unbelastet ist kein Teller flach.`, res(zb, `L_0 = ${p.i} · ${fmt(p.z.l0, 2)} mm = ${fmt(q.L0, 1)} mm`)],
      [`b) Jeder Teller gibt gleich viel nach: ${eq(`${l('s_S')} = ${p.i} · ${fmt(p.z.s, 2)} mm = ${l(`${fmt(q.s, 2)} mm`)}`)}`, res(H.schichten([1, 1, 1, 1]), `s_S = ${p.i} · ${fmt(p.z.s, 2)} mm = ${fmt(q.s, 2)} mm`)],
      [`c) Die Kraft geht der Reihe nach durch alle Teller. Sie wird nicht grösser: ${eq(`${f('F_S')} = ${f('F')} = ${f(`${fmt(p.z.F, 1)} kN`)}`)}`, res(hebe(b, 'F'), `F_S = F = ${fmt(p.z.F, 1)} kN`)],
      [`d) Diese Kraft zieht an der Stange. Tragen kann nur ihr Querschnitt: ${eq(`S = π · (${p.d} mm)² : 4 = ${s} mm²`)}`, res(H.kreisBild('Querschnitt der Zugstange', `⌀${p.d}`, 'F_S', true), `S = π · ${p.d}² : 4 = ${s} mm²`)],
      [`Die Kraft in Newton: ${eq(`${fmt(p.z.F, 1)} kN = ${fmt(F, 0)} N`)}. ${eq(`σ_z = ${fmt(F, 0)} N : ${s} mm² = ${fmt(F / Number(s), 1)} N/mm²`)}`, res(H.kreisBild('Zugspannung im Querschnitt', `⌀${p.d}`, 'F_S', true), `σ_z = ${fmt(F, 0)} : ${s} = ${fmt(F / Number(s), 1)} N/mm²`)],
      [`Kontrolle von b): Ganz flach wäre jeder Teller nur noch t = ${fmt(p.z.t, 1)} mm hoch. Möglich sind also höchstens ${eq(`${p.i} · (${fmt(p.z.l0, 2)} − ${fmt(p.z.t, 1)}) mm = ${fmt(p.i * (p.z.l0 - p.z.t), 1)} mm`)}. ${fmt(q.s, 2)} mm liegt darunter. Gut so.`, H.balken('Weg der Säule', ['bis ganz flach', p.i * (p.z.l0 - p.z.t), `${fmt(p.i * (p.z.l0 - p.z.t), 1)} mm`], ['Tabelle', q.s, `${fmt(q.s, 2)} mm`])],
      [`e) Zwei Teller liegen jetzt ineinander und tragen gemeinsam. <b>${richtig(T, 'fe27', p, 4)}</b> Mehr Weg gäbe es nur mit mehr Schichten.`, H.schichten([2, 2])],
    ]);
  },
  fe28: (p: { F: number; a: number; b: number; d: number; eta: number }) => {
    const FZ = hebel(p.F, p.a, p.b), z = fmt(FZ, 2), Z = Number(FZ.toFixed(2)) * 1000, AA = ((Math.PI / 4) * p.d ** 2).toFixed(0), pr = Z / (Number(AA) * p.eta), b: Bild = () => bremshebel(`a = ${p.a}`, `b = ${p.b}`), kb: Bild = () => bremshebel(`a = ${p.a}`, `b = ${p.b}`, true), nutz = pr * Number(AA) * p.eta;
    return E([
      [gegGes(`${f(`F_S = ${p.F} kN`)}, ${l(`a = ${p.a} mm`)}, ${l(`b = ${p.b} mm`)}, Kolben ${l(`⌀${p.d} mm`)}, η = ${fmt(p.eta)}`, `${f('F_Z')}, Druck p, Verhalten bei Leck`), b],
      ['Der Bolzen unten ist der Drehpunkt. Die Feder drückt den Hebel nach rechts zur Scheibe. Der Zylinder drückt weiter oben nach links dagegen.', kb],
      [`a) Beide Arme misst du ab dem Bolzen. Links und rechts gilt Kraft mal Arm. ${eq(`${f('F_Z')} = ${p.F} kN · ${p.a} mm : ${p.b} mm = ${f(`${z} kN`)}`)}`, res(hebe(b, `a = ${p.a}`, `b = ${p.b}`), `F_Z = ${p.F} kN · ${p.a} : ${p.b} = ${z} kN`)],
      [`Kontrolle: Der Zylinder hat den längeren Arm. Er braucht also weniger Kraft als die Feder. ${z} kN ist kleiner als ${p.F} kN. Stimmt.`, H.balken('Kräfte am Hebel', ['Feder F_S', p.F, `${p.F} kN`], ['Zylinder F_Z', FZ, `${z} kN`])],
      [`b) Das Öl drückt auf die ganze Kolbenfläche: ${eq(`A = π · (${p.d} mm)² : 4 = ${AA} mm²`)}`, res(H.kreisBild('Kolbenfläche', `⌀${p.d}`, 'F_Z'), `A = π · ${p.d}² : 4 = ${AA} mm²`)],
      [`Ein Teil der Kraft geht durch Reibung verloren. Darum teilst du auch durch η. ${eq(`p = ${fmt(Z, 0)} N : (${AA} mm² · ${fmt(p.eta)}) = ${fmt(pr, 2)} N/mm²`)}. 1 N/mm² sind 10 bar, also ${eq(`p = ${fmt(pr * 10, 1)} bar`)}.`, res(H.kreisBild('Kolbenfläche und Kraft', `⌀${p.d}`, 'F_Z'), `p = ${fmt(Z, 0)} : (${AA} · ${fmt(p.eta)}) = ${fmt(pr, 2)} N/mm²`, `p = ${fmt(pr, 2)} · 10 bar = ${fmt(pr * 10, 1)} bar`)],
      [`Kontrolle rückwärts: ${eq(`${fmt(pr, 2)} N/mm² · ${AA} mm² · ${fmt(p.eta)} = ${fmt(Number(pr.toFixed(2)) * Number(AA) * p.eta, 0)} N`)}. Das ist rund ${fmt(nutz / 1000, 1)} kN, so viel wie bei a).`, hebe(kb, 'F_Z')],
      [`c) Ohne Druck ist die Kraft ${f('F_Z')} weg. Die gespannte Feder ist aber noch da. <b>${richtig(T, 'fe28', p, 2)}</b>`, hebe(kb, 'F_S')],
      [`d) <b>${richtig(T, 'fe28', p, 3)}</b> Eine Feder braucht keinen Strom und kein Öl. Auf sie kann man sich auch bei einem Ausfall verlassen.`, H.tafel('Wer macht was?', [['Feder', 'schliesst, braucht nichts'], ['Zylinder', 'öffnet, braucht Druck'], ['Ausfall', 'Feder gewinnt: Bremse zu']], { gelb: [2] })],
    ]);
  },
};
