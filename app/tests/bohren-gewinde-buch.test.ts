// Bohren, Aufgaben bo45–bo58: Tabellenwerte und Rechnungen gegen die Bücher prüfen (22.12.2026).
// Quellen: Tabellenbuch Metall S. 90, 214, 343, 344, 346, 348; Fachkunde Metall S. 149–152. Zu diesen Seiten gibt es keine durchgerechneten Buchbeispiele.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { ChoiceAsk, NumAsk } from '../src/core/types';
import { ANSCHNITT_FORM, GEWINDE, drehzahl } from '../src/faecher/fertigung/bohren/rechnen';
import {
  aufMax, bMax, e2, E1, FEIN, FORM_STOFFE, formbar, FRAES_D, FRAES_GEWINDE, GEW_FRAESEN, H1, pilotTiefe, spitze, TIEF, vorMin, zeitHinRueck,
} from '../src/faecher/fertigung/bohren/gewinde-rechnen';
import { AUSLAUF_TB } from '../src/faecher/zeichnung/gewinde/daten';

const kap = findeKapitel('fertigung', 'bohren')!;
const auf = (id: string) => kap.aufgaben.find((a) => a.id === id)!;

describe('Gewinde bohren: Tabellenbuch', () => {
  it('S. 90: Gewindeauslauf e₁, gleich wie im Kapitel Gewinde (Zeichnungstechnik)', () => {
    expect(E1).toEqual({ 5: 4.2, 6: 5.1, 8: 6.2, 10: 7.3, 12: 8.3, 16: 9.3 });
    for (const d of [6, 8, 10, 12, 16]) expect(E1[d]).toBe(AUSLAUF_TB[d]);
  });
  it('S. 214: Feingewinde. Kern-⌀ D₁ = d − 2 · H₁ trifft die Tabelle', () => {
    const D1: Record<string, number> = { '8×1': 6.92, '10×1': 8.92, '12×1': 10.92, '16×1.5': 14.38, '20×1.5': 18.38, '24×2': 21.84 };
    for (const g of FEIN) expect(g.d - 2 * H1(g.P)).toBeCloseTo(D1[`${g.d}×${g.P}`], 1);
    for (const g of FEIN.filter((x) => x.d <= 16)) expect(g.regel).toBe(GEWINDE.find((x) => x.d === g.d)!.P);
  });
  it('S. 344: Formen bis 1200 N/mm² und ab 8 % Bruchdehnung, genau vier Werkstoffe der Liste passen', () => {
    expect(formbar(1200, 8)).toBe(true); expect(formbar(1201, 20)).toBe(false); expect(formbar(500, 7)).toBe(false);
    expect(FORM_STOFFE.filter((x) => formbar(x.rm, x.A)).map((x) => x.A)).toEqual([26, 20, 16, 10]);
  });
  it('S. 343: Pilotbohrungstiefe an jeder Tabellenzelle', () => {
    expect([20, 30, 40].map((x) => pilotTiefe(6, x))).toEqual([12, 18, 24]);
    expect([20, 30, 40].map((x) => pilotTiefe(10, x))).toEqual([25, 35, 40]);
    expect([20, 30, 40].map((x) => pilotTiefe(16, x))).toEqual([30, 35, 40]);
    expect(pilotTiefe(10, 22)).toBe(35);
  });
  it('S. 346 und 348: Startwerte und Vorschübe', () => {
    expect(TIEF.map((t) => t.vc)).toEqual([75, 80, 65, 80]); expect(TIEF[0].f).toEqual([0.032, 0.05, 0.06, 0.07]); expect(TIEF[3].f).toEqual([0.06, 0.075, 0.085, 0.11]);
    expect(GEW_FRAESEN.map((t) => t.vc)).toEqual([80, 70, 110]); expect(GEW_FRAESEN[1].fz).toEqual([0.03, 0.04, 0.075, 0.1]);
    FRAES_GEWINDE.forEach((g, i) => { expect(FRAES_D[i]).toBeLessThan(g.kern); expect(Math.abs(g.kern - (g.d - g.P))).toBeLessThanOrEqual(0.0501); });
  });
});

describe('Gewinde bohren: von Hand gerechnet', () => {
  it('Grundloch M10, s 30, Rest 4: b = 30 − 4 − 2,55 − 7,3 = 16,15 mm, kurz 18,89 mm', () => {
    expect(bMax(30, 4, 8.5, E1[10])).toBeCloseTo(16.15, 6); expect(bMax(30, 4, 8.5, e2(E1[10]))).toBeCloseTo(18.8875, 6); expect(spitze(8.5)).toBeCloseTo(2.55, 9);
  });
  it('Zeit M8: L 20 + 5,625 + 3 = 28,625 mm, n 995, 40 Gewinde → 1,84 min', () => {
    expect(zeitHinRueck(20 + ANSCHNITT_FORM.B * 1.25 + 3, 40, drehzahl(25, 8), 1.25)).toBeCloseTo(1.8417, 3);
  });
  it('Aufbohren FK S. 149: 70 %. ⌀20 braucht 14 mm, darum passt Loch ⌀8 nicht', () => {
    expect(vorMin(20)).toBeCloseTo(14, 9); expect(aufMax(14)).toBeCloseTo(20, 9); expect(vorMin(20)).toBeGreaterThan(8);
  });
});

describe('Aufgaben bo45–bo58: innere Stimmigkeit', () => {
  it('bo46: Die Antwort c) passt immer zu den Zahlen aus a) und b)', () => {
    const t = auf('bo46');
    for (let k = 0; k < 400; k++) {
      const p = t.gen(), [a, b, c] = t.asks(p) as [NumAsk, NumAsk, ChoiceAsk], d = GEWINDE[p.i].d;
      expect(a.v).toBeGreaterThan(0);
      expect(c.opts[c.a]).toMatch(a.v >= d - 1e-9 ? /schon/ : b.v >= d - 1e-9 ? /nur/ : /Nein/);
    }
  });
  it('bo51: genau ein Werkstoff der Tabelle ist formbar', () => {
    const t = auf('bo51');
    for (let k = 0; k < 100; k++) expect(t.gen().zeilen.filter((x: { rm: number; A: number }) => formbar(x.rm, x.A)).length).toBe(1);
  });
  it('bo47: Der falsche Wert im Plan ist nie der richtige', () => {
    const t = auf('bo47');
    for (let k = 0; k < 200; k++) { const p = t.gen(), g = GEWINDE[p.i]; expect(Math.abs((t.asks(p)[1] as NumAsk).v - [g.d - 1.6 * g.P, p.b, 0.2][p.q])).toBeGreaterThan(0.3); }
  });
});
