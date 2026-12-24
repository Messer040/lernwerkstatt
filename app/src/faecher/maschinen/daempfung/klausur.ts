// Probeklausur «Dämpfungselemente» im Stil der Klausuren Maschinentechnik. Der Lehrer baut die Tests aus Machine World
// (Elias 13.12.): darum Wissensfragen genau entlang MW 4.9 (S. 181–188) mit den Buchaufgaben 4.9.1 bis 4.9.7. Eigene Worte.
// Punkte im Aufgabentitel, total 30 P.
import { task, type Task } from '../../../core/types';
import { mischen, pick } from '../../../core/zahl';
import { ord, W } from '../hilfe';
import * as B from './bilder';
import type { Anord, App, Art, Kenn, VArt } from './bilder';

const SRC = 'Probeklausur Dämpfungselemente (Stil Klausur, nach Machine World 4.9)';

// 4.9.2, Aufgabe 4.9.3: Einbau von Gummi
const GUT: Record<string, string> = {
  kloetze: 'Die Klötze werden gedrückt und haben seitlich Platz zum Ausbauchen.',
  ringdruck: 'Der schräge Gummi wird zusammengeschoben: Druck und Schub. Er hat oben und unten Platz.',
  schub: 'Die Platte schiebt sich zwischen den Blöcken nach unten: Schub. Die Blöcke sind oben und unten frei.',
  schraubegut: 'Das Blech liegt ganz in Gummi und berührt weder Schraube noch Hülse.',
};
const GRUND = ['Gummi auf Zug beansprucht', 'Gummi ganz eingeschlossen', 'Gummi starr überbrückt'] as const;
const SCHLECHT: Record<string, number> = { ringzug: 0, zug: 0, topf: 1, schraube: 2 };
const GRUND_TEXT = [
  'Die Last zieht den Gummi in die Länge. Er reisst ein und löst sich vom Metall.',
  'Der Gummi kann nicht ausweichen. Er verhält sich inkompressibel und wird hart.',
  'Kopf und Mutter liegen direkt auf dem Metall. Die Schwingung geht an Gummi vorbei.',
];

// Aufgabe 4.9.5: Hauptfunktion
const FK = {
  A: 'A: Anschlag, Puffer',
  D: 'D: Drehmoment elastisch übertragen',
  G: 'G: Geräuschdämpfung',
  S: 'S: Schwingungsdämpfung',
} as const;
type Fk = keyof typeof FK;
const FK_WARUM: Record<Fk, string> = {
  A: 'Ein Anschlag wird nur am Ende einer Bewegung getroffen. Hier ist der Gummi dauernd eingespannt.',
  D: 'Hier wird kein Drehmoment von einem Teil auf ein anderes übertragen.',
  G: 'Leiser wird es nebenbei auch. Das ist aber nicht die Hauptaufgabe.',
  S: 'Hier läuft nichts dauernd und vibriert. Es geht um etwas anderes.',
};
const APPS: Record<App, { titel: string; text: string; fk: Fk }> = {
  kuehler: { titel: 'Kühler', text: 'Ein Autokühler steht auf Gummifüssen. Auch seitlich sitzt Gummi zwischen Kühler und Rahmen.', fk: 'S' },
  motor: { titel: 'Elektromotor', text: 'Ein Elektromotor steht mit Gummielementen auf dem Boden.', fk: 'S' },
  fuss: { titel: 'Maschinenfuss', text: 'Eine Werkzeugmaschine steht auf einstellbaren Füssen mit Gummi.', fk: 'S' },
  aufhaengung: { titel: 'Apparate-Aufhängung', text: 'Ein Apparat mit laufendem Motor hängt mit zwei Gummilagern an der Wand.', fk: 'S' },
  puffer: { titel: 'Anschlag', text: 'Ein Maschinenteil fährt am Ende seines Wegs auf einen Gummikörper.', fk: 'A' },
  spann: { titel: 'Ketten-Spannelement', text: 'Gummistränge zwischen zwei Vierkantrohren drücken einen Arm mit Spannrolle gegen die Kette.', fk: 'D' },
};
/** Beispiele zu Aufgabe 4.9.1 (Verwendung). */
const BSP: Record<'S' | 'D' | 'A', [string, string]> = {
  S: ['Gummilager unter einem Verbrennungsmotor', 'Das dämpft Schwingungen (S).'],
  D: ['Gummikupplung zwischen Motor und Pumpe', 'Das ist ein elastisches Bindeglied (D).'],
  A: ['Puffer an einem Eisenbahnwagen', 'Das ist ein federnder Anschlag (A).'],
};

// Kennlinien
const KENN: Record<Kenn, { name: string; merk: string }> = {
  ind: { name: 'Industrie-Stossdämpfer', merk: 'Kraft fast gleich über den ganzen Hub (linear).' },
  pneu: { name: 'pneumatische Dämpfung', merk: 'Kraft zuerst klein, dann stetig steigend.' },
  hyd: { name: 'hydraulische Dämpfung', merk: 'Kraft am Anfang sehr gross, dann fallend.' },
};
const KK: Kenn[] = ['pneu', 'hyd', 'ind'];

// Aufgabe 4.9.7
const V_WARUM: Record<VArt, string | undefined> = {
  wurzel: undefined,
  konst: 'Hier bremst der Kolben fast nicht. Am Ende schlägt er ungebremst an.',
  steigt: 'Hier wird der Kolben schneller. Er soll aber gebremst werden.',
  kriecht: 'So sieht es bei einer festen Drossel aus: am Anfang ein harter Schlag, dann kriecht der Kolben.',
};

export const KLAUSUR: Task[] = [
  // 1) Grundlagen, Einteilung, Verwendung (4 P), MW 4.9.1
  task({
    id: 'dk1', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 1: Aufgabe und Einteilung (4 P)',
    gen: () => ({ a: pick(['gummi', 'luft', 'oel'] as Art[]), o: ord(4, 4, 4, 4) }),
    draw: (p) => B.arten(p.a),
    text: () => 'a) Wozu dienen Dämpfungselemente? b) Nennen Sie die wichtigste Eigenschaft. c) Nennen Sie die drei Dämpfungsarten. d) Welche drei Funktionen können Dämpfungselemente übernehmen?',
    asks: (p) => [
      W('a) Aufgabe', p.o[0], 'Sie dämpfen Schwingungen und Stösse bei Maschinen- und Motorenbefestigungen.', [
        ['Sie speichern Energie und geben sie bei Entlastung vollständig zurück.', 'Das macht eine Feder. Ein Dämpfer macht aus der Energie Wärme.'],
        ['Sie übertragen Drehmomente starr von einer Welle auf die andere.', 'Starr überträgt eine feste Kupplung. Dämpfungselemente sind nachgiebig.'],
        ['Sie grenzen Räume ab und dichten feste, flüssige und gasförmige Stoffe ab.', 'Das ist die Aufgabe der Dichtungen (MW 4.10).'],
      ]),
      W('b) Eigenschaft', p.o[1], 'Sie dämpfen Schwingungen schneller als Federn.', [
        ['Sie dämpfen Schwingungen langsamer als Federn.', 'Umgekehrt: Eine Stahlfeder schwingt lange nach.'],
        ['Sie dämpfen Schwingungen gleich schnell wie Federn.', 'Dann bräuchte es keine Dämpfungselemente.'],
        ['Sie verstärken Schwingungen schneller als Federn.', 'Ein Dämpfer nimmt der Schwingung Energie weg.'],
      ]),
      W('c) Dämpfungsarten', p.o[2], 'gummielastisch, pneumatisch, hydraulisch', [
        ['mechanisch, pneumatisch, hydraulisch', 'Das ist die Einteilung der Getriebe nach der Energieübertragung.'],
        ['gummielastisch, mechanisch, elektrisch', 'Mechanisch und elektrisch sind keine Dämpfungsarten im Buch.'],
        ['gummielastisch, pneumatisch, magnetisch', 'Magnetisch steht nicht im Buch. Es fehlt die Dämpfung mit Öl.'],
      ]),
      W('d) Funktionen', p.o[3], 'Schwingungen dämpfen, elastische Bindeglieder, federnde Anschläge', [
        ['Schwingungen dämpfen, starre Bindeglieder, federnde Anschläge', 'Starr dämpft nicht. Es heisst elastische Bindeglieder.'],
        ['Schwingungen dämpfen, elastische Bindeglieder, Räume abdichten', 'Abdichten ist die Aufgabe der Dichtungen.'],
        ['Schwingungen erzeugen, elastische Bindeglieder, feste Anschläge', 'Dämpfer erzeugen keine Schwingungen, und der Anschlag ist federnd.'],
      ]),
    ],
    tipps: () => ['Dämpfen heisst: Energie in Wärme umwandeln.', 'Die Arten sind nach dem Stoff benannt: Gummi, Luft, Öl.', 'Funktionen: dauernd (Schwingung), verbinden (Bindeglied), am Wegende (Anschlag).'],
    loesung: () => [
      'a) Dämpfungselemente dämpfen Schwingungen und Stösse bei Maschinen- und Motorenbefestigungen.',
      'b) Sie dämpfen Schwingungen schneller als Federn.',
      'c) Gummielastisch, pneumatisch, hydraulisch. Man kann auch zwei oder alle drei Arten kombinieren.',
      'd) Dämpfen von Schwingungen (z. B. Motorlager), elastische Bindeglieder (z. B. elastische Kupplung), federnde Anschläge (z. B. Puffer).',
      'Anwendungsbeispiele im Buch: Stossdämpfer am Rennwagen, Stossstange beim Auto, Puffer bei Zugwaggons, Dämpfer als Sicherheitsschutz.',
    ],
  }),

  // 2) Stahlfeder oder Gummi (2 P), Aufgabe 4.9.2
  task({
    id: 'dk2', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 2: Stahlfeder oder Gummi? (2 P)',
    gen: () => ({ oben: Math.random() < 0.5, st: pick([0.86, 0.89, 0.92]), gu: pick([0.42, 0.48, 0.54]), o: ord(4) }),
    draw: (p) => (p.oben ? B.schwingungen(p.st, p.gu) : B.schwingungen(p.gu, p.st)),
    text: () => 'Eine Masse schwingt einmal an einer Stahlfeder und einmal an einem Gummielement (Elastomer). a) Welches Diagramm gehört zur Stahlfeder? b) Begründen Sie.',
    asks: (p) => [
      { kind: 'choice', k: 'a) Stahlfeder', opts: ['Diagramm A', 'Diagramm B'], a: p.oben ? 0 : 1, why: [0, 1].map((i) => ((i === 0) === p.oben ? undefined : 'Hier klingt die Schwingung schnell ab. Das passt zum Gummi.')) },
      W('b) Grund', p.o[0], 'Gummi hat eine grosse innere Reibung, Stahl eine kleine.', [
        ['Gummi hat eine kleine innere Reibung, Stahl eine grosse.', 'Umgekehrt. Darum schwingt die Stahlfeder lange nach.'],
        ['Gummi hat eine lineare Kennlinie, Stahl eine progressive.', 'Gummi ist progressiv. Die Kennlinie erklärt das Abklingen nicht.'],
        ['Gummi speichert die Energie länger als Stahl.', 'Gummi verliert die Energie schneller. Sie wird zu Wärme.'],
      ]),
    ],
    tipps: () => ['Schau, wie schnell die Ausschläge kleiner werden.', 'Reibung macht aus Bewegung Wärme.'],
    loesung: (p) => [
      `a) Stahlfeder: Diagramm ${p.oben ? 'A' : 'B'} (klingt langsam ab). Gummi: Diagramm ${p.oben ? 'B' : 'A'} (klingt schnell ab).`,
      'b) Gummi hat eine grosse innere Reibung. Sie wandelt die Schwingungsenergie in Wärme um. Stahl hat kaum innere Reibung und schwingt lange nach.',
    ],
  }),

  // 3) Gummielastische Dämpfungselemente (3 P), MW 4.9.2 und Aufgabe 4.9.3
  task({
    id: 'dk3', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 3: Gummielastische Elemente (3 P)',
    gen: () => {
      const s = pick(Object.keys(SCHLECHT)), g = pick(Object.keys(GUT)), links = Math.random() < 0.5;
      return { x: (links ? [s, g] : [g, s]) as [Anord, Anord], s, g, n: links ? 1 : 2, o: ord(4, 4, 4) };
    },
    draw: (p) => B.einbau(p.x[0], p.x[1]),
    text: () => 'a) Nennen Sie drei Eigenschaften gummielastischer Dämpfungselemente. b) Wie soll Gummi eingebaut werden? c) Das Bild zeigt zwei Anordnungen im Schnitt (Gummi dunkel). Welche ist falsch, und weshalb?',
    asks: (p) => {
      const f = SCHLECHT[p.s], m = 3 - p.n, anders = GRUND[(f + 1) % 3];
      return [
        W('a) Eigenschaften', p.o[0], 'grosse innere Reibung, gute Schalldämmung, progressive Kennlinie', [
          ['kleine innere Reibung, gute Schalldämmung, progressive Kennlinie', 'Die innere Reibung ist gross. Darum dämpft Gummi gut.'],
          ['grosse innere Reibung, gute Schalldämmung, lineare Kennlinie', 'Die Kennlinie von Gummi ist progressiv: Sie wird immer steiler.'],
          ['grosse innere Reibung, schlechte Schalldämmung, degressive Kennlinie', 'Gummi dämmt den Schall gut, und die Kennlinie ist progressiv.'],
        ]),
        W('b) Einbauregel', p.o[1], 'auf Druck oder Schub, mit Platz zum Dehnen', [
          ['auf Zug oder Schub, mit Platz zum Dehnen', 'Zug vermeiden: Gummi reisst ein.'],
          ['auf Druck oder Schub, ganz eingeschlossen', 'Eingeschlossen verhält sich Gummi inkompressibel und wird hart.'],
          ['auf Zug oder Torsion, ganz eingeschlossen', 'Beides ist falsch: kein Zug, und Gummi braucht Platz.'],
        ]),
        W('c) Falsch ist', p.o[2], `Anordnung ${p.n}: ${GRUND[f]}`, [
          [`Anordnung ${p.n}: ${anders}`, `Falsch ist sie, aber aus einem anderen Grund. ${GRUND_TEXT[f]}`],
          [`Anordnung ${m}: ${GRUND[f]}`, `Anordnung ${m} ist richtig. ${GUT[p.g]}`],
          [`Anordnung ${m}: ${anders}`, `Anordnung ${m} ist richtig. ${GUT[p.g]}`],
        ]),
      ];
    },
    tipps: () => ['Gummi muss sich dehnen können.', 'Wird der Gummi kürzer (Druck), schief (Schub) oder länger (Zug)?', 'Gibt es einen Weg von Metall zu Metall ohne Gummi?'],
    loesung: (p) => [
      'a) Die grosse innere Reibung ergibt eine gute Dämpfung. Die gute Schalldämmung vermindert Geräusche. Die Federkennlinie ist progressiv.',
      'b) Gummi muss sich dehnen können, sonst verhält er sich inkompressibel (nicht zusammendrückbar). Er soll vorzugsweise auf Druck oder Schub beansprucht werden.',
      `c) Anordnung ${p.n} ist falsch: ${GRUND[SCHLECHT[p.s]]}. ${GRUND_TEXT[SCHLECHT[p.s]]}`,
      `Anordnung ${3 - p.n} ist richtig: ${GUT[p.g]}`,
    ],
    loesungsbild: () => B.einbau('schraubegut'),
  }),

  // 4) Pneumatische Dämpfungselemente (3 P), MW 4.9.3
  task({
    id: 'dk4', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 4: Pneumatische Dämpfung (3 P)',
    gen: () => ({ o: ord(4, 4, 4) }),
    draw: () => B.luftfeder(),
    text: () => 'a) Warum kann Gas dämpfen? b) Beschreiben Sie die Kennlinie und was mit der Energie geschieht. c) Nennen Sie den Nachteil der Luftfeder bei Lastwagen und Bussen.',
    asks: (p) => [
      W('a) Gas dämpft, weil …', p.o[0], 'es kompressibel ist und ein dämpfendes Polster bildet', [
        ['es inkompressibel ist und ein starres Polster bildet', 'Gas lässt sich gut zusammendrücken. Inkompressibel ist Öl, fast auch Gummi.'],
        ['es durch enge Bohrungen strömt und so bremst', 'Das ist die hydraulische Dämpfung mit Öl.'],
        ['es eine grosse innere Reibung hat wie Gummi', 'Innere Reibung im Werkstoff ist gummielastische Dämpfung.'],
      ]),
      W('b) Kennlinie und Energie', p.o[1], 'stetig steigend, Energie gespeichert, Rückfederung', [
        ['stetig fallend, Energie gespeichert, Rückfederung', 'Die Luft wird immer stärker komprimiert. Die Kraft steigt.'],
        ['stetig steigend, Energie ganz zu Wärme, keine Rückfederung', 'Das Gas speichert die Energie. Darum federt es zurück.'],
        ['fast konstant, Energie gespeichert, keine Rückfederung', 'Fast konstant ist der Industrie-Stossdämpfer.'],
      ]),
      W('c) Nachteil', p.o[2], 'Es braucht eine Druckerzeugungsanlage.', [
        ['Die Einstiegshöhe lässt sich nicht anpassen.', 'Gerade das kann die Luftfeder: Höhe je nach Last automatisch anpassen.'],
        ['Es braucht einen Vorrat an Hydrauliköl.', 'Die Luftfeder arbeitet mit Luft, nicht mit Öl.'],
        ['Der Rollbalg ist nicht luftdicht.', 'Der Balg ist eingespannt und speichert die Luft.'],
      ]),
    ],
    tipps: () => ['Luft lässt sich zusammendrücken, Öl kaum.', 'Je mehr man drückt, desto härter wird das Luftpolster.', 'Wer macht die Druckluft?'],
    loesung: () => [
      'a) Gase sind kompressibel und bilden ein dämpfendes Polster. Meistens nimmt man Luft oder Stickstoff.',
      'b) Die Luft wird stark komprimiert, die Kennlinie steigt stetig. Die Energie E wird gespeichert, es entsteht ein «Rückfederungseffekt».',
      'c) Es wird eine Druckerzeugungsanlage benötigt.',
      'Bei Lkw und Bus speichert ein eingespannter Roll- oder Faltenbalg die Luft. Durch Ändern des Luftdrucks wird die Lade- oder Einstiegshöhe je nach Belastung automatisch angepasst. Weitere Beispiele: Luftfeder in einer Textilmaschine, einstellbare Luftfeder als Maschinenfuss.',
    ],
  }),

  // 5) Hydraulisch und hydropneumatisch (3 P), MW 4.9.4 und 4.9.5
  task({
    id: 'dk5', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 5: Hydraulisch und hydropneumatisch (3 P)',
    gen: () => ({ o: ord(4, 4, 4) }),
    draw: () => B.hydropneu(),
    text: () => 'a) Wie wirkt ein hydraulisches Dämpfungselement, und wie sieht die Kennlinie aus? b) Welche Aufgabe hat der bewegliche Trennkolben im hydropneumatischen Stossdämpfer? c) Wie gross ist der Gasdruck?',
    asks: (p) => [
      W('a) Hydraulisch', p.o[0], 'Öl strömt durch Bohrungen, starke Abbremsung am Anfang', [
        ['Öl strömt durch Bohrungen, starke Abbremsung am Ende', 'Am Ende bremst die pneumatische Dämpfung am stärksten.'],
        ['Öl wird verdichtet, starke Abbremsung am Ende', 'Öl lässt sich kaum verdichten. Es bremst durch den Strömungswiderstand.'],
        ['Öl strömt durch Bohrungen, gleiche Abbremsung überall', 'Gleich über den Hub bremst der Industrie-Stossdämpfer.'],
      ]),
      W('b) Trennkolben', p.o[1], 'trennt Öl- und Gasraum, gleicht Druck- und Volumenunterschiede aus', [
        ['trennt Öl- und Gasraum, drosselt den Ölstrom beim Einfedern', 'Drosseln machen die Bohrungen im Arbeitskolben. Der Trennkolben schwimmt frei.'],
        ['verbindet Öl- und Gasraum, gleicht Druck- und Volumenunterschiede aus', 'Er trennt die Räume, sonst würden sich Öl und Gas mischen.'],
        ['trennt Öl- und Luftraum, stellt den Kolben nach dem Stoss zurück', 'Zurückstellen ist die Aufgabe einer Rückstellfeder (Industrie-Stossdämpfer).'],
      ]),
      W('c) Gasdruck', p.o[2], '20 bis 30 bar', [
        ['2 bis 3 bar', 'So viel Druck hat ein Autoreifen.'],
        ['6 bis 10 bar', 'So viel Druck hat ein Druckluftnetz in der Werkstatt.'],
        ['200 bis 300 bar', 'So viel Druck hat eine volle Gasflasche.'],
      ]),
    ],
    tipps: () => ['Am Anfang ist der Kolben am schnellsten. Dann ist der Strömungswiderstand am grössten.', 'Der Trennkolben ist schwimmend gelagert.', 'Der Druck liegt deutlich über dem Druckluftnetz.'],
    loesung: () => [
      'a) Öl strömt durch besonders ausgebildete Bohrungen. Der Strömungswiderstand dämpft. Die Masse wird am Anfang des Bremswegs stark abgebremst: steil ansteigende Kennlinie.',
      'b) Ein schwimmender (beweglicher) Trennkolben trennt den Ölraum vom Gasraum. Er gleicht Druck- und Volumenunterschiede beim Ein- und Ausfedern aus.',
      'c) Der Gasdruck beträgt 20 bis 30 bar.',
      'Der hydropneumatische Stossdämpfer kombiniert hydraulische und pneumatische Dämpfung.',
    ],
  }),

  // 6) Kennlinien (3 P), MW 4.9.3 bis 4.9.5
  task({
    id: 'dk6', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 6: Kennlinien der Dämpfer (3 P)',
    gen: () => ({ f: mischen(KK) }),
    draw: (p) => B.kennlinien(p.f),
    text: () => 'Drei Dämpfer bremsen die gleiche Masse aus der gleichen Geschwindigkeit auf dem gleichen Hub. Das Diagramm zeigt die Bremskraft F über dem Bremsweg s. Ordnen Sie die Kurven zu.',
    asks: (p) => KK.map((k, n) => ({
      kind: 'choice' as const, k: `${'abc'[n]}) ${KENN[k].name}`, opts: ['Kurve A', 'Kurve B', 'Kurve C'], a: p.f.indexOf(k),
      why: p.f.map((y) => (y === k ? undefined : `${KENN[y].merk} Das ist: ${KENN[y].name}.`)),
    })),
    tipps: () => ['Luft: am Anfang weich, am Ende hart.', 'Öl: Der Kolben ist am Anfang am schnellsten.', 'Industrie-Stossdämpfer: konstante Bremskraft.'],
    loesung: (p) => [
      ...KK.map((k, n) => `${'abc'[n]}) Kurve ${'ABC'[p.f.indexOf(k)]}: ${KENN[k].name}. ${KENN[k].merk}`),
      'Der Industrie-Stossdämpfer bremst die Masse auf dem Hub mit konstanter Bremskraft. Im Vergleich zur hydraulischen und pneumatischen Dämpfung entsteht eine lineare Dämpfungscharakteristik. Er bietet die optimale Lösung.',
    ],
    loesungsbild: () => B.kennlinien(['ind', 'pneu', 'hyd'], true),
  }),

  // 7) Industrie-Stossdämpfer (4 P), MW 4.9.5 und Aufgabe 4.9.4
  task({
    id: 'dk7', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 7: Industrie-Stossdämpfer (4 P)',
    gen: () => ({ t: mischen([...B.IND_TEILE.keys()]).slice(0, 2), o: ord(4, 4, 4, 4) }),
    draw: () => B.industrie('nummern'),
    text: (p) => `Stufenlos einstellbarer Industrie-Stossdämpfer im Schnitt. a) Benennen Sie Teil ${p.t[0] + 1}. b) Benennen Sie Teil ${p.t[1] + 1}. c) Beschreiben Sie die Funktion beim Einfahren. d) Wozu dient die Druckfeder?`,
    asks: (p) => [
      ...p.t.map((t, i) => W(`${'ab'[i]}) Teil ${t + 1}`, p.o[i], B.IND_TEILE[t], [2, 4, 6].map((d) => (t + d) % 9).map((x) => [B.IND_TEILE[x], `Das ist Teil ${x + 1}.`] as [string, string]))),
      W('c) Funktion', p.o[2], 'Wirksame Drosselbohrungen nehmen ab, der Staudruck bleibt fast gleich.', [
        ['Wirksame Drosselbohrungen nehmen zu, der Staudruck bleibt fast gleich.', 'Der Kolben überfährt die Bohrungen. Es werden immer weniger.'],
        ['Wirksame Drosselbohrungen nehmen ab, der Staudruck steigt stark an.', 'Weil der Kolben langsamer wird, bleibt der Staudruck annähernd gleich.'],
        ['Wirksame Drosselbohrungen bleiben gleich, der Staudruck fällt stark ab.', 'So wäre es bei einer festen Drossel: hydraulische Kennlinie.'],
      ]),
      W('d) Druckfeder', p.o[3], 'Sie stellt den Kolben nach der Entlastung zurück.', [
        ['Sie nimmt den grössten Teil der Stossenergie auf.', 'Die Energie nimmt das Öl auf. Die Feder dient vor allem zur Rückstellung.'],
        ['Sie schliesst das Rückschlagventil beim Einfahren.', 'Das Ventil schliesst durch den Öldruck. Die Feder schiebt den Kolben zurück.'],
        ['Sie stellt die Dämpfung stufenlos ein.', 'Dazu dient die Einstellschraube (3).'],
      ]),
    ],
    tipps: () => ['Zähle die Teile im Bild ab.', 'Der Kolben deckt beim Einfahren eine Bohrung nach der anderen ab.', 'Wissenswert im Buch: Wozu dient die Feder vor allem?'],
    loesung: () => [
      'Teile: ' + B.IND_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ') + '.',
      'c) Das Hydrauliköl wird durch die Drosselbohrungen gedrückt. Mit zunehmendem Hub nimmt die Anzahl wirksamer Bohrungen ab, die Einfahrgeschwindigkeit wird kleiner. Der Staudruck vor dem Kolben bleibt während des ganzen Hubs annähernd gleich.',
      'd) Die Rückstellfeder drückt den Kolben nach der Entlastung wieder zurück. Das Rückschlagventil öffnet dabei für einen schnellen Kolbenrückzug.',
      'Mit der Einstellschraube (3) kann man die Dämpfung stufenlos regulieren. Aufgabe 4.9.4: Öl ist im Bild gelb.',
    ],
    loesungsbild: () => B.industrie('fluss'),
  }),

  // 8) Hauptfunktion und Prinzip (3 P), Aufgaben 4.9.5 und 4.9.1
  task({
    id: 'dk8', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 8: Hauptfunktion und Dämpfungsprinzip (3 P)',
    gen: () => ({ a: pick(Object.keys(APPS) as App[]), o: ord(4, 3, 4) }),
    draw: (p) => B.anwendung(p.a),
    text: (p) => `${APPS[p.a].titel}: ${APPS[p.a].text} a) Welche Hauptfunktion hat das Dämpfungselement? b) Nach welchem Prinzip dämpft es? c) Welches Beispiel hat dieselbe Hauptfunktion?`,
    asks: (p) => {
      const k = APPS[p.a].fk;
      const andere = (['A', 'D', 'G', 'S'] as Fk[]).filter((x) => x !== k);
      const bsp = (['S', 'D', 'A'] as const).filter((x) => x !== k);
      return [
        W('a) Hauptfunktion', p.o[0], FK[k], andere.map((x) => [FK[x], FK_WARUM[x]] as [string, string])),
        W('b) Prinzip', p.o[1], 'GE: gummielastisch', [
          ['H: hydraulisch', 'Hydraulisch heisst: Öl strömt durch Bohrungen. Im Bild gibt es kein Öl.'],
          ['P: pneumatisch', 'Pneumatisch heisst: Gas wird verdichtet. Im Bild gibt es keinen Gasraum.'],
        ]),
        W('c) Gleiche Hauptfunktion', p.o[2], BSP[k as 'S' | 'D' | 'A'][0], [
          ...bsp.map((x) => BSP[x]),
          ['Radialdichtring an einer Pumpenwelle', 'Das ist eine Dichtung, kein Dämpfungselement.'],
        ]),
      ];
    },
    tipps: () => ['Suche das dunkle Teil mit Kreuzschraffur: Gummi.', 'Vibriert etwas dauernd, trifft etwas auf, oder wird etwas verdreht?', 'Gummi = GE, Öl = H, Gas = P.'],
    loesung: (p) => {
      const k = APPS[p.a].fk;
      return [
        `a) ${FK[k]}.`,
        'b) GE: gummielastisch. Der Gummi wird verformt und dämpft durch innere Reibung.',
        `c) ${BSP[k as 'S' | 'D' | 'A'][0]}.`,
        'Aufgabe 4.9.5 im Buch: S haben Kühler, Elektromotor, Maschinenfuss und Apparate-Aufhängung. D haben Kupplung und Ketten-Spannelement. A hat der Anschlag. Geräuschdämpfung (G) kommt bei allen nebenbei dazu.',
      ];
    },
  }),

  // 9) Zweirohr-Schwingungsdämpfer (3 P), Aufgabe 4.9.6
  task({
    id: 'dk9', karte: 'klausur', stufe: 3, familie: 'bild', src: SRC,
    title: 'Klausur 9: Zweirohr-Schwingungsdämpfer (3 P)',
    gen: () => ({ t: pick([...B.ZWEI_TEILE.keys()]), ein: Math.random() < 0.5, o: ord(4, 4, 4) }),
    draw: () => B.zweirohr(),
    text: (p) => `Zweirohr-Schwingungsdämpfer eines Autos. Gelb ist Öl, hellblau Luft. a) Benennen Sie Teil ${p.t + 1}. b) Das Rad federt ${p.ein ? 'ein' : 'aus'}. Wie fliesst das Öl? c) Wozu dient der Ausgleichsraum?`,
    asks: (p) => [
      W(`a) Teil ${p.t + 1}`, p.o[0], B.ZWEI_TEILE[p.t], [1, 3, 7].map((d) => (p.t + d) % 10).map((x) => [B.ZWEI_TEILE[x], `Das ist Teil ${x + 1}.`] as [string, string])),
      W('b) Ölweg', p.o[1], p.ein ? 'durch den Kolben nach oben, ein Rest durch das Bodenventil nach aussen' : 'durch den Kolben nach unten, ein Rest durch das Bodenventil nach innen', [
        [p.ein ? 'durch den Kolben nach unten, ein Rest durch das Bodenventil nach innen' : 'durch den Kolben nach oben, ein Rest durch das Bodenventil nach aussen', p.ein ? 'So ist es beim Ausfedern.' : 'So ist es beim Einfedern.'],
        [p.ein ? 'durch den Kolben nach oben, nichts durch das Bodenventil' : 'durch den Kolben nach unten, nichts durch das Bodenventil', 'Die Kolbenstange verdrängt Öl. Dieser Unterschied geht über das Bodenventil.'],
        [p.ein ? 'durch die Stangendichtung nach oben, ein Rest ins Schutzrohr' : 'durch die Stangendichtung nach unten, ein Rest aus dem Schutzrohr', 'Die Dichtung hält das Öl im Dämpfer. Im Schutzrohr ist kein Öl.'],
      ]),
      W('c) Ausgleichsraum', p.o[2], 'nimmt das Öl auf, das die Kolbenstange verdrängt', [
        ['nimmt das Öl auf, das an der Stangendichtung austritt', 'An der Dichtung soll kein Öl austreten.'],
        ['speichert Gas unter hohem Druck für die Rückstellung', 'Gas unter 20 bis 30 bar hat der hydropneumatische Stossdämpfer. Hier ist oben nur Luft.'],
        ['nimmt den Kolben auf, wenn er ganz ausfährt', 'Der Kolben läuft im inneren Rohr (Arbeitsraum).'],
      ]),
    ],
    tipps: () => ['Innen: Arbeitsraum mit Kolben. Zwischen den Rohren: Ausgleichsraum.', 'Welcher Raum wird kleiner? Von dort fliesst das Öl weg.', 'Die Stange taucht ein und braucht Platz.'],
    loesung: (p) => [
      `a) Teil ${p.t + 1}: ${B.ZWEI_TEILE[p.t]}.`,
      p.ein
        ? 'b) Einfedern: Der Kolben fährt nach unten. Öl strömt durch die Kolbenventile nach oben. Das von der Stange verdrängte Öl fliesst durch das Bodenventil in den Ausgleichsraum.'
        : 'b) Ausfedern: Der Kolben fährt nach oben. Öl strömt durch die Kolbenventile nach unten. Das fehlende Öl fliesst durch das Bodenventil aus dem Ausgleichsraum zurück.',
      'c) Der Ausgleichsraum liegt zwischen innerem und äusserem Rohr. Er nimmt das Öl auf, das die Kolbenstange verdrängt. Oben ist ein Luftraum.',
      'Kurzbeschreibung (Aufgabe 4.9.6): Der Kolben mit Ventilen läuft im Arbeitsraum. Das Öl muss durch enge Ventile im Kolben und im Boden strömen. Der Strömungswiderstand dämpft die Schwingung, die Energie wird zu Wärme.',
    ],
    loesungsbild: (p) => B.zweirohr(p.ein ? 'ein' : 'aus', false),
  }),

  // 10) Geschwindigkeitsverlauf (2 P), Aufgabe 4.9.7
  task({
    id: 'dk10', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 10: Geschwindigkeit des Kolbens (2 P)',
    gen: () => ({ f: mischen(['wurzel', 'konst', 'steigt', 'kriecht'] as VArt[]), o: ord(3) }),
    draw: (p) => B.vWahl(p.f),
    text: () => 'In einem hydraulischen Stossdämpfer fährt der Kolben mit der grössten Geschwindigkeit ein. Durch Bohrungen fliesst das Öl in einen Ausgleichsraum. Der Kolben überfährt eine Bohrung nach der anderen. a) Welches Diagramm zeigt den ungefähren Verlauf der Geschwindigkeit v über dem Weg s? b) Begründen Sie.',
    asks: (p) => [
      { kind: 'choice', k: 'a) Richtiger Verlauf', opts: ['Diagramm A', 'Diagramm B', 'Diagramm C', 'Diagramm D'], a: p.f.indexOf('wurzel'), why: p.f.map((k) => V_WARUM[k]) },
      W('b) Grund', p.o[0], 'Die offene Bohrungsfläche wird immer kleiner.', [
        ['Die offene Bohrungsfläche wird immer grösser.', 'Der Kolben deckt die Bohrungen ab. Es werden weniger.'],
        ['Die offene Bohrungsfläche bleibt immer gleich.', 'Dann gäbe es am Anfang einen harten Schlag.'],
      ]),
    ],
    tipps: () => ['Am Anfang ist der Kolben am schnellsten, am Ende steht er.', 'Weniger offene Bohrungen: Das Öl kann nicht mehr so schnell weg.'],
    loesung: (p) => [
      `a) Diagramm ${'ABCD'[p.f.indexOf('wurzel')]}: Die Geschwindigkeit nimmt vom Höchstwert bis zum Hubende auf null ab, ohne Schlag am Ende.`,
      'b) Mit jedem Weg werden weniger Bohrungen wirksam. Das Öl fliesst schlechter ab, der Kolben wird langsamer. Die Bremskraft bleibt dabei etwa gleich.',
    ],
    loesungsbild: () => B.vVerlauf(),
  }),
];
