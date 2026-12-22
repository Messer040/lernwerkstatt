// Lager im Schnitt: Training, Teil A (la84–la88): Lager in der Baugruppe erkennen, Kräfte beurteilen, Lager wählen.
// Eigene Situationen. Eignung und Kraftrichtung nach Tabellenbuch S. 280, Vergleich nach Machine World 4.2.
// Pfeile wie in la79–la82: Kraft auf die Welle.
import { task, type Task } from '../../../core/types';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { W, ord } from '../hilfe';
import * as T from './training-a-bilder';
import type { Dir, LTyp } from './training-a-bilder';

const TB = 'Tabellenbuch S. 280';
const MW = 'nach Machine World, Kap. 4.2.3';
const AB = ['A', 'B'];
const GEGEN: Record<Dir, Dir> = { l: 'r', r: 'l' };

const NAME: Record<LTyp, string> = {
  rille: 'Rillenkugellager', zylinder: 'Zylinderrollenlager', nadel: 'Nadellager', kegel: 'Kegelrollenlager',
  schraeg: 'Schrägkugellager', axialrille: 'Axial-Rillenkugellager', axialpendel: 'Axial-Pendelrollenlager',
};
const MERKMAL: Record<LTyp, string> = {
  rille: 'eine Kugel, Schultern links und rechts gleich hoch',
  zylinder: 'kurze Rolle parallel zur Achse, ein Ring ohne Borde',
  nadel: 'lange, dünne Rolle, sehr kleine Bauhöhe',
  kegel: 'Rolle leicht schräg und auf einer Seite dicker, Ringe um die Achse',
  schraeg: 'eine Kugel, jeder Ring nur auf einer Seite mit hoher Schulter',
  axialrille: 'Kugeln zwischen zwei Scheiben, die quer zur Achse stehen',
  axialpendel: 'Tonnenrollen stark schräg (hier 45°), Laufbahn der Gehäusescheibe kugelig',
};
/** Falsche Antworten: nahe Verwandte. */
const NAH: Record<LTyp, LTyp[]> = {
  rille: ['schraeg', 'zylinder', 'axialrille'],
  schraeg: ['rille', 'kegel', 'axialrille'],
  zylinder: ['nadel', 'kegel', 'rille'],
  nadel: ['zylinder', 'rille', 'kegel'],
  axialrille: ['rille', 'axialpendel', 'schraeg'],
  axialpendel: ['kegel', 'axialrille', 'zylinder'],
  kegel: ['axialpendel', 'schraeg', 'zylinder'],
};
const nameFrage = (k: string, o: number[], typ: LTyp) =>
  W(k, o, NAME[typ], NAH[typ].map((x) => [NAME[x], `${NAME[x]}: ${MERKMAL[x]}. Das siehst du hier nicht.`] as [string, string]));

// ---------- la84 ----------
const SPINDEL = {
  bohr: {
    text: 'Das Bild zeigt eine Bohrspindel im Schnitt. Unten sitzt das Werkzeug. Beim Bohren drückt die Vorschubkraft F die Spindel nach oben.',
    satz: 'Beim Bohren drückt F nach oben',
  },
  extruder: {
    text: 'Das Bild zeigt den Antrieb einer Kunststoffpresse (Extruder) im Schnitt. Rechts folgt die Förderschnecke. Der Kunststoff drückt die Welle mit der Kraft F nach links.',
    satz: 'Beim Pressen drückt F nach links',
  },
} as const;

// ---------- la85 ----------
const FUSS: { text: string; typ: LTyp; frGross: boolean; grund: string; falsch: [string, string][]; satz: string }[] = [
  {
    text: 'Die Säule eines Drehkrans steht unten auf dem Fusslager. Es trägt das ganze Gewicht mit der Last. Unter Last biegt sich die Säule und steht leicht schief. Die Seitenkraft hält zum grössten Teil das obere Halslager.',
    typ: 'axialpendel', frGross: false, grund: 'Hauptlast axial, und es gleicht die Schiefstellung aus',
    falsch: [['Hauptlast radial, und es gleicht die Schiefstellung aus', 'F_a ist der lange Pfeil: Die Hauptlast wirkt längs der Säule, also axial.'], ['Beide Kräfte gross, und die Achse bleibt genau gerade', 'Die Säule steht unter Last schief, und F_r ist klein.']],
    satz: 'Die kugelige Laufbahn lässt die Säule leicht schief stehen, ohne dass die Rollen an der Kante tragen.',
  },
  {
    text: 'Eine lange, senkrechte Wasserturbinenwelle steht auf dem Fusslager. Das Laufrad und das Wasser drücken sehr stark nach unten. Die lange Welle biegt sich ein wenig. Weiter oben führen Gleitlager die Welle seitlich.',
    typ: 'axialpendel', frGross: false, grund: 'Hauptlast axial, und es gleicht die Durchbiegung aus',
    falsch: [['Hauptlast radial, und es gleicht die Durchbiegung aus', 'F_a ist der lange Pfeil: Die Hauptlast wirkt längs der Welle, also axial.'], ['Beide Kräfte gross, und die Achse bleibt genau gerade', 'Die Welle biegt sich, und F_r ist klein.']],
    satz: 'Die kugelige Laufbahn gleicht den kleinen Winkelfehler der Welle aus.',
  },
  {
    text: 'Eine kurze, steife Frässpindel steht senkrecht. An dieser Lagerstelle sind die Seitenkraft und die Axialkraft beide gross. Die Spindel muss genau laufen. Oben hält ein zweites, gegengleich eingebautes Lager der gleichen Art dagegen.',
    typ: 'kegel', frGross: true, grund: 'Radial und axial gross, die Achse wird genau geführt',
    falsch: [['Nur axial gross, die Achse darf sich schief stellen', 'F_r ist auch ein langer Pfeil, und die Spindel muss genau laufen.'], ['Nur radial gross, die Welle darf axial verschieben', 'F_a ist auch gross. Die Spindel darf axial nicht wandern.']],
    satz: 'Das Kegelrollenlager trägt radial und axial sehr gut und führt die kurze Spindel genau.',
  },
  {
    text: 'Ein Kegelrad sitzt oben auf einer kurzen, steifen senkrechten Welle. Die Zahnkräfte drücken die Welle stark zur Seite und stark nach unten. Gehäuse und Welle fluchten genau. Oben hält ein zweites, gegengleich eingebautes Lager der gleichen Art dagegen.',
    typ: 'kegel', frGross: true, grund: 'Radial und axial gross, die Achse wird genau geführt',
    falsch: [['Nur axial gross, die Achse darf sich schief stellen', 'F_r ist auch ein langer Pfeil, und die Achse fluchtet genau.'], ['Nur radial gross, die Welle darf axial verschieben', 'F_a ist auch gross. Das Kegelrad muss axial genau stehen.']],
    satz: 'Das Kegelrollenlager trägt radial und axial sehr gut und hält das Kegelrad an seinem Platz.',
  },
];
const MERK85: Record<string, string> = {
  axialpendel: 'Rolle etwa 45° schräg, Gehäusescheibe mit kugeliger Laufbahn',
  kegel: 'Rolle steht steil und nur leicht schräg, Ringe um die Achse',
  zylinder: 'Rolle steht genau parallel zur Achse, ein Ring ganz ohne Borde',
};

// ---------- la86 ----------
interface P86 { art: 'offen' | 'quer' | 'gleich'; t: LTyp[]; i: number; fa: Dir; Fr: number; Fa: number; o: number[][] }
const seite = (d: Dir) => (d === 'l' ? 'links' : 'rechts');
const dirs86 = (p: P86): [Dir, Dir] => (p.art === 'gleich' ? [GEGEN[p.fa], GEGEN[p.fa]] : ['l', 'r']);
const typen86 = (p: P86): [LTyp, LTyp] => [p.t[0], p.t[1]];

// ---------- la87 ----------
interface Fall { text: string; r: 0 | 1 | 2 | 3; a: 0 | 1 | 2 | 3; beide?: boolean; typ: LTyp; falsch: [LTyp, boolean][]; nah: number; grund: 'gegen' | 'keineA' | 'keineR' | 'fest'; satz: string }
/** falsch: [Lager, gegen] – gegen = stützt axial die Gegenrichtung. nah = Index des Lagers, nach dem c) fragt. */
const FALL: Fall[] = [
  { text: 'Vorderrad eines Lastwagens: grosse Radialkraft und grosse Axialkraft. Gezeigt ist eines der zwei Lager, das zweite sitzt gegengleich.', r: 3, a: 3, typ: 'kegel', falsch: [['kegel', true], ['zylinder', false], ['axialrille', false]], nah: 0, grund: 'gegen', satz: 'Kegelrollen tragen radial und axial sehr gut, axial aber nur in eine Richtung.' },
  { text: 'Loslager einer langen Getriebewelle: grosse Radialkraft, keine Axialkraft. Beide Ringe sind geklemmt. Die Welle soll sich trotzdem im Lager dehnen können.', r: 3, a: 0, typ: 'zylinder', falsch: [['rille', false], ['axialrille', false], ['kegel', false]], nah: 0, grund: 'fest', satz: 'Der Innenring hat keine Borde. Er verschiebt sich mit der Welle unter den Rollen.' },
  { text: 'Druckstelle einer grossen Schiffswelle: sehr grosse Axialkraft und eine kleine Radialkraft. Die lange Welle biegt sich leicht.', r: 1, a: 3, typ: 'axialpendel', falsch: [['axialpendel', true], ['axialrille', false], ['zylinder', false]], nah: 1, grund: 'keineR', satz: 'Das Axial-Pendelrollenlager trägt axial sehr gut, radial ein wenig und gleicht Winkelfehler aus.' },
  { text: 'Reitstockspitze beim Zentrieren: grosse Axialkraft. Die Radialkraft übernimmt ein anderes Lager.', r: 0, a: 3, typ: 'axialrille', falsch: [['axialrille', true], ['zylinder', false], ['nadel', false]], nah: 2, grund: 'keineA', satz: 'Das Axial-Rillenkugellager trägt nur axial, und nur in eine Richtung.' },
  { text: 'Festlager in einem kleinen Elektromotor: mittlere Radialkraft und eine kleine Axialkraft, einmal nach links, einmal nach rechts. Es gibt kein zweites Lager, das axial hilft.', r: 2, a: 1, beide: true, typ: 'rille', falsch: [['schraeg', false], ['zylinder', false], ['axialrille', false]], nah: 1, grund: 'keineA', satz: 'Die Kugel liegt in zwei tiefen Rillen. Darum hält das Rillenkugellager axial beide Richtungen, aber nur kleinere Kräfte.' },
  { text: 'Schnelle Schleifspindel: mittlere Radialkraft und mittlere Axialkraft. Gezeigt ist eines der zwei Lager, das zweite sitzt gegengleich.', r: 2, a: 2, typ: 'schraeg', falsch: [['schraeg', true], ['zylinder', false], ['axialrille', false]], nah: 0, grund: 'gegen', satz: 'Beim Schrägkugellager läuft die Kraft schräg durch die Kugel. Es trägt radial und axial, axial nur in eine Richtung.' },
];
const GRUND = {
  gegen: 'Es stützt axial nur die Gegenrichtung',
  keineA: 'Es nimmt überhaupt keine Axialkraft auf',
  keineR: 'Es nimmt überhaupt keine Radialkraft auf',
  fest: 'Es hält die Welle axial beidseitig fest',
} as const;

// ---------- la88 ----------
type Thema = 'anlauf' | 'dreh' | 'wartung' | 'waerme' | 'stoss' | 'last';
const THEMA: Record<Thema, { besser: 'g' | 'r'; warum: string; falsch: [string, string][] }> = {
  anlauf: { besser: 'r', warum: 'Kugeln rollen sofort, die Buchse startet mit Mischreibung', falsch: [['In der Buchse trägt der Ölfilm die Welle schon im Stillstand', 'Das gilt nur mit einer Ölpumpe (hydrostatisch). Eine Bronzebuchse hat im Stillstand Metallkontakt.'], ['Kugeln gleiten am Anfang und rollen erst bei hoher Drehzahl', 'Kugeln rollen von der ersten Umdrehung an.']] },
  dreh: { besser: 'r', warum: 'Der Ölfilm in der Buchse hängt von der Drehzahl ab', falsch: [['Die Kugeln tragen erst ab einer hohen Drehzahl richtig', 'Kugeln tragen bei jeder Drehzahl, auch im Stillstand.'], ['Die Buchse trägt bei jeder Drehzahl genau gleich gut', 'Bei kleiner Drehzahl reisst der Ölfilm ab. Dann gibt es Mischreibung.']] },
  wartung: { besser: 'r', warum: 'Das abgedichtete Lager hat Fett für die ganze Lebensdauer', falsch: [['Massive Bronze schmiert sich selbst, ganz ohne Fett und Öl', 'Selbstschmierend ist z. B. ölgetränkte Sinterbronze. Die massive Buchse braucht Schmierstoff von aussen.'], ['Kugeln brauchen keinen Schmierstoff, weil sie nur rollen', 'Auch Wälzlager brauchen Schmierstoff. Beim abgedichteten Lager ist er schon drin.']] },
  waerme: { besser: 'r', warum: 'Wälzreibung ist kleiner als Gleitreibung', falsch: [['Gleitreibung ist kleiner als Wälzreibung', 'Umgekehrt: Rollen braucht weniger Kraft als Gleiten.'], ['Bronze leitet Wärme und reibt darum nicht', 'Bronze leitet die Wärme weg, aber sie entsteht trotzdem durch Reibung.']] },
  stoss: { besser: 'g', warum: 'Fläche und Schmierfilm dämpfen, Kugeln geben den Stoss weiter', falsch: [['Die Kugeln federn wie Gummi und schlucken den harten Stoss', 'Kugeln sind aus hartem Stahl. Sie geben Stösse weiter und können Dellen in die Rille drücken.'], ['Bronze ist härter als Wälzlagerstahl und hält darum mehr aus', 'Bronze ist weicher. Sie dämpft, weil die Last auf einer Fläche mit Schmierfilm liegt.']] },
  last: { besser: 'g', warum: 'Die Buchse trägt auf der Fläche, eine Kugel fast im Punkt', falsch: [['Viele Kugeln tragen zusammen auf einer grösseren Fläche', 'Jede Kugel berührt den Ring nur fast punktförmig. Zusammen ist das viel weniger Fläche.'], ['Die Buchse trägt mehr, weil Bronze fester ist als Stahl', 'Bronze ist weicher als Wälzlagerstahl. Entscheidend ist die Berührungsfläche.']] },
};
const ANW: { name: string; text: string; wahl: 'g' | 'r'; zeilen: [Thema, string][]; grund: string }[] = [
  { name: 'Tragrolle im Förderband', text: 'Für die Tragrolle eines Förderbands stehen zwei Lager zur Wahl. Am wichtigsten sind der leichte Anlauf und keine Wartung.', wahl: 'r',
    zeilen: [['anlauf', 'startet und stoppt dauernd'], ['dreh', 'Bandgeschwindigkeit wechselt oft'], ['wartung', 'niemand kann nachschmieren'], ['stoss', 'Kisten fallen hart auf das Band'], ['waerme', 'Lager soll kühl bleiben']],
    grund: 'Anlauf und Wartung sind hier am wichtigsten. Beides spricht für das Rillenkugellager.' },
  { name: 'Lüfter mit Drehzahlregler', text: 'Für einen Lüfter mit Drehzahlregler stehen zwei Lager zur Wahl. Am wichtigsten sind der Lauf bei jeder Drehzahl und keine Wartung.', wahl: 'r',
    zeilen: [['dreh', 'läuft langsam und schnell'], ['wartung', 'hängt unter der Hallendecke'], ['waerme', 'läuft Tag und Nacht'], ['anlauf', 'der schwache Motor muss ihn starten'], ['stoss', 'Schwingungen sollen gedämpft werden']],
    grund: 'Drehzahländerung und Wartung sind hier am wichtigsten. Beides spricht für das Rillenkugellager.' },
  { name: 'Löffelgelenk am Bagger', text: 'Für das Gelenk am Baggerlöffel stehen zwei Lager zur Wahl. Der Bolzen schwenkt nur langsam und wird jeden Tag abgeschmiert. Am wichtigsten sind harte Stösse und grosse Kraft bei wenig Platz.', wahl: 'g',
    zeilen: [['stoss', 'der Löffel schlägt hart auf'], ['last', 'grosse Kraft, wenig Platz'], ['wartung', 'tägliches Schmieren soll wegfallen'], ['anlauf', 'Gelenk soll leicht losschwenken'], ['waerme', 'Lager soll kühl bleiben']],
    grund: 'Stösse und grosse Kraft sind hier am wichtigsten. Beides spricht für die Bronzebuchse. Geschmiert wird ohnehin jeden Tag.' },
  { name: 'Kniehebel einer Presse', text: 'Für die Bolzen im Kniehebel einer Presse stehen zwei Lager zur Wahl. Eine Zentralschmierung ist vorhanden. Am wichtigsten sind harte Stösse und grosse Kraft bei wenig Platz.', wahl: 'g',
    zeilen: [['last', 'grosse Presskraft, kleiner Bolzen'], ['stoss', 'jeder Hub ist ein Schlag'], ['anlauf', 'der Hebel startet bei jedem Hub neu'], ['dreh', 'Hubzahl wird oft geändert'], ['wartung', 'Schmieren soll wegfallen']],
    grund: 'Stösse und grosse Kraft sind hier am wichtigsten. Beides spricht für die Bronzebuchse. Den Schmierstoff liefert die Zentralschmierung.' },
];
const GR = { g: 'Bronzebuchse', r: 'Rillenkugellager' } as const;
const tabelle = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const andere = (x: 'g' | 'r') => (x === 'g' ? 'r' : 'g');

export const TRAINING_A: Task[] = [
  task({
    id: 'la84', karte: 'schnitt', stufe: 2, familie: 'bild', src: `${MW}; Anwendungen: ${TB}`,
    title: 'Drei Lager in einer Maschine erkennen',
    gen: () => {
      const art = pick(['bohr', 'extruder'] as const);
      const typen: [LTyp, LTyp, LTyp] = [pick(['rille', 'schraeg'] as const), art === 'bohr' ? 'axialrille' : 'axialpendel', pick(['zylinder', 'nadel'] as const)];
      return { art, typen, nr: mischen([1, 2, 3]), o: ord(4, 4, 4, 3) };
    },
    draw: (p) => T.spindel(p),
    text: (p) => `${SPINDEL[p.art].text} a) bis c) Wie heissen die Lager 1, 2 und 3? d) Welches Lager nimmt die Kraft F auf?`,
    asks: (p) => {
      const typ = (n: number) => p.typen[p.nr.indexOf(n)];
      const ax = p.nr[1];
      return [
        ...[1, 2, 3].map((n) => nameFrage(`${'abc'[n - 1]}) Lager ${n}`, p.o[n - 1], typ(n))),
        W('d) Kraft F trägt', p.o[3], `Lager ${ax}`, [1, 2, 3].filter((n) => n !== ax).map((n) => [`Lager ${n}`,
          typ(n) === 'zylinder' || typ(n) === 'nadel' ? 'Ein Ring hat keine Borde. Dieses Lager nimmt keine Axialkraft auf.'
            : 'Zwischen Aussenring und Deckel ist ein Spalt. In Richtung von F stützt dieses Lager darum nicht, nur in die Gegenrichtung.'] as [string, string])),
      ];
    },
    tipps: () => ['Schau zuerst den Wälzkörper an: Kugel oder Rolle? Kurz, lang oder schräg?', 'Stehen zwei Scheiben quer zur Achse? Dann ist es ein Axiallager.', 'Zu d): Die Welle hat einen dicken Bund. Verfolge die Kraft: Welle, Bund, Scheibe, Wälzkörper, Scheibe, Gehäuse.'],
    loesung: (p) => [
      ...[1, 2, 3].map((n) => { const x = p.typen[p.nr.indexOf(n)]; return `${'abc'[n - 1]}) Lager ${n}: ${NAME[x]}. Merkmal: ${MERKMAL[x]}.`; }),
      `d) Lager ${p.nr[1]}. ${SPINDEL[p.art].satz}. Der Bund drückt auf die Wellenscheibe, die Wälzkörper geben die Kraft an die Gehäusescheibe und das Gehäuse weiter.`,
      `Lager ${p.nr[2]} trägt nur radial. Lager ${p.nr[0]} trägt radial und hält die Welle axial nur in die Gegenrichtung. Zum Deckel hat sein Aussenring einen Spalt.`,
    ],
    loesungsbild: (p) => T.spindel({ ...p, legende: [1, 2, 3].map((n) => `${n}  ${NAME[p.typen[p.nr.indexOf(n)]]}`) }),
  }),
  task({
    id: 'la85', karte: 'schnitt', stufe: 3, familie: 'begruenden', src: `Eignung und Anwendung: ${TB}`,
    title: 'Fusslager: Vorschlag A oder B?',
    gen: () => ({ i: rng(0, FUSS.length - 1, 1), t: mischen<LTyp>(['axialpendel', 'kegel']), o: ord(4, 4, 3, 2, 3) }),
    draw: (p) => T.fusslager([p.t[0], p.t[1]], FUSS[p.i].frGross),
    text: (p) => `${FUSS[p.i].text} Zwei Lager sind vorgeschlagen (lange Pfeile = grosse Kraft). a) und b) Wie heissen die Lager A und B? c) Woran erkennst du Lager A? d) Welcher Vorschlag passt? e) Warum?`,
    asks: (p) => {
      const f = FUSS[p.i], r = p.t.indexOf(f.typ);
      const namen: LTyp[] = ['axialpendel', 'kegel', 'schraeg', 'axialrille'];
      const n = (k: string, o: number[], x: LTyp) => W(k, o, NAME[x], namen.filter((y) => y !== x).map((y) => [NAME[y], `${NAME[y]}: ${MERKMAL[y]}. Das siehst du hier nicht.`] as [string, string]));
      return [
        n('a) Lager A', p.o[0], p.t[0]), n('b) Lager B', p.o[1], p.t[1]),
        W('c) Merkmal von A', p.o[2], MERK85[p.t[0]], [p.t[1], 'zylinder' as LTyp].map((y) => [MERK85[y], `Das passt zum ${NAME[y]}.`] as [string, string])),
        W('d) Es passt', p.o[3], `Lager ${AB[r]}`, [[`Lager ${AB[1 - r]}`, `Das ist das ${NAME[p.t[1 - r]]}. Vergleiche die Länge der zwei Pfeile und lies, ob die Achse schief stehen kann.`]]),
        W('e) Grund', p.o[4], f.grund, f.falsch),
      ];
    },
    tipps: () => ['Wie schräg steht die Rolle: nur wenig oder etwa 45°?', 'Vergleiche die Laufbahnen: gerade (Kegel) oder ein Stück einer Kugel?', 'Welche Kraft ist gross? Kann sich die Achse schief stellen? Pendellager gleichen das aus.'],
    loesung: (p) => {
      const f = FUSS[p.i], r = p.t.indexOf(f.typ);
      return [
        `a) A: ${NAME[p.t[0]]}. b) B: ${NAME[p.t[1]]}.`,
        `c) Lager A: ${MERK85[p.t[0]]}. Lager B: ${MERK85[p.t[1]]}.`,
        `d) Lager ${AB[r]}, das ${NAME[f.typ]}.`,
        `e) ${f.grund}. ${f.satz}`,
        'Tabellenbuch S. 280: Axial-Pendelrollenlager axial sehr gut, radial nur eingeschränkt. Kegelrollenlager radial und axial sehr gut.',
      ];
    },
    loesungsbild: (p) => T.fusslager([p.t[0], p.t[1]], FUSS[p.i].frGross, [NAME[p.t[0]], NAME[p.t[1]]], p.t.indexOf(FUSS[p.i].typ)),
  }),
  task<P86>({
    id: 'la86', karte: 'schnitt', stufe: 3, familie: 'fehler', src: `Kraftaufnahme: ${TB}`,
    title: 'Falsches Lager: Welche Kraft hält niemand?',
    gen: () => {
      const art = pick(['offen', 'quer', 'gleich'] as const), i = rng(0, 1, 1);
      const roll = () => pick(['zylinder', 'nadel'] as LTyp[]);
      const t: LTyp[] = art === 'gleich' ? ['kegel', 'kegel'] : [roll(), roll()];
      if (art === 'quer') t[i] = 'axialrille';
      const fa: Dir = art === 'quer' ? (i ? 'r' : 'l') : pick(['l', 'r'] as const);
      return { art, t, i, fa, Fr: rng(3, 8, 0.5), Fa: art === 'offen' ? rng(0.4, 0.8, 0.1) : rng(2, 4, 0.5), o: ord(4, 3, 4) };
    },
    draw: (p) => T.radwelle({ typen: typen86(p), dirs: dirs86(p), fa: p.fa }),
    text: (p) => `${{
      offen: `Ein Rad dreht mit seiner Welle in zwei Lagern. Auf das Rad wirken F_r = ${fmt(p.Fr)} kN und F_a = ${fmt(p.Fa)} kN.`,
      quer: `Eine Riemenscheibe zieht die Welle quer mit F_r = ${fmt(p.Fr)} kN. Dazu kommt längs der Welle F_a = ${fmt(p.Fa)} kN, immer nach ${seite(p.fa)}.`,
      gleich: `Ein schrägverzahntes Zahnrad belastet die Welle mit F_r = ${fmt(p.Fr)} kN und F_a = ${fmt(p.Fa)} kN. Wechselt der Drehsinn, wirkt F_a in die andere Richtung. Das Bild zeigt F_a nach ${seite(p.fa)}.`,
    }[p.art]} In dieser Lagerung steckt ein Fehler. a) Welche Kraft wird nicht gehalten? b) Was passiert im Betrieb? c) Wie behebst du den Fehler mit einer Änderung?`,
    asks: (p) => {
      const X = AB[p.i], Y = AB[1 - p.i], ax = p.art !== 'quer', s = seite(p.fa);
      const rad = (l: string) => `Die Radialkraft am Lager ${l}`;
      const a = ax
        ? W('a) nicht gehalten', p.o[0], 'Die Axialkraft auf die Welle', [
          [rad('A'), `Lager A ist ein ${NAME[p.t[0]]}. Es trägt radial sehr gut.`],
          [rad('B'), `Lager B ist ein ${NAME[p.t[1]]}. Es trägt radial sehr gut.`],
          ['Keine, beide Lager genügen', p.art === 'offen' ? 'Schau die Borde an: Kann ein Innenring die Rollen axial mitnehmen?' : `Prüfe die Richtung: Welches Lager stützt die Welle nach ${s}?`],
        ])
        : W('a) nicht gehalten', p.o[0], rad(X), [
          [rad(Y), `Lager ${Y} ist ein ${NAME[p.t[1 - p.i]]}. Es trägt radial sehr gut.`],
          ['Die Axialkraft auf die Welle', `Lager ${X} ist ein Axiallager. Es stützt die Welle nach ${s}.`],
          ['Keine, beide Lager genügen', `Lager ${X} besteht aus zwei Scheiben. Was hält die Welle dort quer zur Achse?`],
        ]);
      const b = p.art === 'offen'
        ? W('b) Folge', p.o[1], `Die Welle wandert nach ${s}`, [[`Die Welle sinkt bei Lager ${X} ab`, 'Beide Lager tragen die Radialkraft. Die Welle sinkt nicht ab.'], ['Die Welle klemmt in beiden Lagern', 'Sie klemmt nicht. Die glatten Innenringe rutschen axial frei unter den Rollen.']])
        : p.art === 'quer'
          ? W('b) Folge', p.o[1], `Die Welle weicht bei Lager ${X} quer aus`, [[`Die Welle weicht bei Lager ${Y} quer aus`, `Lager ${Y} trägt radial. Dort bleibt die Welle in der Mitte.`], [`Die Welle wandert immer weiter nach ${s}`, `In diese Richtung stützt Lager ${X} die Welle.`]])
          : W('b) Folge', p.o[1], 'Die Rollen heben von einer Laufbahn ab', [['Die Rollen verkanten durch die Radialkraft', 'Die Radialkraft tragen beide Lager gut. Das Problem ist die Axialkraft.'], ['Die Rollen werden zu stark angedrückt', `Umgekehrt: F_a schiebt die Innenringe nach ${s}, weg von den Aussenringen.`]]);
      const c = p.art === 'offen'
        ? W('c) Änderung', p.o[2], `Lager ${X} durch ein Rillenkugellager ersetzen`, [
          [`Lager ${X} durch ein Axial-Rillenkugellager ersetzen`, `Dann trägt bei ${X} niemand mehr die Radialkraft.`],
          [`Lager ${X} durch ein breiteres Zylinderrollenlager ersetzen`, 'Breiter heisst nur mehr Radialkraft. Der Innenring ohne Borde rutscht weiter.'],
          ['Die Deckel an beiden Lagern stärker anziehen', 'Die Ringe sind schon geklemmt. Verschoben wird zwischen Innenring und Rollen.'],
        ])
        : p.art === 'quer'
          ? W('c) Änderung', p.o[2], `Neben Lager ${X} ein Nadellager dazu einbauen`, [
            [`Lager ${X} durch ein Nadellager ersetzen`, 'Dann ist F_r gehalten, aber F_a nicht mehr.'],
            [`Neben Lager ${X} ein zweites Axiallager einbauen`, 'Auch zwei Axiallager tragen keine Radialkraft.'],
            [`Lager ${X} umdrehen und wieder einbauen`, 'Umgedreht stützt es axial die falsche Seite, und radial trägt es immer noch nicht.'],
          ])
          : W('c) Änderung', p.o[2], 'Ein Kegelrollenlager umdrehen, sodass sie gegengleich sitzen', [
            ['Beide Kegelrollenlager umdrehen, sodass sie gleich herum sitzen', 'Dann ist diese Richtung gehalten, die andere aber nicht. F_a wechselt mit dem Drehsinn.'],
            ['Ein Kegelrollenlager durch ein Zylinderrollenlager ersetzen', 'Das Zylinderrollenlager trägt gar keine Axialkraft. Die Richtung fehlt immer noch.'],
            ['Beide Kegelrollenlager durch breitere der gleichen Art ersetzen', 'Die Grösse stimmt schon. Falsch ist die Richtung, in die sie stützen.'],
          ]);
      return [a, b, c];
    },
    tipps: (p) => ['Gehe Lager für Lager durch: Trägt es radial? Trägt es axial, und in welche Richtung?', 'Schiebe die Welle in Gedanken in Pfeilrichtung. Was stösst irgendwo an?', p.art === 'quer' ? 'Zwei Scheiben quer zur Achse stützen nur längs zur Achse.' : p.art === 'offen' ? 'Schau, welcher Ring keine Borde hat.' : 'Ein Kegelrollenlager stützt axial nur in eine Richtung.'],
    loesung: (p) => {
      const X = AB[p.i], Y = AB[1 - p.i], s = seite(p.fa);
      if (p.art === 'offen') return [
        `Lager A: ${NAME[p.t[0]]}. Lager B: ${NAME[p.t[1]]}. Beide tragen nur radial.`,
        'a) Die Axialkraft F_a hält niemand. Der Innenring hat keine Borde.',
        `b) Die Welle wandert mit den Innenringen nach ${s}, bis das Rad am Gehäuse streift.`,
        `c) Lager ${X} durch ein Rillenkugellager ersetzen. Es wird das Festlager und trägt F_r und die kleine F_a. Lager ${Y} bleibt das Loslager.`,
      ];
      if (p.art === 'quer') return [
        `Lager ${X}: Axial-Rillenkugellager, trägt nur F_a. Lager ${Y}: ${NAME[p.t[1 - p.i]]}, trägt nur F_r.`,
        `a) Am Lager ${X} hält niemand die Radialkraft.`,
        `b) Die Welle weicht bei ${X} quer aus. Die Kugeln laufen aus der Mitte der Rille und werden zerstört.`,
        `c) Bei ${X} zusätzlich ein Radiallager einbauen, z. B. ein Nadellager. Dann trägt jedes Lager seine Kraft.`,
      ];
      return [
        `Beide Kegelrollenlager stützen die Welle nur nach ${seite(GEGEN[p.fa])}. Radial tragen beide gut.`,
        `a) F_a nach ${s} hält niemand.`,
        `b) F_a schiebt die Innenringe nach ${s}. Die Rollen heben ab, die Welle hat axial Spiel.`,
        'c) Ein Lager umdrehen. Dann sitzen sie gegengleich, und jedes hält eine Richtung. Das Bild zeigt eine mögliche Lösung (X-Anordnung). Das Spiel stellt man beim Einbau ein.',
      ];
    },
    loesungsbild: (p) => {
      if (p.art === 'quer') {
        const u: [string, string] = p.i ? ['trägt nur F_r', 'trägt nur F_a'] : ['trägt nur F_a', 'trägt nur F_r'];
        return T.radwelle({ typen: typen86(p), dirs: dirs86(p), fa: p.fa, unter: u });
      }
      if (p.art === 'offen') {
        const t = [...p.t]; t[p.i] = 'rille';
        const u: [string, string] = p.i ? ['trägt F_r', 'trägt F_r und F_a'] : ['trägt F_r und F_a', 'trägt F_r'];
        return T.radwelle({ typen: [t[0], t[1]], dirs: ['l', 'r'], fa: p.fa, unter: u });
      }
      return T.radwelle({ typen: ['kegel', 'kegel'], dirs: ['l', 'r'], fa: p.fa, unter: ['F_r und F_a nach links', 'F_r und F_a nach rechts'] });
    },
  }),
  task({
    id: 'la87', karte: 'schnitt', stufe: 2, familie: 'umgekehrt', src: `Kraftaufnahme: ${TB}`,
    title: 'Kräfte gegeben: Welcher Schnitt passt?',
    gen: () => {
      const i = rng(0, FALL.length - 1, 1);
      return { i, d: pick(['l', 'r'] as Dir[]), r: mischen([0, 1, 2, 3]), o: ord(4, 4) };
    },
    draw: (p) => T.kraftUndSchnitte(...bild87(p)),
    text: (p) => `${FALL[p.i].text} Oben im Bild siehst du die Kräfte auf die Welle (langer Pfeil = grosse Kraft). a) Welches Lager A bis D passt? b) Wie heisst es? c) Warum passt Lager ${'ABCD'[p.r.indexOf(FALL[p.i].nah + 1)]} nicht?`,
    asks: (p) => {
      const f = FALL[p.i];
      const why = (n: number): string | undefined => {
        if (n === 0) return undefined;
        const [typ, gegen] = f.falsch[n - 1];
        const fest = f.grund === 'fest';
        if (gegen) return `Das ist auch ein ${NAME[typ]}, aber gespiegelt. Es stützt axial die Gegenrichtung.`;
        if (typ === 'zylinder' || typ === 'nadel') return `${NAME[typ]}: Ein Ring hat keine Borde. Es nimmt keine Axialkraft auf.`;
        if (typ === 'axialrille') return `${NAME[typ]}: Die Scheiben stützen nur längs zur Achse. Die Radialkraft hält es nicht.`;
        if (typ === 'schraeg') return `${NAME[typ]}: Es stützt axial nur in eine Richtung. Die Kraft kommt hier von beiden Seiten.`;
        return fest ? `${NAME[typ]}: Seine Ringe lassen sich nicht frei gegeneinander verschieben. Die Welle kann sich im Lager nicht dehnen.` : undefined;
      };
      return [
        { kind: 'choice' as const, k: 'a) Es passt', opts: ['A', 'B', 'C', 'D'].map((x) => `Lager ${x}`), a: p.r.indexOf(0), why: p.r.map(why) },
        nameFrage('b) Name', p.o[0], f.typ),
        W(`c) Lager ${'ABCD'[p.r.indexOf(f.nah + 1)]}`, p.o[1], GRUND[f.grund], (Object.keys(GRUND) as (keyof typeof GRUND)[]).filter((g) => g !== f.grund).map((g) => [GRUND[g], `Schau das Lager nochmals an: Es ist ein ${NAME[f.falsch[f.nah][0]]}. ${WEG[f.falsch[f.nah][0]]}`] as [string, string])),
      ];
    },
    tipps: () => ['Lies zuerst die Pfeile: Gibt es eine Radialkraft? Gibt es eine Axialkraft, und in welche Richtung?', 'Streiche alle Lager, die eine der Kräfte gar nicht aufnehmen.', 'Sehen zwei Lager gleich aus? Dann schiebe die Welle in Pfeilrichtung: Wo drückt die Wellenschulter den Wälzkörper gegen das Gehäuse?'],
    loesung: (p) => {
      const f = FALL[p.i];
      return [
        `a) und b) Lager ${'ABCD'[p.r.indexOf(0)]}, ein ${NAME[f.typ]}. ${f.satz}`,
        `c) Lager ${'ABCD'[p.r.indexOf(f.nah + 1)]} ist ein ${NAME[f.falsch[f.nah][0]]}. ${GRUND[f.grund]}.`,
        `Die anderen: ${f.falsch.map((x, i) => [x, i] as const).filter(([, i]) => i !== f.nah).map(([x, i]) => `${'ABCD'[p.r.indexOf(i + 1)]} = ${NAME[x[0]]}${x[1] ? ' (Gegenrichtung)' : ''}`).join(', ')}.`,
      ];
    },
    loesungsbild: (p) => T.kraftUndSchnitte(...bild87(p), p.r.indexOf(0)),
  }),
  task({
    id: 'la88', karte: 'schnitt', stufe: 3, familie: 'fehler', src: 'nach Machine World, Aufgabe 4.2.12 und Kap. 4.2.2',
    title: 'Bronzebuchse oder Kugellager für diese Maschine?',
    gen: () => {
      const i = rng(0, ANW.length - 1, 1);
      return { i, r: mischen([0, 1, 2, 3, 4]), f: rng(0, 4, 1), o: ord(3, 2, 3) };
    },
    draw: () => T.buchseOderKugel(),
    text: (p) => {
      const a = ANW[p.i];
      const z = p.r.map((j, n) => {
        const [th, was] = a.zeilen[j], w = THEMA[th].besser;
        return [String(n + 1), was, GR[n === p.f ? andere(w) : w]];
      });
      return `${a.text} Zur Wahl stehen eine Buchse aus massiver Bronze mit Schmierung und ein abgedichtetes Rillenkugellager (2RS). Nico hat für jede Bedingung notiert, welches Lager besser ist. <b>Eine Zeile ist falsch.</b>${tabelle(['Zeile', a.name, 'Nico: besser ist'], z)}a) Welche Zeile ist falsch? b) Warum? c) Welches Lager wählst du für diese Maschine? d) Welchen Nachteil nimmst du dafür in Kauf?`;
    },
    asks: (p) => {
      const a = ANW[p.i], th = THEMA[a.zeilen[p.r[p.f]][0]];
      return [
        { kind: 'choice' as const, k: 'a) falsche Zeile', opts: [1, 2, 3, 4, 5].map((n) => `Zeile ${n}`), a: p.f, why: p.r.map((j, n) => (n === p.f ? undefined : `Diese Zeile stimmt: ${THEMA[a.zeilen[j][0]].warum}.`)) },
        W('b) Grund', p.o[0], th.warum, th.falsch),
        W('c) Wahl', p.o[1], GR[a.wahl], [[GR[andere(a.wahl)], a.grund]]),
        a.wahl === 'r'
          ? W('d) Nachteil', p.o[2], 'Stösse werden schlecht gedämpft', [['Das Lager läuft nur schwer an', 'Der hohe Anlaufwiderstand gehört zur Bronzebuchse.'], ['Man muss oft nachschmieren', 'Das abgedichtete Lager ist auf Lebensdauer geschmiert.']])
          : W('d) Nachteil', p.o[2], 'Man muss regelmässig nachschmieren', [['Stösse werden schlecht gedämpft', 'Dämpfen ist gerade die Stärke der Buchse.'], ['Es braucht rundum viel mehr Platz', 'Die Buchse ist dünn. Mehr Platz braucht das Kugellager, wie im Bild.']]),
      ];
    },
    tipps: () => ['Buchse: Die Welle gleitet, die ganze Fläche trägt, ein Schmierfilm liegt dazwischen.', 'Kugellager: Kugeln rollen, wenig Reibung, das Fett ist schon drin.', 'Zu c): Zähle nicht einfach die Zeilen. Entscheidend ist, was für diese Maschine am wichtigsten ist.'],
    loesung: (p) => {
      const a = ANW[p.i], [th, was] = a.zeilen[p.r[p.f]];
      return [
        `a) Zeile ${p.f + 1} («${was}»). Besser ist hier: ${GR[THEMA[th].besser]}.`,
        `b) ${THEMA[th].warum}.`,
        `c) ${GR[a.wahl]}. ${a.grund}`,
        a.wahl === 'r' ? 'd) Nachteil: Das Kugellager dämpft Stösse schlecht. Kugeln und Ringe sind hart.' : 'd) Nachteil: Die Buchse muss regelmässig geschmiert werden, und sie läuft schwerer an.',
        `Die richtige Tabelle: ${p.r.map((j, n) => `Zeile ${n + 1} ${GR[THEMA[a.zeilen[j][0]].besser]}`).join(', ')}.`,
      ];
    },
  }),
];

/** Kurzer Hinweis zum Lager, nach dem c) in la87 fragt. */
const WEG: Record<LTyp, string> = {
  rille: 'Die Kugel liegt in zwei Rillen und stützt axial links und rechts.',
  zylinder: 'Ein Ring hat keine Borde, die Rolle liegt parallel zur Achse.',
  nadel: 'Der Innenring hat keine Borde, die Nadel liegt parallel zur Achse.',
  kegel: 'Es trägt radial gut. Prüfe, in welche Richtung die schräge Rolle stützt.',
  schraeg: 'Es trägt radial gut. Prüfe, auf welcher Seite die hohen Schultern sitzen.',
  axialrille: 'Die Scheiben stehen quer zur Achse und stützen nur längs zur Achse.',
  axialpendel: 'Prüfe, auf welcher Seite die Wellenscheibe sitzt.',
};
/** Kräfte und die vier Felder in gezeigter Reihenfolge. */
function bild87(p: { i: number; d: Dir; r: number[] }): [Parameters<typeof T.kraftUndSchnitte>[0], T.Feld[]] {
  const f = FALL[p.i];
  const felder: T.Feld[] = [{ typ: f.typ, dir: p.d }, ...f.falsch.map(([typ, gegen]) => ({ typ, dir: gegen ? GEGEN[p.d] : p.d }))];
  return [{ r: f.r, a: f.a, ri: f.beide ? 'b' : p.d }, p.r.map((n) => felder[n])];
}
