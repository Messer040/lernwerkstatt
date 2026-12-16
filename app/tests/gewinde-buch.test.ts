// Gewinde (P20): Buchwerte aus Normen-Auszug und Tabellenbuch nachgerechnet.
import { describe, expect, it } from 'vitest';
import { AUFGABEN_NA } from '../src/faecher/zeichnung/gewinde/aufgaben-na';
import { AUFGABEN_SCHULE } from '../src/faecher/zeichnung/gewinde/aufgaben-schule';
import { AUSLAUF_TB, FEIN_NA, FREISTICH_TB, REGEL_TB, einschraub, freistichAussen, freistichInnen, freistichText, linienAbstand } from '../src/faecher/zeichnung/gewinde/daten';

describe('Kernloch (NA Tab. 234/1, TB S. 214)', () => {
  it('Feingewinde: D_B = d − P (Fussnote NA)', () => {
    for (const [d, P, db] of FEIN_NA) expect(db).toBeCloseTo(d - P, 6);
  });
  it('Regelgewinde: Tabellenbohrer ≈ d − P, höchstens 0,05 mm daneben', () => {
    for (const [d, r] of Object.entries(REGEL_TB)) expect(Math.abs(Number(d) - r.P - r.bohrer)).toBeLessThanOrEqual(0.05 + 1e-9);
  });
  it('Buchbeispiele: M10 → 8,5, M8 → 6,8, M12 → 10,2; SW M20 = 30', () => {
    expect(REGEL_TB[10].bohrer).toBe(8.5);
    expect(REGEL_TB[8].bohrer).toBe(6.8);
    expect(REGEL_TB[12].bohrer).toBe(10.2);
    expect(REGEL_TB[20].sw).toBe(30);
  });
  it('Steigungen Regel- und Freistichtabelle stimmen überein', () => {
    for (const [d, f] of Object.entries(FREISTICH_TB)) expect(REGEL_TB[Number(d)].P).toBe(f.P);
  });
});

describe('Gewindefreistich DIN 76-1 (TB S. 90)', () => {
  it('M16 aussen wie Klausur Bemassung und TB S. 121: ⌀13 h13×4,5×R1', () => {
    expect(freistichAussen(16)).toEqual({ dg: 13, g: 4.5, r: 1 });
    expect(freistichText(16, 'aussen')).toBe('⌀13 h13×4,5×R1');
  });
  it('M16 innen Form C: ⌀16,5 H13×8×R1', () => {
    expect(freistichInnen(16)).toEqual({ dg: 16.5, g: 8, r: 1 });
    expect(freistichText(16, 'innen')).toBe('⌀16,5 H13×8×R1');
  });
  it('Freistich aussen kleiner als der Kern, innen grösser als d', () => {
    for (const d of Object.keys(FREISTICH_TB).map(Number)) {
      expect(freistichAussen(d).dg).toBeLessThan(d - 1.2269 * REGEL_TB[d].P); // d3 nach TB S. 214
      expect(freistichInnen(d).dg).toBeGreaterThan(d);
    }
  });
  it('M20: ⌀16,4 h13×5,6×R1,2', () => {
    expect(freistichText(20, 'aussen')).toBe('⌀16,4 h13×5,6×R1,2');
  });
});

describe('Linienabstand (NA S. 82, 2.6.1.1.3)', () => {
  it('M10, Linie 0,5 mm: 1 mm', () => {
    expect(linienAbstand(10, 0.5)).toEqual({ empf: 1, min: 1, zeichnen: 1 });
  });
  it('M6, Linie 0,5 mm: d/10 = 0,6 zu klein → 1 mm', () => {
    expect(linienAbstand(6, 0.5).zeichnen).toBe(1);
  });
  it('M20, Linie 0,7 mm: 2 mm; bei dünner Linie gilt 0,7 mm als Minimum', () => {
    expect(linienAbstand(20, 0.7).zeichnen).toBe(2);
    expect(linienAbstand(4, 0.3).min).toBe(0.7);
  });
});

describe('Auswahlantworten gw24–gw34 (Kontrolle 11.12.)', () => {
  it('gw26: jedes Thema genau einmal, sonst verrät das Gegenstück die Antwort', () => {
    const t = AUFGABEN_NA.find((x) => x.id === 'gw26')!;
    for (let n = 0; n < 300; n++) {
      const p = t.gen();
      const themen = p.s.map((x: { t: string }) => x.t.split(' ').slice(0, 2).join(' '));
      expect(new Set(themen).size).toBe(4);
    }
  });
  it('Antworten gleich lang (höchstens Faktor 1,35), richtige an wechselnden Stellen', () => {
    for (const t of AUFGABEN_NA.filter((x) => !['gw26', 'gw28', 'gw34'].includes(x.id))) {
      const stellen = new Set<number>();
      for (let n = 0; n < 200; n++) {
        for (const a of t.asks(t.gen())) {
          if (!('kind' in a) || a.kind !== 'choice') continue;
          const L = a.opts.map((o) => o.length);
          expect(Math.max(...L) / Math.min(...L), `${t.id}: ${a.opts.join(' | ')}`).toBeLessThanOrEqual(1.35);
          expect(a.opts.join(' '), `${t.id}: keine Normnummer in den Antworten`).not.toMatch(/ISO|DIN/);
          stellen.add(a.a);
        }
      }
      if (stellen.size) expect(stellen.size, t.id).toBeGreaterThanOrEqual(3);
    }
  });
});

// ---- P57: Machine World 2.1 (Gewinde-Grundlagen), Werte nach TB S. 212–216 und NA S. 234–237
import { FEIN_MASSE, REGEL_MASSE, ROHR_G, gangzahl, gewindeMasse, steigungAusZoll, steigungsWinkel } from '../src/faecher/zeichnung/gewinde/daten';
import { AUFGABEN_MW } from '../src/faecher/zeichnung/gewinde/aufgaben-mw';
import { WINKEL } from '../src/faecher/zeichnung/gewinde/bilder-mw';

describe('Machine World 2.1: Gewindemasse und Gewindearten', () => {
  it('Formeln TB S. 214 treffen die Tabellenwerte (±0,01 mm)', () => {
    for (const [d, t] of Object.entries(REGEL_MASSE)) {
      const g = gewindeMasse(Number(d), t.P);
      expect(Math.abs(g.d2 - t.d2)).toBeLessThanOrEqual(0.011);
      expect(Math.abs(g.d3 - t.d3)).toBeLessThanOrEqual(0.011);
      expect(Math.abs(g.D1 - t.D1)).toBeLessThanOrEqual(0.011);
      expect(Math.abs(g.h3 - t.h3)).toBeLessThanOrEqual(0.011);
      expect(Math.abs(g.H1 - t.H1)).toBeLessThanOrEqual(0.011);
    }
    for (const [d, P, d2, d3] of FEIN_MASSE) {
      expect(gewindeMasse(d, P).d2).toBeCloseTo(d2, 2);
      expect(gewindeMasse(d, P).d3).toBeCloseTo(d3, 2);
    }
  });
  it('Steigungswinkel: MW mit d₂ (Tr20×4: 4,05°); FK S. 428 nennt 3,64° = mit d gerechnet; M16 → 2,48°', () => {
    expect(steigungsWinkel(4, 18)).toBeCloseTo(4.05, 2);
    expect(steigungsWinkel(4, 20)).toBeCloseTo(3.64, 2);
    expect(steigungsWinkel(2, 14.7)).toBeCloseTo(2.48, 2);
  });
  it('Gangzahl: MW Tr40×14 (P7) → 2, NA Tr48×16 (P8) → 2, FK Tr32×18 P6 → 3, TB M16×Ph3 P1,5 → 2', () => {
    expect(gangzahl(14, 7)).toBe(2);
    expect(gangzahl(16, 8)).toBe(2);
    expect(gangzahl(18, 6)).toBe(3);
    expect(gangzahl(3, 1.5)).toBe(2);
  });
  it('Zoll-Steigungen: MW Rd16 → 3,175; NA Rd 40×1/6 → 4,233; TB G 3/8 → 1,337', () => {
    expect(steigungAusZoll(8)).toBeCloseTo(3.175, 3);
    expect(steigungAusZoll(6)).toBeCloseTo(4.233, 3);
    for (const g of Object.values(ROHR_G)) expect(steigungAusZoll(g.Z)).toBeCloseTo(g.P, 3);
  });
  it('Flankenwinkel wie FK S. 429 und TB S. 214/215', () => {
    expect(WINKEL).toEqual({ M: 60, MF: 60, G: 55, Tr: 30, S: 33, Rd: 30 });
  });
  it('gw42 erster Aufruf = MW-Tabelle (Rd16, P = 3,175)', () => {
    const t = AUFGABEN_MW.find((x) => x.id === 'gw42')!;
    const a = t.asks(t.gen()) as { k: string; v?: number }[];
    expect(a[2].v).toBe(16);
    expect(a[3].v).toBe(30);
    expect(a[4].v).toBeCloseTo(3.175, 3);
  });
  it('gw41 erster Aufruf = MW Tr40×14 (P7): zweigängig', () => {
    const t = AUFGABEN_MW.find((x) => x.id === 'gw41')!;
    const a = t.asks(t.gen()) as { v: number }[];
    expect(a[0].v).toBe(14);
    expect(a[1].v).toBe(2);
  });
});

describe('Einschraubtiefe und Auslauf (NA S. 239, TB S. 90)', () => {
  it('Faktoren 0,8 · d / 1 · d; Leichtmetall 1,6 · d liegt im Bereich 1 … 2 · d', () => {
    expect(einschraub({ w: 0, d: 10, s: 10, a: 0 }).min).toBeCloseTo(8, 6);
    expect(einschraub({ w: 1, d: 10, s: 10, a: 0 })).toMatchObject({ min: 10, l: 20, e: 7.3 });
    expect(einschraub({ w: 2, d: 10, s: 12, a: 0 })).toMatchObject({ min: 16, l: 30 });
  });
  it('e₂ ≈ 0,625 · e₁ und e₃ ≈ 1,6 · e₁ (M10: 4,6 und 11,7 mm)', () => {
    expect(einschraub({ w: 1, d: 10, s: 10, a: 1 }).e).toBe(4.6);
    expect(einschraub({ w: 1, d: 10, s: 10, a: 2 }).e).toBe(11.7);
  });
  it('Auslauf für alle Grössen der Regelgewinde-Tabelle bis M24', () => {
    expect(AUSLAUF_TB).toEqual({ 6: 5.1, 8: 6.2, 10: 7.3, 12: 8.3, 16: 9.3, 20: 11.2, 24: 13.1 });
  });
});

describe('Unterricht 16.12.: Gewinde ankreuzen (gw48, gw49)', () => {
  it('gw48 hat genau eine richtige Zeichnung, gw49 eine oder zwei', () => {
    const t = (id: string) => AUFGABEN_SCHULE.find((x) => x.id === id)!;
    const gut = (r: string[]) => r.filter((x) => x === 'ansicht' || x === 'teilschnitt').length;
    for (let n = 0; n < 200; n++) {
      expect(gut((t('gw48').gen() as { reihe: string[] }).reihe)).toBe(1);
      const g = gut((t('gw49').gen() as { reihe: string[] }).reihe);
      expect(g === 1 || g === 2).toBe(true);
    }
  });
});
