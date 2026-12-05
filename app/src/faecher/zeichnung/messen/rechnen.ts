// Rechenwege für «Messen und Prüfen» (Paket P11, Fachkunde Metall 58. Aufl. S. 13–42).
// Jeder Wert und jede Regel mit Seite. Längen in mm, Abweichungen in µm, wo angegeben.
//
//   FK S. 16   Messtechnische Begriffe: A_s = x_a − x_r, K = −A_s, y = x + K, Y = y ± U, u_c = √(u_1² + … + u_n²), U = 2 · u_c
//   FK S. 17   Messspanne = Endwert − Anfangswert des Messbereichs
//   FK S. 21   U_zul = 1/10 · T; Werkstatt: U ≈ 1 Skw (mechanische Handmessgeräte), U ≈ 3 Zw (elektronische)
//   FK S. 25   Endmasssatz 46-teilig in 5 Reihen (Tab. 3), Kombination: mit dem kleinsten Endmass beginnen (Tab. 2: 1,003 + 9 + 50 = 60,003)
//   FK S. 26   Nonius: 1/20 = 39 mm in 20 Teile → Noniuswert 0,05 mm; 1/50 → 0,02 mm
//   FK S. 32   Fühlhebel: Anstellwinkel 30° → Korrekturfaktor 0,87 (= cos 30°); 0,35 mm · 0,87 = 0,3 mm
//   FK S. 35   Zweipunktmessung: ovale Rundheitsabweichung = (d_max − d_min) : 2
//   FK S. 36   Summenmessung +A +B, Differenzmessung +A −B
//   RB S. 131  α_l Stahl unlegiert 0,000 0119 1/K, Aluminium 0,000 0238 1/K (über maschinen/pressverband/daten.ts)
import { WERKSTOFF } from '../../maschinen/pressverband/daten';

/** Auf 3 Stellen (µm genau bei mm) runden, ohne Gleitkomma-Reste. */
export const r3 = (x: number) => Math.round(x * 1000) / 1000;
export const r4 = (x: number) => Math.round(x * 10000) / 10000;

/** α_l in 1/K (RB S. 131, Tabelle 1). */
export const ALPHA_STAHL = WERKSTOFF.stahl.a;
export const ALPHA_ALU = WERKSTOFF.alu.a;

/** Längenänderung Δl = α_l · l_1 · Δt (TB S. 51), Ergebnis in mm. */
export const laengenaenderung = (alpha: number, l1: number, dt: number) => alpha * l1 * dt;

// ---------- Messabweichungen (FK S. 16) ----------
/** Systematische Messabweichung A_s = x_a − x_r */
export const systAbw = (xa: number, xr: number) => xa - xr;
/** Korrektionswert K = −A_s */
export const korrektion = (As: number) => -As;
/** Kombinierte Standardunsicherheit u_c = √(u_1² + … + u_n²) */
export const uKombiniert = (u: number[]) => Math.sqrt(u.reduce((a, b) => a + b * b, 0));
/** Erweiterte Messunsicherheit U = 2 · u_c (Vertrauensniveau 95 %) */
export const uErweitert = (uc: number) => 2 * uc;

// ---------- Messmittelfähigkeit (FK S. 21) ----------
/** Zulässige Messunsicherheit U_zul = 0,1 · T */
export const uZul = (T: number) => 0.1 * T;
/** Voraussichtliche Messunsicherheit in der Werkstatt: mechanisch 1 Skw, elektronisch 3 Zw. */
export const uGeraet = (schritt: number, elektronisch: boolean) => (elektronisch ? 3 : 1) * schritt;
/** Fähig, wenn U höchstens U_zul ist («höchstens 10 % der Toleranz»). */
export const faehig = (U: number, T: number) => U <= uZul(T) + 1e-12;

/** Lage eines Messwerts zur Toleranz mit Messunsicherheit U (FK S. 21, Bild 2): alles in µm. */
export function urteilMitU(x: number, gu: number, go: number, U: number): 'gut' | 'aus' | 'unsicher' {
  if (x > gu + U && x < go - U) return 'gut';
  if (x < gu - U || x > go + U) return 'aus';
  return 'unsicher';
}

// ---------- Endmasse (FK S. 25) ----------
/**
 * Endmasskombination aus dem 46-teiligen Satz (FK S. 25, Tab. 3):
 * Reihe 1: 1,001…1,009 · Reihe 2: 1,01…1,09 · Reihe 3: 1,1…1,9 · Reihe 4: 1…9 · Reihe 5: 10…100 (Stufe 10).
 * Vorgehen wie im Buch: mit dem kleinsten Endmass beginnen, jedes Mal die letzte Stelle wegnehmen.
 * Ergebnis in mm, in der Reihenfolge der Wahl.
 */
export function endmassKombination(ziel: number): number[] {
  let rest = Math.round(ziel * 1000); // in µm
  const aus: number[] = [];
  const nimm = (um: number) => { aus.push(um); rest -= um; };
  const z3 = rest % 10;
  if (z3) nimm(1000 + z3);
  const z2 = Math.floor(rest / 10) % 10;
  if (z2) nimm(1000 + 10 * z2);
  const z1 = Math.floor(rest / 100) % 10;
  if (z1) nimm(1000 + 100 * z1);
  if (rest % 1000 !== 0 || rest < 0) throw new Error(`Endmasse: ${ziel} lässt sich so nicht bilden`);
  const ganz = rest / 1000;
  const einer = ganz % 10;
  if (einer) nimm(einer * 1000);
  let zehner = rest / 1000;
  while (zehner > 0) {
    const z = Math.min(100, zehner);
    nimm(z * 1000);
    zehner -= z;
  }
  return aus.map((u) => u / 1000);
}

// ---------- Nonius (FK S. 26) ----------
/** Länge eines Noniusteils = Noniuslänge : Anzahl Teile */
export const noniusteil = (L: number, n: number) => L / n;
/** Noniuswert = nächste ganze mm-Länge der Hauptteilung − Noniusteil (= 1 mm : n bei L = m · n − 1) */
export const noniuswert = (L: number, n: number) => Math.round(L / n) - L / n;
/** Noniuslänge des Buchs: 1/20 → 39 mm, 1/50 → 49 mm */
export const NONIUS_L = { 20: 39, 50: 49 } as const;
/** Mit welchem mm-Strich der Hauptteilung deckt sich Noniusstrich k? (Messwert = volle mm + k · Noniuswert) */
export const deckStrich = (volle: number, k: number, n: 20 | 50) => volle + k * Math.round(NONIUS_L[n] / n);

// ---------- Fühlhebel (FK S. 32) ----------
/** Korrekturfaktor beim Anstellwinkel α: cos α (FK: 30° → 0,87) */
export const korrFaktor = (alphaGrad: number) => Math.cos((alphaGrad * Math.PI) / 180);
export const fuehlhebelKorrigiert = (anzeige: number, alphaGrad: number) => anzeige * korrFaktor(alphaGrad);

// ---------- Pneumatisch, induktiv (FK S. 35, 36) ----------
/** Ovale Rundheitsabweichung aus der Zweipunktmessung = (d_max − d_min) : 2 */
export const rundheitOval = (werte: number[]) => (Math.max(...werte) - Math.min(...werte)) / 2;
