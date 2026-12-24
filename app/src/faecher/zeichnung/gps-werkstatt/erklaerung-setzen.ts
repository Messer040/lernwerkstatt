// Bild-Erklärung GPS-Werkstatt: Pfeil und Bezug setzen (s1–s9), Rahmen lesen (l1–l6), Fehler finden (f1–f8).
import type { SchrittMap } from '../../../core/erklaerung';
import type { ChoiceAsk } from '../../../core/types';
import { E } from '../../../core/schritte';
import { m, v } from '../../../core/text';
import * as B from './erklaerung-bilder';

/** Wortlaut der richtigen Antwort auf Frage i. */
const antwort = (id: string, i = 0) => { const a = B.hilfeAsk(id)[i] as ChoiceAsk; return `<b>${a.opts[a.a]}</b>`; };
const w = (id: string) => B.fest(B.fertig(id), id);
const l = (id: string, basis: string) => B.fest(B.roh(id), basis);

const SETZEN: SchrittMap = {
  s1: () => { const S = (p: string | null) => B.setz('s1', p); return E([
    ['Drei Orte stehen zur Wahl, gelb markiert. Suche im Text die Fläche, die der Rahmen meint. Der Pfeil muss genau zu ihr führen.', B.orte(S(null), 's1', 'pfeil')],
    [`Verlangt ist: «Die ${v('obere Auflagefläche')} muss eben sein.» Das ist die orange Linie. Beide Seitenflächen fallen damit weg.`, B.gelb(S(null), [35, 40, 125, 40])],
    ['Setze die Pfeilspitze von oben auf die orange Linie. Der Pfeil steht senkrecht auf der Fläche. In dieser Richtung gilt auch die Breite der Zone.', B.kreis(S('oben'), 75, 40, 'gut')],
    ['Ein Pfeil an der Seite wäre auch eine gültige Angabe. Dann müsste aber die Seitenfläche eben sein. Die Auflage dürfte krumm bleiben.', B.nicht(B.kreis(S('seite-r'), 125, 47, 'falsch'), 'toleriert die Seitenfläche')],
    ['Jetzt der Blick in den Rahmen: Nach dem Wert 0,03 kommt kein Feld mehr. Ebenheit ist eine Formtoleranz. Also setzt du <b>kein Bezugsdreieck</b>.', B.feld(S('oben'), 0, 1)],
  ]); },
  s2: () => { const S = (p: string | null, b: string | null) => B.setz('s2', p, [b]); return E([
    ['Du setzt zwei Zeichen. Der Pfeil zeigt, was toleriert ist. Das Dreieck zeigt, womit verglichen wird. Lies im Text, welche Fläche welche Rolle hat.', B.orte(B.orte(S(null, null), 's2', 'pfeil'), 's2', 0)],
    [`«Die ${v('obere Fläche')} muss parallel sein»: Sie bekommt die Toleranz. Also gehört der Pfeil <b>auf die obere Fläche</b>.`, B.kreis(S('oben', null), 75, 40, 'gut')],
    ['«Zur Unterseite A»: Sie ist der Vergleich. Das Dreieck sitzt <b>auf der Unterseite</b>. Sein Buchstabe A steht auch im letzten Feld des Rahmens.', B.bezugGelb(B.feld(S('oben', 'unten'), 2))],
    ['Dreieck auch oben? Dann würde die obere Fläche mit sich selbst verglichen. Das ergibt keinen Sinn. Pfeil und Dreieck brauchen zwei verschiedene Flächen.', B.nicht(B.kreis(S('oben', 'oben'), 58, 39, 'falsch', 20), 'Fläche mit sich selbst verglichen')],
    [`Kontrolle an der Zone: Sie liegt parallel zu A und umschliesst die obere Fläche. Genau das sagen Pfeil und Dreieck zusammen: ${m('0,04 mm')} zu A.`, B.zEbenen('0,04', 'parallel')],
  ]); },
  s3: () => { const S = (p: string | null, b: string | null) => B.setz('s3', p, [b]); return E([
    ['Frage bei jedem Zeichen: Achse oder Fläche? Im Text steht zweimal das Wort «Achse». Die Masslinien ⌀20 und ⌀40 werden darum wichtig.', B.gelb(S(null, null), [105, 38, 105, 52], [45, 30, 45, 60])],
    ['Toleriert ist die Achse des Zapfens. Verlängere die Masslinie ⌀20 nach oben und setze den Pfeil dorthin. <b>In Verlängerung der Masslinie</b> heisst: Achse.', B.kreis(S('mass', null), 105, 35.75, 'gut', 17)],
    ['Ein paar Millimeter daneben ändert alles. Hier zeigt der Pfeil auf die Mantelfläche. Koaxialität gilt aber für die Achse.', B.nicht(B.kreis(S('flaeche', null), 94, 38, 'falsch'), 'meint die Mantelfläche')],
    ['Beim Bezug gilt die gleiche Regel. A ist die Achse des dicken Teils. Das Dreieck sitzt <b>am Ende der Masslinie ⌀40</b>.', B.kreis(S('mass', 'mass'), 45, 61, 'gut')],
    ['Kontrolle: Pfeil und Dreieck stehen beide in einer Masslinie. Also Achse zu Achse. Dazu passt das ⌀ im Rahmen, denn die Zone ist ein Zylinder.', B.feld(B.gelb(S('mass', 'mass'), [105, 38, 105, 52], [45, 30, 45, 60]), 1)],
  ]); },
  s4: () => { const S = (p: string | null, b: string | null) => B.setz('s4', p, [b]); return E([
    ['Hier haben Pfeil und Dreieck verschiedene Aufgaben. Suche im Text: «Mantelfläche des Zapfens» und «Achse A des dicken Teils».', B.fest(B.orte(S(null, null), 's4', 'pfeil'), 'w12')],
    ['Die Messuhr tastet eine Fläche ab. Darum zeigt der Pfeil auf die Mantelfläche, <b>deutlich neben der Masslinie ⌀18</b>. Mindestens 4 mm Abstand sind nötig.', B.kreis(S('flaeche', null), 96, 34, 'gut')],
    ['In Verlängerung der Masslinie wäre die Achse gemeint. Auf einer Achse kann keine Messuhr stehen. Dieser Ort ist also falsch.', B.nicht(B.kreis(S('mass', null), 115, 34, 'falsch'), 'meint die Achse')],
    ['Auf der Stirnfläche wäre es ein Planlauf: Die Uhr würde längs zur Achse messen. Verlangt ist der Mantel.', B.nicht(B.kreis(S('stirn', null), 125, 43, 'falsch'), 'Planlauf statt Rundlauf')],
    ['Der Bezug ist eine Drehachse. Achse heisst Masslinie: Das Dreieck sitzt <b>an der Masslinie ⌀30</b>. Pfeil neben, Dreieck an der Masslinie.', B.kreis(S('flaeche', 'mass'), 38, 59, 'gut')],
    ['Kontrolle mit der Messung: Die Welle dreht um A, die Uhr steht auf dem Mantel. Pfeil und Dreieck zeigen genau diese zwei Dinge.', B.zLauf('0,03')],
  ]); },
  s5: () => { const S = (p: string | null, b: string | null) => B.setz('s5', p, [b]); return E([
    ['Im Text stehen eine Achse und eine Fläche. Ordne sie zuerst zu: Was ist toleriert, was ist der Bezug?', B.orte(S(null, null), 's5', 'pfeil')],
    ['Toleriert ist die Achse der Bohrung ⌀10. Das Mass steht oberhalb der Platte. Der Pfeil trifft <b>das Ende dieser Masslinie</b>, in ihrer Verlängerung.', B.kreis(S('mass', null), 90, 28, 'gut')],
    ['Auf der Oberseite würde der Pfeil die Fläche tolerieren, nicht die Bohrung. Das ⌀ im Rahmen passt dann auch nicht mehr.', B.nicht(B.kreis(B.feld(S('oben', null), 1), 112, 38, 'falsch'), 'meint die Oberseite')],
    ['Der Bezug A ist die Unterseite, also eine Fläche. Das Dreieck sitzt <b>direkt auf der Unterseite</b>, nicht an einer Masslinie.', B.kreis(S('mass', 'unten'), 112, 65, 'gut')],
    [`Kontrolle an der Zone: Der Zylinder ${m('⌀0,05')} steht senkrecht auf A. In ihm liegt die Achse. Pfeil = Achse, Dreieck = Boden.`, B.zZylinder('0,05', 'senkrecht')],
  ]); },
  s6: () => { const S = (p: string | null, b: string | null) => B.setz('s6', p, [b]); return E([
    ['Zwei Mittelebenen kommen vor. Eine Mittelebene ist keine Kante, auf die du zeigen kannst. Du brauchst ihre Masslinie. Suche die Masse 20 und 80.', B.gelb(S(null, null), [70, 28, 90, 28], [40, 80, 120, 80])],
    ['Die Nut ist 20 breit. Ihre Mitte ist toleriert. Der Pfeil steht darum <b>in Verlängerung der Masslinie 20</b>.', B.kreis(S('mass', null), 90, 28, 'gut')],
    ['Der Pfeil im Nutgrund wäre falsch. Dort liegt eine Fläche. Wie tief die Nut ist, hat mit links und rechts nichts zu tun.', B.nicht(B.kreis(S('grund', null), 86, 48, 'falsch'), 'meint den Nutgrund')],
    ['Die Platte ist 80 breit. Ihre Mitte ist der Bezug A. Das Dreieck sitzt <b>am Ende der Masslinie 80</b>.', B.kreis(S('mass', 'mass'), 120, 81, 'gut')],
    ['Auf der Unterseite wäre A die Fläche unten. Sie legt nur oben und unten fest. Die Nut soll aber links und rechts gleich weit vom Rand sein. Dafür braucht es die Mittelebene.', B.nicht(B.kreis(S('mass', 'unten'), 60, 65, 'falsch'), 'meint die Unterseite')],
    [`Kontrolle: Zone ${m('0,1 mm')} um die Mitte der Platte, darin die Mitte der Nut. Beide Zeichen stehen an einer Masslinie. Das passt.`, B.zEbenen('0,1', 'mitte')],
  ]); },
  s7: () => { const S = (p: string | null, a: string | null, b: string | null) => B.setz('s7', p, [a, b]); return E([
    ['Im Rahmen steht A-B. Du brauchst also einen Pfeil und zwei Dreiecke. Ordne zuerst die drei Wellenabschnitte: Welcher ist toleriert, welche sind Bezug?', B.feld(S(null, null, null), 2)],
    [`Toleriert ist ${v('die Mantelfläche des Mittelteils')}. Lauf gilt für eine abgetastete Fläche. Der Pfeil zeigt <b>auf den Mantel in der Mitte</b>.`, B.kreis(S('flaeche', null, null), 74, 28, 'gut')],
    ['Bezug A ist die Achse des linken Lagersitzes. Achse heisst Masslinie: Dreieck <b>an die linke Masslinie ⌀20</b>.', B.kreis(S('flaeche', 'mass', null), 34, 53, 'gut')],
    ['Bezug B ebenso: Dreieck <b>an die rechte Masslinie ⌀20</b>. Zusammen ergeben A und B die Drehachse der Welle.', B.kreis(S('flaeche', 'mass', 'mass'), 114, 53, 'gut')],
    ['Rutscht das Dreieck neben die Masslinie, ist der Mantel des Lagersitzes gemeint. Gedreht wird aber um eine Achse, nicht um eine Fläche.', B.nicht(B.kreis(S('flaeche', 'flaeche', 'mass'), 44, 53, 'falsch'), 'meint die Mantelfläche')],
    [`Kontrolle: Die Uhr fährt den ganzen Mittelteil ab, die Welle dreht um A-B. Alles muss in ${m('0,05 mm')} Platz haben.`, B.zGesamt('0,05')],
  ]); },
  s8: () => { const S = (p: string | null, b: string | null, voll = true) => B.setz('s8', p, [b], voll), R = (bis: number, n: number[]) => B.setzRahmen('s8', bis, n); return E([
    ['Zwei Aufträge: zuerst den Rahmen füllen, dann Pfeil und Dreieck setzen. Beide müssen dasselbe sagen. Lies dafür: «Achse … in einem Zylinder … Achse A».', S(null, null, false)],
    ['Symbol: Eine Achse soll auf einer anderen Achse liegen. Das ist die Ortstoleranz <b>Koaxialität</b>.', R(1, [0])],
    ['Wert: «Zylinder ⌀0,02» schreibst du genau so ab, <b>mit ⌀</b>. Bezug: Der Zylinder liegt um die Achse <b>A</b>. Das kommt ins Feld «Primär».', R(3, [1, 2])],
    [`Darum das ⌀: Die Zapfenachse darf nach allen Seiten abweichen, höchstens 0,01 mm von A weg. Das ergibt ${m('⌀0,02')}.`, B.zZylinder('0,02', 'koaxial')],
    ['Pfeil: Der Rahmen spricht von einer Achse. Also steht der Pfeil <b>in Verlängerung der Masslinie ⌀20</b>.', B.kreis(S('mass', null), 105, 35.75, 'gut', 17)],
    ['Dreieck: Auch A ist eine Achse. Es sitzt <b>an der Masslinie ⌀40</b>.', B.kreis(S('mass', 'mass'), 45, 61, 'gut')],
    ['Kontrolle: Passt der Rahmen zum Pfeil? Das ⌀ sagt «Achse». Ein Pfeil auf dem Mantel sagt «Fläche». Das wäre ein Widerspruch.', B.nicht(B.kreis(B.feld(S('flaeche', 'mass'), 1), 94, 38, 'falsch'), '⌀ im Rahmen, aber Pfeil auf Fläche')],
  ]); },
  s9: () => { const S = (p: string | null, b: string | null, voll = true) => B.setz('s9', p, [b], voll), R = (bis: number, n: number[]) => B.setzRahmen('s9', bis, n); return E([
    ['Diesmal sind Pfeil und Dreieck nicht gleich zu behandeln. Suche im Text: Was liegt zwischen den zwei Ebenen? Worauf stehen die Ebenen senkrecht?', S(null, null, false)],
    ['Symbol: Die Ebenen stehen senkrecht zur Achse. Das ist <b>Rechtwinkligkeit</b>, eine Richtungstoleranz.', R(1, [0])],
    ['Wert: Zwischen zwei Ebenen liegt eine Fläche. Darum nur <b>0,04</b>, kein ⌀. Bezug: die Achse <b>A</b>.', R(3, [1, 2])],
    ['Pfeil: Die Fläche rechts ist toleriert. Er zeigt <b>direkt auf die rechte Stirnfläche</b>. Links wäre es die falsche Stirnseite.', B.kreis(S('stirn', null), 120, 36, 'gut')],
    ['Dreieck: A ist die Achse, nicht der Mantel. Es sitzt <b>an der Masslinie ⌀30</b>.', B.kreis(S('stirn', 'mass'), 45, 59, 'gut')],
    ['Neben der Masslinie wäre die Mantelfläche der Bezug. Die Stirnfläche soll aber quer zur Achse stehen.', B.nicht(B.kreis(S('stirn', 'mantel'), 72, 59, 'falsch'), 'meint die Mantelfläche')],
    [`Kontrolle an der Zone: zwei Ebenen, 90° zur Achse, ${m('0,04 mm')} auseinander. Toleriert ist die Fläche, darum kein ⌀.`, B.zEbenen('0,04', 'achse')],
  ]); },
};

const LESEN: SchrittMap = {
  l1: () => E([
    ['Lies in zwei Richtungen. Folge zuerst der Hinweislinie bis zur Spitze: Dort ist das tolerierte Element. Lies dann den Rahmen von links nach rechts.', B.kreis(l('l1', 'w1'), 75, 40)],
    [`Die Spitze trifft die Platte von oben. Toleriert ist also ${antwort('l1')}, hier orange. Die Unterseite trägt kein Zeichen.`, w('w1')],
    ['Feld 1 ist das schiefe Viereck: Ebenheit. Feld 2 ist der Wert ohne ⌀. Danach kommt nichts mehr.', B.feld(l('l1', 'w1'), 0, 1)],
    [`Ohne ⌀ liegt die Zone zwischen zwei Ebenen. Also: ${antwort('l1', 1)}.`, B.zEbenen('0,03', 'frei')],
    ['«Parallel zu A» klingt ähnlich, ist aber falsch. Dafür müsste ein Feld mit A da sein. Ohne Bezug dürfen die Ebenen schief liegen.', B.nicht(B.zEbenen('0,03', 'parallel'), 'A steht nicht im Rahmen')],
  ]),
  l2: () => E([
    ['Zwei Zeichen berühren die Platte: ein Pfeil und ein Dreieck. Nur eines davon zeigt das tolerierte Element. Welches?', B.kreis(B.kreis(l('l2', 'w4'), 75, 40), 75, 59)],
    [`Der Pfeil zeigt das tolerierte Element: ${antwort('l2')}. Das Dreieck macht die Unterseite nur zum Bezug A.`, w('w4')],
    ['Jetzt der Rahmen: Zwei schräge Striche heissen parallel. 0,04 steht ohne ⌀. Das A sagt, wozu die Zone parallel liegt.', B.feld(l('l2', 'w4'), 0, 1, 2)],
    [`Alles zusammen ergibt die Zone: ${antwort('l2', 1)}.`, B.zEbenen('0,04', 'parallel')],
    ['Falle: Abstand 0,02. Der Wert im Rahmen ist schon die ganze Breite der Zone. Du halbierst ihn nicht wie bei «± 0,02».', B.nicht(B.zEbenen('0,02', 'parallel'), 'halbiert: falsch gelesen')],
  ]),
  l3: () => E([
    ['Folge der Hinweislinie. Sie endet nicht am Werkstück, sondern bei einem Mass. Was bedeutet das?', B.kreis(l('l3', 'w7'), 90, 28)],
    [`Der Pfeil steht in Verlängerung der Masslinie ⌀10. Bei einem ⌀-Mass heisst das Achse. Toleriert ist ${antwort('l3')}.`, B.gelb(w('w7'), [70, 28, 90, 28])],
    ['Die Bohrungswand ist es nicht. Dafür müsste der Pfeil deutlich neben der Masslinie auf der Wand stehen.', B.kreis(l('l3', 'w7'), 90, 51, 'falsch')],
    ['Lies den Rahmen: rechter Winkel, ⌀0,05, A. Das ⌀ vor dem Wert macht die Zone zu einem Zylinder.', B.feld(l('l3', 'w7'), 0, 1, 2)],
    [`Die Zone ist also ${antwort('l3', 1)}.`, B.zZylinder('0,05', 'senkrecht')],
    ['Zwei Ebenen wären es ohne ⌀. Dann dürfte die Achse in einer Richtung weit kippen. So sehen beide Zonen von oben aus.', B.vonOben('0,05')],
  ]),
  l4: () => E([
    ['Prüfe zuerst die Lage der Pfeilspitze zur Masslinie ⌀20. Davon hängt ab, ob die Achse oder der Mantel gemeint ist.', B.kreis(l('l4', 'w9'), 105, 35.75, 'schau', 17)],
    [`Pfeil und Masslinie liegen auf einer Linie. Toleriert ist darum ${antwort('l4')}.`, B.gelb(w('w9'), [105, 38, 105, 52])],
    ['Die Achse des dicken Teils ist es nicht. Dort sitzt das Dreieck. Sie ist der Bezug A, also der Vergleich.', B.bezugGelb(B.feld(l('l4', 'w9'), 2))],
    [`Zwei Kreise mit gleicher Mitte heissen Koaxialität. ⌀0,02 ist ein Zylinder. Die Zone: ${antwort('l4', 1)}.`, B.zZylinder('0,02', 'koaxial')],
    ['«⌀0,04» entsteht, wenn du 0,02 für den Radius hältst. Im Rahmen steht aber schon der Durchmesser. Vom Zentrum aus sind es nur 0,01 mm.', B.nicht(B.zZylinder('0,04', 'koaxial'), 'doppelt so gross: falsch')],
  ]),
  l5: () => E([
    ['Vergleiche die Spitze des Pfeils mit der Masslinie ⌀18. Stehen sie auf einer Linie oder nicht?', B.kreis(B.gelb(l('l5', 'w12'), [115, 34, 115, 52]), 98, 34)],
    [`Der Pfeil steht deutlich daneben. Er meint die Fläche: ${antwort('l5')}.`, w('w12')],
    ['Der einzelne schräge Pfeil im Rahmen heisst Einfacher Lauf. Lauf prüfst du immer beim Drehen, hier um die Achse A.', B.feld(l('l5', 'w12'), 0, 2)],
    [`So prüfst du: ${antwort('l5', 1)}.`, B.zLauf('0,03')],
    ['0,06 wäre doppelt gezählt. 0,03 ist schon der ganze Weg vom kleinsten zum grössten Ausschlag, nicht ± 0,03.', B.feld(l('l5', 'w12'), 1)],
    ['Und «Uhr auf die Stirn»? Dort würde die Uhr längs zur Achse messen. Das wäre Planlauf, dann stünde der Pfeil an der Stirnfläche.', B.nicht(B.setz('s4', 'stirn', ['mass']), 'So sähe Planlauf aus')],
  ]),
  l6: () => E([
    ['Dieser Rahmen hat fünf Felder. Gehe sie einzeln durch: Symbol, Wert mit (M), dann drei Bezüge. Jede Teilfrage gehört zu einem davon.', B.feld(l('l6', 'w15'), 0, 1, 2, 3, 4)],
    ['Zuerst das (M). Stell dir den Bolzen in der Bohrung vor. Ist die Bohrung so klein wie erlaubt, hat er am wenigsten Platz. Dann gilt für die Lage genau ⌀0,1, nicht mehr.', B.bolzenSpiel],
    [`Wird sie grösser, hat der Bolzen Luft. Darum heisst (M): ${antwort('l6')}. Umgekehrt stimmt es nicht: Mehr Luft verlangt keine genauere Lage.`, B.feld(l('l6', 'w15'), 1)],
    [`Die Bezüge liest du von links nach rechts: Primär, Sekundär, Tertiär. Beim Prüfen liegt das Teil <b>${(B.hilfeAsk('l6')[1] as ChoiceAsk).opts[1]}</b>.`, B.bezugGelb(B.feld(l('l6', 'w15'), 2, 3, 4))],
    [`Das Fadenkreuz heisst Position. Die genaue Lage geben 40 und 25 im Kästchen. Zusammen mit dem ⌀ ist die Zone ${antwort('l6', 2)}.`, B.zPosition('0,1')],
    ['Ein Quadrat gäbe es bei Massen mit ±. In den Ecken wäre die Abweichung dann grösser. Der Kreis ist nach allen Seiten gleich.', B.quadrat('0,1')],
  ]),
};

const FEHLER: SchrittMap = {
  f1: () => { const F = B.fest(B.roh('f1'), 'w4'); return E([
    ['Lies den roten Rahmen laut vor: «Parallel, in 0,04 mm …» Fehlt dir am Schluss etwas?', F],
    ['Symbol und Wert kannst du abhaken: «parallel» passt zum Text, 0,04 mm auch. Eine Fläche ist toleriert, also fehlt kein ⌀.', B.feld(F, 0, 1)],
    ['Der Satz endet zu früh. Parallel <b>wozu</b>? Am Teil steht ein Dreieck A, aber im Rahmen kommt A nicht vor. <b>Der Bezug fehlt.</b>', B.bezugGelb(F)],
    ['Warum das wichtig ist: Erst A legt fest, wie die Zone liegt. Ohne A weiss in der Werkstatt niemand, wohin die Ebenen zeigen.', B.zEbenen('0,04', 'parallel')],
    ['Ergänze im Feld «Primär» den Buchstaben <b>A</b>. Merke: Richtungstoleranzen brauchen immer einen Bezug. Formtoleranzen haben nie einen.', B.feld(B.fest(B.fertig('f1'), 'w4'), 2)],
  ]); },
  f2: () => { const F = B.fest(B.roh('f2'), 'w12'); return E([
    ['Vergleiche den Rahmen mit dem Text: «beim Drehen um die Achse A höchstens 0,03 mm schlagen». Welches Zeichen im Rahmen kommt im Text nicht vor?', F],
    ['Der schräge Pfeil heisst Einfacher Lauf. Das passt zu «beim Drehen». A passt zur Drehachse. Diese zwei Felder stimmen.', B.feld(F, 0, 2)],
    ['In der Mitte steht ⌀0,03. Ein ⌀ heisst: Eine Achse liegt in einem Zylinder. Der Pfeil zeigt aber auf die Mantelfläche. <b>Das ⌀ ist zu viel.</b>', B.kreis(B.feld(F, 1), 98, 34, 'schau')],
    [`Die Zone liegt zwischen zwei Kreisen. ${m('0,03 mm')} ist ihr Abstand. So viel darf der Zeiger der Uhr ausschlagen.`, B.zLauf('0,03')],
    ['Verführerisch, weil das Teil rund ist. Aber nicht das runde Teil entscheidet über das ⌀, sondern die Form der Zone. Richtig ist <b>0,03</b> ohne ⌀.', B.feld(B.fest(B.fertig('f2'), 'w12'), 1)],
  ]); },
  f3: () => { const F = B.fest(B.roh('f3'), 'w7'); return E([
    ['Finde zuerst heraus, was toleriert ist. Schau dazu, wo der rote Pfeil endet.', B.kreis(F, 90, 28)],
    ['Er steht in Verlängerung der Masslinie ⌀10. Also ist die Achse gemeint. Das passt zum Text.', B.gelb(F, [70, 28, 90, 28])],
    ['Der rechte Winkel und A stimmen auch: Die Achse soll senkrecht zur Unterseite stehen.', B.feld(F, 0, 2)],
    ['Bleibt der Wert. Im Text steht «Zylinder ⌀0,05», im Rahmen nur 0,05. <b>Vor dem Wert fehlt das ⌀.</b>', B.feld(F, 1)],
    ['So gross ist der Unterschied. Links die Zone des Kollegen von oben: ein Streifen. Rechts die verlangte Zone: ein Kreis.', B.vonOben('0,05')],
    ['Korrigiert: <b>⌀0,05</b>. Das ⌀10 am Mass ersetzt es nicht. Es sagt nur, wie gross die Bohrung ist.', B.feld(B.fest(B.fertig('f3'), 'w7'), 1)],
  ]); },
  f4: () => { const F = B.fest(B.roh('f4'), 'w14'); return E([
    ['Der Rahmen hat zwei Zeilen. Prüfe jede Zeile für sich. Prüfe danach, ob die Reihenfolge stimmt.', F],
    ['Zeile 1: Ebenheit 0,02 ohne Bezug. Zeile 2: Parallelität 0,05 zu A. Beide Anforderungen aus dem Text sind richtig geschrieben.', B.feld(F, 0, 1, 2, 3, 4)],
    ['Vergleiche nur die Werte: oben 0,02, unten 0,05. Der grössere steht unten. <b>Die Zeilen sind vertauscht.</b>', B.feld(F, 1, 3)],
    ['Die Regel folgt der Lage der Zonen: Die weite Zone kommt zuerst. Die enge liegt in ihr drin und wird darunter geschrieben.', B.zStapel('0,05', '0,02')],
    ['Getauscht: <b>Parallelität 0,05 zu A oben, Ebenheit 0,02 unten</b>. Kein Feld ändert seinen Inhalt.', B.feld(B.fest(B.fertig('f4'), 'w14'), 1, 4)],
  ]); },
  f5: () => { const F = B.fest(B.roh('f5'), 'w9'); return E([
    ['Hier passen die Felder nicht zueinander. Frage dich bei jedem Zeichen: Darf es in einem solchen Rahmen überhaupt stehen?', F],
    ['Der Kreis ist Rundheit, eine Formtoleranz. Sie hat nie einen Bezug und nie ein ⌀. Im Rahmen stehen aber ⌀ und A. Das ist ein Widerspruch.', B.feld(F, 0, 1, 2)],
    ['Was ist falsch: das Symbol oder die anderen zwei? Der Text entscheidet: «Zylinder ⌀0,02» und «Achse A». Wert und Bezug stimmen. <b>Das Symbol ist falsch.</b>', B.feld(F, 0)],
    ['Gemeint ist die Lage einer Achse zu einer anderen Achse. Das ist Koaxialität.', B.zZylinder('0,02', 'koaxial')],
    ['Merkhilfe: Rundheit = ein Kreis, vergleicht nur mit sich selbst. <b>Koaxialität</b> = zwei Kreise mit gleicher Mitte, vergleicht zwei Achsen.', B.feld(B.fest(B.fertig('f5'), 'w9'), 0)],
  ]); },
  f6: () => { const F = B.roh('f6'); return E([
    ['Der Rahmen stimmt. Prüfe also nur die zwei Zeichen am Teil: zuerst das Dreieck, dann den Pfeil. Achse oder Fläche?', B.fest(F, 'w9')],
    ['Dreieck: Es sitzt am Ende der Masslinie ⌀40. Also ist die Achse des dicken Teils gemeint. Das verlangt der Text. Richtig.', B.fest(B.gelb(B.kreis(F, 45, 61, 'gut'), [45, 30, 45, 60]), 'w9')],
    ['Pfeil: Er steht neben der Masslinie ⌀20 und berührt den Mantel. Verlangt ist die Achse des Zapfens.', B.fest(B.gelb(B.kreis(F, 94, 38, 'falsch'), [105, 38, 105, 52]), 'w9')],
    [`Der Fehler heisst: ${antwort('f6')}.`, B.fest(B.nicht(B.kreis(F, 94, 38, 'falsch'), 'Pfeil am falschen Ort'), 'w9')],
    ['«Kein ⌀» ist die falsche Fährte. Koaxialität hat einen Zylinder als Zone. Das ⌀ im Rahmen ist richtig.', B.zZylinder('0,02', 'koaxial')],
    ['Verbessert: Der Pfeil rückt nach rechts in die Verlängerung der Masslinie ⌀20. Am Rahmen ändert sich nichts.', B.fest(B.kreis(B.fertig('f6'), 105, 35.75, 'gut', 17), 'w9')],
  ]); },
  f7: () => { const F = B.fest(B.roh('f7'), 'w12'); return E([
    ['Stell dir die Messung vor: Wo steht die Messuhr? Vergleiche dann, wohin der Pfeil zeigt.', F],
    ['Die Uhr tastet beim Drehen die Mantelfläche ab. Toleriert ist also eine Fläche, im Bild orange.', B.zLauf('0,03')],
    ['Der Pfeil steht aber genau über der Masslinie ⌀18. So ist die Achse gemeint. Rahmen und Pfeil passen nicht zusammen.', B.gelb(B.kreis(F, 115, 34, 'falsch'), [115, 34, 115, 52])],
    [`Der Fehler: ${antwort('f7')}.`, B.nicht(B.kreis(F, 115, 34, 'falsch'), 'Pfeil am falschen Ort')],
    ['Ein fehlendes ⌀ ist es nicht. Beim Lauf ist der Wert der Ausschlag der Uhr. Auch das Dreieck stimmt: Es meint die Drehachse.', B.feld(B.kreis(F, 38, 59, 'gut'), 1)],
    ['Verbessert: Der Pfeil rückt deutlich neben die Masslinie, mindestens 4 mm. Jetzt zeigt er auf den Mantel.', B.fest(B.kreis(B.fertig('f7'), 96, 34, 'gut'), 'w12')],
  ]); },
  f8: () => { const F = B.fest(B.roh('f8'), 'w11'); return E([
    ['Symmetrie vergleicht zwei Mitten. Suche im Bild: Welches Zeichen steht an einer Masslinie, welches nicht?', F],
    ['Pfeil: Er steht in Verlängerung der Masslinie 20. Das ist die Mittelebene der Nut. Richtig.', B.gelb(B.kreis(F, 90, 28, 'gut'), [70, 28, 90, 28])],
    ['Dreieck: Es sitzt auf der Unterseite, weit weg von der Masslinie 80. So ist die Fläche unten der Bezug.', B.kreis(F, 60, 65, 'falsch')],
    [`Der Fehler: ${antwort('f8')}.`, B.nicht(B.gelb(B.kreis(F, 60, 65, 'falsch'), [40, 80, 120, 80]), 'Dreieck am falschen Ort')],
    ['«Symmetrie braucht keinen Bezug» stimmt nicht. In der Mitte wovon? Diese Frage beantwortet erst A, die Mittelebene der Platte.', B.zEbenen('0,1', 'mitte')],
    ['Verbessert: Das Dreieck sitzt am Ende der Masslinie 80. Jetzt ist A die Mitte der Platte.', B.fest(B.kreis(B.fertig('f8'), 120, 81, 'gut'), 'w11')],
  ]); },
};

export const ZEICHEN: SchrittMap = { ...SETZEN, ...LESEN, ...FEHLER };
