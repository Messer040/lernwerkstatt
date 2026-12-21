// Lernkarte «Rad dreht durch, Lamellenkupplung» (Niveau-Check N8, 21.12.2026).
// Basis: Tabellenbuch Metall S. 38 (F_R = μ · F_N, M_R = F_R · r, Reibungszahlen), F = m · a (TB S. 30–34), g = 9,81 m/s².
// Aufgabenlogik nach Arbeitsbuch Physik 2018, Abschnitt 2.4 (S. 41/7 Mehrscheibenkupplung, 41/8 Antriebsrad).
// Das AP-Lösungsbuch rechnet 41/7c mit dem Durchmesser als Hebelarm (48 statt 24 N·m): Grundlage für rd2 «Fehler finden».
// Reibungszahlen: aus TB S. 38, wenn die Paarung dort steht (Gummi/Gusseisen, Stahl/Stahl). Reifen/Strasse und
// Lamellen im Öl stehen nicht im TB: Wert steht in der Aufgabe (Buchwert). Eigene Situationen und Werte.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { buch, ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';

const g = 9.81;
const AP = 'nach Arbeitsbuch Physik ';

// ---------- rd1: Lamellenkupplung, Bild mit Werten (41/7) ----------
type L1 = { FN: number; n: number; d: number; mu: number };
const RD1: Task = task({
  id: 'rd1', karte: 'durchdrehen', stufe: 2, familie: 'kette', title: 'Lamellenkupplung: Reibflächen zählen, Reibmoment', src: `${AP}41/7`,
  gen: buch<L1>({ FN: 600, n: 4, d: 125, mu: 0.08 }, () => ({ FN: pick([400, 500, 600, 800, 1000]), n: pick([3, 4, 5]), d: pick([80, 100, 125, 150]), mu: pick([0.06, 0.08, 0.1]) })),
  draw: (p) => B.lamellen({ n: p.n, FN: `F_N = ${p.FN} N`, d: `ø${p.d}`, mu: `μ = ${fmt(p.mu, 2)} (im Öl)` }),
  text: (p) => `Eine Lamellenkupplung bremst die Spindel einer Werkzeugmaschine ruckfrei ab. Die Feder drückt mit F_N = ${p.FN} N auf das Paket. Es hat ${p.n} Innenlamellen mit Belag, jede reibt auf beiden Seiten. Mittlerer Reibdurchmesser d_m = ${p.d} mm. Die Lamellen laufen in Öl, μ = ${fmt(p.mu, 2)} (Wert aus der Aufgabe; TB S. 38, Stahl/Stahl geschmiert, gibt 0,10 … 0,05). a) Reibkraft an einer Reibfläche? b) Anzahl Reibflächen? c) Gesamte Reibkraft? d) Reibmoment M_R?`,
  asks: (p) => {
    const F1 = p.mu * p.FN, z = 2 * p.n;
    return [
      { k: 'a) F_R1', unit: 'N', v: F1 },
      { k: 'b) Reibflächen', unit: '', v: z, exakt: true },
      { k: 'c) F_R', unit: 'N', v: z * F1 },
      { k: 'd) M_R', unit: 'N·m', v: (z * F1 * p.d) / 2000 },
    ];
  },
  fehler: (p) => {
    const F1 = p.mu * p.FN, z = 2 * p.n;
    return [
      { ask: 1, v: p.n, msg: 'Jede Innenlamelle reibt auf beiden Seiten: 2 Reibflächen pro Lamelle.' },
      { ask: 2, v: p.n * F1, msg: 'Jede Innenlamelle hat 2 Reibflächen. Mit allen Flächen rechnen.' },
      { ask: 3, v: (z * F1 * p.d) / 1000, msg: 'Du hast den Durchmesser als Hebelarm genommen. Der Hebelarm ist der Radius d_m : 2.' },
      { ask: 3, v: (F1 * p.d) / 2000, msg: 'Das ist das Moment einer Reibfläche. Alle Flächen zählen.' },
    ];
  },
  tipps: () => [
    'Die Federkraft drückt auf jede Reibfläche gleich stark: F_R1 = μ · F_N.',
    'Reibflächen: Innenlamellen × 2. Dann F_R = Anzahl × F_R1.',
    'M_R = F_R · r mit r = d_m : 2 in m.',
  ],
  loesung: (p) => {
    const F1 = p.mu * p.FN, z = 2 * p.n, FR = z * F1, r = p.d / 2000;
    return [
      `Formel ohne Zahlen: ${eq(m('M_R') + ' = z · μ · ' + f('F_N') + ' · ' + l('d_m') + ' : 2')}`,
      `a) ${eq(f('F_R1') + ' = ' + fmt(p.mu, 2) + ' · ' + p.FN + ' N = ' + f(fmt(F1) + ' N'))}`,
      `b) ${eq('z = ' + p.n + ' · 2 = ' + z)} Reibflächen`,
      `c) ${eq(f('F_R') + ' = ' + z + ' · ' + fmt(F1) + ' N = ' + f(fmt(FR) + ' N'))}`,
      `d) ${eq(m('M_R') + ' = ' + fmt(FR) + ' N · ' + l(fmt(r, 4) + ' m') + ' = ' + m(fmt((FR * p.d) / 2000) + ' N·m'))}`,
      'Viele Lamellen geben ein grosses Moment bei kleinem Durchmesser. Darum baut die Lamellenkupplung schlank.',
    ];
  },
});

// ---------- rd2: Fehler finden, Lösungsweg mit Durchmesser statt Radius (ohne Bild) ----------
const RD2: Task = task({
  id: 'rd2', karte: 'durchdrehen', stufe: 2, familie: 'fehler', title: 'Fehler finden: Lösungsweg zur Lamellenkupplung', src: `${AP}41/7c (Fehler im Lösungsbuch)`,
  gen: buch<L1 & { o: number[][] }>({ FN: 600, n: 4, d: 125, mu: 0.08, o: ord(4, 3) }, () => ({ FN: pick([400, 500, 800]), n: pick([3, 5, 6]), d: pick([90, 110, 140, 160]), mu: pick([0.06, 0.1, 0.12]), o: ord(4, 3) })),
  text: (p) => {
    const F1 = p.mu * p.FN, z = 2 * p.n, FR = z * F1;
    return `Aufgabe: Lamellenkupplung im Öl, F_N = ${p.FN} N, ${p.n} Innenlamellen (je 2 Reibflächen), mittlerer Reibdurchmesser ${p.d} mm, μ = ${fmt(p.mu, 2)}. Gesucht ist das Reibmoment.<br>So steht es in einer Musterlösung:<br>Zeile 1: ${eq(f('F_R1') + ' = μ · ' + f('F_N') + ' = ' + fmt(p.mu, 2) + ' · ' + p.FN + ' N = ' + fmt(F1) + ' N')}<br>Zeile 2: ${eq(f('F_R') + ' = ' + z + ' · ' + f('F_R1') + ' = ' + z + ' · ' + fmt(F1) + ' N = ' + fmt(FR) + ' N')}<br>Zeile 3: ${eq(m('M') + ' = ' + f('F_R') + ' · r = ' + fmt(FR) + ' N · ' + fmt(p.d / 1000, 3) + ' m = ' + fmt((FR * p.d) / 1000) + ' N·m')}<br>Prüfe jede Zeile.`;
  },
  asks: (p) => {
    const FR = 2 * p.n * p.mu * p.FN;
    return [
      W('a) Wo steckt der Fehler?', p.o[0], 'Zeile 3', [
        ['Zeile 1', 'F_R1 = μ · F_N stimmt. Die Federkraft wirkt auf jede Reibfläche voll.'],
        ['Zeile 2', `${p.n} Innenlamellen × 2 Seiten = ${2 * p.n} Reibflächen. Das stimmt.`],
        ['Kein Fehler', `In Zeile 3 steht ${fmt(p.d / 1000, 3)} m. Das ist der Durchmesser, nicht der Radius.`],
      ]),
      { k: 'b) richtiges M_R', unit: 'N·m', v: (FR * p.d) / 2000 },
      W('c) Das falsche Resultat ist …', p.o[1], 'doppelt so gross', [
        ['halb so gross', 'Der Durchmesser ist doppelt so gross wie der Radius. Darum ist auch das falsche M doppelt so gross.'],
        ['viermal so gross', 'd steht nicht im Quadrat. d = 2 · r gibt den Faktor 2.'],
      ]),
    ];
  },
  fehler: (p) => {
    const FR = 2 * p.n * p.mu * p.FN;
    return [
      { ask: 1, v: (FR * p.d) / 1000, msg: 'Das ist der Wert aus Zeile 3. Der Hebelarm ist r = d : 2.' },
      { ask: 1, v: (p.mu * p.FN * p.d) / 2000, msg: 'Das ist nur eine Reibfläche. Zeile 2 war richtig.' },
    ];
  },
  tipps: () => [
    'Lies jede Zeile: Stimmt die Formel? Stimmen die eingesetzten Zahlen?',
    'M = F_R · r. Welche Länge steht in Zeile 3: r oder d?',
    'r = d : 2. Rechne Zeile 3 mit dem Radius neu.',
  ],
  loesung: (p) => {
    const FR = 2 * p.n * p.mu * p.FN, r = p.d / 2000;
    return [
      `a) Fehler in <b>Zeile 3</b>: Dort steht «r», eingesetzt ist aber der Durchmesser ${fmt(p.d / 1000, 3)} m.`,
      `b) ${l('r = ' + p.d + ' mm : 2 = ' + fmt(r, 4) + ' m')}, ${eq(m('M_R') + ' = ' + fmt(FR) + ' N · ' + fmt(r, 4) + ' m = ' + m(fmt((FR * p.d) / 2000) + ' N·m'))}`,
      'c) Mit dem Durchmesser wird das Moment <b>doppelt so gross</b>. So ein Fehler steht sogar in einem gedruckten Lösungsbuch. Darum immer prüfen: Hebelarm = Radius.',
    ];
  },
});

// ---------- rd3: umgekehrt, wie viele Innenlamellen? (ohne Bild) ----------
const RD3: Task = task({
  id: 'rd3', karte: 'durchdrehen', stufe: 3, familie: 'umgekehrt', title: 'Wie viele Lamellen braucht die Kupplung?', src: `${AP}41/7 (umgekehrt)`,
  gen: () => {
    for (;;) {
      const FN = pick([800, 1000, 1200, 1500]), mu = pick([0.08, 0.1]), d = pick([100, 120, 140]), M = pick([60, 80, 100, 120, 150]);
      const z = M / ((mu * FN * d) / 2000);
      if (z > 3 && z < 14 && z % 2 > 0.15 && z % 2 < 1.85) return { FN, mu, d, M };
    }
  },
  text: (p) => `Eine Lamellenkupplung im Öl soll ein Drehmoment von M = ${p.M} N·m übertragen, ohne zu rutschen. Die Federn drücken mit ${fmt(p.FN / 1000, 1)} kN auf das Paket. Mittlerer Reibdurchmesser ${p.d} mm, μ = ${fmt(p.mu, 2)}. Jede Innenlamelle hat 2 Reibflächen. a) Welches Moment überträgt eine Reibfläche? b) Wie viele Reibflächen braucht es rechnerisch? c) Wie viele Innenlamellen baust du ein?`,
  asks: (p) => {
    const M1 = (p.mu * p.FN * p.d) / 2000, z = p.M / M1;
    return [
      { k: 'a) M_R1', unit: 'N·m', v: M1 },
      { k: 'b) z', unit: '', v: z, d: 2 },
      { k: 'c) Innenlamellen', unit: '', v: Math.ceil(z / 2), exakt: true },
    ];
  },
  fehler: (p) => {
    const M1 = (p.mu * p.FN * p.d) / 2000, z = p.M / M1;
    return [
      { ask: 0, v: (p.mu * p.FN * p.d) / 1000, msg: 'Hebelarm ist der Radius d : 2, nicht d.' },
      { ask: 0, v: (p.mu * p.FN * p.d) / 2, msg: 'Der Radius muss in m stehen, sonst kommt N·mm heraus.' },
      { ask: 2, v: Math.floor(z / 2), msg: 'Abgerundet reicht das Moment nicht. Bei «mindestens» immer aufrunden.' },
      { ask: 2, v: Math.ceil(z), msg: 'Das sind Reibflächen. Jede Innenlamelle hat 2 davon: durch 2 teilen, dann aufrunden.' },
    ];
  },
  tipps: () => [
    'Zuerst eine Reibfläche: M_R1 = μ · F_N · r.',
    'Anzahl Reibflächen z = M : M_R1.',
    'Innenlamellen = z : 2, immer aufrunden (sonst rutscht die Kupplung).',
  ],
  loesung: (p) => {
    const M1 = (p.mu * p.FN * p.d) / 2000, z = p.M / M1;
    return [
      `Formel ohne Zahlen: ${eq('z = ' + m('M') + ' : (μ · ' + f('F_N') + ' · r)')}`,
      `a) ${eq(m('M_R1') + ' = ' + fmt(p.mu, 2) + ' · ' + p.FN + ' N · ' + l(fmt(p.d / 2000, 3) + ' m') + ' = ' + m(fmt(M1) + ' N·m'))}`,
      `b) ${eq('z = ' + p.M + ' N·m : ' + fmt(M1) + ' N·m = ' + fmt(z, 2))}`,
      `c) ${fmt(z, 2)} : 2 = ${fmt(z / 2, 2)} → aufrunden: <b>${Math.ceil(z / 2)} Innenlamellen</b> (${2 * Math.ceil(z / 2)} Reibflächen).`,
    ];
  },
});

// ---------- rd4: Reibradgetriebe, μ aus dem Tabellenbuch ----------
type P4 = { FN: number; d1: number; d2: number; o: number[][] };
const RD4: Task = task({
  id: 'rd4', karte: 'durchdrehen', stufe: 2, familie: 'rechnen', title: 'Reibradgetriebe: μ im Tabellenbuch holen', src: `${AP}41/6 (Friktionspresse), μ nach Tabellenbuch S. 38`,
  gen: (): P4 => ({ FN: pick([300, 400, 500, 600, 800]), d1: pick([80, 100, 120]), d2: pick([250, 320, 400]), o: ord(4) }),
  draw: (p) => B.reibrad({ FN: `F_N = ${p.FN} N`, d1: `ø${p.d1}`, d2: `ø${p.d2}`, paar: 'Gummi/Gusseisen, trocken' }),
  text: (p) => `Ein Reibrad mit Gummibelag (ø${p.d1} mm) treibt eine Scheibe aus Gusseisen (ø${p.d2} mm) an. Es wird mit F_N = ${p.FN} N angedrückt. Die Flächen sind trocken. Das Reibrad soll nicht rutschen. a) Welche Reibungszahl nimmst du aus dem Tabellenbuch? b) Grösste Umfangskraft F_R? c) Grösstes Drehmoment am Reibrad? d) Drehmoment an der grossen Scheibe?`,
  asks: (p) => {
    const FR = 0.5 * p.FN;
    return [
      W('a) μ', p.o[0], '0,50', [
        ['0,45', '0,45 gilt für Gleiten. Das Reibrad soll nicht rutschen, also haften.'],
        ['0,60', '0,60 steht bei Stahl/Reibbelag (Haften). Gesucht ist Gummi/Gusseisen.'],
        ['0,55', '0,55 steht bei Stahl/Reibbelag (Gleiten). Gesucht ist Gummi/Gusseisen, Haften.'],
      ]),
      { k: 'b) F_R', unit: 'N', v: FR },
      { k: 'c) M_1', unit: 'N·m', v: (FR * p.d1) / 2000 },
      { k: 'd) M_2', unit: 'N·m', v: (FR * p.d2) / 2000 },
    ];
  },
  fehler: (p) => {
    const FR = 0.5 * p.FN;
    return [
      { ask: 1, v: 0.45 * p.FN, msg: '0,45 ist die Gleitreibungszahl. Solange nichts rutscht, gilt Haften: μ = 0,50.' },
      { ask: 2, v: (FR * p.d1) / 1000, msg: 'Hebelarm ist der Radius d : 2.' },
      { ask: 3, v: (FR * p.d1) / 2000, msg: 'An der grossen Scheibe wirkt dieselbe Kraft, aber am grossen Radius.' },
    ];
  },
  tipps: () => [
    'TB S. 38, Zeile Gummi/Gusseisen. Rutscht nichts, gilt die Spalte Haftreibung.',
    'F_R = μ · F_N ist die grösste Kraft am Umfang.',
    'M = F_R · r, für jedes Rad mit seinem eigenen Radius.',
  ],
  loesung: (p) => {
    const FR = 0.5 * p.FN;
    return [
      'a) TB S. 38, Gummi/Gusseisen (Riemen auf Riemenscheibe), Haftreibung trocken: <b>μ = 0,50</b>',
      `b) ${eq(f('F_R') + ' = 0,50 · ' + p.FN + ' N = ' + f(fmt(FR) + ' N'))}`,
      `c) ${eq(m('M_1') + ' = ' + fmt(FR) + ' N · ' + l(fmt(p.d1 / 2000, 3) + ' m') + ' = ' + m(fmt((FR * p.d1) / 2000) + ' N·m'))}`,
      `d) ${eq(m('M_2') + ' = ' + fmt(FR) + ' N · ' + l(fmt(p.d2 / 2000, 3) + ' m') + ' = ' + m(fmt((FR * p.d2) / 2000) + ' N·m'))}`,
      'Gleiche Kraft am Umfang, grösserer Radius: Die grosse Scheibe hat das grössere Moment (wie beim Zahnrad).',
    ];
  },
});

// ---------- rd5: Rad dreht durch (rot, Kombi: Reibung + Moment + F = m · a) (41/8) ----------
type P5 = { m: number; FA: number; d: number; mu: number };
const RD5: Task = task({
  id: 'rd5', karte: 'durchdrehen', stufe: 3, familie: 'kette', knobel: true, title: 'Wann dreht das Antriebsrad durch?', src: `${AP}41/8`,
  gen: buch<P5>({ m: 1500, FA: 8.5, d: 54, mu: 0.4 }, () => {
    const m = pick([1200, 1400, 1500, 1800]);
    return { m, FA: Math.round((m * g * pick([0.52, 0.56, 0.6])) / 100) / 10, d: pick([50, 56, 60, 64]), mu: pick([0.3, 0.4, 0.5]) };
  }),
  draw: (p) => B.antriebsrad({ m: `m = ${fmt(p.m / 1000, 1)} t`, achse: `Antriebsachse: ${fmt(p.FA, 1)} kN`, FN: 'F_N', FR: 'F_R0', M: 'M = ?', d: `ø${p.d} cm`, mu: `μ_H = ${fmt(p.mu, 2)}` }),
  text: (p) => `Ein Auto hat die Masse m = ${fmt(p.m / 1000, 1)} t. Auf der Antriebsachse ruhen ${fmt(p.FA, 1)} kN, beide Antriebsräder gleich stark (Raddurchmesser d = ${p.d} cm). Haftreibungszahl Reifen/Strasse μ_H = ${fmt(p.mu, 2)} (Wert aus der Aufgabe, Reifen stehen nicht im TB). a) Normalkraft an einem Rad? b) Grösste Haftreibkraft an einem Rad? c) Ab welchem Antriebsmoment dreht ein Rad durch? d) Grösste Beschleunigung beim Anfahren?`,
  asks: (p) => {
    const FN = p.FA / 2, FR = p.mu * FN;
    return [
      { k: 'a) F_N', unit: 'kN', v: FN, d: 3 },
      { k: 'b) F_R0', unit: 'kN', v: FR, d: 3 },
      { k: 'c) M', unit: 'N·m', v: (FR * 1000 * p.d) / 200 },
      { k: 'd) a_max', unit: 'm/s²', v: (2 * FR * 1000) / p.m, d: 2 },
    ];
  },
  fehler: (p) => {
    const FN = p.FA / 2, FR = p.mu * FN;
    return [
      { ask: 0, v: p.FA, msg: 'Die Achslast verteilt sich auf zwei Räder: F_N = Achslast : 2.' },
      { ask: 2, v: (FR * 1000 * p.d) / 100, msg: 'Hebelarm ist der Radius d : 2 (und cm in m umrechnen).' },
      { ask: 3, v: (FR * 1000) / p.m, msg: 'Beide Antriebsräder schieben: F = 2 · F_R0.' },
      { ask: 3, v: p.mu * g, msg: 'μ_H · g gilt nur, wenn alle Räder antreiben. Hier trägt nur die Antriebsachse: F = μ_H · Achslast.' },
    ];
  },
  tipps: () => [
    'Drei Themen nacheinander: Reibung am Rad, Moment am Rad, Kraft am ganzen Auto.',
    'F_N = Achslast : 2. F_R0 = μ_H · F_N. M = F_R0 · d : 2.',
    'Beschleunigen können nur die zwei Antriebsräder: a = 2 · F_R0 : m (kN in N, t in kg).',
  ],
  loesung: (p) => {
    const FN = p.FA / 2, FR = p.mu * FN, M = (FR * 1000 * p.d) / 200;
    return [
      `Formel ohne Zahlen: ${eq(f('F_R0') + ' = μ_H · ' + f('F_N'))}, ${eq(m('M') + ' = ' + f('F_R0') + ' · d : 2')}, ${eq(w('a') + ' = 2 · ' + f('F_R0') + ' : m')}`,
      `a) ${eq(f('F_N') + ' = ' + fmt(p.FA, 1) + ' kN : 2 = ' + f(fmt(FN, 3) + ' kN'))}`,
      `b) ${eq(f('F_R0') + ' = ' + fmt(p.mu, 2) + ' · ' + fmt(FN, 3) + ' kN = ' + f(fmt(FR, 3) + ' kN'))}`,
      `c) ${eq(m('M') + ' = ' + fmt(FR * 1000, 0) + ' N · ' + l(fmt(p.d / 200, 2) + ' m') + ' = ' + m(fmt(M, 0) + ' N·m'))}. Ist das Antriebsmoment grösser, dreht das Rad durch.`,
      `d) ${eq('F = 2 · ' + fmt(FR * 1000, 0) + ' N = ' + fmt(2 * FR * 1000, 0) + ' N')}, ${eq(w('a') + ' = ' + fmt(2 * FR * 1000, 0) + ' N : ' + p.m + ' kg = ' + w(fmt((2 * FR * 1000) / p.m, 2) + ' m/s²'))}`,
      'Die Reibung am Boden ist die Kraft, die das Auto vorwärts schiebt. Mehr Moment hilft nicht: Das Rad dreht nur durch.',
    ];
  },
});

// ---------- rd6: Rangierlok auf Stahlschiene, μ aus TB, Text ohne Bild ----------
const RD6: Task = task({
  id: 'rd6', karte: 'durchdrehen', stufe: 2, familie: 'rechnen', title: 'Rangierlok: Wie stark kann sie ziehen?', src: `${AP}41/8 (Zwilling), μ nach Tabellenbuch S. 38`,
  gen: () => ({ mL: pick([40, 60, 72, 80]), mW: pick([200, 300, 400, 500]) }),
  text: (p) => `Eine Rangierlok (m = ${p.mL} t) treibt alle Achsen an. Ihr ganzes Gewicht liegt also auf Antriebsrädern. Stahlräder laufen auf Stahlschienen. Sie zieht Wagen mit zusammen ${p.mW} t. Fahrwiderstand weglassen, g = 9,81 m/s². a) Haftreibungszahl Stahl/Stahl trocken nach TB S. 38? b) Grösste Zugkraft bei trockener Schiene in kN? c) Nasses Laub wirkt wie Schmierung (TB: Haften, geschmiert). Grösste Zugkraft dann in kN? d) Grösste Beschleunigung des ganzen Zuges mit Laub?`,
  asks: (p) => {
    const FG = p.mL * 1000 * g;
    return [
      { k: 'a) μ_H', unit: '', v: 0.25, exakt: true },
      { k: 'b) F_max trocken', unit: 'kN', v: (0.25 * FG) / 1000, d: 1 },
      { k: 'c) F_max Laub', unit: 'kN', v: (0.1 * FG) / 1000, d: 1 },
      { k: 'd) a_max', unit: 'm/s²', v: (0.1 * FG) / ((p.mL + p.mW) * 1000), d: 3 },
    ];
  },
  fehler: (p) => {
    const FG = p.mL * 1000 * g;
    return [
      { ask: 0, v: 0.15, msg: '0,15 ist Gleiten. Die Räder sollen nicht durchdrehen: Haften.' },
      { ask: 1, v: (0.25 * p.mL * 1000) / 1000, msg: 'μ · m ist keine Kraft. F_N = m · g.' },
      { ask: 3, v: (0.1 * FG) / (p.mL * 1000), msg: 'Die Zugkraft beschleunigt Lok und Wagen zusammen: m = m_Lok + m_Wagen.' },
    ];
  },
  tipps: () => [
    'TB S. 38, Stahl/Stahl. Die Räder sollen haften, nicht rutschen.',
    'Alle Achsen treiben: F_N = m_Lok · g. F_max = μ_H · F_N.',
    'a = F_max : (m_Lok + m_Wagen), t in kg umrechnen.',
  ],
  loesung: (p) => {
    const FG = p.mL * 1000 * g, mges = (p.mL + p.mW) * 1000;
    return [
      `Formel ohne Zahlen: ${eq(f('F_max') + ' = μ_H · m_Lok · g')}, ${eq(w('a') + ' = ' + f('F_max') + ' : m_ges')}`,
      'a) TB S. 38, Stahl/Stahl, Haftreibung trocken: <b>μ_H = 0,25</b> (geschmiert 0,10).',
      `b) ${eq(f('F_max') + ' = 0,25 · ' + p.mL * 1000 + ' kg · 9,81 m/s² = ' + f(fmt((0.25 * FG) / 1000, 1) + ' kN'))}`,
      `c) ${eq(f('F_max') + ' = 0,10 · ' + fmt(FG / 1000, 1) + ' kN = ' + f(fmt((0.1 * FG) / 1000, 1) + ' kN'))}`,
      `d) ${eq(w('a') + ' = ' + fmt(0.1 * FG, 0) + ' N : ' + mges + ' kg = ' + w(fmt((0.1 * FG) / mges, 3) + ' m/s²'))}`,
      'Darum streut die Lok bei Laub Sand auf die Schiene: Das hebt μ_H wieder an.',
    ];
  },
});

// ---------- rd7: Was wäre wenn (ohne Rechner) ----------
const RD7: Task = task({
  id: 'rd7', karte: 'durchdrehen', stufe: 1, familie: 'waswaere', title: 'Rad dreht durch: Was ändert sich?', src: `${AP}41/8 (Was wäre wenn)`,
  gen: () => ({ o: ord(4, 4, 4) }),
  draw: () => B.antriebsrad({ FN: 'F_N', FR: 'F_R0', M: 'M', d: 'd' }),
  text: () => 'Ein Antriebsrad dreht durch, wenn das Moment grösser ist als M = μ_H · F_N · d : 2. Die grösste Beschleunigung ist a = (Summe der Haftreibkräfte) : m. Was ändert sich, wenn …',
  asks: (p) => [
    W('a) … das Auto Räder mit doppeltem Durchmesser bekommt (gleiche Last)?', p.o[0], 'M bis Durchdrehen doppelt, a_max gleich', [
      ['M bis Durchdrehen gleich, a_max doppelt', 'F_R0 = μ_H · F_N hängt nicht vom Rad ab. Nur der Hebelarm wird länger.'],
      ['M bis Durchdrehen doppelt, a_max doppelt', 'Die Kraft am Boden bleibt gleich, also auch a_max.'],
      ['beides bleibt gleich', 'M = F_R0 · d : 2: Mit doppeltem d wird M doppelt.'],
    ]),
    W('b) … die Strasse nass ist und μ_H halb so gross wird?', p.o[1], 'M bis Durchdrehen halb, a_max halb', [
      ['M bis Durchdrehen halb, a_max gleich', 'a_max kommt von der Reibkraft am Boden. Halbe Reibkraft, halbe Beschleunigung.'],
      ['M bis Durchdrehen gleich, a_max halb', 'M = μ_H · F_N · r. Mit halbem μ_H halbiert sich auch M.'],
      ['M bis Durchdrehen viermal kleiner', 'μ_H steht nicht im Quadrat. Faktor 1/2.'],
    ]),
    W('c) … schwere Ladung genau über der Antriebsachse liegt?', p.o[2], 'Rad dreht später durch', [
      ['Rad dreht früher durch', 'Mehr Last auf dem Antriebsrad heisst grössere F_N und grössere Haftreibkraft.'],
      ['Nichts ändert sich', 'F_N am Antriebsrad wird grösser. Damit wächst F_R0 = μ_H · F_N.'],
      ['Nur der Bremsweg ändert sich', 'Gefragt ist das Anfahren: Mehr F_N am Antriebsrad gibt mehr Haftreibkraft.'],
    ]),
  ],
  tipps: () => [
    'Schau, wo die Grösse in M = μ_H · F_N · d : 2 steht.',
    'Die Kraft am Boden ist F_R0 = μ_H · F_N. Sie schiebt das Auto. Der Raddurchmesser kommt darin nicht vor.',
    'Mehr Last auf der Antriebsachse → grössere F_N → grössere F_R0.',
  ],
  loesung: () => [
    'a) M = F_R0 · d : 2: doppeltes d → <b>doppeltes M</b>. Die Kraft am Boden bleibt, also <b>a_max gleich</b>.',
    'b) μ_H halb → F_R0 halb → <b>M halb und a_max halb</b>.',
    'c) Mehr Last auf der Antriebsachse → F_N grösser → F_R0 grösser: Das Rad <b>dreht später durch</b>. Darum laden Lieferwagen mit Hinterradantrieb hinten schwer.',
  ],
});

export const AUFGABEN_DURCHDREHEN: Task[] = sauber([RD1, RD2, RD3, RD4, RD5, RD6, RD7]);
