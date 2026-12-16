// Parallelschaltung: Arbeitsblatt ABE 1/14 und Elektro-Rechenbuch 3.7.3 nachgerechnet. Die Aufgaben p41 bis p48 und der
// Probetest nutzen dieselben Rechenwege (rechnen.ts) mit eigenen Werten.
import { describe, expect, it } from 'vitest';
import { einzelR, fehltR, parallelR, st, vorherR } from '../src/faecher/elektro/parallelschaltung/rechnen';
import { KLAUSUR } from '../src/faecher/elektro/parallelschaltung/klausur';
import { AUFGABEN } from '../src/faecher/elektro/parallelschaltung/aufgaben';
import { knoten } from '../src/faecher/elektro/parallelschaltung/bilder';
import { bezug, zweiQuellen } from '../src/faecher/elektro/parallelschaltung/bilder-abe';

const werte = (id: string, p?: unknown) => {
  const t = AUFGABEN.find((x) => x.id === id)!;
  return (t.asks(p ?? t.gen()) as { v?: number }[]).map((a) => a.v);
};

describe('Arbeitsblatt ABE 1/14', () => {
  it('Aufgabe 11: 22 Ω ‖ 47 Ω an 24 V → 15 Ω, 1,6 A, 1,09 A, 0,51 A', () => {
    expect(parallelR(22, 47)).toBeCloseTo(14.99, 2);
    expect(24 / parallelR(22, 47)).toBeCloseTo(1.602, 3);
    expect(24 / 22).toBeCloseTo(1.091, 3);
    expect(24 / 47).toBeCloseTo(0.511, 3);
  });
});

describe('Elektro-Rechenbuch 3.7.3', () => {
  it('Beispiel 1: 24 V mit 12, 6 und 4 A → 22 A, 1,1 Ω', () => expect(parallelR(2, 4, 6)).toBeCloseTo(24 / 22, 10));
  it('Beispiel 2: R = 10 Ω, R2 = 20 Ω, R3 = 30 Ω → R1 = 60 Ω', () => expect(fehltR(10, 20, 30)).toBeCloseTo(60, 8));
  it('Nr. 1 bis 5', () => {
    expect(parallelR(24, 36)).toBeCloseTo(14.4, 10);
    expect(parallelR(10, 20, 30, 40)).toBeCloseTo(4.8, 10);
    expect(fehltR(33, 44)).toBeCloseTo(132, 8);
    expect(fehltR(4, 27, 33, 47)).toBeCloseTo(6.2, 1);
    expect(fehltR(1, 5.6, 15, 39)).toBeCloseTo(1.37, 2);
  });
  it('Nr. 6: I4 = 2 mA durch 2,7 kΩ → 5,4 V, 0,794 / 2,45 / 0,964 mA, 6,21 mA, 869 Ω', () => {
    const [U, i1, i2, i3, I, R] = werte('p42', { r: [6.8, 2.2, 5.6, 2.7], i4: 2 }) as number[];
    expect(U).toBeCloseTo(5.4, 10);
    expect([i1, i2, i3].map((x) => x.toFixed(3))).toEqual(['0.794', '2.455', '0.964']);
    expect(I).toBeCloseTo(6.213, 3);
    expect(R).toBeCloseTo(869.2, 1);
  });
  it('Nr. 7, 8 und 10', () => {
    expect(220 / 120).toBeCloseTo(1.83, 2);
    expect(220 / (5 - 220 / 120)).toBeCloseTo(69.47, 2);
    expect((7 * 2) / (2 + 5)).toBe(2);
    const [U, i2, I, R] = werte('p43', { r1: 30, r2: 60, i1: 6, i3: 4 }) as number[];
    expect([U, i2, I]).toEqual([180, 3, 13]);
    expect(R).toBeCloseTo(13.85, 2);
  });
  it('Nr. 9: I1 = 2,33 A, nach dem Austausch 8 A', () => {
    const r1 = 100 / (3.5 - 100 / 150 - 100 / 200);
    const [i1, , neu] = werte('p44', { u: 100, r1, r2: 150, r3: 200, neu: 20, o: [[0, 1, 2]] }) as number[];
    expect(i1).toBeCloseTo(2.333, 3);
    expect(neu).toBeCloseTo(8, 8);
  });
  it('Nr. 11, 12 und 14: gleiche Lampen', () => {
    expect((6 * 230) / 882).toBeCloseTo(1.565, 3);
    expect(2.88 / 6).toBeCloseTo(0.48, 10);
    const [a, b, c] = werte('p45', { s: 4, n: 24, RL: 2116 }) as number[];
    expect(a).toBeCloseTo(88.17, 2);
    expect(b).toBeCloseTo(22.04, 2);
    expect(c).toBeCloseTo(10.43, 2);
  });
  it('Nr. 15: von 6 auf 4 Widerstände ändert R um 5 Ω → 60, 10, 15 Ω', () => {
    expect(einzelR(5, 6, 4)).toBe(60);
    expect(werte('p46', { n: 6, k: 4, dR: 5 })).toEqual([60, 10, 15]);
  });
  it('Nr. 16: I3 = 2,05 mA, U = 13,94 V, R5 ≈ 20,7 kΩ', () => {
    const i3 = 15 - 5.25 - 3.5 - 4.2, U = 6.8 * i3, R = (U / 15) * 1000;
    expect(i3).toBeCloseTo(2.05, 10);
    expect(U).toBeCloseTo(13.94, 10);
    expect(fehltR(R - 40, R) / 1000).toBeCloseTo(20.66, 1);
  });
  it('Nr. 17: 9 V, ΔR = 4,2 Ω, ΔI = 18 mA → R5 = 500 Ω, R = 48,0 Ω, R1 = 99,9 Ω', () => {
    const R = vorherR(9, 4.2, 0.018);
    expect(9 / (R - 4.2) - 9 / R).toBeCloseTo(0.018, 8);
    expect(R).toBeCloseTo(47.97, 2);
    expect(parallelR((R * 25) / 12, (R * 25) / 6, (R * 25) / 4, (R * 25) / 3)).toBeCloseTo(R, 8);
    expect(fehltR(R - 4.2, R)).toBeCloseTo(500, 5);
  });
});

describe('Probetest Parallelschaltung', () => {
  it('10 Aufgaben, total 30 P', () => {
    const p = KLAUSUR.map((t) => Number(/\((\d+) P\)/.exec(t.title)![1]));
    expect(p.length).toBe(10);
    expect(p.reduce((a, b) => a + b, 0)).toBe(30);
  });
  it('1 Punkt pro Teilfrage', () => {
    for (const t of KLAUSUR) expect(t.asks(t.gen()).length, t.id).toBe(Number(/\((\d+) P\)/.exec(t.title)![1]));
  });
  it('drei zählende Ziffern', () => expect([0.794, 2.45, 13.9, 869].map(st)).toEqual([3, 2, 1, 0]));
});

describe('Schaltbilder', () => {
  const enden = (s: SVGSVGElement, farbe: string) =>
    [...s.querySelectorAll(`line[stroke="${farbe}"][marker-end]`)].map((e) => ['x1', 'y1', 'x2', 'y2'].map((a) => Number(e.getAttribute(a))));
  it('Pluspol oben: I nach rechts, alle Spannungspfeile nach unten; Pluspol unten: umgekehrt', () => {
    for (const oben of [true, false]) {
      const s = bezug(oben), v = oben ? 1 : -1;
      const [I] = enden(s, '#2e7d4f');
      expect(Math.sign(I[2] - I[0])).toBe(v);
      const u = enden(s, '#1d5a9e'), i = enden(s, '#c2185b');
      expect([u.length, i.length]).toEqual([4, 3]);
      for (const p of [...u, ...i]) expect(Math.sign(p[3] - p[1])).toBe(v);
    }
  });
  it('zweite Quelle: Strom zeigt zum Pluspol der Quelle', () => {
    for (const oben of [true, false]) {
      const p = enden(zweiQuellen(oben, true, { i1: '', i2: '', im: '' }), '#c2185b')[1];
      expect(Math.sign(p[3] - p[1])).toBe(oben ? -1 : 1);
    }
  });
  it('Beschriftung «Knoten» liegt auf keiner Leitung (2 bis 6 Ströme)', () => {
    for (let n = 2; n <= 6; n++) {
      const s = knoten(Array.from({ length: n }, (_, k) => ({ name: `I${k + 1}`, rein: k % 2 === 0 })));
      const t = [...s.querySelectorAll('text')].find((x) => x.textContent === 'Knoten')!;
      const x2 = Number(t.getAttribute('x')), y2 = Number(t.getAttribute('y')) + 3, x1 = x2 - 50, y1 = y2 - 16;
      for (const z of s.querySelectorAll('line')) {
        const [a, b, c, d] = ['x1', 'y1', 'x2', 'y2'].map((k) => Number(z.getAttribute(k)));
        for (let q = 0; q <= 100; q++) {
          const x = a + ((c - a) * q) / 100, y = b + ((d - b) * q) / 100;
          expect(x > x1 && x < x2 && y > y1 && y < y2, `n = ${n}`).toBe(false);
        }
      }
    }
  });
});
