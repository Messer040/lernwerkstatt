// Kapitel «Ringsum und Ebenen-Indikatoren» (GPS-Paket G7, A16, 22.12.2026). Eigene Teile, eigene Werte, alles hier gerechnet.
// NA S. 128–129 (Indikatoren), 130 (UF, CZ), 132 (zwei Zonen rechtwinklig = Quader), 133 (UF zwischen K und L, «ringsum», Schnitt- und Kollektionsebene),
// 134 (SZ, UF ringsum), 138 (Toleranz/Teillänge, breite Strichpunktlinie). TB S. 116 (UF, zwischen, /Länge), 118 (Verwendung und Reihenfolge), 119 (rundum, rundherum).
// Quellen privat (ISO-GPS-Guide): s035-1, s080-2, s084-2, s101-2, s111-1, s111-2, s113-1 … s120-1.
// Zusatz ohne NA-Seite: «rundherum» (Doppelkreis, TB S. 119 / Guide), Reihenfolge der Indikatoren (TB S. 118), Angabe im 3D-Modell (Guide).
import { task, type Ask, type ChoiceAsk } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { z } from '../../../core/gps';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { tabelle } from '../gps-werkstatt/aufgaben';
import * as B from './bilder';

const G = 'nach ISO-GPS-Guide';
/** Hundertstel mm → Text, z. B. 5 → «0,05» */
const h = (n: number) => fmt(n / 100, 3);
const reihen = (n: number) => Array.from({ length: n }, () => mische(5));
const spann = (w: number[]) => Math.max(...w) - Math.min(...w);

// ---------- Karte «ringsum» ----------
interface P1 { art: B.ProfilArt; loch: boolean; t: number; o: number[][] }
const eb1 = task<P1>({
  id: 'eb1', karte: 'ringsum', stufe: 1, familie: 'bild', title: 'Kreis am Knick: Welche Flächen gehören dazu?', src: `NA S. 133; TB S. 119; ${G} S. 111`,
  gen: () => ({ art: pick(['schraege', 'stufe', 'stufeFase', 'tform'] as const), loch: Math.random() < 0.6, t: pick([20, 30, 50]), o: reihen(3) }),
  draw: (p) => B.profilteil({ art: p.art, loch: p.loch, wert: h(p.t), mod: 'CZ', rund: 'ringsum' }),
  text: (p) =>
    `Das Profilteil hat am Knick der Hinweislinie einen <b>Kreis</b>. Links siehst du die Vorderansicht, rechts die Seitenansicht. Bezug A ist die Vorderseite.${p.loch ? ' Das Teil hat eine Durchgangsbohrung.' : ''} Zähle die Flächen.`,
  asks: (p) => [
    { k: 'a) Für wie viele Flächen gilt das Flächenprofil?', unit: 'Flächen', v: B.flaechen(p.art), exakt: true },
    wahl('b) Welche Flächen gehören nicht dazu?', p.o[0], p.loch ? 'Vorderseite, Rückseite und Bohrung' : 'nur Vorderseite und Rückseite', [
      ['nur Unterseite und Rückseite', 'Die Unterseite ist ein Stück der Kontur und gehört dazu. Vorderseite und Rückseite gehören nicht dazu.'],
      ['alle Flächen ohne eigenen Pfeil', 'Der Kreis macht aus einem Pfeil eine Angabe für die ganze Kontur.'],
      p.loch ? ['nur Vorderseite und Rückseite', 'Auch die Bohrung fehlt. «Ringsum» meint die Kontur am Rand des Teils (Peripherie), nicht das Loch darin.'] : ['Vorderseite, Rückseite, Unterseite', 'Die Unterseite ist ein Stück der Kontur. Sie gehört dazu.'],
    ]),
    wahl('c) Was sagt der Kollektionsebenen-Indikator ○ ∥ A?', p.o[1], 'Die Kontur liegt in Ebenen parallel zu A.', [
      ['Alle Flächen müssen parallel zu A sein.', '○ ∥ A ist keine Toleranz. Der Indikator sagt nur, welche Kontur gemeint ist.'],
      ['Die Zone wird parallel zu A gemessen.', 'Die Zonenweite steht rechtwinklig zur Fläche. ○ ∥ A wählt nur die Flächen aus.'],
      ['Fläche A ist ebenfalls toleriert.', 'Die Ebenen parallel zu A schneiden A nicht. Darum gehört A nicht dazu.'],
    ]),
    { k: 'd) Zusatz (TB, Guide): Doppelkreis statt Kreis. Für wie viele Flächen gilt es dann?', unit: 'Flächen', v: B.flaechen(p.art) + 2 + (p.loch ? 1 : 0), exakt: true },
  ],
  fehler: (p) => {
    const n = B.flaechen(p.art);
    return [
      { ask: 0, v: n + 2, msg: 'Du hast Vorderseite und Rückseite mitgezählt. Der Kreis meint nur die Kontur, also den Umriss in der Vorderansicht.' },
      { ask: 0, v: 1, msg: 'Eine Fläche wäre es ohne Kreis. Der Kreis am Knick heisst «ringsum».' },
      ...(p.loch ? [{ ask: 0, v: n + 1, msg: 'Die Bohrung gehört nicht zur Peripherie des Teils.' }, { ask: 3, v: n + 2, msg: 'Der Doppelkreis gilt für alle Flächen des Teils. Es fehlt die Bohrung.' }] : []),
      { ask: 3, v: n, msg: 'Das ist die Zahl für einen Kreis. Beim Doppelkreis kommen die übrigen Flächen dazu.' },
    ];
  },
  tipps: () => [
    'Kreis am Knick = «ringsum» (NA), auch «rundum» (TB). Es gilt der Umriss der Ansicht, auf die der Pfeil zeigt.',
    'Fahre mit dem Finger einmal um die Vorderansicht. Jede Kante ist eine Fläche des Teils.',
    'Doppelkreis = «rundherum»: alle Flächen des Teils, also Kontur + Vorderseite + Rückseite + Bohrungen.',
  ],
  loesung: (p) => {
    const n = B.flaechen(p.art);
    return [
      `a) Der Umriss der Vorderansicht hat ${n} Kanten. Jede Kante ist eine Fläche: ${n} Flächen.`,
      `b) Vorderseite und Rückseite liegen parallel zu A und gehören nicht zur Kontur.${p.loch ? ' Die Bohrung auch nicht: «Ringsum» gilt für die Peripherie des Werkstücks (NA S. 133).' : ''}`,
      'c) ○ ∥ A: In jeder Ebene parallel zu A liegt dieselbe Kontur. Alle Flächen dieser Kontur gehören zur Angabe.',
      `d) Doppelkreis «rundherum»: ${n} + 2${p.loch ? ' + 1' : ''} = ${n + 2 + (p.loch ? 1 : 0)} Flächen, also das ganze Teil. Diesen Begriff hat nur das Tabellenbuch und der GPS-Guide, nicht der Normen-Auszug.`,
    ];
  },
  loesungsbild: (p) => B.profilteil({ art: p.art, loch: p.loch, wert: h(p.t), mod: 'CZ', rund: 'ringsum', loesung: true }),
});

type Bz = 'A' | 'B' | 'C';
/** Flächen des Quaders, die von Ebenen parallel zum Bezug geschnitten werden */
export const RINGSUM: Record<Bz, B.Seite[]> = {
  A: ['oben', 'rechts', 'unten', 'links'],
  B: ['vorn', 'rechts', 'hinten', 'links'],
  C: ['vorn', 'oben', 'hinten', 'unten'],
};
const SEITEN: B.Seite[] = ['vorn', 'hinten', 'links', 'rechts', 'oben', 'unten'];
const BZ: Bz[] = ['A', 'B', 'C'];
interface P2 { nr: Record<B.Seite, number>; b: Bz; c: Bz; t: number; o: number[][] }
const liste = (p: P2, b: Bz) => RINGSUM[b].map((f) => p.nr[f]).sort((x, y) => x - y).join(', ');
const eb2 = task<P2>({
  id: 'eb2', karte: 'ringsum', stufe: 2, familie: 'umgekehrt', title: 'Quader im 3D-Modell: Flächen auswählen', src: `NA S. 133; TB S. 118; ${G} S. 111, 120`,
  gen() {
    const m = mische(6), k = mische(2);
    const nr = Object.fromEntries(SEITEN.map((f, i) => [f, m[i] + 1])) as Record<B.Seite, number>;
    const b = pick(['A', 'C'] as Bz[]); // Pfeil zeigt auf die Oberseite: möglich bei A und C
    return { nr, b, c: BZ.filter((x) => x !== b)[k[0]], t: pick([10, 20]), o: reihen(3) };
  },
  draw: (p) => B.quader3d({ nr: p.nr, b: p.b, wert: h(p.t) }),
  text: () =>
    'Der Quader ist als 3D-Modell bemasst. Bezüge: A = vorn, B = unten, C = rechts. Offene Kreise mit gestrichelter Linie zeigen auf verdeckte Flächen. Die Hinweislinie zeigt auf die Oberseite, am Knick steht der Kreis «ringsum».',
  asks: (p) => {
    const falsch = BZ.filter((x) => x !== p.b);
    return [
      wahl('a) Für welche vier Flächen gilt die Angabe?', p.o[0], liste(p, p.b), [
        ...falsch.map((b): [string, string] => [liste(p, b), `Diese Flächen schneidet eine Ebene parallel zu ${b}. Im Indikator steht aber ∥ ${p.b}.`]),
      ]),
      wahl('b) Warum reicht hier der Pfeil auf die Oberseite nicht?', p.o[1], 'Zwei Konturen laufen über die Oberseite.', [
        ['Der Pfeil muss auf eine Kante zeigen.', 'Im 3D-Modell darf die Hinweislinie mit einem Punkt auf der Fläche enden.'],
        ['Die Oberseite ist selber kein Bezug.', 'Das ist keine Bedingung. Unklar ist, in welcher Richtung die Kontur läuft.'],
        ['Der Quader hat zu viele Flächen.', 'Die Anzahl ist egal. Unklar ist, in welcher Richtung die Kontur läuft.'],
      ]),
      wahl(`c) Umgekehrt: Toleriert werden sollen die Flächen ${liste(p, p.c)}. Welcher Kollektionsebenen-Indikator passt?`, p.o[2], `parallel zu ${p.c}`,
        BZ.filter((x) => x !== p.c).map((b): [string, string] => [`parallel zu ${b}`, `Mit ∥ ${b} gilt es für ${liste(p, b)}. Der Bezug ${b} selber ist nie dabei.`])),
    ] as Ask[];
  },
  tipps: (p) => [
    'Schneide den Quader in Gedanken mit einer Ebene, wie ein Brot. Die Ebene liegt parallel zum Bezug im Indikator.',
    'Nur Flächen, die das Messer schneidet, gehören dazu.',
    `∥ ${p.b}: Fläche ${p.b} und die Fläche gegenüber fallen weg. Die anderen vier bleiben.`,
  ],
  loesung: (p) => [
    `a) ○ ∥ ${p.b}: Die Ebenen liegen parallel zu ${p.b}. ${p.b} und die Fläche gegenüber werden nicht geschnitten. Es bleiben ${RINGSUM[p.b].join(', ')}: Nummern ${liste(p, p.b)}.`,
    'b) Über die Oberseite läuft eine Kontur von links nach rechts und eine von vorn nach hinten. Erst der Indikator sagt, welche gilt.',
    `c) Die Flächen ${liste(p, p.c)} sind ${RINGSUM[p.c].join(', ')}. Es fehlen ${SEITEN.filter((f) => !RINGSUM[p.c].includes(f)).join(' und ')}, das ist die Richtung von Bezug ${p.c}: ○ ∥ ${p.c}.`,
  ],
  loesungsbild: (p) => B.quader3d({ nr: p.nr, b: p.b, wert: h(p.t), gefragt: RINGSUM[p.b] }),
});

interface P3 { R: number; t: number; mod: B.ZonMod; o: number[][] }
const MOD: Record<B.ZonMod, { was: string; warum: string }> = {
  SZ: { was: 'Jede Fläche bekommt ihre eigene Zone.', warum: 'Das wäre SZ (separate zones). Die Zonen liegen dann nicht zueinander fest.' },
  CZ: { was: 'Alle Zonen sind zu einer verbunden.', warum: 'Das wäre CZ (combined zone) hinter dem Toleranzwert.' },
  UF: { was: 'Alle Flächen zählen als ein Element.', warum: 'Das wäre UF (united feature) über dem Toleranzindikator.' },
};
/** Grenzradien der Zone: Nennradius ± t/2 (t in Hundertstel) */
export const zonenRadien = (R: number, t: number): [number, number] => [R - t / 200, R + t / 200];
const eb3 = task<P3>({
  id: 'eb3', karte: 'ringsum', stufe: 2, familie: 'rechnen', title: 'Abdeckplatte: SZ, CZ oder UF ringsum', src: `NA S. 130, 133–134; ${G} S. 101, 109`,
  gen: () => ({ R: pick([20, 25, 30, 35]), t: pick([10, 20, 30, 40]), mod: pick(['SZ', 'CZ', 'UF'] as const), o: reihen(2) }),
  draw: (p) => B.abdeckplatte({ R: p.R, wert: h(p.t), mod: p.mod }),
  text: (p) =>
    `Der Rand der Abdeckplatte hat ein Flächenprofil ringsum, betrachtet in Ebenen parallel zur Vorderseite F. ${p.mod === 'UF' ? 'Über' : 'Im'} Toleranzindikator steht <b>${p.mod}</b>. Alle Masse sind theoretisch genau. Die Zone liegt symmetrisch zur Sollkontur.`,
  asks: (p) => {
    const andere = (['SZ', 'CZ', 'UF'] as B.ZonMod[]).filter((m) => m !== p.mod);
    return [
      { k: 'a) Aus wie vielen Flächen besteht die Kontur?', unit: 'Flächen', v: 5, exakt: true },
      { k: 'b) grösster Radius der Zone an der Rundung', unit: 'mm', v: zonenRadien(p.R, p.t)[1], d: 2, tol: 0.0005 },
      { k: 'c) kleinster Radius der Zone an der Rundung', unit: 'mm', v: zonenRadien(p.R, p.t)[0], d: 2, tol: 0.0005 },
      wahl(`d) Was bewirkt ${p.mod}?`, p.o[0], MOD[p.mod].was, andere.map((m) => [MOD[m].was, MOD[m].warum])),
      wahl('e) Der Deckel sitzt dicht in einer passenden Vertiefung. Die ganze Kontur muss zusammen stimmen. Was passt?', p.o[1], 'CZ oder UF', [
        ['SZ oder CZ', 'SZ lässt jede Fläche für sich liegen. Der Rand kann dann als Ganzes nicht passen.'],
        ['SZ oder UF', 'SZ lässt jede Fläche für sich liegen. CZ und UF halten die Kontur zusammen.'],
        ['nur SZ', 'SZ ist genau das Gegenteil: Jede Fläche liegt für sich in ihrer Zone.'],
      ]),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: 4, msg: 'Die Rundung ist eine eigene Fläche. Vier Ebenen und ein Zylinderstück.' },
    { ask: 1, v: p.R + p.t / 100, msg: `${h(p.t)} ist die ganze Breite der Zone. Nach aussen geht nur die Hälfte.` },
    { ask: 2, v: p.R - p.t / 100, msg: `${h(p.t)} ist die ganze Breite der Zone. Nach innen geht nur die Hälfte.` },
  ],
  tipps: (p) => [
    'Zähle die geraden Stücke und die Rundung.',
    `Die Zone liegt je zur Hälfte aussen und innen: ${h(p.t)} : 2 = ${h(p.t / 2)} mm.`,
    'SZ = separate Zonen, CZ = kombinierte Zone, UF = vereinigtes Element.',
  ],
  loesung: (p) => {
    const [a, b] = zonenRadien(p.R, p.t);
    return [
      'a) Vier ebene Flächen und eine Rundung: 5 Flächen.',
      'R_max = R + t : 2',
      `b) R_max = ${p.R} + ${h(p.t)} : 2 = ${fmt(b, 2)} mm.`,
      'R_min = R − t : 2',
      `c) R_min = ${p.R} − ${h(p.t)} : 2 = ${fmt(a, 2)} mm.`,
      `d) ${p.mod}: ${MOD[p.mod].was} Die Zone ist in jedem Fall ${h(p.t)} mm breit. Verschieden ist nur, ob die Stücke zusammenhängen.`,
      'e) CZ hält alle Zonen zusammen, UF macht aus der Kontur ein einziges Element. Bei SZ könnten die fünf Stücke gegeneinander verschoben sein.',
    ];
  },
  loesungsbild: (p) => B.abdeckplatte({ R: p.R, wert: h(p.t), mod: p.mod, zone: true }),
});

// ---------- Karte «indikator» ----------
const NAME: Record<B.IndArt, string> = {
  schnitt: 'Schnittebenen-Indikator', orient: 'Orientierungsebenen-Indikator', richtung: 'Richtungselement-Indikator', kollektion: 'Kollektionsebenen-Indikator',
};
const FORM: Record<B.IndArt, string> = { schnitt: 'links spitz, rechts gerade', orient: 'links und rechts spitz', richtung: 'Pfeil links am Rahmen', kollektion: 'Kreis links am Rahmen' };
const ZWECK: Record<B.IndArt, string[]> = {
  schnitt: ['Toleriert sind einzelne Linien auf einer Fläche. Er sagt, in welcher Richtung sie laufen.', 'Die Geradheit einer ebenen Fläche soll nur in Längsrichtung gelten.'],
  orient: ['Toleriert ist eine Bohrungsachse, die Zone ist zwei parallele Ebenen. Er sagt, wie die Ebenen liegen.', 'Eine Achse darf links–rechts mehr abweichen als vorn–hinten.'],
  richtung: ['Die Rundheit eines Kegels soll rechtwinklig zum Mantel gemessen werden, nicht rechtwinklig zur Achse.', 'Die Weite der Zone steht nicht rechtwinklig zur Fläche. Er sagt, wie sie steht.'],
  kollektion: ['Am Knick steht der Kreis «ringsum». Er sagt, um welche Kontur es geht.', 'Er wählt aus, welche Flächen des Teils zur Angabe gehören.'],
};
const ARTEN: B.IndArt[] = ['schnitt', 'orient', 'richtung', 'kollektion'];
interface P4 { inds: B.Ind[]; fall: number[]; frage: number[]; o: number[][] }
const eb4 = task<P4>({
  id: 'eb4', karte: 'indikator', stufe: 1, familie: 'bild', title: 'Vier Indikatoren an der Form erkennen', src: `NA S. 128–129; TB S. 118; ${G} S. 113–120`,
  gen() {
    const inds = mische(4).map((i): B.Ind => ({
      art: ARTEN[i],
      sym: ARTEN[i] === 'kollektion' ? 'parallelitaet' : pick(['parallelitaet', 'rechtwinkligkeit'] as const),
      b: pick(['A', 'B', 'C']),
    }));
    return { inds, fall: [0, 1].map(() => Math.floor(Math.random() * 2)), frage: mische(4), o: reihen(2) };
  },
  draw: (p) => B.indikatorTafel(p.inds),
  text: () => 'Rechts am Toleranzindikator (grau) kann ein weiteres Kästchen hängen. Es gibt vier Arten. Du erkennst sie an der <b>Form am linken und rechten Rand</b>. Das Zeichen im ersten Feld (∥, ⊥) hilft dabei nicht.',
  asks: (p) => {
    const name = (k: string, i: number, o: number[]) => wahl(k, o, NAME[p.inds[i].art], ARTEN.filter((a) => a !== p.inds[i].art).map((a) => [NAME[a], `Der ${NAME[a]}: ${FORM[a]}.`]));
    const zweck = (k: string, i: number, f: number): ChoiceAsk => ({
      kind: 'choice', k: `${k} ${ZWECK[p.inds[i].art][f]} Welcher Indikator ist es?`, opts: ['Nr. 1', 'Nr. 2', 'Nr. 3', 'Nr. 4'], a: i,
      why: p.inds.map((d, j) => (j === i ? undefined : `Nr. ${j + 1} ist der ${NAME[d.art]}. Er hat eine andere Aufgabe.`)),
    });
    return [
      name(`a) Wie heisst Nr. ${p.frage[0] + 1}?`, p.frage[0], p.o[0]),
      name(`b) Wie heisst Nr. ${p.frage[1] + 1}?`, p.frage[1], p.o[1]),
      zweck('c)', p.frage[2], p.fall[0]),
      zweck('d)', p.frage[3], p.fall[1]),
    ];
  },
  tipps: () => [
    'Schau nur auf die Ränder: spitz, gerade, Kreis oder Pfeil.',
    'Kreis passt zum Kreis «ringsum» am Knick. Pfeil heisst Richtung.',
    'Links spitz = Schnittebene. Beidseitig spitz = Orientierungsebene. Kreis = Kollektionsebene. Pfeil = Richtungselement.',
  ],
  loesung: (p) => [
    ...p.inds.map((d, i) => `Nr. ${i + 1}: ${FORM[d.art]} → ${NAME[d.art]}.`),
    `c) Nr. ${p.frage[2] + 1}. d) Nr. ${p.frage[3] + 1}.`,
    'Im ersten Feld steht, wie die Ebene zum Bezug liegt (∥, ⊥, ∠ …), im zweiten der Bezugsbuchstabe. Alle hängen rechts am Toleranzindikator (NA S. 128–129).',
    'Hinweis: Der GPS-Guide nennt den mit dem Pfeil auch «Richtungsebenen-Indikator».',
  ],
  loesungsbild: (p) => B.indikatorTafel(p.inds, p.inds.map((d) => NAME[d.art])),
});

const FEHLER5: Record<B.AngabeFehler, { opt: string; nein: string; loes: string; folge: [string, string][]; richtig: string; k: string }> = {
  folge: {
    opt: 'Die Reihenfolge der zwei Indikatoren', nein: 'Die Reihenfolge stimmt: zuerst Schnittebene, dann Kollektionsebene.',
    loes: 'Zuerst kommt der Schnittebenen-Indikator, zuletzt der Kollektionsebenen-Indikator (Reihenfolge im TB S. 118, Bild im NA Fig. 133/2).',
    k: 'b) Wie ist es richtig?', richtig: 'Rahmen, Schnittebene, Kollektionsebene',
    folge: [['Rahmen, Kollektionsebene, Schnittebene', 'So steht es jetzt da. Genau das ist falsch.'], ['Schnittebene, Rahmen, Kollektionsebene', 'Alle Indikatoren hängen rechts am Rahmen.'], ['Kollektionsebene, Rahmen, Schnittebene', 'Alle Indikatoren hängen rechts am Rahmen.']],
  },
  kreis: {
    opt: 'Der Kreis am Knick der Hinweislinie', nein: 'Der Kreis am Knick ist da: «ringsum».',
    loes: 'Der Kreis «ringsum» fehlt am Knick. Ohne Kreis gilt die Angabe nur für die Fläche am Pfeil.',
    k: 'b) Was gilt, solange der Fehler da ist?', richtig: 'Nur die Fläche am Pfeil ist toleriert.',
    folge: [['Nur die Fläche B ist toleriert.', 'B ist hier nur Bezug für die Schnittebene.'], ['Die ganze Kontur ist toleriert.', 'Das braucht den Kreis am Knick.'], ['Alle Flächen des Teils sind toleriert.', 'Das wäre der Doppelkreis (rundherum).']],
  },
  form: {
    opt: 'Die Form des Indikators mit dem A', nein: 'Der Indikator mit A hat links den Kreis. Das ist richtig für die Kollektionsebene.',
    loes: 'Beidseitig spitz ist der Orientierungsebenen-Indikator. Zu «ringsum» gehört der Kollektionsebenen-Indikator mit dem Kreis.',
    k: 'b) Wie sieht der richtige Indikator mit dem A aus?', richtig: 'links ein Kreis, rechts gerade',
    folge: [['links ein Pfeil, rechts gerade', 'Der Pfeil gehört zum Richtungselement-Indikator.'], ['links spitz, rechts gerade', 'Das ist der Schnittebenen-Indikator.'], ['links und rechts spitz', 'So steht es jetzt da. Das ist die Orientierungsebene.']],
  },
  seite: {
    opt: 'Die Seite, an der die Indikatoren hängen', nein: 'Die Indikatoren hängen rechts am Toleranzindikator. Das stimmt.',
    loes: 'Die Indikatoren sind eine Erweiterung rechts am Toleranzindikator (NA S. 128–129).',
    k: 'b) Wie ist es richtig?', richtig: 'beide rechts am Rahmen',
    folge: [['beide links am Rahmen', 'So steht es jetzt da. Genau das ist falsch.'], ['je einer links und rechts', 'Alle Indikatoren hängen rechts am Rahmen.'], ['beide über dem Rahmen', 'Über dem Rahmen stehen Angaben wie «n×» oder «UF».']],
  },
};
interface P5 { f: B.AngabeFehler; t: number; o: number[][] }
const F5: B.AngabeFehler[] = ['folge', 'kreis', 'form', 'seite'];
const eb5 = task<P5>({
  id: 'eb5', karte: 'indikator', stufe: 3, familie: 'fehler', title: 'Keilschuh: Fehler in der Angabe finden', src: `NA S. 128–129, 133; TB S. 118; ${G} S. 114`,
  gen: () => ({ f: pick(F5), t: pick([10, 20]), o: reihen(3) }),
  draw: (p) => B.keilschuh({ wert: h(p.t), fehler: p.f }),
  text: () =>
    'Die ganze Kontur des Keilschuhs (Vorderansicht) soll ein Linienprofil mit kombinierter Zone haben. Gemessen wird in Schnittebenen rechtwinklig zu B. Die Kontur liegt in Ebenen parallel zu A. In der Angabe steckt <b>ein Fehler</b>.',
  asks: (p) => [
    wahl('a) Was ist falsch?', p.o[0], FEHLER5[p.f].opt, F5.filter((x) => x !== p.f).map((x) => [FEHLER5[x].opt, FEHLER5[x].nein])),
    wahl(FEHLER5[p.f].k, p.o[1], FEHLER5[p.f].richtig, FEHLER5[p.f].folge),
    wahl('c) Warum braucht das Linienprofil eine Schnittebene?', p.o[2], 'Sie sagt, welche Linien toleriert sind.', [
      ['Sie sagt, wie breit die Zone ist.', 'Die Breite ist der Toleranzwert im Rahmen.'],
      ['Sie sagt, welche Fläche Bezug ist.', 'Bezüge für die Zone stehen im Toleranzindikator.'],
      ['Sie sagt, wie viele Teile man prüft.', 'Die Stückzahl steht nie im Toleranzindikator.'],
    ]),
  ],
  tipps: () => [
    'Prüfe der Reihe nach: Kreis am Knick, Seite, Reihenfolge, Form der Indikatoren.',
    'Alle Indikatoren hängen rechts. Zuerst die Schnittebene (links spitz), zuletzt die Kollektionsebene (Kreis).',
    '«Ringsum» braucht den Kreis am Knick und dazu den Kollektionsebenen-Indikator.',
  ],
  loesung: (p) => [
    `a) Falsch: ${FEHLER5[p.f].opt}. ${FEHLER5[p.f].loes}`,
    `b) Richtig: ${FEHLER5[p.f].richtig}. Das Bild zeigt die richtige Angabe.`,
    'c) Ein Linienprofil toleriert Linien, keine ganze Fläche. Auf einer Fläche gibt es Linien in jeder Richtung. Die Schnittebene legt fest, welche gemeint sind.',
  ],
  loesungsbild: (p) => B.keilschuh({ wert: h(p.t) }),
});

// Messraster 3 Reihen (längs) × 4 Stellen, Anzeige in Hundertstel mm
interface P6 { r: 'laengs' | 'quer'; t: number; w: number[][]; o: number[][] }
/** Linien, die einzeln beurteilt werden */
export const linien = (w: number[][], r: 'laengs' | 'quer') => (r === 'laengs' ? w : w[0].map((_, i) => w.map((z) => z[i])));
const eb6 = task<P6>({
  id: 'eb6', karte: 'indikator', stufe: 3, familie: 'rechnen', title: 'Parallelität von Linien, nicht der ganzen Fläche', src: `NA S. 128; TB S. 118; ${G} S. 80`,
  gen() {
    for (;;) {
      const r = pick(['laengs', 'quer'] as const), n = r === 'laengs' ? 3 : 4, m = r === 'laengs' ? 4 : 3;
      const t = pick([3, 4, 5]), gut = Math.random() < 0.6;
      const l = Array.from({ length: n }, () => { const v = Math.floor(Math.random() * 7); return Array.from({ length: m }, () => v + Math.floor(Math.random() * (t + (gut ? 1 : 3)))); });
      const w = linien(l, 'quer'); // Zeilen und Spalten tauschen
      const raster = r === 'laengs' ? l : w;
      const sp = l.map(spann).sort((a, b) => b - a), min = Math.min(...l.flat());
      if (min !== 0 || sp[0] === sp[1] || sp[0] === 0 || sp[0] > t !== !gut || spann(l.flat()) <= Math.max(t, sp[0])) continue;
      return { r, t, w: raster, o: reihen(3) };
    }
  },
  draw: (p) => B.schiene({ zeile: z('parallelitaet', h(p.t), ['A']), ind: { art: 'schnitt', sym: p.r === 'laengs' ? 'parallelitaet' : 'rechtwinkligkeit', b: 'B' }, unten: 'A', vorn: 'B' }),
  text: (p) =>
    `Die Schiene liegt mit A auf dem Messtisch. Die Messuhr tastet die tolerierte Fläche ab: Reihen 1 bis 3 laufen längs (von links nach rechts), Stellen a bis d liegen quer nebeneinander. Bezug B ist die Vorderseite. Anzeige in mm:` +
    tabelle(['', 'a', 'b', 'c', 'd'], p.w.map((z, i) => [`Reihe ${i + 1}`, ...z.map((v) => (v / 100).toFixed(2).replace('.', ','))])),
  asks: (p) => {
    const gr = Math.max(...linien(p.w, p.r).map(spann)), gut = gr <= p.t;
    return [
      wahl('a) Welche Linien werden einzeln beurteilt?', p.o[0], p.r === 'laengs' ? 'Linien längs, also je eine Reihe' : 'Linien quer, also je eine Stelle', [
        [p.r === 'laengs' ? 'Linien quer, also je eine Stelle' : 'Linien längs, also je eine Reihe', p.r === 'laengs' ? '∥ B: Die Schnittebenen liegen parallel zur Vorderseite. Sie schneiden die Fläche längs.' : '⊥ B: Die Schnittebenen stehen rechtwinklig zur Vorderseite. Sie schneiden die Fläche quer.'],
        ['Linien schräg, von Ecke zu Ecke', 'Schräge Ebenen bräuchten das Zeichen ∠ im Indikator.'],
        ['keine Linien, die ganze Fläche', 'Ohne Schnittebenen-Indikator wäre es die ganze Fläche.'],
      ]),
      { k: 'b) grösste Abweichung einer einzelnen Linie', unit: 'mm', v: gr / 100, d: 2 },
      wahl('c) Urteil nach der Zeichnung', p.o[1], gut ? 'gut, jede Linie bleibt in der Zone' : 'Ausschuss, eine Linie ist zu schlecht', [
        [gut ? 'Ausschuss, eine Linie ist zu schlecht' : 'gut, jede Linie bleibt in der Zone', `Die schlechteste Linie hat ${h(gr)} mm, erlaubt sind ${h(p.t)} mm.`],
        ['Ausschuss, die Linien liegen verschieden hoch', 'Jede Linie hat ihre eigene Zone. Wie hoch die Linien zueinander liegen, ist egal.'],
      ]),
      { k: 'd) Abweichung, wenn der Schnittebenen-Indikator fehlt (ganze Fläche)', unit: 'mm', v: spann(p.w.flat()) / 100, d: 2 },
    ];
  },
  fehler: (p) => {
    const gr = Math.max(...linien(p.w, p.r).map(spann)), anders = Math.max(...linien(p.w, p.r === 'laengs' ? 'quer' : 'laengs').map(spann));
    return [
      { ask: 1, v: spann(p.w.flat()) / 100, msg: 'Das ist die Abweichung der ganzen Fläche. Hier zählt jede Linie für sich.' },
      ...(anders !== gr && anders > 0 && anders !== spann(p.w.flat()) ? [{ ask: 1, v: anders / 100, msg: 'Du hast in der falschen Richtung gerechnet. Schau, wie die Schnittebenen zu B liegen.' }] : []),
      ...(gr !== spann(p.w.flat()) ? [{ ask: 3, v: gr / 100, msg: 'Ohne Indikator zählt die ganze Fläche: grösster und kleinster Wert der ganzen Tabelle.' }] : []),
    ];
  },
  tipps: (p) => [
    `Schnittebenen ${p.r === 'laengs' ? 'parallel' : 'rechtwinklig'} zu B (Vorderseite): Wie schneiden sie die Fläche?`,
    `Rechne für jede ${p.r === 'laengs' ? 'Reihe' : 'Stelle (Spalte)'}: grösster − kleinster Wert.`,
    `Vergleiche den grössten dieser Werte mit ${h(p.t)} mm. Für d) nimmst du alle 12 Werte zusammen.`,
  ],
  loesung: (p) => {
    const L = linien(p.w, p.r), gr = Math.max(...L.map(spann)), f = p.w.flat();
    return [
      `a) ${p.r === 'laengs' ? '∥ B: Schnittebenen parallel zur Vorderseite, die Linien laufen längs.' : '⊥ B: Schnittebenen rechtwinklig zur Vorderseite, die Linien laufen quer.'}`,
      'Abweichung = grösster Wert − kleinster Wert',
      `b) ${L.map((l, i) => `${p.r === 'laengs' ? `Reihe ${i + 1}` : `Stelle ${'abcd'[i]}`}: ${h(spann(l))}`).join(' · ')}. Grösste Abweichung: ${h(gr)} mm.`,
      `c) ${h(gr)} mm ${gr <= p.t ? '≤' : '>'} ${h(p.t)} mm: ${gr <= p.t ? 'gut' : 'Ausschuss'}.`,
      `d) ganze Fläche: ${h(Math.max(...f))} − ${h(Math.min(...f))} = ${h(spann(f))} mm. Das wäre über ${h(p.t)} mm. Die Angabe mit Schnittebene ist also weniger streng: Sie lässt zu, dass die Linien verschieden hoch liegen.`,
    ];
  },
  loesungsbild: (p) => {
    const s = linien(p.w, p.r).map(spann);
    return B.schieneOben({ richtung: p.r, vorn: 'B', hervor: s.indexOf(Math.max(...s)) });
  },
});

interface P7 { r: 'laengs' | 'quer'; t: number; o: number[][] }
const eb7 = task<P7>({
  id: 'eb7', karte: 'indikator', stufe: 2, familie: 'umgekehrt', title: 'Von der Funktion zur Schnittebene', src: `NA S. 128; TB S. 118; ${G} S. 113`,
  gen: () => ({ r: pick(['laengs', 'quer'] as const), t: pick([1, 2, 3]), o: reihen(2) }),
  draw: () => B.schiene({ vorn: 'A' }),
  text: (p) =>
    (p.r === 'laengs'
      ? 'Auf der Schiene laufen schmale Rollen nebeneinander in <b>Längsrichtung</b>. Jede Rolle hat ihre eigene Bahn. Sie darf auf ihrem Weg nicht holpern.'
      : 'Ein Abstreifer mit gerader Gummikante liegt <b>quer</b> auf der Schiene und fährt darüber. Unter der Kante darf an keiner Stelle Licht durch.') +
    ` Jede solche Linie muss für sich auf ${h(p.t)} mm gerade sein. Bezug A ist die Vorderseite der Schiene. Der Rahmen ist noch leer.`,
  asks: (p) => {
    const ja = p.r === 'laengs' ? 'parallel' : 'rechtwinklig', nein = p.r === 'laengs' ? 'rechtwinklig' : 'parallel';
    return [
      { kind: 'rahmen', k: 'a) Fülle den Toleranzindikator aus (ohne das Kästchen rechts)', soll: [z('geradheit', h(p.t))], hilfe: {} },
      wahl('b) Welches Kästchen hängst du rechts an?', p.o[0], `Schnittebene, ${ja} zu A`, [
        [`Schnittebene, ${nein} zu A`, `Diese Ebenen schneiden die Fläche ${p.r === 'laengs' ? 'quer' : 'längs'}. Gebraucht werden Linien ${p.r === 'laengs' ? 'längs' : 'quer'}.`],
        [`Kollektionsebene, ${ja} zu A`, 'Die Kollektionsebene gehört zum Kreis «ringsum». Hier geht es um eine einzige Fläche.'],
        [`Orientierungsebene, ${ja} zu A`, 'Die Orientierungsebene braucht es bei Achsen und Mittelebenen, nicht bei Linien auf einer Fläche.'],
      ]),
      wahl('c) Warum nicht einfach Ebenheit?', p.o[1], 'Ebenheit wäre strenger als nötig.', [
        ['Ebenheit braucht immer einen Bezug.', 'Ebenheit ist eine Formtoleranz und hat nie einen Bezug.'],
        ['Ebenheit gilt nur für kleine Flächen.', 'Eine solche Grenze gibt es nicht.'],
        ['Ebenheit wäre zu ungenau für die Linie.', 'Umgekehrt: Bei Ebenheit liegt die ganze Fläche in einer Zone, also auch jede Linie.'],
      ]),
    ] as Ask[];
  },
  tipps: (p) => [
    'Jede Linie muss für sich gerade sein: Das ist eine Formtoleranz. Braucht sie einen Bezug?',
    'Schneide die Schiene in Gedanken so, dass die Schnittlinie auf der Fläche in der gesuchten Richtung läuft.',
    `Vorderseite A läuft längs. Ebenen ${p.r === 'laengs' ? 'parallel zu A geben Linien längs' : 'rechtwinklig zu A geben Linien quer'}.`,
  ],
  loesung: (p) => [
    `a) Geradheit ${h(p.t)}, ohne Bezug (Formtoleranz).`,
    `b) Schnittebenen-Indikator (links spitz) mit ${p.r === 'laengs' ? '∥' : '⊥'} A: Die Ebenen schneiden die Fläche ${p.r === 'laengs' ? 'längs' : 'quer'}. A ist nur Bezug für die Ebene, nicht für die Geradheit.`,
    `c) Bei Ebenheit ${h(p.t)} müsste die ganze Fläche in einer Zone liegen. Das kostet mehr. Für die Funktion reicht jede Linie für sich.`,
  ],
  loesungsbild: (p) => B.schiene({ zeile: z('geradheit', h(p.t)), ind: { art: 'schnitt', sym: p.r === 'laengs' ? 'parallelitaet' : 'rechtwinkligkeit', b: 'A' }, vorn: 'A' }),
});

interface P8 { d: number; t1: number; t2: number; s1: 'parallelitaet' | 'rechtwinkligkeit'; dx: number; dy: number; o: number[][] }
/** Zonenbreiten: tx links–rechts (Ebenen ⊥ B), ty vorn–hinten (Ebenen ∥ B, B = Vorderseite) */
const breiten = (p: P8) => (p.s1 === 'rechtwinkligkeit' ? { tx: p.t1, ty: p.t2 } : { tx: p.t2, ty: p.t1 });
const eb8 = task<P8>({
  id: 'eb8', karte: 'indikator', stufe: 3, familie: 'bild', title: 'Zapfen: rechtwinklig in zwei Richtungen', src: `NA S. 129, 132; TB S. 118; ${G} S. 84, 116`,
  gen() {
    const t1 = pick([20, 25, 30]), t2 = pick([10, 15]), s1 = pick(['parallelitaet', 'rechtwinkligkeit'] as const);
    const p = { d: pick([20, 25, 30]), t1, t2, s1, dx: 0, dy: 0, o: reihen(2) };
    const { tx, ty } = breiten(p), fall = pick(['gut', 'gut', 'x', 'y']);
    // gut: beide über der halben Zone (sonst wäre die Falle t : 2 nicht sichtbar)
    p.dx = fall === 'x' ? tx + 2 : tx - 3;
    p.dy = fall === 'y' ? ty + 2 : ty - 4;
    return p;
  },
  draw: (p) => B.zapfen({ d: p.d, z1: h(p.t1), s1: p.s1, z2: h(p.t2), s2: p.s1 === 'parallelitaet' ? 'rechtwinkligkeit' : 'parallelitaet' }),
  text: (p) =>
    `Die Achse des Zapfens ⌀${p.d} ist zweimal toleriert. Die beidseitig spitzen Kästchen sind Orientierungsebenen-Indikatoren. Sie sagen, wie die zwei Ebenen der Zone zu B liegen (B = Vorderseite, in der Draufsicht unten). Gemessen: Die gerade Achse liegt oben gegenüber dem Fuss <b>${h(p.dx)} mm nach rechts</b> und <b>${h(p.dy)} mm nach hinten</b>.`,
  asks: (p) => {
    const { tx, ty } = breiten(p), xs = p.dx > tx, ys = p.dy > ty;
    const urteile: [string, boolean, string][] = [
      ['gut, beide Richtungen in der Zone', !xs && !ys, `Nach rechts ${h(p.dx)} bei erlaubten ${h(tx)}, nach hinten ${h(p.dy)} bei erlaubten ${h(ty)} mm.`],
      ['Ausschuss, zu schief nach rechts', xs, `Nach rechts ${h(p.dx)} mm, erlaubt sind ${h(tx)} mm. Diese Richtung ist gut.`],
      ['Ausschuss, zu schief nach hinten', ys, `Nach hinten ${h(p.dy)} mm, erlaubt sind ${h(ty)} mm. Diese Richtung ist gut.`],
    ];
    const ok = urteile.find((u) => u[1])!;
    const zone1 = p.s1 === 'parallelitaet' ? 'vorn–hinten' : 'links–rechts', zone2 = p.s1 === 'parallelitaet' ? 'links–rechts' : 'vorn–hinten';
    return [
      wahl(`a) In welcher Richtung begrenzt die obere Zeile (${h(p.t1)}) die Achse?`, p.o[0], zone1, [
        [zone2, p.s1 === 'parallelitaet' ? '∥ B: Die zwei Ebenen liegen parallel zur Vorderseite. Der Abstand dazwischen geht nach vorn und hinten.' : '⊥ B: Die zwei Ebenen stehen rechtwinklig zur Vorderseite. Der Abstand dazwischen geht nach links und rechts.'],
        ['oben–unten', 'Die Zone steht rechtwinklig zu A. In der Höhe begrenzt sie nichts.'],
        ['rundum gleich', 'Das wäre eine Zone mit ⌀ vor dem Wert.'],
      ]),
      { k: 'b) Wie weit darf die Achse oben höchstens nach rechts wandern (Fuss → oben)?', unit: 'mm', v: tx / 100, d: 2 },
      wahl('c) Urteil', p.o[1], ok[0], urteile.filter((u) => u !== ok).map((u) => [u[0], u[2]])),
      { k: 'd) Umgekehrt: Welches ⌀ hätte die grösste zylindrische Zone, die ganz in diese Zone passt?', unit: 'mm', v: Math.min(tx, ty) / 100, d: 2 },
    ];
  },
  fehler: (p) => {
    const { tx, ty } = breiten(p);
    return [
      { ask: 1, v: tx / 200, msg: 'Halbieren gilt bei der Position, dort ist der Ort fest. Bei der Rechtwinkligkeit ist nur die Richtung fest. Die Zone darf mitwandern, also zählt die ganze Breite.' },
      { ask: 1, v: ty / 100, msg: 'Das ist die andere Richtung. Links–rechts begrenzen die Ebenen ⊥ B.' },
      { ask: 3, v: Math.max(tx, ty) / 100, msg: 'Dieser Zylinder ragt auf der schmalen Seite aus der Zone.' },
    ];
  },
  tipps: () => [
    'Stell dir zwei Glasplatten vor. ∥ B: Beide stehen parallel zur Vorderseite. Die Achse kann dann nur nach vorn oder hinten anstossen.',
    'Beide Zeilen zusammen geben eine Zone mit rechteckigem Querschnitt (NA S. 132: Quader).',
    'Die Rechtwinkligkeit legt nur die Richtung fest, nicht den Ort. Darum darf die Achse die ganze Breite t ausnutzen.',
  ],
  loesung: (p) => {
    const { tx, ty } = breiten(p);
    return [
      `a) Obere Zeile ${p.s1 === 'parallelitaet' ? '∥' : '⊥'} B: ${p.s1 === 'parallelitaet' ? 'Ebenen parallel zur Vorderseite, begrenzt wird vorn–hinten' : 'Ebenen rechtwinklig zur Vorderseite, begrenzt wird links–rechts'}.`,
      'Δ_max = t (nur Richtung, Ort frei)',
      `b) Links–rechts begrenzt die Zeile mit ⊥ B: höchstens ${h(tx)} mm. Nicht halbieren!`,
      `c) nach rechts ${h(p.dx)} ${p.dx > tx ? '>' : '≤'} ${h(tx)} mm, nach hinten ${h(p.dy)} ${p.dy > ty ? '>' : '≤'} ${h(ty)} mm: ${p.dx > tx || p.dy > ty ? 'Ausschuss' : 'gut'}.`,
      `d) Die schmale Seite entscheidet: ⌀${h(Math.min(tx, ty))} mm. Zwei Zeilen lohnen sich, wenn eine Richtung mehr Spiel verträgt.`,
    ];
  },
  loesungsbild: (p) => B.zapfenZone({ ...breiten(p), dx: p.dx, dy: p.dy, f: h }),
});

// ---------- Karte «bereich» ----------
type P9 = B.Kufe & { t: number; o: number[][] };
/** Abgewickelte Länge zwischen K und L */
export const kufenLaenge = (k: B.Kufe) => k.l1 + k.l2 + k.l3 + (Math.PI / 2) * (k.R1 + k.R2);
const eb9 = task<P9>({
  id: 'eb9', karte: 'bereich', stufe: 2, familie: 'rechnen', title: 'Gleitkufe: UF zwischen K und L', src: `NA S. 133, 138; TB S. 116; ${G} S. 35, 109`,
  gen() {
    const lang = Math.random() < 0.6;
    return { l1: pick([20, 25, 30]), R1: pick([10, 12, 15]), l2: pick([14, 16, 18]), R2: lang ? pick([8, 10]) : 0, l3: lang ? pick([20, 25]) : 0, t: pick([5, 10, 20]), o: reihen(2) };
  },
  draw: (p) => B.kufe({ ...p, wert: h(p.t) }),
  text: () => 'Auf der Gleitkufe soll ein Dichtband kleben. Toleriert ist nur der Bereich von K bis L, dort wo der Pfeil hinzeigt. Alle Masse sind theoretisch genau. Die Rundungen sind Viertelkreise.',
  asks: (p) => [
    { k: 'a) Aus wie vielen Stücken (gerade und rund) besteht der Bereich?', unit: 'Stücke', v: p.R2 ? 5 : 3, exakt: true },
    { k: 'b) Länge der Kontur von K bis L (für das Dichtband)', unit: 'mm', v: kufenLaenge(p), d: 1, tol: 0.005 },
    wahl('c) Was bewirkt UF?', p.o[0], 'Die Stücke zählen als ein Element.', [
      ['Die Stücke haben getrennte Zonen.', 'Das wäre SZ hinter dem Toleranzwert.'],
      ['Die Angabe gilt auch ausserhalb.', 'Der Bereich endet bei K und L. UF ändert das nicht.'],
      ['Die Toleranz gilt nur einmal pro Los.', 'Mit der Stückzahl hat UF nichts zu tun. Es heisst «united feature».'],
    ]),
    wahl('d) Was gilt für die Fläche links von K?', p.o[1], 'Diese Profiltoleranz gilt dort nicht.', [
      ['Dort gilt die doppelte Toleranz.', 'Eine solche Regel gibt es nicht.'],
      ['Dort gilt dieselbe Toleranz weiter.', 'Der Bereich ist mit K und L begrenzt. Links von K ist er zu Ende.'],
      ['Dort ist jede Abweichung verboten.', 'Es gelten die übrigen Angaben, z. B. Allgemeintoleranzen.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: p.l1 + p.l2 + p.l3 + p.R1 + p.R2, msg: 'Du hast den Radius statt des Bogens genommen. Ein Viertelkreis ist π · R : 2 lang.' },
    { ask: 1, v: p.l1 + p.l2 + p.l3, msg: 'Die Rundungen fehlen. Sie gehören zur Kontur.' },
  ],
  tipps: () => [
    'Fahre die Kontur von K nach L ab: gerade, Bogen, gerade …',
    'Viertelkreis: Umfang : 4 = 2 · π · R : 4 = π · R : 2.',
    'Länge = alle Geraden + alle Bögen.',
  ],
  loesung: (p) => [
    `a) ${p.R2 ? 'gerade, Bogen, gerade, Bogen, gerade: 5 Stücke' : 'gerade, Bogen, gerade: 3 Stücke'}. Mit UF gelten sie zusammen als ein Element.`,
    'l = l_1 + l_2 + … + π · R : 2 (je Viertelkreis)',
    `b) l = ${[p.l1, p.l2, p.l3].filter(Boolean).join(' + ')} + π : 2 · ${p.R2 ? `(${p.R1} + ${p.R2})` : p.R1} = ${fmt(kufenLaenge(p), 1)} mm.`,
    'c) UF = vereinigtes Geometrieelement. Es steht über dem Toleranzindikator, dahinter die zwei Buchstaben mit dem Pfeil ↔ «zwischen».',
    'd) K und L sind die Enden. Ausserhalb gelten nur die übrigen Angaben der Zeichnung.',
  ],
  loesungsbild: (p) => B.kufe({ ...p, wert: h(p.t), loesung: true }),
});

interface P10 { L: number; tg: number; tt: number; w: number[]; o: number[][] }
/** Grösste Abweichung in einem Fenster von 2 Schritten (200 mm) und sein Beginn */
export const fenster = (w: number[]): [number, number] => {
  const f = w.slice(0, -2).map((_, i) => spann(w.slice(i, i + 3)));
  return [Math.max(...f), f.indexOf(Math.max(...f))];
};
/** Zulässiger Anstieg über die ganze Länge, wenn die Fläche gleichmässig schief ist */
export const schiefMax = (L: number, tg: number, tt: number, l = 200) => Math.min(tg, (tt * L) / l);
const eb10 = task<P10>({
  id: 'eb10', karte: 'bereich', stufe: 3, familie: 'kette', knobel: true, title: 'Maschinentisch: Toleranz für 200 mm und für alles', src: 'NA S. 138; TB S. 116',
  gen() {
    const L = pick([600, 800]), tg = pick([8, 10, 12]);
    const tt = pick([2, 3, 4, 5].filter((x) => x < tg && (x * L) / 200 !== tg));
    const fall = pick((['gut', 'teil', 'ganz'] as const).filter((f) => f !== 'ganz' || (tt * L) / 200 > tg + 1));
    for (;;) {
      const w = [0];
      const trend = fall === 'ganz' ? 0.75 : 0.5;
      for (let i = 0; i < L / 100; i++) w.push(w[i] + (Math.random() < trend ? 1 : -1) * Math.floor(Math.random() * (fall === 'teil' ? tt + 2 : tt)));
      const min = Math.min(...w), v = w.map((x) => x - min), s = spann(v), [f] = fenster(v);
      if (f < 1 || f === s) continue;
      if ((fall === 'gut' && s <= tg && f <= tt) || (fall === 'teil' && s <= tg && f > tt) || (fall === 'ganz' && s > tg && f <= tt)) return { L, tg, tt, w: v, o: reihen(2) };
    }
  },
  text: (p) =>
    `Ein Maschinentisch ist ${p.L} mm lang. Die Oberseite soll zur Unterseite A parallel sein: auf der <b>ganzen Länge ${h(p.tg)} mm</b>, aber auf <b>jeden beliebigen 200 mm nur ${h(p.tt)} mm</b>. Skizziere zuerst den Toleranzrahmen. Der Tisch liegt auf der Messplatte, die Messuhr zeigt (in mm):` +
    tabelle(['x', 'Anzeige'], p.w.map((v, i) => [i * 100, (v / 100).toFixed(2).replace('.', ',')])),
  asks: (p) => {
    const s = spann(p.w), [f] = fenster(p.w);
    const fall = s > p.tg ? 'ganz' : f > p.tt ? 'teil' : 'gut';
    const u = { gut: 'gut, beide Grenzen sind eingehalten', teil: 'Ausschuss wegen der 200-mm-Grenze', ganz: 'Ausschuss wegen der ganzen Länge' };
    return [
      wahl('a) Was steht in deiner Skizze im Wertfeld?', p.o[0], `oben ${h(p.tg)}, darunter ${h(p.tt)}/200`, [
        [`oben ${h(p.tt)}/200, darunter ${h(p.tg)}`, 'Die Toleranz für das ganze Element steht oben, die Teillänge darunter.'],
        [`oben ${h(p.tg)}/200, darunter ${h(p.tt)}`, `Die 200 gehört zur kleinen Toleranz: ${h(p.tt)} auf je 200 mm.`],
        [`oben ${h(p.tg)}, darunter 200/${h(p.tt)}`, 'Zuerst steht der Toleranzwert, nach dem Schrägstrich die Länge.'],
      ]),
      { k: 'b) Abweichung über die ganze Länge', unit: 'mm', v: s / 100, d: 2 },
      { k: 'c) grösste Abweichung auf 200 mm (drei Werte nebeneinander)', unit: 'mm', v: f / 100, d: 2 },
      wahl('d) Urteil', p.o[1], u[fall], (['gut', 'teil', 'ganz'] as const).filter((x) => x !== fall).map((x): [string, string] => [u[x], `Ganze Länge: ${h(s)} von ${h(p.tg)} mm. Auf 200 mm: ${h(f)} von ${h(p.tt)} mm.`])),
      { k: `e) Knobeln: Ein anderer Tisch ist ganz gerade, aber gleichmässig schief. Wie viel darf er auf ${p.L} mm höchstens ansteigen?`, unit: 'mm', v: schiefMax(p.L, p.tg, p.tt) / 100, d: 2 },
    ];
  },
  fehler: (p) => {
    const [f] = fenster(p.w), s = spann(p.w), n = (p.tt * p.L) / 200;
    const paar = Math.max(...p.w.slice(1).map((v, i) => Math.abs(v - p.w[i])));
    return [
      { ask: 2, v: s / 100, msg: 'Das ist die ganze Länge. Schiebe ein Fenster von 200 mm über die Tabelle.' },
      ...(paar !== f && paar !== s && paar > 0 ? [{ ask: 2, v: paar / 100, msg: 'Du hast nur zwei Nachbarwerte verglichen, das sind 100 mm. 200 mm sind drei Werte.' }] : []),
      { ask: 4, v: Math.max(p.tg, n) / 100, msg: `Es gelten beide Grenzen. Die strengere entscheidet: ${h(p.tg)} gegen ${p.L} : 200 · ${h(p.tt)}.` },
    ];
  },
  tipps: (p) => [
    'Zwei Grenzen gleichzeitig: eine für alles, eine für jedes Stück von 200 mm.',
    'Fenster 200 mm: Werte bei 0–100–200, dann 100–200–300 und so weiter. Je grösster − kleinster Wert.',
    `e) Bei gleichmässiger Schieflage wächst der Anstieg mit der Länge: auf ${p.L} mm das ${p.L / 200}-Fache von 200 mm. Vergleiche mit ${h(p.tg)}.`,
  ],
  loesung: (p) => {
    const [f, i] = fenster(p.w), s = spann(p.w), n = (p.tt * p.L) / 200;
    return [
      `a) Parallelität, im Wertfeld oben ${h(p.tg)} (ganzes Element), darunter ${h(p.tt)}/200 (auf je 200 mm), Bezug A (NA S. 138).`,
      'Abweichung = grösster Wert − kleinster Wert',
      `b) ganze Länge: ${h(s)} mm, erlaubt ${h(p.tg)} mm.`,
      `c) schlechtestes Fenster von x = ${i * 100} bis ${i * 100 + 200} mm: ${h(f)} mm, erlaubt ${h(p.tt)} mm.`,
      `d) ${s > p.tg ? `${h(s)} > ${h(p.tg)}: Ausschuss wegen der ganzen Länge.` : f > p.tt ? `${h(f)} > ${h(p.tt)}: Ausschuss, obwohl die ganze Länge stimmt.` : 'Beide Grenzen eingehalten: gut.'}`,
      'Anstieg = t_Teil · L : l_Teil, höchstens t_ganz',
      `e) ${h(p.tt)} · ${p.L} : 200 = ${h(n)} mm. ${n > p.tg ? `Das ist mehr als ${h(p.tg)} mm. Die ganze Länge entscheidet` : `Das ist weniger als ${h(p.tg)} mm. Die Teillänge entscheidet`}: höchstens ${h(schiefMax(p.L, p.tg, p.tt))} mm.`,
    ];
  },
  loesungsbild: (p) => B.messverlauf({ werte: p.w, fenster: fenster(p.w)[1], oben: h(p.tg), unten: `${h(p.tt)}/200`, f: h }),
});

interface P11 { a: number; b: number; t: number; w: number[]; o: number[][] }
/** Messwerte alle 10 mm, nur Stellen im Bereich a … a + b */
export const imBereich = (w: number[], a: number, b: number) => w.filter((_, i) => i * 10 >= a && i * 10 <= a + b);
const eb11 = task<P11>({
  id: 'eb11', karte: 'bereich', stufe: 2, familie: 'bild', title: 'Breite Strichpunktlinie: Nur dieser Bereich zählt', src: `NA S. 138; ${G} S. 35`,
  gen() {
    const a = pick([20, 30]), b = pick([40, 50]), t = pick([3, 4, 5]), gut = Math.random() < 0.6;
    for (;;) {
      const w = Array.from({ length: 10 }, (_, i) => (i * 10 >= a && i * 10 <= a + b ? 3 + Math.floor(Math.random() * (t + (gut ? 1 : 3))) : Math.floor(Math.random() * 14))).slice(1);
      const v = [0, ...w], innen = spann(imBereich(v, a, b)), ganz = spann(w);
      if (innen < 1 || innen > t !== !gut || ganz <= Math.max(t, innen) + 1) continue;
      return { a, b, t, w: v, o: reihen(3) };
    }
  },
  draw: (p) => B.leisteBereich({ a: p.a, b: p.b, wert: h(p.t) }),
  text: (p) =>
    `Die Führungsleiste ist 100 mm lang. Der Schlitten läuft nur auf einem Stück. Dieses Stück ist mit einer <b>breiten Strichpunktlinie</b> gekennzeichnet. x beginnt an der linken Kante. Anzeige der Messuhr in mm:` +
    tabelle(['x', 'Anzeige'], p.w.map((v, i) => [i * 10, (v / 100).toFixed(2).replace('.', ',')]).slice(1)),
  asks: (p) => {
    const innen = spann(imBereich(p.w, p.a, p.b)), gut = innen <= p.t;
    return [
      { k: 'a) Bei welchem x endet der tolerierte Bereich?', unit: 'mm', v: p.a + p.b, exakt: true },
      { k: 'b) Parallelitätsabweichung im tolerierten Bereich', unit: 'mm', v: innen / 100, d: 2 },
      wahl('c) Urteil', p.o[0], gut ? 'gut, der Bereich ist eingehalten' : 'Ausschuss, Fehler im Bereich', [
        [gut ? 'Ausschuss, Fehler im Bereich' : 'gut, der Bereich ist eingehalten', `Im Bereich sind es ${h(innen)} mm, erlaubt sind ${h(p.t)} mm.`],
        ['Ausschuss, Fehler am Rand der Leiste', 'Ausserhalb der Strichpunktlinie gilt diese Toleranz nicht.'],
      ]),
      wahl('d) Mit welchen Massen wird der Bereich bemasst?', p.o[1], 'mit theoretisch genauen Massen', [
        ['mit Massen und ±-Toleranz', 'Der Bereich ist ein Messbereich, kein Mass am Teil. Er wird genau festgelegt (Mass im Rechteck).'],
        ['mit Hilfsmassen in Klammern', 'Klammern stehen bei Hilfsmassen, die man nicht prüft. Hier steht das Rechteck.'],
        ['mit Rohmassen in Klammern', 'Rohmasse gehören zum Rohteil. Hier steht das Rechteck.'],
      ]),
      wahl(`e) Was hiesse stattdessen «${h(p.t)}/${p.b}» im Rahmen, ohne Strichpunktlinie?`, p.o[2], `auf jeden beliebigen ${p.b} mm`, [
        [`nur auf den ersten ${p.b} mm`, 'Die Lage ist frei. Die Teillänge darf irgendwo auf der Fläche liegen.'],
        [`nur genau bei x = ${p.b} mm`, `${p.b} ist eine Länge, keine Stelle.`],
        [`auf höchstens ${p.b} Teilen`, 'Mit der Stückzahl hat das nichts zu tun.'],
      ]),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: p.b, msg: `${p.b} ist die Länge des Bereichs. Er beginnt erst bei x = ${p.a} mm.` },
    { ask: 1, v: spann(p.w.slice(1)) / 100, msg: 'Du hast alle Werte genommen. Es zählen nur die Werte unter der Strichpunktlinie.' },
  ],
  tipps: (p) => [
    'Die breite Strichpunktlinie zeigt, wo die Toleranz gilt. Lies Anfang und Länge an den Massen im Rechteck ab.',
    `Bereich: von ${p.a} bis ${p.a} + ${p.b} mm, beide Enden zählen mit.`,
    'Streiche in der Tabelle alle Werte ausserhalb. Dann grösster − kleinster Wert.',
  ],
  loesung: (p) => {
    const w = imBereich(p.w, p.a, p.b), s = spann(w);
    return [
      'x_Ende = a + b',
      `a) x_Ende = ${p.a} + ${p.b} = ${p.a + p.b} mm.`,
      'Abweichung = grösster Wert − kleinster Wert',
      `b) im Bereich: ${h(Math.max(...w))} − ${h(Math.min(...w))} = ${h(s)} mm.`,
      `c) ${h(s)} mm ${s <= p.t ? '≤' : '>'} ${h(p.t)} mm: ${s <= p.t ? 'gut. Die schlechten Werte ausserhalb zählen hier nicht' : 'Ausschuss'}.`,
      'd) Der Bereich wird mit theoretisch genauen Massen festgelegt (NA S. 138).',
      `e) ${h(p.t)}/${p.b}: Der Ort ist frei, es gilt auf jeder Teillänge von ${p.b} mm. Die Strichpunktlinie legt dagegen einen festen Ort fest.`,
    ];
  },
  loesungsbild: (p) => B.leisteBereich({ a: p.a, b: p.b, wert: h(p.t), loesung: true }),
});

export const AUFGABEN = [eb1, eb2, eb3, eb4, eb5, eb6, eb7, eb8, eb9, eb11, eb10];
