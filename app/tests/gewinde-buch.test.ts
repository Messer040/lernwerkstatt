// Gewinde (P20): Buchwerte aus Normen-Auszug und Tabellenbuch nachgerechnet.
import { describe, expect, it } from 'vitest';
import { AUFGABEN_NA } from '../src/faecher/zeichnung/gewinde/aufgaben-na';
import { FEIN_NA, FREISTICH_TB, REGEL_TB, freistichAussen, freistichInnen, freistichText, linienAbstand } from '../src/faecher/zeichnung/gewinde/daten';

describe('Kernloch (NA Tab. 234/1, TB S. 214)', () => {
  it('Feingewinde: D_B = d − P (Fussnote NA)', () => {
    for (const [d, P, db] of FEIN_NA) expect(db).toBeCloseTo(d - P, 6);
  });
  it('Regelgewinde: Tabellenbohrer ≈ d − P, höchstens 0,05 mm daneben', () => {
    for (const [d, r] of Object.entries(REGEL_TB)) expect(Math.abs(Number(d) - r.P - r.bohrer)).toBeLessThanOrEqual(0.05 + 1e-9);
  });
  it('Buchbeispiele: M10 → 8,5, M8 → 6,8, M12 → 10,2; SW M20 = 30', () => {
    expect(REGEL_TB[10].bohrer).toBe(8.5);
    expect(REGEL_TB[8].bohrer).toBe(6.8);
    expect(REGEL_TB[12].bohrer).toBe(10.2);
    expect(REGEL_TB[20].sw).toBe(30);
  });
  it('Steigungen Regel- und Freistichtabelle stimmen überein', () => {
    for (const [d, f] of Object.entries(FREISTICH_TB)) expect(REGEL_TB[Number(d)].P).toBe(f.P);
  });
});

describe('Gewindefreistich DIN 76-1 (TB S. 90)', () => {
  it('M16 aussen wie Klausur Bemassung und TB S. 121: ⌀13 h13×4,5×R1', () => {
    expect(freistichAussen(16)).toEqual({ dg: 13, g: 4.5, r: 1 });
    expect(freistichText(16, 'aussen')).toBe('⌀13 h13×4,5×R1');
  });
  it('M16 innen Form C: ⌀16,5 H13×8×R1', () => {
    expect(freistichInnen(16)).toEqual({ dg: 16.5, g: 8, r: 1 });
    expect(freistichText(16, 'innen')).toBe('⌀16,5 H13×8×R1');
  });
  it('Freistich aussen kleiner als der Kern, innen grösser als d', () => {
    for (const d of Object.keys(FREISTICH_TB).map(Number)) {
      expect(freistichAussen(d).dg).toBeLessThan(d - 1.2269 * REGEL_TB[d].P); // d3 nach TB S. 214
      expect(freistichInnen(d).dg).toBeGreaterThan(d);
    }
  });
  it('M20: ⌀16,4 h13×5,6×R1,2', () => {
    expect(freistichText(20, 'aussen')).toBe('⌀16,4 h13×5,6×R1,2');
  });
});

describe('Linienabstand (NA S. 82, 2.6.1.1.3)', () => {
  it('M10, Linie 0,5 mm: 1 mm', () => {
    expect(linienAbstand(10, 0.5)).toEqual({ empf: 1, min: 1, zeichnen: 1 });
  });
  it('M6, Linie 0,5 mm: d/10 = 0,6 zu klein → 1 mm', () => {
    expect(linienAbstand(6, 0.5).zeichnen).toBe(1);
  });
  it('M20, Linie 0,7 mm: 2 mm; bei dünner Linie gilt 0,7 mm als Minimum', () => {
    expect(linienAbstand(20, 0.7).zeichnen).toBe(2);
    expect(linienAbstand(4, 0.3).min).toBe(0.7);
  });
});

describe('Auswahlantworten gw24–gw34 (Kontrolle 11.12.)', () => {
  it('gw26: jedes Thema genau einmal, sonst verrät das Gegenstück die Antwort', () => {
    const t = AUFGABEN_NA.find((x) => x.id === 'gw26')!;
    for (let n = 0; n < 300; n++) {
      const p = t.gen();
      const themen = p.s.map((x: { t: string }) => x.t.split(' ').slice(0, 2).join(' '));
      expect(new Set(themen).size).toBe(4);
    }
  });
  it('Antworten gleich lang (höchstens Faktor 1,35), richtige an wechselnden Stellen', () => {
    for (const t of AUFGABEN_NA.filter((x) => !['gw26', 'gw28', 'gw34'].includes(x.id))) {
      const stellen = new Set<number>();
      for (let n = 0; n < 200; n++) {
        for (const a of t.asks(t.gen())) {
          if (!('kind' in a) || a.kind !== 'choice') continue;
          const L = a.opts.map((o) => o.length);
          expect(Math.max(...L) / Math.min(...L), `${t.id}: ${a.opts.join(' | ')}`).toBeLessThanOrEqual(1.35);
          expect(a.opts.join(' '), `${t.id}: keine Normnummer in den Antworten`).not.toMatch(/ISO|DIN/);
          stellen.add(a.a);
        }
      }
      if (stellen.size) expect(stellen.size, t.id).toBeGreaterThanOrEqual(3);
    }
  });
});
