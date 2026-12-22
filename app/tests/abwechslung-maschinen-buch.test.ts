// Physik Einfache Maschinen, Abwechslung Runde 1 (22.12.2026): Buchwerte nach Arbeitsbuch Physik 2018, S. 51, 54, 57.
// «Lösungsbuch» = Resultat steht so im Lösungsbuch (dort g = 10 N/kg). Sonst selbst gerechnet.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';

const kap = FAECHER.find((f) => f.id === 'physik')!.kapitel.find((k) => k.id === 'maschinen')!;
const t = (id: string): Task => kap.aufgaben.find((x) => x.id === id)!;
const p0: Record<string, any> = Object.fromEntries(['m47', 'm48', 'm49', 'm50', 'm51', 'm52'].map((id) => [id, probeWerte(t(id))]));
const wert = (id: string, i: number, p: unknown = p0[id]) => (t(id).asks(p)[i] as { v: number }).v;

describe('Abwechslung Einfache Maschinen', () => {
  it('m47 54/1 und 54/5 (Lösungsbuch): F_N = 17,28 kN, β = 70,16°', () => {
    expect(wert('m47', 0)).toBeCloseTo(17.28, 2);
    expect(wert('m47', 2)).toBeCloseTo(70.16, 1);
  });
  it('m47 54/6 (Lösungsbuch): β = 60° gibt F_N : F = 1. 54/3: 20 N, 4° gibt 286,5 N', () => {
    expect(wert('m47', 1, { F: 1, be: 60, v: 1 })).toBeCloseTo(1, 6);
    expect(wert('m47', 0, { F: 20, be: 4, v: 1 }) / 286.5).toBeCloseTo(1, 3);
  });
  it('m48 mit den Buch-μ (Lösungsbuch): 54/7 μ = 0,7 → 70°, 54/8 μ = 0,15 → 17,06°. Mit TB μ = 0,55 → 57,6°', () => {
    expect(wert('m48', 1, { ...p0.m48, mu: 0.7 })).toBeCloseTo(70, 0);
    expect(wert('m48', 1, { ...p0.m48, mu: 0.15 })).toBeCloseTo(17.06, 1);
    expect(wert('m48', 1)).toBeCloseTo(57.62, 1);
    expect(wert('m48', 2)).toBeCloseTo(11.42, 2);
    const c = t('m48').asks(p0.m48)[3] as { opts: string[]; a: number };
    expect(c.opts[c.a]).toBe('trocken ja, gefettet nein');
  });
  it('m49 57/10 (Lösungsbuch): zweigängig. Mit g = 9,81: z = 2,107, F_1 = 313,2 N', () => {
    expect(wert('m49', 2)).toBeCloseTo(2.107, 3);
    expect(wert('m49', 3)).toBe(2);
    expect(wert('m49', 4)).toBeCloseTo(313.17, 1);
  });
  it('m49 57/9 (Lösungsbuch): F_2 = 12,5 kN, 165/76 mm, z_2 = 20, eingängig → F_1 = 144 N', () => {
    const p = { ...p0.m49, m: 12500 / 9.81, F: 200, d1: 165, d2: 76, z2: 20 };
    expect(wert('m49', 3, p)).toBe(1);
    expect(wert('m49', 4, p)).toBeCloseTo(143.94, 1);
  });
  it('m50 51/18 (Lösungsbuch): F_N = 6 · F_H → α = 9,46°', () => expect(wert('m50', 4)).toBeCloseTo(9.46, 2));
  it('m51 51/11 (Lösungsbuch): α = 7°, s = 2,7 km, h = 329 m', () => {
    expect(wert('m51', 0)).toBeCloseTo(7, 1); // 12,3 % = 7,01°
    expect(wert('m51', 1)).toBeCloseTo(2.7, 6);
    expect(wert('m51', 2) / 329).toBeCloseTo(1, 2);
  });
  it('m52 57/1 (Lösungsbuch): richtiger Seilweg bei n = 4 ist 2,4 m; ohne Reibung wäre F_1 = 280 N', () => {
    expect((t('m52').asks(p0.m52)[0] as { a: number }).a).toBe(2);
    expect(wert('m52', 1)).toBeCloseTo(2.4, 6);
    expect(p0.m52.FG / 4).toBe(280);
  });
});
