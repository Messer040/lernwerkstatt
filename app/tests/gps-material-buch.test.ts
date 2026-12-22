// Materialbedingungen gegen Buchbeispiele: Normen-Auszug S. 73–74, ISO-GPS-Guide S. 142–144, Tabellenbuch S. 111.
import { describe, expect, it } from 'vitest';
import { AUFGABEN, F8, lmvs, mmvs, tZulM, wandL, wandM } from '../src/faecher/zeichnung/gps-material/aufgaben';

describe('Materialbedingungen: Buchbeispiele (Werte in Hundertstel oder Tausendstel mm)', () => {
  it('NA Fig. 73/3: Welle ⌀35 0/−0,1, Geradheit ⌀0,1 Ⓜ → MMVS 35,1', () => {
    expect(mmvs(false, 3500, 10)).toBe(3510);
    expect(tZulM(3500, 10, 3490)).toBe(20);
  });
  it('NA S. 74: Bohrung MMS 19,8, Welle MMS 19,6 → Mindestspiel 0,2', () => {
    expect(mmvs(true, 1980, 0) - mmvs(false, 1960, 0)).toBe(20);
  });
  it('Guide S. 142: 50 0/−0,2, Ebenheit 0,3 Ⓜ → MMVS 50,3; bei 50,0 sind 0,3 und bei 49,8 sind 0,5 erlaubt', () => {
    const v = mmvs(false, 5000, 30);
    expect(v).toBe(5030);
    expect([tZulM(5000, 30, 5000), tZulM(5000, 30, 4980)]).toEqual([30, 50]);
    expect(v - 0).toBe(5030); // Ⓡ: bei Ebenheit 0 darf die Dicke bis 50,3 wachsen
  });
  it('Guide S. 143 (Buchfehler korrigiert): 50 0/−0,2, Ebenheit 0,3 Ⓛ → LMVS = LMS − t = 49,5', () => {
    expect(lmvs(false, 4980, 30)).toBe(4950);
  });
  it('Guide S. 143: Buchse ⌀80/⌀40 → LMVS 40,2 und 79,8, Mindestwanddicke 19,8, Koaxialität bis 0,2', () => {
    expect(lmvs(true, 4010, 10)).toBe(4020);
    expect(lmvs(false, 7990, 10)).toBe(7980);
    expect(wandL(lmvs(false, 7990, 10), 4010, 10)).toBe(1980); // Ⓛ auch am Bezug, wie im Buch
    expect(wandL(7990, 4010, 10)).toBe(1985); // Bezug A ohne Ⓛ, wie in Aufgabe mx8
    expect(lmvs(true, 4010, 10) - 4000).toBe(20);
  });
  it('Mit Ⓜ ist die Wand nie dicker als mit Ⓛ: Suche über alle Bohrungen', () => {
    // dünnste Wand direkt gesucht: jede Bohrung 40,00–40,10 mit ihrer grössten Koaxialität
    const min = (zul: (d: number) => number) => Math.min(...Array.from({ length: 11 }, (_, i) => (7990 - (4000 + i) - zul(4000 + i)) / 2));
    expect(min((d) => 10 + (4010 - d))).toBe(wandL(7990, 4010, 10));
    expect(min((d) => 10 + (d - 4000))).toBe(wandM(7990, 4000, 4010, 10));
  });
  it('Guide S. 144: 2× ⌀20 F8 mit ⌀0 CZ Ⓜ → MMVS 20,020, Achsversatz 0,033', () => {
    const [u, o] = F8[20];
    expect(mmvs(true, 20000 + u, 0)).toBe(20020);
    expect(20000 + o - mmvs(true, 20000 + u, 0)).toBe(33);
  });
  it('F8 = Grundabmass F + IT8 (22, 27, 33, 39 µm)', () => {
    expect([10, 16, 20, 25, 30, 40].map((d) => F8[d][1] - F8[d][0])).toEqual([22, 27, 33, 33, 33, 39]);
  });
  it('mx5: genau ein falsches Urteil, Protokoll passt zu den Regeln', () => {
    const t = AUFGABEN.find((x) => x.id === 'mx5')!;
    for (let n = 0; n < 500; n++) {
      const p = t.gen() as { D: number; T: number; t: number; falsch: string; nr: number; teile: { art: string; k: number; f: number }[] };
      expect(['B', 'C']).toContain(p.teile[p.nr].art);
      for (const x of p.teile) {
        const gut = x.k <= p.T && x.f <= tZulM(p.D * 100, p.t, p.D * 100 + x.k);
        expect(gut, JSON.stringify(x)).toBe(x.art === 'A' || x.art === 'B');
        if (x.art === 'A') expect(x.f).toBeLessThanOrEqual(p.t);
        if (x.art === 'B') expect(x.f).toBeGreaterThan(p.t);
        if (x.art === 'C') expect(x.f, 'Falle volle Masstoleranz').toBeLessThanOrEqual(p.t + p.T);
      }
    }
  });
  it('mx7: genau ein Teil ist nur dank Ⓡ gut', () => {
    const t = AUFGABEN.find((x) => x.id === 'mx7')!;
    for (let n = 0; n < 500; n++) {
      const p = t.gen() as { N: number; T: number; t: number; teile: { art: number; d: number; f: number }[] };
      const V = mmvs(false, p.N, p.t);
      const mitR = p.teile.filter((x) => x.d >= p.N - p.T && x.d + x.f <= V);
      const mitM = mitR.filter((x) => x.d <= p.N);
      expect(p.teile.every((x) => x.f > 0)).toBe(true);
      expect(mitM.map((x) => x.art)).toEqual([0]);
      expect(mitR.map((x) => x.art).sort()).toEqual([0, 1]);
    }
  });
});
