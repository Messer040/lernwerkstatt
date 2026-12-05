// Lernkarte «Formeln umstellen» (Rechenbuch Metall S. 29–31). Prüfungsstil: geg / ges / lös.
// Jede Aufgabe fragt a) die umgestellte Formel (Auswahl) und b) den Wert. Falsche Antworten sind typische Umstellfehler.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { erst } from '../../../core/erst';
import { fmt, pick } from '../../../core/zahl';
import { traeger } from '../../physik/lagerkraefte/bilder';
import { alsHtml, linear, rechenweg, waage, type Zeile } from '../formelsatz';
import { auswerten, einsetzen, hervor, type Werte } from '../term';
import { OP, schrittText, waagenSchritte, wegHtml, zeileHtml } from '../weg';
import { gg, mische, stellen, wahl, zahl } from '../qn';
import { FORMELN_UM, formel, formVon, type FormelDef, type Umstellung } from './daten';

export interface PU { f: string; nach: string; w: Werte; o: number[] }

const TOL = 0.015;
const runde = (v: number, d: number) => Math.round(v * 10 ** d) / 10 ** d;

/** Gegebene Werte: alle Grössen ausser der gesuchten, gerundet wie angezeigt. Gerechnet wird mit genau diesen Werten. */
export function gegeben(def: FormelDef, nach: string, w: Werte): Werte {
  const out: Werte = {};
  for (const z of Object.keys(def.g)) if (z !== nach) out[z] = runde(w[z], def.g[z].d);
  return out;
}

/** Zufallswerte, bei denen keine falsche Umstellung (fast) dasselbe Resultat gibt wie die richtige.
 * Sonst wäre eine Falle bei z. B. I = 1 A oder F_1 = F_2 nicht von der richtigen Formel zu unterscheiden (Probe mit Zahlen). */
export function werteOhneKoinzidenz(def: FormelDef, u: Umstellung): Werte {
  let w = gegeben(def, u.nach, def.werte());
  for (let i = 0; i < 300; i++) {
    const v = auswerten(formVon(u), w);
    const nah = u.falsch.some((f) => {
      const x = auswerten(f.form, w);
      return Number.isFinite(x) && Math.abs(x - v) <= Math.abs(v) * TOL;
    });
    if (!nah) return w;
    w = gegeben(def, u.nach, def.werte());
  }
  return w;
}

export const defVon = (p: PU) => formel(p.f);
export const umVon = (p: PU): Umstellung => defVon(p).um.find((u) => u.nach === p.nach)!;
/** Resultat aus den angezeigten Werten. */
export const wert = (p: PU) => auswerten(formVon(umVon(p)), p.w);
const einheit = (p: PU) => defVon(p).g[p.nach].unit;
const mitEinheit = (v: string, u: string) => (u ? `${v} ${u}` : v);
/** Nachkommastellen des Resultats: wie die Grösse sonst steht, mindestens 3 gültige Ziffern. */
export const stellenVon = (p: PU) => Math.max(defVon(p).g[p.nach].d, stellen(wert(p)));

const einheiten = (def: FormelDef) => Object.fromEntries(Object.entries(def.g).map(([z, g]) => [z, g.unit]));
const stellenAlle = (def: FormelDef) => Object.fromEntries(Object.entries(def.g).map(([z, g]) => [z, g.d]));

/** «F = 220 N, s = 0,5 m» */
export const gegText = (p: PU) => {
  const def = defVon(p);
  return Object.keys(p.w).map((z) => `${z} = ${mitEinheit(fmt(p.w[z], def.g[z].d), def.g[z].unit)}`).join(', ');
};
export const gesText = (p: PU) => mitEinheit(p.nach, einheit(p) ? `in ${einheit(p)}` : '(ohne Einheit)');

/** Grundform als HTML. */
export const grundHtml = (def: FormelDef) => eq(alsHtml(`${def.l} = ${def.r}`));

/** Einsetzen und Resultat als Zeilen (Bild-Schreibweise). */
export function schluss(p: PU): Zeile[] {
  const def = defVon(p);
  return [
    { l: p.nach, r: einsetzen(formVon(umVon(p)), p.w, einheiten(def), stellenAlle(def)) },
    { l: p.nach, r: mitEinheit(zahl(wert(p), stellenVon(p)), einheit(p)), ergebnis: true },
  ];
}

/** Probe: beide Seiten der Grundform mit dem Resultat ausrechnen. */
export function probe(p: PU): string {
  const def = defVon(p), alle = { ...p.w, [p.nach]: wert(p) };
  const a = auswerten(def.l, alle), b = auswerten(def.r, alle);
  return `Probe in der Grundform: links ${zahl(a, stellen(a))}, rechts ${zahl(b, stellen(b))}. Gleich, also stimmt das Umstellen.`;
}

/** Typische Fehlwerte: Rechnung mit einer falschen Umstellung. Nur Werte, die sich klar vom Resultat unterscheiden. */
export function fehlwerte(p: PU, ask: number) {
  const v = wert(p), out: { ask: number; v: number; msg: string }[] = [];
  for (const f of umVon(p).falsch) {
    const x = auswerten(f.form, p.w);
    if (!Number.isFinite(x) || Math.abs(x - v) <= Math.abs(v) * TOL) continue;
    if (out.some((o) => Math.abs(o.v - x) <= Math.abs(x) * TOL)) continue;
    out.push({ ask, v: x, msg: `Falsch umgestellt (${p.nach} = ${linear(f.form)}). ${f.grund}` });
  }
  return out;
}

/** Auswahl der umgestellten Formel. */
export const formelWahl = (p: PU, k = 'a) umgestellt') =>
  wahl(k, p.o, `${p.nach} = ${linear(formVon(umVon(p)))}`, umVon(p).falsch.map((f) => [`${p.nach} = ${linear(f.form)}`, f.grund] as [string, string]));

/** Bild: Formel als Waage, gesuchte Grösse violett. */
export const formelWaage = (p: PU) => {
  const def = defVon(p);
  return waage(hervor(def.l, p.nach), hervor(def.r, p.nach), { titel: def.name });
};

export const loesungsBild = (p: PU) => rechenweg([...umVon(p).weg, ...schluss(p)], { titel: 'Lösungsweg' });

function zufall(ids: string[], nur?: (u: Umstellung) => boolean): () => PU {
  return () => {
    const def = formel(pick(ids));
    const u = pick(def.um.filter((x) => !nur || nur(x)));
    return { f: def.id, nach: u.nach, w: werteOhneKoinzidenz(def, u), o: mische(4) };
  };
}
const buchPU = (id: string): PU => {
  const def = formel(id);
  return { f: id, nach: def.buch!.nach, w: def.buch!.w, o: mische(4) };
};

/** Umstell-Aufgabe aus einem Pool von Formeln. */
function umstellAufgabe(o: {
  id: string; stufe: 1 | 2 | 3; title: string; ids: string[]; buch?: string; knobel?: boolean;
  draw?: (p: PU) => SVGSVGElement;
}): Task<PU> {
  const zu = zufall(o.ids);
  return task<PU>({
    id: o.id, karte: 'umstellen', stufe: o.stufe, familie: 'umgekehrt', title: o.title, knobel: o.knobel,
    src: 'nach RB S. 29–31',
    gen: o.buch ? erst(buchPU(o.buch), zu) : zu,
    draw: o.draw ?? formelWaage,
    text: (p) => {
      const def = defVon(p);
      const b = def.buch && def.buch.nach === p.nach && Object.keys(def.buch.w).every((z) => def.buch!.w[z] === p.w[z]) ? ` (Werte aus ${def.buch.quelle})` : '';
      return `${def.lage}<br>Formel: ${grundHtml(def)}<br>a) Stelle die Formel nach ${p.nach} um. b) Berechne ${p.nach}${b}.<br>${gg(gegText(p), gesText(p))}`;
    },
    asks: (p) => [formelWahl(p), { k: `b) ${p.nach}`, unit: einheit(p), v: wert(p), d: stellenVon(p) }],
    fehler: (p) => fehlwerte(p, 1),
    tipps: (p) => {
      const z0 = umVon(p).weg[0];
      return [
        'Die Formel ist eine Waage. Was du links machst, machst du auch rechts. Ziel: die gesuchte Grösse steht allein.',
        `Erster Schritt: ${eq(alsHtml(`${z0.l} = ${z0.r}`))}${OP(z0.op ?? '')}`,
        `Umgestellt: ${eq(alsHtml(`${p.nach} = ${formVon(umVon(p))}`))}. Jetzt die Werte mit Einheit einsetzen.`,
      ];
    },
    loesung: (p) => [
      `Formel ohne Zahlen: ${grundHtml(defVon(p))}`,
      gg(gegText(p), gesText(p)),
      ...wegHtml(umVon(p).weg),
      ...schluss(p).map(zeileHtml),
      probe(p),
    ],
    loesungsbild: loesungsBild,
    erklaerung: (p) => {
      const def = defVon(p), bild = () => (o.draw ?? formelWaage)(p);
      return {
        schritte: [
          { cap: `${def.name}: ${grundHtml(def)}. Gesucht ist ${p.nach} (violett). Ziel: ${p.nach} steht allein auf einer Seite.`, bild },
          ...waagenSchritte(umVon(p).weg, (s) => hervor(s, p.nach)),
          { cap: `${p.nach} steht allein: ${eq(alsHtml(`${p.nach} = ${formVon(umVon(p))}`))}. Werte mit Einheit einsetzen: ${zeileHtml(schluss(p)[1])}. ${probe(p)}`, bild: () => loesungsBild(p) },
        ],
      };
    },
  });
}

// ---------- fu9: Welcher Schritt? ----------
interface P9 extends PU { o2: number[] }
const EIN_SCHRITT = FORMELN_UM.flatMap((d) => d.um.filter((u) => u.weg.length === 2).map((u) => ({ f: d.id, nach: u.nach })));

/** Falsche Schritte zu einem richtigen Schritt «| : X», «| − X», «| · X». */
export function falscheSchritte(op: string, nach: string): [string, string][] {
  const m = /^\|\s*([+−·:])\s*(.+)$/.exec(op)!;
  const x = m[2];
  if (m[1] === ':') return [
    [`| · ${x}`, `Mal macht es nicht besser: dann steht ${x} zweimal da. Mal hebt man mit geteilt auf.`],
    [`| − ${x}`, `${x} ist ein Faktor (Mal), kein Summand. Mal hebt man mit geteilt auf.`],
    [`| : ${nach}`, `${nach} soll stehen bleiben. Du teilst durch das, was weg muss.`],
  ];
  if (m[1] === '−') return [
    [`| + ${x}`, 'Plus hebt man mit Minus auf, nicht mit Plus.'],
    [`| : ${x}`, `${x} ist ein Summand (Plus), kein Faktor. Plus hebt man mit Minus auf.`],
    [`| − ${nach}`, `${nach} soll stehen bleiben. Du ziehst ab, was weg muss.`],
  ];
  if (m[1] === '·') return [
    [`| : ${x}`, `${x} steht im Nenner (geteilt). Geteilt hebt man mit Mal auf.`],
    [`| + ${x}`, `${x} ist kein Summand. Geteilt hebt man mit Mal auf.`],
    [`| · ${nach}`, `${nach} soll stehen bleiben. Du multiplizierst mit dem Nenner.`],
  ];
  return [
    [`| − ${x}`, 'Minus hebt man mit Plus auf, nicht mit Minus.'],
    [`| · ${x}`, `${x} ist kein Faktor. Minus hebt man mit Plus auf.`],
    [`| + ${nach}`, `${nach} soll stehen bleiben. Du addierst, was weg muss.`],
  ];
}

const fu9 = task<P9>({
  id: 'fu9', karte: 'umstellen', stufe: 1, familie: 'bild', title: 'Welcher Schritt hilft?', src: 'nach RB S. 29',
  gen: () => {
    const e = pick(EIN_SCHRITT), def = formel(e.f);
    return { ...e, w: werteOhneKoinzidenz(def, def.um.find((x) => x.nach === e.nach)!), o: mische(4), o2: mische(4) };
  },
  draw: formelWaage,
  text: (p) => `Die Formel ${grundHtml(defVon(p))} soll nach ${p.nach} umgestellt werden (Bild: ${p.nach} violett). a) Welchen Schritt machst du auf beiden Seiten? b) Wie lautet die umgestellte Formel?`,
  asks: (p) => {
    const op = umVon(p).weg[0].op!;
    return [wahl('a) Schritt', p.o2, op, falscheSchritte(op, p.nach)), formelWahl(p, 'b) umgestellt')];
  },
  tipps: (p) => [
    `Schau, wie die störende Grösse mit ${p.nach} verbunden ist: Plus, Minus, Mal oder geteilt.`,
    'Jede Rechnung hebt man mit der Gegenrechnung auf: Plus mit Minus, Mal mit geteilt.',
  ],
  loesung: (p) => {
    const u = umVon(p);
    return [`Schritt ${u.weg[0].op}: ${schrittText(u.weg[0].op!)}`, ...wegHtml(u.weg)];
  },
  erklaerung: (p) => {
    const u = umVon(p);
    return {
      schritte: [
        { cap: `Gesucht ist ${p.nach} (violett). Ziel: ${p.nach} steht allein.`, bild: () => formelWaage(p) },
        ...waagenSchritte(u.weg, (s) => hervor(s, p.nach)),
        { cap: `Umgestellt: ${eq(alsHtml(`${p.nach} = ${formVon(u)}`))}.`, bild: () => rechenweg(u.weg) },
      ],
    };
  },
});

// ---------- fu16: Fehler beim Umstellen finden ----------
interface Lea { f: string; nach: string; weg: Zeile[]; zeile: number; grund: string }
export const LEA: Lea[] = [
  {
    f: 'leistung', nach: 't', zeile: 3,
    weg: [{ l: 'P', r: '[F · s|t]', op: '| · t' }, { l: 'P · t', r: 'F · s', op: '| : P' }, { l: 't', r: '[P|F · s]' }],
    grund: 'Nach | : P steht P im Nenner: t = F · s : P. Lea hat den Kehrwert geschrieben.',
  },
  {
    f: 'mittel', nach: 'd_1', zeile: 3,
    weg: [{ l: 'd_m', r: '[d_1 + d_2|2]', op: '| · 2' }, { l: '2 · d_m', r: 'd_1 + d_2', op: '| − d_2' }, { l: 'd_1', r: '2 · d_m + d_2' }],
    grund: 'Mit | − d_2 steht links 2 · d_m − d_2. Lea hat + d_2 geschrieben.',
  },
  {
    f: 'rechteck', nach: 'b', zeile: 2,
    weg: [{ l: 'U', r: '2 · (l + b)', op: '| T' }, { l: 'U', r: '2 · l + b', op: '| − 2 · l' }, { l: 'b', r: 'U − 2 · l' }],
    grund: 'Beim Auflösen der Klammer wird jedes Glied mit 2 multipliziert: 2 · (l + b) = 2 · l + 2 · b. Lea hat die 2 beim b vergessen.',
  },
  {
    f: 'kreisflaeche', nach: 'd', zeile: 4,
    weg: [{ l: 'A', r: '[π · d²|4]', op: '| · 4' }, { l: '4 · A', r: 'π · d²', op: '| : π' }, { l: '[4 · A|π]', r: 'd²', op: '| √' }, { l: 'd', r: '[√[4 · A]|π]' }],
    grund: 'Die Wurzel gilt für den ganzen Bruch: d = √(4 · A : π). Lea hat sie nur über den Zähler gezogen.',
  },
  {
    f: 'lager', nach: 'l_2', zeile: 3,
    weg: [
      { l: 'F_B', r: '[F_1 · l_1 + F_2 · l_2|l]', op: '| · l' },
      { l: 'F_B · l', r: 'F_1 · l_1 + F_2 · l_2', op: '| : F_2' },
      { l: '[F_B · l|F_2]', r: 'F_1 · l_1 + l_2', op: '| − F_1 · l_1' },
      { l: 'l_2', r: '[F_B · l|F_2] − F_1 · l_1' },
    ],
    grund: 'Mit | : F_2 muss Lea jedes Glied teilen. Rechts steht dann F_1 · l_1 : F_2 + l_2. Lea hat nur F_2 · l_2 geteilt.',
  },
  {
    f: 'energie', nach: 'v', zeile: 4,
    weg: [{ l: 'W', r: '[m · v²|2]', op: '| · 2' }, { l: '2 · W', r: 'm · v²', op: '| : m' }, { l: '[2 · W|m]', r: 'v²', op: '| √' }, { l: 'v', r: '[2 · W|m]' }],
    grund: 'Lea hat | √ angeschrieben, aber die Wurzel nicht gezogen. Richtig: v = √(2 · W : m).',
  },
];
interface P16 extends PU { lea: number }
const leaVon = (p: P16) => LEA[p.lea];
const leaWeg = (p: P16, markiert = false) => leaVon(p).weg.map((z, i) => ({ ...z, nr: String(i + 1), falsch: markiert && i + 1 === leaVon(p).zeile }));
const leaWert = (p: P16) => auswerten(leaVon(p).weg[leaVon(p).weg.length - 1].r, p.w);

const fu16 = task<P16>({
  id: 'fu16', karte: 'umstellen', stufe: 2, familie: 'fehler', title: 'Fehler beim Umstellen finden', src: 'Kreativ',
  gen: () => {
    const lea = Math.floor(Math.random() * LEA.length), e = LEA[lea], def = formel(e.f);
    return { f: e.f, nach: e.nach, w: gegeben(def, e.nach, def.werte()), o: mische(4), lea };
  },
  draw: (p) => rechenweg(leaWeg(p), { titel: 'Umstellung von Lea', kopf: 'Lea:' }),
  text: (p) => `${defVon(p).lage}<br>Lea stellt ${grundHtml(defVon(p))} nach ${p.nach} um. Ihr Weg steht im Bild. a) In welcher Zeile steckt der Fehler? b) Berechne ${p.nach} richtig.<br>${gg(gegText(p), gesText(p))}`,
  asks: (p) => {
    const e = leaVon(p), n = e.weg.length;
    const why = (k: number) =>
      k === 1 ? 'Zeile 1 ist die Formel. Sie ist richtig abgeschrieben.'
        : k < e.zeile ? `Zeile ${k} stimmt: Der Schritt ${e.weg[k - 2].op} ist auf beiden Seiten richtig ausgeführt.`
          : `Zeile ${k} folgt richtig aus der Zeile davor. Der Fehler liegt weiter oben.`;
    const falsch: [string, string][] = Array.from({ length: n }, (_, i) => i + 1).filter((k) => k !== e.zeile).map((k) => [`Zeile ${k}`, why(k)]);
    return [wahl('a) Fehler in', p.o, `Zeile ${e.zeile}`, falsch), { k: `b) ${p.nach}`, unit: einheit(p), v: wert(p), d: stellenVon(p) }];
  },
  fehler: (p) => {
    const x = leaWert(p), v = wert(p);
    return Number.isFinite(x) && Math.abs(x - v) > Math.abs(v) * TOL ? [{ ask: 1, v: x, msg: 'Das ist das Resultat von Lea. Finde zuerst den Fehler und rechne dann richtig.' }] : [];
  },
  tipps: () => [
    'Prüfe jede Zeile: Hat Lea auf beiden Seiten genau dasselbe gemacht?',
    'Typische Fehler: Kehrwert, falsches Vorzeichen, Klammer nur halb aufgelöst, Wurzel nur über einem Teil.',
    'Stelle die Formel selbst um und vergleiche Zeile für Zeile.',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${grundHtml(defVon(p))}`,
    `Fehler in Zeile ${leaVon(p).zeile}: ${leaVon(p).grund}`,
    'Richtig:',
    ...wegHtml(umVon(p).weg),
    ...schluss(p).map(zeileHtml),
  ],
  loesungsbild: loesungsBild,
  erklaerung: (p) => ({
    schritte: [
      { cap: 'Prüfe jede Zeile: Hat Lea auf beiden Seiten genau dasselbe gemacht?', bild: () => rechenweg(leaWeg(p), { titel: 'Umstellung von Lea', kopf: 'Lea:' }) },
      { cap: `Fehler in Zeile ${leaVon(p).zeile} (rot umrandet): ${leaVon(p).grund}`, bild: () => rechenweg(leaWeg(p, true), { titel: 'Umstellung von Lea', kopf: 'Lea:' }) },
      ...waagenSchritte(umVon(p).weg, (s) => hervor(s, p.nach)),
      { cap: `Richtig umgestellt und eingesetzt: ${zeileHtml(schluss(p)[1])}. ${probe(p)}`, bild: () => loesungsBild(p) },
    ],
  }),
});

// ---------- fu15: Träger, Abstand l_2 gesucht ----------
const traegerBild = (p: PU) => {
  const w = p.w;
  return traeger(
    { l: w.l, loads: [{ x: w.l_1, F: w.F_1, lab: `F_1 = ${fmt(w.F_1)} N` }, { x: w.l_1 + (w.l - w.l_1) * 0.6, F: w.F_2, lab: `F_2 = ${fmt(w.F_2)} N` }] },
    { segs: [`l_1 = ${fmt(w.l_1)}`, null as unknown as string, null as unknown as string], ex: [w.l_1 + (w.l - w.l_1) * 0.6, 'l_2 = ?'], tot: `l = ${fmt(w.l)}`, RA: 'F_A', RB: `F_B = ${fmt(w.F_B, 1)} N` },
  );
};

export const UMSTELLEN: Task[] = [
  fu9,
  umstellAufgabe({ id: 'fu10', stufe: 1, title: 'Produkte umstellen', ids: ['umfang', 'hebel', 'rampe', 'zahnrad', 'vorschub', 'wirkleistung', 'ohm'], buch: 'umfang' }),
  umstellAufgabe({ id: 'fu11', stufe: 2, title: 'Summen und Klammern umstellen', ids: ['laenge', 'auflager', 'rechteck', 'kopfkreis', 'oberflaeche', 'waerme'] }),
  umstellAufgabe({ id: 'fu12', stufe: 2, title: 'Brüche umstellen', ids: ['leistung', 'geschwindigkeit', 'achsabstand', 'mittel'], buch: 'leistung' }),
  umstellAufgabe({ id: 'fu13', stufe: 3, title: 'Quadrat und Wurzel umstellen', ids: ['kreisflaeche', 'heizleistung', 'presse', 'energie'], buch: 'kreisflaeche' }),
  umstellAufgabe({ id: 'fu14', stufe: 3, title: 'Gesuchte Grösse in der Klammer', ids: ['parallel', 'teilung'], knobel: true }),
  umstellAufgabe({ id: 'fu15', stufe: 3, title: 'Abstand l_2 am Träger', ids: ['lager'], draw: traegerBild }),
  fu16,
];
