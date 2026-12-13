// Probeklausur «Federn» im Stil der Klausuren Maschinentechnik. Der Lehrer baut die Tests aus Machine World
// (Elias 13.12.): darum Wissensfragen genau entlang MW 4.8 (S. 173–179) und Rechnen wie die Aufgaben 4.8.4 bis 4.8.7.
// Eigene Worte, eigene Werte. Punkte im Aufgabentitel, total 30 P.
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { buch, ord, RF, sauber, W } from '../hilfe';
import { FEDER, NACHBAR } from './aufgaben';
import * as B from './bilder';
import type { Art, Ersatz, Form, Laenge } from './bilder';

const SRC = 'Probeklausur Federn (Stil Klausur, nach Machine World 4.8)';
const ABC = 'ABCD';
type A3 = [string, boolean, string][];

/** Vier zufällige Aussagen, mindestens eine richtige und eine falsche. */
const vierAus = (a: A3) => {
  for (;;) {
    const idx = mischen([...a.keys()]).slice(0, 4);
    const w = idx.filter((i) => a[i][1]).length;
    if (w > 0 && w < 4) return idx;
  }
};
const rfListe = (a: A3, idx: number[]) => idx.map((i, n) => RF(`${'abcd'[n]}) ${a[i][0]}`, a[i][1], a[i][2]));
const rfLoesung = (a: A3, idx: number[]) => idx.map((i) => `${a[i][1] ? 'Richtig' : 'Falsch'}: ${a[i][0]} ${a[i][2]}`);

/** Anwendungsbeispiele aus dem Buch (MW S. 173): [Beispiel, Feder]. */
const ANWENDUNG: [string, Art][] = [
  ['Federung an einem Bahnwaggon', 'blatt'],
  ['Kraftgerät im Fitnessraum', 'dreh'],
  ['Federbein an einem Motorrad', 'druck'],
  ['Federwaage zum Wägen', 'zug'],
];

/** Art der Belastung (MW Aufgabe 4.8.1). */
const BEL = [
  'Zwei Zugkräfte ziehen die Enden nach aussen.',
  'Zwei Druckkräfte drücken die Enden zusammen.',
  'Ein Drehmoment und ein Gegenmoment verdrehen sie.',
  'Eine Kraft wirkt innen, die Gegenkraft am Rand.',
  'Zwei Kräfte spreizen sie beim Einbau auf.',
];
const BEL_BSP = ['So belastet man die Schraubenzugfeder.', 'So belastet man Druck-, Gummi- und Ringfeder.', 'So belastet man Drehstab-, Spiral- und Drehfeder.', 'So belastet man Blatt-, Teller- und Membranfeder.', 'So belastet man die Formfeder (Sicherungsscheibe).'];
const BEL_VON: Record<Art, number> = { zug: 0, druck: 1, gummi: 1, ring: 1, drehstab: 2, spiral: 2, dreh: 2, blatt: 3, teller: 3, membran: 3, form: 4 };

/** Verwendung (MW Aufgabe 4.8.2): Rolle, kurze Erklärung, zwei eigene Beispiele. */
const ROLLE: [string, string, string[]][] = [
  ['Arbeitsspeicher', 'Die Feder wird gespannt und gibt die Arbeit später ab.', ['Uhrwerk mit aufgezogener Spiralfeder', 'Spielzeugauto mit Aufziehwerk']],
  ['Stoss- und Schwingungsdämpfer', 'Die Feder fängt Stösse und Schwingungen auf.', ['Puffer am Ende einer Kranbahn', 'Gummilager unter einem Kompressor']],
  ['Rückführelement', 'Die Feder bringt ein Teil in die Ausgangslage zurück.', ['Feder am Gaspedal eines Autos', 'Feder in einem Drucktaster']],
  ['Kraftmesser', 'Der Federweg zeigt die Grösse der Kraft an.', ['Federwaage auf dem Wochenmarkt', 'Kraftmesser im Physikzimmer']],
];

const KENN: Record<'druck' | 'gummi' | 'saeule', [string, Form]> = {
  druck: ['zylindrische Schraubendruckfeder', 'linear'],
  gummi: ['Gummifeder', 'progressiv'],
  saeule: ['Tellerfedersäule', 'degressiv'],
};
const KENN_ARTEN = ['druck', 'gummi', 'saeule'] as const;
const FORMEN: Form[] = ['linear', 'progressiv', 'degressiv'];
const FORM_TXT: Record<Form, string> = {
  linear: 'Linear: Die Kraft wächst im gleichen Mass wie der Weg. Das ergibt eine Gerade.',
  progressiv: 'Progressiv: Die Kurve wird immer steiler. Die Feder wird mit dem Weg härter.',
  degressiv: 'Degressiv: Die Kurve wird immer flacher. Die Feder wird mit dem Weg weicher.',
};

const LNAME: Record<Laenge, [string, string]> = {
  L0: ['ungespannte Länge L_0', 'L_0: Die Feder ist unbelastet, es wirkt keine Kraft.'],
  L1: ['Länge L_1 bei der Kraft F_1', 'L_1: Die Feder ist erst wenig gespannt.'],
  Ln: ['kleinste zulässige Länge L_n', 'L_n: Zwischen den Windungen ist noch ein kleiner Spalt.'],
  Lc: ['Blockhöhe (Blocklänge) L_c', 'L_c: Alle Windungen liegen aufeinander.'],
};

/** Vorspannung, Federlänge, Tellerfedern (MW S. 178–179, Aufgaben 4.8.8 und 4.8.9). */
const VOR: A3 = [
  ['Eine vorgespannte Feder nimmt bei gleicher Federrate und gleichem Federweg mehr Arbeit auf.', true, 'Unter der Kennlinie liegt ein Trapez statt eines Dreiecks.'],
  ['Durch Vorspannen wird eine Feder härter.', false, 'Die Federrate bleibt gleich. Die Kennlinie wird nur nach oben verschoben.'],
  ['Vorspannen erhöht die Kraft, die man braucht, um die Feder überhaupt zu bewegen.', true, 'Erst über der Vorspannkraft gibt die Feder nach.'],
  ['Die Kennlinie einer vorgespannten Feder beginnt im Nullpunkt.', false, 'Bei s = 0 wirkt schon die Vorspannkraft. Die Linie beginnt über null.'],
  ['Bei gleichem Draht und Durchmesser ist eine lange Druckfeder weicher als eine kurze.', true, 'Mehr Windungen geben je ein Stück nach. Die Kennlinie ist flacher.'],
  ['Wechselsinnig geschichtete Tellerfedern vergrössern den Federweg bei gleicher Kraft.', true, 'Die Teller liegen gegeneinander, das ist eine Reihenschaltung: i Schichten geben den i-fachen Weg.'],
  ['Gleichsinnig geschichtete Tellerfedern vergrössern den Federweg bei gleicher Kraft.', false, 'Gleichsinnig (ineinander) gibt die n-fache Kraft bei gleichem Weg.'],
  ['Eine einzelne Tellerfeder hat eine leicht degressive Kennlinie.', true, 'Sie wird mit dem Weg etwas weicher. Im Buch zeichnet man sie vereinfacht als Gerade.'],
];

export const KLAUSUR: Task[] = sauber([
  // 1) Grundlagen und Anwendungsbeispiele (2 P), MW S. 173
  task({
    id: 'fdk1', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 1: Was macht eine Feder? (2 P)',
    gen: () => { const i = pick([0, 1, 2, 3]), a = ANWENDUNG[i][1]; return { i, t: mischen([a, ...NACHBAR[a]]), o: ord(4) }; },
    draw: (p) => B.tafel(p.t),
    text: (p) => `a) Was geschieht mit einer Feder, wenn man sie belastet und wieder entlastet? b) Das Buch zeigt Anwendungsbeispiele. Welche Feder aus dem Bild sitzt bei «${ANWENDUNG[p.i][0]}»?`,
    asks: (p): ChoiceAsk[] => {
      const a = ANWENDUNG[p.i][1];
      return [
        W('a) Bei Belastung', p.o[0], 'Sie verformt sich elastisch und speichert die Arbeit.', [
          ['Sie verformt sich plastisch und speichert die Arbeit.', 'Plastisch heisst bleibend. Eine Feder muss wieder ihre alte Form annehmen.'],
          ['Sie verformt sich elastisch und wandelt die Arbeit in Wärme.', 'Das macht ein Dämpfer. Die Feder gibt die Arbeit beim Entlasten zurück.'],
          ['Sie verformt sich plastisch und gibt die Arbeit als Wärme ab.', 'Plastisch und Wärme: Das wäre ein Verformungsglied, keine Feder.'],
        ]),
        { kind: 'choice', k: 'b) Passende Feder', opts: ['Feder A', 'Feder B', 'Feder C', 'Feder D'], a: p.t.indexOf(a), why: p.t.map((x) => (x === a ? undefined : `Das ist die ${FEDER[x][0]}. Sie gehört nicht zu diesem Buchbeispiel.`)) },
      ];
    },
    tipps: () => ['Federn arbeiten nur im elastischen Bereich.', 'Benenne zuerst alle vier Federn im Bild.', 'Bahnwaggon: geschichtete Blätter. Kraftgerät: Schenkel. Federbein: Wendel auf Druck. Federwaage: Wendel auf Zug.'],
    loesung: (p) => [
      'a) Federn verformen sich bei Belastung elastisch. Die Verformungsarbeit wird in der Feder gespeichert und bei Entlastung wieder abgegeben. Federn arbeiten im elastischen Bereich.',
      `b) Feder ${ABC[p.t.indexOf(ANWENDUNG[p.i][1])]}: ${FEDER[ANWENDUNG[p.i][1]][0]}.`,
      'Buchbeispiele: Blattfederung an Bahnwaggons, Torsionsfeder an einem Kraftgerät, Federbein an einem Motorrad, Federwaage.',
      'Eigenschaft: Federn kann man für spezifische Anforderungen herstellen.',
    ],
  }),

  // 2) Federarten und Belastung (3 P), MW S. 174, Aufgabe 4.8.1
  task({
    id: 'fdk2', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Klausur 2: Federarten und ihre Belastung (3 P)',
    gen: () => {
      const t = mischen(B.ARTEN).slice(0, 4), c = BEL_VON[t[2]];
      return { t, b: [c, ...mischen([0, 1, 2, 3, 4].filter((x) => x !== c)).slice(0, 3)], o: ord(4, 4, 4) };
    },
    draw: (p) => B.tafel(p.t),
    text: () => 'Benennen Sie die Federn A und B. Wie wird Feder C belastet?',
    asks: (p) => {
      const name = (a: Art, k: string, o: number[]) => W(k, o, FEDER[a][0], NACHBAR[a].map((x) => [FEDER[x][0], `${FEDER[x][0]}: ${FEDER[x][1]}.`] as [string, string]));
      return [
        name(p.t[0], 'a) Feder A', p.o[0]),
        name(p.t[1], 'b) Feder B', p.o[1]),
        W('c) Belastung Feder C', p.o[2], BEL[p.b[0]], p.b.slice(1).map((x) => [BEL[x], BEL_BSP[x]] as [string, string])),
      ];
    },
    tipps: () => ['Form ansehen: Draht gewickelt, Band, Stab, Scheibe, Ring oder Block?', 'Enden ansehen: Ösen, Schenkel, geschliffen, Hebel?', 'Zu jeder Kraft gehört eine Gegenkraft, zu jedem Moment ein Gegenmoment.'],
    loesung: (p) => [
      `a) Feder A: ${FEDER[p.t[0]][0]}. Merkmal: ${FEDER[p.t[0]][1]}.`,
      `b) Feder B: ${FEDER[p.t[1]][0]}. Merkmal: ${FEDER[p.t[1]][1]}.`,
      `c) Feder C (${FEDER[p.t[2]][0]}): ${FEDER[p.t[2]][2]}`,
      'Federarten nach Buch: Schraubenzugfeder, Schraubendruckfeder, Drehstabfeder, Spiralfeder, Drehfeder (Torsionsfeder), Blattfeder, Tellerfeder, Formfeder, Membranfeder, Gummifeder, Ringfeder.',
    ],
    loesungsbild: (p) => B.federbild(p.t[2], true),
  }),

  // 3) Verwendung (3 P), MW Aufgabe 4.8.2
  task({
    id: 'fdk3', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 3: Verwendung von Federn (3 P)',
    gen: () => { const [a, b] = mischen([0, 1, 2, 3]); return { a, b, i: pick([0, 1]), j: pick([0, 1]), o: ord(4, 4, 4) }; },
    draw: () => B.federbein(),
    text: (p) => `a) Nennen Sie die vier Verwendungen von Federn nach Buch. Ordnen Sie zu: b) ${ROLLE[p.a][2][p.i]}, c) ${ROLLE[p.b][2][p.j]}.`,
    asks: (p) => {
      const rolle = (k: string, r: number, o: number[]) => W(k, o, ROLLE[r][0], [0, 1, 2, 3].filter((x) => x !== r).map((x) => [ROLLE[x][0], `${ROLLE[x][0]}: ${ROLLE[x][1]}`] as [string, string]));
      return [
        W('a) Vier Verwendungen', p.o[0], 'Arbeitsspeicher, Dämpfer, Rückführelement, Kraftmesser', [
          ['Arbeitsspeicher, Dämpfer, Führungselement, Kraftmesser', 'Führen ist keine Aufgabe der Feder. Richtig ist Rückführelement.'],
          ['Energieerzeuger, Dämpfer, Rückführelement, Kraftmesser', 'Eine Feder erzeugt keine Energie. Sie speichert Arbeit.'],
          ['Arbeitsspeicher, Dämpfer, Rückführelement, Drehzahlmesser', 'Eine Feder misst Kräfte, keine Drehzahlen.'],
        ]),
        rolle(`b) ${ROLLE[p.a][2][p.i]}`, p.a, p.o[1]),
        rolle(`c) ${ROLLE[p.b][2][p.j]}`, p.b, p.o[2]),
      ];
    },
    tipps: () => ['Was würde ohne die Feder fehlen?', 'Gespannt und später gebraucht = Arbeitsspeicher. Teil geht zurück = Rückführelement.', 'Wird der Weg abgelesen, misst die Feder eine Kraft.'],
    loesung: (p) => [
      'a) Arbeitsspeicher, Stoss- und Schwingungsdämpfer, Rückführelemente, Kraftmesser.',
      `b) ${ROLLE[p.a][2][p.i]}: ${ROLLE[p.a][0]}. ${ROLLE[p.a][1]}`,
      `c) ${ROLLE[p.b][2][p.j]}: ${ROLLE[p.b][0]}. ${ROLLE[p.b][1]}`,
      'Das Federbein im Bild ist ein Stoss- und Schwingungsdämpfer.',
    ],
  }),

  // 4) Federwerkstoffe (3 P), MW S. 175, Aufgabe 4.8.3
  task({
    id: 'fdk4', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 4: Federwerkstoffe (3 P)',
    gen: () => ({ r: mischen([0, 1, 2]), o: ord(4, 4) }),
    draw: (p) => B.werkstoffe(p.r),
    text: () => 'Das Diagramm zeigt den Zugversuch von Federstahl, Baustahl und Grauguss. a) Welche Kurve gehört zum Federstahl? b) Welche Anforderungen stellt man an einen Federwerkstoff? c) Wie erhält Federstahl seine typischen Eigenschaften?',
    asks: (p) => [
      { kind: 'choice', k: 'a) Federstahl', opts: ['Kurve A', 'Kurve B', 'Kurve C'], a: p.r.indexOf(0), why: p.r.map((w) => [undefined, 'Das ist Baustahl. Er verformt sich schon bei kleiner Spannung bleibend.', 'Das ist Grauguss. Er bricht früh und ohne Vorwarnung.'][w]) } as ChoiceAsk,
      W('b) Anforderungen', p.o[0], 'hohe Elastizitätsgrenze, hohe Dauerfestigkeit, genügend Zähigkeit', [
        ['hohe Bruchdehnung, gute Umformbarkeit, genügend Zähigkeit', 'Gut zum Umformen. Eine Feder darf sich aber nicht bleibend verformen.'],
        ['hohe Härte, hohe Verschleissfestigkeit, kleine Zähigkeit', 'Ohne Zähigkeit bricht die Feder beim ersten Stoss.'],
        ['hohe Elastizitätsgrenze, gute Zerspanbarkeit, kleine Dichte', 'Zerspanbarkeit und Dichte sind bei Federn nicht entscheidend.'],
      ]),
      W('c) Eigenschaften durch', p.o[1], 'Härten, Vergüten oder Kaltverformen', [
        ['Weichglühen, Normalglühen oder Spannungsarmglühen', 'Glühen macht den Stahl weich. Die Feder würde sich setzen.'],
        ['Einsatzhärten, Nitrieren oder Verzinken', 'Das härtet oder schützt nur die Oberfläche.'],
        ['Giessen, Sintern oder Warmwalzen', 'Das sind Verfahren zum Formen, keine Behandlung für Federeigenschaften.'],
      ]),
    ],
    tipps: () => ['Eine Feder muss nach jeder Entlastung wieder gleich lang sein.', 'Viele Lastwechsel verlangen Dauerfestigkeit. Stösse verlangen Zähigkeit.', 'Federstahl wird hart und fest gemacht, nicht weich.'],
    loesung: (p) => [
      `a) Kurve ${ABC[p.r.indexOf(0)]}: Der elastische, gerade Teil reicht am weitesten hinauf.`,
      'b) Hohe Elastizitätsgrenze, hohe Zug- und Dauerfestigkeit, genügend Zähigkeit.',
      'c) Federstahl erhält seine Eigenschaften durch Härten, Vergüten oder Kaltverformen.',
      'Werkstoffe nach Buch: meist Federstahl, unlegiert oder legiert, z. B. 38Si7, 55Cr3, 61SiCr7, 51CrV4. Für besondere Anforderungen: warmfeste und korrosionsbeständige Stähle, Nichteisenmetalle wie CuZn37 oder CuSn6.',
    ],
  }),

  // 5) Federkonstante (3 P), MW S. 175, Aufgabe 4.8.4
  task({
    id: 'fdk5', karte: 'klausur', stufe: 1, familie: 'rechnen', src: SRC,
    title: 'Klausur 5: Federkonstante c, Federrate R (3 P)',
    gen: buch({ c: 40, s: 5, o: ord(4, 4) }, () => ({ c: rng(15, 90, 5), s: rng(4, 16, 1), o: ord(4, 4) })),
    draw: (p) => B.gedrueckt(`s = ${p.s}`),
    text: (p) => `a) Wie ist die Federkonstante c (Federrate R) definiert? b) Welche Kraft braucht es, um eine Schraubendruckfeder mit c = ${p.c} N/mm um ${l('s = ' + p.s + ' mm')} zusammenzudrücken? c) Was sagt eine grosse Federkonstante?`,
    asks: (p) => [
      W('a) Federkonstante', p.o[0], 'Verhältnis von Federkraft F zu Federweg s', [
        ['Verhältnis von Federweg s zu Federkraft F', 'Kehrwert. Die Einheit N/mm zeigt: Kraft oben, Weg unten.'],
        ['Produkt aus Federkraft F und Federweg s', 'Kraft mal Weg ist eine Arbeit, keine Federkonstante.'],
        ['Verhältnis von Federkraft F zur Länge L_0', 'Es zählt der Federweg s, nicht die ganze Länge.'],
      ]),
      { k: 'b) F', unit: 'N', v: p.c * p.s },
      W('c) Grosse Federkonstante', p.o[1], 'harte Feder: viel Kraft für wenig Weg', [
        ['weiche Feder: wenig Kraft für viel Weg', 'Das gilt für eine kleine Federkonstante.'],
        ['harte Feder: wenig Kraft für viel Weg', 'Wenig Kraft für viel Weg ist weich, nicht hart.'],
        ['weiche Feder: viel Kraft für wenig Weg', 'Viel Kraft für wenig Weg ist hart, nicht weich.'],
      ]),
    ],
    fehler: (p) => [
      { ask: 1, v: p.c / p.s, msg: 'Du hast geteilt. c sagt, wie viele Newton jeder Millimeter braucht. Also mal s.' },
      { ask: 1, v: (p.c * p.s) / 2, msg: 'Der Faktor 1/2 gehört zur Federarbeit, nicht zur Kraft.' },
    ],
    tipps: () => ['c und R sind zwei Namen für dieselbe Grösse, Einheit N/mm.', 'c = F : s. Nach F umstellen.', 'Steile Kennlinie = harte Feder.'],
    loesung: (p) => [
      `a) Das Verhältnis der Federkraft F zum Federweg s: ${eq(`c = R = ${f('F')} : ${l('s')}`)}. Federkonstante = Federrate. Sie zeigt, ob eine Feder weich oder hart ist.`,
      `b) geg: c = ${p.c} N/mm, s = ${p.s} mm · ges: F`,
      eq(`${f('F')} = c · ${l('s')} = ${p.c} N/mm · ${p.s} mm = ${f(fmt(p.c * p.s) + ' N')}`),
      'c) Grosse Federkonstante = harte Feder. Es braucht viel Kraft für wenig Weg. Nimmt der Weg im gleichen Mass wie die Kraft zu, ist die Kennlinie linear.',
    ],
  }),

  // 6) Federkennlinie (3 P), MW S. 176, Aufgabe 4.8.5
  task({
    id: 'fdk6', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 6: Federkennlinien (3 P)',
    gen: () => { const [a, b] = mischen(KENN_ARTEN); return { a, b, r: mischen(FORMEN), o: ord(3, 4) }; },
    draw: (p) => B.kennArten(p.a, p.r),
    text: (p) => `Links wird eine ${KENN[p.a][0]} zusammengedrückt. a) Welche Kennlinie gehört zu ihr? b) Welche Kennlinie hat eine ${KENN[p.b][0]}? c) Was stellt die Fläche unter der Kennlinie dar?`,
    asks: (p) => {
      const g = KENN[p.a][1], h = KENN[p.b][1];
      const name = (x: Form) => `${x}e Federkennlinie`;
      return [
        { kind: 'choice', k: 'a) Kennlinie', opts: ['Kennlinie A', 'Kennlinie B', 'Kennlinie C'], a: p.r.indexOf(g), why: p.r.map((x) => (x === g ? undefined : FORM_TXT[x])) } as ChoiceAsk,
        W(`b) ${KENN[p.b][0]}`, p.o[0], name(h), FORMEN.filter((x) => x !== h).map((x) => [name(x), FORM_TXT[x]] as [string, string])),
        W('c) Fläche unter der Kennlinie', p.o[1], 'die Federarbeit W', [
          ['die Federrate R', 'Die Federrate ist die Steigung der Linie, nicht die Fläche.'],
          ['die grösste Federkraft F', 'Die Kraft liest man an der Höhe der Linie ab.'],
          ['der ganze Federweg s', 'Den Weg liest man auf der waagrechten Achse ab.'],
        ]),
      ];
    },
    tipps: () => ['Die Kennlinie beschreibt das Verhalten der Feder unter Belastung.', 'Schraubendruckfeder: Gerade. Gummi wird immer steifer. Tellerfedersäule wird immer weicher.', 'Kraft mal Weg ist eine Arbeit.'],
    loesung: (p) => [
      `a) Kennlinie ${ABC[p.r.indexOf(KENN[p.a][1])]}: ${FORM_TXT[KENN[p.a][1]]}`,
      `b) ${KENN[p.b][0]}: ${KENN[p.b][1]}e Federkennlinie.`,
      'Nach Buch: zylindrische Schraubendruckfeder linear, Gummifeder progressiv, Tellerfedersäule degressiv.',
      `c) Die Fläche unter der Kennlinie ist die Federarbeit ${v('W')}.`,
    ],
    loesungsbild: (p) => B.kennArten(p.a, p.r, KENN[p.a][1]),
  }),

  // 7) Kennlinie aus Messung (3 P), Stil MW Aufgabe 4.8.6
  task({
    id: 'fdk7', karte: 'klausur', stufe: 2, familie: 'kette', src: SRC,
    title: 'Klausur 7: Federkonstante aus der Messung (3 P)',
    gen: buch({ F: 1, ds: 20, sa: 30, sb: 50 }, () => { const ds = pick([10, 20, 40]), sa = ds * pick([0.5, 1, 1.5]); return { F: pick([0.5, 2, 4, 6]), ds, sa, sb: sa + ds }; }),
    draw: (p) => B.zugMessung(p),
    text: (p) => `Eine Zugfeder wird mit drei Kräften gezogen. Das Bild zeigt, wie weit sie sich dehnt. Ihr Arbeitsbereich liegt bei ${l(`s = ${fmt(p.sa)} … ${fmt(p.sb)} mm`)}. Bestimmen Sie a) die Federkonstante c, b) die Kraft am Anfang und c) am Ende des Arbeitsbereichs.`,
    asks: (p) => { const c = p.F / p.ds; return [{ k: 'a) c', unit: 'N/mm', v: c, d: 4 }, { k: 'b) F_1', unit: 'N', v: c * p.sa }, { k: 'c) F_2', unit: 'N', v: c * p.sb }]; },
    fehler: (p) => { const c = p.F / p.ds; return [
      { ask: 0, v: 1 / c, msg: 'Kehrwert: c = F : s, nicht s : F.' },
      { ask: 1, v: c * (p.sb - p.sa), msg: 'Das ist die Kraftzunahme im Arbeitsbereich. Gefragt ist die Kraft bei s_1, gemessen ab s = 0.' },
    ]; },
    tipps: () => ['Lies ein Wertepaar ab: Kraft an der Öse, Weg auf dem Massstab.', 'c = F : s.', 'F_1 = c · s_1 und F_2 = c · s_2.'],
    loesung: (p) => { const c = p.F / p.ds; return [
      `geg: ${fmt(p.F)} N pro ${p.ds} mm, Arbeitsbereich ${fmt(p.sa)} … ${fmt(p.sb)} mm · ges: c, F_1, F_2`,
      `a) ${eq(`c = ${f('F')} : ${l('s')} = ${fmt(p.F)} N : ${p.ds} mm = ${fmt(c, 4)} N/mm`)}`,
      `b) ${eq(`${f('F_1')} = c · ${l('s_1')} = ${fmt(c, 4)} N/mm · ${fmt(p.sa)} mm = ${f(fmt(c * p.sa) + ' N')}`)}`,
      `c) ${eq(`${f('F_2')} = c · ${l('s_2')} = ${fmt(c, 4)} N/mm · ${fmt(p.sb)} mm = ${f(fmt(c * p.sb) + ' N')}`)}`,
      'Im Diagramm: Gerade durch den Nullpunkt, Arbeitsbereich zwischen s_1 und s_2 markieren.',
    ]; },
    loesungsbild: (p) => B.zugKennlinie(p),
  }),

  // 8) Federkombinationen (3 P), MW S. 177, Aufgabe 4.8.7
  task({
    id: 'fdk8', karte: 'klausur', stufe: 2, familie: 'rechnen', src: SRC,
    title: 'Klausur 8: Serie- und Parallelschaltung (3 P)',
    gen: () => ({ a: pick(['reihe', 'parallel'] as const), k: pick([5, 10, 20, 30]), r: mischen<Ersatz>(['parallel', 'mittel', 'reihe']), o: ord(4) }),
    draw: (p) => B.kombi(p.a, p.r),
    text: (p) => `Die Federn 1 (R_1 = ${p.k} N/mm) und 2 (R_2 = ${fmt(0.6 * p.k)} N/mm) sind ${p.a === 'reihe' ? 'hintereinander' : 'ineinander'} eingebaut. a) Welche gestrichelte Linie ist die Ersatzkennlinie 3? b) Welche Erkenntnis gilt? c) Berechnen Sie die Federrate R_3 der beiden Federn zusammen.`,
    asks: (p) => {
      const R = p.a === 'reihe', T: Record<Ersatz, string> = {
        parallel: 'Diese Linie ist steiler als beide Federn. Das gilt für die Parallelschaltung.',
        mittel: 'Diese Linie liegt zwischen den Federn. Einen Mittelwert gibt es nicht.',
        reihe: 'Diese Linie ist flacher als beide Federn. Das gilt für die Serieschaltung.',
      };
      return [
        { kind: 'choice', k: 'a) Ersatzkennlinie 3', opts: ['Linie A', 'Linie B', 'Linie C'], a: p.r.indexOf(p.a), why: p.r.map((x) => (x === p.a ? undefined : T[x])) } as ChoiceAsk,
        W('b) Erkenntnis', p.o[0], R ? 'gleiche Kraft, Wege addieren sich, weicher' : 'gleicher Weg, Kräfte addieren sich, härter', [
          [R ? 'gleicher Weg, Kräfte addieren sich, härter' : 'gleiche Kraft, Wege addieren sich, weicher', R ? 'Das gilt für die Parallelschaltung.' : 'Das gilt für die Serieschaltung.'],
          [R ? 'gleiche Kraft, Wege addieren sich, härter' : 'gleicher Weg, Kräfte addieren sich, weicher', R ? 'Mehr Weg bei gleicher Kraft heisst weicher.' : 'Mehr Kraft bei gleichem Weg heisst härter.'],
          [R ? 'gleicher Weg, Kräfte addieren sich, weicher' : 'gleiche Kraft, Wege addieren sich, härter', 'Beides passt nicht zu dieser Schaltung.'],
        ]),
        { k: 'c) R_3', unit: 'N/mm', v: R ? 0.375 * p.k : 1.6 * p.k, d: 3 },
      ];
    },
    fehler: (p) => [p.a === 'reihe'
      ? { ask: 2, v: 1.6 * p.k, msg: 'Hintereinander darf man die Federraten nicht addieren. Es gilt 1 : R_3 = 1 : R_1 + 1 : R_2.' }
      : { ask: 2, v: 0.375 * p.k, msg: 'Ineinander tragen beide Federn mit. Die Federraten addieren sich: R_3 = R_1 + R_2.' }],
    tipps: () => ['Verfolge die Kraft: Geht sie durch beide Federn nacheinander, oder teilt sie sich auf?', 'Serie: gleiche Kraft, Wege addieren. Parallel: gleicher Weg, Kräfte addieren.', 'Serie: 1 : R_3 = 1 : R_1 + 1 : R_2. Parallel: R_3 = R_1 + R_2.'],
    loesung: (p) => {
      const R1 = p.k, R2 = 0.6 * p.k;
      return p.a === 'reihe'
        ? [`a) Linie ${ABC[p.r.indexOf('reihe')]}: flacher als beide Federn.`, `b) Serieschaltung: gleiche Kraft, ${eq(`${l('s_3')} = ${l('s_1')} + ${l('s_2')}`)}. Die Kombination ist weicher als jede einzelne Feder.`, `c) ${eq(`1 : R_3 = 1 : ${R1} + 1 : ${fmt(R2)}`)} → ${eq(`R_3 = ${fmt(0.375 * p.k, 3)} N/mm`)}`]
        : [`a) Linie ${ABC[p.r.indexOf('parallel')]}: steiler als beide Federn.`, `b) Parallelschaltung: gleicher Weg, ${eq(`${f('F_3')} = ${f('F_1')} + ${f('F_2')}`)}. Die Kombination ist härter als jede einzelne Feder.`, `c) ${eq(`R_3 = R_1 + R_2 = ${R1} N/mm + ${fmt(R2)} N/mm = ${fmt(1.6 * p.k, 3)} N/mm`)}`];
    },
    loesungsbild: (p) => B.kombi(p.a, p.r, true),
  }),

  // 9) Kräfte und Federlängen, Wissenswert (3 P), MW S. 178
  task({
    id: 'fdk9', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Klausur 9: Kräfte und Federlängen (3 P)',
    gen: () => ({ L: pick(B.LAENGEN), o: ord(4, 4, 4) }),
    draw: (p) => B.laengen(p.L),
    text: () => 'Das Bild zeigt eine Druckfeder in vier Zuständen a bis d. a) Wie heisst die Länge mit dem Fragezeichen? b) Bis wohin darf eine Druckfeder belastet werden? c) Wie berechnet man den Federweg s?',
    asks: (p) => [
      W('a) Länge mit «?»', p.o[0], LNAME[p.L][0], B.LAENGEN.filter((x) => x !== p.L).map((x) => [LNAME[x][0], LNAME[x][1]] as [string, string])),
      W('b) Belasten bis', p.o[1], 'zur Blockhöhe, weil dort die Windungen aufliegen', [
        ['zur Länge L_1, weil dort die Vorspannung endet', 'L_1 ist nur ein Betriebspunkt. Die Feder kann weiter belastet werden.'],
        ['zur halben Länge L_0, weil sie sonst ausknickt', 'Eine solche Regel steht nicht im Buch. Die Grenze ist die Blockhöhe.'],
        ['beliebig weit, weil Federstahl immer elastisch bleibt', 'Bei der Blockhöhe liegen die Windungen auf. Weiter geht es nicht.'],
      ]),
      W('c) Federweg', p.o[2], 's = L_0 − L', [
        ['s = L − L_c', 'Der Federweg zählt ab der ungespannten Länge L_0, nicht ab der Blockhöhe.'],
        ['s = L_0 − L_c', 'Das ist nur der grösste mögliche Weg bis Block.'],
        ['s = L_n − L', 'L_n ist die kleinste zulässige Länge, kein Startpunkt.'],
      ]),
    ],
    tipps: () => ['Reihenfolge: unbelastet L_0, belastet L_1, kleinste zulässige Länge L_n, Blockhöhe L_c.', 'Wissenswert im Buch: Bei der Blockhöhe liegen die Windungen schon aufeinander.', 'Der Weg zählt immer ab der ungespannten Länge.'],
    loesung: (p) => [
      `a) ${LNAME[p.L][0]}. ${LNAME[p.L][1]}`,
      'Nach Buch: a) unbelastet L_0, b) Kraft F_1 bei Weg s_1, c) Kraft F_2 bei Weg s_2 mit kleinster zulässiger Länge L_2 = L_n, d) grösste zulässige Kraft F_c bei Weg s_c, Blockhöhe L_c.',
      'b) Beim Einsatz müssen die grösste und die kleinste zulässige Federlänge beachtet werden. Die Feder darf nur bis zur Blockhöhe belastet werden, da die Windungen dort schon aufeinanderliegen.',
      `c) ${eq(`${l('s')} = ${l('L_0')} − ${l('L')}`)}`,
    ],
    loesungsbild: () => B.laengen(),
  }),

  // 10) Vorspannung, Federlänge, Tellerfedern (4 P), MW S. 178–179, Aufgaben 4.8.8 und 4.8.9
  task({
    id: 'fdk10', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 10: Vorspannung und Tellerfedern, richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(VOR) }),
    draw: () => B.vorspannung(),
    text: () => 'Im Bild: Kennlinie A ohne, B mit Vorspannung. Beurteilen Sie die Aussagen mit «richtig» oder «falsch».',
    asks: (p) => rfListe(VOR, p.i),
    tipps: () => ['Vorspannen verschiebt die Kennlinie nach oben. Die Steigung bleibt gleich.', 'Lange Feder = mehr Windungen = weicher.', 'Tellerfedern: gegeneinander = Weg, ineinander = Kraft.'],
    loesung: (p) => [...rfLoesung(VOR, p.i), 'Nach Buch: Eine vorgespannte Feder nimmt bei gleicher Federrate und gleichem Federweg mehr Arbeit auf. Vorspannen macht sie nicht härter, es erhöht nur die Kraft, die es braucht, um sie überhaupt zu bewegen.'],
    loesungsbild: () => B.vorspannung(true),
  }),
]);
