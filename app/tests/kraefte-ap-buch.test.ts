// Abgleich mit dem Arbeitsbuch Physik (a31–a35, z28–z31, w13, eh23, vo31–vo35): Werte mit dem Lösungsbuch geprüft.
// Das Buch rechnet mit g = 10 N/kg, die App mit 9,81. Darum prüft der Test die Formeln hier mit 10.
// Lösungsbuch 216/3 ist falsch (F_G · tan α = 160 N, 189 N). Richtig sind 63 N und 118 N wie bei 216/4.
import { describe, expect, it } from 'vitest';
import { ABGLEICH_AP as A, r35, raum, winkelZwischen } from '../src/faecher/physik/kraefte-addieren/abgleich-ap';
import { ABGLEICH_AP as Z, deichsel, knotenA, seilkraft } from '../src/faecher/physik/kraefte-zerlegen/abgleich-ap';
import { ABGLEICH_AP as WAND, schild } from '../src/faecher/physik/an-der-wand/abgleich-ap';
import { ABGLEICH_AP as E } from '../src/faecher/physik/einheiten/abgleich-ap';
import { ABGLEICH_AP as V, gehaenge, kugel, lastMax } from '../src/faecher/mathe/volumen/abgleich-ap';

const t = (id: string) => [...A, ...Z, ...WAND, ...E, ...V].find((x) => x.id === id)!;
const w = (id: string) => (t(id).asks(t(id).gen()) as { v?: number }[]).map((x) => x.v);

describe('Arbeitsbuch Physik 2.1, 1.2, 3.1.2, 12.9', () => {
  it('15/15 Spannrolle: 120°, 240 N, 15°', () => { const r = w('a31'); expect(r[0]).toBe(120); expect(r[1]).toBeCloseTo(240, 6); expect(r[3]).toBe(15); });
  it('15/17: 101,54°, 122,88°, 135,58°, zusammen 360°', () => {
    const r = w('a32') as number[];
    expect(r[0]).toBeCloseTo(101.54, 1); expect(r[1]).toBeCloseTo(122.88, 1); expect(r[2]).toBeCloseTo(135.58, 1);
    expect(r[0] + r[1] + r[2]).toBeCloseTo(360, 8);
    expect(winkelZwischen(1, 1, 1)).toBeCloseTo(120, 8);
  });
  it('16/21: 6,236 kN; 16/20: 107,7 N', () => { expect(w('a34')[1]).toBeCloseTo(6.236, 3); expect(raum(40, 60, 80)).toBeCloseTo(107.7, 1); });
  it('16/18: 46,15 N, −47,45 N, 66,2 N', () => { const r = r35({ F1: 640, F2: 350, a2: 45, F3: 400, a3: 30 }); expect(r.x).toBeCloseTo(46.1, 1); expect(r.y).toBeCloseTo(-47.5, 1); expect(r.F).toBeCloseTo(66.2, 1); });
  it('18/1: 2,5 / 2,89 / 3,535 / 5 N', () => [[0, 2.5], [60, 2.887], [90, 3.536], [120, 5]].forEach(([a, F]) => expect(seilkraft(5, a)).toBeCloseTo(F, 3)));
  it('216/1 und 216/2: 338 N, 373 N', () => { const r = w('z29'); expect(r[3]).toBeCloseTo(338.1, 1); expect(r[1]).toBeCloseTo(373.0, 1); });
  it('75/1: F_I = 2,0 kN; 75/2: 4,0 und 2,95 kN (β aus den Längen)', () => {
    const b = (Math.atan((3000 * Math.SQRT1_2 - 1500) / (3000 * Math.SQRT1_2)) * 180) / Math.PI;
    expect(b).toBeCloseTo(16.3, 1);
    expect(knotenA({ FA: 1, al: 45, be: b }).I).toBeCloseTo(2, 2);
    // 75/2: F_A = 4 kN, davon gehen 2 kN direkt in die Gewichtskraft F_1
    const b2 = (Math.atan((3200 * Math.SQRT1_2 - 1600) / (3200 * Math.SQRT1_2)) * 180) / Math.PI, q = knotenA({ FA: 2, al: 45, be: b2 });
    expect(q.I).toBeCloseTo(4, 1); expect(q.II).toBeCloseTo(2.95, 1);
  });
  it('24/12: 40 N (g = 10)', () => expect(deichsel(1000, 980, 30)).toBeCloseTo(40, 8));
  it('216/4: 63 N, 118 N (g = 10); 216/3 hat gleiche Beträge', () => { const q = schild(100, 1.5, 0.8); expect(q.a).toBeCloseTo(57.8, 1); expect(q.waag).toBeCloseTo(63, 0); expect(q.schraeg).toBeCloseTo(118, 0); });
  it('8/5b: 13,6 A, 15,9 m, 9,8 kg', () => expect(w('eh23')).toEqual([13.6, 15.9, 9.8]));
  it('24/13: 0,080 m³, 72 kg, 0,6 m, 600 N (g = 10)', () => { const r = gehaenge({ L: 2000, a: 200, s: 1000, q: 200, rho: 900 }, 10); expect(r.V).toBeCloseTo(0.08, 8); expect(r.m).toBeCloseTo(72, 8); expect(r.h).toBeCloseTo(600, 8); expect(r.F).toBeCloseTo(600, 6); });
  it('24/14: 14,1 dm³, 4,58 m, rund 486 N (ρ = 7,9, g = 10, Buch rundet V)', () => { const r = kugel({ d: 300, l: 5, a: 2 }, 7.9, 10); expect(r.V).toBeCloseTo(14.1, 1); expect(r.h).toBeCloseTo(4.58, 2); expect(Math.abs(r.F - 486) / 486).toBeLessThan(0.005); });
  it('23/7 und 23/8: 500 kg, 800 kg (g = 10)', () => { expect(lastMax(5000, 0, 10)).toBe(500); expect(lastMax(10000, 200, 10)).toBe(800); });
  it('12/1: 29,69 cm³', () => expect(w('vo35')[0]).toBeCloseTo(29.688, 2));
  it('vo35: Dichte passt immer zum genannten Werkstoff', () => { for (let i = 0; i < 200; i++) { const p = t('vo35').gen() as { st: string }, a = t('vo35').asks(p); const c = a[2] as { opts: string[]; a: number }; expect(c.opts[c.a]).toBe(p.st); } });
});
