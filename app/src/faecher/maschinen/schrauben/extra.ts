// Formeln ohne Zahlen für Aufgaben, deren Formel feste Zahlen enthält (core/formel.ts erkennt sie sonst nicht).
export const FORMELN: Record<string, string[]> = {
  sv5: ['R_m = Z_1 · 100', 'R_e = Z_1 · Z_2 · 10'],
  sv11: ['R_e min = 1,5 · σ_v'],
  sv13: ['R_m = Zahl · 100'],
  sv36: ['d_T ≈ 0,9 · d_3'],
};
