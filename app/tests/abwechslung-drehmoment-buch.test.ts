// Physik Drehmoment, «Abwechslung» (22.12.2026): Buchwerte aus dem Lösungsbuch zum Arbeitsbuch Physik 2018 (S. 25–31).
// Das Buch rechnet mit g = 10 N/kg, die App mit g = 9,81 m/s² (Umrechnung mit Faktor 0,981).
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import type { Task } from '../src/core/types';
import { ABWECHSLUNG } from '../src/faecher/physik/drehmoment/abwechslung';

const kap = FAECHER.find((f) => f.id === 'physik')!.kapitel.find((k) => k.id === 'dreh')!;
const buchP = new Map(ABWECHSLUNG.map((t) => [t.id, (t.gen as unknown as { vorschau?: () => unknown }).vorschau?.()]));
const t = (id: string): Task => kap.aufgaben.find((x) => x.id === id)!;
const wert = (id: string, i: number) => (t(id).asks(buchP.get(id))[i] as { v: number }).v;

describe('Arbeitsbuch Physik S. 25–31 (Drehmoment, Schwerpunkt)', () => {
  it('d31 28/14 (Lösungsbuch): r = 37,5 mm, D = 70 mm', () => {
    expect(wert('d31', 0)).toBeCloseTo(37.5, 6);
    expect(wert('d31', 1)).toBeCloseTo(70, 6);
  });
  it('d32 25/6 (Lösungsbuch 20 m mit g = 10): 20 m : 0,981 = 20,39 m', () => expect(wert('d32', 2) * 0.981).toBeCloseTo(20, 6));
  it('d33 28/13 (Lösungsbuch 14 kN mit g = 10): 13,73 kN, Hebelarm 10 m', () => {
    expect(wert('d33', 1)).toBeCloseTo(10, 6);
    expect(wert('d33', 2) / 0.981).toBeCloseTo(14, 6);
  });
  it('d34 Tabellenbuch S. 232: M12, 8.8, µ = 0,12 → 84 N·m; F = 210 N, l = 560 mm (gerechnet)', () => {
    expect([0, 1, 2].map((i) => wert('d34', i))).toEqual([84, 210, 560]);
  });
  it('d35 25/7 (Lösungsbuch): M = 212 N·m', () => expect(wert('d35', 1)).toBeCloseTo(212, 6));
  it('d36 30/Beispiel 2: x = 22 mm, y = 12 mm (gerundet)', () => {
    expect(Math.round(wert('d36', 1))).toBe(22);
    expect(Math.round(wert('d36', 2))).toBe(12);
  });
  it('d36 31/3 und 31/4 (Lösungsbuch): 23,7 / 23,7 mm und 36 / 11,4 mm', () => {
    const v = (p: object) => t('d36').asks(p).slice(1).map((a) => (a as { v: number }).v);
    expect(v({ b: 80, h: 80, t: 10 })[0]).toBeCloseTo(23.7, 1);
    // Lösungsbuch rundet 11,416 → 11,4 und 36,396 → 36
    const [x, y] = v({ b: 100, h: 50, t: 8 });
    expect(Math.round(x)).toBe(36);
    expect(y).toBeCloseTo(11.4, 1);
  });
  it('d37 31/6 (Lösungsbuch): A = 24,23 cm², x = 60,7 mm; 31/p1: S wandert nach links', () => {
    expect(wert('d37', 0) / 2423).toBeCloseTo(1, 3);
    expect(wert('d37', 1) / 60.7).toBeCloseTo(1, 2);
    const a = t('d37').asks(buchP.get('d37'))[2] as { opts: string[]; a: number };
    expect(a.opts[a.a]).toBe('nach links');
  });
  it('d37: Bohrung und Durchbruch passen ins Blech, Aussage c) stimmt gerechnet', () => {
    for (let i = 0; i < 200; i++) {
      const p = t('d37').gen(), xs = (q: object) => (t('d37').asks({ ...p, ...q })[1] as { v: number }).v;
      expect(p.xn + p.ln).toBeLessThan(p.xd - p.d / 2);
      expect(p.xd + p.d / 2).toBeLessThan(p.L);
      const neu = p.v === 0 ? xs({ d: p.d + 1 }) : p.v === 1 ? xs({ d: 0 }) : xs({ bn: p.bn + 1 });
      expect(neu < xs({}), `v = ${p.v}`).toBe(p.v === 0);
    }
  });
});
