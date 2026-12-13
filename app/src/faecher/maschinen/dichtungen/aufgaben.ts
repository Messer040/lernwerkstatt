// Aufgaben zum Kapitel Dichtungen, nach Machine World Kap. 4.10 (Seiten von Elias, 10.12.2026). Eigene Worte und Bilder.
// Masse der RWDR, O-Ringe und Nuten: Buchtabellen in zeichnung/normteile/tabellen.ts.
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { DIN3760, ISO3601, ONUT, type ORing } from '../../zeichnung/normteile/tabellen';
import { buch, ord, RF, sauber, W } from '../hilfe';
import * as B from './bilder';
import type { Elf, Los, Sinn, Statisch } from './bilder';

const MW = 'nach Machine World, Aufgabe ';
const PI = Math.PI;
type X = [string, string];

// ---------- Aufgabe 4.10.1 ----------
const KURZ: Record<string, [string, string]> = {
  PUR: ['Polyurethan', 'sehr verschleissfest, für Manschetten und Faltenbälge'],
  NBR: ['Acrylnitril-Butadien-Kautschuk', 'beständig gegen Mineralöl, der Standard für O-Ringe und Wellendichtringe'],
  'EPD(M)': ['Ethylen-Propylen-(Dien-)Kautschuk', 'gut für Heisswasser, Dampf und im Freien, aber nicht für Mineralöl'],
  SBR: ['Styrol-Butadien-Kautschuk', 'günstiger Gummi, verträgt kein Mineralöl'],
};

// ---------- Aufgabe 4.10.2 ----------
export interface Teil { name: string; werk: string; werkF: X[]; wirk: string; wirkF: X[] }
export const STAT: Record<Statisch, Teil> = {
  flach: {
    name: 'Flachdichtung', werk: 'Faserstoff, Grafit, PTFE, Kupfer', werkF: [['Gusseisen, Hartmetall, Glas', 'Viel zu hart. Die Dichtung muss sich den Unebenheiten anpassen.'], ['Filz, Schaumstoff, Baumwolle', 'Zu offen. Diese Stoffe saugen sich voll und lassen das Medium durch.']],
    wirk: 'passt sich auf der ganzen Breite an', wirkF: [['schneidet sich in das Rohr ein', 'Das macht der Schneidring.'], ['füllt als Paste die kleinsten Ritzen', 'Das macht ein Dichtungsmittel. Hier ist ein festes Teil eingelegt.']],
  },
  profil: {
    name: 'Profildichtung', werk: 'Elastomere: NBR, EPDM, Silikon', werkF: [['Metalle: Stahl, Messing, Guss', 'Das Profil muss elastisch sein und zurückfedern. Die genannten Metalle sind dafür zu hart.'], ['Platten: Karton, Kork, Faserstoff', 'Daraus stanzt man Flachdichtungen. Sie federn kaum zurück.']],
    wirk: 'presst auf einer schmalen Fläche stark', wirkF: [['passt sich auf der ganzen Breite an', 'Das macht die Flachdichtung. Hier liegt ein schmaler Ring in einer Nut.'], ['füllt als Paste die kleinsten Ritzen', 'Das macht ein Dichtungsmittel.']],
  },
  mittel: {
    name: 'Dichtungsmittel', werk: 'Silikon oder Dichtpaste, flüssig', werkF: [['Faserstoff oder Karton, gestanzt', 'Das wäre eine Flachdichtung mit fester Dicke.'], ['NBR oder EPDM, als runder Ring', 'Das wäre ein O-Ring, also eine Profildichtung.']],
    wirk: 'füllt als Paste die kleinsten Ritzen', wirkF: [['presst auf einer schmalen Fläche stark', 'Das macht die Profildichtung in ihrer Nut.'], ['dichtet mit einer Lippe und einer Feder', 'So arbeitet ein Radial-Wellendichtring.']],
  },
  balg: {
    name: 'Faltenbalg', werk: 'Gummi, PUR oder Leder', werkF: [['Grafit, Kork oder Papier', 'Diese Stoffe reissen beim ständigen Falten.'], ['Guss, Hartmetall oder Glas', 'Viel zu steif. Der Balg muss sich dauernd falten.']],
    wirk: 'hält Staub und Schmutz fern', wirkF: [['hält hohen Druck im Zylinder', 'Der dünne Balg würde platzen. Dafür nimmt man Nutringe.'], ['schneidet sich in die Stange ein', 'Das macht der Schneidring, und zwar am ruhenden Rohr.']],
  },
  schneid: {
    name: 'Schneidring', werk: 'Stahl, an der Schneide gehärtet', werkF: [['Gummi, an der Lippe verstärkt', 'Gummi kann sich nicht in ein Stahlrohr einschneiden.'], ['PTFE, an der Kante angefast', 'PTFE ist viel weicher als das Rohr. Es schneidet nicht ein.']],
    wirk: 'schneidet sich in das Rohr ein', wirkF: [['gleitet mit wenig Reibung am Rohr', 'Das Rohr ruht. Der Ring sitzt fest und hält das Rohr.'], ['quillt auf und füllt den Spalt', 'Quellen ist bei Dichtungen ein Schaden, keine Wirkung.']],
  },
};
export const STATISCH = Object.keys(STAT) as Statisch[];

// ---------- Aufgabe 4.10.3 ----------
export type Dyn = 'stopf' | 'manschette' | 'ptfe' | 'oring';
export const DYN: Record<Dyn, Teil & { bild: () => SVGSVGElement }> = {
  stopf: {
    bild: () => B.stopfbuchse(), name: 'Stopfbuchse', werk: 'Geflecht aus Grafit, PTFE oder Hanf', werkF: [['Ring aus NBR mit Feder aus Stahl', 'NBR hält heissen Dampf nicht aus. Zudem zeigt das Bild mehrere Packungsringe.'], ['Paste aus Silikon oder Klebstoff', 'Eine Paste hält an einer bewegten Stange nicht.']],
    wirk: 'auch für heissen Dampf geeignet', wirkF: [['arbeitet ganz ohne Reibung', 'Die Packung liegt an der Stange an. Das gibt Reibung.'], ['muss nie nachgestellt werden', 'Packungen setzen sich. Man zieht sie von Zeit zu Zeit nach.']],
  },
  manschette: {
    bild: () => B.manschette(), name: 'Manschette', werk: 'NBR oder PUR, Feder aus Stahl', werkF: [['Grafitgeflecht, Feder aus PTFE', 'Geflecht braucht man in der Stopfbuchse. PTFE federt schlecht.'], ['Kupferring, Feder aus Gummi', 'Kupfer gibt nicht nach. Die Lippe muss biegsam sein.']],
    wirk: 'eine Ringfeder drückt die Lippe an', wirkF: [['eine Brille presst die Packung an', 'Das ist die Stopfbuchse.'], ['ein O-Ring drückt den Gleitring an', 'So ist die Kolbendichtung mit zwei Ringen gebaut.']],
  },
  ptfe: {
    bild: () => B.kolben('ptfe'), name: 'Kolbendichtung', werk: 'aussen PTFE, darunter NBR', werkF: [['aussen NBR, darunter PTFE', 'Verkehrt herum. PTFE gleitet gut, gehört also an die Wand. NBR federt, gehört also darunter.'], ['aussen Filz, darunter Stahl', 'Filz lässt das Druckmittel durch, Stahl federt hier nicht.']],
    wirk: 'der runde Ring spannt den äusseren vor', wirkF: [['der runde Ring gleitet auf der Wand', 'Die Wand berührt nur der äussere Ring.'], ['der äussere Ring schmiert den runden', 'Keiner der Ringe ist ein Schmiermittel.']],
  },
  oring: {
    bild: () => B.kolben('oring'), name: 'O-Ring', werk: 'NBR, EPDM oder Silikon', werkF: [['Faserstoff, Karton, Kork', 'Daraus macht man Flachdichtungen. Ein O-Ring muss federn.'], ['Guss, Messing oder Blei', 'Metall federt hier nicht zurück.']],
    wirk: 'nur für langsame Bewegungen', wirkF: [['vor allem für hohe Drehzahlen', 'Der O-Ring reibt stark und würde heiss. Für drehende Wellen nimmt man den Radial-Wellendichtring.'], ['dichtet, ohne etwas zu berühren', 'Er ist eine Berührungsdichtung und in der Nut zusammengedrückt.']],
  },
};
export const DYNS = Object.keys(DYN) as Dyn[];

// ---------- Aufgabe 4.10.4 ----------
type Bew = 'hub' | 'dreh' | 'keine';
const BEW: Record<Bew, X> = {
  hub: ['Hubbewegung längs der Achse', 'Längs bewegen sich Kolben und Kolbenstangen.'],
  dreh: ['Drehbewegung um die Achse', 'Drehen gehört zu Wellen mit Wälzlagern, Radial-Wellendichtring oder Gleitring.'],
  keine: ['keine, die Teile ruhen', 'Ruhend sind verschraubte Teile wie Flansch und Deckel.'],
};
const BEWEGT: { b: Bew; bild: (pf: boolean) => SVGSVGElement; grund: string }[] = [
  { b: 'hub', bild: (p) => B.manschette(p), grund: 'Der Kolben mit der Manschette fährt im Zylinderrohr hin und her.' },
  { b: 'hub', bild: (p) => B.kolben('ptfe', p), grund: 'Der Kolben fährt im Zylinderrohr hin und her.' },
  { b: 'hub', bild: (p) => B.nutring(true, false, p), grund: 'Die Kolbenstange fährt durch Nutring und Abstreifer aus und ein.' },
  { b: 'dreh', bild: (p) => B.rwdr({ n: p, text: false }), grund: 'Der Radial-Wellendichtring sitzt still im Gehäuse. Die Welle dreht unter der Lippe.' },
  { b: 'dreh', bild: (p) => B.gleitring(false, p), grund: 'Bei der Gleitringdichtung dreht ein Ring mit der Welle, der andere steht still.' },
  { b: 'keine', bild: () => B.statisch('flach'), grund: 'Die Schrauben halten beide Flansche fest zusammen. Die Dichtung ist statisch.' },
];

// ---------- berührungslose Dichtungen ----------
export const LOS: Record<Los, { name: string; merk: string; eins: string; grund: string }> = {
  spalt: { name: 'einfache Spaltdichtung', merk: 'ein glatter, enger Spalt, gefüllt mit Fett', eins: 'Ventilator bei wenig Schmutz', grund: 'Sie hält nur wenig Schmutz ab.' },
  rille: { name: 'Rillendichtung', merk: 'umlaufende Rillen halten das Fett im Spalt', eins: 'Spindel einer Werkzeugmaschine', grund: 'Die Rillen halten das Fett besser als ein glatter Spalt.' },
  lamellen: { name: 'Dichtungslamellen', merk: 'dünne Blechringe, abwechselnd aussen und innen befestigt', eins: 'Laufrad oder Seilrolle am Kran', grund: 'Man setzt fertige Lamellen direkt neben das Wälzlager.' },
  labyrinth: { name: 'Labyrinthdichtung', merk: 'Stege greifen ineinander, der Weg wird lang und verwinkelt', eins: 'Zementanlage oder Turbine', grund: 'Sie hält auch viel Schmutz ab und erlaubt hohe Drehzahlen.' },
};
export const LOSE = Object.keys(LOS) as Los[];

// ---------- Aufgabe 4.10.11 ----------
const ELF: Record<Elf, { name: string; merk: string; nah: Elf[] }> = {
  filz: { name: 'Filzring', merk: 'ein rechteckiger Streifen, der in eine trapezförmige Nut gepresst wird', nah: ['nutring', 'x', 'flach'] },
  membrane: { name: 'Membrane', merk: 'eine biegsame Haut, aussen eingespannt, in der Mitte bewegt', nah: ['balg', 'flach', 'nutring'] },
  flach: { name: 'Flachdichtung', merk: 'eine flache Scheibe zwischen zwei verschraubten Flächen', nah: ['membrane', 'klemm', 'filz'] },
  klemm: { name: 'Klemmring', merk: 'ein Kegelring, den die Überwurfmutter auf das Rohr klemmt', nah: ['x', 'nutring', 'flach'] },
  x: { name: 'X-Ring', merk: 'ein Ring mit vier Lippen im Querschnitt', nah: ['nutring', 'filz', 'klemm'] },
  balg: { name: 'Faltenbalg', merk: 'eine gefaltete Hülle über einer bewegten Stange', nah: ['membrane', 'nutring', 'klemm'] },
  nutring: { name: 'Nutring', merk: 'ein Ring mit offener Nut, die zum Druck zeigt', nah: ['x', 'filz', 'balg'] },
};
const ELFE: Elf[] = ['filz', 'membrane', 'flach', 'klemm', 'x', 'balg', 'nutring'];

// ---------- Normbezeichnungen ----------
const kz = (x: number) => String(x).replace('.', ',');
const orBez = (r: ORing) => `O-Ring ISO 3601-1-${r.g}B-${kz(r.d1)}×${kz(r.d2)}-N`;
const orTausch = (r: ORing) => `O-Ring ISO 3601-1-${r.g}B-${kz(r.d2)}×${kz(r.d1)}-N`;
const rw = (a: number, b: number, c: number) => `RWDR DIN 3760-A ${a}×${b}×${c}-NBR`;
const R30 = DIN3760.find((x) => x.d1 === 30)!;
/** O-Ringe mit Achsdurchmesser d, für die die Tabelle genau einen passenden Ring hat (1 bis 4 % gedehnt). */
const PASST = ISO3601.flatMap((r, i) => {
  const a = ISO3601[i - 1], b = ISO3601[i + 1], d = Math.floor(r.d1 * 1.035);
  return a?.d2 === r.d2 && b?.d2 === r.d2 && r.d2 >= 2.62 && d >= r.d1 * 1.01 && b.d1 > d ? [{ r, a, b, d }] : [];
});
const BUCH42 = PASST.find((x) => x.r.g === '223')!;
/** Kolben-O-Ringe: Bohrung D so, dass der Ring auf dem Nutgrund 1 bis 4 % gedehnt ist. */
const AUSSEN = ISO3601.filter((r) => r.d2 >= 2.62).flatMap((r) => {
  const h = ONUT.find((n) => n.d2 === r.d2)!.h, L: { r: ORing; h: number; D: number }[] = [];
  for (let D = 20; D < 120; D++) { const q = (D - 2 * h - r.d1) / r.d1; if (q >= 0.012 && q <= 0.04) L.push({ r, h, D }); }
  return L;
});

const LISTE: Task[] = [
  // ---------- Grundlagen ----------
  task({
    id: 'di1', karte: 'grund', stufe: 1, familie: 'begruenden', title: 'Wozu Lager- und Wellendichtungen?', src: MW + '4.10.6',
    gen: () => ({ o: ord(4, 3), a: ord(3)[0] }),
    draw: () => B.lagerstelle({ text: true }),
    text: () => 'Das Bild zeigt eine Lagerstelle. Rechts ist das Innere der Maschine mit Öl, links die Umgebung.',
    asks: (p) => [
      W('a) Diese zwei Aufgaben haben die Dichtungen', p.o[0], 'Schmierstoff zurückhalten und Schmutz fernhalten', [
        ['Schmierstoff verteilen und die Reibung senken', 'Das Öl senkt die Reibung. Eine Berührungsdichtung macht selbst etwas Reibung.'],
        ['Welle zentrieren und die Lagerkräfte aufnehmen', 'Das machen die Wälzlager. Dichtungen tragen keine Last.'],
        ['Lager kühlen und die Stösse der Welle dämpfen', 'Kühlen kann das Öl. Dämpfen ist keine Aufgabe einer Dichtung.'],
      ]),
      W('b) Ohne Dichtung ginge zuerst', p.o[1], 'das Lager kaputt, weil Öl fehlt', [
        ['die Welle kaputt, weil sie rutscht', 'Die Welle sitzt fest im Lager. Sie rutscht nicht wegen der Dichtung.'],
        ['der Deckel kaputt, weil er sich löst', 'Den Deckel halten die Schrauben.'],
      ]),
    ],
    tipps: () => ['Schau, was links und was rechts der Dichtung ist.', 'Was darf nicht hinaus? Was darf nicht hinein?', 'Ein Wälzlager braucht Schmierstoff und verträgt keinen Schmutz.'],
    loesung: () => ['a) Dichtungen halten Öl und Fett in der Maschine und Staub, Wasser und Späne draussen.', 'Sie trennen auch Räume mit verschiedenem Druck und schützen die Umwelt vor austretenden Stoffen.', 'b) Ohne Schmierstoff oder mit Schmutz läuft das Lager trocken und fällt bald aus.'],
  }),
  task({
    id: 'di2', karte: 'grund', stufe: 1, familie: 'bild', title: 'Einteilung der Dichtungen', src: 'nach Machine World, 4.10 Einteilung',
    gen: () => ({ x: pick(Object.keys(B.GRUPPEN)), o: ord(4, 3) }),
    draw: (p) => B.uebersicht(p.x),
    text: () => 'In der Übersicht fehlen die Namen der Gruppen. Wie heisst die Gruppe mit dem Fragezeichen?',
    asks: (p) => {
      const T: Record<string, string> = {
        'ruhend (statisch)': 'Ruhend: Die Teile sind fest verschraubt und bewegen sich nicht.', 'bewegt, längs': 'Längs bewegt: an Kolben und Stangen.',
        'bewegt, drehend': 'Drehend bewegt: an Wellen.', berührungslos: 'Berührungslos: Es bleibt ein enger Spalt, nichts schleift.',
      };
      return [
        W('a) Name der Gruppe', p.o[0], p.x, Object.keys(T).filter((y) => y !== p.x).map((y) => [y, T[y]] as X)),
        W('b) Die Stopfbuchse steht in zwei Gruppen, weil', p.o[1], 'sie gleitende und drehende Stangen dichtet', [
          ['sie mit und ohne Berührung dichten kann', 'Die Packung liegt immer an der Stange an. Sie ist eine Berührungsdichtung.'],
          ['sie einen Ring für ruhende Deckel enthält', 'Die Stopfbuchse ist eine bewegte Dichtung. Für Deckel nimmt man Flach- oder Profildichtungen.'],
        ]),
      ];
    },
    tipps: () => ['Zuerst fragen: Berührt die Dichtung das andere Teil?', 'Dann fragen: Bewegt sich etwas? Längs oder drehend?', 'Lies die Beispiele rechts neben dem Fragezeichen.'],
    loesung: (p) => [`a) Gesucht ist <b>${p.x}</b>: ${B.GRUPPEN[p.x].join(' ')}.`, 'b) Eine Stopfbuchse dichtet eine Stange, die sich längs bewegt, oder eine Welle, die dreht. Darum steht sie in beiden Gruppen.'],
    loesungsbild: () => B.uebersicht(),
  }),
  task({
    id: 'di3', karte: 'grund', stufe: 1, familie: 'bild', title: 'Kurzzeichen der Dichtungswerkstoffe', src: MW + '4.10.1',
    gen: () => ({ o: ord(4, 4, 4, 4) }),
    draw: () => B.ringe(Object.keys(KURZ)),
    text: () => 'Auf den Beuteln von vier Dichtringen stehen Kurzzeichen. Für welchen Kunststoff steht jedes?',
    asks: (p) => Object.entries(KURZ).map(([k, [n]], i) => W(`${'abcd'[i]}) ${k}`, p.o[i], n, Object.entries(KURZ).filter(([x]) => x !== k).map(([x, [m]]) => [m, `Das ist ${x}.`] as X))),
    tipps: () => ['Das R am Schluss (NBR, SBR) steht für Rubber, also Kautschuk.', 'N = Nitril, S = Styrol, E und P = Ethylen und Propylen.', 'PUR ist der einzige ohne Butadien oder Propylen im Namen.'],
    loesung: () => Object.entries(KURZ).map(([k, [n, e]]) => `<b>${k}</b> = ${n}: ${e}.`).concat('Dazu kommt oft PTFE = Polytetrafluorethylen: sehr wenig Reibung, kaum angreifbar.'),
  }),
  task({
    id: 'di4', karte: 'grund', stufe: 2, familie: 'fehler', title: 'Der O-Ring ist gequollen', src: 'Kreativ · Fehler finden',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => B.quellen(),
    text: () => 'An einer Hydraulikpumpe mit Mineralöl wurde ein O-Ring aus EPDM eingebaut. Nach zwei Wochen ist er weich und viel dicker. Er quetscht sich in den Spalt.',
    asks: (p) => [
      W('a) Ursache', p.o[0], 'EPDM verträgt kein Mineralöl', [
        ['EPDM verträgt kein kaltes Wasser', 'EPDM ist für Wasser gerade gut geeignet. Hier geht es um Öl.'],
        ['Die Nut war für Mineralöl zu breit', 'Eine breite Nut macht den Ring nicht dicker. Er hat Öl aufgenommen.'],
      ]),
      W('b) Besserer Werkstoff', p.o[1], 'NBR', [
        ['SBR', 'SBR ist ein einfacher Gummi und verträgt Mineralöl auch nicht.'],
        ['EPDM, härter', 'Auch harter EPDM nimmt Mineralöl auf und quillt.'],
      ]),
    ],
    tipps: () => ['Der Ring ist dicker geworden. Er hat etwas aufgenommen.', 'Nicht jeder Gummi verträgt jedes Medium.', 'Welcher Kautschuk ist der Standard bei Öl?'],
    loesung: () => ['a) EPDM nimmt Mineralöl auf und quillt. Dann wird er weich und reisst im Spalt ein.', 'b) NBR ist beständig gegen Mineralöl. Darum ist er der Standard in der Hydraulik.', 'Merke: Zuerst das Medium und die Temperatur klären, dann den Werkstoff wählen.'],
  }),

  // ---------- ruhende Dichtungen ----------
  task({
    id: 'di5', karte: 'statisch', stufe: 1, familie: 'bild', title: 'Ruhende Dichtung und ihr Werkstoff', src: MW + '4.10.2',
    gen: () => ({ a: pick(STATISCH), o: ord(4, 3, 3) }),
    draw: (p) => B.statisch(p.a),
    text: () => 'Schau das Bild an: Womit wird hier abgedichtet oder geschützt?',
    asks: (p) => {
      const t = STAT[p.a], R = STATISCH.filter((x) => x !== p.a), i = STATISCH.indexOf(p.a);
      const drei = [0, 1, 2].map((k) => R[(i + k) % R.length]);
      return [W('a) Name', p.o[0], t.name, drei.map((x) => [STAT[x].name, `${STAT[x].name}: ${STAT[x].wirk}.`] as X)), W('b) Geeigneter Werkstoff', p.o[1], t.werk, t.werkF), W('c) Wirkung', p.o[2], t.wirk, t.wirkF)];
    },
    tipps: () => ['Suche das Teil mit anderer Schraffur zwischen den zwei Hauptteilen.', 'Liegt eine Scheibe, ein runder Ring, ein Film, ein Balg oder ein Keilring dazwischen?', 'Der Werkstoff folgt aus der Arbeit: anpassen, federn, falten oder einschneiden.'],
    loesung: (p) => { const t = STAT[p.a]; return [`a) <b>${t.name}</b>.`, `b) Werkstoff: ${t.werk}.`, `c) Wirkung: ${t.wirk}.`, p.a === 'schneid' ? 'Beim Anziehen schiebt die Überwurfmutter den Ring in den Kegel. Seine Kante wird ins Rohr gedrückt und hält es auch fest.' : 'Andere Werkstoffe sind möglich, wenn Medium, Druck und Temperatur passen.']; },
  }),
  task({
    id: 'di6', karte: 'statisch', stufe: 2, familie: 'rechnen', title: 'Flächenpressung: flach oder Profil', src: 'nach Machine World, 4.10.2 · eigene Werte',
    gen: () => ({ F: pick([20, 24, 30, 36]), d: pick([80, 100, 120]), b1: pick([15, 20, 25]), b2: pick([3, 4, 5]), o: ord(3) }),
    draw: (p) => B.pressung(`b_1 = ${p.b1} mm`, `b_2 = ${p.b2} mm`),
    text: (p) => `Zwei Flansche mit gleicher Schraubenkraft ${f('F = ' + p.F + ' kN')}. Beide Dichtungen haben den mittleren Durchmesser ${l('d_m = ' + p.d + ' mm')}. Rechne die Flächenpressung p mit der Ringfläche A = π · d_m · b.`,
    asks: (p) => [
      { k: 'a) p_1 flach', unit: 'N/mm²', v: (p.F * 1000) / (PI * p.d * p.b1) },
      { k: 'b) p_2 Profil', unit: 'N/mm²', v: (p.F * 1000) / (PI * p.d * p.b2) },
      W('c) Die Profildichtung dichtet besser, weil', p.o[0], 'die Kraft auf weniger Fläche wirkt', [['die Kraft der Schrauben grösser ist', 'Die Schraubenkraft ist in beiden Bildern gleich.'], ['die Fläche mehr Unebenheiten füllt', 'Die Fläche ist kleiner. Darum wird der Druck auf die Fläche grösser.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.F / (PI * p.d * p.b1), msg: 'F steht in kN. Zuerst in N umrechnen: mal 1000.' },
      { ask: 0, v: (p.F * 1000) / (p.d * p.b1), msg: 'π fehlt. Der Ring ist aufgeschnitten π · d_m lang.' },
      { ask: 1, v: p.F / (PI * p.d * p.b2), msg: 'F steht in kN. Zuerst in N umrechnen: mal 1000.' },
      { ask: 1, v: (p.F * 1000) / (p.d * p.b2), msg: 'π fehlt. Der Ring ist aufgeschnitten π · d_m lang.' },
    ],
    tipps: () => ['Flächenpressung = Kraft durch gepresste Fläche.', 'Ein schmaler Ring ist wie ein Streifen mit der Länge π · d_m und der Breite b.', 'p = F : (π · d_m · b), F in N, d_m und b in mm.'],
    loesung: (p) => {
      const z = (n: number, b: number) => eq(`p_${n} = ${p.F * 1000} N : (π · ${p.d} mm · ${b} mm) = ${fmt((p.F * 1000) / (PI * p.d * b))} N/mm²`);
      return [eq(`p = ${f('F')} : A = ${f('F')} : (π · ${l('d_m')} · ${l('b')})`), 'a) ' + z(1, p.b1), 'b) ' + z(2, p.b2), 'c) Gleiche Kraft, schmalere Fläche: höhere Pressung. Darum dichtet ein Profil meist besser als eine Flachdichtung.'];
    },
  }),
  task({
    id: 'di7', karte: 'statisch', stufe: 2, familie: 'rechnen', title: 'Kraft auf den Deckel', src: 'Kreativ · Druck und Schrauben',
    gen: () => ({ p: pick([6, 8, 10, 16]), D: pick([100, 120, 150, 200]), n: pick([4, 6, 8]) }),
    draw: (p) => B.deckel(`⌀${p.D}`),
    text: (p) => `Ein Behälter steht unter dem Überdruck ${v('p = ' + p.p + ' bar')}. Der O-Ring dichtet am Durchmesser ${l('D = ' + p.D + ' mm')}. Bis dorthin drückt das Öl auf den Deckel. Ihn halten ${p.n} Schrauben. (1 bar = 10 N/cm²)`,
    asks: (p) => { const F = (p.p * 10 * PI * (p.D / 10) ** 2) / 4; return [{ k: 'a) F auf den Deckel', unit: 'N', v: F }, { k: 'b) F_S je Schraube', unit: 'N', v: F / p.n }]; },
    fehler: (p) => {
      const F = (p.p * 10 * PI * (p.D / 10) ** 2) / 4;
      return [{ ask: 0, v: F / 10, msg: '1 bar sind 10 N/cm², nicht 1 N/cm².' }, { ask: 0, v: 4 * F, msg: 'Du hast D wie einen Radius eingesetzt. A = π · D² : 4.' }, { ask: 0, v: F * 100, msg: 'Fläche in cm² rechnen: D zuerst in cm umwandeln.' }, { ask: 1, v: F, msg: 'Die Kraft verteilt sich auf alle Schrauben.' }];
    },
    tipps: () => ['Druck mal Fläche gibt Kraft.', 'Der Druck wirkt bis zur Dichtung. Darum zählt D am O-Ring, nicht der Aussendurchmesser.', 'A = π · D² : 4 in cm², dann F = p · A mit p in N/cm². F_S = F : n.'],
    loesung: (p) => {
      const A = (PI * (p.D / 10) ** 2) / 4, F = p.p * 10 * A;
      return [eq(`${f('F')} = ${v('p')} · A = ${v('p')} · π · ${l('D')}² : 4`), eq(`A = π · (${fmt(p.D / 10)} cm)² : 4 = ${fmt(A)} cm²`), `a) ${eq(`${f('F')} = ${p.p * 10} N/cm² · ${fmt(A)} cm² = ${f(fmt(F) + ' N')}`)}`, `b) ${eq(`${f('F_S')} = ${f('F')} : n = ${fmt(F)} N : ${p.n} = ${f(fmt(F / p.n) + ' N')}`)}`, 'Die Schrauben müssen mehr halten: Sie pressen zusätzlich die Dichtung zusammen.'];
    },
    loesungsbild: (p) => B.deckel(`⌀${p.D}`, true),
  }),

  // ---------- bewegte Berührungsdichtungen ----------
  task({
    id: 'di8', karte: 'bewegt', stufe: 2, familie: 'bild', title: 'Bewegte Dichtung und ihr Werkstoff', src: MW + '4.10.3',
    gen: () => ({ a: pick(DYNS), o: ord(4, 3, 3) }),
    draw: (p) => DYN[p.a].bild(),
    text: () => 'Diese Dichtung liegt an einem bewegten Teil an.',
    asks: (p) => {
      const t = DYN[p.a];
      const N: Record<Dyn, X> = { stopf: ['Stopfbuchse', 'Sie hat mehrere Packungsringe hintereinander und eine Brille, die sie presst.'], manschette: ['Manschette', 'Sie hat eine biegsame Lippe mit Ringfeder.'], ptfe: ['Kolbendichtung, zweiteilig', 'Hier liegen zwei Ringe übereinander: ein Gleitring und ein runder Ring.'], oring: ['O-Ring allein', 'Das ist nur ein einzelner runder Ring in der Nut.'] };
      return [W('a) Name', p.o[0], N[p.a][0], DYNS.filter((x) => x !== p.a).map((x) => N[x])), W('b) Geeigneter Werkstoff', p.o[1], t.werk, t.werkF), W('c) Merkmal', p.o[2], t.wirk, t.wirkF)];
    },
    tipps: () => ['Zähle die Dichtteile: ein Ring, zwei Ringe, eine Lippe oder viele Ringe?', 'An der Gleitfläche braucht es wenig Reibung, darunter etwas, das federt.', 'PTFE gleitet. NBR federt. Grafit verträgt Hitze.'],
    loesung: (p) => { const t = DYN[p.a]; return [`a) <b>${t.name}</b>.`, `b) Werkstoff: ${t.werk}.`, `c) Merkmal: ${t.wirk}.`]; },
  }),
  task({
    id: 'di9', karte: 'bewegt', stufe: 1, familie: 'bild', title: 'Hub oder Drehung?', src: MW + '4.10.4',
    gen: () => ({ i: pick([0, 1, 2, 3, 4, 5]), o: ord(3) }),
    draw: (p) => BEWEGT[p.i].bild(false),
    text: () => 'Für welche Bewegung ist diese Dichtstelle gebaut?',
    asks: (p) => { const b = BEWEGT[p.i].b; return [W('a) Bewegung', p.o[0], BEW[b][0], (Object.keys(BEW) as Bew[]).filter((x) => x !== b).map((x) => BEW[x])), RF('b) «Ein einfacher O-Ring eignet sich gut für eine schnell drehende Welle.»', false, 'Der O-Ring reibt auf seiner ganzen Breite und wird heiss. Er ist nur für langsame Bewegungen.')]; },
    tipps: () => ['Ist ein Kolben oder eine Kolbenstange zu sehen? Dann geht es längs.', 'Ein Dichtring mit Feder an einer Welle oder zwei aufeinander gleitende Ringe: drehend.', 'Schrauben durch beide Teile heisst: ruhend.'],
    loesung: (p) => [`a) ${BEW[BEWEGT[p.i].b][0]}. ${BEWEGT[p.i].grund}`, 'b) Falsch. O-Ringe dichten ruhende Teile oder langsame Bewegungen. Für schnell drehende Wellen nimmt man Radial-Wellendichtringe.'],
    loesungsbild: (p) => BEWEGT[p.i].bild(true),
  }),
  task({
    id: 'di10', karte: 'bewegt', stufe: 2, familie: 'begruenden', title: 'Nutring und Abstreifer', src: 'nach Machine World, 4.10.3',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.nutring(true, true),
    text: () => 'Die Kolbenstange eines Zylinders fährt aus und ein. Links ist das Drucköl, rechts die Umgebung.',
    asks: (p) => [
      W('a) Ring 1', p.o[0], 'Nutring, hält den Öldruck', [['Abstreifer, hält den Öldruck', 'Der Abstreifer sitzt ganz aussen und hält Schmutz ab.'], ['Stützring, trägt die Stange', 'Ring 1 hat zwei weiche Lippen. Er dichtet und trägt nicht.']]),
      W('b) Ring 2', p.o[1], 'Abstreifer, hält Schmutz ab', [['Nutring, hält Schmutz ab', 'Der Nutring hat eine offene Nut zum Druck. Das ist Ring 1.'], ['Kolbenring, dichtet das Rohr', 'Kolbenringe sitzen am Kolben, nicht an der Stange.']]),
      W('c) Die Nut von Ring 1 zeigt zum Öl, weil', p.o[2], 'der Druck die Lippen anpresst', [['das Öl dort besser abfliesst', 'Es soll nicht abfliessen, sondern drin bleiben.'], ['der Ring so leichter gleitet', 'Mit Druck wird die Reibung sogar grösser. Es geht um die Dichtwirkung.']]),
    ],
    tipps: () => ['Ring 1 liegt näher beim Druck, Ring 2 ganz aussen.', 'Der Name sagt es: Ein Abstreifer streift etwas ab.', 'Stell dir vor, das Öl drückt in die offene Nut. Wohin gehen die Lippen?'],
    loesung: () => ['a) Ring 1 ist der Nutring. Er dichtet den Druck ab.', 'b) Ring 2 ist der Abstreifer. Er putzt die Stange beim Einfahren.', 'c) Das Öl drückt in die Nut und spreizt die Lippen. Je höher der Druck, desto besser dichtet er. Verkehrt eingebaut würde er lecken.'],
  }),
  task({
    id: 'di11', karte: 'bewegt', stufe: 3, familie: 'bild', title: 'Gleitringdichtung lesen', src: 'nach Machine World, 4.10.3',
    gen: () => ({ o: ord(4, 4, 3) }),
    draw: () => B.gleitring(true),
    text: () => 'Im Gehäuse links steht Öl unter Druck. Die Welle dreht. Das Bild zeigt eine Gleitringdichtung.',
    asks: (p) => {
      const T: X[] = [['Stellring', 'Der Stellring ist Teil 1. Er sitzt fest auf der Welle und stützt die Feder.'], ['Gleitring', 'Der Gleitring ist Teil 3. Die Feder drückt ihn nach rechts.'], ['Gegenring', 'Der Gegenring ist Teil 4. Er sitzt im Gehäuse.'], ['O-Ring', 'O-Ringe sind rund und kreuzschraffiert, wie Teil 5.']];
      return [
        W('a) Teil 3, dreht mit der Welle', p.o[0], 'Gleitring', T.filter((x) => x[0] !== 'Gleitring')),
        W('b) Teil 4, steht still', p.o[1], 'Gegenring', T.filter((x) => x[0] !== 'Gegenring')),
        W('c) Hier wird zwischen 3 und 4 gedichtet', p.o[2], 'an der ebenen Stirnfläche', [['am äusseren Umfang', 'Die zwei Ringe berühren sich an der Stirnseite, nicht am Umfang.'], ['an der Oberfläche der Welle', 'An der Welle dichtet nur der O-Ring unter dem Gleitring. Er ruht gegenüber der Welle.']]),
      ];
    },
    tipps: () => ['Folge der Feder: Was drückt sie nach rechts?', 'Ein Ring dreht mit, einer steht im Gehäuse.', 'Wo berühren sich die zwei Ringe? Das ist die Gleitfläche.'],
    loesung: () => [B.GLEIT_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ') + '.', 'Die Feder presst den drehenden Gleitring gegen den stehenden Gegenring. Gedichtet wird an der ebenen Stirnfläche.', 'Einsatz: mittlere und hohe Drücke. Die Umfangsgeschwindigkeit muss kleiner bleiben als beim Radial-Wellendichtring.'],
  }),

  // ---------- Radial-Wellendichtring ----------
  task({
    id: 'di12', karte: 'rwdr', stufe: 1, familie: 'bild', title: 'Teile des Radial-Wellendichtrings', src: 'nach Machine World, 4.10.3',
    gen: () => ({ t: ord(5)[0].slice(0, 3), o: ord(4, 4, 4) }),
    draw: () => B.rwdr({ as: true, nummern: true }),
    text: () => 'Radial-Wellendichtring der Form AS auf einer Welle. Benenne die Teile.',
    asks: (p) => {
      const W1 = ['Er gibt dem Gummi Halt und sitzt fest im Gehäuse.', 'Sie spannt die Lippe rund um die Welle.', 'Sie ist der biegsame Teil mit der Feder.', 'Sie ist die schmale Linie, die auf der Welle läuft.', 'Sie zeigt nach aussen und hält Schmutz ab.'];
      return p.t.map((t, i) => W(`${'abc'[i]}) Teil ${t + 1}`, p.o[i], B.RWDR_TEILE[t], [1, 2, 3].map((d) => (t + d) % 5).map((x) => [B.RWDR_TEILE[x], `Das ist Teil ${x + 1}. ${W1[x]}`] as X)));
    },
    tipps: () => ['Schräg schraffiert und L-förmig: ein Blechring im Gummi.', 'Der kleine Kreis ist die Feder im Schnitt.', 'Die Kante ist nur die Berührlinie. Die Lippe ist das ganze biegsame Stück.'],
    loesung: () => [B.RWDR_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ') + '.', 'Der Versteifungsring hält den Ring im Gehäuse. Die Zugfeder drückt die Dichtkante auf die Welle.', 'Die Schutzlippe gibt es nur bei der Form AS. Form A hat keine.'],
  }),
  task({
    id: 'di13', karte: 'rwdr', stufe: 2, familie: 'fehler', title: 'Richtig herum eingebaut?', src: 'Kreativ · Fehler finden',
    gen: () => ({ links: Math.random() < 0.5, as: Math.random() < 0.5, o: ord(3) }),
    draw: (p) => B.rwdr({ links: p.links, as: p.as }),
    text: () => 'Der Ring soll das Öl rechts zurückhalten. Prüfe den Einbau.',
    asks: (p) => [
      { kind: 'choice', k: 'a) Einbaurichtung', opts: ['richtig', 'falsch'], a: p.links ? 1 : 0, why: p.links ? ['Feder und Lippe zeigen nach aussen. Sie müssen zum Öl zeigen.', undefined] : [undefined, 'Feder und Lippe zeigen zum Öl. So gehört es.'] },
      { kind: 'choice', k: 'b) Form des Rings', opts: ['Form A', 'Form AS'], a: p.as ? 1 : 0, why: p.as ? ['Auf der Rückseite hat es eine zweite, kleine Lippe. Das ist Form AS.', undefined] : [undefined, 'Form AS hätte auf der Rückseite eine zusätzliche Schutzlippe.'] },
      W('c) Verkehrt herum wäre schlecht, weil', p.o[0], 'das Öl die Lippe abhebt', [['die Lippe das Öl verbraucht', 'Eine Dichtlippe verbraucht kein Öl. Sie lässt es dann durch.'], ['die Feder im Öl rosten würde', 'Im Öl rostet die Feder nicht. Sie soll sogar auf der Ölseite liegen.']]),
    ],
    tipps: () => ['Suche den kleinen Kreis: Das ist die Feder.', 'Feder und Dichtlippe gehören auf die Seite, die abgedichtet wird.', 'Zähle die Lippen, die die Welle berühren.'],
    loesung: (p) => [`a) ${p.links ? 'Falsch. Feder und Lippe zeigen nach links, also nach aussen.' : 'Richtig. Feder und Lippe zeigen nach rechts zum Öl.'}`, `b) ${p.as ? 'Form AS: Auf der Rückseite liegt eine zusätzliche Schutzlippe gegen Schmutz.' : 'Form A: nur eine Dichtlippe.'}`, 'c) Richtig eingebaut drückt das Öl die Lippe auf die Welle. Verkehrt drückt es sie weg, und der Ring leckt.'],
    loesungsbild: (p) => B.rwdr({ as: p.as }),
  }),
  task({
    id: 'di14', karte: 'rwdr', stufe: 2, familie: 'waswaere', title: 'Dichtring montieren und ersetzen', src: 'nach Machine World, 4.10.3',
    gen: () => ({ m: pick(['kante', 'spur'] as const), o: ord(3, 3) }),
    draw: (p) => (p.m === 'kante' ? B.montage() : B.rwdr({ spur: 'alt', text: false })),
    text: (p) => (p.m === 'kante' ? 'Der Ring wird von rechts auf die Welle geschoben. Das Wellenende hat keine Fase und eine Passfedernut.' : 'Ein alter Radial-Wellendichtring wird ersetzt. Die Dichtkante hat auf der Welle eine Rille eingelaufen (rot).'),
    asks: (p) => (p.m === 'kante' ? [
      W('a) Gefahr', p.o[0], 'die Kante verletzt die Lippe', [['der Ring sitzt danach zu locker', 'Der Sitz im Gehäuse hat mit dem Wellenende nichts zu tun.'], ['die Welle wird beim Schieben krumm', 'Der weiche Gummi kann die Stahlwelle nicht biegen.']]),
      W('b) Abhilfe', p.o[1], 'Montagehülse über das Ende schieben', [['Dichtring mit dem Hammer auftreiben', 'So wird die Lippe an der Kante erst recht zerschnitten.'], ['Zugfeder vor der Montage ausbauen', 'Die Lippe läuft trotzdem über die scharfe Kante. Und ohne Feder dichtet der Ring schlecht.']]),
    ] : [
      W('a) Der neue Ring am gleichen Ort', p.o[0], 'wird in kurzer Zeit wieder undicht', [['dichtet besser, weil er einrastet', 'Eine Rille hat raue Ränder. Die Kante verschleisst dort schnell.'], ['hält gleich lang wie der erste Ring', 'Der erste Ring lief auf einer glatten Welle. Das ist jetzt anders.']]),
      W('b) Abhilfe', p.o[1], 'Distanzring einlegen, Kante versetzen', [['stärkere Feder in die Lippe einlegen', 'Mehr Druck heisst mehr Reibung. Die Rille wird noch tiefer.'], ['dickeres Öl in die Maschine einfüllen', 'Das ändert nichts an der Rille in der Welle.']]),
    ]),
    tipps: (p) => (p.m === 'kante' ? ['Die Dichtlippe ist dünn und aus Gummi.', 'Sie muss über die scharfe Kante und über die Nut.', 'Was könnte beides abdecken?'] : ['Wo läuft die neue Kante, wenn man nichts ändert?', 'Die Kante braucht eine glatte Stelle.', 'Ein paar Millimeter daneben ist die Welle noch gut.']),
    loesung: (p) => (p.m === 'kante' ? ['a) Die scharfe Kante oder die Nut schneidet die Dichtlippe ein. Dann leckt der Ring sofort.', 'b) Eine glatte Montagehülse deckt Kante und Nut ab.', 'Besser schon beim Konstruieren: Fase von 15° bis 30° an der Welle, Übergänge gerundet und poliert.'] : ['a) Auf der alten Laufspur verschleisst die neue Dichtkante sehr schnell.', 'b) Mit einem Distanzring sitzt der neue Ring einige Millimeter versetzt. Die Kante läuft auf glatter Welle.', 'Im Lösungsbild steht die alte Spur neben der neuen Dichtkante.']),
    loesungsbild: (p) => (p.m === 'kante' ? B.montage(true) : B.rwdr({ spur: 'distanz', text: false })),
  }),
  task({
    id: 'di15', karte: 'rwdr', stufe: 2, familie: 'begruenden', title: 'Warum nicht für Hubbewegung?', src: MW + '4.10.8',
    gen: () => ({ o: ord(4, 3) }),
    draw: () => B.rwdr({ n: true }),
    text: () => 'Ein Lernender will mit einem Radial-Wellendichtring eine Kolbenstange abdichten, die hin und her fährt.',
    asks: (p) => [
      W('a) Das geht nicht, weil', p.o[0], 'die Lippe umklappt und Öl hinauszieht', [
        ['die Feder bei Hubbewegung zu stark spannt', 'Die Feder spannt rundherum immer gleich stark.'],
        ['die Stange den Ring zu schnell abkühlt', 'Abkühlen schadet nicht. Beim Hub entsteht eher Wärme.'],
        ['das Gehäuse dafür zu wenig Platz bietet', 'Der Platz ist gleich. Es geht um die Form der Dichtlippe.'],
      ]),
      W('b) Für die Kolbenstange nimmt man', p.o[1], 'Nutring und Abstreifer', [['Filzring und Distanzring', 'Filz hält keinen Druck. Ein Distanzring dichtet nicht.'], ['V-Ring und Spaltdichtung', 'Ein V-Ring dreht mit der Welle und läuft an einer Stirnfläche. Für Hub passt er nicht.']]),
    ],
    tipps: () => ['Die Dichtkante ist sehr schmal und läuft immer am selben Ort.', 'Was macht eine dünne Lippe, wenn die Stange sie mitschleppt?', 'Suche eine Dichtung, die an Zylindern üblich ist.'],
    loesung: () => ['a) Die Dichtkante ist für eine drehende Welle gemacht. Bei Hubbewegung zieht die Stange die Lippe mit. Sie kippt, hebt ab oder klappt um, und der Ölfilm wird nach aussen geschleppt.', 'Auch Schmutz auf der Stange käme unter die Lippe. Sie würde schnell verschleissen.', 'b) An Kolbenstangen dichtet ein Nutring, der Abstreifer hält den Schmutz ab.'],
    loesungsbild: () => B.nutring(true),
  }),
  task({
    id: 'di16', karte: 'rwdr', stufe: 1, familie: 'begruenden', title: 'Ring 4 aussen auf der Welle', src: MW + '4.10.10',
    gen: () => ({ o: ord(3, 3, 3) }),
    draw: () => B.lagerstelle({ vring: true, nummer: true }),
    text: () => 'An dieser Lagerstelle sitzt links aussen zusätzlich ein V-Ring (Position 4). Er dreht mit der Welle.',
    asks: (p) => [
      W('a) Aufgabe des V-Rings', p.o[0], 'Schmutz vom Dichtring fernhalten', [['Öl im Lager unter Druck setzen', 'Keine dieser Dichtungen erzeugt Öldruck.'], ['Welle axial am Deckel festhalten', 'Der weiche Ring kann keine Axialkraft aufnehmen.']]),
      W('b) Seine Lippe liegt an', p.o[1], 'der Stirnfläche des Deckels', [['der Bohrung des Gehäuses', 'Die Lippe zeigt zur Seite, nicht nach aussen.'], ['dem Innenring des Lagers', 'Das Lager liegt hinter dem Deckel.']]),
      W('c) Ohne V-Ring würde zuerst', p.o[2], 'die Dichtlippe verschleissen', [['der O-Ring im Gehäuse reissen', 'Der O-Ring ruht und liegt geschützt hinter dem Deckel.'], ['die Schraube am Deckel brechen', 'Schmutz belastet die Schraube nicht.']]),
    ],
    tipps: () => ['Welche Seite ist aussen, welche innen?', 'Hinter dem Deckel sitzt schon ein Dichtring für das Öl.', 'Was macht Sand auf einer Dichtlippe?'],
    loesung: () => ['a) Der V-Ring hält Staub, Späne und Spritzwasser von aussen fern. So schützt er den Radial-Wellendichtring.', 'b) Er sitzt gespannt auf der Welle und dreht mit. Seine Lippe läuft an der Stirnfläche des Deckels.', 'c) Schmutz unter der Dichtlippe wirkt wie Schleifpapier. Das Öl hält weiterhin der Radial-Wellendichtring.'],
  }),
  task({
    id: 'di17', karte: 'rwdr', stufe: 2, familie: 'rechnen', title: 'Läuft die Welle zu schnell?', src: 'Kreativ · Grenzwert prüfen',
    gen: () => ({ d: pick([30, 40, 50, 60, 80]), n: pick([1450, 2900, 4500, 6000]), g: pick([8, 10, 12]) }),
    draw: (p) => B.rwdr({ n: true, d: `⌀${p.d}` }),
    text: (p) => `Ein Radial-Wellendichtring läuft auf einer Welle mit ${l('d = ' + p.d + ' mm')} und ${v('n = ' + p.n + ' 1/min')}. Für diesen Ring erlaubt der Hersteller in unserer Aufgabe höchstens ${v('v_max = ' + p.g + ' m/s')}.`,
    asks: (p) => {
      const u = (PI * p.d * p.n) / 60000, gut = u <= p.g;
      return [
        { k: 'a) v', unit: 'm/s', v: u }, { k: 'b) grösste Drehzahl', unit: '1/min', v: (p.g * 60000) / (PI * p.d), d: 0 },
        { kind: 'choice' as const, k: 'c) Der Ring ist', opts: ['geeignet', 'nicht geeignet'], a: gut ? 0 : 1, why: gut ? [undefined, 'v liegt unter dem Grenzwert.'] : ['v liegt über dem Grenzwert. Die Dichtkante würde zu heiss.', undefined] },
      ];
    },
    fehler: (p) => [
      { ask: 0, v: (PI * p.d * p.n) / 1000, msg: 'Das ist m/min. Für m/s noch durch 60 teilen.' },
      { ask: 0, v: (PI * p.d * p.n) / 60, msg: 'Das ist mm/s. d zuerst in m umrechnen.' },
      { ask: 0, v: (p.d * p.n) / 60000, msg: 'π fehlt. Der Umfang ist π · d.' },
      { ask: 1, v: (p.g * 1000) / (PI * p.d), msg: 'Das ist die Drehzahl in 1/s. Für 1/min mal 60.' },
    ],
    tipps: () => ['Gesucht ist der Weg, den ein Punkt der Wellenoberfläche pro Sekunde macht.', 'v = π · d · n, mit d in m und n in 1/s.', 'Für b) nach n umstellen: n_max = v_max : (π · d).'],
    loesung: (p) => {
      const u = (PI * p.d * p.n) / 60000, nm = (p.g * 60000) / (PI * p.d);
      return [eq(`${v('v')} = π · ${l('d')} · ${v('n')}`), `a) ${eq(`${v('v')} = π · ${fmt(p.d / 1000, 3)} m · ${p.n} : 60 s = ${v(fmt(u) + ' m/s')}`)}`, `b) ${eq(`${v('n_max')} = ${v('v_max')} : (π · ${l('d')}) = ${p.g} m/s : (π · ${fmt(p.d / 1000, 3)} m) · 60 = ${v(fmt(nm, 0) + ' 1/min')}`)}`, `c) ${fmt(u)} m/s ist ${u <= p.g ? 'nicht grösser als' : 'mehr als'} ${p.g} m/s. Der Ring ist ${u <= p.g ? 'geeignet' : 'nicht geeignet'}.`, 'Den echten Grenzwert liest man immer im Katalog. Er hängt vom Werkstoff ab.'];
    },
  }),

  // ---------- berührungslos ----------
  task({
    id: 'di18', karte: 'los', stufe: 1, familie: 'bild', title: 'Dichten ohne Berührung', src: 'nach Machine World, 4.10.3',
    gen: () => ({ a: pick(LOSE), o: ord(4, 4), w: Math.random() < 0.5 }),
    draw: (p) => B.los(p.a),
    text: () => 'Links vom Wälzlager sitzt eine Dichtung. Gelb ist Fett. Kein Teil schleift an der Welle.',
    asks: (p) => [
      W('a) Art', p.o[0], LOS[p.a].name, LOSE.filter((x) => x !== p.a).map((x) => [LOS[x].name, `Merkmal: ${LOS[x].merk}.`] as X)),
      W('b) Typischer Einsatz laut Buch', p.o[1], LOS[p.a].eins, LOSE.filter((x) => x !== p.a).map((x) => [LOS[x].eins, `Dort passt eher: ${LOS[x].name}. ${LOS[x].grund}`] as X)),
      p.w ? RF('c) «Weil nichts schleift, gibt es an der Dichtung kaum Verschleiss.»', true, 'Ohne Berührung gibt es keinen Abrieb. Das ist der grosse Vorteil.')
        : RF('c) «Eine fettgefüllte Spaltdichtung hält auch einen Druckunterschied aus.»', false, 'Der Druck würde das Fett aus dem Spalt schieben. Es darf kein Druckunterschied da sein.'),
    ],
    tipps: () => ['Schau den Spalt an: glatt, mit Rillen, mit dünnen Blechen oder verwinkelt?', 'Je länger und verwinkelter der Weg, desto mehr Schmutz hält die Dichtung ab.', 'Was passiert mit dem Fett, wenn auf einer Seite Druck ist?'],
    loesung: (p) => [`a) <b>${LOS[p.a].name}</b>: ${LOS[p.a].merk}.`, `b) ${LOS[p.a].eins}. ${LOS[p.a].grund}`, p.w ? 'c) Richtig. Es gibt keinen Abrieb und fast keine Reibung.' : 'c) Falsch. Das Fett würde hinausgedrückt.'],
  }),
  task({
    id: 'di19', karte: 'los', stufe: 2, familie: 'kette', title: 'So bremst das Labyrinth die Strömung', src: 'nach Machine World, 4.10.3',
    gen: () => ({ t: pick([0, 1, 2, 3, 4]), o: ord(4, 3, 3) }),
    draw: () => B.stroemung({ nummern: true }),
    text: () => 'Ein Kolben mit Kammern läuft ohne Berührung in einem Zylinder. Links ist der Druck hoch, rechts tief. Orange ist das Gas, das durch den Spalt strömt.',
    asks: (p) => {
      const N = B.STROEMUNG_TEILE;
      return [
        W(`a) Nummer ${p.t + 1}`, p.o[0], N[p.t], [1, 2, 3].map((d) => (p.t + d) % 5).map((x) => [N[x], `Das ist Nummer ${x + 1}.`] as X)),
        W('b) An der engen Stelle wird', p.o[1], 'aus Druck Geschwindigkeit', [['aus Geschwindigkeit Druck', 'Im engen Spalt wird das Gas schneller. Dabei sinkt der Druck.'], ['aus Wärme wieder Druck', 'Wärme entsteht erst in der Kammer, und sie wird nicht mehr zu Druck.']]),
        W('c) In der Kammer wird', p.o[2], 'aus Geschwindigkeit Wirbel und Wärme', [['aus Wirbel und Wärme Geschwindigkeit', 'Umgekehrt. Das schnelle Gas wird gebremst und wirbelt.'], ['aus Geschwindigkeit wieder voller Druck', 'Nein. Sonst käme der Druck unverändert hinten an, und nichts wäre gedichtet.']]),
      ];
    },
    tipps: () => ['Enger Querschnitt heisst: Das Gas muss schneller strömen.', 'In der Kammer hat es Platz. Dort dreht sich das Gas im Kreis.', 'Was passiert mit der Bewegungsenergie in einem Wirbel?'],
    loesung: () => [B.STROEMUNG_TEILE.map((t, i) => `${i + 1} ${t}`).join(', ') + '.', 'Jede Stufe macht zwei Schritte: Drosselstelle (Druck wird zu Geschwindigkeit), dann Kammer (Geschwindigkeit wird zu Wirbel und Wärme).', 'Nach jeder Stufe ist der Druck etwas kleiner. Am Schluss strömt nur noch wenig Gas durch.'],
  }),
  task({
    id: 'di20', karte: 'los', stufe: 3, familie: 'waswaere', title: 'Was verbessert die Dichtwirkung?', src: MW + '4.10.5',
    gen: () => ({ o: ord(3), a: ord(6)[0].slice(0, 3) }),
    draw: () => B.stroemung({ masse: true }),
    text: () => 'Im Bild sind die Spaltbreite h und die Höhe s der Dichtung eingetragen. Pro Antwort ändert sich nur eine Grösse.',
    asks: (p) => {
      const Q: { t: string; gut: boolean; g: string }[] = [
        { t: 'Spaltbreite h kleiner', gut: true, g: 'Durch einen engen Spalt passt weniger Gas.' },
        { t: 'mehr Stufen hintereinander', gut: true, g: 'Jede Stufe nimmt dem Gas etwas Druck weg.' },
        { t: 'zäheres Medium im Spalt', gut: true, g: 'Ein zähes Medium fliesst schlechter durch den Spalt.' },
        { t: 'Spaltbreite h doppelt so gross', gut: false, g: 'Der Weg ist offener. Es strömt mehr durch.' },
        { t: 'grösserer Druckunterschied', gut: false, g: 'Mehr Druck treibt mehr Gas durch den Spalt.' },
        { t: 'nur noch eine einzige Kammer', gut: false, g: 'Der Druck wird nur noch einmal abgebaut.' },
      ];
      return [
        ...p.a.map((i, k) => ({ kind: 'choice' as const, k: `${'abc'[k]}) ${Q[i].t}`, opts: ['dichtet besser', 'dichtet schlechter'], a: Q[i].gut ? 0 : 1, why: [Q[i].g, Q[i].g] })),
        W('d) h darf nicht null sein, weil', p.o[0], 'der Kolben sonst schleift', [['das Gas sonst gefriert', 'Mit h = 0 strömt gar kein Gas. Das Problem ist die Reibung.'], ['die Kammern sonst platzen', 'Die Kammern sind fest. Das Problem ist die Reibung an der Wand.']]),
      ];
    },
    tipps: () => ['Stell dir einen Gartenschlauch vor: Wann fliesst wenig durch?', 'Enger, länger und mehr Kammern: mehr Widerstand.', 'Mehr Druck am Eingang schiebt stärker.'],
    loesung: () => ['Einfluss haben: Spaltbreite h, Höhe s und Form der Kammern, Anzahl Stufen, Druckunterschied, Zähigkeit (Viskosität) des Mediums und die Geschwindigkeit oder Drehzahl.', 'Besser wird es mit kleinem h, vielen Stufen, zähem Medium und kleinem Druckunterschied.', 'd) Ein kleiner Spalt bleibt immer. Wärmedehnung und Lagerspiel brauchen Platz, sonst schleift der Kolben.'],
  }),
  task({
    id: 'di21', karte: 'los', stufe: 3, familie: 'bild', title: 'Öl zurückhalten mit Rillen', src: MW + '4.10.11',
    gen: () => ({ a: pick(['spritz', 'gewinde'] as const), o: ord(3, 3) }),
    draw: (p) => (p.a === 'spritz' ? B.spritzkante() : B.gewinderille()),
    text: () => 'Diese Dichtung berührt die Welle nicht. Rechts im Gehäuse ist Öl. Der Pfeil zeigt die Drehrichtung der Welle.',
    asks: (p) => {
      const S1: X = ['Das Öl wird weggeschleudert und aufgefangen', 'Dafür bräuchte es eine scharfe Kante an der Welle und eine Kammer darüber.'];
      const S2: X = ['Das Öl wird wie in einem Gewinde zurückgefördert', 'Dafür bräuchte es eine Rille, die schraubenförmig verläuft.'];
      const s = p.a === 'spritz';
      return [
        W('a) So wirkt sie', p.o[0], s ? S1[0] : S2[0], [s ? S2 : S1, ['Das Öl wird von einer Gummilippe abgestreift', 'Hier ist keine Lippe. Zwischen Welle und Gehäuse ist ein Spalt.']]),
        W('b) Dreht die Welle rückwärts, dann', p.o[1], s ? 'wirkt sie gleich gut' : 'fördert sie Öl nach aussen', [
          [s ? 'fördert sie Öl nach aussen' : 'wirkt sie gleich gut', s ? 'Die Rillen laufen gerade rundherum. Sie fördern in keine Richtung.' : 'Eine Schraube fördert in der anderen Drehrichtung zur anderen Seite.'],
          ['berührt sie die Welle', 'Der Spalt bleibt gleich, egal wie die Welle dreht.'],
        ]),
      ];
    },
    tipps: () => ['Verlaufen die Rillen gerade rundherum oder schräg?', 'Gerade Rillen mit Spitze: Was macht die Fliehkraft mit einem Öltropfen?', 'Schräge Rille: Denk an eine Förderschnecke.'],
    loesung: (p) => (p.a === 'spritz' ? ['a) Das Öl kriecht bis zur Spitze zwischen den zwei Rillen. Dort wirft es die Fliehkraft weg. Die Kammer im Gehäuse fängt es auf.', 'b) Die Fliehkraft wirkt in beiden Drehrichtungen gleich.', 'Das Buch nennt bei Aufgabe 4.10.11 die Namen Fangrille und Spitzrillendichtung. Sie gehören zu den zwei Bildern mit Rillen.'] : ['a) Die Rille läuft wie ein Gewinde durch die Bohrung. Die drehende Welle schleppt das Öl mit, und die schräge Rille führt es nach innen zurück.', 'b) Dreht die Welle anders herum, fördert die Rille nach aussen. Diese Dichtung taugt nur für eine Drehrichtung.', 'Das Buch nennt bei Aufgabe 4.10.11 die Namen Fangrille und Spitzrillendichtung. Sie gehören zu den zwei Bildern mit Rillen.']),
    loesungsbild: (p) => (p.a === 'spritz' ? B.spritzkante(true) : B.gewinderille(true)),
  }),

  // ---------- Zeichnung und Norm ----------
  task({
    id: 'di22', karte: 'norm', stufe: 2, familie: 'bild', title: 'Vereinfachte Darstellungen zuordnen', src: MW + '4.10.7',
    gen: () => {
      const kl = Math.random() < 0.5;
      const S: [Sinn, number][] = [[kl ? 'kreuzL' : 'kreuzR', kl ? 1 : 2], [kl ? 'linieR' : 'linieL', kl ? 2 : 1], ['pack', 3], ['laby', 4]];
      return { r: ord(4)[0].map((i) => S[i]), o: ord(4, 4, 4, 4) };
    },
    draw: (p) => B.sinnTafel(p.r.map((x) => x[0])),
    text: () => 'Oben sind vier Dichtungen (1 bis 4) im Schnitt, unten vier Sinnbilder (a bis d). Welche Dichtung gehört zu welchem Sinnbild? Achte bei 1 und 2 auf die Dichtrichtung.',
    asks: (p) => p.r.map(([, n], i) => ({
      kind: 'choice' as const, k: `${'abcd'[i]}) gehört zu`, opts: ['1', '2', '3', '4'], a: n - 1,
      why: [1, 2, 3, 4].map((x) => (x === n ? undefined : n <= 2 && x <= 2 ? 'Das ist auch ein Wellendichtring, aber mit der anderen Dichtrichtung. Der schräge Strich zeigt zur Dichtlippe.' : ['', 'Dichtung 1 ist ein Wellendichtring. Sein Sinnbild hat einen schrägen Strich.', 'Dichtung 2 ist ein Wellendichtring. Sein Sinnbild hat einen schrägen Strich.', 'Dichtung 3 besteht aus mehreren V-förmigen Ringen. Das Sinnbild zeigt liegende V.', 'Dichtung 4 ist ein Labyrinth. Das Sinnbild zeigt zwei Teile, die ineinander greifen.'][x])),
    })),
    tipps: () => ['Beginne mit 3 und 4: V-Formen und ineinander greifende Stege.', 'Beim Wellendichtring läuft der schräge Strich von oben hinten nach unten vorne zur Dichtlippe.', 'Feder links: Das untere Ende des Strichs (oder der Pfeil) zeigt nach links.'],
    loesung: (p) => [`${p.r.map(([, n], i) => `${'abcd'[i]} = ${n}`).join(', ')}.`, 'Wellendichtring: Der Pfeil oder der schräge Strich zeigt unten zur Seite, die abgedichtet wird. Dort liegen Dichtlippe und Feder.', 'Packung aus V-förmigen Ringen: liegende V. Labyrinth: ein Steg, der in eine Wanne greift, ohne sie zu berühren.'],
  }),
  task({
    id: 'di23', karte: 'norm', stufe: 1, familie: 'bild', title: 'Dichtungen am Schnitt benennen', src: MW + '4.10.11',
    gen: () => ({ a: pick(ELFE), o: ord(4) }),
    draw: (p) => B.elf(p.a),
    text: () => 'Wie heisst die Dichtung in diesem Bild?',
    asks: (p) => [W('Name', p.o[0], ELF[p.a].name, ELF[p.a].nah.map((x) => [ELF[x].name, `${ELF[x].name}: ${ELF[x].merk}.`] as X))],
    tipps: (p) => [p.a === 'klemm' ? 'Das Rohr ist weich, darum die Kreuzschraffur. Die Dichtung ist das schräge Teil darüber.' : p.a === 'balg' || p.a === 'membrane' ? 'Suche das dünne, graue Teil. Es ist biegsam.' : 'Kreuzschraffur heisst weicher Werkstoff. Hier ist das die Dichtung.', 'Beschreibe zuerst die Form des Querschnitts.', 'Der Name sagt oft die Form oder den Werkstoff.'],
    loesung: (p) => [`Das ist: <b>${ELF[p.a].name}</b>.`, `Merkmal: ${ELF[p.a].merk}.`],
  }),
  task({
    id: 'di24', karte: 'norm', stufe: 3, familie: 'kette', title: 'O-Ring-Nut über einer Achse', src: MW + '4.10.9',
    gen: buch({ ...BUCH42, o: [[2, 0, 3, 1], [1, 2, 0], [0, 2, 1]] }, () => ({ ...pick(PASST), o: ord(4, 3, 3) })),
    draw: (p) => B.nutInnen({ d: `⌀${p.d}` }),
    text: (p) => {
      const n = ONUT.find((x) => x.d2 === p.r.d2)!;
      return `Ein O-Ring dichtet eine ruhende Achse ${l('⌀' + p.d + ' mm')} ab. Die Nut liegt im Gehäuse. Er soll etwas enger sein als die Achse, aber so wenig wie möglich.<br>O-Ringe mit Schnurstärke ${kz(p.r.d2)} mm, innen: ${[p.a, p.r, p.b].map((x) => `${kz(x.d1)} (${x.g})`).join(' · ')}.<br>Nut für ${kz(p.r.d2)} mm, ruhend: h = ${fmt(n.h)}, b radial = ${fmt(n.bRad)}, b axial = ${fmt(n.bFl)}, r_1 = ${n.r1}, Kante f = 0,1 … 0,3.`;
    },
    asks: (p) => {
      const n = ONUT.find((x) => x.d2 === p.r.d2)!;
      return [
        W('a) Normbezeichnung', p.o[0], orBez(p.r), [[orBez(p.b), `Innen ${kz(p.b.d1)} mm ist grösser als die Achse. Der Ring läge lose darauf.`], [orBez(p.a), `Innen ${kz(p.a.d1)} mm ist viel zu eng. Der Ring würde zu stark gedehnt.`], [orTausch(p.r), 'Zuerst kommt der Innendurchmesser, dann die Schnurstärke.']]),
        { k: 'b) Nutgrund D', unit: 'mm', v: p.d + 2 * n.h, d: 1, tol: 0.002 },
        { k: 'c) Nutbreite b', unit: 'mm', v: n.bRad, d: 1, tol: 0.01 },
        W('d) Radius im Nutgrund r_1', p.o[1], `${n.r1} mm`, [['0,1 … 0,3 mm', 'So viel bricht man die obere Kante f. Der Nutgrund hat einen grösseren Radius.'], ['0, scharfkantig', 'Scharfe Ecken reissen ein. Der Nutgrund wird gerundet.']]),
        W('e) Kante f an der Nut', p.o[2], 'leicht gebrochen, 0,1 … 0,3 mm', [['ganz scharf, ohne Fase', 'Eine scharfe Kante schneidet den Ring bei der Montage.'], ['stark gerundet, etwa 2 mm', 'Dann könnte der Druck den Ring in den grossen Spalt drücken.']]),
      ];
    },
    fehler: (p) => {
      const n = ONUT.find((x) => x.d2 === p.r.d2)!;
      return [
        { ask: 1, v: p.d + n.h, msg: 'Die Nut ist auf beiden Seiten der Achse h tief. Also 2 · h dazu.' },
        { ask: 1, v: p.d - 2 * n.h, msg: 'Die Nut liegt im Gehäuse, also ausserhalb der Achse. 2 · h addieren.' },
        { ask: 1, v: p.d + 2 * p.r.d2, msg: 'Nicht die Schnurstärke nehmen. Die Nut ist weniger tief, damit der Ring zusammengedrückt wird.' },
        { ask: 2, v: n.bFl, msg: 'Das ist die Breite für axiales Dichten. Hier dichtet der Ring radial.' },
      ];
    },
    tipps: () => ['a) Wähle den grössten Ring, der noch kleiner ist als die Achse.', 'b) Die Nuttiefe h zählt zweimal: D = d + 2 · h.', 'c) Der Ring wird zwischen Achse und Nutgrund gedrückt. Das heisst radial.'],
    loesung: (p) => {
      const n = ONUT.find((x) => x.d2 === p.r.d2)!;
      return [eq(`${l('D')} = ${l('d')} + 2 · ${l('h')}`), `a) <b>${orBez(p.r)}</b>: innen ${kz(p.r.d1)} mm, also knapp unter ${p.d} mm. Der Ring sitzt leicht gedehnt.`, `b) ${eq(`${l('D')} = ${p.d} mm + 2 · ${fmt(n.h)} mm = ${l(fmt(p.d + 2 * n.h, 1) + ' mm')}`)}`, `c) b = ${fmt(n.bRad)} mm (radial dichtend), in der Tabelle mit Toleranz +0,25. d) r_1 = ${n.r1} mm. e) Kante f 0,1 … 0,3 mm gebrochen.`];
    },
    loesungsbild: (p) => { const n = ONUT.find((x) => x.d2 === p.r.d2)!; return B.nutInnen({ d: `⌀${p.d}`, D: `⌀${fmt(p.d + 2 * n.h, 1)}`, b: `b = ${fmt(n.bRad)}`, r: `r_1 = ${n.r1}`, f: 'f = 0,1 … 0,3', ring: true }); },
  }),
  task({
    id: 'di25', karte: 'norm', stufe: 3, familie: 'bild', title: 'Dichtungen einer Wellenlagerung', src: MW + '4.10.12',
    gen: buch({ D: 52, o: [[1, 3, 0, 2], [2, 0, 1], [1, 0, 2]] }, () => ({ D: pick(R30.d2), o: ord(4, 3, 3) })),
    draw: () => B.spindel(),
    text: (p) => `Welle ⌀30 mit zwei Lagern 6206 (aussen ⌀62). Dichtung 1 sitzt im Deckel in einer Bohrung ${l('⌀' + p.D)} und ist ${R30.b} mm breit, Form A. Dichtung 2 dichtet aussen auf dem Deckelrand ${l('⌀62')} und hat die Schnurstärke 5,33 mm. Dichtung 2 gibt es innen mit 56,52 (331), 59,69 (332) und 62,87 mm (333).`,
    asks: (p) => {
      const [a, r, b] = ['331', '332', '333'].map((g) => ISO3601.find((x) => x.g === g)!);
      return [
        W('a) Dichtung 1', p.o[0], rw(30, p.D, R30.b), [[rw(p.D, 30, R30.b), 'Zuerst kommt d1 (Welle), dann d2 (aussen).'], [rw(30, 62, R30.b), '62 mm ist der Aussendurchmesser des Lagers, nicht der Dichtung.'], [rw(30, R30.b, p.D), 'Reihenfolge: d1 x d2 x b. Die Breite kommt zuletzt.']]),
        W('b) Dichtung 2', p.o[1], orBez(r), [[orBez(b), '62,87 mm ist grösser als 62 mm. Der Ring läge lose auf dem Deckelrand.'], [orBez(a), '56,52 mm ist zu eng. Der Ring würde fast 10 % gedehnt.']]),
        W('c) Dichtung 3', p.o[2], 'Labyrinthdichtung', [['Gleitringdichtung', 'Dort würden sich zwei Ringe berühren. Hier ist überall ein Spalt.'], ['Dichtungslamellen', 'Lamellen sind einzelne dünne Blechringe. Hier greifen feste Stege an Deckel und Wellenring ineinander.']]),
      ];
    },
    tipps: () => ['Dichtung 1 hat eine Feder und eine Lippe. Muster: RWDR DIN 3760-A d1×d2×b-NBR.', 'Dichtung 2 ist ein runder Ring in einer Nut. Er soll leicht gedehnt sitzen.', 'Bei Dichtung 3 greifen zwei Teile ineinander, ohne sich zu berühren.'],
    loesung: (p) => [`1: <b>${rw(30, p.D, R30.b)}</b> (Form A, Welle 30, aussen ${p.D}, Breite ${R30.b}).`, `2: <b>${orBez(ISO3601.find((x) => x.g === '332')!)}</b>. Er wird von 59,69 auf 62 mm gedehnt, das sind knapp 4 %.`, '3: <b>Labyrinthdichtung</b>. Sie arbeitet ohne Berührung und hält rechts den Schmutz ab.'],
  }),
  task({
    id: 'di26', karte: 'norm', stufe: 3, familie: 'bild', title: 'Schnellverschluss-Kupplung', src: 'nach Machine World, Aufgaben 4.10.13 und 4.10.14',
    gen: () => ({ zu: Math.random() < 0.5, t: pick([0, 1, 2]), r: pick(ISO3601.filter((x) => x.d2 === 2.62)), o: ord(3, 3, 3) }),
    draw: (p) => B.schnell(p.zu, { nummern: true }),
    text: (p) => `Steckverbindung für Hydraulikschläuche, vereinfacht. In jeder Hälfte sitzt ein Ventilkegel mit Feder. Der O-Ring hat innen ${kz(p.r.d1)} mm, Schnurstärke ${kz(p.r.d2)} mm und die Grösse ${p.r.g}.`,
    asks: (p) => [
      W('a) Das Öl', p.o[0], p.zu ? 'fliesst an beiden Kegeln vorbei' : 'bleibt in beiden Hälften', [
        [p.zu ? 'bleibt in beiden Hälften' : 'fliesst an beiden Kegeln vorbei', p.zu ? 'Die Kegel berühren ihre Sitze nicht. Der Weg ist offen.' : 'Beide Kegel liegen auf ihren Sitzen. Der Weg ist zu.'],
        ['fliesst nur aus der linken Hälfte', 'Beide Hälften sind gleich gebaut. Beide sind offen oder beide zu.'],
      ]),
      W('b) Das bewegt die Kegel', p.o[1], p.zu ? 'Die zwei Zapfen stossen sich auf' : 'Die Federn drücken sie auf den Sitz', [
        [p.zu ? 'Die Federn drücken sie auf den Sitz' : 'Die zwei Zapfen stossen sich auf', p.zu ? 'Das gilt, wenn die Hälften getrennt sind.' : 'Die Zapfen berühren sich hier nicht.'],
        ['Die Kugeln schieben sie zur Seite', 'Die Kugeln verriegeln nur die zwei Hälften.'],
      ]),
      { kind: 'choice', k: `c) Normteil ${p.t + 1}`, opts: B.KUPPLUNG_TEILE, a: p.t, why: B.KUPPLUNG_TEILE.map((t, i) => (i === p.t ? undefined : `${t} ist Nummer ${i + 1}.`)) },
      W('d) Normbezeichnung des O-Rings', p.o[2], orBez(p.r), [[orTausch(p.r), 'Zuerst der Innendurchmesser, dann die Schnurstärke.'], [`O-Ring ISO 3601-1-B${p.r.g}-${kz(p.r.d1)}-N×${kz(p.r.d2)}`, 'Muster: Grösse, Toleranzklasse B, Strich, d1 × d2, Sortenmerkmal N.']]),
    ],
    tipps: () => ['Hat es Luft zwischen Kegel und Gehäuse oder liegt er an?', 'Getrennt: Die Feder schliesst. Gekuppelt: Die Zapfen stossen gegeneinander.', 'Muster im Tabellenbuch: O-Ring ISO 3601-1-121B-26,64×2,62-N.'],
    loesung: (p) => [p.zu ? 'a) Gekuppelt: Die Zapfen schieben beide Kegel zurück. Das Öl fliesst aussen um die Kegel herum (Lösungsbild).' : 'a) Getrennt: Die Federn drücken beide Kegel auf ihre Sitze. Es läuft kein Öl aus. Im Lösungsbild ist die Kupplung verbunden, und das Öl fliesst.', 'b) Beim Zusammenstecken stossen die Zapfen aneinander und öffnen beide Ventile gleichzeitig.', 'c) 1 Druckfeder, 2 Kugel (verriegelt, gehalten von der Schiebehülse), 3 O-Ring. Im Buchbild gibt es weitere Dichtungen, zum Beispiel an beiden Ventilkegeln. Dazu kommt ein Drahtring als Anschlag der Hülse.', `d) <b>${orBez(p.r)}</b>.`],
    loesungsbild: () => B.schnell(true, { nummern: true, fluss: true }),
  }),
  task({
    id: 'di27', karte: 'norm', stufe: 3, familie: 'rechnen', title: 'O-Ring am Kolben nachrechnen', src: 'Kreativ · Verpressung und Dehnung',
    gen: () => ({ ...pick(AUSSEN), o: ord(3) }),
    draw: (p) => B.nutAussen({ D: `D = ⌀${p.D}`, d3: 'd_3 = ?', h: `h = ${fmt(p.h)}` }),
    text: (p) => `Der O-Ring ${l(kz(p.r.d1) + ' × ' + kz(p.r.d2))} sitzt in der Nut eines ruhenden Kolbens und dichtet gegen die Bohrung ${l('D = ' + p.D + ' mm')}. Von der Bohrung bis zum Nutgrund sind es ${l('h = ' + fmt(p.h) + ' mm')}.`,
    asks: (p) => {
      const d3 = p.D - 2 * p.h;
      return [
        { k: 'a) Nutgrund d_3', unit: 'mm', v: d3, d: 1, tol: 0.002 }, { k: 'b) Verpressung', unit: '%', v: ((p.r.d2 - p.h) / p.r.d2) * 100, tol: 0.02 },
        { k: 'c) Dehnung innen', unit: '%', v: ((d3 - p.r.d1) / p.r.d1) * 100, tol: 0.03 },
        W('d) Damit der Ring heil in die Bohrung kommt', p.o[0], 'Fase von 20° an der Kante', [['Fase von 60° an der Kante', 'Viel zu steil. Der Ring bleibt hängen und wird abgeschert.'], ['scharfe Kante ohne Fase', 'Eine scharfe Kante schneidet den Ring ein.']]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.D - p.h, msg: 'Die Nut ist oben und unten h tief. Also 2 · h abziehen.' },
      { ask: 1, v: (p.h / p.r.d2) * 100, msg: 'Das ist der Rest, der bleibt. Gefragt ist, wie viel er zusammengedrückt wird.' },
      { ask: 1, v: ((p.r.d2 - p.h) / p.h) * 100, msg: 'Durch die ursprüngliche Schnurstärke d_2 teilen, nicht durch h.' },
    ],
    tipps: () => ['a) D minus zweimal h.', 'b) Wie viel Millimeter verliert die Schnur? Teile durch die Schnurstärke.', 'c) Der Ring wird vom Innendurchmesser d_1 auf den Nutgrund d_3 gedehnt. Teile durch d_1.'],
    loesung: (p) => {
      const d3 = p.D - 2 * p.h;
      return [eq(`${l('d_3')} = ${l('D')} − 2 · ${l('h')}`), `a) ${eq(`${l('d_3')} = ${p.D} mm − 2 · ${fmt(p.h)} mm = ${l(fmt(d3, 1) + ' mm')}`)}`, `b) ${eq(`Verpressung = (${l('d_2')} − ${l('h')}) : ${l('d_2')} = (${kz(p.r.d2)} − ${fmt(p.h)}) : ${kz(p.r.d2)} · 100 % = ${fmt(((p.r.d2 - p.h) / p.r.d2) * 100)} %`)}`, `c) ${eq(`Dehnung = (${l('d_3')} − ${l('d_1')}) : ${l('d_1')} = (${fmt(d3, 1)} − ${kz(p.r.d1)}) : ${kz(p.r.d1)} · 100 % = ${fmt(((d3 - p.r.d1) / p.r.d1) * 100)} %`)}`, 'd) Laut Buch hilft eine Fase von 20°. Geht das nicht, nimmt man eine Montagehülse.'];
    },
  }),
];

export const AUFGABEN = sauber(LISTE);
