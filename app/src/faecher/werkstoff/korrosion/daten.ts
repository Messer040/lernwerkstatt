// Daten zur Korrosion: Normalpotenziale (Spannungsreihe), Korrosionsarten, Beständigkeit.
// Normalpotenziale gegen Wasserstoff, in V: Tabellenbuch Metall S. 210.
// K, Na, Cd, Co, Pb, Hg stehen dort nicht: übliche Tabellenwerte, Lage nach Fachkunde Metall (Spannungsreihe).
import { pick } from '../../../core/zahl';

export interface Metall { sym: string; name: string; e: number }

export const REIHE: Metall[] = [
  { sym: 'K', name: 'Kalium', e: -2.93 },
  { sym: 'Na', name: 'Natrium', e: -2.71 },
  { sym: 'Mg', name: 'Magnesium', e: -2.34 },
  { sym: 'Al', name: 'Aluminium', e: -1.67 },
  { sym: 'Mn', name: 'Mangan', e: -1.05 },
  { sym: 'Zn', name: 'Zink', e: -0.76 },
  { sym: 'Cr', name: 'Chrom', e: -0.71 },
  { sym: 'Fe', name: 'Eisen', e: -0.44 },
  { sym: 'Cd', name: 'Cadmium', e: -0.4 },
  { sym: 'Co', name: 'Cobalt', e: -0.28 },
  { sym: 'Ni', name: 'Nickel', e: -0.25 },
  { sym: 'Sn', name: 'Zinn', e: -0.14 },
  { sym: 'Pb', name: 'Blei', e: -0.13 },
  { sym: 'H', name: 'Wasserstoff', e: 0 },
  { sym: 'Cu', name: 'Kupfer', e: 0.34 },
  { sym: 'Ag', name: 'Silber', e: 0.8 },
  { sym: 'Hg', name: 'Quecksilber', e: 0.85 },
  { sym: 'Pt', name: 'Platin', e: 1.2 },
  { sym: 'Au', name: 'Gold', e: 1.42 },
];

/** Metalle, die im Maschinenbau als Elektroden vorkommen (ohne K, Na, Hg, H). */
export const TECHNISCH = ['Mg', 'Al', 'Zn', 'Cr', 'Fe', 'Ni', 'Sn', 'Pb', 'Cu', 'Ag', 'Au'];

export const metall = (sym: string) => REIHE.find((m) => m.sym === sym)!;

/** Spannung im galvanischen Element: edleres minus unedleres Potenzial, gerundet auf 0,01 V. */
export const spannung = (a: string, b: string) => Math.round(Math.abs(metall(a).e - metall(b).e) * 100) / 100;

/** unedleres Metall = Anode, löst sich auf */
export const anode = (a: string, b: string) => (metall(a).e < metall(b).e ? a : b);
export const katode = (a: string, b: string) => (anode(a, b) === a ? b : a);

/**
 * Zwei Metalle mit gut unterscheidbaren Potenzialen (mindestens 0,25 V auseinander),
 * damit Fehlwerte nicht zu nah am richtigen Wert liegen.
 */
export function paar(): [string, string] {
  for (;;) {
    const a = pick(TECHNISCH), b = pick(TECHNISCH);
    if (a === b) continue;
    const ea = metall(a).e, eb = metall(b).e;
    if (Math.abs(ea - eb) < 0.25) continue;
    // ein Fehlwert ist |ea + eb|: muss klar anders sein als die richtige Spannung
    if (Math.abs(Math.abs(ea + eb) - Math.abs(ea - eb)) < 0.15) continue;
    return [a, b];
  }
}

// ---------------------------------------------------------------- Korrosionsarten
export type Art = 'flaeche' | 'mulde' | 'loch' | 'kontakt' | 'spalt' | 'belueftung' | 'inter' | 'trans';
export const ARTEN: Record<Art, { name: string; merkmal: string }> = {
  flaeche: { name: 'Gleichmässige Flächenkorrosion', merkmal: 'Die Oberfläche wird überall etwa gleich stark und langsam abgetragen.' },
  mulde: { name: 'Muldenkorrosion', merkmal: 'Der Abtrag ist ungleichmässig, mit flachen Mulden.' },
  loch: { name: 'Lochfrass', merkmal: 'Feine, nadelartige Löcher dringen tief ein, oft bei nichtrostendem Stahl mit Chlorid.' },
  kontakt: { name: 'Kontaktkorrosion', merkmal: 'Zwei verschiedene Metalle berühren sich mit Feuchtigkeit. Das unedlere löst sich auf.' },
  spalt: { name: 'Spaltkorrosion', merkmal: 'In einem engen Spalt fehlt Sauerstoff. Dort beginnt der Angriff.' },
  belueftung: { name: 'Belüftungskorrosion', merkmal: 'Angriff knapp unter dem Flüssigkeitsspiegel, weil der Sauerstoff ungleich verteilt ist.' },
  inter: { name: 'Interkristalline Korrosion', merkmal: 'Der Angriff läuft entlang der Korngrenzen.' },
  trans: { name: 'Transkristalline Korrosion', merkmal: 'Der Angriff läuft quer durch die Körner.' },
};
export const ART_LISTE = Object.keys(ARTEN) as Art[];

// ---------------------------------------------------------------- Beständigkeit (vereinfacht nach Buchtabelle)
/** 3 praktisch beständig, 2 ziemlich beständig, 1 unbeständig, 0 unbrauchbar */
export type Stufe = 0 | 1 | 2 | 3;
export const STUFE_NAME: Record<Stufe, string> = { 3: 'praktisch beständig', 2: 'ziemlich beständig', 1: 'unbeständig', 0: 'unbrauchbar' };
export const MEDIEN = ['trockene Raumluft', 'Landatmosphäre', 'Industrieluft', 'Meeratmosphäre', 'Meerwasser'] as const;
export type Medium = 0 | 1 | 2 | 3 | 4;
export interface Werkstoff { name: string; kurz: string; s: [Stufe, Stufe, Stufe, Stufe, Stufe] }
/** Bei Meerwasser haben Al und Cu eine Spanne (3 … 1). Hier steht der ungünstige Wert. */
export const BESTAENDIG: Werkstoff[] = [
  { name: 'Unlegierter und niedriglegierter Stahl', kurz: 'unlegierter Stahl', s: [3, 1, 1, 0, 0] },
  { name: 'Nichtrostender Stahl (X5CrNiMo17-12-2)', kurz: 'nichtrostender Stahl', s: [3, 3, 2, 2, 2] },
  { name: 'Aluminium und Al-Legierungen', kurz: 'Aluminium', s: [3, 2, 2, 2, 1] },
  { name: 'Kupfer und Cu-Legierungen', kurz: 'Kupfer', s: [3, 3, 2, 2, 1] },
];
