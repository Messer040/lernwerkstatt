// Bemassungsaufgaben nach Machine World Kap. 9 «Sesselbahn»: 9.3.19 Rolle, 9.5.18 Wellenansatz, 9.5.20 Lagerdeckel.
// Eigene Teile und Zahlen. Tabellenwerte: TB S. 279 (Sicherungsringe), S. 280 (RWDR), S. 109–111 (ISO-Toleranzen),
// NA S. 225 (Zentrierbohrung mit Gewinde), Ausgabe 2022 S. 68–69 (Freistich ISO 18388), S. 288 (Wälzlager im Gehäuse). Test: tests/bemassung-mw-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { fsZu, zdZuWelle } from '../werkstueckelemente/tabellen';
import { ansatz, deckel, nutlage, rolle, tiefe, type Ansatz, type Deckel, type Rolle } from './bilder-mw';

const reihen = (n: number) => [...Array(n)].map(() => mische(6));

/** Rillenkugellager mit passendem Sicherungsring DIN 472 (Lager TB S. 275, Ring TB S. 279) und N7 in µm (TB S. 110). Alle mit fester Nutbreite H13. */
export const ROLLEN: (Rolle & { lager: string; n7: [number, number] })[] = [
  { lager: '6208', D: 80, B: 18, s: 2.5, d2: 83.5, m: 2.65, n7: [-9, -39] },
  { lager: '6207', D: 72, B: 17, s: 2.5, d2: 75, m: 2.65, n7: [-9, -39] },
  { lager: '6210', D: 90, B: 20, s: 3, d2: 93.5, m: 3.15, n7: [-10, -45] },
];
/** h9 in µm (TB S. 111): unteres Abmass zum Nennmassbereich. */
export const h9 = (d: number) => (d > 30 && d <= 50 ? 62 : 74); // 30…50: 62, 50…80: 74
/** Radial-Wellendichtringe d1 × d2 × b (TB S. 280) mit H8 in µm für d2 (TB S. 109). */
export const RINGE: (Deckel & { H8: number })[] = [
  { d1: 70, d2: 95, b: 10, H8: 54 }, { d1: 60, d2: 85, b: 8, H8: 54 }, { d1: 50, d2: 72, b: 8, H8: 46 },
  { d1: 80, d2: 110, b: 10, H8: 54 }, { d1: 85, d2: 110, b: 12, H8: 54 }, { d1: 40, d2: 62, b: 8, H8: 46 },
];
const fsText = (form: 'E' | 'F', r: number, t: number) => `ISO 18388-${form} ${fmt(r)}×${fmt(t)}`;

export const AUFGABEN_MW: Task[] = [
  task({
    id: 'bm33', karte: 'arten', stufe: 3, familie: 'bild', title: 'Laufrolle bemassen',
    src: 'nach Machine World S. 343 (9.3.19); TB S. 110, 275, 279; NA S. 288',
    gen: () => ({ ...pick(ROLLEN), o: reihen(4) }),
    draw: (p) => rolle(p),
    loesungsbild: (p) => rolle(p, true),
    text: (p) => `In der Laufrolle sitzen zwei Rillenkugellager ${p.lager} (⌀${p.D} aussen, ${p.B} mm breit). Die Rolle dreht, die Achse steht still. Die Belastung ist normal. Je ein Sicherungsring DIN 472-${p.D}×${fmt(p.s)} hält die Lager. <b>Skizziere die Rolle auf Papier und bemasse sie vollständig.</b> Beantworte dann die Fragen und vergleiche mit dem Lösungsbild.`,
    asks: (p) => [
      wahl('a) 1: Welches Mass erhält der Lagersitz?', p.o[0], `⌀${p.D} N7`, [
        [`⌀${p.D} H7`, 'H7 gilt, wenn der Aussenring Punktlast hat. Hier dreht die Rolle: Der Aussenring hat Umfangslast und braucht einen festen Sitz.'],
        [`⌀${p.D} n7`, 'Kleine Buchstaben gelten für Wellen. Der Lagersitz ist eine Bohrung.'],
        [`⌀${p.D} G7`, 'G7 ergibt immer Spiel. Der Aussenring würde in der Rolle wandern.'],
      ]),
      { k: 'b) 2: Nutdurchmesser d₂ (Klasse H12)', unit: 'mm', v: p.d2, d: 1, exakt: true },
      { k: 'c) 2: Nutbreite m (Klasse H13)', unit: 'mm', v: p.m, d: 2, exakt: true },
      { k: 'd) Abstand a von der Schulter 3 bis zur äusseren Nutwand', unit: 'mm', v: nutlage(p), d: 1, exakt: true },
      wahl('e) Warum misst man die Nut ab der Schulter 3?', p.o[1], 'Dort liegt das Lager an.', [
        ['Dort beginnt das Teil links.', 'Das Teil beginnt an der Stirnfläche. Entscheidend ist die Funktion.'],
        ['Dort sitzt der Ring in der Nut.', 'Der Ring sitzt in der Nut 2. Die Schulter ist die Anlagefläche des Lagers.'],
        ['Dort endet die Aussparung 4.', 'Die Aussparung 4 liegt ganz aussen. Das Lager liegt an der Schulter an.'],
      ]),
      wahl('f) Welches Grenzabmass darf das Mass a nicht haben?', p.o[2], 'ein negatives', [
        ['ein positives', 'Positiv ist richtig: Dann passen Lager und Ring sicher hinein. Das untere Abmass ist null.'],
        ['ein Abmass null', 'Das untere Abmass ist null: So passen Lager und Ring gerade noch hinein.'],
        ['ein tabelliertes', 'Woher das Abmass kommt, ist hier egal. Es darf nur nicht negativ sein.'],
      ]),
    ],
    fehler: (p) => [
      { ask: 1, v: p.D, msg: 'Das ist der Lagersitz d₁. Die Nut ist tiefer: Spalte d₂ der Tabelle für Bohrungen.' },
      { ask: 2, v: p.s, msg: 'Das ist die Dicke s des Rings. Die Nut ist etwas breiter: Spalte m.' },
      { ask: 3, v: p.B, msg: 'Das ist nur die Lagerbreite. Der Sicherungsring liegt noch davor.' },
      { ask: 3, v: p.B + p.m, msg: 'Nimm die Dicke s des Rings, nicht die Nutbreite m.' },
    ],
    tipps: (p) => [
      'Beginne mit der Funktion: Was sitzt wo, und woran liegt es an? Schlage dann die Tabellen auf.',
      `Wälzlager im Gehäuse: Umfangslast am Aussenring, normale Belastung. Sicherungsring: Tabelle für Bohrungen, Zeile d₁ = ${p.D} mm.`,
      'a = Lagerbreite + Dicke des Sicherungsrings. Oberes Abmass positiv, unteres null.',
    ],
    loesung: (p) => [
      'a = B + s',
      `a) Die Rolle dreht, die Last steht: Umfangslast am Aussenring. Normale Belastung: ⌀${p.D} N7 (${p.n7[0]} / ${p.n7[1]} µm).`,
      `b) d<sub>2</sub> = ${fmt(p.d2)} mm, Klasse H12. c) m = ${fmt(p.m)} mm, Klasse H13.`,
      `d) a = ${p.B} + ${fmt(p.s)} = ${fmt(nutlage(p))} mm.`,
      'e) Das Lager liegt an der Schulter an. Sie ist die Bezugsfläche für die Nut.',
      'f) Abmasse für a: oben positiv, unten null. Wäre a kleiner, ginge der Ring nicht in die Nut.',
      'Dazu kommen: Aussen-⌀, Aussparungen, Durchgangsbohrung, Längen, Fasen, Rauheit und Allgemeintoleranzen. Kein Mass doppelt: Der Rand neben der Nut bleibt ohne Mass.',
    ],
  }),

  task({
    id: 'bm34', karte: 'arten', stufe: 3, familie: 'bild', title: 'Wellenansatz bemassen',
    src: 'nach Machine World S. 357 (9.5.18); TB S. 111; NA S. 225, NA 2022 S. 68–69',
    gen: () => ({ d: pick([60, 45, 55, 65, 70, 75]), l: pick([45, 50, 55, 60]), o: reihen(4) }),
    draw: (p) => ansatz(teil(p)),
    loesungsbild: (p) => ansatz(teil(p), true),
    text: (p) => `Auf den Wellenansatz 1 (⌀${p.d}, ${p.l} mm lang) kommt ein Spannsatz. Der Hersteller verlangt: Welle h9, Ra 3,2. An der Ecke 2 ist ein Freistich Form F der Reihe 1 nötig (übliche Beanspruchung). In die Stirnfläche 3 kommt eine Zentrierbohrung 60° Form D mit Gewinde. <b>Skizziere den Ansatz auf Papier und bemasse ihn vollständig.</b>`,
    asks: (p) => {
      const z = zdZuWelle(p.d), f = fsZu(p.d, false)[0];
      return [
        { k: 'a) 1: Mindestmass der Welle h9', unit: 'mm', v: p.d - h9(p.d) / 1000, d: 3, exakt: true },
        wahl('b) 2: Welche Angabe steht am Freistich?', p.o[0], fsText('F', f.r, f.t1), [
          [fsText('E', f.r, f.t1), 'Form E ist nur für die Zylinderfläche. Verlangt ist Form F: Plan- und Zylinderfläche.'],
          [fsText('F', 0.6, 0.3), 'Der Radius 0,6 gehört zur Reihe 2. Verlangt ist Reihe 1.'],
          [fsText('F', 0.4, 0.2), 'Dieser Freistich ist für ⌀ über 3 bis 18 mm.'],
        ]),
        wahl('c) 3: Welche Zentrierbohrung passt?', p.o[1], `DIN 332-D M${z.d1}`, [
          [`DIN 332-D M${p.d > 50 ? 16 : 20}`, `Für ⌀${p.d} nennt die Tabelle M${z.d1}. Schau auf den Bereich «über … bis».`],
          [`DIN 332-DS M${z.d1}`, 'Form DS hat eine Schutzsenkung. Verlangt ist Form D.'],
          [`DIN 332-D M${p.d > 50 ? 24 : 12}`, `Für ⌀${p.d} nennt die Tabelle M${z.d1}. Schau auf den Bereich «über … bis».`],
        ]),
        wahl('d) Wie zeigst du die Zentrierbohrung in der Zeichnung?', p.o[2], 'Winkel mit Spitze auf der Stirnfläche', [
          ['Winkel mit Querstrich an der Stirnfläche', 'Der Querstrich heisst: Sie darf am fertigen Teil nicht bleiben. Mit Gewinde bleibt sie immer.'],
          ['Hinweislinie mit Pfeil auf die Stirnfläche', 'Nur die Hinweislinie heisst: Sie darf bleiben. Mit Gewinde bleibt sie immer.'],
          ['Kreis mit Mittellinien auf der Stirnfläche', 'Das ist kein Sinnbild für die Zentrierbohrung.'],
        ]),
        wahl('e) Was kommt ausser ⌀, Länge, Freistich und Zentrierbohrung noch dazu?', p.o[3], 'Fase und Rauheit', [
          ['Kern-⌀ und Steigung', 'Die Gewindemasse stecken schon in der Bezeichnung der Zentrierbohrung.'],
          ['Teilkreis und Modul', 'Der Ansatz hat keine Verzahnung.'],
          ['Passfeder und Nuttiefe', 'Der Spannsatz klemmt. Es gibt keine Nut.'],
        ]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.d, msg: 'Das ist das Höchstmass: Bei h ist das obere Abmass null.' },
      { ask: 0, v: p.d + h9(p.d) / 1000, msg: 'Das h-Feld liegt unter der Nulllinie. Abmass abziehen.' },
    ],
    tipps: () => [
      'h: oberes Abmass null, unteres Abmass negativ. Den Wert liest du in der Tabelle beim Nennmassbereich.',
      'Freistich: Spalte «Reihe 1», Zeile mit dem passenden Durchmesser bei üblicher Beanspruchung. Bezeichnung: Form, Radius × Tiefe t₁.',
      'Zentrierbohrung mit Gewinde: Wellendurchmesser suchen (über … bis), Gewinde d₁ ablesen. Sie bleibt immer am Werkstück.',
    ],
    loesung: (p) => {
      const z = zdZuWelle(p.d), f = fsZu(p.d, false)[0], v = h9(p.d);
      return [
        'Mindestmass = N + ei',
        `a) h9 bei ⌀${p.d}: 0 / −${v} µm. Mindestmass = ${p.d} − ${fmt(v / 1000)} = ${fmt(p.d - v / 1000, 3)} mm.`,
        `b) ⌀${p.d} liegt über 18 bis 80 mm, Reihe 1: r = ${fmt(f.r)}, t<sub>1</sub> = ${fmt(f.t1)} → ${fsText('F', f.r, f.t1)}.`,
        `c) ⌀${p.d} liegt über ${z.welle[0]} bis ${z.welle[1]} mm → DIN 332-D M${z.d1}.`,
        'd) Winkel mit der Spitze auf der Stirnfläche: Die Bohrung muss am fertigen Teil bleiben. Mit Gewinde gilt das immer.',
        'e) Fase 2×45° und Rauheit Ra 3,2. Der Freistich ist vereinfacht gezeichnet: Er braucht keine Einzelheit.',
      ];
    },
  }),

  task({
    id: 'bm35', karte: 'arten', stufe: 3, familie: 'bild', title: 'Lagerdeckel bemassen',
    src: 'nach Machine World S. 359 (9.5.20); TB S. 109, 280',
    gen: () => ({ ...pick(RINGE), o: reihen(3) }),
    draw: (p) => deckel(p),
    loesungsbild: (p) => deckel(p, true),
    text: (p) => `In den Lagerdeckel kommt von rechts ein Radial-Wellendichtring DIN 3760-A ${p.d1}×${p.d2}×${p.b}-NBR. <b>Skizziere den Deckel auf Papier und bemasse ihn vollständig.</b> Die Einbaumasse für den Dichtring stehen im Tabellenbuch.`,
    asks: (p) => [
      wahl('a) 1: Welches Mass erhält die Aufnahmebohrung?', p.o[0], `⌀${p.d2} H8`, [
        [`⌀${p.d2} h11`, 'Kleine Buchstaben gelten für Wellen. h11 gilt für die Welle d₁.'],
        [`⌀${p.d2} H11`, 'H11 ist zu grob. Der Ring muss fest und dicht sitzen.'],
        [`⌀${p.d1} H8`, `⌀${p.d1} ist die Welle d₁. Die Bohrung nimmt den Aussendurchmesser d₂ auf.`],
      ]),
      { k: `b) 1: Höchstmass der Bohrung H8`, unit: 'mm', v: p.d2 + p.H8 / 1000, d: 3, exakt: true },
      { k: 'c) Wie tief muss die Bohrung mindestens sein?', unit: 'mm', v: p.b + 0.3, d: 1, exakt: true },
      { k: 'd) Wie lang muss der zylindrische Teil der Bohrung mindestens sein?', unit: 'mm', v: 0.85 * p.b, d: 1, exakt: true },
      wahl('e) 2: Wozu ist die kegelige Fase da?', p.o[1], 'Der Ring lässt sich ohne Schaden einpressen.', [
        ['Der Ring lässt sich später einfacher ausbauen.', 'Die Fase hilft beim Einpressen: Der Aussenrand wird nicht beschädigt.'],
        ['Das Öl läuft besser in das Lager zurück.', 'Die Fase liegt aussen. Mit dem Öl hat sie nichts zu tun.'],
        ['Die Welle berührt den Deckel nirgends mehr.', 'Das macht die grössere Durchgangsbohrung. Die Fase führt den Ring ein.'],
      ]),
      wahl('f) 3: Was gilt für die Ecke am Grund der Bohrung?', p.o[2], 'Radius höchstens 0,5 mm', [
        ['Radius mindestens 0,5 mm', 'Mit einem grösseren Radius liegt der Ring nicht am Grund an.'],
        ['Fase höchstens 0,5 × 45°', 'Das Tabellenbuch nennt einen Radius, keine Fase.'],
        ['Fase mindestens 0,5 × 45°', 'Das Tabellenbuch nennt einen Radius, keine Fase.'],
      ]),
    ],
    fehler: (p) => [
      { ask: 1, v: p.d2, msg: 'Das ist das Mindestmass: Bei H ist das untere Abmass null.' },
      { ask: 2, v: p.b, msg: 'Das ist nur die Breite b des Rings. Die Tabelle verlangt mindestens b + 0,3.' },
      { ask: 3, v: p.b, msg: 'Nicht die ganze Breite: mindestens 0,85 · b.' },
    ],
    tipps: () => [
      'Bezeichnung des Rings: d₁ × d₂ × b. d₁ = Welle, d₂ = Bohrung, b = Breite.',
      'Im Tabellenbuch stehen im Bild «Einbaumasse» die Klasse für d₂ und die Mindestmasse für die Tiefe.',
      'Tiefe mindestens b + 0,3. Zylindrischer Teil mindestens 0,85 · b.',
    ],
    loesung: (p) => [
      'Höchstmass = N + ES',
      `a) d<sub>2</sub> = ${p.d2} mm, Klasse H8. b) H8: +${p.H8} / 0 µm → ${fmt(p.d2 + p.H8 / 1000, 3)} mm.`,
      `c) Tiefe mindestens b + 0,3 = ${p.b} + 0,3 = ${fmt(p.b + 0.3)} mm. Im Lösungsbild: ${fmt(tiefe(p))} mm. Mit ISO 2768-m (±0,2) bleiben mindestens ${fmt(tiefe(p) - 0.2)} mm.`,
      `d) Mindestens 0,85 · b = 0,85 · ${p.b} = ${fmt(0.85 * p.b)} mm.`,
      'e) Die Einführfase (10° bis 20°) schont den Aussenrand des Rings. f) R0,5 max: Der Ring liegt sauber am Grund an.',
      'Dazu kommen: Flansch-⌀, Zentrieransatz, Lochkreis mit 6×⌀9, Durchgang für die Welle, Längen, Rauheit, Allgemeintoleranzen.',
    ],
  }),
];

/** Zeichnungsangaben des Wellenansatzes nach Tabelle. */
export function teil(p: { d: number; l: number }): Ansatz {
  const f = fsZu(p.d, false)[0];
  return { d: p.d, l: p.l, fs: fsText('F', f.r, f.t1), f: f.f, zb: `DIN 332-D M${zdZuWelle(p.d).d1}` };
}
