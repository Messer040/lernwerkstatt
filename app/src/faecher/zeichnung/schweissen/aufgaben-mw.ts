// Schweissnähte bemassen nach Machine World S. 366 (9.6.13). Eigenes Teil, eigene Masse.
// Prozessnummern: TB S. 398: 111 Lichtbogenhand, 131 MIG, 135 MAG, 141 WIG. Symbole: Buch S. 127–129.
import { task, type Task } from '../../../core/types';
import { mischen, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { konsole, vierAngaben, type Angabe } from './bilder';

const VERF: Record<string, string> = { 111: 'Lichtbogenhandschweissen', 131: 'MIG-Schweissen', 135: 'MAG-Schweissen', 141: 'WIG-Schweissen' };
const NR = Object.keys(VERF);
const reihen = (n: number) => [...Array(n)].map(() => mische(6));
type Opt = Angabe & { why?: string };

function angaben(a: number, beide: boolean, nr: string): Opt[] {
  const gut: Opt = { mass: `a${a}`, seite: beide ? 'beide' : 'pfeil', ringsum: !beide, nr };
  const falschNr = pick(NR.filter((x) => x !== nr));
  return [gut,
    { ...gut, nr: falschNr, why: `${falschNr} ist ${VERF[falschNr]}. Verlangt ist ${VERF[nr]}: ${nr}.` },
    { ...gut, mass: `z${a}`, why: 'z ist die Schenkellänge. Verlangt ist die Nahtdicke, also a.' },
    beide
      ? { ...gut, seite: 'pfeil', why: 'Hier gibt es nur eine Naht auf der Pfeilseite. Verlangt sind beide Seiten: Dreieck über und unter der Bezugslinie.' }
      : { ...gut, ringsum: false, why: 'Der Kreis am Knick fehlt. Ohne Kreis läuft die Naht nicht ringsum.' },
  ];
}

export const AUFGABEN_MW: Task[] = [
  task({
    id: 'sw24', karte: 'bemassung', stufe: 2, familie: 'umgekehrt', title: 'Welche Schweissangabe gehört dazu?',
    src: 'nach Machine World S. 366 (9.6.13); Buch S. 127–129; TB S. 398',
    gen: () => {
      const a = pick([3, 4, 5, 6, 8, 10]), beide = pick([true, false]), nr = pick(NR);
      return { a, beide, nr, q: mischen(angaben(a, beide, nr)) };
    },
    draw: (p) => vierAngaben(p.q),
    text: (p) => `Verlangt: <b>Kehlnaht, Nahtdicke ${p.a} mm, ${p.beide ? 'auf beiden Seiten' : 'ringsum'}, ${VERF[p.nr]}</b>. Welche Angabe ist richtig?`,
    asks: (p) => [{ kind: 'choice' as const, k: 'Richtige Angabe', opts: ['A', 'B', 'C', 'D'], a: p.q.findIndex((x: Opt) => !x.why), why: p.q.map((x: Opt) => x.why) }],
    tipps: () => ['Prüfe nacheinander: Mass, Seite, ringsum, Prozessnummer.', 'a = Nahtdicke, z = Schenkellänge. Kreis am Knick = ringsum. Dreieck oben und unten = beide Seiten.', 'Prozessnummern: 111 Lichtbogenhand, 131 MIG, 135 MAG, 141 WIG.'],
    loesung: (p) => p.q.map((x: Opt, i: number) => `${'ABCD'[i]}: ${x.why ? `falsch. ${x.why}` : '<b>richtig</b>.'}`),
  }),

  task({
    id: 'sw25', karte: 'bemassung', stufe: 3, familie: 'bild', title: 'Konsole: Schweissnähte bemassen',
    src: 'nach Machine World S. 366 (9.6.13); Buch S. 127–129',
    gen: () => ({ a1: pick([3, 4, 5]), a2: pick([6, 8, 10]), v1: '131', v2: '111', o: reihen(5) }),
    draw: (p) => konsole(p),
    loesungsbild: (p) => konsole({ ...p, loesung: true }),
    text: (p) => `Trage die Schweissangaben in die Konsole ein. <b>Skizziere sie zuerst auf Papier.</b><br>1: Rohr auf Platte, Kehlnaht ${p.a1} mm dick, ringsum, MIG.<br>2: Steg auf Platte, Kehlnaht ${p.a2} mm dick, beidseitig, Lichtbogenhandschweissen.<br>3: Plattenstoss, rechtes Blech angeschrägt, MIG.`,
    asks: (p) => [
      wahl('a) 1: Wie zeigst du «ringsum»?', p.o[0], 'Kreis am Knick zur Bezugslinie', [
        ['Kreis um das Dreieck herum', 'Das Dreieck bleibt frei. Der Kreis sitzt dort, wo Pfeillinie und Bezugslinie zusammenkommen.'],
        ['Fahne am Knick zur Bezugslinie', 'Die Fahne heisst: auf der Baustelle schweissen.'],
        ['Wort «ringsum» in der Gabel', 'In der Gabel stehen Verfahren, Bewertungsgruppe, Position und Zusatzwerkstoff.'],
      ]),
      wahl('b) 2: Wo steht das Dreieck bei einer beidseitigen Naht?', p.o[1], 'über und unter der Bezugs-Volllinie', [
        ['zweimal nebeneinander auf der Volllinie', 'Auf der Volllinie steht nur die Pfeilseite. Die Gegenseite kommt darunter.'],
        ['einmal auf der Volllinie mit einer 2', 'Eine Zahl für zwei Seiten gibt es nicht. Das Symbol steht oben und unten.'],
        ['über der Volllinie und in der Gabel', 'In der Gabel stehen keine Nahtsymbole.'],
      ]),
      wahl('c) 2: Was passiert dann mit der Bezugs-Strichlinie?', p.o[2], 'Sie entfällt.', [
        ['Sie bleibt oben.', 'Bei einer symmetrischen Naht braucht es keine Strichlinie.'],
        ['Sie bleibt unten.', 'Bei einer symmetrischen Naht braucht es keine Strichlinie.'],
        ['Sie wird breit.', 'Die Strichlinie ist nie breit. Hier fällt sie weg.'],
      ]),
      wahl('d) 3: Auf welches Blech zeigt die Pfeillinie?', p.o[3], 'auf das rechte, angeschrägte Blech', [
        ['auf das linke, gerade Blech', 'Bei HV-Nähten zeigt die Pfeillinie auf das Teil mit der Nahtvorbereitung.'],
        ['auf die Mitte der Wurzel unten', 'Die Pfeillinie zeigt auf das angeschrägte Blech.'],
        ['egal, beide Bleche sind gleich', 'Die Bleche sind verschieden: Nur das rechte ist angeschrägt.'],
      ]),
      wahl('e) Was schreibst du bei 1 in die Gabel?', p.o[4], '131', [
        ['111', '111 ist das Lichtbogenhandschweissen. Das gehört zur Naht 2.'],
        ['135', '135 ist MAG-Schweissen (Aktivgas). Verlangt ist MIG (Inertgas).'],
        ['141', '141 ist WIG-Schweissen. Verlangt ist MIG.'],
      ]),
    ],
    tipps: () => ['Jede Angabe besteht aus Pfeillinie, Bezugslinie, Symbol, Mass und Gabel.', 'Kreis am Knick = ringsum. Symmetrische Naht: Symbol oben und unten, ohne Strichlinie.', 'Bei HV zeigt der Pfeil auf das angeschrägte Blech. MIG = 131, Lichtbogenhand = 111.'],
    loesung: (p) => [
      `1: a${p.a1} vor dem Dreieck, Kreis am Knick, 131 in der Gabel.`,
      `2: a${p.a2} mit Dreieck oben und unten, keine Strichlinie, 111 in der Gabel.`,
      '3: HV-Symbol, der senkrechte Strich steht links. Die Pfeillinie zeigt auf das angeschrägte Blech. 131 in der Gabel.',
      'Das Mass a steht immer links vor dem Symbol.',
    ],
  }),
];
