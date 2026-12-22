// Physik Lagerkräfte, «Abwechslung» (22.12.2026): Buchwerte aus dem Lösungsbuch zum Arbeitsbuch Physik 2018 (S. 72–73).
import { describe, expect, it } from 'vitest';
import type { Task } from '../src/core/types';
import { probeWerte } from '../src/core/erst';
import { ABWECHSLUNG } from '../src/faecher/physik/lagerkraefte/abwechslung';

const t = (id: string): Task => ABWECHSLUNG.find((x) => x.id === id)!;
const P = new Map(ABWECHSLUNG.map((x) => [x.id, probeWerte(x)]));
const wert = (id: string, i: number) => (t(id).asks(P.get(id))[i] as { v: number }).v;

describe('Arbeitsbuch Physik S. 72–73 (Auflagerkräfte)', () => {
  it('l37 72/7b (Lösungsbuch): 197,5 N, 1950 N, F_A = 1960 N, F_B = 1857 N', () => {
    expect(wert('l37', 0)).toBeCloseTo(197.5, 6);
    expect(wert('l37', 1)).toBeCloseTo(1950, 6);
    expect(Math.round(wert('l37', 2))).toBe(1960);
    expect(Math.round(wert('l37', 3))).toBe(1857);
  });
  it('l38 73/18 (Lösungsbuch): 14,8 kN, nicht überladen, 1492 mm', () => {
    expect(wert('l38', 0)).toBeCloseTo(14.8, 6);
    expect((t('l38').asks(P.get('l38'))[1] as { a: number }).a).toBe(1);
    expect(Math.round(wert('l38', 2))).toBe(1492);
  });
  it('l39 72/4: Aufgabe sagt 0,6 m, Lösungsbuch rechnet mit 0,8 m (467 N / 533 N). App nimmt 0,6 m → 452 N / 548 N', () => {
    expect(wert('l39', 0)).toBeCloseTo(6.2, 6);
    expect(wert('l39', 1)).toBeCloseTo((1000 * 2.8) / 6.2, 6);
    expect(wert('l39', 1) + wert('l39', 2)).toBeCloseTo(1000, 6);
    const v = t('l39').asks({ L: 8, FG: 1000, u: 0.8, v: 1.2 }) as { v: number }[];
    expect(Math.round(v[1].v)).toBe(467);
    expect(Math.round(v[2].v)).toBe(533);
  });
  it('l40 Tabellenbuch S. 160: IPE 200 → 22,4 kg/m; F_G = 1318 N, F_B = 1031 N, F_A = 487 N (gerechnet)', () => {
    expect(wert('l40', 0)).toBe(22.4);
    expect(wert('l40', 1)).toBeCloseTo(1318.46, 1);
    expect(wert('l40', 2)).toBeCloseTo(1031.08, 1);
    expect(wert('l40', 3)).toBeCloseTo(487.39, 1);
  });
  it('l41 72/5 (Lösungsbuch): 8,496 kN und 7,004 kN', () => {
    expect(wert('l41', 1)).toBeCloseTo(8.496, 3);
    expect(wert('l41', 2)).toBeCloseTo(7.004, 3);
  });
  it('l42 73/12 (Lösungsbuch): 40,65 kN und 41,85 kN', () => {
    expect(wert('l42', 1)).toBeCloseTo(40.65, 6);
    expect(wert('l42', 2)).toBeCloseTo(41.85, 6);
  });
  it('alle Kräfte positiv, auch mit Zufallswerten', () => {
    for (const x of ABWECHSLUNG) for (let i = 0; i < 300; i++) for (const a of x.asks(x.gen())) if ('v' in a) expect(a.v, x.id).toBeGreaterThan(0);
  });
});
