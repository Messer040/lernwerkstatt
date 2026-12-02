// Aufgaben zum Kapitel Getriebearten: Zahnradgetriebe erkennen und Lage der Wellen.
import { task, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import * as B from './bilder';
import { wellFront, wellSchnitt } from './wellgetriebe';
import { fmt } from '../../../core/zahl';
import { eq, v } from '../../../core/text';
import { ART, ARTEN, type Art } from './bilder';

/** Mischt Optionen; gibt Reihenfolge zurück, damit asks() bei jedem Aufruf gleich bleibt. */
const mische = (n: number) => {
  const r = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};
/** Auswahl aus Optionen (Index 0 = richtig) in gemischter Reihenfolge. */
const wahl = (k: string, ord: number[], opts: string[], why: (string | undefined)[]) => ({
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


// ---------- Wellgetriebe (Harmonic Drive) ----------
const TEIL = ['Antriebswelle', 'Wellengenerator', 'Flexspline', 'Circular Spline', 'Abtriebswelle', 'Gehäuse'];
const TEIL_WHY = [
  'Die grüne Welle links bringt die Drehung ins Getriebe.',
  'Der Wellengenerator ist die elliptische Scheibe mit dem dünnen Kugellager. Er verformt den Flexspline.',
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
    title: 'Wellgetriebe: Teile benennen',
    gen: () => ({ ord: [0, 1, 2, 3].map(() => mische(4)), nr: mische(6).slice(0, 4) }),
    draw: () => wellSchnitt(),
    text: () => 'Das Bild zeigt ein Wellgetriebe (Harmonic Drive) im Schnitt. Benennen Sie die Teile.',
    asks: (p) => p.nr.map((n: number, i: number) => {
      const falsch = [1, 2, 3].map((d) => TEIL[(n + d) % 6]);
      return wahl(`Teil ${n + 1}`, p.ord[i], [TEIL[n], ...falsch], [undefined, TEIL_WHY[n], TEIL_WHY[n], TEIL_WHY[n]]);
    }),
    tipps: () => ['Grün ist der Antrieb, rot der Abtrieb, blau steht fest.', 'Der dünne rote Topf ist elastisch: Flexspline. Der starre blaue Ring: Circular Spline.', 'Die grüne elliptische Scheibe mit dem dünnen Kugellager ist der Wellengenerator.'],
    loesung: () => TEIL.map((t, i) => `${i + 1}) ${t}`),
  }),

  task({
    id: 'g10', karte: 'well', stufe: 2, familie: 'rechnen',
    title: 'Wellgetriebe: Übersetzung und Drehzahl',
    gen: () => { const zf = pick([100, 120, 160, 200]); return { zf, zc: zf + 2, n1: pick([1500, 2000, 3000]), ord: mische(3) }; },
    draw: () => wellFront(0, { pfeil: true }),
    text: (p) => `Ein Wellgetriebe hat einen Flexspline mit z_FS = ${p.zf} Zähnen und einen festen Circular Spline mit z_CS = ${p.zc} Zähnen. Der Wellengenerator dreht mit ${v('n_1 = ' + p.n1 + ' /min')}. Der Flexspline treibt die Abtriebswelle. Berechnen Sie a) die Übersetzung i und b) die Drehzahl n_2.`,
    asks: (p) => [
      { k: 'a) i', unit: '', v: p.zf / (p.zc - p.zf) },
      { k: 'b) n_2', unit: '1/min', v: (p.n1 * (p.zc - p.zf)) / p.zf },
      wahl('c) Wie dreht der Abtrieb?', p.ord, ['entgegen dem Antrieb', 'gleich wie der Antrieb', 'gar nicht, er steht fest'], [undefined,
        'Der Flexspline hat weniger Zähne als der Ring. Pro Umdrehung des Wellengenerators bleibt er um 2 Zähne zurück, also läuft er rückwärts.',
        'Fest steht nur der Circular Spline. Der Flexspline dreht langsam.']),
    ],
    fehler: (p) => [
      { ask: 0, v: p.zc / p.zf, msg: 'Beim Wellgetriebe zählt die Differenz der Zähne: i = z_FS : (z_CS − z_FS).' },
      { ask: 1, v: p.n1 * (p.zf / (p.zc - p.zf)), msg: 'Ins Langsame: n_2 = n_1 : i, nicht n_1 · i.' },
    ],
    tipps: () => ['Der Flexspline hat 2 Zähne weniger als der Circular Spline.', 'Pro Umdrehung des Wellengenerators verschiebt sich der Flexspline um diese 2 Zähne.', 'i = z_FS : (z_CS − z_FS), n_2 = n_1 : i'],
    loesung: (p) => [
      `Formel: ${eq('i = z_FS : (z_CS − z_FS)')}`,
      `a) ${eq('i = ' + p.zf + ' : (' + p.zc + ' − ' + p.zf + ') = ' + fmt(p.zf / (p.zc - p.zf)))}`,
      `b) ${eq(v('n_2') + ' = ' + v('n_1') + ' : i = ' + p.n1 + ' /min : ' + fmt(p.zf / (p.zc - p.zf)) + ' = ' + v(fmt((p.n1 * (p.zc - p.zf)) / p.zf) + ' /min'))}`,
      'c) Der Abtrieb dreht entgegen dem Antrieb. So eine grosse Übersetzung bräuchte mit Stirnrädern mehrere Stufen.',
    ],
    erklaerung: (p) => ({
      schritte: [
        { cap: 'Von vorne: Aussen der feste Ring (Circular Spline), darin der verformbare Flexspline, innen der elliptische Wellengenerator.', bild: () => wellFront(0) },
        { cap: 'Der Wellengenerator drückt den Flexspline zu einer Ellipse. Nur an den zwei Enden der langen Achse greifen die Zähne ein (orange).', bild: () => wellFront(0) },
        { cap: 'Der Wellengenerator dreht (grüner Bogen). Nach einer Achtelumdrehung sind die Eingriffsstellen mitgewandert, wie eine Welle.', bild: () => wellFront(45, { pfeil: true }) },
        { cap: 'Nach einer Viertelumdrehung stehen die Eingriffe oben und unten.', bild: () => wellFront(90, { pfeil: true }) },
        { cap: `Nach einer ganzen Umdrehung des Wellengenerators hat sich der Flexspline nur um ${p.zc - p.zf} Zähne verschoben, rückwärts. Darum i = ${p.zf} : ${p.zc - p.zf} = ${fmt(p.zf / (p.zc - p.zf))}.`, bild: () => wellFront(0) },
      ],
      lesen: ['Blau: Circular Spline, starrer Ring mit Innenverzahnung, fest.', 'Rot: Flexspline, dünnwandig und elastisch, mit Aussenverzahnung.', 'Grün: Wellengenerator mit dünnem Kugellager, sitzt auf der Antriebswelle.', 'Orange Kreise: Zahneingriff.'],
      alltag: 'Wie ein Gummiring, den du mit zwei Fingern in einem Becher herumdrückst: Der Ring rollt langsam in die Gegenrichtung.',
      falle: 'i = z_CS : z_FS rechnen wie bei Stirnrädern. Beim Wellgetriebe zählt die Zahndifferenz.',
      test: 'Wellgetriebe: i = z_FS : (z_CS − z_FS). Sehr grosse Übersetzung in einer Stufe, spielfrei, kompakt, hohle Bauweise möglich.',
    }),
  }),

  task({
    id: 'g11', karte: 'well', stufe: 1, familie: 'begruenden',
    title: 'Wellgetriebe: Wofür und warum?',
    gen: () => ({ ord: [mische(4), mische(4)] }),
    draw: () => wellSchnitt([2, 3, 4]),
    text: () => 'Wellgetriebe werden zum Beispiel in Industrierobotern eingebaut. Warum?',
    asks: (p) => [
      wahl('a) Grösster Vorteil', p.ord[0], ['grosse Übersetzung in einer Stufe, fast ohne Spiel', 'sehr hoher Wirkungsgrad bei kleiner Übersetzung', 'Wellen kreuzen sich wie beim Schneckengetriebe', 'billig und einfach mit Normteilen zu bauen'], [undefined,
        'Der Wirkungsgrad ist eher tiefer als bei Stirnrädern. Der Vorteil ist die grosse Übersetzung.',
        'Antrieb und Abtrieb liegen auf einer Achse (sie fluchten).',
        'Der Flexspline ist ein teures Spezialteil.']),
      wahl('b) Welches Teil verformt sich beim Betrieb?', p.ord[1], ['Flexspline', 'Circular Spline', 'Wellengenerator', 'Gehäuse'], [undefined,
        'Der Circular Spline ist starr.', 'Der Wellengenerator ist starr und elliptisch, er verformt den anderen.', 'Das Gehäuse ist starr.']),
    ],
    tipps: () => ['Denk an einen Roboterarm: Er muss genau und ohne Wackeln positionieren.', 'Spielfrei, weil viele Zähne gleichzeitig im Eingriff sind.', 'Das elastische Teil heisst «flex».'],
    loesung: () => ['a) Sehr grosse Übersetzung (etwa 50 bis 160) in einer Stufe, praktisch spielfrei, kompakt und leicht.', 'b) Der Flexspline verformt sich elastisch bei jeder Umdrehung des Wellengenerators.'],
  }),
];
