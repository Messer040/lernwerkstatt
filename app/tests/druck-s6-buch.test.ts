// Physik Druck: Paket S6 (22.12.2026). Aufgaben nach Arbeitsbuch Physik 2018, S. 65, 69 und 70, mit Buchwerten
// beim ersten Aufruf (erst). «Lösungsbuch» = Resultat steht so im Lösungsbuch (dort g ≈ 10 N/kg).
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';

const kap = FAECHER.find((f) => f.id === 'physik')!.kapitel.find((k) => k.id === 'druck')!;
const t = (id: string): Task => kap.aufgaben.find((x) => x.id === id)!;
const ask = (id: string, i: number) => t(id).asks(probeWerte(t(id)))[i];
const wert = (id: string, i: number) => (ask(id, i) as { v: number }).v;
const richtig = (id: string, i: number) => { const a = ask(id, i) as { opts: string[]; a: number }; return a.opts[a.a]; };

describe('Arbeitsbuch Physik: Gasflasche und Velopumpe', () => {
  it('dr38 69/11 (Lösungsbuch): 2320 l − 2080 l = 240 l', () => {
    expect(wert('dr38', 0)).toBeCloseTo(58 * 40 - 52 * 40, 9);
    expect(wert('dr38', 0)).toBeCloseTo(240, 9);
  });
  it('dr38 b) und c) (gerechnet): 2080 l − 40 l = 2040 l, 300 l aus 40 l gibt 7,5 bar weniger', () => {
    expect(wert('dr38', 1)).toBeCloseTo(2040, 9);
    expect(wert('dr38', 2)).toBeCloseTo(43.5, 9);
    // Probe: Gasmenge vorher minus nachher, absolut gerechnet
    expect((52 - (wert('dr38', 2) + 1)) * 40).toBeCloseTo(300, 9);
  });
  it('dr39 70/p1: p_abs = 2, 3, 4 bar gibt 1/2, 1/3, 1/4 der Länge', () => {
    expect(richtig('dr39', 0)).toBe('1/2, 1/3, 1/4');
    expect((ask('dr39', 0) as { opts: string[] }).opts).toHaveLength(5);
  });
  it('dr39 b) (gerechnet): 240 mm auf 40 mm gibt 6 bar absolut, 5 bar Überdruck', () => expect(wert('dr39', 1)).toBeCloseTo(5, 9));
});

describe('Arbeitsbuch Physik S. 65: Schwimmerventil', () => {
  it('dr40 65/11 (Lösungsbuch): F_1 = 24 N, F_A = 1837,5 : 280 = 6,56 N', () => {
    expect(wert('dr40', 0)).toBeCloseTo(24, 9);
    expect(wert('dr40', 1)).toBeCloseTo(6.5625, 6);
  });
  it('dr40 h: Lösungsbuch mit g = 10: 0,656 dm³ : 50 cm² = 13,1 cm; wir mit 9,81: 13,4 cm', () => {
    expect((wert('dr40', 2) * 9.81) / 10).toBeCloseTo(656.25 / 50, 6);
    expect(wert('dr40', 2)).toBeCloseTo(13.38, 2);
  });
  it('dr40: mehr Druck, grössere Tiefe', () => {
    const p = probeWerte(t('dr40')) as { p: number };
    const h = (x: number) => (t('dr40').asks({ ...p, p: x })[2] as { v: number }).v;
    expect(h(4)).toBeGreaterThan(h(3));
    expect(richtig('dr40', 3)).toBe('wird grösser');
  });
});
