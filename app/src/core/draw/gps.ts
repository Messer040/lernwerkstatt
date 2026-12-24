// Zeichenbausteine für geometrische Tolerierung: Symbole, Toleranzindikator, Bezugsdreieck, Hinweislinie.
// Symbole werden gezeichnet, nicht als Schriftzeichen gesetzt. Viele Handys kennen ⏥ ⌭ ⌯ ⌰ nicht.
import type { GtZeile, Mod, SymId } from '../gps';
import { C, el, strichpunkt } from './svg';

type Eltern = SVGElement;

/** Zeichnet ein Symbol in ein Feld der Grösse g um (cx, cy). */
export function symbol(p: Eltern, sym: SymId, cx: number, cy: number, g = 20, farbe: string = C.INK): SVGGElement {
  const k = g / 20; // Entwurf im Feld 20 × 20
  const grp = el('g', {
    transform: `translate(${cx - 10 * k} ${cy - 10 * k}) scale(${k})`,
    fill: 'none',
    stroke: farbe,
    'stroke-width': 1.6,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
  const L = (x1: number, y1: number, x2: number, y2: number) => grp.append(el('line', { x1, y1, x2, y2 }));
  const K = (cx: number, cy: number, r: number) => grp.append(el('circle', { cx, cy, r }));
  const pfeil = (x1: number, y1: number, x2: number, y2: number) => {
    L(x1, y1, x2, y2);
    const a = Math.atan2(y2 - y1, x2 - x1), s = 6, b = 0.45;
    const p1 = [x2 - s * Math.cos(a - b), y2 - s * Math.sin(a - b)], p2 = [x2 - s * Math.cos(a + b), y2 - s * Math.sin(a + b)];
    grp.append(el('polygon', { points: `${x2},${y2} ${p1.join(',')} ${p2.join(',')}`, fill: farbe, 'stroke-width': 0.8 }));
  };
  switch (sym) {
    case 'geradheit': L(3, 10, 17, 10); break;
    case 'ebenheit': grp.append(el('polygon', { points: '7,6 18,6 13,14 2,14' })); break;
    case 'rundheit': K(10, 10, 6.5); break;
    case 'zylinderform': K(10, 10, 4.6); L(3, 17, 10.5, 2.5); L(9.5, 17.5, 17, 3); break;
    case 'linienprofil': grp.append(el('path', { d: 'M2.5 14 A7.5 7.5 0 0 1 17.5 14' })); break;
    case 'flaechenprofil': grp.append(el('path', { d: 'M2.5 14 A7.5 7.5 0 0 1 17.5 14 Z' })); break;
    case 'parallelitaet': L(4, 16, 9, 4); L(11, 16, 16, 4); break;
    case 'rechtwinkligkeit': L(10, 3.5, 10, 16); L(3, 16, 17, 16); break;
    case 'neigung': L(3, 16, 17, 16); L(3, 16, 15, 5); break;
    case 'position': K(10, 10, 5); L(1.5, 10, 18.5, 10); L(10, 1.5, 10, 18.5); break;
    case 'koaxialitaet': K(10, 10, 7.5); K(10, 10, 3.5); break;
    case 'symmetrie': L(6, 5.5, 14, 5.5); L(2, 10, 18, 10); L(6, 14.5, 14, 14.5); break;
    case 'lauf': pfeil(5, 16, 15, 4); break;
    case 'gesamtlauf': pfeil(3, 16, 10, 4); pfeil(10, 16, 17, 4); L(3, 16, 10, 16); break;
  }
  p.append(grp);
  return grp;
}

/** Eingekreister Buchstabe (Modifikator), z. B. M = Maximum-Material-Bedingung. */
export function kreisBuchstabe(p: Eltern, b: string, cx: number, cy: number, r = 8, farbe: string = C.INK) {
  p.append(el('circle', { cx, cy, r, fill: 'none', stroke: farbe, 'stroke-width': 1.2 }));
  const t = el('text', { x: cx, y: cy + r * 0.53, 'text-anchor': 'middle', 'font-size': r * 1.5, fill: farbe, 'font-weight': 500 });
  t.textContent = b;
  p.append(t);
}

const ZH = 30; // Zeilenhöhe
const ZW = 8.6; // Breite eines Zeichens (Schrift 16)

/** Breite eines Textes in Geist 16 (geschätzt). */
const breite = (s: string) => [...s].reduce((a, c) => a + (c === ',' || c === '.' ? 4.5 : c === '-' ? 6 : ZW), 0);

function wertFeldBreite(r: GtZeile) {
  return Math.max(46, breite(r.zone + r.wert) + r.mod.length * 20 + 16);
}

export interface IndikatorMass { x: number; y: number; w: number; h: number; /** Mitte der ersten Zeile links/rechts */ ym: number }

/** Zeichnet den Toleranzindikator (Toleranzrahmen). Mehrere Zeilen werden gestapelt, links bündig. */
export function indikator(p: Eltern, x: number, y: number, zeilen: GtZeile[], farbe: string = C.INK): IndikatorMass {
  let wmax = 0;
  zeilen.forEach((r, i) => {
    const y0 = y + i * ZH;
    let cx = x;
    const zelle = (w: number) => {
      p.append(el('rect', { x: cx, y: y0, width: w, height: ZH, fill: '#fff', stroke: farbe, 'stroke-width': 1.3 }));
      const m = cx + w / 2;
      cx += w;
      return m;
    };
    const ms = zelle(ZH);
    if (r.sym) symbol(p, r.sym, ms, y0 + ZH / 2, 20, farbe);
    const ww = wertFeldBreite(r);
    const x0 = cx;
    zelle(ww);
    const tw = breite(r.zone + r.wert);
    const gesamt = tw + r.mod.length * 20;
    let tx = x0 + (ww - gesamt) / 2;
    // mittig im Feld: tw ist nur geschätzt, linksbündig klebt «⌀0,05» an der rechten Zellenlinie
    const t = el('text', { x: tx + tw / 2, y: y0 + 20.5, 'font-size': 16.6, 'text-anchor': 'middle', fill: farbe });
    t.textContent = r.zone + r.wert;
    p.append(t);
    tx += tw + 11;
    r.mod.forEach((m: Mod) => {
      kreisBuchstabe(p, m, tx, y0 + ZH / 2, 8.6, farbe);
      tx += 20;
    });
    r.bezug.filter(Boolean).forEach((b) => {
      const w = Math.max(ZH, breite(b) + 14);
      const m = zelle(w);
      const bt = el('text', { x: m, y: y0 + 20.5, 'font-size': 16.6, 'text-anchor': 'middle', fill: farbe });
      bt.textContent = b;
      p.append(bt);
    });
    wmax = Math.max(wmax, cx - x);
  });
  return { x, y, w: wmax, h: zeilen.length * ZH, ym: y + ZH / 2 };
}

/** Breite des Indikators, ohne zu zeichnen. */
export function indikatorBreite(zeilen: GtZeile[]) {
  return Math.max(
    ...zeilen.map((r) => ZH + wertFeldBreite(r) + r.bezug.filter(Boolean).reduce((a, b) => a + Math.max(ZH, breite(b) + 14), 0)),
  );
}

/** Hinweislinie mit Pfeil am Ende (zum tolerierten Element). Mehrere Enden möglich (ein Rahmen, zwei Flächen). */
export function hinweislinie(p: Eltern, pts: [number, number][], farbe: string = C.INK) {
  p.append(el('polyline', { points: pts.map((q) => q.join(',')).join(' '), fill: 'none', stroke: farbe, 'stroke-width': 1.2 }));
  const [x1, y1] = pts[pts.length - 2], [x2, y2] = pts[pts.length - 1];
  const a = Math.atan2(y2 - y1, x2 - x1), s = 11, b = 0.28;
  p.append(
    el('polygon', {
      points: `${x2},${y2} ${x2 - s * Math.cos(a - b)},${y2 - s * Math.sin(a - b)} ${x2 - s * Math.cos(a + b)},${y2 - s * Math.sin(a + b)}`,
      fill: farbe,
    }),
  );
}

/** Bezugsdreieck auf (x, y), Richtung = weg vom Werkstück. Dann Linie und Kästchen mit Buchstabe. */
export function bezug(p: Eltern, x: number, y: number, b: string, dir: 'up' | 'down' | 'left' | 'right', len = 18, farbe: string = C.INK) {
  const s = 7, hh = 12, kk = 26;
  let tri: number[][], lx: number, ly: number, bx: number, by: number;
  if (dir === 'up') { tri = [[x - s, y], [x + s, y], [x, y - hh]]; lx = x; ly = y - hh - len; bx = x - kk / 2; by = ly - kk; }
  else if (dir === 'down') { tri = [[x - s, y], [x + s, y], [x, y + hh]]; lx = x; ly = y + hh + len; bx = x - kk / 2; by = ly; }
  else if (dir === 'left') { tri = [[x, y - s], [x, y + s], [x - hh, y]]; lx = x - hh - len; ly = y; bx = lx - kk; by = y - kk / 2; }
  else { tri = [[x, y - s], [x, y + s], [x + hh, y]]; lx = x + hh + len; ly = y; bx = lx; by = y - kk / 2; }
  p.append(el('polygon', { points: tri.map((q) => q.join(',')).join(' '), fill: farbe }));
  p.append(el('line', { x1: tri[2][0], y1: tri[2][1], x2: lx, y2: ly, stroke: farbe, 'stroke-width': 1.2 }));
  p.append(el('rect', { x: bx, y: by, width: kk, height: kk, fill: '#fff', stroke: farbe, 'stroke-width': 1.3 }));
  const t = el('text', { x: bx + kk / 2, y: by + kk / 2 + 5.5, 'text-anchor': 'middle', 'font-size': 16.6, fill: farbe });
  t.textContent = b;
  p.append(t);
}

/** Theoretisch exaktes Mass im Kästchen. */
export function tedMass(p: Eltern, cx: number, cy: number, t: string, farbe: string = C.INK) {
  const w = breite(t) + 12;
  p.append(el('rect', { x: cx - w / 2, y: cy - 11, width: w, height: 22, fill: '#fff', stroke: farbe, 'stroke-width': 1.1 }));
  const e = el('text', { x: cx, y: cy + 5.5, 'text-anchor': 'middle', 'font-size': 16.6, fill: farbe });
  e.textContent = t;
  p.append(e);
}

// ---------- Bezugsstellen (ISO 5459) ----------

/** Punktförmige Bezugsstelle: Kreuz in breiter Volllinie. */
export function stellenKreuz(p: Eltern, x: number, y: number, farbe: string = C.INK, s = 7) {
  p.append(el('path', { d: `M${x - s},${y - s}L${x + s},${y + s}M${x - s},${y + s}L${x + s},${y - s}`, stroke: farbe, 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
}

/** Linienförmige Bezugsstelle, offen: dünne Strich-Zweipunktlinie, an beiden Enden ein Kreuz. */
export function stellenLinie(p: Eltern, x1: number, y1: number, x2: number, y2: number, farbe: string = C.INK, kreuze = 2) {
  p.append(el('line', { x1, y1, x2, y2, stroke: farbe, 'stroke-width': 1.2, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1), { d: 1.2, punkte: 2 }) }));
  stellenKreuz(p, x1, y1, farbe);
  if (kreuze > 1) stellenKreuz(p, x2, y2, farbe);
}

/** Flächenförmige Bezugsstelle: schraffiertes Rechteck mit Strich-Zweipunkt-Rand. */
export function stellenFlaeche(p: Eltern, x: number, y: number, w: number, h: number, farbe: string = C.INK) {
  const g = el('g', {});
  g.append(el('rect', { x, y, width: w, height: h, fill: '#fff', stroke: farbe, 'stroke-width': 1.2, 'stroke-dasharray': strichpunkt(2 * (w + h), { d: 1.2, punkte: 2, zu: true }) }));
  // Schraffur 45°, von Hand geschnitten (kein Muster nötig, funktioniert auch in Gruppen)
  const d = 6;
  let pfad = '';
  for (let t = d; t < w + h; t += d) {
    const ax = x + Math.min(t, w), ay = y + Math.max(0, t - w);
    const bx = x + Math.max(0, t - h), by = y + Math.min(t, h);
    pfad += `M${ax},${ay}L${bx},${by}`;
  }
  g.append(el('path', { d: pfad, stroke: farbe, 'stroke-width': 0.9 }));
  p.append(g);
}

/**
 * Bezugsstellenrahmen: Kreis, waagrecht geteilt. Oben die Grösse der Bezugsstelle (leer bei Punkt und Linie),
 * unten Buchstabe und Nummer (z. B. A1). Die Hinweislinie führt ohne Pfeil zur Bezugsstelle (zx, zy).
 */
export function stellenRahmen(p: Eltern, cx: number, cy: number, oben: string, unten: string, zx?: number, zy?: number, farbe: string = C.INK) {
  const r = 27; // gross genug, dass «12×12» am Handy lesbar ist
  if (zx !== undefined && zy !== undefined) {
    const a = Math.atan2(zy - cy, zx - cx);
    p.append(el('line', { x1: cx + r * Math.cos(a), y1: cy + r * Math.sin(a), x2: zx, y2: zy, stroke: farbe, 'stroke-width': 1.1 }));
  }
  p.append(el('circle', { cx, cy, r, fill: '#fff', stroke: farbe, 'stroke-width': 1.3 }));
  p.append(el('line', { x1: cx - r, y1: cy, x2: cx + r, y2: cy, stroke: farbe, 'stroke-width': 1.1 }));
  const t = (y: number, s: string) => {
    const e = el('text', { x: cx, y, 'text-anchor': 'middle', 'font-size': 17, fill: farbe });
    e.textContent = s;
    p.append(e);
  };
  if (oben) t(cy - 6, oben);
  t(cy + 18, unten);
}
