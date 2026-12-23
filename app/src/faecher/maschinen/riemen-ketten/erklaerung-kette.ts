// Bild-Erklärung Ketten und Vergleich (rk21–rk24, rk27–rk29, rk34, rk35) und Doppelkeilriemen (rk36).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import type { ChoiceAsk } from '../../../core/types';
import * as B from './bilder';
import type { Bolzen } from './bilder';
import { durchhang } from './buch';
import { AUFGABEN } from './aufgaben';
import * as H from './erklaerung-bilder';
import { dreiScheiben } from './probetest';

const richtig = (id: string, p: unknown, i: number) => { const a = AUFGABEN.find((t) => t.id === id)!.asks(p)[i] as ChoiceAsk; return a.opts[a.a]; };
const res = (b: Bild, ...z: string[]) => mitZeilen(b, z, { resultat: true });
const G = H.kettenLage();
const alles = (b: Bild): Bild => H.trumVon(H.trumVon(H.eingriff(H.eingriff(b, G, 0), G, 1), G, 'oben'), G, 'unten');

// rk22: Lage, Werkstoff, Aufgabe
const TEIL: [string, string, Bild, string, string][] = [
  ['Teil 1 liegt im Schnitt ganz aussen. In der Ansicht deckt es die zwei mittleren Gelenke ab.', 'Es wird nur gezogen. Gefragt ist Festigkeit und Zähigkeit: ein Vergütungsstahl. 16MnCr5 ist ein Einsatzstahl mit harter Haut, die braucht die Lasche nicht.', H.kettenteil(() => B.rollenkette({ nummern: true }), 1), 'Es sitzt fest auf den Bolzenenden. Die Innenlasche dagegen sitzt auf den Büchsen.', 'Aussenlasche'],
  ['Teil 2 liegt im Schnitt innen, direkt neben der Rolle. Aussen darüber liegt noch die Aussenlasche.', 'Es wird nur gezogen. Gefragt ist Festigkeit und Zähigkeit: ein Vergütungsstahl. 16MnCr5 ist ein Einsatzstahl und gehört zum Bolzen.', H.kettenteil(() => B.rollenkette({ nummern: true }), 2), 'Es sitzt fest auf den Büchsenenden. Die Aussenlasche dagegen sitzt auf den Bolzen.', 'Innenlasche'],
  ['Teil 3 geht im Schnitt quer durch alles hindurch. Es ist der innerste Teil im Gelenk.', 'Es reibt in der Büchse. Es braucht eine harte Haut und einen zähen Kern: ein Einsatzstahl. C45E ist ein Vergütungsstahl für Laschen.', H.kettenteil(() => B.rollenkette({ nummern: true }), 3), 'Um ihn herum knickt die Kette. Am Zahn rollt er nicht, dort liegt die Rolle.', 'Kettenbolzen'],
  ['Teil 4 ist ein Rohr. Es steckt auf dem Bolzen und steckt selbst in der Rolle.', 'Üblich sind Stahl oder Kunststoff. EN-GJL-200 ist Gusseisen. Ein dünnes Rohr daraus würde brechen.', H.kettenteil(() => B.rollenkette({ nummern: true }), 4), 'Biegt sich die Kette am Rad, dreht sich dieses Rohr auf dem festen Bolzen.', 'Büchse'],
  ['Teil 5 ist der äusserste Ring im Gelenk. Er liegt lose auf der Büchse.', 'Üblich sind Stahl oder Kunststoff. EN-GJL-200 ist Gusseisen. Bei den Stössen am Zahn würde es brechen.', H.kettenteil(() => B.rollenkette({ nummern: true }), 5), 'Nur dieses Teil berührt den Zahn. Weil es sich dreht, rollt es ab und schleift nicht.', 'Rolle'],
];

// rk23
const BOLZ: Record<Bolzen, { schau: string; b: Bild; nicht: string; ein: string; warum: string }> = {
  zahn: { schau: 'Schau oben: Die Laschen laufen unten in Spitzen aus. Diese Spitzen greifen in das Rad.', b: H.feld(() => B.bolzenkette('zahn'), [110, 90, 430, 54]), nicht: 'Bei der Flyerkette sind die Laschen glatt.', ein: 'leiser Steuerantrieb im Motor', warum: 'Viele Zähne greifen gleichzeitig ein. Darum läuft sie leise und schnell. Heben soll sie nicht, dafür gibt es die Flyerkette.' },
  flyer: { schau: 'Schau unten: Lasche liegt an Lasche, ohne Lücke. Für einen Zahn ist nirgends Platz.', b: H.feld(() => B.bolzenkette('flyer'), [118, 176, 404, 108]), nicht: 'Bei der Gallkette wäre die Mitte frei.', ein: 'Hubkette am Gabelstapler', warum: 'Viele Laschen teilen sich die Last. Sie läuft nur über glatte Rollen. Eine Steuerkette braucht dagegen Zähne oder Rollen für das Rad.' },
  gall: { schau: 'Schau unten: Links und rechts liegen Laschen. Dazwischen liegt der dicke Bolzen frei. Dort greift der Zahn an.', b: H.feld(() => B.bolzenkette('gall'), [118, 196, 404, 68]), nicht: 'Bei der Rollenkette sässe dort noch eine Rolle.', ein: 'Stauwehr und langsame Hebezeuge', warum: 'Der Zahn schleift direkt am Bolzen. Das geht nur langsam. An einer schnellen Nockenwelle wäre sie rasch verschlissen.' },
};

// rk35: Stichwort, Bild, Erklärung, dann warum die anderen nicht passen
const HU: { such: string; w: [string, string][]; b: Bild; nimm: string; schluss: Bild; art: string; nein: string[] }[] = [
  { such: '«Genau positionieren» heisst: kein Schlupf. «Leise» heisst: kein Stahl auf Stahl. «Leistung klein» heisst: Kunststoff reicht.', w: [['genau positionieren', 'kein Schlupf'], ['leise', 'kein Stahl auf Stahl'], ['Leistung klein', 'Kunststoff reicht']], b: () => B.zahnriemen(), nimm: 'Zähne aus Kunststoff erfüllen alles zusammen.', schluss: H.eingriff(H.eingriff(() => B.zahnriemen(), H.zahnLage(), 0), H.zahnLage(), 1), art: 'Zahn greift in Lücke. Er überträgt', nein: ['', 'Sie ist laut und braucht Öl. Beides stört beim Papier.', 'Er rutscht immer ein wenig. Das Papier läge falsch.', 'Er ist zum Verstellen da und rutscht etwas.', 'Er haftet nur mit Reibung und rutscht etwas.', 'Seine Rippen laufen längs, es sind keine Zähne. Er rutscht etwas.'] },
  { such: '«Sehr grosse Zugkräfte» und «heiss» heisst: Stahl. «Übersetzung genau» heisst: kein Schlupf.', w: [['grosse Zugkräfte', 'Stahl'], ['schmutzig und heiss', 'kein Kunststoff'], ['Übersetzung genau', 'kein Schlupf']], b: H.zweifach, nimm: 'Mehrere Stränge aus Stahl teilen sich die Kraft. Schmutz und Hitze hält sie aus.', schluss: H.eingriff(H.eingriff(() => B.kettentrieb(), G, 0), G, 1), art: 'Die Zähne greifen in die Glieder. Sie überträgt', nein: ['Er hätte keinen Schlupf. Aber Kunststoff leidet in der Hitze.', '', 'Er rutscht etwas, und Hitze schadet ihm.', 'Er ist zum Verstellen da, und Hitze schadet ihm.', 'Er rutscht etwas, und Hitze schadet ihm.', 'Er rutscht etwas, und Hitze schadet ihm.'] },
  { such: '80 m/s sind fast 290 km/h. Der Riemen muss leicht und dünn sein. Schlupf stört hier nicht.', w: [['80 m/s', 'leicht und dünn'], ['Übersetzung 15 : 1', 'Riemen muss biegsam sein']], b: H.profilMerkmal('flach'), nimm: 'Er ist dünn und biegt sich leicht. Nach FK schafft er bis 100 m/s und 20 : 1.', schluss: H.beruehrung(() => B.reibung()), art: 'Er liegt nur glatt auf. Er überträgt', nein: ['Seine Stärke ist der Lauf ohne Schlupf, bei kleiner bis mittlerer Leistung.', 'Stahlglieder sind schwer. Bei diesem Tempo zieht die Fliehkraft zu stark an ihnen.', '', 'Er ist dick und zum Verstellen gebaut.', 'Er ist dick, weil er zwei Keile hat. Das schnelle Biegen heizt ihn auf.', 'Er ist für kleine Scheiben gut, aber nicht das Mittel für höchstes Tempo.'] },
  { such: '«Stufenlos» heisst: Der Laufradius muss sich im Lauf ändern. Das geht nur zwischen zwei Kegelscheiben.', w: [['stufenlos verstellen', 'Laufradius ändert sich'], ['im Lauf', 'Kegelscheiben']], b: H.breitkeil(false), nimm: 'Gehen die Kegelscheiben auseinander, sinkt der breite Keil nach innen.', schluss: H.breitkeil(true), art: 'Rücken sie zusammen, steigt er nach aussen. Er haftet an den Kegeln. Er überträgt', nein: ['Seine Zähne brauchen feste Zähnezahlen. Die Übersetzung bliebe fest.', 'Kettenräder haben feste Zähnezahlen. Die Übersetzung bliebe fest.', 'Er hat keine schrägen Flanken. Sein Laufradius bliebe fest.', '', 'Er läuft in festen Rillen. Sein Laufradius bliebe fest.', 'Er läuft in festen Rillen. Sein Laufradius bliebe fest.'] },
  { such: '«Andere Richtung» heisst: Diese Scheiben liegen am Rücken des Riemens. Auch der Rücken muss also treiben.', w: [['mehrere Scheiben', 'ein langer Riemen'], ['andere Richtung', 'Scheiben auch am Rücken']], b: () => dreiScheiben(true, true), nimm: 'Scheibe B liegt am Rücken und dreht umgekehrt.', schluss: H.doppelkeil('flanken'), art: 'Er hat innen und aussen schräge Flanken. Er klemmt mit Reibung. Er überträgt', nein: ['Sein Rücken ist glatt. Dort greift kein Zahn ein.', 'Gefragt ist ein Riemen. Eine Kette ist ein anderes Zugmittel.', 'Ihm fehlen die Flanken. Er müsste viel stärker gespannt werden.', 'Er hat nur innen Flanken und ist zum Verstellen da.', '', 'Er hat nur auf einer Seite Rippen. Am Rücken fehlt die Keilwirkung.'] },
  { such: '«Kleine Scheibe» und «oft biegen» heisst: Der Riemen muss dünn sein. Trotzdem soll er gut haften.', w: [['kleine Scheibe', 'Riemen dünn'], ['oft und stark biegen', 'Riemen dünn'], ['Generator treiben', 'gute Haftung']], b: H.profilMerkmal('polyv'), nimm: 'Sein Rücken ist dünn. Die vielen kleinen Rippen klemmen trotzdem wie Keile.', schluss: H.profilSeite('polyv'), art: 'Die Rippen laufen in Laufrichtung, es sind keine Zähne. Er überträgt', nein: ['Der Generator braucht keine genaue Winkellage. Etwas Schlupf stört ihn nicht.', 'Sie wäre laut und müsste geschmiert werden.', 'Er ist auch biegsam. Ohne Rippen braucht er aber viel mehr Vorspannung.', 'Er ist dick und zum Verstellen gebaut.', 'Er hat zwei Keile übereinander. So dick biegt er sich schlecht um eine kleine Scheibe.', ''] },
];
const HNAME = ['Synchronriemen', 'Mehrfachrollenkette', 'Flachriemen', 'Breitkeilriemen', 'Doppelkeilriemen', 'Keilrippenriemen'];

export const KETTE: SchrittMap = {
  rk21: (p: { w: number }) => {
    const b: Bild = () => B.kettentrieb({ t1: 'treibend' });
    return E([
      ['Denk an die Velokette. Sie ist aus Stahl und greift in Zähne. Aus diesen zwei Dingen folgen Vorteil und Nachteil.', b],
      ['<b>Zähne:</b> Jedes Glied liegt in einer Zahnlücke. Durchrutschen ist nicht möglich.', H.eingriff(H.eingriff(b, G, 0), G, 1)],
      ['a) Mit Stahl zusammen ergibt das: <b>kein Schlupf, hält grosse Kräfte aus</b>. «Leise und gut gedämpft» wäre der Vorteil des Riemens.', mitZeilen(H.trumVon(H.eingriff(H.eingriff(b, G, 0), G, 1), G, 'unten'), ['Zähne + Stahl → kein Schlupf, viel Kraft'])],
      ['<b>Stahl auf Stahl:</b> Bolzen, Büchse und Rolle gleiten aufeinander. Ohne Öl verschleissen sie. Und jeder Eingriff macht ein Geräusch.', H.gelenk(3)],
      ['b) Darum ist sie <b>lauter und muss geschmiert werden</b>. Die Lager belastet sie wenig. Sie braucht kaum Spannung, weil die Zähne halten.', mitZeilen(b, ['Stahl auf Stahl → laut, braucht Öl'])],
      p.w ? ['c) Es gibt keinen Schlupf und die Rollen rollen ab. So geht wenig verloren. Das TB rechnet mit 0,90, Machine World nennt 98 %. Die Aussage ist <b>richtig</b>.', H.balken('Von 100 % kommen an', ['nach TB', 90, '90 %'], ['Machine World', 98, '98 %'])]
        : ['c) Hier läuft die Kette schon über drei Räder: Antrieb, Abtrieb und das kleine Spannrad. Es dürfen auch mehr sein. Die Aussage ist <b>falsch</b>.', () => B.kettentrieb({ spanner: 'oben' })],
    ]);
  },

  rk22: (p: { i: number }) => {
    const [wo, werk, b, tut, name] = TEIL[p.i], bez = richtig('rk22', p, 1), auf = richtig('rk22', p, 2);
    return E([
      [`Suche die Nummer ${p.i + 1} im Schnitt unten. Geh im Gelenk von innen nach aussen: Bolzen, Büchse, Rolle. Seitlich kommen dann die Laschen.`, () => B.rollenkette({ nummern: true, teil: p.i + 1 })],
      [wo, b],
      [`a) Das ist: <b>${name}</b>. ${p.i < 2 ? 'Innen- und Aussenlasche wechseln sich in der Kette ab.' : 'So liegen die drei Gelenkteile ineinander.'}`, p.i < 2 ? mitZeilen(b, [`${p.i + 1} = ${name}`]) : H.gelenk(p.i + 1)],
      [`b) ${werk} Hier passt also <b>${bez}</b>.`, H.tafel('Was muss das Teil aushalten?', [['Laschen', 'Zug: fest und zäh'], ['Bolzen', 'Reibung: Haut hart, Kern zäh'], ['Büchse, Rolle', 'Reibung und Stösse am Zahn']], { gelb: [p.i < 2 ? 0 : p.i === 2 ? 1 : 2] })],
      [`c) ${tut} Was es tut: <b>${auf}</b>.`, p.i === 4 ? H.eingriff(() => B.kettentrieb(), G, 0) : mitZeilen(b, [auf])],
    ]);
  },

  rk23: (p: { a: Bolzen }) => {
    const q = BOLZ[p.a], b: Bild = () => B.bolzenkette(p.a), n = richtig('rk23', p, 0), merk = richtig('rk23', p, 1);
    return E([
      ['Stell dir ein Kettenrad vor. Wo könnte sein Zahn in diese Kette greifen? Schau dazu oben auf die Form und unten in die Mitte.', b],
      [q.schau, q.b],
      [`a) Das ist die <b>${n}</b>. ${q.nicht}`, mitZeilen(b, [n])],
      [`b) Ihr Merkmal in einem Satz: <b>${merk}</b>. Rollen gibt es bei Bolzenketten nie.`, mitZeilen(q.b, [merk])],
      [`c) Einsatz: <b>${q.ein}</b>. ${q.warum}`, H.tafel('Bolzenketten', [['Zahnkette', 'leise und schnell, Steuerung'], ['Flyerkette', 'hebt Lasten, glatte Rollen'], ['Gallkette', 'langsam, Zahn am Bolzen']], { gelb: [(['zahn', 'flyer', 'gall'] as Bolzen[]).indexOf(p.a)] })],
    ]);
  },

  rk24: () => {
    const b: Bild = () => B.kettentrieb({ spanner: 'oben', schiene: true, nummern: true }), g = H.kettenLage('oben'), q = g.R[1];
    return E([
      ['Rad 1 treibt rechts herum. Finde heraus, welches Trum gezogen wird. Dann weisst du, wo Teil 2 sitzt.', b],
      ['Folge der Kette. Unten läuft sie zu Rad 1 hin. Rad 1 zieht sie dort zu sich. Unten ist also das Lasttrum.', H.trumVon(H.kettenLauf(b, g, true, ['unten']), g, 'unten')],
      ['Oben läuft die Kette von Rad 1 weg. Dort zieht niemand, sie ist lose. Das ist das Leertrum.', H.trumVon(b, g, 'oben')],
      ['a) Teil 2 drückt oben auf die Kette: ein <b>Kettenspanner im Leertrum</b>. Antreiben tut dieses kleine Rad nichts. Im Lasttrum müsste es gegen die volle Kraft drücken.', H.ring(b, q.x, q.y, q.r + 16)],
      ['b) Teil 3 liegt nur an der Kette an. Sie kann dort nicht flattern: eine <b>Schiene gegen Schwingungen</b>. Bremsen soll sie nicht.', hebe(b, '3')],
      ['c) Ohne Spanner hat die Kette Spiel. Sie schlägt auf Zähne und Schiene, das hörst du als Rasseln. Folge: <b>mehr Verschleiss an Kette und Rädern</b>.', H.eingriff(H.eingriff(b, g, 0), g, 2)],
      ['Die Drehzahl ändert sich dabei nicht. Rad 2 bekommt weiter für jeden Zahn genau ein Glied.', H.tafel('Kette zu lose', [['Drehzahl', 'bleibt gleich'], ['Geräusch', 'rasselt'], ['Verschleiss', 'steigt']], { gelb: [1, 2] })],
    ]);
  },

  rk27: () => E([
    ['Lerne die Tabelle nicht auswendig. Zwei Fragen genügen: Hat er Zähne? Ist er aus Gummi oder aus Stahl?', () => B.tabelle(false)],
    ['a) Schlupf hat nur, wer mit Reibung hält: Flach- und Keilriemen. Zahnriemen und Kette haben Zähne. Also <b>ja, ja, nein, nein</b>. Der Keilriemen klemmt zwar, rutscht aber auch ein wenig.', H.vergleich(1)],
    ['b) Dämpfen kann nur, was nachgibt. Alle drei Riemen sind elastisch, die Stahlkette nicht. Also <b>+, +, +, –</b>. Zähne am Riemen ändern daran nichts.', H.vergleich(2)],
    ['c) Schmieren muss man dort, wo Stahl auf Stahl reibt. Das ist nur die Kette. Also <b>nein, nein, nein, ja</b>. Beim Riemen wäre Öl sogar schädlich.', H.vergleich(3)],
    ['d) Gummi auf Metall ist leise. Stahl auf Stahl ist laut. Also <b>klein, klein, klein, gross</b>. Der Zahnriemen surrt etwas, bleibt aber leiser als die Kette.', H.vergleich(4)],
    ['Fertig. Zeile a) hängt an den <b>Zähnen</b>. Die Zeilen b) bis d) hängen nur am <b>Werkstoff</b>. Darum fällt dort immer die Kette aus der Reihe.', H.tafel('Zwei Fragen für die ganze Tabelle', [['Zähne?', 'entscheidet über den Schlupf'], ['Gummi oder Stahl?', 'Dämpfung, Öl, Geräusch']], { gelb: [0, 1] })],
  ]),

  rk28: (p: { i: number }) => {
    const b: Bild = [() => B.rollenkette(), () => B.bolzenkette('flyer'), () => B.kettentrieb()][p.i];
    const Q: [string, Bild, string, Bild][] = [
      ['In jedem Gelenk sitzt eine drehbare Rolle. Diese Kette ist also gebaut, um über Kettenräder zu laufen und zu treiben.', H.kettenteil(b, 5), 'Das passt zum <b>Antrieb am Motorrad</b>. Am Flaschenzug hängt meist eine Gliederkette aus ovalen Ringen.', H.eingriff(H.eingriff(() => B.kettentrieb(), G, 0), G, 1)],
      ['Die Laschen liegen dicht an dicht. Kein Zahn hat Platz. Diese Kette treibt nichts an, sie trägt.', H.feld(b, [118, 176, 404, 108]), 'Das passt zum <b>Hubmast am Gabelstapler</b>. Am Motorrad läuft eine Rollenkette, denn dort müssen Zähne eingreifen.', mitZeilen(b, ['viele Laschen → trägt grosse Last'])],
      ['Eine endlose Kette läuft um zwei Räder mit Zähnen. Sie überträgt eine Drehung.', alles(b), 'Das passt zum <b>Antrieb einer Rolltreppe</b>. Die Anschlagkette am Kran hat keine Räder, sie hält nur die Last.', mitZeilen(H.eingriff(H.eingriff(b, G, 0), G, 1), ['Kette mit Rädern → Antrieb'])],
    ];
    const [t1, b1, t2, b2] = Q[p.i];
    return E([
      ['Schau auf den Bau der Kette. Ist sie zum <b>Treiben</b> über Zahnräder gebaut oder zum <b>Tragen</b> einer Last?', b],
      [t1, b1],
      [`a) ${t2}`, b2],
      ['b) Hier laufen zwei Stränge auf gemeinsamen Bolzen. Jeder trägt etwa die halbe Kraft. Die Aussage ist <b>richtig</b>: Für mehr Kraft nimmt man mehr Stränge.', H.zweifach],
    ]);
  },

  rk29: (p: { eng: boolean }) => {
    const r = p.eng ? 57 : 27, b: Bild = () => B.piv(r), a: Bild = () => B.piv(p.eng ? 27 : 57);
    return E([
      ['Unten ist der Antrieb. Vergleiche rechts im Bild: Auf welchem Radius läuft die Kette unten, auf welchem oben?', b],
      [p.eng ? 'Unten läuft die Kette weit aussen, oben weit innen. Eine Umdrehung unten zieht viel Kette durch. Oben braucht es für eine Umdrehung nur wenig Kette.' : 'Unten läuft die Kette weit innen, oben weit aussen. Eine Umdrehung unten zieht nur wenig Kette durch. Oben reicht das nicht für eine Umdrehung.', H.pivBogen(r, 'oben', 'unten')],
      [`a) Der Abtrieb dreht also ${p.eng ? 'schneller' : 'langsamer'} als der Antrieb. Es geht <b>${p.eng ? 'ins Schnelle' : 'ins Langsame'}</b>. i = 1 gäbe es nur bei gleichen Radien.`, mitZeilen(H.pivBogen(r, 'oben', 'unten'), [p.eng ? 'unten gross, oben klein → schneller' : 'unten klein, oben gross → langsamer'])],
      [`b) Hier sind die unteren Scheiben ${p.eng ? 'auseinandergerückt. Die Kette ist nach innen gesunken' : 'zusammengerückt. Der Spalt ist eng und die Kette muss nach aussen'}. Beim Zusammenrücken <b>steigt die Kette nach aussen</b>.`, H.pivBogen(p.eng ? 27 : 57, 'unten')],
      ['Länger wird die Kette nie. Darum rückt das andere Paar immer gleichzeitig auseinander.', a],
      ['c) Das ist der Blick von oben zwischen die Scheiben. Gegenüber jeder Rille liegt ein Zahn. Die losen Lamellen schieben sich quer in die Rillen.', () => B.pivDetail()],
      ['Sie halten also <b>mit Formschluss in den Rillen</b>. Nur mit Reibung am Kegel arbeitet der Breitkeilriemen.', H.feld(() => B.pivDetail(), [198, 20, 244, 260])],
    ]);
  },

  rk34: (p: { cw: boolean; a: number; w: number }) => {
    const oben = !p.cw, [d1, d2] = durchhang(p.a), b: Bild = () => B.kettentrieb({ cw: p.cw, oben: 'A', unten: 'B', t1: 'treibend' }), z = oben ? 'oben' : 'unten';
    return E([
      [gegGes(`${l(`a = ${p.a} mm`)}, linkes Rad treibt, Drehsinn im Bild`, 'Lasttrum, Beurteilung, Durchhang 1 % und 2 %'), b],
      [`Folge dem orangen Pfeil am treibenden Rad. ${oben ? 'Oben' : 'Unten'} läuft die Kette zu ihm hin. Dort zieht das Rad.`, H.kettenLauf(b, G, p.cw)],
      [`a) Das Lasttrum ist <b>${oben ? 'Trum A (oben)' : 'Trum B (unten)'}</b>. Das andere Trum läuft vom Rad weg und ist lose.`, H.trumVon(b, G, z)],
      [oben ? 'b) Das lose Trum hängt unten von den Rädern weg. Die Kette löst sich sauber aus den Zähnen. Darum: <b>günstig, Lasttrum oben</b>.' : 'b) Das lose Trum hängt oben durch, auf das Lasttrum zu. Es drückt sich auch zwischen die Zähne. Darum: <b>ungünstig, Lasttrum unten</b>.', H.kettenDurchhang(oben)],
      ['Ganz straff darf eine Kette nicht sein, sonst leiden Gelenke und Lager. Der Durchhang des losen Trums soll 1 % bis 2 % des Achsabstands sein. Der Durchhang ist hier übertrieben gezeichnet.', H.kettenDurchhang(true, 'Durchhang')],
      [`c) 1 % heisst mal 0,01: ${eq(`0,01 · ${p.a} mm = ${l(`${fmt(d1)} mm`)}`)}. d) 2 % heisst mal 0,02: ${eq(`0,02 · ${p.a} mm = ${l(`${fmt(d2)} mm`)}`)}`, res(H.kettenDurchhang(true, `${fmt(d1)} mm bis ${fmt(d2)} mm`), `0,01 · ${p.a} mm = ${fmt(d1)} mm`, `0,02 · ${p.a} mm = ${fmt(d2)} mm`)],
      [`Kontrolle: Hundertmal ${fmt(d1)} mm ergibt wieder ${p.a} mm. Und 2 % sind genau doppelt so viel wie 1 %. Bei ${fmt(0.2 * p.a)} mm hättest du mit 0,2 gerechnet, das wären 20 %.`, H.balken('Durchhang', ['1 %', d1, `${fmt(d1)} mm`], ['2 %', d2, `${fmt(d2)} mm`])],
      p.w ? ['e) Bis 60° zieht das Gewicht das lose Trum noch genug vom Lasttrum weg. Erst steiler hängt es lose am unteren Rad. Nach FK ist die Aussage <b>richtig</b>.', H.tafel('Neigung des Kettentriebs', [['bis 60°', 'ohne Spanner und Führung'], ['steiler', 'Spanner oder Führung nötig']], { gelb: [0] })]
        : ['e) Im Lasttrum müsste der Spanner gegen die volle Zugkraft drücken. Er gehört ins lose Trum, wie hier oben links. Die Aussage ist <b>falsch</b>.', H.ring(() => B.kettentrieb({ spanner: 'oben' }), H.kettenLage('oben').R[1].x, H.kettenLage('oben').R[1].y, 48)],
    ]);
  },

  rk35: (p: { i: number; f: number[] }) => {
    const q = HU[p.i];
    return E([
      ['Lies die Situation nochmals. Streiche die Wörter an, die etwas verlangen: Tempo, Kraft, Genauigkeit, Lärm, Biegung oder Verstellen.', () => B.trieb({ t1: 'Antrieb', t2: 'Maschine', h: 320 })],
      [q.such, H.tafel('Was steht in der Aufgabe?', q.w, { b: 270 })],
      [`a) Am besten passt: <b>${HNAME[p.i]}</b>. ${q.nimm}`, mitZeilen(q.b, [HNAME[p.i]])],
      [`Die anderen fallen weg. <b>${HNAME[p.f[0]]}:</b> ${q.nein[p.f[0]]} <b>${HNAME[p.f[1]]}:</b> ${q.nein[p.f[1]]}`, H.tafel('Vergleich', [[HNAME[p.i], 'passt', true], [HNAME[p.f[0]], 'passt weniger', false], [HNAME[p.f[1]], 'passt weniger', false]], { gelb: [0], b: 260 })],
      [`b) ${q.art} <b>${p.i < 2 ? 'formschlüssig' : 'kraftschlüssig'}</b>.`, q.schluss],
    ]);
  },

  rk36: (p: { cw: boolean }) => {
    const b: Bild = () => dreiScheiben(p.cw), v: Bild = () => dreiScheiben(p.cw, true), gross = p.cw ? 3 : 1, klein = p.cw ? 1 : 3;
    const u = 'im Uhrzeigersinn', g = 'im Gegenuhrzeigersinn';
    return E([
      ['Lege den Finger bei A auf den Riemen. Fahre in Pfeilrichtung weiter. Achte bei B und C: Liegt die Scheibe auf der Innenseite oder am Rücken?', b],
      ['So läuft der Riemen. Die orangen Pfeile an den Trumen zeigen die Richtung.', H.dreiLauf(b, p.cw)],
      [`a) B liegt am <b>Rücken</b> des Riemens. Der Riemen streift B auf der anderen Seite als A. Darum kehrt der Drehsinn um: <b>${p.cw ? g : u}</b>.`, H.dreiBogen(v, 2)],
      [`b) C liegt wie A auf der <b>Innenseite</b>. Darum dreht C gleich wie A: <b>${p.cw ? u : g}</b>.`, H.dreiBogen(H.dreiBogen(v, 1), 3)],
      [`c) A zieht den Riemen über <b>Trum ${gross}</b> zu sich. Dieses Trum schleppt B und C zusammen. In Trum 2 fehlt schon die Kraft für eine Scheibe. Trum ${klein} läuft von A weg und ist lose.`, H.dreiTrum(H.dreiLauf(b, p.cw), gross)],
      ['d) Auch der Rücken muss an B klemmen. Darum der Doppelkeilriemen: <b>Er hat auf beiden Seiten Keilflanken und treibt innen und aussen Scheiben an.</b> Breiter ist er nicht, und Zähne hat er auch nicht.', H.doppelkeil('flanken')],
      ['e) Gummi dehnt sich wie ein Gummiband. Den Zug halten <b>die Zugstränge aus Polyesterfasern in der Mitte</b>. Der Gummi hält sie in Form, das Gewebe schützt aussen.', H.doppelkeil('strang')],
    ]);
  },
};
