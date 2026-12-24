// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Tabelle mit Fehler und Lücke, Tabellenkopf im Tabellenbuch lesen.
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { sauber } from '../../maschinen/hilfe';
import * as A from './bilder-abwechslung';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- eh24: Kisten im Regal, vier Einheiten, Zwischenräume zählen ----------
type P24 = { b: number[]; z: number; B: number };
const w24 = (p: P24) => { const n = p.b.length + 1, ki = p.b.reduce((a, x) => a + x, 0); return { n, ki, br: ki + n * p.z, rest: p.B - ki - n * p.z }; };
const EH24: Task = task<P24>({
  id: 'eh24', karte: 'grund', stufe: 2, familie: 'kette', title: 'Passen die Kisten ins Regal?', src: 'Eigene Aufgabe',
  gen: erst<P24>({ b: [350, 280, 420], z: 20, B: 1200 }, () => {
    for (;;) {
      const b = [pick([250, 300, 350, 380]), pick([240, 280, 320, 360]), pick([330, 420, 450])], p = { b, z: pick([15, 20, 25]), B: pick([1100, 1200, 1250]) };
      const r = w24(p).rest;
      if (r >= 15 && r <= 160) return p;
    }
  }),
  text: (p) => `Ein Regal ist innen ${l(fmt(p.B / 1000, 2) + ' m')} breit. Drei Kisten sollen nebeneinander auf ein Tablar. Sie sind ${l(fmt(p.b[0] / 10) + ' cm')}, ${l(p.b[1] + ' mm')} und ${l(fmt(p.b[2] / 1000, 2) + ' m')} breit. Zwischen den Kisten und auch links und rechts zur Seitenwand braucht es mindestens ${l(fmt(p.z / 10, 1) + ' cm')} Luft. <b>Mach zuerst eine Skizze von vorne.</b> a) Wie viele Zwischenräume gibt es? b) Wie viele mm Breite brauchen Kisten und Zwischenräume zusammen? c) Wie viele mm bleiben im Regal übrig?`,
  asks: (p) => {
    const w = w24(p);
    return [
      { k: 'a) Zwischenräume', unit: '', v: w.n, exakt: true, d: 0 },
      { k: 'b) Breite', unit: 'mm', v: w.br, exakt: true, d: 0 },
      { k: 'c) Rest', unit: 'mm', v: w.rest, exakt: true, d: 0 },
    ];
  },
  fehler: (p) => {
    const w = w24(p);
    return [
      { ask: 0, v: 2, msg: 'Zwischen den Kisten sind es 2. Dazu kommt links und rechts je einer zur Seitenwand.' },
      { ask: 0, v: 3, msg: 'Zähle in der Skizze: Luft, Kiste, Luft, Kiste, Luft, Kiste, Luft.' },
      { ask: 1, v: w.ki, msg: 'Das sind nur die drei Kisten. Die Zwischenräume fehlen.' },
      { ask: 1, v: w.ki + 2 * p.z, msg: 'Auch links und rechts zur Seitenwand braucht es Luft.' },
      { ask: 1, v: w.ki + (w.n * p.z) / 10, msg: 'Die Zwischenräume sind in cm angegeben. Zuerst in mm umrechnen: mal 10.' },
    ];
  },
  tipps: () => [
    'Skizze: zwei Seitenwände, dazwischen drei Rechtecke. Zeichne die Luft dazwischen ein.',
    'Alles in mm umrechnen: cm mal 10, m mal 1000.',
    'Kisten + Anzahl Zwischenräume · Luft. Dann von der Regalbreite abziehen.',
  ],
  loesung: (p) => {
    const w = w24(p);
    return [
      `Formel ohne Zahlen: ${eq('Breite = b_1 + b_2 + b_3 + n · z')}`,
      `a) Skizze: links, zweimal dazwischen, rechts: <b>${w.n} Zwischenräume</b>`,
      `In mm: ${eq(`${fmt(p.b[0] / 10)} cm = ${p.b[0]} mm`)}, ${eq(`${fmt(p.b[2] / 1000, 2)} m = ${p.b[2]} mm`)}, ${eq(`${fmt(p.z / 10, 1)} cm = ${p.z} mm`)}, ${eq(`${fmt(p.B / 1000, 2)} m = ${p.B} mm`)}`,
      `b) ${eq(`${p.b.join(' mm + ')} mm + ${w.n} · ${p.z} mm = <b>${w.br} mm</b>`)}`,
      `c) ${eq(`${p.B} mm − ${w.br} mm = <b>${w.rest} mm</b>`)}. Die Kisten passen.`,
    ];
  },
  loesungsbild: (p) => A.regal({ ...p, rest: `Rest ${w24(p).rest}` }),
});

// ---------- eh25: Drucktabelle mit einem Fehler und einer Lücke ----------
const DRUCK: [string, number][] = [
  ['Druckluft', 6], ['Pneumatikzylinder', 4.5], ['Hydraulikpresse', 160], ['Spannzylinder', 80], ['Hochdruckreiniger', 120], ['Kühlmittelpumpe', 40], ['Autoreifen', 2.5],
];
type P25 = { i: number[]; f: number; g: number; k: number };
const EH25: Task = task<P25>({
  id: 'eh25', karte: 'mech', stufe: 2, familie: 'fehler', title: 'Drucktabelle: ein Fehler, eine Lücke', src: 'Eigene Aufgabe, 1 bar = 0,1 N/mm² = 10 N/cm²',
  gen: erst<P25>({ i: [0, 2, 5, 6], f: 2, g: 1, k: 0.1 }, () => {
    const i = mischen(DRUCK.map((_, n) => n)).slice(0, 4), f = pick([0, 1, 2, 3]);
    return { i, f, g: pick([0, 1, 2, 3].filter((n) => n !== f)), k: pick([0.1, 10]) };
  }),
  text: (p) => 'Für ein Datenblatt hat jemand Drücke umgerechnet.' +
    tab(['', 'bar', 'N/mm²', 'N/cm²'], p.i.map((j, n) => [DRUCK[j][0], fmt(DRUCK[j][1]), fmt((DRUCK[j][1] / 10) * (n === p.f ? p.k : 1), 3), n === p.g ? '?' : fmt(DRUCK[j][1] * 10)])) +
    'Die Spalte «bar» stimmt. In der Spalte «N/mm²» ist ein Wert falsch. a) In welcher Zeile? b) Wie gross ist dort der richtige Wert in N/mm²? c) Welcher Wert gehört an die Stelle mit «?»?',
  asks: (p) => {
    const b = (n: number) => DRUCK[p.i[n]][1];
    return [
      { kind: 'choice', k: 'a) falsche Zeile', opts: p.i.map((j) => DRUCK[j][0]), a: p.f, why: p.i.map((_, n) => (n === p.f ? undefined : `${fmt(b(n))} bar : 10 = ${fmt(b(n) / 10, 3)} N/mm². Diese Zeile stimmt.`)) },
      { k: 'b) richtig', unit: 'N/mm²', v: +(b(p.f) / 10).toFixed(3), exakt: true, d: 3 },
      { k: 'c) Wert bei «?»', unit: 'N/cm²', v: b(p.g) * 10, exakt: true, d: 0 },
    ];
  },
  fehler: (p) => {
    const b = (n: number) => DRUCK[p.i[n]][1];
    return [
      { ask: 1, v: b(p.f) * 10, msg: 'Das ist der Wert in N/cm². Für N/mm² teilst du bar durch 10.' },
      { ask: 1, v: +((b(p.f) / 10) * p.k).toFixed(4), msg: 'Das ist der falsche Wert aus der Tabelle.' },
      { ask: 2, v: b(p.g) / 10, msg: 'Das ist der Wert in N/mm². 1 cm² hat 100 mm², also ist die Zahl in N/cm² 100-mal grösser.' },
      { ask: 2, v: b(p.g), msg: '1 bar sind 10 N/cm², nicht 1 N/cm².' },
    ];
  },
  tipps: () => [
    '1 bar = 0,1 N/mm² = 10 N/cm². Prüfe jede Zeile im Kopf.',
    'bar : 10 gibt N/mm². Das Komma rutscht genau eine Stelle.',
    'bar · 10 gibt N/cm².',
  ],
  loesung: (p) => {
    const b = (n: number) => DRUCK[p.i[n]][1];
    return [
      `Formel ohne Zahlen: ${eq('p in N/mm² = p in bar : 10')} und ${eq('p in N/cm² = p in bar · 10')}`,
      tab(['', 'bar', 'N/mm²', 'N/cm²'], p.i.map((j, n) => [DRUCK[j][0], fmt(b(n)), n === p.f ? `<b>${fmt(b(n) / 10, 3)}</b>` : fmt(b(n) / 10, 3), n === p.g ? `<b>${fmt(b(n) * 10)}</b>` : fmt(b(n) * 10)])),
      `a) Die Zeile <b>${DRUCK[p.i[p.f]][0]}</b> ist um den Faktor 10 falsch.`,
      `b) ${eq(`${fmt(b(p.f))} bar : 10 = <b>${fmt(b(p.f) / 10, 3)} N/mm²</b>`)}`,
      `c) ${eq(`${fmt(b(p.g))} bar · 10 = <b>${fmt(b(p.g) * 10)} N/cm²</b>`)}`,
      'Schnelle Kontrolle: Die Zahl in N/cm² ist immer 100-mal so gross wie die in N/mm², weil 1 cm² = 100 mm².',
    ];
  },
});

// ---------- eh26: Schweissdraht, Tabellenkopf «kg/1000 m» ----------
/** Stahldraht: Durchmesser in mm → m′ in kg/1000 m (TB S. 163) */
const DRAHT: Record<string, number> = { '0.8': 3.95, '1': 6.17, '1.2': 8.88, '1.6': 15.8 };
type P26 = { d: string; m: number; v: number };
const w26 = (p: P26) => { const ms = DRAHT[p.d], L = (p.m * 1000) / ms; return { ms, L, t: L / p.v / 60 }; };
const EH26: Task = task<P26>({
  id: 'eh26', karte: 'zusammen', stufe: 3, familie: 'kette', title: 'Schweissdraht: Wie viele Meter sind auf der Spule?', src: 'Eigene Aufgabe, längenbezogene Masse nach Tabellenbuch S. 163',
  gen: erst<P26>({ d: '1.2', m: 15, v: 8 }, () => ({ d: pick(Object.keys(DRAHT)), m: pick([5, 15, 18]), v: pick([5, 6, 8, 10]) })),
  text: (p) => `Auf einer Spule sind ${p.m} kg Schweissdraht aus Stahl, Durchmesser ${l(`d = ${fmt(+p.d, 1)} mm`)}. Die Schweissmaschine schiebt den Draht mit ${p.v} m/min vor. Such die längenbezogene Masse m′ von Stahldraht im Tabellenbuch. <b>Warnung:</b> Lies die Einheit im Tabellenkopf genau. a) Tabellenwert m′ in kg/1000 m? b) Wie viele Gramm wiegt 1 m Draht? c) Wie viele Meter sind auf der Spule? d) Wie viele Stunden kann man damit ohne Unterbruch schweissen?`,
  asks: (p) => {
    const w = w26(p);
    return [
      { k: 'a) m′', unit: 'kg/1000 m', v: w.ms, exakt: true, d: 2 },
      { k: 'b) Masse von 1 m', unit: 'g', v: w.ms, exakt: true, d: 2 },
      { k: 'c) Länge', unit: 'm', v: w.L, d: 0 },
      { k: 'd) Zeit', unit: 'h', v: w.t, d: 2, tol: 0.02 },
    ];
  },
  fehler: (p) => {
    const w = w26(p);
    return [
      { ask: 1, v: w.ms * 1000, msg: 'In der Tabelle steht kg pro 1000 m, nicht kg pro m. 1 kg pro 1000 m ist gleich 1 g pro 1 m.' },
      { ask: 2, v: p.m / w.ms, msg: 'Das sind 1000-m-Stücke, nicht Meter. Noch mal 1000.' },
      { ask: 2, v: p.m * w.ms, msg: 'Gesucht ist, wie oft 1 m in der ganzen Masse steckt: teilen.' },
      { ask: 3, v: w.L / p.v, msg: 'Das sind Minuten. Für Stunden noch durch 60 teilen.' },
    ];
  },
  tipps: () => [
    'Stichwort «Längenbezogene Masse», Tabelle Stahldraht. Beim Rundstab steht eine andere Einheit im Kopf.',
    'kg durch 1000 und 1000 m durch 1000: Aus kg/1000 m wird g/m, die Zahl bleibt gleich.',
    'Länge = Masse in g : Masse pro m in g. Zeit = Länge : Vorschub, dann min : 60.',
  ],
  loesung: (p) => {
    const w = w26(p);
    return [
      `Formel ohne Zahlen: ${eq(l('l') + ' = m : m′')} und ${eq('t = ' + l('l') + ' : v')}`,
      `a) Tabelle Stahldraht, d = ${fmt(+p.d, 1)} mm: <b>m′ = ${fmt(w.ms, 2)} kg/1000 m</b>`,
      `b) ${eq(`${fmt(w.ms, 2)} kg : 1000 m = ${fmt(w.ms, 2)} · 1000 g : 1000 m = <b>${fmt(w.ms, 2)} g pro m</b>`)}`,
      `c) ${eq(`l = ${p.m * 1000} g : ${fmt(w.ms, 2)} g/m = <b>${fmt(w.L, 0)} m</b>`)}`,
      `d) ${eq(`t = ${fmt(w.L, 0)} m : ${p.v} m/min = ${fmt(w.L / p.v, 0)} min = <b>${fmt(w.t, 2)} h</b>`)}`,
      'Bei dünnem Draht gibt man die Masse pro 1000 m an, damit keine winzigen Zahlen dastehen.',
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([EH24, EH25, EH26]);
