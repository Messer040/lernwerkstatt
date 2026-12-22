// Abwechslung Runde 1 (22.12.2026): Text mit eigener Skizze, Tabelle, Kennlinie, Wert aus dem Tabellenbuch, Begründen.
// Basis: Tabellenbuch Metall S. 38 (F_R = μ · F_N, Reibungszahlen). Aufgabenlogik nach Arbeitsbuch Physik 2018, S. 40–41.
import { task, type Task } from '../../../core/types';
import { eq, f } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';

const g = 9.81;
const AP = 'nach Arbeitsbuch Physik ';
const rad = (d: number) => (d * Math.PI) / 180;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- r10: Masse aus der Schiebekraft, nur Text, überflüssige Angabe (40/3) ----------
type P10 = { F: number; mu: number; v: number; mz: number };
const R10: Task = task<P10>({
  id: 'r10', karte: 'rollen', stufe: 2, familie: 'umgekehrt', title: 'Panne: Wie schwer ist das Auto?', src: `${AP}40/3`,
  gen: erst<P10>({ F: 300, mu: 0.02, v: 3, mz: 150 }, () => ({ F: pick([180, 220, 250, 280, 320, 360]), mu: pick([0.015, 0.02, 0.025]), v: pick([2, 3, 4]), mz: pick([80, 150, 160, 230]) })),
  text: (p) => `Ein Auto hat eine Panne. Du schiebst es auf waagrechter Strasse gleichmässig mit ${p.v} km/h. Dafür brauchst du ${fmt(p.F / 1000, 2)} kN. Die Rollreibungszahl Gummi/Asphalt ist μ = ${fmt(p.mu, 3)} (ohne Einheit, Wert der Aufgabe). g = 9,81 m/s². Mach zuerst eine Skizze mit allen Kräften. a) Mit welcher Normalkraft drückt das Auto auf die Strasse? b) Welche Masse hat das Auto? c) Jetzt steigen Leute ein, zusammen ${p.mz} kg. Welche Schiebekraft brauchst du neu?`,
  asks: (p) => [
    { k: 'a) F_N', unit: 'N', v: p.F / p.mu },
    { k: 'b) m', unit: 'kg', v: p.F / p.mu / g },
    { k: 'c) F neu', unit: 'N', v: p.F + p.mu * p.mz * g },
  ],
  fehler: (p) => [
    { ask: 0, v: p.F * p.mu, msg: 'F_R = μ · F_N umstellen: F_N = F_R : μ. Die Normalkraft ist viel grösser als die Schiebekraft.' },
    { ask: 1, v: p.F / p.mu, msg: 'Das ist die Gewichtskraft in N. Für die Masse noch durch g teilen.' },
    { ask: 1, v: p.F / g, msg: 'Die Schiebekraft ist nicht die Gewichtskraft. Zuerst F_N = F : μ rechnen.' },
    { ask: 2, v: p.F + p.mz * g, msg: 'Das zusätzliche Gewicht wirkt nur über die Reibung: ΔF = μ · m · g.' },
  ],
  tipps: () => [
    'Gleichmässig heisst: Schiebekraft = Reibungskraft. Eine Angabe im Text brauchst du nicht.',
    'F_N = F : μ. Auf waagrechter Strasse ist F_N = F_G.',
    'm = F_G : g. Für c) die Masse der Leute dazuzählen und F = μ · m · g neu rechnen.',
  ],
  loesung: (p) => {
    const FN = p.F / p.mu, m = FN / g;
    return [
      `Formel ohne Zahlen: ${eq(f('F_N') + ' = ' + f('F_R') + ' : μ')} und ${eq('m = ' + f('F_N') + ' : g')}`,
      `v = konst.: ${eq(f('F_R') + ' = F = ' + fmt(p.F / 1000, 2) + ' kN = ' + p.F + ' N')}. Die ${p.v} km/h braucht man nicht.`,
      `a) ${eq(f('F_N') + ' = ' + p.F + ' N : ' + fmt(p.mu, 3) + ' = ' + f(fmt(FN, 0) + ' N'))}`,
      `b) ${eq('m = ' + fmt(FN, 0) + ' N : 9,81 m/s² = <b>' + fmt(m, 0) + ' kg</b>')}`,
      `c) ${eq('F = ' + fmt(p.mu, 3) + ' · (' + fmt(m, 0) + ' + ' + p.mz + ') kg · 9,81 m/s² = ' + f(fmt(p.F + p.mu * p.mz * g, 0) + ' N'))}`,
      `Rollen ist sehr leicht: Du schiebst nur mit ${fmt(p.mu * 100, 1)} % der Gewichtskraft. Mit blockierten Rädern könntest du das Auto nicht schieben.`,
    ];
  },
  loesungsbild: () => A.autoSchieben({ F: 'F', FG: 'F_G', FN: 'F_N', FR: 'F_R' }),
});

// ---------- r11: Begründen, ohne Rechnen (41/p3–p5) ----------
const R11: Task = task<{ o: number[][] }>({
  id: 'r11', karte: 'gleiten', stufe: 1, familie: 'begruenden', title: 'Reibung verstanden? Drei Aussagen', src: `${AP}41/p3–p5`,
  gen: () => ({ o: ord(5, 5, 4) }),
  text: () => 'Ohne Rechnen. Ein Körper liegt auf einer waagrechten, trockenen Platte. Zuerst haftet er (F_R0 ist die grösste Haftreibkraft), dann gleitet er (F_R). Es gilt μ_G &lt; μ_H &lt; 1.',
  asks: (p) => [
    W('a) Die Gleitreibkraft hängt ab …', p.o[0], 'von der Kraft senkrecht zur Fläche', [
      ['von der Grösse der Reibfläche', 'In F_R = μ · F_N kommt keine Fläche vor. Grosse Fläche heisst nur: weniger Druck pro cm².'],
      ['von der Geschwindigkeit des Körpers', 'In F_R = μ · F_N kommt v nicht vor. Bei trockenen Flächen rechnet man mit festem μ.'],
      ['von der Form der Reibfläche', 'Rund oder eckig ist egal. In der Formel stehen nur μ und F_N.'],
      ['von der Länge des Schiebewegs', 'Der Weg bestimmt die Reibungsarbeit W = F_R · s, nicht die Kraft.'],
    ]),
    W('b) Es stimmt:', p.o[1], 'F_R ist kleiner als F_N', [
      ['F_R ist grösser als F_N', 'μ_G ist kleiner als 1. Also ist μ_G · F_N kleiner als F_N.'],
      ['F_R0 ist grösser als F_N', 'Auch μ_H ist kleiner als 1. Also ist F_R0 kleiner als F_N.'],
      ['F_R0 ist kleiner als F_R', 'Umgekehrt: μ_H ist grösser als μ_G. Losreissen braucht mehr Kraft.'],
      ['F_R0 ist gleich gross wie F_R', 'μ_H und μ_G sind verschieden. Darum ruckt ein Körper beim Losreissen.'],
    ]),
    W('c) Du ziehst waagrecht, der Körper haftet noch. Die Haftreibkraft wirkt …', p.o[2], 'gegen die Zugkraft', [
      ['mit der Zugkraft', 'Dann würde sie beim Ziehen helfen. Reibung hält immer zurück.'],
      ['mit der Normalkraft', 'Reibung liegt in der Berührfläche. Die Normalkraft steht senkrecht darauf.'],
      ['gegen die Normalkraft', 'Gegen die Normalkraft drückt die Platte. Reibung liegt in der Berührfläche.'],
    ]),
  ],
  tipps: () => [
    'Schreib die Formel auf: F_R = μ · F_N. Nur was dort steht, zählt.',
    'μ kleiner als 1 heisst: Das Resultat ist kleiner als F_N.',
    'Reibung liegt immer in der Berührfläche und hält zurück.',
  ],
  loesung: () => [
    `Formel ohne Zahlen: ${eq(f('F_R') + ' = μ_G · ' + f('F_N'))} und ${eq(f('F_R0') + ' = μ_H · ' + f('F_N'))}`,
    'a) In der Formel stehen nur μ und F_N. F_R hängt also ab <b>von der Kraft senkrecht zur Fläche</b> (und von der Werkstoffpaarung, die in μ steckt).',
    'b) μ_G ist kleiner als 1, darum ist <b>F_R kleiner als F_N</b>. Reihenfolge: F_R &lt; F_R0 &lt; F_N.',
    'c) Die Haftreibkraft wirkt <b>gegen die Zugkraft</b>. Sie ist genau so gross wie die Zugkraft, bis der Körper losreisst.',
  ],
  loesungsbild: () => B.kisteBoden({ F: 'F', FN: 'F_N', FR: 'F_R', Rlen: 95 }),
});

// ---------- r12: Gleitlager gegen Wälzlager, μ aus dem Tabellenbuch, Ersparnis in % (40/4) ----------
// Das AP rechnet mit eigenen Reibungszahlen (0,25 / 0,15 / 0,0020 → 98,7 %). Hier gelten die Werte aus TB S. 38.
type P12 = { i: number; FN: number; d: number; hoch: boolean };
const LAGER = [
  { paar: 'Cu-Sn-Legierung', von: 0.06, bis: 0.03 },
  { paar: 'Pb-Sn-Legierung', von: 0.05, bis: 0.03 },
  { paar: 'Polyamid', von: 0.12, bis: 0.03 },
];
const w12 = (p: P12) => {
  const z = LAGER[p.i], m1 = p.hoch ? z.von : z.bis, m2 = p.hoch ? 0.003 : 0.001;
  return { z, m1, m2, F1: m1 * p.FN * 1000, F2: m2 * p.FN * 1000 };
};
const R12: Task = task<P12>({
  id: 'r12', karte: 'rollen', stufe: 2, familie: 'rechnen', title: 'Wälzlager statt Gleitlager: Was spart man?', src: `${AP}40/4, μ nach Tabellenbuch S. 38`,
  gen: erst<P12>({ i: 0, FN: 6.4, d: 50, hoch: true }, () => ({ i: pick([0, 1, 2]), FN: pick([2.5, 4, 5.2, 6.4, 8]), d: pick([40, 50, 60, 80]), hoch: pick([true, false]) })),
  draw: (p) => A.lagerVergleich({ FN: `F_N = ${fmt(p.FN, 1)} kN`, links: 'Gleitlager, geschmiert', rechts: 'Wälzlager' }),
  text: (p) => `Ein Lagerzapfen aus Stahl (ø${p.d} mm) drückt mit ${fmt(p.FN, 1)} kN auf ein geschmiertes Gleitlager aus ${LAGER[p.i].paar}. Es wird durch ein Wälzlager ersetzt. Die Reibungszahlen fehlen: Hol sie im Tabellenbuch (S. 38, Gleitreibung geschmiert). Dort steht ein Bereich. Nimm beide Male den <b>${p.hoch ? 'grösseren' : 'kleineren'}</b> Wert. a) μ Gleitlager? b) μ Wälzlager? c) Reibungskraft im Gleitlager? d) Reibungskraft im Wälzlager? e) Wie viel Prozent Reibungskraft spart man?`,
  asks: (p) => {
    const w = w12(p);
    return [
      { k: 'a) μ Gleitlager', unit: '', v: w.m1, exakt: true, d: 2 },
      { k: 'b) μ Wälzlager', unit: '', v: w.m2, exakt: true, d: 3 },
      { k: 'c) F_R Gleitlager', unit: 'N', v: w.F1 },
      { k: 'd) F_R Wälzlager', unit: 'N', v: w.F2, d: 1 },
      { k: 'e) Ersparnis', unit: '%', v: (1 - w.m2 / w.m1) * 100, tol: 0.005, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w12(p);
    return [
      { ask: 0, v: 0.1, msg: '0,10 ist die Haftreibungszahl geschmiert (oder Gleiten trocken). Die Welle dreht im Öl: Gleiten, geschmiert.' },
      { ask: 0, v: p.hoch ? w.z.bis : w.z.von, msg: `Der Bereich ist ${fmt(w.z.von, 2)} … ${fmt(w.z.bis, 2)}. Verlangt ist der andere Wert.` },
      { ask: 1, v: p.hoch ? 0.001 : 0.003, msg: 'Der Bereich ist 0,003 … 0,001. Verlangt ist der andere Wert.' },
      { ask: 2, v: w.m1 * p.FN, msg: 'Das ist die Kraft in kN. Gefragt ist N.' },
      { ask: 4, v: (w.m2 / w.m1) * 100, msg: 'So viel Prozent bleiben übrig. Die Ersparnis ist 100 % minus dieser Wert.' },
    ];
  },
  tipps: (p) => [
    `TB S. 38: Zeile Stahl/${LAGER[p.i].paar} und Zeile Wälzkörper/Stahl. Rechte Spalte (Gleiten, geschmiert).`,
    'F_R = μ · F_N für beide Lager. F_N zuerst in N umrechnen. Den Durchmesser brauchst du nicht.',
    'Ersparnis = (F_R Gleitlager − F_R Wälzlager) : F_R Gleitlager · 100 %.',
  ],
  loesung: (p) => {
    const w = w12(p), N = p.FN * 1000;
    return [
      `Formel: ${eq(f('F_R') + ' = μ · ' + f('F_N'))}`,
      `a) TB S. 38, Stahl/${w.z.paar}, Gleiten geschmiert: ${fmt(w.z.von, 2)} … ${fmt(w.z.bis, 2)}. Der ${p.hoch ? 'grössere' : 'kleinere'} Wert ist <b>μ = ${fmt(w.m1, 2)}</b>.`,
      `b) TB S. 38, Wälzkörper/Stahl: 0,003 … 0,001. Also <b>μ = ${fmt(w.m2, 3)}</b>.`,
      `c) ${eq(f('F_R1') + ' = ' + fmt(w.m1, 2) + ' · ' + fmt(N, 0) + ' N = ' + f(fmt(w.F1, 0) + ' N'))}`,
      `d) ${eq(f('F_R2') + ' = ' + fmt(w.m2, 3) + ' · ' + fmt(N, 0) + ' N = ' + f(fmt(w.F2, 1) + ' N'))}`,
      `e) ${eq('Ersparnis = (' + fmt(w.F1, 0) + ' N − ' + fmt(w.F2, 1) + ' N) : ' + fmt(w.F1, 0) + ' N · 100 % = <b>' + fmt((1 - w.m2 / w.m1) * 100, 1) + ' %</b>')}`,
      'Der Wellendurchmesser war nicht nötig. Und F_N kürzt sich bei e) weg: Die Ersparnis hängt nur von den zwei Reibungszahlen ab.',
    ];
  },
});

// ---------- r13: Versuchstabelle, Ausreisser finden, Paarung im Tabellenbuch suchen (40/Beispiel 1) ----------
const PLATTE = [
  { n: 'Cu-Sn-Legierung', mu: 0.1 },
  { n: 'Stahl', mu: 0.15 },
  { n: 'Polyamid', mu: 0.3 },
  { n: 'Reibbelag', mu: 0.55 },
];
type P13 = { i: number; FN: number[]; FR: number[]; z: number; F2: number; o: number[][] };
const mittel = (p: P13) => { const q = p.FN.map((x, i) => p.FR[i] / x).filter((_, i) => i !== p.z); return q.reduce((a, x) => a + x, 0) / q.length; };
const R13: Task = task<P13>({
  id: 'r13', karte: 'gleiten', stufe: 2, familie: 'fehler', title: 'Versuch auswerten: Welcher Werkstoff ist das?', src: `${AP}40/Beispiel 1 (Versuch), Tabellenbuch S. 38`,
  gen: erst<P13>({ i: 1, FN: [100, 150, 200, 250, 300], FR: [15, 23, 48, 40, 45], z: 2, F2: 800, o: ord(4) }, () => {
    const i = pick([0, 1, 2, 3]), FN = pick([[100, 150, 200, 250, 300], [100, 200, 300, 400, 500], [200, 250, 300, 350, 400]]), z = pick([1, 2, 3]), k = pick([1.5, 0.6]);
    return { i, FN, z, FR: FN.map((x, j) => Math.round(x * PLATTE[i].mu * (j === z ? k : pick([0.97, 1, 1.03])))), F2: pick([800, 1200, 1500]), o: ord(4) };
  }),
  draw: () => A.reibVersuch(),
  text: (p) => 'Du ziehst einen Stahlklotz gleichmässig über eine trockene Platte. Mit Gewichten machst du F_N grösser. Am Kraftmesser liest du F_R ab.' +
    tab(['F_N in N', 'F_R in N'], p.FN.map((x, i) => [String(x), String(p.FR[i])])) +
    `Eine Zeile hast du falsch abgelesen. a) Bei welchem F_N? b) Mittlere Gleitreibungszahl μ_G aus den vier guten Zeilen? c) Aus welchem Werkstoff ist die Platte? Such im Tabellenbuch. d) Welche Reibungskraft erwartest du bei F_N = ${p.F2} N? Rechne mit dem Tabellenwert.`,
  asks: (p) => {
    const q = PLATTE[p.i], a = p.FN.map((x, i) => p.FR[i] / x);
    return [
      { kind: 'choice', k: 'a) falsch bei F_N =', opts: p.FN.map((x) => `${x} N`), a: p.z, why: a.map((m, i) => (i === p.z ? undefined : `Dort ist μ = ${p.FR[i]} : ${p.FN[i]} = ${fmt(m, 3)}. Das passt zu den meisten anderen Zeilen.`)) },
      { k: 'b) μ_G Mittelwert', unit: '', v: mittel(p), d: 3, tol: 0.02 },
      W('c) Platte aus', p.o[0], q.n, PLATTE.filter((x) => x !== q).map((x) => [x.n, `Stahl/${x.n}, Gleiten trocken: μ = ${fmt(x.mu, 2)}. Gemessen hast du etwa ${fmt(mittel(p), 2)}.`] as [string, string])),
      { k: 'd) F_R', unit: 'N', v: q.mu * p.F2 },
    ];
  },
  fehler: (p) => {
    const s = p.FN.reduce((a, x, i) => a + p.FR[i] / x, 0) / p.FN.length;
    return [
      { ask: 1, v: s, msg: 'Du hast die falsche Zeile mitgerechnet. Ein Ausreisser verfälscht den Mittelwert.' },
      { ask: 1, v: 1 / mittel(p), msg: 'Kehrwert: μ = F_R : F_N, nicht umgekehrt.' },
    ];
  },
  tipps: () => [
    'Rechne für jede Zeile μ = F_R : F_N. Vier Werte liegen nahe beieinander, einer nicht.',
    'Mittelwert: die vier guten μ zusammenzählen, durch 4 teilen.',
    'TB S. 38, Spalte Gleitreibung trocken, Zeilen mit «Stahl/…».',
  ],
  loesung: (p) => {
    const q = PLATTE[p.i];
    return [
      `Formel: ${eq('μ = ' + f('F_R') + ' : ' + f('F_N'))}`,
      tab(['F_N in N', 'F_R in N', 'μ'], p.FN.map((x, i) => [String(x), String(p.FR[i]), i === p.z ? `<b>${fmt(p.FR[i] / x, 3)}</b>` : fmt(p.FR[i] / x, 3)])),
      `a) Die Zeile <b>${p.FN[p.z]} N</b> passt nicht. Richtig wären dort etwa ${fmt(p.FN[p.z] * q.mu, 0)} N.`,
      `b) Mittelwert der vier anderen Zeilen: <b>μ_G = ${fmt(mittel(p), 3)}</b>`,
      `c) TB S. 38, Gleiten trocken: Stahl/${q.n} hat μ = ${fmt(q.mu, 2)}. Die Platte ist aus <b>${q.n}</b>.`,
      `d) ${eq(f('F_R') + ' = ' + fmt(q.mu, 2) + ' · ' + p.F2 + ' N = ' + f(fmt(q.mu * p.F2) + ' N'))}`,
      'F_R wächst im gleichen Verhältnis wie F_N. Darum ist μ in jeder guten Zeile fast gleich.',
    ];
  },
});

// ---------- r14: Kennlinie Zugkraft über der Zeit (Versuch 40/1, eigene Kennlinie) ----------
// Reibungszahlen trocken nach TB S. 38: [Haften, Gleiten]
const PAAR14: [string, number, number][] = [['Stahl/Holz', 0.55, 0.35], ['Holz/Holz', 0.5, 0.3], ['Stahl/Stahl', 0.25, 0.15], ['Gusseisen/Cu-Sn-Legierung', 0.25, 0.2]];
type P14 = { i: number; FN: number; t1: number };
const w14 = (p: P14) => {
  const [paar, a, b] = PAAR14[p.i], FH = a * p.FN, max = Math.ceil((FH + 4) / 10) * 10;
  return { paar, a, b, FH, FG: b * p.FN, F1: (FH * p.t1) / 4, max, schritt: max > 60 ? 20 : max > 30 ? 10 : 5 };
};
const bild14 = (p: P14, loes: boolean) => { const w = w14(p); return A.losreissen({ FH: w.FH, FG: w.FG, max: Math.ceil(w.max / w.schritt) * w.schritt, schritt: w.schritt, t1: p.t1, loes }); };
const R14: Task = task<P14>({
  id: 'r14', karte: 'gleiten', stufe: 3, familie: 'bild', title: 'Kennlinie lesen: haften, losreissen, gleiten', src: `${AP}40/1 (Versuch, eigene Kennlinie)`,
  gen: erst<P14>({ i: 0, FN: 100, t1: 2 }, () => ({ i: pick([0, 1, 2, 3]), FN: pick([100, 200]), t1: 2 })),
  draw: (p) => bild14(p, false),
  loesungsbild: (p) => bild14(p, true),
  text: (p) => `Ein Klotz liegt auf einer trockenen Platte. Die Normalkraft ist ${fmt(p.FN / 1000, 2)} kN. Ein Motor zieht an einer Feder immer stärker. Der Kraftmesser zeichnet die Zugkraft F über der Zeit t auf. a) Bei welcher Kraft reisst der Klotz los? b) Welche Kraft braucht er beim Gleiten? c) Haftreibungszahl μ_H? d) Gleitreibungszahl μ_G? e) Wie gross ist die Reibungskraft bei t = ${p.t1} s?`,
  asks: (p) => {
    const w = w14(p);
    return [
      { k: 'a) F Losreissen', unit: 'N', v: w.FH, tol: 0.03 },
      { k: 'b) F Gleiten', unit: 'N', v: w.FG, tol: 0.03 },
      { k: 'c) μ_H', unit: '', v: w.a, tol: 0.03, d: 2 },
      { k: 'd) μ_G', unit: '', v: w.b, tol: 0.03, d: 2 },
      { k: `e) F_R bei ${p.t1} s`, unit: 'N', v: w.F1, tol: 0.06 },
    ];
  },
  fehler: (p) => {
    const w = w14(p);
    return [
      { ask: 0, v: w.FG, msg: 'Das ist die waagrechte Linie, also Gleiten. Losreissen ist die Spitze der Kurve.' },
      { ask: 1, v: w.FH, msg: 'Das ist die Spitze, also Losreissen. Beim Gleiten bleibt die Kraft gleich.' },
      { ask: 2, v: w.FH / (p.FN / 1000), msg: 'F_N zuerst in N umrechnen. μ ist fast immer kleiner als 1.' },
      { ask: 4, v: w.FH, msg: 'μ_H · F_N ist nur der grösste mögliche Wert. Solange der Klotz haftet, ist F_R genau so gross wie die Zugkraft.' },
      { ask: 4, v: w.FG, msg: 'Bei dieser Zeit gleitet der Klotz noch nicht. Er haftet: F_R = Zugkraft.' },
    ];
  },
  tipps: () => [
    'Drei Bereiche: schräge Linie = haften, Spitze = losreissen, waagrechte Linie = gleiten.',
    'μ_H = F Losreissen : F_N und μ_G = F Gleiten : F_N, mit F_N in N.',
    'Der Klotz steht still, also ist das Kräftegleichgewicht erfüllt: F_R = F. Lies F bei dieser Zeit ab.',
  ],
  loesung: (p) => {
    const w = w14(p);
    return [
      `Formel ohne Zahlen: ${eq('μ_H = ' + f('F_R0') + ' : ' + f('F_N'))} und ${eq('μ_G = ' + f('F_R') + ' : ' + f('F_N'))}`,
      `a) Spitze der Kurve: <b>${fmt(w.FH)} N</b>`,
      `b) Waagrechte Linie: <b>${fmt(w.FG)} N</b>`,
      `c) ${eq('μ_H = ' + fmt(w.FH) + ' N : ' + p.FN + ' N = <b>' + fmt(w.a, 2) + '</b>')}`,
      `d) ${eq('μ_G = ' + fmt(w.FG) + ' N : ' + p.FN + ' N = <b>' + fmt(w.b, 2) + '</b>')}`,
      `e) Der Klotz haftet noch. Kräftegleichgewicht: ${eq(f('F_R') + ' = F = ' + f(fmt(w.F1) + ' N'))} (abgelesen bei ${p.t1} s).`,
      `Kontrolle im TB S. 38: ${w.paar}, trocken: ${fmt(w.a, 2)} (Haften) und ${fmt(w.b, 2)} (Gleiten). Merke: Haftreibung passt sich an. μ_H · F_N ist nur ihr grösster Wert.`,
    ];
  },
});

// ---------- r15: Kiste am schrägen Seil, nur Text, Skizze selbst machen (rot) ----------
type P15 = { m: number; F: number; al: number };
const w15 = (p: P15) => {
  const Fx = p.F * Math.cos(rad(p.al)), Fy = p.F * Math.sin(rad(p.al)), G = p.m * g, FN = G - Fy;
  return { Fx, Fy, G, FN, mu: Fx / FN };
};
const R15: Task = task<P15>({
  id: 'r15', karte: 'gleiten', stufe: 3, familie: 'kette', knobel: true, title: 'Kiste am schrägen Seil', src: `${AP}40/1 (erweitert mit schräger Kraft)`,
  gen: () => {
    for (;;) {
      const p = { m: pick([40, 50, 60, 80]), F: pick([120, 160, 200, 240]), al: pick([20, 25, 30, 35]) }, { mu } = w15(p);
      if (mu > 0.2 && mu < 0.6) return p;
    }
  },
  text: (p) => `Du ziehst eine Kiste (m = ${p.m} kg) gleichmässig über den waagrechten Hallenboden. Das Seil geht unter ${p.al}° schräg nach oben. Die Seilkraft ist ${p.F} N. g = 9,81 m/s². Mach zuerst eine Skizze und zerlege die Seilkraft. a) Waagrechter Anteil F_x? b) Senkrechter Anteil F_y? c) Mit welcher Normalkraft drückt die Kiste auf den Boden? d) Gleitreibungszahl μ_G?`,
  asks: (p) => {
    const w = w15(p);
    return [
      { k: 'a) F_x', unit: 'N', v: w.Fx },
      { k: 'b) F_y', unit: 'N', v: w.Fy },
      { k: 'c) F_N', unit: 'N', v: w.FN },
      { k: 'd) μ_G', unit: '', v: w.mu, tol: 0.02, d: 3 },
    ];
  },
  fehler: (p) => {
    const w = w15(p);
    return [
      { ask: 0, v: w.Fy, msg: 'sin und cos vertauscht. Der waagrechte Anteil liegt am Winkel an: cos.' },
      { ask: 1, v: w.Fx, msg: 'sin und cos vertauscht. Der senkrechte Anteil liegt dem Winkel gegenüber: sin.' },
      { ask: 2, v: w.G, msg: 'Das Seil hebt die Kiste ein wenig an. F_N ist um F_y kleiner als F_G.' },
      { ask: 2, v: w.G + w.Fy, msg: 'Das Seil zieht nach oben, nicht nach unten: F_N = F_G − F_y.' },
      { ask: 3, v: p.F / w.G, msg: 'Gegen die Reibung wirkt nur F_x, und F_N ist kleiner als F_G.' },
      { ask: 3, v: w.Fx / w.G, msg: 'F_N ist hier nicht F_G. Nimm F_N aus c).' },
    ];
  },
  tipps: () => [
    'Skizze: F_G nach unten, F_N nach oben, F_R gegen die Bewegung, F schräg nach oben.',
    'F_x = F · cos α und F_y = F · sin α.',
    'Senkrecht: F_N + F_y = F_G. Waagrecht: F_R = F_x. Dann μ_G = F_R : F_N.',
  ],
  loesung: (p) => {
    const w = w15(p);
    return [
      `Formel ohne Zahlen: ${eq(f('F_N') + ' = ' + f('F_G') + ' − F · sin α')} und ${eq('μ_G = F · cos α : ' + f('F_N'))}`,
      `a) ${eq(f('F_x') + ' = ' + p.F + ' N · cos ' + p.al + '° = ' + f(fmt(w.Fx, 1) + ' N'))}`,
      `b) ${eq(f('F_y') + ' = ' + p.F + ' N · sin ' + p.al + '° = ' + f(fmt(w.Fy, 1) + ' N'))}`,
      `c) ${eq(f('F_G') + ' = ' + p.m + ' kg · 9,81 m/s² = ' + fmt(w.G, 1) + ' N')}, ${eq(f('F_N') + ' = ' + fmt(w.G, 1) + ' N − ' + fmt(w.Fy, 1) + ' N = ' + f(fmt(w.FN, 1) + ' N'))}`,
      `d) v = konst.: ${eq(f('F_R') + ' = ' + f('F_x'))}, ${eq('μ_G = ' + fmt(w.Fx, 1) + ' N : ' + fmt(w.FN, 1) + ' N = <b>' + fmt(w.mu, 3) + '</b>')}`,
      'Merke: F_N ist nicht immer gleich F_G. Zuerst alle senkrechten Kräfte anschauen.',
    ];
  },
  loesungsbild: (p) => A.seilSchraeg({ al: p.al }, { F: 'F', Fx: 'F_x', Fy: 'F_y', FG: 'F_G', FN: 'F_N', FR: 'F_R', al: `α = ${p.al}°` }),
});

export const ABWECHSLUNG: Task[] = sauber([R10, R11, R12, R13, R14, R15]);
