// Karte «Zusammenbau lesen: Lagerung und Kupplung» (R2, 18.12.2026). Eigene Zeichnungen nach der Art der Vorlagen
// Machine World 4.10.12 und 4.10.13. Die Dichtungs-Bezeichnungen fragt schon das Kapitel Dichtungen (di25, di26) ab.
// Hier geht es ums Lesen: Teile, Schraffur, ungeschnittene Teile, Halbschnitt, vereinfachte Darstellung (NA S. 50–54, 151).
import { task, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import * as Z from './bilder-zusammenbau';

const reihen = (n = 6) => [...Array(n)].map(() => mische(5));
const ziehe = <T>(a: readonly T[], n: number): T[] => mische(a.length).slice(0, n).map((i) => a[i]);

const L_WARUM: Record<Z.LPos, string> = {
  gehaeuse: 'Das grösste schraffierte Teil aussen, mit der Bohrung für die Lager: das Gehäuse.',
  deckel: 'Das Teil links mit Flansch, Zentrieransatz und Schraube: der Lagerdeckel.',
  welle: 'Das lange, nicht schraffierte Teil auf der Achse mit Bruchlinien an den Enden: die Welle.',
  lager: 'Zwei schraffierte Ringe mit einer Kugel dazwischen: das Rillenkugellager.',
  huelse: 'Das eng schraffierte Rohr zwischen den Aussenringen: die Distanzhülse.',
  schraube: 'Kopf und Schaft, nicht geschnitten, mit Kernlinie im Gewinde: die Zylinderschraube.',
  rwdr: 'Viereck mit Diagonalkreuz zwischen Deckel und Welle: der Radial-Wellendichtring (allgemeines Symbol).',
  oring: 'Kleiner schwarzer Kreis in einer Nut: der O-Ring (geschwärzt).',
};
const K_WARUM: Record<Z.KPos, string> = {
  muffe: 'Das linke Grundteil mit Sechskant, in dem die Kugeln sitzen: die Kupplungsmuffe.',
  stecker: 'Das rechte Teil, das in die Muffe gesteckt wird: der Kupplungsstecker.',
  huelse: 'Das gerändelte Rohr aussen, das die Kugeln hält: die Schiebehülse.',
  kugel: 'Der weisse Kreis in der Muffenwand: die Kugel (ungeschnitten).',
  feder: 'Die Reihe kleiner schwarzer Kreise: die Drahtquerschnitte der Druckfeder.',
  kegel: 'Das weisse Teil auf der Achse mit Kegel und Stössel: der Ventilkegel (ungeschnitten).',
  oring: 'Der kleine schwarze Kreis in der Nut der Muffe: der O-Ring.',
};

const zsb1 = task({
  id: 'zsb1', karte: 'zusammenbau', stufe: 1, familie: 'bild', src: 'nach Machine World 4.10.12 (eigene Zeichnung)',
  title: 'Teile der Lagerung benennen',
  gen: () => ({ n: ziehe(Z.LPOS, 4), o: reihen() }),
  draw: (p) => Z.lagerung({ nummern: p.n }),
  text: () => 'Lagerung einer Welle ⌀30 mit zwei Rillenkugellagern 6206 im Schnitt. Gezeichnet ist nur die Hälfte über der Achse. Benenne die Teile 1 bis 4.',
  asks: (p) => (p.n as Z.LPos[]).map((v, i) => wahl(`Teil ${i + 1}`, p.o[i], Z.LPOS_NAME[v], ziehe(Z.LPOS.filter((x) => x !== v), 3).map((x) => [Z.LPOS_NAME[x], L_WARUM[v]] as [string, string]))),
  tipps: () => ['Folge der blauen Linie bis zum Punkt auf dem Teil.', 'Schraffiert = geschnitten. Welle und Schraube bleiben weiss.', 'Wälzlager: zwei Ringe, dazwischen eine Kugel.'],
  loesung: (p) => (p.n as Z.LPos[]).map((v, i) => `${i + 1}: ${Z.LPOS_NAME[v]}. ${L_WARUM[v]}`),
  loesungsbild: () => Z.lagerung({ nummern: Z.LPOS }),
});

type Paar = { f: Z.LFlaeche; gleich: boolean; warum: string };
const PAARE: Paar[] = [
  { f: 'B', gleich: true, warum: 'A und B haben dieselbe Richtung und denselben Abstand. Die Schmierbohrung schneidet das Gehäuse in der Schnittebene in zwei Flächen.' },
  { f: 'C', gleich: false, warum: 'C ist in die andere Richtung schraffiert. Das ist der Deckel, ein Nachbarteil.' },
  { f: 'D', gleich: false, warum: 'D hat einen viel engeren Abstand. Das ist die Distanzhülse.' },
];

const zsb2 = task({
  id: 'zsb2', karte: 'zusammenbau', stufe: 2, familie: 'bild', src: 'NA S. 53 (Schraffuren)',
  title: 'Gleiche Schraffur, gleiches Teil?',
  gen: () => ({ q: pick(PAARE), o: reihen() }),
  draw: (p) => Z.lagerung({ flaechen: ['A', (p.q as Paar).f] }),
  text: (p) => `Vergleiche die Schraffur der Flächen A und ${(p.q as Paar).f}.`,
  asks: (p) => {
    const q = p.q as Paar;
    return [
      wahl(`a) A und ${q.f} gehören zu`, p.o[0], q.gleich ? 'demselben Teil' : 'zwei verschiedenen Teilen', [
        [q.gleich ? 'zwei verschiedenen Teilen' : 'demselben Teil', q.warum],
        ['einem Normteil aus dem Katalog', 'Schraffierte Teile werden hier selbst hergestellt. Volle Teile wie Welle und Schraube sind weiss.'],
      ]),
      wahl('b) Woran erkennst du Flächen desselben Teils?', p.o[1], 'gleiche Richtung und gleicher Abstand', [
        ['gleiche Richtung, Abstand beliebig', 'Ein anderer Abstand zeigt ein anderes Teil an.'],
        ['gleicher Abstand, Richtung beliebig', 'Eine andere Richtung zeigt ein anderes Teil an.'],
        ['gleiche Linienbreite der Umrisse', 'Alle sichtbaren Kanten haben die gleiche breite Linie.'],
      ]),
    ];
  },
  tipps: () => ['Schau auf die Richtung der Schraffurlinien und auf ihren Abstand.', 'Ein Teil hat überall dieselbe Schraffur, auch wenn eine Bohrung es in zwei Flächen teilt.'],
  loesung: (p) => [`a) ${(p.q as Paar).warum}`, 'b) NA S. 53: Einzelne Schnittflächen desselben Teils werden gleichartig schraffiert. Aneinandergrenzende Teile bekommen eine andere Richtung oder einen anderen Abstand.'],
  loesungsbild: () => Z.lagerung({ flaechen: ['A', 'B', 'C', 'D'] }),
});

type Art = 'geschnitten' | 'ungeschnitten' | 'geschwärzt';
const L_ART: Partial<Record<Z.LPos, Art>> = { gehaeuse: 'geschnitten', deckel: 'geschnitten', huelse: 'geschnitten', welle: 'ungeschnitten', schraube: 'ungeschnitten', oring: 'geschwärzt' };
const ART_TEXT: Record<Art, string> = { geschnitten: 'geschnitten und schraffiert', ungeschnitten: 'ungeschnitten (weiss)', geschwärzt: 'geschnitten und geschwärzt' };
const ART_WARUM: Record<Art, string> = {
  geschnitten: 'Hohle oder grosse Teile werden geschnitten und schraffiert.',
  ungeschnitten: 'Wellen und Befestigungselemente schneidet man nicht längs (NA S. 51, 2.4.4).',
  geschwärzt: 'Schmale Schnittflächen dürfen geschwärzt werden (NA S. 54).',
};

const zsb3 = task({
  id: 'zsb3', karte: 'zusammenbau', stufe: 1, familie: 'bild', src: 'NA S. 51 und 54',
  title: 'Geschnitten, ungeschnitten oder geschwärzt?',
  gen: () => ({ n: ziehe(Object.keys(L_ART) as Z.LPos[], 3), o: reihen() }),
  draw: (p) => Z.lagerung({ nummern: p.n }),
  text: () => 'Wie sind die Teile 1 bis 3 im Schnitt dargestellt?',
  asks: (p) => (p.n as Z.LPos[]).map((v, i) => {
    const a = L_ART[v]!;
    return wahl(`Teil ${i + 1} (${Z.LPOS_NAME[v]})`, p.o[i], ART_TEXT[a], (Object.keys(ART_TEXT) as Art[]).filter((x) => x !== a).map((x) => [ART_TEXT[x], ART_WARUM[a]] as [string, string]));
  }),
  tipps: () => ['Volle Teile wie Welle und Schraube zeigen im Längsschnitt nichts Neues.', 'Sehr dünne Schnittflächen sind schwarz ausgefüllt statt schraffiert.'],
  loesung: (p) => (p.n as Z.LPos[]).map((v, i) => `${i + 1} ${Z.LPOS_NAME[v]}: ${ART_TEXT[L_ART[v]!]}. ${ART_WARUM[L_ART[v]!]}`),
});

const zsb4 = task({
  id: 'zsb4', karte: 'zusammenbau', stufe: 2, familie: 'bild', src: 'NA S. 151 (Fig. 151/1 und 151/4), TB S. 86',
  title: 'Wälzlager und Dichtung vereinfacht',
  gen: () => ({ o: reihen() }),
  draw: () => Z.lagerung({ vereinfacht: true }),
  text: () => 'Dieselbe Lagerung, aber vereinfacht gezeichnet. Die zwei Lager und der Wellendichtring sind nur noch Vierecke mit einem Kreuz.',
  asks: (p) => [
    wahl('a) Viereck mit aufrechtem Kreuz (+)', p.o[0], 'Wälzlager', [['Dichtung', 'Die Dichtung hat ein Diagonalkreuz (×).'], ['Gleitlager', 'Für Gleitlager gibt es dieses Symbol nicht.'], ['Distanzhülse', 'Die Hülse ist schraffiert.']]),
    wahl('b) Viereck mit Diagonalkreuz (×)', p.o[1], 'Dichtung', [['Wälzlager', 'Das Wälzlager hat ein aufrechtes Kreuz (+).'], ['Passfeder', 'Eine Passfeder liegt in einer Nut der Welle.'], ['Sicherungsring', 'Ein Sicherungsring liegt in einer Nut, ohne Kreuz.']]),
    wahl('c) Was muss beim Viereck massstäblich sein?', p.o[2], 'Lage und Grösse', [['nur die Lage', 'Auch die Grösse muss stimmen. Sonst passt der Platz nicht.'], ['nur die Grösse', 'Auch die Lage muss stimmen.'], ['gar nichts', 'NA S. 151: Lage und Grösse müssen massstäblich sein.']]),
  ],
  tipps: () => ['NA S. 151: allgemeines Symbol, wenn die Art nicht gezeigt werden muss.', 'Kreuz «+» oder Kreuz «×»?'],
  loesung: () => ['a) Wälzlager: Viereck mit freistehendem, aufrechtem Kreuz (NA Fig. 151/4, TB S. 86).', 'b) Dichtung: Viereck mit Diagonalkreuz (NA Fig. 151/1). Mit Pfeil, wenn die Dichtrichtung wichtig ist.', 'c) Lage und Grösse des Vierecks sind massstäblich gezeichnet. Die genaue Art steht in der Stückliste.'],
  loesungsbild: () => Z.lagerung({ nummern: ['lager', 'rwdr'] }),
});

const zsb5 = task({
  id: 'zsb5', karte: 'zusammenbau', stufe: 1, familie: 'bild', src: 'NA S. 50–51 (Halbschnitt)',
  title: 'Halbschnitt erkennen',
  gen: () => ({ o: reihen() }),
  draw: () => Z.kupplungHalb(),
  text: () => 'Schnellverschlusskupplung für Hydraulikschläuche, zusammengesteckt.',
  asks: (p) => [
    wahl('a) Darstellung', p.o[0], 'Halbschnitt', [['Vollschnitt', 'Beim Vollschnitt wäre auch die obere Hälfte geschnitten.'], ['Teilschnitt', 'Ein Teilschnitt hat eine Bruchlinie (Zickzack oder Freihand).'], ['Ansicht', 'Die untere Hälfte ist schraffiert, also geschnitten.']]),
    wahl('b) Ansicht und Schnitt trennt', p.o[1], 'die Mittellinie', [['eine Bruchlinie', 'Die Bruchlinie gehört zum Teilschnitt.'], ['eine Volllinie breit', 'Die Grenze ist die Symmetrieachse, keine Kante.'], ['die Schnittlinie', 'Die Schnittlinie zeigt die Lage der Schnittebene in einer anderen Ansicht.']]),
    wahl('c) Warum fehlen oben die verdeckten Kanten?', p.o[2], 'Der Schnitt unten zeigt das Innere schon.', [['Verdeckte Kanten zeichnet man nie.', 'In normalen Ansichten darf man sie zeichnen, wenn es hilft.'], ['Die obere Hälfte ist ein Normteil.', 'Oben und unten ist dasselbe Teil.'], ['Die obere Hälfte ist hohl.', 'Hohl ist das Teil oben wie unten.']]),
  ],
  tipps: () => ['Vergleiche die obere und die untere Hälfte.', 'Das Teil ist symmetrisch zur Achse.', 'NA S. 51: Im Halbschnitt keine verdeckten Kanten.'],
  loesung: () => ['a) Halbschnitt: eine Hälfte Ansicht, eine Hälfte Schnitt (NA S. 50).', 'b) Ansicht und Schnitt sind durch die Mittellinie getrennt.', 'c) Das Innere sieht man in der Schnitthälfte. Darum zeichnet man im Halbschnitt keine verdeckten Kanten (NA S. 51).'],
  loesungsbild: () => Z.kupplungHalb({ nummern: Z.KPOS }),
});

type KSt = { s: Z.KStelle; r: string; f: [string, string][] };
const K_STELLEN: KSt[] = [
  { s: 'raendel', r: 'Rändel in der Ansicht', f: [['Schraffur im Schnitt', 'Die Stelle liegt in der oberen Hälfte, der Ansicht. Dort wird nichts geschnitten.'], ['Gewinde in der Ansicht', 'Gewinde zeigt man mit einer schmalen Kernlinie, nicht mit Kreuzlinien.']] },
  { s: 'oring', r: 'schmale Schnittfläche, geschwärzt', f: [['Normteil, darum schwarz', 'Normteile wie Kugel und Feder sind nicht einfach schwarz. Schwarz heisst: schmale Schnittfläche.'], ['verdeckte Kante, gefüllt', 'Verdeckte Kanten sind Strichlinien.']] },
  { s: 'kugel', r: 'Kugel, ungeschnitten', f: [['Bohrung, leer', 'In der Bohrung sitzt etwas. Der Kreis hat eine Mitte und eine breite Umrisslinie.'], ['Kugel, geschnitten', 'Kugeln werden nie geschnitten. Darum ist sie weiss.']] },
  { s: 'muffe2', r: 'Teil der Kupplungsmuffe', f: [['Teil der Schiebehülse', 'Die Hülse ist enger und in die andere Richtung schraffiert.'], ['Teil des Steckers', 'Der Stecker ist in die andere Richtung schraffiert.']] },
];

const zsb6 = task({
  id: 'zsb6', karte: 'zusammenbau', stufe: 2, familie: 'bild', src: 'NA S. 51–54',
  title: 'Stellen in der Kupplung lesen',
  gen: () => ({ st: ziehe(K_STELLEN, 3), o: reihen() }),
  draw: (p) => Z.kupplungHalb({ stellen: (p.st as KSt[]).map((x) => x.s) }),
  text: () => 'Was ist an den orange markierten Stellen gezeichnet?',
  asks: (p) => (p.st as KSt[]).map((x, i) => {
    const t = { raendel: 'A', oring: 'B', kugel: 'C', muffe2: 'D' }[x.s];
    return wahl(`Stelle ${t}`, p.o[i], x.r, x.f);
  }),
  tipps: () => ['Oben Ansicht, unten Schnitt.', 'Kreuzlinien in der Ansicht sind keine Schraffur.', 'Gleiche Schraffur = gleiches Teil.'],
  loesung: (p) => (p.st as KSt[]).map((x) => ({
    raendel: 'A: Rändel (Kreuzrändel) auf der Schiebehülse, damit man sie gut greifen kann. Oben ist Ansicht.',
    oring: 'B: Der O-Ring ist eine schmale Schnittfläche und darum geschwärzt (NA S. 54).',
    kugel: 'C: Die Kugel ist nicht geschnitten. Sie hält den Stecker in der Muffe.',
    muffe2: 'D: Gleiche Richtung und gleicher Abstand wie die Muffe. Die Bohrung für die Kugel trennt die Muffe im Schnitt in zwei Flächen.',
  }[x.s])),
  loesungsbild: () => Z.kupplungHalb({ stellen: ['raendel', 'oring', 'kugel', 'muffe2'] }),
});

const zsb7 = task({
  id: 'zsb7', karte: 'zusammenbau', stufe: 2, familie: 'bild', src: 'nach Machine World 4.10.13 (eigene Zeichnung)',
  title: 'Teile der Kupplung benennen',
  gen: () => ({ n: ziehe(Z.KPOS, 4), o: reihen() }),
  draw: (p) => Z.kupplungHalb({ nummern: p.n }),
  text: () => 'Benenne die Teile 1 bis 4 der Schnellverschlusskupplung.',
  asks: (p) => (p.n as Z.KPos[]).map((v, i) => wahl(`Teil ${i + 1}`, p.o[i], Z.KPOS_NAME[v], ziehe(Z.KPOS.filter((x) => x !== v), 3).map((x) => [Z.KPOS_NAME[x], K_WARUM[v]] as [string, string]))),
  tipps: () => ['Links die Muffe, rechts der Stecker.', 'Weiss im Schnitt: Kugel und Ventilkegel (ungeschnitten).', 'Schwarz: O-Ring und Drahtquerschnitte der Feder.'],
  loesung: (p) => (p.n as Z.KPos[]).map((v, i) => `${i + 1}: ${Z.KPOS_NAME[v]}. ${K_WARUM[v]}`),
  loesungsbild: () => Z.kupplungHalb({ nummern: Z.KPOS }),
});

const L_FEHLER: Record<Z.LFehler, string> = {
  welle: 'Die Welle ist längs geschnitten und schraffiert.',
  deckel: 'Deckel und Gehäuse haben die gleiche Schraffur.',
  kugel: 'Die Kugeln im Lager sind schraffiert.',
  schraube: 'Die Zylinderschraube ist geschnitten.',
};

const zsb8 = task({
  id: 'zsb8', karte: 'zusammenbau', stufe: 3, familie: 'fehler', src: 'NA S. 51 und 53',
  title: 'Fehler in der Lagerung finden',
  gen: () => ({ f: pick(Object.keys(L_FEHLER) as Z.LFehler[]), o: reihen() }),
  draw: (p) => Z.lagerung({ fehler: p.f }),
  text: () => 'In dieser Schnittzeichnung ist genau ein Darstellungsfehler. Welcher?',
  asks: (p) => [
    wahl('Fehler', p.o[0], L_FEHLER[p.f as Z.LFehler], (Object.keys(L_FEHLER) as Z.LFehler[]).filter((x) => x !== p.f).map((x) => [L_FEHLER[x], 'Das ist in dieser Zeichnung richtig gezeichnet. Vergleiche mit dem Lösungsbild.'] as [string, string])),
  ],
  tipps: () => ['Welle, Schrauben und Kugeln bleiben weiss.', 'Aneinandergrenzende Teile: andere Richtung oder anderer Abstand.'],
  loesung: (p) => [{
    welle: 'Die Welle ist voll. Wellen werden nicht längs geschnitten (NA S. 51, 2.4.4).',
    deckel: 'Deckel und Gehäuse grenzen aneinander. Sie brauchen verschiedene Schraffuren (NA S. 53).',
    kugel: 'Kugeln und Rollen werden nicht geschnitten. Nur die Lagerringe sind schraffiert.',
    schraube: 'Schrauben sind Befestigungselemente. Sie werden nicht längs geschnitten (NA S. 51, 2.4.4).',
  }[p.f as Z.LFehler]],
  loesungsbild: () => Z.lagerung(),
});

export const ZUSAMMENBAU_TASKS: Task[] = [zsb1, zsb2, zsb3, zsb4, zsb5, zsb6, zsb7, zsb8];
