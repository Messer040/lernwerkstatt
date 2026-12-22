// «Lager im Schnitt: Training», Teil B: axiale Sicherung beschreiben (la89, la90), Spiel einstellen (la91),
// Einbaufehler finden (la92), Eigenschaften des Lagerwerkstoffs anwenden (la93). Eigene Situationen, eigene Bilder.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { ord, sauber, W } from '../hilfe';
import * as B from './training-b-bilder';

const MW = (s: string) => `eigene Aufgabe zu Machine World, S. ${s}`;
type Falsch = [string, string];

// ---------- la89: Teile am Aussenring ----------
const HALT: Record<B.Aussen, { name: string; merk: string; satz: string }> = {
  schulter: { name: 'Gehäuseschulter', merk: 'Es ist kein eigenes Teil: gleiche Schraffur wie das Gehäuse, die Bohrung wird hier enger.', satz: 'an der Gehäuseschulter' },
  deckel: { name: 'Geschlossener Deckel', merk: 'Das Teil ist angeschraubt und geht bis zur Achse durch. Die Welle endet dahinter. Sein Zentrierrand drückt auf den Aussenring.', satz: 'am Zentrierrand des Deckels' },
  flansch: { name: 'Dichtungsflansch', merk: 'Das Teil ist angeschraubt, die Welle geht hindurch. Im Loch sitzt ein Dichtring (Rechteck mit Kreuz).', satz: 'am Dichtungsflansch' },
  ring: { name: 'Sicherungsring', merk: 'Es ist ein schmaler, schwarzer Ring in einer Nut der Gehäusebohrung.', satz: 'am Sicherungsring in der Gehäusebohrung' },
};
/** [Seite mit Wellenbund, Gegenseite] */
const PAARE: [B.Aussen, B.Aussen][] = [['schulter', 'deckel'], ['flansch', 'deckel'], ['ring', 'deckel'], ['schulter', 'ring'], ['flansch', 'ring'], ['flansch', 'schulter']];
const haltFrage = (k: string, o: number[], t: B.Aussen) =>
  W(k, o, HALT[t].name, (Object.keys(HALT) as B.Aussen[]).filter((x) => x !== t).map((x) => [HALT[x].name, `Schau genau hin. ${HALT[t].merk}`] as Falsch));

// ---------- la90: Haltestellen ----------
const TEIL = { bund: 'Wellenbund', schulter: 'Gehäuseschulter', deckel: 'Deckel', mutter: 'Nutmutter mit Sicherungsblech', wring: 'Sicherungsring (Welle)', gring: 'Sicherungsring (Bohrung)' };
type TeilId = keyof typeof TEIL;
const TEIL_WO: Record<TeilId, string> = {
  bund: 'Der Wellenbund ist die dickere Stelle der Welle. Er stützt den Innenring von der Wellenmitte her.',
  schulter: 'Die Gehäuseschulter gehört zum Gehäuse. Sie stützt den Aussenring.',
  deckel: 'Der Deckel ist aussen angeschraubt. Er drückt nur auf den Aussenring.',
  mutter: 'Die Nutmutter sitzt auf dem Gewinde der Welle. Sie drückt nur auf den Innenring.',
  wring: 'Dieser Ring sitzt in einer Nut der Welle, neben dem Innenring.',
  gring: 'Dieser Ring sitzt in einer Nut der Gehäusebohrung, neben dem Aussenring.',
};

const haltTeile = (p: { innen: 'mutter' | 'ring'; aussen: 'deckel' | 'ring' }): TeilId[] =>
  [p.innen === 'mutter' ? 'mutter' : 'wring', 'bund', p.aussen === 'deckel' ? 'deckel' : 'gring', 'schulter'];

// ---------- la92: Einbaufehler ----------
type Folge = 'reibt' | 'wandert' | 'waerme';
const FOLGE: Record<Folge, string> = {
  reibt: 'Ein drehendes und ein stehendes Teil reiben',
  wandert: 'Die Welle kann axial hin und her wandern',
  waerme: 'Die Welle verspannt sich nur bei Wärme',
};
const FALL: Record<B.FehlerB, { was: string; bild: string; folge: Folge; warum: string; hilfe: string; falsch: Falsch[] }> = {
  ohneBlech: {
    was: 'Die Nutmutter ist nicht gegen Lösen gesichert', bild: 'Zwischen Innenring und Nutmutter fehlt das Sicherungsblech.', folge: 'wandert',
    warum: 'Durch Schwingungen löst sich die Mutter mit der Zeit. Dann ist der Innenring auf dieser Seite nicht mehr gehalten.',
    hilfe: 'Sicherungsblech unter die Mutter legen, Lasche umbiegen',
    falsch: [['Sicherungsring aussen neben den Aussenring setzen', 'Der Aussenring ist schon gehalten. Das Problem ist die Mutter auf der Welle.'], ['Nutmutter doppelt so breit machen, sonst nichts', 'Auch eine breite Mutter kann sich losdrehen. Es braucht eine Sicherung.']],
  },
  deckelInnen: {
    was: 'Der Deckel drückt auf den falschen Lagerring', bild: 'Der Rand des Deckels liegt am Innenring an, der Aussenring ist auf dieser Seite frei.', folge: 'reibt',
    warum: 'Der Innenring dreht mit der Welle, der Deckel steht still. Sie reiben und werden heiss. Dazu ist der Aussenring nur auf einer Seite gehalten.',
    hilfe: 'Rand des Deckels grösser machen, bis er am Aussenring anliegt',
    falsch: [['Rand des Deckels kleiner machen, bis er an der Welle anliegt', 'Auch die Welle dreht. Der Deckel darf kein drehendes Teil berühren.'], ['Deckel fester anziehen, damit der Innenring sicher sitzt', 'Dann reibt es noch stärker. Der Deckel gehört an den Aussenring.']],
  },
  bundHoch: {
    was: 'Der Wellenbund berührt auch den Aussenring', bild: 'Der Bund ist so hoch, dass er an beiden Ringen anliegt.', folge: 'reibt',
    warum: 'Der Bund dreht mit der Welle, der Aussenring steht im Gehäuse. Die Flächen reiben und werden heiss.',
    hilfe: 'Bund kleiner drehen, er darf nur den Innenring stützen',
    falsch: [['Bund grösser drehen, damit er beide Ringe sicher stützt', 'Genau das ist der Fehler: Ein drehender Bund darf den stehenden Ring nicht berühren.'], ['Bund weglassen, der Sitz auf der Welle genügt', 'Dann fehlt dem Innenring die Stütze auf dieser Seite.']],
  },
  schulterHoch: {
    was: 'Die Gehäuseschulter berührt auch den Innenring', bild: 'Die Schulter reicht so weit nach innen, dass sie an beiden Ringen anliegt.', folge: 'reibt',
    warum: 'Die Schulter steht still, der Innenring dreht mit der Welle. Die Flächen reiben und werden heiss.',
    hilfe: 'Bohrung der Schulter grösser machen, nur der Aussenring liegt an',
    falsch: [['Bohrung der Schulter kleiner machen, bis sie die Welle führt', 'Dann reibt die Schulter auch noch an der Welle. Führen soll das Lager.'], ['Schulter ganz weglassen, der Deckel allein genügt', 'Dann ist der Aussenring nur auf einer Seite gehalten.']],
  },
  nutWeit: {
    was: 'Die Nut auf der Welle liegt zu weit aussen', bild: 'Zwischen Innenring und Sicherungsring bleibt ein Spalt.', folge: 'wandert',
    warum: 'Der Innenring liegt nicht am Sicherungsring an. Bei wechselnder Axialkraft kann die Welle im Innenring um den Spalt hin und her rutschen.',
    hilfe: 'Nut näher ans Lager setzen, der Ring muss anliegen',
    falsch: [['Nut tiefer drehen, damit der Ring satter sitzt', 'Der Spalt bleibt gleich gross. Falsch ist die Lage der Nut, nicht die Tiefe.'], ['Spalt lassen, er gleicht die Wärmedehnung aus', 'Bei einem Festlager muss der Innenring beidseitig anliegen. Ausgleichen soll das Loslager.']],
  },
};
const FEHLER = Object.keys(FALL) as B.FehlerB[];
const fallBild = (f: B.FehlerB, flip: boolean, loesung = false) => B.lagerstelle({
  bund: 'schulter', gegen: f === 'ohneBlech' || f === 'nutWeit' ? 'ring' : 'deckel', innen: f === 'ohneBlech' || f === 'bundHoch' ? 'mutter' : 'ring', flip,
  ...(loesung ? { titel: 'So ist es richtig' } : { fehler: f }),
});

// ---------- la91: Nutmuttern für Wälzlager, TB S. 278 (DIN 981) ----------
export const NUTMUTTER = [
  { nr: 5, d: 25, P: 1.5 }, { nr: 6, d: 30, P: 1.5 }, { nr: 7, d: 35, P: 1.5 }, { nr: 8, d: 40, P: 1.5 }, { nr: 9, d: 45, P: 1.5 }, { nr: 10, d: 50, P: 1.5 },
  { nr: 11, d: 55, P: 2 }, { nr: 12, d: 60, P: 2 }, { nr: 13, d: 65, P: 2 }, { nr: 14, d: 70, P: 2 },
];
/** Axialer Weg in mm beim Drehen um w Grad. */
export const mutterWeg = (P: number, w: number) => (P * w) / 360;
export const mutterWinkel = (P: number, s: number) => (s / P) * 360;

// ---------- la93: Eigenschaften ----------
type Eig = 'weich' | 'verschleiss' | 'notlauf' | 'korr' | 'daempf';
const EIG: Record<Eig, [string, string]> = {
  weich: ['Weicher als die Welle', 'Weicher als die Welle: Dann nützt sich die billige Buchse ab, die Welle bleibt glatt.'],
  verschleiss: ['Verschleissfest', 'Verschleissfest: Die Buchse behält lange ihr Mass, das Spiel bleibt klein.'],
  notlauf: ['Gute Notlaufeigenschaften', 'Gute Notlaufeigenschaften: Das Lager übersteht kurze Zeit ohne Öl, ohne zu fressen.'],
  korr: ['Korrosionsbeständig', 'Korrosionsbeständig: Wasser und feuchte Luft greifen die Buchse nicht an.'],
  daempf: ['Schwingungsdämpfend', 'Schwingungsdämpfend: Die Buchse schluckt Stösse und Schwingungen.'],
};
const EIGS = Object.keys(EIG) as Eig[];
const BEFUND: Record<B.Schaden, { e: Eig; text: string }> = {
  riefen: { e: 'weich', text: 'Bei der Revision ist die Buchse fast wie neu. Die Welle sieht aus wie im Bild.' },
  spiel: { e: 'verschleiss', text: 'Nach wenigen Wochen klappert das Lager. Die Welle ist noch masshaltig, die Buchse sieht aus wie im Bild. Öl war immer genug da.' },
  rost: { e: 'korr', text: 'Eine Pumpe stand den Winter über still. Beim Ausbau sieht die Buchse aus wie im Bild.' },
};
const WUNSCH: Record<Eig, string[]> = {
  weich: ['Bei jeder Revision soll man nur die billige Buchse wechseln. Die teure Kurbelwelle bleibt drin.'],
  verschleiss: ['Ein Förderband läuft Tag und Nacht. Das Lagerspiel soll auch nach Jahren noch klein sein.'],
  notlauf: ['Beim Anfahren am Morgen fehlt der Buchse einige Sekunden lang das Öl. Sie darf nicht fressen.', 'Die Ölpumpe fällt aus. Das Lager soll durchhalten, bis die Maschine abgestellt ist.'],
  korr: ['Ein Rührwerk arbeitet in Salzwasser. Die Buchse ist immer nass.'],
  daempf: ['Eine Exzenterpresse schlägt bei jedem Hub. Das Gehäuse soll davon möglichst wenig spüren.', 'Ein Brecher rüttelt stark. Die Buchse soll das Rütteln nicht hart ans Gehäuse weitergeben.'],
};
const eigFrage = (k: string, o: number[], e: Eig) => W(k, o, EIG[e][0], EIGS.filter((x) => x !== e).map((x) => [EIG[x][0], `${EIG[x][1]} Das ist hier nicht das Thema.`] as Falsch));

export const TRAINING_B: Task[] = sauber([
  task({
    id: 'la89', karte: 'schnitt', stufe: 2, familie: 'bild', src: MW('121–122'),
    title: 'Was hält den Aussenring?',
    gen: () => ({ p: pick(PAARE), innen: pick(['mutter', 'ring'] as const), flip: pick([false, true]), k: pick(['l', 'r'] as const), o: ord(4, 4, 4) }),
    draw: (p) => B.lagerstelle({ bund: p.p[0], gegen: p.p[1], innen: p.innen, flip: p.flip, kraft: p.k, nummern: true }),
    loesungsbild: (p) => B.lagerstelle({ bund: p.p[0], gegen: p.p[1], innen: p.innen, flip: p.flip, kraft: p.k, nummern: true, fluss: true }),
    text: (p) => `Halbschnitt einer Lagerstelle: Das Gehäuse steht, die Welle dreht. Die Teile 1 (links) und 2 (rechts) halten den <b>Aussenring</b> axial. a) Was ist 1? b) Was ist 2? c) Die Kraft F_a schiebt die Welle nach ${p.k === 'r' ? 'rechts' : 'links'}. Welches Teil hält den Aussenring dagegen?`,
    asks: (p) => {
      const [l, r] = p.flip ? [p.p[1], p.p[0]] : p.p, richtig = p.k === 'r' ? 2 : 1;
      return [
        haltFrage('a) Teil 1', p.o[0], l),
        haltFrage('b) Teil 2', p.o[1], r),
        W('c) hält gegen F_a', p.o[2], `Nur Teil ${richtig}`, [
          [`Nur Teil ${3 - richtig}`, `Teil ${3 - richtig} liegt auf der anderen Seite. Der Aussenring drückt von ihm weg.`],
          ['Teil 1 und Teil 2', 'Der Aussenring kann nur gegen die Seite drücken, zu der ihn die Kraft schiebt.'],
          ['Keines von beiden', 'Die Kugel gibt die Kraft an den Aussenring weiter. Er muss sich irgendwo abstützen.'],
        ]),
      ];
    },
    tipps: () => ['Vergleiche die Schraffuren: Gleiche Schraffur ohne Trennlinie heisst gleiches Teil.', 'Angeschraubt? Dann schau, ob die Welle durch das Teil hindurchgeht. In einer Nut? Dann ist es ein Ring.', 'Zu c): Folge der Kraft: Welle → Innenring → Kugel → Aussenring → haltendes Teil.'],
    loesung: (p) => {
      const [l, r] = p.flip ? [p.p[1], p.p[0]] : p.p, t = p.k === 'r' ? r : l;
      return [
        `a) Teil 1 = ${HALT[l].name}. ${HALT[l].merk}`,
        `b) Teil 2 = ${HALT[r].name}. ${HALT[r].merk}`,
        `c) Teil ${p.k === 'r' ? 2 : 1}. Die Kraft geht von der Welle über Innenring, Kugel und Aussenring in dieses Teil und dann ins Gehäuse (dicke Linie im Lösungsbild).`,
        `So schreibst du es in der Prüfung: «Der Aussenring liegt links ${HALT[l].satz} an und rechts ${HALT[r].satz}. Er ist damit in beide Richtungen axial gehalten.»`,
        ...(t === 'schulter' ? [] : [`Teil ${p.k === 'r' ? 2 : 1} muss die ganze Axialkraft aushalten${t === 'ring' ? '. Bei einem Sicherungsring trägt der Rand der Nut.' : ', auch seine Schrauben.'}`]),
      ];
    },
  }),
  task({
    id: 'la90', karte: 'schnitt', stufe: 3, familie: 'bild', src: MW('121–122'),
    title: 'Vier Haltestellen am Festlager',
    gen: () => ({ innen: pick(['mutter', 'ring'] as const), aussen: pick(['deckel', 'ring'] as const), los: pick(['rille', 'rille', 'nu'] as const), flip: pick([false, true]), nr: [...mischen([1, 2, 3, 4]), ...pick([[5, 6, 7, 8], [7, 8, 5, 6]])], o: ord(4, 4, 4, 4, 4) }),
    draw: (p) => B.achtStellen(p),
    loesungsbild: (p) => B.achtStellen({ ...p, loesung: true }),
    text: () => 'Jeder Lagerring kann links und rechts gehalten sein. Das gibt vier Stellen pro Lager. <b>Festlager:</b> Welches Teil hält an den Stellen 1, 2, 3 und 4? <b>Loslager:</b> An welchen der Stellen 5 bis 8 ist absichtlich Luft?',
    asks: (p) => {
      // Reihenfolge wie im Bild: innen aussen, innen Mitte, aussen aussen, aussen Mitte. An jeder Stelle stehen dieselben vier Teile zur Wahl.
      const teile = haltTeile(p);
      const stelle = (n: number) => {
        const t = teile[p.nr.indexOf(n)];
        return W(`Stelle ${n}`, p.o[n - 1], TEIL[t], teile.filter((x) => x !== t).map((x) => [TEIL[x], TEIL_WO[x]] as Falsch));
      };
      const aussen = [p.nr[6], p.nr[7]].sort().join(' und '), innen = [p.nr[4], p.nr[5]].sort().join(' und ');
      const A = `Stellen ${aussen}`, I = `Stellen ${innen}`, K = 'An keiner Stelle', V = 'An allen vier Stellen';
      return [
        ...[1, 2, 3, 4].map(stelle),
        p.los === 'rille'
          ? W('Loslager: Luft', p.o[4], A, [[I, 'Der Innenring liegt am Wellenbund und am Sicherungsring an. Er wandert mit der Welle.'], [K, 'Schau neben dem Aussenring: Links und rechts bleibt ein Spalt.'], [V, 'Dann würde der Innenring auf der Welle wandern. Er muss fest sitzen.']])
          : W('Loslager: Luft', p.o[4], K, [[A, 'Der Aussenring liegt an Schulter und Flansch an. Schau, was für ein Lager es ist.'], [I, 'Der Innenring liegt am Wellenbund und am Sicherungsring an.'], [V, 'Alle vier Stellen liegen an. Die Verschiebung passiert hier an einem anderen Ort.']]),
      ];
    },
    tipps: () => ['Innenring = Teile auf der Welle. Aussenring = Teile im Gehäuse.', 'Geh immer gleich vor: Innenring links, Innenring rechts, Aussenring links, Aussenring rechts.', 'Beim Loslager zuerst den Wälzkörper anschauen: Kugel oder Rolle? Hat der Innenring eine Rille oder ist er glatt?'],
    loesung: (p) => {
      const t = haltTeile(p), [ia, im, aa, am] = t.map((x) => TEIL[x]);
      const [il, ir, al, ar] = p.flip ? [im, ia, am, aa] : [ia, im, aa, am]; // links, rechts
      return [
        `Festlager: ${[1, 2, 3, 4].map((n) => `${n} = ${TEIL[t[p.nr.indexOf(n)]]}`).join(', ')}.`,
        p.los === 'rille'
          ? `Loslager: Luft an den Stellen ${[p.nr[6], p.nr[7]].sort().join(' und ')}. Der Aussenring gleitet im Gehäuse, wenn die Welle warm und länger wird.`
          : 'Loslager: keine Luft, alle vier Stellen liegen an. Es ist ein Zylinderrollenlager mit glattem Innenring (Bauform NU). Der Innenring verschiebt sich unter den Rollen.',
        `So schreibst du es in der Prüfung: «Festlager: Innenring links ${il}, rechts ${ir}. Aussenring links ${al}, rechts ${ar}.»`,
        `«Loslager: Innenring zwischen Wellenbund und Sicherungsring. Aussenring ${p.los === 'rille' ? 'frei verschiebbar zwischen Gehäuseschulter und Dichtungsflansch' : 'zwischen Gehäuseschulter und Dichtungsflansch verspannt'}.»`,
      ];
    },
  }),
  task({
    id: 'la91', karte: 'schnitt', stufe: 3, familie: 'kette', src: 'eigene Aufgabe zu Fachkunde Metall S. 445; Nutmutter und Sicherungsblech: Tabellenbuch S. 278 (DIN 981, DIN 5406)',
    title: 'Lagerspiel mit der Nutmutter einstellen',
    gen: () => ({ m: pick(NUTMUTTER), rueck: pick([false, true]), w: rng(10, 45, 5), s: rng(0.04, 0.16, 0.01), heiss: pick([false, true]), flip: pick([false, true]), tausch: pick([false, true]), o: ord(4, 4, 4) }),
    draw: (p) => B.kegelLagerung(p),
    loesungsbild: (p) => B.mutterVorn({ name: `KM${p.m.nr}`, zurueck: !p.rueck, winkel: `α = ${fmt(p.rueck ? mutterWinkel(p.m.P, p.s) : p.w, p.rueck ? 1 : 0)}°`, weg: `${fmt(p.rueck ? p.s : mutterWeg(p.m.P, p.w), p.rueck ? 2 : 3)} mm` }),
    text: (p) => `Die Trommelwelle einer Seilwinde läuft in zwei Kegelrollenlagern (d = ${p.m.d} mm). Eingestellt wird mit der Nutmutter KM${p.m.nr}. a) Was sind die Teile 1 und 2? b) In welcher Reihenfolge arbeitest du? c) ${p.rueck
      ? `Der Innenring (3) soll um s = ${fmt(p.s, 2)} mm weiter nach innen rücken. Um welchen Winkel α ziehst du die Mutter an?`
      : `Du drehst die Mutter um α = ${p.w}° zurück. Um welchen Weg s kann der Innenring (3) nachrücken?`} Das Gewinde findest du im Tabellenbuch bei den Nutmuttern. d) ${p.heiss
      ? 'Beim Probelauf dreht die Welle schwer und das Lager wird schnell heiss. Was machst du?'
      : 'Beim Probelauf lässt sich die Welle von Hand hin und her schieben, das Lager läuft unruhig. Was machst du?'}`,
    asks: (p) => {
      const teile = (a: string, b: string) => (p.tausch ? `1 ${b}, 2 ${a}` : `1 ${a}, 2 ${b}`);
      const wenigLos = 'Zu wenig Spiel: Mutter etwas lösen', wenigZu = 'Zu wenig Spiel: Mutter mehr anziehen', vielZu = 'Zu viel Spiel: Mutter mehr anziehen', vielLos = 'Zu viel Spiel: Mutter etwas lösen';
      return [
        W('a) Teile', p.o[0], teile('Nutmutter', 'Sicherungsblech'), [
          [teile('Sicherungsblech', 'Nutmutter'), 'Vertauscht. Das Blech ist dünn und liegt zwischen Innenring und Mutter.'],
          [teile('Nutmutter', 'Sicherungsring'), 'Ein Sicherungsring sitzt in einer Nut. Dieses Teil liegt lose auf der Welle und hat eine umgebogene Lasche.'],
          [teile('Distanzhülse', 'Sicherungsblech'), 'Das dicke Teil sitzt auf dem Gewinde. Eine Hülse hat kein Gewinde und stellt nichts ein.'],
        ]),
        W('b) Reihenfolge', p.o[1], 'Blech auflegen, Mutter anziehen, Spiel einstellen, Lasche biegen', [
          ['Blech auflegen, Mutter anziehen, Lasche biegen, Spiel einstellen', 'Ist die Lasche umgebogen, lässt sich die Mutter nicht mehr drehen.'],
          ['Mutter anziehen, Spiel einstellen, Blech auflegen, Lasche biegen', 'Das Blech liegt zwischen Innenring und Mutter. Es muss vor der Mutter auf die Welle.'],
          ['Mutter anziehen, Blech auflegen, Lasche biegen, Spiel einstellen', 'Das Blech muss vor der Mutter auf die Welle, und die Lasche kommt ganz am Schluss.'],
        ]),
        p.rueck ? { k: 'c) α', unit: '°', v: mutterWinkel(p.m.P, p.s), d: 1 } : { k: 'c) s', unit: 'mm', v: mutterWeg(p.m.P, p.w), d: 3 },
        p.heiss
          ? W('d) Probelauf', p.o[2], wenigLos, [[wenigZu, 'Anziehen drückt die Rollen noch stärker in die Laufbahnen.'], [vielZu, 'Bei zu viel Spiel läuft das Lager leicht. Heiss und schwergängig heisst: verspannt.'], [vielLos, 'Bei zu viel Spiel wäre die Welle leicht drehbar und liesse sich verschieben.']])
          : W('d) Probelauf', p.o[2], vielZu, [[vielLos, 'Lösen macht das Spiel noch grösser.'], [wenigLos, 'Bei zu wenig Spiel dreht die Welle schwer. Hier lässt sie sich verschieben.'], [wenigZu, 'Bei zu wenig Spiel lässt sich die Welle nicht von Hand verschieben.']]),
      ];
    },
    fehler: (p) => (p.rueck
      ? [{ ask: 2, v: p.s / p.m.P, msg: 'Das ist der Anteil einer Umdrehung. Für den Winkel noch mal 360° rechnen.' }, { ask: 2, v: p.s * 360, msg: 'Die Steigung P fehlt. Eine Umdrehung verschiebt die Mutter um P, nicht um 1 mm.' }]
      : [{ ask: 2, v: p.w / 360, msg: 'Das ist der Anteil einer Umdrehung. Noch mit der Steigung P multiplizieren.' }, { ask: 2, v: (p.m.P * p.w) / 180, msg: 'Eine ganze Umdrehung hat 360°, nicht 180°.' }]),
    tipps: (p) => ['Das dünne Teil verhindert, dass sich das dicke Teil losdreht.', `Tabellenbuch S. 278, Zeile KM${p.m.nr}: Bei «M… × …» ist die zweite Zahl die Steigung P.`, 'Eine Umdrehung (360°) verschiebt die Mutter um P. Den Rest mit Dreisatz.'],
    loesung: (p) => [
      `a) ${p.tausch ? '1 = Sicherungsblech, 2 = Nutmutter' : '1 = Nutmutter, 2 = Sicherungsblech'}. Teil 3 ist der Innenring.`,
      'b) Blech auflegen (seine Nase greift in die Wellennut). Mutter anziehen und dabei die Welle drehen. Mutter zurückdrehen, bis das Spiel stimmt. Zum Schluss eine Lasche in eine Nut der Mutter biegen.',
      `c) KM${p.m.nr}: Gewinde M${p.m.d} × ${fmt(p.m.P)}, also P = ${fmt(p.m.P)} mm (Tabellenbuch S. 278).`,
      p.rueck
        ? eq(`α = s : P · 360° = ${fmt(p.s, 2)} mm : ${fmt(p.m.P)} mm · 360° = ${fmt(mutterWinkel(p.m.P, p.s), 1)}°`)
        : eq(`s = P · α : 360° = ${fmt(p.m.P)} mm · ${p.w}° : 360° = ${fmt(mutterWeg(p.m.P, p.w), 3)} mm`),
      'Wenig Drehung gibt nur Hundertstel. Darum lässt sich das Spiel mit dem Feingewinde so genau einstellen.',
      `d) ${p.heiss ? 'Heiss und schwergängig: zu wenig Spiel. Mutter etwas lösen, dann wieder sichern.' : 'Verschiebbar und unruhig: zu viel Spiel. Mutter mehr anziehen, dann wieder sichern.'} Die Lasche vorher zurückbiegen.`,
      'Merke: Zur Antwort gehören immer beide Teile: Nutmutter <b>und</b> Sicherungsblech.',
    ],
  }),
  task({
    id: 'la92', karte: 'schnitt', stufe: 3, familie: 'fehler', src: MW('121–122'),
    title: 'Festlager prüfen: Was ist falsch gezeichnet?',
    gen: () => { const f = pick(FEHLER); return { f, x: mischen(FEHLER.filter((q) => q !== f)).slice(0, 3), flip: pick([false, true]), o: ord(4, 3, 3) }; },
    draw: (p) => fallBild(p.f, p.flip),
    loesungsbild: (p) => fallBild(p.f, p.flip, true),
    text: () => 'Du kontrollierst die Zeichnung einer Kollegin. Das Lager soll ein <b>Festlager</b> sein. Die Welle dreht, das Gehäuse steht still. Ein Fehler steckt drin. a) Was ist falsch? b) Was passiert mit der Zeit im Betrieb? c) Wie änderst du es?',
    asks: (p) => {
      const F = FALL[p.f];
      return [
        W('a) Fehler', p.o[0], F.was, p.x.map((x) => [FALL[x].was, `Das trifft hier nicht zu. ${F.bild}`] as Falsch)),
        W('b) Folge', p.o[1], FOLGE[F.folge], (Object.keys(FOLGE) as Folge[]).filter((x) => x !== F.folge).map((x) => [FOLGE[x], F.warum] as Falsch)),
        W('c) Änderung', p.o[2], F.hilfe, F.falsch),
      ];
    },
    tipps: () => ['Welche Teile drehen? Welle, Wellenbund, Mutter, Innenring. Welche stehen? Gehäuse, Deckel, Aussenring.', 'Berührt ein drehendes Teil irgendwo ein stehendes Teil (ausser über die Kugeln)?', 'Geh dann die vier Haltestellen durch: Liegt überall etwas an? Ist jede Mutter gesichert?'],
    loesung: (p) => {
      const F = FALL[p.f];
      return [`a) ${F.was}. ${F.bild}`, `b) ${FOLGE[F.folge]}. ${F.warum}`, `c) ${F.hilfe}. Das Lösungsbild zeigt die richtige Lösung.`, 'Regel: Wellenbund und Nutmutter stützen nur den Innenring. Gehäuseschulter und Deckel stützen nur den Aussenring.'];
    },
  }),
  task({
    id: 'la93', karte: 'schnitt', stufe: 2, familie: 'begruenden', src: MW('119'),
    title: 'Gleitlager: Schaden sehen, Eigenschaft nennen',
    gen: () => {
      const s = pick(['riefen', 'spiel', 'rost'] as const), [b, c] = mischen(EIGS.filter((x) => x !== BEFUND[s].e));
      return { s, b, c, tb: pick(WUNSCH[b]), tc: pick(WUNSCH[c]), o: ord(5, 5, 5, 4) };
    },
    draw: (p) => B.buchse(p.s),
    text: (p) => `Drei Lagerstellen mit Gleitlagerbuchsen. Welche Eigenschaft des Lagerwerkstoffs fehlt oder ist gefragt?<br>a) ${BEFUND[p.s].text}<br>b) ${p.tb}<br>c) ${p.tc}<br>d) Ein Lernender schreibt: «Der Lagerwerkstoff muss weicher als die Welle sein.» Das stimmt, reicht aber nicht. Welche vier Eigenschaften ergänzt du?`,
    asks: (p) => [
      eigFrage('a) Bild', p.o[0], BEFUND[p.s].e),
      eigFrage('b)', p.o[1], p.b),
      eigFrage('c)', p.o[2], p.c),
      W('d) Ergänzung', p.o[3], 'verschleissfest, notlauffähig, korrosionsbeständig, dämpfend', [
        ['verschleissfest, gehärtet, korrosionsbeständig, dämpfend', 'Eine gehärtete Buchse wäre nicht mehr weicher als die Welle.'],
        ['verschleissfest, notlauffähig, wärmedämmend, dämpfend', 'Das Lager soll die Reibungswärme ableiten, nicht zurückhalten.'],
        ['spröde, notlauffähig, korrosionsbeständig, dämpfend', 'Ein spröder Werkstoff bricht bei Stössen.'],
      ]),
    ],
    tipps: () => ['Zu a): Welches Teil ist beschädigt, die Buchse oder die Welle? Welches sollte es sein?', 'Suche im Text das Stichwort: lange Laufzeit, kein Öl, Wasser, Stösse oder billiges Ersatzteil.', 'Notlauf heisst: kurze Zeit ohne genug Schmierung.'],
    loesung: (p) => [
      `a) ${EIG[BEFUND[p.s].e][1]} ${p.s === 'riefen' ? 'Hier war es umgekehrt: Die harte Buchse hat Riefen in die Welle geschliffen.' : p.s === 'spiel' ? 'Hier ist die Bohrung unten in kurzer Zeit ausgelaufen.' : 'Hier hat die Feuchtigkeit die Buchse angegriffen.'}`,
      `b) ${EIG[p.b][1]}`,
      `c) ${EIG[p.c][1]}`,
      'd) verschleissfest, gute Notlaufeigenschaften, korrosionsbeständig, schwingungsdämpfend.',
      'Merke fünf Punkte: weicher als die Welle, verschleissfest, Notlauf, korrosionsbeständig, dämpfend. Weich und verschleissfest ist kein Widerspruch: weicher als die Welle, aber zäh genug für eine lange Laufzeit.',
    ],
  }),
]);
