// Bewegungen: Abgleich mit dem Arbeitsbuch Physik 2018 (v64 bis v74). Vergleich mit dem Lösungsbuch.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { ChoiceAsk, Task } from '../src/core/types';
import { B72, halt74, orte73, zwei71 } from '../src/faecher/physik/bewegungen/ap-rest';

const kap = FAECHER.find((f) => f.id === 'physik')!.kapitel.find((k) => k.id === 'bewegungen')!;
const t = (id: string): Task => kap.aufgaben.find((x) => x.id === id)!;
const asks = (id: string) => t(id).asks(probeWerte(t(id)));
const wert = (id: string, i: number) => (asks(id)[i] as { v: number }).v;
const wahl = (id: string, i: number) => { const a = asks(id)[i] as ChoiceAsk; return a.opts[a.a]; };

describe('Arbeitsbuch Physik: Bewegungen, Abgleich', () => {
  it('v64 12/3: 0,5454 rad; Lösungsbuch 31,52° mit gerundetem 0,55 rad, genau 31,25°', () => {
    expect(wert('v64', 0)).toBeCloseTo(0.5454, 3);
    expect(wert('v64', 1)).toBeCloseTo(31.25, 2);
    expect(57.3 * 0.55).toBeCloseTo(31.52, 1);
  });
  it('v65 12/4: l = 120 cm, 2,82 rad; Lösungsbuch 161,59° mit gerundeten Werten, genau 161,8°', () => {
    expect(wert('v65', 0)).toBeCloseTo(1200, 6);
    expect(wert('v65', 1)).toBeCloseTo(2.82, 2);
    expect(wert('v65', 2)).toBeCloseTo(161.78, 2);
    expect(57.3 * 2.82).toBeCloseTo(161.59, 1);
  });
  it('v67 38/1 T = 13,3 ms; 38/7 n = 0,50 1/min, v = 0,655 m/s (genau 0,6545); 38/8 ω = 2,094 1/s', () => {
    expect(wert('v67', 0)).toBeCloseTo(13.333, 2);
    expect(wert('v67', 1)).toBeCloseTo(0.5, 6);
    expect(wert('v67', 2)).toBeCloseTo(0.6545, 4); // Lösungsbuch: 3,142 · 12,5 : 60 = 0,655 (ω gerundet)
    expect(wert('v67', 2) / 0.655).toBeCloseTo(1, 2);
    expect(wert('v67', 3)).toBeCloseTo(2.094, 3);
  });
  it('v68 39/19–20: t = T · φ : (2π), φ = ω · t', () => {
    expect(wahl('v68', 0)).toBe('t = T · φ : (2 · π)');
    expect(wahl('v68', 1)).toBe('φ = ω · t');
  });
  it('v69 38/9: 1,362 mm/min (dort n gerundet, genau 1,361); 39/10: 7,855 (genau 7,854)', () => {
    expect(wert('v69', 0) / 1.362).toBeCloseTo(1, 3);
    expect(wert('v69', 1) / 7.855).toBeCloseTo(1, 3);
  });
  it('v70 32/9: 1,35 h; 32/10: 12,96 Knoten', () => {
    expect(wert('v70', 1) / 60).toBeCloseTo(1.35, 2);
    expect(wert('v70', 2)).toBeCloseTo(12.96, 2);
  });
  it('v71 83/6: Begegnung bei 6 s, Abstand nach 10 s rund 9 m (abgelesen; gerechnet 8,9 m)', () => {
    const q = zwei71({ d: 8, te: 10, tm: 6 });
    expect(wert('v71', 0)).toBe(6);
    expect(q.v).toBeCloseTo(0.8, 9);
    expect(q.sm).toBeCloseTo(3.2, 9);
    expect(q.ende).toBeCloseTo(8.89, 2);
    expect(Math.round(wert('v71', 4))).toBe(9);
  });
  it('v72 83/5: B überholt A im ersten, A überholt B im zweiten Schnittpunkt', () => {
    for (let i = 0; i < 30; i++) {
      const p = t('v72').gen() as { r1: number; r2: number; s2: number; t0: number }, v = B72(p), A = (x: number) => p.s2 * (x / p.r2) ** 2, B = (x: number) => v * (x - p.t0);
      expect(A(p.r1)).toBeCloseTo(B(p.r1), 9);
      expect(A(p.r2)).toBeCloseTo(B(p.r2), 9);
      const m = (p.r1 + p.r2) / 2;
      expect(B(m)).toBeGreaterThan(A(m));
      expect(A(p.r2 + 2)).toBeGreaterThan(B(p.r2 + 2));
      expect((2 * p.s2) / p.r2).toBeGreaterThan(v);
    }
  });
  it('v73 85/24: a = 0,2 m/s², v = 1,2 m/s, Verzögerung 0,15 m/s², Wege 3,6 / 8,4 / 13,2 m', () => {
    expect(wert('v73', 0)).toBeCloseTo(1.2, 9);
    expect(wert('v73', 1)).toBeCloseTo(0.2, 9);
    expect(wert('v73', 2)).toBeCloseTo(0.15, 9);
    orte73({ t: [7, 6, 4, 8], v: 1.2 }).forEach((s, i) => expect(s).toBeCloseTo([0, 3.6, 8.4, 13.2][i], 9));
  });
  it('v74 84/17: Lösungsbuch 392 m, 522 m, 193 s, 156,4 s (gerundet gerechnet); genau 390,6 / 520,8 / 192,9 / 156,5', () => {
    const q = halt74({ v: 90, ab: 0.8, th: 2, an: 0.6 });
    expect(q.sb).toBeCloseTo(390.6, 1);
    expect(q.sa).toBeCloseTo(520.8, 1);
    expect(q.tg).toBeCloseTo(193, 0);
    expect(Math.abs(q.verl - 156.4)).toBeLessThan(0.1);
  });
});
