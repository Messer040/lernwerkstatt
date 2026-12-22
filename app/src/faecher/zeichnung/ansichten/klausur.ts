// Probeklausur «Ansichten und Schnitte» (30 P). Stoff: TopDesign Kap. 2–4 (S. 27–70). Eigene Worte, eigene Teile und Werte.
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ausw, ord, rfListe, rfLoesung, type Aussage } from '../../maschinen/hilfe';
import { wahl } from '../gps-grundsaetze/aufgaben';
import { waehleAnsicht } from './bilder';
import {
  STOFFE, angefraest, huelseBild, plattenBlock, schnittFehler, schnittWahl, stoffe, vierDraufsichten, zweipunkt, type Flaeche, type SchnittBild,
} from './klausur-bilder';
import { ansicht, spiegelX, spiegelY, type Koerper } from './koerper';

const SRC = 'Probeklausur, Stoff TopDesign';
/** Auswahl unter Bildern A–D in fester Reihenfolge. why[i] = Erklärung zu Bild i. */
const bildwahl = (k: string, a: number, why: string[]) => ({ kind: 'choice' as const, k, opts: ['A', 'B', 'C', 'D'], a, why: why.map((w, i) => (i === a ? undefined : w)) });

// ---------- Operationen ----------
const BLOCK: Koerper = { id: 'op1', name: 'Block mit Nut', plus: [[0, 60, 0, 40, 0, 36]], minus: [[0, 60, 14, 26, 20, 36]] };
const FERTIG: Koerper = { ...BLOCK, id: 'op2', minus: [...BLOCK.minus!, [38, 60, 0, 14, 20, 36]] };
/** Gekürzter Schenkel: [vorn/hinten, links/rechts]. */
const LAGEN: { t: string; k: Koerper }[] = [
  { t: 'vorderen Schenkel rechts', k: FERTIG }, { t: 'vorderen Schenkel links', k: spiegelX(FERTIG) },
  { t: 'hinteren Schenkel rechts', k: spiegelY(FERTIG) }, { t: 'hinteren Schenkel links', k: spiegelX(spiegelY(FERTIG)) },
];

// ---------- Schnittart wählen ----------
const ART: { t: string; r: string; g: string }[] = [
  { t: 'Hülse, aussen glatt, innen viele Absätze', r: 'Vollschnitt', g: 'Aussen einfach, innen kompliziert: Man schneidet das ganze Teil. TopDesign sagt nur «Schnitt» (früher Vollschnitt).' },
  { t: 'Symmetrischer Flansch, aussen und innen wichtig', r: 'Halbschnitt', g: 'Eine Hälfte zeigt die Aussenform, die andere die Innenform.' },
  { t: 'Grosser Block, nur ein kleines Sackloch innen', r: 'Teilschnitt', g: 'Nur ein kleiner Bereich muss sichtbar werden.' },
  { t: 'Langer Träger, das Profil ohne weitere Ansicht zeigen', r: 'Gedrehter Schnitt', g: 'Man klappt die Schnittfläche in die Ansicht. Ihr Umriss ist eine schmale Volllinie.' },
];

// ---------- Fehler in der Baugruppe ----------
const FEHLER: { f: string; g: string; v: string }[] = [
  { f: 'Dieses Teil schneidet man längs nicht.', g: 'Die Welle ist längs geschnitten und schraffiert.', v: 'Wellen, Bolzen und Schrauben zeichnet man in Längsrichtung ungeschnitten.' },
  { f: 'Zwei Nachbarteile: Richtung und Abstand gleich.', g: 'Deckel und Gehäuse haben die gleiche Schraffur.', v: 'Angrenzende Teile schraffiert man in Gegenrichtung oder mit anderem Abstand.' },
  { f: 'Ein Teil hat zwei Schraffurrichtungen.', g: 'Die Buchse ist oben und unten verschieden schraffiert.', v: 'Alle Schnittflächen vom gleichen Teil haben die gleiche Richtung.' },
  { f: 'Hier sind verdeckte Kanten gezeichnet.', g: 'Im Schnitt stehen zwei Strichlinien.', v: 'Im Schnitt lässt man verdeckte Kanten weg.' },
];

const SCHNITTBILD: Record<SchnittBild, string> = {
  richtig: 'Dieses Bild stimmt.',
  gerade: 'Hier geht der Schnitt gerade durch die erste Bohrung. Die anderen Bohrungen sind nicht getroffen.',
  durch: 'Hier geht die mittlere Bohrung ganz durch. Sie hat aber einen Grund.',
  linien: 'An den Umlenkstellen entsteht keine Kante. Die Linien sind falsch.',
};

const STOFF_WHY = [
  'Die Grundschraffur (Volllinien unter 45°) gilt ohne Rücksicht auf den Werkstoff.', 'Kunststoff ist gekreuzt schraffiert.',
  'Flüssigkeit zeichnet man mit waagrechten Strichlinien.', 'Naturstoff zeichnet man mit waagrechten Volllinien.', 'Gas zeichnet man mit kleinen Kreisen.',
];

const AUSSAGEN: Aussage[] = [
  ['Für jedes Teil braucht es mindestens drei Ansichten.', false, 'Man zeichnet nur so viele Ansichten, wie es für die eindeutige Darstellung braucht.'],
  ['Ein Drehteil kommt meistens mit einer Ansicht aus.', true, 'Das Zeichen ⌀ sagt, dass es rund ist. Gezeichnet wird in der Fertigungslage.'],
  ['Die Pfeile an der Schnittlinie zeigen die Betrachtungsrichtung.', true, 'Man schaut in Pfeilrichtung auf die Schnittfläche.'],
  ['Schmale Schnittflächen darf man schwärzen.', true, 'Zum Beispiel bei dünnen Blechen und Profilen.'],
  ['Rippen schneidet man in Längsrichtung und schraffiert sie.', false, 'Rippen werden in der Regel in Längsrichtung nicht geschnitten.'],
  ['Eine unterbrochen gezeichnete Welle bemasst man mit der gezeichneten Länge.', false, 'Die Masszahl ist immer die wirkliche Länge.'],
  ['Bei einem halb gezeichneten symmetrischen Teil stehen je zwei kurze Striche an den Enden der Mittellinie.', true, 'Sie sind schmal, parallel und stehen rechtwinklig zur Mittellinie.'],
  ['Eine Teilansicht verbindet man mit einer breiten Volllinie mit der Hauptansicht.', false, 'Man nimmt eine schmale Strich-Punktlinie. Die Teilansicht selbst hat breite Volllinien.'],
];
/** Breite und Restmass r + k müssen verschieden sein (nicht k = 0,6 · r). */
const FLAECHEN: Flaeche[] = [{ r: 25, k: 20 }, { r: 20, k: 16 }, { r: 15, k: 12 }, { r: 17, k: 8 }, { r: 10, k: 8 }, { r: 30, k: 24 }];
const breite = (p: Flaeche) => 2 * Math.sqrt(p.r ** 2 - p.k ** 2);

export const KLAUSUR: Task[] = [
  task({
    id: 'ank1', karte: 'klausur', stufe: 2, familie: 'kette', src: `${SRC} Kap. 2 (S. 39–40)`,
    title: 'Klausur 1: Zwei Operationen, eine Draufsicht (3 P)',
    gen: () => { const l = pick([0, 1, 2, 3]), a = mischen([0, 1, 2, 3].filter((i) => i !== l)).slice(0, 2); return { l, b: mischen([l, -1, ...a]), r: ord(3) }; },
    draw: (p) => waehleAnsicht(LAGEN[p.l].k, 'D', p.b.map((i) => ansicht(i < 0 ? BLOCK : LAGEN[i].k, 'D'))),
    text: (p) => `Aus einem Quader fräst man zuerst eine durchgehende Nut. Dann kürzt man den ${LAGEN[p.l].t}. Oben siehst du das Fertigteil.`,
    asks: (p) => {
      const why = (i: number) => (i < 0 ? 'Hier fehlt der gekürzte Schenkel.' : `Hier ist der Schenkel am falschen Ort gekürzt: ${LAGEN[i].t.replace('vorderen Schenkel', 'vorn').replace('hinteren Schenkel', 'hinten')}.`);
      return [
        bildwahl('a) Draufsicht vom Fertigteil', p.b.indexOf(p.l), p.b.map(why)),
        bildwahl('b) Draufsicht nach der ersten Operation', p.b.indexOf(-1), p.b.map(() => 'Hier ist schon ein Schenkel gekürzt. Nach der ersten Operation gibt es nur die Nut.')),
        wahl('c) Welche Ansicht zeigt den Querschnitt der Nut?', p.r[0], 'Seitenansicht', [['Vorderansicht', 'Von vorn sieht man auf den Schenkel. Die Nut liegt dahinter.'], ['Draufsicht', 'Von oben sieht man Länge und Breite der Nut, aber nicht die Tiefe.']]),
      ];
    },
    tipps: () => ['In der Draufsicht (Methode 1) liegt vorn am Teil unten im Bild.', 'Jede Operation erzeugt neue Kanten.', 'Schau in Längsrichtung der Nut.'],
    loesung: (p) => [`a) Bild ${'ABCD'[p.b.indexOf(p.l)]}: Nut und gekürzter Schenkel.`, `b) Bild ${'ABCD'[p.b.indexOf(-1)]}: nur die zwei Kanten der Nut.`, 'c) Die Nut läuft von links nach rechts. Den Querschnitt sieht man von der Seite.'],
  }),
  task({
    id: 'ank2', karte: 'klausur', stufe: 3, familie: 'umgekehrt', src: `${SRC} Kap. 2 (S. 38)`,
    title: 'Klausur 2: Ist die Vorderansicht eindeutig? (2 P)',
    gen: () => ({ b: mischen([[0, pick([20, 28])], [10, 40], [12, 28], [22, 40]]), r: ord(4) }),
    draw: (p) => vierDraufsichten(p.b.map(([a, b]) => plattenBlock(a, b)), plattenBlock(10, 40)),
    text: () => 'Drei Draufsichten passen zur Vorderansicht V, eine nicht.',
    asks: (p) => [
      bildwahl('a) Welche Draufsicht passt nicht?', p.b.findIndex((x) => x[0] === 0), p.b.map(() => 'Diese passt. Der Block steht hinter der Vorderkante der Platte. In V ist die Oberkante der Platte sichtbar.')),
      wahl('b) Was wäre in V anders, wenn sie stimmen würde?', p.r[0], 'Unter dem Block fehlt die Volllinie', [['Der Block wäre in V weniger breit', 'Die Breite ist in allen Draufsichten gleich.'], ['Der Block wäre in V weniger hoch', 'Die Höhe sieht man in der Draufsicht nicht. Sie ändert sich nicht.'], ['Die Platte hätte eine schräge Kante', 'Alle Flächen sind rechtwinklig.']]),
    ],
    tipps: () => ['Vorn am Teil liegt in der Draufsicht unten.', 'V zeigt eine breite Volllinie zwischen Block und Platte. Wann sieht man sie?', 'Liegen zwei Flächen vorn bündig, gibt es dazwischen keine Kante.'],
    loesung: (p) => [`a) Bild ${'ABCD'[p.b.findIndex((x) => x[0] === 0)]}: Der Block ist vorn bündig mit der Platte.`, 'b) Bei bündigen Flächen ist keine Kante sichtbar. In V wäre dort nur eine Strichlinie für die Kante dahinter.', 'Merke: V allein ist hier nicht eindeutig. Es braucht eine zweite Ansicht.'],
  }),
  task({
    id: 'ank3', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} Kap. 3 (S. 49)`,
    title: 'Klausur 3: Welche Schnittart passt? (3 P)',
    gen: () => ({ i: mischen([0, 1, 2, 3]).slice(0, 3), r: ord(4, 4, 4) }),
    text: () => 'Wähle für jedes Teil die passende Schnittdarstellung.',
    asks: (p) => p.i.map((x, n) => wahl(`${'abc'[n]}) ${ART[x].t}`, p.r[n], ART[x].r, ART.filter((_, j) => j !== x).map((y): [string, string] => [y.r, `Das wäre passend für: ${y.t}.`]))),
    tipps: () => ['Was muss man sehen: innen, aussen oder beides?', 'Wie gross ist der Bereich, der wichtig ist?', 'Für beides braucht es ein symmetrisches Teil.'],
    loesung: (p) => p.i.map((x, n) => `${'abc'[n]}) ${ART[x].r}. ${ART[x].g}`),
  }),
  task({
    // Referenz: TopDesign S. 55 (Schnittregeln), Motiv eigen
    id: 'ank4', karte: 'klausur', stufe: 2, familie: 'fehler', src: `${SRC} Kap. 3 (S. 55); Normen-Auszug S. 51–53`,
    title: 'Klausur 4: Vier Fehler im Schnitt (4 P)',
    gen: () => ({ nr: mischen([1, 2, 3, 4]), r: ord(4, 4, 4, 4) }),
    draw: (p) => schnittFehler(p.nr),
    loesungsbild: () => schnittFehler(null),
    text: () => 'Eine Welle läuft in einer Buchse. Buchse und Deckel sitzen am Gehäuse. An den vier nummerierten Stellen ist der Schnitt falsch gezeichnet. Bei Nachbarteilen genügt ein anderer Abstand der Schraffur. Was ist falsch?',
    asks: (p) => [1, 2, 3, 4].map((q) => { const y = p.nr.indexOf(q); return wahl(`Stelle ${q}`, p.r[q - 1], FEHLER[y].f, FEHLER.filter((_, i) => i !== y).map((x): [string, string] => [x.f, `Das trifft an einer anderen Stelle zu. Hier gilt: ${FEHLER[y].g}`])); }),
    tipps: () => ['Vergleiche die Richtung der Schraffur links und rechts von jeder Kante.', 'Welche Teile zeichnet man im Schnitt trotzdem ganz?', 'Welche Linienart gehört nicht in einen Schnitt?'],
    loesung: (p) => [1, 2, 3, 4].map((q) => { const x = FEHLER[p.nr.indexOf(q)]; return `Stelle ${q}: ${x.g} ${x.v}`; }),
  }),
  task({
    id: 'ank5', karte: 'klausur', stufe: 3, familie: 'bild', src: `${SRC} Kap. 3 (S. 52–53)`,
    title: 'Klausur 5: Geknickter Schnittverlauf (3 P)',
    gen: () => { const [t, tief] = pick([[20, 12], [20, 14], [22, 15], [24, 16]]); return { t, tief, b: mischen<SchnittBild>(['richtig', 'gerade', 'durch', 'linien']) }; },
    draw: (p) => schnittWahl(p, p.b),
    text: (p) => `Die Platte ist ${p.t} mm dick. Zwei Bohrungen gehen durch. Die mittlere ist ${p.tief} mm tief und hat einen ebenen Grund.`,
    asks: (p) => [
      bildwahl('a) Welches Bild ist der Schnitt A-A?', p.b.indexOf('richtig'), p.b.map((x) => SCHNITTBILD[x])),
      { k: 'b) Durch wie viele parallele Ebenen geht der Schnitt?', unit: '', v: 3, d: 0, exakt: true },
      { k: 'c) Werkstoff unter der mittleren Bohrung', unit: 'mm', v: p.t - p.tief, d: 0, exakt: true },
    ],
    fehler: () => [{ ask: 1, v: 2, msg: 'Zähle die Ebenen, nicht die Umlenkungen. Jede Bohrung hat ihre eigene Ebene.' }],
    tipps: () => ['Folge der Schnittlinie von links nach rechts.', 'Jede Bohrung liegt auf einer anderen Höhe in der Draufsicht.', 'Die Umlenkung gibt es nur gedacht. Am Teil ist dort keine Kante.'],
    loesung: (p) => [`a) Bild ${'ABCD'[p.b.indexOf('richtig')]}: Alle drei Bohrungen sind geschnitten, ohne Linien an den Umlenkstellen.`, 'b) Drei parallele Ebenen, eine pro Bohrung. Ein geknickter Verlauf spart weitere Schnitte.', `c) ${p.t} − ${p.tief} = ${p.t - p.tief} mm`],
  }),
  task({
    id: 'ank6', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC} Kap. 4 (S. 60–62)`,
    title: 'Klausur 6: Strich-Zweipunktlinie deuten (3 P)',
    gen: () => ({ nr: mischen([1, 2]), r: ord(4, 4, 4) }),
    draw: (p) => zweipunkt(p.nr as [number, number]),
    text: () => 'Oben ein Pneumatikzylinder, unten ein gebogenes Blech. Was zeigen die schmalen Strich-Zweipunktlinien?',
    asks: (p) => {
      const S = ['Andere Stellung des Teils', 'Umriss vor dem Umformen', 'Angrenzendes Teil', 'Teil vor der Schnittebene'];
      const G = ['Die Kolbenstange fährt aus. Gezeigt ist ihre Endstellung.', 'Das Blech war zuerst flach. Gezeigt ist die gestreckte Form.'];
      const f = (x: number) => wahl(`${'ab'[p.nr[x] - 1]}) Linie bei ${p.nr[x]}`, p.r[x], S[x], S.filter((_, i) => i !== x).map((y): [string, string] => [y, G[x]]));
      const ab = p.nr[0] === 1 ? [f(0), f(1)] : [f(1), f(0)];
      return [...ab, wahl('c) Wofür nimmt man diese Linie nicht?', p.r[2], 'Mittellinie einer Bohrung', [['Rohkontur eines Gussteils', 'Doch: Das ist ein ursprünglicher Umriss.'], ['Zwischenstellung eines Roboters', 'Doch: Das ist eine Stellung von einem beweglichen Teil.'], ['Bohrung vor der Schnittebene', 'Doch: Teile vor der Schnittebene zeichnet man so.']])];
    },
    tipps: () => ['Kann sich das Teil bewegen?', 'Wie sah das Blech vor der Bearbeitung aus?', 'Mittellinien haben nur einen Punkt zwischen den Strichen.'],
    loesung: (p) => { const T = ['Endstellung der Kolbenstange (bewegliches Teil).', 'Umriss vom Blech vor dem Biegen (gestreckte Länge).']; return [`a) ${T[p.nr.indexOf(1)]}`, `b) ${T[p.nr.indexOf(2)]}`, 'c) Mittellinien sind schmale Strich-Punktlinien, mit nur einem Punkt.']; },
  }),
  task({
    id: 'ank7', karte: 'klausur', stufe: 3, familie: 'rechnen', src: `${SRC} Kap. 2 und 4 (S. 44, 63)`,
    title: 'Klausur 7: Ebene Fläche an der Welle (3 P)',
    gen: () => ({ ...pick(FLAECHEN), r3: ord(3) }),
    draw: (p) => angefraest(p),
    loesungsbild: (p) => angefraest(p, fmt(breite(p), 0)),
    text: (p) => `An eine Welle ⌀${2 * p.r} ist eine ebene Fläche gefräst. Bis zur Fläche bleiben ${p.r + p.k} mm. Für die Draufsicht brauchst du die Breite der Fläche.`,
    asks: (p) => [
      { k: 'a) Frästiefe ab Aussendurchmesser', unit: 'mm', v: p.r - p.k, d: 0, exakt: true },
      { k: 'b) Breite der Fläche in der Draufsicht', unit: 'mm', v: breite(p), d: 0, tol: 0.006 },
      wahl('c) Man fräst tiefer, bis zur Wellenmitte. Die Breite …', p.r3[0], 'wird grösser, bis zum Durchmesser', [['bleibt gleich, weil die Fläche eben ist', 'Die Breite hängt von der Tiefe ab. Schau dir die Seitenansicht an.'], ['wird kleiner, bis zum halben Durchmesser', 'Umgekehrt: In der Mitte ist der Kreis am breitesten.']]),
    ],
    fehler: (p) => [{ ask: 1, v: breite(p) / 2, msg: 'Das ist erst die halbe Breite. Die Fläche liegt symmetrisch zur Mitte.' }, { ask: 0, v: p.k, msg: 'Das ist der Abstand von der Mitte bis zur Fläche.' }],
    tipps: () => ['Zeichne in der Seitenansicht ein rechtwinkliges Dreieck von der Mitte aus.', 'Lange Seite: der Radius. Eine kurze Seite: Abstand von der Mitte zur Fläche.', 'Satz des Pythagoras gibt die halbe Breite.'],
    loesung: (p) => ['b = 2 · √(r² − k²)', `a) ${2 * p.r} − ${p.r + p.k} = ${p.r - p.k} mm`, `Abstand Mitte bis Fläche: k = ${p.r + p.k} − ${p.r} = ${p.k} mm`, `b) 2 · √(${p.r}² − ${p.k}²) = 2 · ${fmt(breite(p) / 2, 0)} = ${fmt(breite(p), 0)} mm`, 'c) In der Mitte ist die Breite gleich dem Durchmesser.'],
  }),
  task({
    id: 'ank8', karte: 'klausur', stufe: 3, familie: 'bild', src: `${SRC} Kap. 3 (S. 49–51)`,
    title: 'Klausur 8: Bundhülse im Halbschnitt lesen (3 P)',
    gen: () => ({ d: pick([[34, 22], [22, 34], [30, 20], [20, 30], [36, 24], [24, 36]]), r: ord(3) }),
    draw: (p) => huelseBild(p.d[0], p.d[1]),
    loesungsbild: (p) => huelseBild(p.d[0], p.d[1], true),
    text: (p) => `Bund ⌀64, Hülse ⌀46. Die Bohrung ist links ⌀${p.d[0]} und rechts ⌀${p.d[1]}. Der Bund ist links.`,
    asks: (p) => [
      { k: 'a) Wie viele Kreise sieht man in der Seitenansicht von links (nur sichtbare Kanten)?', unit: '', v: p.d[1] < p.d[0] ? 3 : 2, d: 0, exakt: true },
      { k: 'b) Dünnste Wand der Hülse', unit: 'mm', v: (46 - Math.max(...p.d)) / 2, d: 0, exakt: true },
      wahl('c) Warum fehlen oben die Strichlinien der Bohrung?', p.r[0], 'Die untere Hälfte zeigt die Bohrung schon', [['Die Bohrung geht nur bis zur Mitte', 'Das Teil ist symmetrisch. Die Bohrung ist rundum gleich.'], ['Die Strichlinien ergänzt man in der Werkstatt', 'Die Zeichnung ist so vollständig. Es fehlt nichts.']]),
    ],
    fehler: (p) => [{ ask: 1, v: 46 - Math.max(...p.d), msg: 'Das ist die Wand auf beiden Seiten zusammen. Teile durch zwei.' }],
    tipps: () => ['Schau von links: Welche Kanten liegen hinter einer grösseren Fläche?', 'Aussen verdeckt der Bund die Hülse. Und innen?', 'Wand = halbe Differenz von Aussen- und Innendurchmesser.'],
    loesung: (p) => [`a) Sichtbar sind ⌀64 und ⌀${p.d[0]}${p.d[1] < p.d[0] ? ` und ⌀${p.d[1]} (kleiner, also durch die Bohrung sichtbar): 3 Kreise` : `. ⌀${p.d[1]} ist grösser und liegt verdeckt dahinter: 2 Kreise`}. ⌀46 liegt hinter dem Bund.`, `b) (46 − ${Math.max(...p.d)}) : 2 = ${(46 - Math.max(...p.d)) / 2} mm`, 'c) Der Halbschnitt zeigt aussen und innen. In der Ansichtshälfte lässt man verdeckte Kanten weg.'],
  }),
  task({
    id: 'ank9', karte: 'klausur', stufe: 1, familie: 'bild', src: `${SRC} Kap. 3 (S. 55)`,
    title: 'Klausur 9: Schraffuren für Stoffe (3 P)',
    gen: () => ({ i: mischen([0, 1, 2, 3, 4]).slice(0, 3), r: ord(5, 5, 5) }),
    draw: (p) => stoffe(p.i),
    text: () => 'In Schnittflächen kann man verschiedene Stoffe kennzeichnen. Wofür steht jede Schraffur?',
    asks: (p) => p.i.map((x, n) => wahl(`${'abc'[n]}) Schnittfläche ${n + 1}`, p.r[n], STOFFE[x], STOFFE.map((y, j): [string, string] => [y, STOFF_WHY[j]]).filter((_, j) => j !== x))),
    tipps: () => ['Die Grundschraffur kennst du aus fast jeder Zeichnung.', 'Eine Wasseroberfläche ist waagrecht.', 'Denke bei Gas an Blasen.'],
    loesung: (p) => p.i.map((x, n) => `${'abc'[n]}) ${STOFFE[x]}: ${STOFF_WHY[x]}`),
  }),
  task({
    id: 'ank10', karte: 'klausur', stufe: 1, familie: 'begruenden', src: `${SRC} Kap. 2–4 (S. 37–65)`,
    title: 'Klausur 10: Regeln zu Ansichten und Schnitten (3 P)',
    gen: () => ({ i: ausw(AUSSAGEN, 3) }),
    text: () => 'Richtig oder falsch?',
    asks: (p) => rfListe(AUSSAGEN, p.i),
    tipps: () => ['Eine gute Zeichnung zeigt alles Nötige und nichts doppelt.', 'Überlege, welche Linien breit und welche schmal sind.', 'Was würde die Werkstatt missverstehen?'],
    loesung: (p) => rfLoesung(AUSSAGEN, p.i),
  }),
];
