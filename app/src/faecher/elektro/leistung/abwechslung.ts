// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Betriebs-Tabelle, Prüfstand-Tabelle, Werte aus dem Tabellenbuch, Trafo umgekehrt.
// Tabellenbuch Metall (Ausgabe 2022): Wirkungsgrade S. 37, Stoffwerte S. 124, Typenschild S. 467. Nachgerechnet in tests/abwechslung2-a02-leistung-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, l as sp, m as st, v as le } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { kette } from './bilder';
import { trafoHilfsspule } from './bilder-abwechslung';
import { diagramm, treppe } from './bilder-ap';

const EIGEN = 'Eigene Aufgabe';
const W3 = Math.sqrt(3);
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- el51: zwei Getriebe vergleichen, Wirkungsgrade aus dem Tabellenbuch, nur Text ----------
const ETA_M = 0.85;
const GETR = {
  schnecke: { n: 'Schneckengetriebe (i = 40)', k: 'Schnecke', eta: 0.65 },
  zahnrad: { n: 'Zahnradgetriebe', k: 'Zahnrad', eta: 0.97 },
  kette: { n: 'Kettentrieb', k: 'Kettentrieb', eta: 0.9 },
  riemen: { n: 'Breitkeilriemengetriebe', k: 'Riemen', eta: 0.85 },
};
type G = keyof typeof GETR;
type P51 = { a: G; b: G; P: number; h: number; k: number; v: number };
const w51 = (p: P51) => {
  const a = GETR[p.a], b = GETR[p.b], P1a = p.P / (ETA_M * a.eta), P1b = p.P / (ETA_M * b.eta);
  return { a, b, P1a, P1b, K: (P1a - P1b) * p.h * p.k };
};
const EL51: Task = task<P51>({
  id: 'el51', karte: 'motor', stufe: 3, familie: 'kette', title: 'Welches Getriebe spart Strom?', src: `${EIGEN}, Wirkungsgrade nach Tabellenbuch Metall, S. 37`,
  gen: erst<P51>({ a: 'schnecke', b: 'zahnrad', P: 1.5, h: 2000, k: 0.3, v: 0.4 }, () => {
    const [a, b] = pick([['schnecke', 'zahnrad'], ['schnecke', 'kette'], ['riemen', 'zahnrad']] as [G, G][]);
    return { a, b, P: pick([0.75, 1.1, 1.5, 2.2, 3]), h: pick([1800, 2000, 3500]), k: pick([0.25, 0.28, 0.3]), v: pick([0.3, 0.4, 0.5]) };
  }),
  text: (p) => { const w = w51(p); return `Du konstruierst den Antrieb für ein Förderband (${fmt(p.v)} m/s). Das Band braucht am Antrieb ${le('P_ab = ' + fmt(p.P) + ' kW')}. Ein Drehstrom-Motor treibt über ein Getriebe das Band an. Variante A: <b>${w.a.n}</b>. Variante B: <b>${w.b.n}</b>. Rechne vereinfacht mit einem Wirkungsgrad pro Bauteil. Die Wirkungsgrade fehlen: Hol sie im Tabellenbuch, Tabelle «Wirkungsgrade (Richtwerte)» beim Thema Leistung. Betrieb ${p.h} h pro Jahr, K_p = ${fmt(p.k)} Fr./(kW·h). Zeichne zuerst den Antrieb als Kette mit Kästchen. a) Wirkungsgrad des Drehstrom-Motors? b) Leistung P_1 aus dem Netz bei Variante A? c) P_1 bei Variante B? d) Was spart Variante B pro Jahr?`; },
  asks: (p) => { const w = w51(p); return [
    { k: 'a) η_M', unit: '', v: ETA_M, exakt: true, d: 2 },
    { k: 'b) P_1 Variante A', unit: 'kW', v: w.P1a },
    { k: 'c) P_1 Variante B', unit: 'kW', v: w.P1b },
    { k: 'd) Ersparnis', unit: 'Fr.', v: w.K, tol: 0.03 },
  ]; },
  fehler: (p) => { const w = w51(p); return [
    { ask: 1, v: p.P * ETA_M * w.a.eta, msg: 'Aus dem Netz kommt mehr, nicht weniger. P_1 = P_ab : η.' },
    { ask: 1, v: p.P / w.a.eta, msg: 'Der Motor hat auch Verluste. η = η_M · η_G.' },
    { ask: 1, v: p.P / ETA_M, msg: 'Das ist nur der Motor. Das Getriebe fehlt: η = η_M · η_G.' },
    { ask: 2, v: p.P / w.b.eta, msg: 'Der Motor hat auch Verluste. η = η_M · η_G.' },
    { ask: 3, v: (w.P1a - w.P1b) * p.h, msg: 'Das sind kW·h. Für Franken noch mit K_p rechnen.' },
  ]; },
  tipps: () => ['Kette: Netz → Motor → Getriebe → Band. Du kennst das Ende und suchst den Anfang.', 'η = η_M · η_G, dann P_1 = P_ab : η.', 'Ersparnis = Unterschied der beiden P_1 · Betriebsstunden · K_p. Die Bandgeschwindigkeit brauchst du nicht.'],
  loesung: (p) => { const w = w51(p); return [
    `Formel ohne Zahlen: ${eq(`${le('P_1')} = ${le('P_ab')} : (η_M · η_G)`)} und ${eq('K = ΔP · t · K_p')}`,
    `a) Tabellenbuch, Wirkungsgrade: Drehstrom-Motor <b>η_M = 0,85</b>, ${w.a.n} ${fmt(w.a.eta)}, ${w.b.n} ${fmt(w.b.eta)}.`,
    `b) ${eq(`${le('P_1A')} = ${fmt(p.P)} kW : (0,85 · ${fmt(w.a.eta)}) = <b>${fmt(w.P1a)} kW</b>`)}`,
    `c) ${eq(`${le('P_1B')} = ${fmt(p.P)} kW : (0,85 · ${fmt(w.b.eta)}) = <b>${fmt(w.P1b)} kW</b>`)}`,
    `d) ${eq(`K = (${fmt(w.P1a, 3)} − ${fmt(w.P1b, 3)}) kW · ${p.h} h · ${fmt(p.k)} Fr./(kW·h) = <b>${fmt(w.K, 0)} Fr.</b>`)} pro Jahr`,
    `Ein teureres Getriebe kann sich also lohnen. Die Bandgeschwindigkeit war nicht nötig.`,
  ]; },
  loesungsbild: (p) => { const w = w51(p); return kette([{ name: 'Motor', eta: 'η = 0,85' }, { name: w.a.k, eta: `η = ${fmt(w.a.eta)}` }], [`P_1 = ${fmt(w.P1a)} kW`, 'P_2', `${fmt(p.P)} kW`]); },
});

// ---------- el52: Betriebszustände einer Maschine, Tabelle ----------
type P52 = { P: number[]; t: number[]; d: number; k: number };
const w52 = (p: P52) => {
  const w = p.P.map((x, i) => x * p.t[i]), sum = w[0] + w[1] + w[2], ant = ((w[1] + w[2]) / sum) * 100;
  const dW = (p.t[1] / 2) * (p.P[1] - p.P[2]);
  return { w, sum, ant, dW, K: dW * p.d * p.k };
};
const EL52: Task = task<P52>({
  id: 'el52', karte: 'arbeit', stufe: 2, familie: 'waswaere', title: 'Strom ohne Späne: Fräsmaschine über 24 Stunden', src: `${EIGEN}, eigene Messwerte`,
  gen: erst<P52>({ P: [7.2, 2.6, 0.4], t: [5, 4, 15], d: 220, k: 0.28 }, () => {
    const b = pick([4, 5, 6, 7]), c = pick([2, 3, 4, 5]);
    return { P: [pick([5.5, 6.4, 7.2, 8.5]), pick([2.2, 2.6, 3.1]), pick([0.3, 0.4, 0.5])], t: [b, c, 24 - b - c], d: pick([220, 230]), k: pick([0.25, 0.28, 0.3]) };
  }),
  text: (p) => `Ein Messgerät hat an einem Arbeitstag die Leistung einer CNC-Fräsmaschine aufgezeichnet:${tab(['Zustand', 'P in kW', 't in h'], [['Fräsen', fmt(p.P[0]), String(p.t[0])], ['Betriebsbereit', fmt(p.P[1]), String(p.t[1])], ['Stand-by', fmt(p.P[2]), String(p.t[2])]])}Betriebsbereit heisst: Hydraulik und Kühlung laufen, es wird nicht gefräst. Eine kW·h kostet ${fmt(p.k)} Fr. a) Elektrische Arbeit W an diesem Tag? b) Wie viel Prozent davon braucht die Maschine, ohne zu fräsen? c) Neue Regel: Die Maschine geht früher in Stand-by. Die Zeit «Betriebsbereit» halbiert sich, die andere Hälfte ist dann Stand-by. Wie viele kW·h spart das pro Tag? d) Wie viele Franken in einem Jahr mit ${p.d} Arbeitstagen?`,
  asks: (p) => { const w = w52(p); return [
    { k: 'a) W', unit: 'kW·h', v: w.sum },
    { k: 'b) Anteil ohne Fräsen', unit: '%', v: w.ant, d: 1 },
    { k: 'c) gespart pro Tag', unit: 'kW·h', v: w.dW },
    { k: 'd) gespart pro Jahr', unit: 'Fr.', v: w.K },
  ]; },
  fehler: (p) => { const w = w52(p), s = p.P[0] + p.P[1] + p.P[2]; return [
    { ask: 0, v: (s / 3) * 24, msg: 'Der Mittelwert der drei Leistungen gilt nur, wenn alle gleich lang dauern. Rechne jede Zeile einzeln: P · t.' },
    { ask: 1, v: (w.w[1] / w.sum) * 100, msg: 'Stand-by fehlt noch. Auch dort wird nicht gefräst.' },
    { ask: 1, v: ((p.t[1] + p.t[2]) / 24) * 100, msg: 'Das ist der Anteil der Zeit. Gefragt ist der Anteil der Arbeit W.' },
    { ask: 2, v: (p.t[1] / 2) * p.P[1], msg: 'In dieser Zeit ist die Maschine nicht aus. Sie braucht noch die Stand-by-Leistung.' },
    { ask: 3, v: w.dW * p.d, msg: 'Das sind kW·h pro Jahr. Noch mal K_p rechnen.' },
  ]; },
  tipps: () => ['Jede Zeile ist ein Rechteck im P-t-Diagramm: W = P · t.', 'a) drei Produkte zusammenzählen. b) (Zeile 2 + Zeile 3) : Summe · 100 %.', 'c) halbe Zeit · (P betriebsbereit − P Stand-by).'],
  loesung: (p) => { const w = w52(p); return [
    `Formel ohne Zahlen: ${eq(`${le('W')} = P_1 · t_1 + P_2 · t_2 + P_3 · t_3`)}`,
    `a) ${eq(`W = (${p.P.map((x, i) => `${fmt(x)} · ${p.t[i]}`).join(' + ')}) kW·h = (${w.w.map((x) => fmt(x)).join(' + ')}) kW·h = <b>${fmt(w.sum)} kW·h</b>`)}`,
    `b) ${eq(`(${fmt(w.w[1])} + ${fmt(w.w[2])}) : ${fmt(w.sum)} · 100 % = <b>${fmt(w.ant, 1)} %</b>`)}`,
    `c) ${fmt(p.t[1] / 2)} h lang braucht sie ${fmt(p.P[2])} kW statt ${fmt(p.P[1])} kW: ${eq(`ΔW = ${fmt(p.t[1] / 2)} h · (${fmt(p.P[1])} − ${fmt(p.P[2])}) kW = <b>${fmt(w.dW)} kW·h</b>`)}`,
    `d) ${eq(`K = ${fmt(w.dW)} kW·h · ${p.d} · ${fmt(p.k)} Fr./(kW·h) = <b>${fmt(w.K, 0)} Fr.</b>`)}`,
    'Im Bild ist W die Fläche. Ein breites, niedriges Rechteck kann so viel zählen wie ein hohes, schmales.',
  ]; },
  loesungsbild: (p) => diagramm({
    titel: 'Leistung über 24 Stunden', x: [0, 24, 2, 2], y: [0, 10, 2], xn: 't in h', yn: 'P in kW', fuell: true,
    kurven: [{ pts: treppe([[p.t[0], p.P[0]], [p.t[0] + p.t[1], p.P[1]], [24, p.P[2]]]), farbe: '#c2410c' }],
  }),
});

// ---------- el53: Motor auf dem Prüfstand, Teillast ----------
/** Letzte Zeile = Nennbetrieb. Motor 0: Nennwerte wie Typenschild im Tabellenbuch S. 467, Teillast eigene Werte. */
export const PRUEF = [
  { P: 3, z: [[2.5, 2975, 3.12, 0.45], [5, 2950, 3.68, 0.68], [7.5, 2920, 4.52, 0.8], [9.9, 2890, 5.41, 0.87]] },
  { P: 1.5, z: [[2.5, 1480, 1.83, 0.45], [5, 1465, 2.19, 0.64], [7.5, 1445, 2.63, 0.75], [10, 1425, 3.2, 0.81]] },
];
type P53 = { m: number; k: number; o: number[][] };
export const zeile53 = ([M, n, I, c]: number[]) => { const P1 = (W3 * 400 * I * c) / 1000, P2 = (M * n) / 9550; return { P1, P2, eta: P2 / P1 }; };
const EL53: Task = task<P53>({
  id: 'el53', karte: 'motor', stufe: 3, familie: 'begruenden', title: 'Prüfstand: Was kann der Motor bei wenig Last?', src: `${EIGEN}, Nennwerte 3 kW wie Typenschild im Tabellenbuch Metall, S. 467`,
  gen: erst<P53>({ m: 0, k: 1, o: ord(4) }, () => ({ m: pick([0, 1]), k: pick([0, 1, 2, 3]), o: ord(4) })),
  text: (p) => `Ein Drehstrommotor (${fmt(PRUEF[p.m].P)} kW, 400 V) wird auf dem Prüfstand verschieden stark gebremst. Die unterste Zeile ist der Nennbetrieb.${tab(['M in N·m', 'n in 1/min', 'I in A', 'cos φ'], PRUEF[p.m].z.map((z) => [fmt(z[0]), String(z[1]), fmt(z[2]), fmt(z[3])]))}Werte die Zeile mit <b>M = ${fmt(PRUEF[p.m].z[p.k][0])} N·m</b> aus: a) Leistung P_1 aus dem Netz? b) Leistung P_2 an der Welle? c) Wirkungsgrad η? d) Vergleiche mit einer anderen Zeile. Ein Kollege will «zur Sicherheit» einen viel zu starken Motor einbauen. Was spricht dagegen?`,
  asks: (p) => { const w = zeile53(PRUEF[p.m].z[p.k]); return [
    { k: 'a) P_1', unit: 'kW', v: w.P1 },
    { k: 'b) P_2', unit: 'kW', v: w.P2 },
    { k: 'c) η', unit: '', v: w.eta, tol: 0.02 },
    W('d) Ein zu starker Motor läuft …', p.o[0], 'mit kleinem η und kleinem cos φ', [
      ['mit kleinem η und grossem cos φ', 'Schau die oberste Zeile an: cos φ ist dort am kleinsten.'],
      ['mit grossem η und kleinem cos φ', 'Rechne η für die oberste Zeile: Es ist dort am kleinsten.'],
      ['mit grossem η und grossem cos φ', 'Das gilt nahe am Nennbetrieb, also bei der untersten Zeile.'],
    ]),
  ]; },
  fehler: (p) => { const z = PRUEF[p.m].z[p.k], w = zeile53(z); return [
    { ask: 0, v: (400 * z[2] * z[3]) / 1000, msg: 'Drehstrom: Der Faktor √3 fehlt.' },
    { ask: 0, v: (W3 * 400 * z[2]) / 1000, msg: 'cos φ fehlt. Ohne ihn bekommst du nicht die Wirkleistung.' },
    { ask: 1, v: (z[0] * z[1]) / 1000, msg: 'Drehzahl in 1/min: P_2 = M · n : 9550 (P in kW).' },
    { ask: 2, v: 1 / w.eta, msg: 'Umgekehrt: η = P_2 : P_1. η ist immer kleiner als 1.' },
  ]; },
  tipps: () => ['P_1 ist elektrisch (U, I, cos φ), P_2 ist mechanisch (M, n).', 'P_1 = √3 · U · I · cos φ. P_2 = M · n : 9550 mit M in N·m, n in 1/min, P in kW.', 'Für d) rechne η auch in der obersten und in der untersten Zeile.'],
  loesung: (p) => { const zs = PRUEF[p.m].z, z = zs[p.k], w = zeile53(z); return [
    `Formel ohne Zahlen: ${eq(`${le('P_1')} = √3 · ${sp('U')} · ${st('I')} · cos φ`)}, ${eq(`${le('P_2')} = M · n : 9550`)}, ${eq('η = P_2 : P_1')}`,
    `a) ${eq(`P_1 = √3 · 400 V · ${fmt(z[2])} A · ${fmt(z[3])} = ${fmt(w.P1 * 1000, 0)} W = <b>${fmt(w.P1)} kW</b>`)}`,
    `b) ${eq(`P_2 = ${fmt(z[0])} · ${z[1]} : 9550 = <b>${fmt(w.P2)} kW</b>`)}`,
    `c) ${eq(`η = ${fmt(w.P2, 3)} kW : ${fmt(w.P1, 3)} kW = <b>${fmt(w.eta)}</b>`)}`,
    `d) Alle Zeilen:${tab(['M in N·m', 'P_1 in kW', 'P_2 in kW', 'η', 'cos φ'].map((t) => t.replace(/_(\d)/, '<sub>$1</sub>')), zs.map((y) => { const q = zeile53(y); return [fmt(y[0]), fmt(q.P1), fmt(q.P2), fmt(q.eta), fmt(y[3])]; }))}Bei wenig Last sind <b>η und cos φ klein</b>. Der Motor zieht dann viel Strom für wenig Leistung.`,
    'Merke: Einen Motor so wählen, dass er meistens nahe am Nennbetrieb läuft.',
  ]; },
  loesungsbild: (p) => diagramm({
    titel: 'Wirkungsgrad über dem Drehmoment', x: [0, 12, 2], y: [0, 1, 0.2], xn: 'M in N·m', yn: 'η und cos φ',
    kurven: [
      { pts: PRUEF[p.m].z.map((z) => [z[0], zeile53(z).eta]), farbe: '#c2410c', name: 'η', nx: 10.6, ny: zeile53(PRUEF[p.m].z[3]).eta },
      { pts: PRUEF[p.m].z.map((z) => [z[0], z[3]]), farbe: '#1d5a9e', name: 'cos φ', nx: 3.2, ny: 0.34 },
    ],
  }),
});

// ---------- el54: Wirkungsgrad eines Ofens aus dem Zählerstand, c und Dichte aus dem Tabellenbuch ----------
const C_AL = 0.94, RHO_AL = 2.7;
type P54 = { n: number; a: number; b: number; h: number; t: number; W: number; min: number };
const w54 = (p: P54) => {
  const m = p.n * p.a * p.b * p.h * 1e-6 * RHO_AL, Q = C_AL * m * (p.t - 20);
  return { m, Q, Wk: p.W * 3600, eta: (Q / (p.W * 3600)) * 100 };
};
const EL54: Task = task<P54>({
  id: 'el54', karte: 'arbeit', stufe: 3, familie: 'umgekehrt', title: 'Wie gut ist der Wärmeofen?', src: `${EIGEN}, Stoffwerte nach Tabellenbuch Metall, S. 124`,
  gen: erst<P54>({ n: 4, a: 400, b: 250, h: 30, t: 180, W: 2.1, min: 50 }, () => {
    const q = { n: pick([2, 4, 6]), a: pick([300, 400, 500]), b: pick([200, 250]), h: pick([20, 30, 40]), t: pick([120, 160, 180, 200]), W: 1, min: pick([40, 50, 65]) };
    return { ...q, W: Math.round((w54(q).Q / 3600 / pick([0.5, 0.58, 0.65, 0.72])) * 10) / 10 };
  }),
  text: (p) => `Im Wärmeofen liegen ${p.n} Platten aus reinem Aluminium, jede ${sp(`${p.a} mm × ${p.b} mm × ${p.h} mm`)}. Der Ofen erwärmt sie in ${p.min} min von 20 °C auf ${p.t} °C. Der Stromzähler zeigt dafür ${le('W = ' + fmt(p.W) + ' kW·h')}. Die Dichte und die spezifische Wärmekapazität c holst du aus dem Tabellenbuch (Stoffwerte von festen Stoffen). a) Welchen Wert hat c? b) Welche Masse haben alle Platten zusammen? c) Welche Wärmemenge Q steckt am Schluss in den Platten? d) Welcher Anteil der elektrischen Arbeit kommt in den Platten an?`,
  asks: (p) => { const w = w54(p); return [
    { k: 'a) c', unit: 'kJ/(kg·K)', v: C_AL, exakt: true, d: 2 },
    { k: 'b) m', unit: 'kg', v: w.m },
    { k: 'c) Q', unit: 'kJ', v: w.Q },
    { k: 'd) η', unit: '%', v: w.eta, tol: 0.02, d: 1 },
  ]; },
  fehler: (p) => { const w = w54(p); return [
    { ask: 0, v: 0.39, msg: '0,39 kJ/(kg·K) ist Kupfer. Schau die Zeile Aluminium an.' },
    { ask: 0, v: 204, msg: '204 ist die Wärmeleitfähigkeit. Du brauchst die Spalte «Mittlere spezif. Wärmekapazität».' },
    { ask: 1, v: w.m / p.n, msg: 'Das ist nur eine Platte.' },
    { ask: 2, v: C_AL * w.m * p.t, msg: 'Es zählt die Temperaturdifferenz: Endtemperatur minus 20 °C.' },
    { ask: 3, v: (w.Q / p.W), msg: 'Zuerst gleiche Einheiten: 1 kW·h = 3600 kJ.' },
    { ask: 3, v: (w.Wk / w.Q) * 100, msg: 'Umgekehrt: abgegeben (Q) durch zugeführt (W).' },
  ]; },
  tipps: () => ['Zugeführt ist W aus dem Zähler. Genutzt ist Q in den Platten.', 'Volumen in dm³ rechnen (1 dm = 100 mm), dann m = ρ · V. Q = c · m · Δt.', 'W in kJ: mal 3600. Dann η = Q : W. Die Heizzeit brauchst du nicht.'],
  loesung: (p) => { const w = w54(p); return [
    `Formel ohne Zahlen: ${eq('m = ρ · V')}, ${eq('Q = c · m · Δt')}, ${eq('η = Q : W')}`,
    `a) Tabellenbuch, Aluminium: <b>c = 0,94 kJ/(kg·K)</b>, ρ = 2,7 kg/dm³`,
    `b) ${eq(`m = 2,7 kg/dm³ · ${p.n} · ${fmt(p.a / 100)} dm · ${fmt(p.b / 100)} dm · ${fmt(p.h / 100)} dm = <b>${fmt(w.m)} kg</b>`)}`,
    `c) ${eq(`Q = 0,94 kJ/(kg·K) · ${fmt(w.m)} kg · ${p.t - 20} K = <b>${fmt(w.Q, 0)} kJ</b>`)}`,
    `d) ${eq(`W = ${fmt(p.W)} kW·h · 3600 kJ/(kW·h) = ${fmt(w.Wk, 0)} kJ`)}, ${eq(`η = ${fmt(w.Q, 0)} kJ : ${fmt(w.Wk, 0)} kJ · 100 % = <b>${fmt(w.eta, 1)} %</b>`)}`,
    `Der Rest heizt den Ofen selbst und die Halle. Die ${p.min} min braucht man nicht: Der Zähler hat die Zeit schon eingerechnet.`,
  ]; },
  loesungsbild: (p) => { const w = w54(p); return kette([{ name: 'Wärmeofen', eta: `η = ${fmt(w.eta, 1)} %` }], [`W = ${fmt(w.Wk, 0)} kJ`, `Q = ${fmt(w.Q, 0)} kJ`]); },
});

// ---------- el55: Transformator ohne Typenschild, Hilfswicklung ----------
type P55 = { nH: number; uw: number; U2: number; P: number; o: number[][] };
const w55 = (p: P55) => ({ UH: p.nH * p.uw, N1: 230 / p.uw, N2: p.U2 / p.uw, I2: p.P / p.U2 });
const EL55: Task = task<P55>({
  id: 'el55', karte: 'trafo', stufe: 2, familie: 'umgekehrt', title: 'Trafo ohne Typenschild: Windungen herausfinden', src: EIGEN,
  gen: erst<P55>({ nH: 10, uw: 0.25, U2: 24, P: 60, o: ord(3) }, () => ({ nH: pick([8, 10, 12, 20]), uw: pick([0.2, 0.25, 0.4]), U2: pick([12, 24, 48]), P: pick([60, 96, 120]), o: ord(3) })),
  text: (p) => { const w = w55(p); return `Bei einem alten Transformator fehlt das Typenschild. Die Elektrofachkraft wickelt aussen auf den Eisenkern ${p.nH} Windungen isolierten Draht als Hilfsspule. Dann legt sie die Primärspule an ${sp('U_1 = 230 V')}. Gemessen: Hilfsspule ${sp('U_H = ' + fmt(w.UH) + ' V')}, Sekundärspule ${sp('U_2 = ' + p.U2 + ' V')}. <b>Warnung:</b> 230 V sind lebensgefährlich, so etwas macht nur die Elektrofachkraft. Verluste werden nicht berücksichtigt. Skizziere zuerst den Eisenkern mit den drei Spulen. a) Wie viele Volt entstehen pro Windung? b) Wie viele Windungen N_1 hat die Primärspule? c) Wie viele Windungen N_2 hat die Sekundärspule? d) Welchen Strom liefert die Sekundärspule bei ${le('P = ' + p.P + ' W')}? e) Welche Spule hat den dickeren Draht?`; },
  asks: (p) => { const w = w55(p); return [
    { k: 'a) Spannung pro Windung', unit: 'V', v: p.uw, d: 2 },
    { k: 'b) N_1', unit: 'Windungen', v: w.N1 },
    { k: 'c) N_2', unit: 'Windungen', v: w.N2 },
    { k: 'd) I_2', unit: 'A', v: w.I2 },
    W('e) Dickerer Draht', p.o[0], 'Sekundärspule: Sie führt den grösseren Strom', [
      ['Primärspule: Sie führt den grösseren Strom', 'P ist auf beiden Seiten gleich. Bei 230 V reicht ein kleiner Strom.'],
      ['Primärspule: Sie hat die grössere Spannung', 'Die Drahtdicke richtet sich nach dem Strom. Für die Spannung zählt die Isolation.'],
    ]),
  ]; },
  fehler: (p) => { const w = w55(p); return [
    { ask: 0, v: p.nH / w.UH, msg: 'Das sind Windungen pro Volt. Gefragt ist Volt pro Windung: U_H : N_H.' },
    { ask: 1, v: 230 * p.uw, msg: 'Umgekehrt: Je mehr Volt, desto mehr Windungen. N_1 = U_1 : (Volt pro Windung).' },
    { ask: 2, v: p.U2 * p.uw, msg: 'Umgekehrt: N_2 = U_2 : (Volt pro Windung).' },
    { ask: 3, v: p.P / 230, msg: 'Das ist der Strom in der Primärspule. Die Sekundärspule liegt an U_2.' },
  ]; },
  tipps: () => ['Durch alle Spulen geht das gleiche Magnetfeld. Darum hat jede Windung gleich viel Spannung.', 'Volt pro Windung = U_H : N_H.', 'N = U : (Volt pro Windung). I_2 = P : U_2.'],
  loesung: (p) => { const w = w55(p); return [
    `Formel ohne Zahlen: ${eq(`${sp('U_1')} : N_1 = ${sp('U_2')} : N_2 = ${sp('U_H')} : N_H`)}`,
    `a) ${eq(`${fmt(w.UH)} V : ${p.nH} = <b>${fmt(p.uw)} V</b>`)} pro Windung`,
    `b) ${eq(`N_1 = 230 V : ${fmt(p.uw)} V = <b>${fmt(w.N1)}</b>`)}`,
    `c) ${eq(`N_2 = ${p.U2} V : ${fmt(p.uw)} V = <b>${fmt(w.N2)}</b>`)}`,
    `d) ${eq(`${st('I_2')} = P : U_2 = ${p.P} W : ${p.U2} V = <b>${fmt(w.I2)} A</b>`)}`,
    `e) Primär fliessen nur ${eq(`${p.P} W : 230 V = ${fmt(p.P / 230)} A`)}. Den dickeren Draht hat <b>die Sekundärspule</b>. Daran erkennt man sie auch von aussen.`,
  ]; },
  loesungsbild: (p) => { const w = w55(p); return trafoHilfsspule({ NH: `N_H = ${p.nH}`, UH: `${fmt(w.UH)} V`, U1: '230 V', U2: `${p.U2} V`, N1: `N_1 = ${fmt(w.N1)}`, N2: `N_2 = ${fmt(w.N2)}`, I1: `${fmt(p.P / 230)} A`, I2: `${fmt(w.I2)} A` }); },
});

export const ABWECHSLUNG: Task[] = sauber([EL51, EL52, EL53, EL54, EL55]);
