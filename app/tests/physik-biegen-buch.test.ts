// Gestreckte Länge: Buchbeispiele Fachkunde Metall S. 112–113 und Tabellenbuch Metall S. 386–387 nachgerechnet.
import { describe, expect, it } from 'vitest';
import { V90, auf, bogen, v90 } from '../src/faecher/physik/biegen/rechnen';
import { V90 as V_ZEICHNEN } from '../src/faecher/zeichnung/zeichnungen-lesen/daten';
import { AUFGABEN } from '../src/faecher/physik/biegen/aufgaben';

describe('Biegen: Buchwerte', () => {
  it('FK S. 112 Haken: d_m = 114 mm, 150°, l1 = 30, l3 = 50 ergibt L = 229 mm', () => {
    expect(bogen(55, 4, 150)).toBeCloseTo(149.2, 1);
    expect(Math.round(30 + bogen(55, 4, 150) + 50)).toBe(229);
  });
  it('FK S. 113 Halter: s = 1, r = 1 und 1,6 ergibt L = 126 mm', () => {
    expect(40 + 60 + 30 - v90(1, 1) - v90(1.6, 1)).toBeCloseTo(126, 6);
  });
  it('TB S. 386 Beispiel: 25 + 20 + 15 − 2 · 4,5 = 51 mm', () => {
    expect(auf(25 + 20 + 15 - 2 * v90(4, 2))).toBe(51);
  });
  it('Tabelle TB S. 387 passt zur Formel mit k auf derselben Seite (auf 0,1 mm)', () => {
    for (const [r, zeile] of Object.entries(V90)) for (const [s, v] of zeile) {
      const k = Math.min(1, 0.65 + 0.5 * Math.log10(+r / s));
      const x = 2 * (+r + s) - (Math.PI / 2) * (+r + (s / 2) * k);
      expect(Math.abs(x - v), `r ${r}, s ${s}: Formel ${x.toFixed(2)}, Tabelle ${v}`).toBeLessThan(0.16);
    }
  });
  it('gleiche Werte wie im Auszug von Zeichnungen lesen', () => {
    for (const [r, zeile] of Object.entries(V_ZEICHNEN)) for (const [s, v] of zeile) expect(v90(+r, s)).toBe(v);
  });
  it('alle Aufgaben nehmen nur Wertepaare, die in der Tabelle stehen', () => {
    for (const t of AUFGABEN) for (let i = 0; i < 60; i++) { const p = t.gen(); expect(() => t.asks(p), t.id).not.toThrow(); }
  });
});
