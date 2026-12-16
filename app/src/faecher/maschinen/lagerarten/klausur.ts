// Probeklausur «Lager» im Stil der Klausuren Maschinentechnik. Der Lehrer baut die Tests aus Machine World (Elias 13.12.):
// darum Fragen entlang MW 4.2.1 bis 4.2.3 (S. 115–125) und 4.2.5 (S. 127). Eigene Worte, eigene Werte.
// Kurzzeichen: MW S. 125, Tabellenbuch S. 272–273. Punkte im Aufgabentitel, total 30 P.
import { task, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { ord, rfListe, rfLoesung, sauber, vierAus, W, type Aussage } from '../hilfe';
import * as M from '../mw-lager/bilder';
import * as B from './bilder';
import * as N from './bilder-abgleich';

const SRC = 'Probeklausur Lager (Stil Klausur, nach Machine World 4.2)';
type X = [string, string];

/** Bauteil und Richtung der Lagerkraft: 0 radial, 1 axial, 2 beides. */
const RICHTUNG = ['nur radial', 'nur axial', 'radial und axial'];
const TEIL: [string, number, string][] = [
  ['Seilrolle mit waagrechter Achse', 0, 'Das Seil zieht quer zur Achse.'],
  ['Welle mit Keilriemenscheibe', 0, 'Der Riemen zieht quer zur Welle.'],
  ['Transportrolle eines Förderbands', 0, 'Band und Ware drücken quer zur Achse.'],
  ['drehbarer Kranhaken', 1, 'Die Last zieht genau in Richtung der Hakenachse.'],
  ['Drehteller mit senkrechter Achse', 1, 'Das Gewicht drückt längs auf die Achse.'],
  ['Druckspindel einer Presse', 1, 'Die Spindel drückt in ihrer Längsrichtung.'],
  ['Schneckenwelle im Getriebe', 2, 'Die Schnecke drückt quer und längs zur Welle.'],
  ['Welle mit schräg verzahntem Rad', 2, 'Schräge Zähne geben auch eine Kraft längs zur Welle.'],
  ['Radlager eines Autos in der Kurve', 2, 'Das Gewicht wirkt radial, die Seitenkraft axial.'],
];

/** MW S. 117–118. */
const SCHMIERUNG: Aussage[] = [
  ['Bei der hydrostatischen Schmierung drückt eine Pumpe das Öl zwischen die Gleitflächen.', true, 'Der Druck kommt von der Pumpe, nicht von der Bewegung.'],
  ['Bei der hydrostatischen Schmierung berühren sich Welle und Lagerschale beim Anlaufen.', false, 'Der Ölfilm trägt schon im Stillstand. Darum gibt es kein Ruckgleiten.'],
  ['Bei der hydrodynamischen Schmierung kann beim Anfahren Ruckgleiten entstehen.', true, 'Am Anfang fehlt der Druck im Öl. Es herrscht Mischreibung.'],
  ['Bei der hydrodynamischen Schmierung sinkt der Öldruck, wenn die Welle schneller dreht.', false, 'Umgekehrt: Die schnelle Welle zieht mehr Öl in den Spalt. Der Druck steigt und hebt die Welle an.'],
  ['Hydrostatische Schmierung braucht Pumpe, Filter, Tank und eine Drucküberwachung.', true, 'Das Ölsystem ist aufwendig. Das ist ihr Nachteil.'],
  ['Im einfachen Gleitlager läuft die Welle bei jeder Drehzahl genau in der Mitte.', false, 'Ihre Lage ändert sich mit der Drehzahl. Zentriert wird sie erst im Mehrflächenlager.'],
  ['Ein Mehrflächenlager hält die Welle auch bei hoher Drehzahl in der Mitte.', true, 'Mehrere Schmierkeile drücken von allen Seiten auf die Welle.'],
  ['Wartungsfreie Gleitlager füllt man einmal im Jahr mit neuem Fett.', false, 'Wartungsfrei heisst: kein zusätzlicher Schmierstoff während der ganzen Lebensdauer.'],
];

/** Kunststoffe für Gleitlager, MW S. 119 (Aufgabe 4.2.1). */
const KUNSTSTOFF: [string, string][] = [['PA', 'Polyamid'], ['POM', 'Polyoxymethylen'], ['PTFE', 'Polytetrafluorethylen']];

type L = { t: B.Typ; nah: B.Typ[]; rad: 0 | 1; ax: 0 | 1 | 2; ein: string; grund: string };
const LAGER: L[] = [
  { t: 'rille', nah: ['schraeg', 'zylinder', 'axialrille'], rad: 0, ax: 2, ein: 'Elektromotor: mittlere Last, hohe Drehzahl', grund: 'Beide Ringe haben auf beiden Seiten eine Schulter. Axial trägt es aber nur wenig.' },
  { t: 'zylinder', nah: ['nadel', 'kegel', 'rille'], rad: 0, ax: 0, ein: 'Loslager im Getriebe: grosse Last quer zur Welle', grund: 'Ein Ring hat keine Borde. Er kann axial wandern.' },
  { t: 'kegel', nah: ['zylinder', 'schraeg', 'axialpendel'], rad: 0, ax: 1, ein: 'Radlager: grosse Last quer und längs, paarweise', grund: 'Die Laufbahn ist schräg. Sie stützt axial nur von einer Seite.' },
  { t: 'schraeg', nah: ['rille', 'kegel', 'axialrille'], rad: 0, ax: 1, ein: 'Hauptspindel: genau und schnell, paarweise verspannt', grund: 'Die Druckrichtung liegt schräg. Das Lager stützt axial nur von einer Seite.' },
  { t: 'axialrille', nah: ['rille', 'schraeg', 'axialpendel'], rad: 1, ax: 1, ein: 'Kranhaken: Last nur in Richtung der Achse', grund: 'Die Scheiben stehen quer zur Achse. Sie stützen nur in Achsrichtung.' },
];
const AX = ['keine', 'nur in eine Richtung', 'in beide Richtungen'];

/** Umlaufverhältnis, MW S. 123. u = Ring mit Umfangslast (0 innen, 1 aussen). */
const UMLAUF = [
  { t: 'Die Antriebswelle eines Förderbands dreht. Das Gehäuse steht still. Die Kraft zeigt immer nach unten.', u: 0 },
  { t: 'Die Welle eines Lüfters dreht im festen Lagerbock. Der Riemen zieht immer nach links.', u: 0 },
  { t: 'Eine Spannrolle dreht auf einer festen Achse. Der Riemen drückt immer von oben.', u: 1 },
  { t: 'Das Laufrad eines Wagens dreht auf einer festen Achse. Das Gewicht wirkt nach unten.', u: 1 },
] as const;

const bohrung = (k: number) => (k <= 3 ? [10, 12, 15, 17][k] : 5 * k);
const kz = (k: number) => String(k).padStart(2, '0');
/** Lagerart im Kurzzeichen (TB S. 273, DIN 623-1). */
const REIHE: [string, string, X[]][] = [
  ['62', 'Rillenkugellager', [['Schrägkugellager', 'Schrägkugellager beginnen mit 7.'], ['Kegelrollenlager', 'Kegelrollenlager beginnen mit 3.']]],
  ['63', 'Rillenkugellager', [['Axial-Rillenkugellager', 'Axial-Rillenkugellager beginnen mit 5.'], ['Zylinderrollenlager', 'Zylinderrollenlager beginnen mit N, zum Beispiel NU.']]],
  ['72', 'Schrägkugellager', [['Rillenkugellager', 'Rillenkugellager beginnen mit 6.'], ['Kegelrollenlager', 'Kegelrollenlager beginnen mit 3.']]],
  ['NU2', 'Zylinderrollenlager', [['Nadellager', 'Nadellager beginnen mit NA.'], ['Rillenkugellager', 'Rillenkugellager beginnen mit 6.']]],
];

export const KLAUSUR: Task[] = sauber([
  // 1) Belastungsrichtung (3 P), MW S. 116
  task({
    id: 'lak1', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 1: Belastungsrichtung bestimmen (3 P)',
    gen: () => ({ i: ord(3, 3, 3).map((r, g) => TEIL.findIndex((z) => z[1] === g) + r[0]), r: ord(3)[0] }),
    text: () => 'Lager teilt man nach der Belastungsrichtung ein. In welche Richtung wird das Lager bei diesen Bauteilen hauptsächlich belastet?',
    asks: (p) => p.r.map((x, n) => {
      const [name, a, grund] = TEIL[p.i[x]];
      return { kind: 'choice' as const, k: `${'abc'[n]}) ${name}`, opts: RICHTUNG, a, why: RICHTUNG.map((_, j) => (j === a ? undefined : grund)) };
    }),
    tipps: () => ['Radial heisst quer zur Achse, axial heisst längs zur Achse.', 'Suche zuerst die Drehachse. Zeichne dann die Kraft ein.'],
    loesung: (p) => p.r.map((x, n) => { const [name, a, grund] = TEIL[p.i[x]]; return `${'abc'[n]}) ${name}: ${RICHTUNG[a]}. ${grund}`; }),
  }),
  // 2) Gleitlager und Schmierung (4 P), MW S. 117–118
  task({
    id: 'lak2', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 2: Schmierung im Gleitlager (4 P)',
    gen: () => ({ i: vierAus(SCHMIERUNG) }),
    draw: () => M.wellenLage([0, 1, 2]),
    text: () => 'Das Bild zeigt ein Gleitlager: A im Stillstand, B bei kleiner und C bei grosser Drehzahl. Beurteilen Sie die Aussagen mit «richtig» oder «falsch».',
    asks: (p) => rfListe(SCHMIERUNG, p.i),
    tipps: () => ['Statisch: Eine Pumpe macht den Druck. Dynamisch: Die Bewegung macht den Druck.', 'Was passiert im ersten Moment, wenn die Welle losdreht?'],
    loesung: (p) => rfLoesung(SCHMIERUNG, p.i),
  }),
  // 3) Gleitwerkstoffe (3 P), MW S. 119, Aufgabe 4.2.1
  task({
    id: 'lak3', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 3: Werkstoffe für Gleitlager (3 P)',
    gen: () => ({ k: pick([0, 1, 2]), w: pick([0, 1]), o: ord(3, 3, 3) }),
    text: (p) => `a) Welche Reihe nennt nur geeignete Lagerwerkstoffe? b) Warum muss der Lagerwerkstoff weicher sein als die Welle? c) Für welchen Kunststoff steht die Abkürzung ${KUNSTSTOFF[p.k][0]}?`,
    asks: (p) => [
      W('a) Lagerwerkstoffe', p.o[0], ['Bronze, Sintermetall, Gusseisen', 'Bronze, PTFE, Messing'][p.w], [
        ['Bronze, Hartmetall, Glas', 'Hartmetall und Glas sind hart und spröde. Sie würden die Welle zerkratzen.'],
        ['Messing, gehärteter Stahl, Keramik', 'Gehärteter Stahl und Keramik sind härter als die Welle.'],
      ]),
      W('b) weicher als die Welle', p.o[1], 'So nützt sich das Lager ab und nicht die teure Welle.', [
        ['So nützt sich die Welle ab und nicht das teure Lager.', 'Umgekehrt: Das Gleitlager ist das Verschleissteil. Man kann es einfach ersetzen.'],
        ['So dehnt sich das Lager aus und klemmt die Welle fest.', 'Ein Gleitlager darf nicht klemmen. Es geht um den Verschleiss.'],
      ]),
      W(`c) ${KUNSTSTOFF[p.k][0]}`, p.o[2], KUNSTSTOFF[p.k][1], KUNSTSTOFF.filter((_, j) => j !== p.k).map(([a, b]) => [b, `${b} hat die Abkürzung ${a}.`] as X)),
    ],
    tipps: () => ['Geeignet sind Legierungen aus Kupfer, Zinn, Blei und Zink, dazu Gusseisen, Sintermetalle und einige Kunststoffe.', 'Welches Teil ersetzt man lieber: Buchse oder Welle?', 'PTFE kennt man auch von beschichteten Pfannen.'],
    loesung: (p) => [
      'a) Geeignet sind zum Beispiel Bronze, Messing, Gusseisen, Sintermetalle und Kunststoffe wie PA, POM oder PTFE.',
      'b) Das Gleitlager ist ein Verschleissteil. Es soll sich abnützen, damit die Welle ganz bleibt.',
      `c) ${KUNSTSTOFF[p.k][0]} = ${KUNSTSTOFF[p.k][1]}.`,
    ],
  }),
  // 4) Aufbau Wälzlager (2 P), MW S. 120
  task({
    id: 'lak4', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 4: Käfig und Reibung im Wälzlager (2 P)',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => M.aufbau(),
    text: () => 'Das Bild zeigt ein Rillenkugellager. a) Welche Nummer hat der Käfig, und was macht er? b) Warum läuft dieses Lager leichter an als ein Gleitlager?',
    asks: (p) => [
      W('a) Käfig', p.o[0], 'Nummer 5: Er verteilt die Kugeln gleichmässig am Umfang.', [
        ['Nummer 2: Er verteilt die Kugeln gleichmässig am Umfang.', 'Die Aufgabe stimmt, aber Nummer 2 ist der Dichtring.'],
        ['Nummer 5: Er überträgt die Kraft vom Ring auf die Welle.', 'Nummer 5 stimmt. Die Kraft übertragen aber die Kugeln.'],
      ]),
      W('b) Leichter Anlauf', p.o[1], 'Die Kugeln rollen. Rollreibung ist kleiner als Gleitreibung.', [
        ['Die Kugeln gleiten. Gleitreibung ist kleiner als Rollreibung.', 'Umgekehrt: Rollen braucht weniger Kraft als Gleiten.'],
        ['Die Kugeln schwimmen. Das Öl trägt sie schon im Stillstand.', 'So arbeitet ein hydrostatisches Gleitlager mit Pumpe.'],
      ]),
    ],
    tipps: () => ['Der Käfig liegt links und rechts der Kugel, aber innerhalb der Dichtringe.', 'Was passiert an der Berührstelle: Rollt oder gleitet es?'],
    loesung: () => ['a) Nummer 5. Der Käfig verteilt die Kugeln am Umfang. Sie berühren sich nicht.', 'b) Im Wälzlager entsteht Wälzreibung. Sie ist kleiner als die Reibung im Gleitlager. Darum läuft es reibungsarm an.'],
  }),
  // 5) Lager im Schnitt (4 P), MW S. 121, Aufgabe 4.2.2
  task({
    id: 'lak5', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 5: Lager benennen und Kräfte bestimmen (4 P)',
    gen: () => ({ i: pick([0, 1, 2, 3, 4]), o: ord(4, 3, 4) }),
    draw: (p) => B.lagerSchnitt(LAGER[p.i].t),
    loesungsbild: (p) => B.lagerSchnitt(LAGER[p.i].t, { kraefte: true, name: true }),
    text: () => 'Das Bild zeigt ein Wälzlager im Schnitt. a) Wie heisst es? b) Nimmt es Radialkräfte auf? c) Welche Axialkräfte nimmt es auf? d) Wo setzt man es ein?',
    asks: (p) => {
      const z = LAGER[p.i];
      return [
        W('a) Name', p.o[0], B.NAME[z.t], z.nah.map((x) => [B.NAME[x], `${B.NAME[x]}: ${B.MERKMAL[x]}.`] as X)),
        { kind: 'choice', k: 'b) Radialkräfte', opts: ['ja', 'nein'], a: z.rad, why: z.rad ? [z.grund, undefined] : [undefined, 'Die Ringe liegen übereinander. Sie tragen die Welle quer zur Achse.'] },
        W('c) Axialkräfte', p.o[1], AX[z.ax], AX.filter((_, j) => j !== z.ax).map((x) => [x, z.grund] as X)),
        W('d) Einsatz', p.o[2], z.ein, LAGER.filter((x) => x !== z).slice(0, 3).map((x) => [x.ein, `Dort passt das ${B.NAME[x.t]}.`] as X)),
      ];
    },
    tipps: () => ['Kugel oder Rolle? Liegt der Wälzkörper gerade oder schräg?', 'Drücke in Gedanken den Innenring nach links und nach rechts. Hält der andere Ring dagegen?', 'Stehen die Ringe übereinander oder liegen Scheiben nebeneinander?'],
    loesung: (p) => { const z = LAGER[p.i]; return [`a) ${B.NAME[z.t]}: ${B.MERKMAL[z.t]}.`, `b) ${z.rad ? 'Nein. Es trägt nur axial.' : 'Ja.'}`, `c) Axialkräfte: ${AX[z.ax]}. ${z.grund}`, `d) ${z.ein}.`]; },
  }),
  // 6) Fest- und Loslager (3 P), MW S. 121–122
  task({
    id: 'lak6', karte: 'klausur', stufe: 2, familie: 'waswaere', src: SRC,
    title: 'Klausur 6: Fest- und Loslager (3 P)',
    gen: () => ({ f: pick(['links', 'rechts'] as const), o: ord(3, 3, 3) }),
    draw: (p) => N.lagerung({ fest: p.f, innen: 'mutter', aussen: 'deckel', marken: 'AB' }),
    loesungsbild: (p) => N.lagerung({ fest: p.f, innen: 'mutter', aussen: 'deckel', marken: 'namen', loesung: true }),
    text: () => 'Die Welle im Bild wird im Betrieb warm. a) An welcher Stelle kann sich das Loslager verschieben? b) Welche Kräfte muss das Festlager aufnehmen? c) Was passiert, wenn beide Lager als Festlager eingebaut sind?',
    asks: (p) => {
      const lb = p.f === 'links' ? 'B' : 'A', fb = lb === 'A' ? 'B' : 'A';
      return [
        W('a) Verschiebung', p.o[0], `bei ${lb}, zwischen Aussenring und Gehäuse`, [
          [`bei ${lb}, zwischen Innenring und Welle`, 'Der Innenring ist mit Bund und Sicherungsring gehalten. Er wandert mit der Welle.'],
          [`bei ${fb}, zwischen Aussenring und Gehäuse`, `Bei ${fb} klemmt der Deckel den Aussenring fest. Das ist das Festlager.`],
        ]),
        W('b) Festlager', p.o[1], 'Radialkräfte und die ganze Axialkraft', [
          ['Radialkräfte und die halbe Axialkraft', 'Das Loslager nimmt keine Axialkraft auf. Es bleibt nichts zum Teilen.'],
          ['nur Axialkräfte, keine Radialkräfte', 'Beide Lager tragen die Welle auch radial.'],
        ]),
        W('c) Zwei Festlager', p.o[2], 'Die Welle verspannt sich, die Lager werden heiss.', [
          ['Die Welle bekommt Spiel, die Lager klappern laut.', 'Die warme Welle wird länger. Das gibt Druck, kein Spiel.'],
          ['Die Welle wird kürzer, die Lager bleiben entlastet.', 'Bei Wärme wird die Welle länger, nicht kürzer.'],
        ]),
      ];
    },
    tipps: () => ['Prüfe die Berührungsstellen: Welle – Innenring – Wälzkörper – Aussenring – Gehäuse.', 'Wo hat der Aussenring links und rechts Luft?', 'Eine warme Welle wird länger. Wohin kann sie?'],
    loesung: (p) => [
      `a) ${p.f === 'links' ? 'B' : 'A'} ist das Loslager. Sein Aussenring hat Spiel und gleitet in der Gehäusebohrung.`,
      'b) Das Festlager hält die Welle axial. Es nimmt Radialkräfte und die ganze Axialkraft auf. Das Loslager nimmt nur Radialkräfte auf.',
      'c) Die Welle dehnt sich und drückt die Lager gegeneinander. Reibung und Wärme steigen, die Lager gehen früh kaputt.',
    ],
  }),
  // 7) Angestellte und schwimmende Lagerung (3 P), MW S. 122
  task({
    id: 'lak7', karte: 'klausur', stufe: 3, familie: 'bild', src: SRC,
    title: 'Klausur 7: Angestellte und schwimmende Lagerung (3 P)',
    gen: () => ({ a: pick(['O', 'X'] as const), o: ord(3, 3) }),
    draw: (p) => B.anordnung(p.a, { frage: true }),
    loesungsbild: (p) => B.anordnung(p.a),
    text: () => 'Das Bild zeigt zwei Kegelrollenlager mit ihren Drucklinien. a) Wie heisst diese Anordnung? b) Welchen Vorteil hat eine grosse Stützbasis H? c) Was ist eine schwimmende Lagerung?',
    asks: (p) => [
      { kind: 'choice', k: 'a) Anordnung', opts: ['O-Anordnung', 'X-Anordnung'], a: p.a === 'O' ? 0 : 1, why: p.a === 'O' ? [undefined, 'Die Drucklinien laufen nach aussen auseinander.'] : ['Die Drucklinien laufen zwischen den Lagern zusammen.', undefined] },
      W('b) Grosse Stützbasis', p.o[0], 'Die Welle kippt weniger.', [
        ['Die Welle dreht schneller.', 'Die Stützbasis ändert die Drehzahl nicht. Sie wirkt wie breite Füsse.'],
        ['Die Welle bleibt kühler.', 'Die Wärme hängt von Reibung und Schmierung ab, nicht von H.'],
      ]),
      W('c) Schwimmende Lagerung', p.o[1], 'Beide Lager sind Loslager und haben etwas Spiel.', [
        ['Beide Lager sind Festlager und haben kein Spiel.', 'Dann würde sich die Welle bei Wärme verspannen.'],
        ['Beide Lager sind Gleitlager und laufen im Ölbad.', '«Schwimmend» meint das axiale Spiel, nicht das Öl.'],
      ]),
    ],
    tipps: () => ['Folge den gestrichelten Linien bis zur Achse.', 'Wer steht sicherer: mit breiten oder mit engen Füssen?', 'Kurze Wellen dürfen seitlich ein wenig verschieben.'],
    loesung: (p) => [
      `a) ${p.a}-Anordnung.`,
      'b) Bei grossem H kippt die Welle weniger. Die Stützbasis ist bei der O-Anordnung grösser als bei der X-Anordnung.',
      'c) Beide Lager sind Loslager mit kleinem Einbauspiel. Das passt für kurze Wellen. Die Montage ist schnell und günstig.',
    ],
  }),
  // 8) Umfangslast und Punktlast (3 P), MW S. 123, Aufgabe 4.2.4
  task({
    id: 'lak8', karte: 'klausur', stufe: 3, familie: 'begruenden', src: SRC,
    title: 'Klausur 8: Umfangslast und Punktlast (3 P)',
    gen: () => ({ i: pick([0, 1, 2, 3]), o: ord(3, 3) }),
    draw: () => M.umlauf(),
    text: (p) => `${UMLAUF[p.i].t} Das Bild zeigt die zwei möglichen Fälle A und B. a) Welcher Ring hat Umfangslast? b) Welche Passung bekommt der Ring mit Umfangslast? c) Was macht man, wenn die Lastrichtung häufig wechselt?`,
    asks: (p) => {
      const u = UMLAUF[p.i].u;
      return [
        { kind: 'choice', k: 'a) Umfangslast', opts: ['Innenring', 'Aussenring'], a: u, why: u ? ['Der Innenring steht still. Die Kraft trifft ihn immer an der gleichen Stelle: Punktlast.', undefined] : [undefined, 'Der Aussenring steht still. Die Kraft trifft ihn immer an der gleichen Stelle: Punktlast.'] },
        W('b) Passung', p.o[0], 'Übergangs- oder Übermasspassung', [
          ['Übergangs- oder Spielpassung', 'Diese Passung bekommt der Ring mit Punktlast.'],
          ['immer eine weite Spielpassung', 'Dann wandert der Ring auf seinem Sitz und wird selber zum Gleitlager.'],
        ]),
        W('c) Wechselnde Richtung', p.o[1], 'Beide Ringe bekommen eine Übergangspassung.', [
          ['Beide Ringe bekommen eine Spielpassung.', 'Dann würden beide Ringe auf ihrem Sitz wandern.'],
          ['Nur der Aussenring bekommt eine Spielpassung.', 'Die Last trifft jetzt beide Ringe von allen Seiten. Beide brauchen Halt.'],
        ]),
      ];
    },
    tipps: () => ['Welcher Ring dreht gegenüber der Kraft?', 'Der drehende Ring darf auf seinem Sitz nicht rutschen.', 'Beispiele für wechselnde Last: Elektromotoren, Pumpen, Getriebe.'],
    loesung: (p) => [
      `a) Fall ${UMLAUF[p.i].u ? 'A' : 'B'}: Der ${UMLAUF[p.i].u ? 'Aussenring' : 'Innenring'} dreht mit. Er hat Umfangslast, der andere Ring hat Punktlast.`,
      'b) Umfangslast: leichte Übergangs- oder Übermasspassung. Punktlast: leichte Übergangs- oder Spielpassung.',
      'c) Bei häufig wechselnder Lastrichtung kann man beide Ringe mit einer Übergangspassung einbauen.',
    ],
  }),
  // 9) Schmierung von Wälzlagern (3 P), MW S. 124, Aufgabe 4.2.5
  task({
    id: 'lak9', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 9: Schmierung von Wälzlagern (3 P)',
    gen: () => ({ i: ord(4)[0], o: ord(3) }),
    text: () => 'Ordnen Sie den Beschreibungen a) und b) die Schmierart zu. c) Was soll der Schmierstoff ausser der Schmierung noch tun?',
    asks: (p) => {
      const S: X[] = [['Fettschmierung', 'Bei kleiner bis mittlerer Drehzahl. Abgedichtete Lager sind ab Werk gefüllt.'], ['Ölbadschmierung', 'Das Öl steht bis zu den untersten Wälzkörpern. Sie verteilen es im Lager.'], ['Ölumlaufschmierung', 'Eine Pumpe fördert das Öl laufend zum Lager.'], ['Ölnebelschmierung', 'Druckluft zerstäubt das Öl und kühlt das Lager, auch bei sehr hoher Drehzahl.']];
      return [
        ...[0, 1].map((n) => ({ kind: 'choice' as const, k: `${'ab'[n]}) ${S[p.i[n]][1]}`, opts: S.map((x) => x[0]), a: p.i[n], why: S.map((x, j) => (j === p.i[n] ? undefined : `${x[0]}: ${x[1]}`)) })),
        W('c) Weitere Aufgaben', p.o[0], 'vor Rost und vor Schmutz schützen', [
          ['das Lagerspiel selbst einstellen', 'Das Spiel stellt man beim Einbau ein, zum Beispiel mit einer Nutmutter.'],
          ['die Ringe auf dem Sitz festhalten', 'Dafür sorgen Passung, Schulter und Sicherungsring.'],
        ]),
      ];
    },
    tipps: () => ['Achte auf die Wörter: Fett, Bad, Umlauf, Nebel.', 'Wo braucht es eine Pumpe, wo Druckluft?'],
    loesung: () => [
      'Fett: kleine und mittlere Drehzahl. Ölbad: Öl bis zu den unteren Wälzkörpern. Ölumlauf: mit Pumpe. Ölnebel: mit Druckluft, für sehr schnelle Lager.',
      'c) Der Schmierstoff soll auch vor Rost und Schmutz schützen.',
    ],
  }),
  // 10) Kurzzeichen (2 P), MW S. 125, Aufgabe 4.2.6
  task({
    id: 'lak10', karte: 'klausur', stufe: 1, familie: 'rechnen', src: `${SRC}; Kurzzeichen: TB S. 273`,
    title: 'Klausur 10: Kurzzeichen lesen (2 P)',
    gen: () => ({ r: pick([0, 1, 2, 3]), k: pick([2, 3, 4, 6, 7, 8, 9, 11, 12]), o: ord(3) }),
    draw: (p) => N.lagerKennung(`${REIHE[p.r][0]}${kz(p.k)}`),
    text: (p) => `Auf einem Wälzlager steht «${REIHE[p.r][0]}${kz(p.k)}». a) Welche Lagerart ist es? b) Welchen Bohrungsdurchmesser d hat es?`,
    asks: (p) => [
      W('a) Lagerart', p.o[0], REIHE[p.r][1], REIHE[p.r][2]),
      { k: 'b) d', unit: 'mm', v: bohrung(p.k), exakt: true },
    ],
    fehler: (p) => [p.k <= 3 ? { ask: 1, v: 5 * p.k, msg: 'Die Regel «mal 5» gilt erst ab Kennzahl 04. 02 heisst 15 mm, 03 heisst 17 mm.' } : { ask: 1, v: p.k, msg: 'Das ist erst die Kennzahl. Rechne noch mal 5.' }],
    tipps: () => ['Vorne steht die Lagerreihe, die zwei letzten Ziffern sind die Bohrungskennzahl.', 'Ab Kennzahl 04: d = 5 · Kennzahl. Für 00 bis 03 gibt es feste Werte.'],
    loesung: (p) => [
      'Formel ohne Zahlen: d = 5 · Kennzahl (ab 04)',
      `a) Reihe ${REIHE[p.r][0]}: ${REIHE[p.r][1]}.`,
      p.k <= 3 ? `b) Kennzahl ${kz(p.k)} ist ein fester Wert: d = ${bohrung(p.k)} mm.` : `b) d = 5 · Kennzahl = 5 · ${p.k} = ${bohrung(p.k)} mm.`,
    ],
  }),
]);
