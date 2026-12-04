// Aufgaben nach Tabellenbuch S. 121 «Darstellung von Gewinden und Schraubenverbindungen» (DIN ISO 6410-1).
// Heilige Bibliothek: Begriffe und Formeln genau wie im Buch. Neu 04.12.2026 (PLAN A5).
import { task, type Task } from '../../../core/types';
import { fmt, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { VERB_MERK, VERB_NAME, freistichDIN76, sechskantVereinfacht, vierVerbindungen, type Gr, type Verb } from './bilder-s121';

const S121 = 'Tabellenbuch S. 121';
const reihen = (n = 3) => [...Array(n)].map(() => mische(5));
const r1 = (x: number) => Math.round(x * 10) / 10;

/** Benennung genau wie im Buch. */
export const GR_NAME: Record<Gr, string> = {
  h1: 'Schraubenkopfhöhe', h2: 'Mutternhöhe', h3: 'Scheibenhöhe', e: 'Eckenmass', s: 'Schlüsselweite', d: 'Gewinde-Nenn-ø',
};
/** Faktor für die vereinfachte Darstellung (bezogen auf d). s ≈ 0,87 · e = 0,87 · 2 · d. */
export const GR_FAKTOR: Record<Exclude<Gr, 'd'>, number> = { h1: 0.7, h2: 0.8, h3: 0.2, e: 2, s: 0.87 * 2 };
const GR_FORMEL: Record<Exclude<Gr, 'd'>, string> = { h1: 'h₁ ≈ 0,7 · d', h2: 'h₂ ≈ 0,8 · d', h3: 'h₃ ≈ 0,2 · d', e: 'e ≈ 2 · d', s: 's ≈ 0,87 · e' };
const DS = [6, 8, 10, 12, 16, 20, 24, 30];

export const AUFGABEN_S121: Task[] = [
  task({
    id: 'gw17', karte: 'schrauben', stufe: 1, familie: 'bild', src: S121,
    title: 'Masse an Schraube und Mutter benennen',
    gen: () => ({ g: pick(['h1', 'h2', 'h3', 'e', 's', 'd'] as Gr[]), o: reihen() }),
    draw: (p) => sechskantVereinfacht({ hi: p.g }),
    text: () => 'Sechskantschraube und Mutter, vereinfacht. Wie heisst das orange Mass?',
    asks: (p) => {
      const NAH: Record<Gr, Gr[]> = { h1: ['h2', 'h3', 'e'], h2: ['h1', 'h3', 's'], h3: ['h2', 'h1', 'd'], e: ['s', 'd', 'h1'], s: ['e', 'd', 'h2'], d: ['s', 'e', 'h3'] };
      const W: Record<Gr, string> = {
        h1: 'h₁ = Höhe des Schraubenkopfs (unten).', h2: 'h₂ = Höhe der Mutter (oben).', h3: 'h₃ = Höhe der Scheibe unter der Mutter.',
        e: 'e = über die Ecken des Sechskants gemessen.', s: 's = über die Flächen gemessen, dort setzt der Schlüssel an.', d: 'd = Aussendurchmesser des Gewindes.',
      };
      return [wahl('Mass', p.o[0], GR_NAME[p.g], NAH[p.g].map((x) => [GR_NAME[x], W[x]] as [string, string]))];
    },
    tipps: () => ['Von oben nach unten: Mutter h₂, Scheibe h₃, Bauteile, Kopf h₁.', 'Am Sechskant: e über die Ecken, s über die Flächen.', 'd ist der Gewinde-Nenn-ø.'],
    loesung: (p) => [`${({ h1: 'h₁', h2: 'h₂', h3: 'h₃', e: 'e', s: 's', d: 'd' } as Record<Gr, string>)[p.g]} = ${GR_NAME[p.g]}.`],
  }),
  task({
    id: 'gw18', karte: 'schrauben', stufe: 1, familie: 'rechnen', src: S121,
    title: 'Schraube vereinfacht zeichnen: Masse rechnen',
    gen: () => ({ d: pick(DS) }),
    draw: () => sechskantVereinfacht({ alle: true }),
    text: (p) => `Du zeichnest eine Sechskantschraube M${p.d} mit Mutter und Scheibe vereinfacht. Rechne die Zeichenmasse nach dem Tabellenbuch.`,
    asks: (p) => [
      { k: 'a) h₁', unit: 'mm', v: r1(0.7 * p.d), d: 1 },
      { k: 'b) h₂', unit: 'mm', v: r1(0.8 * p.d), d: 1 },
      { k: 'c) h₃', unit: 'mm', v: r1(0.2 * p.d), d: 1 },
      { k: 'd) e', unit: 'mm', v: 2 * p.d },
      { k: 'e) s', unit: 'mm', v: r1(0.87 * 2 * p.d), d: 1, tol: 0.02 },
    ],
    fehler: (p) => [
      { ask: 4, v: r1(0.87 * p.d), msg: 's ≈ 0,87 · e, nicht 0,87 · d. Zuerst e = 2 · d rechnen.' },
      { ask: 0, v: r1(0.8 * p.d), msg: 'Das ist h₂ (Mutter). Der Kopf ist niedriger: h₁ ≈ 0,7 · d.' },
    ],
    tipps: () => ['Alle Masse hängen von d ab.', 'h₁ ≈ 0,7 · d, h₂ ≈ 0,8 · d, h₃ ≈ 0,2 · d, e ≈ 2 · d.', 's ≈ 0,87 · e. Also zuerst e rechnen.'],
    loesung: (p) => [
      `d = ${p.d} mm`,
      `h₁ ≈ 0,7 · ${p.d} = ${fmt(r1(0.7 * p.d))} mm`,
      `h₂ ≈ 0,8 · ${p.d} = ${fmt(r1(0.8 * p.d))} mm`,
      `h₃ ≈ 0,2 · ${p.d} = ${fmt(r1(0.2 * p.d))} mm`,
      `e ≈ 2 · ${p.d} = ${2 * p.d} mm`,
      `s ≈ 0,87 · ${2 * p.d} = ${fmt(r1(0.87 * 2 * p.d))} mm`,
    ],
  }),
  task({
    id: 'gw19', karte: 'schrauben', stufe: 2, familie: 'umgekehrt', src: S121,
    title: 'Vom Mass auf das Gewinde schliessen',
    gen: () => {
      const g = pick(['h1', 'h2', 'e'] as const);
      const d = pick(DS);
      return { g, d, w: r1(GR_FAKTOR[g] * d) };
    },
    draw: (p) => sechskantVereinfacht({ hi: p.g }),
    text: (p) => `In einer vereinfachten Zeichnung misst du ${p.g === 'e' ? 'e' : p.g === 'h1' ? 'h₁' : 'h₂'} = ${fmt(p.w)} mm. Welches Gewinde ist gezeichnet?`,
    asks: (p) => [{ k: 'd', unit: 'mm', v: p.d }],
    tipps: (p) => ['Die Formel rückwärts brauchen.', `${GR_FORMEL[p.g]}`, `d = ${fmt(p.w)} : ${fmt(GR_FAKTOR[p.g])}`],
    loesung: (p) => [GR_FORMEL[p.g], `d = ${fmt(p.w)} mm : ${fmt(GR_FAKTOR[p.g])} = ${p.d} mm`, `Gewinde M${p.d}.`],
  }),
  task({
    id: 'gw20', karte: 'schrauben', stufe: 2, familie: 'begruenden', src: S121,
    title: 'Zeichenmass oder Normmass?',
    gen: () => ({ o: reihen() }),
    draw: () => sechskantVereinfacht({ hi: 's' }),
    text: () => 'Für eine Mutter M20 rechnet Tim mit dem Tabellenbuch S. 121: s ≈ 0,87 · e = 0,87 · 40 mm ≈ 35 mm. Der Mechaniker sagt: «Die Mutter M20 hat Schlüsselweite 30.» Wer hat recht?',
    asks: (p) => [wahl('Wer hat recht?', p.o[0], 'Beide: S. 121 gibt nur Zeichenwerte, das Normmass steht in der Tabelle der Mutter.', [
      ['Tim: Das Tabellenbuch gilt immer, die Schlüsselweite ist 35 mm.', 'Das «≈» zeigt: Es ist nur ein Richtwert fürs Zeichnen.'],
      ['Der Mechaniker: Die Formel auf S. 121 ist falsch gedruckt.', 'Die Formel ist richtig, aber nur zum schnellen Zeichnen gedacht.'],
      ['Keiner: Die Schlüsselweite rechnet man mit s ≈ 0,87 · d.', 's ≈ 0,87 · e, nicht 0,87 · d.'],
    ])],
    tipps: () => ['Achte auf das Zeichen ≈.', 'Wofür braucht man die vereinfachte Darstellung?', 'Genaue Masse stehen in den Normtabellen der Schrauben und Muttern.'],
    loesung: () => ['Die Formeln auf S. 121 sind Näherungen (≈) zum Zeichnen.', 'Die genaue Schlüsselweite steht in der Normtabelle der Mutter: M20 → s = 30 mm.'],
  }),
  task({
    id: 'gw21', karte: 'schrauben', stufe: 1, familie: 'bild', src: S121,
    title: 'Welche Schraubenverbindung?',
    gen: () => {
      const alle: Verb[] = ['zylinder', 'sechskant', 'senk', 'stift'];
      const ord = mische(4).map((i) => alle[i]);
      return { ord, ziel: pick(alle) };
    },
    draw: (p) => vierVerbindungen(p.ord),
    text: (p) => `Welches Bild zeigt die «${VERB_NAME[p.ziel]}»?`,
    asks: (p) => [{ kind: 'choice', k: 'Bild', opts: ['A', 'B', 'C', 'D'], a: p.ord.indexOf(p.ziel), why: p.ord.map((v) => (v === p.ziel ? undefined : `Das ist die ${VERB_NAME[v]}: ${VERB_MERK[v]}.`)) }],
    tipps: () => ['Schau den Kopf an: zylindrisch, sechskantig, kegelig oder gar keiner?', 'Senkschraube: Kopf bündig in kegeliger Senkung.', 'Stiftschraube: kein Kopf, oben Scheibe und Mutter.'],
    loesung: (p) => [`${'ABCD'[p.ord.indexOf(p.ziel)]}: ${VERB_MERK[p.ziel]}.`],
  }),
  task({
    id: 'gw22', karte: 'schrauben', stufe: 2, familie: 'bild', src: S121,
    title: 'Gewindefreistich: Form A oder D?',
    gen: () => ({ art: pick(['bildlich', 'sinnbildlich'] as const), wo: pick(['aussen', 'innen'] as const), o: reihen() }),
    draw: (p) => freistichDIN76(p.art, { frage: p.wo }),
    text: (p) => `Ein Hinweis ist durch «DIN 76-?» ersetzt. Welcher Buchstabe gehört an den Freistich am ${p.wo === 'aussen' ? 'Aussengewinde (Bolzen)' : 'Innengewinde (Bohrung)'}? Und wie ist der Freistich gezeichnet?`,
    asks: (p) => [
      wahl('a) Form', p.o[0], p.wo === 'aussen' ? 'DIN 76-A' : 'DIN 76-D', [
        [p.wo === 'aussen' ? 'DIN 76-D' : 'DIN 76-A', p.wo === 'aussen' ? 'D steht im Buch am Innengewinde.' : 'A steht im Buch am Aussengewinde.'],
        [p.wo === 'aussen' ? 'DIN 76-C' : 'DIN 76-B', 'Diese Form gibt es auch. Auf S. 121 steht aber A am Aussengewinde und D am Innengewinde.'],
      ]),
      wahl('b) Darstellung', p.o[1], p.art, [[p.art === 'bildlich' ? 'sinnbildlich' : 'bildlich', p.art === 'bildlich' ? 'Sinnbildlich: Der Freistich ist nicht gezeichnet, nur der Hinweis zeigt ihn an.' : 'Bildlich: Die Einstiche sind als Form gezeichnet.']]),
    ],
    tipps: () => ['Im Buch: DIN 76-A am Bolzen, DIN 76-D in der Bohrung.', 'Siehst du einen Einstich in der Kontur?', 'Ohne Einstich, nur mit Hinweis = sinnbildlich.'],
    loesung: (p) => [`a) ${p.wo === 'aussen' ? 'DIN 76-A (Aussengewinde)' : 'DIN 76-D (Innengewinde)'}.`, `b) ${p.art}: ${p.art === 'bildlich' ? 'Einstich als Kontur gezeichnet.' : 'kein Einstich gezeichnet, nur der Normhinweis.'}`],
  }),
  task({
    id: 'gw23', karte: 'schrauben', stufe: 3, familie: 'fehler', src: S121,
    title: 'Fehler finden: Aussagen zu S. 121',
    gen: () => {
      const F = [
        { f: 'Den Gewindeauslauf zeichnet man im Regelfall immer mit.', w: 'Im Buch: «Der Gewindeauslauf wird im Regelfall nicht gezeichnet.»' },
        { f: 'Die Scheibenhöhe h₃ ist etwa 0,8 · d.', w: 'h₃ ≈ 0,2 · d. 0,8 · d ist die Mutternhöhe h₂.' },
        { f: 'Das Eckenmass e ist kleiner als die Schlüsselweite s.', w: 'e geht über die Ecken und ist grösser: s ≈ 0,87 · e.' },
        { f: 'Die Senkschraube steht mit dem Kopf über das Bauteil vor.', w: 'Der Kegelkopf liegt bündig in der kegeligen Senkung.' },
      ];
      const R = [
        'Der Gewindeauslauf e₁ richtet sich nach DIN 76-1.',
        'Die Mutternhöhe h₂ ist etwa 0,8 · d.',
        'Das Eckenmass e ist etwa 2 · d.',
        'Die Stiftschraube hat oben eine Mutter mit Scheibe.',
        'Der Schraubenkopf h₁ ist etwa 0,7 · d hoch.',
      ];
      const i = Math.floor(Math.random() * F.length);
      return { ...F[i], r: mische(R.length).slice(0, 3).map((k) => R[k]), o: reihen() };
    },
    draw: () => sechskantVereinfacht({ alle: true }),
    text: () => 'Mia fasst S. 121 zusammen. Eine Aussage ist falsch. Welche?',
    asks: (p) => [wahl('Falsche Aussage', p.o[0], p.f, p.r.map((t) => [t, 'Diese Aussage stimmt mit dem Buch überein.'] as [string, string]))],
    tipps: () => ['Prüfe jede Zahl an den Formeln h₁, h₂, h₃, e, s.', 'Was steht zum Gewindeauslauf?', 'e geht über die Ecken, s über die Flächen.'],
    loesung: (p) => [`Falsch: «${p.f}»`, p.w],
  }),
];
