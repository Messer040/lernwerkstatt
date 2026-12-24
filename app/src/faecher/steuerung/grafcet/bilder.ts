// Bilder zum Kapitel «Grafcet und Ablaufsteuerung» (Paket P53, 12.12.2026). Eigene Zeichnungen im weissen Normstil.
// Grafcet-Symbole nach DIN EN 60848 wie Tabellenbuch Metall S. 440–445: Schritt = Quadrat mit Nummer oben in der Mitte,
// Anfangsschritt = doppeltes Quadrat, Transition = Querstrich mit Namen links «(1)» und Bedingung rechts,
// Aktion = Rechteck rechts vom Schritt, gespeichert = Pfeil nach oben (Aktivierung) bzw. unten (Deaktivierung), Ereignis = Fähnchen,
// alternative Verzweigung = einfache Linie, parallele Verzweigung = Doppellinie, Rückführung links mit Pfeil nach oben.
// Weg-Schritt-Diagramm wie TB S. 435 (Funktionsdiagramm): Linien 1 … n+1 = 1, Weg 1 = ausgefahren, 0 = eingefahren.
// Schrift mindestens 18 Einheiten (Handy 390 px ≥ 9 px). Aktive Schritte im Lösungsbild orange.
import { C, blatt, el, ref, txt } from '../../../core/draw/svg';
import {
  aktOben, aktText, bedText, gespeichert, nummeriere, stellungen, zylinderIn, type Ablauf, type Aktion, type Block,
} from './grafcet';

type S = SVGSVGElement;
const FS = 18;
const SQ = 44; // Schritt
const TH = 62; // Transition
const LINK = 18;
const AKTIV = '#fde3d0';
const mitte = { 'text-anchor': 'middle' };

/** Textbreite (geschätzt) ohne HTML. */
export const tw = (t: string, fs = FS) => t.replace(/<[^>]+>/g, '').length * fs * 0.57;
const L = (s: S, x1: number, y1: number, x2: number, y2: number, o: Record<string, string | number> = {}) =>
  s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 2, 'stroke-linecap': 'square', ...o }));
const R = (s: S, x: number, y: number, w: number, h: number, o: Record<string, string | number> = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: '#fff', stroke: C.INK, 'stroke-width': 2, ...o }));
/** Text mit Überstrich (HTML aus logik.ts → tspan mit text-decoration). */
function htxt(s: S, x: number, y: number, html: string, o: Record<string, string | number> = {}) {
  const t = el('text', { x, y, 'font-size': FS, fill: C.INK, ...o });
  t.innerHTML = html
    .replace(/<span style="text-decoration:overline">([^<]*)<\/span>/g, '<tspan text-decoration="overline">$1</tspan>')
    .replace(/&(?![a-z]+;)/g, '&amp;');
  s.append(t);
  return t;
}

export interface GOpt {
  /** aktive Schritte (Lösungsbild) */
  aktiv?: string[];
  /** Transition, deren Bedingung als «?» erscheint */
  frageT?: string | string[];
  /** Schritt, dessen Aktionen als «?» erscheinen */
  frageS?: string;
  /** Transition hervorheben (orange) */
  markT?: string[];
  /** Fehler zum Finden */
  fehler?: 'initEinfach' | 'parEinfach' | 'keinRueck';
  /** Bedingungen in Fachkunde-Schreibweise (·) */
  fk?: boolean;
  /** Text über dem Grafcet */
  titel?: string;
  /** Kommentare an Transitionen zeigen (Block.text) */
  kommentar?: boolean;
}

interface Mass { l: number; r: number; h: number }

/** Zuschlag für breite Buchstaben, sonst stösst «–MM1» rechts an den Rahmen. */
const breit = (t: string) => (t.match(/[MWm]/g)?.length ?? 0) * 5 + (t.match(/[QG]/g)?.length ?? 0) * 2;
const feldText = (a: Aktion) => aktText(a) + (a.zusatz ? ' ' + a.zusatz : '');
/** Abstand zwischen Aktionsfeld und Verzweigungslinie, sonst liegen Linie und Feldrand aufeinander. */
const LUFT = 14;
const aktBreite = (a: Aktion, n: string) => Math.max(tw(feldText(a)) + breit(feldText(a)) + 18, aktOben(a, n) ? tw(aktOben(a, n)) + 34 : 0, 54);
const hatOben = (a: Aktion[]) => a.some((x) => gespeichert(x.art) || ['kb', 'verz', 'begr', 'einaus'].includes(x.art));
const hatUnten = (a: Aktion[]) => a.some((x) => x.art === 'deakt');

const istFrage = (o: GOpt, n: string) => (Array.isArray(o.frageT) ? o.frageT.includes(n) : o.frageT === n);
function bedTextB(b: Extract<Block, { t: 't' }>, o: GOpt, n: string) {
  if (istFrage(o, n)) return '?';
  return bedText(b.bed, o.fk ? 'fk' : 'tb');
}

function messe(bl: Block[], o: GOpt, stapel = false): Mass {
  let l = SQ / 2, r = SQ / 2, h = 0;
  for (const b of bl) {
    if (b.t === 's') {
      const ak = b.s.akt;
      const st = stapel && ak.length > 1;
      const w = o.frageS === b.s.n ? 70 : st ? Math.max(...ak.map((x) => aktBreite(x, b.s.n))) : ak.reduce((a, x) => a + aktBreite(x, b.s.n), 0);
      r = Math.max(r, SQ / 2 + (ak.length || o.frageS === b.s.n ? LINK + w : 0));
      h += SQ + (hatOben(ak) ? 30 : 0) + (hatUnten(ak) ? 26 : 0) + (st ? (ak.length - 1) * SQ : 0);
    } else if (b.t === 't') {
      const n = b.n ?? '?';
      const bt = bedTextB(b, o, n);
      const kom = o.kommentar && b.text ? tw(b.text) + 14 : 0;
      r = Math.max(r, 16 + tw(bt) + kom);
      l = Math.max(l, 16 + tw(`(${n})`));
      h += TH;
    } else {
      const ms = b.zw.map((z) => messe(z, o, true));
      let w = 0;
      ms.forEach((m, i) => { if (i) w += ms[i - 1].r + 26 + m.l; });
      l = Math.max(l, ms[0].l);
      r = Math.max(r, w + ms[ms.length - 1].r);
      h += Math.max(...ms.map((m) => m.h)) + (b.t === 'par' ? 28 + LUFT : 20 + 2 * LUFT);
    }
  }
  return { l, r, h };
}

/** Grafcet zeichnen. Liefert das Blatt. Lange Grafcets (über 6 Schritte) vorher aufteilen. */
export function grafcetBild(bl: Block[], o: GOpt = {}): S {
  nummeriere(bl);
  const m = messe(bl, o);
  const oben = o.titel ? 40 : 16;
  const H = m.h + oben + 60;
  const s = blatt(H, 'Grafcet');
  const x0 = Math.max(m.l + 46, 70);
  if (o.titel) txt(s, 20, 26, o.titel, { 'font-size': FS, 'font-weight': 600 });
  const y0 = oben + 22;
  const yEnd = zeichne(s, bl, x0, y0, o);
  if (o.fehler !== 'keinRueck') {
    const xl = x0 - m.l - 26;
    L(s, x0, yEnd, x0, yEnd + 18); L(s, x0, yEnd + 18, xl, yEnd + 18); L(s, xl, yEnd + 18, xl, y0 - 14); L(s, xl, y0 - 14, x0, y0 - 14); L(s, x0, y0 - 14, x0, y0);
    s.append(el('path', { d: `M${xl - 6},${(y0 + yEnd) / 2 + 8} L${xl},${(y0 + yEnd) / 2 - 8} L${xl + 6},${(y0 + yEnd) / 2 + 8} Z`, fill: C.INK }));
  }
  return s;
}

function zeichne(s: S, bl: Block[], x: number, y: number, o: GOpt, stapel = false): number {
  for (const b of bl) {
    if (b.t === 's') {
      const ak = b.s.akt;
      const top = hatOben(ak) ? 30 : 0;
      if (top) L(s, x, y, x, y + top);
      const yy = y + top;
      const aktiv = o.aktiv?.includes(b.s.n);
      R(s, x - SQ / 2, yy, SQ, SQ, aktiv ? { fill: AKTIV, stroke: C.V, 'stroke-width': 3 } : {});
      if (b.s.init && o.fehler !== 'initEinfach') R(s, x - SQ / 2 + 5, yy + 5, SQ - 10, SQ - 10, { fill: 'none', ...(aktiv ? { stroke: C.V } : {}) });
      txt(s, x, yy + 24, b.s.n, { 'font-size': FS, ...mitte, 'font-weight': 600 });
      if (aktiv) s.append(el('circle', { cx: x, cy: yy + 34, r: 4, fill: C.V }));
      let ax = x + SQ / 2;
      if (o.frageS === b.s.n) {
        L(s, ax, yy + SQ / 2, ax + LINK, yy + SQ / 2);
        R(s, ax + LINK, yy, 70, SQ, { stroke: C.V, 'stroke-dasharray': '6 4' });
        txt(s, ax + LINK + 35, yy + 29, '?', { 'font-size': 22, ...mitte, fill: C.V, 'font-weight': 700 });
      } else if (ak.length) {
        L(s, ax, yy + SQ / 2, ax + LINK, yy + SQ / 2);
        ax += LINK;
        const st = stapel && ak.length > 1;
        const ws = Math.max(...ak.map((a) => aktBreite(a, b.s.n)));
        ak.forEach((a, i) => {
          const w = st ? ws : aktBreite(a, b.s.n);
          const ya = st ? yy + i * SQ : yy;
          R(s, ax, ya, w, SQ);
          txt(s, ax + 9, ya + 28, aktText(a) + (a.zusatz ? ' ' + a.zusatz : ''), { 'font-size': FS });
          if (!st || i === 0) aktZeichen(s, a, b.s.n, ax, ya);
          if (!st) ax += w;
        });
        if (st) L(s, x, yy + SQ, x, yy + ak.length * SQ);
      }
      const stH = stapel && ak.length > 1 ? (ak.length - 1) * SQ : 0;
      y = yy + SQ + stH + (hatUnten(ak) ? 26 : 0);
      if (hatUnten(ak)) L(s, x, yy + SQ + stH, x, y);
    } else if (b.t === 't') {
      const n = b.n ?? '?';
      const mark = o.markT?.includes(n);
      L(s, x, y, x, y + TH);
      L(s, x - 11, y + TH / 2, x + 11, y + TH / 2, { 'stroke-width': 3, ...(mark ? { stroke: C.V } : {}) });
      txt(s, x - 16, y + TH / 2 + 6, `(${n})`, { 'font-size': FS, 'text-anchor': 'end' });
      const bt = bedTextB(b, o, n);
      const t = htxt(s, x + 16, y + TH / 2 + 6, bt, istFrage(o, n) ? { fill: C.V, 'font-weight': 700 } : mark ? { fill: C.V } : {});
      if (b.bed.t === 'eins' && !istFrage(o, n)) t.setAttribute('text-decoration', 'underline');
      if (o.kommentar && b.text) txt(s, x + 30 + tw(bt), y + TH / 2 + 6, b.text, { 'font-size': FS, fill: C.GRAU });
      y += TH;
    } else {
      const ms = b.zw.map((z) => messe(z, o, true));
      if (b.t !== 'par') { L(s, x, y, x, y + LUFT); y += LUFT; }
      const xs: number[] = [x];
      ms.forEach((mm, i) => { if (i) xs.push(xs[i - 1] + ms[i - 1].r + 26 + mm.l); });
      const par = b.t === 'par' && o.fehler !== 'parEinfach';
      const d = b.t === 'par' ? 14 : 10;
      const xa = x - (par ? 20 : 0), xb = xs[xs.length - 1] + (par ? 20 : 0);
      const doppel = (yy: number) => { L(s, xa, yy, xb, yy); if (par) L(s, xa, yy + 5, xb, yy + 5); };
      doppel(y);
      const hmax = Math.max(...ms.map((mm) => mm.h));
      const y1 = y + d, y2 = y1 + hmax + (b.t === 'par' ? LUFT : 0);
      b.zw.forEach((z, i) => {
        if (par) L(s, xs[i], y + 5, xs[i], y1);
        else L(s, xs[i], y, xs[i], y1);
        const ye = zeichne(s, z, xs[i], y1, o, true);
        L(s, xs[i], ye, xs[i], y2 + (par ? 0 : d));
      });
      doppel(y2 + (par ? 0 : d));
      y = y2 + d + (par ? 5 : 0);
      if (par) L(s, x, y2 + 5, x, y);
      if (b.t !== 'par') { L(s, x, y, x, y + LUFT); y += LUFT; }
    }
  }
  return y;
}

/** Zeichen über bzw. unter dem Aktionsfeld (TB S. 442–443). */
function aktZeichen(s: S, a: Aktion, n: string, ax: number, yy: number) {
  const oben = aktOben(a, n);
  const pfeil = (x: number, y1: number, y2: number) => L(s, x, y1, x, y2, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  if (a.art === 'akt' || a.art === 'ereignis' || a.art === 'zverz') pfeil(ax + (a.art === 'akt' ? 12 : 18), yy, yy - 28);
  if (a.art === 'deakt') pfeil(ax + 12, yy + SQ, yy + SQ + 26);
  if (a.art === 'ereignis' || a.art === 'zverz') {
    // Fähnchen: Strich mit Dreieck nach links
    L(s, ax + 9, yy, ax + 9, yy - 26);
    s.append(el('path', { d: `M${ax + 9},${yy - 26} L${ax + 2},${yy - 22} L${ax + 9},${yy - 17} Z`, fill: C.INK }));
  }
  if (['kb', 'verz', 'begr', 'einaus'].includes(a.art)) L(s, ax + 12, yy, ax + 12, yy - 26);
  if (oben) {
    const xt = ax + (a.art === 'ereignis' || a.art === 'zverz' ? 26 : 18);
    const html = a.neg ? `<span style="text-decoration:overline">${oben}</span>` : oben;
    htxt(s, xt, yy - 8, html);
    if (a.art === 'begr') L(s, xt, yy - 27, xt + tw(oben), yy - 27, { 'stroke-width': 1.5 });
  }
}

/** Nur ein Schritt mit einer Aktion (Aktionsart erkennen). */
export function aktionBild(n: string, a: Aktion, o: { titel?: string } = {}): S {
  const s = blatt(170, o.titel ?? 'Aktion');
  const x = 120, yy = 70;
  L(s, x, yy - 30, x, yy); L(s, x, yy + SQ, x, yy + SQ + 34);
  L(s, x - 11, yy - 22, x + 11, yy - 22, { 'stroke-width': 3 });
  L(s, x - 11, yy + SQ + 22, x + 11, yy + SQ + 22, { 'stroke-width': 3 });
  R(s, x - SQ / 2, yy, SQ, SQ);
  txt(s, x, yy + 24, n, { 'font-size': FS, ...mitte, 'font-weight': 600 });
  L(s, x + SQ / 2, yy + SQ / 2, x + SQ / 2 + LINK, yy + SQ / 2);
  const ax = x + SQ / 2 + LINK, w = aktBreite(a, n);
  R(s, ax, yy, w, SQ);
  txt(s, ax + 9, yy + 28, aktText(a) + (a.zusatz ? ' ' + a.zusatz : ''), { 'font-size': FS });
  aktZeichen(s, a, n, ax, yy);
  return s;
}

/** Teile eines Grafcets mit Nummern 1–6 (wie TB S. 440, FK S. 571). */
export const TEIL_NAMEN = ['Anfangsschritt', 'Transition', 'Schritt', 'Aktion', 'Wirkverbindung', 'Rückführung'] as const;
export function teileBild(): S {
  const s = blatt(330, 'Teile eines Grafcets');
  const x = 240, lx = x - 110;
  const kreis = (cx: number, cy: number, nr: number, zx: number, zy: number) => {
    L(s, cx, cy, zx, zy, { 'stroke-width': 1, stroke: C.L });
    s.append(el('circle', { cx, cy, r: 14, fill: '#fff', stroke: C.L, 'stroke-width': 2 }));
    txt(s, cx, cy + 6, String(nr), { 'font-size': FS, ...mitte, fill: C.L, 'font-weight': 700 });
  };
  // Anfangsschritt
  R(s, x - 22, 40, 44, 44); R(s, x - 17, 45, 34, 34, { fill: 'none' }); txt(s, x, 64, '1', { 'font-size': FS, ...mitte, 'font-weight': 600 });
  L(s, x, 84, x, 146); L(s, x - 11, 115, x + 11, 115, { 'stroke-width': 3 });
  txt(s, x - 16, 121, '(1)', { 'font-size': FS, 'text-anchor': 'end' }); htxt(s, x + 16, 121, '–SJ1*–BG1');
  R(s, x - 22, 146, 44, 44); txt(s, x, 170, '2', { 'font-size': FS, ...mitte, 'font-weight': 600 });
  L(s, x + 22, 168, x + 40, 168); R(s, x + 40, 146, 110, 44); txt(s, x + 49, 174, '–QM1-14', { 'font-size': FS });
  L(s, x, 190, x, 252); L(s, x - 11, 221, x + 11, 221, { 'stroke-width': 3 });
  txt(s, x - 16, 227, '(2)', { 'font-size': FS, 'text-anchor': 'end' }); htxt(s, x + 16, 227, '–BG2');
  L(s, x, 252, x, 270); L(s, x, 270, lx, 270); L(s, lx, 270, lx, 26); L(s, lx, 26, x, 26); L(s, x, 26, x, 40);
  s.append(el('path', { d: `M${lx - 6},156 L${lx},140 L${lx + 6},156 Z`, fill: C.INK }));
  kreis(x + 110, 62, 1, x + 22, 62);
  kreis(lx + 35, 144, 2, x - 9, 117);
  kreis(x - 80, 244, 3, x - 22, 186);
  kreis(x + 220, 220, 4, x + 140, 190);
  kreis(x + 100, 230, 5, x + 31, 169);
  kreis(lx - 50, 200, 6, lx, 200);
  return s;
}

// ---------- Weg-Schritt-Diagramm (TB S. 435) ----------
export interface WOpt { titel?: string; frageZyl?: number; namen?: Record<number, string>; signale?: boolean; klein?: boolean }
/** Weg-Schritt-Diagramm eines Ablaufs: je Zylinder eine Zeile, Linien 1 … n+1 (= 1). */
export function wegSchritt(ab: Ablauf, o: WOpt = {}): S {
  const zs = zylinderIn(ab);
  const st = stellungen(ab);
  const n = ab.length + 1;
  const zeilen = zs.length + (o.signale ? zs.length * 2 : 0);
  const RH = 66;
  const H = 70 + zeilen * RH + 10 + (o.titel ? 26 : 0);
  const s = blatt(H, 'Weg-Schritt-Diagramm');
  const top = o.titel ? 26 : 0;
  if (o.titel) txt(s, 20, 24, o.titel, { 'font-size': FS, 'font-weight': 600 });
  const xL = 150, xR = 600;
  const dx = (xR - xL) / (n - 1);
  const X = (i: number) => xL + i * dx;
  txt(s, (xL + xR) / 2, top + 22, 'Schritte', { 'font-size': FS, ...mitte, fill: C.GRAU });
  for (let i = 0; i < n; i++) {
    txt(s, X(i), top + 46, i === n - 1 ? `${n}=1` : String(i + 1), { 'font-size': FS, ...mitte, 'font-weight': 600 });
    L(s, X(i), top + 54, X(i), top + 60 + zeilen * RH, { 'stroke-width': 1, stroke: '#9aa5b1' });
  }
  let row = 0;
  const zeile = (name: string, werte: number[], farbe: string, frage: boolean, stufig: boolean) => {
    const y1 = top + 70 + row * RH, y0 = y1 + 36;
    txt(s, 20, (y0 + y1) / 2 + 6, name, { 'font-size': FS, 'font-weight': 600 });
    txt(s, xL - 12, y1 + 6, '1', { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU });
    txt(s, xL - 12, y0 + 6, '0', { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU });
    L(s, xL, y1, xR, y1, { 'stroke-width': 1, stroke: '#c9d1d9' });
    L(s, xL, y0, xR, y0, { 'stroke-width': 1, stroke: '#9aa5b1' });
    if (frage) {
      txt(s, (xL + xR) / 2, (y0 + y1) / 2 + 8, '?', { 'font-size': 26, ...mitte, fill: C.V, 'font-weight': 700, stroke: '#fff', 'stroke-width': 8, 'paint-order': 'stroke' });
    } else {
      const yv = (w: number) => (w ? y1 : y0);
      let d = `M${X(0)},${yv(werte[0])}`;
      for (let i = 1; i < werte.length; i++) {
        if (stufig) d += ` L${X(i - 1)},${yv(werte[i - 1])} L${X(i - 1)},${yv(werte[i])} L${X(i)},${yv(werte[i])}`;
        else d += ` L${X(i)},${yv(werte[i])}`;
      }
      s.append(el('path', { d, fill: 'none', stroke: farbe, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    }
    row++;
  };
  for (const z of zs) zeile(o.namen?.[z] ?? `–MM${z}`, st[z], C.L, o.frageZyl === z, false);
  if (o.signale) for (const z of zs) {
    // Endschalter: eingefahren –BG(2z−1), ausgefahren –BG(2z); 1 an der Linie, wenn der Zylinder dort steht
    zeile(`–BG${2 * z - 1}`, st[z].map((w) => (w ? 0 : 1)), C.INK, false, true);
    zeile(`–BG${2 * z}`, st[z].map((w) => (w ? 1 : 0)), C.INK, false, true);
  }
  return s;
}

// ---------- Signal-Zeit-Diagramm (TB S. 441–443) ----------
export interface ZZeile { name: string; iv: [number, number][]; frage?: boolean }
/** Signal-Zeit-Diagramm: Zeilen mit Ein-Intervallen (s), Zeitachse 0 … T. */
export function zeitDiagramm(zeilen: ZZeile[], T: number, o: { titel?: string; mass?: { zeile: number; a: number; b: number; t: string }[] } = {}): S {
  const RH = 58;
  const top = o.titel ? 30 : 6;
  const H = top + zeilen.length * RH + 46;
  const s = blatt(H, 'Signal-Zeit-Diagramm');
  if (o.titel) txt(s, 20, 24, o.titel, { 'font-size': FS, 'font-weight': 600 });
  const xL = 170, xR = 550;
  const X = (t: number) => xL + (t / T) * (xR - xL);
  zeilen.forEach((z, i) => {
    const y1 = top + 14 + i * RH, y0 = y1 + 30;
    txt(s, xL - 14, (y0 + y1) / 2 + 6, z.name, { 'font-size': FS, 'text-anchor': 'end', 'font-weight': 600 });
    L(s, xL, y0, xR, y0, { 'stroke-width': 1, stroke: '#9aa5b1' });
    if (z.frage) { txt(s, (xL + xR) / 2, (y0 + y1) / 2 + 8, '?', { 'font-size': 26, ...mitte, fill: C.V, 'font-weight': 700 }); return; }
    let d = `M${X(0)},${y0}`;
    for (const [a, b] of z.iv) d += ` L${X(a)},${y0} L${X(a)},${y1} L${X(b)},${y1} L${X(b)},${y0}`;
    d += ` L${X(T)},${y0}`;
    s.append(el('path', { d, fill: 'none', stroke: i === zeilen.length - 1 ? C.V : C.INK, 'stroke-width': 3, 'stroke-linejoin': 'round' }));
  });
  for (const m of o.mass ?? []) {
    const y = top + 14 + m.zeile * RH + 44;
    L(s, X(m.a), y, X(m.b), y, { 'stroke-width': 1, stroke: C.L, 'marker-end': ref(s, 'L'), 'marker-start': ref(s, 'L') });
    txt(s, X(m.b) + 10, y + 6, m.t, { 'font-size': FS, fill: C.L }); // neben dem Pfeil: darüber läge der Text auf der Nulllinie
  }
  const ya = top + zeilen.length * RH + 14;
  L(s, xL, ya, xR, ya, { 'stroke-width': 1.5 });
  const sch = T <= 12 ? 1 : T <= 30 ? 5 : 10;
  for (let t = 0; t <= T + 1e-9; t += sch) {
    L(s, X(t), ya, X(t), ya + 6, { 'stroke-width': 1.5 });
    txt(s, X(t), ya + 26, String(t), { 'font-size': FS, ...mitte });
  }
  txt(s, xL - 14, ya + 26, 't in s', { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU });
  return s;
}

// ---------- Technologieschema (eigene Motive) ----------
export type Vorrichtung = 'stanz' | 'bohr' | 'hub' | 'praege';
export const VORRICHTUNG_NAME: Record<Vorrichtung, string> = {
  stanz: 'Stanzvorrichtung', bohr: 'Bohrvorrichtung', hub: 'Hubeinrichtung', praege: 'Prägevorrichtung',
};
/** Zylinder als Rechteck mit Stange. richtung: Stange zeigt nach 'r' (rechts) oder 'u' (unten) oder 'o' (oben). */
function zylinderT(s: S, x: number, y: number, richtung: 'r' | 'u' | 'o', name: string, aus: boolean, bgEin: string, bgAus: string) {
  const len = 110, dick = 34, hub = 50;
  const farbe = { fill: '#dde6f0', stroke: C.INK, 'stroke-width': 2 };
  if (richtung === 'r') {
    s.append(el('rect', { x, y: y - dick / 2, width: len, height: dick, ...farbe }));
    const xs = x + len + (aus ? hub : 0);
    s.append(el('rect', { x: x + 30 + (aus ? hub : 0), y: y - dick / 2 + 3, width: 10, height: dick - 6, fill: '#9fb3c8' }));
    L(s, x + 40 + (aus ? hub : 0), y, xs + 20, y, { 'stroke-width': 7, stroke: '#7d8b99' });
    txt(s, x - 10, y + 6, name, { 'font-size': FS, 'text-anchor': 'end', 'font-weight': 600 });
    // Endschalter oben auf dem Rohr
    for (const [xx, t] of [[x + 18, bgEin], [x + len - 14, bgAus]] as [number, string][]) {
      s.append(el('rect', { x: xx - 5, y: y - dick / 2 - 10, width: 10, height: 10, fill: C.L }));
      txt(s, xx, y - dick / 2 - 16, t, { 'font-size': FS, ...mitte, fill: C.L });
    }
    return xs + 20;
  }
  const sgn = richtung === 'u' ? 1 : -1;
  const y0 = richtung === 'u' ? y : y - len;
  s.append(el('rect', { x: x - dick / 2, y: y0, width: dick, height: len, ...farbe }));
  const yEnd = y + sgn * (len + (aus ? hub : 0) + 20) - (richtung === 'u' ? 0 : 0);
  L(s, x, richtung === 'u' ? y + len - 10 : y - len + 10, x, richtung === 'u' ? yEnd : y - len - (aus ? hub : 0) - 20, { 'stroke-width': 7, stroke: '#7d8b99' });
  txt(s, x - dick / 2 - 10, y0 + len / 2 + 6, name, { 'font-size': FS, 'text-anchor': 'end', 'font-weight': 600 });
  const ys = richtung === 'u' ? [y + 18, y + len - 14] : [y - 18, y - len + 14];
  [bgEin, bgAus].forEach((t, i) => {
    s.append(el('rect', { x: x + dick / 2, y: ys[i] - 5, width: 10, height: 10, fill: C.L }));
    txt(s, x + dick / 2 + 16, ys[i] + 6, t, { 'font-size': FS, fill: C.L });
  });
  return richtung === 'u' ? yEnd : y - len - (aus ? hub : 0) - 20;
}

/** Technologieschema einer Vorrichtung mit 2 Zylindern in Grundstellung (eingefahren). */
export function vorrichtung(art: Vorrichtung, o: { namen?: [string, string] } = {}): S {
  const s = blatt(340, VORRICHTUNG_NAME[art]);
  const [n1, n2] = o.namen ?? ['–MM1', '–MM2'];
  txt(s, 20, 28, VORRICHTUNG_NAME[art], { 'font-size': FS, 'font-weight': 600 });
  if (art === 'hub') {
    // Hubzylinder von unten, Verschiebezylinder links, Rollenbahn rechts
    zylinderT(s, 380, 330, 'o', n1, false, '–BG1', '–BG2');
    s.append(el('rect', { x: 330, y: 160, width: 100, height: 40, fill: C.HOLZ, stroke: C.INK, 'stroke-width': 2 }));
    txt(s, 380, 187, 'Teil', { 'font-size': FS, ...mitte });
    zylinderT(s, 110, 180, 'r', n2, false, '–BG3', '–BG4');
    L(s, 450, 160, 610, 160, { 'stroke-width': 3 });
    txt(s, 530, 148, 'Rollenbahn', { 'font-size': FS, ...mitte, fill: C.GRAU });
    return s;
  }
  // Tisch
  s.append(el('rect', { x: 120, y: 270, width: 440, height: 22, fill: '#c9d1d9', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: 330, y: 226, width: 110, height: 44, fill: C.HOLZ, stroke: C.INK, 'stroke-width': 2 }));
  txt(s, 385, 254, 'Teil', { 'font-size': FS, ...mitte });
  s.append(el('rect', { x: 450, y: 226, width: 24, height: 44, fill: '#8a96a3', stroke: C.INK, 'stroke-width': 2 }));
  zylinderT(s, 130, 248, 'r', n1, false, '–BG1', '–BG2');
  zylinderT(s, 385, 50, 'u', n2, false, '–BG3', '–BG4');
  if (art === 'bohr') {
    s.append(el('rect', { x: 365, y: 160, width: 40, height: 26, fill: '#c9d1d9', stroke: C.INK, 'stroke-width': 2 }));
    txt(s, 412, 180, '–MA1', { 'font-size': FS, fill: C.INK });
    L(s, 385, 186, 385, 206, { 'stroke-width': 4 });
  } else {
    s.append(el('rect', { x: 372, y: 180, width: 26, height: 22, fill: '#8a96a3', stroke: C.INK, 'stroke-width': 2 }));
    txt(s, 412, 200, art === 'stanz' ? 'Stempel' : 'Prägestempel', { 'font-size': FS });
  }
  return s;
}
