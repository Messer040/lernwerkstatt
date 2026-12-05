// Festigkeitslehre: Code gegen Buchwerte prüfen.
// Quellen: Tabellenbuch Metall (48. Aufl.) S. 42–45, Rechenbuch Metall (33. Aufl.) S. 121–128.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import { GRENZ_STAHL, NU_NACHWEIS, NU_VORDIM, dAus, kreis, wRechteck, wpKreis } from '../src/faecher/werkstoff/festigkeit/aufgaben';
import type { NumAsk } from '../src/core/types';

const kap = findeKapitel('werkstoff', 'festigkeit')!;
const ban = findeKapitel('werkstoff', 'beanspruchung')!;
/** Zahlenantworten einer Aufgabe beim ersten Aufruf (Buchwerte). */
const werte = (id: string, k = kap) => {
  const t = k.aufgaben.find((a) => a.id === id)!;
  return (t.asks(t.gen()) as NumAsk[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
};
/** relative Abweichung höchstens 1 % (das Buch rundet Zwischenwerte) */
const nah = (x: number, buch: number) => expect(Math.abs(x - buch) / buch).toBeLessThan(0.01);

describe('Festigkeit: Tabellenbuch', () => {
  it('S. 43 Zug: Stahldraht d = 3 mm, F = 900 N → S = 7,07 mm², σ_z = 127 N/mm²', () => {
    expect(kreis(3)).toBeCloseTo(7.07, 2);
    expect(900 / kreis(3)).toBeCloseTo(127.3, 1);
  });
  it('S. 43 Vordimensionierung S235JR, F = 15 kN → σ_z zul = 138, S_erf = 108,7 mm², d = 12 mm (f23)', () => {
    const [sz, S, d] = werte('f23');
    nah(sz, 138);
    nah(S, 108.7);
    expect(Math.ceil(d)).toBe(12);
  });
  it('S. 43 Gestell EN-GJS-400, F = 1200 kN → σ_d zul = 248 N/mm², S_erf = 4838,7 mm² (f24)', () => {
    const [dB, dz, S] = werte('f24');
    expect(dB).toBe(520);
    nah(dz, 248);
    nah(S, 4838.7);
  });
  it('S. 43 Zuglaschen 8 mm, Bolzen 10 mm, F = 2000 N → p = 25 N/mm² (f25)', () => {
    const [A, p] = werte('f25');
    expect(A).toBe(80);
    expect(p).toBe(25);
  });
  it('S. 44 Zylinderstift Ø6, F = 2200 N → τ_a = 77,7 N/mm² (f18)', () => {
    const [S, ta] = werte('f18');
    expect(S).toBeCloseTo(28.3, 1);
    nah(ta, 77.7);
  });
  it('S. 44 Welle d = 32 mm, M_t = 420 Nm → W_p = 6434 mm³, τ_t = 65,3 N/mm² (f34)', () => {
    const [Wp, tt] = werte('f34');
    expect(Math.round(Wp)).toBe(6434);
    expect(tt).toBeCloseTo(65.3, 1);
  });
  it('S. 44 Achse S275J0, R_e = 245 N/mm² → σ_b zul = 1,2 · 245 : 1,5 = 196 N/mm² (f31)', () => {
    const [bF, bz] = werte('f31');
    expect(bF).toBeCloseTo(294, 6);
    expect(bz).toBeCloseTo(196, 6);
  });
  it('S. 45 Punktlast F = 1,6 kN, l1 = 0,18 m, l2 = 0,3 m → F_A = 1 kN, M_b = 180 Nm (f32)', () => {
    const [FA, Mb] = werte('f32');
    expect(FA).toBeCloseTo(1000, 6);
    expect(Mb).toBeCloseTo(180, 6);
  });
  it('S. 42 Zugstab S275JR: Vordimensionierung 275 : 1,7 ≈ 161, Nachweis 265 : 1,5 ≈ 176 N/mm² (b22)', () => {
    const [a, b] = werte('b22', ban);
    nah(a, 161);
    nah(b, 176);
    expect(NU_VORDIM).toBe(1.7);
    expect(NU_NACHWEIS).toBe(1.5);
  });
  it('S. 42 Grenzspannungen Stahl: σ_bF = 1,2 · R_e, τ_tF = 0,7 · R_e, τ_aF = 0,6 · R_e', () => {
    expect(GRENZ_STAHL).toEqual({ druck: 1, biegung: 1.2, torsion: 0.7, scher: 0.6 });
  });
});

describe('Festigkeit: Rechenbuch', () => {
  it('S. 121 Beispiel E295, d = 20, F = 40 kN → S = 314,2 mm², σ_z = 127,3 N/mm², ν = 2,3 (f1)', () => {
    const [S, sz, nu] = werte('f1');
    expect(S).toBeCloseTo(314.2, 1);
    expect(sz).toBeCloseTo(127.3, 1);
    expect(nu).toBeCloseTo(2.3, 1);
  });
  it('S. 122 Beispiel Säule 138 cm², 3,5 MN → σ_d = 254 N/mm² (f7)', () => {
    expect(Math.round(werte('f7')[2])).toBe(254);
  });
  it('S. 124 Beispiel Bolzen S275JR zweischnittig, S = 201 mm², ν = 1,4 → τ_a zul = 117,86, F = 47 380 N (f27)', () => {
    const [tF, tz, F] = werte('f27');
    expect(tF).toBeCloseTo(165, 6);
    expect(tz).toBeCloseTo(117.86, 2);
    nah(F, 47380);
  });
  it('S. 127 Beispiel Flachstahl 20 × 5, F = 25 N, l = 200 mm → σ_b = 60 (flach), 15 N/mm² (hochkant) (f28, f29)', () => {
    const [Mb, W, sb] = werte('f28');
    expect(Mb).toBe(5000);
    expect(W).toBeCloseTo(83.33, 2);
    expect(sb).toBeCloseTo(60, 6);
    const [Wh, sbh, k] = werte('f29');
    expect(Wh).toBeCloseTo(333.3, 1);
    expect(sbh).toBeCloseTo(15, 6);
    expect(k).toBe(4);
    expect(wRechteck(20, 5) * 4).toBeCloseTo(wRechteck(5, 20), 6);
  });
  it('S. 128 Beispiel Welle d = 40 mm, M_t = 500 Nm → W_p = 12 566 mm³, τ_t = 39,8 N/mm²', () => {
    expect(Math.round(wpKreis(40))).toBe(12566);
    expect(500000 / wpKreis(40)).toBeCloseTo(39.8, 1);
  });
  it('S. 121 Nr. 6 Rundstahlkette 10 kN, 64 N/mm² → d ≈ 9,97 mm (f5)', () => {
    const [d] = werte('f5');
    expect(d).toBeCloseTo(dAus(10000 / 2 / 64), 9);
    expect(d).toBeCloseTo(9.97, 2);
  });
});
