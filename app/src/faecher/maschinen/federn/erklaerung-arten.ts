// Bild-Erklärung Federn: Federarten, Einsatz, Werkstoff, Schichten (fe1–fe5, fe20–fe22, fe24).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l } from '../../../core/text';
import type { ChoiceAsk } from '../../../core/types';
import { fmt } from '../../../core/zahl';
import { AUFGABEN as A, FEDER, NACHBAR } from './aufgaben';
import * as B from './bilder';
import type { Art, Paket } from './bilder';
import * as H from './erklaerung-bilder';
import { res } from './erklaerung-bilder';

const ABC = 'ABCDE';
/** Text der richtigen Antwort. */
export const richtig = (T: typeof A, id: string, p: unknown, i: number) => { const a = T.find((t) => t.id === id)!.asks(p as never)[i] as ChoiceAsk; return a.opts[a.a]; };

interface Txt { sehen: string; merk: string; nb: string; ein: string; ri: string; f1: string; f2: string; wirkt: string }
/** nb = Unterschied zur ähnlichsten Feder NACHBAR[art][0]. f1, f2 = die zwei falschen Pfeilbilder wie in PFEIL (bilder.ts). */
export const TXT: Record<Art, Txt> = {
  zug: {
    sehen: 'Es ist gewickelter Draht. Schau, ob zwischen den Windungen Luft ist. Schau dann, wie der Draht links und rechts aufhört.',
    merk: 'Die Windungen liegen eng aneinander. An jedem Ende ist der Draht zu einer Öse gebogen. In eine Öse hängt man einen Haken. So kann man nur ziehen.',
    nb: 'Sie ist auch gewickelt, hat aber Luft zwischen den Windungen und flache Enden ohne Ösen. Auf flache Enden kann man nur drücken.',
    ein: 'In beiden Ösen hängt je ein Haken. Ein Haken kann nur ziehen.', ri: 'Beide Pfeile zeigen von der Feder weg. Die Windungen gehen auseinander.',
    f1: 'Hier zeigen die Pfeile zur Feder hin. Die Windungen liegen aber schon Draht auf Draht. Da gibt nichts mehr nach.', f2: 'Hier wird die Feder verdreht. Ein Haken in der Öse würde sich einfach mitdrehen.', wirkt: 'Links und rechts ist die Kraft gleich gross und entgegengesetzt. Die Feder wird länger und bleibt am Ort.',
  },
  druck: {
    sehen: 'Es ist gewickelter Draht. Schau, ob die Windungen sich berühren. Schau dann die Enden an.',
    merk: 'Zwischen den Windungen ist Luft. Diese Luft ist der Platz zum Zusammendrücken. Die Enden sind flach geschliffen, damit die Feder gerade steht.',
    nb: 'Sie ist auch gewickelt, aber ihre Windungen liegen eng und an den Enden sind Ösen. Zum Zusammendrücken fehlt ihr die Luft.',
    ein: 'Beide Enden sind flach. Sie liegen nur an einer Platte an.', ri: 'Beide Pfeile zeigen zur Feder hin. Die Luft zwischen den Windungen wird kleiner.',
    f1: 'Hier wird gezogen. An einem flachen Ende hält aber nichts. Die Platte hebt einfach ab.', f2: 'Hier drückt man quer auf die Windungen. Die Feder biegt sich durch, statt kürzer zu werden.', wirkt: 'Von links und rechts drückt gleich viel. Die Feder wird kürzer und bleibt am Ort.',
  },
  drehstab: {
    sehen: 'Hier ist nichts gewickelt. In der Mitte siehst du ein gerades Teil. Schau, was an seinen Enden sitzt.',
    merk: 'An jedem Ende des geraden Stabs sitzt ein Hebel. Bewegen sich die Hebel gegeneinander, verdreht sich der Stab. Er federt also durch Verdrehen.',
    nb: 'Auch sie wirkt mit einem Drehmoment. Bei ihr ist der Draht aber zu Windungen gewickelt und hat zwei Schenkel.',
    ein: 'An jedem Ende sitzt ein Hebel. Eine Kraft am Hebel dreht am Stab.', ri: 'Die zwei grünen Bogen drehen gegeneinander. Der Stab wird verdreht wie ein nasses Tuch beim Auswringen.',
    f1: 'Hier drehen beide Bogen gleich herum. Dann dreht der ganze Stab mit und wird nicht verdreht.', f2: 'Hier wird der Stab in der Länge gezogen. Ein dicker Stahlstab wird dabei fast nicht länger.', wirkt: 'Das Moment am einen Ende und das Gegenmoment am anderen heben sich auf. Nur dazwischen verdreht sich der Stab.',
  },
  spiral: {
    sehen: 'Hier liegt etwas aufgerollt. Schau, ob es Draht oder Band ist. Schau auch, ob die Rolle in die Tiefe geht oder flach bleibt.',
    merk: 'Ein flaches Band liegt in einer einzigen Ebene aufgerollt, wie eine Lakritzschnecke. Innen sitzt eine Achse, aussen ist das Band befestigt.',
    nb: 'Auch sie wirkt mit einem Drehmoment. Bei ihr liegen die Windungen aber hintereinander wie bei einer Spule, und zwei Schenkel stehen ab.',
    ein: 'Innen ist das Band an der Achse fest, aussen an der Wand. Bewegen kann sich nur die Achse, und zwar durch Drehen.', ri: 'Der grüne Bogen dreht die Achse. Das Band wickelt sich enger, wie beim Aufziehen einer Uhr.',
    f1: 'Hier zieht eine Kraft die Achse nach unten. Das Band wird schief, aber nicht aufgezogen.', f2: 'Hier drücken zwei Kräfte von der Seite. Das verbiegt nur die äussersten Windungen.', wirkt: 'Das Gegenmoment liefert die Wand am äusseren Ende. Ohne sie würde die ganze Feder mitdrehen.',
  },
  dreh: {
    sehen: 'Es ist gewickelter Draht. Diesmal sind die Enden wichtig. Wohin zeigen sie?',
    merk: 'Beide Drahtenden stehen als gerade Schenkel ab. Drückt man die Schenkel zusammen, wickelt sich der Draht enger. Kennst du eine Wäscheklammer? Genau so.',
    nb: 'Auch sie wird verdreht. Sie ist aber ein gerader Stab ohne Windungen, mit einem Hebel an jedem Ende.',
    ein: 'Zwei Teile liegen an den Schenkeln an, wie die Backen einer Wäscheklammer. Sie drücken quer auf die Schenkel.', ri: 'Beide Pfeile drücken quer auf die Schenkel. Mit dem Abstand zur Mitte ergibt das ein Drehmoment.',
    f1: 'Hier ziehen die Pfeile in Richtung der Schenkel. So wird der Draht gezogen, aber nicht gedreht.', f2: 'Hier wird oben und unten auf die Windungen gedrückt. Die Schenkel bleiben dabei frei.', wirkt: 'Beide Kräfte haben einen Hebelarm bis zur Mitte der Windungen. Kraft mal Hebelarm ist das Drehmoment.',
  },
  blatt: {
    sehen: 'Hier ist nichts gewickelt. Zähle, aus wie vielen Teilen die Feder besteht und wie sie liegen.',
    merk: 'Mehrere gebogene Stahlstreifen liegen aufeinander. Jeder heisst Blatt. In der Mitte sind am meisten Blätter, denn dort ist die Biegung am grössten.',
    nb: 'Auch bei ihr wirkt die Kraft in der Mitte und die Gegenkraft am Rand. Sie ist aber eine runde Scheibe, keine langen Streifen.',
    ein: 'Der Wagen hängt an den zwei Augen aussen. In der Mitte sitzt die Achse. Dazwischen biegen sich die Blätter.', ri: 'In der Mitte drückt die Achse nach oben, an beiden Enden drückt der Wagen nach unten. Die Blätter biegen sich.',
    f1: 'Hier wird an den Augen nach aussen gezogen. Die Blätter würden nur gestreckt. Die Last des Wagens wirkt aber quer.', f2: 'Hier zeigen alle drei Pfeile nach unten. Nichts hält dagegen. Die Feder würde einfach wegfliegen.', wirkt: 'Die Kraft in der Mitte ist so gross wie die zwei Kräfte aussen zusammen. Oben und unten heben sich auf.',
  },
  teller: {
    sehen: 'Du siehst einen Schnitt. Schraffiert sind nur zwei schräge Stücke. Dreh das in Gedanken um die Mittellinie.',
    merk: 'Dreht man die schrägen Schnittflächen um die Mitte, entsteht ein flacher Kegel mit Loch. Er sieht aus wie ein Teller ohne Boden.',
    nb: 'Auch sie ist eine kegelige Scheibe. Sie hat aber Schlitze von innen her, so entstehen lange Zungen. Der Teller hier ist ringsum geschlossen.',
    ein: 'Der Innenrand steht oben, der Aussenrand unten. Federn kann der Teller nur, wenn er flacher wird.', ri: 'Innen drückt es nach unten, aussen nach oben. So wird der Kegel flach.',
    f1: 'Hier drückt es von der Seite. Der Ring ist in dieser Richtung sehr steif und wird nicht flacher.', f2: 'Hier drücken beide Kräfte am Aussenrand gegeneinander. Der Rand wird geklemmt, der Kegel bleibt gleich hoch.', wirkt: 'Kraft und Gegenkraft liegen nicht auf der gleichen Linie. Darum kippt der Querschnitt, und der Teller wird flach.',
  },
  form: {
    sehen: 'Das Teil ist flach und aus einem Stück. Schau den Umriss an: Ist er geschlossen?',
    merk: 'Die Scheibe ist unten offen. Durch diese Öffnung schiebt man sie auf den Bolzen. Das Blech geht kurz auf und schnappt in die Nut. Die besondere Form macht sie zur Feder.',
    nb: 'Sie ist auch eine Scheibe, aber ringsum geschlossen und kegelig. Diese hier ist flach und offen.',
    ein: 'Die Scheibe muss über den Bolzen. Der Bolzen ist dicker als die Öffnung.', ri: 'Beide Pfeile drücken die Öffnung auseinander. Danach federt die Scheibe zurück und sitzt in der Nut.',
    f1: 'Hier drückt es von aussen. Die Öffnung wird enger. So kommt die Scheibe nie auf den Bolzen.', f2: 'Hier drückt es von oben und von unten. Die Öffnung geht dadurch nicht auf.', wirkt: 'Der Bolzen drückt links und rechts gleich stark nach aussen. Sobald er vorbei ist, federt das Blech zurück.',
  },
  membran: {
    sehen: 'Links siehst du das Teil von vorn, rechts im Schnitt. Schau links, was vom Loch her nach aussen geht.',
    merk: 'Von innen gehen Schlitze nach aussen. Zwischen den Schlitzen bleiben Zungen stehen. Drückt man innen auf die Zungen, federt der kegelige Rand.',
    nb: 'Sie ist auch eine kegelige Scheibe, hat aber keine Schlitze und keine Zungen.',
    ein: 'In der Kupplung drückt ein Lager innen auf die Zungen. Der äussere Rand liegt an der Druckplatte an.', ri: 'Im Schnitt drückt es innen von rechts und am Rand von links. Der Kegel wird flacher.',
    f1: 'Hier zieht es die Scheibe nach oben und unten auseinander. In dieser Richtung gibt sie nicht nach.', f2: 'Hier drückt es nur am Aussenrand, von links und von rechts. Die Zungen in der Mitte bleiben unbelastet.', wirkt: 'Innen und aussen wirkt gleich viel Kraft in Gegenrichtung. Die Zungen sind dabei lange Hebel.',
  },
  gummi: {
    sehen: 'Hier siehst du keinen Draht und kein Blech, das federt. Schau, was zwischen den Platten liegt.',
    merk: 'Zwischen zwei Metallplatten sitzt ein dunkler Block aus Gummi. Der Gummi selbst federt. Die Platten mit den Schrauben dienen nur zum Befestigen.',
    nb: 'Sie wird auch gedrückt, besteht aber aus vielen Stahlringen mit schrägen Flächen. Hier ist es ein einziger Block.',
    ein: 'Oben steht zum Beispiel ein Motor, unten ist das Gestell. Der Motor ist schwer.', ri: 'Beide Pfeile zeigen zum Block. Der Gummi wird niedriger und baucht aus.',
    f1: 'Hier ziehen die Pfeile vom Block weg. Die Klebestelle zwischen Gummi und Metall könnte aufreissen.', f2: 'Hier wird der Block verdreht. Das Gewicht eines Motors dreht aber nicht, es drückt.', wirkt: 'Oben drückt das Gewicht, unten drückt das Gestell gleich stark zurück.',
  },
  ring: {
    sehen: 'Du siehst einen Schnitt mit zwei Farben. Es sind also mehrere Teile. Schau, wie sie sich berühren.',
    merk: 'Aussenringe und Innenringe liegen mit schrägen Flächen ineinander. Drückt man die Säule zusammen, schieben sich die Ringe über die Schrägen.',
    nb: 'Sie wird auch längs gedrückt, ist aber ein einziger gewickelter Draht. Hier sind es einzelne geschlossene Ringe.',
    ein: 'Die Ringe sind nur ineinander gesteckt. Zwischen den Platten links und rechts werden sie gehalten.', ri: 'Beide Pfeile drücken die Säule zusammen. Die Keilflächen dehnen die Aussenringe und stauchen die Innenringe.',
    f1: 'Hier wird gezogen. Die Ringe sind nicht verbunden, sie fallen auseinander.', f2: 'Hier drückt es quer. Ein geschlossener Stahlring gibt da fast nicht nach, und die Schrägen wirken nicht.', wirkt: 'Links und rechts drückt es gleich stark. An den Schrägen reibt es dabei viel. Das bremst Stösse zusätzlich.',
  },
};

/** Gleiche Reihenfolge wie EINSATZ in aufgaben.ts: verlangt, warum richtig, [verlockende Feder, warum nicht], Schluss zum Belastungsbild. */
const EIN: [Art, string, string, Art, string, string][] = [
  ['teller', 'Verlangt sind drei Dinge: sehr viel Kraft, wenig Weg und wenig Höhe.', 'Ein flacher Kegel aus dickem Blech. Er wird nur wenig flacher, braucht dafür aber sehr viel Kraft.', 'druck', 'Für so viel Kraft bräuchte sie dicken Draht und viele Windungen. Dann wird sie zu hoch.', 'Kraft innen, Gegenkraft aussen: Der Teller wird flach. Viel mehr Weg gibt es nicht, und hier reicht das.'],
  ['blatt', 'Zwei Aufgaben auf einmal: Die Achse soll federn, und sie soll nicht nach vorne oder hinten wandern.', 'Die Blätter sind lang und in der Längsrichtung steif. Quer federn sie, längs halten sie die Achse am Ort.', 'teller', 'Sie trägt zwar viel, macht aber kaum Weg und kann eine Achse nicht führen.', 'Aussen trägt der Wagen, in der Mitte sitzt die Achse. Eine Feder verbindet alles.'],
  ['spiral', 'Die Feder soll viele Umdrehungen schlucken. Und sie muss in ein flaches Gehäuse passen.', 'Das lange Band liegt in einer Ebene. Jede Umdrehung der Achse wickelt es etwas enger.', 'drehstab', 'Er wird auch verdreht, schafft aber nur einen kleinen Winkel. Lang und gerade ist er auch noch.', 'An der Achse zieht man auf. Danach dreht die Feder die Achse langsam zurück.'],
  ['membran', 'Der Rand soll die Druckplatte anpressen. Und in der Mitte soll man drücken können, um zu lösen.', 'Der kegelige Rand ist die Feder, die Zungen sind die Hebel. Zwei Aufgaben, ein Teil.', 'blatt', 'Auch sie wird in der Mitte belastet. Sie drückt aber nur an zwei Enden und nicht ringsum auf eine runde Platte.', 'Das Ausrücklager drückt innen auf die Zungen. Der Rand gibt dann die Druckplatte frei.'],
  ['dreh', 'Zwei Backen drehen um einen gemeinsamen Punkt. Die Feder muss also drehen, nicht schieben.', 'Die Windungen sitzen im Drehpunkt. Jeder Schenkel liegt an einer Backe und drückt sie zu.', 'druck', 'Sie drückt nur geradeaus. Zwischen drehenden Backen würde sie schief stehen und herausspringen.', 'Drückst du die Klammer auf, spannst du die Schenkel. Lässt du los, drehen sie zurück.'],
  ['drehstab', 'Federt nur ein Rad ein, dreht sich dort der Hebel. Diese Verdrehung muss über die ganze Wagenbreite bis zum anderen Rad.', 'Der Stab reicht von links nach rechts und hat an jedem Ende einen Hebel. Er wird genau dann verdreht, wenn die Räder verschieden hoch stehen.', 'spiral', 'Auch sie arbeitet mit einem Drehmoment. Sie ist aber flach und reicht nicht quer durch das Auto.', 'Federn beide Räder gleich ein, dreht der Stab nur mit. Dann wirkt er nicht. So soll es sein.'],
  ['gummi', 'Hier geht es nicht um viel Weg. Zittern und Lärm sollen im Motor bleiben.', 'Gummi verformt sich und macht aus einem Teil der Schwingung Wärme. Schall leitet er auch schlecht.', 'blatt', 'Sie federt gut, ist aber aus Stahl. Stahl leitet den Lärm direkt ins Gestell.', 'Der Motor drückt von oben, das Gestell von unten. Dazwischen ist kein Metall durchgehend.'],
  ['form', 'Es wird keine grosse Bewegung gefedert. Das Rad soll nur nicht seitlich vom Bolzen rutschen.', 'Sie wird quer aufgeschoben, geht kurz auf und schnappt in die Nut. Dort sperrt sie den Weg.', 'druck', 'Sie würde das Rad wegdrücken, statt es festzuhalten. In eine Nut passt sie auch nicht.', 'Beim Einbau drückt der Bolzen die Scheibe auf. Ihre eigene Spannung hält sie danach in der Nut.'],
];

/** Vier Aufgaben der Federn: Name, Prüffrage, Bild, Satz zum Bild. */
const ROLLE: [string, string, Bild, string][] = [
  ['Arbeitsspeicher', 'Spannt man jetzt und braucht es später?', () => B.federbild('spiral', true), 'spannen → später abgeben'],
  ['Stoss- und Schwingungsdämpfer', 'Kommt ein Stoss oder ein Zittern?', () => B.federbein(), 'Stoss → weicher weiter'],
  ['Rückführelement', 'Muss ein Teil von selbst zurück?', () => B.ventil(), 'Feder drückt wieder zu'],
  ['Kraftmesser', 'Liest man die Dehnung ab?', () => B.zugMessung({ F: 1, ds: 10 }), 'mehr Kraft → mehr Weg'],
];
export const rolleBild = (r: number, gummi = false) => mitZeilen(gummi ? () => B.federbild('gummi', true) : ROLLE[r][2], [`${ROLLE[r][0]}: ${ROLLE[r][3]}`].map((t) => (r === 1 ? `Dämpfer: ${ROLLE[r][3]}` : t)));
export const rollenTafel = (gelb: number[] = []) => H.tafel('Vier Fragen, vier Aufgaben', ROLLE.map(([n, q]) => [n.replace('Stoss- und Schwingungsdämpfer', 'Dämpfer'), q]), { gelb });
export const ROLLEN = ROLLE.map((r) => r[0]);
/** Gleiche Reihenfolge wie BEISPIEL in aufgaben.ts. */
const BSP: string[][] = [
  ['Du ziehst die Uhr am Abend auf. Die Feder dreht die Zeiger noch am nächsten Tag.', 'Beim Spannen steckst du Arbeit in den Bogen. Erst beim Auslösen fliegt der Pfeil.', 'Du ziehst das Auto zurück und spannst eine Feder. Nach dem Loslassen fährt es allein.'],
  ['Zwei Wagen stossen zusammen. Der Puffer gibt nach, und der Stoss wird weich.', 'Das Rad fährt in ein Loch. Das Federbein schluckt den Schlag, bevor er beim Fahrer ankommt.', 'Die Presse schlägt bei jedem Hub. Der Gummi hält das Zittern vom Boden fern.'],
  ['Der Nocken drückt das Ventil auf. Zurück kommt es nur, weil die Feder es wieder schliesst.', 'Du nimmst den Fuss weg. Die Feder holt das Pedal wieder herauf.', 'Du lässt den Taster los. Er springt von selbst wieder heraus.'],
  ['Das Gewicht dehnt die Feder. Am Zeiger liest du ab, wie schwer es ist.', 'Du ziehst, und die Feder wird länger. Die Skala zeigt die Kraft in Newton.', 'Der Schlüssel biegt sich ein wenig. Der Zeiger zeigt, wie stark du drehst.'],
];

const STOFF: [string, string, [string, string][]][] = [
  ['Nichts Besonderes verlangt, also zählt nur viel Kraft bei jedem Schlagloch. Dafür ist vergüteter Federstahl gemacht. Baustahl würde sich bleibend verbiegen.', 'Normale Umgebung', [['51CrV4', 'sehr elastisch und fest'], ['CuSn6', 'weniger fest, teurer'], ['S235JR', 'verbiegt sich bleibend']]],
  ['Entscheidend ist das Wort «Strom». Kupfer leitet gut, und mit Zinn wird es auch federhart. Stahl federt zwar besser, leitet aber viel schlechter.', 'Feder leitet Strom', [['CuSn6', 'leitet gut und federt'], ['51CrV4', 'leitet schlecht und rostet'], ['Gummi', 'leitet gar nicht']]],
  ['Wasser und Säure greifen Stahl an. Jede Rostnarbe ist eine kleine Kerbe. Dort beginnt der Bruch. Darum muss der Stahl selbst beständig sein.', 'Wasser und Säure', [['korrosionsbeständig', 'kein Rost, keine Kerben'], ['38Si7, blank', 'rostet und bricht'], ['S235JR', 'rostet, kaum elastisch']]],
  ['Hitze macht normalen Stahl weich. Die Feder würde immer kürzer, man sagt: Sie setzt sich. Warmfester Stahl behält seine Festigkeit.', 'Heisses Abgasteil', [['warmfester Stahl', 'bleibt auch heiss fest'], ['38Si7', 'wird weich, setzt sich'], ['Gummi', 'wird hart und spröde']]],
];

/** Fünf Pakete wie PAKETE: Zählen, Endpunkt, Funktion, verlockende falsche Linie [Paket, Grund]. */
const PAK: [string, string, string, number, string][] = [
  ['Links liegt nur ein Teller. Es gibt nichts zu stapeln.', 'Ein Teller ist bei Weg 1 und Kraft 1 flach. Die Linie endet also beim Punkt (1 | 1).', 'Es ist ja nur ein Teller. Es kommt weder Weg noch Kraft dazu.', 1, 'Diese Linie hat auch die Kraft 1. Sie geht aber bis Weg 4. Dafür bräuchte es vier Teller gegeneinander.'],
  ['Du siehst vier Schichten. Sie liegen immer gegeneinander, wie ( ) ( ). In jeder Schicht ist ein Teller.', 'Jede Schicht macht Weg 1. Zusammen ist das Weg 4. Die Kraft geht durch alle hindurch und bleibt 1. Endpunkt (4 | 1).', 'Vier Wege hintereinander zählen zusammen. Kein Teller hilft einem anderen beim Tragen.', 2, 'Diese Linie ist steil und endet bei Kraft 3. So verhalten sich Teller, die ineinander liegen.'],
  ['Alle drei Teller liegen gleich herum ineinander. Das ist eine einzige Schicht mit drei Tellern.', 'Alle drei werden gleichzeitig flach. Der Weg bleibt 1. Jeder Teller braucht Kraft 1, zusammen 3. Endpunkt (1 | 3).', 'Drei Teller tragen nebeneinander. Mehr Weg entsteht dabei nicht.', 1, 'Diese Linie ist flach und geht bis Weg 4. So verhalten sich Teller, die gegeneinander liegen.'],
  ['Die oberste Schicht hat einen Teller, die zwei anderen haben je zwei. Die Schichten sind also verschieden stark.', 'Bei Kraft 1 ist der einzelne Teller flach: Weg 1. Die Doppelschichten sind erst halb gedrückt: je 0,5. Zusammen Weg 2. Danach federn nur noch die zwei. Ende bei (3 | 2).', 'Zuerst geben alle drei Schichten nach. Ist die schwache flach, bleiben nur die starken. Dort knickt die Linie.', 4, 'Diese Linie hat keinen Knick. Dort sind alle Schichten gleich stark und werden gleichzeitig flach.'],
];

/** Ziele wie ZIELE in aufgaben.ts. */
const ZIELE: Paket[] = [[3, 3], [2, 2, 2], [2, 2], [3, 3, 3]];

type Aus = [string, Bild];
const kombi = (a: 'reihe' | 'parallel'): Bild => () => B.kombi(a, ['parallel', 'mittel', 'reihe'], true);
/** Gleiche Reihenfolge wie AUSSAGEN in aufgaben.ts. */
const AUSSAGE: Aus[] = [
  ['Beide Linien sind gleich steil. Steil heisst hart. Also sind beide Federn gleich hart. Linie B beginnt nur weiter oben.', () => B.vorspannung()],
  ['Elastisch heisst: Nach dem Entlasten geht alles zurück. Nur im gelben Anfang der Kurve ist das so. Darüber bleibt die Feder verbogen.', H.stoffKurve(() => B.werkstoffe([0, 1, 2]), 0, true)],
  ['Zwei Namen, eine Rechnung: Kraft durch Weg. Beides hat die Einheit N/mm. Im Tabellenbuch steht R.', H.tafel('Ein Wert, zwei Namen', [['Federrate', 'R = F : s in N/mm'], ['Federkonstante', 'c = F : s in N/mm']])],
  ['Eine ganze Feder ist wie zwei Hälften hintereinander. Eine Hälfte allein gibt nur halb so weit nach. Gleiche Kraft, halber Weg: doppelt so hart.', () => B.schaltung('reihe', ['ganze Feder:', '1 + 2', 'halbe Feder:', 'nur 1 oder nur 2'])],
  ['Bei gleicher Kraft geben beide nach. Die Wege zählen zusammen. Linie 3 ist die flachste, also ist das Paar <b>weicher</b>.', kombi('reihe')],
  ['Zuerst gibt der Block leicht nach. Je stärker er gedrückt ist, desto schwerer geht es. Die Kurve wird immer steiler. Eine Gerade ist das nicht.', () => B.kennArten('gummi', ['linear', 'progressiv', 'degressiv'], 'progressiv')],
  ['In Zustand d liegt Draht auf Draht. Der nächste Stoss trifft auf hartes Metall. Darum hört man vorher auf, bei L_n in Zustand c.', H.spalte(() => B.laengen(), 3)],
  ['Drehst du nur an einem Ende, dreht der Stab mit. Erst ein zweites Moment in Gegenrichtung verdreht ihn.', () => B.federbild('drehstab', true)],
  ['Gleichsinnig heisst ineinander. Alle Teller machen den gleichen Weg und tragen zusammen. Das gibt mehr <b>Kraft</b>, nicht mehr Weg.', H.schichten([3])],
  ['Beim Spannen steckst du Arbeit hinein. Beim Entlasten kommt sie zurück, bis auf etwas Reibung. So läuft eine Uhr.', () => B.federbild('spiral', true)],
];
/** Aussagen einer richtig/falsch-Aufgabe als Schritte. */
export const urteile = (as: ChoiceAsk[], idx: number[], liste: Aus[], start: Aus) => E([start, ...idx.map((k, n): Aus => [`${'abcd'[n]}) «${as[n].k.slice(3)}» ${liste[k][0]} → <b>${as[n].a === 0 ? 'Richtig' : 'Falsch'}</b>`, liste[k][1]])]);

export const ARTEN: SchrittMap = {
  fe1: ({ a }: { a: Art }) => {
    const t = TXT[a], n = NACHBAR[a][0];
    return E([
      [t.sehen, () => B.federbild(a)],
      [t.merk, H.merk(a)],
      [`So wird sie belastet: ${FEDER[a][2]} Das passt zu ihrer Form.`, () => B.federbild(a, true)],
      [`Leicht zu verwechseln ist die <b>${FEDER[n][0]}</b>. ${t.nb}`, H.merk(n)],
      [`Also ist es die <b>${FEDER[a][0]}</b>.`, mitZeilen(H.merk(a), [H.kurz(a)], { resultat: true })],
    ]);
  },
  fe2: ({ a, r }: { a: Art; r: number[] }) => {
    const t = TXT[a], b: Bild = () => B.belastung(a, r), x = (i: number) => r.indexOf(i), bild = (i: number) => H.zelle(b, x(i), true);
    return E([
      [`Überlege, wie die Feder eingebaut ist. ${t.ein}`, () => B.federbild(a)],
      [`Vergleiche jetzt die Pfeile. Richtig ist <b>Bild ${ABC[x(0)]}</b>. ${t.ri}`, bild(0)],
      [`Bild ${ABC[x(1)]} ist falsch. ${t.f1}`, bild(1)],
      [`Bild ${ABC[x(2)]} ist auch falsch. ${t.f2}`, bild(2)],
      [`Prüfe das Gleichgewicht: ${t.wirkt}`, () => B.federbild(a, true)],
    ]);
  },
  fe3: ({ i, r }: { i: number; r: number[] }) => {
    const [a, will, warum, n, nicht, ende] = EIN[i], alle = richtigeArten(i), t = r.map((x) => alle[x]), b: Bild = () => B.tafel(t);
    return E([
      [`Streiche an, was die Feder können muss. ${will}`, b],
      ['Benenne nun jede Feder im Bild. Erst dann kannst du vergleichen.', H.namen(t)],
      [`Am besten passt <b>Feder ${ABC[t.indexOf(a)]}</b>, die ${FEDER[a][0]}. ${warum}`, H.zelle(b, t.indexOf(a))],
      [`Warum nicht Feder ${ABC[t.indexOf(n)]}, die ${FEDER[n][0]}? ${nicht}`, H.zelle(b, t.indexOf(n))],
      [`Stell dir den Einbau vor. ${ende}`, () => B.federbild(a, true)],
    ]);
  },
  fe4: (p: { a: number; b: number; i: number; j: number }) => {
    const x = [0, 1, 2, 3].find((k) => k !== p.b && k !== p.a)!, fa = A.find((t) => t.id === 'fe4')!.asks(p as never) as ChoiceAsk[], falsch = fa[1].opts.find((_, k) => fa[1].why?.[k]?.includes(ROLLEN[x]))!;
    return E([
      ['Stell dir jedes Mal vor, die Feder fehlt. Was geht dann nicht mehr? Diese vier Fragen helfen dir.', rollenTafel()],
      [`a) «${fa[0].k.slice(3)}»: ${BSP[p.a][p.i]} Die gelbe Frage passt.`, rollenTafel([p.a])],
      [`Die Feder ist hier <b>${ROLLEN[p.a]}</b>. Im Bild siehst du das gleiche Prinzip.`, rolleBild(p.a, p.a === 1 && p.i === 2)],
      [`b) Jetzt umgekehrt. Gesucht ist ein Beispiel für: ${ROLLEN[p.b]}. Frage: ${ROLLE[p.b][1]}`, rollenTafel([p.b])],
      [`Das ist beim Beispiel «<b>${fa[1].opts[fa[1].a]}</b>» so. ${BSP[p.b][p.j]}`, rolleBild(p.b, p.b === 1 && p.j === 2)],
      [`«${falsch}» passt nicht. ${BSP[x][p.j]} Dort ist die Feder ${ROLLEN[x]}.`, rolleBild(x, x === 1 && p.j === 2)],
    ]);
  },
  fe5: (p: { r: number[]; i: number }) => {
    const b: Bild = () => B.werkstoffe(p.r), K = (w: number) => ABC[p.r.indexOf(w)], q = A.find((t) => t.id === 'fe5')!.asks(p as never)[2] as ChoiceAsk;
    return E([
      ['Nach oben steht die Spannung, nach rechts die Dehnung. Achte auf den geraden Anfang jeder Kurve. Nur dort geht die Probe nach dem Entlasten ganz zurück.', b],
      [`a) Suche den höchsten geraden Anfang. Den hat <b>Kurve ${K(0)}</b>. Dieser Stahl hält am meisten Spannung aus und bleibt trotzdem elastisch.`, H.stoffKurve(b, 0, true)],
      [`Kurve ${K(1)} reicht zwar weit nach rechts. Das ist aber bleibende Dehnung. Der gerade Teil ist kurz. So eine Feder bliebe nach dem ersten Mal verbogen.`, H.stoffKurve(b, 1)],
      [`Kurve ${K(2)} hört nach wenig Dehnung auf. Das Kreuz heisst Bruch. Dieser Werkstoff ist spröde und kann nicht federn.`, H.stoffKurve(b, 2)],
      [`b) Die Feder muss immer zurückgehen und das millionenfach aushalten. Also: <b>${richtig(A, 'fe5', p, 1)}</b>. «Hohe Bruchdehnung» klingt gut, meint aber bleibendes Verformen.`, H.tafel('Was braucht eine Feder?', [['elastisch bleiben', 'hohe Elastizitätsgrenze', true], ['oft federn', 'hohe Dauerfestigkeit', true], ['stark dehnen', 'bleibt dann verbogen', false]], { gelb: [0, 1] })],
      [`c) ${STOFF[p.i][0]} → <b>${q.opts[q.a]}</b>`, H.tafel(STOFF[p.i][1], STOFF[p.i][2].map(([s, t], k) => [s, t, k === 0]), { gelb: [0], b: 240 })],
    ]);
  },
  fe20: (p: { i: number; n: string[] }) => {
    const [zahl, ende, funk, x, grund] = PAK[p.i], b: Bild = () => B.tellerDiagramm(p.n, p.i), P = B.PAKETE;
    return E([
      p.i === 0 ? ['Jede Linie hat einen Endpunkt. Dort ist das Paket ganz flach. Lies bei jeder Linie zwei Zahlen ab: den Weg und die Kraft.', b] : ['Der Massstab ist ein einzelner Teller. Seine Linie ist gelb. Bei Weg 1 und Kraft 1 ist er flach. Jedes Paket baust du aus solchen Tellern.', H.paketGelb(b, [1])],
      [`Zähle beim Paket links. ${zahl}`, H.schichten(P[p.i])],
      [`Jetzt der Endpunkt, zuerst Weg, dann Kraft. ${ende}`, () => B.tellerDiagramm(p.n, p.i, true)],
      [`a) Diese Linie heisst im Diagramm <b>Kennlinie ${p.n[p.i]}</b>.`, H.paketGelb(b, P[p.i])],
      [`Achtung bei Kennlinie ${p.n[x]}. ${grund}`, H.paketGelb(b, P[x])],
      [`b) In Worten: <b>${richtig(A, 'fe20', p, 1)}</b>. ${funk}`, mitZeilen(() => B.tellerDiagramm(p.n, p.i, true), ['gegeneinander → Weg', 'ineinander → Kraft'])],
    ]);
  },
  fe21: (p: { z: number; r: number[] }) => {
    const z = ZIELE[p.z], i = z.length, n = z[0], b: Bild = () => B.paketWahl(z, p.r.map((k) => ZIELE[k])), pos = p.r.indexOf(p.z), feldB = (k: number) => H.feld(b, [8 + k * 158, 350, 148, 218]);
    const x = p.z === 1 ? 0 : p.z === 0 ? 1 : p.z === 2 ? 1 : 0, y = ZIELE[x];
    return E([
      [gegGes('violette Kennlinie, ein Teller ist bei Weg 1 und Kraft 1 flach', 'Paket mit dieser Kennlinie, Anzahl Teller'), b],
      [`Lies den Endpunkt der violetten Linie ab: Weg ${i}, Kraft ${n}. Mehr brauchst du nicht.`, H.ring(b, 150 + 90 * i, 265 - 66 * n, 16)],
      [`Zuerst die Kraft. Mehr als Kraft 1 gibt es nur, wenn Teller <b>ineinander</b> liegen. Für Kraft ${n} braucht jede Schicht ${n} Teller.`, H.schichten([n])],
      [`Jetzt der Weg. Eine Schicht macht Weg 1, egal wie viele Teller sie hat. Für Weg ${i} braucht es ${i} Schichten <b>gegeneinander</b>.`, H.schichten(z)],
      [`a) Suche das Paket mit ${i} Schichten zu je ${n} Tellern. Das ist <b>Paket ${ABC[pos]}</b>.`, feldB(pos)],
      [`b) ${eq(`N = i · n = ${i} · ${n} = ${i * n}`)}. Es sind ${i * n} Teller. Zähle sie im Bild nach.`, res(H.schichten(z), `N = ${i} · ${n} = ${i * n} Teller`)],
      [`Kontrolle mit Paket ${ABC[p.r.indexOf(x)]}: Es hat ${y.length} Schichten zu je ${y[0]} Tellern. Es endet bei Weg ${y.length} und Kraft ${y[0]}${y.length * y[0] === i * n ? `. Gleich viele Teller, aber anders gestapelt` : ''}. Die violette Linie endet woanders.`, feldB(p.r.indexOf(x))],
    ]);
  },
  fe22: (p: { i: number; s: number; F: number }) => {
    const S = fmt(p.i * p.s, 2), c = p.F / p.s, k = p.F / (p.i * p.s), reihe: Bild = () => B.tellerReihe(4);
    return E([
      [gegGes(`${f(`F = ${p.F} N`)} für ${l(`s = ${fmt(p.s)} mm`)}, ${p.i} Teller`, 'Massnahme, Weg und Kraft des Pakets'), () => B.einTeller()],
      ['Du willst mehr Weg, aber gleich viel Kraft. Die Teller sollen sich also nicht beim Tragen helfen. Jeder soll einzeln nachgeben.', H.schichten([1])],
      [`a) Darum: <b>${richtig(A, 'fe22', p, 0)}</b>. Sie stehen gegeneinander wie ( ) ( ). Die gleiche Kraft geht durch alle, und jeder gibt seinen Weg dazu.`, reihe],
      ['«Gleichsinnig» wäre falsch. Dann liegen die Teller ineinander und werden gemeinsam flach. Das gibt mehr Kraft, aber keinen Millimeter mehr Weg.', H.schichten([3])],
      [`b) Es sind ${p.i} gleiche Wege: ${eq(`${l('s_ges')} = i · ${l('s')} = ${p.i} · ${fmt(p.s)} mm = ${l(`${S} mm`)}`)}`, res(() => B.auslegung(1, p.i), `s_ges = ${p.i} · ${fmt(p.s)} mm = ${S} mm`)],
      [`c) Schneide in Gedanken zwischen zwei Tellern durch. Überall wirkt die gleiche Kraft: ${eq(`${f('F_ges')} = ${f('F')} = ${f(`${p.F} N`)}`)}`, res(hebe(reihe, 'F'), `F_ges = F = ${p.F} N`)],
      [`Kontrolle: Ein Teller hat ${eq(`${p.F} N : ${fmt(p.s)} mm = ${fmt(c, 0)} N/mm`)}. Das Paket hat ${eq(`${p.F} N : ${S} mm = ${fmt(k, 0)} N/mm`)}. Das Paket ist ${p.i}-mal weicher. Das passt zu ${p.i} Tellern hintereinander.`, H.balken('Federrate', ['1 Teller', c, `${fmt(c, 0)} N/mm`], [`${p.i} Teller`, k, `${fmt(k, 0)} N/mm`])],
    ]);
  },
  fe24: (p: { x: number[] }) => urteile(A.find((t) => t.id === 'fe24')!.asks(p as never) as ChoiceAsk[], p.x, AUSSAGE, ['Viele Sätze vermischen Kraft, Weg, Federrate und Arbeit. Frage zuerst: Um welche Grösse geht es? Und wo sehe ich sie im Diagramm?', H.tafel('Wo steht was im Diagramm?', [['Kraft F', 'Höhe der Linie'], ['Weg s', 'Strecke nach rechts'], ['Federrate R', 'Steigung der Linie'], ['Federarbeit W', 'Fläche unter der Linie']])]),
};
/** Vier Federn der Situation i wie EINSATZ in aufgaben.ts (richtige zuerst). */
function richtigeArten(i: number): Art[] {
  return ([['teller', 'druck', 'zug', 'spiral'], ['blatt', 'spiral', 'teller', 'zug'], ['spiral', 'druck', 'blatt', 'drehstab'], ['membran', 'zug', 'dreh', 'blatt'], ['dreh', 'druck', 'teller', 'ring'], ['drehstab', 'spiral', 'zug', 'ring'], ['gummi', 'blatt', 'zug', 'drehstab'], ['form', 'druck', 'spiral', 'drehstab']] as Art[][])[i];
}
