// Gemischte Schaltungen: Buchbeispiele nachgerechnet (Rechenbuch Metall S. 141–142 und 268,
// Fachkunde Elektrotechnik S. 52–53, Buch 3.7.1 Nr. 11) und Aufgaben mit Buchwerten.
import { describe, expect, it } from 'vitest';
import { P, R, S, Sch, ersatz, ersatzName, par, schrittFormel, vereinfache } from '../src/faecher/elektro/gemischt/netz';
import { breite, schaltung } from '../src/faecher/elektro/gemischt/bilder';
import { AUFGABEN } from '../src/faecher/elektro/gemischt/aufgaben';

const t = (id: string) => AUFGABEN.find((x) => x.id === id)!;
const zahlen = (id: string) => {
  const a = t(id);
  return (a.asks(a.gen()) as { v?: number }[]).map((x) => x.v);
};

describe('Rechenbuch Metall S. 141, Beispiel (220/40/10/30 Ω an 24 V)', () => {
  const n = S(R('R_1', 220), P(R('R_2', 40), S(R('R_3', 10), R('R_4', 30))));
  it('drei Schritte: Reihe, parallel, Reihe', () => {
    const s = vereinfache(n);
    expect(s.map((x) => x.art)).toEqual(['Reihe', 'parallel', 'Reihe']);
    expect(s.map((x) => x.neu.n)).toEqual(['R_34', 'R_234', 'R']);
    expect(s.map((x) => x.neu.v)).toEqual([40, 20, 240]);
    expect(schrittFormel(s[1])).toBe('R_234 = R_2 · R_34 : (R_2 + R_34)');
  });
  it('G = 0,00417 S, I = 100 mA, U_1 = 22 V, U_3 = 0,5 V, I_2 = 50 mA', () => {
    const R0 = ersatz(n), I = 24 / R0, u2 = 24 - I * 220;
    expect(1 / R0).toBeCloseTo(0.00417, 5);
    expect(I).toBeCloseTo(0.1, 10);
    expect(I * 220).toBeCloseTo(22, 10);
    expect((u2 * 10) / 40).toBeCloseTo(0.5, 10);
    expect(u2 / 40).toBeCloseTo(0.05, 10);
  });
  it('gm2 und gm9 starten mit den Buchwerten', () => {
    expect(zahlen('gm2')[2]).toBeCloseTo(240, 6);
    const z = zahlen('gm9');
    expect(z[0]).toBeCloseTo(100, 6);
    expect(z[1]).toBeCloseTo(22, 6);
    expect(z[2]).toBeCloseTo(2, 6);
    expect(z[3]).toBeCloseTo(0.5, 6);
    expect(z[4]).toBeCloseTo(50, 6);
  });
});

describe('Rechenbuch Metall S. 268, Tabelle 1 und Aufgabe 2', () => {
  it('R_34 = 60 Ω, R_3 = 60 Ω, R_34 = 2,1 kΩ, R_4 = 1 kΩ; R_234 = 20 Ω', () => {
    expect(20 + 40).toBe(60);
    expect(120 - 60).toBe(60);
    expect(2000 + 100).toBe(2100);
    expect(2200 - 1200).toBe(1000);
    expect(par(40, 10 + 30)).toBe(20);
    const z = zahlen('gm4');
    expect(z).toEqual([60, 1000, 30]);
  });
});

describe('Fachkunde Elektrotechnik S. 52, Bild 1 (100/220/47/560 Ω → 96 Ω)', () => {
  const n = P(S(R('R_3', 47), P(R('R_1', 100), R('R_2', 220))), R('R_4', 560));
  it('Schritte R_12 ≈ 69 Ω, R_123 ≈ 116 Ω, R ≈ 96 Ω', () => {
    const s = vereinfache(n);
    expect(s.map((x) => x.neu.n)).toEqual(['R_12', 'R_123', 'R']);
    expect(Math.round(s[0].neu.v!)).toBe(69);
    expect(Math.round(s[1].neu.v!)).toBe(116);
    expect(Math.round(s[2].neu.v!)).toBe(96);
  });
  it('gm3 startet mit den Buchwerten', () => {
    expect(Math.round(zahlen('gm3')[2]!)).toBe(96);
  });
});

describe('Rechenbuch Metall S. 142, Aufgabe 6 (70/100/25 Ω, I_3 = 2 A)', () => {
  it('gm25 mit U = 225 V gibt I_3 = 2 A, U_2 = 50 V, U_1 = 175 V', () => {
    const [u1, u2, i3] = zahlen('gm25') as number[];
    expect(i3).toBeCloseTo(2, 10);
    expect(u2).toBeCloseTo(50, 10);
    expect(u1).toBeCloseTo(175, 10);
  });
});

describe('Fachkunde Elektrotechnik S. 53 (Spannungsteiler)', () => {
  it('Beispiel: 82 Ω und 220 Ω an 40 V → U_20 = 29,1 V', () => {
    expect((40 * 220) / (82 + 220)).toBeCloseTo(29.14, 2);
    expect(zahlen('gm19')[0]).toBeCloseTo(29.14, 2);
  });
  it('Versuch: Schalter zu → U_2 kleiner, Strom grösser', () => {
    const [u20, u2, I] = zahlen('gm17') as number[];
    expect(u20).toBeCloseTo(12, 10);
    expect(u2).toBeLessThan(u20);
    expect(I).toBeGreaterThan(24 / 100);
  });
  it('q = I_q : I_L = R_L : R_2', () => {
    const U = 24, r1 = 150, r2 = 220, rl = 1000, r2l = par(r2, rl), u2 = (U * r2l) / (r1 + r2l);
    expect((u2 / r2) / (u2 / rl)).toBeCloseTo(rl / r2, 10);
  });
});

describe('Buch 3.7.1 Nr. 11 (Messschaltung, R_4 = 100 Ω, +20 %, 100 mA)', () => {
  it('Widerstände aus a) und Ströme mit je zwei Schaltern in b)', () => {
    const U = 0.1 * 100, Rt = [100, 100 * 1.2, 100 * 1.44, 100 * 1.728];
    const [r3, r2, r1] = [Rt[1] - Rt[0], Rt[2] - Rt[1], Rt[3] - Rt[2]];
    expect(r3).toBeCloseTo(20, 10);
    expect(r2).toBeCloseTo(24, 10);
    expect(r1).toBeCloseTo(28.8, 10);
    const z = zahlen('gm16') as number[];
    expect(z[0]).toBeCloseTo((1000 * U) / (r3 + 100), 6);
    expect(z[1]).toBeCloseTo((1000 * U) / (r2 + 100), 6);
    expect(z[2]).toBeCloseTo((1000 * U) / (r1 + 100), 6);
  });
  it('Schalter zu überbrückt, offen trennt', () => {
    expect(ersatz(S(P(Sch('S_1', true), R('R_1', 50)), R('R_2', 100)))).toBe(100);
    expect(ersatz(S(P(Sch('S_1', false), R('R_1', 50)), R('R_2', 100)))).toBe(150);
  });
});

describe('Netz-Werkzeuge', () => {
  it('Namen der Ersatzwiderstände wie im Buch', () => {
    expect(ersatzName(['R_3', 'R_4'])).toBe('R_34');
    expect(ersatzName(['R_2', 'R_34'])).toBe('R_234');
    expect(ersatzName(['R_2', 'R_L'])).toBe('R_2L');
    expect(ersatzName(['R_3', 'R_12'])).toBe('R_123');
  });
  it('Netzwerk RB S. 142 Nr. 7, Bild 4: R_ges = 5/8 · R (gm5, 12 V und 600 mA → 32 Ω)', () => {
    const n = P(S(R('R_1', 32), P(S(R('R_2', 32), R('R_3', 32)), R('R_4', 32))), R('R_5', 32));
    expect(ersatz(n)).toBeCloseTo(20, 10);
    const z = zahlen('gm5');
    expect(z[1]).toBeCloseTo(32, 10);
    expect(z[2]).toBeCloseTo(7.2, 10); expect(z[3]).toBeCloseTo(2.4, 10); expect(z[4]).toBeCloseTo(12, 10);
  });
  it('Relais RB S. 142 Nr. 8, Bild 5: R_1 = R_2 = 3 kΩ, I_Sp = 5,33 mA (gm29)', () => {
    const z = zahlen('gm29');
    expect(z[0]).toBeCloseTo(3000, 8); expect(z[1]).toBeCloseTo(3000, 8); expect(z[2]).toBeCloseTo(16 / 3, 8);
  });
  it('alle Aufgabenbilder passen aufs Blatt (Breite)', () => {
    for (const a of AUFGABEN) for (let i = 0; i < 20; i++) {
      const svg = a.draw!(a.gen());
      const xs = [...svg.querySelectorAll('line,rect,circle')].flatMap((e) => ['x1', 'x2', 'cx'].map((k) => Number(e.getAttribute(k) ?? 0)).concat(e.tagName === 'rect' ? [Number(e.getAttribute('x')) + Number(e.getAttribute('width'))] : []));
      expect(Math.max(...xs), a.id).toBeLessThanOrEqual(640);
    }
    expect(breite(S(P(Sch('S_1'), R('R_1', 28.8)), P(Sch('S_2'), R('R_2', 24)), P(Sch('S_3'), R('R_3', 20)), R('R_4', 100)))).toBeLessThan(490);
    expect(schaltung(R('R', 1)).tagName).toBe('svg');
  });
});
