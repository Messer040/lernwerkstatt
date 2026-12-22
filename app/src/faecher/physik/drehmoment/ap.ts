// Abgleich mit dem Arbeitsbuch Physik 2018 (P61–P65, 22.12.2026): Lücken bei Hebel und Schwerpunkt.
// Aufgabenlogik nach 28/11, 29/20, 29/p2, 29/p4, 29/p6, 31/7 und 31/p1. Eigene Worte, eigene Bilder.
// Basis: Tabellenbuch Metall S. 35 (Drehmoment, Hebel), S. 28 (Schwerpunkt; bei Körpern Volumen statt Fläche).
// Test: tests/drehmoment-ap-buch.test.ts
import { erst } from '../../../core/erst';
import { task, type Task } from '../../../core/types';
import { eq, f, l, m, r } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder-ap';

const AP = 'nach Arbeitsbuch Physik ', OHNE = 'Formel ohne Zahlen: ';
const grad = (a: number) => (a * Math.PI) / 180;

// ---------- d39: schräge Fusskraft, Mehraufwand in % (29/20) ----------
type P39 = { r1: number; r2: number; F2: number; phi: number };
const w39 = (p: P39) => { const F = (p.F2 * p.r2) / p.r1; return { F, Fs: F / Math.cos(grad(p.phi)), z: (1 / Math.cos(grad(p.phi)) - 1) * 100 }; };
const D39: Task = task<P39>({
  id: 'd39', karte: 'einseitig', stufe: 3, familie: 'waswaere', title: 'Fusspedal schräg getreten: Wie viel mehr Kraft?', src: `${AP}29/20`,
  gen: erst<P39>({ r1: 150, r2: 32, F2: 750, phi: 30 }, () => ({ r1: pick([150, 160, 180, 200]), r2: pick([30, 32, 36, 40]), F2: pick([600, 750, 900]), phi: pick([20, 25, 30, 35, 40]) })),
  draw: (p) => B.fusspedal(p, { r1: `r_1 = ${p.r1} mm`, r2: `r_2 = ${p.r2} mm`, F1: "F_1' = ?", F2: `F_2 = ${p.F2} N`, phi: `${p.phi}°` }),
  loesungsbild: (p) => B.fusspedal(p, { r1: `r_1 = ${p.r1} mm`, r2: `r_2 = ${p.r2} mm`, F1: `F_1' = ${fmt(w39(p).Fs)} N`, F2: `F_2 = ${p.F2} N`, phi: `${p.phi}°`, r0: 'wirksamer Hebelarm' }),
  text: (p) => `Mit einem Fusspedal wird eine Nietpresse betätigt. Die Druckstange braucht ${f(`F_2 = ${p.F2} N`)}. Das Pedal steht waagrecht. a) Welche Fusskraft F_1 ist nötig, wenn der Fuss senkrecht drückt? b) Der Platz ist eng. Der Fuss drückt ${p.phi}° schräg zur Senkrechten. Welche Kraft F_1' braucht es jetzt? c) Um wie viel Prozent ist F_1' grösser als F_1?`,
  asks: (p) => { const x = w39(p); return [{ k: 'a) F_1', unit: 'N', v: x.F }, { k: "b) F_1'", unit: 'N', v: x.Fs }, { k: 'c) Mehraufwand', unit: '%', v: x.z, tol: 0.04, d: 1 }]; },
  fehler: (p) => {
    const x = w39(p), c = Math.cos(grad(p.phi));
    return [
      { ask: 0, v: (p.F2 * p.r1) / p.r2, msg: 'Hebelarme vertauscht. Der Fuss hat den langen Hebelarm, also braucht er weniger Kraft.' },
      { ask: 0, v: (p.F2 * p.r2) / (p.r1 - p.r2), msg: 'Hebelarme immer ab dem Drehpunkt D messen, nicht ab der Druckstange.' },
      { ask: 1, v: x.F * c, msg: 'Schräg braucht es mehr Kraft, nicht weniger. Der Hebelarm wird kleiner: F_1 : cos.' },
      { ask: 1, v: x.F / Math.sin(grad(p.phi)), msg: 'Der Winkel ist zur Senkrechten gemessen. Der wirksame Hebelarm ist r_1 · cos, nicht r_1 · sin.' },
      { ask: 2, v: x.z + 100, msg: 'So viel Prozent von F_1 sind es. Gefragt ist nur das «Mehr»: minus 100 %.' },
      { ask: 2, v: (1 - c) * 100, msg: 'Der Vergleichswert ist F_1 (100 %), nicht F_1\'.' },
    ];
  },
  tipps: (p) => ['a) Moment des Fusses = Moment der Druckstange. Beide Hebelarme ab D.', `b) Der wirksame Hebelarm steht rechtwinklig auf der Wirkungslinie: r_1 · cos ${p.phi}°.`, "c) (F_1' − F_1) : F_1 · 100 %."],
  loesung: (p) => {
    const x = w39(p), r0 = p.r1 * Math.cos(grad(p.phi));
    return [
      `${OHNE}${eq(`${f('F_1')} · ${l('r_1')} = ${f('F_2')} · ${l('r_2')}`)}`,
      `a) ${eq(`${f('F_1')} = ${p.F2} N · ${p.r2} mm : ${p.r1} mm = ${f(`<b>${fmt(x.F)} N</b>`)}`)}`,
      `b) Wirksamer Hebelarm: ${eq(l(`${p.r1} mm · cos ${p.phi}° = ${fmt(r0, 1)} mm`))}, ${eq(`${f("F_1'")} = ${p.F2} N · ${p.r2} mm : ${fmt(r0, 1)} mm = ${f(`<b>${fmt(x.Fs)} N</b>`)}`)}`,
      `c) ${eq(`(${fmt(x.Fs, 1)} N − ${fmt(x.F, 1)} N) : ${fmt(x.F, 1)} N · 100 % = <b>${fmt(x.z, 1)} %</b>`)}`,
      'Der Mehraufwand hängt nur vom Winkel ab, nicht von den Hebelarmen.',
    ];
  },
});

// ---------- d40: Hebel kürzen, Differenz statt neue Länge (28/11) ----------
type P40 = { F1: number; a: number; l: number; F2: number };
const D40: Task = task<P40>({
  id: 'd40', karte: 'einseitig', stufe: 2, familie: 'umgekehrt', title: 'Endschalter: Wie viel vom Hebel absägen? (ohne Bild)', src: `${AP}28/9 und 28/11`,
  gen: erst<P40>({ F1: 7.5, a: 12, l: 60, F2: 1.8 }, () => pick([
    { F1: 8, a: 12, l: 64, F2: 2 }, { F1: 6, a: 15, l: 72, F2: 1.5 }, { F1: 9, a: 10, l: 60, F2: 2 }, { F1: 10, a: 12, l: 75, F2: 2.4 }, { F1: 5, a: 16, l: 50, F2: 2 },
  ])),
  text: (p) => `Ein Endschalter hat einen einseitigen Hebel. Er dreht links um D. ${l(`${p.a} mm`)} neben D sitzt der Schaltstift. Er braucht ${f(`F_1 = ${fmt(p.F1)} N`)}. Das freie Hebelende liegt ${l(`${fmt(p.l - p.a)} mm`)} weiter rechts als der Stift. Dort drückt der Maschinenschlitten. Mach zuerst eine Skizze. a) Bei welcher Kraft am Hebelende schaltet er? b) Er schaltet zu leicht. Er soll erst bei ${f(`F_2 = ${fmt(p.F2)} N`)} schalten. Wie lang muss der Hebel ab D sein? c) Wie viel musst du abschneiden?`,
  loesungsbild: (p) => { const l2 = (p.F1 * p.a) / p.F2; return B.endschalter({ a: p.a, l: p.l, l2 }, { a: `${p.a}`, l: `vorher ${p.l}`, l2: `nachher ${fmt(l2)}`, F1: `F_1 = ${fmt(p.F1)} N`, F2: `F_2 = ${fmt(p.F2)} N` }); },
  asks: (p) => { const l2 = (p.F1 * p.a) / p.F2; return [{ k: 'a) Kraft am Ende', unit: 'N', v: (p.F1 * p.a) / p.l, d: 2 }, { k: 'b) neue Länge ab D', unit: 'mm', v: l2 }, { k: 'c) abschneiden', unit: 'mm', v: p.l - l2 }]; },
  fehler: (p) => {
    const l2 = (p.F1 * p.a) / p.F2;
    return [
      { ask: 0, v: (p.F1 * p.a) / (p.l - p.a), msg: 'Der Hebelarm geht ab D, nicht ab dem Stift. Beide Masse zusammenzählen.' },
      { ask: 0, v: (p.F1 * p.l) / p.a, msg: 'Hebelarme vertauscht. Am langen Arm wirkt die kleinere Kraft.' },
      { ask: 1, v: p.l - l2, msg: 'Das ist schon die Verkürzung. Hier ist die neue Länge ab D gefragt.' },
      { ask: 2, v: l2, msg: 'Das ist die neue Länge. Gefragt ist der Unterschied: alt minus neu.' },
      { ask: 2, v: Math.abs(p.l - p.a - l2), msg: 'Die alte Länge ab D ist Stiftabstand plus freies Stück.' },
    ];
  },
  tipps: () => ['Einseitiger Hebel: Beide Hebelarme ab D messen.', 'F_1 · l_1 = F_2 · l_2. Der Stift braucht immer das gleiche Moment.', 'Abschneiden = alte Länge − neue Länge.'],
  loesung: (p) => {
    const M = p.F1 * p.a, l2 = M / p.F2;
    return [
      `${OHNE}${eq(`${f('F_1')} · ${l('l_1')} = ${f('F_2')} · ${l('l_2')}`)}`,
      `Länge ab D: ${eq(l(`${p.a} mm + ${fmt(p.l - p.a)} mm = ${p.l} mm`))}. Moment des Stifts: ${eq(m(`${fmt(p.F1)} N · ${p.a} mm = ${fmt(M)} N·mm`))}`,
      `a) ${eq(`${f('F')} = ${fmt(M)} N·mm : ${p.l} mm = ${f(`<b>${fmt(M / p.l)} N</b>`)}`)}`,
      `b) ${eq(`${l('l_2')} = ${fmt(M)} N·mm : ${fmt(p.F2)} N = ${l(`<b>${fmt(l2)} mm</b>`)}`)}`,
      `c) ${eq(l(`${p.l} mm − ${fmt(l2)} mm = <b>${fmt(p.l - l2)} mm</b>`))} abschneiden. Kürzerer Hebel, mehr Kraft.`,
    ];
  },
});

// ---------- d41: Auswahl zu Hebelarten, Momenten und Hebelverlängerung (29/p2, p4, p6) ----------
const D41: Task = task<{ o: number[][] }>({
  id: 'd41', karte: 'gleichgewicht', stufe: 1, familie: 'begruenden', title: 'Hebel verstanden? Drei Fragen (ohne Bild)', src: `${AP}29/p2, p4, p6`,
  gen: () => ({ o: ord(5, 5, 4) }),
  text: () => 'Ohne Rechnen. Such bei jedem Gegenstand zuerst den Drehpunkt und dann die zwei Kräfte.',
  asks: (p) => [
    W('a) Welcher Gegenstand ist ein zweiseitiger Hebel?', p.o[0], 'Bahnschranke mit Gegengewicht', [
      ['Schubkarre mit Sand', 'Drehpunkt ist das Rad. Last und Griffe liegen auf der gleichen Seite: einseitig.'],
      ['Nussknacker mit Nuss', 'Drehpunkt ist das Gelenk am Ende. Nuss und Hand liegen auf der gleichen Seite: einseitig.'],
      ['Flaschenöffner am Deckel', 'Er stützt sich vorn auf dem Deckel ab. Zahn und Hand liegen auf der gleichen Seite: einseitig.'],
      ['Schranktür mit Magnet', 'Drehpunkt ist das Scharnier. Magnet und Hand liegen auf der gleichen Seite: einseitig.'],
    ]),
    W('b) An einem Hebel mit zwei Kräften herrscht Gleichgewicht. Dann gilt immer:', p.o[1], 'Beide Momente sind gleich gross', [
      ['Beide Kräfte sind gleich gross', 'Nur bei gleich langen Hebelarmen. Meist sind die Kräfte verschieden.'],
      ['Beide Hebelarme sind gleich lang', 'Eine kleine Kraft am langen Arm hält eine grosse Kraft am kurzen Arm.'],
      ['Am langen Arm ist die Kraft grösser', 'Umgekehrt: Kraft mal Hebelarm ist gleich. Langer Arm heisst kleine Kraft.'],
      ['Beide Momente drehen gleich herum', 'Dann würde sich der Hebel drehen. Sie müssen gegeneinander wirken.'],
    ]),
    W('c) Warum darfst du auf den Griff einer Hebelschere kein Rohr stecken?', p.o[2], 'Die Schneidkraft wird zu gross, die Schneide bricht aus', [
      ['Die Schneidkraft wird zu klein, das Blech wird nicht getrennt', 'Ein längerer Hebelarm macht die Schneidkraft grösser, nicht kleiner.'],
      ['Die Handkraft wird zu gross, der Griff verbiegt sich', 'Mit dem Rohr brauchst du weniger Handkraft. Genau das ist verlockend.'],
      ['Das Moment wird zu klein, die Schere bleibt stehen', 'M = F · l: Ein längerer Arm gibt ein grösseres Moment.'],
    ]),
  ],
  tipps: () => ['Zweiseitig: Der Drehpunkt liegt zwischen den beiden Kräften.', 'Gleichgewicht: F_1 · l_1 = F_2 · l_2.', 'Was passiert mit dem Moment, wenn der Hebelarm länger wird?'],
  loesung: () => [
    `${OHNE}${eq(`${f('F_1')} · ${l('l_1')} = ${f('F_2')} · ${l('l_2')}`)}`,
    'a) <b>Bahnschranke.</b> Das Gegengewicht liegt links vom Drehpunkt, der Baum rechts. Bei den anderen liegt der Drehpunkt am Ende.',
    'b) <b>Beide Momente sind gleich gross</b> und drehen gegeneinander.',
    'c) <b>Die Schneidkraft wird zu gross.</b> Die Schere ist für die Handkraft am normalen Griff gebaut. Mit dem Rohr wird sie überlastet. Zudem kann das Rohr abrutschen: Unfallgefahr.',
  ],
});

// ---------- d42: Schwerpunkt einer Bundbuchse, Volumen statt Fläche (31/7, 31/p1) ----------
type P42 = { D1: number; b: number; D2: number; d: number; L: number; o: number[][] };
const w42 = (p: P42) => {
  const q = (D: number) => (Math.PI / 4) * (D ** 2 - p.d ** 2) / 1000; // cm³ pro mm Länge
  const V1 = q(p.D1) * p.b, V2 = q(p.D2) * (p.L - p.b), x1 = p.b / 2, x2 = p.b + (p.L - p.b) / 2;
  return { V1, V2, x1, x2, xs: (V1 * x1 + V2 * x2) / (V1 + V2) };
};
const D42: Task = task<P42>({
  id: 'd42', karte: 'schwerpunkt', stufe: 3, familie: 'kette', knobel: true, title: 'Bundbuchse: Schwerpunkt eines Drehteils', src: `${AP}31/7 und 31/p1; Formel wie Tabellenbuch S. 28, mit Volumen`,
  gen: erst<P42>({ D1: 70, b: 10, D2: 50, d: 35, L: 75, o: ord(3) }, () => ({ ...pick([{ D1: 60, D2: 40, d: 25 }, { D1: 80, D2: 60, d: 40 }, { D1: 70, D2: 50, d: 30 }]), b: pick([10, 12, 15]), L: pick([60, 70, 80]), o: ord(3) })),
  draw: (p) => B.bundbuchse(p),
  loesungsbild: (p) => B.bundbuchse(p, { xs: `x_s = ${fmt(w42(p).xs, 1)}` }),
  text: (p) => `Eine Bundbuchse soll beim Bestücken von einem Greifer genau im Schwerpunkt gefasst werden (Masse in mm, Fasen zählen nicht). Sie besteht überall aus dem gleichen Werkstoff. Teile sie in zwei Hohlzylinder: Bund V_1 und Schaft V_2. Bei einem Körper rechnest du wie bei der Fläche, aber mit <b>Volumen</b>. Berechne a) V_1, b) V_2 und c) den Abstand x_s des Schwerpunkts von der linken Stirnfläche. d) Die Bohrung wird auf ⌀${p.d + 4} aufgebohrt. Wohin wandert der Schwerpunkt?`,
  asks: (p) => {
    const x = w42(p);
    return [
      { k: 'a) V_1', unit: 'cm³', v: x.V1 }, { k: 'b) V_2', unit: 'cm³', v: x.V2 }, { k: 'c) x_s', unit: 'mm', v: x.xs, d: 1 },
      W('d) Der Schwerpunkt wandert', p.o[0], 'nach links, zum Bund', [
        ['nach rechts, zum Schaft', 'Das Bohren nimmt rechts vom Schwerpunkt mehr weg als links. Rechts wird die Buchse leichter.'],
        ['gar nicht, er bleibt gleich', 'Das wäre so, wenn der Schwerpunkt genau in der Mitte der Länge liegen würde.'],
      ]),
    ];
  },
  fehler: (p) => {
    const x = w42(p), q = Math.PI / 4000;
    return [
      { ask: 0, v: q * p.D1 ** 2 * p.b, msg: 'Die Bohrung fehlt. Hohlzylinder: V = π : 4 · (D² − d²) · l.' },
      { ask: 0, v: q * (p.D1 - p.d) ** 2 * p.b, msg: 'Zuerst einzeln quadrieren, dann abziehen: D² − d², nicht (D − d)².' },
      { ask: 0, v: x.V1 * 1000, msg: 'Das sind mm³. 1000 mm³ = 1 cm³.' },
      { ask: 1, v: q * p.D2 ** 2 * (p.L - p.b), msg: 'Auch durch den Schaft geht die Bohrung. Sie muss weg.' },
      { ask: 1, v: q * (p.D2 ** 2 - p.d ** 2) * p.L, msg: `Der Schaft ist nur ${p.L} − ${p.b} = ${p.L - p.b} mm lang.` },
      { ask: 2, v: (x.V1 * x.x1 + x.V2 * (p.L - p.b) / 2) / (x.V1 + x.V2), msg: `Alle Abstände ab der linken Stirnfläche messen: x_2 = ${p.b} + ${fmt((p.L - p.b) / 2)} mm.` },
      { ask: 2, v: p.L / 2, msg: 'Das ist die Mitte der Länge. Der dicke Bund zieht den Schwerpunkt nach links.' },
      { ask: 2, v: (x.x1 + x.x2) / 2, msg: 'Das ist der einfache Mittelwert. Die grosse Teilmasse zählt mehr: mit den Volumen rechnen.' },
    ];
  },
  tipps: () => ['Hohlzylinder: V = π : 4 · (D² − d²) · l. In cm rechnen gibt direkt cm³.', 'x_1 = b : 2 und x_2 = b + (L − b) : 2.', 'x_s = (V_1 · x_1 + V_2 · x_2) : (V_1 + V_2). d) Wo liegt die Mitte des weggebohrten Materials?'],
  loesung: (p) => {
    const x = w42(p), c = (n: number) => fmt(n / 10);
    return [
      `${OHNE}${eq(`${r('x_s')} = (V_1 · ${l('x_1')} + V_2 · ${l('x_2')}) : (V_1 + V_2)`)}`,
      `a) ${eq(`V_1 = π : 4 · ((${c(p.D1)} cm)² − (${c(p.d)} cm)²) · ${c(p.b)} cm = <b>${fmt(x.V1)} cm³</b>`)}`,
      `b) ${eq(`V_2 = π : 4 · ((${c(p.D2)} cm)² − (${c(p.d)} cm)²) · ${c(p.L - p.b)} cm = <b>${fmt(x.V2)} cm³</b>`)}`,
      `c) ${eq(`${l('x_1')} = ${fmt(x.x1)} mm`)}, ${eq(`${l('x_2')} = ${p.b} mm + ${fmt((p.L - p.b) / 2)} mm = ${fmt(x.x2)} mm`)}`,
      `${eq(`${r('x_s')} = (${fmt(x.V1)} · ${fmt(x.x1)} + ${fmt(x.V2)} · ${fmt(x.x2)}) : ${fmt(x.V1 + x.V2)} mm = ${r(`<b>${fmt(x.xs, 1)} mm</b>`)}`)}. In der Höhe liegt S auf der Achse, mitten in der Bohrung.`,
      `d) <b>Nach links.</b> Das weggebohrte Rohr hat seine Mitte bei ${fmt(p.L / 2)} mm. Das ist rechts vom Schwerpunkt.`,
    ];
  },
});

export const AP_HEBEL: Task[] = sauber([D39, D40, D41, D42]);
