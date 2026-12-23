// Abwechslung Runde 2 (22.12.2026): Getriebe aus dem Text skizzieren, Messprotokoll, Schnittdaten aus dem Tabellenbuch, Zeigerwerk, Handwinde.
// Tabellenbuch Metall S. 345 (Richtwerte Bohren, HSS beschichtet, fettgedruckter Startwert), S. 269 (Übersetzungen).
import { task, type Task } from '../../../core/types';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';

const rpm = (n: number, d?: number) => fmt(n, d) + ' /min';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- u55: Getriebe aus dem Text zeichnen ----------
type P55 = { z: [number, number, number, number, number]; n1: number; o: number[][] };
const i55 = ({ z }: P55) => (z[1] / z[0]) * (z[4] / z[2]);
const U55: Task = task<P55>({
  id: 'u55', karte: 'mehrstufig', stufe: 2, familie: 'kette', title: 'Getriebeschema aus dem Text zeichnen', src: 'Kreativ · Text und eigene Skizze',
  gen: erst<P55>({ z: [18, 54, 20, 25, 60], n1: 1400, o: ord(2) }, () => {
    const [a, b, c, d] = pick([[18, 54, 20, 60], [20, 60, 24, 60], [16, 64, 20, 50], [20, 50, 18, 72]]);
    return { z: [a, b, c, pick([24, 25, 28]), d], n1: pick([950, 1400, 1440]), o: ord(2) };
  }),
  text: ({ z, n1 }) => `Alle Wellen in diesem Getriebe liegen parallel. Der Motor dreht mit ${v(`n_1 = ${rpm(n1)}`)}. Auf der Motorwelle sitzt das Ritzel mit ${z[0]} Zähnen. Es kämmt mit einem Rad mit ${z[1]} Zähnen auf der zweiten Welle. Auf dieser zweiten Welle ist auch ein Rad mit ${z[2]} Zähnen befestigt. Dieses kämmt mit einem Zwischenrad mit ${z[3]} Zähnen. Das Zwischenrad ist allein auf seiner Welle. Es treibt das letzte Rad mit ${z[4]} Zähnen auf der Abtriebswelle. Mach zuerst eine Skizze von der Seite: Wellen als Striche, Räder als Rechtecke. a) Wie viele Wellen hat das Getriebe, die Motorwelle mitgezählt? b) Wie gross ist die Gesamtübersetzung? c) Mit welcher Drehzahl dreht der Abtrieb? d) Du schaust immer vom Motor her. Wie dreht die Abtriebswelle?`,
  asks: (p) => [
    { k: 'a) Anzahl Wellen', unit: '', v: 4, exakt: true },
    { k: 'b) i_ges', unit: '', v: i55(p) },
    { k: 'c) n Abtrieb', unit: '1/min', v: p.n1 / i55(p) },
    W('d) Die Abtriebswelle dreht', p.o[0], 'gegen den Drehsinn des Motors', [['im Drehsinn des Motors', 'Zähle die Eingriffe: Es sind drei. Bei jedem Eingriff kehrt der Drehsinn. Ungerade heisst entgegengesetzt.']]),
  ],
  fehler: (p) => {
    const { z } = p;
    return [
      { ask: 0, v: 5, msg: 'Es gibt fünf Räder. Zwei davon sitzen aber auf derselben Welle.' },
      { ask: 0, v: 3, msg: 'Das Zwischenrad hat auch eine eigene Welle.' },
      { ask: 1, v: z[1] / z[0] + z[4] / z[2], msg: 'Übersetzungen werden multipliziert, nicht addiert.' },
      { ask: 1, v: (z[1] / z[0]) * (z[3] / z[2]), msg: 'Du hast beim Zwischenrad aufgehört. Es fehlt noch das letzte Rad.' },
      { ask: 2, v: p.n1 * i55(p), msg: 'Es geht ins Langsame: durch i teilen.' },
    ];
  },
  tipps: () => [
    'Zeichne jede Welle als waagrechten Strich. Zwei Räder «auf derselben Welle» kommen auf denselben Strich.',
    'Das Zwischenrad steht einmal oben und einmal unten im Bruch. Es kürzt sich weg.',
    'Drehsinn: Anzahl Eingriffe zählen. Gerade Zahl = gleicher Drehsinn, ungerade Zahl = entgegengesetzt.',
  ],
  loesung: (p) => {
    const { z } = p, i1 = z[1] / z[0], i2 = z[4] / z[2];
    return [
      `Formel ohne Zahlen: ${eq('i_ges = (z_2 : z_1) · (z_4 : z_3)')} und ${eq(v('n_ab') + ' = ' + v('n_1') + ' : i_ges')}`,
      'a) Motorwelle, zweite Welle, Welle vom Zwischenrad, Abtriebswelle: <b>4 Wellen</b> mit 5 Rädern.',
      `b) ${eq(`i_1 = ${z[1]} : ${z[0]} = ${fmt(i1)}`)}. ${eq(`i_2 = (${z[3]} : ${z[2]}) · (${z[4]} : ${z[3]}) = ${z[4]} : ${z[2]} = ${fmt(i2)}`)}. Das Zwischenrad kürzt sich weg.`,
      `${eq(`i_ges = ${fmt(i1)} · ${fmt(i2)} = <b>${fmt(i1 * i2)}</b>`)}`,
      `c) ${eq(`n_ab = ${rpm(p.n1)} : ${fmt(i1 * i2)} = ${v(`<b>${rpm(p.n1 / (i1 * i2))}</b>`)}`)}`,
      'd) Drei Eingriffe, also dreht der Drehsinn dreimal um. Am Schluss: <b>gegen den Drehsinn des Motors</b>. Ohne Zwischenrad wäre er gleich.',
    ];
  },
  loesungsbild: (p) => A.zwischenradSchema(p.z, `n_1 = ${rpm(p.n1)}`, `n_ab = ${rpm(p.n1 / i55(p))}`),
});

// ---------- u56: Messprotokoll vom Prüfstand ----------
const ETA = [0.82, 0.9, 0.94, 0.95], MOT = [5, 10, 20, 30];
type P56 = { i: number; n: number[]; x: number };
const zeilen56 = (p: P56) => MOT.map((M1, j) => {
  const M2 = +(M1 * p.i * (j === p.x ? 1.05 : ETA[j])).toFixed(1), n1 = p.n[j], n2 = n1 / p.i;
  return { M1, M2, n1, n2, eta: (M2 * n2) / (M1 * n1) };
});
const best = (p: P56) => (p.x === 3 ? 2 : 3);
const verlust = (p: P56) => { const z = zeilen56(p)[best(p)]; return ((2 * Math.PI) / 60) * (z.M1 * z.n1 - z.M2 * z.n2); };
const U56: Task = task<P56>({
  id: 'u56', karte: 'moment', stufe: 3, familie: 'fehler', title: 'Messprotokoll vom Getriebeprüfstand', src: 'Kreativ · Tabelle prüfen und auswerten',
  gen: erst<P56>({ i: 4, n: [1448, 1440, 1420, 1400], x: 1 }, () => {
    const i = pick([2.5, 4, 5]);
    return { i, n: i === 4 ? [1448, 1440, 1420, 1400] : [1450, 1440, 1420, 1400], x: pick([0, 1, 2, 3]) };
  }),
  text: (p) => 'Ein Zahnradgetriebe läuft auf dem Prüfstand. Du bremst den Abtrieb immer stärker. Am Antrieb (1) und am Abtrieb (2) misst du Drehzahl und Drehmoment.' +
    tab(['Nr.', 'n_1<br>in 1/min', 'M_1<br>in Nm', 'n_2<br>in 1/min', 'M_2<br>in Nm'], zeilen56(p).map((z, j) => [String(j + 1), fmt(z.n1), fmt(z.M1), fmt(z.n2, 1), fmt(z.M2, 1)])) +
    'a) Wie gross ist die Übersetzung i? b) In einer Zeile hat sich jemand verschrieben: M_2 kann dort nicht stimmen. Welche Messung ist es? c) Lass diese Zeile weg. Wie gross ist der höchste Wirkungsgrad? d) Wie viel Leistung geht bei dieser besten Messung im Getriebe verloren?',
  asks: (p) => {
    const z = zeilen56(p);
    return [
      { k: 'a) i', unit: '', v: p.i, d: 1 },
      {
        kind: 'choice', k: 'b) Falsch ist', opts: z.map((_, j) => `Messung ${j + 1}`), a: p.x,
        why: z.map((q, j) => (j === p.x ? undefined : `Hier ist M_2 = ${fmt(q.M2, 1)} Nm kleiner als M_1 · i = ${fmt(q.M1 * p.i)} Nm. Das ist möglich: η = ${fmt(q.eta, 2)}.`)),
      },
      { k: 'c) η höchstens', unit: '', v: z[best(p)].eta, d: 3, tol: 0.008 },
      { k: 'd) P_V', unit: 'W', v: verlust(p), d: 0, tol: 0.03 },
    ];
  },
  fehler: (p) => {
    const z = zeilen56(p)[best(p)];
    return [
      { ask: 0, v: 1 / p.i, msg: 'Umgekehrt: i = n_1 : n_2.' },
      { ask: 2, v: zeilen56(p)[p.x].eta, msg: 'Diese Zeile ist falsch. Ein Wirkungsgrad über 1 ist nicht möglich.' },
      { ask: 2, v: z.M2 / z.M1, msg: 'Das ist nur das Verhältnis der Momente. Teile noch durch i.' },
      { ask: 3, v: ((2 * Math.PI) / 60) * z.M2 * z.n2, msg: 'Das ist die Leistung am Abtrieb. Gefragt ist der Unterschied P_1 − P_2.' },
      { ask: 3, v: 2 * Math.PI * (z.M1 * z.n1 - z.M2 * z.n2), msg: 'Die Drehzahl muss in 1/s eingesetzt werden: durch 60 teilen.' },
    ];
  },
  tipps: () => [
    'i kommt aus den Drehzahlen: n_1 : n_2. Das stimmt in jeder Zeile.',
    'Ohne Verlust wäre M_2 = M_1 · i. Mehr ist nie möglich.',
    'η = M_2 : (M_1 · i). Verlust: P_V = P_1 − P_2 mit P = M · 2 · π · n.',
  ],
  loesung: (p) => {
    const Z = zeilen56(p), z = Z[best(p)], P1 = ((2 * Math.PI) / 60) * z.M1 * z.n1;
    return [
      `Formel ohne Zahlen: ${eq('η = ' + m('M_2') + ' : (' + m('M_1') + ' · i)')} und ${eq(v('P_V') + ' = ' + v('P_1') + ' − ' + v('P_2'))}`,
      `a) ${eq(`i = n_1 : n_2 = ${rpm(Z[0].n1)} : ${rpm(Z[0].n2, 1)} = <b>${fmt(p.i)}</b>`)}`,
      tab(['Nr.', 'M_1 · i<br>in Nm', 'M_2<br>in Nm', 'η'], Z.map((q, j) => [String(j + 1), fmt(q.M1 * p.i), fmt(q.M2, 1), j === p.x ? `<b>${fmt(q.eta, 2)} geht nicht</b>` : fmt(q.eta, 2)])),
      `b) <b>Messung ${p.x + 1}</b>: M_2 ist grösser als M_1 · i. Der Wirkungsgrad wäre über 1. Ein Getriebe macht aber keine Leistung.`,
      `c) Höchster Wert: ${eq(`η = ${fmt(z.M2, 1)} Nm : (${z.M1} Nm · ${fmt(p.i)}) = <b>${fmt(z.eta, 2)}</b>`)} (Messung ${best(p) + 1})`,
      `d) ${eq(`P_1 = M_1 · 2 · π · n_1 = ${z.M1} Nm · 2 · π · ${z.n1} : 60 s = ${fmt(P1, 0)} W`)}`,
      `${eq(`P_2 = M_2 · 2 · π · n_2 = ${fmt(P1 - verlust(p), 0)} W`)}, also ${eq(`P_V = ${fmt(P1, 0)} W − ${fmt(P1 - verlust(p), 0)} W = ${v(`<b>${fmt(verlust(p), 0)} W</b>`)}`)}`,
      'Du siehst auch: Bei kleiner Last ist der Wirkungsgrad schlecht. Lager, Dichtungen und Öl bremsen immer etwa gleich viel.',
    ];
  },
});

// ---------- u57: Bohrspindel, Schnittgeschwindigkeit aus dem Tabellenbuch ----------
const WS57 = [
  { t: 'Baustahl mit R_m = 420 N/mm²', vc: 50, falsch: 37 },
  { t: 'Baustahl mit R_m = 550 N/mm²', vc: 37, falsch: 50 },
  { t: 'unlegierten Vergütungsstahl mit R_m = 700 N/mm²', vc: 27, falsch: 37 },
];
type P57 = { w: number; d: number; n1: number; z1: number };
const r57 = (p: P57) => { const n = (WS57[p.w].vc * 1000) / (Math.PI * p.d), i = p.n1 / n; return { n, i, zr: p.z1 * i, z2: Math.ceil(p.z1 * i) }; };
const ok57 = (p: P57) => { const r = r57(p), t = r.zr % 1; return r.i > 1.5 && r.i < 4.5 && t > 0.2 && t < 0.8; };
const U57: Task = task<P57>({
  id: 'u57', karte: 'einstufig', stufe: 3, familie: 'kette', title: 'Bohrspindel: Von v_c zum Zahnrad', src: 'Tabellenbuch Metall S. 345, Richtwerte Bohren · eigene Werte',
  gen: erst<P57>({ w: 0, d: 16, n1: 2800, z1: 18 }, () => {
    for (let k = 0; k < 200; k++) { const p = { w: pick([0, 1, 2]), d: pick([8, 10, 12, 16]), n1: pick([1400, 2800]), z1: pick([17, 18, 20, 22]) }; if (ok57(p)) return p; }
    return { w: 0, d: 16, n1: 2800, z1: 18 };
  }),
  text: (p) => `Eine kleine Bohreinheit hat einen Motor mit ${v(`n_1 = ${rpm(p.n1)}`)}. Ein Radpaar treibt die Bohrspindel. Das Rad auf dem Motor hat ${p.z1} Zähne. Du bohrst Löcher mit ${l(`d = ${p.d} mm`)} in ${WS57[p.w].t}. Der Spiralbohrer ist aus HSS und beschichtet. Eine Schnittgeschwindigkeit steht hier nicht. Such sie im Tabellenbuch: «Schnittdaten beim Bohren», Richtwerte für Spiralbohrer. Nimm den Startwert (fett gedruckt). a) v_c aus dem Tabellenbuch? b) Welche Drehzahl braucht die Spindel? c) Welche Übersetzung wäre dafür genau richtig? d) Wie viele Zähne bekommt das Rad auf der Spindel? v_c darf nicht über den Startwert steigen.`,
  asks: (p) => {
    const r = r57(p);
    return [
      { k: 'a) v_c', unit: 'm/min', v: WS57[p.w].vc, exakt: true, d: 0 },
      { k: 'b) n_2', unit: '1/min', v: r.n, d: 0 },
      { k: 'c) i', unit: '', v: r.i, d: 2 },
      { k: 'd) z_2', unit: '', v: r.z2, exakt: true, tol: 0.001 },
    ];
  },
  fehler: (p) => {
    const r = r57(p), q = WS57[p.w];
    return [
      { ask: 0, v: q.falsch, msg: 'Falsche Zeile. Prüfe die Werkstoffgruppe und die Zugfestigkeit R_m.' },
      { ask: 1, v: q.vc / (Math.PI * p.d), msg: 'v_c ist in m/min, d in mm. Rechne v_c in mm/min um (mal 1000).' },
      { ask: 1, v: (q.vc * 1000) / (2 * Math.PI * p.d), msg: 'Der Umfang ist π · d, nicht 2 · π · d.' },
      { ask: 2, v: 1 / r.i, msg: 'Umgekehrt: i = n_1 : n_2.' },
      { ask: 3, v: r.z2 - 1, msg: 'Mit einem Zahn weniger dreht die Spindel zu schnell. Hier aufrunden.' },
    ];
  },
  tipps: () => [
    'Zuerst die Werkstoffgruppe suchen, dann die Zeile mit der passenden Zugfestigkeit, dann die Spalte HSS beschichtet.',
    'n = v_c : (π · d). Achte auf m und mm.',
    'Mehr Zähne auf der Spindel heisst: Die Spindel dreht langsamer. Also aufrunden.',
  ],
  loesung: (p) => {
    const r = r57(p), vc = WS57[p.w].vc, n2 = (p.n1 * p.z1) / r.z2;
    return [
      `Formel ohne Zahlen: ${eq(v('n_2') + ' = ' + v('v_c') + ' : (π · ' + l('d') + ')')}, ${eq('i = ' + v('n_1') + ' : ' + v('n_2'))} und ${eq('z_2 = z_1 · i')}`,
      `a) TB S. 345, ${WS57[p.w].t}, HSS beschichtet, Startwert: ${eq(v(`<b>v_c = ${vc} m/min</b>`))}`,
      `b) ${eq(`n_2 = ${fmt(vc * 1000)} mm/min : (π · ${p.d} mm) = ${v(`<b>${rpm(r.n, 0)}</b>`)}`)}`,
      `c) ${eq(`i = ${rpm(p.n1)} : ${rpm(r.n, 0)} = <b>${fmt(r.i, 2)}</b>`)}`,
      `d) ${eq(`z_2 = ${p.z1} · ${fmt(r.i, 2)} = ${fmt(r.zr, 1)}`)}, aufgerundet <b>${r.z2} Zähne</b>`,
      `Kontrolle: Mit ${r.z2} Zähnen ist ${eq(`n_2 = ${rpm(n2, 0)}`)} und ${eq(`v_c = π · d · n_2 = ${fmt((Math.PI * p.d * n2) / 1000, 1)} m/min`)}. Das liegt knapp unter dem Startwert.`,
    ];
  },
  loesungsbild: (p) => { const r = r57(p); return B.reihe({ zs: [p.z1, r.z2], cw: true, unten: [rpm(p.n1), `≈ ${rpm((p.n1 * p.z1) / r.z2, 0)}`] }); },
});

// ---------- u58: Zeigerwerk ----------
type P58 = { z: [number, number, number, number]; o: number[][] };
const U58: Task = task<P58>({
  id: 'u58', karte: 'mehrstufig', stufe: 3, familie: 'umgekehrt', title: 'Zeigerwerk: Vom Minutenzeiger zum Stundenzeiger', src: 'Kreativ · Text und eigene Skizze',
  gen: erst<P58>({ z: [15, 45, 12, 48], o: ord(2) }, () => ({ z: pick([[15, 45, 12, 48], [10, 30, 8, 32], [20, 60, 16, 64]]), o: ord(2) })),
  text: ({ z }) => `In einer Wanduhr treibt die Minutenwelle den Stundenzeiger. Auf der Minutenwelle sitzt ein Rad mit ${z[0]} Zähnen. Es kämmt mit einem Rad mit ${z[1]} Zähnen auf einer kurzen Nebenwelle. Fest daneben, auf derselben Nebenwelle, sitzt ein kleines Rad mit ${z[2]} Zähnen. Es treibt das Stundenrad. Das Stundenrad sitzt auf einem Rohr. Das Rohr steckt drehbar auf der Minutenwelle. Beide Zeiger drehen also um dieselbe Achse. Alle Räder haben den gleichen Modul. Mach zuerst eine Skizze von der Seite. a) Welche Übersetzung braucht es vom Minutenzeiger zum Stundenzeiger? Die Zahl steht nicht im Text, überleg es dir an einer Uhr. b) Wie gross muss die zweite Stufe i_2 sein? c) Wie viele Zähne hat das Stundenrad? d) Wie dreht der Stundenzeiger gegenüber dem Minutenzeiger?`,
  asks: ({ z, o }) => [
    { k: 'a) i_ges', unit: '', v: 12, exakt: true },
    { k: 'b) i_2', unit: '', v: 12 / (z[1] / z[0]), exakt: true },
    { k: 'c) z Stundenrad', unit: '', v: z[3], exakt: true },
    W('d) Er dreht', o[0], 'im gleichen Drehsinn', [['im entgegengesetzten Drehsinn', 'Es sind zwei Eingriffe. Der Drehsinn kehrt zweimal um, also ist er wieder gleich.']]),
  ],
  fehler: ({ z }) => [
    { ask: 0, v: 60, msg: '60 ist das Verhältnis von Sekunde zu Minute. Wie oft dreht der Minutenzeiger, bis der Stundenzeiger einmal rundum ist?' },
    { ask: 0, v: 24, msg: 'Der Stundenzeiger geht an einem Tag zweimal rundum. Rechne mit einer Runde.' },
    { ask: 1, v: 12 - z[1] / z[0], msg: 'Stufen werden multipliziert. Also teilen, nicht abziehen.' },
    { ask: 2, v: 12 * z[2], msg: 'Das wäre die ganze Übersetzung in einer Stufe. Nimm nur i_2.' },
  ],
  tipps: () => [
    'Der Stundenzeiger braucht 12 Stunden für eine Runde. Wie viele Runden macht der Minutenzeiger in dieser Zeit?',
    'i_2 = i_ges : i_1',
    'Zur Kontrolle: Beide Radpaare haben den gleichen Achsabstand. Also ist z_1 + z_2 = z_3 + z_4.',
  ],
  loesung: ({ z }) => [
    `Formel ohne Zahlen: ${eq('i_ges = i_1 · i_2')} und ${eq('z_4 = z_3 · i_2')}`,
    'a) In 12 Stunden macht der Minutenzeiger 12 Runden und der Stundenzeiger eine Runde: <b>i_ges = 12</b>.',
    `b) ${eq(`i_1 = z_2 : z_1 = ${z[1]} : ${z[0]} = ${fmt(z[1] / z[0])}`)}, also ${eq(`i_2 = i_ges : i_1 = 12 : ${fmt(z[1] / z[0])} = <b>${fmt((12 * z[0]) / z[1])}</b>`)}`,
    `c) ${eq(`z_4 = ${z[2]} · ${fmt((12 * z[0]) / z[1])} = <b>${z[3]}</b>`)}`,
    `Kontrolle Achsabstand: ${eq(`z_1 + z_2 = ${z[0]} + ${z[1]} = ${z[0] + z[1]}`)} und ${eq(`z_3 + z_4 = ${z[2]} + ${z[3]} = ${z[2] + z[3]}`)}. Gleiche Summe und gleicher Modul: Beide Paare passen zwischen dieselben zwei Achsen.`,
    'd) Zwei Eingriffe, also <b>gleicher Drehsinn</b>. Mit nur einer Stufe würde der Stundenzeiger rückwärts laufen.',
  ],
  loesungsbild: ({ z }) => A.zeigerwerk(z),
});

// ---------- u59: Handwinde ----------
type P59 = { mL: number; D: number; z: [number, number]; r: number; s: number; o: number[][] };
const r59 = (p: P59) => {
  const FG = p.mL * 9.81, M2 = (FG * p.D) / 2000, i = p.z[1] / p.z[0], M1 = M2 / (i * 0.9), FH = M1 / (p.r / 1000), u = ((p.s * 1000) / (Math.PI * p.D)) * i;
  return { FG, M2, i, M1, FH, u };
};
const FMAX = 150;
const U59: Task = task<P59>({
  id: 'u59', karte: 'moment', stufe: 3, familie: 'umgekehrt', title: 'Handwinde: Reicht die Kraft am Griff?', src: 'Kreativ · Text und eigene Skizze',
  gen: erst<P59>({ mL: 300, D: 120, z: [12, 60], r: 300, s: 2, o: ord(2) }, () => {
    for (let k = 0; k < 200; k++) {
      const p: P59 = { mL: pick([200, 250, 300, 350, 400]), D: pick([100, 120, 140]), z: pick([[12, 60], [14, 56], [15, 60]]), r: pick([250, 300, 350]), s: pick([1.5, 2, 3]), o: ord(2) };
      const F = r59(p).FH;
      if (F > 90 && F < 230 && Math.abs(F - FMAX) > 12) return p;
    }
    return { mL: 300, D: 120, z: [12, 60], r: 300, s: 2, o: ord(2) };
  }),
  text: (p) => `Mit einer Handwinde ziehst du eine Kiste senkrecht hoch. Die Kiste hat ${p.mL} kg und ist 0,8 m breit. Das Seil liegt in einer Lage auf der Trommel. Die Seilmitte läuft auf dem Durchmesser ${l(`D = ${p.D} mm`)}. Auf der Trommelwelle sitzt ein Rad mit ${p.z[1]} Zähnen. Das Ritzel auf der Kurbelwelle hat ${p.z[0]} Zähne. Der Griff ist ${l(`${p.r} mm`)} von der Kurbelwelle weg. Der Wirkungsgrad der ganzen Winde ist η = 0,9. Rechne mit g = 9,81 m/s². Mach zuerst eine Skizze. a) Welches Drehmoment braucht die Trommel? b) Welche Kraft brauchst du am Griff? c) Du drückst höchstens mit ${f(`${FMAX} N`)}. Reicht das? d) Wie viele Kurbelumdrehungen braucht es für ${l(`${fmt(p.s)} m`)} Hub?`,
  asks: (p) => {
    const r = r59(p), ja = r.FH < FMAX;
    return [
      { k: 'a) M_2', unit: 'Nm', v: r.M2 },
      { k: 'b) F_H', unit: 'N', v: r.FH },
      W('c) Deine Kraft', p.o[0], ja ? 'reicht zum Heben' : 'reicht nicht zum Heben', [[ja ? 'reicht nicht zum Heben' : 'reicht zum Heben', `Vergleiche b) mit ${FMAX} N.`]]),
      { k: 'd) Kurbelumdrehungen', unit: '', v: r.u, d: 1, tol: 0.02 },
    ];
  },
  fehler: (p) => {
    const r = r59(p);
    return [
      { ask: 0, v: r.M2 * 2, msg: 'Der Hebelarm ist der halbe Trommeldurchmesser.' },
      { ask: 1, v: r.FH * 0.81, msg: 'Falsche Richtung mit η: Wegen der Reibung brauchst du mehr Kraft, nicht weniger. Teile durch η.' },
      { ask: 1, v: r.FH * r.i * r.i, msg: 'Du gehst rückwärts von der Trommel zur Kurbel: Das Moment wird kleiner, also durch i teilen.' },
      { ask: 3, v: r.u / r.i, msg: 'So oft dreht die Trommel. Die Kurbel dreht i mal so oft.' },
    ];
  },
  tipps: () => [
    'Fang bei der Kiste an: Gewichtskraft, dann Moment an der Trommel. Die Breite der Kiste brauchst du nicht.',
    'M_1 = M_2 : (i · η), dann F_H = M_1 : r.',
    'Pro Trommelumdrehung wickelt sich π · D auf. Die Kurbel dreht i mal so oft wie die Trommel.',
  ],
  loesung: (p) => {
    const r = r59(p);
    return [
      `Formel ohne Zahlen: ${eq(m('M_2') + ' = ' + f('F_G') + ' · ' + l('D') + ' : 2')}, ${eq(m('M_1') + ' = ' + m('M_2') + ' : (i · η)')} und ${eq(f('F_H') + ' = ' + m('M_1') + ' : ' + l('r'))}`,
      `a) ${eq(`F_G = ${p.mL} kg · 9,81 m/s² = ${f(`${fmt(r.FG, 0)} N`)}`)}, ${eq(`M_2 = ${fmt(r.FG, 0)} N · ${fmt(p.D / 2000, 3)} m = ${m(`<b>${fmt(r.M2)} Nm</b>`)}`)}`,
      `b) ${eq(`i = ${p.z[1]} : ${p.z[0]} = ${fmt(r.i)}`)}, ${eq(`M_1 = ${fmt(r.M2)} Nm : (${fmt(r.i)} · 0,9) = ${m(`${fmt(r.M1)} Nm`)}`)}`,
      `${eq(`F_H = ${fmt(r.M1)} Nm : ${fmt(p.r / 1000)} m = ${f(`<b>${fmt(r.FH, 0)} N</b>`)}`)}`,
      `c) ${fmt(r.FH, 0)} N ${r.FH < FMAX ? 'sind weniger' : 'sind mehr'} als ${FMAX} N. Deine Kraft <b>${r.FH < FMAX ? 'reicht' : 'reicht nicht'}</b>.`,
      `d) Trommel: ${eq(`${fmt(p.s * 1000)} mm : (π · ${p.D} mm) = ${fmt(r.u / r.i)}`)} Umdrehungen. Kurbel: ${eq(`${fmt(r.u / r.i)} · ${fmt(r.i)} = <b>${fmt(r.u, 1)}</b>`)} Umdrehungen.`,
      'Warnung: Eine echte Winde braucht eine Sperre oder Bremse. Sonst schlägt die Kurbel zurück, wenn du loslässt.',
    ];
  },
  loesungsbild: (p) => B.schema({ stufen: [p.z], an: `M_1 = ${fmt(r59(p).M1)} Nm`, trommel: `D ${p.D}` }),
});

export const ABWECHSLUNG: Task[] = sauber([U55, U56, U57, U58, U59]);
