// Abwechslung Runde 2 (22.12.2026): Rauheit zur Toleranzklasse aus dem Tabellenbuch, zwei Profile, Bolzen aus dem Text, Prüftabelle mit max-Regel.
// Werte: «Empfohlene Zuordnung von Rauheitswerten zu ISO-Toleranzgraden» und «Erreichbare Rauheit» TB S. 102 (Seitenbild geprüft). Regeln: NA 2.8.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { fuehrungsbolzen, zweiProfile } from './bilder-abwechslung';

const o5 = (n = 1) => [...Array(n)].map(() => mische(5));
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const fx = (x: number, d: number) => x.toFixed(d).replace('.', ',');
const stk = (k: string, v: number) => ({ k, unit: 'Teile', v, exakt: true, d: 0 });
const mue = (k: string, v: number) => ({ k, unit: 'µm', v, exakt: true, d: Number.isInteger(v) ? 0 : 1 });

// ---------- ob35: Rauheit passend zur Passung (nur Text, Tabellenbuch) ----------
type P35 = { i: number; o: number[][] };
/** [⌀, Bohrung, Welle, Bereich, Rz Bohrung, Ra Bohrung, Rz Welle, Ra Welle], TB S. 102. */
const F35: [number, string, string, string, number, number, number, number][] = [
  [35, 'H7', 'k6', '18 … 80', 10, 1.6, 6.3, 0.8], [12, 'H7', 'g6', '10 … 18', 6.3, 0.8, 4, 0.8], [16, 'H8', 'f7', '10 … 18', 10, 1.6, 6.3, 0.8],
  [80, 'H7', 'r6', '18 … 80', 10, 1.6, 6.3, 0.8], [18, 'H7', 'h6', '10 … 18', 6.3, 0.8, 4, 0.8], [60, 'H8', 'h6', '18 … 80', 16, 3.2, 6.3, 0.8],
];
const a35 = task<P35>({
  id: 'ob35', karte: 'regeln', stufe: 2, familie: 'kette', title: 'Welche Rauheit passt zur Passung?',
  gen: erst<P35>({ i: 0, o: [[2, 1, 0, 3, 4]] }, () => ({ i: pick([0, 1, 2, 3, 4, 5]), o: o5() })),
  text: (p) => { const [N, B, W] = F35[p.i]; return `Auf der Zeichnung steht die Passung ⌀${N} ${B}/${W}. Bei den Oberflächen ist noch nichts eingetragen. Eine enge Toleranz auf einer groben Fläche hat keinen Sinn.<br>Such die empfohlenen Höchstwerte im Tabellenbuch, Stichwort «Rauheit von Oberflächen», Tabelle mit den ISO-Toleranzgraden.`; },
  asks: (p) => { const [, B, W, , a, b, c, d] = F35[p.i]; return [
    mue(`a) Bohrung ${B}: empfohlenes Rz`, a), mue(`b) Bohrung ${B}: empfohlenes Ra`, b),
    mue(`c) Welle ${W}: empfohlenes Rz`, c), mue(`d) Welle ${W}: empfohlenes Ra`, d),
    wahl('e) Welches Verfahren erreicht das Ra der Welle bei üblicher Fertigung? (gleiche Seite)', p.o[0], 'Rund-Längsschleifen', [
      ['Plandrehen', 'Üblich sind dort Ra 1,6 bis 12,5 µm. Nur bei genauer Fertigung geht es feiner.'],
      ['Fräsen', 'Üblich sind dort Ra 1,6 bis 12,5 µm. Und eine runde Welle fräst man nicht rundum.'],
      ['Senken', 'Üblich sind dort Ra 1,6 bis 6,3 µm. Senken macht ausserdem Bohrungen, keine Wellen.'],
    ]),
  ]; },
  fehler: (p) => { const [, , , , a, b, c, d] = F35[p.i]; return [
    { ask: 0, v: b, msg: 'Das ist Ra. Rz steht in der linken Spalte des Toleranzgrads.' },
    { ask: 0, v: c, msg: 'Das ist die Spalte der Welle. Der Grad ist die Zahl hinter dem Buchstaben.' },
    { ask: 1, v: a, msg: 'Das ist Rz. Ra steht in der rechten Spalte des Toleranzgrads.' },
    { ask: 2, v: d, msg: 'Das ist Ra. Rz steht in der linken Spalte des Toleranzgrads.' },
    { ask: 3, v: c, msg: 'Das ist Rz. Ra steht in der rechten Spalte des Toleranzgrads.' },
  ].filter((e) => e.v !== [a, b, c, d][e.ask]); },
  tipps: (p) => { const [N, B, W, z] = F35[p.i]; return [
    'Der Toleranzgrad ist die Zahl der Toleranzklasse. H7 hat den Grad 7.',
    `Bohrung: Grad ${B.slice(1)}. Welle: Grad ${W.slice(1)}. ⌀${N} liegt im Bereich ${z} mm.`,
    'Einige Felder der Tabelle gelten für mehrere Zeilen. Folge der Linie um das Feld.',
  ]; },
  loesung: (p) => { const [N, B, W, z, a, b, c, d] = F35[p.i]; return [
    'Formel ohne Zahlen: Toleranzklasse → Toleranzgrad → Zeile Nennmass → Rz und Ra',
    `⌀${N}: Zeile über ${z} mm.`,
    `a) b) ${B}: Grad ${B.slice(1)} → <b>Rz ${fmt(a)} µm, Ra ${fmt(b)} µm</b>`,
    `c) d) ${W}: Grad ${W.slice(1)} → <b>Rz ${fmt(c)} µm, Ra ${fmt(d)} µm</b>`,
    `e) <b>Rund-Längsschleifen</b>: üblich Ra 0,2 bis 0,8 µm.`,
    'Es sind Empfehlungen. In der Zeichnung steht meistens nur eine der beiden Kenngrössen.',
  ]; },
});

// ---------- ob36: Gleiche Höhe, anderes Ra (nur Text) ----------
type P36 = { A: number; o: number[][] };
const a36 = task<P36>({
  id: 'ob36', karte: 'kenngroessen', stufe: 3, familie: 'begruenden', title: 'Zwei Profile: gleiches Rz, anderes Ra',
  gen: erst<P36>({ A: 6, o: [[1, 2, 0, 3, 4]] }, () => ({ A: pick([2, 4, 6, 8, 10, 12]), o: o5() })),
  text: (p) => `Zwei gedachte Oberflächen, ganz regelmässig. Bei beiden liegt der höchste Punkt ${p.A} µm über der Mittellinie und der tiefste ${p.A} µm darunter.<br>Fläche 1: Zickzack mit geraden Flanken (Dreieckprofil).<br>Fläche 2: Stufen mit senkrechten Flanken (Rechteckprofil), oben und unten gleich breit.<br><b>Skizziere beide Profile untereinander.</b> Zeichne die Mittellinie ein. Überlege dann, wie weit das Profil im Durchschnitt von der Mittellinie weg ist.`,
  asks: (p) => [
    mue('a) Fläche 1: Rz', 2 * p.A), mue('b) Fläche 1: Ra', p.A / 2), mue('c) Fläche 2: Rz', 2 * p.A), mue('d) Fläche 2: Ra', p.A),
    wahl('e) Was folgt daraus für die Umrechnung von Rz in Ra?', p.o[0], 'Sie geht nur grob, die Profilform zählt', [
      ['Sie geht genau, der Faktor ist immer 4', 'Beim Dreieckprofil ist es 4, beim Rechteckprofil nur 2. Der Faktor hängt von der Form ab.'],
      ['Sie geht genau, der Faktor ist immer 2', 'Beim Rechteckprofil ist es 2, beim Dreieckprofil schon 4. Der Faktor hängt von der Form ab.'],
      ['Sie geht nie, Ra und Rz sind unabhängig', 'Ganz unabhängig sind sie nicht: Ra ist immer kleiner als Rz.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.A, msg: 'Rz geht von der höchsten Spitze bis zum tiefsten Tal, also über beide Seiten.' },
    { ask: 1, v: p.A, msg: 'So weit weg ist nur die Spitze. Im Durchschnitt ist eine gerade Flanke halb so weit weg.' },
    { ask: 2, v: p.A, msg: 'Rz geht von der höchsten Spitze bis zum tiefsten Tal, also über beide Seiten.' },
    { ask: 3, v: p.A / 2, msg: 'Beim Rechteckprofil ist jeder Punkt gleich weit weg von der Mittellinie.' },
  ],
  tipps: () => ['Rz: ganz oben bis ganz unten. Ra: durchschnittlicher Abstand zur Mittellinie, egal ob oben oder unten.', 'Rechteckprofil: Jeder Punkt hat den gleichen Abstand. Dreieckprofil: Der Abstand geht gleichmässig von 0 bis zur Spitze.', 'Die mittlere Höhe eines Dreiecks ist die halbe Höhe.'],
  loesung: (p) => [
    'Formel ohne Zahlen: Rz = Zp + Zv, Ra = mittlerer Abstand von der Mittellinie',
    `a) ${eq(`${p.A} µm + ${p.A} µm = <b>${2 * p.A} µm</b>`)}`,
    `b) Dreieck: ${eq(`${p.A} µm : 2 = <b>${fmt(p.A / 2)} µm</b>`)}. Verhältnis Rz : Ra = 4.`,
    `c) ${eq(`${p.A} µm + ${p.A} µm = <b>${2 * p.A} µm</b>`)}`,
    `d) Rechteck: überall ${p.A} µm weg, also <b>Ra = ${p.A} µm</b>. Verhältnis Rz : Ra = 2.`,
    'e) Gleiches Rz, aber doppeltes Ra. Eine feste Umrechnung gibt es <b>nicht</b>. Nimm die Tabelle nur als Richtwert.',
  ],
  loesungsbild: (p) => zweiProfile(p.A),
});

// ---------- ob37: Führungsbolzen aus dem Text (nur Text) ----------
type P37 = { i: number; stirn: boolean; ra: [number, number, number]; o: number[][] };
/** D Kopf, d Schaft, M Gewinde, d₃ Kern-⌀ (TB S. 214). */
const F37 = [{ D: 40, d: 25, m: 16, kern: 13.55 }, { D: 32, d: 20, m: 12, kern: 9.85 }, { D: 45, d: 30, m: 20, kern: 16.93 }];
const a37 = task<P37>({
  id: 'ob37', karte: 'regeln', stufe: 2, familie: 'waswaere', title: 'Führungsbolzen: Wie viele Symbole braucht er?',
  gen: erst<P37>({ i: 0, stirn: false, ra: [0.8, 1.6, 6.3], o: [[1, 0, 2, 3, 4], [2, 1, 0, 3, 4], [0, 2, 1, 3, 4]] }, () => ({ i: pick([0, 1, 2]), stirn: pick([true, false]), ra: pick([[0.8, 1.6, 6.3], [0.4, 1.6, 6.3], [0.8, 3.2, 12.5]]) as [number, number, number], o: o5(3) })),
  text: (p) => { const f = F37[p.i]; return `Ein Führungsbolzen ist gedreht. Von links nach rechts: Kopf ⌀${f.D}, Führungsschaft ⌀${f.d} h6, Gewindezapfen M${f.m}.<br>Der Schaft gleitet: Ra ${fmt(p.ra[0])}. Die Kopffläche rechts liegt am Gehäuse an: Ra ${fmt(p.ra[1])}. ${p.stirn ? 'Die Stirnfläche am Gewindeende ist ein Messanschlag: Ra 3,2. ' : ''}Alles andere: Ra ${fmt(p.ra[2])}. Alle Flächen sind spanend bearbeitet.<br><b>Skizziere den Bolzen in einer Ansicht</b> und trage die Symbole ein. Am Gewinde sind keine besonderen Anforderungen gestellt.`; },
  asks: (p) => [
    { k: 'a) Wie viele Symbole stehen direkt am Bolzen?', unit: 'Symbole', v: p.stirn ? 3 : 2, exakt: true, d: 0 },
    wahl('b) Der Schaft hat in der Ansicht oben und unten eine Linie. Wo kommt das Symbol hin?', p.o[0], 'Nur an eine der beiden Linien', [
      ['An beide Linien, oben und unten', 'Oben und unten ist die gleiche Mantelfläche. Jede Fläche bekommt das Symbol nur einmal.'],
      ['Nur auf die Mittellinie des Schafts', 'Das Symbol steht auf der Körperkante, einer Masshilfslinie oder einer Hinweislinie.'],
      ['Nur auf die schmale Linie des Kern-⌀', 'Diese Linie gehört zum Gewinde, nicht zum Schaft.'],
    ]),
    wahl('c) Was machst du beim Gewinde?', p.o[1], 'Kein Symbol, die Sammelangabe genügt', [
      [`Eigenes Symbol, gleich wie der Schaft`, 'Das Gewinde gleitet nicht. Ohne besondere Anforderung bekommt es kein Symbol.'],
      ['Eigenes Symbol auf der Linie des Kern-⌀', 'Ein Gewinde bekommt ohne besondere Anforderung kein Symbol.'],
      ['Eigenes Symbol auf der Linie des Aussen-⌀', 'Ein Gewinde bekommt ohne besondere Anforderung kein Symbol.'],
    ]),
    wahl('d) Was steht beim Schriftfeld?', p.o[2], `Ra ${fmt(p.ra[2])} mit leerem Symbol in Klammern`, [
      [`Ra ${fmt(p.ra[2])} ganz allein, ohne Klammer`, 'Das hiesse: Alle Flächen haben diese Angabe. Die Klammer sagt, dass es Ausnahmen gibt.'],
      [`Ra ${fmt(p.ra[0])} mit leerem Symbol in Klammern`, 'Vor der Klammer steht der Wert für die meisten Flächen, nicht die feinste Ausnahme.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.stirn ? 4 : 3, msg: 'Zähle nur Flächen mit eigener Anforderung, jede einmal. Gewinde und Rest gehören nicht dazu.' },
    { ask: 0, v: p.stirn ? 2 : 1, msg: 'Es fehlt eine Fläche. Lies den Text nochmals: Welche Flächen haben einen eigenen Wert?' },
  ],
  tipps: () => ['Unterstreiche im Text jede Fläche mit eigenem Ra-Wert.', 'Ein Drehteil hat eine runde Mantelfläche. Oben und unten in der Zeichnung ist dieselbe Fläche.', 'Alles ohne eigenes Symbol steht in der Sammelangabe beim Schriftfeld.'],
  loesung: (p) => [
    'Formel ohne Zahlen: Symbole am Teil = Flächen mit eigener Anforderung, jede einmal',
    `a) Schaft (Ra ${fmt(p.ra[0])}) und Kopffläche (Ra ${fmt(p.ra[1])})${p.stirn ? ' und Stirnfläche (Ra 3,2)' : ''}: <b>${p.stirn ? 3 : 2} Symbole</b>.`,
    'b) <b>Nur einmal.</b> Eine Fläche, ein Symbol.',
    'c) <b>Kein Symbol am Gewinde</b>, wenn nichts Besonderes verlangt ist.',
    `d) <b>Ra ${fmt(p.ra[2])} (√)</b>. In der Klammer dürfen auch alle abweichenden Symbole stehen.`,
  ],
  loesungsbild: (p) => fuehrungsbolzen({ ...F37[p.i], raS: `Ra ${fmt(p.ra[0])}`, raA: `Ra ${fmt(p.ra[1])}`, raR: `Ra ${fmt(p.ra[2])}`, stirn: p.stirn ? 'Ra 3,2' : undefined }),
});

// ---------- ob38: Prüftabelle Ra und Rz mit max-Regel (Tabelle) ----------
type P38 = { r: [number, number][]; o: number[][] };
/** Grösste gemessene Werte [Ra, Rz] in µm; verlangt Ramax 0,8 und Rzmax 6,3. */
const R38: [number, number][][] = [
  [[0.62, 4.8], [0.71, 9.4], [0.8, 6.3], [0.92, 6.1], [0.55, 7.2], [0.74, 5.9], [0.88, 7.9], [0.49, 3.7]],
  [[0.58, 4.1], [0.66, 8.8], [0.97, 7.4], [0.8, 5.2], [0.85, 5.8], [0.91, 6.2], [0.43, 3.3], [0.69, 5.5]],
  [[0.76, 7.1], [0.64, 10.2], [0.52, 6.9], [0.79, 6.3], [0.6, 4.4], [1.1, 8.6], [0.95, 9.1], [0.71, 5.0]],
];
export const w38 = (r: [number, number][]) => ({
  gut: r.filter(([a, z]) => a <= 0.8 && z <= 6.3).length, nurRz: r.filter(([a, z]) => a <= 0.8 && z > 6.3).length, raOk: r.filter(([a]) => a <= 0.8).length,
});
const a38 = task<P38>({
  id: 'ob38', karte: 'messen', stufe: 2, familie: 'begruenden', title: 'Dichtfläche prüfen: Ra gut, Rz schlecht?',
  gen: erst<P38>({ r: R38[0], o: [[2, 1, 0, 3, 4], [1, 0, 2, 3, 4]] }, () => ({ r: mischen(pick(R38)), o: o5(2) })),
  text: (p) => `Acht Wellen haben eine Dichtfläche. Auf der Zeichnung steht: Ramax 0,8 und Rzmax 6,3. Es gilt also die max-Regel. Pro Welle ist der grösste gemessene Wert notiert, in µm.${tab(['Welle', 'Ra', 'Rz', 'Welle', 'Ra', 'Rz'], [0, 1, 2, 3].map((i) => [i, i + 4].flatMap((j) => [String(j + 1), fx(p.r[j][0], 2), fx(p.r[j][1], 1)])))}`,
  asks: (p) => { const w = w38(p.r); return [
    stk('a) Wie viele Wellen sind gut?', w.gut),
    stk('b) Wie viele Wellen fallen nur wegen Rz durch?', w.nurRz),
    stk('c) Wie viele Wellen wären gut, wenn nur Ramax 0,8 verlangt wäre?', w.raOk),
    wahl('d) Ra ist gut, Rz ist viel zu gross. Was ist die wahrscheinlichste Ursache?', p.o[0], 'Eine einzelne tiefe Rille in der Fläche', [
      ['Eine gleichmässig zu grobe Fläche', 'Dann wäre auch Ra zu gross. Ra ist ein Durchschnitt über die ganze Strecke.'],
      ['Eine gleichmässig zu feine Fläche', 'Dann wären beide Werte klein.'],
      ['Ein falsch gemessener Durchmesser', 'Der Durchmesser hat keinen Einfluss auf Ra und Rz.'],
    ]),
    wahl('e) Was bedeutet das «max» hinter dem Kurzzeichen?', p.o[1], 'Kein Messwert darf über dem Grenzwert liegen', [
      ['Bis zu 16 % der Messwerte dürfen darüber liegen', 'Das ist die 16%-Regel. Sie gilt, wenn kein «max» dasteht.'],
      ['Nur der Mittelwert darf nicht darüber liegen', 'Es zählt jeder einzelne Messwert, nicht ihr Mittelwert.'],
      ['Kein Messwert darf unter dem Grenzwert liegen', 'Der Wert ist eine obere Grenze. Feiner ist erlaubt.'],
    ]),
  ]; },
  fehler: (p) => { const w = w38(p.r), rz = p.r.filter(([, z]) => z > 6.3).length; return [
    { ask: 0, v: w.raOk, msg: 'Du hast nur Ra geprüft. Beide Bedingungen müssen stimmen.' },
    { ask: 0, v: p.r.filter(([a, z]) => a < 0.8 && z < 6.3).length, msg: 'Genau der Grenzwert ist noch erlaubt.' },
    { ask: 1, v: rz, msg: 'Darunter sind Wellen, bei denen auch Ra zu gross ist. Gefragt ist: nur wegen Rz.' },
  ].filter((e) => e.v !== [w.gut, w.nurRz][e.ask]); },
  tipps: () => ['Markiere zuerst alle Ra-Werte über 0,8. Dann mit einer anderen Farbe alle Rz-Werte über 6,3.', 'Gut ist nur, was gar keine Farbe hat. Genau der Grenzwert ist noch erlaubt.', 'Ra ist ein Durchschnitt. Rz sieht nur die höchste Spitze und das tiefste Tal.'],
  loesung: (p) => {
    const w = w38(p.r), nr = (f: (q: [number, number]) => boolean) => p.r.map((q, i) => (f(q) ? i + 1 : 0)).filter(Boolean).join(', ');
    return [
      'Formel ohne Zahlen: gut = (Ra ≤ Ramax) und (Rz ≤ Rzmax)',
      `a) Wellen ${nr(([a, z]) => a <= 0.8 && z <= 6.3)}: <b>${w.gut} gute Wellen</b>.`,
      `b) Wellen ${nr(([a, z]) => a <= 0.8 && z > 6.3)}: <b>${w.nurRz} Wellen</b> nur wegen Rz.`,
      `c) ${eq(`${w.gut} + ${w.nurRz} = <b>${w.raOk} Wellen</b>`)}`,
      'd) <b>Eine einzelne tiefe Rille.</b> Im Durchschnitt Ra geht sie unter, bei Rz zählt sie voll. An dieser Stelle kann es lecken.',
      'e) «max»: <b>Kein einziger Messwert</b> darf darüber liegen.',
    ];
  },
});

export const ABWECHSLUNG: Task[] = [a35, a36, a37, a38];
