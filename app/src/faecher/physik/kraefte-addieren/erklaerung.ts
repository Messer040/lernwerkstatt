// Bild-Erklärungen in Schritten für «Kräfte addieren» (aus dem alten Trainer: ERKL k1–k5, planFrames).
// Jede Erklärung baut das Bild auf: Lageplan → Pfeil für Pfeil im Kräfteplan → Resultierende.
import type { ErklEigen, Schritt } from '../../../core/types';
import { kraefteplan } from '../../../core/draw/svg';
import { fmt } from '../../../core/zahl';
import { f, l, r } from '../../../core/text';
import * as B from './bilder';

type P = any; // eslint-disable-line @typescript-eslint/no-explicit-any
const rad = (a: number) => (a * Math.PI) / 180;

const LES_PLAN = [
  `${f('Magenta Pfeil')}: eine Kraft. Die Pfeillänge zeigt den Betrag, die Spitze die Richtung.`,
  `${r('Violetter Pfeil')}: die Resultierende. Sie ersetzt alle Kräfte zusammen.`,
  'Oben ist der Lageplan: So greifen die Kräfte am Wagen an.',
  'Unten ist der Kräfteplan: Dort hängt man die Pfeile massstäblich aneinander.',
];
const LES_RECHT = [
  `${f('Magenta Pfeile')}: die zwei Kräfte. Sie stehen im rechten Winkel.`,
  'Gestrichelte Linien: Hilfslinien, parallel zu den Kräften. Sie bilden ein Rechteck.',
  `${r('Violetter Pfeil')}: die Resultierende, die Diagonale des Rechtecks.`,
  'Der Winkel α liegt zwischen F₁ und der Resultierenden.',
];
const LES_WINKEL = [
  `${f('Magenta Pfeile')}: die Kräfte, im Kräfteplan aneinandergehängt.`,
  'A: Anfang des ersten Pfeils. E: Spitze des letzten Pfeils.',
  `${r('Violetter Pfeil')}: die Resultierende von A nach E.`,
];

type WK = { F: number; dir: 1 | -1 };
/** Wagen: Lageplan, dann Pfeil für Pfeil im Kräfteplan, dann die Resultierende. */
function wagenSchritte(fs: WK[], R: string, schluss: string): Schritt[] {
  const lab = fs.map((q, i) => ({ ...q, lab: `F_${i + 1}` }));
  const bild = (n: number, mitR = false) => () => B.wagen(lab, { plan: true, R, planN: mitR ? undefined : n });
  return [
    { cap: 'Lageplan: So greifen die Kräfte am Wagen an. Der Kräfteplan ist noch leer.', bild: bild(0) },
    ...fs.map((q, i) => ({
      cap: i === 0
        ? 'Zeichne F₁ massstäblich in den Kräfteplan. Achte auf die Richtung.'
        : `Hänge F_${i + 1} an die Spitze von F_${i}.${q.dir < 0 ? ' F_' + (i + 1) + ' zeigt nach links, der Pfeil läuft zurück.' : ''}`,
      bild: bild(i + 1),
    })),
    { cap: schluss, bild: bild(fs.length, true) },
  ];
}

/** Zwei Kräfte unter Winkel im Kräfteplan: Bauteil, F₁, F₂ anhängen, Resultierende. */
function planSchritte(bauteil: () => SVGSVGElement, fs: { F: number; a: number; lab: string }[], R: string, h: number, texte: string[]): Schritt[] {
  return [
    { cap: texte[0], bild: bauteil },
    ...fs.map((_, i) => ({ cap: texte[i + 1], bild: () => kraefteplan(fs, { R, h, n: i + 1 }) })),
    { cap: texte[fs.length + 1], bild: () => kraefteplan(fs, { R, h }) },
  ];
}

function rechtSchritte(p: P, ohneZahlen = false, ende?: string): Schritt[] {
  return [
    { cap: 'Zwei Kräfte greifen im selben Punkt an. Sie stehen rechtwinklig zueinander.', bild: () => B.rechtwinklig(p, 0, ohneZahlen) },
    { cap: 'Verschiebe jede Kraft parallel an die Spitze der anderen. Es entsteht ein Rechteck (Kräfteparallelogramm).', bild: () => B.rechtwinklig(p, 1, ohneZahlen) },
    { cap: 'Die Diagonale vom Angriffspunkt aus ist die Resultierende. Sie ist die Hypotenuse im rechtwinkligen Dreieck.', bild: () => B.rechtwinklig(p, 2, ohneZahlen) },
    { cap: ende ?? `Pythagoras: F_r = √(F₁² + F₂²) = ${fmt(Math.hypot(p.F1, p.F2))} N. Winkel: tan α = F₂ : F₁.`, bild: () => B.rechtwinklig(p, 2, ohneZahlen) },
  ];
}

export const ERKL_ADDIEREN: Record<string, (p: P) => ErklEigen> = {
  a1: (p) => ({
    schritte: wagenSchritte([{ F: p.F1, dir: 1 }, { F: p.F2, dir: 1 }], `F_r = ${p.F1 + p.F2} N`, `Die Resultierende reicht vom Anfang bis zur letzten Spitze. Sie ist so lang wie beide Pfeile zusammen: ${p.F1 + p.F2} N.`),
    lesen: LES_PLAN,
    alltag: 'Zwei Personen schieben ein Auto an. Beide schieben in dieselbe Richtung. Ihre Kräfte helfen einander.',
    test: 'Kräfte mit gleicher Richtung auf derselben Wirkungslinie werden addiert: F_r = F₁ + F₂.',
  }),
  a2: (p) => ({
    schritte: wagenSchritte([{ F: p.F1, dir: 1 }, { F: p.F2, dir: -1 }], `F_r = ${p.F1 - p.F2} N`, `Die Resultierende reicht vom Anfang bis zur letzten Spitze. Übrig bleibt nur der Unterschied: ${p.F1 - p.F2} N nach rechts.`),
    lesen: LES_PLAN,
    alltag: 'Beim Seilziehen ziehen zwei Gruppen gegeneinander. Das Seil bewegt sich zur stärkeren Gruppe. Entscheidend ist nur der Unterschied.',
    falle: 'Die Beträge addieren, obwohl die Kräfte gegeneinander wirken.',
    test: 'Entgegengesetzte Kräfte auf einer Linie: F_r = F₁ − F₂. Die grössere Kraft bestimmt die Richtung.',
  }),
  a3: (p) => ({
    schritte: wagenSchritte([{ F: p.F1, dir: 1 }, { F: p.F2, dir: 1 }, { F: p.F3, dir: -1 }], `F_r = ${p.F1 + p.F2 - p.F3} N`, `Die Resultierende reicht vom Anfang bis zur letzten Spitze: ${p.F1} + ${p.F2} − ${p.F3} = ${p.F1 + p.F2 - p.F3} N.`),
    lesen: LES_PLAN,
    alltag: 'Zwei Kinder ziehen einen Schlitten. Der Schnee bremst. Vorwärts bringt nur, was nach dem Bremsen übrig bleibt.',
    falle: 'Die Bremskraft vergessen oder addieren statt abziehen.',
    test: 'Richtung festlegen: nach rechts plus, nach links minus. Dann alle Kräfte mit Vorzeichen addieren.',
  }),
  a4: (p) => ({
    schritte: wagenSchritte([{ F: p.F1, dir: 1 }, { F: p.F2, dir: 1 }, { F: p.F1 + p.F2, dir: -1 }], 'F_r = 0', `Der letzte Pfeil endet genau am Anfang. Der Kräfteplan schliesst sich. Die fehlende Kraft ist ${p.F1 + p.F2} N nach links.`),
    lesen: LES_PLAN,
    alltag: 'Seilziehen mit Unentschieden: Beide Seiten ziehen gleich stark. Das Seil bewegt sich nicht.',
    test: 'Gleichgewicht bedeutet F_r = 0. Der Kräfteplan ist geschlossen. Die fehlende Kraft ist so gross wie die Resultierende der anderen, aber entgegengesetzt.',
  }),
  a5: (p) => ({
    schritte: rechtSchritte(p),
    lesen: LES_RECHT,
    alltag: 'Ein Boot fährt quer über einen Fluss. Der Motor schiebt geradeaus, die Strömung treibt zur Seite. Das Boot fährt schräg.',
    falle: 'Die Beträge addieren. Das gilt nur auf derselben Wirkungslinie.',
    test: 'Kräfte im rechten Winkel: F_r = √(F₁² + F₂²), tan α = F₂ : F₁.',
  }),
  a6: (p) => ({
    schritte: planSchritte(() => B.spannzylinder(p), [{ F: p.F1, a: 180, lab: 'F_1' }, { F: p.F2, a: 0, lab: 'F_2' }], `F_r = ${p.F1 - p.F2} N`, 200, [
      'Der Kolben drückt mit F₁. Die Rückholfeder drückt mit F₂ dagegen.',
      `Zeichne F₁ im Massstab M_k = ${p.Mk} N/mm: ${fmt(p.F1 / p.Mk)} mm lang.`,
      `Hänge F₂ an die Spitze von F₁: ${fmt(p.F2 / p.Mk)} mm, in die Gegenrichtung.`,
      `Die Resultierende geht von A nach E: ${p.F1 - p.F2} N. Im Plan ${fmt((p.F1 - p.F2) / p.Mk)} mm lang.`,
    ]),
    lesen: [...LES_WINKEL, 'M_k: Kräftemassstab in N pro mm Pfeillänge.'],
    alltag: 'Ein Kugelschreiber mit Feder: Du drückst die Mine heraus, die Feder drückt zurück.',
    falle: 'Die Federkraft addieren. Sie wirkt gegen die Kolbenkraft.',
    test: 'Pfeillänge l = F : M_k. Die Resultierende im Plan messen und mit M_k zurückrechnen: F_r = l · M_k.',
  }),
  a7: (p) => ({
    schritte: [
      { cap: 'Am Mast ziehen zwei Leitungen in verschiedene Richtungen.', bild: () => B.mast(p) },
      { cap: 'Hänge die beiden Seilkräfte im Kräfteplan aneinander oder zerlege jede in waagrechte und senkrechte Teile.', bild: () => B.mast(p) },
      { cap: 'Die Resultierende zeigt, wohin der Mast gezogen wird. Diese Kraft muss das Fundament aufnehmen.', bild: () => B.mast(p, { res: true }) },
    ],
    alltag: 'Eine Wäscheleine an einem Pfosten: Zieht sie nach zwei Seiten, wird der Pfosten schräg gezogen.',
  }),
  a8: (p) => ({
    schritte: planSchritte(() => B.seilrolle(p), [{ F: p.FG, a: -90, lab: 'F_G' }, { F: p.FG, a: 90 + p.al, lab: 'F' }], `F_r = ${fmt(2 * p.FG * Math.cos(rad((180 - p.al) / 2)))} N`, 300, [
      'Über die Rolle läuft ein Seil. Beide Seilenden ziehen gleich stark: F = F_G.',
      'Zeichne zuerst F_G nach unten.',
      `Hänge die Seilkraft F an. Sie zeigt schräg, ${p.al}° gegen die Senkrechte.`,
      'Die Resultierende ist die Kraft auf die Achse der Rolle. Sie liegt genau in der Mitte zwischen den Seilen.',
    ]),
    lesen: LES_WINKEL,
    alltag: 'Eine Wäscheleine über einer Rolle: Je enger die beiden Seilteile, desto stärker zieht es an der Rolle.',
    falle: 'Die Achskraft gleich F_G setzen. Bei zwei Seilen ist sie fast doppelt so gross.',
    test: 'Zwei gleiche Kräfte unter dem Winkel γ: F_r = 2 · F · cos(γ : 2).',
  }),
  a10: (p) => ({
    schritte: planSchritte(() => B.zweiPersonen(p), [{ F: p.F1, a: p.g2 / 2, lab: 'F_1' }, { F: p.F2, a: -p.g2 / 2, lab: 'F_2' }], `F_r = ${fmt(Math.sqrt(p.F1 ** 2 + p.F2 ** 2 + 2 * p.F1 * p.F2 * Math.cos(rad(p.g2))))} N`, 280, [
      `Zwei Personen ziehen an einer Kiste. Zwischen den Seilen liegen ${p.g2}°.`,
      'Zeichne F₁ massstäblich und in der richtigen Richtung.',
      'Hänge F₂ an die Spitze von F₁. Richtung beibehalten.',
      'Die Resultierende geht vom Anfang A bis zur Spitze E. In diese Richtung bewegt sich die Kiste.',
    ]),
    lesen: LES_WINKEL,
    alltag: 'Zwei Hunde an der Leine ziehen in leicht verschiedene Richtungen. Du spürst einen Zug in die Mitte.',
    falle: 'F₁ + F₂ rechnen. Unter einem Winkel ist die Resultierende kleiner als die Summe.',
    test: 'Kräfte unter Winkel: im Kräfteplan aneinanderhängen oder mit Komponenten rechnen. F_r liegt zwischen |F₁ − F₂| und F₁ + F₂.',
  }),
  a12: (p) => ({
    schritte: rechtSchritte(p, false, `Die Seiten verhalten sich wie 3 : 4. Dann ist die Diagonale 5 Teile lang: F_r = ${fmt(Math.hypot(p.F1, p.F2))} N.`),
    lesen: LES_RECHT,
    alltag: 'Handwerker legen mit 3 m und 4 m einen rechten Winkel ab: Die Diagonale muss 5 m sein.',
    test: 'Merke das Dreieck 3-4-5 (und Vielfache wie 6-8-10). Damit geht Pythagoras im Kopf.',
  }),
  a13: (p) => ({
    schritte: rechtSchritte(p, false, `Tom hat F₁ + F₂ gerechnet. Richtig ist die Diagonale: √(F₁² + F₂²) = ${fmt(Math.hypot(p.F1, p.F2))} N.`),
    lesen: LES_RECHT,
    alltag: 'Quer über einen Platz ist der Weg kürzer als zuerst geradeaus und dann rechts herum.',
    falle: 'Rechtwinklige Kräfte einfach addieren.',
    test: 'Addieren nur auf derselben Wirkungslinie. Rechtwinklig: Pythagoras.',
  }),
  a14: (p) => ({
    schritte: planSchritte(() => B.zweiPersonen({ F1: p.F, F2: p.F, g2: 120 }), [{ F: p.F, a: 60, lab: 'F_1' }, { F: p.F, a: -60, lab: 'F_2' }], `F_r = ${p.F} N`, 280, [
      'Zwei gleich starke Kräfte, 120° auseinander.',
      'Zeichne F₁ unter 60° nach oben.',
      'Hänge F₂ unter 60° nach unten an. Es entsteht ein gleichseitiges Dreieck.',
      `Alle Seiten sind gleich lang. Die Resultierende ist so gross wie eine Kraft: ${p.F} N.`,
    ]),
    lesen: LES_WINKEL,
    alltag: 'Drei gleich starke Personen ziehen an einem Ring, je 120° auseinander. Der Ring bleibt stehen.',
    test: 'Zwei gleiche Kräfte bei 120°: F_r = F. Bei 90°: F_r = 1,41 · F. Bei 60°: F_r = 1,73 · F.',
  }),
  a15: (p) => ({
    schritte: rechtSchritte(p, true, 'Umgekehrt: F_r und F₁ sind bekannt. Dann F₂ = √(F_r² − F₁²).'),
    lesen: LES_RECHT,
    alltag: 'Du kennst die Länge einer Leiter und den Abstand zur Wand. Die Höhe folgt mit Pythagoras.',
    falle: 'F_r − F₁ rechnen. Auch umgekehrt gilt Pythagoras.',
    test: 'Pythagoras umgestellt: F₂ = √(F_r² − F₁²).',
  }),
  a17: (p) => ({
    schritte: [
      { cap: `Gegeben: F₁ = ${p.Mk * p.l1} N soll ${p.l1} mm lang werden.`, bild: () => kraefteplan([{ F: p.Mk * p.l1, a: 0, lab: 'F_1' }, { F: p.Mk * p.l2, a: 90, lab: 'F_2' }], { R: 'F_r', n: 1 }) },
      { cap: `Massstab: M_k = F₁ : l₁ = ${p.Mk * p.l1} N : ${p.l1} mm = ${p.Mk} N/mm.`, bild: () => kraefteplan([{ F: p.Mk * p.l1, a: 0, lab: 'F_1' }, { F: p.Mk * p.l2, a: 90, lab: 'F_2' }], { R: 'F_r', n: 1, Mk: p.Mk }) },
      { cap: `Gleicher Massstab für F₂: l₂ = ${p.Mk * p.l2} N : ${p.Mk} N/mm = ${p.l2} mm.`, bild: () => kraefteplan([{ F: p.Mk * p.l1, a: 0, lab: 'F_1' }, { F: p.Mk * p.l2, a: 90, lab: 'F_2' }], { R: 'F_r', n: 2, Mk: p.Mk }) },
      { cap: 'Jetzt kann man F_r messen und mit M_k zurückrechnen.', bild: () => kraefteplan([{ F: p.Mk * p.l1, a: 0, lab: 'F_1' }, { F: p.Mk * p.l2, a: 90, lab: 'F_2' }], { R: 'F_r', Mk: p.Mk }) },
    ],
    lesen: [...LES_WINKEL, `M_k: Kräftemassstab. ${l('Pfeillänge')} = Kraft : M_k.`],
    alltag: 'Wie bei einer Landkarte: 1 cm auf der Karte sind 1 km in echt. Hier sind 1 mm Pfeil M_k Newton.',
    falle: 'M_k = Länge : Kraft rechnen. Richtig: Kraft : Länge (N pro mm).',
    test: 'M_k = F : l in N/mm. Pfeillänge l = F : M_k. Gleicher Massstab für alle Pfeile im Plan.',
  }),
};
