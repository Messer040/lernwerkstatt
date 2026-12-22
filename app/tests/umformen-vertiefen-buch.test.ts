// Vertiefung Umformen (um60–um74): Code gegen Buchwerte prüfen.
// Quellen: Rechenbuch Metall S. 244, 246, 249, 288, 313–314; Fachkunde Metall S. 119–120; Tabellenbuch Metall S. 386–391.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { ChoiceAsk, NumAsk } from '../src/core/types';
import { auf, bogen, v90 } from '../src/faecher/physik/biegen/rechnen';
import { hoeheAus, kr, minBiegeStahl, niederhalterD, niederhalterkraft, radiusWerkzeug, winkelWerkzeug, zuschnitt, ziehWerkstoff, zuege } from '../src/faecher/fertigung/umformen/rechnen';
import { betas, gestreckt, huelseInnen, huelseUrteil, VERTIEFEN } from '../src/faecher/fertigung/umformen/vertiefen';
import { schmiedeT } from '../src/faecher/fertigung/umformen/vertiefen-bilder';

const kap = findeKapitel('fertigung', 'umformen')!;
/** Werte der Buchvariante, ohne den ersten Aufruf zu verbrauchen. */
const buch = (id: string) => {
  const t = kap.aufgaben.find((a) => a.id === id)!;
  const g = t.gen as unknown as { vorschau(): unknown };
  return t.asks(g.vorschau());
};
const werte = (id: string) => buch(id).filter((a) => a.kind !== 'choice').map((a) => (a as NumAsk).v);
const antwort = (id: string) => { const c = buch(id).find((a) => a.kind === 'choice') as ChoiceAsk; return JSON.stringify(c); };

describe('Biegen', () => {
  it('RB S. 288 Nr. 4: AlCuMg1, s = 2,5, r = 10 und 2,5 (Massangaben im Buch, gerechnet nach TB)', () => {
    expect(v90(10, 2.5)).toBe(7.4); expect(v90(2.5, 2.5)).toBe(4.8);
    expect(gestreckt([36, 25, 14], [7.4, 4.8])).toBeCloseTo(62.8, 6); expect(auf(62.8)).toBe(63);
    expect(kr('AlCuMg1', 4)).toBe(0.84); expect(kr('AlCuMg1', 1)).toBe(0.92);
    expect(winkelWerkzeug(90, 0.92)).toBeCloseTo(97.8, 1); expect(radiusWerkzeug(2.5, 2.5, 0.92)).toBeCloseTo(2.2, 2);
    const [vA, vB, L, a1, r1] = werte('um60');
    expect([vA, vB, L]).toEqual([7.4, 4.8, 63]); expect(a1).toBeCloseTo(107.14, 2); expect(r1).toBeCloseTo(8.2, 2);
  });
  it('RB S. 246 Nr. 5: Haken DC01, s = 1,6, r = 10, Öffnung 30° → α_2 = 150°', () => {
    const [a2, b, L, a1] = werte('um61');
    expect(a2).toBe(150); expect(b).toBeCloseTo((Math.PI * 21.6 * 150) / 360, 6);
    expect(L).toBeCloseTo(105 + bogen(20, 1.6, 35) + bogen(10, 1.6, 150), 6); expect(a1).toBeCloseTo(156.25, 2);
  });
  it('TB S. 386: S275JR bei s = 5 quer und längs', () => {
    const [q, g, m] = werte('um62');
    expect(q).toBe(minBiegeStahl('S275JR', 5, false)); expect(g).toBe(minBiegeStahl('S275JR', 5, true)); expect(m).toBe(Math.max(q, g)); expect(q).toBeLessThan(g);
  });
});

describe('Druckumformen', () => {
  it('Flansch und Hülse: Das Volumen bleibt gleich (Probe)', () => {
    const [Ve, l0] = werte('um66');
    expect(Ve).toBeCloseTo(257.61, 1); expect(((Math.PI * 25) / 4) * (l0 / 10)).toBeCloseTo(Ve * 1.08, 6);
    const h = huelseInnen(40, 8, 1, 1.5);
    expect(40 * 40 * 1.5 + (40 * 40 - 38 * 38) * h).toBeCloseTo(40 * 40 * 8, 6); expect(h).toBeCloseTo(66.67, 2);
  });
  it('FK S. 120: Grenzen beim Fliesspressen', () => {
    expect(huelseUrteil({ D: 40, h0: 8, w: 1, b: 1.5 })).toBe(0);
    expect(huelseUrteil({ D: 40, h0: 8, w: 2, b: 1.5 })).toBe(1);
    expect(huelseUrteil({ D: 20, h0: 14, w: 0.5, b: 1 })).toBe(2);
    expect(huelseUrteil({ D: 60, h0: 12, w: 0.5, b: 1 })).toBe(3);
  });
  it('FK S. 119 Bild 2: Schmiedebereich (abgelesen, gerundet)', () => {
    expect(schmiedeT(0.2, 1)).toBeCloseTo(1200, 0); expect(schmiedeT(0.6, 2)).toBeCloseTo(775, 0);
    for (let c = 0.1; c < 1.15; c += 0.05) expect(schmiedeT(c, 1)).toBeGreaterThan(schmiedeT(c + 0.05, 1));
  });
});

describe('Tiefziehen', () => {
  it('RB S. 313 Nr. 2 und 5: d = 24, h = 40, Stempel 35/28/24', () => {
    expect(zuschnitt(24, 40)).toBeCloseTo(66.45, 2);
    const q = betas({ d: 24, h: 40, d1: 35, d2: 28 });
    expect(q.b.map((x) => Math.round(x * 100) / 100)).toEqual([1.9, 1.25, 1.17]); expect(q.b[0] * q.b[1] * q.b[2]).toBeCloseTo(q.ges, 9);
    expect(antwort('um70')).toContain('der 3. Zug');
  });
  it('RB S. 249 Nr. 10 mit CuZn37 (TB S. 391): d = 74, Band 160, e = 2,5', () => {
    expect(ziehWerkstoff('CuZn37-R290').b1).toBe(2.1);
    const [D, h, eta, n] = werte('um71');
    expect(D).toBeCloseTo(155.4, 1); expect(zuschnitt(74, h)).toBeCloseTo(D, 6); expect(h).toBeCloseTo(hoeheAus(155.4, 74), 6); expect(eta).toBeCloseTo(75.1, 1); expect(n).toBe(12);
  });
  it('RB S. 314 Nr. 8 und 10: Niederhalter mit p = 2,5 N/mm² nach TB', () => {
    expect(niederhalterD(35, 2, 0.77)).toBeCloseTo(40.54, 2);
    expect(niederhalterkraft(66.5, 40.54, 2.5)).toBeCloseTo(5456, -1);
    const [dN, F, R] = werte('um74');
    expect(dN).toBeCloseTo(40.6, 6); expect(R * 6 * 30).toBeCloseTo(F, 6);
  });
  it('um72: Die Musterrechnung hat genau zwei Züge, um73: D = 2d, 3d, 4d', () => {
    for (let i = 0; i < 60; i++) { const t = VERTIEFEN.find((x) => x.id === 'um72')!, p = t.gen() as { w: string; d: number; h: number }, Z = ziehWerkstoff(p.w); expect(zuege(zuschnitt(p.d, p.h), p.d, Z.b1, Z.b2)).toHaveLength(2); }
    [0.75, 2, 3.75].forEach((k, i) => expect(zuschnitt(40, 40 * k)).toBeCloseTo(40 * (i + 2), 9));
  });
});
