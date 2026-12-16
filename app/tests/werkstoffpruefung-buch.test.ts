// Werkstoffprüfung: Rechnungen an den Buchbeispielen prüfen (FK S. 397–408, TB S. 203–209, RB S. 114–119, NA S. 328–331).
import { describe, expect, it } from 'vitest';
import {
  HV_KRAFT, UMWERTUNG, ZUGPROBEN, bruchdehnung, brinellGueltig, dLelast, dLp02, dLvonF, dehnungProzent, fAusGrad, fUmlauf, fp02AusPunkten, hbw, hKugel, hm, hrc, hv, hvFK,
  liesHbw, liesHv, mittel, riemenSpannen, rmAusHb, s0, seilkraft90, sMin, spannung, wBiege, woehlerN, woehlerSigma, zeileHv,
} from '../src/faecher/werkstoff/pruefung/rechnen';

describe('Zugversuch', () => {
  it('RB S. 115 Beispiel: S235JR d0 8, L0 40, Fm 22 620 N, Fe 11 815 N, Lu 50,8 → 50,27 mm², 450, 235, 27 %', () => {
    const S = s0(8);
    expect(S).toBeCloseTo(50.27, 2);
    expect(spannung(22620, S)).toBeCloseTo(449.97, 1);
    expect(spannung(11815, S)).toBeCloseTo(235.03, 1);
    expect(bruchdehnung(40, 50.8)).toBeCloseTo(27, 6);
  });
  it('FK S. 399 Beispiel: Fe 11 810 N, Fm 18 095 N → Re 235, Rm 360', () => {
    expect(Math.round(spannung(11810, s0(8)))).toBe(235);
    expect(Math.round(spannung(18095, s0(8)))).toBe(360);
  });
  it('FK S. 400 Nr. 4: d0 16, L0 80, Fe 55 292 N, Fm 96 510 N, Lu 96,8 → 275, 480, 21 %', () => {
    expect(Math.round(spannung(55292, s0(16)))).toBe(275);
    expect(Math.round(spannung(96510, s0(16)))).toBe(480);
    expect(bruchdehnung(80, 96.8)).toBeCloseTo(21, 6);
  });
  it('RB S. 116 Nr. 1: d0 8, L0 40, Fm 15 kN, Fe 9,5 kN, ΔLu 7,85 mm → 298, 189, 19,6 %', () => {
    expect(spannung(15000, s0(8))).toBeCloseTo(298.4, 1);
    expect(spannung(9500, s0(8))).toBeCloseTo(189.0, 1);
    expect(dehnungProzent(7.85, 40)).toBeCloseTo(19.6, 1);
  });
  it('RB S. 116 Beispiel: ΔLp0,2 = 0,1 mm, Fp0,2 ≈ 20 kN, Rp0,2 ≈ 254,6 N/mm²', () => {
    expect(dLp02(50)).toBeCloseTo(0.1, 9);
    const F = fp02AusPunkten([[0.031, 10], [0.039, 12.5], [0.065, 15], [0.105, 17.5], [0.2, 22]], 50);
    expect(Math.abs(F - 20)).toBeLessThan(0.4); // Buch liest an der glatten Kurve 20,0 kN ab
    expect(spannung(20000, s0(10))).toBeCloseTo(254.6, 1);
  });
  it('RB S. 116 Nr. 2: Dehnschraube d0 6, L0 30 → ΔLp0,2 = 0,06 mm, Fp0,2 ≈ 19 kN', () => {
    expect(dLp02(30)).toBeCloseTo(0.06, 9);
    const F = fp02AusPunkten([[0.026, 5], [0.052, 10], [0.065, 12.5], [0.078, 15], [0.109, 17.5], [0.192, 20]], 30);
    expect(F).toBeGreaterThan(18.5); expect(F).toBeLessThan(19.5);
  });
  it('Kurve ohne Streckgrenze: plastische Dehnung bei Rp0,2 genau 0,2 %', () => {
    const o = { S0: s0(10), L0: 50, E: 205000, Rp: 255, n: 10 };
    const F = o.Rp * o.S0;
    expect(dLvonF(F, o) - (o.Rp / o.E) * o.L0).toBeCloseTo(dLp02(50), 9);
  });
  it('TB S. 205: Proportionalstab L0 = 5 · d0 in der Tabelle', () => {
    for (const z of ZUGPROBEN) expect(z.L0).toBe(5 * z.d0);
  });
});

describe('Hooke', () => {
  it('RB S. 117, 1. Beispiel: d 6, L0 30, F 5 kN, ΔL 0,026 → 176,84 N/mm², E ≈ 205 600', () => {
    const R = spannung(5000, s0(6));
    expect(R).toBeCloseTo(176.84, 1);
    expect(R / (0.026 / 30)).toBeCloseTo(204044, -2); // Buch rundet ε auf 0,00086 → 205 628
    expect(R / 0.00086).toBeCloseTo(205628, -1);
  });
  it('RB S. 118, 2. Beispiel: d 8, L0 950, F 9 kN, E 210 000 → ΔL 0,81 mm', () => {
    expect(dLelast(9000, 950, s0(8), 210000)).toBeCloseTo(0.81, 2);
  });
  it('RB S. 118 Nr. 2: Hubseil 86 Drähte ⌀1,2, F 30 kN, L0 24 m', () => {
    const S = 86 * s0(1.2);
    expect(S).toBeCloseTo(97.26, 1);
    expect(spannung(30000, S)).toBeCloseTo(308.4, 0);
    expect(dLelast(30000, 24000, S, 210000)).toBeCloseTo(35.2, 0);
  });
});

describe('Härteprüfung', () => {
  it('FK S. 402: D 2,5, F 1839 N, d 1,35 → 121 HBW', () => expect(Math.round(hbw(1839, 2.5, 1.35))).toBe(121));
  it('TB S. 207: Prüfkräfte aus dem Beanspruchungsgrad', () => {
    expect(fAusGrad(30, 10)).toBeCloseTo(29420, -1);
    expect(fAusGrad(30, 2.5)).toBeCloseTo(1839, 0);
    expect(fAusGrad(10, 2.5)).toBeCloseTo(612.9, 1);
    expect(fAusGrad(2.5, 5)).toBeCloseTo(612.9, 1);
  });
  it('TB S. 207: Mindestdicke bei D 2,5, d 1,2 → 1,23 mm; Prüfbereich 0,24 D … 0,6 D', () => {
    expect(sMin(hKugel(2.5, 1.2))).toBeCloseTo(1.23, 2);
    expect(brinellGueltig(10, 2.4)).toBe(true); expect(brinellGueltig(10, 6)).toBe(true); expect(brinellGueltig(10, 6.2)).toBe(false); expect(brinellGueltig(10, 2.3)).toBe(false);
  });
  it('TB/FK: Bezeichnungen lesen', () => {
    expect(liesHbw('600 HBW 1/30/20')).toMatchObject({ wert: 600, D: 1, kgf: 30, zeit: 20 });
    expect(liesHbw('229 HBW 2,5/187,5/30').F).toBeCloseTo(1839, 0);
    expect(liesHbw('180 HBW 2,5/62,5').F).toBeCloseTo(612.9, 1);
    expect(liesHv('540 HV 1/20')).toMatchObject({ wert: 540, kgf: 1, zeit: 20 });
    expect(liesHv('650 HV5').F).toBeCloseTo(49.03, 2);
  });
  it('FK S. 401: d 0,47, F 490,3 → 419 HV50 (mit 0,189), TB-Faktor 0,1891 → 420', () => {
    expect(Math.round(hvFK(490.3, 0.47))).toBe(419);
    expect(Math.round(hv(490.3, 0.47))).toBe(420);
  });
  it('FK S. 404 Nr. 5: HV 50, d1 0,35, d2 0,39 → 677 HV', () => expect(Math.round(hv(490.3, mittel(0.35, 0.39)))).toBe(677));
  it('TB S. 208: Prüfkräfte Vickers = kgf · 9,80665', () => {
    for (const z of HV_KRAFT) expect(Number(z.k.slice(2).replace(',', '.')) * 9.80665).toBeCloseTo(z.F, z.F < 10 ? 2 : 0);
  });
  it('TB S. 208: HRC = 100 − h : 0,002; h 0,08 mm → 60 HRC', () => expect(hrc(0.08)).toBeCloseTo(60, 9));
  it('FK S. 404 Nr. 7: 800 HV ≈ 64 HRC (TB S. 209)', () => expect(zeileHv(800)![3]).toBe(64));
  it('TB S. 209: Tabelle steigt in jeder Spalte', () => {
    for (let i = 1; i < UMWERTUNG.length; i++) for (let j = 0; j < 4; j++) {
      const a = UMWERTUNG[i - 1][j], b = UMWERTUNG[i][j];
      if (a && b) expect(b).toBeGreaterThan(a);
    }
  });
  it('TB S. 209: HM = F : (26,43 · h²); F 0,5 N und HM 5700 gehören zu h = 1,82 µm (gerechnet)', () => expect(Math.abs(hm(0.5, 0.0018218) - 5700)).toBeLessThan(5));
  it('FK S. 403: Rm ≈ 3,5 · HBW', () => expect(rmAusHb(200)).toBe(700));
});

describe('Hooke: RB S. 119', () => {
  it('Nr. 6: Rohr 30 × 4, e 0,0012 → 252 N/mm², 82,3 kN, F_s 58,2 kN (gerechnet, Buch ohne Lösung)', () => {
    const F = 210000 * 0.0012 * (s0(30) - s0(22));
    expect(F).toBeCloseTo(82335, 0);
    expect(seilkraft90(F)).toBeCloseTo(Math.SQRT1_2 * F, 6);
    expect(seilkraft90(F)).toBeCloseTo(58220, 0);
  });
  it('Nr. 7: a 1800, d 580, + 35 mm, 100 × 5, E 80 → 70 mm, 1,29 %, 1,033 N/mm², 516 N (gerechnet)', () => {
    const q = riemenSpannen({ a: 1800, d: 580, x: 35, b: 100, s: 5, E: 80 });
    expect(q.dL).toBe(70); expect(q.L0).toBeCloseTo(5422.1, 1); expect(q.e).toBeCloseTo(0.01291, 5);
    expect(q.R).toBeCloseTo(1.033, 3); expect(q.F).toBeCloseTo(516.4, 1);
  });
});

describe('Kerbschlag, Dauerfestigkeit', () => {
  it('TB S. 206 Beispiel Umlaufbiegeversuch: d 10, l 100, La 150 → W 98,17 mm³, F 147,3 N', () => {
    expect(wBiege(10)).toBeCloseTo(98.17, 2);
    expect(fUmlauf(150, 10, 100)).toBeCloseTo(147.3, 1);
  });
  it('Wöhlerkurve: waagrecht ab N_D, Umkehrung stimmt', () => {
    const w = { Re: 600, sD: 180, ND: 1e6 };
    expect(woehlerSigma(w, 1e7)).toBe(180);
    expect(woehlerSigma(w, woehlerN(w, 400))).toBeCloseTo(400, 6);
  });
});
