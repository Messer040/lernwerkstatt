// Buchwerte zum Kapitel «Zeichnungen lesen» (Paket P37, 11.12.2026):
// Normen-Auszug SNV 2018, Tab. 106/1 (Wellen) und 107/1 (Bohrungen), ISO 2768-1, Bezeichnungen S. 224, 226, 474.
import { describe, expect, it } from 'vitest';
import * as D from '../src/faecher/zeichnung/zeichnungen-lesen/daten';

describe('Zeichnungen lesen: Buchwerte', () => {
  it('NA Tab. 106/1: Abmasse der Wellen', () => {
    expect(D.abmass(30, 'k6')).toEqual([2, 15]);
    expect(D.abmass(25, 'k6')).toEqual([2, 15]);
    expect(D.abmass(40, 'k6')).toEqual([2, 18]);
    expect(D.abmass(30, 'm6')).toEqual([8, 21]);
    expect(D.abmass(15, 'n6')).toEqual([12, 23]);
    expect(D.abmass(22, 'n6')).toEqual([15, 28]);
    expect(D.abmass(10, 'n6')).toEqual([10, 19]);
  });

  it('NA Tab. 107/1: Abmasse der Bohrungen', () => {
    expect(D.abmass(10, 'F7')).toEqual([13, 28]);
    expect(D.abmass(15, 'F7')).toEqual([16, 34]);
    expect(D.abmass(15, 'H7')).toEqual([0, 18]);
    expect(D.abmass(8, 'P9')).toEqual([-51, -15]);
    expect(D.abmass(8, 'N9')).toEqual([-36, 0]);
  });

  it('Grenzmasse ⌀30 k6 und Nut 8 P9', () => {
    expect(D.grenzmasse(30, 'k6')).toEqual({ go: 30.015, gu: 30.002, T: 13 });
    expect(D.grenzmasse(8, 'P9')).toEqual({ go: 7.985, gu: 7.949, T: 36 });
  });

  it('Bohrbuchse ⌀15 H7/n6 ist eine Übergangspassung', () => {
    const r = D.passung(15, 'H7', 'n6');
    expect(r.psh).toBe(6);
    expect(r.psm).toBe(-23);
    expect(r.art).toBe('Übergangspassung');
    expect(D.passung(30, 'H7', 'f7' as string).art).toBe('Spielpassung');
  });

  it('ISO 2768-m: 30 mm ±0,2, 180 mm ±0,5', () => {
    expect(D.allgemein(30, 'm')).toBe(0.2);
    expect(D.allgemein(180, 'm')).toBe(0.5);
    expect(D.allgemein(30, 'f')).toBe(0.1);
  });

  it('Welle: fehlendes Kettenmass und Restmass unter der Nut', () => {
    expect(D.WELLE_GESAMT).toBe(180);
    expect(D.fehlendesMass(180, [40, 25, 60, 25])).toBe(30);
    expect(D.restmass(25, D.NUT.t1)).toBe(21);
    expect(D.wirklich(11, 5)).toBe(2.2);
  });

  it('Blech: gestreckte Länge 90° (a = 80, b = 40, s = 3, r = 3, k = 0,33)', () => {
    const g = D.gestreckt(80, 40, 3, 3, 0.33);
    expect(g.gerade).toBe(108);
    expect(g.bogen).toBeCloseTo(6.27, 2);
    expect(g.L).toBeCloseTo(114.27, 2);
  });

  it('Blech: Ausgleichswerte v (Tabelle) passen zur Formel im Tabellenbuch (90°)', () => {
    for (const [r, paare] of Object.entries(D.V90)) for (const [s, v] of paare) {
      const R = +r, k = Math.min(1, 0.65 + 0.5 * Math.log10(R / s));
      expect(Math.abs(2 * (R + s) - (Math.PI / 2) * (R + (s / 2) * k) - v), `r ${r} s ${s}`).toBeLessThanOrEqual(0.11);
    }
    expect(D.ausgleich(4, 2)).toBe(4.5);
  });
});
