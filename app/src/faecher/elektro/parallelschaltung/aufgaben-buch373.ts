// Aufgaben nach Elektro-Rechenbuch 3.7.3 «Parallelschaltung von Widerständen» (Aufgaben 4 bis 17), eigene Werte (p41 bis p48).
// Die Rechenwege sind in tests/elektro-parallel-buch.test.ts mit den Buchwerten geprüft.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { parallel } from './bilder';
import { einzelR, fehltR, parallelR, st, vorherR } from './rechnen';

const RB = 'nach Elektro-Rechenbuch 3.7.3, Aufgabe ';
const z = (x: number) => fmt(x, st(x));
const E12K = [1, 1.5, 2.2, 3.3, 4.7, 5.6, 6.8, 8.2];
const summe = (a: number[]) => a.reduce((x, y) => x + y, 0);

export const AUFGABEN_BUCH373: Task[] = sauber([
  task({
    id: 'p41', karte: 'ersatz', stufe: 3, familie: 'umgekehrt', src: RB + '4 und 5 (eigene Werte)',
    title: 'Vierter Widerstand für einen gewünschten Ersatzwiderstand',
    gen: () => { const [r1, r2, r3, R] = pick([[20, 30, 60, 5], [12, 24, 8, 3], [40, 60, 120, 15], [36, 45, 60, 10], [15, 30, 10, 4], [18, 36, 12, 5]]); return { r1, r2, r3, R }; },
    draw: (p) => parallel([{ name: 'R1', wert: `${p.r1} Ω` }, { name: 'R2', wert: `${p.r2} Ω` }, { name: 'R3', wert: `${p.r3} Ω` }, { name: 'R4', wert: '? Ω' }], { U: 'U', I: 'I', titel: 'Vier Widerstände parallel' }),
    text: (p) => `Drei Widerstände R1 = ${p.r1} Ω, R2 = ${p.r2} Ω und R3 = ${p.r3} Ω sind parallel geschaltet. Mit einem vierten Widerstand R4 soll der Ersatzwiderstand R = ${p.R} Ω werden. a) Wie gross ist der Ersatzwiderstand ohne R4? b) Wie gross muss R4 sein?`,
    asks: (p) => [{ k: 'a) R ohne R4', unit: 'Ω', v: parallelR(p.r1, p.r2, p.r3) }, { k: 'b) R4', unit: 'Ω', v: fehltR(p.R, p.r1, p.r2, p.r3) }],
    fehler: (p) => {
      const v = parallelR(p.r1, p.r2, p.r3);
      return [
        { ask: 0, v: p.r1 + p.r2 + p.r3, msg: 'Addieren gilt in Reihe. Parallel addierst du die Kehrwerte.' },
        { ask: 1, v: v - p.R, msg: 'Widerstände abziehen geht nur in Reihe. Parallel ziehst du die Kehrwerte ab.' },
        { ask: 1, v: 1 / fehltR(p.R, p.r1, p.r2, p.r3), msg: 'Das ist erst der Leitwert 1 : R4. Nimm noch den Kehrwert.' },
      ];
    },
    tipps: () => ['Arbeite mit Kehrwerten (Leitwerten). Die darfst du addieren und abziehen.', '1 : R4 = 1 : R − 1 : R1 − 1 : R2 − 1 : R3.', 'Am Schluss den Kehrwert nehmen. Auf dem Taschenrechner: Taste x⁻¹.'],
    loesung: (p) => {
      const g = 1 / parallelR(p.r1, p.r2, p.r3), R4 = fehltR(p.R, p.r1, p.r2, p.r3);
      return [
        `Formel ohne Zahlen: ${eq('1 : R4 = 1 : R − 1 : R1 − 1 : R2 − 1 : R3')}`,
        `a) ${eq(`G = 1 : ${p.r1} Ω + 1 : ${p.r2} Ω + 1 : ${p.r3} Ω = ${fmt(g, 4)} S`)}, also ${eq(`R = 1 : G = ${fmt(1 / g)} Ω`)}`,
        `b) ${eq(`1 : R4 = 1 : ${p.R} Ω − ${fmt(g, 4)} S = ${fmt(1 / R4, 4)} S`)}, also ${eq(`R4 = ${fmt(R4)} Ω`)}`,
        `Probe: R = ${p.R} Ω ist kleiner als der kleinste Teilwiderstand.`,
      ];
    },
  }),

  task({
    id: 'p42', karte: 'strom', stufe: 2, familie: 'kette', src: RB + '6 (eigene Werte)',
    title: 'Leiterplatte: Ein Teilstrom ist bekannt',
    gen: () => ({ r: mischen(E12K).slice(0, 4), i4: pick([1.5, 2.5, 3, 4]) }),
    draw: (p) => parallel(p.r.map((r: number, k: number) => ({ name: `R${k + 1}`, wert: `${fmt(r)} kΩ`, i: k === 3 ? `I4 = ${fmt(p.i4)} mA` : `I${k + 1} = ?` })), { U: 'U = ?', I: 'I = ?', titel: 'Vier Widerstände auf einer Leiterplatte' }),
    text: (p) => `Auf einer Leiterplatte sind vier Widerstände parallel geschaltet: R1 = ${fmt(p.r[0])} kΩ, R2 = ${fmt(p.r[1])} kΩ, R3 = ${fmt(p.r[2])} kΩ und R4 = ${fmt(p.r[3])} kΩ. Durch R4 fliessen ${f('I4 = ' + fmt(p.i4) + ' mA')}. Berechne a) die Spannung, b) die anderen Teilströme, c) den Gesamtstrom und d) den Ersatzwiderstand in Ω.`,
    asks: (p) => {
      const U = p.r[3] * p.i4, i = p.r.map((r: number) => U / r), I = summe(i);
      return [
        { k: 'a) U', unit: 'V', v: U, d: st(U) },
        ...[0, 1, 2].map((k) => ({ k: `b) I${k + 1}`, unit: 'mA', v: i[k], d: st(i[k]) })),
        { k: 'c) I', unit: 'mA', v: I, d: st(I) },
        { k: 'd) R', unit: 'Ω', v: (U / I) * 1000 },
      ];
    },
    fehler: (p) => {
      const U = p.r[3] * p.i4;
      return [
        { ask: 1, v: (p.i4 * p.r[0]) / p.r[3], msg: 'Verhältnis verkehrt: Der grössere Widerstand bekommt den kleineren Strom. I1 = U : R1.' },
        { ask: 4, v: U / summe(p.r), msg: 'Du hast mit R1 + R2 + R3 + R4 gerechnet. Addiere die Teilströme.' },
        { ask: 5, v: summe(p.r) * 1000, msg: 'Das ist die Reihenschaltung. Parallel: R = U : I.' },
      ];
    },
    tipps: () => ['Bei R4 kennst du Strom und Widerstand. Das gibt die Spannung.', 'Diese Spannung liegt an allen vier Widerständen.', 'kΩ und mA passen zusammen: kΩ · mA = V und V : kΩ = mA.'],
    loesung: (p) => {
      const U = p.r[3] * p.i4, i = p.r.map((r: number) => U / r), I = summe(i);
      return [
        `Formel ohne Zahlen: ${eq('U = R4 · I4')}, ${eq('I1 = U : R1')}, ${eq('I = I1 + I2 + I3 + I4')}, ${eq('R = U : I')}`,
        `a) ${eq(`${l('U')} = ${fmt(p.r[3])} kΩ · ${fmt(p.i4)} mA = ${l(z(U) + ' V')}`)}`,
        `b) ${[0, 1, 2].map((k) => eq(`${f('I' + (k + 1))} = ${z(U)} V : ${fmt(p.r[k])} kΩ = ${f(z(i[k]) + ' mA')}`)).join(', ')}`,
        `c) ${eq(`${m('I')} = (${i.map(z).join(' + ')}) mA = ${m(z(I) + ' mA')}`)}`,
        `d) ${eq(`R = ${z(U)} V : ${z(I)} mA = ${fmt(U / I, 3)} kΩ = ${fmt((U / I) * 1000)} Ω`)}`,
      ];
    },
  }),

  task({
    id: 'p43', karte: 'strom', stufe: 2, familie: 'kette', src: RB + '7, 8 und 10 (eigene Werte)',
    title: 'Ersatzwiderstand aus gemischten Angaben',
    gen: () => { const [r1, r2, i1, i3] = pick([[40, 80, 4, 5], [20, 50, 5, 3], [24, 60, 5, 4], [15, 45, 6, 2.5], [50, 25, 2, 1.5], [36, 48, 4, 2]]); return { r1, r2, i1, i3 }; },
    draw: (p) => parallel([{ name: 'R1', wert: `${p.r1} Ω`, i: `I1 = ${fmt(p.i1)} A` }, { name: 'R2', wert: `${p.r2} Ω`, i: 'I2 = ?' }, { name: 'R3', wert: '? Ω', i: `I3 = ${fmt(p.i3)} A` }], { U: 'U = ?', I: 'I = ?' }),
    text: (p) => `Drei Widerstände sind parallel geschaltet. Du kennst nur einen Teil der Werte: R1 = ${p.r1} Ω mit ${f('I1 = ' + fmt(p.i1) + ' A')}, R2 = ${p.r2} Ω und ${f('I3 = ' + fmt(p.i3) + ' A')}. Berechne a) die Spannung, b) den Teilstrom I2, c) den Gesamtstrom und d) den Ersatzwiderstand.`,
    asks: (p) => {
      const U = p.r1 * p.i1, i2 = U / p.r2, I = p.i1 + i2 + p.i3;
      return [{ k: 'a) U', unit: 'V', v: U }, { k: 'b) I2', unit: 'A', v: i2 }, { k: 'c) I', unit: 'A', v: I }, { k: 'd) R', unit: 'Ω', v: U / I }];
    },
    fehler: (p) => [
      { ask: 1, v: (p.i1 * p.r2) / p.r1, msg: 'Verhältnis verkehrt. Der grössere Widerstand bekommt den kleineren Strom: I2 = U : R2.' },
      { ask: 3, v: parallelR(p.r1, p.r2), msg: 'R3 fehlt in deiner Rechnung. Nimm R = U : I mit dem ganzen Strom.' },
    ],
    tipps: () => ['Suche den Zweig, in dem du Strom und Widerstand kennst.', 'U = R1 · I1. Diese Spannung gilt für alle Zweige.', 'R = U : I. R3 musst du dafür gar nicht ausrechnen.'],
    loesung: (p) => {
      const U = p.r1 * p.i1, i2 = U / p.r2, I = p.i1 + i2 + p.i3;
      return [
        `Formel ohne Zahlen: ${eq('U = R1 · I1')}, ${eq('I2 = U : R2')}, ${eq('I = I1 + I2 + I3')}, ${eq('R = U : I')}`,
        `a) ${eq(`${l('U')} = ${p.r1} Ω · ${fmt(p.i1)} A = ${l(fmt(U) + ' V')}`)}`,
        `b) ${eq(`${f('I2')} = ${fmt(U)} V : ${p.r2} Ω = ${f(fmt(i2) + ' A')}`)}`,
        `c) ${eq(`${m('I')} = ${fmt(p.i1)} A + ${fmt(i2)} A + ${fmt(p.i3)} A = ${m(fmt(I) + ' A')}`)}`,
        `d) ${eq(`R = ${fmt(U)} V : ${fmt(I)} A = ${fmt(U / I)} Ω`)}`,
      ];
    },
  }),

  task({
    id: 'p44', karte: 'strom', stufe: 2, familie: 'waswaere', src: RB + '9 (eigene Werte)',
    title: 'Ein Widerstand wird ausgetauscht',
    gen: () => { const [u, r1, r2, r3, neu] = pick([[60, 40, 120, 100, 30], [48, 32, 96, 120, 24], [24, 30, 40, 60, 12], [100, 50, 80, 200, 40], [12, 10, 20, 60, 15]]); return { u, r1, r2, r3, neu, o: ord(3) }; },
    draw: (p) => parallel([{ name: 'R1', i: 'I1 = ?' }, { name: 'R2', wert: `${p.r2} Ω`, i: 'I2' }, { name: 'R3', wert: `${p.r3} Ω`, i: 'I3' }], { U: `U = ${p.u} V`, I: `I = ${fmt(p.u / parallelR(p.r1, p.r2, p.r3))} A` }),
    text: (p) => `Drei Widerstände liegen parallel an ${l('U = ' + p.u + ' V')}. Der Gesamtstrom ist ${m('I = ' + fmt(p.u / parallelR(p.r1, p.r2, p.r3)) + ' A')}. R2 = ${p.r2} Ω, R3 = ${p.r3} Ω. a) Wie gross ist der Teilstrom I1? Nun wird R3 gegen einen Widerstand mit ${p.neu} Ω ausgetauscht. b) Was passiert mit I1 und I2? c) Wie gross ist der neue Gesamtstrom?`,
    asks: (p) => [
      { k: 'a) I1', unit: 'A', v: p.u / p.r1 },
      W('b) I1 und I2', p.o[0], 'beide bleiben gleich', [
        ['beide werden kleiner', 'R3 nimmt den anderen nichts weg. An R1 und R2 liegt weiter die volle Spannung.'],
        ['beide werden grösser', 'Grösser wird nur I3 und damit der Gesamtstrom.'],
      ]),
      { k: 'c) I neu', unit: 'A', v: p.u / parallelR(p.r1, p.r2, p.neu) },
    ],
    fehler: (p) => [{ ask: 0, v: p.u / parallelR(p.r1, p.r2, p.r3) / 3, msg: 'Der Strom teilt sich nur bei gleichen Widerständen gleichmässig auf. Rechne I2 und I3 aus und zieh sie von I ab.' }],
    tipps: () => ['I2 = U : R2 und I3 = U : R3 kannst du direkt rechnen.', 'I1 = I − I2 − I3.', 'Beim Austauschen ändert sich nur der Strom im Zweig 3.'],
    loesung: (p) => {
      const i1 = p.u / p.r1, i2 = p.u / p.r2, i3 = p.u / p.r3, n = p.u / p.neu;
      return [
        `Formel ohne Zahlen: ${eq('I1 = I − I2 − I3')}, ${eq('I2 = U : R2')}, ${eq('I3 = U : R3')}`,
        `${eq(`${f('I2')} = ${p.u} V : ${p.r2} Ω = ${f(fmt(i2) + ' A')}`)}, ${eq(`${f('I3')} = ${p.u} V : ${p.r3} Ω = ${f(fmt(i3) + ' A')}`)}`,
        `a) ${eq(`${f('I1')} = ${fmt(i1 + i2 + i3)} A − ${fmt(i2)} A − ${fmt(i3)} A = ${f(fmt(i1) + ' A')}`)}`,
        'b) I1 und I2 bleiben gleich. Die Spannung und die Widerstände R1 und R2 haben sich nicht geändert.',
        `c) ${eq(`${f('I3')} = ${p.u} V : ${p.neu} Ω = ${f(fmt(n) + ' A')}`)}, ${eq(`${m('I')} = ${fmt(i1)} A + ${fmt(i2)} A + ${fmt(n)} A = ${m(fmt(i1 + i2 + n) + ' A')}`)}`,
      ];
    },
  }),

  task({
    id: 'p45', karte: 'gleich', stufe: 2, familie: 'rechnen', src: RB + '11, 12 und 14 (eigene Werte)',
    title: 'Festzelt: Lichterketten aus parallelen Lampen',
    gen: () => ({ s: pick([2, 3, 5]), n: pick([10, 15, 20]), RL: pick([1200, 1500, 2400, 3000]) }),
    draw: (p) => parallel(Array.from({ length: Math.min(p.s, 3) }, (_, k) => ({ name: k === 2 && p.s > 3 ? `Kette 3 bis ${p.s}` : `Kette ${k + 1}`, wert: `je ${p.n} Lampen` })), { U: 'U = 230 V', I: 'I = ?', titel: 'Lichterketten parallel am Netz' }),
    text: (p) => `In einem Festzelt hängen ${p.s} Lichterketten parallel an ${l('U = 230 V')}. Jede Kette hat ${p.n} Lampen, die ebenfalls parallel geschaltet sind. Eine Lampe hat im Betrieb ${p.RL} Ω. Berechne den Ersatzwiderstand a) einer Kette und b) aller Ketten. c) Wie gross ist der Gesamtstrom?`,
    asks: (p) => [
      { k: 'a) R einer Kette', unit: 'Ω', v: p.RL / p.n },
      { k: 'b) R aller Ketten', unit: 'Ω', v: p.RL / p.n / p.s },
      { k: 'c) I', unit: 'A', v: (230 * p.n * p.s) / p.RL },
    ],
    fehler: (p) => [
      { ask: 0, v: p.RL * p.n, msg: 'Mal n gilt in Reihe. Parallel teilst du durch die Anzahl: R = R1 : n.' },
      { ask: 1, v: (p.RL / p.n) * p.s, msg: 'Auch die Ketten hängen parallel. Teile nochmals durch die Anzahl.' },
      { ask: 2, v: (230 * p.n) / p.RL, msg: 'Das ist der Strom einer einzigen Kette.' },
    ],
    tipps: () => ['Alle Lampen sind gleich. Dann gilt R = R1 : n.', 'Die Ketten sind wieder gleiche Widerstände parallel. Nochmals teilen.', 'I = U : R mit dem Ersatzwiderstand aller Ketten.'],
    loesung: (p) => {
      const k = p.RL / p.n, R = k / p.s;
      return [
        `Formel ohne Zahlen: ${eq('R = R1 : n')}, ${eq('I = U : R')}`,
        `a) ${eq(`R = ${p.RL} Ω : ${p.n} = ${fmt(k)} Ω`)}`,
        `b) ${eq(`R = ${fmt(k)} Ω : ${p.s} = ${fmt(R)} Ω`)}`,
        `c) ${eq(`${m('I')} = 230 V : ${fmt(R)} Ω = ${m(fmt(230 / R) + ' A')}`)}`,
      ];
    },
  }),

  task({
    id: 'p46', karte: 'gleich', stufe: 3, familie: 'umgekehrt', src: RB + '15 (eigene Werte)',
    title: 'Heizgerät zurückschalten: R ändert sich',
    gen: () => { const [n, k, R1] = pick([[4, 2, 48], [6, 3, 72], [5, 3, 60], [6, 2, 90], [4, 3, 84], [5, 2, 70]]); return { n, k, dR: R1 / k - R1 / n }; },
    draw: (p) => parallel(Array.from({ length: 3 }, (_, i) => ({ name: i === 2 ? `Nr. 3 bis ${p.n}` : `Nr. ${i + 1}`, typ: 'heiz' as const, wert: 'R1 = ? Ω' })), { U: 'U', I: 'I', titel: 'Heizgerät mit gleichen Widerständen' }),
    text: (p) => `Ein Heizgerät hat ${p.n} gleiche Widerstände, die man einzeln parallel schalten kann. Schaltet man von ${p.n} auf ${p.k} Widerstände zurück, wird der Ersatzwiderstand um ${fmt(p.dR)} Ω grösser. Berechne a) einen einzelnen Widerstand, b) den Ersatzwiderstand bei ${p.n} und c) bei ${p.k} Widerständen.`,
    asks: (p) => {
      const R1 = einzelR(p.dR, p.n, p.k);
      return [{ k: 'a) R1', unit: 'Ω', v: R1 }, { k: `b) R bei ${p.n}`, unit: 'Ω', v: R1 / p.n }, { k: `c) R bei ${p.k}`, unit: 'Ω', v: R1 / p.k }];
    },
    fehler: (p) => [{ ask: 0, v: p.dR * (p.n - p.k), msg: 'Die Änderung ist R1 : k − R1 : n. Sie hat nichts mit der Anzahl der weggeschalteten Widerstände allein zu tun.' }],
    tipps: (p) => ['Schreibe beide Ersatzwiderstände mit R1 auf: R = R1 : n.', `Der Unterschied ist bekannt: R1 : ${p.k} − R1 : ${p.n} = ${fmt(p.dR)} Ω.`, `Klammere R1 aus und rechne 1 : ${p.k} − 1 : ${p.n} als Bruch.`],
    loesung: (p) => {
      const R1 = einzelR(p.dR, p.n, p.k);
      return [
        `Formel ohne Zahlen: ${eq('R1 = ΔR · n · k : (n − k)')}, aus ${eq('ΔR = R1 : k − R1 : n')} (n = Anzahl vorher, k = Anzahl nachher)`,
        `a) ${eq(`R1 = ${fmt(p.dR)} Ω · ${p.n} · ${p.k} : (${p.n} − ${p.k}) = ${fmt(R1)} Ω`)}`,
        `b) ${eq(`R = ${fmt(R1)} Ω : ${p.n} = ${fmt(R1 / p.n)} Ω`)}`,
        `c) ${eq(`R = ${fmt(R1)} Ω : ${p.k} = ${fmt(R1 / p.k)} Ω`)}`,
        `Probe: ${eq(`${fmt(R1 / p.k)} Ω − ${fmt(R1 / p.n)} Ω = ${fmt(p.dR)} Ω`)}`,
      ];
    },
  }),

  task({
    id: 'p47', karte: 'strom', stufe: 3, familie: 'kette', knobel: true, src: RB + '16 (eigene Werte)',
    title: 'Versuchsschaltung: fünfter Widerstand dazu',
    gen: () => {
      const [i1, i2, i3, i4, u, dR] = pick([[2, 3, 4, 1, 12, 240], [3, 2, 6, 1, 18, 300], [4, 6, 2, 3, 24, 320], [1, 3, 1.5, 0.5, 9, 250]]);
      return { i1, i2, i3, i4, u, dR };
    },
    draw: (p) => parallel([{ name: 'R1', i: `I1 = ${fmt(p.i1)} mA` }, { name: 'R2', i: `I2 = ${fmt(p.i2)} mA` }, { name: 'R3', wert: `${fmt(p.u / p.i3)} kΩ`, i: 'I3 = ?' }, { name: 'R4', i: `I4 = ${fmt(p.i4)} mA` }], { U: 'U = ?', I: `I = ${fmt(p.i1 + p.i2 + p.i3 + p.i4)} mA`, titel: 'Versuchsschaltung' }),
    text: (p) => `In die Schaltung fliessen ${m('I = ' + fmt(p.i1 + p.i2 + p.i3 + p.i4) + ' mA')}. Bekannt sind ${f(`I1 = ${fmt(p.i1)} mA`)}, ${f(`I2 = ${fmt(p.i2)} mA`)}, ${f(`I4 = ${fmt(p.i4)} mA`)} und R3 = ${fmt(p.u / p.i3)} kΩ. Berechne a) I3, b) die Spannung U und c) den Ersatzwiderstand. Ein fünfter Widerstand R5 kommt parallel dazu. Der Ersatzwiderstand wird um ${p.dR} Ω kleiner. d) Wie gross ist R5?`,
    asks: (p) => {
      const R = (p.u / (p.i1 + p.i2 + p.i3 + p.i4)) * 1000;
      return [{ k: 'a) I3', unit: 'mA', v: p.i3 }, { k: 'b) U', unit: 'V', v: p.u }, { k: 'c) R', unit: 'Ω', v: R }, { k: 'd) R5', unit: 'Ω', v: fehltR(R - p.dR, R) }];
    },
    fehler: (p) => {
      const R = (p.u / (p.i1 + p.i2 + p.i3 + p.i4)) * 1000;
      return [
        { ask: 3, v: p.dR, msg: 'Das ist nur die Änderung. R5 rechnest du mit Kehrwerten: 1 : R5 = 1 : R_neu − 1 : R.' },
        { ask: 3, v: R - p.dR, msg: 'Das ist der neue Ersatzwiderstand. R5 selbst ist grösser.' },
      ];
    },
    tipps: () => ['Knotenregel: I3 = I − I1 − I2 − I4.', 'U = R3 · I3. Damit ist R = U : I.', 'Neu: R_neu = R − ΔR. Dann 1 : R5 = 1 : R_neu − 1 : R.'],
    loesung: (p) => {
      const I = p.i1 + p.i2 + p.i3 + p.i4, R = (p.u / I) * 1000, Rn = R - p.dR, R5 = fehltR(Rn, R);
      return [
        `Formel ohne Zahlen: ${eq('I3 = I − I1 − I2 − I4')}, ${eq('U = R3 · I3')}, ${eq('R = U : I')}, ${eq('1 : R5 = 1 : R_neu − 1 : R')}`,
        `a) ${eq(`${f('I3')} = (${fmt(I)} − ${fmt(p.i1)} − ${fmt(p.i2)} − ${fmt(p.i4)}) mA = ${f(fmt(p.i3) + ' mA')}`)}`,
        `b) ${eq(`${l('U')} = ${fmt(p.u / p.i3)} kΩ · ${fmt(p.i3)} mA = ${l(p.u + ' V')}`)}`,
        `c) ${eq(`R = ${p.u} V : ${fmt(I)} mA = ${fmt(R / 1000)} kΩ = ${fmt(R)} Ω`)}`,
        `d) ${eq(`R_neu = ${fmt(R)} Ω − ${p.dR} Ω = ${fmt(Rn)} Ω`)}, ${eq(`R5 = R · R_neu : (R − R_neu) = ${fmt(R)} · ${fmt(Rn)} : ${p.dR} = ${fmt(R5)} Ω`)}`,
      ];
    },
  }),

  task({
    id: 'p48', karte: 'ersatz', stufe: 3, familie: 'umgekehrt', knobel: true, src: RB + '17 (eigene Werte)',
    title: 'Knobel: Aus zwei Änderungen auf R schliessen',
    gen: () => { const [R, n, u] = pick([[48, 40, 12], [48, 36, 9], [96, 80, 24], [24, 20, 6]]); return { R, n, u, dR: R - n, dI: u / n - u / R }; },
    draw: (p) => parallel([{ name: 'R1', wert: '1 Teil' }, { name: 'R2', wert: '2 Teile' }, { name: 'R3', wert: '3 Teile' }, { name: 'R4', wert: '4 Teile' }], { U: `U = ${p.u} V`, I: 'I', titel: 'Widerstände im Verhältnis 1 zu 2 zu 3 zu 4' }),
    text: (p) => `Vier parallele Widerstände liegen an ${l('U = ' + p.u + ' V')}. Ihre Werte verhalten sich wie 1 : 2 : 3 : 4. Kommt ein fünfter Widerstand R5 parallel dazu, sinkt der Ersatzwiderstand um ${p.dR} Ω und der Gesamtstrom steigt um ${fmt(p.dI * 1000, 1)} mA. Berechne a) R5, b) den Ersatzwiderstand ohne R5 und c) R1.`,
    asks: (p) => { const R = vorherR(p.u, p.dR, p.dI); return [{ k: 'a) R5', unit: 'Ω', v: p.u / p.dI }, { k: 'b) R ohne R5', unit: 'Ω', v: R }, { k: 'c) R1', unit: 'Ω', v: (R * 25) / 12 }]; },
    fehler: (p) => [{ ask: 1, v: p.n, msg: 'Das ist der Ersatzwiderstand mit R5. Gesucht ist der Wert ohne R5.' }],
    tipps: () => ['Fang mit R5 an: Der zusätzliche Strom ΔI fliesst ganz durch R5.', 'Für R gilt: U : (R − ΔR) − U : R = ΔI. Das gibt eine quadratische Gleichung.', '1 : R = 1 : R1 + 1 : (2 · R1) + 1 : (3 · R1) + 1 : (4 · R1) = 25 : (12 · R1).'],
    loesung: (p) => {
      const q = (p.u * p.dR) / p.dI;
      return [
        `Formel ohne Zahlen: ${eq('R5 = U : ΔI')}, ${eq('R² − ΔR · R − R5 · ΔR = 0')}, ${eq('R1 = 25 · R : 12')}`,
        `a) Der Mehrstrom fliesst durch R5: ${eq(`R5 = ${p.u} V : ${fmt(p.dI, 4)} A = ${fmt(p.u / p.dI)} Ω`)}`,
        `b) Aus ${eq('U : (R − ΔR) − U : R = ΔI')} folgt ${eq(`R² − ${p.dR} · R − ${fmt(q)} = 0`)}, also ${eq(`R = ${p.dR / 2} + √(${p.dR / 2}² + ${fmt(q)}) = ${fmt(p.R)} Ω`)}`,
        `c) ${eq(`R1 = 25 · ${p.R} Ω : 12 = ${fmt((p.R * 25) / 12)} Ω`)}. R2, R3 und R4 sind 2-, 3- und 4-mal so gross.`,
        `Probe: ${eq(`${p.u} V : ${p.n} Ω − ${p.u} V : ${p.R} Ω = ${fmt(p.dI, 4)} A`)}`,
      ];
    },
  }),
]);
