// Umformen und Schneiden: Code gegen Buchbeispiele prüfen (Paket P47).
// Quellen: Fachkunde Metall S. 113–116, 123, 126; Tabellenbuch Metall S. 379, 382, 386–391; Rechenbuch Metall S. 239, 242, 245, 247–251.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { NumAsk } from '../src/core/types';
import {
  arbeitDauer, arbeitEinzel, ausnutzung, fZul, kr, minBiegeStahl, niederhalterD, plattenMass, radiusWerkzeug, scherfest, schneidarbeit,
  schneidkraft, schneidspalt, stempelMass, streifenbreite, tiefziehkraft, vorschub, winkelWerkzeug, ziehringRadius, ziehspalt, zuege,
  halbbogen, kraefteMitte, zuschnitt, zuschnittKegel, zuschnittKugelRand, zuschnittRand, zuschnittStufe, K_SPALT, ZIEH,
  Q_WASSER, grenzTK1, rz5, uBereich, uToleranz,
} from '../src/faecher/fertigung/umformen/rechnen';

const kap = findeKapitel('fertigung', 'umformen')!;
const werte = (id: string) => {
  const t = kap.aufgaben.find((a) => a.id === id)!;
  return (t.asks(t.gen()) as NumAsk[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
};

describe('Biegen: Rückfederung und Mindestradius', () => {
  it('FK S. 114 Beispiel: AlCu4Mg1, r_2 = 3, s = 1,5, α_2 = 60°, k_R = 0,98 → α_1 = 61,2°, r_1 = 2,93 mm', () => {
    expect(winkelWerkzeug(60, 0.98)).toBeCloseTo(61.2, 1);
    expect(radiusWerkzeug(3, 1.5, 0.98)).toBeCloseTo(2.925, 3);
    const [verh, kR, a1, r1] = werte('um12');
    expect(verh).toBe(2); expect(kR).toBe(0.98); expect(a1).toBeCloseTo(61.2, 1); expect(r1).toBeCloseTo(2.925, 3);
  });
  it('RB S. 245 Beispiel: X12CrNi18-8, r_2 = 10, s = 2,5 → k_R = 0,95, α_1 = 94,7°, r_1 = 9,4 mm', () => {
    expect(kr('X12CrNi18-8', 4)).toBe(0.95);
    expect(winkelWerkzeug(90, 0.95)).toBeCloseTo(94.7, 1);
    expect(radiusWerkzeug(10, 2.5, 0.95)).toBeCloseTo(9.44, 2);
  });
  it('TB S. 386: S235JR, kleinster Biegehalbmesser', () => {
    expect(minBiegeStahl('S235JR', 3, false)).toBe(3);
    expect(minBiegeStahl('S235JR', 4, false)).toBe(5);
    expect(minBiegeStahl('S235JR', 4, true)).toBe(6);
    expect(minBiegeStahl('S235JR', 3, false, 135)).toBe(5); // über 120°: nächsthöherer Wert
    expect(werte('um10')[0]).toBe(3);
  });
});

describe('Tiefziehen', () => {
  it('TB S. 390 Beispiel: d = 50, h = 30 → D = 92,2 mm', () => {
    expect(zuschnitt(50, 30)).toBeCloseTo(92.2, 1);
    expect(werte('um16')[0]).toBeCloseTo(92.2, 1);
  });
  it('RB S. 247 Beispiel: d = 55, h = 20 → D = 86,2 mm; mit Rand b = 10 → 100,1 mm', () => {
    expect(zuschnitt(55, 20)).toBeCloseTo(86.2, 1);
    expect(zuschnittRand(55, 20, 75)).toBeCloseTo(100.1, 1);
    const [d2, D] = werte('um17');
    expect(d2).toBe(75); expect(D).toBeCloseTo(100.1, 1);
  });
  it('RB S. 248 Beispiel: DC04, d = 50, ℓ = 65 → D = 124,5 mm, 2 Züge', () => {
    const D = zuschnitt(50, 65);
    expect(D).toBeCloseTo(124.5, 1);
    expect(zuege(125, 50, 2.0, 1.3).map((x) => Math.round(x * 10) / 10)).toEqual([62.5, 48.1]);
    const [Dt, d1, n] = werte('um18');
    expect(Dt).toBeCloseTo(124.5, 1); expect(d1).toBeCloseTo(62.25, 2); expect(n).toBe(2);
  });
  it('TB S. 391 Beispiel: DC04, d = 50, h = 60 → D ≈ 120, d_1 = 60, d_2 = 46, 2 Züge', () => {
    const Z = ZIEH.find((z) => z.name === 'DC04')!;
    expect(zuschnitt(50, 60)).toBeCloseTo(120.4, 1);
    expect(zuege(120, 50, Z.b1, Z.b2).map((x) => Math.round(x))).toEqual([60, 46]);
  });
  it('FK S. 116 Beispiel: X15CrNiSi25-20, d = 60, h = 70, β_1 = 2,0, β_2 = 1,2 → D = 142,8, d_1 = 71,4, d_2 = 59,5', () => {
    expect(zuschnitt(60, 70)).toBeCloseTo(142.8, 1);
    expect(zuege(142.8, 60, 2.0, 1.2).map((x) => Math.round(x * 10) / 10)).toEqual([71.4, 59.5]);
  });
  it('TB S. 390 Beispiel: Stahl, D = 51, d_st = 25, s = 2 → w = 2,3, r_r = 3,8 mm', () => {
    expect(ziehspalt(2, K_SPALT.stahl)).toBeCloseTo(2.31, 2);
    expect(ziehringRadius(51, 25, 2)).toBeCloseTo(3.76, 2);
    const [w, rr] = werte('um21');
    expect(w).toBeCloseTo(2.31, 2); expect(rr).toBeCloseTo(3.76, 2);
  });
  it('TB S. 391 Beispiel: D = 210, d_1 = 140, s = 1, R_m = 380, β_max = 1,9 → F_Z = 112 218 N', () => {
    expect(tiefziehkraft(140, 1, 380, 1.5, 1.9)).toBeCloseTo(112218, -1);
    const [b, F] = werte('um22');
    expect(b).toBeCloseTo(1.5, 9); expect(F).toBeCloseTo(112218, -1);
  });
  it('Niederhalter: d_N = d_1 + 2 · (r_r + w)', () => {
    expect(niederhalterD(140, 5, 2)).toBe(154);
  });
});

describe('Scherschneiden und Pressen', () => {
  it('FK S. 123 Beispiel: ⌀20, s = 5, R_m max 560 → τ 448, F ≈ 141 kN', () => {
    expect(scherfest(560)).toBe(448);
    expect(schneidkraft(Math.PI * 20 * 5, 448) / 1000).toBeCloseTo(140.7, 1);
    const [l, S, tau, F] = werte('um27');
    expect(l).toBeCloseTo(62.8, 1); expect(S).toBeCloseTo(314.2, 1); expect(tau).toBe(448); expect(F / 1000).toBeCloseTo(141, 0);
  });
  it('TB S. 379 Beispiel: S = 236, s = 2,5, R_m max 510 → τ 408, F 96 288 N, W ≈ 160 N · m', () => {
    expect(schneidkraft(236, scherfest(510))).toBeCloseTo(96288, 0);
    expect(schneidarbeit(96288, 2.5)).toBeCloseTo(160.5, 1);
    const [tau, F, W] = werte('um28');
    expect(tau).toBe(408); expect(F).toBeCloseTo(96.288, 3); expect(W).toBeCloseTo(160.5, 1);
  });
  it('RB S. 251 Beispiel: F_n = 250 kN, H = 30, F = 207,466 kN, s = 4 → W = 553,2, W_D = 500 N · m', () => {
    expect(schneidarbeit(207466, 4)).toBeCloseTo(553.2, 1);
    expect(arbeitDauer(250, 30)).toBe(500);
    expect(arbeitEinzel(250, 30)).toBe(1000);
    const [W, WD] = werte('um29');
    expect(W).toBeCloseTo(553.2, 1); expect(WD).toBe(500);
  });
  it('RB S. 251 Nr. 5: F_n 80 kN, H 20, Al99,5 s 3,5, R_m max 95 → W_D 106,7 N · m, Arbeit begrenzt', () => {
    const [WD, tau, d] = werte('um31');
    expect(WD).toBeCloseTo(106.67, 2); expect(tau).toBe(76);
    expect(d).toBeCloseTo((1.5 * 106666.67) / 3.5 / (Math.PI * 3.5 * 76), 2);
  });
  it('TB S. 379: zulässige Presskraft bei einstellbarem Hub', () => {
    expect(fZul(100, 40, 40, 4)).toBeCloseTo((100 * 40) / (4 * Math.sqrt(40 * 4 - 16)), 9);
  });
  it('RB S. 239 Beispiel: s = 2, τ_aB 500, mit Freiwinkel → u = 0,06; Lochen ⌀8 → 8,12; Ausschneiden 25 × 30 → 24,88 × 29,88', () => {
    expect(schneidspalt(2, 500, true)).toBe(0.06);
    expect(plattenMass(8, 0.06)).toBeCloseTo(8.12, 9);
    expect(stempelMass(25, 0.06)).toBeCloseTo(24.88, 9);
    const [u, D, a1, b1] = werte('um34');
    expect(u).toBe(0.06); expect(D).toBeCloseTo(8.12, 9); expect(a1).toBeCloseTo(24.88, 9); expect(b1).toBeCloseTo(29.88, 9);
  });
  it('FK S. 126 Wiederholung 2: s = 1, R_m = 520 → τ_aB 416, u = 0,04 mm', () => {
    expect(schneidspalt(1, scherfest(520), true)).toBe(0.04);
    const [tau, u] = werte('um35');
    expect(tau).toBe(416); expect(u).toBe(0.04);
  });
});

describe('Streifen', () => {
  it('RB S. 242 Beispiel: Winkelteil einreihig B 29,1, V 25,5, η 46,2 %; zweireihig B 38,9, η 69 %', () => {
    expect(streifenbreite(26, 1.5, 1.6)).toBeCloseTo(29.1, 9);
    expect(vorschub(24, 1.5)).toBe(25.5);
    expect(ausnutzung(1, 342.8, 25.5, 29.1)).toBeCloseTo(0.462, 3);
    expect(ausnutzung(2, 342.8, 25.5, 38.9)).toBeCloseTo(0.69, 2);
    const [B, V, eta] = werte('um42');
    expect(B).toBeCloseTo(29.1, 9); expect(V).toBe(25.5); expect(eta).toBeCloseTo(46.2, 1);
  });
  it('RB S. 242 Nr. 1: Scheiben ⌀36, e = a = 2,1 → B 40,2, V 38,1', () => {
    const [B, V, eta] = werte('um40');
    expect(B).toBeCloseTo(40.2, 9); expect(V).toBeCloseTo(38.1, 9); expect(eta).toBeCloseTo(66.5, 1);
  });
});

describe('Umformen: besondere Zuschnitte und Einspannzapfen', () => {
  it('TB S. 383 Beispiel: 20 × 20, ⌀10, a 10 und 31 → x ≈ 16 mm', () => expect(Math.round(kraefteMitte([[80, 10], [Math.PI * 10, 31]]))).toBe(16));
  it('RB S. 249 Nr. 3: ⌀40, Rand ⌀55 → D = 68,0 mm (gerechnet)', () => expect(zuschnittKugelRand(40, 55)).toBeCloseTo(68.0, 1));
  it('RB S. 249 Nr. 4: 30/50, Höhen 25/10 → D = 86,6 mm (gerechnet)', () => expect(zuschnittStufe(30, 25, 50, 10)).toBeCloseTo(86.6, 1));
  it('Flächenprobe: Zuschnittfläche = Oberfläche des Ziehteils', () => {
    const k = (d: number) => (Math.PI / 4) * d * d;
    expect(k(zuschnittKugelRand(40, 55))).toBeCloseTo(2 * k(40) + (k(55) - k(40)), 6);
    expect(k(zuschnittStufe(30, 25, 50, 10))).toBeCloseTo(k(50) + Math.PI * 30 * 25 + Math.PI * 50 * 10, 6);
  });
});

describe('Umformen: Kegeleinsatz, einstellbarer Hub, Linienschwerpunkt', () => {
  it('RB S. 249 Nr. 9: 40/60/80, h 70 und 20 → ℓ 51,0, D 139,3 mm (gerechnet), Flächenprobe', () => {
    const q = zuschnittKegel(40, 60, 50, 20, 80), k = (d: number) => (Math.PI / 4) * d * d;
    expect(q.l).toBeCloseTo(50.99, 2); expect(q.D).toBeCloseTo(139.28, 2);
    expect(k(q.D)).toBeCloseTo(k(40) + Math.PI * 50 * q.l + Math.PI * 60 * 20 + k(80) - k(60), 6);
  });
  it('TB S. 379: F_zul = F_n beim vollen Hub und Kurbelwinkel 30°', () => {
    const H = 80, h = (H / 2) * (1 - Math.cos(Math.PI / 6));
    expect(fZul(250, H, H, h)).toBeCloseTo(250, 6);
  });
  it('TB S. 383 Beispiel: ℓ_2 23,6, a_2 9,8, Σℓ 118,6, x 23,5 mm', () => {
    expect(halbbogen(7.5).l).toBeCloseTo(23.56, 2);
    const w = werte('um54');
    expect(w[0]).toBeCloseTo(23.6, 1); expect(w[1]).toBeCloseTo(9.8, 1); expect(w[2]).toBeCloseTo(118.6, 1); expect(w[3]).toBeCloseTo(23.5, 1);
  });

  it('Schnittqualität ISO 9013 und Wasserstrahl (TB S. 405, NA S. 201–204)', () => {
    // TB-Beispiel: s = 12 mm, u = 1,2 + 0,035 · s = 1,62 mm (TB-Bereich 4 = NA-Bereich 5), Rz5 = 110 + 1,8 · s = 131,6 µm
    expect(uToleranz(5, 12)).toBeCloseTo(1.62, 3);
    expect(rz5(4, 12)).toBeCloseTo(131.6, 3);
    expect(uToleranz(3, 12)).toBeCloseTo(0.52, 3);
    expect(uBereich(0.12, 8)).toBe(2);
    // Grenzabmasse Toleranzklasse 1, gleiche Werte in NA Tab. 202/4 und TB S. 405
    expect(grenzTK1(12, 450)).toBe(1.0);
    expect(grenzTK1(5, 100)).toBe(0.4);
    expect(grenzTK1(2, 200)).toBe(0.3);
    // NA Fig. 204/1: wasserstrahlgeschnitten Q3 mit Ra 12,5
    expect(Q_WASSER[3].ra).toBe(12.5);
  });
});
