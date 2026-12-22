// Festigkeit und Hooke gegen das Lösungsbuch zum Arbeitsbuch Physik 2018 (S. 59, 76–81).
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import { ausVerlauf, schnittlinie, wRohr } from '../src/faecher/werkstoff/festigkeit/ap';
import type { NumAsk } from '../src/core/types';

const fest = findeKapitel('werkstoff', 'festigkeit')!, pruef = findeKapitel('werkstoff', 'werkstoffpruefung')!;
/** Zahlenantworten beim ersten Aufruf (Werte des Arbeitsbuchs). */
const werte = (id: string, k = fest) => {
  const t = k.aufgaben.find((a) => a.id === id)!;
  return (t.asks(t.gen()) as NumAsk[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
};
/** höchstens 0,5 % daneben (das Lösungsbuch rechnet mit π = 3,14 und rundet) */
const nah = (x: number, buch: number) => expect(Math.abs(x - buch) / buch, `${x} statt ${buch}`).toBeLessThan(0.005);

describe('Arbeitsbuch Physik: Festigkeit', () => {
  it('76/7 Stanze ⌀26 × 4, 112 kN → 326,7 mm², 343 N/mm² (f41)', () => {
    const [S, t] = werte('f41');
    nah(S, 326.7); nah(t, 343);
  });
  it('77/13 Kontur mit Halbkreis → 454,24 mm², 181,7 kN (Rechenweg von f42)', () => {
    const S = schnittlinie([70, 20, 20, 20, 20, 15, 15], 15) * 2;
    nah(S, 454.24); nah((S * 400) / 1000, 181.7);
  });
  it('77/11 Stützzapfen → 125 cm², d_2 = 72,84 mm, d_1 = 145,68 mm (f43)', () => {
    const [A, d2, d1] = werte('f43');
    nah(A, 125); nah(d2, 72.84); nah(d1, 145.68);
  });
  it('77/12 Träger → 103,373 und 57,659 kN, Platten 49,23 und 27,46 cm (f44, A und B vertauscht)', () => {
    const [FA, FB, lA, lB] = werte('f44');
    nah(FA, 103.373); nah(FB, 57.659); nah(lA, 49.23); nah(lB, 27.46);
  });
  it('77/14 Überlastkupplung → F = 8488 N, d = 11,1 mm (f45)', () => {
    const [, F, d] = werte('f45');
    nah(F, 8488); nah(d, 11.1);
  });
  it('59/3 Körner 5000 N/mm², 59/4 Zirkelspitze 80 N/mm² (f46)', () => {
    const [K, Z] = werte('f46');
    nah(K, 5000); nah(Z, 80);
  });
  it('81/p1 Rohr 40 × 2 hat das grössere W als der Rundstahl (f47)', () => {
    const [S, d, WR, WV] = werte('f47');
    expect(S).toBeCloseTo((Math.PI / 4) * (40 ** 2 - 36 ** 2), 6);
    expect((Math.PI / 4) * d * d).toBeCloseTo(S, 6);
    expect(WR).toBeGreaterThan(2 * WV);
  });
  it('81/8 Rohrmast: Lösungsbuch 7404 N mit (D⁴ − d⁴) : (10 · D), Tabellenbuch-Formel gibt 1,8 % weniger (f48)', () => {
    const buchW = (292 ** 4 - 278 ** 4) / (10 * 292);
    nah(buchW, 444224); nah((buchW * 100) / 6000, 7404);
    const [Wx, , F] = werte('f48');
    expect(Wx).toBeCloseTo(wRohr(292, 278), 6);
    expect(F / ((buchW * 100) / 6000)).toBeCloseTo((10 * Math.PI) / 32, 6);
  });
  it('81/3 h = 15,3 cm, 81/4 a = 12,16 cm, W = 300 cm³ (f49)', () => {
    const [W, h, a] = werte('f49');
    nah(W, 300); nah(h, 153); nah(a, 121.6);
  });
  it('79/2 Verlauf 900 N·m bei 1 m, 600 N·m bei 2 m → F_A = 900 N, F_B = 300 N, F = 1200 N (Rechenweg von f50)', () => {
    const r = ausVerlauf({ l: 4, x1: 1, x2: 2, M1: 900, M2: 600 });
    expect([r.FA, r.FB, r.F1, r.F2]).toEqual([900, 300, 1200, 0]);
  });
  it('f50: alle Kräfte sind positiv', () => {
    const t = fest.aufgaben.find((a) => a.id === 'f50')!;
    for (let i = 0; i < 100; i++) for (const F of Object.values(ausVerlauf(t.gen()))) expect(F).toBeGreaterThan(0);
  });
});

describe('Arbeitsbuch Physik: Zugversuch und Hooke', () => {
  it('78/4 Zeile 12,8 kN / 0,08 mm → 163 N/mm², 0,08 %, E = 203,8 kN/mm² (wp59)', () => {
    const [R, e, E] = werte('wp59', pruef);
    nah(R, 163); nah(e, 0.08); nah(E, 203800);
  });
  it('78/6 Gummiseil → 60 %, 1,8 N/mm², 8 mm (wp60)', () => {
    const [e, R, d] = werte('wp60', pruef);
    nah(e, 60); nah(R, 1.8); nah(d, 8);
  });
});
