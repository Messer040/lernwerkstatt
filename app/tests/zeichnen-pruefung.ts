// Regeln für jedes Zeichenblatt (läuft in aufgaben.test.ts mit und in zeichen-trainer.test.ts für jede Variante).
import { expect } from 'vitest';
import {
  bewerte, drin, flaechenKarte, freieEcken, fuelle, istRund, istStrecke, leereZeichnung, loesungsLinien, mitRundungen, musterZeichnung, pruefeZeichnen, radiusRaster, type Zeichnung, type ZeichnenAsk,
} from '../src/core/zeichnen';

const geprueft = new Set<string>();
export function pruefeZeichenblatt(id: string, a: ZeichnenAsk) {
  const schluessel = id + JSON.stringify([a.daten, a.geg, a.sol]);
  if (geprueft.has(schluessel)) return; // gleiche Variante nicht 50-mal prüfen
  geprueft.add(schluessel);
  const raster = (v: number) => Math.abs(v / a.snap - Math.round(v / a.snap)) < 1e-6;
  const [bx, by, bw, bh] = a.box;
  expect(bw, `${id}: Blatt breiter als 125 mm ist am Handy zu klein`).toBeLessThanOrEqual(125);
  expect(a.beleg.text.length, `${id}: Beleg`).toBeGreaterThan(10);
  for (const [i, sol] of [a.sol, ...(a.alt ?? [])].entries()) {
    const wo = `${id}${i ? ` (Lösung ${i + 1})` : ''}`;
    for (const g of sol) {
      expect(g.n.length, `${wo}: Name`).toBeGreaterThan(2);
      expect(g.n.length, `${wo}: Name zu lang «${g.n}»`).toBeLessThanOrEqual(60);
      expect(g.w.length, `${wo} ${g.n}: Begründung`).toBeGreaterThan(10);
      for (const l of g.s ?? []) {
        const p = istRund(l) ? [l.x, l.y] : istStrecke(l) ? [l.x1, l.y1, l.x2, l.y2] : [];
        expect(p.length, `${wo} ${g.n}: Freihandlinien kann man nicht zeichnen`).toBeGreaterThan(0);
        expect(p.every(raster), `${wo} ${g.n}: Punkt ${p} liegt nicht auf dem Raster ${a.snap}`).toBe(true);
        if (istRund(l)) { const rr = l.r / radiusRaster(a); expect(Math.abs(rr - Math.round(rr)), `${wo} ${g.n}: Radius ${l.r} ist auf dem Raster ${a.snap} nicht zeichenbar`).toBeLessThan(1e-6); expect(l.r * 2 % 1, `${wo} ${g.n}: Radius ${l.r}`).toBe(0); if (l.drei) expect(a.drei, `${wo}: ¾-Kreis anbieten`).toBe(true); }
        for (let j = 0; j < p.length; j += 2) expect(p[j] >= bx && p[j] <= bx + bw && p[j + 1] >= by && p[j + 1] <= by + bh, `${wo} ${g.n}: Punkt ${p} ausserhalb vom Blatt`).toBe(true);
      }
      for (const [, , r] of g.e ?? []) expect(a.radien, `${wo} ${g.n}: Radius ${r} anbieten`).toContain(r);
    }
    // Musterlösung gibt volle Punkte
    const m = musterZeichnung(a, sol), b = bewerte(a, m);
    expect(b.gr.map((x, j) => (x === 'ok' ? 'ok' : `${b.sol[j].n}: ${x}`)), `${wo}: Musterlösung`).toEqual(b.gr.map(() => 'ok'));
    expect([b.zuviel, b.eckenZuviel, b.fehlt, b.leer], `${wo}: Musterlösung ohne Abzug`).toEqual([[], [], 0, false]);
    expect(pruefeZeichnen(m, a).ok, wo).toBe(true);
    // Rundungen greifen wirklich, Schraffurflächen sind geschlossen
    const li = loesungsLinien(a, sol), k = flaechenKarte(mitRundungen(li, m.e), a.box), ecken = freieEcken(li);
    for (const e of m.e) expect(ecken.some((q) => Math.hypot(q[0] - e[0], q[1] - e[1]) < 0.3), `${wo}: Ecke ${e} hat nicht genau zwei Kanten`).toBe(true);
    expect(mitRundungen(li, m.e).length - li.length, `${wo}: Rundung ohne Platz`).toBe(m.e.length);
    for (const q of [...m.h.map((h) => [h.x, h.y]), ...(a.schwarz ?? []), ...(a.gh ?? [])]) expect(fuelle(k, q[0], q[1]), `${wo}: Fläche bei ${q} ist offen oder der Punkt liegt auf einer Linie`).not.toBeNull();
    for (const q of a.leer ?? []) { const f = fuelle(k, q[0], q[1]); if (f) for (const h of m.h) expect(drin(k, f, h.x, h.y), `${wo}: Fläche ${q} ist zugleich verboten und verlangt`).toBe(false); }
    // Jede Gruppe zählt wirklich
    sol.forEach((g, j) => {
      const ohne: Zeichnung = musterZeichnung(a, sol.map((x, n) => (n === j ? { ...x, s: [], h: undefined, e: undefined } : x)));
      ohne.weg = ohne.weg.filter((w) => a.geg[w].f !== j);
      expect(pruefeZeichnen(ohne, a).ok, `${wo}: fehlt «${g.n}», ist trotzdem alles richtig`).toBe(false);
      // falsche Linienart gibt keine volle Punktzahl
      if (g.s?.length) {
        const art = musterZeichnung(a, sol.map((x, n) => (n === j ? { ...x, s: x.s!.map((l) => ({ ...l, a: l.a === 'b' ? 's' : 'b' }) as typeof l) } : x)));
        expect(bewerte(a, art).p, `${wo} ${g.n}: falsche Linienart bleibt unbemerkt`).toBeLessThan(sol.length);
      }
    });
    // Reihenfolge und Strichrichtung sind egal
    const um: Zeichnung = { ...m, linien: [...m.linien].reverse().map((l) => (istStrecke(l) ? { ...l, x1: l.x2, y1: l.y2, x2: l.x1, y2: l.y1 } : l)) };
    expect(bewerte(a, um).p, `${wo}: umgekehrt gezeichnet`).toBe(sol.length);
  }
  // Am Anfang ist noch nichts gelöst
  const start = bewerte(a, leereZeichnung());
  expect(start.gr.map((x, j) => (x === 'no' ? 'no' : `${start.sol[j].n}: schon gelöst`)), `${id}: Startbild`).toEqual(start.gr.map(() => 'no'));
}
