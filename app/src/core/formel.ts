// Formel ohne Zahlen: Elias will in jeder Rechenaufgabe zuerst die ganze Formel mit Formelzeichen sehen.
// Fehlt im Lösungsweg eine reine Formelzeile, wird sie aus den Zeilen gezogen («W = F_G · h = 2000 N · …» → «W = F_G · h»)
// oder aus Task.formel genommen.
import { eq, f, l, m, v } from './text';

const ent: Record<string, string> = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&thinsp;': ' ' };
export const ohneHtml = (s: string) => s.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, (e) => ent[e] ?? ' ');

/** Teil einer Gleichung ohne eingesetzte Werte? Erlaubt: Indizes, kleine feste Zahlen (2, 4, 360 …), Hochzahlen. */
export function symbolisch(seg: string): boolean {
  const t = seg.trim();
  if (!t || !/[A-Za-zα-ωΑ-ΩΔΣ]/.test(t)) return false;
  if (/\b(mm|cm|dm|km|Nm|kg|min|kW|kN|kJ|Hz|°C)\b|[€%]/.test(t)) return false;
  const rest = t
    .replace(/_\{?[\wäöüε,]+\}?/g, '')
    .replace(/([A-Za-zΣ])\d+/g, '$1')
    .replace(/[₀-₉²³]/g, '')
    .replace(/\b(2|4|360)\b/g, '');
  return !/\d/.test(rest);
}

/** Reine Formelzeile (nur Formelzeichen, mindestens ein «=»)? */
export function istFormel(zeile: string): boolean {
  const segs = rumpf(ohneHtml(zeile)).split(/\s=\s/);
  return segs.length >= 2 && segs.every(symbolisch);
}

/** Zeile ohne «a)» und ohne Vorspann «Wort:» (auch Tafel-Vorspann «ΣM↻ = ΣM↺ um A:», «↑F = ↓F, also»). */
function rumpf(t: string): string {
  return t.replace(/^\s*(?:[a-h]\)\s*)?(?:ΣM↻ = ΣM↺(?: um \w+)?:\s+|↑F = ↓F(?:, also|:)\s+|[A-Za-zÄÖÜäöüé0-9.,()\- ]{1,40}?:\s+)?/, '').replace(/[.;]\s*$/, '').trim();
}

/** Formelteil am Anfang einer Zeile, sonst null. */
export function formelAus(zeile: string): string | null {
  const t = rumpf(ohneHtml(zeile)).split(/[.;](\s|$)/)[0];
  const segs = t.split(/\s=\s/);
  const sym: string[] = [];
  for (const s of segs) { if (symbolisch(s)) sym.push(s.trim()); else break; }
  return sym.length >= 2 ? sym.join(' = ') : null;
}

/** Formelzeichen einfärben wie im Bild: Kräfte magenta, Längen blau, Momente grün, Energie orange. */
export function faerben(formel: string): string {
  return formel.replace(/(?<![A-Za-zäöü])([A-Za-zΔ][A-Za-z]?)(_\{?[\wäöüε,]+\}?)?(?![A-Za-zäöü(])/g, (g, b: string) => {
    if (/^F/.test(b)) return f(g);
    if (/^M/.test(b)) return m(g);
    if (/^(W|P|E|v|ω)$/.test(b)) return v(g);
    if (/^(l|d|D|r|s|h|a|b)$/.test(b)) return l(g);
    return g;
  });
}

/** Die Formeln einer Aufgabe ohne Zahlen (eigene oder aus dem Lösungsweg). Leer, wenn schon eine reine Formelzeile da ist. */
export function fehlendeFormeln(loes: string[], eigene?: string[]): string[] {
  if (loes.some(istFormel)) return [];
  if (eigene?.length) return eigene;
  const out: string[] = [];
  for (const z of loes) { const fo = formelAus(z); if (fo && !out.includes(fo)) out.push(fo); }
  return out;
}

export const formelZeile = (fs: string[]) => `Formel ohne Zahlen: ${fs.map((x) => eq(faerben(x))).join(' und ')}`;
