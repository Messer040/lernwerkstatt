// Zeichenbausteine für Werkstückelemente (P50, 11.12.2026), weisser Normstil.
// Für alle Kapitel gedacht: Kantensymbol (ISO 13715), Zeichnungsangabe Zentrierbohrung (ISO 6411),
// Zentrierbohrung im Schnitt, Freistich ISO 18388 Form E/F (ausführlich und vereinfacht),
// Butzen (DIN 6785), Neigungssymbol (ISO 2538), Hinweislinie mit Bezugslinie.
// Formen nach Normen-Auszug SNV 2018 S. 222–232 und Tabellenbuch Metall S. 89–93 (eigene Zeichnungen).
import { C, LB, el, line, ref, txt } from './svg';

type S = SVGSVGElement;
/** Schriftgrad der Angaben (am Handy 390 px gut lesbar) */
export const WS = 22;
/** Geschätzte Textbreite in Bildeinheiten */
export const textBreite = (t: string, fs = WS) => [...t].length * fs * 0.55;

const pfad = (s: S, d: string, o: Record<string, string | number> = {}) => {
  const e = el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal * 1.2, 'stroke-linejoin': 'round', ...o });
  s.append(e);
  return e;
};

/** Hinweislinie mit Pfeil auf (x, y), Knick bei (kx, ky), Bezugslinie mit Text darüber. Gibt das rechte (bzw. linke) Ende zurück. */
export function hinweis(s: S, x: number, y: number, kx: number, ky: number, text: string, o: { links?: boolean; farbe?: string; fs?: number } = {}): number {
  const fs = o.fs ?? WS, w = textBreite(text, fs) + 8, farbe = o.farbe ?? C.INK;
  line(s, kx, ky, x, y, { 'marker-end': ref(s, 'D') });
  const x2 = o.links ? kx - w : kx + w;
  line(s, kx, ky, x2, ky);
  txt(s, o.links ? x2 + 4 : kx + 4, ky - 5, text, { 'font-size': fs, fill: farbe });
  return x2;
}

// ---------------------------------------------------------------- Werkstückkanten (ISO 13715)
export interface KantenOpt {
  /** Feld a₁ (im Winkel): Kantenmass, Richtung beliebig */
  a1?: string;
  /** Feld a₂ (Verlängerung des waagrechten Schenkels): Richtung waagrecht */
  a2?: string;
  /** Feld a₃ (über dem senkrechten Schenkel): Richtung senkrecht. Auch oberer Grenzwert bei a₁ + oben. */
  a3?: string;
  /** Länge der Hinweislinie und Winkel (Grad, 45 = nach rechts oben) */
  lang?: number;
  winkel?: number;
  /** Hinweislinie nach links oben, Bezugslinie nach links */
  links?: boolean;
  /** Kreis am Knick: Angabe gilt rund um die Kontur (NA S. 230) */
  ringsum?: boolean;
  /** Angabe in Klammern (Ausnahmen hinter der Sammelangabe) */
  klammer?: boolean;
  /** Ohne Hinweislinie (nur Grundsymbol auf Bezugslinie, z. B. in Klammern) */
  ohnePfeil?: boolean;
  farbe?: string;
}

/**
 * Grafisches Symbol für Werkstückkanten (NA Fig. 229/1, TB S. 89): Hinweislinie mit Pfeil auf die Kante,
 * waagrechte Bezugslinie, darüber das Grundsymbol (senkrechter und waagrechter Schenkel) mit den Feldern a₁, a₂, a₃.
 * (x, y) = Pfeilspitze an der Kante. Gibt die Ausdehnung zurück.
 */
export function kantenSymbol(s: S, x: number, y: number, o: KantenOpt = {}): { x1: number; x2: number; y1: number; y2: number } {
  const L = o.lang ?? 36, w = ((o.winkel ?? 45) * Math.PI) / 180, sg = o.links ? -1 : 1, farbe = o.farbe ?? C.INK;
  const kx = o.ohnePfeil ? x : x + sg * L * Math.cos(w), ky = o.ohnePfeil ? y : y - L * Math.sin(w);
  if (!o.ohnePfeil) line(s, kx, ky, x, y, { 'marker-end': ref(s, 'D') });
  const w1 = Math.max(18, o.a1 ? textBreite(o.a1) + 8 : 18);
  const w2 = o.a2 ? textBreite(o.a2) + 6 : 0;
  const lang = 8 + w1 + 6;
  const xa = o.links ? kx - lang : kx; // linkes Ende der Bezugslinie
  line(s, xa, ky, xa + lang, ky);
  const xv = xa + 8, yb = ky - 4, H = 24;
  pfad(s, `M${xv},${yb - H} L${xv},${yb} L${xv + w1},${yb}`);
  if (o.a1) txt(s, xv + 4, yb - 5, o.a1, { 'font-size': WS, fill: farbe });
  if (o.a3) txt(s, xv - 4, yb - H - 5, o.a3, { 'font-size': WS, fill: farbe });
  if (o.a2) txt(s, xv + w1 + 3, yb + 6, o.a2, { 'font-size': WS, fill: farbe });
  if (o.ringsum) s.append(el('circle', { cx: kx, cy: ky, r: 5, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal * 1.2 }));
  const b = { x1: Math.min(x, xa), x2: Math.max(x, xa + lang + w2), y1: yb - H - (o.a3 ? 22 : 4), y2: Math.max(y, ky) };
  if (o.klammer) {
    const l = b.x1 - 10, r = b.x2 + 10, t = b.y1 - 2, u = b.y2 + 6, m = (t + u) / 2;
    pfad(s, `M${l + 6},${t} Q${l - 4},${m} ${l + 6},${u}`);
    pfad(s, `M${r - 6},${t} Q${r + 4},${m} ${r - 6},${u}`);
    b.x1 = l - 4; b.x2 = r + 4;
  }
  return b;
}

/** Ecke als Bildzeichen für Sammelangaben (NA Fig. 231/2 und 231/3): aussen ┐, innen └. (x, y) = Ecke. */
export function kantenEcke(s: S, x: number, y: number, art: 'aussen' | 'innen', k = 24) {
  const d = art === 'aussen' ? `M${x - k * 1.6},${y} L${x},${y} L${x},${y + k * 1.6}` : `M${x},${y - k * 1.4} L${x},${y} L${x + k * 1.5},${y}`;
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit * 1.3 }));
}

/** Sammelangabe in der Nähe des Schriftfelds: für alle Kanten, nur Aussen- oder nur Innenkanten (NA S. 231). */
export function sammelangabe(s: S, x: number, y: number, art: 'alle' | 'aussen' | 'innen', a1: string, o: { ausnahme?: boolean | KantenOpt } = {}) {
  if (art !== 'alle') kantenEcke(s, x, y, art);
  const b = kantenSymbol(s, x, y, { a1 });
  if (o.ausnahme) {
    // Ausnahme in Klammern rechts daneben: nur Grundsymbol (NA Fig. 231/5) oder ein weiterer Kantenzustand (Fig. 231/4)
    const e = typeof o.ausnahme === 'object' ? o.ausnahme : {};
    kantenSymbol(s, b.x2 + 34, y, { klammer: true, ...e });
  }
  return b;
}

// ---------------------------------------------------------------- Zentrierbohrung
export type ZbArt = 'muss' | 'darf' | 'darfNicht';
/**
 * Zeichnungsangabe der Zentrierbohrung (NA Tab. 224/2, TB S. 92). Stirnfläche bei xf, Achse bei ya, Teil links.
 * muss verbleiben: Winkel «<» mit Spitze auf der Stirnfläche. darf: nur Hinweislinie. darf nicht: Winkel mit Querstrich.
 */
export function zentrierAngabe(s: S, xf: number, ya: number, art: ZbArt, text: string, o: { farbe?: string } = {}) {
  const st = { 'stroke-width': LB.schmal * 1.3 };
  const farbe = o.farbe ?? C.INK;
  if (art === 'darf') return hinweis(s, xf, ya, xf + 34, ya - 34, text, { farbe });
  let x0 = xf;
  if (art === 'darfNicht') { x0 = xf + 8; line(s, x0, ya - 14, x0, ya + 14, st); }
  line(s, x0, ya, x0 + 15, ya - 10, st); line(s, x0, ya, x0 + 15, ya + 10, st);
  txt(s, x0 + 20, ya + 6, text, { 'font-size': WS, fill: farbe });
  return x0 + 20 + textBreite(text);
}

export interface ZbMasse { d1: number; d2: number; d3?: number; t: number; b?: number }
/**
 * Wellenende im Schnitt mit Zentrierbohrung Form A, B oder R (wie NA Fig. 224/1–3). Stirnfläche bei xf (rechts),
 * Achse ya, k = Bildeinheiten pro mm, R = Wellenradius in Bildeinheiten, xl = linkes Ende (Bruchkante).
 */
export function zentrierSchnitt(s: S, o: { form: 'A' | 'B' | 'R'; xf: number; ya: number; k: number; z: ZbMasse; R: number; xl: number }) {
  const { xf, ya, k, z, R, xl } = o;
  const X = (mm: number) => xf - mm * k, r1 = (z.d1 / 2) * k, r2 = (z.d2 / 2) * k;
  const c = ((z.d2 - z.d1) / 2) * Math.tan((60 * Math.PI) / 180); // 60°-Kegel: Länge
  const spitze = (z.d1 / 2) / Math.tan((59 * Math.PI) / 180);
  const b = o.form === 'B' ? (z.b ?? 0) : 0;
  const pts: string[] = [];
  if (o.form === 'B') pts.push(`M${xf},${ya - (z.d3! / 2) * k}`, `L${X(b)},${ya - r2}`);
  else pts.push(`M${xf},${ya - r2}`);
  if (o.form === 'R') pts.push(`Q${X(c * 0.2)},${ya - r1 - (r2 - r1) * 0.15} ${X(c)},${ya - r1}`);
  else pts.push(`L${X(b + c)},${ya - r1}`);
  pts.push(`L${X(z.t)},${ya - r1}`, `L${X(z.t + spitze)},${ya}`, `L${X(z.t)},${ya + r1}`);
  if (o.form === 'R') pts.push(`L${X(c)},${ya + r1}`, `Q${X(c * 0.2)},${ya + r1 + (r2 - r1) * 0.15} ${xf},${ya + r2}`);
  else pts.push(`L${X(b + c)},${ya + r1}`, `L${X(b)},${ya + r2}`);
  if (o.form === 'B') pts.push(`L${xf},${ya + (z.d3! / 2) * k}`);
  const loch = pts.join(' ') + ' Z';
  // Bruchkante links als Freihandlinie
  const bruch = `M${xl},${ya - R} C${xl - 8},${ya - R / 2} ${xl + 8},${ya - R / 4} ${xl},${ya} S${xl - 6},${ya + R / 2} ${xl},${ya + R}`;
  const id = `${s.getAttribute('data-mid')}zbS`;
  if (!s.querySelector(`#${id}`)) {
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 9, height: 9, patternTransform: 'rotate(45)' },
      el('rect', { width: 9, height: 9, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 9, stroke: C.INK, 'stroke-width': 0.9 })));
  }
  // Schnittfläche = Rechteck minus Bohrung (evenodd)
  s.append(el('path', { d: `M${xl},${ya - R} L${xf},${ya - R} L${xf},${ya + R} L${xl},${ya + R} Z ${loch}`, fill: `url(#${id})`, 'fill-rule': 'evenodd', stroke: 'none' }));
  pfad(s, `M${xl},${ya - R} L${xf},${ya - R} L${xf},${ya + R} L${xl},${ya + R}`, { 'stroke-width': LB.breit });
  pfad(s, bruch, { 'stroke-width': LB.schmal });
  pfad(s, loch, { 'stroke-width': LB.breit });
  // Kante zwischen Kegel und Zylinder (sichtbare Körperkanten in der Bohrung)
  line(s, X(o.form === 'R' ? c : b + c), ya - r1, X(o.form === 'R' ? c : b + c), ya + r1, { 'stroke-width': LB.breit });
  line(s, X(z.t), ya - r1, X(z.t), ya + r1, { 'stroke-width': LB.breit });
  if (o.form === 'B') line(s, X(b), ya - r2, X(b), ya + r2, { 'stroke-width': LB.breit });
  return { r1, r2, xKegel: X(b + c), xT: X(z.t), r3: z.d3 ? (z.d3 / 2) * k : r2 };
}

// ---------------------------------------------------------------- Freistich ISO 18388
export interface FsMasse { r: number; t1: number; f: number; t2?: number; g?: number }
/**
 * Kontur des Freistichs (ausführlich, wie NA 2022 Fig. 68/1 und 68/2), als SVG-Pfad.
 * Ursprung (ox, oy) = Ecke zwischen Planfläche (Bund, links) und Zylinderfläche d₁ (rechts). y nach unten = ins Material.
 * H = sichtbare Höhe des Bunds über der Zylinderfläche (Bildeinheiten), xe = rechtes Ende.
 */
export function freistichPfad(form: 'E' | 'F', ox: number, oy: number, k: number, m: FsMasse, H: number, xe: number): string {
  const P = (x: number, y: number) => `${(ox + x * k).toFixed(1)},${(oy + y * k).toFixed(1)}`;
  const rampe = m.t1 / Math.tan((15 * Math.PI) / 180);
  const t2 = form === 'F' ? (m.t2 ?? 0) : 0;
  let d = `M${ox.toFixed(1)},${(oy - H).toFixed(1)}`;
  if (form === 'F') d += ` L${P(0, -(m.g ?? 2))} L${P(-t2, m.t1 - m.r)}`;
  else d += ` L${P(0, m.t1 - m.r)}`;
  d += ` A${(m.r * k).toFixed(1)},${(m.r * k).toFixed(1)} 0 0 0 ${P(-t2 + m.r, m.t1)}`;
  d += ` L${P(m.f - rampe, m.t1)} L${P(m.f, 0)} L${xe.toFixed(1)},${oy.toFixed(1)}`;
  return d;
}

/** Ausführlicher Freistich mit Schraffur. Gibt Hilfspunkte für die Bemassung zurück. */
export function freistichDetail(s: S, form: 'E' | 'F', ox: number, oy: number, k: number, m: FsMasse, o: { H?: number; xl?: number; xe?: number; tief?: number } = {}) {
  const H = o.H ?? 90, xl = o.xl ?? ox - 70, xe = o.xe ?? ox + m.f * k + 90, tief = o.tief ?? 70;
  const kontur = freistichPfad(form, ox, oy, k, m, H, xe);
  const id = `${s.getAttribute('data-mid')}fsS`;
  if (!s.querySelector(`#${id}`)) {
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 10, height: 10, patternTransform: 'rotate(45)' },
      el('rect', { width: 10, height: 10, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 10, stroke: C.INK, 'stroke-width': 0.9 })));
  }
  s.append(el('path', { d: `${kontur} L${xe},${oy + tief} L${xl},${oy + tief} L${xl},${oy - H} Z`, fill: `url(#${id})`, stroke: 'none' }));
  pfad(s, kontur, { 'stroke-width': LB.breit });
  return { xRampe: ox + m.f * k, yGrund: oy + m.t1 * k, xBund: ox - (form === 'F' ? (m.t2 ?? 0) * k : 0) };
}

/**
 * Vereinfachte Darstellung (NA 2022 Fig. 69/3 und 69/4): Einstich nicht gezeichnet, nur eine breite Volllinie am Ende
 * des Freistichs (zeichnet der Aufrufer). Die Hinweislinie zeigt mit dem Pfeil auf diese Linie,
 * Bezeichnung auf der Bezugslinie, z. B. «ISO 18388-F 1,2×0,2».
 */
export function freistichVereinfacht(s: S, xEcke: number, yEcke: number, text: string, o: { links?: boolean; dx?: number; dy?: number; farbe?: string } = {}) {
  const dx = o.dx ?? 40, dy = o.dy ?? 40;
  return hinweis(s, xEcke, yEcke, xEcke + (o.links ? -dx : dx), yEcke - dy, text, { links: o.links, farbe: o.farbe });
}

// ---------------------------------------------------------------- Butzen, Neigung
/** Zeichnungseintrag Butzen (TB S. 89): offenes Dreieck an der Stirnfläche, dahinter ⌀d₂ × l. */
export function butzenAngabe(s: S, xf: number, ya: number, text: string, o: { farbe?: string } = {}) {
  pfad(s, `M${xf},${ya - 8} L${xf + 13},${ya} L${xf},${ya + 8}`, { 'stroke-width': LB.schmal * 1.3 });
  txt(s, xf + 19, ya + 6, text, { 'font-size': WS, fill: o.farbe ?? C.INK });
  return xf + 19 + textBreite(text);
}

/** Symbol der Neigung (NA Fig. 222/1): rechtwinkliges Dreieck, links hoch, rechts spitz. spiegel = links spitz. */
export function neigungSymbol(s: S, x: number, y: number, o: { w?: number; h?: number; spiegel?: boolean } = {}) {
  const w = o.w ?? 30, h = o.h ?? 10;
  const d = o.spiegel ? `M${x + w},${y - h} L${x + w},${y} L${x},${y} Z` : `M${x},${y - h} L${x},${y} L${x + w},${y} Z`;
  pfad(s, d, { 'stroke-width': LB.schmal * 1.3 });
}
