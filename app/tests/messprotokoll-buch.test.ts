// Messprotokoll und Kennlinien: Buchbeispiele aus dem Automatiker-Lehrgang S. 29–53 nachgerechnet.
import { describe, expect, it } from 'vitest';
import { messprotokoll } from '../src/faecher/elektro/messprotokoll';
import * as R from '../src/faecher/elektro/messprotokoll/rechnen';

const t = (id: string) => messprotokoll.aufgaben.find((x) => x.id === id)!;
const v = (id: string, p: unknown) => (t(id).asks(p) as { v?: number }[]).map((x) => x.v!);
const o = [[0, 1, 2], [0, 1, 2]];

describe('Automatiker-Lehrgang', () => {
  it('S. 29: 7 W an 100, 220, 330 Ω → I_max und U_max', () => {
    for (const [r, i, u] of [[100, 265, 26], [220, 178, 39], [330, 146, 48]]) {
      expect(Math.round(R.iMax(7, r) * 1000)).toBe(i);
      expect(Math.round(R.uMax(7, r))).toBe(u);
    }
    const [i, u, s] = v('pk2', { P: 7, R: 100 });
    expect(i).toBeCloseTo(264.6, 1); expect(u).toBeCloseTo(26.46, 2); expect(s).toBe(24);
  });
  it('S. 30: Messreihe R1 passt zu 100 Ω (± 2 %)', () => {
    [29.8, 59.4, 89.7, 118.5, 149.1, 178, 208.2, 238.2].forEach((i, k) => expect(Math.abs(R.abw(((3 * (k + 1)) / i) * 1000, 100))).toBeLessThan(2));
  });
  it('S. 32: Erwärmung von 20 °C, Zwischenwert bei 5 min etwa 45 °C', () => {
    [[1, 27.3], [2, 33.2], [3, 38], [4, 42], [6, 48], [8, 51.9], [10, 54.6], [12, 56.4]].forEach(([x, y]) => expect(Math.abs(R.waerme(x, 20, 40, 5) - y)).toBeLessThan(0.2));
    expect(v('pk10', { t0: 20, d: 40, T: 5, o })[1]).toBeCloseTo(45.3, 1);
  });
  it('S. 38: RCD-Prüfung mit 24 V, 680 Ω und 2,5 kΩ, Auslösung bei 16 mA', () => {
    const [a, b, c] = v('pk17', { U: 24, R1: 680, R2: 2500, I: 16, o: o[0] });
    expect(a).toBeCloseTo(7.55, 2); expect(b).toBeCloseTo(35.3, 1); expect(c).toBeCloseTo(820, 6);
    expect((16 + 15 + 16) / 3).toBeCloseTo(15.7, 1);
  });
  it('S. 40: Glühlampe 24 V, Widerstand steigt von 120 Ω bei 6 V auf 208 Ω bei 24 V', () => {
    expect(R.LAMPE_BUCH).toHaveLength(24);
    expect([R.LAMPE_BUCH[0], R.LAMPE_BUCH[5], R.LAMPE_BUCH[11], R.LAMPE_BUCH[23]]).toEqual([16.7, 50, 76.5, 115.5]);
    const p = t('pk7').gen(); // erster Aufruf = Buchwerte
    const [a, b, c] = v('pk7', { ...(p as object), UN: 24, IN: 115.5, tab: R.LAMPE_BUCH, u1: 6 });
    expect(a).toBeCloseTo(120, 6); expect(b).toBeCloseTo(207.8, 1); expect(c).toBeCloseTo(2.77, 2);
  });
  it('S. 43: indirekte Widerstandsmessung', () => {
    expect(9.71 / 0.2057).toBeCloseTo(47.2, 1);
    expect(v('pk12', { R: 100, U: 9.75, I: 100.7, o })[0]).toBeCloseTo(96.8, 1); // Buch rechnet im Text mit 9,71 V, Resultat stimmt nur mit 9,75 V
    expect(9.72 / 0.97e-3).toBeCloseTo(10020.6, 1);
    expect(9.72 / 0.1e-3).toBeCloseTo(97200, 3);
  });
  it('S. 45: Körper parallel zum Widerstand', () => {
    expect(v('pk14', { Rx: 470, RH: 220, o: o[0] })[0]).toBeCloseTo(149.9, 1);
    expect(R.parallel(75, 75)).toBe(37.5);
  });
  it('S. 46: Farbcode 33 kΩ, gemessen 31 kΩ → −6,1 %, ausserhalb ± 5 %', () => {
    const [n, d] = v('pk16', { a: 3, b: 3, n: 3, k: 31 / 33, o: o[0] });
    expect(n).toBe(33000); expect(d).toBeCloseTo(6.06, 2);
    expect(R.abw(153.3, 150)).toBeCloseTo(2.2, 1);
  });
  it('S. 49: indirekte Leistungsmessung an zwei Glühlampen', () => {
    expect(v('pk19', { UN: 230, PN: 100, U: 228.6, I: 428, o: o[0] })[0]).toBeCloseTo(97.8, 1);
    expect(23.6 * 0.0826).toBeCloseTo(1.95, 2);
  });
  it('S. 50: Vorzeichen des Wattmeters', () => {
    for (const [vI, vU, a] of [[false, false, 'positiv'], [true, false, 'negativ'], [false, true, 'negativ'], [true, true, 'positiv']] as const) {
      const ask = t('pk21').asks({ vI, vU, U: 230, I: 2, o: [[0, 1], [0, 1, 2, 3]] } as never)[1] as unknown as { opts: string[]; a: number };
      expect(ask.opts[ask.a]).toBe(a);
    }
  });
  it('S. 53: Drehstrommotor im Leerlauf, S = 1254,6 VA, cos φ = 0,159', () => {
    const [i, s, c] = v('pk24', { I: [1.82, 1.8, 1.84], U: 398, P: 200, o });
    expect(i).toBeCloseTo(1.82, 6); expect(s).toBeCloseTo(1254.6, 1); expect(c).toBeCloseTo(0.159, 3);
  });
});
