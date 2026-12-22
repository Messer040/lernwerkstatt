// GPS-Paket G4: Tabellenwerte aus dem Normen-Auszug (Tab. 114/1, 116/2, 116/3) und Beispiele aus NA Fig. 121 und Guide S. 146–147.
import { describe, expect, it } from 'vitest';
import { ab2768m } from '../src/faecher/zeichnung/gps-grundsaetze/aufgaben4';
import { LAUF, RECHTW } from '../src/faecher/zeichnung/passungen/aufgaben';
import type { Task } from '../src/core/types';
import { AUFGABEN as ALLE, rechtwK } from '../src/faecher/zeichnung/gps-zeichnung-lesen/aufgaben';

const AUFGABEN = ALLE as Task[];

describe('G4: Ganze Zeichnung lesen', () => {
  it('Tab. 114/1 Klasse m und Fig. 121/2 (Masse 72,5, 50, 8, 6)', () => {
    expect([3, 6, 7, 30, 31, 120, 121, 400].map(ab2768m)).toEqual([0.1, 0.1, 0.2, 0.2, 0.3, 0.3, 0.5, 0.5]);
    expect([72.5, 50, 8, 6].map(ab2768m)).toEqual([0.3, 0.3, 0.2, 0.1]);
  });
  it('Tab. 116/2 und 116/3', () => {
    expect([16, 100, 101, 301].map(rechtwK)).toEqual([0.4, 0.4, 0.6, 0.8]);
    expect(RECHTW.H[0]).toBe(0.2); // Fig. 121/2: Rechtwinkligkeit 0,2 zu C
    expect(LAUF).toEqual({ H: 0.1, K: 0.2, L: 0.5 });
  });
  it('gz7: genau ein Merkmal ist ausserhalb', () => {
    const t = AUFGABEN.find((x) => x.id === 'gz7')!;
    const zahl = (s: string) => Number(s.replace(',', '.'));
    for (let i = 0; i < 500; i++) {
      const p = t.gen();
      const e = 1e-9, ist = p.ist.map(zahl);
      const bad = [Math.abs(ist[0] - p.L) > ab2768m(p.L) + e, 2 * Math.abs(ist[1] - p.h) > p.tP / 100 + e, ist[2] > 0.05, ist[3] > rechtwK(16), Math.abs(ist[4] - 18) > ab2768m(18) + e];
      expect(bad.filter(Boolean).length).toBe(1);
      expect(bad[p.schlecht]).toBe(true);
    }
  });
  it('gz5: genau zwei Stellen falsch, eine davon ein Rahmen; Masskette geht auf', () => {
    const t = AUFGABEN.find((x) => x.id === 'gz5')!;
    for (let i = 0; i < 200; i++) {
      const p = t.gen();
      expect(new Set(p.falsch).size).toBe(2);
      expect(Math.min(...p.falsch)).toBeLessThan(5);
    }
    const w = AUFGABEN.find((x) => x.id === 'gz3')!.gen();
    expect(w.l.reduce((a: number, b: number) => a + b, 0)).toBe(w.T);
  });
});
