// Lager (P29): Code gegen Buchwerte prüfen.
// Quellen: Fachkunde Metall (58. Aufl.) S. 446 und 451, Tabellenbuch Metall (48. Aufl.) S. 273–275 und 282.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import { OBEN, P_ZUL, bohrungD, werkstoffFuer } from '../src/faecher/maschinen/lagerarten/aufgaben-abgleich';
import type { ChoiceAsk, NumAsk } from '../src/core/types';
import { KRAFT } from '../src/faecher/maschinen/lagerarten/bilder';

const kap = findeKapitel('maschinen', 'lagerarten')!;
const erstLauf = (id: string) => {
  const t = kap.aufgaben.find((a) => a.id === id)!;
  return t.asks(t.gen());
};
const zahlen = (id: string) => (erstLauf(id).filter((a) => !a.kind || a.kind === 'num') as NumAsk[]).map((a) => a.v);
const nah = (x: number, buch: number) => expect(Math.abs(x - buch) / buch).toBeLessThan(0.01);

describe('Lager: Fachkunde Metall', () => {
  it('S. 446 Lagerzapfen d = 40 mm, F_N = 2,5 kN, n = 500/min, µ = 0,04, t = 5 h → F_R = 100 N, M_R = 2 N·m, W_R = 1,88 MJ (la68)', () => {
    const [FR, MR, WR] = zahlen('la68');
    expect(FR).toBeCloseTo(100, 6);
    expect(MR).toBeCloseTo(2, 6);
    nah(WR, 1.88);
  });
  it('S. 451 Zapfen d = 50, l = 40, F = 50 kN → p = 25 N/mm², G-CuSn12 (la66)', () => {
    const asks = erstLauf('la66');
    const [A, p] = (asks.filter((a) => !a.kind) as NumAsk[]).map((a) => a.v);
    expect(A).toBe(2000);
    expect(p).toBe(25);
    const w = asks.find((a) => a.kind === 'choice') as ChoiceAsk;
    expect(w.opts[w.a]).toBe('G-CuSn12');
    expect(werkstoffFuer(25)).toBe('G-CuSn12');
  });
  it('S. 451 SnSb12Cu6Pb, F = 15 kN, d ≈ 0,8 · l → A = 1000 mm², l = 35 mm, d = 28 mm (la67)', () => {
    const [A, l, d] = zahlen('la67');
    expect(A).toBeCloseTo(1000, 6);
    expect(Math.round(l)).toBe(35);
    expect(Math.round(d)).toBe(28);
  });
  it('S. 451 Tabelle 1: zulässige Flächenpressung', () => {
    expect(Object.fromEntries(P_ZUL)).toEqual({ 'SnSb12Cu6Pb': 15, 'PbSb14Sn9CuAs': 12.5, 'G-CuSn12': 25, 'EN-GJL-250': 5, 'PA 66': 7 });
  });
  it('Wärmedehnung Stahl 1 m, 100 °C, α_l nach TB 0,0000119 → 1,19 mm (la63)', () => {
    expect(zahlen('la63')[0]).toBeCloseTo(1.19, 9);
  });
});

describe('Lager: Tabellenbuch', () => {
  it('S. 275 6208: d = 8 · 5 mm = 40 mm; Kennzahlen 00–03 = 10, 12, 15, 17 mm', () => {
    expect(bohrungD(8)).toBe(40);
    expect([0, 1, 2, 3].map(bohrungD)).toEqual([10, 12, 15, 17]);
    expect(bohrungD(20)).toBe(100);
  });
  it('S. 280 Eignung: Schrägkugellager radial und axial gut (gleich gross), Kegelrollenlager beide sehr gut, Zylinderrollen- und Nadellager axial nicht', () => {
    expect(KRAFT.schraeg.r).toBe(KRAFT.schraeg.a);
    expect([KRAFT.kegel.r, KRAFT.kegel.a]).toEqual([3, 3]);
    expect([KRAFT.zylinder.a, KRAFT.nadel.a, KRAFT.axialrille.r]).toEqual([0, 0, 0]);
    expect(KRAFT.axialpendel.a).toBeGreaterThan(KRAFT.axialpendel.r);
  });
  it('S. 282 Schmierfett: N = +140 °C, R = +180 °C', () => {
    expect(OBEN.N).toBe(140);
    expect(OBEN.R).toBe(180);
  });
});
