// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Tabelle, Wert aus dem Tabellenbuch, Fehler finden.
// Tabellenwerte im Seitenbild geprüft: TB S. 220 (Mindesteinschraubtiefen), S. 221 (Nennlängen ISO 4017),
// S. 232 (F_V, M_A, A_s), S. 241 (Mutterhöhe m, ISO 4033), S. 214 (Steigung P).
import { task, type NumAsk, type Task } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import * as A from './bilder-abwechslung';
import { re, TB232 } from './rechnen';

const EIG = 'eigene Aufgabe';
const ex = (k: string, unit: string, v: number, d?: number): NumAsk => ({ k, unit, v, exakt: true, ...(d === undefined ? {} : { d }) });
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

/** Nennlängen l der Sechskantschraube mit Gewinde bis zum Kopf, ab 16 mm (TB S. 221). */
const NENN = [16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 80, 90, 100];
/** nächste Nennlänge ≥ x */
export const nennlaenge = (x: number) => NENN.find((n) => n >= x - 1e-9)!;

// ---------- sv50: Grundlochgewinde, Einschraubtiefe aus dem TB, nur Text ----------
/** Mindesteinschraubtiefe l_e : d für 8.8 und Regelgewinde (TB S. 220). */
export const LE_88 = [
  { w: 'Gusseisen', dat: 'im Gehäuse aus Gusseisen', zeile: 'Gusseisenwerkstoffe', k: 1.5, k36: 1.3 },
  { w: 'Baustahl', dat: 'in der Grundplatte aus Baustahl mit R_m = 500 N/mm²', zeile: 'Baustahl, R_m = 400 … 600 N/mm²', k: 1.2, k36: 0.8 },
  { w: 'Al-Legierung', dat: 'im Gehäuse aus einer ausgehärteten Al-Legierung', zeile: 'Al-Legierungen, ausgehärtet', k: 1.6, k36: 0.8 },
];
type P50 = { d: number; t: number; i: number };
const g50 = (p: P50) => {
  const k = LE_88[p.i].k, le = k * p.d, lmin = p.t + le, n = nennlaenge(lmin);
  return { k, le, lmin, n, ist: n - p.t };
};
const S50: Task = task<P50>({
  id: 'sv50', karte: 'arten', stufe: 2, familie: 'kette', title: 'Deckel anschrauben: Wie lang muss die Schraube sein?', src: `${EIG}, Tabellen TB S. 220 und 221`,
  gen: erst<P50>({ d: 12, t: 15, i: 0 }, () => {
    for (;;) {
      const p = { d: pick([8, 10, 12, 16]), t: pick([8, 10, 12, 15, 18, 20]), i: pick([0, 1, 2]) };
      if (g50(p).n > g50(p).lmin + 0.5) return p;
    }
  }),
  text: (p) => `Ein Deckel aus Stahl ist ${p.t} mm dick. Eine Sechskantschraube M${p.d} der Festigkeitsklasse 8.8 hält ihn. Der Deckel hat ein Durchgangsloch. Das Gewinde sitzt ${LE_88[p.i].dat}, in einem Grundloch. Die Schraube hat Regelgewinde bis zum Kopf (ISO 4017) und keine Scheibe. Mach zuerst eine Skizze im Schnitt. Der Faktor für die Einschraubtiefe fehlt: Tabellenbuch S. 220, «Mindesteinschraubtiefen in Grundlochgewinde». a) Mit welchem Faktor mal d rechnest du? b) Wie gross ist die Mindesteinschraubtiefe l_e? c) Wie lang muss die Schraube mindestens sein? d) Welche Nennlänge bestellst du (Tabellenbuch S. 221)? e) Wie tief sitzt diese Schraube im Gewinde?`,
  asks: (p) => {
    const w = g50(p);
    return [ex('a) Faktor (l_e = Faktor · d)', '', w.k, 1), { k: 'b) l_e', unit: 'mm', v: w.le }, { k: 'c) l mindestens', unit: 'mm', v: w.lmin }, ex('d) Nennlänge l', 'mm', w.n), { k: 'e) wirkliche Einschraubtiefe', unit: 'mm', v: w.ist }];
  },
  fehler: (p) => {
    const w = g50(p);
    return [
      { ask: 0, v: LE_88[p.i].k36, msg: `${fmt(LE_88[p.i].k36)} · d steht in der Spalte 3.6, 4.6. Du brauchst die Spalte 8.8.` },
      ...LE_88.filter((_, i) => i !== p.i).map((x) => ({ ask: 0, v: x.k, msg: `${fmt(x.k)} · d gehört zur Zeile «${x.zeile}». Lies die Zeile «${LE_88[p.i].zeile}».` })),
      { ask: 2, v: w.le, msg: 'Die Schraube geht zuerst durch den Deckel. Die Deckeldicke kommt noch dazu.' },
      { ask: 3, v: nennlaenge(w.lmin) === 16 ? 12 : NENN[NENN.indexOf(w.n) - 1], msg: 'Diese Nennlänge ist zu kurz. Immer auf die nächste grössere Nennlänge gehen.' },
      { ask: 4, v: w.n, msg: 'Ein Teil der Länge steckt im Deckel: l − t.' },
    ];
  },
  tipps: (p) => [
    'Die Länge l einer Sechskantschraube zählt ohne Kopf: ab der Auflage unter dem Kopf bis zum Ende.',
    `Zeile «${LE_88[p.i].zeile}», Spalte 8.8. Dann l_e = Faktor · d.`,
    'l = Deckeldicke t + l_e. Dann in der Reihe der Nennlängen die nächste grössere nehmen.',
  ],
  loesung: (p) => {
    const w = g50(p);
    return [
      `Formel ohne Zahlen: ${eq(`${l('l_e')} = Faktor · ${l('d')}`)} und ${eq(`${l('l')} = ${l('t')} + ${l('l_e')}`)}`,
      `a) Tabellenbuch S. 220, Zeile «${LE_88[p.i].zeile}», Spalte 8.8: <b>${fmt(w.k, 1)} · d</b>`,
      `b) ${eq(`${l('l_e')} = ${fmt(w.k, 1)} · ${p.d} mm = <b>${fmt(w.le)} mm</b>`)}`,
      `c) ${eq(`${l('l')} = ${p.t} mm + ${fmt(w.le)} mm = <b>${fmt(w.lmin)} mm</b>`)}`,
      `d) Nächste grössere Nennlänge: <b>${w.n} mm</b>. Bezeichnung: Sechskantschraube ISO 4017 – M${p.d} x ${w.n} – 8.8.`,
      `e) ${eq(`${w.n} mm − ${p.t} mm = <b>${fmt(w.ist)} mm</b>`)}. Das ist mehr als ${fmt(w.le)} mm, also gut. Das Gewinde im Grundloch muss noch tiefer sein, sonst steht die Schraube unten an und klemmt den Deckel nicht.`,
    ];
  },
  loesungsbild: (p) => {
    const w = g50(p);
    return A.grundloch({ t: `t = ${p.t}`, le: `${fmt(w.ist)}`, l: `l = ${w.n}`, d: `M${p.d} – 8.8`, unten: `Einschraubtiefe ${fmt(w.ist)} mm, nötig sind ${fmt(w.le)} mm` });
  },
});

// ---------- sv51: Durchsteckschraube, Fehler in der Länge, nur Text ----------
/** Mutterhöhe m nach ISO 4033 (TB S. 241), Steigung P (TB S. 214). Scheibendicke h ist Angabe der Aufgabe. */
export const MUTTER: Record<number, { m: number; P: number; h: number }> = {
  8: { m: 7.5, P: 1.25, h: 1.6 }, 10: { m: 9.3, P: 1.5, h: 2 }, 12: { m: 12, P: 1.75, h: 2.5 }, 16: { m: 16.4, P: 2, h: 3 },
};
type P51 = { d: number; t1: number; t2: number; o: number[][] };
const g51 = (p: P51) => {
  const z = MUTTER[p.d], lk = p.t1 + p.t2, lmin = lk + z.h + z.m + 2 * z.P, falsch = nennlaenge(lk + z.m);
  return { ...z, lk, lmin, n: nennlaenge(lmin), falsch, fehlt: lk + z.h + z.m - falsch };
};
const S51: Task = task<P51>({
  id: 'sv51', karte: 'arten', stufe: 2, familie: 'fehler', title: 'Fehler finden: Die Mutter greift nicht ganz', src: `${EIG}, Mutterhöhe TB S. 241`,
  gen: erst<P51>({ d: 12, t1: 20, t2: 18, o: [[0, 1, 2]] }, () => {
    for (;;) {
      const p = { d: pick([8, 10, 12, 16]), t1: pick([8, 10, 12, 15, 20]), t2: pick([8, 10, 12, 18, 22]), o: ord(3) };
      const w = g51(p);
      if (w.fehlt > 0.45 && w.n > w.falsch && w.lmin < 98) return p;
    }
  }),
  text: (p) => {
    const w = g51(p);
    return `Zwei Platten (${p.t1} mm und ${p.t2} mm dick) werden mit einer Durchsteckschraube M${p.d} verbunden. Unter der Mutter liegt eine Scheibe, h = ${fmt(w.h)} mm. Die Mutter ist m = ${fmt(w.m)} mm hoch. Die Steigung ist P = ${fmt(w.P)} mm. Vorgabe: Das Gewinde steht mindestens 2 · P über die Mutter vor. Nico rechnet: «l = ${p.t1} + ${p.t2} + ${fmt(w.m)} = ${fmt(w.lk + w.m)} mm, also nehme ich ${w.falsch} mm.» Mach zuerst eine Skizze im Schnitt. a) Wie lang müsste die Schraube mindestens sein? b) Welche Nennlänge ist richtig? c) Wie viele mm der Mutter bleiben bei Nico ohne Gewinde? d) Was ist die Folge?`;
  },
  asks: (p) => {
    const w = g51(p);
    return [
      { k: 'a) l mindestens', unit: 'mm', v: w.lmin },
      ex('b) Nennlänge l', 'mm', w.n),
      { k: 'c) fehlendes Gewinde', unit: 'mm', v: w.fehlt },
      W('d) Folge bei Nicos Schraube', p.o[0], 'Es tragen weniger Gewindegänge', [
        ['Es tragen mehr Gewindegänge', 'Umgekehrt: Das Schraubenende sitzt in der Mutter. Die letzten Gänge der Mutter sind leer.'],
        ['Die Klemmlänge wird kleiner', 'Die Klemmlänge ist die Dicke der verspannten Teile. Sie bleibt gleich.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = g51(p);
    return [
      { ask: 0, v: w.lk + w.m, msg: 'So hat Nico gerechnet. Es fehlen die Scheibe und der Überstand.' },
      { ask: 0, v: w.lk + w.h + w.m, msg: 'Der Überstand 2 · P fehlt noch.' },
      { ask: 0, v: w.lk + w.m + 2 * w.P, msg: 'Die Scheibe fehlt. Sie liegt auch auf der Schraube.' },
      { ask: 1, v: w.falsch, msg: 'Das ist die zu kurze Länge von Nico.' },
      { ask: 2, v: w.lmin - w.falsch, msg: 'Hier geht es nur um die Mutter, ohne den Überstand 2 · P.' },
    ];
  },
  tipps: () => [
    'Zeichne von oben nach unten: Kopf, Platte 1, Platte 2, Scheibe, Mutter, Überstand. Der Kopf zählt nicht zu l.',
    'l = t_1 + t_2 + h + m + 2 · P. Dann auf die nächste Nennlänge aufrunden (Tabellenbuch S. 221).',
    'Für c): Wo endet die Mutter? t_1 + t_2 + h + m. Davon Nicos Länge abziehen.',
  ],
  loesung: (p) => {
    const w = g51(p);
    return [
      `Formel ohne Zahlen: ${eq(`${l('l')} = ${l('t_1')} + ${l('t_2')} + ${l('h')} + ${l('m')} + 2 · ${l('P')}`)}`,
      `a) ${eq(`${l('l')} = (${p.t1} + ${p.t2} + ${fmt(w.h)} + ${fmt(w.m)} + 2 · ${fmt(w.P)}) mm = <b>${fmt(w.lmin)} mm</b>`)}`,
      `b) Nächste grössere Nennlänge: <b>${w.n} mm</b>`,
      `c) Die Mutter endet bei ${fmt(w.lk + w.h + w.m)} mm. ${eq(`${fmt(w.lk + w.h + w.m)} mm − ${w.falsch} mm = <b>${fmt(w.fehlt)} mm</b>`)}`,
      'd) <b>Es tragen weniger Gewindegänge.</b> Das Gewinde kann ausreissen. Nico hat Scheibe und Überstand vergessen.',
    ];
  },
  loesungsbild: (p) => {
    const w = g51(p);
    return A.durchsteck({ masse: { t1: `${p.t1}`, t2: `${p.t2}`, h: `h = ${fmt(w.h)}`, m: `m = ${fmt(w.m)}`, u: '≥ 2 · P', l: `l = ${w.n}` } });
  },
});

// ---------- sv52: Tabelle F_V und M_A, falsche Schmierung ----------
type P52 = { d: 8 | 10 | 12 | 16 | 20 | 24; kl: '8.8' | '10.9'; o: number[][] };
export const AS: Record<number, number> = { 8: 36.6, 10: 58, 12: 84.3, 16: 157, 20: 245, 24: 353 };
const g52 = (p: P52) => {
  const z = TB232[p.d][p.kl], MA = z.MA[1];
  return { z, MA, F08: (z.FV[0] / 1000 / z.MA[0]) * MA, F16: (z.FV[2] / 1000 / z.MA[2]) * MA, Fe: (re(p.kl) * AS[p.d]) / 1000 };
};
const S52: Task = task<P52>({
  id: 'sv52', karte: 'vorspannung', stufe: 3, familie: 'waswaere', title: 'Richtiges Moment, falsches Schmiermittel', src: `${EIG}, Tabellenwerte TB S. 232`,
  gen: erst<P52>({ d: 12, kl: '8.8', o: [[1, 0, 2]] }, () => ({ d: pick([8, 10, 12, 16, 20, 24] as const), kl: pick(['8.8', '10.9'] as const), o: ord(3) })),
  text: (p) => {
    const w = g52(p);
    return `Eine Schaftschraube M${p.d} – ${p.kl} hat den Spannungsquerschnitt A_s = ${fmt(AS[p.d], 1)} mm² und die Streckgrenze R_e = ${re(p.kl)} N/mm². Das Tabellenbuch (S. 232) gibt diese Höchstwerte für eine Schraube, die mit MoS₂ geschmiert, leicht geölt oder mit Klebstoff gesichert ist: ${tab(
      ['Schraube', 'μ', 'F_V in kN', 'M_A in N·m'],
      ['MoS₂', 'leicht geölt', 'Klebstoff'].map((t, i) => [t, ['0,08', '0,12', '0,16'][i], fmt(w.z.FV[i] / 1000, 1), fmt(w.z.MA[i], 1)]),
    )}In der Anleitung steht: leicht geölt, mit ${fmt(w.MA, 1)} N·m anziehen. Annahme: Bei gleicher Reibung wächst F_V im gleichen Verhältnis wie M_A. a) Die Monteurin schmiert mit MoS₂ und zieht trotzdem mit ${fmt(w.MA, 1)} N·m an. Welche Vorspannkraft ergibt die Rechnung? b) Bei welcher Zugkraft erreicht die Schraube die Streckgrenze? c) Was passiert mit der Schraube? d) Welche Vorspannkraft gäbe es mit Klebstoff bei ${fmt(w.MA, 1)} N·m?`;
  },
  asks: (p) => {
    const w = g52(p);
    return [
      { k: 'a) F_V mit MoS₂', unit: 'kN', v: w.F08 },
      { k: 'b) F bei R_e', unit: 'kN', v: w.Fe },
      W('c) Die Schraube …', p.o[0], 'wird bleibend gedehnt', [
        ['wird nur elastisch gedehnt', 'Vergleiche a) und b): Die gerechnete Kraft liegt über der Kraft bei R_e.'],
        ['wird zu schwach gespannt', 'Weniger Reibung heisst: Vom gleichen Moment bleibt mehr für die Vorspannkraft.'],
      ]),
      { k: 'd) F_V mit Klebstoff', unit: 'kN', v: w.F16 },
    ];
  },
  fehler: (p) => {
    const w = g52(p);
    return [
      { ask: 0, v: w.z.FV[0] / 1000, msg: `Dieser Tabellenwert gilt für ${fmt(w.z.MA[0], 1)} N·m. Hier wird aber mit ${fmt(w.MA, 1)} N·m angezogen.` },
      { ask: 0, v: w.z.FV[1] / 1000, msg: 'Das gilt für die geölte Schraube. Mit MoS₂ ist die Reibung kleiner.' },
      { ask: 0, v: (w.z.FV[0] / 1000 / w.MA) * w.z.MA[0], msg: 'Verhältnis verkehrt: Mehr Moment gibt mehr Kraft.' },
      { ask: 1, v: (re(p.kl) * Math.PI * p.d * p.d) / 4000, msg: 'Mit dem Spannungsquerschnitt A_s rechnen, nicht mit dem Nenn-⌀.' },
      { ask: 3, v: w.z.FV[2] / 1000, msg: `Dieser Tabellenwert gilt für ${fmt(w.z.MA[2], 1)} N·m, nicht für ${fmt(w.MA, 1)} N·m.` },
    ];
  },
  tipps: () => [
    'Jede Zeile der Tabelle gibt ein festes Verhältnis F_V : M_A. Bleib in der Zeile mit dem richtigen μ.',
    'Dreisatz: F_V neu = F_V (Tabelle) · M_A neu : M_A (Tabelle).',
    'b) F = R_e · A_s, dann N in kN umrechnen. Für c) die beiden Kräfte vergleichen.',
  ],
  loesung: (p) => {
    const w = g52(p), F = (i: number) => fmt(w.z.FV[i] / 1000, 1), M = (i: number) => fmt(w.z.MA[i], 1);
    return [
      `Formel ohne Zahlen: ${eq(`${f('F_V neu')} = ${f('F_V')} · ${m('M_A neu')} : ${m('M_A')}`)} und ${eq(`${f('F')} = R_e · A_s`)}`,
      `a) Zeile μ = 0,08: ${eq(`${f('F_V')} = ${F(0)} kN · ${fmt(w.MA, 1)} : ${M(0)} = ${f(`<b>${fmt(w.F08, 1)} kN</b>`)}`)}`,
      `b) ${eq(`${f('F')} = ${re(p.kl)} N/mm² · ${fmt(AS[p.d], 1)} mm² = ${f(`<b>${fmt(w.Fe, 1)} kN</b>`)}`)}`,
      `c) ${fmt(w.F08, 1)} kN ist mehr als ${fmt(w.Fe, 1)} kN. Die Schraube <b>wird bleibend gedehnt</b>. In Wirklichkeit steigt die Kraft ab der Streckgrenze kaum noch. Warnung: Diese Schraube nicht mehr verwenden.`,
      `d) Zeile μ = 0,16: ${eq(`${f('F_V')} = ${F(2)} kN · ${fmt(w.MA, 1)} : ${M(2)} = ${f(`<b>${fmt(w.F16, 1)} kN</b>`)}`)}. Das ist deutlich weniger als ${F(1)} kN. Die Verbindung ist zu locker.`,
      'Merke: Zum Anziehdrehmoment gehört immer die Reibungszahl.',
    ];
  },
});

// ---------- sv53: Unbekannte Schraube bestimmen, nur Text, A_s aus dem TB ----------
/** Regel- und Feingewinde mit A_s (TB S. 232). andere: weitere Feinsteigung als Ablenker. */
export const GEW: { d: number; P: number; fein: boolean; As: number; andere: number[] }[] = [
  { d: 10, P: 1.25, fein: true, As: 61.2, andere: [1] }, { d: 8, P: 1.25, fein: false, As: 36.6, andere: [1, 0.75] }, { d: 8, P: 1, fein: true, As: 39.2, andere: [0.75] },
  { d: 10, P: 1.5, fein: false, As: 58, andere: [1.25, 1] }, { d: 12, P: 1.75, fein: false, As: 84.3, andere: [1.5, 1.25] }, { d: 12, P: 1.5, fein: true, As: 88.1, andere: [1.25] },
  { d: 16, P: 2, fein: false, As: 157, andere: [1.5, 1] }, { d: 16, P: 1.5, fein: true, As: 167, andere: [1] }, { d: 20, P: 2.5, fein: false, As: 245, andere: [2, 1.5] }, { d: 20, P: 1.5, fein: true, As: 272, andere: [2] },
];
const REGELP: Record<number, number> = { 8: 1.25, 10: 1.5, 12: 1.75, 16: 2, 20: 2.5 };
type P53 = { i: number; kl: '8.8' | '10.9' | '12.9'; o: number[][] };
const S53: Task = task<P53>({
  id: 'sv53', karte: 'festigkeit', stufe: 2, familie: 'umgekehrt', title: 'Schraube aus der Kiste: Was ist das für eine?', src: `${EIG}, A_s aus TB S. 232`,
  gen: erst<P53>({ i: 0, kl: '10.9', o: [[2, 0, 1]] }, () => ({ i: pick([...GEW.keys()]), kl: pick(['8.8', '10.9', '12.9'] as const), o: ord(3) })),
  text: (p) => {
    const z = GEW[p.i];
    return `In einer Kiste liegt eine Sechskantschraube ohne Schild. Du misst am Gewinde aussen ${fmt(z.d - 0.1, 1)} mm. Über 10 Gewindespitzen-Abstände misst du ${fmt(10 * z.P, 1)} mm. Auf dem Kopf steht ${p.kl}. Der Kopf ist blank, die Schraube ist ${z.d * 5} mm lang. Der Spannungsquerschnitt fehlt: Tabellenbuch S. 232, Tabelle «Maximale Vorspannkräfte und Anziehdrehmomente», Spalte A_s (Schaftschrauben). a) Wie gross ist die Steigung P? b) Welches Gewinde ist es? c) Wie gross ist A_s? d) Ab welcher Zugkraft dehnt sich die Schraube bleibend?`;
  },
  asks: (p) => {
    const z = GEW[p.i], n = (P?: number) => (P ? `M${z.d} × ${fmt(P)}` : `M${z.d}`);
    const falsch: [string, string][] = [
      ...(z.fein ? [[n(), `M${z.d} ohne Zusatz ist das Regelgewinde mit P = ${fmt(REGELP[z.d])} mm.`] as [string, string]] : []),
      ...z.andere.map((P): [string, string] => [n(P), `Hier wäre die Steigung ${fmt(P)} mm. Gemessen sind ${fmt(10 * z.P, 1)} mm auf 10 Abstände.`]),
    ];
    return [
      ex('a) P', 'mm', z.P, 2),
      W('b) Gewinde', p.o[0], n(z.fein ? z.P : undefined), falsch),
      ex('c) A_s', 'mm²', z.As, 1),
      { k: 'd) F', unit: 'kN', v: (re(p.kl) * z.As) / 1000 },
    ];
  },
  fehler: (p) => {
    const z = GEW[p.i], zw = GEW.find((x) => x.d === z.d && x.fein !== z.fein)!, rm = Number(p.kl.split('.')[0]) * 100;
    return [
      { ask: 0, v: 10 * z.P, msg: 'Das sind 10 Abstände. Die Steigung ist ein Abstand.' },
      { ask: 2, v: zw.As, msg: `Das ist die Zeile ${zw.fein ? `M${z.d}×${fmt(zw.P)}` : `M${z.d} (Regelgewinde)`}. Vergleiche mit der gemessenen Steigung.` },
      { ask: 2, v: (Math.PI * z.d * z.d) / 4, msg: 'Nicht mit dem Nenn-⌀ rechnen. A_s in der Tabelle ablesen.' },
      { ask: 3, v: (rm * z.As) / 1000, msg: 'Mit R_m rechnest du die Bruchkraft. Bleibende Dehnung beginnt bei R_e.' },
      { ask: 3, v: re(p.kl) * z.As, msg: 'Das sind N. Gefragt sind kN.' },
    ];
  },
  tipps: (p) => [
    'Das Aussen-⌀ einer Schraube ist immer ein wenig kleiner als das Nennmass.',
    `P = Messwert : 10. Das Regelgewinde M${GEW[p.i].d} hat P = ${fmt(REGELP[GEW[p.i].d])} mm. Bei einem Feingewinde steht die Steigung in der Bezeichnung.`,
    'R_e = 1. Zahl · 2. Zahl · 10. Dann F = R_e · A_s.',
  ],
  loesung: (p) => {
    const z = GEW[p.i], R = re(p.kl), [a, b] = p.kl.split('.');
    return [
      `Formel ohne Zahlen: ${eq(`${f('F')} = R_e · A_s`)}, ${eq('R_e = Z_1 · Z_2 · 10')}`,
      `a) ${eq(`${l('P')} = ${fmt(10 * z.P, 1)} mm : 10 = <b>${fmt(z.P)} mm</b>`)}`,
      `b) Regelgewinde M${z.d}: P = ${fmt(REGELP[z.d])} mm. ${z.fein ? `Gemessen ist weniger, also Feingewinde <b>M${z.d} × ${fmt(z.P)}</b>` : `Das passt: <b>M${z.d}</b> (Regelgewinde)`}.`,
      `c) Tabellenbuch S. 232: ${eq(`A_s = <b>${fmt(z.As, 1)} mm²</b>`)}`,
      `d) ${eq(`R_e = ${a} · ${b} · 10 = ${R} N/mm²`)}, ${eq(`${f('F')} = ${R} N/mm² · ${fmt(z.As, 1)} mm² = ${f(`<b>${fmt((R * z.As) / 1000, 1)} kN</b>`)}`)}`,
      'Die Länge brauchst du für diese Fragen nicht.',
    ];
  },
});

// ---------- sv54: Selbst skizzieren, dann Fragen zur Darstellung ----------
const S54: Task = task<{ o: number[][] }>({
  id: 'sv54', karte: 'arten', stufe: 1, familie: 'bild', title: 'Durchsteckschraube selbst zeichnen', src: `${EIG}, Darstellung TB S. 74 und 91`,
  gen: () => ({ o: ord(3, 3, 3) }),
  text: () => 'Mach zuerst eine Skizze im Schnitt, die Schnittebene liegt in der Schraubenachse: Zwei gleich dicke Platten liegen aufeinander. Eine Sechskantschraube steckt von oben durch beide Durchgangslöcher. Unten sitzen eine Scheibe und eine Sechskantmutter. Beantworte die Fragen mit deiner Skizze. a) Wie viele Teile hat die Verbindung? b) Wie viele davon schraffierst du? c) Wie verlaufen die Schraffuren? d) Wie zeichnest du den Kern-⌀ am Bolzengewinde? e) Was ist zwischen Schaft und Platte?',
  asks: (p) => [
    ex('a) Anzahl Teile', '', 5),
    ex('b) davon schraffiert', '', 2),
    W('c) Schraffur der Platten', p.o[0], 'in verschiedener Richtung', [
      ['in gleicher Richtung', 'Gleiche Richtung und gleicher Abstand bedeuten: ein einziges Teil. Hier sind es zwei Platten.'],
      ['parallel zur Trennfuge', 'Schraffurlinien liegen vorzugsweise unter 45° zu den Umrisslinien.'],
    ]),
    W('d) Kern-⌀ am Bolzen', p.o[1], 'mit schmaler Volllinie', [
      ['mit breiter Volllinie', 'Breit ist beim Bolzen der Nenn-⌀, also die Gewindespitze.'],
      ['mit schmaler Strichlinie', 'Strichlinien zeigen verdeckte Kanten. Das Gewinde ist hier sichtbar.'],
    ]),
    W('e) Zwischen Schaft und Platte', p.o[2], 'ein kleiner Spalt', [
      ['ein Innengewinde', 'Die Platten haben Durchgangslöcher. Das Gewinde sitzt nur in der Mutter.'],
      ['eine Presspassung', 'Ein Durchgangsloch ist grösser als der Schraubendurchmesser.'],
    ]),
  ],
  fehler: () => [
    { ask: 0, v: 3, msg: 'Zähle auch die beiden Platten.' },
    { ask: 0, v: 4, msg: 'Zähle nochmals: 2 Platten, Schraube, Scheibe, Mutter.' },
    { ask: 1, v: 5, msg: 'Schraube, Scheibe und Mutter werden in Längsrichtung nicht geschnitten.' },
    { ask: 1, v: 3, msg: 'Die Scheibe ist ein Normteil auf der Schraube. Sie bleibt in der Ansicht.' },
  ],
  tipps: () => [
    'Zeichne zuerst die Mittellinie, dann die Platten, dann die Schraube.',
    'Volle Normteile ohne Hohlräume werden in Längsrichtung nicht geschnitten. Scheibe und Mutter auf der Schraube zeichnet man auch in der Ansicht.',
    'Zwei Teile, die sich berühren, unterscheidet man an der Schraffur.',
  ],
  loesung: () => [
    'Formel ohne Zahlen: Anzahl Teile = Platten + Schraube + Scheibe + Mutter',
    'a) 2 + 1 + 1 + 1 = <b>5 Teile</b>',
    'b) Nur die <b>2 Platten</b>. Die Schraube, die Scheibe und die Mutter bleiben in der Ansicht.',
    'c) Die Platten berühren sich. Darum schraffiert man sie <b>in verschiedener Richtung</b> (oder mit anderem Abstand).',
    'd) Bolzengewinde: Nenn-⌀ breit, Kern-⌀ <b>mit schmaler Volllinie</b>.',
    'e) Durchgangsloch: Es bleibt <b>ein kleiner Spalt</b>. Im Spalt sieht man die Kante der Trennfuge.',
  ],
  loesungsbild: () => A.durchsteck({ namen: true }),
});

export const ABWECHSLUNG: Task[] = sauber([S50, S51, S52, S53, S54]);
