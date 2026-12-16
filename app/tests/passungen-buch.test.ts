// Tabellenwerte im Kapitel Passungen gegen Tabellenbuch S. 108 und S. 112 (Normen-Auszug S. 116): innere Zusammenhänge.
import { describe, expect, it } from 'vitest';
import { EBEN, ISO, LAUF, RECHTW } from '../src/faecher/zeichnung/passungen/aufgaben';

describe('Passungen: Tabellenwerte', () => {
  it('Toleranzbreite = Grundtoleranz je Nennmassbereich', () => {
    const IT: Record<string, [number, number, number]> = { '10-18': [11, 18, 27], '18-30': [13, 21, 33], '30-50': [16, 25, 39], '50-65': [19, 30, 46], '65-80': [19, 30, 46] };
    for (const [b, t] of Object.entries(ISO)) for (const [k, [u, o]] of Object.entries(t)) {
      expect(o - u, `${b} ${k}`).toBe(IT[b][+k.slice(-1) - 6]);
    }
  });
  it('Beispiele aus der Tabelle Einheitsbohrung', () => {
    expect(ISO['10-18'].g6).toEqual([-17, -6]);
    expect(ISO['50-65'].n6).toEqual([20, 39]);
    expect(ISO['50-65'].r6).toEqual([41, 60]);
    expect(ISO['65-80'].r6).toEqual([43, 62]); // nur r, s … sind ab 65 mm anders (TB S. 106, 108)
    expect(ISO['65-80'].n6).toEqual([20, 39]);
  });
  it('Allgemeintoleranzen Form und Lage: H feiner als K feiner als L, grösseres Mass nie feiner', () => {
    for (const T of [EBEN, RECHTW]) {
      T.H.forEach((h, i) => { expect(h).toBeLessThan(T.K[i]); expect(T.K[i]).toBeLessThan(T.L[i]); });
      for (const z of Object.values(T)) z.forEach((w, i) => i && expect(w).toBeGreaterThan(z[i - 1]));
    }
    expect([EBEN.K[3], RECHTW.K[0], LAUF.K]).toEqual([0.4, 0.4, 0.2]);
  });
});
