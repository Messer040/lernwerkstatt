// Urformen und additive Fertigung: Code gegen Buchbeispiele prüfen (Paket P46).
// Quellen: Rechenbuch Metall S. 131–132, 252–256; Tabellenbuch Metall S. 175–176, 395–396.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import type { NumAsk } from '../src/core/types';
import {
  auftrieb, becherVolumen, dickeAusKuehlzeit, dosiervolumen, dosierweg, formschraege, gussToleranz, kreisCm2, kuehlzeit, masse, maxKavitaeten,
  modelllaenge, nachdruckzeit, projFlaeche, rohgussmass, schichten, schwindmass, spritzvolumen, werkstuecklaenge, zuhaltekraft, zykluszeit, zylVolumen,
} from '../src/faecher/fertigung/urformen/rechnen';

const kap = findeKapitel('fertigung', 'urformen')!;
const werte = (id: string) => {
  const t = kap.aufgaben.find((a) => a.id === id)!;
  return (t.asks(t.gen()) as NumAsk[]).filter((a) => !a.kind || a.kind === 'num').map((a) => a.v);
};

describe('Urformen: Rechenbuch Metall', () => {
  it('S. 131 Beispiel: GJL 760 mm, S 1 % → Modell 767,7 mm', () => {
    expect(modelllaenge(760, 1)).toBeCloseTo(767.68, 2);
    const [S, l1] = werte('ur7');
    expect(S).toBe(1); expect(l1).toBeCloseTo(767.7, 1);
    expect(werkstuecklaenge(modelllaenge(760, 1), 1)).toBeCloseTo(760, 9);
    expect(schwindmass(modelllaenge(760, 1), 760)).toBeCloseTo(1, 9);
  });
  it('S. 132 Nr. 7: 75 mm GJL-200 → 75,76 mm', () => expect(modelllaenge(75, 1)).toBeCloseTo(75.76, 2));
  it('S. 252 Beispiel: PE S 1,7 % → 50,865 mm und 3,052 mm', () => {
    const [l1, t] = werte('ur27');
    expect(l1).toBeCloseTo(50.865, 3); expect(t).toBeCloseTo(3.052, 3);
  });
  it('S. 256 Nr. 1a: Polyamid d 20, s 1,5 → 20,263 und 1,520 mm', () => {
    const [S, d1, s1] = werte('ur28');
    expect(S).toBe(1.3); expect(d1).toBeCloseTo(20.263, 3); expect(s1).toBeCloseTo(1.520, 3);
  });
  it('S. 253 Beispiel: s 3 mm → 21 s bzw. 27,3 s', () => {
    expect(kuehlzeit(3)).toBe(21); expect(kuehlzeit(3, true)).toBeCloseTo(27.3, 9);
    const [a, b] = werte('ur29');
    expect(a).toBe(21); expect(b).toBeCloseTo(27.3, 9);
    expect(dickeAusKuehlzeit(21)).toBeCloseTo(3, 9); expect(dickeAusKuehlzeit(27.3, true)).toBeCloseTo(3, 9);
  });
  it('S. 253 Bild 3: Zyklus 1 + 2 + 21 + 0,8 + 1,4 = 26,2 s (Kühlzeit = Nachdruck 7 + Dosieren 2 + Halten 12)', () => {
    expect(zykluszeit(1, 2, 7 + 2 + 12, 0.8, 1.4)).toBeCloseTo(26.2, 9);
    expect(nachdruckzeit(21)).toBe(7);
  });
  it('S. 256 Nr. 5: s 2 mm, 30 °C → t_K 10 s, t_p 3,33 s, Zyklus 15,2 s', () => {
    const [tK, tp, z] = werte('ur30');
    expect(tK).toBe(10); expect(tp).toBeCloseTo(3.333, 3); expect(z).toBeCloseTo(15.2, 9);
  });
  it('S. 254 Beispiel: 3 Chips ⌀10 × 1,2 PE → V_FT 0,0943, V_S 0,354, m_S 0,326 g, V_D 3,943, L_D 5,55 mm', () => {
    const VFT = zylVolumen(10, 1.2), VS = spritzvolumen(3, VFT, 3 * VFT * 0.25), VD = dosiervolumen(VS, 3.5);
    expect(VFT).toBeCloseTo(0.0943, 3); expect(VS).toBeCloseTo(0.354, 2); expect(masse(0.92, VS)).toBeCloseTo(0.326, 2);
    expect(VD).toBeCloseTo(3.942, 3); expect(dosierweg(VD, 0.71)).toBeCloseTo(5.55, 2);
    const [a, b, c, d, e] = werte('ur33');
    expect(a).toBeCloseTo(0.0943, 3); expect(b).toBeCloseTo(0.354, 2); expect(c).toBeCloseTo(0.326, 2); expect(d).toBeCloseTo(3.942, 3); expect(e).toBeCloseTo(5.55, 2);
  });
  it('S. 256 Nr. 4: 60 g PVC, Polster 20 g → V_S 43,48, V_P 14,49, V_D 68,84 cm³, L_D 97 mm', () => {
    const [VS, VP, VD, LD] = werte('ur34');
    expect(VS).toBeCloseTo(43.48, 2); expect(VP).toBeCloseTo(14.49, 2); expect(VD).toBeCloseTo(68.84, 2); expect(LD).toBeCloseTo(96.96, 1);
  });
  it('S. 255 Beispiel: 3 Chips ⌀10, 1,25, 1200 bar, j 1,25 → A 2,95 cm², F_A 35,4 kN, F_Z 44,25 kN', () => {
    const A = projFlaeche(3, kreisCm2(10), 1.25);
    expect(A).toBeCloseTo(2.945, 3); expect(auftrieb(1200, A)).toBeCloseTo(35.34, 2); expect(zuhaltekraft(auftrieb(1200, 2.95), 1.25)).toBeCloseTo(44.25, 2);
    const [a, b, c] = werte('ur35');
    expect(a).toBeCloseTo(2.95, 2); expect(b).toBeCloseTo(35.3, 1); expect(c).toBeCloseTo(44.2, 1);
  });
  it('S. 256 Nr. 2: Becher ⌀50, Kanal ⌀2 × 30 → 19,63 cm², 0,6 cm², 40,47 cm²', () => {
    const [a, b, c] = werte('ur36');
    expect(a).toBeCloseTo(19.63, 2); expect(b).toBeCloseTo(0.6, 9); expect(c).toBeCloseTo(40.47, 2);
  });
  it('S. 256 Nr. 6: 2 Becher je 20 cm², 1000 bar, je 15 % → A 46 cm², F_A 460 kN, F_Z 529 kN', () => {
    const [A, FA, FZ] = werte('ur37');
    expect(A).toBeCloseTo(46, 9); expect(FA).toBeCloseTo(460, 9); expect(FZ).toBeCloseTo(529, 9);
  });
});

describe('Urformen: Tabellenbuch Metall', () => {
  it('S. 396 Beispiel: 1200 bar, 12,3 cm², j 1,3 → F_A 147,6 kN, F_Z 191,9 kN', () => {
    expect(auftrieb(1200, 12.3)).toBeCloseTo(147.6, 9); expect(zuhaltekraft(147.6, 1.3)).toBeCloseTo(191.88, 2);
  });
  it('S. 395 Beispiel: Thermoplast 3 mm, 50 °C → 21 s', () => expect(kuehlzeit(3)).toBe(21));
  it('S. 175 Formschräge: H 120 Maschinenformerei klein 2,5; H 30 Hand tongebunden hoch 1,5; H 250 hoch 4,0', () => {
    expect(formschraege(120, 2)).toBe(2.5); expect(formschraege(30, 3)).toBe(1.5); expect(formschraege(250, 5)).toBe(4.0);
    const [T] = werte('ur9'); expect(T).toBe(2.5);
  });
  it('S. 176 Gusstoleranz: 86 mm DCTG 11 → 4,4; Rohguss 80 + 2 · 3 + 2,2 = 88,2 mm', () => {
    expect(gussToleranz(86, 11)).toBe(4.4); expect(gussToleranz(250, 12)).toBe(8);
    expect(rohgussmass(80, 3, 4.4)).toBeCloseTo(88.2, 9);
    const [T, R] = werte('ur10'); expect(T).toBe(4.4); expect(R).toBeCloseTo(88.2, 9);
  });
});

describe('Urformen: eigene Aufgaben', () => {
  it('Kavitäten: 600 kN, ⌀50, 1000 bar, 1,2, j 1,25 → 2 Kavitäten', () => {
    // eine Kavität: 1000 · 10 · 19,635 · 1,2 · 1,25 = 294,5 kN → 2,04 → 2
    expect(maxKavitaeten(600, 1.25, 1000, kreisCm2(50), 1.2)).toBe(2);
  });
  it('Schichten: 45 mm / 0,05 mm = 900, aufgerundet', () => {
    expect(schichten(45, 0.05)).toBe(900); expect(schichten(45.01, 0.05)).toBe(901); expect(schichten(30, 0.1)).toBe(300);
    const [n, t] = werte('ur44'); expect(n).toBe(900); expect(t).toBeCloseTo(5, 9);
  });
});

describe('Urformen: Becher RB S. 256 Nr. 3', () => {
  it('⌀50/⌀40, h 40, s 1, PA → V_FT 6,67 cm³, m_S 15,4 g (gerechnet, Probe mit Summe dünner Scheiben)', () => {
    let V = 0; const N = 4000, dh = 40 / N;
    for (let i = 0; i < N; i++) { const h = (i + 0.5) * dh, R = (40 + h / 4) / 2, ri = h < 1 ? 0 : R - 1; V += Math.PI * (R * R - ri * ri) * dh; }
    expect(becherVolumen(50, 40, 40, 1)).toBeCloseTo(V / 1000, 3);
    const [, v, m] = werte('ur48');
    expect(v).toBeCloseTo(6.671, 2); expect(m).toBeCloseTo(15.4, 1);
  });
});
