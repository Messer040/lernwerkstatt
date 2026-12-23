// Prüfwerte zum Paket «Schweissgruppe» (mzs): Rohrbogen NA 2022 S. 544, Hebel S. 563, ISO 13920 (NA Tab. 117/1, TB S. 398).
import { describe, expect, it } from 'vitest';
import { bogen, einbau, nahtEnde, nahtS, rippeInnen, rippeNaht, stueckAus6m, umfang, SCHWEISSEN_TASKS } from '../src/faecher/zeichnung/musterzeichnungen/schweissen';
import { ab13920, menge } from '../src/faecher/zeichnung/musterzeichnungen/schweissen-bilder';
import { ab13920B } from '../src/faecher/zeichnung/gps-grundsaetze/aufgaben4';

describe('Schweissgruppe: Werte der Vorlage', () => {
  it('Rohrbogen S. 544: R500 über 45° = 392,7', () => expect(bogen(500, 45)).toBeCloseTo(392.7, 1));
  it('Nähte ringsum: ⌀141,5 → 444, ⌀70 → 220 (Blatt: ganze mm)', () => {
    expect(Math.abs(umfang(141.5) - 444)).toBeLessThan(1);
    expect(Math.abs(umfang(70) - 220)).toBeLessThan(1);
  });
  it('Rippe: 56,5 − 10 = 46,5 (Blatt 46), 7 Stück aus 3 + 4', () => {
    expect(Math.floor(56.5 - 10)).toBe(46);
    expect(rippeNaht(46)).toBe(204);
    expect(menge('rippe', 4)).toBe(7);
  });
  it('Hebel S. 563: Rippe 162 − 6 − 1 = 155 zwischen den Schenkeln; 2×10 (100) ab 15 endet bei 135', () => {
    expect(rippeInnen(162)).toBe(155);
    expect(nahtEnde({ v: 15, n: 2, l: 10, e: 100 })).toBe(135);
  });
  it('ISO 13920: Tabellenwerte und gleich wie im Kapitel GPS-Grundsätze', () => {
    expect([30, 31, 120, 121, 400, 401].map((n) => ab13920(n, 'B'))).toEqual([1, 2, 2, 2, 2, 3]);
    expect([30, 120, 400, 1000].map((n) => ab13920(n, 'C'))).toEqual([1, 3, 4, 6]);
    for (const n of [10, 50, 238, 700]) expect(ab13920(n, 'B')).toBe(ab13920B(n));
  });
  it('eigene Werte: Einbaumass, Nahtdicke, Stückzahl', () => {
    expect(einbau(150)).toBe(238);
    expect(nahtS({ art: 'Y', t: 10, c: 2 })).toBe(8);
    expect(nahtS({ art: 'HV', t: 10, c: 2 })).toBe(10);
    expect(stueckAus6m(490)).toBe(12);
  });
  it('Haltewinkel: Die Naht hat immer Platz (mindestens 5 mm Rest)', () => {
    const t = SCHWEISSEN_TASKS.find((x) => x.id === 'mzs13')!;
    for (let i = 0; i < 500; i++) { const p = t.gen(); expect(rippeInnen(p.A) - nahtEnde(p)).toBeGreaterThanOrEqual(5); }
  });
});
