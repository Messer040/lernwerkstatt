// Reihenschaltung nur mit Text: Elias zeichnet den Schaltplan selbst (Paket S4, 22.12.2026). Die Lösung zeigt den Plan.
// Erster Aufruf mit festen Werten, danach Zufallswerte. Nachgerechnet in tests/elektro-skizzieren-buch.test.ts.
// Referenz für die Darstellung: K0679 (Spannungspfeile neben den Widerständen).
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { reihe } from './bilder';

const V = (x: number) => `${fmt(x)} V`;
const A = (x: number) => `${fmt(x, 3)} A`;
const om = (x: number) => `${fmt(x)} Ω`;

type Lampen = { i1: number; i2: number; o: number[][] };
const lampen = (p: Lampen) => {
  const r1 = 12 / p.i1, r2 = 12 / p.i2, I = 24 / (r1 + r2);
  return { r1, r2, I, u1: r1 * I, u2: r2 * I };
};

type Mess = { u: number[]; i: number };
const mess = (p: Mess) => {
  const [u1, u2, u3] = p.u;
  return { u1, u2, u3, U: u1 + u2 + u3, u12: u1 + u2, u23: u2 + u3 };
};

type Led = { U: number; uf: number; farbe: string; n: number; i: number; o: number[][] };
const led = (p: Led) => {
  const uv = p.U - p.n * p.uf;
  return { uv, rv: (1000 * uv) / p.i, falsch: (1000 * (p.U - p.uf)) / p.i };
};
const ZAHL = ['', '', 'zwei', 'drei'];

export const AUFGABEN_OHNE_BILD: Task[] = sauber([
  task({
    id: 'r25', karte: 'teil', stufe: 2, familie: 'kette', src: 'Kreativ · Schaltplan selbst zeichnen',
    title: 'Zwei 12-V-Lampen in Reihe an 24 V',
    gen: erst<Lampen>({ i1: 0.5, i2: 0.25, o: [[0, 1, 2]] }, () => {
      const [i1, i2] = mischen(pick([[0.5, 0.25], [1, 0.5], [1, 0.25], [2, 1], [0.4, 0.2], [2, 0.5], [0.5, 0.2]]));
      return { i1, i2, o: ord(3) };
    }),
    text: (p) => `Ein Lastwagen hat ein Bordnetz mit ${l('U = 24 V')} (Batterie 170 A·h). Jan hat nur 12-V-Lampen. Auf Lampe 1 steht 12 V / ${A(p.i1)}, auf Lampe 2 steht 12 V / ${A(p.i2)}. Er denkt: «12 V + 12 V = 24 V, also schalte ich sie in Reihe.» Zeichne den Schaltplan mit Strom- und Spannungspfeilen. Nimm an, dass die Lampenwiderstände gleich bleiben. Berechne a) die Widerstände R1 und R2 der Lampen, b) den Strom ${m('I')} und c) die Spannungen ${f('U1')} und ${f('U2')}. d) Was passiert? Eine Angabe brauchst du nicht.`,
    asks: (p) => {
      const { r1, r2, I, u1, u2 } = lampen(p), hell = u1 > u2 ? 1 : 2, dunkel = 3 - hell;
      return [
        { k: 'a) R1', unit: 'Ω', v: r1 },
        { k: 'a) R2', unit: 'Ω', v: r2 },
        { k: 'b) I', unit: 'A', v: I, d: 3 },
        { k: 'c) U1', unit: 'V', v: u1 },
        { k: 'c) U2', unit: 'V', v: u2 },
        W('d) Folge', p.o[0], `Lampe ${hell} ist zu hell, Lampe ${dunkel} zu dunkel`, [
          [`Lampe ${dunkel} ist zu hell, Lampe ${hell} zu dunkel`, `Schau auf die Spannungen: Lampe ${hell} hat den grösseren Widerstand und bekommt mehr als 12 V.`],
          ['Beide Lampen leuchten normal und gleich gut', 'Dafür müsste an jeder Lampe genau 12 V liegen. Das geht nur mit zwei gleichen Lampen.'],
        ]),
      ];
    },
    fehler: (p) => {
      const { r1, r2, u1, u2 } = lampen(p);
      return [
        { ask: 0, v: 24 / p.i1, msg: 'Der Nennstrom gilt für die Nennspannung 12 V, nicht für 24 V: R1 = 12 V : Nennstrom.' },
        { ask: 1, v: 24 / p.i2, msg: 'Der Nennstrom gilt für die Nennspannung 12 V, nicht für 24 V: R2 = 12 V : Nennstrom.' },
        { ask: 0, v: 12 * p.i1, msg: 'Verkehrt gerechnet: R = U : I, nicht U · I.' },
        { ask: 1, v: 12 * p.i2, msg: 'Verkehrt gerechnet: R = U : I, nicht U · I.' },
        { ask: 2, v: p.i1 + p.i2, msg: 'Ströme addiert man nur parallel. In Reihe fliesst überall derselbe Strom: I = U : (R1 + R2).' },
        { ask: 2, v: 24 / ((r1 * r2) / (r1 + r2)), msg: 'Du hast parallel gerechnet. In Reihe gilt R = R1 + R2.' },
        { ask: 2, v: p.i1, msg: 'Das ist der Nennstrom von Lampe 1. Er fliesst nur, wenn an ihr genau 12 V liegen.' },
        { ask: 2, v: p.i2, msg: 'Das ist der Nennstrom von Lampe 2. Er fliesst nur, wenn an ihr genau 12 V liegen.' },
        { ask: 3, v: 12, msg: 'Halb und halb teilt sich die Spannung nur bei zwei gleichen Widerständen: U1 = R1 · I.' },
        { ask: 4, v: 12, msg: 'Halb und halb teilt sich die Spannung nur bei zwei gleichen Widerständen: U2 = R2 · I.' },
        { ask: 3, v: u2, msg: 'Das ist U2. Der grössere Widerstand bekommt die grössere Spannung.' },
        { ask: 4, v: u1, msg: 'Das ist U1. Der grössere Widerstand bekommt die grössere Spannung.' },
      ];
    },
    tipps: () => [
      'Skizze: Quelle links, oben beide Lampen hintereinander, unten zurück. Ein Strompfeil genügt, denn der Strom ist überall gleich. Neben jede Lampe kommt ein Spannungspfeil.',
      'Widerstand jeder Lampe aus ihrer Aufschrift: R = 12 V : Nennstrom.',
      'Dann I = 24 V : (R1 + R2) und U1 = R1 · I. Kontrolle: U1 + U2 = 24 V. Die Batteriekapazität brauchst du nicht.',
    ],
    loesung: (p) => {
      const { r1, r2, I, u1, u2 } = lampen(p), hell = u1 > u2 ? 1 : 2;
      return [
        'Schaltplan: siehe Bild. Nicht gebraucht: 170 A·h.',
        `a) ${eq(`R1 = 12 V : ${A(p.i1)} = ${om(r1)}`)}, ${eq(`R2 = 12 V : ${A(p.i2)} = ${om(r2)}`)}`,
        `b) ${eq(`${m('I')} = ${l('U')} : (R1 + R2) = 24 V : ${om(r1 + r2)} = ${m(A(I))}`)}`,
        `c) ${eq(`${f('U1')} = R1 · ${m('I')} = ${om(r1)} · ${A(I)} = ${f(V(u1))}`)}, ${eq(`${f('U2')} = ${l('U')} − ${f('U1')} = 24 V − ${V(u1)} = ${f(V(u2))}`)}`,
        `d) Lampe ${hell} bekommt ${V(Math.max(u1, u2))} statt 12 V. Sie ist zu hell und brennt bald durch. Dann ist der Kreis offen und beide sind dunkel. In Reihe gehören nur Lampen mit gleichem Nennstrom.`,
      ];
    },
    loesungsbild: (p) => {
      const { r1, r2, I, u1, u2 } = lampen(p);
      return reihe([{ name: 'Lampe 1', wert: om(r1), u: `U1 = ${V(u1)}`, typ: 'lampe' }, { name: 'Lampe 2', wert: om(r2), u: `U2 = ${V(u2)}`, typ: 'lampe' }], { U: 'U = 24 V', I: `I = ${A(I)}`, gross: true, pol: true, titel: 'Schaltplan zur Aufgabe' });
    },
  }),

  task({
    id: 'r26', karte: 'teil', stufe: 3, familie: 'umgekehrt', src: 'Kreativ · Schaltplan selbst zeichnen, umgekehrt gefragt',
    title: 'Zwei Messungen überlappen sich',
    gen: erst<Mess>({ u: [4, 5, 9], i: 20 }, () => ({
      u: mischen(pick([[4, 5, 9], [2, 3, 7], [3, 4, 5], [6, 8, 10], [2, 4, 6], [5, 7, 12], [3, 6, 15]])),
      i: pick([5, 10, 20, 25, 50]),
    })),
    text: (p) => {
      const { U, u12, u23 } = mess(p);
      return `Drei Widerstände R1, R2 und R3 liegen in dieser Reihenfolge in Reihe an ${l('U = ' + V(U))}. Es fliessen ${m('I = ' + p.i + ' mA')}. Ein Voltmeter über R1 und R2 zusammen zeigt ${f('U12 = ' + V(u12))}. Ein zweites über R2 und R3 zusammen zeigt ${f('U23 = ' + V(u23))}. Zeichne den Schaltplan und trage alle Spannungen als Pfeile ein, auch die beiden gemessenen. Berechne a) ${f('U2')}, b) ${f('U1')}, c) ${f('U3')}, d) R2 und e) den Ersatzwiderstand R.`;
    },
    asks: (p) => {
      const { u1, u2, u3, U } = mess(p);
      return [
        { k: 'a) U2', unit: 'V', v: u2 },
        { k: 'b) U1', unit: 'V', v: u1 },
        { k: 'c) U3', unit: 'V', v: u3 },
        { k: 'd) R2', unit: 'Ω', v: (1000 * u2) / p.i },
        { k: 'e) R', unit: 'Ω', v: (1000 * U) / p.i },
      ];
    },
    fehler: (p) => {
      const { u1, u2, u3, U, u12, u23 } = mess(p);
      return [
        { ask: 0, v: u12 + u23, msg: 'In U12 + U23 steckt U2 zweimal. Ziehe die Gesamtspannung U einmal ab.' },
        { ask: 0, v: u12 / 2, msg: 'Halbieren geht nur, wenn R1 = R2 ist. Das steht nirgends.' },
        { ask: 0, v: u23 / 2, msg: 'Halbieren geht nur, wenn R2 = R3 ist. Das steht nirgends.' },
        { ask: 0, v: Math.abs(u12 - u23), msg: 'Die Differenz U12 − U23 ist U1 − U3. U2 fällt dabei weg.' },
        { ask: 1, v: u3, msg: 'Das ist U3 = U − U12. Für U1 rechnest du U − U23.' },
        { ask: 1, v: u12, msg: 'Das ist die Spannung über R1 und R2 zusammen. Ziehe U2 ab.' },
        { ask: 2, v: u1, msg: 'Das ist U1 = U − U23. Für U3 rechnest du U − U12.' },
        { ask: 2, v: u23, msg: 'Das ist die Spannung über R2 und R3 zusammen. Ziehe U2 ab.' },
        { ask: 3, v: u2 / p.i, msg: 'V : mA gibt kΩ. In Ω noch mal 1000.' },
        { ask: 3, v: (1000 * U) / p.i, msg: 'Das ist der Ersatzwiderstand. An R2 liegt nur U2.' },
        { ask: 4, v: U / p.i, msg: 'V : mA gibt kΩ. In Ω noch mal 1000.' },
        { ask: 4, v: (1000 * (u12 + u23)) / p.i, msg: 'So zählst du R2 doppelt. Für R nimmst du die Gesamtspannung: R = U : I.' },
      ];
    },
    tipps: () => [
      'Skizze: R1, R2, R3 nebeneinander. Darunter der Pfeil U12 von links bis nach R2, noch eine Zeile tiefer U23 von R2 bis rechts. Beide Pfeile überdecken R2.',
      'Maschenregel: U = U1 + U2 + U3 = U12 + U3 = U1 + U23.',
      'U2 = U12 + U23 − U. Danach U1 = U12 − U2 und U3 = U23 − U2. Widerstände mit R = U : I (V : mA = kΩ).',
    ],
    loesung: (p) => {
      const { u1, u2, u3, U, u12, u23 } = mess(p);
      return [
        'Schaltplan: siehe Bild. U12 und U23 überdecken beide R2.',
        `a) ${eq(`${f('U2')} = U12 + U23 − ${l('U')} = ${V(u12)} + ${V(u23)} − ${V(U)} = ${f(V(u2))}`)}`,
        `b) ${eq(`${f('U1')} = U12 − U2 = ${V(u12)} − ${V(u2)} = ${f(V(u1))}`)}`,
        `c) ${eq(`${f('U3')} = U23 − U2 = ${V(u23)} − ${V(u2)} = ${f(V(u3))}`)}. Kontrolle: ${eq(`U1 + U2 + U3 = ${V(u1 + u2 + u3)} = U`)}`,
        `d) ${eq(`R2 = ${f('U2')} : ${m('I')} = ${V(u2)} : ${p.i} mA = ${fmt(u2 / p.i, 3)} kΩ = ${om((1000 * u2) / p.i)}`)}`,
        `e) ${eq(`R = ${l('U')} : ${m('I')} = ${V(U)} : ${p.i} mA = ${fmt(U / p.i, 3)} kΩ = ${om((1000 * U) / p.i)}`)}`,
      ];
    },
    loesungsbild: (p) => {
      const { u1, u2, u3, U, u12, u23 } = mess(p);
      return reihe([u1, u2, u3].map((u, i) => ({ name: `R${i + 1}`, wert: om((1000 * u) / p.i), u: `U${i + 1} = ${V(u)}` })), {
        U: `U = ${V(U)}`, I: `I = ${p.i} mA`, gross: true, pol: true, titel: 'Schaltplan zur Aufgabe',
        spannen: [{ von: 0, bis: 1, text: `U12 = ${V(u12)}` }, { von: 1, bis: 2, text: `U23 = ${V(u23)}` }],
      });
    },
  }),

  task({
    id: 'r27', karte: 'vorwid', stufe: 1, familie: 'fehler', src: 'Kreativ · Fehler finden, Schaltplan selbst zeichnen',
    title: 'Fehler finden: LED-Kette mit Vorwiderstand',
    gen: erst<Led>({ U: 24, uf: 2, farbe: 'rote', n: 3, i: 20, o: [[1, 0, 2, 3]] }, () => {
      const [farbe, uf] = pick<[string, number]>([['rote', 2], ['gelbe', 2.1], ['blaue', 3.1], ['weisse', 3.2]]);
      return { U: pick([12, 24]), uf, farbe, n: pick([2, 3]), i: pick([10, 15, 20]), o: ord(4) };
    }),
    text: (p) => {
      const { falsch } = led(p);
      return `Für eine Maschinenleuchte liegen ${ZAHL[p.n]} ${p.farbe} LEDs und ein Vorwiderstand Rv in Reihe an ${l('U = ' + p.U + ' V')}. Jede LED braucht ${f('U_F = ' + V(p.uf))}. Es sollen ${m('I = ' + p.i + ' mA')} fliessen. Mia rechnet: «Rv = (${p.U} V − ${V(p.uf)}) : ${p.i} mA = ${om(falsch)}.» Zeichne den Schaltplan mit allen Spannungspfeilen und vergleiche. a) Was ist falsch? Berechne richtig b) die Spannung ${f('U_v')} am Vorwiderstand und c) Rv.`;
    },
    asks: (p) => {
      const { uv, rv } = led(p);
      return [
        W('a) Fehler', p.o[0], 'Sie hat nur die Spannung von einer LED abgezogen', [
          ['Sie hat den Strom nicht mit der Anzahl LEDs malgenommen', 'In Reihe fliesst durch alle LEDs derselbe Strom. Mal Anzahl rechnet man nur parallel.'],
          ['Sie hat den Strom nicht richtig in A umgerechnet', 'Die Umrechnung stimmt: V : mA = kΩ, mal 1000 gibt Ω.'],
          ['Sie hat die Spannung der LED abgezogen statt addiert', 'Abziehen ist richtig: Am Vorwiderstand liegt der Rest der Spannung.'],
        ]),
        { k: 'b) U_v', unit: 'V', v: uv },
        { k: 'c) Rv', unit: 'Ω', v: rv },
      ];
    },
    fehler: (p) => {
      const { rv, falsch } = led(p);
      return [
        { ask: 1, v: p.U - p.uf, msg: `Das ist Mias Fehler. Es sind ${p.n} LEDs in Reihe: ${p.n} · U_F abziehen.` },
        { ask: 1, v: p.n * p.uf, msg: 'Das ist die Spannung an allen LEDs zusammen. Am Vorwiderstand liegt der Rest: U_v = U − n · U_F.' },
        { ask: 2, v: falsch, msg: `Das ist Mias Wert. Am Vorwiderstand liegt nur U − ${p.n} · U_F.` },
        { ask: 2, v: (1000 * p.U) / p.i, msg: 'Am Vorwiderstand liegt nicht die ganze Spannung U. Rechne mit U_v.' },
        { ask: 2, v: rv / 1000, msg: 'V : mA gibt kΩ. In Ω noch mal 1000.' },
        { ask: 2, v: rv / p.n, msg: 'In Reihe fliesst durch alle LEDs derselbe Strom. Nicht mit der Anzahl malnehmen.' },
        { ask: 2, v: (1000 * p.n * p.uf) / p.i, msg: 'Du hast die Spannung der LEDs genommen. Für Rv brauchst du U_v.' },
      ];
    },
    tipps: (p) => [
      'Skizze: Quelle links, oben Rv und alle LEDs hintereinander. An jedes Bauteil kommt ein Spannungspfeil.',
      `Zähle die Pfeile: U = U_v + ${Array(p.n).fill('U_F').join(' + ')}.`,
      `U_v = U − ${p.n} · U_F, dann Rv = U_v : I. V : mA = kΩ.`,
    ],
    loesung: (p) => {
      const { uv, rv, falsch } = led(p);
      return [
        `a) In Reihe addieren sich die Teilspannungen. Mia zieht nur eine LED ab, es sind aber ${ZAHL[p.n]}. Schaltplan: siehe Bild.`,
        `b) ${eq(`${f('U_v')} = ${l('U')} − ${p.n} · ${f('U_F')} = ${p.U} V − ${p.n} · ${V(p.uf)} = ${f(V(uv))}`)}`,
        `c) ${eq(`Rv = ${f('U_v')} : ${m('I')} = ${V(uv)} : ${p.i} mA = ${fmt(uv / p.i, 3)} kΩ = ${om(rv)}`)}`,
        `Mit Mias ${om(falsch)} fliesst zu wenig Strom: Die LEDs leuchten zu schwach.`,
      ];
    },
    loesungsbild: (p) => {
      const { uv, rv } = led(p);
      return reihe([{ name: 'Rv', wert: om(rv), u: V(uv) }, ...Array.from({ length: p.n }, (_, i) => ({ name: `LED ${i + 1}`, u: V(p.uf), typ: 'led' as const }))], { U: `U = ${p.U} V`, I: `${p.i} mA`, gross: true, pol: true, titel: 'Schaltplan zur Aufgabe' });
    },
  }),
]);
