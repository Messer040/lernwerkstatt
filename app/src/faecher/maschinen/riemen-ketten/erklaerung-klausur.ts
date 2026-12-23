// Bild-Erklärung Probeklausur Riemen und Ketten (rkk1–rkk10).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import type { ChoiceAsk } from '../../../core/types';
import * as B from './bilder';
import type { TriebO } from './bilder';
import * as H from './erklaerung-bilder';
import { KLAUSUR as K } from './klausur';

const res = (b: Bild, ...z: string[]) => mitZeilen(b, z, { resultat: true });
const G = H.kettenLage(), GS = H.kettenLage('oben');
const R: TriebO = { t1: 'treibend', t2: 'getrieben', h: 320 }, rb: Bild = () => B.trieb(R), re: Bild = () => B.reibung(), kb: Bild = () => B.kettentrieb({ t1: 'treibend' });
const rolle = (z: 'oben' | 'unten'): Bild => { const o: TriebO = { ...R, rolle: z }, q = H.lage(o).q; return H.ring(H.lauf(() => B.trieb(o), o), q.x, q.y, 34); };
type Aus = [string, Bild];

/** Gleiche Reihenfolge wie RIEMEN in klausur.ts. Treibende Scheibe links, Uhrzeigersinn: Zugtrum unten. */
const RIEMEN: Aus[] = [
  ['Unten im Zugtrum ist der Riemen stärker gedehnt als oben. Beim Lauf über die Scheibe zieht er sich etwas zusammen und gleitet dabei ein wenig. Mehr als 2 bis 3 % sind es nicht.', H.trum(H.lauf(rb, R), R, 'unten')],
  ['Schlupf ist immer ein Verlust. Die getriebene Scheibe kann nie mehr bekommen, als der Riemen bringt. Sie dreht etwas <b>langsamer</b>.', H.balken('Getriebene Scheibe', ['berechnet', 100, '100 %'], ['wirklich', 97.5, '97 bis 98 %'])],
  ['Hier läuft der Riemen oben von der treibenden Scheibe weg. Dort ist er lose. Eine kleine Kraft an der Rolle genügt, um ihn straff zu halten.', rolle('oben')],
  ['Unten zieht die treibende Scheibe. Die Rolle müsste dort gegen die ganze Zugkraft drücken. Sie gehört nach oben ins <b>Leertrum</b>.', rolle('unten')],
  ['Beide Trume ziehen die Wellen zueinander. Mehr Spannung heisst grösseres F_W. Das müssen die Lager tragen.', hebe(() => B.trieb({ welle: 'F_W', pfeil: false, h: 280 }), 'F_W')],
  ['Der Riemen läuft immer zum grössten Durchmesser. Bei einer gewölbten Scheibe liegt der in der Mitte. Dorthin wandert er von selbst zurück.', H.feld(() => B.keilkraft({ FN: false }), [66, 60, 148, 40])],
  ['Der Keil soll klemmen. Dafür müssen die gelben Flanken tragen. Unten bleibt Luft. Läge er am <b>Grund</b> auf, wäre die Keilwirkung weg.', H.flanken(() => B.keilkraft({ flach: false, FN: false }), 320)],
  ['An jeder Scheibe wird der Riemen gebogen und danach wieder gestreckt. Wie ein Draht, den du hin und her biegst, wird er dabei warm. Diese Wärme ist verlorene Energie.', H.auflage(rb, R, 1, 2)],
  ['Der Rundriemen ist glatt wie eine Schnur. Ohne Zähne bleibt nur die Reibung. Er ist also <b>kraftschlüssig</b>.', H.profilSeite('rund')],
];
/** Gleiche Reihenfolge wie KETTE in klausur.ts. */
const KETTE: Aus[] = [
  ['Jeder Zahn sitzt in einem Glied. Nichts rutscht, und die Rollen rollen ab. So gehen nur etwa 2 % verloren.', H.eingriff(H.eingriff(kb, G, 0), G, 1)],
  ['Dehnungsschlupf braucht ein elastisches Band, das nur aufliegt. Die Kette ist aus Stahl und hängt in den Zähnen. Sie hat <b>keinen</b> Schlupf.', H.eingriff(kb, G, 0)],
  ['Die Kette läuft hier über drei Räder. Es dürfen noch mehr sein. Der Abstand ist frei, denn man setzt einfach mehr Glieder ein.', H.eingriff(H.eingriff(H.eingriff(() => B.kettentrieb({ spanner: 'oben' }), GS, 0), GS, 1), GS, 2)],
  ['Eine lose Kette schlägt bei jedem Eingriff auf den Zahn. Das hörst du. Der Kettenspanner im losen Trum verhindert es.', H.ring(() => B.kettentrieb({ spanner: 'oben' }), GS.R[1].x, GS.R[1].y, 48)],
  ['Ketten haben meist eine gerade Gliederzahl. Mit einem ungeraden Rad trifft jeder Zahn jedes Mal andere Rollen. So nützen sich alle gleich ab.', H.tafel('Kette mit 96 Gliedern', [['24 Zähne', 'jeder Zahn trifft nur 4 Rollen'], ['25 Zähne', 'jeder Zahn trifft alle 96 Rollen']], { gelb: [1] })],
  ['Zwei Stränge sitzen auf gemeinsamen Bolzen. Jeder trägt etwa die Hälfte. So bleibt die Teilung klein und die Kraft wird trotzdem gross.', H.zweifach],
  ['Zum Dämpfen muss etwas nachgeben. Stahl gibt kaum nach. Der <b>Riemen</b> aus Gummi dämpft besser. Es ist genau umgekehrt.', H.vergleich(2)],
  ['Bei jedem Knick dreht sich der Bolzen in der Büchse. Stahl reibt auf Stahl. Ohne Öl frisst sich das Gelenk fest. Sie <b>braucht</b> Schmierung.', H.gelenk(3)],
  ['Die Rolle ist der äusserste Ring und dreht sich lose. Am Zahn rollt sie, statt zu schleifen. Darum wenig Reibung und ruhiger Lauf.', H.gelenk(5)],
];
const liste = (p: { i: number[] }, A: Aus[], id: string, start: Aus) => {
  const as = K.find((t) => t.id === id)!.asks(p) as ChoiceAsk[];
  return E([start, ...p.i.map((k, n): Aus => [`${'abcd'[n]}) «${as[n].k.slice(3)}» ${A[k][0]} → <b>${as[n].a === 0 ? 'Richtig' : 'Falsch'}</b>`, A[k][1]])]);
};
const TEIL: [string, string, string][] = [['Aussenlasche', 'Vergütungsstahl', 'Es liegt im Schnitt ganz aussen und verbindet zwei Bolzen.'], ['Innenlasche', 'Vergütungsstahl', 'Es liegt im Schnitt innen neben der Rolle und verbindet zwei Büchsen.'], ['Kettenbolzen', 'legierter Einsatzstahl', 'Es geht quer durch alles hindurch und ist die Achse im Gelenk.']];

export const KLAUSUR: SchrittMap = {
  rkk1: () => {
    const o: TriebO = { beide: true, t1: 'Motor', t2: 'Maschine', h: 320 }, b: Bild = () => B.trieb(o);
    return E([
      ['Stell dir ein Gummiband zwischen zwei Rollen vor. Gummi ist weich und leise. Aber er rutscht, muss gespannt sein und wird alt.', b],
      ['a) Zwischen den Wellen liegt nur ein Band. Darum: <b>einfach, leiser Lauf, elastisch, grosse Achsabstände</b>.', H.trum(H.trum(b, o, 'oben'), o, 'unten')],
      ['Aufpassen bei der ähnlichen Antwort: «Genaue Übersetzung» schafft nur der Zahnriemen. «Hohe Temperaturen» schaden jedem Riemen.', H.tafel('Was der Riemen kann', [['Stösse', 'mildert er', true], ['Abstand', 'darf gross sein', true], ['genaue Übersetzung', 'nur mit Zähnen', false], ['Hitze', 'schadet ihm', false]], { gelb: [2, 3], b: 230 })],
      ['b) Er haftet nur, wenn er gespannt ist. Das zieht an den Wellen. Also: <b>Schlupf, Lagerbelastung durch Vorspannung, Alterung</b>. Schmieren wäre falsch, Öl macht ihn rutschig.', hebe(() => B.trieb({ ...o, beide: false, pfeil: false, welle: 'F_W' }), 'F_W')],
      ['c) Frage bei jedem Riemen nur: Hat er Zähne? Der Keilriemen klemmt an den Flanken, aber auch das ist Reibung. Zähne hat er keine.', H.flanken(() => B.keilkraft({ flach: false }), 320)],
      ['Also: <b>Flach-, Rund-, Keilriemen: Kraftschluss. Zahnriemen: Formschluss.</b> Nur hier greift Zahn in Lücke.', H.eingriff(H.eingriff(() => B.zahnriemen(), H.zahnLage(), 0), H.zahnLage(), 1)],
    ]);
  },

  rkk2: (p: { i: number[] }) => liste(p, RIEMEN, 'rkk2', ['Suche in jedem Satz das eine Wort, das alles entscheidet, zum Beispiel «schneller» oder «Zugtrum». Merke dir dazu: Links ist die treibende Scheibe. Unten wird der Riemen gezogen.', H.lauf(rb, R)]),
  rkk8: (p: { i: number[] }) => liste(p, KETTE, 'rkk8', ['Denk bei jedem Satz an die Velokette: Stahl, Zähne, Öl. Passt der Satz dazu?', kb]),

  rkk3: () => {
    const kurz: TriebO = { x1: 220, x2: 400, h: 300 }, lang: TriebO = { x1: 150, x2: 460, h: 300 }, mit: TriebO = { ...lang, rolle: 'oben' }, A = (o: TriebO): Bild => H.auflage(() => B.trieb({ ...o, a1: 'α_1', pfeil: false }), o, 1), gr = (o: TriebO) => `${fmt(H.alpha(o, 1), 0)}°`;
    return E([
      [`Die Reibungskraft hat zwei Zutaten: ${eq(`${f('F_R')} = μ · ${f('F_N')}`)}. Frage a) meint die erste, Frage b) die zweite.`, hebe(re, 'F_R', 'F_N')],
      ['a) μ sagt, wie gut zwei Oberflächen haften. Es zählt nur, was sich berührt: <b>Werkstoffpaarung, Oberfläche, Schmutz und Öl</b>. Die Vorspannung gehört zur zweiten Zutat.', H.beruehrung(re)],
      [`b) ${f('F_N')} drückt den Riemen an. Mehr Zug am Riemen drückt stärker. Also hängt sie ab <b>von der Vorspannkraft</b> …`, H.druck(re, 46)],
      ['… <b>und von der Form des Riemens</b>. Ein Keil macht aus der gleichen Kraft F zwei grosse Kräfte an den Flanken. Der Werkstoff der Scheibe ändert dagegen nur μ.', H.keilPlan()],
      [`c) Der Winkel wird gross, wenn die Trume flach laufen. Nah beieinander sind es hier ${l(gr(kurz))} …`, A(kurz)],
      [`… mit grossem Achsabstand ${l(gr(lang))}. Ähnlich grosse Scheiben helfen gleich. Ein breiter Riemen ändert am Winkel nichts.`, A(lang)],
      [`Eine Rolle von aussen drückt das Trum um die kleine Scheibe: ${l(gr(mit))}. Zusammen: <b>grosser Achsabstand, Spannrolle von aussen, kleine Übersetzung</b>.`, A(mit)],
    ]);
  },

  rkk4: (p: { T: 1 | 2; cw: boolean; F1: number; F2: number }) => {
    const oben = (p.T === 2) === p.cw, z = oben ? 'oben' : 'unten', lz = oben ? 'unten' : 'oben', o: TriebO = { treiber: p.T, cw: p.cw, oben: 'A', unten: 'B', [p.T === 1 ? 't1' : 't2']: 'treibend', h: 330 }, b: Bild = () => B.trieb(o), Fu = p.F1 - p.F2, L2 = Math.max(60, (300 * p.F2) / p.F1);
    const zz = { F1: `F_1 = ${fmt(p.F1)} N`, F2: `F_2 = ${fmt(p.F2)} N`, L1: 300, L2, oben };
    return E([
      [gegGes(`${f(`F_1 = ${fmt(p.F1)} N`)}, ${f(`F_2 = ${fmt(p.F2)} N`)}, Drehsinn im Bild`, `Zugtrum, ${f('F_u')}, Grund für ${f('F_2')}`), b],
      [`Suche die treibende Scheibe. Folge ihrem Pfeil. ${oben ? 'Oben' : 'Unten'} läuft der Riemen zu ihr hin, ${lz} von ihr weg.`, H.lauf(b, o)],
      [`a) Ein Riemen kann nur ziehen. Gezogen wird er dort, wo er zur treibenden Scheibe hinläuft. Zugtrum ist <b>${oben ? 'A (oben)' : 'B (unten)'}</b>.`, H.trum(b, o, z)],
      [`b) Betrachte die linke Scheibe allein. Beide Trume ziehen nach rechts. ${f('F_1')} dreht sie in die eine Richtung, ${f('F_2')} in die andere. Zum Drehen bleibt nur der Unterschied.`, H.zweiZuege({ ...zz, dreh: true })],
      [`${eq(`${f('F_u')} = ${f('F_1')} − ${f('F_2')} = ${fmt(p.F1)} N − ${fmt(p.F2)} N = ${f(`${fmt(Fu)} N`)}`)}. Zusammenzählen würdest du nur für die Last auf der Welle.`, res(H.zweiZuege({ ...zz, dreh: true }), `F_u = ${fmt(p.F1)} N − ${fmt(p.F2)} N = ${fmt(Fu)} N`)],
      [`Kontrolle: Leertrum plus Umfangskraft muss das Zugtrum ergeben: ${eq(`${fmt(p.F2)} N + ${fmt(Fu)} N = ${fmt(p.F1)} N`)}. Das stimmt.`, H.balken('Kraft in den Trumen', ['Zugtrum', p.F1, `${fmt(p.F1)} N`], ['Leertrum', p.F2, `${fmt(p.F2)} N`])],
      ['c) <b>Die Vorspannung zieht auch dort. Ohne sie gäbe es keine Reibung.</b> Ein ganz loses Trum würde abheben, und der Riemen rutscht. Das Gewicht des Riemens ist dafür viel zu klein.', H.trum(b, o, lz)],
    ]);
  },

  rkk5: () => {
    const gk: TriebO = { r1: 60, r2: 60, x1: 180, x2: 460, h: 260, gekreuzt: true };
    return E([
      ['Beide Riemen werden gleich stark nach innen gezogen. Schau zuerst, wo jeder die Scheibe berührt.', () => B.keilkraft({ FN: false })],
      ['Der Keil steckt zwischen zwei steilen Flanken. Um F zu halten, müssen beide Flanken viel stärker drücken als F selbst.', H.keilPlan()],
      ['a) <b>Die Keilform macht aus der Riemenkraft grosse Normalkräfte an den Flanken.</b> Darum reicht wenig Vorspannung. Formschlüssig ist er nicht, er hält nur mit Reibung.', H.flanken(() => B.keilkraft(), 440)],
      ['b) Mehr Vorspannung drückt den Riemen überall stärker an. Er überträgt mehr Kraft. Das ist die gute Seite.', H.druck(re, 48)],
      ['Die schlechte Seite: Beide Trume ziehen stärker an den Wellen. Zusammen: <b>Er überträgt mehr Kraft, aber Lager und Riemen werden stärker belastet.</b>', hebe(() => B.trieb({ welle: 'F_W', pfeil: false, h: 280 }), 'F_W')],
      ['c) Folge den Pfeilen. Das Trum wechselt von oben nach unten und kommt auf der anderen Seite an. In der Mitte berühren sich beide Trume.', H.ring(H.lauf(() => B.trieb({ ...gk, beide: true }), gk), 320, 130, 34)],
      ['Also: <b>Die Drehrichtung kehrt um, der Riemen reibt an der Kreuzung.</b> Die Übersetzung bleibt gleich. Sie hängt nur von den Durchmessern ab.', mitZeilen(H.ring(() => B.trieb({ ...gk, beide: true }), 320, 130, 34), ['links und rechts: Drehsinn verschieden'])],
    ]);
  },

  rkk6: (p: { c: number }) => {
    const b: Bild = () => B.zahnriemen({ t1: p.c ? 'Motor' : 'Kurbelwelle', t2: p.c ? 'Spindel' : 'Nockenwelle' }), g = H.zahnLage(), z = H.eingriff(H.eingriff(b, g, 0), g, 1);
    return E([
      ['Zwei Vergleiche sind gefragt. a) Was kann der Zahnriemen besser als ein Keilriemen? b) Was kann er besser als Zahnräder?', b],
      [p.c ? 'Beim Gewindedrehen fährt der Meissel passend zum Drehwinkel der Spindel. Bleibt die Spindel ein wenig zurück, trifft der nächste Schnitt daneben.' : 'Die Nockenwelle öffnet die Ventile. Das muss genau zur Lage des Kolbens passen. Geht ein Ventil zu spät zu, kann der Kolben daran stossen.', p.c ? H.gewinde(true) : H.eingriff(b, g, 1)],
      [`a) Ein Keilriemen rutscht immer etwas, der Zahnriemen nie. <b>${p.c ? 'Die Lage der Spindel' : 'Die Winkellage der Wellen'} muss genau stimmen. Schlupf ist nicht erlaubt.</b> Der Abstand wäre kein Problem.`, z],
      ['b) «Ohne Schlupf» können Zahnräder auch. Such den Unterschied: Der Riemen ist lang und gibt etwas nach. Zahnräder müssen sich berühren und sind hart.', H.tafel('Zahnriemen und Zahnräder', [['kein Schlupf', 'haben beide'], ['grosser Abstand', 'nur der Riemen, mit einem Teil'], ['Stösse', 'mildert nur der Riemen']], { gelb: [1, 2] })],
      ['Also: <b>Er überbrückt grosse Abstände und mildert Stösse.</b> Hitze verträgt er schlechter als Stahl.', H.trumVon(H.trumVon(b, g, 'oben'), g, 'unten')],
    ]);
  },

  rkk7: (p: { d1: number; d2: number; n1: number; s: number }) => {
    const i = p.d2 / p.d1, n = p.n1 / i, q = 1 - p.s / 100, vv = (Math.PI * p.d1 * p.n1) / 60000, o: TriebO = { r1: 45, r2: Math.min(105, 45 * i), t1: `d_1 = ${p.d1} mm`, t2: `d_2 = ${p.d2} mm`, h: 340 }, b: Bild = () => B.trieb(o), z: Bild = () => B.trieb({ ...o, beide: true });
    return E([
      [gegGes(`${l(`d_1 = ${p.d1} mm`)}, ${l(`d_2 = ${p.d2} mm`)}, ${v(`n_1 = ${fmt(p.n1)} /min`)}, Schlupf ${fmt(p.s)} %`, `i, ${v('n_2')} mit Schlupf, ${v('v')}`), b],
      ['Rechne zuerst so, als ob nichts rutscht. Den Schlupf ziehst du erst am Schluss ab. So kommen die zwei Dinge nicht durcheinander.', H.lauf(b, o)],
      [`a) Getrieben durch treibend: ${eq(`i = ${p.d2} mm : ${p.d1} mm = ${fmt(i, 3)}`)}`, res(hebe(b, `d_1 = ${p.d1} mm`, `d_2 = ${p.d2} mm`), `i = ${p.d2} mm : ${p.d1} mm = ${fmt(i, 3)}`)],
      [`b) Ohne Schlupf dreht die grosse Scheibe ${fmt(i, 3)}-mal langsamer: ${eq(`${fmt(p.n1)} /min : ${fmt(i, 3)} = ${v(`${fmt(n, 1)} /min`)}`)}`, mitZeilen(z, [`ohne Schlupf: ${fmt(n, 1)} /min`])],
      [`Von 100 % gehen ${fmt(p.s)} % verloren. Es bleiben ${fmt(100 - p.s)} %, also mal ${fmt(q, 3)}: ${eq(`${v('n_2')} = ${fmt(n, 1)} /min · ${fmt(q, 3)} = ${v(`${fmt(n * q, 1)} /min`)}`)}`, res(H.balken('Getriebene Scheibe', ['ohne Schlupf', n, `${fmt(n, 1)} /min`], ['mit Schlupf', n * q, `${fmt(n * q, 1)} /min`]), `n_2 = ${fmt(n, 1)} · ${fmt(q, 3)} = ${fmt(n * q, 1)} /min`)],
      [`c) An der treibenden Scheibe rechnest du mit ${l('d_1')} und ${v('n_1')}. Eine Umdrehung zieht den Umfang durch. ${eq(`${p.d1} mm = ${fmt(p.d1 / 1000, 3)} m`)}, und durch 60 für Sekunden.`, H.auflage(b, o, 1)],
      [`Umfang mal Drehzahl: ${eq(`${v('v')} = π · ${fmt(p.d1 / 1000, 3)} m · ${fmt(p.n1)} : 60 s = ${v(`${fmt(vv, 2)} m/s`)}`)}`, res(H.lauf(b, o), `v = π · ${fmt(p.d1 / 1000, 3)} m · ${fmt(p.n1)} : 60 s = ${fmt(vv, 2)} m/s`)],
      [`Kontrolle: Am Umfang von Scheibe 2 sind es ${eq(`π · ${fmt(p.d2 / 1000, 3)} m · ${fmt(n * q, 1)} : 60 s = ${fmt((Math.PI * p.d2 * n * q) / 60000, 2)} m/s`)}. Das ist ${fmt(p.s)} % weniger als ${fmt(vv, 2)} m/s. Genau der Schlupf.`, mitZeilen(H.auflage(z, o, 2), [`Scheibe 2: ${fmt((Math.PI * p.d2 * n * q) / 60000, 2)} m/s`])],
    ]);
  },

  rkk9: (p: { i: number }) => {
    const b: Bild = () => B.rollenkette({ nummern: true, teil: p.i + 1 }), h = H.kettenteil(() => B.rollenkette({ nummern: true }), p.i + 1), [n, w, wo] = TEIL[p.i];
    return E([
      [`Suche die Nummer ${p.i + 1} im Schnitt unten. Schau, ob das Teil aussen, innen oder quer durch die Kette liegt.`, b],
      [`a) ${wo} Es heisst <b>${n}</b>.`, h],
      [p.i === 2 ? 'b) Der Bolzen dreht sich in der Büchse. Er braucht eine harte Haut gegen Verschleiss und einen zähen Kern gegen Bruch.' : 'b) Die Lasche wird nur gezogen. Sie muss fest und zäh sein. Eine harte Haut braucht sie nicht, dort reibt nichts.', p.i === 2 ? H.gelenk(3) : mitZeilen(h, ['Zug → fest und zäh'])],
      [`Das passt zu <b>${w}</b>. Gusseisen mit Lamellengrafit ist spröd. Unter Zug würde es reissen.`, H.tafel('Werkstoffe der Kette', [['Laschen', 'Vergütungsstahl'], ['Kettenbolzen', 'legierter Einsatzstahl']], { gelb: [p.i === 2 ? 1 : 0] })],
      ['c) Der Name sagt es: Bolzenketten bestehen <b>nur aus Laschen und Bolzen</b>. Rolle und Büchse gibt es hier nicht. Der Bolzen liegt direkt in den Laschen.', () => B.bolzenkette('gall')],
    ]);
  },

  rkk10: (p: { a: number }) => E([
    ['a) und b) sind zwei getrennte Fragen. Bei a) streichst du einfach, was eine Bedingung nicht erfüllt.', H.tafel('Vier Hülltriebe', [['Flachriemen', 'Reibung, leise, trocken'], ['Keilriemen', 'Reibung, leise, trocken'], ['Zahnriemen', 'Zähne, leise, trocken'], ['Kette', 'Zähne, laut, braucht Öl']])],
    ['«Kein Schlupf» streicht alle, die nur mit Reibung halten: Flachriemen und Keilriemen sind weg.', H.tafel('Kein Schlupf erlaubt', [['Flachriemen', 'Reibung', false], ['Keilriemen', 'Reibung', false], ['Zahnriemen', 'Zähne', true], ['Kette', 'Zähne', true]], { gelb: [2, 3] })],
    p.a ? ['20 : 1 in einer Stufe ist sehr viel. Der Zahnriemen geht nach Buch nur bis etwa 15 : 1. Es bleibt die <b>Kette</b>. Lärm stört hier ja nicht.', H.tafel('Grösste Übersetzung nach Buch', [['Zahnriemen', '15 : 1', false], ['Kette', 'über 15 : 1', true]], { gelb: [1] })]
      : ['Leise und ohne Schmierung: Damit fällt auch die Kette weg. Es bleibt der <b>Zahnriemen</b>.', H.tafel('Leise und ohne Öl', [['Zahnriemen', 'Kunststoff, trocken', true], ['Kette', 'Stahl, laut, Öl', false]], { gelb: [0] })],
    ['b) Hier läuft die Kette unten weit innen und oben weit aussen. Merke dir dieses Bild.', H.pivBogen(27, 'oben', 'unten')],
    ['Jetzt sind die unteren Kegelscheiben zusammengerückt, die oberen auseinander. Die Kette läuft unten aussen und oben innen. Die Wellen stehen noch am gleichen Ort.', H.pivBogen(57, 'oben', 'unten')],
    ['Also: <b>Die Kegelscheiben rücken zusammen oder auseinander, die Kette läuft auf einem anderen Radius.</b> Von Rad zu Rad springen wie am Velo muss sie nicht. Darum geht es stufenlos.', mitZeilen(H.pivBogen(42, 'oben', 'unten'), ['Zwischenstellung: beide Radien gleich'])],
  ]),
};
