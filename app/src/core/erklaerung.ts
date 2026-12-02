// Bild-Erklärung: Jede Aufgabe hat eine. Eigene (t.erklaerung) oder Standard aus Bild + Lösungsweg + Kapiteltexten.
import type { ErklEigen, ErklTexte, Erklaerung, Kapitel, Schritt, Task } from './types';

/** Standard-Erklärung: Bild der Aufgabe, dann jeder Lösungsschritt mit Bild, am Schluss das Lösungsbild. */
export function standardErklaerung(t: Task, k: ErklTexte, p: unknown): Erklaerung {
  const bild = t.draw ? () => t.draw!(p) : undefined;
  const loes = t.loesung(p);
  const schritte: Schritt[] = [
    { cap: 'Lies zuerst das Bild. Welche Grössen sind gegeben? Was ist gesucht?', bild },
    ...loes.map((cap, i) => ({
      cap,
      bild: i === loes.length - 1 && t.loesungsbild ? () => t.loesungsbild!(p) : bild,
    })),
  ];
  return { schritte, ...k };
}

/** Gibt jeder Aufgabe des Kapitels eine Erklärung. Eigene Texte fehlen? Dann die des Kapitels. */
export function mitErklaerung(k: Kapitel): Kapitel {
  k.aufgaben = k.aufgaben.map((t) => {
    const eigene = t.erklaerung;
    return {
      ...t,
      erklaerung: (p: unknown) => {
        if (!eigene) return standardErklaerung(t, k.erkl, p);
        const e = eigene(p);
        return { ...k.erkl, ...e, lesen: e.lesen?.length ? e.lesen : k.erkl.lesen } as Erklaerung;
      },
    };
  });
  return k;
}

/** Hängt eigene Erklärungen (nach Aufgaben-ID) an die Aufgaben. */
export function mitSchritten(ts: Task[], map: Record<string, (p: any) => ErklEigen>): Task[] {
  return ts.map((t) => (map[t.id] ? { ...t, erklaerung: map[t.id] } : t));
}
