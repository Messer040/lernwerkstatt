// Prüft jede Aufgabe aller Fächer mit vielen Zufallswerten.
import { describe, expect, it } from 'vitest';
import { FAECHER } from '../src/faecher';
import { isChoice, isRahmen, isSetzen, isPfeile, pfeileLoesung, pruefeAuswahl, pruefePfeile, pruefeZahl, tolVon } from '../src/core/pruefen';
import { leereZeile, pruefeRahmen, pruefeSetzen, z } from '../src/core/gps';
import { isBaukasten } from '../src/core/baukasten';
import { pruefeBaukastenAufgabe } from './baukasten-pruefung';
import { fmt } from '../src/core/zahl';
import { aufgabenKarte } from '../src/core/ui/aufgabe';
import { note, waehleTest } from '../src/core/ui/seiten';

// Mehr Läufe: LAEUFE=1000 npx vitest run
const LAEUFE = Number((globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.LAEUFE ?? 50);

for (const fach of FAECHER) {
  for (const kap of fach.kapitel) {
    describe(`${fach.title} › ${kap.title}`, () => {
      it('hat eindeutige IDs und gültige Lernkarten', () => {
        const ids = kap.aufgaben.map((t) => t.id);
        expect(new Set(ids).size).toBe(ids.length);
        const karten = new Set(kap.karten.map((k) => k.id));
        for (const t of kap.aufgaben) expect(karten.has(t.karte), `${t.id}: Karte ${t.karte}`).toBe(true);
      });

      it('jede Lernkarte hat Aufgaben', () => {
        for (const k of kap.karten) expect(kap.aufgaben.some((t) => t.karte === k.id), k.id).toBe(true);
      });

      for (const t of kap.aufgaben) {
        it(`${t.id} ${t.title}`, () => {
          for (let n = 0; n < LAEUFE; n++) {
            const p = t.gen();
            const asks = t.asks(p);
            expect(asks.length).toBeGreaterThan(0);
            const worte = [t.text(p), ...(t.tipps?.(p) ?? []), ...(t.loesung?.(p) ?? [])].join(' ');
            expect(worte, `${t.id}: Platzhalter im Text`).not.toMatch(/undefined|NaN|Infinity|\[object/);
            for (const a of asks) {
              if (isBaukasten(a)) {
                pruefeBaukastenAufgabe(t.id, a);
                continue;
              }
              if (isRahmen(a)) {
                expect(a.soll.length).toBeGreaterThan(0);
                expect(pruefeRahmen(a.soll, a.soll, a.hilfe).ok, `${t.id}: Lösung gilt als richtig`).toBe(true);
                if (a.start) expect(pruefeRahmen(a.start, a.soll, a.hilfe).ok, `${t.id}: Startwerte schon richtig`).toBe(false);
                // falscher Wert gibt eine Meldung
                const falsch = a.soll.map((r) => ({ ...r, wert: '9' }));
                const u = pruefeRahmen(falsch, a.soll, a.hilfe);
                expect(u.ok).toBe(false);
                expect(u.msg).toMatch(/Toleranzwert/);
                continue;
              }
              if (isSetzen(a)) {
                const ids = (o: { id: string }[]) => o.map((x) => x.id);
                const richtig = a.bezuege.map((b) => b.richtig);
                expect(ids(a.pfeilOrte), `${t.id}: richtiger Pfeil-Ort`).toContain(a.pfeil);
                expect(pruefeSetzen(a.pfeil, richtig, a).ok).toBe(true);
                for (const o of a.pfeilOrte.filter((o) => o.id !== a.pfeil)) {
                  expect(o.msg, `${t.id}: Meldung für ${o.id}`).toBeTruthy();
                  expect(pruefeSetzen(o.id, richtig, a).ok).toBe(false);
                }
                a.bezuege.forEach((b, i) => {
                  expect(ids(b.orte), `${t.id}: richtiger Ort für ${b.name}`).toContain(b.richtig);
                  for (const o of b.orte.filter((o) => o.id !== b.richtig)) {
                    expect(o.msg, `${t.id}: Meldung für Bezug ${b.name} ${o.id}`).toBeTruthy();
                    expect(pruefeSetzen(a.pfeil, richtig.map((r, j) => (j === i ? o.id : r)), a).ok).toBe(false);
                  }
                });
                expect(a.basis()).toBeTruthy();
                continue;
              }
              if (isPfeile(a)) {
                const los = pfeileLoesung(a);
                expect(pruefePfeile(los, a).ok, `${t.id}: Lösung gilt als richtig`).toBe(true);
                expect(pruefePfeile(los.map((w) => w.map(() => null)), a).ok).toBe(false);
                a.stellen.forEach((s, i) => {
                  expect(s.gruppen.length).toBeGreaterThan(0);
                  s.gruppen.forEach((g, j) => {
                    expect(g.richtig, `${t.id}: ${s.name} ${g.k} richtig im Bereich`).toBeLessThan(g.opts.length);
                    expect(new Set(g.opts).size, `${t.id}: doppelte Optionen`).toBe(g.opts.length);
                    if (los[i][j] === null) return;
                    // jede falsche Option wird als falsch erkannt und hat eine Meldung
                    g.opts.forEach((_, x) => {
                      if (x === g.richtig) return;
                      expect(g.msg?.[x], `${t.id}: Meldung für ${s.name} ${g.k} «${g.opts[x]}»`).toBeTruthy();
                      const w = los.map((r) => [...r]);
                      w[i][j] = x;
                      expect(pruefePfeile(w, a).ok).toBe(false);
                    });
                  });
                });
                expect(a.basis()).toBeTruthy();
                continue;
              }
              if (isChoice(a)) {
                expect(a.a).toBeGreaterThanOrEqual(0);
                expect(a.a).toBeLessThan(a.opts.length);
                for (const o of a.opts) expect(o, `${t.id}: leere Option bei «${a.k}»`).toBeTruthy();
                expect(new Set(a.opts).size, `${t.id}: doppelte Optionen`).toBe(a.opts.length);
                expect(pruefeAuswahl(a.a, a).ok).toBe(true);
              } else {
                expect(Number.isFinite(a.v), `${t.id}: ${a.k} endlich`).toBe(true);
                if (a.neg) expect(a.v, `${t.id}: ${a.k} nicht null`).not.toBe(0);
                else expect(a.v, `${t.id}: ${a.k} positiv`).toBeGreaterThan(0);
                // Musterlösung, so wie sie angezeigt wird, muss als richtig gelten
                expect(pruefeZahl(String(a.v).replace('.', ','), a).ok).toBe(true);
                expect(pruefeZahl(fmt(a.v, a.d), a).ok, `${t.id}: gerundete Anzeige ${fmt(a.v, a.d)} ≠ ${a.v}`).toBe(true);
              }
            }
            for (const fe of t.fehler?.(p) ?? []) {
              const a = asks[fe.ask];
              expect(a, `${t.id}: Fehler zeigt auf Teilfrage ${fe.ask}`).toBeDefined();
              if (!a || isBaukasten(a) || isChoice(a) || isRahmen(a) || isSetzen(a) || isPfeile(a)) continue;
              // Fehlwert darf nicht mit der richtigen Antwort zusammenfallen
              expect(Math.abs(fe.v - a.v) > Math.abs(a.v) * tolVon(a), `${t.id}: Fehlwert ${fe.v} ≈ richtig ${a.v}`).toBe(true);
              const u = pruefeZahl(String(fe.v), a, [fe]);
              expect(u.ok).toBe(false);
              expect(u.msg).toBe(fe.msg);
            }
            expect(t.tipps(p).length).toBeGreaterThanOrEqual(2);
            expect(t.loesung(p).length).toBeGreaterThan(0);
            for (const s of [t.text(p), ...t.tipps(p), ...t.loesung(p)]) {
              expect(s).not.toMatch(/undefined|NaN|Infinity|\[object/);
            }
            if (t.draw) {
              const svg = t.draw(p);
              expect(svg.tagName).toBe('svg');
              expect(svg.outerHTML).not.toMatch(/NaN|undefined|Infinity/);
            }
          }
        }, Math.max(30000, LAEUFE * 100)); // viele Läufe (LAEUFE=2000) brauchen mehr Zeit als die 5 s Standard
      }

      it('Aufgabenkarten lassen sich darstellen', () => {
        for (const t of kap.aufgaben) {
          const k = aufgabenKarte(t);
          // Index wird tiefgestellt: «M_2» erscheint als M<sub>2</sub>
          expect(k.querySelector('h2')?.textContent).toBe(t.title.replace(/_/g, ''));
          expect(k.querySelector('.schriftfeld')).not.toBeNull();
        }
      });

      it('Kapiteltest wählt passende Aufgaben', () => {
        const w = waehleTest(kap.aufgaben);
        expect(w.length).toBe(Math.min(8, kap.aufgaben.length));
        expect(new Set(w).size).toBe(w.length);
      });
    });
  }
}

describe('Kern', () => {
  it('Note', () => {
    expect(note(0, 10)).toBe(1);
    expect(note(10, 10)).toBe(6);
    expect(note(5, 10)).toBe(3.5);
  });
  it('Zahlen mit Komma, Apostroph und Einheitenfehler', () => {
    const a = { k: 'F', unit: 'N', v: 1250 };
    expect(pruefeZahl("1'250", a).ok).toBe(true);
    expect(pruefeZahl('1250,0', a).ok).toBe(true);
    expect(pruefeZahl('1,25', a).msg).toMatch(/Einheiten/);
    expect(pruefeZahl('abc', a).ok).toBe(false);
  });
});

describe('Toleranzindikator prüfen', () => {
  const soll = [z('rechtwinkligkeit', '0,05', ['A'], { zone: '⌀' })];
  it('richtig, auch mit Punkt und kleinem Buchstaben', () => {
    expect(pruefeRahmen([z('rechtwinkligkeit', '0.05', ['a'], { zone: '⌀' })], soll).ok).toBe(true);
  });
  it('nennt alle Fehler', () => {
    const u = pruefeRahmen([z('parallelitaet', '0,5', [])], soll);
    expect(u.ok).toBe(false);
    expect(u.msg).toMatch(/falsche Symbol/);
    expect(u.msg).toMatch(/⌀ fehlt/);
    expect(u.msg).toMatch(/Toleranzwert/);
    expect(u.msg).toMatch(/Bezug fehlt/);
  });
  it('Formtoleranz mit Bezug', () => {
    expect(pruefeRahmen([z('ebenheit', '0,03', ['A'])], [z('ebenheit', '0,03')]).msg).toMatch(/nie einen Bezug/);
  });
  it('Bezüge vertauscht und gemeinsamer Bezug', () => {
    expect(pruefeRahmen([z('position', '0,1', ['B', 'A'])], [z('position', '0,1', ['A', 'B'])]).msg).toMatch(/Reihenfolge/);
    expect(pruefeRahmen([z('gesamtlauf', '0,05', ['A', 'B'])], [z('gesamtlauf', '0,05', ['A-B'])]).ok).toBe(false);
  });
  it('gestapelt: Zeilen vertauscht', () => {
    const s2 = [z('parallelitaet', '0,05', ['A']), z('ebenheit', '0,02')];
    expect(pruefeRahmen([s2[1], s2[0]], s2).msg).toMatch(/vertauscht/);
    expect(pruefeRahmen([s2[0]], s2).msg).toMatch(/2 Zeilen/);
  });
  it('leer', () => {
    expect(pruefeRahmen([leereZeile()], soll)).toMatchObject({ ok: false, leer: true });
  });
});

describe('GPS-Baukasten', () => {
  it('z1 und z2: 300 Zufallsaufgaben sind lösbar, z2 startet falsch', async () => {
    const { AUFGABEN } = await import('../src/faecher/zeichnung/gps-werkstatt/aufgaben');
    for (const id of ['z1', 'z2']) {
      const t = AUFGABEN.find((x) => x.id === id)!;
      for (let i = 0; i < 300; i++) {
        const p = t.gen();
        const a = t.asks(p)[0];
        if (!isRahmen(a)) throw new Error(id);
        expect(pruefeRahmen(a.soll, a.soll, a.hilfe).ok).toBe(true);
        if (id === 'z2') expect(pruefeRahmen(a.start!, a.soll, a.hilfe).ok, JSON.stringify(a.start)).toBe(false);
        expect(t.text(p)).not.toMatch(/undefined/);
      }
    }
  });
});

describe('Wissensspeicher', () => {
  for (const fach of FAECHER.filter((f) => f.wissen)) {
    it(`${fach.title}: Einträge sind vollständig und verweisen auf echte Kapitel`, () => {
      const ids = fach.wissen!.map((w) => w.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const w of fach.wissen!) {
        expect(w.titel && w.text && w.quelle && w.thema, w.id).toBeTruthy();
        expect(w.datum).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        if (w.kapitel) expect(fach.kapitel.some((k) => k.id === w.kapitel), `${w.id}: Kapitel ${w.kapitel}`).toBe(true);
        expect(`${w.text}${w.formel ?? ''}`).not.toMatch(/undefined|NaN/);
      }
    });
  }
});

describe('Tiefstellen', () => {
  it('stellt Indizes tief, aber nicht in Wörtern oder SVG', async () => {
    const { tiefstellen } = await import('../src/core/ui/dom');
    const d = document.createElement('div');
    d.innerHTML = 'F_A und F_B, P_zu, Datei_name_lang <svg><text>F_A</text></svg>';
    tiefstellen(d);
    expect(d.querySelectorAll('sub').length).toBe(3);
    expect(d.innerHTML).toContain('Datei_name_lang');
    expect(d.querySelector('svg text')?.textContent).toBe('F_A');
  });
});
