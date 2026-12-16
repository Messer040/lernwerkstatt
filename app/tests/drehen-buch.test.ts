// Drehen: Code gegen Buchbeispiele prüfen (Paket P42).
// Quellen: Rechenbuch Metall S. 204–211, 285 (Teil C); Tabellenbuch Metall S. 310, 311, 321, 329, 330; Fachkunde Metall S. 157.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { NumAsk } from '../src/core/types';
import {
  antrieb, dMittel, drehzahl, hauptzeit, hauptzeitVc, kcWerkstoff, leistung, naechsteStufe, querschnitt, radiusMin, rautiefe, schnitte,
  schnittgeschw, schnittkraft, spandicke, vorschubMax, weg, zeitspan, zustellung,
} from '../src/faecher/fertigung/drehen/rechnen';

const kap = findeKapitel('fertigung', 'drehen')!;
const werte = (id: string) => {
  const t = kap.aufgaben.find((a) => a.id === id)!;
  return (t.asks(t.gen()) as NumAsk[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
};

describe('Drehen: Rechenbuch Metall', () => {
  it('S. 204 Beispiel: d 40 → 25, Schlichten 0,4 → d 25,8, i = 2, a_p = 3,55', () => {
    expect(schnitte(40, 25.8, 4)).toBe(2);
    expect(zustellung(40, 25.8, 2)).toBeCloseTo(3.55, 6);
    const [dv, i, ap] = werte('dr4');
    expect(dv).toBeCloseTo(25.8, 6); expect(i).toBe(2); expect(ap).toBeCloseTo(3.55, 6);
  });
  it('S. 205 1. Beispiel: n = 1989,5 → Stufe 2000, v_c = 251,3', () => {
    expect(drehzahl(250, 40)).toBeCloseTo(1989.4, 0);
    expect(naechsteStufe(1989.4)).toBe(2000);
    expect(schnittgeschw(40, 2000)).toBeCloseTo(251.3, 1);
    expect(werte('dr6')[0]).toBeCloseTo(1989.4, 0);
    const [n, s, vc] = werte('dr8');
    expect(Math.round(n)).toBe(1989); expect(s).toBe(2000); expect(vc).toBeCloseTo(251.3, 1);
  });
  it('S. 205 2. Beispiel: d_m = 92,5 mm, n = 482 1/min', () => {
    expect(dMittel(120, 65)).toBe(92.5);
    const [dm, n] = werte('dr7');
    expect(dm).toBe(92.5); expect(Math.round(n)).toBe(482);
  });
  it('S. 206 Beispiel: h = 0,303, A = 1,75, F_c = 5228 N (k_c Tabelle 2298)', () => {
    expect(spandicke(0.35, 60)).toBeCloseTo(0.303, 3);
    expect(querschnitt(5, 0.35)).toBeCloseTo(1.75, 9);
    expect(schnittkraft(1.75, 2298, 1, 1.3)).toBeCloseTo(5228, 0);
    const [A, Fc] = werte('dr14');
    expect(A).toBeCloseTo(1.75, 9); expect(Math.round(Fc)).toBe(5228);
  });
  it('S. 207 Beispiel: P_c = 11,7 kW, P_1 = 16,7 kW', () => {
    expect(leistung(6365, 110)).toBeCloseTo(11.67, 2);
    expect(antrieb(leistung(6365, 110), 0.7)).toBeCloseTo(16.67, 2);
    const [Pc, P1] = werte('dr15');
    expect(Pc).toBeCloseTo(11.67, 2); expect(P1).toBeCloseTo(16.67, 2);
  });
  it('S. 207 Nr. 3: Flansch GJL-100 ⌀180/⌀105, v_c 300 → n 670, v_c aussen 379, innen 221', () => {
    const [n, va, vi] = werte('dr9');
    expect(Math.round(n)).toBe(670); expect(va).toBeCloseTo(378.9, 0); expect(vi).toBeCloseTo(221.1, 0);
  });
  it('S. 208 Nr. 8: P_1 16,8 kW, η 0,8 → P_c 13,44 kW, F_c 4480 N, k_c ≈ 1641 N/mm²', () => {
    const [Pc, Fc, kc] = werte('dr17');
    expect(Pc).toBeCloseTo(13.44, 6); expect(Fc).toBeCloseTo(4480, 6); expect(Math.round(kc)).toBe(1641);
  });
  it('S. 209 Beispiel: f 0,2, r 0,4 → R_th 12,5 µm (Rz 6,3 nicht erreicht)', () => {
    expect(rautiefe(0.2, 0.4)).toBeCloseTo(12.5, 9);
    expect(werte('dr21')[0]).toBeCloseTo(12.5, 9);
  });
  it('S. 209 Nr. 2 und 3: r_min 0,72 mm; f_max 0,142 und 0,201 mm', () => {
    expect(radiusMin(10, 0.24)).toBeCloseTo(0.72, 9);
    expect(vorschubMax(6.3, 0.4)).toBeCloseTo(0.142, 3);
    expect(vorschubMax(6.3, 0.8)).toBeCloseTo(0.2008, 3);
    expect(werte('dr23')).toEqual([expect.closeTo(0.72, 6), 0.8]);
  });
  it('S. 211 Beispiel: n 637, L 400,8 mm, t_h 2,5 min', () => {
    const n = drehzahl(120, 60);
    expect(Math.round(n)).toBe(637);
    expect(weg.laengsMit(400, 0.8)).toBeCloseTo(400.8, 9);
    expect(hauptzeit(400.8, 2, n, 0.5)).toBeCloseTo(2.52, 2);
    const [n2, L, th] = werte('dr25');
    expect(Math.round(n2)).toBe(637); expect(L).toBeCloseTo(400.8, 9); expect(th).toBeCloseTo(2.52, 2);
  });
  it('S. 211 Nr. 2: Flansch ⌀200/⌀80, 15 Stück → n 318, L 61,8, t_h 19,4 min', () => {
    const [n, L, th] = werte('dr26');
    expect(Math.round(n)).toBe(318); expect(L).toBeCloseTo(61.8, 9); expect(th).toBeCloseTo(19.42, 1);
  });
  it('S. 285 Nr. 1: Welle ⌀125, n 509 → Stufe 355, t_h 8,47 min, R_th 39 µm', () => {
    const [n, s, th, rth] = werte('dr27');
    expect(Math.round(n)).toBe(509); expect(s).toBe(355); expect(th).toBeCloseTo(8.47, 2); expect(rth).toBeCloseTo(39.06, 2);
  });
  it('S. 285 Nr. 2: 16MnCr5 ⌀60 → ⌀50: a_p 5, h 0,303, F_c ≈ 5013 N (Tabelle h 0,3: 5026 N)', () => {
    const [ap, h, kc, Fc, Pc, P1] = werte('dr16');
    expect(ap).toBe(5); expect(h).toBeCloseTo(0.303, 3);
    expect(kc).toBeCloseTo(2864, 0);
    // Tabellenwert 2872 N/mm² (h = 0,3): Abweichung unter 0,5 %
    expect(Math.abs(Fc - 5 * 0.35 * 2872) / Fc).toBeLessThan(0.005);
    expect(Pc).toBeCloseTo((Fc * 150) / 60000, 9); expect(P1).toBeCloseTo(Pc / 0.85, 9);
  });
});

describe('Drehen: Tabellenbuch und Fachkunde', () => {
  it('TB S. 310: Q = 5 mm · 0,8 mm · 125 m/min = 500 cm³/min', () => {
    expect(zeitspan(5, 0.8, 125)).toBeCloseTo(500, 9);
    expect(werte('dr20')[0]).toBeCloseTo(500, 9);
  });
  it('TB S. 311: k_c für 16MnCr5 bei h = 0,44 mm ≈ 2600 N/mm²; Tabelle C45 h = 0,3: 2298', () => {
    expect(kcWerkstoff('16MnCr5', 0.44)).toBeCloseTo(2600, -1);
    expect(Math.round(kcWerkstoff('C45', 0.3))).toBe(2298);
    expect(Math.round(kcWerkstoff('11SMnPb30', 0.45))).toBe(1385);
  });
  it('TB S. 321: Drehzahlen Gewindebolzen 1894, 1515, 3978, 1989, 1174 (abgerundet)', () => {
    expect([[250, 42], [200, 42], [300, 24], [150, 24], [155, 42]].map(([vc, d]) => Math.floor(drehzahl(vc, d)))).toEqual([1894, 1515, 3978, 1989, 1174]);
  });
  it('TB S. 330: L 52 mm, n 985, t_h 0,35 min', () => {
    const n = drehzahl(130, 42);
    expect(Math.round(n)).toBe(985);
    expect(hauptzeit(weg.laengsMit(50, 2), 2, n, 0.3)).toBeCloseTo(0.352, 3);
  });
  it('TB S. 331: t_h bei konstanter v_c = t_h mit n aus d_m = Summe über den Radius', () => {
    const [d, d1, vc, f] = [200, 80, 140, 0.3], dm = dMittel(d, d1), L = (d - d1) / 2;
    expect(hauptzeitVc(dm, L, vc, f)).toBeCloseTo(hauptzeit(L, 1, drehzahl(vc, dm), f), 9);
    let t = 0; const N = 6000; // dr : (n(r) · f) aufsummiert
    for (let i = 0; i < N; i++) { const dr = L / N, r = d1 / 2 + (i + 0.5) * dr; t += dr / (drehzahl(vc, 2 * r) * f); }
    expect(hauptzeitVc(dm, L, vc, f)).toBeCloseTo(t, 6);
  });
  it('FK S. 157: f 0,1 mm, r_ε 0,4 mm → R_th ≈ 3,1 µm', () => {
    expect(rautiefe(0.1, 0.4)).toBeCloseTo(3.125, 9);
  });
});
