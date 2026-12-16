// Probeklausur «Wellen und Achsen» im Stil der Klausur 1 Maschinentechnik. Der Lehrer baut die Tests aus Machine World (Elias 13.12.):
// darum Fragen entlang MW 4.1.1 und 4.1.2 (S. 108–114). Eigene Worte, eigene Werte, keine Tabellenwerte. Punkte im Aufgabentitel, total 30 P.
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, rfListe, rfLoesung, sauber, vierAus, W, type Aussage } from '../hilfe';
import * as B from './bilder';

const SRC = 'Probeklausur Wellen und Achsen (Stil Klausur, nach Machine World 4.1)';
type X = [string, string];

const ART = ['Welle', 'feststehende Achse', 'umlaufende Achse'];
/** Bauteil, Art (Nummer in ART), Begründung. */
const TEIL: [string, number, string][] = [
  ['Antrieb vom Motor zum Sägeblatt einer Kreissäge', 0, 'Das Teil dreht und bringt das Drehmoment zum Sägeblatt.'],
  ['Kardanantrieb eines Lastwagens', 0, 'Das Teil dreht und bringt das Drehmoment zur Hinterachse.'],
  ['Spindel einer Bohrmaschine', 0, 'Das Teil dreht und bringt das Drehmoment zum Bohrer.'],
  ['Velo-Vorderrad: Teil, das in der Gabel klemmt', 1, 'Das Teil ist in der Gabel festgeklemmt. Nur das Rad dreht.'],
  ['Laufrolle eines Möbels: Stift durch die Rolle', 1, 'Der Stift steht still. Die Rolle dreht lose auf ihm.'],
  ['Umlenkrolle am Kran: Bolzen im Gestell', 1, 'Der Bolzen steht still und trägt die drehende Rolle.'],
  ['Radsatz eines Güterwagens: Räder aufgepresst', 2, 'Die Räder sitzen fest. Das Teil dreht mit, überträgt aber kein Drehmoment.'],
  ['Rollwagen ohne Antrieb: Räder fest verbunden', 2, 'Das Teil dreht mit den Rädern, treibt aber nichts an.'],
];

/** MW S. 108–114. */
const AUSSAGEN: Aussage[] = [
  ['Eine Welle wird auf Torsion und auf Biegung beansprucht.', true, 'Das Drehmoment verdreht sie. Räder und Riemen biegen sie.'],
  ['Eine Achse überträgt ein Drehmoment, eine Welle nicht.', false, 'Umgekehrt: Die Welle überträgt das Drehmoment. Die Achse trägt nur.'],
  ['Alle Achsen stehen still.', false, 'Es gibt auch umlaufende Achsen. Sie drehen mit den festsitzenden Rädern.'],
  ['Eine feststehende Achse trägt mehr als eine gleich dicke umlaufende Achse.', true, 'Die umlaufende Achse wird wechselnd gebogen. Das ermüdet den Werkstoff stärker.'],
  ['Ein Gelenkbolzen ist eine kurze Achse. Er wird auf Biegung und Abscherung beansprucht.', true, 'Er verbindet Teile gelenkig. Ein Beispiel ist der Kolbenbolzen.'],
  ['Eine biegsame Welle darf man in beide Drehrichtungen gleich stark belasten.', false, 'Die äusserste Drahtlage ist nur in eine Richtung gewickelt. Nur in einer Drehrichtung zieht sie sich zu.'],
  ['Eine biegsame Welle eignet sich für kleine Drehmomente.', true, 'Sie besteht aus gewickelten Stahldrähten und verdreht sich leicht.'],
  ['Den Teil einer Welle, der im Lager sitzt, nennt man Zapfen.', true, 'Nach der Lage unterscheidet man Stirnzapfen und Halszapfen.'],
  ['Eine Hohlwelle ist immer viel schwächer als eine gleich dicke Vollwelle.', false, 'Bei einer üblichen Bohrung verliert sie nur wenig Festigkeit, ist aber viel leichter.'],
];

const FALL = ['Fall I: statisch', 'Fall II: dynamisch schwellend', 'Fall III: dynamisch wechselnd'];
const FALL_TEXT = ['Die Kraft bleibt gleich gross.', 'Die Kraft schwankt zwischen null und einem Höchstwert.', 'Die Kraft wechselt zwischen Plus und Minus.'];
const FALL_BSP = ['Säule unter einem Dach', 'feststehende Achse am Velo-Vorderrad', 'umlaufende Achse am Güterwagen'];

const BEDARF: [string, string, string][] = [
  ['Eine Hubbewegung wird in eine Drehbewegung umgewandelt.', 'Kurbelwelle', 'Der Kolben drückt über die Pleuelstange auf den versetzten Zapfen.'],
  ['Die Ein- und Auslassventile eines Motors werden gesteuert.', 'Nockenwelle', 'Die Nocken drücken die Ventile im richtigen Moment auf.'],
  ['Zwei Wellen fluchten nicht und verschieben sich zueinander.', 'Gelenkwelle', 'Die Gelenke gleichen den Winkel aus, das Schiebestück die Länge.'],
  ['Ein kleines Handwerkzeug wird über einen beweglichen Schlauch angetrieben.', 'Biegsame Welle', 'Sie folgt jeder Bewegung der Hand.'],
  ['Die Welle soll leicht sein und trotzdem fast gleich viel aushalten.', 'Hohlwelle', 'Innen trägt der Werkstoff kaum mit. Man kann ihn weglassen.'],
];

const FORM: [string, string, string][] = [
  ['Der Zapfen dreht dauernd in einem Gleitlager.', 'Zylindrischer Zapfen', 'Er ist ein Laufzapfen: überall gleich dick, dreht gut im Lager.'],
  ['Auf dem Zapfen sitzt eine Nabe fest und genau in der Mitte.', 'Kegelzapfen', 'Er ist ein Ruhezapfen: Der Kegel zentriert und klemmt.'],
  ['Das Teil auf dem Zapfen soll in alle Richtungen schwenken.', 'Kugelzapfen', 'Die Kugel lässt sich in der Pfanne nach allen Seiten bewegen.'],
];

const K4: B.Kerbe[] = ['glatt', 'rund', 'scharf', 'riss'];
const ABCD = ['A', 'B', 'C', 'D'];

export const KLAUSUR: Task[] = sauber([
  // 1) Welle oder Achse (3 P), MW S. 108 und 113
  task({
    id: 'wk1', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 1: Welle oder Achse? (3 P)',
    gen: () => ({ i: mischen([...TEIL.keys()]).slice(0, 3) }),
    text: () => 'Bestimmen Sie für jedes Beispiel: Welle, feststehende Achse oder umlaufende Achse?',
    asks: (p) => p.i.map((i, n) => {
      const [name, a, g] = TEIL[i];
      return { kind: 'choice' as const, k: `${'abc'[n]}) ${name}`, opts: ART, a, why: ART.map((_, j) => (j === a ? undefined : g)) };
    }),
    tipps: () => ['Frage 1: Wird ein Drehmoment weitergeleitet? Dann ist es eine Welle.', 'Frage 2 bei Achsen: Dreht das Teil mit oder steht es still?'],
    loesung: (p) => p.i.map((i, n) => `${'abc'[n]}) ${TEIL[i][0]}: ${ART[TEIL[i][1]]}. ${TEIL[i][2]}`),
  }),
  // 2) Aussagen (4 P)
  task({
    id: 'wk2', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 2: Wellen und Achsen, richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(AUSSAGEN) }),
    text: () => 'Beurteilen Sie die Aussagen mit «richtig» oder «falsch».',
    asks: (p) => rfListe(AUSSAGEN, p.i),
    tipps: () => ['Welle = Drehmoment und Biegung. Achse = nur tragen.', 'Was wechselt, wenn sich ein belastetes Teil dreht?'],
    loesung: (p) => rfLoesung(AUSSAGEN, p.i),
  }),
  // 3) Belastungsfälle (3 P), MW S. 110, Aufgabe 4.1.1
  task({
    id: 'wk3', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Klausur 3: Belastungsfall bestimmen (3 P)',
    gen: () => ({ f: pick([0, 1, 2]), o: ord(3, 3) }),
    draw: (p) => B.lastfall((p.f + 1) as 1 | 2 | 3),
    text: () => 'Das Diagramm zeigt den Verlauf einer Kraft über der Zeit. a) Welcher Belastungsfall ist es? b) Wie verhält sich die Kraft? c) Nennen Sie ein Beispiel.',
    asks: (p) => [
      { kind: 'choice', k: 'a) Belastungsfall', opts: FALL, a: p.f, why: FALL.map((_, j) => (j === p.f ? undefined : `Bei Fall ${['I', 'II', 'III'][j]} gilt: ${FALL_TEXT[j]}`)) },
      W('b) Verhalten', p.o[0], FALL_TEXT[p.f], [0, 1, 2].filter((j) => j !== p.f).map((j) => [FALL_TEXT[j], `Das ist ${FALL[j]}.`] as X)),
      W('c) Beispiel', p.o[1], FALL_BSP[p.f], [0, 1, 2].filter((j) => j !== p.f).map((j) => [FALL_BSP[j], `Das ist ein Beispiel für ${FALL[j]}.`] as X)),
    ],
    tipps: () => ['Bleibt die Linie gerade, berührt sie die Nulllinie oder geht sie darunter?', 'Unter der Nulllinie heisst: Die Kraft wirkt in die Gegenrichtung.'],
    loesung: (p) => [`a) ${FALL[p.f]}.`, `b) ${FALL_TEXT[p.f]}`, `c) ${FALL_BSP[p.f]}.`],
  }),
  // 4) Kerben (3 P), MW S. 110 und 114, Aufgaben 4.1.2 und 4.1.4
  task({
    id: 'wk4', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 4: Kerbwirkung (3 P)',
    gen: () => ({ r: mischen(K4), o: ord(3) }),
    draw: (p) => B.kerben(p.r),
    text: () => 'Vier Wellen sind gleich belastet. a) Welche bricht am ehesten? b) Welche der drei gekerbten Wellen hat die kleinste Kerbwirkung? c) Was passiert mit den Kraftlinien an einer Kerbe?',
    asks: (p) => {
      const q = (k: string, ziel: B.Kerbe, w: Record<string, string>) => ({ kind: 'choice' as const, k, opts: ABCD, a: p.r.indexOf(ziel), why: p.r.map((x) => (x === ziel ? undefined : w[x])) });
      return [
        q('a) Grösste Gefahr', 'riss', { glatt: 'Ohne Kerbe laufen die Kraftlinien ungestört. Das ist der beste Fall.', rund: 'Die Rundung lenkt die Kraftlinien sanft um.', scharf: 'Scharfe Ecken sind schlecht. Ein feiner Anriss ist aber noch viel spitzer.' }),
        q('b) Kleinste Kerbwirkung', 'rund', { glatt: 'Diese Welle hat gar keine Kerbe. Gefragt ist eine der gekerbten Wellen.', scharf: 'An den scharfen Ecken drängen sich die Kraftlinien zusammen.', riss: 'Ein Anriss ist die schlimmste Kerbe.' }),
        W('c) Kraftlinien', p.o[0], 'Sie drängen sich zusammen, die Spannung steigt.', [
          ['Sie laufen auseinander, die Spannung sinkt.', 'An der Kerbe ist weniger Platz. Die Linien rücken näher zusammen.'],
          ['Sie laufen gerade weiter, die Spannung bleibt.', 'Durch die Kerbe kann keine Kraft fliessen. Die Linien müssen ausweichen.'],
        ]),
      ];
    },
    tipps: () => ['Je spitzer die Kerbe, desto grösser die Spannung an ihrer Spitze.', 'Stell dir Wasser vor, das um ein Hindernis fliesst.'],
    loesung: (p) => [`a) ${ABCD[p.r.indexOf('riss')]}: Der feine Anriss ist die spitzeste Kerbe.`, `b) ${ABCD[p.r.indexOf('rund')]}: Die Rundung lenkt die Kraftlinien sanft um.`, 'c) Die Kraftlinien werden verdichtet. Dort entsteht eine Spannungsspitze.'],
  }),
  // 5) Axiale Sicherung (2 P), MW S. 109–110
  task({
    id: 'wk5', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 5: Welle axial sichern (2 P)',
    gen: () => ({ o: ord(3, 3) }),
    text: () => 'Eine Welle soll gegen axiales Verschieben gesichert werden. a) Welche Reihe nennt nur passende Mittel? b) Warum soll die Nut für einen Sicherungsring am Wellenende liegen?',
    asks: (p) => [
      W('a) Mittel', p.o[0], 'Wellenschulter, Distanzhülse, Nutmutter', [
        ['Passfeder, Schmiernut, Filzring', 'Die Passfeder überträgt das Drehmoment. Nut und Filzring gehören zu Schmierung und Dichtung.'],
        ['Wellenschulter, Passfeder, Keilriemen', 'Nur die Wellenschulter passt. Passfeder und Riemen übertragen das Drehmoment.'],
      ]),
      W('b) Nut am Wellenende', p.o[1], 'Die Nut ist eine scharfe Kerbe. Dort ist die Welle kaum belastet.', [
        ['Die Nut ist sehr breit. Dort ist am meisten Platz für das Werkzeug.', 'Die Nut ist schmal. Es geht um die Festigkeit, nicht um den Platz.'],
        ['Die Nut füllt sich mit Öl. Dort kann das Öl am besten ablaufen.', 'Mit Öl hat die Nut nichts zu tun. Ihre scharfen Ecken sind das Problem.'],
      ]),
    ],
    tipps: () => ['Axial heisst: längs der Welle.', 'Was passiert an einer schmalen Nut mit scharfen Ecken?'],
    loesung: () => ['a) Wellenschulter, Distanzhülse, Sicherungsring, Sicherungsscheibe oder Nutmutter.', 'b) Die Nut ist schmal und scharfkantig: grosse Kerbwirkung. Darum gehört sie in den unbelasteten Teil der Welle.'],
  }),
  // 6) Zapfen (3 P), MW S. 109
  task({
    id: 'wk6', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 6: Zapfen (3 P)',
    gen: () => ({ n: pick([0, 1]), f: pick([0, 1, 2]), o: ord(3, 3, 3) }),
    draw: () => B.zapfenWelle(),
    text: (p) => `a) Wie heisst der Zapfen ${p.n + 1} im Bild? b) Wie heisst ein Zapfen, der nur quer zur Welle belastet wird? c) ${FORM[p.f][0]} Welche Form wählen Sie?`,
    asks: (p) => {
      const Z: X[] = [['Stirnzapfen', 'Ein Stirnzapfen liegt am Ende der Welle.'], ['Halszapfen', 'Beim Halszapfen geht die Welle auf beiden Seiten weiter.']];
      return [
        W('a) Lage', p.o[0], Z[p.n][0], [Z[1 - p.n], ['Kurbelzapfen', 'Ein Kurbelzapfen liegt neben der Mittellinie der Welle.']]),
        W('b) Kraftrichtung', p.o[1], 'Tragzapfen', [['Stützzapfen', 'Der Stützzapfen nimmt Kräfte längs der Welle auf.'], ['Ruhezapfen', 'Ruhezapfen nennt man einen Kegelzapfen, auf dem ein Teil fest sitzt.']]),
        W('c) Form', p.o[2], FORM[p.f][1], FORM.filter((_, j) => j !== p.f).map((x) => [x[1], `${x[1]}: ${x[2]}`] as X)),
      ];
    },
    tipps: () => ['Stirn = ganz vorne. Hals = dazwischen.', 'Tragen: quer zur Welle. Stützen: längs der Welle.', 'Drehen, festsitzen oder schwenken?'],
    loesung: (p) => [`a) ${['Stirnzapfen: am Ende der Welle', 'Halszapfen: Die Welle geht auf beiden Seiten weiter'][p.n]}.`, 'b) Tragzapfen (Radialkraft). Der Stützzapfen nimmt Axialkraft auf.', `c) ${FORM[p.f][1]}. ${FORM[p.f][2]}`],
  }),
  // 7) Wellenarten (3 P), MW S. 111–112
  task({
    id: 'wk7', karte: 'klausur', stufe: 2, familie: 'waswaere', src: SRC,
    title: 'Klausur 7: Wellenarten zuordnen (3 P)',
    gen: () => ({ i: mischen([...BEDARF.keys()]).slice(0, 3) }),
    text: () => 'Wählen Sie für jede Aufgabe die passende Welle.',
    asks: (p) => p.i.map((i, n) => ({
      kind: 'choice' as const, k: `${'abc'[n]}) ${BEDARF[i][0]}`, opts: BEDARF.map((x) => x[1]), a: i,
      why: BEDARF.map((x, j) => (j === i ? undefined : `${x[1]}: ${x[2]}`)),
    })),
    tipps: () => ['Was muss die Welle können: umwandeln, steuern, abwinkeln, biegen oder leicht sein?', 'Der Name sagt oft schon, was die Welle besonders macht.'],
    loesung: (p) => p.i.map((i, n) => `${'abc'[n]}) ${BEDARF[i][1]}. ${BEDARF[i][2]}`),
  }),
  // 8) Gelenkwelle (2 P), MW S. 112, Aufgabe 4.1.7
  task({
    id: 'wk8', karte: 'klausur', stufe: 2, familie: 'waswaere', src: SRC,
    title: 'Klausur 8: Gelenkwelle mit Schiebestück (2 P)',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => B.gelenkwelle({ teleskop: true }),
    text: () => 'Das Bild zeigt eine Gelenkwelle in einem Fahrzeug. a) Welche Aufgabe haben die zwei Gelenke? b) Was passiert beim Einfedern, wenn das Schiebestück (Teleskopstück) fehlt?',
    asks: (p) => [
      W('a) Gelenke', p.o[0], 'Sie gleichen den Winkel zwischen den Wellen aus.', [
        ['Sie gleichen die Länge zwischen den Wellen aus.', 'Die Länge gleicht das Schiebestück aus, nicht das Gelenk.'],
        ['Sie gleichen die Drehzahl zwischen den Wellen an.', 'Beide Wellen machen gleich viele Umdrehungen. Angleichen muss man nichts.'],
      ]),
      W('b) Ohne Schiebestück', p.o[1], 'Die Länge passt nicht mehr. Grosse Axialkräfte drücken auf Lager und Gelenke.', [
        ['Die Welle dreht leer. Sie überträgt kein Drehmoment mehr auf die Hinterachse.', 'Das Drehmoment geht weiter durch. Das Problem ist die Länge.'],
        ['Die Welle dreht schneller. Der Motor wird dadurch beim Einfedern überlastet.', 'Die Drehzahl gibt der Motor vor. Das Schiebestück ändert sie nicht.'],
      ]),
    ],
    tipps: () => ['Die Achse federt nach oben. Was ändert sich: Winkel, Abstand oder beides?', 'Ein starrer Stab zwischen zwei Punkten kann nicht länger werden.'],
    loesung: () => ['a) Die Gelenke verbinden Wellen, die nicht fluchten. Der Winkel darf sich ändern.', 'b) Beim Einfedern ändert sich der Abstand der Gelenke. Das Schiebestück gleicht ihn aus. Ohne Schiebestück gibt es grosse Axialkräfte auf Lager und Gelenke.'],
  }),
  // 9) Hohlwelle rechnen (4 P), MW S. 111 und 114, Aufgabe 4.1.6. Dichte Stahl 7,85 kg/dm³: TB S. 125
  task({
    id: 'wk9', karte: 'klausur', stufe: 3, familie: 'rechnen', src: SRC,
    title: 'Klausur 9: Masse der Hohlwelle (4 P)',
    gen: () => ({ ...pick([{ D: 50, d: 30 }, { D: 60, d: 36 }, { D: 80, d: 40 }, { D: 40, d: 20 }, { D: 100, d: 60 }]), L: pick([400, 500, 800, 1000]), o: ord(3) }),
    draw: (p) => B.querschnitte({ D: `D = ${p.D}`, d: `d = ${p.d}` }),
    text: (p) => `Eine Vollwelle aus Stahl mit ${l(`D = ${p.D} mm`)} und der Länge ${l(`L = ${p.L} mm`)} wird ausgebohrt: ${l(`d = ${p.d} mm`)}. Dichte ρ = 7,85 kg/dm³. a) Welche Masse hat die Vollwelle? b) Wie viele kg spart die Bohrung? c) Warum ist die Hohlwelle trotzdem fast gleich fest?`,
    asks: (p) => [
      { k: 'a) Masse Vollwelle', unit: 'kg', v: (Math.PI / 4) * p.D ** 2 * p.L * 7.85e-6, d: 2 },
      { k: 'b) Ersparnis', unit: 'kg', v: (Math.PI / 4) * p.d ** 2 * p.L * 7.85e-6, d: 2 },
      W('c) Begründung', p.o[0], 'Die Spannung ist aussen am grössten. Innen trägt der Werkstoff wenig.', [
        ['Die Spannung ist innen am grössten. Aussen trägt der Werkstoff wenig.', 'Umgekehrt: Bei Torsion und Biegung ist die Spannung am Rand am grössten.'],
        ['Die Spannung ist überall gleich. Die Bohrung macht den Stahl härter.', 'In der Mitte ist die Spannung null. Bohren ändert die Härte nicht.'],
      ]),
    ],
    fehler: (p) => [
      { ask: 0, v: Math.PI * p.D ** 2 * p.L * 7.85e-6, msg: 'Du hast den Durchmesser als Radius genommen. Fläche = π · D² : 4.' },
      { ask: 1, v: (Math.PI / 4) * (p.D ** 2 - p.d ** 2) * p.L * 7.85e-6, msg: 'Das ist die Masse der Hohlwelle. Gefragt ist, wie viel wegfällt.' },
      ...(p.D === 2 * p.d ? [] : [{ ask: 1, v: (Math.PI / 4) * (p.D - p.d) ** 2 * p.L * 7.85e-6, msg: 'Nimm den Bohrungsdurchmesser d, nicht die Differenz D − d.' }]),
    ],
    tipps: () => ['Masse = Volumen · Dichte. Rechne in dm: 100 mm = 1 dm.', 'Es fällt genau der Zylinder mit dem Durchmesser d weg.', 'Wo ist die Spannung bei Torsion null?'],
    loesung: (p) => {
      const m = (x: number) => (Math.PI / 4) * x ** 2 * p.L * 7.85e-6, dm = (x: number) => fmt(x / 100, 2);
      return [
        eq('m = π · D² : 4 · L · ρ'),
        `a) ${eq(`m = π · (${dm(p.D)} dm)² : 4 · ${dm(p.L)} dm · 7,85 kg/dm³ = ${fmt(m(p.D), 2)} kg`)}`,
        `b) ${eq(`m = π · (${dm(p.d)} dm)² : 4 · ${dm(p.L)} dm · 7,85 kg/dm³ = ${fmt(m(p.d), 2)} kg`)}. Das sind ${fmt((p.d / p.D) ** 2 * 100, 0)} % weniger Masse.`,
        'c) Bei Torsion und Biegung ist die Spannung aussen am grössten und in der Mitte null. Der Werkstoff in der Mitte trägt kaum mit.',
      ];
    },
  }),
  // 10) Kurbelwelle (3 P), MW S. 109 und 111
  task({
    id: 'wk10', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 10: Kurbelwelle (3 P)',
    gen: () => ({ o: ord(3) }),
    draw: () => B.kurbelwelle(),
    text: () => 'Das Bild zeigt eine Kurbelwelle. a) An welcher Nummer greift die Pleuelstange an? b) Welche Nummer läuft im Lager des Gehäuses? c) Welche Aufgabe hat die Kurbelwelle in einem Motor?',
    asks: (p) => {
      const w = ['Nummer 1 ist der Kurbelwellenzapfen. Er liegt auf der Drehachse und läuft im Gehäuselager.', 'Nummer 2 ist die Wange. Sie verbindet die Zapfen.', 'Nummer 3 ist der Kurbelzapfen. Er liegt versetzt und kreist um die Drehachse.'];
      const q = (k: string, a: number) => ({ kind: 'choice' as const, k, opts: ['Nummer 1', 'Nummer 2', 'Nummer 3'], a, why: w.map((x, j) => (j === a ? undefined : x)) });
      return [
        q('a) Pleuelstange', 2), q('b) Lager im Gehäuse', 0),
        W('c) Aufgabe', p.o[0], 'Sie macht aus der Hubbewegung eine Drehbewegung.', [
          ['Sie macht aus der Drehbewegung eine Hubbewegung.', 'So arbeitet sie in einem Kolbenverdichter. Im Motor treibt der Kolben die Welle an.'],
          ['Sie öffnet und schliesst die Ein- und Auslassventile.', 'Das macht die Nockenwelle.'],
        ]),
      ];
    },
    tipps: () => ['Welche Teile liegen auf der Drehachse, welche daneben?', 'Im Motor: Wer treibt wen an, der Kolben die Welle oder die Welle den Kolben?'],
    loesung: () => ['a) Nummer 3, der Kurbelzapfen.', 'b) Nummer 1, der Kurbelwellenzapfen. Nummer 2 ist die Wange.', 'c) Die Kurbelwelle wandelt die geradlinige Bewegung des Kolbens in eine Drehbewegung um.'],
  }),
]);
