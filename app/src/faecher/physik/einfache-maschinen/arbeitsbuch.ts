// Lücken aus dem Abgleich mit dem Arbeitsbuch Physik 2018 (22.12.2026), S. 51–57:
// m53 Arbeit, Reibarbeit und η auf der Rampe, m54 Gesamtreibungszahl und Zugleistung, m55 rutscht es?,
// m56 Beweis «gleiche Arbeit» und Verhältnisse in %, m57 Schraubenflaschenzug vorwärts mit Kettenweg.
// Basis: Tabellenbuch Metall S. 34–38 (g = 9,81 m/s², Reibungszahlen S. 38). Bildreferenz: K0503, K0511. Eigene Situationen.
import { task, type Task } from '../../../core/types';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { ebene } from './bilder';
import { schraubenflaschenzug } from './bilder-abwechslung';

const g = 9.81;
const AP = 'nach Arbeitsbuch Physik ';
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- m53: Maschine auf der Rampe, Arbeit und Reibarbeit (52/5–6) ----------
type P53 = { m: number; s: number; h: number; mu: number };
/** Kräfte in kN, Arbeiten in kJ. */
const w53 = (p: P53) => {
  const al = Math.asin(p.h / p.s), G = (p.m * g) / 1000, FR = p.mu * G * Math.cos(al), FH = (G * p.h) / p.s, FZ = FH + FR;
  return { al, G, FR, FH, FZ, W: FZ * p.s, WR: FR * p.s, W2: G * p.h, eta: (G * p.h) / (FZ * p.s) };
};
const M53: Task = task<P53>({
  id: 'm53', karte: 'ebene', stufe: 3, familie: 'kette', title: 'Maschine auf die Rampe ziehen: Arbeit und Verlust', src: `${AP}52/5–6 (g = 9,81 m/s²)`,
  gen: erst<P53>({ m: 300, s: 3, h: 1, mu: 0.5 }, () => ({ m: pick([200, 250, 400, 450, 600]), s: pick([2.5, 3, 4]), h: pick([0.8, 0.9, 1.1, 1.2]), mu: pick([0.15, 0.2, 0.3, 0.35, 0.4]) })),
  draw: (p) => ebene({ al: deg(w53(p).al) }, { F: 'F_Z = ?', FR: 'F_R', h: `h = ${fmt(p.h)} m`, l: `${fmt(p.s)} m`, al: 'α = ?', m: `m = ${p.m} kg`, mu: `μ = ${fmt(p.mu, 2)}` }),
  text: (p) => `Eine Winde zieht eine Ständerbohrmaschine gleichmässig über Balken auf eine Rampe. Masse, Länge der Balken, Höhe und Gleitreibungszahl stehen im Bild. g = 9,81 m/s². Berechne a) den Neigungswinkel α, b) die Zugkraft F_Z, c) die Arbeit W der Winde, d) die Reibarbeit W_R (sie wird zu Wärme) und e) den Wirkungsgrad η der Rampe.`,
  asks: (p) => {
    const x = w53(p);
    return [
      { k: 'a) α', unit: '°', v: deg(x.al), d: 1 },
      { k: 'b) F_Z', unit: 'kN', v: x.FZ, d: 2 },
      { k: 'c) W', unit: 'kJ', v: x.W, d: 2 },
      { k: 'd) W_R', unit: 'kJ', v: x.WR, d: 2 },
      { k: 'e) η', unit: '', v: x.eta, d: 3 },
    ];
  },
  fehler: (p) => {
    const x = w53(p);
    return [
      { ask: 0, v: deg(Math.atan(p.h / p.s)), msg: 'Die Balken sind die lange, schräge Seite (Hypotenuse). Also sin α = h : s, nicht tan.' },
      { ask: 1, v: x.FH, msg: 'Das ist nur die Hangabtriebskraft. Die Reibungskraft kommt dazu.' },
      { ask: 1, v: x.FH + p.mu * x.G, msg: 'Auf der Schräge drückt nur F_N = F_G · cos α auf die Balken, nicht das ganze F_G.' },
      { ask: 1, v: x.FZ * 1000, msg: 'Das sind N. Gefragt ist kN.' },
      { ask: 2, v: x.FZ * p.h, msg: 'Die Winde zieht entlang der Balken. Der Weg zu F_Z ist s, nicht h.' },
      { ask: 2, v: x.W2, msg: 'Das ist die Hubarbeit F_G · h. Die Winde muss auch die Reibung überwinden.' },
      { ask: 3, v: x.W2, msg: 'Das ist die Hubarbeit. Sie bleibt als Lageenergie in der Maschine. W_R = F_R · s.' },
      { ask: 4, v: 1 / x.eta, msg: 'Kehrwert: η = Nutzen : Aufwand ist immer kleiner als 1.' },
      { ask: 4, v: x.WR / x.W, msg: 'Das ist der Anteil, der verloren geht. Der Nutzen ist die Hubarbeit F_G · h.' },
    ];
  },
  tipps: () => [
    'Im Dreieck ist h die Seite gegenüber von α und s die schräge Seite: sin α = h : s.',
    'F_Z = F_H + F_R = F_G · (sin α + μ · cos α). Dann W = F_Z · s.',
    'W_R = F_R · s. Der Nutzen ist die Hubarbeit W_2 = F_G · h. η = W_2 : W.',
  ],
  loesung: (p) => {
    const x = w53(p), a = fmt(deg(x.al), 2), k = (y: number) => fmt(y, 3);
    return [
      `Formel ohne Zahlen: ${eq(f('F_Z') + ' = ' + f('F_G') + ' · (sin α + μ · cos α)')}, ${eq('W = ' + f('F_Z') + ' · ' + l('s'))}, ${eq('W_R = ' + f('F_R') + ' · ' + l('s'))}, ${eq('η = ' + f('F_G') + ' · ' + l('h') + ' : W')}`,
      `a) ${eq('sin α = ' + fmt(p.h) + ' m : ' + fmt(p.s) + ' m = ' + fmt(p.h / p.s, 4))}, ${eq('α = <b>' + fmt(deg(x.al), 1) + '°</b>')}`,
      `b) ${eq(f('F_G') + ' = ' + p.m + ' kg · 9,81 m/s² = ' + k(x.G) + ' kN')}, ${eq(f('F_H') + ' = ' + k(x.G) + ' kN · sin ' + a + '° = ' + k(x.FH) + ' kN')}, ${eq(f('F_R') + ' = ' + fmt(p.mu, 2) + ' · ' + k(x.G) + ' kN · cos ' + a + '° = ' + k(x.FR) + ' kN')}`,
      `${eq(f('F_Z') + ' = ' + k(x.FH) + ' kN + ' + k(x.FR) + ' kN = ' + f(fmt(x.FZ, 2) + ' kN'))}`,
      `c) ${eq('W = ' + k(x.FZ) + ' kN · ' + fmt(p.s) + ' m = <b>' + fmt(x.W, 2) + ' kJ</b>')} (1 kN·m = 1 kJ)`,
      `d) ${eq('W_R = ' + k(x.FR) + ' kN · ' + fmt(p.s) + ' m = <b>' + fmt(x.WR, 2) + ' kJ</b>')}`,
      `e) Hubarbeit ${eq('W_2 = ' + k(x.G) + ' kN · ' + fmt(p.h) + ' m = ' + fmt(x.W2, 2) + ' kJ')}, ${eq('η = ' + fmt(x.W2, 2) + ' : ' + fmt(x.W, 2) + ' = <b>' + fmt(x.eta, 3) + '</b>')}`,
      `Kontrolle: Hubarbeit + Reibarbeit = ${fmt(x.W2, 2)} kJ + ${fmt(x.WR, 2)} kJ = ${fmt(x.W2 + x.WR, 2)} kJ. Das ist genau W.`,
    ];
  },
});

// ---------- m54: Messfahrt am Berg, Gesamtreibungszahl und Zugleistung (53/12, 53/18), Werte in der Tabelle ----------
type P54 = { m: number; v: number; al: number; FZ: number; l: number };
const w54 = (p: P54) => {
  const G = (p.m * g) / 1000, FH = G * Math.sin(rad(p.al)), FN = G * Math.cos(rad(p.al)), FR = p.FZ - FH, vs = p.v / 3.6;
  return { G, FH, FN, FR, mu: FR / FN, vs, P: p.FZ * vs, Pe: (FR / FN) * G * vs };
};
const M54: Task = task<P54>({
  id: 'm54', karte: 'ebene', stufe: 3, familie: 'umgekehrt', title: 'Messfahrt am Berg: Fahrwiderstand und Zugleistung', src: `${AP}53/12, 53/18`,
  gen: erst<P54>({ m: 7500, v: 63, al: 5, FZ: 8.61, l: 800 }, () => {
    const m = pick([3500, 5000, 7500, 12000]), al = pick([2, 3, 4, 5]), mu = pick([0.02, 0.025, 0.03, 0.035]), G = (m * g) / 1000;
    return { m, al, v: pick([36, 45, 54, 63, 72]), FZ: +(G * (Math.sin(rad(al)) + mu * Math.cos(rad(al)))).toFixed(2), l: pick([500, 600, 800, 1200]) };
  }),
  text: (p) => 'Ein Lkw fährt mit gleichbleibender Geschwindigkeit bergauf. Die Zugkraft wird gemessen. Im Protokoll steht:' +
    tab(['Grösse', 'Wert'], [['Masse m', `${fmt(p.m / 1000)} t`], ['Länge der Strecke', `${p.l} m`], ['Neigungswinkel α', `${p.al}°`], ['Geschwindigkeit v', `${p.v} km/h`], ['Zugkraft F_Z', `${fmt(p.FZ, 2)} kN`]].map(([a, b]) => [a.replace(/_(\w)/, '<sub>$1</sub>'), b])) +
    'g = 9,81 m/s². Eine Angabe brauchst du nicht. Skizziere zuerst die Kräfte. Berechne a) die Hangabtriebskraft F_H, b) den gesamten Fahrwiderstand F_R (Reibung und Luft), c) die Gesamtreibungszahl μ und d) die Zugleistung P_Z. e) Welche Leistung braucht der Lkw bei gleichem v und gleichem μ auf ebener Strasse?',
  asks: (p) => {
    const x = w54(p);
    return [
      { k: 'a) F_H', unit: 'kN', v: x.FH, d: 2 },
      { k: 'b) F_R', unit: 'kN', v: x.FR, d: 2, tol: 0.03 },
      { k: 'c) μ', unit: '', v: x.mu, d: 4, tol: 0.03 },
      { k: 'd) P_Z', unit: 'kW', v: x.P, d: 1 },
      { k: 'e) P eben', unit: 'kW', v: x.Pe, d: 1, tol: 0.03 },
    ];
  },
  fehler: (p) => {
    const x = w54(p);
    return [
      { ask: 0, v: x.FN, msg: 'Das ist die Normalkraft F_G · cos α. Den Hang hinunter zieht F_G · sin α.' },
      { ask: 1, v: p.FZ, msg: 'Die Zugkraft hebt den Lkw auch den Berg hinauf. Zieh F_H ab: F_R = F_Z − F_H.' },
      { ask: 1, v: p.FZ + x.FH, msg: 'Bergauf ist F_Z = F_H + F_R. Umgestellt: F_R = F_Z − F_H.' },
      { ask: 2, v: p.FZ / x.FN, msg: 'In F_Z steckt auch F_H. Für μ zählt nur der Fahrwiderstand: μ = F_R : F_N.' },
      { ask: 3, v: p.FZ * p.v, msg: 'Rechne v zuerst in m/s um: km/h durch 3,6.' },
      { ask: 3, v: x.FR * x.vs, msg: 'Der Motor überwindet F_R und F_H zusammen. Nimm die ganze Zugkraft F_Z.' },
      { ask: 4, v: x.P, msg: 'Auf der ebenen Strasse fällt F_H weg. Es bleibt nur μ · F_G.' },
    ];
  },
  tipps: () => [
    'v ist konstant, also Gleichgewicht: F_Z = F_H + F_R.',
    'F_H = m · g · sin α, F_R = F_Z − F_H, μ = F_R : (m · g · cos α).',
    'P = F · v mit v in m/s. kN mal m/s gibt kW. Eben ist F_Z = μ · F_G.',
  ],
  loesung: (p) => {
    const x = w54(p);
    return [
      `Formel ohne Zahlen: ${eq(f('F_R') + ' = ' + f('F_Z') + ' − ' + f('F_G') + ' · sin α')}, ${eq('μ = ' + f('F_R') + ' : ' + f('F_N'))}, ${eq('P_Z = ' + f('F_Z') + ' · ' + w('v'))}. Die Länge der Strecke brauchst du nicht.`,
      `a) ${eq(f('F_G') + ' = ' + p.m + ' kg · 9,81 m/s² = ' + fmt(x.G, 2) + ' kN')}, ${eq(f('F_H') + ' = ' + fmt(x.G, 2) + ' kN · sin ' + p.al + '° = ' + f(fmt(x.FH, 2) + ' kN'))}`,
      `b) ${eq(f('F_R') + ' = ' + fmt(p.FZ, 2) + ' kN − ' + fmt(x.FH, 3) + ' kN = ' + f(fmt(x.FR, 2) + ' kN'))}`,
      `c) ${eq(f('F_N') + ' = ' + fmt(x.G, 2) + ' kN · cos ' + p.al + '° = ' + fmt(x.FN, 2) + ' kN')}, ${eq('μ = ' + fmt(x.FR, 3) + ' kN : ' + fmt(x.FN, 2) + ' kN = <b>' + fmt(x.mu, 4) + '</b>')}`,
      `d) ${eq(w('v') + ' = ' + p.v + ' : 3,6 = ' + fmt(x.vs, 2) + ' m/s')}, ${eq('P_Z = ' + fmt(p.FZ, 2) + ' kN · ' + fmt(x.vs, 2) + ' m/s = <b>' + fmt(x.P, 1) + ' kW</b>')}`,
      `e) Eben ist ${eq(f('F_H') + ' = 0')} und ${eq(f('F_N') + ' = ' + f('F_G'))}: ${eq('P = ' + fmt(x.mu, 4) + ' · ' + fmt(x.G, 2) + ' kN · ' + fmt(x.vs, 2) + ' m/s = <b>' + fmt(x.Pe, 1) + ' kW</b>')}`,
      `Schon ${p.al}° brauchen hier ${fmt(x.P / x.Pe, 1)}-mal so viel Leistung wie die ebene Strasse.`,
    ];
  },
  loesungsbild: () => ebene({ al: 16 }, { F: 'F_Z', FR: 'F_R', FH: 'F_H', FN: 'F_N', comp: [44, 74], al: 'α' }),
});

// ---------- m55: Bleibt es liegen? Haften und Gleiten auf der Rutsche, μ aus dem TB (53/17) ----------
const TEIL = [['Stahl', 0.25, 0.15], ['Polyamid', 0.3, 0.3], ['Holz', 0.55, 0.35]] as const;
const ZUSTAND = ['rutscht von selbst los', 'bleibt liegen, gleitet nach einem Stoss weiter', 'bleibt liegen, stoppt nach einem Stoss wieder'];
type P55 = { al: number; o: number[][] };
const z55 = (al: number, i: number) => { const t = Math.tan(rad(al)); return t > TEIL[i][1] ? 0 : t > TEIL[i][2] ? 1 : 2; };
const M55: Task = task<P55>({
  id: 'm55', karte: 'ebene', stufe: 2, familie: 'begruenden', title: 'Teilerutsche: Was bleibt liegen, was rutscht?', src: `${AP}53/17, μ nach Tabellenbuch S. 38`,
  gen: erst<P55>({ al: 22, o: ord(3, 3, 3) }, () => ({ al: pick([10, 11, 12, 15, 20, 22, 24, 26]), o: ord(3, 3, 3) })),
  text: (p) => `Eine Rutsche aus Stahlblech ist um α = ${p.al}° geneigt. Man legt drei trockene Teile darauf: eines aus Stahl, eines aus Polyamid und eines aus Holz. Es zieht niemand. Hol die Haft- und die Gleitreibungszahlen im Tabellenbuch (S. 38). Rechne nichts mit der Masse. a) Wie gross ist F_H : F_N? b) bis d) Was macht jedes Teil? e) Ab welchem Winkel rutschen alle drei von selbst?`,
  asks: (p) => [
    { k: 'a) F_H : F_N', unit: '', v: Math.tan(rad(p.al)), d: 3 },
    ...TEIL.map(([n, mH, mG], i) => {
      const z = z55(p.al, i), t = fmt(Math.tan(rad(p.al)), 2);
      const grund = z === 0 ? `tan α = ${t} ist grösser als μ_H = ${fmt(mH, 2)}. F_H gewinnt schon ohne Stoss.`
        : z === 1 ? `tan α = ${t} liegt zwischen μ_G = ${fmt(mG, 2)} und μ_H = ${fmt(mH, 2)}. Es haftet, aber wenn es einmal gleitet, bremst die Reibung zu wenig.`
          : `tan α = ${t} ist kleiner als μ_G = ${fmt(mG, 2)}. Die Reibung bremst auch ein gleitendes Teil.`;
      return W(`${'bcd'[i]}) ${n}`, p.o[i], ZUSTAND[z], ZUSTAND.filter((_, j) => j !== z).map((x) => [x, grund] as [string, string]));
    }),
    { k: 'e) α', unit: '°', v: deg(Math.atan(0.55)), d: 1 },
  ],
  fehler: (p) => [
    { ask: 0, v: Math.sin(rad(p.al)), msg: 'Das ist F_H : F_G. Gefragt ist das Verhältnis zu F_N: sin α : cos α.' },
    { ask: 0, v: 1 / Math.tan(rad(p.al)), msg: 'Kehrwert: Das ist F_N : F_H.' },
    { ask: 4, v: deg(Math.atan(0.35)), msg: 'Das gilt für Holz, das schon gleitet. Zum Losrutschen zählt die Haftreibungszahl.' },
    { ask: 4, v: deg(Math.asin(0.55)), msg: 'F_H : F_N ist tan α, nicht sin α.' },
    { ask: 4, v: deg(Math.atan(0.25)), msg: 'Bei diesem Winkel rutscht erst der Stahl. Das Teil mit der grössten Haftreibungszahl entscheidet.' },
  ],
  tipps: () => [
    'Die Masse kürzt sich weg: F_H : F_N = tan α.',
    'Rutscht von selbst: tan α grösser als μ_H. Gleitet weiter: tan α grösser als μ_G.',
    'Alle drei rutschen, wenn auch das Teil mit der grössten Haftreibungszahl rutscht: tan α = μ_H.',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq(f('F_H') + ' : ' + f('F_N') + ' = tan α')}. Vergleiche mit μ_H (haften) und μ_G (gleiten).`,
    `a) ${eq('tan ' + p.al + '° = <b>' + fmt(Math.tan(rad(p.al)), 3) + '</b>')}`,
    'b) bis d) ' + tab(['auf Stahl, trocken', 'μ<sub>H</sub>', 'μ<sub>G</sub>', 'Teil …'], TEIL.map(([n, a, b], i) => [n, fmt(a, 2), fmt(b, 2), `<b>${ZUSTAND[z55(p.al, i)]}</b>`])),
    `e) Holz haftet am stärksten: ${eq('tan α = 0,55')}, ${eq('α = <b>' + fmt(deg(Math.atan(0.55)), 1) + '°</b>')}`,
    'Genau im Grenzfall tan α = μ_G gleitet ein angestossenes Teil gleichmässig weiter. Die Tabellenwerte sind Richtwerte: In der Praxis baut man die Rutsche steiler.',
  ],
  loesungsbild: (p) => ebene({ al: p.al }, { FR: 'F_R', FH: 'F_H', FN: 'F_N', comp: [44, 74], al: `α = ${p.al}°` }),
});

// ---------- m56: Beweis «gleiche Arbeit» und Kräfte in Prozent (51/15, 51/17), nur Text ----------
type P56 = { q: number; o: number[][] };
const M56: Task = task<P56>({
  id: 'm56', karte: 'ebene', stufe: 2, familie: 'begruenden', title: 'Beweis: Die Rampe spart keine Arbeit', src: `${AP}51/15, 51/17`,
  gen: erst<P56>({ q: 99, o: ord(4, 4, 4) }, () => ({ q: pick([90, 92, 95, 97, 98]), o: ord(4, 4, 4) })),
  text: (p) => `Ein Körper wird ohne Reibung um die Strecke s eine schiefe Ebene hinaufgezogen. Dabei steigt er um h. Zeig mit Formeln, dass es gleich viel Arbeit braucht wie beim senkrechten Heben. Mach zuerst eine Skizze. a) Welche Arbeit braucht es entlang der Ebene? b) Ersetze s durch h. c) Setz alles ein. Was bleibt? Danach ein Zahlenbeispiel: Auf einer anderen Ebene ist F_N = ${p.q} % von F_G. d) Wie gross ist α? e) Wie viel Prozent von F_G ist F_H?`,
  asks: (p) => {
    const a = Math.acos(p.q / 100);
    return [
      W('a) W =', p.o[0], 'F_H · s', [
        ['F_G · s', 'Die Gewichtskraft zieht nach unten, nicht entlang der Ebene. In Richtung s zählt nur F_H.'],
        ['F_N · s', 'F_N steht rechtwinklig auf dem Weg. Diese Kraft verrichtet keine Arbeit.'],
        ['F_H · h', 'F_H zeigt entlang der Ebene. Der Weg in dieser Richtung ist s.'],
      ]),
      W('b) s =', p.o[1], 'h : sin α', [
        ['h · sin α', 'Falsch umgestellt: sin α = h : s. s ist länger als h.'],
        ['h : cos α', 'h liegt gegenüber von α, s ist die schräge Seite. Das ist der Sinus.'],
        ['h : tan α', 'h : tan α ist die waagrechte Seite. Gesucht ist die schräge.'],
      ]),
      W('c) Es bleibt W =', p.o[2], 'F_G · h', [
        ['F_G · h · sin α', 'sin α steht einmal oben (F_H) und einmal unten (s). Es kürzt sich weg.'],
        ['F_G · h : sin α', 'Du hast F_H = F_G · sin α nicht eingesetzt. Damit kürzt sich sin α weg.'],
        ['F_N · h', 'F_N kommt in der Arbeit nicht vor. Eingesetzt wird F_H = F_G · sin α.'],
      ]),
      { k: 'd) α', unit: '°', v: deg(a), d: 2 },
      { k: 'e) F_H in % von F_G', unit: '%', v: Math.sin(a) * 100, d: 1 },
    ];
  },
  fehler: (p) => [
    { ask: 3, v: deg(Math.asin(p.q / 100)), msg: 'F_N = F_G · cos α. Nimm den Cosinus, nicht den Sinus.' },
    { ask: 3, v: deg(Math.atan(p.q / 100)), msg: 'F_G ist die schräge Seite im Krafteck. Also cos α = F_N : F_G.' },
    { ask: 4, v: 100 - p.q, msg: 'Kräfte mit verschiedener Richtung darf man nicht einfach abziehen. Rechne sin α.' },
  ],
  tipps: () => [
    'Arbeit = Kraft in Wegrichtung mal Weg.',
    'F_H = F_G · sin α und sin α = h : s.',
    'cos α = F_N : F_G. Aus α dann sin α = F_H : F_G.',
  ],
  loesung: (p) => {
    const a = Math.acos(p.q / 100);
    return [
      `a) In Wegrichtung wirkt F_H: ${eq('W = ' + f('F_H') + ' · ' + l('s') + ' = ' + f('F_G') + ' · sin α · ' + l('s'))}`,
      `b) ${eq('sin α = ' + l('h') + ' : ' + l('s'))}, umgestellt ${eq(l('s') + ' = ' + l('h') + ' : sin α')}`,
      `c) ${eq('W = ' + f('F_G') + ' · sin α · ' + l('h') + ' : sin α = ' + f('F_G') + ' · ' + l('h'))}. Das ist genau die Hubarbeit. Der Winkel spielt keine Rolle.`,
      `d) ${eq('cos α = ' + f('F_N') + ' : ' + f('F_G') + ' = ' + fmt(p.q / 100, 2))}, ${eq('α = <b>' + fmt(deg(a), 2) + '°</b>')}`,
      `e) ${eq(f('F_H') + ' : ' + f('F_G') + ' = sin ' + fmt(deg(a), 2) + '° = ' + fmt(Math.sin(a), 3) + ' = <b>' + fmt(Math.sin(a) * 100, 1) + ' %</b>')}`,
      `F_N ist fast noch so gross wie F_G, und trotzdem zieht F_H schon mit ${fmt(Math.sin(a) * 100, 0)} %. Darum merkst du beim Velofahren auch kleine Steigungen.`,
    ];
  },
  loesungsbild: () => ebene({ al: 25 }, { FH: 'F_H', FN: 'F_N', comp: [60, 74], h: 'h', l: 's', al: 'α' }),
});

// ---------- m57: Schraubenflaschenzug vorwärts, Kettenweg, zweigängig (57/9, 57/p2), nur Text ----------
type P57 = { F2: number; d1: number; d2: number; z2: number; h: number; o: number[][] };
const w57 = (p: P57) => { const n = (2 * p.d1 * p.z2) / p.d2; return { n, F1: (p.F2 * 1000) / n, s1: p.h * n }; };
const M57: Task = task<P57>({
  id: 'm57', karte: 'rollen', stufe: 3, familie: 'waswaere', title: 'Schraubenflaschenzug: Zugkraft und Kettenweg', src: `${AP}57/9, 57/p2`,
  gen: erst<P57>({ F2: 12.5, d1: 165, d2: 76, z2: 20, h: 1.5, o: ord(4, 4) }, () => ({ F2: pick([5, 7.5, 10, 15, 20]), d1: pick([160, 200, 240, 280]), d2: pick([64, 76, 80, 96]), z2: pick([18, 20, 24, 30]), h: pick([0.4, 0.5, 0.8, 1.2]), o: ord(4, 4) })),
  text: (p) => `In der Werkstatt hängt ein Schraubenflaschenzug mit loser Rolle. Du ziehst an der Haspelkette. Haspelrad ø${p.d1} mm, Kettennuss ø${p.d2} mm, Schneckenrad ${p.z2} Zähne, Schnecke eingängig. Die Last beträgt F_2 = ${fmt(p.F2, 1)} kN und soll um ${fmt(p.h * 100, 0)} cm steigen. Reibung und Kettengewicht weglassen. Skizziere zuerst den Kraftfluss. a) Wie stark ziehst du? b) Wie viele Meter Haspelkette ziehst du durch die Hand? c) Welches Teil verhindert, dass die Last von selbst absinkt? d) Was wäre mit einer zweigängigen Schnecke?`,
  asks: (p) => {
    const x = w57(p);
    return [
      { k: 'a) F_1', unit: 'N', v: x.F1, d: x.F1 < 100 ? 1 : 0 },
      { k: 'b) s_1', unit: 'm', v: x.s1, d: 1 },
      W('c) Absinken verhindert', p.o[0], 'der Schneckentrieb', [
        ['die lose Rolle', 'Die lose Rolle halbiert nur die Kettenkraft. Sie dreht in beide Richtungen frei.'],
        ['die Kettennuss', 'Die Last zieht an der Kettennuss und will sie drehen. Sie selbst hält nichts fest.'],
        ['das Haspelrad', 'Das Haspelrad dreht leicht. Gesperrt wird vorher, zwischen Schneckenrad und Schnecke.'],
      ]),
      W('d) Zweigängig heisst', p.o[1], 'doppelte Kraft, halber Kettenweg', [
        ['halbe Kraft, doppelter Kettenweg', 'Pro Umdrehung dreht das Rad jetzt zwei Zähne weiter. Die Last steigt schneller, also ist es schwerer.'],
        ['doppelte Kraft, gleicher Kettenweg', 'Die Arbeit F_1 · s_1 bleibt ohne Reibung gleich. Wird die Kraft grösser, wird der Weg kürzer.'],
        ['gleiche Kraft, halber Kettenweg', 'Damit hättest du Arbeit gespart. Das geht nie (goldene Regel).'],
      ]),
    ];
  },
  fehler: (p) => {
    const x = w57(p);
    return [
      { ask: 0, v: 2 * x.F1, msg: 'Die lose Rolle fehlt: An der Kettennuss zieht nur F_2 : 2.' },
      { ask: 0, v: (p.F2 * 1000 * p.d1) / (2 * p.d2 * p.z2), msg: 'Durchmesser vertauscht. Du ziehst am grossen Haspelrad, die Last hängt an der kleinen Kettennuss.' },
      { ask: 0, v: x.F1 / 1000, msg: 'Das sind kN. Gefragt ist N.' },
      { ask: 1, v: x.s1 / 2, msg: 'Die lose Rolle verdoppelt den Weg: An der Kettennuss läuft 2 · h durch.' },
      { ask: 1, v: x.s1 * 100, msg: 'Das sind cm. Gefragt ist m.' },
      { ask: 1, v: 2 * p.h, msg: 'So viel läuft an der Kettennuss durch. Danach kommen noch der Schneckentrieb und das grosse Haspelrad.' },
    ];
  },
  tipps: () => [
    'Kraftfluss von unten: Last → lose Rolle (halb) → Kettennuss → Schneckenrad → Schnecke → Haspelrad → Hand.',
    'F_1 = F_2 · d_2 · z_1 : (2 · d_1 · z_2) mit z_1 = 1.',
    'Goldene Regel ohne Reibung: F_1 · s_1 = F_2 · h.',
  ],
  loesung: (p) => {
    const x = w57(p);
    return [
      `Formel ohne Zahlen: ${eq(f('F_1') + ' = ' + f('F_2') + ' · d_2 · z_1 : (2 · d_1 · z_2)')} und ${eq(l('s_1') + ' = ' + f('F_2') + ' · ' + l('h') + ' : ' + f('F_1'))}`,
      `a) ${eq(f('F_1') + ' = ' + fmt(p.F2 * 1000, 0) + ' N · ' + p.d2 + ' mm · 1 : (2 · ' + p.d1 + ' mm · ' + p.z2 + ') = ' + f(fmt(x.F1, 0) + ' N'))}`,
      `b) ${eq(l('s_1') + ' = ' + fmt(p.F2 * 1000, 0) + ' N · ' + fmt(p.h, 2) + ' m : ' + fmt(x.F1, 1) + ' N = ' + l(fmt(x.s1, 1) + ' m'))}. Die Kraft ist ${fmt(x.n, 1)}-mal kleiner, der Weg ${fmt(x.n, 1)}-mal länger.`,
      'c) <b>Der Schneckentrieb</b>. Er ist hier selbsthemmend: Das Schneckenrad kann die Schnecke nicht zurückdrehen.',
      `d) ${eq('z_1 = 2')}: <b>doppelte Kraft (${fmt(2 * x.F1, 0)} N), halber Kettenweg (${fmt(x.s1 / 2, 1)} m)</b>. Die Arbeit bleibt gleich.`,
    ];
  },
  loesungsbild: (p) => schraubenflaschenzug({ F1: 'F_1', F2: 'F_2', d1: `d_1 = ${p.d1}`, d2: `d_2 = ${p.d2}`, z1: 'z_1 = 1', z2: `z_2 = ${p.z2}` }),
});

export const ARBEITSBUCH: Task[] = sauber([M53, M54, M55, M56, M57]);
