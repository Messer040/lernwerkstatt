// Kapitel «Ansichten und Schnitte» nach Tabellenbuch S. 70–76 und Normen-Auszug S. 45–54 (Heilige Bibliothek: Begriffe wie im Buch).
// Alle Ansichten in den Bildern sind aus den Körpern gerechnet (koerper.ts), nicht von Hand gezeichnet.
// Regeln für Antworten (CLAUDE.md): keine Normnummern in den Antworten, gleich lange Antworten, nahe Verwandte als falsche Antworten.
import { task, type ChoiceAsk, type ErklEigen, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { anordnungBild, axoTafel, blickWahl, dreiAnsichten, ergaenzen, pfeilmethode, quaderMasse, richtungen, sinnbilder, waehleAnsicht, welcherKoerper } from './bilder';
import {
  angrenzend, baugruppe, einzelheit, flansch, geschwaerzt, halbschnitte, kantenBild, oertlich, profilschnitte, randzone, rippen, schnittArten,
  schnittverlauf, symmetrisch, unterbrochen, vollschnitt, wiederkehrend, type RippeArt, type SchraffurArt,
} from './bilder-schnitt';
import { ANSICHT, AXO, KENN_FAKTOR, LAGE, LAGE_TEXT, SCHRAFFUR, SINNBILD, naechsteStufe, type AnsichtId, type AxoId, type Lage } from './daten';
import { DREHTEILE, type DFehler } from './drehteil';
import { KOERPER, ansicht, gespiegelt, kennung, type Ansicht } from './koerper';

const reihen = (n = 3) => [...Array(n)].map(() => mische(5));
const bis = (n: number) => [...Array(n).keys()];
const ABC = 'ABCD';
const N = (id: AnsichtId) => ANSICHT[id].name;

/** Auswahl unter Bildern A, B, C …: Buchstaben in fester Reihenfolge, die richtige Stelle wechselt mit dem Bild. */
function bildWahl(k: string, n: number, pos: number, why: (string | undefined)[]): ChoiceAsk {
  return { kind: 'choice', k, opts: ABC.slice(0, n).split(''), a: pos, why: why.slice(0, n).map((w, i) => (i === pos ? undefined : w)) };
}
/** Auswahl unter nummerierten Bildteilen 1, 2, 3. */
function nrWahl(k: string, n: number, pos: number, why: (string | undefined)[]): ChoiceAsk {
  return { kind: 'choice', k, opts: bis(n).map((i) => `${i + 1}`), a: pos, why: why.map((w, i) => (i === pos ? undefined : w)) };
}

/** Bild-Erklärung: zuerst das Bild, dann jeder Lösungsschritt mit dem Bild (ohne Schichtaufbau, die blauen Buchstaben sind keine Masse). */
function mitBild<P>(t: Task<P>): Task<P> {
  if (!t.draw || t.erklaerung) return t;
  const draw = t.draw;
  t.erklaerung = (p: P): ErklEigen => {
    const L = t.loesung(p);
    return {
      schritte: [
        { cap: 'Schau zuerst das Bild an. Was ist gezeigt? Was ist gefragt?', bild: () => draw(p) },
        ...L.map((cap, i) => ({ cap, bild: i === L.length - 1 && t.loesungsbild ? () => t.loesungsbild!(p) : () => draw(p) })),
      ],
    };
  };
  return t;
}

// ================================================================= Projektionsmethoden
const SEITEN: Exclude<AnsichtId, 'V'>[] = ['D', 'SL', 'SR', 'U'];
const LAGEN: Lage[] = ['oben', 'unten', 'links', 'rechts'];
/** Welche Ansicht liegt bei Methode m an der Lage l? */
const anLage = (m: 1 | 3, l: Lage) => SEITEN.find((x) => LAGE[m][x] === l)!;
const lageSatz = (m: 1 | 3, id: Exclude<AnsichtId, 'V'>) => `Methode ${m}: Die ${N(id)} liegt ${LAGE_TEXT[LAGE[m][id]]}.`;

/** Frage «welche Ansicht steht beim ?» für Methode m. */
const fragezeichenFrage = (m: 1 | 3, id: Exclude<AnsichtId, 'V'>, o: number[]) =>
  wahl('Ansicht beim «?»', o, N(id), (['D', 'SL', 'SR', 'U', 'R'] as Exclude<AnsichtId, 'V'>[]).filter((x) => x !== id)
    .map((x) => [N(x), x === 'R' ? 'Die Rückansicht liegt links oder rechts. Sie ist hier nicht gezeichnet.' : `Bei Methode ${m} liegt die ${N(x)} ${LAGE_TEXT[LAGE[m][x]]}.`] as [string, string]));

const PROJEKTION: Task[] = [
  task({
    id: 'av1', karte: 'projektion', stufe: 1, familie: 'bild', src: 'nach TB S. 71 und NA S. 45',
    title: 'Methode 1: welche Ansicht steht beim «?»',
    gen: erst({ k: 0, id: 'D' as Exclude<AnsichtId, 'V'>, o: reihen(1) }, () => ({ k: pick(bis(KOERPER.length)), id: pick(SEITEN), o: reihen(1) })),
    draw: (p) => anordnungBild(KOERPER[p.k], 1, { frage: p.id }),
    text: () => 'Die Ansichten sind nach <b>Projektionsmethode 1</b> angeordnet. V ist die Vorderansicht. Welche Ansicht steht beim blauen «?»?',
    asks: (p) => [fragezeichenFrage(1, p.id, p.o[0])],
    tipps: () => ['Methode 1: Was du von links siehst, zeichnest du rechts von V.', 'Was du von oben siehst, steht unter V.'],
    loesung: (p) => [
      lageSatz(1, p.id),
      'Merke Methode 1: Die Ansicht steht auf der Seite, die dem Betrachter gegenüberliegt.',
      'Draufsicht unter V, Untersicht über V, Seitenansicht von links rechts, Seitenansicht von rechts links.',
    ],
  }),

  task({
    id: 'av2', karte: 'projektion', stufe: 1, familie: 'umgekehrt', src: 'nach TB S. 71',
    title: 'Wo liegt die Ansicht?',
    gen: erst({ k: 4, id: 'SL' as Exclude<AnsichtId, 'V'>, m: 1 as 1 | 3, o: reihen(1) },
      () => ({ k: pick(bis(KOERPER.length)), id: pick(SEITEN), m: pick([1, 3] as const), o: reihen(1) })),
    draw: (p) => richtungen(KOERPER[p.k], { V: 'V', [p.id]: p.id }),
    text: (p) => `Die Pfeile zeigen die Blickrichtungen. V ist die Vorderansicht. Wo liegt die <b>${N(p.id)}</b> (${p.id}) nach <b>Projektionsmethode ${p.m}</b>?`,
    asks: (p) => [wahl('Lage', p.o[0], LAGE_TEXT[LAGE[p.m][p.id]], LAGEN.filter((l) => l !== LAGE[p.m][p.id])
      .map((l) => [LAGE_TEXT[l], `Bei Methode ${p.m} liegt hier die ${N(anLage(p.m, l))}.`] as [string, string]))],
    tipps: (p) => [p.m === 1 ? 'Methode 1: Die Ansicht liegt gegenüber der Blickrichtung.' : 'Methode 3: Die Ansicht liegt auf der Seite, von der du schaust.', 'Stell dir vor, du klappst die Ansicht um die Kante von V herum.'],
    loesung: (p) => [
      lageSatz(p.m, p.id),
      p.m === 1 ? 'Methode 1: Was du von links siehst, steht rechts. Was du von oben siehst, steht unten.' : 'Methode 3: Was du von links siehst, steht links. Was du von oben siehst, steht oben.',
      `Bei Methode ${p.m === 1 ? 3 : 1} läge sie ${LAGE_TEXT[LAGE[p.m === 1 ? 3 : 1][p.id]]}.`,
    ],
  }),

  task({
    id: 'av3', karte: 'projektion', stufe: 2, familie: 'bild', src: 'nach TB S. 71 und NA S. 46',
    title: 'Methode 3: welche Ansicht steht beim «?»',
    gen: erst({ k: 1, id: 'SL' as Exclude<AnsichtId, 'V'>, o: reihen(2) }, () => ({ k: pick(bis(KOERPER.length)), id: pick(SEITEN), o: reihen(2) })),
    draw: (p) => anordnungBild(KOERPER[p.k], 3, { frage: p.id }),
    text: () => 'Diese Zeichnung ist nach <b>Projektionsmethode 3</b> angeordnet. V ist die Vorderansicht.',
    asks: (p) => [
      fragezeichenFrage(3, p.id, p.o[0]),
      wahl('Wo wird Methode 3 vor allem angewendet?', p.o[1], 'In englischsprachigen Ländern, z. B. USA', [
        ['In Deutschland und fast ganz Europa', 'Dort gilt Methode 1. Methode 3 ist in Europa wenig gebräuchlich.'],
        ['Nur bei Normteilen und Kaufteilen', 'Die Methode hängt nicht vom Teil ab, sondern von der Zeichnung.'],
        ['Nur bei Guss- und Schmiedeteilen', 'Die Methode hängt nicht vom Werkstoff oder Verfahren ab.'],
      ]),
    ],
    tipps: () => ['Methode 3: Was du von links siehst, zeichnest du links von V.', 'Was du von oben siehst, steht über V.'],
    loesung: (p) => [
      lageSatz(3, p.id),
      'Merke Methode 3: Die Ansicht steht auf der Seite, von der du schaust (bisher A).',
      `Methode 3 gilt vor allem in englischsprachigen Ländern, z. B. USA. In Europa ist Methode 1 üblich.`,
    ],
  }),

  task({
    id: 'av4', karte: 'projektion', stufe: 2, familie: 'bild', src: 'nach TB S. 70–71 und NA S. 46',
    title: 'Sinnbild der Projektionsmethode',
    gen: erst({ r: [1, 3] as [1 | 3, 1 | 3], o: reihen(2) }, () => ({ r: pick([[1, 3], [3, 1]] as [1 | 3, 1 | 3][]), o: reihen(2) })),
    draw: (p) => sinnbilder(p.r),
    text: () => 'Das Sinnbild zeigt einen Kegelstumpf von der Seite und daneben von seinem schmalen Ende her (zwei Kreise).',
    asks: (p) => [
      wahl('a) Welche Methode zeigt Sinnbild A?', p.o[0], `Projektionsmethode ${p.r[0]}`, [
        [`Projektionsmethode ${p.r[1]}`, `Das zeigt Sinnbild B.`],
        ['Projektionsmethode 2', 'Eine Methode 2 ist nicht vorgesehen. Es gibt nur Methode 1 und 3.'],
      ]),
      wahl('b) Wo steht das Sinnbild?', p.o[1], 'Im Schriftfeld oder in dessen Nähe', [
        ['Direkt über der Vorderansicht', 'Über der Ansicht steht nur ein Kennbuchstabe, z. B. bei der Pfeilmethode.'],
        ['In der Stückliste beim Werkstoff', 'Die Methode gilt für die ganze Zeichnung, nicht für eine Position.'],
        ['Neben jeder einzelnen Ansicht', 'Das Sinnbild steht nur einmal und gilt für alle Ansichten.'],
      ]),
    ],
    tipps: () => ['Die Kreise sind die Ansicht vom schmalen Ende her.', 'Methode 1: Diese Ansicht steht auf der Seite gegenüber, also beim breiten Ende.'],
    loesung: (p) => [
      `a) Sinnbild A ist Methode ${p.r[0]}. ${p.r[0] === 1 ? 'Das schmale Ende zeigt von den Kreisen weg.' : 'Das schmale Ende zeigt zu den Kreisen hin.'}`,
      'Methode 1: Die Ansicht vom schmalen Ende steht gegenüber, beim breiten Ende. Methode 3: Sie steht beim schmalen Ende.',
      'b) Das Sinnbild steht im Schriftfeld oder in dessen Nähe (NA). Eine Methode 2 gibt es nicht.',
    ],
  }),

  task({
    id: 'av5', karte: 'projektion', stufe: 1, familie: 'rechnen', src: 'nach TB S. 71 (Sinnbild: H = 2 · h, d = 0,1 · h)',
    title: 'Sinnbild in der richtigen Grösse',
    gen: erst({ h: 3.5 }, () => ({ h: pick([2.5, 3.5, 5, 7]) })),
    draw: () => sinnbilder([1, 3], { masse: true }),
    text: (p) => `Die Schrift auf der Zeichnung ist h = ${fmt(p.h)} mm hoch. Wie gross wird das Sinnbild gezeichnet?`,
    asks: (p) => [
      { k: 'a) Höhe H', unit: 'mm', v: SINNBILD.H * p.h, d: 1 },
      { k: 'b) Linienbreite d', unit: 'mm', v: +(SINNBILD.d * p.h).toFixed(3), d: 2 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.h, msg: 'H ist doppelt so gross wie die Schrifthöhe: H = 2 · h.' },
      { ask: 1, v: +(SINNBILD.d * SINNBILD.H * p.h).toFixed(3), msg: 'Die Linienbreite rechnet mit der Schrifthöhe h, nicht mit H.' },
    ],
    tipps: () => ['H = 2 · h', 'Die Linienbreite ist ein Zehntel der Schrifthöhe.'],
    loesung: (p) => [
      'H = 2 · h',
      `a) H = 2 · ${fmt(p.h)} mm = ${fmt(2 * p.h, 1)} mm`,
      `b) d = 0,1 · h = 0,1 · ${fmt(p.h)} mm = ${fmt(0.1 * p.h, 2)} mm. Das ist die Linienbreite der Normschrift Form B.`,
    ],
  }),

  task({
    id: 'av6', karte: 'projektion', stufe: 2, familie: 'umgekehrt', src: 'nach TB S. 71',
    title: 'Vom Sinnbild zur Schrifthöhe',
    gen: () => ({ H: pick([5, 7, 10, 14]) }),
    draw: () => sinnbilder([1, 3], { masse: true }),
    text: (p) => `Auf einer Zeichnung ist das Sinnbild H = ${p.H} mm hoch. Mit welcher Schrifthöhe h ist die Zeichnung beschriftet? Wie breit sind die Linien des Sinnbilds?`,
    asks: (p) => [
      { k: 'a) Schrifthöhe h', unit: 'mm', v: p.H / 2, d: 2 },
      { k: 'b) Linienbreite d', unit: 'mm', v: +(p.H / 20).toFixed(3), d: 2 },
    ],
    fehler: (p) => [
      { ask: 0, v: 2 * p.H, msg: 'Umgekehrt: H ist doppelt so gross wie h. Also h = H : 2.' },
      { ask: 1, v: +(p.H / 10).toFixed(3), msg: 'd = 0,1 · h, nicht 0,1 · H.' },
    ],
    tipps: () => ['H = 2 · h nach h umstellen.', 'Dann d = 0,1 · h.'],
    loesung: (p) => [
      'h = H : 2',
      `a) h = ${p.H} mm : 2 = ${fmt(p.H / 2, 2)} mm`,
      `b) d = 0,1 · ${fmt(p.H / 2, 2)} mm = ${fmt(p.H / 20, 2)} mm`,
    ],
  }),

  task({
    id: 'av7', karte: 'projektion', stufe: 2, familie: 'waswaere', src: 'nach TB S. 71 und NA S. 46',
    title: 'Eine Zeichnung aus den USA',
    gen: erst({ k: 0, o: reihen(2) }, () => ({ k: pick(bis(KOERPER.length)), o: reihen(2) })),
    draw: (p) => anordnungBild(KOERPER[p.k], 3, { ids: ['V', 'D', 'SR'], frage: 'SR', titel: 'Zeichnung nach Projektionsmethode 3' }),
    text: () => 'Eine Zeichnung aus den USA hat das Sinnbild für Methode 3. Rechts neben der Vorderansicht V steht eine Seitenansicht («?»).',
    asks: (p) => [
      wahl('a) Welche Ansicht steht rechts von V?', p.o[0], N('SR'), [
        [N('SL'), 'Die stünde bei Methode 1 rechts. Bei Methode 3 steht sie links.'],
        [N('R'), 'Die Rückansicht ist eine Ansicht von hinten. Rechts steht bei Methode 3 die Ansicht von rechts.'],
        [N('U'), 'Die Untersicht steht bei Methode 3 unter V.'],
      ]),
      wahl('b) Wo läge bei dieser Zeichnung die Untersicht?', p.o[1], LAGE_TEXT.unten, [
        [LAGE_TEXT.oben, 'Das gilt für Methode 1.'],
        [LAGE_TEXT.links, 'Links liegt bei Methode 3 die Seitenansicht von links.'],
        [LAGE_TEXT.rechts, 'Rechts liegt schon die Seitenansicht von rechts.'],
      ]),
    ],
    tipps: () => ['Methode 3: Die Ansicht steht auf der Seite, von der du schaust.', 'Die Draufsicht steht hier über V.'],
    loesung: () => [
      'a) Methode 3: Was du von rechts siehst, steht rechts. Also Seitenansicht von rechts.',
      'b) Was du von unten siehst, steht unten: Untersicht unterhalb von V.',
      'Bei Methode 1 wäre es genau umgekehrt. Darum zuerst immer das Sinnbild suchen.',
    ],
  }),
];

// ================================================================= Ansichten lesen
type K = (typeof KOERPER)[number];
interface Kand { a: Ansicht; why: string }
/** Richtige Ansicht g und falsche Kandidaten (ohne doppelte Bilder). */
/** Punkt (x, y) liegt im Innern der Strecke l. */
const imInnern = (l: Ansicht['linien'][number], x: number, y: number) =>
  Math.abs((l.u2 - l.u1) * (y - l.v1) - (l.v2 - l.v1) * (x - l.u1)) < 1e-9 &&
  Math.min(l.u1, l.u2) <= x && x <= Math.max(l.u1, l.u2) && Math.min(l.v1, l.v2) <= y && y <= Math.max(l.v1, l.v2) &&
  !((l.u1 === x && l.v1 === y) || (l.u2 === x && l.v2 === y));
/**
 * Linien, die man für «Eine Linie fehlt» weglassen darf: Danach hat keine andere Linie ein loses Ende
 * (sonst sieht man die Lücke im Umriss sofort, ohne die Ansichten zu vergleichen).
 */
export function fehlKandidaten(a: Ansicht): number[] {
  const L = a.linien;
  const grad = (x: number, y: number, ohne: number) => L.reduce((g, l, i) =>
    i === ohne ? g : g + ((l.u1 === x && l.v1 === y) || (l.u2 === x && l.v2 === y) ? 1 : imInnern(l, x, y) ? 2 : 0), 0);
  return L.map((_, i) => i).filter((i) => [[L[i].u1, L[i].v1], [L[i].u2, L[i].v2]].every(([x, y]) => grad(x, y, i) !== 1));
}

export function ansichtKandidaten(k: K, g: AnsichtId): Kand[] {
  const richtig = ansicht(k, g);
  const out: Kand[] = [{ a: richtig, why: '' }];
  const seen = new Set([kennung(richtig)]);
  const add = (a: Ansicht, why: string) => { const key = kennung(a); if (!seen.has(key)) { seen.add(key); out.push({ a, why }); } };
  add(gespiegelt(richtig), 'Gespiegelt: Links und rechts sind vertauscht.');
  for (const v of k.varianten) add(ansicht(v, g), 'Diese Ansicht gehört zu einem anderen Körper. Vergleiche Kante für Kante.');
  for (const o of (['V', 'D', 'SL'] as AnsichtId[]).filter((x) => x !== g)) add(ansicht(k, o), `Das ist die ${N(o)} dieses Körpers.`);
  return out;
}

/** Seitenansicht von links ergänzen: richtige und falsche Seitenansichten. Varianten nur, wenn sich V oder D vom Körper unterscheidet. */
export function slKandidaten(k: K): Kand[] {
  const richtig = ansicht(k, 'SL');
  const out: Kand[] = [{ a: richtig, why: '' }];
  const seen = new Set([kennung(richtig)]);
  const add = (a: Ansicht, why: string) => { const key = kennung(a); if (!seen.has(key)) { seen.add(key); out.push({ a, why }); } };
  add(ansicht(k, 'SR'), 'Das ist die Seitenansicht von rechts. Bei Methode 1 steht sie links von V.');
  add(gespiegelt(richtig), 'Gespiegelt: Vorn und hinten sind vertauscht. Vorn liegt in der Seitenansicht von links rechts.');
  const kv = kennung(ansicht(k, 'V')), kd = kennung(ansicht(k, 'D'));
  for (const v of k.varianten) {
    if (kennung(ansicht(v, 'V')) === kv && kennung(ansicht(v, 'D')) === kd) continue;
    add(ansicht(v, 'SL'), 'Passt nicht zu V und D: Übertrage Höhen aus V und Tiefen aus D.');
  }
  return out;
}

/** n falsche Kandidaten zufällig wählen und alle mischen. Gibt Indizes in die Kandidatenliste zurück (0 = richtig). */
function auswahl(anzahl: number, n = 4): number[] {
  const falsch = mische(anzahl - 1).slice(0, n - 1).map((i) => i + 1);
  const r = [0, ...falsch];
  return mische(r.length).map((i) => r[i]);
}

const LESEN: Task[] = [
  task({
    id: 'av8', karte: 'lesen', stufe: 1, familie: 'bild', src: 'nach TB S. 70–71',
    title: 'Die richtige Ansicht finden',
    gen: erst({ k: 0, g: 'V' as AnsichtId, w: [2, 0, 1, 3] }, () => {
      const k = pick(bis(KOERPER.length)), g = pick(['V', 'D', 'SL'] as AnsichtId[]);
      return { k, g, w: auswahl(ansichtKandidaten(KOERPER[k], g).length) };
    }),
    draw: (p) => { const c = ansichtKandidaten(KOERPER[p.k], p.g); return waehleAnsicht(KOERPER[p.k], p.g, p.w.map((i) => c[i].a)); },
    text: (p) => `Der Pfeil ${p.g} zeigt die Blickrichtung. Welches Bild A bis D ist die <b>${N(p.g)}</b> des Körpers?`,
    asks: (p) => { const c = ansichtKandidaten(KOERPER[p.k], p.g); return [bildWahl(N(p.g), 4, p.w.indexOf(0), p.w.map((i) => c[i].why))]; },
    tipps: (p) => [`Schau in Richtung des Pfeils ${p.g}. Was ist vorn, was ist hinten?`, 'Kanten, die du nicht siehst, sind Strichlinien.', 'Prüfe Breite und Höhe der Ansicht am Körper.'],
    loesung: (p) => [
      `Richtig ist ${ABC[p.w.indexOf(0)]}.`,
      p.g === 'V' ? 'Die Vorderansicht zeigt Breite und Höhe.' : p.g === 'D' ? 'Die Draufsicht zeigt Breite und Tiefe. Oben in der Draufsicht ist hinten am Körper.' : 'Die Seitenansicht von links zeigt Tiefe und Höhe. Vorn am Körper ist rechts in der Ansicht.',
      'Bohrungen in Blickrichtung sind Kreise. Verdeckte Bohrungen sind zwei Strichlinien mit Mittellinie.',
    ],
  }),

  task({
    id: 'av9', karte: 'lesen', stufe: 2, familie: 'bild', src: 'nach TB S. 70–71',
    title: 'Seitenansicht ergänzen',
    gen: erst({ k: 0, w: [1, 0, 2, 3] }, () => {
      const k = pick(bis(KOERPER.length));
      return { k, w: auswahl(slKandidaten(KOERPER[k]).length) };
    }),
    draw: (p) => { const c = slKandidaten(KOERPER[p.k]); return ergaenzen(KOERPER[p.k], p.w.map((i) => c[i].a)); },
    text: () => 'Vorderansicht V und Draufsicht D sind nach Methode 1 gezeichnet. Welches Bild A bis D gehört an die Stelle «?» (Seitenansicht von links)?',
    asks: (p) => { const c = slKandidaten(KOERPER[p.k]); return [bildWahl('Seitenansicht von links', 4, p.w.indexOf(0), p.w.map((i) => c[i].why))]; },
    tipps: () => ['Die Höhen kommen aus V: Die Ansichten fluchten waagrecht.', 'Die Tiefen kommen aus D. In der Seitenansicht von links ist vorn rechts.', 'Was hinter einer Fläche liegt, ist eine Strichlinie.'],
    loesung: (p) => [
      `Richtig ist ${ABC[p.w.indexOf(0)]}.`,
      'Höhen aus V übertragen: Jede waagrechte Kante in V liegt in SL auf gleicher Höhe.',
      'Tiefen aus D übertragen: In D ist vorn unten, in SL ist vorn rechts.',
      'Kanten, die von links verdeckt sind, werden schmale Strichlinien.',
    ],
  }),

  task({
    id: 'av10', karte: 'lesen', stufe: 2, familie: 'fehler', src: 'nach TB S. 70–71',
    title: 'Eine Linie fehlt',
    gen: erst({ k: 0, id: 'D' as AnsichtId, idx: 3, o: reihen(2) }, () => {
      const paare = bis(KOERPER.length).flatMap((k) => (['V', 'D', 'SL'] as AnsichtId[]).map((id) => ({ k, id, c: fehlKandidaten(ansicht(KOERPER[k], id)) })))
        .filter((x) => x.c.length > 0);
      const { k, id, c } = pick(paare);
      return { k, id, idx: pick(c), o: reihen(2) };
    }),
    draw: (p) => dreiAnsichten(KOERPER[p.k], { ohne: { id: p.id, idx: p.idx } }),
    loesungsbild: (p) => dreiAnsichten(KOERPER[p.k], { hervor: { id: p.id, idx: p.idx } }),
    text: () => 'In einer der drei Ansichten fehlt genau eine Linie. Vergleiche die Ansichten miteinander.',
    asks: (p) => {
      const art = ansicht(KOERPER[p.k], p.id).linien[p.idx].art;
      return [
        wahl('a) Wo fehlt die Linie?', p.o[0], N(p.id), (['V', 'D', 'SL'] as AnsichtId[]).filter((x) => x !== p.id)
          .map((x) => [N(x), `In der ${N(x)} passt jede Kante zu den anderen Ansichten.`] as [string, string])),
        wahl('b) Was für eine Linie fehlt?', p.o[1], art === 'sicht' ? 'Sichtbare Kante, breite Volllinie' : 'Verdeckte Kante, schmale Strichlinie', [
          [art === 'sicht' ? 'Verdeckte Kante, schmale Strichlinie' : 'Sichtbare Kante, breite Volllinie', 'Prüfe, ob die Kante in Blickrichtung vorn liegt oder hinter Material.'],
          ['Mittellinie, schmale Strichpunktlinie', 'Die Mittellinien sind alle da. Es fehlt eine Kante.'],
        ]),
      ];
    },
    tipps: () => ['Jede Kante muss in den anderen Ansichten eine Entsprechung haben.', 'Breite: V und D. Höhe: V und SL. Tiefe: D und SL.'],
    loesung: (p) => {
      const l = ansicht(KOERPER[p.k], p.id).linien[p.idx];
      return [
        `a) Die Linie fehlt in der ${N(p.id)}.`,
        `b) Es ist eine ${l.art === 'sicht' ? 'sichtbare Kante (breite Volllinie)' : 'verdeckte Kante (schmale Strichlinie)'}.`,
        'Im Lösungsbild ist sie blau eingezeichnet.',
      ];
    },
  }),

  task({
    id: 'av11', karte: 'lesen', stufe: 1, familie: 'rechnen', src: 'nach TB S. 71 (Lage der Ansichten)',
    title: 'Masse übertragen',
    gen: erst({ b: 70, h: 40, t: 30 }, () => {
      // b, h und t alle verschieden (sonst wäre ein Fehlwert gleich der richtigen Antwort)
      const b = rng(55, 90, 5), h = rng(20, 50, 5);
      let t = rng(20, 50, 5);
      while (t === h) t = rng(20, 50, 5);
      return { b, h, t };
    }),
    draw: (p) => quaderMasse(p.b, p.h, p.t),
    text: () => 'Ein Quader ist nach Methode 1 in drei Ansichten gezeichnet. Welche Masse hat die Seitenansicht von links?',
    asks: (p) => [
      { k: 'a) Breite der Seitenansicht', unit: 'mm', v: p.t },
      { k: 'b) Höhe der Seitenansicht', unit: 'mm', v: p.h },
    ],
    fehler: (p) => [
      { ask: 0, v: p.b, msg: 'Das ist die Breite von V. Die Seitenansicht zeigt die Tiefe des Teils, die steht in der Draufsicht.' },
      { ask: 1, v: p.t, msg: 'Die Höhe der Seitenansicht ist die Höhe von V. Die Ansichten fluchten waagrecht.' },
    ],
    tipps: () => ['Die Seitenansicht zeigt Tiefe und Höhe.', 'Die Tiefe liest du in der Draufsicht ab, die Höhe in der Vorderansicht.'],
    loesung: (p) => [
      'b_SL = t',
      'h_SL = h',
      `a) Breite der Seitenansicht = Tiefe aus D = ${p.t} mm`,
      `b) Höhe der Seitenansicht = Höhe aus V = ${p.h} mm`,
    ],
  }),

  task({
    id: 'av12', karte: 'lesen', stufe: 2, familie: 'bild', src: 'nach TB S. 70–71',
    title: 'Welcher Körper passt?',
    gen: erst({ k: 3, ord: [1, 2, 0, 3] }, () => ({ k: pick(bis(KOERPER.length)), ord: mische(4) })),
    draw: (p) => { const k = KOERPER[p.k], c = [k, ...k.varianten]; return welcherKoerper(k, p.ord.map((i) => c[i])); },
    text: () => 'Oben sind drei Ansichten nach Methode 1 gezeichnet. Welcher Körper A bis D passt dazu?',
    asks: (p) => [bildWahl('Körper', 4, p.ord.indexOf(0), p.ord.map(() => 'Mindestens eine Ansicht passt nicht. Suche die Kante, die anders liegt.'))],
    tipps: () => ['Schau zuerst die Vorderansicht an: Welche Form hat das Teil von vorn?', 'Prüfe dann mit der Draufsicht, wo die Absätze und Bohrungen in der Tiefe liegen.'],
    loesung: (p) => [
      `Richtig ist ${ABC[p.ord.indexOf(0)]}.`,
      'Jeder falsche Körper hat mindestens eine Ansicht, die anders aussieht.',
      'Vorgehen: Ansicht für Ansicht prüfen und Kanten über die Fluchtlinien verfolgen.',
    ],
  }),

  task({
    id: 'av13', karte: 'lesen', stufe: 2, familie: 'bild', src: 'nach TB S. 70 (Axonometrische Darstellungen)',
    title: 'Axonometrische Projektionen erkennen',
    gen: erst({ ord: [0, 1, 2, 3], z: 0, o: reihen(1) }, () => ({ ord: mische(4), z: pick([0, 1, 2, 3]), o: reihen(1) })),
    draw: (p) => axoTafel(p.ord.map((i) => (Object.keys(AXO) as AxoId[])[i])),
    text: (p) => `Derselbe Würfel mit einer Bohrung vorn ist viermal räumlich gezeichnet. Welcher Würfel ist in <b>${AXO[(Object.keys(AXO) as AxoId[])[p.z]].name}</b> gezeichnet?`,
    asks: (p) => {
      const ids = Object.keys(AXO) as AxoId[];
      return [
        bildWahl(AXO[ids[p.z]].name, 4, p.ord.indexOf(p.z), p.ord.map((i) => `Das ist die ${AXO[ids[i]].name}.`)),
        wahl('b) Isometrische Projektion: Winkel der Breiten- und Tiefenkanten zur Waagrechten', p.o[0], '30° und 30°', [
          ['45° und 45°', 'Kavalier- und Kabinett-Projektion haben eine Achse unter 45°, die Vorderfläche bleibt unverzerrt.'],
          ['7° und 42°', 'Das ist die dimetrische Projektion.'],
          ['0° und 45°', 'Das ist die Kavalier- oder Kabinett-Projektion.'],
        ]),
      ];
    },
    tipps: () => ['Isometrisch: beide Achsen gleich steil, alle Kanten gleich lang.', 'Kavalier und Kabinett: Vorderfläche ist ein Quadrat. Kabinett: Tiefe halb so lang.', 'Dimetrisch: eine Achse fast waagrecht, die Tiefe halb so lang und steil.'],
    loesung: () => [
      'Isometrisch: Breite und Tiefe unter 30°, alle Kanten in wahrer Länge.',
      'Dimetrisch: Breite unter 7°, Tiefe unter 42° und halb so lang.',
      'Kavalier: Vorderfläche unverzerrt, Tiefe unter 45° in voller Länge. Kabinett: gleich, aber Tiefe halb so lang.',
    ],
  }),
];

// ================================================================= Ansichten wählen und kennzeichnen
const KENN_K = [0, 4]; // Winkel und Lagerbock: Vorderansicht klar am aussagefähigsten
const BUCHST = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'M'];

const KENNZEICHNEN: Task[] = [
  task({
    id: 'av14', karte: 'kennzeichnen', stufe: 2, familie: 'begruenden', src: 'nach TB S. 70 und NA S. 46',
    title: 'Die beste Vorderansicht',
    gen: erst({ k: 4, nr: [2, 1, 3], o: reihen(2) }, () => ({ k: pick(KENN_K), nr: mische(3).map((i) => i + 1), o: reihen(2) })),
    draw: (p) => blickWahl(KOERPER[p.k], p.nr.map(String) as [string, string, string]),
    text: () => 'Du sollst das Teil zeichnen. Aus welcher Richtung zeichnest du die Vorderansicht?',
    asks: (p) => [
      nrWahl('a) Pfeil', 3, p.nr[0] - 1, bis(3).map((i) => (i + 1 === p.nr[1] ? 'Von links ist die Bohrung verdeckt. Die typische Form fehlt.' : 'Von oben siehst du die typische Form des Teils nicht.'))),
      wahl('b) Warum?', p.o[1], 'Sie zeigt die meisten Informationen', [
        ['Sie zeigt die grösste Fläche des Teils', 'Nicht die Grösse zählt, sondern wie viel man über die Form erfährt.'],
        ['Sie hat die meisten verdeckten Kanten', 'Verdeckte Kanten soll man möglichst vermeiden.'],
        ['Sie zeigt das Teil immer von oben', 'Die Vorderansicht ist nicht an eine Richtung gebunden, sondern an die Aussage.'],
      ]),
    ],
    tipps: () => ['Welche Richtung zeigt die typische Form des Teils?', 'Wo siehst du die Bohrung als Kreis oder ohne Strichlinien?'],
    loesung: (p) => [
      `a) Pfeil ${p.nr[0]}: von vorn. Hier sieht man die Form des Teils am besten.`,
      'b) Als Vorderansicht wählt man die Ansicht mit den meisten Informationen (aussagefähigste Ansicht).',
      'Dazu: Gebrauchs-, Fertigungs- oder Einbaulage beachten. Weitere Ansichten nur so viele wie nötig.',
    ],
  }),

  task({
    id: 'av15', karte: 'kennzeichnen', stufe: 2, familie: 'bild', src: 'nach NA S. 45 (Pfeilmethode) und TB S. 71',
    title: 'Pfeilmethode',
    gen: erst({ k: 0, von: 'SL' as 'SL' | 'SR' | 'D', b: 'A', o: reihen(3) },
      () => ({ k: pick(bis(KOERPER.length)), von: pick(['SL', 'SR', 'D'] as const), b: pick(BUCHST), o: reihen(3) })),
    draw: (p) => pfeilmethode(KOERPER[p.k], p.von, p.b),
    text: (p) => `Die Ansicht ${p.b} ist mit der Pfeilmethode gekennzeichnet. Sie ist frei auf dem Blatt angeordnet.`,
    asks: (p) => [
      wahl(`a) Wo steht der Buchstabe ${p.b} bei der Ansicht?`, p.o[0], 'Unmittelbar oberhalb der Ansicht', [
        ['Unmittelbar unterhalb der Ansicht', 'Der Buchstabe steht immer oberhalb.'],
        ['Rechts neben der Ansicht', 'Rechts darf der Buchstabe nur beim Bezugspfeil stehen.'],
        ['Im Schriftfeld der Zeichnung', 'Im Schriftfeld steht das Sinnbild, nicht der Kennbuchstabe.'],
      ]),
      wahl('b) Wie steht der Buchstabe beim Bezugspfeil?', p.o[1], 'Senkrecht, oberhalb oder rechts vom Pfeil', [
        ['Parallel zum Pfeil, unterhalb vom Pfeil', 'Der Buchstabe steht immer senkrecht in Leserichtung.'],
        ['Senkrecht, unterhalb oder links vom Pfeil', 'Erlaubt sind oberhalb oder rechts von der Pfeillinie.'],
        ['Schräg, genau an der Pfeilspitze', 'Der Buchstabe steht senkrecht neben der Pfeillinie.'],
      ]),
      wahl('c) Wo darf die gekennzeichnete Ansicht liegen?', p.o[2], 'Beliebig zur Hauptansicht', [
        ['Nur rechts von der Hauptansicht', 'Gekennzeichnete Ansichten dürfen beliebig liegen.'],
        ['Nur so wie bei Methode 1', 'Gerade das ist der Vorteil der Pfeilmethode: Die Lage ist frei.'],
        ['Nur unter der Hauptansicht', 'Gekennzeichnete Ansichten dürfen beliebig liegen.'],
      ]),
    ],
    tipps: () => ['Jede Ansicht ausser der Vorderansicht bekommt einen Grossbuchstaben.', 'Pfeil zeigt die Blickrichtung, der gleiche Buchstabe steht über der Ansicht.'],
    loesung: () => [
      'a) Der Buchstabe steht unmittelbar oberhalb der gekennzeichneten Ansicht.',
      'b) Beim Bezugspfeil steht er senkrecht (in Leserichtung), oberhalb oder rechts von der Pfeillinie. Pfeilwinkel 30°.',
      'c) Gekennzeichnete Ansichten dürfen beliebig zur Hauptansicht liegen.',
    ],
  }),

  task({
    id: 'av16', karte: 'kennzeichnen', stufe: 2, familie: 'rechnen', src: 'nach NA S. 45 (Kennzeichnung mindestens Faktor √2 grösser) und TB S. 64 (Schrifthöhen)',
    title: 'Kennbuchstaben gross genug',
    // Nur Schrifthöhen, bei denen die nächste Stufe der Reihe auch rechnerisch ≥ √2 · h ist (3,5 → 5, 7 → 10).
    gen: erst({ h: 3.5 }, () => ({ h: pick([3.5, 7]) })),
    draw: (p) => pfeilmethode(KOERPER[4], 'SL', 'A'),
    text: (p) => `Die normale Schrift auf der Zeichnung ist h = ${fmt(p.h)} mm hoch. Wie hoch müssen die Kennbuchstaben mindestens sein?`,
    asks: (p) => [
      { k: 'a) rechnerisch mindestens', unit: 'mm', v: +(KENN_FAKTOR * p.h).toFixed(4), d: 2, tol: 0.003 },
      { k: 'b) nächste Schrifthöhe der Reihe', unit: 'mm', v: naechsteStufe(p.h) },
      { k: 'c) Länge der Bezugspfeile', unit: 'mm', v: naechsteStufe(p.h) },
    ],
    fehler: (p) => [
      { ask: 0, v: 2 * p.h, msg: 'Der Faktor ist √2 ≈ 1,41, nicht 2.' },
      { ask: 1, v: p.h, msg: 'Die Kennbuchstaben müssen grösser sein als die normale Schrift.' },
    ],
    tipps: () => ['Faktor √2 ≈ 1,41', 'Schrifthöhen: 2,5 · 3,5 · 5 · 7 · 10 · 14 mm', 'Die Pfeillänge entspricht der Höhe der Kennbuchstaben.'],
    loesung: (p) => [
      'h_K = √2 · h',
      `a) h_K = √2 · ${fmt(p.h)} mm = ${fmt(KENN_FAKTOR * p.h, 2)} mm`,
      `b) Nächste Schrifthöhe der Reihe: ${fmt(naechsteStufe(p.h))} mm. Die Reihe ist im Verhältnis ≈ √2 gestuft.`,
      `c) Länge der Bezugspfeile = Höhe der Kennbuchstaben = ${fmt(naechsteStufe(p.h))} mm (Pfeilwinkel 30°).`,
    ],
  }),

  task({
    id: 'av17', karte: 'kennzeichnen', stufe: 1, familie: 'begruenden', src: 'nach TB S. 70 und NA S. 46',
    title: 'Wie viele Ansichten braucht es?',
    gen: erst({ k: 0, o: reihen(2) }, () => ({ k: pick([0, 3]), o: reihen(2) })),
    draw: (p) => dreiAnsichten(KOERPER[p.k]),
    text: () => 'Das Teil ist in drei Ansichten gezeichnet. Eine Ansicht zeigt nichts Neues.',
    asks: (p) => [
      wahl('a) Welche Regel gilt für die Auswahl der Ansichten?', p.o[0], 'Nur so viele Ansichten wie nötig', [
        ['Immer alle drei Hauptansichten', 'Man beschränkt sich auf die notwendigen Ansichten.'],
        ['Immer alle sechs Ansichten', 'Unnötige Ansichten und Wiederholungen vermeidet man.'],
        ['Möglichst viele verdeckte Kanten', 'Verdeckte Umrisse und Kanten soll man möglichst vermeiden.'],
      ]),
      wahl('b) Welche Ansicht kann man hier weglassen?', p.o[1], N('SL'), [
        [N('V'), 'V ist die Hauptansicht. Sie zeigt die Form des Teils.'],
        [N('D'), 'Nur D zeigt, dass die Bohrung rund ist und wo sie in der Tiefe liegt.'],
      ]),
    ],
    tipps: () => ['Welche Ansicht zeigt eine Form, die man sonst nirgends sieht?', 'Die Seitenansicht zeigt hier fast nur Strichlinien.'],
    loesung: () => [
      'a) Nur so viele Ansichten wie nötig. Möglichst wenig verdeckte Kanten. Keine unnötigen Wiederholungen.',
      'b) Die Seitenansicht von links zeigt nichts, was V und D nicht schon zeigen.',
      'V zeigt die Form, D zeigt die runde Bohrung und ihre Lage in der Tiefe.',
    ],
  }),
];

// ================================================================= Besondere Darstellungen
interface Aussage { wahr: string; falsch: string; erkl: string; bild: () => SVGSVGElement }
const BESONDERE: Aussage[] = [
  { wahr: 'Angrenzende Teile: schmale Strich-Zweipunktlinie', falsch: 'Angrenzende Teile: schmale Strichlinie', erkl: 'Angrenzende Teile zeichnet man mit schmaler Strich-Zweipunktlinie.', bild: () => angrenzend(KOERPER[4]) },
  { wahr: 'Örtliche Ansicht: immer nach Methode 3', falsch: 'Örtliche Ansicht: Methode wie im Schriftfeld', erkl: 'Örtliche Ansichten zeichnet man immer nach Methode 3, egal welche Methode sonst gilt.', bild: () => oertlich() },
  { wahr: 'Einzelheit: mit schmaler Volllinie eingekreist', falsch: 'Einzelheit: mit breiter Volllinie eingekreist', erkl: 'Der Bereich einer Einzelheit wird mit schmaler Volllinie eingekreist oder eingerahmt.', bild: () => einzelheit() },
  { wahr: 'Lichtkanten berühren die Umrisse nicht', falsch: 'Lichtkanten gehen bis an die Umrisse', erkl: 'Gedachte Kanten (Lichtkanten) sind schmale Volllinien, die die Umrisse nicht berühren.', bild: () => kantenBild(['1', '2']) },
  { wahr: 'Ebene Fläche an Wellen: Kreuz aus schmalen Linien', falsch: 'Ebene Fläche an Wellen: Kreuz aus breiten Linien', erkl: 'Ebene Flächen an Wellen kennzeichnet man mit gekreuzten schmalen Volllinien.', bild: () => kantenBild(['1', '2']) },
  { wahr: 'Unterbrochene Ansicht: Teile eng aneinander', falsch: 'Unterbrochene Ansicht: Lücke im Massstab', erkl: 'Bei unterbrochenen Ansichten zeichnet man die Teile eng aneinander.', bild: () => unterbrochen(800, 30) },
  { wahr: 'Wiederkehrende Bohrungen: Anzahl in der Bemassung', falsch: 'Wiederkehrende Bohrungen: Anzahl aus den Kreisen', erkl: 'Man zeichnet nur eine Bohrung. Anzahl und Form stehen in der Bemassung.', bild: () => wiederkehrend(10, 8) },
  { wahr: 'Halbe Ansicht: zwei kurze Striche an der Symmetrielinie', falsch: 'Halbe Ansicht: zwei breite Pfeile an der Symmetrielinie', erkl: 'Die Symmetrielinie bekommt an jedem Ende zwei kurze, schmale, parallele Striche.', bild: () => symmetrisch() },
];

const BESONDERE_A: Task[] = [
  task({
    id: 'av18', karte: 'besondere', stufe: 1, familie: 'bild', src: 'nach NA S. 47 (Symmetrische Ansichten)',
    title: 'Symmetrisches Teil halb gezeichnet',
    gen: () => ({ o: reihen(2) }),
    draw: () => symmetrisch(),
    text: () => 'Von diesem Teil ist nur die linke Hälfte gezeichnet. An beiden Enden der Mittellinie stehen zwei kurze Striche (1).',
    asks: (p) => [
      wahl('a) Was bedeuten die Striche bei 1?', p.o[0], 'Das Teil ist symmetrisch, eine Hälfte fehlt', [
        ['Das Teil ist hier unterbrochen gezeichnet', 'Unterbrechungen zeichnet man mit Freihand- oder Zickzacklinien.'],
        ['Hier liegt die Schnittebene des Teils', 'Die Schnittebene zeigt man mit Strichpunktlinie, Pfeilen und Buchstaben.'],
        ['Das Teil ist an dieser Stelle gebogen', 'Biegekanten zeichnet man mit schmaler Volllinie in der Abwicklung.'],
      ]),
      wahl('b) Welche Linie haben die Striche?', p.o[1], 'Schmale Volllinie', [
        ['Breite Volllinie', 'Breite Volllinien sind sichtbare Kanten und Umrisse.'],
        ['Schmale Strichlinie', 'Strichlinien sind verdeckte Kanten.'],
        ['Breite Strichpunktlinie', 'Breite Strichpunktlinien kennzeichnen Schnittebenen.'],
      ]),
    ],
    tipps: () => ['Die Mittellinie ist hier eine Symmetrielinie.', 'Die Striche stehen rechtwinklig zur Symmetrielinie.'],
    loesung: () => [
      'a) Ein symmetrisches Teil darf halb gezeichnet werden. Die Mittellinie wird dann zur Symmetrielinie.',
      'b) Kennzeichnung: an jedem Ende zwei kurze, schmale, parallele Linien, rechtwinklig zur Symmetrielinie.',
    ],
  }),

  task({
    id: 'av19', karte: 'besondere', stufe: 2, familie: 'bild', src: 'nach NA S. 47 (Örtliche Ansichten)',
    title: 'Örtliche Ansicht',
    gen: () => ({ o: reihen(3) }),
    draw: () => oertlich(),
    text: () => 'Rechts ist eine Nabe im Schnitt gezeichnet. Links (1) ist nur die Bohrung mit der Nut gezeichnet.',
    asks: (p) => [
      wahl('a) Wie heisst Darstellung 1?', p.o[0], 'Örtliche Ansicht', [
        ['Einzelheit', 'Eine Einzelheit ist eingekreist, vergrössert und mit Buchstabe und Massstab bezeichnet.'],
        ['Teilansicht', 'Eine Teilansicht ist mit Freihand- oder Zickzacklinie begrenzt.'],
        ['Seitenansicht', 'Eine Seitenansicht zeigt das ganze Teil, nicht nur die Bohrung.'],
      ]),
      wahl('b) Nach welcher Methode wird sie angeordnet?', p.o[1], 'Immer nach Methode 3', [
        ['Immer nach Methode 1', 'Örtliche Ansichten sind eine Ausnahme: immer Methode 3.'],
        ['Nach der Methode im Schriftfeld', 'Die Methode im Schriftfeld gilt hier nicht. Örtliche Ansicht: immer Methode 3.'],
        ['Frei, mit Pfeil und Buchstabe', 'Das ist die Pfeilmethode. Örtliche Ansichten brauchen keinen Pfeil.'],
      ]),
      wahl('c) Womit ist sie mit der Hauptansicht verbunden?', p.o[2], 'Schmale Strichpunktlinie', [
        ['Schmale Volllinie', 'Die Verbindung ist eine Mittellinie: schmale Strichpunktlinie.'],
        ['Breite Strichpunktlinie', 'Breite Strichpunktlinien kennzeichnen Schnittebenen.'],
        ['Schmale Strichlinie', 'Strichlinien sind verdeckte Kanten.'],
      ]),
    ],
    tipps: () => ['Die Bohrung ist von links gesehen und steht links.', 'Was du von links siehst, steht bei Methode 3 links.'],
    loesung: () => [
      'a) Eine örtliche Ansicht zeigt nur ein Element, hier die Bohrung mit Nut. Sie ersetzt eine ganze Seitenansicht.',
      'b) Örtliche Ansichten zeichnet man immer nach Methode 3, mit breiten Volllinien.',
      'c) Sie ist immer mit einer schmalen Strichpunktlinie mit der Hauptansicht verbunden.',
    ],
  }),

  task({
    id: 'av20', karte: 'besondere', stufe: 1, familie: 'bild', src: 'nach NA S. 48 (Elemente in grösserem Massstab)',
    title: 'Einzelheit Z',
    gen: () => ({ o: reihen(2) }),
    draw: () => einzelheit(5),
    text: () => 'Der Einstich an der Welle ist sehr klein. Darum ist er bei Z vergrössert gezeichnet.',
    asks: (p) => [
      wahl('a) Was bedeutet «(5 : 1)»?', p.o[0], 'Massstab der Einzelheit Z', [
        ['Massstab der ganzen Zeichnung', 'Der Massstab der Zeichnung steht im Schriftfeld. In Klammern steht der Massstab der Einzelheit.'],
        ['Nummer und Anzahl der Einzelheit', 'Die Einzelheit heisst Z. Die Zahlen in Klammern sind ein Massstab.'],
        ['Tiefe und Breite des Einstichs', 'Masse stehen als Masszahlen an Masslinien, nicht in Klammern beim Buchstaben.'],
      ]),
      wahl('b) Mit welcher Linie ist der Bereich Z eingekreist?', p.o[1], 'Schmale Volllinie', [
        ['Breite Volllinie', 'Breit sind sichtbare Kanten. Der Kreis ist keine Kante.'],
        ['Schmale Strichpunktlinie', 'Strichpunktlinien sind Mittellinien und Lochkreise.'],
        ['Schmale Strichlinie', 'Strichlinien sind verdeckte Kanten.'],
      ]),
    ],
    tipps: () => ['5 : 1 heisst: fünfmal grösser gezeichnet.', 'Hinweise und Rahmen zeichnet man schmal.'],
    loesung: () => [
      'a) Die Einzelheit ist im Massstab 5 : 1 gezeichnet. Kennbuchstabe und Massstab in Klammern: «Z (5 : 1)».',
      'b) Der Bereich wird mit einer schmalen Volllinie eingekreist oder eingerahmt und mit einem Grossbuchstaben gekennzeichnet.',
      'Die Masszahlen in der Einzelheit sind trotzdem die wirklichen Masse.',
    ],
  }),

  task({
    id: 'av21', karte: 'besondere', stufe: 1, familie: 'bild', src: 'nach NA S. 48 (Unterbrochene Ansichten)',
    title: 'Lange Welle unterbrochen gezeichnet',
    gen: erst({ L: 800, d: 30, o: reihen(2) }, () => ({ L: rng(600, 1400, 50), d: pick([25, 30, 35, 40]), o: reihen(2) })),
    draw: (p) => unterbrochen(p.L, p.d),
    text: () => 'Die Welle ist lang. Darum ist nur ihr Anfang und ihr Ende gezeichnet.',
    asks: (p) => [
      wahl('a) Mit welcher Linie sind die Bruchstellen gezeichnet?', p.o[0], 'Schmale Freihandlinie', [
        ['Breite Freihandlinie', 'Bruchstellen sind schmal, nicht breit.'],
        ['Schmale Strichlinie', 'Strichlinien sind verdeckte Kanten.'],
        ['Breite Volllinie', 'Breite Volllinien sind sichtbare Kanten. Die Bruchstelle ist keine Kante.'],
      ]),
      wahl(`b) Was gibt die Masszahl ${p.L} an?`, p.o[1], 'Die wirkliche Länge der Welle', [
        ['Die gezeichnete Länge auf dem Blatt', 'Die Masszahl ist immer das wirkliche Mass, auch bei einer Unterbrechung.'],
        ['Die Länge ohne den fehlenden Teil', 'Der weggelassene Teil zählt mit. Die Masslinie geht über die ganze Welle.'],
        ['Die Länge der beiden Wellenenden', 'Die Masslinie geht vom linken zum rechten Ende der ganzen Welle.'],
      ]),
    ],
    tipps: () => ['Bruchstellen: schmale Freihandlinie oder schmale Zickzacklinie.', 'Die Masszahl ist immer das wirkliche Mass.'],
    loesung: (p) => [
      'a) Die Bruchstellen sind schmale Freihandlinien (erlaubt sind auch schmale Zickzacklinien). Die Teile stehen eng aneinander.',
      `b) ${p.L} mm ist die wirkliche Länge der ganzen Welle, obwohl sie kürzer gezeichnet ist.`,
    ],
  }),

  task({
    id: 'av22', karte: 'besondere', stufe: 2, familie: 'bild', src: 'nach NA S. 48 (Wiederkehrende Geometrieelemente)',
    title: 'Viele gleiche Bohrungen',
    gen: erst({ n: 10, d: 8, o: reihen(2) }, () => ({ n: pick([6, 8, 10]), d: pick([6, 8, 10]), o: reihen(2) })),
    draw: (p) => wiederkehrend(p.n, p.d),
    text: (p) => `Die Platte hat ${p.n / 2} Bohrungen pro Reihe. Gezeichnet ist nur eine.`,
    asks: (p) => [
      wahl('a) Woher kennt die Werkstatt die Anzahl der Bohrungen?', p.o[0], 'Aus der Bemassung', [
        ['Aus den gezeichneten Kreisen', 'Gezeichnet ist nur eine Bohrung. Die Anzahl steht in der Bemassung.'],
        ['Aus der Stückliste', 'Die Stückliste nennt Teile, nicht Bohrungen eines Teils.'],
        ['Aus dem Schriftfeld', 'Im Schriftfeld stehen Titel, Sachnummer usw., nicht Formelemente.'],
      ]),
      wahl('b) Wie ist die Lage der anderen Bohrungen gezeigt?', p.o[1], 'Mit Mittellinien (Strichpunkt)', [
        ['Mit kleinen Kreisen (schmal voll)', 'Gezeichnet wird nur eine Bohrung, die anderen nur mit ihrer Lage.'],
        ['Mit Kreuzen (breite Volllinien)', 'Breite Kreuze gibt es nicht. Die Lage zeigen Mittellinien.'],
        ['Gar nicht, nur durch einen Text', 'Die Lage wird gezeichnet: Mittellinien als schmale Strichpunktlinien.'],
      ]),
    ],
    tipps: () => ['Wiederkehrende Elemente: nur eines zeichnen und die Lage der anderen.', '«n × ⌀d» bedeutet: Anzahl mal Durchmesser.'],
    loesung: (p) => [
      `a) Anzahl und Form stehen in der Bemassung: ${p.n} × ⌀${p.d}.`,
      'b) Die Lage symmetrisch angeordneter Elemente zeigen Mittellinien (schmale Strichpunktlinien).',
      'Bei unsymmetrisch angeordneten Elementen kennzeichnet man den Bereich mit schmalen Volllinien.',
    ],
  }),

  task({
    id: 'av23', karte: 'besondere', stufe: 2, familie: 'bild', src: 'nach NA S. 47 (Angrenzende Teile)',
    title: 'Angrenzendes Teil',
    gen: () => ({ o: reihen(2) }),
    draw: () => angrenzend(KOERPER[4]),
    text: () => 'Der Lagerbock (1) wird auf eine Grundplatte (2) geschraubt. Die Grundplatte ist als angrenzendes Teil gezeichnet.',
    asks: (p) => [
      wahl('a) Was gilt für das angrenzende Teil 2?', p.o[0], 'Es darf von Teil 1 verdeckt werden', [
        ['Es darf Teil 1 verdecken', 'Umgekehrt: Das angrenzende Teil darf die Hauptansicht nicht verdecken.'],
        ['Es wird immer ganz gezeichnet', 'Wo Teil 1 davor liegt, fehlt die Linie von Teil 2.'],
        ['Es wird mit Strichlinien gezeichnet', 'Angrenzende Teile: schmale Strich-Zweipunktlinie.'],
      ]),
      wahl('b) Im Schnitt wird ein angrenzendes Teil …', p.o[1], 'nicht schraffiert', [
        ['schraffiert wie das Hauptteil', 'Angrenzende Teile in Schnitten dürfen nicht schraffiert werden.'],
        ['schwarz ausgefüllt', 'Schwärzen ist für schmale Schnittflächen, nicht für angrenzende Teile.'],
        ['gekreuzt schraffiert', 'Angrenzende Teile in Schnitten dürfen nicht schraffiert werden.'],
      ]),
    ],
    tipps: () => ['Das angrenzende Teil zeigt nur, wo das Teil eingebaut ist.', 'Es soll das Hauptteil nicht stören.'],
    loesung: () => [
      'a) Angrenzende Teile: schmale Strich-Zweipunktlinie. Sie dürfen die Hauptansicht nicht verdecken, dürfen aber von ihr verdeckt werden.',
      'b) In Schnitten werden angrenzende Teile nicht schraffiert.',
    ],
  }),

  task({
    id: 'av24', karte: 'besondere', stufe: 2, familie: 'bild', src: 'nach NA S. 48 (Gedachte Durchdringungen, Ebene Flächen an Wellen)',
    title: 'Lichtkante und ebene Fläche',
    gen: () => ({ nr: mische(2).map((i) => i + 1), o: reihen(2) }),
    draw: (p) => kantenBild(p.nr.map(String) as [string, string]),
    text: (p) => `Links: Keilstück mit gerundetem Übergang (oben V, unten D). Rechts: Wellenende. Was zeigen die Linien bei ${p.nr[0]} und ${p.nr[1]}?`,
    asks: (p) => [
      wahl(`a) Linie ${p.nr[0]} ist …`, p.o[0], 'eine gedachte Kante (Lichtkante)', [
        ['eine verdeckte Kante der Schräge', 'Verdeckte Kanten sind Strichlinien. Hier ist eine schmale Volllinie.'],
        ['eine Biegekante einer Abwicklung', 'Biegekanten gibt es nur in Abwicklungen von Blechteilen.'],
        ['eine sichtbare Kante der Schräge', 'Sichtbare Kanten sind breit und gehen bis zum Umriss.'],
      ]),
      wahl(`b) Das Kreuz bei ${p.nr[1]} zeigt …`, p.o[1], 'eine ebene Fläche (Vierkant)', [
        ['eine Bohrung quer zur Welle', 'Eine Querbohrung wäre ein Kreis mit Mittellinien.'],
        ['eine gerändelte Fläche', 'Rändel zeichnet man mit breiten Volllinien als Muster.'],
        ['eine geschnittene Fläche', 'Schnittflächen sind schraffiert, nicht gekreuzt.'],
      ]),
    ],
    tipps: () => ['Am Übergang ist keine scharfe Kante, sondern eine Rundung.', 'Ein Vierkant hat ebene Flächen.'],
    loesung: (p) => [
      `a) ${p.nr[0]}: Gedachte Kante (Lichtkante) an der Rundung: schmale Volllinie, die die Umrisse nicht berührt.`,
      `b) ${p.nr[1]}: Ebene Flächen an Wellen kennzeichnet man mit gekreuzten schmalen Volllinien. So braucht es keine weitere Ansicht.`,
    ],
  }),

  task({
    id: 'av25', karte: 'besondere', stufe: 2, familie: 'fehler', src: 'nach NA S. 46–49',
    title: 'Besondere Darstellungen: Welche Aussage ist falsch?',
    gen: () => {
      const f = pick(bis(BESONDERE.length));
      const wahr = mische(BESONDERE.length).filter((i) => i !== f).slice(0, 3);
      return { f, wahr, b: pick([f, ...wahr]), o: reihen(1) };
    },
    draw: (p) => BESONDERE[p.b].bild(),
    text: () => 'Drei Aussagen stimmen, eine ist falsch. Welche ist falsch?',
    asks: (p) => [wahl('Falsche Aussage', p.o[0], BESONDERE[p.f].falsch, p.wahr.map((i) => [BESONDERE[i].wahr, `Stimmt. ${BESONDERE[i].erkl}`] as [string, string]))],
    tipps: () => ['Schmale Linien für alles, was keine Kante ist.', 'Denk an Methode 3, Bemassung und eng aneinander.'],
    loesung: (p) => [`Falsch ist: «${BESONDERE[p.f].falsch}».`, `Richtig: ${BESONDERE[p.f].erkl}`],
  }),
];

// ================================================================= Schnitte
const SCHNITT_N = ['Vollschnitt', 'Halbschnitt', 'Teilschnitt'];
const FEHLER_HALB: DFehler[] = ['verdeckt', 'umlaufFehlt', 'stirnFehlt', 'bohrungSchraffiert'];
const FEHLER_TEXT: Record<DFehler, { kurz: string; why: string }> = {
  verdeckt: { kurz: 'Verdeckte Kanten in der Ansichtshälfte', why: 'Im Halbschnitt zeichnet man keine verdeckten Kanten.' },
  umlaufFehlt: { kurz: 'Die Kante am Absatz der Bohrung fehlt', why: 'Umlaufkanten, die durch das Schneiden sichtbar werden, muss man zeichnen.' },
  stirnFehlt: { kurz: 'Die Stirnkante über der Bohrung fehlt', why: 'Hinter der Schnittebene sieht man den Rand der Bohrung. Die Stirnkante geht als breite Volllinie durch.' },
  bohrungSchraffiert: { kurz: 'Die Bohrung ist mitschraffiert', why: 'Schraffiert wird nur, wo Material geschnitten ist. Die Bohrung ist leer.' },
  richtung: { kurz: 'Oben und unten verschieden schraffiert', why: 'Schnittflächen desselben Teils schraffiert man gleich.' },
};
const FEHLER_VOLL: DFehler[] = ['umlaufFehlt', 'stirnFehlt', 'bohrungSchraffiert', 'richtung'];
const RIPPE: RippeArt[] = ['richtig', 'schraffiert', 'ohne'];

const SCHNITTE: Task[] = [
  task({
    id: 'av26', karte: 'schnitt', stufe: 1, familie: 'bild', src: 'nach TB S. 74 und NA S. 50–51',
    title: 'Schnittarten erkennen',
    gen: erst({ ord: [0, 1, 2], t: 0, o: reihen(3) }, () => ({ ord: mische(3), t: pick(bis(DREHTEILE.length)), o: reihen(3) })),
    draw: (p) => schnittArten(p.ord, p.t),
    text: () => 'Drei Teile, drei Schnittarten. Welches Bild zeigt welche Schnittart?',
    asks: (p) => bis(3).map((a) => nrWahl(`${'abc'[a]}) ${SCHNITT_N[a]}`, 3, p.ord.indexOf(a), p.ord.map((x) => `Bild ${p.ord.indexOf(x) + 1} ist ein ${SCHNITT_N[x]}.`))),
    tipps: () => ['Vollschnitt: das ganze Teil geschnitten.', 'Halbschnitt: halb Ansicht, halb Schnitt. Teilschnitt: begrenzt durch eine Freihandlinie.'],
    loesung: (p) => [
      `a) Vollschnitt: Bild ${p.ord.indexOf(0) + 1}. Das ganze Teil ist in der Schnittebene geschnitten. Über dem Schnitt steht A-A, der Schnittverlauf steht in der Seitenansicht daneben.`,
      `b) Halbschnitt: Bild ${p.ord.indexOf(1) + 1}. Eine Hälfte Ansicht, eine Hälfte Schnitt, getrennt durch die Mittellinie.`,
      `c) Teilschnitt: Bild ${p.ord.indexOf(2) + 1}. Nur ein Bereich ist geschnitten. Grenze: schmale Freihand- oder Zickzacklinie.`,
    ],
  }),

  task({
    id: 'av27', karte: 'schnitt', stufe: 2, familie: 'bild', src: 'nach TB S. 74–75 und NA S. 51',
    title: 'Den richtigen Halbschnitt finden',
    gen: erst({ t: 0, f: ['umlaufFehlt', null, 'verdeckt', 'stirnFehlt'] as (DFehler | null)[], o: reihen(1) }, () => {
      const f: (DFehler | null)[] = [null, ...mische(4).slice(0, 3).map((i) => FEHLER_HALB[i])];
      return { t: pick(bis(DREHTEILE.length)), f: mische(4).map((i) => f[i]), o: reihen(1) };
    }),
    draw: (p) => halbschnitte(DREHTEILE[p.t], p.f),
    text: (p) => `Die ${DREHTEILE[p.t].name} ist viermal im Halbschnitt gezeichnet. Nur ein Bild ist richtig.`,
    asks: (p) => [
      bildWahl('a) Richtiger Halbschnitt', 4, p.f.indexOf(null), p.f.map((f) => (f ? FEHLER_TEXT[f].why : undefined))),
      wahl('b) Wo liegt die Schnitthälfte bei waagrechter Mittellinie bevorzugt?', p.o[0], 'Unterhalb der Mittellinie', [
        ['Oberhalb der Mittellinie', 'Bevorzugt unten. Bei senkrechter Mittellinie rechts.'],
        ['Links von der Mitte', 'Links und rechts gilt für eine senkrechte Mittellinie, dort bevorzugt rechts.'],
        ['Immer auf beiden Seiten', 'Auf beiden Seiten geschnitten ist ein Vollschnitt.'],
      ]),
    ],
    tipps: () => ['Ansichtshälfte: keine Strichlinien.', 'Schnitthälfte: Kanten in der Bohrung zeichnen, die Bohrung bleibt weiss.'],
    loesung: (p) => [
      `a) Richtig ist ${ABC[p.f.indexOf(null)]}.`,
      ...p.f.map((f, i) => (f ? `${ABC[i]}: ${FEHLER_TEXT[f].kurz}. ${FEHLER_TEXT[f].why}` : '')).filter(Boolean),
      'b) Bei waagrechter Mittellinie liegt die Schnitthälfte bevorzugt unten, bei senkrechter rechts.',
    ],
  }),

  task({
    id: 'av28', karte: 'schnitt', stufe: 2, familie: 'fehler', src: 'nach TB S. 74–75 und NA S. 53',
    title: 'Fehler im Vollschnitt',
    gen: erst({ t: 1, f: 'umlaufFehlt' as DFehler, o: reihen(1) }, () => ({ t: pick(bis(DREHTEILE.length)), f: pick(FEHLER_VOLL), o: reihen(1) })),
    draw: (p) => vollschnitt(DREHTEILE[p.t], p.f),
    loesungsbild: (p) => vollschnitt(DREHTEILE[p.t], null),
    text: (p) => `Die ${DREHTEILE[p.t].name} ist im Vollschnitt A-A gezeichnet. Rechts die Seitenansicht mit dem Schnittverlauf. Im Schnitt ist ein Fehler drin. Welcher?`,
    asks: (p) => [wahl('Fehler', p.o[0], FEHLER_TEXT[p.f].kurz, FEHLER_VOLL.filter((f) => f !== p.f).map((f) => [FEHLER_TEXT[f].kurz, 'Das ist hier richtig gezeichnet. Schau genau hin.'] as [string, string]))],
    tipps: () => ['Schraffiert wird nur Material, das die Schnittebene trifft.', 'Kanten, die durch das Schneiden sichtbar werden, zeichnet man.'],
    loesung: (p) => [`Fehler: ${FEHLER_TEXT[p.f].kurz}.`, FEHLER_TEXT[p.f].why, 'Das Lösungsbild zeigt den richtigen Vollschnitt.'],
  }),

  task({
    id: 'av29', karte: 'schnitt', stufe: 2, familie: 'bild', src: 'nach NA S. 50–51 und TB S. 74',
    title: 'Schnittverlauf A-A',
    gen: () => ({ o: reihen(3) }),
    draw: () => schnittverlauf({ frage: true }),
    loesungsbild: () => schnittverlauf(),
    text: () => 'Der Schnitt geht durch beide Bohrungen. Die Schnittlinie ist in der Draufsicht eingezeichnet. Oben ist der Schnitt gezeichnet.',
    asks: (p) => [
      wahl('a) Wie verläuft der Schnitt?', p.o[0], 'Durch zwei parallele Ebenen', [
        ['Durch eine einzige Ebene', 'Die Schnittlinie springt: Es sind zwei Ebenen.'],
        ['Durch zwei sich schneidende Ebenen', 'Sich schneidende Ebenen stehen schräg zueinander. Hier sind sie parallel.'],
        ['Durch drei sich schneidende Ebenen', 'Es sind nur zwei Ebenen, und sie sind parallel.'],
      ]),
      wahl('b) Wie sind die Umlenkstellen gezeichnet?', p.o[1], 'Kurze breite Volllinien', [
        ['Kurze schmale Volllinien', 'Die Umlenkstellen sind breit.'],
        ['Breite Strichpunktlinien', 'So sind die Enden der Schnittlinie. Die Ecken sind Volllinien.'],
        ['Kurze schmale Strichlinien', 'Strichlinien sind verdeckte Kanten.'],
      ]),
      wahl('c) Was steht über dem Schnitt beim «?»?', p.o[2], 'A-A', [
        ['A', 'Ein Buchstabe allein kennzeichnet eine Ansicht. Ein Schnitt bekommt zwei gleiche Buchstaben.'],
        ['AA', 'Die beiden Buchstaben werden durch einen Bindestrich getrennt.'],
        ['S-A', 'S steht nicht für Schnitt. Es sind zwei gleiche Grossbuchstaben.'],
      ]),
    ],
    tipps: () => ['An den Ecken der Schnittlinie ändert die Schnittebene ihre Richtung.', 'Die Pfeile zeigen die Blickrichtung.'],
    loesung: () => [
      'a) Zwei parallele Schnittebenen, damit beide Bohrungen geschnitten sind.',
      'b) Schnittlinie: Strichpunktlinie, an den Enden breit, dazwischen darf sie schmal durchgehen. An den Umlenkstellen kurze breite Volllinien. Pfeile breit, Pfeilwinkel 30°.',
      'c) Über dem Schnitt stehen die gleichen Grossbuchstaben, getrennt durch einen Bindestrich: A-A.',
    ],
  }),

  task({
    id: 'av30', karte: 'schnitt', stufe: 2, familie: 'bild', src: 'nach TB S. 75 und NA S. 51',
    title: 'Schnitt durch eine Rippe',
    gen: erst({ ord: [1, 0, 2], o: reihen(1) }, () => ({ ord: mische(3), o: reihen(1) })),
    draw: (p) => rippen(p.ord.map((i) => RIPPE[i])),
    text: () => 'Ein Winkel mit Rippe ist längs durch die Mitte der Rippe geschnitten. Welche Darstellung ist richtig?',
    asks: (p) => [
      bildWahl('a) Richtige Darstellung', 3, p.ord.indexOf(0), p.ord.map((i) => (i === 1 ? 'Rippen werden in Längsrichtung nicht geschnitten, also nicht schraffiert.' : 'Die Rippe liegt in der Schnittebene. Sie muss gezeichnet werden, nur ohne Schraffur.'))),
      wahl('b) Warum wird die Rippe nicht schraffiert?', p.o[0], 'Sie soll sich vom Grundkörper abheben', [
        ['Sie ist ein eigenes Teil aus Kunststoff', 'Die Rippe gehört zum gleichen Teil.'],
        ['Sie liegt hinter der Schnittebene', 'Die Schnittebene geht genau durch die Rippe.'],
        ['Sie ist zu dünn für eine Schraffur', 'Dünne Flächen dürfte man schwärzen. Rippen bleiben aber weiss.'],
      ]),
    ],
    tipps: () => ['In Längsrichtung nicht geschnitten werden Teile ohne Hohlräume und Rippen.', 'Die Rippe wird gezeichnet, aber nicht schraffiert.'],
    loesung: (p) => [
      `a) Richtig ist ${ABC[p.ord.indexOf(0)]}: Rippe gezeichnet, aber nicht schraffiert.`,
      'b) Bereiche, die sich vom Grundkörper abheben sollen (z. B. Rippen), werden längs nicht geschnitten.',
    ],
  }),

  task({
    id: 'av31', karte: 'schnitt', stufe: 2, familie: 'bild', src: 'nach TB S. 75 und NA S. 51–52',
    title: 'Gedrehter und herausgezogener Schnitt',
    gen: () => ({ nr: mische(2).map((i) => i + 1), o: reihen(3) }),
    draw: (p) => profilschnitte(p.nr.map(String) as [string, string]),
    text: (p) => `Oben ein Hebel, unten eine Welle mit Querbohrung. Wie heissen die Darstellungen ${p.nr[0]} und ${p.nr[1]}?`,
    asks: (p) => {
      const opts = ['In die Ansicht gedrehter Schnitt', 'Herausgezogener Schnitt', 'Teilschnitt', 'Halbschnitt'];
      const why: Record<string, string> = {
        'In die Ansicht gedrehter Schnitt': 'Der gedrehte Schnitt liegt in der Ansicht. Sein Umriss ist eine schmale Volllinie.',
        'Herausgezogener Schnitt': 'Der herausgezogene Schnitt liegt neben der Ansicht und ist mit einer Strichpunktlinie verbunden.',
        Teilschnitt: 'Ein Teilschnitt ist durch eine Freihandlinie begrenzt.',
        Halbschnitt: 'Ein Halbschnitt ist halb Ansicht, halb Schnitt.',
      };
      return [
        wahl(`a) Darstellung ${p.nr[0]}`, p.o[0], opts[0], opts.slice(1).map((x) => [x, why[x]] as [string, string])),
        wahl(`b) Darstellung ${p.nr[1]}`, p.o[1], opts[1], opts.filter((_, i) => i !== 1).map((x) => [x, why[x]] as [string, string])),
        wahl('c) Welche Linie hat der Umriss des gedrehten Schnitts?', p.o[2], 'Schmale Volllinie', [
          ['Breite Volllinie', 'Breit ist der Umriss beim herausgezogenen Schnitt. Der gedrehte liegt in der Ansicht.'],
          ['Schmale Strichlinie', 'Strichlinien sind verdeckte Kanten.'],
          ['Schmale Strichpunktlinie', 'Strichpunktlinien sind Mittellinien.'],
        ]),
      ];
    },
    tipps: () => ['Liegt der Querschnitt in der Ansicht oder daneben?', 'Beide brauchen keine Kennzeichnung mit Buchstaben.'],
    loesung: (p) => [
      `a) ${p.nr[0]}: In die Ansicht gedrehter Schnitt (Profilschnitt). Umriss schmale Volllinie, keine Kennzeichnung.`,
      `b) ${p.nr[1]}: Herausgezogener Schnitt. In der Nähe der Ansicht, mit schmaler Strichpunktlinie verbunden, keine Kennzeichnung.`,
      'c) Der Umriss des gedrehten Schnitts ist eine schmale Volllinie.',
    ],
  }),

  task({
    id: 'av32', karte: 'schnitt', stufe: 3, familie: 'begruenden', src: 'nach TB S. 75 und NA S. 50, 52',
    title: 'Flansch: Bohrungen im Schnitt',
    gen: () => ({ o: reihen(3) }),
    draw: () => flansch(),
    text: () => 'Die Schnittebene A-A trifft keine der vier Bohrungen. Trotzdem sind im Schnitt zwei Bohrungen gezeichnet.',
    asks: (p) => [
      wahl('a) Warum?', p.o[0], 'Die Bohrungen sind in die Schnittebene gedreht', [
        ['Der Schnitt geht durch zwei Ebenen', 'Dann wäre die Schnittlinie geknickt und hätte Umlenkstellen.'],
        ['Die Bohrungen sind verdeckt gezeichnet', 'Im Schnitt zeichnet man keine verdeckten Kanten.'],
        ['Es ist ein Teilschnitt der Bohrungen', 'Ein Teilschnitt hätte eine Freihandlinie als Grenze.'],
      ]),
      wahl('b) Braucht das eine besondere Kennzeichnung?', p.o[1], 'Nein, keine zusätzliche Kennzeichnung', [
        ['Ja, einen gebogenen Pfeil mit Winkel', 'Der gebogene Pfeil gilt für Ansichten in gedrehter Lage, nicht hier.'],
        ['Ja, einen eigenen Buchstaben B-B', 'Gleichmässig angeordnete Bohrungen darf man ohne Kennzeichnung drehen.'],
        ['Ja, einen Hinweis im Schriftfeld', 'Gleichmässig angeordnete Bohrungen darf man ohne Kennzeichnung drehen.'],
      ]),
      wahl('c) Was zeigen die Pfeile an der Schnittlinie?', p.o[2], 'Die Blickrichtung auf den Schnitt', [
        ['Die Seite, die man wegnimmt', 'Die Pfeile zeigen, wohin man schaut, nicht was wegfällt.'],
        ['Die Drehrichtung der Bohrungen', 'Gedrehte Bohrungen brauchen keine Kennzeichnung.'],
        ['Die Richtung der Schraffur', 'Die Schraffur liegt unter 45°, unabhängig von den Pfeilen.'],
      ]),
    ],
    tipps: () => ['Die Bohrungen liegen gleichmässig auf einem Lochkreis.', 'Man darf sie gedanklich in die Schnittebene drehen.'],
    loesung: () => [
      'a) Gleichmässig angeordnete Einzelheiten von Rotationsteilen (z. B. Bohrungen) dürfen in die Schnittebene gedreht werden.',
      'b) Eine zusätzliche Kennzeichnung ist nicht nötig.',
      'c) Die Bezugspfeile (breite Volllinie, 30°) zeigen die Blickrichtung auf den Schnitt.',
    ],
  }),

  task({
    id: 'av33', karte: 'schnitt', stufe: 1, familie: 'begruenden', src: 'nach TB S. 74',
    title: 'Begriffe beim Schnitt',
    gen: () => ({ o: reihen(3) }),
    draw: () => schnittverlauf(),
    text: () => 'Ordne die Begriffe den Beschreibungen zu.',
    asks: (p) => [
      wahl('a) Gedachte Ebene, in der das Werkstück durchschnitten ist', p.o[0], 'Schnittebene', [
        ['Schnittlinie', 'Die Schnittlinie markiert nur die Lage der Ebene in der Zeichnung.'],
        ['Schnittfläche', 'Die Schnittfläche entsteht beim Durchschneiden und wird schraffiert.'],
        ['Schnittverlauf', 'Der Verlauf ist der Weg der Schnittlinie bei mehreren Ebenen.'],
      ]),
      wahl('b) Markiert in der Zeichnung die Lage der Schnittebene', p.o[1], 'Schnittlinie', [
        ['Schnittebene', 'Die Ebene ist gedacht. Gezeichnet wird die Schnittlinie.'],
        ['Schnittfläche', 'Die Schnittfläche ist schraffiert.'],
        ['Mittellinie', 'Die Mittellinie ist schmal und zeigt Achsen und Symmetrien.'],
      ]),
      wahl('c) Fläche, die beim Durchschneiden entsteht', p.o[2], 'Schnittfläche', [
        ['Schnittebene', 'Die Ebene ist gedacht. Die Fläche ist das, was man im Schnitt sieht.'],
        ['Schnittlinie', 'Die Schnittlinie ist eine Strichpunktlinie in einer anderen Ansicht.'],
        ['Randzone', 'Die Randzone ist der Rand grosser Schnittflächen.'],
      ]),
    ],
    tipps: () => ['Ebene = gedacht, Linie = gezeichnet, Fläche = schraffiert.', 'Die Schnittlinie ist eine Strichpunktlinie mit breiten Enden.'],
    loesung: () => [
      'a) Schnittebene: gedachte Ebene, in der das Werkstück durchschnitten ist.',
      'b) Schnittlinie: markiert die Lage der Schnittebene, bei mehreren Ebenen den Schnittverlauf.',
      'c) Schnittfläche: entsteht beim gedachten Durchschneiden und wird schraffiert.',
    ],
  }),
];

// ================================================================= Schraffuren
const SCHRAFFUR_ART: SchraffurArt[] = ['richtig', 'gleich', 'einzel'];
const SCHRAFFUR_AUSSAGEN: { wahr: string; falsch: string; erkl: string }[] = [
  { wahr: 'Schraffur: schmale Volllinie', falsch: 'Schraffur: breite Volllinie', erkl: 'Die Schraffur ist eine schmale Volllinie.' },
  { wahr: 'Grosse Flächen: Schraffur nur am Rand erlaubt', falsch: 'Grosse Flächen: immer ganz schraffieren', erkl: 'Bei grossen Flächen darf man nur die Randzone schraffieren.' },
  { wahr: 'Für Beschriftungen wird sie unterbrochen', falsch: 'Sie läuft durch jede Beschriftung durch', erkl: 'Für Beschriftungen in der Fläche wird die Schraffur unterbrochen.' },
  { wahr: 'Gleiches Teil: überall gleich schraffiert', falsch: 'Gleiches Teil: jede Fläche anders schraffiert', erkl: 'Schnittflächen desselben Teils schraffiert man gleich.' },
  { wahr: 'Grundschraffur gilt für jeden Werkstoff', falsch: 'Jeder Werkstoff braucht eine eigene Schraffur', erkl: 'Schnittflächen bekommen die Grundschraffur, ohne Rücksicht auf den Werkstoff.' },
  { wahr: 'Schmale Schnittflächen darf man schwärzen', falsch: 'Schmale Schnittflächen lässt man weiss', erkl: 'Schmale Schnittflächen dürfen geschwärzt werden.' },
];

const SCHRAFFUREN: Task[] = [
  task({
    id: 'av34', karte: 'schraffur', stufe: 2, familie: 'bild', src: 'nach TB S. 74 und NA S. 53',
    title: 'Gehäuse und Buchse schraffieren',
    gen: erst({ ord: [2, 0, 1], o: reihen(1) }, () => ({ ord: mische(3), o: reihen(1) })),
    draw: (p) => baugruppe(p.ord.map((i) => SCHRAFFUR_ART[i])),
    text: () => 'Eine Bundbuchse steckt in einem Gehäuse. Beide sind geschnitten. Welche Schraffur ist richtig?',
    asks: (p) => [
      bildWahl('a) Richtige Schraffur', 3, p.ord.indexOf(0), p.ord.map((i) => (i === 1 ? 'Buchse und Gehäuse sehen gleich aus. Angrenzende Teile brauchen eine andere Richtung oder einen anderen Abstand.' : 'Ein Teil ist oben und unten verschieden schraffiert. Flächen desselben Teils schraffiert man gleich.'))),
      wahl('b) Was gilt für aneinandergrenzende Teile?', p.o[0], 'Andere Richtung oder anderer Abstand', [
        ['Gleiche Richtung und gleicher Abstand', 'Dann könnte man die Teile nicht unterscheiden.'],
        ['Immer gekreuzte Schraffur', 'Gekreuzte Schraffur ist keine Regel für angrenzende Teile.'],
        ['Ein Teil schraffiert, eines weiss', 'Beide Teile sind geschnitten. Beide werden schraffiert.'],
      ]),
    ],
    tipps: () => ['Gleiches Teil, gleiche Schraffur.', 'Verschiedene Teile: Richtung oder Abstand ändern.'],
    loesung: (p) => [
      `a) Richtig ist ${ABC[p.ord.indexOf(0)]}.`,
      'Einzelteil: alle Schnittflächen in gleicher Richtung und mit gleichem Abstand.',
      'b) Aneinandergrenzende Teile: unterschiedliche Richtung oder unterschiedlicher Abstand.',
    ],
  }),

  task({
    id: 'av35', karte: 'schraffur', stufe: 1, familie: 'rechnen', src: 'nach NA S. 53–54 und TB S. 74',
    title: 'Schraffur und geschwärzte Flächen',
    gen: () => ({}),
    draw: () => geschwaerzt(),
    text: () => 'Zwei dünne Bleche liegen aufeinander. Ihre Schnittflächen sind geschwärzt.',
    asks: () => [
      { k: 'a) Abstand zwischen den schwarzen Flächen mindestens', unit: 'mm', v: SCHRAFFUR.schwarzAbstand, d: 1 },
      { k: 'b) Winkel der Schraffur vorzugsweise', unit: '°', v: SCHRAFFUR.winkel },
    ],
    fehler: () => [
      { ask: 0, v: 0.35, msg: 'Zu klein. Zwischen geschwärzten Flächen braucht es mindestens 0,7 mm.' },
      { ask: 1, v: 30, msg: '30° ist der Pfeilwinkel. Die Schraffur liegt vorzugsweise unter 45°.' },
    ],
    tipps: () => ['Der Abstand ist gleich wie der kleinste Abstand zwischen zwei Linien.', 'Schraffur: zum Hauptumriss oder zur Symmetrielinie.'],
    loesung: () => [
      'a) Aneinandergrenzende geschwärzte Flächen: mindestens 0,7 mm Abstand. Das zeigt keine wirkliche Geometrie.',
      'b) Schraffur: schmale Volllinien, vorzugsweise unter 45° zum Hauptumriss oder zu den Symmetrielinien.',
    ],
  }),

  task({
    id: 'av36', karte: 'schraffur', stufe: 2, familie: 'fehler', src: 'nach TB S. 74, 76 und NA S. 53–54',
    title: 'Schraffur: Welche Aussage ist falsch?',
    gen: () => {
      const f = pick(bis(SCHRAFFUR_AUSSAGEN.length));
      return { f, wahr: mische(SCHRAFFUR_AUSSAGEN.length).filter((i) => i !== f).slice(0, 3), nr: mische(2).map((i) => i + 1), o: reihen(1) };
    },
    draw: (p) => randzone(p.nr.map(String) as [string, string]),
    text: (p) => `Im Bild: grosse Schnittfläche (${p.nr[0]}) und kleine Fläche mit Beschriftung (${p.nr[1]}). Drei Aussagen stimmen, eine ist falsch.`,
    asks: (p) => [wahl('Falsche Aussage', p.o[0], SCHRAFFUR_AUSSAGEN[p.f].falsch, p.wahr.map((i) => [SCHRAFFUR_AUSSAGEN[i].wahr, `Stimmt. ${SCHRAFFUR_AUSSAGEN[i].erkl}`] as [string, string]))],
    tipps: (p) => [`Bei ${p.nr[0]} ist nur der Rand schraffiert.`, `Bei ${p.nr[1]} ist die Schraffur um die Schrift unterbrochen.`],
    loesung: (p) => [
      `Falsch ist: «${SCHRAFFUR_AUSSAGEN[p.f].falsch}».`,
      `Richtig: ${SCHRAFFUR_AUSSAGEN[p.f].erkl}`,
      `Im Bild: ${p.nr[0]} = Randzone, ${p.nr[1]} = Schraffur für die Beschriftung unterbrochen.`,
    ],
  }),
];

export const AUFGABEN: Task[] = [...PROJEKTION, ...LESEN, ...KENNZEICHNEN, ...BESONDERE_A, ...SCHNITTE, ...SCHRAFFUREN].map(mitBild);
