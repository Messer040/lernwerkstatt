// Bild-Erklärung: Jede Aufgabe hat eine. Eigene (t.erklaerung) oder Standard aus Bild + Lösungsweg + Kapiteltexten.
import type { ErklEigen, ErklTexte, Erklaerung, Kapitel, Schritt, Task } from './types';
import { bisSchicht, vorhandeneSchichten, type Schicht } from './draw/schichten';
import { f, l, m, r, v } from './text';
import { fehlendeFormeln, formelAus, formelZeile, istFormel, ohneHtml } from './formel';

const SCHICHT_TEXT: Record<Schicht, string> = {
  bauteil: 'Zuerst das Bauteil allein. Was ist es? Wo ist es gelagert oder befestigt?',
  mass: `Jetzt kommen die ${l('Masse')} dazu: Längen, Abstände, Durchmesser. Welche sind gegeben?`,
  kraft: `Jetzt die ${f('Kräfte')}: Wo greifen sie an? In welche Richtung zeigen sie?`,
  res: `Die ${r('Resultierende')} ersetzt alle Kräfte zusammen.`,
  moment: `Die ${m('Momente')} und der Drehsinn: Was dreht links, was rechts herum?`,
  energie: `${v('Geschwindigkeit, Arbeit oder Energie')}: Was bewegt sich, was wird umgewandelt?`,
};

/** Standard-Erklärung: Bild der Aufgabe, dann jeder Lösungsschritt mit Bild, am Schluss das Lösungsbild. */
export function standardErklaerung(t: Task, k: ErklTexte, p: unknown): Erklaerung {
  const bild = t.draw ? () => t.draw!(p) : undefined;
  const loes = t.loesung(p);
  // Bild baut sich in Schichten auf (Bauteil → Masse → Kräfte → …), danach der Lösungsweg
  const aufbau: Schritt[] = [];
  if (bild) {
    const da = vorhandeneSchichten(bild());
    if (da.length >= 2) da.forEach((sch) => aufbau.push({ cap: SCHICHT_TEXT[sch], bild: () => bisSchicht(bild(), sch) }));
    else aufbau.push({ cap: 'Lies zuerst das Bild. Welche Grössen sind gegeben? Was ist gesucht?', bild });
  } else aufbau.push({ cap: `Lies die Aufgabe genau. ${t.title}: Was ist gegeben? Was ist gesucht?` });
  const schritte: Schritt[] = [
    ...aufbau,
    ...loes.map((cap, i) => ({
      cap,
      bild: i === loes.length - 1 && t.loesungsbild ? () => t.loesungsbild!(p) : bild,
    })),
  ];
  return { schritte, ...k };
}

/** Eigene Schritte je Aufgaben-ID (Dateien `<kapitel>/erklaerung.ts`, gesammelt in `faecher/schritte.ts`). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type SchrittMap = Record<string, (p: any) => ErklEigen>;

/** Gibt jeder Aufgabe des Kapitels eine Erklärung. Eigene Texte fehlen? Dann die des Kapitels.
 *  Rechenaufgaben bekommen zuerst die Formel ohne Zahlen (aus `formeln`, sonst aus dem Lösungsweg gezogen). */
export function mitErklaerung(k: Kapitel, formeln: Record<string, string[]> = {}, schritte: SchrittMap = {}): Kapitel {
  const fremd = Object.keys(schritte).filter((id) => !k.aufgaben.some((t) => t.id === id));
  if (fremd.length) throw new Error(`Bild-Erklärung ${k.id}: Aufgabe gibt es nicht: ${fremd.join(', ')}`);
  k.aufgaben = k.aufgaben.map((t0) => {
    const eigene = schritte[t0.id] ?? t0.erklaerung;
    const vorgabe = formeln[t0.id];
    const fs = (p: unknown, loes: string[]) => {
      const asks = t0.asks(p) as { kind?: string }[];
      if (!asks.some((a) => !a.kind || a.kind === 'num')) return vorgabe ?? [];
      if (!vorgabe && loes.some((z) => ohneHtml(z).startsWith('Formel ohne Zahlen:'))) return []; // steht schon da
      return vorgabe ?? fehlendeFormeln(loes);
    };
    const t: Task = {
      ...t0,
      erklEigen: !!eigene,
      loesung: (p: unknown) => {
        const L = t0.loesung(p);
        const x = fs(p, L);
        return x.length ? [formelZeile(x), ...L] : L;
      },
    };
    t.erklaerung = (p: unknown) => {
      if (!eigene) return standardErklaerung(t, k.erkl, p);
      const e = eigene(p);
      const L0 = t0.loesung(p);
      const x0 = fs(p, L0);
      // Reine Auswahlaufgabe: «=» im Lösungsweg ist meist keine Formel («Scheibenkupplung = S, F, T») und kann die Antwort verraten
      const zahl = (t0.asks(p) as { kind?: string }[]).some((q) => !q.kind || q.kind === 'num');
      const x = x0.length || vorgabe || !zahl ? x0 : L0.filter(istFormel).map((z) => formelAus(z) ?? '').filter(Boolean);
      // Schreibt der Lösungsweg die Formelzeile selbst («Formel ohne Zahlen: …»), gilt sie wörtlich
      const fertig = x0.length || vorgabe ? undefined : L0.find((z) => ohneHtml(z).startsWith('Formel ohne Zahlen:'));
      const zeile = fertig ?? (x.length ? formelZeile([...new Set(x)]) : '');
      const schon = e.schritte.some((q) => ohneHtml(q.cap).startsWith('Formel ohne Zahlen:'));
      const schritte = zeile && !schon && e.schritte.length
        ? [e.schritte[0], { cap: zeile, bild: e.schritte[0].bild }, ...e.schritte.slice(1)]
        : e.schritte;
      return { ...k.erkl, ...e, schritte, lesen: e.lesen?.length ? e.lesen : k.erkl.lesen } as Erklaerung;
    };
    return t;
  });
  return k;
}

/** Hängt eigene Erklärungen (nach Aufgaben-ID) an die Aufgaben. */
export function mitSchritten(ts: Task[], map: Record<string, (p: any) => ErklEigen>): Task[] {
  return ts.map((t) => (map[t.id] ? { ...t, erklaerung: map[t.id] } : t));
}
