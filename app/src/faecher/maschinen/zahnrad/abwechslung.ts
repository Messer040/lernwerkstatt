// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Messtabelle, Modulreihe aus dem Tabellenbuch, Diagramm.
// Basis: Tabellenbuch Metall S. 266 (Stirnräder) und S. 267 (Modulreihe für Stirnräder, Reihe I).
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';

const mm = (x: number, d = 2) => fmt(x, d) + ' mm';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- z53: Zahnradpumpe, nur Text ----------
type P53 = { m: number; z: number; o: number[][] };
const Z53: Task = task<P53>({
  id: 'z53', karte: 'paar', stufe: 2, familie: 'umgekehrt', title: 'Zahnradpumpe: Räder für eine Kammer', src: 'Kreativ · Text und eigene Skizze',
  gen: erst<P53>({ m: 3, z: 14, o: ord(3) }, () => ({ m: pick([2, 2.5, 3, 4, 5]), z: pick([12, 13, 14, 15, 16, 18]), o: ord(3) })),
  text: (p) => `Eine Zahnradpumpe hat zwei gleiche Stirnräder mit geraden Zähnen. Sie liegen nebeneinander und kämmen. Beide Wellen liegen parallel. Die Kammer im Gehäuse umschliesst die zwei Räder ganz eng. Von vorne sieht sie aus wie ein Langloch: oben und unten gerade, links und rechts ein Halbkreis. Das kleine Spiel zwischen Rad und Wand lassen wir weg. Jedes Rad hat ${p.z} Zähne. Die Kammer ist aussen an den Rädern ${l(`B = ${mm(p.m * (p.z + 2))}`)} hoch (kurze Seite). Mach zuerst eine Skizze von vorne mit Teilkreisen und Kopfkreisen. a) Welcher Kreis berührt die Wand? b) Welchen Modul haben die Räder? c) Wie gross ist der Achsabstand a? d) Wie lang ist die Kammer (lange Seite L)?`,
  asks: (p) => [
    W('a) Die Wand berührt den', p.o[0], 'Kopfkreis', [
      ['Teilkreis', 'Auf dem Teilkreis berühren sich die zwei Räder. Die Zähne ragen noch um 1 · m darüber hinaus.'],
      ['Fusskreis', 'Der Fusskreis liegt am Grund der Lücken. Er kommt nie in die Nähe der Wand.'],
    ]),
    { k: 'b) m', unit: 'mm', v: p.m, exakt: true },
    { k: 'c) a', unit: 'mm', v: p.m * p.z, tol: 0.005 },
    { k: 'd) L', unit: 'mm', v: p.m * (2 * p.z + 2), tol: 0.005 },
  ],
  fehler: (p) => [
    { ask: 1, v: (p.m * (p.z + 2)) / p.z, msg: 'B ist der Kopfkreis, nicht der Teilkreis: d_a = m · (z + 2).' },
    { ask: 2, v: p.m * (p.z + 2), msg: 'Die Räder greifen ineinander. Der Achsabstand kommt von den Teilkreisen: a = m · (z + z) : 2.' },
    { ask: 3, v: 2 * p.m * (p.z + 2), msg: 'Zwei Kopfkreise nebeneinander wären zu lang. Die Zähne greifen ineinander: L = a + d_a.' },
    { ask: 3, v: 2 * p.m * p.z, msg: 'Links und rechts steht je noch eine Zahnkopfhöhe vor.' },
  ],
  tipps: () => [
    'Die Zahnspitzen laufen an der Wand entlang. Also ist die Höhe der Kammer ein Kopfkreisdurchmesser.',
    'm = d_a : (z + 2). Bei zwei gleichen Rädern ist a = d.',
    'Lange Seite: vom linken Rand bis zur Mitte des linken Rades, dann a, dann bis zum rechten Rand.',
  ],
  loesung: (p) => {
    const da = p.m * (p.z + 2), a = p.m * p.z;
    return [
      `Formel ohne Zahlen: ${eq('m = ' + l('d_a') + ' : (z + 2)')}, ${eq(l('a') + ' = m · (z_1 + z_2) : 2')} und ${eq(l('L') + ' = ' + l('a') + ' + ' + l('d_a'))}`,
      'a) Ganz aussen liegen die Zahnspitzen. Sie liegen auf dem <b>Kopfkreis</b>. Also ist B = d_a.',
      `b) ${eq(`m = ${mm(da)} : (${p.z} + 2) = <b>${mm(p.m)}</b>`)}`,
      `c) ${eq(`a = ${fmt(p.m)} mm · (${p.z} + ${p.z}) : 2 = ${l(`<b>${mm(a)}</b>`)}`)}`,
      `d) ${eq(`L = r_a + a + r_a = a + d_a = ${mm(a)} + ${mm(da)} = ${l(`<b>${mm(a + da)}</b>`)}`)}`,
      'Merke: Aussen am Gehäuse zählt der Kopfkreis, zwischen den Wellen zählt der Teilkreis.',
    ];
  },
  loesungsbild: (p) => A.zahnradpumpe(p, { B: `B = ${mm(p.m * (p.z + 2))}`, a: `a = ${mm(p.m * p.z)}`, L: `L = ${mm(p.m * (2 * p.z + 2))}` }),
});

// ---------- z54: Kiste mit Rädern, Messtabelle ----------
// Richtig ist immer das Rad mit Index 0. Ein Rad hat denselben Teilkreis, aber einen anderen Modul.
const KISTE: { m: number; z1: number; r: [number, number][] }[] = [
  { m: 2.5, z1: 24, r: [[2.5, 40], [2, 50], [2.5, 36], [3, 32]] },
  { m: 2, z1: 20, r: [[2, 60], [3, 40], [2, 54], [2.5, 46]] },
  { m: 3, z1: 18, r: [[3, 36], [2, 54], [3, 40], [4, 25]] },
];
const daMess = (m: number, z: number) => m * (z + 2) - 0.1; // gemessen: immer ein wenig kleiner als das Nennmass
type P54 = { i: number; r: number[] };
const Z54: Task = task<P54>({
  id: 'z54', karte: 'pruefen', stufe: 2, familie: 'kette', title: 'Räderkiste: Welches Rad passt?', src: 'Kreativ · Messtabelle auswerten',
  gen: erst<P54>({ i: 0, r: [1, 2, 0, 3] }, () => ({ i: pick([0, 1, 2]), r: ord(4)[0] })),
  text: (p) => {
    const k = KISTE[p.i];
    return `In einem Getriebe fehlt das grosse Rad. Der Achsabstand im Gehäuse ist fest: ${l(`a = ${mm((k.m * (k.z1 + k.r[0][1])) / 2)}`)}. Das Ritzel ist noch da. In einer Kiste liegen vier Räder mit geraden Zähnen. Du zählst die Zähne und misst den Kopfkreis mit dem Messschieber. Die Räder sind leicht abgenutzt, darum ist das Mass etwas zu klein.` +
      tab(['Rad', 'z', 'd_a gemessen'], [['Ritzel', String(k.z1), mm(daMess(k.m, k.z1), 1)], ...p.r.map((j, n) => ['ABCD'[n], String(k.r[j][1]), mm(daMess(...k.r[j]), 1)])]) +
      'a) Welchen genormten Modul hat das Ritzel? b) Welches Rad passt? c) Wie gross ist dann die Übersetzung i (Ritzel treibt)?';
  },
  asks: (p) => {
    const k = KISTE[p.i], a = (k.m * (k.z1 + k.r[0][1])) / 2;
    return [
      { k: 'a) m Ritzel', unit: 'mm', v: k.m, exakt: true },
      {
        kind: 'choice', k: 'b) Es passt Rad', opts: ['A', 'B', 'C', 'D'], a: p.r.indexOf(0),
        why: p.r.map((j) => {
          const [m, z] = k.r[j];
          if (j === 0) return undefined;
          return m !== k.m ? `Dieses Rad hat m = ${fmt(m)} mm. Räder mit verschiedenem Modul kämmen nicht.` : `Der Modul stimmt. Aber der Achsabstand wäre ${mm((m * (k.z1 + z)) / 2)} statt ${mm(a)}.`;
        }),
      },
      { k: 'c) i', unit: '', v: k.r[0][1] / k.z1 },
    ];
  },
  fehler: (p) => {
    const k = KISTE[p.i];
    return [
      { ask: 0, v: daMess(k.m, k.z1) / k.z1, msg: 'Gemessen ist der Kopfkreis. Teile durch z + 2, nicht durch z.' },
      { ask: 0, v: daMess(k.m, k.z1) / (k.z1 + 2), msg: 'Fast. Der Modul ist genormt: Runde auf den nächsten Wert der Modulreihe.' },
      { ask: 2, v: k.z1 / k.r[0][1], msg: 'Umgekehrt: i = z getrieben : z treibend.' },
    ];
  },
  tipps: () => [
    'Rechne für jede Zeile m = d_a : (z + 2) und runde auf einen genormten Modul.',
    'Zuerst alle Räder mit falschem Modul streichen.',
    'Bei den übrigen Rädern den Achsabstand prüfen: a = m · (z_1 + z_2) : 2.',
  ],
  loesung: (p) => {
    const k = KISTE[p.i];
    return [
      `Formel ohne Zahlen: ${eq('m = ' + l('d_a') + ' : (z + 2)')} und ${eq(l('a') + ' = m · (z_1 + z_2) : 2')}`,
      `a) ${eq(`m = ${mm(daMess(k.m, k.z1), 1)} : (${k.z1} + 2) = ${mm(daMess(k.m, k.z1) / (k.z1 + 2))}`)}, genormt: <b>m = ${fmt(k.m)} mm</b>`,
      tab(['Rad', 'm in mm<br>gerechnet', 'm in mm<br>genormt', 'a in mm'], p.r.map((j, n) => {
        const [m, z] = k.r[j], t = ['ABCD'[n], fmt(daMess(m, z) / (z + 2), 2), fmt(m), m === k.m ? fmt((m * (k.z1 + z)) / 2) : '–'];
        return j === 0 ? t.map((x) => `<b>${x}</b>`) : t;
      })),
      `b) Nur <b>Rad ${'ABCD'[p.r.indexOf(0)]}</b> hat den gleichen Modul und den richtigen Achsabstand. Der Strich heisst: Das Rad kämmt nicht mit dem Ritzel.`,
      `c) ${eq(`i = z_2 : z_1 = ${k.r[0][1]} : ${k.z1} = <b>${fmt(k.r[0][1] / k.z1)}</b>`)}`,
      `Falle: Rad ${'ABCD'[p.r.indexOf(1)]} hat den gleichen Teilkreis (${mm(k.m * k.r[0][1])}). Der Achsabstand würde passen. Aber die Zähne sind anders gross und gehen nicht ineinander.`,
    ];
  },
  loesungsbild: (p) => { const k = KISTE[p.i]; return B.paar({ z1: k.z1, z2: k.r[0][1] }, { a: `a = ${mm((k.m * (k.z1 + k.r[0][1])) / 2)}`, m: `m = ${fmt(k.m)} mm` }); },
});

// ---------- z55: Zahnstange ausmessen, Modul aus dem Tabellenbuch ----------
type P55 = { m: number; n: number; z: number };
const L55 = (p: P55) => +(p.n * Math.PI * p.m).toFixed(1);
const Z55: Task = task<P55>({
  id: 'z55', karte: 'grund', stufe: 2, familie: 'umgekehrt', title: 'Alte Zahnstange: Modul suchen', src: 'Tabellenbuch Metall S. 267, Modulreihe · eigene Werte',
  gen: erst<P55>({ m: 2.5, n: 10, z: 20 }, () => ({ m: pick([1.5, 2, 2.5, 3, 4]), n: pick([5, 6, 8, 10]), z: pick([18, 20, 22, 24, 25]) })),
  text: (p) => `Von einer alten Vorrichtung ist nur noch die Zahnstange da. Sie hat gerade Zähne. Eine einzelne Teilung ist schwer zu messen. Darum misst du über ${p.n} Teilungen: von der linken Flanke des ersten Zahns bis zur linken Flanke des letzten Zahns, beide Male auf der Höhe des Teilkreises. Du liest ${l(mm(L55(p), 1))} ab. Mach zuerst eine Skizze. a) Der wievielte Zahn ist der letzte Zahn? b) Wie gross ist die Teilung p? c) Welchen Modul hat die Zahnstange? Such im Tabellenbuch die Modulreihe für Stirnräder. Dort steht zu jedem Modul die Teilung. d) Du machst ein neues Ritzel mit ${p.z} Zähnen. Auf welchen Durchmesser drehst du den Rohling?`,
  asks: (p) => [
    { k: 'a) letzter Zahn: Nummer', unit: '', v: p.n + 1, exakt: true },
    { k: 'b) p', unit: 'mm', v: L55(p) / p.n, tol: 0.005, d: 2 },
    { k: 'c) m aus der Modulreihe', unit: 'mm', v: p.m, exakt: true, d: 2 },
    { k: 'd) d_a Rohling', unit: 'mm', v: p.m * (p.z + 2), tol: 0.005 },
  ],
  fehler: (p) => [
    { ask: 0, v: p.n, msg: 'Zähl in der Skizze nach: Für eine Teilung brauchst du schon zwei Zähne.' },
    { ask: 1, v: L55(p) / (p.n + 1), msg: 'Teile durch die Anzahl Teilungen (Abstände), nicht durch die Anzahl Zähne.' },
    { ask: 2, v: L55(p) / p.n, msg: 'Das ist die Teilung. Der Modul ist p : π. In der Modulreihe steht er in der Zeile darüber.' },
    { ask: 3, v: p.m * p.z, msg: 'Das ist der Teilkreis. Der Rohling braucht den Kopfkreis: d_a = m · (z + 2).' },
  ],
  tipps: () => [
    'Zeichne 4 Zähne nebeneinander und zähl die Abstände dazwischen. Es ist immer einer weniger.',
    'p = Messstrecke : Anzahl Teilungen. Dann im Tabellenbuch die Zeile «Teilung» absuchen.',
    'Rohling = Kopfkreis: d_a = m · (z + 2).',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq(l('p') + ' = π · m')} und ${eq(l('d_a') + ' = m · (z + 2)')}`,
    `a) Zwischen dem 1. und dem 2. Zahn liegt eine Teilung. Nach ${p.n} Teilungen bist du beim <b>${p.n + 1}. Zahn</b>.`,
    `b) ${eq(`p = ${mm(L55(p), 1)} : ${p.n} = ${l(`<b>${mm(L55(p) / p.n)}</b>`)}`)}`,
    `c) TB S. 267, Modulreihe (Reihe I): Zur Teilung ${mm(Math.PI * p.m, 3)} gehört <b>m = ${fmt(p.m)} mm</b>. Kontrolle: ${eq(`m = p : π = ${mm(L55(p) / p.n)} : π = ${mm(L55(p) / p.n / Math.PI)}`)}`,
    `d) ${eq(`d_a = ${fmt(p.m)} mm · (${p.z} + 2) = ${l(`<b>${mm(p.m * (p.z + 2))}</b>`)}`)}`,
    'Über viele Teilungen messen macht den Messfehler kleiner: Er verteilt sich auf alle Teilungen.',
  ],
  loesungsbild: (p) => A.zahnstange(p, { L: `${p.n} Teilungen = ${mm(L55(p), 1)}`, p: `p = ${mm(L55(p) / p.n)}` }),
});

// ---------- z56: Diagramm Kopfkreis über Zähnezahl ----------
type P56 = { mA: number; mB: number; D: number; o: number[][] };
const zMax = (p: P56) => Math.floor(p.D / p.mB + 1e-9) - 2;
const Z56: Task = task<P56>({
  id: 'z56', karte: 'kreise', stufe: 2, familie: 'bild', title: 'Diagramm: Zwei Moduln, zwei Geraden', src: 'Kreativ · Diagramm lesen',
  gen: erst<P56>({ mA: 2, mB: 3, D: 85, o: ord(4) }, () => {
    const [mA, mB] = pick([[2, 3], [1.5, 2.5], [2, 2.5], [3, 2], [2.5, 1.5]]);
    return { mA, mB, D: pick([65, 75, 85]), o: ord(4) };
  }),
  draw: (p) => A.kopfkreisDiagramm(p),
  loesungsbild: (p) => A.kopfkreisDiagramm(p, true),
  text: (p) => `Das Diagramm zeigt den Kopfkreisdurchmesser d_a von Stirnrädern über der Zähnezahl z. Alle Räder der Geraden A haben den gleichen Modul, alle Räder der Geraden B auch. Die Punkte liegen bei z = 18 und z = 38. a) Welchen Modul haben die Räder A? b) Welchen Modul haben die Räder B? c) Im Gehäuse ist Platz für einen Kopfkreis von höchstens ${l(`${p.D} mm`)}. Wie viele Zähne darf ein Rad der Sorte B höchstens haben? d) Verlängert man die Geraden bis z = 0, gehen sie nicht durch den Nullpunkt. Warum nicht?`,
  asks: (p) => [
    { k: 'a) m von A', unit: 'mm', v: p.mA, tol: 0.03 },
    { k: 'b) m von B', unit: 'mm', v: p.mB, tol: 0.03 },
    { k: 'c) z höchstens', unit: '', v: zMax(p), exakt: true },
    W('d) Der Rest bei z = 0 kommt von', p.o[0], 'zwei Zahnkopfhöhen, also 2 · m', [
      ['zwei Zahnfusshöhen, also 2 · h_f', 'Die Fusshöhen zählen beim Fusskreis. Dort zieht man sie ab.'],
      ['einer ganzen Teilung, also 1 · p', 'Die Teilung liegt auf dem Teilkreis. Sie macht den Durchmesser nicht grösser.'],
      ['dem doppelten Kopfspiel, also 2 · c', 'Das Kopfspiel ist Luft am Zahngrund. Im Kopfkreis steckt es nicht.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: (p.mA * 20) / 18, msg: 'd_a geteilt durch z stimmt nicht. Teile durch z + 2, oder nimm die Steigung zwischen den zwei Punkten.' },
    { ask: 1, v: (p.mB * 20) / 18, msg: 'd_a geteilt durch z stimmt nicht. Teile durch z + 2, oder nimm die Steigung zwischen den zwei Punkten.' },
    { ask: 2, v: Math.floor(p.D / p.mB), msg: 'd_a = m · (z + 2). Du musst noch 2 abziehen.' },
    { ask: 2, v: Math.floor(p.D / p.mB) - 1, msg: 'Abrunden, nicht aufrunden. Sonst ist das Rad zu gross.' },
  ],
  tipps: () => [
    'Lies bei beiden Punkten einer Geraden d_a ab. Dazwischen liegen 20 Zähne.',
    'm = Unterschied in d_a : Unterschied in z.',
    'z = d_a : m − 2, dann abrunden. Es gibt nur ganze Zähne.',
  ],
  loesung: (p) => {
    const st = (m: number) => eq(`m = (${fmt(40 * m)} mm − ${fmt(20 * m)} mm) : (38 − 18) = <b>${fmt(m)} mm</b>`);
    return [
      `Formel ohne Zahlen: ${eq(l('d_a') + ' = m · z + 2 · m')}. Die Steigung der Geraden ist der Modul.`,
      `a) ${st(p.mA)}`,
      `b) ${st(p.mB)}`,
      `c) ${eq(`z = d_a : m − 2 = ${p.D} mm : ${fmt(p.mB)} mm − 2 = ${fmt(p.D / p.mB - 2, 1)}`)}, abgerundet <b>${zMax(p)} Zähne</b>. Kontrolle: ${eq(`d_a = ${mm(p.mB * (zMax(p) + 2))}`)}`,
      'd) Bei z = 0 bleibt noch 2 · m übrig. Das sind die <b>zwei Zahnkopfhöhen</b>, oben und unten je 1 · m.',
      'Pro Zahn mehr wächst der Durchmesser genau um einen Modul. Das ist die Bedeutung von m.',
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([Z53, Z54, Z55, Z56]);
