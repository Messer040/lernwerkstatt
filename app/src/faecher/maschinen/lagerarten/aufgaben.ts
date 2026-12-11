// Aufgaben «Lagerarten» (Maschinentechnik). Stil der Klausur 2 «Lager» (3. Sem.): Wissensfragen, Lager im Schnitt, Fest- und Loslager.
// Eigene Formulierungen. Lehrer-Lösungen aus der korrigierten Klausur als Massstab (privat: unterlagen/pruefungen/).
import { task, type Task } from '../../../core/types';
import { pick, rng } from '../../../core/zahl';
import { eq } from '../../../core/text';
import { reihen, wahl, type P } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import * as N from './bilder-abgleich';

const SRC = 'im Stil der Klausur 2 «Lager», 3. Sem.';

// Kraftaufnahme in Worten (für Auswahlfragen)
const KR_TEXT = {
  nurRadial: 'Nur radiale Kräfte',
  nurAxial: 'Nur axiale Kräfte, keine radialen',
  beides1: 'Radial und axial, axial nur in eine Richtung',
  beides2: 'Radial und axial, axial in beide Richtungen',
};
const krKlasse = (t: B.Typ): keyof typeof KR_TEXT => {
  const k = B.KRAFT[t];
  if (k.a === 0) return 'nurRadial';
  if (k.r === 0) return 'nurAxial';
  return k.beide ? 'beides2' : 'beides1';
};
const KR_WHY: Record<keyof typeof KR_TEXT, string> = {
  nurRadial: 'Ein Ring ist glatt (ohne Bord). Er kann axial verschieben, darum geht keine Axialkraft durch.',
  nurAxial: 'Die Scheiben stehen quer zur Achse. Sie stützen nur in Achsrichtung.',
  beides1: 'Die Laufbahn ist schräg. Die Drucklinie geht schräg durch, aber nur von einer Seite.',
  beides2: 'Rillen oder Borde an beiden Ringen stützen von beiden Seiten.',
};

/** Ähnliche Lager als falsche Antworten (nahe Verwandte). */
const VERWANDT: Record<B.Typ, B.Typ[]> = {
  rille: ['schraeg', 'axialrille', 'zylinder'],
  zylinder: ['nadel', 'kegel', 'rille'],
  nadel: ['zylinder', 'kegel', 'rille'],
  kegel: ['zylinder', 'schraeg', 'axialpendel'],
  schraeg: ['rille', 'kegel', 'axialrille'],
  pendelrolle: ['kegel', 'zylinder', 'axialpendel'],
  axialrille: ['rille', 'schraeg', 'axialpendel'],
  axialpendel: ['kegel', 'pendelrolle', 'axialrille'],
};

const verwandt = (t: B.Typ): [string, string][] => VERWANDT[t].map((x) => [B.NAME[x], `Das wäre das ${B.NAME[x]}: ${B.MERKMAL[x]}.`]);

// Bohrungskennzahl
const bohrung = (k: number) => (k <= 3 ? [10, 12, 15, 17][k] : k * 5);

export const AUFGABEN: Task[] = [
  // ================= Karte einteilung =================
  task<P>({
    id: 'la1', karte: 'einteilung', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Lager nach der Kraftrichtung einteilen',
    gen: reihen,
    draw: () => B.lagerSchnitt('rille', { kraefte: true }),
    text: () => 'Lager werden nach der Richtung der Kraft eingeteilt. Welche Einteilung stimmt?',
    asks: (p) => [
      wahl('Einteilung', p.o[0], 'Radiallager, Axiallager, Radial-Axiallager', [
        ['Gleitlager, Wälzlager, Magnetlager', 'Das ist die Einteilung nach der Bauart, nicht nach der Kraftrichtung.'],
        ['Festlager, Loslager, Stützlager', 'Das beschreibt die Aufgabe in der Lagerung, nicht die Kraftrichtung.'],
        ['Kugellager, Rollenlager, Nadellager', 'Das ist die Einteilung nach dem Wälzkörper.'],
      ]),
    ],
    tipps: () => ['Es gibt zwei Grundrichtungen der Kraft.', 'Quer zur Achse heisst radial, längs zur Achse heisst axial.', 'Dazu kommen Lager, die beides können.'],
    loesung: () => [
      'Radiallager: Kraft quer zur Welle (F_r).',
      'Axiallager: Kraft längs zur Welle (F_a).',
      'Radial-Axiallager: beides zugleich, z. B. Kegelrollenlager, Schrägkugellager.',
    ],
  }),
  task({
    id: 'la2', karte: 'einteilung', stufe: 1, familie: 'bild',
    title: 'Radial oder axial?',
    gen: () => ({ rad: Math.random() < 0.5, ...reihen() }),
    draw: (p) => B.lagerSchnitt('rille', { pfeile: p.rad ? { r: true } : { a: true } }),
    text: (p) => `Im Bild wirkt die Kraft ${p.rad ? 'F_1' : 'F_2'} auf das Lager. Wie heisst diese Kraft?`,
    asks: (p) => [
      wahl('Kraft', p.o[0], p.rad ? 'Radialkraft' : 'Axialkraft', [
        [p.rad ? 'Axialkraft' : 'Radialkraft', p.rad ? 'Axial heisst längs zur Achse. Der Pfeil steht aber quer zur Achse.' : 'Radial heisst quer zur Achse. Der Pfeil liegt aber auf der Achse.'],
        ['Umfangskraft', 'Die Umfangskraft wirkt tangential am Zahnrad oder Riemen, nicht hier.'],
        ['Fliehkraft', 'Die Fliehkraft kommt von der Drehung. Sie ist hier nicht gemeint.'],
      ]),
    ],
    tipps: () => ['Suche die Mittellinie (Achse).', 'Liegt der Pfeil auf der Achse oder quer dazu?', 'Quer = radial, längs = axial.'],
    loesung: (p) => [p.rad ? 'Der Pfeil steht quer zur Wellenachse: Radialkraft F_r.' : 'Der Pfeil liegt in Richtung der Wellenachse: Axialkraft F_a.'],
  }),
  task({
    id: 'la3', karte: 'einteilung', stufe: 1, familie: 'bild', src: SRC,
    title: 'Wälzkörper benennen',
    gen: () => ({ k: pick(['kugel', 'zylinder', 'nadel', 'kegel', 'tonne'] as B.Koerper[]), ...reihen() }),
    draw: (p) => B.waelzkoerper(p.k),
    text: () => 'In Wälzlagern gibt es fünf Arten von Wälzkörpern. Wie heisst dieser Wälzkörper?',
    asks: (p) => {
      const alle = Object.keys(B.KOERPER_NAME) as B.Koerper[];
      const why: Record<B.Koerper, string> = {
        kugel: 'Eine Kugel ist rund in alle Richtungen.',
        zylinder: 'Eine Zylinderrolle ist gerade und etwa so lang wie dick.',
        nadel: 'Eine Nadel ist viel länger als dick.',
        kegel: 'Eine Kegelrolle wird zu einer Seite dünner.',
        tonne: 'Eine Tonnenrolle ist in der Mitte dicker (ballig).',
      };
      return [wahl('Wälzkörper', p.o[0], B.KOERPER_NAME[p.k], alle.filter((a) => a !== p.k).map((a) => [B.KOERPER_NAME[a], why[p.k]] as [string, string]))];
    },
    tipps: () => ['Ist der Körper rund, gerade, schlank, kegelig oder bauchig?', 'Vergleiche Länge und Dicke.', 'Kugel, Zylinderrolle, Nadel, Kegelrolle, Tonnenrolle.'],
    loesung: (p) => [`${B.KOERPER_NAME[p.k]}.`, 'Die fünf Wälzkörper: Kugel, Zylinderrolle, Nadel, Kegelrolle, Tonnenrolle.'],
  }),
  task({
    id: 'la4', karte: 'einteilung', stufe: 2, familie: 'waswaere',
    title: 'Gleitlager oder Wälzlager?',
    gen: () => {
      const L: [string, boolean, string][] = [
        ['Eine Maschine läuft mit vielen Stössen. Das Lager soll Schwingungen gut dämpfen.', true, 'Der Ölfilm im Gleitlager dämpft Stösse. Das Wälzlager ist steif und laut.'],
        ['Ein Förderband startet und stoppt dauernd. Es soll leicht anlaufen.', false, 'Das Wälzlager hat beim Anfahren kaum Reibung. Das Gleitlager hat beim Anfahren Mischreibung.'],
        ['Die Kurbelwelle eines Motors braucht geteilte Lager zum Einbauen.', true, 'Gleitlager lassen sich als zwei Halbschalen bauen.'],
        ['Ein Elektromotor soll ein billiges, genormtes und leicht austauschbares Lager haben.', false, 'Wälzlager sind Normteile und überall erhältlich.'],
        ['Ein Lager soll fast ohne Wartung auskommen und kaum warm werden.', false, 'Ein abgedichtetes Wälzlager ist mit Fett für die ganze Lebensdauer gefüllt.'],
        ['Ein grosses Turbinenlager läuft dauernd mit hoher Drehzahl und soll sehr leise sein.', true, 'Im Dauerbetrieb trägt der Ölfilm (hydrodynamisch). Das Gleitlager ist leise und verschleissfrei.'],
      ];
      return { i: rng(0, L.length - 1, 1), L, ...reihen() };
    },
    text: (p) => `${p.L[p.i][0]} Welches Lager wählst du?`,
    asks: (p) => {
      const [, gleit, why] = p.L[p.i];
      return [wahl('Lager', p.o[0], gleit ? 'Gleitlager' : 'Wälzlager', [[gleit ? 'Wälzlager' : 'Gleitlager', why]])];
    },
    tipps: () => ['Gleitlager: dämpft, leise, teilbar, braucht Schmierung.', 'Wälzlager: leichter Anlauf, Normteil, wenig Wartung.', 'Was ist in diesem Fall am wichtigsten?'],
    loesung: (p) => [`${p.L[p.i][1] ? 'Gleitlager' : 'Wälzlager'}.`, p.L[p.i][2]],
  }),
  task({
    id: 'la5', karte: 'einteilung', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Bronze-Gleitlager oder Rillenkugellager?',
    gen: () => {
      const L: [string, 'g' | 'w', string][] = [
        ['Reibungsarmes Anfahren', 'w', 'Die Kugeln rollen sofort. Das Gleitlager hat beim Anfahren noch keinen tragenden Ölfilm.'],
        ['Geringe Wärmeentwicklung', 'w', 'Rollreibung ist kleiner als Gleitreibung. Darum entsteht weniger Wärme.'],
        ['Unempfindlich gegen Drehzahländerung', 'w', 'Der Ölfilm im Gleitlager hängt von der Drehzahl ab. Das Wälzlager läuft bei jeder Drehzahl gleich.'],
        ['Hoher Anlaufwiderstand', 'g', 'Beim Anfahren reibt die Welle in der Bronzebuchse (Mischreibung).'],
        ['Wartungsfrei', 'w', 'Ein abgedichtetes Rillenkugellager ist mit Fett für die ganze Lebensdauer gefüllt. Die Bronzebuchse braucht Schmierung.'],
        ['Dämpft Stösse und Schwingungen gut', 'g', 'Der Schmierfilm im Gleitlager dämpft. Das Wälzlager ist steif.'],
      ];
      return { i: rng(0, L.length - 1, 1), L, ...reihen() };
    },
    text: (p) => `Für welches Lager trifft die Aussage zu: «${p.L[p.i][0]}»?`,
    asks: (p) => {
      const [, w, why] = p.L[p.i];
      const g = 'Bronze-Gleitlager', r = 'Rillenkugellager';
      return [
        wahl('Lager', p.o[0], w === 'g' ? g : r, [
          [w === 'g' ? r : g, why],
          ['Für beide gleich', why],
          ['Für keines der beiden', why],
        ]),
      ];
    },
    tipps: () => ['Gleitlager: Welle gleitet, beim Anfahren Mischreibung.', 'Wälzlager: Kugeln rollen, wenig Reibung, oft abgedichtet.', 'Überlege, was beim Anfahren passiert.'],
    loesung: (p) => [
      `${p.L[p.i][1] === 'g' ? 'Bronze-Gleitlager' : 'Rillenkugellager'}. ${p.L[p.i][2]}`,
      'Merke für die Tabelle: Das Bronze-Gleitlager hat nur «hoher Anlaufwiderstand» und «dämpft gut». Reibungsarm, wenig Wärme, drehzahlunempfindlich und wartungsfrei gehören zum Rillenkugellager.',
    ],
  }),

  // ================= Karte gleit =================
  task<P>({
    id: 'la6', karte: 'gleit', stufe: 1, familie: 'fehler', src: SRC,
    title: 'Kein Gleitlagerwerkstoff',
    gen: reihen,
    text: () => 'Welcher Werkstoff eignet sich <b>nicht</b> als Lagerwerkstoff für ein Gleitlager?',
    asks: (p) => [
      wahl('Werkstoff', p.o[0], 'Gehärteter Werkzeugstahl', [
        ['Zinnbronze', 'Bronze ist der klassische Gleitlagerwerkstoff: gute Notlaufeigenschaften.'],
        ['Sintermetall (ölgetränkt)', 'Sinterlager speichern Öl in den Poren. Sie sind wartungsarm.'],
        ['Kunststoff wie PTFE oder PA', 'Kunststoffe gleiten gut und laufen teils ohne Öl.'],
        ['Grauguss', 'Grauguss enthält Graphit. Der schmiert selbst ein wenig.'],
      ]),
    ],
    tipps: () => ['Der Lagerwerkstoff soll weicher sein als die Welle.', 'Welcher Werkstoff ist härter als jede Welle?', 'Gehärteter Stahl würde die Welle beschädigen.'],
    loesung: () => ['Gehärteter Werkzeugstahl ist zu hart. Er würde die Welle anfressen.', 'Gute Gleitlagerwerkstoffe: Bronze, Messing, Rotguss, Weissmetall, Sintermetall, Grauguss, Kunststoffe (PTFE, PA, POM).'],
  }),
  task<P>({
    id: 'la7', karte: 'gleit', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Eigenschaften des Lagerwerkstoffs',
    gen: reihen,
    text: () => 'Ein Gleitlagerwerkstoff braucht bestimmte Eigenschaften. a) Welche Aussage gehört <b>nicht</b> dazu? b) Was bedeutet «gute Notlaufeigenschaften»?',
    asks: (p) => [
      wahl('a) passt nicht', p.o[0], 'Härter als die Welle', [
        ['Verschleissfest', 'Das Lager soll lange halten. Verschleissfest gehört dazu.'],
        ['Gute Notlaufeigenschaften', 'Das gehört dazu, siehe Teil b.'],
        ['Korrosionsbeständig', 'Das Lager soll im Öl und an feuchter Luft nicht rosten.'],
        ['Schwingungsdämpfend', 'Das Lager soll Stösse aufnehmen. Das gehört dazu.'],
      ]),
      wahl('b) Notlauf', p.o[1], 'Läuft bei kurzem Ölmangel weiter, ohne zu fressen', [
        ['Läuft auch ohne Welle im Leerlauf weiter', 'Ein Lager ohne Welle hat keine Aufgabe.'],
        ['Hält bei Überlast an, bevor es bricht', 'Ein Lager hält nicht an. Notlauf betrifft die Schmierung.'],
        ['Läuft bei Stromausfall von selbst weiter', 'Notlauf hat nichts mit Strom zu tun.'],
      ]),
    ],
    tipps: () => ['Was soll verschleissen, wenn etwas verschleisst: das Lager oder die Welle?', 'Das billige Lager soll das Verschleissteil sein.', 'Notlauf = kurze Zeit ohne genügend Schmierung.'],
    loesung: () => [
      'a) Der Lagerwerkstoff ist weicher als die Welle. So verschleisst das billige Lager und nicht die teure Welle.',
      'Eigenschaften: weicher als die Welle, verschleissfest, gute Notlaufeigenschaften, korrosionsbeständig, schwingungsdämpfend, gute Wärmeleitung.',
      'b) Notlauf: Bei kurzem Schmierstoffmangel frisst das Lager nicht sofort fest.',
    ],
  }),
  task<P>({
    id: 'la8', karte: 'gleit', stufe: 2, familie: 'waswaere', src: SRC,
    title: 'PTFE bei hoher Temperatur',
    gen: reihen,
    text: () => 'Wie eignet sich ein Gleitlager aus PTFE (Teflon) für hohe Betriebstemperaturen?',
    asks: (p) => [
      wahl('Eignung', p.o[0], 'Gut: PTFE ist bis etwa 250 °C beständig und gleitet ohne Öl', [
        ['Schlecht: PTFE ist ein Kunststoff und schmilzt schon bei 80 °C', 'PTFE hält viel mehr aus als die meisten Kunststoffe, bis etwa 250 °C.'],
        ['Schlecht: PTFE braucht Öl, und Öl verdampft bei Hitze', 'PTFE ist selbstschmierend. Es braucht kein Öl.'],
        ['Gut: PTFE wird bei Hitze härter und darum fester', 'PTFE wird bei Hitze nicht härter. Es bleibt weich und gleitfähig.'],
      ]),
    ],
    tipps: () => ['PTFE ist ein besonderer Kunststoff.', 'Er wird auch für Pfannen-Beschichtungen gebraucht.', 'Was hält eine Bratpfanne aus?'],
    loesung: () => ['Gut geeignet. PTFE hält Temperaturen bis etwa 250 °C aus.', 'Dazu: sehr kleine Reibung, chemisch beständig, selbstschmierend.'],
  }),
  task<P>({
    id: 'la9', karte: 'gleit', stufe: 2, familie: 'waswaere', src: SRC,
    title: 'Bronze bei hoher Gleitgeschwindigkeit',
    gen: reihen,
    text: () => 'Wie eignet sich ein Gleitlager aus Bronze für eine hohe Gleitgeschwindigkeit?',
    asks: (p) => [
      wahl('Eignung', p.o[0], 'Nur bedingt: es braucht dann eine gute Ölschmierung', [
        ['Sehr gut: Bronze braucht nie Schmierung', 'Bronze braucht Schmierung. Ohne Öl wird es bei hoher Geschwindigkeit heiss.'],
        ['Gar nicht: Bronze darf nur stillstehen', 'Bronzelager laufen in vielen Maschinen. Sie brauchen aber Schmierung.'],
        ['Sehr gut: je schneller, desto kälter das Lager', 'Mehr Geschwindigkeit gibt mehr Reibungswärme, nicht weniger.'],
      ]),
    ],
    tipps: () => ['Hohe Gleitgeschwindigkeit gibt viel Reibungswärme.', 'Wer führt die Wärme ab und hält die Flächen getrennt?', 'Das Öl.'],
    loesung: () => ['Nur bedingt. Es hängt stark von der Schmierung ab.', 'Mit guter Ölschmierung (Ölfilm trägt, Öl kühlt) geht es. Ohne Öl wird das Lager heiss und frisst.', 'Machine World (Tabelle Gleitwerkstoffe) ist strenger: massive Bronze gilt dort für hohe Gleitgeschwindigkeit als nicht geeignet, Sinterbronze als sehr gut. Ohne gute Ölschmierung stimmt das.'],
  }),
  task<P>({
    id: 'la10', karte: 'gleit', stufe: 2, familie: 'begruenden',
    title: 'Anfahren im Gleitlager',
    gen: reihen,
    text: () => 'Ein hydrodynamisch geschmiertes Gleitlager läuft an. a) Welche Reibung herrscht in den ersten Umdrehungen? b) Wie vermeidet man den Verschleiss beim Anfahren ganz?',
    asks: (p) => [
      wahl('a) Reibung', p.o[0], 'Mischreibung: die Flächen berühren sich noch teilweise', [
        ['Flüssigkeitsreibung: der Ölfilm trägt sofort', 'Der Ölfilm baut sich erst mit der Drehzahl auf.'],
        ['Rollreibung: die Welle rollt im Lager ab', 'Rollreibung gibt es im Wälzlager, nicht im Gleitlager.'],
        ['Keine Reibung: das Lager schwebt immer', 'Beim Stillstand liegt die Welle auf der Lagerschale.'],
      ]),
      wahl('b) Abhilfe', p.o[1], 'Vor dem Anlauf Öl mit einer Pumpe einpressen', [
        ['Schneller anfahren, damit es kürzer dauert', 'Das verkürzt die Mischreibung nur, es vermeidet sie nicht.'],
        ['Weniger Öl einfüllen, damit es weniger bremst', 'Weniger Öl gibt mehr Verschleiss.'],
        ['Eine härtere Lagerschale einbauen', 'Eine härtere Schale schützt die Welle nicht. Der Kontakt bleibt.'],
      ]),
    ],
    tipps: () => ['Woher kommt beim hydrodynamischen Lager der Druck im Öl?', 'Ohne Bewegung kein Druck.', 'Eine Pumpe kann den Druck schon im Stillstand liefern.'],
    loesung: () => [
      'a) Beim Anfahren: Mischreibung. Der tragende Ölfilm entsteht erst durch die Drehung (Schmierkeil).',
      'b) Hydrostatische Schmierung: Eine Pumpe presst Öl zwischen die Flächen. Die Welle schwebt schon im Stillstand.',
    ],
  }),

  // ================= Karte waelz =================
  task({
    id: 'la11', karte: 'waelz', stufe: 2, familie: 'bild', src: SRC,
    title: 'Lager im Schnitt benennen',
    gen: () => ({ t: pick(B.TYPEN), ...reihen() }),
    draw: (p) => B.lagerSchnitt(p.t),
    text: () => 'Das Bild zeigt ein Wälzlager im Schnitt. Die Strichpunktlinie ist die Wellenachse. Wie heisst das Lager?',
    asks: (p) => [wahl('Lager', p.o[0], B.NAME[p.t], verwandt(p.t))],
    tipps: (p) => ['Welcher Wälzkörper: Kugel, Rolle, Nadel, Tonne?', 'Liegen die Ringe um die Achse (radial) oder quer zur Achse (Scheiben)?', `Merkmal hier: ${B.MERKMAL[p.t]}.`],
    loesung: (p) => [`${B.NAME[p.t]}.`, `Erkennen: ${B.MERKMAL[p.t]}.`],
  }),
  task({
    id: 'la12', karte: 'waelz', stufe: 2, familie: 'bild', src: SRC,
    title: 'Welche Kräfte nimmt das Lager auf?',
    gen: () => ({ t: pick(B.TYPEN), ...reihen() }),
    draw: (p) => B.lagerSchnitt(p.t, { name: true }),
    text: (p) => `Welche Kräfte kann ein ${B.NAME[p.t]} aufnehmen?`,
    asks: (p) => {
      const k = krKlasse(p.t);
      const andere = (Object.keys(KR_TEXT) as (keyof typeof KR_TEXT)[]).filter((x) => x !== k);
      return [wahl('Kräfte', p.o[0], KR_TEXT[k], andere.map((x) => [KR_TEXT[x], KR_WHY[k]] as [string, string]))];
    },
    tipps: () => ['Schau, ob beide Ringe seitlich gestützt sind (Rille, Bord, Schulter).', 'Ein glatter Ring lässt axial verschieben.', 'Schräge Laufbahn: axial nur von einer Seite.'],
    loesung: (p) => [`${B.NAME[p.t]}: ${KR_TEXT[krKlasse(p.t)]}.`, KR_WHY[krKlasse(p.t)]],
    loesungsbild: (p) => B.lagerSchnitt(p.t, { name: true, kraefte: true }),
  }),
  task({
    id: 'la13', karte: 'waelz', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Fehler finden: Kraft im Lager',
    gen: () => ({ t: pick(['zylinder', 'nadel', 'axialrille'] as B.Typ[]), ...reihen() }),
    draw: (p) => B.lagerSchnitt(p.t, { name: true, pfeile: { r: true, a: true } }),
    text: (p) => `Ein Lernender hat beim ${B.NAME[p.t]} zwei Kräfte eingezeichnet: F_1 (radial) und F_2 (axial). Welche Kraft kann das Lager nicht aufnehmen?`,
    asks: (p) => {
      const ax = p.t === 'axialrille';
      return [
        wahl('falsch', p.o[0], ax ? 'F_1, die radiale Kraft' : 'F_2, die axiale Kraft', [
          [ax ? 'F_2, die axiale Kraft' : 'F_1, die radiale Kraft', ax ? 'Ein Axiallager ist genau für die axiale Kraft gebaut.' : 'Radiale Kräfte nimmt dieses Lager sehr gut auf.'],
          ['Beide Kräfte gehen, alles richtig', ax ? 'Die Scheiben stehen quer zur Achse. Quer dazu stützen sie nicht.' : 'Ein Ring ist ohne Bord. Er rutscht axial einfach weg.'],
          ['Keine der beiden Kräfte geht', 'Eine der beiden Kräfte nimmt das Lager sehr gut auf.'],
        ]),
      ];
    },
    tipps: () => ['Welcher Ring ist glatt oder wie liegen die Scheiben?', 'Ein Zylinderrollen- oder Nadellager ohne Borde am Innenring lässt axial verschieben.', 'Ein Axial-Rillenkugellager stützt nur längs zur Achse.'],
    loesung: (p) =>
      p.t === 'axialrille'
        ? ['F_1 ist falsch. Das Axial-Rillenkugellager nimmt nur axiale Kräfte auf.', 'Für eine radiale Kraft braucht es zusätzlich ein Radiallager.']
        : [`F_2 ist falsch. Das ${B.NAME[p.t]} nimmt nur radiale Kräfte auf.`, 'Ein Ring hat keine Borde. Er kann axial verschieben. Darum dient es oft als Loslager.', 'Aus der Prüfung: Beim Zylinderrollenlager keine Axialkraft einzeichnen.'],
  }),
  task({
    id: 'la14', karte: 'waelz', stufe: 1, familie: 'rechnen',
    title: 'Bohrung aus dem Lagerkurzzeichen',
    gen: () => {
      const k = pick([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 20]);
      return { k, reihe: pick(['60', '62', '63']) };
    },
    text: (p) => `Ein Rillenkugellager hat das Kurzzeichen ${p.reihe}${String(p.k).padStart(2, '0')}. Die letzten zwei Ziffern sind die Bohrungskennzahl. Wie gross ist der Bohrungsdurchmesser d?`,
    asks: (p) => [{ k: 'd', unit: 'mm', v: bohrung(p.k) }],
    fehler: (p) => {
      const f = [];
      if (p.k <= 3 && p.k * 5 > 0 && p.k * 5 !== bohrung(p.k)) f.push({ ask: 0, v: p.k * 5, msg: 'Die Regel «Kennzahl · 5» gilt erst ab 04. Für 00 bis 03 gilt die Tabelle: 10, 12, 15, 17 mm.' });
      if (p.k >= 4) f.push({ ask: 0, v: p.k, msg: 'Die Kennzahl ist nicht der Durchmesser. Ab 04 gilt: d = Kennzahl · 5.' });
      return f;
    },
    tipps: () => ['Die letzten zwei Ziffern: Bohrungskennzahl.', '00 = 10 mm, 01 = 12 mm, 02 = 15 mm, 03 = 17 mm.', 'Ab 04: d = Kennzahl · 5.'],
    loesung: (p) => [
      'Formel ohne Zahlen: d = Kennzahl · 5 (ab 04)',
      p.k <= 3 ? `Kennzahl 0${p.k}: Sonderwert aus der Tabelle, d = ${bohrung(p.k)} mm.` : eq(`d = ${p.k} · 5 = ${bohrung(p.k)} mm`),
    ],
  }),
  task({
    id: 'la15', karte: 'waelz', stufe: 3, familie: 'waswaere',
    title: 'Den passenden Lagertyp wählen',
    gen: () => {
      const L: [string, B.Typ, string][] = [
        ['Welle und Gehäuse fluchten nicht genau (Winkelfehler). Die Radialkraft ist gross.', 'pendelrolle', 'Das Pendelrollenlager ist innen kugelig. Es stellt sich selbst ein.'],
        ['Radial ist kaum Platz. Die Radialkraft ist aber gross.', 'nadel', 'Das Nadellager hat die kleinste Bauhöhe.'],
        ['Ein kleiner Drehtisch steht waagrecht auf einer senkrechten Welle. Es wirkt nur eine Kraft längs der Welle. Alles fluchtet genau.', 'axialrille', 'Reine Axialkraft: Axial-Rillenkugellager. Das Axial-Pendelrollenlager braucht man erst bei sehr grosser Last oder Winkelfehlern.'],
        ['Ein Radlager am Lastwagen muss sehr grosse Radial- und Axialkräfte aufnehmen. Zwei Lager werden gegeneinander eingebaut.', 'kegel', 'Kegelrollenlager tragen mit Linienberührung sehr grosse kombinierte Kräfte, paarweise in beide Richtungen. Schrägkugellager tragen weniger.'],
        ['Ein Loslager soll eine grosse Radialkraft tragen. Die Welle soll sich im Lager dehnen dürfen.', 'zylinder', 'Beim Zylinderrollenlager ohne Borde am Innenring verschiebt sich der Innenring mit der Welle im Lager. Kugel-, Kegel- und Pendelrollenlager halten den Innenring axial.'],
        ['Ein kleiner Elektromotor braucht ein billiges Lager für alles: radial und ein wenig axial.', 'rille', 'Das Rillenkugellager ist das Allround-Lager.'],
      ];
      return { i: rng(0, L.length - 1, 1), L, ...reihen() };
    },
    text: (p) => `${p.L[p.i][0]} Welches Lager wählst du?`,
    asks: (p) => {
      const [, t, why] = p.L[p.i];
      return [wahl('Lager', p.o[0], B.NAME[t], (t === 'zylinder' ? (['rille', 'kegel', 'pendelrolle'] as B.Typ[]) : VERWANDT[t]).map((x) => [B.NAME[x], why] as [string, string]))];
    },
    tipps: () => ['Was ist hier besonders: Winkelfehler, wenig Platz, Kraftrichtung, Wärmedehnung?', 'Pendel- = stellt sich ein. Nadel = flach. Axial = Scheiben. Kegel = kombiniert. Zylinder = Loslager.', 'Rillenkugellager = Allround.'],
    loesung: (p) => [`${B.NAME[p.L[p.i][1]]}.`, p.L[p.i][2]],
  }),

  // ================= Karte lagerung =================
  task<P>({
    id: 'la16', karte: 'lagerung', stufe: 2, familie: 'bild', src: SRC,
    title: 'Fest- und Loslager erkennen',
    gen: reihen,
    draw: () => N.lagerung({ fest: 'rechts', innen: 'mutter', aussen: 'deckel', marken: 'AB' }),
    text: () => 'Die Welle sitzt in zwei Rillenkugellagern A und B (Halbschnitt, unten gleich). a) Welches ist das Festlager? b) Woran erkennst du das Loslager?',
    asks: (p) => [
      wahl('a) Festlager', p.o[0], 'B', [['A', 'Bei A hat der Aussenring links und rechts Luft. Er kann verschieben.'], ['Beide', 'Zwei Festlager würden die Welle bei Wärme verspannen.']]),
      wahl('b) Loslager', p.o[1], 'Der Aussenring hat seitlich Luft', [
        ['Der Innenring hat seitlich Luft', 'Der Innenring sitzt fest an Wellenbund und Sicherungsring.'],
        ['Der Deckel liegt am Aussenring an', 'Das ist das Zeichen für das Festlager: Der Aussenring ist zwischen Schulter und Deckel verspannt.'],
        ['Die Nutmutter hält den Innenring', 'Die Nutmutter sitzt beim Festlager B. Beim Loslager hält ein Sicherungsring den Innenring.'],
      ]),
    ],
    tipps: () => ['Schau auf den Aussenring: Ist er links und rechts festgeklemmt?', 'Bei B klemmen Gehäuseschulter und Deckel den Aussenring.', 'Bei A hat der Aussenring Luft.'],
    loesung: () => [
      'a) B ist das Festlager: Innenring zwischen Wellenbund und Nutmutter, Aussenring zwischen Gehäuseschulter und Deckel. Es nimmt radiale und axiale Kräfte auf.',
      'b) A ist das Loslager: Der Innenring sitzt fest (Wellenbund und Sicherungsring), der Aussenring hat Spiel zu Schulter und Deckel und kann axial verschieben. Es nimmt nur radiale Kräfte auf und lässt die Wärmedehnung zu.',
    ],
    loesungsbild: () => N.lagerung({ fest: 'rechts', innen: 'mutter', aussen: 'deckel', marken: 'namen', loesung: true }),
  }),
  task<P>({
    id: 'la17', karte: 'lagerung', stufe: 2, familie: 'bild', src: SRC,
    title: 'Wie ist das Festlager axial gesichert?',
    gen: reihen,
    draw: () => B.festLosLagerung({ nummern: true }),
    text: () => 'Benenne die Teile, die axial sichern. a) Was ist Teil 4 am Festlager? b) Was ist Teil 1 am Loslager?',
    asks: (p) => [
      wahl('a) Teil 4', p.o[0], 'Nutmutter', [
        ['Sicherungsring', 'Der Sicherungsring ist Teil 1 links. Teil 4 ist eine Mutter auf einem Gewinde.'],
        ['Deckel', 'Der Deckel ist Teil 3. Er klemmt den Aussenring.'],
        ['Passfeder', 'Eine Passfeder überträgt ein Drehmoment, sie sichert kein Lager axial.'],
      ]),
      wahl('b) Teil 1', p.o[1], 'Sicherungsring', [
        ['Nutmutter', 'Die Nutmutter sitzt rechts am Festlager (Teil 4).'],
        ['Dichtungsflansch', 'Der Flansch ist Teil 2 im Gehäuse, nicht auf der Welle.'],
        ['Distanzhülse', 'Eine Hülse wäre ein langes Rohr. Hier ist es ein dünner Ring in einer Nut.'],
      ]),
    ],
    tipps: () => ['Auf der Welle sichern: Absatz, Sicherungsring, Nutmutter.', 'Im Gehäuse sichern: Schulter, Deckel, Flansch.', 'Die Nutmutter wird mit einem Sicherungsblech gegen Lösen gesichert.'],
    loesung: () => [
      'Festlager (rechts): Innenring zwischen Wellenabsatz und Nutmutter mit Sicherungsblech (4). Aussenring zwischen Gehäuseschulter und Deckel (3), mit dem Deckel verspannt.',
      'Loslager (links): Innenring mit Wellenabsatz und Sicherungsring (1). Der Aussenring sitzt mit Spiel neben dem Dichtungsflansch (2) und kann verschieben.',
      'Aus der Prüfung: Immer beide Ringe beschreiben, den Innenring und den Aussenring.',
    ],
  }),
  task<P>({
    id: 'la18', karte: 'lagerung', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Kegelrollenlager einbauen und einstellen',
    gen: reihen,
    text: () => 'Ein Kegelrollenlager nimmt die Axialkraft nur in eine Richtung auf. a) Wie baut man es ein, damit die Welle axial gesichert ist? b) Wie stellt man das Lagerspiel ein?',
    asks: (p) => [
      wahl('a) Einbau', p.o[0], 'Zwei Lager paarweise gegeneinander (O- oder X-Anordnung)', [
        ['Ein einzelnes Lager genügt, es hält in beide Richtungen', 'Ein Kegelrollenlager stützt axial nur von einer Seite.'],
        ['Zwei Lager in gleicher Richtung hintereinander', 'Dann stützen beide auf dieselbe Seite. Die andere Richtung bleibt frei.'],
        ['Mit einem Zylinderrollenlager als zweitem Festlager', 'Das Zylinderrollenlager nimmt keine Axialkraft auf.'],
      ]),
      wahl('b) Spiel', p.o[1], 'Mit einer Nutmutter anstellen und mit Sicherungsblech sichern', [
        ['Mit einem Sicherungsring, der das Spiel von selbst einstellt', 'Ein Sicherungsring hat eine feste Lage. Er stellt nichts ein.'],
        ['Mit dem Hammer, bis es klemmt', 'Ein klemmendes Lager wird heiss. Das Spiel muss fein eingestellt werden.'],
        ['Gar nicht, das Spiel kommt fertig vom Hersteller', 'Bei Kegelrollenlagern entsteht das Spiel erst beim Einbau.'],
      ]),
    ],
    tipps: () => ['Ein Lager hält nur eine Axialrichtung.', 'Ein zweites Lager, gespiegelt eingebaut, hält die andere.', 'Mit einer Nutmutter (oder Passscheiben) wird gegeneinander angestellt.'],
    loesung: () => [
      'a) Paarweise gegeneinander einbauen (angestellte Lagerung, O- oder X-Anordnung).',
      'b) Mit einer Nutmutter anstellen, bis das Spiel stimmt. Dann mit dem Sicherungsblech sichern. Alternativ mit Passscheiben.',
    ],
  }),
  task({
    id: 'la19', karte: 'lagerung', stufe: 3, familie: 'bild',
    title: 'O- oder X-Anordnung?',
    gen: () => ({ art: pick(['O', 'X'] as const), ...reihen() }),
    draw: (p) => B.anordnung(p.art, { frage: true }),
    text: () => 'Zwei Kegelrollenlager sind gegeneinander eingebaut. Die gestrichelten Linien sind die Drucklinien. a) Welche Anordnung ist das? b) Welche Anordnung hält die Welle steifer gegen Kippen?',
    asks: (p) => [
      wahl('a) Anordnung', p.o[0], `${p.art}-Anordnung`, [[`${p.art === 'O' ? 'X' : 'O'}-Anordnung`, p.art === 'O' ? 'Die Drucklinien laufen nach aussen auseinander: O.' : 'Die Drucklinien kreuzen sich zwischen den Lagern: X.']]),
      wahl('b) steifer', p.o[1], 'O-Anordnung, weil die Stützbasis H grösser ist', [
        ['X-Anordnung, weil die Stützbasis H grösser ist', 'Bei X liegen die Druckpunkte innen. H ist kleiner.'],
        ['Beide gleich, die Lager sind gleich gross', 'Es kommt auf den Abstand der Druckpunkte an, nicht auf die Lagergrösse.'],
      ]),
    ],
    tipps: () => ['Folge den Drucklinien bis zur Achse.', 'Laufen sie nach aussen: O. Kreuzen sie sich innen: X.', 'Grosser Abstand H der Druckpunkte = steif gegen Kippen.'],
    loesung: (p) => [`a) ${p.art}-Anordnung.`, 'b) Die O-Anordnung ist kippsteifer. Ihre Druckpunkte liegen weit aussen, die Stützbasis H ist gross.', 'Die X-Anordnung ist toleranter bei Fluchtungsfehlern.'],
    loesungsbild: (p) => B.anordnung(p.art),
  }),
  task({
    id: 'la20', karte: 'lagerung', stufe: 1, familie: 'waswaere', src: SRC,
    title: 'Schmierart für Wälzlager',
    gen: () => {
      const L: [string, string, string][] = [
        ['Ein Lüfter-Motor soll jahrelang ohne Wartung laufen. Die Drehzahl ist mittel.', 'Fettschmierung', 'Fett bleibt im Lager, oft für die ganze Lebensdauer.'],
        ['Die Lager einer Schleifspindel drehen sehr schnell.', 'Ölnebelschmierung', 'Feiner Ölnebel mit Druckluft schmiert und kühlt bei sehr hoher Drehzahl.'],
        ['Die Lager in einem Getriebe laufen unten im Öl mit, das die Zahnräder schmiert.', 'Ölbadschmierung', 'Das Lager taucht teilweise ins Öl. Die Wälzkörper verteilen es.'],
        ['Ein grosses Lager wird heiss. Das Öl soll gekühlt und gefiltert werden.', 'Ölumlaufschmierung', 'Eine Pumpe fördert das Öl durch Kühler und Filter zurück ins Lager.'],
      ];
      return { i: rng(0, L.length - 1, 1), L, ...reihen() };
    },
    text: (p) => `${p.L[p.i][0]} Welche Schmierart passt?`,
    asks: (p) => {
      const [, a, why] = p.L[p.i];
      return [wahl('Schmierart', p.o[0], a, p.L.filter((x) => x[1] !== a).map((x) => [x[1], why] as [string, string]))];
    },
    tipps: () => ['Fett: einfach, wenig Wartung.', 'Ölbad und Ölumlauf: viel Öl, Kühlung.', 'Ölnebel: sehr hohe Drehzahl.'],
    loesung: (p) => [`${p.L[p.i][1]}.`, p.L[p.i][2], 'Vier Schmierarten: Fett, Ölbad, Ölumlauf, Ölnebel.'],
  }),
  task<P>({
    id: 'la21', karte: 'lagerung', stufe: 3, familie: 'begruenden',
    title: 'Umfangslast: welcher Ring sitzt fest?',
    gen: reihen,
    text: () => 'Eine Welle dreht in einem festen Gehäuse. Die Last zeigt immer nach unten. Welcher Lagerring braucht einen festen Sitz (Übermass)?',
    asks: (p) => [
      wahl('Ring', p.o[0], 'Der Innenring: er hat Umfangslast', [
        ['Der Aussenring: er hat Umfangslast', 'Der Aussenring steht still. Die Last drückt immer auf dieselbe Stelle: Punktlast.'],
        ['Beide Ringe locker, das Lager hält von selbst', 'Ein Ring mit Umfangslast würde auf der Welle durchrutschen und sie abnützen.'],
        ['Der Käfig: er hält die Kugeln', 'Der Käfig hat keinen Sitz auf Welle oder Gehäuse.'],
      ]),
    ],
    tipps: () => ['Welcher Ring dreht sich?', 'Wandert die Laststelle rund um diesen Ring?', 'Umfangslast = fester Sitz, Punktlast = lockerer Sitz möglich.'],
    loesung: () => [
      'Der Innenring dreht mit der Welle. Die Last nach unten trifft ihn rundherum: Umfangslast. Er braucht einen festen Sitz (Übergangs- oder Übermasspassung).',
      'Der Aussenring steht. Die Last trifft immer dieselbe Stelle: Punktlast. Er darf locker sitzen. Das braucht das Loslager.',
    ],
  }),
];
