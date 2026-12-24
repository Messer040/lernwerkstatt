// Aufgaben «Wellen und Achsen» (Maschinentechnik, Buch Kap. 4.1). Stil der Prüfungen: Wissensfragen plus wenige Rechnungen.
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { eq, l } from '../../../core/text';
import { WERKSTOFF, aenderung, alphaText } from '../pressverband/daten';
import { reihen, wahl, type P } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';

/** Vollwelle und Hohlwelle nach TB S. 46: W = π · D³ : 32, W = π · (D⁴ − d⁴) : (32 · D). Verluste in %. */
export const hohl = (D: number, d: number) => {
  const Wv = (Math.PI * D ** 3) / 32, Wh = (Math.PI * (D ** 4 - d ** 4)) / (32 * D);
  return { Wv, Wh, mw: (d / D) ** 2 * 100, ww: ((Wv - Wh) / Wv) * 100 };
};

const SZENE: Record<B.Szene, string> = { welle: 'Welle', fest: 'Feststehende Achse', umlauf: 'Umlaufende Achse' };
const SZ_WHY: Record<B.Szene, string> = {
  welle: 'Eine Welle dreht und leitet ein Drehmoment weiter, hier vom Motor zur Riemenscheibe.',
  fest: 'Die Achse steht still. Nur das Rad dreht auf ihr. Sie trägt, leitet aber kein Drehmoment.',
  umlauf: 'Die Achse dreht mit den Rädern, leitet aber kein Drehmoment weiter. Sie trägt nur.',
};
const SZENEN: B.Szene[] = ['welle', 'fest', 'umlauf'];
/** α_l Stahl, unlegiert (TB S. 125, gleich wie RB S. 131). */
const A = WERKSTOFF.stahl.a;

const FALL = ['Belastungsfall I (statisch, ruhend)', 'Belastungsfall II (dynamisch schwellend)', 'Belastungsfall III (dynamisch wechselnd)'];
const FALL_WHY = [
  'Fall I: Die Kraft steigt einmal an und bleibt dann gleich gross.',
  'Fall II: Die Kraft schwankt zwischen null und einem Höchstwert, immer in dieselbe Richtung.',
  'Fall III: Die Kraft wechselt die Richtung, zwischen +F und −F.',
];

export const AUFGABEN: Task[] = [
  // ================= Karte grund: Welle oder Achse =================
  task({
    id: 'w1', karte: 'grund', stufe: 1, familie: 'bild',
    title: 'Welle oder Achse?',
    gen: () => ({ typ: pick(SZENEN), ...reihen() }),
    draw: (p) => B.szene(p.typ),
    text: () => 'Wie heisst das lange Bauteil in der Mitte genau?',
    asks: (p) => [wahl('Bauteil', p.o[0], SZENE[p.typ], SZENEN.filter((s) => s !== p.typ).map((s) => [SZENE[s], SZ_WHY[p.typ]] as [string, string]))],
    tipps: () => ['Frage 1: Leitet das Bauteil ein Drehmoment weiter?', 'Ja = Welle. Nein = Achse.', 'Bei einer Achse: Dreht sie mit oder steht sie still?'],
    loesung: (p) => [`${SZENE[p.typ]}.`, SZ_WHY[p.typ]],
  }),
  task<P>({
    id: 'w2', karte: 'grund', stufe: 1, familie: 'begruenden',
    title: 'Unterschied Welle – Achse',
    gen: reihen,
    text: () => 'Worin unterscheiden sich Welle und Achse?',
    asks: (p) => [
      wahl('Unterschied', p.o[0], 'Die Welle leitet ein Drehmoment weiter, die Achse nicht', [
        ['Die Achse leitet ein Drehmoment weiter, die Welle nicht', 'Verkehrt herum. Die Welle überträgt das Drehmoment.'],
        ['Die Welle dreht sich immer, die Achse steht immer still', 'Auch eine Achse kann umlaufen, z. B. am Eisenbahnwagen.'],
        ['Die Welle ist immer dicker als die Achse', 'Der Durchmesser entscheidet nicht. Es zählt, ob ein Drehmoment fliesst.'],
      ]),
      wahl('Beanspruchung der Welle', p.o[1], 'Torsion und Biegung', [
        ['Nur Biegung', 'Nur Biegung hat die Achse. Die Welle hat dazu Torsion durch das Drehmoment.'],
        ['Nur Zug', 'Zug ist bei Wellen selten der Hauptfall.'],
        ['Abscherung und Druck', 'Abscherung haben z. B. Bolzen. Die Welle hat Torsion und Biegung.'],
      ]),
    ],
    tipps: () => ['Denk an das Wort «Drehmoment».', 'Die Welle treibt etwas an.', 'Drehmoment verdreht die Welle: Torsion.'],
    loesung: () => ['Welle: dreht und leitet ein Drehmoment weiter. Beansprucht auf Torsion und Biegung.', 'Achse: trägt nur. Kein Drehmoment, vor allem Biegung.'],
  }),
  task<P>({
    id: 'w3', karte: 'grund', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: «Achsen drehen nie»',
    gen: reihen,
    text: () => 'Ein Lernender schreibt: «Eine Achse dreht sich nie. Darum ist eine Achse nie auf Biegung beansprucht.» Was stimmt?',
    asks: (p) => [
      wahl('Beurteilung', p.o[0], 'Beide Sätze sind falsch', [
        ['Beide Sätze sind richtig', 'Es gibt umlaufende Achsen. Und jede Achse trägt Lasten, also Biegung.'],
        ['Nur der erste Satz ist falsch', 'Auch der zweite Satz ist falsch: Achsen sind gerade auf Biegung beansprucht.'],
        ['Nur der zweite Satz ist falsch', 'Auch der erste ist falsch: Ein Radsatz am Eisenbahnwagen ist eine umlaufende Achse.'],
      ]),
    ],
    tipps: () => ['Gibt es Achsen, die mitdrehen?', 'Eisenbahnwagen: Die Räder sitzen fest auf der Achse.', 'Was macht eine Achse? Sie trägt Lasten.'],
    loesung: () => ['Satz 1 falsch: Es gibt feststehende und umlaufende Achsen.', 'Satz 2 falsch: Eine Achse trägt Lasten. Ihre Hauptbeanspruchung ist Biegung.'],
  }),
  task({
    id: 'w4', karte: 'grund', stufe: 2, familie: 'waswaere',
    title: 'Beispiele zuordnen',
    gen: () => {
      const L: [string, B.Szene][] = [
        ['Getriebewelle mit zwei Zahnrädern', 'welle'], ['Kurbelwelle im Motor', 'welle'], ['Spindel einer Drehmaschine', 'welle'],
        ['Vorderrad-Achse eines Velos', 'fest'], ['Achse einer Seilrolle am Kran', 'fest'], ['Achse eines Anhängerrads (Rad auf Lager)', 'fest'],
        ['Radsatz eines Güterwagens', 'umlauf'], ['Laufrad-Achse einer Lore, Räder aufgepresst', 'umlauf'],
      ];
      return { b: pick(L), ...reihen() };
    },
    text: (p) => `Bauteil: <b>${p.b[0]}</b>. Was ist das?`,
    asks: (p) => [wahl('Art', p.o[0], SZENE[p.b[1] as B.Szene], SZENEN.filter((s) => s !== p.b[1]).map((s) => [SZENE[s], SZ_WHY[p.b[1] as B.Szene]] as [string, string]))],
    tipps: () => ['Leitet das Bauteil ein Drehmoment weiter?', 'Wenn nein: Dreht das Rad auf der Achse oder mit der Achse?', 'Rad auf Lager = Achse steht. Rad aufgepresst = Achse läuft um.'],
    loesung: (p) => [`${p.b[0]}: ${SZENE[p.b[1] as B.Szene]}.`, SZ_WHY[p.b[1] as B.Szene]],
  }),
  task<P>({
    id: 'w5', karte: 'grund', stufe: 2, familie: 'begruenden',
    title: 'Gelenkbolzen',
    gen: reihen,
    text: () => 'Ein Bolzen verbindet zwei Laschen beweglich. Er wirkt wie eine kurze Achse. Wie ist er beansprucht?',
    asks: (p) => [
      wahl('Beanspruchung', p.o[0], 'Biegung und Abscherung', [
        ['Torsion und Biegung', 'Torsion braucht ein Drehmoment. Der Bolzen leitet keines weiter.'],
        ['Nur Torsion', 'Der Bolzen leitet kein Drehmoment weiter.'],
        ['Zug und Torsion', 'Die Laschen ziehen quer zum Bolzen. Das gibt Abscherung, nicht Zug.'],
      ]),
    ],
    tipps: () => ['Leitet der Bolzen ein Drehmoment weiter?', 'Die Kräfte wirken quer zum Bolzen.', 'Quer: der Bolzen biegt sich und wird zwischen den Laschen abgeschert.'],
    loesung: () => ['Kein Drehmoment, also keine Torsion.', 'Die Laschenkräfte wirken quer: Biegung und Abscherung.'],
  }),

  // ================= Karte belastung: Belastungsfälle und Kerbwirkung =================
  task({
    id: 'w6', karte: 'belastung', stufe: 1, familie: 'bild',
    title: 'Belastungsfall am Diagramm',
    gen: () => ({ fall: pick([1, 2, 3] as const), ...reihen() }),
    draw: (p) => B.lastfall(p.fall),
    text: () => 'Das Diagramm zeigt die Kraft auf ein Bauteil über der Zeit. Welcher Belastungsfall ist das?',
    asks: (p) => [wahl('Fall', p.o[0], FALL[p.fall - 1], FALL.filter((_, i) => i !== p.fall - 1).map((f) => [f, FALL_WHY[p.fall - 1]] as [string, string]))],
    tipps: () => ['Bleibt die Kraft gleich, schwankt sie oder wechselt sie die Richtung?', 'Geht die Kurve unter die Nulllinie? Dann wechselt die Richtung.', 'I ruhend, II schwellend, III wechselnd.'],
    loesung: (p) => [FALL[p.fall - 1] + '.', FALL_WHY[p.fall - 1]],
  }),
  task({
    id: 'w7', karte: 'belastung', stufe: 2, familie: 'waswaere',
    title: 'Welcher Fall am Bauteil?',
    gen: () => {
      const L: [string, number, string][] = [
        ['Biegung in einer umlaufenden Achse unter gleichbleibender Last', 3, 'Jede Faser kommt bei jeder Umdrehung einmal auf die Zugseite und einmal auf die Druckseite.'],
        ['Feststehende Achse am Velo-Vorderrad während der Fahrt', 2, 'Die Achse dreht nicht. Bei jeder Unebenheit steigt die Last und fällt wieder, immer nach unten. Machine World nennt sie als Beispiel für Fall II.'],
        ['Säule, die ein Vordach trägt', 1, 'Das Dach drückt immer gleich stark auf die Säule. Machine World nennt sie als Beispiel für Fall I.'],
        ['Kranhaken, der immer wieder Lasten hebt und absetzt', 2, 'Die Kraft geht von null auf einen Höchstwert, immer in dieselbe Richtung.'],
        ['Pleuelstange, die abwechselnd zieht und drückt', 3, 'Zug und Druck wechseln sich ab: Richtungswechsel.'],
        ['Schraube einer Konsole mit fester Last', 1, 'Die Last ändert sich nicht.'],
        ['Ventilfeder im Motor', 2, 'Die Feder wird immer wieder zusammengedrückt, aber nie gezogen.'],
      ];
      return { b: pick(L), ...reihen() };
    },
    text: (p) => `<b>${p.b[0]}</b>. Welcher Belastungsfall liegt vor?`,
    asks: (p) => [wahl('Fall', p.o[0], FALL[p.b[1] - 1], FALL.filter((_, i) => i !== p.b[1] - 1).map((f) => [f, p.b[2]] as [string, string]))],
    tipps: () => ['Stell dir eine einzelne Stelle (Faser) im Bauteil vor.', 'Ändert sich die Spannung dort mit der Zeit?', 'Wechselt sie zwischen Zug und Druck? Dann Fall III.'],
    loesung: (p) => [FALL[p.b[1] - 1] + '.', p.b[2]],
    erklaerung: (p) => ({ schritte: [
      { cap: 'Fall I: Die Kraft bleibt gleich.', bild: () => B.lastfall(1, 'Fall I – ruhend') },
      { cap: 'Fall II: Die Kraft schwankt, aber immer in dieselbe Richtung.', bild: () => B.lastfall(2, 'Fall II – schwellend') },
      { cap: 'Fall III: Die Kraft wechselt die Richtung.', bild: () => B.lastfall(3, 'Fall III – wechselnd') },
      { cap: `Hier: ${p.b[2]} Also ${FALL[p.b[1] - 1]}.`, bild: () => B.lastfall(p.b[1] as 1 | 2 | 3, FALL[p.b[1] - 1]) },
    ] }),
  }),
  task<P>({
    id: 'w8', karte: 'belastung', stufe: 2, familie: 'begruenden',
    title: 'Welcher Fall ist am gefährlichsten?',
    gen: reihen,
    text: () => 'Drei gleiche Wellen tragen dieselbe grösste Kraft. Bei welchem Belastungsfall bricht die Welle am ehesten?',
    asks: (p) => [
      wahl('Fall', p.o[0], FALL[2], [
        [FALL[0], 'Ruhend ist am harmlosesten. Der Werkstoff hält am meisten aus.'],
        [FALL[1], 'Schwellend ist schlimmer als ruhend, aber Richtungswechsel ist noch schlimmer.'],
      ]),
    ],
    tipps: () => ['Denk an einen Draht, den du hin und her biegst.', 'Was passiert nach vielen Wechseln?', 'Wechselnde Last ermüdet den Werkstoff am stärksten.'],
    loesung: () => ['Fall III (wechselnd) ist am gefährlichsten.', 'Der Werkstoff ermüdet. Die zulässige Spannung ist hier am kleinsten: I > II > III.'],
  }),
  task({
    id: 'w9', karte: 'belastung', stufe: 2, familie: 'bild',
    title: 'Kerben ordnen',
    gen: () => {
      const alle: B.Kerbe[] = ['rund', 'scharf', 'rille', 'riss'];
      const r = mischen(alle);
      return { r, ...reihen() };
    },
    draw: (p) => B.kerben(p.r),
    text: () => 'Die vier Wellen sind gleich belastet. Welcher Einstich ist am gefährlichsten, welcher am harmlosesten?',
    asks: (p) => {
      const bu = ['A', 'B', 'C', 'D'];
      const s = (k: B.Kerbe) => bu[p.r.indexOf(k)];
      return [
        wahl('am gefährlichsten', p.o[0], s('riss'), [[s('rille'), 'Die V-Rille ist scharf, aber ein Anriss ist noch spitzer.'], [s('scharf'), 'Scharfkantig ist schlecht, aber die Spitze ist nicht so fein wie ein Riss.'], [s('rund'), 'Der Radius lenkt den Kraftfluss sanft um. Das ist am harmlosesten.']]),
        wahl('am harmlosesten', p.o[1], s('rund'), [[s('scharf'), 'Ohne Radius staut sich der Kraftfluss an der Ecke.'], [s('rille'), 'Die V-Rille hat eine spitze Kerbe.'], [s('riss'), 'Ein Riss ist die schärfste Kerbe.']]),
      ];
    },
    tipps: () => ['Kraftfluss wie Wasser: Wo muss er scharf um die Ecke?', 'Je spitzer die Kerbe, desto grösser die Spannungsspitze.', 'Reihenfolge: ausgerundet < scharfkantig < V-Rille < Anriss.'],
    loesung: (p) => {
      const bu = ['A', 'B', 'C', 'D'];
      return [`Von harmlos bis gefährlich: ${['rund', 'scharf', 'rille', 'riss'].map((k) => `${bu[p.r.indexOf(k as B.Kerbe)]} (${B.KERBE_NAME[k as B.Kerbe]})`).join(' → ')}.`, 'Der Radius senkt die Spannungsspitze. Ein Anriss wirkt wie eine sehr spitze Kerbe.'];
    },
    erklaerung: (p) => ({ schritte: [
      { cap: 'Vier Wellenstücke mit verschiedenen Einstichen.', bild: () => B.kerben(p.r) },
      { cap: 'Der Kraftfluss läuft wie Wasser durch die Welle. An einer Kerbe muss er sich zusammendrängen.' },
      { cap: 'Ein Radius lenkt ihn sanft um. Eine scharfe Ecke oder ein Riss staut ihn: Spannungsspitze.' },
      { cap: 'Reihenfolge: ausgerundet → scharfkantig → V-Rille → Anriss.', bild: () => B.kerben(['rund', 'scharf', 'rille', 'riss']) },
    ] }),
  }),
  task<P>({
    id: 'w10', karte: 'belastung', stufe: 2, familie: 'begruenden',
    title: 'Bruch am Wellenabsatz',
    gen: reihen,
    text: () => 'Eine abgesetzte Welle bricht nach einigen Monaten genau am Übergang vom dicken zum dünnen Teil. Was ist die wahrscheinlichste Ursache?',
    asks: (p) => [
      wahl('Ursache', p.o[0], 'Scharfkantiger Übergang ohne Radius: Kerbwirkung', [
        ['Zu grosser Radius am Übergang: zu wenig Werkstoff', 'Ein grosser Radius ist gut. Er senkt die Spannungsspitze.'],
        ['Der dicke Teil ist zu schwer: zu grosse Fliehkraft', 'Die Fliehkraft ist bei Wellen kaum die Bruchursache am Absatz.'],
        ['Die Oberfläche ist zu fein bearbeitet: zu glatt', 'Eine glatte Oberfläche ist besser. Riefen wirken als Kerben.'],
      ]),
      wahl('Abhilfe', p.o[1], 'Übergang mit möglichst grossem Radius ausführen', [
        ['Übergang mit einer scharfen Kante ausführen', 'Die scharfe Kante ist genau das Problem.'],
        ['Am Übergang eine scharfkantige Nut einstechen', 'Eine scharfkantige Nut ist eine weitere Kerbe.'],
        ['Den dünnen Teil noch dünner drehen', 'Dann wird die Spannung noch grösser.'],
      ]),
    ],
    tipps: () => ['Bruch nach Monaten = Dauerbruch (Ermüdung).', 'Wo beginnen Dauerbrüche? An Kerben.', 'Ein Radius am Übergang senkt die Kerbwirkung.'],
    loesung: () => ['Ursache: Kerbwirkung am scharfkantigen Absatz. Die Spannungsspitze führt zum Dauerbruch.', 'Abhilfe: grosser Übergangsradius, feine Oberfläche, evtl. eine weich gerundete Entlastungskerbe neben dem Absatz.'],
  }),
  task<P>({
    id: 'w11', karte: 'belastung', stufe: 3, familie: 'begruenden',
    title: 'Wo darf die Nut hin?',
    gen: reihen,
    text: () => 'Eine Welle braucht eine Nut für einen Sicherungsring. Wo legst du sie am besten hin?',
    asks: (p) => [
      wahl('Ort', p.o[0], 'Wo das Biegemoment klein ist, nahe beim Lager', [
        ['Wo das Biegemoment am grössten ist, in der Mitte', 'Dort ist die Spannung schon gross. Die Kerbe erhöht sie weiter.'],
        ['Direkt im Übergangsradius des Absatzes', 'Zwei Kerben übereinander sind besonders gefährlich.'],
        ['Egal, eine Nut hat keine Kerbwirkung', 'Jede Nut ist eine Kerbe.'],
      ]),
    ],
    tipps: () => ['Eine Nut ist eine Kerbe.', 'Kerbe + grosse Spannung = Gefahr.', 'Also dorthin, wo die Spannung klein ist.'],
    loesung: () => ['Nuten, Einstiche und Bohrungen sind Kerben.', 'Sie gehören an Stellen mit kleinem Biegemoment, z. B. nahe beim Lager oder am Wellenende.'],
  }),

  task<P>({
    id: 'w22', karte: 'belastung', stufe: 2, familie: 'begruenden', src: 'nach Klausur 1 Wellen/Achsen, Nr. 14',
    title: 'Anriss am Zapfenübergang: alle Ursachen',
    gen: reihen,
    draw: () => B.zapfenWelle(),
    text: () => 'Eine Welle ist am Übergang zum Zapfen eingerissen. In der Prüfung gibt es nur volle Punkte, wenn du alle Ursachen nennst. Welche Antwort ist vollständig?',
    asks: (p) => [
      wahl('Ursachen', p.o[0], 'Übergang ohne Radius, schlechte Oberfläche, Wechselbiegung', [
        ['Übergang ohne Radius, zu wenig Öl, zu hohe Drehzahl', 'Nur der erste Punkt stimmt. Es fehlen die schlechte Oberfläche (Riefen sind Kerben) und die Wechselbiegung.'],
        ['Zu grosser Übergangsradius und zu glatte Oberfläche', 'Ein grosser Radius und eine glatte Oberfläche sind gut, nicht die Ursache.'],
        ['Die Welle war zu weich, sie hat sich nur verbogen', 'Ein Riss ist kein Verbiegen. Er kommt von vielen Lastwechseln.'],
      ]),
    ],
    tipps: () => ['Wo beginnt ein Dauerbruch?', 'An Kerben. Was wirkt alles als Kerbe?', 'Scharfer Übergang, Riefen von schlechter Bearbeitung, dazu die wechselnde Biegung bei jeder Umdrehung.'],
    loesung: () => [
      'Ursachen: Kerbwirkung am Übergang ohne oder mit zu kleinem Radius, schlechte Oberflächenqualität (Riefen wirken als Kerben), umlaufende Biegung = Belastungsfall III.',
      'Folge: Spannungsspitze, nach vielen Lastwechseln Ermüdungsriss (Dauerbruch).',
      'Abhilfe: grosser Übergangsradius, feine Oberfläche (geschliffen, poliert).',
    ],
  }),

  // ================= Karte arten: Wellenarten =================
  task({
    id: 'w12', karte: 'arten', stufe: 2, familie: 'rechnen', src: 'nach Tabellenbuch Metall S. 46 (Widerstandsmomente) und Machine World 4.1.1',
    title: 'Hohlwelle statt Vollwelle',
    gen: () => {
      const D = pick([40, 50, 60, 80, 100]);
      return { D, d: Math.round(D * pick([0.5, 0.6, 0.7])) };
    },
    draw: (p) => B.querschnitte({ D: `D = ${p.D}`, d: `d = ${p.d}` }),
    text: (p) => `Eine Vollwelle mit ${l(`D = ${p.D} mm`)} wird ausgebohrt: ${l(`d = ${p.d} mm`)}, aussen bleibt D gleich. Die Masse hängt von der Fläche ab, die Biegefestigkeit vom axialen Widerstandsmoment W (Tabellenbuch). a) Wie gross ist W der Vollwelle? b) Wie gross ist W der Hohlwelle? c) Um wie viel Prozent sinkt die Masse? d) Um wie viel Prozent sinkt W?`,
    asks: (p) => {
      const { Wv, Wh, mw, ww } = hohl(p.D, p.d);
      return [
        { k: 'a) W Vollwelle', unit: 'mm³', v: Wv, d: 0 },
        { k: 'b) W Hohlwelle', unit: 'mm³', v: Wh, d: 0 },
        { k: 'c) Masse weniger', unit: '%', v: mw, d: 1, tol: 0.06 / mw },
        { k: 'd) W weniger', unit: '%', v: ww, d: 1, tol: 0.06 / ww },
      ];
    },
    fehler: (p) => {
      const { Wv, Wh, mw, ww } = hohl(p.D, p.d);
      const W2 = (x: number) => (Math.PI * x ** 3) / 32;
      return [
        { ask: 0, v: (Math.PI * p.D ** 3) / 16, msg: 'Das ist W_p für Torsion. Für Biegung gilt W = π · D³ : 32.' },
        { ask: 1, v: Wv - W2(p.d), msg: 'Nicht W aussen minus W innen. Richtig: W = π · (D⁴ − d⁴) : (32 · D).' },
        { ask: 1, v: (Math.PI * (p.D ** 4 - p.d ** 4)) / 32, msg: 'Am Schluss noch durch D teilen: W = π · (D⁴ − d⁴) : (32 · D).' },
        { ask: 2, v: 100 - mw, msg: 'Das ist die Masse, die bleibt. Gefragt ist, um wie viel sie sinkt.' },
        { ask: 3, v: 100 - ww, msg: 'Das ist das W, das bleibt. Gefragt ist, um wie viel es sinkt.' },
        { ask: 3, v: mw, msg: 'Das ist der Verlust an Masse. W hängt von d⁴ ab, nicht von d².' },
      ].filter((f) => Math.abs(f.v - [Wv, Wh, mw, ww][f.ask]) > 0.03 * [Wv, Wh, mw, ww][f.ask]);
    },
    tipps: () => ['Tabellenbuch, Widerstandsmomente: Kreis und Kreisring.', 'Vollwelle W = π · D³ : 32. Hohlwelle W = π · (D⁴ − d⁴) : (32 · D).', 'Masse: Die Bohrung nimmt den Anteil d² : D² weg. Für W: (W_voll − W_hohl) : W_voll · 100 %.'],
    loesung: (p) => {
      const { Wv, Wh, mw, ww } = hohl(p.D, p.d);
      return [
        `a) ${eq(`W = π · D³ : 32 = π · (${p.D} mm)³ : 32 = ${fmt(Wv, 0)} mm³`)}`,
        `b) ${eq(`W = π · (D⁴ − d⁴) : (32 · D) = π · (${p.D}⁴ − ${p.d}⁴) mm⁴ : (32 · ${p.D} mm) = ${fmt(Wh, 0)} mm³`)}`,
        `c) ${eq(`Masse weniger = d² : D² · 100 % = ${p.d}² : ${p.D}² · 100 % = ${fmt(mw, 1)} %`)}`,
        `d) ${eq(`W weniger = (${fmt(Wv, 0)} − ${fmt(Wh, 0)}) : ${fmt(Wv, 0)} · 100 % = ${p.d * 2 === p.D ? '6,25 % ≈ ' : ''}${fmt(ww, 1)} %`)}`,
        `Fazit: ${fmt(mw, 0)} % leichter, aber nur ${fmt(ww, 0)} % weniger fest. Der Werkstoff innen trägt kaum mit. Genau das sagt Machine World 4.1.1: viel weniger Gewicht, wenig weniger Festigkeit.`,
        'Für Torsion gilt dasselbe mit 16 statt 32: W_p = π · (D⁴ − d⁴) : (16 · D).',
      ];
    },
  }),
  task<P>({
    id: 'w13', karte: 'arten', stufe: 1, familie: 'begruenden',
    title: 'Warum eine Hohlwelle?',
    gen: reihen,
    draw: () => B.querschnitte({ D: 'D', d: 'd' }),
    text: () => 'Nenne den wichtigsten Vorteil einer Hohlwelle gegenüber einer Vollwelle mit gleichem Aussendurchmesser.',
    asks: (p) => [
      wahl('Vorteil', p.o[0], 'Viel leichter bei fast gleicher Festigkeit', [
        ['Viel fester bei gleicher Masse', 'Bei gleichem Aussendurchmesser ist die Hohlwelle etwas weniger fest, nicht fester.'],
        ['Billiger herzustellen als jede Vollwelle', 'Die Bohrung kostet Arbeit. Billiger ist sie nicht automatisch.'],
        ['Unempfindlich gegen jede Kerbwirkung', 'Auch eine Hohlwelle hat Kerbwirkung.'],
      ]),
    ],
    tipps: () => ['Wo ist die Spannung bei Biegung und Torsion am grössten?', 'Aussen am Rand. Innen trägt der Werkstoff kaum mit.', 'Was spart man, wenn man innen Werkstoff weglässt?'],
    loesung: () => ['Biegung und Torsion belasten vor allem den Rand.', 'Die Hohlwelle ist viel leichter und fast gleich fest. Zusätzlich passen Kabel, Öl oder eine zweite Welle hindurch.'],
  }),
  task<P>({
    id: 'w14', karte: 'arten', stufe: 2, familie: 'bild',
    title: 'Gelenkwelle mit Teleskopstück',
    gen: reihen,
    draw: () => B.gelenkwelle({ teleskop: true }),
    text: () => 'Ein Lastwagen treibt die Hinterachse über diese Welle an. Beantworte a) und b).',
    asks: (p) => [
      wahl('a) Wozu die Gelenke?', p.o[0], 'Sie verbinden Wellen, die nicht fluchten', [
        ['Sie dämpfen Schläge im Antrieb', 'Dämpfen ist die Aufgabe einer elastischen Kupplung.'],
        ['Sie ändern die Drehzahl', 'Eine Gelenkwelle hat keine Übersetzung.'],
        ['Sie trennen den Antrieb beim Schalten', 'Trennen macht die Schaltkupplung.'],
      ]),
      wahl('b) Wozu das Teleskopstück?', p.o[1], 'Es gleicht die Längenänderung beim Einfedern aus', [
        ['Es gleicht die Winkeländerung beim Einfedern aus', 'Den Winkel gleichen die Gelenke aus. Das Teleskopstück ändert die Länge.'],
        ['Es erhöht das übertragbare Drehmoment', 'Das Drehmoment bleibt gleich.'],
        ['Es gleicht die Wärmedehnung im Motor aus', 'Beim Einfedern ändert sich der Abstand viel stärker als durch Wärme.'],
      ]),
    ],
    tipps: () => ['Liegen Getriebe und Hinterachse auf einer Linie?', 'Die Hinterachse federt ein und aus.', 'Dann ändern sich Winkel und Abstand.'],
    loesung: () => ['a) Die Gelenke verbinden Wellen, die nicht fluchten. Der Winkel darf sich ändern.', 'b) Das Teleskopstück (Schiebestück) gleicht die Längenänderung aus.'],
  }),
  task({
    id: 'w15', karte: 'arten', stufe: 1, familie: 'waswaere',
    title: 'Welche Welle passt?',
    gen: () => {
      const L: [string, string, string][] = [
        ['Die Drehbewegung soll in eine Hubbewegung umgewandelt werden (Kolben).', 'Kurbelwelle', 'Die Kurbelwelle wandelt mit Pleuel und Kolben Drehung und Hub ineinander um.'],
        ['Ein Zahnrad soll auf der Welle axial verschiebbar sein und ein grosses Drehmoment übertragen.', 'Keilwelle', 'Die Keilwelle (Profilwelle) überträgt grosse Momente. Die Nabe lässt sich verschieben.'],
        ['Ein Handschleifer soll an verschiedenen Stellen arbeiten, der Motor bleibt stehen.', 'Biegsame Welle', 'Die biegsame Welle folgt jeder Lage. Sie überträgt nur kleine Momente.'],
        ['Die Ventile eines Motors sollen im richtigen Takt öffnen.', 'Nockenwelle', 'Die Nocken drücken die Ventile im Takt auf.'],
        ['Zwei Wellen mit wechselndem Winkel sollen verbunden werden. Das Drehmoment ist gross.', 'Gelenkwelle', 'Die Gelenkwelle verbindet Wellen, die nicht fluchten.'],
        ['Durch die Welle soll ein Kabel oder Kühlmittel laufen.', 'Hohlwelle', 'Die Hohlwelle hat innen Platz und ist leicht.'],
      ];
      return { i: rng(0, L.length - 1, 1), L, ...reihen() };
    },
    text: (p) => `${p.L[p.i][0]} Welche Wellenart wählst du?`,
    asks: (p) => {
      const r = p.L[p.i];
      const andere = p.L.filter((_, j) => j !== p.i).slice(0, 3).map((x) => [x[1], r[2]] as [string, string]);
      return [wahl('Wellenart', p.o[0], r[1], andere)];
    },
    tipps: () => ['Was muss die Welle hier zusätzlich können?', 'Bewegung umwandeln, verschieben, biegen, steuern, abwinkeln oder Platz innen?', 'Jede Wellenart löst genau eine dieser Aufgaben.'],
    loesung: (p) => [`${p.L[p.i][1]}.`, p.L[p.i][2]],
  }),
  task<P>({
    id: 'w16', karte: 'arten', stufe: 2, familie: 'bild',
    title: 'Teile einer Kurbelwelle',
    gen: reihen,
    draw: () => B.kurbelwelle(),
    text: () => 'Benenne die Teile 1 bis 3 der Kurbelwelle.',
    asks: (p) => [
      wahl('1', p.o[0], 'Kurbelwellenzapfen', [['Kurbelzapfen', 'Der Kurbelzapfen liegt ausserhalb der Mittellinie.'], ['Wange', 'Die Wange ist das Verbindungsstück quer zur Achse.']]),
      wahl('2', p.o[1], 'Wange', [['Kurbelwellenzapfen', 'Der Kurbelwellenzapfen liegt auf der Mittellinie im Lager.'], ['Kurbelzapfen', 'Der Kurbelzapfen liegt waagrecht, versetzt zur Mitte.']]),
      wahl('3', p.o[2], 'Kurbelzapfen', [['Wange', 'Die Wange steht quer.'], ['Kurbelwellenzapfen', 'Dieser liegt auf der Mittellinie.']]),
    ],
    tipps: () => ['Welche Teile liegen auf der Hauptmittellinie?', 'Welches Teil liegt versetzt? Dort greift das Pleuel an.', 'Quer dazwischen: die Verbindung.'],
    loesung: () => ['1 Kurbelwellenzapfen (läuft im Hauptlager, auf der Mittellinie; auch Hauptlagerzapfen genannt).', '2 Wange (Kurbelwange, verbindet Kurbelwellenzapfen und Kurbelzapfen).', '3 Kurbelzapfen (versetzt, hier greift das Pleuel an; auch Hubzapfen genannt).', 'Namen wie in Machine World 4.1.1.'],
  }),

  // ================= Karte zapfen: Zapfen und Lagerung =================
  task<P>({
    id: 'w17', karte: 'zapfen', stufe: 1, familie: 'bild',
    title: 'Zapfen benennen',
    gen: reihen,
    draw: () => B.zapfenWelle(),
    text: () => 'Wie heissen die Stellen 1 und 2?',
    asks: (p) => [
      wahl('1', p.o[0], 'Stirnzapfen', [['Halszapfen', 'Ein Halszapfen liegt zwischen zwei Wellenteilen. Stelle 1 ist am Wellenende.'], ['Kugelzapfen', 'Ein Kugelzapfen hat eine Kugelform.']]),
      wahl('2', p.o[1], 'Halszapfen', [['Stirnzapfen', 'Ein Stirnzapfen sitzt am Ende der Welle. Hier geht die Welle weiter.'], ['Kurbelzapfen', 'Ein Kurbelzapfen liegt versetzt zur Mittellinie.']]),
    ],
    tipps: () => ['Zapfen = Stelle der Welle, die im Lager läuft.', 'Liegt der Zapfen am Ende oder geht die Welle weiter?', 'Am Ende: Stirnzapfen. Mitten in der Welle: Halszapfen.'],
    loesung: () => ['1 Stirnzapfen: am Ende der Welle.', '2 Halszapfen: die Welle geht auf beiden Seiten weiter.', '3 ist das freie Wellenende, z. B. für eine Kupplung.'],
  }),
  task<P>({
    id: 'w18', karte: 'zapfen', stufe: 2, familie: 'begruenden',
    title: 'Trag- oder Stützzapfen',
    gen: reihen,
    text: () => 'Worin unterscheiden sich Tragzapfen und Stützzapfen?',
    asks: (p) => [
      wahl('Tragzapfen', p.o[0], 'Nimmt Kräfte quer zur Welle auf (radial)', [
        ['Nimmt Kräfte in Richtung der Welle auf (axial)', 'Axial ist der Stützzapfen.'],
        ['Nimmt nur das Drehmoment auf', 'Das Drehmoment leitet die Welle weiter, nicht der Zapfen.'],
      ]),
      wahl('Stützzapfen', p.o[1], 'Nimmt Kräfte in Richtung der Welle auf (axial)', [
        ['Nimmt Kräfte quer zur Welle auf (radial)', 'Radial ist der Tragzapfen.'],
        ['Nimmt nur das Drehmoment auf', 'Der Zapfen stützt, er leitet kein Moment weiter.'],
      ]),
    ],
    tipps: () => ['Tragen = von unten halten, quer zur Welle.', 'Stützen = in Längsrichtung abstützen.', 'Radial = quer, axial = längs.'],
    loesung: () => ['Tragzapfen: radiale Kräfte (quer zur Welle).', 'Stützzapfen (Spurzapfen): axiale Kräfte (längs der Welle).'],
  }),
  task({
    id: 'w19', karte: 'zapfen', stufe: 2, familie: 'waswaere',
    title: 'Zapfenform wählen',
    gen: () => {
      const L: [string, string, string][] = [
        ['Der Zapfen soll in einem Gleitlager drehen.', 'Zylindrischer Zapfen (Laufzapfen)', 'Ein zylindrischer Zapfen dreht im Lager. Er heisst darum Laufzapfen.'],
        ['Eine Nabe soll fest und genau zentriert auf dem Zapfen sitzen.', 'Kegeliger Zapfen (Ruhezapfen)', 'Der Kegel zentriert die Nabe und hält sie fest. Er ruht, darum Ruhezapfen.'],
        ['Das Gelenk soll in alle Richtungen schwenken können.', 'Kugelzapfen', 'Die Kugel erlaubt Schwenken in alle Richtungen, z. B. an der Lenkung.'],
      ];
      return { i: rng(0, 2, 1), L, ...reihen() };
    },
    text: (p) => `${p.L[p.i][0]} Welche Zapfenform passt?`,
    asks: (p) => [wahl('Form', p.o[0], p.L[p.i][1], p.L.filter((_, j) => j !== p.i).map((x) => [x[1], p.L[p.i][2]] as [string, string]))],
    tipps: () => ['Soll sich etwas drehen, festsitzen oder schwenken?', 'Drehen = Zylinder. Festsitzen = Kegel.', 'Schwenken in alle Richtungen = Kugel.'],
    loesung: (p) => [`${p.L[p.i][1]}.`, p.L[p.i][2]],
  }),
  task({
    id: 'w20', karte: 'zapfen', stufe: 3, familie: 'kette', src: 'nach Tabellenbuch Metall S. 51 (Längenänderung) und S. 125 (α_l Stahl)',
    title: 'Fest- und Loslager: Wärmedehnung',
    gen: () => ({ L: pick([400, 500, 600, 800, 1000, 1200]), dT: pick([30, 40, 50, 60, 70]), ...reihen() }),
    draw: (p) => B.festLos({ L: `l₁ = ${p.L}`, dl: 'Δl = ?' }),
    text: (p) => `Eine Welle aus unlegiertem Stahl hat zwischen den Lagern die Länge ${l(`l₁ = ${p.L} mm`)}. Im Betrieb wird sie um Δt = ${p.dT} °C wärmer. Längenausdehnungskoeffizient aus dem Tabellenbuch: α_l = ${alphaText(A)} 1/°C. a) Wie viel länger wird die Welle? b) Welches Lager muss das zulassen?`,
    asks: (p) => {
      const dl = aenderung(A, p.L, p.dT);
      return [
        { k: 'a) Δl', unit: 'mm', v: dl, d: 3, tol: 0.0006 / dl },
        wahl('b) Lager', p.o[0], 'Das Loslager', [['Das Festlager', 'Das Festlager hält die Welle axial fest. Es darf nicht verschieben.'], ['Beide Lager je zur Hälfte', 'Dann wäre die Welle axial nicht mehr bestimmt.']]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: aenderung(A, p.L / 1000, p.dT), msg: 'Die Länge in mm einsetzen, dann kommt Δl in mm heraus.' },
      { ask: 0, v: aenderung(A, p.L, p.dT + 273), msg: 'Δt ist eine Temperaturdifferenz: 1 °C Unterschied = 1 K Unterschied. Nicht 273 dazuzählen.' },
    ],
    tipps: (p) => ['Tabellenbuch, Längenänderung: Δl = α_l · l₁ · Δt.', `Δl = ${alphaText(A)} 1/°C · ${p.L} mm · ${p.dT} °C`, 'Ein Lager hält fest, das andere muss die Dehnung zulassen.'],
    loesung: (p) => {
      const dl = aenderung(A, p.L, p.dT);
      return [
        `a) ${eq(`Δl = α_l · l₁ · Δt = ${alphaText(A)} 1/°C · ${p.L} mm · ${p.dT} °C = ${fmt(dl, 3)} mm`)}`,
        'b) Das Loslager lässt die Längenänderung zu. Es nimmt nur radiale Kräfte auf.',
        'Das Festlager fixiert die Welle axial. Es nimmt radiale Kräfte und die ganze Axialkraft auf.',
        `α_l für Stahl, unlegiert: ${alphaText(A)} 1/°C (Tabellenbuch, Stoffwerte). Mehr dazu im Kapitel Pressverband.`,
      ];
    },
  }),
  task<P>({
    id: 'w21', karte: 'zapfen', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: zwei Festlager',
    gen: reihen,
    draw: () => B.festLos({ zweiFest: true }),
    text: () => 'Ein Konstrukteur baut eine lange Welle mit zwei Festlagern ein. Im Betrieb wird die Welle warm. Was passiert?',
    asks: (p) => [
      wahl('Folge', p.o[0], 'Die Lager verspannen sich und werden heiss', [
        ['Nichts, Stahl dehnt sich bei Wärme nicht messbar aus', 'Stahl dehnt sich aus, etwa 0,012 mm pro Meter und Kelvin.'],
        ['Die Welle wird kürzer und fällt aus den Lagern', 'Bei Wärme wird die Welle länger, nicht kürzer.'],
        ['Die Welle dreht schneller, weil sie leichter läuft', 'Die Drehzahl kommt vom Antrieb, nicht von der Wärme.'],
      ]),
    ],
    tipps: () => ['Was macht Stahl, wenn er warm wird?', 'Zwei Festlager halten die Welle an beiden Enden axial fest.', 'Wohin geht die Dehnung?'],
    loesung: () => ['Die Welle wird länger, kann aber nicht ausweichen.', 'Es entstehen grosse Axialkräfte. Die Lager verspannen, werden heiss und fallen aus.', 'Richtig: ein Festlager und ein Loslager.'],
  }),
];
