// Abwechslung Runde 2 (22.12.2026): Bezeichnung aus dem Text bilden, Wareneingang prüfen, Passfeder nachschlagen.
// Tabellenwerte im Seitenbild geprüft: Tabellenbuch S. 220 (Mindesteinschraubtiefe), S. 253 (Passfedern). Kopfmasse NA Tab. 254/1.
// Schreibweise der Bezeichnungen wie im Kapitel: Normen-Auszug, «Zylinderschraube ISO 4762-M10×30-8.8».
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { schraube } from './bilder';
import { zylImGrundloch } from './bilder-abwechslung';
import { feder } from './klausur-bilder';
import { naechsteL, SK, z, ZYL, type Gew } from './tabellen';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th style="white-space:normal;padding:5px 4px;font-size:14px">${k}</th>`).join('')}</tr>${zeilen.map((r) => `<tr>${r.map((c) => `<td style="white-space:normal;padding:5px 4px;font-size:14px">${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- nb28: Schraubenlänge aus der Mindesteinschraubtiefe ----------
/** Mindesteinschraubtiefe l_e als Vielfaches von d, Regelgewinde, Festigkeitsklasse 8.8 (TB S. 220). */
export const LE_88 = { guss: 1.5, stahl: 1.2, alu: 1.6 };
const LE_NAME = { guss: 'Gusseisen', stahl: 'Baustahl mit R_m = 400 bis 600 N/mm²', alu: 'einer ausgehärteten Aluminiumlegierung' };
/** Durchgangsloch, Reihe mittel (TB S. 220). */
const DH = { 6: 6.6, 8: 9, 10: 11, 12: 13.5 };
type P28 = { d: 6 | 8 | 10 | 12; t: number; w: keyof typeof LE_88; o: number[][] };
export const laenge28 = (p: Pick<P28, 'd' | 't' | 'w'>) => { const le = LE_88[p.w] * p.d, min = p.t + le; return { le, min, l: naechsteL(min) }; };
const NB28: Task = task<P28>({
  id: 'nb28', karte: 'lesen', stufe: 3, familie: 'kette', src: 'TB S. 220 (Mindesteinschraubtiefe), NA Tab. 250/1', title: 'Welche Schraube bestellst du?',
  gen: erst<P28>({ d: 10, t: 12, w: 'guss', o: ord(4) }, () => {
    for (;;) {
      const p: P28 = { d: pick([6, 8, 10, 12] as const), t: pick([10, 12, 14, 15, 18, 20]), w: pick(['guss', 'stahl', 'alu'] as const), o: ord(4) };
      const { min, l: L } = laenge28(p);
      if (L - min > 0.5 && min > 20 && L !== p.d) return p;
    }
  }),
  text: (p) => `Ein Stahlhalter ist ${p.t} mm dick. Er wird mit Zylinderschrauben mit Innensechskant M${p.d} auf ein Gehäuse geschraubt. Das Gehäuse besteht aus ${LE_NAME[p.w].replace('R_m', 'R<sub>m</sub>')}. Die Schrauben haben die Festigkeitsklasse 8.8 und Regelgewinde. Der Kopf liegt oben auf dem Halter, ohne Senkung und ohne Scheibe. Nicht gegeben: wie tief die Schraube mindestens im Gehäuse stecken muss. Such im Tabellenbuch «Mindesteinschraubtiefe l_e». Mach zuerst eine Skizze im Schnitt: Halter, Gehäuse, Schraube.`.replace('l_e', 'l<sub>e</sub>'),
  asks: (p) => {
    const { le, min, l: L } = laenge28(p), kurz = [...Array(L).keys()].reverse().find((x) => x > 0 && naechsteL(x) === x)!;
    const n = (M: number, x: number, k: string) => `Zylinderschraube ISO 4762-M${M}×${x}-${k}`;
    return [
      { k: 'a) l_e', unit: 'mm', v: le, d: 1, tol: 0.004 },
      { k: 'b) Kleinste nötige Schraubenlänge', unit: 'mm', v: min, d: 1, tol: 0.004 },
      { k: 'c) Gewählte Nennlänge l', unit: 'mm', v: L, exakt: true },
      W('d) Bezeichnung für die Bestellung', p.o[0], n(p.d, L, '8.8'), [
        [n(p.d, kurz, '8.8'), `Mit ${kurz} mm steckt die Schraube nur ${kurz - p.t} mm im Gehäuse. Das ist zu wenig.`],
        [n(L, p.d, '8.8'), 'Vertauscht: Nach M steht der Durchmesser, nach × die Länge.'],
        [n(p.d, L, '10.9'), 'Im Text steht 8.8. 10.9 ist eine höhere Festigkeitsklasse.'],
      ]),
    ];
  },
  fehler: (p) => {
    const { le, min } = laenge28(p);
    return [
      { ask: 0, v: p.d, msg: 'Eine Einschraubtiefe von 1 · d reicht hier nicht. Lies den Faktor in der Tabelle ab.' },
      { ask: 0, v: LE_88[p.w], msg: 'Das ist nur der Faktor. Noch mit d multiplizieren.' },
      { ask: 1, v: le, msg: 'Die Schraube geht auch durch den Halter: seine Dicke dazuzählen.' },
      { ask: 2, v: Math.floor(min / 5) * 5, msg: 'Abrunden geht nicht: Dann ist die Einschraubtiefe zu klein. Nimm die nächstgrössere Nennlänge.' },
    ];
  },
  tipps: () => [
    'Die Tabelle gibt l_e als Vielfaches von d. Zeile: Werkstoff mit dem Innengewinde. Spalte: Festigkeitsklasse der Schraube.',
    'Bei Zylinderschrauben misst man l ab der Kopfauflage. Also: Dicke des Halters plus Einschraubtiefe.',
    'Dann auf die nächste genormte Nennlänge aufrunden.',
  ].map((t) => t.replace('l_e', 'l<sub>e</sub>')),
  loesung: (p) => {
    const { le, min, l: L } = laenge28(p);
    return [
      `Formel ohne Zahlen: ${eq('l ≥ t + l<sub>e</sub>')}`,
      `a) Tabelle, Festigkeitsklasse 8.8: Faktor ${z(LE_88[p.w])}. ${eq(`l<sub>e</sub> = ${z(LE_88[p.w])} · ${p.d} mm = ${l(`<b>${z(le)} mm</b>`)}`)}`,
      `b) ${eq(`${p.t} mm + ${z(le)} mm = ${l(`<b>${z(min)} mm</b>`)}`)}`,
      `c) Nächste genormte Länge: ${eq(l(`<b>l = ${L} mm</b>`))} Die Schraube steckt dann ${L - p.t} mm im Gehäuse.`,
      `d) <b>Zylinderschraube ISO 4762-M${p.d}×${L}-8.8</b>: Benennung, Norm, Gewinde × Länge, Festigkeitsklasse.`,
      'Das Gewindeloch muss tiefer sein als die Schraube, sonst sitzt sie auf dem Grund auf und klemmt nicht.',
    ];
  },
  loesungsbild: (p) => zylImGrundloch({ d: p.d, l: laenge28(p).l, t: p.t, dk: ZYL[p.d].dk, kh: ZYL[p.d].k, dh: DH[p.d] }),
});

// ---------- nb29: Wareneingang, Etikett gegen Messung ----------
type Sack = { d: Gew; l: number };
type P29 = { s: Sack[]; x: number; ist: Sack; o: number[][] };
const SAETZE: Sack[][] = [
  [{ d: 8, l: 30 }, { d: 10, l: 35 }, { d: 12, l: 40 }, { d: 16, l: 50 }],
  [{ d: 12, l: 50 }, { d: 6, l: 25 }, { d: 10, l: 40 }, { d: 8, l: 35 }],
  [{ d: 10, l: 30 }, { d: 16, l: 60 }, { d: 8, l: 25 }, { d: 12, l: 45 }],
];
const gesamt = (s: Sack) => s.l + SK[s.d].k;
const groesser = (d: Gew): Gew => (d === 6 ? 8 : d === 8 ? 10 : d === 10 ? 12 : d === 12 ? 16 : 20);
const NB29: Task = task<P29>({
  id: 'nb29', karte: 'kopf', stufe: 2, familie: 'fehler', src: 'NA Tab. 254/1 (Schlüsselweite s, Kopfhöhe k)', title: 'Wareneingang: Ein Sack ist falsch',
  gen: erst<P29>({ s: SAETZE[0], x: 1, ist: { d: 12, l: 35 }, o: ord(4) }, () => {
    const s = pick(SAETZE), x = rng(0, 3, 1), q = s[x];
    return { s, x, ist: Math.random() < 0.5 ? { d: groesser(q.d), l: q.l } : { d: q.d, l: q.l - 5 }, o: ord(4) };
  }),
  text: (p) => `Vier Säcke mit Sechskantschrauben sind angekommen. Du misst aus jedem Sack eine Schraube mit dem Messschieber. L ist die Gesamtlänge über alles, also mit Kopf.${tab(['Sack', 'Etikett', 'Gewinde-⌀ in mm', 'SW in mm', 'L in mm'], p.s.map((q, i) => { const m = i === p.x ? p.ist : q; return [`${i + 1}`, `<span style="white-space:nowrap">ISO 4017-<br>M${q.d}×${q.l}-8.8</span>`, `${m.d}`, z(SK[m.d].s), z(gesamt(m))]; }))}Nicht gegeben: Schlüsselweite und Kopfhöhe. Such sie im Normen-Auszug in der Tabelle der Kopfmasse (Spalten s und k). Annahme: Die Messwerte sind auf das Nennmass gerundet.`,
  asks: (p) => {
    const q = p.s[p.x], n = (s: Sack) => `ISO 4017-M${s.d}×${s.l}-8.8`, i = p.ist;
    const f = i.d !== q.d
      ? [[n(q), 'So steht es auf dem Etikett. Gewinde und Schlüsselweite passen nicht dazu.'], [n({ d: i.d, l: q.l + 5 }), `Rechne nach: L minus Kopfhöhe von M${i.d}.`], [n({ d: q.d, l: q.l + 5 }), 'Das Gewinde hast du gemessen: Es ist dicker als auf dem Etikett.']]
      : [[n(q), 'So steht es auf dem Etikett. Die Länge passt nicht dazu.'], [n({ d: groesser(q.d), l: i.l }), 'Gewinde und Schlüsselweite stimmen mit dem Etikett überein.'], [n({ d: q.d, l: q.l + 5 }), 'Rechne nach: L minus Kopfhöhe k.']];
    return [
      { k: 'a) Nummer des falschen Sacks', unit: '', v: p.x + 1, exakt: true },
      { k: 'b) SW, die nach dem Etikett dieses Sacks richtig wäre', unit: 'mm', v: SK[q.d].s, exakt: true },
      { k: 'c) Gesamtlänge L, die nach diesem Etikett richtig wäre', unit: 'mm', v: gesamt(q), exakt: true, d: 1 },
      W('d) Was ist wirklich im Sack?', p.o[0], n(i), f as [string, string][]),
    ];
  },
  fehler: (p) => {
    const q = p.s[p.x];
    return [
      { ask: 1, v: q.d, msg: 'Das ist der Gewindedurchmesser. Die Schlüsselweite ist grösser, Spalte s.' },
      { ask: 2, v: q.l, msg: 'Das ist die Nennlänge ab Kopfauflage. Gemessen wurde mit Kopf: k dazuzählen.' },
      { ask: 2, v: q.l + SK[q.d].s, msg: 'Du hast die Schlüsselweite addiert. Zur Länge gehört die Kopfhöhe k.' },
    ];
  },
  tipps: () => [
    'Lies für jedes Etikett s und k aus der Tabelle. Vergleiche dann Spalte für Spalte.',
    'Bei Sechskantschrauben gilt die Nennlänge l ab der Kopfauflage. L = l + k.',
    'Für d) zuerst das Gewinde bestimmen, dann l = L − k.',
  ],
  loesung: (p) => {
    const q = p.s[p.x], i = p.ist;
    return [
      `Formel ohne Zahlen: ${eq('L = l + k')} und ${eq('l = L − k')}`,
      ...p.s.map((s, j) => `Sack ${j + 1}, M${s.d}: soll SW ${z(SK[s.d].s)}, L = ${s.l} + ${z(SK[s.d].k)} = ${z(gesamt(s))} mm ${j === p.x ? '→ <b>stimmt nicht</b>' : '→ stimmt'}`),
      `a) <b>Sack ${p.x + 1}</b>`,
      `b) ${eq(l(`<b>SW = ${z(SK[q.d].s)} mm</b>`))} c) ${eq(`L = ${q.l} mm + ${z(SK[q.d].k)} mm = ${l(`<b>${z(gesamt(q))} mm</b>`)}`)}`,
      `d) Gewinde M${i.d}, ${eq(`l = ${z(gesamt(i))} mm − ${z(SK[i.d].k)} mm = ${i.l} mm`)} → <b>ISO 4017-M${i.d}×${i.l}-8.8</b>`,
      'Die Festigkeitsklasse kann man nicht messen. Sie steht auf dem Kopf der Schraube.',
    ];
  },
  loesungsbild: (p) => schraube('sk4017', { d: `M${p.ist.d}`, l: `l = ${p.ist.l}` }),
});

// ---------- nb30: Passfeder aus dem Text bestimmen ----------
/** Passfedern (TB S. 253): Wellen-⌀ über … bis, b, h, Wellennuttiefe t1, Längenbereich. */
export const PF_253: { d: [number, number]; b: number; h: number; t1: number; l: [number, number] }[] = [
  { d: [17, 22], b: 6, h: 6, t1: 3.5, l: [14, 70] }, { d: [22, 30], b: 8, h: 7, t1: 4, l: [18, 90] }, { d: [30, 38], b: 10, h: 8, t1: 5, l: [20, 110] },
  { d: [38, 44], b: 12, h: 8, t1: 5, l: [28, 140] }, { d: [44, 50], b: 14, h: 9, t1: 5.5, l: [36, 160] }, { d: [50, 58], b: 16, h: 10, t1: 6, l: [45, 180] },
];
/** Genormte Längen (TB S. 253), Auszug. */
export const PF_L = [6, 8, 10, 12, 14, 16, 18, 20, 22, 25, 28, 32, 36, 40, 45, 50, 56, 63, 70, 80, 90, 100];
type P30 = { d: number; N: number; o: number[][] };
export const feder30 = (p: Pick<P30, 'd' | 'N'>) => { const f = PF_253.find((x) => p.d > x.d[0] && p.d <= x.d[1])!, i = PF_L.filter((x) => x < p.N).length - 1; return { ...f, L: PF_L[i], lang: PF_L[i + 1] }; };
const NB30: Task = task<P30>({
  id: 'nb30', karte: 'stifte', stufe: 2, familie: 'kette', src: 'TB S. 253 (Passfedern)', title: 'Passfeder für eine Riemenscheibe',
  gen: erst<P30>({ d: 35, N: 42, o: ord(4) }, () => { const d = pick([20, 24, 25, 28, 32, 35, 38, 40, 42, 45, 48, 50, 55]); return { d, N: pick(d > 44 ? [48, 53, 60, 66, 75] : [34, 38, 42, 48, 53, 60]), o: ord(4) }; }),
  text: (p) => `Eine Riemenscheibe sitzt auf einem Wellenende ⌀${p.d} mm. Ihre Nabe ist ${p.N} mm lang. Das Drehmoment überträgt eine Passfeder mit runden Enden, Form A. Die Passfeder soll etwas kürzer sein als die Nabe: Nimm die nächstkleinere genormte Länge. Nicht gegeben: Breite, Höhe, Nuttiefe und die genormten Längen. Such im Tabellenbuch «Passfedern». Mach zuerst eine Skizze von Welle und Passfeder.`,
  asks: (p) => {
    const f = feder30(p), n = (b: number, h: number, x: number) => `Passfeder DIN 6885-A ${b}×${h}×${x}`, g = PF_253[Math.max(0, PF_253.indexOf(PF_253.find((q) => q.b === f.b)!) - 1)], a = g.b === f.b ? PF_253[1] : g;
    return [
      { k: 'a) Breite b der Passfeder', unit: 'mm', v: f.b, exakt: true },
      { k: 'b) Mass d − t1 (Nutgrund bis gegenüber)', unit: 'mm', v: p.d - f.t1, exakt: true, d: 1 },
      { k: 'c) Tragende Länge (gerader Teil) der gewählten Passfeder', unit: 'mm', v: f.L - f.b, exakt: true },
      W('d) Bezeichnung für die Stückliste', p.o[0], n(f.b, f.h, f.L), [
        [n(f.b, f.h, f.lang), `${f.lang} mm ist länger als die Nabe (${p.N} mm). Die Feder würde vorstehen.`],
        [n(f.L, f.h, f.b), 'Reihenfolge falsch: Breite × Höhe × Länge.'],
        [n(a.b, a.h, f.L), `Dieser Querschnitt gehört zu Wellen über ${a.d[0]} bis ${a.d[1]} mm.`],
      ]),
    ];
  },
  fehler: (p) => {
    const f = feder30(p);
    return [
      { ask: 0, v: f.h, msg: 'Das ist die Höhe h. Die Breite b steht zuerst.' },
      { ask: 1, v: p.d - f.h, msg: 'Die Feder steckt nicht mit der ganzen Höhe in der Welle. Nimm die Wellennuttiefe t₁.' },
      { ask: 1, v: f.t1, msg: 'Das ist die Nuttiefe t₁. Gefragt ist das Restmass d − t₁.' },
      { ask: 2, v: f.L, msg: 'Die runden Enden tragen nicht. Beide zusammen sind so lang wie b: abziehen.' },
      { ask: 2, v: f.L - 2 * f.b, msg: 'Jedes runde Ende ist b/2 lang. Zusammen einmal b abziehen.' },
    ].filter((e) => !(e.ask === 0 && f.b === f.h));
  },
  tipps: () => [
    'Such die Zeile, in der der Wellen-⌀ im Bereich «über … bis» liegt.',
    'Von den genormten Längen die grösste nehmen, die noch kürzer ist als die Nabe.',
    'Form A hat zwei Halbkreise mit Radius b/2. Tragende Länge = l − b.',
  ],
  loesung: (p) => {
    const f = feder30(p);
    return [
      `Formel ohne Zahlen: ${eq('l tragend = l − b')}`,
      `a) ⌀${p.d} liegt im Bereich über ${f.d[0]} bis ${f.d[1]} mm: ${eq(l(`<b>b = ${f.b} mm</b>`))}, h = ${f.h} mm, t₁ = ${z(f.t1)} mm.`,
      `b) ${eq(`${p.d} mm − ${z(f.t1)} mm = ${l(`<b>${z(p.d - f.t1)} mm</b>`)}`)} So bemasst man die Nut: Man kann es mit dem Messschieber messen.`,
      `c) Nabe ${p.N} mm → l = ${f.L} mm. ${eq(`${f.L} mm − ${f.b} mm = ${l(`<b>${f.L - f.b} mm</b>`)}`)}`,
      `d) <b>Passfeder DIN 6885-A ${f.b}×${f.h}×${f.L}</b>: Form, Breite × Höhe × Länge.`,
    ];
  },
  loesungsbild: (p) => { const f = feder30(p); return feder({ b: f.b, h: f.h, l: f.L }); },
});

export const ABWECHSLUNG: Task[] = sauber([NB28, NB29, NB30]);
