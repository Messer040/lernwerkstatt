// CNC-Grundlagen: Code gegen Buchbeispiele prüfen (Paket P54).
// Quellen: Rechenbuch Metall S. 233–234; Fachkunde Metall S. 283–288; Tabellenbuch Metall S. 358–361.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { NumAsk } from '../src/core/types';
import {
  absolut, drehsinnG, drehzahl, kegelLaenge, ketten, kreisPunkt, lageVon, mittelpunktParameter, polarZuXY, radius, verfolge,
  vorschubGeschw, wegIndirekt, xyZuPolar, zmw, type Pt,
} from '../src/faecher/fertigung/cnc/rechnen';

const kap = findeKapitel('fertigung', 'cnc')!;
const werte = (id: string) => {
  const t = kap.aufgaben.find((a) => a.id === id)!;
  return (t.asks(t.gen()) as NumAsk[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
};

describe('CNC: Rechenbuch Metall', () => {
  it('S. 234 Beispiel 1 Passplatte: Kettenmasse', () => {
    const abs: Pt[] = [[0, 0], [35, 0], [90, 15], [90, 35], [35, 50], [0, 50]];
    expect(ketten(abs)).toEqual([[0, 0], [35, 0], [55, 15], [0, 20], [-55, 15], [-35, 0]]);
    expect(absolut(ketten(abs))).toEqual(abs);
    expect(werte('cn17')).toEqual([35, 50]);
    expect(werte('cn18')).toEqual([-55, 15]);
  });
  it('S. 234 Beispiel 2 Schild: Mittelpunkte I−20 J0 und I0 J−20, Radius 20', () => {
    expect(mittelpunktParameter([100, 30], [80, 30])).toEqual([-20, 0]);
    expect(mittelpunktParameter([20, 50], [20, 30])).toEqual([0, -20]);
    expect(radius([100, 30], [80, 30])).toBe(20);
    expect(drehsinnG([100, 30], [80, 50], [80, 30])).toBe('G03');
    expect(drehsinnG([20, 50], [0, 30], [20, 30])).toBe('G03');
  });
});

describe('CNC: Fachkunde Metall', () => {
  it('S. 283 Nr. 7 (eigene Futtermasse): Z_MW = Anschlag + Rohlänge 80 − Plandrehen 2', () => {
    expect(zmw(30, 80, 2)).toBe(108);
    expect(werte('cn13')).toEqual([108]);
  });
  it('S. 285 Bild 2: G90 (15|50), G91 (25|0), (0|−22) → (40|50), (40|28)', () => {
    expect(verfolge([{ g: 'G90', x: 15, y: 50 }, { g: 'G91', x: 25, y: 0 }, { x: 0, y: -22 }])).toEqual([[15, 50], [40, 50], [40, 28]]);
  });
  it('S. 286 Lochkreis R50: 35° → X40,958 Y28,679; −30° = 330°', () => {
    expect(polarZuXY(50, 35)).toEqual([40.958, 28.679]);
    expect(polarZuXY(50, -30)).toEqual(polarZuXY(50, 330));
    expect(xyZuPolar([40.958, 28.679]).phi).toBeCloseTo(35, 2);
    const [x, y] = werte('cn20');
    expect(x).toBeCloseTo(-32.139, 3); expect(y).toBeCloseTo(38.302, 3);
  });
  it('S. 287 Tabelle 1 Grundplatte: N65 M (62|70) R12, N75 G02 I0 J−10, N85 G03 I0 J−20', () => {
    expect(werte('cn29')).toEqual([62, 70, 12]);
    expect(radius([74, 70], [62, 70])).toBe(12);
    expect(drehsinnG([90, 70], [100, 60], [90, 60])).toBe('G02');
    expect(mittelpunktParameter([90, 70], [90, 60])).toEqual([0, -10]);
    expect(drehsinnG([100, 30], [80, 10], [100, 10])).toBe('G03');
    expect(mittelpunktParameter([100, 30], [100, 10])).toEqual([0, -20]);
  });
  it('S. 287 Tabelle 2 Wellenzapfen: Kegel 30° → Z−19,33; N90 G02, N115 G03 (Z, Radius)', () => {
    expect(-15 - kegelLaenge(25, 20, 30)).toBeCloseTo(-19.33, 2);
    expect(werte('cn23')[0]).toBeCloseTo(-19.33, 2);
    expect(drehsinnG([-22.5, 10], [-25, 12.5], [-22.5, 12.5])).toBe('G02');
    expect(drehsinnG([-39, 23], [-43, 27], [-43, 23])).toBe('G03');
  });
  it('S. 288 Nr. 8: Fräskopf 63, z 9, v_c 120, f_z 0,15 → n 606, v_f 818', () => {
    expect(drehzahl(120, 63)).toBeCloseTo(606.3, 1);
    expect(vorschubGeschw(drehzahl(120, 63), 0.15, 9)).toBeCloseTo(818.5, 1);
    const [n, vf] = werte('cn40');
    expect(Math.round(n)).toBe(606); expect(Math.round(vf)).toBe(819);
  });
  it('S. 277 indirekte Wegmessung: 2500 Impulse je Umdrehung, P 5 → 37 500 Impulse = 75 mm', () => {
    expect(wegIndirekt(37500, 2500, 5)).toBe(75);
  });
});

describe('CNC: Tabellenbuch Metall', () => {
  it('S. 358 Korrekturspeicher Q 72, L 53; Lage-Kennziffern', () => {
    expect(werte('cn34')).toEqual([72, 53]);
    expect(lageVon(1, 1)).toBe(1); expect(lageVon(-1, 1)).toBe(2); expect(lageVon(-1, -1)).toBe(3); expect(lageVon(1, -1)).toBe(4);
    expect(lageVon(1, 0)).toBe(5); expect(lageVon(0, 1)).toBe(6); expect(lageVon(-1, 0)).toBe(7); expect(lageVon(0, -1)).toBe(8);
  });
  it('S. 360 Drehen G02 X100 Z−60 I20 K0 ab X60 Z−40 (I im Radius)', () => {
    const S: Pt = [-40, 30], M: Pt = [-40, 50], E: Pt = [-60, 50];
    expect(mittelpunktParameter(S, M)).toEqual([0, 20]); // (K, I) in Bild-Lage (Z, r)
    expect(drehsinnG(S, E, M)).toBe('G02');
  });
  it('S. 360 Drehen G03 X60 Z−11,459 I0 K−45 ab X0 Z0', () => {
    expect(kreisPunkt([0, -45], 45, 30, true)).toBeCloseTo(-11.459, 3); // (r, z): Z bei Radius 30
    expect(drehsinnG([0, 0], [-11.459, 30], [-45, 0])).toBe('G03');
  });
  it('S. 361 Fräsen G02 X32 Y38 I26 J−10,392 und G03 X32 Y38 I8 J16,125', () => {
    const y2 = kreisPunkt([32, 10], 28, 6, true);
    expect(y2).toBeCloseTo(20.392, 3);
    expect(mittelpunktParameter([6, y2], [32, 10])[1]).toBeCloseTo(-10.392, 3);
    expect(drehsinnG([6, y2], [32, 38], [32, 10])).toBe('G02');
    const y3 = kreisPunkt([14, 38], 18, 6, false);
    expect(y3).toBeCloseTo(21.875, 3);
    const ij = mittelpunktParameter([6, y3], [14, 38]);
    expect(ij[0]).toBe(8); expect(ij[1]).toBeCloseTo(16.125, 3);
    expect(drehsinnG([6, y3], [32, 38], [14, 38])).toBe('G03');
    const [Y, J] = werte('cn25');
    expect(Y).toBeCloseTo(20.392, 3); expect(J).toBeCloseTo(-10.392, 3);
  });
});
