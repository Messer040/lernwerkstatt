// Buchbeispiele «Normbezeichnungen» (TB S. 218–249, NA S. 244–276).
import { describe, expect, it } from 'vitest';
import { BLIND, DURCH, GEWINDE, KLASSEN, MUTTER_ZU, ROSTFREI, SCHEIBE_N, SENK_15065, SENK_ZYL, ZYL, naechsteL, nietH, nietL, re, rm, zugabe } from '../src/faecher/zeichnung/normbezeichnungen/tabellen';

describe('Normbezeichnungen: Buchwerte', () => {
  it('TB S. 220: 9.8 → R_m 900, R_e 720; Tabelle Werkstoffkennwerte', () => {
    expect(rm('9.8')).toBe(900); expect(re('9.8')).toBe(720);
    const tb: Record<string, [number, number]> = { '5.8': [500, 400], '6.8': [600, 480], '8.8': [800, 640], '10.9': [1000, 900], '12.9': [1200, 1080] };
    for (const [k, [a, b]] of Object.entries(tb)) { expect(rm(k)).toBe(a); expect(re(k)).toBe(b); }
    expect(KLASSEN).toContain('8.8');
  });
  it('TB S. 220: A2-70 → R_m = 70 · 10 = 700, R_e 450', () => {
    expect(ROSTFREI['A2-70'].rm).toBe(70 * 10); expect(ROSTFREI['A2-70'].re).toBe(450);
  });
  it('NA Tab. 263/2: Mutter 8 zu 8.8, 10 zu 10.9', () => { expect(MUTTER_ZU['8.8']).toBe(8); expect(MUTTER_ZU['10.9']).toBe(10); });
  it('TB S. 237: Senktiefe-Spalte ISO 4762 = k_max + Z', () => {
    for (const d of GEWINDE) expect(+(ZYL[d].k + zugabe(d)).toFixed(2), `M${d}`).toBe(SENK_ZYL[d].t);
  });
  it('TB S. 220 / NA Tab. 258/1: Durchgangsloch M8 fein 8,4, mittel 9, grob 10', () => {
    expect(DURCH[8]).toEqual({ fein: 8.4, mittel: 9, grob: 10 });
  });
  it('NA Fig. 259/5: Senkung M4 ⌀9,4 und ⌀4,5 H13', () => { expect(SENK_15065[4]).toEqual({ d1: 4.5, d2: 9.4 }); });
  it('NA Tab. 257/1: Scheibe ISO 7089 Grösse 12: 13 / 24 / 2,5', () => { expect(SCHEIBE_N[12]).toEqual({ d1: 13, d2: 24, h: 2.5 }); });
  it('TB S. 249: Kegelstift ISO 2339 – A – 10 x 40: D = 10 + 40 : 50 = 10,8', () => { expect(10 + 40 / 50).toBeCloseTo(10.8, 9); });
  it('TB S. 248: DIN EN 22338 = ISO 2338', () => { expect(22338 - 20000).toBe(2338); });
  it('NA S. 274: Blindniet 3,2, Klemmlänge 7 → L = 12,5; h = L − x − 1', () => {
    expect(nietL(BLIND[0], 7)).toBe(12.5);
    expect(nietH(12.5, 7)).toBe(4.5);
  });
  it('TB S. 221: Nennlängen aufrunden', () => { expect(naechsteL(41.2)).toBe(45); expect(naechsteL(40)).toBe(40); expect(naechsteL(72)).toBe(80); });
  it('Blindniet: jeder Klemmbereich liefert eine Länge', () => {
    for (const n of BLIND) for (const r of n.L) expect(nietL(n, (r.x[0] + r.x[1]) / 2)).toBeDefined();
  });
});
