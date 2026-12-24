// Eigene Bild-Erklärungen im Prüfungsstil (docs/BILD_ERKLAERUNG.md): genug Schritte, Bild baut sich auf,
// jedes Zahlenresultat kommt in den Schritten vor, keine kaputten Zahlen.
// Nur ein Kapitel prüfen: KAP=dreh npx vitest run tests/erklaerung-eigen.test.ts
import { afterEach, describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { SCHRITTE } from '../src/faecher/schritte';
import { ohneHtml } from '../src/core/formel';
import { parseZahl } from '../src/core/zahl';
import type { Ask } from '../src/core/types';

// Pause, damit Node die gezeichneten Bilder freigibt (Grund: siehe erklaerung.test.ts).
afterEach(() => new Promise<void>((fertig) => setTimeout(fertig, 0)));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const nur = ((globalThis as any).process?.env.KAP as string | undefined)?.split(',');
/** Alle Zahlen eines Texts (Tausender ’ oder ', Komma, Minus). */
const zahlen = (t: string) => (t.replace(/(\d)[\u2009\u00a0 ](?=\d{3}(?!\d))/g, "$1'").match(/[-−]?\d[\d'’]*(?:[.,]\d+)?/g) ?? []).map(parseZahl).filter((x) => !isNaN(x));
/** d = verlangte Nachkommastellen: Dann gilt auch der darauf gerundete Wert (0,43 für 0,425). */
const gleich = (a: number, b: number, d?: number) => Math.abs(Math.abs(a) - Math.abs(b)) <= Math.max(0.011 * Math.abs(b), d === undefined ? 1e-9 : 0.5 * 10 ** -d + 1e-9);

for (const fach of FAECHER) for (const kap of fach.kapitel) {
  const map = SCHRITTE[`${fach.id}/${kap.id}`];
  if (!map || (nur && !nur.includes(kap.id))) continue;
  const da = kap.aufgaben.filter((t) => map[t.id]);
  if (nur) {
    const ohne = kap.aufgaben.filter((t) => !t.erklEigen).map((t) => t.id);
    console.log(`${kap.id}: ${kap.aufgaben.length - ohne.length} von ${kap.aufgaben.length} mit eigenen Schritten. Ohne: ${ohne.join(' ') || '–'}`);
  }
  describe(`Eigene Schritte ${fach.title} › ${kap.title}`, () => {
    it('Kapitel eingetragen', () => expect(map).toBeTruthy());
    for (const t of da) it(`${t.id} im Prüfungsstil`, () => {
      for (let n = 0; n < 8; n++) {
        const p = t.gen();
        const e = t.erklaerung!(p);
        const caps = e.schritte.map((s) => ohneHtml(s.cap));
        const asks = t.asks(p) as Ask[];
        const num = asks.filter((a) => !('kind' in a) || !a.kind || a.kind === 'num') as { k: string; v: number; unit?: string; d?: number }[];
        expect(e.schritte.length, `${t.id}: mindestens ${num.length ? 5 : 3} Schritte`).toBeGreaterThanOrEqual(num.length ? 5 : 3);
        for (const c of caps) {
          expect(c, `${t.id}: kaputte Zahl`).not.toMatch(/NaN|undefined|Infinity|\[object|null/);
          expect(c, `${t.id}: ss statt ß`).not.toContain('ß');
          expect(c.length, `${t.id}: Schritt zu lang, bitte teilen: «${c}»`).toBeLessThanOrEqual(330);
        }
        const alle = zahlen(caps.join(' \n '));
        for (const a of num) expect(alle.some((z) => gleich(z, a.v, a.d)), `${t.id}: Resultat ${a.k} = ${a.v} ${a.unit ?? ''} fehlt in den Schritten`).toBe(true);
        const bilder = e.schritte.map((s) => s.bild?.().innerHTML.replace(/s\d+(?=[A-Za-z])/g, ''));
        expect(bilder.every(Boolean), `${t.id}: jeder Schritt braucht ein Bild`).toBe(true);
        expect(new Set(bilder).size, `${t.id}: Bild muss sich aufbauen (mindestens ${num.length ? 3 : 2} verschiedene)`).toBeGreaterThanOrEqual(num.length ? 3 : 2);
      }
    });
  });
}
