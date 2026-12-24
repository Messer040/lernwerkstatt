// Aufgaben zum Kapitel Kupplungen, nach Machine World Kap. 4.7 (Seiten von Elias, 10.12.2026). Eigene Worte und Bilder.
import { task, type Task } from '../../../core/types';
import { f, eq, l, m, v } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, RF, sauber, W } from '../hilfe';
import * as B from './bilder';
import type { Art, Schalt, Versatz } from './bilder';
import { AUFGABEN_BUCH } from './aufgaben-buch';
import { AUFGABEN_471 } from './aufgaben-471';
import { ACHT, TEILE, VT_OPTS, VT_WHY, code, vtIndex, type Z471 } from './l471';

const MW = 'nach Machine World, Aufgabe ';
const PI = Math.PI;
const E: [string, string] = ['elastisch', 'Elastisch heisst: Gummi, Kunststoff oder Federn geben in Drehrichtung nach und dämpfen Stösse.'];
const D: [string, string] = ['drehstarr', 'Drehstarr heisst: in Drehrichtung fest, aber die Wellen dürfen gegeneinander verlagert sein.'];
const ST: [string, string] = ['starr', 'Starr heisst: Beide Hälften sind fest verbunden. Die Wellen müssen genau fluchten.'];

/** ku32: Teile, die es auch in einer anderen Kupplung der Liste gibt. Diese Kupplung ist dann keine falsche Antwort. */
const AUCH: Record<string, string[]> = { Gehäuse: ['Lamellenkupplung'], Flansch: ['Scheibenkupplung'], Reibbelag: ['Lamellenkupplung'], Passfedern: ['Gummihülsenkupplung', 'Bogenzahnkupplung'] };
/** ku32: Teile in der Mehrzahl. Falsche Aufgaben haben die gleiche Zahl, sonst verrät das Verb die Lösung. */
const MEHRZAHL = ['Passfedern', 'Bogenzähne', 'Kugeln', 'gerade Kugellaufflächen', 'geschlitzte Spannringe', 'Klemmflächen', 'gehärtete Buchsen', 'Aussenlamellen', 'Innenlamellen'];
/** ku32: falsche Antworten ziehen. Nur in gen aufrufen, damit sie beim Neuzeichnen gleich bleiben. */
const falscheTeile = (k: number, t: number) => {
  const teil = TEILE[k].teile[t][0], mehr = (n: string) => MEHRZAHL.includes(n);
  return {
    fk: mischen(TEILE.map((_, j) => j).filter((j) => j !== k && !AUCH[teil]?.includes(TEILE[j].k))).slice(0, 3),
    ft: mischen(TEILE.flatMap((x, j) => x.teile.map((y, n) => ({ y, w: [j, n] as [number, number] }))).filter(({ y }) => y[0] !== teil && mehr(y[0]) === mehr(teil))).slice(0, 2).map((x) => x.w),
  };
};

/** Alle Arten mit Name und Erkennungsmerkmal. */
export const NAME: Record<Art, [string, string]> = {
  flansch: ['Flanschkupplung (Scheibenkupplung)', 'zwei Scheiben, direkt miteinander verschraubt'],
  schalen: ['Schalenkupplung', 'zwei halbe Schalen, quer über beide Wellenenden verschraubt'],
  huelse: ['Gummihülsenkupplung', 'Bolzen stecken in Gummihülsen'],
  wulst: ['Gummiwulstkupplung', 'ein dicker Gummireifen verbindet beide Naben'],
  bogenzahn: ['Bogenzahnkupplung', 'ballige Zähne an den Naben, Hülse mit Innenverzahnung darüber'],
  kreuzgelenk: ['Kreuzgelenk', 'zwei Gabeln um 90° verdreht, dazwischen ein Zapfenkreuz'],
  oldham: ['Kreuzscheibenkupplung (Oldham)', 'Zwischenscheibe mit zwei Leisten, die sich kreuzen'],
  balg: ['Metallbalgkupplung', 'ein gewellter Metallbalg zwischen zwei Klemmnaben'],
  topfgelenk: ['Topfgelenkkupplung', 'Kugeln in einem Käfig zwischen Kugelstern und Kugelschale'],
  scheibe: ['Scheibenkupplung mit Zentrierring', 'ein Ring zwischen den verschraubten Scheiben, Passfedern auf den Wellen'],
  kegelhuelse: ['Schalenkupplung mit Kegelhülse', 'zwei Ringe werden auf eine geschlitzte Kegelhülse gezogen'],
  gelenkwelle: ['Kreuzgelenk an Gelenkwelle', 'zwei Kreuzgelenke, dazwischen eine Welle mit Schiebestück'],
  metallfeder: ['Metallfederkupplung', 'Schraubenfedern am Umfang zwischen den Anschlägen beider Hälften'],
  kette: ['Kettenkupplung', 'eine Rollenkette liegt um zwei gleiche Kettenräder'],
  stahlband: ['Stahlbandkupplung', 'ein Federband aus Stahl liegt in den Nuten beider Naben'],
  klauen: ['Klauenkupplung', 'Klauen greifen ineinander, eine Hälfte ist verschiebbar'],
  kegel: ['Kegelkupplung', 'kegelige Reibflächen werden ineinander gedrückt'],
  einscheiben: ['Einscheiben-Reibungskupplung', 'eine Scheibe mit Belägen wird zwischen Schwungrad und Druckplatte gepresst'],
  doppel: ['Doppelreibungskupplung', 'zwei Kegelscheiben pressen von beiden Seiten gegen einen Belag'],
  lamellen: ['Lamellenkupplung', 'viele dünne Scheiben liegen abwechselnd hintereinander'],
  rutsch: ['Rutschkupplung', 'Federn pressen Reibbeläge an, die Vorspannung ist einstellbar'],
  brechbolzen: ['Brechbolzenkupplung', 'ein Bolzen mit Kerbe verbindet die Hälften'],
  flieh: ['Fliehkraftkupplung', 'Gewichte mit Belägen und Zugfedern in einer Glocke'],
  freilauf: ['Freilaufkupplung', 'Rollen klemmen in Taschen, die enger werden'],
  stroemung: ['Strömungskupplung', 'zwei Schaufelräder stehen sich in Öl gegenüber'],
};
const REIHEN: Art[][] = [['schalen', 'kette', 'stahlband'], ['einscheiben', 'kegel', 'wulst'], ['flansch', 'doppel', 'oldham']];
const NACHBAR: Partial<Record<Art, Art[]>> = {
  schalen: ['flansch', 'balg'], kette: ['stahlband', 'bogenzahn'], stahlband: ['kette', 'wulst'], einscheiben: ['lamellen', 'kegel'],
  kegel: ['einscheiben', 'doppel'], wulst: ['huelse', 'balg'], flansch: ['schalen', 'huelse'], doppel: ['lamellen', 'kegel'], oldham: ['kreuzgelenk', 'klauen'],
};

// Aufgabe 4.7.1: Bauart, Schluss, Eigenschaft (Lösungen aus dem Unterricht in l471.ts)
const BAU = { S: ST, D, E };
const ZU2 = ACHT;
/** Fragen a) Bauart, b) Kraftübertragung, c) besondere Eigenschaft. */
const fragen471 = (z: Z471, o: number[]) => {
  const k = z.schluss === 'F' ? 0 : 1, j = vtIndex(z);
  return [
    W('a) Bauart', o, BAU[z.bau][0], [ST, D, E].filter((x) => x !== BAU[z.bau])),
    { kind: 'choice' as const, k: 'b) Kraftübertragung', opts: ['formschlüssig', 'kraftschlüssig'], a: k, why: [0, 1].map((x) => (x === k ? undefined : z.grund)) },
    { kind: 'choice' as const, k: 'c) Besondere Eigenschaft', opts: VT_OPTS, a: j, why: VT_WHY.map((w, x) => (x === j ? undefined : `${w} ${z.name}: ${code(z)}.`)) },
  ];
};

/** Bericht über die Lamellenkupplung, in der richtigen Reihenfolge (4.7.12). */
const BERICHT = [
  'Eine Lamellenkupplung hat zwei Hälften, auf jedem Wellenende eine.',
  'Das Moment geht von Hälfte zu Hälfte über dünne Scheiben, die Lamellen.',
  'Von diesen Scheiben gibt es zwei Sorten: Aussen- und Innenlamellen.',
  'Die erste Sorte wird vom Gehäuse mitgenommen.',
  'Die zweite Sorte sitzt in den Nuten der Nabe auf der getriebenen Welle.',
  'Beim Einschalten werden alle Lamellen zusammengepresst.',
  'Durch diesen Druck entsteht Reibung. Sie gibt das Moment von aussen nach innen weiter.',
  'Die Anpresskraft erzeugt man mechanisch, hydraulisch, pneumatisch oder elektrisch.',
];

const VERS: Record<Versatz, { name: string; text: string }> = {
  axial: { name: 'längs (axial)', text: 'Die Wellenenden sind auseinander gerückt, die Achsen fluchten noch.' },
  radial: { name: 'quer (radial)', text: 'Die Achsen liegen parallel nebeneinander.' },
  winklig: { name: 'winklig', text: 'Die Achsen schneiden sich unter einem kleinen Winkel.' },
  fluchtend: { name: 'kein Versatz', text: 'Beide Achsen liegen auf einer Geraden.' },
};

const SCHALT: Record<Exclude<Schalt, 'keine'>, { fkt: string; merk: string; bsp: string }> = {
  mechanisch: { fkt: 'Eine Schiebemuffe kippt Winkelhebel an die Lamellen.', merk: 'feinfühlig, aber ungenau und nicht fernbedienbar', bsp: 'Bootsgetriebe' },
  hydraulisch: { fkt: 'Drucköl schiebt einen Ringkolben gegen die Lamellen.', merk: 'klein und robust, überträgt grosse Drehmomente', bsp: 'Bagger' },
  elektrisch: { fkt: 'Eine Magnetspule zieht die Ankerscheibe an sich.', merk: 'sehr genau und einfach fernbedienbar', bsp: 'programmgesteuerte Förderanlage' },
};
const SA = ['mechanisch', 'hydraulisch', 'elektrisch'] as const;

const LISTE: Task[] = [
  // ---------- Grundlagen ----------
  task({
    id: 'ku1', karte: 'grund', stufe: 1, familie: 'begruenden', title: 'Wozu eine Kupplung?', src: 'nach Machine World, 4.7 Grundlagen',
    gen: () => ({ o: ord(4, 4) }),
    draw: () => B.kupplungsbild('flansch'),
    text: () => 'Zwischen Motor und Pumpe sitzt eine Kupplung. Links ist die treibende Welle, rechts die getriebene.',
    asks: (p) => [
      W('a) Hauptaufgabe', p.o[0], 'Drehmoment von Welle zu Welle übertragen', [
        ['Drehzahl der getriebenen Welle erhöhen', 'Die Drehzahl ändert ein Getriebe. Eine Kupplung hat i = 1.'],
        ['Drehmoment der Motorwelle vergrössern', 'Auch das macht ein Getriebe. Die Kupplung gibt das Moment nur weiter.'],
        ['Gewicht der beiden Wellen abstützen', 'Wellen werden von Lagern getragen, nicht von der Kupplung.'],
      ]),
      W('b) Welche Aufgabe kann dazukommen?', p.o[1], 'kleine Lagefehler der Wellen ausgleichen', [
        ['Übersetzung zwischen den Wellen ändern', 'Das kann nur ein Getriebe.'],
        ['Leistung des Motors vergrössern', 'Keine Kupplung gibt Leistung dazu.'],
        ['Achsabstand der Wellen überbrücken', 'Dafür braucht es Riemen, Kette oder Zahnräder.'],
      ]),
    ],
    tipps: () => ['Eine Kupplung verbindet zwei Wellenenden.', 'Getriebe ändern M und n. Eine Kupplung lässt beides gleich.', 'Zusätzliche Aufgaben: ausgleichen, dämpfen, schalten, vor Überlast schützen.'],
    loesung: () => ['a) Die Kupplung überträgt das Drehmoment von einer Welle auf die andere.', 'b) Zusätzlich kann sie ausgleichen, dämpfen, schalten und bei Überlast trennen.', 'M und n sind auf beiden Seiten gleich, solange nichts rutscht.'],
  }),
  task({
    id: 'ku2', karte: 'grund', stufe: 1, familie: 'bild', title: 'Einteilung der Kupplungen', src: 'nach Machine World, 4.7 Einteilung',
    gen: () => ({ x: pick(['starr', 'drehstarr', 'elastisch', 'fremdbetätigt', 'drehmomentbetätigt', 'drehzahlbetätigt', 'richtungsbetätigt']), o: ord(3) }),
    draw: (p) => B.baum(p.x),
    text: () => 'Die Namen einer Reihe sind verdeckt. Wie heisst die Gruppe im gelben Feld (?)?',
    asks: (p) => {
      const T: Record<string, string> = {
        starr: 'Starr: zwei fest verschraubte Hälften.', drehstarr: 'Drehstarr: verlagerbar, aber in Drehrichtung fest (Zähne, Gelenke).', elastisch: 'Elastisch: mit Gummi oder Federn.',
        fremdbetätigt: 'Fremdbetätigt: Jemand schaltet von aussen (Pedal, Öl, Strom).', drehmomentbetätigt: 'Drehmomentbetätigt: Sie trennt bei zu grossem Moment.',
        drehzahlbetätigt: 'Drehzahlbetätigt: Sie kuppelt, wenn die Welle schnell genug dreht.', richtungsbetätigt: 'Richtungsbetätigt: Sie wirkt nur in einer Drehrichtung.',
      };
      const g = ['starr', 'drehstarr', 'elastisch'].includes(p.x) ? ['starr', 'drehstarr', 'elastisch'] : ['fremdbetätigt', 'drehmomentbetätigt', 'drehzahlbetätigt', 'richtungsbetätigt'];
      return [W('Gruppe', p.o[0], p.x, g.filter((y) => y !== p.x).slice(0, 2).map((y) => [y, T[y]] as [string, string]))];
    },
    tipps: () => ['Nicht schaltbar: immer verbunden. Schaltbar: kann trennen.', 'Lies das Beispiel unter dem Fragezeichen.', 'Bei schaltbaren Kupplungen: Was löst das Schalten aus?'],
    loesung: (p) => [`Gesucht ist <b>${p.x}</b>.`, 'Nicht schaltbar: starr, drehstarr, elastisch.', 'Schaltbar: von aussen, durch das Drehmoment, durch die Drehzahl oder durch die Drehrichtung.'],
    loesungsbild: () => B.baum(),
  }),
  task({
    id: 'ku3', karte: 'grund', stufe: 2, familie: 'bild', title: 'Lagefehler der Wellen', src: 'Kreativ · Bild deuten',
    gen: () => ({ a: pick(['axial', 'radial', 'winklig'] as Versatz[]), o: ord(4, 3) }),
    draw: (p) => B.versatz(p.a),
    text: () => 'Zwei Wellenenden sollen verbunden werden. Sie liegen nicht ganz richtig zueinander.',
    asks: (p) => [
      W('a) Lagefehler', p.o[0], VERS[p.a].name, (Object.keys(VERS) as Versatz[]).filter((x) => x !== p.a).map((x) => [VERS[x].name, VERS[x].text] as [string, string])),
      W('b) Ungeeignet ist', p.o[1], 'die Schalenkupplung', [['die Gummiwulstkupplung', 'Gummi gibt nach und gleicht kleine Lagefehler aus.'], ['die Bogenzahnkupplung', 'Sie ist drehstarr, lässt aber kleine Verlagerungen zu.']]),
    ],
    tipps: () => ['Vergleiche die zwei Strichpunktlinien.', 'Längs der Achse = axial. Quer dazu = radial. Schräg = winklig.', 'Starre Kupplungen brauchen genau fluchtende Wellen.'],
    loesung: (p) => [`a) ${VERS[p.a].text} Das ist ${VERS[p.a].name}.`, p.a === 'axial' ? 'b) Die Schalenkupplung ist starr. Ändert sich der Abstand, zum Beispiel durch Wärme, kann sie nicht nachgeben. Das belastet die Lager.' : 'b) Die Schalenkupplung ist starr. Sie würde die Wellen verbiegen und die Lager überlasten.'],
  }),

  // ---------- nicht schaltbar ----------
  task({
    id: 'ku4', karte: 'nicht', stufe: 2, familie: 'bild', title: 'Eigenschaften zuordnen', src: MW + '4.7.1 (Lösung aus dem Unterricht)',
    gen: () => ({ i: pick(ACHT.map((_, j) => j)), o: ord(3) }),
    draw: (p) => B.kupplungsbild(ACHT[p.i].a),
    text: (p) => `Das Bild zeigt diese Kupplung: ${ACHT[p.i].name}. Ordne ihr die Eigenschaften zu.`,
    asks: (p) => fragen471(ACHT[p.i], p.o[0]),
    tipps: () => ['Formschlüssig: Teile greifen ineinander. Kraftschlüssig: Teile werden aufeinander gepresst.', 'Gibt etwas in Drehrichtung nach (Gummi, Feder, Balg)? Dann elastisch und V.', 'Ganz aus Metall? Dann T. Metallfeder- und Metallbalgkupplung haben V und T.'],
    loesung: (p) => { const z = ACHT[p.i]; return [`${z.name}: ${code(z)}.`, z.grund]; },
  }),
  task({
    id: 'ku5', karte: 'nicht', stufe: 1, familie: 'begruenden', title: 'Einsatz elastischer Kupplungen', src: MW + '4.7.10',
    gen: () => ({ o: ord(4) }),
    draw: () => B.kupplungsbild('wulst'),
    text: () => 'Wo baut man eine elastische Kupplung ein?',
    asks: (p) => [W('Einsatz', p.o[0], 'zwischen Motor und Kolbenpumpe, wegen der Stösse', [
      ['zwischen Getriebe und Messgerät, wegen der Genauigkeit', 'Gummi verdreht sich spürbar. Für genaue Winkel nimmt man eine spielfreie Kupplung ganz aus Metall, z. B. eine Metallbalgkupplung.'],
      ['zwischen Ofen und Gebläse, wegen der grossen Hitze', 'Gummi wird bei Hitze hart und spröde.'],
      ['zwischen Motor und Schaltgetriebe, wegen der Gangwechsel', 'Zum Schalten braucht es eine schaltbare Kupplung.'],
    ])],
    tipps: () => ['Was kann Gummi gut? Was verträgt er schlecht?', 'Elastisch heisst: nachgeben und dämpfen.', 'Eine Kolbenpumpe läuft stossweise.'],
    loesung: () => ['Elastische Kupplungen dämpfen Stösse und Drehschwingungen und gleichen kleine Lagefehler aus.', 'Typisch: Elektromotor mit Pumpe, Verdichter, Förderband, Verbrennungsmotor mit Generator.'],
  }),
  task({
    id: 'ku6', karte: 'nicht', stufe: 2, familie: 'waswaere', title: 'Schlecht ausgerichtet', src: MW + '4.7.11',
    gen: () => ({ a: pick(['radial', 'winklig'] as Versatz[]), o: ord(4, 3) }),
    draw: (p) => B.versatz(p.a),
    text: () => 'Eine elastische Kupplung verbindet zwei Wellen, die nicht genau ausgerichtet sind. Die Maschine läuft dauernd.',
    asks: (p) => [
      W('a) Folge für die Kupplung', p.o[0], 'Der Gummi wird warm und verschleisst früh', [
        ['Der Gummi gleicht alles aus und hält gleich lang', 'Er gleicht aus, aber er wird bei jeder Umdrehung neu verformt. Das kostet Lebensdauer.'],
        ['Die Kupplung trennt und schaltet den Antrieb ab', 'Eine elastische Kupplung ist nicht schaltbar.'],
        ['Die getriebene Welle dreht deutlich langsamer', 'Die Drehzahl bleibt gleich. Es rutscht nichts.'],
      ]),
      W('b) Folge für die Lager', p.o[1], 'zusätzliche Kräfte belasten sie', [['sie werden spürbar entlastet', 'Der verformte Gummi drückt zurück auf die Wellen.'], ['es ändert sich gar nichts', 'Der verformte Gummi drückt auf die Wellen, und die Wellen drücken auf die Lager.']]),
    ],
    tipps: () => ['Der Gummi wird bei jeder Umdrehung einmal gewalkt.', 'Walken erzeugt Wärme durch innere Reibung.', 'Eine verformte Feder drückt zurück.'],
    loesung: () => ['a) Der Gummi wird dauernd gewalkt. Er wird warm, altert und reisst früher.', 'b) Die Rückstellkräfte belasten Wellen und Lager. Es gibt Vibrationen und Lärm.', 'Darum auch elastische Kupplungen so genau wie möglich ausrichten.'],
  }),
  task({
    id: 'ku7', karte: 'nicht', stufe: 3, familie: 'begruenden', title: 'Kupplung bei Winkelfehler vorschlagen', src: MW + '4.7.15',
    gen: () => ({ o: ord(4, 3) }),
    draw: () => B.versatz('winklig'),
    text: () => 'Zwei Wellenenden stehen sich genau gegenüber, sind aber leicht winklig zueinander. Die Kupplung muss nicht schalten.',
    asks: (p) => [
      W('a) Vorschlag', p.o[0], 'Bogenzahnkupplung', [
        ['Flanschkupplung', 'Sie ist starr. Der Winkelfehler würde Wellen und Lager verbiegen.'],
        ['Schalenkupplung', 'Sie ist starr und verlangt genau fluchtende Wellen.'],
        ['Lamellenkupplung', 'Sie ist schaltbar. Das braucht es hier nicht, und sie gleicht den Winkel nicht aus.'],
      ]),
      W('b) Ebenfalls möglich', p.o[1], 'eine Gummiwulstkupplung', [['eine Kegelkupplung', 'Sie ist schaltbar, und die Kegel müssen genau fluchten.'], ['eine verstiftete Muffe', 'Eine Muffe ist starr wie die Schalenkupplung.']]),
    ],
    tipps: () => ['Gesucht: nicht schaltbar und winkelbeweglich.', 'Starre Kupplungen fallen weg.', 'Drehstarr mit balligen Zähnen oder elastisch mit Gummi.'],
    loesung: () => ['a) Bogenzahnkupplung: Die balligen Zähne kippen leicht in der Hülse.', 'b) Elastische Kupplung: Der Gummi verformt sich. Sie dämpft zusätzlich.', 'Bei grossen Winkeln: Kreuzgelenke an einer Gelenkwelle.'],
    loesungsbild: () => B.kupplungsbild('bogenzahn'),
  }),
  task({
    id: 'ku8', karte: 'nicht', stufe: 2, familie: 'bild', title: 'Kupplung am Bild benennen', src: MW + '4.7.14',
    gen: () => ({ a: pick(REIHEN.flat()), o: ord(4) }),
    draw: (p) => B.kupplungsbild(p.a),
    text: () => 'Wie heisst diese Kupplung? Blau ist die treibende, grün die getriebene Hälfte.',
    asks: (p) => {
      const n = NACHBAR[p.a]!, rest = (['kreuzgelenk', 'bogenzahn', 'klauen'] as Art[]).find((x) => !n.includes(x))!;
      return [W('Name', p.o[0], NAME[p.a][0], [...n, rest].map((x) => [NAME[x][0], `${NAME[x][0]}: ${NAME[x][1]}.`] as [string, string]))];
    },
    tipps: () => ['Was liegt zwischen den zwei Hälften: Schrauben, Gummi, Kette, Reibbelag?', 'Braun = Reibbelag, dunkelgrau = Gummi, gelb = Zwischenteil.', 'Der Name sagt oft genau, was man sieht.'],
    loesung: (p) => [`Das ist die <b>${NAME[p.a][0]}</b>.`, `Merkmal: ${NAME[p.a][1]}.`],
  }),

  // ---------- schaltbar ----------
  task({
    id: 'ku9', karte: 'schalt', stufe: 2, familie: 'begruenden', title: 'Formschlüssige Schaltkupplung', src: MW + '4.7.2',
    gen: () => ({ zu: Math.random() < 0.5, o: ord(4, 4, 4) }),
    draw: (p) => B.klauen(p.zu),
    text: () => 'Das Bild zeigt eine Klauenkupplung. Die grüne Hälfte lässt sich auf der Welle verschieben.',
    asks: (p) => [
      { kind: 'choice', k: 'a) Zustand im Bild', opts: ['eingekuppelt', 'ausgekuppelt'], a: p.zu ? 0 : 1, why: p.zu ? [undefined, 'Die Klauen greifen ineinander. Die Kupplung überträgt.'] : ['Zwischen den Klauen ist Luft. Es wird nichts übertragen.', undefined] },
      W('b) Schalten darf man', p.o[0], 'im Stillstand oder bei gleicher Drehzahl', [
        ['bei voller Drehzahl und unter voller Last', 'Die Klauen schlagen aufeinander und brechen aus.'],
        ['nur bei grossem Drehzahlunterschied der Wellen', 'Dann treffen die Klauen die Lücken nicht.'],
        ['jederzeit, weil die Reibung den Stoss dämpft', 'Hier gibt es keine Reibflächen. Es ist eine formschlüssige Kupplung.'],
      ]),
      W('c) Vorteil', p.o[1], 'überträgt ohne Schlupf grosse Momente', [
        ['rutscht bei Überlast von selbst durch', 'Formschluss rutscht nicht. Bei Überlast bricht etwas.'],
        ['schaltet weich und ohne jeden Stoss', 'Weich schalten Reibungskupplungen.'],
        ['gleicht grosse Winkelfehler gut aus', 'Das können Gelenke, nicht die Klauenkupplung.'],
      ]),
      W('d) Typischer Einsatz', p.o[2], 'Gänge im Zahnradgetriebe schalten', [
        ['ein Auto aus dem Stand anfahren', 'Der Motor dreht, die Räder stehen noch. Das geht nur mit einer Reibungskupplung.'],
        ['eine Presse vor Überlast schützen', 'Formschluss rutscht nicht. Dafür gibt es Sicherheitskupplungen.'],
        ['schief stehende Wellen verbinden', 'Die Hälften müssen fluchten. Schräge gleicht zum Beispiel eine Bogenzahnkupplung aus.'],
      ]),
    ],
    tipps: () => ['Formschluss: Teile greifen ineinander.', 'Damit die Klauen die Lücken finden, müssen beide Hälften gleich schnell drehen.', 'Beim Einsatz: Können beide Hälften vor dem Schalten gleich schnell drehen?'],
    loesung: (p) => [`a) ${p.zu ? 'Eingekuppelt: Die Klauen greifen ineinander.' : 'Ausgekuppelt: Zwischen den Klauen ist Luft.'}`, 'b) Eine Hälfte wird axial verschoben. Das geht nur im Stillstand oder bei Gleichlauf.', 'c) Formschluss überträgt grosse Momente ohne Schlupf.', 'd) Einsatz: Schaltmuffen in Werkzeugmaschinen- und Fahrzeuggetrieben.'],
  }),
  task({
    id: 'ku10', karte: 'schalt', stufe: 2, familie: 'bild', title: 'Teile der Einscheibenkupplung', src: MW + '4.7.3 (Namen wie im Unterricht)',
    gen: () => ({ a: ord(8)[0].slice(0, 3), o: ord(4, 4, 4) }),
    draw: () => B.einscheiben({ nummern: true }),
    text: () => 'Schnitt durch die Kupplung eines Autos. Links ist der Motor, rechts das Getriebe.',
    asks: (p) => p.a.map((t, i) => {
      const falsch = [1, 2, 3].map((d) => (t + d) % 8);
      return W(`${'abc'[i]}) Teil ${t + 1}`, p.o[i], B.EINSCHEIBEN_TEILE[t], falsch.map((x) => [B.EINSCHEIBEN_TEILE[x], `Das ist Teil ${x + 1}.`] as [string, string]));
    }),
    tipps: () => ['Links ist der Antrieb (Motor), rechts der Abtrieb (Getriebe).', 'Braun = Reibbelag. Er sitzt auf der Kupplungsscheibe.', 'Reihenfolge von links: Kurbelwelle, Schwungrad, Kupplungsscheibe mit Kupplungsbelägen, Kupplungsdruckplatte, Membranfeder.'],
    loesung: () => [B.EINSCHEIBEN_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ') + '.', 'Kraftfluss: Kurbelwelle, Schwungrad und Kupplungsdruckplatte, Kupplungsbeläge, Kupplungsscheibe, Getriebeantriebswelle.'],
  }),
  task({
    id: 'ku11', karte: 'schalt', stufe: 2, familie: 'waswaere', title: 'Kupplungspedal treten', src: 'Kreativ · Was passiert',
    gen: () => ({ offen: Math.random() < 0.5, o: ord(4, 3) }),
    draw: (p) => B.einscheiben({ offen: p.offen }),
    text: (p) => `Das Bild zeigt die Einscheibenkupplung mit ${p.offen ? 'getretenem' : 'losgelassenem'} Pedal.`,
    asks: (p) => [
      W('a) Was macht die Membranfeder?', p.o[0], p.offen ? 'Sie ist gekippt und zieht die Druckplatte weg' : 'Sie presst die Druckplatte gegen die Scheibe', [
        [p.offen ? 'Sie presst die Druckplatte gegen die Scheibe' : 'Sie ist gekippt und zieht die Druckplatte weg', p.offen ? 'Das gilt ohne Pedalkraft. Im Bild ist links und rechts der Scheibe Luft.' : 'Das gilt bei getretenem Pedal.'],
        ['Sie dreht die Kupplungsscheibe auf der Welle', 'Die Feder wirkt nur in Längsrichtung.'],
        ['Sie dämpft die Stösse der Getriebewelle', 'Dafür gibt es eigene Torsionsfedern in der Scheibe.'],
      ]),
      W('b) Das Motormoment', p.o[1], p.offen ? 'erreicht das Getriebe nicht' : 'geht vollständig ins Getriebe', [
        [p.offen ? 'geht vollständig ins Getriebe' : 'erreicht das Getriebe nicht', p.offen ? 'Ohne Anpresskraft gibt es keine Reibung.' : 'Die Scheibe ist eingeklemmt und wird mitgenommen.'],
        ['wird im Getriebe verdoppelt', 'Die Kupplung vergrössert kein Moment.'],
      ]),
    ],
    tipps: () => ['Schau auf die Spalte links und rechts der Reibbeläge.', 'Ohne Pedal ist die Kupplung geschlossen. Die Feder macht die Anpresskraft.', 'Das Pedal drückt über Hebel und Lager auf die Mitte der Membranfeder.'],
    loesung: (p) => [p.offen ? 'Pedal getreten: Die Membranfeder kippt, die Druckplatte hebt ab, die Scheibe ist frei.' : 'Pedal losgelassen: Die Membranfeder presst die Druckplatte an, die Scheibe dreht mit.', 'Ohne Anpresskraft gibt es keine Reibung, also kein Moment.'],
    loesungsbild: (p) => B.einscheiben({ offen: !p.offen }),
  }),
  task({
    id: 'ku12', karte: 'schalt', stufe: 2, familie: 'kette', title: 'Kraftfluss in der Lamellenkupplung', src: MW + '4.7.4 und 4.7.12',
    gen: () => ({ o: ord(4, 4, 4, 4) }),
    draw: () => B.lamellen({ text: true }),
    text: () => 'Ordne den Weg des Drehmoments von links nach rechts: Antriebswelle, dann (1), dann (2), dann Reibung, dann (3), dann die Nabe mit der getriebenen Welle.',
    asks: (p) => {
      const T: [string, string][] = [['Gehäuse', 'Das Gehäuse sitzt fest auf der treibenden Welle.'], ['Aussenlamellen', 'Die Aussenlamellen (blau) greifen aussen in die Nuten des Gehäuses.'], ['Innenlamellen', 'Die Innenlamellen (grün) greifen innen in die Nuten der Nabe.'], ['Druckplatte', 'Sie presst nur. Über sie läuft nicht der Kraftfluss.']];
      return [
        ...[0, 1, 2].map((i) => W(`Stelle (${i + 1})`, p.o[i], T[i][0], T.filter((_, j) => j !== i))),
        W('Typischer Einsatz', p.o[3], 'im Motorrad, zum Schalten der Gänge', [
          ['im Velo, zum Rollen ohne Treten', 'Dafür braucht es einen Freilauf.'],
          ['am Ofen, zum Ausgleich der Wärmedehnung', 'Dafür nimmt man eine drehstarre Kupplung, die längsbeweglich ist.'],
          ['am Messgerät, zum Ausgleich von Winkelfehlern', 'Dafür nimmt man zum Beispiel eine Metallbalgkupplung. Lamellen brauchen fluchtende Wellen.'],
        ]),
      ];
    },
    tipps: () => ['Blau gehört zur treibenden Seite, grün zur getriebenen.', 'Aussenlamellen greifen aussen ein, Innenlamellen innen.', 'Das Moment springt durch Reibung von Blau nach Grün.', 'Beim Einsatz: Reibung lässt sich im Betrieb ein- und ausschalten.'],
    loesung: () => ['(1) Gehäuse, (2) Aussenlamellen, dann Reibung, (3) Innenlamellen, dann Nabe und getriebene Welle.', 'So klingt ein kurzer Bericht: Die Kupplung hat zwei Hälften. Lamellen übertragen das Moment. Das Gehäuse nimmt die Aussenlamellen mit, die Nabe die Innenlamellen. Beim Einschalten werden sie zusammengepresst, und die Reibung überträgt das Moment.', 'Die Anpresskraft kommt mechanisch, hydraulisch, pneumatisch oder elektrisch.', 'Einsatz: Motorrad, Automatikgetriebe, Werkzeugmaschine.'],
  }),
  task({
    id: 'ku13', karte: 'schalt', stufe: 2, familie: 'bild', title: 'So wird die Lamellenkupplung geschaltet', src: MW + '4.7.9',
    gen: () => ({ a: pick(SA), o: ord(3, 3) }),
    draw: (p) => B.lamellen({ schalt: p.a }),
    text: () => 'Wie wird diese Lamellenkupplung geschaltet? Schau, was die Lamellen zusammenpresst.',
    asks: (p) => [
      W('a) Funktionsweise', p.o[0], SCHALT[p.a].fkt, SA.filter((x) => x !== p.a).map((x) => [SCHALT[x].fkt, `Das wäre ${x} geschaltet.`] as [string, string])),
      W('b) Merkmal', p.o[1], SCHALT[p.a].merk, SA.filter((x) => x !== p.a).map((x) => [SCHALT[x].merk, `Das gilt für ${x} geschaltete Kupplungen.`] as [string, string])),
    ],
    tipps: () => ['Orange Fläche mit Zuleitung = Drucköl. Kupferfarben = Spule. Gelbe Hebel = Winkelhebel.', 'Frage dich: Woher kommt die Kraft?', 'Strom lässt sich am genauesten steuern, Handhebel am wenigsten.'],
    loesung: (p) => [`Die Kupplung wird <b>${p.a}</b> geschaltet. ${SCHALT[p.a].fkt}`, `Merkmal: ${SCHALT[p.a].merk}. Beispiel: ${SCHALT[p.a].bsp}.`],
  }),
  task({
    id: 'ku14', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Drehmoment der Lamellenkupplung', src: 'nach Machine World, Aufgaben 4.7.4 und 4.7.13',
    gen: () => ({ n: pick([2, 3, 4]), mu: pick([0.08, 0.1, 0.12]), FN: pick([1500, 2000, 2500, 3000]), d: pick([80, 100, 120]) }),
    draw: (p) => B.lamellen({ n: p.n }),
    text: (p) => `Eine Lamellenkupplung in Öl hat ${p.n} Innenlamellen (grün). Jede reibt auf beiden Seiten. ${f('F_N = ' + p.FN + ' N')}, µ = ${fmt(p.mu)}, mittlerer Reibdurchmesser ${l('d_m = ' + p.d + ' mm')}. a) Wie viele Reibflächen z gibt es? b) Welches Drehmoment überträgt die Kupplung höchstens?`,
    asks: (p) => [{ k: 'a) z', unit: '', v: 2 * p.n, d: 0 }, { k: 'b) M', unit: 'N·m', v: (p.mu * p.FN * p.d * 2 * p.n) / 2000 }],
    fehler: (p) => [
      { ask: 0, v: p.n, msg: 'Jede Innenlamelle reibt vorne und hinten. Also zwei Reibflächen pro Innenlamelle.' },
      { ask: 1, v: (p.mu * p.FN * p.d * p.n) / 2000, msg: 'Du hast nur eine Seite pro Lamelle gezählt. z = 2 · Anzahl Innenlamellen.' },
      { ask: 1, v: (p.mu * p.FN * p.d * 2 * p.n) / 1000, msg: 'Du hast den Durchmesser eingesetzt. Der Hebelarm ist der Radius r_m = d_m : 2.' },
    ],
    tipps: () => ['Jede Reibfläche überträgt F_R = µ · F_N.', 'Die gleiche Kraft F_N presst alle Flächen. Darum zählt jede Fläche voll.', 'M = µ · F_N · r_m · z, mit r_m = d_m : 2 in Metern.'],
    loesung: (p) => [`a) ${eq('z = 2 · ' + p.n + ' = ' + 2 * p.n)}`, `b) ${eq(m('M') + ' = µ · ' + f('F_N') + ' · ' + l('r_m') + ' · z')}`, eq(m('M') + ' = ' + fmt(p.mu) + ' · ' + p.FN + ' N · ' + fmt(p.d / 2000, 3) + ' m · ' + 2 * p.n + ' = ' + m(fmt((p.mu * p.FN * p.d * 2 * p.n) / 2000) + ' N·m')), 'Mehr Lamellen heisst mehr Moment bei gleichem Durchmesser.'],
  }),
  task({
    id: 'ku15', karte: 'schalt', stufe: 1, familie: 'begruenden', title: 'Reibkupplung stärker machen', src: MW + '4.7.13',
    gen: () => ({ o: ord(4, 3) }),
    draw: () => B.lamellen({ n: 2 }),
    text: () => 'Eine Reibkupplung rutscht unter Last. Sie soll mehr übertragen.',
    asks: (p) => [
      W('a) Das hilft', p.o[0], 'Anpresskraft erhöhen oder mehr Lamellen einbauen', [
        ['Anpresskraft senken und die Beläge gut einölen', 'Beides macht die Reibkraft kleiner.'],
        ['Reibflächen verbreitern bei gleicher Anpresskraft', 'Die Reibkraft hängt nicht von der Flächengrösse ab. Breitere Beläge leben nur länger.'],
        ['Drehzahl der treibenden Welle weiter erhöhen', 'Das übertragbare Moment hängt nicht von der Drehzahl ab.'],
      ]),
      W('b) Das hilft auch', p.o[1], 'ein grösserer Reibdurchmesser', [['eine dickere Antriebswelle', 'Die Welle hält dann mehr aus, aber die Beläge rutschen weiter.'], ['eine leichtere Druckplatte', 'Das Gewicht der Platte macht die Reibung nicht grösser.']]),
    ],
    tipps: () => ['M = µ · F_N · r_m · z.', 'Jede Grösse auf der rechten Seite hilft, wenn sie grösser wird.', 'Die Fläche steht nicht in der Formel.'],
    loesung: () => [`${eq(m('M') + ' = µ · ' + f('F_N') + ' · ' + l('r_m') + ' · z')}`, 'Vergrössern kann man: Anpresskraft F_N, Reibzahl µ (anderer Belag, trocken statt Öl), mittleren Radius r_m und die Anzahl Reibflächen z.'],
  }),

  // ---------- selbst schaltend ----------
  task({
    id: 'ku16', karte: 'selbst', stufe: 2, familie: 'begruenden', title: 'Schutz vor Überlast', src: MW + '4.7.5',
    gen: () => ({ a: pick(['rutsch', 'brechbolzen'] as Art[]), o: ord(4, 3, 3) }),
    draw: (p) => (p.a === 'rutsch' ? B.rutsch(true) : B.kupplungsbild('brechbolzen')),
    text: (p) => `Das Bild zeigt eine ${NAME[p.a][0]}. Die Maschine blockiert plötzlich.`,
    asks: (p) => {
      const r = p.a === 'rutsch';
      return [
        W('a) Was geschieht?', p.o[0], r ? 'Die Beläge rutschen durch, nichts bricht' : 'Der Bolzen schert an der Kerbe ab', [
          [r ? 'Der Bolzen schert an der Kerbe ab' : 'Die Beläge rutschen durch, nichts bricht', r ? 'Das macht die Brechbolzenkupplung. Hier gibt es keinen Brechbolzen.' : 'Reibbeläge hat die Rutschkupplung. Hier verbindet ein Bolzen.'],
          ['Die Kupplung überträgt weiter das volle Motormoment', 'Dann würde ein teures Teil brechen. Genau das soll sie verhindern.'],
          ['Eine Feder drückt die zwei Hälften sofort auseinander', 'Die Hälften bleiben an ihrem Platz.'],
        ]),
        W('b) Danach', p.o[1], r ? 'läuft sie ohne Reparatur wieder' : 'braucht es einen neuen Bolzen', [
          [r ? 'braucht es einen neuen Bolzen' : 'läuft sie ohne Reparatur wieder', r ? 'Es ist nichts gebrochen. Nur die Beläge nutzen sich etwas ab.' : 'Der Bolzen ist gebrochen. Er ist die Sollbruchstelle.'],
          ['muss man beide Wellen ersetzen', 'Die Kupplung hat die Wellen ja geschützt.'],
        ]),
        W('c) Typischer Einsatz', p.o[2], r ? 'Förderband, das ab und zu klemmt' : 'Schneefräse, die einen Stein trifft', [
          ['Auto, das weich anfahren soll', 'Dafür nimmt man eine Schaltkupplung, zum Beispiel eine Einscheibenkupplung.'],
          ['Velo, das ohne Treten rollen soll', 'Dafür nimmt man einen Freilauf.'],
        ]),
      ];
    },
    tipps: () => ['Sicherheitskupplungen reagieren auf das Drehmoment.', 'Rutschkupplung: Reibung begrenzt das Moment. Brechbolzen: Festigkeit begrenzt das Moment.', 'Bei der Rutschkupplung stellt eine Mutter die Federvorspannung ein.'],
    loesung: (p) => p.a === 'rutsch'
      ? ['Ist das Moment grösser als M = µ · F_N · r_m · z, rutschen die Beläge durch.', 'c) Einsatz: Förderbänder, Verpackungsmaschinen, Landmaschinen.', 'Mit der Mutter stellt man die Federvorspannung ein, also die Anpresskraft F_N und das Grenzmoment.', 'Warnung: Dauernd rutschen macht die Beläge heiss.']
      : ['Der Bolzen hat eine Kerbe. Dort ist der Querschnitt klein. Er bricht, bevor etwas Teures bricht.', 'c) Einsatz: Schneefräse, Mähwerk, Walzwerk.', 'Danach: Ursache suchen, gleichen Bolzen einsetzen. Nie einen stärkeren Bolzen nehmen.'],
    loesungsbild: (p) => (p.a === 'rutsch' ? B.rutsch(true) : B.gebrochen()),
  }),
  task({
    id: 'ku17', karte: 'rechnen', stufe: 3, familie: 'rechnen', title: 'Brechbolzen auslegen', src: 'Kreativ · Rechnen',
    gen: () => ({ d: pick([5, 6, 8]), r: pick([40, 50, 60, 85]), tau: pick([300, 360, 400]) }),
    draw: () => B.kupplungsbild('brechbolzen'),
    text: (p) => `Eine Kupplung hat <b>einen</b> Brechbolzen. An der Kerbe ist er ${l('d = ' + p.d + ' mm')} dick, die Scherfestigkeit ist τ_aB = ${p.tau} N/mm². Er sitzt auf dem Radius ${l('r = ' + p.r + ' mm')}. a) Bei welcher Kraft schert er ab? b) Bei welchem Drehmoment trennt die Kupplung?`,
    asks: (p) => { const F = (p.tau * PI * p.d * p.d) / 4; return [{ k: 'a) F', unit: 'N', v: F }, { k: 'b) M', unit: 'N·m', v: (F * p.r) / 1000 }]; },
    fehler: (p) => { const F = (p.tau * PI * p.d * p.d) / 4; return [{ ask: 0, v: 4 * F, msg: 'Du hast π · d² gerechnet. Die Kreisfläche ist π · d² : 4.' }, { ask: 1, v: F * p.r, msg: 'Das sind N·mm. Teile durch 1000 für N·m.' }, { ask: 1, v: (2 * F * p.r) / 1000, msg: 'Es gibt nur einen Bolzen. Der Hebelarm ist r, nicht der Durchmesser.' }]; },
    tipps: () => ['Der Bolzen wird auf Abscherung beansprucht, in einer Ebene.', 'F = τ_aB · S mit S = π · d² : 4.', 'M = F · r. r in Metern einsetzen.'],
    loesung: (p) => { const S = (PI * p.d * p.d) / 4, F = p.tau * S; return [`a) ${eq(f('F') + ' = τ_aB · S = τ_aB · π · ' + l('d') + '² : 4')}`, eq('S = π · (' + p.d + ' mm)² : 4 = ' + fmt(S, 2) + ' mm²'), eq(f('F') + ' = ' + p.tau + ' N/mm² · π · (' + p.d + ' mm)² : 4 = ' + f(fmt(F) + ' N')), `b) ${eq(m('M') + ' = ' + f('F') + ' · ' + l('r') + ' = ' + fmt(F) + ' N · ' + fmt(p.r / 1000, 3) + ' m = ' + m(fmt((F * p.r) / 1000) + ' N·m'))}`, 'Dickerer Bolzen: Das Grenzmoment steigt mit d². Darum nie einfach einen dickeren einsetzen.']; },
    loesungsbild: () => B.gebrochen(),
  }),
  task({
    id: 'ku18', karte: 'selbst', stufe: 1, familie: 'bild', title: 'Fliehkraftkupplung', src: MW + '4.7.6',
    gen: () => ({ an: Math.random() < 0.5, o: ord(4, 3, 3) }),
    draw: (p) => B.flieh(p.an, true),
    text: () => 'Kupplung einer Motorsäge von vorne. Die Nabe sitzt auf der Motorwelle, die Glocke treibt die Kette.',
    asks: (p) => [
      W('a) Zustand im Bild', p.o[0], p.an ? 'Motor dreht schnell, die Glocke dreht mit' : 'Motor im Leerlauf, die Glocke steht', [
        [p.an ? 'Motor im Leerlauf, die Glocke steht' : 'Motor dreht schnell, die Glocke dreht mit', p.an ? 'Im Leerlauf ziehen die Federn die Gewichte nach innen. Hier liegen sie an der Glocke an.' : 'Dann lägen die Beläge an der Glocke an. Im Bild ist dort ein Spalt.'],
        ['Motor dreht schnell, die Glocke steht still', 'Bei hoher Drehzahl liegen die Beläge an und nehmen die Glocke mit.'],
        ['Motor steht, die Glocke treibt die Nabe an', 'Ohne Drehung gibt es keine Fliehkraft.'],
      ]),
      W('b) Im Leerlauf trennt', p.o[1], 'die Kraft der Zugfedern', [['die Fliehkraft der Gewichte', 'Die Fliehkraft drückt die Gewichte nach aussen. Sie kuppelt ein.'], ['die Reibung in der Glocke', 'Die Reibung überträgt das Moment, sie trennt nicht.']]),
      W('c) Weiterer Einsatz', p.o[2], 'Mofa, das ohne Schalten anfährt', [
        ['Seilwinde, die im Stand die Last hält', 'Im Stand fehlt die Fliehkraft. Die Kupplung ist dann offen.'],
        ['Schneefräse, die Schutz vor Steinen braucht', 'Dafür nimmt man eine Sicherheitskupplung. Sie reagiert auf das Drehmoment.'],
      ]),
    ],
    tipps: () => ['Gibt es einen Spalt zwischen Belag und Glocke?', 'Fliehkraft wirkt nach aussen, Zugfedern ziehen nach innen.', 'Die Fliehkraft steigt mit dem Quadrat der Drehzahl.'],
    loesung: (p) => [`a) ${p.an ? 'Kein Spalt: Die Fliehkraft presst die Beläge an. Die Glocke dreht mit.' : 'Spalt: Die Zugfedern halten die Gewichte innen. Die Glocke steht.'}`, 'b) Die Zugfedern ziehen die Gewichte zurück, sobald die Drehzahl sinkt.', 'c) Einsatz: Mofa, Motorsäge, Rasentrimmer. Im Leerlauf läuft der Motor frei. Mit mehr Gas kuppelt er von selbst ein.'],
    loesungsbild: (p) => B.flieh(!p.an, true),
  }),
  task({
    id: 'ku19', karte: 'rechnen', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Ab welcher Drehzahl kuppelt sie ein?', src: 'Kreativ · Knobel',
    gen: () => ({ m: pick([60, 80, 100, 120]), r: pick([25, 30, 35, 40]), F: pick([120, 160, 200, 250]) }),
    draw: () => B.flieh(false, true),
    text: (p) => `Jedes Fliehgewicht hat die Masse ${fmt(p.m)} g. Sein Schwerpunkt liegt auf dem Radius ${l('r = ' + p.r + ' mm')}. Die Zugfedern halten es mit ${f('F = ' + p.F + ' N')} zurück. Ab welcher Drehzahl heben die Gewichte ab? (Fliehkraft ${f('F_z')} = m · r · ω²)`,
    asks: (p) => { const w = Math.sqrt(p.F / ((p.m / 1000) * (p.r / 1000))); return [{ k: 'a) ω', unit: '1/s', v: w }, { k: 'b) n', unit: '/min', v: (w * 60) / (2 * PI) }]; },
    fehler: (p) => { const w = Math.sqrt(p.F / ((p.m / 1000) * (p.r / 1000))); return [{ ask: 0, v: w * w, msg: 'Das ist ω². Zieh noch die Wurzel.' }, { ask: 1, v: w / (2 * PI), msg: 'Das sind Umdrehungen pro Sekunde. Mal 60 für /min.' }, { ask: 1, v: w * 60, msg: 'ω = 2 · π · n. Du musst noch durch 2 · π teilen.' }]; },
    tipps: () => ['Beim Abheben ist die Fliehkraft gleich gross wie die Federkraft.', 'F = m · r · ω², also ω = √(F : (m · r)). Masse in kg, Radius in m.', 'n = ω : (2 · π) in 1/s, dann mal 60.'],
    loesung: (p) => { const mk = p.m / 1000, rm = p.r / 1000, w = Math.sqrt(p.F / (mk * rm)); return [`Grenzfall: ${eq(f('F_z') + ' = ' + f('F') + ' = m · ' + l('r') + ' · ω²')}`, `a) ${eq('ω = √(' + f('F') + ' : (m · ' + l('r') + '))')}`, eq('ω = √(' + p.F + ' N : (' + fmt(mk, 3) + ' kg · ' + fmt(rm, 3) + ' m)) = ' + v(fmt(w) + ' 1/s')), `b) ${eq(v('n') + ' = ω : (2 · π) · 60 = ' + v(fmt((w * 60) / (2 * PI)) + ' /min'))}`, 'Stärkere Federn: Die Kupplung greift erst bei höherer Drehzahl.']; },
  }),
  task({
    id: 'ku20', karte: 'selbst', stufe: 2, familie: 'waswaere', title: 'Freilauf am Velo', src: MW + '4.7.7',
    gen: () => ({ zu: Math.random() < 0.5, o: ord(4, 3) }),
    draw: (p) => B.freilauf(p.zu, true),
    text: (p) => `Freilauf mit Klemmrollen. Der Aussenring gehört zum Ritzel, der Innenstern zum Hinterrad. ${p.zu ? 'Der Aussenring treibt im Uhrzeigersinn. Die Rollen sitzen im engen Teil der Taschen.' : 'Die Rollen liegen locker im weiten Teil der Taschen. Der Innenstern dreht schneller als der Aussenring.'}`,
    asks: (p) => [
      W('a) Wozu passt das am Velo?', p.o[0], p.zu ? 'Du trittst in die Pedale und beschleunigst' : 'Du rollst und hältst die Pedale still', [
        [p.zu ? 'Du rollst und hältst die Pedale still' : 'Du trittst in die Pedale und beschleunigst', p.zu ? 'Beim Rollen sind die Rollen locker, nichts klemmt.' : 'Beim Treten klemmen die Rollen.'],
        ['Du stehst mit beiden Füssen am Boden', 'Im Stand dreht sich nichts. Der Pfeil im Bild zeigt aber eine Drehung.'],
        ['Du schaltest auf ein grösseres Ritzel', 'Das Schalten ändert die Übersetzung, nicht den Freilauf.'],
      ]),
      W('b) Der Freilauf trennt, wenn', p.o[1], 'das getriebene Teil schneller dreht', [['das treibende Teil schneller dreht', 'Dann klemmt er und nimmt das getriebene Teil mit.'], ['beide Teile genau gleich schnell drehen', 'Dann überträgt er gerade noch.']]),
    ],
    tipps: () => ['Enge Tasche: Die Rolle klemmt, das Moment geht durch.', 'Weite Tasche: Die Rolle ist locker, nichts wird übertragen.', 'Freilauf heisst auch Überholkupplung.'],
    loesung: (p) => [p.zu ? 'Beim Treten dreht das treibende Teil die Rollen in die enge Stelle. Sie klemmen, das Hinterrad wird angetrieben.' : 'Beim Rollen überholt das Hinterrad die Kette. Die Rollen gehen in die weite Stelle. Die Pedale stehen still.', 'Am Velo machen das meist Sperrklinken statt Rollen. Darum klickt es.'],
    loesungsbild: (p) => B.freilauf(!p.zu, true),
  }),
  task({
    id: 'ku21', karte: 'selbst', stufe: 2, familie: 'bild', title: 'Strömungskupplung', src: MW + '4.7.8',
    gen: () => ({ leit: Math.random() < 0.5, o: ord(4, 4) }),
    draw: (p) => B.stroemung({ nummern: true, leitrad: p.leit }),
    text: () => 'Links ist der Motor. Die orangen Pfeile zeigen, wie das Öl fliesst.',
    asks: (p) => {
      const T = ['Pumpenrad', 'Turbinenrad', 'Gehäuse mit Öl', 'Leitrad'];
      const i = p.leit ? 3 : 0;
      return [
        W(`a) Teil ${i + 1}`, p.o[0], T[i], T.filter((_, j) => j !== i).map((x) => [x, { Pumpenrad: 'Das Pumpenrad sitzt auf der Motorseite (1).', Turbinenrad: 'Das Turbinenrad sitzt auf der getriebenen Welle (2).', 'Gehäuse mit Öl': 'Das Gehäuse (3) hält das Öl.', Leitrad: 'Ein Leitrad stünde zwischen den zwei Rädern. Hier fehlt es.' }[x]!] as [string, string])),
        W('b) Guter Einsatz', p.o[1], 'Förderband, das voll beladen anläuft', [
          ['Vorschubantrieb, der genau positioniert', 'Das Öl lässt Schlupf zu. Für genaue Wege ungeeignet.'],
          ['Uhrwerk, das sehr wenig Kraft braucht', 'Viel zu gross und zu teuer dafür.'],
          ['Teilapparat, der nach Winkeln stoppt', 'Wegen des Schlupfs stimmt der Winkel nicht.'],
        ]),
      ];
    },
    tipps: () => ['Das treibende Rad wirkt wie eine Pumpe, das getriebene wie eine Turbine.', 'Beide Räder berühren sich nicht. Nur das Öl überträgt.', 'Gut für grosse Massen: weiches Anfahren, kein Verschleiss.'],
    loesung: (p) => ['1 Pumpenrad (treibt), 2 Turbinenrad (getrieben), 3 Gehäuse mit Öl' + (p.leit ? ', 4 Leitrad.' : '.'), p.leit ? 'Mit Leitrad ist es ein Drehmomentwandler: Das Leitrad lenkt das Öl um und vergrössert beim Anfahren das Moment.' : 'Ohne Leitrad ist das Moment auf beiden Seiten gleich gross.', 'Einsatz: Förderbänder, grosse Ventilatoren, Bagger, Lokomotiven, Automatikgetriebe.'],
  }),
  task({
    id: 'ku22', karte: 'rechnen', stufe: 2, familie: 'rechnen', title: 'Schlupf der Strömungskupplung', src: 'Kreativ · Rechnen',
    gen: () => ({ P: pick([22, 30, 45, 55]), n1: pick([1450, 1470, 1480]), s: pick([2, 3, 4, 5]) }),
    draw: () => B.stroemung({ nummern: true }),
    text: (p) => `Ein Motor gibt ${v('P_1 = ' + p.P + ' kW')} bei ${v('n_1 = ' + p.n1 + ' /min')} an eine Strömungskupplung ab. Der Schlupf ist ${p.s} %. a) Wie schnell dreht die getriebene Welle? b) Wie viel Leistung wird im Öl zu Wärme?`,
    asks: (p) => [{ k: 'a) n_2', unit: '/min', v: p.n1 * (1 - p.s / 100), tol: 0.003 }, { k: 'b) P_V', unit: 'kW', v: (p.P * p.s) / 100, d: 2 }],
    fehler: (p) => [{ ask: 0, v: (p.n1 * p.s) / 100, msg: 'Das ist nur der Drehzahlunterschied. Zieh ihn von n_1 ab.' }, { ask: 0, v: p.n1 * (1 + p.s / 100), msg: 'Die getriebene Welle dreht langsamer, nicht schneller.' }, { ask: 1, v: p.P * (1 - p.s / 100), msg: 'Das ist die Leistung am Abtrieb. Gefragt ist der Verlust.' }],
    tipps: () => ['Schlupf s = (n_1 − n_2) : n_1.', 'n_2 = n_1 · (1 − s). 3 % sind 0,03.', 'Das Moment ist auf beiden Seiten gleich. Darum geht genau der Anteil s der Leistung verloren.'],
    loesung: (p) => [`a) ${eq(v('n_2') + ' = ' + v('n_1') + ' · (1 − s)')}`, eq(v('n_2') + ' = ' + p.n1 + ' /min · (1 − ' + fmt(p.s / 100, 2) + ') = ' + v(fmt(p.n1 * (1 - p.s / 100)) + ' /min')), `b) ${eq(v('P_V') + ' = ' + v('P_1') + ' · s = ' + p.P + ' kW · ' + fmt(p.s / 100, 2) + ' = ' + v(fmt((p.P * p.s) / 100, 2) + ' kW'))}`, 'Das Öl muss diese Wärme abgeben. Beim Anfahren ist der Schlupf 100 %.'],
  }),

  task({
    id: 'ku27', karte: 'nicht', stufe: 2, familie: 'begruenden', title: 'Eigenschaften aus der Beschreibung', src: MW + '4.7.1 (Lösung aus dem Unterricht)',
    gen: () => ({ i: pick(ZU2.map((_, j) => j)), o: ord(3) }),
    text: (p) => `<b>${ZU2[p.i].name}:</b> ${ZU2[p.i].text} Ordne ihr die Eigenschaften zu.`,
    asks: (p) => fragen471(ZU2[p.i], p.o[0]),
    tipps: () => ['Formschlüssig: Teile greifen ineinander. Kraftschlüssig: Reibung überträgt.', 'Gibt ein Teil in Drehrichtung federnd nach? Dann ist sie elastisch und dämpft (V).', 'Ganz aus Metall? Dann ist sie für höhere Temperaturen (T).'],
    loesung: (p) => { const z = ZU2[p.i]; return [`${z.name}: ${code(z)}.`, z.grund]; },
  }),
  task({
    id: 'ku28', karte: 'schalt', stufe: 2, familie: 'kette', title: 'Bericht über die Lamellenkupplung ordnen', src: MW + '4.7.12',
    gen: () => ({ x: ord(8)[0], o: ord(4, 4, 4) }),
    text: (p) => `Die Sätze eines kurzen Berichts sind durcheinander:<br>${p.x.map((i, n) => `<b>${'ABCDEFGH'[n]}</b> ${BERICHT[i]}`).join('<br>')}<br>Ordne sie zu einem Bericht.`,
    asks: (p) => {
      const satz = (i: number) => `Satz ${'ABCDEFGH'[p.x.indexOf(i)]}`;
      const frage = (k: string, o: number[], r: number, falsch: number[], grund: string) => W(k, o, satz(r), falsch.map((i) => [satz(i), grund] as [string, string]));
      return [
        frage('a) Der erste Satz', p.o[0], 0, [1, 5, 7], 'Zuerst sagt man, woraus die ganze Kupplung besteht.'),
        frage(`b) Direkt nach ${satz(2)}`, p.o[1], 3, [4, 5, 6], 'Nach den zwei Sorten folgt zuerst, was die erste Sorte mitnimmt.'),
        frage(`c) Direkt nach ${satz(5)}`, p.o[2], 6, [1, 3, 4], 'Nach dem Zusammenpressen folgt die Wirkung: die Reibung.'),
      ];
    },
    tipps: () => ['Zuerst der Aufbau, dann die Funktion.', 'Achte auf Wörter wie «diese», «erste Sorte», «durch diesen Druck». Sie zeigen auf den Satz davor.', 'Am Schluss steht, womit man die Kraft erzeugt.'],
    loesung: (p) => ['Reihenfolge: ' + BERICHT.map((_, i) => 'ABCDEFGH'[p.x.indexOf(i)]).join(', ') + '.', ...BERICHT.map((t, i) => `${i + 1}. ${t}`)],
  }),

  // ---------- rechnen und auswählen ----------
  task({
    id: 'ku23', karte: 'rechnen', stufe: 1, familie: 'rechnen', title: 'Welche Kupplungsgrösse?', src: 'Kreativ · Rechnen',
    gen: () => ({ P: pick([4, 5.5, 7.5, 11, 15]), n: pick([960, 1450, 2900]), k: pick([1.5, 2]) }),
    draw: () => B.kupplungsbild('wulst'),
    text: (p) => `Ein Motor mit ${v('P = ' + fmt(p.P) + ' kW')} und ${v('n = ' + p.n + ' /min')} treibt eine Pumpe. Wegen der Stösse rechnet man mit dem Betriebsfaktor K = ${fmt(p.k)}. a) Welches Drehmoment gibt der Motor ab? b) Für welches Drehmoment muss die Kupplung ausgelegt sein?`,
    asks: (p) => { const M = (p.P * 1000 * 60) / (2 * PI * p.n); return [{ k: 'a) M', unit: 'N·m', v: M }, { k: 'b) M_K', unit: 'N·m', v: M * p.k }]; },
    fehler: (p) => { const M = (p.P * 1000 * 60) / (2 * PI * p.n); return [{ ask: 0, v: M / 60, msg: 'Die Drehzahl muss in 1/s stehen: n : 60.' }, { ask: 0, v: M * 2 * PI, msg: 'Es fehlt 2 · π im Nenner: M = P : (2 · π · n).' }, { ask: 1, v: M / p.k, msg: 'Die Kupplung muss mehr aushalten, nicht weniger. Mit K multiplizieren.' }]; },
    tipps: () => ['P = M · 2 · π · n.', 'P in W, n in 1/s einsetzen.', 'M_K = K · M.'],
    loesung: (p) => { const M = (p.P * 1000 * 60) / (2 * PI * p.n); return [`a) ${eq(m('M') + ' = ' + v('P') + ' : (2 · π · ' + v('n') + ')')}`, eq(m('M') + ' = ' + fmt(p.P * 1000) + ' W : (2 · π · ' + p.n + ' : 60 1/s) = ' + m(fmt(M) + ' N·m')), `b) ${eq(m('M_K') + ' = K · ' + m('M') + ' = ' + fmt(p.k) + ' · ' + fmt(M) + ' N·m = ' + m(fmt(M * p.k) + ' N·m'))}`, 'Man nimmt die nächstgrössere Kupplung aus dem Katalog.']; },
  }),
  task({
    id: 'ku24', karte: 'rechnen', stufe: 3, familie: 'umgekehrt', title: 'Anpresskraft der Autokupplung', src: 'Kreativ · Umgekehrt',
    gen: () => ({ M: pick([180, 220, 260, 300]), d: pick([180, 190, 200]), mu: pick([0.3, 0.35]), S: pick([1.3, 1.4, 1.5]) }),
    draw: () => B.einscheiben({ nummern: true }),
    text: (p) => `Ein Motor gibt höchstens ${m(p.M + ' N·m')} ab. Die Einscheibenkupplung soll mit der Sicherheit ${fmt(p.S)} nicht rutschen. Mittlerer Reibdurchmesser ${l('d_m = ' + p.d + ' mm')}, µ = ${fmt(p.mu)}, zwei Reibflächen. Welche Anpresskraft braucht die Membranfeder?`,
    asks: (p) => [{ k: 'F_N', unit: 'N', v: (p.M * p.S) / (p.mu * (p.d / 2000) * 2) }],
    fehler: (p) => { const F = (p.M * p.S) / (p.mu * (p.d / 2000) * 2); return [{ ask: 0, v: 2 * F, msg: 'Die Scheibe hat zwei Reibflächen (vorne und hinten). z = 2.' }, { ask: 0, v: F / 2, msg: 'Du hast den Durchmesser statt den Radius als Hebelarm genommen.' }, { ask: 0, v: F / p.S, msg: 'Die Sicherheit fehlt. Rechne mit S · M.' }]; },
    tipps: () => ['Die Scheibe reibt am Schwungrad und an der Druckplatte: z = 2.', 'M_K = S · M = µ · F_N · r_m · z.', 'F_N = S · M : (µ · r_m · z), r_m in Metern.'],
    loesung: (p) => { const F = (p.M * p.S) / (p.mu * (p.d / 2000) * 2); return [eq(f('F_N') + ' = S · ' + m('M') + ' : (µ · ' + l('r_m') + ' · z)'), eq(f('F_N') + ' = ' + fmt(p.S) + ' · ' + p.M + ' N·m : (' + fmt(p.mu) + ' · ' + fmt(p.d / 2000, 3) + ' m · 2) = ' + f(fmt(F) + ' N')), `Das sind etwa ${fmt(F / 1000, 1)} kN. Darum braucht es am Pedal eine Übersetzung mit Hebeln oder Öl.`]; },
  }),
  task({
    id: 'ku25', karte: 'selbst', stufe: 3, familie: 'fehler', title: 'Fehler in der Kupplungswahl', src: 'Kreativ · Fehler finden',
    gen: () => ({ o: ord(4) }),
    text: () => 'Ein Kollege hat Kupplungen ausgewählt:<br>① Motorsäge: Fliehkraftkupplung<br>② Velo-Hinterrad: Freilauf<br>③ Schneefräse gegen Steine: Flanschkupplung<br>④ Motorrad zum Schalten: Lamellenkupplung<br>Welche Wahl ist falsch?',
    asks: (p) => [W('Falsch ist', p.o[0], '③ Schneefräse', [
      ['① Motorsäge', 'Richtig gewählt: Im Leerlauf steht die Kette still.'],
      ['② Velo-Hinterrad', 'Richtig gewählt: Beim Rollen stehen die Pedale still.'],
      ['④ Motorrad', 'Richtig gewählt: klein gebaut und unter Last schaltbar.'],
    ])],
    tipps: () => ['Was muss die Kupplung jeweils können?', 'Bei der Schneefräse geht es um plötzliche Überlast.', 'Eine Flanschkupplung ist starr.'],
    loesung: () => ['③ ist falsch. Die Flanschkupplung ist starr. Klemmt ein Stein, bricht das Getriebe.', 'Richtig: Brechbolzen- oder Rutschkupplung (Sicherheitskupplung).'],
  }),
  task({
    id: 'ku26', karte: 'grund', stufe: 2, familie: 'begruenden', title: 'Kupplungen: richtig oder falsch', src: 'Kreativ · Richtig oder falsch',
    gen: () => ({ x: ord(8)[0].slice(0, 3) }),
    text: () => 'Beurteile die Aussagen.',
    asks: (p) => p.x.map((i, n) => { const a = AUSSAGEN[i]; return RF(`${'abc'[n]}) ${a[0]}`, a[1], a[2]); }),
    tipps: () => ['Trenne: formschlüssig (greift ineinander) und kraftschlüssig (Reibung).', 'Kupplung ist kein Getriebe: i = 1.', 'Überlege je ein Beispiel.'],
    loesung: (p) => p.x.map((i, n) => `${'abc'[n]}) ${AUSSAGEN[i][1] ? 'Richtig' : 'Falsch'}. ${AUSSAGEN[i][2]}`),
  }),
  // ---------- Aufgabe 4.7.1 als Ganzes und Fachwörter (Unterricht 16.12.2026) ----------
  task({
    id: 'ku31', karte: 'nicht', stufe: 2, familie: 'begruenden', title: 'Kürzel für vier Kupplungen', src: MW + '4.7.1 (Lösung aus dem Unterricht)',
    gen: () => ({ x: mischen(ACHT.map((_, j) => j)).slice(0, 4), o: ord(4, 4, 4, 4) }),
    text: () => 'Bauart: S = starr, D = drehstarr, E = elastisch. Kraftübertragung: F = formschlüssig, K = kraftschlüssig. Besonders: V = vibrationsdämpfend, T = für höhere Temperaturen. Welche Kürzel passen?',
    asks: (p) => p.x.map((i, n) => {
      const z = ACHT[i], r = code(z);
      const falsch = KUERZEL.filter((c) => c !== r).sort((a, b) => nah(b, r) - nah(a, r)).slice(0, 3);
      return W(`${'abcd'[n]}) ${z.name}`, p.o[n], r, falsch.map((c) => [c, z.grund] as [string, string]));
    }),
    tipps: () => ['Gummi oder Federn, die in Drehrichtung nachgeben: E. Beweglich, aber in Drehrichtung fest: D. Fest verbunden: S.', 'Klemmt etwas (Kegelhülse)? Dann K. Sonst greifen Teile ineinander: F.', 'Gummi: nur V. Nur Metall und federnd: V und T. Nur Metall, nicht federnd: T.'],
    loesung: (p) => p.x.map((i, n) => `${'abcd'[n]}) ${ACHT[i].name}: ${code(ACHT[i])}.`),
  }),
  task({
    id: 'ku32', karte: 'nicht', stufe: 1, familie: 'bild', title: 'Fachwörter: Teil und Kupplung', src: 'nach Machine World 4.7, Beschriftungen der Bilder',
    gen: () => { const k = pick(TEILE.map((_, j) => j)), t = pick(TEILE[k].teile.map((_, j) => j)); return { k, t, ...falscheTeile(k, t), o: ord(4, 3) }; },
    text: (p) => `Im Unterricht kam das Teil <b>«${TEILE[p.k].teile[p.t][0]}»</b> vor.`,
    asks: (p) => {
      const g = TEILE[p.k], fkt = g.teile[p.t][1];
      const andereK = p.fk.map((j) => TEILE[j]), andereT = p.ft.map(([j, t]) => TEILE[j].teile[t]);
      return [
        W('a) Zu welcher Kupplung gehört es?', p.o[0], g.k, andereK.map((x) => [x.k, `Dort heissen die Teile: ${x.teile.map((y) => y[0]).join(', ')}.`] as [string, string])),
        W('b) Was macht es?', p.o[1], fkt, andereT.map((x) => [x[1], `Das macht das Teil «${x[0]}».`] as [string, string])),
      ];
    },
    tipps: () => ['Kugel-Wörter (Kugelstern, Kugelschale, Kugelkäfig) gehören zum Topfgelenk.', 'Zapfenkreuz, Gelenkgabel und Schiebestück gehören zur Gelenkwelle.', 'Klemmen heisst Reibung: Kegelhülse, Spannringe.'],
    loesung: (p) => { const g = TEILE[p.k]; return [`a) ${g.k}. b) ${g.teile[p.t][0]}: ${g.teile[p.t][1]}.`, `Alle Teile dieser Kupplung: ${g.teile.map((y) => y[0]).join(', ')}.`]; },
  }),
  task({
    id: 'ku33', karte: 'nicht', stufe: 2, familie: 'fehler', title: 'Fehler in der Zuordnung finden', src: MW + '4.7.1 (Lösung aus dem Unterricht)',
    gen: () => ({ i: pick(FEHLER.map((_, j) => j)), o: ord(4) }),
    text: (p) => `Lea löst Aufgabe 4.7.1 und schreibt: <b>${FEHLER[p.i].name} = ${FEHLER[p.i].lea}</b>. Was ist falsch?`,
    asks: (p) => { const f0 = FEHLER[p.i]; return [W('Fehler', p.o[0], f0.r, f0.f)]; },
    tipps: () => ['Prüfe Bauart, Kraftübertragung und Eigenschaft einzeln.', 'Gummi erträgt keine Hitze. Federn und Balg aus Metall schon.', 'Kegelhülse klemmt: kraftschlüssig.'],
    loesung: (p) => { const f0 = FEHLER[p.i], z = ACHT.find((x) => x.name === f0.name)!; return [`Richtig ist: ${code(z)}. ${f0.r}.`, z.grund]; },
  }),
  // ---------- Schaltkupplungen formschlüssig / kraftschlüssig (Unterricht 16.12.2026) ----------
  task({
    id: 'ku34', karte: 'schalt', stufe: 2, familie: 'bild', title: 'Bauarten kraftschlüssiger Schaltkupplungen', src: 'nach Machine World S. 166, Bauarten',
    gen: () => ({ k: pick([0, 1, 2]), o: ord(4, 3, 3) }),
    draw: (p) => B.reibschema(REIB[p.k].k),
    text: () => 'Das Schema zeigt eine kraftschlüssige Schaltkupplung. Links die Antriebswelle, rechts die Schaltmuffe.',
    asks: (p) => {
      const r = REIB[p.k];
      return [
        W('a) Bauart', p.o[0], r.name, [...REIB.filter((x) => x !== r).map((x) => [x.name, `${x.name}: ${x.merk}`] as [string, string]), ['Klauenkupplung', 'Sie ist formschlüssig: Klauen greifen ineinander. Hier pressen Reibflächen.']]),
        W('b) Übertragung des Drehmoments', p.o[1], 'durch Reibung: Die Reibflächen werden aufeinandergepresst', [
          ['durch Klauen, Zähne oder Bolzen, die ineinandergreifen', 'Das ist Formschluss.'],
          ['durch Öl zwischen Pumpen- und Turbinenrad', 'Das ist die Strömungskupplung.'],
        ]),
        W('c) Schalten', p.o[2], 'auch im Betrieb: mechanisch, elektrisch oder hydraulisch', [
          ['nur im Stillstand oder bei Synchronlauf (Gleichlauf)', 'Das gilt für formschlüssige Schaltkupplungen.'],
          ['gar nicht: Sie ist immer verbunden', 'Das sind die nicht schaltbaren Kupplungen.'],
        ]),
      ];
    },
    tipps: () => ['Kegelkupplung: zwei kegelige Reibflächen. Backenkupplung: Backen werden nach aussen an eine Trommel gedrückt.', 'Scheibenkupplung: Federn pressen eine Scheibe an.', 'Kraftschluss = Reibung. Darum geht Schalten auch im Betrieb.'],
    loesung: (p) => { const r = REIB[p.k]; return [`a) ${r.name}: ${r.merk}`, 'b) Kraftschlüssige Kupplungen übertragen das Drehmoment durch Reibung. Die Reibflächen müssen aufeinandergepresst werden.', 'c) Kraftschlüssige Schaltkupplungen lassen sich auch im Betrieb schalten: mechanisch, elektrisch oder hydraulisch.']; },
  }),
  task({
    id: 'ku35', karte: 'schalt', stufe: 1, familie: 'begruenden', title: 'Formschlüssige Schaltkupplung: Aufbau und Einsatz', src: 'nach Machine World S. 166, Unterricht 16.12.2026',
    gen: () => ({ o: ord(4, 4, 4) }),
    draw: () => B.klauen(false),
    text: () => 'Eine formschlüssige Schaltkupplung (hier eine Klauenkupplung) ist ausgekuppelt.',
    asks: (p) => [
      W('a) Damit man schalten kann, …', p.o[0], 'ist eine Hälfte auf der Welle axial verschiebbar', [
        ['sind beide Hälften fest mit ihren Wellen verbunden', 'Dann könnten die Klauen nie ineinandergefügt werden.'],
        ['werden Reibflächen aufeinandergepresst', 'Das ist Kraftschluss.'],
        ['ist eine Hälfte aus Gummi', 'Gummi hat eine elastische, nicht schaltbare Kupplung.'],
      ]),
      W('b) Geschaltet wird …', p.o[1], 'nur im Stillstand oder bei Synchronlauf (Gleichlauf)', [
        ['jederzeit, auch unter voller Last', 'Das geht nur kraftschlüssig. Klauen würden aufeinanderschlagen.'],
        ['von selbst bei zu grossem Drehmoment', 'Das macht eine Sicherheitskupplung.'],
        ['von selbst ab einer bestimmten Drehzahl', 'Das macht eine Fliehkraftkupplung.'],
      ]),
      W('c) Anwendungen', p.o[2], 'Verpackungsanlagen, Förderanlagen, Handbohrmaschinen', [
        ['Anfahren eines Autos unter Last', 'Dafür braucht es Reibung: Einscheibenkupplung.'],
        ['Überlastschutz an Landmaschinen', 'Dafür nimmt man eine Rutschkupplung.'],
        ['Anfahren grosser Massen wie Bagger', 'Dafür nimmt man eine Strömungskupplung.'],
      ]),
    ],
    tipps: () => ['Klauen, Zähne oder Bolzen müssen ineinandergefügt werden. Etwas muss sich also bewegen.', 'Treffen die Klauen die Lücken, wenn die Drehzahlen verschieden sind?', 'Anwendungen aus dem Unterricht: drei Anlagen und Maschinen, die oft im Stillstand zugeschaltet werden.'],
    loesung: () => ['a) Eine Kupplungshälfte ist auf der Welle axial verschiebbar. So werden Klauen, Zähne oder Bolzen beim Schalten ineinandergefügt. Die andere Hälfte ist fest mit ihrer Welle verbunden.', 'b) Nur im Stillstand oder bei Synchronlauf (Gleichlauf).', 'c) Verpackungsanlagen, Förderanlagen, Handbohrmaschinen (Unterricht 16.12.2026).'],
  }),
  task({
    id: 'ku36', karte: 'schalt', stufe: 2, familie: 'bild', title: 'Aufgabe 4.7.3 ganz: alle 8 Elemente', src: MW + '4.7.3 (Lösung aus dem Unterricht)',
    gen: () => ({ o: ord(4, 4, 4, 4, 4, 4, 4, 4) }),
    draw: () => B.einscheiben({ nummern: true }),
    text: () => 'Benennen Sie die Elemente 1 bis 8 der Einscheibenkupplung (Auto). Links ist der Motor, rechts das Getriebe.',
    asks: (p) => B.EINSCHEIBEN_TEILE.map((t, i) => {
      const falsch = NAH_4_7_3[i].map((x) => [B.EINSCHEIBEN_TEILE[x], `Das ist Element ${x + 1}.`] as [string, string]);
      return W(`Element ${i + 1}`, p.o[i], t, falsch);
    }),
    tipps: () => ['Von links: Kurbelwelle, Schwungrad, dann die Kupplungsscheibe mit den Kupplungsbelägen.', 'Rechts davon: Kupplungsdruckplatte und Membranfeder.', 'Ganz rechts: Getriebeantriebswelle und Ausrückgabel.'],
    loesung: () => [B.EINSCHEIBEN_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ') + '.', 'Merke die Wörter mit «Kupplungs-»: Kupplungsscheibe, Kupplungsbeläge, Kupplungsdruckplatte.'],
  }),
  task({
    id: 'ku37', karte: 'selbst', stufe: 1, familie: 'begruenden', title: 'Rutsch-, Brechbolzen- und Lamellenkupplung', src: 'nach Machine World S. 167–168, Unterricht 16.12.2026',
    gen: () => ({ b: pick([0, 1]), o: ord(4, 4, 4) }),
    draw: (p) => (p.b ? B.rutsch(true) : B.brechbolzen()),
    text: (p) => (p.b ? 'Das Bild zeigt eine Rutschkupplung.' : 'Das Bild zeigt eine Brechbolzenkupplung.'),
    asks: (p) => [
      p.b
        ? W('a) Womit stellt man das zulässige Drehmoment ein?', p.o[0], 'mit der Vorspannung der Anpressfeder', [
          ['mit der Härte der gehärteten Buchsen', 'Buchsen hat die Brechbolzenkupplung.'],
          ['mit der Länge des Kettenrads', 'Über das Kettenrad geht nur der Abtrieb.'],
          ['mit der Dicke der Antriebswelle', 'Die Welle ändert das Grenzmoment nicht.'],
        ])
        : W('a) Was passiert bei Überlast?', p.o[0], 'Der Brechbolzen wird abgeschert', [
          ['Die Kupplung rutscht auf dem Reibbelag', 'Das macht die Rutschkupplung.'],
          ['Die gehärteten Buchsen brechen', 'Die Buchsen sind hart, damit nur der Bolzen abschert.'],
          ['Die Anpressfeder entspannt sich', 'Eine Anpressfeder hat die Rutschkupplung.'],
        ]),
      W('b) Sicherheitskupplungen sind …', p.o[1], 'drehmomentbetätigt', [
        ['drehzahlbetätigt', 'Das ist die Fliehkraftkupplung.'],
        ['richtungsbetätigt', 'Das ist die Freilaufkupplung.'],
        ['fremdbetätigt', 'Das sind die Schaltkupplungen.'],
      ]),
      W('c) Anwendungen der Lamellenkupplung (Unterricht)', p.o[2], 'Fahrzeugkupplung, Werkzeugmaschinen, Landmaschinen', [
        ['Verpackungsanlagen, Förderanlagen, Handbohrmaschinen', 'Das sind die Anwendungen der formschlüssigen Schaltkupplung.'],
        ['Bagger, Lokomotiven, grosse Ventilatoren', 'Das sind Anwendungen der Strömungskupplung.'],
        ['Velo-Hinterrad, Anlasser, Rücklaufsperre', 'Das sind Anwendungen der Freilaufkupplung.'],
      ]),
    ],
    tipps: () => ['Rutschkupplung: Anpressfeder, Reibbelag, Abtrieb über Kettenrad.', 'Brechbolzenkupplung: Brechbolzen in gehärteten Buchsen.', 'Sicherheitskupplungen reagieren auf ein zu grosses Drehmoment.'],
    loesung: (p) => [
      p.b ? 'a) Das zulässige Drehmoment wird mit der Vorspannung der Anpressfeder eingestellt. Bei Überlast rutscht die Kupplung auf dem Reibbelag durch.' : 'a) Abscherstifte oder Brechbolzen werden bei Überschreiten des zulässigen Drehmoments abgeschert. Die gehärteten Buchsen sorgen für eine saubere Scherkante.',
      'b) Sicherheitskupplungen sind drehmomentbetätigt.',
      'c) Lamellenkupplung: Fahrzeugkupplung, Werkzeugmaschinen, Landmaschinen.',
    ],
  }),
];

/** Nahe Verwechslungen pro Element (Index in EINSCHEIBEN_TEILE). */
const NAH_4_7_3 = [[6, 1, 3], [0, 4, 3], [3, 4, 5], [2, 4, 1], [5, 3, 1], [4, 7, 2], [0, 7, 3], [5, 6, 4]];

/** Bauarten der kraftschlüssigen Schaltkupplungen (MW S. 166). */
const REIB: { k: B.Reib; name: string; merk: string }[] = [
  { k: 'kegel', name: 'Kegelkupplung', merk: 'Zwei kegelige Reibflächen werden ineinandergeschoben.' },
  { k: 'backen', name: 'Backenkupplung', merk: 'Hebel drücken Backen nach aussen an eine Trommel.' },
  { k: 'scheibe', name: 'Scheibenkupplung', merk: 'Federn pressen eine Reibscheibe an die Gegenfläche.' },
];

/** Alle Kürzel-Kombinationen, die vorkommen oder nahe liegen. */
const KUERZEL = ['S, F, T', 'S, K, T', 'E, F, V', 'D, F, T', 'E, F, V, T', 'D, K, T', 'E, K, V', 'D, F, V', 'E, F, T', 'S, F, V'];
/** Wie viele Buchstaben gleich sind (für nahe Fehlwerte). */
const nah = (a: string, b: string) => { const x = a.split(', '), y = b.split(', '); return x.filter((c) => y.includes(c)).length - Math.abs(x.length - y.length); };
const FEHLER: { name: string; lea: string; r: string; f: [string, string][] }[] = [
  { name: 'Metallfederkupplung', lea: 'E, F, V', r: 'Es fehlt T: Sie ist ganz aus Metall', f: [['E ist falsch, sie ist drehstarr', 'Die Federn geben in Drehrichtung nach: elastisch.'], ['F ist falsch, sie ist kraftschlüssig', 'Die Federn liegen zwischen Anschlägen: formschlüssig.'], ['V ist falsch, sie dämpft nicht', 'Federn dämpfen Vibrationen.']] },
  { name: 'Gummihülsenkupplung', lea: 'E, F, V, T', r: 'T ist falsch: Gummi erträgt keine Hitze', f: [['V ist falsch, Gummi dämpft nicht', 'Gerade Gummi dämpft.'], ['F ist falsch, sie ist kraftschlüssig', 'Die Bolzen greifen in Löcher: formschlüssig.'], ['E ist falsch, sie ist starr', 'Die Gummihülsen geben nach: elastisch.']] },
  { name: 'Schalenkupplung mit Kegelhülse', lea: 'S, F, T', r: 'F ist falsch: Die Kegelhülse klemmt, also K', f: [['S ist falsch, sie ist drehstarr', 'Die Wellen sind fest verbunden: starr.'], ['T ist falsch, sie ist nicht hitzefest', 'Sie ist ganz aus Stahl.'], ['Es fehlt V', 'Nichts federt, sie dämpft nicht.']] },
  { name: 'Bogenzahnkupplung', lea: 'S, F, T', r: 'S ist falsch: Sie ist drehstarr (D)', f: [['F ist falsch, sie ist kraftschlüssig', 'Die Zähne greifen ineinander: formschlüssig.'], ['T ist falsch, es fehlt V', 'Zähne aus Stahl dämpfen nicht.'], ['Es fehlt K', 'Nur F oder K, nie beides.']] },
  { name: 'Metallbalgkupplung', lea: 'E, F, V', r: 'Es fehlt T: Der Balg ist aus Metall', f: [['V ist falsch, sie dämpft nicht', 'Laut Unterricht: V.'], ['E ist falsch, sie ist starr', 'Laut Unterricht: elastisch.'], ['F ist falsch, sie ist kraftschlüssig', 'Laut Unterricht: F.']] },
  { name: 'Kreuzgelenk an Gelenkwelle', lea: 'E, F, T', r: 'E ist falsch: Sie ist drehstarr (D)', f: [['F ist falsch, sie ist kraftschlüssig', 'Gabeln und Zapfenkreuz greifen ineinander: formschlüssig.'], ['T ist falsch, es fehlt V', 'Ohne Gummi oder Feder dämpft nichts.'], ['Es fehlt das K', 'Nur F oder K, nie beides.']] },
];

const AUSSAGEN: [string, boolean, string][] = [
  ['Eine Kupplung kann das Drehmoment vergrössern wie ein Getriebe.', false, 'Eine Kupplung gibt das Moment nur weiter. Ausnahme ist nur der Drehmomentwandler mit Leitrad.'],
  ['Reibungskupplungen lassen sich im Betrieb unter Last schalten.', true, 'Die Beläge rutschen kurz und gleichen die Drehzahlen an.'],
  ['Eine Klauenkupplung rutscht bei Überlast durch.', false, 'Sie ist formschlüssig. Bei Überlast bricht ein Teil.'],
  ['Eine drehstarre Kupplung kann Verlagerungen der Wellen ausgleichen.', true, 'Nur in Drehrichtung ist sie fest. Längs, quer oder im Winkel ist sie beweglich.'],
  ['Elastische Kupplungen dämpfen Stösse.', true, 'Gummi oder Federn nehmen den Stoss auf.'],
  ['Eine Fliehkraftkupplung braucht ein Pedal.', false, 'Sie schaltet von selbst, ausgelöst durch die Drehzahl.'],
  ['Beim Freilauf überträgt die Kupplung in beide Drehrichtungen.', false, 'Sie überträgt nur in einer Richtung. In der anderen dreht sie leer.'],
  ['Bei einer starren Kupplung müssen die Wellen genau fluchten.', true, 'Sonst verbiegen sich die Wellen, und die Lager werden überlastet.'],
];

export const AUFGABEN: Task[] = sauber([...LISTE, ...AUFGABEN_BUCH, ...AUFGABEN_471]);
