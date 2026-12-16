// Probeklausur «Riemen und Ketten» im Stil der Klausuren Maschinentechnik. Der Lehrer baut die Tests aus Machine World
// (Elias 13.12.): darum Wissensfragen entlang MW 4.3 und 4.4 (S. 133–142). Eigene Worte, eigene Werte.
// Punkte im Aufgabentitel, total 30 P.
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, RF, sauber, W } from '../hilfe';
import * as B from './bilder';

const SRC = 'Probeklausur Riemen und Ketten (Stil Klausur, nach Machine World 4.3 und 4.4)';
type A3 = [string, boolean, string][];

/** Vier zufällige Aussagen, mindestens eine richtige und eine falsche. */
const vierAus = (a: A3) => {
  for (;;) {
    const idx = mischen([...a.keys()]).slice(0, 4), w = idx.filter((i) => a[i][1]).length;
    if (w > 0 && w < 4) return idx;
  }
};
const rfListe = (a: A3, idx: number[]) => idx.map((i, n) => RF(`${'abcd'[n]}) ${a[i][0]}`, a[i][1], a[i][2]));
const rfLoesung = (a: A3, idx: number[]) => idx.map((i) => `${a[i][1] ? 'Richtig' : 'Falsch'}: ${a[i][0]} ${a[i][2]}`);

/** MW S. 134–136: Schlupf, Spannen, Flach- und Keilriemen. */
const RIEMEN: A3 = [
  ['Der Dehnungsschlupf beträgt höchstens 2 bis 3 %.', true, 'Der Riemen ist im Zugtrum stärker gedehnt. Darum läuft die getriebene Scheibe etwas langsamer.'],
  ['Durch den Dehnungsschlupf dreht die getriebene Scheibe schneller als berechnet.', false, 'Sie dreht etwas langsamer, höchstens 2 bis 3 %.'],
  ['Der Riemenspanner sitzt im Leertrum.', true, 'Dort ist die Kraft klein. Er hält die Spannung gleich und dämpft Schwingungen.'],
  ['Der Riemenspanner sitzt im Zugtrum.', false, 'Er gehört ins Leertrum. Im Zugtrum müsste er gegen die grosse Kraft drücken.'],
  ['Je stärker der Riemen gespannt ist, desto mehr werden die Lager belastet.', true, 'Die Spannkraft zieht an beiden Wellen. Die Lager müssen sie aufnehmen.'],
  ['Eine gewölbte Scheibe hält den Flachriemen in der Mitte.', true, 'Der Riemen zentriert sich durch die Wölbung selbst.'],
  ['Der Keilriemen liegt am Grund der Rille auf.', false, 'Er liegt nur an den Flanken an. Am Grund bleibt ein Spalt.'],
  ['Walkverluste entstehen, weil der Riemen beim Lauf verformt wird.', true, 'Das ständige Biegen braucht Kraft und macht den Riemen warm.'],
  ['Ein Rundriemen arbeitet formschlüssig.', false, 'Flach-, Rund- und Keilriemen sind kraftschlüssig. Formschlüssig ist nur der Zahnriemen.'],
];

/** MW S. 139–141: Kettentrieb. */
const KETTE: A3 = [
  ['Ein Kettentrieb läuft ohne Schlupf und hat einen Wirkungsgrad von etwa 98 %.', true, 'Die Glieder greifen formschlüssig in die Zähne.'],
  ['Ein Kettentrieb hat Dehnungsschlupf wie ein Flachriemen.', false, 'Die Kette greift formschlüssig in die Zähne. Es gibt keinen Schlupf.'],
  ['Eine Kette kann mehrere Wellen mit grossem Abstand antreiben.', true, 'Das ist ein Vorteil gegenüber einem einfachen Zahnradpaar.'],
  ['Eine zu lose Kette rasselt und nützt sich und die Räder schneller ab.', true, 'Darum hält ein Kettenspanner sie immer leicht gespannt.'],
  ['Eine ungerade Zähnezahl am treibenden Rad verteilt den Verschleiss gleichmässiger.', true, 'So treffen nicht immer die gleichen Zähne und Rollen zusammen.'],
  ['Für grössere Kräfte nimmt man Mehrfachketten.', true, 'Mehrere Stränge nebeneinander teilen sich die Kraft.'],
  ['Eine Kette dämpft Schwingungen besser als ein Riemen.', false, 'Stahl gibt kaum nach. Der elastische Riemen dämpft besser.'],
  ['Eine Kette braucht keine Schmierung.', false, 'Bolzen, Büchsen und Rollen gleiten aufeinander. Darum muss man sie schmieren.'],
  ['Bei der Rollenkette rollt eine drehbare Rolle auf der Zahnflanke ab.', true, 'So gibt es wenig Reibung und einen ruhigen Lauf.'],
];

const TEIL: [string, string][] = [['Aussenlasche', 'Vergütungsstahl'], ['Innenlasche', 'Vergütungsstahl'], ['Kettenbolzen', 'legierter Einsatzstahl']];

export const KLAUSUR: Task[] = sauber([
  // 1) Riemen: Eigenschaften und Einteilung (3 P), MW S. 133–134
  task({
    id: 'rkk1', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 1: Riementriebe einteilen (3 P)',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.trieb({ beide: true, t1: 'Motor', t2: 'Maschine', h: 320 }),
    text: () => 'a) Welche Vorteile haben Riementriebe? b) Welche Nachteile haben sie? c) Welche Riemen sind kraftschlüssig, welche formschlüssig?',
    asks: (p) => [
      W('a) Vorteile', p.o[0], 'einfach, leiser Lauf, elastisch, grosse Achsabstände', [
        ['einfach, leiser Lauf, genaue Übersetzung, hohe Temperaturen', 'Genau übersetzt nur der Zahnriemen. Und Hitze schadet jedem Riemen.'],
        ['klein, starr, ohne Vorspannung, kleine Achsabstände', 'Riemen sind elastisch, brauchen Vorspannung und eher viel Platz.'],
      ]),
      W('b) Nachteile', p.o[1], 'Schlupf, Lagerbelastung durch Vorspannung, Alterung', [
        ['Schlupf, dauernde Schmierung, grosser Lärm', 'Schmieren darf man Riemen nicht. Und sie laufen leise.'],
        ['starre Verbindung, Stösse gehen voll auf die Maschine', 'Umgekehrt: Der elastische Riemen mildert Stösse.'],
      ]),
      W('c) Einteilung', p.o[2], 'Flach-, Rund-, Keilriemen: Kraftschluss. Zahnriemen: Formschluss.', [
        ['Flach-, Rundriemen: Kraftschluss. Keil-, Zahnriemen: Formschluss.', 'Der Keilriemen hält auch nur durch Reibung, einfach an den Flanken.'],
        ['Flach-, Rund-, Keilriemen: Formschluss. Zahnriemen: Kraftschluss.', 'Vertauscht. Zähne greifen ineinander: Das ist Formschluss.'],
      ]),
    ],
    tipps: () => ['Denke an einen Gummi: Was kann er gut, was schlecht?', 'Formschluss heisst: Teile greifen ineinander.'],
    loesung: () => [
      'a) Vorteile: einfacher Aufbau, ruhiger Lauf, mildert Stösse, überbrückt grosse Achsabstände, keine Schmierung.',
      'b) Nachteile: Schlupf (ausser Zahnriemen), die Vorspannung belastet Wellen und Lager, Riemen dehnen sich und altern, empfindlich auf Öl und Hitze.',
      'c) Kraftschlüssig: Flach-, Rund- und Keilriemen. Formschlüssig: Synchronriemen, in der Praxis Zahnriemen genannt.',
    ],
  }),
  // 2) Aussagen (4 P), MW S. 134–136
  task({
    id: 'rkk2', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 2: Riementriebe, richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(RIEMEN) }),
    draw: () => B.trieb({ t1: 'treibend', t2: 'getrieben', h: 320 }),
    text: () => 'Beurteilen Sie die Aussagen zu kraftschlüssigen Riementrieben mit «richtig» oder «falsch».',
    asks: (p) => rfListe(RIEMEN, p.i),
    tipps: () => ['Zugtrum: grosse Kraft, stark gedehnt. Leertrum: kleine Kraft.', 'Keilriemen: Flanken tragen. Flachriemen: ganze Auflage trägt.'],
    loesung: (p) => rfLoesung(RIEMEN, p.i),
  }),
  // 3) Reibungskraft (3 P), MW S. 135, Aufgaben 4.3.2–4.3.4
  task({
    id: 'rkk3', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 3: Wovon hängt die übertragbare Kraft ab? (3 P)',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.reibung(),
    text: () => `Beim kraftschlüssigen Riementrieb überträgt die Reibungskraft ${f('F_R')} das Drehmoment. a) Wovon hängt die Reibungszahl μ ab? b) Wovon hängt die Normalkraft ${f('F_N')} ab? c) Wie erreicht man konstruktiv einen grossen Umschlingungswinkel?`,
    asks: (p) => [
      W('a) Reibungszahl μ', p.o[0], 'Werkstoffpaarung, Oberfläche, Schmutz und Öl', [
        ['Vorspannung, Riemenbreite, Achsabstand', 'Die Vorspannung ändert die Normalkraft, nicht die Reibungszahl.'],
        ['Durchmesser der Scheiben, Übersetzung, Riemenlänge', 'Das bestimmt den Umschlingungswinkel, nicht die Reibungszahl.'],
      ]),
      W('b) Normalkraft', p.o[1], 'von der Vorspannkraft und von der Form des Riemens', [
        ['vom Werkstoff der Scheibe und von der Rauheit', 'Das ändert die Reibungszahl μ.'],
        ['vom Gewicht der Scheibe und von der Wellenlänge', 'Das Gewicht der Scheibe trägt das Lager. Der Riemen merkt nichts davon.'],
      ]),
      W('c) Grosser Winkel', p.o[2], 'grosser Achsabstand, Spannrolle von aussen, kleine Übersetzung', [
        ['kleiner Achsabstand, Spannrolle von innen, grosse Übersetzung', 'Genau umgekehrt. So liegt an der kleinen Scheibe noch weniger Riemen auf.'],
        ['breiter Riemen, raue Scheibe, starke Vorspannung', 'Das erhöht vielleicht die Kraft, aber nicht den Umschlingungswinkel.'],
      ]),
    ],
    tipps: () => ['F_R = μ · F_N. Frage a) gehört zu μ, Frage b) zu F_N.', 'Der Keilriemen erzeugt mit der gleichen Vorspannung mehr Normalkraft.', 'Wie liegt möglichst viel Riemen auf der kleinen Scheibe auf?'],
    loesung: () => [
      `Formel: ${eq(`${f('F_R')} = μ · ${f('F_N')}`)}`,
      'a) μ: Werkstoff von Riemen und Scheibe, Oberfläche, Öl, Schmutz, Feuchtigkeit.',
      'b) F_N: Vorspannkraft und Form. An den schrägen Flanken des Keilriemens entstehen grosse Normalkräfte.',
      'c) Grosser Achsabstand, ähnlich grosse Scheiben, Spannrolle von aussen nahe der kleinen Scheibe, Leertrum oben.',
    ],
  }),
  // 4) Trume (3 P), MW S. 134 und Aufgabe 4.3.7
  task({
    id: 'rkk4', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 4: Zugtrum und Leertrum (3 P)',
    gen: () => { const F2 = pick([80, 120, 150, 200]); return { T: pick([1, 2] as const), cw: pick([true, false]), F2, F1: F2 * pick([2.5, 3, 3.5, 4]), o: ord(2, 3) }; },
    draw: (p) => B.trieb({ treiber: p.T, cw: p.cw, oben: 'A', unten: 'B', [p.T === 1 ? 't1' : 't2']: 'treibend', h: 330 }),
    text: (p) => `Das Bild zeigt einen Riementrieb. a) Welches Trum ist das Zugtrum? b) Im Zugtrum wirkt ${f(`F_1 = ${fmt(p.F1)} N`)}, im Leertrum ${f(`F_2 = ${fmt(p.F2)} N`)}. Wie gross ist die Umfangskraft? c) Warum ist die Kraft im Leertrum nicht null?`,
    asks: (p) => {
      const oben = (p.T === 2) === p.cw;
      return [
        W('a) Zugtrum', p.o[0], oben ? 'A (oben)' : 'B (unten)', [[oben ? 'B (unten)' : 'A (oben)', 'Dieses Trum läuft von der treibenden Scheibe weg. Es ist das Leertrum.']]),
        { k: 'b) F_u', unit: 'N', v: p.F1 - p.F2 },
        W('c) Grund', p.o[1], 'Die Vorspannung zieht auch dort. Ohne sie gäbe es keine Reibung.', [
          ['Das Gewicht des Riemens zieht dort. Die Vorspannung wirkt nur im Zugtrum.', 'Das Gewicht ist klein. Die Vorspannung wirkt im ganzen Riemen.'],
          ['Die Umfangskraft wirkt auch dort. Beide Trume ziehen die Scheibe an.', 'Die Umfangskraft ist der Unterschied der beiden Trumkräfte.'],
        ]),
      ];
    },
    fehler: (p) => [{ ask: 1, v: p.F1 + p.F2, msg: 'Das ist die Kraft auf die Welle. Für die Umfangskraft zählt der Unterschied.' }, { ask: 1, v: p.F1, msg: 'Das Leertrum zieht dagegen. F_2 abziehen.' }],
    tipps: () => ['Folge dem orangen Pfeil: Welches Trum zieht die treibende Scheibe zu sich?', 'Die zwei Trumkräfte drehen die Scheibe gegeneinander.'],
    loesung: (p) => {
      const oben = (p.T === 2) === p.cw;
      return [
        `a) ${oben ? 'A, das obere Trum' : 'B, das untere Trum'}: Es läuft zur treibenden Scheibe hin.`,
        `b) ${eq(`${f('F_u')} = ${f('F_1')} − ${f('F_2')} = ${fmt(p.F1)} N − ${fmt(p.F2)} N = ${f(`${fmt(p.F1 - p.F2)} N`)}`)}`,
        'c) Im Stillstand ist die Vorspannung in beiden Trumen gleich. Beim Antreiben wird das Zugtrum stärker und das Leertrum schwächer belastet.',
      ];
    },
  }),
  // 5) Flach- und Keilriemen (3 P), MW S. 136, Aufgaben 4.3.8–4.3.10
  task({
    id: 'rkk5', karte: 'klausur', stufe: 2, familie: 'waswaere', src: SRC,
    title: 'Klausur 5: Vorspannung bei Flach- und Keilriemen (3 P)',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.keilkraft({ FN: false }),
    text: () => 'a) Weshalb kommt ein Keilriementrieb mit weniger Vorspannung aus als ein Flachriementrieb? b) Was bewirkt es, wenn man einen Flachriemen stark vorspannt? c) Was passiert, wenn man einen Flachriemen gekreuzt auflegt?',
    asks: (p) => [
      W('a) Weniger Vorspannung', p.o[0], 'Die Keilform macht aus der Riemenkraft grosse Normalkräfte an den Flanken.', [
        ['Die Keilform macht den Riemen schwerer, er liegt darum satter in der Rille.', 'Das Gewicht spielt kaum eine Rolle. Es zählt die Keilwirkung an den Flanken.'],
        ['Die Keilform greift in die Rille ein, der Riemen überträgt darum formschlüssig.', 'Auch der Keilriemen hält nur durch Reibung. Er ist kraftschlüssig.'],
      ]),
      W('b) Starke Vorspannung', p.o[1], 'Er überträgt mehr Kraft, aber Lager und Riemen werden stärker belastet.', [
        ['Er überträgt weniger Kraft, aber Lager und Riemen werden geschont.', 'Umgekehrt: Mehr Vorspannung gibt mehr Reibung und mehr Belastung.'],
        ['Er überträgt gleich viel Kraft, läuft aber ganz ohne Dehnungsschlupf.', 'Die übertragbare Kraft steigt. Dehnungsschlupf gibt es trotzdem.'],
      ]),
      W('c) Gekreuzter Riemen', p.o[2], 'Die Drehrichtung kehrt um, der Riemen reibt an der Kreuzung.', [
        ['Die Drehrichtung bleibt gleich, der Riemen wird dafür geschont.', 'Gekreuzt dreht die getriebene Scheibe andersherum. Und der Riemen leidet.'],
        ['Die Übersetzung kehrt um, der Riemen läuft dafür ruhiger.', 'Die Übersetzung hängt nur von den Durchmessern ab.'],
      ]),
    ],
    tipps: () => ['Ein Keil macht aus einer kleinen Kraft zwei grosse.', 'Wer hält den Zug des Riemens? Die Welle und ihre Lager.', 'Zeichne einen gekreuzten Riemen mit Pfeilen.'],
    loesung: () => [
      'a) An den schrägen Flanken entstehen grosse Normalkräfte. Darum reicht weniger Vorspannung für die gleiche Umfangskraft.',
      'b) Vorteil: grössere Reibungskraft, weniger Durchrutschen. Nachteil: Wellen und Lager tragen mehr, der Riemen dehnt sich und hält weniger lang.',
      'c) Die Drehrichtung kehrt um und der Umschlingungswinkel wird grösser. An der Kreuzung reibt der Riemen an sich selbst und verschleisst.',
    ],
  }),
  // 6) Zahnriemen (2 P), MW S. 137, Aufgabe 4.3.11
  task({
    id: 'rkk6', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 6: Warum ein Zahnriemen? (2 P)',
    gen: () => ({ c: pick([0, 1]), o: ord(3, 3) }),
    draw: (p) => B.zahnriemen({ t1: p.c ? 'Motor' : 'Kurbelwelle', t2: p.c ? 'Spindel' : 'Nockenwelle' }),
    text: (p) => `${p.c ? 'Bei einer CNC-Drehmaschine treibt der Motor die Spindel über einen Zahnriemen an.' : 'Bei einem Viertaktmotor treibt die Kurbelwelle die Nockenwelle über einen Zahnriemen an.'} a) Warum darf es kein Keilriemen sein? b) Welchen Vorteil hat der Zahnriemen gegenüber Zahnrädern?`,
    asks: (p) => [
      W('a) Grund', p.o[0], p.c ? 'Die Lage der Spindel muss genau stimmen. Schlupf ist nicht erlaubt.' : 'Die Winkellage der Wellen muss genau stimmen. Schlupf ist nicht erlaubt.', [
        ['Die Wellen liegen weit auseinander. Das schafft ein Keilriemen nicht.', 'Auch Keilriemen überbrücken grosse Abstände. Das Problem ist der Schlupf.'],
        ['Die Wellen drehen gegeneinander. Das schafft ein Keilriemen nicht.', 'Beide Wellen drehen gleich herum. Das Problem ist der Schlupf.'],
      ]),
      W('b) Vorteil', p.o[1], 'Er überbrückt grosse Abstände und mildert Stösse.', [
        ['Er überträgt formschlüssig und läuft ohne Schlupf.', 'Das können Zahnräder auch. Gefragt ist der Unterschied.'],
        ['Er verträgt hohe Temperaturen und hält länger.', 'Kunststoff altert und verträgt weniger Hitze als Stahl.'],
      ]),
    ],
    tipps: () => ['Was passiert beim Keilriemen unter Last immer ein wenig?', 'Vergleiche Gummi mit Stahl und einen langen Riemen mit zwei Rädern, die sich berühren.'],
    loesung: (p) => [
      `a) Ein Keilriemen hat Schlupf. ${p.c ? 'Dann stimmt zum Beispiel beim Gewindedrehen die Spindellage nicht mehr zum Vorschub.' : 'Dann öffnen die Ventile zur falschen Zeit und können auf den Kolben schlagen.'} Der Zahnriemen ist formschlüssig.`,
      'b) Grosser Wellenabstand, mildert Stösse, leise, keine Schmierung. Die Vorspannung und die Lagerbelastung sind kleiner als beim Flachriemen.',
    ],
  }),
  // 7) Rechnen (3 P): Übersetzung, Schlupf, Riemengeschwindigkeit
  task({
    id: 'rkk7', karte: 'klausur', stufe: 2, familie: 'rechnen', src: SRC,
    title: 'Klausur 7: Riementrieb mit Schlupf (3 P)',
    gen: () => { const [d1, d2] = pick([[80, 200], [90, 225], [100, 280], [112, 224], [125, 400], [100, 315]]); return { d1, d2, n1: pick([950, 1450, 2850]), s: pick([2, 2.5, 3]) }; },
    draw: (p) => B.trieb({ r1: 45, r2: Math.min(105, (45 * p.d2) / p.d1), t1: `d_1 = ${p.d1} mm`, t2: `d_2 = ${p.d2} mm`, h: 340 }),
    text: (p) => `Ein Flachriemen läuft über ${l(`d_1 = ${p.d1} mm`)} (treibend) und ${l(`d_2 = ${p.d2} mm`)}. Der Motor dreht mit ${v(`n_1 = ${fmt(p.n1)} /min`)}. Der Dehnungsschlupf beträgt ${fmt(p.s)} %. Berechnen Sie a) die Übersetzung i aus den Durchmessern, b) die tatsächliche Drehzahl der getriebenen Scheibe, c) die Riemengeschwindigkeit an der treibenden Scheibe.`,
    asks: (p) => [
      { k: 'a) i', unit: '', v: p.d2 / p.d1 }, { k: 'b) n_2', unit: '1/min', v: ((p.n1 * p.d1) / p.d2) * (1 - p.s / 100), d: 1, tol: 0.005 }, { k: 'c) v', unit: 'm/s', v: (Math.PI * p.d1 * p.n1) / 60000 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.d1 / p.d2, msg: 'Verkehrt herum: i = d_2 : d_1.' },
      { ask: 1, v: (p.n1 * p.d1) / p.d2, msg: 'Das ist die Drehzahl ohne Schlupf. Ziehe den Schlupf noch ab.' },
      { ask: 1, v: ((p.n1 * p.d1) / p.d2) * (1 + p.s / 100), msg: 'Schlupf macht die getriebene Scheibe langsamer, nicht schneller.' },
      { ask: 2, v: (Math.PI * p.d1 * p.n1) / 1000, msg: 'Das sind m/min. Noch durch 60 teilen.' },
      { ask: 2, v: (Math.PI * p.d2 * p.n1) / 60000, msg: 'n_1 gehört zur treibenden Scheibe mit d_1.' },
    ],
    tipps: () => ['i = d_2 : d_1. Ohne Schlupf wäre n_2 = n_1 : i.', 'Bei 2 % Schlupf bleiben noch 98 % der Drehzahl.', 'v = π · d_1 · n_1 mit d in m und n in 1/s.'],
    loesung: (p) => {
      const i = p.d2 / p.d1, n = p.n1 / i, g = 1 - p.s / 100;
      return [
        `a) ${eq(`i = ${l('d_2')} : ${l('d_1')} = ${p.d2} mm : ${p.d1} mm = ${fmt(i, 3)}`)}`,
        `b) Ohne Schlupf: ${eq(`${v('n_2')} = ${v('n_1')} : i = ${fmt(p.n1)} /min : ${fmt(i, 3)} = ${fmt(n, 1)} /min`)}. Mit Schlupf: ${eq(`${fmt(n, 1)} /min · ${fmt(g, 3)} = ${v(`${fmt(n * g, 1)} /min`)}`)}`,
        `c) ${eq(`${v('v')} = π · ${l('d_1')} · ${v('n_1')} = π · ${fmt(p.d1 / 1000, 3)} m · ${fmt(p.n1)} /min : 60 s/min = ${v(`${fmt((Math.PI * p.d1 * p.n1) / 60000, 2)} m/s`)}`)}`,
      ];
    },
  }),
  // 8) Aussagen Kette (4 P), MW S. 139–141
  task({
    id: 'rkk8', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 8: Kettentriebe, richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(KETTE) }),
    draw: () => B.kettentrieb({ t1: 'treibend' }),
    text: () => 'Beurteilen Sie die Aussagen zu Kettentrieben mit «richtig» oder «falsch».',
    asks: (p) => rfListe(KETTE, p.i),
    tipps: () => ['Denke an die Velokette: Was muss man pflegen? Was hört man?', 'Die Kette verbindet Vorteile von Riemen und Zahnrad.'],
    loesung: (p) => rfLoesung(KETTE, p.i),
  }),
  // 9) Rollenkette und Bolzenkette (3 P), MW S. 141, Aufgaben 4.4.2–4.4.3
  task({
    id: 'rkk9', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 9: Teile der Rollenkette (3 P)',
    gen: () => ({ i: pick([0, 1, 2]), o: ord(3, 3, 3) }),
    draw: (p) => B.rollenkette({ nummern: true, teil: p.i + 1 }),
    text: (p) => `Das Bild zeigt eine Rollenkette. a) Wie heisst das Teil ${p.i + 1}? b) Aus welchem Werkstoff besteht es nach Buch? c) Aus welchen Teilen besteht eine Bolzenkette?`,
    asks: (p) => {
      const werk = ['Vergütungsstahl', 'legierter Einsatzstahl', 'Gusseisen mit Lamellengrafit'], r = TEIL[p.i][1];
      const why: Record<string, string> = { 'Vergütungsstahl': 'Daraus sind die Laschen. Der Bolzen braucht eine harte Oberfläche und einen zähen Kern.', 'legierter Einsatzstahl': 'Daraus ist der Bolzen. Die Laschen müssen vor allem fest und zäh sein.', 'Gusseisen mit Lamellengrafit': 'Gusseisen ist spröd und verträgt den Zug in der Kette schlecht.' };
      return [
        W(`a) Teil ${p.i + 1}`, p.o[0], TEIL[p.i][0], TEIL.filter((_, j) => j !== p.i).map(([n]) => [n, `Teil ${TEIL.findIndex((x) => x[0] === n) + 1} ist: ${n}.`] as [string, string])),
        W('b) Werkstoff', p.o[1], r, werk.filter((w) => w !== r).map((w) => [w, why[w]] as [string, string])),
        W('c) Bolzenkette', p.o[2], 'nur aus Laschen und Bolzen', [['aus Laschen, Bolzen und Rollen', 'Rollen hat nur die Rollenkette.'], ['aus Laschen, Bolzen und Büchsen', 'Büchsen hat die Buchsenkette oder die Rollenkette.']]),
      ];
    },
    tipps: () => ['Aussen liegen die Aussenlaschen. Der Bolzen geht quer durch alles.', 'Der Bolzen dreht sich in der Büchse. Er braucht eine verschleissfeste Oberfläche.', 'Der Name Bolzenkette sagt schon fast alles.'],
    loesung: (p) => [
      `a) Teil ${p.i + 1} ist: ${TEIL[p.i][0]}. Reihenfolge: 1 Aussenlasche, 2 Innenlasche, 3 Kettenbolzen, 4 Büchse, 5 Rolle, 6 Kettenteilung.`,
      'b) Laschen: Vergütungsstahl, fest und zäh. Kettenbolzen: legierter Einsatzstahl, aussen hart und innen zäh. Büchse und Rolle: Stahl oder Kunststoff.',
      'c) Nur Laschen und Bolzen. Dazu gehören Zahnkette, Flyerkette und Gallkette. Einsatz: Lastketten an Kranen und Hebezeugen, Transportketten.',
    ],
  }),
  // 10) Vergleich und PIV (2 P), MW S. 142, Aufgaben 4.4.4 und 4.4.6
  task({
    id: 'rkk10', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 10: Hülltriebe vergleichen, PIV-Getriebe (2 P)',
    gen: () => ({ a: pick([0, 1]), o: ord(4, 3) }),
    draw: () => B.piv(27),
    text: (p) => `a) Ein Antrieb ${p.a ? 'braucht eine Übersetzung von 20 : 1 in einer Stufe. Schlupf ist nicht erlaubt, Lärm stört nicht' : 'darf keinen Schlupf haben, soll leise laufen und ohne Schmierung auskommen'}. Welcher Hülltrieb passt? b) Das Bild zeigt ein PIV-Getriebe. Wie ändert man damit die Übersetzung?`,
    asks: (p) => {
      const n = ['Flachriemen', 'Keilriemen', 'Zahnriemen', 'Kette'], r = p.a ? 'Kette' : 'Zahnriemen';
      const why: Record<string, string> = { Flachriemen: 'Der Flachriemen hat Schlupf.', Keilriemen: 'Der Keilriemen hat Schlupf.', Zahnriemen: 'Der Zahnriemen geht nach Buch nur bis etwa 15 : 1.', Kette: 'Die Kette ist laut und braucht Schmierung.' };
      return [
        W('a) Hülltrieb', p.o[0], r, n.filter((x) => x !== r).map((x) => [x, why[x]] as [string, string])),
        W('b) PIV-Getriebe', p.o[1], 'Die Kegelscheiben rücken zusammen oder auseinander, die Kette läuft auf einem anderen Radius.', [
          ['Die Kette springt auf ein anderes Kettenrad, die Zähnezahl wechselt in festen Stufen.', 'Das ist die Schaltung am Velo. Das PIV-Getriebe verstellt stufenlos.'],
          ['Die Wellen rücken zusammen oder auseinander, der Achsabstand ändert die Drehzahl.', 'Der Achsabstand bleibt gleich. Nur die Laufradien ändern sich.'],
        ]),
      ];
    },
    tipps: () => ['Schlupf haben nur Flach- und Keilriemen.', 'Rücken die zwei Kegelscheiben zusammen, wird die Kette nach aussen gedrückt.'],
    loesung: (p) => [
      `a) ${p.a ? 'Kette: über 15 : 1 möglich, kein Schlupf.' : 'Zahnriemen: kein Schlupf, leise, keine Schmierung.'} Grösste Übersetzung nach Buch: Flachriemen 6 : 1, Keilriemen 10 : 1, Zahnriemen 15 : 1, Kette darüber.`,
      'b) Auf beiden Wellen sitzt ein Paar Kegelscheiben. Ein Paar rückt zusammen, das andere gleichzeitig auseinander. Die Lamellenkette läuft so weiter aussen oder weiter innen. Die Übersetzung ändert sich stufenlos, auch im Lauf.',
    ],
  }),
]);
