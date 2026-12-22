// Zeichnungs-Baukasten: Punkteregeln (Teilpunkte, Abzug, halbe Punkte) und Bedienung.
import { describe, expect, it } from 'vitest';
import { maxAlle, maxPunkte, pruefeFehlerbild, pruefeKanten, pruefeMasse, punkteVon, trefferStelle, type Strich } from '../src/core/baukasten';
import { pruefeRahmen, pruefeSetzen, z } from '../src/core/gps';
import type { FehlerbildAsk, KantenAsk, MasseAsk, RahmenAsk } from '../src/core/types';
import { aufgabenKarte } from '../src/core/ui/aufgabe';
import { EINSTIEG } from '../src/faecher/zeichnung/baukasten/beispiel';

const ask = <T>(id: string) => EINSTIEG.find((t) => t.id === id)!.asks({})[0] as unknown as T;
const M = ask<MasseAsk>('be1'), F = ask<FehlerbildAsk>('be2'), K0 = ask<KantenAsk>('be3');

describe('Teilpunkte Masse', () => {
  const gut = { l: 'total', b: 'kopf', D: 'dKopf', d: 'dSchaft' };
  it('alles richtig, überflüssiges Mass weggelassen: 5 P', () => expect(punkteVon(pruefeMasse(gut, M), M)).toBe(5));
  it('überflüssiges Mass gesetzt: 4 P und Meldung mit Grund', () => {
    const u = pruefeMasse({ ...gut, s: 'schaft' }, M);
    expect(punkteVon(u, M)).toBe(4);
    expect(u.msg).toMatch(/doppelt/);
  });
  it('⌀ vertauscht: 3 P', () => expect(punkteVon(pruefeMasse({ ...gut, D: 'dSchaft', d: 'dKopf' }, M), M)).toBe(3));
  it('nichts gesetzt ist leer', () => expect(pruefeMasse({}, M)).toMatchObject({ ok: false, leer: true }));
});

describe('Teilpunkte Fehler antippen', () => {
  it('Fehler ohne Grund gibt den halben Teil', () => {
    expect(maxPunkte(F)).toBe(4);
    expect(punkteVon(pruefeFehlerbild({ D: 0, k: null }, F), F)).toBe(3);
  });
  it('falsche Markierung: −0,5 P, nie unter 0', () => {
    expect(punkteVon(pruefeFehlerbild({ D: 0, k: 1, l: 2 }, F), F)).toBe(3.5);
    expect(punkteVon(pruefeFehlerbild({ l: 0, b: 0 }, F), F)).toBe(0);
  });
  it('Meldung verrät fehlende Fehler nicht', () => {
    const u = pruefeFehlerbild({ D: 0 }, F);
    expect(u.msg).toBe('Ein Fehler fehlt noch.');
  });
  it('knapp daneben tippen trifft, weit daneben nicht', () => {
    expect(trefferStelle(F.stellen, 140, 160)?.id).toBe('D');
    expect(trefferStelle(F.stellen, 600, 20)).toBeNull();
    // zweiter Ort derselben Stelle
    expect(trefferStelle([{ ...F.stellen[0], auch: [[600, 20]] }], 605, 22)?.id).toBe('l');
  });
});

describe('Teilpunkte Kanten', () => {
  const K: KantenAsk = { ...K0, arten: ['breit', 'strich'], soll: [...K0.soll, { name: 'verdeckt', von: [350, 114], bis: [350, 186], art: 'strich', warum: 'x' }] };
  const absatz: Strich = { von: [260, 90], bis: [260, 210], art: 'breit' }, verdeckt: Strich = { von: [350, 186], bis: [350, 114], art: 'strich' };
  const p = (l: Strich[]) => punkteVon(pruefeKanten(l, K), K);
  it('Richtung und Stückelung sind egal', () => {
    expect(p([absatz, verdeckt])).toBe(2);
    expect(p([{ ...absatz, bis: [260, 126] }, { ...absatz, von: [260, 126], bis: [260, 174] }, { ...absatz, von: [260, 210], bis: [260, 174] }, verdeckt])).toBe(2);
  });
  it('falsche Linienart gibt einen halben Punkt', () => expect(p([absatz, { ...verdeckt, art: 'breit' }])).toBe(1.5));
  it('halbe Kante gibt keinen Punkt', () => expect(p([{ ...absatz, bis: [260, 174] }, verdeckt])).toBe(1));
  it('Linie zu viel: −0,5 P; vorhandene Kante nachziehen kostet nichts', () => {
    expect(p([absatz, verdeckt, { von: [180, 90], bis: [440, 186], art: 'breit' }])).toBe(1.5);
    expect(p([absatz, verdeckt, { von: [180, 90], bis: [260, 90], art: 'breit' }])).toBe(2);
  });
});

describe('Teilpunkte Rahmen und Setzen (Maximum bleibt 1 P)', () => {
  const soll = [z('parallelitaet', '0,05', ['A'])];
  const a = { kind: 'rahmen', k: '', soll } as RahmenAsk;
  it('Rahmen: ein Fehler von drei gibt ½ P, zwei Fehler 0 P', () => {
    expect(maxAlle([a])).toBe(1);
    expect(punkteVon(pruefeRahmen([z('parallelitaet', '0,05', ['B'])], soll), a)).toBe(0.5);
    expect(punkteVon(pruefeRahmen([z('ebenheit', '0,05', [])], soll), a)).toBe(0);
  });
  it('Setzen: Pfeil richtig, Bezug falsch gibt ½ P', () => {
    const o = (id: string) => ({ id, x: 0, y: 0, dir: 'up' as const, msg: 'nein' });
    const s = { kind: 'setzen' as const, k: '', basis: () => null!, vorschau: () => {}, pfeil: 'p', pfeilOrte: [o('p'), o('q')], bezuege: [{ name: 'A', orte: [o('a'), o('b')], richtig: 'a' }] };
    expect(punkteVon(pruefeSetzen('p', ['b'], s), s)).toBe(0.5);
  });
});

describe('Bedienung', () => {
  const klick = (e: Element) => e.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  it('Masse per Kreis setzen, prüfen, Punkteliste erscheint', () => {
    let punkte = [0, 0];
    const k = aufgabenKarte(EINSTIEG[0], { test: true, geprueft: (p, m) => (punkte = [p, m]) });
    const mass = (i: number) => klick(k.querySelectorAll('.bk-masse button')[i]);
    const ort = (n: number) => klick(k.querySelector(`[aria-label^="Ort ${n}"]`)!);
    mass(0); ort(2); mass(1); ort(1); mass(3); ort(4); mass(4); ort(5);
    klick(k.querySelector('.knopf.haupt')!);
    expect(punkte).toEqual([5, 5]);
    expect(k.querySelectorAll('.punkteliste li').length).toBe(5);
    expect(k.querySelector('.loesung svg')).not.toBeNull();
  });
  it('Test abgeben mit einem falschen Mass: Teilpunkte statt 0', () => {
    let punkte = [0, 0];
    const k = aufgabenKarte(EINSTIEG[0], { test: true, geprueft: (p, m) => (punkte = [p, m]) });
    klick(k.querySelectorAll('.bk-masse button')[0]);
    klick(k.querySelector('[aria-label^="Ort 2"]')!);
    klick(k.querySelector('.knopf.haupt')!);
    expect(punkte).toEqual([2, 5]); // Gesamtlänge richtig, überflüssiges Mass richtig weggelassen
  });
});
