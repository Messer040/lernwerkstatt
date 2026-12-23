// Buchbeispiele «Werkstückelemente» (NA S. 221–232, TB S. 89–93).
import { describe, expect, it } from 'vitest';
import {
  BUTZEN, DIN82, FS_TAB, NEIGUNG, ZB_6411, ZD_332, butzenZu, fsBez, fsZu, gms, neigungGrad, neigungS, raendelD, raendelP, zbBez, zbZuWelle, zdZuWelle,
} from '../src/faecher/zeichnung/werkstueckelemente/tabellen';

describe('Werkstückelemente: Buchwerte', () => {
  it('NA S. 224: Zentrierbohrung ISO 6411-A4/8,5 (d₁ = 4, d₂ = 8,5)', () => {
    const z = ZB_6411.find((x) => x.d1 === 4)!;
    expect(z.d2).toBe(8.5);
    expect(zbBez('A', z)).toBe('ISO 6411-A4/8,5');
    expect(zbZuWelle(60, 'A')).toBe(z);
  });
  it('NA Tab. 224/1 = TB S. 92 (Form A t min, a; Form B b, d₃)', () => {
    const tb: Record<number, { t: number; a: number; tB: number; aB: number; b: number; d3: number }> = {
      1: { t: 1.9, a: 3, tB: 2.2, aB: 3.5, b: 0.3, d3: 3.15 }, 1.6: { t: 2.9, a: 5, tB: 3.4, aB: 5.5, b: 0.5, d3: 5 }, 2: { t: 3.7, a: 6, tB: 4.3, aB: 6.6, b: 0.6, d3: 6.3 },
      2.5: { t: 4.6, a: 7, tB: 5.4, aB: 8.3, b: 0.8, d3: 8 }, 3.15: { t: 5.9, a: 9, tB: 6.8, aB: 10, b: 0.9, d3: 10 }, 4: { t: 7.4, a: 11, tB: 8.6, aB: 12.7, b: 1.2, d3: 12.5 },
      6.3: { t: 11.5, a: 18, tB: 12.9, aB: 20, b: 1.4, d3: 18 },
    };
    for (const [d1, w] of Object.entries(tb)) {
      const z = ZB_6411.find((x) => x.d1 === Number(d1))!;
      expect([z.t1, z.a1, z.t2, z.a2, z.b, z.d3], `d₁ ${d1}`).toEqual([w.t, w.a, w.tB, w.aB, w.b, w.d3]);
    }
  });
  it('NA Tab. 224/1: Form R nimmt Spalte W', () => {
    expect(zbZuWelle(70, 'R').d1).toBe(6.3);
    expect(zbZuWelle(70, 'A').d1).toBe(4);
  });
  it('NA S. 225: DIN 332-D M8 für Wellen über 21 bis 24 mm', () => {
    expect(zdZuWelle(22).d1).toBe(8);
    expect(ZD_332).toHaveLength(9);
  });
  it('NA 2022 S. 68 / TB S. 93: Freistich ISO 18388-E 0,8 × 0,3', () => {
    const x = FS_TAB.find((y) => y.r === 0.8)!;
    expect(fsBez('E', x)).toBe('Freistich ISO 18388-E 0,8 × 0,3');
    expect([x.t1, x.f, x.g, x.t2, x.aE, x.aF]).toEqual([0.3, 2.5, 2.3, 0.2, 0.6, 0.05]);
    expect(fsZu(40, false)[0]).toBe(x);
  });
  it('NA 2022 S. 69: Beispiel F 1,2 × 0,2 (Wechselbeanspruchung 18–50)', () => {
    const x = fsZu(30, true)[0];
    expect([x.r, x.t1, x.reihe]).toEqual([1.2, 0.2, 1]);
  });
  it('Freistiche: jede Zeile hat eine Zuordnung, Reihe 1 zuerst', () => {
    for (const x of FS_TAB) expect(x.ueblich ?? x.wechsel).toBeTruthy();
    expect(fsZu(12, false).map((x) => x.r)).toEqual([0.4, 0.6]);
  });
  it('NA S. 223: Rändel Typ A d = d₁ − 0,5 p, Typ B d = d₁ − 0,67 p; Tab. 223/1', () => {
    expect(raendelD('A', 20, 0.8)).toBeCloseTo(19.6, 9);
    expect(raendelD('B', 30, 0.8)).toBeCloseTo(29.464, 9);
    expect(raendelP(30, 12)).toBe(0.8); // NA Fig. 223/4: ⌀30, b = 12 → p 0,8
    expect(raendelP(15, 20)).toBe(1);
  });
  it('TB S. 92: DIN 82-RGE 0,8 Links-Rechtsrändel, Spitzen erhöht, Faktor 0,67', () => {
    expect(DIN82.RGE).toEqual({ ben: 'Links-Rechtsrändel', spitze: 'erhöht', k: 0.67 });
    expect(DIN82.RKV.k).toBe(0.33);
  });
  it('TB S. 89: Butzen-Beispiel ⌀0,5 × 0,3', () => {
    expect(butzenZu(4)).toEqual({ d: [3, 5], d2: 0.5, l: 0.3 });
    expect(BUTZEN).toHaveLength(8);
  });
  it('NA S. 221: S = 1 : 20 → auf L = 20 mm ist H − h = 1 mm; Tab. 222/1 Winkel', () => {
    expect(neigungS(21, 20, 20)).toBeCloseTo(1 / 20, 9);
    expect(gms(neigungGrad(1 / 20))).toBe('2° 51\' 45"');
    expect(gms(neigungGrad(1 / 10))).toBe('5° 42\' 38"');
    for (const n of NEIGUNG) {
      expect(100 / n.x, n.anw).toBeCloseTo(n.proz, 1);
      // 1 : 7,142857: Buch 7° 58' 16", gerechnet 7° 58' 11" (Abweichung im Buch, < 0,002°)
      expect(neigungGrad(1 / n.x), n.anw).toBeCloseTo(n.grad, 2);
    }
  });
});
