// Probeklausur im Zeichnungs-Baukasten: 8 Aufgaben, genau 30 P, Titelpunkte = volle Punktzahl, Normwerte gegen Tabellenbuch und Normen-Auszug.
import { describe, expect, it } from 'vitest';
import { AUFGABEN, ABM } from '../src/faecher/zeichnung/baukasten/pruefung';
import { M, W } from '../src/faecher/zeichnung/baukasten/bilder-pruefung';
import { ISO } from '../src/faecher/zeichnung/passungen/aufgaben';
import { maxAlle, pruefeKanten, punkteVon } from '../src/core/baukasten';
import type { FehlerbildAsk, KantenAsk, MasseAsk } from '../src/core/types';

const t = (id: string) => AUFGABEN.find((x) => x.id === id)!;
const titelPunkte = (s: string) => Number(/\((\d+) P\)$/.exec(s)![1]);
const zahl = (a: unknown) => (a as { v: number }).v;
const num = (s: string) => Number(s.replace(/±.*/, '').replace(',', '.'));

describe('Probeklausur Zeichnungs-Baukasten', () => {
  it('8 Aufgaben bz1 bis bz8, zusammen 30 P, Nummern der Reihe nach', () => {
    expect(AUFGABEN.map((x) => x.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((i) => `bz${i}`));
    AUFGABEN.forEach((x, i) => { expect(x.karte).toBe('klausur'); expect(x.title.startsWith(`Klausur ${i + 1}: `)).toBe(true); });
    expect(AUFGABEN.reduce((s, x) => s + titelPunkte(x.title), 0)).toBe(30);
  });
  it('Punkte im Titel = volle Punktzahl, bei jeder Variante', () => {
    for (const x of AUFGABEN) for (let n = 0; n < 40; n++) expect(maxAlle(x.asks(x.gen())), x.id).toBe(titelPunkte(x.title));
  });
  it('alle drei neuen Antwortarten und die alten kommen vor', () => {
    const arten = new Set(AUFGABEN.flatMap((x) => x.asks(x.gen()).map((a) => a.kind ?? 'num')));
    for (const k of ['masse', 'fehlerbild', 'kanten', 'rahmen', 'setzen', 'num']) expect(arten.has(k as never), k).toBe(true);
  });
});

describe('Klausur Baukasten: Werte', () => {
  it('bz1: Längen gehen auf (Bund + Lauffläche + Zapfen = Gesamtlänge), Zapfen kürzer als die Platte', () => {
    for (const b of [30, 32, 34]) {
      const m = Object.fromEntries((t('bz1').asks({ b, dir: 1 })[0] as MasseAsk).masse.map((x) => [x.id, x.label]));
      expect(num(m.l)).toBe(b + 0.5);
      expect(num(m.b) + num(m.l) + num(m.z)).toBe(num(m.L));
      expect(num(m.z)).toBe(M.platte.t - 1);
    }
  });
  it('bz2: Abmasse über 18 bis 30 mm nach TB S. 108 (H7 +21/0, f7 −20/−41, r6 +41/+28)', () => {
    expect(ABM).toEqual({ H7: [0, 21], f7: [-41, -20], r6: [28, 41] });
    for (const k of ['H7', 'f7', 'r6'] as const) expect(ABM[k]).toEqual(ISO['18-30'][k]);
    const a = t('bz2').asks({ hoch: true, gs: true, gu: true }), b = t('bz2').asks({ hoch: false, gs: false, gu: false });
    expect(a.map(zahl)).toEqual([19.98, 62, 41]);
    expect(b.map(zahl)).toEqual([19.959, 20, 7]);
  });
  it('bz3: vier Linien, ohne Mittellinie gibt es 3 von 4 P', () => {
    const a = t('bz3').asks({ dir: 1 })[0] as KantenAsk;
    const los = a.soll.map((k) => ({ von: k.von, bis: k.bis, art: k.art ?? ('breit' as const) }));
    expect(punkteVon(pruefeKanten(los.slice(0, 3), a), a)).toBe(3);
  });
  it('bz5: Masszahlen stimmen mit der Zeichnung überein (3 Einheiten pro mm)', () => {
    const p = { L: 120, H: 80, e: 20, u: 15, a: 75, b: 50 }, a = t('bz5').asks(p)[0] as MasseAsk;
    const x = a.orte.find((o) => o.id === 'xLinks')!.lage, y = a.orte.find((o) => o.id === 'yUnten')!.lage;
    if (x.art !== 'h' || y.art !== 'v') throw new Error('Lage');
    expect((x.x2 - x.x1) / 3).toBe(75); expect((y.y2 - y.y1) / 3).toBe(50);
  });
  it('bz6: Stufe vorne sichtbar, Stufe hinten verdeckt, Nut und Fuss immer verdeckt', () => {
    const art = (vorn: boolean) => (t('bz6').asks({ vorn })[0] as KantenAsk).soll.map((k) => k.art);
    expect(art(true)).toEqual(['breit', 'strich', 'strich']);
    expect(art(false)).toEqual(['strich', 'strich', 'strich']);
    expect(W.nutH).toBeLessThan(W.fuss);
  });
  it('bz7 und bz8: immer genau 2 Fehler mit verschiedenen Gründen', () => {
    for (const id of ['bz7', 'bz8']) for (let n = 0; n < 60; n++) {
      const f = (t(id).asks(t(id).gen())[0] as FehlerbildAsk).stellen.filter((s) => s.fehler);
      expect(f.length).toBe(2); expect(new Set(f.map((s) => s.grund)).size).toBe(2);
    }
  });
  it('bz8: M8 mit Kernloch 6,8, Auslauf e1 = 6,2 (TB S. 90), Einschraubtiefe mind. 1 · d in Stahl (NA S. 239)', () => {
    const g = M.gewinde;
    expect(g.kern).toBe(6.8); expect(g.loch - g.tief).toBeCloseTo(6.2);
    const ein = g.l - M.scheibe.s - (M.platte.t - M.achse.zapfen);
    expect(ein).toBeGreaterThanOrEqual(g.d); expect(ein).toBeLessThan(g.tief);
  });
});
