// Abwechslung Runde 1, Kapitel Beschleunigung (22.12.2026): erster Aufruf mit Buchwerten, verglichen mit dem Lösungsbuch
// zum Arbeitsbuch Physik 2018 (S. 87–89).
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';

const kap = FAECHER.find((f) => f.id === 'physik')!.kapitel.find((k) => k.id === 'beschleunigung')!;
const t = (id: string): Task => kap.aufgaben.find((x) => x.id === id)!;
const wert = (id: string, i: number) => (t(id).asks(probeWerte(t(id)))[i] as { v: number }).v;

describe('Arbeitsbuch Physik S. 87–89', () => {
  it('b33 87/18 (Lösungsbuch): a = 0,4 m/s², F = 1,0 N, Bremskraft 3 N', () => {
    expect(wert('b33', 0)).toBeCloseTo(0.4, 6);
    expect(wert('b33', 1)).toBeCloseTo(1, 6);
    expect(wert('b33', 3)).toBeCloseTo(3, 6);
  });
  it('b34 89/29 (Lösungsbuch): F = 0,0981 N, m = 1,035 kg, a = 0,0948 m/s²; t für 1 m gerechnet 4,59 s', () => {
    expect(wert('b34', 0)).toBeCloseTo(0.0981, 6);
    expect(wert('b34', 1)).toBeCloseTo(1.035, 6);
    expect(wert('b34', 2)).toBeCloseTo(0.0948, 4);
    expect(wert('b34', 3)).toBeCloseTo(4.594, 2);
  });
  it('b35 89/30 (Lösungsbuch, dort auch mit g = 9,81): F_H = 2,453 N, Bremskraft 0,49 N, a = 0,544 (gerundet; genau 0,545) m/s²', () => {
    expect(wert('b35', 0)).toBeCloseTo(2.4525, 4);
    expect(wert('b35', 1)).toBeCloseTo(0.4905, 4);
    expect(wert('b35', 2)).toBeCloseTo(0.545, 4);
    expect(wert('b35', 3)).toBeCloseTo(0.25, 6);
  });
  it('b36 87/10 (Lösungsbuch): a = 200 m/s², F = 40 N', () => {
    expect(wert('b36', 1)).toBeCloseTo(200, 6);
    expect(wert('b36', 2)).toBeCloseTo(40, 6);
  });
  it('b37 87/9 (Lösungsbuch): a = 0,3475 m/s² (gerundet), F = 417 N', () => {
    expect(wert('b37', 0)).toBeCloseTo(0.3472, 3);
    expect(wert('b37', 1)).toBeCloseTo(416.7, 1);
    expect(wert('b37', 2)).toBeCloseTo(0.0354, 4);
  });
  it('b32 μ nach Tabellenbuch S. 38: a_max = 0,55 · 9,81 = 5,40 m/s²; aus 54 km/h in 2 s rutscht die Stahlplatte', () => {
    const a = t('b32').asks({ i: 0, v: 54, t: 2, o: [[0, 1, 2]] }) as unknown as { v: number; a: number; opts: string[] }[];
    expect(a[0].v).toBe(0.55);
    expect(a[1].v).toBeCloseTo(5.3955, 4);
    expect(a[2].v).toBeCloseTo(7.5, 6);
    expect(a[3].opts[a[3].a]).toMatch(/^Ja/);
  });
});
