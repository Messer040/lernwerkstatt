// Abwechslung Runde 2 (22.12.2026): Formel im Tabellenbuch Metall suchen und umstellen (S. 31, 51, 124–125), Tabelle mit Lücken, Text mit eigener Skizze.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { alsHtml } from '../formelsatz';
import * as A from './bilder-abwechslung';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- fu32: Durchmesseränderung, nach Δt umstellen, α_l aus dem Tabellenbuch ----------
/** Längenausdehnungskoeffizient α_l in 10⁻⁶/K (TB S. 124–125) */
const STOFF: [string, number][] = [['Aluminium', 23.8], ['Gusseisen', 10.5], ['unlegiertem Stahl', 11.9]];
type P32 = { i: number; d: number; dd: number; o: number[][] };
const w32 = (p: P32) => { const a = STOFF[p.i][1], dt = p.dd / (p.d * a * 1e-6); return { a, dt, t2: dt + 20 }; };
const FU32: Task = task<P32>({
  id: 'fu32', karte: 'umstellen', stufe: 3, familie: 'umgekehrt', title: 'Gehäuse wärmen, damit das Lager passt', src: 'Eigene Aufgabe, Formel und α_l nach Tabellenbuch S. 51 und 124–125',
  gen: erst<P32>({ i: 0, d: 62, dd: 0.08, o: ord(4) }, () => {
    for (;;) { const p = { i: pick([0, 1, 2]), d: pick([52, 62, 72, 80, 90, 100]), dd: pick([0.05, 0.06, 0.08, 0.1]), o: ord(4) }, { dt } = w32(p); if (dt >= 30 && dt <= 110) return p; }
  }),
  text: (p) => `Ein Wälzlager soll in ein Gehäuse aus ${STOFF[p.i][0]}. Damit es ohne Kraft hineingeht, muss die Bohrung ⌀${p.d} mm um ${fmt(p.dd, 2)} mm grösser werden. Man wärmt das Gehäuse, das Lager bleibt bei 20 °C. Such im Tabellenbuch die Formel für die «Durchmesseränderung» und den Längenausdehnungskoeffizienten α_l. <b>Warnung:</b> Heisses Gehäuse nur mit Handschuhen anfassen. a) Wie heisst die Formel, umgestellt nach Δt? b) α_l in 10⁻⁶ pro K? c) Um wie viele K muss das Gehäuse wärmer werden? d) Welche Temperatur hat es dann, wenn es vorher auch 20 °C hatte?`,
  asks: (p) => {
    const w = w32(p);
    return [
      W('a) Formel nach Δt', p.o[0], 'Δt = Δd : (α_l · d_1)', [
        ['Δt = (α_l · d_1) : Δd', 'Das ist der Kehrwert. Probe: Grösseres Δd muss mehr Erwärmung brauchen.'],
        ['Δt = Δd · α_l · d_1', 'α_l und d_1 stehen bei Δt als Faktoren. Man bringt sie durch Teilen weg.'],
        ['Δt = (Δd · d_1) : α_l', 'd_1 steht falsch. Auch durch d_1 muss man teilen.'],
      ]),
      { k: 'b) α_l', unit: '10⁻⁶/K', v: w.a, exakt: true, d: 1 },
      { k: 'c) Δt', unit: 'K', v: w.dt, d: 1 },
      { k: 'd) Temperatur', unit: '°C', v: w.t2, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w32(p);
    return [
      { ask: 1, v: w.a * 1e-6, msg: 'Das ist der Wert in 1/K. Gefragt ist die Zahl vor 10⁻⁶: Komma 6 Stellen nach rechts.' },
      { ask: 2, v: p.dd / (p.d / 2) / (w.a * 1e-6), msg: 'In der Formel steht der Durchmesser, nicht der Radius.' },
      { ask: 3, v: w.dt, msg: 'Das ist die Erwärmung. Die Starttemperatur von 20 °C kommt dazu.' },
    ];
  },
  tipps: () => [
    'Stichwort «Längenänderung, Durchmesseränderung» in der Wärmetechnik. α_l steht bei den Stoffwerten.',
    'Grundformel: Δd = α_l · d_1 · Δt. Beide Seiten durch (α_l · d_1) teilen.',
    'α_l mit Zehnerpotenz eintippen, z. B. 23,8 · 10⁻⁶. Den Nenner in Klammern setzen.',
  ],
  loesung: (p) => {
    const w = w32(p);
    return [
      `Formel ohne Zahlen: ${eq('Δd = α_l · d_1 · Δt')} &nbsp;| : (α_l · d_1)`,
      `a) ${eq(alsHtml('Δt = [Δd|α_l · d_1]'))}, in einer Zeile: <b>Δt = Δd : (α_l · d_1)</b>`,
      `b) Tabellenbuch, Stoffwerte: ${eq(`α_l = ${(w.a / 1e6).toFixed(7).replace('.', ',')} 1/K = <b>${fmt(w.a, 1)} · 10⁻⁶ 1/K</b>`)}`,
      `c) ${eq(alsHtml(`Δt = [${fmt(p.dd, 2)} mm|${fmt(w.a, 1)} · 10⁻⁶ 1/K · ${p.d} mm]`) + ` = <b>${fmt(w.dt, 1)} K</b>`)}`,
      `d) ${eq(`t_2 = 20 °C + ${fmt(w.dt, 1)} K = <b>${fmt(w.t2, 1)} °C</b>`)}`,
      'Je kleiner α_l, desto heisser muss das Gehäuse werden. Eine Bohrung wird beim Wärmen grösser, nicht kleiner.',
    ];
  },
});

// ---------- fu33: Schnittgeschwindigkeit, in jeder Zeile fehlt etwas anderes ----------
type P33 = { d1: number; n1: number; d2: number; v2: number; n3: number; v3: number };
const w33 = (p: P33) => ({ v: (Math.PI * p.d1 * p.n1) / 1000, n: (p.v2 * 1000) / (Math.PI * p.d2), d: (p.v3 * 1000) / (Math.PI * p.n3) });
const FU33: Task = task<P33>({
  id: 'fu33', karte: 'umstellen', stufe: 2, familie: 'umgekehrt', title: 'Drehtabelle: Jede Zeile hat eine Lücke', src: 'Eigene Aufgabe, Formel nach Tabellenbuch S. 31',
  gen: erst<P33>({ d1: 40, n1: 800, d2: 25, v2: 120, n3: 500, v3: 80 }, () => ({ d1: pick([30, 40, 50, 60]), n1: pick([600, 800, 1000, 1200]), d2: pick([16, 20, 25, 32]), v2: pick([90, 110, 120, 150]), n3: pick([355, 500, 710]), v3: pick([70, 80, 100, 120]) })),
  text: (p) => 'Eine Tabelle für das Drehen ist nicht fertig.' +
    tab(['Teil', 'd in mm', 'n in 1/min', 'v_c in m/min'], [['Bolzen', String(p.d1), String(p.n1), 'a) ?'], ['Buchse', String(p.d2), 'b) ?', String(p.v2)], ['Flansch', 'c) ?', String(p.n3), String(p.v3)]]) +
    'Such die Formel im Tabellenbuch (Stichwort «Schnittgeschwindigkeit»). Stell sie für jede Zeile passend um und fülle die drei Lücken. Achte auf mm und m.',
  asks: (p) => {
    const w = w33(p);
    return [
      { k: 'a) v_c', unit: 'm/min', v: w.v, d: 1 },
      { k: 'b) n', unit: '1/min', v: w.n, d: 0 },
      { k: 'c) d', unit: 'mm', v: w.d, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w33(p);
    return [
      { ask: 0, v: (p.d1 * p.n1) / 1000, msg: 'π fehlt. Pro Umdrehung ist der Weg der Umfang π · d.' },
      { ask: 0, v: w.v / 60, msg: 'Nicht durch 60 teilen. n ist pro Minute, v_c auch.' },
      { ask: 1, v: (p.v2 * 1000) / p.d2, msg: 'π fehlt im Nenner.' },
      { ask: 1, v: (p.v2 * 1000 * Math.PI) / p.d2, msg: 'π steht im Nenner. Am Rechner Klammern setzen: v_c : (π · d).' },
      { ask: 2, v: (p.v3 * 1000) / p.n3, msg: 'π fehlt im Nenner. Das ist der Umfang, nicht der Durchmesser.' },
    ];
  },
  tipps: () => [
    'v_c = π · d · n. Der Durchmesser gehört in m, dann stimmt m/min.',
    'Nach n: beide Seiten durch (π · d) teilen. Nach d: beide Seiten durch (π · n) teilen.',
    'Bei c) kommt der Durchmesser in m heraus. Mal 1000 gibt mm.',
  ],
  loesung: (p) => {
    const w = w33(p);
    return [
      `Formel ohne Zahlen: ${eq('v_c = π · d · n')}, ${eq(alsHtml('n = [v_c|π · d]'))}, ${eq(alsHtml('d = [v_c|π · n]'))}`,
      `a) ${eq(`v_c = π · ${fmt(p.d1 / 1000, 3)} m · ${p.n1} 1/min = <b>${fmt(w.v, 1)} m/min</b>`)}`,
      `b) ${eq(alsHtml(`n = [${p.v2} m/min|π · ${fmt(p.d2 / 1000, 3)} m]`) + ` = <b>${fmt(w.n, 0)} 1/min</b>`)}`,
      `c) ${eq(alsHtml(`d = [${p.v3} m/min|π · ${p.n3} 1/min]`) + ` = ${fmt(w.d / 1000, 4)} m = <b>${fmt(w.d, 1)} mm</b>`)}`,
      'Eine Formel reicht für alle drei Zeilen. Du musst nur wissen, wie man sie umstellt.',
    ];
  },
});

// ---------- fu34: Fass läuft in die Wanne, V = A · h zweimal nach h ----------
type P34 = { V: number; d: number; b: number };
const HW = 150, LW = 800;
const w34 = (p: P34) => { const A1 = (Math.PI * p.d * p.d) / 4, A2 = LW * p.b; return { A1, A2, h1: (p.V * 1e6) / A1, h2: (p.V * 1e6) / A2, Vm: (A2 * HW) / 1e6 }; };
const FU34: Task = task<P34>({
  id: 'fu34', karte: 'umstellen', stufe: 2, familie: 'kette', title: 'Altöl: Wie hoch steht es?', src: 'Eigene Aufgabe',
  gen: erst<P34>({ V: 40, d: 350, b: 400 }, () => ({ V: pick([25, 30, 35, 40]), d: pick([300, 320, 350, 380]), b: pick([400, 500]) })),
  text: (p) => `In einem runden Fass (Innendurchmesser ${p.d} mm, steht aufrecht) sind ${p.V} l Altöl. Das Fass bekommt ein Leck. Alles Öl läuft in eine rechteckige Auffangwanne. Sie ist innen ${LW} mm lang, ${p.b} mm breit und ${HW / 10} cm hoch. <b>Mach zuerst eine Skizze</b> von Fass und Wanne und trag die Masse ein. a) Wie hoch stand das Öl im Fass? b) Wie hoch steht es in der Wanne? c) Wie viele Liter hätten in der Wanne höchstens Platz?`,
  asks: (p) => {
    const w = w34(p);
    return [
      { k: 'a) h im Fass', unit: 'mm', v: w.h1, d: 0 },
      { k: 'b) h in der Wanne', unit: 'mm', v: w.h2, d: 1 },
      { k: 'c) V höchstens', unit: 'l', v: w.Vm, exakt: true, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w34(p);
    return [
      { ask: 0, v: w.h1 / 4, msg: 'Du hast mit dem Durchmesser statt mit dem Radius gerechnet: A = π · d² : 4 (oder π · r²).' },
      { ask: 0, v: (p.V * 1e6) / (Math.PI * p.d), msg: 'Das ist durch den Umfang geteilt. Die Grundfläche ist π · d² : 4.' },
      { ask: 1, v: w.h1, msg: 'Die Wanne hat eine andere Grundfläche. Das Volumen bleibt gleich, die Höhe nicht.' },
      { ask: 2, v: w.Vm / 10, msg: 'Die Höhe ist in cm angegeben. In mm umrechnen: mal 10.' },
    ];
  },
  tipps: () => [
    'Das Volumen bleibt gleich. Für Fass und Wanne gilt: V = A · h.',
    'Nach h umstellen: h = V : A. Fass: A = π · d² : 4. Wanne: A = Länge · Breite.',
    '1 l = 1 dm³ = 1 000 000 mm³.',
  ],
  loesung: (p) => {
    const w = w34(p);
    return [
      `Formel ohne Zahlen: ${eq('V = A · h')} &nbsp;| : A, also ${eq(alsHtml('h = [V|A]'))}`,
      `${eq(`V = ${p.V} l = ${p.V} dm³ = ${p.V} · 10⁶ mm³`)}`,
      `a) ${eq(alsHtml(`A = [π · (${p.d} mm)²|4]`) + ` = ${fmt(w.A1, 0)} mm²`)}, ${eq(alsHtml(`h = [${p.V} · 10⁶ mm³|${fmt(w.A1, 0)} mm²]`) + ` = <b>${fmt(w.h1, 0)} mm</b>`)}`,
      `b) ${eq(`A = ${LW} mm · ${p.b} mm = ${fmt(w.A2)} mm²`)}, ${eq(alsHtml(`h = [${p.V} · 10⁶ mm³|${fmt(w.A2)} mm²]`) + ` = <b>${fmt(w.h2, 1)} mm</b>`)}`,
      `c) ${eq(`V = ${fmt(w.A2)} mm² · ${HW} mm = ${fmt(w.Vm)} · 10⁶ mm³ = <b>${fmt(w.Vm)} l</b>`)}. Das Öl hat Platz.`,
      'Grosse Grundfläche heisst kleine Höhe. Das Produkt A · h bleibt gleich.',
    ];
  },
  loesungsbild: (p) => { const w = w34(p); return A.fassUndWanne({ d: p.d, h1: w.h1, l: LW, h2: w.h2, hw: HW, t1: `${fmt(w.h1, 0)}`, t2: `${fmt(w.h2, 0)}` }); },
});

export const ABWECHSLUNG: Task[] = sauber([FU32, FU33, FU34]);
