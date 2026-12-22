// Spannungsteiler nur mit Text: Elias zeichnet den Schaltplan selbst (Paket S4, 22.12.2026). Die Lösung zeigt den Plan.
// Erster Aufruf mit festen Werten, danach Zufallswerte. Nachgerechnet in tests/elektro-skizzieren-buch.test.ts.
// Referenz für die Darstellung: K0679 (unbelastet), K0680 (belastet, Iq durch R2, IL durch RL).
import { task, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { teiler } from './bilder';

const AP = 'nach Arbeitsbuch Physik ';
const V = (x: number) => `${fmt(x)} V`;
const mA = (x: number) => `${fmt(x, 3)} mA`;
const kO = (x: number) => `${fmt(x)} kΩ`;
const par = (a: number, b: number) => (a * b) / (a + b);

type Akku = { U: number; r1: number; r2: number; o: number[][] };
const GRENZE = 3.3;
/** Widerstände in kΩ, Ströme in mA. */
const akku = (p: Akku) => {
  const I = p.U / (p.r1 + p.r2);
  return { I, u1: I * p.r1, u2: I * p.r2 };
};

type Sensor = { U: number; UL: number; r1: number; rl: number };
const sensor = (p: Sensor) => {
  const I = (p.U - p.UL) / p.r1, IL = p.UL / p.rl, Iq = I - IL, r2 = p.UL / Iq;
  return { I, IL, Iq, r2, u2: (p.U * r2) / (p.r1 + r2) };
};

type Poti = { U: number; R: number; x: number; rl: number };
const poti = (p: Poti) => {
  const r2 = p.R * p.x, r1 = p.R - r2, r2l = par(r2, p.rl), ul = (p.U * r2l) / (r1 + r2l);
  return { r1, r2, r2l, ul, u2: p.U * p.x };
};

export const AUFGABEN_OHNE_BILD: Task[] = sauber([
  task({
    id: 'st9', karte: 'unbelastet', stufe: 1, familie: 'rechnen', src: `${AP}141/1–2 (eigene Situation)`,
    title: 'Akkuspannung messen mit dem Mikrocontroller',
    gen: erst<Akku>({ U: 12.6, r1: 30, r2: 10, o: [[1, 0, 2]] }, () => {
      const [U, r1, r2] = pick([[12.6, 30, 10], [12.6, 20, 10], [8.4, 20, 10], [8.4, 10, 10], [16.8, 47, 10], [16.8, 30, 10], [25.2, 82, 10], [25.2, 56, 10], [12.6, 33, 10]]);
      return { U, r1, r2, o: ord(3) };
    }),
    text: (p) => `Ein Mikrocontroller soll die Spannung eines Akkus messen (voll geladen ${l('U = ' + V(p.U))}, Kapazität 5 A·h). Sein Messeingang verträgt höchstens ${V(GRENZE)}. Darum liegen R1 = ${kO(p.r1)} und R2 = ${kO(p.r2)} in Reihe am Akku, R2 am Minuspol. Der Messeingang greift die Spannung an R2 ab und nimmt praktisch keinen Strom auf. Zeichne den Schaltplan mit Strom- und Spannungspfeilen. Berechne a) den Strom ${m('I')} durch den Teiler in mA und b) die Spannung ${f('U2')} am Messeingang. c) Ist das erlaubt?`,
    asks: (p) => {
      const { I, u2 } = akku(p), ok = u2 <= GRENZE;
      return [
        { k: 'a) I', unit: 'mA', v: I, d: 3 },
        { k: 'b) U2', unit: 'V', v: u2 },
        ok
          ? W('c) Erlaubt?', p.o[0], 'Ja, U2 liegt unter 3,3 V', [
            ['Nein, U2 liegt über 3,3 V', 'Vergleiche dein U2 mit 3,3 V. Hast du die Spannung an R2 genommen?'],
            ['Nein, U1 liegt über 3,3 V', 'U1 liegt an R1. Der Messeingang spürt nur die Spannung an R2.'],
          ])
          : W('c) Erlaubt?', p.o[0], 'Nein, U2 liegt über 3,3 V', [
            ['Ja, U2 liegt unter 3,3 V', 'Vergleiche dein U2 mit 3,3 V. R1 ist hier zu klein.'],
            ['Ja, denn es fliesst fast kein Strom', 'Entscheidend ist die Spannung am Eingang, nicht der Strom.'],
          ]),
      ];
    },
    fehler: (p) => {
      const { I, u1, u2 } = akku(p);
      return [
        { ask: 0, v: p.U / p.r1, msg: 'Der Strom fliesst durch R1 und R2. Teile U durch R1 + R2.' },
        { ask: 0, v: p.U / p.r2, msg: 'Der Strom fliesst durch R1 und R2. Teile U durch R1 + R2.' },
        { ask: 0, v: p.U / par(p.r1, p.r2), msg: 'Du hast parallel gerechnet. Der Eingang nimmt keinen Strom, also liegen R1 und R2 in Reihe.' },
        { ask: 0, v: I / 1000, msg: 'Das ist der Wert in A. V : kΩ gibt direkt mA.' },
        { ask: 0, v: I * 1000, msg: 'Das ist der Wert in µA. V : kΩ gibt direkt mA.' },
        { ask: 1, v: u1, msg: 'Das ist U1 an R1. Der Messeingang hängt an R2: U2 = U · R2 : (R1 + R2).' },
        { ask: 1, v: (p.U * p.r2) / p.r1, msg: 'R2 : R1 ist das Verhältnis U2 : U1. Für U2 : U teilst du durch R1 + R2.' },
        { ask: 1, v: p.U / 2, msg: 'Halb und halb nur, wenn R1 = R2 ist.' },
        { ask: 1, v: p.U - GRENZE, msg: '3,3 V ist nur die Grenze am Eingang. Rechne U2 aus R1 und R2.' },
      ].filter((e) => !(e.ask === 1 && Math.abs(e.v - u2) < 1e-9));
    },
    tipps: () => [
      'Skizze: Akku links, R1 oben, R2 unten. Vom Punkt dazwischen geht der Abgriff nach rechts. U2 zeigt vom Abgriff nach unten zum Minuspol.',
      'Kein Strom am Eingang heisst unbelastet. R1 und R2 sind eine einfache Reihenschaltung. Die Kapazität in A·h brauchst du nicht.',
      'I = U : (R1 + R2), V : kΩ = mA. Dann U2 = R2 · I, kΩ · mA = V.',
    ],
    loesung: (p) => {
      const { I, u1, u2 } = akku(p), ok = u2 <= GRENZE;
      return [
        'Schaltplan: siehe Bild. Unbelasteter Spannungsteiler. Nicht gebraucht: 5 A·h.',
        `a) ${eq(`${m('I')} = ${l('U')} : (R1 + R2) = ${V(p.U)} : ${kO(p.r1 + p.r2)} = ${m(mA(I))}`)}`,
        `b) ${eq(`${f('U2')} = ${l('U')} · R2 : (R1 + R2) = ${V(p.U)} · ${fmt(p.r2)} : ${fmt(p.r1 + p.r2)} = ${f(V(u2))}`)}. Kontrolle: ${eq(`U1 = U − U2 = ${V(u1)}`)}`,
        ok ? `c) ${V(u2)} ist kleiner als ${V(GRENZE)}. Der Eingang ist sicher.` : `c) ${V(u2)} ist grösser als ${V(GRENZE)}. Der Eingang kann kaputtgehen. R1 muss grösser sein.`,
      ];
    },
    loesungsbild: (p) => {
      const { I, u1, u2 } = akku(p);
      return teiler({ U: `U = ${V(p.U)}`, R1: kO(p.r1), R2: kO(p.r2), U1: `U1 = ${V(u1)}`, U2: `U2 = ${V(u2)}`, I: `I = ${mA(I)}`, pol: true });
    },
  }),

  task({
    id: 'st10', karte: 'belastet', stufe: 3, familie: 'umgekehrt', src: `${AP}142/6 (umgekehrt gefragt, eigene Werte)`,
    title: 'R2 für einen Sensor, dann Stecker raus',
    gen: erst<Sensor>({ U: 24, UL: 12, r1: 1.2, rl: 3 }, () => pick<Sensor>([
      { U: 24, UL: 12, r1: 0.6, rl: 1.5 }, { U: 24, UL: 12, r1: 0.8, rl: 2.4 }, { U: 24, UL: 12, r1: 1, rl: 3 }, { U: 24, UL: 12, r1: 2, rl: 6 }, { U: 24, UL: 12, r1: 2, rl: 3 },
      { U: 24, UL: 10, r1: 2, rl: 5 }, { U: 24, UL: 6, r1: 1.2, rl: 1.2 }, { U: 24, UL: 6, r1: 2, rl: 2 }, { U: 12, UL: 6, r1: 0.6, rl: 1.5 }, { U: 12, UL: 6, r1: 1.2, rl: 3 }, { U: 12, UL: 5, r1: 2, rl: 5 },
    ])),
    text: (p) => `Ein Sensor braucht ${f(V(p.UL))}. Er wirkt wie ein Widerstand RL = ${kO(p.rl)}. Im Schaltschrank gibt es nur ${l('U = ' + V(p.U))}. R1 = ${kO(p.r1)} ist schon eingebaut und liegt zwischen Plus und dem Abgriff. R2 kommt zwischen Abgriff und Minus, parallel zum Sensor. Zeichne den Schaltplan mit allen Strömen und Spannungen. Berechne a) den Laststrom ${m('IL')}, b) den Strom ${m('I')} durch R1, c) den Querstrom ${m('Iq')} durch R2 und d) R2. e) Jemand zieht den Stecker des Sensors aus. Auf welchen Wert steigt die Spannung ${f('U2')} am Abgriff?`,
    asks: (p) => {
      const { I, IL, Iq, r2, u2 } = sensor(p);
      return [
        { k: 'a) IL', unit: 'mA', v: IL },
        { k: 'b) I', unit: 'mA', v: I },
        { k: 'c) Iq', unit: 'mA', v: Iq },
        { k: 'd) R2', unit: 'kΩ', v: r2 },
        { k: 'e) U2', unit: 'V', v: u2 },
      ];
    },
    fehler: (p) => {
      const { I, IL, Iq, r2, u2 } = sensor(p);
      return [
        { ask: 0, v: p.U / p.rl, msg: `Am Sensor liegen nur ${V(p.UL)}, nicht die ganze Spannung U.` },
        { ask: 1, v: p.U / p.r1, msg: 'An R1 liegt nicht U, sondern U1 = U − U2L.' },
        { ask: 1, v: p.UL / p.r1, msg: `${V(p.UL)} liegen am Sensor. An R1 liegt der Rest: U1 = U − U2L.` },
        { ask: 1, v: p.U / (p.r1 + p.rl), msg: 'R2 fehlt in dieser Rechnung. Nimm U1 = U − U2L und teile durch R1.' },
        { ask: 2, v: I + IL, msg: 'Knotenregel am Abgriff: I fliesst hinein, IL und Iq fliessen heraus. Also Iq = I − IL.' },
        { ask: 2, v: 10 * IL, msg: 'Die Faustregel 10 · IL gilt nur, wenn du R1 frei wählst. Hier ist R1 gegeben: Iq = I − IL.' },
        { ask: 2, v: I, msg: 'Das ist der Strom durch R1. Ein Teil davon fliesst durch den Sensor: Iq = I − IL.' },
        { ask: 3, v: p.UL / I, msg: 'Du hast den Sensor vergessen. Das ist der Ersatzwiderstand R2L. Durch R2 fliesst nur Iq.' },
        { ask: 3, v: (p.U - p.UL) / Iq, msg: 'An R2 liegt die Spannung des Sensors, nicht U1.' },
        { ask: 3, v: 1000 * r2, msg: 'Das ist der Wert in Ω. V : mA gibt direkt kΩ.' },
        { ask: 4, v: p.UL, msg: 'Ohne Sensor fliesst kein IL mehr. R1 und R2 sind dann eine reine Reihenschaltung, und U2 steigt.' },
        { ask: 4, v: p.U, msg: 'Ganz auf U steigt die Spannung nicht. R2 ist noch da und es fliesst weiter Strom.' },
        { ask: 4, v: p.U - u2, msg: 'Das ist U1 an R1. Gesucht ist die Spannung an R2.' },
      ];
    },
    tipps: () => [
      'Skizze: R1 oben, R2 unten. Rechts neben R2 hängt der Sensor RL, oben am Abgriff und unten an Minus. Strom I kommt durch R1 und teilt sich in Iq und IL.',
      'IL = U2L : RL. An R1 liegt U1 = U − U2L, also I = U1 : R1. Knotenregel: Iq = I − IL.',
      'R2 = U2L : Iq (V : mA = kΩ). Für e) ohne Sensor: U2 = U · R2 : (R1 + R2).',
    ],
    loesung: (p) => {
      const { I, IL, Iq, r2, u2 } = sensor(p);
      return [
        `Schaltplan: siehe Bild. Mit Sensor ist ${eq(`${f('U2L')} = ${V(p.UL)}`)}.`,
        `a) ${eq(`${m('IL')} = ${f('U2L')} : RL = ${V(p.UL)} : ${kO(p.rl)} = ${m(mA(IL))}`)}`,
        `b) ${eq(`${f('U1')} = ${l('U')} − ${f('U2L')} = ${V(p.U - p.UL)}`)}, ${eq(`${m('I')} = ${f('U1')} : R1 = ${V(p.U - p.UL)} : ${kO(p.r1)} = ${m(mA(I))}`)}`,
        `c) ${eq(`${m('Iq')} = ${m('I')} − ${m('IL')} = ${mA(I)} − ${mA(IL)} = ${m(mA(Iq))}`)}`,
        `d) ${eq(`R2 = ${f('U2L')} : ${m('Iq')} = ${V(p.UL)} : ${mA(Iq)} = ${kO(r2)}`)}`,
        `e) ${eq(`${f('U2')} = ${l('U')} · R2 : (R1 + R2) = ${V(p.U)} · ${fmt(r2)} : ${fmt(p.r1 + r2)} = ${f(V(u2))}`)}. Die Spannung steigt um ${V(u2 - p.UL)}. Je grösser Iq gegenüber IL, desto kleiner ist dieser Sprung.`,
      ];
    },
    loesungsbild: (p) => {
      const { I, IL, Iq, r2 } = sensor(p);
      return teiler({ U: `U = ${V(p.U)}`, R1: kO(p.r1), R2: kO(r2), RL: kO(p.rl), U1: `U1 = ${V(p.U - p.UL)}`, U2: `U2L = ${V(p.UL)}`, I: `I = ${mA(I)}`, Iq: `Iq = ${mA(Iq)}`, IL: `IL = ${mA(IL)}`, pol: true });
    },
  }),

  task({
    id: 'st11', karte: 'belastet', stufe: 2, familie: 'waswaere', src: `${AP}141/4 und 142/5 (kombiniert, eigene Last)`,
    title: 'Potentiometer: zuerst leer, dann mit Last',
    gen: erst<Poti>({ U: 20, R: 20, x: 0.75, rl: 30 }, () => ({
      ...pick([{ R: 20, x: 0.75, rl: 30 }, { R: 10, x: 0.6, rl: 12 }, { R: 10, x: 0.6, rl: 3 }, { R: 20, x: 0.6, rl: 12 }, { R: 10, x: 0.4, rl: 4 }, { R: 5, x: 0.4, rl: 2 }, { R: 10, x: 0.8, rl: 8 }, { R: 20, x: 0.3, rl: 6 }]),
      U: pick([10, 12, 20, 24]),
    })),
    text: (p) => `Ein Potentiometer mit R = ${kO(p.R)} liegt an ${l('U = ' + V(p.U))}. Der Schleifer steht auf ${Math.round(100 * p.x)} %, gemessen vom Minuspol aus. Zuerst hängt am Schleifer nichts. Danach schliesst du zwischen Schleifer und Minuspol eine Last RL = ${kO(p.rl)} an. Zeichne den Schaltplan mit Last. Zeichne das Potentiometer als zwei Widerstände R1 (oben) und R2 (unten). Berechne a) R2, b) die Spannung ${f('U2')} ohne Last, c) den Ersatzwiderstand R2L und d) die Spannung ${f('U2L')} mit Last.`,
    asks: (p) => {
      const { r2, u2, r2l, ul } = poti(p);
      return [
        { k: 'a) R2', unit: 'kΩ', v: r2 },
        { k: 'b) U2', unit: 'V', v: u2 },
        { k: 'c) R2L', unit: 'kΩ', v: r2l },
        { k: 'd) U2L', unit: 'V', v: ul },
      ];
    },
    fehler: (p) => {
      const { r1, r2, r2l, ul, u2 } = poti(p), zuGross = par(p.R, p.rl);
      return [
        { ask: 0, v: r1, msg: 'Das ist R1, der Teil über dem Schleifer. Die Prozente zählen vom Minuspol aus, also für R2.' },
        { ask: 1, v: p.U - u2, msg: 'Das ist U1 am oberen Teil. U2 liegt zwischen Schleifer und Minuspol.' },
        { ask: 2, v: zuGross, msg: 'Die Last liegt nur parallel zu R2, nicht zum ganzen Potentiometer.' },
        { ask: 2, v: r2 + p.rl, msg: 'R2 und RL liegen parallel, nicht in Reihe: R2L = R2 · RL : (R2 + RL).' },
        { ask: 2, v: par(r1, p.rl), msg: 'Du hast R1 genommen. Die Last hängt zwischen Schleifer und Minuspol, also an R2.' },
        { ask: 3, v: u2, msg: 'Das ist die Spannung ohne Last. Mit Last ist der untere Teil kleiner: rechne mit R2L.' },
        { ask: 3, v: (p.U * r2l) / p.R, msg: 'Der Gesamtwiderstand ist jetzt R1 + R2L, nicht mehr der ganze Potentiometer-Widerstand R.' },
        { ask: 3, v: (p.U * r2l) / (p.R + r2l), msg: 'Oben liegt nur R1, nicht das ganze Potentiometer: U2L = U · R2L : (R1 + R2L).' },
        { ask: 3, v: p.U - ul, msg: 'Das ist die Spannung an R1. U2L liegt am unteren Teil mit der Last.' },
      ];
    },
    tipps: (p) => [
      'Skizze: R1 oben, R2 unten, dazwischen der Schleifer als Abgriff. Die Last RL hängt rechts neben R2, parallel dazu.',
      `R2 = ${fmt(p.x)} · R, R1 = R − R2. Ohne Last teilt sich U im Verhältnis der Widerstände.`,
      'R2L = R2 · RL : (R2 + RL), dann U2L = U · R2L : (R1 + R2L).',
    ],
    loesung: (p) => {
      const { r1, r2, r2l, ul, u2 } = poti(p);
      return [
        'Schaltplan: siehe Bild. Der Schleifer teilt das Potentiometer in R1 und R2.',
        `a) ${eq(`R2 = ${fmt(p.x)} · ${kO(p.R)} = ${kO(r2)}`)}, ${eq(`R1 = ${kO(p.R)} − ${kO(r2)} = ${kO(r1)}`)}`,
        `b) ${eq(`${f('U2')} = ${l('U')} · R2 : R = ${V(p.U)} · ${fmt(r2)} : ${fmt(p.R)} = ${f(V(u2))}`)}`,
        `c) ${eq(`R2L = R2 · RL : (R2 + RL) = ${fmt(r2)} · ${fmt(p.rl)} : ${fmt(r2 + p.rl)} = ${kO(r2l)}`)}`,
        `d) ${eq(`${f('U2L')} = ${l('U')} · R2L : (R1 + R2L) = ${V(p.U)} · ${fmt(r2l)} : ${fmt(r1 + r2l)} = ${f(V(ul))}`)}. Die Last zieht die Spannung um ${V(u2 - ul)} herunter.`,
      ];
    },
    loesungsbild: (p) => {
      const { r1, r2, ul } = poti(p);
      return teiler({ U: `U = ${V(p.U)}`, R1: kO(r1), R2: kO(r2), RL: kO(p.rl), U1: `U1 = ${V(p.U - ul)}`, U2: `U2L = ${V(ul)}`, I: 'I', Iq: 'Iq', IL: 'IL', pol: true });
    },
  }),
]);
