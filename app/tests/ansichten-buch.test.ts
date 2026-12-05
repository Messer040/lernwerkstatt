// Ansichten und Schnitte: Buchwerte (TB S. 70–76, NA S. 45–54) und Geometrie der gerechneten Ansichten.
import { describe, expect, it } from 'vitest';
import { ABSTAND_MIN, SCHRIFT_B } from '../src/faecher/zeichnung/grundlagen/daten';
import { KENN_FAKTOR, LAGE, SCHRAFFUR, SINNBILD, naechsteStufe, sinnbildD, sinnbildH } from '../src/faecher/zeichnung/ansichten/daten';
import { KOERPER, ansicht, kennung, koerper, schraffurMuster, type Ansicht } from '../src/faecher/zeichnung/ansichten/koerper';
import { ansichtKandidaten, fehlKandidaten, slKandidaten } from '../src/faecher/zeichnung/ansichten/aufgaben';
import { PLATTE_AA, AA_EBENE } from '../src/faecher/zeichnung/ansichten/bilder-schnitt';
import { blatt } from '../src/core/draw/svg';

describe('Buchwerte', () => {
  it('Sinnbild TB S. 71: h = 3,5 mm → H = 7 mm, d = 0,35 mm', () => {
    expect(sinnbildH(3.5)).toBe(7);
    expect(sinnbildD(3.5)).toBeCloseTo(0.35, 10);
  });
  it('Linienbreite des Sinnbilds = Linienbreite der Normschrift B (d = h/10, NA Tab. 42/1)', () => {
    for (const z of SCHRIFT_B) expect(SINNBILD.d * z.h).toBeCloseTo(z.d, 10);
  });
  it('Kennbuchstaben NA S. 45: 3,5 mm · √2 = 4,95 mm → nächste Schrifthöhe 5 mm; 7 → 9,9 → 10', () => {
    expect(KENN_FAKTOR * 3.5).toBeCloseTo(4.95, 2);
    expect(naechsteStufe(3.5)).toBe(5);
    expect(naechsteStufe(7)).toBe(10);
    for (const h of [3.5, 7]) expect(naechsteStufe(h)).toBeGreaterThanOrEqual(KENN_FAKTOR * h);
  });
  it('Schraffur: 45°, Mindestabstand 0,7 mm = kleinster Linienabstand (NA 2.3.2.1)', () => {
    expect(SCHRAFFUR.winkel).toBe(45);
    expect(SCHRAFFUR.abstandMin).toBe(ABSTAND_MIN);
    expect(SCHRAFFUR.schwarzAbstand).toBe(0.7);
  });
  it('Methode 1 und 3 sind spiegelbildlich (TB S. 71)', () => {
    const gegen = { oben: 'unten', unten: 'oben', links: 'rechts', rechts: 'links', beliebig: 'beliebig' } as const;
    for (const id of ['D', 'SL', 'SR', 'U', 'R'] as const) expect(LAGE[3][id]).toBe(gegen[LAGE[1][id]]);
    expect(LAGE[1].D).toBe('unten');
    expect(LAGE[1].SL).toBe('rechts');
  });
  it('Schraffurmuster im Bild unter 45°', () => {
    const s = blatt(100);
    schraffurMuster(s, 't');
    expect(s.querySelector('pattern')!.getAttribute('patternTransform')).toBe('rotate(45)');
  });
});

const linien = (a: Ansicht, art: 'sicht' | 'verdeckt') => a.linien.filter((l) => l.art === art);

describe('Ansichten gerechnet: fluchten und Sichtbarkeit', () => {
  it('Breite V = D, Höhe V = SL, Tiefe D = SL (Ansichten fluchten)', () => {
    for (const k of KOERPER) {
      const V = ansicht(k, 'V'), D = ansicht(k, 'D'), SL = ansicht(k, 'SL'), SR = ansicht(k, 'SR');
      expect([D.box.u0, D.box.u1]).toEqual([V.box.u0, V.box.u1]);
      expect([SL.box.v0, SL.box.v1]).toEqual([V.box.v0, V.box.v1]);
      expect(SL.box.u1 - SL.box.u0).toBe(D.box.v1 - D.box.v0);
      expect(SR.box.u1 - SR.box.u0).toBe(D.box.v1 - D.box.v0);
    }
  });
  it('Winkel: von links ist die Oberkante des Fusses (z = 10) verdeckt, von rechts sichtbar', () => {
    const k = koerper('winkel');
    const sl = ansicht(k, 'SL'), sr = ansicht(k, 'SR');
    expect(linien(sl, 'verdeckt').some((l) => l.v1 === 10 && l.v2 === 10 && l.u2 - l.u1 === 40)).toBe(true);
    expect(linien(sr, 'sicht').some((l) => l.v1 === 10 && l.v2 === 10 && l.u2 - l.u1 === 40)).toBe(true);
  });
  it('Winkel: Bohrung ⌀12 in D als sichtbarer Kreis, in V als zwei Strichlinien bei x = 34 und 46', () => {
    const k = koerper('winkel');
    expect(ansicht(k, 'D').kreise).toEqual([{ u: 40, v: 20, r: 6, art: 'sicht' }]);
    const v = linien(ansicht(k, 'V'), 'verdeckt').filter((l) => l.u1 === l.u2).map((l) => l.u1).sort((a, b) => a - b);
    expect(v).toEqual([34, 46]);
  });
  it('Lagerbock: Bohrung in V als Kreis, in D und SL verdeckt', () => {
    const k = koerper('lagerbock');
    expect(ansicht(k, 'V').kreise[0].art).toBe('sicht');
    expect(linien(ansicht(k, 'D'), 'verdeckt').map((l) => l.u1).sort((a, b) => a - b)).toEqual([24, 36]);
    expect(linien(ansicht(k, 'SL'), 'verdeckt').map((l) => l.v1).sort((a, b) => a - b)).toEqual([24, 36]);
  });
  it('Stufenblock: in D liegt oben die Rückseite (Methode 1), in SL ist vorn rechts', () => {
    const k = { id: 't', name: 't', plus: [[0, 60, 0, 40, 0, 40]] as [number, number, number, number, number, number][], minus: [[0, 60, 0, 20, 20, 40]] as [number, number, number, number, number, number][] };
    // Absatz vorn: in SL (Blick von links) ist die Stufe rechts unten, sichtbar als Linie bei z = 20 von u = −20 bis 0
    const sl = ansicht(k, 'SL');
    expect(linien(sl, 'sicht').some((l) => l.v1 === 20 && l.v2 === 20 && l.u1 === -20 && l.u2 === 0)).toBe(true);
    // D: Kante bei y = 20 sichtbar
    expect(linien(ansicht(k, 'D'), 'sicht').some((l) => l.v1 === 20 && l.v2 === 20)).toBe(true);
  });
  it('Schnitt A-A der Platte: keine verdeckten Kanten, Bohrungen nicht schraffiert, Senkung sichtbar', () => {
    const a = ansicht(PLATTE_AA, 'V', { schnitt: { w: AA_EBENE } });
    expect(linien(a, 'verdeckt')).toHaveLength(0);
    const inBohrung = (u: number, v: number) => (u > 19 && u < 31) || (u > 64 && u < 80) || (u > 59 && u < 85 && v > 12);
    for (const [u0, v0, u1, v1] of a.schnitt) expect(inBohrung((u0 + u1) / 2, (v0 + v1) / 2)).toBe(false);
    expect(linien(a, 'sicht').some((l) => l.v1 === 12 && l.v2 === 12 && l.u1 === 59 && l.u2 === 85)).toBe(true);
    // Draufsicht: Senkung und Bohrung als sichtbare Kreise
    expect(ansicht(PLATTE_AA, 'D').kreise.map((c) => [c.r, c.art])).toEqual([[6, 'sicht'], [8, 'sicht'], [13, 'sicht']]);
  });
});

describe('Auswahlbilder eindeutig', () => {
  it('jede gefragte Ansicht hat mindestens 3 verschiedene falsche Bilder', () => {
    for (const k of KOERPER) for (const g of ['V', 'D', 'SL'] as const) expect(ansichtKandidaten(k, g).length, `${k.id} ${g}`).toBeGreaterThanOrEqual(4);
  });
  it('Seitenansicht ergänzen: mindestens 3 falsche, und keine Variante hat gleiche V und D', () => {
    for (const k of KOERPER) {
      expect(slKandidaten(k).length, k.id).toBeGreaterThanOrEqual(4);
      const ks = slKandidaten(k).map((c) => kennung(c.a));
      expect(new Set(ks).size).toBe(ks.length);
    }
  });
  it('Eine Linie fehlt: nur Linien, nach deren Fehlen keine Kante lose endet (Umriss bleibt geschlossen)', () => {
    expect(fehlKandidaten(ansicht(koerper('winkel'), 'D'))).toEqual([3]);
    // Umrisskante des Quaders darf nicht fehlen
    const gabelV = ansicht(koerper('gabel'), 'V');
    for (const i of fehlKandidaten(gabelV)) expect(gabelV.linien[i].v1 === gabelV.linien[i].v2).toBe(false);
  });
  it('Welcher Körper: jede Variante unterscheidet sich in mindestens einer der drei Ansichten', () => {
    for (const k of KOERPER) for (const v of k.varianten) {
      const gleich = (['V', 'D', 'SL'] as const).every((g) => kennung(ansicht(k, g)) === kennung(ansicht(v, g)));
      expect(gleich, `${k.id} / ${v.id}`).toBe(false);
    }
  });
});
