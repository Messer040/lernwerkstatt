// Paket G1 Oberfläche: Code gegen Normen-Auszug (S. 88–93) und Tabellenbuch (S. 100, 102) prüfen. Nur Zahlen, kein Buchtext.
import { describe, expect, it } from 'vitest';
import { findeKapitel } from '../src/faecher';
import { lrVonRa } from '../src/faecher/zeichnung/oberflaeche/aufgaben';
import { VERFAHREN, abstand } from '../src/faecher/zeichnung/oberflaeche/bilder';
import { anzahlUeber, erlaubteUeber, gut16, letztesRz } from '../src/faecher/zeichnung/oberflaeche/rechnen';

const kap = findeKapitel('zeichnung', 'oberflaeche')!;
const loesung = (id: string) => { const t = kap.aufgaben.find((a) => a.id === id)!; return t.loesung(t.gen()).join(' '); };

describe('Oberfläche: Buchwerte', () => {
  it('NA S. 89 und Tab. 93/1: Messstrecken', () => {
    expect([lrVonRa(0.4), 5 * lrVonRa(0.4)]).toEqual([0.8, 4]);
    expect([lrVonRa(3.2), 5 * lrVonRa(3.2)]).toEqual([2.5, 12.5]);
    expect([lrVonRa(50), 5 * lrVonRa(50)]).toEqual([8, 40]);
  });
  it('NA S. 89: nicht mehr als 16 % über dem Grenzwert, genau 16 % ist gut', () => {
    expect(gut16(4, 25)).toBe(true);
    expect(gut16(5, 25)).toBe(false);
    expect([erlaubteUeber(20), erlaubteUeber(25)]).toEqual([3, 4]);
    expect(anzahlUeber([1.5, 1.6, 1.7], 1.6)).toBe(1);
  });
  it('NA Fig. 89/1: Rz = Mittelwert aus fünf Strecken', () => {
    const r = [9, 11, 8, 10], x = letztesRz(10, r);
    expect(x).toBe(12);
    expect([...r, x].reduce((a, b) => a + b, 0) / 5).toBe(10);
  });
  it('NA S. 88 Fussnote: zwei Leerzeichen, nicht im Zusatz T16%', () => {
    expect(abstand('Ra 3,2')).toBe('Ra\u00a0\u00a03,2');
    expect(abstand('Ra 1,6 T16%')).toBe('Ra\u00a0\u00a01,6 T16%');
    expect(abstand('geschliffen')).toBe('geschliffen');
  });
  it('TB S. 102: übliche Ra-Bereiche', () => {
    expect(Object.fromEntries(VERFAHREN.map((v) => [v.n, [v.von, v.bis]]))).toEqual({
      Sandformgiessen: [12.5, 50], 'Bohren ins Volle': [6.3, 12.5], 'Fräsen': [1.6, 12.5],
      'Längsdrehen': [0.8, 12.5], 'Rund-Längsschleifen': [0.2, 0.8], 'Läppen': [0.025, 0.2],
    });
  });
  it('Aufgaben nach ISO 1302 nennen die neue Norm nur als Hinweis', () => {
    for (const id of ['ob2', 'ob4', 'ob5', 'ob12', 'ob15', 'ob16', 'ob23', 'ob27']) expect(loesung(id), id).toContain('Neu nach ISO 21920 (GPS-Guide)');
    for (const t of kap.aufgaben.filter((a) => a.karte === 'altneu')) expect(t.title).toMatch(/^Zusatz:/);
  });
});
