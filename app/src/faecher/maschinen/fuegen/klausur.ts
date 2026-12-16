// Probeklausur «Kleben, Löten, Schweissen» im Stil der Klausuren Maschinentechnik. Der Lehrer baut die Tests aus Machine World (Elias 13.12.):
// darum Fragen entlang MW 3.3 (S. 75–82), 3.4 (S. 83–90) und 3.5 (S. 91–106). Eigene Worte, eigene Werte.
// Lötspalt 0,05 bis 0,2 mm: Tabellenbuch S. 410 und MW S. 84. Temperaturgrenzen 450 und 900 °C: Tabellenbuch S. 410.
// Punkte im Aufgabentitel, total 30 P.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, rfListe, rfLoesung, sauber, vierAus, W, type Aussage } from '../hilfe';
import * as B from './bilder';

const SRC = 'Probeklausur Kleben, Löten, Schweissen (Stil Klausur, nach Machine World 3.3 bis 3.5)';
type X = [string, string];

/** MW S. 75–79. */
const KLEBEN: Aussage[] = [
  ['Kleben ist ein stoffschlüssiges Fügen.', true, 'Der Klebstoff verbindet die Teile. Lösen geht nur durch Zerstören.'],
  ['Eine Klebung leitet den Strom so gut wie eine Lötung.', false, 'Die meisten Klebstoffe isolieren. Lot ist ein Metall und leitet.'],
  ['Durch Kleben kann man verschiedene Werkstoffe verbinden.', true, 'Zum Beispiel Glas mit Metall. Es braucht wenig oder keine Wärme.'],
  ['Eine dicke Klebschicht hält besser als eine dünne.', false, 'Der Klebstoff selbst ist wenig fest. Dünne Schichten halten besser zusammen.'],
  ['Fingerabdrücke auf der Klebefläche schwächen die Klebung.', true, 'Fett verhindert, dass der Klebstoff die Fläche benetzt.'],
  ['Klebungen vertragen höhere Temperaturen als Schweissnähte.', false, 'Klebstoffe sind wenig wärmebeständig. Das ist ein Nachteil.'],
  ['Adhäsion ist die Haftung zwischen Klebstoff und Werkstück.', true, 'Der Zusammenhalt im Klebstoff selbst heisst Kohäsion.'],
  ['Teile aus PTFE lassen sich besonders gut verkleben.', false, 'An PTFE, PE und PP haftet Klebstoff kaum.'],
];

/** Vergleich der drei Verfahren: was trifft zu? */
const VERFAHREN = ['Kleben', 'Löten', 'Schweissen'];
const MERKMAL: [string, number, string][] = [
  ['Der Grundwerkstoff schmilzt an der Fügestelle.', 2, 'Beim Schweissen schmelzen die Teile selbst. Beim Löten schmilzt nur das Lot.'],
  ['Ein geschmolzenes Metall füllt den Spalt. Die Teile schmelzen nicht.', 1, 'Das Lot schmilzt tiefer als die Teile und fliesst in den Spalt.'],
  ['Die Verbindung ist dicht und isoliert elektrisch.', 0, 'Klebstoff leitet Strom und Wärme schlecht. Lot und Schweissgut sind Metalle.'],
  ['Der Verzug durch die Wärme ist am grössten.', 2, 'Beim Schweissen ist die Wärme am höchsten. Die Naht schrumpft beim Abkühlen.'],
  ['Kupferrohre einer Heizung werden dicht und leitend verbunden.', 1, 'Kupferrohre lötet man. Das Lot dringt durch Kapillarwirkung in den Spalt.'],
  ['Eine Glasscheibe wird ohne Hitze in einen Rahmen gefügt.', 0, 'Glas erträgt keine örtliche Hitze. Kleben geht kalt.'],
];

const BRENNER = {
  MAG: { el: 'Ein Draht. Er schmilzt ab.', name: 'Metall-Schutzgasschweissen (MIG/MAG)', ein: 'schnelle, lange Nähte im Stahlbau' },
  WIG: { el: 'Ein Wolframstab. Er schmilzt nicht ab.', name: 'Wolfram-Inertgasschweissen (WIG)', ein: 'saubere Nähte an dünnen Cr-Ni-Blechen' },
  E: { el: 'Ein umhüllter Stab. Er schmilzt ab.', name: 'Lichtbogenhandschweissen', ein: 'Reparaturen im Freien, auch bei Wind' },
} as const;
const BART = ['MAG', 'WIG', 'E'] as const;

const NAHT: [Exclude<B.NahtArt, 'kehl2'>, string, string][] = [
  ['V', 'V-Naht', 'Zwei Bleche liegen stumpf aneinander, die Fuge ist nur oben offen.'],
  ['X', 'X-Naht (Doppel-V-Naht)', 'Zwei Bleche liegen stumpf aneinander, die Fuge ist oben und unten offen.'],
  ['I', 'I-Naht', 'Zwei dünne Bleche liegen stumpf aneinander, die Kanten sind gerade.'],
  ['kehl', 'Kehlnaht', 'Ein Blech steht auf dem anderen. Die Naht füllt die Ecke.'],
];

export const KLAUSUR: Task[] = sauber([
  // 1) Kleben (4 P), MW S. 75–79, Aufgabe 3.3.1
  task({
    id: 'fgk1', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 1: Kleben, richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(KLEBEN) }),
    text: () => 'Beurteilen Sie die Aussagen zum Kleben mit «richtig» oder «falsch».',
    asks: (p) => rfListe(KLEBEN, p.i),
    tipps: () => ['Klebstoff ist ein Kunststoff: Was heisst das für Wärme und Strom?', 'Adhäsion = haften an etwas. Kohäsion = zusammenhalten in sich.'],
    loesung: (p) => rfLoesung(KLEBEN, p.i),
  }),
  // 2) Klebung gestalten (3 P), MW S. 77 und 79, Aufgabe 3.3.2
  task({
    id: 'fgk2', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 2: Klebeverbindung gestalten (3 P)',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.ueberlapp({ art: 'kleben', schaelen: true }),
    loesungsbild: () => B.ueberlapp({ art: 'kleben' }),
    text: () => 'Das Bild zeigt eine Klebung, die sich immer wieder löst. a) Wie wird sie beansprucht? b) Wie gestalten Sie die Verbindung besser? c) Wie bereiten Sie die Flächen vor?',
    asks: (p) => [
      W('a) Beanspruchung', p.o[0], 'auf Schälen', [['auf Abscheren', 'Beim Abscheren zieht die Kraft längs der Klebefläche. Hier hebt sie den Rand ab.'], ['auf Druck', 'Druck presst die Flächen zusammen. Hier werden sie auseinandergezogen.']]),
      W('b) Gestaltung', p.o[1], 'Bleche überlappen, Kraft längs zur Fläche, grosse Fläche', [
        ['Bleche überlappen, Kraft quer zur Fläche, grosse Fläche', 'Quer zur Fläche wirkt Zug oder Schälen. Das erträgt der Klebstoff schlecht.'],
        ['Bleche stumpf stossen, Kraft längs zum Blech, kleine Fläche', 'Am Stumpfstoss ist die Fläche winzig, und die Kraft zieht daran.'],
      ]),
      W('c) Vorbereitung', p.o[2], 'reinigen, entfetten, aufrauen, trocknen', [
        ['reinigen, einölen, polieren, erwärmen', 'Öl verhindert das Haften. Eine polierte Fläche ist kleiner als eine raue.'],
        ['lackieren, aufrauen, anfeuchten, kühlen', 'Auf Lack hält der Klebstoff nur so gut wie der Lack. Die Fläche muss trocken sein.'],
      ]),
    ],
    tipps: () => ['Denk an ein Klebeband: Wie reisst man es am leichtesten ab?', 'Die Kraft soll sich auf die ganze Fläche verteilen.', 'Was stört zwischen Werkstück und Klebstoff?'],
    loesung: () => ['a) Auf Schälen: Die ganze Kraft wirkt am Rand der Klebschicht.', 'b) Überlappen, sodass die Klebung auf Abscherung beansprucht wird. Die Klebefläche gross wählen.', 'c) Grob reinigen, entfetten, aufrauen (schleifen oder bürsten) und trocknen. Danach nicht mehr anfassen.'],
  }),
  // 3) Klebefläche rechnen (3 P), MW S. 82, Aufgabe 3.3.8
  task({
    id: 'fgk3', karte: 'klausur', stufe: 3, familie: 'kette', src: SRC,
    title: 'Klausur 3: Klebefläche berechnen (3 P)',
    gen: () => ({ m: pick([6, 8, 12, 15]), tau: pick([0.05, 0.08, 0.1]), b: pick([12, 15, 20, 25]) }),
    text: (p) => `Ein Firmenschild mit der Masse m = ${p.m} kg wird mit zwei gleichen Klebestreifen an eine Wand geklebt. Die Streifen sind ${l(`b = ${p.b} mm`)} breit. Im Klebstoff darf die Scherspannung höchstens ${fmt(p.tau, 2)} N/mm² sein (Dauerlast). Rechnen Sie mit g = 9,81 m/s². Berechnen Sie a) die Gewichtskraft, b) die nötige Klebefläche und c) die Länge eines Streifens.`,
    asks: (p) => { const F = p.m * 9.81, A = F / p.tau; return [{ k: 'a) F_G', unit: 'N', v: F, d: 1 }, { k: 'b) A', unit: 'mm²', v: A, d: 0 }, { k: 'c) Länge', unit: 'mm', v: A / (2 * p.b), d: 1 }]; },
    fehler: (p) => { const A = (p.m * 9.81) / p.tau; return [
      { ask: 0, v: p.m, msg: 'Das ist die Masse in kg. Die Gewichtskraft ist F_G = m · g.' },
      { ask: 1, v: p.m / p.tau, msg: 'Du hast mit der Masse gerechnet. Nimm die Gewichtskraft.' },
      { ask: 2, v: A / p.b, msg: 'Das ist die Länge für einen einzigen Streifen. Es sind zwei.' },
    ]; },
    tipps: () => ['F_G = m · g.', 'τ = F : A. Stelle nach A um.', 'Die Fläche verteilt sich auf zwei Streifen: A = 2 · b · Länge.'],
    loesung: (p) => {
      const F = p.m * 9.81, A = F / p.tau;
      return [
        eq('A = F_G : τ_zul'),
        `a) ${eq(`${f('F_G')} = m · g = ${p.m} kg · 9,81 m/s² = ${fmt(F, 1)} N`)}`,
        `b) ${eq(`A = ${fmt(F, 1)} N : ${fmt(p.tau, 2)} N/mm² = ${fmt(A, 0)} mm²`)}`,
        `c) ${eq(`A : (2 · b) = ${fmt(A, 0)} mm² : (2 · ${p.b} mm) = ${fmt(A / (2 * p.b), 1)} mm`)}`,
      ];
    },
  }),
  // 4) Löten (3 P), MW S. 84 und 87, Aufgabe 3.4.3
  task({
    id: 'fgk4', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 4: Lötverfahren und Flussmittel (3 P)',
    gen: () => ({ i: pick([0, 1, 2]), o: ord(3, 3, 3) }),
    text: (p) => `Eine Lötung hat eine Arbeitstemperatur von ${[230, 720, 1050][p.i]} °C. a) Welches Lötverfahren ist das? b) Welche Aufgaben hat das Flussmittel? c) Was machen Sie nach dem Löten mit den Flussmittelresten?`,
    asks: (p) => {
      const V: X[] = [['Weichlöten', 'Weichlöten geht bis 450 °C.'], ['Hartlöten', 'Hartlöten liegt über 450 °C, bis etwa 900 °C.'], ['Hochtemperaturlöten', 'Hochtemperaturlöten liegt über 900 °C, im Vakuum oder unter Schutzgas.']];
      return [
        W('a) Verfahren', p.o[0], V[p.i][0], V.filter((_, j) => j !== p.i)),
        W('b) Flussmittel', p.o[1], 'Es löst Oxide und verhindert neue Oxide.', [
          ['Es füllt den Spalt und verbindet die Teile.', 'Das macht das Lot. Das Flussmittel wird dabei verdrängt.'],
          ['Es kühlt die Lötstelle und härtet das Lot.', 'Das Flussmittel kühlt nicht. Es macht die Fläche sauber.'],
        ]),
        W('c) Reste', p.o[2], 'entfernen, denn sie sind aggressiv und fördern Rost', [
          ['stehen lassen, denn sie schützen die Naht vor Rost', 'Umgekehrt: Viele Flussmittel greifen das Metall an.'],
          ['von Hand verreiben, denn sie pflegen die Oberfläche', 'Flussmittel ätzt. Es darf nicht auf die Haut kommen.'],
        ]),
      ];
    },
    tipps: () => ['Die Grenzen liegen bei 450 °C und 900 °C.', 'Auf einer Oxidschicht perlt das Lot ab.', 'Flussmittel ist ätzend.'],
    loesung: (p) => [`a) ${['Weichlöten (unter 450 °C)', 'Hartlöten (450 bis 900 °C)', 'Hochtemperaturlöten (über 900 °C)'][p.i]}.`, 'b) Das Flussmittel entfernt Metalloxide, verhindert neue Oxide und hilft dem Lot beim Benetzen.', 'c) Reste entfernen. Sie greifen das Metall an und dürfen nicht auf die Haut.'],
  }),
  // 5) Lötspalt (3 P), MW S. 84–85; TB S. 410
  task({
    id: 'fgk5', karte: 'klausur', stufe: 2, familie: 'umgekehrt', src: `${SRC}; Lötspalt: TB S. 410`,
    title: 'Klausur 5: Lötspalt und Kapillarwirkung (3 P)',
    gen: () => ({ d: pick([8, 14, 16, 20, 28]), s: pick([0.08, 0.1, 0.12, 0.15]), o: ord(3, 3) }),
    draw: () => B.kapillar(),
    loesungsbild: () => B.kapillar({ namen: true }),
    text: (p) => `Das Bild zeigt flüssiges Lot in einem engen und in einem breiten Spalt. a) Was zieht das Lot im engen Spalt hoch? b) Ein Rohr mit ${l(`⌀${p.d} mm`)} wird in eine Muffe gelötet. Der Spalt soll rundum ${l(`${fmt(p.s, 2)} mm`)} breit sein. Welchen Durchmesser braucht die Muffe innen? c) Was geschieht, wenn der Spalt 0,5 mm breit ist?`,
    asks: (p) => [
      W('a) Ursache', p.o[0], 'die Kapillarwirkung', [['die Schwerkraft', 'Die Schwerkraft zieht das Lot nach unten, nicht nach oben.'], ['die Kohäsion im Klebstoff', 'Kohäsion gehört zum Kleben. Hier fliesst Metall in einen Spalt.']]),
      { k: 'b) Durchmesser Muffe', unit: 'mm', v: p.d + 2 * p.s, d: 2, exakt: true },
      W('c) Spalt 0,5 mm', p.o[1], 'Das Lot füllt den Spalt nicht, die Lötung wird schwach.', [
        ['Das Lot füllt den Spalt besser, die Lötung wird stark.', 'In einem breiten Spalt ist die Kapillarwirkung klein. Dickes Lot hält schlechter.'],
        ['Das Lot wird zu heiss, der Grundwerkstoff schmilzt.', 'Die Spaltbreite ändert die Temperatur nicht. Der Grundwerkstoff schmilzt nie.'],
      ]),
    ],
    fehler: (p) => [{ ask: 1, v: p.d + p.s, msg: 'Der Spalt ist rundum da, also links und rechts. Rechne zweimal s dazu.' }, { ask: 1, v: p.d - 2 * p.s, msg: 'Das Rohr steckt in der Muffe. Die Muffe muss grösser sein.' }],
    tipps: () => ['Denk an Wasser, das in einem dünnen Röhrchen steigt.', 'Im Durchmesser zählt der Spalt zweimal.', 'Gut sind 0,05 bis 0,2 mm.'],
    loesung: (p) => [eq('D = d + 2 · s'), 'a) Die Kapillarwirkung. Je enger der Spalt, desto höher steigt das Lot.', `b) ${eq(`D = ${p.d} mm + 2 · ${fmt(p.s, 2)} mm = ${fmt(p.d + 2 * p.s, 2)} mm`)}`, 'c) Bei 0,5 mm ist die Kapillarwirkung zu klein. Günstig sind 0,05 bis 0,2 mm.'],
  }),
  // 6) Verfahren vergleichen (3 P), MW S. 75, 83 und 91, Aufgabe 3.4.1
  task({
    id: 'fgk6', karte: 'klausur', stufe: 2, familie: 'waswaere', src: SRC,
    title: 'Klausur 6: Kleben, Löten oder Schweissen? (3 P)',
    gen: () => ({ i: mischen([...MERKMAL.keys()]).slice(0, 3) }),
    text: () => 'Ordnen Sie jeder Aussage das passende Verfahren zu.',
    asks: (p) => p.i.map((i, n) => ({ kind: 'choice' as const, k: `${'abc'[n]}) ${MERKMAL[i][0]}`, opts: VERFAHREN, a: MERKMAL[i][1], why: VERFAHREN.map((_, j) => (j === MERKMAL[i][1] ? undefined : MERKMAL[i][2])) })),
    tipps: () => ['Was schmilzt: nichts, nur der Zusatz oder auch das Werkstück?', 'Metall leitet, Kunststoff isoliert.'],
    loesung: (p) => p.i.map((i, n) => `${'abc'[n]}) ${VERFAHREN[MERKMAL[i][1]]}. ${MERKMAL[i][2]}`),
  }),
  // 7) Lichtbogenschweissen (3 P), MW S. 95–98
  task({
    id: 'fgk7', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 7: Schweissverfahren im Bild (3 P)',
    gen: () => ({ a: pick([...BART]), o: ord(3, 3, 3) }),
    draw: (p) => B.brenner({ art: p.a }),
    loesungsbild: (p) => B.brenner({ art: p.a, namen: true }),
    text: () => 'Das Bild zeigt ein Lichtbogenschweissen. a) Was für eine Elektrode hat es? b) Wie heisst das Verfahren? c) Wo setzt man es ein?',
    asks: (p) => {
      const z = BRENNER[p.a], rest = BART.filter((x) => x !== p.a).map((x) => BRENNER[x]);
      return [
        W('a) Elektrode', p.o[0], z.el, rest.map((x) => [x.el, `So ist es beim Verfahren ${x.name}.`] as X)),
        W('b) Verfahren', p.o[1], z.name, rest.map((x) => [x.name, `Dort gilt: ${x.el}`] as X)),
        W('c) Einsatz', p.o[2], z.ein, rest.map((x) => [x.ein, `Das passt zum Verfahren ${x.name}.`] as X)),
      ];
    },
    tipps: () => ['Gibt es eine Gasdüse? Kommt der Zusatz aus der Mitte oder von der Seite?', 'W im Namen heisst Wolfram. Wolfram schmilzt erst bei sehr hoher Temperatur.', 'Wind bläst Schutzgas weg. Welches Verfahren braucht keine Gasflasche?'],
    loesung: (p) => { const z = BRENNER[p.a]; return [`a) ${z.el}`, `b) ${z.name}.`, `c) Zum Beispiel: ${z.ein}.`]; },
  }),
  // 8) Nahtarten (2 P), MW S. 93 und 106, Aufgabe 3.5.10
  task({
    id: 'fgk8', karte: 'klausur', stufe: 1, familie: 'bild', src: SRC,
    title: 'Klausur 8: Nahtart und Stoss (2 P)',
    gen: () => ({ i: pick([0, 1, 2, 3]), o: ord(4) }),
    draw: (p) => B.nahtQuer({ art: NAHT[p.i][0], t: NAHT[p.i][0] === 'I' ? 4 : NAHT[p.i][0] === 'X' ? 16 : 10, s: 2, alpha: 60, a: 5, lab: {}, ohneName: true }),
    text: () => 'Das Bild zeigt eine Schweissnaht im Querschnitt. a) Wie heisst die Nahtart? b) Welcher Schweissstoss ist es?',
    asks: (p) => {
      const t = NAHT[p.i][0] === 'kehl' ? 2 : 0;
      return [
        W('a) Nahtart', p.o[0], NAHT[p.i][1], NAHT.filter((_, j) => j !== p.i).map((x) => [x[1], `${x[1]}: ${x[2]}`] as X)),
        { kind: 'choice', k: 'b) Stoss', opts: ['Stumpfstoss', 'Überlappstoss', 'T-Stoss'], a: t, why: ['Beim Stumpfstoss liegen die Bleche in einer Ebene, Kante an Kante.', 'Beim Überlappstoss liegen die Bleche aufeinander.', 'Beim T-Stoss steht ein Blech auf dem anderen.'].map((x, j) => (j === t ? undefined : x)) },
      ];
    },
    tipps: () => ['Der Name der Naht kommt von der Form der Fuge.', 'Liegen die Bleche in einer Ebene oder stehen sie im Winkel?'],
    loesung: (p) => [`a) ${NAHT[p.i][1]}. ${NAHT[p.i][2]}`, `b) ${NAHT[p.i][0] === 'kehl' ? 'T-Stoss: Ein Blech steht auf dem anderen.' : 'Stumpfstoss: Die Bleche liegen in einer Ebene.'}`],
  }),
  // 9) Sicherheit (3 P), MW S. 94–95
  task({
    id: 'fgk9', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 9: Sicher schweissen (3 P)',
    gen: () => ({ o: ord(3, 3, 3) }),
    text: () => 'a) Warum muss man beim Lichtbogenschweissen auch die Haut bedecken? b) Wie stellt man Gasflaschen richtig auf? c) Warum schweisst man nicht direkt mit der Netzspannung?',
    asks: (p) => [
      W('a) Haut bedecken', p.o[0], 'Der Lichtbogen sendet UV-Strahlung aus. Sie verbrennt die Haut.', [
        ['Das Schutzgas ist stark ätzend. Es zerstört die Haut.', 'Argon und Kohlendioxid ätzen nicht. Gefährlich ist die Strahlung.'],
        ['Der Lichtbogen lädt die Haut auf. Sie wird elektrisch leitend.', 'Die Haut lädt sich nicht auf. Gefährlich sind Strahlung und Spritzer.'],
      ]),
      W('b) Gasflaschen', p.o[1], 'gegen Umfallen sichern, vor Stoss und Wärme schützen', [
        ['liegend stapeln, nahe an die Schweissstelle schieben', 'Bei der Schweissstelle werden die Flaschen heiss. Man sichert sie stehend.'],
        ['frei hinstellen, Ventile mit Öl leichtgängig machen', 'Öl und Sauerstoff können sich entzünden. Eine freie Flasche fällt leicht um.'],
      ]),
      W('c) Netzspannung', p.o[2], '230 V sind lebensgefährlich. Schweissgeräte liefern eine kleine Spannung.', [
        ['230 V sind zu schwach. Schweissgeräte liefern eine grössere Spannung.', 'Umgekehrt: Das Gerät senkt die Spannung und erhöht die Stromstärke.'],
        ['230 V sind zu teuer. Schweissgeräte brauchen weniger Energie.', 'Es geht nicht um die Kosten, sondern um die Sicherheit und die Stromstärke.'],
      ]),
    ],
    tipps: () => ['Denk an einen Sonnenbrand.', 'Was passiert, wenn eine volle Flasche umfällt und das Ventil abbricht?', 'Schweissen braucht viel Strom, aber nur wenig Spannung.'],
    loesung: () => ['a) Der Lichtbogen erzeugt starke UV- und Wärmestrahlung. Darum Schutzschirm, Handschuhe und geschlossene Kleidung.', 'b) Flaschen stehend sichern (Kette), vor Stoss, Wärme und Frost schützen. Ventile nie ölen.', 'c) Das Schweissgerät macht aus der hohen Netzspannung eine kleine Spannung mit hoher Stromstärke.'],
  }),
  // 10) Verzug (3 P), MW S. 98–99 und 105, Aufgabe 3.5.9
  task({
    id: 'fgk10', karte: 'klausur', stufe: 3, familie: 'begruenden', src: SRC,
    title: 'Klausur 10: Verzug beim Schweissen (3 P)',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.verzug(),
    loesungsbild: () => B.verzug({ reihe: ['innen', 'aussen', 'gerade'], namen: true }),
    text: () => 'Zwei Bleche wurden von oben mit einer V-Naht verbunden. a) Was passiert beim Abkühlen? b) Wie kann man das Schweissteil besser gestalten? c) Welches Verfahren gibt am wenigsten Verzug?',
    asks: (p) => [
      W('a) Abkühlen', p.o[0], 'Die Naht schrumpft oben stärker. Die Enden heben sich.', [
        ['Die Naht dehnt sich oben stärker. Die Enden senken sich.', 'Beim Abkühlen wird Metall kleiner, nicht grösser.'],
        ['Die Naht schrumpft überall gleich. Die Bleche bleiben eben.', 'Die V-Naht ist oben breiter als unten. Oben schrumpft darum mehr Schweissgut.'],
      ]),
      W('b) Gestaltung', p.o[1], 'X-Naht: abwechselnd von beiden Seiten schweissen', [
        ['V-Naht: grösserer Winkel und mehr Schweissgut', 'Mehr Schweissgut schrumpft stärker. Der Verzug wird grösser.'],
        ['V-Naht: alle Lagen nacheinander von oben schweissen', 'Dann schrumpft jede Lage auf der gleichen Seite. Der Verzug wächst.'],
      ]),
      W('c) Verfahren', p.o[2], 'Laserstrahlschweissen', [
        ['Gasschmelzschweissen', 'Die Flamme erwärmt eine grosse Fläche. Das gibt viel Verzug.'],
        ['Lichtbogenhandschweissen', 'Der Lichtbogen bringt viel mehr Wärme ins Blech als ein feiner Laserstrahl.'],
      ]),
    ],
    tipps: () => ['Die V-Naht ist oben breit und unten schmal.', 'Wenn beide Seiten gleich stark ziehen, bleibt das Blech gerade.', 'Wenig Wärme ins Werkstück = wenig Verzug.'],
    loesung: () => ['a) Oben ist mehr Schweissgut. Es schrumpft stärker und zieht die Enden hoch: Bild A (Winkelverzug).', 'b) X-Naht von beiden Seiten: Die Schrumpfungen heben sich fast auf. Es braucht auch weniger Schweissgut.', 'c) Laserstrahlschweissen: schmale Naht, hohe Geschwindigkeit, wenig Wärme.'],
  }),
]);
