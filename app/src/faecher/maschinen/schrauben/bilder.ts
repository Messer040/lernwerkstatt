// Bauteilbilder «Schraubenverbindungen» (Buchpaket P35). Eigene Zeichnungen, nicht massstäblich.
// Farben: Kräfte magenta (C.F), Längen und Masse blau (C.L), Momente grün (C.M), Druck orange (C.V).
// Schnitt: verspannte Teile schraffiert. Schrauben und Muttern in der Ansicht (Normteile werden nicht geschnitten).
import { C, blatt, el, kraft as kraftKern, line, massH, massV, mittellinie, moment, ref, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type A = Record<string, string | number>;

const KANTE = 2.2;
const SCHRIFT = 19;
const ORANGE_HELL = '#fde7d6';

const rect = (s: S, x: number, y: number, w: number, h: number, fill: string = C.STAHL, extra: A = {}) => {
  const r = el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': KANTE, ...extra });
  s.append(r);
  return r;
};
const poly = (s: S, pts: [number, number][], fill: string = C.STAHL, sw = KANTE) =>
  s.append(el('polygon', { points: pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': sw, 'stroke-linejoin': 'round' }));
const kreis = (s: S, cx: number, cy: number, r: number, fill: string = C.STAHL, extra: A = {}) =>
  s.append(el('circle', { cx, cy, r, fill, stroke: C.INK, 'stroke-width': KANTE, ...extra }));
const schnitt = (s: S, x: number, y: number, w: number, h: number) => rect(s, x, y, w, h, ref(s, 'hat'));
const notiz = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': SCHRIFT, fill: C.GRAU, ...o });
const fett = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { 'font-size': 22, 'font-weight': 700, 'text-anchor': 'middle', ...o });
const kText = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { fill: C.F, 'font-weight': 600, 'font-size': SCHRIFT, ...o });
const lText = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { fill: C.L, 'font-size': SCHRIFT, ...o });
const mText = (s: S, x: number, y: number, t: string, o: A = {}) => txt(s, x, y, t, { fill: C.M, 'font-weight': 600, 'font-size': SCHRIFT, ...o });

/** Kraftpfeil mit grosser Beschriftung (am Handy lesbar). */
function kraft(s: S, x1: number, y1: number, x2: number, y2: number, label?: string, lx = 0, ly = 0) {
  kraftKern(s, x1, y1, x2, y2);
  if (label) kText(s, lx, ly, label, { 'font-size': 22 });
}
/** Alles, was seit n0 ins Bild kam, in eine Gruppe mit transform verschieben (zum Vergrössern). */
function gruppe(s: S, n0: number, transform: string) {
  const g = el('g', { transform });
  const neu = [...s.childNodes].slice(n0);
  neu.forEach((k) => g.append(k));
  s.append(g);
}

/** Masszahl 18 statt 15 (Bilder werden am Handy verkleinert). */
const MS = 18;
function mH(s: S, x1: number, x2: number, y: number, label: string, ya: number, yb?: number) {
  massH(s, x1, x2, y, '', ya, yb);
  txt(s, (x1 + x2) / 2, y - 7, label, { 'text-anchor': 'middle', fill: C.L, 'font-size': MS });
}
function mV(s: S, y1: number, y2: number, x: number, label: string, xa: number) {
  massV(s, y1, y2, x, '', xa);
  const my = (y1 + y2) / 2, tx = x + 22;
  txt(s, tx, my + 6, label, { 'text-anchor': 'start', fill: C.L, 'font-size': MS });
}
/** Durchmesser-Masslinie ohne Hilfslinien (in einem Kreis). */
function massInnen(s: S, x1: number, x2: number, y: number, t: string, ty = y - 8) {
  line(s, x1, y, x2, y, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  txt(s, (x1 + x2) / 2, ty, t, { 'text-anchor': 'middle', fill: C.L, 'font-size': MS });
}

// =====================================================================
// Schraube und Mutter in der Seitenansicht (Achse senkrecht)
// =====================================================================

/** Sechskantkopf oder Mutter in der Ansicht (drei Flächen sichtbar). */
function sechskantSeite(s: S, cx: number, y: number, b: number, h: number, fill: string = C.GESTELL) {
  rect(s, cx - b / 2, y, b, h, fill);
  line(s, cx - b / 6, y, cx - b / 6, y + h, { 'stroke-width': 1.2 });
  line(s, cx + b / 6, y, cx + b / 6, y + h, { 'stroke-width': 1.2 });
}
/** Gewinde in der Ansicht: schmale Linien für den Kerndurchmesser. */
function gewindeLinien(s: S, cx: number, y1: number, y2: number, w: number) {
  line(s, cx - w / 2 + 4, y1, cx - w / 2 + 4, y2, { 'stroke-width': 1 });
  line(s, cx + w / 2 - 4, y1, cx + w / 2 - 4, y2, { 'stroke-width': 1 });
}

export type VerbArt = 'durchsteck' | 'kopf' | 'stift' | 'dehn' | 'pass';

/**
 * Schraubenverbindung im Schnitt. art: Durchsteck-, Kopf- (Einzieh-), Stift-, Dehn- oder Passschraube.
 * FV: Vorspannkraft-Pfeile, FB: Betriebskraft an den Teilen, MA: Anziehdrehmoment am Kopf, Lk: Klemmlänge.
 */
export function verbindung(o: { leer?: boolean; art?: VerbArt; FV?: string; FB?: string; MA?: string; Lk?: string; titel?: string; frage?: boolean; scheibe?: boolean } = {}): S {
  const art = o.art ?? 'durchsteck';
  const s = blatt(330, o.titel ?? 'Schraubenverbindung');
  const cx = 300, w = art === 'dehn' ? 30 : 32;
  const yA = 110, yB = 165, yC = 225; // Oberkante oberes Teil, Trennfuge, Unterkante
  const spalt = art === 'pass' ? 0 : 6;
  const loch = w / 2 + spalt;
  // oberes Teil
  schnitt(s, 120, yA, cx - loch - 120, yB - yA);
  schnitt(s, cx + loch, yA, 480 - cx - loch, yB - yA);
  const block = art === 'kopf' || art === 'stift';
  const yUnten = block ? 290 : yC;
  // unteres Teil (bei Kopf- und Stiftschraube ein dicker Block mit Gewindeloch)
  if (block) {
    schnitt(s, 120, yB, 360, yUnten - yB);
    rect(s, cx - w / 2, yB, w, 85, '#fff', { 'stroke-width': 1.2 });
  } else {
    schnitt(s, 120, yB, cx - loch - 120, yC - yB);
    schnitt(s, cx + loch, yB, 480 - cx - loch, yC - yB);
  }
  // Schraube
  const yKopf = yA - 32;
  const hs = o.scheibe ? 8 : 0; // Scheibe unter der Mutter
  if (!o.leer) {
    if (art === 'stift') {
      // Stiftschraube: Gewinde unten im Block, Mutter oben
      rect(s, cx - w / 2, yA - 52, w, yB + 80 - (yA - 52), C.STAHL);
      gewindeLinien(s, cx, yA - 52, yA - 2, w);
      gewindeLinien(s, cx, yB + 5, yB + 80, w);
      sechskantSeite(s, cx, yA - 30, 80, 30);
    } else {
      sechskantSeite(s, cx, yKopf, 84, 32);
      const yEnde = block ? yB + 75 : yC + 48 + hs;
      if (art === 'dehn') {
        rect(s, cx - w / 2, yA, w, 14, C.STAHL);
        rect(s, cx - 10, yA + 14, 20, yC - yA - 34, C.STAHL);
        rect(s, cx - w / 2, yC - 20, w, yEnde - yC + 20, C.STAHL);
        gewindeLinien(s, cx, yC - 20, yEnde, w);
      } else {
        rect(s, cx - w / 2, yA, w, yEnde - yA, C.STAHL);
        const g0 = block ? yB + 10 : yC - 22;
        gewindeLinien(s, cx, g0, yEnde, w);
      }
      if (!block && hs) rect(s, cx - 48, yC, 96, hs, C.GESTELL);
      if (!block) sechskantSeite(s, cx, yC + hs, 80, 30);
    }
  }
  // Bohrungskanten (TB S. 74): Leere Bohrung = breite Volllinie quer über die Öffnung an jeder Stirnseite und an der Trennfuge.
  // Mit Schraube nur im Spalt neben dem Schaft; oben und unten decken Kopf und Mutter die Kante.
  const kante = (x1: number, x2: number, y: number) => line(s, x1, y, x2, y, { stroke: C.INK, 'stroke-width': KANTE });
  if (o.leer) {
    for (const y of block ? [yA, yB] : [yA, yB, yC]) kante(cx - loch, cx + loch, y);
  } else if (!block && spalt > 0) {
    const ws = art === 'dehn' ? 10 : w / 2;
    kante(cx - loch, cx - ws, yB);
    kante(cx + ws, cx + loch, yB);
  }
  mittellinie(s, cx, yKopf - 26, cx, yUnten + 12);
  // Kräfte
  if (o.FV) {
    // mit M_A: Text rechts neben dem Momentpfeil
    kraft(s, cx, yKopf - 4, cx, yKopf - (o.MA ? 46 : 52), o.FV, cx + (o.MA ? 66 : 14), yKopf - 32);
    if (!block) kraft(s, cx, yC + 50, cx, yC + 92, undefined);
  }
  if (o.FB) {
    kraft(s, 150, yA, 150, yA - 52, o.FB, 70, yA - 30);
    if (!block) kraft(s, 150, yC, 150, yC + 52, o.FB, 70, yC + 40);
  }
  if (o.MA) {
    moment(s, cx, yKopf + 2, 58, true);
    mText(s, cx - 66, yKopf - 40, o.MA, { 'text-anchor': 'end', 'font-size': 22 });
  }
  if (o.Lk) mV(s, yA, block ? yB : yC, 510, o.Lk, 480);
  if (o.frage) fett(s, 560, 60, '?', { fill: C.GRAU, 'font-size': 40 });
  return s;
}

// =====================================================================
// Schraubenschlüssel von oben: M_A = F_H · ℓ
// =====================================================================
export function schluessel(o: { FH?: string; l?: string; MA?: string; rohr?: string; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Anziehen mit dem Schlüssel');
  const cx = 110, cy = 120;
  // Mutter von oben
  const pts: [number, number][] = [];
  for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i; pts.push([cx + 30 * Math.cos(a), cy + 30 * Math.sin(a)]); }
  // Maul
  poly(s, [[cx - 20, cy - 44], [cx + 40, cy - 44], [cx + 60, cy - 12], [cx + 400, cy - 12], [cx + 400, cy + 12], [cx + 60, cy + 12], [cx + 40, cy + 44], [cx - 20, cy + 44], [cx - 20, cy + 28], [cx + 22, cy + 28], [cx + 22, cy - 28], [cx - 20, cy - 28]], C.GESTELL);
  poly(s, pts, C.STAHL);
  kreis(s, cx, cy, 11, '#fff', { 'stroke-width': 1.2 });
  const xEnd = o.rohr ? cx + 500 : cx + 380;
  if (o.rohr) {
    rect(s, cx + 300, cy - 16, 210, 32, '#e5e7eb');
    notiz(s, cx + 330, cy + 50, o.rohr);
  }
  kraft(s, xEnd, cy + 20, xEnd, cy + 80);
  kText(s, xEnd - 14, cy + 74, o.FH ?? 'F_H', { 'font-size': 22, 'text-anchor': 'end' });
  if (o.l) mH(s, cx, xEnd, 245, o.l, cy + 34, cy + 84);
  if (o.MA) {
    moment(s, cx, cy, 58, true);
    mText(s, cx - 18, cy - 70, o.MA);
  }
  return s;
}

// =====================================================================
// Flansch, Deckel oder Kupplungsscheibe von vorne mit n Schrauben
// =====================================================================
function kopfOben(s: S, x: number, y: number, r = 13) {
  const pts: [number, number][] = [];
  for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i + Math.PI / 6; pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
  poly(s, pts, C.GESTELL, 1.6);
  kreis(s, x, y, r * 0.55, C.GESTELL, { 'stroke-width': 1 });
}

/** Deckel eines Druckbehälters oder Blindflansch: Druckfläche orange, n Schrauben auf dem Lochkreis. */
export function deckel(o: { n: number; D?: string; pe?: string; titel?: string; F?: string } = { n: 6 }): S {
  const s = blatt(330, o.titel ?? 'Deckel mit Schrauben');
  const cx = 230, cy = 165, R = 130, rl = 110, ri = 88;
  kreis(s, cx, cy, R, C.STAHL);
  kreis(s, cx, cy, ri, ORANGE_HELL, { 'stroke-dasharray': '8 5', 'stroke-width': 1.4 });
  s.append(el('circle', { cx, cy, r: rl, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * Math.PI * rl, { zu: true }), 'stroke-width': 1 }));
  for (let i = 0; i < o.n; i++) {
    const a = (2 * Math.PI * i) / o.n - Math.PI / 2;
    kopfOben(s, cx + rl * Math.cos(a), cy + rl * Math.sin(a));
  }
  if (o.D) massInnen(s, cx - ri, cx + ri, cy, o.D);
  if (o.pe) txt(s, cx, cy - 40, o.pe, { 'text-anchor': 'middle', fill: C.V, 'font-weight': 600, 'font-size': 22 });
  notiz(s, 400, 60, `${o.n} Schrauben`, { fill: C.INK });
  notiz(s, 400, 90, 'Druck innen', { fill: C.V });
  if (o.F) kText(s, 400, 130, o.F);
  return s;
}

/** Scheibenkupplung von vorne: n Schrauben auf dem Lochkreis d, Drehmoment M grün, Reibungskraft an einer Schraube. */
export function kupplung(o: { n: number; d?: string; M?: string; F?: string; titel?: string }): S {
  const s = blatt(o.d ? 352 : 330, o.titel ?? 'Scheibenkupplung');
  const cx = 230, cy = 170, R = 135, rl = 95;
  kreis(s, cx, cy, R, C.STAHL);
  kreis(s, cx, cy, 40, '#fff');
  // Passfedernut
  rect(s, cx - 7, cy - 48, 14, 12, '#fff', { 'stroke-width': 1.2 });
  s.append(el('circle', { cx, cy, r: rl, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': strichpunkt(2 * Math.PI * rl, { zu: true }), 'stroke-width': 1 }));
  for (let i = 0; i < o.n; i++) {
    const a = (2 * Math.PI * i) / o.n - Math.PI / 2;
    kopfOben(s, cx + rl * Math.cos(a), cy + rl * Math.sin(a));
  }
  if (o.d) mH(s, cx - rl, cx + rl, 338, o.d, cy + 18);
  if (o.F) kraft(s, cx + 16, cy - rl, cx + 86, cy - rl, o.F, cx + 24, cy - rl + 30);
  if (o.M) {
    s.append(el('path', { d: `M${cx + R + 18},${cy + 40} A${R + 22},${R + 22} 0 0 0 ${cx + 60},${cy - R - 12}`, fill: 'none', stroke: C.M, 'stroke-width': 2.8, 'marker-end': ref(s, 'M') }));
    mText(s, cx + R + 34, cy + 30, o.M);
  }
  notiz(s, 430, 290, `${o.n} Schrauben`, { fill: C.INK });
  return s;
}

// =====================================================================
// Querkraft durch Reibung: zwei Flachstäbe
// =====================================================================
export function flachstaebe(o: { FQ?: string; FN?: string; n?: number; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Verbindung mit Querkraft');
  const y1 = 130, y2 = 170, y3 = 210;
  const n = o.n ?? 2;
  schnitt(s, 120, y1, 300, y2 - y1);
  schnitt(s, 220, y2, 300, y3 - y2);
  const xs = n === 1 ? [320] : n === 2 ? [280, 360] : n === 3 ? [260, 320, 380] : [245, 295, 345, 395];
  const k = n > 3 ? 0.8 : 1;
  for (const x of xs) {
    rect(s, x - 12 * k, y1 - 2, 24 * k, y3 - y1 + 32, C.STAHL);
    sechskantSeite(s, x, y1 - 26, 50 * k, 26);
    sechskantSeite(s, x, y3, 48 * k, 24);
    mittellinie(s, x, y1 - 40, x, y3 + 46);
  }
  kraft(s, 120, y1 + 20, 50, y1 + 20, o.FQ ?? 'F_Q', 20, y1 - 14);
  kraft(s, 520, y2 + 20, 590, y2 + 20, o.FQ ?? 'F_Q', 440, y2 + 80);
  // Presskraft: Der Kopf drückt in der Schraubenachse auf die Stäbe
  if (o.FN) kraft(s, xs[0], y1 - 92, xs[0], y1 - 30, o.FN, xs[0] - 48, y1 - 62);
  notiz(s, 120, 285, 'Kraft nur über Reibung', { 'font-size': 22 });
  return s;
}

// =====================================================================
// Auflagefläche unter dem Kopf: Kreisring d_w, d_h
// =====================================================================
export function kopfauflage(o: { dw?: string; dh?: string; FV?: string; art?: 'sechskant' | 'zylinder'; titel?: string } = {}): S {
  const s = blatt(330, o.titel ?? 'Auflagefläche unter dem Kopf');
  // links: Seitenansicht
  const cx = 150, yA = 150;
  schnitt(s, 30, yA, cx - 22 - 30, 70);
  schnitt(s, cx + 22, yA, 270 - cx - 22, 70);
  rect(s, cx - 15, yA - 4, 30, 100, C.STAHL);
  if (o.art === 'zylinder') rect(s, cx - 34, yA - 40, 68, 40, C.GESTELL);
  else sechskantSeite(s, cx, yA - 32, 80, 32);
  mittellinie(s, cx, yA - 60, cx, yA + 102);
  for (const x of [cx - 32, cx - 24, cx + 24, cx + 32]) kraft(s, x, yA + 2, x, yA + 30);
  if (o.FV) kraft(s, cx, yA - 40, cx, yA - 90, o.FV, cx + 14, yA - 70);
  notiz(s, 30, 274, 'p unter dem Kopf', { fill: C.F });
  // rechts: Kreisring von unten
  const rx = 470, ry = 160, rw = 90, rh = 50;
  kreis(s, rx, ry, rw, '#f9d4e3');
  kreis(s, rx, ry, rh, '#fff');
  mH(s, rx - rw, rx + rw, 282, o.dw ?? 'd_w', ry + 6);
  massInnen(s, rx - rh, rx + rh, ry, o.dh ?? 'd_h');
  notiz(s, rx, 316, 'Kreisring A', { 'text-anchor': 'middle', fill: C.INK });
  return s;
}

// =====================================================================
// Spanneisen auf dem Maschinentisch
// =====================================================================
export function spanneisen(o: { a?: string; b?: string; Fc?: string; FN?: string; FV?: string; titel?: string } = {}): S {
  const s = blatt(330, o.titel ?? 'Werkstück mit Spanneisen');
  const yT = 250;
  schnitt(s, 20, yT, 600, 40);
  rect(s, 40, 170, 180, yT - 170, C.STAHL); // Werkstück
  // Treppenbock
  poly(s, [[450, yT], [450, 210], [480, 210], [480, 180], [510, 180], [510, 165], [540, 165], [540, yT]], C.GESTELL);
  // Spanneisen
  const xW = 200, xS = 290, xB = 525;
  rect(s, 180, 140, 350, 22, C.GESTELL);
  // Schraube
  rect(s, xS - 9, 100, 18, yT + 30 - 100, C.STAHL);
  sechskantSeite(s, xS, 112, 46, 26);
  mittellinie(s, xS, 85, xS, yT + 38);
  // Fräser
  kreis(s, 110, 135, 32, '#e5e7eb');
  kreis(s, 110, 135, 8, '#fff', { 'stroke-width': 1.2 });
  if (o.Fc) kraft(s, 40, 205, 4, 205);
  if (o.Fc) kText(s, 48, 240, o.Fc, { 'font-size': 22 });
  if (o.FN) kraft(s, xW, 120, xW, 168, o.FN, xW - 56, 112);
  if (o.FV) kraft(s, xS + 30, 196, xS + 30, 236, o.FV, xS + 40, 222);
  mittellinie(s, xW, 100, xW, 168);
  mittellinie(s, xB, 100, xB, 168);
  if (o.a) mH(s, xW, xS, 70, o.a, 100, 85);
  if (o.b) mH(s, xS, xB, 70, o.b, 85, 100);
  return s;
}

// =====================================================================
// Gestaltung: Fälle nach steigender Losdrehsicherheit (Normen-Auszug Fig. 248/1, eigene Zeichnung)
// =====================================================================
export const FALL_NAMEN = ['kurze Verschraubung', 'zurückversetztes Gewindeloch', 'mit Dehnschaft', 'mit Klemmhülse'] as const;

function fallBild(s: S, x0: number, fall: number, label: string) {
  const cx = x0 + 70, yG = 230;
  // Grundteil mit Gewindeloch
  schnitt(s, x0 + 10, yG, 120, 60);
  const tiefe = fall === 0 ? 0 : 26; // zurückversetztes Gewinde: Bohrung ohne Gewinde oben
  rect(s, cx - 11, yG, 22, 50, '#fff', { 'stroke-width': 1.1 });
  if (tiefe) rect(s, cx - 13, yG, 26, tiefe, '#fff', { 'stroke-width': 1.1 });
  // geklemmtes Teil
  const hT = fall === 0 ? 26 : fall === 3 ? 40 : 60;
  const yO = yG - hT;
  schnitt(s, x0 + 20, yO, 100, hT);
  rect(s, cx - 13, yO, 26, hT, '#fff', { 'stroke-width': 1.1 });
  // Klemmhülse
  let yK = yO;
  if (fall === 3) { yK = yO - 70; rect(s, cx - 20, yK, 40, 70, '#e5e7eb'); }
  // Schraube
  const yEnde = yG + 44;
  if (fall === 2 || fall === 3) {
    rect(s, cx - 9, yK - 2, 18, 12, C.STAHL);
    rect(s, cx - 6, yK + 10, 12, yG + tiefe - yK - 10, C.STAHL);
    rect(s, cx - 9, yG + tiefe, 18, yEnde - yG - tiefe, C.STAHL);
  } else rect(s, cx - 9, yK - 2, 18, yEnde - yK + 2, C.STAHL);
  sechskantSeite(s, cx, yK - 24, 46, 22);
  // Trennfuge im Spalt neben dem Schaft: Bohrungskante als breite Volllinie (TB S. 74)
  const ws = fall === 2 || fall === 3 ? 6 : 9;
  line(s, cx - 13, yG, cx - ws, yG, { stroke: C.INK, 'stroke-width': KANTE });
  line(s, cx + ws, yG, cx + 13, yG, { stroke: C.INK, 'stroke-width': KANTE });
  // Klemmlänge
  line(s, x0 + 130, yK, x0 + 140, yK);
  line(s, x0 + 130, yG + tiefe, x0 + 140, yG + tiefe);
  line(s, x0 + 136, yK, x0 + 136, yG + tiefe, { stroke: C.L, 'stroke-width': 1.6, 'marker-start': ref(s, 'L'), 'marker-end': ref(s, 'L') });
  if (label) fett(s, cx, 30, label);
}
/** Vier Fälle nebeneinander. reihe[i] = Fall (0 = I … 3 = IV) im Feld i. labels Standard A–D. */
export function gestaltung(reihe: number[], labels: string[] = ['A', 'B', 'C', 'D']): S {
  const s = blatt(900, 'Gestaltung der Schraubenstelle');
  reihe.forEach((f, i) => {
    const n0 = s.childNodes.length;
    fallBild(s, 0, f, '');
    gruppe(s, n0, `translate(${20 + (i % 2) * 310} ${Math.floor(i / 2) * 440 - 140}) scale(1.85)`);
    fett(s, 30 + (i % 2) * 310, 60 + Math.floor(i / 2) * 440, labels[i], { 'font-size': 32 });
  });
  lText(s, 330, 886, 'blau: Klemmlänge L_k', { 'font-size': 24 });
  return s;
}

// =====================================================================
// Sicherungselemente
// =====================================================================
export type Element = 'spannscheibe' | 'sperrzahn' | 'kronenmutter' | 'federring' | 'klebstoff' | 'draht' | 'klemmteil' | 'zahnscheibe';
export const ELEMENT_NAME: Record<Element, string> = {
  spannscheibe: 'Spannscheibe',
  sperrzahn: 'Sperrzahnschraube',
  kronenmutter: 'Kronenmutter mit Splint',
  federring: 'Federring',
  klebstoff: 'mikroverkapselter Klebstoff',
  draht: 'Drahtsicherung',
  klemmteil: 'Mutter mit Kunststoffring',
  zahnscheibe: 'Zahnscheibe',
};

/** Ein Sicherungselement gross. */
export function element(e: Element, o: { name?: boolean } = {}): S {
  const s = blatt(300, 'Sicherungselement');
  const cx = 320;
  // Teile darunter
  schnitt(s, 140, 200, 360, 50);
  if (e === 'draht') {
    for (const x of [230, 410]) {
      rect(s, x - 12, 150, 24, 60, C.STAHL);
      sechskantSeite(s, x, 120, 70, 30);
      kreis(s, x, 135, 4, '#fff', { 'stroke-width': 1 });
    }
    s.append(el('path', { d: 'M230,135 C280,80 360,80 410,135', fill: 'none', stroke: '#555', 'stroke-width': 3 }));
    s.append(el('path', { d: 'M410,135 C430,150 440,160 450,170', fill: 'none', stroke: '#555', 'stroke-width': 3 }));
  } else {
    rect(s, cx - 14, 60, 28, 190, C.STAHL);
    gewindeLinien(s, cx, 60, 190, 28);
    mittellinie(s, cx, 40, cx, 270);
    if (e === 'spannscheibe') {
      poly(s, [[cx - 80, 200], [cx - 18, 186], [cx + 18, 186], [cx + 80, 200], [cx + 80, 192], [cx + 18, 178], [cx - 18, 178], [cx - 80, 192]], C.GESTELL, 1.6);
      sechskantSeite(s, cx, 146, 90, 32);
    } else if (e === 'sperrzahn') {
      sechskantSeite(s, cx, 150, 90, 34);
      const pts: [number, number][] = [[cx - 60, 184]];
      for (let x = cx - 60; x < cx + 60; x += 12) pts.push([x + 6, 199], [x + 12, 184]);
      poly(s, [...pts, [cx + 60, 184]], C.GESTELL, 1.4);
    } else if (e === 'kronenmutter') {
      sechskantSeite(s, cx, 160, 90, 40);
      for (const x of [cx - 34, cx - 6, cx + 22]) rect(s, x, 130, 12, 30, C.GESTELL, { 'stroke-width': 1.4 });
      line(s, cx - 60, 145, cx + 60, 145, { stroke: '#555', 'stroke-width': 4 });
      s.append(el('path', { d: `M${cx + 60},145 q16,0 16,14`, fill: 'none', stroke: '#555', 'stroke-width': 4 }));
    } else if (e === 'federring') {
      sechskantSeite(s, cx, 150, 90, 34);
      poly(s, [[cx - 70, 196], [cx - 20, 184], [cx - 20, 194], [cx - 70, 200]], C.GESTELL, 1.4);
      poly(s, [[cx + 20, 188], [cx + 70, 184], [cx + 70, 194], [cx + 20, 198]], C.GESTELL, 1.4);
    } else if (e === 'zahnscheibe') {
      sechskantSeite(s, cx, 150, 90, 34);
      rect(s, cx - 70, 186, 140, 12, C.GESTELL, { 'stroke-width': 1.4 });
      for (let x = cx - 64; x < cx + 64; x += 16) line(s, x, 186, x + 8, 198, { 'stroke-width': 1.2 });
    } else if (e === 'klebstoff') {
      sechskantSeite(s, cx, 160, 90, 40);
      for (let y = 66; y < 150; y += 14) for (const x of [cx - 8, cx + 8]) s.append(el('circle', { cx: x, cy: y, r: 4, fill: '#2563eb' }));
    } else if (e === 'klemmteil') {
      sechskantSeite(s, cx, 150, 90, 50);
      rect(s, cx - 34, 136, 68, 14, '#e0b84d', { 'stroke-width': 1.4 });
    }
  }
  if (o.name !== false) notiz(s, cx, 290, ELEMENT_NAME[e], { 'text-anchor': 'middle', fill: C.INK });
  return s;
}

// =====================================================================
// Gewinde als schiefe Ebene (Selbsthemmung)
// =====================================================================
export function ebene(o: { alpha: string; FS?: string; zeigeTeile?: boolean; titel?: string }): S {
  const s = blatt(320, o.titel ?? 'Abgewickelte Schraubenlinie');
  const x0 = 60, y0 = 270, L = 480, H = 100;
  poly(s, [[x0, y0], [x0 + L, y0], [x0 + L, y0 - H]], '#eef2f7');
  // Block auf der Ebene
  const ang = Math.atan2(H, L);
  const bx = x0 + 280, by = y0 - 280 * Math.tan(ang);
  const c = Math.cos(ang), sn = Math.sin(ang), b = 60, h = 40;
  const P = (u: number, v: number): [number, number] => [bx + u * c - v * sn, by - u * sn - v * c];
  poly(s, [P(-b / 2, 0), P(b / 2, 0), P(b / 2, h), P(-b / 2, h)], C.GESTELL);
  const [mx, my] = P(0, h / 2);
  kraft(s, mx, my, mx, my + 90, o.FS ?? 'F_S', mx - 30, my + 112);
  if (o.zeigeTeile) {
    kraft(s, mx, my, mx + 80 * sn, my + 80 * c, 'F_N', mx + 80 * sn + 12, my + 80 * c - 22);
    kraft(s, mx, my, mx - 80 * c, my + 80 * sn, 'F_H', mx - 80 * c - 50, my + 80 * sn + 4);
    kraft(s, mx + 30 * c, my - 30 * sn - 34, mx + 100 * c, my - 100 * sn - 34, 'F_R', mx + 100 * c + 8, my - 100 * sn - 34);
  }
  s.append(el('path', { d: `M${x0 + 90},${y0} A90,90 0 0 0 ${(x0 + 90 * c).toFixed(1)},${(y0 - 90 * sn).toFixed(1)}`, fill: 'none', stroke: C.L, 'stroke-width': 1.6 }));
  lText(s, x0 + 160, y0 - 10, o.alpha);
  lText(s, x0, y0 + 34, 'Umfang π · d_2');
  lText(s, x0 + L + 8, y0 - H / 2 + 6, 'P');
  return s;
}

// =====================================================================
// Schraubenkopf mit Festigkeitsklasse
// =====================================================================
export function kopfKlasse(kl: string, o: { mutter?: string; fragen?: string[] } = {}): S {
  const s = blatt(300, 'Festigkeitsklasse auf dem Kopf');
  const cx = 160, cy = 150;
  const pts: [number, number][] = [];
  for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i + Math.PI / 6; pts.push([cx + 100 * Math.cos(a), cy + 100 * Math.sin(a)]); }
  poly(s, pts, C.GESTELL);
  kreis(s, cx, cy, 86, 'none', { 'stroke-width': 1.2 });
  fett(s, cx, cy + 14, kl, { 'font-size': 44 });
  txt(s, cx, cy - 42, 'XYZ', { 'text-anchor': 'middle', 'font-size': 20, fill: C.GRAU });
  if (o.mutter) {
    const mx = 470, my = 110, r = 60;
    const q: [number, number][] = [];
    for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i; q.push([mx + r * Math.cos(a), my + r * Math.sin(a)]); }
    poly(s, q, C.GESTELL);
    kreis(s, mx, my, 26, '#fff');
    fett(s, mx + 0, my + r + 40, o.mutter, { 'font-size': 30 });
    notiz(s, mx, my + r + 70, 'Mutter', { 'text-anchor': 'middle' });
  }
  (o.fragen ?? []).forEach((t, i) => lText(s, 330, 200 + i * 34, t, { fill: C.INK }));
  return s;
}

// =====================================================================
// Muttern in der Ansicht
// =====================================================================
export type MutterArt = 'sechskant' | 'kronen' | 'hut' | 'fluegel' | 'raendel' | 'nut' | 'ueberwurf' | 'ring' | 'klemmteil';
export const MUTTER_NAME: Record<MutterArt, string> = {
  sechskant: 'Sechskantmutter', kronen: 'Kronenmutter', hut: 'Hutmutter', fluegel: 'Flügelmutter',
  raendel: 'Rändelmutter', nut: 'Nutmutter', ueberwurf: 'Überwurfmutter', ring: 'Ringmutter', klemmteil: 'selbstsichernde Mutter',
};

function mutterBild(s: S, cx: number, cy: number, a: MutterArt) {
  const y = cy - 20;
  switch (a) {
    case 'sechskant': sechskantSeite(s, cx, y, 80, 40); break;
    case 'kronen':
      sechskantSeite(s, cx, y + 10, 80, 30);
      for (const x of [cx - 30, cx - 6, cx + 18]) rect(s, x, y - 14, 12, 24, C.GESTELL, { 'stroke-width': 1.4 });
      break;
    case 'hut':
      sechskantSeite(s, cx, y + 10, 80, 30);
      s.append(el('path', { d: `M${cx - 30},${y + 10} A30,30 0 0 1 ${cx + 30},${y + 10}`, fill: C.GESTELL, stroke: C.INK, 'stroke-width': KANTE }));
      break;
    case 'fluegel':
      rect(s, cx - 22, y + 10, 44, 30, C.GESTELL);
      poly(s, [[cx - 22, y + 30], [cx - 60, y - 20], [cx - 44, y - 26], [cx - 22, y + 10]], C.GESTELL);
      poly(s, [[cx + 22, y + 30], [cx + 60, y - 20], [cx + 44, y - 26], [cx + 22, y + 10]], C.GESTELL);
      break;
    case 'raendel':
      rect(s, cx - 40, y + 4, 80, 30, C.GESTELL);
      for (let x = cx - 34; x < cx + 36; x += 8) line(s, x, y + 4, x + 6, y + 34, { 'stroke-width': 1 });
      rect(s, cx - 22, y + 34, 44, 10, C.GESTELL);
      break;
    case 'nut': {
      kreis(s, cx, cy, 42, C.GESTELL);
      kreis(s, cx, cy, 22, '#fff');
      for (let i = 0; i < 4; i++) {
        const an = (Math.PI / 2) * i;
        const px = cx + 42 * Math.cos(an), py = cy + 42 * Math.sin(an);
        s.append(el('circle', { cx: px, cy: py, r: 8, fill: '#fff', stroke: C.INK, 'stroke-width': 1.4 }));
      }
      break;
    }
    case 'ueberwurf':
      sechskantSeite(s, cx, y, 80, 40);
      rect(s, cx - 26, y + 40, 52, 16, C.STAHL);
      rect(s, cx - 18, y - 14, 36, 14, C.STAHL);
      break;
    case 'klemmteil': // Sechskantmutter mit Bund und Kunststoffring oben
      sechskantSeite(s, cx, y + 8, 80, 32);
      rect(s, cx - 31, y - 8, 62, 16, C.GESTELL);
      rect(s, cx - 20, y - 14, 40, 7, '#4f9bd9');
      break;
    case 'ring':
      rect(s, cx - 26, y + 20, 52, 24, C.GESTELL);
      s.append(el('ellipse', { cx, cy: y - 6, rx: 34, ry: 28, fill: 'none', stroke: C.INK, 'stroke-width': 9 }));
      s.append(el('ellipse', { cx, cy: y - 6, rx: 34, ry: 28, fill: 'none', stroke: C.GESTELL, 'stroke-width': 5 }));
      break;
  }
}
/** Vier Muttern mit Buchstaben A–D. */
export function muttern(reihe: MutterArt[]): S {
  const s = blatt(520, 'Muttern');
  reihe.forEach((a, i) => {
    const n0 = s.childNodes.length;
    mutterBild(s, 0, 0, a);
    gruppe(s, n0, `translate(${170 + (i % 2) * 300} ${130 + Math.floor(i / 2) * 250}) scale(1.8)`);
    fett(s, 40 + (i % 2) * 300, 140 + Math.floor(i / 2) * 250, ['A', 'B', 'C', 'D'][i], { 'font-size': 30 });
  });
  return s;
}

/** Hilfe für das Verspannungsbild: Schraube wie Zugfeder, Teile wie Druckfeder. */
export function federbild(o: { FB?: boolean } = {}): S {
  const s = blatt(300, 'Schraube und Teile als Federn');
  const feder = (x: number, y1: number, y2: number, farbe: string) => {
    const n = 8, d = (y2 - y1) / n;
    let p = `M${x},${y1}`;
    for (let i = 0; i < n; i++) p += ` L${x + (i % 2 ? -18 : 18)},${y1 + d * (i + 0.5)}`;
    p += ` L${x},${y2}`;
    s.append(el('path', { d: p, fill: 'none', stroke: farbe, 'stroke-width': 3 }));
  };
  rect(s, 120, 60, 260, 16, C.GESTELL);
  rect(s, 120, 230, 260, 16, C.GESTELL);
  feder(250, 76, 230, C.STAHLRAND);
  feder(150, 76, 230, C.GRAU);
  feder(350, 76, 230, C.GRAU);
  notiz(s, 400, 140, 'Mitte: Schraube', { fill: C.STAHLRAND });
  notiz(s, 400, 170, '(Zugfeder)', { fill: C.STAHLRAND });
  notiz(s, 400, 210, 'aussen: Teile', { fill: C.INK });
  notiz(s, 400, 240, '(Druckfeder)', { fill: C.INK });
  kraft(s, 250, 56, 250, 16, 'F_V', 262, 34);
  if (o.FB) kraft(s, 140, 56, 140, 16, 'F_B', 76, 34);
  return s;
}
