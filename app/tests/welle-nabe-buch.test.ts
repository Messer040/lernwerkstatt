// Welle-Nabe-Verbindungen und Stifte: Code gegen Buchwerte prüfen.
// Quellen: Rechenbuch Metall S. 181 (Beispiel), S. 182 Nr. 1–4, S. 289 Nr. 2–3; Tabellenbuch S. 233 und 253;
// Fachkunde Metall S. 438 (Beispiel 6 H7/m6, Wiederholung Nr. 4) und S. 439 (Beispiel Querstift).
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import {
  bolzen, dErf, feder, fu, scherflaeche, SPANN_S, htrNabe, kegelstiftGross, kreis, ltr, nennlaenge, pvorh, pzul, stiftKraft, stiftPassung, stiftWahl,
} from '../src/faecher/maschinen/welle-nabe/rechnen';
import type { NumAsk } from '../src/core/types';

const kap = findeKapitel('maschinen', 'welle-nabe')!;
/** Zahlenantworten einer Aufgabe beim ersten Aufruf (Buchwerte). */
const werte = (id: string) => {
  const t = kap.aufgaben.find((a) => a.id === id)!;
  return (t.asks(t.gen()) as NumAsk[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
};

describe('Passfeder: Tabellenbuch S. 253', () => {
  it('d_1 = 40 → 12 × 8, t_1 = 5, t_2 = 3,3 (Buchbeispiel)', () => {
    expect(feder(40)).toMatchObject({ b: 12, h: 8, t1: 5, t2: 3.3 });
  });
  it('«über … bis»: 30 → 8 × 7, 30,5 → 10 × 8; 45 → 14 × 9, t_1 5,5', () => {
    expect(feder(30)).toMatchObject({ b: 8, h: 7, t1: 4, t2: 3.3 });
    expect(feder(30.5)).toMatchObject({ b: 10, h: 8 });
    expect(feder(45)).toMatchObject({ b: 14, h: 9, t1: 5.5, t2: 3.8 });
  });
  it('wn8 beim ersten Aufruf: 12, 8, 5, 3,3', () => {
    expect(werte('wn8')).toEqual([12, 8, 5, 3.3]);
  });
});

describe('Passfeder: Rechenbuch S. 181 und Tabellenbuch S. 233', () => {
  it('Beispiel: 12 × 8 × 30, d_1 40, M_t 50 N·m → F_u 2500 N, p_vorh 46,3, p_zul 326,7 und 196,7 N/mm²', () => {
    const F = fu(50, 40);
    expect(F).toBeCloseTo(2500, 6);
    expect(ltr('A', 30, 12)).toBe(18);
    expect(htrNabe(8, 5)).toBe(3);
    expect(pvorh(F, 3, 18)).toBeCloseTo(46.3, 1);
    expect(pzul(490, 1.5)).toBeCloseTo(326.7, 1);
    expect(pzul(295, 1.5)).toBeCloseTo(196.7, 1);
    expect(pzul(430, 1.5)).toBeCloseTo(286.7, 1); // Tabellenbuch: Feder C45E
    const [Fu, pv, pn, pf] = werte('wn14');
    expect(Fu).toBeCloseTo(2500, 6);
    expect(pv).toBeCloseTo(46.3, 1);
    expect(pn).toBeCloseTo(326.7, 1);
    expect(pf).toBeCloseTo(196.7, 1);
  });
  it('S. 182 Nr. 1: Tabelle a)–e)', () => {
    // a) A, d1 15, l 20: b 5, h 5, h_tr 2, l_tr 15, t1 3, t2 2,3
    expect(feder(15)).toMatchObject({ b: 5, h: 5, t1: 3, t2: 2.3 });
    expect(htrNabe(5, 3)).toBe(2);
    expect(ltr('A', 20, 5)).toBe(15);
    // b) B, b 6 × h 6: d1 über 17 bis 22, h_tr 2,5, l_tr 20
    expect(feder(20)).toMatchObject({ b: 6, h: 6, t1: 3.5, t2: 2.8 });
    expect(ltr('B', 20, 6)).toBe(20);
    // c) A, d1 30, t1 4, t2 3,3: 8 × 7, h_tr 3, l_tr 22
    expect(ltr('A', 30, 8)).toBe(22);
    // e) A, d1 45, 14 × 9, l 40: l_tr 26, h_tr 3,5
    expect(ltr('A', 40, 14)).toBe(26);
    expect(htrNabe(9, 5.5)).toBe(3.5);
    const [lt, ht] = werte('wn9');
    expect(lt).toBe(15);
    expect(ht).toBe(2);
  });
  it('S. 182 Nr. 2: 14 × 9 × 40, M_t 180 → F_u 8000 N, p 87,9 N/mm², v 3,36', () => {
    const [F, pv, v] = werte('wn15');
    expect(F).toBeCloseTo(8000, 6);
    expect(pv).toBeCloseTo(87.9, 1);
    expect(v).toBeCloseTo(3.36, 2);
  });
  it('S. 182 Nr. 3: d_1 30, 12 × 8 × 30, M_t 60 → F_u 4000 N, p 74,1 N/mm², hält', () => {
    const [F, pv, pz] = werte('wn16');
    expect(F).toBeCloseTo(4000, 6);
    expect(pv).toBeCloseTo(74.07, 2);
    expect(pz).toBeCloseTo(196.7, 1);
  });
  it('S. 182 Nr. 4: F_R 775 N, M_R 32,94 N·m, F_u 2635 N, A 13,4 mm², Passfeder 8 × 7 × 18', () => {
    const [FR, MR, F, A, lv] = werte('wn18');
    expect(FR).toBeCloseTo(775, 6);
    expect(MR).toBeCloseTo(32.9375, 4);
    expect(F).toBeCloseTo(2635, 0);
    expect(A).toBeCloseTo(13.4, 1);
    expect(lv).toBe(18);
  });
  it('S. 289 Nr. 2: d_1 50, Teilkreis 80, l 60, M 600 → 14 × 9 (über 44 bis 50), t_1 5,5, t_2 3,8, F_u 15 000, F_p 24 000, p 149,1', () => {
    const v = werte('wn19');
    expect(v.slice(0, 4)).toEqual([14, 9, 5.5, 3.8]);
    expect(v[4]).toBeCloseTo(15000, 6);
    expect(v[5]).toBeCloseTo(24000, 6);
    expect(v[6]).toBeCloseTo(149.07, 2);
  });
  it('Nennlänge aufrunden, nicht unter l_min', () => {
    expect(nennlaenge(12.47, feder(25))).toBe(18);
    expect(nennlaenge(57, feder(40))).toBe(63);
  });
});

describe('Stifte: Fachkunde S. 438–439, Rechenbuch S. 289', () => {
  it('6 H7/m6: P_SH 0,008 mm, P_ÜH −0,012 mm', () => {
    const r = stiftPassung(6, 'm6');
    expect(r.GoB).toBe(6.012);
    expect(r.GuW).toBe(6.004);
    expect(r.PSH).toBeCloseTo(0.008, 9);
    expect(r.PUH).toBeCloseTo(-0.012, 9);
    const [psh, puh] = werte('wn24');
    expect(psh).toBeCloseTo(0.008, 9);
    expect(puh).toBeCloseTo(-0.012, 9);
  });
  it('Wiederholung Nr. 4: 8 H7/h8 → Höchstspiel 0,037 mm, Mindestspiel 0', () => {
    const r = stiftPassung(8, 'h8');
    expect(r.PSH).toBeCloseTo(0.037, 9);
    expect(r.PSM).toBe(0);
  });
  it('Beispiel Querstift: M 65 N·m, d_W 40, schwellend, n 2 → F 3250 N, S 27,1 mm², d 5,9 → 6 mm', () => {
    const F = stiftKraft(65, 40);
    expect(F).toBeCloseTo(3250, 6);
    expect(F / (60 * 2)).toBeCloseTo(27.1, 1);
    expect(dErf(F, 60, 2)).toBeCloseTo(5.87, 2);
    expect(stiftWahl(dErf(F, 60, 2))).toBe(6);
    const [f, S, d, dw] = werte('wn25');
    expect(f).toBeCloseTo(3250, 6);
    expect(S).toBeCloseTo(27.08, 2);
    expect(d).toBeCloseTo(5.87, 2);
    expect(dw).toBe(6);
  });
  it('RB S. 289 Nr. 3: Handrad 120 N an 60 mm, Welle ⌀12, Stift ⌀4 → 600 N je Querschnitt, τ_a 47,7 N/mm² < 200', () => {
    expect(kreis(4)).toBeCloseTo(12.566, 3);
    const [M, Fs, t] = werte('wn26');
    expect(M).toBe(7200);
    expect(Fs).toBeCloseTo(600, 6);
    expect(t).toBeCloseTo(47.75, 2);
  });
  it('Kegelstift 1 : 50: d 5, l 40 → 5,8 mm', () => {
    expect(kegelstiftGross(5, 40)).toBeCloseTo(5.8, 9);
  });
});

describe('Zufallswerte unabhängig nachgerechnet (ohne rechnen.ts)', () => {
  const T = (id: string) => kap.aufgaben.find((a) => a.id === id)!;
  const num = (t: ReturnType<typeof T>, p: unknown) => (t.asks(p) as NumAsk[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
  // Tabellenbuch S. 253, unabhängig abgeschrieben: [bis, b, h, t1]
  const TAB: [number, number, number, number][] = [[8, 2, 2, 1.2], [10, 3, 3, 1.8], [12, 4, 4, 2.5], [17, 5, 5, 3], [22, 6, 6, 3.5], [30, 8, 7, 4], [38, 10, 8, 5], [44, 12, 8, 5], [50, 14, 9, 5.5], [58, 16, 10, 6], [65, 18, 11, 7], [75, 20, 12, 7.5], [85, 22, 14, 9], [95, 25, 14, 9], [110, 28, 16, 10], [130, 32, 18, 11]];
  const zeile = (d: number) => TAB.find((z) => d <= z[0])!;
  it('wn14: F_u und p_vorh', () => {
    const t = T('wn14');
    for (let i = 0; i < 300; i++) {
      const p = t.gen() as { d1: number; form: string; l: number; Mt: number };
      const [, b, h, t1] = zeile(p.d1);
      const F = (p.Mt * 2) / (p.d1 / 1000);
      const lt = p.form === 'B' ? p.l : p.l - b;
      const [Fu, pv] = num(t, p);
      expect(Fu).toBeCloseTo(F, 6);
      expect(pv).toBeCloseTo(F / ((h - t1) * lt), 6);
    }
  });
  it('wn25 und wn27: Querstift', () => {
    const t = T('wn25'), u = T('wn27');
    const tz: Record<string, number> = { I: 80, II: 60, III: 40 };
    for (let i = 0; i < 300; i++) {
      const p = t.gen() as { M: number; dW: number; fall: string };
      const F = (2 * p.M * 1000) / p.dW, d = Math.sqrt((4 * F) / (2 * tz[p.fall] * Math.PI));
      const v = num(t, p);
      expect(v[0]).toBeCloseTo(F, 6);
      expect(v[2]).toBeCloseTo(d, 6);
      expect(v[3]).toBeGreaterThanOrEqual(d);
      const q = u.gen() as { d: number; dW: number; fall: string };
      const Fmax = tz[q.fall] * 2 * Math.PI * q.d * q.d / 4;
      const w = num(u, q);
      expect(w[1]).toBeCloseTo(Fmax, 6);
      expect(w[2]).toBeCloseTo((Fmax * q.dW) / 2 / 1000, 6);
    }
  });
  it('wn17: gewählte Länge ≥ l_tr + b und Nennlänge', () => {
    const t = T('wn17');
    for (let i = 0; i < 200; i++) {
      const p = t.gen() as { d1: number; fed: string; v: number; Mt: number };
      const [, b, h, t1] = zeile(p.d1);
      const Re = p.fed === 'E295' ? 295 : 430;
      const lt = ((p.Mt * 2000) / p.d1) / ((h - t1) * (Re / p.v));
      const [l1, lw] = num(t, p);
      expect(l1).toBeCloseTo(lt, 6);
      expect(lw).toBeGreaterThanOrEqual(lt + b - 1e-9);
    }
  });
});

describe('Machine World Kap. 2.3–2.4 (P58)', () => {
  it('Aufgabe 2.4.6: d = 30 mm → Passfeder h = 7, b = 8', () => {
    expect(feder(30)).toMatchObject({ b: 8, h: 7 });
  });
  it('Aufgabe 2.3.7: Kegelstift Nenn-⌀ 10, L 40 → D = 10,8 mm', () => {
    expect(kegelstiftGross(10, 40)).toBeCloseTo(10.8, 10);
    expect(werte('wn28')).toEqual([10.8]);
  });
  it('Aufgabe 2.3.9: Zylinderstift ISO 2338-6×80 als Querstift (zweischnittig) → S = 56,55 mm²', () => {
    expect(scherflaeche(6, 2)).toBeCloseTo(56.549, 3);
    expect(werte('wn35')[0]).toBeCloseTo(56.549, 3);
  });
  it('Aufgabe 2.3.6: Bolzen ISO 2341-B-16×70 → Splintloch 4 mm (Splint ISO 1234-4×…), Tabellenbuch S. 250', () => {
    expect(bolzen(16)).toMatchObject({ d1: 4, dk: 25, k: 4.5, le: 6 });
    expect(werte('wn39')).toEqual([4, 25, 4.5, 6]);
  });
  it('Spannstift: Faustregel 0,1 · d / 0,2 · d liegt nahe am Tabellenbuch (S. 249)', () => {
    for (const [d, z] of Object.entries(SPANN_S)) {
      expect(Math.abs(z.schwer - 0.2 * Number(d))).toBeLessThanOrEqual(0.5);
      expect(Math.abs(z.leicht - 0.1 * Number(d))).toBeLessThanOrEqual(0.25);
    }
  });
});
