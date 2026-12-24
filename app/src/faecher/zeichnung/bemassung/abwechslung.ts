// Abwechslung Runde 2 (22.12.2026): Teil aus dem Text skizzieren und bemassen, Masstabelle einer Teilefamilie, Allgemeintoleranz, Masse vom Telefon.
// Allgemeintoleranz Klasse m: TB S. 112 (Seitenbild geprüft; NA 2.9 gleich). Regeln: NA 2.5 (jedes Mass nur einmal, Hilfsmass in Klammern).
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { mm } from '../passungen/aufgaben';
import { drehteil, lochreihe, platteBohrung } from './bilder-abwechslung';

const o5 = (n = 1) => [...Array(n)].map(() => mische(5));
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const f1 = (x: number) => x.toFixed(1).replace('.', ',');
const stk = (k: string, unit: string, v: number) => ({ k, unit, v, exakt: true, d: 0 });

// ---------- bm36: Lagerbolzen aus dem Text (nur Text) ----------
type P36 = { d: number[]; l: number[]; fl: number; o: number[][] };
const F36: [number[], number[]][] = [[[30, 20, 16], [12, 40, 18]], [[36, 25, 20], [10, 45, 25]], [[40, 32, 25, 20], [12, 20, 38, 22]], [[28, 20, 15, 12], [8, 15, 32, 16]]];
const a36 = task<P36>({
  id: 'bm36', karte: 'arten', stufe: 2, familie: 'kette', title: 'Lagerbolzen aus dem Text skizzieren und bemassen',
  gen: erst<P36>({ d: F36[0][0], l: F36[0][1], fl: 0, o: [[2, 0, 1, 3, 4]] }, () => { const [d, l] = pick(F36); return { d, l, fl: pick([0, 1]), o: o5() }; }),
  text: (p) => `Ein Lagerbolzen ist ein Drehteil. Von links nach rechts:<br>${p.d.map((d, i) => `${i ? 'dann' : 'zuerst der Kopf,'} ⌀${d}, ${p.l[i]} mm lang`).join('<br>')}<br>${p.fl ? 'An beiden Enden' : 'Nur am rechten Ende'} ist eine Fase 1×45°. Der Bolzen hat keine Bohrung.<br><b>Mach zuerst eine Skizze:</b> Vorderansicht, Achse waagrecht. Bemasse sie vollständig. Dann beantworte die Fragen.`,
  asks: (p) => {
    const n = p.d.length;
    return [
      stk('a) Wie viele ⌀-Masse braucht der Bolzen?', 'Masse', n),
      stk('b) Wie viele Längenmasse braucht er (ohne Fase, ohne Hilfsmass)?', 'Masse', n),
      stk('c) Gesamtlänge', 'mm', p.l.reduce((a, b) => a + b, 0)),
      stk('d) Wie viele senkrechte breite Volllinien hat die Vorderansicht?', 'Linien', n + 1 + 1 + p.fl),
      wahl(`e) Du bemasst die Gesamtlänge und alle Teillängen ausser der ${p.l[1]} mm. Jemand will die ${p.l[1]} mm trotzdem lesen können. Was machst du?`, p.o[0], `Als Hilfsmass eintragen: (${p.l[1]})`, [
        [`Als gewöhnliches Mass eintragen: ${p.l[1]}`, 'Dann ist die Masskette geschlossen. Die Toleranzen widersprechen sich.'],
        [`Als Prüfmass eintragen: ${p.l[1]} im Rahmen`, 'Ein Prüfmass wird bei der Abnahme besonders kontrolliert. Hier geht es nur um eine Information.'],
        [`Unterstrichen eintragen: ${p.l[1]}`, 'Ein unterstrichenes Mass ist nicht massstäblich gezeichnet. Das ist hier nicht so.'],
      ]),
    ];
  },
  fehler: (p) => { const n = p.d.length; return [
    { ask: 1, v: n + 1, msg: 'Gesamtlänge und alle Teillängen zusammen sind eines zu viel. Eine Länge ergibt sich.' },
    { ask: 1, v: n - 1, msg: 'So fehlt eine Länge. Zähle auch die Gesamtlänge mit.' },
    { ask: 3, v: n + 1, msg: 'Die Fase hat auch eine Kante. Sie gibt pro Ende eine Linie mehr.' },
    { ask: 3, v: n - 1, msg: 'Das sind nur die Absätze. Die zwei Stirnseiten und die Fase gehören dazu.' },
  ]; },
  tipps: () => [
    'Zeichne die Mittellinie zuerst. Dann einen Block nach dem anderen, oben und unten gleich.',
    'An jedem Absatz geht eine breite Volllinie über den ganzen grösseren ⌀. Eine Fase gibt auch eine Kante.',
    'Längen: Zu jeder Stufe gehört eine Angabe. Nimmst du die Gesamtlänge, fällt eine Teillänge weg.',
  ],
  loesung: (p) => {
    const n = p.d.length;
    return [
      'Formel ohne Zahlen: Anzahl Kanten = 2 Stirnseiten + Absätze + Fasen',
      `a) Jede Stufe hat ihren ⌀: <b>${n} ⌀-Masse</b>.`,
      `b) ${n} Stufen brauchen <b>${n} Längenmasse</b>. Zum Beispiel Gesamtlänge und ${n - 1} Teillängen.`,
      `c) ${eq(`${p.l.join(' + ')} = <b>${p.l.reduce((a, b) => a + b, 0)} mm</b>`)}`,
      `d) ${eq(`2 + ${n - 1} + ${1 + p.fl} = <b>${n + 2 + p.fl} Linien</b>`)}`,
      `e) <b>(${p.l[1]})</b>: Ein Mass in Klammern ist ein Hilfsmass. Es informiert nur und wird nicht geprüft.`,
      'Drehteile brauchen nur eine Ansicht: Das Zeichen ⌀ sagt schon, dass es rund ist.',
    ];
  },
  loesungsbild: (p) => { const n = p.d.length; return drehteil({
    stufen: p.d.map((d, i) => ({ d, l: p.l[i] })), faseR: 1, faseL: p.fl, fase: p.fl ? '2× 1×45°' : '1×45°', titel: 'Lagerbolzen bemasst, Kanten nummeriert', zaehlen: true,
    masse: [...p.l.map((l, i) => ({ i, j: i + 1, t: i === 1 ? `(${l})` : String(l), zeile: 0 })), { i: 0, j: n, t: String(p.l.reduce((a, b) => a + b, 0)), zeile: 1 }],
  }).s; },
});

// ---------- bm37: Masstabelle einer Teilefamilie (Tabelle) ----------
type P37 = { z: [number, number, number][]; f: number; o: number[][] }; // [a, t, n] je Grösse
const a37 = task<P37>({
  id: 'bm37', karte: 'pruefen', stufe: 2, familie: 'fehler', title: 'Teilefamilie: Lücken und ein Fehler in der Masstabelle',
  gen: erst<P37>({ z: [[15, 20, 5], [15, 22, 6], [20, 25, 7], [12, 30, 4]], f: -10, o: [[1, 0, 2, 3, 4]] }, () => {
    const g = (): [number, number, number] => [pick([10, 12, 15, 18, 20, 25]), pick([20, 22, 25, 28, 30, 35, 40]), pick([3, 4, 5, 6, 7, 8])];
    return { z: [g(), g(), g(), g()], f: pick([-10, 10, -6, 8]), o: o5() };
  }),
  text: (p) => {
    const Lx = p.z.map(([a, t, n]) => 2 * a + (n - 1) * t), z = p.z.map(([a, t, n]) => [String(a), String(t), String(n)]);
    return `Eine Halteschiene gibt es in vier Grössen. Die Zeichnung zeigt ein Teil mit Buchstaben, die Masse stehen in der Tabelle. In der Schiene sind n Bohrungen in einer Reihe. Der Abstand von Bohrung zu Bohrung ist t. Der Randabstand a ist links und rechts gleich. L ist die ganze Länge.${tab(['Grösse', 'a', 't', 'n', 'L'], [
      ['A', z[0][0], z[0][1], z[0][2], String(Lx[0])], ['B', '?', z[1][1], z[1][2], String(Lx[1])], ['C', z[2][0], z[2][1], '?', String(Lx[2])], ['D', z[3][0], z[3][1], z[3][2], String(Lx[3] + p.f)]])}<b>Skizziere die Schiene</b> mit a, t und L. In Zeile D ist L falsch. Alle anderen Angaben stimmen.`;
  },
  asks: (p) => { const [, b, c, d] = p.z; return [
    stk('a) Fehlendes a bei Grösse B', 'mm', b[0]),
    stk('b) Fehlende Anzahl n bei Grösse C', 'Bohrungen', c[2]),
    stk('c) Richtige Länge L bei Grösse D', 'mm', 2 * d[0] + (d[2] - 1) * d[1]),
    wahl('d) In der Zeichnung stehen L, a (links) und (n − 1) × t. Muss rechts nochmals a stehen?', p.o[0], 'Nein, es ergibt sich aus den anderen', [
      ['Ja, sonst fehlt ein Mass für die Fertigung', 'L, a links und die Teilung legen alles fest. Das rechte a wäre überzählig.'],
      ['Ja, sonst ist die Reihe nicht symmetrisch', 'Die Masse sind so gewählt, dass rechts gleich viel übrig bleibt. Ein weiteres Mass schliesst nur die Kette.'],
      ['Nein, Randabstände bemasst man grundsätzlich nie', 'Doch: Mindestens ein Randabstand ist nötig. Sonst weiss man nicht, wo die Reihe beginnt.'],
    ]),
  ]; },
  fehler: (p) => { const [, b, c, d] = p.z, Lb = 2 * b[0] + (b[2] - 1) * b[1]; return [
    { ask: 0, v: Lb - (b[2] - 1) * b[1], msg: 'Das sind beide Randabstände zusammen. Teile noch durch 2.' },
    { ask: 0, v: (Lb - b[2] * b[1]) / 2, msg: 'Zwischen n Bohrungen liegen nur n − 1 Abstände.' },
    { ask: 1, v: c[2] - 1, msg: 'Das ist die Anzahl Abstände. Es gibt eine Bohrung mehr.' },
    { ask: 2, v: 2 * d[0] + d[2] * d[1], msg: 'Zwischen n Bohrungen liegen nur n − 1 Abstände.' },
    { ask: 2, v: d[0] + (d[2] - 1) * d[1], msg: 'Der Randabstand a kommt zweimal vor.' },
  ].filter((e) => e.v > 0); },
  tipps: () => ['Zeichne vier Bohrungen und zähle die Zwischenräume.', 'n Bohrungen haben n − 1 Abstände. Dazu kommen zwei Randabstände.', 'Stelle die Formel für L auf und prüfe sie an der Zeile A.'],
  loesung: (p) => { const [, b, c, d] = p.z, Lq = (q: number[]) => 2 * q[0] + (q[2] - 1) * q[1]; return [
    'Formel ohne Zahlen: L = 2 · a + (n − 1) · t',
    `a) ${eq(`a = (${Lq(b)} mm − ${b[2] - 1} · ${b[1]} mm) : 2 = <b>${b[0]} mm</b>`)}`,
    `b) ${eq(`(${Lq(c)} mm − 2 · ${c[0]} mm) : ${c[1]} mm = ${c[2] - 1} Abstände`)}, also <b>${c[2]} Bohrungen</b>.`,
    `c) ${eq(`L = 2 · ${d[0]} mm + ${d[2] - 1} · ${d[1]} mm = <b>${Lq(d)} mm</b>`)}`,
    'd) <b>Nein.</b> Das rechte a ergibt sich. Eine geschlossene Masskette ist nicht erlaubt.',
  ]; },
  loesungsbild: (p) => { const [a, t, n] = p.z[3]; return lochreihe({ a, t, n, a1: String(a), tt: `${n - 1} × ${t} (= ${(n - 1) * t})`, L: String(2 * a + (n - 1) * t) }); },
});

// ---------- bm38: Unbemasster Rest mit Allgemeintoleranz (nur Text, Tabellenbuch) ----------
type P38 = { L: number; a: number; b: number; o: number[][] };
/** Grenzabmasse Klasse m in mm, TB S. 112. */
export const tolM = (n: number) => (n <= 6 ? 0.1 : n <= 30 ? 0.2 : n <= 120 ? 0.3 : n <= 400 ? 0.5 : 0.8);
const F38: [number, number, number][] = [[100, 25, 40], [150, 30, 50], [90, 20, 35], [180, 45, 60], [120, 28, 52]];
const a38 = task<P38>({
  id: 'bm38', karte: 'rechnen', stufe: 3, familie: 'waswaere', title: 'Der Rest ohne Mass: Wie genau wird er?',
  gen: erst<P38>({ L: 100, a: 25, b: 40, o: [[1, 2, 0, 3, 4]] }, () => { const [L, a, b] = pick(F38); return { L, a, b, o: o5() }; }),
  text: (p) => `Eine Welle hat drei Stufen: links ein Zapfen, in der Mitte ein dicker Bund, rechts ein zweiter Zapfen. Bemasst sind nur die ganze Länge L = ${p.L} mm, der linke Zapfen a = ${p.a} mm und der rechte Zapfen b = ${p.b} mm. Die Breite c des Bundes steht nicht in der Zeichnung.<br>Im Schriftfeld steht: Allgemeintoleranz Klasse m (mittel). <b>Mach zuerst eine Skizze.</b><br>Die Grenzabmasse stehen nicht hier. Hol sie im Tabellenbuch, Stichwort «Allgemeintoleranzen, Längenmasse».`,
  asks: (p) => {
    const T = tolM(p.L) + tolM(p.a) + tolM(p.b), c = p.L - p.a - p.b;
    return [
      { ...mm('a) Grenzabmass für L: ±', tolM(p.L), 1), exakt: true },
      { ...mm('b) Grenzabmass für a: ±', tolM(p.a), 1), exakt: true },
      mm('c) grösste mögliche Breite c des Bundes', c + T, 1),
      mm('d) kleinste mögliche Breite c des Bundes', c - T, 1),
      wahl('e) Die Breite c ist für die Funktion wichtig. Wie bemasst du besser?', p.o[0], 'c direkt bemassen, dafür a oder b weglassen', [
        ['c zusätzlich bemassen, dazu L, a und b behalten', 'Dann ist die Masskette geschlossen und überbestimmt.'],
        ['c nur als Hilfsmass eintragen, L, a und b behalten', 'Ein Hilfsmass hat keine Toleranz. Der Bund wird dadurch nicht genauer.'],
        ['c weglassen, dafür L ohne Allgemeintoleranz lassen', 'Jedes Mass braucht eine Toleranz. Und c bliebe weiter ungenau.'],
      ]),
    ];
  },
  fehler: (p) => { const c = p.L - p.a - p.b; return [
    { ask: 2, v: c + tolM(p.L) - tolM(p.a) - tolM(p.b), msg: 'Für den grössten Rest müssen a und b am kleinsten sein. Alle drei Abweichungen zählen zusammen.' },
    { ask: 2, v: c + tolM(c), msg: `±${fmt(tolM(c))} mm würde gelten, wenn c bemasst wäre. Hier ergibt sich c aus drei Massen.` },
    { ask: 3, v: c - tolM(c), msg: `±${fmt(tolM(c))} mm würde gelten, wenn c bemasst wäre. Hier ergibt sich c aus drei Massen.` },
  ].filter((e) => e.v !== c); },
  tipps: () => ['Zuerst c ohne Toleranz: L minus a minus b.', 'Suche für jedes Mass den Nennmassbereich in der Zeile m. Die Endwerte gehören noch dazu (über … bis).', 'Grösstes c: L gross, a und b klein. Alle drei Abmasse addieren sich.'],
  loesung: (p) => { const c = p.L - p.a - p.b, tl = tolM(p.L), ta = tolM(p.a), tb = tolM(p.b); return [
    'Formel ohne Zahlen: c<sub>max</sub> = L<sub>max</sub> − a<sub>min</sub> − b<sub>min</sub>',
    `a) ${p.L} mm: <b>±${fmt(tl)} mm</b>. b) ${p.a} mm: <b>±${fmt(ta)} mm</b>. Dazu b = ${p.b} mm: ±${fmt(tb)} mm.`,
    `c) ${eq(`${f1(p.L + tl)} − ${f1(p.a - ta)} − ${f1(p.b - tb)} = <b>${f1(c + tl + ta + tb)} mm</b>`)}`,
    `d) ${eq(`${f1(p.L - tl)} − ${f1(p.a + ta)} − ${f1(p.b + tb)} = <b>${f1(c - tl - ta - tb)} mm</b>`)}`,
    `Der Rest hat also ${c} ±${fmt(tl + ta + tb)} mm. Direkt bemasst wären es nur ±${fmt(tolM(c))} mm.`,
    'e) Das wichtige Mass <b>direkt</b> eintragen und ein unwichtiges weglassen.',
  ]; },
  loesungsbild: (p) => bundWelle(p),
});
const bundWelle = (p: P38) => {
  const c = p.L - p.a - p.b;
  const h = p.L * 0.3;
  return drehteil({ stufen: [{ d: h * 0.6, l: p.a }, { d: h, l: c }, { d: h * 0.6, l: p.b }], titel: 'Welle mit Bund, Rest c', ohneD: true,
    masse: [{ i: 0, j: 1, t: `a = ${p.a}`, zeile: 0 }, { i: 1, j: 2, t: 'c = ?', zeile: 0 }, { i: 2, j: 3, t: `b = ${p.b}`, zeile: 0 }, { i: 0, j: 3, t: `L = ${p.L}`, zeile: 1 }] }).s;
};

// ---------- bm39: Masse vom Telefon (nur Text) ----------
type P39 = { b: number; h: number; x: number; y: number; d: number; e: number; t: number; o: number[][] };
const a39 = task<P39>({
  id: 'bm39', karte: 'pruefen', stufe: 2, familie: 'fehler', title: 'Masse vom Telefon: Was fehlt, was ist zu viel?',
  gen: erst<P39>({ b: 120, h: 80, x: 35, y: 30, d: 20, e: 5, t: 8, o: [[2, 0, 1, 3, 4], [1, 2, 0, 3, 4]] }, () => {
    const [b, h] = pick([[120, 80], [100, 60], [140, 90], [160, 100]]);
    return { b, h, x: pick([30, 35, 40, 45]), y: pick([20, 25, 30]), d: pick([12, 16, 20]), e: pick([-5, 5, 10]), t: pick([6, 8, 10]), o: o5(2) };
  }),
  text: (p) => `Ein Kollege gibt am Telefon ein Teil durch: «Rechteckige Platte, ${p.b} breit, ${p.h} hoch, ${p.t} dick. Eine durchgehende Bohrung ⌀${p.d}. Bohrungsmitte ${p.x} mm von der linken Kante und ${p.b - p.x + p.e} mm von der rechten Kante.» Mehr sagt er nicht.<br><b>Skizziere die Platte mit diesen Angaben.</b> Du merkst: Etwas geht nicht auf, und etwas fehlt.`,
  asks: (p) => [
    stk('a) Um wie viel mm widersprechen sich die Angaben zur Breite?', 'mm', Math.abs(p.e)),
    stk(`b) Das Mass ${p.x} mm von links stimmt sicher. Wie weit ist die Mitte von der rechten Kante weg?`, 'mm', p.b - p.x),
    wahl('c) Welche Angabe fehlt, damit man das Teil fertigen kann?', p.o[0], 'Der Abstand der Bohrungsmitte von unten', [
      ['Der Abstand der Bohrungsmitte von links', 'Doch, der ist gegeben. Es fehlt die andere Richtung.'],
      ['Der Radius der Bohrung in der Platte', 'Der ⌀ ist gegeben. Der Radius ist die Hälfte davon.'],
      ['Die Tiefe der Bohrung in der Platte', 'Die Bohrung ist durchgehend. Ihre Tiefe ist die Plattendicke.'],
    ]),
    wahl('d) Wie bemasst du die Lage der Bohrung in der Breite richtig?', p.o[1], 'Nur von einer der beiden Kanten aus', [
      ['Von beiden Kanten aus, das ist genauer', 'Zusammen mit der ganzen Breite ist die Kette geschlossen. Genau das führte zum Widerspruch.'],
      ['Vom Rand der Bohrung bis zur Kante', 'Die Lage einer Bohrung bemasst man immer zur Mitte.'],
      ['Nur von der Mitte der Platte aus', 'Möglich nur bei einem symmetrischen Teil. Hier sind die Kanten der Bezug.'],
    ]),
    stk('e) Wie viele Masse stehen auf der richtigen Zeichnung (Dicke mitgezählt)?', 'Masse', 6),
  ],
  fehler: (p) => [
    { ask: 1, v: p.b - p.x + p.e, msg: 'Das ist die falsche Angabe vom Telefon. Rechne ganze Breite minus linkes Mass.' },
    { ask: 1, v: p.b - p.x - p.d / 2, msg: 'Gemessen wird bis zur Mitte der Bohrung, nicht bis zum Rand.' },
    { ask: 4, v: 5, msg: 'Zähle die fehlende Höhenlage der Bohrung mit.' },
    { ask: 4, v: 7, msg: 'Ein Mass ist zu viel. Die Bohrung wird in der Breite nur einmal bemasst.' },
  ],
  tipps: () => ['Schreibe in der Skizze links und rechts der Bohrung die Masse an. Zähle sie zusammen.', 'Eine Bohrungsmitte braucht zwei Masse: eines waagrecht, eines senkrecht.', 'Zähle: drei Masse für die Platte, ein ⌀, zwei für die Lage.'],
  loesung: (p) => [
    'Formel ohne Zahlen: Abstand rechts = ganze Breite − Abstand links',
    `a) ${eq(`${p.x} mm + ${p.b - p.x + p.e} mm = ${p.b + p.e} mm`)}, die Platte ist aber ${p.b} mm breit. Widerspruch: <b>${Math.abs(p.e)} mm</b>.`,
    `b) ${eq(`${p.b} mm − ${p.x} mm = <b>${p.b - p.x} mm</b>`)}`,
    'c) Es fehlt die Höhenlage: <b>Abstand der Mitte von unten</b> (oder von oben). Nachfragen, nicht raten.',
    'd) <b>Von einer Kante aus.</b> Jedes Mass kommt nur einmal vor.',
    `e) Breite, Höhe, Dicke, ⌀ und zwei Lagemasse: <b>6 Masse</b>. Im Bild ist die Höhenlage mit ${p.y} mm angenommen.`,
  ],
  loesungsbild: (p) => platteBohrung(p),
});

export const ABWECHSLUNG: Task[] = [a36, a37, a38, a39];
