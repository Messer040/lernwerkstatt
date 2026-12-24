// Bild-Erklärungen «Kegel»: Werkzeugkegel, Kegelsitz, Kegelprüfung, Angabe auf der Zeichnung und Rest der Probeklausur.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { angabe, fehlt, feld, gewinde, haelfte, kraftdreieck, laenge, lehren, R1, ring, schieben, spalt, strich, strichArt, stueck, tanDreieck, vergleich, winkel, wkz, zeichen, zeile, type Wkz } from './erklaerung-bilder';
import { MORSE, STEIL_C, einsZu, einstellwinkel, normalkraft, radialWeg } from './rechnen';

type Paar = [string, Bild];
type Art = 'steil' | 'flach';
const MORSE_W = fmt(einstellwinkel(1 / 20), 1), STEIL_W = fmt(einstellwinkel(STEIL_C), 1);
const VGL = (an?: number) => vergleich([[20, 'Morse 1 : 20'], [24 / 7, 'Steil 7 : 24']], an);
const DREI = (an?: number) => vergleich([[20, 'Morse 1 : 20'], [24 / 7, 'Steil 7 : 24'], [9.98, 'HSK 1 : 9,98']], an);
/** Gleiche Reihenfolge wie WKZ_KEGEL in aufgaben.ts. */
const WK: { a: Wkz; name: string; C: string; nr: string; anw: string; c: string; n: string; w: string }[] = [
  { a: 'morse', name: 'Morsekegel', C: 'etwa 1 : 20', nr: 'Nr. 0 bis 6', anw: 'Bohrer, Reibahlen, Zentrierspitzen', c: 'Er ist der flachste der drei. Der Wert ist je nach Nummer leicht anders, darum «etwa».', n: 'Es sind die kleinsten Nummern. Die Zahl ist nur eine Grösse, kein Mass in mm.', w: 'Er klemmt von selbst. Das genügt für Werkzeuge, die nur in Achsrichtung drücken.' },
  { a: 'steil', name: 'Steilkegel', C: '7 : 24', nr: 'Nr. 30 bis 60', anw: 'Fräsdorne und Messerköpfe an Fräsmaschinen', c: 'Er ist der steilste. Auf 24 mm Länge sind es 7 mm im Durchmesser.', n: 'Fräsmaschinen haben grosse Aufnahmen. Üblich ist zum Beispiel 40.', w: 'Er löst sich leicht und wird mit einer Zugstange gehalten. Das passt zur Fräsmaschine.' },
  { a: 'hsk', name: 'Hohlschaftkegel', C: '1 : 9,98', nr: 'HSK-A 32 bis HSK-A 100', anw: 'schneller Werkzeugwechsel mit Plananlage', c: 'Er liegt dazwischen, fast 1 : 10. Der krumme Wert ist genormt.', n: 'HSK ist die Abkürzung für Hohlschaftkegel.', w: 'Kegel und Planfläche liegen gleichzeitig an. So sitzt das Werkzeug nach jedem Wechsel gleich.' },
];
/** Gleiche Reihenfolge wie AUSSAGEN in klausur.ts. */
const AUS: [string, boolean, string, () => Bild][] = [
  ['Drehmoment durch Reibung', true, 'Die Axialkraft presst die Flächen zusammen. Die Reibung nimmt die Nabe mit, das ist Kraftschluss.', () => () => B.kegelsitz({ reihe: ['steil', 'flach'] })],
  ['formschlüssig wie eine Passfeder', false, 'Die Kegelflächen sind glatt. Nichts greift ineinander, es hält nur die Reibung.', () => spalt(null)],
  ['zentriert genau', true, 'Der Kegel rutscht hinein, bis er rundum anliegt. Dann liegen beide Achsen aufeinander.', () => spalt(null)],
  ['Morsekegel klemmt von selbst', true, `Sein halber Winkel ist nur etwa ${MORSE_W}°. So flach hält die Reibung ihn fest.`, () => VGL(0)],
  ['Steilkegel hält ohne Anzugsstange', false, `Mit ${STEIL_W}° ist er zu steil zum Klemmen. Die Stange muss ihn festziehen.`, () => wkz({ an: 'steil', zug: true })],
  ['Späne stören nicht', false, 'Ein Span hält den Kegel auf einer Seite ab. Das Werkzeug sitzt schief und läuft unrund.', () => spalt('gross')],
  ['Hohlschaftkegel mit Planfläche', true, 'Gelb ist die Planfläche am Bund. Sie begrenzt, wie tief der Kegel hineingeht.', () => wkz({ an: 'hsk', plan: true })],
  ['1 : 50 nimmt schneller ab als 1 : 5', false, 'Grosse Zahl hinten heisst flach. Bei 1 : 5 ist der Durchmesser nach 50 mm schon 10 mm kleiner, bei 1 : 50 nur 1 mm.', () => vergleich([[5, '1 : 5'], [50, '1 : 50']])],
];
const FEHL: Record<string, [string, string]> = {
  verkehrt: ['Die Spitze des Sinnbilds zeigt in die falsche Richtung.', 'Der Kegel wird nach rechts dünner, die Spitze zeigt aber nach links.'],
  neigung: ['Das Sinnbild gehört zur Neigung, nicht zum Kegel.', 'Das Dreieck hat einen rechten Winkel. Beim Kegel ist es oben und unten gleich.'],
  ohne: ['Vor der Zahl fehlt das Sinnbild für den Kegel.', 'Es steht nur die Zahl da. Man weiss nicht, ob Kegel oder Neigung gemeint ist.'],
};
const LAGE = {
  gut: ['Bohrung in Ordnung', 'Die Stirnfläche liegt zwischen den beiden Marken. Der grosse Durchmesser ist in der Toleranz.', 'tief', 'Bei einer zu grossen Bohrung sähe es so aus: Beide Marken verschwinden im Werkstück.'],
  tief: ['Bohrung zu gross', 'Beide Marken stecken im Werkstück. Der Dorn fand erst weit innen Halt.', 'gut', 'So müsste es aussehen: eine Marke drinnen, eine draussen.'],
  flach: ['Bohrung zu klein', 'Beide Marken sind noch draussen. Der Dorn klemmt zu früh.', 'gut', 'So müsste es aussehen: eine Marke drinnen, eine draussen.'],
} as const;

export const WERKZEUG: SchrittMap = {
  kg17: () => E([
    ['Stell dir beide Kegel vor: den schlanken Bohrerschaft und den dicken Fräsdorn. Welcher ist flacher?', wkz()],
    ['Hier mit echtem Winkel: Der Morsekegel ist fast ein Zylinder. Der Steilkegel wird auf kurzer Länge viel dünner.', vergleich([[20, 'Morsekegel'], [24 / 7, 'Steilkegel']])],
    [`a) Alle sieben Grössen liegen zwischen 1 : ${MORSE[5]} und 1 : ${MORSE[1]}. Darum: <b>etwa 1 : 20 (je nach Grösse)</b>.`, feld(() => B.kegelTabelle({}), [108, 51, 424, 240])],
    ['b) Beim Steilkegel gilt ein Wert für alle: <b>7 : 24</b>. Auf 24 mm Länge ändert sich der Durchmesser um 7 mm.', zeile(() => B.kegelTabelle({}), 7)],
    [`Falle 1 : 24: Das wäre sogar flacher als ein Morsekegel. 7 : 24 ist etwa ${einsZu(+(24 / 7).toFixed(1))}, also steil.`, stueck({ L: '24 mm', s: '3,5 mm' })],
  ]),
  kg20: () => E([
    [`Vergleiche die beiden Winkel aus dem Text: ${MORSE_W}° und ${STEIL_W}°. Was macht ein flacher Keil, was ein stumpfer?`, VGL()],
    ['Beide werden gleich stark hineingedrückt. Beim flachen Kegel entsteht daraus eine viel grössere Kraft quer zur Fläche.', kraftdreieck({ an: 1 })],
    ['a) Viel Kraft auf der Fläche gibt viel Reibung. Er hält, weil <b>sein Kegelwinkel klein ist (Reibung hält ihn).</b>', wkz({ an: 'morse' })],
    ['Durchmesser und Länge sind nicht der Grund. Auch der kleine Morsekegel 1 klemmt von selbst.', feld(() => B.kegelTabelle({ d1: true }), [38, 85, 564, 36])],
    ['b) Der Steilkegel klemmt nicht. Löst man die Zugstange, ist er frei: <b>Er löst sich leicht.</b> Das macht den Wechsel schnell.', wkz({ an: 'steil', zug: true })],
  ]),
  kg21: (p) => { const r = [...p.reihe] as Art[], fl = r.indexOf('flach'), AB = 'AB', b: Bild = () => B.kegelsitz({ reihe: r, gleich: true }); return E([
    [`Beide Naben bekommen die gleiche Axialkraft ${f('F_a')}. Nur die Schräge ist verschieden. Schau, welcher Kegel flacher ist.`, b],
    [`${f('F_N')} steht senkrecht auf der Mantelfläche. Nur ein kleiner Teil davon zeigt längs der Achse. Dieser Teil muss so gross wie ${f('F_a')} sein.`, kraftdreieck({ reihe: r })],
    [`a) Beim flachen Kegel steht ${f('F_N')} fast quer. Sie muss sehr gross werden, bis der kleine Teil reicht: <b>Kegel ${AB[fl]} (flacher Kegel)</b>.`, kraftdreieck({ reihe: r, an: fl })],
    ['Gleiche Axialkraft heisst also nicht gleiche Normalkraft. So spaltet auch ein schlanker Keil das Holz leichter als ein stumpfer.', haelfte(() => B.kegelsitz({ reihe: r }), fl)],
    [`b) Mehr ${f('F_N')} gibt mehr Reibung. Und die Reibung nimmt die Nabe mit: <b>grössere F_N, grösseres Drehmoment</b>.`, () => B.kegelsitz({ reihe: r })],
  ]); },
  kg22: () => { const b: Bild = () => B.kegel({ C: '1 : 5', D: 'D', d: 'd', L: 'L', name: 'Wellenkegel für eine Zahnriemenscheibe' }); return E([
    ['Prüfe drei Eigenschaften einzeln: Hat es Spiel? Läuft es rund? Wie viel Drehmoment geht durch?', b],
    ['Spiel: Die Scheibe wird auf den Kegel gepresst, bis sie rundum anliegt. Es bleibt kein Spalt, also <b>spielfrei</b>.', spalt(null)],
    ['Rundlauf: Der Kegel schiebt die Nabe von allen Seiten zur Mitte. Sie <b>läuft zentrisch</b>.', winkel({ teil: 'beide' })],
    ['Drehmoment: Aus der Axialkraft wird eine grosse Normalkraft. Viel Reibung überträgt <b>grosse Drehmomente</b>.', () => B.kegelsitz({ reihe: ['steil', 'flach'] })],
    ['Alles zusammen: <b>spielfrei, läuft zentrisch, grosse Drehmomente</b>. «Mit Spiel» wäre eine Nabe auf einem zylindrischen Zapfen.', b],
  ]); },
  kg32: (p) => {
    const w1 = 1 / (2 * p.x1), w2 = 1 / (2 * p.x2), a = einstellwinkel(1 / p.x1), b2 = einstellwinkel(1 / p.x2), sin = (w: number) => fmt(Math.sin(Math.atan(w)), 6);
    const FA = fmt(normalkraft(p.F, 1 / p.x1), 2), FB = fmt(normalkraft(p.F, 1 / p.x2), 1), hA = fmt(radialWeg(p.s, 1 / p.x1), 4), hB = fmt(radialWeg(p.s, 1 / p.x2), 4), b: Bild = () => B.kegelsitz({ reihe: ['steil', 'flach'] });
    return E([
      [gegGes(`${f(`F_a = ${p.F} kN`)}, C = 1 : ${p.x1} (A) und 1 : ${p.x2} (B), ${l(`s = ${p.s} mm`)}`, `${f('F_N')} und ${l('h')} für A und B`), b],
      [`Zuerst die halben Winkel: A ${eq(`tan(α/2) = 1 : ${2 * p.x1}`)}, also ${fmt(a, 3)}°. B ${eq(`tan(α/2) = 1 : ${2 * p.x2}`)}, also ${fmt(b2, 3)}°.`, mitZeilen(tanDreieck('1', '2 · x'), [`A: α/2 = ${fmt(a, 3)}°`, `B: α/2 = ${fmt(b2, 3)}°`])],
      [`Im Kraftdreieck ist ${f('F_a')} die kurze Seite gegenüber α/2 und ${f('F_N')} die lange. Darum Sinus, und darum teilen.`, kraftdreieck({ fa: `${p.F} kN` })],
      [`a) ${eq(`F_N = ${p.F} kN : sin(α/2) = ${p.F} kN : ${sin(w1)} = <b>${FA} kN</b>`)}`, mitZeilen(kraftdreieck({ fa: `${p.F} kN`, an: 0, fn: [`${FA} kN`, 'F_N'] }), [`F_N = ${p.F} kN : ${sin(w1)}`, `F_N = ${FA} kN`], R1)],
      [`b) ${eq(`F_N = ${p.F} kN : ${sin(w2)} = <b>${FB} kN</b>`)}`, mitZeilen(kraftdreieck({ fa: `${p.F} kN`, an: 1, fn: [`${FA} kN`, `${FB} kN`] }), [`F_N = ${p.F} kN : ${sin(w2)}`, `F_N = ${FB} kN`], R1)],
      [`c) Die Nabe rutscht ${p.s} mm die Schräge hinauf. Am Radius zählt nur C : 2. ${eq(`h = ${p.s} mm : ${2 * p.x1} = <b>${hA} mm</b>`)}`, mitZeilen(schieben({ s: `${p.s} mm`, an: 0, h: [`h = ${hA}`, 'h = ?'] }), [`h = ${p.s} mm : ${2 * p.x1}`, `h = ${hA} mm`], R1)],
      [`d) ${eq(`h = ${p.s} mm : ${2 * p.x2} = <b>${hB} mm</b>`)}`, mitZeilen(schieben({ s: `${p.s} mm`, an: 1, h: [`h = ${hA}`, `h = ${hB}`] }), [`h = ${p.s} mm : ${2 * p.x2}`, `h = ${hB} mm`], R1)],
      [`Kontrolle: B ist ${fmt(p.x2 / p.x1, 1)}-mal so flach. Die Kraft ist etwa ${fmt(p.x2 / p.x1, 1)}-mal so gross, die Dehnung ${fmt(p.x2 / p.x1, 1)}-mal kleiner. Was man an Kraft gewinnt, verliert man am Weg.`, vergleich([[p.x1, `A 1 : ${p.x1}`], [p.x2, `B 1 : ${p.x2}`]])],
    ]);
  },
  kg33: (p) => { const z = WK[p.i], v = WK[(p.i + 1) % 3]; return E([
    [`Suche im Bild den ${z.name}. Achte auf die Schräge, die Länge und darauf, ob er hohl ist.`, wkz({ an: z.a })],
    [`a) ${z.c} C = <b>${z.C}</b>`, DREI(p.i)],
    [`b) <b>${z.nr}</b>. ${z.n}`, wkz({ an: z.a })],
    [`c) ${z.w} Anwendung: <b>${z.anw}</b>.`, z.a === 'hsk' ? wkz({ an: 'hsk', plan: true }) : z.a === 'steil' ? wkz({ an: 'steil', zug: true }) : kraftdreieck({ an: 1 })],
    [`Nicht verwechseln mit dem ${v.name}: ${v.C}, ${v.nr}.`, wkz({ an: v.a })],
  ]); },

  // ================= Prüfung und Zeichnung =================
  kg24: (p) => { const inn = p.art === 'innen', b: Bild = () => B.kegel({ innen: inn, name: inn ? 'Innenkegel' : 'Aussenkegel' }); return E([
    [inn ? 'Der Kegel ist hier ein Loch im Werkstück. Die Lehre muss also hineinpassen.' : 'Der Kegel ist hier ein Zapfen. Die Lehre muss also darüberpassen.', b],
    [`Eine Lehre ist immer das Gegenstück. ${inn ? 'Zum Loch gehört ein Dorn.' : 'Zum Zapfen gehört eine Hülse.'}`, lehren({ an: p.art, namen: false })],
    [`Sie muss auch kegelig sein: <b>${inn ? 'Kegellehrdorn' : 'Kegellehrhülse'}</b>.`, lehren({ an: p.art })],
    [inn ? 'Die Kegellehrhülse ist innen hohl. In eine Bohrung kannst du sie nicht stecken.' : 'Der Kegellehrdorn ist aussen kegelig. Über einen Zapfen kannst du ihn nicht schieben.', lehren({ an: inn ? 'aussen' : 'innen' })],
    [inn ? 'Die Grenzrachenlehre prüft nur Wellen mit gleichbleibendem Durchmesser. Einen Winkel erkennt sie nicht.' : 'Der Grenzlehrdorn prüft nur Bohrungen mit gleichbleibendem Durchmesser. Einen Winkel erkennt er nicht.', winkel({ teil: 'beide' })],
  ]); },
  kg25: (p) => { const g = p.nicht === 'gross', b: Bild = () => B.kreidestrich(p.nicht), hier = g ? 'am grossen Durchmesser' : 'am kleinen Durchmesser', dort = g ? 'kleinen' : 'grossen'; return E([
    ['Der Strich soll dir etwas über die ganze Länge des Kegels sagen. Überlege, in welche Richtung er dann laufen muss.', b],
    ['a) <b>dünn, in axialer Richtung (längs)</b>. Ein Strich ringsum zeigt nur eine einzige Stelle der Länge.', strichArt()],
    ['Jetzt drehst du die Lehre auf dem Kegel. Wo sich beide berühren, reibt die Lehre die Kreide weg.', spalt(null)],
    [`Suche im Bild den Teil, der noch klar ist. Er liegt ${hier}. Dort hat die Lehre nichts berührt.`, ring(b, g ? 232 : 368, g ? 94 : 111, 84, 26)],
    [`b) <b>Der Kegel trägt ${hier} nicht.</b> Im Schnitt siehst du dort einen Spalt.`, spalt(p.nicht)],
    [`Am ${dort} Durchmesser ist die Kreide verwischt. Dort trägt er. Darum ist auch «nirgends» falsch.`, ring(b, g ? 368 : 232, g ? 111 : 94, 84, 26)],
  ]); },
  kg26: (p) => { const L = LAGE[p.lage as keyof typeof LAGE], b: Bild = () => B.lehrdorn(p.lage, { frage: true }); return E([
    ['Suche die Stirnfläche des Werkstücks. Dann schau, wo die zwei Ringmarken dazu liegen.', b],
    ['Der Dorn ist kegelig. In einer weiten Bohrung rutscht er tief hinein, in einer engen klemmt er früh. So zeigt die Tiefe den Durchmesser.', strich(b, [300, 40, 300, 240])],
    [`${L[1]} Urteil: <b>${L[0]}</b>.`, ring(b, 300 + (p.lage === 'tief' ? -34 : p.lage === 'flach' ? 34 : 0), 140, 34, 92)],
    [L[3], () => B.lehrdorn(L[2])],
    [p.lage === 'flach' ? 'Merke: zu klein kann man nacharbeiten. Es ist noch Werkstoff da.' : p.lage === 'tief' ? 'Merke: zu gross ist Ausschuss. Weggenommenen Werkstoff bringt man nicht zurück.' : 'Merke: Die eine Marke steht für das kleinste erlaubte Mass, die andere für das grösste.', () => B.lehrdorn(p.lage)],
  ]); },
  kg27: (p) => { const dd = p.d2 - p.d1, x = p.lm / dd, u = x < p.xs * 0.99 ? 'zu steil' : x > p.xs * 1.01 ? 'zu flach' : 'wie Soll', xs = fmt(x, 2), b: Bild = () => B.kegel({ D: `d_2 = ${fmt(p.d2, 3)}`, d: `d_1 = ${fmt(p.d1, 3)}`, L: `l = ${p.lm}`, name: 'Zwei Prüfdurchmesser im Abstand l' }), sd = p.lm / p.xs; return E([
    [gegGes(`${l(`d_1 = ${fmt(p.d1, 3)} mm`)}, ${l(`d_2 = ${fmt(p.d2, 3)} mm`)}, ${l(`l = ${p.lm} mm`)}, Soll ${einsZu(p.xs)}`, 'gemessenes C und Urteil'), b],
    ['Das Messgerät misst nicht den ganzen Kegel. Es braucht nur zwei Durchmesser und ihren Abstand. Gerechnet wird genau gleich.', fehlt(b)],
    [`${eq(`d_2 − d_1 = ${fmt(p.d2, 3)} mm − ${fmt(p.d1, 3)} mm = ${fmt(dd, 3)} mm`)}`, mitZeilen(fehlt(b), [`d_2 − d_1 = ${fmt(dd, 3)} mm`])],
    [`a) ${eq(`x = ${p.lm} mm : ${fmt(dd, 3)} mm = ${xs}`)}, also ${eq(`C = <b>1 : ${xs}</b>`)}`, mitZeilen(laenge(b), [`x = ${p.lm} : ${fmt(dd, 3)}`, `C = 1 : ${xs}`], R1)],
    [`b) Gemessen ${xs}, verlangt ${p.xs}. ${u === 'wie Soll' ? 'Beide Zahlen sind praktisch gleich' : u === 'zu steil' ? 'Kleinere Zahl hinten heisst: gleiche Änderung auf kürzerer Länge' : 'Grössere Zahl hinten heisst: gleiche Änderung braucht mehr Länge'}. Der Kegel ist <b>${u}</b>.`, vergleich([[p.xs, `Soll ${einsZu(p.xs)}`], [x, `Ist 1 : ${xs}`]], 1)],
    [`Kontrolle über den Durchmesser: Soll wären ${eq(`${p.lm} mm : ${p.xs} = ${fmt(sd, 3)} mm`)} Unterschied. Gemessen sind ${fmt(dd, 3)} mm. Das ist ${u === 'wie Soll' ? 'gleich viel' : u === 'zu steil' ? 'zu viel' : 'zu wenig'}.`, fehlt(b)],
  ]); },
  kg28: (p) => { const r = p.reihe as B.Angabe[], i = (a: B.Angabe) => r.indexOf(a), b: Bild = () => B.angabenTafel([...r], einsZu(p.x)), N = 'ABCD'; return E([
    ['Alle vier Kegel sind gleich und werden nach rechts dünner. Vergleiche nur, was vor der Zahl steht.', b],
    [`${N[i('ohne')]}: Vor der Zahl steht nichts. ${einsZu(p.x)} könnte auch ein Massstab oder eine Neigung sein.`, angabe(b, i('ohne'))],
    ['Es gibt zwei ähnliche Sinnbilder. Das gleichschenklige Dreieck sieht aus wie ein Kegel. Das rechtwinklige hat nur eine schräge Seite.', zeichen()],
    [`${N[i('neigung')]}: Hier steht das rechtwinklige Dreieck. Es gehört zur Neigung.`, angabe(b, i('neigung'))],
    [`${N[i('verkehrt')]}: Das Dreieck stimmt, zeigt aber nach links. Dort ist der Kegel dick.`, angabe(b, i('verkehrt'))],
    [`Richtig ist <b>${N[i('richtig')]}</b>: gleichschenkliges Dreieck, Spitze zum dünnen Ende, dann die Zahl.`, angabe(b, i('richtig'))],
  ]); },
  kg29: (p) => { const k: Bild = () => B.kegel({ D: 'D', d: 'd', L: 'L', C: '1 : x', spitze: 'α' }), ok = ['Kegelwinkel α', 'Kegellänge L', 'Kegelverhältnis C', 'Durchmesser D', 'Rautiefe'], im = ['α', 'L', '1 : x', 'D']; const drei = p.drei as number[], w = drei.filter((i) => i < 4); return E([
    ['Suche jede Grösse im Bild des Kegels. Was du dort nicht zeigen kannst, ist verdächtig.', k],
    [`Im Bild findest du: ${w.map((i) => ok[i]).join(', ')}. Das alles sind Prüfgrössen am Kegel.`, hebe(k, ...w.map((i) => im[i]))],
    ['Die Rautiefe siehst du nicht als Mass. Sie zählt trotzdem: Nur eine glatte Mantelfläche trägt gut.', spalt(null)],
    [`<b>${p.falsch}</b> gehört nicht dazu. ${p.falsch === 'Steigung P' ? 'Die Steigung ist der Abstand von Gang zu Gang.' : 'Flanken sind die schrägen Seiten der Gewindegänge.'} Ein Kegel hat keine Gänge.`, gewinde(p.falsch)],
    p.falsch === 'Flankenwinkel' ? ['Falle: Kegelwinkel und Flankenwinkel klingen ähnlich. Der Kegelwinkel liegt an der Kegelspitze, der Flankenwinkel zwischen zwei Gängen.', winkel({ teil: 'ganz' })]
      : p.falsch === 'Steigung P' ? ['Falle: Auch ein Kegel hat eine Schräge. Sie heisst aber Kegelverhältnis oder Neigung, nicht Steigung.', stueck({ L: 'x mm', s: '0,5 mm' })]
        : ['Falle: Auch der Kegel hat Durchmesser. Sie heissen D und d, ohne «Flanke».', hebe(() => B.kegel({ D: 'D', d: 'd', L: 'L' }), 'D', 'd')],
  ]); },

  // ================= Probeklausur =================
  kgk2: (p) => { const [n, n2] = p.m as number[], T: Bild = () => B.kegelTabelle({}); return E([
    [`Suche im Tabellenbuch die Seite der Werkzeugkegel. So ist die Tabelle aufgebaut: links der Kegel, rechts die Verjüngung.`, T],
    [`a) Geh zur Zeile Morsekegel ${n} und lies rechts: <b>1 : ${MORSE[n]}</b>.`, zeile(T, n)],
    [`Alle Morsekegel sehen fast gleich aus. 1 : ${MORSE[n2]} gehört zur Zeile ${n2}. Leg ein Lineal unter die Zeile.`, zeile(T, n2)],
    ['b) Zuunterst steht der Steilkegel: <b>7 : 24</b>. Bei 1 : 24 fehlt die 7, das wäre viel flacher.', zeile(T, 7)],
    ['c) Er klemmt nicht, eine Zugstange hält ihn. So wechselt die Fräsmaschine schnell: <b>Fräsdorn in der Frässpindel</b>.', wkz({ an: 'steil', zug: true })],
    ['Bohrer und Zentrierspitze stecken in der Pinole. Dort gibt es keine Zugstange. Sie brauchen den Morsekegel, der selbst klemmt.', wkz({ an: 'morse' })],
  ]); },
  kgk3: (p) => { const r = p.r as B.Angabe[], i = r.indexOf('richtig'), j = r.indexOf(p.z), b: Bild = () => B.angabenTafel(r, einsZu(p.x)), N = 'ABCD', rest = r.filter((x) => x !== 'richtig' && x !== p.z); return E([
    ['Stelle bei jedem Bild drei Fragen: Ist ein Sinnbild da? Ist es das richtige? Zeigt die Spitze zum dünnen Ende?', b],
    ['Zum Kegel gehört das gleichschenklige Dreieck. Seine Spitze zeigt dorthin, wo das Teil dünner wird.', zeichen(0)],
    [`a) Dreimal ja gibt es nur bei <b>${N[i]}</b>.`, angabe(b, i)],
    [`b) Bei ${N[j]}: ${FEHL[p.z][1]} <b>${FEHL[p.z][0]}</b>`, angabe(b, j)],
    [`Die anderen Fehler stecken woanders. ${rest.map((x) => `${N[r.indexOf(x)]}: ${x === 'ohne' ? 'kein Sinnbild' : x === 'neigung' ? 'Sinnbild der Neigung' : 'Spitze falsch herum'}`).join('. ')}.`, rest.reduce<Bild>((x, a) => angabe(x, r.indexOf(a)), b)],
  ]); },
  kgk6: (p) => E([
    ['Denk bei jeder Aussage an zwei Dinge: Was hält den Kegel fest? Und wie flach ist er?', wkz()],
    ...(p.i as number[]).map((i, n): Paar => [`${'abcd'[n]}) «${AUS[i][0]}»: <b>${AUS[i][1] ? 'richtig' : 'falsch'}</b>. ${AUS[i][2]}`, AUS[i][3]()]),
    ['Merksatz: flach klemmt, steil löst sich. Damit beantwortest du die meisten Fragen zu Werkzeugkegeln.', VGL()],
  ]),
  kgk7: (p) => { const r = p.r as Art[], s = r.indexOf('steil'), g = 1 - s, N = ['Kegel A', 'Kegel B'], b: Bild = () => B.kegelsitz({ reihe: r, gleich: true }); return E([
    ['Die Pfeile F_N sind absichtlich gleich lang gezeichnet. Du musst nach der Schräge entscheiden.', b],
    [`a) Der flache Kegel wirkt wie ein schlanker Keil. Aus der gleichen ${f('F_a')} macht er die grössere ${f('F_N')}: <b>${N[g]}</b>.`, kraftdreieck({ reihe: r, an: g })],
    [`b) Viel ${f('F_N')} gibt viel Reibung, er sitzt fest. Leichter löst sich der steile: <b>${N[s]}</b>.`, haelfte(() => B.kegelsitz({ reihe: r }), s)],
    [`c) Gleicher Weg, andere Schräge: Am steilen Kegel steigt die Nabe höher hinauf. Stärker aufgeweitet wird <b>${N[s]}</b>.`, schieben({ reihe: r, s: '1 mm', an: s })],
    [`Kontrolle: ${N[g]} gewinnt bei der Kraft, ${N[s]} beim Weg. Beides zugleich geht nicht, wie bei jedem Keil.`, () => B.kegelsitz({ reihe: r })],
  ]); },
  kgk9: (p) => { const g = p.n === 'gross', b: Bild = () => B.kreidestrich(p.n), t = g ? 'kleinen' : 'grossen'; return E([
    ['Zwei Fragen: Welche Form hat das Gegenstück? Und wo ist die Kreide weg?', b],
    ['a) Ein Aussenkegel braucht eine Lehre, die man darüberschiebt: <b>Kegellehrhülse</b>. Der Dorn gehört in die Bohrung.', lehren({ an: 'aussen' })],
    ['Berühren heisst reiben, und reiben verwischt die Kreide. Verwischt bedeutet also: Hier trägt der Kegel.', ring(b, 150, 34, 32, 17)],
    [`b) Verwischt ist nur die ${g ? 'rechte' : 'linke'} Hälfte: <b>nur am ${t} Durchmesser</b>.`, ring(b, g ? 368 : 232, g ? 111 : 94, 84, 26)],
    [`Am anderen Ende bleibt ein Spalt. Der Winkel des Kegels stimmt nicht mit der Lehre überein.`, spalt(p.n)],
  ]); },
};
