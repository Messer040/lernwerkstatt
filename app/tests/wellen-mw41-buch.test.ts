// Wellen und Achsen: Abgleich mit Machine World 4.1 und Tabellenbuch (S. 46 Widerstandsmomente, S. 51 Längenänderung, S. 125 α_l).
import { describe, expect, it } from 'vitest';
import { wellen } from '../src/faecher/maschinen/wellen';
import { hohl } from '../src/faecher/maschinen/wellen/aufgaben';
import type { NumAsk } from '../src/core/types';

const nah = (a: number, b: number, rel = 0.002) => expect(Math.abs(a - b) / Math.abs(b)).toBeLessThan(rel);
const t = (id: string) => wellen.aufgaben.find((x) => x.id === id)!;

describe('TB S. 46: Hohlwelle', () => {
  it('D = 50, d = 30: W voll 12 272 mm³, W hohl 10 681 mm³, Masse −36 %, W −12,96 %', () => {
    const h = hohl(50, 30);
    nah(h.Wv, 12271.8);
    nah(h.Wh, 10681.4);
    nah(h.mw, 36);
    nah(h.ww, 12.96);
  });
  it('W verliert (d : D)⁴, wie im TB-Ausdruck π · (D⁴ − d⁴) : (32 · D)', () => {
    for (const [D, d] of [[40, 20], [80, 56], [100, 70]]) nah(hohl(D, d).ww, (d / D) ** 4 * 100, 1e-9);
  });
});

describe('TB S. 51/125: w20 Wärmedehnung', () => {
  it('α_l Stahl unlegiert 0,0000119: l₁ = 1000 mm, Δt = 50 °C → Δl = 0,595 mm', () => {
    const w = t('w20');
    for (let i = 0; i < 30; i++) {
      const p = w.gen() as { L: number; dT: number };
      nah((w.asks(p)[0] as NumAsk).v, 0.0000119 * p.L * p.dT, 1e-9);
    }
  });
});

describe('MW 4.1: Buchaufgaben', () => {
  it('4.1.1–4.1.8 als Aufgaben vorhanden', () => {
    const src = wellen.aufgaben.map((x) => x.src ?? '').join(' | ');
    for (const nr of ['4.1.1', '4.1.2', '4.1.3', '4.1.4', '4.1.5', '4.1.6', '4.1.7', '4.1.8']) expect(src).toContain(`Aufgabe ${nr}`);
  });
  it('w37 Pythagoras: a = 1200, h = 150/300 → ΔL = 27,6 mm', () => {
    const w = t('w37');
    const a = w.asks({ a: 1200, h1: 150, h2: 300, o: [[0, 1, 2]] }) as NumAsk[];
    nah(a[0].v, 1209.34);
    nah(a[1].v, 1236.93);
    nah(a[2].v, 27.59, 0.005);
  });
  it('w16 Kurbelwelle mit MW-Namen', () => {
    const w = t('w16'), asks = w.asks(w.gen()) as { opts: string[] }[];
    expect(asks.flatMap((x) => x.opts)).toContain('Kurbelwellenzapfen');
    expect(asks.flatMap((x) => x.opts)).toContain('Wange');
  });
});
