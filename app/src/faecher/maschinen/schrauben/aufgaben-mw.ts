// Abgleich Buchpaket P57 (12.12.2026): Machine World (MW) Kap. 2.2 «Schraubverbindungen», S. 21–32.
// Nur Lücken des Kapitels (Arten, Muttern, Festigkeitsklasse, Sicherungen, Vorspannung sind schon da).
// Neu: Kraftverteilung in der Mutter, Aufbau der Schraube, Normbezeichnung der Schraubenarten, Masse ISO 4762,
// Festigkeitsklassen-Vergleich (R_e/R_p0,2, Mutter, Beanspruchung), Ringschraube, Teile einer Durchsteckverbindung,
// Innengewinde in weichem Werkstoff, Grundsätze. Zahlenwerte aus dem Tabellenbuch, Bezeichnungen nach Normen-Auszug.
import { task, type Task } from '../../../core/types';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import { faser } from '../../zeichnung/gewinde/bilder-mw';
import * as B from './bilder';
import * as BM from './bilder-mw';
import { re, rm, type Klasse } from './rechnen';

const MW = (nr: string) => `nach Machine World, Aufgabe ${nr}`;
const reihen = (n = 4) => [...Array(n)].map(() => mische(5));
const N = (v: number, d = 2) => fmt(v, d);

/** Zylinderschrauben mit Innensechskant ISO 4762 (TB S. 224): SW s, Kopfhöhe k, Kopf-⌀ d_k, Gewindelänge b für ℓ > lb. */
export const ISO4762: Record<number, { s: number; k: number; dk: number; b: number; lb: number }> = {
  4: { s: 3, k: 4, dk: 7, b: 20, lb: 30 },
  5: { s: 4, k: 5, dk: 8.5, b: 22, lb: 30 },
  6: { s: 5, k: 6, dk: 10, b: 24, lb: 35 },
  8: { s: 6, k: 8, dk: 13, b: 28, lb: 40 },
  10: { s: 8, k: 10, dk: 16, b: 32, lb: 45 },
  12: { s: 10, k: 12, dk: 18, b: 36, lb: 55 },
  16: { s: 14, k: 16, dk: 24, b: 44, lb: 65 },
  20: { s: 17, k: 20, dk: 30, b: 52, lb: 80 },
};
/** Ringschrauben DIN 580 (TB S. 228): Tragfähigkeit in t, Belastung senkrecht. */
export const RING580: [number, number][] = [[8, 0.14], [10, 0.23], [12, 0.34], [16, 0.7], [20, 1.2], [24, 1.8], [30, 3.2], [36, 4.6], [42, 6.3], [48, 8.6], [56, 11.5]];
/** Kleinste Ringschraube, die die Masse m (t) senkrecht trägt. */
export const ringFuer = (m: number) => RING580.find(([, t]) => t >= m)?.[0] ?? null;
/** Durchgangslöcher ISO 273 (TB S. 220): fein, mittel, grob. */
export const DH273: Record<number, [number, number, number]> = {
  5: [5.3, 5.5, 5.8], 6: [6.4, 6.6, 7], 8: [8.4, 9, 10], 10: [10.5, 11, 12], 12: [13, 13.5, 14.5], 16: [17, 17.5, 18.5], 20: [21, 22, 24], 24: [25, 26, 28],
};
/** Härteklasse der Scheibe (TB S. 245): 200 HV bis 8.8, 300 HV bis 10.9. */
export const scheibeHV = (k: Klasse) => (['10.9'].includes(k) ? 300 : 200);
/** Machine World S. 27: Beanspruchung und Werkstoff der Fügeteile je Festigkeitsklasse. */
export const MW_KLASSEN: { k: Klasse; last: string; teile: string }[] = [
  { k: '6.8', last: 'niedrig', teile: 'alle Baustähle' },
  { k: '8.8', last: 'mittel', teile: 'alle Baustähle' },
  { k: '10.9', last: 'hoch', teile: 'Baustähle ab S355' },
  { k: '12.9', last: 'sehr hoch', teile: 'Vergütungsstähle' },
];

type Art = { name: string; norm: string; wann: string };
const ARTEN_MW: Art[] = [
  { name: 'Sechskantschraube mit Schaft', norm: 'ISO 4014', wann: 'Die am häufigsten verwendete Schraube, z. B. für eine Flanschverbindung mit Mutter.' },
  { name: 'Sechskantschraube mit Gewinde bis zum Kopf', norm: 'ISO 4017', wann: 'Kurze Klemmlänge, das Gewinde soll bis unter den Kopf gehen.' },
  { name: 'Zylinderschraube mit Innensechskant', norm: 'ISO 4762', wann: 'Enge Platzverhältnisse, der Kopf darf nicht hervorstehen (in einer Senkung). In der Werkstatt «Inbusschraube».' },
  { name: 'Senkschraube mit Innensechskant', norm: 'ISO 10642', wann: 'Der Kopf darf gar nicht hervorstehen und soll sich selbst zentrieren. Das Bauteil ist dünn.' },
];

export const AUFGABEN_MW: Task[] = [
  task({
    id: 'sv37', karte: 'arten', stufe: 2, familie: 'rechnen', src: 'nach Machine World S. 22 (Kraftverteilung, Buchwerte)',
    title: 'Kraftverteilung in der Mutter',
    gen: erst({ FV: 20, o: reihen(1) }, () => ({ FV: pick([8, 12, 16, 20, 25, 28, 40]), o: reihen(1) })),
    draw: () => BM.kraftverteilung(),
    text: (p) => `Eine Schraube ist mit der Vorspannkraft F_V = ${p.FV} kN angezogen. Nach Machine World trägt der 1. Gewindegang der Mutter 32 % der Last, der 2. Gewindegang 25 % (Buchwerte).`,
    asks: (p) => [
      { k: 'a) Kraft auf den 1. Gewindegang', unit: 'kN', v: 0.32 * p.FV },
      { k: 'b) Kraft auf die ersten zwei Gänge zusammen', unit: 'kN', v: 0.57 * p.FV },
      { k: 'c) Rest für alle übrigen Gänge', unit: '%', v: 43, exakt: true },
      wahl('d) Was verteilt die Last unter der Mutter auf eine grössere Fläche?', p.o[0], 'eine Unterlegscheibe', [
        ['ein Federring', 'Ein Federring soll federn, ab 8.8 wirkt er nicht. Er verteilt keine Last.'],
        ['eine höhere Mutter', 'Auch bei einer höheren Mutter tragen die ersten Gänge am meisten.'],
        ['ein Feingewinde', 'Das ändert die Steigung, nicht die Auflagefläche.'],
      ]),
    ],
    fehler: (p) => [{ ask: 1, v: 0.25 * p.FV, msg: 'Das ist nur der 2. Gang. Zusammen: 32 % + 25 % = 57 %.' }],
    tipps: () => ['32 % von F_V = 0,32 · F_V', 'Die ersten zwei Gänge: 32 % + 25 % = 57 %.', 'Alle Gänge zusammen tragen 100 %.'],
    loesung: (p) => [
      `a) F_1 = 0,32 · ${p.FV} kN = ${N(0.32 * p.FV)} kN`,
      `b) F_1+2 = 0,57 · ${p.FV} kN = ${N(0.57 * p.FV)} kN`,
      'c) 100 % − 57 % = 43 % für alle übrigen Gänge.',
      'd) Die Unterlegscheibe. Merke: Die ersten Gänge an der Auflage sind am stärksten belastet. Mehr Gänge (höhere Mutter) bringen darum wenig.',
    ],
    loesungsbild: () => BM.kraftverteilung({ werte: true }),
  }),

  task({
    id: 'sv38', karte: 'arten', stufe: 1, familie: 'bild', src: 'nach Machine World S. 24 (Aufbau der Schraube)',
    title: 'Aufbau einer Schraube',
    gen: () => {
      const T: BM.Teil[] = ['kopf', 'antrieb', 'schaft', 'ende'];
      return { r: mische(4).map((i) => T[i]), q: rng(0, 3, 1), o: reihen(2) };
    },
    draw: (p) => BM.aufbau(p.r),
    text: () => 'Schrauben unterscheiden sich nach Kopfform, Antrieb (aussen oder innen), Schaft und Schraubenende. Das Bild zeigt eine Zylinderschraube mit Innensechskant und Kegelkuppe.',
    asks: (p) => {
      const W: Record<BM.Teil, { frage: string; richtig: string }> = {
        kopf: { frage: 'Kopfform: Zylinderkopf', richtig: 'kopf' },
        antrieb: { frage: 'Antrieb innen: Innensechskant', richtig: 'antrieb' },
        schaft: { frage: 'Schaft: mit Schaft', richtig: 'schaft' },
        ende: { frage: 'Schraubenende: Kegelkuppe', richtig: 'ende' },
      };
      const t = (['kopf', 'antrieb', 'schaft', 'ende'] as BM.Teil[])[p.q];
      const r = p.r as BM.Teil[];
      return [
        { kind: 'choice' as const, k: `a) Welcher Buchstabe zeigt «${W[t].frage}»?`, opts: ['A', 'B', 'C', 'D'], a: r.indexOf(t), why: r.map((x) => (x === t ? undefined : `${String.fromCharCode(65 + r.indexOf(x))} zeigt: ${W[x].frage}.`)) },
        wahl('b) Warum ersetzt Innensechsrund (Torx) immer mehr den Schlitz?', p.o[0], 'Kopf wird nicht beschädigt, gut für Roboter', [
          ['Kopf wird kleiner, darum billiger', 'Die Kopfgrösse hängt nicht vom Antrieb ab.'],
          ['Torx braucht mehr Axialkraft beim Drehen', 'Im Gegenteil: Es braucht keine Axialkraft wie beim Kreuzschlitz.'],
          ['Torx-Schrauben haben eine höhere Festigkeitsklasse', 'Die Festigkeitsklasse hat nichts mit dem Antrieb zu tun.'],
        ]),
      ];
    },
    tipps: () => ['Antrieb = wo das Werkzeug angreift.', 'Kuppe = Form am Gewindeende.'],
    loesung: (p) => [
      ...(p.r as BM.Teil[]).map((x, i) => `${String.fromCharCode(65 + i)}: ${{ kopf: 'Kopfform (Zylinderkopf)', antrieb: 'Antrieb innen (Innensechskant)', schaft: 'Schaft', ende: 'Schraubenende (Kegelkuppe)' }[x]}`),
      'b) Innensechsrund: Das Werkzeug rutscht nicht ab, der Kopf wird nicht beschädigt. Es braucht keine Axialkraft wie der Kreuzschlitz. Darum eignet es sich für Montageautomaten und Roboter.',
      'Weitere Formen: Kopf (Sechskant, Senk-, Linsensenk-, Flachrundkopf), Antrieb aussen (Sechskant, Zwölfrund, Rändel, Vierkant, Ring), Schaft (Pass-, Dehn-, Stiftschraube), Ende (Kegelkuppe, Rundkuppe, Ringschneide).',
    ],
  }),

  task({
    id: 'sv39', karte: 'arten', stufe: 2, familie: 'begruenden', src: `${MW('2.2.3')}, ${MW('2.2.13')}; NA (Bezeichnung)`,
    title: 'Welche Schraube, welche Bezeichnung?',
    gen: () => ({ i: rng(0, 3, 1), d: pick([6, 8, 10, 12]), l: pick([30, 40, 50]), k: pick(['8.8', '10.9']), o: reihen(2) }),
    draw: () => B.verbindung({ art: 'kopf', titel: 'Kopfschraube (Einziehschraube)' }),
    text: (p) => `Anforderung: ${ARTEN_MW[p.i].wann} Gewünscht: M${p.d}, Länge ${p.l} mm, Festigkeitsklasse ${p.k}.`,
    asks: (p) => {
      const a = ARTEN_MW[p.i], rest = ARTEN_MW.filter((_, j) => j !== p.i);
      const bez = (x: Art) => `${x.norm}-M${p.d}×${p.l}-${p.k}`;
      return [
        wahl('a) Schraubenart', p.o[0], a.name, rest.map((x) => [x.name, `${x.name}: ${x.wann}`] as [string, string])),
        wahl('b) Normbezeichnung', p.o[1], bez(a), rest.map((x) => [bez(x), `${x.norm} ist die ${x.name}.`] as [string, string])),
      ];
    },
    tipps: () => ['Innensechskant: Zylinder- oder Senkkopf. Sechskantkopf: mit Schaft oder Gewinde bis zum Kopf.', 'Form nach Normen-Auszug: Norm-M d×l-Festigkeitsklasse.'],
    loesung: (p) => {
      const a = ARTEN_MW[p.i];
      return [
        `a) ${a.name}`,
        `b) ${a.norm}-M${p.d}×${p.l}-${p.k} (Normen-Auszug). Das Tabellenbuch schreibt «${a.norm} – M${p.d} x ${p.l} – ${p.k}».`,
        'Die «Inbusschraube» der Werkstatt ist die Zylinderschraube mit Innensechskant ISO 4762 (Inbus ist ein Markenname).',
      ];
    },
  }),

  task({
    id: 'sv40', karte: 'arten', stufe: 1, familie: 'rechnen', src: `${MW('2.2.10')}; TB S. 224`,
    title: 'Masse einer Zylinderschraube aus der Tabelle',
    gen: erst({ d: 6, l: 50 }, () => {
      const d = pick([4, 5, 6, 8, 10, 12, 16, 20]);
      const t = ISO4762[d];
      return { d, l: t.lb + pick([5, 10, 20, 30]) };
    }),
    draw: () => BM.zylinderschraube(),
    text: (p) => `Zylinderschraube ISO 4762-M${p.d}×${p.l}-8.8. Lies die Masse im Tabellenbuch S. 224 ab. Die Schraube ist so lang, dass sie einen Schaft hat (Gewindelänge b gilt).`,
    asks: (p) => {
      const t = ISO4762[p.d];
      return [
        { k: 'a) Gewindelänge b', unit: 'mm', v: t.b, exakt: true },
        { k: 'b) Kopfhöhe k', unit: 'mm', v: t.k, exakt: true },
        { k: 'c) Schlüsselweite s', unit: 'mm', v: t.s, exakt: true },
        { k: 'd) Kopfdurchmesser d_k', unit: 'mm', v: t.dk, exakt: true },
      ];
    },
    fehler: (p) => [{ ask: 1, v: 0.7 * p.d, msg: '0,7 · d ist der Zeichenwert für den Sechskantkopf (TB S. 121). Beim Zylinderkopf ist k = d.' }],
    tipps: () => ['Spalte zum Gewinde M… suchen.', 'Beim Zylinderkopf ISO 4762 gilt k = d.', 'b gilt nur für lange Schrauben, sonst geht das Gewinde bis zum Kopf.'],
    loesung: (p) => {
      const t = ISO4762[p.d];
      return [`M${p.d} (TB S. 224): b = ${t.b} mm (für ℓ > ${t.lb} mm), k = ${t.k} mm, s = ${t.s} mm, d_k = ${fmt(t.dk)} mm.`, 'Merke: Kopfhöhe k = d. Den Innensechskant-Schlüssel wählt man nach s.'];
    },
    loesungsbild: (p) => {
      const t = ISO4762[p.d];
      return BM.zylinderschraube({ werte: { d: `M${p.d}`, L: String(p.l), b: String(t.b), k: String(t.k), s: String(t.s), dk: fmt(t.dk) } });
    },
  }),

  task({
    id: 'sv41', karte: 'festigkeit', stufe: 2, familie: 'rechnen', src: `${MW('2.2.11')}, ${MW('2.2.12')}; MW S. 27; TB S. 220, 240`,
    title: 'Festigkeitsklasse: Tabelle aus Machine World',
    gen: erst({ i: 2, o: reihen(3) }, () => ({ i: rng(0, 3, 1), o: reihen(3) })),
    draw: (p) => B.kopfKlasse(MW_KLASSEN[p.i].k, { mutter: '?' }),
    text: (p) => `Eine Verbindung bekommt Schrauben der Festigkeitsklasse ${MW_KLASSEN[p.i].k}.`,
    asks: (p) => {
      const x = MW_KLASSEN[p.i], z1 = Number(x.k.split('.')[0]);
      const andere = MW_KLASSEN.filter((_, j) => j !== p.i);
      return [
        { k: 'a) Zugfestigkeit R_m', unit: 'N/mm²', v: rm(x.k), exakt: true },
        { k: `b) ${x.k === '6.8' ? 'Streckgrenze R_e' : '0,2 %-Dehngrenze R_p0,2'}`, unit: 'N/mm²', v: re(x.k), exakt: true },
        { k: 'c) Festigkeitsklasse der Mutter', unit: '', v: z1, exakt: true },
        wahl('d) Beanspruchung der Verbindung (MW)', p.o[0], x.last, andere.map((y) => [y.last, `«${y.last}» gehört zur Klasse ${y.k}.`] as [string, string])),
        wahl('e) Warum keine schwächere Mutter?', p.o[1], 'Sonst reisst das Muttergewinde aus', [
          ['Sonst bricht der Schraubenkopf ab', 'Der Kopf hängt nicht von der Mutter ab.'],
          ['Sonst lässt sich die Mutter nicht aufdrehen', 'Aufdrehen geht bei jeder Klasse, das Gewinde ist gleich.'],
          ['Sonst setzt sich die Verbindung stärker', 'Setzen hängt von Rauheit und Trennfugen ab, nicht von der Mutterklasse.'],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 1, v: rm(MW_KLASSEN[p.i].k), msg: 'Das ist R_m. Für R_e bzw. R_p0,2 beide Zahlen multiplizieren und mal 10.' }],
    tipps: () => ['Erste Zahl · 100 = R_m in N/mm².', 'Erste Zahl · zweite Zahl · 10 = R_e bzw. R_p0,2.', 'Die Mutter hat die erste Zahl der Schraube: 8.8 → 8, 10.9 → 10.'],
    loesung: (p) => {
      const x = MW_KLASSEN[p.i], [a, b] = x.k.split('.').map(Number);
      return [
        `a) R_m = ${a} · 100 N/mm² = ${rm(x.k)} N/mm²`,
        `b) ${x.k === '6.8' ? 'R_e' : 'R_p0,2'} = ${a} · ${b} · 10 N/mm² = ${re(x.k)} N/mm²`,
        `c) Mutter Klasse ${a}. d) Beanspruchung ${x.last}, Fügeteile: ${x.teile}.`,
        'e) Die Mutter muss gleich fest sein. Ist sie schwächer, reisst ihr Gewinde aus (schwächstes Glied).',
        'Hinweis: Machine World nennt ab 8.8 die 0,2 %-Dehngrenze R_p0,2 (keine ausgeprägte Streckgrenze). Das Tabellenbuch S. 220 schreibt für alle Klassen «Streckgrenze R_e». Der Zahlenwert ist gleich.',
      ];
    },
  }),

  task({
    id: 'sv42', karte: 'festigkeit', stufe: 2, familie: 'rechnen', src: `${MW('2.2.16')}; TB S. 228 (DIN 580)`,
    title: 'Ringschraube für eine Last wählen',
    gen: erst({ m: 5, o: reihen(1) }, () => {
      let m = 1;
      do { m = pick([0.3, 0.5, 0.6, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 8]); } while (RING580.some(([, t]) => Math.abs(t - m) < 0.05));
      return { m, o: reihen(1) };
    }),
    draw: (p) => BM.ringschraube({ last: 'F', masse: `m = ${fmt(p.m)} t` }),
    text: (p) => `Eine Maschine mit der Masse ${fmt(p.m)} t wird an einer Ringschraube DIN 580 senkrecht angehoben. Tragfähigkeit senkrecht (TB S. 228): M16 0,7 t · M20 1,2 t · M24 1,8 t · M30 3,2 t · M36 4,6 t · M42 6,3 t · M48 8,6 t · M56 11,5 t. Kleinere: M8 0,14 t · M10 0,23 t · M12 0,34 t.`,
    asks: (p) => {
      const d = ringFuer(p.m)!;
      const i = RING580.findIndex(([x]) => x === d);
      const nb = [RING580[i - 1], RING580[i + 1], RING580[i + 2] ?? RING580[i - 2]].filter(Boolean) as [number, number][];
      return [
        { k: 'a) Gewichtskraft F_G (g = 9,81 m/s²)', unit: 'kN', v: p.m * 9.81 },
        wahl('b) Ringschraube', p.o[0], `M${d}`, nb.map(([x, t]) => [`M${x}`, t < p.m ? `M${x} trägt nur ${fmt(t)} t. Zu schwach.` : `M${x} trägt ${fmt(t)} t. Das hält, ist aber grösser als nötig.`] as [string, string])),
      ];
    },
    tipps: () => ['F_G = m · g, 1 t = 1000 kg.', 'Die kleinste Ringschraube nehmen, deren Tragfähigkeit grösser oder gleich der Masse ist.'],
    loesung: (p) => {
      const d = ringFuer(p.m)!, t = RING580.find(([x]) => x === d)![1];
      return [
        `a) F_G = m · g = ${fmt(p.m * 1000)} kg · 9,81 m/s² = ${N(p.m * 9.81)} kN`,
        `b) M${d}: trägt senkrecht ${fmt(t)} t ≥ ${fmt(p.m)} t.`,
        'Bei Schrägzug (z. B. zwei Seile unter 45°) trägt die Ringschraube viel weniger: eigene Spalte im Tabellenbuch. Ringschrauben immer ganz einschrauben, der Bund muss satt aufliegen.',
      ];
    },
    loesungsbild: (p) => BM.ringschraube({ last: `F = F_G = ${N(p.m * 9.81)} kN`, masse: `m = ${fmt(p.m)} t`, gewinde: `M${ringFuer(p.m)}` }),
  }),

  task({
    id: 'sv43', karte: 'arten', stufe: 2, familie: 'rechnen', src: 'nach Machine World S. 22 (Darstellung einer Schraubverbindung); TB S. 220, 245, 240',
    title: 'Was gehört zur Sechskantschraube?',
    gen: erst({ d: 10, l: 45, k: '8.8' as Klasse, r: 1, o: reihen(2) }, () => ({ d: pick([6, 8, 10, 12, 16, 20]), l: pick([40, 45, 50, 60]), k: pick(['8.8', '10.9']) as Klasse, r: rng(0, 2, 1), o: reihen(2) })),
    draw: () => B.verbindung({ art: 'durchsteck', scheibe: true, titel: 'Durchsteckschraube mit Scheibe und Mutter' }),
    text: (p) => `Zwei Bleche werden mit der Sechskantschraube ISO 4014-M${p.d}×${p.l}-${p.k} verbunden. Das Durchgangsloch nach ISO 273 soll in der Reihe «${['fein', 'mittel', 'grob'][p.r]}» gebohrt werden. Tabellen: TB S. 220 (Durchgangslöcher), S. 245 (Scheiben), S. 240 (Muttern).`,
    asks: (p) => {
      const z1 = Number(p.k.split('.')[0]), hv = scheibeHV(p.k);
      return [
        { k: 'a) Durchgangsloch-⌀', unit: 'mm', v: DH273[p.d][p.r], exakt: true },
        { k: 'b) Festigkeitsklasse der Mutter', unit: '', v: z1, exakt: true },
        wahl('c) Härteklasse der Scheibe', p.o[0], `${hv} HV`, [[`${hv === 200 ? 300 : 200} HV`, hv === 200 ? '300 HV braucht es erst ab 10.9. Für 8.8 genügt 200 HV.' : '200 HV genügt nur bis 8.8. Bei 10.9 würde die Scheibe eingedrückt.'], ['140 HV', 'Diese Härteklasse steht nicht in der Scheibentabelle.']]),
        wahl('d) Normbezeichnung der Mutter', p.o[1], `ISO 4032-M${p.d}-${z1}`, [
          [`ISO 4032-M${p.d}×${p.l}-${z1}`, 'Bei der Mutter gibt es keine Länge.'],
          [`ISO 4032-M${p.d}-${p.k}`, 'Muttern haben nur eine Zahl als Festigkeitsklasse.'],
          [`ISO 4032-${p.d}-${z1}`, 'Bei der Mutter steht das Gewinde mit M: M' + p.d + '.'],
        ]),
      ];
    },
    tipps: () => ['ISO 273: drei Reihen fein, mittel, grob. Mittel ist der Normalfall.', 'Mutter = erste Zahl der Schraubenklasse.', 'Scheibe 200 HV bis 8.8, 300 HV bis 10.9.'],
    loesung: (p) => {
      const z1 = Number(p.k.split('.')[0]);
      return [
        `a) M${p.d}, Reihe ${['fein', 'mittel', 'grob'][p.r]}: ⌀${fmt(DH273[p.d][p.r])} mm (fein ${fmt(DH273[p.d][0])} · mittel ${fmt(DH273[p.d][1])} · grob ${fmt(DH273[p.d][2])})`,
        `b) Mutter Klasse ${z1}. c) Scheibe ${scheibeHV(p.k)} HV, z. B. ISO 7090-${p.d}-${scheibeHV(p.k)} HV.`,
        `d) Sechskantmutter ISO 4032-M${p.d}-${z1}.`,
        'Machine World zeigt genau so: ISO 4014-M10×45-8.8, Durchgangsloch ⌀11 mittel, Scheibe ISO 7090-10-200 HV, Mutter ISO 4032-M10-8.',
      ];
    },
  }),

  task({
    id: 'sv44', karte: 'arten', stufe: 1, familie: 'begruenden', src: `${MW('2.2.15')}; MW S. 25 (Stiftschraube)`,
    title: 'Innengewinde in weichem Werkstoff',
    gen: () => ({ o: reihen(2) }),
    draw: () => B.verbindung({ leer: true, art: 'kopf', titel: 'Innengewinde im Gussgehäuse' }), // ohne Schraube, sonst verrät das Bild b)
    text: () => 'In einem Gehäuse aus Aluminiumguss reissen die Innengewinde bei grosser Belastung und häufigem Lösen schnell aus.',
    asks: (p) => [
      wahl('a) Was hilft am besten gegen das Ausreissen?', p.o[0], 'Gewindeeinsatz aus Draht (Drahtgewinde)', [
        ['Feingewinde mit kleinerer Einschraubtiefe', 'Eine kleinere Einschraubtiefe schwächt. In Leichtmetall braucht es mehr Tiefe (1 … 2 · d).'],
        ['Federring unter den Schraubenkopf', 'Ein Federring sichert nicht und schützt das Gewinde nicht.'],
        ['Schraube mit höherer Festigkeitsklasse', 'Die Schraube hält schon. Das weiche Innengewinde reisst aus.'],
      ]),
      wahl('b) Welche Schraube schont das Gewinde bei häufiger Wartung?', p.o[1], 'Stiftschraube mit Mutter', [
        ['Kopfschraube (Einziehschraube)', 'Sie wird jedes Mal aus dem weichen Gewinde gedreht. Das nutzt es ab.'],
        ['Passschraube', 'Sie nimmt Querkräfte auf, schont aber das Innengewinde nicht.'],
        ['Dehnschraube', 'Sie hält die Vorspannung, wird aber auch jedes Mal herausgedreht.'],
      ]),
    ],
    tipps: () => ['Was ist härter: Stahl oder Aluguss?', 'Ein Einsatz aus Stahldraht bildet ein hartes Innengewinde.', 'Wer bleibt im Gehäuse, wenn nur die Mutter gelöst wird?'],
    loesung: () => [
      'a) Gewindeeinsatz aus Draht (Stahldraht-Spirale). Er verteilt die Kraft auf mehr Fläche im weichen Werkstoff. Dazu: grössere Einschraubtiefe (Bunt- und Leichtmetalle mindestens 1 … 2 · d, Normen-Auszug S. 239).',
      'b) Stiftschraube: Sie bleibt fest im Gehäuse, gelöst wird nur die Mutter (Beispiel Zylinder und Zylinderkopf).',
    ],
  }),

  task({
    id: 'sv45', karte: 'arten', stufe: 1, familie: 'begruenden', src: 'nach Machine World S. 21 (Eigenschaften, Anforderungen); FK S. 430',
    title: 'Richtig oder falsch: Schraubverbindungen',
    gen: () => {
      const S = [
        { t: 'Schraubverbindungen sind lösbar.', w: true, g: 'Sie lassen sich ohne Zerstörung lösen.' },
        { t: 'Schrauben dürfen auf Abscherung belastet werden.', w: false, g: 'Falsch: Schrauben nur auf Zug belasten. Ausnahme: Passschrauben.' },
        { t: 'Mit einer Schraube kann man eine Drehbewegung in eine Längsbewegung umformen.', w: true, g: 'Zum Beispiel eine Gewindespindel.' },
        { t: 'Schrauben unterscheiden sich vor allem durch das Gewinde.', w: false, g: 'Falsch: vor allem durch die Kopfform (MW S. 21).' },
        { t: 'Bei der Durchsteckschraube braucht es eine Mutter.', w: true, g: 'Die Schraube geht durch beide Teile, die Mutter presst sie zusammen.' },
        { t: 'Eine Kopfschraube (Einziehschraube) braucht immer eine Mutter.', w: false, g: 'Falsch: Sie zieht sich ins Innengewinde des Bauteils ein.' },
      ];
      const sel = mische(6).slice(0, 4);
      return { s: sel.map((i) => S[i]), o: reihen(4) };
    },
    draw: () => B.verbindung({ art: 'durchsteck', titel: 'Durchsteckschraube' }),
    text: () => 'Stimmt die Aussage?',
    asks: (p) => p.s.map((x: { t: string; w: boolean; g: string }, i: number) =>
      wahl(`${'abcd'[i]}) ${x.t}`, p.o[i], x.w ? 'richtig' : 'falsch', [[x.w ? 'falsch' : 'richtig', x.g]])),
    tipps: () => ['Schrauben: nur Zug. Ausnahme: Passschraube.', 'Drei Verwendungen: Durchsteck-, Einzieh- und Stiftschraube.'],
    loesung: (p) => [
      ...p.s.map((x: { t: string; w: boolean; g: string }, i: number) => `${'abcd'[i]}) ${x.w ? 'richtig' : 'falsch'}: ${x.g}`),
      'Begriff: Machine World und Fachkunde nennen sie «Einziehschraube», das Kapitel sagt auch «Kopfschraube».',
    ],
  }),

  task({
    id: 'sv46', karte: 'arten', stufe: 2, familie: 'begruenden', src: `${MW('2.2.14')}`,
    title: 'Gerollte oder geschnittene Schraube?',
    gen: () => ({ o: reihen(2), r: pick([['geschnitten', 'gerollt'], ['gerollt', 'geschnitten']]) as ('geschnitten' | 'gerollt')[] }),
    draw: (p) => faser(p.r),
    text: () => 'Hochfeste Schrauben (z. B. 10.9) werden meist spanlos hergestellt: Das Gewinde wird gerollt. Das Bild zeigt den Faserverlauf zweier Schrauben A und B.',
    asks: (p) => [
      { kind: 'choice' as const, k: 'a) Welche Schraube ist gerollt?', opts: ['A', 'B'], a: (p.r as string[]).indexOf('gerollt'), why: (p.r as string[]).map((x) => (x === 'gerollt' ? undefined : 'Hier sind die Fasern am Zahn abgeschnitten: geschnitten (spanend).')) },
      wahl('b) Vorteil spanlos geformter Schrauben', p.o[0], 'höhere Dauerfestigkeit', [
        ['kleinere Gewindetoleranz', 'Die Toleranz ist genormt und gleich.'],
        ['bessere Korrosionsbeständigkeit', 'Gegen Korrosion hilft eine Oberflächenbehandlung, nicht das Rollen.'],
        ['grösserer Kerndurchmesser', 'Der Kerndurchmesser ist durch die Norm gleich.'],
      ]),
    ],
    tipps: () => ['Spanlos = umformen. Die Fasern werden gebogen, nicht durchtrennt.', 'Wo die Linien der Zahnform folgen, wurde gerollt.'],
    loesung: () => ['a) Gerollt: Die Fasern folgen der Zahnform.', 'b) Höhere (Dauer-)Festigkeit: Fasern nicht unterbrochen, Kaltverfestigung, glatte Oberfläche am Gewindegrund (weniger Kerbwirkung). Dazu wenig Abfall und schnelle Fertigung.'],
    loesungsbild: (p) => faser(p.r, { namen: true }),
  }),
];
