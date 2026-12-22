// Fachwörter-Trainer: Qualität der Wortlisten (docs/FACHWOERTER.md).
import { describe, expect, it } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Gruppe } from '../src/faecher/fachwoerter/bau';

const dir = path.join(__dirname, '../src/faecher/fachwoerter');
const dateien = fs.readdirSync(dir).filter((d) => d.endsWith('.ts') && !['bau.ts', 'index.ts'].includes(d));
const norm = (t: string) => t.toLowerCase().replace(/<[^>]+>/g, '').replace(/ß/g, 'ss');
/** Wortstamm: erstes Wort ohne Klammer, ohne Endungen -en/-e/-n/-s/-ung. */
const stamm = (w: string) => norm(w).replace(/\(.*?\)/g, '').trim().split(/[\s,/]+/)[0].replace(/(ung|en|e|n|s)$/, '');

describe('Fachwörter', () => {
  for (const d of dateien) {
    describe(d, async () => {
      const { GRUPPEN } = (await import(path.join(dir, d))) as { GRUPPEN: Gruppe[] };
      it('Gruppen-IDs eindeutig, je mindestens 6 Wörter', () => {
        const ids = GRUPPEN.map((g) => g.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const g of GRUPPEN) {
          expect(g.id, g.id).toMatch(/^[a-z0-9-]+$/);
          expect(g.woerter.length, `${g.id}: Wörter`).toBeGreaterThanOrEqual(6);
        }
      });
      it('kein Wort doppelt im Gebiet', () => {
        const w = GRUPPEN.flatMap((g) => g.woerter.map((x) => norm(x.w)));
        const doppelt = w.filter((x, i) => w.indexOf(x) !== i);
        expect(doppelt).toEqual([]);
      });
      for (const g of GRUPPEN) for (const f of g.woerter) {
        it(`${g.id}: ${f.w}`, () => {
          expect(f.w.trim().length).toBeGreaterThan(1);
          expect(f.q.trim().length, 'Quelle').toBeGreaterThan(2);
          expect(f.e.split(/\s+/).length, 'Bedeutung höchstens 30 Wörter').toBeLessThanOrEqual(30);
          expect(f.e.split(/\s+/).length, 'Bedeutung mindestens 4 Wörter').toBeGreaterThanOrEqual(4);
          const s = stamm(f.w);
          if (s.length >= 4) expect(norm(f.e).includes(s), `Bedeutung verrät das Wort («${s}»)`).toBe(false);
          if (f.s) {
            expect(f.s.split('___').length, 'genau eine Lücke ___').toBe(2);
            if (s.length >= 4) expect(norm(f.s).includes(s), `Satz verrät das Wort («${s}»)`).toBe(false);
          }
          for (const n of f.nah ?? []) expect(norm(n), 'nah ≠ Wort').not.toBe(norm(f.w));
          const gleiche = g.woerter.filter((x) => x !== f && norm(x.e) === norm(f.e));
          expect(gleiche.length, 'Bedeutung doppelt').toBe(0);
        });
      }
    });
  }
});
