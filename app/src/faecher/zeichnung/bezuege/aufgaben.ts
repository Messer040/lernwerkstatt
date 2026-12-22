// Aufgaben zu «Bezüge und Bezugssysteme» (ISO 5459).
// Quelle: Swissmem ISO-GPS-Guide S. 65–70 (Bezüge) und S. 152 (Invarianzklassen). Eigene Worte, eigene Bilder.
// Antwortarten: Auswahl, Zahl (Freiheitsgrade), Rahmen-Dialog und «Pfeil und Bezug setzen» aus der GPS-Werkstatt.
import { task, type Ask, type ChoiceAsk, type Fehler, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { z, zeileText } from '../../../core/gps';
import { C } from '../../../core/draw/svg';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { Zeichnung } from '../gps-werkstatt/bilder';
import { rahmenAufgabe, setzenAufgabe, type RahmenDef, type SetzenDef } from '../gps-werkstatt/aufgaben';
import * as B from './bilder';

const SRC = 'nach Swissmem ISO-GPS-Guide, Bezüge ISO 5459 (S. 65–70)';
const leer = () => ({});
type Opt = [string, string];
/** Auswahl aus einer festen Liste: r = Index der richtigen Antwort, o = Reihenfolge. */
const ausListe = (k: string, o: number[], alle: Opt[], r: number): ChoiceAsk =>
  wahl(k, o, alle[r][0], alle.filter((_, i) => i !== r));
const o3 = () => ({ o: [mische(5), mische(5), mische(5)] });
type O3 = ReturnType<typeof o3>;

// ======================= Karte 1: Bezugselement und Bezug =======================

const b1 = task<O3>({
  id: 'b1', karte: 'begriffe', stufe: 1, familie: 'bild', title: 'Reale Fläche und Bezug', src: 'nach Swissmem ISO-GPS-Guide S. 66',
  gen: o3,
  draw: () => B.bezugElement(false),
  text: () => 'Ein Werkstück liegt mit seiner Unterseite auf dem Messtisch. Die Unterseite ist nie ganz eben (im Bild stark übertrieben). Die Unterseite ist in der Zeichnung als Bezug A angegeben. Drei Fragen zum Bild.',
  asks: (p) => [
    wahl('Was ist Nummer 1 (grün, wellig)?', p.o[0], 'Das Bezugselement: die reale Fläche', [
      ['Der Bezug: die ideale Ebene', 'Nein. Die wellige Linie ist die echte, gefertigte Fläche. Der Bezug ist ideal, also ganz eben.'],
      ['Die Toleranzzone der Unterseite', 'Nein. Eine Toleranzzone hat zwei Grenzen. Nummer 1 ist die Fläche selbst.'],
      ['Die Mittelebene des Werkstücks', 'Nein. Eine Mittelebene liegt in der Mitte des Teils, nicht an seiner Unterseite.'],
    ]),
    wahl('Was ist Nummer 2 (gestrichelt)?', p.o[1], 'Der Bezug A: eine ideale Ebene', [
      ['Das Bezugselement: die reale Fläche', 'Nein. Die gestrichelte Linie ist ganz gerade. Real ist die wellige Linie.'],
      ['Die untere Grenze der Toleranz', 'Nein. Beim Bezug gibt es keine Toleranz. Er ist die ideale Ausrichtung.'],
      ['Die Mittelebene des Messtisches', 'Nein. Die Linie liegt auf der Tischoberkante, nicht in der Tischmitte.'],
    ]),
    wahl('Wo liegt die ideale Ebene des Bezugs?', p.o[2], 'Sie berührt die reale Fläche von aussen', [
      ['Sie geht mitten durch die Wellen', 'Nein. Das wäre eine Ausgleichsebene. Der Bezug liegt ausserhalb des Materials, so wie der Messtisch.'],
      ['Sie liegt im tiefsten Tal im Material', 'Nein. Dann läge die Ebene im Werkstück. Der Bezug berührt nur die höchsten Stellen von aussen.'],
      ['Sie liegt frei, der Prüfer wählt sie', 'Nein. Die Lage ist festgelegt: anliegend von aussen, ausserhalb des Materials.'],
    ]),
  ],
  tipps: () => [
    'Real ist alles, was gefertigt ist und kleine Fehler hat. Ideal ist eine perfekte Ebene, Gerade oder ein perfekter Punkt.',
    'Der Messtisch ist sehr eben. Das Teil legt sich mit seinen höchsten Stellen darauf.',
    '1 = Bezugselement (real), 2 = Bezug A (ideale Ebene, liegt von aussen an), 3 = Werkstück.',
  ],
  loesung: () => [
    'Das <b>Bezugselement</b> ist die reale Fläche am Werkstück (Nummer 1). Sie ist nie ganz eben.',
    'Der <b>Bezug</b> ist ein ideales Element, hier eine Ebene (Nummer 2). Sie wird der realen Fläche zugeordnet.',
    'Die ideale Ebene berührt die Fläche <b>von aussen</b>, also ausserhalb des Materials. In der Werkstatt übernimmt das der Messtisch.',
  ],
  loesungsbild: () => B.bezugElement(true),
});

// ---------- b21: Bezugsbuchstaben I, O, Q, X (NA S. 137, Fussnote 1) ----------
const VERBOTEN = ['I', 'O', 'Q', 'X'];
const ERLAUBT = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const VERWECHSLUNG: Record<string, string> = {
  I: 'I sieht aus wie die Zahl 1 oder ein senkrechter Strich.',
  O: 'O sieht aus wie die Zahl 0 oder ein Kreis.',
  Q: 'Q sieht aus wie O oder die Zahl 0.',
  X: 'X sieht aus wie das Zeichen × (z. B. 4× oder Bezugsstelle).',
};
const b21 = task<{ b: string[]; f: number; o: number[][] }>({
  id: 'b21', karte: 'begriffe', stufe: 1, familie: 'bild', title: 'Welcher Bezugsbuchstabe ist nicht erlaubt?', src: 'Normen-Auszug S. 137 (2.13.4.3, Fussnote 1)',
  gen: () => {
    const gut = mische(ERLAUBT.length).slice(0, 3).map((i) => ERLAUBT[i]).sort();
    const f = Math.floor(Math.random() * 4);
    const b = [...gut];
    b.splice(f, 0, pick(VERBOTEN));
    return { b, f, o: [mische(4), mische(4), mische(4)] };
  },
  draw: (p) => B.vierBezuege(p.b),
  text: () => 'Eine Welle hat vier Bezugselemente: zwei Lagersitze und zwei Stirnflächen. Jedes ist mit einem Bezugsbuchstaben gekennzeichnet. Ein Buchstabe soll nach dem Normen-Auszug nicht verwendet werden.',
  asks: (p) => {
    const x = p.b[p.f];
    return [
      wahl('a) Welcher Buchstabe soll nicht als Bezugsbuchstabe stehen?', p.o[0], x,
        p.b.filter((_, i) => i !== p.f).map((g) => [g, `${g} ist erlaubt. Gesperrt sind nur I, O, Q und X.`] as Opt)),
      wahl('b) Warum soll man diesen Buchstaben nicht verwenden?', p.o[1], 'Er kann falsch gelesen werden', [
        ['Er ist für Schnittverläufe reserviert', 'Nein. Auch Schnitte und Ansichten nutzen gewöhnliche Grossbuchstaben.'],
        ['Er ist für Bezugsstellen reserviert', 'Nein. Bezugsstellen haben Buchstabe und Nummer, z. B. A1.'],
        ['Er gilt nur für gemeinsame Bezüge', 'Nein. Gemeinsame Bezüge schreibt man mit Bindestrich, z. B. A-B.'],
      ]),
      wahl('c) Welche Gruppe soll man nie als Bezugsbuchstaben verwenden?', p.o[2], 'I, O, Q und X', [
        ['I, O, S und Z', 'Nein. S und Z sind erlaubt. Gesperrt sind I, O, Q und X.'],
        ['B, D, O und Q', 'Nein. B und D sind erlaubt. Gesperrt sind I, O, Q und X.'],
        ['I, L, O und X', 'Nein. L ist erlaubt. Gesperrt sind I, O, Q und X.'],
      ]),
    ];
  },
  tipps: () => [
    'Suche einen Buchstaben, der wie eine Zahl oder ein Zeichen aussieht.',
    'Denk an 1, 0 und das Zeichen ×.',
    'Gesperrt sind I, O, Q und X.',
  ],
  loesung: (p) => [
    `a) <b>${p.b[p.f]}</b> soll nicht stehen. ${VERWECHSLUNG[p.b[p.f]]}`,
    'b) Normen-Auszug (Bezüge, Fussnote): Die Buchstaben I, O, Q und X sollen nicht verwendet werden, weil man sie falsch interpretieren kann.',
    'c) Merke: <b>I, O, Q, X</b> nie als Bezugsbuchstaben. Gut sind z. B. A, B, C, D.',
  ],
  loesungsbild: (p) => B.vierBezuege(p.b, p.f),
});

// ---------- b22–b24: Bezugsbuchstaben üben (Wunsch Elias 21.12.: «welche verboten und wieso») ----------
// Der Normen-Auszug sagt nur: «könnten falsch interpretiert werden». Womit man sie verwechselt, ist unsere Erklärung.
const WEITER: Record<string, { bis: string; neu: string; falle: string; weiter: string }> = {
  I: { bis: 'H', neu: 'J', falle: 'I', weiter: 'K' },
  O: { bis: 'N', neu: 'P', falle: 'O', weiter: 'Q' },
  Q: { bis: 'P', neu: 'R', falle: 'Q', weiter: 'S' },
  X: { bis: 'W', neu: 'Y', falle: 'X', weiter: 'Z' },
};
const b22 = task<{ g: string; o: number[] }>({
  id: 'b22', karte: 'begriffe', stufe: 2, familie: 'bild', title: 'Bezugsbuchstaben weiterzählen', src: 'Normen-Auszug S. 137 (2.13.4.3, Fussnote 1)',
  gen: () => ({ g: pick(VERBOTEN), o: mische(4) }),
  draw: (p) => B.alphabet(WEITER[p.g].bis),
  text: (p) => `Eine grosse Schweisskonstruktion hat schon die Bezüge A bis ${WEITER[p.g].bis} (grau). Du brauchst einen weiteren Bezug und zählst im Alphabet weiter.`,
  asks: (p) => {
    const w = WEITER[p.g];
    // Bei «weiter» = Q (nach O) wäre die Falle doppelt gesperrt: dann S statt Q anbieten.
    const zwei = VERBOTEN.includes(w.weiter) ? String.fromCharCode(w.weiter.charCodeAt(0) + 1) : w.weiter;
    return [
      wahl('Welchen Buchstaben nimmst du für den neuen Bezug?', p.o, w.neu, [
        [w.falle, `Nein. ${w.falle} ist gesperrt: ${VERWECHSLUNG[w.falle]} Man überspringt ihn.`],
        [zwei, `Nein. ${zwei} ist zwar erlaubt, aber du überspringst ${w.neu} ohne Grund. Nur ${w.falle} wird ausgelassen.`],
        [`${w.bis}2`, `Nein. ${w.bis}2 ist eine Bezugsstelle (Buchstabe mit Nummer), kein neuer Bezug.`],
      ]),
    ];
  },
  tipps: (p) => ['Welcher Buchstabe käme im Alphabet direkt danach?', `Ist ${WEITER[p.g].falle} als Bezugsbuchstabe erlaubt?`, 'I, O, Q und X überspringt man.'],
  loesung: (p) => {
    const w = WEITER[p.g];
    return [
      `Neuer Bezug: <b>${w.neu}</b>. Nach ${w.bis} käme ${w.falle}, aber ${w.falle} ist gesperrt. ${VERWECHSLUNG[w.falle]}`,
      'Merke beim Weiterzählen: nach H → J, nach N → P, nach P → R, nach W → Y.',
    ];
  },
  loesungsbild: (p) => B.alphabet(WEITER[p.g].bis, WEITER[p.g].neu, true),
});

const ZEICHEN: Record<string, string> = { I: 'der Ziffer 1', O: 'der Ziffer 0', Q: 'dem Buchstaben O', X: 'dem Malzeichen ×' };
const b23 = task<{ g: string; o: number[] }>({
  id: 'b23', karte: 'begriffe', stufe: 1, familie: 'bild', title: 'Warum ist dieser Buchstabe gesperrt?', src: 'Normen-Auszug S. 137 (2.13.4.3, Fussnote 1)',
  gen: () => ({ g: pick(VERBOTEN), o: mische(4) }),
  draw: (p) => B.verwechslung({ nur: p.g }),
  text: (p) => `Der Buchstabe ${p.g} soll nicht als Bezugsbuchstabe stehen. Der Grund: Man kann ihn in einer Zeichnung falsch lesen.`,
  asks: (p) => {
    // O und Q gehören zusammen (beide rund): bei O nicht «Buchstabe O», bei Q nicht «Ziffer 0» als falsche Antwort.
    const tabu: Record<string, string[]> = { I: [], O: ['Q'], Q: ['O'], X: [] };
    const falsch = VERBOTEN.filter((g) => g !== p.g && !tabu[p.g].includes(g))
      .map((g) => [`mit ${ZEICHEN[g]}`, `Nein. Mit ${ZEICHEN[g]} verwechselt man ${g}, nicht ${p.g}.`] as Opt);
    return [wahl(`Womit kann man ${p.g} leicht verwechseln?`, p.o, `mit ${ZEICHEN[p.g]}`, falsch)];
  },
  tipps: (p) => [`Schreib ${p.g} von Hand ganz schnell. Wie sieht es aus?`, 'In einem Toleranzindikator stehen auch Zahlen und Zeichen.', 'I wie 1, O wie 0, Q wie O, X wie ×.'],
  loesung: (p) => [
    `<b>${p.g}</b> kann man mit ${ZEICHEN[p.g]} verwechseln. ${VERWECHSLUNG[p.g]}`,
    'Der Normen-Auszug sagt dazu nur: Die Buchstaben I, O, Q und X «sollten nicht verwendet werden, da sie falsch interpretiert werden könnten». Die Verwechslungen im Bild sind die Erklärung dafür.',
    'Merksatz: <b>I – O – Q – X: Eins, Null, Oh, Mal.</b>',
  ],
  loesungsbild: (p) => B.verwechslung({ hervor: p.g }),
});

const b24 = task<{ g: string; o: number[][] }>({
  id: 'b24', karte: 'begriffe', stufe: 2, familie: 'fehler', title: 'Fehler im Toleranzindikator finden', src: 'Normen-Auszug S. 137 (2.13.4.3, Fussnote 1)',
  gen: () => ({ g: pick(VERBOTEN), o: [mische(4), mische(4)] }),
  draw: (p) => B.nurRahmen([z('position', '0,1', ['A', 'B', p.g], { zone: '⌀' })], 'Positionstoleranz mit Bezugssystem'),
  text: (p) => `Ein Lernender hat eine Bohrung mit einer Positionstoleranz versehen. Das Bezugssystem hat drei Bezüge. Den dritten Bezug hat er «${p.g}» genannt. Ein Fehler steckt im Toleranzindikator.`,
  asks: (p) => {
    const andere = VERBOTEN.filter((g) => g !== p.g);
    return [
      wahl('a) Was ist falsch?', p.o[0], `Der Bezugsbuchstabe ${p.g} ist nicht erlaubt`, [
        ['Die Bezüge müssen A, B und C heissen', 'Nein. Die Buchstaben müssen nicht aufeinander folgen. Nur I, O, Q und X sind gesperrt.'],
        ['Ein Bezugssystem hat höchstens zwei Bezüge', 'Nein. Ein Bezugssystem hat bis zu drei Bezüge: primär, sekundär, tertiär.'],
        ['Die Positionstoleranz braucht keinen Bezug', 'Nein. Die Position einer Bohrung gibt man zu Bezügen an.'],
      ]),
      wahl('b) Welcher Buchstabe wäre ein guter Ersatz?', p.o[1], 'C', andere.map((g) => [g, `Nein. ${g} ist ebenfalls gesperrt. ${VERWECHSLUNG[g]}`] as Opt)),
    ];
  },
  tipps: () => ['Lies jeden Buchstaben im Rahmen einzeln.', 'Vier Buchstaben sind als Bezug gesperrt.', 'I, O, Q, X: Eins, Null, Oh, Mal.'],
  loesung: (p) => [
    `a) <b>${p.g}</b> ist als Bezugsbuchstabe gesperrt. ${VERWECHSLUNG[p.g]}`,
    'b) Ein freier, erlaubter Buchstabe, z. B. <b>C</b>. Die anderen Antworten sind ebenfalls gesperrt.',
    'Gesperrt sind nur I, O, Q und X. Die Bezüge müssen nicht A, B, C heissen und nicht aufeinander folgen.',
  ],
  loesungsbild: () => B.nurRahmen([z('position', '0,1', ['A', 'B', 'C'], { zone: '⌀' })], 'Richtig: dritter Bezug C'),
});

const TEILE5: Opt[] = [
  ['Bezugsrahmen', 'Nein. Der Bezugsrahmen ist das Kästchen mit dem Buchstaben.'],
  ['Bezugsbuchstabe', 'Nein. Der Bezugsbuchstabe steht im Kästchen.'],
  ['Bezugslinie', 'Nein. Die Bezugslinie verbindet Dreieck und Kästchen.'],
  ['Bezugsdreieck', 'Nein. Das Bezugsdreieck sitzt direkt auf dem Bezugselement.'],
  ['Bezugselement', 'Nein. Das Bezugselement ist die Fläche am Werkstück, auf der das Dreieck sitzt.'],
];
const b2 = task<{ fr: number[]; o: number[][] }>({
  id: 'b2', karte: 'begriffe', stufe: 1, familie: 'bild', title: 'Teile des Bezugselement-Indikators', src: 'nach Swissmem ISO-GPS-Guide S. 66',
  gen: () => ({ fr: mische(5).slice(0, 3), o: [mische(5), mische(5), mische(5)] }),
  draw: () => B.indikatorTeile(),
  text: () => 'Der Bezug A ist mit einem Bezugselement-Indikator angegeben. Benenne die nummerierten Teile.',
  // Nummer i im Bild gehört zu TEILE5[i]; je Frage 4 Antworten, richtige an wechselnder Stelle
  asks: (p) => p.fr.map((n, i) => {
    const andere = [0, 1, 2, 3, 4].filter((x) => x !== n).slice(0, 3);
    const liste = [TEILE5[n], ...andere.map((x) => TEILE5[x])];
    return ausListe(`Was ist Nummer ${n + 1}?`, p.o[i], liste, 0);
  }),
  tipps: () => [
    'Geh vom Werkstück weg: zuerst die Fläche, dann das Dreieck, dann die Linie, zuletzt das Kästchen mit dem Buchstaben.',
    'Das Dreieck darf leer oder ausgefüllt sein. Es gibt keinen Unterschied.',
    '1 = Bezugsrahmen, 2 = Bezugsbuchstabe, 3 = Bezugslinie, 4 = Bezugsdreieck, 5 = Bezugselement.',
  ],
  loesung: () => ['1 = Bezugsrahmen (Kästchen), 2 = Bezugsbuchstabe (A), 3 = Bezugslinie, 4 = Bezugsdreieck, 5 = Bezugselement (die Unterseite des Teils).'],
});

// Setzen: Dreieck auf eine Fläche oder an die Masslinie.
const winkelTeil = (d: Zeichnung) => d.teil([[40, 30], [52, 30], [52, 58], [120, 58], [120, 66], [40, 66]]);
const lagerbock = (d: Zeichnung) => {
  d.schnitt([[30, 30], [130, 30], [130, 40], [30, 40]]);
  d.schnitt([[30, 50], [130, 50], [130, 70], [30, 70]]);
  d.linie(30, 40, 30, 50); d.linie(130, 40, 130, 50); // Kanten der leeren Bohrung (TB S. 74)
  d.mitte(24, 45, 136, 45);
  d.hilf(131, 40, 141, 40); d.hilf(131, 50, 141, 50);
  d.mass(138, 40, 138, 50, '⌀10');
};
const bohrPlatte = (d: Zeichnung) => {
  d.schnitt([[30, 38], [70, 38], [70, 64], [30, 64]]);
  d.schnitt([[90, 38], [130, 38], [130, 64], [90, 64]]);
  d.linie(70, 38, 90, 38); d.linie(70, 64, 90, 64); // Kanten der leeren Bohrung (TB S. 74)
  d.mitte(80, 33, 80, 69);
  d.hilf(70, 26, 70, 37); d.hilf(90, 26, 90, 37);
  d.mass(70, 28, 90, 28, '⌀10');
  d.hilf(30, 65, 30, 77); d.hilf(80, 70, 80, 77);
  d.mass(30, 75, 80, 75, '');
  d.ted(55, 75, '50');
};

const SETZEN: SetzenDef[] = [
  {
    id: 'b3', karte: 'begriffe', stufe: 2, familie: 'bild', title: 'Setzen: Winkel rechtwinklig', hoehe: 84, teil: winkelTeil, rahmen: [70, 24],
    text: 'Die innere Fläche des stehenden Schenkels muss rechtwinklig zur Unterseite A sein.',
    zeile: [z('rechtwinkligkeit', '0,05', ['A'])], markiere: (d) => d.markiere(52, 30, 52, 58),
    pfeilOrte: [['aussen', 40, 48, 'left', 'Das ist die äussere Fläche des Schenkels. Orange markiert ist die innere.'], ['innen', 52, 44, 'right'], ['oben', 46, 30, 'up', 'Das ist die schmale Fläche oben am Schenkel.']],
    bezugOrte: [['boden', 90, 58, 'up', 'Das ist die Oberseite des liegenden Schenkels. Gefordert ist die Unterseite A.'], ['rechts', 120, 62, 'right', 'Das ist die rechte Stirnfläche.'], ['unten', 90, 66, 'down']],
    pfeil: 'innen', bezug: 'unten',
    warum: 'Beides sind Flächen. Der Pfeil steht senkrecht auf der inneren Fläche des Schenkels. Das Bezugsdreieck A sitzt direkt auf der Unterseite, weg von jeder Masslinie.',
  },
  {
    id: 'b4', karte: 'begriffe', stufe: 2, familie: 'bild', title: 'Setzen: Bohrung parallel zur Unterseite', hoehe: 90, teil: lagerbock, rahmen: [100, 6],
    text: 'Ein Lagerbock (Schnitt). Die Achse der Bohrung ⌀10 muss parallel zur Unterseite A sein. Die Zone liegt zwischen zwei Ebenen, die parallel zu A sind.',
    zeile: [z('parallelitaet', '0,03', ['A'])], markiere: (d) => d.markiere(26, 45, 134, 45, true),
    pfeilOrte: [['oben', 80, 30, 'up', 'Das ist die Oberseite des Lagerbocks, nicht die Achse der Bohrung.'], ['mass', 138, 40, 'up'], ['rechts', 130, 60, 'right', 'Das ist die rechte Seitenfläche.']],
    bezugOrte: [['unten', 80, 70, 'down'], ['oben', 60, 30, 'up', 'Das ist die Oberseite. Gefordert ist die Unterseite A.'], ['links', 30, 60, 'left', 'Das ist die linke Seitenfläche.']],
    pfeil: 'mass', bezug: 'unten',
    warum: 'Toleriert ist die Achse: Der Pfeil steht in Verlängerung der Masslinie ⌀10. Der Bezug A ist eine Fläche: Das Dreieck sitzt direkt auf der Unterseite. Kein ⌀ im Rahmen: Die Bezugsebene richtet nur eine Richtung aus, die Zone liegt zwischen zwei Ebenen.',
  },
  {
    id: 'b19', karte: 'reihenfolge', stufe: 3, kombi: true, title: 'Ausfüllen und setzen: Position zu A und B', hoehe: 84, teil: bohrPlatte, rahmen: [52, 4],
    text: 'Eine Platte mit Bohrung (Schnitt). Die Achse der Bohrung ⌀10 muss in einem Zylinder ⌀0,1 mm um ihre theoretisch genaue Lage liegen (TED 50). Das Teil liegt zuerst mit der Unterseite A auf, dann an der linken Seite B.',
    zeile: [z('position', '0,1', ['A', 'B'], { zone: '⌀' })], markiere: (d) => d.markiere(80, 36, 80, 66, true),
    pfeilOrte: [['wand', 70, 51, 'right', 'Das ist die Wand der Bohrung, eine Fläche. Für die Achse gehört der Pfeil in Verlängerung der Masslinie.'], ['mass', 90, 28, 'right'], ['oben', 112, 38, 'up', 'Das ist die Oberseite der Platte.']],
    bezugOrte: [['oben', 118, 38, 'up', 'Das ist die Oberseite. Die Auflage A ist die Unterseite.'], ['unten', 112, 64, 'down'], ['rechts', 130, 51, 'right', 'Das ist die rechte Seitenfläche. B ist die linke Seite, von dort geht das TED-Mass 50 aus.']],
    pfeil: 'mass', bezug: 'unten',
    bezug2: { name: 'B', richtig: 'links', orte: [['links', 30, 51, 'left'], ['rechts', 130, 51, 'right', 'Das ist die rechte Seite. Das TED-Mass 50 geht von der linken Seite aus.'], ['bohrung', 90, 58, 'right', 'Das ist die Wand der Bohrung. Sie ist das tolerierte Element, kein Bezug.']] },
    warum: 'Position einer Achse: ⌀ vor den Wert. Bezüge in der Reihenfolge der Auflage: A (Unterseite, primär), dann B (linke Seite, sekundär). Pfeil in Verlängerung der Masslinie ⌀10, Dreiecke A und B direkt auf die Flächen.',
  },
];

// ======================= Karte 2: Einzelbezug, gemeinsamer Bezug, Bezugssystem =======================

const ARTEN = ['gemeinsamer Bezug', 'Bezugssystem', 'Einzelbezug'];
const MIT = ['einen gemeinsamen Bezug', 'ein Bezugssystem', 'einen Einzelbezug'];
const b5 = task<{ reihe: number[]; o: number[] }>({
  id: 'b5', karte: 'arten', stufe: 1, familie: 'bild', title: 'Drei Arten von Bezügen erkennen', src: SRC,
  gen: () => ({ reihe: mische(3), o: mische(5) }),
  draw: (p) => B.dreiRahmen(p.reihe),
  text: () => 'Drei Toleranzindikatoren aus verschiedenen Zeichnungen. Schau nur auf die Bezugsfelder rechts.',
  asks: (p) => {
    const opts = ['Rahmen 1', 'Rahmen 2', 'Rahmen 3'];
    const grund = [
      'Dort stehen zwei Buchstaben mit Bindestrich in einem Feld: A-B. Das ist ein gemeinsamer Bezug.',
      'Dort stehen drei Buchstaben in drei Feldern: A | B | C. Das ist ein Bezugssystem.',
      'Dort steht nur ein Buchstabe. Das ist ein Einzelbezug.',
    ];
    const frage = (art: number): ChoiceAsk => {
      const a = p.reihe.indexOf(art);
      return {
        kind: 'choice', k: `Welcher Rahmen hat ${MIT[art]}?`, opts, a,
        why: p.reihe.map((r, i) => (i === a ? undefined : `Nein. ${grund[r]}`)),
      };
    };
    return [
      frage(0), frage(1), frage(2),
      wahl('Was bedeutet A-B in einem Feld?', p.o, 'Zwei Elemente bilden zusammen einen Bezug', [
        ['A ist primär und B ist sekundär', 'Nein. Primär und sekundär stehen in getrennten Feldern: A | B.'],
        ['Man darf A oder B als Bezug wählen', 'Nein. Beide gelten zusammen, zum Beispiel zwei Lagersitze als eine Achse.'],
        ['Gemeint ist der Abstand von A bis B', 'Nein. Ein Bezug ist ein ideales Element (Achse, Ebene), kein Abstand.'],
      ]),
    ];
  },
  tipps: () => [
    'Zähle die Bezugsfelder rechts vom Toleranzwert.',
    'Ein Feld mit einem Buchstaben = Einzelbezug. Ein Feld mit Bindestrich = gemeinsamer Bezug. Mehrere Felder = Bezugssystem.',
    'A-B: Zwei Elemente (z. B. zwei Lagersitze) bilden zusammen eine Achse.',
  ],
  loesung: (p) => [
    ...[0, 1, 2].map((art) => `Rahmen ${p.reihe.indexOf(art) + 1}: ${ARTEN[art]}.`),
    '<b>Einzelbezug</b> A: ein Bezugselement. <b>Gemeinsamer Bezug</b> A-B: zwei Elemente zusammen, gleichwertig, in einem Feld. <b>Bezugssystem</b> A | B | C: mehrere Bezüge in fester Reihenfolge, je ein Feld.',
  ],
});

const welle = (d: Zeichnung) => {
  d.welle([[26, 36], [50, 36], [50, 28], [98, 28], [98, 36], [122, 36], [122, 52], [98, 52], [98, 60], [50, 60], [50, 52], [26, 52]]);
  d.mitte(20, 44, 128, 44);
  d.mass(34, 36, 34, 52, '⌀20');
  d.mass(114, 36, 114, 52, '⌀20');
  d.mass(74, 28, 74, 60, '⌀32');
  d.bezug(34, 52, 'A', 'down', 8);
  d.bezug(114, 52, 'B', 'down', 8);
};

const RAHMEN: RahmenDef[] = [
  {
    id: 'b6', karte: 'arten', stufe: 2, familie: 'bild', title: 'Welle: koaxial zu A-B', src: SRC,
    text: 'Die Achse des Mittelteils ⌀32 muss in einem Zylinder ⌀0,03 mm liegen. Die Achse dieses Zylinders ist die gemeinsame Achse der beiden Lagersitze A und B.',
    element: 'Achse des Mittelteils', soll: [z('koaxialitaet', '0,03', ['A-B'], { zone: '⌀' })], hoehe: 80,
    hilfe: { bezug: 'Beide Lagersitze zusammen bilden eine Achse. Schreibe A-B in das Feld «Primär».' },
    warum: 'Koaxialität ist eine Ortstoleranz für Achsen: ⌀ vor dem Wert. Die Welle liegt in beiden Lagern gleichzeitig. Darum bilden A und B zusammen einen gemeinsamen Bezug A-B, in einem Feld mit Bindestrich.',
    bild(d, l) {
      welle(d);
      d.markiere(50, 44, 98, 44, true);
      if (l) d.rahmen(80, 6, this.soll, [[[74, 0], [74, 28]]]);
    },
  },
  {
    id: 'b7', karte: 'arten', stufe: 2, familie: 'bild', title: 'Bezugssystem nicht alphabetisch', src: SRC,
    text: 'Die Achse der Bohrung ⌀12 muss in einem Zylinder ⌀0,1 mm um ihre theoretisch genaue Lage liegen (TED 50 und 26). Beim Prüfen liegt das Teil zuerst mit der Unterseite B auf (3 Punkte). Dann wird es an die lange Kante A geschoben (2 Punkte), zuletzt an die kurze Kante C (1 Punkt).',
    element: 'Achse der Bohrung', soll: [z('position', '0,1', ['B', 'A', 'C'], { zone: '⌀' })], hoehe: 92,
    hilfe: { bezug: 'Die Bezüge stehen in der Reihenfolge der Auflage: zuerst 3 Punkte, dann 2, dann 1. Nicht nach dem Alphabet.' },
    warum: 'Position einer Achse: ⌀ vor den Wert. Die Reihenfolge der Bezugsfelder ist die Reihenfolge beim Ausrichten: B (Unterseite, primär) | A (lange Kante, sekundär) | C (kurze Kante, tertiär). Das Alphabet spielt keine Rolle.',
    bild(d, l) {
      B.platteZeichnen(d, 'A', 'C', 'B');
      if (l) d.rahmen(96, 27, this.soll);
    },
  },
  {
    id: 'b10', karte: 'reihenfolge', stufe: 2, familie: 'fehler', title: 'Fehler finden: Bezugssystem', src: SRC,
    text: 'Ein Kollege hat den Rahmen so ausgefüllt (rot). Gemeint ist: Die Achse der Bohrung muss in einem Zylinder ⌀0,1 mm um ihre genaue Lage liegen. Zuerst liegt das Teil auf der Unterseite A, dann an der langen Kante B, zuletzt an der kurzen Kante C.',
    element: 'Achse der Bohrung',
    start: [z('position', '0,1', ['B', 'A', 'C'])],
    soll: [z('position', '0,1', ['A', 'B', 'C'], { zone: '⌀' })], hoehe: 92,
    warum: 'Zwei Fehler: Toleriert ist eine Achse, die Zone ist ein Zylinder, also ⌀ vor den Wert. Und die Reihenfolge stimmt nicht: Primär ist die Auflage A (3 Punkte), dann B (2 Punkte), dann C (1 Punkt).',
    bild(d, l) {
      B.platteZeichnen(d, 'B', 'C', 'A');
      d.rahmen(96, 27, l ? this.soll : this.start!, [], l ? C.INK : '#c4242a');
    },
  },
];

// ======================= Karte 3: Primär, sekundär, tertiär =======================

const b8 = task<Record<string, never>>({
  id: 'b8', karte: 'reihenfolge', stufe: 1, familie: 'schaetzen', title: 'Kopfrechnen: 3-2-1', src: SRC,
  gen: leer,
  draw: () => B.aufnahme321({ zahlen: true }),
  text: () => 'Ein Quader liegt frei im Raum. Er hat 6 Freiheitsgrade: 3 Verschiebungen und 3 Drehungen. Er wird nach dem Bezugssystem A | B | C ausgerichtet: zuerst auf A, dann an B, zuletzt an C (grüne Punkte = Berührpunkte). Wie viele Freiheitsgrade sperrt jeder Bezug? Rechne im Kopf.',
  asks: () => [
    { k: 'a) primärer Bezug A', unit: 'Freiheitsgrade', v: 3 },
    { k: 'b) sekundärer Bezug B', unit: 'Freiheitsgrade', v: 2 },
    { k: 'c) tertiärer Bezug C', unit: 'Freiheitsgrade', v: 1 },
  ],
  fehler: () => [
    { ask: 0, v: 1, msg: 'Die Ebene A sperrt mehr als eine Bewegung: Der Quader kann nicht mehr nach unten (1 Verschiebung) und nicht mehr kippen, weder nach vorn noch zur Seite (2 Drehungen).' },
    { ask: 1, v: 3, msg: 'Kippen kann der Quader schon nicht mehr, A verhindert das. B sperrt nur noch: Verschieben nach hinten und Drehen um die senkrechte Achse.' },
    { ask: 2, v: 2, msg: 'Nach A und B bleibt nur noch das Verschieben nach links. C sperrt genau diese eine Bewegung.' },
  ],
  tipps: () => [
    'Zähle die Berührpunkte: So viele Freiheitsgrade sperrt der Bezug.',
    'A hat 3 Punkte, B hat 2 Punkte, C hat 1 Punkt. 3 + 2 + 1 = 6.',
    'A: nicht mehr nach unten, nicht mehr kippen (2×) = 3. B: nicht mehr nach hinten, nicht mehr drehen um die Senkrechte = 2. C: nicht mehr nach links = 1.',
  ],
  loesung: () => [
    'Primär A (Ebene, 3 Punkte): sperrt 3 Freiheitsgrade, 1 Verschiebung und 2 Drehungen.',
    'Sekundär B (Ebene, 2 Punkte): sperrt 2, 1 Verschiebung und 1 Drehung.',
    'Tertiär C (Ebene, 1 Punkt): sperrt die letzte Verschiebung.',
    '3 + 2 + 1 = 6: Das Teil ist ganz festgelegt. Man nennt das Ausrichten nach 3-2-1.',
  ],
});

const POSITION_ABC = [z('position', '0,1', ['A', 'B', 'C'], { zone: '⌀' })];
const b9 = task<O3>({
  id: 'b9', karte: 'reihenfolge', stufe: 2, familie: 'waswaere', title: 'Was wäre, wenn die Reihenfolge ändert?', src: SRC,
  gen: o3,
  draw: () => B.nurRahmen(POSITION_ABC, 'Rahmen auf der Zeichnung'),
  text: () => 'Auf der Zeichnung steht dieser Rahmen. Ein Kollege legt das Teil beim Prüfen zuerst an B, dann auf A, dann an C. Er sagt: «Die Reihenfolge ist doch egal.»',
  asks: (p) => [
    wahl('Was passiert?', p.o[0], 'Das Teil liegt anders, das Ergebnis kann ändern', [
      ['Nichts, die Reihenfolge ist immer egal', 'Nein. Der primäre Bezug sperrt am meisten (3 Freiheitsgrade). Wer zuerst an B anlegt, richtet das Teil anders aus.'],
      ['Nur der Toleranzwert wird halb so gross', 'Nein. Der Wert bleibt 0,1. Es ändert die Ausrichtung des Teils und damit die Messung.'],
      ['Die Bohrung wird dabei zum Bezug', 'Nein. Die Bohrung bleibt das tolerierte Element. Nur die Reihenfolge der Bezüge ist falsch.'],
    ]),
    wahl('Woran erkennt man im Rahmen den primären Bezug?', p.o[1], 'Er steht im ersten Bezugsfeld', [
      ['Er hat den ersten Buchstaben im Alphabet', 'Nein. Die Buchstaben sind frei gewählt. Es zählt das Feld, nicht das Alphabet.'],
      ['Er hat ein ausgefülltes Bezugsdreieck', 'Nein. Leeres und ausgefülltes Dreieck bedeuten dasselbe.'],
      ['Er steht im letzten Bezugsfeld', 'Nein. Das letzte Feld ist der tertiäre Bezug.'],
    ]),
    wahl('Warum sperrt der primäre Bezug am meisten?', p.o[2], 'Das Teil liegt zuerst ganz frei darauf', [
      ['Er ist immer die grösste Fläche', 'Nicht ganz. Meist ist er gross, aber der Grund ist die Reihenfolge: Er wird zuerst angelegt.'],
      ['Er ist immer genauer gefertigt', 'Nein. Die Genauigkeit steht nicht im Bezugsfeld.'],
      ['Er hat die kleinste Toleranz', 'Nein. Bezüge haben im Rahmen keine eigene Toleranz.'],
    ]),
  ],
  tipps: () => [
    'Erstes Feld = primär, zweites = sekundär, drittes = tertiär.',
    'Der primäre Bezug wird zuerst angelegt, wenn das Teil noch alle 6 Freiheitsgrade hat.',
    'Andere Reihenfolge → andere Lage des Teils → andere Messwerte.',
  ],
  loesung: () => [
    'Die Reihenfolge der Bezugsfelder ist eine Vorschrift. Primär (A) sperrt 3, sekundär (B) 2, tertiär (C) 1 Freiheitsgrad.',
    'Legt man zuerst an B an, liegt das Teil anders. Bei schiefen Flächen ändert sich die Messung. Das Teil kann so zu Unrecht gut oder schlecht sein.',
  ],
});

const PERMS = ['A | B | C', 'A | C | B', 'B | A | C', 'B | C | A', 'C | A | B', 'C | B | A'];
const b11 = task<{ n: [string, string, string]; falsch: string[]; o: number[]; o2: number[] }>({
  id: 'b11', karte: 'reihenfolge', stufe: 3, familie: 'umgekehrt', title: 'Umgekehrt: Rahmen aus dem Bild', src: SRC,
  gen: () => {
    const m = mische(3), L = ['A', 'B', 'C'];
    const n = [L[m[0]], L[m[1]], L[m[2]]] as [string, string, string];
    const richtig = n.join(' | ');
    const falsch = mische(6).map((i) => PERMS[i]).filter((x) => x !== richtig).slice(0, 3);
    return { n, falsch, o: mische(4), o2: mische(3) };
  },
  draw: (p) => B.aufnahme321({ namen: p.n }),
  text: () => 'Das Bild zeigt, wie das Teil beim Prüfen ausgerichtet wird. Die Buchstaben sind hier gemischt. Welche Bezugsfelder gehören in den Rahmen?',
  asks: (p) => [
    wahl('Bezugsfelder im Rahmen (Primär | Sekundär | Tertiär)', p.o, p.n.join(' | '), p.falsch.map((f) => [f, `Nein. Zuerst kommt die Auflage ${p.n[0]} (3 Punkte), dann der Anschlag hinten ${p.n[1]} (2 Punkte), dann links ${p.n[2]} (1 Punkt).`] as Opt)),
    {
      kind: 'choice', k: 'Welcher Bezug sperrt nur noch eine Verschiebung?', opts: ['A', 'B', 'C'], a: ['A', 'B', 'C'].indexOf(p.n[2]),
      why: ['A', 'B', 'C'].map((b) => (b === p.n[2] ? undefined : b === p.n[0] ? `Nein. ${b} ist die Auflage und sperrt 3 Freiheitsgrade.` : `Nein. ${b} ist der Anschlag hinten und sperrt 2 Freiheitsgrade.`)),
    },
  ],
  tipps: () => [
    'Die Reihenfolge im Rahmen ist die Reihenfolge beim Ausrichten.',
    'Zähle die grünen Punkte je Ebene: 3 = primär, 2 = sekundär, 1 = tertiär.',
    'Auflage (3 Punkte) | Anschlag hinten (2 Punkte) | Anschlag links (1 Punkt).',
  ],
  loesung: (p) => [
    `Auflage ${p.n[0]} hat 3 Punkte: primär. Anschlag hinten ${p.n[1]} hat 2 Punkte: sekundär. Anschlag links ${p.n[2]} hat 1 Punkt: tertiär.`,
    `Im Rahmen: <b>${p.n.join(' | ')}</b>. Der tertiäre Bezug ${p.n[2]} sperrt nur noch das Verschieben nach links.`,
  ],
});

// Eigene Varianten: Zufallsbuchstaben und Zufallswert
const WERTE = ['0,05', '0,08', '0,1', '0,15', '0,2', '0,25'];
const b20 = task<{ u: string; lang: string; kurz: string; w: string }>({
  id: 'b20', karte: 'reihenfolge', stufe: 2, familie: 'kette', title: 'Baukasten: Bezugssystem ausfüllen', src: SRC,
  gen: () => {
    const L = ['A', 'B', 'C', 'D', 'E', 'F'];
    const m = mische(6);
    return { u: L[m[0]], lang: L[m[1]], kurz: L[m[2]], w: pick(WERTE) };
  },
  draw: (p) => B.platteDraufsicht(p.lang, p.kurz, p.u),
  text: (p) => `Die Achse der Bohrung ⌀12 muss in einem Zylinder ⌀${p.w} mm um ihre theoretisch genaue Lage liegen. Beim Prüfen liegt die Unterseite ${p.u} zuerst auf. Dann wird das Teil an die lange Kante ${p.lang} geschoben, zuletzt an die kurze Kante ${p.kurz}.<br><span style="color:${C.V}">Orange</span> = Achse der Bohrung.`,
  asks: (p) => [{
    kind: 'rahmen', k: 'Fülle den Toleranzindikator aus',
    soll: [z('position', p.w, [p.u, p.lang, p.kurz], { zone: '⌀' })],
    hilfe: { bezug: 'Die Bezüge stehen in der Reihenfolge beim Prüfen: zuerst die Auflage, dann die lange Kante, dann die kurze.' },
  }],
  tipps: (p) => [
    'Position einer Achse: Die Zone ist ein Zylinder, also ⌀ vor den Wert.',
    'Primär = erste Auflage (3 Punkte), sekundär = lange Kante (2 Punkte), tertiär = kurze Kante (1 Punkt).',
    `Rahmen: Position | ⌀${p.w} | ${p.u} | ${p.lang} | ${p.kurz}.`,
  ],
  loesung: (p) => [
    `Rahmen: <b>${zeileText(z('position', p.w, [p.u, p.lang, p.kurz], { zone: '⌀' }))}</b>.`,
    'Die Buchstaben sind zufällig. Es zählt nur die Reihenfolge beim Ausrichten.',
  ],
  loesungsbild: (p) => B.platteDraufsicht(p.lang, p.kurz, p.u, [z('position', p.w, [p.u, p.lang, p.kurz], { zone: '⌀' })]),
});

// ======================= Karte 4: Freiheitsgrade und Situationselemente =======================

interface Fall { text: string; gesperrt: B.FG[] }
const FAELLE: Fall[] = [
  { text: 'Das Teil liegt nur mit seiner ebenen Unterseite auf. Bezug A ist eine Ebene (Normale in z).', gesperrt: ['tz', 'rx', 'ry'] },
  { text: 'Eine Welle liegt in einem langen Prisma. Bezug A ist ihre Achse (in x-Richtung).', gesperrt: ['ty', 'tz', 'ry', 'rz'] },
  { text: 'Eine Kugel liegt in einer kegeligen Aufnahme. Bezug A ist der Mittelpunkt der Kugel.', gesperrt: ['tx', 'ty', 'tz'] },
  { text: 'Bezugssystem A | B: A ist die Unterseite (Ebene, Normale in z), B ist eine Seitenfläche senkrecht dazu (Normale in x).', gesperrt: ['tz', 'rx', 'ry', 'tx', 'rz'] },
  { text: 'Bezugssystem A | B: A ist die Unterseite (Ebene, Normale in z), B ist die Achse einer senkrechten Bohrung (in z-Richtung).', gesperrt: ['tz', 'rx', 'ry', 'tx', 'ty'] },
  { text: 'Bezugssystem A | B: A ist die Achse einer Welle (in x-Richtung), B ist die Stirnfläche am Bund (Normale in x).', gesperrt: ['ty', 'tz', 'ry', 'rz', 'tx'] },
  { text: 'Gemeinsamer Bezug A-B: die gemeinsame Achse von zwei Lagersitzen einer Welle (in x-Richtung).', gesperrt: ['ty', 'tz', 'ry', 'rz'] },
];
const ALLE_FG: B.FG[] = ['tx', 'ty', 'tz', 'rx', 'ry', 'rz'];
const b12 = task<{ f: number; o: number[]; andere: B.FG[] }>({
  id: 'b12', karte: 'freiheit', stufe: 2, familie: 'rechnen', title: 'Freiheitsgrade zählen', src: 'nach Swissmem ISO-GPS-Guide S. 70 und 152',
  gen: () => {
    const f = Math.floor(Math.random() * FAELLE.length);
    const g = FAELLE[f].gesperrt;
    return { f, o: mische(4), andere: mische(g.length).slice(0, 3).map((i) => g[i]) };
  },
  draw: () => B.freiheitsgrade([], 'Freiheitsgrade x, y, z'),
  text: (p) => `${FAELLE[p.f].text}<br>Ein freies Teil hat 6 Freiheitsgrade (Bild). Wie viele bleiben nach dem Ausrichten frei?`,
  asks: (p) => {
    const g = FAELLE[p.f].gesperrt;
    const frei = ALLE_FG.filter((x) => !g.includes(x));
    const a: Ask[] = [{ k: 'a) freie Freiheitsgrade', unit: 'Freiheitsgrade', v: 6 - g.length }];
    if (frei.length === 1) {
      a.push(wahl('b) Welche Bewegung bleibt frei?', p.o, B.FG_NAME[frei[0]], p.andere.map((x) => [B.FG_NAME[x], `Nein. ${B.FG_NAME[x]} ist gesperrt.`] as Opt)));
    }
    return a;
  },
  fehler: (p) => {
    const n = FAELLE[p.f].gesperrt.length;
    const f: Fehler[] = [];
    if (n !== 6 - n) f.push({ ask: 0, v: n, msg: 'Das ist die Zahl der gesperrten Freiheitsgrade. Gefragt sind die freien: 6 − gesperrt.' });
    return f;
  },
  tipps: () => [
    'Ebene: sperrt 1 Verschiebung und 2 Drehungen (3). Achse: sperrt 2 Verschiebungen und 2 Drehungen (4). Punkt (Kugelmitte): sperrt 3 Verschiebungen.',
    'Beim Bezugssystem sperrt der zweite Bezug nur, was noch frei ist. Frage dich: Was kann das Teil nach dem ersten Bezug noch tun?',
    'Frei = 6 − gesperrt.',
  ],
  loesung: (p) => {
    const g = FAELLE[p.f].gesperrt;
    const frei = ALLE_FG.filter((x) => !g.includes(x));
    return [
      `Gesperrt: ${g.map((x) => B.FG_NAME[x]).join(', ')} (${g.length}).`,
      `Frei: 6 − ${g.length} = <b>${frei.length}</b>: ${frei.map((x) => B.FG_NAME[x]).join(', ')}.`,
      frei.length === 1 && frei[0].startsWith('r') ? 'Eine freie Drehung um die eigene Achse stört bei runden Teilen nicht. Sonst braucht es noch einen Bezug.' : 'Wer alle 6 sperren will, braucht weitere Bezüge (Bezugssystem).',
    ];
  },
  loesungsbild: (p) => B.freiheitsgrade(FAELLE[p.f].gesperrt, 'Gesperrte Freiheitsgrade'),
});

const SITU: Opt[] = [
  ['Ein Punkt', 'Nein. Ein Punkt bleibt bei einer Kugel übrig: Sie darf sich in alle Richtungen drehen.'],
  ['Eine Gerade', 'Nein. Eine Gerade (Achse) bleibt bei einem Zylinder übrig.'],
  ['Eine Ebene', 'Nein. Eine Ebene bleibt bei einer ebenen Fläche übrig.'],
  ['Gerade und Punkt', 'Nein. Gerade und Punkt braucht es bei einer rotationssymmetrischen Fläche wie einem Kegel.'],
];
const b13 = task<O3>({
  id: 'b13', karte: 'freiheit', stufe: 2, familie: 'begruenden', title: 'Situationselemente', src: 'nach Swissmem ISO-GPS-Guide S. 70 und 152',
  gen: o3,
  text: () => 'Ein Bezug wird durch sein Situationselement beschrieben: das ideale Element, von dem aus Richtung und Ort gemessen werden. Welches Situationselement hat der Bezug?',
  asks: (p) => [
    ausListe('Bezug ist eine Bohrung (Zylinder)', p.o[0], SITU, 1),
    ausListe('Bezug ist eine Kugel', p.o[1], SITU, 0),
    ausListe('Bezug ist ein Kegel (Zentrierspitze)', p.o[2], SITU, 3),
  ],
  tipps: () => [
    'Frage dich: Welche Bewegung darf die Fläche machen, ohne sich zu verändern? Was übrig bleibt, ist das Situationselement.',
    'Ein Zylinder darf sich drehen und entlang der Achse schieben: Es bleibt die Achse (Gerade). Eine Kugel darf sich in alle Richtungen drehen: Es bleibt der Mittelpunkt.',
    'Ein Kegel darf sich nur um seine Achse drehen. Seine Achse (Gerade) und die Spitze (Punkt) bleiben.',
  ],
  loesung: () => [
    'Zylinder → Gerade (Achse). Kugel → Punkt (Mittelpunkt). Kegel → Gerade und Punkt. Ebene → Ebene.',
    'Bei einem Bezugssystem aus drei rechtwinkligen Ebenen: Ebene (primär), Gerade (Schnitt primär/sekundär), Punkt (Schnitt aller drei).',
  ],
});

const b14 = task<O3>({
  id: 'b14', karte: 'freiheit', stufe: 3, familie: 'bild', title: 'Modifikator: nur Richtung', src: 'nach Swissmem ISO-GPS-Guide S. 66',
  gen: o3,
  draw: () => B.nurRichtung(),
  text: () => 'Ein Winkel mit einer Bohrung im stehenden Schenkel (Schnitt). Im Rahmen steht hinter dem Bezug B das Zeichen ><. Der zweite Bezug ist A (Unterseite).',
  asks: (p) => [
    wahl('Was bewirkt >< hinter B?', p.o[0], 'B richtet nur die Richtung aus, nicht den Ort', [
      ['B richtet nur den Ort aus, nicht die Richtung', 'Umgekehrt: >< sperrt nur die Drehungen. Den Ort legt B nicht fest.'],
      ['B gilt mit Maximum-Material-Bedingung', 'Nein. Dafür steht (M), nicht ><.'],
      ['B darf man beim Prüfen auch weglassen', 'Nein. B bleibt primär, aber nur für die Richtung.'],
    ]),
    wahl('Wer legt dann den Ort der Achse fest (TED 23)?', p.o[1], 'Der sekundäre Bezug A', [
      ['Der primäre Bezug B', 'Nein. Wegen >< richtet B nur die Richtung aus.'],
      ['Das Mass ⌀20 der Bohrung', 'Nein. Das Grössenmass sagt nichts über die Lage der Achse.'],
      ['Niemand, der Ort ist frei', 'Nein. Das TED-Mass 23 geht von der Unterseite A aus.'],
    ]),
  ],
  tipps: () => [
    '>< heisst: Der Bezug sperrt nur Drehungen (Richtung), keine Verschiebungen (Ort).',
    'Schau, von welcher Fläche das TED-Mass 23 ausgeht.',
    'B (>< ): Achse senkrecht zu B. A: Höhe 23 über A.',
  ],
  loesung: () => [
    'Der Modifikator >< hinter einem Bezug: Der Bezug blockiert nur die rotatorischen Freiheitsgrade, also die Richtung.',
    'Die Achse muss senkrecht zur Fläche B stehen. Die Höhe 23 regelt der sekundäre Bezug A.',
  ],
});

// ======================= Karte 5: Bezugsstellen =======================

const STELLEN: Opt[] = [
  ['Punktförmige Bezugsstelle', 'Nein. Ein Punkt ist ein einzelnes Kreuz.'],
  ['Linienförmige Bezugsstelle', 'Nein. Eine offene Linie ist eine dünne Linie mit einem Kreuz an jedem Ende.'],
  ['Flächenförmige Bezugsstelle', 'Nein. Eine Fläche ist schraffiert und hat eine Grösse.'],
  ['Bewegliche Bezugsstelle', 'Nein. Eine bewegliche Bezugsstelle erkennt man am Modifikator mit der Bewegungsrichtung am Kreis.'],
];
const b15 = task<O3>({
  id: 'b15', karte: 'stellen', stufe: 1, familie: 'bild', title: 'Bezugsstellen erkennen', src: 'nach Swissmem ISO-GPS-Guide S. 67–68',
  gen: o3,
  draw: () => B.bezugsstellen({ nummern: true }),
  text: () => 'Ein Gussteil von unten gesehen. Auf der rohen Unterseite sind drei Bezugsstellen eingezeichnet. Welche Art ist es?',
  asks: (p) => [ausListe('Nummer 1', p.o[0], STELLEN, 0), ausListe('Nummer 2', p.o[1], STELLEN, 1), ausListe('Nummer 3', p.o[2], STELLEN, 2)],
  tipps: () => [
    'Bezugsstellen sind kleine Stellen auf einer Fläche, an denen das Teil aufliegt.',
    'Kreuz = Punkt. Linie mit zwei Kreuzen = Linie. Schraffiertes Feld = Fläche.',
    '1 = Punkt, 2 = Linie, 3 = Fläche.',
  ],
  loesung: () => [
    'Punktförmig: ein Kreuz in breiter Volllinie. Linienförmig (offen): dünne Linie mit zwei Kreuzen an den Enden. Flächenförmig: schraffiertes Feld.',
    'Die Lage der Bezugsstellen steht mit TED-Massen (im Kästchen) in der Zeichnung.',
  ],
  loesungsbild: () => B.bezugsstellen({ nummern: true, rahmen: true }),
});

const b16 = task<O3>({
  id: 'b16', karte: 'stellen', stufe: 2, familie: 'bild', title: 'Bezugsstellenrahmen lesen', src: 'nach Swissmem ISO-GPS-Guide S. 67–68',
  gen: o3,
  draw: () => B.bezugsstellen({ rahmen: true }),
  text: () => 'Zu jeder Bezugsstelle gehört ein Kreis, der Bezugsstellenrahmen. Er ist waagrecht geteilt.',
  asks: (p) => [
    wahl('Was bedeutet A1 in der unteren Hälfte?', p.o[0], 'Bezug A, Bezugsstelle Nummer 1', [
      ['Bezug A, Fläche von 1 mm Grösse', 'Nein. Die Grösse steht oben, unten stehen Buchstabe und Nummer.'],
      ['Bezug A, Toleranz von 1 mm', 'Nein. Bezugsstellen haben keine Toleranz. Ihre Lage ist theoretisch genau.'],
      ['Bezug A, gilt nur auf Seite 1', 'Nein. A1 ist die erste Stelle, an der das Teil für den Bezug A aufliegt.'],
    ]),
    wahl('Was bedeutet 12×12 in der oberen Hälfte bei A3?', p.o[1], 'Die Grösse der Bezugsfläche', [
      ['Die Lage der Bezugsfläche', 'Nein. Die Lage steht mit TED-Massen in der Zeichnung, nicht im Kreis.'],
      ['Die Toleranz der Bezugsfläche', 'Nein. Im Kreis steht keine Toleranz.'],
      ['Die Anzahl der Messpunkte', 'Nein. 12×12 ist ein Mass in mm: ein Quadrat 12 mm × 12 mm.'],
    ]),
    wahl('Warum ist die obere Hälfte bei A1 und A2 leer?', p.o[2], 'Punkt und Linie haben keine Fläche', [
      ['Die Grösse darf frei gewählt werden', 'Nein. Ein Punkt und eine Linie haben einfach keine Flächengrösse.'],
      ['Ihre Lage ist nicht festgelegt', 'Nein. Die Lage steht mit TED-Massen in der Zeichnung.'],
      ['Der Zeichner hat etwas vergessen', 'Nein. Leer ist hier richtig.'],
    ]),
  ],
  tipps: () => [
    'Oben im Kreis: wie gross die Bezugsstelle ist. Unten: zu welchem Bezug sie gehört und welche Nummer sie hat.',
    'Ein Punkt und eine Linie haben keine Fläche, also bleibt oben leer.',
    'A1 = Bezug A, Stelle 1. 12×12 = Fläche 12 mm × 12 mm.',
  ],
  loesung: () => [
    'Bezugsstellenrahmen: Kreis, waagrecht geteilt. Unten Bezugsbuchstabe und Nummer (A1). Oben die Grösse der Fläche (z. B. 12×12 oder ⌀6), bei Punkt und Linie leer.',
    'Die Lage der Bezugsstellen wird mit TED-Massen angegeben.',
  ],
});

const b17 = task<{ o: number[][] }>({
  id: 'b17', karte: 'stellen', stufe: 2, familie: 'begruenden', title: 'Warum Bezugsstellen?', src: 'nach Swissmem ISO-GPS-Guide S. 67–69',
  gen: () => ({ o: [mische(5), mische(5)] }),
  draw: () => B.stellenRahmenSeite(),
  text: () => 'Die Unterseite eines Gussteils ist roh und uneben. Neben dem Bezugsrahmen A steht «A1, 2, 3». An der Unterseite sind drei Kreuze gezeichnet.',
  asks: (p) => [
    wahl('Was bedeutet «A1, 2, 3»?', p.o[0], 'A entsteht aus den Bezugsstellen A1, A2, A3', [
      ['A gilt nur auf den Ansichten 1, 2 und 3', 'Nein. Die Zahlen sind die Nummern der Bezugsstellen.'],
      ['A wird dreimal gemessen, dann gemittelt', 'Nein. Die drei Stellen legen zusammen eine Ebene fest.'],
      ['A hat drei Toleranzen 1, 2 und 3 mm', 'Nein. Ein Bezug hat keine Toleranz.'],
    ]),
    wahl('Warum nimmt man hier Bezugsstellen statt der ganzen Fläche?', p.o[1], 'Die raue Fläche liegt nicht stabil auf', [
      ['Die ganze Fläche ist zu teuer zu prüfen', 'Nicht der Hauptgrund. Entscheidend ist eine eindeutige Auflage, die jeder gleich wiederholt.'],
      ['Bezugsstellen sind genauer gefertigt', 'Nein. Die Stellen liegen auf der rohen Fläche. Sie werden nicht extra bearbeitet.'],
      ['So braucht es im Rahmen keinen Bezug', 'Nein. Im Toleranzindikator steht weiterhin A.'],
    ]),
    { k: 'Wie viele punktförmige Stellen braucht eine Bezugsebene mindestens?', unit: 'Punkte', v: 3 },
  ],
  fehler: () => [
    { ask: 2, v: 4, msg: 'Drei Punkte legen eine Ebene eindeutig fest. Mit vier Punkten wackelt das Teil auf einer rohen Fläche, wie ein Tisch mit vier Beinen.' },
    { ask: 2, v: 2, msg: 'Zwei Punkte legen nur eine Gerade fest. Um diese Gerade kann das Teil noch kippen.' },
  ],
  tipps: () => [
    'Ein Stuhl mit drei Beinen wackelt nie, einer mit vier Beinen oft.',
    'Eine rohe Fläche hat Beulen. Sie liegt jedes Mal ein wenig anders auf, wenn man die ganze Fläche nimmt.',
    'A1, 2, 3 = A wird aus drei Stellen gebildet. Drei Punkte = eine Ebene.',
  ],
  loesung: () => [
    '«A1, 2, 3» heisst: Der Bezug A wird aus den Bezugsstellen A1, A2 und A3 gebildet.',
    'Eine rohe Fläche würde wackeln. Drei feste Stellen ergeben eine eindeutige, wiederholbare Auflage.',
    'Drei Punkte legen eine Ebene fest: mindestens 3.',
  ],
});

const FEHLER_STELLEN: Opt[] = [
  ['Die Linie hat nur an einem Ende ein Kreuz', 'Nein. Hier hat die Linie an beiden Enden ein Kreuz.'],
  ['Die Lage hat eine Toleranz statt TED', 'Nein. Hier steht die Lage richtig im Kästchen (TED).'],
  ['Der Punkt ist als Kreis statt Kreuz gezeichnet', 'Nein. Der Punkt ist richtig ein Kreuz.'],
  ['Die Fläche hat keine Grösse im Kreis', 'Nein. Oben im Kreis steht 12×12.'],
];
const b18 = task<{ f: 'kreuz' | 'toleranz'; o: number[] }>({
  id: 'b18', karte: 'stellen', stufe: 3, familie: 'fehler', title: 'Fehler finden: Bezugsstellen', src: 'nach Swissmem ISO-GPS-Guide S. 67',
  gen: () => ({ f: pick(['kreuz', 'toleranz'] as const), o: mische(4) }),
  draw: (p) => B.bezugsstellen({ rahmen: true, fehler: p.f }),
  text: () => 'Ein Kollege hat die Bezugsstellen gezeichnet. Ein Fehler ist drin. Welcher?',
  asks: (p) => [ausListe('Was ist falsch?', p.o, FEHLER_STELLEN, p.f === 'kreuz' ? 0 : 1)],
  tipps: () => [
    'Prüfe jede Stelle: Punkt = ein Kreuz. Offene Linie = zwei Kreuze. Fläche = schraffiert, Grösse oben im Kreis.',
    'Prüfe das Mass zur Bezugsstelle: Es muss ein TED-Mass im Kästchen sein.',
    'Vergleiche mit der Lösung von «Bezugsstellen erkennen».',
  ],
  loesung: (p) => [
    p.f === 'kreuz'
      ? 'Eine offene linienförmige Bezugsstelle wird an <b>beiden</b> Enden mit einem Kreuz abgeschlossen.'
      : 'Die Lage einer Bezugsstelle ist theoretisch genau: <b>TED-Mass</b> im Kästchen, ohne Toleranz.',
  ],
  loesungsbild: () => B.bezugsstellen({ rahmen: true }),
});

export const AUFGABEN: Task[] = [
  b1, b2, b21, b22, b23, b24, ...SETZEN.slice(0, 2).map(setzenAufgabe),
  b5, ...RAHMEN.slice(0, 2).map(rahmenAufgabe),
  b8, b9, rahmenAufgabe(RAHMEN[2]), b11, setzenAufgabe(SETZEN[2]), b20,
  b12, b13, b14,
  b15, b16, b17, b18,
];

