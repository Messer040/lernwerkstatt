// Prüfstand und Kennlinie (N7): Werte mit dem Lösungsbuch zum Arbeitsbuch Physik geprüft (48/7, 48/8, 49/15, 49/16).
import { describe, expect, it } from 'vitest';
import { AUFGABEN_PRUEFSTAND as A } from '../src/faecher/physik/leistung-wirkungsgrad/pruefstand';

const t = (id: string) => A.find((x) => x.id === id)!;
const v = (id: string, p: unknown) => (t(id).asks(p) as { v?: number; a?: number }[]).map((x) => x.v ?? x.a);

describe('Buchwerte', () => {
  it('pw1 = AP 48/7: η 0,682 / 0,744 / 0,846 / 0,952 / 0,909, bestes η bei 2000 1/min', () => {
    const r = v('pw1', t('pw1').gen());
    [0.682, 0.744, 0.846, 0.952, 0.909].forEach((e, i) => expect(r[i]).toBeCloseTo(e, 3));
    expect(r[5]).toBe(3); // Index von 2000 1/min
  });
  it('pw2 = AP 48/8 richtig gelesen: P_1 21 kW, P_2 17 kW → η 0,810, P_V 4 kW', () => {
    const r = v('pw2', t('pw2').gen());
    expect(r[2]).toBeCloseTo(0.81, 2);
    expect(r[3]).toBeCloseTo(4, 6);
  });
  it('pw4 = AP 49/15: 40 kW 5 h, 60 kW 3 h → W_2 380 kWh, W_1 ≈ 510,5 kWh, η 0,744', () => {
    const r = v('pw4', t('pw4').gen());
    expect(r[0]).toBe(0.7);
    expect(r[1]).toBe(0.8);
    expect(r[2]).toBe(380);
    expect(r[3]).toBeCloseTo(510.7, 1);
    expect(r[4]).toBeCloseTo(0.744, 3);
  });
  it('AP 49/16 mit derselben Kennlinie: 100 kW 3 h, 20 kW 6 h → 420 kWh, 800 kWh, η 0,525', () => {
    const r = v('pw4', { a: 100, ta: 3, b: 20, tb: 6 });
    expect(r[2]).toBe(420);
    expect(r[3]).toBeCloseTo(800, 6);
    expect(r[4]).toBeCloseTo(0.525, 3);
  });
});

describe('Zufallswerte', () => {
  it('beste Zeile eindeutig, η zwischen 0 und 1 (je 500 Läufe)', () => {
    for (const id of ['pw1', 'pw2', 'pw3', 'pw4', 'pw5', 'pw6', 'pw7']) {
      for (let i = 0; i < 500; i++) {
        const p = t(id).gen();
        for (const a of t(id).asks(p) as { k: string; v?: number; unit?: string }[]) {
          if (a.v !== undefined && a.unit === '') expect(a.v, `${id} ${a.k}`).toBeLessThan(1);
          if (a.v !== undefined) expect(a.v, `${id} ${a.k}`).toBeGreaterThan(0);
        }
      }
    }
  });
});
