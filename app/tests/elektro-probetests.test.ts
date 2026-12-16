// Probetests der Elektro-Kapitel: 10 Aufgaben, genau 30 Punkte, 1 Punkt pro Teilfrage.
import { describe, expect, it } from 'vitest';
import { KLAUSUR as REIHE } from '../src/faecher/elektro/reihenschaltung/klausur';
import { KLAUSUR as GEMISCHT } from '../src/faecher/elektro/gemischt/klausur';
import { KLAUSUR as PARALLEL } from '../src/faecher/elektro/parallelschaltung/klausur';

const punkte = (titel: string) => Number(/\((\d+) P\)$/.exec(titel)?.[1] ?? NaN);

describe.each([['Reihenschaltung', REIHE], ['Parallelschaltung', PARALLEL], ['Gemischte Schaltungen', GEMISCHT]])('Probetest %s', (_, ks) => {
  it('10 Aufgaben, zusammen 30 Punkte', () => {
    expect(ks.length).toBe(10);
    expect(ks.reduce((s, t) => s + punkte(t.title), 0)).toBe(30);
  });
  it('Punkte im Titel = Anzahl Teilfragen', () => {
    for (const t of ks) for (let i = 0; i < 10; i++) expect(t.asks(t.gen()).length, t.id).toBe(punkte(t.title));
  });
});

describe('Probetest Reihenschaltung: Werte', () => {
  const w = (id: string, p: unknown) => (REIHE.find((t) => t.id === id)!.asks(p) as { v?: number }[]).map((a) => a.v);
  it('ptr8: 24-V-Netz, Spule 12 V / 120 mA: 12 V, 100 Ω, 100 Ω', () => {
    const [u, rv, rs] = w('ptr8', { u: 24, un: 12, i: 120 }) as number[];
    expect(u).toBe(12); expect(rv).toBeCloseTo(100, 9); expect(rs).toBeCloseTo(100, 9);
  });
  it('ptr9: U1 + U2 = U', () => {
    const [, , u1, u2] = w('ptr9', { r1: 680, r2: 1.2, u: 36 }) as number[];
    expect(u1 + u2).toBeCloseTo(36, 9);
  });
  it('ptr10: 40 Ω an 24 V auf 0,2 A: R2 = 80 Ω, U2 = 16 V', () => {
    const [r, u] = w('ptr10', { u: 24, r1: 40, i: 0.2 }) as number[];
    expect(r).toBeCloseTo(80, 9); expect(u).toBeCloseTo(16, 9);
  });
});

describe('Probetest Gemischte Schaltungen: Werte', () => {
  const w = (id: string, p: unknown) => (GEMISCHT.find((t) => t.id === id)!.asks(p) as { v?: number }[]).map((a) => a.v as number);
  it('ptg3: 60 Ω parallel zu 30 Ω = 20 Ω', () => expect(w('ptg3', { a: 20, b: 40, c: 10, e: 20 })[2]).toBeCloseTo(20, 9));
  it('ptg4: 30 ∥ 60 in Reihe zu 20 an 24 V: 40 Ω, 600 mA, 12 V, 400 mA', () => {
    w('ptg4', { a: 30, b: 60, c: 20, U: 24 }).forEach((x, i) => expect(x).toBeCloseTo([40, 600, 12, 400][i], 9));
  });
  it('ptg9: 3 Lampen 12 V / 0,25 A an 24 V: 0,75 A, 12 V, 16 Ω, 16 Ω', () => {
    w('ptg9', { un: 12, i: 0.25, u: 24 }).forEach((x, i) => expect(x).toBeCloseTo([0.75, 12, 16, 16][i], 9));
  });
});
