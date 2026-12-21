// N12: Hebel hintereinander und Weg-Zeit-Diagramm gegen das Lösungsbuch Arbeitsbuch Physik 2018 prüfen.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import { kette2 } from '../src/faecher/physik/drehmoment/verkettet';
import { begegnung, uhr } from '../src/faecher/physik/bewegungen/st-diagramm';
import type { NumAsk } from '../src/core/types';

const werte = (fach: string, kap: string, id: string) => {
  const k = findeKapitel(fach, kap)!, t = k.aufgaben.find((a) => a.id === id)!;
  return (t.asks(t.gen()) as NumAsk[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
};
const nah = (x: number, buch: number, tol = 0.01) => expect(Math.abs(x - buch) / buch).toBeLessThan(tol);

describe('Hebel hintereinander (AP 27/7–8)', () => {
  it('27/7 Bolzenschneider: F₃ = 9,6 kN, F₄ = 28,8 kN (d27)', () => {
    const k = kette2({ F1: 300, r1: 640, r2: 20, r3: 150, r4: 50 });
    nah(k.F3, 9600); nah(k.F4, 28800);
    const [r1, F3, F4, i] = werte('physik', 'dreh', 'd27');
    expect(r1).toBe(640); nah(F3, 9.6); nah(F4, 28.8); nah(i, 96);
  });
  it('27/8 Vorschneider: F₃ = 680 N, F₂ = 1360 N (d28)', () => {
    const [F3, F2] = werte('physik', 'dreh', 'd28');
    nah(F3, 680); nah(F2, 1360);
  });
});

describe('Weg-Zeit-Diagramm (AP 35/7–10)', () => {
  it('35/7 Züge: Begegnung 8.24 h, 21,5 km von U (v55)', () => {
    const b = begegnung(40, 45, 15, 20);
    expect(uhr(8, b.t)).toBe('8.24 h'); nah(b.s, 21.5);
    const [, , t, s] = werte('physik', 'bewegungen', 'v55');
    nah(t, 24.2); nah(s, 21.5);
  });
  it('35/8 Bergsteiger: Begegnung 16.44 h, 520 m (v56)', () => {
    const b = begegnung(900, 180, 60, 105);
    expect(uhr(15, b.t)).toBe('16.44 h'); nah(b.s, 520, 0.005);
    const [, , , h] = werte('physik', 'bewegungen', 'v56');
    nah(h, 520, 0.005);
  });
  it('35/9–10 Radfahrer: 18 km/h, 36 km/h, v_m = 14 km/h (v54)', () => {
    const [a, b, c] = werte('physik', 'bewegungen', 'v54');
    nah(a, 18); nah(b, 36); nah(c, 14);
  });
  it('34 Beispiel 2: Rad 20 km/h ab 10.00, Moped 40 km/h ab 10.45 → 11.30 h, 30 km', () => {
    // gleiche Richtung: 20 · t = 40 · (t − 0,75)
    const t = (40 * 0.75) / (40 - 20);
    expect(t).toBeCloseTo(1.5); expect(20 * t).toBeCloseTo(30);
  });
});
