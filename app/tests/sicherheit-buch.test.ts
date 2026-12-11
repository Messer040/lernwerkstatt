// Elektrische Sicherheit: Rechnungen und Tabellenwerte an Buchangaben geprüft
// (Fachkunde Metall S. 502–505, Tabellenbuch Metall S. 465–466).
import { describe, expect, it } from 'vitest';
import { IP1, IP2, AUFGABEN, beruehrung, differenz, gefaehrlich, koerperstrom, strom } from '../src/faecher/elektro/sicherheit/aufgaben';
import { KENNFARBE } from '../src/faecher/elektro/sicherheit/bilder';

describe('Strom und Mensch (Fachkunde S. 503)', () => {
  it('Grenzen 50 V und 50 mA passen mit R_K = 1000 Ω zusammen', () => {
    expect(koerperstrom(50, 1000)).toBeCloseTo(50, 10);
    expect(gefaehrlich(50)).toBe(false);
    expect(gefaehrlich(koerperstrom(230, 1000))).toBe(true);
    expect(koerperstrom(230, 1000)).toBeCloseTo(230, 10);
  });
  it('Schutzleiter: 40 A über 0,5 Ω gibt 20 V und 20 mA', () => {
    expect(beruehrung(40, 0.5)).toBeCloseTo(20, 10);
    expect(koerperstrom(beruehrung(40, 0.5), 1000)).toBeCloseTo(20, 10);
  });
});

describe('FI und Sicherung', () => {
  it('Differenzstrom ohne Rundungsfehler', () => {
    expect(differenz(6.5, 6.47)).toBe(30);
    expect(differenz(10, 9.995)).toBe(5);
    expect(differenz(4, 4)).toBe(0);
  });
  it('Wasserkocher 2000 W und Toaster 900 W an 230 V: 12,6 A', () => {
    expect(strom([2000, 900])).toBeCloseTo(12.61, 2);
  });
});

describe('Tabellen nach Buch', () => {
  it('Kennfarben Tabellenbuch S. 465', () => {
    expect(KENNFARBE.map((k) => `${k.In} ${k.farbe}`)).toEqual(['10 rot', '16 grau', '20 blau', '25 gelb', '35 schwarz', '50 weiss']);
  });
  it('IP44 = über 1 mm und Spritzwasser (Beispiel Fachkunde S. 505)', () => {
    expect(IP1).toHaveLength(7);
    expect(IP2).toHaveLength(9);
    expect(IP1[4]).toBe('Fremdkörper über 1 mm');
    expect(IP2[4]).toBe('Spritzwasser aus allen Richtungen');
    expect(IP1[5]).toBe('staubgeschützt');
    expect(IP1[6]).toBe('staubdicht');
    expect(IP2[8]).toBe('dauerndes Untertauchen');
  });
});

describe('Antwortregeln', () => {
  it('keine Normnummer in Antworten, Antworten etwa gleich lang', () => {
    for (const t of AUFGABEN) {
      for (let n = 0; n < 30; n++) {
        const p = t.gen();
        for (const a of t.asks(p)) {
          if (a.kind !== 'choice') continue;
          for (const o of a.opts) expect(o, `${t.id}`).not.toMatch(/DIN|ISO|IEC|VDE \d/);
          const L = a.opts.map((o) => o.length);
          expect(Math.max(...L) / Math.min(...L), `${t.id}: ${a.opts.join(' | ')}`).toBeLessThan(3.2);
          expect(a.opts[a.a].length, `${t.id}: richtige Antwort ist die längste mit Abstand`).toBeLessThanOrEqual(Math.max(...a.opts.filter((_, i) => i !== a.a).map((o) => o.length)) + 12);
        }
      }
    }
  });
});
