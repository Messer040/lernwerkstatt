// Abwechslung Runde 2 (22.12.2026): Stückliste aus dem Text aufstellen, Massen prüfen, Fehler in Menge und Werkstoff finden.
// Quellen im Seitenbild geprüft: Tabellenbuch S. 67 (Stückliste, Pos. von unten nach oben), S. 124–125 (Dichte), S. 138 (Stahlauswahl).
import { task, type Task } from '../../../core/types';
import { eq, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { stueckliste } from './bilder';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th style="white-space:normal;padding:5px 2px;font-size:14px">${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td style="white-space:normal;padding:5px 2px;font-size:14px">${c}</td>`).join('')}</tr>`).join('')}</table>`;
const kg = (x: number) => fmt(x, 2);

// ---------- sl17: Stückliste aus der Beschreibung ----------
type P17 = { n: number; sch: boolean; R: number; o: number[][] };
export const zeilen17 = (p: Pick<P17, 'n' | 'sch' | 'R'>): [string, number, string, string][] => [
  ['Grundplatte', 1, '–', 'S235JR'], ['Lagerbock', 2, '–', 'EN-GJL-200'], ['Achse', 1, '–', 'E295'], ['Rolle', p.R, '–', 'S235JR'],
  ['Rillenkugellager', 2 * p.R, 'DIN 625-6004', '–'], ['Zylinderschraube', 2 * p.n, 'ISO 4762-M8×25-8.8', '–'],
  ...(p.sch ? [['Scheibe', 2 * p.n, 'ISO 7092-8-200 HV', '–'] as [string, number, string, string]] : []),
];
const SL17: Task = task<P17>({
  id: 'sl17', karte: 'regeln', stufe: 2, familie: 'kette', src: 'nach TB S. 67 (Stücklisten, Positionsnummern)', title: 'Umlenkrolle: Stückliste selbst aufstellen',
  gen: erst<P17>({ n: 2, sch: true, R: 1, o: ord(3) }, () => ({ n: pick([2, 3, 4]), sch: Math.random() < 0.6, R: pick([1, 2]), o: ord(3) })),
  text: (p) => `Eine Umlenkrolle besteht aus folgenden Teilen: Auf einer Grundplatte stehen links und rechts zwei gleiche Lagerböcke. Jeder Lagerbock ist mit ${p.n} gleichen Zylinderschrauben festgeschraubt.${p.sch ? ' Unter jedem Schraubenkopf liegt eine Scheibe.' : ' Scheiben gibt es keine.'} In den Böcken steckt eine Achse. Darauf ${p.R === 1 ? 'dreht eine Rolle' : 'drehen zwei gleiche Rollen'}. In ${p.R === 1 ? 'der Rolle' : 'jeder Rolle'} sitzen zwei gleiche Rillenkugellager. Mehr Teile gibt es nicht. Mach zuerst eine Skizze der Baugruppe. Schreib dann die Stückliste: Position, Stückzahl, Benennung. Beginne mit der Grundplatte als Pos. 1.`,
  asks: (p) => {
    const z = zeilen17(p);
    return [
      { k: 'a) Anzahl Positionen', unit: '', v: z.length, exakt: true },
      { k: 'b) Stückzahl der Zylinderschrauben', unit: 'Stück', v: 2 * p.n, exakt: true },
      { k: 'c) Anzahl Teile total', unit: 'Stück', v: z.reduce((a, r) => a + r[1], 0), exakt: true },
      W('d) Die Stückliste steht direkt über dem Schriftfeld. Wo steht Pos. 1?', p.o[0], 'in der untersten Teilezeile', [
        ['in der obersten Teilezeile', 'So ist es bei einer getrennten Stückliste. Über dem Schriftfeld wächst sie von unten nach oben.'],
        ['in der Zeile des teuersten Teils', 'Die Positionsnummern haben nichts mit dem Preis zu tun.'],
      ]),
    ];
  },
  fehler: (p) => {
    const z = zeilen17(p);
    return [
      { ask: 0, v: z.length + 1, msg: 'Gleiche Teile bekommen nur eine Position. Der linke und der rechte Lagerbock sind gleich.' },
      { ask: 0, v: z.reduce((a, r) => a + r[1], 0), msg: 'Das ist die Anzahl Teile. Gleiche Teile stehen zusammen in einer Position.' },
      { ask: 1, v: p.n, msg: 'Das sind die Schrauben für einen Lagerbock. Es sind zwei Böcke.' },
      { ask: 2, v: z.length, msg: 'Das ist die Anzahl Positionen. Zähle die Stückzahlen zusammen.' },
    ];
  },
  tipps: () => [
    'Eine Position = eine Sorte Teil. Die Anzahl steht in der Spalte Stk.',
    '«Jeder», «unter jedem» und «in jeder»: Hier musst du multiplizieren.',
    'c) Alle Zahlen der Spalte Stk. addieren.',
  ],
  loesung: (p) => {
    const z = zeilen17(p);
    return [
      `Regel ohne Zahlen: gleiche Teile = eine Position. ${eq('Stk. = Anzahl Orte · Stück pro Ort')}`,
      ...z.map((r, i) => `Pos. ${i + 1}: ${r[1]} × ${r[0]}`),
      `a) <b>${z.length} Positionen</b>`,
      `b) ${eq(`2 Böcke · ${p.n} Schrauben = <b>${2 * p.n} Stück</b>`)}`,
      `c) ${eq(`${z.map((r) => r[1]).join(' + ')} = <b>${z.reduce((a, r) => a + r[1], 0)} Teile</b>`)}`,
      'd) Aufgesetzte Stücklisten liest man von unten nach oben. So kann man oben noch Teile ergänzen. Grössen und Werkstoffe im Bild sind ein Beispiel.',
    ];
  },
  loesungsbild: (p) => stueckliste(zeilen17(p).map((r, i) => [String(i + 1), String(r[1]), r[0], r[2], r[3]]).reverse()),
});

// ---------- sl18: Masse in der Stückliste prüfen ----------
/** Dichte in kg/dm³ (TB S. 124–125): Stahl unlegiert, Aluminium, Gusseisen. */
export const RHO = { stahl: 7.85, alu: 2.7, guss: 7.25 };
type P18 = { a: number[]; b: number[]; w: number[]; g: number[]; n: number; x: 0 | 1 | 2 };
export const massen18 = (p: P18) => {
  const q = (m: number[]) => (m[0] * m[1] * m[2]) / 1e6;
  return [q(p.a) * RHO.stahl, q(p.b) * RHO.alu, ((Math.PI / 4) * p.w[0] ** 2 * p.w[1] / 1e6) * RHO.stahl, q(p.g) * RHO.guss];
};
const falsch18 = (p: P18) => { const m = massen18(p); return [m[0] * 10, (m[1] / RHO.alu) * RHO.stahl, m[2] * 4][p.x]; };
const GRUND18 = ['Kommafehler beim Umrechnen: 1 dm³ sind 1 000 000 mm³.', 'Mit der Dichte von Stahl gerechnet statt mit Aluminium.', 'Den Durchmesser als Radius eingesetzt: viermal zu viel.'];
const SL18: Task = task<P18>({
  id: 'sl18', karte: 'rechnen', stufe: 3, familie: 'fehler', src: 'TB S. 124–125 (Dichte)', title: 'Stückliste: Eine Masse stimmt nicht',
  gen: erst<P18>({ a: [200, 150, 20], b: [100, 60, 30], w: [40, 200], g: [120, 80, 50], n: 2, x: 1 }, () => ({
    a: [pick([200, 240, 250]), pick([120, 150, 160]), pick([15, 20])], b: [pick([100, 120]), pick([60, 80]), pick([30, 40])], w: [pick([30, 40, 50]), pick([200, 250])], g: [pick([120, 140]), 80, pick([50, 60])], n: pick([2, 3, 4]), x: pick([0, 1, 2] as const),
  })),
  text: (p) => {
    const m = massen18(p); m[p.x] = falsch18(p);
    const d = (q: number[]) => q.join(' × ');
    return `In dieser Stückliste ist die Masse pro Stück eingetragen. Eine Masse ist falsch. Alle Teile sind voll, ohne Bohrungen.${tab(['Pos.', 'Stk.', 'Be­nennung', 'Werk­stoff', 'Ab­messung in mm', 'Masse in kg pro Stück'], [
      ['1', '1', 'Grund­platte', 'S235JR', d(p.a), kg(m[0])], ['2', `${p.n}`, 'Halter', 'Alu­minium', d(p.b), kg(m[1])], ['3', '1', 'Achse', 'E295', `⌀${p.w[0]} × ${p.w[1]}`, kg(m[2])], ['4', '1', 'Gegen­gewicht', 'EN-GJL-200', d(p.g), kg(m[3])]])}Nicht gegeben: die Dichten. Such im Tabellenbuch «Stoffwerte von festen Stoffen»: Stahl unlegiert, Aluminium, Gusseisen. Schätze zuerst, welche Zeile nicht stimmen kann. Rechne dann nach.`;
  },
  asks: (p) => { const m = massen18(p); return [
    { k: 'a) Dichte von Aluminium', unit: 'kg/dm³', v: RHO.alu, exakt: true, d: 1 },
    { k: 'b) Position mit der falschen Masse', unit: '', v: p.x + 1, exakt: true },
    { k: 'c) Richtige Masse pro Stück dieser Position', unit: 'kg', v: m[p.x] },
    { k: 'd) Masse der ganzen Baugruppe', unit: 'kg', v: m[0] + p.n * m[1] + m[2] + m[3] },
  ]; },
  fehler: (p) => { const m = massen18(p); return [
    { ask: 0, v: RHO.stahl, msg: 'Das ist Stahl. Aluminium ist fast dreimal leichter.' },
    { ask: 2, v: falsch18(p), msg: `Das ist der Wert aus der Liste. ${GRUND18[p.x]}` },
    { ask: 3, v: m[0] + m[1] + m[2] + m[3], msg: `Pos. 2 gibt es ${p.n}-mal. Masse pro Stück mit der Stückzahl multiplizieren.` },
    { ask: 3, v: m[0] + p.n * m[1] + m[2] + m[3] - m[p.x] * (p.x === 1 ? p.n : 1) + falsch18(p) * (p.x === 1 ? p.n : 1), msg: 'Du hast noch den falschen Wert aus der Liste drin.' },
  ]; },
  tipps: () => [
    'Rechne die Masse in dm um: 100 mm = 1 dm. Dann passt die Dichte in kg/dm³ direkt.',
    'm = V · ϱ. Quader: V = l · b · h. Zylinder: V = π · d² : 4 · l.',
    'Vergleiche: Wo passt die Masse nicht zur Grösse oder zum Werkstoff?',
  ],
  loesung: (p) => {
    const m = massen18(p), dm = (x: number) => fmt(x / 100, 2), q = (a: number[], r: number, i: number) => `${eq(`${a.map(dm).join(' · ')} dm³ · ${fmt(r, 2)} kg/dm³ = ${v(`${kg(m[i])} kg`)}`)}`;
    return [
      `Formel ohne Zahlen: ${eq('m = V · ϱ')} und ${eq('m total = Σ (Stk. · m)')}`,
      `a) Tabellenbuch: Aluminium <b>2,7 kg/dm³</b>, Stahl unlegiert 7,85, Gusseisen 7,25.`,
      `Pos. 1: ${q(p.a, RHO.stahl, 0)}`, `Pos. 2: ${q(p.b, RHO.alu, 1)}`,
      `Pos. 3: ${eq(`π · (${dm(p.w[0])} dm)² : 4 · ${dm(p.w[1])} dm · 7,85 kg/dm³ = ${v(`${kg(m[2])} kg`)}`)}`, `Pos. 4: ${q(p.g, RHO.guss, 3)}`,
      `b) <b>Pos. ${p.x + 1}</b>. ${GRUND18[p.x]} c) <b>${kg(m[p.x])} kg</b>`,
      `d) ${eq(`${kg(m[0])} + ${p.n} · ${kg(m[1])} + ${kg(m[2])} + ${kg(m[3])} = <b>${kg(m[0] + p.n * m[1] + m[2] + m[3])} kg</b>`)}`,
    ];
  },
});

// ---------- sl19: Menge und Werkstoff gegen den Auftrag prüfen ----------
type P19 = { n: number; mf: 0 | 1; wf: 0 | 1; o: number[][] };
const SL19: Task = task<P19>({
  id: 'sl19', karte: 'norm', stufe: 2, familie: 'fehler', src: 'nach TB S. 67 (Stückliste) und S. 138 (Auswahl von Baustählen)', title: 'Zwei Fehler vor der Bestellung finden',
  gen: erst<P19>({ n: 6, mf: 0, wf: 0, o: ord(4) }, () => ({ n: pick([4, 6, 8]), mf: pick([0, 1] as const), wf: pick([0, 1] as const), o: ord(4) })),
  text: (p) => `Aus dem Auftrag: Der Rahmen wird aus Stahlprofilen zusammengeschweisst. Die Welle wird nach dem Vordrehen vergütet. Das Gehäuse hat vorn und hinten je einen Deckel. Jeder Deckel ist mit ${p.n} Zylinderschrauben befestigt und hat eine Dichtung. Der Konstrukteur hat diese Stückliste geschrieben:${tab(['Pos.', 'Stk.', 'Be­nennung', 'Werkstoff / Norm-Kurz­bezeichnung'], [
    ['1', '1', 'Rahmen', p.wf === 0 ? '10S20' : 'S235JR'], ['2', '2', 'Deckel', 'S235JR'], ['3', '1', 'Welle', p.wf === 1 ? 'S235JR' : 'C45E'],
    ['4', `${p.mf === 0 ? p.n : 2 * p.n}`, 'Zylinder­schraube', 'ISO 4762-M6×16-8.8'], ['5', `${p.mf === 1 ? 1 : 2}`, 'Dichtung', 'NBR']])}Es gibt genau zwei Fehler: eine Stückzahl und ein Werkstoff. Vergleiche mit dem Auftrag. Zu den Stählen hilft im Tabellenbuch «Auswahl von Baustählen».`,
  asks: (p) => [
    { k: 'a) Position mit falscher Stückzahl', unit: '', v: p.mf === 0 ? 4 : 5, exakt: true },
    { k: 'b) Richtige Stückzahl', unit: 'Stück', v: p.mf === 0 ? 2 * p.n : 2, exakt: true },
    { k: 'c) Position mit falschem Werkstoff', unit: '', v: p.wf === 0 ? 1 : 3, exakt: true },
    p.wf === 0
      ? W('d) Passender Stahl für dieses Teil', p.o[0], 'S235JR', [['C60E', 'Vergütungsstahl mit viel Kohlenstoff. Er wird beim Schweissen hart und reisst leicht.'], ['10S20', 'Automatenstahl. Er lässt sich gut zerspanen, aber schlecht schweissen (Schwefel).'], ['C45E', 'Vergütungsstahl. Er ist zum Vergüten gedacht, nicht für Schweissrahmen.']])
      : W('d) Passender Stahl für dieses Teil', p.o[0], 'C45E', [['S235JR', 'Baustahl für Schweissteile. Eine Wärmebehandlung ist nicht vorgesehen.'], ['10S20', 'Automatenstahl für gute Zerspanbarkeit. Er ist kein Vergütungsstahl.'], ['C15E', 'Einsatzstahl: wenig Kohlenstoff. Man härtet nur den Rand, man vergütet ihn nicht.']]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.mf === 0 ? 5 : 4, msg: 'Diese Stückzahl stimmt. Rechne mit zwei Deckeln.' },
    { ask: 0, v: 2, msg: 'Vorn und hinten je ein Deckel: 2 ist richtig.' },
    ...(p.mf === 0 ? [{ ask: 1, v: p.n, msg: 'Das sind die Schrauben für einen Deckel.' }] : [{ ask: 1, v: 1, msg: 'Jeder Deckel hat eine Dichtung. Es sind zwei Deckel.' }]),
    { ask: 2, v: p.wf === 0 ? 3 : 1, msg: 'Dieser Werkstoff passt zum Auftrag. Prüfe das andere Teil.' },
  ],
  tipps: () => [
    'Zähle zuerst die Deckel. Dann «jeder Deckel»: multiplizieren.',
    'Schweissen verlangt einen schweissgeeigneten Baustahl. Vergüten verlangt einen Vergütungsstahl.',
    'Tabellenbuch: Liste mit Mindestanforderungen links, geeignete Stahlsorten rechts.',
  ],
  loesung: (p) => [
    `Regel ohne Zahlen: ${eq('Stk. = Anzahl Deckel · Stück pro Deckel')}`,
    p.mf === 0 ? `a) <b>Pos. 4</b> b) ${eq(`2 Deckel · ${p.n} Schrauben = <b>${2 * p.n} Stück</b>`)}` : `a) <b>Pos. 5</b> b) ${eq('2 Deckel · 1 Dichtung = <b>2 Stück</b>')}`,
    p.wf === 0 ? 'c) <b>Pos. 1</b>: 10S20 ist ein Automatenstahl. Der Schwefel macht ihn gut zerspanbar, aber schlecht schweissbar.' : 'c) <b>Pos. 3</b>: S235JR ist nicht für eine Wärmebehandlung vorgesehen.',
    p.wf === 0 ? 'd) <b>S235JR</b>: Baustahl mit guter Schweisseignung.' : 'd) <b>C45E</b>: Vergütungsstahl, hohe Festigkeit bei guter Zähigkeit.',
    'Jeder Fehler in der Stückliste landet in der Bestellung. Darum prüft man sie mit dem Auftrag, nicht nur auf Schreibfehler.',
  ],
  loesungsbild: (p) => stueckliste([['5', '2', 'Dichtung', '–', 'NBR'], ['4', String(2 * p.n), 'Zylinderschraube', 'ISO 4762-M6×16-8.8', '–'], ['3', '1', 'Welle', '–', 'C45E'], ['2', '2', 'Deckel', '–', 'S235JR'], ['1', '1', 'Rahmen', '–', 'S235JR']]),
});

export const ABWECHSLUNG: Task[] = sauber([SL17, SL18, SL19]);
