// Wiederverwendbares Bild «Stromlaufplan mit Messgerät und Messpunkten».
// messplan(plan, optionen): beliebiger PlanDef aus steuerung/schaltung, dazu Messpunkte, Voltmeter oder Ohmmeter mit Messleitungen,
// Unterbruch (rotes Kreuz), Fehlerblitz, stehende Sicherungen und eine Tabelle mit Messwerten.
// Referenz: Automatiker-Lehrgang s122-1, s123-2, s125-2 (Darstellung von Messgerät und Fehlerpfeil), eigene Schaltungen.
import { blatt, C, el, line, txt } from '../../../core/draw/svg';
import type { Leitung } from '../../../core/types';
import { zeichneLeitungen } from '../../../core/ui/schaltplan';
import { schaltplan, type PlanDef } from '../schaltung/plan';
import { zeichneTeil, type Bildzustand, type Teil } from '../schaltung/teile';

type S = SVGSVGElement;
export const ROT = '#c8281e';
const FS = 18;
const FETT = { 'font-size': FS, 'font-weight': 600 };

/** Plan nur zum Lesen: alles ist schon verbunden. */
export const lesePlan = (hoehe: number, teile: Teil[], fest: string[]): PlanDef => ({ hoehe, teile, fest, soll: [], faelle: [] });

/** Messpunkt auf einer Leitung. lx, ly = Lage des Buchstabens, Standard: links daneben. */
export interface Messpunkt { n: string; x: number; y: number; lx?: number; ly?: number }
export interface Meter {
  art: 'V' | 'Ω';
  x: number; y: number;
  /** Messspitzen: rot (Eingang V/Ω) und schwarz (COM) */
  rot: [number, number]; schwarz: [number, number];
  /** Anzeige unter dem Gerät */
  wert?: string;
}
export interface MessOpt {
  titel?: string;
  /** Farbe pro Leitung (von, nach) */
  farbe?: (l: Leitung) => string | undefined;
  z?: Bildzustand;
  /** Stehende Sicherung auf einer Leitung */
  sicherung?: { x: number; y: number; n?: string }[];
  punkte?: Messpunkt[];
  meter?: Meter;
  bruch?: [number, number][];
  blitz?: Blitz[];
  tabelle?: Tabelle;
  /** Anschlüsse, die trotz eingefärbter Leitung schwarz bleiben */
  kalt?: string[];
}
/** Fehlerstelle: gezackter roter Pfeil von (x1, y1) nach (x2, y2). nr = Nummer im Kreis. */
export interface Blitz { x1: number; y1: number; x2: number; y2: number; nr?: string; nx?: number; ny?: number; farbe?: string }
export interface Tabelle { x?: number; y: number; b0: number; bw: number; h?: number; zeilen: string[][]; /** Farbe pro Zelle (Zeile, Spalte) */ farbe?: (z: number, s: number) => string | undefined }

export function blitz(s: S, b: Blitz) {
  const dx = b.x2 - b.x1, dy = b.y2 - b.y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, q = Math.min(11, L * 0.16), f = b.farbe ?? ROT;
  const p = (t: number, n: number) => `${(b.x1 + dx * t - uy * n).toFixed(1)},${(b.y1 + dy * t + ux * n).toFixed(1)}`;
  const sp = 1 - 13 / L;
  s.append(el('path', { d: `M${p(0, 0)} L${p(0.56, q)} L${p(0.42, -q)} L${p(sp, 0)}`, fill: 'none', stroke: f, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }));
  s.append(el('polygon', { points: `${p(1, 0)} ${p(sp, 5.5)} ${p(sp, -5.5)}`, fill: f }));
  if (b.nr) nummer(s, b.nx ?? (b.x1 + b.x2) / 2, b.ny ?? (b.y1 + b.y2) / 2, b.nr, f);
}
/** Buchstabe oder Nummer im Kreis. */
export function nummer(s: S, x: number, y: number, t: string, farbe: string = C.L) {
  s.append(el('circle', { cx: x, cy: y, r: 12, fill: '#fff', stroke: farbe, 'stroke-width': 1.6 }));
  txt(s, x, y + 6, t, { 'font-size': FS, 'font-weight': 700, 'text-anchor': 'middle', fill: farbe });
}
/** Unterbruch: Lücke und rotes Kreuz. */
export function kreuz(s: S, x: number, y: number) {
  line(s, x, y - 9, x, y + 9, { stroke: '#fff', 'stroke-width': 6 });
  for (const d of [-1, 1]) line(s, x - 9, y - 9 * d, x + 9, y + 9 * d, { stroke: ROT, 'stroke-width': 3.4 });
}
/** Schmelzsicherung stehend: Rechteck mit durchgehender Leitung (TB S. 446). */
export function sicherungStehend(s: S, x: number, y: number, n = '–FC1') {
  s.append(el('rect', { x: x - 8, y: y - 17, width: 16, height: 34, fill: 'none', stroke: C.INK, 'stroke-width': 2 }));
  txt(s, x - 16, y + 6, n, { ...FETT, 'text-anchor': 'end' });
}
/** Messgerät als Kreis mit V oder Ω. Rote und schwarze Messleitung mit Spitze. */
export function messgeraet(s: S, m: Meter) {
  const SW = '#3a3f45', leitung = (d: string, f: string) => s.append(el('path', { d, fill: 'none', stroke: f, 'stroke-width': 2.4 }));
  const [rx, ry] = m.rot, [sx, sy] = m.schwarz, li = rx < m.x, k = li ? 1 : -1;
  leitung(`M${rx},${ry} C${rx + 60 * k},${ry} ${m.x - 76 * k},${m.y} ${m.x - 28 * k},${m.y}`, ROT);
  const hoch = sy < m.y - 60 && Math.abs(sx - m.x) < 40; // schwarze Spitze oben: gerade Leitung
  if (hoch) leitung(`M${sx},${sy} L${m.x},${m.y - 28}`, SW);
  else leitung(`M${sx},${sy} C${sx + (Math.abs(sx - m.x) < 40 ? 0 : 60 * (sx < m.x ? 1 : -1))},${sy - (Math.abs(sx - m.x) < 40 ? 40 : 0)} ${m.x},${m.y + 80} ${m.x},${m.y + 28}`, SW);
  s.append(el('circle', { cx: rx, cy: ry, r: 5, fill: ROT }), el('circle', { cx: sx, cy: sy, r: 5, fill: SW }));
  s.append(el('circle', { cx: m.x, cy: m.y, r: 28, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
  txt(s, m.x, m.y + 8, m.art, { 'font-size': 24, 'font-weight': 700, 'text-anchor': 'middle' });
  if (m.wert) {
    const tief = hoch ? 100 : 0, b = Math.max(60, m.wert.length * 11 + 18);
    s.append(el('rect', { x: m.x - b / 2, y: m.y - 64 + tief, width: b, height: 28, rx: 5, fill: '#fff3bf', stroke: '#e0b400', 'stroke-width': 1.5 }));
    txt(s, m.x, m.y - 43 + tief, m.wert, { 'font-size': 19, 'font-weight': 700, 'text-anchor': 'middle' });
  }
}
/** Tabelle mit Messwerten. Erste Spalte = Beschriftung (linksbündig, Breite b0). */
export function tabelle(s: S, t: Tabelle) {
  const x = t.x ?? 50, h = t.h ?? 32, n = t.zeilen[0].length - 1, r = x + t.b0 + n * t.bw, u = t.y + t.zeilen.length * h;
  s.append(el('rect', { x, y: t.y, width: r - x, height: h, fill: '#eef2f7' }));
  for (let i = 0; i <= t.zeilen.length; i++) line(s, x, t.y + i * h, r, t.y + i * h, { stroke: C.GRAU, 'stroke-width': 1.4 });
  for (let i = -1; i <= n; i++) { const X = i < 0 ? x : x + t.b0 + i * t.bw; line(s, X, t.y, X, u, { stroke: C.GRAU, 'stroke-width': 1.4 }); }
  t.zeilen.forEach((z, i) => z.forEach((w, j) => txt(s, j ? x + t.b0 + (j - 0.5) * t.bw : x + 8, t.y + i * h + h / 2 + 6, w, { 'font-size': FS, 'font-weight': i ? 500 : 700, 'text-anchor': j ? 'middle' : 'start', fill: t.farbe?.(i, j) ?? C.INK })));
}

/** Färbt die Anschlussstücke der Bauteile wie ihre Leitungen, dazu geschlossene Kontakte. So ist der Stromweg durchgehend sichtbar. */
export function stromweg(s: S, teile: Teil[], farbe: (klemme: string) => string | undefined, z?: Bildzustand) {
  for (const t of teile) if (t.t === 'kontakt' || t.t === 'last') {
    const id = t.id ?? t.n, a = farbe(`${id}.o`), b = farbe(`${id}.u`), { x, y } = t, w = { 'stroke-width': 2.4 };
    if (t.t === 'last') { const h = t.art === 'leuchte' ? 16 : 19; if (a) line(s, x, y, x, y + h - 1, { ...w, stroke: a }); if (b) line(s, x, y + 61 - h, x, y + 60, { ...w, stroke: b }); continue; }
    const an = !!z?.betaetigt?.has(t.n), zu = (t.art === 's') === an, o = t.art === 'o';
    if (a) { line(s, x, y, x, y + 16, { ...w, stroke: a }); if (o) line(s, x, y + 16, x + 13, y + 16, { ...w, stroke: a }); }
    if (b) line(s, x, y + 44, x, y + 60, { ...w, stroke: b });
    if (a && b && zu) line(s, x, y + 44, x + (o ? 15 : 1), y + (o ? 12 : 14), { ...w, stroke: b });
  }
}

/** Stromlaufplan mit Messgerät, Messpunkten, Fehlerstelle und Messwerttabelle. */
export function messplan(d: PlanDef, o: MessOpt = {}): S {
  const a = schaltplan(d), alle = [...(a.fest ?? []), ...a.soll];
  const unten = o.tabelle ? o.tabelle.y + o.tabelle.zeilen.length * (o.tabelle.h ?? 32) + 14 : d.hoehe;
  const s = blatt(Math.max(d.hoehe, unten), o.titel ?? 'Stromlaufplan mit Messpunkten');
  zeichneLeitungen(s, a, alle, 0, (i) => o.farbe?.(alle[i]) ?? C.INK, 2.4);
  d.teile.forEach((t) => zeichneTeil(s, t, o.z));
  if (o.farbe) stromweg(s, d.teile, (k) => (o.kalt?.includes(k) ? undefined : alle.filter((l) => l.includes(k)).map((l) => o.farbe!(l)).find(Boolean)), o.z);
  o.sicherung?.forEach((q) => sicherungStehend(s, q.x, q.y, q.n));
  o.bruch?.forEach(([x, y]) => kreuz(s, x, y));
  o.blitz?.forEach((b) => blitz(s, b));
  if (o.meter) messgeraet(s, o.meter);
  o.punkte?.forEach((p) => {
    const lx = p.lx ?? p.x - 34, ly = p.ly ?? p.y;
    line(s, p.x, p.y, lx, ly, { stroke: C.L, 'stroke-width': 1.5 });
    s.append(el('circle', { cx: p.x, cy: p.y, r: 4, fill: C.L }));
    nummer(s, lx, ly, p.n);
  });
  if (o.tabelle) tabelle(s, o.tabelle);
  return s;
}
