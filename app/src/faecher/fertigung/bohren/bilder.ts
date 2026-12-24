// Bilder zum Kapitel «Bohren, Senken, Reiben» (Paket P43). Eigene Zeichnungen, keine Buchbilder.
// Farben: Längen blau (C.L), Kräfte magenta (C.F), Geschwindigkeit, Vorschub und Drehsinn orange (C.V), Resultat violett (C.R).
import { blatt, C, el, geschw, gross, kraft, line, massH, mittellinie, ref, txt } from '../../../core/draw/svg';
import { freistellen } from '../../mathe/lage';

type S = SVGSVGElement;
export const WZ = '#c9a227'; // Bohrer (HSS, goldene TiN-Schicht)
export const WZR = '#7a5c00'; // Kontur des Bohrers
export const NUT = '#8f7316'; // Spannut (dunkler)
const NEU = '#f4d9b0'; // Span
const RAD = Math.PI / 180;

export const poly = (s: S, pts: [number, number][], fill: string, a: Record<string, string | number> = {}) =>
  s.append(el('polygon', { points: pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': 1.6, ...a }));
export const pfad = (s: S, d: string, a: Record<string, string | number> = {}) => s.append(el('path', { d, fill: 'none', ...a }));
/** Konvexes Vieleck auf ein Rechteck zuschneiden (Sutherland-Hodgman). */
function rechteckSchnitt(pts: [number, number][], x0: number, x1: number, y0: number, y1: number): [number, number][] {
  const kante = (inn: (p: [number, number]) => boolean, schnitt: (a: [number, number], b: [number, number]) => [number, number]) => {
    const out: [number, number][] = [];
    pts.forEach((b, i) => {
      const a = pts[(i + pts.length - 1) % pts.length];
      if (inn(b)) { if (!inn(a)) out.push(schnitt(a, b)); out.push(b); } else if (inn(a)) out.push(schnitt(a, b));
    });
    pts = out;
  };
  const beiX = (x: number) => (a: [number, number], b: [number, number]): [number, number] => [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])];
  const beiY = (y: number) => (a: [number, number], b: [number, number]): [number, number] => [a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]), y];
  kante((p) => p[0] >= x0, beiX(x0)); if (pts.length) kante((p) => p[0] <= x1, beiX(x1));
  if (pts.length) kante((p) => p[1] >= y0, beiY(y0)); if (pts.length) kante((p) => p[1] <= y1, beiY(y1));
  return pts;
}

/** Drehsinn rechts (von oben im Uhrzeigersinn, vorne also nach links) als oranger Ellipsenbogen um eine senkrechte Achse bei (x, y). */
export function drehsinn(s: S, x: number, y: number, rx: number, label?: string) {
  pfad(s, `M ${x + rx} ${y} A ${rx} 12 0 0 1 ${x - rx} ${y}`, { stroke: C.V, 'stroke-width': 2.6, 'marker-end': ref(s, 'V') });
  if (label) txt(s, x + rx + 8, y + 8, label, { fill: C.V, 'font-weight': 600 });
}

/** Senkrechte Massketten-Strecke mit Pfeilen und waagrechter Beschriftung daneben. */
export function strecke(s: S, x: number, y1: number, y2: number, label: string, links = false, farbe: string = C.L) {
  line(s, x, y1, x, y2, { stroke: farbe, 'stroke-width': 1.6, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, links ? x - 8 : x + 8, (y1 + y2) / 2 + 6, label, { fill: farbe, 'font-weight': 600, 'text-anchor': links ? 'end' : 'start' });
}
/** Waagrechte Hilfslinie (schmal, grau). */
export const hilf = (s: S, x1: number, x2: number, y: number) => line(s, x1, y, x2, y, { stroke: C.GRAU, 'stroke-width': 1 });

export interface BohrerZeichnung { cx: number; top: number; R: number; len: number; sigma: number; drall: number; schaft?: number }

/** Spiralbohrer von der Seite, Spitze unten. Gibt Ecken- und Spitzenpunkt zurück. */
function spiralbohrer(s: S, o: BohrerZeichnung) {
  const { cx, top, R, len, sigma, drall } = o;
  const schaft = o.schaft ?? 0;
  const yE = top + len, hs = R / Math.tan((sigma / 2) * RAD), yS = yE + hs;
  // Schaft
  if (schaft) s.append(el('rect', { x: cx - R + 2, y: top - schaft, width: 2 * R - 4, height: schaft, fill: '#c8ccd2', stroke: C.INK, 'stroke-width': 1.6 }));
  // Körper mit Spitze
  const umriss: [number, number][] = [[cx - R, top], [cx + R, top], [cx + R, yE], [cx, yS], [cx - R, yE]];
  poly(s, umriss, WZ, { stroke: WZR });
  // Spannuten: Bänder unter dem Drallwinkel zur Achse, auf den zylindrischen Teil zugeschnitten
  const dy = (2 * R) / Math.tan(Math.max(drall, 5) * RAD), schritt = Math.max(dy * 0.9, 44);
  for (let y0 = top - dy; y0 < yE + dy; y0 += schritt) {
    const band = rechteckSchnitt([[cx - R, y0 + dy], [cx + R, y0], [cx + R, y0 + schritt * 0.45], [cx - R, y0 + dy + schritt * 0.45]], cx - R, cx + R, top, yE);
    if (band.length >= 3) poly(s, band, NUT, { stroke: 'none', opacity: 0.85 });
  }
  poly(s, umriss, 'none', { stroke: WZR, 'stroke-width': 2 });
  // Hauptschneiden hervorheben
  line(s, cx - R, yE, cx, yS, { stroke: C.INK, 'stroke-width': 3 });
  line(s, cx + R, yE, cx, yS, { stroke: C.INK, 'stroke-width': 3 });
  return { yE, yS, hs };
}

export interface BohrerOpt {
  sigma?: number; drall?: number; d?: string; f?: string; n?: string; vc?: string;
  /** Spitzenwinkel beschriften (Text, z. B. «σ = 118°» oder «σ = ?») */
  sigmaText?: string;
  /** nummerierte Teile für «Teile benennen» */
  nummern?: boolean;
  titel?: string;
}

/** Spiralbohrer mit Spitzenwinkel, Vorschub und Drehsinn. */
export function bohrer(o: BohrerOpt = {}): S {
  const sigma = o.sigma ?? 118, drall = o.drall ?? 30;
  const cx = 300, R = 50, top = 130;
  const s = blatt(Math.max(420, Math.ceil(top + 170 + R / Math.tan((sigma / 2) * RAD) + 100)), o.titel ?? 'Spiralbohrer');
  const { yE, yS } = spiralbohrer(s, { cx, top, R, len: 170, sigma, drall, schaft: 90 });
  mittellinie(s, cx, 6, cx, yS + 30);
  if (o.n) drehsinn(s, cx, 60, R + 26, o.n);
  if (o.f) geschw(s, cx + R + 60, 120, cx + R + 60, 190, o.f, cx + R + 72, 165);
  if (o.vc) {
    // Schnittgeschwindigkeit am Umfang: Bogen um die Schneidenecken
    pfad(s, `M ${cx + R + 6} ${yE - 14} A ${R + 6} 12 0 0 1 ${cx - R - 6} ${yE - 14}`, { stroke: C.V, 'stroke-width': 2.6, 'marker-end': ref(s, 'V') });
    txt(s, cx - R - 22, yE - 8, o.vc, { fill: C.V, 'font-weight': 600, 'text-anchor': 'end' });
  }
  // Spitzenwinkel: Verlängerungen der Hauptschneiden unter der Spitze
  if (o.sigmaText) {
    const a = (sigma / 2) * RAD, L = 70;
    line(s, cx, yS, cx + L * Math.sin(a), yS + L * Math.cos(a), { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
    line(s, cx, yS, cx - L * Math.sin(a), yS + L * Math.cos(a), { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
    const r = 46;
    pfad(s, `M ${cx - r * Math.sin(a)} ${yS + r * Math.cos(a)} A ${r} ${r} 0 0 0 ${cx + r * Math.sin(a)} ${yS + r * Math.cos(a)}`, { stroke: C.INK, 'stroke-width': 1.6 });
    txt(s, cx, yS + r + 30, o.sigmaText, { 'text-anchor': 'middle', 'font-weight': 600 });
  }
  if (o.d) { massH(s, cx - R, cx + R, 30, o.d, top - 90, top - 90); freistellen(s); }
  if (o.nummern) {
    const nr = (n: string, x: number, y: number, tx: number, ty: number) => {
      line(s, tx, ty, x, y, { stroke: C.INK, 'stroke-width': 1.2 });
      s.append(el('circle', { cx: x, cy: y, r: 3.5, fill: C.INK }));
      s.append(el('circle', { cx: tx, cy: ty, r: 17, fill: 'white', stroke: C.INK, 'stroke-width': 1.6 }));
      txt(s, tx, ty + 7, n, { 'text-anchor': 'middle', 'font-weight': 700 });
    };
    nr('1', cx - 20, top - 45, 120, 50);
    nr('2', cx + 10, top + 85, 470, 150);
    nr('3', cx - R + 3, top + 120, 120, 250);
    nr('4', cx + R * 0.5, yE + (yS - yE) * 0.5, 470, 330);
    nr('5', cx, yS - 2, 160, 380);
  }
  return gross(s, 17);
}

export type Verschleissort = 'schneide' | 'ecke' | 'fase' | 'quer';
/** Bohrer mit rotem Ring an der verschlissenen Stelle. */
export function verschleiss(ort: Verschleissort): S {
  const s = bohrer({ titel: 'Verschleiss am Bohrer' });
  const [x, y, rx, ry] = ({ schneide: [326, 316, 24, 18], ecke: [350, 296, 24, 24], fase: [350, 235, 16, 46], quer: [300, 330, 18, 18] } as Record<Verschleissort, number[]>)[ort];
  s.append(el('ellipse', { cx: x, cy: y, rx, ry, fill: 'none', stroke: '#d02020', 'stroke-width': 4.5 }));
  line(s, 450, y + 30, x + rx + 4, y + 4, { stroke: '#d02020', 'stroke-width': 2 });
  txt(s, 456, y + 38, 'hier', { fill: '#d02020', 'font-weight': 600, 'font-size': 18 });
  return s;
}

/** Die drei Bohrertypen N, H, W nebeneinander: Drallwinkel und Spitzenwinkel. */
export function typen(o: { namen?: boolean; nur?: 'N' | 'H' | 'W' } = {}): S {
  const s = blatt(420, 'Bohrertypen');
  const T: ['N' | 'H' | 'W', number, number][] = [['N', 30, 118], ['H', 13, 118], ['W', 40, 130]];
  const zeige = o.nur ? T.filter((t) => t[0] === o.nur) : T;
  zeige.forEach(([n, drall, sigma], i) => {
    const cx = zeige.length === 1 ? 320 : 115 + i * 205;
    const { yS } = spiralbohrer(s, { cx, top: 30, R: 50, len: 220, sigma, drall, schaft: 0 });
    txt(s, cx, yS + 36, o.namen === false ? 'Bohrer' : `Typ ${n}`, { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': 24 });
    txt(s, cx, yS + 66, `Drall ≈ ${drall}°`, { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 21 });
    txt(s, cx, yS + 94, `σ = ${sigma}°`, { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 21 });
  });
  return gross(s, 21);
}

export type BohrArt = 'durchgang' | 'grundloch';
export interface BohrungOpt {
  art?: BohrArt; sigma?: number;
  l?: string; ls?: string; la?: string; lu?: string; L?: string; d?: string; f?: string; n?: string;
  titel?: string;
}

/** Vorschubweg beim Bohren: Werkstück im Schnitt, Bohrer in Startlage, Endlage gestrichelt, Massketten wie RB S. 223. */
export function bohrung(o: BohrungOpt = {}): S {
  const art = o.art ?? 'durchgang', sigma = o.sigma ?? 118;
  const cx = 300, R = 60, hs = R / Math.tan((sigma / 2) * RAD);
  const la = 46, top = 310, l = 120, lu = 42;
  const s = blatt(Math.max(540, Math.ceil(top + l + (art === 'durchgang' ? lu + hs + 30 : Math.max(70, hs + 25) + 20))), o.titel ?? (art === 'durchgang' ? 'Durchgangsbohrung' : 'Grundlochbohrung'));
  const unten = top + l + (art === 'grundloch' ? Math.max(70, hs + 25) : 0);
  // Werkstück im Schnitt (Schraffur), Bohrung weiss
  s.append(el('rect', { x: 150, y: top, width: 340, height: unten - top, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 }));
  const loch = art === 'durchgang'
    ? `${cx - R},${top} ${cx + R},${top} ${cx + R},${unten} ${cx - R},${unten}`
    : `${cx - R},${top} ${cx + R},${top} ${cx + R},${top + l} ${cx},${top + l + hs} ${cx - R},${top + l}`;
  s.append(el('polygon', { points: loch, fill: 'white', stroke: C.INK, 'stroke-width': 2 }));
  // Endlage der Bohrerecken gestrichelt
  const yEnde = art === 'durchgang' ? unten + lu : top + l;
  pfad(s, `M ${cx - R} ${yEnde} L ${cx} ${yEnde + hs} L ${cx + R} ${yEnde}`, { stroke: WZR, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
  // Bohrer in Startlage: Spitze l_a über der Oberfläche
  const yS0 = top - la, yE0 = yS0 - hs;
  spiralbohrer(s, { cx, top: 60, R, len: yE0 - 60, sigma, drall: 30 });
  mittellinie(s, cx, 50, cx, yEnde + hs + 18);
  if (o.f) geschw(s, cx + R + 90, 70, cx + R + 90, 130, o.f, cx + R + 102, 110);
  if (o.n) drehsinn(s, cx, 110, R + 14, o.n);
  if (o.d) { massH(s, cx - R, cx + R, 40, o.d, 60, 60); freistellen(s); }
  // Kette rechts: l_s, l_a, l, l_u
  const xr = 540;
  if (o.ls) hilf(s, cx + R, xr + 10, yE0);
  if (o.ls || o.la) hilf(s, cx, xr + 10, yS0);
  if (o.la || o.l) hilf(s, 490, xr + 10, top);
  if (o.l || o.lu) hilf(s, 490, xr + 10, top + l);
  if (o.ls) strecke(s, xr, yE0, yS0, o.ls);
  if (o.la) strecke(s, xr, yS0, top, o.la);
  if (o.l) strecke(s, xr, top, top + l, o.l);
  if (art === 'durchgang' && (o.lu || o.L)) {
    hilf(s, cx + R, xr + 10, unten + lu);
    if (o.lu) strecke(s, xr, unten, unten + lu, o.lu);
  }
  // L links: Weg der Schneidenecken
  if (o.L) {
    const xl = 110;
    hilf(s, xl - 10, cx - R, yE0); hilf(s, xl - 10, cx - R, yEnde);
    strecke(s, xl, yE0, yEnde, o.L, true, C.L);
  }
  return gross(s, 21);
}

/** Spanungsgrössen und Kräfte beim Bohren: links eine Schneide mit Span, rechts die Ansicht von unten. */
export function schneide(o: { h?: string; b?: string; fz?: string; sigma?: string; fc?: string; vc?: string; d?: string } = {}): S {
  const s = blatt(400, 'Spanungsquerschnitt und Schnittkraft');
  // --- links: Spitze von der Seite (nur rechte Hälfte), Span unter der Hauptschneide ---
  const ax = 60, yS = 250, R = 200, a = 59 * RAD, hs = R / Math.tan(a);
  const E: [number, number] = [ax + R, yS - hs];
  const fz = 46; // Vorschub je Schneide, überhöht gezeichnet
  poly(s, [[ax, yS - 150], [E[0], yS - 150], E, [ax, yS]], WZ, { stroke: WZR });
  // Span: Band zwischen Schneide und der um f_z tieferen Lage
  poly(s, [[ax, yS], E, [E[0], E[1] + fz], [ax, yS + fz]], NEU, { stroke: C.INK, 'stroke-width': 1.2 });
  line(s, ax, yS, E[0], E[1], { stroke: C.INK, 'stroke-width': 3.2 });
  mittellinie(s, ax, yS - 165, ax, yS + 110);
  if (o.fz) {
    hilf(s, E[0] + 4, E[0] + 50, E[1]); hilf(s, E[0] + 4, E[0] + 50, E[1] + fz);
    strecke(s, E[0] + 40, E[1], E[1] + fz, o.fz);
  }
  // h senkrecht zur Schneide, b entlang der Schneide
  const M: [number, number] = [ax + R * 0.55, yS - hs * 0.55];
  const nx = Math.cos(a), ny = Math.sin(a); // Normale nach unten rechts
  const hLen = fz * Math.sin(a);
  if (o.h) {
    line(s, M[0], M[1], M[0] + nx * hLen, M[1] + ny * hLen, { stroke: C.L, 'stroke-width': 1.8, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, M[0] + nx * hLen + 8, M[1] + ny * hLen + 18, o.h, { fill: C.L, 'font-weight': 600 });
  }
  if (o.b) txt(s, ax + R * 0.25, yS - hs * 0.25 - 14, o.b, { fill: C.L, 'font-weight': 600 });
  if (o.sigma) {
    const r = 56, ex = ax - 68 * Math.sin(a), ey = yS + 68 * Math.cos(a);
    line(s, ax, yS, ex, ey, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
    pfad(s, `M ${ax} ${yS + r} A ${r} ${r} 0 0 1 ${ax - r * Math.sin(a)} ${yS + r * Math.cos(a)}`, { stroke: C.INK, 'stroke-width': 1.6 });
    txt(s, ax + 8, yS + r + 24, o.sigma, { 'font-weight': 600 });
  }
  // --- rechts: Ansicht von unten, zwei Schneiden, F_c in der Mitte der Schneide. Rechtsschneidend: von unten im Gegenuhrzeigersinn ---
  const kx = 500, ky = 170, kr = 110;
  s.append(el('circle', { cx: kx, cy: ky, r: kr, fill: WZ, stroke: WZR, 'stroke-width': 2 }));
  line(s, kx - kr, ky, kx + kr, ky, { stroke: C.INK, 'stroke-width': 3 });
  s.append(el('circle', { cx: kx, cy: ky, r: 4, fill: C.INK }));
  if (o.fc) {
    kraft(s, kx + kr / 2, ky, kx + kr / 2, ky - 80, undefined);
    kraft(s, kx - kr / 2, ky, kx - kr / 2, ky + 80, undefined);
    txt(s, kx + kr / 2 + 10, ky - 36, o.fc, { fill: C.F, 'font-weight': 700 });
    txt(s, kx - kr / 2 - 10, ky + 50, o.fc, { fill: C.F, 'font-weight': 700, 'text-anchor': 'end' });
  }
  if (o.vc) {
    pfad(s, `M ${kx + kr + 14} ${ky + 50} A ${kr + 14} ${kr + 14} 0 0 0 ${kx + kr + 14} ${ky - 50}`, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    txt(s, kx + kr - 6, ky - kr + 4, o.vc, { fill: C.V, 'font-weight': 700 });
  }
  if (o.d) massH(s, kx - kr, kx + kr, ky + kr + 50, o.d, ky + 6, ky + 6);
  else txt(s, kx, ky + kr + 40, 'Ansicht von unten', { 'text-anchor': 'middle', fill: C.GRAU });
  return gross(s, 21);
}

export type Senkart = 'planansenken' | 'planeinsenken' | 'profilsenken';
export const SENKARTEN: Record<Senkart, string> = { planansenken: 'Planansenken', planeinsenken: 'Planeinsenken', profilsenken: 'Profilsenken' };

/** Senken im Schnitt: Werkstück mit Bohrung, Senker darüber. */
export function senken(art: Senkart, o: { winkel?: string; l?: string; la?: string; d?: string; ohneWerkzeug?: boolean } = {}): S {
  const s = blatt(440, 'Senken');
  const cx = 300, rb = 26, top = 230, dick = 140, x0 = 130, x1 = 470;
  const rs = 72, tief = art === 'planeinsenken' ? 54 : art === 'planansenken' ? 10 : 0;
  // Werkstück: bei Planansenken rohe, unebene Oberfläche (Guss)
  const yb = top + dick;
  // linke und rechte Hälfte getrennt zeichnen (Bohrung in der Mitte)
  const kopf = art === 'planansenken' ? top + tief - 14 : top + tief;
  const kegel = art === 'profilsenken' ? 30 : 0;
  const L = art === 'profilsenken'
    ? `M ${x0} ${top} L ${cx - rb - kegel} ${top} L ${cx - rb} ${top + kegel} L ${cx - rb} ${yb} L ${x0} ${yb} Z`
    : `M ${x0} ${art === 'planansenken' ? top - 14 : top} ${art === 'planansenken' ? `Q 200 ${top - 26} ${cx - rs} ${top - 16}` : `L ${cx - rs} ${top}`} L ${cx - rs} ${kopf} L ${cx - rb} ${kopf} L ${cx - rb} ${yb} L ${x0} ${yb} Z`;
  const Rr = art === 'profilsenken'
    ? `M ${x1} ${top} L ${cx + rb + kegel} ${top} L ${cx + rb} ${top + kegel} L ${cx + rb} ${yb} L ${x1} ${yb} Z`
    : `M ${x1} ${art === 'planansenken' ? top - 12 : top} ${art === 'planansenken' ? `Q 420 ${top - 30} ${cx + rs} ${top - 20}` : `L ${cx + rs} ${top}`} L ${cx + rs} ${kopf} L ${cx + rb} ${kopf} L ${cx + rb} ${yb} L ${x1} ${yb} Z`;
  for (const d of [L, Rr]) s.append(el('path', { d, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 }));
  // Kanten hinter der Schnittebene (Werkzeug steht noch oben, Bohrung offen): Öffnung, Absatz bzw. Kegelübergang, Austritt
  const kanteW = { stroke: C.INK, 'stroke-width': 2 };
  if (art === 'profilsenken') {
    line(s, cx - rb - kegel, top, cx + rb + kegel, top, kanteW);
    line(s, cx - rb, top + kegel, cx + rb, top + kegel, kanteW);
  } else {
    line(s, cx - rs, art === 'planansenken' ? top - 16 : top, cx + rs, art === 'planansenken' ? top - 20 : top, kanteW);
    line(s, cx - rs, kopf, cx + rs, kopf, kanteW);
  }
  line(s, cx - rb, yb, cx + rb, yb, kanteW);
  mittellinie(s, cx, 20, cx, yb + 20);
  // Werkzeug in Startlage
  const yW = art === 'profilsenken' ? top - 60 : (art === 'planansenken' ? top - 20 : top) - 44;
  if (!o.ohneWerkzeug) {
    if (art === 'profilsenken') {
      const h = 60, rk = 60;
      poly(s, [[cx - 36, 20], [cx + 36, 20], [cx + 36, yW - h], [cx + rk, yW - h], [cx, yW + rk - h], [cx - rk, yW - h], [cx - 36, yW - h]], WZ, { stroke: WZR });
      // Senkwinkel unterhalb der Spitze
      if (o.winkel) txt(s, cx + 70, yW - 10, o.winkel, { 'font-weight': 600 });
    } else {
      const yu = yW;
      poly(s, [[cx - 30, 20], [cx + 30, 20], [cx + 30, yu - 70], [cx + rs - 2, yu - 70], [cx + rs - 2, yu], [cx + rb - 3, yu], [cx + rb - 3, yu + 46], [cx - rb + 3, yu + 46], [cx - rb + 3, yu], [cx - rs + 2, yu], [cx - rs + 2, yu - 70], [cx - 30, yu - 70]], WZ, { stroke: WZR });
      // Absatzkanten des Drehteils: Schaft → Senkerkörper und Körper → Führungszapfen, über den ganzen grösseren ⌀
      line(s, cx - rs + 2, yu - 70, cx + rs - 2, yu - 70, { stroke: WZR, 'stroke-width': 1.6 });
      line(s, cx - rs + 2, yu, cx + rs - 2, yu, { stroke: WZR, 'stroke-width': 1.6 });
      line(s, cx + 6, yu + 30, cx + rs + 40, yu - 30, { stroke: C.GRAU });
      txt(s, cx + rs + 44, yu - 34, 'Führungszapfen', { fill: C.GRAU, 'font-size': 15 });
    }
    geschw(s, cx + 120, 40, cx + 120, 100, 'f', cx + 130, 80);
  }
  // Masse rechts
  if (o.l && art !== 'profilsenken') {
    hilf(s, cx + rs, 560, kopf);
    hilf(s, x1, 560, art === 'planansenken' ? top - 20 : top);
    strecke(s, 550, art === 'planansenken' ? top - 20 : top, kopf, o.l);
  }
  if (o.la && !o.ohneWerkzeug && art !== 'profilsenken') {
    hilf(s, cx + rs, 560, yW);
    strecke(s, 550, yW, art === 'planansenken' ? top - 20 : top, o.la);
  }
  if (o.d) massH(s, cx - rs, cx + rs, yb + 40, o.d, top + 6, top + 6);
  return gross(s, 21);
}

/** Kegelsenker mit Senkwinkel (Ansicht). */
export function kegelsenker(winkel: string, wert = 90): S {
  const s = blatt(330, 'Kegelsenker');
  const cx = 320, rk = 90, a = (wert / 2) * RAD, h = rk / Math.tan(a), yK = Math.min(190, 250 - h); // spitze Senker (60°) höher setzen, sonst ragt die Spitze aus dem Blatt
  poly(s, [[cx - 40, 20], [cx + 40, 20], [cx + 40, yK - 40], [cx + rk, yK - 40], [cx + rk, yK], [cx, yK + h], [cx - rk, yK], [cx - rk, yK - 40], [cx - 40, yK - 40]], WZ, { stroke: WZR });
  for (let i = -2; i <= 2; i++) line(s, cx + i * 30, yK - 36, cx + i * 12, yK + h - 10 - Math.abs(i) * 12, { stroke: NUT, 'stroke-width': 3 });
  mittellinie(s, cx, 10, cx, yK + h + 30);
  const r = 60, yS = yK + h;
  const lv = Math.min(100, (320 - yS) / Math.cos(a));
  line(s, cx, yS, cx + lv * Math.sin(a), yS + lv * Math.cos(a), { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  line(s, cx, yS, cx - lv * Math.sin(a), yS + lv * Math.cos(a), { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
  if (yS + r < 325) pfad(s, `M ${cx - r * Math.sin(a)} ${yS + r * Math.cos(a)} A ${r} ${r} 0 0 0 ${cx + r * Math.sin(a)} ${yS + r * Math.cos(a)}`, { stroke: C.INK, 'stroke-width': 1.6 });
  txt(s, cx + 120, Math.min(yS + 40, 310), winkel, { 'font-weight': 700 });
  return gross(s, 17);
}

/** Reibahle von der Seite: Schaft, Hals, Führung, Anschnitt. */
export function reibahle(o: { hand?: boolean; drall?: 'gerade' | 'links'; namen?: boolean } = {}): S {
  const s = blatt(270, o.hand ? 'Handreibahle' : 'Maschinenreibahle');
  const y = 130, r = 46, xA = 600;
  const anschnitt = o.hand ? 90 : 22, fuehr = o.hand ? 170 : 150, hals = 50;
  const xF = xA - anschnitt, xH = xF - fuehr, xS = xH - hals, x0 = 40;
  // Schaft, bei der Handreibahle mit Vierkant
  s.append(el('rect', { x: x0 + (o.hand ? 40 : 0), y: y - r + 6, width: xS - x0 - (o.hand ? 40 : 0), height: 2 * r - 12, fill: '#c8ccd2', stroke: C.INK, 'stroke-width': 1.6 }));
  if (o.hand) s.append(el('rect', { x: x0, y: y - r + 12, width: 40, height: 2 * r - 24, fill: '#9aa1aa', stroke: C.INK, 'stroke-width': 1.6 }));
  s.append(el('rect', { x: xS, y: y - r + 14, width: hals, height: 2 * r - 28, fill: '#c8ccd2', stroke: C.INK, 'stroke-width': 1.6 }));
  poly(s, [[xH, y - r], [xF, y - r], [xA, y - r + 10], [xA, y + r - 10], [xF, y + r], [xH, y + r]], WZ, { stroke: WZR });
  // Schneiden: gerade oder mit leichtem Linksdrall
  const schief = o.drall === 'links' ? 26 : 0;
  for (let x = xH + 16; x < xA - 8; x += 26) line(s, x - schief / 2, y - r + 4, x + schief / 2, y + r - 4, { stroke: NUT, 'stroke-width': 3 });
  mittellinie(s, x0 - 10, y, xA + 30, y);
  if (o.namen !== false) {
    const klammer = (a: number, b: number, t: string, unten: boolean) => {
      const yy = unten ? y + r + 18 : y - r - 18;
      line(s, a, yy, b, yy, { stroke: C.L, 'stroke-width': 1.6, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
      txt(s, (a + b) / 2, unten ? yy + 28 : yy - 10, t, { fill: C.L, 'text-anchor': 'middle', 'font-weight': 600 });
    };
    klammer(xF, xA, 'Anschnitt', !o.hand);
    klammer(xH, xF, 'Führung', !!o.hand);
    klammer(xS, xH, 'Hals', !o.hand);
    klammer(x0, xS, 'Schaft', !!o.hand);
  }
  return gross(s, 22);
}

/** Gewindebohrer im Schnitt: Kernloch, Gewinde und Anschnitt. sack: Sackloch statt Durchgangsloch. */
export function gewindebohrer(o: { sack?: boolean; D?: string; kern?: string; la?: string } = {}): S {
  const s = blatt(o.kern ? 430 : 400, 'Gewindebohren');
  const cx = 260, R = 62, r = 50, top = 130, unten = 360, boden = o.sack ? 320 : unten, la = 60, yT = 280;
  s.append(el('rect', { x: 110, y: top, width: 300, height: unten - top, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 }));
  poly(s, o.sack ? [[cx - r, top], [cx + r, top], [cx + r, boden], [cx, boden + 28], [cx - r, boden]] : [[cx - r, top], [cx + r, top], [cx + r, unten], [cx - r, unten]], 'white', { 'stroke-width': 2 });
  // fertiges Gewinde oben (Aussendurchmesser)
  poly(s, [[cx - R, top], [cx + R, top], [cx + R, yT - la], [cx - R, yT - la]], 'white', { 'stroke-width': 1.2 });
  // Werkzeug: Schaft, Gewindeteil, kegeliger Anschnitt
  poly(s, [[cx - 34, 60], [cx + 34, 60], [cx + 34, 118], [cx - 34, 118]], '#c8ccd2');
  const zahn: [number, number][] = [], n = 8, y0 = 118, st = (yT - y0) / n;
  const rand = (y: number) => (y <= yT - la ? R - 2 : R - 2 - ((y - yT + la) / la) * 17);
  for (let i = 0; i < n; i++) zahn.push([rand(y0 + i * st) - 11, y0 + i * st], [rand(y0 + (i + 0.5) * st), y0 + (i + 0.5) * st]);
  zahn.push([rand(yT) - 8, yT]);
  poly(s, [...zahn.map(([x, y]) => [cx + x, y] as [number, number]), ...[...zahn].reverse().map(([x, y]) => [cx - x, y] as [number, number])], WZ, { stroke: WZR });
  mittellinie(s, cx, 44, cx, o.kern ? 374 : 384);
  drehsinn(s, cx, 84, 50);
  if (o.D) massH(s, cx - R, cx + R, 26, o.D, top, top);
  if (o.kern) massH(s, cx - r, cx + r, 412, o.kern, unten, unten);
  if (o.la) { hilf(s, cx + R, 470, yT - la); hilf(s, cx + r, 470, yT); strecke(s, 460, yT - la, yT, o.la); }
  return gross(s, 18);
}
