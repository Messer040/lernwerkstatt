// Werkstoffe: Übersicht und Eigenschaften: Rechnungen und Daten an den Buchbeispielen prüfen
// (FK S. 335–339, 345–346, 409–410; TB S. 51, 124–125, 415, 419).
import { describe, expect, it } from 'vitest';
import {
  ENERGIE_MET, FK_LEIT, GHS, GHS_CODES, GHS_NAH, STOFFE, SW, dehnung, dichte, dl, ersparnis, hGruppe, kreis, pGruppe, schmelzQ, spannung, waerme, widerstand,
} from '../src/faecher/werkstoff/grundlagen/daten';
import { STOFF } from '../src/faecher/werkstoff/ne-metalle/daten';

describe('Physikalische Eigenschaften', () => {
  it('FK S. 339 Aufgabe 4: m = 6,48 kg, V = 2,4 dm³ → ρ = 2,7 kg/dm³ (Aluminium)', () => {
    expect(dichte(6.48, 2.4)).toBeCloseTo(2.7, 6);
    expect(SW.Al.rho).toBe(2.7);
  });
  it('Dichten der Metalle kommen aus ne-metalle/daten.ts (TB S. 124–125)', () => {
    expect(SW.Cu.rho).toBe(STOFF.Cu.rho); expect(SW.St.rho).toBe(7.85); expect(SW.Ti.rho).toBe(4.5);
  });
  it('TB S. 51: Stahlplatte l_1 = 120 mm, Δt = 550 °C → Δl = 0,785 mm', () => expect(dl(SW.St.alpha!, 120, 550)).toBeCloseTo(0.785, 3));
  it('TB S. 51: Stahlwelle m = 2 kg, c = 0,48, Δt = 800 °C → Q = 768 kJ', () => expect(waerme(0.48, 2, 800)).toBeCloseTo(768, 6));
  it('TB S. 124: Schmelzwärme Aluminium 356 kJ/kg → 10 kg brauchen 3560 kJ', () => expect(schmelzQ(SW.Al.q!, 10)).toBe(3560));
  it('TB S. 124: ρ_20 Kupfer 0,0179 → 100 m, 1,5 mm² = 1,193 Ω', () => expect(widerstand(SW.Cu.r20!, 100, 1.5)).toBeCloseTo(1.193, 3));
  it('FK S. 335 Tab. 3: Silber leitet am besten, Blei am schlechtesten', () => {
    const v = Object.values(FK_LEIT) as number[];
    expect(Math.max(...v)).toBe(FK_LEIT.Ag); expect(Math.min(...v)).toBe(FK_LEIT.Pb);
  });
  it('α Aluminium etwa doppelt so gross wie Stahl', () => expect(SW.Al.alpha! / SW.St.alpha!).toBeCloseTo(2.0, 1));
});

describe('Mechanische Eigenschaften (FK S. 337)', () => {
  it('S235JR: d_0 = 10 mm, F_e = 18 460 N → R_e ≈ 235 N/mm²; F_m = 28 270 N → R_m ≈ 360 N/mm²', () => {
    expect(spannung(18460, kreis(10))).toBeCloseTo(235, 0);
    expect(spannung(28270, kreis(10))).toBeCloseTo(360, 0);
  });
  it('Bruchdehnung: L_0 = 50 mm, ΔL_Br = 13 mm → A = 26 %', () => expect(dehnung(13, 50)).toBeCloseTo(26, 6));
});

describe('Umwelt (FK S. 409)', () => {
  it('Aluminium: Recycling spart 87,5 % Energie', () => {
    const al = ENERGIE_MET.find((e) => e.w === 'Aluminium')!;
    expect(ersparnis(al.primaer, al.rec)).toBeCloseTo(87.5, 6);
  });
  it('Stahl: 4300 → 1670 kWh', () => { const s = ENERGIE_MET[0]; expect(s.primaer).toBe(4300); expect(s.rec).toBe(1670); });
});

describe('Gefahrstoffe (TB S. 415–419)', () => {
  it('neun Piktogramme GHS01 bis GHS09, Signalwörter wie TB S. 415', () => {
    expect(GHS_CODES).toHaveLength(9);
    expect(GHS.GHS04.wort).toBe('Achtung'); expect(GHS.GHS07.wort).toBe('Achtung'); expect(GHS.GHS09.wort).toBe('Achtung');
    expect(GHS.GHS02.wort).toBe('Gefahr'); expect(GHS.GHS03.erl).toBe('brandfördernd');
  });
  it('Nahe Verwandte sind andere Codes', () => { for (const c of GHS_CODES) { expect(GHS_NAH[c]).not.toContain(c); expect(new Set(GHS_NAH[c]).size).toBe(3); } });
  it('TB S. 419: Acetylen GHS02 + GHS04, Gefahr; Argon nur GHS04, Achtung', () => {
    const ac = STOFFE.find((s) => s.name === 'Acetylen')!, ar = STOFFE.find((s) => s.name === 'Argon')!;
    expect(ac.ghs).toEqual(['GHS02', 'GHS04']); expect(ac.wort).toBe('Gefahr');
    expect(ar.ghs).toEqual(['GHS04']); expect(ar.wort).toBe('Achtung');
  });
  it('H- und P-Sätze: Gruppe aus der ersten Ziffer', () => {
    expect(hGruppe('H225')).toBe('physikalische Gefahr'); expect(hGruppe('H314')).toBe('Gesundheitsgefahr'); expect(hGruppe('H411')).toBe('Umweltgefahr');
    expect(pGruppe('P280')).toBe('Prävention'); expect(pGruppe('P403')).toBe('Aufbewahrung'); expect(pGruppe('P102')).toBe('Allgemein');
  });
});
