// Bild-Erklärung: Jede Aufgabe hat eine. Eigene (t.erklaerung) oder Standard aus Bild + Lösungsweg + Kapiteltexten.
import type { ErklEigen, ErklTexte, Erklaerung, Kapitel, Schritt, Task } from './types';
import { bisSchicht, vorhandeneSchichten, type Schicht } from './draw/schichten';
import { f, l, m, r, v } from './text';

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
