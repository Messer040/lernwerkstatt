// Abgleich mit dem Arbeitsbuch Physik 2018 (22.12.2026): Zahlenwertgleichung herleiten, Einheitengleichungen, falsch beschriftete Spalte.
// Aufgabenlogik nach 45/15, 45/24, 46/p1–p4 und 48/8. Eigene Situationen und Texte. Basis: Tabellenbuch Metall S. 37.
import { task, type Task } from '../../../core/types';
import { eq, m as mo, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';

const AP = 'nach Arbeitsbuch Physik ';
/** Divisor der Zahlenwertgleichung P = M · n : k (n in 1/min) */
export const divisor = (kW: boolean) => (60 * (kW ? 1000 : 1)) / (2 * Math.PI);

// ---------- p55: Woher kommt die 9550? ----------
const P55 = task({
  id: 'p55', karte: 'kreis', stufe: 2, familie: 'begruenden', title: 'Woher kommt die Zahl 9550?', src: AP + '45/24 und 45/15',
  gen: erst({ kW: true, x: 3, o: ord(4, 4) }, () => ({ kW: pick([true, false]), x: pick([2, 3, 4]), o: ord(4, 4) })),
  text: (p) => `Für Wellen gilt ${eq(`${w('P')} = ${mo('M')} · ω`)} mit P in W, M in N·m und ω in 1/s. Auf Typenschildern steht aber die Drehzahl n in 1/min${p.kW ? ' und die Leistung in kW' : ''}. Du leitest die Gleichung ${eq(`${w('P')} = ${mo('M')} · n : k`)} selber her.<br>`
    + `a) Wie rechnet man ω in 1/s aus n in 1/min? b) Wie gross ist die Zahl k, wenn P in ${p.kW ? 'kW' : 'W'} herauskommen soll? c) Ein Motor dreht ${p.x}-mal so schnell und gibt dabei gleich viel Drehmoment ab. Was macht die Leistung?`,
  asks: (p) => [
    W('a) ω in 1/s', p.o[0], 'ω = 2 · π · n : 60', [
      ['ω = 2 · π · n · 60', 'Pro Sekunde sind es weniger Umdrehungen als pro Minute. Also durch 60, nicht mal 60.'],
      ['ω = π · n : 60', 'Eine volle Umdrehung hat den Winkel 2 · π, nicht π.'],
      ['ω = n : 60', 'Das sind erst die Umdrehungen pro Sekunde. Pro Umdrehung kommt noch 2 · π dazu.'],
    ]),
    { k: 'b) k', unit: '', v: divisor(p.kW), d: p.kW ? 0 : 2, tol: 0.003 },
    W('c) Die Leistung ist', p.o[1], `${p.x}-mal so gross`, [
      ['gleich gross', 'Gleich bleibt nur das Drehmoment. In P = M · n : k steht auch die Drehzahl.'],
      [`${p.x * p.x}-mal so gross`, 'Die Drehzahl kommt nur einmal vor, nicht im Quadrat.'],
      [`${p.x}-mal kleiner`, 'Das gilt für das Drehmoment bei gleicher Leistung. Hier bleibt das Drehmoment gleich.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: 1 / divisor(p.kW), msg: 'Das ist der Kehrwert. In der Gleichung steht «geteilt durch k».' },
    { ask: 1, v: divisor(!p.kW), msg: p.kW ? 'So kommt P in W heraus. Für kW noch durch 1000 teilen, also wird k 1000-mal grösser.' : 'So kommt P in kW heraus. Gefragt ist k für W.' },
    { ask: 1, v: 2 * divisor(p.kW), msg: 'Eine Umdrehung hat den Winkel 2 · π, nicht π.' },
    { ask: 1, v: p.kW ? 60000 : 60, msg: 'Das 2 · π von der Winkelgeschwindigkeit fehlt noch.' },
  ],
  tipps: (p) => [
    'Pro Umdrehung dreht sich die Welle um den Winkel 2 · π. Eine Minute hat 60 Sekunden.',
    'Setze ω aus a) in P = M · ω ein.',
    p.kW ? 'P in W = M · 2 · π · n : 60. Für kW noch durch 1000. Fasse alle festen Zahlen zusammen: k = 60 · 1000 : (2 · π).' : 'P = M · 2 · π · n : 60. Fasse alle festen Zahlen zusammen: k = 60 : (2 · π).',
  ],
  loesung: (p) => [
    `a) ${eq('ω = 2 · π · n : 60')} (n in 1/min, ω in 1/s)`,
    `Einsetzen: ${eq(`${w('P')} = ${mo('M')} · ω = ${mo('M')} · 2 · π · n : 60`)} in W`,
    p.kW ? `b) In kW: ${eq(`${w('P')} = ${mo('M')} · 2 · π · n : (60 · 1000)`)} &nbsp; ${eq(`k = 60 · 1000 : (2 · π) = ${fmt(divisor(true), 1)} ≈ 9550`)}` : `b) ${eq(`k = 60 : (2 · π) = ${fmt(divisor(false), 2)}`)}. In kW wäre k 1000-mal so gross: rund 9550.`,
    `c) M bleibt gleich, n ist ${p.x}-mal so gross. Darum ist die Leistung <b>${p.x}-mal so gross</b>.`,
    'Merke: Die Gleichung mit 9550 gilt nur mit M in N·m, n in 1/min und P in kW. Vergisst du die Zahl, kannst du sie so selber finden.',
  ],
});

// ---------- p56: Einheiten bei Drehbewegung ----------
const P56 = task({
  id: 'p56', karte: 'auswahl', stufe: 2, familie: 'begruenden', title: 'Einheiten prüfen: Leistung und Drehmoment', src: AP + '46/p2 und 46/p3 (eigene Situation)',
  gen: () => ({ P: pick([3, 4, 5.5, 7.5]), n: pick([955, 1450, 2900]), o: ord(5, 5) }),
  text: (p) => `Eine Lernende schreibt zwei Rechnungen auf. Sie prüft zuerst nur die Einheiten, ohne Taschenrechner. a) Was ist gleich viel wie 1 kW? b) Ein Motor gibt P = ${fmt(p.P)} kW bei n = ${p.n} 1/min ab. Welcher Ansatz gibt das Drehmoment M in N·m?`,
  asks: (p) => [
    W('a) 1 kW ist gleich', p.o[0], '1000 N·m/s', [
      ['1000 N·m·s', 'Leistung ist Arbeit pro Sekunde. Die Zeit steht unten, nicht oben.'],
      ['1000 N/s', 'Der Weg fehlt. Arbeit ist Kraft mal Weg: N·m.'],
      ['1000 kg·m/s', 'kg ist die Masse. Für die Leistung braucht es die Kraft in N.'],
      ['3600 kJ/s', '1 kW ist 1 kJ pro Sekunde. Die 3600 gehört zu kWh: 1 kWh = 3600 kJ.'],
    ]),
    W('b) M in N·m', p.o[1], `${fmt(p.P * 1000)} · 60 : (2 · π · ${p.n})`, [
      [`${fmt(p.P * 1000)} · 2 · π · ${p.n} : 60`, 'Das ist P · ω. Umgestellt heisst es aber M = P : ω.'],
      [`${fmt(p.P)} · 60 : (2 · π · ${p.n})`, 'P steht hier in kW. Für N·m muss P in W eingesetzt werden.'],
      [`${fmt(p.P * 1000)} : (2 · π · ${p.n})`, 'n steht noch in 1/min. Für 1/s braucht es n : 60.'],
      [`${fmt(p.P * 1000)} · 60 : (π · ${p.n})`, 'Eine Umdrehung ist 2 · π, nicht π. So kommt das doppelte Moment heraus.'],
    ]),
  ],
  tipps: () => ['1 W = 1 J/s und 1 J = 1 N·m.', 'P = M · 2 · π · n nach M umstellen.', 'Alles in Grundeinheiten: P in W, n in 1/s. n : 60 im Nenner wird zu mal 60 im Zähler.'],
  loesung: (p) => [
    `a) ${eq('1 kW = 1000 W = 1000 J/s = 1000 N·m/s')}`,
    `b) ${eq(`${mo('M')} = ${w('P')} : (2 · π · n)`)} mit P = ${fmt(p.P * 1000)} W und n = ${p.n} : 60 1/s`,
    `Also ${eq(`${mo('M')} = ${fmt(p.P * 1000)} W · 60 s : (2 · π · ${p.n}) = ${mo(fmt((p.P * 60000) / (2 * Math.PI * p.n), 1) + ' N·m')}`)}`,
    `Einheiten: ${eq('W · s = N·m/s · s = N·m')}. Das passt.`,
    `Kontrolle: ${eq(`${mo('M')} = 9550 · ${fmt(p.P)} : ${p.n} = ${fmt((9550 * p.P) / p.n, 1)} N·m`)}`,
  ],
});

// ---------- p57: Falsch beschriftete Spalte ----------
type T57 = { n: number[]; a: number[]; b: number[]; z: number; o: number[][] };
export const best57 = (p: T57) => p.a.reduce((k, x, i) => (p.b[i] / x > p.b[k] / p.a[k] ? i : k), 0);
const k1 = (x: number) => fmt(x, 1), k3 = (x: number) => fmt(x, 3);
const P57 = task<T57>({
  id: 'p57', karte: 'pruefstand', stufe: 3, familie: 'fehler', title: 'Messprotokoll: Was steht wirklich in der Spalte?', src: AP + '48/8 (dort ist die Spalte falsch beschriftet)',
  gen: erst<T57>({ n: [100, 500, 1000, 1500, 2000, 2500], a: [2, 8, 15, 21, 26, 33], b: [1, 5, 10, 17, 23, 27], z: 3, o: ord(4) }, () => {
    const [a, b] = pick([[[3, 10, 18, 25, 32, 40], [1.5, 6.5, 13, 20, 28, 33]], [[2, 6, 12, 18, 24, 30], [1, 4, 9, 15, 20, 24]], [[4, 12, 20, 30, 40, 50], [2, 7.5, 14, 24, 35, 41]]]);
    return { n: pick([[100, 500, 1000, 1500, 2000, 2500], [200, 400, 800, 1200, 1600, 2000]]), a, b, z: pick([1, 2, 3]), o: ord(4) };
  }),
  text: (p) => { const i = best57(p); return 'Eine kleine Turbine wurde auf dem Prüfstand gemessen. Das Protokoll sieht so aus:'
    + `<table class="tabelle"><tr><th>n in 1/min</th><th>Verlustleistung P_V in kW</th><th>P_2 in kW</th></tr>${p.n.map((x, j) => `<tr><td>${x}</td><td>${k1(p.a[j])}</td><td>${k1(p.b[j])}</td></tr>`).join('')}</table>`
    + `Im Datenblatt steht: «Bester Wirkungsgrad ${fmt(p.b[i] / p.a[i], 2)} bei ${p.n[i]} 1/min.» Die Messwerte sind richtig, aber die mittlere Spalte ist falsch beschriftet.<br>`
    + `a) Welchen Wirkungsgrad bekommst du bei ${p.n[i]} 1/min, wenn du der Beschriftung glaubst? b) Was steht wirklich in der mittleren Spalte? c) Wie gross ist der richtige Wirkungsgrad bei ${p.n[p.z]} 1/min? d) Und die richtige Verlustleistung bei ${p.n[p.z]} 1/min?`; },
  asks: (p) => { const i = best57(p); return [
    { k: 'a) η mit falscher Spalte', unit: '', v: p.b[i] / (p.a[i] + p.b[i]), d: 3 },
    W('b) In der Spalte steht', p.o[0], 'die zugeführte Leistung P_1', [
      ['die abgegebene Leistung P_2', 'P_2 steht schon in der rechten Spalte, und die Werte sind verschieden.'],
      ['die zugeführte Arbeit W_1', 'Arbeit hätte die Einheit kWh oder kJ. Hier stehen kW.'],
      ['die Summe aus P_1 und P_V', 'Damit käme beim besten Punkt nicht der Wirkungsgrad vom Datenblatt heraus. Probiere P_2 geteilt durch die Spalte.'],
    ]),
    { k: 'c) η richtig', unit: '', v: p.b[p.z] / p.a[p.z], d: 3 },
    { k: 'd) P_V richtig', unit: 'kW', v: p.a[p.z] - p.b[p.z], d: 1 },
  ]; },
  fehler: (p) => { const i = best57(p); return [
    { ask: 0, v: p.b[i] / p.a[i], msg: 'Das ist schon der richtige Wert. Bei a) nimmst du die Spalte als Verlust: P_1 = P_2 + P_V.' },
    { ask: 2, v: p.b[p.z] / (p.a[p.z] + p.b[p.z]), msg: 'Hier hast du die Spalte noch als Verlust gerechnet. In Wahrheit ist sie P_1.' },
    { ask: 2, v: p.a[p.z] / p.b[p.z], msg: 'Verkehrt geteilt. Der Wirkungsgrad ist immer kleiner als 1.' },
    { ask: 3, v: p.a[p.z] + p.b[p.z], msg: 'Die Verluste sind die Differenz P_1 − P_2, nicht die Summe.' },
    { ask: 3, v: p.a[p.z], msg: 'Das ist die zugeführte Leistung. Zieh P_2 ab.' },
  ]; },
  tipps: () => ['Nimm die Beschriftung zuerst ernst: P_1 = P_2 + P_V und η = P_2 : P_1. Vergleiche mit dem Datenblatt.', 'Probiere dann P_2 geteilt durch die mittlere Spalte. Was fällt dir auf?', 'Ist die Spalte P_1, dann ist P_V = P_1 − P_2.'],
  loesung: (p) => { const i = best57(p), z = p.z; return [
    `a) ${eq(`η = ${w('P_2')} : (${w('P_2')} + ${w('P_V')}) = ${k1(p.b[i])} kW : (${k1(p.b[i])} kW + ${k1(p.a[i])} kW) = ${k3(p.b[i] / (p.a[i] + p.b[i]))}`)}. Das passt nicht zum Datenblatt.`,
    `b) ${eq(`${k1(p.b[i])} kW : ${k1(p.a[i])} kW = ${k3(p.b[i] / p.a[i])}`)}. Das passt. In der Spalte steht <b>die zugeführte Leistung P_1</b>.`,
    `c) ${eq(`η = ${w('P_2')} : ${w('P_1')} = ${k1(p.b[z])} kW : ${k1(p.a[z])} kW = ${k3(p.b[z] / p.a[z])}`)}`,
    `d) ${eq(`${w('P_V')} = ${w('P_1')} − ${w('P_2')} = ${k1(p.a[z])} kW − ${k1(p.b[z])} kW = ${k1(p.a[z] - p.b[z])} kW`)}`,
    'Merke: Auch eine Beschriftung kann falsch sein. Ein bekannter Wert zur Kontrolle deckt den Fehler auf.',
  ]; },
});

export const AUFGABEN_HERLEITEN: Task[] = sauber([P55, P56, P57] as Task[]);
