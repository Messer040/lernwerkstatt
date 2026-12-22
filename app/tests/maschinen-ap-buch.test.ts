// Abgleich Arbeitsbuch Physik 2018, S. 51–58 (22.12.2026): m53–m57 und u52–u54 gegen das Lösungsbuch.
// Das Lösungsbuch rechnet meist mit g = 10 N/kg; dafür wird die Masse mit 10 : 9,81 angepasst.
import { describe, expect, it } from 'vitest';
import { probeWerte } from '../src/core/erst';
import type { Task } from '../src/core/types';
import { ARBEITSBUCH as M } from '../src/faecher/physik/einfache-maschinen/arbeitsbuch';
import { ARBEITSBUCH as U } from '../src/faecher/maschinen/uebersetzung/arbeitsbuch';

const t = (id: string): Task => [...M, ...U].find((x) => x.id === id)!;
const p0: Record<string, any> = Object.fromEntries([...M, ...U].map((x) => [x.id, probeWerte(x)]));
const wert = (id: string, i: number, p: unknown = p0[id]) => (t(id).asks(p)[i] as { v: number }).v;
const wahl = (id: string, i: number, p: unknown = p0[id]) => { const a = t(id).asks(p)[i] as { opts: string[]; a: number }; return a.opts[a.a]; };
const nah = (ist: number, soll: number, rel = 0.005) => expect(Math.abs(ist - soll) / Math.abs(soll), `${ist} statt ${soll}`).toBeLessThan(rel);
const G10 = 10 / 9.81;

describe('Arbeitsbuch Physik: schiefe Ebene, Schraubenflaschenzug', () => {
  it('m53 52/5: α = 19,47°, F_Z = 2,414 kN, W = 7,242 kJ, W_R = 4,243 kJ', () => {
    const p = { ...p0.m53, m: 300 * G10 };
    [19.47, 2.414, 7.242, 4.243].forEach((x, i) => nah(wert('m53', i, p), x, 0.001));
    nah(wert('m53', 1), 2.368, 0.001); // mit g = 9,81 selbst gerechnet
  });
  it('m53 52/6: 21,1°, 1,25 kN, 3,125 kJ, 0,875 kJ', () => {
    const p = { m: 250 * G10, s: 2.5, h: 0.9, mu: 0.15 };
    [21.1, 1.25, 3.125, 0.875].forEach((x, i) => nah(wert('m53', i, p), x));
  });
  it('m54 53/18: μ = 0,030, P_Z = 150,7 kW', () => {
    nah(wert('m54', 2), 0.03);
    nah(wert('m54', 3), 150.7, 0.001);
  });
  it('m54 53/12: F_H = 3,139 kN, F_R = 1,361 kN, μ = 0,0303', () => {
    const p = { m: 45000 / 9.81, v: 54, al: 4, FZ: 4.5, l: 800 };
    [3.139, 1.361, 0.0303].forEach((x, i) => nah(wert('m54', i, p), x));
  });
  it('m55 53/17: Zustand je nach F_R und F_H; e) arctan 0,55 = 28,8°', () => {
    expect([1, 2, 3].map((i) => wahl('m55', i))).toEqual(['rutscht von selbst los', 'rutscht von selbst los', 'bleibt liegen, gleitet nach einem Stoss weiter']);
    expect(wahl('m55', 1, { ...p0.m55, al: 11 })).toMatch(/gleitet nach einem Stoss weiter/);
    expect(wahl('m55', 2, { ...p0.m55, al: 11 })).toMatch(/stoppt/);
    nah(wert('m55', 4), 28.81, 0.001);
  });
  it('m56 51/15 und 51/17: W = F_G · h; α = 8,11°, F_H = 14,1 % von F_G', () => {
    expect(wahl('m56', 2)).toBe('F_G · h');
    nah(wert('m56', 3), 8.11, 0.001);
    nah(wert('m56', 4), 14.1, 0.002);
  });
  it('m57 57/9: F_1 = 143,9 N; Beispiel S. 57: 200 N. Goldene Regel stimmt', () => {
    nah(wert('m57', 0), 143.94, 0.001);
    nah(wert('m57', 0, { ...p0.m57, F2: 14.4, d1: 160, d2: 80, z2: 18 }), 200, 1e-6);
    nah(wert('m57', 0) * wert('m57', 1), 12500 * p0.m57.h, 1e-9);
  });
});

describe('Arbeitsbuch Physik: Winkelschleifer und Velo', () => {
  it('u52 58/6: n_2 = 2820/min, i = 8,14, n_1 = 23 000/min', () => [2820, 8.14, 23000].forEach((x, i) => nah(wert('u52', i), x)));
  it('u53 58/7: i = 0,60, n_2 = 2,22/s, v = 16,3 km/h', () => {
    nah(wert('u53', 1), 0.6);
    nah(wert('u53', 2) / 60, 2.22);
    nah(wert('u53', 3), 16.3);
  });
  it('u54 58/8: n_2 = 2,27/s, i = 0,80, Kurbel 1,82/s und 0,83/s', () => {
    nah(wert('u54', 1) / 60, 2.27);
    nah(wert('u54', 2), 0.8);
    nah(wert('u54', 3) / 60, 1.82);
    nah(wert('u54', 4) / 60, 0.83);
  });
});
