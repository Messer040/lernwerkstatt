// Regeln für jede Aufgabe des Zeichnungs-Baukastens (läuft in aufgaben.test.ts für alle Zufallswerte mit).
import { expect } from 'vitest';
import {
  abstandStelle, isFehlerbild, isMasse, maxPunkte, masseLoesung, pruefeFehlerbild, pruefeKanten, pruefeMasse, punkteVon, sollStrich, stuecke, tippPunkt, trefferStelle,
} from '../src/core/baukasten';
import { baukastenKontrollbild, baukastenLoesungsbild } from '../src/core/ui/baukasten';
import type { FehlerbildAsk, KantenAsk, MasseAsk, SchaltplanAsk } from '../src/core/types';
import { isZeichnen, type ZeichnenAsk } from '../src/core/zeichnen';
import { pruefeZeichenblatt } from './zeichnen-pruefung';
import { fuehre, isSchaltplan, pruefeSchaltplan, sollNetze } from '../src/core/schaltplan';
import { loesungsWahl } from '../src/core/ui/schaltplan';

/** Kleinster Abstand zweier Tippziele in Bildeinheiten. Bei 640 Breite und 390 px Handy sind 34 Einheiten rund 19 px. */
const ABSTAND = 30;
const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const eindeutig = (x: string[], was: string) => expect(new Set(x).size, was).toBe(x.length);

export function pruefeBaukastenAufgabe(id: string, a: MasseAsk | FehlerbildAsk | KantenAsk | SchaltplanAsk | ZeichnenAsk) {
  for (const s of [a.basis(), baukastenLoesungsbild(a), baukastenKontrollbild(a)]) {
    expect(s.tagName).toBe('svg');
    expect(s.outerHTML, `${id}: Zahl fehlt im Bild`).not.toMatch(/NaN|undefined|Infinity/);
  }
  expect(maxPunkte(a)).toBeGreaterThan(0);
  if (isZeichnen(a)) pruefeZeichenblatt(id, a);
  else if (isSchaltplan(a)) schaltplan(id, a);
  else if (isMasse(a)) masse(id, a);
  else if (isFehlerbild(a)) fehlerbild(id, a);
  else kanten(id, a);
}

function masse(id: string, a: MasseAsk) {
  eindeutig(a.masse.map((m) => m.id), `${id}: Mass-ids`);
  eindeutig(a.orte.map((o) => o.id), `${id}: Ort-ids`);
  const orte = new Set(a.orte.map((o) => o.id));
  const los = masseLoesung(a);
  const u = pruefeMasse(los, a);
  expect(u.ok, `${id}: Lösung gilt als richtig`).toBe(true);
  expect(punkteVon(u, a)).toBe(maxPunkte(a));
  expect(a.orte.length, `${id}: mindestens ein falscher Ort`).toBeGreaterThan(a.masse.filter((m) => m.richtig.length).length);
  a.orte.forEach((o, i) => a.orte.slice(i + 1).forEach((q) => expect(dist(tippPunkt(o), tippPunkt(q)), `${id}: Orte ${o.id} und ${q.id} zu nahe`).toBeGreaterThanOrEqual(ABSTAND)));
  for (const m of a.masse) {
    expect(m.warum, `${id}: warum bei ${m.label}`).toBeTruthy();
    m.richtig.forEach((r) => expect(orte.has(r), `${id}: Ort ${r}`).toBe(true));
    for (const o of a.orte.filter((x) => !m.richtig.includes(x.id))) {
      expect(m.msg?.[o.id] ?? (m.richtig.length ? o.msg : m.warum), `${id}: Meldung für ${m.label} an ${o.id}`).toBeTruthy();
      const w = pruefeMasse({ ...los, [m.id]: o.id }, a);
      expect(w.ok).toBe(false);
      expect(punkteVon(w, a)).toBeLessThan(maxPunkte(a));
    }
  }
}

function fehlerbild(id: string, a: FehlerbildAsk) {
  eindeutig(a.stellen.map((s) => s.id), `${id}: Stellen-ids`);
  eindeutig(a.stellen.map((s) => s.name), `${id}: Namen der Stellen`);
  const f = a.stellen.filter((s) => s.fehler);
  expect(f.length, `${id}: mindestens ein Fehler`).toBeGreaterThan(0);
  expect(a.stellen.length - f.length, `${id}: mindestens 3 richtige Stellen`).toBeGreaterThanOrEqual(3);
  if (a.gruende) eindeutig(a.gruende, `${id}: Gründe`);
  for (const s of a.stellen) {
    expect(s.msg, `${id}: Meldung ${s.name}`).toBeTruthy();
    // Mitte der Stelle trifft diese Stelle
    const x = (s.x + (s.x2 ?? s.x)) / 2, y = (s.y + (s.y2 ?? s.y)) / 2;
    expect(trefferStelle(a.stellen, x, y)?.id, `${id}: Mitte von «${s.name}» trifft eine andere Stelle`).toBe(s.id);
    for (const q of a.stellen) if (q !== s) expect(abstandStelle(q, x, y), `${id}: «${q.name}» zu nahe an «${s.name}»`).toBeGreaterThanOrEqual(ABSTAND * 0.6);
    if (s.fehler && a.gruende) expect(a.gruende[s.grund ?? -1], `${id}: Grund für ${s.name}`).toBeTruthy();
  }
  const los = Object.fromEntries(f.map((s) => [s.id, s.grund ?? null]));
  const u = pruefeFehlerbild(los, a);
  expect(u.ok, `${id}: Lösung gilt als richtig`).toBe(true);
  expect(punkteVon(u, a)).toBe(maxPunkte(a));
  // alles antippen bringt nie die volle Punktzahl
  expect(punkteVon(pruefeFehlerbild(Object.fromEntries(a.stellen.map((s) => [s.id, s.grund ?? 0])), a), a)).toBeLessThan(maxPunkte(a));
}

function kanten(id: string, a: KantenAsk) {
  a.punkte.forEach((p, i) => a.punkte.slice(i + 1).forEach((q) => expect(dist(p, q), `${id}: Punkte ${p} und ${q} zu nahe`).toBeGreaterThanOrEqual(ABSTAND)));
  const da = (p: number[]) => a.punkte.some((q) => q[0] === p[0] && q[1] === p[1]);
  const benutzt = new Set<string>();
  for (const k of a.soll) {
    expect(k.warum, `${id}: warum bei ${k.name}`).toBeTruthy();
    expect(da(k.von) && da(k.bis), `${id}: ${k.name}: Endpunkte fehlen in punkte`).toBe(true);
    if (k.kreis) expect(a.kreis, `${id}: Werkzeug Kreis fehlt`).toBe(true);
    expect((a.arten ?? ['breit']).includes(k.art ?? 'breit'), `${id}: Linienart ${k.art}`).toBe(true);
    benutzt.add(String(k.von)); benutzt.add(String(k.bis));
    // Kante darf nicht schon gezeichnet sein
    const vor = new Set((a.vorhanden ?? []).flatMap(([x1, y1, x2, y2]) => stuecke({ von: [x1, y1], bis: [x2, y2] }, a.punkte)));
    expect(stuecke(k, a.punkte).some((s) => vor.has(s)), `${id}: ${k.name} ist schon gezeichnet`).toBe(false);
  }
  expect(a.punkte.length, `${id}: falsche Punkte als Ablenkung`).toBeGreaterThan(benutzt.size);
  const los = a.soll.map(sollStrich);
  const u = pruefeKanten(los, a);
  expect(u.ok, `${id}: Lösung gilt als richtig: ${u.msg}`).toBe(true);
  expect(punkteVon(u, a)).toBe(maxPunkte(a));
  if (los.length > 1) {
    const w = pruefeKanten(los.slice(1), a);
    expect(w.ok).toBe(false);
    expect(punkteVon(w, a)).toBeLessThan(maxPunkte(a));
  }
}

/** Schaltplan: Musterlösung funktioniert im Probelauf, jede einzelne fehlende Leitung und jedes falsche Bauteil fällt auf. */
function schaltplan(id: string, a: SchaltplanAsk) {
  eindeutig(a.klemmen.map((k) => k.id), `${id}: Anschluss-ids`);
  const wahl = loesungsWahl(a.plaetze), fest = a.fest ?? [];
  const u = pruefeSchaltplan(a.soll, wahl, a);
  expect(u.ok, `${id}: Lösung gilt als richtig: ${u.msg}`).toBe(true);
  expect(u.msg, `${id}: Musterlösung entspricht nicht dem Soll`).toBeUndefined();
  expect(punkteVon(u, a)).toBe(maxPunkte(a));
  expect(sollNetze(a).reduce((s, g) => s + g.max, 0), `${id}: überflüssige Leitung in soll`).toBe(a.soll.length);
  expect(fuehre(a, [...fest, ...a.soll]).schlecht, `${id}: Leitung ohne freien Weg (Bauteile weiter auseinander)`).toEqual([]);
  a.soll.forEach((l, i) => {
    expect(a.warum?.[i], `${id}: warum bei ${l.join(' > ')}`).toBeTruthy();
    const w = pruefeSchaltplan(a.soll.filter((_, j) => j !== i), wahl, a);
    expect(w.ok, `${id}: ohne ${l.join(' > ')} darf es nicht richtig sein`).toBe(false);
    if (a.soll.length > 1 || a.plaetze) expect(w.msg, `${id}: Meldung ohne ${l.join(' > ')}`).toBeTruthy();
    expect(punkteVon(w, a)).toBeLessThan(maxPunkte(a));
  });
  for (const p of a.plaetze ?? []) {
    eindeutig(p.optionen.map((o) => o.label), `${id}: Optionen ${p.name}`);
    for (const o of p.optionen.filter((x) => !p.richtig.includes(x.id))) {
      expect(o.msg, `${id}: Meldung für ${p.name} «${o.label}»`).toBeTruthy();
      const w = { ...wahl, [p.id]: o.id };
      expect(pruefeSchaltplan(a.soll, w, a).ok).toBe(false);
      // Falsches Bauteil muss auch im Probelauf auffallen, sonst wäre die Frage nicht eindeutig
      expect(a.probe?.([...fest, ...a.soll], w).ok ?? false, `${id}: ${p.name} «${o.label}» funktioniert im Probelauf auch`).toBe(false);
    }
  }
  // Tippziele nicht zu nahe
  const pk = a.klemmen.filter((k) => k.x2 === undefined);
  pk.forEach((k, i) => pk.slice(i + 1).forEach((q) => expect(dist([k.x, k.y], [q.x, q.y]), `${id}: ${k.name} und ${q.name} zu nahe`).toBeGreaterThanOrEqual(28)));
}
