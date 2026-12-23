// Aus einer Liste von Bauteilen eine Teilfrage «Schaltplan verbinden» bauen. Anleitung: docs/SCHALTPLAN.md.
import { blatt } from '../../../core/draw/svg';
import type { Klemme, Leitung, Platz, SchaltplanAsk } from '../../../core/types';
import { fuehre, gestrichelt, netze } from '../../../core/schaltplan';
import { zeichneLeitungen } from '../../../core/ui/schaltplan';
import { C } from '../../../core/draw/svg';
import { Anlage, grundstellung, probelauf, stoerungen, type Fall, type Schritt } from './sim';
import { flaechen, klemmenVon, leererPlatz, zeichneTeil, type Bildzustand, type Teil } from './teile';

type Aenderung = Partial<Record<string, unknown>>;
/** Leerer Platz: Der Lernende wählt, welches Bauteil hineinkommt. aendert = Felder des Bauteils, die diese Option setzt. */
export interface PlatzDef {
  /** id (oder Name) des Bauteils */
  teil: string;
  name: string;
  optionen: { id: string; label: string; aendert: Aenderung; msg?: string }[];
  richtig: string | string[];
  warum: string;
}
export interface PlanDef {
  k?: string;
  hoehe: number;
  titel?: string;
  teile: Teil[];
  /** Schon gezeichnete Leitungen, z. B. '–QM1.4 > –MM1.A' */
  fest?: string[];
  /** Gesuchte Leitungen, optional mit Begründung: ['–SJ1.2 > –QM1.L', 'Das Signal schaltet das Stellglied.'] */
  soll: (string | [string, string])[];
  faelle: Fall[];
  plaetze?: PlatzDef[];
  punkte?: number;
}

const idVon = (t: Teil) => ('id' in t && t.id ? t.id : 'n' in t ? t.n : '');
export const leitung = (s: string): Leitung => { const [a, b] = s.split('>').map((x) => x.trim()); if (!a || !b) throw new Error(`Leitung «${s}»: Form ist 'a > b'`); return [a, b]; };

/** Bauteile mit den gewählten Optionen. */
export function eingesetzt(d: PlanDef, wahl: Record<string, string>): Teil[] {
  return d.teile.map((t) => {
    const p = d.plaetze?.find((x) => x.teil === idVon(t)), o = p?.optionen.find((x) => x.id === wahl[p.teil]);
    return o ? ({ ...t, ...o.aendert } as Teil) : t;
  });
}

/**
 * Signalventile in Reihe (–SJ1 → –BG1) und Rückführungen vom Stellglied auf ein Signalventil sind Steuerleitungen, also gestrichelt.
 * Versorgt die Leitung auch ein Stellglied (Hauptventil), bleibt sie voll.
 */
function steuerleitungen(d: PlanDef, klemmen: Klemme[], alle: Leitung[]) {
  const netz = netze([], alle), im = (n?: string) => [...netz].filter(([, x]) => x === n).map(([k]) => k);
  const stell = new Set(d.teile.flatMap((t) => (t.t === 'ventil' && [t.links, t.rechts].some((x) => x === 'pneu' || x === 'magnet') ? [`${idVon(t)}.1`] : [])));
  for (const t of d.teile) if (t.t === 'ventil') {
    const k = klemmen.find((x) => x.id === `${idVon(t)}.1`), mit = im(netz.get(`${idVon(t)}.1`));
    if (k && !stell.has(k.id) && mit.length > 1 && !mit.some((x) => x === 'P' || stell.has(x))) k.art = 'steuer';
    // Ausgang eines Signalventils auf einen Steueranschluss
    const aus = klemmen.find((x) => x.id === `${idVon(t)}.2`), zu = im(netz.get(`${idVon(t)}.2`));
    if (aus && !stell.has(k?.id ?? '') && zu.some((x) => klemmen.find((y) => y.id === x)?.art === 'steuer') && !zu.some((x) => stell.has(x) || /^–MM/.test(x))) aus.art = 'steuer';
  }
}

export function schaltplan(d: PlanDef): SchaltplanAsk {
  const klemmen = d.teile.flatMap(klemmenVon), sperr = d.teile.flatMap((t) => flaechen(t).sperr), weich = d.teile.flatMap((t) => flaechen(t).weich);
  const ids = new Set(klemmen.map((k) => k.id));
  const fest = (d.fest ?? []).map(leitung), soll = d.soll.map((x) => leitung(typeof x === 'string' ? x : x[0]));
  [...fest, ...soll].flat().forEach((i) => { if (!ids.has(i)) throw new Error(`Anschluss «${i}» gibt es nicht. Vorhanden: ${[...ids].join(', ')}`); });
  steuerleitungen(d, klemmen, [...fest, ...soll]);
  const plaetze: Platz[] = (d.plaetze ?? []).map((p) => ({ id: p.teil, name: p.name, warum: p.warum, richtig: [p.richtig].flat(), optionen: p.optionen.map(({ id, label, msg }) => ({ id, label, msg })) }));
  let ruhe: ReturnType<typeof grundstellung> | undefined, gut: boolean[] | undefined;
  const a: SchaltplanAsk = {
    kind: 'schaltplan', k: d.k ?? 'Leitungen verbinden', klemmen, sperr, weich, fest, soll, punkte: d.punkte,
    warum: d.soll.map((x) => (typeof x === 'string' ? '' : x[1])),
    ...(plaetze.length ? { plaetze } : {}),
    basis: (wahl = {}) => {
      const s = blatt(d.hoehe, d.titel ?? 'Schaltplan');
      zeichneLeitungen(s, a, fest, 0, () => C.INK);
      const teile = eingesetzt(d, wahl);
      d.teile.forEach((t, i) => (plaetze.some((p) => p.id === idVon(t)) && !wahl[idVon(t)] ? leererPlatz(s, t) : zeichneTeil(s, teile[i])));
      return s;
    },
    probe: (leitungen, wahl) => {
      const teile = eingesetzt(d, wahl), muster: [Teil[], Leitung[], Fall[]] = [eingesetzt(d, richtigeWahl(d)), [...fest, ...soll], d.faelle];
      const r = probelauf(teile, leitungen, d.faelle, (ruhe ??= grundstellung(...muster)));
      if (!r.ok) return r;
      const quer = arbeitsluft(teile, leitungen), darf = new Set(arbeitsluft(muster[0], muster[1]).map((y) => y.id)), q = quer.find((y) => !darf.has(y.id));
      if (q) return { ok: false, zeilen: [...r.zeilen, { text: q.text, ok: false }] };
      const zu = ueberbrueckt(teile, leitungen), zuDarf = new Set(ueberbrueckt(muster[0], muster[1])), b = zu.find((y) => !zuDarf.has(y));
      if (b) return { ok: false, zeilen: [...r.zeilen, { text: `${b} ist überbrückt. Beide Anschlüsse sind direkt verbunden, das Bauteil hat so keine Wirkung.`, ok: false }] };
      // Kurzschluss oder Luftverlust, den die Fälle nicht zeigen (z. B. nur beim Halten), ist immer ein Fehler
      gut ??= stoerungen(...muster).map((x) => !x.st);
      const x = stoerungen(teile, leitungen, d.faelle).find((y, k) => y.st && gut![k]);
      return x ? { ok: false, zeilen: [...r.zeilen, { text: `${x.text}. ${x.st}`, ok: false }] } : r;
    },
  };
  return a;
}

/** Kontakte und Verbraucher, deren beide Anschlüsse direkt verbunden sind. Der Ablauf kann trotzdem stimmen, der Plan ist aber falsch. */
export function ueberbrueckt(teile: Teil[], leitungen: Leitung[]): string[] {
  const netz = netze([], leitungen);
  return teile.flatMap((t) => { const n = t.t === 'kontakt' || t.t === 'last' ? netz.get(`${idVon(t)}.o`) : undefined; return n !== undefined && n === netz.get(`${idVon(t)}.u`) && 'n' in t ? [`${t.n}${t.t === 'kontakt' && t.nr ? ` (${t.nr.join('–')})` : ''}`] : []; });
}

/**
 * Zylinderanschlüsse, die ihre Luft nicht vom Stellglied bekommen: dauernd von der Druckquelle oder über eine dünne Steuerleitung.
 * Das bewegt den Zylinder in der Simulation zwar richtig, ist aber kein brauchbarer Plan.
 */
export function arbeitsluft(teile: Teil[], leitungen: Leitung[]): { id: string; text: string }[] {
  const drosseln: Leitung[] = teile.flatMap((t): Leitung[] => (t.t === 'drossel' ? [[`${idVon(t)}.o`, `${idVon(t)}.u`]] : []));
  const netz = netze([], [...leitungen, ...drosseln]);
  const ventile = teile.filter((t) => t.t === 'ventil');
  const stell = ventile.filter((t) => [t.links, t.rechts].some((x) => x === 'pneu' || x === 'magnet'));
  // Steueranschlüsse und Ausgänge der Signalventile (nur wenn es ein Stellglied gibt)
  const steuer = stell.length ? [...stell.flatMap((t) => [`${idVon(t)}.L`, `${idVon(t)}.R`]), ...ventile.filter((t) => !stell.includes(t)).map((t) => `${idVon(t)}.2`)] : [];
  return teile.flatMap((t) => (t.t === 'zyl' ? ['A', 'B'].flatMap((k) => {
    const id = `${t.n}.${k}`, n = netz.get(id), wo = t.ew ? t.n : `${t.n} ${k === 'A' ? 'Kolbenseite' : 'Stangenseite'}`;
    if (n === undefined) return [];
    if (netz.get('P') === n) return [{ id, text: `${wo} hängt dauernd an der Druckquelle. Der Zylinder hat so weniger Kraft. Er gehört an einen Ausgang des Ventils.` }];
    return steuer.some((x) => netz.get(x) === n) ? [{ id, text: `${wo} hängt an einer Steuerleitung. Die Luft für den Zylinder muss vom Stellglied kommen, das Signalventil ist dafür zu klein.` }] : [];
  }) : []));
}

const richtigeWahl = (d: PlanDef) => Object.fromEntries((d.plaetze ?? []).map((p) => [p.teil, [p.richtig].flat()[0]]));

/**
 * Fertiger Plan in einem Zustand: unter Druck bzw. an 24 V = orange. Für Bild-Erklärungen und Lesen-Aufgaben.
 * schritte: was vorher passiert ist. vorZeit: nach dem letzten Schritt anhalten, solange die Zeitrelais noch laufen.
 */
export function zustandsbild(d: PlanDef, schritte: Schritt[] = [], o: { titel?: string; start?: Record<string, 0 | 1>; ohneFarbe?: boolean; vorZeit?: boolean } = {}): SVGSVGElement {
  const a = schaltplan(d), teile = eingesetzt(d, richtigeWahl(d)), alle = [...(a.fest ?? []), ...a.soll];
  const an = new Anlage(teile, alle, o.start);
  an.laufe();
  schritte.forEach((s, i) => an.schritt(s, !!o.vorZeit && i === schritte.length - 1));
  const s = blatt(d.hoehe, o.titel ?? d.titel ?? 'Schaltplan');
  const heiss = (i: number) => !o.ohneFarbe && an.z.druck.has(alle[i][0]);
  zeichneLeitungen(s, a, alle, 0, (i) => (heiss(i) ? C.V : C.INK), 2.4);
  const bg = new Set<string>([...an.z.gedrueckt, ...an.z.relais]);
  for (const t of teile) if (t.t === 'zyl' && t.bg) { const p = an.z.zyl.get(t.n); if (p === 0 || p === 1) bg.add(t.bg[p] ?? ''); }
  const z: Bildzustand = { zyl: Object.fromEntries(an.z.zyl), ventil: Object.fromEntries(an.z.ventil), betaetigt: bg, last: an.z.last };
  teile.forEach((t) => zeichneTeil(s, t, z));
  return s;
}
/** Fertiger Plan in Grundstellung, schwarz (zum Lesen). */
export const planBild = (d: PlanDef, titel?: string) => {
  const a = schaltplan(d), s = blatt(d.hoehe, titel ?? d.titel ?? 'Schaltplan');
  zeichneLeitungen(s, a, [...(a.fest ?? []), ...a.soll], 0, () => C.INK);
  eingesetzt(d, richtigeWahl(d)).forEach((t) => zeichneTeil(s, t));
  return s;
};
export { fuehre, gestrichelt, richtigeWahl };
