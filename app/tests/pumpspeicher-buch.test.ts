// Pumpspeicher-Zyklus p53, p54: Arbeitsbuch Physik 48/13 und 48/14 unabhängig nachgerechnet.
import { describe, expect, it } from 'vitest';
import { AUFGABEN_PUMPSPEICHER } from '../src/faecher/physik/leistung-wirkungsgrad/pumpspeicher';

const t = (id: string) => AUFGABEN_PUMPSPEICHER.find((x) => x.id === id)!;
const v = (id: string, p: unknown) => (t(id).asks(p) as { v: number }[]).map((x) => x.v);

describe('Lösungsbuch', () => {
  it('48/13: 173 600 m³, 77,76 MW, 52,73 MW, 233,28 MWh, 496,28 MWh, η = 0,47 (g = 10 N/kg)', () => {
    const V = ((90e6 / 0.8) * 3 * 3600) / (1000 * 10 * 700);
    expect(V / 1000).toBeCloseTo(173.57, 2);
    const PG = 0.9 * 0.96 * 90;
    expect(PG).toBeCloseTo(77.76, 6);
    const PM = (V * 1000 * 10 * 700) / (8 * 3600 * 0.8) / 1e6;
    expect(PM).toBeCloseTo(52.73, 2);
    expect(PG * 3).toBeCloseTo(233.28, 6);
    expect((PM * 8) / 0.85).toBeCloseTo(496.3, 1);
    expect((PG * 3) / ((PM * 8) / 0.85)).toBeCloseTo(0.8 * 0.96 * 0.9 * 0.85 * 0.8, 10);
  });
  it('p53 = 48/14: 2764,8 kWh im Wasser, 1911 kWh, 477,8 kW, η = 0,478', () => {
    const p = t('p53').gen();
    expect(p).toEqual({ P: 500, tP: 8, tT: 4, h: 60, e1: 0.8, e2: 0.96, e3: 0.9 });
    const [WB, V, W2, PG, eta] = v('p53', p);
    expect(WB).toBeCloseTo(2764.8, 6);
    expect(W2).toBeCloseTo(1911, 0);
    expect(PG).toBeCloseTo(477.8, 1);
    expect(eta).toBeCloseTo(0.478, 3);
    // Volumen fragt das Buch nicht: Kontrolle über die Lageenergie m · g · h
    expect((V * 1000 * 9.81 * 60) / 3.6e6).toBeCloseTo(2764.8, 6);
    expect(V).toBeCloseTo(16910, -1);
  });
});

describe('p54 umgekehrt', () => {
  it('30 kWh, 90 m, 0,7 und 0,65: 108 MJ, 154,3 MJ, 174,7 m³, 65,9 kWh', () => {
    const [W2, WB, V, W1] = v('p54', { W: 30, h: 90, eT: 0.7, eP: 0.65 });
    expect(W2).toBeCloseTo(108, 6);
    expect(WB).toBeCloseTo(154.29, 2);
    expect(V).toBeCloseTo(174.75, 1);
    expect(W1).toBeCloseTo(65.93, 2);
  });
  it('vorwärts gerechnet kommt der Verbrauch wieder heraus', () => {
    for (let i = 0; i < 50; i++) {
      const p = t('p54').gen(), [, , V, W1] = v('p54', p);
      expect(W1 * p.eP * p.eT).toBeCloseTo(p.W, 8);
      expect(((V * 1000 * 9.81 * p.h) / 3.6e6) * p.eT).toBeCloseTo(p.W, 8);
    }
  });
});

describe('Fehlermeldungen', () => {
  it('jeder Fehlwert ist klar vom Resultat und von den anderen Fehlwerten verschieden', () => {
    for (const x of AUFGABEN_PUMPSPEICHER) for (let i = 0; i < 100; i++) {
      const p = x.gen(), a = x.asks(p) as { v: number }[], f = x.fehler!(p);
      f.forEach((e, n) => {
        expect(Math.abs(e.v / a[e.ask].v - 1)).toBeGreaterThan(0.03);
        f.slice(n + 1).filter((o) => o.ask === e.ask).forEach((o) => expect(Math.abs(o.v / e.v - 1), `${x.id} ${e.msg} / ${o.msg}`).toBeGreaterThan(0.005));
      });
    }
  });
});
