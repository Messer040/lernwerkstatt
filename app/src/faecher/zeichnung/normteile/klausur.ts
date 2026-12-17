// Probeklausur «Sinnbilder und Normbezeichnungen» (30 P). Stoff: TopDesign Kap. 9 (S. 145–174). Eigene Worte, Werte und Bilder.
// Tabellenwerte: Einschraubtiefen TB S. 220, Nennlängen ISO 4762 TB S. 224, Passungen H7/m6 TB S. 108, Lager TB S. 275,
// Sicherungsringe TB S. 279, Schweissverfahren TB S. 398, Schraubensicherungen TB S. 234. Punkte im Titel.
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { innengewinde } from '../gewinde/bilder';
import { stueckliste } from '../stueckliste/bilder';
import { schraeg, type Steigung } from '../zahnrad-darstellung/bilder';
import { kantenAngabe, lager, rwdrSinnbild, tAngabe, type LFehler } from './klausur-bilder';
import { DIN471 } from './tabellen';

const SRC = 'Probeklausur, Stoff TopDesign Kap. 9';
const ord = (n: number) => [...Array(n)].map(() => mische(6));
const kz = (x: number) => fmt(x, x % 1 ? (Math.round(x * 100) % 10 ? 2 : 1) : 0);

/** Werkstoff der Platte mit Gewinde, Schraube 8.8: Einschraubtiefe als Vielfaches von d (TB S. 220). */
const STOFF: { t: string; f: number; w: string }[] = [
  { t: 'Baustahl S355', f: 1.2, w: 'normalem Stahl' },
  { t: 'ausgehärtetem Aluminium', f: 1.6, w: 'Leichtmetall' },
  { t: 'Gusseisen EN-GJL-250', f: 1.5, w: 'Gusseisen' },
];
/** Nennlängen der Zylinderschraube ISO 4762 (TB S. 224), Ausschnitt. */
const LAENGEN = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70];
const nenn = (x: number) => LAENGEN.find((l) => l >= x - 1e-9)!;

/** Stücklistenzeilen: Benennung, richtig, falsch, Bemerkung, Grund, weitere falsche Angabe mit Grund. */
const TEILE: { b: string; r: string; f: string; n: string; g: string; x: [string, string] }[] = [
  { b: 'Sicherungsring', r: 'DIN 471-25×1,2', f: 'DIN 472-25×1,2', n: 'Welle ⌀25', g: 'DIN 472 gilt für Bohrungen. Auf eine Welle gehört der Ring nach DIN 471.', x: ['DIN 471-1,2×25', 'Zuerst steht der Nenndurchmesser, dann die Dicke.'] },
  { b: 'Zylinderschraube', r: 'ISO 4762-M10×60-8.8', f: 'ISO 4762-M10×60-8', n: 'verzinkt', g: 'Bei Schrauben hat die Festigkeitsklasse zwei Zahlen, zum Beispiel 8.8.', x: ['ISO 4762-60×M10-8.8', 'Zuerst steht das Gewinde, dann die Länge.'] },
  { b: 'Sechskantmutter', r: 'ISO 4032-M10-8', f: 'ISO 4032-M10-8.8', n: 'verzinkt', g: 'Bei Muttern steht nur eine Zahl für die Festigkeitsklasse, zum Beispiel 8.', x: ['ISO 4032-8-M10', 'Zuerst steht das Gewinde, dann die Festigkeitsklasse.'] },
  { b: 'RWDR', r: 'DIN 3760-A 30×47×7-NBR', f: 'DIN 3760-A 47×30×7-NBR', n: 'Welle ⌀30', g: 'Zuerst steht der Wellendurchmesser, dann der Aussendurchmesser, dann die Breite.', x: ['DIN 3760-A 30×7×47-NBR', 'Die Breite steht am Schluss.'] },
  { b: 'Rillenkugellager', r: 'DIN 625-6206', f: 'DIN 625-6203', n: 'Welle ⌀30', g: 'Die letzten zwei Ziffern mal 5 geben die Bohrung. 03 ist eine Ausnahme und heisst 17 mm. Für 30 mm braucht es 06.', x: ['DIN 625-6230', '30 ist hier der Durchmesser. In der Bezeichnung steht die Kennzahl 30 : 5 = 06.'] },
];

/** Zylinderstift m6 in Bohrung H7: Nennmass, oberes Abmass H7, unteres und oberes Abmass m6 in µm (TB S. 108). */
const STIFT: [number, number, number, number][] = [[4, 12, 4, 12], [5, 12, 4, 12], [6, 12, 4, 12], [10, 15, 6, 15], [12, 18, 7, 18], [16, 18, 7, 18]];

/** Rillenkugellager Reihe 62: Bohrung, Breite (TB S. 275). */
const LAGER: [string, number, number][] = [['6204', 20, 14], ['6205', 25, 15], ['6206', 30, 16], ['6207', 35, 17], ['6208', 40, 18], ['6210', 50, 20]];
const LF: Record<LFehler, [string, string]> = {
  kugel: ['Die Kugel ist schraffiert.', 'Der Wälzkörper bleibt immer weiss.'],
  ringe: ['Innen- und Aussenring sind verschieden schraffiert.', 'Beide Ringe gehören zum gleichen Normteil. Sie haben die gleiche Schraffur.'],
  welle: ['Die Welle ist schraffiert.', 'Wellen schneidet man in der Längsrichtung nicht. Sie bleiben weiss.'],
  gehaeuse: ['Gehäuse und Aussenring sind gleich schraffiert.', 'Angrenzende Teile brauchen verschiedene Schraffuren.'],
};

/** Aussagen zu TopDesign S. 153–165: Text, richtig?, Grund. */
const AUSSAGEN: [string, boolean, string][] = [
  ['Beim Sinnbild einer Druckfeder zeichnet man eine Zickzacklinie und die Mittellinie.', true, 'So sieht das Sinnbild aus. Ansicht und Schnitt sind ausführlicher.'],
  ['In der Ansicht einer Druckfeder muss man alle Windungen zeichnen.', false, 'Es genügen die Windungen am Anfang und am Ende.'],
  ['Bei einer symbolischen Darstellung von Zahnrädern zeichnet man nur die Teilkreise.', true, 'Die vereinfachte Darstellung zeigt dazu noch die Aussenkanten.'],
  ['Bei einem Passungskegel ist der kleine Durchmesser das Funktionsmass.', false, 'Das Funktionsmass ist der grosse Durchmesser. Der kleine steht als Hilfsmass in Klammern.'],
  ['Das Dreieck für das Kegelverhältnis zeigt zur Spitze des Kegels.', true, 'Das Symbol liegt parallel zur Kegelachse und zeigt in die gleiche Richtung wie der Kegel.'],
  ['Eine Passfeder hat einen Anzug von 1 %.', false, 'Den Anzug hat der Keil. Die Passfeder ist parallel und trägt an den Seiten.'],
  ['Den Käfig eines Wälzlagers darf man in der Zeichnung weglassen.', true, 'Käfig und Dichtscheiben müssen nicht gezeichnet werden.'],
  ['Schneidet man einen Stift quer zur Achse, bleibt die Schnittfläche leer.', false, 'Nur im Längsschnitt bleibt der Stift leer. Den Querschnitt schraffiert man.'],
];

const NR: Record<string, string> = { '111': 'Lichtbogenhandschweissen', '135': 'MAG-Schweissen', '141': 'WIG-Schweissen' };

export const KLAUSUR: Task[] = [
  task({
    id: 'ntk1', karte: 'klausur', stufe: 1, familie: 'bild', src: `${SRC} (S. 146–147)`,
    title: 'Klausur 1: Innengewinde im Schnitt (3 P)',
    gen: () => ({ m: pick([8, 10, 12, 16]), o: ord(3) }),
    draw: (p) => innengewinde({ m: `M${p.m}`, titel: 'Innengewinde im Schnitt und in der Seitenansicht' }),
    text: (p) => `Die Platte hat ein Grundloch mit Gewinde M${p.m}. a) Welche Linie stellt den Gewindeaussendurchmesser dar? b) Wie weit geht die Schraffur? c) Was lässt man in der Seitenansicht weg?`,
    asks: (p) => [
      wahl('a) Aussendurchmesser', p.o[0], 'schmale Volllinie', [['breite Volllinie', 'Breit ist beim Innengewinde der Kerndurchmesser. Er ist die sichtbare Kante.'], ['schmale Strichlinie', 'Strichlinien stehen für verdeckte Kanten. Im Schnitt ist das Gewinde sichtbar.'], ['schmale Strich-Punktlinie', 'Die Strich-Punktlinie ist die Mittellinie, nicht der Gewindedurchmesser.']]),
      wahl('b) Schraffur', p.o[1], 'bis zum Kerndurchmesser', [['bis zum Aussendurchmesser', 'Die Schraffur geht über die schmale Linie hinaus bis zur breiten Linie.'], ['bis zum Flankendurchmesser', 'Der Flankendurchmesser wird gar nicht gezeichnet.']]),
      wahl('c) Seitenansicht', p.o[2], 'die Anfasung', [['den ¾-Kreis', 'Der ¾-Kreis zeigt den Aussendurchmesser. Er gehört dazu.'], ['den Vollkreis', 'Der breite Vollkreis zeigt das Kernloch. Er gehört dazu.']]),
    ],
    tipps: () => ['Frage dich: Was bohrt man zuerst? Diese Kante ist breit.', 'Schraffiert ist alles Material, auch die Gewindezähne.', 'In der Seitenansicht stehen nur zwei Kreise.'],
    loesung: () => ['a) Aussendurchmesser: schmale Volllinie. Kerndurchmesser: breite Volllinie.', 'b) Die Schraffur geht bis zur breiten Linie des Kerndurchmessers.', 'c) Die Anfasung lässt man weg. Es bleiben der Vollkreis (Kern) und der ¾-Kreis (Aussendurchmesser).'],
  }),
  task({
    id: 'ntk2', karte: 'klausur', stufe: 2, familie: 'kette', src: `${SRC} (S. 148); TB S. 220, 224`,
    title: 'Klausur 2: Einschraubtiefe und Schraubenlänge (3 P)',
    gen: () => ({ d: pick([6, 8, 10, 12]), t: pick([12, 14, 15, 18, 20]), m: pick(STOFF), o: ord(1) }),
    text: (p) => `Ein Deckel (${p.t} mm dick) wird mit einer Zylinderschraube M${p.d}-8.8 ohne Scheibe befestigt. Der Kopf liegt auf dem Deckel auf. Das Gewinde ist in einer Platte aus ${p.m.t}. Dort gilt als Mindesttiefe ${fmt(p.m.f, 1)} · d. Nennlängen: 20, 25, 30 … 65, 70 mm.`,
    asks: (p) => [
      { k: 'a) Mindesteinschraubtiefe', unit: 'mm', v: p.m.f * p.d, d: 1, tol: 0.001 },
      { k: 'b) Kürzeste Nennlänge', unit: 'mm', v: nenn(p.t + p.m.f * p.d), d: 0, exakt: true },
      wahl('c) Warum schraubt man in Aluminium tiefer ein als in Stahl?', p.o[0], 'Das Muttergewinde hält weniger aus.', [['Das Muttergewinde dehnt sich weniger.', 'Es geht um die Festigkeit. Die Gänge im weichen Werkstoff reissen leichter aus.'], ['Die Schraube hält dort weniger aus.', 'Die Schraube ist die gleiche. Schwächer ist das Gewinde in der Platte.']]),
    ],
    fehler: (p) => [
      { ask: 1, v: nenn(p.m.f * p.d), msg: 'Der Deckel fehlt. Die Schraube geht zuerst durch den Deckel.' },
      { ask: 1, v: nenn(p.t + p.m.f * p.d) - 5, msg: 'Aufrunden, nicht abrunden. Sonst ist die Einschraubtiefe zu klein.' },
    ].filter((e) => e.v > 0 && e.v !== nenn(p.t + p.m.f * p.d)),
    tipps: () => ['Die Mindesttiefe ist ein Vielfaches vom Gewindedurchmesser d.', 'Die Schraube muss durch den Deckel und dann noch die Einschraubtiefe hinein.', 'Immer auf die nächste Nennlänge aufrunden.'],
    loesung: (p) => [
      'l = t + l_e',
      `a) l_e = ${fmt(p.m.f, 1)} · ${p.d} mm = ${fmt(p.m.f * p.d, 1)} mm (Richtwert bei ${p.m.w}).`,
      `b) l = ${p.t} mm + ${fmt(p.m.f * p.d, 1)} mm = ${fmt(p.t + p.m.f * p.d, 1)} mm, aufgerundet ${nenn(p.t + p.m.f * p.d)} mm.`,
      'c) Je weicher der Werkstoff der Platte ist, desto mehr Gewindegänge müssen tragen.',
    ],
  }),
  task({
    id: 'ntk3', karte: 'klausur', stufe: 2, familie: 'fehler', src: `${SRC} (S. 154–161); TB S. 275, 279`,
    title: 'Klausur 3: Fehler in der Stückliste (3 P)',
    gen: () => { const i = mischen([0, 1, 2, 3, 4]).slice(0, 4); return { i, f: pick([0, 1, 2, 3]), o: ord(2) }; },
    draw: (p) => stueckliste(p.i.map((t, n) => [String(4 - n), '1', TEILE[t].b, n === p.f ? TEILE[t].f : TEILE[t].r, TEILE[t].n]), { titel: 'Stückliste mit vier Normteilen, eine Angabe ist falsch' }),
    loesungsbild: (p) => stueckliste(p.i.map((t, n) => [String(4 - n), '1', TEILE[t].b, TEILE[t].r, TEILE[t].n]), { hervor: p.f, titel: 'Berichtigte Stückliste' }),
    text: () => 'Genau eine Norm-Kurzbezeichnung ist falsch. a) In welcher Position? b) Wie heisst sie richtig? c) Wie kürzt man «Sechskantschraube» in der Stückliste ab?',
    asks: (p) => {
      const t = TEILE[p.i[p.f]];
      return [
        { kind: 'choice' as const, k: 'a) Falsche Position', opts: ['1', '2', '3', '4'], a: 3 - p.f, why: [3, 2, 1, 0].map((n) => (n === p.f ? undefined : `${TEILE[p.i[n]].b}: Diese Angabe stimmt.`)) },
        wahl('b) Richtige Angabe', p.o[0], t.r, [[t.f, t.g], t.x]),
        wahl('c) Abkürzung', p.o[1], '6kt-Schr', [['Skt-Schr', 'Den Sechskant kürzt man mit der Ziffer 6 ab: 6kt.'], ['6kt-Sch', 'Sch steht für Scheibe. Die Schraube heisst Schr.'], ['6kt-Mu', 'Mu steht für Mutter.']]),
      ];
    },
    tipps: () => ['Vergleiche die Bemerkung mit der Bezeichnung.', 'Achte auf die Reihenfolge der Zahlen: Nennmass zuerst.', 'Schraube: zwei Zahlen für die Festigkeit. Mutter: eine Zahl.'],
    loesung: (p) => { const t = TEILE[p.i[p.f]]; return [`a) Position ${4 - p.f}: ${t.b}. ${t.g}`, `b) Richtig: ${t.b} ${t.r}`, 'c) 6kt-Schr. Die Mutter heisst 6kt-Mu.']; },
  }),
  task({
    id: 'ntk4', karte: 'klausur', stufe: 2, familie: 'bild', src: `${SRC} (S. 173–174); TB S. 89`,
    title: 'Klausur 4: Sammelangabe für Kanten (2 P)',
    gen: () => { const a = pick([0.5, 0.3]), b = a === 0.5 ? pick([0.1, 0.2]) : 0.1; return { a, b, i: pick([0.2, 0.3]), o: ord(2) }; },
    draw: (p) => kantenAngabe(`−${fmt(p.a, 1)}`, `−${fmt(p.b, 1)}`, `+${fmt(p.i, 1)}`),
    text: (p) => `Diese Angaben stehen neben dem Schriftfeld. a) Was bedeutet −${fmt(p.a, 1)} für die Aussenkanten? b) Wofür gilt die Angabe −${fmt(p.b, 1)} in der Klammer?`,
    asks: (p) => [
      wahl(`a) −${fmt(p.a, 1)}`, p.o[0], `gratfrei, höchstens ${fmt(p.a, 1)} mm gebrochen`, [[`mit Grat, höchstens ${fmt(p.a, 1)} mm hoch`, 'Ein Grat an der Aussenkante hätte ein Pluszeichen.'], [`gratfrei, mindestens ${fmt(p.a, 1)} mm gebrochen`, 'Der Wert ist die obere Grenze, nicht die untere.'], [`mit Grat, mindestens ${fmt(p.a, 1)} mm hoch`, 'Ein Minuszeichen heisst gratfrei. Ein Grat an der Aussenkante hätte ein Pluszeichen.']]),
      wahl('b) Klammer', p.o[1], 'für Kanten, die am Werkstück so bezeichnet sind', [['für Innenkanten, die sonst keine Angabe haben', 'Die Innenkanten haben rechts eine eigene Sammelangabe.'], ['für alle Aussenkanten, aber nur als Hilfsmass', 'Die Klammer heisst hier Ausnahme, nicht Hilfsmass.']]),
    ],
    tipps: () => ['Minus heisst: Material ist weg. Plus heisst: Material ist noch da.', 'Die Klammer kündigt eine Ausnahme an. Sie steht auch noch einmal direkt am Werkstück.', 'Das kleine Eckzeichen zeigt, ob Aussen- oder Innenkanten gemeint sind.'],
    loesung: (p) => [`a) Minus an der Aussenkante: Abtragung, also gratfrei und höchstens ${fmt(p.a, 1)} mm gebrochen.`, `b) −${fmt(p.b, 1)} gilt nur für einzelne Aussenkanten. Am Werkstück steht diese Angabe ohne Klammer.`, `Die Innenkanten dürfen höchstens ${fmt(p.i, 1)} mm Übergang haben.`],
  }),
  task({
    id: 'ntk5', karte: 'klausur', stufe: 3, familie: 'kette', src: `${SRC} (S. 156); TB S. 275, 279`,
    title: 'Klausur 5: Wellenende mit Sicherungsring (3 P)',
    gen: () => ({ l: pick(LAGER) }),
    draw: () => lager({ masse: ['a', 'n', 'L'] }),
    loesungsbild: (p) => { const r = DIN471.find((x) => x.d1 === p.l[1])!; return lager({ masse: [kz(p.l[2] + r.s), kz(r.n), kz(p.l[2] + r.s + r.n)] }); },
    text: (p) => { const r = DIN471.find((x) => x.d1 === p.l[1])!; return `Ein Rillenkugellager ${p.l[0]} (Breite B = ${p.l[2]} mm) sitzt auf dem Wellenende ⌀${p.l[1]}. Ein Sicherungsring DIN 471-${p.l[1]}×${kz(r.s)} hält es. Tabelle: Nutdurchmesser d_2 = ${kz(r.d2)} mm, Bundlänge n = ${kz(r.n)} mm (min). Das Bild zeigt die obere Hälfte.`; },
    asks: (p) => { const r = DIN471.find((x) => x.d1 === p.l[1])!; return [
      { k: 'a) Mass a (Schulter bis äussere Nutwand)', unit: 'mm', v: p.l[2] + r.s, d: 2, tol: 0.001 },
      { k: 'b) Kleinste Zapfenlänge L', unit: 'mm', v: p.l[2] + r.s + r.n, d: 2, tol: 0.001 },
      { k: 'c) Nuttiefe t', unit: 'mm', v: (r.d1 - r.d2) / 2, d: 2, tol: 0.001 },
    ]; },
    fehler: (p) => { const r = DIN471.find((x) => x.d1 === p.l[1])!; return [
      { ask: 0, v: p.l[2], msg: 'Die Dicke s vom Ring fehlt.' },
      { ask: 1, v: p.l[2] + r.n, msg: 'Die Dicke s vom Ring fehlt.' },
      { ask: 2, v: r.d1 - r.d2, msg: 'Die Nut geht rundherum. Nimm nur die halbe Differenz der Durchmesser.' },
    ]; },
    tipps: () => ['Gehe von der Schulter nach links: zuerst das Lager, dann der Ring, dann der Bund.', 'In der Bezeichnung DIN 471-d×s ist die zweite Zahl die Dicke s.', 'Nuttiefe: halbe Differenz der Durchmesser.'],
    loesung: (p) => { const r = DIN471.find((x) => x.d1 === p.l[1])!; return [
      'a = B + s', `a) a = ${p.l[2]} + ${kz(r.s)} = ${kz(p.l[2] + r.s)} mm`,
      'L = a + n', `b) L = ${kz(p.l[2] + r.s)} + ${kz(r.n)} = ${kz(p.l[2] + r.s + r.n)} mm. Ist der Bund kürzer, kann er ausbrechen.`,
      `c) t = (d − d_2) : 2 = (${r.d1} − ${kz(r.d2)}) : 2 = ${kz((r.d1 - r.d2) / 2)} mm`,
    ]; },
  }),
  task({
    id: 'ntk6', karte: 'klausur', stufe: 2, familie: 'rechnen', src: `${SRC} (S. 159); TB S. 108`,
    title: 'Klausur 6: Zylinderstift in der Bohrung (3 P)',
    gen: () => ({ s: pick(STIFT), o: ord(1) }),
    text: (p) => { const [d, es, ei, eo] = p.s; return `Ein Zylinderstift ⌀${d} m6 sitzt in einer Bohrung ⌀${d} H7. Grenzabmasse: H7 = +${es} / 0 µm, m6 = +${eo} / +${ei} µm.`; },
    asks: (p) => [
      { k: 'a) Höchstspiel', unit: 'µm', v: p.s[1] - p.s[2], d: 0, exakt: true },
      { k: 'b) Höchstübermass (Betrag)', unit: 'µm', v: p.s[3], d: 0, exakt: true },
      wahl('c) Wie zeichnet man den Stift im Längsschnitt der Baugruppe?', p.o[0], 'ohne Schraffur, als Ansicht', [['mit Schraffur, als Schnitt', 'Schraffiert wird der Stift nur, wenn man ihn quer schneidet.'], ['ohne Umriss, nur die Achse', 'Der Umriss gehört dazu. Man muss die Stiftart erkennen.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.s[1], msg: 'Das wäre das Spiel bei einem Stift mit Abmass 0. Der kleinste Stift ist aber grösser als das Nennmass.' },
      { ask: 1, v: p.s[3] - p.s[2], msg: 'Das ist die Toleranz vom Stift. Für das Übermass zählen grösster Stift und kleinste Bohrung.' },
    ],
    tipps: () => ['Höchstspiel: grösste Bohrung und kleinster Stift.', 'Höchstübermass: kleinste Bohrung und grösster Stift.', 'H bedeutet: Das untere Abmass der Bohrung ist 0.'],
    loesung: (p) => [
      'Höchstspiel = ES − ei', `a) ${p.s[1]} − ${p.s[2]} = ${p.s[1] - p.s[2]} µm`,
      'Höchstübermass = es − EI', `b) ${p.s[3]} − 0 = ${p.s[3]} µm. Spiel und Übermass sind möglich: Das ist eine Übergangspassung.`,
      'c) Stifte schneidet man in der Längsrichtung nicht.',
    ],
  }),
  task({
    id: 'ntk7', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} (S. 160); TB S. 280`,
    title: 'Klausur 7: Sinnbild für eine Dichtung (3 P)',
    gen: () => ({ s: pick(['links', 'rechts'] as const), o: ord(3) }),
    draw: (p) => rwdrSinnbild(p.s),
    text: () => 'Zwischen Gehäuse und drehender Welle steht ein Rechteck mit einem schmalen Diagonalkreuz. a) Welches Teil ist gemeint? b) Wohin zeigt die federbelastete Dichtlippe? c) Warum schleift man die Welle dort drallfrei?',
    asks: (p) => { const g = p.s === 'links' ? 'rechts' : 'links'; return [
      wahl('a) Teil', p.o[0], 'Radial-Wellendichtring', [['O-Ring in der Nut', 'Der O-Ring hat einen runden Querschnitt. Für schnell drehende Wellen eignet er sich schlecht.'], ['Rillenkugellager', 'Ein Lager trägt die Welle. Hier wird nur abgedichtet.']]),
      wahl('b) Dichtlippe', p.o[1], `nach ${p.s}, zum Öl`, [[`nach ${g}, zur Luft`, 'Der Öldruck muss die Lippe an die Welle drücken. Darum zeigt sie zum Öl.'], ['nach oben, zum Gehäuse', 'Im Gehäuse sitzt der Ring fest. Die Lippe dichtet an der Welle.']]),
      wahl('c) Drallfrei', p.o[2], 'Rillen würden das Öl hinausfördern.', [['Rillen würden die Welle schwächen.', 'So feine Schleifspuren schwächen die Welle kaum. Es geht um die Dichtheit.'], ['Rillen würden das Öl abkühlen.', 'Es geht um die Dichtheit. Schraubenförmige Spuren wirken wie eine Pumpe.']]),
    ]; },
    tipps: () => ['Die Welle dreht sich, das Gehäuse steht still.', 'Der Druck soll helfen, nicht stören.', 'Drall heisst: Die Schleifspuren laufen schraubenförmig um die Welle.'],
    loesung: (p) => ['a) Das Rechteck mit Diagonalkreuz ist das vereinfachte Sinnbild für einen Radial-Wellendichtring.', `b) Die Dichtlippe zeigt zur abzudichtenden Seite, hier nach ${p.s}.`, 'c) Schraubenförmige Schleifspuren fördern Öl unter der Lippe durch. Darum schleift man ohne Vorschub längs der Welle.'],
  }),
  task({
    id: 'ntk8', karte: 'klausur', stufe: 2, familie: 'fehler', src: `${SRC} (S. 161); TB S. 275`,
    title: 'Klausur 8: Wälzlager im Schnitt (3 P)',
    gen: () => { const A = Object.keys(LF) as LFehler[], f = pick(A); return { f, w: mischen(A.filter((x) => x !== f)).slice(0, 2), l: pick(LAGER), o: ord(2) }; },
    draw: (p) => lager({ fehler: p.f }),
    loesungsbild: () => lager(),
    text: (p) => `Das Bild zeigt die obere Hälfte einer Lagerstelle mit dem Lager DIN 625-${p.l[0]}. Die Welle dreht sich, die Last wirkt immer nach unten. a) Was ist falsch gezeichnet? b) Wie gross ist die Bohrung? c) Welcher Ring hat Umfangslast?`,
    asks: (p) => [
      wahl('a) Fehler', p.o[0], LF[p.f][0], p.w.map((x): [string, string] => [LF[x][0], 'Das stimmt hier nicht. Schau die Schraffuren der Reihe nach an.'])),
      { k: 'b) Bohrung', unit: 'mm', v: p.l[1], d: 0, exakt: true },
      wahl('c) Umfangslast', p.o[1], 'der Innenring', [['der Aussenring', 'Er steht still. Die Last trifft immer die gleiche Stelle: Punktlast.'], ['beide Ringe', 'Nur der Ring, der sich gegenüber der Last dreht, hat Umfangslast.'], ['keiner der Ringe', 'Der Innenring dreht sich mit der Welle unter der Last durch. Er hat Umfangslast.']]),
    ],
    fehler: (p) => [{ ask: 1, v: Number(p.l[0].slice(2)), msg: 'Das ist erst die Kennzahl. Nimm sie mal 5.' }],
    tipps: () => ['Was ist geschnitten, was bleibt weiss? Vergleiche dann die Richtungen.', 'Ab Kennzahl 04 gilt: Kennzahl mal 5 gibt die Bohrung.', 'Denke dir einen Punkt auf dem Ring. Wandert die Last über ihn hinweg?'],
    loesung: (p) => [`a) ${LF[p.f].join(' ')}`, 'd = Kennzahl · Faktor', `b) Der Faktor ist 5 mm: d = ${Number(p.l[0].slice(2))} · 5 mm = ${p.l[1]} mm`, 'c) Der Innenring dreht sich mit der Welle unter der Last durch. Jede Stelle wird einmal pro Umdrehung belastet.'],
  }),
  task({
    id: 'ntk9', karte: 'klausur', stufe: 2, familie: 'begruenden', src: `${SRC} (S. 158–165)`,
    title: 'Klausur 9: Zahnräder, Federn und Kegel (3 P)',
    gen: () => {
      for (;;) {
        const i = mischen([...AUSSAGEN.keys()]).slice(0, 4), w = i.filter((x) => AUSSAGEN[x][1]).length;
        if (w > 0 && w < 4) return { i, r: pick(['links', 'rechts'] as Steigung[]), o: ord(1) };
      }
    },
    draw: (p) => schraeg(p.r, p.r === 'links' ? 'rechts' : 'links'),
    text: () => 'Das Bild zeigt ein Zahnradpaar in der Ansicht. a) Was bedeuten die drei schmalen schrägen Linien? b) bis e) Richtig oder falsch?',
    asks: (p) => [
      wahl('a) Schräge Linien', p.o[0], 'Richtung der Schrägverzahnung', [['Richtung der Schleifspuren', 'Die Rillenrichtung steht beim Oberflächensymbol. Die Linien zeigen, wie die Zähne liegen.'], ['Schnittfläche am Zahnkranz', 'Das Bild ist eine Ansicht. Eine Schraffur würde die ganze Schnittfläche füllen.']]),
      ...p.i.map((x, n) => { const [t, w, g] = AUSSAGEN[x]; return { kind: 'choice' as const, k: `${'bcde'[n]}) ${t}`, opts: ['richtig', 'falsch'], a: w ? 0 : 1, why: w ? [undefined, g] : [g, undefined] }; }),
    ],
    tipps: () => ['Es sind immer drei Linien. Bei geraden Zähnen fehlen sie.', 'Sinnbild heisst: so wenig Linien wie möglich.', 'Überlege bei jedem Teil: Welches Mass braucht die Funktion?'],
    loesung: (p) => ['a) Drei schmale Volllinien zeigen die Richtung der schrägen Zähne. Bei zwei Aussenrädern sind sie entgegengesetzt.', ...p.i.map((x, n) => `${'bcde'[n]}) ${AUSSAGEN[x][1] ? 'Richtig' : 'Falsch'}. ${AUSSAGEN[x][2]}`)],
  }),
  task({
    id: 'ntk10', karte: 'klausur', stufe: 3, familie: 'bild', src: `${SRC} (S. 167–172); TB S. 398`,
    title: 'Klausur 10: Schweissangabe am T-Stoss (4 P)',
    gen: () => ({ a: pick([3, 4, 5, 6]), n: pick([3, 4, 5]), l: pick([30, 40, 50]), e: pick([20, 35, 60]), nr: pick(Object.keys(NR)), gegen: pick([true, false]), o: ord(2) }),
    draw: (p) => tAngabe(p),
    loesungsbild: (p) => tAngabe(p, true),
    text: () => 'Ein Steg wird auf eine Platte geschweisst. Lies die Angabe.',
    asks: (p) => [
      wahl('a) Wo liegt die Naht?', p.o[0], p.gegen ? 'links vom Steg' : 'rechts vom Steg', [[p.gegen ? 'rechts vom Steg' : 'links vom Steg', p.gegen ? 'Das Symbol hängt an der Strichlinie. Also liegt die Naht auf der Gegenseite vom Pfeil.' : 'Das Symbol steht auf der Volllinie. Also liegt die Naht auf der Pfeilseite.'], ['auf beiden Seiten', 'Dann stünde das Symbol über und unter der Linie.']]),
      { k: 'b) Schenkellänge z (auf 0,1 mm)', unit: 'mm', v: p.a * Math.SQRT2, d: 1, tol: 0.012 },
      { k: 'c) Geschweisste Länge zusammen', unit: 'mm', v: p.n * p.l, d: 0, exakt: true },
      wahl(`d) Was heisst ${p.nr}?`, p.o[1], NR[p.nr], Object.keys(NR).filter((x) => x !== p.nr).map((x): [string, string] => [NR[x], `${NR[x]} hat die Nummer ${x}.`])),
    ],
    fehler: (p) => [
      { ask: 1, v: p.a, msg: 'a ist die Nahtdicke. Die Schenkellänge ist die lange Seite: z = a · √2.' },
      { ask: 1, v: p.a / Math.SQRT2, msg: 'Umgekehrt: z ist grösser als a.' },
      { ask: 2, v: p.n * p.l + (p.n - 1) * p.e, msg: 'Die Zahl in der Klammer ist der Abstand. Dort ist keine Naht.' },
    ],
    tipps: () => ['Schau zuerst: Steht das Symbol auf der Volllinie oder an der Strichlinie?', 'Die Naht ist im Querschnitt ein gleichschenkliges Dreieck. a ist seine Höhe.', 'n×l (e): Anzahl, Länge, Abstand.'],
    loesung: (p) => [
      p.gegen ? 'a) Das Symbol steht an der Strichlinie: Naht auf der Gegenseite, also links vom Steg.' : 'a) Das Symbol steht auf der Volllinie: Naht auf der Pfeilseite, also rechts vom Steg.',
      'z = a · √2', `b) z = ${p.a} mm · 1,414 = ${fmt(p.a * Math.SQRT2, 1)} mm`,
      'Nahtlänge = n · l', `c) ${p.n} · ${p.l} mm = ${p.n * p.l} mm. Der Abstand ${p.e} mm zählt nicht.`,
      `d) ${p.nr} steht für ${NR[p.nr]}.`,
    ],
  }),
];
