// Abwechslung Runde 2 (22.12.2026): eigene Skizze aus dem Text, Einrichteblatt mit Lücken, k_c und v_c aus dem Tabellenbuch, Versuchsreihe.
// Tabellenbuch Metall S. 311 (k_c) und S. 326 (v_c Drehen mit Hartmetall), am Seitenbild geprüft. Eigene Aufgaben.
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as A from './bilder-abwechslung';
import { drehzahl, rautiefe, schnitte, schnittkraft } from './rechnen';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- dr64: Zapfen mit Schulter, nur Text ----------
type P64 = { D: number; d: number; l: number; ap: number; la: number; o: number[][] };
const w64 = (p: P64) => { const i = schnitte(p.D, p.d, p.ap), L = p.l + p.la; return { t: (p.D - p.d) / 2, i, L, ges: i * L }; };
const D64: Task = task<P64>({
  id: 'dr64', karte: 'zeit', stufe: 2, familie: 'kette', title: 'Zapfen mit Schulter: Skizze und Drehweg',
  gen: erst<P64>({ D: 50, d: 34, l: 40, ap: 3, la: 2, o: ord(4) }, () => {
    const D = pick([40, 45, 50, 60, 70]);
    return { D, d: D - pick([10, 13, 14, 16, 18]), l: rng(25, 70, 5), ap: pick([2, 2.5, 3]), la: pick([1, 2, 3]), o: ord(4) };
  }),
  text: (p) => `Eine Stange ${l(`⌀${p.D} mm`)} steckt im Futter. Ihre freie Stirnfläche ist schon plangedreht. Am freien Ende drehst du einen Zapfen ${l(`⌀${p.d} mm`)}, ${l(`${p.l} mm`)} lang. Er endet an einer Schulter, dahinter bleibt ⌀${p.D} stehen. Der Meissel startet ${l(`${p.la} mm`)} vor der Stirnfläche. Erlaubt ist höchstens ${l(`a_p = ${fmt(p.ap)} mm`)}.<br><b>Mach zuerst eine Skizze</b> mit Rohteil, Zapfen und Weg des Meissels.<br>Gesucht: a) Werkstoff, der auf einer Seite weg muss (im Radius), b) Anzahl der Schnitte i, c) Vorschubweg L für einen Schnitt, d) Vorschubweg für alle Schnitte zusammen, e) Warum rechnest du keinen Überlauf l_u?`,
  asks: (p) => { const w = w64(p); return [
    { k: 'a) pro Seite', unit: 'mm', v: w.t },
    { k: 'b) i', unit: '', v: w.i, exakt: true },
    { k: 'c) L', unit: 'mm', v: w.L, exakt: true },
    { k: 'd) alle Schnitte', unit: 'mm', v: w.ges, exakt: true },
    W('e) Kein Überlauf, weil …', p.o[0], 'der Weg an der Schulter zu Ende ist', [
      ['der Anlauf den Überlauf schon ersetzt', 'Anlauf und Überlauf liegen an zwei verschiedenen Enden. Hier fehlt das Ende mit dem Überlauf.'],
      ['man beim Schruppen nie überläuft', 'Ohne Schulter fährt der Meissel auch beim Schruppen über das Ende hinaus.'],
      ['er in der Länge des Zapfens steckt', 'Die Länge l endet genau an der Schulter. Darin steckt kein Überlauf.'],
    ]),
  ]; },
  fehler: (p) => { const w = w64(p); return [
    { ask: 0, v: p.D - p.d, msg: 'Das ist der Unterschied der Durchmesser. Auf einer Seite ist es die Hälfte.' },
    { ask: 1, v: Math.ceil((p.D - p.d) / p.ap), msg: 'a_p zählt im Radius. Teile durch 2 · a_p.' },
    { ask: 1, v: Math.floor((p.D - p.d) / (2 * p.ap)), msg: 'Abgerundet bleibt Werkstoff stehen. Immer aufrunden.' },
    { ask: 2, v: p.l, msg: 'Der Anlauf vor der Stirnfläche fehlt.' },
    { ask: 2, v: p.l + 2 * p.la, msg: 'An der Schulter gibt es keinen Überlauf. Nur der Anlauf kommt dazu.' },
    { ask: 3, v: w.L, msg: 'Das ist ein Schnitt. Mal Anzahl Schnitte rechnen.' },
  ]; },
  tipps: () => [
    'Zeichne die Stange waagrecht mit Mittellinie. Links das Futter, rechts der dünnere Zapfen. Die Schulter ist die senkrechte Kante dazwischen.',
    'i = (d − d_1) : (2 · a_p), aufrunden. L = l + l_a, denn an der Schulter ist Schluss.',
    'd) Jeder Schnitt hat den gleichen Weg: i · L.',
  ],
  loesung: (p) => { const w = w64(p); return [
    `Formel ohne Zahlen: ${eq('i = (d − d_1) : (2 · a_p)')} und ${eq('L = l + l_a')}`,
    `a) ${eq(`(${p.D} − ${p.d}) mm : 2 = <b>${fmt(w.t)} mm</b>`)}`,
    `b) ${eq(`i = ${p.D - p.d} mm : (2 · ${fmt(p.ap)} mm) = ${fmt((p.D - p.d) / (2 * p.ap), 2)}`)}, aufgerundet <b>${w.i}</b>`,
    `c) ${eq(`L = ${p.l} mm + ${p.la} mm = <b>${w.L} mm</b>`)}`,
    `d) ${eq(`${w.i} · ${w.L} mm = <b>${w.ges} mm</b>`)}`,
    'e) <b>Der Weg ist an der Schulter zu Ende.</b> Würde der Meissel weiterfahren, schneidet er in die Schulter.',
  ]; },
  loesungsbild: (p) => { const w = w64(p); return A.zapfen({ D: p.D, d: p.d, l: p.l, la: p.la, i: w.i, t: `${w.i} Schnitte`, L: `L = ${w.L}` }); },
});

// ---------- dr65: Einrichteblatt mit Lücken, v_c aus dem Tabellenbuch ----------
/** Startwerte v_c in m/min, Drehen mit Hartmetall, TB S. 326: Längsrunddrehen Schruppen und Schlichten, dazu Querplandrehen (plan, für cn49). */
export const VC_TB = [
  { n: 'Baustahl, R_m bis 500 N/mm²', schr: 220, schl: 340, plan: 280 },
  { n: 'Baustahl, R_m über 500 N/mm²', schr: 170, schl: 290, plan: 230 },
  { n: 'Automatenstahl, R_m bis 570 N/mm²', schr: 200, schl: 300, plan: 250 },
  { n: 'Vergütungsstahl unlegiert, R_m bis 650 N/mm²', schr: 190, schl: 300, plan: 250 },
  { n: 'Gusseisen mit Lamellengrafit, bis 200 HB', schr: 280, schl: 450, plan: 370 },
];
type P65 = { i: number; d1: number; n2: number };
const D65: Task = task<P65>({
  id: 'dr65', karte: 'schnittdaten', stufe: 2, familie: 'umgekehrt', title: 'Einrichteblatt mit Lücken', src: 'Werte: Tabellenbuch Metall S. 326',
  gen: erst<P65>({ i: 0, d1: 64, n2: 1900 }, () => {
    const i = rng(0, VC_TB.length - 1, 1), d1 = pick([50, 64, 72, 80, 90]), d2 = d1 - pick([4, 6, 8]);
    return { i, d1, n2: Math.round(drehzahl(VC_TB[i].schl, d2) / 50) * 50 };
  }),
  text: (p) => `Auf dem Einrichteblatt für eine Drehmaschine fehlen Werte. Werkstoff: <b>${VC_TB[p.i].n}</b>. Werkzeug: Hartmetall, normale Bedingungen, Längsrunddrehen.${tab(['Arbeitsgang', '⌀ in mm', 'v_c in m/min', 'n in 1/min'], [
    ['Schruppen', `${p.d1}`, 'a) ?', 'c) ?'],
    ['Schlichten', 'd) ?', 'b) ?', `${p.n2}`],
  ])}v_c steht im Tabellenbuch: Schnittdaten beim Drehen, Richtwerte mit Hartmetall. Nimm den Startwert (fett gedruckt). Fülle die vier Lücken.`,
  asks: (p) => { const T = VC_TB[p.i]; return [
    { k: 'a) v_c Schruppen', unit: 'm/min', v: T.schr, exakt: true, d: 0 },
    { k: 'b) v_c Schlichten', unit: 'm/min', v: T.schl, exakt: true, d: 0 },
    { k: 'c) n Schruppen', unit: '1/min', v: drehzahl(T.schr, p.d1), d: 0 },
    { k: 'd) ⌀ Schlichten', unit: 'mm', v: drehzahl(T.schl, p.n2), d: 1 },
  ]; },
  fehler: (p) => { const T = VC_TB[p.i]; return [
    { ask: 0, v: T.schl, msg: 'Das ist die Spalte Schlichten. Schruppen steht links davon.' },
    { ask: 1, v: T.schr, msg: 'Das ist die Spalte Schruppen. Schlichten steht rechts davon.' },
    { ask: 2, v: T.schr / (Math.PI * p.d1), msg: 'Der Durchmesser muss in m stehen. Sonst fehlt der Faktor 1000.' },
    { ask: 2, v: drehzahl(T.schl, p.d1), msg: 'Zum Schruppen gehört das kleinere v_c.' },
    { ask: 3, v: drehzahl(T.schr, p.n2), msg: 'Zum Schlichten gehört das v_c der Spalte Schlichten.' },
  ]; },
  tipps: (p) => [
    `Suche zuerst die Zeile «${VC_TB[p.i].n}». Die drei Zahlen sind klein, Startwert, gross.`,
    'c) n = v_c : (π · d) mit d in m.',
    'd) Umstellen: d = v_c : (π · n). Das Resultat ist in m.',
  ],
  loesung: (p) => { const T = VC_TB[p.i], n = drehzahl(T.schr, p.d1), d = drehzahl(T.schl, p.n2); return [
    `Formel ohne Zahlen: ${eq('n = v_c : (π · d)')} und umgestellt ${eq('d = v_c : (π · n)')}`,
    `a) und b) Tabellenbuch, Zeile ${T.n}: Schruppen ${v(`${T.schr} m/min`)}, Schlichten ${v(`${T.schl} m/min`)}`,
    `c) ${eq(`n = ${T.schr} m/min : (π · ${fmt(p.d1 / 1000, 3)} m) = <b>${fmt(n, 0)} 1/min</b>`)}`,
    `d) ${eq(`d = ${T.schl} m/min : (π · ${p.n2} 1/min) = ${fmt(d / 1000, 4)} m = <b>${fmt(d, 1)} mm</b>`)}`,
    'Kontrolle: Nach dem Schruppen ist das Werkstück dünner. Der Durchmesser beim Schlichten muss also kleiner sein.',
  ]; },
});

// ---------- dr66: doppelter Vorschub, k_c aus dem Tabellenbuch ----------
/** k_c in N/mm² für h = 0,10 / 0,20 / 0,40 mm, TB S. 311. */
export const KC_TB: { w: string; k: [number, number, number] }[] = [
  { w: 'S235JR', k: [2633, 2340, 2080] },
  { w: 'E295', k: [3621, 3024, 2525] },
  { w: 'C45', k: [3057, 2553, 2132] },
  { w: '16MnCr5', k: [3821, 3191, 2665] },
  { w: '42CrMo4', k: [4549, 3799, 3173] },
  { w: 'GJL-200', k: [1814, 1525, 1283] },
];
const F66 = [0.1, 0.2, 0.4];
type P66 = { i: number; j: number; ap: number };
const w66 = (p: P66) => { const K = KC_TB[p.i].k, k1 = K[p.j], k2 = K[p.j + 1], f1 = F66[p.j], f2 = F66[p.j + 1], F1 = schnittkraft(p.ap * f1, k1), F2 = schnittkraft(p.ap * f2, k2); return { k1, k2, f1, f2, F1, F2, zu: (F2 / F1 - 1) * 100 }; };
const D66: Task = task<P66>({
  id: 'dr66', karte: 'kraft', stufe: 3, familie: 'waswaere', title: 'Doppelter Vorschub, doppelte Schnittkraft?', src: 'Werte: Tabellenbuch Metall S. 311',
  gen: erst<P66>({ i: 2, j: 1, ap: 3 }, () => ({ i: rng(0, KC_TB.length - 1, 1), j: pick([0, 1]), ap: pick([2, 2.5, 3, 4]) })),
  text: (p) => { const w = w66(p); return `Du drehst eine Welle aus <b>${KC_TB[p.i].w}</b> mit ${l(`a_p = ${fmt(p.ap)} mm`)} und ${l(`f = ${fmt(w.f1)} mm`)}. Dann stellst du den Vorschub auf ${l(`f = ${fmt(w.f2)} mm`)}. Der Einstellwinkel ist κ = 90°, darum ist die Spanungsdicke h = f. Scharfe Hartmetallplatte: C_1 = C_2 = 1.<br><b>Mach zuerst eine Skizze</b> der zwei Spanungsquerschnitte a_p × f. Schätze: Wird die Kraft doppelt so gross?<br>k_c fehlt. Hol die Werte im Tabellenbuch: Richtwerte für die spezifische Schnittkraft, Spalte der Spanungsdicke h.<br>Gesucht: a) k_c beim kleinen Vorschub, b) k_c beim grossen Vorschub, c) F_c beim kleinen Vorschub, d) F_c beim grossen Vorschub, e) Zunahme der Kraft in %.`; },
  asks: (p) => { const w = w66(p); return [
    { k: 'a) k_c klein', unit: 'N/mm²', v: w.k1, exakt: true, d: 0 },
    { k: 'b) k_c gross', unit: 'N/mm²', v: w.k2, exakt: true, d: 0 },
    { k: 'c) F_c klein', unit: 'N', v: w.F1, d: 0 },
    { k: 'd) F_c gross', unit: 'N', v: w.F2, d: 0 },
    { k: 'e) Zunahme', unit: '%', v: w.zu, tol: 0.02, d: 1 },
  ]; },
  fehler: (p) => { const w = w66(p); return [
    { ask: 0, v: w.k2, msg: 'Falsche Spalte. Beim kleinen Vorschub ist h klein und k_c gross.' },
    { ask: 1, v: w.k1, msg: 'Falsche Spalte. Beim grossen Vorschub ist h doppelt so gross.' },
    { ask: 3, v: 2 * w.F1, msg: 'k_c wird kleiner, wenn der Span dicker wird. Mit dem neuen k_c rechnen.' },
    { ask: 4, v: (w.F2 / w.F1) * 100, msg: 'Das ist die neue Kraft in % der alten. Die Zunahme ist 100 weniger.' },
    { ask: 4, v: 100, msg: 'Nur der Querschnitt nimmt um 100 % zu. k_c nimmt dabei ab.' },
  ]; },
  tipps: (p) => { const w = w66(p); return [
    `Zeile ${KC_TB[p.i].w}, Spalten h = ${fmt(w.f1)} und h = ${fmt(w.f2)}. Die ersten zwei Zahlen der Zeile sind Basiswerte, die brauchst du nicht.`,
    'F_c = a_p · f · k_c, für beide Vorschübe einzeln.',
    'e) (F_c gross − F_c klein) : F_c klein · 100 %',
  ]; },
  loesung: (p) => { const w = w66(p); return [
    `Formel ohne Zahlen: ${eq(f('F_c') + ' = a_p · f · k_c')}`,
    `a) und b) Tabellenbuch, ${KC_TB[p.i].w}: h = ${fmt(w.f1)} mm → <b>${w.k1} N/mm²</b>, h = ${fmt(w.f2)} mm → <b>${w.k2} N/mm²</b>`,
    `c) ${eq(`${f('F_c')} = ${fmt(p.ap)} mm · ${fmt(w.f1)} mm · ${w.k1} N/mm² = ${f(`<b>${fmt(w.F1, 0)} N</b>`)}`)}`,
    `d) ${eq(`${f('F_c')} = ${fmt(p.ap)} mm · ${fmt(w.f2)} mm · ${w.k2} N/mm² = ${f(`<b>${fmt(w.F2, 0)} N</b>`)}`)}`,
    `e) ${eq(`(${fmt(w.F2, 0)} − ${fmt(w.F1, 0)}) N : ${fmt(w.F1, 0)} N · 100 % = <b>${fmt(w.zu, 1)} %</b>`)}`,
    'Der Querschnitt verdoppelt sich, die Kraft nicht ganz. Ein dicker Span braucht pro mm² weniger Kraft. Darum schruppt man mit grossem Vorschub.',
  ]; },
  loesungsbild: (p) => { const w = w66(p); return A.zweiSpaene({ ap: `a_p = ${fmt(p.ap)}`, f1: `f = ${fmt(w.f1)}`, f2: `f = ${fmt(w.f2)}`, F1: `${fmt(w.F1, 0)} N`, F2: `${fmt(w.F2, 0)} N`, verh: w.F2 / w.F1 }); },
});

// ---------- dr67: Versuchsreihe Rautiefe, Eckenradius zurückrechnen ----------
const F67 = [0.15, 0.2, 0.25, 0.3, 0.35, 0.4];
/** Streuung der Messung je Zeile (höchstens ±3 %). */
const STREU = [1.02, 0.98, 1.03, 0.99, 1.01, 0.98];
type P67 = { r: number; x: number; g: number; o: number[][] };
export const mess67 = (p: { r: number; x: number }) => F67.map((q, i) => Math.round(rautiefe(q, p.r) * STREU[i] * (i === p.x ? 1.8 : 1) * 10) / 10);
/** Index des grössten Vorschubs, der die Grenze sicher einhält (theoretisch und gemessen gleich), sonst −1. */
export const best67 = (p: { r: number; x: number; g: number }) => {
  const th = F67.map((q) => rautiefe(q, p.r)), m = mess67(p), n = th.filter((t) => t <= p.g).length - 1;
  const ok = n >= 1 && n < F67.length - 1 && n !== p.x && n + 1 !== p.x && th[n] < 0.93 * p.g && th[n + 1] > 1.07 * p.g && m[n] <= p.g;
  return ok ? n : -1;
};
const D67: Task = task<P67>({
  id: 'dr67', karte: 'rautiefe', stufe: 3, familie: 'umgekehrt', title: 'Versuchsreihe: Welche Platte war gespannt?',
  gen: erst<P67>({ r: 0.8, x: 1, g: 16, o: ord(4) }, () => {
    for (;;) { const q = { r: pick([0.8, 1.2, 1.6]), x: rng(1, 4, 1), g: pick([4, 6.3, 10, 16]) }; if (best67(q) >= 0) return { ...q, o: ord(4) }; }
  }),
  text: (p) => { const m = mess67(p); return `Ein Lernender schlichtet einen Bolzen mit immer grösserem Vorschub und misst jedes Mal Rz. Welchen Eckenradius die Platte hat, wurde nicht aufgeschrieben. Eine Messung ist missraten, die Welle hat dort gerattert.${tab(['Messung', 'f in mm', 'Rz in µm'], F67.map((q, i) => [`${i + 1}`, fmt(q), fmt(m[i], 1)]))}Es gilt Rz ≈ R_th. Gesucht: a) Welche Messung passt nicht zur Reihe? b) Welchen Eckenradius r_ε hatte die Platte (0,4 / 0,8 / 1,2 / 1,6 mm)? c) Die Zeichnung verlangt höchstens Rz ${fmt(p.g)}. Welches ist der grösste Vorschub aus der Tabelle, der das sicher einhält? d) Welches Rz wäre ohne Rattern bei der missratenen Messung zu erwarten?`; },
  asks: (p) => {
    const falsch = [0, 1, 2, 3, 4, 5].filter((i) => i !== p.x), nah = [p.x - 1, p.x + 1, ...falsch.filter((i) => Math.abs(i - p.x) > 1)].slice(0, 3);
    return [
      W('a) Es passt nicht:', p.o[0], `Messung ${p.x + 1}`, nah.map((i) => [`Messung ${i + 1}`, `Rechne f² : Rz. Bei Messung ${i + 1} kommt fast das Gleiche heraus wie bei den meisten anderen.`])),
      { k: 'b) r_ε', unit: 'mm', v: p.r, exakt: true, d: 1 },
      { k: 'c) f', unit: 'mm', v: F67[best67(p)], exakt: true, d: 2 },
      { k: 'd) Rz ohne Rattern', unit: 'µm', v: rautiefe(F67[p.x], p.r), tol: 0.03, d: 1 },
    ];
  },
  fehler: (p) => [
    { ask: 2, v: F67[best67(p) + 1], msg: 'Dort liegt Rz schon über der Grenze.' },
    { ask: 2, v: F67[best67(p) - 1], msg: 'Es geht noch ein grösserer Vorschub. Er spart Zeit.' },
    { ask: 3, v: mess67(p)[p.x], msg: 'Das ist der gemessene Wert mit Rattern. Rechne mit R_th = f² : (8 · r_ε).' },
  ],
  tipps: () => [
    'Rz wächst mit f². Doppeltes f gibt vierfaches Rz. Welche Zeile springt aus der Reihe?',
    'Stelle R_th = f² : (8 · r_ε) nach r_ε um. Nimm eine gute Zeile und rechne Rz in mm (µm : 1000).',
    'c) Suche den grössten Vorschub mit Rz unter der Grenze. d) In die Formel einsetzen.',
  ],
  loesung: (p) => { const m = mess67(p), n = best67(p), i = p.x === 5 ? 4 : 5, r = (F67[i] ** 2 / (8 * m[i])) * 1000; return [
    `Formel ohne Zahlen: ${eq('R_th = f² : (8 · r_ε)')}, umgestellt ${eq('r_ε = f² : (8 · R_th)')}`,
    `a) <b>Messung ${p.x + 1}</b>. Rz ist dort fast doppelt so gross, wie es zur Reihe passt.`,
    `b) Mit Messung ${i + 1}: ${eq(`r_ε = (${fmt(F67[i])} mm)² : (8 · ${fmt(m[i] / 1000, 4)} mm) = ${fmt(r, 2)} mm`)}. Die Platte hat <b>r_ε = ${fmt(p.r, 1)} mm</b>.`,
    `c) <b>f = ${fmt(F67[n])} mm</b>: Rz ${fmt(m[n], 1)} liegt unter ${fmt(p.g)}. Beim nächsten Vorschub ist Rz ${fmt(m[n + 1], 1)}, das ist zu viel.`,
    `d) ${eq(`Rz = (${fmt(F67[p.x])} mm)² : (8 · ${fmt(p.r, 1)} mm) = ${fmt(rautiefe(F67[p.x], p.r) / 1000, 4)} mm = <b>${fmt(rautiefe(F67[p.x], p.r), 1)} µm</b>`)}`,
    `Bild: Die Linie ist die Formel. ${v('Orange')} gestrichelt ist die Grenze aus der Zeichnung.`,
  ]; },
  loesungsbild: (p) => A.rauKurve({ r: p.r, f: F67, rz: mess67(p), falsch: p.x, grenze: p.g }),
});

export const ABWECHSLUNG: Task[] = sauber([D64, D65, D66, D67]);
