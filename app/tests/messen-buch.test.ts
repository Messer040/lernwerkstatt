// Messen und Prüfen: Code gegen die Beispiele der Fachkunde Metall (58. Aufl., S. 13–42) prüfen.
// Nur Zahlen und Seiten, kein Buchtext.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { ChoiceAsk, NumAsk } from '../src/core/types';
import {
  ALPHA_ALU, ALPHA_STAHL, endmassKombination, faehig, fuehlhebelKorrigiert, korrFaktor, laengenaenderung, noniusteil, noniuswert,
  rundheitOval, uErweitert, uGeraet, uKombiniert, uZul, urteilMitU,
} from '../src/faecher/zeichnung/messen/rechnen';

const kap = findeKapitel('zeichnung', 'messen')!;
/** Antworten einer Aufgabe beim ersten Aufruf (Buchwerte). */
const antworten = (id: string) => {
  const t = kap.aufgaben.find((a) => a.id === id)!;
  return t.asks(t.gen()) as (NumAsk | ChoiceAsk)[];
};
const zahlen = (id: string) => antworten(id).filter((a): a is NumAsk => !('kind' in a) || a.kind === 'num').map((a) => a.v);

describe('Messen: Fachkunde-Beispiele', () => {
  it('S. 25 Tab. 2: 60,003 mm = 1,003 + 9 + 50', () => {
    expect(endmassKombination(60.003)).toEqual([1.003, 9, 50]);
  });
  it('S. 29 Nr. 1: 97,634 mm = 1,004 + 1,03 + 1,6 + 4 + 90 (Aufgabe ml1 mit Buchwerten)', () => {
    expect(endmassKombination(97.634)).toEqual([1.004, 1.03, 1.6, 4, 90]);
    expect(zahlen('ml1')).toEqual([1.004, 1.03, 1.6, 4, 90]);
  });
  it('Endmasse: jede Kombination ergibt das Ziel und nimmt nur Masse aus dem 46-teiligen Satz', () => {
    const satz = new Set<number>();
    for (let i = 1; i <= 9; i++) { satz.add(1000 + i); satz.add(1000 + 10 * i); satz.add(1000 + 100 * i); satz.add(1000 * i); }
    for (let i = 1; i <= 10; i++) satz.add(10000 * i);
    expect(satz.size).toBe(46); // 46-teiliger Satz, 5 Reihen
    for (const z of [2.5, 13.07, 48.999, 97.634, 112.345, 160.001]) {
      const k = endmassKombination(z);
      expect(Math.round(k.reduce((a, b) => a + b, 0) * 1000)).toBe(Math.round(z * 1000));
      for (const b of k) expect(satz.has(Math.round(b * 1000)), `${z}: ${b}`).toBe(true);
    }
  });
  it('S. 26: Nonius 39 mm in 20 Teile → 1,95 mm und 0,05 mm; 49 mm in 50 Teile → 0,02 mm', () => {
    expect(noniusteil(39, 20)).toBeCloseTo(1.95, 9);
    expect(noniuswert(39, 20)).toBeCloseTo(0.05, 9);
    expect(noniuswert(49, 50)).toBeCloseTo(0.02, 9);
    expect(zahlen('mn2').map((v) => Math.round(v * 1000) / 1000)).toEqual([1.95, 0.05]);
  });
  it('S. 32: Fühlhebel 30°, Anzeige 0,35 mm → Faktor 0,87, korrigiert 0,30 mm', () => {
    expect(korrFaktor(30)).toBeCloseTo(0.87, 2);
    expect(fuehlhebelKorrigiert(0.35, 30)).toBeCloseTo(0.30, 2);
    const [f, k] = zahlen('mu5');
    expect(f).toBe(0.87);
    expect(k).toBeCloseTo(0.303, 3);
  });
  it('S. 22: Ø 20,40/20,45 mit mechanischer Bügelmessschraube → T 0,05, U_zul 0,005, U 0,01, nicht fähig', () => {
    const T = 20.45 - 20.4;
    expect(uZul(T)).toBeCloseTo(0.005, 9);
    expect(uGeraet(0.01, false)).toBe(0.01);
    expect(faehig(0.01, T)).toBe(false);
    const a = antworten('ma5');
    expect((a.slice(0, 3) as NumAsk[]).map((x) => x.v)).toEqual([0.05, 0.005, 0.01]);
    const c = a[3] as ChoiceAsk;
    expect(c.opts[c.a]).toMatch(/^nicht fähig: U ist zu gross/);
  });
  it('S. 21: Werkstatt U ≈ 1 Skw mechanisch, 3 Zw elektronisch; U_zul = T : 10', () => {
    expect(uGeraet(0.05, false)).toBe(0.05);
    expect(uGeraet(0.001, true)).toBeCloseTo(0.003, 9);
    expect(uZul(0.013)).toBeCloseTo(0.0013, 9);
    expect(faehig(0.001, 0.013)).toBe(true); // Feinzeiger an k6 Ø20
    expect(faehig(0.01, 0.013)).toBe(false); // Messschraube an k6 Ø20
  });
  it('S. 16: u_c = √(Σu²), U = 2 · u_c', () => {
    expect(uKombiniert([2, 3, 6])).toBe(7);
    expect(uErweitert(7)).toBe(14);
  });
  it('S. 21 Bild 2: sicher gut, unsicher, sicher Ausschuss', () => {
    expect(urteilMitU(15, 0, 30, 3)).toBe('gut');
    expect(urteilMitU(2, 0, 30, 3)).toBe('unsicher');
    expect(urteilMitU(32, 0, 30, 3)).toBe('unsicher');
    expect(urteilMitU(-4, 0, 30, 3)).toBe('aus');
  });
  it('S. 18: 100 mm Stahl, 4 K wärmer → rund 4,6 µm (Buch mit α 11,5 · 10⁻⁶), mit RB-α 4,8 µm', () => {
    expect(laengenaenderung(0.0000115, 100, 4) * 1000).toBeCloseTo(4.6, 6);
    expect(laengenaenderung(ALPHA_STAHL, 100, 4) * 1000).toBeCloseTo(4.76, 6);
  });
  it('S. 22 Nr. 9: Endmass 100 mm, α 0,000016, 5 K → 0,008 mm', () => {
    expect(laengenaenderung(0.000016, 100, 5)).toBeCloseTo(0.008, 9);
  });
  it('Alu dehnt sich etwa doppelt so stark wie Stahl (RB S. 131)', () => {
    expect(ALPHA_ALU / ALPHA_STAHL).toBeCloseTo(2, 0);
  });
  it('S. 35: ovale Rundheitsabweichung = (d_max − d_min) : 2', () => {
    expect(rundheitOval([7, 2, -3, 2])).toBe(5);
  });
});
