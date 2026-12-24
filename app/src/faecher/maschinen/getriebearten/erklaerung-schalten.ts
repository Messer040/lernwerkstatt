// Bild-Erklärung: schaltbare Getriebe (g12–g18, g42, g43), kombiniertes Kupplungs-Getriebe (g19–g22), Darstellung (g23–g27, g56, g57).
import type { SchrittMap } from '../../../core/erklaerung';
import { formelZeile } from '../../../core/formel';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { antwort, bildVon, kasten, notiz, rahmen, ring, tafel, w, zahnkraft, zahnstoss } from './erklaerung-bilder';
import { drehzahlbild, drehzahlStufen, planDrei, type Paare } from './mw/bilder';
import { darstellung, kombiniert, KOMBI_STANDARD as KZ, kupplung, nAus, schieberad, Z_STANDARD, type PlanArt, type Stufe3 } from './schaltgetriebe';

type R4 = [number, number, number, number];
type Zs = [number, number][];
const U = ['₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈'];
const PAAR = ['z₁ und z₂', 'z₃ und z₄', 'z₅ und z₆'];

// Lage der Räder in schieberad() und kupplung()
const YA = 175, YB = 305, XS = [200, 330, 460];
const rad = (zs: Zs, i: number) => [(130 * zs[i][0]) / (zs[i][0] + zs[i][1]), (130 * zs[i][1]) / (zs[i][0] + zs[i][1])];
const paarBox = (st: number, zs: Zs = Z_STANDARD): R4 => { const [a, b] = rad(zs, st - 1); return [XS[st - 1] - 20, YA - a - 9, 40, 130 + a + b + 18]; };
export const blockBox = (st: number, zs: Zs = Z_STANDARD): R4 => { const r = Math.max(...[0, 1, 2].map((i) => rad(zs, i)[0])), x = XS[st - 1] - 45 * (st - 1); return [x - 21, YA - r - 9, 138, 2 * r + 18]; };
const kuppBox = (k: number): R4 => [XS[k - 1] - 48, YA - 33, 40, 66];
const obenBox = (k: number): R4 => { const [a] = rad(Z_STANDARD, k - 1); return [XS[k - 1] - 18, YA - a - 9, 36, 2 * a + 14]; };
const nach = (st: Stufe3): Stufe3 => (st === 3 ? 2 : ((st + 1) as Stufe3));

// Kombiniertes Getriebe
const KB = { riemen: [43, 276, 44, 180] as R4, k1: [386, 178, 38, 64] as R4, k2: [256, 178, 38, 64] as R4, z12: [411, 126, 38, 218] as R4, z34: [231, 161, 38, 218] as R4, z56: [151, 20, 38, 234] as R4, bremse: [70, 34, 34, 118] as R4, motor: [146, 388, 238, 68] as R4 };
const iK1 = (KZ.z2 / KZ.z1) * (KZ.z6 / KZ.z5), iK2 = (KZ.z4 / KZ.z3) * (KZ.z6 / KZ.z5);

// Drehzahlbild in darstellung(): Punkte auf Welle II
const punktX = (zs: Zs, i: number) => { const ns = zs.map(([a, b]) => Math.log(a / b)); return 505 + (95 / Math.max(...ns.map(Math.abs), Math.log(2))) * ns[i]; };
const RICHT = (a: number, b: number): [string, string, string] => (a < b ? ['links von', 'ins Langsame (i > 1)', 'kleines Rad treibt grosses Rad'] : a > b ? ['rechts von', 'ins Schnelle (i < 1)', 'grosses Rad treibt kleines Rad'] : ['senkrecht unter', 'gleich schnell (i = 1)', 'beide Räder sind gleich gross']);
const planBox = (art: PlanArt, zs: Zs, i: number): R4[] => {
  const [a, b] = zs[i], r1 = 30 + (60 * a) / (a + b), r2 = 30 + (60 * b) / (a + b), x = [110, 260][i];
  if (art === 'schieberad' && i === 1) return [[118, 95 - r1, 32, 2 * r1 + 10], [244, 215 - r2, 32, 2 * r2 + 10]];
  return [[x - 16, 95 - r1, 32, 130 + r1 + r2]];
};

export const SCHALT_SCHRITTE: SchrittMap = {
  g12: (p: { st: Stufe3 }) => {
    const b: Bild = () => schieberad(p.st, { fluss: false }), n = nach(p.st);
    return E([
      ['Suche zuerst, was sich bewegen lässt und was fest sitzt. Vergleiche dann: Welche Räder stehen genau übereinander?', b],
      ['Oben sitzen drei Räder auf einem gemeinsamen Block. Der Block gleitet auf der Keilwelle. Unten sitzt jedes Rad fest auf seiner Welle.', rahmen(b, blockBox(p.st))],
      [`a) Nur an einer Stelle steht ein oberes Rad genau über einem unteren. Dort berühren sich die Teilkreise. Es greifen ${antwort('g12', p, 0)}.`, rahmen(b, paarBox(p.st))],
      ['Nur dieses Paar überträgt Kraft. Der Weg geht vom Motor über das obere Rad auf das untere und dann zum Abtrieb.', () => schieberad(p.st)],
      [`b) Für ein anderes Paar muss der Block nach links oder rechts. Also: ${antwort('g12', p, 1)}. Hier steht er so, dass ${PAAR[n - 1]} greifen.`, rahmen(() => schieberad(n, { fluss: false }), paarBox(n))],
      ['Eine Kupplung am Losrad gibt es hier nicht. Kein Rad dreht lose auf der Welle. Das wäre ein Kupplungs-Getriebe, dort bleiben die Räder an ihrem Platz.', () => kupplung(p.st, { fluss: false })],
    ]);
  },

  g13: (p: { st: Stufe3 }) => {
    const b: Bild = () => kupplung(p.st, { fluss: false }), andere = ([1, 2, 3] as Stufe3[]).filter((x) => x !== p.st);
    return E([
      ['Alle Räder greifen schon ineinander. Die Stellung der Räder verrät also nichts. Schau auf die braunen Kupplungen.', b],
      ['Die oberen Räder laufen lose auf der Antriebswelle, wie auf einem Lager. Ohne Kupplung nimmt die Welle sie nicht mit.', rahmen(b, obenBox(1), obenBox(2), obenBox(3))],
      [`K${p.st} ist geschlossen: Beide Kupplungsscheiben liegen aneinander. Bei den anderen siehst du einen Spalt.`, rahmen(b, kuppBox(p.st))],
      [`a) K${p.st} verbindet z${U[2 * p.st - 2]} mit der Welle. Die Kraft geht darum über das Paar ${antwort('g13', p, 0)}.`, () => kupplung(p.st)],
      [`b) Die Abtriebswelle dreht. Ihre drei Räder sitzen fest und drehen mit. Sie treiben auch ${andere.map((k) => `z${U[2 * k - 2]}`).join(' und ')} an. Also drehen ${antwort('g13', p, 1)}.`, rahmen(() => kupplung(p.st), ...andere.map((k) => paarBox(k)))],
      ['«Nur die zwei Räder im Kraftfluss» ist falsch. Mitdrehen und Kraft übertragen ist nicht dasselbe. Die losen Räder drehen leer mit.', rahmen(() => kupplung(p.st), ...andere.map((k) => kuppBox(k)))],
    ]);
  },

  g14: (p) => {
    const S: Bild = () => schieberad(2, { fluss: false }), K: Bild = () => kupplung(2, { fluss: false });
    return E([
      ['Vergleiche die zwei Bauarten mit einer Frage: Was bewegt sich beim Schalten? Ein ganzes Rad oder nur eine Kupplung?', bildVon('g14', p)],
      [`a) «Alle Räder immer im Eingriff»: Hier haben alle drei Paare Kontakt. Das ist das ${antwort('g14', p, 0)}.`, rahmen(K, paarBox(1), paarBox(2), paarBox(3))],
      [`b) «Räder werden axial verschoben»: Hier gleitet der ganze Block auf der Welle. Das ist das ${antwort('g14', p, 1)}.`, rahmen(S, blockBox(2))],
      [`c) «Räder drehen lose»: Weil alle Paare greifen, müssen die nicht gewählten frei laufen können. Das ist das ${antwort('g14', p, 2)}.`, rahmen(K, obenBox(1), obenBox(3))],
      [`d) «Meist nur im Stillstand»: Beim Einschieben müssen Zähne in Lücken treffen. Drehen die Räder verschieden schnell, prallen sie aufeinander. Das ist das ${antwort('g14', p, 3)}.`, zahnstoss(true)],
      ['Warum bei d) nicht das Kupplungs-Getriebe? Seine Lamellenkupplung hat glatte Scheiben. Sie darf kurz rutschen und gleicht so die Drehzahlen an.', rahmen(K, kuppBox(2))],
    ]);
  },

  g15: (p: { st: Stufe3; zs: Zs; n1: number }) => {
    const [a, b] = p.zs[p.st - 1], i = b / a, n2 = (p.n1 * a) / b, zo = `z_${2 * p.st - 1}`, zu = `z_${2 * p.st}`;
    const B: Bild = () => schieberad(p.st, { zs: p.zs, zahlen: true }), O: Bild = () => schieberad(p.st, { zs: p.zs, zahlen: true, fluss: false });
    return E([
      [gegGes(`${v(`n_1 = ${p.n1} /min`)}, Paar ${PAAR[p.st - 1]} im Eingriff, ${zo} = ${a}, ${zu} = ${b}`, 'a) i, b) n_2'), O],
      [formelZeile([`i = ${zu} : ${zo}`, 'n_2 = n_1 : i']), O],
      [`Von sechs Rädern zählen nur zwei: das Paar, das genau übereinander steht. Die anderen Zähnezahlen brauchst du nicht.`, rahmen(O, paarBox(p.st, p.zs))],
      [`Der Motor treibt die obere Welle. Also ist ${zo} <b>treibend</b> und ${zu} <b>getrieben</b>. Für i gilt immer getrieben durch treibend.`, B],
      [`a) ${eq(`i = ${b} : ${a} ${w(i, 3)}`)}. ${i > 1 ? 'Das ist grösser als 1, also ins Langsame.' : 'Das ist kleiner als 1, also ins Schnelle.'}`, mitZeilen(B, [`i = ${zu} : ${zo} = ${b} : ${a} ${w(i, 3)}`], { resultat: true })],
      [`b) ${eq(`${v('n_2')} = ${p.n1} /min : (${b} : ${a}) = ${p.n1} /min · ${a} : ${b} ${w(n2)} /min`)}. Durch einen Bruch teilen heisst: mit dem Kehrwert malnehmen.`, mitZeilen(B, [`n_2 = ${p.n1} · ${a} : ${b} ${w(n2)} /min`], { resultat: true })],
      [`Kontrolle: Am Eingriff laufen oben und unten gleich viele Zähne vorbei. ${eq(`${p.n1} · ${a} = ${fmt(p.n1 * a)}`)} und ${eq(`${fmt(n2, 2)} · ${b} ${w(n2, 2)[0]} ${fmt(n2 * b)}`)} Zähne pro Minute.`, mitZeilen(rahmen(B, paarBox(p.st, p.zs)), [`oben ${p.n1} · ${a} = ${fmt(p.n1 * a)}`, `unten ${fmt(n2, 2)} · ${b} ${w(n2, 2)[0]} ${fmt(n2 * b)}`])],
    ]);
  },

  g16: (p: { zs: Zs; m: number }) => {
    const [[a, b], [c, d]] = p.zs, S = a + b, A = (p.m * S) / 2;
    const O = (st: Stufe3): Bild => () => schieberad(st, { zs: p.zs, fluss: false });
    const mitA = (t: string): Bild => notiz(rahmen(O(2), [560, YA - 2, 5, YB - YA + 4]), [548, 246, t, { fill: '#1d5a9e', 'text-anchor': 'end' }]);
    return E([
      [gegGes(`${l(`m = ${fmt(p.m)} mm`)} für alle Räder, z_1 = ${a}, z_2 = ${b}, z_3 = ${c}`, 'a) z_4, b) Achsabstand a'), O(2)],
      ['Beide Wellen liegen fest im Gehäuse. Ihr Abstand a bleibt gleich, egal welches Paar greift.', mitA('a')],
      ['In der ersten Stufe füllen z_1 und z_2 genau diesen Abstand. Halber Durchmesser oben plus halber Durchmesser unten gibt a.', rahmen(O(1), paarBox(1, p.zs))],
      ['In der zweiten Stufe müssen z_3 und z_4 denselben Abstand füllen. Bei gleichem Modul heisst das: gleiche Summe der Zähnezahlen.', rahmen(O(2), paarBox(2, p.zs))],
      [`a) Summe der ersten Stufe: ${eq(`${a} + ${b} = ${S}`)}. z_3 braucht davon ${c}. Der Rest bleibt für z_4: ${eq(`z_4 = ${S} − ${c} = ${d}`)}.`, mitZeilen(rahmen(O(2), paarBox(2, p.zs)), [`z_1 + z_2 = ${a} + ${b} = ${S}`, `z_4 = ${S} − ${c} = ${d}`], { resultat: true })],
      [`b) ${eq(`a = ${fmt(p.m)} mm · ${S} : 2 = ${l(`${fmt(A, 2)} mm`)}`)}. Geteilt durch 2, weil von jedem Rad nur der halbe Durchmesser zwischen den Wellen liegt.`, mitZeilen(mitA('a'), [`a = ${fmt(p.m)} · ${S} : 2 = ${fmt(A, 2)} mm`], { resultat: true })],
      [`Kontrolle mit der zweiten Stufe: ${eq(`d_3 = ${fmt(p.m * c, 2)} mm`)}, ${eq(`d_4 = ${fmt(p.m * d, 2)} mm`)}. Halbe Summe: ${eq(`(${fmt(p.m * c, 2)} + ${fmt(p.m * d, 2)}) : 2 = ${fmt(A, 2)} mm`)}. Gleicher Abstand.`, mitZeilen(rahmen(O(2), paarBox(2, p.zs)), [`(${fmt(p.m * c, 2)} + ${fmt(p.m * d, 2)}) : 2 = ${fmt(A, 2)} mm`])],
    ]);
  },

  g17: (p: { a: number; b: number }) => {
    const Z = p.a * p.b;
    const liste = Array.from({ length: p.a }, (_, i) => [`Block 1 auf ${i + 1}`, Array.from({ length: p.b }, (_, j) => `${i + 1}${'abcd'[j]}`).join(', '), `${p.b}`]);
    const kopf = ['1. Welle', 'Stellungen 2. Welle', 'Anzahl'], br = [180, 300, 100];
    return E([
      [gegGes(`Block 1 hat ${p.a} Räder, Block 2 hat ${p.b} Räder`, 'Anzahl verschiedener Drehzahlen am Abtrieb'), bildVon('g17', p)],
      [`Im Bild siehst du einen Block. Jede Stellung gibt genau eine Drehzahl. Block 1 allein liefert also ${p.a} Drehzahlen auf der nächsten Welle.`, () => drehzahlStufen([p.a])],
      [`Halte Block 1 in Stellung 1 fest. Block 2 kann jetzt ${p.b} Stellungen einnehmen. Das sind ${p.b} Drehzahlen.`, tafel([kopf, liste[0]], br, [1])],
      [`Dasselbe geht für jede Stellung von Block 1. Du bekommst ${p.a}-mal je ${p.b} Möglichkeiten.`, tafel([kopf, ...liste], br)],
      [`${eq(`Anzahl = ${p.a} · ${p.b} = ${Z}`)} Drehzahlen. Zähle die Punkte ganz unten im Bild nach: Es sind ${Z}.`, () => drehzahlStufen([p.a, p.b])],
      [`Addieren gäbe nur ${p.a + p.b}. Dann hättest du die Kombinationen vergessen. «Höchstens» steht im Text, weil zwei Kombinationen zufällig dieselbe Drehzahl geben können.`, mitZeilen(tafel([kopf, ...liste], br), [`${p.a} · ${p.b} = ${Z}, nicht ${p.a} + ${p.b}`], { resultat: true })],
    ]);
  },

  g18: (p) => E([
    ['Zwei Änderungen, zwei Fragen: Welche Kraft entsteht an schrägen Zähnen? Und was machen drehende Zähne beim Einschieben?', bildVon('g18', p)],
    ['a) Gerade Zähne: Die Kraft wirkt nur in Umfangsrichtung. Nichts drückt das Rad zur Seite.', zahnkraft(false)],
    ['Schräge Zähne: Die Kraft steht rechtwinklig zum Zahn, also schräg. Ein Teil davon zeigt in Achsrichtung. Das ist die Axialkraft.', zahnkraft(true)],
    [`Der Block ist verschiebbar und gibt dieser Kraft nach. Also: ${antwort('g18', p, 0)}.`, notiz(rahmen(() => schieberad(3, { fluss: false }), blockBox(3)), [336, 112, '← Axialkraft →', { fill: '#c2185b', 'text-anchor': 'end', 'font-size': 19 }])],
    [`b) Bei voller Drehzahl laufen die Zähne schnell aneinander vorbei. Beim Einschieben treffen Zahnköpfe auf Zahnköpfe. Also: ${antwort('g18', p, 1)}.`, zahnstoss(true)],
    ['Im Stillstand kann man das Rad so drehen, dass Zahn in Lücke steht. Dann gleitet der Block hinein. Weich im Lauf schalten geht nur mit Reibkupplungen, und die fehlen hier.', zahnstoss(false)],
  ]),

  g19: (p: { k: 1 | 2 }) => {
    const b: Bild = () => kombiniert(p.k, { fluss: false }), F: Bild = () => kombiniert(p.k), k1 = p.k === 1;
    const [za, zb, zc, zd] = k1 ? ['z₁', 'z₂', 'z₃', 'z₄'] : ['z₃', 'z₄', 'z₁', 'z₂'];
    return E([
      ['Beginne beim Motor unten und geh Teil für Teil weiter bis zur Spindel oben. Frage an jeder Stelle: Was nimmt das nächste Teil mit?', b],
      [`b) gleich zuerst, denn so beginnt der Weg: Zwischen Motor und Antriebswelle sitzt ${antwort('g19', p, 1)}.`, rahmen(b, KB.riemen)],
      [`Auf der Antriebswelle sitzen z₁ und z₃ fest. Beide drehen ihr Gegenrad auf der Zwischenwelle. Dort laufen z₂ und z₄ aber lose.`, rahmen(b, KB.z12, KB.z34)],
      [`K${p.k} ist zu. Sie verbindet ${zb} mit der Zwischenwelle. Die Kraft geht über ${za} und ${zb}.`, rahmen(b, k1 ? KB.k1 : KB.k2)],
      ['Von der Zwischenwelle zur Spindel gibt es nur einen Weg: z₅ treibt z₆. Dieses Paar ist immer dabei.', rahmen(b, KB.z56)],
      [`a) Der ganze Weg läuft also über ${antwort('g19', p, 0)}.`, F],
      [`${zc} und ${zd} drehen zwar mit, aber leer. K${k1 ? 2 : 1} ist offen. «Nur z₅/z₆» geht nicht: Ohne ein erstes Paar kommt nichts auf die Zwischenwelle.`, rahmen(F, k1 ? KB.k2 : KB.k1)],
    ]);
  },

  g20: (p: { nmin: number; nmax: number; r: [number, number] }) => {
    const iR = p.r[1] / p.r[0], i56 = KZ.z6 / KZ.z5, g1 = iR * iK1, g2 = iR * iK2;
    const O: Bild = () => kombiniert(null, { zahlen: true }), F = (k: 1 | 2): Bild => () => kombiniert(k, { zahlen: true });
    const zeile = (n: number, g: number) => `${n} : ${fmt(g, 4)} ≈ ${fmt(n / g, 1)} /min`;
    return E([
      [gegGes(`Motor ${v(`${p.nmin} bis ${p.nmax} /min`)}, Riemenscheiben ${l(`${p.r[0]} mm`)} (Motor) und ${l(`${p.r[1]} mm`)}, Zähnezahlen im Bild`, 'Drehzahlbereich der Spindel mit K1 und mit K2'), O],
      ['Vom Motor bis zur Spindel liegen drei Übersetzungen hintereinander: Riemen, eine Zahnradstufe, dann z₅/z₆. Alle drei werden multipliziert.', rahmen(O, KB.riemen, KB.z56)],
      [`Zwei davon sind immer gleich. Riemen: ${eq(`i_R = ${p.r[1]} : ${p.r[0]} = ${fmt(iR)}`)}. Letztes Paar: ${eq(`i_56 = 60 : 28 ${w(i56, 3)}`)}.`, mitZeilen(rahmen(O, KB.riemen, KB.z56), [`i_R = ${fmt(iR)}   i_56 ${w(i56, 3)}`])],
      [`K1 geschlossen: z₁ treibt z₂, ${eq('i = 60 : 20 = 3')}. Zusammen: ${eq(`i_ges = ${fmt(iR)} · 3 · 60 : 28 ${w(g1, 4)}`)}.`, mitZeilen(F(1), [`K1: i_ges ${w(g1, 4)}`], { resultat: true })],
      [`Durch i_ges teilen, einmal für den langsamsten und einmal für den schnellsten Motor: ${eq(zeile(p.nmin, g1))} und ${eq(zeile(p.nmax, g1))}.`, mitZeilen(F(1), [zeile(p.nmin, g1), zeile(p.nmax, g1)])],
      [`K2 geschlossen: z₃ treibt z₄, ${eq(`i = 32 : 48 ${w(32 / 48, 3)}`)}. Zusammen: ${eq(`i_ges = ${fmt(iR)} · 32 : 48 · 60 : 28 ${w(g2, 4)}`)}.`, mitZeilen(F(2), [`K2: i_ges ${w(g2, 4)}`], { resultat: true })],
      [`Wieder teilen: ${eq(zeile(p.nmin, g2))} und ${eq(zeile(p.nmax, g2))}.`, mitZeilen(F(2), [zeile(p.nmin, g2), zeile(p.nmax, g2)])],
      [`Kontrolle: Der Riemen und z₅/z₆ sind in beiden Bereichen gleich. K2 muss also ${eq('3 : (32 : 48) = 4,5')}-mal schneller sein. ${eq(`${fmt(p.nmin / g1, 2)} · 4,5 ≈ ${fmt(p.nmin / g2, 1)}`)}. Das passt.`, tafel([['Kupplung', 'n_min in 1/min', 'n_max in 1/min'], ['K1', fmt(p.nmin / g1, 1), fmt(p.nmax / g1, 1)], ['K2', fmt(p.nmin / g2, 1), fmt(p.nmax / g2, 1)]], [140, 200, 200])],
    ]);
  },

  g21: (p: { langsam: boolean; nS: number }) => {
    const O: Bild = () => kombiniert(null, { zahlen: true }), n1 = p.nS * iK1, n2 = p.nS * iK2, k = p.langsam ? 1 : 2, nM = p.langsam ? n1 : n2;
    const drin = (n: number) => (n < 500 ? 'zu langsam' : n > 3000 ? 'zu schnell' : 'passt');
    const T = (g: number[]) => tafel([['Kupplung', 'nötig am Motor', '500 bis 3000 /min?'], ['K1', `${fmt(n1)} /min`, drin(n1)], ['K2', `${fmt(n2)} /min`, drin(n2)]], [130, 210, 230], g);
    return E([
      [gegGes(`Motor 500 bis 3000 /min, i_R = 1, an der Spindel ${v(`n_S = ${p.nS} /min`)}`, 'a) Kupplung, b) Motordrehzahl n_M'), O],
      ['Diesmal rechnest du rückwärts: von der Spindel zum Motor. Vorwärts teilt man durch i. Rückwärts multipliziert man also mit i.', rahmen(O, KB.motor)],
      [`Mit K1: ${eq(`i_ges = 60 : 20 · 60 : 28 ${w(iK1, 4)}`)}. Nötig am Motor: ${eq(`n_M = ${p.nS} · ${fmt(iK1, 4)} ${w(n1)} /min`)}.`, mitZeilen(() => kombiniert(1, { zahlen: true }), [`${p.nS} · ${fmt(iK1, 4)} ${w(n1)} /min`])],
      [`Mit K2: ${eq(`i_ges = 32 : 48 · 60 : 28 ${w(iK2, 4)}`)}. Nötig am Motor: ${eq(`n_M = ${p.nS} · ${fmt(iK2, 4)} ${w(n2)} /min`)}.`, mitZeilen(() => kombiniert(2, { zahlen: true }), [`${p.nS} · ${fmt(iK2, 4)} ${w(n2)} /min`])],
      [`a) Vergleiche mit dem Bereich des Motors. Nur ${antwort('g21', p, 0)} liegt zwischen 500 und 3000 /min.`, T([k])],
      [`b) Der Motor muss mit ${eq(v(`n_M ${w(nM)} /min`))} drehen.`, mitZeilen(() => kombiniert(k, { zahlen: true }), [`K${k} zu, n_M ${w(nM)} /min`], { resultat: true })],
      [`Kontrolle vorwärts über die Zähne: ${eq(`${fmt(nM)} · ${k === 1 ? '20 : 60' : '48 : 32'} · 28 : 60 ≈ ${p.nS} /min`)}. Die andere Kupplung wäre ${drin(k === 1 ? n2 : n1)}.`, T([k])],
    ]);
  },

  g22: (p) => E([
    ['Stufenlos ist schon der Motor. Frage dich darum: Was fehlt dem Motor bei kleiner Drehzahl, und was ändert eine Übersetzung?', bildVon('g22', p)],
    ['Mit K1 geht es stark ins Langsame. Die Spindel dreht langsam. Dafür steigt das Drehmoment im gleichen Verhältnis.', rahmen(() => kombiniert(1), KB.k1)],
    ['Mit K2 geht es nur wenig ins Langsame. Die Spindel dreht schneller, hat aber weniger Drehmoment.', rahmen(() => kombiniert(2), KB.k2)],
    [`a) Darum: ${antwort('g22', p, 0)}. Mit den Zähnezahlen aus dem Getriebe und einem Riemen 1 : 1 siehst du den Unterschied.`, tafel([['Kupplung', 'i', 'Spindel gegenüber Motor'], ['K1', fmt(iK1), `${fmt(iK1)}-mal mehr M`], ['K2', fmt(iK2), `${fmt(iK2)}-mal mehr M`]], [130, 110, 300], [1])],
    ['«Stufenlos verstellbar» machen die Zahnräder nicht. Ein Radpaar hat feste Zähnezahlen, also ein festes i. Stufenlos ist der Motor.', rahmen(() => kombiniert(1), KB.motor)],
    [`b) Oben links sitzt eine Scheibe mit Bremszange auf der Spindel. Reibung bremst die drehende Masse ab. Zweck: ${antwort('g22', p, 1)}.`, rahmen(() => kombiniert(null), KB.bremse)],
  ]),

  g23: (p: { zs: Zs; art: PlanArt }) => {
    const D: Bild = () => darstellung(p.art, p.zs, { zeige: ['drehzahl'], titel: 'Drehzahlbild' });
    const teil = (i: number) => { const [a, b] = p.zs[i], [wo, was] = RICHT(a, b); return [`${'ab'[i]}) n${U[i]} liegt ${wo} nₐ. Also ${antwort('g23', p, i)}.`, was] as const; };
    return E([
      ['Lies das Bild wie eine Skala. Oben steht der Start nₐ. Gehe jeder schrägen Linie nach unten nach. Wo kommst du an?', D],
      ['Die waagrechte Lage zeigt die Drehzahl. Rechts ist schneller, links ist langsamer. Denk dir unter nₐ eine senkrechte Hilfslinie.', rahmen(D, [502, 108, 6, 104])],
      [teil(0)[0], ring(D, [punktX(p.zs, 0), 220, 15])],
      [teil(1)[0], ring(D, [punktX(p.zs, 1), 220, 15])],
      [`Kontrolle mit den Zähnezahlen: ${p.zs.map(([a, b], i) => `Paar ${i + 1}: ${eq(`i = ${b} : ${a} ${w(b / a)}`)}`).join(', ')}. Über 1 heisst langsamer, unter 1 schneller. Das Bild zeigt ein Beispiel mit nₐ = 1000 /min.`, () => darstellung(p.art, p.zs, { zeige: ['drehzahl'], titel: 'Drehzahlbild', werte: true })],
      ['Die Länge oder Steilheit der Linie allein sagt noch nichts. Entscheidend ist die Richtung: nach links langsamer, nach rechts schneller, senkrecht gleich.', rahmen(D, [502, 108, 6, 104])],
    ]);
  },

  g24: (p: { zs: Zs; art: PlanArt; nA: number }) => {
    const n = nAus(p.nA, p.zs), z: ('plan' | 'drehzahl')[] = ['plan', 'drehzahl'];
    const B: Bild = () => darstellung(p.art, p.zs, { zeige: z, nA: p.nA }), W: Bild = () => darstellung(p.art, p.zs, { zeige: z, nA: p.nA, werte: true });
    const re = (i: number) => `n${U[i]} = ${p.nA} · ${p.zs[i][0]} : ${p.zs[i][1]} ${w(n[i])} /min`;
    const rich = (i: number) => { const [a, b] = p.zs[i], [wo, , r] = RICHT(a, b); return `n${U[i]} ${wo} nₐ (${r})`; };
    return E([
      [gegGes(`${v(`nₐ = ${p.nA} /min`)}, z₁ = ${p.zs[0][0]}, z₂ = ${p.zs[0][1]}, z₃ = ${p.zs[1][0]}, z₄ = ${p.zs[1][1]}`, 'n₁ und n₂ auf Welle II'), B],
      [formelZeile(['n₁ = nₐ · z₁ : z₂', 'n₂ = nₐ · z₃ : z₄']), B],
      ['Welle I treibt immer. Darum stehen z₁ und z₃ oben im Bruch: treibend durch getrieben. Es ist immer nur ein Paar geschaltet.', rahmen(B, [14, 84, 40, 20])],
      [`Erste Stellung, Paar z₁/z₂: ${eq(re(0))}.`, mitZeilen(rahmen(B, ...planBox(p.art, p.zs, 0)), [re(0)], { resultat: true })],
      [`Zweite Stellung, Paar z₃/z₄: ${eq(re(1))}.${p.art === 'schieberad' ? ' Dazu rückt der Block nach rechts, bis z₃ über z₄ steht.' : ' Dazu geht die Schaltmuffe nach rechts.'}`, mitZeilen(rahmen(B, ...planBox(p.art, p.zs, 1)), [re(1)], { resultat: true })],
      [`Kontrolle am Drehzahlbild: ${rich(0)}, ${rich(1)}. Das passt zu ${fmt(n[0])} und ${fmt(n[1])} /min gegenüber ${p.nA} /min.`, ring(W, [punktX(p.zs, 0) - 360, 565, 14], [punktX(p.zs, 1) - 360, 565, 14])],
    ]);
  },

  g25: (p: { zs: Zs; art: PlanArt; welche: 0 | 1 }) => {
    const B = bildVon('g25', p), i = p.welche, x = [110, 260][i], y = 378 + 50 * i;
    return E([
      ['Jede blaue Linie unten ist <b>ein</b> Weg der Kraft, von links nach rechts. Such die Linie, nach der gefragt ist.', B],
      [`Hier ist es die Linie, an deren Ende n${U[i]} steht.`, rahmen(B, [34, y - 8, 346, 42])],
      ['Folge ihr. Zuerst läuft sie oben: Die Kraft ist auf Welle I. Dann springt sie nach unten: Jetzt ist die Kraft auf Welle II.', ring(B, [x, y + 12, 20])],
      [`Geh von der Stufe senkrecht hinauf in den Getriebeplan. Dort liegt das Radpaar. a) n${U[i]} läuft über ${antwort('g25', p, 0)}.`, rahmen(B, ...(p.art === 'schieberad' && i === 1 ? planBox(p.art, p.zs, 1) : planBox(p.art, p.zs, i)))],
      [`b) Die Stufe bedeutet: ${antwort('g25', p, 1)}. Das geschieht im Zahneingriff.`, ring(B, [x, y + 12, 20])],
      ['Gebremst wird dort nichts. Und «beide Paare» geht nie: Dann hätte die Linie zwei Stufen, und das Getriebe wäre blockiert.', rahmen(B, [34, 370, 346, 42], [34, 420, 346, 42])],
    ]);
  },

  g26: (p) => {
    const B = bildVon('g26', p), PL: R4 = [14, 12, 340, 318], DZ: R4 = [8, 350, 282, 298], KF: R4 = [14, 664, 372, 138];
    return E([
      ['Lies zuerst die Frage und such das Stichwort: Geht es um ein Bauteil, um das Tempo oder um den Weg der Kraft?', B],
      [`a) «Schneller oder langsamer» ist eine Frage nach dem Tempo. Rechts = schneller, links = langsamer. Das zeigt das ${antwort('g26', p, 0)}.`, rahmen(B, DZ)],
      [`b) «Über welches Radpaar läuft …» ist eine Frage nach dem Weg. Die Stufe in der Linie liegt genau beim Radpaar. Das zeigt das ${antwort('g26', p, 1)}.`, rahmen(B, KF)],
      [`c) Die Schaltmuffe ist ein Bauteil. Bauteile sind nur im ${antwort('g26', p, 2)} gezeichnet.`, rahmen(B, PL)],
      ['Mit dem Getriebeplan allein könntest du a) auch lösen. Dort musst du aber zuerst mit den Zähnezahlen rechnen. Das Drehzahlbild zeigt es auf einen Blick.', tafel([['Bild', 'beantwortet'], ['Getriebeplan', 'Wo sitzt welches Teil?'], ['Drehzahlbild', 'Wie schnell?'], ['Kraftflussbild', 'Über welchen Weg?']], [220, 300])],
    ]);
  },

  g27: (p) => {
    const zs: Zs = [[30, 60], [60, 30]], D = bildVon('g27', p);
    return E([
      ['Lenas Aussage hat zwei Teile: «n₂ liegt rechts» und «also langsamer». Prüfe beide Teile einzeln am Bild.', D],
      ['Teil 1: Der Punkt n₂ liegt wirklich rechts von nₐ. Das stimmt.', ring(D, [punktX(zs, 1), 220, 15])],
      ['Teil 2: Lies die Beschriftung unten. Der Pfeil nach rechts heisst «schneller». Lenas Schluss ist also verkehrt.', rahmen(D, [512, 270, 110, 30])],
      [`Richtig ist: ${antwort('g27', p)}.`, mitZeilen(ring(D, [punktX(zs, 1), 220, 15]), ['n₂ rechts von nₐ: schneller'], { resultat: true })],
      ['«Gleich schnell» wäre eine senkrechte Linie. Die Länge der Linie zählt nicht, nur ihre Richtung. n₁ zeigt den Gegenfall: links, also langsamer.', ring(D, [punktX(zs, 0), 220, 15])],
    ]);
  },

  g42: (p: { zs: Zs; P: number; n1: number; eta: number }) => {
    const i = p.zs.map(([a, b]) => b / a), iG = Math.max(...i), st = (i.indexOf(iG) + 1) as Stufe3, [za, zb] = p.zs[st - 1];
    const n2 = p.n1 / iG, ns = n2 / 60, P2 = p.P * p.eta, M2 = (P2 * 1000) / (2 * Math.PI * ns), M1 = (p.P * 1000) / (2 * Math.PI * (p.n1 / 60));
    const O: Bild = () => schieberad(2, { zs: p.zs, zahlen: true, fluss: false }), F: Bild = () => schieberad(st, { zs: p.zs, zahlen: true });
    return E([
      [gegGes(`${v(`P_1 = ${p.P} kW`)}, ${v(`n_1 = ${p.n1} /min`)}, η = ${fmt(p.eta)}, Zähnezahlen im Bild`, 'a) i_1, i_2, i_3; bei grösster Übersetzung b) n_2, c) P_2, d) M_2'), O],
      [`a) Oben treibt, unten wird getrieben. Für jedes Paar unten durch oben: ${p.zs.map(([a, b], k) => eq(`i_${k + 1} = ${b} : ${a} ${w(i[k])}`)).join(', ')}.`, mitZeilen(O, p.zs.map(([a, b], k) => `i_${k + 1} = ${b} : ${a} ${w(i[k])}`))],
      [`Am grössten ist i_${st}. Hier treibt das kleinste Rad das grösste. Schiebe den Block in diese Stellung. Ab jetzt zählt nur noch dieses Paar.`, rahmen(F, paarBox(st, p.zs))],
      [`b) Ins Langsame wird geteilt: ${eq(`${v('n_2')} = ${p.n1} : (${zb} : ${za}) = ${p.n1} · ${za} : ${zb} ${w(n2, 2)} /min`)}.`, mitZeilen(F, [`n_2 = ${p.n1} · ${za} : ${zb} ${w(n2, 2)} /min`], { resultat: true })],
      [`c) Ein Teil der Leistung wird zu Wärme. Am Abtrieb bleibt: ${eq(`${v('P_2')} = ${p.P} kW · ${fmt(p.eta)} = ${v(`${fmt(P2, 2)} kW`)}`)}. Die Zähnezahlen spielen dafür keine Rolle.`, mitZeilen(F, [`P_2 = ${p.P} · ${fmt(p.eta)} = ${fmt(P2, 2)} kW`], { resultat: true })],
      [`Einheiten für d): ${eq(`P_2 = ${fmt(P2 * 1000)} W`)} und ${eq(`n_2 = ${fmt(n2, 2)} : 60 ${w(ns, 3)} 1/s`)}. Nur so kommt N·m heraus.`, mitZeilen(F, [`${fmt(P2, 2)} kW = ${fmt(P2 * 1000)} W`, `${fmt(n2, 2)} /min ${w(ns, 3)} 1/s`])],
      [`d) ${eq(`${m('M_2')} = ${fmt(P2 * 1000)} W : (2 · π · ${fmt(ns, 3)} 1/s) ≈ ${m(`${fmt(M2)} N·m`)}`)}.`, mitZeilen(F, [`M_2 = ${fmt(P2 * 1000)} : (2 · π · ${fmt(ns, 3)})`, `M_2 ≈ ${fmt(M2)} N·m`], { resultat: true })],
      [`Kontrolle über den Motor: ${eq(`M_1 = ${p.P * 1000} W : (2 · π · ${fmt(p.n1 / 60, 2)} 1/s) ≈ ${fmt(M1)} N·m`)}. Mal ${fmt(iG)} und mal ${fmt(p.eta)} gibt etwa ${fmt(M2)} N·m. Beide Wege führen zum gleichen Wert.`, mitZeilen(F, ['M_1 · i · η ≈ M_2'])],
    ]);
  },

  g43: (p) => {
    const K: Bild = () => kupplung(2);
    return E([
      ['Der Unterschied liegt im Schluss: Reibschluss oder Formschluss. Frage dich: Darf die Kupplung beim Einschalten kurz rutschen?', bildVon('g43', p)],
      ['Vor dem Schalten drehen Welle und Losrad verschieden schnell. Diesen Unterschied muss die Kupplung überbrücken.', rahmen(() => kupplung(null), kuppBox(1), kuppBox(2), kuppBox(3))],
      [`a) Glatte Lamellen dürfen kurz rutschen. Dabei gleichen sich die Drehzahlen an. Unter Last schaltet man also ${antwort('g43', p, 0)}.`, rahmen(K, kuppBox(2))],
      [`b) Eine Zahnkupplung kann nicht rutschen. Bei verschiedenen Drehzahlen treffen Zähne auf Zähne. Ohne Synchronisierung schaltet man sie darum ${antwort('g43', p, 1)}.`, zahnstoss(true, { links: 'Schaltmuffe', rechts: 'Rad' })],
      ['Auch bei halber Motordrehzahl bleiben Rad und Welle verschieden schnell. Nur der Gleichlauf hilft, nicht das langsamere Drehen.', tafel([['Zustand', 'Zahnkupplung einschalten?'], ['volle Drehzahl', 'nein, Zähne prallen'], ['halbe Drehzahl', 'nein, Zähne prallen'], ['Stillstand', 'ja'], ['gleiche Drehzahl', 'ja']], [220, 310], [3, 4])],
      [`c) Die Synchronisierung stellt diesen Gleichlauf her und gibt erst dann den Weg frei: ${antwort('g43', p, 2)}.`, zahnstoss(false, { links: 'Schaltmuffe', rechts: 'Rad' })],
      ['«Bis alles stillsteht» wäre im Auto unbrauchbar. Du schaltest ja während der Fahrt. «Synchron» heisst gleich schnell, nicht stehend.', kasten(['ungleich', 'angleichen', 'Gleichlauf', 'einrasten'], 2)],
    ]);
  },

  g56: (p: { nA: number; s1: Paare; s2: Paare }) => {
    const n2 = p.s1.map(([a, b]) => (p.nA * a) / b), B: Bild = () => planDrei(p.nA, [p.s1, p.s2]);
    const n3 = (i: number, j: number) => (n2[i] * p.s2[j][0]) / p.s2[j][1];
    // Räder: Stufe k, Paar j: treibendes Rad im Block, getriebenes fest darunter
    const X = [[185, 221, 251, 287], [345, 381, 411, 447]], Y = [135, 247, 359];
    const box = (k: number, j: number): R4[] => { const g = [p.s1, p.s2][k][j], r = (z: number) => (112 * z) / (g[0] + g[1]) + 9, xa = X[k][1 + j], xb = X[k][j ? 3 : 0]; return [[xa - 18, Y[k] - r(g[0]), 36, 2 * r(g[0])], [xb - 18, Y[k + 1] - r(g[1]), 36, 2 * r(g[1])]]; };
    const st1 = (i: number) => `${p.nA} · ${p.s1[i][0]} : ${p.s1[i][1]} ${w(n2[i])} /min`;
    const ket = (i: number, j: number) => `${p.nA} · ${p.s1[i][0]} : ${p.s1[i][1]} · ${p.s2[j][0]} : ${p.s2[j][1]} ${w(n3(i, j))}`;
    const alle: [number, number][] = [[0, 0], [0, 1], [1, 0], [1, 1]], ns = alle.map(([i, j]) => n3(i, j)).sort((a, b) => a - b);
    return E([
      [gegGes(`${v(`n_a = ${p.nA} /min`)}, zwei Schieberadblöcke, Zähnezahlen im Bild`, 'die vier Drehzahlen n_1 bis n_4 auf Welle III'), B],
      ['Der erste Block sitzt auf Welle I, der zweite auf Welle II. Jeder kann nach links oder nach rechts. Teile die Aufgabe darum in zwei Stufen.', rahmen(B, [203, 60, 66, 150], [363, 172, 66, 150])],
      [`Block 1 nach links: z_1 greift in z_2. Welle II dreht mit ${eq(st1(0))}.`, mitZeilen(rahmen(B, ...box(0, 0)), [`n_II = ${st1(0)}`], { resultat: true })],
      [`Block 1 nach rechts: z_3 greift in z_4. Welle II dreht mit ${eq(st1(1))}. Mehr Möglichkeiten gibt es auf Welle II nicht.`, mitZeilen(rahmen(B, ...box(0, 1)), [`n_II = ${st1(1)}`], { resultat: true })],
      ['Trage diese zwei Werte ins Drehzahlbild ein. Welle I oben, Welle II darunter. Rechts ist schneller.', () => drehzahlbild(p.nA, [p.s1])],
      [`Weiter von der ersten Drehzahl, zuerst über z_5/z_6, dann über z_7/z_8: ${eq(`n_1 = ${ket(0, 0)} /min`)}, ${eq(`n_2 = ${ket(0, 1)} /min`)}.`, mitZeilen(rahmen(B, ...box(1, 0)), [`n_1 = ${ket(0, 0)}`, `n_2 = ${ket(0, 1)}`])],
      [`Dasselbe mit der zweiten Drehzahl von Welle II: ${eq(`n_3 = ${ket(1, 0)} /min`)}, ${eq(`n_4 = ${ket(1, 1)} /min`)}.`, mitZeilen(rahmen(B, ...box(1, 1)), [`n_3 = ${ket(1, 0)}`, `n_4 = ${ket(1, 1)}`])],
      [`Kontrolle am fertigen Drehzahlbild: ${eq('2 · 2 = 4')} Punkte auf Welle III, von ${fmt(ns[0])} bis ${fmt(ns[3])} /min. Linien desselben Radpaars zeigen immer auf dieselbe Seite.`, () => drehzahlbild(p.nA, [p.s1, p.s2])],
    ]);
  },

  g57: (p: { st: number[] }) => {
    const B = bildVon('g57', p), Z = p.st.reduce((a, b) => a * b, 1), neu = [p.st[0] + 1, ...p.st.slice(1)], Zn = neu.reduce((a, b) => a * b, 1), R = ['I', 'II', 'III', 'IV', 'V'];
    const T = (st: number[]) => tafel([['zwischen Welle', 'Radpaare', 'Drehzahlen danach'], ...st.map((k, i) => [`${R[i]} und ${R[i + 1]}`, `${k}`, `${st.slice(0, i + 1).reduce((a, b) => a * b, 1)}`])], [200, 140, 230], [st.length]);
    const eins = p.st.includes(1);
    return E([
      [gegGes(`${p.st.length + 1} Wellen, Getriebeplan im Bild`, 'a) Anzahl Drehzahlen, b) Anzahl mit einem Paar mehr im ersten Block, c) Wirkung eines einzelnen Paars'), B],
      ['Zähle nicht die Räder. Zähle zwischen je zwei Wellen die möglichen Radpaare. Ein Block mit blauem Pfeil hat mehrere, ohne Pfeil gibt es nur eines.', tafel([['zwischen Welle', 'Radpaare'], ...p.st.map((k, i) => [`${R[i]} und ${R[i + 1]}`, `${k}`])], [240, 160])],
      [`Zeichne das Drehzahlbild in der Reihenfolge der Wellen. Erste Stufe: ${p.st[0]} Paare geben ${p.st[0]} Drehzahlen auf Welle II. (Liegt Welle I im Plan unten, beginnst du auch unten.)`, () => drehzahlStufen(p.st.slice(0, 1))],
      [`Jede davon verzweigt sich in der nächsten Stufe wieder. Hier: ${eq(`${p.st[0]} · ${p.st[1]} = ${p.st[0] * p.st[1]}`)} Drehzahlen auf Welle III. Darum multiplizieren.`, () => drehzahlStufen(p.st.slice(0, 2))],
      [`a) Über alle Stufen: ${eq(`Z = ${p.st.join(' · ')} = ${Z}`)} Drehzahlen.`, () => drehzahlStufen(p.st)],
      [`b) Der erste Block hat neu ${neu[0]} statt ${p.st[0]} Paare: ${eq(`Z = ${neu.join(' · ')} = ${Zn}`)} Drehzahlen.`, T(neu)],
      [`c) Ein einzelnes Paar ${eins ? 'siehst du hier zwischen zwei Wellen. Es' : ''} zählt als Faktor 1. Mal 1 ${antwort('g57', p, 2)}. Es übersetzt nur, schalten lässt es sich nicht.`.replace('Paar  ', 'Paar '), T(p.st)],
      [`Kontrolle: Ein Paar mehr in Stufe 1 bringt ${eq(`${Z} : ${p.st[0]} = ${Z / p.st[0]}`)} Drehzahlen dazu. ${eq(`${Z} + ${Z / p.st[0]} = ${Zn}`)}. Das passt zu b).`, () => drehzahlStufen(neu)],
    ]);
  },
};
