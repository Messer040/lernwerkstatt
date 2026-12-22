// TopDesign 15.6–15.9 (Kegelschnitte, Kegelabwicklung, Durchdringung am Kegel): alle Resultate auf einem zweiten Weg nachgerechnet.
import { describe, expect, it } from 'vitest';
import type { ChoiceAsk, NumAsk } from '../src/core/types';
import { RK, ebene, hoeheVon, wahreFlaeche, durchdringung, xPunkt } from '../src/faecher/zeichnung/darstellende-geometrie/bilder15b';
import { AUFGABEN } from '../src/faecher/zeichnung/darstellende-geometrie/kap15b';

const T = (id: string) => AUFGABEN.find((t) => t.id === id)!;
const N = 60;
const num = (a: unknown) => (a as NumAsk).v;
const richtig = (a: unknown) => { const c = a as ChoiceAsk; return c.opts[c.a]; };

describe('Kegelschnitte', () => {
  // Kegel u² + b² = (R − v · R/h)². In der Ebene ist b² = A·t² + B·t + C. Vorzeichen von A bestimmt die Kurve.
  const kurve = (w: number, u0: number, v0: number, basis: number) => {
    const h = RK * Math.tan((basis * Math.PI) / 180), k = Math.cos((w * Math.PI) / 180), q = Math.sin((w * Math.PI) / 180);
    const b2 = (t: number) => (RK - ((v0 + t * q) * RK) / h) ** 2 - (u0 + t * k) ** 2;
    const A = (b2(1) - 2 * b2(0) + b2(-1)) / 2, B = (b2(1) - b2(-1)) / 2, dis = B * B - 4 * A * b2(0);
    if (Math.abs(A) < 1e-6) return 'Parabel';
    if (A > 0) return Math.abs(dis) < 1e-3 ? 'Dreieck' : 'Hyperbel';
    return Math.abs(A + 1) < 1e-6 ? 'Kreis' : 'Ellipse';
  };
  it('dg12: richtige Antwort = Kurve aus der Gleichung zweiten Grades', () => {
    const gesehen = new Set<string>();
    for (let i = 0; i < N * 4; i++) {
      const p = T('dg12').gen();
      T('dg12').asks(p).forEach((a, j) => {
        const c = p.cs[j], { u0, v0 } = ebene(c, p.basis);
        const s = kurve(c.w, u0, v0, p.basis);
        expect(richtig(a)).toBe(s);
        gesehen.add(s);
      });
    }
    expect(gesehen.size).toBe(5);
  });
  it('Bildpunkte liegen auf dem Kegel und auf der Ebene', () => {
    for (const c of [{ art: 'kreis', w: 0 }, { art: 'ellipse', w: 35 }, { art: 'parabel', w: 65 }, { art: 'hyperbel', w: 90 }, { art: 'dreieck', w: 78 }] as const) {
      const f = wahreFlaeche(c, 65);
      for (const q of f) expect(Math.hypot(q.u, q.b) / RK + q.v / hoeheVon(65)).toBeCloseTo(1, 5);
      expect(f[f.length - 1].b).toBeLessThan(0.05); // oben geschlossen
      expect(f[f.length - 1].t).toBeGreaterThan(50);
    }
  });
});

describe('Kegelabwicklung', () => {
  it('dg13: Bogenlängen, Abstand der Bögen und Mantelfläche passen', () => {
    for (let i = 0; i < N; i++) {
      const p = T('dg13').gen(), [Ra, Ri, a] = T('dg13').asks(p).map(num), w = (a * Math.PI) / 180;
      expect(Ra * w).toBeCloseTo(Math.PI * p.D, 6);
      expect(Ri * w).toBeCloseTo(Math.PI * p.d, 6);
      const s = Math.sqrt(p.h ** 2 + ((p.D - p.d) / 2) ** 2);
      expect(Ra - Ri).toBeCloseTo(s, 6);
      expect(((Ra ** 2 - Ri ** 2) * w) / 2).toBeCloseTo((Math.PI * s * (p.D + p.d)) / 2, 4);
    }
  });
  it('dg13: Startwerte 250 mm, 100 mm, 216°', () => {
    expect(T('dg13').asks({ D: 300, d: 120, h: 120 }).map(num).map((x) => Math.round(x * 1000) / 1000)).toEqual([250, 100, 216]);
  });
  it('dg14: h_s stimmt, richtiger Winkel und falscher Kegel über den Umfang', () => {
    for (let i = 0; i < N; i++) {
      const p = T('dg14').gen(), A = T('dg14').asks(p), k = p.k;
      expect(k.h ** 2 + (k.d / 2) ** 2).toBeCloseTo(k.hs ** 2, 8);
      expect(num(A[1])).toBeCloseTo((Math.PI * k.d) / (2 * Math.PI * k.hs) * 360, 8);
      const falsch = p.f === 'h' ? (180 * k.d) / k.h : (360 * k.d) / k.hs;
      expect(falsch).toBeLessThan(360);
      expect(num(A[2])).toBeCloseTo((2 * Math.PI * k.hs * falsch) / 360 / Math.PI, 8);
      expect(num(A[2])).toBeGreaterThan(k.d);
      expect(richtig(A[0])).toContain(p.f === 'h' ? 'h statt h_s' : 'd statt r');
    }
  });
});

describe('Durchdringung am Kegel', () => {
  it('dg15: Punkt liegt auf dem Trichter und auf dem Rohr', () => {
    for (let i = 0; i < N; i++) {
      const { t } = T('dg15').gen(), [, rK, y, x] = T('dg15').asks({ t, o: [0, 1, 2, 3] }).map(num), z = t.zc + t.dz;
      // Strahl entlang des Rohrs von aussen nach innen, bis er den Trichter trifft (Halbieren)
      const aussen = (u: number) => (Math.hypot(u, y) - t.d / 2) * t.h - (z * (t.D - t.d)) / 2;
      let a = 0, b = t.D;
      for (let n = 0; n < 60; n++) { const m = (a + b) / 2; if (aussen(m) > 0) b = m; else a = m; }
      expect(x).toBeCloseTo(a, 6);
      expect(y * y + t.dz ** 2).toBeCloseTo(t.a ** 2, 8);
      expect(rK).toBeCloseTo(Math.hypot(x, y), 8);
      // Das Rohr trifft den Mantel ganz: überall schmaler als der Trichter
      for (let q = -t.a; q <= t.a; q += 0.5) expect(xPunkt(t, t.zc + q)).toBeGreaterThan(0);
    }
  });
  it('dg15: Startwerte r_K = 55, y = 20, x = 51,2', () => {
    const v = T('dg15').asks({ t: { D: 150, d: 30, h: 120, zc: 65, a: 25, dz: 15 }, o: [0, 1, 2, 3] }).slice(1).map(num);
    expect(v[0]).toBeCloseTo(55); expect(v[1]).toBeCloseTo(20); expect(v[2]).toBeCloseTo(51.235, 3);
  });
  it('dg15: Kurve im Lösungsbild beginnt und endet an der Trichterkante, Ansichten fluchten', () => {
    const s = durchdringung({ D: 150, d: 30, h: 120, zc: 65, a: 25, dz: 15 }, { loes: true });
    const pts = s.querySelector('[data-kurve="v"]')!.getAttribute('d')!.slice(1).split(' L').map((q) => q.split(',').map(Number));
    const kreis = [...s.querySelectorAll('circle')].find((c) => c.getAttribute('fill') === 'none')!;
    const cy = Number(kreis.getAttribute('cy')), r = Number(kreis.getAttribute('r'));
    expect(pts[0][1]).toBeCloseTo(cy + r, 1);
    expect(pts[pts.length - 1][1]).toBeCloseTo(cy - r, 1);
    const kante = s.querySelector('path[d^="M"]:not(defs path):not(marker path)')!.getAttribute('d')!.slice(1).split(' L').map((q) => q.split(',').map(Number));
    expect(pts[pts.length - 1][0]).toBeCloseTo(kante[0][0], 1);
    expect(pts[0][0]).toBeCloseTo(kante[kante.length - 1][0], 1);
  });
});
