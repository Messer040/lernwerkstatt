// Bild-Erklärung: Aufgabe, Einteilung, Werkstoffe und ruhende Dichtungen (di1–di7).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, type Bild } from '../../../core/schritte';
import { eq, f, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { genug } from '../kupplungen/erklaerung-rechnen';
import { STAT } from './aufgaben';
import * as B from './bilder';
import type { Statisch } from './bilder';
import { LS, R, beidseits, gruppe, marke, mitZeilen, pfeil, rahmen, ring, stat, stelle } from './erklaerung-bilder';

const PI = Math.PI;
/** Woran man die Gruppe an ihren Beispielen erkennt. */
export const GR: Record<string, [string, string]> = {
  'ruhend (statisch)': ['Flachdichtung und Dichtungsmittel liegen zwischen verschraubten Teilen. Dort bewegt sich nichts.', 'Kolbenring und Wellendichtring wären bewegt. Sie stehen hier nicht.'],
  'bewegt, längs': ['Kolbenring und Faltenbalg gehören zu Kolben und Stange. Die fahren hin und her, also längs.', 'Drehend wäre eine Welle. Dann stünde hier der Radial-Wellendichtring.'],
  'bewegt, drehend': ['Radial-Wellendichtring und V-Ring sitzen an Wellen. Wellen drehen.', 'Längs wäre ein Kolben. Dann stünden hier Kolbenring und Faltenbalg.'],
  berührungslos: ['Labyrinth, Spalt und Rille: Überall bleibt ein Spalt. Nichts liegt an.', 'Die drei anderen Gruppen berühren immer das Gegenstück.'],
};
/** Kurzzeichen: Reihenfolge wie im Bild. */
export const KZ: Record<string, string> = {
  PUR: '<b>P</b>oly-<b>UR</b>ethan. Es ist das einzige ohne «Kautschuk» im Namen. Das R steht hier in «Ur».',
  NBR: '<b>N</b> = Nitril, <b>B</b> = Butadien, <b>R</b> = Rubber, das ist englisch für Kautschuk.',
  'EPD(M)': '<b>E</b> = Ethylen, <b>P</b> = Propylen, <b>D</b> = Dien.',
  SBR: '<b>S</b> = Styrol, <b>B</b> = Butadien, <b>R</b> = Rubber.',
};
export const beutel = (i: number): Bild => rahmen(() => B.ringe(['PUR', 'NBR', 'EPD(M)', 'SBR']), 12 + i * 157, 24, 146, 180);

/** Ruhende Dichtungen: sehen, Werkstoff, Wirkung. */
export const ST_SEH: Record<Statisch, { sieh: string; werk: string; wirk: string; nah: Statisch; nahT: string }> = {
  flach: { sieh: 'Zwischen Blau und Grün liegt eine flache Scheibe. Sie geht über die ganze Breite.', werk: 'Sie muss sich an raue Flächen anpassen und trotzdem Druck aushalten.', wirk: 'Die Schrauben pressen die ganze Scheibe zusammen. Sie füllt die Unebenheiten.', nah: 'profil', nahT: 'Dort liegt nur ein schmaler Ring in einer Nut.' },
  profil: { sieh: 'Unten in der Nut liegt ein kleiner runder Ring. Kreuzschraffur heisst Gummi.', werk: 'Er wird zusammengedrückt und muss zurückfedern. Das kann Gummi, ein Elastomer.', wirk: 'Die Kraft wirkt nur auf den schmalen Ring. Darum ist die Pressung dort gross.', nah: 'flach', nahT: 'Dort geht die Dichtung über die ganze Breite.' },
  mittel: { sieh: 'Zwischen den Flanschen ist nur ein dünner Film. Er quillt an den Rändern etwas heraus.', werk: 'Der Film wird flüssig aufgetragen. Ein festes Teil gibt es nicht.', wirk: 'Eine Paste fliesst in jede kleine Lücke. Danach wird sie fest oder bleibt zäh.', nah: 'flach', nahT: 'Dort liegt eine feste Scheibe mit überall gleicher Dicke.' },
  balg: { sieh: 'Eine gefaltete Hülle liegt über der Stange. Sie wird länger und kürzer.', werk: 'Der Stoff wird dauernd gefaltet. Er muss weich und zäh sein.', wirk: 'Der Balg deckt die blanke Stange zu. Staub kommt nicht mehr dran.', nah: 'schneid', nahT: 'Dort sitzt ein harter Ring fest auf einem Rohr.' },
  schneid: { sieh: 'Auf dem Rohr sitzt ein keilförmiger Ring. Links steckt er in einem Kegel.', werk: 'Er soll in ein Stahlrohr schneiden. Dafür muss die Kante härter sein als das Rohr.', wirk: 'Die Mutter schiebt ihn in den Kegel. Der Kegel drückt seine Kante ins Rohr.', nah: 'profil', nahT: 'Dort liegt ein weicher Ring in einer Nut.' },
};
/** Bild mit Pfeilen: so wirkt die ruhende Dichtung. */
export const stWirkt: Record<Statisch, Bild> = {
  flach: pfeil(() => B.statisch('flach'), 'F', [290, 108, 290, 154], [370, 108, 370, 154], [290, 222, 290, 176], [370, 222, 370, 176]),
  profil: pfeil(() => B.statisch('profil'), 'F', [338, 112, 338, 162], [338, 236, 338, 202]),
  mittel: pfeil(() => B.statisch('mittel'), 'F', [290, 108, 290, 158], [370, 108, 370, 158], [290, 222, 290, 172], [370, 222, 370, 172]),
  balg: pfeil(stat('balg'), 'V', [250, 14, 268, 40], [390, 14, 372, 40]),
  schneid: pfeil(() => B.statisch('schneid'), 'F', [450, 182, 392, 188], [322, 168, 312, 208]),
};
const p2 = (a: number, b: number): Bild => pfeil(() => B.pressung(`b_1 = ${a} mm`, `b_2 = ${b} mm`), 'F', ...[110, 143, 177, 210].map((x): [number, number, number, number] => [x, 118, x, 144]), ...[474, 486].map((x): [number, number, number, number] => [x, 104, x, 144]));

export const RUHEND: SchrittMap = {
  di1: (p) => E([
    ['Suche den Dichtring an der Welle (kreuzschraffiert). Schau dann, was links und was rechts von ihm ist.', () => B.lagerstelle({ text: true })],
    ['Rechts ist Öl für das Lager. Links ist die Umgebung mit Staub und Wasser. Der Dichtring steht genau dazwischen.', stelle({ text: true }, LS.rwdr)],
    [`a) Er sperrt in beide Richtungen: Öl bleibt drin, Staub bleibt draussen. Aufgaben: ${R('di1', p, 0)}.`, beidseits],
    [`b) Ohne Ring läuft das Öl aus. Die Kugeln laufen trocken. Zuerst ginge also ${R('di1', p, 1)}.`, stelle({ text: true }, LS.lager)],
    ['Nicht «Welle zentrieren und Lagerkräfte aufnehmen»: Das macht das Lager. Die weiche Dichtung trägt keine Last.', marke(stelle({ text: true }, LS.lager), 612, 20, false)],
  ]),
  di2: (p) => E([
    ['Der Name fehlt, die Beispiele rechts stehen da. Frage bei jedem Beispiel: Berührt es? Bewegt sich etwas?', () => B.uebersicht(p.x)],
    [GR[p.x][0], gruppe([p.x], p.x)],
    [`a) Die Gruppe heisst ${R('di2', p, 0)}. ${GR[p.x][1]}`, gruppe([p.x])],
    [`b) Die Stopfbuchse steht bei «längs» und bei «drehend», weil ${R('di2', p, 1)}.`, gruppe(['bewegt, längs', 'bewegt, drehend'])],
    ['Im Bild fährt eine Stange durch die Packung. Dreht statt der Stange eine Welle, dichtet die gleiche Packung auch.', () => B.stopfbuchse(true)],
  ]),
  di3: (p) => E([
    ['Formel ohne Zahlen: Kurzzeichen = Anfangsbuchstaben der Stoffe. Lies jeden Buchstaben einzeln und suche ihn im langen Namen.', () => B.ringe(Object.keys(KZ))],
    ...Object.keys(KZ).map((k, i): [string, Bild] => [`${'abcd'[i]}) ${k}: ${KZ[k]} Das ergibt ${R('di3', p, i)}.`, beutel(i)]),
    ['Verwechslung: NBR und SBR haben beide Butadien. Nur der erste Buchstabe zählt: <b>N</b>itril oder <b>S</b>tyrol. Für Mineralöl nimmt man NBR.', rahmen(beutel(1), 483, 24, 146, 180)],
  ]),
  di4: (p) => E([
    ['Vergleiche links und rechts. Was ist am Ring anders? Und welches Medium steht im Text?', () => B.quellen()],
    ['Rechts ist der Ring dicker als am Anfang. Von selbst wächst Gummi nicht. Er hat das Mineralöl aufgesaugt.', ring(() => B.quellen(), [475, 126, 62, 50])],
    [`a) Man sagt: Er ist gequollen. Ursache: ${R('di4', p, 0)}. Die Nut ist auf beiden Seiten gleich, sie ist nicht schuld.`, ring(() => B.quellen(), [165, 126, 62, 50], [475, 126, 62, 50])],
    ['Weicher Gummi wird in den Spalt gedrückt. Dort reisst er ein, und die Pumpe leckt.', ring(() => B.quellen(), [410, 165, 26, 15], [540, 165, 26, 15])],
    [`b) Es braucht einen Werkstoff, der Mineralöl erträgt: ${R('di4', p, 1)}. SBR und harter EPDM quellen in Mineralöl auch.`, beutel(1)],
  ]),
  di5: (p) => { const a = p.a as Statisch, z = ST_SEH[a]; return E([
    ['Suche zuerst das Teil, das weder blau noch grün ist. Beschreibe seine Form mit eigenen Worten.', () => B.statisch(a)],
    [`${z.sieh}`, stat(a)],
    [`a) Name: ${R('di5', p, 0)}. Nicht verwechseln: ${STAT[z.nah].name}. ${z.nahT}`, mitZeilen(stat(a), [STAT[a].name], { resultat: true })],
    [`b) ${z.werk} Geeignet: ${R('di5', p, 1)}. Falsch wäre «${STAT[a].werkF[0][0]}». ${STAT[a].werkF[0][1]}`, mitZeilen(stat(a), [STAT[a].werk])],
    [`c) ${z.wirk} Wirkung: ${R('di5', p, 2)}.`, stWirkt[a]],
  ]); },
  di6: (p) => { const F = p.F * 1000, q = (b: number) => F / (PI * p.d * b), b0: Bild = () => B.pressung(`b_1 = ${p.b1} mm`, `b_2 = ${p.b2} mm`); return E([
    [gegGes(`${f(`F = ${p.F} kN`)}, ${l(`d_m = ${p.d} mm`)}, ${l(`b_1 = ${p.b1} mm`)}, ${l(`b_2 = ${p.b2} mm`)}`, 'a) p_1 flach, b) p_2 Profil, c) Warum dichtet das Profil besser?'), b0],
    [`Denke dir den Dichtring aufgeschnitten. Er ist ein Streifen: Länge π · ${l('d_m')}, Breite ${l('b')}. Seine Fläche ist ${eq(`A = π · ${l('d_m')} · ${l('b')}`)}.`, mitZeilen(ring(b0, [160, 154, 74, 24], [480, 154, 34, 24]), ['A = π · d_m · b'])],
    [`Einheit: Verlangt ist N/mm². Die Längen sind schon in mm, die Kraft muss in N: ${eq(`${f('F')} = ${p.F} kN = ${f(`${fmt(F)} N`)}`)}`, mitZeilen(b0, [`F = ${fmt(F)} N`])],
    [`a) ${eq(`p_1 = ${fmt(F)} N : (π · ${p.d} mm · ${p.b1} mm) = <b>${fmt(q(p.b1))} N/mm²</b>`)}`, mitZeilen(ring(b0, [160, 154, 74, 24]), [`p_1 = ${fmt(F)} : (π · ${p.d} · ${p.b1})`, `p_1 = ${fmt(q(p.b1))} N/mm²`], { resultat: true })],
    [`b) Nur die Breite ändert: ${eq(`p_2 = ${fmt(F)} N : (π · ${p.d} mm · ${p.b2} mm) = <b>${fmt(q(p.b2))} N/mm²</b>`)}`, mitZeilen(ring(b0, [480, 154, 34, 24]), [`p_2 = ${fmt(F)} : (π · ${p.d} · ${p.b2})`, `p_2 = ${fmt(q(p.b2))} N/mm²`], { resultat: true })],
    [`c) Die Kraft ist beidseits gleich. Rechts drängt sie sich auf einem schmalen Streifen. Das Profil dichtet besser, weil ${R('di6', p, 2)}.`, p2(p.b1, p.b2)],
    [`Kontrolle: Die Fläche rechts ist ${p.b1} : ${p.b2} = ${fmt(p.b1 / p.b2)}-mal kleiner. Die Pressung muss ${fmt(p.b1 / p.b2)}-mal grösser sein: ${fmt(q(p.b1))} · ${fmt(p.b1 / p.b2)} ≈ ${fmt(q(p.b2))} N/mm². Stimmt.`, mitZeilen(b0, [`p_2 : p_1 = ${p.b1} : ${p.b2}`])],
  ], { falle: 'kN nicht in N umrechnen. Oder π vergessen: Der Ring ist rund, der Streifen ist π · d_m lang.' }); },
  di7: (p) => { const D = p.D / 10, A = (PI * D * D) / 4, q = p.p * 10, F = q * A, b0: Bild = () => B.deckel(`⌀${p.D}`), b1: Bild = () => B.deckel(`⌀${p.D}`, true), sA = genug(A, (x) => q * x, 1), sF = genug(F, (x) => x / p.n); return E([
    [gegGes(`Überdruck ${v(`p = ${p.p} bar`)}, ${l(`D = ${p.D} mm`)}, ${p.n} Schrauben`, `a) Kraft ${f('F')} auf den Deckel, b) Kraft ${f('F_S')} je Schraube`), b0],
    ['Bis wohin drückt das Öl? Es kriecht bis zum O-Ring, weiter kommt es nicht. Darum zählt der Durchmesser am O-Ring.', ring(b0, [139, 144, 24, 22], [501, 144, 24, 22])],
    [`Einheiten passend machen: ${eq(`${v('p')} = ${p.p} bar = ${v(`${q} N/cm²`)}`)}. Dazu gehört cm: ${eq(`${l('D')} = ${p.D} mm = ${l(`${fmt(D)} cm`)}`)}.`, mitZeilen(b0, [`p = ${q} N/cm²`, `D = ${fmt(D)} cm`])],
    [`Gedrückte Fläche, ein Kreis: ${eq(`A = π · (${fmt(D)} cm)² : 4 = ${sA} cm²`)}`, mitZeilen(b0, [`A = π · ${fmt(D)}² : 4 = ${sA} cm²`])],
    [`a) ${eq(`${f('F')} = ${v('p')} · A = ${q} N/cm² · ${sA} cm² = ${f(`${fmt(F)} N`)}`)}`, mitZeilen(b1, [`F = ${q} · ${sA}`, `F = ${fmt(F)} N`], { resultat: true })],
    [`b) Alle ${p.n} Schrauben halten zusammen dagegen: ${eq(`${f('F_S')} = ${sF} N : ${p.n} = ${f(`${fmt(F / p.n)} N`)}`)}`, mitZeilen(ring(b0, [88, 135, 30, 84], [552, 135, 30, 84]), [`F_S = ${sF} : ${p.n}`, `F_S = ${fmt(F / p.n)} N`], { resultat: true })],
    [`Kontrolle rückwärts: ${fmt(F)} N : ${sA} cm² ≈ ${q} N/cm², das sind ${p.p} bar. In Wirklichkeit müssen die Schrauben mehr halten. Sie pressen auch den O-Ring.`, mitZeilen(b1, ['F : A = p'])],
  ], { falle: 'mm mit N/cm² mischen. Oder D als Radius einsetzen: Dann wird die Kraft 4-mal zu gross.' }); },
};
