// Antworten prüfen und passende Rückmeldung finden.
import type { Ask, ChoiceAsk, Fehler, NumAsk, PfeileAsk, RahmenAsk, SetzenAsk, Task } from './types';
import { parseZahl } from './zahl';

export const TOL = 0.015;
/** Relative Toleranz für exakte Antworten: fängt nur Rundungsrauschen der Gleitkommazahl ab. */
export const TOL_EXAKT = 1e-9;

/** Wirksame relative Toleranz einer Zahlenantwort. */
export const tolVon = (a: NumAsk): number => (a.exakt ? TOL_EXAKT : a.tol ?? TOL);

/** Zahlenantwort, die nur genau gilt (Anzahl, Umwandlung, Koordinate …). Musterlösung ohne Nachkommastellen, falls ganzzahlig. */
export const exaktNum = (a: NumAsk): NumAsk => ({ ...a, exakt: true, ...(Number.isInteger(a.v) && a.d === undefined ? { d: 0 } : {}) });

const istNum = (a: Ask): a is NumAsk => a.kind === undefined || a.kind === 'num';

/**
 * Alle ganzzahligen Zahlenantworten einer Aufgabe exakt prüfen (Teilfragen mit eigener tol bleiben).
 * Nur für Aufgaben, deren ganze Zahlen immer genau gemeint sind (Zählen, Umwandeln, Kürzen).
 * Mit nur = [0, 2] nur diese Teilfragen.
 */
export const exaktGanz = <P>(t: Task<P>, nur?: number[]): Task<P> => ({
  ...t,
  asks: (p) => t.asks(p).map((a, i) => (istNum(a) && a.tol === undefined && Number.isInteger(a.v) && (!nur || nur.includes(i)) ? exaktNum(a) : a)),
});

/** Ein bewertetes Element für die Punkteliste. p kann negativ sein (Abzug). */
export interface Teil {
  /** HTML */
  name: string;
  p: number;
  max: number;
  /** Erklärung, erst nach dem Abschluss sichtbar (verrät die Lösung) */
  warum?: string;
}

/** teile = Punkteliste der Teilfrage (Teilpunkte wie an der Prüfung). Ohne teile gilt: richtig = 1 P, sonst 0. */
export type Urteil =
  | { ok: true; msg?: string; teile?: Teil[] }
  | { ok: false; leer?: boolean; msg?: string; teile?: Teil[] };

const nah = (x: number, v: number, tol: number) =>
  v === 0 ? Math.abs(x) < 1e-6 : Math.abs(x - v) <= Math.abs(v) * tol;

export const isChoice = (a: Ask): a is ChoiceAsk => a.kind === 'choice';
export const isRahmen = (a: Ask): a is RahmenAsk => a.kind === 'rahmen';
export const isSetzen = (a: Ask): a is SetzenAsk => a.kind === 'setzen';
export const isPfeile = (a: Ask): a is PfeileAsk => a.kind === 'pfeile';

/** Richtige Wahl aller Stellen (für Lösung und Tests). Gruppen, die nicht gelten, bleiben null. */
export const pfeileLoesung = (a: PfeileAsk): (number | null)[][] =>
  a.stellen.map((s) => s.gruppen.map((g) => (g.nurWenn !== undefined && s.gruppen[g.nurWenn].richtig === 0 ? null : g.richtig)));

/** Prüft gesetzte Kraftpfeile. wahl[stelle][gruppe] = Index der Option oder null. */
export function pruefePfeile(wahl: (number | null)[][], a: PfeileAsk): Urteil {
  if (wahl.every((w) => w.every((x) => x === null))) return { ok: false, leer: true, msg: 'Tippe zuerst eine Stelle im Bild an und wähle die Pfeile.' };
  const m: string[] = [];
  a.stellen.forEach((s, i) => {
    const w = wahl[i] ?? [];
    const fehlt: string[] = [];
    s.gruppen.forEach((g, j) => {
      if (g.nurWenn !== undefined) {
        // gilt nur, wenn die übergeordnete Gruppe einen Pfeil hat (richtig und gewählt)
        if (s.gruppen[g.nurWenn].richtig === 0 || !w[g.nurWenn]) return;
      }
      const x = w[j] ?? null;
      if (x === null) fehlt.push(g.k);
      else if (x !== g.richtig) m.push(`${s.name}, ${g.k}: ${g.msg?.[x] ?? 'Das passt nicht.'}`);
    });
    if (fehlt.length) m.push(`${s.name}: ${fehlt.join(', ')} fehlt noch.`);
  });
  const teile: Teil[] = a.stellen.flatMap((s, i) => s.gruppen.flatMap((g, j) => {
    if (g.nurWenn !== undefined && s.gruppen[g.nurWenn].richtig === 0) return [];
    return [{ name: `${s.name}, ${g.k}`, p: wahl[i]?.[j] === g.richtig ? 1 : 0, max: 1 }];
  }));
  return m.length ? { ok: false, msg: m.join('<br>'), teile } : { ok: true, teile };
}

/** Prüft eine Zahlenantwort. fehler = typische Fehlwerte für genau diese Teilfrage. */
export function pruefeZahl(eingabe: string, a: NumAsk, fehler: Fehler[] = []): Urteil {
  const x = parseZahl(eingabe);
  if (eingabe.trim() === '') return { ok: false, leer: true, msg: 'Noch keine Zahl eingegeben.' };
  if (isNaN(x)) return { ok: false, msg: 'Das ist keine Zahl. Beispiel: 12,5' };
  const tol = tolVon(a);
  if (nah(x, a.v, tol)) return { ok: true };
  const f = fehler.find((e) => nah(x, e.v, tol));
  if (f) return { ok: false, msg: f.msg };
  // Einheitenfehler: Faktor 1000 daneben
  for (const k of [1000, 0.001, 1e6, 1e-6]) {
    if (nah(x, a.v * k, tol))
      return { ok: false, msg: `Die Grössenordnung stimmt nicht. Prüfe die Einheiten. Gefragt ist ${a.unit}.` };
  }
  if (nah(-x, a.v, tol)) return { ok: false, msg: 'Der Betrag stimmt, aber das Vorzeichen nicht.' };
  return { ok: false };
}

export function pruefeAuswahl(i: number | null, a: ChoiceAsk): Urteil {
  if (i === null) return { ok: false, leer: true, msg: 'Noch nichts ausgewählt.' };
  if (i === a.a) return { ok: true };
  return { ok: false, msg: a.why?.[i] };
}

/** Nur die genannten Teilfragen exakt prüfen (Index in asks()), auch wenn sie eine eigene tol haben. */
export const exaktBei = <P>(t: Task<P>, nur: number[]): Task<P> => ({
  ...t,
  asks: (p) => t.asks(p).map((a, i) => (istNum(a) && nur.includes(i) ? exaktNum(a) : a)),
});
