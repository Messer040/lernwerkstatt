// Buchaufgaben Machine World 4.1.1 bis 4.1.8 (S. 110–114) als eigene Aufgaben. Eigene Worte und Bilder, Buchbeispiele übernommen.
// 4.1.2, 4.1.3 und 4.1.4 stehen schon als w23, w25 und w24 in `mw-lager/aufgaben.ts`. Hier: 4.1.1, 4.1.5, 4.1.6, 4.1.7, 4.1.8.
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { mische } from '../getriebearten/aufgaben';
import { ord, RF, rfListe, rfLoesung, sauber, vierAus, W, type Aussage } from '../hilfe';
import * as B from './bilder';

const mw = (nr: string) => `nach Machine World, Aufgabe ${nr}`;
const ABC = ['A', 'B', 'C'];
const FALL = ['Belastungsfall I (statisch)', 'Belastungsfall II (dynamisch schwellend)', 'Belastungsfall III (dynamisch wechselnd)'];
const FALL_KURZ = ['Die Kraft bleibt gleich gross.', 'Die Kraft schwankt zwischen null und einem Höchstwert, immer in dieselbe Richtung.', 'Die Kraft wechselt zwischen einem positiven und einem negativen Höchstwert.'];

/** Länge der Gelenkwelle zwischen den Gelenken (Pythagoras). */
const lang = (a: number, h: number) => Math.hypot(a, h);

/** MW 4.1.8: mögliche Ursachen für einen Anriss am Übergang zum Zapfen. */
const RISS: Aussage[] = [
  ['Der Übergang zum Zapfen hat keinen oder einen zu kleinen Radius.', true, 'Die scharfe Ecke ist eine Kerbe. Dort drängen sich die Kraftlinien, die Spannung hat eine Spitze.'],
  ['Die Oberfläche am Übergang ist rau, mit tiefen Drehriefen.', true, 'Jede Riefe wirkt wie eine kleine Kerbe. Der Lehrer verlangt diesen Punkt (Klausur 1, Nr. 14).'],
  ['Die Welle dreht unter Last: Die Biegung wechselt bei jeder Umdrehung (Fall III).', true, 'Viele Lastwechsel ermüden den Werkstoff. An der Kerbe beginnt dann ein Dauerbruch.'],
  ['Der Radius am Übergang ist zu gross.', false, 'Ein grosser Radius lenkt den Kraftfluss sanft um. Er senkt die Spannungsspitze.'],
  ['Die Oberfläche ist zu fein geschliffen.', false, 'Eine feine Oberfläche hat keine Riefen. Sie ist besser gegen Anrisse.'],
  ['Die Welle überträgt kein Drehmoment, darum ist sie eine Achse.', false, 'Das hat mit dem Riss nichts zu tun. Auch Achsen können am Übergang einreissen.'],
];

export const AUFGABEN_MW41: Task[] = sauber([
  // ---------------- 4.1.1 Belastungskurven
  task({
    id: 'w34', karte: 'belastung', stufe: 1, familie: 'bild', src: mw('4.1.1'),
    title: 'Belastungskurven zuordnen',
    gen: () => ({ r: mische(3).map((i) => (i + 1) as 1 | 2 | 3), o: ord(3) }),
    draw: (p) => B.dreiLastfaelle(p.r),
    text: () => 'Im Buch zeichnest du die Kraft über der Zeit für die drei Belastungsfälle selbst ein. Hier sind die drei Kurven schon gezeichnet. a) bis c) Welches Diagramm gehört zu welchem Fall? d) Welches Beispiel nennt das Buch für Fall II?',
    asks: (p) => [
      ...[1, 2, 3].map((f, n) => ({
        kind: 'choice' as const, k: `${'abc'[n]}) ${FALL[f - 1]}`, opts: ABC, a: p.r.indexOf(f as 1 | 2 | 3),
        why: p.r.map((g) => (g === f ? undefined : `Diagramm ${ABC[p.r.indexOf(g)]} zeigt ${FALL[g - 1]}: ${FALL_KURZ[g - 1]}`)),
      })),
      W('d) Beispiel Fall II', p.o[0], 'Feststehende Achse am Velo-Vorderrad', [
        ['Säule, die auf Druck belastet ist', 'Die Säule ist das Beispiel für Fall I: Die Last bleibt gleich.'],
        ['Umlaufende Achse am Güterwagen', 'Die umlaufende Achse ist das Beispiel für Fall III: Jede Stelle wird abwechselnd gezogen und gedrückt.'],
      ]),
    ],
    tipps: () => ['Geht die Kurve unter die Nulllinie? Dann wechselt die Richtung.', 'Bleibt die Kurve oben auf gleicher Höhe? Dann ist die Last ruhend.', 'Die feststehende Achse dreht nicht. Die Last kommt und geht, aber immer von oben.'],
    loesung: (p) => [
      ...[1, 2, 3].map((f, n) => `${'abc'[n]}) ${FALL[f - 1]}: Diagramm ${ABC[p.r.indexOf(f as 1 | 2 | 3)]}. ${FALL_KURZ[f - 1]}`),
      'd) Feststehende Achse am Velo-Vorderrad. Beispiele im Buch: Fall I Säule auf Druck, Fall II feststehende Achse, Fall III umlaufende Achse oder Welle (Güterwagen).',
    ],
    loesungsbild: (p) => B.dreiLastfaelle(p.r, { namen: true }),
  }),

  // ---------------- 4.1.5 Unterschied Welle und Achse
  task({
    id: 'w35', karte: 'grund', stufe: 1, familie: 'bild', src: mw('4.1.5'),
    title: 'Wodurch unterscheiden sich Welle und Achse?',
    gen: () => ({ t: pick(['welle', 'fest', 'umlauf'] as B.Szene[]), o: ord(3, 3, 3, 3) }),
    draw: (p) => B.szene(p.t),
    text: () => 'Beantworte die Buchfrage in drei Teilen: a) der Unterschied, b) die Beanspruchung einer Welle, c) die Beanspruchung einer Achse. d) Was zeigt das Bild?',
    asks: (p) => {
      const art = { welle: 'Welle', fest: 'Feststehende Achse', umlauf: 'Umlaufende Achse' }[p.t];
      const grund = { welle: 'Der Motor treibt das Teil an, es gibt das Drehmoment an die Riemenscheibe weiter.', fest: 'Das Teil steht still, das Rad dreht lose darauf.', umlauf: 'Das Teil dreht mit den Rädern, treibt aber nichts an.' }[p.t];
      return [
        W('a) Unterschied', p.o[0], 'Die Welle überträgt ein Drehmoment, die Achse nicht', [
          ['Die Welle dreht sich, die Achse steht immer still', 'Es gibt auch umlaufende Achsen. Sie drehen, übertragen aber kein Drehmoment.'],
          ['Die Welle ist dünner und länger als die Achse', 'Die Abmessungen sagen nichts. Es zählt, ob ein Drehmoment weitergeleitet wird.'],
        ]),
        W('b) Welle', p.o[1], 'Torsion und Biegung', [['Vorwiegend Biegung', 'Das gilt für die Achse. Die Welle wird zusätzlich verdreht (Torsion).'], ['Nur Torsion', 'Räder, Riemen und das Eigengewicht biegen die Welle auch.']]),
        W('c) Achse', p.o[2], 'Vorwiegend Biegung', [['Torsion und Biegung', 'Die Achse überträgt kein Drehmoment. Darum keine Torsion.'], ['Nur Druck', 'Die Kräfte wirken quer zur Achse. Das gibt Biegung.']]),
        W('d) Teil im Bild', p.o[3], art, (['Welle', 'Feststehende Achse', 'Umlaufende Achse'].filter((x) => x !== art)).map((x) => [x, grund] as [string, string])),
      ];
    },
    tipps: () => ['Die Frage ist nicht, ob das Teil dreht.', 'Die Frage ist, ob es ein Drehmoment weiterleitet.', 'Drehmoment heisst Torsion.'],
    loesung: () => [
      'a) Wellen übertragen ein Drehmoment, Achsen nicht. Achsen tragen nur.',
      'b) Wellen werden auf Torsion und Biegung beansprucht, immer dynamisch wechselnd.',
      'c) Achsen werden vorwiegend auf Biegung beansprucht. Feststehende Achsen statisch oder schwellend, umlaufende Achsen wechselnd.',
      'd) Siehe Bild: Frage dich, ob ein Drehmoment weitergeht und ob das Teil dreht.',
    ],
  }),

  // ---------------- 4.1.6 Hohlwelle
  task({
    id: 'w36', karte: 'arten', stufe: 2, familie: 'bild', src: mw('4.1.6'),
    title: 'Warum Hohlwellen statt Vollwellen?',
    gen: () => ({ o: ord(3, 3), w: pick([0, 1]) }),
    draw: () => B.spannungsVerlauf(),
    text: () => 'Das Bild zeigt, wie gross die Torsionsspannung im Querschnitt ist. a) Wo ist die Spannung am grössten? b) Warum nimmt man darum oft eine Hohlwelle? c) Beurteile die Aussage.',
    asks: (p) => [
      W('a) grösste Spannung', p.o[0], 'Am Rand, aussen am Umfang', [['In der Mitte, auf der Achse', 'In der Mitte ist die Spannung null. Dort verdreht sich der Werkstoff nicht.'], ['Überall gleich gross', 'Die Spannung wächst von der Mitte zum Rand. Das zeigt das Dreieck im Bild.']]),
      W('b) Grund', p.o[1], 'Viel leichter, nur wenig weniger fest', [['Viel fester bei gleichem Aussendurchmesser', 'Mit Bohrung ist sie etwas weniger fest, nicht fester.'], ['Billiger, weil weniger Arbeit', 'Das Bohren kostet zusätzliche Arbeit.']]),
      p.w
        ? RF('c) «Durch eine Hohlwelle kann man Kabel, Öl oder Stangenmaterial führen.»', true, 'Doch: Die Bohrung schafft Platz. Bei Drehmaschinen läuft das Stangenmaterial durch die hohle Spindel.')
        : RF('c) «Der Werkstoff in der Mitte trägt bei Torsion am meisten.»', false, 'In der Mitte ist die Spannung null. Der Werkstoff innen trägt kaum mit.'),
    ],
    tipps: () => ['Schau auf das Dreieck neben dem Kreis.', 'Wo das Dreieck schmal ist, arbeitet der Werkstoff wenig.', 'Was passiert, wenn man diesen Werkstoff weglässt?'],
    loesung: (p) => [
      'a) Am Rand. In der Mitte ist die Torsionsspannung null.',
      'b) Der Werkstoff innen trägt kaum mit. Lässt man ihn weg, wird die Welle viel leichter, die Festigkeit sinkt nur wenig.',
      p.w ? 'c) Richtig. Ein weiterer Vorteil der Hohlwelle.' : 'c) Falsch. Innen trägt der Werkstoff am wenigsten.',
      'Rechnen: Hohlwelle statt Vollwelle (w12) mit W = π · (D⁴ − d⁴) : (32 · D).',
    ],
  }),

  // ---------------- 4.1.7 Teleskopstück
  task({
    id: 'w37', karte: 'arten', stufe: 3, familie: 'kette', src: `Kreativ · ${mw('4.1.7')} (mit Pythagoras)`,
    title: 'Teleskopstück: wie viel Längenänderung?',
    gen: () => {
      const h1 = pick([80, 100, 120, 150]);
      return { a: pick([900, 1000, 1200, 1500]), h1, h2: h1 + pick([100, 120, 150, 200]), o: ord(3) };
    },
    draw: (p) => B.gelenkwelleHub({ a: `a = ${p.a}`, h1: `h₁ = ${p.h1}`, h2: `h₂ = ${p.h2}` }),
    text: (p) => `Eine Gelenkwelle führt vom Getriebe zur Hinterachse. Die Gelenke liegen waagrecht ${l(`a = ${p.a} mm`)} auseinander. Ausgefedert liegt das hintere Gelenk ${l(`h₁ = ${p.h1} mm`)} tiefer, eingefedert ${l(`h₂ = ${p.h2} mm`)} tiefer. a) Abstand der Gelenke ausgefedert? b) Abstand eingefedert? c) Wie viel muss das Teleskopstück ausgleichen? d) Warum hat eine Gelenkwelle meistens ein Teleskopstück?`,
    asks: (p) => {
      const L1 = lang(p.a, p.h1), L2 = lang(p.a, p.h2);
      return [
        { k: 'a) L₁', unit: 'mm', v: L1, d: 1, tol: 0.05 / L1 },
        { k: 'b) L₂', unit: 'mm', v: L2, d: 1, tol: 0.05 / L2 },
        { k: 'c) ΔL', unit: 'mm', v: L2 - L1, d: 1, tol: 0.1 / (L2 - L1) },
        W('d) Grund', p.o[0], 'Beim Ein- und Ausfedern ändert sich der Abstand der Gelenke', [
          ['Beim Ein- und Ausfedern ändert sich nur der Winkel der Welle', 'Den Winkel gleichen die Gelenke aus. Der Abstand ändert sich auch, das zeigt die Rechnung.'],
          ['Die Welle dehnt sich im Betrieb durch die Motorwärme', 'Die Wärmedehnung ist viel kleiner als die Änderung durch das Einfedern.'],
        ]),
      ];
    },
    fehler: (p) => {
      const L1 = lang(p.a, p.h1), L2 = lang(p.a, p.h2);
      return [
        { ask: 0, v: p.a + p.h1, msg: 'Die Strecken stehen rechtwinklig. Nicht addieren, sondern Pythagoras: L = √(a² + h²).' },
        { ask: 2, v: p.h2 - p.h1, msg: 'Das ist der Federweg. Die Welle wird nur um L₂ − L₁ länger, das ist viel weniger.' },
        { ask: 2, v: L2 + L1, msg: 'Gesucht ist der Unterschied: ΔL = L₂ − L₁.' },
      ];
    },
    tipps: (p) => ['Die Welle ist die Hypotenuse eines rechtwinkligen Dreiecks.', `L₁ = √(${p.a}² + ${p.h1}²)`, 'ΔL = L₂ − L₁. Genau diese Länge muss das Teleskopstück ausgleichen.'],
    loesung: (p) => {
      const L1 = lang(p.a, p.h1), L2 = lang(p.a, p.h2);
      return [
        eq('L = √(a² + h²)'),
        `a) ${eq(`L₁ = √((${p.a} mm)² + (${p.h1} mm)²) = ${fmt(L1, 1)} mm`)}`,
        `b) ${eq(`L₂ = √((${p.a} mm)² + (${p.h2} mm)²) = ${fmt(L2, 1)} mm`)}`,
        `c) ${eq(`ΔL = L₂ − L₁ = ${fmt(L2, 1)} mm − ${fmt(L1, 1)} mm = ${fmt(L2 - L1, 1)} mm`)}`,
        'd) Die Gelenke gleichen den Winkel aus, das Teleskopstück (Schiebestück) die Länge. Ohne Teleskopstück würde die Welle Gelenke und Lager axial drücken und ziehen.',
      ];
    },
    loesungsbild: (p) => B.gelenkwelleHub({ a: `a = ${p.a}`, h1: `h₁ = ${p.h1}`, h2: `h₂ = ${p.h2}`, L1: `L₁ = ${fmt(lang(p.a, p.h1), 1)}`, L2: `L₂ = ${fmt(lang(p.a, p.h2), 1)}` }),
  }),

  // ---------------- 4.1.8 Anriss am Zapfen
  task({
    id: 'w38', karte: 'belastung', stufe: 2, familie: 'bild', src: mw('4.1.8'),
    title: 'Welle beim Zapfen eingerissen: Ursachen',
    gen: () => ({ i: vierAus(RISS), o: ord(3) }),
    draw: () => B.zapfenAnriss(),
    text: () => 'Eine Welle ist beim Übergang zum Zapfen eingerissen (Bild und Detail). a) bis d) Ist das eine mögliche Ursache? e) Wie verhinderst du den Riss bei der neuen Welle?',
    asks: (p) => [
      ...rfListe(RISS, p.i),
      W('e) Abhilfe', p.o[0], 'Grosser Radius am Übergang und feine Oberfläche', [
        ['Scharfe Kante am Übergang und eine Nut daneben', 'Kante und Nut sind Kerben. Sie machen die Spannungsspitze grösser.'],
        ['Den Zapfen dünner drehen, damit er federt', 'Ein dünnerer Zapfen hat eine grössere Spannung.'],
      ]),
    ],
    tipps: () => ['Ein Riss nach langer Zeit ist ein Ermüdungsriss (Dauerbruch).', 'Er beginnt an einer Kerbe. Was wirkt hier alles als Kerbe?', 'In der Klausur gab es volle Punkte nur mit allen Ursachen: Radius, Oberfläche, Wechselbiegung.'],
    loesung: (p) => [
      ...rfLoesung(RISS, p.i),
      'e) Übergang mit möglichst grossem Radius, Oberfläche fein drehen oder schleifen.',
      'Vollständige Antwort zu 4.1.8: Kerbwirkung am Übergang ohne Radius, schlechte Oberflächenqualität, wechselnde Biegung → Spannungsspitze → Ermüdungsriss.',
    ],
  }),
]);
