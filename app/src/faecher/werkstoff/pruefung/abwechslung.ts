// Abwechslung Runde 2 (22.12.2026): ganze Messreihen auswerten, Probe zur Prüfmaschine wählen, Kennwerte aus dem Tabellenbuch.
// Basis: Tabellenbuch Metall S. 48 (σ_bW), 139 und 142 (Stähle), 205 (Zugproben), 206 (Kerbschlag, Umlaufbiegen), 207 (Brinell). Eigene Messwerte.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { C } from '../../../core/draw/svg';
import { linien } from '../../mathe/diagramme/bilder';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import { bruchdehnung, hbw, s0 } from './rechnen';

const FOZ = 'Formel ohne Zahlen: ', G = 9.81;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- wp61: Zugversuch von null bis Bruch ----------
/** Baustähle nach TB S. 139: [Name, R_m von, R_m bis, R_e bis 16 mm, A]. */
export const BAU: [string, number, number, number, number][] = [['S235JR', 360, 510, 235, 26], ['S275JR', 410, 560, 275, 23], ['S355JR', 470, 630, 355, 22], ['E335', 570, 710, 335, 16]];
/** Kräfte in kN und Verlängerung in mm (d0 = 10, L0 = 50), Lu nach dem Bruch. */
export const REIHE61 = [
  { F: [9.6, 19.2, 19.2, 25.5, 30.5, 33, 31, 26], dL: [0.03, 0.06, 1, 3, 6, 10, 12.5, 14.1], Lu: 64, i: 0 },
  { F: [11.4, 22.8, 22.8, 29.5, 35, 37.7, 35.5, 30], dL: [0.03, 0.07, 0.9, 2.5, 5, 8.5, 10.7, 12.1], Lu: 62, i: 1 },
  { F: [14.3, 28.6, 28.6, 35.5, 41.5, 44.4, 42, 36], dL: [0.04, 0.09, 0.8, 2.3, 4.8, 8, 10, 11.6], Lu: 61.5, i: 2 },
];
const S61 = s0(10);
export const w61 = (v: number) => { const r = REIHE61[v], Re = (r.F[1] * 1000) / S61, Rm = (Math.max(...r.F) * 1000) / S61; return { ...r, Re, Rm, A: bruchdehnung(50, r.Lu) }; };
const WP61: Task = task<{ v: number; o: number[][] }>({
  id: 'wp61', karte: 'diagramm', stufe: 3, familie: 'kette', title: 'Zugversuch: Messreihe von null bis Bruch', src: 'eigene Messreihe, Mindestwerte nach Tabellenbuch S. 139',
  gen: erst({ v: 0, o: ord(4) }, () => ({ v: pick([0, 1, 2]), o: ord(4) })),
  text: (p) => {
    const r = REIHE61[p.v];
    return `Eine runde Zugprobe hat ${l('d_0 = 10 mm')} und ${l('L_0 = 50 mm')}. Die Prüfmaschine schreibt mit:${tab(['F in kN', 'ΔL in mm'], [['0', '0'], ...r.F.map((x, i) => [fmt(x, 1), fmt(r.dL[i], 2)])])}Beim letzten Wert bricht die Probe. Zusammengelegt misst sie ${l(`L_u = ${fmt(r.Lu, 1)} mm`)}. Zeichne das Spannungs-Dehnungs-Diagramm (ε in % nach rechts, σ_z in N/mm² nach oben). a) Streckgrenze R_e? b) Zugfestigkeit R_m? c) Bruchdehnung A? d) Vergleiche mit dem Tabellenbuch (Unlegierte Baustähle, R_e bis 16 mm). Bei welcher der vier Sorten stimmen R_m, R_e und A?`;
  },
  asks: (p) => {
    const w = w61(p.v), ok = BAU[w.i];
    const grund = (b: (typeof BAU)[number]) => [w.Rm < b[1] || w.Rm > b[2] ? `R_m muss zwischen ${b[1]} und ${b[2]} N/mm² liegen` : '', w.Re < b[3] ? `R_e muss mindestens ${b[3]} N/mm² sein` : '', w.A < b[4] ? `A muss mindestens ${b[4]} % sein` : ''].filter(Boolean).join(', ');
    return [
      { k: 'a) R_e', unit: 'N/mm²', v: w.Re, d: 0 },
      { k: 'b) R_m', unit: 'N/mm²', v: w.Rm, d: 0 },
      { k: 'c) A', unit: '%', v: w.A, d: 0 },
      W('d) Stahlsorte', p.o[0], ok[0], BAU.filter((b) => b !== ok).map((b) => [b[0], `Passt nicht: ${grund(b)}.`] as [string, string])),
    ];
  },
  fehler: (p) => {
    const w = w61(p.v);
    return [
      { ask: 0, v: (w.F[0] * 1000) / S61, msg: 'Das ist erst der halbe Weg auf der Geraden. Die Streckgrenze ist dort, wo die Probe länger wird, ohne dass F steigt.' },
      { ask: 1, v: (w.F[7] * 1000) / S61, msg: 'Das ist die Kraft beim Bruch. Für R_m zählt die grösste Kraft.' },
      { ask: 1, v: w.Rm / 4, msg: 'Du hast S_0 = π · d² genommen. Es fehlt : 4.' },
      { ask: 2, v: (100 * (w.Lu - 50)) / w.Lu, msg: 'A bezieht sich auf die Anfangslänge L_0, nicht auf L_u.' },
    ];
  },
  tipps: () => ['σ_z = F : S_0, ε = ΔL : L_0 · 100 %. Rechne beide für jede Zeile und trag die Punkte ein.', 'R_e: F bleibt gleich, ΔL wächst. R_m: höchster Punkt.', 'Bei d) müssen alle drei Werte passen, nicht nur einer.'],
  loesung: (p) => {
    const w = w61(p.v), b = BAU[w.i];
    return [
      `${FOZ}${eq('R_e = ' + f('F_e') + ' : S_0')}, ${eq('R_m = ' + f('F_m') + ' : S_0')}, ${eq('A = (' + l('L_u') + ' − ' + l('L_0') + ') : ' + l('L_0') + ' · 100 %')}`,
      eq(`S_0 = π · (10 mm)² : 4 = ${fmt(S61, 2)} mm²`),
      tab(['ε in %', 'σ_z in N/mm²'], w.F.map((x, i) => [fmt((w.dL[i] / 50) * 100, 2), fmt((x * 1000) / S61, 0)])),
      `a) F bleibt bei ${fmt(w.F[1], 1)} kN stehen: ${eq(`R_e = ${fmt(w.F[1] * 1000)} N : ${fmt(S61, 2)} mm² = <b>${fmt(w.Re, 0)} N/mm²</b>`)}`,
      `b) Grösste Kraft ${fmt(Math.max(...w.F), 1)} kN: ${eq(`R_m = ${fmt(Math.max(...w.F) * 1000)} N : ${fmt(S61, 2)} mm² = <b>${fmt(w.Rm, 0)} N/mm²</b>`)}`,
      `c) ${eq(`A = (${fmt(w.Lu, 1)} mm − 50 mm) : 50 mm · 100 % = <b>${fmt(w.A, 0)} %</b>`)}`,
      `d) <b>${b[0]}</b>: R_m = ${b[1]} … ${b[2]} N/mm², R_e mindestens ${b[3]} N/mm², A mindestens ${b[4]} %. Alles erfüllt.`,
    ];
  },
  loesungsbild: (p) => {
    const w = w61(p.v), P = w.F.map((x, i) => [(w.dL[i] / 50) * 100, (x * 1000) / S61] as [number, number]);
    return linien({
      titel: 'Spannungs-Dehnungs-Diagramm aus der Messreihe', h: 440,
      x: { max: 30, schritt: 5, zeichen: 'ε', einheit: '%' }, y: { max: 600, schritt: 100, zeichen: 'σ_z', einheit: 'N/mm²' },
      kurven: [{ pts: [[0, 0], ...P], farbe: C.R }],
      punkte: P.map((q, i) => ({ x: q[0], y: q[1], farbe: C.R, ...(i === 2 ? { t: '*R_e', lage: 'ur' as const } : i === 5 ? { t: '*R_m', lage: 'o' as const } : i === 7 ? { t: '*Bruch', lage: 'ul' as const } : {}) })),
    });
  },
});

// ---------- wp62: Welche Probe schafft die Prüfmaschine? ----------
/** [Stahl, R_m von, R_m bis] vergütet, Durchmesser über 16 bis 40 mm (TB S. 142) */
export const VST: [string, number, number][] = [['42CrMo4', 1000, 1200], ['41Cr4', 900, 1100], ['C45E', 650, 800]];
/** Zugproben Form A/B nach TB S. 205: [d0, L0] */
export const PROBEN: [number, number][] = [[4, 20], [5, 25], [6, 30], [8, 40], [10, 50], [12, 60], [14, 70]];
export const w62 = (p: { i: number; F: number }) => {
  const [stahl, , Rm] = VST[p.i], S = (p.F * 1000) / Rm, d = Math.sqrt((4 * S) / Math.PI);
  return { stahl, Rm, S, d, pr: [...PROBEN].reverse().find((x) => x[0] <= d)! };
};
const WP62: Task = task<{ i: number; F: number }>({
  id: 'wp62', karte: 'zug', stufe: 3, familie: 'umgekehrt', title: 'Welche Zugprobe schafft die Prüfmaschine?', src: 'eigene Aufgabe, Werte nach Tabellenbuch S. 142 und 205',
  gen: erst({ i: 0, F: 100 }, () => pick([{ i: 0, F: 100 }, { i: 0, F: 50 }, { i: 1, F: 100 }, { i: 1, F: 50 }, { i: 2, F: 100 }, { i: 2, F: 50 }])),
  text: (p) => `Mach zuerst eine Skizze von einer runden Zugprobe und zeichne d_0 und L_0 ein. Deine Prüfmaschine zieht mit höchstens ${f(`${p.F} kN`)}. Du prüfst ${VST[p.i][0]}, vergütet (+QT), aus Rundstahl ⌀30 mm. Die Probe muss sicher brechen, auch wenn der Stahl die <b>höchste</b> Zugfestigkeit aus dem Tabellenbuch hat. a) Dieser höchste Wert von R_m (Tabelle Vergütungsstähle)? b) Wie gross darf S_0 höchstens sein? c) Wie gross darf d_0 rechnerisch höchstens sein? d) Welches genormte d_0 nimmst du (Tabelle Zugproben, Form A)? Nimm das grösste, das geht. e) Welche Anfangsmesslänge L_0 gehört dazu?`,
  asks: (p) => {
    const w = w62(p);
    return [
      { k: 'a) R_m', unit: 'N/mm²', v: w.Rm, exakt: true, d: 0 },
      { k: 'b) S_0 höchstens', unit: 'mm²', v: w.S, d: 1 },
      { k: 'c) d_0 höchstens', unit: 'mm', v: w.d, d: 2 },
      { k: 'd) d_0 genormt', unit: 'mm', v: w.pr[0], exakt: true, d: 0 },
      { k: 'e) L_0', unit: 'mm', v: w.pr[1], exakt: true, d: 0 },
    ];
  },
  fehler: (p) => {
    const w = w62(p), n = PROBEN[PROBEN.indexOf(w.pr) + 1];
    return [
      { ask: 0, v: VST[p.i][1], msg: 'Das ist der kleinste Wert. Die Probe muss auch beim festesten Stahl brechen, also der grösste Wert.' },
      { ask: 1, v: (p.F * 1000) / VST[p.i][1], msg: 'Du hast mit dem kleinsten R_m gerechnet. Dann reicht die Maschine beim festen Stahl nicht.' },
      { ask: 2, v: Math.sqrt(w.S), msg: 'Die Probe ist rund, nicht quadratisch: d_0 = √(4 · S_0 : π).' },
      { ask: 2, v: w.d / 2, msg: 'Das ist der Radius.' },
      ...(n ? [{ ask: 3, v: n[0], msg: 'Zu dick: Hier muss man abrunden. Sonst schafft die Maschine den Bruch nicht.' }] : []),
      { ask: 4, v: w.pr[0] * 10, msg: 'Die Proben in dieser Tabelle sind kurze Proportionalstäbe: L_0 = 5 · d_0.' },
      { ask: 4, v: w.pr[0] * 6, msg: 'Das ist die Versuchslänge L_c. Gefragt ist die Anfangsmesslänge L_0.' },
    ];
  },
  tipps: () => ['Beim Bruch gilt R_m = F_m : S_0. Stell nach S_0 um.', 'Die Maschine hat eine Grenze. Also muss S_0 kleiner oder gleich dem Resultat sein: abrunden.', 'In der Tabelle Zugproben stehen d_0, L_0 und L_c untereinander.'],
  loesung: (p) => {
    const w = w62(p);
    return [
      `${FOZ}${eq('S_0 = ' + f('F_m') + ' : R_m')}, ${eq(l('d_0') + ' = √(4 · S_0 : π)')}`,
      `a) Tabellenbuch, ${w.stahl} +QT, über 16 bis 40 mm: R_m = ${VST[p.i][1]} … ${w.Rm} N/mm². Höchster Wert: <b>${w.Rm} N/mm²</b>`,
      `b) ${eq(`S_0 = ${fmt(p.F * 1000)} N : ${w.Rm} N/mm² = <b>${fmt(w.S, 1)} mm²</b>`)}`,
      `c) ${eq(`d_0 = √(4 · ${fmt(w.S, 1)} mm² : π) = <b>${fmt(w.d, 2)} mm</b>`)}`,
      `d) Abrunden auf die nächste genormte Probe: <b>d_0 = ${w.pr[0]} mm</b>`,
      `e) Tabelle Zugproben: <b>L_0 = ${w.pr[1]} mm</b> (= 5 · d_0)`,
      `Kontrolle: Mit d_0 = ${w.pr[0]} mm braucht es höchstens ${fmt((w.Rm * s0(w.pr[0])) / 1000, 1)} kN. Die Maschine schafft ${p.F} kN.`,
    ];
  },
  loesungsbild: (p) => { const w = w62(p); return B.zugprobe({ d0: w.pr[0], L0: w.pr[1] }); },
});

// ---------- wp63: Brinell mit vier Eindrücken ----------
/** D, Beanspruchungsgrad, Prüfkraft nach TB S. 207; Eindrücke [d1, d2, Randabstand] in mm */
export const HB63 = [
  { w: 'Stahl', D: 2.5, g: 30, F: 1839, e: [[1.02, 1.04, 6.5], [1.03, 1.05, 4.2], [1.12, 1.18, 1.6], [1.01, 1.03, 8.0]], z: 2 },
  { w: 'Stahl', D: 5, g: 30, F: 7355, e: [[2.38, 2.44, 3.5], [2.2, 2.22, 9.0], [2.18, 2.22, 14.0], [2.21, 2.23, 11.0]], z: 0 },
  { w: 'einer Aluminiumlegierung', D: 5, g: 10, F: 2452, e: [[1.78, 1.8, 7.5], [1.94, 2.0, 3.0], [1.79, 1.83, 12.0], [1.77, 1.81, 10.0]], z: 1 },
];
export const w63 = (v: number) => {
  const h = HB63[v], dm = h.e.map((x) => (x[0] + x[1]) / 2), gut = dm.filter((_, i) => i !== h.z), d = gut.reduce((a, b) => a + b, 0) / 3;
  return { ...h, dm, d, HB: hbw(h.F, h.D, d), alle: dm.reduce((a, b) => a + b, 0) / 4 };
};
const WP63: Task = task<{ v: number }>({
  id: 'wp63', karte: 'haerte', stufe: 3, familie: 'fehler', title: 'Vier Brinell-Eindrücke, einer zählt nicht', src: 'eigene Messwerte, Regeln nach Tabellenbuch S. 207',
  gen: erst({ v: 0 }, () => ({ v: pick([0, 1, 2]) })),
  text: (p) => {
    const h = HB63[p.v];
    return `Du prüfst eine Platte aus ${h.w} nach Brinell. Die Kugel hat D = ${fmt(h.D, 1)} mm, der Beanspruchungsgrad ist ${h.g}. Du misst jeden Eindruck kreuzweise und dazu den Randabstand a. Das ist der Abstand von der Eindruckmitte zum Plattenrand.${tab(['Eindruck', 'd_1<br>in mm', 'd_2<br>in mm', 'a<br>in mm'], h.e.map((x, i) => [String(i + 1), fmt(x[0], 2), fmt(x[1], 2), fmt(x[2], 1)]))}Der Abstand a muss mindestens 2,5 · d sein. a) Welche Prüfkraft gehört zu dieser Prüfung (Tabellenbuch, Härteprüfung nach Brinell)? b) Welcher Eindruck zählt nicht? c) Mittlerer Eindruckdurchmesser d der drei guten Eindrücke? d) Brinellhärte aus diesem Mittelwert?`;
  },
  asks: (p) => {
    const w = w63(p.v);
    return [
      { k: 'a) Prüfkraft F', unit: 'N', v: w.F, exakt: true, d: 0 },
      { kind: 'choice', k: 'b) zählt nicht', opts: w.e.map((_, i) => `Eindruck ${i + 1}`), a: w.z, why: w.e.map((x, i) => (i === w.z ? undefined : `2,5 · ${fmt(w.dm[i], 2)} mm = ${fmt(2.5 * w.dm[i], 1)} mm. Der Randabstand ist ${fmt(x[2], 1)} mm. Das reicht.`)) },
      { k: 'c) d', unit: 'mm', v: w.d, tol: 0.005, d: 2 },
      { k: 'd) Härte', unit: 'HBW', v: w.HB, tol: 0.03, d: 0 },
    ];
  },
  fehler: (p) => {
    const w = w63(p.v), wu = Math.sqrt(w.D ** 2 - w.d ** 2);
    return [
      { ask: 0, v: ({ '2.5_30': 612.9, '5_30': 2452, '5_10': 7355 } as Record<string, number>)[`${w.D}_${w.g}`], msg: `Das ist die Prüfkraft für einen anderen Beanspruchungsgrad. Gefragt ist die Zeile ${w.g}.` },
      { ask: 2, v: w.alle, msg: 'Du hast alle vier gemittelt. Der Eindruck zu nahe am Rand gehört nicht dazu.' },
      { ask: 3, v: w.HB / 0.204, msg: 'Der Faktor 0,204 fehlt (F in N).' },
      { ask: 3, v: (0.204 * w.F) / (Math.PI * w.D * wu), msg: 'In der Klammer steht D − √(D² − d²), nicht nur die Wurzel.' },
      { ask: 3, v: hbw(w.F, w.D, w.alle), msg: 'Du hast mit allen vier Eindrücken gerechnet. Einer zählt nicht.' },
    ];
  },
  tipps: () => ['Mittelwert pro Eindruck: d = (d_1 + d_2) : 2. Dann mal 2,5 und mit dem Randabstand vergleichen.', 'Nahe am Rand kann der Werkstoff seitlich ausweichen. Der Eindruck wird zu gross.', 'HBW = 0,204 · F : (π · D · (D − √(D² − d²))). Zuerst die Wurzel rechnen.'],
  loesung: (p) => {
    const w = w63(p.v), wu = Math.sqrt(w.D ** 2 - w.d ** 2);
    return [
      `${FOZ}${eq('HBW = 0,204 · ' + f('F') + ' : (π · D · (D − √(D² − d²)))')}`,
      `a) Tabellenbuch, D = ${fmt(w.D, 1)} mm, Beanspruchungsgrad ${w.g}: <b>F = ${fmt(w.F)} N</b>`,
      tab(['Eindruck', 'd<br>in mm', '2,5 · d<br>in mm', 'a<br>in mm'], w.e.map((x, i) => [String(i + 1), fmt(w.dm[i], 3), fmt(2.5 * w.dm[i], 2), i === w.z ? `<b>${fmt(x[2], 1)} zu klein</b>` : fmt(x[2], 1)])),
      `b) <b>Eindruck ${w.z + 1}</b> ist zu nahe am Rand. Er ist auch deutlich grösser als die anderen.`,
      `c) ${eq(`d = (${w.dm.filter((_, i) => i !== w.z).map((x) => fmt(x, 3)).join(' + ')}) mm : 3 = <b>${fmt(w.d, 3)} mm</b>`)}`,
      `d) ${eq(`√((${fmt(w.D, 1)} mm)² − (${fmt(w.d, 3)} mm)²) = ${fmt(wu, 3)} mm`)}`,
      eq(`HBW = 0,204 · ${fmt(w.F)} : (π · ${fmt(w.D, 1)} · (${fmt(w.D, 1)} − ${fmt(wu, 3)})) = <b>${fmt(w.HB, 0)} HBW</b>`),
      `Der Eindruck am Rand hätte allein nur ${fmt(hbw(w.F, w.D, w.dm[w.z]), 0)} HBW gegeben. Der Werkstoff wäre scheinbar weicher.`,
    ];
  },
  loesungsbild: (p) => { const w = w63(p.v); return B.brinell({ D: `D = ${fmt(w.D, 1)} mm`, d: `d = ${fmt(w.d, 2)} mm`, F: `F = ${fmt(w.F)} N` }); },
});

// ---------- wp64: Umlaufbiegeversuch, Wöhlerkurve selbst zeichnen ----------
/** σ_bW nach TB S. 48 */
export const BW: [string, number, number][] = [['S235', 180, 280], ['S275', 205, 330], ['E295', 235, 355]];
const MIO = [0.3, 1.2, 3.8, 10, 10];
type P64 = { i: number; d: number; x: number; o: number[][] };
export const w64 = (p: P64) => {
  const W0 = (Math.PI * p.d ** 3) / 32, F = [1.5, 1.25, p.x + 0.07, p.x, p.x - 0.12].map((k) => Math.round((k * BW[p.i][1] * W0) / 100));
  return { W0, F, s: F.map((x) => (x * 100) / W0), tb: BW[p.i][1] };
};
const WP64: Task = task<P64>({
  id: 'wp64', karte: 'kerb', stufe: 3, familie: 'kette', title: 'Fünf Proben im Umlaufbiegeversuch', src: 'eigene Messreihe, Verfahren nach Tabellenbuch S. 206, σ_bW nach S. 48',
  gen: erst<P64>({ i: 0, d: 10, x: 1.05, o: ord(3) }, () => ({ i: pick([0, 1, 2]), d: pick([8, 10, 12]), x: pick([1.05, 0.93]), o: ord(3) })),
  text: (p) => {
    const w = w64(p);
    return `Im Umlaufbiegeversuch drehen fünf gleiche polierte Proben aus ${BW[p.i][0]} mit ${l(`d = ${p.d} mm`)}. Der Lagerabstand ist ${l('l = 100 mm')}. Jede Probe bekommt eine andere Biegekraft.${tab(['F in N', 'Lastwechsel<br>N in Mio.', 'Ergebnis'], w.F.map((x, i) => [String(x), fmt(MIO[i], 1), i < 3 ? 'Bruch' : 'kein Bruch']))}a) Widerstandsmoment W der Probe? b) Lastamplitude L_a der ersten Probe? c) Welche Biegewechselfestigkeit zeigt die Messreihe? Nimm die grösste Lastamplitude ohne Bruch. d) Welchen Wert σ_bW nennt das Tabellenbuch (Dynamische Festigkeitswerte)? e) Was sagst du zum Stahl? Zeichne zum Schluss die Wöhlerkurve: N nach rechts, L_a nach oben.`;
  },
  asks: (p) => {
    const w = w64(p), gut = w.s[3] >= w.tb;
    return [
      { k: 'a) W', unit: 'mm³', v: w.W0, d: 1 },
      { k: 'b) L_a, Probe 1', unit: 'N/mm²', v: w.s[0], d: 0 },
      { k: 'c) σ_bW gemessen', unit: 'N/mm²', v: w.s[3], d: 0 },
      { k: 'd) σ_bW Tabelle', unit: 'N/mm²', v: w.tb, exakt: true, d: 0 },
      W('e) Der Stahl', p.o[0], gut ? 'erreicht den Tabellenwert' : 'liegt unter dem Tabellenwert', [
        [gut ? 'liegt unter dem Tabellenwert' : 'erreicht den Tabellenwert', `Vergleiche c) mit d): ${fmt(w.s[3], 0)} N/mm² gemessen, ${w.tb} N/mm² in der Tabelle.`],
        ['ist damit nicht vergleichbar', 'Doch: Beides ist die Biegewechselfestigkeit. Im Versuch wechselt jede Faser bei jeder Umdrehung zwischen Zug und Druck.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = w64(p);
    return [
      { ask: 0, v: 2 * w.W0, msg: 'Das ist W_p für Torsion (: 16). Beim Biegen gilt W = π · d³ : 32.' },
      { ask: 1, v: w.F[0] / w.W0, msg: 'Zuerst das Biegemoment: M = F · l.' },
      { ask: 2, v: w.s[2], msg: 'Diese Probe ist noch gebrochen. Nimm die grösste Last ohne Bruch.' },
      { ask: 2, v: w.s[4], msg: 'Diese Probe hält auch, aber eine mit mehr Last hält ebenfalls.' },
      { ask: 3, v: BW[p.i][2], msg: 'Das ist die Schwellfestigkeit σ_bSch. Die Probe dreht: wechselnd.' },
    ];
  },
  tipps: () => ['W = π · d³ : 32 (Biegung, runder Querschnitt).', 'L_a = M : W = F · l : W.', 'Die Wöhlerkurve fällt zuerst und wird dann waagrecht. Die Höhe der Waagrechten ist σ_bW.'],
  loesung: (p) => {
    const w = w64(p);
    return [
      `${FOZ}${eq('W = π · ' + l('d') + '³ : 32')}, ${eq('L_a = ' + f('F') + ' · ' + l('l') + ' : W')}`,
      `a) ${eq(`W = π · (${p.d} mm)³ : 32 = <b>${fmt(w.W0, 1)} mm³</b>`)}`,
      `b) ${eq(`L_a = ${w.F[0]} N · 100 mm : ${fmt(w.W0, 1)} mm³ = <b>${fmt(w.s[0], 0)} N/mm²</b>`)}`,
      `c) Grösste Last ohne Bruch: ${w.F[3]} N. ${eq(`σ_bW = ${w.F[3]} N · 100 mm : ${fmt(w.W0, 1)} mm³ = <b>${fmt(w.s[3], 0)} N/mm²</b>`)}`,
      `d) Tabellenbuch, ${BW[p.i][0]}, Spalte σ_bW: <b>${w.tb} N/mm²</b>`,
      `e) ${fmt(w.s[3], 0)} N/mm² ist ${w.s[3] >= w.tb ? 'mehr' : 'weniger'} als ${w.tb} N/mm²: Der Stahl <b>${w.s[3] >= w.tb ? 'erreicht den Tabellenwert' : 'liegt unter dem Tabellenwert'}</b>.`,
      'Bei Stahl prüft man bis über 7 Millionen Lastwechsel. Was dann noch ganz ist, hält dauernd.',
    ];
  },
  loesungsbild: (p) => {
    const w = w64(p), P = w.s.map((s, i) => [MIO[i], s] as [number, number]), a = P[0][1] - w.s[3];
    return linien({
      titel: 'Wöhlerkurve aus der Messreihe', h: 420,
      x: { max: 10, schritt: 2, zeichen: 'N', einheit: 'Mio.' }, y: { max: 400, schritt: 100, zeichen: 'L_a', einheit: 'N/mm²' },
      kurven: [{ pts: [P[0], P[1], P[2], [6, w.s[3] + a * 0.03], [7, w.s[3]], P[3]], farbe: C.R }],
      punkte: P.map((q, i) => ({ x: q[0], y: q[1], farbe: i < 3 ? C.F : C.M, ...(i === 4 ? { t: '*kein Bruch', lage: 'ul' as const } : i === 3 ? { t: `*σ_bW = ${fmt(w.s[3], 0)}`, lage: 'ol' as const } : i === 1 ? { t: '*Bruch', lage: 'or' as const } : {}) })),
    });
  },
});

// ---------- wp65: Kerbschlagversuch rückwärts, nur Text ----------
/** Höhe h_k im Kerbgrund nach TB S. 206 (b = 10 mm) */
const HK = { V: 8, U: 5 } as const;
type P65 = { m: number; h1: number; soll: number; kerb: 'V' | 'U'; h2: number };
export const w65 = (p: P65) => ({ E: p.m * G * p.h1, hmax: p.h1 - p.soll / (p.m * G), K: p.m * G * (p.h1 - p.h2), hk: HK[p.kerb] });
const WP65: Task = task<P65>({
  id: 'wp65', karte: 'kerb', stufe: 3, familie: 'umgekehrt', title: 'Pendelhammer: Wie hoch darf er noch steigen?', src: 'eigene Aufgabe, Probenmasse nach Tabellenbuch S. 206',
  gen: erst<P65>({ m: 20, h1: 1.5, soll: 27, kerb: 'V', h2: 1.2 }, () => { const m = pick([15, 20, 22]), h1 = pick([1.3, 1.4, 1.5]); return { m, h1, soll: pick([27, 40]), kerb: pick(['V', 'U'] as const), h2: h1 - pick([0.25, 0.3, 0.35, 0.4]) }; }),
  text: (p) => `Mach zuerst eine Skizze vom Pendelhammer mit h_1 und h_2. Der Hammer hat die Masse m = ${p.m} kg. Er startet ${l(`${fmt(p.h1 * 100, 0)} cm`)} über der Probe. Der Pendelarm ist 80 cm lang und wiegt fast nichts. Reibung vernachlässigen, g = 9,81 m/s². Die Probe hat einen ${p.kerb}-Kerb. Der Stahl muss mindestens ${p.soll} J verbrauchen. a) Welche Energie hat der Hammer am Start? b) Wie hoch über die Probe darf der Hammer nach dem Schlag höchstens noch steigen? c) Er steigt auf ${l(`${fmt(p.h2 * 100, 0)} cm`)}. Wie viel Energie hat die Probe verbraucht? d) Wie hoch ist die Probe unter dem Kerb noch (h_k, Tabellenbuch, Kerbschlagproben)? e) Welche Fläche muss der Hammer dort durchtrennen? Die Probe ist 10 mm breit.`,
  asks: (p) => {
    const w = w65(p);
    return [
      { k: 'a) Energie am Start', unit: 'J', v: w.E, d: 0 },
      { k: 'b) h_2 höchstens', unit: 'cm', v: w.hmax * 100, d: 0 },
      { k: 'c) verbraucht', unit: 'J', v: w.K, d: 1 },
      { k: 'd) h_k', unit: 'mm', v: w.hk, exakt: true, d: 0 },
      { k: 'e) Fläche', unit: 'mm²', v: 10 * w.hk, d: 0 },
    ];
  },
  fehler: (p) => {
    const w = w65(p);
    return [
      { ask: 0, v: w.E / G, msg: 'Zuerst die Gewichtskraft: F_G = m · g. Du hast nur m · h gerechnet.' },
      { ask: 0, v: p.m * G * 0.8, msg: 'Die Länge des Pendelarms ist überflüssig. Es zählt die Höhe über der Probe.' },
      { ask: 1, v: (100 * p.soll) / (p.m * G), msg: 'Das ist der Höhenunterschied h_1 − h_2. Zieh ihn von h_1 ab.' },
      { ask: 2, v: p.m * G * p.h2, msg: 'Diese Energie hat der Hammer nach dem Schlag noch. Verbraucht ist der Unterschied.' },
      { ask: 3, v: 10, msg: 'So hoch ist die ganze Probe. Unter dem Kerb ist weniger Werkstoff.' },
      { ask: 3, v: p.kerb === 'V' ? 5 : 8, msg: `Das ist die andere Kerbform. Schau in der Zeile ${p.kerb}-Kerb.` },
      { ask: 4, v: 100, msg: 'Das ist der volle Querschnitt 10 × 10. Der Kerb nimmt einen Teil weg.' },
    ];
  },
  tipps: () => ['Energie am Start: W = m · g · h_1. Achte auf cm und m.', 'Verbraucht wird der Unterschied: m · g · (h_1 − h_2).', 'Setz für b) die verlangte Energie ein und stell nach h_2 um.'],
  loesung: (p) => {
    const w = w65(p);
    return [
      `${FOZ}${eq('KV = ' + f('m · g') + ' · (' + l('h_1') + ' − ' + l('h_2') + ')')}, umgestellt ${eq(l('h_2') + ' = ' + l('h_1') + ' − KV : (' + f('m · g') + ')')}${p.kerb === 'U' ? ' (beim U-Kerb heisst es KU statt KV)' : ''}`,
      `a) ${eq(`W = ${p.m} kg · 9,81 m/s² · ${fmt(p.h1, 2)} m = <b>${fmt(w.E, 0)} J</b>`)}`,
      `b) ${eq(`h_2 = ${fmt(p.h1, 2)} m − ${p.soll} J : (${p.m} kg · 9,81 m/s²) = ${fmt(w.hmax, 3)} m = <b>${fmt(w.hmax * 100, 0)} cm</b>`)}`,
      `c) ${eq(`${p.m} kg · 9,81 m/s² · (${fmt(p.h1, 2)} m − ${fmt(p.h2, 2)} m) = <b>${fmt(w.K, 1)} J</b>`)}. ${w.K >= p.soll ? `Das ist mehr als ${p.soll} J: bestanden.` : `Das ist weniger als ${p.soll} J: nicht bestanden. Der Hammer ist höher gestiegen als bei b) erlaubt.`}`,
      `d) Tabellenbuch, ${p.kerb}-Kerb: <b>h_k = ${w.hk} mm</b>`,
      `e) ${eq(`S = 10 mm · ${w.hk} mm = <b>${10 * w.hk} mm²</b>`)}`,
      'Merke: Je zäher der Stahl, desto weniger hoch steigt der Hammer nach dem Schlag. Die Länge vom Pendelarm brauchst du nicht.',
    ];
  },
  loesungsbild: (p) => B.pendel({ h1: `${fmt(p.h1, 2)} m`, h2: `${fmt(p.h2, 2)} m`, m: `m = ${p.m} kg`, kerb: p.kerb }),
});

export const ABWECHSLUNG: Task[] = sauber([WP61, WP62, WP63, WP64, WP65]);
