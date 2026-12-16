// Buchbeispiele «Zahnräder und Übersetzung» (P40): Rechenbuch Metall S. 172–180, 276; Tabellenbuch S. 266–269.
import { describe, expect, it } from 'vitest';
import { aSchraeg, fraeserNr, innen, mt, schraeg, AUFGABEN_RB as ZR } from '../src/faecher/maschinen/zahnrad/rb/aufgaben';
import { AUFGABEN_TB as TB268 } from '../src/faecher/maschinen/zahnrad/tb/aufgaben';
import { GAENGE, schieberad, tischantrieb } from '../src/faecher/maschinen/uebersetzung/rb/antriebe';
import { dreiKeil } from '../src/faecher/maschinen/riemen-ketten/dreischeiben';
import { PAARE, zsVf, zsWeg, AUFGABEN_RB as UE } from '../src/faecher/maschinen/uebersetzung/rb/aufgaben';
import type { NumAsk } from '../src/core/types';

const nah = (a: number, b: number, rel = 0.002) => expect(Math.abs(a - b) / Math.abs(b)).toBeLessThan(rel);
const erst = (ts: typeof ZR, id: string) => {
  const t = ts.find((x) => x.id === id)!;
  const p = t.gen();
  return (t.asks(p) as NumAsk[]).map((a) => a.v);
};

describe('Rechenbuch Metall S. 173–175 und Tabellenbuch S. 266–267', () => {
  it('RB S. 173, 1. Beispiel: z = 15, m = 1,5, c = 0,167 · m', () => {
    const [hf, h, da, df] = erst(ZR, 'z43');
    nah(hf, 1.75, 0.001); nah(h, 3.25, 0.001); expect(da).toBe(25.5); nah(df, 19, 0.001);
  });
  it('RB S. 173, 2. Beispiel / TB S. 266: Hohlrad z = 40 → d_a = 57, d_f = 63,5', () => {
    const r = innen(1.5, 40, 0.167);
    expect(r.d).toBe(60); expect(r.da).toBe(57); nah(r.df, 63.5, 0.001);
    expect(innen(1.5, 80, 0.167).da).toBe(117);
    expect(erst(ZR, 'z42').slice(0, 2)).toEqual([60, 57]);
  });
  it('RB S. 174, Beispiel schräg: m_t 2,03, p_t 6,38, d 73,1, d_a 77,1, d_f 68,1', () => {
    const r = schraeg(2, 10, 36, 0.25);
    nah(r.mt, 2.03, 0.002); nah(r.pt, 6.38, 0.001); nah(r.d, 73.1, 0.001); nah(r.da, 77.1, 0.001); nah(r.df, 68.1, 0.001);
    const v = erst(ZR, 'z35');
    nah(v[2], 73.11, 0.001);
  });
  it('TB S. 267, Beispiel: m_t = 1,591, d = 50,9, d_a = 53,9, h = 3,25', () => {
    const r = schraeg(1.5, 19.5, 32, 0.167);
    nah(r.mt, 1.591, 0.001); nah(r.d, 50.9, 0.002); nah(r.da, 53.9, 0.002); nah(r.h, 3.25, 0.001);
  });
  it('RB S. 174: Achsabstand aussen 75 mm, innen 188,75 mm', () => {
    expect(aSchraeg(2.5, 0, 24, 36)).toBeCloseTo(75, 9);
    expect((2.5 * 175 - 60) / 2).toBe(188.75);
  });
  it('RB S. 175 Nr. 5: d_a1 83,03, d_a2 365,5, p_t 13,87, h 8,8', () => {
    const [da1, da2, pt, h] = erst(ZR, 'z38');
    nah(da1, 83.03); nah(da2, 365.5); nah(pt, 13.87); nah(h, 8.8);
  });
  it('RB S. 175 Nr. 6: a_1 = 138,6, a_2 = 237,4 (mit m_n falsch: 136,5 und 233,75)', () => {
    const [a1, a2] = erst(ZR, 'z37');
    nah(a1, 138.6); nah(a2, 237.36);
    expect((1.75 * 156) / 2).toBe(136.5);
    nah(mt(2.75, 10), 2.792);
  });
  it('TB S. 267: Modul-Scheibenfräser', () => {
    expect([12, 13, 14, 16, 17, 20, 21, 25, 26, 34, 35, 54, 55, 134, 135].map(fraeserNr)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8]);
  });
});

describe('Rechenbuch Metall S. 177–180, 276 und Tabellenbuch S. 269', () => {
  it('TB S. 269: i = 0,4, n_1 = 180, z_2 = 24 → n_2 = 450, z_1 = 60', () => {
    expect(erst(UE, 'u42')).toEqual([450, 60]);
  });
  it('RB S. 177, Zahnstange: d 192, p 12,57, s 58,6, v_f 9047,8 mm/min', () => {
    const [d, p, s, vf] = erst(UE, 'u43');
    expect(d).toBe(192); nah(p, 12.57); nah(s, 58.64); nah(vf, 9047.8, 0.0001);
    nah(zsWeg(48, 4, 35), 58.64); nah(zsVf(48, 4, 15), 9047.8, 0.0001);
  });
  it('RB S. 178 Nr. 4: d 72, n 0,716, s 97,2, α 154,7°', () => {
    const [d, n, s, a] = erst(UE, 'u44');
    expect(d).toBe(72); nah(n, 0.7162); nah(s, 97.2); nah(a, 154.7);
  });
  it('RB S. 178 Nr. 3: mit Wirkdurchmessern n_2 = 1159 /min und d_w3 = 57 mm', () => {
    const r = dreiKeil({ n1: 1800, da1: 42, da2: 63, c: 2, n3: 1200 });
    expect([r.dw1, r.dw2, r.dw3, r.da3]).toEqual([38, 59, 57, 61]); nah(r.n2, 1159.32, 0.0001);
  });
  it('RB S. 178 Nr. 6: 240 /min, 1200 mm/min, 10 s, 80 Kurbelumdrehungen', () => {
    expect(tischantrieb({ n1: 600, z1: 16, z2: 40, z3: 30, z4: 60, P: 5, s: 200 })).toEqual({ n: 240, vf: 1200, t: 10, us: 40, uk: 80 });
  });
  it('RB S. 180 Nr. 2: i 5,2, 1,5 und 2,75, n_max 769 /min, langsamer Gang 420 /min', () => {
    const r = schieberad({ n1: 6000, z: [10, 52, 24, 36, 16, 44] });
    expect([r.i1, r.schnell, r.langsam]).toEqual([5.2, 1.5, 2.75]); nah(r.nMax, 769.23, 0.0001); nah(r.nMin, 419.58, 0.0001);
  });
  it('u51: alle Gänge haben gleichen Achsabstand und einen langsamen Gang z_5/z_6', () => {
    for (const z of GAENGE) { expect(z[2] + z[3]).toBe(z[4] + z[5]); expect(z[5] / z[4]).toBeGreaterThan(z[3] / z[2]); }
  });
  it('RB S. 179, 1. Beispiel: i_1 1,5, i_2 3, i 4,5, n_e 140 (Buch: Angabe z_4 = 104, Lösung mit 105)', () => {
    expect(erst(UE, 'u45')).toEqual([1.5, 3, 4.5, 140]);
  });
  it('RB S. 180 Nr. 1: Tischdrehzahlen 300, 500, 600, 750 /min', () => {
    expect(PAARE.map(([a, b]) => 6000 / ((b / a) * 4))).toEqual([300, 500, 600, 750]);
    const v = erst(UE, 'u46');
    expect(v.slice(0, 4)).toEqual([5, 4, 20, 300]);
  });
  it('RB S. 180 Nr. 3: Stufe 1 125 … 1250, Stufe 2 625 … 6250 /min', () => {
    const v = erst(UE, 'u47');
    [125, 1250, 625, 6250].forEach((x, i) => nah(v[i], x));
  });
  it('RB S. 276 Nr. 6: n_L 75,8, z_3 = 16, i 18,8', () => {
    const [nL, z3, i] = erst(UE, 'u48');
    nah(nL, 75.79); expect(z3).toBe(16); nah(i, 18.79);
  });
  it('RB S. 180 Nr. 4: n Spindel 60 /min, v_f 240 mm/min', () => {
    const [i, n, vf] = erst(UE, 'u49');
    expect(i).toBe(12.5); expect(n).toBe(60); expect(vf).toBe(240);
  });
  it('u48: z_3 lässt sich aus den gerundeten Werten immer zurückrechnen', () => {
    const t = UE.find((x) => x.id === 'u48')!;
    t.gen();
    for (let k = 0; k < 300; k++) {
      const p = t.gen() as { n1: number; z1: number; z2: number; z3: number; z4: number; D: number; v: number };
      const nL = p.v / (Math.PI * p.D / 1000), i2 = (p.n1 / nL) / (p.z2 / p.z1);
      expect(Math.round(p.z4 / i2)).toBe(p.z3);
    }
  });
});

describe('Zufallswerte unabhängig nachgerechnet', () => {
  const lauf = (ts: typeof ZR, id: string, f: (p: any) => number[]) => {
    const t = ts.find((x) => x.id === id)!;
    for (let k = 0; k < 200; k++) {
      const p = t.gen();
      const v = (t.asks(p) as { kind?: string; v: number }[]).filter((a) => a.kind !== 'choice').map((a) => a.v);
      f(p).forEach((x, i) => nah(v[i], x, 1e-9));
    }
  };
  const c = (g: number) => Math.cos((g * Math.PI) / 180);
  it('z35, z38, z40', () => {
    lauf(ZR, 'z35', (p) => { const d = (p.mn / c(p.beta)) * p.z; return [p.mn / c(p.beta), (Math.PI * p.mn) / c(p.beta), d, d + 2 * p.mn, d - 2 * p.mn * (1 + p.cf)]; });
    lauf(ZR, 'z38', (p) => [(p.mn * p.z1) / c(p.beta) + 2 * p.mn, (p.mn * p.z2) / c(p.beta) + 2 * p.mn, (Math.PI * p.mn) / c(p.beta), p.mn * (2 + p.cf)]);
    lauf(ZR, 'z40', (p) => { const t = (2 * p.a) / (p.z1 + p.z2); return [t, (Math.acos(p.mn / t) * 180) / Math.PI]; });
  });
  it('u43, u44, u47', () => {
    lauf(UE, 'u43', (p) => [p.m * p.z, Math.PI * p.m, (Math.PI * p.m * p.z * p.al) / 360, Math.PI * p.m * p.z * p.n]);
    lauf(UE, 'u44', (p) => { const U = Math.PI * p.m * p.z; return [p.m * p.z, p.vf / U, p.vf * p.t, ((p.vf * p.t) / U) * 360]; });
    lauf(UE, 'u47', (p) => [p.n1 / p.ig / p.i1, p.n1 / p.ik / p.i1, p.n1 / p.ig / p.i2, p.n1 / p.ik / p.i2]);
  });
});

describe('Tabellenbuch S. 268: Kegelräder und Schneckentrieb', () => {
  it('Beispiel Kegelrad: d_1 60, δ_1 14,04°, d_a1 63,88, γ_1 14,95°', () => {
    const [d, de, da] = erst(TB268, 'z47');
    expect(d).toBe(60); nah(de, 14.04, 0.0005); nah(da, 63.88, 0.0001);
    const [, ga, de2] = erst(TB268, 'z48');
    // Buch: 14,95°, gerechnet aus dem gerundeten tan γ_1 = 0,267. Genau: 14,963°.
    nah(Math.tan((ga * Math.PI) / 180), 0.267, 0.002); nah(ga, 14.95, 0.001); nah(de2, 75.96, 0.0005);
  });
  it('Beispiel Schneckentrieb: d_a1 45, d_2 100, d_a2 105, d_A 107,5, r_k 17,5, a 70', () => {
    expect(erst(TB268, 'z50')).toEqual([100, 105, 107.5, 17.5, 70]);
    const [px, pz, da1, z] = erst(TB268, 'z49');
    nah(px, 7.854, 0.0001); nah(pz, 15.708, 0.0001); expect(da1).toBe(45); expect(z).toBe(2);
  });
  it('Zufallswerte: Kopfkegel geometrisch nachgerechnet, Schneckentrieb in sich stimmig', () => {
    const lauf = (id: string, f: (p: any, v: number[]) => void) => {
      const t = TB268.find((x) => x.id === id)!;
      for (let k = 0; k < 200; k++) { const p = t.gen(); f(p, (t.asks(p) as { kind?: string; v: number }[]).filter((a) => a.kind !== 'choice').map((a) => a.v)); }
    };
    // Zahnkopfpunkt: m senkrecht auf dem Teilkegel. Winkel von der Kegelspitze aus = γ_1.
    const punkt = (p: any) => {
      const r = (p.m * p.z1) / 2, x = (p.m * p.z2) / 2, L = Math.hypot(r, x);
      return { r: r + (p.m * x) / L, x: x - (p.m * r) / L };
    };
    lauf('z47', (p, v) => nah(v[2], 2 * punkt(p).r, 1e-9));
    lauf('z48', (p, v) => { const q = punkt(p); nah(v[1], (Math.atan2(q.r, q.x) * 180) / Math.PI, 1e-9); expect(v[1]).toBeGreaterThan(v[0]); nah(v[0] + v[2], 90, 1e-9); });
    lauf('z52', (p, v) => { nah(v[0], 2 * punkt(p).r, 1e-9); nah(v[0] + v[1], p.m * (p.z1 + 2), 1e-9); });
    // Kehle und Schnecke haben die gleiche Achse: a = r_k + d_a2 : 2
    lauf('z50', (_p, v) => nah(v[4], v[3] + v[1] / 2, 1e-9));
    lauf('z51', (p, v) => { nah((v[0] + v[1]) / 2, p.a, 1e-9); nah(v[2] - 2 * p.m, v[1], 1e-9); nah(p.a, v[3] + v[0] / 2 + p.m, 1e-9); });
  });
});
