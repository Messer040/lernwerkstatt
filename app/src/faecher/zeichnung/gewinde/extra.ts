// Formeln ohne Zahlen für Aufgaben, deren Formel feste Zahlen enthält (core/formel.ts erkennt sie sonst nicht). P57, 12.12.2026.
export const FORMELN: Record<string, string[]> = {
  gw37: ['d₂ = d − 0,6495 · P', 'd₃ = d − 1,2269 · P', 'h₃ = 0,6134 · P'],
  gw42: ['P = 25,4 mm : Gänge je inch'],
  gw43: ['P = 25,4 mm : Z'],
  gw47: ['Kernlochbohrer = d − P'],
  gw53: ['Schaft = L − l_1 − l_2'],
};
