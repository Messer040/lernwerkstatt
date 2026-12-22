// Bewegungen «Abwechslung Runde 1» (22.12.2026): Buchwerte aus dem Arbeitsbuch Physik 2018 beim ersten Aufruf.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { ChoiceAsk, Task } from '../src/core/types';
import { STUFEN_BM, weg63 } from '../src/faecher/physik/bewegungen/abwechslung';

const kap = FAECHER.find((f) => f.id === 'physik')!.kapitel.find((k) => k.id === 'bewegungen')!;
const t = (id: string): Task => kap.aufgaben.find((x) => x.id === id)!;
const asks = (id: string) => t(id).asks(probeWerte(t(id)));
const wert = (id: string, i: number) => (asks(id)[i] as { v: number }).v;
const wahl = (id: string, i: number) => { const a = asks(id)[i] as ChoiceAsk; return a.opts[a.a]; };

describe('Arbeitsbuch Physik: Bewegungen', () => {
  it('v58 32/5 (Lösungsbuch 57,14 km/h, 5,01 %) und 32/6 (−5,57 %, dort mit gerundetem v)', () => {
    expect(wert('v58', 0)).toBeCloseTo(57.14, 2);
    expect(wert('v58', 1)).toBeCloseTo(5.0, 2);
    expect(wahl('v58', 2)).toBe('Velo');
    expect(wert('v58', 3)).toBeCloseTo(-5.56, 2);
  });
  it('v59 38/3 (Lösungsbuch): ω = 78,125 1/s, n = 745,8 1/min; T gerechnet 80,4 ms', () => {
    expect(wert('v59', 0)).toBeCloseTo(78.125, 6);
    expect(wert('v59', 1) / 745.8).toBeCloseTo(1, 3);
    expect(wert('v59', 2)).toBeCloseTo(80.42, 2);
  });
  it('v60 39/22: Q hat die doppelte Fahrgeschwindigkeit, P ruht (39/21)', () => {
    const p = t('v60').gen(), a = t('v60').asks(p) as { v: number }[];
    expect(a[2].v).toBe(2 * p.v);
    expect(wahl('v60', 0)).toBe('der Punkt P');
  });
  it('v61 Tabellenbuch S. 345: Baustahl, HSS, ⌀ 12: v_c = 50, n = 1326 → 1400, f = 0,27 → 378 mm/min', () => {
    expect(wert('v61', 0)).toBe(50);
    expect(wert('v61', 1)).toBeCloseTo(1326.3, 1);
    expect(wahl('v61', 2)).toBe('1400 1/min');
    expect(wert('v61', 3)).toBeCloseTo(378, 6);
  });
  it('v61: gewählte Stufe liegt immer am nächsten', () => {
    for (let i = 0; i < 200; i++) {
      const p = t('v61').gen(), a = t('v61').asks(p), n = (a[1] as { v: number }).v, c = a[2] as ChoiceAsk, s = parseInt(c.opts[c.a], 10);
      expect(Math.min(...STUFEN_BM.map((x) => Math.abs(x - n)))).toBeCloseTo(Math.abs(s - n), 9);
    }
  });
  it('v63 Messtabelle (gerechnet): 0, 200, 800, 1800, 3000, 4200, 5400 mm; v = 1,2 m/s, a = 0,4 m/s², v_m = 0,9 m/s', () => {
    const p = probeWerte(t('v63')) as { a: number; t1: number; n: number };
    expect([0, 1, 2, 3, 4, 5, 6].map((x) => Math.round(weg63(p, x) * 1000))).toEqual([0, 200, 800, 1800, 3000, 4200, 5400]);
    expect(wahl('v63', 0)).toBe('t = 3 s');
    expect(wert('v63', 1)).toBeCloseTo(1.2, 6);
    expect(wert('v63', 2)).toBeCloseTo(0.4, 6);
    expect(wert('v63', 3)).toBeCloseTo(0.9, 6);
  });
});
