// Rad dreht durch, Lamellenkupplung (N8): Werte mit dem Lösungsbuch zum Arbeitsbuch Physik geprüft (41/7, 41/8).
// Das Lösungsbuch rechnet 41/7c mit dem Durchmesser (48 N·m). Richtig ist der Radius: 24 N·m.
import { describe, expect, it } from 'vitest';
import { AUFGABEN_DURCHDREHEN as A } from '../src/faecher/physik/reibung/durchdrehen';

const t = (id: string) => A.find((x) => x.id === id)!;
const v = (id: string, p: unknown) => (t(id).asks(p) as { v?: number; a?: number }[]).map((x) => x.v ?? x.a);

describe('Buchwerte', () => {
  it('rd1 = AP 41/7: F_R1 48 N, 8 Reibflächen, F_R 384 N, M_R 24 N·m (nicht 48)', () => {
    const p = t('rd1').gen();
    const r = v('rd1', p);
    expect(r[0]).toBeCloseTo(48, 6);
    expect(r[1]).toBe(8);
    expect(r[2]).toBeCloseTo(384, 6);
    expect(r[3]).toBeCloseTo(24, 6);
    const f = t('rd1').fehler!(p);
    expect(f.some((x) => Math.abs(x.v - 48) < 1e-9 && x.ask === 3)).toBe(true);
  });
  it('rd2 = Fehler im Lösungsbuch 41/7c: falsch 48 N·m, richtig 24 N·m', () => {
    const p = t('rd2').gen();
    expect(t('rd2').text(p)).toContain('= 48 N·m');
    expect(v('rd2', p)[1]).toBeCloseTo(24, 6);
  });
  it('rd5 = AP 41/8: F_N 4,25 kN, F_R0 1,70 kN, M 459 N·m, a 2,27 m/s²', () => {
    const r = v('rd5', t('rd5').gen());
    expect(r[0]).toBeCloseTo(4.25, 6);
    expect(r[1]).toBeCloseTo(1.7, 6);
    expect(r[2]).toBeCloseTo(459, 6);
    expect(r[3]).toBeCloseTo(2.267, 3);
  });
});
