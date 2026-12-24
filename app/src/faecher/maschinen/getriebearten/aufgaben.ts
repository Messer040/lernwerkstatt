// Aufgaben zum Kapitel Getriebearten: Zahnradgetriebe erkennen und Lage der Wellen.
import { task, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import * as B from './bilder';
import { wellFront, wellSchnitt } from './wellgetriebe';
import { differential, planet, type Teil } from './planeten';
import { darstellung, kombiniert, KOMBI_STANDARD as KZ, kupplung, nAus, schieberad, type PlanArt, type Stufe3 } from './schaltgetriebe';
import { fmt } from '../../../core/zahl';
import { eq, l, v } from '../../../core/text';
import { ART, ARTEN, type Art } from './bilder';

/** Mischt Optionen; gibt Reihenfolge zurück, damit asks() bei jedem Aufruf gleich bleibt. */
export const mische = (n: number) => {
  const r = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};
/** Auswahl aus Optionen (Index 0 = richtig) in gemischter Reihenfolge. */
export const wahl = (k: string, ord: number[], opts: string[], why: (string | undefined)[]) => ({
  kind: 'choice' as const, k,
  opts: ord.map((i) => opts[i]),
  a: ord.indexOf(0),
  why: ord.map((i) => why[i]),
});

const LAGE = ['Wellen liegen parallel', 'Wellen schneiden sich', 'Wellen kreuzen sich', 'Wellen fluchten (gleiche Achse)'];
const lageIdx = (a: Art) => (a === 'stirn' ? 0 : a === 'kegel' ? 1 : 2);

const MERK: Record<Art, string> = {
  stirn: 'Beide Wellen liegen nebeneinander in derselben Richtung. Sie treffen sich nie.',
  kegel: 'Die Achsen treffen sich in einem Punkt S. Meist unter 90°.',
  schraube: 'Die Achsen liegen in verschiedenen Ebenen. Sie treffen sich nicht und sind nicht parallel. Zwei schrägverzahnte Räder.',
  schnecke: 'Die Achsen liegen in verschiedenen Ebenen, meist unter 90°. Unten die Schnecke mit Gewinde, oben das Schneckenrad.',
};


// ---------- Harmonic-Drive-Getriebe ----------
const TEIL = ['Antriebswelle', 'Wave Generator', 'Flexspline', 'Circular Spline', 'Abtriebswelle', 'Gehäuse'];
const TEIL_WHY = [
  'Die grüne Welle links bringt die Drehung ins Getriebe.',
  'Der Wave Generator ist die elliptische Scheibe mit dem dünnen Kugellager. Er verformt den Flexspline.',
  'Der Flexspline ist der dünnwandige rote Topf mit Aussenverzahnung. Er ist elastisch.',
  'Der Circular Spline ist der starre blaue Ring mit Innenverzahnung. Er sitzt fest im Gehäuse.',
  'Die Abtriebswelle hängt am Boden des Flexspline und dreht langsam.',
  'Das Gehäuse hält alles zusammen und trägt die Lager.',
];

export const AUFGABEN: Task[] = [
  task({
    id: 'g1', karte: 'arten', stufe: 1, familie: 'bild', src: 'nach Buch Aufgabe 4.5.4',
    title: 'Vier Getriebe benennen',
    gen: () => ({ ord: mische(4) }),
    draw: () => B.getriebeUebersicht(),
    text: () => 'Benenne die Zahnradgetriebe 1 bis 4.',
    asks: (p) => ARTEN.map((art, i) => {
      const namen = [ART[art].name, ...ARTEN.filter((x) => x !== art).map((x) => ART[x].name)];
      return wahl(`Bild ${i + 1}`, p.ord, namen, [undefined, ...ARTEN.filter((x) => x !== art).map(() => MERK[art])]);
    }),
    tipps: () => ['Schau zuerst, wie die Wellen zueinander liegen.', 'Parallel = Stirnräder. Schneiden sich = Kegelräder.', 'Kreuzen sich: Gewinde unten = Schnecke. Schräges Rad = Schraubenrad.'],
    loesung: () => ARTEN.map((a, i) => `${i + 1}) ${ART[a].name}, ${ART[a].lage}.`),
  }),

  task({
    id: 'g2', karte: 'lage', stufe: 1, familie: 'bild', src: 'nach Buch Aufgabe 4.5.4',
    title: 'Lage der Wellen bei vier Getrieben',
    gen: () => ({ ord: mische(4) }),
    draw: () => B.getriebeUebersicht(),
    text: () => 'Wie liegen die Wellen bei den Getrieben 1 bis 4 zueinander?',
    asks: (p) => ARTEN.map((art, i) => {
      const r = lageIdx(art);
      const opts = [LAGE[r], ...LAGE.filter((_, j) => j !== r)];
      return wahl(`Bild ${i + 1}`, p.ord, opts, [undefined, MERK[art], MERK[art], MERK[art]]);
    }),
    tipps: () => ['Verlängere die Mittellinien der Wellen.', 'Treffen sie sich? Dann schneiden sie sich.', 'Treffen sie sich nicht und sind nicht parallel? Dann kreuzen sie sich.'],
    loesung: () => ARTEN.map((a, i) => `${i + 1}) ${ART[a].lage}.`),
  }),

  task({
    id: 'g3', karte: 'arten', stufe: 1, familie: 'bild',
    title: 'Welches Getriebe ist das?',
    gen: () => ({ art: pick(ARTEN), ord: mische(4) }),
    draw: (p) => B.getriebe(p.art),
    text: () => 'Wie heisst dieses Zahnradgetriebe?',
    asks: (p) => {
      const andere = ARTEN.filter((x) => x !== p.art);
      return [wahl('Getriebe', p.ord, [ART[p.art as Art].name, ...andere.map((x) => ART[x].name)], [undefined, ...andere.map(() => MERK[p.art as Art])])];
    },
    tipps: () => ['Wie liegen die Wellen zueinander?', 'Kegelform = Kegelrad. Gewinde = Schnecke.', 'Schräge Linien auf einem Rad = Schrägverzahnung.'],
    loesung: (p) => [`${ART[p.art as Art].name}. ${ART[p.art as Art].lage}.`, MERK[p.art as Art]],
  }),

  task({
    id: 'g4', karte: 'lage', stufe: 1, familie: 'bild',
    title: 'Wie liegen diese Wellen?',
    gen: () => ({ art: pick(ARTEN), ord: mische(4) }),
    draw: (p) => B.getriebe(p.art),
    text: () => 'Wie liegen die beiden Wellen dieses Getriebes zueinander?',
    asks: (p) => {
      const r = lageIdx(p.art);
      return [wahl('Lage', p.ord, [LAGE[r], ...LAGE.filter((_, j) => j !== r)], [undefined, MERK[p.art as Art], MERK[p.art as Art], MERK[p.art as Art]])];
    },
    tipps: () => ['Zeichne in Gedanken die Mittellinien weiter.', 'Liegen beide Mittellinien in derselben Ebene?', 'Gleiche Ebene: parallel oder schneiden. Verschiedene Ebenen: kreuzen.'],
    loesung: (p) => [`${ART[p.art as Art].lage}.`, MERK[p.art as Art]],
  }),

  task({
    id: 'g5', karte: 'wahl', stufe: 2, familie: 'umgekehrt',
    title: 'Getriebe für sich schneidende Wellen',
    gen: () => ({ ord: mische(4) }),
    draw: () => B.getriebe('kegel'),
    text: () => 'Eine Antriebswelle liegt waagrecht. Die Abtriebswelle steht senkrecht dazu. Die beiden Achsen treffen sich in einem Punkt. Welches Getriebe passt?',
    asks: (p) => [wahl('Getriebe', p.ord,
      ['Kegelradgetriebe', 'Stirnradgetriebe', 'Schneckengetriebe', 'Schraubenradgetriebe'],
      [undefined, 'Stirnräder brauchen parallele Wellen.', 'Bei der Schnecke kreuzen sich die Wellen. Sie treffen sich nicht.', 'Beim Schraubenrad kreuzen sich die Wellen. Sie treffen sich nicht.'])],
    tipps: () => ['Die Achsen treffen sich: Sie schneiden sich.', 'Welches Rad hat die Form eines Kegels?', 'Die Kegelspitzen liegen im Schnittpunkt S.'],
    loesung: () => ['Kegelradgetriebe. Die Achsen schneiden sich im Punkt S.'],
  }),

  task({
    id: 'g6', karte: 'wahl', stufe: 2, familie: 'umgekehrt',
    title: 'Grosse Übersetzung in einer Stufe',
    gen: () => ({ i: pick([20, 30, 40, 50]), ord: mische(4) }),
    draw: () => B.getriebe('schnecke'),
    text: (p) => `Ein Förderband braucht die Übersetzung i = ${p.i} in einer einzigen Stufe. Die Wellen dürfen sich kreuzen. Welches Getriebe nimmst du?`,
    asks: (p) => [wahl('Getriebe', p.ord,
      ['Schneckengetriebe', 'Schraubenradgetriebe', 'Kegelradgetriebe', 'Stirnradgetriebe'],
      [undefined, 'Schraubenräder kreuzen auch, übertragen aber nur kleine Kräfte und kleine Übersetzungen.', 'Beim Kegelrad schneiden sich die Wellen. Grosse Übersetzungen in einer Stufe sind nicht üblich.', 'Stirnräder brauchen parallele Wellen. Für i = ' + p.i + ' bräuchte es mehrere Stufen.'])],
    tipps: () => ['Welches Getriebe hat ein Gewinde wie eine Schraube?', 'Eine Umdrehung der Schnecke dreht das Rad nur um einen Zahn weiter (bei 1 Gang).', 'i = Zähnezahl Rad : Anzahl Gänge der Schnecke'],
    loesung: (p) => [`Schneckengetriebe. Mit einer eingängigen Schnecke und ${p.i} Zähnen am Schneckenrad ist i = ${p.i}.`, 'Die Wellen kreuzen sich. Das Getriebe kann selbsthemmend sein.'],
  }),

  task({
    id: 'g7', karte: 'lage', stufe: 2, familie: 'begruenden',
    title: 'Was heisst «Wellen kreuzen sich»?',
    gen: () => ({ ord: mische(4) }),
    draw: () => B.getriebe('schraube'),
    text: () => 'Was bedeutet: Die Wellen kreuzen sich?',
    asks: (p) => [wahl('Bedeutung', p.ord,
      ['Die Achsen liegen in verschiedenen Ebenen. Sie treffen sich nicht und sind nicht parallel.',
        'Die Achsen treffen sich in einem Punkt.',
        'Die Achsen liegen nebeneinander in gleicher Richtung.',
        'Die Achsen liegen auf einer Linie hintereinander.'],
      [undefined, 'Das ist «schneiden sich», wie beim Kegelradgetriebe.', 'Das ist «parallel», wie beim Stirnradgetriebe.', 'Das ist «fluchten», wie bei einer Kupplung.'])],
    tipps: () => ['Denk an zwei Strassen: eine Brücke über eine andere Strasse.', 'Die Strassen treffen sich nie, sind aber nicht parallel.', 'Verschiedene Ebenen.'],
    loesung: () => ['Kreuzen heisst: verschiedene Ebenen, kein Schnittpunkt, nicht parallel.', 'Beispiel: Brücke über eine Strasse. Bei Schraubenrad- und Schneckengetriebe.'],
  }),

  task({
    id: 'g8', karte: 'wahl', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: Lösung eines Kollegen',
    gen: () => ({ ord: mische(4) }),
    draw: () => B.getriebeUebersicht(),
    text: () => 'Ein Kollege schreibt zu den Bildern: 1) Stirnradgetriebe, Wellen parallel. 2) Kegelradgetriebe, Wellen kreuzen sich. 3) Schraubenradgetriebe, Wellen kreuzen sich. 4) Schneckengetriebe, Wellen kreuzen sich. Wo steckt der Fehler?',
    asks: (p) => [wahl('Fehler', p.ord,
      ['Bei 2: Beim Kegelradgetriebe schneiden sich die Wellen.', 'Bei 3: Das ist ein Stirnradgetriebe.', 'Bei 4: Die Wellen liegen parallel.', 'Bei 1: Die Wellen schneiden sich.'],
      [undefined, 'Bild 3 hat ein Rad in Vorderansicht über einem schrägverzahnten Rad. Die Wellen kreuzen sich: Schraubenradgetriebe.', 'Die Schnecke liegt unter dem Rad, die Achsen kreuzen sich.', 'Bei 1 liegen beide Wellen waagrecht übereinander: parallel.'])],
    tipps: () => ['Prüfe jede Zeile einzeln.', 'Bei welchem Getriebe treffen sich die Achsen?', 'Kegelräder: Achsen treffen sich im Punkt S.'],
    loesung: () => ['Zeile 2 ist falsch. Beim Kegelradgetriebe schneiden sich die Wellen. Alles andere stimmt.'],
  }),

  task({
    id: 'g9', karte: 'well', stufe: 1, familie: 'bild', src: 'Bild von Elias, 02.12.2026',
    title: 'Harmonic-Drive-Getriebe: Teile benennen',
    gen: () => ({ ord: [0, 1, 2, 3].map(() => mische(4)), nr: mische(6).slice(0, 4) }),
    draw: () => wellSchnitt(),
    text: () => 'Das Bild zeigt ein Harmonic-Drive-Getriebe im Schnitt. Benennen Sie die Teile.',
    asks: (p) => p.nr.map((n: number, i: number) => {
      const falsch = [1, 2, 3].map((d) => TEIL[(n + d) % 6]);
      return wahl(`Teil ${n + 1}`, p.ord[i], [TEIL[n], ...falsch], [undefined, TEIL_WHY[n], TEIL_WHY[n], TEIL_WHY[n]]);
    }),
    tipps: () => ['Grün ist der Antrieb, rot der Abtrieb, blau steht fest.', 'Der dünne rote Topf ist elastisch: Flexspline. Der starre blaue Ring: Circular Spline.', 'Die grüne elliptische Scheibe mit dem dünnen Kugellager ist der Wave Generator.'],
    loesung: () => TEIL.map((t, i) => `${i + 1}) ${t}`),
  }),

  task({
    id: 'g10', karte: 'well', stufe: 2, familie: 'rechnen',
    title: 'Harmonic-Drive-Getriebe: Übersetzung und Drehzahl',
    gen: () => { const zf = pick([100, 120, 160, 200]); return { zf, zc: zf + 2, n1: pick([1500, 2000, 3000]), ord: mische(3) }; },
    draw: () => wellFront(0, { pfeil: true }),
    text: (p) => `Ein Harmonic-Drive-Getriebe hat einen Flexspline mit z_FS = ${p.zf} Zähnen und einen festen Circular Spline mit z_CS = ${p.zc} Zähnen. Der Wave Generator dreht mit ${v('n_1 = ' + p.n1 + ' /min')}. Der Flexspline treibt die Abtriebswelle. Berechnen Sie a) die Übersetzung i und b) die Drehzahl n_2.`,
    asks: (p) => [
      { k: 'a) i', unit: '', v: p.zf / (p.zc - p.zf) },
      { k: 'b) n_2', unit: '1/min', v: (p.n1 * (p.zc - p.zf)) / p.zf },
      wahl('c) Wie dreht der Abtrieb?', p.ord, ['entgegen dem Antrieb', 'gleich wie der Antrieb', 'gar nicht, er steht fest'], [undefined,
        'Der Flexspline hat weniger Zähne als der Ring. Pro Umdrehung des Wave Generators bleibt er um 2 Zähne zurück, also läuft er rückwärts.',
        'Fest steht nur der Circular Spline. Der Flexspline dreht langsam.']),
    ],
    fehler: (p) => [
      { ask: 0, v: p.zc / p.zf, msg: 'Beim Harmonic-Drive-Getriebe zählt die Differenz der Zähne: i = z_FS : (z_CS − z_FS).' },
      { ask: 1, v: p.n1 * (p.zf / (p.zc - p.zf)), msg: 'Ins Langsame: n_2 = n_1 : i, nicht n_1 · i.' },
    ],
    tipps: () => ['Der Flexspline hat 2 Zähne weniger als der Circular Spline.', 'Pro Umdrehung des Wave Generators verschiebt sich der Flexspline um diese 2 Zähne.', 'i = z_FS : (z_CS − z_FS), n_2 = n_1 : i'],
    loesung: (p) => [
      `Formel: ${eq('i = z_FS : (z_CS − z_FS)')}`,
      `a) ${eq('i = ' + p.zf + ' : (' + p.zc + ' − ' + p.zf + ') = ' + fmt(p.zf / (p.zc - p.zf)))}`,
      `b) ${eq(v('n_2') + ' = ' + v('n_1') + ' : i = ' + p.n1 + ' /min : ' + fmt(p.zf / (p.zc - p.zf)) + ' = ' + v(fmt((p.n1 * (p.zc - p.zf)) / p.zf, 2) + ' /min'))}`,
      'c) Der Abtrieb dreht entgegen dem Antrieb. So eine grosse Übersetzung bräuchte mit Stirnrädern mehrere Stufen.',
    ],
    erklaerung: (p) => ({
      schritte: [
        { cap: 'Von vorne: Aussen der feste Ring (Circular Spline), darin der verformbare Flexspline, innen der elliptische Wave Generator.', bild: () => wellFront(0) },
        { cap: 'Der Wave Generator drückt den Flexspline zu einer Ellipse. Nur an den zwei Enden der langen Achse greifen die Zähne ein (orange).', bild: () => wellFront(0) },
        { cap: 'Der Wave Generator dreht (grüner Bogen). Nach einer Achtelumdrehung sind die Eingriffsstellen mitgewandert, wie eine Welle.', bild: () => wellFront(45, { pfeil: true }) },
        { cap: 'Nach einer Viertelumdrehung stehen die Eingriffe oben und unten.', bild: () => wellFront(90, { pfeil: true }) },
        { cap: `Nach einer ganzen Umdrehung des Wave Generators hat sich der Flexspline nur um ${p.zc - p.zf} Zähne verschoben, rückwärts. Darum i = ${p.zf} : ${p.zc - p.zf} = ${fmt(p.zf / (p.zc - p.zf))}.`, bild: () => wellFront(0) },
      ],
      lesen: ['Blau: Circular Spline, starrer Ring mit Innenverzahnung, fest.', 'Rot: Flexspline, dünnwandig und elastisch, mit Aussenverzahnung.', 'Grün: Wave Generator mit dünnem Kugellager, sitzt auf der Antriebswelle.', 'Orange Kreise: Zahneingriff.'],
      alltag: 'Wie ein Gummiring, den du mit zwei Fingern in einem Becher herumdrückst: Der Ring rollt langsam in die Gegenrichtung.',
      falle: 'i = z_CS : z_FS rechnen wie bei Stirnrädern. Beim Harmonic-Drive-Getriebe zählt die Zahndifferenz.',
      test: 'Harmonic-Drive-Getriebe: i = z_FS : (z_CS − z_FS). Sehr grosse Übersetzung in einer Stufe, spielfrei, kompakt, hohle Bauweise möglich.',
    }),
  }),

  task({
    id: 'g11', karte: 'well', stufe: 1, familie: 'begruenden',
    title: 'Harmonic-Drive-Getriebe: Wofür und warum?',
    gen: () => ({ ord: [mische(4), mische(4)] }),
    draw: () => wellSchnitt([2, 3, 4]),
    text: () => 'Harmonic-Drive-Getriebe werden zum Beispiel in Industrierobotern eingebaut. Warum?',
    asks: (p) => [
      wahl('a) Grösster Vorteil', p.ord[0], ['grosse Übersetzung in einer Stufe, fast ohne Spiel', 'sehr hoher Wirkungsgrad bei kleiner Übersetzung', 'Wellen kreuzen sich wie beim Schneckengetriebe', 'billig und einfach mit Normteilen zu bauen'], [undefined,
        'Der Wirkungsgrad ist eher tiefer als bei Stirnrädern. Der Vorteil ist die grosse Übersetzung.',
        'Antrieb und Abtrieb liegen auf einer Achse (sie fluchten).',
        'Der Flexspline ist ein teures Spezialteil.']),
      wahl('b) Welches Teil verformt sich beim Betrieb?', p.ord[1], ['Flexspline', 'Circular Spline', 'Wave Generator', 'Gehäuse'], [undefined,
        'Der Circular Spline ist starr.', 'Der Wave Generator ist starr und elliptisch, er verformt den anderen.', 'Das Gehäuse ist starr.']),
    ],
    tipps: () => ['Denk an einen Roboterarm: Er muss genau und ohne Wackeln positionieren.', 'Spielfrei, weil viele Zähne gleichzeitig im Eingriff sind.', 'Das elastische Teil heisst «flex».'],
    loesung: () => ['a) Sehr grosse Übersetzung (je nach Bauart etwa 30 bis 320) in einer Stufe, praktisch spielfrei, kompakt und leicht.', 'b) Der Flexspline verformt sich elastisch bei jeder Umdrehung des Wave Generators.'],
  }),
];

// ---------- Schaltbare Getriebe (Schieberad, Kupplung) ----------
const PAAR = ['z₁ und z₂', 'z₃ und z₄', 'z₅ und z₆'];
const ZSETS: [number, number][][] = [
  [[18, 72], [36, 54], [54, 36]],
  [[20, 60], [32, 48], [48, 32]],
  [[24, 72], [40, 56], [56, 40]],
];
const stufeW = (): Stufe3 => pick([1, 2, 3] as Stufe3[]);
/** Optionen zum Radpaar: richtiges zuerst. */
const paarOpts = (st: Stufe3) => [PAAR[st - 1], ...PAAR.filter((_, i) => i !== st - 1)];

export const SCHALT: Task[] = [
  task({
    id: 'g12', karte: 'schalt', stufe: 1, familie: 'bild', src: 'nach Buchseite Schieberad-Getriebe',
    title: 'Schieberad-Getriebe: welches Paar greift?',
    gen: () => ({ st: stufeW(), ord: [mische(3), mische(4)] }),
    draw: (p) => schieberad(p.st, { fluss: false }),
    text: () => 'Der Räderblock auf der Antriebswelle steht in dieser Stellung.',
    asks: (p) => [
      wahl('a) Welches Radpaar ist im Eingriff?', p.ord[0], paarOpts(p.st), [undefined,
        'Schau, wo ein oberes Rad genau über einem unteren Rad steht. Nur dort greifen die Zähne.',
        'Schau, wo ein oberes Rad genau über einem unteren Rad steht. Nur dort greifen die Zähne.']),
      wahl('b) Wie kommt das nächste Paar in Eingriff?', p.ord[1],
        ['Räderblock axial verschieben', 'Kupplung am Losrad schliessen', 'Abtriebswelle axial verschieben', 'Drehrichtung des Motors umkehren'], [undefined,
          'Kupplungen gibt es beim Kupplungs-Getriebe. Hier wird geschoben.',
          'Die Räder unten sitzen fest. Verschoben wird nur der Block oben.',
          'Die Drehrichtung ändert nichts daran, welche Räder greifen.']),
    ],
    tipps: () => ['Ein Paar greift nur, wenn beide Räder in der gleichen Ebene stehen.', 'Suche das obere Rad, das genau über einem unteren Rad steht.', 'Der blaue Doppelpfeil zeigt den Schaltweg des Blocks.'],
    loesung: (p) => [`a) ${PAAR[p.st - 1]}. Nur diese zwei Räder stehen in der gleichen Ebene.`, 'b) Die Schaltgabel schiebt den Räderblock axial auf der Keilwelle, bis das nächste Paar greift.'],
    loesungsbild: (p) => schieberad(p.st),
  }),

  task({
    id: 'g13', karte: 'schalt', stufe: 1, familie: 'bild', src: 'nach Buchseite Kupplungs-Getriebe',
    title: 'Kupplungs-Getriebe: Kraftfluss finden',
    gen: () => ({ st: stufeW(), ord: [mische(3), mische(3)] }),
    draw: (p) => kupplung(p.st, { fluss: false }),
    text: (p) => `Im Kupplungs-Getriebe ist die Kupplung K${p.st} geschlossen. Die anderen sind offen.`,
    asks: (p) => [
      wahl('a) Welches Radpaar überträgt die Leistung?', p.ord[0], paarOpts(p.st), [undefined,
        'Dieses Paar dreht auch mit, aber sein oberes Rad läuft lose auf der Welle.',
        'Dieses Paar dreht auch mit, aber sein oberes Rad läuft lose auf der Welle.']),
      wahl('b) Welche Zahnräder drehen sich?', p.ord[1], ['alle sechs Räder', 'nur die zwei Räder im Kraftfluss', 'nur die drei Räder auf der Antriebswelle'], [undefined,
        'Alle Räder sind immer im Eingriff. Die unteren treiben die losen oberen Räder an.',
        'Die unteren Räder sitzen fest auf der Abtriebswelle. Sie drehen immer und treiben die oberen Losräder mit.']),
    ],
    tipps: () => ['Die oberen Räder drehen lose auf der Welle.', 'Nur eine geschlossene Kupplung verbindet ein Rad mit der Welle.', 'Kraftfluss: Welle → Kupplung → Rad → Gegenrad → Abtriebswelle.'],
    loesung: (p) => [`a) ${PAAR[p.st - 1]}. K${p.st} verbindet z${['₁', '₃', '₅'][p.st - 1]} mit der Antriebswelle.`, 'b) Alle sechs Räder drehen. Die losen Räder laufen nur mit und übertragen kein Drehmoment.'],
    loesungsbild: (p) => kupplung(p.st),
  }),

  task({
    id: 'g14', karte: 'schalt', stufe: 1, familie: 'begruenden',
    title: 'Schieberad oder Kupplung?',
    gen: () => ({ ord: [mische(2), mische(2), mische(2), mische(2)] }),
    draw: () => kupplung(2),
    text: () => 'Ordne jede Aussage dem richtigen Getriebe zu. Das Kupplungs-Getriebe hat Lamellenkupplungen.',
    asks: (p) => {
      const SR = 'Schieberad-Getriebe', KG = 'Kupplungs-Getriebe';
      const z = (k: string, o: number[], richtig: string, falsch: string, w: string) => wahl(k, o, [richtig, falsch], [undefined, w]);
      return [
        z('a) Alle Räder sind immer im Eingriff.', p.ord[0], KG, SR, 'Beim Schieberad-Getriebe greift immer nur ein Paar.'),
        z('b) Räder werden axial verschoben.', p.ord[1], SR, KG, 'Beim Kupplungs-Getriebe bleiben die Räder an ihrem Platz.'),
        z('c) Räder drehen lose auf der Welle.', p.ord[2], KG, SR, 'Der Schiebeblock dreht mit der Welle (Keilwelle).'),
        z('d) Meist nur im Stillstand schaltbar.', p.ord[3], SR, KG, 'Lamellenkupplungen sind reibschlüssig. Damit schaltet man auch im Lauf und unter Last.'),
      ];
    },
    tipps: () => ['Schieberad: Es wird geschoben.', 'Kupplung: Es wird gekuppelt, die Räder bleiben im Eingriff.', 'Zähne, die sich drehen, kann man schlecht ineinander schieben.'],
    loesung: () => ['a) Kupplungs-Getriebe.', 'b) Schieberad-Getriebe.', 'c) Kupplungs-Getriebe (Losräder).', 'd) Schieberad-Getriebe. Drehen die Räder, prallen die Zähne beim Einschieben aufeinander.'],
  }),

  task({
    id: 'g15', karte: 'schalt', stufe: 2, familie: 'rechnen',
    title: 'Drehzahl im Schieberad-Getriebe',
    gen: () => ({ st: stufeW(), zs: pick(ZSETS), n1: pick([960, 1400, 1440, 2800]) }),
    draw: (p) => schieberad(p.st, { zs: p.zs, zahlen: true }),
    text: (p) => {
      const [a, b] = p.zs[p.st - 1];
      return `Der Motor dreht mit ${v('n_1 = ' + p.n1 + ' /min')}. Im Bild greift das Paar ${PAAR[p.st - 1]} (z = ${a} und ${b}). Berechne die Übersetzung i und die Drehzahl n_2 der Abtriebswelle.`;
    },
    asks: (p) => {
      const [a, b] = p.zs[p.st - 1];
      return [{ k: 'a) i', unit: '', v: b / a }, { k: 'b) n_2', unit: '1/min', v: (p.n1 * a) / b }];
    },
    fehler: (p) => {
      const [a, b] = p.zs[p.st - 1];
      return [
        { ask: 0, v: a / b, msg: 'i = z_getrieben : z_treibend. Das getriebene Rad sitzt unten auf der Abtriebswelle.' },
        { ask: 1, v: (p.n1 * b) / a, msg: 'Du hast mit i multipliziert. Es gilt n_2 = n_1 : i.' },
      ];
    },
    tipps: () => ['Nur das Paar im Eingriff zählt. Die anderen Räder übertragen keine Kraft.', 'Treibend ist das obere Rad, getrieben das untere.', 'i = z_unten : z_oben, n_2 = n_1 : i'],
    loesung: (p) => {
      const [a, b] = p.zs[p.st - 1];
      return [
        `a) ${eq('i = ' + b + ' : ' + a + ' = ' + fmt(b / a))}`,
        `b) ${eq(v('n_2') + ' = ' + v('n_1') + ' : i = ' + p.n1 + ' /min : (' + b + ' : ' + a + ') = ' + p.n1 + ' /min · ' + a + ' : ' + b + ' = ' + v(fmt((p.n1 * a) / b) + ' /min'))}`,
        i_satz(b / a),
      ];
    },
  }),

  task({
    id: 'g16', karte: 'schalt', stufe: 2, familie: 'umgekehrt',
    title: 'Gleicher Achsabstand für alle Stufen',
    gen: () => ({ zs: pick(ZSETS), m: pick([2, 2.5, 3]) }),
    draw: (p) => schieberad(2, { zs: p.zs, fluss: false }),
    text: (p) => `Alle Räder haben den Modul ${l('m = ' + fmt(p.m) + ' mm')}. Die erste Stufe hat z_1 = ${p.zs[0][0]} und z_2 = ${p.zs[0][1]}. Das Rad z_3 hat ${p.zs[1][0]} Zähne. Wie viele Zähne braucht z_4? Wie gross ist der Achsabstand a?`,
    asks: (p) => [{ k: 'a) z_4', unit: '', v: p.zs[1][1] }, { k: 'b) a', unit: 'mm', v: (p.m * (p.zs[0][0] + p.zs[0][1])) / 2, d: 1 }],
    fehler: (p) => [
      { ask: 0, v: (p.zs[1][0] * p.zs[0][1]) / p.zs[0][0], msg: 'Die Übersetzung darf sich ändern, der Achsabstand nicht. Es muss gelten: z_1 + z_2 = z_3 + z_4.' },
      { ask: 1, v: p.m * (p.zs[0][0] + p.zs[0][1]), msg: 'a = m · (z_1 + z_2) : 2. Du hast nicht durch 2 geteilt.' },
    ],
    tipps: () => ['Beide Wellen haben einen festen Abstand. Er gilt für jedes Radpaar.', 'Bei gleichem Modul heisst das: z_1 + z_2 = z_3 + z_4.', 'a = m · (z_1 + z_2) : 2'],
    loesung: (p) => [
      `a) ${eq('z_4 = z_1 + z_2 − z_3 = ' + p.zs[0][0] + ' + ' + p.zs[0][1] + ' − ' + p.zs[1][0] + ' = ' + p.zs[1][1])}`,
      `b) ${eq('a = m · (z_1 + z_2) : 2 = ' + fmt(p.m) + ' mm · ' + (p.zs[0][0] + p.zs[0][1]) + ' : 2 = ' + l(fmt((p.m * (p.zs[0][0] + p.zs[0][1])) / 2, 1) + ' mm'))}`,
    ],
  }),

  task({
    id: 'g17', karte: 'schalt', stufe: 2, familie: 'kette',
    title: 'Wie viele Drehzahlen?',
    gen: () => ({ a: pick([2, 3]), b: pick([3, 4]) }),
    draw: () => schieberad(1),
    text: (p) => `Ein Getriebe hat zwei Wellenstufen hintereinander. Auf der ersten Welle sitzt ein Schiebeblock mit ${p.a} Rädern, auf der zweiten einer mit ${p.b} Rädern. Jeder Block kann jede seiner Stellungen einnehmen. Wie viele verschiedene Drehzahlen hat die Abtriebswelle höchstens?`,
    asks: (p) => [{ k: 'Drehzahlen', unit: '', v: p.a * p.b }],
    fehler: (p) => [{ ask: 0, v: p.a + p.b, msg: 'Jede Stellung des ersten Blocks lässt sich mit jeder Stellung des zweiten kombinieren. Darum multiplizieren, nicht addieren.' }],
    tipps: () => ['Stell den ersten Block fest. Wie viele Möglichkeiten hat dann der zweite?', 'Das gilt für jede Stellung des ersten Blocks.', 'Anzahl = Stellungen Block 1 · Stellungen Block 2'],
    loesung: (p) => [`${eq(p.a + ' · ' + p.b + ' = ' + p.a * p.b)} Drehzahlen.`, 'So bauen Werkzeugmaschinen viele Drehzahlen mit wenigen Rädern.'],
  }),

  task({
    id: 'g18', karte: 'schalt', stufe: 3, familie: 'waswaere',
    title: 'Was wäre, wenn …? Schieberad-Getriebe',
    gen: () => ({ ord: [mische(4), mische(4)] }),
    draw: () => schieberad(3),
    text: () => 'Ein Lehrling will ein Schieberad-Getriebe verbessern.',
    asks: (p) => [
      wahl('a) Er nimmt schrägverzahnte Räder im Schiebeblock. Was passiert?', p.ord[0],
        ['Die Axialkraft schiebt den Block aus dem Eingriff.', 'Das Getriebe läuft lauter als mit Geradverzahnung.', 'Die Übersetzung wird in jeder Stufe grösser.', 'Die Räder lassen sich leichter einschieben.'], [undefined,
          'Schrägverzahnung läuft leiser, nicht lauter.',
          'Die Übersetzung hängt von den Zähnezahlen ab, nicht von der Verzahnungsart.',
          'Schräge Zähne lassen sich schlechter axial einschieben.']),
      wahl('b) Er schaltet bei voller Drehzahl. Was passiert?', p.ord[1],
        ['Die Zähne prallen aufeinander und werden beschädigt.', 'Das Getriebe schaltet weich wie mit einer Kupplung.', 'Der Motor bleibt sofort stehen und schaltet ab.', 'Nichts, Schieberäder sind dafür gebaut.'], [undefined,
          'Weich schalten kann man mit Kupplungen. Schieberäder haben keine.',
          'Der Motor läuft weiter. Die Gefahr liegt bei den Zähnen.',
          'Schieberäder schaltet man im Stillstand oder bei sehr kleiner Drehzahl.']),
    ],
    tipps: () => ['Schräge Zähne erzeugen eine Kraft in Achsrichtung.', 'Was hält den Schiebeblock an seinem Platz?', 'Drehende Zähne treffen beim Einschieben auf Zahnköpfe statt auf Lücken.'],
    loesung: () => ['a) Schräge Zähne erzeugen eine Axialkraft. Sie drückt den Block weg. Darum sind Schieberäder geradverzahnt.', 'b) Die Zähne prallen aufeinander. Schieberad-Getriebe schaltet man im Stillstand oder fast im Stillstand.'],
  }),
];

// ---------- Kombiniertes Kupplungs-Getriebe ----------
const iK1 = (KZ.z2 / KZ.z1) * (KZ.z6 / KZ.z5); // Gesamtübersetzung mit K1 (ohne Riemen)
const iK2 = (KZ.z4 / KZ.z3) * (KZ.z6 / KZ.z5);
const RIEMEN: [number, number][] = [[100, 100], [100, 125], [125, 100]];

export const KOMBI: Task[] = [
  task({
    id: 'g19', karte: 'kombi', stufe: 1, familie: 'bild', src: 'nach Buchseite Kombiniertes Kupplungs-Getriebe',
    title: 'Kombiniertes Kupplungs-Getriebe: Kraftfluss',
    gen: () => ({ k: pick([1, 2] as const), ord: [mische(4), mische(3)] }),
    draw: (p) => kombiniert(p.k, { fluss: false }),
    text: (p) => `Die Kupplung K${p.k} ist geschlossen. Verfolge den Weg vom Motor bis zur Arbeitsspindel.`,
    asks: (p) => {
      const a = p.k === 1 ? 'z₁/z₂ und z₅/z₆' : 'z₃/z₄ und z₅/z₆';
      const b = p.k === 1 ? 'z₃/z₄ und z₅/z₆' : 'z₁/z₂ und z₅/z₆';
      return [
        wahl('a) Welche Radpaare übertragen das Drehmoment?', p.ord[0], [a, b, 'z₁/z₂ und z₃/z₄', 'nur z₅/z₆'], [undefined,
          `Dieses Paar dreht mit, aber sein Rad auf der Zwischenwelle läuft lose. K${p.k === 1 ? 2 : 1} ist offen.`,
          'z₁/z₂ und z₃/z₄ arbeiten nie gleichzeitig. Es ist immer nur eine Kupplung zu.',
          'z₅/z₆ allein reicht nicht. Vorher muss die Kraft von der Antriebswelle auf die Zwischenwelle.']),
        wahl('b) Was steht zwischen Motor und Antriebswelle?', p.ord[1], ['ein Riementrieb', 'eine Kupplung', 'ein Schiebeblock'], [undefined,
          'Die Kupplungen K1 und K2 sitzen auf der Zwischenwelle.', 'Hier wird nichts verschoben. Es ist ein Kupplungs-Getriebe.']),
      ];
    },
    tipps: () => ['Start beim Motor, dann über den Riemen zur Antriebswelle.', 'Auf der Zwischenwelle laufen z₂ und z₄ lose. Nur die geschlossene Kupplung verbindet eines davon.', 'Zum Schluss geht es immer über z₅/z₆ zur Spindel.'],
    loesung: (p) => [`a) Motor → Riemen → Antriebswelle → ${p.k === 1 ? 'z₁ → z₂ → K1' : 'z₃ → z₄ → K2'} → Zwischenwelle → z₅ → z₆ → Arbeitsspindel.`, 'b) Ein Riementrieb.'],
    loesungsbild: (p) => kombiniert(p.k),
  }),

  task({
    id: 'g20', karte: 'kombi', stufe: 2, familie: 'rechnen',
    title: 'Zwei Drehzahlbereiche berechnen',
    gen: () => ({ nmin: pick([300, 500, 600]), nmax: pick([3000, 3600]), r: pick(RIEMEN) }),
    draw: () => kombiniert(null, { zahlen: true }),
    text: (p) => `Der Motor lässt sich stufenlos von ${v(p.nmin + ' /min')} bis ${v(p.nmax + ' /min')} verstellen. Die Riemenscheibe am Motor hat d = ${p.r[0]} mm, die an der Antriebswelle d = ${p.r[1]} mm. Zähnezahlen siehe Bild. Berechne die Drehzahlbereiche der Arbeitsspindel mit K1 und mit K2.`,
    asks: (p) => {
      const iR = p.r[1] / p.r[0];
      return [
        { k: 'K1: n_min', unit: '1/min', v: p.nmin / (iR * iK1) }, { k: 'K1: n_max', unit: '1/min', v: p.nmax / (iR * iK1) },
        { k: 'K2: n_min', unit: '1/min', v: p.nmin / (iR * iK2) }, { k: 'K2: n_max', unit: '1/min', v: p.nmax / (iR * iK2) },
      ];
    },
    fehler: (p) => {
      const iR = p.r[1] / p.r[0];
      return [
        { ask: 0, v: p.nmin / (iR * (KZ.z2 / KZ.z1)), msg: 'Du hast z₅/z₆ vergessen. Die Kraft läuft immer auch über dieses Paar.' },
        { ask: 1, v: p.nmax * iR * iK1, msg: 'Ins Langsame wird geteilt: n_S = n_M : i_ges.' },
      ];
    },
    tipps: () => ['Gesamtübersetzung = Riemen · Zahnradstufe · z₆/z₅.', 'i_R = d_Antriebswelle : d_Motor, i_K1 = z₂/z₁, i_K2 = z₄/z₃, i_56 = z₆/z₅.', 'n_Spindel = n_Motor : i_ges. Einmal mit n_min, einmal mit n_max.'],
    loesung: (p) => {
      const iR = p.r[1] / p.r[0];
      return [
        `${eq('i_R = ' + p.r[1] + ' : ' + p.r[0] + ' = ' + fmt(iR))}, ${eq('i_56 = ' + KZ.z6 + ' : ' + KZ.z5 + ' = ' + fmt(KZ.z6 / KZ.z5, 3))}`,
        `K1: ${eq('i_ges = ' + fmt(iR) + ' · ' + KZ.z2 + '/' + KZ.z1 + ' · ' + fmt(KZ.z6 / KZ.z5, 3) + ' = ' + fmt(iR * iK1, 3))} → ${v(fmt(p.nmin / (iR * iK1), 1) + ' bis ' + fmt(p.nmax / (iR * iK1), 1) + ' /min')}`,
        `K2: ${eq('i_ges = ' + fmt(iR) + ' · ' + KZ.z4 + '/' + KZ.z3 + ' · ' + fmt(KZ.z6 / KZ.z5, 3) + ' = ' + fmt(iR * iK2, 3))} → ${v(fmt(p.nmin / (iR * iK2), 1) + ' bis ' + fmt(p.nmax / (iR * iK2), 1) + ' /min')}`,
        'K1 gibt den langsamen Bereich (grosses Drehmoment), K2 den schnellen. In jedem Bereich ist die Drehzahl stufenlos.',
      ];
    },
  }),

  task({
    id: 'g21', karte: 'kombi', stufe: 3, familie: 'umgekehrt',
    title: 'Welche Kupplung, welche Motordrehzahl?',
    gen: () => {
      const langsam = Math.random() < 0.5;
      return { langsam, nS: langsam ? pick([120, 150, 200, 250]) : pick([600, 800, 1000, 1200]), ord: mische(3) };
    },
    draw: () => kombiniert(null, { zahlen: true }),
    text: (p) => `Der Motor läuft stufenlos von 500 /min bis 3000 /min. Der Riemen hat i_R = 1. An der Arbeitsspindel brauchst du ${v('n_S = ' + p.nS + ' /min')}. Welche Kupplung schliesst du, und wie schnell muss der Motor drehen?`,
    asks: (p) => [
      wahl('a) Kupplung', p.ord, p.langsam ? ['K1', 'K2', 'K1 oder K2'] : ['K2', 'K1', 'K1 oder K2'], [undefined,
        `Damit müsste der Motor ${fmt(p.nS * (p.langsam ? iK2 : iK1))} /min drehen. Das liegt ausserhalb von 500 bis 3000 /min.`,
        `Nur eine Kupplung bringt die Motordrehzahl in den Bereich 500 bis 3000 /min.`]),
      { k: 'b) n_M', unit: '1/min', v: p.nS * (p.langsam ? iK1 : iK2) },
    ],
    fehler: (p) => [{ ask: 1, v: p.nS / (p.langsam ? iK1 : iK2), msg: 'Der Motor dreht schneller als die Spindel: n_M = n_S · i_ges.' }],
    tipps: () => [`Rechne beide Gesamtübersetzungen: mit K1 i = ${fmt(iK1)}, mit K2 i = ${fmt(iK2)}.`, 'n_M = n_S · i_ges. Prüfe, ob n_M zwischen 500 und 3000 /min liegt.', 'Nimm die Kupplung, bei der n_M im Bereich liegt.'],
    loesung: (p) => [
      `Mit K1: ${eq('n_M = ' + p.nS + ' · ' + fmt(iK1, 4) + ' = ' + fmt(p.nS * iK1) + ' /min')}. Mit K2: ${eq('n_M = ' + p.nS + ' · ' + fmt(iK2, 4) + ' = ' + fmt(p.nS * iK2) + ' /min')}.`,
      `Nur ${p.langsam ? 'K1' : 'K2'} liegt im Bereich 500 bis 3000 /min. Also ${p.langsam ? 'K1' : 'K2'} schliessen, Motor auf ${v(fmt(p.nS * (p.langsam ? iK1 : iK2)) + ' /min')}.`,
    ],
  }),

  task({
    id: 'g22', karte: 'kombi', stufe: 2, familie: 'begruenden',
    title: 'Warum Motor und Getriebe kombinieren?',
    gen: () => ({ ord: [mische(4), mische(4)] }),
    draw: () => kombiniert(1),
    text: () => 'Der Motor ist schon stufenlos verstellbar. Trotzdem hat die Maschine noch ein Getriebe mit zwei Stufen.',
    asks: (p) => [
      wahl('a) Wozu braucht es die zwei Zahnradstufen?', p.ord[0],
        ['Sie ergeben zwei Drehzahlbereiche, unten mit grossem Drehmoment.', 'Sie machen die Drehzahl in jedem Bereich stufenlos verstellbar.', 'Sie ersetzen die Scheibenbremse beim schnellen Anhalten.', 'Sie ändern die Drehrichtung der Arbeitsspindel bei jeder Stufe.'], [undefined,
          'Stufenlos ist schon der Motor. Die Zahnräder geben feste Stufen.',
          'Dafür ist die Scheibenbremse da.',
          'Beide Stufen haben gleich viele Radpaare. Die Drehrichtung bleibt gleich.']),
      wahl('b) Wozu dient die Scheibenbremse an der Arbeitsspindel?', p.ord[1],
        ['Spindel nach dem Abschalten schnell stillsetzen', 'Drehzahl während der Arbeit stufenlos einstellen', 'Kupplung K1 oder K2 automatisch schliessen', 'Riemen spannen, damit er nicht rutscht'], [undefined,
          'Die Drehzahl stellt der drehzahlgesteuerte Motor ein.',
          'Die Kupplungen werden elektrisch oder mechanisch betätigt, nicht von der Bremse.',
          'Die Bremse sitzt an der Spindel, nicht am Riementrieb.']),
    ],
    tipps: () => ['Ein Motor hat bei kleiner Drehzahl wenig Leistung übrig.', 'Eine Übersetzung ins Langsame erhöht das Drehmoment.', 'Werkzeugmaschinen müssen nach dem Abschalten schnell stehen.'],
    loesung: () => ['a) Der Motor verstellt stufenlos. Die zwei Zahnradstufen ergeben zwei Bereiche: einen langsamen mit grossem Drehmoment und einen schnellen.', 'b) Die Scheibenbremse setzt die Arbeitsspindel schnell still.'],
  }),
];

// ---------- Getriebeplan, Drehzahlbild, Kraftflussbild ----------
const ZSD: [number, number][][] = [
  [[30, 60], [25, 65]],
  [[30, 60], [60, 30]],
  [[36, 54], [54, 36]],
  [[40, 50], [30, 60]],
];
const RICHT = ['ins Langsame (i > 1)', 'ins Schnelle (i < 1)', 'gleich schnell (i = 1)'];
const richtIdx = ([a, b]: [number, number]) => (a < b ? 0 : a > b ? 1 : 2);

export const DARST: Task[] = [
  task({
    id: 'g23', karte: 'darst', stufe: 1, familie: 'bild', src: 'nach Buchseite Getriebedarstellung',
    title: 'Drehzahlbild lesen',
    gen: () => ({ zs: pick(ZSD), art: pick(['schieberad', 'kupplung'] as PlanArt[]), ord: [mische(3), mische(3)] }),
    draw: (p) => darstellung(p.art, p.zs, { zeige: ['drehzahl'], titel: 'Drehzahlbild' }),
    text: () => 'Im Drehzahlbild ist Welle I oben (Antrieb, nₐ), Welle II unten. Weiter rechts heisst schneller.',
    asks: (p) => (p.zs as [number, number][]).map((zp, i) => {
      const r = richtIdx(zp);
      return wahl(`${i === 0 ? 'a) n₁' : 'b) n₂'}`, p.ord[i], [RICHT[r], ...RICHT.filter((_, j) => j !== r)], [undefined,
        'Vergleiche, ob der Punkt unten links oder rechts vom Punkt nₐ liegt.', 'Vergleiche, ob der Punkt unten links oder rechts vom Punkt nₐ liegt.']);
    }),
    tipps: () => ['Jede waagrechte Linie ist eine Welle.', 'Die schräge Linie ist ein Radpaar.', 'Nach links unten = langsamer, nach rechts unten = schneller, senkrecht = gleich.'],
    loesung: (p) => (p.zs as [number, number][]).map((zp, i) => `n${['₁', '₂'][i]}: ${RICHT[richtIdx(zp)]}, i = ${zp[1]} : ${zp[0]} = ${fmt(zp[1] / zp[0])}.`),
    loesungsbild: (p) => darstellung(p.art, p.zs, { werte: true }),
  }),

  task({
    id: 'g24', karte: 'darst', stufe: 2, familie: 'rechnen',
    title: 'Drehzahlen für das Drehzahlbild',
    gen: () => ({ zs: pick(ZSD), art: pick(['schieberad', 'kupplung'] as PlanArt[]), nA: pick([800, 1000, 1200, 1500]) }),
    draw: (p) => darstellung(p.art, p.zs, { zeige: ['plan', 'drehzahl'], nA: p.nA }),
    text: (p) => `Welle I dreht mit ${v('nₐ = ' + p.nA + ' /min')}. Zähnezahlen: z₁ = ${p.zs[0][0]}, z₂ = ${p.zs[0][1]}, z₃ = ${p.zs[1][0]}, z₄ = ${p.zs[1][1]}. Berechne n₁ und n₂ auf Welle II.`,
    asks: (p) => nAus(p.nA, p.zs).map((n, i) => ({ k: i === 0 ? 'n_1' : 'n_2', unit: '1/min', v: n })),
    fehler: (p) => [{ ask: 0, v: (p.nA * p.zs[0][1]) / p.zs[0][0], msg: 'n₁ = nₐ · z₁ : z₂. Das treibende Rad steht im Zähler.' }],
    tipps: () => ['Jedes Radpaar gibt eine Drehzahl auf Welle II.', 'n_ab = n_an · z_treibend : z_getrieben', 'n₁ = nₐ · z₁ : z₂, n₂ = nₐ · z₃ : z₄'],
    loesung: (p) => nAus(p.nA, p.zs).map((n, i) => eq(`n${['₁', '₂'][i]} = ${p.nA} · ${p.zs[i][0]} : ${p.zs[i][1]} = `) + v(fmt(n) + ' /min')),
    loesungsbild: (p) => darstellung(p.art, p.zs, { zeige: ['plan', 'drehzahl'], nA: p.nA, werte: true }),
  }),

  task({
    id: 'g25', karte: 'darst', stufe: 1, familie: 'bild',
    title: 'Kraftflussbild lesen',
    gen: () => ({ zs: pick(ZSD), art: pick(['schieberad', 'kupplung'] as PlanArt[]), welche: pick([0, 1]), ord: [mische(3), mische(3)] }),
    draw: (p) => darstellung(p.art, p.zs, { zeige: ['plan', 'kraft'] }),
    text: () => 'Oben der Getriebeplan, unten das Kraftflussbild. Die senkrechten Striche liegen unter den Radpaaren.',
    asks: (p) => [
      wahl(`a) Über welches Radpaar läuft ${p.welche === 0 ? 'n₁' : 'n₂'}?`, p.ord[0], p.welche === 0 ? ['z₁/z₂', 'z₃/z₄', 'beide Paare'] : ['z₃/z₄', 'z₁/z₂', 'beide Paare'], [undefined,
        'Schau, an welchem senkrechten Strich die Linie die Stufe macht.', 'Jede Linie macht nur eine Stufe. Also nur ein Paar.']),
      wahl('b) Was bedeutet die Stufe in einer Linie?', p.ord[1], ['Die Kraft wechselt von Welle I auf Welle II.', 'Die Kraft wird an dieser Stelle gebremst.', 'Die Welle wird an dieser Stelle gelagert.'], [undefined,
        'Gebremst wird nichts. Die Linie zeigt nur den Weg.', 'Lager zeichnet man im Getriebeplan, nicht im Kraftflussbild.']),
    ],
    tipps: () => ['Jede Linie ist ein Weg der Kraft, also eine Drehzahl.', 'Oben ist Welle I, unten Welle II.', 'Die Stufe liegt beim Radpaar, das die Kraft überträgt.'],
    loesung: (p) => [`a) ${p.welche === 0 ? 'n₁ läuft über z₁/z₂' : 'n₂ läuft über z₃/z₄'}.`, 'b) An der Stufe geht die Kraft über ein Radpaar von Welle I auf Welle II.'],
  }),

  task({
    id: 'g26', karte: 'darst', stufe: 1, familie: 'begruenden',
    title: 'Welches Bild beantwortet die Frage?',
    gen: () => ({ ord: [mische(3), mische(3), mische(3)] }),
    draw: () => darstellung('kupplung', [[30, 60], [60, 30]]),
    text: () => 'Für ein Getriebe gibt es drei Hilfsbilder. Welches Bild zeigt dir die Antwort am schnellsten?',
    asks: (p) => {
      const B3 = ['Getriebeplan', 'Drehzahlbild', 'Kraftflussbild'];
      const q = (k: string, o: number[], r: number, w: string[]) => wahl(k, o, [B3[r], ...B3.filter((_, j) => j !== r)], [undefined, ...w]);
      return [
        q('a) Ist n₂ schneller oder langsamer als nₐ?', p.ord[0], 1, ['Das Kraftflussbild zeigt den Weg, nicht die Geschwindigkeit.', 'Der Plan zeigt die Teile. Die Drehzahl muss man dort erst ausrechnen.']),
        q('b) Über welches Radpaar läuft n₁?', p.ord[1], 2, ['Das Drehzahlbild zeigt, wie schnell, nicht über welches Rad.', 'Im Plan muss man den Weg selbst suchen. Das Kraftflussbild zeigt ihn direkt.']),
        q('c) Wo sitzt die Schaltmuffe?', p.ord[2], 0, ['Im Drehzahlbild gibt es keine Bauteile.', 'Das Kraftflussbild zeigt keine Bauteile.']),
      ];
    },
    tipps: () => ['Getriebeplan = Bauteile.', 'Drehzahlbild = wie schnell.', 'Kraftflussbild = welcher Weg.'],
    loesung: () => ['a) Drehzahlbild.', 'b) Kraftflussbild.', 'c) Getriebeplan.'],
  }),

  task({
    id: 'g27', karte: 'darst', stufe: 2, familie: 'fehler',
    title: 'Fehler im Drehzahlbild finden',
    gen: () => ({ ord: mische(4) }),
    draw: () => darstellung('kupplung', [[30, 60], [60, 30]], { zeige: ['drehzahl'], titel: 'Drehzahlbild' }),
    text: () => 'Lena sagt zum Drehzahlbild: «n₂ liegt rechts von nₐ. Also dreht Welle II bei n₂ langsamer als Welle I.» Was stimmt?',
    asks: (p) => [wahl('Bewertung', p.ord,
      ['Falsch: rechts heisst schneller, n₂ ist ins Schnelle.', 'Richtig: rechts heisst langsamer, n₂ ist ins Langsame.', 'Falsch: n₂ und nₐ sind gleich schnell.', 'Richtig: im Drehzahlbild zählt nur die Länge der Linie.'], [undefined,
        'Im Drehzahlbild steigt die Drehzahl nach rechts.',
        'Gleich schnell wäre eine senkrechte Linie.',
        'Es zählt die Richtung der Linie, nicht ihre Länge.'])],
    tipps: () => ['Wo liegt im Drehzahlbild «schneller»?', 'Senkrecht = gleich schnell.', 'Eine Linie nach rechts unten heisst: ins Schnelle.'],
    loesung: () => ['Lena irrt. Rechts von nₐ heisst schneller. n₂ ist eine Übersetzung ins Schnelle (z₃ > z₄).'],
  }),
];

// ---------- Planetengetriebe ----------
type Fall = 'A' | 'B' | 'C' | 'D';
interface FallInfo { fest: Teil | null; an: Teil[]; ab: Teil; text: string; richtung: 0 | 1 | 2; tempo: 0 | 1 | 2 }
// richtung: 0 gleich, 1 entgegen, 2 steht · tempo: 0 langsamer, 1 schneller, 2 gleich schnell
const FALL: Record<Fall, FallInfo> = {
  A: { fest: 'hohlrad', an: ['sonne'], ab: 'steg', text: 'Hohlrad fest, Sonnenrad treibt, Steg treibt ab', richtung: 0, tempo: 0 },
  B: { fest: 'steg', an: ['sonne'], ab: 'hohlrad', text: 'Steg fest, Sonnenrad treibt, Hohlrad treibt ab', richtung: 1, tempo: 0 },
  C: { fest: 'sonne', an: ['hohlrad'], ab: 'steg', text: 'Sonnenrad fest, Hohlrad treibt, Steg treibt ab', richtung: 0, tempo: 0 },
  D: { fest: null, an: ['sonne', 'hohlrad'], ab: 'steg', text: 'Sonnenrad und Hohlrad treiben gemeinsam gleich schnell, Steg treibt ab', richtung: 0, tempo: 2 },
};
const RICHTUNG = ['gleiche Richtung wie der Antrieb', 'Gegenrichtung zum Antrieb', 'steht still'];
const TEMPO = ['langsamer als der Antrieb', 'schneller als der Antrieb', 'gleich schnell wie der Antrieb'];
const PL_Z: [number, number][] = [[20, 16], [24, 18], [30, 15], [18, 21], [36, 18]];
const PL_N = [1200, 1500, 1800, 2400];

export const PLANET: Task[] = [
  task({
    id: 'g28', karte: 'planet', stufe: 1, familie: 'bild', src: 'nach Buchseite Planetengetriebe',
    title: 'Teile des Planetengetriebes',
    gen: () => ({ ord: mische(4) }),
    draw: () => planet({ nummern: true, legende: false }),
    text: () => 'Benenne die Teile 1 bis 4.',
    asks: (p) => {
      const N = ['Sonnenrad', 'Planetenrad', 'Hohlrad', 'Steg (Planetenträger)'];
      const W = ['Das Sonnenrad sitzt in der Mitte.', 'Die Planetenräder laufen zwischen Sonnenrad und Hohlrad.', 'Das Hohlrad ist der äussere Ring mit Innenzähnen.', 'Der Steg trägt die Achsen der Planetenräder.'];
      return N.map((n, i) => wahl(`Teil ${i + 1}`, p.ord, [n, ...N.filter((_, j) => j !== i)], [undefined, ...N.map((_, j) => j).filter((j) => j !== i).map(() => W[i])]));
    },
    tipps: () => ['Wie im Sonnensystem: Die Sonne in der Mitte, die Planeten kreisen darum.', 'Aussen ein Ring mit Zähnen innen.', 'Die Planeten brauchen einen Träger für ihre Achsen.'],
    loesung: () => ['1 Sonnenrad, 2 Planetenrad, 3 Hohlrad, 4 Steg (Planetenträger).'],
  }),

  task({
    id: 'g29', karte: 'planet', stufe: 2, familie: 'bild', src: 'nach Buchseite Planetengetriebe',
    title: 'Schaltzustand: Wie dreht der Abtrieb?',
    gen: () => ({ f: pick(['A', 'B', 'C', 'D'] as Fall[]), ord: [mische(3), mische(3)] }),
    draw: (p) => planet({ fest: FALL[p.f as Fall].fest, an: FALL[p.f as Fall].an }),
    text: (p) => `Grau ist fest, grün wird angetrieben. ${FALL[p.f as Fall].text}. Das Antriebsrad dreht im Uhrzeigersinn.`,
    asks: (p) => {
      const F = FALL[p.f as Fall];
      return [
        wahl(`a) Wie dreht ${F.ab === 'steg' ? 'der Steg' : 'das Hohlrad'}?`, p.ord[0], [RICHTUNG[F.richtung], ...RICHTUNG.filter((_, j) => j !== F.richtung)], [undefined,
          'Halte gedanklich das graue Teil fest und dreh das grüne. Folge einem Planetenrad.', 'Ein Teil steht nur, wenn es festgehalten wird.']),
        wahl('b) Wie schnell?', p.ord[1], [TEMPO[F.tempo], ...TEMPO.filter((_, j) => j !== F.tempo)], [undefined,
          F.tempo === 2 ? 'Zwei Teile drehen gemeinsam. Dann kann sich nichts gegeneinander drehen.' : 'In diesen Schaltzuständen geht es ins Langsame. Schneller wird es erst, wenn man Antrieb und Abtrieb tauscht.',
          F.tempo === 2 ? 'Zwei Teile drehen gemeinsam. Dann kann sich nichts gegeneinander drehen.' : 'Gleich schnell ist es nur, wenn alles als Block dreht.']),
      ];
    },
    tipps: () => ['Ein Teil fest, eines treibt, das dritte treibt ab.', 'Steg fest: Die Planeten drehen nur an Ort, wie Zwischenräder. Das kehrt die Richtung um.', 'Zwei Teile gleich schnell: Das ganze Getriebe dreht als Block.'],
    loesung: (p) => {
      const F = FALL[p.f as Fall];
      const extra: Record<Fall, string> = {
        A: 'Die Planeten rollen im festen Hohlrad ab und nehmen den Steg mit. i = 1 + z_H : z_S.',
        B: 'Die Planeten drehen an Ort wie Zwischenräder. Das Hohlrad läuft rückwärts. i = z_H : z_S.',
        C: 'Die Planeten rollen auf dem festen Sonnenrad ab. i = 1 + z_S : z_H, nur wenig langsamer.',
        D: 'Nichts dreht gegeneinander. Das Getriebe läuft als Block, i = 1.',
      };
      return [`a) ${RICHTUNG[F.richtung]}, b) ${TEMPO[F.tempo]}.`, extra[p.f as Fall]];
    },
    loesungsbild: (p) => {
      const F = FALL[p.f as Fall];
      const d: Partial<Record<Teil | 'planet', 1 | -1 | 0>> = {};
      F.an.forEach((t) => (d[t] = 1));
      d[F.ab] = F.richtung === 1 ? -1 : 1;
      return planet({ fest: F.fest, an: F.an, dreh: d });
    },
  }),

  task({
    id: 'g30', karte: 'planet', stufe: 2, familie: 'rechnen',
    title: 'Planetengetriebe: Hohlrad fest',
    gen: () => ({ z: pick(PL_Z), n: pick(PL_N) }),
    draw: () => planet({ fest: 'hohlrad', an: ['sonne'], dreh: { sonne: 1, steg: 1 } }),
    text: (p) => `Das Hohlrad ist fest. Das Sonnenrad (z_S = ${p.z[0]}) treibt mit ${v('n_S = ' + p.n + ' /min')}. Die Planetenräder haben z_P = ${p.z[1]}. Der Steg treibt ab. Berechne z_H, i und n_St.`,
    asks: (p) => {
      const zH = p.z[0] + 2 * p.z[1], i = 1 + zH / p.z[0];
      return [{ k: 'a) z_H', unit: '', v: zH }, { k: 'b) i', unit: '', v: i }, { k: 'c) n_St', unit: '1/min', v: p.n / i }];
    },
    fehler: (p) => {
      const zH = p.z[0] + 2 * p.z[1];
      return [
        { ask: 0, v: p.z[0] + p.z[1], msg: 'Auf beiden Seiten der Sonne liegt ein Planet: z_H = z_S + 2 · z_P.' },
        { ask: 1, v: zH / p.z[0], msg: 'Beim festen Hohlrad kommt noch 1 dazu: i = 1 + z_H : z_S. Der Steg dreht mit.' },
      ];
    },
    tipps: () => ['Das Hohlrad muss um Sonne und zwei Planeten herum passen.', 'z_H = z_S + 2 · z_P', 'Hohlrad fest: i = 1 + z_H : z_S, n_St = n_S : i'],
    loesung: (p) => {
      const zH = p.z[0] + 2 * p.z[1], i = 1 + zH / p.z[0];
      return [
        `a) ${eq('z_H = z_S + 2 · z_P = ' + p.z[0] + ' + 2 · ' + p.z[1] + ' = ' + zH)}`,
        `b) ${eq('i = 1 + z_H : z_S = 1 + ' + zH + ' : ' + p.z[0] + ' = ' + fmt(i, 3))}`,
        `c) ${eq(v('n_St') + ' = ' + v('n_S') + ' : i = ' + p.n + ' : ' + fmt(i, 3) + ' = ' + v(fmt(p.n / i) + ' /min'))}, gleiche Drehrichtung wie das Sonnenrad.`,
      ];
    },
  }),

  task({
    id: 'g31', karte: 'planet', stufe: 3, familie: 'rechnen',
    title: 'Planetengetriebe: Steg fest',
    gen: () => ({ z: pick(PL_Z), n: pick(PL_N), ord: mische(3) }),
    draw: () => planet({ fest: 'steg', an: ['sonne'], dreh: { sonne: 1, hohlrad: -1, planet: -1 } }),
    text: (p) => `Jetzt ist der Steg fest. Das Sonnenrad (z_S = ${p.z[0]}) treibt mit ${v(p.n + ' /min')}, z_P = ${p.z[1]}. Das Hohlrad treibt ab.`,
    asks: (p) => {
      const zH = p.z[0] + 2 * p.z[1];
      return [
        { k: 'a) i (Betrag)', unit: '', v: zH / p.z[0] },
        { k: 'b) n_H', unit: '1/min', v: (p.n * p.z[0]) / zH },
        wahl('c) Drehrichtung des Hohlrads', p.ord, ['Gegenrichtung zum Sonnenrad', 'gleiche Richtung wie das Sonnenrad', 'steht still'], [undefined,
          'Die Planeten drehen an Ort wie Zwischenräder. Aussenverzahnung auf Aussenverzahnung kehrt um, das Hohlrad folgt dem Planeten.', 'Fest ist der Steg, nicht das Hohlrad.']),
      ];
    },
    fehler: (p) => {
      const zH = p.z[0] + 2 * p.z[1];
      return [{ ask: 0, v: 1 + zH / p.z[0], msg: 'Die «+ 1» gilt nur, wenn der Steg dreht. Hier ist er fest: i = z_H : z_S.' }];
    },
    tipps: () => ['Steg fest: Das ist ein ganz normales Rädergetriebe mit Zwischenrädern.', 'Zwischenräder ändern die Übersetzung nicht: i = z_H : z_S.', 'Sonne → Planet kehrt um. Planet → Hohlrad (innen) behält die Richtung.'],
    loesung: (p) => {
      const zH = p.z[0] + 2 * p.z[1];
      return [
        `${eq('z_H = ' + p.z[0] + ' + 2 · ' + p.z[1] + ' = ' + zH)}`,
        `a) ${eq('i = z_H : z_S = ' + zH + ' : ' + p.z[0] + ' = ' + fmt(zH / p.z[0], 3))}`,
        `b) ${eq(v('n_H') + ' = ' + p.n + ' : ' + fmt(zH / p.z[0], 3) + ' = ' + v(fmt((p.n * p.z[0]) / zH) + ' /min'))}`,
        'c) Gegenrichtung. So entsteht zum Beispiel der Rückwärtsgang im Automatikgetriebe.',
      ];
    },
  }),

  task({
    id: 'g32', karte: 'planet', stufe: 2, familie: 'waswaere',
    title: 'Was wäre, wenn …? Planetengetriebe',
    gen: () => ({ ord: [mische(4), mische(4)] }),
    draw: () => planet({ an: ['sonne'] }),
    text: () => 'Im Automatikgetriebe werden Teile mit Bremsen festgehalten oder mit Kupplungen verbunden.',
    asks: (p) => [
      wahl('a) Kein Teil ist fest, nur das Sonnenrad treibt. Was passiert?', p.ord[0],
        ['Leerlauf: Es wird kein Drehmoment übertragen.', 'Direktgang: Alles dreht als Block mit i = 1.', 'Rückwärtsgang: Das Hohlrad dreht rückwärts.', 'Das Getriebe blockiert und bleibt stehen.'], [undefined,
          'Als Block dreht es nur, wenn zwei Teile verbunden sind.', 'Rückwärts geht es, wenn der Steg festgehalten wird.', 'Blockieren würde es nur, wenn zwei Teile fest wären.']),
      wahl('b) Sonnenrad und Steg werden miteinander gekuppelt. Was passiert?', p.ord[1],
        ['Alles dreht als Block, i = 1.', 'Das Hohlrad dreht doppelt so schnell.', 'Das Hohlrad dreht rückwärts.', 'Die Planeten drehen am schnellsten.'], [undefined,
          'Sind zwei Teile verbunden, kann sich nichts gegeneinander drehen.', 'Rückwärts braucht einen festen Steg.', 'Die Planeten drehen sich gar nicht um ihre eigene Achse.']),
    ],
    tipps: () => ['Ein Planetengetriebe braucht ein festes Teil, um Drehmoment zu übertragen.', 'Ohne festes Teil weichen die Planeten einfach aus.', 'Zwei Teile verbunden = Block.'],
    loesung: () => ['a) Leerlauf. Ohne festes Teil stützt sich nichts ab.', 'b) Direktgang, i = 1. Das ganze Getriebe dreht als Block.'],
  }),
];

// ---------- Differentialgetriebe ----------
export const DIFF: Task[] = [
  task({
    id: 'g33', karte: 'diff', stufe: 1, familie: 'begruenden', src: 'nach Buchseite Differentialgetriebe',
    title: 'Wozu ein Differential?',
    gen: () => ({ ord: [mische(4), mische(4)] }),
    draw: () => differential(),
    text: () => 'Ein Auto fährt eine Linkskurve. Das Differential sitzt in der angetriebenen Achse.',
    asks: (p) => [
      wahl('a) Warum braucht die Achse ein Differential?', p.ord[0],
        ['Das äussere Rad fährt einen längeren Weg und muss schneller drehen.', 'Das innere Rad fährt einen längeren Weg und muss schneller drehen.', 'Beide Räder müssen in der Kurve gleich schnell drehen.', 'Das Differential schaltet in der Kurve einen kleineren Gang.'], [undefined,
          'Innen ist der Kreis kleiner, also der Weg kürzer.', 'Gleich schnell geht nur geradeaus. In der Kurve sind die Wege verschieden.', 'Gänge schaltet das Schaltgetriebe, nicht das Differential.']),
      wahl('b) Wie verteilt das Differential das Antriebsmoment?', p.ord[1],
        ['gleich auf beide Räder, egal wie schnell sie drehen', 'mehr auf das Rad, das schneller dreht', 'mehr auf das Rad, das langsamer dreht', 'nur auf das Rad mit mehr Haftung'], [undefined,
          'Die Drehzahlen dürfen verschieden sein, die Momente bleiben gleich.', 'Die Drehzahlen dürfen verschieden sein, die Momente bleiben gleich.', 'Das macht erst eine Sperre. Ein offenes Differential teilt gleich.']),
    ],
    tipps: () => ['Zeichne zwei Kreise für die Kurve: innen und aussen.', 'Die Ausgleichsräder im Käfig erlauben verschiedene Drehzahlen.', 'Das Moment teilt sich halb-halb.'],
    loesung: () => ['a) Aussen ist der Weg länger. Das Differential lässt das äussere Rad schneller drehen.', 'b) Das Moment geht gleich auf beide Abtriebswellen, unabhängig von der Drehzahl.'],
  }),

  task({
    id: 'g34', karte: 'diff', stufe: 2, familie: 'rechnen',
    title: 'Differential: Drehzahlen in der Kurve',
    gen: () => ({ n1: pick([1200, 1500, 1800, 2400]), zk: pick([9, 10, 12]), zt: pick([36, 40, 41, 43]), d: pick([20, 30, 40]) }),
    draw: () => differential(),
    text: (p) => {
      const nK = (p.n1 * p.zk) / p.zt;
      return `Die Antriebswelle dreht mit ${v('n₁ = ' + p.n1 + ' /min')}. Antriebskegelrad z = ${p.zk}, Tellerrad z = ${p.zt}. In einer Kurve dreht Abtrieb 1 mit ${v('n₂ = ' + fmt(nK + p.d) + ' /min')}. Berechne die Drehzahl des Käfigs n_K und von Abtrieb 2.`;
    },
    asks: (p) => {
      const nK = (p.n1 * p.zk) / p.zt;
      return [{ k: 'a) n_K', unit: '1/min', v: nK }, { k: 'b) n₃', unit: '1/min', v: 2 * nK - (nK + p.d) }];
    },
    fehler: (p) => {
      const nK = (p.n1 * p.zk) / p.zt;
      return [
        { ask: 0, v: (p.n1 * p.zt) / p.zk, msg: 'Ins Langsame wird geteilt: n_K = n₁ · z_Kegelrad : z_Tellerrad.' },
        { ask: 1, v: nK, msg: 'In der Kurve drehen die Räder verschieden. Es gilt n₂ + n₃ = 2 · n_K.' },
      ];
    },
    tipps: () => ['Das Tellerrad dreht den Käfig.', 'n_K = n₁ · z_Kegelrad : z_Tellerrad', 'Der Mittelwert der beiden Abtriebe ist n_K: n₂ + n₃ = 2 · n_K.'],
    loesung: (p) => {
      const nK = (p.n1 * p.zk) / p.zt, n2 = nK + p.d;
      return [
        `a) ${eq(v('n_K') + ' = ' + p.n1 + ' · ' + p.zk + ' : ' + p.zt + ' = ' + v(fmt(nK) + ' /min'))}`,
        `b) ${eq(v('n₃') + ' = 2 · n_K − n₂ = 2 · ' + fmt(nK) + ' − ' + fmt(n2) + ' = ' + v(fmt(2 * nK - n2) + ' /min'))}`,
        `Abtrieb 1 dreht ${p.d} /min schneller, Abtrieb 2 genau so viel langsamer.`,
      ];
    },
  }),

  task({
    id: 'g35', karte: 'diff', stufe: 3, familie: 'waswaere',
    title: 'Ein Rad steht auf Eis',
    gen: () => ({ nK: pick([200, 250, 300, 400]), ord: mische(4) }),
    draw: () => differential(),
    text: (p) => `Der Käfig dreht mit ${v('n_K = ' + p.nK + ' /min')}. Ein Rad steht auf festem Boden und wird vom Auto blockiert (n₃ = 0). Das andere ist frei.`,
    asks: (p) => [
      { k: 'a) n₂', unit: '1/min', v: 2 * p.nK },
      wahl('b) Warum kommt ein Auto mit einem Rad auf Eis kaum vom Fleck?', p.ord,
        ['Das Moment ist auf beiden Seiten gleich, also so klein wie am rutschenden Rad.', 'Das Rad auf Eis bekommt das ganze Moment und das andere keines.', 'Das Differential sperrt automatisch und blockiert beide Räder.', 'Das Rad auf festem Boden dreht doppelt so schnell und rutscht.'], [undefined,
          'Das Moment teilt sich immer gleich. Es ist auf beiden Seiten klein.', 'Ein offenes Differential sperrt nicht von selbst.', 'Das Rad auf Eis dreht durch, nicht das auf festem Boden.']),
    ],
    fehler: (p) => [{ ask: 0, v: p.nK, msg: 'n₂ + n₃ = 2 · n_K. Steht ein Rad, dreht das andere doppelt so schnell wie der Käfig.' }],
    tipps: () => ['n₂ + n₃ = 2 · n_K', 'Setze n₃ = 0 ein.', 'Das Moment ist auf beiden Seiten gleich gross.'],
    loesung: (p) => [`a) ${eq('n₂ = 2 · n_K − n₃ = 2 · ' + p.nK + ' − 0 = ' + v(2 * p.nK + ' /min'))}`, 'b) Das rutschende Rad kann kaum Moment abstützen. Weil das Moment gleich verteilt wird, bekommt auch das gute Rad nur wenig. Abhilfe: Differentialsperre.'],
  }),
];

/** Satz zur Übersetzung: ins Langsame oder ins Schnelle. */
function i_satz(i: number) {
  return i > 1 ? 'i > 1: Übersetzung ins Langsame, die Abtriebswelle dreht langsamer.' : 'i < 1: Übersetzung ins Schnelle, die Abtriebswelle dreht schneller.';
}
