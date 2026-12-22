// Physik Druck: schwierige Aufgaben zu Schweredruck (dr41) und Auftrieb (dr42), Paket S6 (22.12.2026).
// «Lösungsbuch» = Resultat steht so im Lösungsbuch zum Arbeitsbuch Physik 2018 (dort meist g = 10 N/kg).
// «gerechnet» = eigene Werte, hier Schritt für Schritt von Hand nachgerechnet (nicht mit den Funktionen der Aufgabe).
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';
import { dichteAusAuftrieb, schichtdruck, volumenAusAuftrieb } from '../src/faecher/physik/druck/schwer-auftrieb';

const kap = FAECHER.find((f) => f.id === 'physik')!.kapitel.find((k) => k.id === 'druck')!;
const t = (id: string): Task => kap.aufgaben.find((x) => x.id === id)!;
const werte = (id: string, p: unknown) => t(id).asks(p).map((a) => (a as { v: number }).v);

describe('Arbeitsbuch Physik S. 62–63: Schweredruck', () => {
  it('62/1 (Lösungsbuch): 252 m Wasser geben 2,52 MPa', () => expect(schichtdruck([[1000, 252]], 10)).toBeCloseTo(2.52e6, 0));
  it('62/4 umgekehrt (Lösungsbuch): 0,7 bar Überdruck entsprechen 7 m Wasser', () => expect(0.7e5 / schichtdruck([[1000, 1]], 10)).toBeCloseTo(7, 6));
  it('62/10 Spundwand, Druck in mittlerer Tiefe (Lösungsbuch): 15 009 Pa, F = 22,5 kN', () => {
    const p = schichtdruck([[1020, 1.5]]);
    expect(p).toBeCloseTo(15009, 0);
    expect((p * 3 * 0.5) / 1000).toBeCloseTo(22.5, 1);
  });
  it('63/11 (Lösungsbuch): 265 hPa, mit 5 % Zuschlag und 970 hPa Luftdruck absolut 1248 hPa', () => {
    const p = schichtdruck([[1060, 2.5]], 10) / 100;
    expect(p).toBeCloseTo(265, 6);
    expect(970 + 1.05 * p).toBeCloseTo(1248, 0);
  });
  it('dr41 (gerechnet): 2,4 m Öl auf 0,8 m Wasser', () => {
    const [pe, pabs, F, h1] = werte('dr41', probeWerte(t('dr41')));
    // Öl 9,81 · 910 · 2,4 = 21425,04 Pa; Wasser 9,81 · 1000 · 0,8 = 7848 Pa
    expect(pe).toBeCloseTo(0.2927304, 6);
    expect(pabs).toBeCloseTo(1.2727304, 6);
    // Mitte: 21425,04 + 9810 · 0,3 = 24368,04 Pa; A = π · 0,2² = 0,1256637 m²
    expect(F).toBeCloseTo(3.06218, 4);
    // 4000 N : 0,1256637 m² = 31830,99 Pa; minus 2943 Pa; durch 8927,1 N/m³
    expect(h1).toBeCloseTo(3.23599, 4);
  });
  it('dr41 rückwärts: Mit der Ölhöhe aus d) wirkt am Deckel genau die zulässige Kraft', () => {
    const p = probeWerte(t('dr41')) as { h1: number; Fz: number };
    expect(werte('dr41', { ...p, h1: werte('dr41', p)[3] })[2]).toBeCloseTo(p.Fz, 9);
  });
});

describe('Arbeitsbuch Physik S. 65: Auftriebskraft', () => {
  it('65/9 (Lösungsbuch): V = 0,088 dm³, Öl 0,91 kg/dm³', () => {
    const V = volumenAusAuftrieb(1.35 - 0.47, 1000, 10);
    expect(V * 1000).toBeCloseTo(0.088, 6);
    expect(dichteAusAuftrieb(1.35 - 0.55, V, 10) / 1000).toBeCloseTo(0.91, 2);
  });
  it('65/10 (Lösungsbuch): Stein 16,15 dm³ und 2,60 kg/dm³, Meerwasser 1,03 kg/dm³', () => {
    const V = volumenAusAuftrieb(420 - 258.5, 1000, 10);
    expect(V * 1000).toBeCloseTo(16.15, 6);
    expect(420 / 10 / (V * 1000)).toBeCloseTo(2.6, 2);
    expect(dichteAusAuftrieb(420 - 253.7, V, 10) / 1000).toBeCloseTo(1.03, 2);
  });
  it('dr42 (gerechnet): Gusseisen 1050 cm³ mit Hohlraum 150 cm³, Flüssigkeit Maschinenöl', () => {
    const p = probeWerte(t('dr42')) as { F1: number; F2: number; F3: number };
    // F_G = 9,81 · 7,25 · 1,05 = 74,679 N; F_A = 9,81 · 1,2 = 11,772 N; in Öl 9,81 · 0,91 · 1,2 = 10,713 N
    expect([p.F1, p.F2, p.F3]).toEqual([74.68, 62.91, 63.97]);
    const [FA, V, VH, rho] = werte('dr42', p);
    expect(FA).toBeCloseTo(11.77, 6);
    expect(V / 1200).toBeCloseTo(1, 3);
    expect(VH / 150).toBeCloseTo(1, 2);
    expect(rho).toBeCloseTo(0.91, 2);
  });
  it('dr42: Die Dichte bei d) passt bei allen Zufallswerten zum genannten Stoff', () => {
    for (let i = 0; i < 60; i++) {
      const p = t('dr42').gen() as { fl: number };
      expect(Math.abs(werte('dr42', p)[3] / [0.91, 0.83, 0.81][p.fl] - 1)).toBeLessThan(0.003);
    }
  });
});
