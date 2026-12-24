// Bild-Erklärungen «Wellen und Achsen»: Karte Welle oder Achse, Karte Belastungsfälle und Kerbwirkung.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as MW from '../mw-lager/bilder';
import * as B from './bilder';
import { abrollen, baum, biegung, bolzenTeil, dauerbruch, dazuWort, faser, feld, fluss, kerbKasten, kerbKastenMw, laschen, merkmal, nr, nutOrt, passfeder, R1, reiheFluss, ring, strich, torsion, urteil, verlauf, zulaessig, type Szene } from './erklaerung-bilder';

type Paar = [string, Bild];
export const KLEIN: Record<Szene, string> = { welle: 'Welle', fest: 'feststehende Achse', umlauf: 'umlaufende Achse' };
const NAME: Record<Szene, string> = { welle: 'Welle', fest: 'Feststehende Achse', umlauf: 'Umlaufende Achse' };
const FALL = ['Belastungsfall I (statisch, ruhend)', 'Belastungsfall II (dynamisch schwellend)', 'Belastungsfall III (dynamisch wechselnd)'];

// ---------- Drei Kurven lesen (w6, w7, w34, wk3) ----------
export const LESEN: Record<1 | 2 | 3, Paar[]> = {
  1: [['Die Kurve steigt einmal an. Danach läuft sie waagrecht weiter: Die Kraft bleibt gleich gross.', verlauf(1, 'max')], ['Sie schwankt nicht. Das nennt man <b>ruhend</b> oder statisch.', verlauf(1)]],
  2: [['Die Kurve berührt immer wieder die Nulllinie. Sie geht aber nie darunter.', verlauf(2, 'null')], ['Die Kraft wächst von 0 auf einen Höchstwert und fällt wieder. Die Richtung bleibt gleich: <b>schwellend</b>.', verlauf(2, 'max')]],
  3: [['Die Kurve geht durch die Nulllinie hindurch. Unter der Linie wirkt die Kraft in die Gegenrichtung.', verlauf(3, 'null')], ['Die Kraft wechselt zwischen +F und −F. Das nennt man <b>wechselnd</b>.', verlauf(3, 'beide')]],
};
const NICHT: Record<1 | 2 | 3, string> = {
  1: 'Fall II wäre es, wenn die Kraft immer wieder auf 0 zurückginge.',
  2: 'Fall III wäre es erst, wenn die Kurve unter die Nulllinie ginge. Dann würde die Richtung wechseln.',
  3: 'Bei Fall II bliebe die ganze Kurve über der Nulllinie. Hier liegt die Hälfte darunter.',
};

// ---------- w7: was die Kraft am Bauteil macht ----------
const W7: Record<string, string> = {
  Biegung: 'Zeichne in Gedanken einen Punkt auf den Rand der Achse. Er startet auf der Zugseite. Nach einer halben Umdrehung ist er auf der Druckseite.',
  Feststehende: 'Die Achse dreht nicht. Die Last vom Rad drückt immer von der gleichen Seite. Auf der Strasse wird sie abwechselnd grösser und kleiner.',
  Säule: 'Das Dach ist immer gleich schwer. Es drückt heute, morgen und in einem Jahr gleich stark.',
  Kranhaken: 'Ohne Last ist die Kraft 0. Mit Last zieht sie nach unten. Nach dem Absetzen ist sie wieder 0.',
  Pleuelstange: 'Einmal schiebt der Kolben die Stange, einmal zieht er sie. Zug und Druck lösen sich ab.',
  Schraube: 'Die Konsole trägt immer dieselbe Last. Die Kraft in der Schraube ändert sich nicht.',
  Ventilfeder: 'Die Nocke drückt die Feder zusammen und lässt sie wieder los. Gezogen wird die Feder nie.',
};
const w7Bild = (name: string, f: 1 | 2 | 3): Bild => (name.startsWith('Biegung') ? faser(1, true) : name.startsWith('Feststehende') ? merkmal('fest', 'dreht') : verlauf(f, f === 1 ? 'max' : f === 2 ? 'null' : 'beide'));

const FORM: Record<B.Kerbe, string> = { riss: 'Riss', rille: 'V-Rille', scharf: 'scharfkantig', rund: 'ausgerundet', glatt: 'glatt' };
const AE = 'ABCDE';

export const GRUND: SchrittMap = {
  w1: (p) => { const t = p.typ as Szene; return E([
    ['Es geht um das blaue Teil in der Mitte. Ob es dick oder lang ist, spielt keine Rolle. Wichtig ist nur, was es tut.', () => B.szene(t)],
    ['Zwei Fragen führen zum Namen. Die erste: Leitet das Teil ein Drehmoment weiter?', baum({ frage: 1 })],
    t === 'welle' ? ['Links sitzt der Motor, rechts die Riemenscheibe. Das Drehmoment geht durch das Teil hindurch. Also ja.', merkmal(t, 'moment')]
      : [t === 'fest' ? 'Nichts treibt das Teil an, und es treibt selbst nichts an. Also nein: Es ist eine Achse.' : 'Kein Motor treibt das Teil an. Es trägt nur die Last F. Also nein: Es ist eine Achse.', merkmal(t, 'moment')],
    ...(t === 'welle' ? [] : [[t === 'fest' ? 'Zweite Frage: Dreht das Teil mit? Die Gabel klemmt es an beiden Enden fest. Nur das Rad dreht.' : 'Zweite Frage: Dreht das Teil mit? Die Räder sind fest aufgepresst. Drehen sie, dreht auch das Teil.', merkmal(t, 'dreht')] as Paar]),
    [`Das Teil ist eine <b>${KLEIN[t]}</b>. ${t === 'welle' ? 'Eine umlaufende Achse dreht auch, sie gibt aber kein Drehmoment weiter.' : t === 'fest' ? 'Eine umlaufende Achse wäre es, wenn das Rad fest aufgepresst wäre.' : 'Eine Welle ist es nicht: Drehen allein genügt nicht, es müsste ein Drehmoment weiterleiten.'}`, baum({ weg: t })],
  ]); },
  w2: () => E([
    ['Beide Teile sind rund, und beide können sich drehen. Daran erkennst du sie also nicht. Frage nach der Aufgabe.', baum({ frage: 1 })],
    [`Die Welle bringt ein ${m('Drehmoment')} vom Motor zur Maschine. Die Achse trägt nur Räder oder Rollen.`, merkmal('welle', 'moment')],
    ['Unterschied: <b>Die Welle leitet ein Drehmoment weiter, die Achse nicht.</b>', baum({ weg: 'welle' })],
    [`Das ${m('Drehmoment')} verdreht die Welle. Eine gerade Linie auf dem Mantel wird schräg. Das ist Torsion.`, torsion()],
    ['Riemen und Zahnräder drücken dazu quer auf die Welle. Das gibt Biegung. Zusammen: <b>Torsion und Biegung</b>.', biegung({ zonen: true, moment: true })],
    ['«Die Achse steht immer still» stimmt nicht. Am Eisenbahnwagen dreht sie mit den Rädern mit.', merkmal('umlauf', 'dreht')],
  ]),
  w3: () => E([
    ['Prüfe die zwei Sätze einzeln. Suche zu jedem ein Beispiel, das ihn widerlegt.', () => B.szene('umlauf')],
    ['Satz 1: «Eine Achse dreht sich nie.» Beim Radsatz sind die Räder fest aufgepresst. Die Achse dreht mit. Der Satz ist falsch.', urteil(merkmal('umlauf', 'dreht'), 600, 30, false)],
    ['Satz 2: «Nie auf Biegung beansprucht.» Eine Achse trägt eine Last F. Zwischen den Stützen biegt sie sich durch.', biegung()],
    ['Oben wird der Werkstoff gedrückt, unten gezogen. Biegung ist sogar die Hauptbeanspruchung. Auch dieser Satz ist falsch.', urteil(biegung({ zonen: true }), 600, 30, false)],
    ['Antwort: <b>Beide Sätze sind falsch.</b> Nur Torsion fehlt der Achse, weil sie kein Drehmoment weiterleitet.', baum({ weg: 'umlauf' })],
  ]),
  w4: (p) => { const [name, t] = p.b as [string, Szene], roh = `<b>${name}</b>`; return E([
    [`Stell dir das Bauteil vor: ${roh}. Beginne immer mit der Frage nach dem Drehmoment.`, baum({ frage: 1 })],
    [t === 'welle' ? { G: 'Ein Zahnrad treibt die Welle an. Das zweite gibt das Drehmoment an die nächste Welle weiter.', K: 'Die Kolben drehen die Kurbelwelle. Sie gibt das Drehmoment an das Getriebe weiter.', S: 'Der Antrieb dreht die Spindel. Sie gibt das Drehmoment an das Spannfutter weiter.' }[name[0]]!
      : t === 'fest' ? 'Hier treibt nichts an. Das Teil trägt nur. Also ist es eine Achse.' : 'Der Wagen wird gezogen. Kein Motor treibt die Räder an. Das Teil trägt nur, es ist eine Achse.', merkmal(t, 'moment')],
    ...(t === 'welle' ? [] : [[t === 'fest' ? 'Das Rad oder die Rolle dreht auf einem Lager. Innen bleibt das Teil stehen.' : 'Die Räder sind fest auf das Teil gepresst. Zwischen Rad und Achse kann nichts drehen. Also dreht alles mit.', merkmal(t, 'dreht')] as Paar]),
    [`${roh}: <b>${NAME[t]}</b>.`, baum({ weg: t })],
    [t === 'welle' ? 'Gegenprobe: Nimm das Teil weg. Dann kommt das Drehmoment nicht mehr an. Bei einer Achse würde nur der Halt fehlen.' : t === 'fest' ? 'Gegenprobe: Halte das Teil fest. Das Rad dreht trotzdem weiter. Bei einer umlaufenden Achse würde es blockieren.' : 'Gegenprobe: Halte das Teil fest. Dann blockieren auch die Räder. Bei einer feststehenden Achse würden sie weiterdrehen.', merkmal(t, 'dreht')],
  ]); },
  w5: () => E([
    ['Der Bolzen steckt quer durch beide Laschen. Suche zuerst die Kräfte und ihre Richtung.', laschen(0)],
    ['Eine Lasche zieht nach oben, die andere nach unten. Beide Kräfte stehen quer zum Bolzen.', laschen(1)],
    ['Genau zwischen den Laschen wollen die Kräfte den Bolzen durchschneiden, wie eine Schere. Das ist Abscherung.', laschen(2)],
    ['Die zwei Kräfte liegen nicht auf einer Linie. Darum biegen sie den Bolzen auch.', laschen(3)],
    ['Beanspruchung: <b>Biegung und Abscherung</b>. Torsion gibt es nicht. Dafür müsste der Bolzen ein Drehmoment weiterleiten.', laschen(2)],
  ]),
  w25: (p) => { const a = p.a as MW.BolzenArt; const T: Record<MW.BolzenArt, [string, string, string]> = {
    splint: ['Eine Scheibe liegt an der Gabel. Dahinter steckt ein gebogener Draht quer durch den Bolzen, die Enden sind aufgebogen.', 'Splint mit Scheibe', 'Ein Sicherungsring sässe in einer Nut rund um den Bolzen. Hier geht der Draht quer hindurch.'],
    ring: ['Direkt neben der Gabel sitzt ein dünner, dunkler Ring. Er liegt in einer Nut rund um den Bolzen.', 'Sicherungsring in einer Nut', 'Ein Splint ginge quer durch den Bolzen, und seine Enden wären aufgebogen. Das ist hier nicht so.'],
    mutter: ['Das Bolzenende ist dünner und hat ein Gewinde. Darauf sitzen eine Scheibe und eine Sechskantmutter.', 'Gewindezapfen mit Mutter', 'Beim Splint gäbe es keinen dünneren Zapfen und kein Sechskantteil.'],
    halter: ['Eine Platte ist an die Gabel geschraubt. Sie greift nur auf einer Seite in eine Quernut des Bolzens.', 'Achshalter in einer Quernut', 'Ein Sicherungsring läge rundherum in der Nut, also oben und unten. Der Achshalter greift nur oben ein.'],
  }; const b: Bild = () => MW.bolzen(a), g = bolzenTeil(b, a); return E([
    ['Der Kopf links verhindert, dass der Bolzen nach rechts herausrutscht. Rechts braucht es ein zweites Hindernis.', feld(b, [142, 94, 32, 112])],
    [T[a][0], g],
    [`a) Rechts gesichert mit: <b>${T[a][1]}</b>. ${T[a][2]}`, g],
    ['b) Axial heisst längs. Ein Teil sichert axial, wenn es quer vor dem Bolzen steht oder ihn festklemmt. Stellring, Sicherungsscheibe und Kerbstift tun das.', dazu(b, (s) => { for (const [x1, x2] of [[300, 210], [300, 390]]) { const e = s.ownerDocument.createElementNS('http://www.w3.org/2000/svg', 'line'); for (const [k, v] of Object.entries({ x1, y1: 150, x2, y2: 150, stroke: '#c2410c', 'stroke-width': 5, 'marker-end': `url(#${s.getAttribute('data-mid')}V)` })) e.setAttribute(k, String(v)); s.append(e); } })],
    ['<b>Eine Passfeder</b> sichert nicht axial. Sie liegt längs in der Nut und nimmt die Nabe nur beim Drehen mit. Längs rutscht die Nabe weiter.', passfeder()],
  ]); },
  w30: (p) => { const i = p.i as number, L = p.L as [string, string, string][]; return E([
    [`${L[i][0]} Suche im Satz den Ort: An welcher Maschine sitzt die Welle, und was hängt daran?`, bolzenTeil.wellen(i, false)],
    [['Am Traktor schaut hinten ein Wellenende heraus. Dort steckt man die Gelenkwelle zum Gerät auf.', 'In der Drehmaschine sitzt die Welle im Spindelstock. Vorne trägt sie das Futter mit dem Werkstück.', 'Der Weg geht schräg nach hinten, und die Achse federt. Darum braucht die Welle Gelenke. Kreuzgelenke heissen auch Kardangelenke.', 'Mehrere Zahnräder sitzen auf derselben Welle. Verschiedene Radgrössen geben verschiedene Drehzahlen.'][i], bolzenTeil.wellen(i, true)],
    [`Diese Welle heisst <b>${L[i][1]}</b>. ${['Der Name kommt vom Zapfen, an dem man die Kraft «abzapft».', 'Spindeln nennt man die Arbeitswellen von Werkzeugmaschinen.', 'Der Name kommt vom Kardangelenk.', 'Der Name sagt, wo sie sitzt: im Getriebe.'][i]}`, bolzenTeil.wellen(i, true)],
    [['Die Kardanwelle passt nicht: Sie verbindet Getriebe und Hinterachse im Fahrzeug selbst.', 'Die Getriebewelle passt nicht: Sie trägt Zahnräder, kein Werkstück.', 'Die Getriebewelle passt nicht: Sie bleibt im Gehäuse und hat keine Gelenke.', 'Die Spindel passt nicht: Sie trägt ein Werkstück oder ein Werkzeug, keine Schalträder.'][i], bolzenTeil.wellen([2, 3, 3, 1][i], true)],
    ['Gemeinsam ist allen vier: Sie leiten ein Drehmoment weiter. Darum heissen sie Welle und nicht Achse.', baum({ weg: 'welle' })],
  ]); },
  w35: (p) => { const t = p.t as Szene; return E([
    ['Die Frage hat vier Teile. Beginne mit der Aufgabe des Bauteils, nicht mit seinem Aussehen.', () => B.szene(t)],
    ['a) <b>Die Welle überträgt ein Drehmoment, die Achse nicht.</b> Dass sich etwas dreht, genügt noch nicht für eine Welle.', baum({ frage: 1 })],
    [`b) Das ${m('Drehmoment')} verdreht die Welle, die Querkräfte biegen sie: <b>Torsion und Biegung</b>.`, biegung({ zonen: true, moment: true })],
    ['c) Ohne Drehmoment fällt die Torsion weg. Es bleibt die Last quer zur Achse: <b>vorwiegend Biegung</b>.', biegung({ zonen: true })],
    [`d) ${t === 'welle' ? 'Links treibt der Motor an, rechts geht das Drehmoment an die Riemenscheibe.' : t === 'fest' ? 'Kein Antrieb. Die Gabel hält das blaue Teil fest, nur das Rad dreht.' : 'Kein Antrieb. Die Räder sind aufgepresst, also dreht das Teil mit.'}`, merkmal(t, t === 'welle' ? 'moment' : 'dreht')],
    [`Im Bild ist es eine <b>${KLEIN[t]}</b>.`, baum({ weg: t })],
  ]); },

  // ================= Belastungsfälle und Kerbwirkung =================
  w6: (p) => { const f = p.fall as 1 | 2 | 3; return E([
    ['Nach rechts läuft die Zeit, nach oben die Kraft. Verfolge die Kurve und achte auf die Nulllinie.', verlauf(f)],
    ...LESEN[f],
    [`Das ist der <b>${FALL[f - 1]}</b>.`, () => B.dreiLastfaelle([1, 2, 3], { namen: true })],
    [NICHT[f], verlauf(f, 'null')],
  ]); },
  w7: (p) => { const [name, f] = p.b as [string, 1 | 2 | 3, string], k = Object.keys(W7).find((x) => name.startsWith(x))!; return E([
    ['Schau eine einzige Stelle im Bauteil an. Frage: Ändert sich die Kraft dort? Wechselt sie die Richtung?', () => B.dreiLastfaelle([1, 2, 3], { namen: true })],
    [W7[k], w7Bild(name, f)],
    [f === 1 ? 'Gezeichnet gibt das eine waagrechte Linie.' : f === 2 ? 'Gezeichnet gibt das eine Welle über der Nulllinie. Darunter geht sie nie.' : 'Gezeichnet gibt das eine Kurve, die über und unter der Nulllinie liegt.', name.startsWith('Biegung') ? faser(2, true) : verlauf(f, f === 1 ? 'max' : f === 2 ? 'null' : 'beide')],
    [`Also <b>${FALL[f - 1]}</b>.`, () => B.lastfall(f, FALL[f - 1])],
    [name.startsWith('Biegung') ? 'Achtung: Die Last selbst bleibt hier gleich. Trotzdem ist es nicht Fall I, weil sich die Achse unter der Last wegdreht.' : NICHT[f], name.startsWith('Biegung') ? faser(2, true) : verlauf(f, 'null')],
  ]); },
  w8: () => E([
    ['Die grösste Kraft ist in allen drei Fällen gleich. Der Unterschied liegt nur im zeitlichen Verlauf.', () => B.dreiLastfaelle([1, 2, 3], { namen: true })],
    ['Denk an einen Draht. Einmal gebogen hält er. Biegst du ihn hin und her, bricht er bald. So arbeitet Fall III am Werkstoff.', verlauf(3, 'beide')],
    ['Jeder Wechsel macht einen winzigen Riss etwas länger. Am Schluss bricht der Rest plötzlich. Das heisst Ermüdung oder Dauerbruch.', dauerbruch(3)],
    ['Am ehesten bricht die Welle bei <b>Belastungsfall III (dynamisch wechselnd)</b>. Darum ist dort die zulässige Spannung am kleinsten.', zulaessig(3)],
    ['Schwellend (Fall II) ist auch gefährlich. Die Kraft geht aber nur bis 0 und nicht in die Gegenrichtung. Der Werkstoff hält darum mehr aus.', zulaessig(2)],
  ]),
  w9: (p) => { const r = p.r as B.Kerbe[], i = (k: B.Kerbe) => r.indexOf(k), b: Bild = () => B.kerben(r); return E([
    ['Alle vier Wellen tragen gleich viel. Schau nur auf die Form im Grund des Einstichs: spitz, eckig oder rund?', b],
    ['Die Kraft läuft in Linien durch die Welle. In der glatten Welle liegen sie gleichmässig verteilt.', fluss('glatt', { wort: 'glatte Welle: gleichmässig' })],
    ['An der Kerbe müssen die Linien ausweichen. Im Kerbgrund drängen sie sich zusammen. Dort steigt die Spannung.', fluss('rille', { spitze: true, wort: 'Spannungsspitze im Kerbgrund' })],
    [`Der Riss hat den spitzesten Grund. Am gefährlichsten ist <b>${AE[i('riss')]}</b>.`, kerbKasten(b, i('riss'))],
    [`Der Radius lenkt die Linien sanft um. Am harmlosesten ist <b>${AE[i('rund')]}</b>.`, kerbKasten(b, i('rund'))],
    [`Dazwischen liegen ${AE[i('scharf')]} (scharfe Ecken) und ${AE[i('rille')]} (Spitze). Die V-Rille ist schlimm, ihr Grund ist aber breiter als der eines Risses.`, reiheFluss((['rund', 'scharf', 'rille', 'riss'] as B.Kerbe[]).map((f) => ({ f, t: `${AE[i(f)]}: ${FORM[f]}`, spitze: true, linien: false })))],
  ]); },
  w10: () => E([
    ['Die Welle hielt monatelang und brach erst dann. Sie war also nicht einfach zu schwach. Suche eine Ursache am Übergang.', reiheFluss([{ f: 'eckig', t: 'Übergang dick zu dünn', linien: false }])],
    ['Am Absatz müssen alle Kraftlinien in den dünnen Teil. An der scharfen Innenecke drängen sie sich zusammen.', reiheFluss([{ f: 'eckig', t: 'scharfe Ecke', spitze: true }])],
    ['Dort beginnt ein feiner Anriss. Bei jeder Umdrehung wächst er ein Stück. Der Rest bricht plötzlich.', dauerbruch(3)],
    ['Ursache: <b>Scharfkantiger Übergang ohne Radius: Kerbwirkung</b>.', reiheFluss([{ f: 'eckig', t: 'ohne Radius', spitze: true, gut: false }, { f: 'radius', t: 'mit Radius', gut: true }])],
    ['Abhilfe: <b>Übergang mit möglichst grossem Radius ausführen</b>. Die Linien biegen dann sanft um.', reiheFluss([{ f: 'eckig', t: 'vorher', spitze: true }, { f: 'radius', t: 'nachher', an: true }])],
    ['«Zu grosser Radius» kann nicht die Ursache sein. Mehr Radius heisst mehr Werkstoff in der Ecke und eine kleinere Spannungsspitze.', reiheFluss([{ f: 'radius', t: 'grosser Radius hilft', gut: true }])],
  ]),
  w11: () => E([
    ['Die Nut muss sein, sie schwächt aber die Welle. Suche darum die Stelle, wo die Welle am wenigsten zu tun hat.', nutOrt()],
    [`Die Welle liegt in zwei Lagern, in der Mitte drückt F. Das ${m('Biegemoment')} ist bei F am grössten. Bei den Lagern ist es 0.`, nutOrt({ verlauf: true })],
    ['Die Nut hat scharfe Ecken. Sie erhöht die Spannung, die an dieser Stelle schon da ist.', fluss('scharf', { spitze: true, wort: 'Nut = Kerbe' })],
    ['In der Mitte treffen sich grosse Spannung und Kerbe. Das ist der schlechteste Ort.', nutOrt({ verlauf: true, nut: ['mitte'], urteil: true })],
    ['Richtig: <b>Wo das Biegemoment klein ist, nahe beim Lager.</b> Dort gibt es kaum Spannung, die die Kerbe erhöhen kann.', nutOrt({ verlauf: true, nut: ['ende'], urteil: true })],
  ]),
  w22: () => E([
    ['Der Riss sitzt am Übergang zum Zapfen. Gefragt sind alle Ursachen. Gehe drei Dinge durch: Form, Oberfläche, Belastung.', strich(() => B.zapfenWelle(), [120, 80, 120, 140], [380, 80, 380, 140])],
    ['<b>Form:</b> Ohne Radius ist die Innenecke eine Kerbe. Dort drängen sich die Kraftlinien.', reiheFluss([{ f: 'eckig', t: 'ohne Radius', spitze: true }, { f: 'radius', t: 'mit Radius' }])],
    ['<b>Oberfläche:</b> Drehriefen sind viele kleine Kerben. Eine schlechte Oberfläche hilft dem Riss beim Start.', () => B.zapfenAnriss()],
    ['<b>Belastung:</b> Die Welle dreht unter Last. Jede Randstelle kommt abwechselnd auf Zug und Druck: Wechselbiegung, Fall III.', faser(2)],
    ['Vollständig ist: <b>Übergang ohne Radius, schlechte Oberfläche, Wechselbiegung</b>. Zusammen führen sie zum Dauerbruch.', dauerbruch(3)],
    ['Die Antwort mit «zu wenig Öl, zu hohe Drehzahl» nennt nur den Radius richtig. Öl fehlt dem Lager, es erzeugt keinen Riss am Übergang.', nr(() => B.zapfenWelle(), 1, 2)],
  ]),
  w23: (p) => { const r = p.r as MW.Kerbe[], a = r.indexOf('rille'), b: Bild = () => MW.kerben(r), v: Bild = () => MW.kerben(r, { verlauf: true }); return E([
    ['Dicke, Last und Tiefe sind gleich. Auch der Restquerschnitt ist gleich. Es bleibt nur ein Unterschied: die Form im Kerbgrund.', b],
    ['Kraftlinien müssen um die Kerbe herum. Je spitzer der Grund, desto enger liegen sie dort.', reiheFluss([{ f: 'rund', t: 'rund' }, { f: 'scharf', t: 'eckig' }, { f: 'rille', t: 'spitz', spitze: true }])],
    [`a) Die V-Rille läuft in eine Spitze aus. Am gefährlichsten ist <b>${AE[a]}</b>.`, kerbKastenMw(b, a, 3)],
    ['b) Magenta zeigt die Spannung im Kerbquerschnitt. Der Verlauf ist innen flach und schnellt am Rand hoch.', v],
    ['Die grösste Spannung liegt <b>am Rand, direkt im Kerbgrund</b>. In der Mitte ist sie am kleinsten.', kerbKastenMw(v, a, 3)],
  ]); },
  w24: (p) => { const r = p.r as MW.Kerbe[], b: Bild = () => MW.kerben(r), i = (k: MW.Kerbe) => r.indexOf(k), q = (k: MW.Kerbe) => kerbKastenMw(b, i(k), 5); return E([
    ['Beginne mit den zwei Enden der Liste: Welche Welle ist beschädigt, welche ist ganz glatt?', b],
    [`Feine Risse sind die schärfsten Kerben. Sie wachsen weiter. <b>Nummer 1 ist ${AE[i('riss')]}</b>.`, q('riss')],
    [`Die V-Rille läuft in eine Spitze aus, aber nicht so fein wie ein Riss. <b>Nummer 2 ist ${AE[i('rille')]}</b>.`, q('rille')],
    [`Der eckige Einstich hat flachen Grund, aber zwei scharfe Ecken. <b>Nummer 3 ist ${AE[i('scharf')]}</b>.`, q('scharf')],
    [`Der runde Grund lenkt die Kraftlinien sanft um. <b>Nummer 4 ist ${AE[i('rund')]}</b>.`, q('rund')],
    [`Kontrolle mit der Spannung: Die Spitze am Rand nimmt von Nummer 1 bis 4 ab. Bei ${AE[i('glatt')]} (Nummer 5) gibt es keine Spitze.`, () => MW.kerben(r, { verlauf: true })],
  ]); },
  w29: (p) => { const N = (p.s * 1e6) / (Math.PI * p.D), n0 = fmt(N, 0), smm = fmt(p.s * 1e6, 0), a = abrollen(`D = ${p.D} mm`, 'U = π · D'); return E([
    [gegGes(`${l(`D = ${p.D} mm`)}, ${l(`s = ${p.s} km`)}`, 'Umdrehungen N, Belastungsfall'), () => B.szene('umlauf')],
    ['Rad und Achse drehen zusammen. Eine Umdrehung des Rads ist also auch eine Umdrehung der Achse. Dabei rollt das Rad einmal seinen Umfang ab.', a],
    [`Einheiten angleichen: ${l(`s = ${p.s} km = ${smm} mm`)}. Ein Kilometer hat eine Million Millimeter.`, mitZeilen(a, [`s = ${p.s} km = ${smm} mm`])],
    [`a) ${eq(`N = ${smm} mm : (π · ${p.D} mm) = <b>${n0}</b>`)} Umdrehungen.`, mitZeilen(a, [`N = ${smm} mm : (π · ${p.D} mm)`, `N = ${n0}`], R1)],
    [`Kontrolle: Der Umfang ist etwa ${fmt((Math.PI * p.D) / 1000, 2)} m. Pro Kilometer gibt das rund ${fmt(1e6 / (Math.PI * p.D), 0)} Umdrehungen. Mal ${p.s} km passt das zum Resultat.`, mitZeilen(a, [`1000 m : ${fmt((Math.PI * p.D) / 1000, 2)} m ≈ ${fmt(1e6 / (Math.PI * p.D), 0)} pro km`])],
    ['b) Die Last drückt aussen, die Räder stützen innen. Darum wird die Achse oben gezogen. Eine Randstelle startet hier auf der Zugseite.', faser(0, true)],
    ['Nach einer halben Umdrehung ist sie unten auf der Druckseite.', faser(1, true)],
    [`Zug und Druck lösen sich ab: <b>Fall III, wechselnd</b>. Das passiert hier ${n0}-mal. Fall II wäre es nur, wenn die Stelle nie Druck bekäme.`, faser(2, true)],
  ]); },
  w34: (p) => { const r = p.r as (1 | 2 | 3)[], b: Bild = () => B.dreiLastfaelle(r), k = (f: 1 | 2 | 3) => feld(b, [14 + r.indexOf(f) * 210, 22, 198, 220]), A = (f: 1 | 2 | 3) => AE[r.indexOf(f)]; return E([
    ['Prüfe jede Kurve mit zwei Fragen. Schwankt sie? Geht sie unter die waagrechte Nulllinie?', strich(b, ...[0, 1, 2].map((i): [number, number, number, number] => [22 + i * 210, 110, 202 + i * 210, 110]))],
    [`a) Die Kurve bleibt oben auf gleicher Höhe. Die Kraft ruht. Belastungsfall I ist <b>${A(1)}</b>.`, k(1)],
    [`b) Die Kurve schwankt, bleibt aber über der Nulllinie. Belastungsfall II ist <b>${A(2)}</b>.`, k(2)],
    [`c) Die Kurve geht auch unter die Nulllinie. Die Richtung wechselt. Belastungsfall III ist <b>${A(3)}</b>.`, k(3)],
    ['d) Das Beispiel für Fall II ist die <b>feststehende Achse am Velo-Vorderrad</b>. Sie dreht nicht. Die Last kommt und geht, aber immer von derselben Seite.', merkmal('fest', 'dreht')],
    ['Die umlaufende Achse am Güterwagen passt nicht zu Fall II. Sie dreht unter der Last, jede Stelle kommt auf Zug und auf Druck: Fall III.', faser(2, true)],
  ]); },
  w38: (p) => { const T: [string, boolean, () => Bild][] = [
    ['Ohne Radius ist die Ecke eine Kerbe. <b>Richtig</b>, das ist eine Ursache.', true, () => reiheFluss([{ f: 'eckig', t: 'ohne Radius', spitze: true, gut: false }, { f: 'radius', t: 'mit Radius', gut: true }])],
    ['Im Detail siehst du kurze Striche auf dem Zapfen: Drehriefen. Jede Riefe ist eine kleine Kerbe. <b>Richtig</b>, das ist eine Ursache.', true, () => ring(() => B.zapfenAnriss(), 172, 88, 32, 16)],
    ['Eine Randstelle wechselt bei jeder Umdrehung zwischen Zug und Druck. Das ermüdet den Werkstoff. <b>Richtig</b>, das ist eine Ursache.', true, () => faser(2)],
    ['Ein grosser Radius lenkt die Kraftlinien sanft um. Er schützt vor dem Riss. <b>Falsch</b>, keine Ursache.', false, () => reiheFluss([{ f: 'radius', t: 'grosser Radius hilft', gut: true }])],
    ['Fein geschliffen heisst: keine Riefen, also weniger Kerben. <b>Falsch</b>, keine Ursache.', false, () => fluss('glatt', { wort: 'glatte Oberfläche: keine Kerbe' })],
    ['Ob Welle oder Achse, ist für den Riss egal. Beide werden gebogen, und beide können einreissen. <b>Falsch</b>, keine Ursache.', false, () => biegung({ zonen: true })],
  ]; return E([
    ['Der Riss beginnt genau in der Ecke zwischen dickem Teil und Zapfen. Frage bei jeder Aussage: Erhöht das dort die Spannung?', ring(() => B.zapfenAnriss(), 150, 70, 60)],
    ...(p.i as number[]).map((j, n): Paar => [`${'abcd'[n]}) ${T[j][0]}`, T[j][2]()]),
    ['e) Beseitige beide Kerben: <b>grosser Radius am Übergang und feine Oberfläche</b>.', reiheFluss([{ f: 'eckig', t: 'vorher', spitze: true, gut: false }, { f: 'radius', t: 'nachher', gut: true }])],
    ['Den Zapfen dünner drehen hilft nicht. Weniger Querschnitt gibt mehr Spannung, und die Ecke bleibt.', dazuWort(() => B.zapfenAnriss(), [540, 120, 'dünner = mehr σ', { fill: '#c2185b' }])],
    ['Für volle Punkte in der Klausur nennst du drei Ursachen: fehlender Radius, schlechte Oberfläche, wechselnde Biegung.', dauerbruch(3)],
  ]); },
};
