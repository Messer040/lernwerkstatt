// Paket «Gruppenzeichnung» (Musterzeichnungen): Werte nach Tabellenbuch Metall S. 248, 275–279 und Rechnung zur Vorlage NA 2022 S. 526.
import { describe, expect, it } from 'vitest';
import * as G from '../src/faecher/zeichnung/musterzeichnungen/gruppen';
import * as B from '../src/faecher/zeichnung/musterzeichnungen/gruppen-bilder';

describe('Gruppenzeichnung: Buchwerte und Rechnungen', () => {
  it('Achsabstand: Vorlage (44)/(54) gibt 69,7 mm, eigene Werte gehen auf', () => {
    expect(Math.hypot(44, 54)).toBeCloseTo(69.66, 2);
    for (const [b, h, a] of G.ACHSEN) expect(Math.hypot(b, h)).toBeCloseTo(a, 9);
  });
  it('Lager 11: grösstes Lager bei 10 mm Wand', () => {
    expect(G.groesstesNU(88)[0]).toBe('NU 209');
    for (const [, , a] of G.ACHSEN) { const [, D] = G.groesstesNU(2 * (a - 36)); expect(a - 26 - D / 2).toBeGreaterThanOrEqual(10); expect(D).toBeLessThan(110); }
  });
  it('Sicherungsringe: Dicke nach TB S. 279, falsche Lager passen nie in beiden Massen', () => {
    const welle: Record<number, number> = { 15: 1, 20: 1.2, 35: 1.5, 40: 1.75, 50: 2 }, bohrung: Record<number, number> = { 35: 1.5, 42: 1.75, 72: 2.5, 80: 2.5 };
    for (const r of G.RINGE) { expect(r.sw).toBe(welle[r.d]); expect(r.sb).toBe(bohrung[r.D]); for (const [, d, D] of r.falsch) expect(d === r.d && D === r.D).toBe(false); }
  });
  it('Stückliste: Ringe passen zu 6207, lückenlos nummeriert', () => {
    expect(B.LISTE.map((z) => z.pos)).toEqual(B.LISTE.map((_, i) => i + 1));
    expect(B.zeile(13).ben).toContain('6207'); expect(B.zeile(16).ben).toContain('472-72×2,5'); expect(B.zeile(17).ben).toContain('471-35×1,5');
    expect([0, 1, 2].map((i) => G.lagerImAuszug(i).reduce((s, z) => s + z.menge, 0))).toEqual([5, 5, 4]);
  });
  it('Gelenk: Hebel 60, Koppel 64 schliessen für alle Achsabstände', () => {
    for (const [b, h] of G.ACHSEN) { const [x, y] = B.gelenk(b, h + B.E_MM); expect(Math.hypot(x, y)).toBeCloseTo(60, 6); expect(Math.hypot(b - x, h + B.E_MM - y)).toBeCloseTo(64, 6); expect(x).toBeGreaterThan(-22); }
  });
  it('Riementrieb gibt ganze Drehzahlen', () => expect(G.ANTRIEB.map((a) => (a.n1 * a.d1) / a.d2)).toEqual([720, 700, 600, 600, 870]));
  it('Explosionsdarstellung: genau 3 Nummern falsch, jede Nummer einmal', () => {
    G.TAUSCH.forEach((k, i) => { const m = G.falscheNummern(i); expect(B.RTEILE.filter((t) => m[t] !== B.RTEIL[t].pos).sort()).toEqual([...k].sort()); expect(new Set(Object.values(m)).size).toBe(9); });
  });
});
