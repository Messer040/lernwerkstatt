// Spezifischer Widerstand von Kupfer: gerechnet wird mit dem Tabellenbuch-Wert 0,0179 Ω · mm²/m (Stoffwerte, S. 124).
// 0,0178 (Rechenbuch) darf nur stehen, wenn daneben steht, dass es ein Buchwert ist.
import { describe, expect, it } from 'vitest';
import { grundgroessen } from '../src/faecher/elektro/grundgroessen';
import { MAT } from '../src/faecher/elektro/grundgroessen/bilder';
import { RHO_CU, RHO_TB } from '../src/faecher/elektro/grundgroessen/stoffwerte';
import { SW } from '../src/faecher/werkstoff/grundlagen/daten';

const auf = (id: string) => grundgroessen.aufgaben.find((t) => t.id === id)!;
const werte = (id: string, p: unknown) => (auf(id).asks(p as never) as { v?: number }[]).map((a) => a.v);
/** Text, Tipps, Lösung und Bild-Erklärung einer Aufgabe. */
const worte = (id: string, p: never) => {
  const t = auf(id), e = t.erklaerung?.(p);
  return [t.text(p), ...(t.tipps?.(p) ?? []), ...(t.loesung?.(p) ?? []), ...(e && 'schritte' in e ? e.schritte.map((s) => s.cap) : [])].join(' ');
};

describe('ρ Kupfer nach Tabellenbuch', () => {
  it('ein Wert für alle: Elektro, Bilder, Werkstoffkunde', () => {
    expect(RHO_TB.Cu).toBe(0.0179);
    expect(RHO_CU).toBe('0,0179');
    expect(MAT.Cu.rho).toBe(RHO_TB.Cu);
    expect(MAT.Al.rho).toBe(RHO_TB.Al);
    expect(SW.Cu.r20).toBe(RHO_TB.Cu);
    expect(SW.Al.r20).toBe(RHO_TB.Al);
  });

  // Erwartete Zahlen von Hand gerechnet, nicht aus dem Code
  it('g10: 100 m, d = 1 mm → 2,279 Ω', () => expect(werte('g10', { l: 100, d: 1 })[1]).toBeCloseTo(2.2791, 3));
  it('g11: 1,8 Ω, 1,5 mm² → 150,8 m', () => expect(werte('g11', { r: 1.8, a: 1.5 })[0]).toBeCloseTo(150.84, 2));
  it('g14: 40 m, d = 2 mm → 0,228 Ω', () => expect(werte('g14', { l: 40, d: 2, p1: 0 })[1]).toBeCloseTo(0.2279, 4));
  it('g15: 25 m, 1,5 mm², 10 A → 0,597 Ω und 5,97 V', () => {
    const [R, dU] = werte('g15', { l: 25, a: 1.5, i: 10 });
    expect(R).toBeCloseTo(0.5967, 4);
    expect(dU).toBeCloseTo(5.967, 3);
  });
  it('g16: 10 mm² Kupfer → 15,64 mm² Aluminium', () => expect(werte('g16', { a: 10 })[0]).toBeCloseTo(15.642, 3));
  it('g29: 35 m, 1,5 mm², 9 A an 230 V → 0,418 Ω, 7,52 V, 222,5 V', () => {
    const [R, Ua, Uv] = werte('g29', { L: 35, A: 1.5, I: 9, U: 230 });
    expect(R).toBeCloseTo(0.4177, 4);
    expect(Ua).toBeCloseTo(7.518, 3);
    expect(Uv).toBeCloseTo(222.48, 2);
  });
  it('Texte und Lösungen nennen den gleichen Wert', () => {
    for (const id of ['g10', 'g11', 'g14', 'g15', 'g16', 'g17', 'g29']) {
      for (let i = 0; i < 20; i++) {
        const w = worte(id, auf(id).gen() as never);
        expect(w, id).toContain('0,0179');
        expect(w, id).not.toMatch(/0,0178|\b1,78\b/);
      }
    }
  });
});

// ---------- Wächter: keine ungekennzeichneten alten Werte im Quelltext ----------
const QUELLEN = (import.meta as unknown as { glob: (m: string, o: object) => Record<string, string> })
  .glob('../src/**/*.ts', { query: '?raw', import: 'default', eager: true });
/** 0,0178 oder γ = 56 m/(Ω · mm²) (= 1 : 0,0178 gerundet). */
const ALT = /0[.,]0178|\b56(?:[.,]\d+)?\s*m\s*\/\s*\(\s*Ω/g;
const HERKUNFT = /Rechenbuch|Buchwert|\bRB\b/;
/** Stellen, bei denen die Herkunft nicht direkt daneben steht (30 Zeichen vor- oder nachher). */
const ohneHerkunft = (text: string) => [...text.matchAll(ALT)]
  .filter((m) => !HERKUNFT.test(text.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30)))
  .map((m) => m[0]);

describe('Wächter für den alten Kupferwert', () => {
  it('erkennt ungekennzeichnete Werte', () => {
    expect(ohneHerkunft('ρ = 0,0178 Ω · mm²/m')).toHaveLength(1);
    expect(ohneHerkunft('const RHO = 0.0178;')).toHaveLength(1);
    expect(ohneHerkunft('Kupfer: γ = 56 m/(Ω · mm²)')).toHaveLength(1);
    expect(ohneHerkunft('ρ = 0,0178 Ω · mm²/m (Rechenbuch)')).toHaveLength(0);
  });
  it('kein ungekennzeichneter Wert in app/src', () => {
    expect(Object.keys(QUELLEN).length).toBeGreaterThan(100);
    const funde = Object.entries(QUELLEN).flatMap(([f, text]) => ohneHerkunft(text).map((x) => `${f}: ${x}`));
    expect(funde, 'Tabellenbuch-Wert RHO_TB nehmen oder als Buchwert (Rechenbuch) kennzeichnen').toEqual([]);
  });
});
