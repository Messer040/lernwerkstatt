// Unterricht Zeichnungstechnik 16.12.2026 (Elias): Gewindedarstellung ankreuzen, Schraubenverbindung im Schnitt skizzieren.
// Lösungen nach der Lösung des Lehrers, Regeln NA S. 82–83. Eigene Bilder in bilder-schule.ts.
import { task, type Task } from '../../../core/types';
import { pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { einBolzen, verbindung, vierBolzen, vorrichtung, type BolzenArt, type VerbindungFehler } from './bilder-schule';

const reihen = (n = 4) => [...Array(n)].map(() => mische(6));
type Falsch = Exclude<BolzenArt, 'ansicht' | 'teilschnitt'>;
/** Fehler (Antwort) und Regel dazu. */
export const FEHLER: Record<Falsch, [string, string]> = {
  vertauscht: ['Am Aussengewinde sind breite und schmale Linie vertauscht.', 'Aussengewinde: Aussendurchmesser breit, Kerndurchmesser schmal.'],
  kernStrich: ['Der Kern des Aussengewindes ist als Strichlinie gezeichnet.', 'Der Kerndurchmesser des sichtbaren Aussengewindes ist eine schmale Volllinie.'],
  oeffnungOffen: ['An der Bohrungsöffnung fehlt die Kante des Bundes.', 'Hinter der Schnittebene sieht man den Rand der Bohrung. Die Stirnkante geht als breite Volllinie durch.'],
  oeffnungStrich: ['An der Bohrungsöffnung ist die Kante als Strichlinie gezeichnet.', 'Der Rand der Bohrung ist im Schnitt sichtbar. Er ist eine breite Volllinie.'],
  vollschnitt: ['Im Schnitt sind am Gewindezapfen verdeckte Kanten gezeichnet.', 'Der volle Zapfen wird nicht geschnitten. Ein Teilschnitt beim Innengewinde genügt, das Aussengewinde bleibt Ansicht.'],
  kanteDurch: ['Die Kante zwischen Bund und Schaft geht durch Schnitt und Bohrung.', 'In der Schnittfläche ist das Material zusammenhängend. Dort gibt es keine Kante.'],
  verdecktEnde: ['Beim verdeckten Gewinde fehlen das Gewindeende und das Ende des Kernlochs.', 'Verdeckt sieht man auch das Gewindeende und das Ende des Kernlochs als schmale Strichlinie über die ganze Breite.'],
};
const ALLE = Object.keys(FEHLER) as Falsch[];
const ist = (a: BolzenArt): a is Falsch => a in FEHLER;
const misch = <T,>(a: T[]): T[] => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = pick([...Array(i + 1).keys()]); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** Ähnliche Fehler (Öffnung offen / gestrichelt) nie zusammen als Antworten. */
const andere = (a: Falsch) => ALLE.filter((x) => x !== a && !(a.startsWith('oeff') && x.startsWith('oeff')));

export const AUFGABEN_SCHULE: Task[] = [
  task({
    id: 'gw48', karte: 'ansicht', stufe: 2, familie: 'bild', src: 'nach Aufgabe aus dem Unterricht (16.12.); NA S. 82–83',
    title: 'Vier Zeichnungen: Welche ist richtig?',
    gen: () => {
      const falsch = misch(ALLE).slice(0, 3);
      const reihe = misch<BolzenArt>([pick(['ansicht', 'teilschnitt'] as const), ...falsch]);
      const i = pick([0, 1, 2, 3].filter((n) => ist(reihe[n])));
      return { reihe, i, o: reihen(), w: misch(andere(reihe[i] as Falsch)).slice(0, 3) };
    },
    draw: (p) => vierBolzen(p.reihe),
    text: (p) => `Ein Bolzen hat links ein Aussengewinde und rechts im Bund ein Innengewinde (Grundloch). Nur eine Zeichnung ist richtig. a) Welche? b) Was ist bei <b>${'ABCD'[p.i]}</b> falsch?`,
    asks: (p) => {
      const f = p.reihe[p.i] as Falsch;
      return [
        { kind: 'choice' as const, k: 'a) Richtig ist', opts: ['A', 'B', 'C', 'D'], a: p.reihe.findIndex((x: BolzenArt) => !ist(x)), why: p.reihe.map((x: BolzenArt) => (ist(x) ? `${FEHLER[x][0]} ${FEHLER[x][1]}` : undefined)) },
        wahl(`b) Fehler bei ${'ABCD'[p.i]}`, p.o[0], FEHLER[f][0], p.w.map((x: Falsch) => [FEHLER[x][0], `Diesen Fehler hat ${'ABCD'[p.i]} nicht. Schau die Stelle im Bild noch einmal an.`] as [string, string])),
      ];
    },
    tipps: () => ['Prüfe der Reihe nach: Aussengewinde, Bohrungsöffnung, Innengewinde, Bund.', 'Aussengewinde: aussen breit, Kern schmal. Innengewinde im Schnitt: Kern breit, aussen schmal. Verdeckt: alles schmale Strichlinie.', 'Im Schnitt gibt es keine verdeckten Kanten und keine Kante quer durch das Material. Der Rand der Bohrung ist sichtbar.'],
    loesung: (p) => p.reihe.map((x: BolzenArt, i: number) => `${'ABCD'[i]}: ${ist(x) ? `falsch. ${FEHLER[x][0]} ${FEHLER[x][1]}` : '<b>richtig</b>.'}`),
    loesungsbild: (p) => einBolzen(p.reihe.find((x: BolzenArt) => !ist(x))!),
  }),

  task({
    id: 'gw49', karte: 'ansicht', stufe: 3, familie: 'fehler', src: 'nach Aufgabe aus dem Unterricht (16.12.); NA S. 82–83',
    title: 'Gewinde ankreuzen: richtig oder falsch?',
    gen: () => {
      const gut = pick([1, 2]) === 2 ? (['ansicht', 'teilschnitt'] as BolzenArt[]) : [pick(['ansicht', 'teilschnitt'] as BolzenArt[])];
      return { reihe: misch<BolzenArt>([...gut, ...misch(ALLE).slice(0, 4 - gut.length)]) };
    },
    draw: (p) => vierBolzen(p.reihe),
    text: () => 'Prüfungsstil: Beurteile jede Zeichnung des Bolzens einzeln. Es können mehrere richtig sein.',
    asks: (p) => p.reihe.map((x: BolzenArt, i: number) => ({
      kind: 'choice' as const, k: `Zeichnung ${'ABCD'[i]}`, opts: ['richtig', 'falsch'], a: ist(x) ? 1 : 0,
      why: ist(x) ? [`${FEHLER[x][0]} ${FEHLER[x][1]}`, undefined] : [undefined, x === 'ansicht' ? 'Hier stimmt alles: Ansicht mit verdecktem Innengewinde als schmale Strichlinien.' : 'Hier stimmt alles: Teilschnitt beim Innengewinde, das Aussengewinde bleibt Ansicht.'],
    })),
    tipps: () => ['Gehe jede Zeichnung von links nach rechts durch.', 'Achte auf die Linienbreite am Aussengewinde und auf die Kante an der Bohrungsöffnung.', 'Verdeckt: auch Gewindeende und Ende des Kernlochs als schmale Strichlinie. Schnitt: keine verdeckten Kanten, keine Kante durch das Material.'],
    loesung: (p) => p.reihe.map((x: BolzenArt, i: number) => `${'ABCD'[i]}: ${ist(x) ? `falsch. ${FEHLER[x][0]} ${FEHLER[x][1]}` : '<b>richtig</b>.'}`),
  }),

  task({
    id: 'gw50', karte: 'baugruppe', stufe: 2, familie: 'bild', src: 'nach Aufgabe aus dem Unterricht (16.12.); NA S. 83',
    title: 'Schraubenverbindung im Schnitt skizzieren',
    gen: () => ({ o: reihen() }),
    draw: () => vorrichtung(),
    text: () => 'Die Leiste (2) ist mit einer Zylinderschraube (3) auf der Platte (1) befestigt. Der Kopf ist in der Leiste versenkt, ohne Scheibe. Das Gewinde geht ganz durch die Platte. <b>Skizziere zuerst auf Papier</b> den Schnitt durch die Schraubenachse. Beantworte dann die Fragen und vergleiche mit dem Lösungsbild.',
    asks: (p) => [
      wahl('a) Wie zeichnest du die Bohrung in der Leiste (2)?', p.o[0], 'mit Spalt links und rechts der Schraube', [
        ['genau so breit wie die Schraube', 'Die Durchgangsbohrung ist grösser als die Schraube. Der Spalt ist sichtbar.'],
        ['mit Innengewinde neben der Schraube', 'Das Gewinde ist nur in der Platte (1). In der Leiste ist eine glatte Durchgangsbohrung.'],
        ['mit Bohrspitze unter der Schraube', 'Die Bohrung geht durch die Leiste. Eine Bohrspitze gibt es nur beim Grundloch.'],
      ]),
      wahl('b) Wo siehst du das Innengewinde der Platte (1)?', p.o[1], 'nur unter dem Schraubenende', [
        ['auf der ganzen Höhe der Platte', 'Das Aussengewinde verdeckt das Innengewinde.'],
        ['nur direkt unter der Trennfuge', 'Dort steckt die Schraube. Sie verdeckt das Innengewinde.'],
        ['nirgends, die Schraube verdeckt alles', 'Die Schraube endet kurz vor der Unterseite. Darunter ist das Gewinde frei.'],
      ]),
      wahl('c) Wie weit zeichnest du die Trennfuge zwischen 1 und 2?', p.o[2], 'bis zum Aussendurchmesser der Schraube', [
        ['nur bis zum Rand der Durchgangsbohrung', 'Im Spalt sieht man die Oberseite der Platte. Die Kante geht bis zur Schraube.'],
        ['durch die Schraube hindurch', 'Die Schraube verdeckt die Kante.'],
        ['bis zum Kerndurchmesser der Schraube', 'Der Aussendurchmesser der Schraube verdeckt die Kante schon.'],
      ]),
      wahl('d) Was schraffierst du?', p.o[3], '1 und 2, in verschiedener Richtung', [
        ['1, 2 und 3, in verschiedener Richtung', 'Die Schraube wird längs nicht geschnitten, also auch nicht schraffiert.'],
        ['1 und 2, in gleicher Richtung', 'Verschiedene Teile schraffiert man verschieden (Richtung oder Abstand).'],
        ['nur die Platte 1 mit dem Gewinde', 'Beide Platten sind geschnitten.'],
      ]),
    ],
    tipps: () => ['Beginne mit der Mittellinie und den beiden Platten. Zeichne dann die Schraube.', 'Schrauben, Muttern und Scheiben schneidet man längs nicht. Das Aussengewinde verdeckt das Innengewinde.', 'Durchgangsbohrung grösser als die Schraube. Durchgangsgewinde: keine Bohrspitze.'],
    loesung: () => ['a) In der Leiste ist eine Durchgangsbohrung mit Senkung. Links und rechts der Schraube bleibt ein Spalt.', 'b) Die Schraube endet kurz vor der Unterseite. Nur darunter zeichnest du das Innengewinde: Kern breit, aussen schmal. Das Gewinde geht durch, darum keine Bohrspitze.', 'c) Die Trennfuge geht bis zum Aussendurchmesser der Schraube.', 'd) Platte und Leiste in verschiedener Richtung schraffieren. Die Schraube bleibt ohne Schraffur.', 'Kontrolle: Mittellinie, Positionsnummern, Bruchlinie am Rand (schmale Freihandlinie).'],
    loesungsbild: () => verbindung(),
  }),

  task({
    id: 'gw51', karte: 'baugruppe', stufe: 3, familie: 'fehler', src: 'nach Aufgabe aus dem Unterricht (16.12.); NA S. 83',
    title: 'Schraubenverbindung: Fehler in der Skizze',
    gen: () => {
      const f = pick(Object.keys(VERB) as VerbindungFehler[]);
      return { f, w: misch((Object.keys(VERB) as VerbindungFehler[]).filter((x) => x !== f)).slice(0, 3), o: reihen() };
    },
    draw: (p) => verbindung({ fehler: p.f }),
    text: () => 'Die Zylinderschraube (3) hält die Leiste (2) auf der Platte (1). Die Skizze hat genau einen Fehler. Welchen?',
    asks: (p) => [wahl('Fehler', p.o[0], VERB[p.f as VerbindungFehler][0], p.w.map((x: VerbindungFehler) => [VERB[x][0], 'Diese Stelle ist hier richtig gezeichnet. Schau noch einmal genau hin.'] as [string, string]))],
    tipps: () => ['Prüfe zuerst die Schraffur: Platte, Leiste, Schraube.', 'Prüfe dann den Spalt und die Trennfuge neben der Schraube.', 'Prüfe zuletzt das Gewinde: Welche Linien sind breit? Was verdeckt die Schraube?'],
    loesung: (p) => [VERB[p.f as VerbindungFehler][0], `Richtig: ${VERB[p.f as VerbindungFehler][1]}`],
    loesungsbild: () => verbindung(),
  }),
];

const VERB: Record<VerbindungFehler, [string, string]> = {
  geschnitten: ['Die Schraube ist schraffiert.', 'Schrauben werden längs nicht geschnitten.'],
  innen: ['Das Innengewinde geht sichtbar durch die Schraube.', 'Das Aussengewinde verdeckt das Innengewinde. Der Kern der Schraube ist eine schmale Linie.'],
  fuge: ['Die Trennfuge endet schon am Rand der Bohrung.', 'Im Spalt sieht man die Kante weiter. Sie geht bis zur Schraube.'],
  spalt: ['Die Durchgangsbohrung hat keinen Spalt zur Schraube.', 'Die Durchgangsbohrung ist grösser als die Schraube.'],
  schraffur: ['Platte und Leiste sind gleich schraffiert.', 'Angrenzende Teile erhalten verschiedene Schraffuren.'],
};
