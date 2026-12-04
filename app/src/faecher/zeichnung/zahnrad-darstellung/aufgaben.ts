// Kapitel «Zahnräder darstellen und bemassen» nach Tabellenbuch S. 122–123 (Heilige Bibliothek, Elias 04.12.2026).
// Buchtreue: Begriffe wie im Buch. Eigene Bilder. Normnummern nur in Erklärungen.
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import {
  ANWENDUNG, ART_NAME, BEMASS, HERSTELLUNG, STIRN_FEHLER, arten, artGross, bemassung, qualitaet, radpaar, schraeg, stirnrad, tabelle,
  type Art, type PaarFehler, type Steigung, type StirnFehler,
} from './bilder';

const reihen = (n = 4) => [...Array(n)].map(() => mische(5));
const BREIT = 'breite Volllinie', SCHMAL = 'schmale Volllinie', STRICH = 'schmale Strichlinie', STRICHP = 'schmale Strichpunktlinie';
const LINIEN = [BREIT, SCHMAL, STRICH, STRICHP];
const linie = (k: string, o: number[], r: string, w: string) =>
  wahl(k, o, r, LINIEN.filter((x) => x !== r).map((x) => [x, w] as [string, string]));
const MODULE = [1.5, 2, 2.5, 3, 4, 5];
const BUCHSTABE = 'ABCD';
const KURZ: Record<number, string> = {
  1: 'Kopfkreisdurchmesser d_a', 2: 'Fusskreisdurchmesser d_f', 3: 'Zahnbreite b', 4: 'Bezugselement',
  5: 'Planlauf und Parallelität', 6: 'Rundlauftoleranz', 7: 'Oberflächen-Kennzeichnung',
};
const gegen = (s: Steigung): Steigung => (s === 'links' ? 'rechts' : 'links');

export const AUFGABEN: Task[] = [
  // ------------------------------------------------------------ Stirnrad darstellen
  task({
    id: 'zd1', karte: 'stirnrad', stufe: 1, familie: 'bild', src: 'nach Tabellenbuch S. 122',
    title: 'Linien am Stirnrad',
    gen: () => ({ o: reihen() }),
    draw: () => stirnrad({ nr: true }),
    text: () => 'Das Stirnrad ist links in der Seitenansicht (unten im Schnitt) und rechts in der Vorderansicht gezeichnet. Mit welcher Linie zeichnest du …',
    asks: (p) => [
      linie('a) Kreis 1, den Kopfkreis?', p.o[0], BREIT, 'Der Kopfkreis ist die äussere Kante des Rades. Sichtbare Kanten sind breit.'),
      linie('b) Kreis 2, den Teilkreis?', p.o[1], STRICHP, 'Der Teilkreis ist keine Kante. Er ist eine gedachte Linie wie eine Mittellinie.'),
      wahl('c) den Fusskreis in der Vorderansicht?', p.o[2], 'wird nicht gezeichnet', [
        [BREIT, 'In der Vorderansicht fehlt der Fusskreis. Sonst sähe man einen Absatz, den es nicht gibt.'],
        [STRICHP, 'Die Strichpunktlinie gehört dem Teilkreis. Der Fusskreis fehlt in der Ansicht.'],
        [STRICH, 'Der Fusskreis ist nicht verdeckt. Er wird in der Ansicht einfach weggelassen.'],
      ]),
    ],
    tipps: () => ['Zähne werden nicht einzeln gezeichnet. Drei Kreise ersetzen sie.', 'Was aussen sichtbar ist, ist breit. Gedachte Linien sind Strichpunktlinien.', 'Kopfkreis breit, Teilkreis Strichpunkt, Fusskreis in der Ansicht weg.'],
    loesung: () => ['a) Kopfkreis: breite Volllinie.', 'b) Teilkreis: schmale Strichpunktlinie. Sie ragt in der Seitenansicht etwas über den Umriss hinaus.', 'c) Fusskreis: in der Vorderansicht nicht gezeichnet (so im Tabellenbuch S. 122).'],
  }),

  task({
    id: 'zd2', karte: 'stirnrad', stufe: 1, familie: 'bild', src: 'nach Tabellenbuch S. 122',
    title: 'Stirnrad im Schnitt',
    gen: () => ({ o: reihen() }),
    draw: () => stirnrad({ nr: true }),
    text: () => 'Schau die untere Hälfte der Seitenansicht an. Sie ist geschnitten.',
    asks: (p) => [
      linie('a) Mit welcher Linie zeichnest du die Fusslinie 3 im Schnitt?', p.o[0], BREIT, 'Im Schnitt ist die Fusslinie die Grenze des geschnittenen Radkörpers. Sie ist breit.'),
      wahl('b) Wie zeichnest du den Zahnbereich 4 im Schnitt?', p.o[1], 'nicht schraffiert', [
        ['schraffiert wie der Radkörper', 'Zähne schneidet man nicht. Der Zahnbereich bleibt weiss.'],
        ['schraffiert in Gegenrichtung', 'Eine andere Schraffurrichtung bedeutet ein anderes Teil. Die Zähne bleiben aber weiss.'],
        ['ganz schwarz ausgefüllt', 'Schwarz füllt man nur sehr dünne Schnitte. Die Zähne bleiben weiss.'],
      ]),
    ],
    tipps: () => ['Im Schnitt wird nur der Radkörper schraffiert.', 'Die Zähne liegen in der Schnittebene so, als wären sie nicht geschnitten.', 'Schraffur bis zur Fusslinie, Fusslinie breit.'],
    loesung: () => ['a) Fusslinie im Schnitt: breite Volllinie.', 'b) Die Zähne schraffiert man nicht. Die Schraffur geht nur bis zur Fusslinie.'],
  }),

  task({
    id: 'zd3', karte: 'stirnrad', stufe: 2, familie: 'fehler', src: 'nach Tabellenbuch S. 122',
    title: 'Fehler finden: Stirnrad',
    gen: () => ({ f: pick(['fusskreis', 'schraffur', 'teilkreis', 'kopf'] as StirnFehler[]), ord: mische(4) }),
    draw: (p) => stirnrad({ fehler: p.f, titel: 'Stirnrad mit einem Fehler' }),
    text: () => 'In dieser Zeichnung steckt genau ein Fehler. Welcher?',
    asks: (p) => {
      const alle = (Object.keys(STIRN_FEHLER) as StirnFehler[]);
      const ord = p.ord.map((i: number) => alle[i]);
      return [{
        kind: 'choice' as const, k: 'Falsch ist', opts: ord.map((x: StirnFehler) => STIRN_FEHLER[x]), a: ord.indexOf(p.f),
        why: ord.map((x: StirnFehler) => (x === p.f ? undefined : 'Schau nochmals hin: Das ist hier richtig gezeichnet.')),
      }];
    },
    tipps: () => ['Prüfe jede Linie: Kopfkreis, Teilkreis, Fusskreis, Schraffur.', 'Kopfkreis breit, Teilkreis Strichpunkt.', 'Fusskreis fehlt in der Vorderansicht. Zähne im Schnitt bleiben weiss.'],
    loesung: (p) => [`Fehler: ${STIRN_FEHLER[p.f as StirnFehler]}`, 'Richtig: Kopfkreis breite Volllinie, Teilkreis schmale Strichpunktlinie, Fusskreis in der Ansicht weglassen, Zähne im Schnitt nicht schraffieren.'],
  }),

  task({
    id: 'zd4', karte: 'stirnrad', stufe: 1, familie: 'begruenden',
    title: 'Warum Strichpunkt beim Teilkreis?',
    gen: () => ({ o: reihen() }),
    draw: () => stirnrad(),
    text: () => 'Warum zeichnest du den Teilkreis als schmale Strichpunktlinie?',
    asks: (p) => [wahl('Grund', p.o[0], 'Er ist keine Kante, sondern eine gedachte Linie.', [
      ['Er ist eine verdeckte Kante hinter den Zähnen.', 'Verdeckte Kanten wären Strichlinien. Den Teilkreis kann man gar nicht sehen, er ist gedacht.'],
      ['Er ist die Kante am Grund der Zahnlücken.', 'Das ist der Fusskreis. Der Teilkreis liegt zwischen Kopf und Fuss.'],
      ['Er ist die Schnittkante des Radkörpers.', 'Schnittkanten sind breit. Der Teilkreis ist keine Kante.'],
    ])],
    tipps: () => ['Kannst du den Teilkreis am Rad mit dem Finger fühlen?', 'Mittellinien sind auch gedacht und Strichpunktlinien.', 'Auf dem Teilkreis rollen die Räder aufeinander ab.'],
    loesung: () => ['Der Teilkreis ist eine gedachte Linie (wie eine Mittellinie). Auf ihm rollen die Räder ab. Darum schmale Strichpunktlinie.'],
  }),

  task({
    id: 'zd5', karte: 'stirnrad', stufe: 2, familie: 'kette',
    title: 'Kreise 1:1 zeichnen',
    gen: () => ({ m: pick(MODULE), z: pick([18, 20, 24, 25, 30, 32, 36, 40]) }),
    draw: () => stirnrad({ nr: true }),
    text: (p) => `Du zeichnest ein Stirnrad im Massstab 1:1. Modul m = ${fmt(p.m)} mm, Zähnezahl z = ${p.z}. Welchen Durchmesser hat a) der breite Kreis 1, b) der Strichpunktkreis 2?`,
    asks: (p) => [{ k: 'a) d_a', unit: 'mm', v: p.m * (p.z + 2) }, { k: 'b) d', unit: 'mm', v: p.m * p.z }],
    fehler: (p) => [
      { ask: 0, v: p.m * p.z, msg: 'Das ist der Teilkreis d. Der breite Kreis ist der Kopfkreis: d_a = m · (z + 2).' },
      { ask: 1, v: p.m * (p.z + 2), msg: 'Das ist der Kopfkreis. Der Strichpunktkreis ist der Teilkreis: d = m · z.' },
    ],
    tipps: () => ['Breit = Kopfkreis, Strichpunkt = Teilkreis.', 'd = m · z', 'd_a = m · (z + 2)'],
    loesung: (p) => [`a) Kopfkreis (breit): d_a = ${fmt(p.m)} · (${p.z} + 2) = ${fmt(p.m * (p.z + 2))} mm`, `b) Teilkreis (Strichpunkt): d = ${fmt(p.m)} · ${p.z} = ${fmt(p.m * p.z)} mm`],
  }),

  // ------------------------------------------------------------ Radpaar, Schrägverzahnung
  task({
    id: 'zd6', karte: 'paar', stufe: 1, familie: 'bild', src: 'nach Tabellenbuch S. 122',
    title: 'Teilkreise im Eingriff',
    gen: () => ({ o: reihen() }),
    draw: () => radpaar(),
    text: () => 'Zwei Stirnräder greifen ineinander (aussenliegendes Gegenrad). Wie zeichnest du sie in der Vorderansicht?',
    asks: (p) => [wahl('Die Teilkreise …', p.o[0], 'berühren sich in einem Punkt', [
      ['schneiden sich um eine Zahnhöhe', 'Die Kopfkreise überschneiden sich. Die Teilkreise berühren sich nur.'],
      ['liegen einen Modul auseinander', 'Dann würden die Räder nicht richtig kämmen.'],
      ['werden im Eingriff weggelassen', 'Die Teilkreise zeichnet man immer ganz.'],
    ])],
    tipps: () => ['Auf den Teilkreisen rollen die Räder aufeinander ab.', 'Zwei Kreise, die aufeinander abrollen, berühren sich.', 'Achsabstand a = (d_1 + d_2) : 2'],
    loesung: () => ['Die Teilkreise berühren sich (Wälzpunkt). Die Kopfkreise überschneiden sich, beide werden ganz gezeichnet.'],
  }),

  task({
    id: 'zd7', karte: 'paar', stufe: 2, familie: 'bild', src: 'nach Tabellenbuch S. 122',
    title: 'Eingriff im Schnitt',
    gen: () => ({ o: reihen() }),
    draw: () => radpaar({ nr: true }),
    text: () => 'Links sind beide Räder im Schnitt durch die Achsen gezeichnet. Bei Nummer 1 liegen die Zähne beider Räder hintereinander.',
    asks: (p) => [linie('Wie zeichnest du die Kopflinie 1 des einen Rades im Eingriff?', p.o[0], STRICH, 'Ein Zahn steht vorne, der andere liegt dahinter. Der hintere Kopf ist verdeckt.')],
    tipps: () => ['Im Eingriff liegen zwei Zähne hintereinander.', 'Ein Rad steht vorne, das andere ist dahinter.', 'Verdeckte Kanten: schmale Strichlinie.'],
    loesung: () => ['Im Eingriff zeichnet man den Kopf des einen Rades verdeckt: schmale Strichlinie. Das andere Rad bleibt sichtbar (breite Linien).'],
  }),

  task({
    id: 'zd8', karte: 'paar', stufe: 2, familie: 'rechnen',
    title: 'Achsabstand für die Zeichnung',
    gen: () => ({ m: pick(MODULE), z1: pick([16, 18, 20, 22, 24]), z2: pick([36, 40, 44, 48, 50, 60]) }),
    draw: () => radpaar({ a: 'a = ?' }),
    text: (p) => `Du zeichnest das Radpaar. Modul m = ${fmt(p.m)} mm, z<sub>1</sub> = ${p.z1}, z<sub>2</sub> = ${p.z2}. Wie gross ist der Achsabstand a?`,
    asks: (p) => [{ k: 'a', unit: 'mm', v: (p.m * (p.z1 + p.z2)) / 2 }],
    fehler: (p) => [
      { ask: 0, v: p.m * (p.z1 + p.z2), msg: 'Du hast die beiden Teilkreisdurchmesser addiert. Der Achsabstand ist die Hälfte davon (Radien).' },
      { ask: 0, v: (p.m * (p.z1 + p.z2)) / 2 + 2 * p.m, msg: 'Du hast mit den Kopfkreisen gerechnet. Es berühren sich die Teilkreise.' },
    ],
    tipps: () => ['Die Teilkreise berühren sich.', 'Achsabstand = Radius 1 + Radius 2.', 'a = m · (z_1 + z_2) : 2'],
    loesung: (p) => [`d_1 = ${fmt(p.m)} · ${p.z1} = ${fmt(p.m * p.z1)} mm, d_2 = ${fmt(p.m)} · ${p.z2} = ${fmt(p.m * p.z2)} mm`, `a = (d_1 + d_2) : 2 = ${fmt((p.m * (p.z1 + p.z2)) / 2)} mm`],
  }),

  task({
    id: 'zd9', karte: 'paar', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: Radpaar',
    gen: () => ({ f: pick(['beideVoll', 'teilkreiseAbstand'] as PaarFehler[]), o: reihen() }),
    draw: (p) => radpaar({ fehler: p.f, titel: 'Radpaar mit einem Fehler' }),
    text: () => 'In dieser Zeichnung des Radpaars steckt ein Fehler. Welcher?',
    asks: (p) => {
      const T: Record<PaarFehler, string> = {
        beideVoll: 'Im Schnitt sind beide Köpfe im Eingriff sichtbar.',
        teilkreiseAbstand: 'Die Teilkreise berühren sich nicht.',
      };
      const andere = (Object.keys(T) as PaarFehler[]).filter((x) => x !== p.f).map((x) => [T[x], 'Das ist hier richtig gezeichnet.'] as [string, string]);
      return [wahl('Falsch ist', p.o[0], T[p.f as PaarFehler], [...andere,
        ['Die Teilkreise sind Strichpunktlinien.', 'Das ist richtig so.'],
        ['Die Zähne im Schnitt sind weiss.', 'Das ist richtig so: Zähne schraffiert man nicht.']])];
    },
    tipps: () => ['Schau zuerst die Vorderansicht an: Berühren sich die Strichpunktkreise?', 'Dann den Schnitt: Ist im Eingriff eine Strichlinie?', 'Teilkreise berühren sich, ein Kopf im Eingriff ist verdeckt.'],
    loesung: (p) => [p.f === 'beideVoll' ? 'Im Eingriff muss der Kopf des einen Rades verdeckt sein (schmale Strichlinie).' : 'Die Teilkreise müssen sich berühren. Der Achsabstand ist zu gross.'],
  }),

  task({
    id: 'zd10', karte: 'paar', stufe: 1, familie: 'bild', src: 'nach Tabellenbuch S. 122',
    title: 'Schrägverzahnung: Gegenrad',
    gen: () => ({ r1: pick(['links', 'rechts'] as Steigung[]), o: reihen() }),
    draw: (p) => schraeg(p.r1, gegen(p.r1), { text1: `${p.r1} steigend`, text2: '?' }),
    text: (p) => `Das obere Rad ist schrägverzahnt, <b>${p.r1} steigend</b>. Wie steigt das aussenliegende Gegenrad?`,
    asks: (p) => [wahl('Das Gegenrad ist', p.o[0], `${gegen(p.r1)} steigend`, [
      [`${p.r1} steigend`, 'Bei aussenliegendem Gegenrad steigen die Zähne gegensinnig. Sonst passen die Flanken nicht aufeinander.'],
      ['geradverzahnt', 'Ein schrägverzahntes Rad braucht ein schrägverzahntes Gegenrad.'],
    ])],
    tipps: () => ['Schau die drei schmalen Linien an.', 'Im Eingriff stehen die Zähne der beiden Räder gegeneinander.', 'Aussen kämmende Räder: einmal links, einmal rechts steigend.'],
    loesung: (p) => [`Gegenrad: ${gegen(p.r1)} steigend. Die drei schmalen Volllinien zeigen in die andere Richtung.`],
  }),

  task({
    id: 'zd11', karte: 'paar', stufe: 2, familie: 'bild', src: 'nach Tabellenbuch S. 122',
    title: 'Schrägverzahnung lesen',
    gen: () => ({ r1: pick(['links', 'rechts'] as Steigung[]), o: reihen() }),
    draw: (p) => schraeg(p.r1, gegen(p.r1)),
    text: () => 'Die beiden Räder sind in der Ansicht gezeichnet. Die Achsen liegen waagrecht.',
    asks: (p) => [
      wahl('a) Woran erkennst du die Schrägverzahnung?', p.o[0], 'drei schmale Volllinien', [
        ['drei breite Volllinien', 'Die Linien zeigen nur die Richtung. Sie sind schmal.'],
        ['drei schmale Strichlinien', 'Die Linien sind nicht verdeckt. Es sind schmale Volllinien.'],
        ['drei Strichpunktlinien', 'Strichpunkt gehört dem Teilkreis.'],
      ]),
      wahl('b) Wie steigt das obere Rad?', p.o[1], `${p.r1} steigend`, [[`${gegen(p.r1)} steigend`, 'Vergleiche mit dem Buch: Linien wie «/» bei waagrechter Achse heissen links steigend, wie «\\» rechts steigend.']]),
    ],
    tipps: () => ['Die Linien sind Hilfslinien für die Zahnrichtung.', 'Achse waagrecht: «/» = links steigend, «\\» = rechts steigend.', 'Das Gegenrad steigt immer gegensinnig.'],
    loesung: (p) => ['a) Drei schmale Volllinien in Zahnrichtung.', `b) Oben ${p.r1} steigend, unten ${gegen(p.r1)} steigend.`],
  }),

  task({
    id: 'zd12', karte: 'paar', stufe: 2, familie: 'fehler',
    title: 'Fehler finden: Schrägverzahnung',
    gen: () => ({ r: pick(['links', 'rechts'] as Steigung[]), o: reihen() }),
    draw: (p) => schraeg(p.r, p.r, { text1: `${p.r} steigend`, text2: `${p.r} steigend`, titel: 'Schrägverzahntes Radpaar mit einem Fehler' }),
    text: () => 'Ein Kollege hat das aussen kämmende Radpaar gezeichnet. Was stimmt nicht?',
    asks: (p) => [wahl('Fehler', p.o[0], 'Beide Räder steigen gleich.', [
      ['Die Linien sind zu schmal.', 'Schmale Volllinien sind richtig.'],
      ['Es fehlt eine vierte Linie.', 'Drei Linien genügen.'],
      ['Der Teilkreis ist falsch.', 'Die Teilkreislinien sind richtig.'],
    ])],
    tipps: () => ['Vergleiche die Linienrichtung oben und unten.', 'Aussen kämmende Räder steigen gegensinnig.', 'Ein Rad links, das andere rechts steigend.'],
    loesung: (p) => [`Beide Räder sind ${p.r} steigend gezeichnet. Das Gegenrad muss ${gegen(p.r)} steigend sein.`],
  }),

  // ------------------------------------------------------------ Andere Verzahnungen erkennen
  task({
    id: 'zd13', karte: 'arten', stufe: 1, familie: 'bild', src: 'nach Tabellenbuch S. 122',
    title: 'Welche Darstellung ist es?',
    gen: () => { const a = mische(8).slice(0, 4); return { a, z: pick([0, 1, 2, 3]) }; },
    draw: (p) => arten(p.a.map((i: number) => (Object.keys(ART_NAME) as Art[])[i])),
    text: (p) => `Welches Bild zeigt: <b>${ART_NAME[(Object.keys(ART_NAME) as Art[])[p.a[p.z]]]}</b>?`,
    asks: (p) => {
      const alle = Object.keys(ART_NAME) as Art[];
      return [{ kind: 'choice' as const, k: 'Bild', opts: ['A', 'B', 'C', 'D'], a: p.z,
        why: p.a.map((i: number, j: number) => (j === p.z ? undefined : `Bild ${BUCHSTABE[j]} zeigt: ${ART_NAME[alle[i]]}.`)) }];
    },
    tipps: () => ['Kreise = Ansicht von vorne. Rechtecke = Ansicht von der Seite.', 'Kegelrad: Zähne laufen auf eine Spitze zu. Schneckenrad: Kopf als Bogen.', 'Kette als Strichpunktlinie, Zahnriemen als breiter Umriss.'],
    loesung: (p) => [`Bild ${BUCHSTABE[p.z]}: ${ART_NAME[(Object.keys(ART_NAME) as Art[])[p.a[p.z]]]}.`],
  }),

  task({
    id: 'zd14', karte: 'arten', stufe: 2, familie: 'umgekehrt', src: 'nach Tabellenbuch S. 122',
    title: 'Was zeigt das Bild?',
    gen: () => { const a = mische(8).slice(0, 4); return { a, z: pick([0, 1, 2, 3]) }; },
    draw: (p) => arten(p.a.map((i: number) => (Object.keys(ART_NAME) as Art[])[i])),
    text: (p) => `Was zeigt Bild <b>${BUCHSTABE[p.z]}</b>?`,
    asks: (p) => {
      const alle = Object.keys(ART_NAME) as Art[];
      const namen = p.a.map((i: number) => ART_NAME[alle[i]]);
      return [{ kind: 'choice' as const, k: `Bild ${BUCHSTABE[p.z]}`, opts: namen, a: p.z,
        why: namen.map((n: string, j: number) => (j === p.z ? undefined : `${n} ist Bild ${BUCHSTABE[j]}.`)) }];
    },
    tipps: () => ['Zuerst: Rad von vorne (Kreise) oder von der Seite?', 'Zwei Räder mit Linie dazwischen: Kette oder Riemen.', 'Ein Kreis im grossen Ring: innenliegendes Gegenrad.'],
    loesung: (p) => [`Bild ${BUCHSTABE[p.z]}: ${ART_NAME[(Object.keys(ART_NAME) as Art[])[p.a[p.z]]]}.`],
  }),

  task({
    id: 'zd15', karte: 'arten', stufe: 1, familie: 'bild', src: 'nach Tabellenbuch S. 122',
    title: 'Kettenräder zeichnen',
    gen: () => ({ o: reihen() }),
    draw: () => artGross('kette'),
    text: () => 'Zwei Kettenräder sind mit einer Kette verbunden. Die Glieder zeichnest du nicht.',
    asks: (p) => [linie('Mit welcher Linie zeichnest du die Kette?', p.o[0], STRICHP, 'Die Kette liegt auf den Teilkreisen. Man zeichnet ihren Verlauf wie die Teilkreise als Strichpunktlinie.')],
    tipps: () => ['Die Kette läuft auf dem Teilkreis der Kettenräder.', 'Welche Linie hat der Teilkreis?', 'Teilkreis und Kette: schmale Strichpunktlinie.'],
    loesung: () => ['Die Kette zeichnet man als schmale Strichpunktlinie, tangential an die Teilkreise.'],
  }),

  task({
    id: 'zd16', karte: 'arten', stufe: 2, familie: 'bild', src: 'nach Tabellenbuch S. 122',
    title: 'Stirnrad mit Zahnstange',
    gen: () => ({ o: reihen() }),
    draw: () => artGross('zahnstange'),
    text: () => 'Ein Stirnrad treibt eine Zahnstange an.',
    asks: (p) => [wahl('Die Strichpunktlinie der Zahnstange …', p.o[0], 'berührt den Teilkreis des Rades', [
      ['liegt auf der Kopflinie der Zahnstange', 'Auf der Kopflinie liegt eine breite Linie. Die Strichpunktlinie ist die Teillinie.'],
      ['geht durch die Radmitte', 'Durch die Radmitte geht die Mittellinie, nicht die Teillinie.'],
      ['berührt den Kopfkreis des Rades', 'Kopfkreis und Zahnstange überschneiden sich. Die Teillinie berührt den Teilkreis.'],
    ])],
    tipps: () => ['Eine Zahnstange ist ein Zahnrad mit unendlich grossem Durchmesser.', 'Ihr «Teilkreis» ist eine gerade Linie.', 'Wie beim Radpaar: Teillinie und Teilkreis berühren sich.'],
    loesung: () => ['Die Teillinie der Zahnstange (Strichpunkt) berührt den Teilkreis des Stirnrades. Das Rad rollt darauf ab.'],
  }),

  // ------------------------------------------------------------ Bemassen
  task({
    id: 'zd17', karte: 'bemassen', stufe: 1, familie: 'bild', src: 'nach Tabellenbuch S. 123',
    title: 'Angaben am Stirnrad',
    gen: () => { const n = pick([1, 2, 3, 4, 5, 6, 7]); const andere = mische(7).map((i) => i + 1).filter((x) => x !== n).slice(0, 3); return { n, andere, o: reihen() }; },
    draw: (p) => bemassung({ hervor: p.n }),
    text: (p) => `Was bedeutet die orange Nummer <b>${p.n}</b>?`,
    asks: (p) => [wahl(`Nummer ${p.n}`, p.o[0], KURZ[p.n], p.andere.map((x: number) => [KURZ[x], `Das ist Nummer ${x}.`] as [string, string]))],
    tipps: () => ['Masslinien mit zwei Pfeilen: Durchmesser oder Breite.', 'Dreieck mit Buchstabe: Bezug. Pfeil auf Fläche: Lauftoleranz.', 'Haken mit Strich: Oberflächenzeichen.'],
    loesung: (p) => [`${p.n}: ${BEMASS[p.n]}.`],
  }),

  task({
    id: 'zd18', karte: 'bemassen', stufe: 2, familie: 'umgekehrt', src: 'nach Tabellenbuch S. 123',
    title: 'Wo steht die Angabe?',
    gen: () => ({ n: pick([1, 2, 3, 4, 6, 7]) }),
    draw: () => bemassung(),
    text: (p) => `Welche Nummer zeigt: <b>${BEMASS[p.n]}</b>?`,
    asks: (p) => [{ kind: 'choice' as const, k: 'Nummer', opts: ['1', '2', '3', '4', '5', '6', '7'], a: p.n - 1,
      why: [1, 2, 3, 4, 5, 6, 7].map((x) => (x === p.n ? undefined : `${x} ist: ${KURZ[x]}.`)) }],
    tipps: () => ['Durchmesser: senkrechte Masslinien links.', 'Bezug A an der Bohrung, Lauftoleranzen zeigen auf Flächen.', 'Rundlauf zeigt auf den Kopfkreis, Planlauf auf die Stirnfläche.'],
    loesung: (p) => [`Nummer ${p.n}: ${BEMASS[p.n]}.`],
  }),

  task({
    id: 'zd19', karte: 'bemassen', stufe: 2, familie: 'begruenden', src: 'nach Tabellenbuch S. 123',
    title: 'Wann wird d_f bemasst?',
    gen: () => ({ o: reihen() }),
    draw: () => bemassung({ hervor: 2 }),
    text: () => 'Wann trägst du den Fusskreisdurchmesser d_f in die Zeichnung ein?',
    asks: (p) => [wahl('d_f wird bemasst,', p.o[0], 'wenn die Angabe der Zahnhöhe fehlt', [
      ['immer, zusammen mit dem Kopfkreis', 'Nicht immer. Nur wenn die Zahnhöhe sonst nicht festgelegt ist.'],
      ['nur bei schrägverzahnten Rädern', 'Das hat mit der Zahnrichtung nichts zu tun.'],
      ['nie, er steht nur in der Tabelle', 'Fehlt die Zahnhöhe, gehört d_f in die Zeichnung.'],
    ])],
    tipps: () => ['Kopfkreis d_a wird immer bemasst, mit Abmassen.', 'Der Fusskreis folgt aus Kopfkreis und Zahnhöhe.', 'Fehlt die Zahnhöhe, braucht die Werkstatt d_f.'],
    loesung: () => ['Der Fusskreisdurchmesser d_f wird bemasst, wenn die Angabe der Zahnhöhe fehlt (Tabellenbuch S. 123, Nummer 2).'],
  }),

  task({
    id: 'zd20', karte: 'angaben', stufe: 1, familie: 'begruenden', src: 'nach Tabellenbuch S. 123',
    title: 'Wo stehen Modul und Zähnezahl?',
    gen: () => ({ o: reihen() }),
    draw: () => tabelle({ m: 3, z: 22, q: '8 d 25', a: '99 ± 0,05', z2: 44 }),
    text: () => 'Modul, Zähnezahl und Verzahnungsqualität bemasst du nicht am Rad. Wo stehen sie?',
    asks: (p) => [wahl('Sie stehen', p.o[0], 'in einer Tabelle auf der Zeichnung oder einem Blatt', [
      ['als Mass am Teilkreis in der Ansicht', 'Am Rad stehen nur geometrische Angaben (d_a, b, Toleranzen).'],
      ['im Schriftfeld unter dem Werkstoff', 'Das Schriftfeld hat dafür keinen Platz.'],
      ['nur in der Stückliste der Baugruppe', 'Die Stückliste nennt Teile, nicht die Verzahnungsdaten.'],
    ])],
    tipps: () => ['Diese Angaben braucht die Werkstatt für Werkzeug und Maschine.', 'Sie stehen gesammelt an einem Ort.', 'Im Buch: «Angaben zur Verzahnung».'],
    loesung: () => ['In einer Tabelle, auf der Zeichnung oder auf einem besonderen Blatt. Sie dient zum Verzahnwerkzeug, zum Einstellen der Verzahnmaschine und zum Prüfen der Verzahnung.'],
  }),

  task({
    id: 'zd21', karte: 'angaben', stufe: 2, familie: 'rechnen', src: 'nach Tabellenbuch S. 123 (Beispiel m = 3, z = 22, Gegenrad 44)',
    title: 'Achsabstand aus der Tabelle',
    gen: () => pick([{ m: 3, z: 22, z2: 44, t: 0.05 }, { m: 2, z: 20, z2: 50, t: 0.04 }, { m: 2.5, z: 18, z2: 42, t: 0.05 }, { m: 4, z: 21, z2: 39, t: 0.06 }]),
    draw: (p) => tabelle({ m: p.m, z: p.z, q: '8 d 25', a: `? ± ${fmt(p.t, 2)}`, z2: p.z2 }, { frage: 'a' }),
    text: (p) => `In der Tabelle fehlt der Achsabstand. Berechne a) den Achsabstand a und b) sein Höchstmass (Toleranz ± ${fmt(p.t, 2)} mm).`,
    asks: (p) => {
      const a = (p.m * (p.z + p.z2)) / 2;
      return [{ k: 'a) a', unit: 'mm', v: a }, { k: 'b) Höchstmass', unit: 'mm', v: a + p.t, d: 2, tol: 0.0002 }];
    },
    fehler: (p) => [{ ask: 0, v: p.m * (p.z + p.z2), msg: 'Das ist die Summe der Teilkreisdurchmesser. Der Achsabstand ist die Hälfte.' }],
    tipps: () => ['Beide Räder haben denselben Modul.', 'a = m · (z + z_Gegenrad) : 2', 'Höchstmass = Nennmass + oberes Abmass.'],
    loesung: (p) => {
      const a = (p.m * (p.z + p.z2)) / 2;
      return [`a = ${fmt(p.m)} · (${p.z} + ${p.z2}) : 2 = ${fmt(a)} mm`, `Höchstmass = ${fmt(a)} + ${fmt(p.t, 2)} = ${fmt(a + p.t, 2)} mm`];
    },
  }),

  task({
    id: 'zd22', karte: 'angaben', stufe: 2, familie: 'bild', src: 'nach Tabellenbuch S. 123',
    title: 'Was heisst «8 d 25»?',
    gen: () => ({ q: pick([6, 7, 8, 9]), b: pick(['c', 'd', 'e']), t: pick([24, 25, 26]), o: reihen() }),
    draw: (p) => tabelle({ m: 3, z: 22, q: `${p.q} ${p.b} ${p.t}`, a: '99 ± 0,05', z2: 44 }, { hervor: 'q' }),
    text: (p) => `In der Tabelle steht bei Verzahnungsqualität, Toleranzfeld: <b>${p.q} ${p.b} ${p.t}</b>. Was bedeutet …`,
    asks: (p) => {
      const Q = 'Verzahnungsqualität', A = 'Zahndickenabmassreihe', T = 'Zahndickentoleranz', M = 'Modulreihe';
      const w = (r: string): [string, string][] => [Q, A, T, M].filter((x) => x !== r).map((x) => [x, `Das ist nicht ${x}.`]);
      return [
        wahl(`a) die ${p.q}?`, p.o[0], Q, w(Q).map(([x]) => [x, 'Die Zahl vorne (1 … 12) ist die Verzahnungsqualität.'] as [string, string])),
        wahl(`b) das ${p.b}?`, p.o[1], A, w(A).map(([x]) => [x, 'Der Buchstabe (a … h) ist die Zahndickenabmassreihe.'] as [string, string])),
        wahl(`c) die ${p.t}?`, p.o[2], T, w(T).map(([x]) => [x, 'Die Zahl hinten (21 … 30) ist die Zahndickentoleranz.'] as [string, string])),
      ];
    },
    tipps: () => ['Drei Teile: Zahl, Buchstabe, Zahl.', 'Die erste Zahl geht von 1 bis 12, die zweite von 21 bis 30.', 'Qualität · Abmassreihe · Toleranz.'],
    loesung: (p) => [`${p.q}: Verzahnungsqualität (1 … 12)`, `${p.b}: Zahndickenabmassreihe (a … h)`, `${p.t}: Zahndickentoleranz (Toleranzreihen 21 … 30)`],
  }),

  task({
    id: 'zd23', karte: 'angaben', stufe: 3, familie: 'umgekehrt',
    title: 'Modul aus dem Kopfkreis',
    gen: () => ({ m: pick(MODULE), z: pick([18, 20, 22, 24, 28, 30]), z2: pick([40, 44, 48, 50]) }),
    draw: (p) => tabelle({ m: p.m, z: p.z, q: '8 d 25', a: '?', z2: p.z2 }, { frage: 'm' }),
    text: (p) => `Die Tabelle ist verschmutzt. Du misst am Rad mit ${p.z} Zähnen den Kopfkreis d_a = ${fmt(p.m * (p.z + 2))} mm. Bestimme a) den Modul m und b) den Achsabstand a zum Gegenrad mit ${p.z2} Zähnen.`,
    asks: (p) => [{ k: 'a) m', unit: 'mm', v: p.m }, { k: 'b) a', unit: 'mm', v: (p.m * (p.z + p.z2)) / 2 }],
    fehler: (p) => [{ ask: 0, v: (p.m * (p.z + 2)) / p.z, msg: 'Du hast d_a : z gerechnet. Beim Kopfkreis gilt d_a = m · (z + 2), also m = d_a : (z + 2).' }],
    tipps: () => ['d_a = m · (z + 2)', 'm = d_a : (z + 2)', 'a = m · (z_1 + z_2) : 2'],
    loesung: (p) => [`a) m = ${fmt(p.m * (p.z + 2))} : (${p.z} + 2) = ${fmt(p.m)} mm`, `b) a = ${fmt(p.m)} · (${p.z} + ${p.z2}) : 2 = ${fmt((p.m * (p.z + p.z2)) / 2)} mm`],
  }),

  // ------------------------------------------------------------ Verzahnungsqualität
  task({
    id: 'zd24', karte: 'angaben', stufe: 1, familie: 'bild', src: 'nach Tabellenbuch S. 123',
    title: 'Qualität nach Anwendung',
    gen: () => ({ i: pick([0, 1, 2, 3, 4, 5]), o: reihen() }),
    draw: (p) => qualitaet('anwendung', { hervor: ANWENDUNG[p.i][0] }),
    text: (p) => `Welche Verzahnungsqualitäten sind für <b>${ANWENDUNG[p.i][0]}</b> üblich?`,
    asks: (p) => {
      const t = ([, a, b]: [string, number, number]) => `${a} bis ${b}`;
      const r = t(ANWENDUNG[p.i]);
      const falsch = [...new Set(ANWENDUNG.map(t))].filter((x) => x !== r).slice(0, 3);
      return [wahl('Qualität', p.o[0], r, falsch.map((x) => [x, 'Lies den orangen Balken: Wo beginnt und wo endet er?'] as [string, string]))];
    },
    tipps: () => ['Suche die Zeile im Bild.', 'Lies die Zahlen über dem Anfang und dem Ende des Balkens.', 'Kleine Zahl = genaue Verzahnung.'],
    loesung: (p) => [`${ANWENDUNG[p.i][0]}: Qualität ${ANWENDUNG[p.i][1]} bis ${ANWENDUNG[p.i][2]}.`, 'Qualität 1 ist am genauesten, 12 am gröbsten.'],
  }),

  task({
    id: 'zd25', karte: 'angaben', stufe: 2, familie: 'bild', src: 'nach Tabellenbuch S. 123',
    title: 'Welches Verfahren schafft das?',
    gen: () => {
      for (;;) {
        const q = pick([3, 4, 5, 6, 7, 8, 9, 10, 11]);
        const ja = HERSTELLUNG.filter(([, a, b]) => q >= a && q <= b), nein = HERSTELLUNG.filter(([, a, b]) => q < a || q > b);
        if (ja.length && nein.length >= 2) return { q, r: pick(ja)[0], f: mische(nein.length).slice(0, 3).map((i) => nein[i][0]), o: reihen() };
      }
    },
    draw: (p) => qualitaet('herstellung', { markiere: p.q }),
    text: (p) => `Ein Zahnrad braucht die Verzahnungsqualität <b>${p.q}</b>. Mit welchem Verfahren kannst du es herstellen?`,
    asks: (p) => [wahl('Verfahren', p.o[0], p.r, p.f.map((x: string) => [x, `Der Balken von «${x}» reicht nicht bis zur orangen Linie bei ${p.q}.`] as [string, string]))],
    tipps: () => ['Die orange Linie zeigt die verlangte Qualität.', 'Welche Balken kreuzt die Linie?', 'Nur diese Verfahren erreichen die Qualität.'],
    loesung: (p) => [`Qualität ${p.q} erreichen: ${HERSTELLUNG.filter(([, a, b]) => p.q >= a && p.q <= b).map((x) => x[0]).join('; ')}.`],
  }),

  task({
    id: 'zd26', karte: 'angaben', stufe: 3, familie: 'kette', src: 'nach Tabellenbuch S. 123',
    title: 'Von der Anwendung zum Verfahren',
    gen: () => {
      for (;;) {
        const i = pick([0, 1, 3, 4, 5]);
        const q = ANWENDUNG[i][1];
        const ja = HERSTELLUNG.filter(([, a, b]) => q >= a && q <= b), nein = HERSTELLUNG.filter(([, a, b]) => q < a || q > b);
        if (ja.length && nein.length >= 2) return { i, q, r: pick(ja)[0], f: mische(nein.length).slice(0, 3).map((k) => nein[k][0]), o: reihen() };
      }
    },
    draw: (p) => qualitaet('anwendung', { hervor: ANWENDUNG[p.i][0] }),
    text: (p) => `Ein Zahnrad für <b>${ANWENDUNG[p.i][0]}</b> soll die beste übliche Qualität dieser Anwendung haben. a) Welche Qualität ist das? b) Welches Verfahren erreicht sie? (Herstellung: Tipp 3 oder Buch S. 123)`,
    loesungsbild: (p) => qualitaet('herstellung', { markiere: p.q }),
    asks: (p) => [
      { k: 'a) Qualität', unit: '', v: p.q },
      wahl('b) Verfahren', p.o[0], p.r, p.f.map((x: string) => [x, `«${x}» erreicht Qualität ${p.q} nicht.`] as [string, string])),
    ],
    tipps: () => ['Beste Qualität = kleinste Zahl im Balken.', 'Dann im zweiten Balkenbild (Herstellung) diese Zahl suchen.', 'honen 1–6, schleifen 2–8, schaben 5–8, walzfräsen 5–10, formfräsen 7–12, stanzen 8–12.'],
    loesung: (p) => [`a) ${ANWENDUNG[p.i][0]}: Qualität ${ANWENDUNG[p.i][1]} bis ${ANWENDUNG[p.i][2]}, die beste ist ${p.q}.`, `b) Qualität ${p.q} erreichen: ${HERSTELLUNG.filter(([, a, b]) => p.q >= a && p.q <= b).map((x) => x[0]).join('; ')}.`],
  }),
];
