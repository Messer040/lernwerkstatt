// Aufgaben zum Kapitel Riemen und Ketten, nach Machine World Kap. 4.3 und 4.4 (Seiten von Elias, 10.12.2026). Eigene Worte und Bilder.
import { task, type Task } from '../../../core/types';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, RF, sauber, W } from '../hilfe';
import * as B from './bilder';
import type { Bolzen, Profil, Rille } from './bilder';
import { AUFGABEN_BUCH } from './aufgaben-buch';

const MW = 'nach Machine World, Aufgabe ';
const PI = Math.PI;
type X = [string, string];
const ggT = (a: number, b: number): number => (b ? ggT(b, a % b) : a);

// ---------- Riemenarten ----------
const ART: Record<Profil, { name: string; merk: string; schluss: 'K' | 'F' }> = {
  flach: { name: 'Flachriemen', merk: 'ein flaches Band aus mehreren Schichten', schluss: 'K' },
  rund: { name: 'Rundriemen', merk: 'ein runder Querschnitt', schluss: 'K' },
  keil: { name: 'Keilriemen', merk: 'ein einzelnes Trapez mit Kordfäden', schluss: 'K' },
  verbund: { name: 'Verbundkeilriemen', merk: 'wenige grosse Keile unter einem gemeinsamen Rücken (Kraftband)', schluss: 'K' },
  polyv: { name: 'Keilrippenriemen', merk: 'viele kleine, spitze Rippen unter einem flachen Rücken (Rippenband, Poly-V)', schluss: 'K' },
  zahn: { name: 'Zahnriemen', merk: 'Zähne quer zur Laufrichtung', schluss: 'F' },
};
const ARTEN = Object.keys(ART) as Profil[];
const NAH: Record<Profil, Profil[]> = { flach: ['zahn', 'polyv', 'rund'], rund: ['keil', 'flach', 'zahn'], keil: ['verbund', 'polyv', 'rund'], verbund: ['polyv', 'keil', 'zahn'], polyv: ['verbund', 'keil', 'zahn'], zahn: ['flach', 'polyv', 'verbund'] };

// ---------- Einsatz von Flach- und Keilriemen (4.3.5) ----------
const EINSATZ: { a: Profil; r: string; falsch: X[]; warum: string; warumF: X[]; mehr: string }[] = [
  {
    a: 'flach', r: 'Förderband oder Transportriemen', falsch: [['Antrieb der Nockenwelle im Motor', 'Dort darf nichts rutschen. Dafür nimmt man Zahnriemen oder Kette.'], ['Hubwerk am Gabelstapler', 'Dort trägt eine Flyerkette die Last.']],
    warum: 'biegsam, laufruhig, auch für hohe Geschwindigkeit', warumF: [['formschlüssig, darum ganz ohne Schlupf', 'Das gilt für den Zahnriemen. Der Flachriemen arbeitet mit Reibung.'], ['kleine Vorspannung, kaum Last auf den Lagern', 'Umgekehrt: Der Flachriemen braucht viel Vorspannung.']],
    mehr: 'Weitere: Generatorantrieb, Mühle, alte Transmission in der Werkstatt, Textilmaschine.',
  },
  {
    a: 'keil', r: 'Ständerbohrmaschine oder Kompressor', falsch: [['Steuerantrieb mit fester Winkellage', 'Ein Keilriemen kann rutschen. Die Winkellage bliebe nicht genau.'], ['Transportband für leichte Pakete', 'Ein Band braucht eine breite, ebene Fläche. Das ist ein Flachriemen.']],
    warum: 'grosse Kraft bei wenig Platz und Vorspannung', warumF: [['ganz ohne Schlupf und feste Winkellage', 'Auch der Keilriemen arbeitet mit Reibung und hat etwas Schlupf.'], ['Schmierung mit Öl, darum wenig Verschleiss', 'Riemen laufen trocken. Mit Öl würden sie rutschen.']],
    mehr: 'Weitere: Drehmaschine mit Keilriemen, Rasenmäher, Waschmaschine und Lichtmaschine am Auto (heute oft Poly-V).',
  },
];

// ---------- Rollenkette (4.4.2) ----------
const TEIL: { n: number; name: string; werk: string; bez: string; bf: X[]; tut: string; tf: X[] }[] = [
  { n: 1, name: 'Aussenlasche', werk: 'Vergütungsstahl', bez: '42CrMo4', bf: [['16MnCr5', 'Das ist ein Einsatzstahl. Er passt zum Bolzen.'], ['PA 66', 'Das ist ein Kunststoff (Polyamid). Er hält den Zug in der Lasche nicht.']], tut: 'verbindet zwei Bolzen', tf: [['verbindet zwei Büchsen', 'Das macht die Innenlasche.'], ['rollt am Zahn ab', 'Das macht die Rolle.']] },
  { n: 2, name: 'Innenlasche', werk: 'Vergütungsstahl', bez: 'C45E', bf: [['16MnCr5', 'Das ist ein Einsatzstahl. Er passt zum Bolzen.'], ['POM', 'Das ist ein Kunststoff. Er hält den Zug in der Lasche nicht.']], tut: 'verbindet zwei Büchsen', tf: [['verbindet zwei Bolzen', 'Das macht die Aussenlasche.'], ['rollt am Zahn ab', 'Das macht die Rolle.']] },
  { n: 3, name: 'Kettenbolzen', werk: 'legierter Einsatzstahl', bez: '16MnCr5', bf: [['C45E', 'Das ist ein unlegierter Vergütungsstahl. Er passt zur Lasche.'], ['PA 66', 'Ein Kunststoff ist für den Bolzen viel zu weich.']], tut: 'ist die Achse im Gelenk', tf: [['rollt am Zahn ab', 'Das macht die Rolle aussen auf der Büchse.'], ['hält zwei Büchsen auf Abstand', 'Das macht die Innenlasche.']] },
  { n: 4, name: 'Büchse', werk: 'Stahl oder Kunststoff', bez: 'C15E', bf: [['EN-GJL-200', 'Das ist Gusseisen mit Lamellengrafit. Es ist für ein dünnes Rohr zu spröde.'], ['CuZn37', 'Das ist Messing. Üblich sind hier Stahl oder Kunststoff.']], tut: 'dreht sich auf dem Bolzen', tf: [['ist die Achse im Gelenk', 'Das ist der Bolzen im Innern der Büchse.'], ['verbindet zwei Bolzen', 'Das macht die Aussenlasche.']] },
  { n: 5, name: 'Rolle', werk: 'Stahl oder Kunststoff', bez: 'PA 66', bf: [['EN-GJL-200', 'Gusseisen ist spröde. Es würde bei den Stössen am Zahn brechen.'], ['CuZn37', 'Das ist Messing. Üblich sind hier Stahl oder Kunststoff.']], tut: 'rollt am Zahn ab', tf: [['verbindet zwei Büchsen', 'Das macht die Innenlasche.'], ['ist die Achse im Gelenk', 'Das ist der Bolzen.']] },
];
const BOLZ: Record<Bolzen, { name: string; merk: string; mf: X[]; ein: string; ef: X[] }> = {
  zahn: { name: 'Zahnkette', merk: 'Die Laschen haben selbst Zähne', mf: [['Lose Rollen sitzen auf Büchsen', 'Das ist die Rollenkette. Bolzenketten haben keine Rollen.'], ['Die Glieder sind ovale Ringe', 'Das ist eine Gliederkette.']], ein: 'leiser Steuerantrieb im Motor', ef: [['Hubkette am Gabelstapler', 'Das ist eine Flyerkette. Sie läuft über glatte Rollen.'], ['Handkette am Flaschenzug', 'Das ist meist eine Gliederkette aus ovalen Ringen.']] },
  flyer: { name: 'Flyerkette', merk: 'Viele Laschen liegen dicht nebeneinander', mf: [['Die Laschen haben selbst Zähne', 'Das ist die Zahnkette.'], ['Ein dicker Bolzen liegt in der Mitte frei', 'Das ist die Gallkette. Nur dort kann ein Zahn eingreifen.']], ein: 'Hubkette am Gabelstapler', ef: [['Fahrradkette am Hinterrad', 'Das ist eine Rollenkette. In die Flyerkette kann kein Zahn eingreifen.'], ['Steuerkette im Motor', 'Dort braucht es Zähne oder Rollen für den Eingriff ins Rad.']] },
  gall: { name: 'Gallkette', merk: 'Ein dicker Bolzen liegt in der Mitte frei', mf: [['Lose Rollen sitzen auf Büchsen', 'Das ist die Rollenkette. Hier greift der Zahn direkt am Bolzen an.'], ['Viele Laschen liegen dicht nebeneinander', 'Das ist die Flyerkette.']], ein: 'Stauwehr und langsame Hebezeuge', ef: [['Nockenwelle mit hoher Drehzahl', 'Ohne Rollen gibt es viel Reibung. Die Gallkette ist nur für langsame Antriebe.'], ['Fahrradkette am Hinterrad', 'Das ist eine Rollenkette.']] },
};
const BOLZEN = Object.keys(BOLZ) as Bolzen[];

const RILLE: Record<Rille, string> = {
  flanke: 'Der Riemen liegt an beiden Flanken an. Unter ihm bleibt Luft.',
  grund: 'Der Riemen ist zu schmal. Er liegt auf dem Grund und berührt die Flanken nicht. So wirkt er nur wie ein Flachriemen.',
  hoch: 'Der Riemen ist zu breit. Er steht weit aus der Rille und berührt die Flanken nur unten.',
};

const a1 = (d1: number, d2: number, a: number) => 180 - (2 * Math.asin((d2 - d1) / (2 * a)) * 180) / PI;
const ROLLE = { x1: 150, x2: 460, h: 300 } as const;

const LISTE: Task[] = [
  // ---------- Riementriebe: Überblick ----------
  task({
    id: 'rk1', karte: 'grund', stufe: 1, familie: 'begruenden', title: 'Vorteile und Nachteile von Riemen', src: MW + '4.3.1',
    gen: () => ({ o: ord(3, 3), w: pick([0, 1]) }),
    draw: () => B.trieb({ beide: true, t1: 'Motor', t2: 'Maschine', h: 320 }),
    text: () => 'Ein Motor treibt eine Maschine über einen Flachriemen an. Was spricht dafür, was dagegen?',
    asks: (p) => [
      W('a) Vorteil', p.o[0], 'läuft ruhig und dämpft Stösse', [
        ['überträgt die Drehzahl ganz genau', 'Ein Riemen mit Kraftschluss hat etwas Schlupf. Die Drehzahl ist nicht ganz genau.'],
        ['belastet die Lager nur sehr wenig', 'Umgekehrt: Der Riemen ist gespannt und zieht dauernd an den Wellen.'],
      ]),
      W('b) Nachteil', p.o[1], 'Schlupf und Last auf den Lagern', [
        ['nur für sehr kleine Achsabstände', 'Umgekehrt: Riemen überbrücken grosse Achsabstände.'],
        ['muss regelmässig geschmiert werden', 'Riemen laufen trocken. Öl macht sie sogar rutschig. Schmieren muss man Ketten.'],
      ]),
      p.w ? RF('c) «Bei Überlast kann der Flachriemen rutschen. Das schützt die Maschine.»', true, 'Doch: Er arbeitet mit Kraftschluss. Wird die Kraft zu gross, rutscht er durch.')
        : RF('c) «Ein Riemen verträgt jede Temperatur und auch Öl.»', false, 'Gummi und Kunststoff altern durch Hitze und Öl. Zudem sinkt mit Öl die Reibung.'),
    ],
    tipps: () => ['Denk an den Werkstoff: Gummi und Gewebe sind elastisch.', 'Damit der Riemen nicht rutscht, muss er gespannt sein. Wer trägt diese Kraft?', 'Vorteile: leise, dämpfend, grosser Abstand, ohne Schmierung, billig.'],
    loesung: (p) => [
      'a) <b>Vorteile:</b> ruhiger Lauf, dämpft Stösse, grosse Achsabstände, keine Schmierung, einfach und günstig, rutscht bei Überlast.',
      'b) <b>Nachteile:</b> Schlupf (ausser Zahnriemen), die Vorspannung belastet Wellen und Lager, empfindlich auf Öl und Hitze, altert, braucht Platz, muss nachgespannt werden.',
      p.w ? 'c) Richtig. Der Kraftschluss wirkt wie eine Überlastsicherung. Lange rutschen darf er aber nicht, sonst wird er heiss.' : 'c) Falsch. Öl und Hitze schaden dem Riemen.',
    ],
  }),
  task({
    id: 'rk2', karte: 'grund', stufe: 1, familie: 'bild', title: 'Riemen am Querschnitt erkennen', src: 'nach Machine World, 4.3 Einteilung',
    gen: () => ({ a: pick(ARTEN), o: ord(4, 2) }),
    draw: (p) => B.profil(p.a),
    text: () => 'Links siehst du den Riemen im Querschnitt, rechts ein Stück von der Seite. Die kleinen Kreise sind Zugfäden (Kord).',
    asks: (p) => [
      W('a) Name', p.o[0], ART[p.a].name, NAH[p.a].map((x) => [ART[x].name, `${ART[x].name}: ${ART[x].merk}.`] as X)),
      W('b) Er überträgt die Kraft', p.o[1], ART[p.a].schluss === 'K' ? 'kraftschlüssig' : 'formschlüssig', [ART[p.a].schluss === 'K' ? ['formschlüssig', 'Formschluss hat nur der Zahnriemen. Hier greifen keine Zähne quer in die Scheibe.'] : ['kraftschlüssig', 'Die Zähne greifen in die Lücken der Scheibe. Das ist Formschluss.']]),
    ],
    tipps: () => ['Ist der Querschnitt flach, rund oder keilförmig?', 'Rippen in Laufrichtung sieht man im Querschnitt. Zähne quer dazu sieht man von der Seite.', 'Reibung heisst Kraftschluss. Ineinander greifende Zähne heissen Formschluss.'],
    loesung: (p) => [`a) <b>${ART[p.a].name}</b>: ${ART[p.a].merk}.`, p.a === 'zahn' ? 'b) Formschlüssig: Die Zähne greifen in die Lücken der Scheibe.' : 'b) Kraftschlüssig: Die Reibung zwischen Riemen und Scheibe nimmt die Scheibe mit.', 'Übersicht: Flach-, Rund- und Keilriemen arbeiten mit Kraftschluss. Nur der Zahnriemen (Synchronriemen) arbeitet mit Formschluss.'],
  }),
  task({
    id: 'rk3', karte: 'grund', stufe: 2, familie: 'waswaere', title: 'Der Riemen wird gekreuzt', src: MW + '4.3.9',
    gen: () => ({ o: ord(3, 3, 3), cw: pick([true, false]) }),
    draw: (p) => B.trieb({ gekreuzt: true, cw: p.cw, r1: 60, r2: 60, x1: 180, x2: 460, h: 260 }),
    text: () => 'Ein Flachriemen wird gekreuzt aufgelegt. Die linke Scheibe treibt. Was ändert sich gegenüber dem offenen Riemen?',
    asks: (p) => [
      W('a) Drehsinn der rechten Scheibe', p.o[0], 'umgekehrt wie links', [['gleich wie links', 'Das gilt beim offenen Riemen. Verfolge den Riemen durch die Kreuzung.'], ['sie bleibt stehen', 'Der Riemen nimmt sie weiterhin mit. Nur der Drehsinn ändert sich.']]),
      W('b) Umschlingungswinkel', p.o[1], 'wird an beiden Scheiben grösser', [['wird an beiden Scheiben kleiner', 'Der Riemen läuft innen über die Mitte. Er liegt länger auf den Scheiben.'], ['bleibt an beiden Scheiben gleich', 'Offen wären es bei gleichen Scheiben 180°. Gekreuzt ist es mehr.']]),
      W('c) Nachteil', p.o[2], 'Der Riemen reibt an der Kreuzung', [['Der Riemen hat zu wenig Auflage', 'Er hat sogar mehr Auflage, weil der Winkel grösser ist.'], ['Die Drehzahl wird halb so gross', 'Die Übersetzung hängt nur von den Durchmessern ab.']]),
    ],
    tipps: () => ['Fahre mit dem Finger dem Riemen nach. Von welcher Seite kommt er rechts an?', 'Wie viel vom Umfang berührt der Riemen: die Hälfte oder mehr?', 'Was passiert dort, wo sich die zwei Trume treffen?'],
    loesung: () => ['a) Die getriebene Scheibe dreht andersherum.', 'b) Der Umschlingungswinkel wird an beiden Scheiben grösser als 180°. Der Riemen kann mehr Kraft übertragen.', 'c) An der Kreuzung reiben die Trume aneinander. Der Riemen wird verdreht und verschleisst schneller. Das geht nur mit Flach- oder Rundriemen und bei grossem Achsabstand.'],
    loesungsbild: (p) => B.trieb({ gekreuzt: true, cw: p.cw, beide: true, r1: 60, r2: 60, x1: 200, x2: 440, h: 260, a1: 'α_1', a2: 'α_2' }),
  }),

  // ---------- Reibung und Umschlingung ----------
  task({
    id: 'rk4', karte: 'kraft', stufe: 1, familie: 'begruenden', title: 'Was bestimmt die Haftreibungszahl?', src: MW + '4.3.2',
    gen: () => ({ o: ord(3, 3), n: pick([0, 1]) }),
    draw: () => B.reibung(),
    text: () => `Die Reibungskraft ist ${eq(`${f('F_R')} = μ · ${f('F_N')}`)}. Die Haftreibungszahl μ soll gross sein, damit der Riemen nicht rutscht.`,
    asks: (p) => [
      W('a) μ hängt ab von', p.o[0], 'Werkstoffpaarung und Oberfläche', [
        ['Vorspannung und Riemenbreite', 'Die Vorspannung ändert die Normalkraft F_N, nicht die Reibungszahl μ.'],
        ['Drehmoment und Achsabstand', 'Das Drehmoment bestimmt, wie viel Kraft nötig ist. Auf μ hat es keinen Einfluss.'],
      ]),
      W('b) Öl kommt auf den Riemen. Dann', p.o[1], 'wird μ kleiner und er rutscht', [
        ['wird μ grösser und er klebt', 'Öl trennt die Flächen. Die Reibung sinkt.'],
        ['bleibt μ gleich, nur F_N sinkt', 'F_N kommt von der Vorspannung. Öl ändert die Reibung, also μ.'],
      ]),
      p.n ? RF('c) «Eine Laufschicht aus Gummi haftet besser als eine glatte aus Stahl.»', true, 'Doch: Gummi auf Metall hat eine hohe Reibungszahl. Darum ist die Laufschicht oft aus Elastomer oder Chromleder.')
        : RF('c) «Staub auf der Scheibe verbessert die Haftung.»', false, 'Staub liegt wie kleine Rollen zwischen Riemen und Scheibe. Die Haftung wird schlechter.'),
    ],
    tipps: () => ['μ gehört zu den zwei Flächen, die sich berühren.', 'Denk an nasse oder ölige Schuhsohlen.', 'Werkstoffe, Rauheit, Öl, Wasser, Staub: Das alles ändert μ.'],
    loesung: (p) => [eq(`${f('F_R')} = μ · ${f('F_N')}`), 'a) Einfluss haben die Werkstoffe von Riemen und Scheibe (z. B. Gummi auf Gusseisen), die Oberfläche, der Zustand (trocken, nass, ölig, staubig) und etwas die Temperatur.', 'b) Öl trennt die Flächen. μ sinkt, der Riemen rutscht.', p.n ? 'c) Richtig. Darum besteht die Lauffläche aus Gummi, Chromleder oder Polyurethan.' : 'c) Falsch. Riemen und Scheibe müssen sauber und trocken sein.'],
  }),
  task({
    id: 'rk5', karte: 'kraft', stufe: 2, familie: 'begruenden', title: 'Woher kommt die Normalkraft?', src: MW + '4.3.3',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.reibung(),
    text: () => `${f('F_N')} drückt den Riemen auf die Scheibe. Das Bild zeigt die Kräfte vom Riemen auf die Scheibe.`,
    asks: (p) => [
      W('a) F_N wird grösser durch', p.o[0], 'mehr Vorspannung im Riemen', [['einen rauheren Scheibenrand', 'Das ändert die Reibungszahl μ, nicht F_N.'], ['eine höhere Drehzahl', 'Umgekehrt: Bei hoher Drehzahl hebt die Fliehkraft den Riemen etwas ab.']]),
      W('b) Gleiche Vorspannung, aber Keilriemen', p.o[1], 'F_N wird durch die Flanken grösser', [['F_N wird durch die Flanken kleiner', 'Der Keil verstärkt die Kraft, er schwächt sie nicht.'], ['F_N bleibt genau gleich gross', 'Das wäre nur auf einer flachen Scheibe so.']]),
      W('c) Nachteil einer grossen Vorspannung', p.o[2], 'Wellen und Lager tragen mehr Last', [['Die Reibungskraft wird kleiner', 'Mit F_N steigt auch F_R = μ · F_N.'], ['Der Umschlingungswinkel sinkt', 'Der Winkel hängt von den Scheiben und vom Achsabstand ab.']]),
    ],
    tipps: () => ['Stell dir ein Gummiband um einen Finger vor. Wann drückt es stärker?', 'Ein Keil in einer Rille macht aus einer kleinen Kraft zwei grosse.', 'Die Scheibe sitzt auf einer Welle. Wer hält den Zug des Riemens?'],
    loesung: () => ['a) F_N kommt vor allem von der <b>Vorspannkraft</b> des Riemens.', 'b) Auch die Form zählt: In der Keilrille entstehen zwei grosse Normalkräfte an den Flanken. Ebenso zählt der Umschlingungswinkel: Mehr Auflage heisst in der Summe mehr F_N.', 'Bei schnellem Lauf will die Fliehkraft den Riemen abheben. Dann sinkt F_N.', 'c) Je grösser die Spannkraft, desto grösser die Lagerbelastung.'],
  }),
  task({
    id: 'rk6', karte: 'kraft', stufe: 2, familie: 'bild', title: 'Umschlingungswinkel vergrössern', src: MW + '4.3.4',
    gen: () => ({ o: ord(3, 3), w: pick([0, 1, 2]) }),
    draw: () => B.trieb({ ...ROLLE, a1: 'α_1', a2: 'α_2', pfeil: false }),
    text: () => `Der Riemen rutscht an der kleinen Scheibe. Dort ist der Umschlingungswinkel ${l('α_1')} am kleinsten. Wie wird er grösser?`,
    asks: (p) => {
      const R = [['grösserer Achsabstand', 'kleinerer Achsabstand', 'Bei kleinem Abstand laufen die Trume schräger. α_1 wird kleiner.'], ['kleinere Übersetzung', 'grössere Übersetzung', 'Je verschiedener die Scheiben, desto weniger Riemen liegt auf der kleinen.'], ['Leertrum oben statt unten', 'Leertrum unten statt oben', 'Unten hängt das lose Trum von den Scheiben weg. α wird kleiner.']][p.w];
      return [
        W('a) Das hilft', p.o[0], R[0], [[R[1], R[2]], ['breiterer Riemen', 'Ein breiter Riemen hält mehr aus. Am Winkel ändert er nichts.']]),
        W('b) Wo drückt eine Spannrolle am besten?', p.o[1], 'von aussen, nahe der kleinen Scheibe', [['von innen, nahe der kleinen Scheibe', 'Von innen drückt die Rolle den Riemen von der Scheibe weg. α_1 wird kleiner.'], ['von aussen, nahe der grossen Scheibe', 'Dort wächst vor allem α_2. Der Riemen rutscht aber an der kleinen Scheibe.']]),
      ];
    },
    tipps: () => ['Der Riemen soll ein längeres Stück auf der kleinen Scheibe aufliegen.', 'Bei zwei gleich grossen Scheiben sind beide Winkel 180°.', 'Eine Rolle von aussen drückt das Trum nach innen. So legt es sich weiter um die Scheibe.'],
    loesung: (p) => [`a) ${['Grösserer Achsabstand: Die Trume laufen flacher, α_1 nähert sich 180°.', 'Kleinere Übersetzung: Die Scheiben sind ähnlicher gross, α_1 nähert sich 180°.', 'Leertrum oben: Es hängt durch und legt sich weiter um beide Scheiben.'][p.w]}`, `b) Spannrolle von aussen, im Leertrum und nahe der kleinen Scheibe. Im Bild wächst α_1 von ${fmt(B.alpha1(ROLLE), 0)}° auf ${fmt(B.alpha1({ ...ROLLE, rolle: 'oben' }), 0)}°.`, 'Alle Massnahmen: grosser Achsabstand, kleine Übersetzung, Spannrolle von aussen, Leertrum oben. Auch ein gekreuzter Riemen vergrössert den Winkel.'],
    loesungsbild: () => B.trieb({ ...ROLLE, a1: 'α_1', rolle: 'oben', pfeil: false }),
  }),
  task({
    id: 'rk7', karte: 'kraft', stufe: 3, familie: 'waswaere', title: 'Halber Achsabstand: Wie gross ist α_1?', src: 'Kreativ · Was wäre wenn',
    gen: () => ({ ...pick([{ d1: 100, d2: 300, a: 500 }, { d1: 100, d2: 250, a: 500 }, { d1: 80, d2: 280, a: 500 }, { d1: 120, d2: 320, a: 600 }, { d1: 90, d2: 240, a: 400 }]), o: ord(3) }),
    draw: (p) => B.massstab(p.d1, p.d2, p.a, { a1: 'α_1' }),
    text: (p) => `Scheiben: ${l(`d_1 = ${p.d1} mm`)} und ${l(`d_2 = ${p.d2} mm`)}. Der Achsabstand ${l(`a = ${p.a} mm`)} soll auf die Hälfte sinken. Es gilt ${eq(`${l('α_1')} = 180° − 2 · β`)} mit ${eq(`sin β = (${l('d_2')} − ${l('d_1')}) : (2 · ${l('a')})`)}.`,
    asks: (p) => [
      { k: 'a) α_1 vorher', unit: '°', v: a1(p.d1, p.d2, p.a), d: 1, tol: 0.006 },
      { k: 'b) α_1 nachher', unit: '°', v: a1(p.d1, p.d2, p.a / 2), d: 1, tol: 0.006 },
      W('c) Die übertragbare Kraft', p.o[0], 'wird kleiner', [['bleibt gleich', 'Sie hängt von der Reibungskraft und vom Umschlingungswinkel ab. Der Winkel sinkt.'], ['wird grösser', 'Weniger Auflage heisst weniger Reibung. Die Kraft sinkt.']]),
    ],
    fehler: (p) => [p.a, p.a / 2].flatMap((a, i) => {
      const b = (Math.asin((p.d2 - p.d1) / (2 * a)) * 180) / PI;
      return [{ ask: i, v: 180 - b, msg: 'β kommt zweimal vor: oben und unten. α_1 = 180° − 2 · β.' }, { ask: i, v: 180 + 2 * b, msg: 'Das ist der Winkel an der grossen Scheibe. An der kleinen wird β abgezogen.' }, { ask: i, v: b, msg: 'Das ist erst β. Danach α_1 = 180° − 2 · β.' }];
    }),
    tipps: () => ['Zuerst sin β rechnen, dann mit der Taste sin⁻¹ den Winkel β.', 'Im Nenner steht der doppelte Achsabstand.', 'b) Gleiche Rechnung mit a : 2. β wird etwa doppelt so gross.'],
    loesung: (p) => {
      const z = (a: number) => { const q = (p.d2 - p.d1) / (2 * a), b = (Math.asin(q) * 180) / PI; return `${eq(`sin β = (${p.d2} mm − ${p.d1} mm) : (2 · ${a} mm) = ${fmt(q, 3)}`)} → β = ${fmt(b, 1)}° → ${eq(`${l('α_1')} = 180° − 2 · ${fmt(b, 1)}° = ${l(fmt(180 - 2 * b, 1) + '°')}`)}`; };
      return [eq(`sin β = (${l('d_2')} − ${l('d_1')}) : (2 · ${l('a')})`) + ' und ' + eq(`${l('α_1')} = 180° − 2 · β`), `a) ${z(p.a)}`, `b) ${z(p.a / 2)}`, 'c) Der Riemen liegt auf einem kürzeren Stück auf. Die übertragbare Kraft wird kleiner.'];
    },
    loesungsbild: (p) => B.massstab(p.d1, p.d2, p.a / 2, { a1: 'α_1' }),
  }),
  task({
    id: 'rk8', karte: 'kraft', stufe: 2, familie: 'bild', title: 'Zugtrum und Leertrum', src: MW + '4.3.7',
    gen: () => ({ T: pick([1, 2] as const), cw: pick([true, false]), o: ord(2, 3, 3) }),
    draw: (p) => B.trieb({ treiber: p.T, cw: p.cw, oben: 'A', unten: 'B', [p.T === 1 ? 't1' : 't2']: 'treibend', h: 330 }),
    text: () => 'Der orange Pfeil zeigt den Drehsinn der treibenden Scheibe. Die freien Stücke des Riemens heissen Trume.',
    asks: (p) => {
      const oben = (p.T === 2) === p.cw;
      return [
        W('a) Zugtrum (Arbeitstrum)', p.o[0], oben ? 'Trum A' : 'Trum B', [[oben ? 'Trum B' : 'Trum A', 'Dieses Trum läuft von der treibenden Scheibe weg. Es wird nicht gezogen, also ist es das Leertrum.']]),
        W('b) Im Zugtrum wirken', p.o[1], 'Vorspannkraft und Umfangskraft', [['nur die Kraft aus dem Drehmoment', 'Der Riemen ist schon im Stillstand gespannt. Die Vorspannkraft kommt dazu.'], ['nur die Kraft vom Vorspannen', 'So wäre es im Leerlauf. Unter Last zieht die Scheibe zusätzlich.']]),
        W('c) Im Leertrum wirkt', p.o[2], 'nur noch ein Rest der Vorspannung', [['gar keine Kraft, es ist ganz lose', 'Ohne Kraft würde der Riemen abheben und rutschen.'], ['eine Druckkraft wie in einer Stange', 'Ein Riemen kann nur ziehen, nie schieben.']]),
      ];
    },
    tipps: () => ['Die treibende Scheibe zieht den Riemen zu sich heran.', 'Verfolge den Drehsinn: Wo läuft der Riemen auf die treibende Scheibe auf?', 'Das auflaufende Stück ist das Zugtrum. Das ablaufende Stück ist das Leertrum.'],
    loesung: (p) => [`a) Die treibende Scheibe zieht den Riemen ${(p.T === 2) === p.cw ? 'oben' : 'unten'} zu sich. Das ist das Zugtrum.`, 'b) Im Zugtrum wirkt die grosse Kraft F_1: Vorspannkraft und dazu die Kraft aus dem Drehmoment.', 'c) Im Leertrum wirkt nur die kleine Kraft F_2. Sie ist der Rest der Vorspannung und hält den Riemen auf der Scheibe.', `Der Unterschied ist die Umfangskraft: ${eq(`${f('F_u')} = ${f('F_1')} − ${f('F_2')}`)}`],
    loesungsbild: (p) => { const oben = (p.T === 2) === p.cw; return B.trieb({ treiber: p.T, cw: p.cw, beide: true, oben: oben ? 'Zugtrum F_1' : 'Leertrum F_2', unten: oben ? 'Leertrum F_2' : 'Zugtrum F_1', h: 330 }); },
  }),
  task({
    id: 'rk9', karte: 'kraft', stufe: 2, familie: 'fehler', title: 'Riemenspanner falsch eingebaut', src: 'Kreativ · Fehler finden',
    gen: () => ({ u: pick([true, false]), o: ord(3, 3) }),
    draw: (p) => B.trieb({ rolle: p.u ? 'unten' : 'oben', cw: p.u, t1: 'treibend', h: 330 }),
    text: () => 'Ein Lernender hat die Spannrolle so eingebaut. Im Leerlauf geht alles gut. Unter Last wird die Rolle heiss, und der Riemen flattert auf der anderen Seite.',
    asks: (p) => [
      W('a) Fehler', p.o[0], 'Die Rolle sitzt im Zugtrum', [['Die Rolle sitzt im Leertrum', 'Das wäre richtig. Prüfe am Drehsinn, welches Trum gezogen wird.'], ['Die Rolle drückt von aussen', 'Von aussen ist gut. So wird der Umschlingungswinkel grösser.']]),
      W('b) Abhilfe', p.o[1], 'Rolle auf die andere Trumseite setzen', [['Rolle stärker an den Riemen pressen', 'Dann steigt die Last auf Rolle und Lager noch mehr.'], ['Rolle näher zur grossen Scheibe setzen', 'Sie bliebe im gezogenen Trum. Das Problem bleibt.']]),
    ],
    tipps: () => ['Suche zuerst das Trum, das zur treibenden Scheibe hin läuft.', 'Im Zugtrum ist die Kraft gross. Dort will sich der Riemen gerade ziehen.', 'Das lose Trum flattert. Genau dort braucht es den Spanner.'],
    loesung: (p) => [`a) Die treibende Scheibe zieht den Riemen ${p.u ? 'unten' : 'oben'} zu sich. Dort ist das Zugtrum, und dort sitzt die Rolle. Sie muss die grosse Zugkraft umlenken.`, `b) Der Riemenspanner gehört ins <b>Leertrum</b>, hier ${p.u ? 'oben' : 'unten'}. Dort genügt wenig Kraft. Er hält die Spannung konstant und dämpft die Schwingungen.`],
    loesungsbild: (p) => B.trieb({ rolle: p.u ? 'oben' : 'unten', cw: p.u, t1: 'treibend', h: 330 }),
  }),
  task({
    id: 'rk10', karte: 'kraft', stufe: 2, familie: 'rechnen', title: 'Rutscht der Riemen?', src: 'Kreativ · Rechnen mit F_R = μ · F_N',
    gen: () => {
      const mue = pick([0.3, 0.4, 0.5, 0.6]), FN = pick([400, 500, 600, 800, 1000]), d = pick([100, 125, 160, 200]), q = pick([0.6, 0.75, 1.3, 1.5]);
      return { mue, FN, d, M: Math.round((mue * FN * q * d) / 200) / 10, ok: q < 1, o: ord(2) };
    },
    draw: () => B.reibung(),
    text: (p) => `Ein Flachriemen drückt mit der gesamten Normalkraft ${f(`F_N = ${p.FN} N`)} auf die Scheibe. Die Haftreibungszahl ist μ = ${fmt(p.mue)}. Die Scheibe mit ${l(`d = ${p.d} mm`)} soll ${m(`M = ${fmt(p.M)} N·m`)} übertragen.`,
    asks: (p) => [
      { k: 'a) F_R möglich', unit: 'N', v: p.mue * p.FN },
      { k: 'b) F_u nötig', unit: 'N', v: (2000 * p.M) / p.d },
      W('c) Ergebnis', p.o[0], p.ok ? 'Der Riemen haftet' : 'Der Riemen rutscht', [p.ok ? ['Der Riemen rutscht', 'Die mögliche Reibungskraft ist grösser als die nötige Umfangskraft. Das reicht.'] : ['Der Riemen haftet', 'Die nötige Umfangskraft ist grösser als die Reibungskraft. Das reicht nicht.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.FN / p.mue, msg: 'Mit μ malnehmen, nicht teilen. F_R ist kleiner als F_N.' },
      { ask: 1, v: (1000 * p.M) / p.d, msg: 'Der Hebelarm ist der Radius, also d : 2.' },
      { ask: 1, v: (2 * p.M) / p.d, msg: 'd zuerst in Meter umrechnen: mm durch 1000.' },
    ],
    tipps: () => ['Zuerst rechnen, was die Reibung höchstens schafft.', 'Dann die nötige Umfangskraft: F_u = 2 · M : d mit d in Meter.', 'Vergleiche: Ist F_R grösser als F_u, haftet der Riemen.'],
    loesung: (p) => {
      const FR = p.mue * p.FN, Fu = (2000 * p.M) / p.d;
      return [`a) ${eq(`${f('F_R')} = μ · ${f('F_N')} = ${fmt(p.mue)} · ${p.FN} N = ${f(fmt(FR) + ' N')}`)}`, `b) ${eq(`${f('F_u')} = 2 · ${m('M')} : ${l('d')} = 2 · ${fmt(p.M)} N·m : ${fmt(p.d / 1000, 3)} m = ${f(fmt(Fu) + ' N')}`)}`,
        p.ok ? `c) ${fmt(FR)} N ist mehr als ${fmt(Fu)} N. Der Riemen haftet.` : `c) ${fmt(FR)} N ist weniger als ${fmt(Fu)} N. Der Riemen rutscht. Abhilfe: mehr Vorspannung, grösserer Umschlingungswinkel oder Keilriemen.`, 'Mehr zur Umfangskraft: Physik, Kapitel Umfangskraft.'];
    },
  }),
  task({
    id: 'rk11', karte: 'kraft', stufe: 2, familie: 'rechnen', title: 'Kräfte in den zwei Trumen', src: 'Kreativ · Rechnen',
    gen: () => { const F2 = pick([100, 120, 150, 200]), k = pick([2, 2.5, 3, 3.5]); return { F2, F1: F2 * k, d: pick([90, 100, 120, 150]), o: ord(2) }; },
    draw: (p) => B.trieb({ r1: 70, r2: 70, x1: 180, x2: 460, beide: true, h: 320, t1: 'treibend', oben: `F_2 = ${p.F2} N`, unten: `F_1 = ${fmt(p.F1)} N` }),
    text: (p) => `Zwei gleich grosse Scheiben mit ${l(`d = ${p.d} mm`)}. Im Zugtrum wirkt ${f(`F_1 = ${fmt(p.F1)} N`)}, im Leertrum ${f(`F_2 = ${p.F2} N`)}. Gesucht sind die Umfangskraft, das Drehmoment und die Kraft auf die Welle.`,
    asks: (p) => [{ k: 'a) F_u', unit: 'N', v: p.F1 - p.F2 }, { k: 'b) M', unit: 'N·m', v: ((p.F1 - p.F2) * p.d) / 2000 }, { k: 'c) F_W auf die Welle', unit: 'N', v: p.F1 + p.F2 }],
    fehler: (p) => [
      { ask: 0, v: p.F1 + p.F2, msg: 'Beide Kräfte ziehen gleich gerichtet, aber sie drehen die Scheibe gegeneinander. Für F_u zählt der Unterschied.' },
      { ask: 0, v: p.F1, msg: 'Das Leertrum zieht dagegen. F_2 abziehen.' },
      { ask: 1, v: ((p.F1 - p.F2) * p.d) / 1000, msg: 'Der Hebelarm ist der Radius, also d : 2.' },
      { ask: 1, v: ((p.F1 - p.F2) * p.d) / 2, msg: 'Das sind N·mm. Für N·m durch 1000 teilen.' },
      { ask: 2, v: p.F1 - p.F2, msg: 'Auf die Welle ziehen beide Trume in die gleiche Richtung. Hier addieren.' },
    ],
    tipps: () => ['Drehen: Die zwei Trume wirken gegeneinander. Ziehen an der Welle: Sie wirken miteinander.', 'F_u = F_1 − F_2', 'M = F_u · d : 2 und F_W = F_1 + F_2 (weil die Trume parallel laufen).'],
    loesung: (p) => { const F = p.F1 - p.F2; return [`a) ${eq(`${f('F_u')} = ${f('F_1')} − ${f('F_2')} = ${fmt(p.F1)} N − ${p.F2} N = ${f(fmt(F) + ' N')}`)}`, `b) ${eq(`${m('M')} = ${f('F_u')} · ${l('d')} : 2 = ${fmt(F)} N · ${fmt(p.d / 1000, 3)} m : 2 = ${m(fmt((F * p.d) / 2000) + ' N·m')}`)}`, `c) ${eq(`${f('F_W')} = ${f('F_1')} + ${f('F_2')} = ${f(fmt(p.F1 + p.F2) + ' N')}`)}`, 'Die Welle trägt viel mehr, als zum Drehen nötig ist. Das ist der Nachteil des Riemens.']; },
  }),

  // ---------- Flach-, Keil- und Zahnriemen ----------
  task({
    id: 'rk12', karte: 'arten', stufe: 1, familie: 'bild', title: 'Wo läuft welcher Riemen?', src: MW + '4.3.5',
    gen: () => ({ i: pick([0, 1]), o: ord(3, 3) }),
    draw: (p) => B.profil(EINSATZ[p.i].a),
    text: () => 'Schau zuerst, welcher Riemen das ist. Wähle dann einen passenden Einsatz.',
    asks: (p) => { const e = EINSATZ[p.i]; return [W('a) Einsatz', p.o[0], e.r, e.falsch), W('b) Er passt dort, weil', p.o[1], e.warum, e.warumF)]; },
    tipps: () => ['Flach heisst viel Auflage und sehr biegsam. Keil heisst viel Kraft auf wenig Platz.', 'Darf der Riemen an dieser Stelle etwas rutschen?', 'Denk an die Werkstatt: Was steckt unter der Haube der Bohrmaschine?'],
    loesung: (p) => { const e = EINSATZ[p.i]; return [`Das ist ein <b>${ART[e.a].name}</b>.`, `a) ${e.r}. ${e.mehr}`, `b) ${e.warum[0].toUpperCase()}${e.warum.slice(1)}.`]; },
  }),
  task({
    id: 'rk13', karte: 'arten', stufe: 2, familie: 'begruenden', title: 'Flachriemen stark gespannt', src: MW + '4.3.8',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => B.trieb({ welle: 'F_W', h: 280, pfeil: false }),
    text: () => `Ein Flachriemen wird stark vorgespannt. ${f('F_W')} ist die Kraft, mit der er an den Wellen zieht.`,
    asks: (p) => [
      W('a) Vorteil', p.o[0], 'weniger Schlupf, mehr Umfangskraft', [['weniger Lagerlast, mehr Laufruhe', 'Die Lagerlast steigt mit der Spannung.'], ['mehr Dämpfung, längere Lebensdauer', 'Ein straffer Riemen dämpft weniger und ermüdet früher.']]),
      W('b) Nachteil', p.o[1], 'Lager und Riemen nutzen sich rascher ab', [['Der Riemen rutscht bei Last rascher durch', 'Umgekehrt: F_N steigt, also steigt auch F_R.'], ['Der Umschlingungswinkel wird zu klein', 'Der Winkel hängt von Scheiben und Achsabstand ab.']]),
      RF('c) «Darum spannt man so stark wie möglich.»', false, 'Man spannt nur so stark, dass der Riemen unter Last gerade nicht rutscht. Alles darüber schadet den Lagern.'),
    ],
    tipps: () => ['Mehr Spannung heisst mehr Normalkraft. Was folgt für F_R = μ · F_N?', 'Die Pfeile zeigen, was die Wellen spüren.', 'Was passiert mit einem Gummiband, das immer stark gedehnt ist?'],
    loesung: () => ['a) Vorteil: F_N und damit F_R = μ · F_N sind gross. Der Riemen überträgt mehr Kraft und rutscht weniger.', 'b) Nachteil: Wellen biegen sich, die Lager tragen mehr und werden wärmer. Der Riemen dehnt sich und hält weniger lang.', 'c) Falsch. So stark wie nötig, nicht so stark wie möglich.'],
  }),
  task({
    id: 'rk14', karte: 'arten', stufe: 2, familie: 'begruenden', title: 'Warum braucht ein Keilriemen weniger Spannung?', src: MW + '4.3.10',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => B.keilkraft({ FN: false }),
    text: () => `Beide Riemen werden gleich stark nach innen gezogen: gleiche Kraft ${f('F')}. Trotzdem überträgt der Keilriemen mehr.`,
    asks: (p) => [
      W('a) Grund', p.o[0], 'An den Flanken entstehen grosse Normalkräfte', [['Am Rillengrund entsteht eine grosse Auflagefläche', 'Der Keilriemen berührt den Grund gar nicht. Dort ist Luft.'], ['Im Gummi entsteht eine grössere Haftreibungszahl', 'μ kann gleich sein. Grösser wird die Normalkraft.']]),
      W('b) Folge für die Maschine', p.o[1], 'kleinere Last auf den Lagern', [['grössere Last auf den Lagern', 'Weniger Vorspannung heisst weniger Zug an der Welle.'], ['gar kein Schlupf im Riemen', 'Auch der Keilriemen dehnt sich. Etwas Schlupf bleibt.']]),
    ],
    tipps: () => ['Wo berührt der Keilriemen die Scheibe?', 'Zerlege F in zwei Kräfte, die rechtwinklig auf die Flanken drücken.', 'Schlanker Keil: kleine Kraft in der Mitte, grosse Kräfte an den Seiten. Wie beim Spalten von Holz.'],
    loesung: () => ['a) Der Keil zerlegt F in zwei Normalkräfte F_N1 und F_N2 auf die Flanken. Jede ist grösser als F. Damit steigt auch die Reibungskraft F_R = μ · F_N.', 'b) Für die gleiche Umfangskraft reicht eine kleinere Vorspannung. Wellen und Lager werden weniger belastet.'],
    loesungsbild: () => B.keilkraft(),
  }),
  task({
    id: 'rk15', karte: 'arten', stufe: 2, familie: 'fehler', title: 'Welcher Keilriemen passt in die Rille?', src: 'Kreativ · Fehler finden',
    gen: () => ({ r: ord(3)[0].map((i) => (['flanke', 'grund', 'hoch'] as Rille[])[i]), o: ord(3) }),
    draw: (p) => B.rillen(p.r),
    text: () => 'Drei Keilriemen liegen in der gleichen Rille. Nur einer passt. Die Bilder sind Schnitte durch den Scheibenkranz.',
    asks: (p) => {
      const i = p.r.indexOf('flanke'), g = p.r.indexOf('grund');
      return [
        { kind: 'choice' as const, k: 'a) Richtig ist', opts: ['A', 'B', 'C'], a: i, why: p.r.map((x) => (x === 'flanke' ? undefined : RILLE[x])) },
        W(`b) Was passiert bei ${'ABC'[g]}?`, p.o[0], 'Er rutscht, die Keilwirkung fehlt', [['Er klemmt, die Keilwirkung ist zu gross', 'Er berührt die Flanken gar nicht. Es gibt keine Keilwirkung.'], ['Er hebt ab, weil der Winkel nicht stimmt', 'Der Winkel ist gleich. Der Riemen ist zu schmal oder abgenützt.']]),
      ];
    },
    tipps: () => ['Die Kraft muss über die schrägen Flanken gehen.', 'Suche den Spalt: Ist er unten oder an den Seiten?', 'Ein guter Keilriemen liegt fast bündig mit dem Scheibenrand.'],
    loesung: (p) => p.r.map((x, i) => `<b>${'ABC'[i]}:</b> ${RILLE[x]}`).concat('b) Auf dem Grund gibt es nur die einfache Normalkraft wie beim Flachriemen. Der Riemen rutscht und wird heiss. Praxis: Sitzt ein alter Keilriemen auf dem Grund auf, muss man ihn ersetzen.'),
  }),
  task({
    id: 'rk16', karte: 'arten', stufe: 3, familie: 'rechnen', title: 'So viel bringt der Keil', src: 'Kreativ · Kräfte zerlegen',
    gen: () => ({ F: pick([200, 250, 300, 400, 500]), b: pick([34, 36, 38]), mue: pick([0.3, 0.4, 0.5]) }),
    draw: (p) => B.keilkraft({ F: `F = ${p.F} N`, flach: false }),
    text: (p) => `Der Riemen wird mit ${f(`F = ${p.F} N`)} in die Rille gedrückt. Der Rillenwinkel ist β = ${p.b}°, die Haftreibungszahl μ = ${fmt(p.mue)}. An jeder Flanke gilt ${eq(`${f('F_N')} = ${f('F')} : (2 · sin(β : 2))`)}.`,
    asks: (p) => { const N = p.F / (2 * Math.sin((p.b * PI) / 360)); return [{ k: 'a) F_N je Flanke', unit: 'N', v: N }, { k: 'b) F_R an beiden Flanken', unit: 'N', v: 2 * p.mue * N }, { k: 'c) F_R beim Flachriemen', unit: 'N', v: p.mue * p.F }]; },
    fehler: (p) => {
      const N = p.F / (2 * Math.sin((p.b * PI) / 360));
      return [{ ask: 0, v: p.F / (2 * Math.sin((p.b * PI) / 180)), msg: 'Zur Mittellinie gehört nur der halbe Rillenwinkel β : 2.' }, { ask: 0, v: 2 * N, msg: 'Das ist die Summe beider Flanken. Gefragt ist eine Flanke.' }, { ask: 1, v: p.mue * N, msg: 'Es reiben zwei Flanken. Also mal 2.' }, { ask: 2, v: 2 * p.mue * p.F, msg: 'Der Flachriemen hat nur eine Auflagefläche: F_N = F.' }];
    },
    tipps: () => ['Teile F in zwei Kräfte, die rechtwinklig auf die Flanken drücken.', 'Im halben Kräftedreieck liegt der Winkel β : 2. Die Hälfte von F ist die Gegenkathete.', 'F_R = 2 · μ · F_N beim Keilriemen und F_R = μ · F beim Flachriemen.'],
    loesung: (p) => {
      const N = p.F / (2 * Math.sin((p.b * PI) / 360));
      return [`a) ${eq(`${f('F_N')} = ${f('F')} : (2 · sin(β : 2)) = ${p.F} N : (2 · sin ${p.b / 2}°) = ${f(fmt(N) + ' N')}`)}`, `b) ${eq(`${f('F_R')} = 2 · μ · ${f('F_N')} = 2 · ${fmt(p.mue)} · ${fmt(N)} N = ${f(fmt(2 * p.mue * N) + ' N')}`)}`, `c) ${eq(`${f('F_R')} = μ · ${f('F')} = ${fmt(p.mue)} · ${p.F} N = ${f(fmt(p.mue * p.F) + ' N')}`)}`, `Der Keil bringt rund ${fmt((2 * N) / p.F, 1)}-mal so viel Reibung bei gleicher Kraft F.`];
    },
  }),
  task({
    id: 'rk17', karte: 'arten', stufe: 1, familie: 'begruenden', title: 'Wozu Zahnriemen?', src: MW + '4.3.6',
    gen: () => ({ e: pick([0, 1, 2]), o: ord(3, 3) }),
    draw: () => B.zahnriemen({ t1: 'Antrieb', t2: 'Abtrieb' }),
    text: () => 'Dieser Riemen greift mit Zähnen in die Scheiben. Er wird zum Beispiel für die Nockenwelle im Viertaktmotor gebraucht.',
    asks: (p) => {
      const E: string[] = ['Achsantrieb im 3D-Drucker', 'Linearachse eines Roboters', 'Antrieb am E-Bike ohne Kette'];
      return [
        W('a) Auch hier passt er gut', p.o[0], E[p.e], [['Antrieb, der bei Überlast rutschen soll', 'Ein Zahnriemen rutscht nicht. Dafür nimmt man Flach- oder Keilriemen.'], ['Antrieb mit stufenloser Drehzahl', 'Dort muss der Riemen seinen Laufradius ändern. Das macht der Breitkeilriemen.']]),
        W('b) Grund', p.o[1], 'Formschluss: Die Winkellage bleibt genau', [['Kraftschluss: Die Reibung ist besonders gross', 'Die Zähne übertragen die Kraft, nicht die Reibung.'], ['Hohe Vorspannung: Der Riemen liegt fest an', 'Er braucht wenig Vorspannung. Darum sind die Lager weniger belastet.']]),
      ];
    },
    tipps: () => ['Bei welchen Maschinen muss die Lage genau stimmen?', 'Vergleiche: Reibung kann rutschen, Zähne nicht.', 'Nockenwelle und Kurbelwelle müssen immer gleich zueinander stehen.'],
    loesung: (p) => [`a) ${['Im 3D-Drucker', 'An der Linearachse', 'Am E-Bike'][p.e]} muss der Antrieb ohne Schlupf laufen. Weitere Einsätze: Hauptspindel der Drehmaschine, Plotter, Handhobel, Textilmaschine, Schrittmotoren.`, 'b) Die Zähne greifen in die Lücken der Scheibe (Formschluss). Es gibt keinen Schlupf, und die Vorspannung kann klein sein. Der Riemen bleibt trotzdem leise und dämpft Stösse.'],
  }),
  task({
    id: 'rk18', karte: 'arten', stufe: 2, familie: 'begruenden', title: 'Zahnriemen an der CNC-Drehmaschine', src: MW + '4.3.11',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => B.zahnriemen({ t1: 'Motor', t2: 'Hauptspindel' }),
    text: () => 'Bei CNC-Drehmaschinen treibt der Motor die Hauptspindel oft über einen Zahnriemen. Warum nicht über einen Flachriemen?',
    asks: (p) => [
      W('a) Wichtigster Grund', p.o[0], 'Ohne Schlupf stimmt der Spindelwinkel', [['Mit Schlupf ist der Motor besser geschützt', 'Schlupf wäre hier ein Fehler. Vorschub und Drehung müssen genau zusammenpassen.'], ['Mit Öl läuft der Riemen fast ohne Reibung', 'Riemen laufen trocken. Öl gehört an Ketten und Zahnräder.']]),
      W('b) Dabei würde man Schlupf sofort sehen', p.o[1], 'Gewinde mit mehreren Schnitten', [['Plandrehen mit einem Schnitt', 'Dort stört eine kleine Abweichung der Drehzahl kaum.'], ['Bohren in der Mitte', 'Auch dort zählt die genaue Winkellage nicht.']]),
      RF('c) «Ein Zahnrad statt des Riemens wäre ruhiger und würde Stösse besser dämpfen.»', false, 'Zahnräder sind hart und lauter. Der Riemen ist elastisch. Er hält Stösse und Schwingungen vom Werkstück fern.'),
    ],
    tipps: () => ['Die Steuerung kennt den Drehwinkel und den Vorschub.', 'Was passiert beim Gewinde, wenn die Spindel beim zweiten Schnitt etwas verdreht ist?', 'Der Zahnriemen verbindet zwei Vorteile: kein Schlupf und trotzdem elastisch.'],
    loesung: () => ['a) Die Steuerung passt den Vorschub an den Drehwinkel der Spindel an. Mit Schlupf würde das nicht stimmen. Der Zahnriemen überträgt formschlüssig.', 'b) Beim Gewinde muss jeder Schnitt genau in den Gang des letzten treffen.', 'c) Falsch. Der Riemen läuft ruhig und dämpft. Das gibt bessere Oberflächen. Zudem belastet er die Spindellager wegen der kleinen Vorspannung wenig.', 'Wie sich Drehzahl und Drehmoment durch i ändern, übst du im Kapitel Getriebearten (Zahnriemen zur Hauptspindel).'],
  }),

  // ---------- Riementrieb rechnen ----------
  task({
    id: 'rk19', karte: 'rechnen', stufe: 1, familie: 'rechnen', title: 'Übersetzung und Riemengeschwindigkeit', src: 'Kreativ · Rechnen',
    gen: () => ({ ...pick([{ d1: 100, d2: 250 }, { d1: 80, d2: 200 }, { d1: 90, d2: 180 }, { d1: 125, d2: 250 }, { d1: 112, d2: 280 }, { d1: 100, d2: 300 }]), n1: pick([950, 1450, 2900]) }),
    draw: (p) => B.trieb({ r1: 45, r2: Math.min(105, (45 * p.d2) / p.d1), t1: `d_1 = ${p.d1} mm`, t2: `d_2 = ${p.d2} mm`, h: 340 }),
    text: (p) => `Der Motor dreht mit ${v(`n_1 = ${p.n1} /min`)}. Seine Scheibe hat ${l(`d_1 = ${p.d1} mm`)}, die getriebene ${l(`d_2 = ${p.d2} mm`)}. Rechne ohne Schlupf.`,
    asks: (p) => [{ k: 'a) i', unit: '', v: p.d2 / p.d1 }, { k: 'b) n_2', unit: '1/min', v: (p.n1 * p.d1) / p.d2 }, { k: 'c) v Riemen', unit: 'm/s', v: (PI * p.d1 * p.n1) / 60000 }],
    fehler: (p) => [
      { ask: 0, v: p.d1 / p.d2, msg: 'Verkehrt herum. i = d_2 : d_1, also getrieben durch treibend.' },
      { ask: 1, v: (p.n1 * p.d2) / p.d1, msg: 'Die grosse Scheibe dreht langsamer. Durch i teilen.' },
      { ask: 2, v: (PI * p.d1 * p.n1) / 1000, msg: 'Das sind m/min. Für m/s noch durch 60 teilen.' },
      { ask: 2, v: (PI * p.d2 * p.n1) / 60000, msg: 'n_1 gehört zu d_1. Nimm beide Werte von der gleichen Scheibe.' },
      { ask: 2, v: (p.d1 * p.n1) / 60000, msg: 'π fehlt. Eine Umdrehung zieht π · d_1 Riemen.' },
    ],
    tipps: () => ['i = d_2 : d_1', 'n_2 = n_1 : i. Der Riemen ist überall gleich schnell.', 'v = π · d_1 · n_1 mit d_1 in m und n_1 in 1/s (durch 60 teilen).'],
    loesung: (p) => [`a) ${eq(`i = ${l('d_2')} : ${l('d_1')} = ${p.d2} mm : ${p.d1} mm = ${fmt(p.d2 / p.d1)}`)}`, `b) ${eq(`${v('n_2')} = ${v('n_1')} : i = ${p.n1} /min : ${fmt(p.d2 / p.d1)} = ${v(fmt((p.n1 * p.d1) / p.d2) + ' /min')}`)}`, `c) ${eq(`${v('v')} = π · ${l('d_1')} · ${v('n_1')} = π · ${fmt(p.d1 / 1000, 3)} m · ${p.n1} : 60 s = ${v(fmt((PI * p.d1 * p.n1) / 60000) + ' m/s')}`)}`],
  }),
  task({
    id: 'rk20', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Schlupf aus der Drehzahl', src: 'nach Machine World, 4.3 Dehnungsschlupf · eigene Werte',
    gen: () => { const g = pick([{ d1: 90, d2: 180 }, { d1: 100, d2: 250 }, { d1: 80, d2: 200 }]), n1 = pick([1450, 2900]), s = pick([0.015, 0.02, 0.025, 0.07, 0.09]), nt = (n1 * g.d1) / g.d2; return { ...g, n1, n2: Math.round(nt * (1 - s)), ok: s < 0.04, o: ord(2) }; },
    draw: (p) => B.trieb({ r1: 45, r2: (45 * p.d2) / p.d1 > 105 ? 105 : (45 * p.d2) / p.d1, beide: true, t1: 'treibend', t2: 'getrieben', h: 340 }),
    text: (p) => `Riementrieb mit ${l(`d_1 = ${p.d1} mm`)} und ${l(`d_2 = ${p.d2} mm`)}. Der Motor dreht mit ${v(`n_1 = ${p.n1} /min`)}. An der getriebenen Scheibe misst du ${v(`n_2 = ${p.n2} /min`)}. Wie gross ist der Schlupf s?`,
    asks: (p) => { const nt = (p.n1 * p.d1) / p.d2; return [{ k: 'a) n_2 ohne Schlupf', unit: '1/min', v: nt }, { k: 'b) Schlupf s', unit: '%', v: (100 * (nt - p.n2)) / nt, tol: 0.04 },
      W('c) Beurteilung', p.o[0], p.ok ? 'normaler Dehnungsschlupf' : 'zu viel, der Riemen rutscht durch', [p.ok ? ['zu viel, der Riemen rutscht durch', 'Bis etwa 3 % sind normal. Der Riemen dehnt sich im Zugtrum.'] : ['normaler Dehnungsschlupf', 'Dehnungsschlupf ist höchstens 2 % bis 3 %. Hier ist es deutlich mehr.']])]; },
    fehler: (p) => { const nt = (p.n1 * p.d1) / p.d2; return [{ ask: 0, v: (p.n1 * p.d2) / p.d1, msg: 'Die grosse Scheibe dreht langsamer: n_2 = n_1 · d_1 : d_2.' }, { ask: 1, v: (100 * p.n2) / nt, msg: 'Das ist, was übrig bleibt. Gefragt ist der Verlust in Prozent.' }, { ask: 1, v: (nt - p.n2) / nt, msg: 'Noch mal 100 rechnen, dann sind es Prozent.' }, { ask: 1, v: nt - p.n2, msg: 'Das ist der Verlust in 1/min. Teile durch die theoretische Drehzahl.' }]; },
    tipps: () => ['Zuerst die theoretische Drehzahl ohne Schlupf rechnen.', 'n_2th = n_1 · d_1 : d_2', 's = (n_2th − n_2) : n_2th, dann mal 100.'],
    loesung: (p) => { const nt = (p.n1 * p.d1) / p.d2, s = (100 * (nt - p.n2)) / nt; return [`a) ${eq(`${v('n_2th')} = ${v('n_1')} · ${l('d_1')} : ${l('d_2')} = ${p.n1} /min · ${p.d1} mm : ${p.d2} mm = ${v(fmt(nt) + ' /min')}`)}`, `b) ${eq(`s = (${v('n_2th')} − ${v('n_2')}) : ${v('n_2th')} = (${fmt(nt)} − ${p.n2}) : ${fmt(nt)} = ${fmt((nt - p.n2) / nt, 4)} = ${fmt(s, 1)} %`)}`, p.ok ? 'c) Bis 2 % bis 3 % sind normal. Der Riemen ist im Zugtrum stärker gedehnt als im Leertrum. Darum läuft die getriebene Scheibe etwas langsamer.' : 'c) Mehr als 3 % heisst: Der Riemen rutscht. Vorspannung prüfen, Öl und Abnützung suchen.']; },
  }),

  // ---------- Kettentrieb und Rollenkette ----------
  task({
    id: 'rk21', karte: 'kette', stufe: 1, familie: 'begruenden', title: 'Vorteile und Nachteile von Ketten', src: MW + '4.4.1',
    gen: () => ({ o: ord(3, 3), w: pick([0, 1]) }),
    draw: () => B.kettentrieb({ t1: 'treibend' }),
    text: () => 'Ein Kettentrieb verbindet zwei Wellen. Was kann er besser als ein Flachriemen, was schlechter?',
    asks: (p) => [
      W('a) Vorteil', p.o[0], 'kein Schlupf, hält grosse Kräfte aus', [['leiser Lauf, dämpft Stösse gut', 'Das ist der Vorteil des Riemens. Die Kette ist aus Stahl und dämpft kaum.'], ['kein Schmieren, läuft ganz trocken', 'Eine Kette braucht Schmierung. Trocken verschleissen die Gelenke.']]),
      W('b) Nachteil', p.o[1], 'lauter und muss geschmiert werden', [['rutscht bei Last und wird ungenau', 'Die Kette greift formschlüssig ein. Sie rutscht nicht.'], ['belastet die Lager stark durch Spannung', 'Sie braucht nur wenig Spannung, denn sie hält mit Formschluss.']]),
      p.w ? RF('c) «Ein Kettentrieb hat einen Wirkungsgrad von etwa 90 % bis 98 %.»', true, 'Doch: Das TB (S. 36) nennt als Richtwert 0,90, Machine World für einen guten Kettentrieb etwa 98 %.')
        : RF('c) «Mit einer Kette kann man nur genau zwei Wellen verbinden.»', false, 'Eine Kette kann über mehrere Räder laufen, zum Beispiel über Kurbelwelle, zwei Nockenwellen und Ölpumpe.'),
    ],
    tipps: () => ['Stahl gegen Gummi: Was ist stärker, was ist leiser?', 'Zähne greifen in die Glieder. Rutscht da etwas?', 'Denk an dein Velo: Was musst du an der Kette regelmässig machen?'],
    loesung: (p) => ['a) <b>Vorteile:</b> kein Schlupf, grosse Kräfte, Wirkungsgrad um 98 %, kleine Vorspannung und kleine Lagerlast, grosse Abstände, mehrere Wellen, verträgt Wärme.', 'b) <b>Nachteile:</b> braucht Schmierung, lauter, dämpft Stösse kaum, wird durch Verschleiss länger, läuft nicht ganz gleichmässig, nur für parallele Wellen, teurer als ein Riemen.', p.w ? 'c) Richtig. Das TB (S. 36) rechnet mit η = 0,90 als Richtwert, Machine World nennt für einen guten Kettentrieb rund 98 %.' : 'c) Falsch. Mehrere Räder und Abstände sind möglich.'],
  }),
  task({
    id: 'rk22', karte: 'kette', stufe: 2, familie: 'bild', title: 'Teile der Rollenkette und ihr Werkstoff', src: MW + '4.4.2',
    gen: () => ({ i: pick([0, 1, 2, 3, 4]), o: ord(4, 3, 3) }),
    draw: (p) => B.rollenkette({ nummern: true, teil: p.i + 1 }),
    text: (p) => `Oben siehst du die Kette von der Seite, unten im Schnitt durch die Gelenke. Es geht um Teil <b>${p.i + 1}</b>. Mass 6 ist die Kettenteilung, also der Abstand von Gelenk zu Gelenk.`,
    asks: (p) => {
      const t = TEIL[p.i], R = TEIL.filter((x) => x.n !== t.n), drei = [0, 1, 2].map((k) => R[(p.i + k) % R.length]);
      return [W(`a) Teil ${t.n} heisst`, p.o[0], t.name, drei.map((x) => [x.name, `${x.name}: ${x.tut}.`] as X)), W('b) Mögliche Bezeichnung des Werkstoffs', p.o[1], t.bez, t.bf), W('c) Aufgabe', p.o[2], t.tut, t.tf)];
    },
    tipps: () => ['Geh im Gelenk von innen nach aussen: Bolzen, Büchse, Rolle.', 'Die Innenlasche liegt näher an der Rolle, die Aussenlasche ganz aussen.', 'Vergütungsstahl: zäh und fest (z. B. C45E). Einsatzstahl: harte Haut, zäher Kern (z. B. 16MnCr5).'],
    loesung: (p) => [`Teil ${p.i + 1} ist die <b>${TEIL[p.i].name}</b>.`.replace('die <b>Kettenbolzen', 'der <b>Kettenbolzen'), ...TEIL.map((t) => `${t.n} ${t.name}: ${t.werk}, z. B. <b>${t.bez}</b>.`), '6 Kettenteilung: ein Mass in mm oder Zoll, z. B. 12,7 mm = 1/2 Zoll.', 'Laschen tragen den Zug, darum Vergütungsstahl. Der Bolzen reibt in der Büchse, darum eine harte Randschicht. Die Normbezeichnungen sind Beispiele, andere Stähle sind auch möglich.'],
    loesungsbild: () => B.rollenkette({ nummern: true }),
  }),
  task({
    id: 'rk23', karte: 'kette', stufe: 2, familie: 'bild', title: 'Bolzenketten und ihr Einsatz', src: MW + '4.4.3',
    gen: () => ({ a: pick(BOLZEN), o: ord(3, 3, 3) }),
    draw: (p) => B.bolzenkette(p.a),
    text: () => 'Bolzenketten bestehen nur aus Laschen und Bolzen. Oben siehst du die Kette von der Seite, unten schaust du auf die Kanten der Laschen.',
    asks: (p) => { const t = BOLZ[p.a]; return [W('a) Name', p.o[0], t.name, BOLZEN.filter((x) => x !== p.a).map((x) => [BOLZ[x].name, `Merkmal der ${BOLZ[x].name}: ${BOLZ[x].merk}.`] as X)), W('b) Merkmal', p.o[1], t.merk, t.mf), W('c) Einsatz', p.o[2], t.ein, t.ef)]; },
    tipps: () => ['Haben die Laschen Zähne?', 'Schau unten in die Mitte: Ist dort Platz für einen Zahn vom Kettenrad?', 'Viele Laschen nebeneinander tragen viel Last. Eine solche Kette läuft über glatte Rollen.'],
    loesung: (p) => { const t = BOLZ[p.a]; return [`a) <b>${t.name}</b>.`, `b) ${t.merk}.`, `c) ${t.ein}.`, 'Das FK schreibt «Fleyerkette», Machine World «Flyerkette». Gemeint ist dieselbe Kette.', 'Übersicht: Zahnkette = leiser Antrieb (bis 30 m/s, FK). Flyerkette = Last heben (Stapler, Gegengewicht). Gallkette = langsame Hebezeuge. Allgemein: Krane, Hebezeuge, Transportketten.']; },
  }),
  task({
    id: 'rk24', karte: 'kette', stufe: 3, familie: 'fehler', title: 'Die Kette rasselt', src: 'nach Machine World, 4.4 Kettentrieb',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.kettentrieb({ spanner: 'oben', schiene: true, nummern: true }),
    text: () => 'Im Bild treibt Rad 1 im Uhrzeigersinn. An einem gleichen Antrieb fehlt Teil 2. Dort rasselt die Kette.',
    asks: (p) => [
      W('a) Teil 2', p.o[0], 'Kettenspanner im Leertrum', [['Kettenspanner im Lasttrum', 'Rad 1 zieht die Kette unten zu sich. Oben ist das lose Trum.'], ['Abtriebsrad im Leertrum', 'Das kleine gelbe Rad treibt nichts an. Es drückt nur auf die Kette.']]),
      W('b) Teil 3', p.o[1], 'Schiene gegen Schwingungen', [['Bremse gegen zu hohe Drehzahl', 'Die Schiene führt die Kette nur. Bremsen soll sie nicht.'], ['Abstreifer gegen zu viel Öl', 'Öl soll auf der Kette bleiben. Die Schiene führt sie.']]),
      W('c) Folge der losen Kette', p.o[2], 'mehr Verschleiss an Kette und Rädern', [['weniger Verschleiss, weil der Zug fehlt', 'Eine lose Kette hat Spiel und schlägt. Das nützt die Teile ab.'], ['weniger Drehzahl am getriebenen Rad', 'Die Zähne greifen weiter ein. Die Drehzahl bleibt gleich.']]),
    ],
    tipps: () => ['Wo läuft die Kette auf das treibende Rad auf? Dort ist das Lasttrum.', 'Teil 2 drückt auf die Kette, Teil 3 liegt nur daran an.', 'Lose Kette: Spiel, Schläge, Lärm.'],
    loesung: () => ['a) Der Kettenspanner hält die Kette dauernd leicht gespannt. Er sitzt im losen Trum, hier oben.', 'b) Die Kettenführung ist eine Schiene. Sie hält die Kette ruhig, vor allem bei langen Strecken.', 'c) Eine lose Kette hat Spiel. Sie schlägt, rasselt und verschleisst die Gelenke und Zähne.', 'Hinweis FK S. 475: Günstiger wäre das Lasttrum oben (Rad 1 dreht dann gegen den Uhrzeigersinn). Das lose Trum hängt dann unten 1 % bis 2 % des Achsabstands durch.'],
  }),
  task({
    id: 'rk25', karte: 'kette', stufe: 2, familie: 'rechnen', title: 'Kettentrieb rechnen', src: 'Kreativ · Rechnen',
    gen: () => ({ z: pick([[17, 51], [19, 38], [21, 63], [19, 57], [17, 34], [23, 46]]), p: pick([9.525, 12.7, 15.875, 19.05]), n1: pick([200, 300, 400, 500]) }),
    draw: () => B.kettentrieb({ t1: 'z_1', t2: 'z_2' }),
    text: (p) => `Ein Kettentrieb hat ${`z_1 = ${p.z[0]}`} und ${`z_2 = ${p.z[1]}`} Zähne. Die Kettenteilung ist ${l(`p = ${fmt(p.p, 3)} mm`)}, die Drehzahl ${v(`n_1 = ${p.n1} /min`)}. Pro Zahn rückt die Kette um eine Teilung weiter. (Das Bild zeigt nur das Prinzip.)`,
    asks: (p) => [{ k: 'a) i', unit: '', v: p.z[1] / p.z[0] }, { k: 'b) n_2', unit: '1/min', v: (p.n1 * p.z[0]) / p.z[1] }, { k: 'c) v Kette', unit: 'm/s', v: (p.z[0] * p.p * p.n1) / 60000 }],
    fehler: (p) => [
      { ask: 0, v: p.z[0] / p.z[1], msg: 'Verkehrt herum. i = z_2 : z_1.' },
      { ask: 1, v: (p.n1 * p.z[1]) / p.z[0], msg: 'Das grosse Rad dreht langsamer. Durch i teilen.' },
      { ask: 2, v: (p.z[0] * p.p * p.n1) / 1000, msg: 'Das sind m/min. Noch durch 60 teilen.' },
      { ask: 2, v: (PI * p.z[0] * p.p * p.n1) / 60000, msg: 'Kein π: z_1 · p ist schon der ganze Weg pro Umdrehung.' },
      { ask: 2, v: (p.z[1] * p.p * p.n1) / 60000, msg: 'n_1 gehört zum Rad mit z_1 Zähnen.' },
    ],
    tipps: () => ['i = z_2 : z_1, wie bei Zahnrädern.', 'Eine Umdrehung von Rad 1 zieht z_1 Teilungen Kette.', 'v = z_1 · p · n_1 mit p in m und n_1 in 1/s.'],
    loesung: (p) => [`a) ${eq(`i = z_2 : z_1 = ${p.z[1]} : ${p.z[0]} = ${fmt(p.z[1] / p.z[0])}`)}`, `b) ${eq(`${v('n_2')} = ${v('n_1')} : i = ${p.n1} /min : ${fmt(p.z[1] / p.z[0])} = ${v(fmt((p.n1 * p.z[0]) / p.z[1]) + ' /min')}`)}`, `c) ${eq(`${v('v')} = z_1 · ${l('p')} · ${v('n_1')} = ${p.z[0]} · ${fmt(p.p / 1000, 6)} m · ${p.n1} : 60 s = ${v(fmt((p.z[0] * p.p * p.n1) / 60000) + ' m/s')}`)}`, 'Beide Räder drehen gleich herum. Es gibt keinen Schlupf.'],
  }),
  task({
    id: 'rk26', karte: 'kette', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Warum ungerade Zähnezahlen?', src: 'Kreativ · nach Machine World, 4.4 Kettenräder',
    gen: () => ({ ...pick([{ X: 100, a: 20, b: 21 }, { X: 108, a: 18, b: 19 }, { X: 96, a: 24, b: 25 }, { X: 80, a: 16, b: 17 }]), o: ord(3) }),
    draw: () => B.kettentrieb({ t1: 'z_1' }),
    text: (p) => `Eine Kette hat X = ${p.X} Glieder. Das treibende Rad hat entweder ${p.a} oder ${p.b} Zähne. Nach wie vielen Umdrehungen trifft die gleiche Rolle wieder auf den gleichen Zahn? Es gilt ${eq('u = X : ggT(X; z_1)')}. ggT ist der grösste gemeinsame Teiler.`,
    asks: (p) => [{ k: `a) u bei z_1 = ${p.a}`, unit: '', v: p.X / ggT(p.X, p.a), tol: 0.004 }, { k: `b) u bei z_1 = ${p.b}`, unit: '', v: p.X / ggT(p.X, p.b), tol: 0.004 },
      W('c) Besser ist', p.o[0], `z_1 = ${p.b}, der Verschleiss verteilt sich`, [[`z_1 = ${p.a}, die Rollen treffen sich öfter`, 'Treffen sich immer die gleichen, nützen sich einzelne Zähne stark ab.'], [`z_1 = ${p.a}, die Kette läuft ohne Schlupf`, 'Schlupf gibt es bei keiner der beiden Zähnezahlen.']])],
    fehler: (p) => [{ ask: 0, v: ggT(p.X, p.a), msg: 'Das ist der ggT. Teile die Gliederzahl noch durch ihn.' }, { ask: 0, v: p.X / p.a, msg: 'Das geht nur, wenn z_1 ganz in X aufgeht.' }, { ask: 1, v: p.X / p.b, msg: 'So viele Umdrehungen braucht ein Umlauf der Kette. Dann trifft die Rolle aber einen anderen Zahn.' }, { ask: 1, v: ggT(p.X, p.b), msg: 'Das ist der ggT. Teile die Gliederzahl noch durch ihn.' }],
    tipps: (p) => ['Suche die grösste Zahl, durch die man beide ohne Rest teilen kann.', `Teiler von ${p.a} durchgehen: Welcher passt auch in ${p.X}?`, `${p.b} und ${p.X} haben nur den Teiler 1 gemeinsam.`],
    loesung: (p) => [`a) ggT(${p.X}; ${p.a}) = ${ggT(p.X, p.a)}, also ${eq(`u = X : ggT(X; z_1) = ${p.X} : ${ggT(p.X, p.a)} = ${p.X / ggT(p.X, p.a)}`)} Umdrehungen`, `b) ggT(${p.X}; ${p.b}) = ${ggT(p.X, p.b)}, also ${eq(`u = ${p.X} : ${ggT(p.X, p.b)} = ${p.X / ggT(p.X, p.b)}`)} Umdrehungen`, `c) Mit ${p.b} Zähnen kommt jede Rolle an jedem Zahn vorbei. Alle nützen sich gleichmässig ab.`, 'Darum hat das treibende Kettenrad meist eine ungerade Zähnezahl.'],
  }),

  // ---------- Hülltriebe vergleichen ----------
  task({
    id: 'rk27', karte: 'vergleich', stufe: 2, familie: 'kette', title: 'Tabelle: Riemen gegen Kette', src: MW + '4.4.4',
    gen: () => ({ o: ord(3, 3, 3, 3) }),
    draw: () => B.tabelle(false),
    text: () => 'Fülle die Tabelle Zeile für Zeile aus. Die Reihenfolge ist Flachriemen, Keilriemen, Zahnriemen, Kette.',
    asks: (p) => [
      W('a) Schlupf', p.o[0], 'ja, ja, nein, nein', [['ja, nein, nein, nein', 'Auch der Keilriemen arbeitet mit Reibung. Er hat etwas Schlupf.'], ['ja, ja, ja, nein', 'Der Zahnriemen greift mit Zähnen ein. Er hat keinen Schlupf.']]),
      W('b) Dämpfung', p.o[1], '+, +, +, –', [['+, +, –, –', 'Auch der Zahnriemen ist aus Gummi oder Kunststoff. Er dämpft.'], ['–, –, +, +', 'Verkehrt: Riemen sind elastisch, die Stahlkette ist hart.']]),
      W('c) Schmierung', p.o[2], 'nein, nein, nein, ja', [['nein, nein, ja, ja', 'Der Zahnriemen läuft trocken. Öl kann ihm schaden.'], ['ja, ja, ja, nein', 'Verkehrt: Riemen laufen trocken, die Kette braucht Öl.']]),
      W('d) Geräusch', p.o[3], 'klein, klein, klein, gross', [['gross, gross, klein, klein', 'Flach- und Keilriemen laufen sehr leise. Laut ist die Stahlkette.'], ['klein, gross, gross, klein', 'Riemen sind leise. Bei der Kette schlägt Stahl auf Stahl.']]),
    ],
    tipps: () => ['Schlupf hat nur, wer mit Reibung überträgt.', 'Gummi dämpft und ist leise. Stahl auf Stahl ist laut.', 'Öl und Gummi passen nicht zusammen. Gelenke aus Stahl brauchen Öl.'],
    loesung: () => B.VGL.map(([n, w], i) => `${'abcd'[i]}) <b>${n}:</b> ${['Flach', 'Keil', 'Zahn', 'Kette'].map((x, j) => `${x} ${w[j]}`).join(', ')}.`).concat('Der Zahnriemen ist bei hoher Geschwindigkeit hörbar, aber leiser als die Kette.', 'Grösste Übersetzung nach Machine World: Flachriemen 6 : 1, Keilriemen 10 : 1, Zahnriemen 15 : 1, Kette über 15 : 1. Das FK (S. 472) nennt für moderne Flachriemen aus Kunststoff bis 20 : 1 und bis 100 m/s.'),
    loesungsbild: () => B.tabelle(true),
  }),
  task({
    id: 'rk28', karte: 'vergleich', stufe: 1, familie: 'begruenden', title: 'Wo laufen Gelenkketten?', src: MW + '4.4.5',
    gen: () => ({ i: pick([0, 1, 2]), o: ord(3) }),
    draw: (p) => [() => B.rollenkette(), () => B.bolzenkette('flyer'), () => B.kettentrieb()][p.i](),
    text: () => 'Zu den Gelenkketten gehören Rollen-, Bolzen- und Buchsenketten. Gliederketten aus ovalen Ringen gehören nicht dazu.',
    asks: (p) => {
      const T = [
        { k: 'a) Einsatz dieser Rollenkette', r: 'Antrieb am Motorrad', x: [['Handkette am Flaschenzug', 'Das ist meist eine Gliederkette.'], ['Anschlagkette am Kran', 'Zum Anschlagen nimmt man Gliederketten.']] as X[] },
        { k: 'a) Einsatz dieser Bolzenkette', r: 'Hubmast am Gabelstapler', x: [['Antrieb am Motorrad', 'Dort läuft eine Rollenkette. Hier kann kein Zahn eingreifen.'], ['Schneekette am Autorad', 'Das ist eine Gliederkette.']] as X[] },
        { k: 'a) Das könnte dieser Kettentrieb sein', r: 'Antrieb einer Rolltreppe', x: [['Anschlagkette am Kran', 'Das ist eine Gliederkette ohne Räder.'], ['Ankerkette am Schiff', 'Auch das ist eine Gliederkette.']] as X[] },
      ][p.i];
      return [W(T.k, p.o[0], T.r, T.x), RF('b) «Für grössere Kräfte nimmt man Mehrfachketten.»', true, 'Doch: Zwei oder drei Rollenketten nebeneinander teilen sich die Kraft.')];
    },
    tipps: () => ['Gelenkkette: Laschen, Bolzen, Gelenke. Gliederkette: geschlossene Ringe.', 'Antreiben und fördern macht meist die Gelenkkette.', 'Anschlagen und verzurren macht meist die Gliederkette.'],
    loesung: (p) => [`a) ${['Antrieb am Motorrad (Rollenkette).', 'Hubmast am Gabelstapler (Flyerkette).', 'Antrieb einer Rolltreppe (Rollenkette).'][p.i]}`, 'Weitere Beispiele: <b>Rollenkette</b>: Fahrrad, Nockenwelle, Förderanlage, Landmaschine. <b>Bolzenkette</b>: Stapler, Kran, Hebezeug. <b>Buchsenkette</b>: Transport in Giessereien und Stranggussanlagen, Becherwerke.', 'b) Richtig. Die Kraft verteilt sich auf mehrere Reihen, z. B. bei der Zweifachrollenkette.'],
  }),
  task({
    id: 'rk29', karte: 'vergleich', stufe: 3, familie: 'bild', title: 'So funktioniert das PIV-Getriebe', src: MW + '4.4.6',
    gen: () => ({ eng: pick([true, false]), o: ord(3, 3, 3) }),
    draw: (p) => B.piv(p.eng ? 57 : 27),
    text: () => 'Beim PIV-Getriebe läuft eine Kette aus Lamellen zwischen Kegelscheiben mit radialen Rillen. Die Scheiben lassen sich auf der Welle verschieben. Antrieb ist unten.',
    asks: (p) => [
      W('a) In dieser Stellung geht es', p.o[0], p.eng ? 'ins Schnelle' : 'ins Langsame', [[p.eng ? 'ins Langsame' : 'ins Schnelle', p.eng ? 'Unten läuft die Kette aussen, oben innen. Der Abtrieb dreht schneller.' : 'Unten läuft die Kette innen, oben aussen. Der Abtrieb dreht langsamer.'], ['mit i = 1', 'Dann müsste die Kette auf beiden Scheiben gleich weit aussen laufen.']]),
      W('b) Rücken die Scheiben zusammen, dann', p.o[1], 'steigt die Kette nach aussen', [['sinkt die Kette nach innen', 'Der Spalt wird enger. Die Kette wird nach aussen gedrängt.'], ['wird die Kette etwas länger', 'Die Kette bleibt gleich lang. Darum geht das andere Paar auseinander.']]),
      W('c) Die Lamellen übertragen die Kraft', p.o[2], 'mit Formschluss in den Rillen', [['nur mit Reibung am Kegel', 'So arbeitet der Breitkeilriemen. Hier greifen Lamellen in Rillen.'], ['mit Öldruck zwischen den Scheiben', 'Öl schmiert nur. Die Kraft geht über die Lamellen.']]),
    ],
    tipps: () => ['Vergleiche den Laufradius unten und oben.', 'Scheiben eng: Kette aussen. Scheiben weit: Kette innen.', 'Die Lamellen können quer verschoben werden. Wohin gehen sie, wenn gegenüber einem Zahn eine Rille liegt?'],
    loesung: (p) => [p.eng ? 'a) Unten (Antrieb) ist der Laufradius gross, oben klein. Der Abtrieb dreht schneller: ins Schnelle.' : 'a) Unten (Antrieb) ist der Laufradius klein, oben gross. Der Abtrieb dreht langsamer: ins Langsame.', 'b) Schiebt man ein Scheibenpaar zusammen, steigt die Kette nach aussen. Das andere Paar geht gleichzeitig auseinander. So ändert sich die Drehzahl stufenlos und im Lauf.', 'c) Das Bild unten zeigt den Blick zwischen die Scheiben: Gegenüber jeder Rille liegt ein Zahn. Die Lamellen schieben sich quer in die Rillen. So gibt es Formschluss, fast wie bei Zahnrädern, und keinen Schlupf.', 'Das ähnliche Getriebe mit Breitkeilriemen findest du im Kapitel Getriebearten.'],
    loesungsbild: () => B.pivDetail(),
  }),
];

export const AUFGABEN: Task[] = sauber([...LISTE, ...AUFGABEN_BUCH]);
