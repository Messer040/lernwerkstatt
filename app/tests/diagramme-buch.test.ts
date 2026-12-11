// Rechnen im Kapitel «Diagramme und Funktionen» an den Beispielen aus Rechenbuch Metall S. 61–64 und Tabellenbuch Metall S. 58–59.
import { describe, expect, it } from 'vitest';
import { anteil, drehzahl, durchmesser, gerade, kennlinie, kreisflaeche, mittelpunktswinkel, schnitt, steigung, stufeUnter, TELLER, teilung, xZu } from '../src/faecher/mathe/diagramme/rechnen';
import { AUFGABEN } from '../src/faecher/mathe/diagramme/aufgaben';

describe('Diagramme und Funktionen: Buchbeispiele', () => {
  it('Federkennlinie RB S. 62 (Tabelle 1)', () => {
    const s = gerade(33, 0);
    expect([1, 2, 3].map(s)).toEqual([33, 66, 99]);
    expect(steigung(1, 33, 3, 99)).toBe(33);
  });
  it('Parabel RB S. 62–63: A = π/4 · d²', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((d) => +kreisflaeche(d).toFixed(1))).toEqual([0, 0.8, 3.1, 7.1, 12.6, 19.6, 28.3]);
    expect(kreisflaeche(2.6)).toBeCloseTo(5.3, 1); // 4. Beispiel
    expect(durchmesser(27.5)).toBeCloseTo(5.9, 1); // 5. Beispiel
  });
  it('Hyperbel RB S. 63: 4 Facharbeiter, 300 h', () => {
    const k = 4 * 300;
    expect(k).toBe(1200);
    expect(k / 6).toBe(200);
    expect([1, 2, 3, 4, 5].map((n) => k / n)).toEqual([1200, 600, 400, 300, 240]);
  });
  it('Paretodiagramm RB S. 61 (Tabelle 1, 80 Fehler)', () => {
    expect((25 / 80) * 100).toBe(31.25);
    expect((15 / 80) * 100).toBe(18.75);
  });
  it('Tellerfeder TB S. 58: s = 0,9 mm gibt F ≈ 1250 N', () => {
    const f = kennlinie(TELLER);
    for (const [s, F] of TELLER) expect(f(s)).toBeCloseTo(F, 6);
    expect(Math.abs(f(0.9) - 1250) / 1250).toBeLessThan(0.02);
  });
  it('Kreisflächendiagramm TB S. 59: CuZn36Pb3, Blei 3 %', () => {
    expect(mittelpunktswinkel(3)).toBeCloseTo(10.8, 6);
    expect(anteil(10.8)).toBeCloseTo(3, 6);
  });
  it('Drehzahl RB S. 64, Aufgabe 5: Baustahl d = 15 mm, v_c = 35 m/min', () => {
    expect(drehzahl(35, 15)).toBeCloseTo(742.7, 1);
    expect(stufeUnter(drehzahl(35, 15))).toBe(710);
  });
  it('Massstab RB S. 63, Aufgabe 1: höchster Wert 148,2 Tausend auf 80 mm', () => {
    expect(teilung(148.2, 80)).toBe(20);
  });
  it('Gerade, Umkehrung, Schnittpunkt', () => {
    expect(xZu(3, 5, 41)).toBe(12);
    expect(schnitt(9, 200, 5, 800)).toEqual([150, 1550]);
  });
  it('Startwerte der Aufgaben', () => {
    const t = Object.fromEntries(AUFGABEN.map((a) => [a.id, a]));
    const v = (id: string) => t[id].asks((t[id].gen as () => unknown)()).map((a) => ('v' in a ? +a.v.toFixed(2) : NaN));
    expect(v('dg2').slice(0, 2)).toEqual([82.5, 3.5]);
    expect(v('dg5')).toEqual([5.31, 5.92]);
    expect(v('dg11').slice(0, 2)).toEqual([150, 1550]);
    expect(v('dg13')).toEqual([1200, 200, 8]);
    expect(v('dg17')[0]).toBeCloseTo(742.72, 1);
    expect(v('dg18')).toEqual([10.8, 129.6]);
  });
});
