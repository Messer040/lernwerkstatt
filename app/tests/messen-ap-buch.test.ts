// Messen, Qualität, Knobel- und Kettenaufgaben: Abgleich mit dem Lösungsbuch zum Arbeitsbuch Physik 2018 (22.12.2026).
// Nur Zahlen und Aufgabennummern, kein Buchtext. Buchwerte = erster Aufruf der Aufgabe.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { ChoiceAsk, Task } from '../src/core/types';
import { mittel, stdAbw } from '../src/faecher/zeichnung/qualitaet/rechnen';
import { vol, zug } from '../src/faecher/physik/knobelaufgaben/optimum';

const alle = FAECHER.flatMap((f) => f.kapitel).flatMap((k) => k.aufgaben);
const t = (id: string): Task => alle.find((x) => x.id === id)!;
const asks = (id: string) => t(id).asks(probeWerte(t(id)));
const wert = (id: string, i: number) => (asks(id)[i] as { v: number }).v;
const wahl = (id: string, i: number) => { const a = asks(id)[i] as ChoiceAsk; return a.opts[a.a]; };

describe('Arbeitsbuch Physik S. 10–11: Messen', () => {
  it('ml4 10/4: Aussermittigkeit 4,64 mm', () => {
    expect(wert('ml4', 0)).toBeCloseTo(20.48, 6);
    expect(wert('ml4', 1) - 20.48).toBeCloseTo(12.03, 6);
    expect(wert('ml4', 2)).toBeCloseTo(27.87, 6);
    expect(wert('ml4', 3)).toBeCloseTo(4.64, 6);
  });
  it('mp10 11/3: 12 cm² (genau 11,97) und 1/3 %', () => {
    expect(wert('mp10', 1)).toBeCloseTo(3611.97, 6);
    expect(Math.round(wert('mp10', 2))).toBe(12);
    expect(wert('mp10', 3)).toBeCloseTo(1 / 3, 2);
  });
  it('mp11 11/4: 12 384 mm² bis 12 615 mm²', () => {
    expect([wert('mp11', 0), wert('mp11', 1)]).toEqual([12384, 12615]);
    // Regel «Prozente addieren» und Grenzwerte geben genau dasselbe
    expect(wert('mp11', 3)).toBeCloseTo((0.5 / 144.5 + 0.5 / 86.5) * 100, 6);
  });
});

describe('Arbeitsbuch Physik 12.2–12.4: Fehlerfortpflanzung und Messreihen', () => {
  it('mp12 207/3: 0,5 mA, 1,20 mW, 10 %, 0,12 mW', () => {
    [0.5, 1.2, 10, 0.12].forEach((v, i) => expect(wert('mp12', i)).toBeCloseTo(v, 6));
  });
  it('mp13 208/3: v = 20 m/s ± 1,2 m/s; Grenzwerte passen', () => {
    expect(wert('mp13', 3)).toBeCloseTo(6, 6);
    expect(wert('mp13', 4)).toBeCloseTo(1.2, 6);
    expect((wert('mp13', 1) - wert('mp13', 2)) / 2).toBeCloseTo(1.2, 1);
  });
  it('mp14 207/11: μ_0 = 0,249, Abweichung wie mit der Ableitung (0,0186)', () => {
    expect(wert('mp14', 0)).toBeCloseTo(0.249, 3);
    const ableitung = 0.0175 / Math.cos((14 * Math.PI) / 180) ** 2;
    expect(wert('mp14', 2) - wert('mp14', 0)).toBeCloseTo(ableitung, 3);
    expect(wert('mp14', 0) - wert('mp14', 1)).toBeCloseTo(ableitung, 3);
  });
  it('Regel an Buchaufgaben: 208/1 8 %, 208/2 5,27 %, 208/4 8 %', () => {
    expect(3 / 75 + 10 / 250).toBeCloseTo(0.08, 9);
    expect((0.05 / 1.55 + 0.5 / 24.5) * 100).toBeCloseTo(5.27, 2);
    expect((1 / 25 + 2 / 50) * 100).toBeCloseTo(8, 9);
  });
  it('qm29 209/1–4: 13 Werte 696 und 6,19 mm; 10 Werte 695 und 6,63 mm; 6 Werte 694,5 mm', () => {
    [696, 6.19, 694.5, 7.18].forEach((v, i) => expect(wert('qm29', i)).toBeCloseTo(v, 2));
    const xs = (probeWerte(t('qm29')) as { xs: number[] }).xs.slice(0, 10);
    expect(mittel(xs)).toBeCloseTo(695, 9);
    expect(stdAbw(xs)).toBeCloseTo(6.63, 2);
  });
  it('qm30 209/7–8: x̄ = 82,0 mm, s = 0,913 mm', () => {
    expect(wahl('qm30', 0)).toBe('Messung Nr. 5');
    expect(wert('qm30', 2)).toBeCloseTo(82, 9);
    expect(wert('qm30', 3)).toBeCloseTo(0.913, 3);
  });
});

describe('Eigene Aufgaben: Kontrolle auf anderem Weg', () => {
  it('ml5: x + d/2 + Stapel passt für Zufallswerte, Endmasse ergeben h', () => {
    for (let i = 0; i < 200; i++) {
      const p = t('ml5').gen(), a = t('ml5').asks(p) as { v: number }[];
      expect(a[0].v + p.d / 2 - p.D / 2).toBeCloseTo(p.x, 6);
    }
  });
  it('ml5: mit weniger Endmassen geht es nicht (Satz mit 46 Stück durchprobiert)', () => {
    const reihe = (a: number, n: number, s: number) => Array.from({ length: n }, (_, i) => a + i * s); // in µm
    const satz = [...reihe(1001, 9, 1), ...reihe(1010, 9, 10), ...reihe(1100, 9, 100), ...reihe(1000, 9, 1000), ...reihe(10000, 10, 10000)];
    const geht = (z: number, n: number, ab: number): boolean => {
      if (n === 0) return z === 0;
      for (let i = ab; i < satz.length; i++) if (satz[i] <= z && geht(z - satz[i], n - 1, i + 1)) return true;
      return false;
    };
    for (let i = 0; i < 60; i++) {
      const p = t('ml5').gen(), a = t('ml5').asks(p) as { v: number }[], h = Math.round(a[0].v * 1000);
      expect(geht(h, a[1].v, 0), `${h}`).toBe(true);
      expect(geht(h, a[1].v - 1, 0), `${h} mit weniger`).toBe(false);
    }
  });
  it('x19: Optimum liegt wirklich zwischen x − 2 und x + 2', () => {
    for (let i = 0; i < 200; i++) {
      const p = t('x19').gen();
      let b = 1;
      for (let x = 1; x < p.B / 2; x += 0.1) if (vol(p.L, p.B, x) > vol(p.L, p.B, b)) b = x;
      expect(Math.abs(b - p.x)).toBeLessThan(1);
    }
  });
  it('x20: kleinste Kraft bei tan α = μ', () => {
    for (let i = 0; i < 100; i++) {
      const p = t('x20').gen();
      let b = 0;
      for (let a = 0; a < 80; a += 0.05) if (zug(p.m, p.mu, a) < zug(p.m, p.mu, b)) b = a;
      expect(b).toBeCloseTo((t('x20').asks(p)[4] as { v: number }).v, 0);
    }
  });
  it('ke13: 942 mm², 6786 N, 20 358 N, 80,5 N/mm², ν = 2,92', () => {
    [942.48, 6785.84, 20357.5, 80.496, 2.919].forEach((v, i) => expect(wert('ke13', i)).toBeCloseTo(v, i < 3 ? 1 : 2));
  });
  it('ke14: Energiebilanz geht auf', () => {
    const [E, WR, v, s] = [0, 1, 2, 3].map((i) => wert('ke14', i));
    expect((20 * v * v) / 2 + WR).toBeCloseTo(E, 6);
    expect((8000 * (s / 1000) ** 2) / 2 + WR).toBeCloseTo(E, 6);
  });
  it('ke15: 440 W, 237,6 kJ, 20,8 K, 0,099 mm', () => {
    [440, 237.6, 20.82, 0.0991].forEach((v, i) => expect(wert('ke15', i)).toBeCloseTo(v, i === 3 ? 4 : i === 2 ? 2 : 6));
  });
});
