// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Messwert-Tabelle, Wert aus dem Tabellenbuch, umgekehrt.
// Tabellenwerte im Seitenbild geprüft: TB S. 253 (Passfedern DIN 6885-1), S. 249 (Nenn-⌀ der Zylinderstifte).
import { task, type NumAsk, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';
import { feder, fu, htrNabe, kreis, ltr, PASSFEDERN, pvorh } from './rechnen';

const EIG = 'eigene Aufgabe';
const ex = (k: string, unit: string, v: number, d?: number): NumAsk => ({ k, unit, v: +v.toFixed(6), exakt: true, ...(d === undefined ? {} : { d }) });
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const zeile = (d1: number) => { const z = feder(d1); return `über ${z.von} bis ${z.bis} mm`; };

// ---------- wn51: Nutmasse für die Werkstattzeichnung, nur Text, TB ----------
const W51: Task = task<{ d1: number }>({
  id: 'wn51', karte: 'passfeder', stufe: 2, familie: 'kette', title: 'Nuten bemassen: Was misst die Werkstatt?', src: `${EIG}, Tabelle TB S. 253`,
  gen: erst({ d1: 36 }, () => ({ d1: pick([18, 20, 25, 28, 32, 36, 40, 45, 50, 55, 60, 70]) })),
  text: (p) => `Eine Riemenscheibe sitzt mit einer Passfeder DIN 6885-1 (hohe Form) auf einer Welle ⌀${p.d1} mm. Du zeichnest Welle und Scheibe. In der Werkstatt misst man die Nuttiefe nicht direkt: An der Welle misst man vom Nutgrund bis zur gegenüberliegenden Seite der Welle. In der Bohrung misst man vom Nutgrund bis zur gegenüberliegenden Seite der Bohrung. Mach zuerst zwei Skizzen im Querschnitt, eine für die Welle, eine für die Nabe. Die Masse der Passfeder und der Nuten fehlen: Tabellenbuch, Tabelle «Passfedern». a) Nutbreite b? b) Wellennuttiefe t_1? c) Prüfmass an der Welle? d) Prüfmass in der Nabe? e) Wie viel Luft bleibt über dem Rücken der Passfeder?`,
  asks: (p) => {
    const z = feder(p.d1);
    return [ex('a) b', 'mm', z.b), ex('b) t_1', 'mm', z.t1, 1), ex('c) Prüfmass Welle', 'mm', p.d1 - z.t1, 1), ex('d) Prüfmass Nabe', 'mm', p.d1 + z.t2, 1), ex('e) Spiel am Rücken', 'mm', z.t1 + z.t2 - z.h, 1)];
  },
  fehler: (p) => {
    const z = feder(p.d1);
    return [
      { ask: 0, v: z.h, msg: 'Das ist die Höhe h der Passfeder. Gefragt ist die Breite b.' },
      { ask: 1, v: z.t2, msg: 't_2 ist die Tiefe in der Nabe. Die Passfeder sitzt tiefer in der Welle.' },
      { ask: 2, v: p.d1 / 2 - z.t1, msg: 'Gemessen wird bis zur anderen Seite der Welle, nicht bis zur Mitte.' },
      { ask: 2, v: p.d1 - 2 * z.t1, msg: 'Die Nut gibt es nur auf einer Seite. t_1 nur einmal abziehen.' },
      { ask: 3, v: p.d1 + z.t1, msg: 'In der Nabe gilt t_2, nicht t_1.' },
      { ask: 3, v: p.d1 + z.h - z.t1, msg: 'So hoch steht die Passfeder über der Welle. Die Nabennut ist t_2 tief.' },
    ];
  },
  tipps: () => [
    'Die Tabelle nimmt den Wellendurchmesser d_1. «über … bis» heisst: Der obere Wert gehört noch dazu.',
    'Welle: Die Nut nimmt etwas weg, also d_1 − t_1. Nabe: Die Nut macht die Bohrung höher, also d_1 + t_2.',
    'Spiel am Rücken: Beide Nuttiefen zusammen, minus die Höhe der Passfeder.',
  ],
  loesung: (p) => {
    const z = feder(p.d1);
    return [
      `Formel ohne Zahlen: Welle ${eq(`${l('d_1')} − ${l('t_1')}`)}, Nabe ${eq(`${l('d_1')} + ${l('t_2')}`)}, Spiel ${eq(`${l('t_1')} + ${l('t_2')} − ${l('h')}`)}`,
      `a) und b) Spalte ${zeile(p.d1)}: <b>b = ${z.b} mm</b>, h = ${z.h} mm, <b>t_1 = ${fmt(z.t1)} mm</b>, t_2 = ${fmt(z.t2)} mm`,
      `c) ${eq(`${p.d1} mm − ${fmt(z.t1)} mm = <b>${fmt(p.d1 - z.t1, 1)} mm</b>`)}`,
      `d) ${eq(`${p.d1} mm + ${fmt(z.t2)} mm = <b>${fmt(p.d1 + z.t2, 1)} mm</b>`)}`,
      `e) ${eq(`${fmt(z.t1)} mm + ${fmt(z.t2)} mm − ${z.h} mm = <b>${fmt(z.t1 + z.t2 - z.h, 1)} mm</b>`)}. Die Passfeder trägt nur an den Seiten, nie am Rücken.`,
    ];
  },
  loesungsbild: (p) => {
    const z = feder(p.d1);
    return A.nutMasse({ b: `b = ${z.b}`, welle: fmt(p.d1 - z.t1, 1), nabe: fmt(p.d1 + z.t2, 1) });
  },
});

// ---------- wn52: Messreihe am Antrieb, grösstes Moment suchen ----------
type P52 = { d1: number; L: number; i: number };
/** Messreihen (Werte der Aufgabe): n in 1/min, P in kW. */
export const REIHE: { n: number[]; P: number[] }[] = [
  { n: [150, 300, 600, 1200], P: [2.2, 3.6, 5.5, 7.5] },
  { n: [200, 400, 800, 1600], P: [1.5, 5.5, 7.5, 9] },
  { n: [100, 250, 500, 1000], P: [1, 2.2, 5.5, 7.5] },
];
const mom = (P: number, n: number) => (P * 1000 * 60) / (2 * Math.PI * n);
const g52 = (p: P52) => {
  const r = REIHE[p.i], M = r.n.map((n, i) => mom(r.P[i], n)), Mm = Math.max(...M), z = feder(p.d1), F = fu(Mm, p.d1), h = htrNabe(z.h, z.t1), lt = ltr('A', p.L, z.b), q = pvorh(F, h, lt);
  return { r, M, Mm, k: M.indexOf(Mm), z, F, h, lt, q };
};
const W52: Task = task<P52>({
  id: 'wn52', karte: 'pressung', stufe: 3, familie: 'kette', title: 'Messreihe: Wann wird die Passfeder am stärksten belastet?', src: EIG,
  gen: erst<P52>({ d1: 35, L: 40, i: 0 }, () => ({ d1: pick([28, 35, 40]), L: pick([36, 40, 45, 50]), i: pick([0, 1, 2]) })),
  text: (p) => {
    const w = g52(p), z = w.z;
    return `Ein Antrieb mit verstellbarer Drehzahl wurde vermessen: ${tab(['Messung', ...w.r.n.map((_, i) => `${i + 1}`)], [['n in 1/min', ...w.r.n.map(String)], ['P in kW', ...w.r.P.map((x) => fmt(x, 1))]])}Das Zahnrad sitzt mit einer Passfeder Form A, ${z.b} × ${z.h} × ${p.L}, auf der Welle ⌀${p.d1} mm. Die Wellennut ist t_1 = ${fmt(z.t1)} mm tief. Die Nabe ist aus S235 (R_e = 235 N/mm²). a) Wie gross ist das grösste Drehmoment? b) Wie gross ist dann die Umfangskraft am Wellenumfang? c) Wie gross ist die Flächenpressung an der Nabe? d) Welche Sicherheit gegen R_e hat die Nabe? Verlangt ist mindestens 1,5.`;
  },
  asks: (p) => {
    const w = g52(p);
    return [{ k: 'a) M_t max', unit: 'N·m', v: w.Mm }, { k: 'b) F_u', unit: 'N', v: w.F }, { k: 'c) p_vorh', unit: 'N/mm²', v: w.q }, { k: 'd) Sicherheit v', unit: '', v: 235 / w.q }];
  },
  fehler: (p) => {
    const w = g52(p);
    return [
      ...w.M.map((x, i) => ({ ask: 0, v: x, msg: i === 3 ? 'Das ist die Messung mit der grössten Leistung. Bei hoher Drehzahl ist das Moment trotzdem kleiner.' : `Das ist Messung ${i + 1}. Eine andere Messung gibt ein grösseres Moment.` })).filter((_, i) => i !== w.k),
      { ask: 0, v: w.Mm / 60, msg: 'n von 1/min in 1/s umrechnen: durch 60 teilen.' },
      { ask: 1, v: w.F / 2, msg: 'Der Hebelarm ist d_1 : 2, nicht d_1.' },
      { ask: 2, v: pvorh(w.F, w.h, p.L), msg: 'Bei Form A tragen die runden Enden nicht: l_tr = l − b.' },
      { ask: 2, v: pvorh(w.F, w.z.h, w.lt), msg: 'In der Nabe trägt nur der Teil über der Welle: h_tr = h − t_1.' },
    ];
  },
  tipps: () => [
    'Die grösste Leistung bedeutet nicht das grösste Moment. Rechne M_t für jede Spalte.',
    'M_t = P : (2 · π · n), mit P in W und n in 1/s.',
    'F_u = 2 · M_t : d_1. Dann p = F_u : (h_tr · l_tr) mit h_tr = h − t_1 und l_tr = l − b.',
  ],
  loesung: (p) => {
    const w = g52(p), z = w.z;
    return [
      `Formel ohne Zahlen: ${eq(`${m('M_t')} = P : (2 · π · n)`)}, ${eq(`${f('F_u')} = 2 · ${m('M_t')} : ${l('d_1')}`)}, ${eq(`p = ${f('F_u')} : (h_tr · l_tr)`)}`,
      `Momente der vier Messungen: ${w.M.map((x) => `${fmt(x, 1)} N·m`).join(' · ')}`,
      `a) Messung ${w.k + 1}: ${eq(`${m('M_t')} = ${fmt(w.r.P[w.k] * 1000)} W : (2 · π · ${w.r.n[w.k]} : 60 s) = ${m(`<b>${fmt(w.Mm, 1)} N·m</b>`)}`)}`,
      `b) ${eq(`${f('F_u')} = 2 · ${fmt(w.Mm * 1000, 0)} N·mm : ${p.d1} mm = ${f(`<b>${fmt(w.F, 0)} N</b>`)}`)}`,
      `c) ${eq(`h_tr = ${z.h} − ${fmt(z.t1)} = ${fmt(w.h)} mm`)}, ${eq(`l_tr = ${p.L} − ${z.b} = ${w.lt} mm`)}, ${eq(`p = ${fmt(w.F, 0)} N : (${fmt(w.h)} · ${w.lt}) mm² = <b>${fmt(w.q, 1)} N/mm²</b>`)}`,
      `d) ${eq(`v = 235 : ${fmt(w.q, 1)} = <b>${fmt(235 / w.q, 2)}</b>`)}. Verlangt ist 1,5: ${235 / w.q >= 1.5 ? 'Das reicht.' : 'Das reicht nicht. Eine längere Passfeder hilft.'}`,
    ];
  },
  loesungsbild: (p) => {
    const w = g52(p);
    return B.verbindung({ form: 'A', l: `l = ${p.L}`, ltr: `l_tr = ${w.lt}`, tragend: `h_tr = ${fmt(w.h)}`, d1: `⌀${p.d1}`, Mt: 'M_t', Fu: 'F_u' });
  },
});

// ---------- wn53: Abscherstift soll brechen, abrunden statt aufrunden, nur Text ----------
export const D_STIFT = [3, 4, 5, 6, 8];
type P53 = { d: number; r: number; k: number; Rm: number };
const g53 = (p: P53) => {
  const tB = 0.8 * p.Rm, M = Math.ceil((tB * kreis(p.d) * p.k * p.r) / 1000 / 5) * 5, F = (M * 1000) / p.r, S = F / tB;
  return { tB, M, F, S, dr: Math.sqrt((4 * S) / Math.PI), Mbr: (tB * kreis(p.d) * p.r) / 1000 };
};
const W53: Task = task<P53>({
  id: 'wn53', karte: 'stifte', stufe: 3, familie: 'umgekehrt', title: 'Der Stift soll brechen: Überlastschutz', src: EIG,
  gen: erst<P53>({ d: 5, r: 50, k: 1.06, Rm: 500 }, () => ({ d: pick(D_STIFT.slice(0, 4)), r: pick([40, 50, 60, 75]), k: pick([1.04, 1.08, 1.12, 1.2]), Rm: pick([400, 500, 600]) })),
  text: (p) => {
    const w = g53(p);
    return `Zwei Kupplungsflansche einer Förderschnecke liegen flach aneinander. Ein einziger Zylinderstift verbindet sie. Er steckt parallel zur Wellenachse in beiden Flanschen, ${p.r} mm neben der Achse. Klemmt ein Stein die Schnecke fest, muss der Stift brechen, bevor das Drehmoment ${w.M} N·m übersteigt. So bleibt das Getriebe ganz. Der Stift hat R_m = ${p.Rm} N/mm². Annahme für den Bruch: τ_aB = 0,8 · R_m. Stifte gibt es mit ⌀ ${D_STIFT.join(', ')} mm. Mach zuerst eine Skizze. a) Welche Kraft wirkt bei ${w.M} N·m quer auf den Stift? b) Wie viele Querschnitte des Stifts werden abgeschert? c) Bei welchem Durchmesser bricht der Stift genau bei ${w.M} N·m? d) Welchen Stift baust du ein? e) Bei welchem Drehmoment bricht dieser Stift?`;
  },
  asks: (p) => {
    const w = g53(p);
    return [{ k: 'a) F', unit: 'N', v: w.F }, ex('b) Anzahl Querschnitte', '', 1), { k: 'c) d gerechnet', unit: 'mm', v: w.dr }, ex('d) Stift-⌀', 'mm', p.d), { k: 'e) M beim Bruch', unit: 'N·m', v: w.Mbr }];
  },
  fehler: (p) => {
    const w = g53(p), gr = D_STIFT[D_STIFT.indexOf(p.d) + 1];
    return [
      { ask: 0, v: 2 * w.F, msg: `Der Hebelarm ist der Abstand zur Achse, also ${p.r} mm. Nicht halbieren.` },
      { ask: 0, v: w.F / 2, msg: 'Es gibt nur einen Stift auf einer Seite. Die Kraft teilt sich nicht auf.' },
      { ask: 1, v: 2, msg: 'Zwei Querschnitte gibt es beim Querstift durch Nabe und Welle. Hier geht der Stift nur durch eine Trennfuge.' },
      { ask: 2, v: w.dr / Math.SQRT2, msg: 'Der Stift ist einschnittig: Die ganze Kraft wirkt auf einen Querschnitt.' },
      { ask: 2, v: Math.sqrt(w.S), msg: 'S ist eine Kreisfläche: d = √(4 · S : π).' },
      { ask: 3, v: gr, msg: `Aufrunden ist hier gefährlich: Mit ⌀${gr} mm bricht der Stift erst bei einem grösseren Drehmoment. Vorher geht das Getriebe kaputt.` },
    ];
  },
  tipps: () => [
    'Seitenansicht skizzieren: zwei Flansche, eine Trennfuge, ein Stift quer durch die Fuge. Wie oft wird er durchgeschnitten?',
    'F = M : r. Dann S = F : τ_aB und d = √(4 · S : π).',
    'Der Stift soll sicher brechen. Dickere Stifte halten mehr. Also auf- oder abrunden?',
  ],
  loesung: (p) => {
    const w = g53(p);
    return [
      `Formel ohne Zahlen: ${eq(`${f('F')} = ${m('M')} : ${l('r')}`)}, ${eq(`S = ${f('F')} : τ_aB`)}, ${eq(`${l('d')} = √(4 · S : π)`)}`,
      `a) ${eq(`${f('F')} = ${fmt(w.M * 1000)} N·mm : ${p.r} mm = ${f(`<b>${fmt(w.F, 1)} N</b>`)}`)}`,
      'b) Es gibt eine Trennfuge, also <b>1 Querschnitt</b> (einschnittig).',
      `c) ${eq(`τ_aB = 0,8 · ${p.Rm} = ${fmt(w.tB)} N/mm²`)}, ${eq(`S = ${fmt(w.F, 1)} N : ${fmt(w.tB)} N/mm² = ${fmt(w.S, 3)} mm²`)}, ${eq(`${l('d')} = √(4 · ${fmt(w.S, 3)} : π) ≈ <b>${fmt(w.dr, 2)} mm</b>`)}`,
      `d) Abrunden: <b>⌀${p.d} mm</b>. Ein dickerer Stift würde zu spät brechen.`,
      `e) ${eq(`${m('M')} = τ_aB · π · ${l('d')}² : 4 · ${l('r')} = ${fmt(w.tB)} · ${fmt(kreis(p.d), 4)} · ${p.r} N·mm ≈ ${m(`<b>${fmt(w.Mbr, 0)} N·m</b>`)}`)}`,
      'Sonst rundet man bei Stiften auf. Bei einer Sollbruchstelle rundet man ab.',
    ];
  },
  loesungsbild: (p) => {
    const w = g53(p);
    return A.abscherstift({ r: `${p.r}`, F: `F = ${fmt(w.F, 1)} N`, d: `⌀${p.d}, einmal`, unten: 'Ein Stift, eine Trennfuge: einschnittig' });
  },
});

// ---------- wn54: Alte Passfeder, Tabelle rückwärts lesen ----------
type P54 = { b: number; L: number; form: 'A' | 'C'; o: number[][] };
/** Passfedern und passende Nennlängen für wn54. */
const F54 = [8, 10, 12, 14, 16, 18, 20];
const W54: Task = task<P54>({
  id: 'wn54', karte: 'passfeder', stufe: 2, familie: 'umgekehrt', title: 'Alte Passfeder: Welche Welle gehört dazu?', src: `${EIG}, Tabelle TB S. 253`,
  gen: erst<P54>({ b: 14, L: 45, form: 'C', o: [[2, 0, 3, 1], [1, 0, 2]] }, () => ({ b: pick(F54), L: pick([56, 63, 70, 80]), form: pick(['A', 'C'] as const), o: ord(4, 3) })),
  text: (p) => {
    const z = PASSFEDERN.find((x) => x.b === p.b)!;
    return `Aus einer alten Maschine fällt eine Passfeder. Die Welle ist verschwunden. Du misst: ${p.b} mm breit, ${z.h} mm hoch, ${p.L} mm lang. Beide Enden sind rund. ${p.form === 'C' ? 'In der Mitte hat sie eine Bohrung mit Senkung für eine Schraube.' : 'Sie hat keine Bohrung.'} Lies die Tabelle «Passfedern» im Tabellenbuch rückwärts. a) Welche Form ist es? b) Wie dick kann die Welle höchstens gewesen sein? c) Wie tief war die Nut in der Welle? d) Ein Kollege sagt: «Die Welle hatte ⌀${z.von} mm.» Stimmt das?`;
  },
  asks: (p) => {
    const z = PASSFEDERN.find((x) => x.b === p.b)!;
    const why: Record<string, string> = {
      A: 'Form A hat runde Enden, aber keine Bohrung.', B: 'Form B hat gerade Enden.', C: 'Form C hat runde Enden und eine Bohrung für eine Halteschraube.', D: 'Form D hat eine Bohrung, aber gerade Enden.', E: 'Form E hat runde Enden und zwei Bohrungen.',
    };
    const andere = (p.form === 'C' ? ['A', 'D', 'E'] : ['B', 'C', 'E']).map((x): [string, string] => [`Form ${x}`, why[x]]);
    return [
      W('a) Form', p.o[0], `Form ${p.form}`, andere),
      ex('b) d_1 höchstens', 'mm', z.bis),
      ex('c) t_1', 'mm', z.t1, 1),
      W(`d) Welle ⌀${z.von} mm?`, p.o[1], `nein, dort ist die Passfeder schmaler`, [
        ['nein, dort ist die Passfeder breiter', 'Dünnere Wellen haben schmalere Passfedern.'],
        ['ja, der Wert steht in dieser Spalte', `In der Tabelle steht «über ${z.von}». Der Wert ${z.von} selbst gehört noch zur Spalte davor.`],
      ]),
    ];
  },
  fehler: (p) => {
    const z = PASSFEDERN.find((x) => x.b === p.b)!;
    return [
      { ask: 1, v: z.von, msg: 'Das ist die untere Grenze («über»). Gefragt ist die obere («bis»).' },
      { ask: 2, v: z.t2, msg: 'Das ist t_2, die Nuttiefe in der Nabe.' },
      { ask: 2, v: z.h, msg: 'h ist die Höhe der Passfeder. Nur ein Teil davon steckt in der Welle.' },
    ];
  },
  tipps: () => [
    'Suche zuerst in der Zeile b, dann in der gleichen Spalte nach oben und nach unten.',
    'Die Bilder der Formen stehen über der Tabelle: Enden rund oder gerade, mit oder ohne Bohrung.',
    '«über 30 bis 38» heisst: 30 gehört nicht dazu, 38 schon.',
  ],
  loesung: (p) => {
    const z = PASSFEDERN.find((x) => x.b === p.b)!, v = feder(z.von);
    return [
      'Formel ohne Zahlen: Spalte mit b und h suchen, dann d_1 und t_1 in der gleichen Spalte ablesen.',
      `a) Runde Enden, ${p.form === 'C' ? 'eine Bohrung' : 'keine Bohrung'}: <b>Form ${p.form}</b>`,
      `b) b = ${p.b} mm steht bei d_1 über ${z.von} bis ${z.bis} mm. Höchstens <b>${z.bis} mm</b>.`,
      `c) Gleiche Spalte: ${eq(`${l('t_1')} = <b>${fmt(z.t1)} mm</b>`)}`,
      `d) <b>Nein.</b> ⌀${z.von} mm gehört zur Spalte davor. Dort ist die Passfeder ${v.b} × ${v.h} mm.`,
      'Die Länge braucht man hier nicht.',
    ];
  },
  loesungsbild: () => B.formen(['A', 'B', 'C']),
});

export const ABWECHSLUNG: Task[] = sauber([W51, W52, W53, W54]);
