// Abgleich P61–P65 (22.12.2026): b38–b44 und l43–l46 mit den Werten aus dem Lösungsbuch zum Arbeitsbuch Physik 2018.
// Das Buch rechnet oft mit g = 10. Dort wird der Buchwert auf g = 9,81 umgerechnet (Faktor steht im Test).
import { describe, expect, it } from 'vitest';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';
import { AP_ABGLEICH as BE } from '../src/faecher/physik/beschleunigung/ap';
import { AP_ABGLEICH as LA } from '../src/faecher/physik/lagerkraefte/ap';

const ALLE: Task[] = [...BE, ...LA];
const t = (id: string): Task => ALLE.find((x) => x.id === id)!;
const v = (id: string, p?: object) => t(id).asks(p ?? probeWerte(t(id))).map((x) => ('v' in x ? (x.v as number) : NaN));
const q = 0.981, o = [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4]];

describe('Kap. 3.2.2–3.2.3 (S. 86–91)', () => {
  it('b38: 89/39 a = 6,86 m/s² (g = 10); 86/1 2400 N; 86/2 960 N', () => {
    expect(v('b38')[1]).toBeCloseTo((0.8 * 1200 * 10 * q) / 1400, 6);
    expect(v('b38')[1] / q).toBeCloseTo(6.86, 2);
    expect(v('b38', { mP: 9000, mA: 6000, an: 0.4, mu: 0.5, o })[0]).toBeCloseTo(2400, 6);
    expect(v('b38', { mP: 900, mA: 240, an: 4, mu: 0.5, o })[0]).toBeCloseTo(960, 6);
  });
  it('b39: 87/17 a = 0,4 m/s², v = 4 m/s, am Schluss −0,5 m/s', () => {
    const r = v('b39', { m: 10, dt: 2.5, F1: 4, n1: 4, F2: 3, n2: 6, o });
    expect(r[0]).toBeCloseTo(0.4, 6);
    expect(r[1]).toBeCloseTo(4, 6);
    expect(r[3]).toBeCloseTo(-0.5, 6);
  });
  it('b40: 88/27 rückwärts, a = 0,0872 m/s² → Massestück 20 g', () => {
    expect(v('b40', { mW: 2, FR: 0.02, a: 0.1762 / 2.02 })[1]).toBeCloseTo(0.02, 6);
  });
  it('b41: 87/16 rückwärts, F = 6936 N → a = 86,7 m/s², s = 0,40 m', () => {
    const r = v('b41', { m: 80, v: 30, F: 6936, o });
    expect(r[0]).toBeCloseTo(86.7, 1);
    expect(r[1]).toBeCloseTo(0.4, 2);
  });
  it('b42: Beispiel 2 S. 90 a = 3,08 m/s², F = 3,08 kN; 90/5 μ = 0,5 (g = 10); 90/4 1000 N', () => {
    expect(v('b42')[0]).toBeCloseTo(3.08, 2);
    expect(v('b42')[1]).toBeCloseTo(3077, 0);
    expect(v('b42', { m: 80, v: 36, r: 20, o })[2] * q).toBeCloseTo(0.5, 6);
    expect(v('b42', { m: 250, v: 72, r: 100, o })[1]).toBeCloseTo(1000, 6);
  });
  it('b43: 91/15 n = 0,80 1/s bei μ = 0,50 (g = 10); hier μ aus dem TB: Stahl/Stahl trocken 0,25', () => {
    const r = v('b43', { i: 0, r: 200, m: 2, o });
    expect(r[0]).toBe(0.25);
    expect((r[2] / 60) * Math.sqrt(0.5 / 0.25 / q)).toBeCloseTo(0.8, 2);
  });
  it('b44: 91/8 v = 13,69 m/s = 49,28 km/h (g = 10)', () => {
    expect(v('b44', { b: 1000, h: 800, r: 30, mu: 0.7, o })[1] / Math.sqrt(q)).toBeCloseTo(49.28, 0);
  });
});

describe('Kap. 3.1.1 (S. 71–73)', () => {
  it('l43: 73/16 10,3 kN und 1,58 m; 73/15 28 N und 54,3 cm', () => {
    expect(v('l43')[0]).toBeCloseTo(10.3, 6);
    expect(v('l43')[1] / 1000).toBeCloseTo(1.58, 2);
    // 73/15: 8 N bei 40 cm und 20 N bei 60 cm (ab A), also 20 cm Abstand
    expect(40 + v('l43', { F1: 8, F2: 20, l: 20, o })[1]).toBeCloseTo(54.3, 1);
  });
  it('l44: 73/17 x_s = 550 mm, F_A = 500 N (Lösungsbuch mit F_G = 1600 N; im Buchbild steht 1000 N, das geht nicht)', () => {
    const r = v('l44', { m: 1600 / 9.81, w: 1100 / 9.81, l: 800 });
    expect(r[0]).toBeCloseTo(550, 6);
    expect(r[1]).toBeCloseTo(500, 6);
  });
  it('l45: 72/11 F_A = 17,7 kN, F_B = 80,3 kN; Kipplast selbst gerechnet 43,3 kN', () => {
    expect(v('l45')[0]).toBeCloseTo(17.7, 6);
    expect(v('l45')[1]).toBeCloseTo(80.3, 6);
    expect(v('l45')[2]).toBeCloseTo(43.275, 6);
  });
  it('l46: Kräfte im Gleichgewicht (keine Zahlen im Buch)', () => {
    const r = v('l46', { F: 10, al: 60, l: 1200, a: 800, o });
    expect(r[1] + r[2]).toBeCloseTo(8.66, 2);
    expect(r[3]).toBeCloseTo(Math.hypot(5, r[2]), 6);
  });
});

it('alle Zahlen positiv und endlich, auch mit Zufallswerten; Kran kippt nie', () => {
  for (const x of ALLE) for (let i = 0; i < 300; i++) for (const a of x.asks(x.gen())) if ('v' in a) expect(a.v, x.id).toBeGreaterThan(0);
});
