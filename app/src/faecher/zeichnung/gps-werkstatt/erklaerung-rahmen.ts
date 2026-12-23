// Bild-Erklärung GPS-Werkstatt: Rahmen ausfüllen (w1–w16) und Baukasten (z1, z2).
// KERN: Gedankengang je Bauteil mit Wert und Bezugsbuchstabe, damit der Baukasten mit Zufallswerten denselben Weg geht.
import type { SchrittMap } from '../../../core/erklaerung';
import type { GtZeile } from '../../../core/gps';
import { SYMBOLE } from '../../../core/gps';
import { E, type Bild } from '../../../core/schritte';
import { m, v } from '../../../core/text';
import * as B from './erklaerung-bilder';

type Schritt = [string, Bild];
const komma = (x: number) => String(Math.round(x * 10000) / 10000).replace('.', ',');
export const halb = (t: string) => komma(parseFloat(t.replace(',', '.')) / 2);
const soll = (id: string, p: unknown = {}) => (B.hilfeAsk(id, p)[0] as { soll: GtZeile[] }).soll;

interface Ctx { roh: Bild; fertig: Bild; z: GtZeile[]; t: string; b: string }
interface Kern { sym: Schritt; zone: Schritt; bezug: Schritt; pfeil: Schritt }

export const KERN: Record<string, (c: Ctx) => Kern> = {
  w1: (c) => ({
    sym: ['Die Fläche wird nur mit sich selbst verglichen. Das ist eine Formtoleranz. Für eine ebene Fläche ist es die <b>Ebenheit</b>, das schiefe Viereck.', B.rahmen(c.roh, 'w1', c.z, 1, [0], 'offen')],
    zone: [`Die wirkliche Fläche ist nie ganz eben. Sie muss zwischen ${m('zwei Ebenen')} bleiben, ${m(`${c.t} mm`)} auseinander. Zwei Ebenen sind kein Zylinder, also kein ⌀.`, B.zEbenen(c.t, 'frei')],
    bezug: [`Trage nur die Zahl ein: <b>${c.t}</b>. Die Lage zu anderen Flächen spielt keine Rolle. Darum gibt es <b>keinen Bezug</b>, alle Bezugsfelder bleiben leer.`, B.rahmen(c.roh, 'w1', c.z, 2, [1], 'weg')],
    pfeil: ['Der Hinweispfeil steht senkrecht auf der orangen Fläche. So ist klar, welche Fläche eben sein muss.', c.fertig],
  }),
  w2: (c) => ({
    sym: ['Verlangt ist ein guter Zylinder: rund, gerade und überall gleich dick. Das alles prüft <b>Zylindrizität</b>, ein Kreis zwischen zwei schrägen Strichen.', B.rahmen(c.roh, 'w2', c.z, 1, [0], 'offen')],
    zone: [`Die Zone sieht aus wie die Wand eines Rohrs. ${m(`${c.t} mm`)} ist die Dicke dieser Wand. Das ist kein Durchmesser, darum steht <b>kein ⌀</b> vor dem Wert.`, B.zMantel(c.t)],
    bezug: [`In den Rahmen kommt <b>${c.t}</b>. Die Lage zu anderen Flächen ist egal. Es ist eine Formtoleranz, also <b>kein Bezug</b>.`, B.rahmen(c.roh, 'w2', c.z, 2, [1], 'weg')],
    pfeil: ['Der Pfeil zeigt auf die Mantelfläche, deutlich neben der Masslinie ⌀24. Genau in der Masslinie wäre die Achse gemeint.', B.gelb(c.fertig, [45, 32, 45, 56])],
  }),
  w4: (c) => ({
    sym: [`Das Schlüsselwort ist «parallel». Es geht um die Richtung der Fläche. Also eine Richtungstoleranz: <b>Parallelität</b>, zwei schräge Striche.`, B.rahmen(c.roh, 'w4', c.z, 1, [0])],
    zone: [`Die zwei Ebenen der Zone liegen genau parallel zu ${c.b}. Ihr Abstand ist ${m(`${c.t} mm`)}. Die Fläche darf darin wellig oder leicht schief sein. Es ist eine Fläche, also kein ⌀.`, B.zEbenen(c.t, 'parallel', c.b)],
    bezug: [`Parallel wozu? Erst der Bezug beantwortet das. Ins Feld «Primär» kommt <b>${c.b}</b>, die Unterseite mit dem Dreieck.`, B.bezugGelb(B.rahmen(c.roh, 'w4', c.z, 3, [1, 2]))],
    pfeil: ['Der Pfeil zeigt auf die Fläche, die toleriert ist. Das Dreieck sitzt auf der Fläche, mit der verglichen wird.', c.fertig],
  }),
  w5: (c) => ({
    sym: ['«Senkrecht zum Boden» heisst im Rahmen <b>Rechtwinkligkeit</b>: ein Strich, der auf einem anderen steht. Das ist eine Richtungstoleranz: Es geht um die Richtung der Seiten.', B.rahmen(c.roh, 'w5', c.z, 1, [0])],
    zone: [`Hier eine Seite vergrössert. Zwei Ebenen stehen genau 90° auf ${c.b}, ${m(`${c.t} mm`)} auseinander. Die Fläche muss dazwischen Platz haben. Fläche, also kein ⌀.`, B.zEbenen(c.t, 'senkrecht', c.b)],
    bezug: [`Ein rechter Winkel hat zwei Schenkel. Der zweite ist der Boden. Darum kommt <b>${c.b}</b> ins Feld «Primär».`, B.bezugGelb(B.rahmen(c.roh, 'w5', c.z, 3, [1, 2]))],
    pfeil: ['Beide Seiten haben die gleiche Anforderung. Ein Rahmen mit zwei Hinweislinien genügt. Jede Fläche hat trotzdem ihre eigene Zone.', c.fertig],
  }),
  w6: (c) => ({
    sym: ['Parallel wäre 0°, senkrecht wäre 90°. Für alle Winkel dazwischen gibt es ein eigenes Richtungssymbol: <b>Neigungswinkel</b>.', B.rahmen(c.roh, 'w6', c.z, 1, [0])],
    zone: [`Zwei Ebenen liegen genau unter 45°, ${m(`${c.t} mm`)} auseinander. Der Wert ist ein Abstand in mm, kein Winkel in Grad. Die Fläche liegt dazwischen: kein ⌀.`, B.zEbenen(c.t, 'winkel', c.b)],
    bezug: [`45° zu welcher Fläche? Zur Unterseite. Der Bezug ist <b>${c.b}</b> und kommt ins Feld «Primär».`, B.bezugGelb(B.rahmen(c.roh, 'w6', c.z, 3, [1, 2]))],
    pfeil: ['Der Pfeil steht senkrecht auf der schrägen Fläche. Der Winkel 45° bleibt im Kästchen am Teil. Er gehört nicht in den Rahmen.', B.kreis(c.fertig, 66, 58, 'schau', 28)],
  }),
  w7: (c) => ({
    sym: [`Die Achse soll senkrecht auf ${c.b} stehen. Das ist <b>Rechtwinkligkeit</b>, gleich wie bei einer Fläche. Der Unterschied kommt erst im nächsten Feld.`, B.rahmen(c.roh, 'w7', c.z, 1, [0])],
    zone: [`Eine Achse kann nach allen Seiten kippen. Darum ist die Zone rundherum gleich gross: ein Zylinder. Das zeigt das ⌀ vor der Zahl: ${m(`⌀${c.t}`)}.`, B.zZylinder(c.t, 'senkrecht', c.b)],
    bezug: [`Der Zylinder braucht einen Boden, auf dem er senkrecht steht. Das ist die Unterseite: <b>${c.b}</b> ins Feld «Primär».`, B.bezugGelb(B.rahmen(c.roh, 'w7', c.z, 3, [1, 2]))],
    pfeil: ['Der Pfeil endet an der Masslinie ⌀10, in ihrer Verlängerung. So gilt der Rahmen für die Achse und nicht für die Bohrungswand.', B.gelb(c.fertig, [70, 28, 90, 28])],
  }),
  w8: (c) => ({
    sym: ['Die Stirnfläche soll genau quer zur Achse stehen, also im rechten Winkel. Das Symbol ist <b>Rechtwinkligkeit</b>.', B.rahmen(c.roh, 'w8', c.z, 1, [0])],
    zone: [`Zwei Ebenen stehen 90° zur Achse ${c.b}, ${m(`${c.t} mm`)} auseinander. Dazwischen liegt die wirkliche Stirnfläche. Zwei Ebenen: kein ⌀.`, B.zEbenen(c.t, 'achse', c.b)],
    bezug: [`Der Bezug ist die Achse der Welle. Das Dreieck sitzt am Ende der Masslinie ⌀30, das heisst Achse. Im Rahmen steht <b>${c.b}</b>.`, B.bezugGelb(B.rahmen(c.roh, 'w8', c.z, 3, [1, 2]))],
    pfeil: ['Der Pfeil zeigt direkt auf die Stirnfläche. Toleriert ist die Fläche, die Achse ist nur der Vergleich.', c.fertig],
  }),
  w9: (c) => ({
    sym: ['Zwei Achsen sollen am gleichen Ort liegen. Ort heisst Ortstoleranz. Für Achsen ist es die <b>Koaxialität</b>: zwei Kreise mit gleicher Mitte.', B.rahmen(c.roh, 'w9', c.z, 1, [0])],
    zone: [`Um die Achse ${c.b} liegt ein dünner Zylinder ${m(`⌀${c.t}`)}. Darin muss die Zapfenachse bleiben. Sie darf also höchstens ${halb(c.t)} mm neben ${c.b} liegen.`, B.zZylinder(c.t, 'koaxial', c.b)],
    bezug: [`Die Achse des dicken Teils ist der Bezug. Ins Feld «Primär» kommt <b>${c.b}</b>. Ohne ihn wüsste niemand, wo die Mitte ist.`, B.bezugGelb(B.rahmen(c.roh, 'w9', c.z, 3, [1, 2]))],
    pfeil: ['Der Pfeil steht genau in Verlängerung der Masslinie ⌀20. Daran erkennst du: Gemeint ist die Achse des Zapfens.', B.gelb(c.fertig, [105, 38, 105, 52])],
  }),
  w11: (c) => ({
    sym: ['Mitte soll auf Mitte liegen, links und rechts gleich. Das ist die Ortstoleranz <b>Symmetrie</b>: drei Striche, der mittlere ist länger.', B.rahmen(c.roh, 'w11', c.z, 1, [0])],
    zone: [`Zwei Ebenen liegen gleich weit links und rechts von ${c.b}: je ${halb(c.t)} mm. Zusammen ist die Zone ${m(`${c.t} mm`)} breit. Ebenen, also kein ⌀.`, B.zEbenen(c.t, 'mitte', c.b)],
    bezug: [`Verglichen wird mit der Mittelebene der Platte. Sie heisst <b>${c.b}</b>. Das Dreieck sitzt darum am Ende der Masslinie 80.`, B.bezugGelb(B.gelb(B.rahmen(c.roh, 'w11', c.z, 3, [1, 2]), [40, 80, 120, 80]))],
    pfeil: ['Der Pfeil steht in Verlängerung der Masslinie 20. So gilt er für die Mittelebene der Nut und nicht für eine Wand.', B.gelb(c.fertig, [70, 28, 90, 28])],
  }),
  w12: (c) => ({
    sym: ['«Beim Drehen» gehört zu einer Lauftoleranz. Die Uhr steht dabei an einer Stelle, von Längsfahren steht nichts. Also <b>Einfacher Lauf</b>, ein einzelner Pfeil.', B.rahmen(c.roh, 'w12', c.z, 1, [0])],
    zone: [`In jedem Querschnitt liegen zwei Kreise um die Achse ${c.b}. Ihr Abstand ${m(`${c.t} mm`)} ist der erlaubte Ausschlag der Uhr. Er ist kein Durchmesser: kein ⌀.`, B.zLauf(c.t, c.b)],
    bezug: [`Gedreht wird um die Achse des dicken Teils. Lauf braucht immer eine solche Bezugsachse: <b>${c.b}</b> ins Feld «Primär».`, B.bezugGelb(B.rahmen(c.roh, 'w12', c.z, 3, [1, 2]))],
    pfeil: ['Die Uhr tastet die Mantelfläche ab. Darum zeigt der Pfeil auf die Fläche, deutlich neben der Masslinie ⌀18.', B.gelb(c.fertig, [115, 34, 115, 52])],
  }),
};

const ctx = (id: string): Ctx => { const z = soll(id); return { roh: B.roh(id), fertig: B.fest(B.fertig(id), id), z, t: z[0].wert, b: z[0].bezug[0] || 'A' }; };
const kern = (id: string) => ({ c: ctx(id), k: KERN[id](ctx(id)) });
const mitFehler = (z: GtZeile, x: Partial<GtZeile>): GtZeile[] => [{ ...z, ...x }];

/** z2: Was der Text verlangt, in einem Satz (Begründung für das Symbol). */
const GRUND: Record<string, (b: string) => string> = {
  w1: () => 'Die Fläche soll eben sein, ohne Vergleich mit einer anderen.', w2: () => 'Die ganze Mantelfläche soll ein guter Zylinder sein.',
  w4: (b) => `Die Fläche soll parallel zu ${b} liegen.`, w5: (b) => `Die Seiten sollen senkrecht auf ${b} stehen.`,
  w6: (b) => `Die Fläche soll unter 45° zu ${b} liegen.`, w7: (b) => `Die Achse soll senkrecht auf ${b} stehen.`,
  w8: (b) => `Die Stirnfläche soll senkrecht zur Achse ${b} stehen.`, w9: () => 'Eine Achse soll auf einer anderen Achse liegen.',
  w11: () => 'Eine Mitte soll auf der anderen Mitte liegen.', w12: () => 'Die Fläche wird beim Drehen geprüft, an einer Stelle.',
};

export const RAHMEN: SchrittMap = {
  w1: () => { const { c, k } = kern('w1'); return E([
    [`Zwei Fragen an den Text: Welche Fläche ist gemeint? Womit wird sie verglichen? Orange ist die ${v('Auflagefläche')}. Eine zweite Fläche nennt der Text nicht.`, B.fest(c.roh, 'w1')],
    k.sym, k.zone, k.bezug, k.pfeil,
    ['Warum nicht Parallelität? Dann müsste die Zone parallel zur Unterseite liegen. Der Text verlangt das nicht. Die Platte darf also schief sein, nur nicht krumm.', B.nicht(B.zEbenen(c.t, 'parallel'), 'Parallelität: mehr, als verlangt ist')],
  ]); },
  w2: () => { const { c, k } = kern('w2'); return E([
    [`Im Text steht «ganze Mantelfläche». Das ist die Fläche rundherum und über die ganze Länge. In der Ansicht siehst du davon nur ${v('zwei Linien')}.`, B.fest(c.roh, 'w2')],
    k.sym, k.zone, k.bezug, k.pfeil,
    ['Warum nicht Rundheit? Sie prüft jeden Querschnitt einzeln. Ein konischer Bolzen wäre überall rund und trotzdem kein Zylinder.', B.nicht(B.konisch, 'Rundheit merkt den Kegel nicht')],
  ]); },
  w3: () => { const { c } = { c: ctx('w3') }, falsch = B.fest(B.roh('w3'), 'w3'); return E([
    ['Lies zuerst, was gemeint ist. Decke den roten Rahmen in Gedanken zu. Danach vergleichst du ihn Feld für Feld.', falsch],
    ['Feld 1, das Symbol: Die Fläche soll zwischen zwei parallelen Ebenen liegen. Das ist Ebenheit. <b>Dieses Feld stimmt.</b>', B.feld(falsch, 0)],
    [`Feld 2, der Wert: ${c.t} stimmt. Aber das ⌀ macht aus der Zone einen Zylinder. Gemeint sind ${m('zwei Ebenen')}. <b>Das ⌀ muss weg.</b>`, B.feld(falsch, 1)],
    ['So sieht die richtige Zone aus. Sie darf schief liegen, denn «egal wie sie zur Unterseite steht».', B.zEbenen(c.t, 'frei')],
    ['Feld 3, der Bezug: «Egal» heisst, A spielt keine Rolle. Formtoleranzen haben nie einen Bezug. <b>Das A muss weg.</b>', B.feld(falsch, 2)],
    [`Übrig bleiben zwei Felder: Ebenheit und ${c.t}. Das Dreieck A darf am Teil bleiben, andere Rahmen können es brauchen.`, c.fertig],
  ]); },
  w4: () => { const { c, k } = kern('w4'); return E([
    [`Im Text kommen zwei Flächen vor. ${v('Orange')} ist die Fläche mit der Toleranz. Die Unterseite A trägt das Dreieck. Mit ihr wird verglichen.`, B.fest(B.bezugGelb(c.roh), 'w4')],
    k.sym, k.zone, k.bezug, k.pfeil,
    ['Warum nicht Ebenheit? Eine Keilplatte kann oben ganz eben sein und trotzdem schief zu A stehen. Ebenheit würde sie als gut melden.', B.nicht(B.zEbenen(c.t, 'frei', 'A', { text: 'Ebenheit: Zone darf schief liegen' }), 'Ebenheit prüft die Richtung nicht')],
  ]); },
  w5: () => { const { c, k } = kern('w5'); return E([
    [`Das U-Profil hat vier senkrechte Flächen. Gemeint sind nur ${v('die zwei äusseren')}. Der Boden A ist die Vergleichsfläche.`, B.fest(B.bezugGelb(c.roh), 'w5')],
    k.sym, k.zone, k.bezug, k.pfeil,
    ['Warum nicht Parallelität der Seiten? Beide Seiten können parallel sein und trotzdem schief auf dem Boden stehen. Nur Rechtwinkligkeit zu A verhindert das.', B.uSchief],
  ]); },
  w6: () => { const { c, k } = kern('w6'); return E([
    [`Die ${v('orange Fläche')} liegt schräg zu A. Der Winkel steht im Kästchen. Das Kästchen heisst theoretisch exakt: Der Winkel hat keine eigene Toleranz.`, B.fest(B.kreis(c.roh, 66, 58, 'schau', 28), 'w6')],
    k.sym, k.zone, k.bezug, k.pfeil,
    [`Warum nicht einfach 45° mit ±? Dann wird der Spielraum oben immer breiter. Beim Neigungswinkel ist er überall gleich: ${c.t} mm.`, B.faecher(c.t)],
  ]); },
  w7: () => { const { c, k } = kern('w7'); return E([
    [`Achte auf das Wort «Achse». Orange ist hier keine Fläche. Es ist ${v('die gedachte Mittellinie')} der Bohrung.`, B.fest(c.roh, 'w7')],
    k.sym, k.zone, k.bezug, k.pfeil,
    ['Was passiert ohne ⌀? Dann ist die Zone nur ein Streifen zwischen zwei Ebenen. In einer Richtung dürfte die Achse beliebig kippen. Hier siehst du beide Zonen von oben.', B.vonOben(c.t)],
  ]); },
  w8: () => { const { c, k } = kern('w8'); return E([
    [`Zwei Elemente spielen mit: ${v('die rechte Stirnfläche')} und die Achse A. Frage dich, welches von beiden die Toleranz bekommt.`, B.fest(B.bezugGelb(c.roh), 'w8')],
    k.sym, k.zone, k.bezug, k.pfeil,
    ['Der häufigste Fehler: ein ⌀, weil eine Achse vorkommt. Die Achse ist aber nur der Bezug. Für das ⌀ zählt allein das tolerierte Element, und das ist eine Fläche.', B.nicht(B.rahmen(c.roh, 'w8', mitFehler(c.z[0], { zone: '⌀' }), 3, [1]), '⌀ gehört zur Achse, nicht zur Fläche')],
  ]); },
  w9: () => { const { c, k } = kern('w9'); return E([
    [`Dicker Teil und Zapfen haben je eine eigene Achse. In der Zeichnung liegen sie aufeinander. Am wirklichen Teil ist ${v('die Achse des Zapfens')} etwas versetzt.`, B.fest(c.roh, 'w9')],
    k.sym, k.zone, k.bezug, k.pfeil,
    ['Rückt der Pfeil neben die Masslinie, zeigt er auf die Mantelfläche. Koaxialität gilt aber für Achsen. Dann passen Symbol und Pfeil nicht zusammen.', B.nicht(B.setz('s3', 'flaeche', ['mass']), 'So wäre die Mantelfläche gemeint')],
  ]); },
  w10: () => { const c = ctx('w10'), falsch = B.fest(B.roh('w10'), 'w10'); return E([
    ['Übersetze den Satz in drei Angaben: Was ist toleriert? Welche Form hat die Zone? Wozu gilt sie? Such danach jede Angabe im roten Rahmen.', falsch],
    ['Symbol: Achse soll auf Achse liegen. Das ist Koaxialität. <b>Dieses Feld stimmt.</b>', B.feld(falsch, 0)],
    [`Wert: Im Text steht «Zylinder ⌀${c.t} mm». Im Rahmen steht nur ${c.t}. Ohne ⌀ ist die Zone kein Zylinder. <b>Das ⌀ fehlt.</b>`, B.feld(falsch, 1)],
    ['So muss die Zone aussehen. Sie braucht auch eine Mitte. Diese Mitte ist die Achse A.', B.zZylinder(c.t, 'koaxial')],
    ['Bezug: Nach dem Wert hört der rote Rahmen auf. Koaxial wozu? <b>Das Feld mit A fehlt.</b> Das Dreieck A steht schon am Teil.', B.bezugGelb(falsch)],
    [`Verbessert heisst der Rahmen: Koaxialität, ⌀${c.t}, A. Alle drei Angaben aus dem Satz sind jetzt drin.`, B.feld(c.fertig, 1, 2)],
  ]); },
  w11: () => { const { c, k } = kern('w11'); return E([
    [`Orange ist ${v('die Mittelebene der Nut')}. Anfassen kannst du sie nicht. Sie liegt genau in der Mitte zwischen den zwei Nutwänden.`, B.fest(c.roh, 'w11')],
    k.sym, k.zone, k.bezug, k.pfeil,
    ['Warum nicht Koaxialität? Die ist für Achsen von runden Teilen. Nut und Platte sind eckig. Sie haben eine Mittelebene, keine Achse.', B.nicht(B.rahmen(c.roh, 'w11', mitFehler(c.z[0], { sym: 'koaxialitaet' }), 3, [0]), 'Koaxialität nur bei runden Teilen')],
  ]); },
  w12: () => { const { c, k } = kern('w12'); return E([
    [`Zwei Stichworte zählen: ${v('«Mantelfläche»')} und «beim Drehen». Stell dir vor: Die Welle dreht, eine Messuhr steht auf dem Zapfen.`, B.fest(c.roh, 'w12')],
    k.sym, k.zone, k.bezug, k.pfeil,
    ['Warum nicht Rundheit? Dieser orange Kreis ist ganz rund, liegt aber neben der Achse A. Er schlägt beim Drehen. Rundheit merkt das nicht, sie kennt keine Achse.', B.nicht(B.zLauf(c.t), 'rund, aber neben der Achse')],
  ]); },
  w13: () => { const c = ctx('w13'); return E([
    [`Die Welle hat drei Abschnitte. ${v('Der Mittelteil')} ist toleriert. Links und rechts sitzen die Lager auf A und B.`, B.fest(B.bezugGelb(c.roh), 'w13')],
    ['«Beim Drehen» heisst Lauftoleranz. «Die ganze Länge» heisst: nicht nur eine Stelle. Beides zusammen ist <b>Gesamtlauf</b>, das Symbol mit zwei Pfeilen.', B.rahmen(c.roh, 'w13', c.z, 1, [0])],
    [`Alle Punkte des Mittelteils liegen in einer einzigen Zone. Sie ist ${m(`${c.t} mm`)} breit und gilt über die ganze Länge. Auch hier: Abstand, also kein ⌀.`, B.zGesamt(c.t)],
    ['Einfacher Lauf wäre zu wenig. Ein leichter Kegel läuft an jeder Stelle für sich rund. Erst beim Längsfahren zeigt die Uhr den Unterschied.', B.nicht(B.zGesamt(c.t, 'A-B', true), 'Einfacher Lauf merkt den Kegel nicht')],
    ['Die Welle dreht in beiden Lagern zugleich. A und B bilden zusammen eine Achse. Darum steht <b>A-B</b> mit Bindestrich in einem einzigen Feld.', B.bezugGelb(B.rahmen(c.roh, 'w13', c.z, 3, [2]))],
    ['Mit A und B in zwei Feldern wäre A der wichtigere Bezug und B nur der zweite. Hier sind aber beide Lager gleich wichtig.', B.nicht(B.rahmen(c.roh, 'w13', mitFehler(c.z[0], { bezug: ['A', 'B', ''] }), 4, [2, 3]), 'A | B: eine Rangfolge')],
    ['Der Pfeil zeigt auf die Mantelfläche in der Mitte. Beide Dreiecke sitzen an den Masslinien ⌀20, also an den Achsen der Lagersitze.', c.fertig],
  ]); },
  w14: () => { const c = ctx('w14'), [z1, z2] = c.z; return E([
    ['Zähle die Anforderungen im Text. Das Wort «zusätzlich» trennt sie. Jede Anforderung bekommt eine eigene Zeile, beide gelten für die orange Fläche.', B.fest(c.roh, 'w14')],
    [`Anforderung 1: «parallel zur Unterseite A». Das ist <b>Parallelität ${z1.wert} zu A</b>. Fläche, also kein ⌀.`, B.rahmen(c.roh, 'w14', c.z, 3, [0, 1, 2])],
    [`Vergrössert: ${m(`${z1.wert} mm`)} Platz, parallel zu A. In dieser Zone darf die Fläche noch recht krumm sein.`, B.zStapel(z1.wert)],
    [`Anforderung 2: «für sich allein eben». Das ist <b>Ebenheit ${z2.wert}</b>, eine Formtoleranz. Darum hat diese Zeile kein Bezugsfeld.`, B.rahmen(c.roh, 'w14', c.z, 5, [3, 4])],
    [`Die enge Zone liegt in der weiten. Sie darf schief liegen, aber die Fläche ist höchstens ${z2.wert} mm krumm.`, B.zStapel(z1.wert, z2.wert)],
    [`Die Reihenfolge: grössere Toleranz oben, kleinere unten. ${z1.wert} ist grösser als ${z2.wert}. Ein einziger Pfeil gilt für beide Zeilen.`, c.fertig],
    [`Kontrolle: Wäre die Ebenheit auch ${z1.wert}, wäre die zweite Zeile nutzlos. Eine Fläche in der Zone von ${z1.wert} mm ist schon in ${z1.wert} mm eben.`, B.nicht(B.rahmen(c.roh, 'w14', [z1, { ...z2, wert: z1.wert }], 5, [4]), 'bringt nichts Neues')],
  ]); },
  w15: () => { const c = ctx('w15'); return E([
    [`Sammle die Angaben: ${v('Achse der Bohrung')}, Zylinder, zwei Masse im Kästchen, ein Bolzen und drei Bezüge. Frage bei jeder: Gehört sie in den Rahmen, und in welches Feld? Oder bleibt sie am Teil?`, B.fest(c.roh, 'w15')],
    ['Die Kästchen 40 und 25 bleiben am Teil. Sie zeigen den genauen Ort. Wie weit die Achse davon abweichen darf, sagt eine Ortstoleranz: <b>Position</b>, das Fadenkreuz.', B.rahmen(B.kreis(B.kreis(c.roh, 50, 78), 24, 57.5), 'w15', c.z, 1, [0])],
    [`Die Zone ist ein Zylinder um diesen Ort. Von oben siehst du einen Kreis. Darum ⌀ vor dem Wert: ${m(`⌀${c.t}`)}.`, B.zPosition(c.t)],
    [`Durch das Loch muss ein Bolzen. Ist die Bohrung grösser als ihr kleinstes Mass, hat er mehr Platz. Dann darf auch die Lage mehr als ⌀${c.t} abweichen. Das erlaubt <b>(M)</b>.`, B.bolzenSpiel],
    ['(M) heisst Maximum-Material-Bedingung. Es steht im gleichen Feld, direkt hinter dem Wert. So gehört es zur Zone, nicht zu einem Bezug.', B.rahmen(c.roh, 'w15', c.z, 2, [1])],
    ['Die Bezüge folgen dem Auflegen: zuerst auf die Unterseite <b>A</b>, dann an <b>B</b>, dann an <b>C</b>. Also Primär A, Sekundär B, Tertiär C.', B.bezugGelb(B.rahmen(c.roh, 'w15', c.z, 5, [2, 3, 4]))],
    ['Der Rahmen steht direkt unter der Masszahl ⌀12. So gilt er für die Achse der Bohrung. Ein eigener Pfeil ist nicht nötig.', c.fertig],
  ]); },
  w16: () => { const c = ctx('w16'), h = halb(c.t); return E([
    [`Die ${v('orange Fläche')} ist gewölbt. Achte auf zwei Wörter: «ganze» Fläche und «R60 im Kästchen».`, B.fest(c.roh, 'w16')],
    ['Ebenheit und Zylindrizität passen nicht zu einer beliebigen Wölbung. Dafür gibt es das <b>Flächenprofil</b>: ein Bogen, unten geschlossen.', B.rahmen(c.roh, 'w16', c.z, 1, [0], 'offen')],
    [`R60 im Kästchen ist die ideale Form. Genau darauf liegen die Mitten von gedachten Kugeln ⌀${c.t}. Ihre Aussenseiten begrenzen die Zone.`, B.zProfil(c.t, true)],
    [`Die Zone liegt je zur Hälfte auf beiden Seiten: ${h} + ${h} = ${m(`${c.t} mm`)}. Der Kugeldurchmesser beschreibt nur den Abstand. Vor dem Wert steht kein ⌀.`, B.zProfil(c.t, false, h)],
    ['Die Lage zu anderen Flächen ist nicht verlangt. Also <b>kein Bezug</b>. Das Profil begrenzt dann nur die Form. Mit einem Bezug würde es auch die Lage begrenzen.', B.rahmen(c.roh, 'w16', c.z, 2, [1], 'weg')],
    ['Der Pfeil steht senkrecht auf der Wölbung. Verwechsle das Symbol nicht mit dem Linienprofil. Dessen Bogen ist unten offen und gilt nur für einzelne Schnittlinien.', c.fertig],
  ]); },

  z1: (p: { basis: string; wert: string; b: string }) => {
    const z = soll('z1', p), id = p.basis, c: Ctx = { roh: B.roh('z1', p), fertig: B.fest(B.fertig('z1', p), id), z, t: z[0].wert, b: p.b };
    const k = KERN[id](c), r = z[0], n = SYMBOLE[r.sym as 'lauf'].n, achse = r.zone === '⌀';
    const was = achse ? 'eine Achse' : id === 'w11' ? 'eine Mittelebene' : id === 'w5' ? 'zwei Flächen' : 'eine Fläche';
    return E([
      [`Gehe bei jedem Teil den gleichen Weg: Was ist toleriert? Welche Art? Welche Zone? Welcher Bezug? Frage 1 beantwortet das Bild: Orange ist ${v(was)}.`, B.fest(c.roh, id)],
      k.sym, k.zone, k.bezug, k.pfeil,
      [`Kontrolle: Lies den Rahmen laut. «${n}, ${achse ? 'Zylinder ⌀' : 'Zone '}${c.t} mm${r.bezug[0] ? `, bezogen auf ${p.b}` : ', ohne Bezug'}.» Steht das so im Text? Dann stimmt jedes Feld.`, B.feld(c.fertig, 0, 1, ...(r.bezug[0] ? [2] : []))],
    ]);
  },
  z2: (p: { basis: string; wert: string; b: string; fehler: GtZeile[]; art: string }) => {
    const z = soll('z2', p), id = p.basis, r = z[0], x = p.fehler[0], falsch = B.fest(B.roh('z2', p), id), leer = B.roh('z1', p);
    const c: Ctx = { roh: leer, fertig: B.fest(B.fertig('z2', p), id), z, t: r.wert, b: p.b }, k = KERN[id](c);
    const n = SYMBOLE[r.sym as 'lauf'].n, xn = SYMBOLE[x.sym as 'lauf'].n, achse = r.zone === '⌀', el = achse ? 'eine Achse' : id === 'w11' ? 'eine Mittelebene' : 'eine Fläche';
    const symOk = x.sym === r.sym, zoneOk = x.zone === r.zone, wertOk = x.wert === r.wert, bezOk = x.bezug[0] === r.bezug[0];
    const letzte = x.bezug[0] ? B.feld(falsch, 2) : falsch;
    return E([
      ['Lies den Text zuerst ohne den roten Rahmen. Merke dir vier Angaben: Symbol, Zone, Wert, Bezug. Genau eine davon ist im Rahmen falsch.', B.fest(leer, id)],
      [symOk ? `Symbol: Der Text sagt: ${GRUND[id](p.b)} Das ist «${n}», gleich wie im Rahmen. Der Fehler steckt weiter rechts.` : `Symbol: Der Rahmen zeigt «${xn}». Der Text sagt aber: ${GRUND[id](p.b)} <b>Hier ist der Fehler, richtig ist «${n}».</b>`, B.feld(falsch, 0)],
      [zoneOk ? `Zone: Toleriert ist ${el}. ${achse ? 'Das ⌀ steht richtig vor dem Wert.' : 'Es steht richtig kein ⌀ da.'}` : `Zone: Toleriert ist ${el}. ${achse ? 'Eine Achse liegt in einem Zylinder. <b>Das ⌀ fehlt.</b>' : 'Die Zone ist kein Zylinder. <b>Das ⌀ ist zu viel.</b>'}`, B.feld(falsch, 1)],
      [wertOk ? `Wert: Im Text steht ${r.wert} mm, im Rahmen auch. Der Wert ist ${achse ? 'der ganze Durchmesser' : 'die ganze Breite'} der Zone.` : `Wert: Im Text steht ${r.wert} mm, im Rahmen nur ${x.wert}. Das ist die Hälfte. <b>Richtig ist ${achse ? 'der ganze Durchmesser' : 'die ganze Breite'}: ${r.wert}.</b>`, k.zone[1]],
      [bezOk ? (r.bezug[0] ? `Bezug: ${n} braucht einen Bezug, und ${p.b} steht am richtigen Ort.` : `Bezug: ${n} ist eine Formtoleranz. Es steht richtig kein Buchstabe da.`) : r.bezug[0] ? `Bezug: ${n} gilt immer zu etwas. Im roten Rahmen steht kein Buchstabe. <b>${p.b} fehlt.</b>` : `Bezug: ${n} ist eine Formtoleranz. Sie vergleicht mit nichts anderem. <b>${p.b} ist zu viel.</b>`, B.bezugGelb(letzte)],
      [`Verbessert: ${n}, ${r.zone}${r.wert}${r.bezug[0] ? `, ${p.b}` : ', kein Bezug'}. Das geänderte Feld ist gelb. Alle anderen Felder bleiben gleich.`, p.art === 'bezug' && !r.bezug[0] ? c.fertig : B.feld(c.fertig, p.art === 'symbol' ? 0 : p.art === 'bezug' ? 2 : 1)],
    ]);
  },
};
