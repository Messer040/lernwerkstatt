// Aufgaben zum Kapitel Glühen und Härten (nach Buch, Wiederholungsfragen 1–7, und eigene Aufgaben).
import { task, type Fehler, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import * as B from '../bilder';
import { GLUEH_ARTEN, GLUEHEN, gse, gsk, haertetemp, pos, wahl, type Gluehen } from '../daten';

const SRC = 'nach Buch Wiederholung';
const name = (g: Gluehen) => GLUEHEN[g].name;
/** Fehlwerte nur, wenn sie weit genug vom richtigen Wert weg sind. */
const weit = (richtig: number, fe: Fehler[]) => fe.filter((x) => Math.abs(x.v - richtig) > richtig * 0.035);

export const AUFGABEN: Task[] = [
  // ------------------------------------------------------------ Glühen
  task({
    id: 'h1', karte: 'gluehen', stufe: 1, familie: 'begruenden', src: `${SRC} 1`,
    title: 'Welche Glühverfahren gibt es?',
    gen: () => ({ p: pos() }),
    text: () => 'Welche Liste nennt nur Glühverfahren?',
    asks: (p) => [wahl('Glühverfahren', [
      'Spannungsarm-, Rekristallisations-, Weich-, Normal- und Diffusionsglühen',
      'Spannungsarm-, Weich-, Normalglühen, Härten und Anlassen',
      'Normal-, Weich-, Diffusionsglühen, Nitrieren und Aufkohlen',
      'Rekristallisations-, Weich-, Normalglühen, Vergüten und Abschrecken',
    ], [
      '',
      'Härten und Anlassen sind keine Glühverfahren. Beim Härten wird abgeschreckt.',
      'Nitrieren und Aufkohlen verändern die Randschicht chemisch. Das ist kein Glühen.',
      'Vergüten = Härten + Anlassen. Abschrecken ist ein Schritt beim Härten.',
    ], p.p % 4)],
    tipps: () => ['Beim Glühen wird langsam abgekühlt, nie abgeschreckt.', 'Es sind fünf Verfahren.', 'Alle Namen enden auf «-glühen».'],
    loesung: () => ['Spannungsarmglühen, Rekristallisationsglühen, Weichglühen, Normalglühen, Diffusionsglühen.', 'Sie unterscheiden sich durch Glühtemperatur und Glühdauer.'],
  }),

  task({
    id: 'h2', karte: 'gluehen', stufe: 1, familie: 'bild',
    title: 'Welcher Bereich ist markiert?',
    gen: () => ({ g: pick(['weich', 'normal', 'diffusion', 'spannung'] as Gluehen[]), p: pos() }),
    draw: (p) => B.fec({ baender: ['spannung', 'weich', 'normal', 'diffusion'], frage: p.g }),
    text: () => 'Im Fe-C-Diagramm ist ein Temperaturbereich kräftig markiert. Zu welchem Glühverfahren gehört er?',
    asks: (p) => {
      const richtig = p.g === 'spannung' ? 'Spannungsarm- oder Rekristallisationsglühen' : name(p.g);
      const alle: [string, string][] = [
        ['Weichglühen', 'Weichglühen liegt knapp um die Linie PSK (ca. 680–750 °C).'],
        ['Normalglühen', 'Normalglühen folgt der Linie GSK, ca. 30–50 °C darüber.'],
        ['Diffusionsglühen', 'Diffusionsglühen liegt ganz oben, über 1050 °C.'],
        ['Spannungsarm- oder Rekristallisationsglühen', 'Diese beiden liegen tief, unter PSK, ca. 550–650 °C.'],
      ];
      const andere = alle.filter(([n]) => n !== richtig);
      return [wahl('Verfahren', [richtig, ...andere.map((a) => a[0])], ['', ...andere.map((a) => a[1])], p.p % 4)];
    },
    tipps: () => ['Liegt der Bereich unter oder über der Linie PSK (723 °C)?', 'Folgt er der schrägen Linie GS? Dann hängt er vom Kohlenstoffgehalt ab.', 'Ganz oben: Diffusion. Schräg über GSK: Normal. Um PSK: Weich. Tief unten: Spannungsarm, Rekristallisation.'],
    loesung: (p) => [`${p.g === 'spannung' ? 'Spannungsarm- oder Rekristallisationsglühen' : name(p.g)}: ${GLUEHEN[p.g].bereich}.`],
  }),

  task({
    id: 'h3', karte: 'gluehen', stufe: 2, familie: 'umgekehrt',
    title: 'Ziel gegeben, Verfahren gesucht',
    gen: () => ({ g: pick(GLUEH_ARTEN), p: pos() }),
    draw: () => B.fec({ baender: ['spannung', 'weich', 'normal', 'diffusion'] }),
    text: (p) => `Ein Werkstück soll so behandelt werden: ${GLUEHEN[p.g].zweck} Welches Glühverfahren wählst du?`,
    asks: (p) => {
      const andere = GLUEH_ARTEN.filter((x) => x !== p.g);
      return [wahl('Verfahren', [name(p.g), ...andere.map(name)], ['', ...andere.map((x) => `${name(x)}: ${GLUEHEN[x].zweck}`)], p.p)];
    },
    tipps: () => ['Was soll sich ändern: Spannungen, Korngrösse, Härte oder Verteilung der Elemente?', 'Feine Körner = Normalglühen. Weich und spanbar = Weichglühen.', 'Spannungen weg = Spannungsarmglühen. Kaltverformt = Rekristallisation. Seigerungen = Diffusion.'],
    loesung: (p) => [`${name(p.g)} (${GLUEHEN[p.g].bereich}).`],
  }),

  task({
    id: 'h4', karte: 'gluehen', stufe: 1, familie: 'bild', src: `${SRC} 2`,
    title: 'Grobkörniges Gefüge beseitigen',
    gen: () => ({ p: pos() }),
    draw: () => B.gefuege({ frage: true }),
    text: () => 'Das Gefüge links ist grobkörnig. Mit welchem Verfahren wird es wieder feinkörnig?',
    asks: (p) => [wahl('Verfahren', ['Normalglühen', 'Weichglühen', 'Spannungsarmglühen', 'Diffusionsglühen'], [
      '', 'Weichglühen macht den Zementit kugelig und den Stahl weich. Die Körner werden nicht feiner.',
      'Spannungsarmglühen liegt unter PSK. Das Gefüge wandelt sich nicht um.',
      'Diffusionsglühen ist sehr heiss und lang. Die Körner werden dabei eher gröber.',
    ], p.p % 4)],
    tipps: () => ['Das Gefüge muss sich ganz neu bilden.', 'Dazu muss der Stahl über GSK, also ganz in den Austenit.', 'Man sagt auch «Rückfeinen».'],
    loesung: () => ['Normalglühen: ca. 30–50 °C über GSK, dann langsam an Luft abkühlen.', 'Fachwort: Rückfeinen.'],
  }),

  task({
    id: 'h5', karte: 'gluehen', stufe: 2, familie: 'rechnen',
    title: 'Normalglühtemperatur bestimmen',
    gen: () => ({ c: pick([0.15, 0.2, 0.3, 0.35, 0.45, 0.6]) }),
    draw: (p) => B.fec({ baender: ['normal'], c: p.c }),
    text: (p) => `Ein unlegierter Stahl hat ${l(`C = ${fmt(p.c, 2)} %`)}. Die Linie GS liegt bei diesem Gehalt bei ${gsk(p.c)} °C. Auf welche Temperatur glühst du ihn ungefähr zum Normalglühen? Nimm die Mitte des Bereichs (40 °C über GSK).`,
    asks: (p) => [{ k: 'ϑ', unit: '°C', v: haertetemp(p.c), tol: 0.02 }],
    fehler: (p) => weit(haertetemp(p.c), [
      { ask: 0, v: gsk(p.c), msg: 'Das ist die Linie GS selbst. Normalglühen liegt 30–50 °C darüber.' },
      { ask: 0, v: 763, msg: 'Du hast PSK + 40 °C genommen. Unter 0,8 % C zählt die schräge Linie GS.' },
    ]),
    tipps: () => ['Normalglühen: knapp über GSK.', 'Lies GS beim Kohlenstoffgehalt ab.', 'ϑ = GS + 40 °C.'],
    loesung: (p) => [eq(`ϑ = ${gsk(p.c)} °C + 40 °C = ${haertetemp(p.c)} °C`), 'Bereich: 30–50 °C über GSK.'],
  }),

  task({
    id: 'h6', karte: 'gluehen', stufe: 2, familie: 'begruenden', src: `${SRC} 1`,
    title: 'Wodurch unterscheiden sich die Glühverfahren?',
    gen: () => ({ p: pos() }),
    text: () => 'Alle Glühverfahren erwärmen den Stahl und kühlen ihn langsam ab. Wodurch unterscheiden sie sich?',
    asks: (p) => [wahl('Unterschied', [
      'durch Glühtemperatur und Glühdauer',
      'durch das Abschreckmittel',
      'durch den Kohlenstoffgehalt nach dem Glühen',
      'durch die Anlasstemperatur danach',
    ], ['', 'Beim Glühen wird nicht abgeschreckt.', 'Glühen ändert den Kohlenstoffgehalt nicht. Das tut das Aufkohlen.', 'Anlassen gehört zum Härten und Vergüten.'], p.p % 4)],
    tipps: () => ['Schau ins Fe-C-Diagramm: Die Bereiche liegen verschieden hoch.', 'Diffusionsglühen dauert viele Stunden.', 'Temperatur und Zeit.'],
    loesung: () => ['Die Verfahren unterscheiden sich durch die Glühtemperatur und die Glühdauer.'],
  }),

  // ------------------------------------------------------------ Härten
  task({
    id: 'h7', karte: 'haerten', stufe: 1, familie: 'begruenden', src: `${SRC} 3`,
    title: 'Arbeitsgänge beim Härten',
    gen: () => ({ p: pos() }),
    draw: () => B.verlauf('haerten'),
    text: () => 'In welcher Reihenfolge laufen die Arbeitsgänge beim Härten ab?',
    asks: (p) => [wahl('Reihenfolge', [
      'Erwärmen → Halten → Abschrecken → Anlassen',
      'Erwärmen → Abschrecken → Halten → Anlassen',
      'Erwärmen → Halten → Anlassen → Abschrecken',
      'Anlassen → Erwärmen → Halten → Abschrecken',
    ], [
      '', 'Halten kommt vor dem Abschrecken. Erst muss der ganze Querschnitt Härtetemperatur haben.',
      'Anlassen kommt nach dem Abschrecken. Es baut die Sprödigkeit ab.',
      'Anlassen vor dem Härten bringt nichts. Es folgt immer am Schluss.',
    ], p.p % 4)],
    tipps: () => ['Zuerst muss der Stahl heiss werden und ganz durchwärmen.', 'Dann schnell abkühlen.', 'Zum Schluss mässig erwärmen gegen die Sprödigkeit.'],
    loesung: () => ['Erwärmen, Halten auf Härtetemperatur, Abschrecken, Anlassen.'],
  }),

  task({
    id: 'h8', karte: 'haerten', stufe: 1, familie: 'bild',
    title: 'Abschnitt im Temperaturverlauf benennen',
    gen: () => ({ s: pick(B.verlaufSegmente('haerten')), p: pos() }),
    draw: (p) => B.verlauf('haerten', { frage: p.s }),
    text: () => 'Wie heisst der rot markierte Abschnitt?',
    asks: (p) => {
      const alle = B.verlaufSegmente('haerten');
      const andere = alle.filter((x) => x !== p.s);
      const why: Record<string, string> = {
        Erwärmen: 'Erwärmen ist der Anstieg ganz am Anfang.',
        Halten: 'Halten ist die waagrechte Linie auf Härtetemperatur.',
        Abschrecken: 'Abschrecken ist der fast senkrechte Abfall.',
        Anlassen: 'Anlassen ist der kleine Buckel am Schluss.',
      };
      return [wahl('Abschnitt', [p.s, ...andere], ['', ...andere.map((x) => why[x])], p.p % 4)];
    },
    tipps: () => ['Steigt, bleibt gleich oder fällt die Kurve?', 'Ein sehr steiler Abfall heisst: sehr schnell abkühlen.', 'Der Buckel am Schluss liegt viel tiefer als die Härtetemperatur.'],
    loesung: (p) => [`${p.s}.`, 'Ablauf: Erwärmen, Halten, Abschrecken, Anlassen.'],
  }),

  task({
    id: 'h9', karte: 'haerten', stufe: 2, familie: 'rechnen', src: `${SRC} 5`,
    title: 'Härtetemperatur bestimmen',
    gen: () => ({ c: pick([0.2, 0.3, 0.35, 0.45, 0.5, 0.6, 0.7, 1.0, 1.2]) }),
    draw: (p) => B.fec({ baender: ['haerten'], c: p.c }),
    text: (p) => `Ein unlegierter Stahl hat ${l(`C = ${fmt(p.c, 2)} %`)}. Bestimme die Härtetemperatur mit dem Fe-C-Diagramm.`,
    asks: (p) => [{ k: 'ϑ_H', unit: '°C', v: haertetemp(p.c), tol: 0.03 }],
    fehler: (p) => weit(haertetemp(p.c), [
      { ask: 0, v: gsk(p.c), msg: 'Das ist die Linie GSK. Die Härtetemperatur liegt rund 40 °C darüber.' },
      ...(p.c > 0.8 ? [{ ask: 0, v: gse(p.c) + 40, msg: 'Über 0,8 % C gilt nicht die Linie SE, sondern SK (723 °C). Sonst wird zu viel Zementit gelöst.' }] : []),
      ...(p.c < 0.8 ? [{ ask: 0, v: 763, msg: 'Du hast PSK + 40 °C genommen. Unter 0,8 % C gilt die schräge Linie GS.' }] : []),
    ]),
    tipps: () => ['Regel: rund 40 °C über der Linie GSK.', 'Unter 0,8 % C: Linie GS. Ab 0,8 % C: Linie SK bei 723 °C.', `ϑ_H = ϑ_GSK + 40 °C`],
    loesung: (p) => [p.c < 0.8 ? `Linie GS bei ${fmt(p.c, 2)} %: ca. ${gsk(p.c)} °C.` : 'Über 0,8 % C gilt die Linie SK: 723 °C.', eq(`ϑ_H ≈ ${gsk(p.c)} °C + 40 °C = ${haertetemp(p.c)} °C`), 'Abgelesene Werte dürfen etwas abweichen (± 20 °C).'],
    loesungsbild: (p) => B.fec({ baender: ['haerten'], c: p.c, zeigeH: true }),
  }),

  task({
    id: 'h10', karte: 'haerten', stufe: 2, familie: 'umgekehrt',
    title: 'Von der Härtetemperatur zum Stahl',
    gen: () => ({ c: pick([0.2, 0.4, 0.6]), p: pos() }),
    draw: () => B.fec({ baender: ['haerten'] }),
    text: (p) => `Ein unlegierter Stahl wird bei rund ${haertetemp(p.c)} °C gehärtet. Welchen Kohlenstoffgehalt hat er ungefähr?`,
    asks: (p) => {
      const alle = [0.2, 0.4, 0.6, 1.2].filter((x) => x !== p.c);
      return [wahl('C-Gehalt', [`${fmt(p.c, 1)} %`, ...alle.map((x) => `${fmt(x, 1)} %`)],
        ['', ...alle.map((x) => `Bei ${fmt(x, 1)} % C liegt die Härtetemperatur bei rund ${haertetemp(x)} °C.`)], p.p % 4)];
    },
    tipps: () => ['Zieh 40 °C ab. Dann hast du die Linie GS.', 'Suche diese Temperatur auf der Linie GS.', 'Lies unten den Kohlenstoffgehalt ab.'],
    loesung: (p) => [eq(`ϑ_GS = ${haertetemp(p.c)} °C − 40 °C = ${gsk(p.c)} °C`), `Auf der Linie GS gehört das zu C ≈ ${fmt(p.c, 1)} %.`],
  }),

  task({
    id: 'h11', karte: 'haerten', stufe: 1, familie: 'begruenden', src: `${SRC} 4`,
    title: 'Gefüge nach dem Abschrecken',
    gen: () => ({ p: pos() }),
    text: () => 'Ein Stahl wird von der Härtetemperatur abgeschreckt. Welches Gefüge entsteht?',
    asks: (p) => [wahl('Gefüge', ['Martensit', 'Perlit', 'Austenit', 'Ferrit'], [
      '', 'Perlit entsteht beim langsamen Abkühlen.', 'Austenit liegt bei Härtetemperatur vor. Beim Abschrecken wandelt er sich um.', 'Ferrit ist weich. Er entsteht beim langsamen Abkühlen.',
    ], p.p % 4)],
    tipps: () => ['Der Kohlenstoff hat keine Zeit, aus dem Gitter herauszuwandern.', 'Es entsteht ein feinnadeliges, sehr hartes Gefüge.', 'Je mehr davon, desto härter der Stahl.'],
    loesung: () => ['Martensit: feinnadelig und sehr hart.', 'Je höher der Martensitanteil, desto härter ist der Stahl.'],
  }),

  task({
    id: 'h12', karte: 'haerten', stufe: 2, familie: 'waswaere',
    title: 'Härtetemperatur viel zu hoch',
    gen: () => ({ p: pos() }),
    draw: () => B.fec({ baender: ['haerten'], c: 0.45, zeigeH: true }),
    text: () => 'Ein Lernender härtet C45 nicht bei 815 °C, sondern bei 1000 °C. Was ist die Folge?',
    asks: (p) => [wahl('Folge', [
      'Grobes Korn, sprödes Gefüge, mehr Verzug und Rissgefahr',
      'Der Stahl wird gar nicht hart',
      'Der Stahl wird weicher und gut spanbar',
      'Es passiert nichts, heisser ist immer besser',
    ], [
      '', 'Hart wird er schon, denn er ist ganz im Austenit. Aber das Korn wächst.',
      'Weich und spanbar macht das Weichglühen bei ca. 700 °C.',
      'Zu heiss lässt die Körner wachsen. Das schadet.',
    ], p.p % 4)],
    tipps: () => ['Was passiert mit Körnern bei zu hoher Temperatur?', 'Grobe Körner machen den Stahl spröde.', 'Grössere Temperaturdifferenz beim Abschrecken = mehr Spannungen.'],
    loesung: () => ['Überhitzen: Das Korn wird grob. Der Stahl wird spröde.', 'Die grössere Temperaturdifferenz erhöht Verzug und Rissgefahr.'],
  }),

  task({
    id: 'h13', karte: 'haerten', stufe: 2, familie: 'begruenden',
    title: 'Warum anlassen?',
    gen: () => ({ p: pos() }),
    draw: () => B.verlauf('haerten', { frage: 'Anlassen' }),
    text: () => 'Warum wird ein Werkstück nach dem Abschrecken angelassen?',
    asks: (p) => [wahl('Grund', [
      'Es baut Spannungen und Sprödigkeit ab. Die Zähigkeit steigt, die Härte sinkt etwas.',
      'Es macht den Stahl noch härter.',
      'Es macht das Gefüge feinkörnig.',
      'Es bringt Kohlenstoff in die Randschicht.',
    ], [
      '', 'Anlassen senkt die Härte etwas. Dafür bricht das Teil nicht mehr so leicht.',
      'Feinkörnig wird das Gefüge beim Normalglühen.',
      'Das ist das Aufkohlen beim Einsatzhärten.',
    ], p.p % 4)],
    tipps: () => ['Martensit ist sehr hart, aber auch spröde.', 'Ein Hammer darf nicht splittern.', 'Etwas Härte abgeben, dafür Zähigkeit gewinnen.'],
    loesung: () => ['Anlassen baut Spannungen ab und vermindert die Sprödigkeit.', 'Die Zähigkeit steigt, die Härte sinkt etwas.'],
  }),

  // ------------------------------------------------------------ Abschrecken und Verzug
  task({
    id: 'h14', karte: 'abschrecken', stufe: 1, familie: 'begruenden', src: `${SRC} 6`,
    title: 'Abschreckmittel: stark und mild',
    gen: () => ({ p: pos(), q: pos() }),
    text: () => 'Abschreckmittel sind Wasser, Öle, Emulsionen, Warmbäder (Salzschmelzen) und bewegte Luft. a) Welches schreckt am stärksten ab? b) Welches am mildesten?',
    asks: (p) => [
      wahl('a) am stärksten', ['Wasser', 'Öl', 'Salzschmelze', 'bewegte Luft'], ['', 'Öl schreckt milder ab als Wasser.', 'Ein Warmbad ist mild.', 'Luft ist am mildesten.'], p.p % 4),
      wahl('b) am mildesten', ['bewegte Luft', 'Wasser', 'Öl', 'Wasser-Polymer-Emulsion'], ['', 'Wasser ist am stärksten.', 'Öl ist milder als Wasser, aber stärker als Luft.', 'Emulsionen liegen zwischen Wasser und Öl.'], p.q % 4),
    ],
    tipps: () => ['Welches Mittel nimmt am schnellsten Wärme auf?', 'Wasser kühlt eine heisse Hand viel schneller als Luft.', 'Wasser stark, Luft mild.'],
    loesung: () => ['a) Wasser, b) bewegte Luft.', 'Reihenfolge ungefähr: Wasser, Emulsionen, Öl, Warmbad, Luft.'],
  }),

  task({
    id: 'h15', karte: 'abschrecken', stufe: 2, familie: 'waswaere',
    title: 'Mildes statt starkes Abschreckmittel',
    gen: () => ({ p: pos() }),
    text: () => 'Ein unlegierter Stahl braucht Wasser zum Härten. Jemand schreckt ihn an bewegter Luft ab. Was passiert?',
    asks: (p) => [wahl('Folge', [
      'Er wird kaum hart, weil sich zu wenig Martensit bildet.',
      'Er wird härter als mit Wasser.',
      'Er bekommt mehr Härterisse.',
      'Er wird grobkörnig.',
    ], [
      '', 'Langsamer abkühlen gibt weniger Martensit, also weniger Härte.',
      'Mild abschrecken gibt eher weniger Risse.',
      'Grobes Korn kommt von zu hoher Temperatur, nicht vom Abschreckmittel.',
    ], p.p % 4)],
    tipps: () => ['Martensit braucht schnelles Abkühlen.', 'Luft kühlt viel langsamer als Wasser.', 'Unlegierte Stähle brauchen schroffes Abschrecken.'],
    loesung: () => ['Die Abkühlung ist zu langsam. Es bildet sich wenig Martensit, viel Perlit.', 'Der Stahl wird kaum hart. Legierte Stähle kann man milder abschrecken.'],
  }),

  task({
    id: 'h16', karte: 'abschrecken', stufe: 2, familie: 'bild', src: `${SRC} 7`,
    title: 'Härteverzug: welche Phase?',
    gen: () => ({ ph: pick([1, 2] as const), p: pos() }),
    draw: (p) => B.verzug(p.ph),
    text: () => 'Das Bild zeigt den Querschnitt eines Drehteils beim Abschrecken. Was geschieht in dieser Phase?',
    asks: (p) => {
      const a = 'Phase 1: Der Rand will schrumpfen. Der heisse Kern behindert ihn.';
      const b = 'Phase 2: Der Kern will schrumpfen. Der starre, kalte Rand behindert ihn.';
      const opts = p.ph === 1 ? [a, b] : [b, a];
      return [wahl('Phase', [...opts, 'Der Kern wird zuerst kalt und drückt den Rand nach aussen.', 'Rand und Kern kühlen gleich schnell ab. Es entstehen keine Spannungen.'], [
        '', p.ph === 1 ? 'Hier ist der Kern noch gross und heiss. Das ist der Anfang.' : 'Hier ist der Kern schon klein. Das ist später.',
        'Der Rand wird zuerst kalt, er ist ja im Wasser.', 'Dann gäbe es keinen Verzug.',
      ], p.p % 4)];
    },
    tipps: () => ['Was wird beim Eintauchen zuerst kalt?', 'Kaltes Material zieht sich zusammen.', 'Wie gross ist der heisse Kern im Bild?'],
    loesung: (p) => [p.ph === 1 ? 'Phase 1: Die abgeschreckte Randzone zieht sich zusammen. Der heisse Kern hat noch seine Grösse und behindert sie. Es entstehen Spannungen im Rand.' : 'Phase 2: Der Kern kühlt ab und will schrumpfen. Der kalte, starre Rand behindert ihn.', 'Folge: Spannungen zwischen Rand und Kern, Härteverzug oder sogar Härterisse.'],
  }),

  task({
    id: 'h17', karte: 'abschrecken', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: Notizen zum Härteverzug',
    gen: () => ({ p: pos() }),
    draw: () => B.verzug(1),
    text: () => 'Ein Kollege hat notiert: 1) Härteverzug entsteht durch das schroffe Abkühlen. 2) In Phase 1 zieht sich der Rand zusammen. 3) In Phase 2 behindert der heisse Kern den Rand. 4) Verzug kann bis zu Härterissen führen. Welche Notiz ist falsch?',
    asks: (p) => [wahl('Falsch', ['Notiz 3', 'Notiz 1', 'Notiz 2', 'Notiz 4'], [
      '', 'Stimmt: Der Temperaturunterschied zwischen Rand und Kern ist die Ursache.', 'Stimmt: Der Rand kühlt zuerst ab.', 'Stimmt: Zu grosse Spannungen reissen das Teil.',
    ], p.p % 4)],
    tipps: () => ['Was ist in Phase 2 schon kalt?', 'In Phase 2 kühlt der Kern ab.', 'Der starre Rand behindert den Kern, nicht umgekehrt.'],
    loesung: () => ['Notiz 3 ist falsch. In Phase 2 will der Kern schrumpfen. Der starre, kalte Rand behindert ihn.', 'Hinweis: Im Buch steht zweimal «Phase 1». Der zweite Absatz ist Phase 2.'],
  }),

  task({
    id: 'h18', karte: 'abschrecken', stufe: 3, familie: 'begruenden',
    title: 'Weniger Härteverzug',
    gen: () => ({ p: pos() }),
    text: () => 'Wie kann man den Härteverzug bei einem Drehteil verkleinern?',
    asks: (p) => [wahl('Massnahme', [
      'Milder abschrecken (z. B. Öl, Warmbad) und einen legierten Stahl wählen',
      'Höher erwärmen, damit es schneller geht',
      'In kaltes Wasser werfen und nicht bewegen',
      'Das Anlassen weglassen',
    ], [
      '', 'Höhere Temperatur gibt grösseren Temperaturunterschied und grobes Korn.', 'Schroffes Abschrecken ist die Ursache des Verzugs.', 'Ohne Anlassen bleiben die Spannungen im Teil.',
    ], p.p % 4)],
    tipps: () => ['Ursache: grosser Unterschied zwischen Rand und Kern.', 'Kleinerer Unterschied = langsamer abkühlen.', 'Legierte Stähle werden auch bei mildem Abschrecken hart.'],
    loesung: () => ['Milder abschrecken verkleinert den Temperaturunterschied zwischen Rand und Kern.', 'Legierte Stähle härten auch in Öl oder Luft. Danach anlassen baut Spannungen ab.'],
  }),
];

