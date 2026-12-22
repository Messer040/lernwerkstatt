// «Lager im Schnitt: Training», Teil B (la89–la93): Tabellenwerte, Rechnung und Aufbau der Antworten.
import { describe, expect, it } from 'vitest';
import { isChoice } from '../src/core/pruefen';
import { mutterWeg, mutterWinkel, NUTMUTTER, TRAINING_B } from '../src/faecher/maschinen/lagerarten/training-b';

describe('Lager-Training Teil B', () => {
  it('TB S. 278: Nutmuttern KM5–KM10 mit P = 1,5, KM11–KM14 mit P = 2, d = Nummer · 5', () => {
    for (const m of NUTMUTTER) {
      expect(m.d).toBe(m.nr * 5);
      expect(m.P).toBe(m.nr <= 10 ? 1.5 : 2);
    }
  });
  it('Nutmutter: eine Umdrehung = P, 30° bei P = 1,5 → 0,125 mm und zurück', () => {
    expect(mutterWeg(1.5, 360)).toBe(1.5);
    expect(mutterWeg(1.5, 30)).toBeCloseTo(0.125, 6);
    expect(mutterWinkel(1.5, 0.125)).toBeCloseTo(30, 6);
  });
  it('die richtige Antwort ist nie auffällig länger als alle falschen, keine Normnummern in Antworten', () => {
    for (const t of TRAINING_B) for (let n = 0; n < 200; n++) for (const a of t.asks(t.gen())) {
      if (!isChoice(a)) continue;
      if (t.id === 'la90' && a.k.startsWith('Stelle')) continue; // vier Stellen, überall dieselben vier Teile: Länge verrät nichts
      expect(a.opts.join(' '), t.id).not.toMatch(/\b(DIN|ISO|EN)\b/);
      const falsch = Math.max(...a.opts.filter((_, i) => i !== a.a).map((o) => o.length));
      expect(a.opts[a.a].length - falsch, `${t.id} ${a.k}: ${a.opts[a.a]}`).toBeLessThanOrEqual(12);
    }
  });
  it('erklärt jede falsche Antwort', () => {
    for (const t of TRAINING_B) for (let n = 0; n < 100; n++) for (const a of t.asks(t.gen())) {
      if (isChoice(a)) a.opts.forEach((o, i) => { if (i !== a.a) expect(a.why?.[i], `${t.id}: ${o}`).toBeTruthy(); });
    }
  });
});
