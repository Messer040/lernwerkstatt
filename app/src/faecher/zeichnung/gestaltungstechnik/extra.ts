// Nachschlagen zum Kapitel «Gestaltungstechnik» (13.12.2026). Eigene Worte, keine Buchtexte.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';
import { MOTIVE } from './bilder';

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `gt-${id}`, thema, art, titel, text, kapitel: 'gestaltungstechnik', quelle: `${quelle}, 13.12.2026`, datum: '2026-12-13', ...o,
});
const T1 = 'Gestaltungstechnik: Fertigungsgerecht', T2 = 'Gestaltungstechnik: Funktion und Elemente', T3 = 'Gestaltungstechnik: Fügen, Montage, Prüfen';

export const WISSEN: Wissen[] = [
  w('grundregeln', T1, 'merksatz', 'Grundregeln: einfach, eindeutig, sicher', 'Einfach: wenige Teile, einfache Formen, Normteile, leicht herzustellen und zu montieren. Eindeutig: klare Funktion, klarer Kraftfluss, keine Doppelpassung, keine Verwechslung. Sicher: hält die Belastung, schützt Mensch und Umwelt. Anforderungen an eine Zeichnung: funktionsgerecht (wichtigste), fertigungsgerecht (kostengünstig), prüfgerecht (Qualitätswesen).', 'Normen-Auszug S. 468; Grundregeln der Gestaltung', { bild: 'gt-grundregeln' }),
  w('guss', T1, 'merksatz', 'Gussgerecht gestalten', 'Gleichmässige Wanddicken, keine Werkstoffanhäufungen (sonst Lunker), Rippen versetzen statt kreuzen, Ecken runden (sonst Gussspannungen und Risse), Formschräge T an allen Flächen in Aushebe-Richtung (Tabellenbuch S. 175), Bearbeitungsflächen klein und erhöht (Leisten, Augen).', 'Fachkunde Metall S. 103; Tabellenbuch Metall S. 175', { bild: 'gt-guss' }),
  w('umform', T1, 'merksatz', 'Umformgerecht gestalten', 'Biegeradius nicht kleiner als der Mindestbiegeradius (Werkstoff, Blechdicke). Bleche möglichst quer zur Walzrichtung biegen. Bohrungen ausserhalb der Biegezone. Geschmiedete oder gestauchte Teile haben einen günstigen Faserverlauf: Die Fasern folgen der Form und werden nicht angeschnitten.', 'Fachkunde Metall S. 113, 119'),
  w('spanend', T1, 'merksatz', 'Dreh-, fräs- und bohrgerecht', 'Werkzeuge brauchen Auslauf: Freistich ISO 18388 (Form E: Zylinder weiterbearbeitet, Form F: Zylinder und Planfläche), Gewindefreistich oder Gewindeauslauf, Sacklochbohrung tiefer als das Gewinde. Zentrierbohrungen zum Spannen zwischen Spitzen. Bohrer senkrecht ansetzen und austreten lassen (ebene Ansatzfläche). Taschen-Innenecken mit Radius ≥ Fräserradius. Gleiche Freistiche und Radien an einer Welle, Flächen auf gleicher Höhe.', 'Normen-Auszug S. 224, 238, Ausgabe 2022 S. 68', { bild: 'gt-freistich' }),
  w('kerb', T2, 'formel', 'Kerbwirkung und Gestaltwechselfestigkeit', 'An Absätzen, Nuten, Bohrungen und Einstichen drängen sich die Kraftlinien: Spannungsspitze. Radien am Absatz, Entlastungskerben und Kerben an schwach belasteten Stellen senken sie. Kerbwirkungszahl β_k (Biegung, Tabellenbuch S. 49): Rundkerbe 1,2 … 2,0; Einstich Sicherungsring 2,2 … 3,5; Absatz 1,1 … 3,0; Querbohrung 1,7 … 2,0. Buchbeispiel S. 50: E295, σ_bW = 235 N/mm², b₁ = b₂ = 0,88, β_k = 1,8 → σ_GA = 101,1 N/mm², ν_D = 1,5 → σ_zul = 67,4 N/mm².', 'Tabellenbuch Metall S. 49–50; Fachkunde Metall S. 544', { formel: 'σ_GW = σ_W · b₁ · b₂ : β_k', bild: 'gt-kerb' }),
  w('kraftfluss', T2, 'merksatz', 'Kraftfluss', 'Kräfte auf kurzem, direktem Weg ins Gestell leiten. Dreiecke und Rippen statt langer Biegebalken. Keine scharfen Umlenkungen.', 'Grundregeln der Gestaltung', { bild: 'gt-rippe' }),
  w('elemente', T2, 'merksatz', 'Lager, Dichtring, Schraube einbauen', 'Wälzlager: Übergangsradius der Welle kleiner als die Ringkante (Einbaumass r_as max), Schulter hoch genug. Radial-Wellendichtring: Wellenende mit Einführschräge 15° bis 30°, Kanten gerundet (Tabellenbuch S. 280). Schraubenverbindung: lange Klemmlänge, Fall IV L_k ≥ 5d mit Hülse und zurückversetztem Gewindeloch (Normen-Auszug S. 248).', 'Tabellenbuch Metall S. 277, 280; Normen-Auszug S. 248', { bild: 'gt-rwdr' }),
  w('fuegen', T3, 'merksatz', 'Schweiss-, Klebe- und Lötgerecht', 'Schweissen: Naht zugänglich (am besten Wannenposition), nicht in Kerben oder Querschnittssprünge, keine Nahtanhäufung (Freischnitt). Kleben und Löten: Fläche gross, Spalt dünn, auf Abscherung oder Druck belasten, Zug und Schälen vermeiden. Korrosion: Spalte vermeiden, gleiche Werkstoffe oder Isolierschichten gegen Kontaktkorrosion.', 'Fachkunde Metall S. 249, 538; Machine World S. 77, 85', { bild: 'gt-naht' }),
  w('montage', T3, 'merksatz', 'Montage- und prüfgerecht', 'Wellen absetzen, damit Lager nur kurz klemmen (Fachkunde S. 508). Fasen als Einführhilfe. Platz für Werkzeug (Schlüsselraum). Verwechslungssicher: unsymmetrisches Lochbild oder Passstift. Lage mit genau zwei Passstiften (keine Doppelpassung). Prüfgerecht: Masse zwischen messbaren Flächen, nicht zu gedachten Eckpunkten (TopDesign S. 73).', 'Fachkunde Metall S. 508; TopDesign S. 73', { bild: 'gt-montage' }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'gt-grundregeln': () => B.grundregeln(),
  'gt-guss': () => B.loesung(MOTIVE.wanddicke),
  'gt-freistich': () => B.loesung(MOTIVE.freistich),
  'gt-kerb': () => B.loesung(MOTIVE.absatzRadius),
  'gt-rippe': () => B.loesung(MOTIVE.rippe),
  'gt-rwdr': () => B.loesung(MOTIVE.rwdr),
  'gt-naht': () => B.loesung(MOTIVE.nahtKreuzung),
  'gt-montage': () => B.loesung(MOTIVE.lagerMontage),
};

/** Formel ohne Zahlen (faecher/formeln.ts). Leer = Auswahlaufgabe ohne Formel. */
export const FORMELN: Record<string, string[]> = {
  gt43: [],
  gt44: ['σ_GW = σ_W · b_1 · b_2 : β_k', 'σ_zul = σ_GW : ν_D'],
  gt45: ['σ_GW,neu : σ_GW,alt = β_k,alt : β_k,neu'],
  gt46: ['L_k,min = 5 · d'],
  gt47: ['tan α = T : H'],
};
