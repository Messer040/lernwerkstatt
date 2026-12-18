// Exakte Zahlenantworten (Anzahl, Zähnezahl, Koordinate, Umwandlung, Normwert): Ein um 1 danebenliegender Wert ist falsch.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { EXAKT } from '../src/faecher/exakt';
import { exaktGanz, isChoice, isRahmen, isSetzen, isPfeile, pruefeZahl } from '../src/core/pruefen';
import { fmt } from '../src/core/zahl';
import type { NumAsk, Task } from '../src/core/types';

const LAEUFE = Number((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.LAEUFE ?? 30);
const istNum = (a: unknown): a is NumAsk => !isChoice(a as never) && !isRahmen(a as never) && !isSetzen(a as never) && !isPfeile(a as never);

describe('exakte Zahlenantworten', () => {
  it('Helfer: 2600 statt 2607 ist falsch, 2607 und 2607,0 richtig', () => {
    const t = exaktGanz({ asks: () => [{ k: 'n', unit: 'Stück', v: 2607 }, { k: 'F', unit: 'N', v: 2607.4 }] } as unknown as Task);
    const [n, F] = t.asks(null) as NumAsk[];
    expect(n.exakt).toBe(true);
    expect(F.exakt).toBeUndefined();
    expect(pruefeZahl('2607', n).ok).toBe(true);
    expect(pruefeZahl('2607,0', n).ok).toBe(true);
    expect(pruefeZahl('2600', n).ok).toBe(false);
    expect(pruefeZahl('2606', n).ok).toBe(false);
    expect(pruefeZahl('2600', F).ok).toBe(true); // ohne exakt: 1,5 %
  });

  it('jeder Eintrag in faecher/exakt.ts zeigt auf eine Zahlenfrage', () => {
    for (const [schluessel, wo] of Object.entries(EXAKT)) {
      const [fid, kid] = schluessel.split('/');
      const kap = FAECHER.find((f) => f.id === fid)?.kapitel.find((k) => k.id === kid);
      expect(kap, schluessel).toBeDefined();
      for (const [id, idx] of Object.entries(wo)) {
        const t = kap!.aufgaben.find((x) => x.id === id);
        expect(t, `${schluessel} ${id}`).toBeDefined();
        const asks = t!.asks(t!.gen());
        for (const i of idx) {
          expect(asks[i] && istNum(asks[i]), `${schluessel} ${id}[${i}]`).toBe(true);
          expect((asks[i] as NumAsk).exakt, `${schluessel} ${id}[${i}]`).toBe(true);
        }
      }
    }
  });

  for (const fach of FAECHER) {
    for (const kap of fach.kapitel) {
      const mitExakt = kap.aufgaben.filter((t) => t.asks(t.gen()).some((a) => istNum(a) && a.exakt));
      if (!mitExakt.length) continue;
      it(`${fach.id}/${kap.id}: Wert ± 1 ist falsch (${mitExakt.length} Aufgaben)`, () => {
        for (const t of mitExakt) {
          for (let n = 0; n < LAEUFE; n++) {
            for (const a of t.asks(t.gen())) {
              if (!istNum(a) || !a.exakt) continue;
              const name = `${t.id} ${a.k} = ${a.v}`;
              expect(pruefeZahl(fmt(a.v, a.d), a).ok, `${name}: Musterlösung`).toBe(true);
              expect(pruefeZahl(String(a.v + 1), a).ok, `${name}: +1`).toBe(false);
              expect(pruefeZahl(String(a.v - 1), a).ok, `${name}: −1`).toBe(false);
            }
          }
        }
      });
    }
  }
});
