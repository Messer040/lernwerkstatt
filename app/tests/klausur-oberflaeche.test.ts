// Probeklausur Oberflächenbeschaffenheit: 10 Aufgaben, 30 P, gerechnete Werte und Tabellenwerte gegen TopDesign Kap. 7 und Normen-Auszug S. 87–94.
import { describe, expect, it } from 'vitest';
import { oberflaeche } from '../src/faecher/zeichnung/oberflaeche';
import { RA_VON_N, rechne, spanlos } from '../src/faecher/zeichnung/oberflaeche/klausur';
import { VERFAHREN_NA, flaechen } from '../src/faecher/zeichnung/oberflaeche/klausur-bilder';

type Ask = { k: string; v?: number; opts?: string[]; a?: number; why?: (string | undefined)[] };
const T = oberflaeche.aufgaben.filter((t) => t.karte === 'klausur');
const punkte = (t: string) => Number(/\((\d+) P\)$/.exec(t)?.[1] ?? NaN);
const O = [...Array(4)].map(() => [0, 1, 2, 3]);
const asks = (id: string, p: object) => T.find((t) => t.id === id)!.asks({ o: O, ...p } as never) as Ask[];
const richtig = (a: Ask) => a.opts![a.a!];

describe('Probeklausur Oberflächenbeschaffenheit', () => {
  it('10 Aufgaben obk1 bis obk10, 30 Punkte, Nummern der Reihe nach', () => {
    expect(T.map((t) => t.id)).toEqual([...Array(10)].map((_, i) => `obk${i + 1}`));
    expect(T.reduce((s, t) => s + punkte(t.title), 0)).toBe(30);
    T.forEach((t, i) => expect(t.title.startsWith(`Klausur ${i + 1}: `), t.title).toBe(true));
    expect(oberflaeche.karten.find((c) => c.id === 'klausur')!.title).toContain('(30 P)');
    expect(T.filter((t) => t.draw).length).toBeGreaterThanOrEqual(4);
  });
  it('Punkte = Teilfragen, Antworten verschieden, Begründung bei jeder falschen, keine Normnummern', () => {
    for (const t of T) for (let n = 0; n < 80; n++) {
      const p = t.gen(), A = t.asks(p) as Ask[];
      expect(A.length, t.id).toBe(punkte(t.title));
      for (const a of A) if (a.opts) {
        expect(new Set(a.opts).size, `${t.id} ${a.k}`).toBe(a.opts.length);
        a.opts.forEach((o, j) => { expect(o).not.toMatch(/ISO|DIN/); if (j !== a.a) expect(a.why?.[j], `${t.id} ${a.k}: ${o}`).toBeTruthy(); });
      }
      expect([t.text(p), ...t.tipps(p), ...t.loesung(p)].join(' '), 'ISO 21920 gehört nicht in die Klausur').not.toContain('21920');
    }
  });
});

describe('Bilder', () => {
  it('obk5: jeder Fehler ist eindeutig, nur Ra 1,6 steht zweimal im Bild', () => {
    const t = T.find((x) => x.id === 'obk5')!, werte = [...t.draw!({ nr: [1, 2, 3, 4], o: O } as never).querySelectorAll('text')].map((e) => e.textContent!.replace(/\s+/g, ' ')).filter((x) => x.startsWith('Ra '));
    expect(werte.sort()).toEqual(['Ra 0,8', 'Ra 1,6', 'Ra 1,6', 'Ra 12,5', 'Ra 3,2', 'Ra 6,3']);
  });
  it('Bild-Erklärung beginnt mit einem eigenen Satz, nicht mit dem Aufbau nach Farben', () => {
    for (const t of T.filter((x) => x.draw)) expect(t.erklaerung!(t.gen()).schritte.map((s) => s.cap).join(' '), t.id).not.toMatch(/gelagert oder befestigt|Geschwindigkeit, Arbeit|Welche Grössen sind gegeben/);
  });
});

describe('Werte gegen das Buch', () => {
  it('obk4: Ra ist die Höhe des flächengleichen Rechtecks über Lr (TopDesign S. 116), numerisch nachgerechnet', () => {
    const t = T.find((x) => x.id === 'obk4')!;
    for (let n = 0; n < 60; n++) {
      const p = t.gen() as { h: number[]; v: number[] }, z = [p.h[0], -p.v[0], p.h[1], -p.v[1]];
      const N = 4000; let betrag = 0, summe = 0;
      for (let i = 0; i < N; i++) { const u = ((i + 0.5) / N) * 4, j = Math.floor(u), y = z[j] * (1 - Math.abs(2 * (u - j) - 1)); betrag += Math.abs(y) / N; summe += y / N; }
      const w = rechne(p.h, p.v);
      expect(summe, 'Mittellinie teilt die Flächen gleich').toBeCloseTo(0, 6);
      expect(w.ra).toBeCloseTo(betrag, 3);
      expect(w.rz).toBe(Math.max(...z) - Math.min(...z));
      expect(w.ra > 2 && w.ra <= 10, 'Lr 2,5 mm gilt für Ra über 2 bis 10 µm (NA Tab. 93/1: Ra 3,2)').toBe(true);
    }
  });
  it('obk4: Spitzen 8 und 4, Täler 5 und 7: Rz 15, A 7500, Ra 3', () => {
    const a = asks('obk4', { h: [8, 4], v: [5, 7] });
    expect(a.slice(0, 3).map((x) => x.v)).toEqual([15, 7500, 3]);
    expect(richtig(a[3])).toMatch(/^gut/);
    expect(richtig(asks('obk4', { h: [9, 4], v: [5, 8] })[3])).toMatch(/^Ausschuss/);
  });
  it('N-Klassen wie TopDesign S. 116', () => expect(RA_VON_N).toEqual({ 3: 0.1, 4: 0.2, 5: 0.4, 6: 0.8, 7: 1.6, 8: 3.2 }));
  it('obk9: N8 auf Ra 0,4 ist 8-mal feiner', () => expect(asks('obk9', { n: [8, 5] }).map((x) => x.v)).toEqual([3.2, 8]));
  it('obk8: Tabelle 94/1 (Normen-Auszug S. 94), normal von/bis und fein', () => {
    expect(VERFAHREN_NA.map((v) => [v.n, v.von, v.bis, v.fein])).toEqual([
      ['Druckgiessen', 25, 3.2, 1.6], ['Strangpressen', 6.3, 1.6, 0.8], ['Kaltwalzen', 3.2, 1.6, 0.8], ['Ziehen (kalt)', 3.2, 0.8, 0.4],
      ['Umfangfräsen', 6.3, 1.6, 0.8], ['Rund-Längsschleifen', 1.6, 0.4, 0.1], ['Honen', 0.8, 0.2, 0.1], ['Läppen', 0.2, 0.1, 0.05]]);
    expect([3.2, 1.6, 0.8].map((r) => spanlos(r).length)).toEqual([4, 3, 1]);
  });
  it('obk7: L hat 8 Flächen, T und U haben 10', () => expect((['L', 'T', 'U'] as const).map(flaechen)).toEqual([8, 10, 10]));
  it('obk6: Langloch waagrecht gibt ⊥ in der Seitenansicht, senkrecht gibt = (TopDesign S. 118)', () => {
    expect(richtig(asks('obk6', { w: true, r: [0.8, 0.4], s: 50 })[0])).toBe('⊥');
    expect(richtig(asks('obk6', { w: false, r: [0.8, 0.4], s: 50 })[0])).toBe('=');
  });
  it('obk3: Bereich Ra 0,8 bis 3,2: 0,4 zu glatt, 2 gut, 4 zu rau (TopDesign S. 117)', () => {
    const u = [0.4, 2, 4].map((x, lage) => richtig(asks('obk3', { oben: 3.2, unten: 0.8, lage, x, verf: 'gefräst', y: 5, frei: 12.5, z: 9 })[0]));
    expect(u[0]).toContain('zu glatt'); expect(u[1]).toMatch(/^gut/); expect(u[2]).toContain('zu rau');
    for (let n = 0; n < 60; n++) {
      const p = T.find((t) => t.id === 'obk3')!.gen() as { x: number; oben: number; unten: number; lage: number };
      expect(p.x < p.unten ? 0 : p.x > p.oben ? 2 : 1).toBe(p.lage);
    }
  });
});
