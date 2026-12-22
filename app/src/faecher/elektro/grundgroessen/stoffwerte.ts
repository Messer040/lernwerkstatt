// Spezifischer Widerstand: einzige Quelle für das Fach Elektro. Ohne Imports, damit Bilder, Aufgaben und
// Karteikarten den Wert holen können, ohne dass ein Import-Zyklus entsteht.
/** ρ_20 in Ω · mm²/m nach Tabellenbuch Metall, Stoffwerte von festen Stoffen (Ausgabe 2022: S. 124). */
export const RHO_TB = { Cu: 0.0179, Al: 0.028 } as const;
/** Kupferwert als Text für die Aufgaben. */
export const RHO_CU = String(RHO_TB.Cu).replace('.', ',');
