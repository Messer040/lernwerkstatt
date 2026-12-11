// Gemischte Schaltungen als Baum: Widerstand (R), Reihe (S), parallel (P), Schalter, Strommesser.
// Rechnen (Ersatzwiderstand) und schrittweise Vereinfachen wie im Buch (Rechenbuch Metall S. 141, Bild 2;
// Fachkunde Elektrotechnik S. 52, Bild 1). Gezeichnet wird in bilder.ts.
import { fmt } from '../../../core/zahl';

export interface Rx {
  t: 'R';
  /** Name mit Index nach «_», z. B. «R_3» oder «R_L» */
  n: string;
  /** Wert in der Einheit der Aufgabe (meist Ω) */
  v?: number;
  /** Text über dem Bauteil. Fehlt er, wird er aus v gebildet. '' = kein Text. */
  w?: string;
  /** Teilspannung unter dem Bauteil (blau), z. B. «U_3 = ?» */
  u?: string;
  /** Teilstrom über dem Bauteil (grün), z. B. «I_2» */
  i?: string;
  typ?: 'R' | 'lampe' | 'ersatz';
  /** im nächsten Schritt zusammengefasst (violett umrandet) */
  hl?: boolean;
  /** Schalter, der den Widerstand überbrückt (oben drüber gezeichnet, wie Buch 3.7.1 Bild 2) */
  sch?: string;
  schZu?: boolean;
}
export interface Gruppe {
  t: 'S' | 'P';
  k: El[];
  /** Spannung über der ganzen Gruppe (blau, unten) */
  u?: string;
}
export interface Schalter {
  t: 'Sch';
  n: string;
  zu?: boolean;
}
export interface Messer {
  t: 'A' | 'D';
}
export type El = Rx | Gruppe | Schalter | Messer;

export const R = (n: string, v?: number, o: Partial<Rx> = {}): Rx => ({ t: 'R', n, v, ...o });
export const S = (...k: El[]): Gruppe => ({ t: 'S', k });
export const P = (...k: El[]): Gruppe => ({ t: 'P', k });
export const Sch = (n: string, zu = false): Schalter => ({ t: 'Sch', n, zu });
/** Strommesser A */
export const AM: Messer = { t: 'A' };
/** Drahtbrücke */
export const DR: Messer = { t: 'D' };

const par2 = (a: number, b: number) => (a * b) / (a + b);
export const par = (...r: number[]) => (r.length === 2 ? par2(r[0], r[1]) : 1 / r.reduce((s, x) => s + 1 / x, 0));

/** Ersatzwiderstand. Geschlossener Schalter und Brücke = 0, offener Schalter = unendlich. */
export function ersatz(e: El): number {
  switch (e.t) {
    case 'R': return e.sch && e.schZu ? 0 : e.v ?? NaN;
    case 'A': case 'D': return 0;
    case 'Sch': return e.zu ? 0 : Infinity;
    case 'S': return e.k.reduce((s, x) => s + ersatz(x), 0);
    case 'P': {
      const r = e.k.map(ersatz).filter((x) => x !== Infinity);
      if (!r.length) return Infinity;
      if (r.some((x) => x === 0)) return 0;
      return 1 / r.reduce((s, x) => s + 1 / x, 0);
    }
  }
}

/** Index eines Namens: «R_34» → «34». */
const idx = (n: string) => n.split('_')[1] ?? n;
/** Name des Ersatzwiderstands aus den Teilnamen, Ziffern aufsteigend, Buchstaben danach (R_2 und R_L → R_2L). */
export function ersatzName(teile: string[]): string {
  const z = teile.flatMap((n) => idx(n).split(''));
  z.sort((a, b) => {
    const da = /\d/.test(a), db = /\d/.test(b);
    return da && db ? Number(a) - Number(b) : da ? -1 : db ? 1 : a.localeCompare(b);
  });
  return 'R_' + z.join('');
}

export interface Schritt {
  /** Schaltung vor dem Schritt, die betroffene Gruppe hervorgehoben */
  vorher: El;
  /** Schaltung nach dem Schritt, mit dem neuen Ersatzwiderstand */
  nachher: El;
  art: 'Reihe' | 'parallel';
  teile: Rx[];
  neu: Rx;
}

const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x));

/** Sucht die erste Gruppe, die nur noch aus Widerständen besteht (von innen nach aussen). */
function innerste(e: El, pfad: number[] = []): number[] | null {
  if (e.t !== 'S' && e.t !== 'P') return null;
  for (let i = 0; i < e.k.length; i++) {
    const p = innerste(e.k[i], [...pfad, i]);
    if (p) return p;
  }
  return e.k.every((x) => x.t === 'R') ? pfad : null;
}
function hole(e: El, pfad: number[]): El {
  return pfad.reduce((x, i) => (x as Gruppe).k[i], e);
}
function setze(e: El, pfad: number[], neu: El): El {
  if (!pfad.length) return neu;
  const g = kopie(e) as Gruppe;
  let x: Gruppe = g;
  for (const i of pfad.slice(0, -1)) x = x.k[i] as Gruppe;
  x.k[pfad[pfad.length - 1]] = neu;
  return glatt(g);
}
/** Reihe in Reihe zusammenziehen, Gruppen mit nur einem Teil auflösen. */
function glatt(e: El): El {
  if (e.t !== 'S' && e.t !== 'P') return e;
  const k = e.k.map(glatt).flatMap((x) => (x.t === e.t ? (x as Gruppe).k : [x]));
  return k.length === 1 ? k[0] : { ...e, k };
}
/** Ohne Werte (nur Namen), z. B. für Fragen nach dem Aufbau. */
export function ohneWert(e: El): El {
  if (e.t === 'R') return { ...e, w: '' };
  if (e.t === 'S' || e.t === 'P') return { ...e, k: e.k.map(ohneWert) };
  return e;
}
/** Ohne Beschriftungen von Strom und Spannung (für die Schrittbilder). */
export function blank(e: El): El {
  if (e.t === 'R') return { ...e, u: undefined, i: undefined, hl: undefined };
  if (e.t === 'S' || e.t === 'P') return { ...e, u: undefined, k: e.k.map(blank) };
  return e;
}

/**
 * Vereinfacht die Schaltung Schritt für Schritt, bis nur noch ein Widerstand übrig ist.
 * Nur für Schaltungen aus Widerständen. Der letzte Ersatzwiderstand heisst «R».
 */
export function vereinfache(netz: El, einheit = 'Ω'): Schritt[] {
  const out: Schritt[] = [];
  let e = glatt(blank(netz));
  for (let n = 0; n < 12 && e.t !== 'R'; n++) {
    const pfad = innerste(e);
    if (!pfad) break;
    const g = hole(e, pfad) as Gruppe;
    const teile = g.k as Rx[];
    const v = ersatz(g);
    const letzt = pfad.length === 0;
    const neu: Rx = { t: 'R', n: letzt ? 'R' : ersatzName(teile.map((x) => x.n)), v, w: einheit ? `${fmt(v)} ${einheit}` : '', typ: 'ersatz' };
    const hg: Gruppe = { ...g, k: teile.map((x) => ({ ...x, hl: true })) };
    out.push({ vorher: setze(e, pfad, hg), nachher: setze(e, pfad, neu), art: g.t === 'S' ? 'Reihe' : 'parallel', teile, neu });
    e = setze(e, pfad, neu);
  }
  return out;
}

/** Formel eines Schritts ohne Zahlen, z. B. «R_34 = R_3 + R_4». */
export function schrittFormel(s: Schritt): string {
  const n = s.teile.map((x) => x.n);
  if (s.art === 'Reihe') return `${s.neu.n} = ${n.join(' + ')}`;
  if (n.length === 2) return `${s.neu.n} = ${n[0]} · ${n[1]} : (${n[0]} + ${n[1]})`;
  return `1 : ${s.neu.n} = ${n.map((x) => '1 : ' + x).join(' + ')}`;
}

/** Ganzer Schritt mit Zahlen, z. B. «R_34 = R_3 + R_4 = 10 Ω + 30 Ω = 40 Ω». */
export function schrittText(s: Schritt, einheit = 'Ω'): string {
  const w = s.teile.map((x) => `${fmt(x.v ?? NaN)} ${einheit}`);
  const erg = `${fmt(s.neu.v ?? NaN)} ${einheit}`;
  if (s.art === 'Reihe') return `${schrittFormel(s)} = ${w.join(' + ')} = ${erg}`;
  if (w.length === 2) return `${schrittFormel(s)} = ${w[0]} · ${w[1]} : (${w[0]} + ${w[1]}) = ${erg}`;
  return `${schrittFormel(s)} = ${w.map((x) => '1 : ' + x).join(' + ')} → ${s.neu.n} = ${erg}`;
}
