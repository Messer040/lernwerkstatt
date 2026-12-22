// Bild-Erklärung im Prüfungsstil, Teil 1: Grundaufgaben p1 bis p23.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, nurBis, tausche } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { reihe } from '../reihenschaltung/bilder';
import { knoten, parallel } from './bilder';
import { parallelR as par } from './rechnen';
import { A, FG, FK, FR, FT, mA, om, V, bilanz, bisZweig, einer, ersatz, gl, knotenAn, plus, rd, RZ, seiten, summe, vergleich, weg, Z, zweig } from './erklaerung-bausteine';

// Farben für Balken: Widerstand/Leitwert dunkelblau, Gesamtstrom grün, Teilstrom magenta
const C1 = FG, C2 = FR, CF = FT, CG = FK;
const RUND = (g: string) => (g === '≈' ? ' Die kleine Abweichung kommt vom Runden.' : '');

export const TEIL1: SchrittMap = {
  // ---------- Ersatzwiderstand ----------
  p1: (p) => {
    const i1 = p.u / p.r1, i2 = p.u / p.r2, I = i1 + i2, R = par(p.r1, p.r2);
    const b = () => parallel([{ name: 'R1', wert: om(p.r1), i: 'I1 = ?' }, { name: 'R2', wert: om(p.r2), i: 'I2 = ?' }], { U: `U = ${p.u} V`, I: 'I = ?' });
    const b1 = tausche(b, ['I1 = ?', `I1 = ${A(i1)}`]), b2 = tausche(b1, ['I2 = ?', `I2 = ${A(i2)}`]), b3 = tausche(b2, ['I = ?', `I = ${A(I)}`]);
    const g = gl(rd(R) * rd(I), p.u);
    return E([
      [gegGes(`R1 = ${om(p.r1)}, R2 = ${om(p.r2)}, ${l(`U = ${p.u} V`)}`, `${f('I1')}, ${f('I2')}, ${m('I')} und R`), nurBis(b, 'mass')],
      [`Schau auf die Farben: Beide Widerstände hängen links am Pluspol und rechts am Minuspol. Darum liegt an beiden dieselbe Spannung ${l(`U = ${p.u} V`)}.`, seiten(nurBis(b, 'mass'))],
      [`a) Nur Zweig 1 ansehen. Du kennst dort U und R1. ${eq(`${f('I1')} = ${l(`${p.u} V`)} : ${om(p.r1)} = ${f(A(i1))}`)}`, RZ(zweig(b1, 0), `I1 = U : R1 = ${p.u} V : ${om(p.r1)}`, `I1 = ${A(i1)}`)],
      [`b) Zweig 2 geht gleich, denn auch hier liegt die volle Spannung. ${eq(`${f('I2')} = ${l(`${p.u} V`)} : ${om(p.r2)} = ${f(A(i2))}`)}`, RZ(zweig(b2, 1), `I2 = U : R2 = ${p.u} V : ${om(p.r2)}`, `I2 = ${A(i2)}`)],
      [`c) Am Knoten teilt sich der Gesamtstrom auf die zwei Zweige. Rückwärts heisst das: addieren. ${eq(`${m('I')} = ${plus([i1, i2], 'A').teile} = ${m(A(I))}`)}`, RZ(knotenAn(b3), `I = I1 + I2 = ${plus([i1, i2], 'A').teile}`, `I = ${A(I)}`)],
      [`d) Ein einziger Widerstand R soll beide ersetzen. Für zwei Widerstände gilt «Produkt durch Summe»: ${eq(`R = ${p.r1} · ${p.r2} : (${p.r1} + ${p.r2}) = ${fmt(p.r1 * p.r2)} : ${p.r1 + p.r2} = ${om(R)}`)}`, RZ(ersatz(om(R), { U: `U = ${p.u} V`, I: `I = ${A(I)}` }), `R = ${p.r1} · ${p.r2} : (${p.r1} + ${p.r2})`, `R = ${om(R)}`)],
      [`Kontrolle: ${om(R)} ist kleiner als der kleinere Widerstand (${om(Math.min(p.r1, p.r2))}). Und R · I = ${om(R)} · ${A(I)} ${g} ${p.u} V, das ist wieder U.${RUND(g)}`, vergleich([['R1', p.r1, om(p.r1)], ['R2', p.r2, om(p.r2)], ['R', R, om(R)]])],
    ]);
  },

  p2: (p) => {
    const r = [p.r1, p.r2, p.r3], s = r.reduce((a, x) => a + 1 / x, 0), R = 1 / s, I = (p.u / R) * 1000;
    const b = () => parallel(r.map((x, k) => ({ name: `R${k + 1}`, wert: om(x) })), { U: `U = ${p.u} V`, I: 'I = ?' });
    const i = r.map((x) => (p.u / x) * 1000);
    return E([
      [gegGes(`${r.map((x, k) => `R${k + 1} = ${om(x)}`).join(', ')}, ${l(`U = ${p.u} V`)}`, `a) Ersatzwiderstand R, b) Gesamtstrom ${m('I')} in mA`), nurBis(b, 'mass')],
      ['Drei Zweige sind drei Wege für den Strom. Jeder neue Weg macht es leichter. Darum addierst du nicht die Widerstände, sondern die <b>Kehrwerte</b> (Leitwerte).', weg(nurBis(b, 'mass'), 0, 1, 2)],
      [`Kehrwerte ausrechnen und addieren: ${eq(`1 : R = 1 : ${p.r1} + 1 : ${p.r2} + 1 : ${p.r3} = ${fmt(s, 5)} 1/Ω`)}. Der kleinste Widerstand gibt den grössten Balken.`, summe(r.map((x, k) => [`1 : R${k + 1}`, 1 / x, fmt(1 / x, 5)]), ['1 : R', s, `${fmt(s, 5)} 1/Ω`], { teil: C2, ganz: CG })],
      [`Achtung, das ist erst <b>1 : R</b>. Du drehst um und bildest den Kehrwert: ${eq(`R = 1 : ${fmt(s, 5)} = ${om(R)}`)}`, RZ(ersatz(om(R), { U: `U = ${p.u} V`, I: 'I = ?' }), `R = 1 : ${fmt(s, 5)} 1/Ω`, `R = ${om(R)}`)],
      [`b) Jetzt hast du nur noch einen Widerstand an ${l(`${p.u} V`)}. ${eq(`${m('I')} = ${p.u} V : ${om(R)} = ${fmt(I / 1000, 3)} A = ${m(mA(I))}`)}`, RZ(ersatz(om(R), { U: `U = ${p.u} V`, I: `I = ${mA(I)}` }), `I = U : R = ${p.u} V : ${om(R)}`, `I = ${mA(I)}`)],
      [`Kontrolle 1: ${om(R)} ist kleiner als der kleinste Widerstand (${om(Math.min(...r))}).`, vergleich([...r.map((x, k) => [`R${k + 1}`, x, om(x)] as [string, number, string]), ['R', R, om(R)]])],
      [`Kontrolle 2: Teilströme einzeln rechnen (U : R1 und so weiter) und addieren. ${plus(i, 'mA').teile} = ${mA(I)}. Das ist wieder I.`, summe(i.map((x, k) => [`I${k + 1}`, x, mA(x)]), ['I', I, mA(I)])],
    ]);
  },

  p3: (p) => {
    const i1 = p.u / p.r1, i2 = p.u / p.r2, I = i1 + i2, R = par(p.r1, p.r2), k = (x: number, d?: number) => `${fmt(x, d)} kΩ`;
    const b = () => parallel([{ name: 'R1', wert: k(p.r1), i: 'I1 = ?' }, { name: 'R2', wert: k(p.r2), i: 'I2 = ?' }], { U: `U = ${p.u} V`, I: 'I = ?' });
    const b1 = tausche(b, ['I1 = ?', `I1 = ${mA(i1)}`]), b2 = tausche(b1, ['I2 = ?', `I2 = ${mA(i2)}`]), b3 = tausche(b2, ['I = ?', `I = ${mA(I)}`]);
    const P = (p.r1 * p.r2) / (p.r1 + p.r2);
    return E([
      [gegGes(`R1 = ${k(p.r1)}, R2 = ${k(p.r2)}, ${l(`U = ${p.u} V`)}`, `${f('I1')}, ${f('I2')}, ${m('I')} in mA und R in kΩ`), nurBis(b, 'mass')],
      ['Zuerst die Einheiten: 1 V : 1 kΩ = 1 mA. Teilst du V durch kΩ, kommt also direkt mA heraus. Du musst nichts umrechnen.', Z(hebe(seiten(nurBis(b, 'mass')), k(p.r1), k(p.r2)), '1 V : 1000 Ω = 0,001 A = 1 mA')],
      [`a) An R1 liegt die volle Spannung. ${eq(`${f('I1')} = ${l(`${p.u} V`)} : ${k(p.r1)} = ${f(mA(i1))}`)}`, RZ(zweig(b1, 0), `I1 = U : R1 = ${p.u} V : ${k(p.r1)}`, `I1 = ${mA(i1)}`)],
      [`b) An R2 liegt dieselbe Spannung. R2 ist grösser, also fliesst weniger. ${eq(`${f('I2')} = ${l(`${p.u} V`)} : ${k(p.r2)} = ${f(mA(i2))}`)}`, RZ(zweig(b2, 1), `I2 = U : R2 = ${p.u} V : ${k(p.r2)}`, `I2 = ${mA(i2)}`)],
      [`c) Im Knoten kommen beide Teilströme zusammen: ${eq(`${m('I')} = ${plus([i1, i2], 'mA').teile} = ${m(mA(I))}`)}`, RZ(knotenAn(b3), `I = I1 + I2 = ${plus([i1, i2], 'mA').teile}`, `I = ${mA(I)}`)],
      [`d) Spannung und Gesamtstrom sind bekannt. V : mA gibt kΩ: ${eq(`R = ${l(`${p.u} V`)} : ${m(mA(I, 3))} = ${k(R, 3)}`)}`, RZ(ersatz(k(R, 3), { U: `U = ${p.u} V`, I: `I = ${mA(I)}` }), `R = U : I = ${p.u} V : ${mA(I, 3)}`, `R = ${k(R, 3)}`)],
      [`Kontrolle auf dem zweiten Weg: ${fmt(p.r1)} · ${fmt(p.r2)} : (${fmt(p.r1)} + ${fmt(p.r2)}) = ${k(P, 3)}. Gleiches Resultat, und kleiner als ${k(Math.min(p.r1, p.r2))}.`, vergleich([['R1', p.r1, k(p.r1)], ['R2', p.r2, k(p.r2)], ['R', R, k(R, 3)]])],
    ], { falle: 'Einheiten mischen. Mit kΩ und mA rechnen ist gut, aber dann überall. V : kΩ = mA, V : mA = kΩ.' });
  },

  p4: (p) => {
    const r2 = p.r1 * p.f, k2 = `${fmt(r2 / 1000)} kΩ`, R = par(p.r1, r2);
    const b = () => parallel([{ name: 'R1', wert: om(p.r1) }, { name: 'R2', wert: k2 }], { U: 'U' });
    const g = gl(rd(R), R);
    return E([
      [gegGes(`R1 = ${om(p.r1)}, R2 = ${k2}, parallel`, 'a) R geschätzt, b) R genau'), b],
      [`Einheiten angleichen, dann siehst du den Unterschied: ${k2} = ${r2} Ω. R2 ist ${p.f}-mal so gross wie R1.`, hebe(tausche(b, [k2, `${r2} Ω`]), `${r2} Ω`)],
      [`An beiden liegt dieselbe Spannung. Durch R1 fliesst darum ${p.f}-mal so viel Strom wie durch R2. Fast alles geht den Weg durch R1.`, zweig(weg(b, 0), 0)],
      [`a) Ohne R2 wäre R genau ${om(p.r1)}. R2 ist ein kleiner Zusatzweg und macht R ein wenig kleiner. Schätzung: <b>knapp unter ${om(p.r1)}</b>.`, Z(zweig(b, 0), `R knapp unter ${om(p.r1)}`)],
      [`b) Genau mit Produkt durch Summe: ${eq(`R = ${p.r1} · ${r2} : (${p.r1} + ${r2}) = ${fmt(p.r1 * r2)} : ${fmt(p.r1 + r2)}`)}`, Z(b, `R = ${p.r1} · ${r2} : (${p.r1} + ${r2})`)],
      [`Resultat: ${eq(`R ${g} ${om(R)}`)}`, RZ(ersatz(om(R), { U: 'U' }), `R = ${p.r1} · ${r2} : (${p.r1} + ${r2})`, `R ${g} ${om(R)}`)],
      [`Kontrolle: ${fmt(R)} liegt knapp unter ${p.r1}, die Schätzung passt. Merke: Ist ein Widerstand viel grösser, bestimmt der kleine.`, vergleich([['R1', p.r1, om(p.r1)], ['R', R, om(R)]])],
    ], { falle: 'Vom grossen Widerstand blenden lassen. Bei der Parallelschaltung zählt vor allem der kleine.' });
  },

  p5: (p) => {
    const R = par(p.r1, p.r2), S = p.r1 + p.r2, kl = Math.min(p.r1, p.r2);
    const b = () => parallel([{ name: 'R1', wert: om(p.r1) }, { name: 'R2', wert: om(p.r2) }], { U: 'U', I: 'I' });
    return E([
      [gegGes(`R1 = ${om(p.r1)}, R2 = ${om(p.r2)}, Mias Rechnung R = ${om(S)}`, 'a) der Fehler, b) R richtig'), nurBis(b, 'mass')],
      [`Mia hat addiert: ${p.r1} + ${p.r2} = ${S}. So eine Rechnung gehört zu diesem Bild: In <b>Reihe</b> muss der ganze Strom durch beide Widerstände.`, Z(() => reihe([{ name: 'R1', wert: om(p.r1) }, { name: 'R2', wert: om(p.r2) }], { titel: 'So sähe Reihe aus' }), 'Reihe: R = R1 + R2')],
      ['In unserer Schaltung teilt sich der Strom am Knoten. Ein Teil geht durch R1, der Rest durch R2. Zwei Wege sind leichter als einer.', weg(b, 0, 1)],
      [`a) Darum muss R <b>kleiner</b> sein als jeder Teilwiderstand, also kleiner als ${om(kl)}. Mias ${om(S)} ist zu gross. Sie hat die Formel der Reihenschaltung genommen.`, vergleich([['R1', p.r1, om(p.r1)], ['R2', p.r2, om(p.r2)], ['Mia', S, om(S)]])],
      [`b) Richtig mit Produkt durch Summe: ${eq(`R = ${p.r1} · ${p.r2} : (${p.r1} + ${p.r2}) = ${p.r1 * p.r2} : ${S} = ${om(R)}`)}`, RZ(ersatz(om(R), { U: 'U', I: 'I' }), `R = ${p.r1} · ${p.r2} : (${p.r1} + ${p.r2}) = ${p.r1 * p.r2} : ${S}`, `R = ${om(R)}`)],
      [`Kontrolle: ${om(R)} ist kleiner als ${om(kl)}. Mit Kehrwerten: 1 : ${p.r1} + 1 : ${p.r2} = ${fmt(1 / R, 4)}, und 1 : ${fmt(1 / R, 4)} ${gl(1 / rd(1 / R, 4), rd(R))} ${om(R)}.`, vergleich([['R1', p.r1, om(p.r1)], ['R2', p.r2, om(p.r2)], ['R', R, om(R)]])],
    ], { test: 'Fehler finden: Zuerst prüfen, ob das Resultat überhaupt möglich ist. Parallel: R kleiner als der kleinste Widerstand.' });
  },

  p6: (p) => {
    const r2 = (p.R * p.r1) / (p.r1 - p.R), g2 = 1 / p.R - 1 / p.r1, i2 = (p.u / r2) * 1000;
    const b = () => parallel([{ name: 'R1', wert: om(p.r1) }, { name: 'R2', wert: 'R2 = ?', i: 'I2 = ?' }], { U: `U = ${p.u} V` });
    const b1 = tausche(b, ['R2 = ?', om(r2)]);
    return E([
      [gegGes(`R1 = ${om(p.r1)}, Ersatzwiderstand R = ${om(p.R)}, ${l(`U = ${p.u} V`)}`, `a) R2, b) ${f('I2')} in mA`), nurBis(b, 'mass')],
      [`Mit R1 allein hätte die Schaltung ${om(p.r1)}. Sie soll nur ${om(p.R)} haben. R2 muss also ein zusätzlicher Weg für den Strom sein.`, hebe(zweig(nurBis(b, 'mass'), 1), 'R2 = ?')],
      ['Umstellen: Bei 1 : R = 1 : R1 + 1 : R2 ziehst du auf beiden Seiten 1 : R1 ab. Dann steht links 1 : R − 1 : R1 und rechts nur noch 1 : R2.', summe([['1 : R1', 1 / p.r1, fmt(1 / p.r1, 5)], ['1 : R2', g2, '?']], ['1 : R', 1 / p.R, `${fmt(1 / p.R, 5)} 1/Ω`], { teil: C2, ganz: CG })],
      [`Einsetzen: ${eq(`1 : R2 = 1 : ${p.R} − 1 : ${p.r1} = ${fmt(g2, 5)} 1/Ω`)}`, Z(zweig(b, 1), `1 : R2 = 1 : ${p.R} − 1 : ${p.r1}`, `1 : R2 = ${fmt(g2, 5)} 1/Ω`)],
      [`a) Das ist erst der Kehrwert. Umdrehen: ${eq(`R2 = 1 : ${fmt(g2, 5)} = ${om(r2)}`)}`, RZ(zweig(b1, 1), `R2 = 1 : ${fmt(g2, 5)} 1/Ω`, `R2 = ${om(r2)}`)],
      [`b) An R2 liegt die volle Spannung. ${eq(`${f('I2')} = ${l(`${p.u} V`)} : ${om(r2)} = ${fmt(i2 / 1000, 4)} A = ${f(mA(i2))}`)}`, RZ(zweig(tausche(b1, ['I2 = ?', `I2 = ${mA(i2)}`]), 1), `I2 = U : R2 = ${p.u} V : ${om(r2)}`, `I2 = ${mA(i2)}`)],
      [`Kontrolle: ${p.r1} · ${fmt(r2)} : (${p.r1} + ${fmt(r2)}) = ${fmt(p.r1 * r2)} : ${fmt(p.r1 + r2)} = ${om(p.R)}. Das ist der verlangte Ersatzwiderstand.`, ersatz(om(p.R), { U: `U = ${p.u} V` })],
    ], { falle: 'R1 − R rechnen. Widerstände darf man nur in Reihe abziehen. Parallel ziehst du die Kehrwerte ab.' });
  },

  p7: (p) => {
    const r = [p.r1, p.r2, p.r3], g = r.map((x) => 1000 / x), G = g[0] + g[1] + g[2], R = 1000 / G, S = (x: number) => `${fmt(x)} mS`;
    const b = () => parallel(r.map((x, k) => ({ name: `R${k + 1}`, wert: om(x) })), { U: 'U' });
    const bg = () => parallel(r.map((_, k) => ({ name: `R${k + 1}`, wert: `G${k + 1} = ${S(g[k])}` })), { U: 'U' });
    return E([
      [gegGes(r.map((x, k) => `R${k + 1} = ${om(x)}`).join(', '), 'a) Gesamtleitwert G in mS, b) Ersatzwiderstand R'), nurBis(b, 'bauteil')],
      ['Der Leitwert G sagt, wie <b>gut</b> ein Weg leitet. Er ist der Kehrwert vom Widerstand. Drei Wege nebeneinander leiten zusammen besser, darum addierst du die Leitwerte.', weg(b, 0, 1, 2)],
      [`Jeden Leitwert einzeln, gleich in mS (1 S = 1000 mS): ${g.map((x, k) => `G${k + 1} = 1000 : ${r[k]} = ${S(x)}`).join(', ')}`, Z(bg, ...g.map((x, k) => `G${k + 1} = 1 : ${om(r[k])} = ${S(x)}`))],
      [`a) Addieren: ${eq(`G = ${plus(g, 'mS').teile} = ${S(G)}`)}`, summe(g.map((x, k) => [`G${k + 1}`, x, S(x)]), ['G', G, S(G)], { teil: C2, ganz: CG })],
      [`b) Zurück zum Widerstand, wieder mit dem Kehrwert. Mit mS nimmst du 1000: ${eq(`R = 1 : G = 1000 : ${fmt(G)} = ${om(R)}`)}`, RZ(ersatz(om(R), { U: 'U' }), `R = 1000 : ${fmt(G)}`, `R = ${om(R)}`)],
      [`Kontrolle: Drei Wege leiten besser als der beste allein. Also muss R kleiner sein als ${om(Math.min(...r))}. ${om(R)} passt.`, vergleich([...r.map((x, k) => [`R${k + 1}`, x, om(x)] as [string, number, string]), ['R', R, om(R)]])],
    ]);
  },

  // ---------- Teilströme und Knotenregel ----------
  p8: (p) => {
    const I = p.i1 + p.i2 + p.i3, R3 = p.u / p.i3;
    const b = () => parallel([{ name: 'R1', i: `I1 = ${A(p.i1)}` }, { name: 'R2', i: `I2 = ${A(p.i2)}` }, { name: 'R3', wert: 'R3 = ?', i: 'I3 = ?' }], { U: `U = ${p.u} V`, I: `I = ${A(I)}` });
    const b1 = tausche(b, ['I3 = ?', `I3 = ${A(p.i3)}`]);
    return E([
      [gegGes(`${m(`I = ${A(I)}`)}, ${f(`I1 = ${A(p.i1)}`)}, ${f(`I2 = ${A(p.i2)}`)}, ${l(`U = ${p.u} V`)}`, `a) ${f('I3')}, b) R3`), b],
      [`Folge dem Strom: ${m(A(I))} kommen von der Quelle zum Knoten. Dort teilen sie sich auf drei Zweige auf. Es geht nichts verloren.`, hebe(knotenAn(b), `I = ${A(I)}`)],
      ['Umstellen: Bei I = I1 + I2 + I3 ziehst du auf beiden Seiten I1 und I2 ab. Dann steht I3 allein.', summe([['I1', p.i1, A(p.i1)], ['I2', p.i2, A(p.i2)], ['I3', p.i3, '?']], ['I', I, A(I)])],
      [`a) Einsetzen: ${eq(`${f('I3')} = ${A(I)} − ${A(p.i1)} − ${A(p.i2)} = ${f(A(p.i3))}`)}`, RZ(zweig(b1, 2), 'I3 = I − I1 − I2', `I3 = ${A(I)} − ${A(p.i1)} − ${A(p.i2)}`, `I3 = ${A(p.i3)}`)],
      [`Für R3 brauchst du Spannung und Strom von <b>diesem</b> Zweig. Die Spannung teilt sich nicht auf: An R3 liegen die vollen ${l(`${p.u} V`)}.`, hebe(seiten(b1), `U = ${p.u} V`, `I3 = ${A(p.i3)}`)],
      [`b) Einsetzen: ${eq(`R3 = ${l(`${p.u} V`)} : ${f(A(p.i3))} = ${om(R3)}`)}`, RZ(zweig(tausche(b1, ['R3 = ?', om(R3)]), 2), `R3 = U : I3 = ${p.u} V : ${A(p.i3)}`, `R3 = ${om(R3)}`)],
      [`Kontrolle: ${A(p.i1)} + ${A(p.i2)} + ${A(p.i3)} = ${A(I)}. Die Teilströme ergeben zusammen wieder den Gesamtstrom.`, summe([['I1', p.i1, A(p.i1)], ['I2', p.i2, A(p.i2)], ['I3', p.i3, A(p.i3)]], ['I', I, A(I)])],
    ], { falle: 'Für R3 den Gesamtstrom nehmen. U : I gibt den Ersatzwiderstand, nicht R3.' });
  },

  p9: (p) => {
    const R = par(p.r1, p.r2), U = R * p.i, i1 = U / p.r1, i2 = U / p.r2;
    const b = () => parallel([{ name: 'R1', wert: om(p.r1), i: 'I1 = ?' }, { name: 'R2', wert: om(p.r2), i: 'I2 = ?' }], { U: 'U = ?', I: `I = ${p.i} A` });
    const b1 = tausche(b, ['U = ?', `U = ${V(U)}`]), b2 = tausche(b1, ['I1 = ?', `I1 = ${A(i1)}`]), b3 = tausche(b2, ['I2 = ?', `I2 = ${A(i2)}`]);
    return E([
      [gegGes(`R1 = ${om(p.r1)}, R2 = ${om(p.r2)}, ${m(`I = ${p.i} A`)}`, `R, ${l('U')}, ${f('I1')} und ${f('I2')}`), b],
      [`Du kennst nur den Gesamtstrom. Für I1 brauchst du die Spannung, und die fehlt. Der Umweg: beide Widerstände zu <b>einem</b> zusammenfassen. Zu ihm gehört ${m(`I = ${p.i} A`)}.`, hebe(knotenAn(b), `I = ${p.i} A`)],
      [`a) Produkt durch Summe: ${eq(`R = ${p.r1} · ${p.r2} : (${p.r1} + ${p.r2}) = ${p.r1 * p.r2} : ${p.r1 + p.r2} = ${om(R)}`)}`, RZ(ersatz(om(R), { U: 'U = ?', I: `I = ${p.i} A` }), `R = ${p.r1} · ${p.r2} : (${p.r1} + ${p.r2})`, `R = ${om(R)}`)],
      [`b) Durch diesen einen Widerstand fliessen ${p.i} A. ${eq(`${l('U')} = R · I = ${om(R, 3)} · ${p.i} A = ${l(V(U))}`)}`, RZ(ersatz(om(R), { U: `U = ${V(U)}`, I: `I = ${p.i} A` }), `U = R · I = ${om(R, 3)} · ${p.i} A`, `U = ${V(U)}`)],
      [`Zurück zur echten Schaltung: Diese ${l(V(U))} liegen an R1 <b>und</b> an R2.`, hebe(seiten(b1), `U = ${V(U)}`)],
      [`c) ${eq(`${f('I1')} = ${V(U, 3)} : ${om(p.r1)} = ${f(A(i1))}`)}`, RZ(zweig(b2, 0), `I1 = U : R1 = ${V(U, 3)} : ${om(p.r1)}`, `I1 = ${A(i1)}`)],
      [`d) ${eq(`${f('I2')} = ${V(U, 3)} : ${om(p.r2)} = ${f(A(i2))}`)}`, RZ(zweig(b3, 1), `I2 = U : R2 = ${V(U, 3)} : ${om(p.r2)}`, `I2 = ${A(i2)}`)],
      [`Kontrolle: ${plus([i1, i2], 'A').teile} = ${p.i} A. ${p.r1 === p.r2 ? 'Beide Widerstände sind gleich, also teilt sich der Strom halb-halb.' : `Und der kleinere Widerstand (R${p.r1 < p.r2 ? 1 : 2}) hat den grösseren Strom.`}`, summe([['I1', i1, A(i1)], ['I2', i2, A(i2)]], ['I', p.i, A(p.i)])],
    ]);
  },

  p10: (p) => {
    const i1 = 24 / p.r1, I = i1 + p.i2, R2 = 24 / p.i2;
    const b = () => parallel([{ name: 'R1', wert: om(p.r1), i: 'I1' }, { name: 'R2', wert: 'R2 = ?', i: 'I2' }], { U: 'U = 24 V', I: `I = ${A(I)}` });
    const b1 = tausche(b, ['I1', `I1 = ${A(i1)}`]), b2 = tausche(b1, ['I2', `I2 = ${A(p.i2)}`]), b3 = tausche(b2, ['R2 = ?', om(R2)]);
    const R = 24 / I;
    return E([
      [gegGes(`R1 = ${om(p.r1)}, ${l('U = 24 V')}, ${m(`I = ${A(I)}`)}`, `${f('I1')}, ${f('I2')} und R2`), b],
      ['Wo fängst du an? Suche den Zweig, bei dem du schon <b>zwei</b> Grössen kennst. Das ist Zweig 1: R1 steht da, und an R1 liegt die volle Spannung.', hebe(zweig(b, 0), om(p.r1), 'U = 24 V')],
      [`a) ${eq(`${f('I1')} = ${l('24 V')} : ${om(p.r1)} = ${f(A(i1))}`)}`, RZ(zweig(b1, 0), `I1 = U : R1 = 24 V : ${om(p.r1)}`, `I1 = ${A(i1)}`)],
      [`b) Der Strommesser zeigt ${m(A(I))}. Davon gehen ${f(A(i1))} durch R1. Der Rest muss durch R2: ${eq(`${f('I2')} = ${A(I)} − ${A(i1)} = ${f(A(p.i2))}`)}`, RZ(knotenAn(b2), `I2 = I − I1 = ${A(I)} − ${A(i1)}`, `I2 = ${A(p.i2)}`)],
      [`c) Jetzt kennst du auch bei Zweig 2 Spannung und Strom: ${eq(`R2 = ${l('24 V')} : ${f(A(p.i2))} = ${om(R2)}`)}`, RZ(zweig(b3, 1), `R2 = U : I2 = 24 V : ${A(p.i2)}`, `R2 = ${om(R2)}`)],
      [`Kontrolle: Der Ersatzwiderstand ist U : I = 24 V : ${A(I)} ${gl(24 / rd(I), rd(R))} ${om(R)}. Er ist kleiner als R1 und R2. Das muss parallel so sein.`, vergleich([['R1', p.r1, om(p.r1)], ['R2', R2, om(R2)], ['R', R, om(R)]])],
    ], { falle: '24 V durch den Gesamtstrom teilen. Das gibt den Ersatzwiderstand, nicht R2.' });
  },

  p11: (p) => {
    const S = p.r1 + p.r2, tim = (p.i * p.r1) / S, i1 = (p.i * p.r2) / S, i2 = p.i - i1, R = par(p.r1, p.r2), U = R * p.i;
    const b = () => parallel([{ name: 'R1', wert: om(p.r1), i: 'I1' }, { name: 'R2', wert: om(p.r2), i: 'I2' }], { I: `I = ${p.i} A`, U: 'U' });
    const b1 = tausche(b, ['I1', `I1 = ${A(i1)}`]);
    return E([
      [gegGes(`R1 = ${om(p.r1)}, R2 = ${om(p.r2)}, ${m(`I = ${p.i} A`)}, Tims Wert I1 = ${A(tim)}`, `a) der Fehler, b) ${f('I1')} richtig`), b],
      [`Zuerst überlegen, nicht rechnen: R1 (${om(p.r1)}) ist kleiner als R2 (${om(p.r2)}). An beiden liegt dieselbe Spannung. Durch den leichteren Weg R1 muss also <b>mehr</b> Strom fliessen.`, zweig(seiten(b), 0)],
      [`Tims Wert prüfen: I1 = ${A(tim)}. Für R2 blieben ${p.i} A − ${A(tim)} = ${A(p.i - tim)}. Der grosse Widerstand bekäme mehr Strom. Das kann nicht sein.`, summe([['I1 Tim', tim, A(tim)], ['I2 Tim', p.i - tim, A(p.i - tim)]], ['I', p.i, A(p.i)])],
      ['a) Tim hat R1 oben hingeschrieben, wie beim Spannungsteiler. Beim Strom ist es umgekehrt: Oben steht der <b>andere</b> Widerstand, also R2.', hebe(b, om(p.r2))],
      [`b) Einsetzen: ${eq(`${f('I1')} = I · R2 : (R1 + R2) = ${p.i} A · ${p.r2} : ${S} = ${f(A(i1))}`)}`, RZ(zweig(b1, 0), `I1 = ${p.i} A · ${om(p.r2)} : (${om(p.r1)} + ${om(p.r2)})`, `I1 = ${A(i1)}`)],
      [`Kontrolle über die Spannung: R = ${om(R, 3)}, U = R · I = ${V(U)}. Dann I1 = ${V(U, 3)} : ${om(p.r1)} = ${A(i1)}. Stimmt. Jetzt hat der kleine Widerstand den grösseren Strom.`, summe([['I1', i1, A(i1)], ['I2', i2, A(i2)]], ['I', p.i, A(p.i)])],
    ], { test: 'Unsicher beim Stromteiler? Sicherer Weg: R rechnen, dann U = R · I, dann I1 = U : R1.' });
  },

  p12: (p) => {
    const i = [p.r1, p.r2, p.r3].map((r) => p.u / r), v = i[0] + i[1], I = v + i[2];
    const b = () => parallel([{ name: 'R1', wert: om(p.r1), i: 'I1' }, { name: 'R2', wert: om(p.r2), i: 'I2' }, { name: 'R3 neu', wert: om(p.r3), i: 'I3' }], { U: `U = ${p.u} V`, I: 'I' });
    const b2 = tausche(b, ['I1', `I1 = ${A(i[0])}`], ['I2', `I2 = ${A(i[1])}`]), b3 = tausche(b2, ['I3', `I3 = ${A(i[2])}`]);
    return E([
      [gegGes(`R1 = ${om(p.r1)}, R2 = ${om(p.r2)}, neu dazu R3 = ${om(p.r3)}, ${l(`U = ${p.u} V`)}`, `Was passiert mit ${f('I1')} und R? Wie gross ist ${m('I')} jetzt?`), bisZweig(b, 2)],
      [`Zuerst der Zustand <b>vorher</b>: ${eq(`${f('I1')} = ${p.u} V : ${om(p.r1)} = ${f(A(i[0]))}`)}, ${eq(`${f('I2')} = ${p.u} V : ${om(p.r2)} = ${f(A(i[1]))}`)}. In der Zuleitung fliessen ${A(v)}.`, Z(bisZweig(tausche(b2, ['I', `I = ${A(v)}`]), 2), `vorher: I = ${A(i[0])} + ${A(i[1])} = ${A(v)}`)],
      ['Jetzt kommt R3 dazu. Er hängt auch zwischen Plus-Seite und Minus-Seite. An R1 und R2 ist nichts anders geworden.', zweig(seiten(b2), 2)],
      [`a) Gleiche Spannung und gleicher Widerstand R1 heisst gleicher Strom. <b>I1 bleibt gleich</b>: ${f(A(i[0]))}.`, hebe(zweig(b2, 0), `I1 = ${A(i[0])}`)],
      ['b) Mit R3 gibt es einen Weg mehr. Der Strom kommt leichter durch. Darum wird <b>R kleiner</b>.', weg(b3, 0, 1, 2)],
      [`c) Der neue Zweig zieht ${eq(`${f('I3')} = ${p.u} V : ${om(p.r3)} = ${f(A(i[2]))}`)}. Alle drei addieren: ${eq(`${m('I')} = ${plus(i, 'A').teile} = ${m(A(I))}`)}`, RZ(knotenAn(tausche(b3, ['I', `I = ${A(I)}`])), `I = ${plus(i, 'A').teile}`, `I = ${A(I)}`)],
      [`Kontrolle: R vorher ${p.u} V : ${A(v)} ${gl(p.u / rd(v), rd(p.u / v))} ${om(p.u / v)}, nachher ${p.u} V : ${A(I)} ${gl(p.u / rd(I), rd(p.u / I))} ${om(p.u / I)}. R ist wirklich kleiner geworden.`, vergleich([['vorher', p.u / v, om(p.u / v)], ['nachher', p.u / I, om(p.u / I)]])],
    ], { alltag: 'Im Haus gleich: Steckst du ein Gerät dazu, leuchtet die Lampe gleich hell. Nur der Strom in der Zuleitung steigt.' });
  },

  // ---------- Gleiche Bauteile, Unterbruch ----------
  p13: (p) => {
    const il = 230 / p.rl, I = il * p.n, R = p.rl / p.n;
    const b = () => parallel(Array.from({ length: Math.min(p.n, 4) }, (_, k) => ({ name: p.n > 4 && k > 1 ? (k === 2 ? '…' : `L${p.n}`) : `L${k + 1}`, typ: 'lampe' as const, ...(k === 0 ? { wert: om(p.rl), i: 'I_L = ?' } : {}) })), { U: 'U = 230 V', I: 'I = ?' });
    const b1 = tausche(b, ['I_L = ?', `I_L = ${mA(il * 1000)}`]);
    return E([
      [gegGes(`${p.n} gleiche Lampen, je R_L = ${om(p.rl)}, ${l('U = 230 V')}`, `a) R, b) ${f('I_L')} in mA, c) ${m('I')}`), nurBis(b, 'mass')],
      [`Alle ${p.n} Lampen sind gleich, und jede hat die volle Spannung. Der Strom hat also ${p.n} gleich gute Wege. Es fliesst ${p.n}-mal so viel wie bei einer Lampe.`, seiten(nurBis(b, 'mass'))],
      [`a) ${p.n}-mal so viel Strom bei gleicher Spannung heisst: Der Widerstand ist ${p.n}-mal kleiner. ${eq(`R = R_L : n = ${om(p.rl)} : ${p.n} = ${om(R)}`)}`, RZ(ersatz(om(R), { U: 'U = 230 V', I: 'I = ?' }), `R = R_L : n = ${om(p.rl)} : ${p.n}`, `R = ${om(R)}`)],
      [`b) Eine Lampe allein: ${eq(`${f('I_L')} = ${l('230 V')} : ${om(p.rl)} = ${A(il, 4)} = ${f(mA(il * 1000))}`)}`, RZ(zweig(b1, 0), `I_L = U : R_L = 230 V : ${om(p.rl)}`, `I_L = ${A(il, 4)} = ${mA(il * 1000)}`)],
      [`c) In der Zuleitung fliesst der Strom von allen Lampen: ${eq(`${m('I')} = ${p.n} · ${A(il, 4)} = ${m(A(I))}`)}`, RZ(knotenAn(tausche(b1, ['I = ?', `I = ${A(I)}`])), `I = n · I_L = ${p.n} · ${A(il, 4)}`, `I = ${A(I)}`)],
      [`Kontrolle mit dem Ersatzwiderstand: 230 V : ${om(R)} ${gl(230 / rd(R), rd(I))} ${A(I)}. Beide Wege geben denselben Gesamtstrom.`, ersatz(om(R), { U: 'U = 230 V', I: `I = ${A(I)}` })],
    ]);
  },

  p14: (p) => {
    const R = (p.r * 1000) / p.n, z = Math.min(p.n, 4);
    const b = () => parallel(Array.from({ length: z }, (_, k) => ({ name: p.n > 4 && k === 2 ? '…' : 'R' + (p.n > 4 && k === 3 ? p.n : k + 1), wert: `${p.r} kΩ` })), { U: 'U' });
    return E([
      [gegGes(`${p.n} gleiche Widerstände, je ${p.r} kΩ, parallel`, 'R in Ω, im Kopf'), bisZweig(b, 1)],
      [`Ein Widerstand allein ist ein Weg für den Strom. Mit ${p.n} gleichen Widerständen gibt es ${p.n} gleiche Wege.`, weg(b, ...Array.from({ length: z }, (_, k) => k))],
      [`${p.n}-mal so viele Wege heisst ${p.n}-mal so viel Strom. Der Widerstand ist dann ${p.n}-mal kleiner. Du teilst also durch ${p.n}.`, Z(b, `R = R1 : ${p.n}`)],
      [`Vor dem Teilen in Ω umrechnen, das geht im Kopf leichter: ${p.r} kΩ = ${p.r * 1000} Ω.`, Z(b, `${p.r} kΩ = ${p.r * 1000} Ω`)],
      [`Rechnen: ${eq(`R = ${p.r * 1000} Ω : ${p.n} = ${om(R)}`)}${p.n === 4 ? '. Trick: Durch 4 heisst zweimal halbieren.' : p.n === 5 ? '. Trick: Durch 5 heisst durch 10 und mal 2.' : '. Das ist einfach die Hälfte.'}`, RZ(ersatz(om(R), { U: 'U' }), `R = ${p.r * 1000} Ω : ${p.n}`, `R = ${om(R)}`)],
      [`Kontrolle: ${p.n} · ${om(R)} = ${p.r * 1000} Ω. Und R ist kleiner als ein einzelner Widerstand.`, vergleich([['R1', p.r * 1000, `${p.r * 1000} Ω`], ['R', R, om(R)]])],
    ], { falle: 'Immer halbieren. Das stimmt nur bei genau zwei gleichen Widerständen.' });
  },

  p15: (p) => {
    const I0 = p.n * p.il, I = (p.n - 1) * p.il, ok = Array.from({ length: p.n }, (_, k) => k).filter((k) => k !== 1);
    const lam = (kaputt: boolean, I: string, alle = true) => () => parallel(Array.from({ length: p.n }, (_, k) => ({ name: 'L' + (k + 1), typ: kaputt && k === 1 ? ('offen' as const) : ('lampe' as const), i: kaputt && k === 1 ? undefined : k === 0 || alle ? `I_L = ${A(p.il)}` : undefined })), { U: 'U = 230 V', I });
    return E([
      [gegGes(`${p.n} gleiche Lampen, ${l('U = 230 V')}, ${f(`I_L = ${A(p.il)}`)} pro Lampe, L2 ist defekt`, `a) Was machen die anderen? b) ${m('I')} jetzt`), lam(true, 'I = ?', false)],
      [`Vorher: Alle ${p.n} Lampen brennen. In der Zuleitung fliessen ${p.n} · ${A(p.il)} = ${m(A(I0))}.`, Z(lam(false, `I = ${A(I0)}`), `vorher: I = ${p.n} · ${A(p.il)} = ${A(I0)}`)],
      ['L2 brennt durch: Der Glühdraht ist gerissen. Der Zweig 2 ist jetzt unterbrochen. Dort fliesst kein Strom mehr.', zweig(lam(true, 'I = ?'), 1)],
      ['Fahre den Stromweg von L1 mit dem Finger nach. Er geht nicht durch L2. L1 hängt weiter direkt an Plus und Minus.', weg(lam(true, 'I = ?'), 0)],
      [`a) Jede andere Lampe hat weiter ${l('230 V')} und zieht weiter ${f(A(p.il))}. Darum <b>leuchten sie gleich hell weiter</b>.`, seiten(lam(true, 'I = ?'))],
      [`b) Es bleiben ${p.n} − 1 = ${p.n - 1} Lampen: ${eq(`${m('I')} = ${p.n - 1} · ${A(p.il)} = ${m(A(I))}`)}`, RZ(zweig(lam(true, `I = ${A(I)}`), ...ok), `I = (n − 1) · I_L = ${p.n - 1} · ${A(p.il)}`, `I = ${A(I)}`)],
      [`Kontrolle: Vorher ${A(I0)}, jetzt ${A(I)}. Der Unterschied ist ${A(p.il)}, also genau der Strom von L2.`, vergleich([['vorher', I0, A(I0)], ['jetzt', I, A(I)]], C1)],
    ], { falle: 'An die alte Christbaumkette denken. Dort gehen alle aus, weil die Lampen in Reihe liegen.' });
  },

  // ---------- Praxis ----------
  p16: (p) => {
    const iw = 230 / p.rw, ifo = 230 / p.rf, il = 230 / p.rl, I = iw + ifo + il, raus = I > p.sich;
    const b = () => parallel([{ name: 'Wasserkocher', typ: 'heiz', wert: om(p.rw), i: 'I_W = ?' }, { name: 'Föhn', typ: 'heiz', wert: om(p.rf), i: 'I_F = ?' }, { name: 'Lampe', typ: 'lampe', wert: om(p.rl), i: 'I_L = ?' }], { U: 'U = 230 V', I: 'I = ?' });
    const b1 = tausche(b, ['I_W = ?', `I_W = ${A(iw)}`]), b2 = tausche(b1, ['I_F = ?', `I_F = ${A(ifo)}`], ['I_L = ?', `I_L = ${A(il)}`]);
    return E([
      [gegGes(`Wasserkocher ${om(p.rw)}, Föhn ${om(p.rf)}, Lampe ${om(p.rl)}, ${l('U = 230 V')}, Sicherung ${p.sich} A`, `a) ${f('I_W')}, b) ${m('I')}, c) Löst die Sicherung aus?`), nurBis(b, 'mass')],
      ['Eine Steckdosenleiste ist eine Parallelschaltung. Jede Buchse ist mit denselben zwei Leitungen verbunden. Jedes Gerät bekommt 230 V.', seiten(nurBis(b, 'mass'))],
      [`a) Nur der Wasserkocher: ${eq(`${f('I_W')} = ${l('230 V')} : ${om(p.rw)} = ${f(A(iw))}`)}`, RZ(zweig(b1, 0), `I_W = U : R_W = 230 V : ${om(p.rw)}`, `I_W = ${A(iw)}`)],
      [`Die anderen zwei Geräte gleich rechnen: Föhn 230 V : ${om(p.rf)} = ${f(A(ifo))}, Lampe 230 V : ${om(p.rl)} = ${f(A(il))}.`, Z(zweig(b2, 1, 2), `I_F = 230 V : ${om(p.rf)} = ${A(ifo)}`, `I_L = 230 V : ${om(p.rl)} = ${A(il)}`)],
      [`b) Durch die Zuleitung fliesst alles zusammen: ${eq(`${m('I')} = ${plus([iw, ifo, il], 'A').teile} = ${m(A(I))}`)}`, RZ(knotenAn(tausche(b2, ['I = ?', `I = ${A(I)}`])), `I = ${plus([iw, ifo, il], 'A').teile}`, `I = ${A(I)}`)],
      [`c) Die Sicherung sitzt in der Zuleitung und spürt den Gesamtstrom. ${A(I)} ist ${raus ? 'grösser' : 'kleiner'} als ${p.sich} A. <b>${raus ? 'Ja, sie löst aus.' : 'Nein, sie hält.'}</b>`, vergleich([['Sicherung', p.sich, `${p.sich} A`], ['I', I, A(I)]], C1)],
      [`Kontrolle: Der Wasserkocher allein (${A(iw)}) wäre ${iw < p.sich ? 'unter' : 'über'} ${p.sich} A. ${raus ? 'Erst die Summe der Geräte ist zu viel.' : 'Auch die Summe der Geräte bleibt darunter.'} Die Lampe spielt mit ${A(il)} kaum eine Rolle.`, summe([['I_W', iw, A(iw)], ['I_F', ifo, A(ifo)], ['I_L', il, A(il)]], ['I', I, A(I)])],
    ], { falle: 'Jedes Gerät einzeln mit der Sicherung vergleichen. Es zählt der Gesamtstrom.' });
  },

  p17: (p) => {
    const R = par(p.rl, p.rd), I = p.u / R, il = p.u / p.rl, id = p.u / p.rd, d = `Draht ${fmt(p.rd)} Ω`;
    const b = () => parallel([{ name: 'Lampe', typ: 'lampe', wert: om(p.rl) }, { name: d, typ: 'draht' }], { U: `U = ${p.u} V`, I: 'I = ?' });
    return E([
      [gegGes(`Lampe ${om(p.rl)}, Draht ${om(p.rd)}, ${l(`U = ${p.u} V`)}`, `a) Was passiert? b) R, c) ${m('I')}`), bisZweig(nurBis(b, 'mass'), 1)],
      [`Vorher hat der Strom nur einen Weg, durch die Lampe: ${p.u} V : ${om(p.rl)} = ${f(A(il))}. Alles ist normal.`, Z(weg(bisZweig(nurBis(b, 'mass'), 1), 0), `ohne Draht: I = ${p.u} V : ${om(p.rl)} = ${A(il)}`)],
      [`Der Draht verbindet Plus fast direkt mit Minus. Er hat nur ${om(p.rd)}. Das ist ein sehr leichter Weg neben der Lampe.`, hebe(seiten(b), d)],
      ['a) <b>Fast der ganze Strom</b> geht durch den Draht. Der Strom wird riesig. Das nennt man Kurzschluss. In der Praxis bricht die Spannung ein, und die Lampe geht fast aus.', weg(b, 1)],
      [`b) Produkt durch Summe: ${eq(`R = ${p.rl} · ${fmt(p.rd)} : (${p.rl} + ${fmt(p.rd)}) = ${om(R, 5)}`)}. Das ist noch etwas weniger als der Draht allein.`, RZ(ersatz(om(R, 5), { U: `U = ${p.u} V`, I: 'I = ?' }), `R = ${p.rl} · ${fmt(p.rd)} : (${p.rl} + ${fmt(p.rd)})`, `R = ${om(R, 5)}`)],
      [`c) ${eq(`${m('I')} = ${l(`${p.u} V`)} : ${om(R, 5)} = ${m(A(I))}`)}. Eine echte Batterie bremst etwas, weil sie selbst einen Innenwiderstand hat.`, RZ(ersatz(om(R, 5), { U: `U = ${p.u} V`, I: `I = ${A(I)}` }), `I = U : R = ${p.u} V : ${om(R, 5)}`, `I = ${A(I)}`)],
      [`Kontrolle: Draht ${p.u} V : ${om(p.rd)} = ${A(id)}, Lampe ${A(il)}. Zusammen ${gl(rd(id) + rd(il), rd(I)) === '=' ? '' : 'rund '}${A(I)}. Die Lampe macht fast nichts aus.`, summe([['Draht', id, A(id)], ['Lampe', il, A(il)]], ['I', I, A(I)])],
    ], { alltag: 'Warnung: Nie ein Werkzeug über die Batteriepole legen. Folge: Es glüht, es gibt Funken und Brandgefahr.' });
  },

  p18: (p) => {
    const i1 = 230 / p.r1, i2 = 230 / p.r2, I = i1 + i2, R = par(p.r1, p.r2);
    const h = (n: 1 | 2, i: string) => ({ name: `Heizdraht ${n}`, typ: 'heiz' as const, wert: `R${n} = ${om(n === 1 ? p.r1 : p.r2)}`, i });
    const o = (I: string) => ({ U: 'U = 230 V', I });
    const b3 = (I: string) => () => parallel([h(1, `I1 = ${A(i1)}`), h(2, `I2 = ${A(i2)}`)], o(I));
    return E([
      [gegGes(`R1 = ${om(p.r1)}, R2 = ${om(p.r2)}, ${l('U = 230 V')}`, 'Strom in Stufe 1, 2 und 3, dazu R in Stufe 3'), nurBis(b3('I'), 'mass')],
      ['Zeichne für jede Stufe nur, was eingeschaltet ist. In Stufe 1 ist das nur Heizdraht 1. Die ganze Spannung liegt an ihm.', einer(h(1, 'I1 = ?'), o('I = ?'))],
      [`a) Stufe 1: ${eq(`${m('I')} = ${l('230 V')} : ${om(p.r1)} = ${m(A(i1))}`)}`, RZ(einer(h(1, `I1 = ${A(i1)}`), o(`I = ${A(i1)}`)), `I = 230 V : ${om(p.r1)}`, `I = ${A(i1)}`)],
      [`b) Stufe 2, nur Heizdraht 2: ${eq(`${m('I')} = ${l('230 V')} : ${om(p.r2)} = ${m(A(i2))}`)}`, RZ(einer(h(2, `I2 = ${A(i2)}`), o(`I = ${A(i2)}`)), `I = 230 V : ${om(p.r2)}`, `I = ${A(i2)}`)],
      ['Stufe 3: Beide Drähte sind parallel. Jeder hat weiter 230 V. Darum bleiben die Ströme aus a) und b) genau gleich.', seiten(b3('I = ?'))],
      [`c) Am Knoten addieren: ${eq(`${m('I')} = ${plus([i1, i2], 'A').teile} = ${m(A(I))}`)}`, RZ(knotenAn(b3(`I = ${A(I)}`)), `I = I1 + I2 = ${plus([i1, i2], 'A').teile}`, `I = ${A(I)}`)],
      [`d) Ersatzwiderstand: ${eq(`R = ${p.r1} · ${p.r2} : (${p.r1} + ${p.r2}) = ${om(R)}`)}`, RZ(ersatz(om(R), o(`I = ${A(I)}`)), `R = ${p.r1} · ${p.r2} : (${p.r1} + ${p.r2})`, `R = ${om(R)}`)],
      [`Kontrolle: 230 V : ${om(R)} ${gl(230 / rd(R), rd(I))} ${A(I)}. Stufe 3 hat am meisten Strom und den kleinsten Widerstand. Darum heizt sie am stärksten.`, vergleich([['Stufe 1', i1, A(i1)], ['Stufe 2', i2, A(i2)], ['Stufe 3', I, A(I)]], C1)],
    ]);
  },

  // ---------- Fachkunde Elektrotechnik ----------
  p19: (p) => {
    const g1 = 1000 / p.r1, g2 = 1000 / p.r2, G = g1 + g2, R = 1000 / G, S = (x: number) => `${fmt(x)} mS`;
    const pl = (w1: string, w2: string) => () => parallel([{ name: 'R1', wert: w1 }, { name: 'R2', wert: w2 }], { titel: 'Zwei Widerstände parallel' });
    const b = pl(om(p.r1), om(p.r2));
    return E([
      [gegGes(`R1 = ${om(p.r1)}, R2 = ${om(p.r2)}`, 'G1, G2, G in mS und R'), b],
      ['Der Leitwert G ist der Kehrwert vom Widerstand: Er sagt, wie gut ein Zweig leitet. Einheit Siemens: 1 S = 1 : Ω, und 1 S = 1000 mS.', Z(zweig(b, 0), 'G1 = 1 : R1')],
      [`a) ${eq(`G1 = 1 : ${om(p.r1)} = ${fmt(g1 / 1000, 4)} S = ${S(g1)}`)}`, RZ(zweig(pl(S(g1), om(p.r2)), 0), `G1 = 1 : ${om(p.r1)} = ${fmt(g1 / 1000, 4)} S`, `G1 = ${S(g1)}`)],
      [`b) ${eq(`G2 = 1 : ${om(p.r2)} = ${fmt(g2 / 1000, 4)} S = ${S(g2)}`)}. R2 ist grösser und leitet darum schlechter.`, RZ(zweig(pl(S(g1), S(g2)), 1), `G2 = 1 : ${om(p.r2)} = ${fmt(g2 / 1000, 4)} S`, `G2 = ${S(g2)}`)],
      [`c) Zwei Wege leiten zusammen besser, also addieren: ${eq(`G = ${plus([g1, g2], 'mS').teile} = ${S(G)}`)}`, summe([['G1', g1, S(g1)], ['G2', g2, S(g2)]], ['G', G, S(G)], { teil: C2, ganz: CG })],
      [`d) Zurück zum Widerstand mit dem Kehrwert: ${eq(`R = 1 : ${fmt(G / 1000, 4)} S = ${om(R)}`)}`, RZ(ersatz(om(R)), `R = 1 : G = 1 : ${fmt(G / 1000, 4)} S`, `R = ${om(R)}`)],
      [`Kontrolle mit Produkt durch Summe: ${p.r1} · ${p.r2} : (${p.r1} + ${p.r2}) = ${p.r1 * p.r2} : ${p.r1 + p.r2} = ${om(R)}. Gleich, und kleiner als ${om(Math.min(p.r1, p.r2))}.`, vergleich([['R1', p.r1, om(p.r1)], ['R2', p.r2, om(p.r2)], ['R', R, om(R)]])],
    ]);
  },

  p20: (p) => {
    const I = p.n * p.il, R1 = p.u / p.il, R = R1 / p.n, z = Math.min(p.n, 4), mehr = p.n > 4;
    const b = (i?: string, I = 'I = ?') => () => parallel(Array.from({ length: z }, (_, k) => ({ name: mehr && k === 2 ? '…' : `E${mehr && k === 3 ? p.n : k + 1}`, typ: 'lampe' as const, wert: `${p.u} V / ${fmt(p.il)} A`, i })), { U: `U = ${p.u} V`, I });
    return E([
      [gegGes(`${p.n} Lampen ${p.u} V / ${fmt(p.il)} A, ${l(`U = ${p.u} V`)}`, `a) ${m('I')}, b) R1 einer Lampe, c) R`), nurBis(b(), 'mass')],
      [`Lies den Aufdruck: Bei ${l(`${p.u} V`)} zieht eine Lampe ${f(`${fmt(p.il)} A`)}. Parallel bekommt jede Lampe genau diese ${p.u} V. Also zieht jede ihren Nennstrom.`, seiten(b(`I1 = ${A(p.il)}`))],
      [`a) In der Zuleitung fliesst die Summe von ${p.n} gleichen Strömen: ${eq(`${m('I')} = ${p.n} · ${A(p.il)} = ${m(A(I))}`)}`, RZ(knotenAn(b(`I1 = ${A(p.il)}`, `I = ${A(I)}`)), `I = n · I1 = ${p.n} · ${A(p.il)}`, `I = ${A(I)}`)],
      [`b) Für eine Lampe nimmst du <b>ihren</b> Strom, nicht den Gesamtstrom: ${eq(`R1 = ${l(`${p.u} V`)} : ${f(A(p.il))} = ${om(R1)}`)}`, RZ(zweig(b(`I1 = ${A(p.il)}`, `I = ${A(I)}`), 0), `R1 = U : I1 = ${p.u} V : ${A(p.il)}`, `R1 = ${om(R1)}`)],
      [`c) ${p.n} gleiche Wege machen den Widerstand ${p.n}-mal kleiner: ${eq(`R = ${om(R1)} : ${p.n} = ${om(R)}`)}`, RZ(ersatz(om(R), { U: `U = ${p.u} V`, I: `I = ${A(I)}` }), `R = R1 : n = ${om(R1)} : ${p.n}`, `R = ${om(R)}`)],
      [`Kontrolle: U : I = ${p.u} V : ${A(I)} ${gl(p.u / rd(I), rd(R))} ${om(R)}. Das ist derselbe Ersatzwiderstand.`, summe(Array.from({ length: p.n }, (_, k) => [`E${k + 1}`, p.il, A(p.il)] as [string, number, string]), ['I', I, A(I)])],
    ]);
  },

  p21: (p) => {
    const i1 = (p.u / p.r1) * 1000, i2 = (p.u / p.r2) * 1000, v = p.r2 / p.r1;
    const b = () => parallel([{ name: 'R1', wert: om(p.r1), i: 'I1 = ?' }, { name: 'R2', wert: om(p.r2), i: 'I2 = ?' }], { U: `U = ${p.u} V`, I: 'I' });
    const b1 = tausche(b, ['I1 = ?', `I1 = ${mA(i1)}`]), b2 = tausche(b1, ['I2 = ?', `I2 = ${mA(i2)}`]);
    return E([
      [gegGes(`R1 = ${om(p.r1)}, R2 = ${om(p.r2)}, ${l(`U = ${p.u} V`)}`, `${f('I1')} und ${f('I2')} in mA, Verhältnis I1 : I2`), nurBis(b, 'mass')],
      [`Zuerst schätzen: An beiden liegt ${l(`${p.u} V`)}. R1 ist der kleinere Widerstand, also der leichtere Weg. I1 muss grösser sein als I2.`, seiten(nurBis(b, 'mass'))],
      [`a) ${eq(`${f('I1')} = ${p.u} V : ${om(p.r1)} = ${A(i1 / 1000, 4)} = ${f(mA(i1))}`)}`, RZ(zweig(b1, 0), `I1 = ${p.u} V : ${om(p.r1)} = ${A(i1 / 1000, 4)}`, `I1 = ${mA(i1)}`)],
      [`b) ${eq(`${f('I2')} = ${p.u} V : ${om(p.r2)} = ${A(i2 / 1000, 4)} = ${f(mA(i2))}`)}`, RZ(zweig(b2, 1), `I2 = ${p.u} V : ${om(p.r2)} = ${A(i2 / 1000, 4)}`, `I2 = ${mA(i2)}`)],
      [`c) Verhältnis heisst teilen. Die mA kürzen sich weg: ${eq(`I1 : I2 = ${mA(i1)} : ${mA(i2)} ${gl(rd(i1) / rd(i2), rd(v))} ${fmt(v)}`)}. Durch R1 fliesst ${fmt(v)}-mal so viel.`, vergleich([['I1', i1, mA(i1)], ['I2', i2, mA(i2)]], CF)],
      [`Kontrolle mit den Widerständen, aber <b>umgekehrt</b>: R2 : R1 = ${p.r2} : ${p.r1} ${gl(v, rd(v))} ${fmt(v)}. Gleiches Verhältnis. Darum gilt I1 : I2 = R2 : R1.`, vergleich([['R1', p.r1, om(p.r1)], ['R2', p.r2, om(p.r2)]])],
    ], { falle: 'I1 : I2 = R1 : R2 schreiben. Kleiner Widerstand, grosser Strom: Die Nummern drehen sich um.' });
  },

  p22: (p) => {
    const i5 = p.i1 + p.i2 - p.i3 - p.i4;
    const b = () => knoten([{ name: `I1 = ${A(p.i1)}`, rein: true }, { name: `I3 = ${A(p.i3)}`, rein: false }, { name: `I4 = ${A(p.i4)}`, rein: false }, { name: 'I5 = ?', rein: false }, { name: `I2 = ${A(p.i2)}`, rein: true }]);
    const zu = p.i1 + p.i2;
    return E([
      [gegGes(`zum Knoten: ${f(`I1 = ${A(p.i1)}`)}, ${f(`I2 = ${A(p.i2)}`)}; weg: ${f(`I3 = ${A(p.i3)}`)}, ${f(`I4 = ${A(p.i4)}`)}`, `${f('I5')}, fliesst weg vom Knoten`), b],
      [`Schau auf die Pfeilspitzen. Zum Punkt zeigen nur I1 und I2. Das kommt herein: ${A(p.i1)} + ${A(p.i2)} = ${f(A(zu))}.`, Z(hebe(b, `I1 = ${A(p.i1)}`, `I2 = ${A(p.i2)}`), `fliesst zu: ${A(p.i1)} + ${A(p.i2)} = ${A(zu)}`)],
      [`Weg vom Punkt zeigen I3, I4 und I5. Diese drei müssen zusammen auch ${f(A(zu))} ergeben. Im Knoten bleibt kein Strom stecken.`, hebe(b, `I3 = ${A(p.i3)}`, `I4 = ${A(p.i4)}`, 'I5 = ?')],
      ['Umstellen nach I5: Auf beiden Seiten I3 und I4 abziehen. Dann steht I5 = I1 + I2 − I3 − I4.', bilanz([['I1', p.i1, A(p.i1)], ['I2', p.i2, A(p.i2)]], [['I3', p.i3, A(p.i3)], ['I4', p.i4, A(p.i4)], ['I5', i5, '?']])],
      [`Einsetzen: ${eq(`${f('I5')} = ${A(p.i1)} + ${A(p.i2)} − ${A(p.i3)} − ${A(p.i4)} = ${f(A(i5))}`)}`, RZ(tausche(b, ['I5 = ?', `I5 = ${A(i5)}`]), `I5 = ${A(zu)} − ${A(p.i3)} − ${A(p.i4)}`, `I5 = ${A(i5)}`)],
      [`Kontrolle: Hinein ${A(zu)}. Hinaus ${A(p.i3)} + ${A(p.i4)} + ${A(i5)} = ${A(p.i3 + p.i4 + i5)}. Beide Seiten sind gleich.`, bilanz([['I1', p.i1, A(p.i1)], ['I2', p.i2, A(p.i2)]], [['I3', p.i3, A(p.i3)], ['I4', p.i4, A(p.i4)], ['I5', i5, A(i5)]])],
    ], { lesen: ['Pfeil zeigt zum Punkt: Der Strom fliesst zu.', 'Pfeil zeigt weg vom Punkt: Der Strom fliesst ab.'] });
  },

  p23: () => {
    const b = (I: string) => () => parallel([{ name: 'E1', typ: 'lampe', i: '1 Teil' }, { name: 'E2', typ: 'lampe', i: '1 Teil' }, { name: 'E3 (neu)', typ: 'lampe', i: '1 Teil' }], { U: 'U fest', I });
    return E([
      ['Die Frage: Was machen Strom und Ersatzwiderstand, wenn du Lampen parallel dazuschaltest? Anfang: Eine Lampe zieht einen Teil Strom.', bisZweig(b('1 Teil'), 1)],
      ['Zweite Lampe dazu. Sie hängt an denselben zwei Leitungen und bekommt die gleiche Spannung. Also zieht auch sie einen Teil Strom.', zweig(bisZweig(b('2 Teile'), 2), 1)],
      ['a) Mit der dritten Lampe sind es drei Teile. Die alten Lampen verlieren nichts. Der Strom I in der Zuleitung <b>wird grösser</b>.', zweig(b('3 Teile'), 2)],
      ['b) Jetzt R = U : I. U bleibt fest, I ist grösser. Teilst du durch eine grössere Zahl, wird das Resultat kleiner. R <b>wird kleiner</b>.', Z(weg(b('3 Teile'), 0, 1, 2), 'R = U : I', 'U gleich, I grösser: R kleiner')],
      ['Warum teilt sich nicht einfach der alte Strom auf? Dann hätte jede Lampe weniger und würde dunkler. Das passiert nicht, denn an jeder liegt die volle Spannung.', seiten(b('3 Teile'))],
    ]);
  },
};
