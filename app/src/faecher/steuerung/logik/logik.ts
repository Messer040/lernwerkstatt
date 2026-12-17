// Logik im Code: Ausdrücke auswerten, Funktionstabellen bilden, Gleichungen schreiben (Paket P51, 11.12.2026).
// Schreibweisen wie in den Büchern:
//   Tabellenbuch Metall S. 455: A = E1*E2, A = E1+E2, A = Ē (Überstrich), Tabelle E1 E2 A (E1 links, E2 wechselt am schnellsten).
//   Rechenbuch Metall S. 108–112 und Fachkunde Metall S. 556–558: E1 ∧ E2 = A, E1 ∨ E2 = A, Überstrich; Tabelle E2 E1 A bzw. E3 E2 E1 A.
//   Selbsthaltung RB S. 111–112: A_n+1 = (A_n ∨ E1) ∧ Ē2 (löschdominant), A_n+1 = E1 ∨ (Ē2 ∧ A_n) (setzdominant).

export type Bit = 0 | 1;
export type Gatter = 'UND' | 'ODER' | 'NICHT' | 'NAND' | 'NOR' | 'XOR';

/** Ausdruck: Eingang, Negation oder Verknüpfung. */
export type Ausdruck =
  | { t: 'E'; n: string }
  | { t: 'NICHT'; a: Ausdruck }
  | { t: 'UND' | 'ODER' | 'NAND' | 'NOR' | 'XOR'; a: Ausdruck[] };

export const E = (n: string): Ausdruck => ({ t: 'E', n });
export const UND = (...a: Ausdruck[]): Ausdruck => ({ t: 'UND', a });
export const ODER = (...a: Ausdruck[]): Ausdruck => ({ t: 'ODER', a });
export const NICHT = (a: Ausdruck): Ausdruck => ({ t: 'NICHT', a });
export const NAND = (...a: Ausdruck[]): Ausdruck => ({ t: 'NAND', a });
export const NOR = (...a: Ausdruck[]): Ausdruck => ({ t: 'NOR', a });
export const XOR = (a: Ausdruck, b: Ausdruck): Ausdruck => ({ t: 'XOR', a: [a, b] });

export type Belegung = Record<string, Bit>;

/** Wert eines Ausdrucks bei gegebener Belegung der Eingänge. */
export function wert(x: Ausdruck, b: Belegung): Bit {
  switch (x.t) {
    case 'E': {
      const v = b[x.n];
      if (v !== 0 && v !== 1) throw new Error(`Eingang ${x.n} fehlt`);
      return v;
    }
    case 'NICHT': return wert(x.a, b) ? 0 : 1;
    case 'UND': return x.a.every((y) => wert(y, b)) ? 1 : 0;
    case 'ODER': return x.a.some((y) => wert(y, b)) ? 1 : 0;
    case 'NAND': return x.a.every((y) => wert(y, b)) ? 0 : 1;
    case 'NOR': return x.a.some((y) => wert(y, b)) ? 0 : 1;
    case 'XOR': return (x.a.filter((y) => wert(y, b)).length % 2) as Bit;
  }
}

/** Grundgatter mit zwei Eingängen (NICHT: nur E1). */
export function gatter(g: Gatter, e1: Bit, e2: Bit = 0): Bit {
  const b: Belegung = { E1: e1, E2: e2 };
  const x: Record<Gatter, Ausdruck> = {
    UND: UND(E('E1'), E('E2')), ODER: ODER(E('E1'), E('E2')), NICHT: NICHT(E('E1')),
    NAND: NAND(E('E1'), E('E2')), NOR: NOR(E('E1'), E('E2')), XOR: XOR(E('E1'), E('E2')),
  };
  return wert(x[g], b);
}

/** Alle Belegungen der Eingänge in Buchreihenfolge: der erste Name ist die linke Spalte, der letzte wechselt am schnellsten. */
export function belegungen(namen: string[]): Belegung[] {
  const n = namen.length, r: Belegung[] = [];
  for (let i = 0; i < 2 ** n; i++) {
    const b: Belegung = {};
    namen.forEach((nm, j) => { b[nm] = ((i >> (n - 1 - j)) & 1) as Bit; });
    r.push(b);
  }
  return r;
}

/** Spalte A der Funktionstabelle (von oben nach unten). */
export function spalte(x: Ausdruck, namen: string[]): Bit[] {
  return belegungen(namen).map((b) => wert(x, b));
}
export const spalteText = (s: Bit[]) => s.join(' ');

/** Anzahl Kombinationen bei n Eingängen. */
export const kombinationen = (n: number) => 2 ** n;

/** Eingänge, die im Ausdruck vorkommen (in der Reihenfolge des ersten Auftretens). */
export function eingaenge(x: Ausdruck, r: string[] = []): string[] {
  if (x.t === 'E') { if (!r.includes(x.n)) r.push(x.n); }
  else if (x.t === 'NICHT') eingaenge(x.a, r);
  else x.a.forEach((y) => eingaenge(y, r));
  return r;
}

// ---------- Gleichung schreiben ----------
/** Schreibweise: 'tb' = Tabellenbuch (A = E1*E2, +), 'rb' = Rechenbuch/Fachkunde (∧, ∨). */
export type Schreib = 'tb' | 'rb';
/** 'html' = Überstrich mit CSS (auch Antwortknöpfe, `ChoiceAsk.html`), 'text' = Überstrich als Unicode-Zeichen (nur innen bei doppelter Negation). */
export type Art = 'html' | 'text';

const UEBER = '̅';
/** Text mit Überstrich. */
export function quer(s: string, art: Art = 'html'): string {
  return art === 'html' ? `<span style="text-decoration:overline">${s}</span>` : [...s].map((c) => (c === ' ' ? c : c + UEBER)).join('');
}

const zeichen = (t: 'UND' | 'ODER', s: Schreib) => (t === 'UND' ? (s === 'tb' ? '*' : ' ∧ ') : (s === 'tb' ? ' + ' : ' ∨ '));

/** Ausdruck als Text. Klammern nur, wo nötig (UND bindet stärker als ODER, wie in der Schaltalgebra). */
export function schreibe(x: Ausdruck, s: Schreib = 'tb', art: Art = 'html', aussen = true): string {
  switch (x.t) {
    case 'E': return x.n;
    case 'NICHT': return quer(schreibe(x.a, s, 'text', true), art);
    case 'NAND': return quer(schreibe(UND(...x.a), s, 'text', true), art);
    case 'NOR': return quer(schreibe(ODER(...x.a), s, 'text', true), art);
    case 'XOR': {
      const [a, b] = x.a;
      return schreibe(ODER(UND(a, NICHT(b)), UND(NICHT(a), b)), s, art, aussen);
    }
    case 'UND': case 'ODER': {
      // Verschachtelte Verknüpfung immer in Klammern, wie im Buch: A = (E1 ∨ E2) ∧ E3, TB: (E1*Ē2) + (Ē1*E2)
      const teile = x.a.map((y) => {
        const t = schreibe(y, s, art, false);
        return (y.t === 'UND' || y.t === 'ODER') && y.t !== x.t ? `(${t})` : t;
      });
      void aussen;
      return teile.join(zeichen(x.t, s));
    }
  }
}

/** Ganze Gleichung wie im Buch: TB «A = …», RB/FK «… = A». */
export function gleichung(x: Ausdruck, s: Schreib = 'tb', art: Art = 'html', aus = 'A'): string {
  const r = schreibe(x, s, art);
  return s === 'tb' ? `${aus} = ${r}` : `${r} = ${aus}`;
}

// ---------- Selbsthaltung (Speicher) ----------
export type Dominanz = 'loesch' | 'setz';
/** A_n+1 aus A_n, Setzsignal E1 und Rücksetzsignal E2 (E2 = 1: AUS-Taster betätigt). RB S. 111–112. */
export function speicher(d: Dominanz, an: Bit, e1: Bit, e2: Bit): Bit {
  return d === 'loesch' ? (((an || e1) && !e2) ? 1 : 0) : ((e1 || (!e2 && an)) ? 1 : 0);
}
/** Ausdruck der Selbsthaltung mit Eingängen An, E1, E2. */
export const speicherAusdruck = (d: Dominanz): Ausdruck =>
  d === 'loesch' ? UND(ODER(E('A_n'), E('E1')), NICHT(E('E2'))) : ODER(E('E1'), UND(NICHT(E('E2')), E('A_n')));
/** Zeilen der Funktionstabelle wie im Rechenbuch: Nr. 1–8, Spalten A_n, E2, E1. */
export function speicherZeile(nr: number): { an: Bit; e2: Bit; e1: Bit } {
  const i = nr - 1;
  return { an: ((i >> 2) & 1) as Bit, e2: ((i >> 1) & 1) as Bit, e1: (i & 1) as Bit };
}

/** Flipflop wie Tabellenbuch S. 452/455: SR = Rücksetzen dominant, RS = Setzen dominant. S = R = 0: Zustand bleibt. */
export function flipflop(typ: 'SR' | 'RS', q: Bit, s: Bit, r: Bit): Bit {
  if (s && r) return typ === 'SR' ? 0 : 1;
  if (s) return 1;
  if (r) return 0;
  return q;
}

// ---------- Regelkreis ----------
/** Regeldifferenz (TB) bzw. Regelabweichung (FK): e = w − x. */
export const regeldifferenz = (w: number, x: number) => w - x;
/** Schaltdifferenz eines Zweipunktreglers = obere − untere Schaltgrenze. */
export const schaltdifferenz = (oben: number, unten: number) => oben - unten;
