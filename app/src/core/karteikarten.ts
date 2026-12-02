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
}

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
    vorne: b.wort,
    hinten: `<p>${b.erkl}</p>`,
    rueckVorne: `<p>${b.erkl}</p>`,
    rueckHinten: `<b>${b.wort}</b>`,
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
