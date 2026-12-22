// Abwechslung Runde 2 (22.12.2026): Wellenlage ausmessen, Katalog, Kennlinie der Fliehkraftkupplung, Brechbolzen mit R_m aus dem Tabellenbuch.
// Tabellenbuch Metall S. 143 (Automatenstähle, R_m) und S. 379 (maximale Scherfestigkeit τ_aB max ≈ 0,8 · R_m max).
import { task, type Task } from '../../../core/types';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';

const PI = Math.PI;
const rpm = (n: number, d?: number) => fmt(n, d) + ' /min';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- ku47: Wellenlage ausmessen ----------
type P47 = { d1: number; d2: number; h: number; v: number; tief: 1 | 2; o: number[][] };
const r47 = (p: P47) => { const h1 = p.tief === 1 ? p.h : p.h + p.v, h2 = p.tief === 2 ? p.h : p.h + p.v; return { h1, h2, k1: h1 + p.d1 / 2, k2: h2 + p.d2 / 2 }; };
const KU47: Task = task<P47>({
  id: 'ku47', karte: 'nicht', stufe: 2, familie: 'kette', title: 'Stehen Motor und Pumpe gleich hoch?', src: 'Kreativ · Text und eigene Skizze',
  gen: erst<P47>({ d1: 28, d2: 24, h: 132, v: 0.6, tief: 1, o: ord(3, 3) }, () => {
    const [d1, d2] = pick([[28, 24], [38, 28], [24, 28], [28, 38]]);
    return { d1, d2, h: pick([90, 100, 112, 132]), v: pick([0.3, 0.4, 0.5, 0.6]), tief: pick([1, 2]) as 1 | 2, o: ord(3, 3) };
  }),
  text: (p) => { const r = r47(p); return `Motor und Pumpe stehen auf der gleichen ebenen Grundplatte. Ihre Wellenenden zeigen zueinander. Du misst mit dem Höhenreisser von der Platte bis zur Oberkante der Wellen. Motorwelle: ${l(`${fmt(r.k1, 1)} mm`)}, Durchmesser ${l(`${p.d1} mm`)}. Pumpenwelle: ${l(`${fmt(r.k2, 1)} mm`)}, Durchmesser ${l(`${p.d2} mm`)}. An jeder Welle misst du vorne und hinten gleich viel. Von oben gesehen liegen beide auf einer Linie. Zwischen den Wellenenden sind 4 mm Luft. Mach zuerst eine Skizze von der Seite. a) Wie hoch liegt die Achse der Motorwelle? b) Wie hoch liegt die Achse der Pumpenwelle? c) Wie gross ist der Versatz der Achsen? d) Welche Art von Versatz ist das? e) Du willst eine starre Kupplung einbauen. Was machst du zuerst?`; },
  asks: (p) => {
    const r = r47(p), [ti, ho] = p.tief === 1 ? ['Motor', 'Pumpe'] : ['Pumpe', 'Motor'], art = (x: string) => (x === 'Motor' ? 'den Motor' : 'die Pumpe');
    return [
      { k: 'a) Achshöhe Motor', unit: 'mm', v: r.h1, d: 1, tol: 0.0005 },
      { k: 'b) Achshöhe Pumpe', unit: 'mm', v: r.h2, d: 1, tol: 0.0005 },
      { k: 'c) Versatz', unit: 'mm', v: p.v, d: 1, tol: 0.02 },
      W('d) Art', p.o[0], 'radialer Versatz', [
        ['axialer Versatz', 'Axial heisst längs der Achse. Der Spalt von 4 mm ist normal und kein Fehler.'],
        ['winkliger Versatz', 'Jede Welle ist vorne und hinten gleich hoch. Sie steht also nicht schräg.'],
      ]),
      W('e) Zuerst', p.o[1], `Blech unter ${art(ti)} legen`, [
        [`Blech unter ${art(ho)} legen`, `${ho === 'Motor' ? 'Der Motor' : 'Die Pumpe'} steht schon höher. So wird der Versatz grösser.`],
        ['Kupplung fest zusammenziehen', 'Die starre Kupplung biegt dann die Wellen. Bei jeder Umdrehung wechselt die Biegung, Lager und Wellen gehen kaputt.'],
      ]),
    ];
  },
  fehler: (p) => {
    const r = r47(p), falsch = Math.abs(r.k1 - r.k2);
    return [
      { ask: 0, v: r.k1 - p.d1, msg: 'Das ist die Unterkante. Zur Achse geht es nur um den Radius nach unten.' },
      { ask: 1, v: r.k2 - p.d2, msg: 'Das ist die Unterkante. Zur Achse geht es nur um den Radius nach unten.' },
      ...(falsch > 0.01 ? [{ ask: 2, v: falsch, msg: 'Das ist der Unterschied der Oberkanten. Die Wellen sind aber verschieden dick. Vergleiche die Achsen.' }] : []),
    ];
  },
  tipps: () => [
    'Zeichne die Platte, darüber die zwei Wellen mit ihren Mittellinien. Trag die gemessenen Höhen ein.',
    'Achshöhe = Höhe der Oberkante − halber Durchmesser',
    'Parallel verschoben = radial. Schräg zueinander = winklig. Abstand in Längsrichtung = axial.',
  ],
  loesung: (p) => {
    const r = r47(p);
    return [
      `Formel ohne Zahlen: ${eq(l('h') + ' = ' + l('h_o') + ' − ' + l('d') + ' : 2')} (h_o = Höhe der Oberkante, h = Höhe der Achse)`,
      `a) ${eq(`h = ${fmt(r.k1, 1)} mm − ${p.d1} mm : 2 = ${l(`<b>${fmt(r.h1, 1)} mm</b>`)}`)}`,
      `b) ${eq(`h = ${fmt(r.k2, 1)} mm − ${p.d2} mm : 2 = ${l(`<b>${fmt(r.h2, 1)} mm</b>`)}`)}`,
      `c) ${eq(`${fmt(Math.max(r.h1, r.h2), 1)} mm − ${fmt(p.h, 1)} mm = ${l(`<b>${fmt(p.v, 1)} mm</b>`)}`)}`,
      'd) Die Achsen sind parallel, aber verschieden hoch: <b>radialer Versatz</b>.',
      `e) ${p.tief === 1 ? 'Der Motor' : 'Die Pumpe'} steht tiefer. Darunter kommt ein <b>Blech von ${fmt(p.v, 1)} mm</b>. Dann nochmals messen. Starre Kupplungen brauchen fluchtende Wellen.`,
      'Kannst du nicht so genau ausrichten, nimmst du eine Kupplung, die radialen Versatz ausgleicht, zum Beispiel eine elastische.',
    ];
  },
  loesungsbild: (p) => { const r = r47(p); return A.achshoehen(p, { h1: `${fmt(r.h1, 1)} mm`, h2: `${fmt(r.h2, 1)} mm`, v: `${fmt(p.v, 1)} mm` }); },
});

// ---------- ku48: Kupplung aus dem Katalog ----------
// Index 0 passt. 1: M zu klein, 2: dämpft nicht, 3: radialer Versatz zu klein. Werte sind erfunden.
type Kat = [typ: string, M: number, nMax: number, rad: number, daempft: string];
const KAT: { P: number; n: number; K: number; v: number; k: Kat[] }[] = [
  { P: 5.5, n: 1450, K: 1.8, v: 0.3, k: [['elastisch', 80, 5000, 0.5, 'ja'], ['elastisch', 50, 6000, 0.5, 'ja'], ['drehstarr', 120, 6000, 0.6, 'nein'], ['elastisch', 120, 4500, 0.2, 'ja']] },
  { P: 11, n: 960, K: 1.6, v: 0.4, k: [['elastisch', 200, 4000, 0.6, 'ja'], ['elastisch', 150, 4500, 0.5, 'ja'], ['drehstarr', 250, 5000, 0.5, 'nein'], ['elastisch', 250, 3500, 0.3, 'ja']] },
];
type P48 = { i: number; r: number[] };
const m48 = (q: (typeof KAT)[number]) => (q.P * 60000) / (2 * PI * q.n);
const KU48: Task = task<P48>({
  id: 'ku48', karte: 'rechnen', stufe: 3, familie: 'kette', title: 'Kupplung aus dem Katalog wählen', src: 'Kreativ · erfundene Katalogtabelle',
  gen: erst<P48>({ i: 0, r: [1, 2, 0, 3] }, () => ({ i: pick([0, 1]), r: ord(4)[0] })),
  text: (p) => { const q = KAT[p.i]; return `Ein Elektromotor treibt eine Kolbenpumpe. Er gibt ${v(`P = ${fmt(q.P)} kW`)} bei ${v(`n = ${rpm(q.n)}`)} ab. Die Pumpe läuft ruckartig, die Kupplung soll diese Stösse dämpfen. Wegen der Stösse rechnet man mit dem Betriebsfaktor K = ${fmt(q.K)}. Beim Ausrichten bleibt ein radialer Versatz von ${l(`${fmt(q.v)} mm`)}. Im Katalog findest du vier Kupplungen. M, n und der radiale Versatz sind Höchstwerte.` +
    tab(['Typ', 'Bauart', 'M<br>Nm', 'n<br>1/min', 'radial<br>mm'], p.r.map((j, k) => { const c = q.k[j]; return [`K${k + 1}`, c[0], fmt(c[1]), fmt(c[2]), fmt(c[3])]; })) +
    'a) Welches Drehmoment gibt der Motor ab? b) Für welches Drehmoment muss die Kupplung reichen? c) Welcher Typ passt? d) Die Pumpe wird später stärker angetrieben, n und K bleiben. Welche Motorleistung erträgt dieser Typ höchstens?'; },
  asks: (p) => {
    const q = KAT[p.i], M = m48(q), c = q.k;
    const why = [undefined, `M max = ${fmt(c[1][1])} Nm reicht nicht. Nötig sind ${fmt(M * q.K)} Nm. Hast du den Betriebsfaktor vergessen?`, 'Diese Kupplung ist drehstarr. Sie gibt jeden Stoss direkt weiter.', `Sie erträgt nur ${fmt(c[3][3])} mm radialen Versatz. Vorhanden sind ${fmt(q.v)} mm.`];
    return [
      { k: 'a) M Motor', unit: 'Nm', v: M },
      { k: 'b) M_K nötig', unit: 'Nm', v: M * q.K },
      { kind: 'choice' as const, k: 'c) Es passt', opts: ['Typ K1', 'Typ K2', 'Typ K3', 'Typ K4'], a: p.r.indexOf(0), why: p.r.map((j) => why[j]) },
      { k: 'd) P höchstens', unit: 'kW', v: (c[0][1] / q.K) * ((2 * PI * q.n) / 60000), d: 2 },
    ];
  },
  fehler: (p) => {
    const q = KAT[p.i], M = m48(q);
    return [
      { ask: 0, v: M / 60, msg: 'Setze n in 1/s ein: durch 60 teilen.' },
      { ask: 1, v: M / q.K, msg: 'Der Betriebsfaktor macht das nötige Moment grösser: mal K.' },
      { ask: 3, v: (q.k[0][1] * 2 * PI * q.n) / 60000, msg: 'Der Betriebsfaktor gilt auch rückwärts: M max zuerst durch K teilen.' },
    ];
  },
  tipps: () => [
    'M = P : (2 · π · n), mit P in W und n in 1/s.',
    'M_K = K · M. Dann jede Bedingung einzeln prüfen: Moment, Drehzahl, Versatz, Dämpfung. Elastische Kupplungen dämpfen, drehstarre nicht.',
    'Rückwärts: M = M max : K, dann P = M · 2 · π · n.',
  ],
  loesung: (p) => {
    const q = KAT[p.i], M = m48(q), c = q.k[0], P = (c[1] / q.K) * ((2 * PI * q.n) / 60000);
    const ok = (b: boolean) => (b ? 'reicht' : 'zu klein');
    return [
      `Formel ohne Zahlen: ${eq(m('M') + ' = ' + v('P') + ' : (2 · π · ' + v('n') + ')')} und ${eq(m('M_K') + ' = K · ' + m('M'))}`,
      `a) ${eq(`M = ${fmt(q.P * 1000)} W : (2 · π · ${q.n} : 60 s) = ${m(`<b>${fmt(M)} Nm</b>`)}`)}`,
      `b) ${eq(`M_K = ${fmt(q.K)} · ${fmt(M)} Nm = ${m(`<b>${fmt(M * q.K)} Nm</b>`)}`)}`,
      tab(['Typ', 'Moment', 'Versatz', 'dämpft'], p.r.map((j, k) => { const x = q.k[j], z = [`K${k + 1}`, ok(x[1] >= M * q.K), ok(x[3] >= q.v), x[4]]; return j === 0 ? z.map((t) => `<b>${t}</b>`) : z; })),
      `c) Nur <b>Typ K${p.r.indexOf(0) + 1}</b> erfüllt alles. Die Drehzahl ist bei keinem Typ ein Problem.`,
      `d) ${eq(`M = ${fmt(c[1])} Nm : ${fmt(q.K)} = ${m(`${fmt(c[1] / q.K)} Nm`)}`)}, ${eq(`P = ${fmt(c[1] / q.K)} Nm · 2 · π · ${q.n} : 60 s = ${v(`<b>${fmt(P, 2)} kW</b>`)}`)}`,
    ];
  },
});

// ---------- ku49: Kennlinie der Fliehkraftkupplung ----------
type P49 = { i: number; o: number[][] };
const FK = [
  { was: 'eines Mofas', n0: 1000, k: 5, ML: 15, nB: 3000, nL: 2000 },
  { was: 'einer Rüttelplatte', n0: 1500, k: 5, ML: 20, nB: 3500, nL: 2500 },
  { was: 'eines Karts', n0: 1000, k: 8, ML: 24, nB: 3000, nL: 2000 },
];
const mFl = (q: (typeof FK)[number], n: number) => q.k * ((n / 1000) ** 2 - (q.n0 / 1000) ** 2);
const KU49: Task = task<P49>({
  id: 'ku49', karte: 'selbst', stufe: 3, familie: 'bild', title: 'Kennlinie der Fliehkraftkupplung', src: 'Kreativ · Diagramm lesen',
  gen: erst<P49>({ i: 0, o: ord(3) }, () => ({ i: pick([0, 1, 2]), o: ord(3) })),
  draw: (p) => A.fliehKennlinie(FK[p.i]),
  loesungsbild: (p) => A.fliehKennlinie(FK[p.i], true),
  text: (p) => { const q = FK[p.i]; return `Der Motor ${q.was} hat eine Fliehkraftkupplung. Die grüne Linie zeigt, welches Drehmoment sie bei jeder Motordrehzahl höchstens übertragen kann. Die gestrichelte Linie ist das Drehmoment, das die Last zum Losfahren oder Anlaufen braucht. Der Motor wird langsam schneller. a) Ab welcher Drehzahl liegen die Beläge an? b) Ab welcher Drehzahl setzt sich die Last in Bewegung? c) Welches Drehmoment kann die Kupplung bei ${v(rpm(q.nB))} übertragen? d) Wie viel Mal so gross ist das wie das Lastmoment? e) Jemand baut stärkere Zugfedern ein. Wie ändert sich die grüne Linie?`; },
  asks: (p) => {
    const q = FK[p.i], M = mFl(q, q.nB);
    return [
      { k: 'a) n Beläge liegen an', unit: '1/min', v: q.n0, d: 0, tol: 0.06 },
      { k: 'b) n Last bewegt sich', unit: '1/min', v: q.nL, d: 0, tol: 0.05 },
      { k: 'c) M_K', unit: 'Nm', v: M, d: 0, tol: 0.05 },
      { k: 'd) Sicherheit', unit: '', v: M / q.ML, d: 2, tol: 0.08 },
      W('e) Die grüne Linie', p.o[0], 'beginnt weiter rechts', [
        ['beginnt weiter links', 'Stärkere Federn halten die Gewichte länger innen. Es braucht mehr Drehzahl, nicht weniger.'],
        ['bleibt, wo sie ist', 'Die Federn ziehen gegen die Fliehkraft. Ihre Kraft bestimmt, wann die Beläge anliegen.'],
      ]),
    ];
  },
  fehler: (p) => {
    const q = FK[p.i];
    return [
      { ask: 0, v: q.nL, msg: 'Bei dieser Drehzahl reicht das Moment schon für die Last. Die Beläge liegen schon früher an.' },
      { ask: 1, v: q.n0, msg: 'Hier berühren die Beläge erst. Das übertragbare Moment ist noch null.' },
      { ask: 2, v: q.ML, msg: 'Das ist das Lastmoment. Lies auf der grünen Linie ab.' },
      { ask: 3, v: q.ML / mFl(q, q.nB), msg: 'Umgekehrt: Kupplungsmoment durch Lastmoment.' },
    ];
  },
  tipps: () => [
    'Wo beginnt die grüne Linie? Dort ist das übertragbare Moment null.',
    'Die Last bewegt sich, sobald die grüne Linie die gestrichelte Linie erreicht.',
    'Je schneller die Drehung, desto grösser die Fliehkraft. Sie wächst mit dem Quadrat der Drehzahl.',
  ],
  loesung: (p) => {
    const q = FK[p.i], M = mFl(q, q.nB);
    return [
      `Formel ohne Zahlen: ${eq('S = ' + m('M_K') + ' : ' + m('M_L'))} (M_L = Lastmoment, S = Sicherheit)`,
      `a) Die grüne Linie beginnt bei ${v(`<b>${rpm(q.n0)}</b>`)}. Vorher halten die Federn die Gewichte innen.`,
      `b) Schnittpunkt mit der gestrichelten Linie: ${v(`<b>${rpm(q.nL)}</b>`)}. Dazwischen schleift die Kupplung und wird warm.`,
      `c) Bei ${rpm(q.nB)} abgelesen: ${m(`<b>${fmt(M)} Nm</b>`)}`,
      `d) ${eq(`S = ${fmt(M)} Nm : ${q.ML} Nm = <b>${fmt(M / q.ML, 2)}</b>`)}`,
      'e) Stärkere Federn geben erst bei höherer Drehzahl nach. Die Linie <b>beginnt weiter rechts</b>.',
      'Warnung: Lass die Kupplung nicht lange zwischen a) und b) laufen. Sie schleift dort dauernd, wird sehr heiss und die Beläge verbrennen.',
    ];
  },
});

// ---------- ku50: Brechbolzen, Festigkeit aus dem Tabellenbuch ----------
// R_m-Bereiche Automatenstähle, warmgewalzt, +U, TB S. 143
const RM: Record<string, [number, number]> = { '11SMn30': [380, 570], '10S20': [360, 530], '15SMn13': [430, 600], '44SMn28': [630, 820] };
type P50 = { w: string; M: number; r: number };
const r50 = (p: P50) => { const tau = 0.8 * RM[p.w][1], F = (p.M * 1000) / p.r, S = F / tau; return { tau, F, S, d: Math.sqrt((4 * S) / PI) }; };
const KU50: Task = task<P50>({
  id: 'ku50', karte: 'rechnen', stufe: 3, familie: 'umgekehrt', title: 'Brechbolzen: Wie dick an der Kerbe?', src: 'Tabellenbuch Metall S. 143 und S. 379 · eigene Werte',
  gen: erst<P50>({ w: '11SMn30', M: 400, r: 60 }, () => ({ w: pick(['11SMn30', '10S20', '15SMn13']), M: pick([300, 400, 500, 600]), r: pick([50, 60, 80]) })),
  text: (p) => `Eine Brechbolzenkupplung schützt einen Holzhäcksler. Spätestens bei ${m(`M = ${p.M} Nm`)} soll sie trennen. Sie hat <b>einen</b> Bolzen. Er sitzt ${l(`r = ${p.r} mm`)} von der Wellenachse weg und wird in einer Ebene abgeschert. An dieser Stelle hat er eine Kerbe. Er ist aus dem Automatenstahl ${p.w} gedreht (warmgewalzt, unbehandelt, Rundstab 16 mm). Mach zuerst eine Skizze. Die Festigkeit steht hier nicht. Such im Tabellenbuch bei den Automatenstählen die Zugfestigkeit R_m. Damit der Bolzen sicher bricht, nimmst du den grössten Wert. a) R_m max? b) Wie gross ist die maximale Scherfestigkeit? Annahme: Der Bolzen trennt wie ein Blech beim Schneiden. Nimm darum die Formel aus dem Tabellenbuch bei der Schneidkraft. Die Wirkung der Kerbe auf die Festigkeit lassen wir weg. c) Welche Kraft wirkt auf den Bolzen? d) Wie dick darf er an der Kerbe höchstens sein? e) Jemand setzt einen gleich dicken Bolzen aus 44SMn28 ein (auch unbehandelt). Bei welchem Drehmoment bricht dieser spätestens?`,
  asks: (p) => {
    const r = r50(p);
    return [
      { k: 'a) R_m max', unit: 'N/mm²', v: RM[p.w][1], d: 0, exakt: true },
      { k: 'b) τ_aB max', unit: 'N/mm²', v: r.tau, d: 0, tol: 0.005 },
      { k: 'c) F', unit: 'N', v: r.F, d: 0 },
      { k: 'd) d Kerbe', unit: 'mm', v: r.d, d: 2 },
      { k: 'e) M mit 44SMn28', unit: 'Nm', v: (p.M * RM['44SMn28'][1]) / RM[p.w][1], d: 0, tol: 0.02 },
    ];
  },
  fehler: (p) => {
    const r = r50(p);
    return [
      { ask: 0, v: RM[p.w][0], msg: 'Das ist der kleinste Wert. Ein zäher Bolzen mit R_m max würde dann zu spät brechen.' },
      { ask: 1, v: RM[p.w][1] / 0.8, msg: 'Die Scherfestigkeit ist kleiner als die Zugfestigkeit: mal 0,8.' },
      { ask: 2, v: r.F / 2, msg: 'Der Hebelarm ist der Radius r, nicht der Durchmesser.' },
      { ask: 3, v: r.d / 2, msg: 'Das ist der Radius. S = π · d² : 4.' },
      { ask: 3, v: r.S, msg: 'Das ist die Fläche in mm². Rechne noch den Durchmesser aus.' },
    ];
  },
  tipps: () => [
    'In der Tabelle steht ein Bereich, zum Beispiel «von … bis». Der grössere Wert ist R_m max.',
    'F = M : r. Achte auf Nm und mm.',
    'S = F : τ_aB und d = √(4 · S : π). Bei e) ist nur die Festigkeit anders, alles andere bleibt.',
  ],
  loesung: (p) => {
    const r = r50(p), R = RM[p.w][1], R2 = RM['44SMn28'][1];
    return [
      `Formel ohne Zahlen: ${eq('τ_aB = 0,8 · R_m')}, ${eq(f('F') + ' = ' + m('M') + ' : ' + l('r'))}, ${eq('S = ' + f('F') + ' : τ_aB')} und ${eq(l('d') + ' = √(4 · S : π)')}`,
      `a) TB S. 143, ${p.w}, +U: R_m = ${RM[p.w][0]} … ${R} N/mm². Also <b>R_m max = ${R} N/mm²</b>.`,
      `b) TB S. 379, Schneidkraft (Annahme: Trennen wie beim Schneiden): ${eq(`τ_aB max ≈ 0,8 · ${R} N/mm² = <b>${fmt(r.tau)} N/mm²</b>`)}`,
      `c) ${eq(`F = ${fmt(p.M * 1000)} Nmm : ${p.r} mm = ${f(`<b>${fmt(r.F, 0)} N</b>`)}`)}`,
      `d) ${eq(`S = ${fmt(r.F, 0)} N : ${fmt(r.tau)} N/mm² = ${fmt(r.S, 2)} mm²`)}, ${eq(`d = √(4 · ${fmt(r.S, 2)} mm² : π) = ${l(`<b>${fmt(r.d, 2)} mm</b>`)}`)}. Zum Drehen abrunden, nicht aufrunden.`,
      `e) Gleiche Fläche, gleicher Radius: M wächst wie R_m. ${eq(`M = ${p.M} Nm · ${R2} : ${R} = ${m(`<b>${fmt((p.M * R2) / R, 0)} Nm</b>`)}`)}`,
      'Warnung: Ein Ersatzbolzen aus stärkerem Stahl schützt die Maschine nicht mehr. Bau nur den vorgeschriebenen Bolzen ein.',
    ];
  },
  loesungsbild: () => B.gebrochen(),
});

export const ABWECHSLUNG: Task[] = sauber([KU47, KU48, KU49, KU50]);
