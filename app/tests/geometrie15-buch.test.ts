// Darstellende Geometrie nach TopDesign 15.1–15.5: Geometrie unabhängig nachgerechnet (räumlich statt über die Formeln der Aufgaben).
import { describe, expect, it } from 'vitest';
import { AUFGABEN, stossGut } from '../src/faecher/zeichnung/darstellende-geometrie/kap15';
import { haube, slPunkte, stossX, strebe } from '../src/faecher/zeichnung/darstellende-geometrie/bilder15';

const t = (id: string) => AUFGABEN.find((a) => a.id === id)!;
const lauf = (id: string, f: (p: any, v: any[]) => void) => { for (let i = 0; i < 300; i++) { const a = t(id), p = a.gen(); f(p, a.asks(p)); } };
const abst = (a: number[], b: number[]) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0));

describe('Punkt im Raumeck (S. 243)', () => {
  it('Buchpunkte P (40/25/15) und P (25/30/20): Seitenansicht zeigt y und z', () => {
    expect(slPunkte([40, 25, 15])[0]).toEqual([25, 15]);
    expect(slPunkte([25, 30, 20])[0]).toEqual([30, 20]);
  });
  it('vier verschiedene Kandidaten, der Buchstabe zeigt auf y und z', () => lauf('dg8', (p, a) => {
    expect(new Set(slPunkte(p.p).map(String)).size).toBe(4);
    expect(slPunkte(p.p)[p.o[a[3].a]]).toEqual([p.p[1], p.p[2]]);
  }));
});

describe('Wahre Länge (S. 244–246)', () => {
  it('Startwerte 48/36/87 → 60 und 63', () => { const q = strebe({ dx: 48, dy: 36, w: 87 }); expect(q.l).toBeCloseTo(60, 9); expect(q.dz).toBeCloseTo(63, 9); });
  it('Abstand im Raum = w_L, Paralleldrehen lässt die Länge gleich, Bild passt aufs Blatt', () => lauf('dg9', (p, a) => {
    const dz = a[2].v;
    expect(abst([0, 0, 0], [p.dx, p.dy, dz])).toBeCloseTo(p.w, 9);
    expect(abst([0, 0, 0], [a[1].v, 0, dz])).toBeCloseTo(p.w, 9);
    expect(dz).toBeGreaterThan(35); expect(dz).toBeLessThan(73);
  }));
});

describe('Wahre Fläche (S. 247–248)', () => {
  it('Fläche über das Kreuzprodukt, Ellipse über projizierte Kreispunkte', () => lauf('dg10', (p, a) => {
    // Seiten des Blechs: (u, 0, v) und (0, b, 0). Kreuzprodukt = (−v·b, 0, u·b)
    expect(a[2].v * 100).toBeCloseTo(Math.hypot(p.v * p.b, p.u * p.b), 6);
    const s = Math.hypot(p.u, p.v), xs: number[] = [], zs: number[] = [];
    for (let g = 0; g < 360; g++) { const c = (p.d / 2) * Math.cos((g * Math.PI) / 180); xs.push((c * p.u) / s); zs.push((c * p.v) / s); }
    expect(a[3].v).toBeCloseTo(Math.max(...xs) - Math.min(...xs), 9);
    expect(haube(p).eSL).toBeCloseTo(Math.max(...zs) - Math.min(...zs), 9);
    expect(p.d).toBeLessThan(p.b);
  }));
});

describe('Durchstosspunkte (S. 250)', () => {
  it('Punkte liegen auf der Geraden und auf der Pyramidenfläche', () => lauf('dg11', (p, a) => {
    expect(stossGut(p)).toBe(true);
    // Eintritt numerisch: Punkt innen, solange |x| + |y| ≤ d/2 · (1 − z/h)
    const innen = (x: number) => Math.abs(x) + p.e <= (p.d / 2) * (1 - (p.zc + p.k * x) / p.h);
    const grenze = (aussen: number) => { let i = 0, o = aussen; for (let n = 0; n < 60; n++) { const c = (i + o) / 2; if (innen(c)) i = c; else o = c; } return i; };
    const [l, r] = stossX(p, p.e);
    expect(innen(0)).toBe(true);
    expect(l).toBeCloseTo(grenze(-p.d), 6); expect(r).toBeCloseTo(grenze(p.d), 6);
    // Hilfsdreieck: Breite am Boden und Höhe in der Mitte
    expect(a[0].v / 2 + p.e).toBeCloseTo(p.d / 2, 9);
    expect(p.e).toBeCloseTo((p.d / 2) * (1 - a[1].v / p.h), 9);
    expect(p.l[a[2].a]).toBe(0); expect(p.r[a[3].a]).toBe(0);
  }));
});
