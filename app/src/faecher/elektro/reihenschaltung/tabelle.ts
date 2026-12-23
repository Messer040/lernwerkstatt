// Messwert-Tabelle im Aufgabentext (HTML), gemeinsam für die Schaltungs-Kapitel. Erste Zeile = Kopf.
export const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
