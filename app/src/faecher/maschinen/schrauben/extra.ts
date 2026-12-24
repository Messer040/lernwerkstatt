// Formeln ohne Zahlen für Aufgaben, deren Formel feste Zahlen enthält (core/formel.ts erkennt sie sonst nicht).
export const FORMELN: Record<string, string[]> = {
  sv48: [], // Splint aus der Tabelle, keine Formel
  sv3: [], // «A = Hutmutter» ist keine Formel
  sv40: [], // Tabelle lesen; k = d würde b) verraten
  sv47: [],
  sv12: ['F_B = F : n', 'R_e = Z_1 · Z_2 · 10', 'σ_zul = R_e : ν', 'S = F_B : σ_zul'],
  sv27: ['M = n · F_V · μ : ν · r'],
  svk2: ['n = P_h : P', 's = u · P_h'],
  sv5: ['R_m = Z_1 · 100', 'R_e = Z_1 · Z_2 · 10'],
  sv11: ['R_e min = 1,5 · σ_v'],
  sv13: ['R_m = Zahl · 100'],
  sv36: ['d_T ≈ 0,9 · d_3'],
  sv37: ['F_1 = 0,32 · F_V', 'F_1+2 = 0,57 · F_V'],
  sv41: ['R_m = Z_1 · 100', 'R_p0,2 = Z_1 · Z_2 · 10'],
  sv43: [],
  svk3: ['d_3 = d − 1,2269 · P'],
  svk10: ['R_e = Z_1 · Z_2 · 10', 'F = R_e · S'],
};
