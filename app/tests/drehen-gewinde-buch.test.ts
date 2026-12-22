// Gewindedrehen und weitere Drehverfahren: Code gegen Buchwerte prüfen (22.12.2026).
// Quellen: Tabellenbuch Metall S. 214, 321, 327, 328; Fachkunde Metall S. 171, 173, 293, 429.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { NumAsk } from '../src/core/types';
import { drehzahl, hauptzeit } from '../src/faecher/fertigung/drehen/rechnen';
import { VC_HART, VC_HM, d3, einlaufweg, einstiche, h3, zustellungen } from '../src/faecher/fertigung/drehen/gewindedrehen';

const kap = findeKapitel('fertigung', 'drehen')!;
const werte = (id: string) => { const t = kap.aufgaben.find((a) => a.id === id)!; return (t.asks(t.gen()) as NumAsk[]).map((a) => a.v); };

describe('Gewindedrehen: Tabellenbuch', () => {
  it('S. 321 Nr. 60: M24 × 2, v_c 150 → n 1989, f 2, i = 10 + 2 = 12', () => {
    const [f, n, vf, i] = werte('dr38');
    expect(f).toBe(2); expect(Math.floor(n)).toBe(1989); expect(vf).toBeCloseTo(2 * 1989.4, 0); expect(i).toBe(12);
    expect(VC_HM[1].gew).toBe(150);
  });
  it('S. 321 Nr. 70: Abstechen d 42, v_c 155 → n 1174', () => {
    const [n, L, th] = werte('dr45');
    expect(Math.floor(n)).toBe(1174); expect(L).toBe(22); expect(th).toBeCloseTo(hauptzeit(22, 1, 1174.7, 0.05), 3);
    expect(VC_HM[1].stech).toBe(155);
  });
  it('S. 327: Anzahl der Schnitte nach Steigung (Fachkunde S. 171 gleich)', () => {
    const T: [number, number][] = [[0.25, 5], [0.5, 5], [0.75, 5], [1, 6], [1.25, 7], [1.5, 7], [1.75, 9], [2, 10], [2.5, 11], [3, 13], [3.5, 13], [4, 15], [4.5, 15], [5, 15], [5.5, 16], [6, 16]];
    for (const [P, i] of T) expect(zustellungen(P), `P ${P}`).toBe(i);
  });
  it('S. 214: Gewindetiefe h_3 und Kerndurchmesser d_3', () => {
    const T: [number, number, number, number][] = [[8, 1.25, 0.77, 6.47], [10, 1.5, 0.92, 8.16], [12, 1.75, 1.07, 9.85], [16, 2, 1.23, 13.55], [20, 2.5, 1.53, 16.93], [24, 3, 1.84, 20.32], [30, 3.5, 2.15, 25.71], [36, 4, 2.45, 31.09]];
    for (const [d, P, h, k] of T) { expect(Math.abs(h3(P) - h), `h3 M${d}`).toBeLessThan(0.0051); expect(Math.abs(d3(d, P) - k), `d3 M${d}`).toBeLessThan(0.0051); }
    for (const [d, P, k] of [[16, 1.5, 14.16], [20, 1.5, 18.16], [24, 1.5, 22.16], [24, 2, 21.55], [30, 1.5, 28.16], [30, 2, 27.55], [36, 2, 33.55]]) expect(Math.abs(d3(d, P) - k)).toBeLessThan(0.0051);
  });
  it('S. 328 und Fachkunde S. 173: Startwerte beim Hartdrehen', () => {
    expect(VC_HART).toEqual([[50, 175, 145, 205], [55, 140, 110, 175], [60, 120, 95, 145], [65, 100, 80, 120]]);
  });
  it('Nut 7 breit, Platte 3 breit → 3 Einstiche; genau passend → 2', () => { expect(einstiche(7, 3)).toBe(3); expect(einstiche(6, 3)).toBe(2); });
});

describe('Gewindedrehen: Fachkunde', () => {
  it('S. 293 Beispiel: M24 × 1,5, v_c 150, K 600 → n 1990, Z_E 5 mm', () => {
    expect(drehzahl(150, 24)).toBeCloseTo(1989.4, 1); expect(einlaufweg(1.5, 1990, 600)).toBeCloseTo(4.975, 3);
    const [n, Z, nm] = werte('dr42');
    expect(Math.round(n / 10) * 10).toBe(1990); expect(Math.round(Z)).toBe(5); expect(nm).toBe(1200);
  });
  it('S. 293: Gewindetiefe 0,92 bei P 1,5', () => expect(h3(1.5)).toBeCloseTo(0.92, 2));
  it('S. 429: Tr 32 × 18 P6 ist dreigängig, Vorschub = Steigung', () => {
    const t = kap.aufgaben.find((a) => a.id === 'dr43')!, p = { ...t.gen(), art: 'gang' };
    expect((t.asks(p)[1] as NumAsk).v).toBe(18);
  });
});
