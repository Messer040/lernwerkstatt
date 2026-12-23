// Bild-Erklärung Karten «lesen», «allgemein», «funktion»: gz1, gz2, gz6, gz3, gz7, gz4, gz5, gz8.
import type { SchrittMap } from '../../../core/erklaerung';
import { z, zeileText, type GtZeile } from '../../../core/gps';
import { E, gegGes, hebe, mitZeilen } from '../../../core/schritte';
import { fmt } from '../../../core/zahl';
import { nr, ring } from '../bemassung/erklaerung-bilder';
import { ab2768m } from '../gps-grundsaetze/aufgaben4';
import { LAUF, RECHTW } from '../passungen/aufgaben';
import { rechtwK } from './aufgaben';
import * as B from './bilder';
import {
  C, FL, achse, achseOderFlaeche, antworten, aufgabe, bezug, bild, czSz, flaechenZone, grenzen, groesseOderStufe, hinweislinie, hoehenZone, huelle, indikator, kante, kette, konsMasse, linie, mantel, masslinie,
  rahmenGross, rahmenPaar, richtungOderOrt, schraffur, strich, tab, tabM, wellenMasse, wort, type Bild,
} from './erklaerung-bilder';

const h = (n: number) => fmt(n / 100, 3);
const bis = (l: number) => (l <= 6 ? 'über 3 bis 6' : l <= 30 ? 'über 6 bis 30' : l <= 120 ? 'über 30 bis 120' : 'über 120 bis 400');

/** Eine Mass-Art am Flansch, auch für die Klausur. m = Nummer in MASSE (aufgaben.ts, klausur.ts). */
export const massSchritt = (b: Bild, m: number, vor: string, a: string): [string, Bild] => {
  switch (m) {
    case 0: return [`${vor} [⌀85] steht in einem Rechteck. Das ist der perfekte Ort für die Löcher, ohne ±. Wie weit ein Loch abweichen darf, sagt die Position. Also ${a}. Ein Hilfsmass hätte runde Klammern.`, hebe(strich(b, ...FL.mass85), '⌀85')];
    case 1: return [`${vor} Runde Klammern heissen: nur zur Information. Du könntest es selbst rechnen: 45 − 14 = 31. Also ${a}. Es hat keine Toleranz. Im Rechteck wäre es theoretisch genau.`, hebe(b, '(31)', '45', '14')];
    case 2: return [`${vor} ⌀35 ist eine runde Bohrung. Du kannst sie innen mit dem Messschieber spreizen. Das geht bei jedem Zylinder. Also ${a}.`, hebe(strich(b, ...FL.bohrung35), '⌀35')];
    case 3: return [`${vor} 14 ist die Dicke des Flansches. Du kannst sie von links und rechts zugleich fassen. Die Flächen liegen sich gegenüber. Also ${a}, keine Stufe.`, hebe(strich(b, ...FL.dicke), '14')];
    default: return [`${vor} 32 geht von der linken Stirnfläche bis zur Schulter in der Bohrung. Beide Flächen schauen nach links. Fassen kannst du sie nicht. Es ist eine Stufe: ${a}.`, hebe(strich(b, ...FL.stufe), '32')];
  }
};
const toleranzTafel: Bild = tab([240, 340], [['Zeichen', 'Bedeutung'], ['im Rechteck', 'theoretisch genau'], ['in Klammern', 'nur Information'], ['ohne Zeichen', 'Flächen anschauen']]);
const WELLE = (): Record<B.WellenNr, GtZeile[]> => ({ 1: [z('zylinderform', '0,005')], 2: [z('lauf', '0,02', ['A-B'])], 3: [z('koaxialitaet', '0,03', ['A-B'], { zone: '⌀' })], 4: [z('lauf', '0,02', ['A-B'])] });
/** Lagerbuchse gross, in Stufen: 0 Körper, 1 dazu Bezug A, 2 dazu Koaxialität. */
const buchsenSkizze = (stufe: 0 | 1 | 2, tK = ''): Bild => bild(290, 'Skizze Lagerbuchse', (s) => {
  const f = schraffur(s);
  for (const v of [-1, 1]) { const y = (r: number) => 175 + v * r; kante(s, `M230,${y(90)} H258 V${y(70)} H420 V${y(50)} H230 Z`, f); }
  for (const x of [230, 420]) linie(s, x, 125, x, 225, 2.6);
  achse(s, 214, 175, 436, 175);
  if (stufe > 0) { linie(s, 227, 125, 150, 125); linie(s, 227, 225, 150, 225); masslinie(s, 158, 125, 158, 225); wort(s, 146, 181, '⌀20 H7', { 'text-anchor': 'end', fill: C.L }); bezug(s, 158, 225, 'A', 'down', 10); }
  if (stufe > 1) { linie(s, 423, 105, 478, 105); linie(s, 423, 245, 478, 245); masslinie(s, 470, 105, 470, 245); hinweislinie(s, [[490, 45], [470, 45], [470, 105]]); indikator(s, 490, 30, [z('koaxialitaet', tK, ['A'], { zone: '⌀' })]); wort(s, 490, 22, '⌀28 r6', { fill: C.L }); }
});

export const LESEN: SchrittMap = {
  gz1: (p) => {
    const b: Bild = () => aufgabe('gz1').draw!(p as never), a = antworten('gz1', p);
    return E([
      ['Eine einzige Frage löst fast alles: Wo endet der Pfeil? Neben der Masslinie oder auf einer Hilfslinie meint er die Fläche. Genau in der Masslinie meint er die Achse.', achseOderFlaeche],
      [`a) Angabe 1: Der Pfeil endet auf der dünnen Hilfslinie. Folge ihr nach unten. Sie läuft zur rechten Flanschseite: ${a[0]}. Dort liegt der Flansch am Gehäuse an.`, nr(strich(b, ...FL.planflaeche, [284.8, 66, 284.8, 127]), 1)],
      [`b) Angabe 2: Der Pfeil läuft genau in die Masslinie von ⌀70 g6. Also nicht die Mantelfläche, sondern ${a[1]}.`, nr(strich(b, ...FL.achse, [458, 87, 458, 178]), 2)],
      [`c) Such das Dreieck mit B, unten rechts. Es steht auch in der Masslinie von ⌀70. Die gleiche Regel gilt auch für Bezüge. B ist also ${a[2]}.`, strich(ring(b, 458, 440, 24, 44), ...FL.achse)],
      [`d) Angabe 3: Lies das letzte Feld. Dort steht nur B. B kennst du schon aus c). Toleriert ist die Lagerbohrung also ${a[3]}. Die Planfläche wäre A.`, nr(ring(b, 144, 184, 18, 20), 3)],
      [`e) Angabe 4: Darüber steht «4× ⌀9». Der Pfeil endet in der Masslinie von ⌀9, also Achsen. Die Angabe gilt ${a[4]}. Im Schnitt siehst du nur zwei davon.`, nr(hebe(strich(b, ...FL.bohrungen), '4× ⌀9'), 4)],
      ['Kontrolle: Hat jede Angabe genau ein Ziel? 1 Fläche, 2 Achse, 3 Achse, 4 vier Achsen. Und sind A und B in der Zeichnung zu finden? Ja.', () => aufgabe('gz1').loesungsbild!(p as never)],
    ]);
  },
  gz2: (p) => {
    const b: Bild = () => aufgabe('gz2').draw!(p as never), a = antworten('gz2', p);
    return E([
      ['Schau zuerst auf die Schreibweise, dann auf die Flächen. Rechteck und Klammern sind sofort klar. Nur Masse ohne Zeichen musst du genauer prüfen.', toleranzTafel],
      ['Stell dir einen Messschieber vor. Kannst du die zwei Flächen gleichzeitig fassen? Dann ist es ein Grössenmass. Schauen beide auf die gleiche Seite, rutscht er ab: eine Stufe.', groesseOderStufe],
      ...(p.r as number[]).map((m, i) => massSchritt(b, m, `${'abcde'[i]})`, a[i])),
      ['Kontrolle: 14 und 35 kannst du mit einem Griff messen, 32 nur mit einem Tiefenmass. Darum darf Ⓔ an ⌀47 und ⌀70 stehen, aber nie an der 32.', hebe(b, '⌀47 H7', '⌀70 g6', '32')],
    ]);
  },
  gz6: (p) => {
    const t = h(p.tP), H = h(p.tP / 2), min = fmt(p.h - p.tP / 200, 3), max = fmt(p.h + p.tP / 200, 3), a = antworten('gz6', p), b: Bild = () => aufgabe('gz6').draw!(p as never);
    return E([
      [gegGes(`Achse auf Höhe ${p.h} über A, Position ${t}`, 'a) Form der Zone, b) tiefste und c) höchste Lage, d) und e) Zonen der Flächen'), nr(b, 1, 2, 3)],
      [`a) Schau vor den Wert ${t}: Dort steht kein ⌀. Also kein Zylinder. Die Höhe ist ab A gemessen, die Zone liegt flach darüber: ${a[0]}.`, hebe(hoehenZone(p.h as number, t), `t = ${t}`)],
      [`Die Zone liegt mittig um die Sollhöhe. Halbiere darum den Wert: ${t} : 2 = ${H} mm. So viel darf die Achse nach oben und gleich viel nach unten.`, hoehenZone(p.h as number, t, { halb: H })],
      [`b) Nach unten abziehen: ${p.h} − ${H} = <b>${min} mm</b>.`, mitZeilen(hoehenZone(p.h as number, t, { halb: H, min }), [`h_min = ${p.h} − ${H} = ${min} mm`], { resultat: true })],
      [`c) Nach oben dazuzählen: ${p.h} + ${H} = <b>${max} mm</b>.`, mitZeilen(hoehenZone(p.h as number, t, { halb: H, max }), [`h_max = ${p.h} + ${H} = ${max} mm`], { resultat: true })],
      [`Kontrolle: Von der tiefsten bis zur höchsten Lage muss es genau ${t} sein. ${max} − ${min} = ${t} mm. Das stimmt.`, hoehenZone(p.h as number, t, { min, max })],
      [`d) Das Zeichen ⊥ verlangt 90° zu A. Die ganze linke Fläche muss ${a[3]} liegen. ⊥ legt nur die Richtung fest, keinen Ort.`, flaechenZone('senkrecht', p.tR as string)],
      [`e) Die Oberseite muss ganz in dieser Zone liegen. Dann kann sie auch nicht krummer sein als die Zone dick ist. Mitbegrenzt ist ${a[4]}. Die Dicke 16 regelt das nicht.`, flaechenZone('parallel', h(p.tB))],
    ]);
  },
  gz3: (p) => {
    const l = p.l as B.Welle['l'], T = p.T as number, b: Bild = () => aufgabe('gz3').draw!(p as never), aT = ab2768m(T), aB = ab2768m(l[1]), W = wellenMasse(l), rest = T - 40, ans = antworten('gz3', p);
    const g = (n: number, w: 'min' | 'max', durch = '') => { const q = ab2768m(n); return grenzen(`${durch}${n}`, fmt(q), fmt(n - q, 1), fmt(n + q, 1), w); };
    return E([
      [gegGes(`Allgemeintoleranzen ISO 2768-mK; Gesamtlänge ${T}, Bund ${l[1]} breit, ⌀34`, 'a) Höchstmass, b) und c) Mindestmass, d) Rundlauf, e) Länge ohne Toleranz'), hebe(b, /2768/)],
      ['Ein Mass ohne ± ist nicht beliebig. Dann gilt die Zeile beim Schriftfeld. Der kleine Buchstabe m gilt für Masse, der grosse K für Form und Lage.', tab([110, 290, 190], [['', 'gilt für', 'Beispiel'], ['m', 'Längen und ⌀', '⌀34'], ['K', 'Form, Lage, Lauf', 'Rundlauf']])],
      [`a) Such die Spalte für ${T}: ${bis(T)}. Dort steht ±${fmt(aT)}. Die 120 gehört noch zur linken Spalte, erst darüber wechselst du.`, tabM(T)],
      [`a) Höchstmass heisst dazuzählen: ${T} + ${fmt(aT)} = <b>${fmt(T + aT, 1)} mm</b>.`, mitZeilen(g(T, 'max'), [`${T} + ${fmt(aT)} = ${fmt(T + aT, 1)} mm`], { resultat: true })],
      [`b) Der Bund ist ${l[1]} breit. Spalte ${bis(l[1])}: ±${fmt(aB)}. Mindestmass heisst abziehen: ${l[1]} − ${fmt(aB)} = <b>${fmt(l[1] - aB, 1)} mm</b>.`, mitZeilen(tabM(l[1]), [`${l[1]} − ${fmt(aB)} = ${fmt(l[1] - aB, 1)} mm`], { resultat: true })],
      ['c) Für Durchmesser gilt die gleiche Tabelle. 34 liegt über 30: ±0,3. Also 34 − 0,3 = <b>33,7 mm</b>.', mitZeilen(g(34, 'min', '⌀'), ['34 − 0,3 = 33,7 mm'], { resultat: true })],
      [`d) Rundlauf ist kein Mass, sondern Lage. Darum zählt K. Diese Tabelle hat keine Spalten für die Länge: H ${fmt(LAUF.H)}, K <b>${fmt(LAUF.K)} mm</b>, L ${fmt(LAUF.L)}.`, tab([140, 140, 140, 140], [['Klasse', 'H', 'K', 'L'], ['Lauf', fmt(LAUF.H), fmt(LAUF.K), fmt(LAUF.L)]], [[0, 2], [1, 2]])],
      [`e) Such die Klammer. ${ans[4]} ist ein Hilfsmass, nur zur Information. Alle anderen Längen stehen ohne Zeichen, für sie gilt m.`, hebe(strich(b, [W.x[2], 470, W.x[3], 470]), '(40)')],
      [`Kontrolle: Rechne die Klammer aus. ${T} − ${l[0]} − ${l[1]} − ${l[3]} − ${l[4]} = ${T - rest} mm. Sie ergibt sich aus den anderen Massen. Darum braucht sie keine eigene Toleranz.`, kette(l, 2)],
    ]);
  },
  gz7: (p) => {
    const L = p.L as number, aL = ab2768m(L), t = h(p.tP), dh = fmt(p.dh, 3), ist = p.ist as string[], s = p.schlecht as number, a = antworten('gz7', p), zahlVon = (q: string) => Number(q.replace(',', '.'));
    const b: Bild = () => aufgabe('gz7').draw!(p as never), K = konsMasse(L, p.h as number), dL = fmt(Math.abs(zahlVon(ist[0]) - L), 2), dW = fmt(Math.abs(zahlVon(ist[4]) - 18), 2);
    const zeilen: string[][] = [['Merkmal', 'Abweichung', 'erlaubt'], [`Länge ${L}`, dL, fmt(aL)], ['Bohrungsachse', `f = ${fmt(p.f, 3)}`, t], ['⊥ linke Fläche', ist[2], p.tR as string], ['⊥ Stirnfläche', ist[3], fmt(rechtwK(16))], ['Wanddicke 18', dW, '0,2']];
    const namen = [`die Länge ${L}`, 'die Bohrungsachse', 'die linke Fläche', 'die rechte Stirnfläche', 'die Wanddicke 18'];
    return E([
      [gegGes(`Istmasse aus der Tabelle; Länge ${L} ist ${ist[0]}; Achse ist auf ${ist[1]}, soll auf ${p.h}`, 'a) Grenzabmass, b) erlaubte Rechtwinkligkeit, c) Positionsabweichung f, d) schlechtes Merkmal, e) Zusatz'), b],
      ['Frag bei jedem Merkmal: Hat es eine eigene Angabe? Wenn ja, gilt nur diese. Wenn nein, gilt ISO 2768-mK: m für Masse, K für Form und Lage.', hebe(b, /2768/)],
      [`a) Die Länge ${L} hat kein ±, also m. Spalte ${bis(L)}: <b>±${fmt(aL)} mm</b>.`, tabM(L)],
      [`b) Die rechte Stirnfläche hat keine Angabe, also K. Es zählt der kürzere Schenkel. Das ist die Dicke 16, nicht die Länge ${L}. Spalte bis 100: <b>${fmt(rechtwK(16))} mm</b>.`, tab([130, 110, 110, 120, 120], [['Schenkel', 'bis 100', 'bis 300', 'bis 1000', 'bis 3000'], ['K', ...RECHTW.K.map((v) => fmt(v))]], [[0, 1], [1, 1]])],
      [`c) Wie weit liegt die Achse daneben? Zwischen ${ist[1]} und ${p.h} sind es ${dh} mm. Die Zone geht nach beiden Seiten, darum mal 2: f = 2 · ${dh} = <b>${fmt(p.f, 3)} mm</b>.`, mitZeilen(strich(b, [158, K.yh, K.X(18) + 14, K.yh]), [`Abstand zur Sollhöhe = ${dh} mm`, `f = 2 · ${dh} = ${fmt(p.f, 3)} mm`], { resultat: true })],
      [`d) Schreib alles nebeneinander und vergleiche Zeile für Zeile. Nur bei einer ist die Abweichung grösser als erlaubt: ${a[3]}.`, tab([220, 200, 160], zeilen, [[s + 1, 0], [s + 1, 1], [s + 1, 2]])],
      [`Kontrolle: Es soll genau ein Merkmal schlecht sein. Vier Zeilen sind gut, ${namen[s]} nicht: ${zeilen[s + 1][1].replace('f = ', '')} > ${zeilen[s + 1][2]}. Das passt zum Text.`, tab([220, 200, 160], [['Merkmal', 'erlaubt', 'Urteil'], ...zeilen.slice(1).map((r, i) => [r[0], r[2], i === s ? 'Ausschuss' : 'gut'])], [[s + 1, 2]], { gut: C.M, Ausschuss: '#b3261e' })],
      [`e) Die neue Allgemeintoleranz füllt nur Lücken. Bezüge und Flächen mit eigener Angabe fallen weg. Übrig bleibt eine: ${a[4]}. Das steht im GPS-Guide, noch nicht im Normen-Auszug.`, () => aufgabe('gz7').loesungsbild!(p as never)],
    ]);
  },
  gz4: (p) => {
    const b: Bild = () => aufgabe('gz4').draw!(p as never), fertig: Bild = () => aufgabe('gz4').loesungsbild!(p as never), a = antworten('gz4', p);
    const r1 = z('rechtwinkligkeit', p.tR, ['A'], { zone: '⌀' }), r2 = z('koaxialitaet', p.tK, ['B'], { zone: '⌀' });
    return E([
      ['Übersetze den Satz in drei Felder. Was verlangt er (Symbol)? Wie gross und welche Form hat die Zone (Wert)? Wozu muss es passen (Bezug)?', nr(b, 1, 2)],
      ['Bei 1 und 2 geht es beide Male um eine Achse. Trotzdem ist die Frage verschieden. «Senkrecht» ist eine Richtung. «Auf derselben Achse» ist ein Ort.', richtungOderOrt],
      [`a) Senkrecht heisst ⊥. Die Zone ist ein Zylinder, also ⌀${p.tR}. Senkrecht worauf? Auf der Planfläche, dort steht A. Ergibt <b>${zeileText(r1)}</b>.`, rahmenGross(r1, ['Symbol', 'Zone', 'Bezug'])],
      [`b) Gleiche Achse heisst Koaxialität. Zylinder, also ⌀${p.tK}. Der Partner ist die Achse von ⌀70, dort steht B. Ergibt <b>${zeileText(r2)}</b>.`, rahmenGross(r2, ['Symbol', 'Zone', 'Bezug'])],
      [`c) Schrauben passen nur, wenn die Löcher am richtigen Ort sind. Das sagt die ${a[2]}. CZ hält alle vier Löcher zusammen fest. Der Durchmesser ⌀9 sagt nichts über den Ort.`, czSz],
      [`d) Stell dir ein perfektes Rohr mit dem Höchstmass vor. ${a[3]} Ist der Ansatz krumm, muss er dünner sein. Über senkrecht sagt Ⓔ nichts.`, huelle],
      ['Kontrolle: Lies beide Rahmen in der fertigen Zeichnung zurück. Beide Pfeile enden in einer Masslinie. Das heisst Achse, und dazu passt das ⌀ vor dem Wert.', strich(fertig, [458, 87, 458, 178], [180, 184, 180, 215])],
    ]);
  },
  gz5: (p) => {
    const f = p.falsch as number[], b: Bild = () => aufgabe('gz5').draw!(p as never), l = [22, 10, 40, 22, (p.T as number) - 94], W = wellenMasse(l), R = WELLE(), start = Math.min(...f) as B.WellenNr;
    const why = (n: number) => (aufgabe('gz5').asks(p as never) as { why?: (string | undefined)[] }[])[n - 1].why!.find(Boolean)!;
    const falschZ = (aufgabe('gz5').asks(p as never) as { start?: GtZeile[] }[])[5].start![0];
    const ort: Record<number, Bild> = {
      1: strich(nr(b, 1), ...mantel(l, 0)), 2: strich(nr(b, 2), ...mantel(l, 2)), 3: strich(nr(b, 3), [W.x[4], 290, W.x[5] + 14, 290]),
      4: strich(nr(b, 4), [W.x[2], 290 - W.r[1], W.x[2], 290 - W.r[2]], [W.x[2], 290 + W.r[2], W.x[2], 290 + W.r[1]]), 5: strich(nr(b, 5), [W.x[2], 470, W.x[3], 470]),
    };
    const frage: Record<number, string> = {
      1: 'Zylindrizität prüft nur die Form. Sie braucht keinen Partner.', 2: 'Beim Lauf dreht die Welle um eine Achse. Der Rahmen muss sagen, um welche.', 3: 'Koaxialität vergleicht zwei Achsen. Also braucht es ⌀ und einen Bezug, den es gibt.',
      4: 'Der Pfeil zeigt auf die Schulter am Bund. Auch beim Planlauf dreht die Welle.', 5: 'Zähle die Längen: Teile und Ganzes dürfen nicht alle verlangt sein.',
    };
    const lang = kette(l, f.includes(5) ? null : 2);
    return E([
      ['Prüfe jeden Rahmen mit drei Fragen. Passt der Bezug zum Symbol? Gibt es den Buchstaben in der Zeichnung? Stimmt das ⌀ vor dem Wert?', ring(ring(b, W.x[1] - 34, 290 + W.r[0] + 46, 26, 40), W.x[3] + 34, 290 + W.r[3] + 46, 26, 40)],
      ...[1, 2, 3, 4, 5].map((n): [string, Bild] => [`<b>Stelle ${n}:</b> ${frage[n]} ${f.includes(n) ? `Hier ist es <b>falsch</b>. ${why(n)}` : `Hier ist es <b>richtig</b>. ${why(n)}`}`, n === 5 ? lang : ort[n]]),
      [`Schreib Rahmen ${start} neu: <b>${zeileText(R[start][0])}</b>. ${start === 1 ? 'Form ohne Bezug, also nur zwei Felder.' : 'Der Bezug A-B ist die gemeinsame Achse beider Lagersitze. Um sie dreht die Welle wirklich.'}`, rahmenPaar(falschZ, R[start][0])],
      [`Kontrolle: Gefunden sind Stelle ${f[0]} und Stelle ${f[1]}. Das sind genau zwei, wie im Text verlangt. So sieht die Zeichnung richtig aus.`, () => aufgabe('gz5').loesungsbild!(p as never)],
    ]);
  },
  gz8: (p) => {
    const L = p.L as number, q = ab2768m(L), a = antworten('gz8', p), r1 = z('koaxialitaet', p.tK, ['A'], { zone: '⌀' }), r2 = z('rechtwinkligkeit', p.tR, ['A']), fertig: Bild = () => aufgabe('gz8').loesungsbild!(p as never), k = 200 / L;
    return E([
      [gegGes(`Bohrung ⌀20 H7, aussen ⌀28 r6, Bund ⌀36 × 5, Länge ${L}`, 'Skizze mit Bezug A und zwei Toleranzrahmen, Mindestmass der Länge'), buchsenSkizze(0)],
      ['Zeichne in dieser Reihenfolge: Mittellinie, Bohrung, Aussendurchmesser, Bund. Schraffiere nur das Material. Die Bohrung bleibt weiss, ihre Kanten links und rechts gehen ganz durch.', strich(buchsenSkizze(0), [230, 125, 230, 225], [420, 125, 420, 225])],
      [`a) Bezug ist die Achse der Bohrung. Achse heisst: Das Dreieck sitzt ${a[0]}. Auf der Mittellinie wäre unklar, welcher Durchmesser gemeint ist.`, buchsenSkizze(1)],
      [`b) «Fluchtet mit A» heisst Koaxialität. Die Zone ist ein Zylinder, also mit ⌀. Ergibt <b>${zeileText(r1)}</b>.`, rahmenGross(r1, ['Symbol', 'Zone', 'Bezug'])],
      [`e) Toleriert ist die Achse von ⌀28. Darum zeigt der Pfeil ${a[4]}. Neben der Masslinie wäre die Mantelfläche gemeint.`, strich(buchsenSkizze(2, p.tK as string), [470, 45, 470, 105])],
      [`c) «90° zu A» heisst ⊥. Die Anlagefläche ist eben. Ihre Zone sind zwei Ebenen, also kein ⌀. Ergibt <b>${zeileText(r2)}</b>.`, strich(fertig, [230 + 5 * k, 235 - 18 * k, 230 + 5 * k, 235 - 14 * k], [230 + 5 * k, 235 + 14 * k, 230 + 5 * k, 235 + 18 * k])],
      [`d) Die Länge ${L} hat kein ±, also Klasse m. Spalte ${bis(L)}: ±${fmt(q)}. Mindestmass = ${L} − ${fmt(q)} = <b>${fmt(L - q, 1)} mm</b>.`, mitZeilen(tabM(L), [`${L} − ${fmt(q)} = ${fmt(L - q, 1)} mm`], { resultat: true })],
      ['Kontrolle deiner Skizze: 1 Bezugsdreieck, 2 Rahmen, 3 Durchmesser, 2 Längen, Allgemeintoleranz beim Schriftfeld. Fehlt nichts?', hebe(fertig, '⌀36', '⌀20 H7', '⌀28 r6', '5', String(L), /2768/)],
    ]);
  },
};
