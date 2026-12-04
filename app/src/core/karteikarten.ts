// Karteikarten pro Kapitel: Formeln (Formelkarte), Fachwörter (Kapitel.begriffe) und Einträge aus «Nachschlagen».
import type { Fach, Kapitel } from './types';

export type KartenArt = 'formel' | 'wort';
export interface Karteikarte {
  id: string;
  art: KartenArt;
  /** HTML Vorderseite */
  vorne: string;
  /** HTML Rückseite */
  hinten: string;
  /** Rückwärts lernen (Formel zeigen, Name gesucht) */
  rueckVorne?: string;
  rueckHinten?: string;
  /** Fachwort = richtige Antwort beim Abfragen */
  wort?: string;
  /** Bild auf der Rückseite */
  bild?: () => SVGSVGElement;
}

const block = (cls: string, titel: string, t?: string) => (t ? `<div class="kk-block ${cls}"><b>${titel}</b> ${t}</div>` : '');

/** Rückseite einer Fachwort-Karte: Wort, Erklärung, Beispiel, Merksatz, Falle. */
export const wortHinten = (b: { wort: string; erkl: string; merk?: string; falle?: string; bsp?: string }) =>
  `<div class="kk-wort">${b.wort}</div><p>${b.erkl}</p>${block('kk-bsp', 'Beispiel:', b.bsp)}${block('kk-merk', 'Merksatz:', b.merk)}${block('kk-falle', 'Achtung:', b.falle)}`;

export function karteikarten(f: Fach, k: Kapitel): Karteikarte[] {
  const formeln: Karteikarte[] = k.formeln.map((fo, i) => ({
    id: `f${i}`,
    art: 'formel',
    vorne: fo.name,
    hinten: `<div class="eq-gross">${fo.f}</div>${fo.g ? `<p>${fo.g}</p>` : ''}`,
    rueckVorne: `<div class="eq-gross">${fo.f}</div>`,
    rueckHinten: `<b>${fo.name}</b>${fo.g ? `<p>${fo.g}</p>` : ''}`,
  }));
  const woerter: Karteikarte[] = (k.begriffe ?? []).map((b, i) => ({
    id: `w${i}`,
    art: 'wort',
    vorne: b.frage ?? `Was bedeutet «${b.wort}»?`,
    hinten: wortHinten(b),
    rueckVorne: `<b>${b.wort}</b>`,
    rueckHinten: `<p>${b.erkl}</p>${block('kk-merk', 'Merksatz:', b.merk)}`,
    wort: b.wort,
    bild: b.bild,
  }));
  const wissen: Karteikarte[] = (f.wissen ?? [])
    .filter((w) => w.kapitel === k.id)
    .map((w) => ({
      id: `n-${w.id}`,
      art: w.art === 'formel' ? 'formel' : 'wort',
      vorne: w.titel,
      hinten: `<p>${w.text}</p>${w.formel ? `<div class="eq-gross">${w.formel}</div>` : ''}`,
    }));
  return [...formeln, ...woerter, ...wissen];
}
