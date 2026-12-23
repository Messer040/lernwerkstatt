// Buchwerte zum Paket «Vorrichtung mit Spannhebel»: Abmasse nach NA Tab. 106/1, 107/1 und TB S. 108–111, dazu die Geometrie des Spannhebels.
import { describe, expect, it } from 'vitest';
import * as V from '../src/faecher/zeichnung/musterzeichnungen/vorrichtung';
import * as B from '../src/faecher/zeichnung/musterzeichnungen/vorrichtung-bilder';
import { abmass } from '../src/faecher/zeichnung/zeichnungen-lesen/daten';

describe('Musterzeichnungen: Vorrichtung', () => {
  it('Abmasse stimmen mit der gemeinsamen Tabelle', () => {
    const [g, , a] = V.FAELLE;
    expect(g.W).toEqual(abmass(10, 'm6')); expect(a.W).toEqual(abmass(16, 'm6')); expect(g.F).toEqual(abmass(10, 'P9'));
  });
  it('Vorlage S. 530: Stift 8 m6 in P9 und E7, Stift 12 m6 in N7 und E9 (gleiche Nennmassbereiche)', () => {
    const [g, , a] = V.FAELLE;
    expect(V.spiel(g.F, g.W)).toEqual([-21, -66]); expect(V.spiel(g.Lo, g.W)).toEqual([34, 10]);
    expect(V.spiel(a.F, a.W)).toEqual([-12, -41]); expect(V.spiel(a.Lo, a.W)).toEqual([68, 14]);
  });
  it('Lasche h11: TB S. 111; Vorlage 6 h11 im Schlitz 6 +0,2/+0,1: Spiel 0,1 bis 0,275 mm', () => {
    expect(0.2 - V.H11[6]).toBeCloseTo(0.275, 9); expect(V.H11[8]).toBe(-0.09); expect(V.H11[12]).toBe(-0.11);
  });
  it('Stücke: 7 Eigenteile, 6 Zylinderstifte, 12 Normteile', () => {
    const norm = V.POSITIONEN.filter(([, t]) => /ISO|DIN/.test(t)), n = (x: [string, string][]) => x.reduce((s, [m]) => s + Number(m), 0);
    expect(V.POSITIONEN.length - norm.length).toBe(7); expect(n(norm)).toBe(12); expect(n(V.POSITIONEN.filter(([, t]) => t.startsWith('Zyl-Sti')))).toBe(6);
  });
  it('Spannhebel: Weg bei 30°, Hebelarm, Lage am Anschlag 1,5 mm unter der Achse', () => {
    expect(V.hub(30).b).toBeCloseTo(24.62, 2); expect(V.hub(30).s).toBeCloseTo(6.08, 2);
    expect(V.wirksam(30)).toBe(20.4);
    expect(B.lage(B.ZU).P[1]).toBeCloseTo(-1.5, 6);
    // Arbeit: kleine Drehung am Griff = Kraft in der Lasche mal Weg des Bolzens (F_B = F_L · cos β)
    const w = 20, d = 0.001, b = (B.lage(w).b * Math.PI) / 180, dx = B.lage(w - d).G[0] - B.lage(w + d).G[0];
    expect(dx / ((2 * d * Math.PI) / 180) * Math.cos(0)).toBeCloseTo((25 * Math.sin((w * Math.PI) / 180 + b)) / Math.cos(b), 3);
  });
  it('Anschlag: Das Gelenk bleibt mit Toleranz unter der Achse, 2 mm mehr liegt darüber', () => {
    for (const q of V.ANSCHLAG) { const e = q.A - q.h / 2 - q.s; expect(e - 0.1).toBeGreaterThan(0); expect(e).toBeLessThan(2); }
  });
  it('Ausbau: Bolzen 82 mm, links 71 mm frei', () => {
    expect(B.M.bolzen + 10).toBe(V.DEMO.bolzen); expect(B.M.B - 114).toBe(V.DEMO.frei);
    expect(B.M.achse - B.M.stift - 0.1).toBeGreaterThan(20 / 2); // Bolzen ⌀20 geht über den Anschlagstift
  });
});
