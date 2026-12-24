// Bild-Erklärung Karte «Fügeverfahren»: fg1–fg5, fg55.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, line, ref } from '../../../core/draw/svg';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, f } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { konsole } from './probetest';
import { R1, bild, box, feld, hakenFedert, kraftDazu, pfad, richtig, ring, strich, t, tab, tm } from './erklaerung-bilder';

const ARTEN: B.Schluss[] = ['form', 'kraft', 'vorgespannt', 'stoff'];
const schlussTab = (g: number[] = []): Bild => tab([6, 250, 634], ['Art', 'Was hält die Teile?'], [['Formschluss', 'Formen greifen ineinander'], ['Kraftschluss', 'Reibung durch Pressen'], ['vorgespannt Form', 'zuerst Reibung, dann Form'], ['Stoffschluss', 'der Werkstoff selbst']], g);
const marke = (a: B.Schluss, b: Bild): Bild => (a === 'form' ? ring(b, 320, 70, 26) : a === 'kraft' ? feld(b, [180, 107, 280, 18]) : a === 'vorgespannt' ? ring(b, 320, 115, 130, 20) : ring(ring(b, 298, 120, 22), 342, 120, 22));
const S1: Record<B.Schluss, { stelle: string; regel: string; nah: B.Schluss; nein: string }> = {
  form: { stelle: 'Die grüne Passfeder steckt halb in der Welle und halb in der Nabe. Dreht die Welle, drückt die Seitenfläche der Feder auf die Nabe.', regel: 'Es braucht keine Reibung und keinen Klebstoff. Die Welle kann nur drehen, wenn die Nabe mitgeht. Die <b>Form</b> sperrt den Weg.', nah: 'kraft', nein: 'Beim Kraftschluss hält Reibung. Dafür müsste etwas die Teile zusammenpressen. Die Passfeder wirkt auch ohne Pressen.' },
  kraft: { stelle: 'Die Schraube presst die beiden Platten aufeinander. In der gelben Fuge entsteht Reibung. Sie hält gegen die magenta Kräfte.', regel: 'Lockerst du die Mutter, fällt die Presskraft weg. Dann rutschen die Platten. Also hält die <b>Reibungskraft</b>.', nah: 'form', nein: 'Beim Formschluss müsste ein Teil im Weg stehen, z. B. ein Stift. Hier hält die Reibung, bevor der Bolzen anliegt.' },
  vorgespannt: { stelle: 'Der grüne Keil ist auf einer Seite dicker. Beim Eintreiben klemmt er zwischen Welle und Nabe.', regel: 'Zuerst hält die Klemmung durch Reibung. Rutscht es trotzdem, liegt der Keil seitlich an. Dann trägt die Form.', nah: 'form', nein: 'Reiner Formschluss hat keine Vorspannung. Die Passfeder sitzt ohne Klemmen. Der Keil ist eingetrieben und klemmt.' },
  stoff: { stelle: 'In den Ecken sitzt Schweissgut. Es ist mit beiden Blechen verschmolzen. Eine Trennfuge gibt es dort nicht mehr.', regel: 'Die Teilchen halten sich gegenseitig fest: Kohäsion und Adhäsion. Lösen geht nur, wenn man die Naht zerstört.', nah: 'form', nein: 'Beim Formschluss könntest du die Teile auseinandernehmen. Bei der Schweissnaht musst du den Werkstoff trennen.' },
};

/** fg5: falsche Aussagen (Reihenfolge wie in aufgaben.ts). */
const F5: { muster: string; bild: Bild; pruefen: string; recht: string }[] = [
  { muster: 'Schraubenverbindung', bild: marke('kraft', () => B.schluss({ art: 'kraft', namen: true })), pruefen: 'Schau die Schraube an. Sie presst die Platten zusammen. Nichts ist verschmolzen oder verklebt.', recht: 'Richtig wäre: Eine Schraubenverbindung ist <b>kraftschlüssig</b>. Die Vorspannkraft erzeugt die Reibung.' },
  { muster: 'Unlösbare', bild: marke('stoff', () => B.schluss({ art: 'stoff', namen: true })), pruefen: 'Schau die Schweissnaht an. Willst du die Teile trennen, musst du die Naht aufschleifen.', recht: 'Richtig wäre: Unlösbare Verbindungen trennt man <b>nur durch Zerstören</b>. Ohne Zerstörung geht es bei lösbaren.' },
  { muster: 'Geschmierte', bild: feld(() => B.spannscheiben({}), [222, 68, 30, 164]), pruefen: 'Schau die roten Reibflächen an. Es gilt F_R = μ · F_N · n. Öl macht μ kleiner.', recht: 'Richtig wäre: Geschmierte Flächen übertragen <b>weniger</b> Reibungskraft. Trocken und rau ist besser.' },
  { muster: 'Keil', bild: marke('vorgespannt', () => B.schluss({ art: 'vorgespannt', namen: true })), pruefen: 'Schau den Keil an. Er klemmt zwischen zwei Teilen. Verschmolzen ist nichts.', recht: 'Richtig wäre: Der Keil wirkt <b>vorgespannt formschlüssig</b>. Zuerst hält Reibung, dann tragen die Seitenflächen.' },
];
const W5: [string, string][] = [
  ['Schweiss-', 'In allen drei Fällen hält der Stoff selbst, ohne Reibung und ohne Form.'],
  ['Passfeder', 'Sie steckt in zwei Nuten. Die Form nimmt die Nabe mit.'],
  ['Lösbare', 'Eine Schraube drehst du auf, und beide Teile bleiben ganz.'],
  ['Kraftschluss', 'Kraft heisst hier: Presskraft erzeugt Reibung.'],
  ['Schnapp', 'Der Haken biegt sich beim Einstecken weg und federt zurück.'],
  ['Feste', 'Bewegen sich die Teile gegeneinander, heisst die Verbindung beweglich.'],
];

/** Kosten pro Stück über der Stückzahl, schematisch. */
const kosten = (gelb?: 'klein' | 'gross'): Bild => bild(250, 'Kosten pro Stück über der Stückzahl', (s) => {
  if (gelb) box(s, gelb === 'klein' ? 82 : 400, 36, gelb === 'klein' ? 90 : 180, 170, '#ffe98a', { stroke: 'none' });
  for (const [x, y] of [[610, 206], [80, 16]]) line(s, 80, 206, x, y, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  const kurve = (d: string, c: string) => pfad(s, d, 'none', { stroke: c, 'stroke-width': 3.4 });
  kurve('M100,112 Q240,104 580,100', C.L); kurve('M120,40 Q150,158 580,176', C.V);
  t(s, 430, 88, 'schweissen', { fill: C.L }); t(s, 430, 158, 'giessen', { fill: C.V });
  t(s, 96, 26, 'Kosten pro Stück'); tm(s, 126, 236, 'wenige'); tm(s, 490, 236, 'viele Stück');
});
const block: Bild = bild(230, 'Konsole im vollen Block', (s) => {
  box(s, 170, 30, 260, 170, '#f6d5d0', { 'stroke-dasharray': '8 5' }); box(s, 170, 30, 26, 170); box(s, 170, 174, 260, 26);
  pfad(s, 'M196,70 L330,174 H196 Z', '#8fb6de');
  t(s, 330, 84, 'Späne', { fill: '#b3261e', 'font-weight': 700 }); t(s, 444, 190, 'Konsole'); t(s, 444, 50, 'voller Block');
});

export const VERFAHREN: SchrittMap = {
  fg1: (p) => {
    const a = p.art as B.Schluss, z = S1[a], b: Bild = () => B.schluss({ art: a, namen: true });
    return E([
      ['Such die Stelle, an der ein Teil das andere festhält. Frag dann: Was würde passieren, wenn ich an einem Teil ziehe oder drehe?', b],
      [z.stelle, marke(a, b)],
      [z.regel, schlussTab([ARTEN.indexOf(a)])],
      [`Die Verbindung ist <b>${richtig('fg1', p)}</b>.`, marke(a, b)],
      [z.nein, marke(z.nah, () => B.schluss({ art: z.nah, namen: true }))],
    ]);
  },
  fg2: (p) => {
    const FR = p.mu * p.FN * 1000 * p.n, k = `F_N = ${p.FN} kN`, b: Bild = () => B.spannscheiben({ FN: k });
    return E([
      [gegGes(`${f(k)}; μ = ${fmt(p.mu, 2)}; n = ${p.n} Reibflächen`, `${f('F_R')} in N`), b],
      ['Das Blatt ist eingeklemmt. Es berührt links die Anlage und rechts die Spannscheibe. An beiden Seiten reibt es. Darum n = 2.', feld(b, [222, 68, 14, 164], [238, 68, 14, 164])],
      [`Die Presskraft ${f('F_N')} wirkt auf jede Reibfläche voll. Sie wird nicht halbiert, denn Kraft und Gegenkraft sind gleich gross.`, hebe(kraftDazu(b, 100, 206, 188, 206, 'F_N', 60, 200), k)],
      [`Gesucht sind Newton. 1 kN sind 1000 N. ${eq(`${f('F_N')} = ${p.FN} kN = ${fmt(p.FN * 1000)} N`)}`, mitZeilen(b, [`F_N = ${fmt(p.FN * 1000)} N`])],
      [`Einsetzen: ${eq(`${f('F_R')} = ${fmt(p.mu, 2)} · ${fmt(p.FN * 1000)} N · ${p.n} = ${f(fmt(FR) + ' N')}`)}`, mitZeilen(b, [`F_R = ${fmt(p.mu, 2)} · ${fmt(p.FN * 1000)} N · ${p.n}`, `F_R = ${fmt(FR)} N`], R1)],
      [`Kontrolle: Eine Fläche allein gibt ${fmt(p.mu, 2)} · ${fmt(p.FN * 1000)} N = ${fmt(FR / 2)} N. Zwei Flächen geben ${fmt(FR / 2)} N + ${fmt(FR / 2)} N = ${fmt(FR)} N.`, feld(b, [222, 68, 14, 164])],
    ]);
  },
  fg3: (p) => {
    const FN = p.FR / (p.mu * p.n), b: Bild = () => B.spannscheiben({ FN: 'F_N = ?' });
    return E([
      [gegGes(`${f(`F_R = ${fmt(p.FR)} N`)}; μ = ${fmt(p.mu, 2)}; n = ${p.n} Reibflächen`, `${f('F_N')} in N`), hebe(b, 'F_N = ?')],
      ['Die Reibungskraft ist verlangt, die Presskraft gesucht. Du gehst also rückwärts. Auch hier reibt das Blatt an zwei Flächen.', feld(b, [222, 68, 14, 164], [238, 68, 14, 164])],
      [`Ausgangsformel: ${eq(`${f('F_R')} = μ · ${f('F_N')} · n`)}. ${f('F_N')} steht zwischen μ und n. Teile beide Seiten durch μ und durch n.`, mitZeilen(b, ['F_R = μ · F_N · n', 'F_N = F_R : (μ · n)'])],
      [`Zuerst die Klammer: ${eq(`${fmt(p.mu, 2)} · ${p.n} = ${fmt(p.mu * p.n, 2)}`)}`, mitZeilen(b, [`μ · n = ${fmt(p.mu * p.n, 2)}`])],
      [`Einsetzen: ${eq(`${f('F_N')} = ${fmt(p.FR)} N : ${fmt(p.mu * p.n, 2)} = ${f(fmt(FN) + ' N')}`)}`, mitZeilen(tausche(b, ['F_N = ?', `F_N = ${fmt(FN)} N`]), [`F_N = ${fmt(p.FR)} N : ${fmt(p.mu * p.n, 2)}`, `F_N = ${fmt(FN)} N`], R1)],
      [`Kontrolle rückwärts: ${fmt(p.mu, 2)} · ${fmt(FN)} N · ${p.n} = ${fmt(p.FR)} N. Und ${f('F_N')} ist viel grösser als ${f('F_R')}. Das passt, weil μ klein ist.`, tausche(b, ['F_N = ?', `F_N = ${fmt(FN)} N`])],
    ]);
  },
  fg4: (p) => {
    const b: Bild = () => B.schnapp({ loesbar: p.loesbar }), n: Bild = () => B.schnapp({ loesbar: p.loesbar, namen: true });
    return E([
      ['Stell dir vor, du ziehst den Haken nach oben wieder heraus. Welche Fläche der Nase stösst dann an das Blech?', kraftDazu(b, 291, 70, 291, 14, 'ziehen', 312, 34)],
      p.loesbar ? ['Oben an der Nase ist eine Schräge. Das Blech gleitet daran ab und drückt den Haken zur Seite. Er kommt frei.', strich(n, [298, 184, 320, 204])]
        : ['Oben an der Nase ist eine ebene Fläche (Planfläche). Sie liegt flach unter dem Blech. Nichts drückt den Haken zur Seite.', strich(n, [298, 192, 320, 192])],
      [`a) Die Verbindung ist <b>${richtig('fg4', p)}</b>.`, ring(n, 308, p.loesbar ? 210 : 206, p.loesbar ? 19 : 26)],
      [p.loesbar ? 'Unlösbar wäre sie mit einer Planfläche oben. Dann würde die Nase beim Ziehen verhaken.' : 'Lösbar wäre sie mit einer zweiten Schräge oben. Dann würde der Haken beim Ziehen ausfedern.', p.loesbar ? strich(() => B.schnapp({ loesbar: false, namen: true }), [298, 192, 320, 192]) : strich(() => B.schnapp({ loesbar: true, namen: true }), [298, 184, 320, 204])],
      ['b) Die Nase steht über den Lochrand vor. Beim Einstecken muss der Haken ausweichen und zurückfedern. Mindestens ein Teil braucht darum einen <b>elastischen Werkstoff</b>.', hakenFedert],
      ['Eine sehr harte Oberfläche hilft nicht: Harte Teile biegen sich schlecht und brechen eher. Üblich sind Kunststoff oder Federstahl.', hakenFedert],
    ]);
  },
  fg5: (p) => {
    const z = F5.find((x) => p.falsch[0].includes(x.muster))!, w = W5.find((x) => p.wahr[0].includes(x[0]))!;
    return E([
      ['Prüf jede Aussage einzeln mit der gleichen Frage: Was hält die Teile zusammen, und bekomme ich sie wieder heil auseinander?', schlussTab()],
      [z.pruefen, z.bild],
      [`Falsch ist: «<b>${richtig('fg5', p)}</b>»`, z.bild],
      [z.recht, schlussTab(z.muster === 'Keil' ? [2] : z.muster === 'Unlösbare' ? [3] : [1])],
      [`Gegenprobe mit einer wahren Aussage: «${p.wahr[0]}» ${w[1]}`, w[0] === 'Schnapp' ? hakenFedert : marke(w[0] === 'Schweiss-' ? 'stoff' : w[0] === 'Passfeder' ? 'form' : 'kraft', () => B.schluss({ art: w[0] === 'Schweiss-' ? 'stoff' : w[0] === 'Passfeder' ? 'form' : 'kraft', namen: true }))],
    ]);
  },
  fg55: (p) => {
    const b: Bild = () => konsole();
    return E([
      ['Schau die Form an: vier ebene Platten im rechten Winkel. Überleg bei jedem Verfahren zwei Dinge. Kann es diese Form? Was kostet das erste Stück?', b],
      ['a) Die Konsole ist eckig und hat Rippen. Möglich sind: <b>Giessen, aus Platten verschrauben oder aus dem Vollen fräsen</b>. Drehen geht nicht, das gibt nur runde Teile.', ring(ring(b, 202, 188, 44, 112), 332, 188, 44, 112)],
      [`b) Bei ${p.klein} Stück zählt, was man vorher bauen muss. <b>${richtig('fg55', p, 1)}</b>`, kosten('klein')],
      ['Aber Achtung: Beim Schweissen verziehen sich die Teile durch die Wärme. «Kein Verzug» ist also kein Vorteil.', b],
      [`c) Bei ${fmt(p.gross)} Stück zählt die Zeit pro Stück. Beim Schweissen bleibt sie gleich. <b>${richtig('fg55', p, 2)}</b>`, kosten('gross')],
      [`d) Vergleiche den vollen Block mit der fertigen Konsole. Das Rote muss weg. <b>${richtig('fg55', p, 3)}</b>`, block],
      ['Ungenau ist das Fräsen aber nicht. Es ist sogar genauer als Schweissen oder Giessen. Darum passt es für ein genaues Einzelstück.', block],
    ]);
  },
};
