// Rechenweg im Prüfungsstil als HTML und als Bild-Erklärung (Waage). Für alle Mathe-Kapitel (05.12.2026, Paket P1).
// Eine Zeile: links = rechts, rechts daneben der Schritt «| − 34», «| · t», «| T» (nur umformen), «| √», «| Kehrwert».
import type { ErklEigen, Schritt } from '../../core/types';
import { C } from '../../core/draw/svg';
import { eq } from '../../core/text';
import { alsHtml, rechenweg, waage, type Zeile } from './formelsatz';

export const OP = (op: string) => ` &nbsp;<span style="color:${C.GRAU};font-weight:600;white-space:nowrap">${op}</span>`;

/** Eine Zeile des Rechenwegs als HTML. Resultat doppelt unterstrichen (wie an der Prüfung). */
export function zeileHtml(z: Zeile): string {
  const gl = `${alsHtml(z.l)} = ${alsHtml(z.r)}`;
  if (z.ergebnis) return `<span class="eq" style="display:inline-block;vertical-align:middle;max-width:100%;border-bottom:4px double ${C.R};padding-bottom:2px">${gl}</span>`;
  return eq(gl) + (z.op ? OP(z.op) : '');
}

/** Lösungsweg-Zeilen, die erste mit «a)» usw. */
export const wegHtml = (weg: Zeile[], vor = '') => weg.map((z, i) => (i === 0 && vor ? `${vor} ` : '') + zeileHtml(z));

/** Erklärt einen Schritt «| …» in einem Satz. */
export function schrittText(op: string): string {
  const t = op.replace(/^\|\s*/, '').trim();
  if (t === 'T') return 'Nur den Term umformen: Klammer auflösen, ausklammern oder zusammenfassen. Am Wert ändert sich nichts. Darum steht «| T» rechts.';
  if (t === '√') return 'Auf beiden Seiten die Wurzel ziehen. Die Wurzel hebt das Quadrat auf.';
  if (t === 'Kehrwert') return 'Auf beiden Seiten den Kehrwert nehmen: Zähler und Nenner tauschen. Das geht, weil auf jeder Seite nur ein Bruch steht.';
  const m = /^([+−·:])\s*(.+)$/.exec(t);
  if (!m) return `Schritt ${op}.`;
  const w = alsHtml(m[2]);
  return {
    '+': `Auf beiden Seiten ${w} addieren. Minus hebt man mit Plus auf.`,
    '−': `Auf beiden Seiten ${w} abziehen. Plus hebt man mit Minus auf.`,
    '·': `Beide Seiten mal ${w}. So fällt der Nenner weg. Jedes Glied wird multipliziert.`,
    ':': `Beide Seiten durch ${w} teilen. Mal hebt man mit geteilt auf.`,
  }[m[1] as '+' | '−' | '·' | ':'];
}

/** Ein Rechenweg als Folge von Waagen: jede Zeile mit Schritt auf der Waage, am Schluss der ganze Weg. */
export function waagenSchritte(weg: Zeile[], hervor: (s: string) => string = (s) => s): Schritt[] {
  return weg.flatMap((z, i) =>
    z.op && i < weg.length - 1 ? [{ cap: `${eq(alsHtml(z.l) + ' = ' + alsHtml(z.r))}${OP(z.op)}<br>${schrittText(z.op)}`, bild: () => waage(hervor(z.l), hervor(z.r), { op: z.op }) }] : [],
  );
}

export interface Teil { vor: string; weg: Zeile[]; probe: string }
/** Bild-Erklärung für Gleichungen: Waage am Anfang, jeder Schritt auf der Waage, am Schluss der ganze Rechenweg. */
export function erklWaage(teile: Teil[]): ErklEigen {
  const schritte: Schritt[] = [];
  for (const t of teile) {
    const w = t.weg, s0 = w[0], end = w[w.length - 1];
    schritte.push({ cap: `${t.vor} Eine Gleichung ist wie eine Waage im Gleichgewicht: ${eq(alsHtml(s0.l) + ' = ' + alsHtml(s0.r))}.`, bild: () => waage(s0.l, s0.r) });
    schritte.push(...waagenSchritte(w));
    schritte.push({ cap: `Resultat: ${zeileHtml(end)}. ${t.probe}`, bild: () => rechenweg(w) });
  }
  return { schritte };
}
