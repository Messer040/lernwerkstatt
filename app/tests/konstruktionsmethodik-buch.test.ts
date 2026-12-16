// Buchwerte TopDesign Kap. 13 (Konstruktionsmethodik): Methode 635 und Bewertungstabelle S. 229.
import { describe, expect, it } from 'vitest';
import { bew, feldVon } from '../src/faecher/zeichnung/konstruktionsmethodik/aufgaben';
import { FAECHER } from '../src/faecher';

const TECH: [string, number][] = [['Raum', 4], ['Teile', 5], ['Zuverlässigkeit', 4], ['Sicherheit', 2], ['Ergonomie', 2], ['Design', 3]];
const WIRT: [string, number][] = [['Entwicklung', 1], ['Genauigkeit', 3], ['Fertigung', 3], ['Spezialmaschinen', 4], ['Fremdprodukte', 5], ['Zusammenbau', 3]];

describe('Konstruktionsmethodik nach TopDesign', () => {
  it('Methode 635: 6 · 3 · 6 = 108 Ideen (S. 221)', () => expect(6 * 3 * 6).toBe(108));
  it('Tabelle S. 229 technisch: Gesamtwerte 44 und 69, Idealwert 100', () => {
    const v1 = bew(TECH, [2, 4, 1, 2, 1, 2]), v2 = bew(TECH, [3, 4, 4, 3, 3, 3]);
    expect([v1.sgn, v2.sgn, 5 * v1.sg]).toEqual([44, 69, 100]);
    expect(v1.x).toBeCloseTo(0.44, 2); expect(v2.x).toBeCloseTo(0.69, 2);
  });
  it('Tabelle S. 229 wirtschaftlich: Gesamtwerte 54 und 60, Idealwert 95', () => {
    const v1 = bew(WIRT, [4, 4, 3, 2, 3, 2]), v2 = bew(WIRT, [1, 4, 3, 4, 2, 4]);
    expect([v1.sgn, v2.sgn, 5 * v1.sg]).toEqual([54, 60, 95]);
    expect(v1.x).toBeCloseTo(0.57, 2); expect(v2.x).toBeCloseTo(0.63, 2);
  });
  it('S-Diagramm: Grenze 0,7, Felder 1–4 (S. 227)', () => {
    expect(feldVon(0.8, 0.9)).toBe(0); expect(feldVon(0.8, 0.5)).toBe(1); expect(feldVon(0.5, 0.8)).toBe(2); expect(feldVon(0.44, 0.57)).toBe(3);
  });
  it('Kapitel im Fach Zeichnungstechnik', () => {
    const k = FAECHER.find((f) => f.id === 'zeichnung')!.kapitel.find((x) => x.id === 'konstruktionsmethodik')!;
    expect(k.aufgaben.length).toBeGreaterThanOrEqual(40);
    expect(new Set(k.aufgaben.map((t) => t.karte)).size).toBe(7); // 6 Karten und die Probeklausur
  });
});
