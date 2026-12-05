// Terme in Bild-Schreibweise (siehe formelsatz.ts) ausrechnen und mit Werten füllen.
// Damit rechnet die App genau die Formel, die sie anzeigt: Anzeige und Rechnung kommen aus demselben Text.
// Für alle Mathe-Kapitel gedacht (05.12.2026, Paket P1).
//
// Erlaubt: Zahlen (Komma), Formelzeichen mit Index (F_1, d_m, A_O), «cos φ» als ein Zeichen, π,
// + − · : ( ) [Zähler|Nenner] √[…] ² ³ und {…} (nur Hervorhebung, rechnet nicht).
import { fmt } from '../../core/zahl';

export type Werte = Record<string, number>;

type Tok = { t: 'zahl'; v: number } | { t: 'var'; n: string } | { t: 'op'; o: string };

const VAR = /^(cos\s*φ|[A-Za-zα-ορ-ωΑ-Ω](?:_[A-Za-z0-9]+)?)/;

function zerlegen(s: string): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const r = s.slice(i);
    const c = r[0];
    if (/\s/.test(c) || c === '{' || c === '}') { i++; continue; }
    const z = /^\d+(?:[.,]\d+)?/.exec(r);
    if (z) { out.push({ t: 'zahl', v: Number(z[0].replace(',', '.')) }); i += z[0].length; continue; }
    if (c === 'π') { out.push({ t: 'zahl', v: Math.PI }); i++; continue; }
    const v = VAR.exec(r);
    if (v) { out.push({ t: 'var', n: v[0].replace(/\s+/, ' ') }); i += v[0].length; continue; }
    if ('+−-·:*/()[]|√²³'.includes(c)) { out.push({ t: 'op', o: c === '-' ? '−' : c === '*' ? '·' : c === '/' ? ':' : c }); i++; continue; }
    throw new Error(`Unbekanntes Zeichen «${c}» in «${s}»`);
  }
  return out;
}

/** Rechnet einen Term aus. Fehlt ein Wert, gibt es einen Fehler (damit Tippfehler in Formeln auffallen). */
export function auswerten(ausdruck: string, w: Werte): number {
  const ts = zerlegen(ausdruck);
  let i = 0;
  const op = (o: string) => ts[i]?.t === 'op' && (ts[i] as { o: string }).o === o;
  const muss = (o: string) => {
    if (!op(o)) throw new Error(`«${o}» fehlt in «${ausdruck}»`);
    i++;
  };
  const beginntFaktor = () => {
    const t = ts[i];
    return !!t && (t.t !== 'op' || ['(', '[', '√'].includes(t.o));
  };
  const summe = (): number => {
    let v = produkt();
    while (op('+') || op('−')) {
      const plus = op('+');
      i++;
      v = plus ? v + produkt() : v - produkt();
    }
    return v;
  };
  const produkt = (): number => {
    let v = vorzeichen();
    for (;;) {
      if (op('·')) { i++; v *= vorzeichen(); }
      else if (op(':')) { i++; v /= vorzeichen(); }
      else if (beginntFaktor()) v *= vorzeichen();
      else return v;
    }
  };
  const vorzeichen = (): number => {
    if (op('−')) { i++; return -vorzeichen(); }
    return potenz();
  };
  const potenz = (): number => {
    let v = grund();
    while (op('²') || op('³')) { v = v ** (op('²') ? 2 : 3); i++; }
    return v;
  };
  const grund = (): number => {
    const t = ts[i++];
    if (!t) throw new Error(`Term endet zu früh: «${ausdruck}»`);
    if (t.t === 'zahl') return t.v;
    if (t.t === 'var') {
      if (!(t.n in w)) throw new Error(`Wert für ${t.n} fehlt in «${ausdruck}»`);
      return w[t.n];
    }
    if (t.o === '(') { const v = summe(); muss(')'); return v; }
    if (t.o === '[') { const z = summe(); muss('|'); const n = summe(); muss(']'); return z / n; }
    if (t.o === '√') {
      if (op('[')) { i++; const v = summe(); muss(']'); return Math.sqrt(v); }
      return Math.sqrt(potenz());
    }
    throw new Error(`Unerwartet «${t.o}» in «${ausdruck}»`);
  };
  const v = summe();
  if (i < ts.length) throw new Error(`Rest nicht gelesen in «${ausdruck}»`);
  return v;
}

/** Alle Formelzeichen eines Terms (ohne π). */
export function zeichenIn(ausdruck: string): string[] {
  return [...new Set(zerlegen(ausdruck).flatMap((t) => (t.t === 'var' ? [t.n] : [])))];
}

const esc = (z: string) => z.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Ein Formelzeichen als ganzes Wort finden (d nicht in d_m, s nicht in cos). */
const wort = (z: string) => new RegExp(`(?<![A-Za-zα-ω_])${esc(z)}(?![A-Za-z0-9_])`, 'g');

/** Formelzeichen z violett hervorheben: 'P = [F · s|t]', 't' → 'P = [F · s|{t}]'. */
export const hervor = (ausdruck: string, z: string) => ausdruck.replace(wort(z), `{${z}}`);

/** Werte mit Einheit einsetzen: 'F · s' → '220 N · 0,5 m'. Vor Hochzahlen und bei Minus in Klammern. In einem Durchgang,
 * damit eine Einheit (m in m/s) nicht nochmals ersetzt wird. */
export function einsetzen(ausdruck: string, w: Werte, einheit: Record<string, string>, stellen: Record<string, number | undefined> = {}): string {
  const namen = Object.keys(w).sort((x, y) => y.length - x.length).map(esc).join('|');
  if (!namen) return ausdruck;
  const re = new RegExp(`(?<![A-Za-zα-ω_])(${namen})(?![A-Za-z0-9_])(²|³)?`, 'g');
  return ausdruck.replace(re, (_g, z: string, hoch?: string) => {
    const e = einheit[z] ? ` ${einheit[z]}` : '';
    const t = `${fmt(w[z], stellen[z]).replace('-', '−')}${e}`;
    return hoch || w[z] < 0 ? `(${t})${hoch ?? ''}` : t;
  });
}
