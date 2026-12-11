// Aufgaben zum Kapitel «Elektrische Leistung und Arbeit», nach Tabellenbuch Metall S. 54–56 und Rechenbuch Metall S. 143–151, 293–295.
// Eigene Zahlenwerte und eigene Worte. Farben im Text: Strom grün (st), Spannung blau (sp), Leistung und Arbeit orange (le).
import { task, type Task } from '../../../core/types';
import { eq, l as sp, m as st, v as le } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, RF, sauber, W } from '../../maschinen/hilfe';
import { gemischt } from '../parallelschaltung/bilder';
import * as B from './bilder';

const RB = 'nach Rechenbuch Metall, S. ';
const TB = 'nach Tabellenbuch Metall, S. ';
const W3 = Math.sqrt(3);
const W2 = Math.SQRT2;
const f2 = (x: number) => fmt(x, 2);
const f3 = (x: number) => fmt(x, 3);
const fr = (x: number) => x.toFixed(2).replace('.', ',');
/** Übliche Nennströme von Sicherungen in A. */
const SICH = [10, 13, 16, 20, 25, 32, 40];

/** Drehstrommotoren: P_2 in kW, I in A, cos φ, n in 1/min (übliche Baugrössen, eigene Werte). */
const MOT = [
  { P: 4, I: 7.9, c: 0.82, n: 1445 }, { P: 2.2, I: 4.6, c: 0.8, n: 1430 }, { P: 5.5, I: 10.6, c: 0.83, n: 1460 },
  { P: 7.5, I: 14.2, c: 0.84, n: 1460 }, { P: 11, I: 20.6, c: 0.85, n: 1470 },
];

export const AUFGABEN: Task[] = sauber([
  // ================= Leistung =================
  task({
    id: 'el1', karte: 'leist', stufe: 1, familie: 'rechnen', src: RB + '144, Aufgabe 2',
    title: 'Halogenlampe: Leistung und Widerstand',
    gen: erst({ U: 12, I: 4.2 }, () => ({ U: pick([12, 24]), I: pick([1.5, 2.5, 3, 3.5]) })),
    draw: (p) => B.kreis({ name: 'Lampe', last: 'lampe', U: `${p.U} V`, I: `I = ${fmt(p.I)} A`, P: 'P = ?', R: 'R = ?' }),
    text: (p) => `Eine Halogenlampe an einer Drehmaschine liegt an ${sp('U = ' + p.U + ' V')}. Es fliesst ${st('I = ' + fmt(p.I) + ' A')}. Berechne a) die elektrische Leistung P und b) den Widerstand R im Betrieb.`,
    asks: (p) => [{ k: 'a) P', unit: 'W', v: p.U * p.I }, { k: 'b) R', unit: 'Ω', v: p.U / p.I }],
    fehler: (p) => [
      { ask: 0, v: p.U / p.I, msg: 'U : I gibt den Widerstand. Für die Leistung rechnest du U mal I.' },
      { ask: 1, v: p.I / p.U, msg: 'Umgekehrt geteilt. R = U : I.' },
    ],
    tipps: () => ['Leistung = Spannung mal Strom.', 'V · A = W und V : A = Ω.', 'P = U · I und R = U : I'],
    loesung: (p) => [
      `a) ${eq(`${le('P')} = ${sp('U')} · ${st('I')} = ${p.U} V · ${fmt(p.I)} A = ${le(fmt(p.U * p.I) + ' W')}`)}`,
      `b) ${eq(`R = ${sp('U')} : ${st('I')} = ${p.U} V : ${fmt(p.I)} A = ${fmt(p.U / p.I)} Ω`)}`,
      `Kontrolle: ${eq(`P = U² : R = (${p.U} V)² : ${fmt(p.U / p.I)} Ω ≈ ${fmt(p.U * p.I)} W`)}`,
    ],
  }),

  task({
    id: 'el2', karte: 'leist', stufe: 1, familie: 'umgekehrt', src: RB + '144, Aufgabe 6',
    title: 'Magnetventil: Strom der Spule',
    gen: erst({ P: 14 }, () => ({ P: pick([4.8, 8, 9.6, 16, 18, 21]) })),
    draw: (p) => B.kreis({ name: 'Spule', last: 'spule', U: '24 V', I: 'I = ?', P: `${fmt(p.P)} W`, R: 'R = ?' }),
    text: (p) => `Die Spule eines Magnetventils ist für ${sp('U = 24 V')} Gleichspannung und ${le('P = ' + fmt(p.P) + ' W')} gebaut. Berechne a) den Strom I in mA und b) den Widerstand R der Spule.`,
    asks: (p) => [{ k: 'a) I', unit: 'mA', v: (p.P / 24) * 1000 }, { k: 'b) R', unit: 'Ω', v: 576 / p.P }],
    fehler: (p) => [
      { ask: 0, v: p.P * 24, msg: 'Stelle zuerst um: Aus P = U · I folgt I = P : U.' },
      { ask: 0, v: 24 / p.P, msg: 'Umgekehrt geteilt. I = P : U.' },
      { ask: 1, v: 24 / ((p.P / 24) * 1000), msg: 'Setze den Strom in A ein, nicht in mA.' },
    ],
    tipps: () => ['P und U sind bekannt. Stelle P = U · I nach I um.', 'I = P : U gibt A. Mal 1000 gibt mA.', 'R = U : I mit I in A, oder direkt R = U² : P.'],
    loesung: (p) => [
      `a) ${eq(`${st('I')} = ${le('P')} : ${sp('U')} = ${fmt(p.P)} W : 24 V = ${f3(p.P / 24)} A = ${st(fmt((p.P / 24) * 1000) + ' mA')}`)}`,
      `b) ${eq(`R = ${sp('U')} : ${st('I')} = 24 V : ${f3(p.P / 24)} A = ${fmt(576 / p.P)} Ω`)}`,
    ],
  }),

  task({
    id: 'el3', karte: 'leist', stufe: 2, familie: 'rechnen', src: RB + '143 (P = I² · R und P = U² : R)',
    title: 'Heizstab: zwei Wege zur Leistung',
    gen: erst({ R: 46 }, () => ({ R: pick([23, 35, 40, 53, 66, 88]) })),
    draw: (p) => B.kreis({ name: 'Heizstab', ac: true, U: '230 V', I: 'I = ?', P: 'P = ?', R: `${p.R} Ω` }),
    text: (p) => `Ein Heizstab hat den Widerstand R = ${p.R} Ω und liegt an ${sp('U = 230 V')}. Berechne a) den Strom I und b) die Leistung P in kW. Rechne P auf zwei Wegen: mit I² · R und mit U² : R.`,
    asks: (p) => [{ k: 'a) I', unit: 'A', v: 230 / p.R }, { k: 'b) P', unit: 'kW', v: 52900 / p.R / 1000, d: 3 }],
    fehler: (p) => [
      { ask: 0, v: 230 * p.R, msg: 'Ohmsches Gesetz: I = U : R, nicht U · R.' },
      { ask: 1, v: 230 / 1000, msg: 'I · R ist die Spannung. Für die Leistung kommt I im Quadrat vor: I² · R.' },
    ],
    tipps: () => ['Zuerst das Ohmsche Gesetz: I = U : R.', 'P = I² · R: Nur I wird quadriert, nicht R.', 'P = U² : R muss das Gleiche geben. 1 kW = 1000 W.'],
    loesung: (p) => {
      const I = 230 / p.R, P = 52900 / p.R;
      return [
        `a) ${eq(`${st('I')} = ${sp('U')} : R = 230 V : ${p.R} Ω = ${st(fmt(I) + ' A')}`)}`,
        `b) ${eq(`${le('P')} = ${st('I')}² · R = (${f3(I)} A)² · ${p.R} Ω ≈ ${fmt(P)} W = ${le(f3(P / 1000) + ' kW')}`)}`,
        `Zweiter Weg: ${eq(`${le('P')} = ${sp('U')}² : R = (230 V)² : ${p.R} Ω = ${fmt(P)} W`)}`,
        'Diese Formeln gelten bei ohmscher Belastung, zum Beispiel bei Wärmegeräten. Bei Motoren kommt cos φ dazu.',
      ];
    },
  }),

  task({
    id: 'el4', karte: 'leist', stufe: 3, familie: 'bild', src: RB + '144, Aufgabe 9',
    title: 'Leistungshyperbel: Was hält der Widerstand aus?',
    gen: erst({ P: 1, R: 1500 }, () => ({ P: pick([0.5, 1]), R: pick([1000, 2200, 3300, 4700]) })),
    draw: (p) => B.hyperbel({ P: p.P, R: p.R, rName: `${fmt(p.R / 1000)} kΩ` }),
    loesungsbild: (p) => B.hyperbel({ P: p.P, R: p.R, rName: `${fmt(p.R / 1000)} kΩ`, zeige: true }),
    text: (p) => `Ein Widerstand mit R = ${fmt(p.R / 1000)} kΩ darf höchstens mit ${le('P = ' + fmt(p.P) + ' W')} belastet werden. Die orange Kurve zeigt alle Wertepaare mit dieser Leistung, rechts oben ist es verboten. Berechne a) die höchste Spannung U und b) den höchsten Strom I in mA. Kontrolliere am Schnittpunkt im Schaubild.`,
    asks: (p) => [{ k: 'a) U', unit: 'V', v: Math.sqrt(p.P * p.R) }, { k: 'b) I', unit: 'mA', v: Math.sqrt(p.P / p.R) * 1000 }],
    fehler: (p) => [
      { ask: 0, v: p.P * p.R, msg: 'P · R ist U². Ziehe noch die Wurzel.' },
      { ask: 1, v: (p.P / p.R) * 1000, msg: 'P : R ist I². Ziehe zuerst die Wurzel, dann rechne in mA um.' },
    ],
    tipps: () => ['Aus P = U² : R folgt U² = P · R.', 'U = √(P · R) mit R in Ω.', 'I = √(P : R) oder I = U : R. Dann in mA umrechnen.'],
    loesung: (p) => {
      const U = Math.sqrt(p.P * p.R), I = U / p.R;
      return [
        `a) ${eq(`${sp('U')} = √(${le('P')} · R) = √(${fmt(p.P)} W · ${fmt(p.R)} Ω) = ${sp(fmt(U) + ' V')}`)}`,
        `b) ${eq(`${st('I')} = ${sp('U')} : R = ${fmt(U)} V : ${fmt(p.R)} Ω = ${fmt(I, 4)} A = ${st(fmt(I * 1000) + ' mA')}`)}`,
        'Im Schaubild: Die Widerstandsgerade schneidet die Hyperbel genau bei diesen Werten. Links unterhalb der Kurve ist der Betrieb erlaubt.',
      ];
    },
  }),

  task({
    id: 'el5', karte: 'leist', stufe: 2, familie: 'waswaere', src: 'Kreativ · Was wäre wenn',
    title: 'Heizlüfter an halber Spannung',
    gen: () => ({ P: pick([1200, 1600, 2000, 2400]), o: ord(4) }),
    draw: (p) => B.kreis({ name: 'Heizdraht', ac: true, U: '115 V', P: 'P = ?', R: 'R bleibt' }),
    text: (p) => `Ein Heizlüfter ist für ${sp('230 V')} gebaut und hat dort ${le('P = ' + p.P + ' W')}. Jemand nimmt ihn mit in ein Land mit ${sp('115 V')}. Nimm an, der Widerstand des Heizdrahts bleibt gleich. a) Was passiert mit der Leistung? b) Wie gross ist sie?`,
    asks: (p) => [
      W('a) Leistung', p.o[0], 'Sie sinkt auf ein Viertel.', [
        ['Sie sinkt auf die Hälfte.', 'Auch der Strom halbiert sich, denn I = U : R. Halbe Spannung mal halber Strom gibt ein Viertel.'],
        ['Sie bleibt gleich gross.', 'Das wäre nur so, wenn der Strom doppelt so gross würde. Bei gleichem R wird er aber kleiner.'],
        ['Sie steigt auf das Doppelte.', 'Weniger Spannung treibt weniger Strom durch den Draht. Die Leistung kann nur sinken.'],
      ]),
      { k: 'b) P', unit: 'W', v: p.P / 4 },
    ],
    fehler: (p) => [{ ask: 1, v: p.P / 2, msg: 'Nicht nur U halbiert sich, auch I. Die Leistung hängt von U² ab.' }],
    tipps: () => ['R bleibt gleich. Welche Formel für P enthält U und R?', 'P = U² : R. Was passiert mit U², wenn U halb so gross ist?', '(1 : 2)² = 1 : 4'],
    loesung: (p) => [
      'a) P hängt vom Quadrat der Spannung ab. Halbe Spannung gibt ein Viertel der Leistung.',
      `${eq(`R = ${sp('U')}² : ${le('P')} = (230 V)² : ${p.P} W = ${fmt(52900 / p.P)} Ω`)}`,
      `b) ${eq(`${le('P')} = ${sp('U')}² : R = (115 V)² : ${fmt(52900 / p.P)} Ω ≈ ${le(p.P / 4 + ' W')}`)}`,
      'Warnung: Umgekehrt wird es gefährlich. Ein 115-V-Gerät an 230 V hätte die vierfache Leistung und kann brennen.',
    ],
  }),

  task({
    id: 'el6', karte: 'leist', stufe: 3, familie: 'kette', src: RB + '150, Aufgabe 6c',
    title: 'Heizdraht auslegen: Wie lang muss er sein?',
    gen: erst({ P: 1500, d: 0.6 }, () => ({ P: pick([800, 1000, 1200, 1800]), d: pick([0.5, 0.6, 0.7, 0.8]) })),
    draw: (p) => B.kreis({ name: 'CrAl20 5', ac: true, U: '230 V', P: `${p.P} W`, R: `⌀ ${fmt(p.d)} mm` }),
    text: (p) => `Ein Glühofen soll an ${sp('U = 230 V')} die Leistung ${le('P = ' + p.P + ' W')} haben. Der Heizdraht ist aus CrAl20 5 (ρ = 1,37 Ω · mm²/m) und hat d = ${fmt(p.d)} mm. Berechne a) den nötigen Widerstand R und b) die Länge l des Drahts. Die Erwärmung wird nicht berücksichtigt.`,
    asks: (p) => {
      const R = 52900 / p.P;
      return [{ k: 'a) R', unit: 'Ω', v: R }, { k: 'b) l', unit: 'm', v: (R * Math.PI * p.d * p.d) / 4 / 1.37 }];
    },
    fehler: (p) => {
      const R = 52900 / p.P;
      return [
        { ask: 0, v: 230 / p.P, msg: 'Quadriere die Spannung: R = U² : P.' },
        { ask: 1, v: (R * p.d) / 1.37, msg: 'Du hast den Durchmesser eingesetzt. Rechne zuerst A = π · d² : 4.' },
        { ask: 1, v: (R * Math.PI * p.d * p.d) / 1.37, msg: 'Bei der Fläche fehlt «: 4».' },
      ];
    },
    tipps: () => ['Kette: P und U → R → l.', 'R = U² : P. Dann A = π · d² : 4.', 'Aus R = ρ · l : A folgt l = R · A : ρ.'],
    loesung: (p) => {
      const R = 52900 / p.P, A = (Math.PI * p.d * p.d) / 4;
      return [
        `a) ${eq(`R = ${sp('U')}² : ${le('P')} = (230 V)² : ${p.P} W = ${fmt(R)} Ω`)}`,
        `${eq(`A = π · d² : 4 = π · (${fmt(p.d)} mm)² : 4 = ${f3(A)} mm²`)}`,
        `b) ${eq(`l = R · A : ρ = ${fmt(R)} Ω · ${f3(A)} mm² : 1,37 Ω · mm²/m = ${fmt((R * A) / 1.37)} m`)}`,
        'Mit Kupfer wäre der Draht etwa 77-mal so lang. Darum nimmt man für Heizdrähte Werkstoffe mit grossem ρ.',
      ];
    },
  }),

  // ================= Reihe und parallel =================
  task({
    id: 'el32', karte: 'leist', stufe: 2, familie: 'rechnen', src: RB + '143, Beispiel, und S. 144, Aufgabe 7',
    title: 'Anlasser: zugeführte Leistung und Wirkungsgrad',
    gen: erst({ U: 10.5, I: 480, P2: 2.2 }, () => {
      const U = pick([9.6, 10, 10.5, 11]), I = pick([300, 400, 480, 600]);
      return { U, I, P2: Math.round((U * I * pick([0.42, 0.48, 0.55])) / 100) / 10 };
    }),
    draw: (p) => B.kreis({ name: 'Anlasser', last: 'motor', U: `${fmt(p.U)} V`, I: `I = ${p.I} A`, P: `P_2 = ${fmt(p.P2)} kW` }),
    text: (p) => `Der Anlasser eines Gabelstaplers liegt beim Start an ${sp('U = ' + fmt(p.U) + ' V')} Gleichspannung und nimmt ${st('I = ' + p.I + ' A')} auf. An den Zahnkranz gibt er ${le('P_2 = ' + fmt(p.P2) + ' kW')} ab. Berechne a) die zugeführte Leistung P_1 in kW und b) den Wirkungsgrad η.`,
    asks: (p) => [{ k: 'a) P_1', unit: 'kW', v: (p.U * p.I) / 1000, d: 3 }, { k: 'b) η', unit: '', v: (p.P2 * 1000) / (p.U * p.I), d: 3 }],
    fehler: (p) => [
      { ask: 0, v: p.P2, msg: 'Das ist die abgegebene Leistung. Die zugeführte rechnest du aus U und I.' },
      { ask: 1, v: (p.U * p.I) / (p.P2 * 1000), msg: 'Umgekehrt geteilt. η = P_2 : P_1 ist immer kleiner als 1.' },
    ],
    tipps: () => ['Bei Gleichspannung gilt P = U · I auch für einen Motor.', 'P_1 = U · I. Durch 1000 gibt kW.', 'η = P_2 : P_1, beide in kW.'],
    loesung: (p) => {
      const P1 = (p.U * p.I) / 1000;
      return [
        `a) ${eq(`${le('P_1')} = ${sp('U')} · ${st('I')} = ${fmt(p.U)} V · ${p.I} A = ${fmt(p.U * p.I)} W = ${le(f3(P1) + ' kW')}`)}`,
        `b) ${eq(`η = ${le('P_2')} : ${le('P_1')} = ${fmt(p.P2)} kW : ${f3(P1)} kW = ${f3((p.P2 * 1000) / (p.U * p.I))}`)}`,
        'Mehr als die Hälfte geht als Wärme verloren: in den Wicklungen und in den Lagern. Darum soll man nie länger als ein paar Sekunden starten.',
      ];
    },
  }),

  task({
    id: 'el33', karte: 'leist', stufe: 2, familie: 'kette', src: 'Kreativ · kombiniert, nach Rechenbuch Metall, S. 144, Aufgabe 4',
    title: 'Glühlampe oder LED: gleich viel Licht',
    gen: erst({ P: 60, e: 0.3 }, () => ({ P: pick([40, 60, 75, 100]), e: pick([0.25, 0.3]) })),
    draw: (p) => B.kette([{ name: 'Glühlampe', eta: 'η = 0,05' }], [`P_1 = ${p.P} W`, 'P_2 = ?']),
    text: (p) => `Eine Glühlampe in der Werkstatt hat ${le('P_1 = ' + p.P + ' W')}. Nimm an: Ihr Wirkungsgrad ist η = 0,05, der Rest wird Wärme. Eine LED-Lampe hat η = ${fmt(p.e)}. Sie soll gleich viel Licht geben. Berechne a) die Lichtleistung P_2, b) die Leistung P_1 der LED-Lampe und c) die Ersparnis K in Fr. für 1000 h Betrieb bei K_p = 0,30 Fr./(kW·h).`,
    asks: (p) => {
      const P2 = p.P * 0.05, PL = P2 / p.e;
      return [{ k: 'a) P_2', unit: 'W', v: P2 }, { k: 'b) P_1 LED', unit: 'W', v: PL }, { k: 'c) K', unit: 'Fr.', v: ((p.P - PL) * 1000 * 0.3) / 1000 }];
    },
    fehler: (p) => {
      const P2 = p.P * 0.05;
      return [
        { ask: 0, v: p.P / 0.05, msg: 'Das Licht ist nur ein kleiner Teil der zugeführten Leistung: P_2 = η · P_1.' },
        { ask: 1, v: P2 * p.e, msg: 'Die LED muss mehr aufnehmen, als sie als Licht abgibt: P_1 = P_2 : η.' },
        { ask: 2, v: (p.P * 1000 * 0.3) / 1000, msg: 'Die LED braucht auch Strom. Gespart wird nur der Unterschied.' },
      ];
    },
    tipps: () => ['Gleich viel Licht heisst: gleiche Lichtleistung P_2.', 'P_2 = η · P_1 bei der Glühlampe, dann P_1 = P_2 : η bei der LED.', 'Ersparnis: Unterschied der Leistungen mal Zeit mal Preis.'],
    loesung: (p) => {
      const P2 = p.P * 0.05, PL = P2 / p.e, dW = ((p.P - PL) * 1000) / 1000;
      return [
        `a) ${eq(`${le('P_2')} = η · ${le('P_1')} = 0,05 · ${p.P} W = ${le(fmt(P2) + ' W')}`)}`,
        `b) ${eq(`${le('P_1')} = ${le('P_2')} : η = ${fmt(P2)} W : ${fmt(p.e)} = ${le(fmt(PL) + ' W')}`)}`,
        `c) ${eq(`${le('W')} = (${p.P} W − ${fmt(PL)} W) · 1000 h = ${fmt(dW)} kW·h`)}, ${eq(`K = ${le('W')} · K_p = ${fmt(dW)} kW·h · 0,30 Fr./(kW·h) = ${fr(dW * 0.3)} Fr.`)}`,
      ];
    },
  }),

  task({
    id: 'el7', karte: 'schalt', stufe: 2, familie: 'rechnen', src: 'nach Tabellenbuch Metall, S. 54 und 56',
    title: 'Leistung in der Reihenschaltung',
    gen: erst({ U: 24, a: 20, b: 30 }, () => ({ U: pick([12, 24, 48]), ...pick([{ a: 10, b: 15 }, { a: 12, b: 24 }, { a: 18, b: 30 }, { a: 8, b: 40 }]) })),
    draw: (p) => B.reihe({ name: 'R_1', R: `${p.a} Ω`, P: 'P_1 = ?' }, { name: 'R_2', R: `${p.b} Ω`, P: 'P_2 = ?' }, { U: `U = ${p.U} V`, I: 'I = ?' }),
    text: (p) => `Zwei Heizwiderstände R_1 = ${p.a} Ω und R_2 = ${p.b} Ω liegen in Reihe an ${sp('U = ' + p.U + ' V')}. Berechne a) den Strom I, b) die Leistungen P_1 und P_2 und c) die Gesamtleistung P.`,
    asks: (p) => {
      const I = p.U / (p.a + p.b);
      return [{ k: 'a) I', unit: 'A', v: I, d: 3 }, { k: 'b) P_1', unit: 'W', v: I * I * p.a }, { k: 'b) P_2', unit: 'W', v: I * I * p.b }, { k: 'c) P', unit: 'W', v: p.U * I }];
    },
    fehler: (p) => {
      const I = p.U / (p.a + p.b);
      return [
        { ask: 0, v: p.U / ((p.a * p.b) / (p.a + p.b)), msg: 'Das ist der Strom der Parallelschaltung. In Reihe gilt R = R_1 + R_2.' },
        { ask: 1, v: (p.U * p.U) / p.a, msg: 'An R_1 liegt nicht die ganze Spannung U, nur die Teilspannung U_1. Nimm P_1 = I² · R_1.' },
        { ask: 2, v: (p.U * p.U) / p.b, msg: 'An R_2 liegt nicht die ganze Spannung U, nur die Teilspannung U_2. Nimm P_2 = I² · R_2.' },
        { ask: 3, v: I * I * Math.abs(p.b - p.a), msg: 'Leistungen addierst du immer: P = P_1 + P_2.' },
      ];
    },
    tipps: () => ['In Reihe ist der Strom überall gleich.', 'I = U : (R_1 + R_2)', 'P_1 = I² · R_1, P_2 = I² · R_2. Am Schluss addieren.'],
    loesung: (p) => {
      const I = p.U / (p.a + p.b);
      return [
        `a) ${eq(`${st('I')} = ${sp('U')} : (R_1 + R_2) = ${p.U} V : ${p.a + p.b} Ω = ${st(f3(I) + ' A')}`)}`,
        `b) ${eq(`${le('P_1')} = ${st('I')}² · R_1 = (${f3(I)} A)² · ${p.a} Ω = ${le(fmt(I * I * p.a) + ' W')}`)}`,
        `${eq(`${le('P_2')} = ${st('I')}² · R_2 = (${f3(I)} A)² · ${p.b} Ω = ${le(fmt(I * I * p.b) + ' W')}`)}`,
        `c) ${eq(`${le('P')} = ${le('P_1')} + ${le('P_2')} = ${le(fmt(p.U * I) + ' W')}`)}. Kontrolle: ${eq(`P = U · I = ${p.U} V · ${f3(I)} A ≈ ${fmt(p.U * I)} W`)}`,
        'In Reihe hat der grössere Widerstand die grössere Leistung.',
      ];
    },
  }),

  task({
    id: 'el8', karte: 'schalt', stufe: 2, familie: 'rechnen', src: 'nach Tabellenbuch Metall, S. 54 und 56',
    title: 'Leistung in der Parallelschaltung',
    gen: erst({ U: 24, a: 20, b: 30 }, () => ({ U: pick([12, 24, 48]), ...pick([{ a: 10, b: 15 }, { a: 12, b: 24 }, { a: 18, b: 30 }, { a: 8, b: 40 }]) })),
    draw: (p) => B.parallel({ name: 'R_1', R: `${p.a} Ω`, P: 'P_1 = ?' }, { name: 'R_2', R: `${p.b} Ω`, P: 'P_2 = ?' }, { U: `${p.U} V`, I: 'I = ?' }),
    text: (p) => `Die gleichen Heizwiderstände liegen jetzt parallel: R_1 = ${p.a} Ω und R_2 = ${p.b} Ω an ${sp('U = ' + p.U + ' V')}. Berechne a) P_1 und P_2, b) die Gesamtleistung P und c) den Gesamtstrom I.`,
    asks: (p) => {
      const a = (p.U * p.U) / p.a, b = (p.U * p.U) / p.b;
      return [{ k: 'a) P_1', unit: 'W', v: a }, { k: 'a) P_2', unit: 'W', v: b }, { k: 'b) P', unit: 'W', v: a + b }, { k: 'c) I', unit: 'A', v: (a + b) / p.U }];
    },
    fehler: (p) => {
      const i = p.U / (p.a + p.b);
      return [
        { ask: 0, v: i * i * p.a, msg: 'Das ist die Reihenschaltung. Parallel liegt an jedem Widerstand die volle Spannung U.' },
        { ask: 1, v: i * i * p.b, msg: 'Das ist die Reihenschaltung. Parallel liegt an jedem Widerstand die volle Spannung U.' },
        { ask: 2, v: (p.U * p.U) / (p.a + p.b), msg: 'Du hast die Widerstände addiert. Das gilt nur in Reihe. Addiere die Leistungen.' },
        { ask: 3, v: i, msg: 'Das ist der Strom der Reihenschaltung.' },
      ];
    },
    tipps: () => ['Parallel liegt an jedem Widerstand die gleiche Spannung U.', 'P_1 = U² : R_1 und P_2 = U² : R_2', 'P = P_1 + P_2, dann I = P : U'],
    loesung: (p) => {
      const a = (p.U * p.U) / p.a, b = (p.U * p.U) / p.b;
      return [
        `a) ${eq(`${le('P_1')} = ${sp('U')}² : R_1 = (${p.U} V)² : ${p.a} Ω = ${le(fmt(a) + ' W')}`)}`,
        `${eq(`${le('P_2')} = ${sp('U')}² : R_2 = (${p.U} V)² : ${p.b} Ω = ${le(fmt(b) + ' W')}`)}`,
        `b) ${eq(`${le('P')} = ${le('P_1')} + ${le('P_2')} = ${fmt(a)} W + ${fmt(b)} W = ${le(fmt(a + b) + ' W')}`)}`,
        `c) ${eq(`${st('I')} = ${le('P')} : ${sp('U')} = ${fmt(a + b)} W : ${p.U} V = ${st(fmt((a + b) / p.U) + ' A')}`)}`,
        'Parallel hat der kleinere Widerstand die grössere Leistung. Genau umgekehrt wie in Reihe.',
      ];
    },
  }),

  task({
    id: 'el9', karte: 'schalt', stufe: 2, familie: 'begruenden', src: 'Kreativ · Begründen',
    title: 'Welcher Heizwiderstand wird wärmer?',
    gen: () => ({ ...pick([{ a: 10, b: 40 }, { a: 15, b: 30 }, { a: 20, b: 60 }]), o: ord(3, 3) }),
    draw: (p) => B.reihe({ name: 'R_1', R: `${p.a} Ω` }, { name: 'R_2', R: `${p.b} Ω` }),
    text: (p) => `Im Bild liegen R_1 = ${p.a} Ω und R_2 = ${p.b} Ω in Reihe. a) Welcher hat die grössere Leistung? b) Jetzt schaltest du die zwei parallel an die gleiche Quelle. Welcher hat nun die grössere Leistung? Überlege ohne Taschenrechner.`,
    asks: (p) => [
      W('a) in Reihe', p.o[0], 'R_2, denn beide haben den gleichen Strom', [
        ['R_1, denn der Strom kommt zuerst bei ihm an', 'Die Reihenfolge spielt keine Rolle. In Reihe ist der Strom überall gleich. P = I² · R ist beim grossen R grösser.'],
        ['keiner, denn der gleiche Strom heizt beide gleich', 'Der Strom ist gleich, aber P = I² · R hängt auch von R ab.'],
      ]),
      W('b) parallel', p.o[1], 'R_1, denn durch ihn fliesst der grössere Strom', [
        ['R_2, denn der grosse Widerstand heizt immer mehr', 'Parallel ist die Spannung gleich. P = U² : R ist beim kleinen Widerstand grösser.'],
        ['keiner, denn die gleiche Spannung heizt beide gleich', 'Die Spannung ist gleich, aber P = U² : R hängt auch von R ab.'],
      ]),
    ],
    tipps: () => ['Was ist in Reihe gleich, was ist parallel gleich?', 'Reihe: gleicher Strom, also P = I² · R nehmen.', 'Parallel: gleiche Spannung, also P = U² : R nehmen.'],
    loesung: (p) => [
      `a) In Reihe ist I gleich. ${eq('P = I² · R')}: R_2 ist ${p.b / p.a}-mal so gross und hat die ${p.b / p.a}-fache Leistung.`,
      `b) Parallel ist U gleich. ${eq('P = U² : R')}: Jetzt hat R_1 die ${p.b / p.a}-fache Leistung.`,
      'Merke: Nimm immer die Formel mit der Grösse, die bei beiden gleich ist.',
    ],
  }),

  task({
    id: 'el10', karte: 'schalt', stufe: 3, familie: 'bild', src: RB + '142, Aufgabe 4',
    title: 'Härteofen: drei Heizstufen mit zwei Heizstäben',
    gen: erst({ R: 44 }, () => ({ R: pick([40, 46, 53, 62, 70]) })),
    draw: () => B.stufen(),
    text: (p) => `Ein kleiner Härteofen hat zwei gleiche Heizstäbe mit je R = ${p.R} Ω. Man kann sie auf drei Arten an ${sp('230 V')} schalten (Bilder A, B und C). Berechne die Leistung in jeder Schaltung in W.`,
    asks: (p) => [{ k: 'P in A', unit: 'W', v: 52900 / (2 * p.R) }, { k: 'P in B', unit: 'W', v: 52900 / p.R }, { k: 'P in C', unit: 'W', v: 105800 / p.R }],
    fehler: (p) => [
      { ask: 0, v: 105800 / p.R, msg: 'In A liegen die Heizstäbe in Reihe. Der Widerstand ist doppelt so gross, die Leistung wird kleiner.' },
      { ask: 2, v: 52900 / (2 * p.R), msg: 'In C liegen die Heizstäbe parallel. Jeder hat die volle Spannung.' },
    ],
    tipps: () => ['Bestimme zuerst den Gesamtwiderstand: in Reihe 2 · R, einzeln R, parallel R : 2.', 'P = U² : R mit dem Gesamtwiderstand.', 'Kontrolle: A zu B zu C verhält sich wie 1 : 2 : 4.'],
    loesung: (p) => [
      `A, in Reihe: ${eq(`${le('P_A')} = ${sp('U')}² : (2 · R) = (230 V)² : ${2 * p.R} Ω = ${le(fmt(52900 / (2 * p.R)) + ' W')}`)}`,
      `B, ein Heizstab: ${eq(`${le('P_B')} = ${sp('U')}² : R = (230 V)² : ${p.R} Ω = ${le(fmt(52900 / p.R) + ' W')}`)}`,
      `C, parallel: ${eq(`${le('P_C')} = 2 · ${sp('U')}² : R = 2 · (230 V)² : ${p.R} Ω = ${le(fmt(105800 / p.R) + ' W')}`)}`,
      'Mit nur zwei Heizstäben gibt es drei Stufen im Verhältnis 1 : 2 : 4.',
    ],
  }),

  task({
    id: 'el11', karte: 'schalt', stufe: 3, familie: 'umgekehrt', src: RB + '144, Aufgabe 8',
    title: 'Gemischte Schaltung: Spannung und Gesamtleistung',
    gen: erst({ a: 2, b: 1, c: 6, d: 3, i: 2 }, () => ({ ...pick([{ a: 1, b: 3, c: 2, d: 6 }, { a: 2, b: 4, c: 4, d: 12 }, { a: 1, b: 2, c: 5, d: 10 }]), i: pick([1, 2, 3]) })),
    draw: (p) => gemischt({ oben: [['R_1', `${p.a} kΩ`], ['R_2', `${p.b} kΩ`]], links: [['R_3', `${p.c} kΩ`]], rechts: [['R_4', `${p.d} kΩ`]], I: 'I', Ir: `I_4 = ${p.i} mA` }),
    text: (p) => `In der Schaltung sind R_1 = ${p.a} kΩ, R_2 = ${p.b} kΩ, R_3 = ${p.c} kΩ und R_4 = ${p.d} kΩ. Durch R_4 fliesst ${st('I_4 = ' + p.i + ' mA')}. Berechne a) den Gesamtstrom I, b) die Gesamtspannung U und c) die Gesamtleistung P in mW.`,
    asks: (p) => {
      const u4 = p.d * p.i, I = p.i + u4 / p.c, U = I * (p.a + p.b) + u4;
      return [{ k: 'a) I', unit: 'mA', v: I }, { k: 'b) U', unit: 'V', v: U }, { k: 'c) P', unit: 'mW', v: U * I }];
    },
    fehler: (p) => {
      const u4 = p.d * p.i, I = p.i + u4 / p.c;
      return [
        { ask: 0, v: u4 / p.c, msg: 'Das ist nur I_3. Im Knoten kommen I_3 und I_4 zusammen.' },
        { ask: 1, v: I * (p.a + p.b), msg: 'Das ist nur die Spannung an R_1 und R_2. Es fehlt die Spannung am Parallelzweig.' },
        { ask: 1, v: I * (p.a + p.b + p.c + p.d), msg: 'R_3 und R_4 liegen parallel, nicht in Reihe.' },
      ];
    },
    tipps: () => ['Fang dort an, wo du Strom und Widerstand kennst: bei R_4.', 'U_4 = R_4 · I_4. An R_3 liegt die gleiche Spannung, also I_3 = U_4 : R_3. Dann I = I_3 + I_4.', 'U = I · (R_1 + R_2) + U_4 und P = U · I. Mit kΩ und mA kommt V heraus, mit V und mA kommt mW heraus.'],
    loesung: (p) => {
      const u4 = p.d * p.i, i3 = u4 / p.c, I = p.i + i3, U = I * (p.a + p.b) + u4;
      return [
        `${eq(`${sp('U_4')} = R_4 · ${st('I_4')} = ${p.d} kΩ · ${p.i} mA = ${u4} V`)} und ${eq(`${st('I_3')} = ${sp('U_4')} : R_3 = ${u4} V : ${p.c} kΩ = ${fmt(i3)} mA`)}`,
        `a) ${eq(`${st('I')} = ${st('I_3')} + ${st('I_4')} = ${fmt(i3)} mA + ${p.i} mA = ${st(fmt(I) + ' mA')}`)}`,
        `b) ${eq(`${sp('U')} = ${st('I')} · (R_1 + R_2) + ${sp('U_4')} = ${fmt(I)} mA · ${p.a + p.b} kΩ + ${u4} V = ${sp(fmt(U) + ' V')}`)}`,
        `c) ${eq(`${le('P')} = ${sp('U')} · ${st('I')} = ${fmt(U)} V · ${fmt(I)} mA = ${le(fmt(U * I) + ' mW')}`)}`,
      ];
    },
  }),

  // ================= Arbeit und Kosten =================
  task({
    id: 'el12', karte: 'arbeit', stufe: 1, familie: 'rechnen', src: TB + '56 (Elektrische Arbeit)',
    title: 'Trockenofen: Arbeit und Stromkosten',
    gen: erst({ P: 2.4, t: 5, k: 0.28 }, () => ({ P: pick([1.2, 1.6, 2, 3.5, 4.5]), t: pick([2, 3, 6, 8]), k: pick([0.25, 0.28, 0.3, 0.32]) })),
    draw: (p) => B.flaeche({ P: `${fmt(p.P)} kW`, t: `${p.t} h`, W: 'W = ?' }),
    text: (p) => `Ein Trockenofen für lackierte Teile nimmt ${le('P = ' + fmt(p.P) + ' kW')} auf und läuft t = ${p.t} h. Eine kW·h kostet K_p = ${fr(p.k)} Fr. Berechne a) die elektrische Arbeit W in kW·h, b) W in MJ und c) die Kosten K.`,
    asks: (p) => [{ k: 'a) W', unit: 'kW·h', v: p.P * p.t }, { k: 'b) W', unit: 'MJ', v: p.P * p.t * 3.6 }, { k: 'c) K', unit: 'Fr.', v: p.P * p.t * p.k }],
    fehler: (p) => [
      { ask: 0, v: p.P / p.t, msg: 'Arbeit ist Leistung mal Zeit, nicht geteilt durch Zeit.' },
      { ask: 1, v: (p.P * p.t) / 3.6, msg: 'Umgekehrt. 1 kW·h = 3,6 MJ, also mal 3,6.' },
      { ask: 2, v: p.P * p.k, msg: 'Du hast die Leistung mit dem Preis multipliziert. Bezahlt wird die Arbeit in kW·h.' },
    ],
    tipps: () => ['Im Bild ist die Arbeit die Fläche unter der Leistung: P · t.', 'W = P · t mit P in kW und t in h gibt kW·h.', '1 kW·h = 3,6 MJ. K = W · K_p.'],
    loesung: (p) => [
      `a) ${eq(`${le('W')} = ${le('P')} · t = ${fmt(p.P)} kW · ${p.t} h = ${le(fmt(p.P * p.t) + ' kW·h')}`)}`,
      `b) ${eq(`${le('W')} = ${fmt(p.P * p.t)} kW·h · 3,6 MJ/(kW·h) = ${le(fmt(p.P * p.t * 3.6) + ' MJ')}`)}`,
      `c) ${eq(`K = ${le('W')} · K_p = ${fmt(p.P * p.t)} kW·h · ${fr(p.k)} Fr./(kW·h) = ${fr(p.P * p.t * p.k)} Fr.`)}`,
    ],
  }),

  task({
    id: 'el13', karte: 'arbeit', stufe: 1, familie: 'umgekehrt', src: RB + '150, Aufgabe 2',
    title: 'Wie lange leuchtet die Lampe mit 1 kW·h?',
    gen: erst({ P: 40 }, () => ({ P: pick([5, 8, 12, 25, 50]) })),
    draw: (p) => B.flaeche({ P: `${p.P} W`, t: 't = ?', W: 'W = 1 kW·h' }),
    text: (p) => `Eine Leuchte in der Werkstatt nimmt ${le('P = ' + p.P + ' W')} auf. Nach wie vielen Stunden hat sie ${le('W = 1 kW·h')} verbraucht?`,
    asks: (p) => [{ k: 't', unit: 'h', v: 1000 / p.P }],
    fehler: (p) => [{ ask: 0, v: 1 / p.P, msg: 'Du hast kW·h durch W geteilt. Rechne zuerst um: 1 kW·h = 1000 W·h.' }],
    tipps: () => ['W = P · t. Gesucht ist t.', 't = W : P', '1 kW·h = 1000 W·h. Dann passen die Einheiten.'],
    loesung: (p) => [`${eq(`t = ${le('W')} : ${le('P')} = 1000 W·h : ${p.P} W = ${fmt(1000 / p.P)} h`)}`, `Kontrolle: ${eq(`${p.P} W · ${fmt(1000 / p.P)} h = 1000 W·h = 1 kW·h`)}`],
  }),

  task({
    id: 'el14', karte: 'arbeit', stufe: 2, familie: 'rechnen', src: RB + '150, Aufgabe 3',
    title: 'Stand-by: Was kostet Nichtstun?',
    gen: erst({ P: 6, t: 14, k: 0.3 }, () => ({ P: pick([4, 8, 12, 15]), t: pick([10, 15, 16, 20]), k: pick([0.25, 0.28, 0.32]) })),
    draw: (p) => B.flaeche({ P: `${p.P} W`, t: `365 · ${p.t} h`, W: 'W = ?' }),
    text: (p) => `Der Bildschirm an einer CNC-Maschine ist pro Tag ${p.t} h im Stand-by und nimmt dabei ${le('P = ' + p.P + ' W')} auf. Eine kW·h kostet K_p = ${fr(p.k)} Fr. Berechne a) die elektrische Arbeit W in einem Jahr (365 Tage) und b) die Kosten K.`,
    asks: (p) => { const w = (p.P * p.t * 365) / 1000; return [{ k: 'a) W', unit: 'kW·h', v: w }, { k: 'b) K', unit: 'Fr.', v: w * p.k }]; },
    fehler: (p) => [
      { ask: 0, v: (p.P * p.t) / 1000, msg: 'Das ist nur ein Tag. Ein Jahr hat 365 Tage.' },
      { ask: 1, v: (p.P * p.t * p.k) / 1000, msg: 'Das sind die Kosten für einen Tag.' },
    ],
    tipps: () => ['Zuerst die ganze Zeit im Jahr: 365 · Stunden pro Tag.', 'W = P · t mit P in kW.', 'K = W · K_p'],
    loesung: (p) => {
      const w = (p.P * p.t * 365) / 1000;
      return [
        `a) ${eq(`${le('W')} = ${le('P')} · t = ${fmt(p.P / 1000, 3)} kW · 365 · ${p.t} h = ${le(fmt(w) + ' kW·h')}`)}`,
        `b) ${eq(`K = ${le('W')} · K_p = ${fmt(w)} kW·h · ${fr(p.k)} Fr./(kW·h) = ${fr(w * p.k)} Fr.`)}`,
        'Das ist nur ein Gerät. Bei 20 Geräten in der Werkstatt wird es 20-mal so viel.',
      ];
    },
  }),

  task({
    id: 'el15', karte: 'arbeit', stufe: 2, familie: 'rechnen', src: RB + '150, Aufgabe 4',
    title: 'Kompressor: Kosten aus dem Leistungsschild',
    gen: erst({ I: 12.5, c: 0.86, P: 2, t: 4, k: 0.3 }, () => ({ ...pick([{ I: 9.2, c: 0.88, P: 1.5 }, { I: 6.9, c: 0.9, P: 1.1 }, { I: 13.6, c: 0.87, P: 2.2 }]), t: pick([3, 5, 6.5, 8]), k: pick([0.25, 0.28, 0.32]) })),
    draw: (p) => B.motor({ phasen: 1, schild: ['C-Motor, IP 44', `230 V · ${fmt(p.I)} A`, `${fmt(p.P)} kW · cos φ ${fmt(p.c)}`, '50 Hz'] }),
    text: (p) => `Ein Kompressor mit Wechselstrommotor läuft t = ${fmt(p.t)} h mit den Daten auf dem Leistungsschild. Eine kW·h kostet K_p = ${fr(p.k)} Fr. Berechne a) die zugeführte Leistung P_1, b) die elektrische Arbeit W und c) die Kosten K.`,
    asks: (p) => { const P1 = (230 * p.I * p.c) / 1000; return [{ k: 'a) P_1', unit: 'kW', v: P1 }, { k: 'b) W', unit: 'kW·h', v: P1 * p.t }, { k: 'c) K', unit: 'Fr.', v: P1 * p.t * p.k }]; },
    fehler: (p) => [
      { ask: 0, v: p.P, msg: 'Die kW auf dem Schild sind die abgegebene Leistung P_2 an der Welle. Bezahlt wird die zugeführte Leistung P_1.' },
      { ask: 0, v: (230 * p.I) / 1000, msg: 'Es fehlt der Leistungsfaktor cos φ.' },
      { ask: 2, v: p.P * p.t * p.k, msg: 'Du hast mit P_2 gerechnet. Der Zähler misst die zugeführte Leistung P_1.' },
    ],
    tipps: () => ['Auf dem Schild eines Motors steht die abgegebene Leistung. Der Zähler misst die zugeführte.', 'P_1 = U · I · cos φ', 'W = P_1 · t und K = W · K_p'],
    loesung: (p) => {
      const P1 = (230 * p.I * p.c) / 1000;
      return [
        `a) ${eq(`${le('P_1')} = ${sp('U')} · ${st('I')} · cos φ = 230 V · ${fmt(p.I)} A · ${fmt(p.c)} = ${fmt(P1 * 1000)} W = ${le(f2(P1) + ' kW')}`)}`,
        `b) ${eq(`${le('W')} = ${le('P_1')} · t = ${f2(P1)} kW · ${fmt(p.t)} h = ${le(fmt(P1 * p.t) + ' kW·h')}`)}`,
        `c) ${eq(`K = ${le('W')} · K_p = ${fmt(P1 * p.t)} kW·h · ${fr(p.k)} Fr./(kW·h) = ${fr(P1 * p.t * p.k)} Fr.`)}`,
      ];
    },
  }),

  task({
    id: 'el16', karte: 'arbeit', stufe: 3, familie: 'kette', knobel: true, src: RB + '150, Aufgabe 6',
    title: 'Schnellkocher: Wie lange bis es kocht?',
    gen: erst({ m: 1.2, a: 16, P: 2 }, () => ({ m: pick([0.5, 0.8, 1, 1.5]), a: pick([12, 15, 18, 20]), P: pick([1.8, 2, 2.2, 2.4]) })),
    draw: (p) => B.kocher({ m: `${fmt(p.m)} kg`, von: `${p.a} °C`, bis: '100 °C', P: `${fmt(p.P)} kW` }),
    text: (p) => `Ein Schnellkocher mit ${le('P = ' + fmt(p.P) + ' kW')} soll ${fmt(p.m)} kg Wasser von ${p.a} °C auf 100 °C erwärmen. 20 % der Energie gehen als Wärme verloren. Für Wasser ist c = 4,18 kJ/(kg · °C). Berechne a) die Wärmemenge Q im Wasser, b) die elektrische Arbeit W in kW·h und c) die Zeit t in min.`,
    asks: (p) => { const Q = 4.18 * p.m * (100 - p.a), w = Q / 0.8; return [{ k: 'a) Q', unit: 'kJ', v: Q }, { k: 'b) W', unit: 'kW·h', v: w / 3600, d: 4 }, { k: 'c) t', unit: 'min', v: w / p.P / 60 }]; },
    fehler: (p) => {
      const Q = 4.18 * p.m * (100 - p.a);
      return [
        { ask: 0, v: 4.18 * p.m * 100, msg: 'Nicht 100 °C einsetzen, sondern den Unterschied zur Anfangstemperatur.' },
        { ask: 1, v: (Q * 1.2) / 3600, msg: 'Die 20 % beziehen sich auf die zugeführte Energie. Im Wasser kommen 80 % an: W = Q : 0,8.' },
        { ask: 1, v: (Q * 0.8) / 3600, msg: 'Die zugeführte Arbeit muss grösser sein als Q, nicht kleiner.' },
        { ask: 2, v: Q / p.P / 60, msg: 'Du hast die Verluste nicht berücksichtigt.' },
      ];
    },
    tipps: () => ['Q = c · m · Δt, mit Δt = Temperaturdifferenz.', 'Nur 80 % der elektrischen Arbeit kommen im Wasser an: Q = 0,8 · W.', '1 kW·h = 3600 kJ. Und aus W = P · t folgt t = W : P (kJ : kW = s).'],
    loesung: (p) => {
      const D = 100 - p.a, Q = 4.18 * p.m * D, w = Q / 0.8, s = w / p.P;
      return [
        `a) ${eq(`Q = c · m · Δt = 4,18 kJ/(kg · °C) · ${fmt(p.m)} kg · ${D} °C = ${fmt(Q)} kJ`)}`,
        `b) ${eq(`${le('W')} = Q : η = ${fmt(Q)} kJ : 0,8 = ${fmt(w)} kJ`)}, ${eq(`${fmt(w)} kJ : 3600 kJ/(kW·h) = ${le(fmt(w / 3600, 4) + ' kW·h')}`)}`,
        `c) ${eq(`t = ${le('W')} : ${le('P')} = ${fmt(w)} kJ : ${fmt(p.P)} kW = ${fmt(s)} s = ${fmt(s / 60)} min`)}`,
      ];
    },
  }),

  task({
    id: 'el17', karte: 'arbeit', stufe: 1, familie: 'fehler', src: 'Kreativ · Fehler finden',
    title: 'Fehler finden: kW und kW·h',
    gen: () => ({ ...pick([{ P: 3, t: 4 }, { P: 2, t: 5 }, { P: 6, t: 4 }, { P: 5, t: 8 }]), o: ord(3) }),
    draw: (p) => B.flaeche({ P: `${p.P} kW`, t: `${p.t} h`, W: 'W = ?' }),
    text: (p) => `Eine Fräsmaschine nimmt ${p.P} kW auf und läuft ${p.t} h. Jan sagt: «Der Verbrauch ist ${p.P} kW : ${p.t} h = ${fmt(p.P / p.t)} kW pro Stunde.» a) Was ist falsch? b) Wie gross ist die elektrische Arbeit?`,
    asks: (p) => [
      W('a) Fehler', p.o[0], 'Er teilt durch die Zeit, statt mit ihr zu multiplizieren.', [
        ['Er hätte die Stunden zuerst in Sekunden umrechnen müssen.', 'Das ist nicht nötig. Mit kW und h kommt direkt kW·h heraus.'],
        ['Er hätte die Leistung zuerst in Watt umrechnen müssen.', 'Auch mit W bliebe die Rechnung falsch. Das Problem ist das Teilen.'],
      ]),
      { k: 'b) W', unit: 'kW·h', v: p.P * p.t },
    ],
    fehler: (p) => [{ ask: 1, v: p.P / p.t, msg: 'Das ist der Wert von Jan. Je länger die Maschine läuft, desto grösser wird die Arbeit.' }],
    tipps: () => ['Was passiert mit dem Verbrauch, wenn die Maschine doppelt so lange läuft?', 'kW ist eine Leistung, kW·h ist eine Arbeit.', 'W = P · t'],
    loesung: (p) => [
      'a) Die Arbeit wächst mit der Zeit. Darum wird multipliziert. «kW pro Stunde» gibt es auf der Stromrechnung nicht, dort stehen kW·h.',
      `b) ${eq(`${le('W')} = ${le('P')} · t = ${p.P} kW · ${p.t} h = ${le(p.P * p.t + ' kW·h')}`)}`,
    ],
  }),

  // ================= Wechselspannung =================
  task({
    id: 'el18', karte: 'wechsel', stufe: 1, familie: 'rechnen', src: RB + '146, Aufgaben 1 bis 3',
    title: 'Periodendauer und Kreisfrequenz',
    gen: erst({ f: 50 }, () => ({ f: pick([16.7, 60, 80, 120, 400]) })),
    draw: () => B.sinus({ T: 'T = ?' }),
    text: (p) => `Eine Wechselspannung hat die Frequenz f = ${fmt(p.f)} Hz${p.f === 50 ? ' (unser Stromnetz)' : p.f === 16.7 ? ' (Bahnstrom)' : ''}. Berechne a) die Periodendauer T in ms und b) die Kreisfrequenz ω.`,
    asks: (p) => [{ k: 'a) T', unit: 'ms', v: 1000 / p.f }, { k: 'b) ω', unit: '1/s', v: 2 * Math.PI * p.f }],
    fehler: (p) => [
      { ask: 0, v: 1 / p.f, msg: 'Das sind Sekunden. Gefragt sind ms: mal 1000.' },
      { ask: 1, v: Math.PI * p.f, msg: 'Es fehlt der Faktor 2: ω = 2 · π · f.' },
    ],
    tipps: () => ['1 Hz heisst: eine Periode pro Sekunde.', 'T = 1 : f', 'ω = 2 · π · f'],
    loesung: (p) => [
      `a) ${eq(`T = 1 : f = 1 : ${fmt(p.f)} 1/s = ${fmt(1 / p.f, 4)} s = ${fmt(1000 / p.f)} ms`)}`,
      `b) ${eq(`ω = 2 · π · f = 2 · π · ${fmt(p.f)} 1/s = ${fmt(2 * Math.PI * p.f)} 1/s`)}`,
    ],
  }),

  task({
    id: 'el19', karte: 'wechsel', stufe: 1, familie: 'rechnen', src: TB + '55 (Maximalwert und Effektivwert)',
    title: 'Drehstromnetz: Effektivwert und Maximalwert',
    gen: () => ({ ...pick([{ U: 230, r: 0 }, { U: 400, r: 1 }]), o: ord(3) }),
    draw: (p) => B.sinus({ max: 'U_max = ?', eff: `U_eff = ${p.U} V` }),
    text: (p) => `In der Werkstatt misst du ${sp('U_eff = ' + p.U + ' V')} im Drehstromnetz. a) Zwischen welchen Leitern misst du? b) Wie gross ist der Maximalwert U_max?`,
    asks: (p) => {
      const PN: [string, string] = ['zwischen einer Phase und dem Neutralleiter', 'Zwischen L1, L2 oder L3 und N liegen 230 V.'];
      const PP: [string, string] = ['zwischen zwei Phasen, zum Beispiel L1 und L2', 'Zwischen zwei Phasenleitern liegen 400 V.'];
      const NN: [string, string] = ['zwischen dem Neutralleiter und dem Schutzleiter', 'N und PE haben im normalen Betrieb fast das gleiche Potenzial. Dort misst du beinahe 0 V.'];
      return [
        p.r ? W('a) Leiter', p.o[0], PP[0], [PN, NN]) : W('a) Leiter', p.o[0], PN[0], [PP, NN]),
        { k: 'b) U_max', unit: 'V', v: W2 * p.U },
      ];
    },
    fehler: (p) => [{ ask: 1, v: p.U / W2, msg: 'Der Maximalwert ist grösser als der Effektivwert: mal √2.' }, { ask: 1, v: W3 * p.U, msg: 'Der Faktor √3 gehört zum Drehstrom. Für den Maximalwert nimmst du √2.' }],
    tipps: () => ['Das Netz heisst 230/400 V.', 'Das Messgerät zeigt den Effektivwert. Die Sinuskurve geht höher.', 'U_max = √2 · U_eff'],
    loesung: (p) => [
      p.r ? 'a) 400 V liegen zwischen zwei Phasenleitern.' : 'a) 230 V liegen zwischen einer Phase (L1, L2 oder L3) und dem Neutralleiter N.',
      `b) ${eq(`${sp('U_max')} = √2 · ${sp('U_eff')} = √2 · ${p.U} V = ${sp(fmt(W2 * p.U) + ' V')}`)}`,
      'Der Effektivwert sagt: So gross müsste eine Gleichspannung sein, damit ein Widerstand gleich stark heizt.',
    ],
  }),

  task({
    id: 'el20', karte: 'wechsel', stufe: 2, familie: 'bild', src: RB + '147, Aufgabe 13',
    title: 'Oszillogramm ablesen',
    gen: erst({ n: 5, a: 2, x: 2, y: 10 }, () => ({ n: pick([4, 5, 8]), a: pick([2, 1.5, 2.5]), x: pick([1, 2, 5]), y: pick([5, 10, 20]) })),
    draw: (p) => B.oszi({ tSkt: p.n, aSkt: p.a, x: `${p.x} ms`, y: `${p.y} V` }),
    text: (p) => `Das Oszillogramm zeigt eine Wechselspannung. Ein Skalenteil (Skt) ist waagrecht ${p.x} ms und senkrecht ${p.y} V. Lies ab und berechne a) die Periodendauer T, b) die Frequenz f, c) U_max und d) U_eff.`,
    asks: (p) => [{ k: 'a) T', unit: 'ms', v: p.n * p.x }, { k: 'b) f', unit: 'Hz', v: 1000 / (p.n * p.x) }, { k: 'c) U_max', unit: 'V', v: p.a * p.y }, { k: 'd) U_eff', unit: 'V', v: (p.a * p.y) / W2 }],
    fehler: (p) => [
      { ask: 0, v: (p.n * p.x) / 2, msg: 'Das ist nur eine halbe Periode. Zur Periode gehören der Bogen oben und der Bogen unten.' },
      { ask: 2, v: 2 * p.a * p.y, msg: 'Du hast von ganz unten bis ganz oben gemessen. U_max misst du von der Mittellinie aus.' },
      { ask: 3, v: p.a * p.y * W2, msg: 'Der Effektivwert ist kleiner als der Maximalwert: durch √2.' },
    ],
    tipps: () => ['Die Kurve beginnt links auf der Mittellinie. Wo fängt sie wieder gleich an?', 'T = Anzahl Skalenteile · ms pro Skalenteil. f = 1 : T mit T in s.', 'U_max von der Mittellinie bis zur Spitze. U_eff = U_max : √2'],
    loesung: (p) => [
      `a) ${eq(`T = ${p.n} Skt · ${p.x} ms/Skt = ${p.n * p.x} ms`)}`,
      `b) ${eq(`f = 1 : T = 1 : ${fmt((p.n * p.x) / 1000, 3)} s = ${fmt(1000 / (p.n * p.x))} Hz`)}`,
      `c) ${eq(`${sp('U_max')} = ${fmt(p.a)} Skt · ${p.y} V/Skt = ${sp(fmt(p.a * p.y) + ' V')}`)}`,
      `d) ${eq(`${sp('U_eff')} = ${sp('U_max')} : √2 = ${fmt(p.a * p.y)} V : √2 = ${sp(fmt((p.a * p.y) / W2) + ' V')}`)}`,
    ],
  }),

  task({
    id: 'el21', karte: 'wechsel', stufe: 3, familie: 'rechnen', src: RB + '145 und 147, Aufgabe 7',
    title: 'Momentanwert der Netzspannung',
    gen: erst({ t: 2 }, () => ({ t: pick([1, 1.5, 3, 4, 6, 7, 8]) })),
    draw: (p) => B.sinus({ t: p.t, achse: true }),
    text: (p) => `Die Netzspannung hat f = 50 Hz und ${sp('U_max = 325 V')}. Wie gross ist der Momentanwert u genau t = ${fmt(p.t)} ms nach dem Nulldurchgang? Stelle den Taschenrechner auf RAD.`,
    asks: (p) => [{ k: 'u', unit: 'V', v: 325 * Math.sin((2 * Math.PI * 50 * p.t) / 1000), tol: 0.02 }],
    fehler: (p) => [{ ask: 0, v: 325 * Math.sin((((2 * Math.PI * 50 * p.t) / 1000) * Math.PI) / 180), msg: 'Dein Rechner steht auf DEG. Das Argument ω · t ist im Bogenmass: Modus RAD.' }],
    tipps: () => ['u = U_max · sin(ω · t) mit ω = 2 · π · f', 't in s einsetzen: ms durch 1000.', 'Rechner auf RAD. Kontrolliere mit dem Bild: Bei 5 ms ist die Spitze.'],
    loesung: (p) => {
      const w = (2 * Math.PI * 50 * p.t) / 1000;
      return [
        `${eq(`ω · t = 2 · π · 50 1/s · ${fmt(p.t / 1000, 4)} s = ${f3(w)}`)}`,
        `${eq(`${sp('u')} = ${sp('U_max')} · sin(ω · t) = 325 V · sin(${f3(w)}) = ${sp(fmt(325 * Math.sin(w)) + ' V')}`)}`,
        `Auch im Gradmass möglich: ${fmt(p.t)} ms sind ${fmt(p.t / 20, 3)} Perioden, also ${fmt((p.t / 20) * 360)}°. Dann steht der Rechner auf DEG.`,
      ];
    },
  }),

  task({
    id: 'el34', karte: 'wechsel', stufe: 3, familie: 'umgekehrt', src: RB + '147, Aufgabe 8',
    title: 'Wann erreicht die Spannung diesen Wert?',
    gen: erst({ f: 50, U: 325, u: 200 }, () => ({ f: 50, U: 325, u: pick([100, 150, 230, 280, 300]) })),
    draw: (p) => B.pegel({ a: p.u / p.U, uText: `u = ${p.u} V`, t1: 't_1 = ?', t2: 't_2 = ?' }),
    text: (p) => `Eine Wechselspannung hat f = ${p.f} Hz und ${sp('U_max = ' + fmt(p.U) + ' V')}. Nach dem Nulldurchgang steigt sie an. a) Nach welcher Zeit t_1 erreicht sie zum ersten Mal ${sp('u = ' + p.u + ' V')}? b) Zu welcher Zeit t_2 hat sie in der gleichen Halbwelle wieder diesen Wert? Gib beide Zeiten in ms an.`,
    asks: (p) => {
      const w = 2 * Math.PI * p.f, t1 = Math.asin(p.u / p.U) / w;
      return [{ k: 'a) t_1', unit: 'ms', v: t1 * 1000 }, { k: 'b) t_2', unit: 'ms', v: (1 / (2 * p.f) - t1) * 1000 }];
    },
    fehler: (p) => {
      const w = 2 * Math.PI * p.f, t1 = Math.asin(p.u / p.U) / w, T = 1 / p.f;
      return [
        { ask: 0, v: ((Math.asin(p.u / p.U) * 180) / Math.PI / w) * 1000, msg: 'Dein Rechner steht auf DEG. sin⁻¹ muss im Bogenmass kommen: Modus RAD.' },
        { ask: 1, v: (T - t1) * 1000, msg: 'Bei T − t_1 ist die Spannung schon negativ. Die Halbwelle endet bei T : 2.' },
        { ask: 1, v: 2 * t1 * 1000, msg: 'Die Kurve ist um die Spitze bei T : 4 gespiegelt. t_2 = T : 2 − t_1.' },
      ];
    },
    tipps: () => ['u = U_max · sin(ω · t). Gesucht ist jetzt t.', 'sin(ω · t) = u : U_max, also ω · t = sin⁻¹(u : U_max) im Modus RAD.', 'Die Halbwelle ist gespiegelt: t_2 = T : 2 − t_1.'],
    loesung: (p) => {
      const w = 2 * Math.PI * p.f, x = Math.asin(p.u / p.U), t1 = x / w, T2 = 1 / (2 * p.f);
      return [
        `${eq(`ω = 2 · π · f = 2 · π · ${p.f} 1/s = ${fmt(w)} 1/s`)}`,
        `${eq(`sin(ω · t_1) = ${sp('u')} : ${sp('U_max')} = ${p.u} V : ${fmt(p.U)} V = ${fmt(p.u / p.U, 4)}`)}`,
        `a) ${eq(`t_1 = sin⁻¹(${sp('u')} : ${sp('U_max')}) : ω = ${fmt(x, 4)} : ${fmt(w)} 1/s = ${fmt(t1 * 1000, 3)} ms`)}`,
        `b) ${eq(`t_2 = T : 2 − t_1 = ${fmt(T2 * 1000, 3)} ms − ${fmt(t1 * 1000, 3)} ms = ${fmt((T2 - t1) * 1000, 3)} ms`)}`,
        'Kontrolle im Bild: Beide Punkte liegen gleich weit von der Spitze entfernt.',
      ];
    },
  }),

  task({
    id: 'el35', karte: 'wechsel', stufe: 3, familie: 'kette', knobel: true, src: RB + '147, Aufgabe 11',
    title: 'Vom Momentanwert zum Effektivwert',
    gen: erst({ i: 15, t: 1.5, tc: 4 }, () => ({ i: pick([10, 15, 20, 25]), t: pick([1, 1.5, 2, 2.5]), tc: pick([3, 4, 6]) })),
    draw: (p) => B.sinus({ t: p.t, uText: `i = ${p.i} A`, achse: true, gr: 'i' }),
    text: (p) => `Ein sinusförmiger Wechselstrom mit f = 50 Hz hat ${fmt(p.t)} ms nach dem Nulldurchgang den Momentanwert ${st('i = ' + p.i + ' A')}. Berechne a) den Maximalwert I_max, b) den Effektivwert I_eff, c) den Momentanwert i nach ${p.tc} ms und d) die Zeit nach dem Nulldurchgang, bei der i = ${fmt(p.i / 2)} A zum ersten Mal erreicht wird.`,
    asks: (p) => {
      const w = 2 * Math.PI * 50, I = p.i / Math.sin((w * p.t) / 1000);
      return [
        { k: 'a) I_max', unit: 'A', v: I },
        { k: 'b) I_eff', unit: 'A', v: I / W2 },
        { k: 'c) i', unit: 'A', v: I * Math.sin((w * p.tc) / 1000), tol: 0.02 },
        { k: 'd) t', unit: 'ms', v: (Math.asin(p.i / 2 / I) / w) * 1000 },
      ];
    },
    fehler: (p) => {
      const w = 2 * Math.PI * 50, I = p.i / Math.sin((w * p.t) / 1000);
      return [
        { ask: 0, v: p.i * W2, msg: 'Der Momentanwert ist nicht der Effektivwert. Rechne aus i = I_max · sin(ω · t) zurück.' },
        { ask: 1, v: I * W2, msg: 'Der Effektivwert ist kleiner als der Maximalwert: durch √2.' },
        { ask: 3, v: (p.t / 2), msg: 'Der Sinus ist keine Gerade. Halber Strom heisst nicht halbe Zeit.' },
      ];
    },
    tipps: () => ['i = I_max · sin(ω · t), mit ω = 2 · π · 50 1/s und t in s. Rechner auf RAD.', 'I_max = i : sin(ω · t), dann I_eff = I_max : √2.', 'Für d: ω · t = sin⁻¹(i : I_max), dann t = … : ω.'],
    loesung: (p) => {
      const w = 2 * Math.PI * 50, s1 = Math.sin((w * p.t) / 1000), I = p.i / s1, ic = I * Math.sin((w * p.tc) / 1000), td = Math.asin(p.i / 2 / I) / w;
      return [
        `${eq(`ω · t = 2 · π · 50 1/s · ${fmt(p.t / 1000, 4)} s = ${fmt((w * p.t) / 1000, 4)}`)}, ${eq(`sin(${fmt((w * p.t) / 1000, 4)}) = ${fmt(s1, 4)}`)}`,
        `a) ${eq(`${st('I_max')} = ${st('i')} : sin(ω · t) = ${p.i} A : ${fmt(s1, 4)} = ${st(fmt(I) + ' A')}`)}`,
        `b) ${eq(`${st('I_eff')} = ${st('I_max')} : √2 = ${fmt(I)} A : √2 = ${st(fmt(I / W2) + ' A')}`)}`,
        `c) ${eq(`${st('i')} = ${st('I_max')} · sin(ω · t) = ${fmt(I)} A · sin(2 · π · 50 1/s · ${fmt(p.tc / 1000, 4)} s) = ${st(fmt(ic) + ' A')}`)}`,
        `d) ${eq(`t = sin⁻¹(${st('i')} : ${st('I_max')}) : ω = sin⁻¹(${fmt(p.i / 2)} A : ${fmt(I)} A) : ${fmt(w)} 1/s = ${fmt(td * 1000, 3)} ms`)}`,
      ];
    },
  }),

  // ================= Motoren und Absicherung =================
  task({
    id: 'el22', karte: 'motor', stufe: 2, familie: 'rechnen', src: RB + '294, Aufgabe 3 und S. 295, Aufgabe 1',
    title: 'Drehstrommotor: Daten vom Leistungsschild',
    gen: erst(MOT[0], () => pick(MOT)),
    draw: (p) => B.motor({ phasen: 3, schild: ['D-Motor, IP 54', `400 V · ${fmt(p.I)} A`, `${fmt(p.P)} kW · cos φ ${fmt(p.c)}`, `${p.n}/min · 50 Hz`], P: 'P_1 = ?' }),
    text: () => 'Der Antriebsmotor einer Ständerbohrmaschine hat das Leistungsschild im Bild. Berechne a) die zugeführte Wirkleistung P_1, b) den Wirkungsgrad η und c) das Drehmoment M an der Welle.',
    asks: (p) => { const P1 = (W3 * 400 * p.I * p.c) / 1000; return [{ k: 'a) P_1', unit: 'kW', v: P1 }, { k: 'b) η', unit: '', v: p.P / P1, d: 3 }, { k: 'c) M', unit: 'N·m', v: (9550 * p.P) / p.n }]; },
    fehler: (p) => {
      const P1 = (W3 * 400 * p.I * p.c) / 1000;
      return [
        { ask: 0, v: p.P, msg: 'Das ist die abgegebene Leistung P_2. Auf dem Schild eines Motors steht immer die Leistung an der Welle.' },
        { ask: 0, v: P1 / W3, msg: 'Bei Drehstrom gehört der Faktor √3 dazu.' },
        { ask: 0, v: P1 / p.c, msg: 'Es fehlt der Leistungsfaktor cos φ.' },
        { ask: 1, v: P1 / p.P, msg: 'Umgekehrt. η = P_2 : P_1 ist immer kleiner als 1.' },
        { ask: 2, v: (9550 * P1) / p.n, msg: 'An der Welle wirkt die abgegebene Leistung P_2, nicht P_1.' },
      ];
    },
    tipps: () => ['Auf dem Schild steht die abgegebene Leistung P_2. Die zugeführte rechnest du aus U, I und cos φ.', 'P_1 = √3 · U · I · cos φ und η = P_2 : P_1', 'M = 9550 · P_2 : n, mit P_2 in kW und n in 1/min'],
    loesung: (p) => {
      const P1 = (W3 * 400 * p.I * p.c) / 1000;
      return [
        `a) ${eq(`${le('P_1')} = √3 · ${sp('U')} · ${st('I')} · cos φ = √3 · 400 V · ${fmt(p.I)} A · ${fmt(p.c)} = ${fmt(P1 * 1000)} W = ${le(f2(P1) + ' kW')}`)}`,
        `b) ${eq(`η = ${le('P_2')} : ${le('P_1')} = ${fmt(p.P)} kW : ${f2(P1)} kW = ${f3(p.P / P1)}`)} (${fmt((p.P / P1) * 100, 1)} %)`,
        `c) ${eq(`M = 9550 · ${le('P_2')} : n = 9550 · ${fmt(p.P)} : ${p.n} = ${fmt((9550 * p.P) / p.n)} N·m`)}`,
      ];
    },
  }),

  task({
    id: 'el23', karte: 'motor', stufe: 2, familie: 'umgekehrt', src: RB + '149, Aufgabe 7',
    title: 'Fräsmaschine: Welcher Strom fliesst in der Leitung?',
    gen: erst({ P: 5, e: 0.85, c: 0.82 }, () => ({ P: pick([3, 4, 6, 7.5, 9]), e: pick([0.82, 0.86, 0.88]), c: pick([0.8, 0.84, 0.86]) })),
    draw: (p) => B.motor({ phasen: 3, schild: [`P_2 = ${fmt(p.P)} kW`, `η = ${fmt(p.e)}`, `cos φ = ${fmt(p.c)}`], I: 'I = ?', P: 'P_1 = ?' }),
    text: (p) => `Ein Fräsmaschinenmotor am Drehstromnetz (${sp('U = 400 V')}) gibt ${le('P_2 = ' + fmt(p.P) + ' kW')} ab. Im Katalog stehen η = ${fmt(p.e)} und cos φ = ${fmt(p.c)}. Berechne a) die zugeführte Leistung P_1 und b) den Strom I in der Leitung.`,
    asks: (p) => [{ k: 'a) P_1', unit: 'kW', v: p.P / p.e }, { k: 'b) I', unit: 'A', v: (p.P * 1000) / p.e / (W3 * 400 * p.c) }],
    fehler: (p) => [
      { ask: 0, v: p.P * p.e, msg: 'Der Motor muss mehr aufnehmen, als er abgibt. P_1 = P_2 : η.' },
      { ask: 1, v: (p.P * 1000) / p.e / (400 * p.c), msg: 'Bei Drehstrom gehört √3 in die Formel.' },
      { ask: 1, v: (p.P * 1000) / (W3 * 400 * p.c), msg: 'Du hast P_2 eingesetzt. Aus der Leitung kommt aber P_1.' },
      { ask: 1, v: (p.P * 1000) / p.e / (W3 * 400), msg: 'Es fehlt der Leistungsfaktor cos φ.' },
    ],
    tipps: () => ['Zuerst vom Abgegebenen zum Zugeführten: durch η.', 'P_1 = √3 · U · I · cos φ nach I umstellen.', 'I = P_1 : (√3 · U · cos φ), mit P_1 in W'],
    loesung: (p) => {
      const P1 = p.P / p.e;
      return [
        `a) ${eq(`${le('P_1')} = ${le('P_2')} : η = ${fmt(p.P)} kW : ${fmt(p.e)} = ${le(f2(P1) + ' kW')}`)}`,
        `b) ${eq(`${st('I')} = ${le('P_1')} : (√3 · ${sp('U')} · cos φ) = ${fmt(P1 * 1000)} W : (√3 · 400 V · ${fmt(p.c)}) = ${st(fmt((P1 * 1000) / (W3 * 400 * p.c)) + ' A')}`)}`,
      ];
    },
  }),

  task({
    id: 'el24', karte: 'motor', stufe: 2, familie: 'umgekehrt', src: RB + '149, Aufgabe 3',
    title: 'Wechselstrommotor: Leistungsfaktor gesucht',
    gen: erst({ I: 5.6, P: 1 }, () => pick([{ I: 4.8, P: 0.95 }, { I: 7.4, P: 1.45 }, { I: 9.1, P: 1.8 }, { I: 3.2, P: 0.6 }])),
    draw: (p) => B.motor({ phasen: 1, schild: ['C-Motor', `230 V · ${fmt(p.I)} A`, 'cos φ = ?'], P: `P_1 = ${fmt(p.P)} kW` }),
    text: (p) => `Ein Wechselstrommotor liegt an ${sp('U = 230 V')}. Ein Messgerät zeigt den Strom ${st('I = ' + fmt(p.I) + ' A')} und die aufgenommene Wirkleistung ${le('P = ' + fmt(p.P) + ' kW')}. Wie gross ist der Leistungsfaktor cos φ?`,
    asks: (p) => [{ k: 'cos φ', unit: '', v: (p.P * 1000) / (230 * p.I), d: 3 }],
    fehler: (p) => [
      { ask: 0, v: (230 * p.I) / (p.P * 1000), msg: 'Umgekehrt geteilt. cos φ ist nie grösser als 1.' },
      { ask: 0, v: (p.P * 1000) / (W3 * 230 * p.I), msg: '√3 gehört zum Drehstrom. Hier ist es ein Wechselstrommotor mit L1 und N.' },
    ],
    tipps: () => ['U · I allein wäre die Leistung ohne Phasenverschiebung.', 'P = U · I · cos φ nach cos φ umstellen.', 'cos φ = P : (U · I), mit P in W'],
    loesung: (p) => [
      `${eq(`cos φ = ${le('P')} : (${sp('U')} · ${st('I')}) = ${fmt(p.P * 1000)} W : (230 V · ${fmt(p.I)} A) = ${f3((p.P * 1000) / (230 * p.I))}`)}`,
      'cos φ ist kleiner als 1, weil die Spulen im Motor Strom und Spannung zeitlich verschieben. Bei einem reinen Heizwiderstand ist cos φ = 1.',
    ],
  }),

  task({
    id: 'el25', karte: 'motor', stufe: 2, familie: 'fehler', src: 'Kreativ · Fehler finden',
    title: 'Fehler finden: Motor mit η grösser als 1',
    gen: () => ({ ...pick(MOT.slice(0, 4)), o: ord(4) }),
    draw: (p) => B.motor({ phasen: 3, schild: ['D-Motor', `400 V · ${fmt(p.I)} A`, `${fmt(p.P)} kW · cos φ ${fmt(p.c)}`] }),
    text: (p) => { const x = (400 * p.I * p.c) / 1000; return `Mia prüft den Motor im Bild: «P_1 = 400 V · ${fmt(p.I)} A · ${fmt(p.c)} = ${f2(x)} kW. Also η = ${fmt(p.P)} kW : ${f2(x)} kW = ${f2(p.P / x)}.» Das kann nicht stimmen. a) Was hat sie falsch gemacht? b) Wie gross ist η richtig?`; },
    asks: (p) => [
      W('a) Fehler', p.o[0], 'Sie hat den Faktor √3 für Drehstrom vergessen.', [
        ['Sie hat P_1 und P_2 beim Wirkungsgrad vertauscht.', 'η = P_2 : P_1 stimmt. Falsch ist schon der Wert von P_1.'],
        ['Sie hätte ohne den Leistungsfaktor rechnen müssen.', 'cos φ gehört zur Wirkleistung eines Motors dazu.'],
        ['Sie hätte die Spannung 230 V einsetzen müssen.', 'In der Formel für Drehstrom steht die Spannung zwischen zwei Leitern: 400 V.'],
      ]),
      { k: 'b) η', unit: '', v: (p.P * 1000) / (W3 * 400 * p.I * p.c), d: 3 },
    ],
    fehler: (p) => [{ ask: 1, v: (p.P * 1000) / (400 * p.I * p.c), msg: 'Das ist Mias Wert. Ein Wirkungsgrad über 1 ist unmöglich.' }],
    tipps: () => ['Zähle im Bild die Leiter, die zum Motor gehen.', 'Drehstrom: P_1 = √3 · U · I · cos φ', 'η = P_2 : P_1'],
    loesung: (p) => {
      const P1 = (W3 * 400 * p.I * p.c) / 1000;
      return [
        'a) Drei Phasen L1, L2 und L3: Das ist Drehstrom. Es fehlt der Faktor √3 ≈ 1,73.',
        `b) ${eq(`${le('P_1')} = √3 · ${sp('U')} · ${st('I')} · cos φ = √3 · 400 V · ${fmt(p.I)} A · ${fmt(p.c)} = ${f2(P1)} kW`)}`,
        `${eq(`η = ${le('P_2')} : ${le('P_1')} = ${fmt(p.P)} kW : ${f2(P1)} kW = ${f3(p.P / P1)}`)}`,
      ];
    },
  }),

  task({
    id: 'el26', karte: 'motor', stufe: 2, familie: 'kette', src: 'Kreativ · Werkstatt, Formel nach Tabellenbuch Metall, S. 56',
    title: 'Glühofen am Drehstromnetz: Welche Sicherung?',
    gen: () => ({ P: pick([7.5, 10, 12, 15, 20]), o: ord(3) }),
    draw: (p) => B.ofenDrehstrom({ name: 'Glühofen', P: `${fmt(p.P)} kW`, F: 'je ? A', I: 'I = ?' }),
    text: (p) => `Ein Glühofen mit Heizwiderständen hat ${le('P = ' + fmt(p.P) + ' kW')} und wird an Drehstrom mit ${sp('U = 400 V')} angeschlossen. In jedem Leiter sitzt eine Sicherung. a) Welcher Strom I fliesst in jedem Leiter? b) Welche Sicherung ist die kleinste, die im Dauerbetrieb nicht auslöst?`,
    asks: (p) => {
      const I = (p.P * 1000) / (W3 * 400), k = SICH.findIndex((x) => x >= I);
      return [
        { k: 'a) I', unit: 'A', v: I },
        W('b) Sicherung', p.o[0], `${SICH[k]} A`, [
          [`${SICH[k - 1]} A`, `${SICH[k - 1]} A ist kleiner als der Strom von ${fmt(I)} A. Die Sicherung löst aus.`],
          [`${SICH[k + 1]} A`, `Das geht, ist aber nicht die kleinste. Schon ${SICH[k]} A genügt. Auch die Leitung muss zur Sicherung passen.`],
        ]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: (p.P * 1000) / 400, msg: 'Bei Drehstrom teilst du noch durch √3.' },
      { ask: 0, v: (p.P * 1000) / 230, msg: 'So rechnest du bei 230 V mit nur einer Phase. Hier ist es Drehstrom mit 400 V.' },
    ],
    tipps: () => ['Heizwiderstände sind eine ohmsche Last: kein cos φ nötig.', 'P = √3 · U · I nach I umstellen: I = P : (√3 · U)', 'Die Sicherung muss mindestens so gross sein wie I.'],
    loesung: (p) => {
      const I = (p.P * 1000) / (W3 * 400), k = SICH.find((x) => x >= I)!;
      return [
        `a) ${eq(`${st('I')} = ${le('P')} : (√3 · ${sp('U')}) = ${fmt(p.P * 1000)} W : (√3 · 400 V) = ${st(fmt(I) + ' A')}`)}`,
        `b) Die nächstgrössere Sicherung hat ${k} A. Zur Sicherung gehört immer auch ein genügend grosser Leiterquerschnitt.`,
        'Warnung: Nie einfach eine grössere Sicherung einsetzen. Folge: Die Leitung wird zu heiss und kann brennen. Das Anschliessen ist Arbeit für die Elektrofachperson.',
      ];
    },
  }),

  task({
    id: 'el27', karte: 'motor', stufe: 2, familie: 'bild', src: RB + '294, Aufgabe 2b',
    title: 'Sicherungsautomat: Was löst wann aus?',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => B.automat(),
    text: () => 'Ein Sicherungsautomat unterbricht den Strom auf zwei Arten. Das Bild zeigt ihn vereinfacht. a) Ein Motor ist seit Minuten etwas überlastet. Welches Teil löst aus? b) Ein Kabel ist durchgescheuert, es gibt einen Kurzschluss. Welches Teil löst sofort aus?',
    asks: (p) => [
      W('a) Überlast', p.o[0], 'Teil 1, der Bimetallstreifen', [
        ['Teil 2, der Elektromagnet', 'Bei leichter Überlast ist sein Magnetfeld zu schwach. Er reagiert erst auf sehr grosse Ströme.'],
        ['Teil 3, der Schaltkontakt', 'Der Kontakt öffnet zwar, aber er wird von einem anderen Teil ausgelöst.'],
      ]),
      W('b) Kurzschluss', p.o[1], 'Teil 2, der Elektromagnet', [
        ['Teil 1, der Bimetallstreifen', 'Er muss sich zuerst erwärmen. Das dauert bei einem Kurzschluss zu lange.'],
        ['Teil 3, der Schaltkontakt', 'Der Kontakt unterbricht nur. Auslösen muss ihn ein anderes Teil.'],
      ]),
    ],
    tipps: () => ['Ein Teil reagiert auf Wärme, eines auf das Magnetfeld des Stroms.', 'Wärme braucht Zeit. Ein Magnetfeld ist sofort da.', 'Zwei Metalle, die sich verschieden stark ausdehnen, biegen sich bei Wärme.'],
    loesung: () => [
      'a) Überlast: Der Strom erwärmt den Bimetallstreifen (1) langsam. Er biegt sich und öffnet den Kontakt.',
      'b) Kurzschluss: Der sehr grosse Strom macht den Elektromagneten (2) sofort stark. Er zieht den Anker an und öffnet den Kontakt (3) in Millisekunden.',
    ],
  }),

  task({
    id: 'el28', karte: 'motor', stufe: 3, familie: 'kette', src: RB + '149, Aufgabe 10',
    title: 'Lastenaufzug: vom Gewicht zum Strom',
    gen: erst({ F: 4, h: 12, t: 16, a: 0.72, e: 0.86, c: 0.85 }, () => ({ F: pick([2, 3, 5, 6]), h: pick([9, 12, 15]), t: pick([18, 20, 25]), a: pick([0.65, 0.7, 0.75]), e: pick([0.82, 0.84, 0.88]), c: pick([0.82, 0.86, 0.9]) })),
    draw: (p) => B.kette([{ name: 'Motor', eta: `η_M = ${fmt(p.e)}` }, { name: 'Aufzug', eta: `η_A = ${fmt(p.a)}` }], ['P_1', 'P_2', 'P_3']),
    text: (p) => `Ein Lastenaufzug hebt F = ${p.F} kN in t = ${p.t} s um h = ${p.h} m. Wirkungsgrade: Aufzug η_A = ${fmt(p.a)}, Motor η_M = ${fmt(p.e)}. Der Drehstrommotor liegt an ${sp('U = 400 V')} mit cos φ = ${fmt(p.c)}. Berechne a) die Hubleistung P_3, b) die Leistung P_2, die der Motor abgeben muss, und c) den Strom I des Motors.`,
    asks: (p) => { const c = (p.F * p.h) / p.t; return [{ k: 'a) P_3', unit: 'kW', v: c }, { k: 'b) P_2', unit: 'kW', v: c / p.a }, { k: 'c) I', unit: 'A', v: (c * 1000) / p.a / p.e / (W3 * 400 * p.c) }]; },
    fehler: (p) => {
      const c = (p.F * p.h) / p.t;
      return [
        { ask: 0, v: p.F * p.h, msg: 'Das ist die Arbeit in kJ. Für die Leistung teilst du noch durch die Zeit.' },
        { ask: 1, v: c * p.a, msg: 'Rückwärts durch die Kette wird die Leistung grösser: durch η teilen.' },
        { ask: 2, v: (c * 1000) / p.a / (W3 * 400 * p.c), msg: 'Es fehlt der Wirkungsgrad des Motors. Aus dem Netz kommt P_1 = P_2 : η_M.' },
        { ask: 2, v: (c * 1000) / p.a / p.e / (400 * p.c), msg: 'Bei Drehstrom gehört √3 in die Formel.' },
      ];
    },
    tipps: () => ['Fang bei der Last an und geh in der Kette zurück.', 'P_3 = F · h : t, dann P_2 = P_3 : η_A und P_1 = P_2 : η_M', 'I = P_1 : (√3 · U · cos φ), mit P_1 in W'],
    loesung: (p) => {
      const c = (p.F * p.h) / p.t, P2 = c / p.a, P1 = P2 / p.e;
      return [
        `a) ${eq(`${le('P_3')} = F · h : t = ${p.F} kN · ${p.h} m : ${p.t} s = ${le(f2(c) + ' kW')}`)}`,
        `b) ${eq(`${le('P_2')} = ${le('P_3')} : η_A = ${f2(c)} kW : ${fmt(p.a)} = ${le(f2(P2) + ' kW')}`)}`,
        `${eq(`${le('P_1')} = ${le('P_2')} : η_M = ${f2(P2)} kW : ${fmt(p.e)} = ${f2(P1)} kW`)}`,
        `c) ${eq(`${st('I')} = ${le('P_1')} : (√3 · ${sp('U')} · cos φ) = ${fmt(P1 * 1000)} W : (√3 · 400 V · ${fmt(p.c)}) = ${st(fmt((P1 * 1000) / (W3 * 400 * p.c)) + ' A')}`)}`,
      ];
    },
  }),

  task({
    id: 'el36', karte: 'motor', stufe: 3, familie: 'kette', src: RB + '149, Aufgabe 5',
    title: 'Schweissumformer: Wie gross ist die Schweissspannung?',
    gen: erst({ P: 6, m: 0.86, g: 0.9, I: 300 }, () => ({ P: pick([5, 6, 7.5, 9]), m: pick([0.84, 0.86, 0.88]), g: pick([0.85, 0.9]), I: pick([250, 300, 350, 400]) })),
    draw: (p) => B.kette([{ name: 'Motor', eta: `η_M = ${fmt(p.m)}` }, { name: 'Generator', eta: `η_G = ${fmt(p.g)}` }], [`P_1 = ${fmt(p.P)} kW`, 'P_2', 'P_3 = ?']),
    text: (p) => `Ein Schweissumformer besteht aus einem Drehstrommotor und einem Generator für Gleichstrom. Der Motor nimmt aus dem Netz ${le('P_1 = ' + fmt(p.P) + ' kW')} auf, sein Leistungsfaktor ist cos φ = 0,8. Wirkungsgrade: Motor η_M = ${fmt(p.m)}, Generator η_G = ${fmt(p.g)}. Der Schweissstrom ist höchstens ${st('I = ' + p.I + ' A')}. Berechne a) die Leistung P_3, die der Generator abgibt, und b) die grösste Schweissspannung U.`,
    asks: (p) => { const P3 = p.P * p.m * p.g; return [{ k: 'a) P_3', unit: 'kW', v: P3, d: 3 }, { k: 'b) U', unit: 'V', v: (P3 * 1000) / p.I }]; },
    fehler: (p) => {
      const P3 = p.P * p.m * p.g;
      return [
        { ask: 0, v: P3 * 0.8, msg: 'cos φ steckt schon in P_1. P_1 ist die Wirkleistung aus dem Netz. Hier brauchst du cos φ nicht.' },
        { ask: 0, v: p.P / p.m / p.g, msg: 'Vorwärts durch die Kette wird die Leistung kleiner: mal η.' },
        { ask: 1, v: (p.P * 1000) / p.I, msg: 'Du hast P_1 genommen. Am Schweissgerät kommt nur P_3 an.' },
        { ask: 1, v: (P3 * 800) / p.I, msg: 'cos φ gehört hier nicht in die Rechnung. P_1 ist schon die Wirkleistung.' },
      ];
    },
    tipps: () => ['Zeichne die Kette: Netz → Motor → Generator → Lichtbogen.', 'P_3 = P_1 · η_M · η_G. cos φ brauchst du nicht, P_1 ist schon die Wirkleistung.', 'Generator gibt Gleichstrom: U = P_3 : I, mit P_3 in W.'],
    loesung: (p) => {
      const P2 = p.P * p.m, P3 = P2 * p.g;
      return [
        `${eq(`${le('P_2')} = ${le('P_1')} · η_M = ${fmt(p.P)} kW · ${fmt(p.m)} = ${f3(P2)} kW`)}`,
        `a) ${eq(`${le('P_3')} = ${le('P_2')} · η_G = ${f3(P2)} kW · ${fmt(p.g)} = ${le(f3(P3) + ' kW')}`)}`,
        `b) ${eq(`${sp('U')} = ${le('P_3')} : ${st('I')} = ${fmt(P3 * 1000)} W : ${p.I} A = ${sp(fmt((P3 * 1000) / p.I) + ' V')}`)}`,
        'cos φ = 0,8 war eine überflüssige Angabe. Du brauchst ihn nur, wenn du P_1 aus U und I rechnest.',
      ];
    },
  }),

  task({
    id: 'el37', karte: 'motor', stufe: 2, familie: 'schaetzen', src: 'Kreativ · Kopfrechnen, Formeln nach Tabellenbuch Metall, S. 56',
    title: 'Steckdose oder Drehstromdose: Wie viel mehr Leistung?',
    gen: () => ({ I: pick([10, 16]), o: ord(4) }),
    draw: (p) => B.ofenDrehstrom({ name: 'Heizgerät', P: 'P = ?', F: `je ${p.I} A`, I: `I = ${p.I} A` }),
    text: (p) => `Ein Heizgerät mit Heizwiderständen darf höchstens ${st('I = ' + p.I + ' A')} pro Leiter ziehen. Rechne zuerst im Kopf, dann genau. a) Leistung an einer Wechselstromsteckdose mit ${sp('230 V')}? b) Leistung an einer Drehstromdose mit ${sp('400 V')}? c) Warum ist b) etwa dreimal so gross?`,
    asks: (p) => [
      { k: 'a) P', unit: 'kW', v: (230 * p.I) / 1000, d: 3 },
      { k: 'b) P', unit: 'kW', v: (W3 * 400 * p.I) / 1000, d: 3 },
      W('c) Grund', p.o[0], 'Drei Leiter liefern je 230 V · I, zusammen dreimal so viel.', [
        ['Der Verkettungsfaktor √3 macht die Leistung dreimal so gross.', '√3 ist nur 1,73. Dazu kommt 400 V statt 230 V. Zusammen: √3 · 400 V ≈ 3 · 230 V.'],
        ['Die Spannung 400 V ist dreimal so gross wie die Spannung 230 V.', '400 V : 230 V ≈ 1,73, also nur √3-mal so gross.'],
        ['Der Leistungsfaktor ist im Drehstromnetz dreimal so gross.', 'Bei Heizwiderständen ist cos φ = 1, in beiden Netzen. Grösser als 1 geht nicht.'],
      ]),
    ],
    fehler: (p) => [
      { ask: 1, v: (400 * p.I) / 1000, msg: 'Bei Drehstrom gehört √3 in die Formel: P = √3 · U · I.' },
      { ask: 1, v: (3 * 400 * p.I) / 1000, msg: 'Nicht 3, sondern √3 mal 400 V. Die 400 V sind schon zwischen zwei Leitern gemessen.' },
    ],
    tipps: () => ['Kopfrechnen: 230 V · 10 A = 2300 W. Bei 16 A etwa 3,7 kW.', 'Drehstrom ohne cos φ (Heizgerät): P = √3 · U · I.', '400 V = √3 · 230 V. Also ist √3 · 400 V = 3 · 230 V.'],
    loesung: (p) => [
      `a) ${eq(`${le('P')} = ${sp('U')} · ${st('I')} = 230 V · ${p.I} A = ${fmt(230 * p.I)} W = ${le(fmt((230 * p.I) / 1000, 3) + ' kW')}`)}`,
      `b) ${eq(`${le('P')} = √3 · ${sp('U')} · ${st('I')} = √3 · 400 V · ${p.I} A = ${fmt(W3 * 400 * p.I)} W = ${le(fmt((W3 * 400 * p.I) / 1000, 3) + ' kW')}`)}`,
      `c) ${eq('√3 · 400 V ≈ 1,73 · 400 V ≈ 693 V ≈ 3 · 230 V')}. Jeder der drei Leiter führt ${p.I} A bei 230 V gegen den Neutralleiter. Das gibt die dreifache Leistung einer Steckdose.`,
      'Der Faktor √3 (Verkettungsfaktor) allein macht nur 73 % mehr, wenn U und I gleich bleiben (Rechenbuch Metall, S. 148).',
    ],
  }),

  // ================= Transformator =================
  task({
    id: 'el29', karte: 'trafo', stufe: 1, familie: 'rechnen', src: RB + '151, Aufgaben 1 und 3',
    title: 'Schutztransformator: Wie viele Windungen?',
    gen: erst({ U: 48, N: 240 }, () => pick([{ U: 24, N: 120 }, { U: 42, N: 350 }, { U: 60, N: 90 }, { U: 12, N: 60 }])),
    draw: (p) => B.trafo({ U1: 'U_1 = 230 V', U2: `U_2 = ${p.U} V`, N1: 'N_1 = ?', N2: `N_2 = ${p.N}` }),
    text: (p) => `Ein Transformator für eine Handlampe macht aus ${sp('U_1 = 230 V')} die Spannung ${sp('U_2 = ' + p.U + ' V')}. Die Sekundärspule hat N_2 = ${p.N} Windungen. Berechne a) das Übersetzungsverhältnis ü und b) die Windungszahl N_1 der Primärspule. Verluste werden nicht berücksichtigt.`,
    asks: (p) => [{ k: 'a) ü', unit: '', v: 230 / p.U }, { k: 'b) N_1', unit: 'Windungen', v: (230 / p.U) * p.N }],
    fehler: (p) => [
      { ask: 0, v: p.U / 230, msg: 'Umgekehrt. ü = U_1 : U_2, also primär durch sekundär.' },
      { ask: 1, v: (p.U / 230) * p.N, msg: 'An der grösseren Spannung liegen mehr Windungen: N_1 = ü · N_2.' },
    ],
    tipps: () => ['Spannungen und Windungszahlen stehen im gleichen Verhältnis.', 'ü = U_1 : U_2 = N_1 : N_2', 'N_1 = ü · N_2'],
    loesung: (p) => [
      `a) ${eq(`ü = ${sp('U_1')} : ${sp('U_2')} = 230 V : ${p.U} V = ${fmt(230 / p.U)}`)}`,
      `b) ${eq(`N_1 = ü · N_2 = ${f3(230 / p.U)} · ${p.N} = ${fmt((230 / p.U) * p.N, 0)} Windungen`)}`,
    ],
  }),

  task({
    id: 'el30', karte: 'trafo', stufe: 2, familie: 'rechnen', src: RB + '151, Aufgabe 4 und S. 293, Aufgabe 5',
    title: 'Steuertransformator: Strom auf der Netzseite',
    gen: erst({ U: 24, I: 3 }, () => ({ U: pick([12, 24, 48]), I: pick([1.5, 2, 4, 5]) })),
    draw: (p) => B.trafo({ U1: 'U_1 = 230 V', U2: `U_2 = ${p.U} V`, I1: 'I_1 = ?', I2: `I_2 = ${fmt(p.I)} A` }),
    text: (p) => `Ein Transformator versorgt die Steuerung einer Maschine: ${sp('U_1 = 230 V')}, ${sp('U_2 = ' + p.U + ' V')}. Auf der Sekundärseite fliessen ${st('I_2 = ' + fmt(p.I) + ' A')}. Berechne ohne Verluste a) die Leistung P_2 (cos φ = 1) und b) den Primärstrom I_1 in mA.`,
    asks: (p) => [{ k: 'a) P_2', unit: 'W', v: p.U * p.I }, { k: 'b) I_1', unit: 'mA', v: ((p.U * p.I) / 230) * 1000 }],
    fehler: (p) => [{ ask: 1, v: ((230 / p.U) * p.I) * 1000, msg: 'Ströme verhalten sich umgekehrt wie die Spannungen. Auf der Seite mit der grossen Spannung fliesst der kleine Strom.' }],
    tipps: () => ['Ohne Verluste geht gleich viel Leistung hinein wie heraus.', 'U_1 · I_1 = U_2 · I_2', 'I_1 = U_2 · I_2 : U_1. Am Schluss mal 1000 für mA.'],
    loesung: (p) => [
      `a) ${eq(`${le('P_2')} = ${sp('U_2')} · ${st('I_2')} = ${p.U} V · ${fmt(p.I)} A = ${le(fmt(p.U * p.I) + ' W')}`)}`,
      `b) ${eq(`${st('I_1')} = ${sp('U_2')} · ${st('I_2')} : ${sp('U_1')} = ${fmt(p.U * p.I)} W : 230 V = ${f3((p.U * p.I) / 230)} A = ${st(fmt(((p.U * p.I) / 230) * 1000) + ' mA')}`)}`,
      'Grosse Spannung, kleiner Strom. Darum sind die Drähte der Primärspule hier dünner.',
    ],
  }),

  task({
    id: 'el31', karte: 'trafo', stufe: 1, familie: 'begruenden', src: 'Kreativ · Richtig oder falsch',
    title: 'Transformator: richtig oder falsch?',
    gen: () => ({}),
    draw: () => B.trafo({}),
    text: () => 'Im Bild sind die zwei Spulen eines Transformators auf einem Eisenkern. Stimmen die Aussagen?',
    asks: () => [
      RF('a) Mit einer Autobatterie (12 V Gleichspannung) als Quelle liefert er dauernd eine kleinere Spannung.', false, 'Er braucht eine Wechselspannung. Nur ein wechselndes Magnetfeld erzeugt in der zweiten Spule dauernd eine Spannung.'),
      RF('b) Die Seite mit weniger Windungen hat die kleinere Spannung, aber den grösseren Strom.', true, 'Doch. Die Leistung ist ohne Verluste auf beiden Seiten gleich: kleine Spannung, grosser Strom.'),
      RF('c) Der Strom fliesst durch den Eisenkern von der einen Spule in die andere.', false, 'Die Spulen sind elektrisch getrennt. Nur das Magnetfeld geht durch den Kern.'),
    ],
    tipps: () => ['Was verbindet die zwei Spulen: ein Draht oder das Magnetfeld?', 'Eine Spannung entsteht nur, solange sich das Magnetfeld ändert.', 'U_1 · I_1 = U_2 · I_2'],
    loesung: () => [
      'a) Falsch. Ein Transformator funktioniert nur mit Wechselspannung.',
      'b) Richtig. Ein Schweisstransformator nutzt das: kleine Spannung, sehr grosser Strom.',
      'c) Falsch. Die Energie geht als Magnetfeld durch den Eisenkern. Darum trennt ein Schutztransformator dich vom Netz.',
    ],
  }),
]);
