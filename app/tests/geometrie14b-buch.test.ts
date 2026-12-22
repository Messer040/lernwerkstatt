// Darstellende Geometrie 14.3–14.4 (TopDesign S. 235–239): unabhängig nachgerechnet, ohne die Formeln aus dem Code.
import { describe, expect, it } from 'vitest';
import { einzug, kantenPunkte, mantel, zapfen } from '../src/faecher/zeichnung/darstellende-geometrie/bilder14b';
import { AUFGABEN } from '../src/faecher/zeichnung/darstellende-geometrie/kap14b';

const t = (id: string) => AUFGABEN.find((a) => a.id === id)!;
const werte = (id: string, p: unknown) => t(id).asks(p).map((a) => ('v' in a ? a.v : 'a' in a ? a.a : NaN));

/** Länge einer Mantellinie: Rohrpunkt nehmen und in kleinen Schritten hinauf, bis die Schnittfläche erreicht ist. */
const suche = (x: number, y: number, innen: (x: number, y: number, z: number) => boolean) => {
  let lo = 0, hi = 5000;
  for (let i = 0; i < 80; i++) { const z = (lo + hi) / 2; if (innen(x, y, z)) lo = z; else hi = z; }
  return lo;
};

describe('Durchdringung', () => {
  it('jeder Punkt der Kante liegt auf beiden Zylindern', () => {
    for (const [R, r] of [[40, 20], [40, 30], [72, 60]]) for (const [x, z] of kantenPunkte(R, r, 'kurve')) {
      const y2 = r * r - z * z; // auf dem Zapfen
      expect(x * x + y2).toBeCloseTo(R * R, 6); // auf dem Bolzen
      expect(x).toBeLessThanOrEqual(0);
    }
  });
  it('gleiche Durchmesser: zwei Geraden bis zur Achse', () => {
    expect(einzug(40, 40)).toBe(40);
    for (const z of [-30, -10, 0, 25, 40]) expect(z * z + (40 * 40 - z * z)).toBe(1600); // |x| = |z|
    expect(kantenPunkte(40, 40, 'spitz')).toEqual([[-40, -40], [0, 0], [-40, 40]]);
  });
  it('dg5 von Hand: D 80, d 60 → 40 − √(1600 − 900) = 13,54 mm; D 100, d 80 → 20 mm', () => {
    expect(werte('dg5', { D: 80, d: 60, o: ['gerade', 'gegen', 'kurve', 'spitz'] })[0]).toBe(2);
    expect(werte('dg5', { D: 80, d: 60, o: ['gerade', 'gegen', 'kurve', 'spitz'] })[1]).toBeCloseTo(13.542, 3);
    expect(werte('dg5', { D: 100, d: 80, o: ['kurve', 'gegen', 'gerade', 'spitz'] })).toEqual([0, 20]);
    expect(werte('dg5', { D: 60, d: 60, o: ['kurve', 'gegen', 'gerade', 'spitz'] })).toEqual([3, 30]);
  });
  it('Ansichten fluchten: Kreis und Umriss haben gleiche Mitte und gleiche Kanten', () => {
    const s = zapfen(80, 50), k = [...s.querySelectorAll('circle')].map((c) => ['cx', 'cy', 'r'].map((a) => +c.getAttribute(a)!));
    const [sl, d] = k, pfade = [...s.querySelectorAll('path')].map((p) => p.getAttribute('d')!);
    const zahlen = (q: string) => [...q.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((m) => [+m[1], +m[2]]);
    const v = pfade.map(zahlen).find((q) => q.length === 6 && q[0][0] === q[5][0])!; // Umriss des Bolzens in V
    expect((v[0][1] + v[5][1]) / 2).toBeCloseTo(sl[1], 6); // V = SL (Höhe)
    expect((v[1][0] + v[2][0]) / 2).toBeCloseTo(d[0], 6); // V = D (Breite)
    expect(v[2][0] - v[1][0]).toBeCloseTo(2 * d[2], 6);
  });
});

describe('Abwicklung', () => {
  it('Mantellinien: Schnittebene Schritt für Schritt gesucht', () => {
    for (const [d, h0, al] of [[100, 60, 45], [120, 45, 30], [80, 70, 60]]) for (let n = 0; n <= 12; n++) {
      const phi = Math.PI - (n * Math.PI) / 6, x = (d / 2) * Math.cos(phi), y = (d / 2) * Math.sin(phi);
      // Schnittgerade in V: Richtung (sin α, cos α) ab dem linken Rand (−d/2, h0). Unter der Geraden ist Blech.
      const s = Math.sin((al * Math.PI) / 180), c = Math.cos((al * Math.PI) / 180);
      const unter = (px: number, z: number) => s * (z - h0) - c * (px + d / 2) <= 0;
      expect(mantel(d, h0, al, n)).toBeCloseTo(suche(x, y, (a, _b, z) => unter(a, z)), 5);
      expect(mantel(d, h0, al, n, 'knick')).toBeCloseTo(suche(x, y, (a, _b, z) => unter(Math.min(a, 0), z)), 5);
    }
  });
  it('dg6 von Hand: L 314,2, h 60/160 → d 100, α 45°, h_2 = 85; Naht und längste Linie passen', () => {
    const [d, a, h] = werte('dg6', { L: 314.2, h0: 60, h6: 160, n: 2 });
    expect(d).toBeCloseTo(100.01, 2); expect(a).toBeCloseTo(45.0, 1); expect(h).toBeCloseTo(85, 1);
    expect(mantel(d, 60, a, 6)).toBeCloseTo(160, 6); expect(mantel(d, 60, a, 12)).toBeCloseTo(60, 6);
  });
  it('dg7 von Hand: d 120, h_0 60, α 45° → L 377, h_3 = 120, h_2 = h_10 = 90; α 60° → h_3 = 94,64', () => {
    const p = { d: 120, h0: 60, alpha: 45, n: 2, k: 0, o: [1, 0, 2] };
    const w = werte('dg7', p);
    expect(w[0]).toBeCloseTo(376.99, 2); expect(w[1]).toBeCloseTo(120, 6); expect(w[2]).toBeCloseTo(90, 6); expect(w[3]).toBe(1);
    expect(werte('dg7', { ...p, n: 10 })[2]).toBeCloseTo(90, 6);
    expect(werte('dg7', { ...p, alpha: 60 })[1]).toBeCloseTo(94.641, 3);
    for (let k = 0; k < 3; k++) { const a = t('dg7').asks({ ...p, k })[3]; expect('opts' in a && a.opts.length).toBe(3); }
  });
});
