// Grafcet im Code (Paket P53, 12.12.2026): Aufbau aus Blöcken, Schrittentwicklung nach DIN EN 60848, kleine Anlage mit Zylindern.
// Quellen: Tabellenbuch Metall S. 440–445 (Symbole, Aktionen, Verzweigungen), S. 435 (Funktionsdiagramm = Weg-Schritt-Diagramm),
// Fachkunde Metall S. 570–576 (Strukturteil, Wirkungsteil, Schrittvariable, Beispiele Hubeinrichtung, Förderanlage, Reinigungsanlage).
// Schreibweise der Bedingungen wie Tabellenbuch: * = UND, + = ODER, Überstrich = NICHT (Fachkunde: · für UND).
//
// Regeln der Schrittentwicklung (im Code umgesetzt):
//  1. Beim Start sind die Anfangsschritte aktiv.
//  2. Eine Transition ist freigegeben, wenn alle Schritte direkt davor aktiv sind.
//  3. Sie schaltet, wenn sie freigegeben ist UND ihre Bedingung erfüllt ist: Schritte davor werden inaktiv, Schritte danach aktiv.
//  4. Mehrere schaltbare Transitionen schalten gleichzeitig.
//  5. Ist die Bedingung eines neuen Schritts sofort erfüllt, schaltet es gleich weiter (Schritt wird nur durchlaufen).
import { eingaenge, schreibe, wert, type Ausdruck, type Belegung, type Bit } from '../logik/logik';

// ---------- Bausteine ----------
/** Übergangsbedingung: Boole'scher Ausdruck, Zeit (4s/X8 oder 2s/–BG4) oder immer erfüllt (1). */
export type Bed =
  | { t: 'x'; x: Ausdruck }
  | { t: 'zeit'; s: number; ref: string }
  | { t: 'eins' };

/** Aktionsarten wie TB S. 442–443. */
export type AktArt =
  | 'k' // kontinuierlich wirkend
  | 'kb' // kontinuierlich mit Zuweisungsbedingung (–BG5)
  | 'verz' // mit Verzögerung 4s/X9
  | 'begr' // mit Zeitbegrenzung 4s/X11 (Überstrich)
  | 'einaus' // zeitabhängige Zuweisungsbedingung 2s/–BG7/5s
  | 'akt' // gespeichert bei Aktivierung
  | 'deakt' // gespeichert bei Deaktivierung
  | 'ereignis' // gespeichert bei Ereignis (Fähnchen)
  | 'zverz'; // gespeichert mit Zeitverzögerung (Fähnchen, 10s/X12)

export interface Aktion {
  /** Variable, z. B. «–MM1», «–QM1-14», «–MB1», «C» */
  v: string;
  art: AktArt;
  /** gespeichert: zugewiesener Wert (1, 0 oder +1 für Zähler C:=C+1) */
  wert?: 0 | 1 | '+1';
  /** Signal der Zuweisungsbedingung oder des Ereignisses */
  sig?: string;
  /** Zuweisungsbedingung negiert (Öffner, Überstrich) */
  neg?: boolean;
  /** Zeit in s (Verzögerung, Begrenzung, Einschaltverzögerung) */
  t?: number;
  /** Ausschaltverzögerung in s (nur 'einaus') */
  t2?: number;
  /** Text im Aktionsfeld nach der Variablen, z. B. «Zyl. ausf.» */
  zusatz?: string;
}

export interface Schritt { n: string; init?: boolean; akt: Aktion[] }
export interface Trans { n: string; bed: Bed; von: string[]; nach: string[]; text?: string }

/** Blöcke zum Aufbauen und Zeichnen: Schritt, Transition, alternative oder parallele Verzweigung. */
export type Block =
  | { t: 's'; s: Schritt }
  | { t: 't'; bed: Bed; n?: string; text?: string }
  | { t: 'alt' | 'par'; zw: Block[][] };

export interface Grafcet { bloecke: Block[]; schritte: Schritt[]; trans: Trans[] }

export const S = (n: string | number, akt: Aktion[] = [], init = false): Block => ({ t: 's', s: { n: String(n), akt, init } });
export const T = (bed: Bed, text?: string): Block => ({ t: 't', bed, text });
export const ALT = (...zw: Block[][]): Block => ({ t: 'alt', zw });
export const PAR = (...zw: Block[][]): Block => ({ t: 'par', zw });
export const bx = (x: Ausdruck): Bed => ({ t: 'x', x });
export const bz = (s: number, ref: string): Bed => ({ t: 'zeit', s, ref });
export const EINS: Bed = { t: 'eins' };
export const k = (v: string, zusatz?: string): Aktion => ({ v, art: 'k', ...(zusatz ? { zusatz } : {}) });
export const setze = (v: string, w: 0 | 1 | '+1', art: 'akt' | 'deakt' = 'akt'): Aktion => ({ v, art, wert: w });

/** Transitionen ohne Namen der Reihe nach 1, 2, 3 … nennen (gleiche Reihenfolge wie baue). */
export function nummeriere(bl: Block[], z = { n: 0 }): Block[] {
  for (const b of bl) {
    if (b.t === 't') { z.n++; if (!b.n) b.n = String(z.n); }
    else if (b.t === 'alt' || b.t === 'par') b.zw.forEach((w) => nummeriere(w, z));
  }
  return bl;
}

/**
 * Baut aus der Blockliste Schritte und Transitionen (mit Vorgängern und Nachfolgern).
 * Die letzte Transition führt zum Anfangsschritt zurück (Rückführung). Transitionen werden 1, 2, 3 … nummeriert.
 */
export function baue(bloecke: Block[]): Grafcet {
  const schritte: Schritt[] = [], trans: Trans[] = [];
  type Lage = { art: 's'; s: string[] } | { art: 't'; t: Trans[] };
  const lauf = (bl: Block[], ein: Lage): Lage => {
    let l = ein;
    for (const b of bl) {
      if (b.t === 's') {
        if (l.art !== 't') throw new Error(`Schritt ${b.s.n} ohne Transition davor`);
        schritte.push(b.s);
        l.t.forEach((t) => t.nach.push(b.s.n));
        l = { art: 's', s: [b.s.n] };
      } else if (b.t === 't') {
        if (l.art !== 's') throw new Error('zwei Transitionen hintereinander');
        const t: Trans = { n: b.n ?? String(trans.length + 1), bed: b.bed, von: [...l.s], nach: [], text: b.text };
        trans.push(t);
        l = { art: 't', t: [t] };
      } else if (b.t === 'alt') {
        if (l.art !== 's' || l.s.length !== 1) throw new Error('Alternative Verzweigung nur nach einem Schritt');
        const aus = b.zw.map((z) => lauf(z, l));
        if (aus.some((a) => a.art !== 't')) throw new Error('Alternativer Zweig muss mit einer Transition enden');
        l = { art: 't', t: aus.flatMap((a) => (a.art === 't' ? a.t : [])) };
      } else {
        if (l.art !== 't' || l.t.length !== 1) throw new Error('Parallele Verzweigung nur nach einer Transition');
        const aus = b.zw.map((z) => lauf(z, l));
        if (aus.some((a) => a.art !== 's')) throw new Error('Paralleler Zweig muss mit einem Schritt enden');
        l = { art: 's', s: aus.flatMap((a) => (a.art === 's' ? a.s : [])) };
      }
    }
    return l;
  };
  nummeriere(bloecke);
  const erst = bloecke[0];
  if (erst?.t !== 's') throw new Error('Grafcet beginnt mit dem Anfangsschritt');
  const ende = lauf(bloecke.slice(1), lauf([erst], { art: 't', t: [] }));
  if (ende.art !== 't') throw new Error('Grafcet endet mit der Transition der Rückführung');
  ende.t.forEach((t) => t.nach.push(erst.s.n));
  return { bloecke, schritte, trans };
}

// ---------- Schrittentwicklung ----------
/** Zeit in Zehntelsekunden (ganze Zahlen, keine Rundungsfehler). */
const TICK = 10;

export interface Zustand {
  aktiv: Set<string>;
  /** Zeit seit Aktivierung je aktivem Schritt (Zehntelsekunden) */
  seit: Record<string, number>;
  /** Zeit, seit ein Eingang 1 ist (Zehntelsekunden) */
  hoch: Record<string, number>;
  /** gespeicherte Variablen (gespeichert wirkende Aktionen) */
  sp: Record<string, number>;
  /** geschaltete Transitionen (Namen, in der Reihenfolge) */
  geschaltet: string[];
  /** Eingänge zuletzt (für Flanken) */
  vorher: Belegung;
  /** laufende Zeit (Zehntelsekunden) */
  zeit: number;
}

const voll = (x: Ausdruck, b: Belegung): Belegung => {
  const r: Belegung = {};
  for (const n of eingaenge(x)) r[n] = (b[n] ?? 0) as Bit;
  return r;
};
/** Wert eines Ausdrucks; fehlende Eingänge gelten als 0. */
export const wertSicher = (x: Ausdruck, b: Belegung): Bit => wert(x, voll(x, b));

/** Schrittvariable Xn = 1, wenn Schritt n aktiv ist. */
export const X = (z: Zustand, n: string): Bit => (z.aktiv.has(n) ? 1 : 0);

export function freigegeben(t: Trans, z: Zustand): boolean {
  return t.von.every((s) => z.aktiv.has(s));
}
export function erfuellt(t: Trans, z: Zustand, ein: Belegung): boolean {
  const b = t.bed;
  if (b.t === 'eins') return true;
  if (b.t === 'x') return wertSicher(b.x, { ...ein, ...schrittVars(z) }) === 1;
  if (b.ref.startsWith('X')) return z.aktiv.has(b.ref.slice(1)) && (z.seit[b.ref.slice(1)] ?? 0) >= b.s * TICK;
  return (ein[b.ref] ?? 0) === 1 && (z.hoch[b.ref] ?? 0) >= b.s * TICK;
}
const schrittVars = (z: Zustand): Belegung => {
  const r: Belegung = {};
  z.aktiv.forEach((s) => { r[`X${s}`] = 1; });
  return r;
};

/** Gespeichert wirkende Aktion ausführen. */
function speichere(z: Zustand, a: Aktion) {
  if (a.wert === '+1') z.sp[a.v] = (z.sp[a.v] ?? 0) + 1;
  else z.sp[a.v] = a.wert ?? 1;
}

/** Startzustand: Anfangsschritte aktiv, ihre Aktionen bei Aktivierung ausgeführt. */
export function start(g: Grafcet, sp: Record<string, number> = {}): Zustand {
  const z: Zustand = { aktiv: new Set(), seit: {}, hoch: {}, sp: { ...sp }, geschaltet: [], vorher: {}, zeit: 0 };
  for (const s of g.schritte.filter((x) => x.init)) {
    z.aktiv.add(s.n); z.seit[s.n] = 0;
    s.akt.filter((a) => a.art === 'akt').forEach((a) => speichere(z, a));
  }
  return z;
}

const schritt = (g: Grafcet, n: string) => g.schritte.find((s) => s.n === n)!;

/** Alle schaltbaren Transitionen schalten, bis nichts mehr schaltet (höchstens 20 Runden). Gibt die geschalteten Transitionen zurück. */
export function entwickle(g: Grafcet, z: Zustand, ein: Belegung): string[] {
  const alle: string[] = [];
  // Ereignisse (steigende Flanke) in aktiven Schritten
  for (const n of z.aktiv) for (const a of schritt(g, n).akt) {
    if (a.art === 'ereignis' && a.sig && (ein[a.sig] ?? 0) === 1 && (z.vorher[a.sig] ?? 0) === 0) speichere(z, a);
  }
  for (let runde = 0; runde < 20; runde++) {
    const feuer = g.trans.filter((t) => freigegeben(t, z) && erfuellt(t, z, ein));
    if (!feuer.length) break;
    const weg = new Set(feuer.flatMap((t) => t.von)), neu = new Set(feuer.flatMap((t) => t.nach));
    for (const n of weg) if (!neu.has(n)) {
      z.aktiv.delete(n); delete z.seit[n];
      schritt(g, n).akt.filter((a) => a.art === 'deakt').forEach((a) => speichere(z, a));
    }
    for (const n of neu) {
      z.aktiv.add(n); z.seit[n] = 0;
      schritt(g, n).akt.filter((a) => a.art === 'akt').forEach((a) => speichere(z, a));
    }
    feuer.forEach((t) => { alle.push(t.n); z.geschaltet.push(t.n); });
  }
  z.vorher = { ...ein };
  return alle;
}

/** Zeit vergeht (dt in s) bei gleichbleibenden Eingängen. Zeitbedingungen werden laufend geprüft. */
export function warte(g: Grafcet, z: Zustand, ein: Belegung, dt: number) {
  const n = Math.round(dt * TICK);
  for (let i = 0; i < n; i++) tick(g, z, ein);
}
function tick(g: Grafcet, z: Zustand, ein: Belegung) {
  z.zeit++;
  for (const s of z.aktiv) z.seit[s] = (z.seit[s] ?? 0) + 1;
  for (const [e, v] of Object.entries(ein)) z.hoch[e] = v ? ((z.vorher[e] ?? 0) ? (z.hoch[e] ?? 0) + 1 : 0) : 0;
  // gespeichert mit Zeitverzögerung
  for (const nm of z.aktiv) for (const a of schritt(g, nm).akt) {
    if (a.art === 'zverz' && z.seit[nm] === (a.t ?? 0) * TICK) speichere(z, a);
  }
  entwickle(g, z, ein);
}

/** Ein Ereignis: Eingänge setzen, Grafcet entwickeln, danach optional Zeit vergehen lassen. */
export function ereignis(g: Grafcet, z: Zustand, ein: Belegung, dt = 0): string[] {
  for (const [e, v] of Object.entries(ein)) if (!v) z.hoch[e] = 0;
  const r = entwickle(g, z, ein);
  if (dt) warte(g, z, ein, dt);
  return r;
}

/** Werte der Aktionsvariablen im aktuellen Zustand (kontinuierlich und gespeichert). */
export function ausgaenge(g: Grafcet, z: Zustand, ein: Belegung = {}): Record<string, number> {
  const r: Record<string, number> = { ...z.sp };
  const alle = g.schritte.flatMap((s) => s.akt.filter((a) => !GESPEICHERT.includes(a.art)).map((a) => a.v));
  alle.forEach((v) => { if (!(v in r)) r[v] = 0; });
  for (const n of z.aktiv) for (const a of schritt(g, n).akt) {
    const t = (z.seit[n] ?? 0) / TICK;
    let an = false;
    if (a.art === 'k') an = true;
    else if (a.art === 'kb') an = ((ein[a.sig!] ?? 0) === 1) !== !!a.neg;
    else if (a.art === 'verz') an = t >= (a.t ?? 0);
    else if (a.art === 'begr') an = t < (a.t ?? 0);
    if (an) r[a.v] = 1;
  }
  return r;
}
export const GESPEICHERT: AktArt[] = ['akt', 'deakt', 'ereignis', 'zverz'];
export const gespeichert = (a: AktArt) => GESPEICHERT.includes(a);

/** Aktive Schritte sortiert (Zahlen zuerst, dann 3A, 3B). */
export const aktivListe = (z: Zustand) => [...z.aktiv].sort((a, b) => parseInt(a) - parseInt(b) || a.localeCompare(b));

// ---------- Zeitverhalten von Aktionen (TB S. 442) ----------
/** Wie lange (s) ist die Aktion an, wenn der Schritt T s aktiv ist? verz: 4s/X9, begr: 4s/X11 (Überstrich), k: ganze Zeit. */
export function dauerAn(art: 'k' | 'verz' | 'begr', t: number, T: number): number {
  if (art === 'k') return T;
  if (art === 'verz') return Math.max(0, T - t);
  return Math.min(T, t);
}
/**
 * Zeitabhängige Zuweisungsbedingung t1s/sig/t2s (TB S. 442): Signal von a bis b (s nach Aktivierung), Schritt aktiv bis ende.
 * Gibt [ein, aus] der Aktion zurück (null, wenn sie nie einschaltet). Ein = a + t1 (wenn das Signal so lange ansteht), aus = b + t2, höchstens ende.
 */
export function einAus(t1: number, t2: number, a: number, b: number, ende: number): [number, number] | null {
  if (b - a < t1) return null;
  const ein = a + t1;
  if (ein >= ende) return null;
  return [ein, Math.min(b + t2, ende)];
}

// ---------- Schreibweise ----------
/** Bedingung als Text wie TB (* + Überstrich). 'fk' = Fachkunde mit «·». */
export function bedText(b: Bed, art: 'tb' | 'fk' | 'rb' = 'tb', html = true): string {
  if (b.t === 'eins') return '1';
  if (b.t === 'zeit') return `${fmtZ(b.s)}s/${b.ref}`;
  const t = schreibe(b.x, art === 'rb' ? 'rb' : 'tb', html ? 'html' : 'text');
  return art === 'fk' ? t.replace(/\*/g, ' · ') : t;
}
const fmtZ = (s: number) => String(s).replace('.', ',');

/** Text im Aktionsfeld (ohne Zusatz). Gespeichert: «–MB1:=1», Zähler «C:=C+1». */
export function aktText(a: Aktion): string {
  if (!gespeichert(a.art)) return a.v;
  return a.wert === '+1' ? `${a.v}:=${a.v}+1` : `${a.v}:=${a.wert ?? 1}`;
}
/** Text über dem Aktionsfeld (Zuweisungsbedingung, Zeit) oder ''. */
export function aktOben(a: Aktion, schrittN: string): string {
  switch (a.art) {
    case 'kb': return a.sig ?? '';
    case 'verz': case 'begr': case 'zverz': return `${fmtZ(a.t ?? 0)}s/X${schrittN}`;
    case 'einaus': return [a.t ? `${fmtZ(a.t)}s` : '', a.sig ?? '', a.t2 ? `${fmtZ(a.t2)}s` : ''].filter(Boolean).join('/');
    case 'ereignis': return a.sig ?? '';
    default: return '';
  }
}

// ---------- Anlage mit Zylindern (Weg-Schritt-Diagramm, Simulation) ----------
/**
 * Bewegungsablauf in Kurzschreibweise (TB S. 435, FK S. 573): Gruppen von Bewegungen, die im selben Schritt laufen.
 * Beispiel [['1+'], ['2+'], ['2-'], ['1-']] = –MM1+ –MM2+ –MM2– –MM1–.
 */
export type Bewegung = `${number}${'+' | '-'}`;
export type Ablauf = Bewegung[][];
export const zyl = (b: Bewegung) => Number(b.slice(0, -1));
export const raus = (b: Bewegung) => b.endsWith('+');
/** Sensoren wie TB S. 440: –MMi eingefahren –BG(2i−1), ausgefahren –BG(2i). */
export const sensorEin = (i: number) => `–BG${2 * i - 1}`;
export const sensorAus = (i: number) => `–BG${2 * i}`;
export const sensor = (b: Bewegung) => (raus(b) ? sensorAus(zyl(b)) : sensorEin(zyl(b)));
/** Kurzschreibweise «–MM1+ –MM2+ –MM2– –MM1–»; gleichzeitige Bewegungen mit Leerzeichen in Klammern. */
export function kurz(ab: Ablauf, html = false): string {
  const m = (b: Bewegung) => `–MM${zyl(b)}${raus(b) ? '+' : html ? '–' : '–'}`;
  return ab.map((g) => (g.length > 1 ? `(${g.map(m).join(' ')})` : m(g[0]))).join(' ');
}
export const zylinderIn = (ab: Ablauf) => [...new Set(ab.flat().map(zyl))].sort();

/** Prüft: jeder Zylinder fährt zuerst aus, dann ein, am Schluss alle eingefahren. */
export function gueltig(ab: Ablauf): boolean {
  const pos: Record<number, number> = {};
  for (const g of ab) {
    const z = g.map(zyl);
    if (new Set(z).size !== z.length) return false;
    for (const b of g) {
      const p = pos[zyl(b)] ?? 0;
      if (raus(b) === (p === 1)) return false;
      pos[zyl(b)] = raus(b) ? 1 : 0;
    }
  }
  return Object.values(pos).every((p) => p === 0);
}

/** Stellungen der Zylinder (0 eingefahren, 1 ausgefahren) an den Linien 1 … n+1 des Weg-Schritt-Diagramms. */
export function stellungen(ab: Ablauf): Record<number, number[]> {
  const r: Record<number, number[]> = {};
  const zs = zylinderIn(ab);
  zs.forEach((z) => { r[z] = [0]; });
  ab.forEach((g) => {
    zs.forEach((z) => {
      const b = g.find((x) => zyl(x) === z);
      const vor = r[z][r[z].length - 1];
      r[z].push(b ? (raus(b) ? 1 : 0) : vor);
    });
  });
  return r;
}

export interface Optionen {
  /** Ventile: 'impuls' = 5/2-Impulsventil, Aktionen –QMi-14 und –QMi-12 kontinuierlich (TB S. 440, FK S. 573) */
  ventil?: 'impuls';
  /** Verweilzeit in s nach einer Bewegung: Index der Gruppe → Sekunden (Transition «2s/–BG4» wie TB S. 435) */
  warten?: Record<number, number>;
  /** Startbedingung zusätzlich zu den Endlagen (Standard –SJ1) */
  start?: string;
}

/** Aktion einer Bewegung: 5/2-Impulsventil –QMi-14 (ausfahren) bzw. –QMi-12 (einfahren). */
export const ventilAktion = (b: Bewegung) => `–QM${zyl(b)}-${raus(b) ? 14 : 12}`;

/** Grafcet zu einem Ablauf: Schritt 1 Grundstellung, Schritt k+1 = Bewegungsgruppe k, Transitionen = Endlagen (TB S. 435, 440). */
export function grafcetAus(ab: Ablauf, o: Optionen = {}): Grafcet {
  const zs = zylinderIn(ab);
  const startX = { t: 'UND' as const, a: [{ t: 'E' as const, n: o.start ?? '–SJ1' }, ...zs.map((z) => ({ t: 'E' as const, n: sensorEin(z) }))] };
  const bl: Block[] = [S(1, [], true), T(bx(startX))];
  ab.forEach((g, i) => {
    bl.push(S(i + 2, g.map((b) => k(ventilAktion(b)))));
    const ss = g.map(sensor);
    const w = o.warten?.[i];
    if (w && ss.length === 1) bl.push(T(bz(w, ss[0])));
    else bl.push(T(bx(ss.length === 1 ? { t: 'E', n: ss[0] } : { t: 'UND', a: ss.map((n) => ({ t: 'E' as const, n })) })));
  });
  return baue(bl);
}

export interface Spur {
  /** Zeitpunkte (s), an denen ein Schritt aktiv wird: [Schritt, Zeit] */
  schritte: [string, number][];
  /** Stellung der Zylinder je Linie 1 … n+1 (aus der Simulation) */
  stellung: Record<number, number[]>;
  /** Dauer eines ganzen Zyklus in s */
  zyklus: number;
}

/**
 * Anlage simulieren: Grafcet → Impulsventile → Zylinder (Fahrzeit je Bewegung) → Endschalter → Grafcet.
 * Startsignal –SJ1 als kurzer Tastendruck (0,5 s). Gibt Schrittwechsel, Stellungen an jedem Schrittwechsel und die Zykluszeit.
 */
export function simuliere(g: Grafcet, zs: number[], fahrzeit: (b: Bewegung) => number, o: { start?: string; max?: number } = {}): Spur {
  const startN = o.start ?? '–SJ1';
  const z = start(g);
  const pos: Record<number, number> = {}, ventil: Record<number, number> = {}, ziel: Record<number, { nach: number; rest: number } | null> = {};
  zs.forEach((i) => { pos[i] = 0; ventil[i] = 0; ziel[i] = null; });
  const sens = (t: number): Belegung => {
    const b: Belegung = { [startN]: t < 5 ? 1 : 0 };
    zs.forEach((i) => { b[sensorEin(i)] = pos[i] === 0 ? 1 : 0; b[sensorAus(i)] = pos[i] === 1 ? 1 : 0; });
    return b;
  };
  const spur: Spur = { schritte: [['1', 0]], stellung: {}, zyklus: 0 };
  zs.forEach((i) => { spur.stellung[i] = [0]; });
  let tk = 0;
  const max = (o.max ?? 120) * TICK;
  entwickle(g, z, sens(0));
  let letzt = aktivListe(z).join(',');
  while (tk < max) {
    // Ausgänge auf Ventile (Impulsventil speichert)
    const a = ausgaenge(g, z);
    zs.forEach((i) => {
      if (a[`–QM${i}-14`]) ventil[i] = 1;
      if (a[`–QM${i}-12`]) ventil[i] = 0;
      if (ventil[i] !== pos[i] && !ziel[i]) ziel[i] = { nach: ventil[i], rest: Math.round(fahrzeit(`${i}${ventil[i] ? '+' : '-'}` as Bewegung) * TICK) };
    });
    tk++;
    zs.forEach((i) => {
      const zi = ziel[i];
      if (zi) { pos[i] = -1; zi.rest--; if (zi.rest <= 0) { pos[i] = zi.nach; ziel[i] = null; } }
    });
    tick(g, z, sens(tk));
    const jetzt = aktivListe(z).join(',');
    if (jetzt !== letzt) {
      spur.schritte.push([jetzt, tk / TICK]);
      zs.forEach((i) => spur.stellung[i].push(pos[i] === -1 ? ventil[i] : pos[i]));
      letzt = jetzt;
      if (jetzt === '1') { spur.zyklus = tk / TICK; break; }
    }
  }
  return spur;
}
