// Probeklausur Darstellende Geometrie: 30 P, Werte zweiter Weg oder von Hand, Ansichten passen zum 3D-Modell, genau ein richtiges Bild.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { AUSSAGEN, BLECHE, BOLZEN, KEGEL, KLAUSUR, PFOSTEN, SEILE, STAEBE, UEBERGANG } from '../src/faecher/zeichnung/darstellende-geometrie/klausur';
import {
  ABW_ARTEN, BLECH_ARTEN, ECK_ARTEN, KLAPP_FEHLER, PH, blechBild, blechEcken, blechFlaeche, blechHoehe, bolzen, bolzenBild, durchstoss, eckBild, eckHoehe, eckTiefe, halbeBreite, hyperbel, kegelBild,
  klappBild, klappLaenge, klappPunkte, pfostenBild, randHoehe, randPunkt, risse, scheitel, schnittPunkt, staebeBild, stutzenBild, uebKante, uebLaengen, uebergangBild, wahrIn,
  type P3, type Pfosten, type Pt, type Strecke, type Wo,
} from '../src/faecher/zeichnung/darstellende-geometrie/klausur-bilder';

type A = { k: string; v?: number; opts?: string[]; a?: number; why?: (string | undefined)[] };
const T = (id: string) => KLAUSUR.find((t) => t.id === id)!;
const asks = (id: string, p: unknown) => T(id).asks(p as never) as A[];
const punkte = (t: string) => Number(/\((\d+) P\)$/.exec(t)?.[1] ?? NaN);
const dist = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]));
/** Eckpunkte eines gezeichneten Zugs (Blattkoordinaten). */
const pfad = (e: Element) => [...e.getAttribute('d')!.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)].map((m): Pt => [+m[1], +m[2]]);
const kurve = (s: Element, k: string) => pfad(s.querySelector(`[data-kurve="${k}"]`)!);
const breite = (q: Pt[]) => Math.max(...q.map((p) => p[0])) - Math.min(...q.map((p) => p[0]));
const hoehe = (q: Pt[]) => Math.max(...q.map((p) => p[1])) - Math.min(...q.map((p) => p[1]));
const viele = (id: string, n: number, f: (p: never) => void) => { for (let i = 0; i < n; i++) f(T(id).gen() as never); };

describe('Klausur Geometrie: Aufbau', () => {
  it('10 Aufgaben, 30 P, im Kapitel eingebaut', () => {
    const k = FAECHER.flatMap((f) => f.kapitel).find((x) => x.id === 'geometrie')!;
    expect(k.karten.filter((c) => c.id === 'klausur').length).toBe(1);
    expect(k.aufgaben.filter((t) => t.karte === 'klausur').map((t) => t.id)).toEqual(KLAUSUR.map((t) => t.id));
    expect(KLAUSUR.map((t) => t.id)).toEqual([...Array(10)].map((_, i) => `dgk${i + 1}`));
    expect(KLAUSUR.reduce((s, t) => s + punkte(t.title), 0)).toBe(30);
    KLAUSUR.forEach((t, i) => expect(t.title.startsWith(`Klausur ${i + 1}: `), t.title).toBe(true));
    for (const h of k.karten.find((c) => c.id === 'klausur')!.hilfreich ?? []) expect(k.karten.some((c) => c.id === h) || k.formeln?.some((f) => (f as { id?: string }).id === h), h).toBe(true);
  });
  it('Teilfragen passen zu den Punkten, jede falsche Antwort hat eine Begründung', () => {
    for (const t of KLAUSUR) viele(t.id, 60, (p) => {
      const q = asks(t.id, p);
      expect(Math.abs(q.length - punkte(t.title)), t.id).toBeLessThanOrEqual(1);
      for (const a of q) if (a.opts) {
        expect(new Set(a.opts).size, `${t.id} ${a.k}`).toBe(a.opts.length);
        a.opts.forEach((o, j) => { expect(o, `${t.id}: Normnummer`).not.toMatch(/ISO|DIN|EN /); if (j !== a.a) expect(a.why?.[j], `${t.id} ${a.k}: ${o}`).toBeTruthy(); else expect(a.why?.[j]).toBeUndefined(); });
      }
    });
  });
  it('Lösung liegt an wechselnden Stellen', () => {
    for (const id of ['dgk1', 'dgk2', 'dgk3', 'dgk5', 'dgk6', 'dgk7', 'dgk8', 'dgk9']) {
      const n = asks(id, T(id).gen()).findIndex((a) => a.opts), da = new Set<number>();
      viele(id, 200, (p) => da.add(asks(id, p)[n].a!));
      expect(da.size, id).toBe(4);
    }
  });
  it('dgk10: 2 Aussagen pro Kapitel, nie alle gleich', () => {
    viele('dgk10', 100, (p: { i: number[] }) => {
      expect(new Set(p.i).size).toBe(4);
      expect(p.i.filter((x) => AUSSAGEN[x].kap === 14).length).toBe(2);
      const w = asks('dgk10', p).map((a) => a.a); expect(new Set(w).size).toBe(2);
    });
  });
});

describe('Risse fluchten', () => {
  it('V und D haben das gleiche x, V und SL die gleiche Höhe, D und SL das gleiche y', () => {
    const R = risse(300, 200, 2, 40, 60), P: P3 = [30, 20, 10];
    expect(R.V(P)[0]).toBe(R.D(P)[0]); expect(R.V(P)[1]).toBe(R.SL(P)[1]);
    expect(R.D(P)[1] - 240).toBe(R.SL(P)[0] - 360);
    expect(R.V(P)).toEqual([240, 180]);
  });
});

describe('dgk1 Bolzen', () => {
  it('Werte von Hand', () => {
    expect(bolzen({ d: 40, lD: 60 }).al).toBeCloseTo(33.69, 2); expect(bolzen({ d: 40, lD: 60 }).w).toBeCloseTo(72.11, 2);
    expect(bolzen({ d: 40, lD: 30 }).w).toBeCloseTo(50, 9); expect(bolzen({ d: 50, lD: 50 }).al).toBeCloseTo(45, 9);
  });
  it('Schnittkurve liegt auf dem Zylinder und in der Ebene, Bilder zeigen die gleiche Kurve', () => {
    for (const p of BOLZEN) {
      const { al, w } = bolzen(p), K = [...Array(73)].map((_, i) => schnittPunkt(p, (i * Math.PI) / 36));
      for (const [x, y, z] of K) { expect(Math.hypot(y, z - p.d / 2)).toBeCloseTo(p.d / 2, 9); expect(z).toBeCloseTo(x * Math.tan((al * Math.PI) / 180), 9); }
      expect(Math.max(...K.map((a) => dist(a, K[54]))), 'grösste Sehne').toBeCloseTo(w, 6); // K[54] = tiefster Punkt
      const s = bolzenBild(p, true), D = kurve(s, 'D');
      expect(breite(D) / hoehe(D)).toBeCloseTo(p.lD / p.d, 2);
      const W = kurve(s, 'wahr'); let max = 0; for (const a of W) for (const b of W) max = Math.max(max, dist(a, b));
      expect(max / hoehe(D)).toBeCloseTo(w / p.d, 2);
      expect(p.lD).not.toBe(p.d); // sonst wäre α schon 45°
    }
  });
});

describe('dgk2 Vierkant über Eck', () => {
  it('Tiefe von Hand', () => { expect(eckTiefe({ D: 100, e: 80 })).toBeCloseTo(20, 9); expect(eckTiefe({ D: 80, e: 64 })).toBeCloseTo(16, 9); });
  it('nur «spitz» liegt auf Zylinder und Zapfen', () => {
    for (const D of [50, 60, 80, 100, 120]) {
      const p = { D, e: 0.8 * D }, x = [...Array(21)].map((_, i) => p.e * (i / 20 - 0.5));
      const ab = (art: (typeof ECK_ARTEN)[number]) => Math.max(...x.map((u) => { const y = p.e / 2 - Math.abs(u); return Math.abs(Math.hypot(y, eckHoehe(p, art, u)) - D / 2); }));
      expect(ab('spitz')).toBeLessThan(1e-9);
      for (const art of ECK_ARTEN) if (art !== 'spitz') expect(ab(art), art).toBeGreaterThan(0.04 * D);
      expect(D / 2 - eckHoehe(p, 'spitz', 0)).toBeCloseTo(eckTiefe(p), 9);
    }
  });
  it('Buchstabe gehört zum richtigen Bild', () => viele('dgk2', 60, (p: { D: number; e: number; w: (typeof ECK_ARTEN)[number][] }) => {
    const s = eckBild(p, { wahl: p.w }), K = [...s.querySelectorAll('[data-kurve]')], a = asks('dgk2', p)[0].a!;
    expect(K.length).toBe(4);
    const gut = K.map((e) => { const q = pfad(e), mk = breite(q) / p.e, t = hoehe(q) / mk, m = q[16]; return Math.abs(t - eckTiefe(p)) < 0.1 && Math.abs((m[1] - Math.min(...q.map((v) => v[1]))) / mk - (p.D / 2 - Math.sqrt((p.D / 2) ** 2 - (p.e / 4) ** 2))) < 0.1; });
    expect(gut.filter(Boolean).length).toBe(1); expect(gut.indexOf(true)).toBe(a);
  }));
});

describe('dgk3 Stutzen', () => {
  it('Werte von Hand', () => {
    const p = { d: 100, h0: 50 };
    expect(randPunkt(p, 0)[2]).toBe(50); expect(randPunkt(p, Math.PI)[2]).toBeCloseTo(150, 9); expect(randPunkt(p, Math.PI / 2)[2]).toBeCloseTo(136.6, 1);
    expect(asks('dgk3', { ...p, w: [...ABW_ARTEN] })[1].v).toBeCloseTo(314.16, 2);
  });
  it('Rand liegt auf Rohr und Bogen, nur «bogen» hat überall die richtige Mantellinie', () => {
    for (const d of [80, 100, 120, 160]) for (const f of [0.4, 0.5, 0.6]) {
      const p = { d, h0: f * d };
      for (let i = 0; i <= 24; i++) { const [x, y, z] = randPunkt(p, (i * Math.PI) / 12); expect(Math.hypot(x, y)).toBeCloseTo(d / 2, 9); expect(Math.hypot(x + d / 2, z - p.h0), 'Bogen um die rechte Mantellinie').toBeCloseTo(d, 9); }
      const ab = (art: (typeof ABW_ARTEN)[number]) => Math.max(...[...Array(25)].map((_, i) => Math.abs(randHoehe(p, art, i / 24) - randPunkt(p, (i * Math.PI) / 12)[2])));
      expect(ab('bogen')).toBeLessThan(1e-9);
      for (const art of ABW_ARTEN) if (art !== 'bogen') expect(ab(art), art).toBeGreaterThan(0.2 * d);
    }
  });
  it('Buchstabe und Länge der Bilder', () => viele('dgk3', 60, (p: { d: number; h0: number; w: (typeof ABW_ARTEN)[number][] }) => {
    const s = stutzenBild(p, { wahl: p.w }), K = [...s.querySelectorAll('[data-kurve]')].filter((e) => e.getAttribute('data-kurve') !== 'V').map(pfad);
    const h3 = asks('dgk3', p)[2].v!, gut = K.map((q) => { const m = breite(q) / (Math.PI * p.d), u = Math.max(...q.map((v) => v[1])); const h = (i: number) => (u - q[1 + i][1]) / m; return Math.abs(h(0) - p.h0) < 0.2 && Math.abs(h(60) - h3) < 0.2 && Math.abs(h(240) - p.h0) < 0.2; });
    expect(gut.filter(Boolean).length).toBe(1); expect(gut.indexOf(true)).toBe(asks('dgk3', p)[0].a);
  }));
});

describe('dgk4 und dgk5: wahre Länge', () => {
  it('Nur die richtige Ansicht zeigt die wahre Länge', () => {
    const R = risse(0, 0, 1);
    for (const w of Object.keys(STAEBE) as Wo[]) for (const st of STAEBE[w]) {
      const [a, b] = st, l = dist(a, b), wahr = (['V', 'D', 'SL'] as const).filter((k) => Math.abs(dist(R[k](a), R[k](b)) - l) < 1e-9);
      expect(wahr).toEqual(w === 'keine' ? [] : [w]); expect(wahrIn(st)).toBe(w);
      for (const k of ['V', 'D', 'SL'] as const) if (!wahr.includes(k)) expect(dist(R[k](a), R[k](b)) / l, 'deutlich verkürzt').toBeLessThan(0.9);
      expect(staebeBild([st], true).querySelectorAll('[data-wahr]').length).toBe(wahr.length);
    }
  });
  it('Umklappen: richtig = wahre Länge, jeder Fehler gibt eine andere Länge', () => {
    [70.2, 79.1, 80.8, 64].forEach((v, i) => expect(klappLaenge(SEILE[i], null)).toBeCloseTo(v, 1));
    for (const st of SEILE) {
      const l = dist(st[0], st[1]); expect(klappLaenge(st, null)).toBeCloseTo(l, 9);
      for (const f of KLAPP_FEHLER) {
        expect(Math.abs(klappLaenge(st, f) - l), f).toBeGreaterThan(0.04 * l);
        const q = pfad0(klappBild(st, f)); expect(q / 3, 'Bild massstäblich').toBeCloseTo(klappLaenge(st, f), 1);
      }
      // y und z an jedem Ende verschieden: Der Fehler «y statt z» ist an den Zahlen erkennbar
      for (const P of st) expect(P[1]).not.toBe(P[2]);
      // rechter Winkel beim richtigen Umklappen, nicht bei «schief»
      const winkel = (f: 'schief' | null) => { const [a] = klappPunkte(st, f), u = [a[0] - st[0][0], a[1] - st[0][1]], g = [st[1][0] - st[0][0], st[1][1] - st[0][1]]; return Math.abs(u[0] * g[0] + u[1] * g[1]) / Math.hypot(...u) / Math.hypot(...g); };
      expect(winkel(null)).toBeLessThan(1e-9); expect(winkel('schief')).toBeGreaterThan(0.3);
    }
  });
});
/** Länge der gestrichelten Linie mit data-wahr. */
function pfad0(s: Element) { const l = s.querySelector('[data-wahr]')!, z = (a: string) => Number(l.getAttribute(a)); return Math.hypot(z('x2') - z('x1'), z('y2') - z('y1')); }

describe('dgk6 Deckblech', () => {
  it('Werte: Fläche mit dem Kreuzprodukt im Raum', () => {
    expect(blechHoehe({ b: 80, b2: 50, dy: 48, dz: 64 }, 'wahr')).toBe(80); expect(blechFlaeche({ b: 80, b2: 50, dy: 48, dz: 64 })).toBe(52);
    const kreuz = (a: P3, b: P3, c: P3) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); return Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) / 2; };
    for (const p of BLECHE) { const [a, b, c, d] = blechEcken(p); expect((kreuz(a, b, c) + kreuz(a, c, d)) / 100).toBeCloseTo(blechFlaeche(p), 9); }
  });
  it('Nur ein Zuschnitt ist kongruent zum Blech', () => viele('dgk6', 60, ({ p, w }: { p: (typeof BLECHE)[number]; w: (typeof BLECH_ARTEN)[number][] }) => {
    const E = blechEcken(p), soll = E.map((q, i) => dist(q, E[(i + 1) % 4])), s = blechBild(p, { wahl: w });
    const F = [...s.querySelectorAll('[data-flaeche]')].slice(1).map(pfad), gut = F.map((q) => q.every((v, i) => Math.abs(dist(v, q[(i + 1) % 4]) / 1.5 - soll[i]) < 0.1));
    expect(F.length).toBe(4); expect(gut.filter(Boolean).length).toBe(1); expect(gut.indexOf(true)).toBe(asks('dgk6', { p, w })[0].a);
    const h = BLECH_ARTEN.map((a) => blechHoehe(p, a)).sort((a, b) => a - b); for (let i = 1; i < 4; i++) expect(h[i] / h[i - 1], 'im Bild gut unterscheidbar').toBeGreaterThan(1.15);
  }));
});

describe('dgk7 Seil durch den Pfosten', () => {
  it('Werte von Hand', () => {
    const soll: [P3, P3, string][] = [[[100, 50, 40], [50, 75, 65], 'vorn'], [[100, 40, 40], [40, 55, 70], 'rechts'], [[100, 50, 40], [50, 25, 65], 'hinten'], [[90, 40, 35], [50, 60, 55], 'vorn']];
    PFOSTEN.forEach((p, i) => { const q = durchstoss(p); q.G.forEach((v, j) => expect(v).toBeCloseTo(soll[i][0][j], 9)); q.H.forEach((v, j) => expect(v).toBeCloseTo(soll[i][1][j], 9)); expect(q.aus).toBe(soll[i][2]); });
  });
  it('G und H liegen auf dem Seil, zwischen ihnen liegt es im Pfosten, nicht an einer Ecke', () => viele('dgk7', 200, ({ p, o }: { p: Pfosten; o: number[][] }) => {
    const { A, B, x, y } = p, innen = (t: number) => { const q = A.map((a, i) => a + (B[i] - a) * t); return q[0] >= x[0] && q[0] <= x[1] && q[1] >= y[0] && q[1] <= y[1] && q[2] >= 0 && q[2] <= PH; };
    const t = [...Array(20001)].map((_, i) => i / 20000).filter(innen), q = durchstoss(p);
    expect(t[0]).toBeCloseTo(q.tG, 3); expect(t[t.length - 1]).toBeCloseTo(q.tH, 3);
    expect(Math.min(Math.abs(q.H[0] - x[0]) + (q.aus === 'rechts' ? 99 : 0), ...y.map((v) => Math.abs(q.H[1] - v) + (q.aus === 'rechts' ? 0 : 99))), 'Abstand zur Ecke').toBeGreaterThanOrEqual(10);
    const a = asks('dgk7', { p, o }); expect(a[0].opts![a[0].a!]).toContain({ vorn: 'vordere', rechts: 'rechte', hinten: 'hintere' }[q.aus]);
    expect(A[2]).toBeGreaterThan(0); expect(Math.max(A[2], B[2])).toBeLessThan(PH);
    // verdeckt: hinten austretend in V, rechts austretend in SL
    const v = [...pfostenBild(p, true).querySelectorAll('[data-verdeckt]')].map((e) => e.getAttribute('data-verdeckt'));
    expect(v.includes('V')).toBe(q.aus === 'hinten'); expect(v.includes('SL')).toBe(q.aus === 'rechts');
  }));
});

describe('dgk8 Kegel', () => {
  it('Werte von Hand', () => {
    expect(scheitel({ D: 120, h: 90, e: 20, z: 30 })).toBeCloseTo(60, 9); expect(2 * halbeBreite({ D: 120, h: 90, e: 20, z: 30 }, 30)).toBeCloseTo(69.28, 2);
    expect(scheitel({ D: 100, h: 100, e: 15, z: 40 })).toBeCloseTo(70, 9); expect(2 * halbeBreite({ D: 100, h: 100, e: 15, z: 40 }, 40)).toBeCloseTo(51.96, 2);
  });
  it('Hyperbel liegt auf Kegel und Ebene, Bild hat die gleiche Höhe und Breite', () => {
    for (const p of KEGEL) {
      for (let i = -10; i <= 10; i++) { const [x, y, z] = hyperbel(p, i / 10); expect(x).toBe(p.e); expect(Math.hypot(x, y)).toBeCloseTo((p.D / 2) * (1 - z / p.h), 9); }
      expect(hyperbel(p, 0)[2]).toBeCloseTo(scheitel(p), 9); expect(hyperbel(p, 1)[2]).toBeCloseTo(0, 9); expect(p.z).toBeLessThan(0.75 * scheitel(p));
      const q = kurve(kegelBild(p, true), 'SL'); expect(breite(q) / hoehe(q)).toBeCloseTo((2 * halbeBreite(p, 0)) / scheitel(p), 2);
    }
  });
});

describe('dgk9 Übergang', () => {
  it('Werte: von Hand und im Raum', () => {
    expect(uebLaengen({ D: 140, a: 60, h: 120 })).toEqual({ l: 50, w: 130 });
    for (const p of UEBERGANG) {
      const [E, P] = uebKante(p); expect(uebLaengen(p).w).toBeCloseTo(dist(E, P), 9);
      expect(Math.hypot(P[0], P[1])).toBeCloseTo(p.D / 2, 9); expect(Math.hypot(E[0], E[1]), 'Vierkant liegt in der Draufsicht im Kreis').toBeLessThan(p.D / 2);
      const s = uebergangBild(p, true), m = Math.min(200 / p.D, 180 / p.h); expect(pfad0(s) / m).toBeCloseTo(uebLaengen(p).w, 1);
    }
  });
});

it('Strecken im Bild bleiben im positiven Bereich', () => {
  for (const st of [...SEILE, ...Object.values(STAEBE).flat()] as Strecke[]) for (const P of st) for (const v of P) expect(v).toBeGreaterThan(0);
});

describe('Bild-Erklärung und Seil im Pfosten', () => {
  it('eigener Einstieg statt Bausteine nach Farben, Lösungsbild am Schluss', () => {
    const k = FAECHER.flatMap((f) => f.kapitel).find((x) => x.id === 'geometrie')!;
    for (const t of k.aufgaben.filter((x) => x.karte === 'klausur' && x.draw)) for (let i = 0; i < 5; i++) {
      const p = t.gen(), s = t.erklaerung!(p).schritte, caps = s.map((x) => x.cap).join(' | ');
      expect(caps, t.id).not.toMatch(/Resultierende|Kräfte|Energie|gelagert/);
      expect(caps.split('Formel ohne Zahlen').length, t.id).toBeLessThanOrEqual(2);
      const roh = (e: Element) => e.outerHTML.replace(/s\d+(?=[A-Za-z"])/g, ''); // ohne laufende Bildnummer
      expect(roh((s.at(-1)!.bild as () => SVGSVGElement)()) === roh(t.loesungsbild!(p)!), t.id).toBe(true);
    }
  });
  it('dgk7: Seil im Holz ist in allen drei Ansichten gestrichelt (TopDesign S. 250)', () => {
    for (const p of PFOSTEN) expect([...pfostenBild(p, true).querySelectorAll('[data-innen]')].map((e) => e.getAttribute('data-innen'))).toEqual(['V', 'D', 'SL']);
  });
});
