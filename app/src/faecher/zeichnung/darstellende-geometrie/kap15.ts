// TopDesign Kap. 15.1–15.5 (S. 241–253): Punkt im Raumeck, wahre Länge, wahre Fläche, Durchstosspunkte.
// 15.6–15.9 (Kegel, Durchdringungskurven, Abwicklungen) stehen in kap15b.ts.
import { erst } from '../../../core/erst';
import { task, type Kapitel } from '../../../core/types';
import { fmt, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { haube, haubeBild, punktBild, stossBild, stossX, strebe, strebeBild, type Haube, type Stoss, type Strebe, type Xyz } from './bilder15';

const mm = (v: number, d = 0) => `${fmt(v, d)} mm`;

export const FORMELN: Kapitel['formeln'] = [
  { name: 'Punkt im Raumeck', f: 'P (x/y/z) · Vorderansicht P″: x und z · Draufsicht P′: x und y · Seitenansicht P‴: y und z', g: 'x nach links · y nach vorn · z nach oben · jede Ansicht zeigt zwei Koordinaten' },
  { name: 'Wahre Länge einer Strecke', f: 'w_L = √(l_D² + Δz²)', g: 'l_D = Länge in der Draufsicht = √(Δx² + Δy²) · Δz = Höhenunterschied · alles in mm' },
  { name: 'Wahre Fläche eines schrägen Rechtecks', f: 'A = w_L · b', g: 'w_L aus der Ansicht, in der die Fläche als Linie erscheint · b = Breite' },
];

export const KARTEN: Kapitel['karten'] = [
  { id: 'wahr', title: 'Punkt, wahre Länge, wahre Fläche', ziel: 'Du überträgst Punkte in alle drei Ansichten und bestimmst wahre Längen und wahre Flächen.' },
  { id: 'durchstoss', title: 'Durchstosspunkte mit Hilfsebene', ziel: 'Du findest mit einer Hilfsebene, wo eine Gerade in einen Körper eintritt und wieder austritt.', hilfreich: ['wahr'] },
];

export const BEGRIFFE: NonNullable<Kapitel['begriffe']> = [
  { wort: 'Wahre Länge', erkl: 'Die wirkliche Länge einer Strecke. Man sieht sie nur in einer Ansicht, zu deren Bildebene die Strecke parallel liegt.', frage: 'Was muss man zuerst ermitteln, wenn eine schräge Strebe in allen Ansichten verkürzt erscheint?', falle: 'Eine Strecke kann in allen drei Ansichten verkürzt sein.' },
  { wort: 'Paralleldrehen', erkl: 'Man dreht eine Strecke oder Fläche, bis sie parallel zu einer Bildebene liegt. In der anderen Ansicht erscheint dann die wahre Grösse.', frage: 'Wie heisst das Verfahren, bei dem man eine Strecke mit dem Zirkel gleichlaufend zu einer Achse legt?', merk: 'In der einen Ansicht drehen, in der anderen ablesen.' },
  { wort: 'Umklappen', erkl: 'Man trägt an beiden Enden der verkürzten Strecke die Abstände zur Bildebene rechtwinklig ab. Die neue Verbindung ist die wahre Länge.', frage: 'Bei welchem Verfahren trägt man an den Enden der Strecke die Abstände rechtwinklig ab?' },
  { wort: 'Hilfsebene', erkl: 'Eine gedachte Ebene durch die Gerade. Sie schneidet aus dem Körper eine einfache Figur. Wo die Gerade diese Figur trifft, sind die Durchstosspunkte.', frage: 'Was legt man gedanklich durch eine Gerade, um ihren Eintritt in einen Körper zu finden?' },
  { wort: 'Durchdringungslinie', erkl: 'Neue Kante, die entsteht, wenn sich zwei Körper durchstossen.', frage: 'Wie heisst die neue Kante, wenn ein Rohr durch ein anderes Teil hindurchgeht?' },
];

interface P8 { p: Xyz; o: number[]; q: number[] }
const dg8 = task<P8>({
  id: 'dg8', karte: 'wahr', stufe: 1, familie: 'bild', title: 'Punkt in drei Ansichten', src: 'nach TopDesign S. 243',
  gen: erst({ p: [35, 15, 25] as Xyz, o: [2, 0, 3, 1], q: [1, 0, 2] }, () => {
    let p: Xyz;
    do p = [rng(10, 40, 5), rng(10, 40, 5), rng(10, 40, 5)]; while (Math.min(Math.abs(p[0] - p[1]), Math.abs(p[1] - p[2]), Math.abs(p[0] - p[2])) < 10);
    return { p, o: mische(4), q: mische(3) };
  }),
  draw: (p) => punktBild(p.p, p.o),
  text: () => 'Ein Punkt P (x/y/z) liegt im Raum. Gegeben sind P″ in der Vorderansicht und P′ in der Draufsicht. Ein feines Kästchen ist 5 mm. Lies die Koordinaten ab. Welcher Punkt A bis D ist P‴ in der Seitenansicht von links?',
  asks: (p) => [
    ...p.p.map((v, i) => ({ k: `${'abc'[i]}) ${'xyz'[i]}`, unit: 'mm', v, exakt: true, d: 0 })),
    { kind: 'choice' as const, k: 'd) P‴ ist Punkt', opts: ['A', 'B', 'C', 'D'], a: p.o.indexOf(0),
      why: p.o.map((i) => [undefined, 'Hier ist x statt y nach rechts abgetragen. Die Seitenansicht zeigt y und z.', 'Hier sind y und z vertauscht. z geht nach oben.', 'Hier ist x als Höhe genommen. Die Höhe ist immer z.'][i]) },
  ],
  fehler: (p) => { const [x, y, z] = p.p; return [
    { ask: 0, v: y, msg: 'Das ist y. x liest du auf der Achse nach links ab.' },
    { ask: 1, v: z, msg: 'Das ist z (nach oben). y liest du in der Draufsicht nach unten ab.' },
    { ask: 2, v: y, msg: 'Das ist y (nach unten). z liest du in der Vorderansicht nach oben ab.' },
    { ask: 2, v: x, msg: 'Das ist x (nach links). z liest du nach oben ab.' },
  ]; },
  tipps: () => ['Jede Ansicht zeigt nur zwei Koordinaten. Die Vorderansicht zeigt x und z, die Draufsicht x und y.', 'Die Seitenansicht zeigt y nach rechts und z nach oben.', 'P‴ liegt auf gleicher Höhe wie P″. Das y holst du aus der Draufsicht.'],
  loesung: (p) => { const [x, y, z] = p.p; return [
    'Regel: x_V = x_D, z_V = z_SL, y_D = y_SL',
    'V, D und SL sind die drei Ansichten. Jede Koordinate kommt in genau zwei Ansichten vor.',
    `a) x: von O nach links = <b>${mm(x)}</b>. In V und D gleich, darum liegen P″ und P′ genau übereinander.`,
    `b) y: in der Draufsicht von O nach unten = <b>${mm(y)}</b>`,
    `c) z: in der Vorderansicht von O nach oben = <b>${mm(z)}</b>. Also P (${x}/${y}/${z}).`,
    `d) P‴: ${y} nach rechts und ${z} nach oben. Das ist <b>Punkt ${'ABCD'[p.o.indexOf(0)]}</b>. Die 45°-Linie überträgt y aus der Draufsicht.`,
  ]; },
  loesungsbild: (p) => punktBild(p.p, p.o, true),
});

type P9 = Strebe & { o: number[] };
const dg9 = task<P9>({
  id: 'dg9', karte: 'wahr', stufe: 3, familie: 'umgekehrt', title: 'Strebe: wie hoch liegt das Ende?', src: 'nach TopDesign S. 246, Aufgabe 4',
  gen: erst({ dx: 48, dy: 36, w: 87, o: [2, 0, 3, 1] }, () => { const dx = rng(40, 60, 4), dy = rng(30, 45, 5); return { dx, dy, w: Math.round(Math.hypot(dx, dy, rng(40, 68, 4))), o: mische(4) }; }),
  draw: (p) => strebeBild(p),
  text: (p) => `Eine Strebe AB steht schräg im Raum. Sie ist auf die wahre Länge w_L = ${mm(p.w)} zugeschnitten. Die Draufsicht ist gegeben. A liegt auf der Grundebene. Die Strebe ist als Linie gezeichnet.<br><b>Skizziere zuerst selbst:</b> Bestimme B″ durch Paralleldrehen. Rechne dann nach.`,
  asks: (p) => { const q = strebe(p); return [
    wahl('a) Wo sieht man die wahre Länge?', p.o, 'In keiner der drei Ansichten', [
      ['In der Vorderansicht', 'Dazu müsste A′B′ parallel zur x-Achse liegen. Hier liegt es schräg.'],
      ['In der Draufsicht', 'Dazu müssten A und B gleich hoch liegen. B liegt aber höher.'],
      ['In der Seitenansicht von links', 'Dazu müsste A′B′ parallel zur y-Achse liegen. Hier liegt es schräg.'],
    ]),
    { k: 'b) Länge A′B′ in der Draufsicht (l_D)', unit: 'mm', v: q.l, d: 1 },
    { k: 'c) Höhe von B (Δz)', unit: 'mm', v: q.dz, d: 1 },
  ]; },
  fehler: (p) => { const q = strebe(p); return [
    { ask: 1, v: p.dx + p.dy, msg: 'Zusammenzählen geht nicht. A′B′ ist die schräge Seite im rechtwinkligen Dreieck.' },
    { ask: 1, v: p.w, msg: 'Das ist die wahre Länge. In der Draufsicht erscheint die Strebe kürzer.' },
    { ask: 2, v: Math.hypot(p.w, q.l), msg: 'w_L ist die längste Seite (Hypotenuse). Darum subtrahieren, nicht addieren.' },
    { ask: 2, v: p.w - q.l, msg: 'Erst quadrieren, dann subtrahieren, dann die Wurzel ziehen.' },
    { ask: 2, v: Math.sqrt(p.w ** 2 - p.dx ** 2), msg: 'Du hast nur Δx genommen. Die Strebe geht auch nach vorn: Nimm die ganze Länge A′B′.' },
  ]; },
  tipps: () => ['Eine Strecke zeigt ihre wahre Länge nur, wenn sie parallel zur Bildebene liegt.', 'Drehe B′ um A′, bis die Strecke parallel zur x-Achse liegt. Der Zirkel überträgt die Länge A′B′.', 'w_L ist die Hypotenuse. Die Katheten sind l_D und Δz.'],
  loesung: (p) => { const q = strebe(p); return [
    'a) Die Strebe liegt zu keiner Bildebene parallel. Sie ist in <b>allen drei Ansichten verkürzt</b>.',
    'b) Formel: l_D = √(Δx² + Δy²)',
    `l_D = √((${mm(p.dx)})² + (${mm(p.dy)})²) = <b>${mm(q.l, 1)}</b>`,
    'Skizze: B′ um A′ drehen, bis A′B₀′ parallel zur x-Achse liegt. Von B₀′ senkrecht nach oben gehen.',
    `Skizze: Zirkel in A″ einstechen, w_L = ${mm(p.w)} abtragen. Das gibt B₀″. Waagrecht hinüber zur Linie von B′: Das ist B″.`,
    'c) Formel: Δz = √(w_L² − l_D²)',
    `Δz = √((${mm(p.w)})² − (${mm(q.l, 1)})²) = <b>${mm(q.dz, 1)}</b>`,
  ]; },
  loesungsbild: (p) => strebeBild(p, true),
});

type P10 = Haube & { o: number[] };
const dg10 = task<P10>({
  id: 'dg10', karte: 'wahr', stufe: 2, familie: 'fehler', title: 'Blech zu kurz: wahre Fläche', src: 'nach TopDesign S. 247–248',
  gen: erst({ u: 80, v: 60, b: 70, d: 40, o: [1, 3, 0, 2] }, () => ({ u: rng(65, 90, 5), v: rng(40, 65, 5), b: rng(60, 80, 5), d: pick([30, 36, 40]), o: mische(4) })),
  draw: (p) => haubeBild(p),
  text: (p) => `Eine Haube hat vorn ein schräges, rechteckiges Blech mit einem runden Loch ⌀${p.d} in der Mitte. Noah misst in der Draufsicht und schneidet ein Rechteck ${p.u} × ${p.b} mm mit einem runden Loch ⌀${p.d} zu. Das Blech passt nicht. Die Blechdicke lässt du weg.`,
  asks: (p) => { const q = haube(p); return [
    wahl('a) Was war falsch?', p.o, 'Er hat die Länge in der Draufsicht gemessen.', [
      ['Er hat die Breite in der Draufsicht gemessen.', `Die Breite ist dort richtig zu sehen. In D und SL steht ${p.b} mm.`],
      ['Er hat den Zuschnitt als Rechteck gezeichnet.', 'Das Blech ist wirklich ein Rechteck. Nur eine Seite war zu kurz.'],
      ['Er hat das Loch als vollen Kreis gezeichnet.', 'Das Loch ist im Blech wirklich rund. Nur die Ansichten D und SL zeigen eine Ellipse.'],
    ]),
    { k: 'b) wahre Länge w_L', unit: 'mm', v: q.s, d: 1 },
    { k: 'c) wahre Fläche A ohne Lochabzug', unit: 'cm²', v: q.A, d: 1 },
    { k: 'd) kleine Achse e der Ellipse in der Draufsicht', unit: 'mm', v: q.e, d: 1 },
  ]; },
  fehler: (p) => { const q = haube(p); return [
    { ask: 1, v: p.u + p.v, msg: 'Zusammenzählen geht nicht. w_L ist die Hypotenuse.' },
    { ask: 1, v: p.u, msg: 'Das ist die verkürzte Länge aus der Draufsicht, Noahs Fehler.' },
    { ask: 2, v: (p.u * p.b) / 100, msg: 'Das ist Noahs zu kleines Blech. Nimm die wahre Länge.' },
    { ask: 2, v: q.A * 100, msg: 'Das sind mm². 1 cm² = 100 mm².' },
    { ask: 2, v: q.A * 10, msg: 'Umrechnung prüfen: 1 cm² = 100 mm², nicht 10.' },
    { ask: 3, v: q.eSL, msg: 'Das ist die kleine Achse in der Seitenansicht. In der Draufsicht verkürzt sich die Länge auf das waagrechte Mass.' },
    { ask: 3, v: p.d, msg: 'Das ist die grosse Achse. Quer zur Schräge bleibt der Durchmesser gleich, in der Länge wird er verkürzt.' },
  ].filter((f) => Math.abs(f.v / [0, q.s, q.A, q.e][f.ask] - 1) > 0.02); },
  tipps: () => ['In welcher Ansicht siehst du das schräge Blech als Linie? Dort steckt die wahre Länge.', `Rechtwinkliges Dreieck in der Vorderansicht: waagrecht und senkrecht sind bemasst.`, 'Die Draufsicht verkürzt alle Längen entlang der Schräge gleich stark. Das gilt für das Blech und für das Loch: e : d = u : w_L.'],
  loesung: (p) => { const q = haube(p); return [
    'a) In der Draufsicht ist die <b>Länge verkürzt</b>, weil das Blech schräg liegt. Die Breite stimmt. Das Loch ist im Blech rund.',
    'b) Formel: w_L = √(u² + v²). u = waagrechtes Mass, v = Höhenunterschied',
    `w_L = √((${mm(p.u)})² + (${mm(p.v)})²) = <b>${mm(q.s, 1)}</b>`,
    'c) Formel: A = w_L · b',
    `A = ${mm(q.s, 1)} · ${mm(p.b)} = ${fmt(q.A * 100, 0)} mm² = <b>${fmt(q.A, 1)} cm²</b>`,
    'd) Formel: e = d · u : w_L',
    `e = ${mm(p.d)} · ${mm(p.u)} : ${mm(q.s, 1)} = <b>${mm(q.e, 1)}</b>. Quer dazu bleiben es ${mm(p.d)}.`,
    'Zeichnerisch: Blech in der Vorderansicht waagrecht drehen, nach unten loten. In der Draufsicht erscheint die wahre Fläche mit rundem Loch (blau).',
  ]; },
  loesungsbild: (p) => haubeBild(p, true),
});

type P11 = Stoss & { l: number[]; r: number[] };
/** Punkte so weit auseinander, dass sie am Handy lesbar sind, und alle über dem Boden. */
export const stossGut = (p: Stoss) => stossX(p, 2 * p.e)[1] >= 6 && stossX(p, 2 * p.e)[0] <= -6 && p.zc - p.k * (p.d / 2 + 14) > 4;
const dg11 = task<P11>({
  id: 'dg11', karte: 'durchstoss', stufe: 3, familie: 'kette', title: 'Stange durch die Pyramide', src: 'nach TopDesign S. 250–253',
  gen: erst({ d: 120, h: 90, e: 15, zc: 28, k: 0.15, l: [1, 2, 0], r: [2, 0, 1] }, () => {
    let p: Stoss;
    do p = { d: rng(110, 130, 10), h: rng(80, 105, 5), e: rng(12, 18, 1), zc: rng(20, 32, 2), k: pick([0.1, 0.15, 0.2]) }; while (!stossGut(p));
    return { ...p, l: mische(3), r: mische(3) };
  }),
  draw: (p) => stossBild(p, [p.l, p.r]),
  text: (p) => `Eine dünne Stange g (orange) durchstösst eine quadratische Pyramide. Die Pyramide steht über Eck. Eckmass d = ${mm(p.d)}, Höhe h = ${mm(p.h)}. In der Draufsicht liegt g′ parallel zur Diagonale, im Abstand e = ${mm(p.e)}. Lege durch g eine Hilfsebene senkrecht zur Draufsicht. Sie schneidet aus der Pyramide ein Dreieck. Wo tritt die Stange ein und aus?`,
  asks: (p) => {
    const why = [undefined, 'Das ist der Umriss in der Mitte der Pyramide. Die Stange liegt aber weiter vorn. Dort ist die Pyramide schmaler.', 'Zu weit innen. Hier ist der Abstand e doppelt gerechnet. Der Fuss des Dreiecks liegt nur um e neben der Ecke.'];
    const bw = (k: string, t: string, o: number[]) => ({ kind: 'choice' as const, k, opts: t.split(''), a: o.indexOf(0), why: o.map((i) => why[i]) });
    return [
      { k: 'a) Grundseite b_H des Hilfsdreiecks', unit: 'mm', v: p.d - 2 * p.e, exakt: true, d: 0 },
      { k: 'b) Höhe h_H des Hilfsdreiecks', unit: 'mm', v: p.h * (1 - (2 * p.e) / p.d), d: 1 },
      bw('c) Durchstosspunkt links in der Vorderansicht', 'ABC', p.l), bw('d) Durchstosspunkt rechts in der Vorderansicht', 'DEF', p.r),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: p.d - p.e, msg: 'Das Dreieck wird links und rechts um e schmaler: zweimal abziehen.' },
    { ask: 0, v: p.d, msg: 'So breit ist die Pyramide nur in der Mitte. Die Hilfsebene liegt um e davor.' },
    { ask: 1, v: p.h - p.e, msg: 'Die Höhe nimmt im gleichen Verhältnis ab wie die Breite, nicht um e.' },
    { ask: 1, v: p.h, msg: 'So hoch ist nur die Spitze. Die Hilfsebene geht vor der Spitze vorbei.' },
    { ask: 1, v: p.h * (1 - p.e / p.d), msg: 'Die Grundseite ist d − 2 · e, nicht d − e.' },
  ],
  tipps: () => ['Schau in der Draufsicht, wo g′ den Rand der Grundfläche schneidet. Diese zwei Punkte sind die Füsse des Hilfsdreiecks.', 'Der Rand der Grundfläche liegt unter 45°. Darum liegt jeder Fuss um e neben der Ecke.', 'Das Hilfsdreieck ist ähnlich zum Umriss: h_H : h = b_H : d. Zeichne es in die Vorderansicht. Wo g″ seine Seiten schneidet, sind die Durchstosspunkte.'],
  loesung: (p) => [
    'a) Formel: b_H = d − 2 · e',
    `b_H = ${mm(p.d)} − 2 · ${mm(p.e)} = <b>${mm(p.d - 2 * p.e)}</b>`,
    'b) Formel: h_H = h · b_H : d',
    `h_H = ${mm(p.h)} · ${mm(p.d - 2 * p.e)} : ${mm(p.d)} = <b>${mm(p.h * (1 - (2 * p.e) / p.d), 1)}</b>`,
    'Das Dreieck in die Vorderansicht zeichnen. Seine Seiten sind parallel zum Umriss, nur um e nach innen verschoben.',
    `c) und d) g″ schneidet die Dreiecksseiten in <b>${'ABC'[p.l.indexOf(0)]}</b> (= G″) und <b>${'DEF'[p.r.indexOf(0)]}</b> (= H″). Senkrecht nach unten auf g′ gelotet gibt es G′ und H′.`,
    'Zwischen G und H steckt die Stange in der Pyramide. Dort zeichnet man sie nicht als sichtbare Linie.',
  ],
  loesungsbild: (p) => stossBild(p, [p.l, p.r], true),
});

export const AUFGABEN: Kapitel['aufgaben'] = [dg8, dg9, dg10, dg11];
