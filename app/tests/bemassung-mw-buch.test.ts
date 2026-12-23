// Bemassungsaufgaben nach Machine World 9.3.19, 9.5.18, 9.5.20: Tabellenwerte gegen TB S. 109–111, 279, 280 und NA S. 225, NA 2022 S. 68.
import { describe, expect, it } from 'vitest';
import { ROLLEN, RINGE, h9, teil } from '../src/faecher/zeichnung/bemassung/aufgaben-mw';
import { nutlage, tiefe } from '../src/faecher/zeichnung/bemassung/bilder-mw';
import { BOLZEN, lMin, lNorm } from '../src/faecher/zeichnung/normteile/bolzen';

describe('Bemassen nach Machine World Kap. 9', () => {
  it('Rolle mit 6208: Nut für Sicherungsring DIN 472-80×2,5 (TB S. 279), N7 (TB S. 110)', () => {
    const r = ROLLEN.find((x) => x.lager === '6208')!;
    expect([r.D, r.B, r.s, r.d2, r.m, r.n7]).toEqual([80, 18, 2.5, 83.5, 2.65, [-9, -39]]);
    expect(nutlage(r)).toBe(20.5);
    expect(ROLLEN.find((x) => x.D === 90)!.n7).toEqual([-10, -45]); // Bereich 80…100
  });
  it('Wellenansatz ⌀60 h9 mit Freistich Reihe 1 Form F und Zentrierbohrung Form D', () => {
    expect(h9(60)).toBe(74); expect(h9(50)).toBe(62); expect(h9(45)).toBe(62);
    expect(teil({ d: 60, l: 50 })).toMatchObject({ fs: 'ISO 18388-F 0,8×0,3', f: 2.5, zb: 'DIN 332-D M20' });
    expect(teil({ d: 45, l: 50 }).zb).toBe('DIN 332-D M16');
  });
  it('Lagerdeckel: RWDR 70×95×10, Bohrung H8, Tiefe mindestens b + 0,3 trotz ISO 2768-m', () => {
    expect(RINGE[0]).toMatchObject({ d1: 70, d2: 95, b: 10, H8: 54 });
    for (const r of RINGE) { expect(r.H8).toBe(r.d2 > 80 ? 54 : 46); expect(tiefe(r) - 0.2).toBeGreaterThanOrEqual(r.b + 0.3 - 1e-9); }
  });
  it('Bolzen ISO 2341 (TB S. 250), Scheibe ISO 8738 (TB S. 247), Splint: w₂ min (NA S. 273)', () => {
    expect(BOLZEN[0]).toMatchObject({ d: 16, dl: 4, dk: 25, k: 4.5, le: 6, h: 3, ds: 24 });
    expect(lMin(BOLZEN[0])).toBe(67); expect(lNorm(BOLZEN[0])).toBe(70);
    const w2 = (d: number) => (d <= 12 ? 4 : d <= 17 ? 5 : d <= 23 ? 6.5 : 8);
    for (const b of BOLZEN) { expect(b.le).toBeGreaterThanOrEqual(w2(b.d)); expect(lNorm(b) - b.le - b.dl / 2).toBeGreaterThanOrEqual(b.W + b.h); }
  });
});
