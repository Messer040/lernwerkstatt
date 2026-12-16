// Rechnungen und Tabellenwerte zum Kapitel «Urformen und additive Fertigung» (Paket P46, 12.12.2026).
// Quellen: Rechenbuch Metall (RB) S. 131–132, 252–256; Tabellenbuch Metall (TB) S. 175–176, 394–396; Fachkunde Metall (FK) S. 96–110, 261–265.
// Nur Zahlenwerte, kein Buchtext. Einheiten wie im Buch: Längen in mm, S in %, t in s, V in cm³, m in g, p in bar, A in cm², F in kN.

// ---------- Schwindung ----------

/** Modelllänge (Giessen) bzw. Mass im Werkzeug (Spritzgiessen): l_1 = l · 100 % : (100 % − S). Die Modelllänge ist 100 % (RB S. 131, 252; TB S. 395). */
export const modelllaenge = (l: number, S: number) => (l * 100) / (100 - S);
/** Umgekehrt: Werkstücklänge aus der Modelllänge. */
export const werkstuecklaenge = (l1: number, S: number) => (l1 * (100 - S)) / 100;
/** Schwindmass aus Modell- und Werkstücklänge: S = (l_1 − l) : l_1 · 100 % (TB S. 395, Verarbeitungsschwindung). */
export const schwindmass = (l1: number, l: number) => ((l1 - l) / l1) * 100;

/** Schwindmasse der Gusswerkstoffe in %, TB S. 176 (DIN EN 12890). */
export const SCHWIND_GUSS: { name: string; kurz: string; S: number }[] = [
  { name: 'Gusseisen mit Lamellengrafit', kurz: 'EN-GJL', S: 1.0 },
  { name: 'Gusseisen mit Kugelgrafit, geglüht', kurz: 'EN-GJS', S: 0.5 },
  { name: 'Gusseisen mit Kugelgrafit, ungeglüht', kurz: 'EN-GJS', S: 1.2 },
  { name: 'Temperguss, entkohlend geglüht', kurz: 'EN-GJMW', S: 1.6 },
  { name: 'Stahlguss', kurz: 'GS', S: 2.0 },
  { name: 'Manganhartstahlguss', kurz: '–', S: 2.3 },
  { name: 'Al-, Mg- und CuZn-Legierungen', kurz: 'EN AC', S: 1.2 },
  { name: 'CuSn-Legierungen (Bronze)', kurz: 'CuSn', S: 1.5 },
  { name: 'Kupfer', kurz: 'Cu', S: 1.9 },
];

/** Schwindung und Dichte von Formmassen (Kunststoffe), RB S. 256 Tabelle 1. TB S. 395 nennt für PE 1,7 % (RB-Beispiel S. 252 auch). */
export const KUNSTSTOFFE: { name: string; kurz: string; rho: number; S: number }[] = [
  { name: 'Polyamid', kurz: 'PA', rho: 1.14, S: 1.3 },
  { name: 'Polystyrol', kurz: 'PS', rho: 1.05, S: 0.45 },
  { name: 'Polyethylen', kurz: 'PE', rho: 0.96, S: 1.6 },
  { name: 'Polypropylen', kurz: 'PP', rho: 0.91, S: 1.5 },
  { name: 'PVC', kurz: 'PVC', rho: 1.38, S: 0.6 },
];

// ---------- Formschräge, Gusstoleranz ----------

/** Formschräge T in mm, TB S. 175: Höhe H bis 30, 80, 180, 250 mm. Spalten: kleine Aushebeflächen (Hand tongeb., Hand chem., Maschine), hohe Aushebeflächen (dieselben). */
export const FS_H = [30, 80, 180, 250];
export const FS_SPALTEN = [
  'kleine Aushebefläche, Handformerei, Formsand tongebunden',
  'kleine Aushebefläche, Handformerei, Formsand chemisch gebunden',
  'kleine Aushebefläche, Maschinenformerei',
  'hohe Aushebefläche, Handformerei, Formsand tongebunden',
  'hohe Aushebefläche, Handformerei, Formsand chemisch gebunden',
  'hohe Aushebefläche, Maschinenformerei',
];
export const FS_T: number[][] = [
  [1.0, 1.0, 1.0, 1.5, 1.0, 1.0],
  [2.0, 2.0, 2.0, 2.5, 2.0, 2.0],
  [3.0, 2.5, 2.5, 3.0, 3.0, 3.0],
  [3.5, 3.0, 3.0, 4.0, 4.0, 4.0],
];
/** Formschräge T für Höhe H (bis 250 mm) in Spalte sp. */
export function formschraege(H: number, sp: number): number {
  const i = FS_H.findIndex((h) => H <= h);
  if (i < 0) throw new Error('H über 250 mm');
  return FS_T[i][sp];
}

/** Gusstoleranzen T in mm (DIN EN ISO 8062), TB S. 176, Auswahl Gusstoleranzgrad DCTG 8 … 13. Zeilen: Nennmass bis 10, 16, 25, 40, 63, 100, 160, 250, 400 mm. */
export const DCTG = [8, 9, 10, 11, 12, 13];
export const NENN_BIS = [10, 16, 25, 40, 63, 100, 160, 250, 400];
export const GUSS_T: number[][] = [
  [1.0, 1.5, 2.0, 2.8, 4.2, 0],
  [1.1, 1.6, 2.2, 3.0, 4.4, 0],
  [1.2, 1.7, 2.4, 3.2, 4.6, 6],
  [1.3, 1.8, 2.6, 3.6, 5, 7],
  [1.4, 2.0, 2.8, 4.0, 5.6, 8],
  [1.6, 2.2, 3.2, 4.4, 6, 9],
  [1.8, 2.5, 3.6, 5, 7, 10],
  [2.0, 2.8, 4.0, 5.6, 8, 11],
  [2.2, 3.2, 4.4, 6.2, 9, 12],
];
/** Gesamte Gusstoleranz T für das Nennmass (Rohgussmass) und den Gusstoleranzgrad. */
export function gussToleranz(nenn: number, grad: number): number {
  const z = NENN_BIS.findIndex((b) => nenn <= b), sp = DCTG.indexOf(grad);
  if (z < 0 || sp < 0 || !GUSS_T[z][sp]) throw new Error('kein Tabellenwert');
  return GUSS_T[z][sp];
}
/** Rohgussmass für ein Aussenmass, das auf beiden Seiten bearbeitet wird: R = F + 2 · RMA + T : 2 (TB S. 176). */
export const rohgussmass = (F: number, RMA: number, T: number) => F + 2 * RMA + T / 2;

// ---------- Spritzgiessen: Kühlzeit und Zyklus (RB S. 253, TB S. 395) ----------

/** Kühlzeit überschlägig in s: Werkzeug bis 60 °C t_K = s · (1 + 2 · s), über 60 °C das 1,3-Fache. s in mm. */
export const kuehlzeit = (s: number, heiss = false) => (heiss ? 1.3 : 1) * s * (1 + 2 * s);
/** Umgekehrt: Formteildicke s aus der Kühlzeit (quadratische Gleichung 2s² + s − t_K/k = 0). */
export const dickeAusKuehlzeit = (tK: number, heiss = false) => (-1 + Math.sqrt(1 + (8 * tK) / (heiss ? 1.3 : 1))) / 4;
/** Nachdruckzeit: etwa 1/3 der Kühlzeit (RB S. 253). */
export const nachdruckzeit = (tK: number) => tK / 3;
/** Zykluszeit: schliessen + einspritzen + Kühlzeit (Nachdruck und Restkühlzeit, darin wird dosiert) + öffnen + auswerfen. */
export const zykluszeit = (schliessen: number, einspritzen: number, tK: number, oeffnen: number, auswerfen: number) =>
  schliessen + einspritzen + tK + oeffnen + auswerfen;

// ---------- Spritzgiessen: Dosierung (RB S. 254, TB S. 396) ----------

/** Volumen eines zylindrischen Formteils in cm³ (d, h in mm). */
export const zylVolumen = (d: number, h: number) => ((Math.PI * d * d) / 4) * h / 1000;
/** Spritzvolumen V_S = n · V_FT + V_A in cm³. */
export const spritzvolumen = (n: number, VFT: number, VA: number) => n * VFT + VA;
/** Spritzmasse bzw. Dosiermasse m = ρ · V in g. */
export const masse = (rho: number, V: number) => rho * V;
/** Dosiervolumen V_D = 1,25 · V_S + V_P in cm³. */
export const dosiervolumen = (VS: number, VP: number, zuschlag = 1.25) => zuschlag * VS + VP;
/** Dosierweg L_D = V_D : Q_D in mm (Q_D in cm³/mm). */
export const dosierweg = (VD: number, QD: number) => VD / QD;
/** Einspritzzeit t_e = V_S : Q_e in s. */
export const einspritzzeit = (VS: number, Qe: number) => VS / Qe;

// ---------- Spritzgiessen: Kräfte (RB S. 255, TB S. 396) ----------

/** Kreisfläche in cm² aus d in mm. */
export const kreisCm2 = (d: number) => (Math.PI * d * d) / 4 / 100;
/** Projizierte Gesamtfläche nach RB: A = n · A_p · Faktor für Verteilerkanäle (1,15 … 1,30). */
export const projFlaeche = (n: number, Ap: number, faktor = 1) => n * Ap * faktor;
/** Auftriebskraft in kN: F_A = p_W · A, p in bar (1 bar = 10 N/cm²), A in cm². */
export const auftrieb = (pW: number, A: number) => (pW * 10 * A) / 1000;
/** Zuhaltekraft in kN: F_Z = F_A · j. */
export const zuhaltekraft = (FA: number, j: number) => FA * j;
/** Wie viele Kavitäten erlaubt die Maschine? n = abrunden(F_Z,max : (j · p_W · A_p · Faktor)). */
export const maxKavitaeten = (FZmax: number, j: number, pW: number, Ap: number, faktor = 1) =>
  Math.floor(FZmax / zuhaltekraft(auftrieb(pW, Ap * faktor), j) + 1e-9);

// ---------- Additive Fertigung ----------

/** Anzahl Schichten für Bauhöhe h (mm) und Schichtdicke s (mm), aufgerundet. */
export const schichten = (h: number, s: number) => Math.ceil(h / s - 1e-9);

/** Kegelstumpf in cm³, Masse in mm: V = π · h : 12 · (D² + d² + D · d). */
export const kegelstumpf = (D: number, d: number, h: number) => ((Math.PI * h) / 12) * (D * D + d * d + D * d) / 1000;
/** Innenmasse eines konischen Bechers, Wand s waagrecht gemessen, Boden s dick (RB S. 256 Bild 1). */
export function becherInnen(D: number, d: number, h: number, s: number) {
  return { D: D - 2 * s, d: d + ((D - d) * s) / h - 2 * s, h: h - s };
}
/** Formteilvolumen des Bechers in cm³: aussen minus innen. */
export function becherVolumen(D: number, d: number, h: number, s: number) {
  const i = becherInnen(D, d, h, s);
  return kegelstumpf(D, d, h) - kegelstumpf(i.D, i.d, i.h);
}
