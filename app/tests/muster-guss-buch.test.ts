// Prüft das Paket «Gussteil: roh und bearbeitet» gegen Werte aus Normen-Auszug und Tabellenbuch.
import { describe, expect, it } from 'vitest';
import { MUSTER, rohB, rohD, rohH, zapfenD } from '../src/faecher/zeichnung/musterzeichnungen/guss-bilder';
import { H7, bockMass, zMin } from '../src/faecher/zeichnung/musterzeichnungen/guss';
import { ISO } from '../src/faecher/zeichnung/passungen/aufgaben';
import { gussToleranz } from '../src/faecher/fertigung/urformen/rechnen';

describe('Gussteil: Buchwerte', () => {
  it('Formschräge wie NA Fig. 156/3: ⌀44, L = 80, 2° gibt ⌀49,587', () => {
    expect(zapfenD({ art: 'TP', d: 44, ho: 80, hu: 80, w: 2 }).t).toBeCloseTo(49.587, 3);
  });
  it('TP: Nennmass an der Kante, TM: Nennmass in der Teilungsebene (NA 2.15.1.4.2)', () => {
    const P = zapfenD({ art: 'TP', d: 80, ho: 35, hu: 25, w: 2 }), M = zapfenD({ art: 'TM', d: 80, ho: 35, hu: 25, w: 2 });
    expect(P.o).toBeCloseTo(80, 9);
    expect(P.t).toBeGreaterThan(P.u);
    expect(M.t).toBe(80);
    expect(M.o).toBeLessThan(M.u);
  });
  it('Gusstoleranzen TB: 63 mm und 17 mm', () => {
    expect(gussToleranz(63, 9)).toBe(2.0);
    expect(gussToleranz(64, 9)).toBe(2.2);
    expect(gussToleranz(17, 10)).toBe(2.4);
  });
  it('H7 wie die Tabelle der Passungen', () => {
    expect(H7[12]).toBe(ISO['10-18'].H7[1]);
    for (const d of [32, 35, 36]) expect(H7[d]).toBe(ISO['30-50'].H7[1]);
    // NA Tab. 107/1: über 3 bis 6 mm +12, über 6 bis 10 mm +15
    expect([H7[5], H7[6], H7[8], H7[10]]).toEqual([12, 12, 15, 15]);
  });
  it('Zugabe aus zwei Blättern, Winkelhebel NA S. 538/539: 34 roh, 28 fertig gibt 3 je Seite', () => {
    expect(rohB({ ...MUSTER, b: 28, zN: 3 })).toBe(34);
    expect(rohH(MUSTER)).toBe(63);
    expect(rohD(MUSTER)).toBe(30);
    expect(zMin(46, 2, 40)).toBe(2.5);
  });
  it('Zufallsmasse: Wand um die Bohrung ≥ 8 mm, Nabe schmaler als der Fuss, immer Zugabe übrig', () => {
    for (let i = 0; i < 300; i++) {
      const m = bockMass();
      expect(26 - m.D / 2).toBeGreaterThanOrEqual(8);
      expect(rohB(m)).toBeLessThan(60 - 6);
      for (const g of [8, 9, 10]) expect(zMin(rohB(m), gussToleranz(rohB(m), g), m.b)).toBeGreaterThan(1);
      expect(rohD(m)).toBeGreaterThanOrEqual(24);
    }
  });
});
