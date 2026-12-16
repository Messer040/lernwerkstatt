// Probeklausur «Führungen» im Stil der Klausur 3 Maschinentechnik. Der Lehrer baut die Tests aus Machine World (Elias 13.12.):
// darum Fragen entlang MW 4.2.1 (S. 115), 4.2.2 (Schmierung, S. 117–118), 4.2.4 (S. 126), 4.2.6 bis 4.2.8 (S. 128–130).
// Eigene Worte, eigene Werte, keine Tabellenwerte. Punkte im Aufgabentitel, total 30 P.
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, rfListe, rfLoesung, sauber, vierAus, W, type Aussage } from '../hilfe';
import * as M from '../mw-lager/bilder';
import * as B from './bilder';

const SRC = 'Probeklausur Führungen (Stil Klausur, nach Machine World 4.2)';
type X = [string, string];

const FORM = [
  { bild: () => B.fuehrungQuer('flach'), name: 'Flachführung', merk: 'Sie trägt viel, braucht aber Leisten gegen Abheben und Seitenspiel.', ein: 'schwerer Tisch einer Hobelmaschine' },
  { bild: () => B.fuehrungQuer('prisma'), name: 'Prismenführung', merk: 'Sie stellt sich durch das Gewicht von selbst nach.', ein: 'Bett einer Drehmaschine' },
  { bild: () => B.fuehrungQuer('schwalbe'), name: 'Schwalbenschwanzführung', merk: 'Ihre schrägen Seiten verhindern das Abheben.', ein: 'kleiner Oberschlitten einer Drehmaschine' },
  { bild: () => M.rollenfuehrung(), name: 'Rollenführung', merk: 'Sie ist einfach und genau, aber heikel zu montieren.', ein: 'leichter Wagen in einer Verpackungsanlage' },
];

/** MW S. 115, 128–129. */
const ALLGEMEIN: Aussage[] = [
  ['Eine Führung soll steif sein und wenig Spiel haben.', true, 'Nur so bleibt der Schlitten auch unter Last genau auf der Bahn.'],
  ['Eine Führung soll viel Reibung haben, damit der Schlitten nicht wegrutscht.', false, 'Gewünscht ist wenig Reibung. Festhalten ist die Aufgabe von Antrieb oder Klemmung.'],
  ['Ruckgleiten ist erwünscht, weil der Schlitten so genauer stehen bleibt.', false, 'Ruckgleiten macht genaue kleine Wege unmöglich.'],
  ['Eine Führung stützt Baugruppen gegeneinander ab und nimmt Kräfte auf.', true, 'Das ist die Grundaufgabe von Lagern und Führungen.'],
  ['Eine V-Führung kann auch kleine Querkräfte aufnehmen.', true, 'Die schrägen Flächen halten den Schlitten in der Mitte.'],
  ['Eine V-Führung verhindert, dass der Schlitten nach oben abhebt.', false, 'Sie ist oben offen. Nur das Gewicht hält den Schlitten unten.'],
  ['Mit einer Nachstellleiste gleicht man den Verschleiss aus.', true, 'Man schiebt die Leiste nach, bis das Spiel wieder klein ist.'],
  ['Eine Rollenführung eignet sich für grosse Kräfte von der Seite.', false, 'Seitlich trägt sie nur wenig.'],
];

/** MW S. 129–130. */
const WAELZ: Aussage[] = [
  ['Bei einer Wälzführung entfällt das Ruckgleiten beim Anfahren.', true, 'Beim Rollen sind Anfahr- und Laufreibung fast gleich gross.'],
  ['Als Wälzkörper dienen Kugeln, Zylinderrollen oder Nadeln.', true, 'Kugeln laufen leicht, Rollen und Nadeln tragen mehr.'],
  ['Führungswagen mit Kugelumlauf eignen sich nur für sehr kurze Wege.', false, 'Umgekehrt: Die Kugeln laufen im Kreis. Der Weg darf beliebig lang sein.'],
  ['Eine Kugelbüchse führt eine Welle in Längsrichtung.', true, 'Sie ist ein Kugellager für Hin- und Herbewegungen.'],
  ['In der Kugelbüchse tragen alle Kugeln gleichzeitig.', false, 'Nur die Kugeln in den offenen Bahnen berühren die Welle. Die anderen laufen zurück.'],
  ['Eine Wälzführung hat mehr Reibung als eine Gleitführung.', false, 'Rollen braucht viel weniger Kraft als Gleiten.'],
  ['Eine Kugelbüchse braucht wenig Wartung und wenig Schmierung.', true, 'Das ist ein Vorteil gegenüber der Gleitführung.'],
  ['Eine Wälzführung darf ganz ohne Schmierstoff laufen.', false, 'Etwas Fett oder Öl braucht sie gegen Verschleiss und Rost.'],
];

/** Was ist passiert, welche Leiste hilft? MW S. 128. */
const LEISTE = [
  { t: 'Beim Fräsen drückt eine Kraft den Schlitten nach oben.', nr: 0, name: 'Umgriffleiste', tun: 'Sie greift unter das Bett und hält den Schlitten unten.' },
  { t: 'Nach vielen Betriebsstunden wackelt der Schlitten nach links und rechts.', nr: 1, name: 'Nachstellleiste', tun: 'Sie wird mit der Schraube an das Bett geschoben, bis das Spiel weg ist.' },
];

const GEWINDE = [
  { t: 'Die Z-Achse einer Fräsmaschine soll schnell und auf 0,01 mm genau fahren. Der Motor hat eine Bremse.', kugel: true, g: 'Er läuft leicht, gleichmässig und ohne Umkehrspiel.', f: 'Ein Trapezgewinde hat Spiel und viel Reibung. Es wird bei schnellen Wegen warm.' },
  { t: 'Der Druckkopf eines 3D-Druckers soll oft die Richtung wechseln, ohne dass Spiel entsteht.', kugel: true, g: 'Er ist auch beim Umkehren der Richtung spielfrei.', f: 'Beim Umkehren legt sich beim Trapezgewinde zuerst die andere Flanke an. Das gibt Spiel.' },
  { t: 'Ein Wagenheber soll die Last halten, auch wenn niemand mehr dreht. Eine Bremse gibt es nicht.', kugel: false, g: 'Sie hemmt sich selbst. Die Last bleibt oben.', f: 'Ein Kugelgewinde rollt unter Last zurück. Es ist nicht selbsthemmend.' },
];

export const KLAUSUR: Task[] = sauber([
  // 1) Führungsformen (3 P), MW S. 128, Aufgabe 4.2.10
  task({
    id: 'fuk1', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Klausur 1: Führung benennen (3 P)',
    gen: () => ({ i: pick([0, 1, 2, 3]), o: ord(4, 4, 4) }),
    draw: (p) => FORM[p.i].bild(),
    text: () => 'Das Bild zeigt eine Führung im Querschnitt. a) Wie heisst sie? b) Welches Merkmal hat sie? c) Nennen Sie eine Anwendung.',
    asks: (p) => {
      const z = FORM[p.i], rest = FORM.filter((x) => x !== z);
      return [
        W('a) Name', p.o[0], z.name, rest.map((x) => [x.name, `${x.name}: ${x.merk}`] as X)),
        W('b) Merkmal', p.o[1], z.merk, rest.map((x) => [x.merk, `Das gilt für die ${x.name}.`] as X)),
        W('c) Anwendung', p.o[2], z.ein, rest.map((x) => [x.ein, `Dort passt die ${x.name} besser.`] as X)),
      ];
    },
    tipps: () => ['Schau die Berührflächen an: eben, V-förmig, schräg nach innen oder rund?', 'Kann man den Schlitten einfach nach oben abheben?'],
    loesung: (p) => { const z = FORM[p.i]; return [`a) ${z.name}.`, `b) ${z.merk}`, `c) Zum Beispiel: ${z.ein}.`]; },
  }),
  // 2) Anforderungen (4 P), MW S. 115 und 128
  task({
    id: 'fuk2', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 2: Anforderungen an Führungen (4 P)',
    gen: () => ({ i: vierAus(ALLGEMEIN) }),
    text: () => 'Beurteilen Sie die Aussagen zu Führungen mit «richtig» oder «falsch».',
    asks: (p) => rfListe(ALLGEMEIN, p.i),
    tipps: () => ['Eine gute Führung ist genau, steif und läuft leicht.', 'Überlege bei jeder Form: Was hält den Schlitten unten, was hält ihn seitlich?'],
    loesung: (p) => rfLoesung(ALLGEMEIN, p.i),
  }),
  // 3) Ruckgleiten (2 P), MW S. 117–118, 129, Aufgabe 4.2.15
  task({
    id: 'fuk3', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 3: Ruckgleiten (Stick-Slip) (2 P)',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => B.stickSlip(),
    text: () => 'Das Diagramm zeigt die Kraft beim langsamen Ziehen eines Schlittens. a) Was passiert an den Spitzen der Kurve? b) Bei welchen Führungen wird das Ruckgleiten vermieden?',
    asks: (p) => [
      W('a) Spitzen', p.o[0], 'Die Haftreibung ist überwunden, der Schlitten springt los.', [
        ['Die Gleitreibung ist am grössten, der Schlitten bleibt stehen.', 'An der Spitze endet das Haften. Danach gleitet der Schlitten mit kleinerer Kraft.'],
        ['Der Antrieb schaltet ab, der Schlitten rollt langsam aus.', 'Der Antrieb zieht immer gleichmässig weiter. Es wechseln Haften und Gleiten.'],
      ]),
      W('b) Vermieden bei', p.o[1], 'Wälzführungen und hydrostatischen Führungen', [
        ['Flachführungen und hydrodynamischen Führungen', 'Beide gleiten. Hydrodynamisch fehlt beim Anfahren der Öldruck: Es ruckelt.'],
        ['V-Führungen und trocken laufenden Führungen', 'Trocken ist die Haftreibung besonders gross. Die V-Form ändert daran nichts.'],
      ]),
    ],
    tipps: () => ['F_H ist die Haftreibung, F_G die Gleitreibung.', 'Wo berühren sich die Gleitflächen gar nicht, auch nicht im Stillstand?'],
    loesung: () => ['a) Die Kraft steigt, bis die Haftreibung überwunden ist. Dann springt der Schlitten los. Die Kraft sinkt und er bleibt wieder hängen.', 'b) Bei Wälzführungen (sie rollen) und bei hydrostatischer Schmierung (das Öl trägt schon im Stillstand).'],
  }),
  // 4) Leisten an der Flachführung (3 P), MW S. 128
  task({
    id: 'fuk4', karte: 'klausur', stufe: 2, familie: 'waswaere', src: SRC,
    title: 'Klausur 4: Leisten an der Flachführung (3 P)',
    gen: () => ({ i: pick([0, 1]), o: ord(3, 3) }),
    draw: () => M.flachUmgriff(),
    text: (p) => `Das Bild zeigt eine Flachführung mit zwei Leisten. ${LEISTE[p.i].t} a) Welche Leiste hilft hier? b) Wie heisst sie? c) Was macht sie?`,
    asks: (p) => {
      const z = LEISTE[p.i], a = LEISTE[1 - p.i];
      return [
        { kind: 'choice', k: 'a) Leiste', opts: ['Nummer 1', 'Nummer 2'], a: z.nr, why: [0, 1].map((j) => (j === z.nr ? undefined : `Nummer ${j + 1} ist die ${a.name}: ${a.tun}`)) },
        W('b) Name', p.o[0], z.name, [[a.name, `Die ${a.name} ist die andere Leiste: ${a.tun}`], ['Abstreifleiste', 'Ein Abstreifer sitzt am Ende des Schlittens und hält Späne fern.']]),
        W('c) Wirkung', p.o[1], z.tun, [[a.tun, `Das macht die ${a.name}.`], ['Sie leitet das Öl von der Pumpe zu den Gleitflächen.', 'Öl verteilen Schmiernuten und Schmiertaschen.']]),
      ];
    },
    tipps: () => ['In welche Richtung bewegt sich der Schlitten falsch: nach oben oder zur Seite?', 'Welche Leiste liegt genau in dieser Richtung an?'],
    loesung: (p) => [`a) Nummer ${LEISTE[p.i].nr + 1}.`, `b) ${LEISTE[p.i].name}.`, `c) ${LEISTE[p.i].tun}`, 'Merke: 1 = Umgriffleiste gegen das Abheben, 2 = Nachstellleiste gegen das Seitenspiel.'],
  }),
  // 5) Schwalbenschwanz (4 P), MW S. 128
  task({
    id: 'fuk5', karte: 'klausur', stufe: 3, familie: 'bild', src: SRC,
    title: 'Klausur 5: Schwalbenschwanzführung (4 P)',
    gen: () => ({ o: ord(3) }),
    draw: () => B.schwalbeNummern(),
    loesungsbild: () => B.fuehrungQuer('schwalbe', { kraefte: true }),
    text: () => 'Das Bild zeigt eine Schwalbenschwanzführung. Nennen Sie die Nummer: a) Fläche, die das Gewicht trägt. b) Fläche, die das Abheben verhindert. c) Teil, mit dem man das Spiel einstellt. d) Was geschieht mit dieser Führung nach langem Betrieb, und was tut man?',
    asks: (p) => {
      const N = ['1', '2', '3', '4'].map((x) => `Nummer ${x}`);
      const was = ['Nummer 1 ist die waagrechte Auflage. Sie trägt das Gewicht.', 'Nummer 2 ist die schräge Fläche. Sie hält den Schlitten unten.', 'Nummer 3 ist die Keilleiste. Sie stellt das Spiel ein.', 'Nummer 4 ist das Bett. Es steht fest.'];
      const q = (k: string, a: number) => ({ kind: 'choice' as const, k, opts: N, a, why: was.map((w, j) => (j === a ? undefined : w)) });
      return [
        q('a) Trägt das Gewicht', 0), q('b) Verhindert das Abheben', 1), q('c) Stellt das Spiel ein', 2),
        W('d) Nach langem Betrieb', p.o[0], 'Die Flächen nützen sich ab. Man schiebt die Leiste nach.', [
          ['Die Flächen dehnen sich aus. Man nimmt die Leiste heraus.', 'Verschleiss macht das Spiel grösser, nicht kleiner.'],
          ['Die Flächen stellen sich selbst nach. Man muss nichts tun.', 'Das gilt für die V-Führung. Hier braucht es die Leiste.'],
        ]),
      ];
    },
    tipps: () => ['Das Gewicht drückt senkrecht nach unten. Es liegt auf waagrechten Flächen.', 'Schlitten in Gedanken anheben: Wo stösst er an?', 'Die Leiste ist gelb gezeichnet.'],
    loesung: () => ['a) Nummer 1: Die waagrechten Flächen oben tragen das Gewicht.', 'b) Nummer 2: Die schrägen Seitenflächen verhindern das Abheben und halten seitlich.', 'c) Nummer 3: die Nachstellleiste (Keilleiste) mit Schraube.', 'd) Die Flächen nützen sich ab, das Spiel wird grösser. Man stellt die Leiste nach.'],
  }),
  // 6) Hydrodynamisch und hydrostatisch (3 P), MW S. 117–118, Aufgabe 4.2.14
  task({
    id: 'fuk6', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 6: Schmierung mit Öldruck (3 P)',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.schmierkeil(),
    loesungsbild: () => B.schmierkeil({ druck: true }),
    text: () => 'a) Welche Schmierung zeigt das Bild? b) Wann ist sie gefährdet? c) Welche Nachteile hat die andere Art, bei der eine Pumpe den Druck erzeugt?',
    asks: (p) => [
      W('a) Schmierung', p.o[0], 'hydrodynamisch: Die Bewegung erzeugt den Druck', [
        ['hydrostatisch: Die Bewegung erzeugt den Druck', 'Die Erklärung stimmt, der Name nicht. Statisch heisst: Druck schon im Stillstand.'],
        ['hydrodynamisch: Eine Pumpe erzeugt den Druck', 'Der Name stimmt, die Erklärung nicht. Mit Pumpe heisst sie hydrostatisch.'],
      ]),
      W('b) Gefährdet', p.o[1], 'beim Anfahren, weil der Öldruck noch fehlt', [
        ['bei schneller Fahrt, weil das Öl weggedrückt wird', 'Bei schneller Fahrt wird mehr Öl in den Keilspalt gezogen. Der Film trägt besser.'],
        ['im Stillstand, weil der Öldruck zu gross wird', 'Im Stillstand gibt es gar keinen Druck. Die Bewegung fehlt.'],
      ]),
      W('c) Nachteile', p.o[2], 'teuer und aufwendig: Pumpe, Filter, Tank, Leitungen', [
        ['ungenau und laut: Die Gleitflächen schlagen aufeinander', 'Die Flächen berühren sich nie. Diese Führung ist sehr genau.'],
        ['viel Verschleiss: Die Gleitflächen berühren sich dauernd', 'Der Ölfilm trennt die Flächen immer, auch im Stillstand.'],
      ]),
    ],
    tipps: () => ['«Dynamisch» kommt von Bewegung, «statisch» von Stillstand.', 'Was fehlt im ersten Moment, wenn die Bahn noch steht?', 'Was braucht es alles, damit eine Pumpe dauernd sauberes Öl liefert?'],
    loesung: () => ['a) Hydrodynamisch: Die Bewegung zieht Öl in den engen Keilspalt. Es staut sich, der Druck hebt den Schlitten an.', 'b) Beim Anfahren: Es gibt noch keinen Druck. Mischreibung und Ruckgleiten sind möglich.', 'c) Die hydrostatische Schmierung braucht eine teure Ölversorgung mit Pumpe, Filter, Tank, Leitungen und Drucküberwachung.'],
  }),
  // 7) Kugelbüchse (2 P), MW S. 129
  task({
    id: 'fuk7', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Klausur 7: Wälzführung auf der Welle (2 P)',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => B.kugelbuechse(),
    text: () => 'a) Wie heisst diese Führung? b) Welche Vorteile hat sie gegenüber einer Gleitführung?',
    asks: (p) => [
      W('a) Name', p.o[0], 'Kugelbüchse', [
        ['Rillenkugellager', 'Ein Rillenkugellager ist für Drehbewegungen. Hier fährt die Büchse längs auf der Welle.'],
        ['Kugelgewindetrieb', 'Ein Kugelgewindetrieb hat eine Spindel mit Gewinderillen. Hier ist die Welle glatt.'],
      ]),
      W('b) Vorteile', p.o[1], 'wenig Reibung, fast spielfrei, wenig Wartung', [
        ['viel Dämpfung, fast geräuschlos, keine Kugeln', 'Dämpfung und Ruhe sind Stärken der Gleitführung.'],
        ['viel Tragkraft, selbsthemmend, ohne Schmierung', 'Kugeln berühren nur in Punkten und rollen leicht. Selbsthemmung gibt es nicht.'],
      ]),
    ],
    tipps: () => ['Der Pfeil v zeigt die Bewegung: längs, nicht drehend.', 'Was ändert sich, wenn Kugeln rollen statt Flächen gleiten?'],
    loesung: () => ['a) Kugelbüchse: ein Kugellager für Längsbewegungen.', 'b) Geringe Reibung, praktisch spielfreie Führung und wenig Anspruch an Wartung und Schmierung.'],
  }),
  // 8) Wälzführungen (4 P), MW S. 129–130
  task({
    id: 'fuk8', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 8: Wälzführungen, richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(WAELZ) }),
    draw: () => M.umlaufwagen(),
    text: () => 'Das Bild zeigt einen Führungswagen auf seiner Schiene. Beurteilen Sie die Aussagen zu Wälzführungen mit «richtig» oder «falsch».',
    asks: (p) => rfListe(WAELZ, p.i),
    tipps: () => ['Verfolge im Bild den Weg einer Kugel.', 'Rollen oder gleiten: Was braucht weniger Kraft?'],
    loesung: (p) => rfLoesung(WAELZ, p.i),
  }),
  // 9) Kugelgewindetrieb rechnen (3 P), MW S. 126
  task({
    id: 'fuk9', karte: 'klausur', stufe: 2, familie: 'umgekehrt', src: SRC,
    title: 'Klausur 9: Vorschub mit Kugelgewindetrieb (3 P)',
    gen: () => ({ P: pick([5, 10, 20]), n: pick([400, 600, 900, 1200]), z: pick([24, 36, 45, 60]) }),
    draw: (p) => B.kugelgewinde({ P: `P = ${p.P}` }),
    text: (p) => `Ein Maschinentisch soll mit ${v(`v_f = ${fmt((p.n * p.P) / 1000)} m/min`)} fahren. Die Spindel hat die Steigung ${l(`P = ${p.P} mm`)}. a) Welche Drehzahl braucht die Spindel? b) Wie viele Umdrehungen macht sie auf dem Weg ${l(`s = ${p.z * p.P} mm`)}? c) Wie lange dauert dieser Weg?`,
    asks: (p) => [{ k: 'a) n', unit: '1/min', v: p.n }, { k: 'b) Umdrehungen', unit: '', v: p.z, exakt: true }, { k: 'c) t', unit: 's', v: (60 * p.z) / p.n }],
    fehler: (p) => [
      { ask: 0, v: p.n / 1000, msg: 'Rechne v_f zuerst in mm/min um: mal 1000.' },
      { ask: 0, v: ((p.n * p.P) / 1000) * p.P, msg: 'Teile v_f durch die Steigung. Nicht multiplizieren.' },
      { ask: 2, v: p.z / p.n, msg: 'Das sind Minuten. Mal 60 gibt Sekunden.' },
    ],
    tipps: () => ['Bei einer Umdrehung fährt der Tisch um eine Steigung P.', 'v_f = n · P. Stelle nach n um und rechne v_f in mm/min.', 'Zeit = Umdrehungen : Drehzahl. Das Resultat ist in Minuten.'],
    loesung: (p) => [
      `a) ${eq(`${v('n')} = ${v('v_f')} : ${l('P')} = ${fmt(p.n * p.P)} mm/min : ${p.P} mm = ${v(`${fmt(p.n)} 1/min`)}`)}`,
      `b) ${eq(`z = ${l('s')} : ${l('P')} = ${p.z * p.P} mm : ${p.P} mm = ${p.z}`)}`,
      `c) ${eq(`t = z : ${v('n')} = ${p.z} : ${fmt(p.n)} 1/min = ${fmt(p.z / p.n, 4)} min = ${fmt((60 * p.z) / p.n, 2)} s`)}`,
    ],
  }),
  // 10) Kugel- oder Trapezgewinde (2 P), MW S. 126 und Aufgabe 4.2.13
  task({
    id: 'fuk10', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 10: Kugel- oder Trapezgewinde? (2 P)',
    gen: () => ({ i: pick([0, 1, 2]), o: ord(3) }),
    text: (p) => `${GEWINDE[p.i].t} a) Welchen Antrieb wählen Sie? b) Begründen Sie.`,
    asks: (p) => {
      const z = GEWINDE[p.i], a = GEWINDE.find((x) => x.kugel !== z.kugel)!;
      return [
        { kind: 'choice', k: 'a) Antrieb', opts: ['Kugelgewindetrieb', 'Trapezgewindespindel'], a: z.kugel ? 0 : 1, why: z.kugel ? [undefined, z.f] : [z.f, undefined] },
        W('b) Begründung', p.o[0], z.g, [
          [a.g, z.kugel ? 'Selbsthemmung hat das Trapezgewinde. Hier ist sie nicht gefragt.' : 'Das kann der Kugelgewindetrieb. Hier ist etwas anderes wichtig: Die Last muss halten.'],
          ['Er ist billiger und braucht gar keinen Schmierstoff.', 'Beide Gewinde brauchen Schmierstoff. Der Preis löst das Problem hier nicht.'],
        ].map(([x, w]) => [x.replace(/^(Er|Sie) /, z.kugel ? 'Er ' : 'Sie '), w] as X)),
      ];
    },
    tipps: () => ['Was ist hier wichtiger: leicht und genau laufen oder die Last halten?', 'Rollreibung ist klein. Was passiert dann mit einer Last, wenn der Motor aus ist?'],
    loesung: (p) => { const z = GEWINDE[p.i]; return [`a) ${z.kugel ? 'Kugelgewindetrieb' : 'Trapezgewindespindel'}.`, `b) ${z.g}`, z.f]; },
  }),
]);
