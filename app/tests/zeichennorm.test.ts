// Prüft die Zeichenbausteine gegen die Normwerte (Quellen: docs/ZEICHENNORM.md).
import { describe, expect, it } from 'vitest';
import { blatt, LB, MASS, massH, massV, MM, NORM_MM, strichpunkt } from '../src/core/draw/svg';

describe('Zeichennorm', () => {
  it('Masspfeil: Länge = h, Pfeilwinkel 30°', () => {
    expect(MASS.pfeilL).toBeCloseTo(NORM_MM.h * MM);
    const winkel = (2 * Math.atan(MASS.pfeilB / 2 / MASS.pfeilL) * 180) / Math.PI;
    expect(winkel).toBeCloseTo(30, 5);
  });

  it('Linienbreiten: breit = 2 × schmal (0,5 : 0,25 mm)', () => {
    expect(LB.breit / LB.schmal).toBeCloseTo(NORM_MM.breit / NORM_MM.schmal);
    expect(LB.schmal).toBeGreaterThanOrEqual(NORM_MM.schmal * MM);
  });

  it('Masshilfslinie: Überstand 8 × Linienbreite = 2 mm', () => {
    expect(MASS.ueberstand).toBeCloseTo(2 * MM);
  });

  it('Masszahl: Schriftgrad gibt Versalhöhe ≥ 3,5 mm (Geist: Versalhöhe 0,71)', () => {
    expect((MASS.schrift * 0.71) / MM).toBeGreaterThanOrEqual(NORM_MM.h);
  });

  it('Abstände: 10 mm zur Körperkante, 7 mm zwischen Masslinien', () => {
    expect(MASS.abstandKante).toBe(30);
    expect(MASS.abstandMasslinien).toBe(21);
  });

  it('massH zeichnet schmale Linien, Pfeile an beiden Enden und die Masszahl über der Linie', () => {
    const s = blatt(200);
    massH(s, 100, 300, 50, 'l = 200', 120);
    const linien = [...s.querySelectorAll(':scope > line')]; // ohne Linien im Schraffurmuster
    expect(linien).toHaveLength(3);
    for (const l of linien) expect(Number(l.getAttribute('stroke-width'))).toBe(LB.schmal);
    const ml = linien[2];
    expect(ml.getAttribute('marker-start')).toMatch(/D\)$/);
    expect(ml.getAttribute('marker-end')).toMatch(/D\)$/);
    // Hilfslinie ragt 2 mm über die Masslinie hinaus
    expect(Number(linien[0].getAttribute('y2'))).toBeCloseTo(50 - MASS.ueberstand);
    const t = s.querySelector('text')!;
    expect(Number(t.getAttribute('y'))).toBeLessThan(50);
    expect(Number(t.getAttribute('font-size'))).toBe(MASS.schrift);
  });

  it('massV: Masszahl gedreht, von rechts lesbar', () => {
    const s = blatt(200);
    massV(s, 40, 160, 60, 'h = 120', 100);
    expect(s.querySelector('text')!.getAttribute('transform')).toMatch(/^rotate\(-90 /);
  });

  it('Strichpunktlinie: langer Strich 24 d, Lücke 3 d (TB S. 68), endet mit Strich', () => {
    const summe = (a: number[], n: number) => a.reduce((x, y) => x + y, 0) * n;
    for (const len of [20, 40, 95, 300, 611]) {
      const a = strichpunkt(len).split(' ').map(Number);
      expect(a[1]).toBeCloseTo(3 * LB.schmal);
      // ganze Folgen plus ein Schlussstrich ergeben genau die Länge
      const n = Math.round((len - a[0]) / summe(a, 1));
      expect(summe(a, n) + a[0]).toBeCloseTo(len, 1);
      expect(n).toBeGreaterThanOrEqual(1);
      if (len > 200) expect(a[0] / LB.schmal).toBeGreaterThan(16);
    }
    expect(strichpunkt(6)).toBe('none');
    expect(strichpunkt(1000).split(' ')[0]).toMatch(/^2[0-9]/);
    expect(strichpunkt(100, { punkte: 2 }).split(' ')).toHaveLength(6);
  });
});
