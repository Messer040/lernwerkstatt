// «Form und Lage: Zeichnungen» (umgezogen aus zeichnung/ Kapitel FL, t1–t14, 03.12.2026).
// Die alten Zeichnungen (Blatt A4 mit Schriftfeld) bleiben gleich, die Fragen werden ins neue Format übersetzt:
// - Auswahl wie bisher, Reihenfolge gemischt
// - Mehrfachauswahl → pro Antwort eine Ja/Nein-Frage
// - «Toleranzen eintragen» → Rahmen-Dialog (wie GPS-Werkstatt)
// - «Fehler finden» (Rahmen anklicken) → pro nummeriertem Rahmen «richtig» oder «falsch»
import type { Ask, ChoiceAsk, Familie, Stufe, Task } from '../../../core/types';
import { z, type SymId, type Zone } from '../../../core/gps';
import { NS } from '../../../core/draw/alt';
import { mische } from '../gps-grundsaetze/aufgaben';
import { RAHMEN, tasks as ALT } from './alt';

interface AltFrage { q: string; opts?: string[]; a: number | number[]; why?: string; multi?: boolean; num?: boolean }
interface AltAufgabe {
  id: string; type: string; title: string; text: string;
  draw(): SVGSVGElement; zone?(): SVGSVGElement & { _set?: (e: number) => void };
  questions?: AltFrage[]; extraQ?: AltFrage; entry?: { feature: string; correct: { sym: string; val: number; dat: string; dia: boolean } };
  explain?: string; errors?: string[]; explainMap?: Record<string, string>;
}

const ART: Record<string, { karte: string; stufe: Stufe; familie: Familie }> = {
  'Zeichnung lesen': { karte: 'lesen', stufe: 2, familie: 'bild' },
  'Toleranzen eintragen': { karte: 'eintragen', stufe: 2, familie: 'umgekehrt' },
  'Fehler finden': { karte: 'fehler', stufe: 3, familie: 'fehler' },
  Toleranzzone: { karte: 'zone', stufe: 2, familie: 'bild' },
};
const SYM: Record<string, SymId> = { zylindrizitaet: 'zylinderform', rundlauf: 'lauf' };
const symId = (s: string) => (SYM[s] ?? s) as SymId;
const NAME: Record<string, string> = {
  geradheit: 'Geradheit', ebenheit: 'Ebenheit', rundheit: 'Rundheit', zylindrizitaet: 'Zylindrizität', parallelitaet: 'Parallelität',
  rechtwinkligkeit: 'Rechtwinkligkeit', neigung: 'Neigungswinkel', position: 'Position', koaxialitaet: 'Koaxialität', symmetrie: 'Symmetrie',
  rundlauf: 'Einfacher Lauf', gesamtlauf: 'Gesamtlauf',
};
const komma = (x: number) => String(x).replace('.', ',');

/** Schrift der alten Blätter am Handy grösser (Elias 04.12.: Blätter zu klein). Rahmen und Kästchen bleiben gleich. */
const SCHRIFT_K = 1.3;
function schriftGross(s: SVGSVGElement, k = SCHRIFT_K) {
  for (const t of Array.from(s.querySelectorAll('text'))) {
    const fs = Number(t.getAttribute('font-size') ?? 3.5);
    // Ansichts- und Schnittbuchstaben (ab 5) sind schon gross genug und stehen eng an Linien.
    if (fs > 0 && fs < 5) t.setAttribute('font-size', String(Math.round(fs * k * 100) / 100));
  }
}

/** Grösstes y aller Elemente (ohne Transformationen gerechnet, genügt für die Lage der Zone). */
function unterkante(s: SVGSVGElement): number {
  let y = 0;
  for (const e of Array.from(s.querySelectorAll('*'))) {
    if (e.closest('defs')) continue;
    for (const at of ['y', 'y1', 'y2']) { const v = Number(e.getAttribute(at)); if (v) y = Math.max(y, v + (at === 'y' ? Number(e.getAttribute('height') ?? 0) : 0)); }
    const cy = Number(e.getAttribute('cy')); if (cy) y = Math.max(y, cy + Number(e.getAttribute('r') ?? 0));
    const pts = (e.getAttribute('points') ?? '').trim().split(/[\s,]+/).map(Number);
    for (let i = 1; i < pts.length; i += 2) if (pts[i]) y = Math.max(y, pts[i]);
  }
  return y;
}

/** Blatt oben, Toleranzzone darunter, in einem Bild. Als Gruppen statt verschachtelter SVG,
 *  damit einpassen() den echten Inhalt misst und zuschneidet. */
function stapel(a: SVGSVGElement, b: SVGSVGElement): SVGSVGElement {
  const [, , wa] = (a.getAttribute('viewBox') ?? '0 0 297 210').split(' ').map(Number);
  const [, , wb, hb] = (b.getAttribute('viewBox') ?? '0 0 200 60').split(' ').map(Number);
  // data-mm: Zone ist schon in Blatt-Massen (mm) gezeichnet, gleiche Schrift wie die Zeichnung (13.12., Handy).
  const mm = b.dataset.mm === '1';
  const k = mm ? 1 : (wa * 0.8) / wb, y0 = unterkante(a) + (mm ? 6 : 10);
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('transform', mm ? `translate(0 ${y0})` : `translate(${wa * 0.1} ${y0}) scale(${k})`);
  g.append(...Array.from(b.childNodes));
  a.append(g);
  a.setAttribute('viewBox', `0 0 ${wa} ${y0 + hb * k + 4}`);
  return a;
}

/** Rahmen-Liste einer Zeichnung (für «Fehler finden»): einmal zeichnen und merken. */
const rahmenCache = new Map<string, typeof RAHMEN>();
function rahmenVon(t: AltAufgabe) {
  if (!rahmenCache.has(t.id)) {
    t.draw();
    rahmenCache.set(t.id, [...RAHMEN]);
  }
  return rahmenCache.get(t.id)!;
}

const TIPPS: Record<string, string[]> = {
  lesen: ['Lies zuerst das Symbol: Form, Richtung, Ort oder Lauf?', 'Pfeil an der Kontur = Fläche. Pfeil in Verlängerung der Masslinie = Achse oder Mittelebene.', 'Steht ⌀ vor dem Wert, ist die Zone ein Zylinder oder Kreis.'],
  eintragen: ['Welches Element ist toleriert, und wozu muss es passen?', 'Wähle das Symbol nach der Funktion. Richtungs-, Orts- und Lauftoleranzen brauchen einen Bezug.', '⌀ nur, wenn die Zone ein Zylinder ist (Achse).'],
  fehler: ['Formtoleranzen haben nie einen Bezug.', 'Lauf, Richtung, Koaxialität und Symmetrie brauchen immer einen Bezug.', 'Jeder Bezugsbuchstabe im Rahmen muss in der Zeichnung vorkommen. ⌀ nur bei Achsen.'],
  zone: ['Wie sieht die Toleranzzone aus: zwei Geraden, zwei Ebenen oder ein Zylinder?', 'Der Toleranzwert ist die Breite oder der Durchmesser der Zone.', 'Der Grenzwert selbst ist noch erlaubt.'],
};

function choice(k: string, opts: string[], a: number, why: string | undefined, ord: number[]): ChoiceAsk {
  const o = ord.filter((i) => i < opts.length);
  return { kind: 'choice', k, opts: o.map((i) => opts[i]), a: o.indexOf(a), why: o.map((i) => (i === a ? undefined : why)) };
}

function uebersetze(t: AltAufgabe, nr: number): Task {
  const art = ART[t.type];
  const text = t.text
    .replace(/Wähle Symbol, Zonenform, Wert und Bezug\. Die Zeichnung zeigt deine Eingabe sofort\./, 'Fülle den Toleranzrahmen im Dialog aus.')
    .replace(/Klicke die falschen Rahmen an\. Dann prüfe\./, 'Prüfe jeden nummerierten Rahmen: richtig oder falsch?')
    .replace(/Verschiebe die Ist-Achse mit dem Regler\./, '');
  return {
    id: `fz${nr}`, karte: art.karte, stufe: art.stufe, familie: art.familie, title: t.title, src: `alt ${t.id}`,
    gen: () => ({ o: [...Array(12)].map(() => mische(6)) }),
    draw: () => {
      const s = t.draw();
      schriftGross(s);
      if (!t.zone) return s;
      const z0 = t.zone();
      schriftGross(z0, z0.dataset.mm === '1' ? SCHRIFT_K : 1.6);
      return stapel(s, z0);
    },
    text: () => text,
    asks: (p: { o: number[][] }) => {
      const asks: Ask[] = [];
      let qi = 0;
      for (const q of t.questions ?? []) {
        if (q.num) asks.push({ k: q.q, unit: 'mm', v: q.a as number, d: 3, tol: 0.02 });
        else if (q.multi && Array.isArray(q.a)) {
          const ja = q.a;
          (q.opts ?? []).forEach((o, i) => asks.push({ kind: 'choice', k: `${q.q} → ${o}`, opts: ['ja', 'nein'], a: ja.includes(i) ? 0 : 1, why: [q.why, q.why].map((w, j) => (j === (ja.includes(i) ? 0 : 1) ? undefined : w)) }));
        } else asks.push(choice(q.q, q.opts ?? [], q.a as number, q.why, p.o[qi++ % 12]));
      }
      if (t.entry) {
        const c = t.entry.correct;
        asks.push({ kind: 'rahmen', k: `Toleranzrahmen für «${t.entry.feature}»`, soll: [z(symId(c.sym), komma(c.val), c.dat ? [c.dat] : [], { zone: (c.dia ? '⌀' : '') as Zone })] });
      }
      if (t.extraQ) asks.push(choice(t.extraQ.q, t.extraQ.opts ?? [], t.extraQ.a as number, t.extraQ.why, p.o[qi++ % 12]));
      if (t.errors) {
        for (const r of rahmenVon(t)) {
          const falsch = t.errors.includes(r.id);
          const bez = r.dats.length ? ' ' + r.dats.join(' ') : '';
          asks.push({ kind: 'choice', k: `Rahmen ${r.n}: ${NAME[r.sym] ?? r.sym} ${r.val}${bez}`, opts: ['richtig', 'falsch'], a: falsch ? 1 : 0, why: [0, 1].map((j) => (j === (falsch ? 1 : 0) ? undefined : t.explainMap?.[r.id])) });
        }
      }
      return asks;
    },
    tipps: () => TIPPS[art.karte],
    loesung: () => [
      ...(t.questions ?? []).map((q) => q.why ?? '').filter(Boolean),
      ...(t.explain ? [t.explain] : []),
      ...(t.extraQ?.why ? [`${t.extraQ.opts![t.extraQ.a as number]} ${t.extraQ.why}`] : []),
      ...(t.errors ? rahmenVon(t).map((r) => `Rahmen ${r.n}: ${t.explainMap?.[r.id] ?? ''}`) : []),
    ],
  } as Task;
}

export const AUFGABEN: Task[] = (ALT as AltAufgabe[]).map((t, i) => uebersetze(t, i + 1));
