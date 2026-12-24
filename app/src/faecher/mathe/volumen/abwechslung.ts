// Abwechslung Runde 2 (22.12.2026): Drehteil aus dem Text skizzieren, Materialliste mit m′ und m″, Tasche umgekehrt, Füllkurve.
// Basis: Rechenbuch Metall S. 54–60, Tabellenbuch Metall S. 25–27, S. 124 (Dichte), S. 163 (m′, m″). Tabellenwerte am Seitenbild geprüft.
import { task, type Task } from '../../../core/types';
import { l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { OHNE, PI, SKIZZE, Z, bis, tab, u } from '../laengen/abw-hilfe';
import * as A from './bilder-abwechslung';
import { vZyl } from './koerper';

/** Dichte in kg/dm³ (= g/cm³), Tabellenbuch Metall S. 124. */
export const TB124: Record<string, number> = { Aluminium: 2.7, Kupfer: 8.96, Gusseisen: 7.25, Magnesium: 1.74 };

// ---------- vo36: Drehteil aus dem Text, nur Text ----------
type P36 = A.Dreh & { st: string };
const r36 = (p: P36) => { const v = [0, 1, 2].map((i) => vZyl(p.d[i], p.l[i])), b = vZyl(p.db, p.t), V = v[0] + v[1] + v[2] - b, rho = TB124[p.st]; return { v, b, V, rho, m: (V / 1000) * rho }; };
const VO36: Task = task<P36>({
  id: 'vo36', karte: 'zusammen', stufe: 3, familie: 'kette', title: 'Drehteil nach Beschreibung', src: 'Kreativ · Skizze aus dem Text',
  gen: erst<P36>({ d: [50, 36, 24], l: [30, 45, 40], db: 16, t: 40, st: 'Aluminium' }, () => ({ d: pick<[number, number, number]>([[60, 40, 25], [48, 36, 20], [70, 50, 30], [55, 42, 28]]), l: [pick([25, 30, 35]), pick([40, 50, 60]), pick([30, 35, 45])], db: pick([12, 14, 18, 20]), t: pick([20, 40, 45, 50]), st: pick(['Aluminium', 'Kupfer', 'Gusseisen']) })),
  text: (p) => `Ein Drehteil hat drei zylindrische Absätze auf einer Achse. Von links nach rechts: ${l(`⌀ ${p.d[0]} mm`)}, ${l(`${p.l[0]} mm`)} lang; dann ${l(`⌀ ${p.d[1]} mm`)}, ${l(`${p.l[1]} mm`)} lang; dann ${l(`⌀ ${p.d[2]} mm`)}, ${l(`${p.l[2]} mm`)} lang. Von der linken Stirnseite her ist auf der Achse ein Loch ${l(`⌀ ${p.db} mm`)} gebohrt, ${l(`${p.t} mm`)} tief. Der Bohrungsgrund ist flach. Fasen zählen nicht. ${SKIZZE} Zeichne das Teil liegend im Halbschnitt. a) Welche Länge L hat das ganze Teil? b) Wie gross ist das Volumen V? c) Das Teil ist aus ${p.st}. Hol die Dichte ρ aus dem Tabellenbuch (Stichwort: Stoffwerte von festen Stoffen). d) Welche Masse m hat das Teil?`,
  asks: (p) => { const r = r36(p); return [
    { k: 'a) L', unit: 'mm', v: p.l[0] + p.l[1] + p.l[2], exakt: true, d: 0 },
    { k: 'b) V', unit: 'cm³', v: r.V / 1000, d: 1, tol: 0.006 },
    { k: 'c) ρ', unit: 'kg/dm³', v: r.rho, exakt: true, d: p.st === 'Aluminium' ? 1 : 2 },
    { k: 'd) m', unit: 'g', v: r.m, d: 0, tol: 0.01 },
  ]; },
  fehler: (p) => { const r = r36(p); return [
    { ask: 0, v: p.l[0] + p.l[1] + p.l[2] + p.t, msg: 'Die Bohrung geht ins Teil hinein. Sie macht es nicht länger.' },
    { ask: 1, v: (r.V + r.b) / 1000, msg: 'Die Bohrung noch abziehen.' },
    { ask: 1, v: (r.V + 2 * r.b) / 1000, msg: 'Du hast die Bohrung dazugezählt. Sie ist Luft, also abziehen.' },
    { ask: 1, v: (4 * r.V) / 1000, msg: 'Durchmesser statt Radius eingesetzt. A = π · d² : 4.' },
    { ask: 3, v: r.m / r.rho, msg: 'Das ist das Volumen. Für die Masse noch mal ρ.' },
    { ask: 3, v: r.m / 1000, msg: 'Das sind kg. Gefragt sind g.' },
  ]; },
  tipps: () => [
    'Zeichne zuerst die Mittellinie. Setze dann links den dicksten Zylinder an und die zwei anderen daneben. An jedem Absatz gibt es eine Kante.',
    'V = V_1 + V_2 + V_3 − V_B. Jeder Zylinder: π · d² : 4 · Länge. mm³ durch 1000 gibt cm³.',
    'ρ in kg/dm³ ist gleich viel wie g/cm³. Also m in g = V in cm³ · ρ.',
  ],
  loesung: (p) => { const r = r36(p); return [
    OHNE('V = V_1 + V_2 + V_3 − V_B', 'V_1 = [π · d_1²|4] · l_1', 'm = V · ρ'),
    Z('a)', `L = ${p.l.join(' + ')} mm`, `${p.l[0] + p.l[1] + p.l[2]} mm`),
    ...[0, 1, 2].map((i) => Z('', `V_${i + 1} = [π · (${p.d[i]} mm)²|4] · ${p.l[i]} mm`, `${fmt(r.v[i], 0)} mm³`)),
    Z('Bohrung:', `V_B = [π · (${p.db} mm)²|4] · ${p.t} mm`, `${fmt(r.b, 0)} mm³`),
    Z('b)', `V = V_1 + V_2 + V_3 − V_B = ${fmt(r.V, 0)} mm³`, u(r.V / 1000, 'cm³', 1)),
    `c) Tabellenbuch, ${p.st}: <b>ρ = ${fmt(r.rho)} kg/dm³</b> = ${fmt(r.rho)} g/cm³`,
    Z('d)', `m = ${u(r.V / 1000, 'cm³', 1)} · ${fmt(r.rho)} g/cm³`, u(r.m, 'g', 0)),
  ]; },
  loesungsbild: (p) => A.drehteil(p),
});

// ---------- vo37: Materialliste, m′ und m″ aus dem Tabellenbuch ----------
/** m′ in kg/m und m″ in kg/m² für Stahl, Tabellenbuch Metall S. 163. */
export const RUND163: [number, number][] = [[30, 5.55], [16, 1.58], [20, 2.47], [25, 3.85], [40, 9.86], [50, 15.4]];
export const VIERKANT163: [number, number][] = [[25, 4.91], [16, 2.01], [20, 3.14], [30, 7.07], [40, 12.6]];
export const BLECH163: [number, number][] = [[4, 31.4], [2, 15.7], [3, 23.6], [5, 39.3], [6, 47.1]];
type P37 = { i: number; j: number; k: number; n: [number, number]; l: [number, number]; b: [number, number] };
const r37 = (p: P37) => { const [d, m1] = RUND163[p.i], [a, m2] = VIERKANT163[p.j], [s, m3] = BLECH163[p.k], g = [(m1 * p.n[0] * p.l[0]) / 1000, (m2 * p.n[1] * p.l[1]) / 1000, (m3 * p.b[0] * p.b[1]) / 1e6]; return { d, m1, a, m2, s, m3, g, m: g[0] + g[1] + g[2] }; };
const VO37: Task = task<P37>({
  id: 'vo37', karte: 'tabelle', stufe: 2, familie: 'rechnen', title: 'Materialliste: Wie schwer wird das Gestell?', src: 'nach Tabellenbuch Metall, S. 163',
  gen: erst<P37>({ i: 0, j: 0, k: 0, n: [4, 6], l: [750, 420], b: [800, 500] }, () => ({ i: pick([...RUND163.keys()]), j: pick([...VIERKANT163.keys()]), k: pick([...BLECH163.keys()]), n: [pick([2, 3, 4]), pick([4, 6, 8])], l: [pick([600, 700, 850, 900]), pick([350, 400, 450, 550])], b: [pick([600, 700, 900, 1000]), pick([400, 450, 600])] })),
  text: (p) => { const r = r37(p); return `Du planst ein Gestell aus Stahl. Vor dem Transport willst du die Masse wissen. Die Liste ist fertig, es fehlen nur die Tabellenwerte m′ und m″.${tab(['Pos', 'Halbzeug', 'Anzahl', 'Mass (mm)'], [['1', `Rund ⌀ ${r.d}`, String(p.n[0]), `${p.l[0]} lang`], ['2', `Vierkant ${r.a}`, String(p.n[1]), `${p.l[1]} lang`], ['3', `Blech, ${r.s} dick`, '1', `${p.b[0]} × ${p.b[1]}`]])}Hol die drei Werte aus dem Tabellenbuch (Stichwort: Längen- und flächenbezogene Masse). a) m′ für Position 1? b) m′ für Position 2? c) m″ für Position 3? d) Wie gross ist die Masse m des ganzen Gestells?`; },
  asks: (p) => { const r = r37(p); return [
    { k: 'a) m′ Rundstab', unit: 'kg/m', v: r.m1, exakt: true, d: r.m1 > 10 ? 1 : 2 },
    { k: 'b) m′ Vierkantstab', unit: 'kg/m', v: r.m2, exakt: true, d: r.m2 > 10 ? 1 : 2 },
    { k: 'c) m″ Blech', unit: 'kg/m²', v: r.m3, exakt: true, d: 1 },
    { k: 'd) m', unit: 'kg', v: r.m, d: 1, tol: 0.006 },
  ]; },
  fehler: (p) => { const r = r37(p), va = VIERKANT163.find(([a]) => a === r.d)?.[1], ru = RUND163.find(([d]) => d === r.a)?.[1]; return [
    ...(va ? [{ ask: 0, v: va, msg: 'Das ist der Wert für den Vierkantstab. Position 1 ist rund.' }] : []),
    ...(ru ? [{ ask: 1, v: ru, msg: 'Das ist der Wert für den Rundstab. Position 2 ist ein Vierkant.' }] : []),
    { ask: 3, v: r.g[0] / p.n[0] + r.g[1] / p.n[1] + r.g[2], msg: 'Die Spalte «Anzahl» fehlt.' },
    { ask: 3, v: r.g[0] + r.g[1], msg: 'Das Blech fehlt noch.' },
    { ask: 3, v: r.g[0] + r.g[1] + (r.m3 * p.b[0]) / 1000, msg: 'm″ gilt pro m². Zuerst die Blechfläche in m² rechnen.' },
  ]; },
  tipps: () => [
    'Achte auf die richtige Teiltabelle: Rundstab, Vierkantstab und Blech stehen getrennt.',
    'Stäbe: m = m′ · Gesamtlänge in m. Blech: m = m″ · Fläche in m².',
    'Rechne jede Position mit der Anzahl und zähle am Schluss alles zusammen.',
  ],
  loesung: (p) => { const r = r37(p); return [
    OHNE('m = m′ · l · n', 'm = m″ · A'),
    `a) Rundstab ⌀ ${r.d}: <b>m′ = ${fmt(r.m1)} kg/m</b> · b) Vierkantstab ${r.a}: <b>m′ = ${fmt(r.m2)} kg/m</b> · c) Blech ${r.s} mm: <b>m″ = ${fmt(r.m3)} kg/m²</b>`,
    Z('Pos. 1:', `m_1 = ${fmt(r.m1)} kg/m · ${fmt(p.l[0] / 1000, 3)} m · ${p.n[0]}`, u(r.g[0], 'kg')),
    Z('Pos. 2:', `m_2 = ${fmt(r.m2)} kg/m · ${fmt(p.l[1] / 1000, 3)} m · ${p.n[1]}`, u(r.g[1], 'kg')),
    Z('Pos. 3:', `m_3 = ${fmt(r.m3)} kg/m² · ${fmt(p.b[0] / 1000, 3)} m · ${fmt(p.b[1] / 1000, 3)} m`, u(r.g[2], 'kg')),
    Z('d)', `m = ${u(r.g[0], 'kg')} + ${u(r.g[1], 'kg')} + ${u(r.g[2], 'kg')}`, u(r.m, 'kg', 1)),
    ...(r.m > 25 ? ['Warnung: So schwere Teile nicht allein heben. Zu zweit tragen oder den Kran nehmen.'] : []),
  ]; },
  loesungsbild: (p) => { const r = r37(p); return A.halbzeuge(r); },
});

// ---------- vo38: Tasche fräsen, umgekehrt, nur Text ----------
type P38 = { L: number; B: number; H: number; rand: number; R: number; st: string; mz: number };
const r38 = (p: P38) => { const rho = TB124[p.st], V0 = (p.L * p.B * p.H) / 1e6, m0 = V0 * rho, lt = p.L - 2 * p.rand, b = p.B - 2 * p.rand, AT = lt * b - (4 - PI) * p.R ** 2, dV = (m0 - p.mz) / rho; return { rho, V0, m0, lt, b, AT, dV, t: (dV * 1e6) / AT }; };
const VO38: Task = task<P38>({
  id: 'vo38', karte: 'masse', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Leichter fräsen: Wie tief wird die Tasche?', src: 'Kreativ · Umgekehrt gefragt',
  gen: erst<P38>({ L: 200, B: 150, H: 30, rand: 20, R: 10, st: 'Aluminium', mz: 1.5 }, () => bis<P38>(() => ({ L: pick([180, 200, 240, 250]), B: pick([120, 140, 160]), H: pick([25, 30, 35, 40]), rand: pick([15, 20]), R: pick([8, 10, 12.5]), st: pick(['Aluminium', 'Gusseisen', 'Magnesium']), mz: pick([0.8, 1, 1.2, 1.5, 1.8, 2, 2.5, 3, 4, 5, 6]) }), (p) => { const x = r38(p).t / p.H; return x > 0.35 && x < 0.75; })),
  text: (p) => { return `Eine Platte aus ${p.st} ist ${l(`${p.L} mm`)} lang, ${l(`${p.B} mm`)} breit und ${l(`${p.H} mm`)} dick. Sie ist zu schwer. Darum fräst man von oben in der Mitte eine rechteckige Tasche mit ebenem Boden. Rundherum bleibt ein Rand von ${l(`${p.rand} mm`)}. Die vier Ecken der Tasche haben den Radius ${l(`R = ${fmt(p.R)} mm`)}, denn der Schaftfräser ist rund. Am Schluss darf die Platte noch <b>${fmt(p.mz)} kg</b> wiegen. ${SKIZZE} Zeichne die Ansicht von oben und einen Schnitt. a) Hol die Dichte ρ von ${p.st} aus dem Tabellenbuch (Stoffwerte von festen Stoffen). b) Welche Masse hat die volle Platte? c) Wie gross ist die Grundfläche der Tasche? d) Wie tief muss man fräsen?`; },
  asks: (p) => { const r = r38(p); return [
    { k: 'a) ρ', unit: 'kg/dm³', v: r.rho, exakt: true, d: p.st === 'Aluminium' ? 1 : 2 },
    { k: 'b) m voll', unit: 'kg', v: r.m0, d: 2, tol: 0.008 },
    { k: 'c) Grundfläche', unit: 'cm²', v: r.AT / 100, d: 1, tol: 0.003 },
    { k: 'd) t', unit: 'mm', v: r.t, d: 1, tol: 0.02 },
  ]; },
  fehler: (p) => { const r = r38(p); return [
    { ask: 1, v: r.V0, msg: 'Das ist das Volumen in dm³. Noch mal ρ.' },
    { ask: 2, v: (r.lt * r.b) / 100, msg: 'Die runden Ecken fehlen. Dort bleibt etwas Werkstoff stehen.' },
    { ask: 2, v: ((p.L - p.rand) * (p.B - p.rand) - (4 - PI) * p.R ** 2) / 100, msg: 'Der Rand ist auf beiden Seiten. Zweimal abziehen.' },
    { ask: 3, v: ((p.mz / r.rho) * 1e6) / r.AT, msg: 'Das wäre die Tiefe für die Masse, die übrig bleibt. Weg muss der Unterschied: m voll − m Ziel.' },
    { ask: 3, v: p.H - r.t, msg: 'Das ist die Dicke, die unter der Tasche bleibt. Gefragt ist die Tiefe.' },
  ]; },
  tipps: () => [
    'Rechne rückwärts: Wie viel kg müssen weg? Daraus das Volumen, daraus die Tiefe.',
    'Tasche: (Länge − 2 · Rand) · (Breite − 2 · Rand). Von den vier Ecken fällt je Quadrat R · R minus Viertelkreis weg, zusammen 4 · R² − π · R².',
    'ΔV = (m voll − m Ziel) : ρ in dm³. Dann t = ΔV : Grundfläche. Alles in mm: 1 dm³ = 1 000 000 mm³.',
  ],
  loesung: (p) => { const r = r38(p); return [
    OHNE('m = V · ρ', 'ΔV = [m − m_Ziel|ρ]', 't = [ΔV|A_T]'),
    `a) Tabellenbuch, ${p.st}: <b>ρ = ${fmt(r.rho)} kg/dm³</b>`,
    Z('b)', `m = ${fmt(p.L / 100)} dm · ${fmt(p.B / 100)} dm · ${fmt(p.H / 100)} dm · ${fmt(r.rho)} kg/dm³`, u(r.m0, 'kg')),
    Z('c)', `A_T = ${r.lt} mm · ${r.b} mm − (4 − π) · (${fmt(p.R)} mm)² = ${fmt(r.AT, 0)} mm²`, u(r.AT / 100, 'cm²', 1)),
    Z('Weg muss:', `ΔV = [${fmt(r.m0, 2)} kg − ${fmt(p.mz)} kg|${fmt(r.rho)} kg/dm³] = ${fmt(r.dV, 4)} dm³`, `${fmt(r.dV * 1e6, 0)} mm³`),
    Z('d)', `t = [${fmt(r.dV * 1e6, 0)} mm³|${fmt(r.AT, 0)} mm²]`, u(r.t, 'mm', 1)),
    `Kontrolle: Unter der Tasche bleiben ${u(p.H - r.t, 'mm', 1)} stehen. Das geht.`,
    ...(p.st === 'Magnesium' ? ['Warnung: Feine Magnesiumspäne können brennen. Nie mit Wasser löschen.'] : []),
  ]; },
  loesungsbild: (p) => { const r = r38(p); return A.tasche({ L: p.L, B: p.B, H: p.H, l: r.lt, b: r.b, R: p.R, t: r.t }); },
});

// ---------- vo39: Füllkurve ablesen ----------
type P39 = { h1: number; V1: number; h2: number; V2: number; o: number[] };
const r39 = (p: P39) => { const A1 = (p.V1 * 1e6) / p.h1, A2 = (p.V2 * 1e6) / p.h2; return { A1, A2, d1: Math.sqrt((4 * A1) / PI), d2: Math.sqrt((4 * A2) / PI) }; };
const VO39: Task = task<P39>({
  id: 'vo39', karte: 'gleichdick', stufe: 2, familie: 'bild', title: 'Füllkurve: Welche Form hat der Behälter?', src: 'Kreativ · Diagramm auswerten',
  gen: erst<P39>({ h1: 200, V1: 10, h2: 300, V2: 30, o: ord(4)[0] }, () => bis(() => ({ h1: pick([200, 300]), V1: pick([10, 12, 16, 20]), h2: pick([200, 300]), V2: pick([20, 24, 30, 40]), o: ord(4)[0] }), (p) => { const q = p.V2 / p.h2 / (p.V1 / p.h1); return q >= 1.8 && q <= 4; })),
  draw: (p) => A.fuellkurve(p),
  text: () => 'Ein Behälter besteht aus zwei Zylindern, die aufeinander stehen. Er wird langsam mit Wasser gefüllt. Dabei misst man die Füllhöhe h (vom Boden aus) und das Volumen V. Bei K hat die Kennlinie einen Knick, bei E ist der Behälter voll. <b>Skizziere den Behälter zuerst aus der Kurve.</b> a) Was passiert bei K? b) Wie viel Wasser ist bei K im Behälter? c) Welchen Innendurchmesser d_1 hat der untere Zylinder? d) Welchen Innendurchmesser d_2 hat der obere Zylinder?',
  asks: (p) => { const r = r39(p); return [
    W('a) Bei K wird der Behälter …', p.o, 'weiter, die Kurve steigt steiler', [
      ['enger, die Kurve steigt steiler', 'Steiler heisst: mehr Liter pro mm Höhe. Das braucht eine grössere Fläche.'],
      ['weiter, die Kurve steigt flacher', 'Schau die Kurve nach K nochmals an: Sie wird steiler.'],
      ['enger, die Kurve steigt flacher', 'Beides stimmt nicht. Vergleiche die Steigung links und rechts von K.'],
    ]),
    { k: 'b) V bei K', unit: 'l', v: p.V1, d: 0, tol: 0.03 },
    { k: 'c) d_1', unit: 'mm', v: r.d1, d: 0, tol: 0.02 },
    { k: 'd) d_2', unit: 'mm', v: r.d2, d: 0, tol: 0.02 },
  ]; },
  fehler: (p) => { const r = r39(p); return [
    { ask: 1, v: p.V1 + p.V2, msg: 'Das ist der Wert bei E (ganz voll). Gefragt ist K.' },
    { ask: 2, v: r.d1 / 2, msg: 'Das ist der Radius. Gefragt ist der Durchmesser.' },
    { ask: 3, v: Math.sqrt((4 * (p.V1 + p.V2) * 1e6) / (p.h1 + p.h2) / PI), msg: 'Nur den oberen Teil nehmen: Differenzen von K bis E für V und h.' },
    { ask: 3, v: Math.sqrt((4 * (p.V1 + p.V2) * 1e6) / p.h2 / PI), msg: 'Vom Volumen bei E zuerst das Volumen bei K abziehen.' },
    { ask: 3, v: r.d2 / 2, msg: 'Das ist der Radius. Gefragt ist der Durchmesser.' },
  ]; },
  tipps: () => [
    'Bei einem Zylinder gilt V = A · h. Die Steigung der Kurve ist die Grundfläche A.',
    'Lies h und V bei K ab. A_1 = V : h. 1 l = 1 dm³ = 1 000 000 mm³. Dann d = √(4 · A : π).',
    'Oben zählt nur das Stück von K bis E: ΔV = V_E − V_K und Δh = h_E − h_K.',
  ],
  loesung: (p) => { const r = r39(p); return [
    OHNE('A = [ΔV|Δh]', 'd = √[4 · A : π]'),
    'a) Nach K steigt die Kurve steiler. Für gleich viel Höhe braucht es mehr Wasser: Der Behälter wird <b>weiter</b>.',
    `b) Abgelesen bei K: h = ${p.h1} mm, <b>V = ${fmt(p.V1)} l</b> = ${fmt(p.V1 * 1e6, 0)} mm³`,
    Z('c)', `A_1 = [${fmt(p.V1 * 1e6, 0)} mm³|${p.h1} mm]`, `${fmt(r.A1, 0)} mm²`),
    Z('', `d_1 = √[4 · ${fmt(r.A1, 0)} mm² : π]`, `${fmt(r.d1, 0)} mm`),
    Z('d)', `A_2 = [(${fmt(p.V1 + p.V2)} − ${fmt(p.V1)}) l|(${p.h1 + p.h2} − ${p.h1}) mm] = [${fmt(p.V2 * 1e6, 0)} mm³|${p.h2} mm]`, `${fmt(r.A2, 0)} mm²`),
    Z('', `d_2 = √[4 · ${fmt(r.A2, 0)} mm² : π]`, `${fmt(r.d2, 0)} mm`),
  ]; },
  loesungsbild: (p) => { const r = r39(p); return A.stufenbehaelter({ d1: r.d1, h1: p.h1, d2: r.d2, h2: p.h2 }); },
});

export const ABWECHSLUNG: Task[] = sauber([VO36, VO37, VO38, VO39]);
