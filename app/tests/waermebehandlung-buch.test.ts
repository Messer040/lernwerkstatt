// Wärmebehandlung (P39): Werte an FK S. 374–383, TB S. 166–170 und NA S. 326–327 prüfen.
import { describe, expect, it } from 'vitest';
import * as D from '../src/faecher/werkstoff/daten';
import * as FC from '../src/faecher/werkstoff/fe-c/diagramm';

describe('Härtetemperatur aus dem Fe-C-Diagramm (nicht mehr eigene Stützpunkte)', () => {
  it('daten.ts nimmt G–S–K und Härtetemperatur aus fe-c/diagramm.ts', () => {
    for (let c = 0; c <= 1.4; c += 0.05) {
      expect(D.gsk(c)).toBe(FC.gsk(c));
      expect(D.gse(c)).toBe(FC.gse(c));
      expect(D.haertetemp(c)).toBe(FC.haertetemp(c));
    }
  });
  it('TB S. 166: 0,4 % C → G–S 788 °C, Härtetemperatur 828 °C; über 0,8 % C 723 + 40 °C', () => {
    expect(D.gsk(0.4)).toBe(788);
    expect(D.haertetemp(0.4)).toBe(828);
    expect(D.haertetemp(1.0)).toBe(763);
    expect(D.haertetemp(1.2)).toBe(763);
  });
  it('Faustregel passt zur Tabelle TB S. 169 (Vergütungsstähle, ± 15 °C zum unteren Wert)', () => {
    for (const n of ['C35E', 'C45E', 'C60E']) {
      const v = D.verg(n);
      expect(Math.abs(D.haertetemp(D.cAusName(n)) - v.von)).toBeLessThanOrEqual(15);
    }
  });
  it('Kurzname → C-Gehalt', () => {
    expect(D.cAusName('C45E')).toBe(0.45); expect(D.cAusName('C105U')).toBe(1.05); expect(D.cAusName('C80U')).toBe(0.8);
  });
});

describe('Vergütungsschaubild mit Buchwerten', () => {
  it('FK S. 379: C45E bei 550 °C: R_m = 730, R_e = 390 N/mm², A = 16 %', () => {
    expect(D.wert('C45E', 'rm', 550)).toBe(730);
    expect(D.wert('C45E', 're', 550)).toBe(390);
    expect(D.wert('C45E', 'a', 550)).toBe(16);
  });
  it('FK S. 383: C45E, R_m = 700 N/mm² → Anlassen auf 630 °C', () => {
    expect(D.hoechsteT('C45E', 'rm', 700)).toBe(630);
  });
  it('FK S. 383 Aufgabe 4: 34Cr4 bei 550 °C → R_e ≈ 620 N/mm²', () => {
    expect(D.wert('34Cr4', 're', 550)).toBe(620);
  });
  it('höher anlassen: R_m und R_e fallen, A steigt; R_e < R_m', () => {
    for (const s of D.STAEHLE) {
      const r = D.anlassRaster(s);
      expect(r.length).toBeGreaterThanOrEqual(5);
      for (let i = 1; i < r.length; i++) {
        expect(D.kurve(s, 'rm', r[i])).toBeLessThan(D.kurve(s, 'rm', r[i - 1]));
        expect(D.kurve(s, 're', r[i])).toBeLessThan(D.kurve(s, 're', r[i - 1]));
        expect(D.kurve(s, 'a', r[i])).toBeGreaterThan(D.kurve(s, 'a', r[i - 1]));
      }
      for (const t of r) expect(D.kurve(s, 're', t)).toBeLessThan(D.kurve(s, 'rm', t));
    }
  });
  it('FK S. 379: unlegierte Vergütungsstähle R_e bis 500, legierte bis 850 N/mm² (im Anlassbereich 550 … 650 °C)', () => {
    for (const s of ['C35E', 'C45E'] as const) for (const t of [550, 600, 650]) expect(D.kurve(s, 're', t)).toBeLessThanOrEqual(500);
    for (const t of [575, 600, 650]) expect(D.kurve('34Cr4', 're', t)).toBeLessThanOrEqual(850);
  });
  it('hoechsteT trifft den abgelesenen Wert wieder', () => {
    for (const s of D.STAEHLE) for (const t of D.anlassRaster(s).slice(1)) {
      const min = D.wert(s, 're', t);
      expect(Math.abs(D.hoechsteT(s, 're', min) - t)).toBeLessThanOrEqual(15);
    }
  });
});

describe('Tabellen TB S. 168–170', () => {
  it('Kaltarbeitsstähle TB S. 168 (48. Aufl.)', () => {
    expect(D.kalt('C80U')).toMatchObject({ von: 780, bis: 800, mittel: 'Wasser', hrc: [64, 64, 60, 54] });
    expect(D.kalt('C45U')).toMatchObject({ von: 800, bis: 820, tiefe: 3.5, durch: 15 });
    expect(D.kalt('C105U')).toMatchObject({ von: 770, bis: 790, hrc: [65, 64, 62, 56] });
  });
  it('FK S. 383 Aufgabe 11: Hammer C80U, mind. 60 HRC → anlassen auf 200 °C', () => {
    expect(D.anlassFuer(D.kalt('C80U'), 60)).toBe(200);
  });
  it('Vergütungsstähle TB S. 169 = FK S. 380 Tabelle 1 und FK S. 383', () => {
    expect(D.verg('C45E')).toMatchObject({ von: 820, bis: 860, anlassen: [550, 660] });
    expect(D.verg('C35E')).toMatchObject({ normal: [860, 900], von: 840, bis: 880, anlassen: [550, 660] });
    expect(D.verg('34Cr4')).toMatchObject({ von: 830, bis: 870, anlassen: [540, 680] });
  });
  it('Nitrieren FK S. 382 / TB S. 170: Gas 500 … 520 °C, Salzbad 560 … 580 °C, bis 1200 HV, Anlassen ≥ 50 °C darüber', () => {
    expect(D.RAND.nitrierGas).toEqual([500, 520]);
    expect(D.RAND.nitrierSalz).toEqual([560, 580]);
    expect(D.RAND.nitrierHV).toBe(1200);
    expect(D.RAND.nitrierAnlassPlus).toBe(50);
  });
  it('Einsatzhärten FK S. 381–382: Aufkohlen 880 … 980 °C, Rand 0,6 … 0,8 % C', () => {
    expect(D.RAND.aufkohlen).toEqual([880, 980]);
    expect(D.RAND.randC).toEqual([0.6, 0.8]);
    expect(D.haertetemp(0.7)).toBeLessThan(D.haertetemp(0.15));
  });
});
