// Abwechslung Runde 2 (22.12.2026): Messwert-Tabelle, Kennlinie, Text mit eigener Skizze und ρ aus dem Tabellenbuch,
// Tabelle umgekehrt. Eigene Aufgaben. Nachgerechnet in tests/abwechslung2-a01-schaltungen-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { C } from '../../../core/draw/svg';
import { eq, f, l, m } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { diagramm } from '../leistung/bilder-ap';
import { RHO_CU, RHO_TB } from '../grundgroessen/stoffwerte';
import { reihe } from './bilder';
import { tab } from './tabelle';

const V = (x: number, d?: number) => `${fmt(x, d)} V`;
const om = (x: number) => `${fmt(x)} Ω`;
const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);

// ---------- r29: Spannungen gegen Minus ohne Strom, ein Widerstand ist gealtert (anders als al2: Teilspannungen zuerst bilden) ----------
type R29 = { U: number; nenn: number[]; k: number; ist: number };
/** Alle Teilspannungen und Ströme. I in A. */
const w29 = (p: R29) => {
  const r = p.nenn.map((x, i) => (i === p.k ? p.ist : x)), I = p.U / sum(r);
  return { r, I, u: r.map((x) => x * I), gegen: r.map((_, i) => sum(r.slice(i)) * I), soll: p.U / sum(p.nenn) };
};
const T29: Task = task<R29>({
  id: 'r29', karte: 'teil', stufe: 2, familie: 'fehler', title: 'Alles gegen Minus gemessen: Wo ist der Defekt?', src: 'Kreativ · Fehlersuche mit Messwerten',
  gen: erst<R29>({ U: 24, nenn: [100, 220, 180, 150], k: 2, ist: 330 }, () => {
    const s = pick([
      { U: 24, gut: [100, 220, 150], nenn: 180, ist: 330 },
      { U: 12, gut: [100, 150, 180], nenn: 120, ist: 170 },
      { U: 24, gut: [100, 120, 150], nenn: 180, ist: 230 },
      { U: 48, gut: [220, 330, 180], nenn: 150, ist: 230 },
    ]);
    const nenn = mischen([...s.gut, s.nenn]);
    return { U: s.U, nenn, k: nenn.indexOf(s.nenn), ist: s.ist };
  }),
  text: (p) => `Vier Widerstände liegen in Reihe an ${l('U = ' + V(p.U))}. Einer wurde zu heiss. Sein Widerstand ist jetzt grösser als der aufgedruckte Wert. Aufgedruckt ist: ${p.nenn.map((r, i) => `R${i + 1} = ${om(r)}`).join(', ')}. Am Pluspol kommt zuerst R1, am Minuspol zuletzt R4. Du hast nur ein Voltmeter. Seine schwarze Leitung bleibt am Minuspol. Mit der roten gehst du von Punkt zu Punkt.` +
    tab(['Messpunkt', 'U gegen Minus'], w29(p).gegen.map((u, i) => [i ? `zwischen R${i} und R${i + 1}` : 'vor R1', V(u)])) +
    `Mach zuerst eine Skizze. a) Welcher Widerstand ist defekt? b) Welcher Strom ${m('I')} fliesst? c) Wie gross ist der defekte Widerstand jetzt? d) Welcher Strom fliesst nach der Reparatur, wenn alle Werte wieder stimmen?`,
  asks: (p) => {
    const w = w29(p);
    return [
      { kind: 'choice', k: 'a) defekt ist', opts: ['R1', 'R2', 'R3', 'R4'], a: p.k, why: p.nenn.map((r, i) => (i === p.k ? undefined : `${V(w.u[i])} : ${om(r)} = ${fmt(1000 * w.I)} mA. Diesen Strom geben auch zwei andere Widerstände.`)) },
      { k: 'b) I', unit: 'mA', v: 1000 * w.I },
      { k: 'c) R defekt', unit: 'Ω', v: p.ist },
      { k: 'd) I repariert', unit: 'mA', v: 1000 * w.soll },
    ];
  },
  fehler: (p) => {
    const w = w29(p);
    return [
      { ask: 1, v: 1000 * w.soll, msg: 'Du hast mit den aufgedruckten Werten gerechnet. Einer davon stimmt nicht mehr. Nimm U : R von einem guten Widerstand.' },
      { ask: 1, v: (1000 * w.u[p.k]) / p.nenn[p.k], msg: 'Das ist der Wert mit dem defekten Widerstand. Sein Aufdruck stimmt nicht mehr.' },
      { ask: 2, v: p.nenn[p.k], msg: 'Das ist der Aufdruck. Rechne mit der gemessenen Spannung und dem Strom aus b).' },
      { ask: 2, v: p.U / w.I, msg: 'Das ist der Ersatzwiderstand von allen vier. Am defekten liegt nur seine Teilspannung.' },
      ...(p.k > 0 && p.k < 3 ? [{ ask: 2, v: w.gegen[p.k] / w.I, msg: 'Das ist die Spannung vom Messpunkt bis Minus. Am Widerstand liegt nur der Unterschied zwischen den Punkten davor und danach.' }] : []),
      { ask: 3, v: 1000 * w.I, msg: 'Das ist der Strom von jetzt. Nach der Reparatur ist R kleiner, also I grösser.' },
    ];
  },
  tipps: () => [
    'Jeder Messwert ist die Spannung von diesem Punkt bis Minus. An einem Widerstand liegt der Unterschied zwischen dem Punkt davor und dem Punkt danach.',
    'In Reihe fliesst durch alle Widerstände derselbe Strom. Rechne für jeden Teilspannung : Aufdruck. Drei Resultate sind gleich, eines passt nicht.',
    'c) R = U : I mit der Teilspannung und dem Strom der guten Widerstände. d) Alle Aufdrucke addieren, dann I = U : R.',
  ],
  loesung: (p) => {
    const w = w29(p), I = fmt(1000 * w.I);
    return [
      `Formel ohne Zahlen: ${eq(m('I') + ' = ' + f('U1') + ' : R1 = ' + f('U2') + ' : R2')}`,
      `Teilspannung = Punkt davor − Punkt danach: ${p.nenn.map((_, i) => eq(`${f(`U${i + 1}`)} = ${fmt(w.gegen[i])} − ${fmt(w.gegen[i + 1] ?? 0)} = ${f(V(w.u[i]))}`)).join(', ')}`,
      tab(['', 'U : R', 'I'], p.nenn.map((r, i) => [`R${i + 1}`, `${V(w.u[i])} : ${om(r)}`, i === p.k ? `<b>${fmt((1000 * w.u[i]) / r)} mA</b>` : `${fmt((1000 * w.u[i]) / r)} mA`])),
      `a) In Reihe ist der Strom überall gleich. Nur <b>R${p.k + 1}</b> passt nicht. Sein Aufdruck stimmt nicht mehr.`,
      `b) Aus den drei guten Zeilen: ${eq(m(`I = ${I} mA`))}`,
      `c) ${eq(`R${p.k + 1} = ${f(V(w.u[p.k]))} : ${m(I + ' mA')} = <b>${om(p.ist)}</b>`)} statt ${om(p.nenn[p.k])}`,
      `d) ${eq(`R = ${p.nenn.join(' + ')} = ${om(sum(p.nenn))}`)}, ${eq(`${m('I')} = ${V(p.U)} : ${om(sum(p.nenn))} = ${m(fmt(1000 * w.soll) + ' mA')}`)}`,
      `Kontrolle: ${eq(w.u.map((x) => fmt(x)).join(' + ') + ` = ${V(sum(w.u))} = U`)}`,
    ];
  },
  loesungsbild: (p) => {
    const w = w29(p);
    return reihe(w.r.map((r, i) => ({ name: `R${i + 1}`, wert: om(r), u: V(w.u[i]) })), { U: `U = ${V(p.U)}`, I: `${fmt(1000 * w.I)} mA`, gross: true, pol: true, titel: `Schaltplan, R${p.k + 1} ist defekt` });
  },
});

// ---------- r30: zwei Kennlinien, Spannungen bei gleichem Strom addieren ----------
/** Lampe: I = k · √U (mA, V). Widerstand: I = U : R. i1/i2 liegen auf dem Gitter. */
type R30 = { k: number; R: number; i1: number; i2: number; max: number; st: number };
const SATZ30: R30[] = [
  { k: 150, R: 20, i1: 150, i2: 300, max: 500, st: 50 },
  { k: 100, R: 40, i1: 100, i2: 200, max: 300, st: 50 },
  { k: 200, R: 20, i1: 200, i2: 400, max: 600, st: 100 },
  { k: 50, R: 100, i1: 50, i2: 100, max: 150, st: 25 },
];
const w30 = (p: R30) => {
  const uL = (i: number) => (i / p.k) ** 2, uR = (i: number) => (i * p.R) / 1000;
  return { L1: uL(p.i1), R1: uR(p.i1), L2: uL(p.i2), R2: uR(p.i2), U1: uL(p.i1) + uR(p.i1), U2: uL(p.i2) + uR(p.i2) };
};
const bild30 = (p: R30, loes: boolean) => {
  const w = w30(p), xE = Math.min(10, (p.max / p.k) ** 2), n = 60;
  const lampe = Array.from({ length: n + 1 }, (_, i) => { const u = xE * (i / n) ** 2; return [u, p.k * Math.sqrt(u)] as [number, number]; });
  return diagramm({
    titel: 'Kennlinien von Lampe und Widerstand', x: [0, 10, 1], y: [0, p.max, p.st, p.st === 100 ? 1 : 2], xn: 'U in V', yn: 'I in mA', h: 420,
    kurven: [
      { pts: lampe, farbe: C.V, name: 'Lampe', nx: 3, ny: p.k * Math.sqrt(4.5) },
      { pts: [[0, 0], [Math.min(10, (p.max * p.R) / 1000), Math.min(p.max, 10000 / p.R)]], farbe: C.R, name: 'R', nx: 7.3, ny: 7300 / p.R - 0.17 * p.max },
    ],
    punkte: loes ? [{ x: w.L1, y: p.i1, lot: true }, { x: w.R1, y: p.i1, lot: true }, { x: w.L2, y: p.i2, lot: true }, { x: w.R2, y: p.i2, lot: true }] : [],
  });
};
const T30: Task = task<R30>({
  id: 'r30', karte: 'teil', stufe: 3, familie: 'bild', title: 'Zwei Kennlinien, eine Reihenschaltung', src: 'Kreativ · Kennlinie lesen',
  gen: erst<R30>(SATZ30[0], () => pick(SATZ30)),
  draw: (p) => bild30(p, false),
  text: (p) => `Das Diagramm zeigt zwei Kennlinien: eine Glühlampe und einen Widerstand R. Jede wurde einzeln gemessen. Jetzt schaltest du beide in Reihe. Zuerst fliessen ${m('I = ' + p.i1 + ' mA')}. a) Welche Spannung ${f('U_L')} liegt an der Lampe? b) Welche Spannung ${f('U_R')} liegt am Widerstand? c) Welche Gesamtspannung ${l('U')} ist eingestellt? d) Du erhöhst auf ${l('U = ' + V(w30(p).U2))}. Welcher Strom stellt sich ein? e) Wie gross ist R?`,
  asks: (p) => {
    const w = w30(p);
    return [
      { k: 'a) U_L', unit: 'V', v: w.L1, tol: 0.05 },
      { k: 'b) U_R', unit: 'V', v: w.R1, tol: 0.03 },
      { k: 'c) U', unit: 'V', v: w.U1, tol: 0.03 },
      { k: 'd) I', unit: 'mA', v: p.i2, tol: 0.03 },
      { k: 'e) R', unit: 'Ω', v: p.R, tol: 0.03 },
    ];
  },
  fehler: (p) => {
    const w = w30(p);
    return [
      { ask: 0, v: w.R1, msg: 'Das ist die Gerade, also der Widerstand R. Die Kennlinie der Lampe ist gekrümmt.' },
      { ask: 1, v: w.L1, msg: 'Das ist die gekrümmte Kennlinie, also die Lampe. Der Widerstand hat eine Gerade.' },
      { ask: 2, v: Math.abs(w.R1 - w.L1), msg: 'In Reihe addieren sich die Teilspannungen. Nicht abziehen.' },
      { ask: 3, v: (p.i1 * w.U2) / w.U1, msg: 'Der Strom wächst hier nicht im gleichen Verhältnis wie U: Die Kennlinie der Lampe ist gekrümmt. Suche im Diagramm.' },
      { ask: 4, v: w.R1 / p.i1, msg: 'V : mA gibt kΩ. In Ω noch mal 1000.' },
    ];
  },
  tipps: (p) => [
    'In Reihe ist der Strom gleich. Lege bei diesem Strom eine waagrechte Linie durch das Diagramm.',
    'Die Linie schneidet beide Kennlinien. Lies unten die zwei Spannungen ab und addiere sie.',
    `d) Schiebe die waagrechte Linie nach oben, bis die zwei Spannungen zusammen ${V(w30(p).U2)} geben.`,
  ],
  loesung: (p) => {
    const w = w30(p);
    return [
      `Formel ohne Zahlen: ${eq(l('U') + ' = ' + f('U_L') + ' + ' + f('U_R'))}, abgelesen beim gleichen Strom`,
      `a) Waagrechte Linie bei ${p.i1} mA, Lampe: ${eq(f('U_L = ' + V(w.L1)))}`,
      `b) Gleiche Linie, Widerstand: ${eq(f('U_R = ' + V(w.R1)))}`,
      `c) ${eq(`${l('U')} = ${V(w.L1)} + ${V(w.R1)} = ${l(V(w.U1))}`)}`,
      `d) Bei ${p.i2} mA liest man ${V(w.L2)} und ${V(w.R2)} ab. Zusammen ${V(w.U2)}. Also ${eq(m(`I = ${p.i2} mA`))}`,
      `e) ${eq(`R = ${f('U_R')} : ${m('I')} = ${V(w.R1)} : ${p.i1} mA = <b>${om(p.R)}</b>`)}`,
      `Doppelter Strom braucht hier ${fmt(w.U2 / w.U1, 1)}-mal so viel Spannung. Grund: Der Glühfaden wird heisser, sein Widerstand steigt.`,
    ];
  },
  loesungsbild: (p) => bild30(p, true),
});

// ---------- r31: Ventil am langen Kabel, ρ aus dem Tabellenbuch ----------
type R31 = { l: number; A: number; RS: number; o: number[][] };
export const kabel = (len: number, A: number, RS: number, U = 24) => {
  const RL = (RHO_TB.Cu * 2 * len) / A, I = U / (RL + RS);
  return { RL, I, US: RS * I };
};
const T31: Task = task<R31>({
  id: 'r31', karte: 'teil', stufe: 2, familie: 'kette', title: 'Magnetventil am langen Kabel', src: 'Kreativ · Schaltplan selbst zeichnen · ρ nach Tabellenbuch Metall 2022, S. 124',
  gen: erst<R31>({ l: 60, A: 0.5, RS: 24, o: [[1, 0, 2]] }, () => {
    for (;;) {
      const p = { l: pick([20, 30, 40, 60, 80]), A: pick([0.5, 0.75, 1]), RS: pick([24, 36, 48]), o: ord(3) }, w = kabel(p.l, p.A, p.RS);
      if (Math.abs(w.US / 24 - 0.9) > 0.015 && w.US > 18) return p;
    }
  }),
  text: (p) => `Ein Magnetventil hängt an einem ${p.l} m langen Kabel. Das Kabel hat zwei Adern aus Kupfer mit je ${fmt(p.A)} mm². Der Strom fliesst durch die eine Ader hin und durch die andere zurück. Das Netzgerät liefert ${l('U = 24 V')} Gleichspannung. Die Spule des Ventils hat ${om(p.RS)}. Das Ventil schaltet nur sicher, wenn an der Spule mindestens 90 % der Nennspannung 24 V liegen. Zeichne zuerst den Schaltplan. Zeichne beide Adern zusammen als einen Widerstand R_L. Der spezifische Widerstand fehlt: Hol ihn im Tabellenbuch (Stoffwerte von festen Stoffen, bei 20 °C). a) ρ von Kupfer? b) R_L? c) Strom ${m('I')}? d) Spannung ${f('U_S')} an der Spule? e) Schaltet das Ventil sicher?`,
  asks: (p) => {
    const w = kabel(p.l, p.A, p.RS), ja = w.US > 21.6;
    const o: [string, string][] = [
      ['Ja, die Spannung an der Spule reicht', `90 % von 24 V sind 21,6 V. An der Spule liegen aber nur ${V(w.US, 1)}.`],
      ['Nein, die Spannung an der Spule ist zu klein', `90 % von 24 V sind 21,6 V. An der Spule liegen ${V(w.US, 1)}, das ist mehr.`],
      ['Nein, die Spannung an der Spule ist zu gross', 'Das Kabel nimmt Spannung weg. An der Spule liegt immer weniger als 24 V.'],
    ];
    const r = ja ? 0 : 1;
    return [
      { k: 'a) ρ', unit: 'Ω · mm²/m', v: RHO_TB.Cu, exakt: true, d: 4 },
      { k: 'b) R_L', unit: 'Ω', v: w.RL },
      { k: 'c) I', unit: 'A', v: w.I, d: 3 },
      { k: 'd) U_S', unit: 'V', v: w.US, tol: 0.01 },
      W('e) Ventil', p.o[0], o[r][0], o.filter((_, i) => i !== r)),
    ];
  },
  fehler: (p) => {
    const w = kabel(p.l, p.A, p.RS), halb = w.RL / 2;
    return [
      { ask: 0, v: RHO_TB.Al, msg: 'Das ist Aluminium. Das Kabel ist aus Kupfer.' },
      { ask: 0, v: 8.96, msg: 'Das ist die Dichte ϱ. Du brauchst die Spalte «Spezif. Widerstand», auch mit ϱ geschrieben.' },
      { ask: 1, v: halb, msg: 'Der Strom fliesst hin und zurück. Die Drahtlänge ist 2 · l.' },
      { ask: 1, v: RHO_TB.Cu * 2 * p.l * p.A, msg: 'R = ρ · l : A. Ein grösserer Querschnitt gibt einen kleineren Widerstand.' },
      { ask: 2, v: 24 / p.RS, msg: 'So fliesst der Strom ohne Kabel. R_L liegt in Reihe und kommt dazu.' },
      { ask: 3, v: w.RL * w.I, msg: 'Das ist die Spannung am Kabel. An der Spule liegt der Rest.' },
    ];
  },
  tipps: () => [
    'Schaltplan: Quelle, dann R_L und die Spule R_S hintereinander. Es ist eine Reihenschaltung.',
    'R_L = ρ · l : A. Für l zählen Hin- und Rückleiter.',
    'I = U : (R_L + R_S), dann U_S = R_S · I. Vergleiche mit 0,9 · 24 V.',
  ],
  loesung: (p) => {
    const w = kabel(p.l, p.A, p.RS), ja = w.US > 21.6;
    return [
      `Formel ohne Zahlen: ${eq('R_L = ρ · 2 · l : A')}, ${eq(m('I') + ' = ' + l('U') + ' : (R_L + R_S)')} und ${eq(f('U_S') + ' = R_S · ' + m('I'))}`,
      `a) Tabellenbuch, Stoffwerte von festen Stoffen, Zeile Kupfer: <b>ρ = ${RHO_CU} Ω · mm²/m</b>`,
      `b) ${eq(`R_L = ${RHO_CU} Ω · mm²/m · 2 · ${p.l} m : ${fmt(p.A)} mm² = <b>${om(w.RL)}</b>`)}`,
      `c) ${eq(`${m('I')} = 24 V : (${om(w.RL)} + ${om(p.RS)}) = ${m(fmt(w.I, 3) + ' A')}`)}`,
      `d) ${eq(`${f('U_S')} = ${om(p.RS)} · ${fmt(w.I, 3)} A = ${f(V(w.US, 1))}`)}`,
      `e) Nötig sind ${eq('0,9 · 24 V = 21,6 V')}. <b>${ja ? 'Ja, die Spannung reicht.' : 'Nein, die Spannung ist zu klein.'}</b> ${ja ? 'Bei einem viel längeren Kabel wäre das anders.' : 'Abhilfe: dickere Adern oder ein kürzeres Kabel.'}`,
    ];
  },
  loesungsbild: (p) => {
    const w = kabel(p.l, p.A, p.RS);
    return reihe([{ name: 'R_L', wert: om(w.RL), u: `U_L = ${V(24 - w.US, 1)}` }, { name: 'R_S', wert: om(p.RS), u: `U_S = ${V(w.US, 1)}`, typ: 'spule' }], { U: 'U = 24 V', I: `${fmt(w.I, 2)} A`, gross: true, pol: true, titel: 'Kabel und Ventilspule in Reihe' });
  },
});

// ---------- r32: Black Box, aus der Messreihe auf U und R1 schliessen ----------
type R32 = { U: number; R1: number; r: number[]; x: number };
const SATZ32: R32[] = [
  { U: 12, R1: 50, r: [10, 50, 70, 100], x: 190 },
  { U: 24, R1: 100, r: [20, 60, 140, 200], x: 300 },
  { U: 9, R1: 30, r: [15, 20, 30, 60], x: 150 },
  { U: 12, R1: 40, r: [20, 40, 60, 80], x: 200 },
];
const i32 = (p: R32, r: number) => (1000 * p.U) / (p.R1 + r);
const T32: Task = task<R32>({
  id: 'r32', karte: 'teil', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Black Box: Was steckt im Gehäuse?', src: 'Kreativ · Messreihe umgekehrt',
  gen: erst<R32>(SATZ32[0], () => pick(SATZ32)),
  text: (p) => `In einem verschlossenen Gehäuse liegen eine Spannungsquelle ${l('U')} und ein fester Widerstand R1 in Reihe. Du kennst beide nicht. Aussen schliesst du nacheinander verschiedene Widerstände R2 an und misst den Strom.` +
    tab(['R2', 'I'], p.r.map((r) => [om(r), `${fmt(i32(p, r))} mA`])) +
    `Zeichne zuerst den Schaltplan mit ${f('U1')} und ${f('U2')}. a) Wie gross ist ${f('U2')} in der ersten Zeile? b) Wie gross ist ${f('U2')} in der letzten Zeile? c) Wie gross ist R1? d) Wie gross ist ${l('U')}? e) Welcher Strom fliesst mit R2 = ${om(p.x)}?`,
  asks: (p) => {
    const a = p.r[0], b = p.r[3];
    return [
      { k: 'a) U2 erste Zeile', unit: 'V', v: (a * i32(p, a)) / 1000 },
      { k: 'b) U2 letzte Zeile', unit: 'V', v: (b * i32(p, b)) / 1000 },
      { k: 'c) R1', unit: 'Ω', v: p.R1, tol: 0.02 },
      { k: 'd) U', unit: 'V', v: p.U, tol: 0.02 },
      { k: 'e) I', unit: 'mA', v: i32(p, p.x), tol: 0.02 },
    ];
  },
  fehler: (p) => {
    const a = p.r[0], b = p.r[3], Ia = i32(p, a), Ib = i32(p, b);
    return [
      { ask: 0, v: a * Ia, msg: 'Ω · mA gibt mV. Für V noch durch 1000.' },
      { ask: 1, v: b * Ib, msg: 'Ω · mA gibt mV. Für V noch durch 1000.' },
      { ask: 2, v: p.U / (Ia / 1000), msg: 'Das ist R1 + R2 zusammen. Zieh R2 noch ab.' },
      { ask: 3, v: (b * Ib) / 1000, msg: 'Das ist nur U2. An R1 liegt auch noch eine Spannung: U = U1 + U2.' },
      { ask: 4, v: (1000 * p.U) / p.x, msg: 'R1 im Gehäuse bleibt in Reihe: I = U : (R1 + R2).' },
      { ask: 4, v: (Ib * b) / p.x, msg: 'I und R2 sind nicht einfach umgekehrt proportional, weil R1 dazukommt.' },
    ];
  },
  tipps: () => [
    'U2 = R2 · I kannst du für jede Zeile ausrechnen. U bleibt immer gleich: U = U1 + U2.',
    'Von der ersten zur letzten Zeile steigt U2. Genau um so viel sinkt U1.',
    'U1 sinkt, weil I kleiner wird. Also R1 = Änderung von U1 : Änderung von I. Dann U = I · (R1 + R2).',
  ],
  loesung: (p) => {
    const a = p.r[0], b = p.r[3], Ia = i32(p, a), Ib = i32(p, b), ua = (a * Ia) / 1000, ub = (b * Ib) / 1000;
    return [
      `Formel ohne Zahlen: ${eq(l('U') + ' = R1 · ' + m('I') + ' + R2 · ' + m('I'))}, U und R1 sind in jeder Zeile gleich`,
      `a) ${eq(`${f('U2')} = ${om(a)} · ${fmt(Ia)} mA = ${f(V(ua))}`)}`,
      `b) ${eq(`${f('U2')} = ${om(b)} · ${fmt(Ib)} mA = ${f(V(ub))}`)}`,
      `c) U2 steigt um ${V(ub - ua)}, also sinkt U1 um ${V(ub - ua)}. Der Strom sinkt um ${fmt(Ia - Ib)} mA. ${eq(`R1 = ${V(ub - ua)} : ${fmt(Ia - Ib)} mA = <b>${om(p.R1)}</b>`)}`,
      `d) ${eq(`${l('U')} = ${fmt(Ia)} mA · (${om(p.R1)} + ${om(a)}) = ${l(V(p.U))}`)}`,
      `e) ${eq(`${m('I')} = ${V(p.U)} : (${om(p.R1)} + ${om(p.x)}) = ${m(fmt(i32(p, p.x)) + ' mA')}`)}`,
      `Kontrolle mit Zeile 2: ${eq(`${V(p.U)} : (${om(p.R1)} + ${om(p.r[1])}) = ${fmt(i32(p, p.r[1]))} mA`)}. Stimmt.`,
    ];
  },
  loesungsbild: (p) => {
    const a = p.r[0], I = i32(p, a);
    return reihe([{ name: 'R1', wert: om(p.R1), u: `U1 = ${V((p.R1 * I) / 1000)}` }, { name: 'R2', wert: om(a), u: `U2 = ${V((a * I) / 1000)}` }], { U: `U = ${V(p.U)}`, I: `${fmt(I)} mA`, gross: true, pol: true, titel: 'Schaltplan zur ersten Zeile' });
  },
});

export const ABWECHSLUNG2: Task[] = sauber([T29, T30, T31, T32]);
