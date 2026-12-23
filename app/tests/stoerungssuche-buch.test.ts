// Störungssuche: Buchwerte aus dem Automatiker-Lehrgang S. 115–122 nachgerechnet, Messwerte in sich stimmig.
import { describe, expect, it } from 'vitest';
import { iK, rKabel, windung } from '../src/faecher/steuerung/stoerungssuche/rechnen';
import { spannungen } from '../src/faecher/steuerung/stoerungssuche/bilder';
import { ohmwerte, parallel, rSoll } from '../src/faecher/steuerung/stoerungssuche/pruefen';
import { schlecht } from '../src/faecher/steuerung/stoerungssuche/messen';
import { stoerungssuche } from '../src/faecher/steuerung/stoerungssuche';
import { pruefeSchaltplan } from '../src/core/schaltplan';
import type { NumAsk, SchaltplanAsk } from '../src/core/types';

const auf = (id: string) => stoerungssuche.aufgaben.find((t) => t.id === id)!;
const zahlen = (id: string, p: unknown) => (auf(id).asks(p) as NumAsk[]).filter((a) => !a.kind).map((a) => a.v);
const o = [[0, 1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4]];

describe('Störungssuche: Buchwerte', () => {
  it('S. 115 Bleiakku: 12 V, 600 A entsprechen 20 mΩ', () => {
    expect(iK(12, 0.02)).toBeCloseTo(600, 6);
    expect(zahlen('sb6', { U: 12, Ri: 20, RL: 15, RU: 5, o })[1]).toBeCloseTo(300, 6);
  });
  it('S. 115 Steckdose: Mit 50 m Kabel bleibt der Strom unter 200 A', () => {
    expect(rKabel(50, 1.5)).toBeCloseTo(1.1933, 4);
    expect(iK(230, 0.46, rKabel(50, 1.5))).toBeCloseTo(139.1, 1);
  });
  it('S. 117 Aufgabe 9 richtig: 48 Ω, 33,78 Ω, 0,711 A, am Fehlerort 0,80 W (Buch: 17,3 W, falsch)', () => {
    const w = windung(24, 0.5, 1 / 3, 2);
    expect(w.R).toBeCloseTo(48, 9); expect(w.heil).toBeCloseTo(32, 9); expect(w.par).toBeCloseTo(16 * 2 / 18, 9);
    expect(w.Rges).toBeCloseTo(33.778, 3); expect(w.I).toBeCloseTo(0.7105, 4); expect(w.UK).toBeCloseTo(1.263, 3); expect(w.PK).toBeCloseTo(0.798, 3);
    // Leistungsbilanz: heiler Teil + überbrückter Teil + Fehlerstelle = Quelle
    expect(w.I ** 2 * w.heil + w.UK ** 2 / w.kurz + w.PK).toBeCloseTo(w.P, 9);
    expect(w.P).toBeCloseTo(17.05, 2);
  });
  it('S. 117 satter Windungsschluss, ein Drittel: 32 Ω, 0,75 A, 18 W', () => {
    const w = windung(24, 0.5, 1 / 3);
    expect(w.Rges).toBeCloseTo(32, 9); expect(w.I).toBeCloseTo(0.75, 9); expect(w.P).toBeCloseTo(18, 9);
  });
  it('S. 122 Spannungsverfolgung: letzter Punkt mit 24 V liegt vor dem Unterbruch', () => {
    expect(spannungen(null)).toEqual([24, 24, 24, 24, 0]);
    expect(spannungen(0)).toEqual([0, 0, 0, 0, 0]); expect(spannungen(2)).toEqual([24, 24, 0, 0, 0]);
    expect(spannungen(4)).toEqual(spannungen(null)); expect(spannungen(5)).toEqual([24, 24, 24, 24, 24]);
  });
  it('S. 124 Kurzschluss bei B: ∞, 0 Ω, Spule', () => expect(ohmwerte(1, 480)).toEqual(['∞', '0 Ω', '480 Ω']));
  it('Schlechter Kontakt: Spannungen und Widerstände ergeben 24 V', () => {
    const w = schlecht(24, 4, 400);
    expect(w.Us).toBe(20); expect(w.I).toBeCloseTo(0.05, 9); expect(w.RK).toBeCloseTo(80, 9); expect(w.I * (400 + w.RK)).toBeCloseTo(24, 9);
  });
  it('Spule 24 V / 1,2 W: 480 Ω; parallel zu 120 Ω: 96 Ω', () => { expect(rSoll({ U: 24, P: 1.2 })).toBeCloseTo(480, 9); expect(parallel(480, 120)).toBeCloseTo(96, 9); });
  it('sb13: vertauschte Spitzen und falscher Punkt geben eine eigene Meldung', () => {
    const a = auf('sb13').asks({ i: 0, o })[0] as SchaltplanAsk;
    expect(pruefeSchaltplan([['V', 'D'], ['COM', 'E']], {}, a).ok).toBe(true);
    const v = pruefeSchaltplan([['V', 'E'], ['COM', 'D']], {}, a), x = pruefeSchaltplan([['V', 'A'], ['COM', 'E']], {}, a);
    expect(v.ok).toBe(false); expect(v.msg).toMatch(/vertauscht/); expect(x.ok).toBe(false); expect(x.msg).toMatch(/zwischen A und E/);
  });
  it('Antworten verschieden, jede falsche mit Begründung', () => {
    for (const t of stoerungssuche.aufgaben) for (let i = 0; i < 40; i++) for (const q of t.asks(t.gen())) if (q.kind === 'choice') {
      expect(new Set(q.opts).size, t.id).toBe(q.opts.length);
      q.opts.forEach((_, j) => { if (j !== q.a) expect(q.why?.[j], `${t.id} ${q.k}: ${q.opts[j]}`).toBeTruthy(); });
    }
  });
});
