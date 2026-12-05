// Kapitel «Kegel»: Rechenwege an Buch- und Klausurbeispielen prüfen.
import { describe, expect, it } from 'vitest';
import {
  A40, MORSE, STEIL_C, cAusWinkel, dezimal, einsZu, einstellwinkel, gms, gmsText, kegelwinkel, morseX, verjuengung,
} from '../src/faecher/maschinen/kegel/rechnen';
import { AUFGABEN } from '../src/faecher/maschinen/kegel/aufgaben';

/** Winkel wie in der Klausur: Sekunden abgeschnitten. */
const ab = (grad: number) => { const { g, m, s } = gms(grad); return [g, m, Math.floor(s)]; };

describe('Kegel: Rechenbuch Metall S. 212–213', () => {
  it('Beispiel 1: D 60, d 46, L 70 → C = 1 : 5, C/2 = 1 : 10', () => {
    const C = verjuengung(60, 46, 70);
    expect(1 / C).toBeCloseTo(5, 10);
    expect(2 / C).toBeCloseTo(10, 10);
  });
  it('Beispiel 2: Wellenende D 64, 1 : 5, L 40 → d = 56 mm, α/2 = 5,711°, α = 11,422°', () => {
    expect(64 - 40 / 5).toBe(56);
    expect(einstellwinkel(1 / 5)).toBeCloseTo(5.711, 3);
    expect(kegelwinkel(1 / 5)).toBeCloseTo(11.421, 2);
  });
  it('Aufgabe 1 Tabelle: α/2 = 1,432° / 3,576° / 2,862° / 0,955°', () => {
    expect(einstellwinkel(1 / 20)).toBeCloseTo(1.432, 3);
    expect(einstellwinkel(1 / 8)).toBeCloseTo(3.576, 3);
    expect(einstellwinkel(1 / 10)).toBeCloseTo(2.862, 3);
    expect(1 / verjuengung(40, 34, 180)).toBeCloseTo(30, 10);
    expect(einstellwinkel(1 / 30)).toBeCloseTo(0.955, 3);
  });
  it('Aufgabe 3 Oberschlitten: D 48, d 40, L 120 → 1 : 15, α/2 = 1,909°', () => {
    expect(1 / verjuengung(48, 40, 120)).toBeCloseTo(15, 10);
    expect(einstellwinkel(1 / 15)).toBeCloseTo(1.909, 3);
  });
  it('Aufgabe 4 Lagersitz 1 : 12, d 30, L 28 → D = 32,333 mm', () => {
    expect(30 + 28 / 12).toBeCloseTo(32.333, 3);
  });
  it('Aufgabe 5 Steilkegel A40: α/2 = 8,297°, d = 25,375 mm', () => {
    expect(einstellwinkel(STEIL_C)).toBeCloseTo(8.297, 3);
    expect(A40.D - A40.L * STEIL_C).toBeCloseTo(25.375, 3);
  });
  it('Aufgabe 6 Morsekegel 4 (1 : 19,254): α/2 = 1,488°, 0,3 mm Zugabe → 5,776 mm', () => {
    expect(MORSE[4]).toBe('19,254');
    expect(einstellwinkel(1 / morseX(4))).toBeCloseTo(1.488, 3);
    expect(0.3 * morseX(4)).toBeCloseTo(5.776, 3);
  });
});

describe('Kegel: Winkel in Grad, Minuten, Sekunden (Rechenbuch S. 22)', () => {
  it('2° 51′ 40″ = 2,861°', () => expect(dezimal(2, 51, 40)).toBeCloseTo(2.861, 3));
  it('15,71° = 15° 42′ 36″', () => {
    expect(gmsText(15.71)).toBe('15° 42′ 36″');
    const { g, m, s } = gms(15.71);
    expect([g, m, Math.round(s)]).toEqual([15, 42, 36]);
  });
  it('Übertrag bei 60″', () => expect(gmsText(dezimal(3, 59, 59.8))).toBe('4° 00′ 00″'));
});

describe('Kegel: Klausur 1 MT «Kegel»', () => {
  it('Steilkegel 7 : 24 → α = 16° 35′ 39″', () => expect(ab(kegelwinkel(STEIL_C))).toEqual([16, 35, 39]));
  it('Spannhülse ⌀150, 60, 1 : 10 → ⌀144, α = 5° 43′ 29″', () => {
    expect(150 - 60 / 10).toBe(144);
    expect(ab(kegelwinkel(1 / 10))).toEqual([5, 43, 29]);
  });
  it('Wellenende ⌀60, 60, 1 : 12 → ⌀55, α = 4° 46′ 18″', () => {
    expect(60 - 60 / 12).toBe(55);
    expect(ab(kegelwinkel(1 / 12))).toEqual([4, 46, 18]);
  });
  it('Morsekegel 1 : 19,002 → α = 3° 00′ 52″', () => expect(ab(kegelwinkel(1 / morseX(5)))).toEqual([3, 0, 52]));
  it('1 : 30 → α/2 = 0° 57′ 17″, α = 1° 54′ 34″', () => {
    expect(ab(einstellwinkel(1 / 30))).toEqual([0, 57, 17]);
    expect(ab(kegelwinkel(1 / 30))).toEqual([1, 54, 34]);
  });
  it('1 : 5 auf 25 mm → Δd = 5 mm', () => expect(25 * verjuengung(10, 9, 5)).toBe(5));
});

describe('Kegel: Hilfsfunktionen', () => {
  it('C aus α/2 und zurück', () => {
    for (const x of [5, 10, 19.254, 30]) expect(1 / cAusWinkel(einstellwinkel(1 / x))).toBeCloseTo(x, 9);
  });
  it('Schreibweise 1 : x', () => {
    expect(einsZu(20)).toBe('1 : 20');
    expect(einsZu(10)).toBe('1 : 10');
    expect(einsZu(19.254)).toBe('1 : 19,254');
    expect(einsZu(12.5)).toBe('1 : 12,5');
  });
  it('Buchwerte beim ersten Aufruf', () => {
    const t = (id: string) => AUFGABEN.find((a) => a.id === id)!;
    const kg4 = t('kg4'), p4 = kg4.gen();
    expect((kg4.asks(p4)[0] as { v: number }).v).toBe(56);
    const kg5 = t('kg5'), p5 = kg5.gen();
    expect((kg5.asks(p5)[0] as { v: number }).v).toBeCloseTo(32.333, 3);
  });
});
