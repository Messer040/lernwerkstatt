// Rechnen im Kapitel «Allgemeine Berechnungen» an den Beispielen aus Rechenbuch Metall S. 19–22 und der QN Koordinaten, Zeit- und Winkelberechnungen.
import { describe, expect, it } from 'vitest';
import { direkt, dritter, ecke, gms, gmsText, grad, grundwert, hms, indirekt, minuten, mittelpunkt, prozentsatz, prozentwert, sek, stunden, tag, uhrText, zeiger } from '../src/faecher/mathe/allgemein/rechnen';

describe('Allgemeine Berechnungen: Buchbeispiele', () => {
  it('Schlussrechnung RB S. 19', () => {
    expect(direkt(25, 2800, 1)).toBe(112);
    expect(direkt(25, 2800, 6)).toBe(672);
    expect(indirekt(4, 3, 6)).toBe(2);
  });
  it('Prozentrechnung RB S. 20', () => {
    expect(prozentwert(500, 40)).toBe(200);
    expect(prozentsatz(600, 17)).toBeCloseTo(2.83, 2);
    expect(grundwert(16, 38.84)).toBeCloseTo(242.75, 2);
  });
  it('Zeit RB S. 21 (Marathon)', () => {
    expect(minuten(sek(2, 9, 14))).toBeCloseTo(129.23, 2);
  });
  it('Zeit QN Aufgaben 1 bis 3', () => {
    expect(uhrText(tag(sek(12, 8, 5) - sek(3, 12, 45)))).toBe('8 Uhr 55 min 20 s');
    expect(hms(25.44 * 3600)).toEqual({ h: 25, m: 26, s: 24 });
    expect(stunden(sek(32, 17, 52))).toBeCloseTo(32.2978, 4);
  });
  it('Winkel RB S. 22 und QN', () => {
    expect(grad(2, 51, 40)).toBeCloseTo(2.861, 3);
    expect(gmsText(15.71)).toBe('15° 42′ 36″');
    expect(gms(6.76)).toEqual({ g: 6, m: 45, s: 36 });
    expect(grad(24, 34, 43)).toBeCloseTo(24.5786, 4);
  });
  it('Winkelarten und Vielecke RB S. 22–23', () => {
    expect(dritter(17, 47)).toBe(116);
    expect(mittelpunkt(6)).toBe(60);
    expect(ecke(6)).toBe(120);
    expect(ecke(8)).toBe(135);
    expect(mittelpunkt(5)).toBe(72);
    expect(90 - 17 - 15).toBe(58); // Drehmeissel: β = 90° − α − γ
  });
  it('Grenzfälle: Mitternacht und Übertrag 59′ 59″', () => {
    expect(uhrText(tag(sek(22, 30) + sek(4, 15)))).toBe('2 Uhr 45 min 0 s');
    expect(uhrText(tag(sek(0, 0, 5) - sek(0, 0, 10)))).toBe('23 Uhr 59 min 55 s');
    expect(gmsText(grad(10, 59, 59.6))).toBe('11° 00′ 00″');
    expect(gms(grad(24, 59, 59))).toEqual({ g: 24, m: 59, s: 59 });
    expect(hms(3599.6)).toEqual({ h: 1, m: 0, s: 0 });
  });
  it('Uhrzeiger', () => {
    expect(zeiger(3, 0)).toBe(90);
    expect(zeiger(3, 30)).toBe(75);
    expect(zeiger(12, 0)).toBe(0);
  });
});
