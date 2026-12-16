// Probeklausur «Niet- und Pressverbindung» im Stil der Klausur 1 Maschinentechnik (2. Semester). Der Lehrer baut die Tests aus
// Machine World (Elias 13.12.): darum Fragen entlang MW 3.1 und 3.2 (S. 60–74). Eigene Worte, eigene Werte.
// Tabellenwerte über daten.ts: Abmasse H7 und s6 Normen-Auszug Tab. 106/1 und 107/1, α für Stahl Rechenbuch S. 131.
// Einführfase 2 bis 3 mm wie vom Lehrer verlangt (Machine World S. 68: 2 bis 5 mm). Punkte im Aufgabentitel, total 30 P.
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, rfListe, rfLoesung, sauber, vierAus, W, type Aussage } from '../hilfe';
import * as B from './bilder';
import { BOHRUNG, WELLE, WERKSTOFF, alphaText, bereich, fuegen, smm, uebermass } from './daten';

const SRC = 'Probeklausur Niet- und Pressverbindung (Stil Klausur, nach Machine World 3.1 und 3.2)';
type X = [string, string];
const mmT = (um: number) => `${fmt(um / 1000, 3)} mm`;

/** MW S. 60–66. */
const NIETEN: Aussage[] = [
  ['Mit Nieten kann man verschiedene Werkstoffe verbinden.', true, 'Zum Beispiel Metall mit Kunststoff. Der Werkstoff muss nicht schweissbar sein.'],
  ['Beim Kaltnieten verändert sich das Gefüge der Bleche durch Hitze.', false, 'Kaltnieten braucht keine Wärme. Das Gefüge der Bleche bleibt erhalten.'],
  ['Eine Nietverbindung löst man, ohne etwas zu zerstören.', false, 'Man muss den Niet ausbohren oder den Kopf abtrennen. Sie ist nicht lösbar.'],
  ['Die Bohrungen für die Niete schwächen die Bleche.', true, 'An der Bohrung fehlt Werkstoff. Das ist ein Nachteil des Nietens.'],
  ['Blindniete setzt man, wenn nur eine Seite zugänglich ist.', true, 'Die Nietzange zieht den Dorn von vorne durch. Hinten entsteht der Schliesskopf.'],
  ['Im Flugzeugbau wird heute nicht mehr genietet.', false, 'Dort nietet man noch viel. Hochfeste Al-Legierungen verlieren beim Schweissen Festigkeit.'],
  ['Für Stanzniete muss man die Bleche zuerst bohren.', false, 'Der Stanzniet macht sein Loch selbst. Dafür braucht es Zugang von beiden Seiten.'],
  ['Der Nietwerkstoff muss sich gut umformen lassen.', true, 'Sonst reisst der Schliesskopf beim Nieten.'],
];

const BLECH: [string, string, X[]][] = [
  ['Aluminiumbleche', 'Niete aus Aluminium', [['Niete aus Kupfer', 'Kupfer und Aluminium bilden mit Feuchtigkeit ein starkes galvanisches Element. Das Aluminium wird zerfressen.'], ['Niete aus Stahl', 'Verschiedene Metalle und Feuchtigkeit: Das unedlere Aluminium wird zerstört.']]],
  ['Kupferbleche', 'Niete aus Kupfer', [['Niete aus Stahl', 'Stahl ist unedler als Kupfer. Die Niete rosten bei Feuchtigkeit schnell weg.'], ['Niete aus Aluminium', 'Aluminium ist viel unedler als Kupfer. Die Niete werden zerstört.']]],
  ['Stahlbleche', 'Niete aus Stahl', [['Niete aus Kupfer', 'Kupfer ist edler als Stahl. Der Stahl rostet rund um den Niet.'], ['Niete aus Aluminium', 'Aluminium ist unedler als Stahl. Die Niete werden zerstört.']]],
];

const SYSTEM: [string, string, string][] = [
  ['Ein Typenschild wird auf ein geschlossenes Rohr genietet.', 'Blindniet', 'Er lässt sich von einer Seite setzen.'],
  ['Bleche werden ohne Vorlochen mit einem Niet verbunden. Beide Seiten sind zugänglich.', 'Stanzniet', 'Er stanzt sein Loch selbst und braucht Zugang von beiden Seiten.'],
  ['Zwei dünne Bleche werden punktweise verbunden, ganz ohne zusätzliches Teil.', 'Clinchen', 'Das heisst auch Durchsetzfügen. Stempel und Matrize formen die Bleche ineinander. Es braucht keinen Niet.'],
  ['In einem dünnen Blech braucht es ein Gewinde, um später etwas anzuschrauben.', 'Nietmutter', 'Sie wird ins Blech genietet und bringt das Gewinde mit.'],
];

export const KLAUSUR: Task[] = sauber([
  // 1) Nieten allgemein (4 P), Aufgaben 3.1.1 und 3.1.6
  task({
    id: 'pvk1', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 1: Nietverbindungen, richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(NIETEN) }),
    text: () => 'Beurteilen Sie die Aussagen zu Nietverbindungen mit «richtig» oder «falsch».',
    asks: (p) => rfListe(NIETEN, p.i),
    tipps: () => ['Vergleiche mit dem Schweissen: Was fällt beim Nieten weg?', 'Wie bekommst du einen Niet wieder heraus?'],
    loesung: (p) => rfLoesung(NIETEN, p.i),
  }),
  // 2) Nietwerkstoff (2 P), MW S. 61, Aufgaben 3.1.2 und 3.1.3
  task({
    id: 'pvk2', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 2: Nietwerkstoff wählen (2 P)',
    gen: () => ({ i: pick([0, 1, 2]), o: ord(3, 3) }),
    text: (p) => `${BLECH[p.i][0]} werden im Freien vernietet. a) Welche Niete wählen Sie? b) Welche zwei Gründe gibt es dafür?`,
    asks: (p) => [
      W('a) Niete', p.o[0], BLECH[p.i][1], BLECH[p.i][2]),
      W('b) Gründe', p.o[1], 'keine elektrochemische Korrosion, gleiche Wärmedehnung', [
        ['keine Kerbwirkung am Niet, grössere Härte der Bleche', 'Die Bohrung bleibt eine Kerbe. Die Bleche werden durch den Niet nicht härter.'],
        ['kleinere Nietkraft beim Setzen, dickerer Schliesskopf', 'Es geht um die Zeit nach dem Nieten: Feuchtigkeit und Temperatur.'],
      ]),
    ],
    tipps: () => ['Was passiert, wenn zwei verschiedene Metalle nass werden?', 'Was passiert, wenn es warm wird und sich nur der Niet dehnt?'],
    loesung: (p) => [`a) ${BLECH[p.i][1]}: gleicher Werkstoff wie die Bleche.`, 'b) Bei gleichem Werkstoff gibt es keine elektrochemische Korrosion. Niet und Blech dehnen sich bei Wärme gleich stark.'],
  }),
  // 3) Kalt- und Warmnieten (3 P), MW S. 61
  task({
    id: 'pvk3', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 3: Kalt- und Warmnieten (3 P)',
    gen: () => ({ r: mischen<'kalt' | 'warm'>(['kalt', 'warm']), o: ord(3, 3) }),
    draw: (p) => B.kaltWarm(p.r),
    loesungsbild: (p) => B.kaltWarm(p.r, { namen: true }),
    text: () => 'Das Bild zeigt eine Kalt- und eine Warmnietung. a) Welches Bild zeigt die Warmnietung? b) Wie wird der Niet bei der Warmnietung beansprucht? c) Wie überträgt die Kaltnietung die Kraft?',
    asks: (p) => {
      const w = p.r.indexOf('warm');
      return [
        { kind: 'choice', k: 'a) Warmnietung', opts: ['Bild A', 'Bild B'], a: w, why: [0, 1].map((j) => (j === w ? undefined : 'Hier trägt der Schaft quer: Er wird abgeschert. Das ist die Kaltnietung.')) },
        W('b) Niet bei Warmnietung', p.o[0], 'auf Zug', [['auf Druck', 'Der Niet will kürzer werden, die Bleche hindern ihn. Er wird gezogen, nicht gedrückt.'], ['auf Torsion', 'Niemand verdreht den Niet.']]),
        W('c) Kaltnietung', p.o[1], 'vor allem durch Formschluss', [['vor allem durch Kraftschluss', 'Kraftschluss hat die Warmnietung: Der Niet presst die Bleche zusammen.'], ['vor allem durch Stoffschluss', 'Stoffschluss gibt es beim Schweissen, Löten und Kleben.']]),
      ];
    },
    tipps: () => ['Ein heisser Niet wird beim Abkühlen kürzer.', 'Form: Der Schaft steht im Weg. Kraft: Die Reibung hält.'],
    loesung: (p) => [`a) Bild ${'AB'[p.r.indexOf('warm')]}.`, 'b) Der Niet schrumpft beim Abkühlen und steht unter Zug. Er presst die Bleche zusammen: Kraftschluss.', 'c) Der Schaft füllt die Bohrung und trägt quer: Formschluss. Der Niet wird auf Abscherung beansprucht.'],
  }),
  // 4) Hammerniet (3 P), MW S. 62
  task({
    id: 'pvk4', karte: 'klausur', stufe: 2, familie: 'rechnen', src: SRC,
    title: 'Klausur 4: Teile und Länge des Niets (3 P)',
    gen: () => ({ nr: mischen(['1', '2', '3']) as [string, string, string], s1: pick([3, 4, 5, 6]), s2: pick([2, 2.5, 3.5]), z: pick([6, 7, 8, 9]) }),
    draw: (p) => B.nietTeile(p.nr),
    text: (p) => `a) Welche Nummer zeigt den Kopf, der erst beim Nieten entsteht? Der Gegenhalter sitzt am Setzkopf. Die Bleche sind ${l(`${fmt(p.s1)} mm`)} und ${l(`${fmt(p.s2)} mm`)} dick, die Zugabe für den Kopf ist ${l(`z = ${p.z} mm`)}. Berechnen Sie b) die Klemmlänge k und c) die Nietlänge l.`,
    asks: (p) => {
      const opts = ['1', '2', '3'], was = ['Setzkopf: Er ist schon am Niet, bevor man nietet.', 'Nietschaft: Er füllt die Bohrung.', ''];
      return [
        { kind: 'choice', k: 'a) Nummer', opts, a: opts.indexOf(p.nr[2]), why: opts.map((x) => (x === p.nr[2] ? undefined : `Nummer ${x} ist der ${was[p.nr.indexOf(x)]}`)) },
        { k: 'b) k', unit: 'mm', v: p.s1 + p.s2, exakt: true },
        { k: 'c) l', unit: 'mm', v: p.s1 + p.s2 + p.z, exakt: true },
      ];
    },
    fehler: (p) => [{ ask: 2, v: p.s1 + p.s2, msg: 'Das ist die Klemmlänge. Für den Schliesskopf braucht es noch die Zugabe z.' }],
    tipps: () => ['Schliessen kommt am Schluss: der Schliesskopf.', 'Klemmlänge = alles, was der Niet zusammenhält.', 'Aus der Zugabe wird der Schliesskopf geformt.'],
    loesung: (p) => [
      eq('l = k + z'),
      `a) Nummer ${p.nr[2]}: der Schliesskopf.`,
      `b) ${eq(`k = ${fmt(p.s1)} mm + ${fmt(p.s2)} mm = ${fmt(p.s1 + p.s2)} mm`)}`,
      `c) ${eq(`l = ${fmt(p.s1 + p.s2)} mm + ${p.z} mm = ${fmt(p.s1 + p.s2 + p.z)} mm`)}`,
    ],
  }),
  // 5) Nietsysteme (3 P), MW S. 61–65, Aufgaben 3.1.4 und 3.1.5
  task({
    id: 'pvk5', karte: 'klausur', stufe: 2, familie: 'waswaere', src: SRC,
    title: 'Klausur 5: Nietsystem wählen (3 P)',
    gen: () => ({ i: mischen([0, 1, 2, 3]).slice(0, 3) }),
    text: () => 'Wählen Sie für jeden Fall das passende System.',
    asks: (p) => p.i.map((i, n) => ({ kind: 'choice' as const, k: `${'abc'[n]}) ${SYSTEM[i][0]}`, opts: SYSTEM.map((x) => x[1]), a: i, why: SYSTEM.map((x, j) => (j === i ? undefined : `${x[1]}: ${x[2]}`)) })),
    tipps: () => ['Kommt man von beiden Seiten an die Stelle?', 'Braucht es ein Hilfsteil, ein Loch oder ein Gewinde?'],
    loesung: (p) => p.i.map((i, n) => `${'abc'[n]}) ${SYSTEM[i][1]}. ${SYSTEM[i][2]}`),
  }),
  // 6) Einpressen (3 P), MW S. 67–68, Aufgabe 3.2.4
  task({
    id: 'pvk6', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 6: Welle einpressen (3 P)',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.einpressen({ frage: true }),
    text: () => 'Eine Welle wird bei Raumtemperatur in eine Nabe gepresst. a) Wie bereiten Sie das Wellenende vollständig vor? b) Was ist beim Einpressen wichtig? c) Nennen Sie einen Vorteil gegenüber einer Passfeder.',
    asks: (p) => [
      W('a) Vorbereiten', p.o[0], 'Fase ca. 5°, 2 bis 3 mm lang, Flächen säubern und einölen', [
        ['Fase ca. 45°, 2 bis 3 mm lang, Flächen säubern und einölen', 'Eine steile Fase schabt Werkstoff ab. Sie muss flach sein, etwa 5°.'],
        ['Fase ca. 5°, 2 bis 3 mm lang, Flächen aufrauen und trocknen', 'Raue, trockene Flächen fressen. Man säubert sie und ölt sie ein.'],
      ]),
      W('b) Einpressen', p.o[1], 'Teile genau ausrichten und langsam pressen', [
        ['Teile leicht schräg ansetzen und schnell pressen', 'Schräg verkantet die Welle und beschädigt die Bohrung. Höchstens 2 mm/s.'],
        ['Teile genau ausrichten und mit Schlägen treiben', 'Schläge verkanten die Welle. Man presst gleichmässig, höchstens 2 mm/s.'],
      ]),
      W('c) Vorteil', p.o[2], 'Es gibt keine Nuten, also weniger Kerbwirkung.', [
        ['Man kann sie jederzeit leicht von Hand lösen.', 'Eine Pressverbindung sitzt sehr fest. Lösen ist schwierig.'],
        ['Die Toleranzen der Teile spielen keine Rolle.', 'Das Übermass muss stimmen. Darum sind enge Toleranzen nötig.'],
      ]),
    ],
    tipps: () => ['Drei Dinge gehören zur Vorbereitung: Fase, Sauberkeit, Öl.', 'Was passiert, wenn die Welle schief in die Bohrung geht?', 'Was muss man für eine Passfeder in die Welle fräsen?'],
    loesung: () => ['a) Einführfase von ca. 5°, 2 bis 3 mm lang. Passflächen säubern und einölen.', 'b) Teile genau ausrichten, gleichmässig pressen, höchstens 2 mm/s.', 'c) Keine Nuten: weniger Kerbwirkung und weniger Zerspanung. Es braucht auch kein zusätzliches Verbindungselement.'],
  }),
  // 7) Übermass (3 P), MW S. 72, Aufgabe 3.2.4 c
  task({
    id: 'pvk7', karte: 'klausur', stufe: 2, familie: 'rechnen', src: `${SRC}; Abmasse: Normen-Auszug Tab. 107/1`,
    title: 'Klausur 7: Übermass berechnen (3 P)',
    gen: () => { const n = pick([16, 25, 28, 35, 45]); return { n, w: BOHRUNG[bereich(n)].H7[1] + pick([8, 10, 13, 15]), o: ord(3) }; },
    draw: (p) => B.uebermassFelder({ B: BOHRUNG[bereich(p.n)].H7, W: [p.w, p.w], n: p.n, g: 'Ü_g', k: 'Ü_k' }),
    text: (p) => `Eine Welle misst ${l(`${fmt(p.n + p.w / 1000, 3)} mm`)}. Die Bohrung ist auf ${l(`⌀${p.n} H7`)} gerieben, Abmasse 0 / ${smm(BOHRUNG[bereich(p.n)].H7[1])} mm. Berechnen Sie a) das grösste und b) das kleinste Übermass. c) Was passiert, wenn die Welle nur ${fmt(p.n + 0.01, 2)} mm misst?`,
    asks: (p) => {
      const u = uebermass(BOHRUNG[bereich(p.n)].H7, [p.w, p.w]);
      return [
        { k: 'a) grösstes Übermass', unit: 'mm', v: u.g / 1000, d: 3, exakt: true }, { k: 'b) kleinstes Übermass', unit: 'mm', v: u.k / 1000, d: 3, exakt: true },
        W('c) Welle zu klein', p.o[0], 'Bei grossen Bohrungen entsteht Spiel. Die Nabe hält nicht sicher.', [
          ['Bei allen Bohrungen entsteht Übermass. Die Nabe hält immer sicher.', 'Die grösste Bohrung ist jetzt grösser als die Welle. Dort entsteht Spiel.'],
          ['Bei allen Bohrungen entsteht Spiel. Die Nabe fällt immer herunter.', 'Die kleinste Bohrung hat genau das Nennmass. Dort bleibt ein kleines Übermass.'],
        ]),
      ];
    },
    fehler: (p) => {
      const u = uebermass(BOHRUNG[bereich(p.n)].H7, [p.w, p.w]);
      return [{ ask: 0, v: u.k / 1000, msg: 'Das ist das kleinste Übermass. Das grösste entsteht mit der kleinsten Bohrung.' }, { ask: 1, v: u.g / 1000, msg: 'Das ist das grösste Übermass. Das kleinste entsteht mit der grössten Bohrung.' }];
    },
    tipps: () => ['Übermass = Welle − Bohrung.', 'Kleinste Bohrung = Nennmass. Grösste Bohrung = Nennmass + oberes Abmass.', 'Vergleiche die kleine Welle mit der grössten Bohrung.'],
    loesung: (p) => {
      const es = BOHRUNG[bereich(p.n)].H7[1], w = fmt(p.n + p.w / 1000, 3);
      return [
        eq('Übermass = Welle − Bohrung'),
        `a) ${eq(`${w} mm − ${fmt(p.n, 3)} mm = ${mmT(p.w)}`)} (kleinste Bohrung)`,
        `b) ${eq(`${w} mm − ${fmt(p.n + es / 1000, 3)} mm = ${mmT(p.w - es)}`)} (grösste Bohrung)`,
        `c) ${fmt(p.n + 0.01, 2)} mm ist kleiner als die grösste Bohrung ${fmt(p.n + es / 1000, 3)} mm. Dort entsteht Spiel statt Übermass.`,
      ];
    },
  }),
  // 8) Schrumpfen und Dehnen (2 P), MW S. 69, Aufgabe 3.2.3
  task({
    id: 'pvk8', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 8: Schrumpfen oder Dehnen? (2 P)',
    gen: () => ({ o: ord(3, 3) }),
    text: () => 'In ein grosses, fertig montiertes Gehäuse mit Dichtungen aus Gummi wird eine kleine Lagerbuchse gefügt. a) Welches Verfahren wählen Sie? b) Was geschieht nach dem Fügen?',
    asks: (p) => [
      W('a) Verfahren', p.o[0], 'Dehnverbindung: Die Buchse wird gekühlt.', [
        ['Schrumpfverbindung: Das Gehäuse wird erwärmt.', 'Die Gummidichtungen ertragen die Wärme nicht. Das grosse Gehäuse passt auch kaum in einen Ofen.'],
        ['Schrumpfverbindung: Die Buchse wird erwärmt.', 'Erwärmt wird die Buchse grösser. So passt sie gar nicht in die Bohrung.'],
      ]),
      W('b) Nach dem Fügen', p.o[1], 'Die Buchse wird wieder warm, dehnt sich und sitzt fest.', [
        ['Die Buchse wird wieder warm, schrumpft und sitzt fest.', 'Beim Erwärmen dehnt sich Metall. Es schrumpft beim Abkühlen.'],
        ['Die Buchse bleibt kalt und klebt am Gehäuse fest.', 'Sie nimmt die Raumtemperatur an. Sie hält durch die Pressung, nicht durch Kleben.'],
      ]),
    ],
    tipps: () => ['Welches Teil ist klein und verträgt die Temperatur?', 'Kalt = kleiner, warm = grösser.'],
    loesung: () => ['a) Dehnverbindung: Innenteil kühlen. Man wählt sie, wenn das Aussenteil zu gross ist oder keine Wärme verträgt.', 'b) Die Buchse erwärmt sich auf Raumtemperatur, dehnt sich aus und presst gegen die Bohrung.'],
  }),
  // 9) Fügetemperatur (4 P), MW S. 70 und 74, Aufgabe 3.2.8
  task({
    id: 'pvk9', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC}; Abmasse: Normen-Auszug Tab. 106/1; α: Rechenbuch S. 131`,
    title: 'Klausur 9: Fügetemperatur beim Schrumpfen (4 P)',
    gen: () => ({ n: pick([25, 28, 32, 40, 45]), sp: pick([10, 15, 20]), t1: pick([18, 20, 22]) }),
    draw: (p) => B.welleNabe({ zustand: 'erwaermen', dW: `⌀${p.n} s6`, dB: `⌀${p.n} H7`, tW: `${p.t1} °C`, tB: 't = ?' }),
    text: (p) => {
      const w = WELLE[bereich(p.n)].s6, b = BOHRUNG[bereich(p.n)].H7;
      return `Eine Nabe aus unlegiertem Stahl wird auf eine Welle geschrumpft: ${l(`⌀${p.n} H7/s6`)}. Abmasse: H7 = 0 / ${smm(b[1])} mm, s6 = ${smm(w[0])} / ${smm(w[1])} mm. Das Spiel beim Fügen soll ${p.sp} µm betragen. Raumtemperatur ${p.t1} °C, α = ${alphaText(WERKSTOFF.stahl.a)} 1/K. Berechnen Sie a) das grösste Übermass, b) die nötige Durchmesseränderung Δd, c) die Temperaturdifferenz ΔT und d) die Temperatur der Nabe.`;
    },
    asks: (p) => {
      const ug = WELLE[bereich(p.n)].s6[1], r = fuegen({ d1: p.n, ug: ug / 1000, spiel: p.sp / 1000, a: WERKSTOFF.stahl.a, t1: p.t1, art: 'erwaermen' });
      return [
        { k: 'a) grösstes Übermass', unit: 'mm', v: ug / 1000, d: 3, exakt: true }, { k: 'b) Δd', unit: 'mm', v: r.dd, d: 3, exakt: true },
        { k: 'c) ΔT', unit: 'K', v: r.dt, d: 1 }, { k: 'd) Temperatur', unit: '°C', v: r.t2, d: 1 },
      ];
    },
    fehler: (p) => {
      const w = WELLE[bereich(p.n)].s6, ug = w[1] / 1000, a = WERKSTOFF.stahl.a, r = fuegen({ d1: p.n, ug, spiel: p.sp / 1000, a, t1: p.t1, art: 'erwaermen' });
      return [
        { ask: 0, v: uebermass(BOHRUNG[bereich(p.n)].H7, w).k / 1000, msg: 'Das ist das kleinste Übermass. Für das Fügen zählt der ungünstigste Fall: das grösste.' },
        { ask: 1, v: ug, msg: 'Das Spiel beim Fügen fehlt noch.' },
        { ask: 2, v: ug / (a * p.n), msg: 'So wäre die Nabe genau gleich gross wie die Welle. Das Fügespiel fehlt.' },
        { ask: 3, v: r.dt, msg: 'Das ist die Temperaturdifferenz. Die Raumtemperatur kommt noch dazu.' },
      ];
    },
    tipps: () => ['Grösstes Übermass = grösste Welle − kleinste Bohrung.', 'Δd = Übermass + Fügespiel.', 'ΔT = Δd : (α · d_0). Danach die Raumtemperatur dazuzählen.'],
    loesung: (p) => {
      const ug = WELLE[bereich(p.n)].s6[1], a = WERKSTOFF.stahl.a, r = fuegen({ d1: p.n, ug: ug / 1000, spiel: p.sp / 1000, a, t1: p.t1, art: 'erwaermen' });
      return [
        eq('ΔT = Δd : (α · d_0)'),
        `a) ${eq(`grösste Welle − kleinste Bohrung = ${mmT(ug)} − 0 = ${mmT(ug)}`)}`,
        `b) ${eq(`Δd = ${mmT(ug)} + ${mmT(p.sp)} = ${fmt(r.dd, 3)} mm`)}`,
        `c) ${eq(`ΔT = ${fmt(r.dd, 3)} mm : (${alphaText(a)} 1/K · ${p.n} mm) = ${fmt(r.dt, 1)} K`)}`,
        `d) ${eq(`t = ${p.t1} °C + ${fmt(r.dt, 1)} K = ${fmt(r.t2, 1)} °C`)}`,
      ];
    },
  }),
  // 10) Schnappverbindungen und Kühlmittel (3 P), MW S. 69, 71 und 73, Aufgabe 3.2.6
  task({
    id: 'pvk10', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 10: Schnappen und Kühlen (3 P)',
    gen: () => ({ o: ord(3, 3, 3) }),
    text: () => 'a) Welche Eigenschaft des Werkstoffs nutzt eine Schnappverbindung? b) Ist eine Schnappverbindung lösbar? c) Eine Welle wird mit flüssigem Stickstoff gekühlt. Was ist dabei zu beachten?',
    asks: (p) => [
      W('a) Eigenschaft', p.o[0], 'die Elastizität, zum Beispiel von Kunststoff', [
        ['die Härte, zum Beispiel von gehärtetem Stahl', 'Harte, spröde Teile brechen beim Einschnappen. Das Teil muss federn.'],
        ['die Schmelzbarkeit, zum Beispiel von Kunststoff', 'Beim Schnappen wird nichts geschmolzen. Das Teil biegt sich und federt zurück.'],
      ]),
      W('b) Lösbar?', p.o[1], 'Es gibt lösbare und unlösbare Ausführungen.', [
        ['Nein, jede Schnappverbindung ist unlösbar.', 'Viele lassen sich wieder öffnen, zum Beispiel der Deckel eines Batteriefachs.'],
        ['Ja, jede Schnappverbindung ist lösbar.', 'Manche Haken haben eine steile Rückseite. Sie brechen beim Öffnen.'],
      ]),
      W('c) Stickstoff', p.o[2], 'Handschuhe und Schutzbrille tragen, Raum gut lüften', [
        ['dünne Stoffhandschuhe tragen, Fenster geschlossen halten', 'Stoff saugt sich voll und gefriert an. Ohne Lüftung verdrängt der Stickstoff den Sauerstoff.'],
        ['Gefäss dicht verschliessen, Teile von Hand herausnehmen', 'Im dichten Gefäss steigt der Druck, es kann platzen. Blosse Hände erfrieren.'],
      ]),
    ],
    tipps: () => ['Was macht ein Haken, wenn er über die Kante rutscht?', 'Denk an Batteriefach und Kabelbinder.', 'Stickstoff ist sehr kalt und verdrängt die Atemluft.'],
    loesung: () => ['a) Die Elastizität. Das Teil biegt sich beim Fügen und federt zurück. Meist Kunststoff oder Federstahl.', 'b) Beides gibt es: lösbar (Batteriefach) und unlösbar (Kabelbinder).', 'c) Kälteschutzhandschuhe und Schutzbrille tragen, gut lüften, Gefäss nie dicht verschliessen.'],
  }),
]);
