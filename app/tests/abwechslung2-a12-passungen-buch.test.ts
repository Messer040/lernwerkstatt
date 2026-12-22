// Abwechslung Runde 2 (a12): erste Werte jeder Rechenaufgabe von Hand gerechnet, Tabellenwerte aus den Seitenbildern des Tabellenbuchs.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { probeWerte } from '../src/core/erst';
import { REGEL_TB } from '../src/faecher/zeichnung/gewinde/daten';
import { w37 } from '../src/faecher/zeichnung/passungen/abwechslung';
import { tolM } from '../src/faecher/zeichnung/bemassung/abwechslung';
import { ISO } from '../src/faecher/zeichnung/passungen/aufgaben';

const zeichnung = FAECHER.find((f) => f.id === 'zeichnung')!;
const aufgabe = (id: string) => zeichnung.kapitel.flatMap((k) => k.aufgaben).find((t) => t.id === id)!;
/** Antworten beim ersten Aufruf: Zahl oder Text der richtigen Auswahl. */
const antworten = (id: string) => {
  const t = aufgabe(id), p = probeWerte(t);
  return t.asks(p).map((a) => ('opts' in a ? a.opts[a.a] : (a as { v: number }).v));
};

/** Handrechnung zu den ersten Werten */
const HAND: Record<string, (number | string)[]> = {
  // ES +25, es −25, ei −50: 0 − (−25) = 25; 25 + 50 = 75; +40 → es +15, ei −10
  pa36: [25, 75, 'Mindestspiel', 'Übergangspassung'],
  // TB S. 108: 50 g6 −9/−25 (H7 +25), 55 g6 −10/−29 (H7 +30)
  pa37: [-9, -25, 50, 59, 'Höchstspiel grösser, Grad bleibt IT6'],
  // 16 0/−0,04: 15,97 15,99 16,01 15,98 16,02 15,95 15,99 16,00 15,98 16,01 → 3 zu dick, 1 zu dünn, Mittel 15,99
  pa38: [3, 1, 60, 0.01, 'Den Durchmesser kleiner fertigen'],
  // max 40,3 − 35,8 − 2·1,45 = 1,6; min 40 − 35,9 − 2·1,55 = 1,0
  pa39: [1.6, 1, 0.6, 'die Weite der Gabel'],
  pa40: [25, -9, -25, 'g6', 'Spielpassung'],
  bm36: [3, 3, 70, 5, 'Als Hilfsmass eintragen: (40)'],
  // B: L = 140 = 2a + 5·22 → 15; C: L = 190 = 40 + 6·25 → n = 7; D: 24 + 90 = 114
  bm37: [15, 7, 114, 'Nein, es ergibt sich aus den anderen'],
  // Rest 35 ± (0,3 + 0,2 + 0,3)
  bm38: [0.3, 0.2, 35.8, 34.2, 'c direkt bemassen, dafür a oder b weglassen'],
  bm39: [5, 85, 'Der Abstand der Bohrungsmitte von unten', 'Nur von einer der beiden Kanten aus', 6],
  // TB S. 102, 18…80: Grad 7 → 10/1,6; Grad 6 → 6,3/0,8
  ob35: [10, 1.6, 6.3, 0.8, 'Rund-Längsschleifen'],
  ob36: [12, 3, 12, 6, 'Sie geht nur grob, die Profilform zählt'],
  ob37: [2, 'Nur an eine der beiden Linien', 'Kein Symbol, die Sammelangabe genügt', 'Ra 6,3 mit leerem Symbol in Klammern'],
  // gut: 1, 3, 6, 8; nur Rz: 2, 5
  ob38: [4, 2, 6, 'Eine einzelne tiefe Rille in der Fläche', 'Kein Messwert darf über dem Grenzwert liegen'],
  // TB S. 284: digitaler Messschieber G = 20 µm; 100,03 − 100 = +30
  ma7: [30, 20, 'Nicht mehr benutzen, G ist überschritten', -30],
  ma8: [12, 11.95, 11.99, 'Gut, der Bolzen passt', 'Ein gutes Teil wäre aussortiert'],
  // 15,04 + 5,01; 36,95 + 5,01 + 8,02; 36,95 + 10,02 + 16,04
  mn6: [20.05, 49.98, 63.01, 'Ja, er liegt in der Toleranz'],
  // 30,00/29,99 · 29,98/29,97 · 29,95/29,93
  ms8: [1, 10, 0.07, 'kegelig', 'Nein, Form und Rundheit bleiben unbekannt'],
  // 5,1 : tan 60° = 2,944; 40 − 5 − 2,94 = 32,06; − 8,3 = 23,76
  gw60: [10.2, 8.3, 2.94, 32.06, 23, 'Nein, es fehlt ein wenig'],
  gw61: ['M10', 8.5, 'M12', 32.3, 'Das Gewinde trägt weniger, die Gänge sind zu flach'],
  gw62: [2, 1, 5, 1, 'Breite Volllinie bis zum Aussen-⌀'],
  // TB S. 90: P 1,5 → d − 2,3, g₁ 3,2, r 0,8; P 2,5 → d − 3,6
  gw63: ['Nach der Steigung 1,5 mm', 17.7, 3.2, 0.8, 16.4],
  // TB S. 249: Nenn-⌀ 8, d₁ max. 8,8, s 1,5
  nt20: [8.8, 8, 0.8, 1.5, 'Er federt und spannt sich im Loch fest', 'Er darf nicht ganz geschlossen sein'],
  nt21: [38, 35, 20, 'Zylinderstift ISO 2338 – 10 m6 × 35 – St'],
  // TB S. 279: ⌀40 → d₂ 37,5 h12, m 1,85 H13; IT12 = 0,25, IT13 = 0,14; gut: 37,40/1,90 · 37,25/1,99 · 37,50/1,95
  nt22: [37.5, 37.25, 1.99, 3, 'Die Nut ist zu schmal, Nacharbeit ist möglich'],
};

describe('Abwechslung Runde 2: Zeichnungstechnik (a12)', () => {
  for (const [id, soll] of Object.entries(HAND)) it(`${id}: erste Werte wie von Hand`, () => {
    const ist = antworten(id);
    expect(ist.length).toBe(soll.length);
    soll.forEach((v, i) => (typeof v === 'string' ? expect(ist[i]).toBe(v) : expect(ist[i] as number).toBeCloseTo(v, 3)));
  });

  it('Passungen (TB S. 108): eigene Tabelle stimmt mit der Tabelle des Kapitels überein', () => {
    for (const i of [0, 1, 2, 3]) for (const k of ['g6', 'f7'] as const) {
      const w = w37({ i, k });
      const band = (n: number) => Object.keys(ISO).find((b) => { const [u, o] = b.split('-').map(Number); return n > u && n <= o; });
      for (const [n, es, ei, ES] of [[w.n1, w.es1, w.ei1, w.ES1], [w.n2, w.es2, w.ei2, w.ES2]]) {
        const b = band(n);
        if (!b) continue;
        const z = ISO[b as keyof typeof ISO];
        expect([n, k, z[k], z.H7[1]]).toEqual([n, k, [ei, es], ES]);
      }
    }
  });

  it('Allgemeintoleranz m (TB S. 112): Grenzen der Bereiche', () => {
    expect([3, 6, 7, 30, 31, 120, 121, 400, 401].map(tolM)).toEqual([0.1, 0.1, 0.2, 0.2, 0.3, 0.3, 0.5, 0.5, 0.8]);
  });

  it('Kernlochbohrer (TB S. 214) für die Aufgaben gw60 und gw61', () => {
    expect([6, 8, 10, 12, 16].map((d) => REGEL_TB[d].bohrer)).toEqual([5, 6.8, 8.5, 10.2, 14]);
  });
});
