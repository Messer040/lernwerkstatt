// Pressverband und Nieten: Code gegen Buch- und Klausurwerte prüfen.
// Quellen: Klausur 1 MT «Niet- und Pressverbindung» Nr. 8c und 12, Rechenbuch Metall S. 123, 131, 132, Normen-Auszug S. 108.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import { BOHRUNG, WELLE, WERKSTOFF, aenderung, fuegen, gesetzt, kuehlmittel, lochleibung, schaftlaenge, scherNiet, uebermass, type Bereich } from '../src/faecher/maschinen/pressverband/daten';
import type { NumAsk } from '../src/core/types';

const kap = findeKapitel('maschinen', 'pressverband')!;
/** Zahlenantworten einer Aufgabe beim ersten Aufruf (Buchwerte). */
const werte = (id: string) => {
  const t = kap.aufgaben.find((a) => a.id === id)!;
  return (t.asks(t.gen()) as NumAsk[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
};

describe('Pressverband: Klausur', () => {
  it('Nr. 12: Ø50 H7/s6, Stahl legiert, Spiel 20 µm → Δd 0,079 mm, Δt 98,02 K, t −78,02 °C', () => {
    const r = fuegen({ d1: 50.059, ug: 0.059, spiel: 0.02, a: WERKSTOFF.legiert.a, t1: 20, art: 'kuehlen' });
    expect(r.dd).toBeCloseTo(0.079, 6);
    expect(r.dt).toBeCloseTo(98.02, 2);
    expect(r.t2).toBeCloseTo(-78.02, 2);
    const [dd, dt, t2] = werte('pv14');
    expect(dd).toBeCloseTo(0.079, 6);
    expect(dt).toBeCloseTo(98.02, 2);
    expect(t2).toBeCloseTo(-78.02, 2);
  });
  it('Nr. 12: Abmasse H7 und s6 für Ø50 wie in der Lösung (+25/0, +59/+43 µm)', () => {
    expect(BOHRUNG['30-50'].H7).toEqual([0, 25]);
    expect(WELLE['30-50'].s6).toEqual([43, 59]);
  });
  it('Nr. 8c: Achse 40,038 in Bohrung 40 H7 → Üg 0,038 mm, Ük 0,013 mm', () => {
    const [g, k] = werte('pv7');
    expect(g).toBeCloseTo(0.038, 6);
    expect(k).toBeCloseTo(0.013, 6);
  });
});

describe('Pressverband: Rechenbuch Metall', () => {
  it('S. 131 Beispiel Dampfleitung: Δl ≈ 71 mm, Δd ≈ 0,095 mm', () => {
    const [dl, dd] = werte('pv1');
    expect(Math.round(dl)).toBe(71);
    expect(dd.toFixed(3)).toBe('0.095');
    expect(aenderung(WERKSTOFF.stahl.a, 30000, 200)).toBeCloseTo(71.4, 6);
  });
  it('S. 132 Nr. 3 Kolbenbolzen: 18,000 → 17,980 mm braucht t₂ ≈ −73,4 °C', () => {
    const [dt, t2] = werte('pv16');
    expect(dt).toBeCloseTo(93.37, 2);
    expect(t2).toBeCloseTo(-73.37, 2);
  });
  it('S. 132 Nr. 4 Wälzlager: 100,000 mm bei 95 °C → 100,120 mm', () => {
    const [dd, d2] = werte('pv17');
    expect(dd).toBeCloseTo(0.12, 9);
    expect(d2).toBeCloseTo(100.12, 9);
  });
  it('S. 132 Nr. 2 Schiene 6 m: +18 K → 1,285 mm, −35 K → 2,499 mm', () => {
    const [a, b] = werte('pv3');
    expect(a).toBeCloseTo(1.2852, 4);
    expect(b).toBeCloseTo(2.499, 4);
  });
  it('S. 123 Nr. 3 Überlappungsnietung: p = 4,545 N/mm²', () => {
    expect(lochleibung(1000, 4, 11, 5)).toBeCloseTo(4.545, 3);
    expect(werte('pv31')[1]).toBeCloseTo(4.545, 3);
  });
});

describe('Pressverband: Normen-Auszug', () => {
  it('S. 108: R7/h6 gibt dasselbe Übermass wie H7/r6', () => {
    for (const b of ['6-10', '10-18', '18-30', '30-50'] as Bereich[]) {
      expect(uebermass(BOHRUNG[b].R7, WELLE[b].h6)).toEqual(uebermass(BOHRUNG[b].H7, WELLE[b].r6));
    }
  });
  it('Passungen r6 und s6 mit H7 sind überall Übermasspassungen', () => {
    for (const b of ['6-10', '10-18', '18-30', '30-50'] as Bereich[]) {
      for (const kl of ['r6', 's6'] as const) expect(uebermass(BOHRUNG[b].H7, WELLE[b][kl]).k).toBeGreaterThan(0);
    }
  });
});

describe('Pressverband und Niete: Machine World 3.1–3.2, Normen-Auszug Blindniete (P59)', () => {
  it('MW Aufgabe 3.2.4: Welle 20,024 in Ø20 H7 → Üg 24 µm, Ük 3 µm', () => {
    const [g, k] = werte('pv41');
    expect(g).toBe(24);
    expect(k).toBe(3);
  });
  it('MW Beispiel 3.2.1: Ø30 H7/s6 legiert, Spiel 10 µm → Δd 0,058 mm, t₂ ≈ −99,9 °C (Stickstoff)', () => {
    const [dd, dt, t2] = werte('pv42');
    expect(dd).toBeCloseTo(0.058, 6);
    expect(dt).toBeCloseTo(119.89, 1);
    expect(t2).toBeCloseTo(-99.89, 1);
    expect(kuehlmittel(t2)).toBe('flüssiger Stickstoff');
  });
  it('MW Aufgabe 3.2.8: Ø50 H7/s6 Stahl, Spiel 15 µm → Δd 0,074 mm, ΔT ≈ 124,4 K', () => {
    const [dd, dt] = werte('pv43');
    expect(dd).toBeCloseTo(0.074, 6);
    expect(dt).toBeCloseTo(124.37, 1);
  });
  it('NA Tab. 276/2: ISO 15977 d₁ 4,0, x = 7 mm → L = 12 mm, h = 4 mm, d₂ min 4,1 mm', () => {
    expect(schaftlaenge('4,0', 7)).toBe(12);
    expect(gesetzt(12, 7)).toBe(4);
    const [x, L, h, d2] = werte('pv37');
    expect([x, L, h, d2]).toEqual([7, 12, 4, 4.1]);
  });
  it('TB S. 44: τ_a = F : (n · π · d² : 4)', () => {
    expect(scherNiet(12000, 4, 6)).toBeCloseTo(106.10, 2);
  });
});
