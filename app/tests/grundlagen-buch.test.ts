// Zeichnungsgrundlagen: Buchdaten in sich stimmig und Buchbeispiele nachgerechnet (Normen-Auszug, Tabellenbuch).
import { describe, expect, it } from 'vitest';
import {
  BEHAELTER, FORMATE, FORMAT_IDS, LINIENGRUPPEN, MASSSTAEBE, R40, RADIEN, RADIEN_BEVORZUGT, REIHE, SCHRIFT_B, STUFENSPRUNG, roemisch,
} from '../src/faecher/zeichnung/grundlagen/daten';
import { formatTeilung, strichmuster } from '../src/faecher/zeichnung/grundlagen/bilder';

describe('Formate (NA Tab. 44/1, TB S. 66)', () => {
  it('A0 hat 1 m² (NA 2.3.4)', () => {
    expect((FORMATE.A0.k * FORMATE.A0.l) / 1e6).toBeCloseTo(1, 3);
  });
  it('nächstes Format: lange Seite halbiert (gerundet), kurze wird lange', () => {
    for (let i = 1; i < FORMAT_IDS.length; i++) {
      const g = FORMATE[FORMAT_IDS[i - 1]], f = FORMATE[FORMAT_IDS[i]];
      expect(f.l).toBe(g.k);
      expect(Math.abs(f.k - g.l / 2)).toBeLessThanOrEqual(1);
    }
  });
  it('Seitenverhältnis ≈ 1 : √2', () => {
    for (const id of FORMAT_IDS) expect(FORMATE[id].l / FORMATE[id].k).toBeCloseTo(Math.SQRT2, 2);
  });
  it('Rand: 30 mm und 20 mm (A4 hoch: kurze Seite 30)', () => {
    for (const id of ['A0', 'A1', 'A2', 'A3'] as const) {
      expect(FORMATE[id].l - FORMATE[id].zl!).toBe(30);
      expect(FORMATE[id].k - FORMATE[id].zk!).toBe(20);
    }
    expect(FORMATE.A4.k - FORMATE.A4.zk!).toBe(30);
    expect(FORMATE.A4.l - FORMATE.A4.zl!).toBe(20);
  });
  it('Teilung im Bild ergibt die Formate', () => {
    for (const t of formatTeilung()) {
      const F = FORMATE[t.f], a = Math.min(t.w, t.h), b = Math.max(t.w, t.h);
      expect(Math.abs(a - F.k)).toBeLessThan(2);
      expect(Math.abs(b - F.l)).toBeLessThan(2);
    }
  });
});

describe('Massstäbe (NA Tab. 44/2)', () => {
  it('15 Massstäbe, vom grössten zum kleinsten', () => {
    expect(MASSSTAEBE).toHaveLength(15);
    for (let i = 1; i < MASSSTAEBE.length; i++) expect(MASSSTAEBE[i].z / MASSSTAEBE[i].n).toBeLessThan(MASSSTAEBE[i - 1].z / MASSSTAEBE[i - 1].n);
  });
});

describe('Linien (TB S. 68–69, NA Tab. 40/1)', () => {
  it('Liniengruppen: breit : schmal ≈ 2 : 1, Gruppen ≈ 1 : √2', () => {
    for (const g of LINIENGRUPPEN) expect(g.breit / g.schmal).toBeGreaterThan(1.9), expect(g.breit / g.schmal).toBeLessThan(2.1);
    for (let i = 1; i < LINIENGRUPPEN.length; i++) expect(LINIENGRUPPEN[i].breit / LINIENGRUPPEN[i - 1].breit).toBeCloseTo(Math.SQRT2, 1);
  });
  it('Strichmuster: Strich 12 d, Lücke 3 d, langer Strich 24 d', () => {
    expect(strichmuster('strich', 1)).toBe('12 3');
    expect(strichmuster('strichpunkt', 1)).toBe('24 3 0.5 3');
    expect(strichmuster('zweipunkt', 2)).toBe('48 6 1 6 1 6');
  });
});

describe('Normschrift (NA Tab. 42/1, TB S. 64)', () => {
  it('Form B: d = h/10, a = 2 d, b ≈ h · √2, c ≈ h : √2', () => {
    for (const s of SCHRIFT_B) {
      expect(s.d).toBeCloseTo(s.h / 10, 5);
      expect(s.a).toBeCloseTo(2 * s.d, 5);
      expect(Math.abs(s.b - s.h * Math.SQRT2) / s.b).toBeLessThan(0.02);
      expect(Math.abs(s.c - s.h / Math.SQRT2) / s.c).toBeLessThan(0.03);
    }
  });
  it('Römische Zahlen wie im Buch: 1687, 1999, 2017', () => {
    expect(roemisch(1687)).toBe('MDCLXXXVII');
    expect(roemisch(1999)).toBe('MCMXCIX');
    expect(roemisch(2017)).toBe('MMXVII');
  });
});

describe('Normzahlen (TB S. 65, NA 2.7)', () => {
  it('R40 hat 41 Werte, R5 = 1 · 1,6 · 2,5 · 4 · 6,3 · 10', () => {
    expect(R40).toHaveLength(41);
    expect(REIHE[5]).toEqual([1, 1.6, 2.5, 4, 6.3, 10]);
    expect(REIHE[10]).toEqual([1, 1.25, 1.6, 2, 2.5, 3.15, 4, 5, 6.3, 8, 10]);
    expect(REIHE[20]).toHaveLength(21);
  });
  it('Stufensprung ≈ r-te Wurzel aus 10, Glieder weichen höchstens 1,5 % ab', () => {
    for (const r of [5, 10, 20, 40] as const) {
      expect(Math.abs(STUFENSPRUNG[r] - 10 ** (1 / r))).toBeLessThan(0.02);
      REIHE[r].forEach((v, i) => expect(Math.abs(v / 10 ** (i / r) - 1)).toBeLessThan(0.015));
    }
  });
  it('Behälter Tab. 85/1: Inhalt ca. 1, 2, 4, 8 L', () => {
    for (const b of BEHAELTER) expect(Math.abs((Math.PI / 4) * b.d ** 2 * b.h / 1e6 - b.V) / b.V).toBeLessThan(0.03);
  });
  it('Radien: 41 Werte, 21 bevorzugt, nicht genormte Werte fehlen', () => {
    expect(RADIEN).toHaveLength(41);
    expect(RADIEN_BEVORZUGT).toEqual([0.2, 0.4, 0.6, 1, 1.6, 2.5, 4, 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200]);
    for (const r of [3.5, 7, 14, 15, 35, 0.7, 2.2, 4.5, 9, 30]) expect(RADIEN).not.toContain(r);
  });
});
