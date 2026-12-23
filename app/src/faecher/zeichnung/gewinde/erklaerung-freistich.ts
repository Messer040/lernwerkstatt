// Bild-Erklärung Karte «Freistich»: gw12–gw14, gw22, gw30, gw31. Werte: Tabellenbuch S. 90 (daten.ts), Formen A und D: S. 121.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { freistich } from './bilder';
import { drehteil } from './bilder-na';
import { freistichDIN76 } from './bilder-s121';
import { FREISTICH_TB, REGEL_MASSE, freistichAussen, freistichText } from './daten';
import { auslauf, einzelheit, gelb, gelbFeld, ring, streich, tab, teile } from './erklaerung-bilder';

const R1 = { resultat: true };

export const FREISTICH: SchrittMap = {
  gw12: (p) => {
    const aus = p.art === 'aussen', b: Bild = () => freistich(p.art), [d, br, h] = aus ? ['13', '4,5', 'h13'] : ['16,5', '8', 'H13'], art = aus ? 'Welle' : 'Bohrung';
    const T: [string, string][] = [[`⌀${d}`, 'Durchmesser'], [h, 'Toleranzklasse'], [`×${br}`, 'Breite'], ['×R1', 'Radius']], leer = (...an: number[]) => teile(T.map(([x, t], i): [string, string] => [x, an.includes(i) ? t : '?']), ...an);
    const x = aus ? { d: [[302, 102, 324, 102], [302, 178, 324, 178]], b: [290, 90, 330, 102], r: [326, 98] } : { d: [[280, 84, 314, 84], [280, 196, 314, 196]], b: [270, 84, 320, 98], r: [317, 87] };
    return E([
      [gegGes(`⌀${d} ${h}×${br}×R1`, 'Durchmesser, Breite, Radius, Bedeutung'), b],
      ['In einer Zeile stecken hier vier Angaben. Die Reihenfolge ist immer gleich. Das × trennt die Angaben.', leer()],
      [`a) Vorne steht das ⌀-Zeichen. Es gehört zum Boden vom Freistich: ${l(`${d} mm`)}.`, gelb(b, ...(x.d as [number, number, number, number][]))],
      [`b) Nach dem ersten × kommt die Breite, also die Länge in Achsrichtung: ${l(`${br} mm`)}.`, gelbFeld(b, x.b as [number, number, number, number])],
      [`c) R1 heisst Radius ${l('1 mm')}. So rund ist die innere Ecke. Eine scharfe Ecke könnte dort einreissen.`, ring(b, [x.r[0], x.r[1], 17])],
      [`d) ${h} steht direkt hinter dem Durchmesser. Es gehört also zu ihm: <b>Toleranzklasse des Freistich-Durchmessers (${art})</b>. ${aus ? 'Kleiner Buchstabe: Aussenmass.' : 'Grosser Buchstabe: Innenmass.'}`, tab('Buchstabe der Toleranzklasse', [['Buchstabe', 'gilt für'], ['h, klein', 'Welle, aussen'], ['H, gross', 'Bohrung, innen']], [180, 220], aus ? 1 : 2)],
      [aus ? 'Kontrolle: Aussen muss der Freistich kleiner sein als das Gewinde M16. 13 < 16: stimmt.' : 'Kontrolle: Innen muss der Freistich grösser sein als das Gewinde M16. 16,5 > 16: stimmt.', hebe(b, 'M16')],
    ]);
  },
  gw13: () => E([
    ['Denk an die Drehmaschine. Der Gewindestahl fährt auf den Absatz zu. Er kann nicht auf der Stelle anhalten. Wohin mit ihm?', () => freistich('innen')],
    ['Ohne Freistich stösst er am Absatz an, oder die letzten Gänge werden nicht voll. Die Mutter liesse sich dann nicht bis zum Absatz drehen.', auslauf('aussen', false)],
    ['a) Aussen schneidet der Stahl bis zum Kern hinunter. Der Freistich muss tiefer liegen als der Kern: <b>Damit das Werkzeug bis zum Absatz frei auslaufen kann.</b> Darum ⌀13.', auslauf('aussen', true)],
    ['b) Innen arbeitet er nach aussen, bis zum Gewindegrund ⌀16. Der Freistich muss also grösser sein: <b>Das Werkzeug muss über den Gewinde-Aussendurchmesser hinaus auslaufen.</b> Darum ⌀16,5.', auslauf('innen', true)],
    ['Ein Ring rastet hier nicht ein. Dafür gibt es eine eigene Nut mit scharfen Kanten. Der Freistich ist nur Platz für das Werkzeug.', ring(() => freistich('aussen'), [310, 102, 34, 26])],
  ]),
  gw14: () => E([
    ['Der Freistich ist winzig. Bei 1:1 kannst du seine Masse kaum lesen. Was macht man mit kleinen Formen auf der Zeichnung?', () => freistich('aussen')],
    ['Man kreist die Stelle ein und gibt ihr einen Buchstaben. Daneben zeichnet man sie nochmals. Das nennt man Einzelheit.', einzelheit()],
    ['a) 2:1 ist ein Massstab. 2 mm auf dem Papier sind 1 mm am Teil. Also: <b>Einzelheit X, doppelt so gross gezeichnet</b>. Halb so gross wäre 1:2.', ring(einzelheit(), [440, 24, 62, 22])],
    ['In der Einzelheit stehen Durchmesser, Breite und Radius einzeln.', einzelheit(true)],
    ['b) Vereinfacht stehen die gleichen drei Angaben in einer Zeile. Sie ersetzt <b>die Einzelheit X mit ihren einzelnen Massen</b>.', hebe(() => freistich('aussen'), '⌀13 h13×4,5×R1')],
    ['Alles andere bleibt stehen: das Gewinde M16, die Länge 20 und die Mittellinie. Sie gehören nicht zum Freistich.', hebe(() => freistich('aussen'), 'M16', '20')],
  ]),
  gw22: (p) => {
    const aus = p.wo === 'aussen', bi = p.art === 'bildlich', b: Bild = () => freistichDIN76(p.art, { frage: p.wo }), z: Bild = () => freistichDIN76(p.art);
    const stelle = (q: Bild, bild: boolean): Bild => (aus ? ring(q, [bild ? 184 : 190, 128, 28, 24], [bild ? 184 : 190, 192, 28, 24]) : ring(q, [bild ? 456 : 462, 124, 30, 24], [bild ? 456 : 462, 196, 30, 24]));
    return E([
      ['Folge der Hinweislinie mit dem Fragezeichen bis zu ihrem Punkt. Sitzt er am Bolzen links oder in der Hülse rechts?', b],
      [aus ? 'Der Punkt sitzt am Bolzen. Dort ist das Gewinde aussen auf dem Teil.' : 'Der Punkt sitzt in der geschnittenen Hülse. Dort ist das Gewinde innen in der Bohrung.', stelle(b, bi)],
      [`a) Der Buchstabe zeigt, ob der Freistich aussen oder innen liegt. Im Tabellenbuch steht A am Bolzen und D in der Bohrung. Hier also <b>${aus ? 'DIN 76-A' : 'DIN 76-D'}</b>.`, hebe(z, aus ? 'DIN 76-A' : 'DIN 76-D')],
      [bi ? 'b) Schau jetzt den Umriss an. Neben dem Absatz ist eine kleine Rille gezeichnet. Du siehst die Form: <b>bildlich</b>.' : 'b) Schau jetzt den Umriss an. Er läuft gerade bis zum Absatz. Eine Rille ist nicht gezeichnet. Nur der Hinweis verrät sie: <b>sinnbildlich</b>.', stelle(z, bi)],
      [bi ? 'Zum Vergleich die sinnbildliche Art: Die Rille fehlt im Bild, am echten Teil ist sie trotzdem da.' : 'Zum Vergleich die bildliche Art: Hier siehst du die Rille. Am echten Teil ist sie in beiden Fällen da.', stelle(() => freistichDIN76(bi ? 'sinnbildlich' : 'bildlich'), !bi)],
    ]);
  },
  gw30: (p) => {
    const d = p.d as number, t = FREISTICH_TB[d], f = freistichAussen(d), dg = fmt(f.dg, 2), g = fmt(f.g), r = fmt(f.r), xa = fmt(t.xa), kern = fmt(REGEL_MASSE[d].d3, 2);
    const b: Bild = () => drehteil({ d, l: Math.round(d * 1.8), freistichFrage: true }), alt = '⌀? h13×?×R?';
    const T = (c: number) => tab('Auszug für dieses Gewinde', [['Gewinde', 'P', 'r', 'd_g', 'g₁ min'], [`M${d}`, fmt(t.P), r, `d − ${xa}`, g]], [110, 90, 90, 130, 110], [1, c]);
    return E([
      [gegGes(`M${d}, Freistich Form A, Zeile aus der Tabelle`, 'd_g, g₁ und r'), b],
      ['Aussen muss der Freistich tiefer liegen als der Gewindegrund. Dann läuft der Gewindestahl frei aus. Wie viel tiefer, steht in der Tabelle.', auslauf('aussen', true)],
      ['Die Spalte d_g gibt keinen fertigen Durchmesser. Sie sagt nur, wie viel du vom Nenndurchmesser abziehst.', T(3)],
      [`a) Abziehen: ${eq(`d_g = ${d} − ${xa} = ${l(`${dg} mm`)}`)}`, mitZeilen(tausche(b, [alt, `⌀${dg} h13×?×R?`]), [`d_g = ${d} − ${xa} = ${dg} mm`], R1)],
      [`b) Die Breite liest du direkt ab. Sie steht in der Spalte g₁ min: ${l(`${g} mm`)}. Verwechsle sie nicht mit der Steigung P.`, T(4)],
      [`c) Der Radius steht in der Spalte r: ${l(`${r} mm`)}.`, T(2)],
      [`Zusammengesetzt: ${freistichText(d, 'aussen')}. Zuerst der Durchmesser mit Toleranz, dann Breite, dann Radius.`, hebe(tausche(b, [alt, freistichText(d, 'aussen')]), freistichText(d, 'aussen'))],
      [`Kontrolle: Der Kern-⌀ von M${d} ist ${kern} mm. ${dg} ist kleiner als ${kern}. Der Stahl kommt also frei heraus.`, gelb(tausche(b, [alt, freistichText(d, 'aussen')]), [278, 124, 294, 124], [278, 176, 294, 176])],
    ]);
  },
  gw31: (p) => {
    const f = freistichAussen(p.d), g = fmt(f.g), w = fmt(p.l - f.g, 1), txt = freistichText(p.d, 'aussen'), b: Bild = () => drehteil({ d: p.d, l: p.l });
    return E([
      [gegGes(`Länge ${p.l} mm bis zum Bund, Freistich ${txt}`, 'Gewindelänge und ob man sie einträgt'), b],
      ['Verfolge die Länge von links bis zum Bund. Sie besteht aus zwei Stücken: zuerst das Gewinde, dann der Freistich.', gelbFeld(b, [110, 114, 270, 186], [270, 124, 300, 176])],
      [`Die Breite vom Freistich steht schon da. In der Hinweislinie ist es die Zahl nach dem ersten ×: ${g} mm.`, hebe(gelbFeld(b, [270, 124, 300, 176]), txt)],
      [`a) Zieh sie ab: ${eq(`${p.l} − ${g} = ${l(`${w} mm`)}`)}`, mitZeilen(tausche(gelbFeld(b, [110, 114, 270, 186]), ['?', w]), [`${p.l} − ${g} = ${w} mm`], R1)],
      ['b) Du konntest das Mass ausrechnen. Dann ist es auf der Zeichnung überflüssig: <b>Nein, sie folgt aus der Länge und dem Freistich.</b> Steht es trotzdem da, ist das Teil überbestimmt.', streich(b, [190, 86, 18])],
      ['«Grundsätzlich nie» stimmt aber nicht. Ohne Freistich gibt es nichts zum Ausrechnen. Dann bemasst du die nutzbare Gewindelänge b.', ring(b, [190, 78, 40, 24])],
      [`Kontrolle: ${w} + ${g} = ${p.l} mm. Beide Stücke zusammen geben die Länge bis zum Bund.`, hebe(tausche(b, ['?', w]), String(p.l), w)],
    ]);
  },
};
