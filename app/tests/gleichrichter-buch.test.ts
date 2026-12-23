// Automatiker-Lehrgang B3 (Swissmem) S. 69–82: Buchwerte nachgerechnet, Bilder und Verdrahtung geprüft.
import { describe, expect, it } from 'vitest';
import { probeWerte } from '../src/core/erst';
import type { Leitung } from '../src/core/types';
import { gleichrichter } from '../src/faecher/elektro/gleichrichter';
import { AUSSAGEN, innen, KENN, RV_WERTE } from '../src/faecher/elektro/gleichrichter/aufgaben-2';
import { kurvenwert, uF, type Kurve } from '../src/faecher/elektro/gleichrichter/bilder';
import { elko, F_B2, F_E1, mA, mittelB2, mittelE1, spitze, welle } from '../src/faecher/elektro/gleichrichter/rechnen';
import { pruefeB2, verdrahten } from '../src/faecher/elektro/gleichrichter/verdrahten';

const T = (id: string) => gleichrichter.aufgaben.find((t) => t.id === id)!;
const werte = (id: string) => { const t = T(id); return (t.asks(probeWerte(t)) as { v?: number }[]).map((a) => a.v); };
const mittel = (f: (t: number) => number) => { let s = 0; const n = 20000; for (let i = 0; i < n; i++) s += f((i + 0.5) / n); return s / n; };

describe('Automatiker-Lehrgang S. 69–82', () => {
  it('S. 70: Faktoren 0,45 und 0,9 sind arithmetische Mittelwerte, keine Effektivwerte', () => {
    const u = (k: Kurve) => (t: number) => Math.SQRT2 * kurvenwert(k, t);
    expect(mittel(u('E1'))).toBeCloseTo(F_E1, 4); expect(F_E1).toBeCloseTo(0.45, 3);
    expect(mittel(u('B2'))).toBeCloseTo(F_B2, 4); expect(F_B2).toBeCloseTo(0.9, 3);
    expect(Math.sqrt(mittel((t) => u('E1')(t) ** 2))).toBeCloseTo(Math.SQRT1_2, 4);
    expect(Math.sqrt(mittel((t) => u('B2')(t) ** 2))).toBeCloseTo(1, 4);
  });
  it('S. 70: 24 V am Transformator geben 10,8 V (E1) und 21,6 V (B2)', () => {
    expect(mittelE1(24)).toBeCloseTo(10.8); expect(mittelB2(24)).toBeCloseTo(21.6);
    expect(werte('gl9').slice(0, 2)).toEqual([mittelE1(24), mittelB2(24)]);
  });
  it('S. 73: Messwerte mit C passen zu √2 · U_S − 1,4 V bei 26,5 V Leerlaufspannung', () => {
    expect(spitze(26.5)).toBeCloseTo(36.1, 1); // gemessen 36 V mit 470 µF
    expect(spitze(10)).toBeCloseTo(12.7, 1); // mit dem verlangten 10-V-Transformator nie 36 V
    expect(36 ** 2 / 100).toBeGreaterThan(2); // verlangter 100-Ω-Widerstand (2 W) wäre überlastet
  });
  it('S. 71–73: Welligkeit mit 100 µF und 470 µF', () => {
    expect(welle(36, 10, 100)).toBeCloseTo(3.6); expect(welle(36, 10, 470)).toBeCloseTo(0.766, 3);
    expect(0.036 * 0.01 / 100e-6).toBeCloseTo(3.6);
  });
  it('S. 76: Ströme der Wertetabelle', () => {
    expect(mA(36.8, 2000)).toBeCloseTo(18.4); expect(Math.abs(mA(36.8, 2000) - 18.3)).toBeLessThan(0.15);
    expect(mA(36.3, 1000)).toBeCloseTo(36.3); expect(mA(36, 680)).toBeCloseTo(52.94, 2);
    expect(innen([36.8, 36.3, 36])).toBeCloseTo(23.2, 1); expect(36 ** 2 / 680).toBeLessThan(2);
  });
  it('S. 78: Z-Diode 9,1 V an 12 V mit 1 kΩ', () => {
    const v = werte('gl20'); expect(v[0]).toBeCloseTo(2.9); expect(v[1]).toBeCloseTo(26.39, 2); expect(v[2]).toBeCloseTo(1.82); expect(v[3]).toBeCloseTo(1.08);
  });
  it('S. 80: Laststrom höchstens (12 V − U_A) : 1 kΩ, bis auf Messabweichung', () => {
    for (const [u, i] of [[0.2, 11.9], [3.74, 7.9], [5.96, 5.8], [7.25, 4.5], [8.05, 4], [8.7, 3.3], [9, 3], [9.4, 2.2], [9.5, 2], [9.55, 1.8], [9.56, 1.7]]) expect(i).toBeLessThanOrEqual(12 - u + 0.11);
  });
});

describe('Kapitel: eigene Werte', () => {
  it('Kennlinie trifft die Rasterlinien', () => [1, 2, 3].forEach((i) => expect(uF(i)).toBeCloseTo(0.7 + 0.1 * i, 2)));
  it('Elko hat mindestens 20 % Reserve', () => { for (const u of [6, 9, 12, 15, 18, 24]) expect(elko(spitze(u))).toBeGreaterThanOrEqual(1.2 * spitze(u)); });
  it('E12-Wert ist höchstens R_V, der nächste ist grösser, Belastbarkeit reicht knapp', () => {
    const st = [0.25, 0.5, 1];
    for (const w of RV_WERTE) {
      const r = ((w.UE - w.UZ) / (w.IL + w.IZ)) * 1000, P = (w.UE - w.UZ) ** 2 / w.e, b = Number(w.p.replace(',', '.').split(' ')[0]);
      expect(w.e).toBeLessThanOrEqual(r); expect(w.g).toBeGreaterThan(r); expect(st.find((x) => x > P)).toBe(b);
    }
  });
  it('Knick und Kurzschluss liegen auf dem Raster', () => { for (const k of KENN) for (const u of [k.UE - k.UZ, k.UE]) expect(mA(u, k.RV) % 5).toBeCloseTo(0, 6); });
  it('Aussagen gemischt', () => { const n = AUSSAGEN.filter((a) => a[1]).length; expect(n).toBe(AUSSAGEN.length / 2); });
});

describe('Brücke verdrahten', () => {
  for (const kehr of [false, true]) {
    const a = verdrahten(kehr), alle: Leitung[] = [...a.fest!, ...a.soll];
    it(`Lösung läuft (kehr ${kehr})`, () => expect(pruefeB2(alle, kehr).ok).toBe(true));
    it(`Last vertauscht: Strom verkehrt (kehr ${kehr})`, () => {
      const t: Record<string, string> = { 'L+': 'L-', 'L-': 'L+' };
      const r = pruefeB2(alle.map((l) => l.map((x) => t[x] ?? x) as Leitung), kehr);
      expect(r.ok).toBe(false); expect(r.zeilen[0].text).toContain('verkehrt');
    });
    it(`Dioden vertauscht gedacht: Kurzschluss (kehr ${kehr})`, () => expect(pruefeB2(alle, !kehr).zeilen.some((z) => z.text.includes('Kurzschluss'))).toBe(true));
    it('Transformator vertauscht ist gleichwertig', () => {
      const t: Record<string, string> = { S1: 'S2', S2: 'S1' };
      expect(pruefeB2(alle.map((l) => l.map((x) => t[x] ?? x) as Leitung), kehr).ok).toBe(true);
    });
  }
});
