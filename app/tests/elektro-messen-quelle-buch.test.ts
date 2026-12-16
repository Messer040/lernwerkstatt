// Brückenschaltung, Widerstand messen, Spannungsquelle: Buchbeispiele aus Fachkunde Elektrotechnik S. 54–59 nachgerechnet.
import { describe, expect, it } from 'vitest';
import { AUFGABEN, rSpannungsfehler, rStromfehler, teiler } from '../src/faecher/elektro/messen-quelle/aufgaben';
import { bruecke, ersatzquelle, messen } from '../src/faecher/elektro/messen-quelle/bilder';

const werte = (id: string, p: unknown) => (AUFGABEN.find((x) => x.id === id)!.asks(p) as { v?: number }[]).map((a) => a.v);

describe('Fachkunde Elektrotechnik S. 54–55 (Brücke)', () => {
  it('S. 54 Beispiel: R2 = 40, R3 = 25, R4 = 50 Ω → R1 = 20 Ω; Versuch 2 ist abgeglichen, Versuch 1 nicht', () => {
    expect((40 * 25) / 50).toBe(20);
    expect(teiler(10, 75, 150)).toBeCloseTo(teiler(10, 50, 100), 10);
    expect(teiler(10, 75, 75)).not.toBeCloseTo(teiler(10, 50, 100), 1);
  });
  it('S. 55 Beispiel: NTC 1,2 kΩ → 0,5 kΩ an 10 V: U2 = 5 V, U4 = 2,94 V, U_AB = 2,06 V', () => {
    expect(teiler(10, 1.2, 0.5)).toBeCloseTo(2.94, 2);
    const [r3, , , uab] = werte('wsq5', { k: 1.2, w: 0.5, U: 10, o: [[0, 1, 2], [0, 1, 2]] }) as number[];
    expect(r3).toBe(1.2);
    expect(uab).toBeCloseTo(2.06, 2);
  });
  it('wsq2: alle Brücken sind abgeglichen', () => {
    for (let n = 0; n < 200; n++) {
      const p = AUFGABEN.find((x) => x.id === 'wsq2')!.gen() as { r: number[] };
      expect(p.r[0] / p.r[1]).toBeCloseTo(p.r[2] / p.r[3], 10);
    }
  });
});

describe('S. 56 (Widerstand messen): Korrektur gegen die simulierte Schaltung', () => {
  it('Spannungs- und Stromfehlerschaltung geben den wahren Wert zurück', () => {
    for (const R of [2, 47, 1000, 220000]) {
      const RiA = 1, RiV = 1e6, I = 0.01;
      expect(rSpannungsfehler(I * (R + RiA), I, RiA)).toBeCloseTo(R, 6);
      const U = 5;
      expect(rStromfehler(U, U / R + U / RiV, RiV) / R).toBeCloseTo(1, 9);
    }
  });
});

describe('S. 57–59 (Spannungsquelle)', () => {
  it('S. 58 Beispiel 1: 9,3 V und 2,9 A → 3,2 Ω, höchstens 0,25 A bei 0,8 V', () => {
    const [Ri, I] = werte('wsq13', { U0: 9.3, IK: 2.9, dU: 0.8 }) as number[];
    expect(Ri).toBeCloseTo(3.2, 1);
    expect(I).toBeCloseTo(0.25, 2);
  });
  it('S. 58 Beispiel 2: 1,5 V → 1,45 V an 3 Ω: Ri = 0,10 Ω', () => expect((1.5 - 1.45) / (1.45 / 3)).toBeCloseTo(0.1, 2));
  it('S. 59 Beispiel: 10 V, 20 Ω → 20 Ω, 1,25 W', () => expect(werte('wsq15', { U0: 10, Ri: 20, o: [[0, 1, 2]] }).slice(0, 3)).toEqual([20, 5, 1.25]));
  it('S. 57 Messreihe: ΔU : ΔI zwischen 11,0 V / 0,55 A und 8,1 V / 1,35 A ≈ 3,6 Ω', () => expect((11 - 8.1) / (1.35 - 0.55)).toBeCloseTo(3.6, 1));
});

describe('S. 61 (Galvanische Elemente)', () => {
  it('Cu und Zn: 1,1 V', () => expect((werte('wsq18', { un: { n: 'Zn', e: -0.76 }, n: 3 })[0])).toBeCloseTo(1.1, 9));
  it('Tabellenbuch S. 210, Cu und Al: 2,01 V', () => expect((werte('wsq18', { un: { n: 'Al', e: -1.67 }, n: 3 })[0])).toBeCloseTo(2.01, 9));
});

describe('Pfeile in den Bildern', () => {
  it('alle senkrechten Spannungspfeile zeigen von plus (oben) nach minus (unten)', () => {
    for (const s of [bruecke(), messen('spannung'), messen('strom'), ersatzquelle()]) {
      const p = [...s.querySelectorAll('line[stroke="#1d5a9e"][marker-end]')].filter((z) => z.getAttribute('x1') === z.getAttribute('x2'));
      expect(p.length).toBeGreaterThan(0);
      for (const z of p) expect(Number(z.getAttribute('y2'))).toBeGreaterThan(Number(z.getAttribute('y1')));
    }
  });
});
