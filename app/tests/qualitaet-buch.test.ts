// Buchbeispiele zum Kapitel Qualitätsmanagement (Paket P24, 11.12.2026):
// Fachkunde Metall 58. Aufl. S. 74, 81, 82, 83–85 und Tabellenbuch Metall 48. Aufl. S. 288–294.
import { describe, expect, it } from 'vitest';
import * as R from '../src/faecher/zeichnung/qualitaet/rechnen';

describe('Qualitätsmanagement: Buchbeispiele', () => {
  it('FK S. 81: Kennwerte eines Wellendurchmessers', () => {
    const xs = [80.31, 80.42, 80.44, 80.46, 80.52];
    expect(R.mittel(xs)).toBeCloseTo(80.43, 6);
    expect(R.median(xs)).toBeCloseTo(80.44, 6);
    expect(R.spannweite(xs)).toBeCloseTo(0.21, 6);
    expect(R.stdAbw(xs)).toBeCloseTo(0.077, 3);
  });

  it('TB S. 289–290: 40 Bauteildurchmesser 8 ± 0,05 mm', () => {
    const xs = [
      7.98, 7.96, 7.99, 8.01, 8.02, 7.96, 8.03, 7.99, 7.99, 8.01,
      7.96, 7.99, 8.0, 8.02, 8.02, 7.99, 8.02, 8.0, 8.01, 8.01,
      7.99, 8.05, 8.03, 8.0, 8.03, 7.99, 7.98, 7.99, 8.01, 8.02,
      8.02, 8.01, 8.05, 7.94, 7.98, 8.0, 8.01, 8.01, 8.02, 8.0,
    ];
    expect(xs.length).toBe(40);
    expect(R.mittel(xs)).toBeCloseTo(8.00225, 5);
    expect(R.stdAbw(xs)).toBeCloseTo(0.02348, 4);
    expect(R.median(xs)).toBeCloseTo(8.005, 6);
    expect(R.spannweite(xs)).toBeCloseTo(0.11, 6);
    expect(R.modalwert(xs)).toBeCloseTo(7.99, 6);
    expect(R.klassen(40)).toBe(6);
    expect(R.klassenweite(0.11, 6)).toBeCloseTo(0.018, 3);
  });

  it('FK S. 84: Klassen der MFU Lackierroboter (56 Werte, R = 116 − 97 µm)', () => {
    expect(R.klassen(56)).toBe(7);
    expect(R.klassenweite(116 - 97, 7)).toBeCloseTo(2.7, 1); // gewählt: 3 µm
  });

  it('TB S. 288: Wahrscheinlichkeit 10 von 400 = 2,5 %', () => {
    expect(R.wahrscheinlichkeit(10, 400)).toBeCloseTo(2.5, 6);
  });

  it('FK S. 82: 2 Ausschussteile in 80 → etwa 60 im Los von 2400', () => {
    expect(R.hochrechnen(2, 80, 2400)).toBeCloseTo(60, 6);
  });

  it('FK S. 74: 100 Schritte zu je 99 % → nur noch 37 % fehlerfrei', () => {
    expect(Math.round(R.fehlerfrei(0.99, 100))).toBe(37);
  });

  it('FK S. 74, TB S. 288: Zehnerregel', () => {
    expect(R.zehner(1, 3)).toBe(1000);
  });

  it('TB S. 291: MFU 80 ± 0,05, s = 0,009 mm, x̄ = 79,997 mm → fähig', () => {
    const cm = R.cm(0.1, 0.009), cmk = R.cmk(79.997, 0.009, 79.95, 80.05);
    expect(cm).toBeCloseTo(1.85, 2);
    expect(R.dkrit(79.997, 79.95, 80.05)).toBeCloseTo(0.047, 6);
    expect(cmk).toBeCloseTo(1.74, 2);
    expect(cm >= R.MIN_CM && cmk >= R.MIN_CM).toBe(true);
  });

  it('FK S. 83: Toleranz mindestens 10 · s und Abstand 5 · s ↔ 1,67', () => {
    expect(R.cm(10, 1)).toBeCloseTo(1.67, 2);
    expect(R.cmk(5, 1, 0, 20)).toBeCloseTo(1.67, 2);
  });

  it('FK S. 84–85: Lackierroboter 100 ± 20 µm, x̄ ≈ 107 µm, 6 · s ≈ 22 µm → C_mk zu klein', () => {
    const s = 22 / 6;
    expect(R.dkrit(107, 80, 120)).toBe(13);
    expect(R.cm(40, s)).toBeCloseTo(1.82, 2);
    expect(R.cmk(107, s, 80, 120)).toBeCloseTo(1.18, 2);
    expect(R.cmk(107, s, 80, 120) < R.MIN_CM).toBe(true);
  });

  it('TB S. 293: s-Karte, σ̂ = 0,0016 mm, n = 5', () => {
    const g = R.sGrenzen(0.0016, 5);
    expect(g.M).toBeCloseTo(0.0015, 4);
    expect(g.OEG).toBeCloseTo(0.003, 3); // Buch: 0,003 mm (gerundet)
    expect(g.UEG).toBeCloseTo(0.00036, 5);
  });

  it('TB S. 294: Fehlersammelkarte F3 und Pareto F2', () => {
    // Buch: 3 : 450 · 100 % = 0,66 % (abgeschnitten), gerundet 0,67 %
    expect(R.fehlerProzent(3, 50, 9)).toBeCloseTo(0.667, 3);
    expect(R.anteil(14, 35)).toBeCloseTo(40, 6);
    expect(Math.round(R.anteil(14 + 12, 35))).toBe(74);
  });

  it('TB S. 294: Leittabelle AQL', () => {
    expect(R.stichprobenplan(300, 1.0)).toEqual({ n: 50, ac: 1, voll: false });
    expect(R.stichprobenplan(1000, 2.5)).toEqual({ n: 80, ac: 5, voll: false });
    expect(R.stichprobenplan(1000, 0.04)).toEqual({ n: 315, ac: 0, voll: false });
    expect(R.stichprobenplan(20, 1.0)).toEqual({ n: 13, ac: 0, voll: false });
    // Pfeil: erste Anweisung darunter
    expect(R.stichprobenplan(60, 0.4)).toEqual({ n: 32, ac: 0, voll: false });
    expect(R.stichprobenplan(30, 0.4)).toEqual({ n: 32, ac: 0, voll: true });
    expect(R.stichprobenplan(5, 2.5)).toEqual({ n: 5, ac: 0, voll: true });
    expect(R.annehmen(1, 1)).toBe(true);
    expect(R.annehmen(2, 1)).toBe(false);
  });

  it('TB S. 290: Normalverteilung', () => {
    expect(R.NORMAL[1]).toBe(68.27);
    expect(R.NORMAL[2]).toBe(95.45);
    expect(R.NORMAL[3]).toBe(99.73);
  });

  it('TB S. 293: Prozessverläufe werden eindeutig erzeugt und erkannt', () => {
    for (const art of ['natuerlich', 'ueber', 'run', 'trend', 'middle', 'perioden'] as R.Verlauf[]) {
      for (let i = 0; i < 40; i++) expect(R.erkenne(R.verlauf(art))).toEqual([art]);
    }
    expect(R.hatRun([1, 1, 1, 1, 1, 1, 1])).toBe(true);
    expect(R.hatRun([1, 1, 1, 1, 1, 1, -1])).toBe(false);
    expect(R.hatTrend([1, 2, 3, 4, 5, 6, 7])).toBe(true);
    expect(R.hatMiddle(Array(15).fill(0.5))).toBe(true);
  });
});
