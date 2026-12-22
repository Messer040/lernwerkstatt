// Wendeschneidplatten und Klemmhalter: Codetabellen und Aufgaben gegen das Buch prüfen (22.12.2026).
// Quellen: Tabellenbuch Metall S. 316, 323, 324; Fachkunde Metall S. 159–161, 169. Alle Werte am Seitenbild abgelesen.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { ChoiceAsk, NumAsk } from '../src/core/types';
import {
  FORMEN, FREI, KAPPA_LAENGS, KAPPA_PLAN, KUPPLUNG, LAENGE, PLATTEN, SPANN, TOLERANZ, TYPEN,
  eckenradius, eingriff, epsMax, form, halterName, kappaN, lMin, plattenName, plattenNoetig, rMin, schneidenecken, type FormB,
} from '../src/faecher/fertigung/drehen/platten-daten';

const kap = findeKapitel('fertigung', 'drehen')!;
const aufgabe = (id: string) => kap.aufgaben.find((a) => a.id === id)!;

describe('Wendeschneidplatten: Tabellenbuch S. 316', () => {
  it('Eckenwinkel und Freiwinkel', () => {
    const eps = Object.fromEntries((['C', 'D', 'E', 'M', 'V', 'W', 'A', 'B', 'K'] as FormB[]).map((f) => [f, form(f).eps]));
    expect(eps).toEqual({ C: 80, D: 55, E: 75, M: 86, V: 35, W: 80, A: 85, B: 82, K: 55 });
    expect(Object.keys(FORMEN).sort().join('')).toBe('ABCDEHKLMOPRSTVW');
    expect(FREI).toEqual({ A: 3, B: 5, C: 7, D: 15, E: 20, F: 25, G: 30, P: 11, N: 0 });
  });
  it('Innenwinkel jeder Form geben zusammen (n − 2) · 180°', () => {
    for (const f of Object.keys(FORMEN) as FormB[]) { const w = form(f).winkel; if (w.length) expect(w.reduce((a, b) => a + b, 0), f).toBe((w.length - 2) * 180); }
  });
  it('Toleranzklassen: Prüfmass d, m und Dicke s', () => {
    expect(Object.fromEntries(Object.entries(TOLERANZ).map(([k, t]) => [k, t.s]))).toEqual({ A: 0.025, F: 0.025, C: 0.025, H: 0.025, E: 0.025, G: 0.13, J: 0.025, K: 0.025, L: 0.025, M: 0.13, N: 0.025, U: 0.13 });
    expect(['A', 'F', 'C', 'H', 'E', 'G', 'U'].map((k) => TOLERANZ[k].d)).toEqual([0.025, 0.013, 0.025, 0.013, 0.025, 0.025, 0.16]);
    expect(['A', 'F', 'C', 'H', 'E', 'G', 'J', 'K', 'L', 'U'].map((k) => TOLERANZ[k].m)).toEqual([0.005, 0.005, 0.013, 0.013, 0.025, 0.025, 0.005, 0.013, 0.025, 0.25]);
    expect(TOLERANZ.M.d).toEqual([0.05, 0.15]); expect(TOLERANZ.M.m).toEqual([0.08, 0.2]);
  });
  it('Kennzeichen 4: 14 Buchstaben, N ohne alles, G beidseitig mit Bohrung', () => {
    expect(Object.keys(TYPEN).sort().join('')).toBe('ABCFGHJMNQRTUW');
    expect(TYPEN.N).toEqual({ bohrung: 0, stufen: 0 }); expect(TYPEN.G).toEqual({ bohrung: 1, stufen: 2 }); expect(TYPEN.T).toEqual({ bohrung: 2, stufen: 1 });
  });
  it('Beispiele: TNGN 160308 (TB) und CNMG 120408 (FK S. 161), Eckenradius 0,8 mm', () => {
    expect(plattenName(PLATTEN[1])).toBe('TNGN 160308'); expect(plattenName(PLATTEN[0])).toBe('CNMG 120408'); expect(eckenradius(8)).toBeCloseTo(0.8, 9);
    const a = aufgabe('dr51').asks(aufgabe('dr51').gen()), b = a[1] as ChoiceAsk;
    expect([0, 2, 3, 4].map((i) => (a[i] as NumAsk).v)).toEqual([80, 12, 0.8, 0.13]); expect(b.opts[b.a]).toBe('0°');
  });
  it('Beidseitig nutzbar nur bei negativer Grundform (FK S. 159)', () => {
    expect(schneidenecken({ form: 'C', frei: 'N', typ: 'G' })).toBe(4); expect(schneidenecken({ form: 'C', frei: 'N', typ: 'M' })).toBe(2);
    expect(schneidenecken({ form: 'C', frei: 'C', typ: 'T' })).toBe(2); expect(schneidenecken({ form: 'W', frei: 'N', typ: 'G' })).toBe(6); expect(schneidenecken({ form: 'S', frei: 'N', typ: 'A' })).toBe(8);
    expect(plattenNoetig(400, 20, 4)).toBe(5); expect(plattenNoetig(401, 20, 4)).toBe(6);
  });
});

describe('Klemmhalter: Tabellenbuch S. 324', () => {
  it('Einstellwinkel, Halterform, Länge, Kupplungsgrösse', () => {
    expect(Object.entries(KAPPA_LAENGS).map(([b, x]) => `${b}${x.k}${x.abgesetzt ? 'a' : 'g'}`)).toEqual(['A90g', 'B75g', 'D45g', 'E60g', 'N62.5g', 'V72.5g', 'G90a', 'H107.5a', 'J93a', 'L95a', 'T60a']);
    expect(Object.entries(KAPPA_PLAN).map(([b, x]) => `${b}${x.k}${x.abgesetzt ? 'a' : 'g'}`)).toEqual(['C90g', 'F90a', 'K75a', 'L95a', 'S45a', 'U93a', 'W60a', 'Y85a']);
    expect(Object.keys(LAENGE).join('')).toBe('ABCDEFGHJKLMNPQRSTUVW');
    expect(Object.values(LAENGE)).toEqual([32, 40, 50, 60, 70, 80, 90, 100, 110, 125, 140, 150, 160, 170, 180, 200, 250, 300, 350, 400, 450]);
    expect(KUPPLUNG).toEqual({ C3: 32, C4: 40, C5: 50, C6: 63, C8: 80 }); expect(Object.keys(SPANN).join('')).toBe('CDMPS');
  });
  it('Beispiel PCLNL 3225 M 16: κ 95°, b 25, l_1 150, l 16, linker Halter, von unten geklemmt', () => {
    const t = aufgabe('dr59'), p = t.gen(), a = t.asks(p);
    expect(halterName(p.h)).toBe('PCLNL 3225 M 16');
    expect((a.slice(0, 4) as NumAsk[]).map((x) => x.v)).toEqual([95, 25, 150, 16]);
    expect((a.slice(4) as ChoiceAsk[]).map((x) => x.opts[x.a])).toEqual(['linker Halter', 'nur von unten über Bohrung geklemmt']);
  });
});

describe('Regeln der Fachkunde', () => {
  it('S. 159–160, 169: κ_N, halbe Schneidenlänge, f_max ≈ 0,5 · r_ε', () => {
    expect(kappaN(95, 80)).toBe(5); expect(kappaN(93, 55)).toBe(32); expect(epsMax(93, 30)).toBe(55);
    expect(eingriff(4, 90)).toBeCloseTo(4, 9); expect(eingriff(3, 45)).toBeCloseTo(4.243, 3); expect(lMin(3, 45)).toBeCloseTo(8.485, 3); expect(rMin(0.4)).toBeCloseTo(0.8, 9);
  });
  it('dr58: gewählte Form ist die stabilste, die noch passt', () => {
    for (let i = 0; i < 100; i++) {
      const t = aufgabe('dr58'), a = t.asks(t.gen()), e = (a[1] as NumAsk).v, c = a[2] as ChoiceAsk, w = Number(/\((\d+)°\)/.exec(c.opts[c.a])![1]);
      expect(w).toBeLessThanOrEqual(e);
      for (const o of c.opts) { const x = Number(/\((\d+)°\)/.exec(o)![1]); if (x > w) expect(x).toBeGreaterThan(e); }
    }
  });
});
