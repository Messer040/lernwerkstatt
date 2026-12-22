// Bilder zu «Gewinde bohren» und «Gewindefräsen, Tieflochbohren, Aufbohren» (22.12.2026). Eigene Motive.
// Fachliche Vorlage: Fachkunde Metall S. 149–152, Tabellenbuch S. 90, 214, 343, 344 (im Bildkatalog keine passenden Treffer).
import { blatt, C, el, gross, line, massH, mittellinie, ref, txt } from '../../../core/draw/svg';
import { hilf, NUT, pfad, poly, strecke, WZ, WZR } from './bilder';

type S = SVGSVGElement;
type P = [number, number];
const STAHL = '#c8ccd2', KSS = '#0e9aa7', SPAN = '#b4531a';
const pfeil = (s: S, x1: number, y1: number, x2: number, y2: number, farbe: string) => {
  const d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, h = 13;
  line(s, x1, y1, x2 - ux * h, y2 - uy * h, { stroke: farbe, 'stroke-width': 4 });
  poly(s, [[x2, y2], [x2 - ux * h - uy * 7, y2 - uy * h + ux * 7], [x2 - ux * h + uy * 7, y2 - uy * h - ux * 7]], farbe, { stroke: farbe, 'stroke-width': 1 });
};

export type Schneider = 'vor' | 'mittel' | 'fertig';
/** Handgewindebohrer-Satz: drei Bohrer in der Reihenfolge `reihe`, beschriftet A, B, C oder mit Namen. */
export function satz(reihe: Schneider[], namen = false): S {
  const s = blatt(440, 'Handgewindebohrer-Satz');
  const D = { vor: { a: 92, R: 33, n: 'Vorschneider' }, mittel: { a: 56, R: 38, n: 'Mittelschneider' }, fertig: { a: 22, R: 43, n: 'Fertigschneider' } };
  reihe.forEach((art, i) => {
    const cx = 120 + i * 205, { a, R, n } = D[art], kern = 28, y0 = 170, y1 = 360, st = 11;
    // Vierkant, Schaft
    s.append(el('rect', { x: cx - 17, y: 24, width: 34, height: 34, fill: '#9aa1aa', stroke: C.INK, 'stroke-width': 1.6 }));
    line(s, cx, 24, cx, 58, { stroke: C.INK, 'stroke-width': 1 });
    s.append(el('rect', { x: cx - 24, y: 58, width: 48, height: y0 - 58, fill: STAHL, stroke: C.INK, 'stroke-width': 1.6 }));
    // Gewindeteil: Zähne, unten im Anschnitt kegelig abgeschliffen
    const huelle = (y: number) => (y <= y1 - a ? R : R - ((y - (y1 - a)) / a) * (R - kern + 6));
    const re: P[] = [];
    for (let y = y0; y < y1 - 1; y += st) re.push([Math.min(kern, huelle(y)), y], [huelle(y + st / 2), y + st / 2]);
    re.push([kern - 6, y1]);
    poly(s, [...re.map(([x, y]): P => [cx + x, y]), ...[...re].reverse().map(([x, y]): P => [cx - x, y])], WZ, { stroke: WZR });
    // gerade Spannut in der Mitte
    poly(s, [[cx - 9, y0 - 16], [cx + 9, y0 - 16], [cx + 9, y1], [cx - 9, y1]], NUT, { stroke: WZR, 'stroke-width': 1 });
    // Nenn-⌀ als Vergleich
    for (const v of [-43, 43]) line(s, cx + v, y0 - 26, cx + v, y1 + 14, { stroke: C.L, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' });
    txt(s, cx, y1 + 54, namen ? n : 'ABC'[i], { 'text-anchor': 'middle', 'font-weight': 700, 'font-size': namen ? 21 : 26 });
  });
  return gross(s, 21);
}

/** Grundloch mit Innengewinde im Schnitt, normgerecht, mit Masskette b, e, Bohrspitze und Restboden. */
export function grundloch(o: { m?: string; b?: string; e?: string; sp?: string; rest?: string; s?: string; dk?: string } = {}): S {
  const s = blatt(o.dk ? 510 : 460, 'Grundloch mit Gewinde');
  const cx = 285, R = 62, r = 51, top = 80, b = 150, e = 72, sp = r / Math.tan((59 * Math.PI) / 180), unten = 430;
  const yb = top + b, ye = yb + e, ys = ye + sp;
  s.append(el('rect', { x: 130, y: top, width: 310, height: unten - top, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2.4 }));
  poly(s, [[cx - r, top], [cx + r, top], [cx + r, ye], [cx, ys], [cx - r, ye]], 'white', { 'stroke-width': 2.4 });
  line(s, cx - r, ye, cx + r, ye, { stroke: C.INK, 'stroke-width': 2.4 });
  for (const v of [-R, R]) line(s, cx + v, top, cx + v, yb, { stroke: C.INK, 'stroke-width': 1.2 });
  line(s, cx - R, yb, cx + R, yb, { stroke: C.INK, 'stroke-width': 2.4 });
  mittellinie(s, cx, top - 16, cx, ys + 18);
  if (o.m) massH(s, cx - R, cx + R, 34, o.m, top, top);
  if (o.dk) massH(s, cx - r, cx + r, 480, o.dk, ye, ye);
  const xr = 505;
  hilf(s, 440, xr + 10, top); hilf(s, cx + R, xr + 10, yb); hilf(s, cx + r, xr + 10, ye); hilf(s, cx, xr + 10, ys); hilf(s, 440, xr + 10, unten);
  if (o.b) strecke(s, xr, top, yb, o.b);
  if (o.e) strecke(s, xr, yb, ye, o.e);
  if (o.sp) strecke(s, xr, ye, ys, o.sp);
  if (o.rest) strecke(s, xr, ys, unten, o.rest);
  if (o.s) { hilf(s, 80, 130, top); hilf(s, 80, 130, unten); strecke(s, 90, top, unten, o.s, true); }
  return gross(s, 21);
}

/** Dreieckprofil 0 … 1 (0 = Grund, 1 = Spitze) an der Stelle t (in Steigungen). */
const zack = (t: number) => { const u = ((t % 1) + 1) % 1; return Math.min(1, Math.max(0, (0.5 - Math.abs(u - 0.5)) * 2.6 - 0.15)); };

/** Faserverlauf im Innengewinde: geschnitten und geformt nebeneinander. formLinks: das geformte Gewinde ist Bild A. */
export function fasern(formLinks: boolean, namen = false): S {
  const s = blatt(390, 'Faserverlauf im Gewinde');
  [0, 1].forEach((k) => {
    const form = (k === 0) === formLinks, x0 = 30 + k * 310, y0 = 30, h = 280, st = 70, tief = 62, xg = x0 + 175;
    // Geformt: kleine Kerbe in der Gewindespitze (Zipfelbildung)
    const rand = (y: number) => {
      const t = (y - y0) / st, u = ((t % 1) + 1) % 1, z = zack(t);
      return xg + tief * z - (form ? Math.max(0, 1 - Math.abs(u - 0.5) / 0.09) * 17 : 0);
    };
    const pts: P[] = [];
    for (let y = y0; y <= y0 + h; y += 1) pts.push([rand(y), y]);
    poly(s, [[x0, y0], ...pts, [x0, y0 + h]], '#e6e9ed', { stroke: 'none' });
    for (let i = 0; i < 17; i++) {
      const x = x0 + 12 + i * 14;
      let d = '', an = false;
      for (let y = y0 + 1; y < y0 + h; y += 1) {
        let xx = x;
        if (form) {
          if (i > 11) continue; // gleich viele Fasern wie vor dem Formen, nur verschoben
          const t = i / 11, basis = x0 + 12 + t * 150;
          xx = basis + (rand(y) - xg) * t * t * t;
        } else if (x > rand(y) - 3) { an = false; continue; }
        d += `${an ? 'L' : 'M'} ${xx.toFixed(1)} ${y} `; an = true;
      }
      if (d) pfad(s, d, { stroke: '#7c8896', 'stroke-width': 1.5 });
    }
    pfad(s, 'M ' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L '), { stroke: C.INK, 'stroke-width': 2.8 });
    line(s, x0, y0, rand(y0), y0, { stroke: C.INK, 'stroke-width': 1.2 }); line(s, x0, y0 + h, rand(y0 + h), y0 + h, { stroke: C.INK, 'stroke-width': 1.2 });
    txt(s, x0 + 110, y0 + h + 46, namen ? (form ? 'geformt' : 'geschnitten') : `Bild ${'AB'[k]}`, { 'text-anchor': 'middle', 'font-weight': 700 });
  });
  return gross(s, 22);
}

/** Regelgewinde und Feingewinde mit gleichem Nenn-⌀: gleiches Stück der Gewindewand, Steigung und Tiefe massstäblich. */
export function feinRegel(Pr: number, Pf: number, labelFein: string, nutz = 12): S {
  const s = blatt(400, 'Regelgewinde und Feingewinde'), y0 = 40, h = 280, k = h / nutz;
  ([['Regelgewinde', Pr, `P = ${String(Pr).replace('.', ',')}`], ['Feingewinde', Pf, labelFein]] as [string, number, string][]).forEach(([n, Pw, lab], i) => {
    const x0 = 30 + i * 310, xD = x0 + 85, tief = 0.5413 * Pw * k;
    const rand = (y: number) => xD + tief * zack((y - y0) / (Pw * k));
    const pts: P[] = [];
    for (let y = y0; y <= y0 + h; y += 1) pts.push([rand(y), y]);
    poly(s, [[x0, y0], ...pts, [x0, y0 + h]], ref(s, 'hat'), { stroke: 'none' });
    pfad(s, `M ${x0} ${y0} L ` + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L ') + ` L ${x0} ${y0 + h}`, { stroke: C.INK, 'stroke-width': 2.4 });
    // Steigung: von Spitze zu Spitze
    const a = y0 + 2.5 * Pw * k, b = a + Pw * k, xm = x0 + 160;
    hilf(s, xD + tief, xm + 8, a); hilf(s, xD + tief, xm + 8, b);
    line(s, xm, a - 24, xm, a, { stroke: C.L, 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
    line(s, xm, b + 24, xm, b, { stroke: C.L, 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
    txt(s, xm + 12, (a + b) / 2 + 7, lab, { fill: C.L, 'font-weight': 600 });
    txt(s, x0 + 100, y0 + h + 46, n, { 'text-anchor': 'middle', 'font-weight': 700 });
  });
  return gross(s, 21);
}

export type Phase = 'ein' | 'schleife' | 'helix' | 'aus';
/** Gewindefräsen von oben: vier Schritte in der Reihenfolge `reihe`, beschriftet A–D. */
export function fraesweg(reihe: Phase[]): S {
  const s = blatt(600, 'Gewindefräsen von oben');
  reihe.forEach((ph, i) => {
    const cx = 165 + (i % 2) * 310, cy = 140 + Math.floor(i / 2) * 290, RN = 108, RK = 92, Rf = 58, w = RN - Rf;
    const fertig = ph === 'aus';
    s.append(el('rect', { x: cx - 130, y: cy - 125, width: 260, height: 250, fill: '#dfe3e8', stroke: C.INK, 'stroke-width': 1.6 }));
    s.append(el('circle', { cx, cy, r: RK, fill: 'white', stroke: C.INK, 'stroke-width': 2.4 }));
    // Werkzeug am Ende des Schritts, beim Ausfahren wieder in der Mitte
    const ex = ph === 'schleife' || ph === 'helix' ? cx + w : cx;
    s.append(el('circle', { cx: ex, cy, r: Rf, fill: WZ, stroke: WZR, 'stroke-width': 1.8, opacity: 0.8 }));
    // Nenn-⌀: vorher nur Strichlinie als Ziel, nachher Gewinde als ¾-Kreis (schmal)
    if (fertig) pfad(s, `M ${cx + RN} ${cy} A ${RN} ${RN} 0 1 1 ${cx} ${cy - RN}`, { stroke: C.INK, 'stroke-width': 1.4 });
    else s.append(el('circle', { cx, cy, r: RN, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.2, 'stroke-dasharray': '6 5' }));
    const weg = (d: string) => pfad(s, d, { stroke: C.V, 'stroke-width': 3.4, 'marker-end': ref(s, 'V') });
    if (ph === 'ein') { // Pfeil von hinten gesehen: Bewegung ins Blatt
      s.append(el('circle', { cx, cy, r: 17, fill: 'white', stroke: C.V, 'stroke-width': 3 }));
      line(s, cx - 12, cy - 12, cx + 12, cy + 12, { stroke: C.V, 'stroke-width': 3 }); line(s, cx + 12, cy - 12, cx - 12, cy + 12, { stroke: C.V, 'stroke-width': 3 });
    } else if (ph === 'schleife') weg(`M ${cx} ${cy} A ${w / 2} ${w / 2} 0 0 0 ${cx + w} ${cy}`);
    else if (ph === 'helix') weg(`M ${cx + w} ${cy} A ${w} ${w} 0 1 0 ${cx + w * Math.cos(0.3)} ${cy + w * Math.sin(0.3)}`);
    else weg(`M ${cx + w} ${cy} A ${w / 2} ${w / 2} 0 0 0 ${cx} ${cy}`);
    txt(s, cx - 126, cy + 152, 'ABCD'[i], { 'font-weight': 700, 'font-size': 26 });
  });
  return gross(s, 21);
}

export type Tief = 'einlippen' | 'bta' | 'zweirohr';
/** Tiefbohren im Schnitt: Weg von Kühlschmierstoff (türkis) und Spänen (braun). */
export function tiefbohren(art: Tief): S {
  const s = blatt(390, 'Tiefbohren');
  const cy = 170, H = 62, xG = 70, xW = 350, xB = 420, xE = 620;
  // Werkstück mit Bohrung
  s.append(el('rect', { x: 20, y: 60, width: xW - 20, height: 220, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2.2 }));
  poly(s, [[xW, cy - H], [xG, cy - H], [xG - 22, cy], [xG, cy + H], [xW, cy + H]], 'white', { 'stroke-width': 2.2 });
  // Kanten hinter der Schnittebene: Stirnseite, Übergang zur Bohrspitze, beide Seiten der Bohrbuchse
  for (const x of [xG, xW, xW + 4, xB]) line(s, x, cy - H, x, cy + H, { stroke: C.INK, 'stroke-width': x === xW + 4 ? 1.8 : 2.2 });
  // Bohrbuchse
  for (const y of [cy - H - 40, cy + H]) s.append(el('rect', { x: xW + 4, y, width: xB - xW - 4, height: 40, fill: '#8f98a3', stroke: C.INK, 'stroke-width': 1.8 }));
  const rohr = (h: number, d: number, x0: number) => { for (const y of [cy - h, cy + h - d]) s.append(el('rect', { x: x0, y, width: xE - x0, height: d, fill: STAHL, stroke: C.INK, 'stroke-width': 1.4 })); };
  if (art === 'einlippen') {
    // Bohrkopf mit einer Schneide, Schaft oben, Sicke unten offen
    poly(s, [[xG + 2, cy - H + 2], [xG + 95, cy - H + 2], [xG + 95, cy + 12], [xG - 16, cy + 12], [xG - 19, cy]], WZ, { stroke: WZR });
    poly(s, [[xG + 95, cy - H + 9], [xE, cy - H + 9], [xE, cy + 8], [xG + 95, cy + 8]], STAHL);
    poly(s, [[xG - 4, cy - 38], [xE, cy - 38], [xE, cy - 14], [xG - 13, cy - 14]], 'white', { 'stroke-width': 1.2 });
    pfeil(s, xE - 8, cy - 26, xG + 120, cy - 26, KSS);
    pfad(s, `M ${xG - 6} ${cy - 26} Q ${xG - 26} ${cy + 12} ${xG + 26} ${cy + 34}`, { stroke: KSS, 'stroke-width': 4 });
    pfeil(s, xG + 40, cy + 36, xE - 8, cy + 36, SPAN);
  } else {
    // Bohrkopf mit Schneiden, dahinter das Bohrrohr
    const aussen = art === 'bta' ? 46 : 50, wand = art === 'bta' ? 12 : 9;
    const xr = art === 'bta' ? xG + 80 : xG + 98; // Zweirohr: Austritt zwischen Rohr und Kopf
    s.append(el('rect', { x: xG + 4, y: cy - aussen, width: xE - xG - 4, height: 2 * aussen, fill: '#fff' })); // Rohr verdeckt die Kanten dahinter
    for (const k of [-1, 1]) poly(s, [[xG + 4, cy + k * (H - 9)], [xG + 80, cy + k * (H - 9)], [xG + 80, cy + k * 24], [xG - 12, cy + k * 24]], WZ, { stroke: WZR });
    rohr(aussen, wand, xr);
    if (art === 'zweirohr') rohr(30, 7, xG + 80);
    const yk = art === 'bta' ? 54 : 35.5;
    for (const k of [-1, 1]) {
      pfeil(s, xE - 8, cy + k * yk, xG + 102, cy + k * yk, KSS);
      pfad(s, `M ${xG + 104} ${cy + k * yk} L ${xG + 88} ${cy + k * (H - 5)} L ${xG - 2} ${cy + k * (H - 5)}`, { stroke: KSS, 'stroke-width': 4 });
    }
    pfeil(s, xG + 4, cy, xE - 8, cy, SPAN);
  }
  mittellinie(s, 10, cy, xE + 12, cy);
  txt(s, (xW + xB) / 2, 48, 'Bohrbuchse', { 'text-anchor': 'middle' });
  line(s, (xW + xB) / 2, 54, (xW + xB) / 2, cy - H - 30, { stroke: C.INK, 'stroke-width': 1.2 });
  txt(s, 40, 48, 'Werkstück');
  line(s, 30, 325, 70, 325, { stroke: KSS, 'stroke-width': 6 }); txt(s, 82, 332, 'Kühlschmierstoff');
  line(s, 330, 325, 370, 325, { stroke: SPAN, 'stroke-width': 6 }); txt(s, 382, 332, 'Späne');
  return gross(s, 21);
}

/** Pilotbohrung und Einlippenbohrer im Schnitt, Masse D, t_P und L. */
export function pilot(o: { D?: string; tp?: string; L?: string } = {}): S {
  const s = blatt(400, 'Pilotbohrung');
  const cy = 165, r = 24, x0 = 40, xV = 470, xP = 370, xT = 100;
  s.append(el('rect', { x: x0, y: 70, width: xV - x0, height: 190, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2.2 }));
  // geplante Bohrung gestrichelt, Pilotbohrung offen
  for (const k of [-1, 1]) line(s, xT, cy + k * r, xP, cy + k * r, { stroke: C.INK, 'stroke-width': 1.4, 'stroke-dasharray': '8 5' });
  line(s, xT, cy - r, xT, cy + r, { stroke: C.INK, 'stroke-width': 1.4, 'stroke-dasharray': '8 5' });
  poly(s, [[xV, cy - r - 3], [xP, cy - r - 3], [xP - 13, cy], [xP, cy + r + 3], [xV, cy + r + 3]], 'white', { 'stroke-width': 2.2 });
  line(s, xV, cy - r - 3, xV, cy + r + 3, { stroke: C.INK, 'stroke-width': 2.2 }); // Kante an der Stirnseite
  // Einlippenbohrer
  poly(s, [[xP + 6, cy - r + 1], [xP + 74, cy - r + 1], [xP + 74, cy + r - 1], [xP + 10, cy + r - 1], [xP - 4, cy - 4]], WZ, { stroke: WZR });
  line(s, xP + 2, cy + 4, xP + 74, cy + 4, { stroke: WZR, 'stroke-width': 1.6 });
  s.append(el('rect', { x: xP + 74, y: cy - r + 5, width: 620 - xP - 74, height: 2 * r - 10, fill: STAHL, stroke: C.INK, 'stroke-width': 1.6 }));
  line(s, xP + 74, cy + 4, 620, cy + 4, { stroke: C.INK, 'stroke-width': 1.2 });
  mittellinie(s, 30, cy, 632, cy);
  if (o.tp) massH(s, xP, xV, 306, o.tp, cy + r + 3, 260);
  if (o.L) massH(s, xT, xV, 360, o.L, cy + r, 260);
  if (o.D) { hilf(s, 60, xT, cy - r); hilf(s, 60, xT, cy + r); line(s, 70, cy - r - 26, 70, cy - r, { stroke: C.L, 'stroke-width': 1.6, 'marker-end': ref(s, 'D') }); line(s, 70, cy + r + 26, 70, cy + r, { stroke: C.L, 'stroke-width': 1.6, 'marker-end': ref(s, 'D') }); s.append(el('rect', { x: 44, y: 28, width: 1, height: 1, fill: 'none' })); txt(s, 60, 50, o.D, { fill: C.L, 'font-weight': 600 }); line(s, 70, 56, 70, cy - r - 26, { stroke: C.L, 'stroke-width': 1.6 }); }
  return gross(s, 21);
}

/** Aufbohren im Schnitt: Aufbohrer (Spiralsenker) in der vorgegossenen Bohrung. */
export function aufbohren(o: { D?: string; vor?: string } = {}): S {
  const s = blatt(470, 'Aufbohren');
  const cx = 300, R = 78, r = 56, top = 150, y1 = 270, un = 390;
  s.append(el('rect', { x: 120, y: top, width: 360, height: un - top, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2.4 }));
  const f = 24;
  poly(s, [[cx - R, top], [cx + R, top], [cx + R, y1], [cx + r, y1 + f], [cx + r, un], [cx - r, un], [cx - r, y1 + f], [cx - R, y1]], 'white', { 'stroke-width': 2.4 });
  poly(s, [[cx - R + 3, 74], [cx + R - 3, 74], [cx + R - 3, y1 - 1], [cx + r - 5, y1 + f], [cx - r + 5, y1 + f], [cx - R + 3, y1 - 1]], WZ, { stroke: WZR, 'stroke-width': 2 });
  line(s, cx - R + 3, y1 - 1, cx + R - 3, y1 - 1, { stroke: WZR, 'stroke-width': 1.8 });
  // Spannuten
  for (let y = 84; y < y1 - 92; y += 44) poly(s, [[cx - R + 4, y + 84], [cx + R - 4, y], [cx + R - 4, y + 15], [cx - R + 4, y + 99]], NUT, { stroke: 'none', opacity: 0.85 });
  mittellinie(s, cx, 56, cx, un + 14);
  if (o.D) massH(s, cx - R, cx + R, 40, o.D, top, top);
  if (o.vor) massH(s, cx - r, cx + r, 440, o.vor, un, un);
  return gross(s, 21);
}
