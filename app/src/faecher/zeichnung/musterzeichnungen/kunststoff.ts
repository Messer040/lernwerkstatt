// Paket «Kunststoffteil, Blechteil und Kaufteil» (ids mzk1 …). Vorlage: Normen-Auszug 2022, Kap. 8. Eigene Motive, nichts 1:1.
// Referenz: K1122, K1123, K1101, K1102, K1103, K1104. Schon in «Zeichnungen lesen» (zb1–zb5): warum die Abwicklung keine
// Fertigungsmasse hat, ISO 9013, Ausgleichswert v. Hier: k-Faktor, Zapfenspiel, Kunststoff im Schnitt, Formteile, Schicht.
import { task, type Begriff, type Formel, type Karte, type Task, type TippStelle } from '../../../core/types';
import { fmt, mischen, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import * as B from './kunststoff-bilder';

export const KUNSTSTOFF_KARTE: Karte = { id: 'kunststoff', title: 'Kunststoffteil, Blechteil und Kaufteil', ziel: 'Du liest Kunststoff im Schnitt, angrenzende Teile, Abwicklung und einfache Teile mit Schichtangabe.' };

export const KUNSTSTOFF_FORMELN: Formel[] = [
  { name: 'Gestreckte Länge mit Abwicklungsfaktor', f: 'L = Σ l<sub>gerade</sub> + n · π/2 · (R + k · s)', g: 'n Bögen mit 90°, R Innenradius, s Blechdicke, k Abwicklungsfaktor (steht auf der Zeichnung)' },
  { name: 'Mass an der Teilungsebene (Formschräge TP)', f: 'D = d + 2 · tan α · L', g: 'd Nennmass an der Aussenkante, α Formschräge, L Abstand Kante bis Teilungsebene' },
  { name: 'Spiel von Zapfen und Schlitz', f: 'S<sub>min</sub> = Schlitz<sub>min</sub> − Zapfen<sub>max</sub>, S<sub>max</sub> = Schlitz<sub>max</sub> − Zapfen<sub>min</sub>' },
];

export const KUNSTSTOFF_BEGRIFFE: Begriff[] = [
  { wort: 'Angrenzendes Teil', erkl: 'Teil, das nicht zur gezeichneten Baugruppe gehört, aber zeigt, wo sie sitzt. Umriss mit <b>schmaler Strich-Zweipunktlinie</b>, im Schnitt <b>ohne Schraffur</b>.', frage: 'Wie heisst ein Teil, das nur zum Verständnis mit Strich-Zweipunktlinie dazugezeichnet ist?', bsp: 'Der Halter der Maschine, an dem eine Rolle angeschraubt wird.' },
  { wort: 'Gewindebuchse', erkl: 'Metallhülse mit Innengewinde, die im Kunststoffteil sitzt. Sie wird in die Form eingelegt und umspritzt. Rändel und Rille halten sie fest.', frage: 'Welches Metallteil gibt einem Kunststoffteil ein haltbares Gewinde?', falle: 'Nicht verwechseln mit dem Gewindeeinsatz aus Draht für Metallteile.' },
  { wort: 'Abwicklungsfaktor', erkl: 'Zahl k, die sagt, wo die neutrale Faser im Blech liegt: k · s ab der Innenseite. Damit rechnet man die gestreckte Länge.', frage: 'Welche Zahl legt die Lage der neutralen Faser beim Biegen fest?', bsp: 'k = 0,33 und s = 3 mm: Die neutrale Faser liegt 1 mm ab der Innenseite.' },
  { wort: 'Einkaufsteil', erkl: 'Teil, das fertig gekauft wird (auch Kaufteil). Auf der Zeichnung stehen darum keine Herstellmasse, höchstens Hilfsmasse in Klammern.', frage: 'Wie heisst ein Teil, das man fertig kauft und nicht selbst herstellt?' },
];

const ord = (n: number, k = 5) => [...Array(n)].map(() => mische(k));
const ABC = 'abcdefg';
const r1 = (x: number) => +x.toFixed(1), r2 = (x: number) => +x.toFixed(2);

// ================================================================= Führungsrolle

const mzk1 = task({
  id: 'mzk1', karte: 'kunststoff', stufe: 1, familie: 'bild', src: 'nach NA 2022 S. 556 (eigene Zeichnung)',
  title: 'Führungsrolle: Überblick',
  gen: () => ({ o: ord(4) }),
  draw: () => B.rolle({ namen: true }),
  text: () => 'Gruppenzeichnung «Führungsrolle komplett» im Vollschnitt. Statt Positionsnummern stehen Name und Nummer direkt am Teil.',
  asks: (p) => [
    wahl('a) Rolle und Abdeckkappe sind gekreuzt schraffiert. Woraus sind sie?', p.o[0], 'aus Kunststoff', [
      ['aus Gusseisen', 'Metall hat hier die einfache Schraffur unter 45°, wie die Distanzbuchse.'], ['aus Stahlblech', 'Metall hat hier die einfache Schraffur unter 45°, wie die Distanzbuchse.'], ['aus Sintermetall', 'Auch Sintermetall ist Metall. Es hätte hier die einfache Schraffur.']]),
    wahl('b) Warum ist die Kappe enger schraffiert als die Rolle?', p.o[1], 'Sie ist ein anderes Teil.', [
      ['Sie ist aus Metall.', 'Beide sind gekreuzt schraffiert, also beide aus Kunststoff.'], ['Sie ist genauer toleriert.', 'Toleranzen stehen als Zahl am Mass, nie in der Schraffur.'], ['Sie liegt weiter hinten.', 'Alle Schnittflächen liegen in derselben Schnittebene.']]),
    wahl('c) Halter und Mutter haben eine Strich-Zweipunktlinie. Was heisst das?', p.o[2], 'Sie gehören nicht zur Baugruppe.', [
      ['Sie sind im Schnitt verdeckt.', 'Verdeckte Kanten sind schmale Strichlinien ohne Punkte.'], ['Sie liegen vor dem Schnitt.', 'Halter und Mutter werden hier auch geschnitten. Sie sind nur angrenzende Teile.'], ['Sie werden später entfernt.', 'Die Rolle bleibt am Halter angeschraubt.']]),
    wahl('d) Welches Teil ist trotz Schnitt nicht geschnitten gezeichnet?', p.o[3], 'der Achsbolzen', [
      ['die Distanzbuchse', 'Sie ist hohl, darum geschnitten und einfach schraffiert.'], ['die Abdeckkappe', 'Sie ist gekreuzt schraffiert, also geschnitten.'], ['der Lagerinnenring', 'Die Ringe sind geschnitten. Nur die Kugeln bleiben ganz.']]),
  ],
  tipps: () => ['Vergleiche zwei Muster: gekreuzte Linien und einfache Linien.', 'Zwei Teile, die sich berühren, brauchen verschiedene Schraffuren.', 'Welches lange Teil auf der Achse ist weiss?'],
  loesung: () => ['a) Gekreuzte Schraffur zeigt auf diesem Blatt Kunststoff. Metall ist einfach schraffiert.', 'b) Aneinandergrenzende Teile bekommen eine andere Richtung oder einen anderen Abstand.', 'c) Angrenzende Teile: schmale Strich-Zweipunktlinie, keine Schraffur.', 'd) Der Achsbolzen ist voll. Volle Bolzen und Wellen schneidet man nicht längs.'],
});

export const DREHT: [string, boolean, string][] = [
  ['Rolle', true, 'Sie wird vom Band oder Riemen mitgenommen.'],
  ['Abdeckkappe', true, 'Sie steckt fest in der Rolle.'],
  ['Lageraussenring', true, 'Er sitzt fest in der Nabe der Rolle.'],
  ['Lagerinnenring', false, 'Er ist zwischen Bolzenkopf und Distanzbuchse geklemmt.'],
  ['Distanzbuchse', false, 'Sie ist zwischen Innenring und Halter geklemmt.'],
  ['Achsbolzen', false, 'Die Mutter spannt ihn fest an den Halter.'],
  ['Mutter', false, 'Sie sitzt fest auf dem Achsbolzen.'],
];
const mzk2 = task({
  id: 'mzk2', karte: 'kunststoff', stufe: 2, familie: 'bild', src: 'nach NA 2022 S. 556 (eigene Zeichnung)',
  title: 'Führungsrolle: Was dreht, was steht?',
  gen: () => { for (;;) { const i = mischen([...DREHT.keys()]).slice(0, 4), w = i.filter((x) => DREHT[x][1]).length; if (w > 0 && w < 4) return { i, o: ord(1) }; } },
  draw: () => B.rolle({ namen: true }),
  text: () => 'Die Mutter ist angezogen, die Rolle läuft.',
  asks: (p) => [
    ...p.i.map((x, n) => { const [t, w, g] = DREHT[x]; return { kind: 'choice' as const, k: `${ABC[n]}) ${t}`, opts: ['dreht sich', 'steht still'], a: w ? 0 : 1, why: w ? [undefined, g] : [g, undefined] }; }),
    wahl('e) Welche Teile klemmt die Mutter zusammen?', p.o[0], 'Innenring, Distanzbuchse, Halter', [
      ['Aussenring, Abdeckkappe, Halter', 'Die Kappe hat Luft zum Halter. Wäre sie geklemmt, könnte die Rolle nicht drehen.'], ['Innenring, Abdeckkappe, Halter', 'Die Kappe berührt weder Innenring noch Halter.'], ['Aussenring, Distanzbuchse, Rolle', 'Die Distanzbuchse berührt nur den Innenring.']]),
  ],
  tipps: () => ['Beginne beim Halter. Er steht. Was ist fest mit ihm verspannt?', 'Die Grenze zwischen drehend und stehend sind die Kugeln.', 'Suche die Luft zwischen Kappe und Distanzbuchse.'],
  loesung: (p) => [...p.i.map((x, n) => `${ABC[n]}) ${DREHT[x][0]}: ${DREHT[x][1] ? 'dreht sich' : 'steht still'}. ${DREHT[x][2]}`), 'e) Kraftfluss der Klemmung: Bolzenkopf → Innenring → Distanzbuchse → Halter → Mutter.'],
});

const GRUND = ['angrenzendes Teil schraffiert', 'zwei Teile gleich schraffiert', 'volles Teil längs geschnitten', 'Mittellinie als Volllinie', 'Schraffur in Lagerringen fehlt'];
const F_MSG: Record<B.RFehler, [number, string, string]> = {
  halter: [0, 'Der Halter ist ein angrenzendes Teil. Er wird auch im Schnitt nicht schraffiert.', 'Angrenzendes Teil: Strich-Zweipunktlinie, keine Schraffur. Richtig.'],
  kappe: [1, 'Kappe und Rolle berühren sich. Die Kappe braucht einen anderen Linienabstand.', 'Die Kappe ist enger gekreuzt als die Rolle. Richtig.'],
  bolzen: [2, 'Der Achsbolzen ist voll. Man schneidet ihn nicht längs, er bleibt weiss.', 'Der volle Achsbolzen bleibt ungeschnitten. Richtig.'],
  kugel: [2, 'Kugeln sind volle Wälzkörper. Sie werden nicht geschnitten.', 'Die Kugeln bleiben ungeschnitten. Richtig.'],
};
export function rolleStellen(f: B.RFehler[]): TippStelle[] {
  const X = B.RX, Y = B.RY;
  const w = (id: B.RFehler, name: string, o: Partial<TippStelle> & { x: number; y: number }): TippStelle => ({ id, name, ...o, ...(f.includes(id) ? { fehler: true, grund: F_MSG[id][0], msg: F_MSG[id][1] } : { msg: F_MSG[id][2] }) });
  return [
    w('halter', 'Halter', { x: X(37), y: Y(46), x2: X(37), y2: Y(20), auch: [[X(37), Y(-17)], [X(54), Y(59)]] }),
    w('kappe', 'Abdeckkappe', { x: X(23.5), y: Y(-31), x2: X(23.5), y2: Y(-21), auch: [[X(23.5), Y(31), X(23.5), Y(21)]] }),
    w('bolzen', 'Achsbolzen', { x: X(5), y: Y(2), auch: [[X(53), Y(2)], [X(22), Y(2)]] }),
    w('kugel', 'Kugeln im Lager', { x: X(14), y: Y(11), auch: [[X(14), Y(-11)]] }),
    { id: 'rolle', name: 'Kranz der Rolle', x: X(3), y: Y(36), x2: X(28), y2: Y(36), auch: [[X(3), Y(-36), X(28), Y(-36)]], msg: 'Kunststoff: gekreuzte Linien unter 45°. Richtig.' },
    { id: 'buchse', name: 'Distanzbuchse', x: X(29), y: Y(-7.4), auch: [[X(29), Y(7.4)]], msg: 'Metallteil, hohl, geschnitten: einfache Schraffur. Richtig.' },
    { id: 'mutter', name: 'Mutter', x: X(46), y: Y(8.6), auch: [[X(46), Y(-8.6)]], msg: 'Die Mutter gehört wie der Halter nicht zur Baugruppe. Richtig.' },
    { id: 'mitte', name: 'Achse links aussen', x: X(-5), y: Y(0), r: 16, msg: 'Mittellinie: schmale Strichpunktlinie, ragt über das Teil hinaus. Richtig.' },
    { id: 'ring', name: 'Aussenring vom Lager', x: X(14), y: Y(-20), auch: [[X(14), Y(20)]], r: 18, msg: 'Lagerringe sind geschnitten und einfach schraffiert. Richtig.' },
  ];
}
const mzk3 = task({
  id: 'mzk3', karte: 'kunststoff', stufe: 3, familie: 'fehler', src: 'nach NA 2022 S. 556 (eigene Zeichnung)',
  title: 'Führungsrolle: 3 Fehler antippen',
  gen: () => ({ f: mischen(Object.keys(F_MSG) as B.RFehler[]).slice(0, 3) }),
  text: () => 'Halter und Mutter gehören nicht zur Baugruppe. In dieser Schnittzeichnung stecken <b>3 Darstellungsfehler</b>. Tippe die Teile an und wähle den Grund.',
  asks: (p) => [{ kind: 'fehlerbild' as const, k: 'Fehler antippen', basis: () => B.rolle({ fehler: p.f }), korrigiert: () => B.rolle(), stellen: rolleStellen(p.f), gruende: GRUND }],
  tipps: () => ['Volle Teile auf der Achse und Wälzkörper bleiben weiss.', 'Schau dorthin, wo sich zwei Teile berühren: Unterscheiden sich die Muster?', 'Was darf bei einem angrenzenden Teil nie sein?'],
  loesung: (p) => p.f.map((x) => F_MSG[x][1]),
});

export const buchsenLaenge = (p: { b: number; t: number; a: number }) => p.b + p.a - p.t - B.LAGER.B;
const mzk4 = task({
  id: 'mzk4', karte: 'kunststoff', stufe: 2, familie: 'kette', src: 'nach NA 2022 S. 556 (eigene Zeichnung)',
  title: 'Führungsrolle: Länge der Distanzbuchse',
  gen: () => ({ b: pick([30, 32, 34, 36]), t: pick([8, 9, 10]), a: pick([2, 3, 4]), o: ord(2) }),
  draw: (p) => B.rolle({ b: p.b, t: p.t, a: p.a, masse: 'L = ?' }),
  text: (p) => `Die Rolle ist ${p.b} mm breit. Das Lager beginnt ${p.t} mm ab der linken Rollenkante und ist 10 mm breit. Zwischen Rolle und Halter sollen ${p.a} mm Luft sein.<br>ges.: Länge L der Distanzbuchse.`,
  asks: (p) => [
    { k: 'a) L', unit: 'mm', v: buchsenLaenge(p), exakt: true, d: 0 },
    wahl('b) Was passiert, wenn die Buchse 5 mm zu kurz ist?', p.o[0], 'Die Rolle streift am Halter.', [
      ['Das Lager fällt aus der Rolle.', 'Das Lager ist in der Rolle durch Bund und Kappe gehalten. Die Buchse ändert daran nichts.'], ['Der Aussenring wird geklemmt.', 'Die Buchse berührt nur den Innenring.'], ['Die Mutter greift nicht mehr.', 'Der Bolzen ragt dann sogar weiter aus dem Halter heraus.']]),
    wahl('c) Warum darf die Buchse nur den Innenring berühren?', p.o[1], 'Der Aussenring muss frei drehen.', [
      ['Der Aussenring ist zu weich.', 'Beide Ringe sind aus gehärtetem Stahl.'], ['Der Innenring dreht schneller.', 'Der Innenring steht hier still.'], ['Der Innenring ist breiter.', 'Beide Ringe sind gleich breit: 10 mm.']]),
  ],
  fehler: (p) => [{ ask: 0, v: p.b - p.t - B.LAGER.B, msg: 'So wäre die Buchse bündig mit der Rolle. Die Luft bis zum Halter fehlt noch.' }, { ask: 0, v: p.b + p.a - p.t, msg: 'Ziehe auch die Lagerbreite 10 mm ab.' }],
  tipps: () => ['Von der linken Rollenkante bis zum Halter gibt es zwei Wege: oben und unten im Bild.', 'Oben: t + 10 + L. Unten: Breite + Luft. Beide sind gleich lang.'],
  loesung: (p) => [`a) L = ${p.b} + ${p.a} − ${p.t} − 10 = ${buchsenLaenge(p)} mm`, `b) Die Luft ist nur ${p.a} mm. Fehlen 5 mm, liegt die Rolle am Halter an, bevor der Innenring geklemmt ist.`, 'c) Der Aussenring dreht mit der Rolle. Die Buchse steht still. Beide dürfen sich nicht berühren.'],
  loesungsbild: (p) => B.rolle({ b: p.b, t: p.t, a: p.a, masse: String(buchsenLaenge(p)) }),
});

// ================================================================= Rohrhalter

const mzk5 = task({
  id: 'mzk5', karte: 'kunststoff', stufe: 2, familie: 'kette', src: 'nach NA 2022 S. 557 (eigene Zeichnung)',
  title: 'Rohrhalter: Masse nachrechnen (5 P)',
  gen: () => { const D = pick([25, 27, 29, 31]); return { H: pick([46, 48, 50, 52, 54]), D, d: D - pick([5, 6, 7]), o: ord(2) }; },
  draw: (p) => B.halter({ H: p.H, D: p.D, d: p.d, masse: true, ebenheit: true }),
  text: (p) => `Kunststoffteil «Rohrhalter», Schnitt A-A.<br>geg.: Achshöhe ${p.H} mm, Ring ⌀${p.D} und ⌀${p.d}, Fussplatte 6 mm.<br>ges.: a) Gesamthöhe, b) Wanddicke des Rings, c) Abstand von der Oberseite der Fussplatte bis zum Ring.`,
  asks: (p) => [
    { k: 'a) Gesamthöhe', unit: 'mm', v: p.H + p.D / 2, d: 1, exakt: true },
    { k: 'b) Wanddicke', unit: 'mm', v: (p.D - p.d) / 2, d: 1, exakt: true },
    { k: 'c) Abstand', unit: 'mm', v: p.H - p.D / 2 - 6, d: 1, exakt: true },
    wahl('d) Warum steht die Gesamthöhe in Klammern?', p.o[0], 'Sie ergibt sich aus anderen Massen.', [
      ['Sie ist theoretisch genau.', 'Theoretisch genaue Masse stehen in einem Rahmen, wie die Achshöhe.'], ['Sie wird zu 100 % geprüft.', 'Prüfmasse stehen in einem Rahmen mit runden Enden.'], ['Sie gilt nur für das Rohteil.', 'Rohmasse stehen in eckigen Klammern.']]),
    wahl('e) Was fordert 4× Ebenheit 0,05 CZ an den Füssen?', p.o[1], 'Alle vier Füsse liegen in einer gemeinsamen Zone.', [
      ['Jeder der vier Füsse hat seine eigene Zone.', 'So wäre es ohne CZ. CZ heisst: eine gemeinsame Zone (combined zone).'], ['Alle vier Füsse liegen parallel zur Bohrung.', 'Ebenheit ist eine Formtoleranz. Sie hat keinen Bezug.'], ['Jeder der vier Füsse ist auf 0,05 mm gleich hoch.', 'Die Dicke der Füsse wird damit nicht toleriert, nur die Lage der Flächen in einer Ebene.']]),
  ],
  fehler: (p) => [{ ask: 0, v: p.H + p.D, msg: 'Über der Achse liegt nur der halbe Durchmesser.' }, { ask: 1, v: p.D - p.d, msg: 'Das ist die Differenz der Durchmesser. Eine Wand ist halb so dick.' }, { ask: 2, v: p.H - p.D / 2, msg: 'Die Achshöhe beginnt unten an den Füssen. Ziehe die Fussplatte noch ab.' }],
  tipps: () => ['Die Achshöhe geht bis zur Mitte des Rings.', 'Vom Durchmesser liegt je die Hälfte über und unter der Achse.', 'CZ steht für combined zone.'],
  loesung: (p) => [`a) ${p.H} + ${p.D} : 2 = ${fmt(p.H + p.D / 2, 1)} mm`, `b) (${p.D} − ${p.d}) : 2 = ${fmt((p.D - p.d) / 2, 1)} mm`, `c) ${p.H} − ${p.D} : 2 − 6 = ${fmt(p.H - p.D / 2 - 6, 1)} mm`, 'd) Hilfsmass: Es folgt aus Achshöhe und Radius. Hilfsmasse werden nie toleriert.', 'e) CZ: Die vier Füsse gelten zusammen als eine Fläche. Der Halter steht so ohne Wackeln.'],
  loesungsbild: (p) => B.halter({ H: p.H, D: p.D, d: p.d, masse: true, ebenheit: true, gesamt: `(${fmt(p.H + p.D / 2, 1)})` }),
});

const PROFILE: B.Profil[] = ['T', 'I', 'III', 'voll'];
const ANZ: Record<B.Profil, string> = { T: 'drei', I: 'vier', III: 'sechs', voll: 'zwei' };
const mzk6 = task({
  id: 'mzk6', karte: 'kunststoff', stufe: 2, familie: 'bild', src: 'nach NA 2022 S. 557 (eigene Zeichnung)',
  title: 'Rohrhalter: Schnitt B-B zuordnen',
  gen: () => ({ q: pick(['T', 'I', 'III'] as B.Profil[]), r: mischen(PROFILE), o: ord(2) }),
  draw: (p) => B.profilWahl(p.q, p.r),
  text: () => 'Die Schnittlinie B-B geht quer durch die schräge Stütze. Die vier Querschnitte A bis D sind gerade gestellt gezeichnet.',
  asks: (p) => [
    { kind: 'choice' as const, k: 'a) Welcher Querschnitt gehört zu B-B?', opts: [...'ABCD'], a: p.r.indexOf(p.q), why: p.r.map((x) => (x === p.q ? undefined : `Dieses Profil hätte in der Ansicht ${ANZ[x]} parallele Kanten. Gezeichnet sind ${ANZ[p.q]}.`)) },
    wahl('b) Warum ist die Stütze im Schnitt A-A nicht schraffiert?', p.o[0], 'Rippen werden nicht längs geschnitten.', [
      ['Rippen werden nie schraffiert.', 'Quer geschnitten wird eine Rippe schraffiert, siehe B-B.'], ['Kunststoff wird nicht schraffiert.', 'Ring und Fussplatte sind aus demselben Kunststoff und schraffiert.'], ['Die Stütze ist ein anderes Teil.', 'Ring, Stütze und Fuss sind ein einziges Spritzgussteil.']]),
    wahl('c) Warum macht man Rippen statt einer vollen Stütze?', p.o[1], 'gleiche Wanddicke, weniger Einfallstellen', [
      ['mehr Material, weniger Formschräge', 'Rippen sparen Material. Formschräge braucht es trotzdem.'], ['dickere Wand, kürzere Kühlzeit', 'Eine dicke Wand kühlt langsamer, nicht schneller.'], ['weniger Kanten, einfachere Form', 'Rippen geben mehr Kanten und eine aufwendigere Form.']]),
  ],
  tipps: () => ['Zähle die parallelen breiten Kanten an der Stütze.', 'Jeder Flansch zeigt in der Ansicht zwei Kanten.', 'Dicke Stellen schwinden beim Abkühlen stärker.'],
  loesung: (p) => [`a) Querschnitt ${'ABCD'[p.r.indexOf(p.q)]}: ${B.PROFIL_NAME[p.q]}. Die Ansicht zeigt ${ANZ[p.q]} parallele Kanten.`, 'b) Rippen liegen in Längsrichtung nicht im Schnitt. Quer geschnitten (B-B) sind sie schraffiert.', 'c) Gleichmässig dünne Wände kühlen gleichmässig ab. Das gibt weniger Einfallstellen und Verzug.'],
  loesungsbild: (p) => B.profilWahl(p.q, p.r, true),
});

const S60 = Math.sin(Math.PI / 3);
const mzk7 = task({
  id: 'mzk7', karte: 'kunststoff', stufe: 3, familie: 'umgekehrt', src: 'nach NA 2022 S. 557 (eigene Zeichnung)',
  title: 'Rohrhalter: Warum quer schneiden?',
  gen: () => ({ w: pick([12, 13, 14, 15]), m: pick([2.3, 2.9, 3.5]), o: ord(1) }),
  draw: (p) => B.halter({ w: p.w, H: 52, breite: String(p.w), waag: 'b = ?' }),
  text: (p) => `Die Stütze steht 60° schräg. Quer zu ihrer Achse ist sie ${p.w} mm breit.<br>ges.: a) Breite b in einem waagrechten Schnitt (orange Linie). b) Ein Kollege misst in diesem waagrechten Schnitt einen Flansch: ${fmt(p.m, 1)} mm. Wie dick ist der Flansch wirklich?`,
  asks: (p) => [
    { k: 'a) b', unit: 'mm', v: r2(p.w / S60), d: 1, tol: 0.01 },
    { k: 'b) wirkliche Dicke', unit: 'mm', v: r2(p.m * S60), d: 1, tol: 0.026 },
    wahl('c) Darum legt man den Schnitt quer zur Achse der Stütze:', p.o[0], 'Er zeigt das Profil unverzerrt.', [
      ['Er zeigt das Profil vergrössert.', 'Vergrössert ist nur eine Einzelheit mit eigenem Massstab.'], ['Er zeigt auch den Ring im Schnitt.', 'B-B geht nur durch die Stütze.'], ['Er spart die Schnittbezeichnung.', 'Die Schnittlinie muss trotzdem klar zugeordnet sein.']]),
  ],
  fehler: (p) => [{ ask: 0, v: r2(p.w * S60), msg: 'Der schräge Schnitt ist länger, nicht kürzer. Teile durch sin 60°.' }, { ask: 0, v: r2(p.w / 0.5), msg: 'Du hast cos 60° genommen. Die Breite steht senkrecht zur Achse: sin 60°.' }, { ask: 1, v: r2(p.m / S60), msg: 'Gemessen wurde schon die längere Strecke. Hier malnehmen mit sin 60°.' }],
  tipps: () => ['Zeichne ein rechtwinkliges Dreieck: Die waagrechte Strecke ist die Hypotenuse.', 'sin 60° = Breite quer : Breite waagrecht'],
  loesung: (p) => ['sin 60° = quer : waagrecht', `a) b = ${p.w} : sin 60° = ${fmt(p.w / S60, 1)} mm`, `b) t = ${fmt(p.m, 1)} · sin 60° = ${fmt(p.m * S60, 1)} mm`, 'c) Nur quer zur Achse sieht man die wirklichen Dicken. Darum stehen die Masse des Profils im Schnitt B-B.'],
  loesungsbild: (p) => B.halter({ w: p.w, H: 52, breite: String(p.w), waag: `b = ${fmt(p.w / S60, 1)}` }),
});

export const teilung = (p: { h: number; B: number; al: number }) => p.h + 2 * Math.tan((p.al * Math.PI) / 180) * (p.B / 2);
const mzk8 = task({
  id: 'mzk8', karte: 'kunststoff', stufe: 3, familie: 'kette', src: 'nach NA 2022 S. 557 und NA S. 152–156 (eigene Zeichnung)',
  title: 'Formschräge und Teilungsebene (4 P)',
  gen: () => ({ h: pick([30, 34, 38, 42]), B: pick([50, 60, 70, 80]), al: pick([1, 1.5, 2]), o: ord(3) }),
  draw: (p) => B.formschraege(p),
  text: (p) => `Griffschale aus Kunststoff. Die Form öffnet sich nach links und rechts. Neben dem Dreieck steht zweimal ${fmt(p.al)}°TP.`,
  asks: (p) => [
    wahl('a) Was zeigt die Raute mit dem Buchstaben M?', p.o[0], 'die Teilungsebene der Form', [
      ['die Mitte der Bohrung', 'Die Bohrung hat ihre eigene Mittellinie. M steht nicht für Mitte.'], ['die Lage des Anspritzpunkts', 'Der Anspritzpunkt ist ein Punkt, keine Linie durch das ganze Teil.'], ['die Ebene eines Schnitts', 'Eine Schnittlinie hat Pfeile und zwei gleiche Buchstaben.']]),
    wahl('b) TP heisst: Die Formschräge wird hinzugefügt. Wo gilt das Nennmass?', p.o[1], 'an der äusseren Kante', [
      ['an der Teilungsebene', 'Dort gilt das Nennmass bei TM. Bei TP kommt die Schräge noch dazu.'], ['in der Mitte dazwischen', 'Das sieht die Norm nicht vor. Es gibt nur TP und TM.'], ['an jeder Stelle gleich', 'Mit Formschräge ändert sich das Mass von Stelle zu Stelle.']]),
    { k: 'c) Höhe an der Teilungsebene', unit: 'mm', v: r2(teilung(p)), d: 2, tol: 0.0005 },
    wahl('d) Wozu braucht das Teil eine Formschräge?', p.o[2], 'Es löst sich leichter aus der Form.', [
      ['Es füllt sich schneller in der Form.', 'Für das Füllen zählen Wanddicke, Druck und Temperatur.'], ['Es schwindet weniger in der Form.', 'Die Schwindung hängt vom Kunststoff ab, nicht von der Schräge.'], ['Es dichtet besser in der Form.', 'Dicht sein muss die Teilungsebene der Form selbst.']]),
  ],
  fehler: (p) => [{ ask: 2, v: r2(p.h + Math.tan((p.al * Math.PI) / 180) * (p.B / 2)), msg: 'Oben und unten hat es eine Schräge. Zähle sie zweimal.' }, { ask: 2, v: r2(p.h + 2 * Math.tan((p.al * Math.PI) / 180) * p.B), msg: 'L geht nur von der Aussenkante bis zur Teilungsebene, also die halbe Breite.' }, { ask: 2, v: r2(p.h - 2 * Math.tan((p.al * Math.PI) / 180) * (p.B / 2)), msg: 'TP = plus: Die Schräge kommt dazu.' }],
  tipps: () => ['Das Dreieck zeigt übertrieben, wo das Teil am höchsten ist.', 'Rechne den Zuwachs einer Schräge: tan α · L. L ist die halbe Breite.', 'Oben und unten zusammen: D = d + 2 · tan α · L'],
  loesung: (p) => ['a) Die Raute steht an der Teilungsebene (auch Trennebene). M heisst: Teilungsebene für Formen.', 'b) TP: Das Nennmass gilt an der äusseren Kante, zur Teilungsebene hin wird das Teil grösser.', `c) D = ${p.h} + 2 · tan ${fmt(p.al)}° · ${p.B / 2} = ${fmt(teilung(p), 2)} mm`, 'd) Ohne Schräge reibt das Teil beim Öffnen auf der ganzen Länge an der Form.'],
  loesungsbild: (p) => B.formschraege({ ...p, zeigen: true, mitteText: fmt(teilung(p), 2) }),
});

const mzk9 = task({
  id: 'mzk9', karte: 'kunststoff', stufe: 2, familie: 'bild', src: 'nach NA 2022 S. 557 (eigene Zeichnung)',
  title: 'Rohrhalter: Angaben und Stückliste',
  gen: () => ({ tg: pick([4, 5, 6]), n: pick([15, 25, 40, 60, 75]), o: ord(4) }),
  draw: (p) => B.angaben(p),
  text: (p) => `Lies die Angaben zum Rohrhalter. Es werden ${p.n} Stück «Rohrhalter komplett» bestellt.`,
  asks: (p) => [
    wahl('a) Wofür gelten die Allgemeintoleranzen nach ISO 20457?', p.o[0], 'für Formteile aus Kunststoff', [
      ['für Schweissteile aus Stahl', 'Für Schweisskonstruktionen gibt es eine eigene Norm.'], ['für Gussteile aus Aluminium', 'Gussteile haben eine eigene Norm mit Toleranzgraden.'], ['für Biegeteile aus Blech', 'Biegeradien und Abbugmasse toleriert man direkt am Mass.']]),
    wahl(`b) Welche Toleranzgruppe ist enger als TG${p.tg}?`, p.o[1], `TG${p.tg - 1}`, [
      [`TG${p.tg + 1}`, 'Je grösser die Zahl, desto grösser die Toleranz. TG1 ist die engste.'], [`TG${p.tg + 2}`, 'Je grösser die Zahl, desto grösser die Toleranz. TG1 ist die engste.'], ['TG9', 'TG9 ist die gröbste Gruppe.']]),
    wahl('c) Was bedeutet GF30 im Werkstoff?', p.o[2], '30 % Glasfasern', [
      ['30 % Grafit', 'Grafit hat ein anderes Kurzzeichen. G steht für Glas, F für Faser.'], ['30 MPa Festigkeit', 'Die Zahl ist ein Massenanteil in Prozent, keine Festigkeit.'], ['30 °C Formtemperatur', 'Verarbeitungstemperaturen stehen nicht im Werkstoffkürzel.']]),
    wahl('d) Was sagt der Kreis im Oberflächensymbol bei Ra 3,2?', p.o[3], 'Material abtragen ist nicht erlaubt.', [
      ['Material abtragen ist verlangt.', 'Dafür hätte das Symbol einen Querstrich.'], ['Das Verfahren ist frei wählbar.', 'Dafür wäre das Symbol offen, ohne Strich und Kreis.'], ['Das Symbol gilt nur für Rundteile.', 'Die Form des Teils spielt keine Rolle.']]),
    { k: 'e) Anzahl Gewindebuchsen für die Bestellung', unit: 'Stück', v: 4 * p.n, d: 0, exakt: true },
  ],
  fehler: (p) => [{ ask: 4, v: 2 * p.n, msg: '2 ist die Positionsnummer. Die Menge steht in der zweiten Spalte.' }, { ask: 4, v: p.n, msg: 'Pro Halter braucht es mehr als eine Buchse. Schau auf die Menge.' }],
  tipps: () => ['Der Werkstoff im Schriftfeld hilft bei a).', 'TG geht von 1 bis 9.', 'Spalten der Stückliste: Position, Menge, Benennung.'],
  loesung: (p) => ['a) ISO 20457 gilt für Formteile aus Kunststoff.', `b) TG${p.tg - 1} ist enger. TG1 ist die engste, TG9 die gröbste Gruppe.`, 'c) PA66-GF30: Polyamid 66 mit 30 % Glasfasern. Es ist fester und schwindet weniger.', 'd) Kreis = Material abtragen nicht erlaubt. Die Fläche bleibt, wie sie aus der Form kommt.', `e) ${p.n} · 4 = ${4 * p.n} Stück`],
});

const mzk10 = task({
  id: 'mzk10', karte: 'kunststoff', stufe: 1, familie: 'begruenden', src: 'nach NA 2022 S. 557, NA S. 270 (eigene Zeichnung)',
  title: 'Gewindebuchse im Kunststoff',
  gen: () => ({ o: ord(4) }),
  draw: () => B.buchse(),
  text: () => 'Einzelheit am Fuss des Rohrhalters. In der Fussplatte (1) sitzt eine Gewindebuchse (2).',
  asks: (p) => [
    wahl('a) Woran siehst du, dass 2 ein anderes Material ist als 1?', p.o[0], 'einfache statt gekreuzte Schraffur', [
      ['breite statt schmale Umrisslinie', 'Beide Teile haben die gleiche breite Umrisslinie.'], ['kurze statt lange Mittellinie', 'Die Mittellinie gehört zur Bohrung, nicht zum Material.'], ['kleine statt grosse Schnittfläche', 'Die Grösse sagt nichts über das Material.']]),
    wahl('b) Wie kommt die Buchse nach DIN 16903 in das Teil?', p.o[1], 'In die Form eingelegt und umspritzt', [
      ['In ein Gewinde im Kunststoff gedreht', 'Aussen hat die Buchse kein Gewinde, sondern Rändel und Rille.'], ['In eine Bohrung im Fuss geklebt', 'Kleber ist nicht nötig. Der Kunststoff fliesst um die Buchse.'], ['In einen Schlitz von unten geschoben', 'Die Rille ist ganz mit Kunststoff gefüllt. Man könnte nicht schieben.']]),
    wahl('c) Wozu hat die Buchse aussen eine Rille?', p.o[2], 'Sie hält gegen Herausziehen.', [
      ['Sie hält gegen Verdrehen.', 'Dagegen hilft der Rändel. Die Rille läuft rundherum und sperrt nur längs.'], ['Sie führt Luft aus der Form.', 'Die Rille ist mit Kunststoff gefüllt.'], ['Sie schmiert das Gewinde.', 'Die Rille liegt aussen, das Gewinde innen.']]),
    wahl('d) Warum schneidet man das Gewinde nicht direkt in den Kunststoff?', p.o[3], 'Es würde bei häufigem Lösen ausreissen.', [
      ['Es würde bei häufigem Lösen rosten.', 'Kunststoff rostet nicht.'], ['Es liesse sich nicht darstellen.', 'Gewinde im Kunststoff zeichnet man wie im Metall.'], ['Es wäre nach Norm verboten.', 'Gewinde in Kunststoff sind erlaubt, aber weniger belastbar.']]),
  ],
  tipps: () => ['Vergleiche die Muster in 1 und 2.', 'Schau, was die Rille ausfüllt.', 'Wie oft wird eine Befestigungsschraube gelöst?'],
  loesung: () => ['a) Kunststoff ist gekreuzt schraffiert, die Buchse aus Metall einfach.', 'b) Die Buchse liegt schon in der Form, wenn der Kunststoff eingespritzt wird. DIN 16903 ist zurückgezogen, die Buchsen gibt es im Handel aber weiterhin.', 'c) Der Kunststoff in der Rille sperrt in Längsrichtung. Der Rändel sperrt gegen Drehen.', 'd) Metall hält mehr aus. Man kann die Schraube oft lösen und stärker anziehen.'],
});

// ================================================================= Blech

const BL: { s: number; R: number }[] = [{ s: 2, R: 2 }, { s: 2, R: 3 }, { s: 3, R: 3 }, { s: 3, R: 4 }];
const mzk11 = task({
  id: 'mzk11', karte: 'kunststoff', stufe: 3, familie: 'kette', src: 'nach NA 2022 S. 564 (eigene Zeichnung)',
  title: 'Bügel: Abwicklung mit k-Faktor (4 P)',
  gen: () => ({ ...pick(BL), a: pick([20, 24, 28]), b: pick([90, 100, 110, 120]), c: pick([36, 40, 44]), k: 0.33, o: ord(1) }),
  draw: (p) => B.buegel(p),
  text: (p) => `Der Bügel hat zwei Biegungen mit 90°. Alle Längen sind Aussenmasse.<br>geg.: t = ${p.s} mm, R = ${p.R} mm, k = 0,33.<br>ges.: a) alle geraden Stücke zusammen, b) Länge <b>eines</b> Bogens in der neutralen Faser, c) gestreckte Länge.`,
  asks: (p) => {
    const l = B.buegelLaenge(p);
    return [
      { k: 'a) gerade Stücke', unit: 'mm', v: l.gerade, d: 0, exakt: true },
      { k: 'b) ein Bogen', unit: 'mm', v: r2(l.bogen), d: 2, tol: 0.01 },
      { k: 'c) gestreckte Länge', unit: 'mm', v: r1(l.L), d: 1, tol: 0.0012 },
      wahl('d) Was sagt k = 0,33?', p.o[0], 'Die neutrale Faser liegt näher bei der Innenseite.', [
        ['Die neutrale Faser liegt genau in der Blechmitte.', 'Dann wäre k = 0,5.'], ['Die neutrale Faser liegt näher bei der Aussenseite.', 'Dann wäre k grösser als 0,5. k zählt ab der Innenseite.'], ['Die neutrale Faser liegt genau auf der Innenseite.', 'Dann wäre k = 0.']]),
    ];
  },
  fehler: (p) => {
    const l = B.buegelLaenge(p);
    return [
      { ask: 0, v: p.a + p.b + p.c, msg: 'Das sind die Aussenmasse. Ziehe an jeder Ecke auf beiden Seiten s + R ab.' },
      { ask: 0, v: p.a + p.b + p.c - 2 * (p.s + p.R), msg: 'Jede Ecke gehört zu zwei Schenkeln. Ziehe s + R viermal ab.' },
      { ask: 1, v: r2((Math.PI / 2) * p.R), msg: 'Das ist der Bogen auf der Innenseite. Es fehlt k · s.' },
      { ask: 1, v: r2((Math.PI / 2) * (p.R + p.s / 2)), msg: 'So liegt die Faser in der Blechmitte. Nimm k = 0,33 statt 0,5.' },
      { ask: 2, v: r1(l.gerade + l.bogen), msg: 'Der Bügel hat zwei Biegungen. Zähle den Bogen zweimal.' },
    ];
  },
  tipps: () => ['Zerlege den Bügel: gerade – Bogen – gerade – Bogen – gerade.', 'Jedes gerade Stück beginnt erst nach s + R.', 'Bogen 90° = ein Viertel vom Kreis: π/2 · (R + k · s)'],
  loesung: (p) => { const l = B.buegelLaenge(p); return ['L = Σ gerade + 2 · π/2 · (R + k · s)', `a) ${l.g.join(' + ')} = ${l.gerade} mm`, `b) π/2 · (${p.R} + 0,33 · ${p.s}) = ${fmt(l.bogen, 2)} mm`, `c) ${l.gerade} + 2 · ${fmt(l.bogen, 2)} = ${fmt(l.L, 1)} mm`, 'd) k zählt ab der Innenseite. 0,33 ist weniger als die Hälfte, also näher innen.']; },
  loesungsbild: (p) => B.buegel(p, { L: fmt(B.buegelLaenge(p).L, 1), neutral: true }),
});

export const spiel = (p: B.ZapfenP) => ({ min: r2(p.ds - p.dz - p.tz), max: r2(p.ds + p.ts - p.dz) });
const mzk12 = task({
  id: 'mzk12', karte: 'kunststoff', stufe: 2, familie: 'kette', src: 'nach NA 2022 S. 564–565 (eigene Zeichnung)',
  title: 'Stützblech: Zapfen im Schlitz (4 P)',
  gen: () => ({ z: pick([10, 12, 14, 16]), dz: pick([0.1, 0.2]), ds: pick([0.5, 0.6, 0.7]), tz: pick([0.1, 0.2]), ts: pick([0.1, 0.2]), o: ord(2) }),
  draw: (p) => B.stuetzblech(p),
  text: () => 'Beide Bleche sind mit dem Laser geschnitten. Der Zapfen des Stützblechs steckt im Schlitz des Grundblechs und wird dann verschweisst.<br>ges.: a) Mindestspiel und b) Höchstspiel in Längsrichtung des Schlitzes.',
  asks: (p) => [
    { k: 'a) Mindestspiel', unit: 'mm', v: spiel(p).min, d: 1, exakt: true },
    { k: 'b) Höchstspiel', unit: 'mm', v: spiel(p).max, d: 1, exakt: true },
    wahl('c) Warum genügt für das Stützblech eine einzige Ansicht?', p.o[0], 'Die Dicke steht als t = 3 im Teil.', [
      ['Die Dicke misst man am Bild ab.', 'Aus einer Zeichnung misst man nie ab.'], ['Die Dicke ist bei Blech immer 3.', 'Blech gibt es in vielen Dicken. Sie muss angegeben sein.'], ['Die Dicke steht im Massstab.', 'Der Massstab sagt nichts über die Blechdicke.']]),
    wahl('d) Eine Hinweislinie endet gestrichelt mit einem leeren Kreis. Was meint sie?', p.o[1], 'die Rückseite des Blechs', [
      ['ein Loch im Blech', 'Ein Loch hätte eine Kante als breite Volllinie und Mittellinien.'], ['die Schnittkante des Blechs', 'Auf eine Kante zeigt ein Pfeil.'], ['die Vorderseite des Blechs', 'Auf die sichtbare Fläche zeigt die Volllinie mit dem vollen Punkt.']]),
  ],
  fehler: (p) => [{ ask: 0, v: r2(p.ds - p.dz), msg: 'Das ist der Unterschied der Nennmasse. Für das Mindestspiel nimmst du den grössten Zapfen.' }, { ask: 1, v: r2(p.ds + p.ts - p.dz - p.tz), msg: 'Für das Höchstspiel nimmst du den kleinsten Zapfen, nicht den grössten.' }],
  tipps: () => ['Am engsten ist es mit kleinstem Schlitz und grösstem Zapfen.', 'Am weitesten ist es mit grösstem Schlitz und kleinstem Zapfen.', 'Voller Punkt = sichtbare Fläche. Was könnte der leere Kreis sein?'],
  loesung: (p) => {
    const s = spiel(p);
    return [`a) ${fmt(p.z + p.ds, 1)} − ${fmt(p.z + p.dz + p.tz, 1)} = ${fmt(s.min, 1)} mm`, `b) ${fmt(p.z + p.ds + p.ts, 1)} − ${fmt(p.z + p.dz, 1)} = ${fmt(s.max, 1)} mm`, 'c) t = 3 gibt die Dicke an. Ein flaches Teil ist damit vollständig bestimmt.', 'd) Voller Punkt und Volllinie: Vorderseite. Leerer Kreis und Strichlinie: Rückseite. Ra 3,2 gilt für beide Blechflächen.'];
  },
});

// ================================================================= Einkaufsteil und Scheibe

const mzk13 = task({
  id: 'mzk13', karte: 'kunststoff', stufe: 1, familie: 'bild', src: 'nach NA 2022 S. 566 (eigene Zeichnung)',
  title: 'Kegelgriff: ein Einkaufsteil lesen',
  gen: () => ({ r: pick([12, 12.5, 13, 14]), lm: pick([48, 52, 56]), lg: pick([30, 32, 34]), ls: pick([8, 10, 12]), o: ord(3) }),
  draw: (p) => B.griff(p),
  text: () => 'Im Schriftfeld steht «Kegelgriff (Einkaufsteil)».',
  asks: (p) => [
    wahl('a) Warum stehen alle Masse in Klammern?', p.o[0], 'Der Griff wird fertig gekauft.', [
      ['Der Griff ist noch ein Entwurf.', 'Der Stand steht im Schriftfeld (Dokumentenstatus), nicht in den Massen.'], ['Der Griff ist verkleinert gezeichnet.', 'Dafür gibt es den Massstab. Masse gelten immer für das wirkliche Teil.'], ['Der Griff wird genau geprüft.', 'Hilfsmasse werden nicht toleriert und nicht geprüft.']]),
    { k: 'b) Gesamtlänge', unit: 'mm', v: p.lm + p.r, d: 1, exakt: true },
    { k: 'c) Länge vom Gewinde M8 (ohne Senkung)', unit: 'mm', v: p.lg - p.ls, d: 0, exakt: true },
    wahl(`d) Was heisst SR${fmt(p.r)}?`, p.o[1], `Kugel mit Radius ${fmt(p.r)}`, [
      [`Kugel mit Durchmesser ${fmt(p.r)}`, 'Für den Kugeldurchmesser schreibt man S⌀.'], [`Kreisbogen mit Radius ${fmt(p.r)}`, 'Ein flacher Kreisbogen hätte nur R ohne S. S steht für sphärisch.'], [`Senkung mit Radius ${fmt(p.r)}`, 'Der Pfeil zeigt auf das runde Ende aussen.']]),
    wahl('e) Welche Darstellung zeigt die Bohrung?', p.o[2], 'ein Teilausbruch in der Ansicht', [
      ['ein Halbschnitt mit Mittellinie', 'Beim Halbschnitt wäre eine ganze Hälfte geschnitten.'], ['ein Vollschnitt durch die Achse', 'Links ist die Kugel nicht geschnitten.'], ['eine Einzelheit mit Massstab', 'Eine Einzelheit steht getrennt und trägt einen Buchstaben.']]),
  ],
  fehler: (p) => [{ ask: 1, v: p.lm + 2 * p.r, msg: 'Links von der Kugelmitte liegt nur ein Radius.' }, { ask: 2, v: p.lg, msg: `Vorne sind ${p.ls} mm Senkung ohne Gewinde. Ziehe sie ab.` }],
  tipps: () => ['Was bestellt man, was stellt man selbst her?', 'Beide Längen beginnen an der rechten Stirnfläche.', 'S vor R oder ⌀ steht für sphärisch (kugelig).'],
  loesung: (p) => ['a) Bei Einkaufsteilen braucht es keine Herstellmasse. Die Hilfsmasse zeigen nur Grösse und Einbau.', `b) ${p.lm} + ${fmt(p.r)} = ${fmt(p.lm + p.r)} mm`, `c) ${p.lg} − ${p.ls} = ${p.lg - p.ls} mm`, `d) S = sphärisch, R = Radius: Kugel mit Radius ${fmt(p.r)} mm.`, 'e) Teilausbruch: Eine schmale Freihandlinie begrenzt die Schnittfläche. Gekreuzte Schraffur: Kunststoff.'],
  loesungsbild: (p) => B.griff(p, { gesamt: fmt(p.lm + p.r) }),
});

/** Oberes Abmass H13 in mm (TB, ISO-Toleranzen für Bohrungen): über 6 bis 10: 0,22; über 10 bis 18: 0,27. */
export const h13 = (d: number) => (d <= 10 ? 0.22 : 0.27);
const mzk14 = task({
  id: 'mzk14', karte: 'kunststoff', stufe: 3, familie: 'kette', src: 'nach NA 2022 S. 567 (eigene Zeichnung)',
  title: 'Anlaufscheibe: Schicht und Oberfläche',
  gen: () => ({ D: pick([70, 80, 90]), d: pick([8.4, 10.5, 13]), n: pick([5, 10, 15, 20]), o: ord(3) }),
  draw: (p) => B.scheibe(p),
  text: (p) => `Scheibe aus Messing. Lies die Schichtangabe am Oberflächensymbol.<br>geg.: H13 bei ⌀${fmt(p.d)}: ES = +${fmt(h13(p.d), 2)} mm, EI = 0.`,
  asks: (p) => [
    wahl(`a) Was heisst Ni${p.n} in der Angabe?`, p.o[0], `Nickelschicht, mindestens ${p.n} µm`, [
      [`Nickelschicht, höchstens ${p.n} µm`, 'Die Zahl ist die kleinste erlaubte örtliche Schichtdicke.'], [`Nickelgehalt, mindestens ${p.n} %`, 'Die Angabe beschreibt die Schicht, nicht die Legierung des Werkstoffs.'], [`Nickelschicht, mindestens ${p.n} mm`, 'Schichtdicken stehen in µm.']]),
    wahl('b) Was bedeutet Cu direkt nach der Normnummer?', p.o[1], 'Grundwerkstoff ist eine Kupferlegierung', [
      ['Zwischenschicht aus reinem Kupfer', 'Eine Zwischenschicht stünde nach dem Grundwerkstoff und hätte eine Dicke.'], ['Deckschicht aus einer Kupferlegierung', 'Die Schicht ist Nickel. An erster Stelle steht der Grundwerkstoff.'], ['Verfahren mit einem Kupferbad', 'Das Verfahren steckt in der Normnummer.']]),
    wahl('c) Welche Flächen dürfen nicht spanend bearbeitet werden?', p.o[2], 'die beiden Planflächen', [
      ['Bohrung und Mantel', 'Dafür gilt die Angabe unten: Ra 6,3 mit Schicht.'], ['die Bohrung allein', 'An der Bohrung steht kein Symbol. Es gilt die Angabe unten.'], ['der Mantel allein', 'Am Mantel steht kein Symbol. Es gilt die Angabe unten.']]),
    { k: 'd) Höchstmass der Bohrung', unit: 'mm', v: r2(p.d + h13(p.d)), d: 2, exakt: true },
    { k: `e) So viel kleiner wird die Bohrung durch ${p.n} µm Schicht`, unit: 'mm', v: +((2 * p.n) / 1000).toFixed(3), d: 2, exakt: true },
  ],
  fehler: (p) => [{ ask: 4, v: p.n / 1000, msg: 'Die Schicht liegt auf beiden Seiten der Bohrung. Zähle sie im Durchmesser zweimal.' }, { ask: 4, v: 2 * p.n, msg: 'Das ist der Wert in µm. Rechne um: 1 mm = 1000 µm.' }],
  tipps: () => ['Reihenfolge: Norm – Grundwerkstoff – Schicht mit Dicke.', 'Das Symbol mit Kreis verbietet das Abtragen. Wo steht es?', 'Eine Schicht ändert den Durchmesser auf zwei Seiten.'],
  loesung: (p) => [`a) Ni${p.n}: Nickelschicht, örtlich mindestens ${p.n} µm dick. sf = schwefelfrei.`, 'b) An erster Stelle steht der Grundwerkstoff. Messing ist eine Kupferlegierung. // heisst: Hier wurde ein Schritt weggelassen.', 'c) Die Planflächen tragen das Symbol mit Kreis. Die übrigen Flächen haben die Angabe unten.', `d) ${fmt(p.d)} + ${fmt(h13(p.d), 2)} = ${fmt(p.d + h13(p.d), 2)} mm`, `e) 2 · ${p.n} µm = ${2 * p.n} µm = ${fmt((2 * p.n) / 1000, 2)} mm`],
});

export const KUNSTSTOFF_TASKS: Task[] = [mzk1, mzk2, mzk3, mzk4, mzk5, mzk6, mzk7, mzk8, mzk9, mzk10, mzk11, mzk12, mzk13, mzk14];
