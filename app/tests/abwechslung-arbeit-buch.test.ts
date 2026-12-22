// Abwechslung Runde 1, Kapitel Arbeit/Energie (22.12.2026): erster Aufruf mit Buchwerten, verglichen mit dem Lösungsbuch
// zum Arbeitsbuch Physik 2018. Das Buch rechnet mit g = 10 m/s², wir mit 9,81 m/s². Solche Werte sind hier selbst gerechnet.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';

const kap = FAECHER.find((f) => f.id === 'physik')!.kapitel.find((k) => k.id === 'arbeit')!;
const t = (id: string): Task => kap.aufgaben.find((x) => x.id === id)!;
const wert = (id: string, i: number) => (t(id).asks(probeWerte(t(id)))[i] as { v: number }).v;

describe('Arbeitsbuch Physik: Feder und Energie', () => {
  it('as6 22/18 (Lösungsbuch): Federweg 0,1 m, Länge 280 mm; c) gerechnet 9 N/mm · 140 mm = 1260 N', () => {
    expect(wert('as6', 0)).toBeCloseTo(100, 6);
    expect(wert('as6', 1)).toBeCloseTo(280, 6);
    expect(wert('as6', 2)).toBeCloseTo(1260, 6);
  });
  it('as6 Rechenweg mit Werten 22/17 (Lösungsbuch): 200 → 320 mm, 10 kN/m gibt 1200 N', () => {
    expect((t('as6').asks({ R: 10, L0: 200, F: 500, L2: 320 })[2] as { v: number }).v).toBeCloseTo(1200, 6);
  });
  it('as7 22/15 (Lösungsbuch): parallel 0,25 m, Anordnung 2 im Buch (= unsere 3) 0,75 m; Reihe gerechnet 1,0 m', () => {
    expect(wert('as7', 0)).toBeCloseTo(250, 6);
    expect(wert('as7', 1)).toBeCloseTo(1000, 6);
    expect(wert('as7', 2)).toBeCloseTo(750, 6);
  });
  it('as7 22/16 a (Lösungsbuch): R = 20 N/m, F = 1 N in Reihe gibt 0,1 m', () => {
    expect((t('as7').asks({ R: 20, F: 1, o: [[0, 1, 2, 3]] })[1] as { v: number }).v).toBeCloseTo(100, 6);
  });
  it('as9 93/11: g = 9,81 gibt v_B = 3,99 m/s und v_C = 2,85 m/s (Buch mit g = 10: v_B = 4,03 m/s)', () => {
    expect(wert('as9', 0)).toBeCloseTo(3.9931, 3);
    expect(wert('as9', 1)).toBeCloseTo(2.8457, 3);
    expect(wert('as9', 0) / 4.03).toBeCloseTo(1, 1);
  });
  it('as10 93/13 (Lösungsbuch): W_k = 135 kJ, Δt = 8,44 K', () => {
    expect(wert('as10', 1)).toBeCloseTo(135, 6);
    expect(wert('as10', 2)).toBeCloseTo(8.44, 2);
  });
  it('as11 93/12: g = 9,81 gibt 11,26 m/s (Buch mit g = 10: 11,18 m/s), h_max = 11,47 m', () => {
    expect(wert('as11', 1)).toBeCloseTo(11.265, 2);
    expect(wert('as11', 2)).toBeCloseTo(11.468, 2);
  });
  it('as8 Messreihe (gerechnet): 100 g pro 10 mm gibt R = 0,0981 N/mm', () => {
    const p = { L0: 80, c: 10, z: 4, mx: 240 };
    const a = t('as8').asks(p) as unknown as { v: number; a: number; opts: string[] }[];
    expect(a[0].v).toBe(30);
    expect(a[1].v).toBeCloseTo(0.0981, 6);
    expect(a[2].opts[a[2].a]).toBe('500 g');
    expect(a[3].v).toBe(240);
  });
});
