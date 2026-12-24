// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Analyse-Tabelle, Werte aus dem Tabellenbuch, alte Namen.
// Basis: TB S. 131–134 (Kurznamen), S. 139 (Baustähle), S. 142 (Vergütungsstähle), S. 172 (Gusseisen). Analysewerte = Werte der Aufgabe.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { saeulen } from '../fe-c/bilder-abwechslung';
import * as B from './bilder';
import { flachVergleich } from './bilder-abwechslung';

// ---------- bz43: Streckgrenze hängt vom Durchmesser ab ----------
/** R_e vergütet (+QT) für Walzdurchmesser über 16 bis 40 mm und über 40 bis 100 mm, TB S. 142. */
export const RE_QT: Record<string, [number, number]> = { C45E: [430, 370], C60E: [520, 450], '34Cr4': [590, 460], '41Cr4': [660, 560], '42CrMo4': [750, 650], '30CrNiMo8': [850, 800] };
type P43 = { k: string; d1: number; d2: number; o: number[][] };
const BZ43: Task = task<P43>({
  id: 'bz43', karte: 'wahl', stufe: 2, familie: 'waswaere', title: 'Gleicher Stahl, dickere Welle', src: 'Werte nach TB S. 142',
  gen: erst<P43>({ k: '42CrMo4', d1: 30, d2: 60, o: [[1, 0, 2, 3]] }, () => ({ k: pick(Object.keys(RE_QT)), d1: pick([20, 25, 30, 40]), d2: pick([50, 60, 80, 100]), o: ord(4) })),
  text: (p) => `Eine Welle aus ${p.k}, vergütet (+QT), hat ⌀ ${p.d1} mm. Die neue, grössere Maschine bekommt eine Welle aus dem gleichen Stahl mit ⌀ ${p.d2} mm. Der Kurzname sagt nichts über die Streckgrenze. Hol sie im Tabellenbuch (Tabelle «Vergütungsstähle», Festigkeitswerte für den Walzdurchmesser). a) R_e bei ⌀ ${p.d1} mm? b) R_e bei ⌀ ${p.d2} mm? c) Um wie viel Prozent ist R_e bei der dicken Welle kleiner? d) Warum ist das so?`,
  asks: (p) => {
    const [a, b] = RE_QT[p.k];
    return [
      { k: `a) R_e bei ⌀ ${p.d1}`, unit: 'N/mm²', v: a, exakt: true, d: 0 },
      { k: `b) R_e bei ⌀ ${p.d2}`, unit: 'N/mm²', v: b, exakt: true, d: 0 },
      { k: 'c) Abnahme', unit: '%', v: ((a - b) / a) * 100, d: 1 },
      W('d) Grund', p.o[0], 'Der Kern kühlt beim Abschrecken langsamer ab.', [
        ['Der dicke Stab enthält deutlich weniger Kohlenstoff.', 'Gleicher Kurzname heisst gleiche Zusammensetzung, bei jedem Durchmesser.'],
        ['Die Kraft verteilt sich auf einen grösseren Querschnitt.', 'Das senkt die Spannung. Die Streckgrenze ist aber ein Kennwert des Werkstoffs.'],
        ['Der dicke Stab wird beim Anlassen viel zu heiss.', 'Die Anlasstemperatur ist für beide gleich. Entscheidend ist das Abschrecken vorher.'],
      ]),
    ];
  },
  fehler: (p) => {
    const [a, b] = RE_QT[p.k];
    return [
      { ask: 0, v: b, msg: 'Das ist die Spalte für die dicke Welle (über 40 bis 100 mm).' },
      { ask: 1, v: a, msg: 'Das ist die Spalte für die dünne Welle (über 16 bis 40 mm).' },
      { ask: 2, v: ((a - b) / b) * 100, msg: 'Bezogen wird auf die dünne Welle. Sie ist 100 %.' },
      { ask: 2, v: (b / a) * 100, msg: 'So viel Prozent bleiben übrig. Gefragt ist die Abnahme.' },
    ];
  },
  tipps: () => ['In der Tabelle gibt es für R_e zwei Spalten: über 16 bis 40 mm und über 40 bis 100 mm.', 'Zeile mit +QT nehmen (vergütet), nicht +N (normalgeglüht).', 'Abnahme in Prozent = (R_e dünn − R_e dick) : R_e dünn · 100 %.'],
  loesung: (p) => {
    const [a, b] = RE_QT[p.k];
    return [
      `Formel ohne Zahlen: ${eq('Abnahme = (R_e1 − R_e2) : R_e1 · 100 %')}`,
      `a) ${p.k} +QT, über 16 bis 40 mm: <b>R_e = ${a} N/mm²</b>. b) Über 40 bis 100 mm: <b>R_e = ${b} N/mm²</b>.`,
      `c) ${eq(`(${a} − ${b}) : ${a} · 100 % = <b>${fmt(((a - b) / a) * 100, 1)} %</b>`)}`,
      'd) <b>Der Kern kühlt langsamer ab.</b> Er bekommt weniger Martensit und bleibt weicher. Darum gelten Festigkeitswerte immer nur für einen Durchmesserbereich.',
    ];
  },
  loesungsbild: (p) => saeulen(`${p.k} +QT: Streckgrenze in N/mm²`, [{ n: `⌀ ${p.d1} mm`, w: RE_QT[p.k][0], t: String(RE_QT[p.k][0]) }, { n: `⌀ ${p.d2} mm`, w: RE_QT[p.k][1], t: String(RE_QT[p.k][1]) }], 900),
});

// ---------- bz44: Analyse → Kurzname ----------
const ANALYSE: { k: string; w: [number, number, number, number, number]; lies: string }[] = [
  { k: '42CrMo4', w: [0.41, 1.05, 0.1, 0.21, 0.75], lies: '42 : 100 = 0,42 % C, dazu 4 : 4 = 1 % Cr und etwas Mo' },
  { k: '34Cr4', w: [0.34, 1.08, 0.11, 0.02, 0.72], lies: '34 : 100 = 0,34 % C und 4 : 4 = 1 % Cr, kein Mo' },
  { k: '16MnCr5', w: [0.17, 0.95, 0.08, 0.02, 1.18], lies: '16 : 100 = 0,16 % C und 5 : 4 = 1,25 % Mn, dazu etwas Cr' },
  { k: 'C45E', w: [0.46, 0.12, 0.1, 0.01, 0.65], lies: '45 : 100 = 0,45 % C, sonst nichts zugegeben' },
  { k: 'C15E', w: [0.15, 0.1, 0.08, 0.01, 0.45], lies: '15 : 100 = 0,15 % C, sonst nichts zugegeben' },
  { k: 'X5CrNi18-10', w: [0.04, 18.2, 9.6, 0.15, 1.5], lies: '5 : 100 = 0,05 % C, 18 % Cr und 10 % Ni' },
];
type P44 = { i: number[]; o: number[][] };
const BZ44: Task = task<P44>({
  id: 'bz44', karte: 'chemie', stufe: 3, familie: 'umgekehrt', title: 'Drei Stangen, Etiketten weg',
  gen: erst<P44>({ i: [2, 0, 3, 1], o: [[1, 0, 2, 3], [2, 3, 0, 1], [0, 2, 1, 3]] }, () => ({ i: mischen([0, 1, 2, 3, 4, 5]).slice(0, 4), o: ord(4, 4, 4) })),
  text: (p) => `Im Lager liegen drei Stangen ohne Etikett. Ein Prüfgerät misst die Zusammensetzung in %:<table class="tabelle"><tr><th>Stange</th><th>C</th><th>Cr</th><th>Ni</th><th>Mo</th><th>Mn</th></tr>${p.i.slice(0, 3).map((j, n) => `<tr><td>${'ABC'[n]}</td>${ANALYSE[j].w.map((x) => `<td>${fmt(x, 2)}</td>`).join('')}</tr>`).join('')}</table>Messwerte weichen immer etwas vom Kurznamen ab. Kleine Mengen (unter etwa 0,2 % Cr, Ni oder Mo) stehen nicht im Namen. Mangan bis etwa 0,8 % auch nicht, bei nichtrostendem Stahl bis 2 %. Welcher Stahl ist welche Stange?`,
  asks: (p) => [0, 1, 2].map((n) => W(`Stange ${'ABC'[n]}`, p.o[n], ANALYSE[p.i[n]].k, p.i.filter((_, j) => j !== n).map((j) => [ANALYSE[j].k, `${ANALYSE[j].k} liest man so: ${ANALYSE[j].lies}. Das passt nicht zu dieser Zeile.`]))),
  tipps: () => ['Schau zuerst auf Chrom: über 5 % heisst hochlegiert, der Name beginnt mit X.', 'Dann C mal 100: Das ist die erste Zahl im Namen.', 'Cr und Mn mal 4, Mo mal 10. Runde auf die nächste ganze Zahl. Stimmt es nicht genau, zählt der nächste Name.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('Zahl im Namen = Gehalt · Faktor')} (C: 100, Cr, Mn, Ni: 4, Mo: 10; bei X-Stählen Cr und Ni: 1)`,
    ...[0, 1, 2].map((n) => { const a = ANALYSE[p.i[n]]; return `Stange ${'ABC'[n]} (${fmt(a.w[0], 2)} % C, ${fmt(a.w[1], 2)} % Cr) ist <b>${a.k}</b>: ${a.lies}.`; }),
    'In der Praxis muss jede Stange beschriftet bleiben. Schneide immer am Ende ohne Beschriftung ab.',
  ],
  loesungsbild: () => B.faktorTafel(),
});

// ---------- bz45: S235 durch höherfesten Stahl ersetzen ----------
type P45 = { a: string; n: string; b: number; t: number; o: number[][] };
const RE = (k: string) => Number(k.slice(1, 4));
const w45 = (p: P45) => { const Sa = p.b * p.t, Sn = (Sa * RE(p.a)) / RE(p.n), tn = Math.ceil(Sn / p.b); return { Sa, Sn, tn, spar: (1 - tn / p.t) * 100 }; };
const BZ45: Task = task<P45>({
  id: 'bz45', karte: 'verwendung', stufe: 3, familie: 'kette', title: 'Leichter bauen mit höherfestem Stahl',
  gen: erst<P45>({ a: 'S235JR', n: 'S355J2', b: 60, t: 10, o: [[1, 2, 0]] }, () => { const [a, n] = pick([['S235JR', 'S355J2'], ['S275J0', 'S355J2'], ['S235JR', 'S275J0']]); return { a, n, b: pick([40, 50, 60, 80]), t: pick([10, 12, 15]), o: ord(3) }; }),
  text: (p) => `Eine Zuglasche aus Flachstahl ${p.b} × ${p.t} mm ist aus ${p.a}. Sie wird nur auf Zug belastet. Neu soll sie aus ${p.n} sein, gleich breit und dünner. Sie soll bei der gleichen Kraft zu fliessen beginnen. Die Streckgrenzen liest du aus den Kurznamen (sie gelten bis 16 mm Dicke). Zeichne beide Querschnitte. a) Welchen Querschnitt braucht die neue Lasche mindestens? b) Welche Dicke wählst du, in ganzen Millimetern? c) Wie viel Prozent Masse sparst du damit? d) Beide Laschen tragen dieselbe Kraft. Wie stark dehnt sich die neue elastisch?`,
  asks: (p) => {
    const w = w45(p);
    return [
      { k: 'a) S_min', unit: 'mm²', v: w.Sn },
      { k: 'b) Dicke t', unit: 'mm', v: w.tn, exakt: true, d: 0 },
      { k: 'c) Ersparnis', unit: '%', v: w.spar, d: 1 },
      W('d) Dehnung', p.o[0], 'mehr als die alte', [
        ['gleich wie die alte', 'Der E-Modul ist gleich, aber der Querschnitt ist kleiner. Also ist die Spannung grösser, und damit die Dehnung.'],
        ['weniger als die alte', 'Höherfest heisst nicht steifer: Der E-Modul ist bei allen Stählen fast gleich.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = w45(p);
    return [
      { ask: 0, v: (w.Sa * RE(p.n)) / RE(p.a), msg: 'Verkehrt herum: Der festere Stahl braucht weniger Querschnitt.' },
      { ask: 1, v: w.tn - 1, msg: 'Abgerundet ist der Querschnitt zu klein. Hier immer aufrunden.' },
      { ask: 2, v: (1 - w.Sn / w.Sa) * 100, msg: 'Das wäre die Ersparnis mit dem genauen Querschnitt. Rechne mit der gewählten Dicke.' },
      { ask: 2, v: 100 - w.spar, msg: 'So viel Masse bleibt übrig. Gefragt ist die Ersparnis.' },
    ];
  },
  tipps: () => ['Gleiche Kraft bis zum Fliessen: R_e · S ist vorher und nachher gleich gross.', 'S_neu = S_alt · R_e,alt : R_e,neu. Dann durch die Breite teilen und aufrunden.', 'Gleiche Länge, gleiche Breite, gleiche Dichte: Die Masse ändert sich wie die Dicke.'],
  loesung: (p) => {
    const w = w45(p);
    return [
      `Formel ohne Zahlen: ${eq('F = R_e1 · S_1 = R_e2 · S_2')}, also ${eq('S_2 = S_1 · R_e1 : R_e2')}`,
      `${p.a}: R_e = ${RE(p.a)} N/mm². ${p.n}: R_e = ${RE(p.n)} N/mm². ${eq(`S_1 = ${p.b} mm · ${p.t} mm = ${w.Sa} mm²`)}`,
      `a) ${eq(`S_2 = ${w.Sa} mm² · ${RE(p.a)} : ${RE(p.n)} = <b>${fmt(w.Sn, 0)} mm²</b>`)}`,
      `b) ${eq(`t = ${fmt(w.Sn, 0)} mm² : ${p.b} mm = ${fmt(w.Sn / p.b, 2)} mm`)}, aufgerundet <b>${w.tn} mm</b>.`,
      `c) ${eq(`(${p.t} − ${w.tn}) : ${p.t} · 100 % = <b>${fmt(w.spar, 1)} %</b>`)}`,
      'd) <b>Mehr als die alte.</b> Der E-Modul ist gleich, die Spannung ist höher. Kommt es auf Steifigkeit an (Maschinengestell), bringt höherfester Stahl nichts.',
    ];
  },
  loesungsbild: (p) => flachVergleich(p.b, p.t, w45(p).tn, p.a, p.n),
});

// ---------- bz46: alte Gussbezeichnung ----------
type P46 = { art: 'L' | 'S'; z: number; o: number[][] };
const BZ46: Task = task<P46>({
  id: 'bz46', karte: 'guss', stufe: 2, familie: 'umgekehrt', title: 'Alte Zeichnung: Gussname übersetzen', src: 'nach TB S. 172',
  gen: erst<P46>({ art: 'L', z: 25, o: [[1, 0, 2, 3], [2, 0, 1]] }, () => ({ ...pick([...[15, 20, 25, 30].map((z) => ({ art: 'L' as const, z })), ...[40, 50, 60, 70].map((z) => ({ art: 'S' as const, z }))]), o: ord(4, 3) })),
  text: (p) => `Du überarbeitest eine alte Zeichnung. Im Schriftfeld steht als Werkstoff «${p.art === 'L' ? 'GG' : 'GGG'}-${p.z}». So schreibt man heute nicht mehr. Im Tabellenbuch (Tabelle «Einteilung der Gusseisenwerkstoffe», Spalte Beispiele) steht bei jeder Gusseisenart der heutige Name und darunter in Klammern der alte. Vergleiche die Paare und finde die Regel. a) Welche Mindestzugfestigkeit hat der Werkstoff? b) Wie beginnt sein heutiger Kurzname? c) Welche Form hat der Grafit?`,
  asks: (p) => {
    const n = `EN-GJ${p.art}-${p.z * 10}`, x = p.art === 'L' ? 'S' : 'L';
    return [
      { k: 'a) R_m', unit: 'N/mm²', v: p.z * 10, exakt: true, d: 0 },
      W('b) heutiger Name', p.o[0], n, [
        [`EN-GJ${x}-${p.z * 10}`, x === 'S' ? 'GJS ist Gusseisen mit Kugelgrafit. Früher hiess das GGG, mit drei G.' : 'GJL ist Gusseisen mit Lamellengrafit. Früher hiess das GG, mit zwei G.'],
        [`EN-GJ${p.art}-${p.z}`, 'Die neue Zahl steht in N/mm². Sie ist zehnmal so gross wie die alte.'],
        [`EN-GJMB-${p.z * 10}`, 'GJMB ist schwarzer Temperguss. Früher hiess das GTS.'],
      ]),
      W('c) Grafit', p.o[1], p.art === 'L' ? 'Lamellen' : 'Kugeln', [
        [p.art === 'L' ? 'Kugeln' : 'Lamellen', p.art === 'L' ? 'Kugeln gehören zu GGG (heute GJS).' : 'Lamellen gehören zu GG (heute GJL).'],
        ['Flocken', 'Flocken (Temperkohle) gehören zu Temperguss, früher GTW und GTS.'],
      ]),
    ];
  },
  fehler: (p) => [{ ask: 0, v: p.z, msg: 'Vergleiche im Tabellenbuch: Aus GG-15 wird EN-GJL-150. Die Zahl wird zehnmal so gross.' }],
  tipps: () => ['Im Tabellenbuch steht zum Beispiel EN-GJL-150 und darunter (GG-15).', 'Zwei G: Lamellengrafit. Drei G: Kugelgrafit.', 'Die alte Zahl war die Festigkeit in kp/mm². 1 kp/mm² ist rund 10 N/mm².'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('R_m in N/mm² = alte Zahl · 10')}`,
    `a) ${eq(`R_m = ${p.z} · 10 = <b>${p.z * 10} N/mm²</b>`)}`,
    `b) ${p.art === 'L' ? 'GG = Gusseisen mit Lamellengrafit, heute GJL' : 'GGG = Gusseisen mit Kugelgrafit, heute GJS'}: <b>EN-GJ${p.art}-${p.z * 10}</b>${p.art === 'S' ? '. Bei Kugelgrafit folgt noch die Bruchdehnung, z. B. EN-GJS-400-18.' : '.'}`,
    `c) Der Grafit liegt als <b>${p.art === 'L' ? 'Lamellen' : 'Kugeln'}</b> im Gefüge.`,
  ],
  loesungsbild: (p) => B.grafit(p.art, { name: true }),
});

export const ABWECHSLUNG: Task[] = sauber([BZ43, BZ44, BZ45, BZ46]);
