// Fachwörter-Trainer (Wunsch Elias 22.12.2026: «alles an Fachwörtern abfragen»).
// Ein Kapitel pro Gebiet, eine Gruppe pro Thema. Aus jeder Gruppe entstehen 3 Aufgaben:
//   b = Wort → Bedeutung, w = Bedeutung → Wort, s = Satz ergänzen (nur Wörter mit Satz).
// Dazu Karteikarten (alle Wörter des Kapitels). Ablenker: nahe Verwandte aus derselben Gruppe.
// Wörter und Schreibweise nach den Büchern (Normen-Auszug für Begriffe, Tabellenbuch für Werte).
// Bedeutungen in eigenen Worten, nie Buchtext. Anleitung: docs/FACHWOERTER.md
import type { Begriff, Kapitel, Task } from '../../core/types';
import { task } from '../../core/types';
import { mischen } from '../../core/zahl';

/** Ein Fachwort. */
export interface FW {
  /** Fachwort wie im Buch, z. B. «Vergüten» */
  w: string;
  /** Bedeutung in eigenen Worten, ein Satz, ohne das Fachwort selbst */
  e: string;
  /** Quelle, z. B. «FK S. 312», «TB S. 120», «NA 2.13», «MW Kap. 3», «TD Kap. 7», «AP S. 40», «RB S. 88» */
  q: string;
  /** Satz aus Werkstatt oder Prüfung mit ___ an der Stelle des Worts */
  s?: string;
  /** andere Schreibweise, Schulwort oder veralteter Buchbegriff */
  auch?: string;
  /** englisches Wort */
  en?: string;
  /** Wörter, die man leicht verwechselt (Ablenker, nie Synonyme) */
  nah?: string[];
  /** Unterschied zum Verwechslungswort */
  falle?: string;
}

/** Thema innerhalb eines Gebiets, mindestens 6 Wörter. */
export interface Gruppe {
  id: string;
  titel: string;
  woerter: FW[];
}

const norm = (t: string) => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/ß/g, 'ss');
const len = (t: string) => norm(t).length;
const LUECKE = '<span class="fw-luecke">…………</span>';

/** Wählt n Elemente aus `pool`, zuerst die aus `vor`, dann die mit ähnlicher Länge wie `ziel` (zufällig unter den nächsten). */
function ablenker<T>(pool: T[], n: number, ziel: string, text: (x: T) => string, vor: (x: T) => boolean): T[] {
  const erst = mischen(pool.filter(vor));
  const rest = mischen(pool.filter((x) => !vor(x)))
    .map((x) => ({ x, d: Math.abs(len(text(x)) - len(ziel)) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, Math.max(n * 2, 6));
  return [...erst, ...mischen(rest).map((r) => r.x)].slice(0, n);
}

/** Wortbedeutung eines anderen Worts, für die Rückmeldung zur falschen Antwort. */
const warum = (alle: FW[], wort: string) => {
  const x = alle.find((f) => norm(f.w) === norm(wort));
  return x ? `«${x.w}» bedeutet: ${x.e}` : `«${wort}» ist ein verwandtes Fachwort, aber hier nicht gemeint.`;
};

/** Andere Wörter als Ablenker: nahe Verwandte zuerst, dann Wörter der Gruppe mit ähnlicher Länge. */
function falscheWoerter(f: FW, g: Gruppe): string[] {
  const verboten = new Set([norm(f.w), ...(f.auch ? [norm(f.auch)] : [])]);
  const nah = (f.nah ?? []).filter((x) => !verboten.has(norm(x)));
  const andere = g.woerter.map((x) => x.w).filter((x) => !verboten.has(norm(x)) && !nah.some((y) => norm(y) === norm(x)));
  const raus: string[] = [];
  for (const x of [...mischen(nah), ...ablenker(andere, 3, f.w, (y) => y, () => false)]) {
    if (raus.length < 3 && !raus.some((y) => norm(y) === norm(x))) raus.push(x);
  }
  return raus;
}

const zusatz = (f: FW) => [
  ...(f.auch ? [`Auch: ${f.auch}.`] : []),
  ...(f.falle ? [`Achtung: ${f.falle}`] : []),
  ...(f.en ? [`Englisch: <i>${f.en}</i>.`] : []),
  `Quelle: ${f.q}.`,
];

interface P { i: number; o: string[]; a: number }

/** Baut die drei Aufgaben einer Gruppe. */
function gruppenAufgaben(pre: string, g: Gruppe, alle: FW[]): Task[] {
  const W = g.woerter;
  const mitSatz = W.map((_, i) => i).filter((i) => W[i].s);
  const wahlWort = (i: number): P => {
    const opts = mischen([W[i].w, ...falscheWoerter(W[i], g)]);
    return { i, o: opts, a: opts.indexOf(W[i].w) };
  };
  const quelleTipp = (f: FW) => `Das Wort steht im Buch: ${f.q}.`;
  const out: Task[] = [
    task<P>({
      id: `${pre}-${g.id}-b`, karte: 'bedeutung', stufe: 1, familie: 'begruenden',
      title: `${g.titel}: Was bedeutet das Wort?`, src: 'Fachwörter aus den Büchern',
      gen: () => {
        const i = Math.floor(Math.random() * W.length);
        const f = W[i];
        const fremd = ablenker(W.filter((_, j) => j !== i), 3, f.e, (x) => x.e, (x) => (f.nah ?? []).some((y) => norm(y) === norm(x.w))).map((x) => x.e);
        const opts = mischen([f.e, ...fremd]);
        return { i, o: opts, a: opts.indexOf(f.e) };
      },
      text: (p) => `Was bedeutet das Fachwort <b>«${W[p.i].w}»</b>?`,
      asks: (p) => [{
        kind: 'choice', k: 'Bedeutung', opts: p.o, a: p.a, html: true,
        why: p.o.map((o, j) => (j === p.a ? undefined : `Das ist ${W.find((x) => x.e === o)?.w ? `«${W.find((x) => x.e === o)!.w}»` : 'ein anderes Wort'}.`)),
      }],
      tipps: (p) => ['Zerlege das Wort in seine Teile. Was sagt jeder Teil?', quelleTipp(W[p.i])],
      loesung: (p) => [`<b>${W[p.i].w}</b>: ${W[p.i].e}`, ...zusatz(W[p.i])],
    }),
    task<P>({
      id: `${pre}-${g.id}-w`, karte: 'wort', stufe: 2, familie: 'umgekehrt',
      title: `${g.titel}: Wie heisst das Fachwort?`, src: 'Fachwörter aus den Büchern',
      gen: () => wahlWort(Math.floor(Math.random() * W.length)),
      text: (p) => `Welches Fachwort passt zu dieser Beschreibung?<p class="fw-bedeutung">${W[p.i].e}</p>`,
      asks: (p) => [{ kind: 'choice', k: 'Fachwort', opts: p.o, a: p.a, why: p.o.map((o, j) => (j === p.a ? undefined : warum(alle, o))) }],
      tipps: (p) => ['Achte auf jedes Wort der Beschreibung. Verwandte Fachwörter unterscheiden sich oft nur in einem Punkt.', quelleTipp(W[p.i])],
      loesung: (p) => [`<b>${W[p.i].w}</b>: ${W[p.i].e}`, ...zusatz(W[p.i])],
    }),
  ];
  if (mitSatz.length) {
    out.push(task<P>({
      id: `${pre}-${g.id}-s`, karte: 'satz', stufe: 2, familie: 'bild',
      title: `${g.titel}: Satz ergänzen`, src: 'Fachwörter aus den Büchern',
      gen: () => wahlWort(mitSatz[Math.floor(Math.random() * mitSatz.length)]),
      text: (p) => `Welches Fachwort gehört in die Lücke?<p class="fw-satz">«${W[p.i].s!.replace('___', LUECKE)}»</p>`,
      asks: (p) => [{ kind: 'choice', k: 'Fachwort', opts: p.o, a: p.a, why: p.o.map((o, j) => (j === p.a ? undefined : warum(alle, o))) }],
      tipps: (p) => ['Lies den ganzen Satz. Was passiert dort genau?', quelleTipp(W[p.i])],
      loesung: (p) => [`«${W[p.i].s!.replace('___', `<b>${W[p.i].w}</b>`)}»`, `<b>${W[p.i].w}</b>: ${W[p.i].e}`, ...zusatz(W[p.i])],
    }));
  }
  return out;
}

/** Karteikarten-Begriffe aus den Wörtern. */
const alsBegriff = (f: FW): Begriff => ({
  wort: f.w,
  erkl: `${f.e}${f.auch ? ` <i>Auch: ${f.auch}.</i>` : ''} <span class="fw-quelle">(${f.q})</span>`,
  ...(f.s ? { bsp: `«${f.s.replace('___', f.w)}»` } : {}),
  ...(f.falle ? { falle: f.falle } : {}),
});

/** Ein Kapitel des Fachs «Fachwörter». */
export function fachwortKapitel(id: string, title: string, kurz: string, gruppen: Gruppe[]): Kapitel {
  const alle = gruppen.flatMap((g) => g.woerter);
  const aufgaben = gruppen.flatMap((g) => gruppenAufgaben(id, g, alle));
  return {
    id, title, kurz,
    formeln: [],
    karten: [
      { id: 'bedeutung', title: 'Was bedeutet das Wort?', ziel: 'Du erklärst ein Fachwort aus dem Buch mit eigenen Worten.' },
      { id: 'wort', title: 'Wie heisst das Fachwort?', ziel: 'Du findest zur Beschreibung das genaue Fachwort, auch wenn verwandte Wörter daneben stehen.' },
      ...(aufgaben.some((t) => t.karte === 'satz') ? [{ id: 'satz', title: 'Satz ergänzen', ziel: 'Du setzt das Fachwort in einen Satz aus Werkstatt oder Prüfung richtig ein.' }] : []),
    ],
    erkl: {
      lesen: ['Jede Frage prüft ein Fachwort aus den Büchern (Fachkunde, Tabellenbuch, Normen-Auszug, Rechenbuch, Machine World, TopDesign, Arbeitsbuch Physik).', 'Die falschen Antworten sind verwandte Wörter aus demselben Thema.'],
      alltag: 'Wer die Fachwörter kennt, versteht Aufträge und Zeichnungen sofort und kann sich kurz und genau ausdrücken.',
      falle: 'Verwandte Wörter unterscheiden sich oft nur in einem Punkt. Lies jede Antwort ganz.',
      test: 'In der Prüfung zählt das genaue Wort. Schreibe es so, wie es im Buch steht.',
    },
    aufgaben,
    begriffe: alle.map(alsBegriff),
  };
}
