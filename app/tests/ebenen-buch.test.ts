// Kapitel «GPS: Ringsum und Ebenen-Indikatoren»: Buchwerte aus NA S. 133–134, 138, TB S. 116 und innere Zusammenhänge.
import { describe, expect, it } from 'vitest';
import type { Task } from '../src/core/types';
import { AUFGABEN, RINGSUM, fenster, imBereich, kufenLaenge, linien, schiefMax, zonenRadien } from '../src/faecher/zeichnung/gps-ebenen/aufgaben';
import { flaechen } from '../src/faecher/zeichnung/gps-ebenen/bilder';

describe('GPS Ringsum und Ebenen-Indikatoren', () => {
  it('NA Fig. 134/1: Zone 0,2 an R40 und R20 gibt R40,1/R39,9 und R20,1/R19,9', () => {
    const [a, b] = zonenRadien(40, 20), [c, d] = zonenRadien(20, 20);
    [[a, 39.9], [b, 40.1], [c, 19.9], [d, 20.1]].forEach(([i, s]) => expect(i).toBeCloseTo(s, 6));
  });
  it('NA Fig. 138/2: 0,1 ganz und 0,05/200: ab 400 mm entscheidet die ganze Länge', () => {
    expect(schiefMax(200, 10, 5)).toBe(5);
    expect(schiefMax(400, 10, 5)).toBe(10);
    expect(schiefMax(800, 10, 5)).toBe(10);
  });
  it('TB S. 116: Geradheit 0,05 auf 20 mm bzw. 0,1 auf die ganze Länge', () => {
    expect(schiefMax(30, 10, 5, 20)).toBe(7.5);
    expect(schiefMax(60, 10, 5, 20)).toBe(10);
  });
  it('Quader: Bezugsfläche und Gegenfläche gehören nie zur Kontur', () => {
    const weg = { A: ['vorn', 'hinten'], B: ['unten', 'oben'], C: ['rechts', 'links'] } as const;
    for (const b of ['A', 'B', 'C'] as const) { expect(RINGSUM[b]).toHaveLength(4); weg[b].forEach((f) => expect(RINGSUM[b]).not.toContain(f)); }
    expect((['schraege', 'stufe', 'stufeFase', 'tform'] as const).map(flaechen)).toEqual([5, 6, 7, 8]);
  });
  it('Fenster, Linien, Bereich, Kontur', () => {
    expect(fenster([0, 1, 4, 3, 3])).toEqual([4, 0]);
    expect(linien([[1, 2], [3, 4], [5, 6]], 'quer')).toEqual([[1, 3, 5], [2, 4, 6]]);
    expect(imBereich([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 20, 40)).toEqual([2, 3, 4, 5, 6]);
    expect(kufenLaenge({ l1: 20, R1: 10, l2: 14, R2: 0, l3: 0 })).toBeCloseTo(34 + 5 * Math.PI, 6);
  });
  it('Auswahl: die richtige Antwort steht nicht immer an gleicher Stelle', () => {
    for (const t of AUFGABEN as Task[]) {
      const orte = new Set<string>();
      for (let i = 0; i < 60; i++) t.asks(t.gen()).forEach((a, j) => { if (a.kind === 'choice') orte.add(`${j}:${a.a}`); });
      expect(orte.size, t.id).toBeGreaterThan(2);
    }
  });
});
