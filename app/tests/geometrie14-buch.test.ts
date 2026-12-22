// TopDesign Kap. 14.1–14.2 (S. 232–234): Zylinderschnitte. Kontrolle unabhängig über Raumpunkte statt über die Formeln.
import { describe, expect, it } from 'vitest';
import { AUFGABEN } from '../src/faecher/zeichnung/darstellende-geometrie/kap14';
import { breiteBei, langeAchse, projLaenge } from '../src/faecher/zeichnung/darstellende-geometrie/bilder14';

type P3 = [number, number, number];
/** Punkte der Schnittkurve: Zylinder um die z-Achse, Ebene enthält die y-Richtung und steht unter α zur z-Achse. */
const kurve = (d: number, al: number, n = 3600): P3[] => {
  const st = Math.cos((al * Math.PI) / 180) / Math.sin((al * Math.PI) / 180);
  return [...Array(n)].map((_, i) => { const w = (2 * Math.PI * i) / n, x = (d / 2) * Math.cos(w); return [x, (d / 2) * Math.sin(w), x * st]; });
};
const spanne = (a: number[]) => Math.max(...a) - Math.min(...a);
const t = (id: string) => AUFGABEN.find((x) => x.id === id)!;
const zahl = (a: any) => a.v as number;

describe('Zylinderschnitt', () => {
  it('TopDesign S. 233: 45° zur Achse gibt in der Draufsicht einen Kreis', () => {
    expect(projLaenge(60, 45)).toBeCloseTo(60, 9);
    expect(langeAchse(60, 45)).toBeCloseTo(84.8528, 3);
  });
  it('90° zur Achse gibt den Querschnitt (Kreis)', () => {
    expect(langeAchse(40, 90)).toBeCloseTo(40, 9);
    expect(projLaenge(40, 90)).toBeCloseTo(0, 9);
  });
  it('Länge und wahre Länge stimmen mit Raumpunkten überein', () => {
    for (const d of [40, 60]) for (const al of [30, 38, 55, 60]) {
      const K = kurve(d, al);
      expect(spanne(K.map((p) => p[2]))).toBeCloseTo(projLaenge(d, al), 6);
      expect(2 * Math.max(...K.map((p) => Math.hypot(...p)))).toBeCloseTo(langeAchse(d, al), 6);
      expect(2 * Math.min(...K.map((p) => Math.hypot(...p)))).toBeCloseTo(d, 6);
    }
  });
  it('dg2: Bildauswahl und Länge', () => {
    for (let i = 0; i < 40; i++) {
      const p: any = t('dg2').gen(), [a, b] = t('dg2').asks(p) as any[];
      expect(p.ord[a.a]).toBeCloseTo(zahl(b), 9);
      expect(spanne(kurve(p.d, p.al).map((q) => q[2]))).toBeCloseTo(zahl(b), 6);
      expect(zahl(b)).toBeLessThan(p.l); // Schräge endet vor dem rechten Ende
    }
  });
  it('dg3: Breite auf der Hilfsebene liegt auf Kreis und Ellipse', () => {
    for (let i = 0; i < 40; i++) {
      const p: any = t('dg3').gen(), a = t('dg3').asks(p) as any[], b = zahl(a[1]), h = zahl(a[0]), l = zahl(a[2]);
      expect((b / 2) ** 2 + p.x ** 2).toBeCloseTo((p.d / 2) ** 2, 6);
      const q = (2 * p.x) / p.d; // gleicher Anteil auf jeder Ellipse
      expect((b / p.d) ** 2 + q ** 2).toBeCloseTo(1, 9);
      expect(Math.hypot(h, p.d)).toBeCloseTo(l, 6); // Pythagoras in V
      expect(breiteBei(p.d, 0)).toBe(p.d);
    }
  });
  it('dg4: Leas Schablone passt beim Winkel aus c)', () => {
    for (let i = 0; i < 40; i++) {
      const p: any = t('dg4').gen(), a = t('dg4').asks(p) as any[];
      expect(langeAchse(p.d, zahl(a[2]))).toBeCloseTo(projLaenge(p.d, p.al), 6);
      expect(zahl(a[1])).toBeGreaterThan(projLaenge(p.d, p.al));
    }
  });
});
