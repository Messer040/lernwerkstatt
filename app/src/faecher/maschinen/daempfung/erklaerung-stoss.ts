// Bild-Erklärung: Stossdämpfer im Schnitt und Bremsen rechnen (dm13–dm20).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { tabelle } from '../../zeichnung/passungen/bilder';
import * as B from './bilder';
import type { VArt } from './bilder';
import { bohrungen, feld, kraftWeg, rest, ring } from './erklaerung-bilder';

const R = { resultat: true };
const ind: Bild = () => B.industrie('nummern'), zw: Bild = () => B.zweirohr();
type T = { sieh: string; r: [number, number, number, number]; nah: number; nein: string };
/** Gleiche Reihenfolge wie IND_TEILE. nah = Teil, mit dem man es verwechselt. */
export const IND: T[] = [
  { sieh: 'Oben und unten liegen links runde Schnittflächen. Das ist ein aufgewickelter Draht.', r: [130, 149, 66, 24], nah: 8, nein: 'Die Kappe daneben hält die Feder nur. Sie ist ein festes Teil ohne Windungen.' },
  { sieh: 'Ein langes, glattes Teil ohne Schraffur führt von der Kappe bis zum Kolben.', r: [180, 215, 104, 28], nah: 4, nein: 'Der Kolben sitzt am Ende der Stange. Er ist breiter und füllt das Rohr aus.' },
  { sieh: 'Nur dieses Teil schaut oben aus dem Gehäuse. So kommt man mit dem Werkzeug hin.', r: [324, 92, 34, 40], nah: 5, nein: 'Die Drosselbohrungen sind nur Löcher. Mit der Schraube verändert man, wie weit sie offen sind.' },
  { sieh: 'Mitten im Kolben sitzt eine Kugel vor einem Loch. Sie lässt Öl nur in eine Richtung durch.', r: [317, 215, 22, 20], nah: 4, nein: 'Der Kolben ist das ganze Teil darum herum. Die Zahl zeigt auf die Kugel.' },
  { sieh: 'Am Ende der Stange sitzt ein Teil, das bis an die Rohrwand reicht. Es schiebt das Öl.', r: [311, 215, 38, 56], nah: 1, nein: 'Die Kolbenstange ist dünner. Sie überträgt nur die Kraft der Masse.' },
  { sieh: 'Unten hat die Rohrwand kleine Löcher. Durch sie muss das Öl hinaus.', r: [443, 274, 112, 24], nah: 6, nein: 'Das Rohr ist die Wand, in der die Löcher sitzen.' },
  { sieh: 'Dieses Rohr liegt direkt um den Kolben. Er läuft darin.', r: [440, 163, 120, 16], nah: 7, nein: 'Der Gasspeicher liegt weiter aussen, im Ringraum. Er ist hellblau.' },
  { sieh: 'Ganz aussen im Gehäuse liegt im gelben Öl ein hellblauer Ring. Hellblau bedeutet Gas.', r: [450, 129, 112, 16], nah: 6, nein: 'Das Dämpfungsrohr liegt weiter innen und ist schraffiertes Metall.' },
  { sieh: 'Ganz links kommt die Masse an. Das erste Teil, das sie trifft, ist die Kappe.', r: [54, 215, 34, 88], nah: 0, nein: 'Die Feder liegt hinter der Kappe. Die Masse berührt sie nicht direkt.' },
];
/** Gleiche Reihenfolge wie ZWEI_TEILE. */
export const ZWEI: T[] = [
  { sieh: 'Oben im Auge liegt etwas Dunkles mit Kreuzschraffur zwischen Hülse und Metall. Das ist Gummi.', r: [320, 49, 62, 38], nah: 2, nein: 'Das Schutzrohr ist aus Metall und deckt die Stange ab.' },
  { sieh: 'Ein glatter Stab ohne Schraffur führt vom oberen Auge zum Kolben.', r: [320, 210, 22, 118], nah: 8, nein: 'Der Kolben sitzt unten am Stab. Er hat Bohrungen und ist breiter.' },
  { sieh: 'Das äusserste Rohr hängt oben fest und bewegt sich mit der Stange. Es hält Schmutz fern.', r: [224, 215, 16, 122], nah: 6, nein: 'Das äussere Rohr steht unten fest und enthält Öl. Im Schutzrohr ist kein Öl.' },
  { sieh: 'Dort, wo die Stange in den Dämpfer fährt, liegt ein kleiner schwarzer Ring.', r: [320, 155, 34, 16], nah: 9, nein: 'Das Bodenventil sitzt am anderen Ende, ganz unten.' },
  { sieh: 'Das ist der gelbe Raum innen, in dem der Kolben auf und ab läuft.', r: [320, 262, 44, 88], nah: 7, nein: 'Der Ausgleichsraum liegt weiter aussen, zwischen den beiden Rohren.' },
  { sieh: 'Es ist die Wand direkt um den Kolben.', r: [276, 320, 12, 156], nah: 6, nein: 'Das äussere Rohr liegt weiter aussen und hat unten einen Boden.' },
  { sieh: 'Es umschliesst alles und hat unten einen Boden.', r: [400, 420, 14, 104], nah: 5, nein: 'Das innere Rohr liegt näher an der Stange. Darin läuft der Kolben.' },
  { sieh: 'Das ist der Ring zwischen den beiden Rohren. Unten ist er gelb, oben hellblau.', r: [258, 360, 20, 150], nah: 4, nein: 'Der Arbeitsraum liegt innen beim Kolben. Er ist ganz mit Öl gefüllt.' },
  { sieh: 'Am unteren Ende der Stange sitzt ein breites Teil mit Bohrungen und Plättchen.', r: [320, 342, 52, 26], nah: 9, nein: 'Das Bodenventil sieht ähnlich aus. Es sitzt aber fest am Rohr unten.' },
  { sieh: 'Ganz unten schliesst ein Teil mit Bohrungen das innere Rohr ab. Es bewegt sich nicht.', r: [320, 473, 54, 22], nah: 8, nein: 'Der Kolben sieht ähnlich aus. Er hängt aber an der Stange.' },
];
export const teil = (b: Bild, t: T): Bild => ring(b, ...t.r);
export const benenne = (k: string, i: number, art: 'ind' | 'zw'): [string, Bild][] => {
  const L = art === 'ind' ? IND : ZWEI, N = art === 'ind' ? B.IND_TEILE : B.ZWEI_TEILE, b = art === 'ind' ? ind : zw, t = L[i];
  return [[`${k}) Teil ${i + 1}: ${t.sieh} Name: <b>${N[i]}</b>.`, teil(b, t)], [`${k}) Verwechsle es nicht mit Teil ${t.nah + 1}. ${t.nein}`, teil(b, L[t.nah])]];
};
/** Vier Diagramme: Rahmen um Nummer i, Ring an Anfang und Ende. */
export const diag = (fo: VArt[], k?: VArt): Bild => {
  const b: Bild = () => B.vWahl(fo); if (!k) return b;
  const i = fo.indexOf(k), x = 74 + (i % 2) * 310, y = 178 + Math.floor(i / 2) * 210;
  return feld(b, x - 60, y - 160, 300, 196);
};
export const V_NEIN: Record<Exclude<VArt, 'wurzel'>, string> = {
  konst: 'v bleibt fast bis zum Schluss gleich. Dann bremst nichts, und am Ende kracht der Kolben an.',
  steigt: 'v wird immer grösser. Der Kolben würde schneller statt langsamer.',
  kriecht: 'v fällt sofort steil ab. So ist es, wenn die Öffnung immer gleich gross bleibt.',
};
export const vSchritte = (fo: VArt[]): [string, Bild][] => {
  const n = (k: VArt) => 'ABCD'[fo.indexOf(k)];
  return [
    [`Am Anfang ist v am grössten, am Ende steht der Kolben still. Diagramm ${n('steigt')} fällt weg: ${V_NEIN.steigt}`, diag(fo, 'steigt')],
    [`Auch Diagramm ${n('konst')} fällt weg: ${V_NEIN.konst}`, diag(fo, 'konst')],
    [`Diagramm ${n('kriecht')} ist die gefährlichste Falle: ${V_NEIN.kriecht} Hier werden es aber immer weniger Bohrungen.`, diag(fo, 'kriecht')],
    [`a) Es bleibt <b>Diagramm ${n('wurzel')}</b>. v nimmt zuerst wenig ab und am Schluss schnell, bis der Kolben steht. Ein Schlag am Ende fehlt.`, diag(fo, 'wurzel')],
  ];
};

const kopfBild: Bild = () => B.schlitten();

export const STOSS: SchrittMap = {
  dm13: (p) => E([
    ['Folge der Masse von links nach rechts. Zuerst wird etwas getroffen, dann geschoben, dann wird Öl verdrängt. So findest du die Teile.', ind],
    ...(p.a as number[]).flatMap((t, i) => benenne('abc'[i], t, 'ind')),
  ]),

  dm14: () => {
    const b: Bild = () => B.industrie('raeume'), g: Bild = () => B.industrie('fluss');
    return E([
      ['Suche zuerst die schwarze Dichtung vorne an der Stange. Alles rechts davon ist innen. Nur dort kann Öl sein.', ring(b, 219, 215, 18, 40)],
      ['a) D liegt links von der Dichtung, bei der Feder. Dort ist Luft. C ist die Kolbenstange aus Stahl. Beide fallen weg.', ring(ring(b, 121, 255, 34, 30), 165, 209, 34, 24)],
      ['a) A liegt vor dem Kolben, B im Ringraum, E hinter dem Kolben. Alle drei liegen innen: <b>A, B und E</b>.', ring(ring(ring(b, 450, 210, 40, 34), 440, 141, 60, 22), 284, 255, 24, 20)],
      ['b) Der Kolben fährt nach rechts. Er deckt die Bohrungen im Rohr ab. Die Anzahl wird <b>kleiner, weil der Kolben sie überfährt</b>.', bohrungen(3)],
      ['b) Das Rohr steht zwar still. Die Bohrungen hinter dem Kolben helfen aber nicht mehr. Das Öl davor kommt dort nicht hinaus.', bohrungen(3, 3)],
      ['c) Das Bild zeigt das Ende des Stosses: Die Feder ist zusammengedrückt. Ist die Masse weg, drückt sie die Kappe nach links.', ring(g, 166, 149, 40, 26)],
      ['c) Dabei muss Öl von links nach rechts durch den Kolben. Die Kugel gibt den Weg frei: <b>schiebt die Feder zurück, die Kugel öffnet</b>.', ring(ind, 317, 215, 22, 20)],
      ['c) Bliebe die Kugel zu, könnte das Öl nur langsam zurück. Beim Bremsen ist sie zu, beim Zurückfahren offen.', ring(g, 387, 215, 24, 22)],
    ]);
  },

  dm15: (p) => {
    const w: Bild = () => B.zweirohr(p.ein ? 'ein' : 'aus', false);
    return E([
      ['Beginne in der Mitte bei der Stange und gehe nach aussen: Stange, innerer Raum, Rohr, Ringraum, Rohr, Schutzrohr.', zw],
      ...(p.a as number[]).flatMap((t, i) => benenne('ab'[i], t, 'zw')),
      [p.ein ? 'c) Die Stange fährt hinein. Der Kolben geht nach unten. Unter ihm wird es eng. Das Öl weicht nach oben aus.' : 'c) Die Stange fährt heraus. Der Kolben geht nach oben. Über ihm wird es eng. Das Öl weicht nach unten aus.', ring(w, 320, 342, 52, 60)],
      [p.ein ? 'c) Oben nimmt aber die Stange Platz weg. Es passt nicht alles Öl hinein. Der Rest geht unten hinaus.' : 'c) Unten fehlt jetzt Öl, weil die Stange weg ist. Der Rest kommt von aussen zurück.', ring(w, 320, 490, 84, 30)],
      [p.ein ? 'c) Zusammen: <b>durch den Kolben nach oben, ein Rest unten in den Ausgleichsraum</b>. Der umgekehrte Weg gehört zum Ausfedern.' : 'c) Zusammen: <b>durch den Kolben nach unten, ein Rest kommt vom Ausgleichsraum zurück</b>. Der umgekehrte Weg gehört zum Einfedern.', w],
    ]);
  },

  dm16: (p) => E([
    ['Stell dir den Kolben vor: Er kommt schnell an und deckt Bohrung um Bohrung ab. Wie ändert sich v?', () => B.bohrungszylinder()],
    ...vSchritte(p.f),
    ['b) Weniger offene Löcher heisst: Das Öl kann weniger schnell weg. Der Kolben muss langsamer werden: <b>Die offene Bohrungsfläche wird immer kleiner</b>.', bohrungen(3)],
    ['b) Dünneres, warmes Öl würde sogar leichter abfliessen. Und die Masse des Kolbens ändert sich nie.', bohrungen(3, 3)],
  ]),

  // ---------- Rechnen ----------
  dm17: (p) => {
    const W = (p.m * p.v ** 2) / 2, F = W / (p.s / 1000), F1 = W / p.s2, WJ = fmt(W, 1), s1 = `s = ${p.s} mm`;
    const b = tausche(kopfBild, ['m', `${fmt(p.m)} kg`]);
    return E([
      [gegGes(`m = ${fmt(p.m)} kg, ${v(`v = ${fmt(p.v)} m/s`)}, ${l(s1)}, fester Anschlag ${l(`${p.s2} mm`)}`, `a) ${v('W')} in J, b) ${f('F')} in N, c) ${f('F_1')} in kN`), nurBis(kopfBild, 'bauteil')],
      ['Der Schlitten bringt Bewegungsenergie mit. Der Dämpfer muss sie ganz aufnehmen. Bremskraft mal Weg ist gleich gross wie diese Energie.', kraftWeg({ s: 's', F: 'F', W: 'Fläche = Energie' })],
      [`a) ${eq(`${v('W')} = ${fmt(p.m)} kg · (${fmt(p.v)} m/s)² : 2 = ${v(`${WJ} J`)}`)}. Zuerst v quadrieren, dann halbieren.`, mitZeilen(b, [`W = ${WJ} J`], R)],
      [`b) Stelle W = F · s nach F um: Teile durch s. 1 J ist 1 N·m, also s in Metern: ${eq(`${p.s} mm = ${fmt(p.s / 1000, 3)} m`)}.`, hebe(kopfBild, 's')],
      [`b) ${eq(`${f('F')} = ${WJ} N·m : ${fmt(p.s / 1000, 3)} m = ${f(`${fmt(F)} N`)}`)}`, mitZeilen(kraftWeg({ s: s1, F: `${fmt(F)} N`, W: `${WJ} J` }), [`F = ${fmt(F)} N`], R)],
      [`c) Gleiche Energie, aber nur ${p.s2} mm Weg: ${eq(`${f('F_1')} = ${WJ} N·m : ${fmt(p.s2 / 1000, 3)} m = ${fmt(W / (p.s2 / 1000))} N = ${f(`${fmt(F1, 1)} kN`)}`)}.`, mitZeilen(() => B.schlitten({ starr: true }), [`F_1 = ${fmt(F1, 1)} kN`], R)],
      [`Kontrolle: Der Weg ist ${eq(`${p.s} : ${p.s2} = ${fmt(p.s / p.s2)}`)}-mal kürzer. Dann muss die Kraft so viel grösser sein: ${eq(`${fmt(F)} N · ${fmt(p.s / p.s2)} ≈ ${fmt(F1, 1)} kN`)}.`, kraftWeg({ s: s1, F: `${fmt(F)} N`, W: 'gleiche Energie', s2: `${p.s2} mm`, F2: `${fmt(F1, 1)} kN` })],
    ]);
  },

  dm18: (p) => {
    const W = (p.m * p.v ** 2) / 2, Q = W * p.n, WJ = fmt(W, 1);
    const t = (n: number, h: number): Bild => () => tabelle('Wärme im Dämpfer', [['Zeit', 'Anzahl Hübe', 'Wärme'], ['1 Hub', '1', n > 0 ? `${WJ} J` : '?'], ['1 Stunde', String(p.n), n > 1 ? `${fmt(Q)} J` : '?'], ['1 Sekunde', fmt(p.n / 3600, 3), n > 2 ? `${fmt(Q / 3600, 1)} J` : '?']], [180, 180, 200], h);
    return E([
      [gegGes(`m = ${p.m} kg, ${v(`v = ${fmt(p.v)} m/s`)}, ${p.n} Hübe pro Stunde`, `a) ${v('Q')} in kJ, b) ${v('P')} in W`), kopfBild],
      ['Bei jedem Hub wird die ganze Bewegungsenergie zu Wärme. Gehe in drei Stufen vor: ein Hub, eine Stunde, eine Sekunde.', t(0, 1)],
      [`Ein Hub: ${eq(`${v('W')} = ${p.m} kg · (${fmt(p.v)} m/s)² : 2 = ${v(`${WJ} J`)}`)}.`, t(1, 1)],
      [`a) Eine Stunde: ${eq(`${v('Q')} = ${WJ} J · ${p.n} = ${fmt(Q)} J = ${v(`${fmt(Q / 1000, 1)} kJ`)}`)}.`, mitZeilen(t(2, 2), [`Q = ${fmt(Q / 1000, 1)} kJ`], R)],
      ['b) Leistung heisst: Energie pro Sekunde. 1 W ist 1 J pro Sekunde. Eine Stunde hat 60 · 60 = 3600 s.', t(2, 3)],
      [`b) ${eq(`${v('P')} = ${fmt(Q)} J : 3600 s = ${v(`${fmt(Q / 3600, 1)} W`)}`)}`, mitZeilen(t(3, 3), [`P = ${fmt(Q / 3600, 1)} W`], R)],
      [`Kontrolle: Alle ${eq(`3600 s : ${p.n} = ${fmt(3600 / p.n)} s`)} kommt ein Hub. ${eq(`${WJ} J : ${fmt(3600 / p.n)} s = ${fmt(W / (3600 / p.n), 1)} W`)}. Das ist gleich viel.`, mitZeilen(kopfBild, [`alle ${fmt(3600 / p.n)} s: ${WJ} J Wärme`])],
    ]);
  },

  dm19: (p) => {
    const W = (p.m * p.v ** 2) / 2, vk = p.v * 3.6, v1 = p.e === 0 ? vk * 3.6 : p.v, W2 = p.e === 0 ? (p.m * v1 ** 2) / 2 : p.e === 1 ? 2 * W : W, s2 = p.e === 2 ? p.s / 100 : p.s / 1000, F = W / (p.s / 1000), F2 = W2 / s2;
    const br = [90, 340, 150], z = (gelb?: number, u: string[] = ['?', '?', '?']): Bild => () => tabelle('Rechnung prüfen', [['Zeile', 'Rechnung', 'Urteil'], ['①', `v = ${fmt(v1, 2)} m/s`, u[0]], ['②', `W = ${p.e === 1 ? 'm · v²' : 'm · v² : 2'} = ${fmt(W2, 1)} J`, u[1]], ['③', `F = W : ${fmt(s2, 3)} m = ${fmt(F2)} N`, u[2]]], br, gelb);
    const U = ['stimmt', 'stimmt', 'stimmt']; U[p.e] = 'falsch';
    const bis = (n: number) => U.map((x, i) => (i <= n ? x : '?'));
    return E([
      [gegGes(`m = ${p.m} kg, ${v(`v = ${fmt(vk, 2)} km/h`)}, ${l(`s = ${p.s} mm`)}`, `a) falsche Zeile, b) ${f('F')} richtig in N`), z()],
      [`Zeile ①: In einer Stunde sind 3600 s, in einem km 1000 m. Von km/h zu m/s wird die Zahl kleiner: ${eq(`${fmt(vk, 2)} : 3,6 = ${fmt(p.v, 2)}`)}. ${p.e === 0 ? `Der Kollege hat ${fmt(v1, 2)}. Er hat mal statt durch gerechnet.` : 'Das stimmt.'}`, z(1, bis(0))],
      [`Zeile ②: Zur Bewegungsenergie gehört «: 2». ${p.e === 1 ? 'Beim Kollegen fehlt es. Sein W ist doppelt so gross.' : `Es steht da. ${p.e === 0 ? 'Mit seinem falschen v ist die Rechnung selbst richtig. Das ist nur ein Folgefehler.' : 'Auch das Resultat stimmt.'}`}`, z(2, bis(1))],
      [`Zeile ③: ${eq(`${p.s} mm : 1000 = ${fmt(p.s / 1000, 3)} m`)}. ${p.e === 2 ? `Der Kollege hat ${fmt(s2, 3)} m. Er hat durch 100 geteilt.` : 'Der Weg stimmt, die Formel F = W : s auch.'}`, z(3, U)],
      [`a) Der Denkfehler steckt in <b>Zeile ${'①②③'[p.e]}</b>. Die anderen Zeilen rechnen mit dem Wert davor richtig weiter.`, z(p.e + 1, U)],
      [`b) Richtig: ${eq(`${v('W')} = ${p.m} kg · (${fmt(p.v, 2)} m/s)² : 2 = ${v(`${fmt(W, 1)} J`)}`)}.`, mitZeilen(tausche(kopfBild, ['m', `${p.m} kg`]), [`W = ${fmt(W, 1)} J`])],
      [`b) ${eq(`${f('F')} = ${fmt(W, 1)} N·m : ${fmt(p.s / 1000, 3)} m = ${f(`${fmt(F)} N`)}`)}`, mitZeilen(kraftWeg({ s: `s = ${p.s} mm`, F: `${fmt(F)} N`, W: `${fmt(W, 1)} J` }), [`F = ${fmt(F)} N`], R)],
      [`Kontrolle: Das falsche Resultat war ${fmt(F2)} N. Es ist ${['3,6 · 3,6 · 3,6 · 3,6 ≈ 168-mal zu gross. Der Fehler in v zählt im Quadrat', 'genau 2-mal zu gross. Das passt zum fehlenden «: 2»', '10-mal zu klein. Das passt zum 10-mal zu langen Weg'][p.e]}.`, mitZeilen(z(p.e + 1, U), [`richtig: ${fmt(F)} N`])],
    ]);
  },

  dm20: (p) => {
    const s1 = p.s * p.x, v1 = p.v0 * Math.sqrt(1 - p.x), s2 = p.s * (1 - p.q ** 2), S1 = fmt(s1), rp = fmt((1 - p.x) * 100), q2 = p.q ** 2, b: Bild = () => B.vVerlauf(p.x);
    return E([
      [gegGes(`${l(`s_H = ${p.s} mm`)}, ${v(`v_0 = ${fmt(p.v0)} m/s`)}, ${l(`s_1 = ${S1} mm`)}, Bremskraft gleichbleibend`, `a) ${v('v_1')} in m/s, b) ${l('s')} für ${fmt(p.q * 100)} % von v_0`), b],
      [`Gleiche Kraft nimmt auf jedem Millimeter gleich viel Energie weg. Nach ${S1} mm von ${p.s} mm sind ${fmt(p.x * 100)} % weg. ${rp} % sind noch da.`, rest(p.x, { s1: `${S1} mm gefahren`, r: `noch ${fmt(p.s - s1)} mm`, e1: `${fmt(p.x * 100)} % weg`, er: `noch ${rp} %` })],
      [`In der Energie steckt v². Also ist v² noch ${rp} % gross. Für v selbst brauchst du die Wurzel: ${eq(`√${fmt(1 - p.x)} = ${fmt(Math.sqrt(1 - p.x), 3)}`)}.`, hebe(b, 'v_1')],
      [`a) ${eq(`${v('v_1')} = ${fmt(p.v0)} m/s · √(1 − ${S1} mm : ${p.s} mm) = ${v(`${fmt(v1, 2)} m/s`)}`)}`, mitZeilen(tausche(b, ['s_1', S1]), [`v_1 = ${fmt(v1, 2)} m/s`], R)],
      [`b) Jetzt rückwärts. v ist auf ${fmt(p.q)} gesunken. Die Energie also auf ${eq(`${fmt(p.q)}² = ${fmt(q2)}`)}. Das sind ${fmt(q2 * 100)} %.`, rest(1 - q2, { s1: 's = ?', r: `Rest ${fmt(q2 * 100)} %`, e1: `${fmt((1 - q2) * 100)} % weg`, er: `noch ${fmt(q2 * 100)} %` })],
      [`b) ${fmt((1 - q2) * 100)} % der Energie sind weg. So viel vom Hub ist gefahren: ${eq(`${l('s')} = ${p.s} mm · (1 − ${fmt(q2)}) = ${l(`${fmt(s2, 1)} mm`)}`)}.`, mitZeilen(rest(1 - q2, { s1: `s = ${fmt(s2, 1)} mm`, r: `noch ${fmt(p.s - s2, 1)} mm`, e1: `${fmt((1 - q2) * 100)} % weg`, er: `noch ${fmt(q2 * 100)} %` }), [`s = ${fmt(s2, 1)} mm`], R)],
      [`Kontrolle: Setze s in die Formel ein. ${eq(`√(1 − ${fmt(s2, 1)} : ${p.s}) = ${fmt(p.q)}`)}. Das sind wieder ${fmt(p.q * 100)} % von v_0.`, tausche(() => B.vVerlauf(1 - q2), ['s_1', fmt(s2, 1)], ['s_H', ' '])],
    ]);
  },
};
