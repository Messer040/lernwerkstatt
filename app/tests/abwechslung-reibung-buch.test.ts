// Physik Reibung, Abwechslung Runde 1 (22.12.2026): Buchwerte nach Arbeitsbuch Physik 2018, S. 40–41.
// «Lösungsbuch» = Resultat steht so im Lösungsbuch (dort g = 10 N/kg). Sonst selbst gerechnet.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';

const kap = FAECHER.find((f) => f.id === 'physik')!.kapitel.find((k) => k.id === 'reibung')!;
const t = (id: string): Task => kap.aufgaben.find((x) => x.id === id)!;
const p0: Record<string, unknown> = Object.fromEntries(['r10', 'r12', 'r13', 'r14'].map((id) => [id, probeWerte(t(id))]));
const wert = (id: string, i: number, p: unknown = p0[id]) => (t(id).asks(p)[i] as { v: number }).v;

describe('Abwechslung Reibung', () => {
  it('r10 40/3 (Lösungsbuch): F_N = 15 000 N; m mit g = 9,81: 1529 kg (Buch mit g = 10: 1500 kg)', () => {
    expect(wert('r10', 0)).toBeCloseTo(15000, 6);
    expect(wert('r10', 1)).toBeCloseTo(1529.05, 1);
    expect((wert('r10', 1) * 9.81) / 10).toBeCloseTo(1500, 6);
    expect(wert('r10', 2)).toBeCloseTo(329.43, 2); // 300 + 0,02 · 150 · 9,81
  });
  it('r12 40/4 mit F_N = 6,4 kN und μ aus dem Tabellenbuch: 384 N, 19,2 N, 95 % (Buch mit eigenen μ: 0,96 kN, 12,8 N, 98,7 %)', () => {
    expect([0, 1].map((i) => wert('r12', i))).toEqual([0.06, 0.003]);
    expect(wert('r12', 2)).toBeCloseTo(384, 6);
    expect(wert('r12', 3)).toBeCloseTo(19.2, 6);
    expect(wert('r12', 4)).toBeCloseTo(95, 6);
  });
  it('r13 Versuch: Zeile 250 N / 40 N gibt 0,16 (Buch, Beispiel 1), Mittel 0,153, Paarung Stahl/Stahl 0,15', () => {
    const p = p0.r13 as { FN: number[]; FR: number[] };
    expect(p.FR[3] / p.FN[3]).toBeCloseTo(0.16, 6);
    expect((t('r13').asks(p)[0] as { a: number }).a).toBe(2);
    expect(wert('r13', 1)).toBeCloseTo((0.15 + 23 / 150 + 0.16 + 0.15) / 4, 6);
    const c = t('r13').asks(p)[2] as { opts: string[]; a: number };
    expect(c.opts[c.a]).toBe('Stahl');
    expect(wert('r13', 3)).toBeCloseTo(120, 6);
  });
  it('r14 Kennlinie (gerechnet): 55 N, 35 N, 0,55, 0,35 und 27,5 N bei 2 s', () => {
    [55, 35, 0.55, 0.35, 27.5].forEach((v, i) => expect(wert('r14', i)).toBeCloseTo(v, 6));
  });
  it('r15 schräges Seil (gerechnet): m = 60 kg, F = 200 N, 25°', () => {
    const p = { m: 60, F: 200, al: 25 };
    [181.262, 84.524, 504.076, 0.3596].forEach((v, i) => expect(wert('r15', i, p)).toBeCloseTo(v, i === 3 ? 4 : 2));
  });
});
