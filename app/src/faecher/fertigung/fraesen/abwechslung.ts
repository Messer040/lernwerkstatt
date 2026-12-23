// Abwechslung Runde 2 (22.12.2026): eigene Skizze aus dem Text, drei Fräser im Vergleich, Tabellenspalte richtig wählen.
// Tabellenbuch Metall S. 253 (Passfedernut) und S. 335 (Eck- und Planfräsen, HM), am Seitenbild geprüft. Eigene Aufgaben.
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';
import { drehzahl, vorschubGeschw } from './rechnen';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- fr45: Passfedernut, Masse aus dem Tabellenbuch ----------
/** Passfeder hohe Form, TB S. 253: Wellen-⌀, Nutbreite b, Wellennuttiefe t_1, sinnvolle Nutlängen. */
export const NUT_TB = [
  { d: 25, b: 8, t1: 4, l: [28, 36, 45] },
  { d: 35, b: 10, t1: 5, l: [36, 45, 56] },
  { d: 40, b: 12, t1: 5, l: [45, 56, 70] },
  { d: 48, b: 14, t1: 5.5, l: [50, 63, 80] },
  { d: 55, b: 16, t1: 6, l: [56, 70, 90] },
  { d: 60, b: 18, t1: 7, l: [63, 80, 100] },
];
type P45 = { i: number; j: number; ap: number; vf: number };
const w45 = (p: P45) => { const N = NUT_TB[p.i], l0 = N.l[p.j], i = Math.ceil(N.t1 / p.ap - 1e-9), L = l0 - N.b; return { N, l0, i, L, t: (i * L) / p.vf }; };
const F45: Task = task<P45>({
  id: 'fr45', karte: 'zeit', stufe: 2, familie: 'kette', title: 'Passfedernut: Wie weit fährt der Fräser?', src: 'Werte: Tabellenbuch Metall S. 253',
  gen: erst<P45>({ i: 2, j: 1, ap: 1.5, vf: 150 }, () => ({ i: rng(0, NUT_TB.length - 1, 1), j: rng(0, 2, 1), ap: pick([1, 1.5, 2]), vf: pick([100, 120, 150, 200]) })),
  text: (p) => { const w = w45(p); return `In eine Welle ${l(`⌀${w.N.d} mm`)} fräst du die Nut für eine Passfeder Form A (beide Enden rund). Die Nut ist aussen gemessen ${l(`${w.l0} mm`)} lang. Der Schaftfräser ist genau so breit wie die Nut. Er taucht am einen Ende ein und fährt bis zum anderen Ende. Pro Schnitt ist ${l(`a_p = ${fmt(p.ap)} mm`)} erlaubt, ${v(`v_f = ${p.vf} mm/min`)}. Das Eintauchen rechnest du nicht mit.<br>Nutbreite b und Wellennuttiefe t_1 fehlen. Such sie im Tabellenbuch unter «Passfedern».<br><b>Mach zuerst eine Skizze</b> der Nut von oben, mit dem Fräser am Anfang und am Ende.<br>Gesucht: a) b, b) t_1, c) Weg der Fräsermitte für einen Schnitt, d) Anzahl Schnitte, e) Zeit für alle Schnitte.`; },
  asks: (p) => { const w = w45(p); return [
    { k: 'a) b', unit: 'mm', v: w.N.b, exakt: true, d: 0 },
    { k: 'b) t_1', unit: 'mm', v: w.N.t1, exakt: true, d: 1 },
    { k: 'c) Weg', unit: 'mm', v: w.L, exakt: true },
    { k: 'd) Schnitte', unit: '', v: w.i, exakt: true },
    { k: 'e) Zeit', unit: 'min', v: w.t, d: 2, tol: 0.02 },
  ]; },
  fehler: (p) => { const w = w45(p), nb = NUT_TB[p.i + 1] ?? NUT_TB[p.i - 1]; return [
    { ask: 0, v: nb.b, msg: 'Das ist die Nachbarspalte. Prüfe «d_1 über … bis …» mit deinem Wellendurchmesser.' },
    { ask: 1, v: w.N.t1 / 2, msg: 't_1 steht direkt in der Tabelle. Nichts teilen.' },
    { ask: 2, v: w.l0, msg: 'An jedem Ende steht die Fräsermitte um den halben Fräser innen. Der Weg ist kürzer als die Nut.' },
    { ask: 2, v: w.l0 - w.N.b / 2, msg: 'Der halbe Fräser fällt an beiden Enden weg, nicht nur an einem.' },
    { ask: 2, v: w.l0 + w.N.b, msg: 'Der Fräser fährt nicht aus der Nut heraus. Der Weg wird kürzer.' },
    { ask: 4, v: w.L / p.vf, msg: 'Das ist die Zeit für einen Schnitt.' },
  ]; },
  tipps: () => [
    'Zeichne ein Langloch. Zeichne den Fräser als Kreis ganz links und ganz rechts hinein. Verbinde die Mittelpunkte.',
    'Weg = Nutlänge − 2 · halber Fräser = l − b.',
    'Schnitte = t_1 : a_p, aufrunden. Zeit = Schnitte · Weg : v_f.',
  ],
  loesung: (p) => { const w = w45(p); return [
    `Formel ohne Zahlen: ${eq('L = l − d')}, ${eq('i = t_1 : a_p')}, ${eq('t_h = L · i : v_f')}`,
    `a) und b) Tabellenbuch, Wellen-⌀ ${w.N.d} mm: ${l(`<b>b = ${w.N.b} mm</b>`)}, ${l(`<b>t_1 = ${fmt(w.N.t1)} mm</b>`)}`,
    `c) Der Fräser hat d = b: ${eq(`L = ${w.l0} mm − ${w.N.b} mm = <b>${w.L} mm</b>`)}`,
    `d) ${eq(`i = ${fmt(w.N.t1)} mm : ${fmt(p.ap)} mm = ${fmt(w.N.t1 / p.ap, 2)}`)}, also <b>${w.i}</b> Schnitte`,
    `e) ${eq(`t_h = ${w.L} mm · ${w.i} : ${p.vf} mm/min = <b>${fmt(w.t, 2)} min</b>`)}`,
  ]; },
  loesungsbild: (p) => { const w = w45(p); return A.nutVonOben({ d: w.N.d, b: w.N.b, l: w.l0, L: `L = ${w.L}` }); },
});

// ---------- fr46: Platte aussen umfahren, nur Text ----------
type P46 = { a: number; b: number; D: number; vf: number };
const w46 = (p: P46) => { const g = 2 * (p.a + p.b), k = Math.PI * p.D; return { g, k, L: g + k, t: (g + k) / p.vf }; };
const F46: Task = task<P46>({
  id: 'fr46', karte: 'zeit', stufe: 3, familie: 'kette', knobel: true, title: 'Einmal rund um die Platte',
  gen: erst<P46>({ a: 100, b: 60, D: 20, vf: 400 }, () => ({ a: pick([80, 100, 120, 150]), b: pick([40, 50, 60, 70]), D: pick([12, 16, 20, 25]), vf: pick([250, 300, 400, 500]) })),
  text: (p) => `Eine rechteckige Platte ${l(`${p.a} mm × ${p.b} mm`)} (Fertigmass) wird aussen rundherum sauber gefräst. Der Schaftfräser hat ${l(`⌀${p.D} mm`)}. Er berührt die Kante immer genau. An jeder Ecke rollt er in einem Bogen um die Ecke, ohne den Kontakt zu verlieren. ${v(`v_f = ${p.vf} mm/min`)} gilt für die Fräsermitte. An- und Wegfahren rechnest du nicht mit.<br><b>Mach zuerst eine Skizze</b> von oben mit dem Weg der Fräsermitte.<br>Gesucht: a) Abstand der Fräsermitte von der Kante, b) gerade Stücke zusammen, c) die vier Bögen zusammen, d) ganzer Weg, e) Zeit für eine Runde in s.`,
  asks: (p) => { const w = w46(p); return [
    { k: 'a) Abstand', unit: 'mm', v: p.D / 2, exakt: true, d: 1 },
    { k: 'b) Geraden', unit: 'mm', v: w.g, exakt: true },
    { k: 'c) Bögen', unit: 'mm', v: w.k, d: 1 },
    { k: 'd) ganzer Weg', unit: 'mm', v: w.L, tol: 0.005, d: 1 },
    { k: 'e) Zeit', unit: 's', v: w.t * 60, d: 1 },
  ]; },
  fehler: (p) => { const w = w46(p); return [
    { ask: 0, v: p.D, msg: 'Die Mitte ist nur um den Radius von der Kante entfernt.' },
    { ask: 1, v: 2 * (p.a + p.b + 2 * p.D), msg: 'So lang wäre ein Weg mit spitzen Ecken. Die Geraden sind genau so lang wie die Plattenkanten.' },
    { ask: 2, v: w.k / 4, msg: 'Das ist ein Bogen. Es sind vier Viertelkreise.' },
    { ask: 2, v: 2 * w.k, msg: 'Der Bogen hat den Radius D : 2, nicht D.' },
    { ask: 3, v: 2 * (p.a + p.b + 2 * p.D), msg: 'Das ist der Weg mit spitzen Ecken. Mit den Bögen ist er kürzer.' },
    { ask: 4, v: w.t, msg: 'Das sind Minuten. Gefragt sind Sekunden.' },
  ]; },
  tipps: () => [
    'Die Fräsermitte läuft neben jeder Kante her, im Abstand vom Fräserradius. Zeichne an jeder Ecke einen Viertelkreis um den Eckpunkt.',
    'Vier Viertelkreise geben zusammen einen ganzen Kreis mit dem Radius D : 2.',
    'Weg = 2 · (a + b) + π · D. Zeit = Weg : v_f.',
  ],
  loesung: (p) => { const w = w46(p), q = 2 * (p.a + p.b + 2 * p.D); return [
    `Formel ohne Zahlen: ${eq('L = 2 · (a + b) + π · D')} und ${eq('t_h = L : v_f')}`,
    `a) ${eq(`${p.D} mm : 2 = <b>${fmt(p.D / 2)} mm</b>`)}`,
    `b) ${eq(`2 · (${p.a} + ${p.b}) mm = <b>${w.g} mm</b>`)}`,
    `c) Vier Viertelkreise = ein Kreis: ${eq(`π · ${p.D} mm = <b>${fmt(w.k, 1)} mm</b>`)}`,
    `d) ${eq(`L = ${w.g} mm + ${fmt(w.k, 1)} mm = <b>${fmt(w.L, 1)} mm</b>`)}`,
    `e) ${eq(`t_h = ${fmt(w.L, 1)} mm : ${p.vf} mm/min = ${fmt(w.t, 3)} min = <b>${fmt(w.t * 60, 1)} s</b>`)}`,
    `Mit spitzen Ecken wäre der Weg ${q} mm lang. Der Bogen spart ${fmt(q - w.L, 1)} mm.`,
  ]; },
  loesungsbild: (p) => A.umfahren(p),
});

// ---------- fr47: drei Fräser, eine Maschine ----------
type Fr = { d: number; z: number; fz: number };
type P47 = { vc: number; nmax: number; f: Fr[]; o: number[][] };
export const vf47 = (p: { vc: number; nmax: number }, q: Fr) => vorschubGeschw(Math.min(drehzahl(p.vc, q.d), p.nmax), q.fz, q.z);
const klar47 = (p: { vc: number; nmax: number; f: Fr[] }) => {
  const mit = p.f.map((q) => vf47(p, q)), ohne = p.f.map((q) => vorschubGeschw(drehzahl(p.vc, q.d), q.fz, q.z));
  const s = [...mit].sort((a, b) => b - a);
  return s[0] > 1.06 * s[1] && ohne.indexOf(Math.max(...ohne)) !== mit.indexOf(s[0]);
};
const F47: Task = task<P47>({
  id: 'fr47', karte: 'schnittdaten', stufe: 3, familie: 'waswaere', title: 'Drei Fräser, eine Maschine: Wer ist am schnellsten?',
  gen: erst<P47>({ vc: 250, nmax: 6000, f: [{ d: 10, z: 4, fz: 0.06 }, { d: 16, z: 4, fz: 0.08 }, { d: 20, z: 2, fz: 0.12 }], o: ord(3) }, () => {
    for (;;) {
      const q = { vc: pick([200, 220, 250, 280]), nmax: pick([4000, 5000, 6000]), f: [
        { d: pick([8, 10]), z: pick([3, 4]), fz: pick([0.04, 0.05, 0.06]) },
        { d: 16, z: pick([3, 4]), fz: pick([0.07, 0.08, 0.1]) },
        { d: pick([20, 25]), z: pick([2, 3]), fz: pick([0.1, 0.12]) },
      ] };
      if (klar47(q)) return { ...q, f: mischen(q.f), o: ord(3) };
    }
  }),
  text: (p) => `Du sollst eine Tasche fräsen. Drei Hartmetallfräser liegen bereit (Werte des Herstellers, für alle ${v(`v_c = ${p.vc} m/min`)}). Die Spindel dreht höchstens mit ${v(`${p.nmax} 1/min`)}.${tab(['Fräser', 'd in mm', 'z', 'f_z in mm'], p.f.map((q, i) => ['ABC'[i], `${q.d}`, `${q.z}`, fmt(q.fz)]))}Gesucht: Welche Vorschubgeschwindigkeit v_f ist auf <b>dieser</b> Maschine möglich a) mit Fräser A, b) mit Fräser B, c) mit Fräser C? d) Welcher Fräser hat den schnellsten Vorschub?`,
  asks: (p) => {
    const w = p.f.map((q) => vf47(p, q)), b = w.indexOf(Math.max(...w)), rest = [0, 1, 2].filter((i) => i !== b);
    return [
      ...w.map((x, i) => ({ k: `${'abc'[i]}) v_f mit ${'ABC'[i]}`, unit: 'mm/min', v: x, d: 0 })),
      W('d) Am schnellsten:', p.o[0], `Fräser ${'ABC'[b]}`, rest.map((i) => [`Fräser ${'ABC'[i]}`, drehzahl(p.vc, p.f[i].d) > p.nmax ? 'Diese Drehzahl schafft die Spindel nicht. Rechne mit der höchsten Drehzahl der Maschine.' : 'Vergleiche die drei Werte für v_f. Ein anderer ist grösser.'])),
    ];
  },
  fehler: (p) => p.f.flatMap((q, i) => [
    { ask: i, v: vorschubGeschw(drehzahl(p.vc, q.d), q.fz, q.z), msg: `Die Drehzahl wäre ${fmt(drehzahl(p.vc, q.d), 0)} 1/min. So schnell dreht die Spindel nicht.` },
    { ask: i, v: vf47(p, q) / q.z, msg: 'Die Anzahl Schneiden z fehlt: v_f = n · f_z · z.' },
  ]),
  tipps: () => [
    'Rechne für jeden Fräser zuerst die Drehzahl. Vergleiche sie mit der Höchstdrehzahl.',
    'Ist die gerechnete Drehzahl zu hoch, gilt die Höchstdrehzahl der Spindel.',
    'v_f = n · f_z · z',
  ],
  loesung: (p) => { const w = p.f.map((q) => vf47(p, q)), b = w.indexOf(Math.max(...w)); return [
    `Formel ohne Zahlen: ${eq('n = v_c : (π · d)')} und ${eq('v_f = n · f_z · z')}`,
    ...p.f.map((q, i) => { const n = drehzahl(p.vc, q.d), zu = n > p.nmax; return `${'abc'[i]}) ${eq(`n = ${p.vc} m/min : (π · ${fmt(q.d / 1000, 3)} m) = ${fmt(n, 0)} 1/min`)}${zu ? `, zu schnell, also n = ${p.nmax} 1/min` : ''}. ${eq(`v_f = ${zu ? p.nmax : fmt(n, 0)} 1/min · ${fmt(q.fz)} mm · ${q.z} = <b>${fmt(w[i], 0)} mm/min</b>`)}`; }),
    `d) <b>Fräser ${'ABC'[b]}</b>. Ohne die Grenze der Spindel wäre ein kleinerer Fräser vorne. Die Maschine entscheidet mit.`,
    'Zum Vergleich der ganzen Zeit gehören auch Schnitttiefe und Schnittbreite dazu.',
  ]; },
});

// ---------- fr48: schmaler Eingriff, richtige Spalte im Tabellenbuch ----------
/** Richtwerte 90°-Planfräsen (Eckfräsen) HM, TB S. 335: Startwerte v_c, f_z bei a_e = (0,5 … 1,0) · d und bei a_e = 0,1 · d. */
export const ECK_TB = [
  { n: 'Baustahl, R_m bis 500 N/mm²', vc: 230, breit: 0.14, schmal: 0.24 },
  { n: 'Baustahl, R_m über 500 N/mm²', vc: 200, breit: 0.14, schmal: 0.24 },
  { n: 'Vergütungsstahl unlegiert, R_m bis 650 N/mm²', vc: 175, breit: 0.14, schmal: 0.24 },
  { n: 'Vergütungsstahl legiert, R_m über 750 N/mm²', vc: 165, breit: 0.12, schmal: 0.21 },
  { n: 'Gusseisen mit Lamellengrafit, bis 200 HB', vc: 240, breit: 0.13, schmal: 0.23 },
];
type P48 = { i: number; d: number; z: number };
const w48 = (p: P48) => { const T = ECK_TB[p.i], n = drehzahl(T.vc, p.d); return { T, n, vf: vorschubGeschw(n, T.schmal, p.z), vb: vorschubGeschw(n, T.breit, p.z), lang: (T.schmal / T.breit - 1) * 100 }; };
const F48: Task = task<P48>({
  id: 'fr48', karte: 'schnittdaten', stufe: 2, familie: 'waswaere', title: 'Schmaler Absatz: Welche Spalte gilt?', src: 'Werte: Tabellenbuch Metall S. 335',
  gen: erst<P48>({ i: 0, d: 50, z: 5 }, () => ({ i: rng(0, ECK_TB.length - 1, 1), d: pick([40, 50, 80, 100]), z: pick([4, 5, 6, 8]) })),
  text: (p) => `Du fräst mit einem 90°-Eckfräser (HM-Wendeschneidplatten) einen Absatz an die Seite einer Platte. Fräser: ${l(`d = ${p.d} mm`)}, z = ${p.z}. Der Absatz ist nur ${l(`${p.d / 10} mm`)} breit, das ist die Schnittbreite a_e. Werkstoff: ${ECK_TB[p.i].n}. Normale Bedingungen.<br>Skizziere von oben, wie viel vom Fräser im Werkstück steckt. Hol dann v_c und f_z im Tabellenbuch: Schnittdaten beim Eck- und Planfräsen. Für f_z gibt es zwei Spalten.<br>Gesucht: a) v_c, b) f_z für deine Schnittbreite, c) Drehzahl n, d) v_f, e) Um wie viel Prozent dauert es länger, wenn du f_z aus der falschen Spalte nimmst?`,
  asks: (p) => { const w = w48(p); return [
    { k: 'a) v_c', unit: 'm/min', v: w.T.vc, exakt: true, d: 0 },
    { k: 'b) f_z', unit: 'mm', v: w.T.schmal, exakt: true, d: 2 },
    { k: 'c) n', unit: '1/min', v: w.n, d: 0 },
    { k: 'd) v_f', unit: 'mm/min', v: w.vf, d: 0 },
    { k: 'e) länger um', unit: '%', v: w.lang, tol: 0.02, d: 0 },
  ]; },
  fehler: (p) => { const w = w48(p); return [
    { ask: 1, v: w.T.breit, msg: 'Diese Spalte gilt, wenn mindestens der halbe Fräser im Werkstück ist. Bei dir ist a_e = 0,1 · d.' },
    { ask: 3, v: w.vf / p.z, msg: 'Die Anzahl Schneiden z fehlt.' },
    { ask: 3, v: w.vb, msg: 'Das ist v_f mit f_z aus der falschen Spalte.' },
    { ask: 4, v: (1 - w.T.breit / w.T.schmal) * 100, msg: 'Um so viel ist der Vorschub langsamer. Die Zeit wächst im umgekehrten Verhältnis: f_z richtig : f_z falsch.' },
  ]; },
  tipps: (p) => [
    `Vergleiche a_e mit d: ${p.d / 10} mm sind 0,1 · d. Diese Spalte steht rechts.`,
    'n = v_c : (π · d) mit d in m, dann v_f = n · f_z · z.',
    'e) Gleicher Weg: Die Zeit verhält sich umgekehrt zu f_z.',
  ],
  loesung: (p) => { const w = w48(p); return [
    `Formel ohne Zahlen: ${eq('n = v_c : (π · d)')} und ${eq('v_f = n · f_z · z')}`,
    `a) Tabellenbuch, ${w.T.n}: ${v(`<b>v_c = ${w.T.vc} m/min</b>`)} (Startwert)`,
    `b) ${eq(`a_e : d = ${p.d / 10} mm : ${p.d} mm = 0,1`)}, rechte Spalte: ${l(`<b>f_z = ${fmt(w.T.schmal)} mm</b>`)}`,
    `c) ${eq(`n = ${w.T.vc} m/min : (π · ${fmt(p.d / 1000, 3)} m) = <b>${fmt(w.n, 0)} 1/min</b>`)}`,
    `d) ${eq(`v_f = ${fmt(w.n, 0)} 1/min · ${fmt(w.T.schmal)} mm · ${p.z} = <b>${fmt(w.vf, 0)} mm/min</b>`)}`,
    `e) ${eq(`${fmt(w.T.schmal)} mm : ${fmt(w.T.breit)} mm = ${fmt(w.T.schmal / w.T.breit, 2)}`)}, also <b>${fmt(w.lang, 0)} % länger</b>`,
    'Bei schmalem Eingriff sind die Späne dünner als f_z. Darum darf der Vorschub je Schneide grösser sein.',
  ]; },
  loesungsbild: (p) => B.stirn({ d: p.d, ae: p.d / 10, z: p.z, versatz: 0.45 * p.d, dText: `⌀${p.d}`, aeText: `${p.d / 10}`, n: 'n', vf: 'v_f' }),
});

export const ABWECHSLUNG: Task[] = sauber([F45, F46, F47, F48]);
