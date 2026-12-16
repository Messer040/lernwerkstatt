// Probeklausur «Gewinde und Schrauben» im Stil der Klausuren Maschinentechnik. Der Lehrer baut die Tests aus Machine World
// (Elias 13.12.): darum Fragen entlang MW 2.1 und 2.2 (S. 10–32). Eigene Worte, eigene Werte.
// Normwerte: Gewinde TB S. 212, 214, 215; Sägengewinde 33° FK S. 429; Schrauben TB S. 214 (S), Klassen MW S. 27.
// Punkte im Aufgabentitel, total 30 P.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, RF, sauber, W } from '../hilfe';
import * as G from '../../zeichnung/gewinde/bilder-mw';
import { innengewinde } from '../../zeichnung/gewinde/bilder';
import { FEIN_MASSE, REGEL_TB, gangzahl, gewindeMasse } from '../../zeichnung/gewinde/daten';
import * as B from './bilder';
import { REGEL, mutterKlasse, re, rm, type Klasse } from './rechnen';

const SRC = 'Probeklausur Gewinde und Schrauben (Stil Klausur, nach Machine World 2.1 und 2.2)';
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

/** MW S. 13–17. */
const GEWINDE: A3 = [
  ['Ein Linksgewinde erkennt man in der Bezeichnung am Zusatz LH.', true, 'LH heisst left-hand. Ohne Zusatz ist das Gewinde rechtsgängig.'],
  ['Ein Gewinde ohne Zusatz in der Bezeichnung ist linksgängig.', false, 'Das Standardgewinde ist rechtsgängig. Links steht immer mit LH.'],
  ['Das kegelige Rohrgewinde dichtet selbst.', true, 'Beim Anziehen pressen sich die kegeligen Flanken zusammen.'],
  ['Das zylindrische Rohrgewinde G dichtet ohne Dichtmittel.', false, 'Es ist nicht dicht. Es braucht eine Dichtung oder ein Dichtmittel.'],
  ['Das Sägengewinde nimmt in eine Richtung eine sehr hohe Axialkraft auf.', true, 'Die steile Flanke trägt. Darum nimmt man es zum Beispiel für Pressen.'],
  ['Mehrgängige Gewinde braucht man, wenn wenige Umdrehungen einen grossen Weg geben sollen.', true, 'Ein Beispiel ist der Deckel vom Konservenglas. Er schliesst mit weniger als einer Umdrehung.'],
  ['Bei einem dreigängigen Gewinde ist die Steigung gleich gross wie die Teilung.', false, 'Das gilt nur eingängig. Dreigängig ist die Steigung dreimal so gross wie die Teilung.'],
  ['Beide Pedale am Velo haben ein Rechtsgewinde.', false, 'Das linke Pedal hat ein Linksgewinde. Sonst löst es sich beim Fahren.'],
];

/** MW S. 21–25. */
const SCHRAUBE: A3 = [
  ['Bei einer angezogenen Schraube trägt der erste Gewindegang der Mutter am meisten.', true, 'Nach Buch sind es 32 % im ersten und 25 % im zweiten Gang.'],
  ['Alle Gewindegänge der Mutter tragen gleich viel.', false, 'Die ersten Gänge an der Auflage tragen am meisten: 32 % und 25 %.'],
  ['Innensechsrund (Torx) eignet sich gut für Montageautomaten.', true, 'Es braucht keine Axialkraft und der Kopf wird nicht beschädigt.'],
  ['Beim Kreuzschlitz muss man den Schraubendreher in die Schraube drücken.', true, 'Er braucht eine Axialkraft, sonst rutscht er heraus.'],
  ['Eine Passschraube darf auch Querkräfte aufnehmen.', true, 'Ihr Schaft sitzt ohne grosses Spiel in der geriebenen Bohrung.'],
  ['Eine Dehnschraube nimmt man vor allem für ruhig belastete, kurze Verbindungen.', false, 'Sie ist für wechselnde Belastung und lange Schrauben gedacht.'],
  ['Ein Gewindestift sichert die Lage von Bauteilen.', true, 'Er hat keinen Kopf und drückt zum Beispiel einen Stellring auf die Welle.'],
  ['Eine Senkschraube nimmt man, wenn der Kopf nicht vorstehen darf.', true, 'Der kegelige Kopf zentriert sich selbst. Das Bauteil darf auch dünn sein.'],
];

/** Verwendung (MW S. 21): Fall, richtige Schraube, falsche mit Grund. */
const FALL: { t: string; r: number }[] = [
  { t: 'Zwei Rohrflansche werden verbunden. Beide Seiten sind gut zugänglich.', r: 0 },
  { t: 'Ein Flansch wird an ein dickes Pumpengehäuse aus Stahl geschraubt. Von hinten kommt man nicht heran.', r: 1 },
  { t: 'Ein Zylinderkopf sitzt auf einem Gussgehäuse. Er wird für die Wartung oft abgenommen.', r: 2 },
];
const ART = ['Durchsteckschraube', 'Einziehschraube', 'Stiftschraube'];
const ART_WARUM = [
  'Die Durchsteckschraube braucht eine Mutter auf der Rückseite.',
  'Die Einziehschraube dreht man jedes Mal ins Innengewinde. Es nützt sich beim häufigen Lösen ab.',
  'Die Stiftschraube bleibt im Gehäuse stecken. Das lohnt sich nur, wenn man oft löst und das Gewinde weich ist.',
];
const BILD = ['durchsteck', 'kopf', 'stift'] as const;

const MUTTER: { a: B.MutterArt; z: string }[] = [
  { a: 'hut', z: 'Sie schützt das Bolzenende und verhindert Verletzungen.' },
  { a: 'fluegel', z: 'Man löst sie oft und ohne Werkzeug.' },
  { a: 'nut', z: 'Man stellt damit axiales Spiel ein oder befestigt ein Wälzlager.' },
  { a: 'ring', z: 'Man hängt daran Maschinen oder Werkzeuge für den Transport auf.' },
  { a: 'klemmteil', z: 'Sie hält auch bei Erschütterungen und wechselnder Belastung.' },
];

/** Mehrgängige Trapezgewinde: d, Teilung P (TB S. 215). */
const TR: [number, number][] = [[16, 4], [20, 4], [24, 5], [32, 6], [40, 7]];

export const KLAUSUR: Task[] = sauber([
  // 1) Grundbegriffe (3 P), MW S. 10–12
  task({
    id: 'svk1', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 1: Gewinde, Steigung, Passgrössen (3 P)',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => G.bezeichnungen(),
    text: () => 'a) Nach welchem Prinzip erzeugt ein Gewinde mit wenig Umfangskraft eine grosse Axialkraft? b) Was ist die Steigung P bei einem eingängigen Gewinde? c) Was sind die Passgrössen?',
    asks: (p) => [
      W('a) Prinzip', p.o[0], 'schiefe Ebene, um einen Zylinder gewickelt', [
        ['Hebel, mit dem Drehpunkt in der Zylinderachse', 'Der Schraubenschlüssel ist ein Hebel. Das Gewinde selbst ist eine schiefe Ebene.'],
        ['Keil, in den Spalt zwischen zwei Teilen getrieben', 'Der Gewindegang läuft rundherum. Abgewickelt gibt er eine schiefe Ebene.'],
      ]),
      W('b) Steigung P', p.o[1], 'der Weg längs der Achse bei einer Umdrehung', [
        ['der Weg am Umfang bei einer Umdrehung', 'Das ist der Umfang π · d. Die Steigung misst man längs der Achse.'],
        ['der Winkel zwischen den beiden Flanken', 'Das ist der Flankenwinkel.'],
      ]),
      W('c) Passgrössen', p.o[2], 'Flankendurchmesser, Steigung, Flankenwinkel', [
        ['Nenndurchmesser, Gewindelänge, Flankenwinkel', 'Die Gewindelänge muss bei Schraube und Mutter nicht gleich sein.'],
        ['Kerndurchmesser, Gewindetiefe, Schlüsselweite', 'Am Kern ist immer Spiel. Und die Schlüsselweite gehört zum Kopf.'],
      ]),
    ],
    tipps: () => ['Wickle den Gewindegang in Gedanken ab. Welche Form entsteht?', 'Schraube und Mutter berühren sich nur an den Flanken.'],
    loesung: () => [
      'a) Der abgewickelte Gewindegang ist eine schiefe Ebene. Grundseite π · d_2, Höhe P.',
      'b) Bei einer Umdrehung rückt die Mutter um die Steigung P weiter.',
      'c) Flankendurchmesser, Steigung und Flankenwinkel müssen bei Schraube und Mutter innerhalb der Toleranz übereinstimmen.',
    ],
  }),
  // 2) Normbezeichnung (4 P), MW S. 14, Aufgaben 2.1.7–2.1.8
  task({
    id: 'svk2', karte: 'klausur', stufe: 2, familie: 'rechnen', src: SRC,
    title: 'Klausur 2: Mehrgängiges Trapezgewinde (4 P)',
    gen: () => { const [d, P] = pick(TR), n = d > 20 ? pick([2, 3]) : 2; return { d, P, n, u: pick([4, 5, 8, 10]), o: ord(3) }; },
    draw: (p) => G.gaenge(p.n, { P: 'P', Ph: 'Ph' }),
    text: (p) => `Auf einer Zeichnung steht Tr${p.d}×${p.n * p.P} (P${p.P}). a) Wie gross ist der Nenndurchmesser? b) Wie viele Gänge hat das Gewinde? c) Wie weit bewegt sich die Mutter bei ${p.u} Umdrehungen? d) Wo setzt man mehrgängige Gewinde ein?`,
    asks: (p) => [
      { k: 'a) Nenn-⌀', unit: 'mm', v: p.d, exakt: true }, { k: 'b) Gangzahl', unit: '', v: gangzahl(p.n * p.P, p.P), exakt: true }, { k: 'c) Weg', unit: 'mm', v: p.u * p.n * p.P },
      W('d) Einsatz', p.o[0], 'bei Spindeln und Verschlüssen, die sich schnell bewegen sollen', [
        ['bei Befestigungsschrauben, die besonders fest halten sollen', 'Mit grosser Steigung löst sich eine Schraube leichter. Befestigungsgewinde sind eingängig.'],
        ['bei Messspindeln, die sich besonders fein einstellen lassen', 'Dafür braucht es eine kleine Steigung, also ein Feingewinde.'],
      ]),
    ],
    fehler: (p) => [
      { ask: 2, v: p.u * p.P, msg: 'P ist die Teilung, der Abstand zum nächsten Gang. Pro Umdrehung rückt die Mutter um P_h weiter.' },
      { ask: 2, v: p.u * p.n * p.n * p.P, msg: 'Die erste Zahl nach dem × ist schon die ganze Steigung P_h.' },
    ],
    tipps: () => ['Aufbau: Tr Nenndurchmesser × Steigung P_h (Teilung P).', 'Gangzahl: Wie oft passt P in P_h?', 'Eine Umdrehung schiebt die Mutter um P_h.'],
    loesung: (p) => [
      `a) Tr = metrisches ISO-Trapezgewinde, Nenndurchmesser ${l(`d = ${p.d} mm`)}`,
      `b) ${eq(`n = P_h : P = ${p.n * p.P} mm : ${p.P} mm = ${p.n}`)} Gänge`,
      `c) ${eq(`${l('s')} = u · P_h = ${p.u} · ${p.n * p.P} mm = ${l(`${p.u * p.n * p.P} mm`)}`)}`,
      'd) Beispiele: schnelle Verstellspindeln, Pressen, Schraubverschlüsse von Konservengläsern und Flaschen.',
    ],
  }),
  // 3) Regel- und Feingewinde (4 P), MW S. 15, Aufgabe 2.1.17
  task({
    id: 'svk3', karte: 'klausur', stufe: 2, familie: 'rechnen', src: `${SRC}; Formel: TB S. 214`,
    title: 'Klausur 3: Regelgewinde und Feingewinde (4 P)',
    gen: () => { const [d, P] = pick(FEIN_MASSE.filter(([x]) => REGEL_TB[x])); return { d, P, o: ord(3, 3, 3) }; },
    draw: (p) => G.regelFein({ regel: `M${p.d}`, fein: `M${p.d}×${fmt(p.P)}` }),
    text: (p) => `Vergleichen Sie M${p.d} mit dem Feingewinde M${p.d}×${fmt(p.P)}. a) Berechnen Sie den Kerndurchmesser d_3 des Feingewindes (d_3 = d − 1,2269 · P). b) Wie ist er im Vergleich zum Regelgewinde? c) Wie sind Nenndurchmesser und Flankenwinkel? d) Welches Gewinde ist stärker selbsthemmend?`,
    asks: (p) => [
      { k: 'a) d_3', unit: 'mm', v: gewindeMasse(p.d, p.P).d3, d: 2, tol: 0.004 },
      W('b) Kerndurchmesser', p.o[0], 'grösser als beim Regelgewinde', [['kleiner als beim Regelgewinde', 'Kleine Steigung heisst flacherer Gang. Es bleibt mehr Kern stehen.'], ['gleich wie beim Regelgewinde', 'Gleich ist nur der Nenndurchmesser. Der Gang ist beim Feingewinde flacher.']]),
      W('c) Nenn-⌀ und Winkel', p.o[1], 'beide gleich', [['beide kleiner', 'Nur Steigung und Gewindetiefe sind kleiner.'], ['Nenn-⌀ gleich, Winkel kleiner', 'Beide sind metrische ISO-Gewinde mit 60°.']]),
      W('d) Stärker selbsthemmend', p.o[2], 'das Feingewinde, sein Steigungswinkel ist kleiner', [['das Regelgewinde, sein Steigungswinkel ist kleiner', 'Das Regelgewinde hat die grössere Steigung und damit den grösseren Winkel.'], ['beide gleich, ihr Flankenwinkel ist gleich', 'Es zählt auch der Steigungswinkel. Er ist beim Feingewinde kleiner.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: gewindeMasse(p.d, REGEL_TB[p.d].P).d3, msg: `Das ist d_3 vom Regelgewinde. Beim Feingewinde ist P = ${fmt(p.P)} mm.` },
      { ask: 0, v: p.d - p.P, msg: 'd − P ist der Kernlochbohrer für die Mutter, nicht der Kern der Schraube.' },
    ],
    tipps: () => ['Die Zahl nach dem × ist die Steigung.', 'Feine Gänge schneiden weniger tief ein.', 'Eine flache Rampe: Da rutscht nichts von selbst hinunter.'],
    loesung: (p) => {
      const P = REGEL_TB[p.d].P;
      return [
        `a) ${eq(`${l('d_3')} = ${l('d')} − 1,2269 · P = ${p.d} mm − 1,2269 · ${fmt(p.P)} mm = ${l(`${fmt(gewindeMasse(p.d, p.P).d3, 2)} mm`)}`)}`,
        `b) Regelgewinde M${p.d} mit P = ${fmt(P)} mm: d_3 = ${fmt(gewindeMasse(p.d, P).d3, 2)} mm. Der Kern vom Feingewinde ist grösser.`,
        'c) Nenndurchmesser und Flankenwinkel (60°) sind gleich.',
        'd) Feingewinde: kleinerer Steigungswinkel, stärkere Selbsthemmung und feiner einstellbar.',
      ];
    },
  }),
  // 4) Aussagen Gewinde (4 P), MW S. 13–17
  task({
    id: 'svk4', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 4: Gewindearten, richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(GEWINDE), r: pick([['M', 'G', 'S'], ['G', 'Tr', 'S'], ['M', 'Tr', 'Rd']]) as G.ProfilArt[] }),
    draw: (p) => G.profile(p.r),
    text: () => 'Das Bild zeigt drei Gewindeprofile. Beurteilen Sie die Aussagen mit «richtig» oder «falsch».',
    asks: (p) => rfListe(GEWINDE, p.i),
    tipps: () => ['LH = left-hand.', 'Kegelig presst sich fest, zylindrisch hat Spiel.', 'Teilung = Abstand zum nächsten Gang. Steigung = Weg pro Umdrehung.'],
    loesung: (p) => rfLoesung(GEWINDE, p.i),
  }),
  // 5) Befestigungs- und Bewegungsgewinde (2 P), MW S. 15–18, Aufgaben 2.1.10 und 2.1.15
  task({
    id: 'svk5', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 5: Warum hält die Schraube, die Spindel aber nicht? (2 P)',
    gen: () => ({ o: ord(4, 3) }),
    draw: () => B.ebene({ alpha: 'α' }),
    text: () => 'a) Vergleichen Sie Befestigungsgewinde mit Bewegungsgewinden. Was stimmt? b) Weshalb löst sich eine Schraube unter ruhiger Last nicht von selbst?',
    asks: (p) => [
      W('a) Befestigungsgewinde', p.o[0], 'Flankenwinkel grösser, Steigung kleiner', [
        ['Flankenwinkel kleiner, Steigung kleiner', 'Metrisch sind es 60°, beim Trapezgewinde nur 30°. Der Winkel ist also grösser.'],
        ['Flankenwinkel grösser, Steigung grösser', 'Die grosse Steigung haben die Bewegungsgewinde. Sie sollen Weg machen.'],
        ['Flankenwinkel kleiner, Steigung grösser', 'Genau umgekehrt. Denke an M16 mit 60° und Tr16 mit 30°.'],
      ]),
      W('b) Grund', p.o[1], 'Die Reibkraft ist grösser als die Hangabtriebskraft.', [
        ['Die Reibkraft ist kleiner als die Hangabtriebskraft.', 'Dann würde die Mutter von selbst hinunterdrehen.'],
        ['Die Normalkraft ist kleiner als die Hangabtriebskraft.', 'Bei kleinem Steigungswinkel ist die Normalkraft viel grösser. Es zählt die Reibkraft.'],
      ]),
    ],
    tipps: () => ['Metrisches Gewinde 60°, Trapezgewinde 30°.', 'Stell dir eine Kiste auf einer flachen Rampe vor.'],
    loesung: () => [
      'a) Befestigungsgewinde (M): 60°, kleine Steigung. Bewegungsgewinde (Tr): 30°, grössere Steigung, weniger Reibung.',
      `b) Kleiner Steigungswinkel: ${eq(`${f('F_R')} > ${f('F_H')}`)}. Das heisst Selbsthemmung. Bei einer Spindel mit grosser Steigung ist die Reibung kleiner als der Hangabtrieb. Sie dreht leicht.`,
    ],
  }),
  // 6) Kernloch und Gewindesackloch (3 P), MW Aufgabe 2.1.18
  task({
    id: 'svk6', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC}; Kernloch: TB S. 214`,
    title: 'Klausur 6: Gewindesackloch anreissen (3 P)',
    gen: () => { const d = pick([10, 16, 20, 24]), b = Math.round((d * pick([1.5, 1.75, 2])) / 2) * 2; return { d, b, t: b + Math.round(d * 0.5), o: ord(3) }; },
    draw: (p) => innengewinde({ m: `M${p.d}`, b: String(p.b), t: String(p.t) }),
    text: (p) => `In einen Stahlblock kommt ein Gewindesackloch M${p.d}×${p.b}/${p.t}. Die Steigung ist ${l(`P = ${fmt(REGEL_TB[p.d].P)} mm`)}. a) Mit welchem Durchmesser bohren Sie das Kernloch? b) Wie tief bohren Sie? c) Warum ist die Bohrung tiefer als das Gewinde?`,
    asks: (p) => [
      { k: 'a) Kernloch-⌀', unit: 'mm', v: p.d - REGEL_TB[p.d].P, exakt: true }, { k: 'b) Bohrtiefe', unit: 'mm', v: p.t, exakt: true },
      W('c) Grund', p.o[0], 'Der Gewindebohrer hat vorne einen Anschnitt, und die Späne brauchen Platz.', [
        ['Die Schraube dehnt sich beim Anziehen, und ihr Ende braucht diesen Platz.', 'Die Schraube wird nur um Hundertstel länger. Es geht um das Werkzeug.'],
        ['Der Bohrer verläuft am Anfang, und die Bohrung wird erst unten genau.', 'Die Bohrung ist über die ganze Länge brauchbar. Es geht um den Gewindebohrer.'],
      ]),
    ],
    fehler: (p) => [{ ask: 0, v: p.d, msg: 'So bleibt kein Werkstoff für das Gewinde. Rechne d − P.' }, { ask: 1, v: p.b, msg: 'Das ist die nutzbare Gewindelänge. Die Bohrtiefe steht nach dem Schrägstrich.' }],
    tipps: () => ['Kernlochbohrer = Nenndurchmesser minus Steigung.', 'Vor dem Schrägstrich steht die Gewindelänge, danach die Bohrtiefe.'],
    loesung: (p) => [
      `a) ${eq(`${l('d_Bohrer')} = ${l('d')} − P = ${p.d} mm − ${fmt(REGEL_TB[p.d].P)} mm = ${l(`${fmt(p.d - REGEL_TB[p.d].P)} mm`)}`)}`,
      `b) Gewindelänge ${p.b} mm, Bohrtiefe ${l(`${p.t} mm`)}`,
      'c) Die ersten Zähne des Gewindebohrers (Anschnitt) schneiden noch kein volles Gewinde. Und unten sammeln sich Späne.',
    ],
  }),
  // 7) Verwendung der Schrauben (2 P), MW S. 21
  task({
    id: 'svk7', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Klausur 7: Durchsteck-, Einzieh- oder Stiftschraube (2 P)',
    gen: () => ({ b: pick([0, 1, 2]), i: pick([0, 1, 2]), o: ord(3, 3) }),
    draw: (p) => B.verbindung({ art: BILD[p.b], titel: 'Schraubverbindung' }),
    text: (p) => `a) Welche Art der Schraubverbindung zeigt das Bild? b) ${FALL[p.i].t} Welche Art nehmen Sie dort?`,
    asks: (p) => {
      const merk = ['Sie hat eine Mutter und geht durch beide Teile.', 'Sie hat einen Kopf und greift in ein Innengewinde im unteren Teil.', 'Sie hat keinen Kopf. Ein Ende steckt im Gehäuse, am anderen sitzt die Mutter.'];
      const w = (k: string, o: number[], r: number, g: string[]) => W(k, o, ART[r], [0, 1, 2].filter((j) => j !== r).map((j) => [ART[j], g[j]] as [string, string]));
      return [w('a) Im Bild', p.o[0], p.b, merk), w('b) Passend', p.o[1], FALL[p.i].r, ART_WARUM)];
    },
    tipps: () => ['Suche Kopf, Mutter und Innengewinde.', 'Frage dich: Kommt man von hinten heran? Wird oft gelöst?'],
    loesung: (p) => [
      `a) ${ART[p.b]}.`,
      `b) ${ART[FALL[p.i].r]}. ${['Beide Seiten sind zugänglich: Schraube durchstecken, Mutter anziehen.', 'Das Gehäuse bekommt ein Innengewinde. Eine Mutter hat keinen Platz.', 'Der Stift bleibt im Guss. Gelöst wird nur die Mutter, das Innengewinde bleibt heil.'][FALL[p.i].r]}`,
    ],
  }),
  // 8) Aussagen Schrauben (4 P), MW S. 22–25
  task({
    id: 'svk8', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 8: Schrauben, richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(SCHRAUBE), a: pick(['durchsteck', 'kopf', 'pass', 'dehn'] as const) }),
    draw: (p) => B.verbindung({ art: p.a, titel: 'Schraubverbindung' }),
    text: () => 'Beurteilen Sie die Aussagen zu Schrauben mit «richtig» oder «falsch».',
    asks: (p) => rfListe(SCHRAUBE, p.i),
    tipps: () => ['Die Gänge an der Auflage sind am stärksten belastet.', 'Passschraube: genaue Bohrung. Dehnschraube: dünner, langer Schaft.'],
    loesung: (p) => rfLoesung(SCHRAUBE, p.i),
  }),
  // 9) Muttern (1 P), MW S. 26
  task({
    id: 'svk9', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Klausur 9: Welche Mutter ist das? (1 P)',
    gen: () => { const r = mischen([...MUTTER.keys()]).slice(0, 4); return { r, z: pick([0, 1, 2, 3]), o: ord(4) }; },
    draw: (p) => B.muttern(p.r.map((i) => MUTTER[i].a)),
    text: (p) => `${MUTTER[p.r[p.z]].z} Wie heisst diese Mutter?`,
    asks: (p) => [W('Name', p.o[0], B.MUTTER_NAME[MUTTER[p.r[p.z]].a], p.r.filter((_, i) => i !== p.z).map((i) => [B.MUTTER_NAME[MUTTER[i].a], `Nicht ganz. Für diese Mutter gilt: ${MUTTER[i].z}`] as [string, string]))],
    tipps: () => ['Suche im Bild die Form, die zum Zweck passt.', 'Der Name beschreibt meistens die Form.'],
    loesung: (p) => p.r.map((i, n) => `${'ABCD'[n]}: ${B.MUTTER_NAME[MUTTER[i].a]}. ${MUTTER[i].z}`),
  }),
  // 10) Festigkeitsklasse, Kraft und Sicherung (3 P), MW S. 27–30, Aufgaben 2.2.5–2.2.12
  task({
    id: 'svk10', karte: 'klausur', stufe: 2, familie: 'kette', src: `${SRC}; S: TB S. 214`,
    title: 'Klausur 10: Festigkeitsklasse und Setzen (3 P)',
    gen: () => ({ kl: pick(['5.6', '6.8', '8.8', '10.9'] as Klasse[]), d: pick([8, 10, 12, 16] as const), o: ord(3, 3) }),
    draw: (p) => B.kopfKlasse(p.kl, { mutter: '?' }),
    text: (p) => `Eine Schraube M${p.d} hat die Festigkeitsklasse ${p.kl}. Der Spannungsquerschnitt ist S = ${fmt(REGEL[p.d].S, 1)} mm². a) Ab welcher Zugkraft dehnt sie sich bleibend? b) Welche Klasse braucht die Mutter und warum? c) Nach dem Anziehen lässt die Vorspannung nach, ohne dass sich die Schraube dreht. Was ist passiert?`,
    asks: (p) => {
      const z = mutterKlasse(p.kl);
      return [
        { k: 'a) F', unit: 'kN', v: (re(p.kl) * REGEL[p.d].S) / 1000 },
        W('b) Mutter', p.o[0], `Klasse ${z}, sonst reisst das Gewinde der Mutter aus`, [
          [`Klasse ${z - 1}, damit die Mutter vor der Schraube nachgibt`, 'Dann ist die Mutter das schwächste Glied. Ihr Gewinde reisst aus.'],
          [`Klasse ${p.kl.split('.')[1]}, die zweite Zahl gilt für die Mutter`, 'Die zweite Zahl beschreibt das Verhältnis von Streckgrenze zu Zugfestigkeit. Für die Mutter zählt die erste.'],
        ]),
        W('c) Ursache', p.o[1], 'Setzen: Rauheiten an den Auflagen werden eingeebnet.', [
          ['Losdrehen: Querkräfte schieben die Teile hin und her.', 'Beim Losdrehen dreht sich die Schraube oder die Mutter. Hier nicht.'],
          ['Streckgrenze: Die Schraube ist beim Anziehen gerissen.', 'Bei der Streckgrenze reisst noch nichts. Und eine gerissene Schraube hält gar nicht mehr.'],
        ]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: (rm(p.kl) * REGEL[p.d].S) / 1000, msg: 'Das ist die Kraft beim Bruch (R_m). Bleibend dehnt sie sich schon ab R_e.' },
      { ask: 0, v: (re(p.kl) * Math.PI * p.d * p.d) / 4000, msg: 'Nimm den Spannungsquerschnitt S, nicht die Fläche aus dem Nenndurchmesser.' },
    ],
    tipps: () => ['R_e = erste Zahl · zweite Zahl · 10.', 'F = R_e · S. N/mm² mal mm² gibt N.', 'Unterscheide: Dreht sich etwas oder nicht?'],
    loesung: (p) => [
      `a) ${eq(`R_e = Z_1 · Z_2 · 10 = ${p.kl.split('.').join(' · ')} · 10 = ${re(p.kl)} N/mm²`)}. ${eq(`${f('F')} = R_e · S = ${re(p.kl)} N/mm² · ${fmt(REGEL[p.d].S, 1)} mm² = ${fmt(re(p.kl) * REGEL[p.d].S, 0)} N = ${f(`${fmt((re(p.kl) * REGEL[p.d].S) / 1000, 1)} kN`)}`)}`,
      `b) Mutter Klasse ${mutterKlasse(p.kl)}: gleich wie die erste Zahl der Schraube.`,
      'c) Setzen. Abhilfe: wenige, glatte Trennfugen, grössere Auflage mit harter Scheibe, lange dünne Schrauben oder Spannscheiben. Gegen Losdrehen hilft zum Beispiel Klebstoff.',
    ],
  }),
]);
