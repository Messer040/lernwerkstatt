// Bilder für das Kapitel «Grundgrössen» (Stromstärke, Stromdichte, Widerstand, Leitwert, Farbcode).
// Farben: Strom grün (C.M), Längen und Masse blau (C.L), Ergebnis violett (C.R), Hervorhebung orange (C.V).
// Jedes Bild kann sich in Stufen aufbauen (für die Bild-Erklärung).
import { C, blatt, el, line, massH, ref, txt } from '../../../core/draw/svg';
import { RHO_TB } from './stoffwerte';

export const FARBEN: Record<string, string> = {
  Schwarz: '#151515', Braun: '#7b4a1e', Rot: '#d32f2f', Orange: '#f57c00', Gelb: '#fbc02d',
  Grün: '#2e8b3e', Blau: '#1976d2', Violett: '#7b1fa2', Grau: '#9e9e9e', Weiss: '#ffffff',
  Gold: '#c9a227', Silber: '#bfc5cc', '?': '#e3e6ea',
};

const dr = { 'stroke-width': 1.8 };
const fett = { 'font-weight': 600 };
const mitte = { 'text-anchor': 'middle' };

/** Strompfeil (grün) mit Beschriftung. */
function strom(s: SVGSVGElement, x1: number, y1: number, x2: number, y2: number, t?: string, tx = 0, ty = 0) {
  line(s, x1, y1, x2, y2, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
  if (t) txt(s, tx, ty, t, { fill: C.M, ...fett, 'font-size': 18 });
}

/** Kasten mit Ergebnis (violett) unten im Bild. */
function ergebnis(s: SVGSVGElement, y: number, t: string) {
  const w = Math.min(620, 28 + t.length * 10.6);
  s.append(el('rect', { x: 320 - w / 2, y: y - 24, width: w, height: 36, rx: 6, fill: '#f1ecfa', stroke: C.R, 'stroke-width': 1.4 }));
  txt(s, 320, y + 1, t, { ...mitte, fill: C.R, ...fett, 'font-size': 19 });
}

// ------------------------------------------------------------------
// Farbcode
// ------------------------------------------------------------------

/**
 * Widerstand mit 4 Farbringen. stufe = wie viele Ringe schon gedeutet sind (0–4).
 * deute: Bedeutung pro Ring, z. B. ['1', '5', '× 100', '± 5 %'].
 */
export function ringe(farben: string[], o: { stufe?: number; deute?: string[]; ergebnis?: string; titel?: string; hervor?: number } = {}) {
  const h = o.ergebnis ? 290 : 250;
  const s = blatt(h, o.titel ?? 'Widerstand mit Farbringen');
  const Y = 95;
  line(s, 70, Y, 190, Y, { 'stroke-width': 3, stroke: '#8a8f96' });
  line(s, 450, Y, 570, Y, { 'stroke-width': 3, stroke: '#8a8f96' });
  s.append(el('rect', { x: 180, y: Y - 34, width: 280, height: 68, rx: 30, fill: '#e9d6ac', stroke: '#8b7340', 'stroke-width': 1.6 }));
  const xs = [228, 278, 328, 412];
  const stufe = o.stufe ?? 0;
  farben.forEach((fa, i) => {
    const x = xs[i];
    const hell = fa === 'Weiss' || fa === '?' || fa === 'Gelb' || fa === 'Silber';
    s.append(el('rect', { x: x - 10, y: Y - 33, width: 20, height: 66, fill: FARBEN[fa] ?? '#ccc', stroke: hell ? '#777' : 'none', 'stroke-width': 0.8 }));
    if (fa === '?') txt(s, x, Y + 6, '?', { ...mitte, ...fett, 'font-size': 21, fill: C.GRAU });
    if (o.hervor === i) s.append(el('rect', { x: x - 15, y: Y - 39, width: 30, height: 78, rx: 4, fill: 'none', stroke: C.V, 'stroke-width': 3 }));
    // Name des Rings, abwechselnd auf zwei Zeilen, damit nichts überlappt
    const ny = i % 2 === 0 ? Y + 62 : Y + 82;
    line(s, x, Y + 36, x, ny - 14, { stroke: '#9aa3ad', 'stroke-width': 1 });
    if (fa !== '?') txt(s, x, ny, fa, { ...mitte, 'font-size': 16 });
    txt(s, x, Y - 46, `${i + 1}.`, { ...mitte, 'font-size': 15, fill: C.GRAU });
    if (o.deute && i < stufe) txt(s, x, Y + 118, o.deute[i], { ...mitte, fill: C.L, ...fett, 'font-size': 19 });
  });
  if (o.deute && stufe > 0) {
    txt(s, 70, Y + 118, 'heisst:', { 'font-size': 16, fill: C.GRAU });
  }
  // Leserichtung
  line(s, 205, Y - 68, 345, Y - 68, { stroke: C.GRAU, 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
  txt(s, 196, Y - 63, 'lesen', { 'text-anchor': 'end', 'font-size': 15, fill: C.GRAU });
  if (o.ergebnis) ergebnis(s, h - 22, o.ergebnis);
  return s;
}

// ------------------------------------------------------------------
// Draht, Leitung, Querschnitt
// ------------------------------------------------------------------

export const MAT: Record<string, { name: string; rho: number; farbe: string; rand: string }> = {
  Cu: { name: 'Kupfer', rho: RHO_TB.Cu, farbe: '#e0915a', rand: '#9a5426' },
  Al: { name: 'Aluminium', rho: RHO_TB.Al, farbe: '#d3d7dc', rand: '#7d858e' },
  Ko: { name: 'Konstantan', rho: 0.49, farbe: '#c9b48a', rand: '#7a6740' },
};

/**
 * Gerader Draht mit Länge und Querschnitt.
 * zeigeA: Fläche im Querschnitt einblenden. zeigeI: Strompfeil. ergebnis: violetter Kasten.
 */
export function draht(o: {
  mat: string; l: string; d: string; I?: string; zeigeA?: string; ergebnis?: string; quelle?: string;
  hervor?: 'l' | 'd' | 'A'; titel?: string;
}) {
  const m = MAT[o.mat];
  const h = o.ergebnis ? 300 : 260;
  const s = blatt(h, o.titel ?? `Draht aus ${m.name}`);
  const Y = 140, X1 = 100, X2 = 402; // schmal halten: sonst ist die Masszahl am Handy zu klein
  txt(s, X1, 48, `${m.name}: ρ = ${String(m.rho).replace('.', ',')} Ω · mm²/m`, { 'font-size': 18 });
  if (o.quelle) txt(s, X1, 70, o.quelle, { 'font-size': 18, fill: C.L, ...fett });
  // Draht als Zylinder
  s.append(el('rect', { x: X1, y: Y - 10, width: X2 - X1, height: 20, fill: m.farbe, stroke: m.rand, 'stroke-width': 1.4 }));
  s.append(el('ellipse', { cx: X2, cy: Y, rx: 5, ry: 10, fill: m.farbe, stroke: m.rand, 'stroke-width': 1.4 }));
  line(s, X1 + 6, Y - 4, X2 - 6, Y - 4, { stroke: '#fff', 'stroke-width': 2, opacity: 0.5 });
  if (o.hervor === 'l') s.append(el('rect', { x: X1 - 6, y: Y - 16, width: X2 - X1 + 12, height: 32, rx: 6, fill: 'none', stroke: C.V, 'stroke-width': 3 }));
  // Länge
  massH(s, X1, X2, Y + 52, o.l, Y + 14, Y + 14);
  // Strom
  if (o.I) strom(s, X1 + 20, Y - 28, X1 + 150, Y - 28, o.I, X1 + 160, Y - 23);
  // Querschnitt rechts, vergrössert
  const QX = 520, R = 56;
  line(s, X2 + 10, Y, QX - R - 8, Y, { stroke: C.GRAU, 'stroke-dasharray': '4 4' });
  s.append(el('circle', { cx: QX, cy: Y, r: R, fill: m.farbe, stroke: m.rand, 'stroke-width': 1.6 }));
  if (o.hervor === 'A' || o.zeigeA) s.append(el('circle', { cx: QX, cy: Y, r: R + 5, fill: 'none', stroke: C.V, 'stroke-width': 3 }));
  // Angabe der Fläche (A = …) statt des Durchmessers: ohne Masslinie
  const flaeche = o.d.startsWith('A');
  if (!flaeche) line(s, QX - R, Y, QX + R, Y, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D'), stroke: o.hervor === 'd' ? C.V : C.INK, 'stroke-width': o.hervor === 'd' ? 2.4 : 1 });
  const dStil = { ...mitte, fill: C.L, ...fett, 'font-size': 17 };
  // «A = 4,475 mm²» ist breiter als der Kreis: auf zwei Zeilen
  if (flaeche && o.d.length > 11) {
    txt(s, QX, Y - 6, o.d.slice(0, o.d.indexOf('=') + 1), dStil);
    txt(s, QX, Y + 16, o.d.slice(o.d.indexOf('=') + 1).trim(), dStil);
  } else txt(s, QX, flaeche ? Y + 6 : Y - 12, o.d, dStil);
  txt(s, QX, Y + R + 22, 'Querschnitt', { ...mitte, 'font-size': 15, fill: C.GRAU });
  if (o.zeigeA) txt(s, QX, Y + R + 42, o.zeigeA, { ...mitte, fill: C.V, ...fett, 'font-size': 18 });
  if (o.ergebnis) ergebnis(s, h - 22, o.ergebnis);
  return s;
}

/** Verlängerungskabel: Hin- und Rückleiter, Last rechts. stufe 1: beide Leiter orange (2 · l). */
export function leitung(o: { l: string; A: string; I?: string; stufe?: number; ergebnis?: string; last?: string; quelle?: string }) {
  const h = o.ergebnis ? 300 : 260;
  const s = blatt(h, 'Verlängerungskabel');
  const YT = 80, YB = 170, XL = 145, XR = 468, BL = 106; // Last breit genug für «Kompressor», Bild schmal für grosse Masszahl
  const hin = (o.stufe ?? 0) >= 1;
  const st: Record<string, string | number> = hin ? { stroke: C.V, 'stroke-width': 4 } : { stroke: C.INK, 'stroke-width': 3 };
  // Steckdose
  s.append(el('rect', { x: XL - 70, y: YT - 10, width: 60, height: YB - YT + 20, rx: 8, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.5 }));
  txt(s, XL - 40, (YT + YB) / 2 + 5, o.quelle ?? '230 V', { ...mitte, 'font-size': 16, ...fett });
  line(s, XL - 10, YT, XR, YT, st);
  line(s, XL - 10, YB, XR, YB, st);
  if (hin) {
    txt(s, (XL + XR) / 2, YT - 12, 'Hinleiter: l', { ...mitte, fill: C.V, ...fett, 'font-size': 16 });
    txt(s, (XL + XR) / 2, YB + 22, 'Rückleiter: l', { ...mitte, fill: C.V, ...fett, 'font-size': 16 });
  }
  // Last
  s.append(el('rect', { x: XR, y: YT - 10, width: BL, height: YB - YT + 20, rx: 8, fill: '#fff6c8', stroke: C.INK, 'stroke-width': 1.5 }));
  txt(s, XR + BL / 2, (YT + YB) / 2 + 5, o.last ?? 'Gerät', { ...mitte, 'font-size': 16, ...fett });
  if (o.I) {
    strom(s, XL + 20, YT + 18, XL + 130, YT + 18, o.I, XL + 140, YT + 23);
    line(s, XL + 130, YB - 18, XL + 20, YB - 18, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
  }
  massH(s, XL, XR, YB + 52, `l = ${o.l} (einfach), A = ${o.A}`, YB + 6, YB + 6);
  if (o.ergebnis) ergebnis(s, h - 22, o.ergebnis);
  return s;
}

/**
 * Zwei Querschnitte nebeneinander. punkte: gleich viele Punkte in beiden = gleicher Strom,
 * dichter = grössere Stromdichte.
 */
export function zweiQuerschnitte(
  a: { r: number; name: string; unter?: string; mat?: string },
  b: { r: number; name: string; unter?: string; mat?: string },
  o: { punkte?: number; ergebnis?: string; titel?: string } = {},
) {
  const h = o.ergebnis ? 300 : 260;
  const s = blatt(h, o.titel ?? 'Zwei Querschnitte');
  const Y = 120;
  [[a, 200], [b, 440]].forEach(([q0, cx]) => {
    const q = q0 as typeof a, x = cx as number;
    const m = MAT[q.mat ?? 'Cu'];
    s.append(el('circle', { cx: x, cy: Y, r: q.r, fill: m.farbe, stroke: m.rand, 'stroke-width': 1.6 }));
    txt(s, x, Y - 78, q.name, { ...mitte, ...fett, 'font-size': 19 });
    if (q.unter) txt(s, x, Y + 92, q.unter, { ...mitte, fill: C.L, ...fett, 'font-size': 18 });
    if (o.punkte) {
      // gleich viele Punkte im Kreis verteilen (Sonnenblumen-Muster)
      for (let i = 0; i < o.punkte; i++) {
        const rr = (q.r - 5) * Math.sqrt((i + 0.5) / o.punkte), w = i * 2.39996;
        s.append(el('circle', { cx: x + rr * Math.cos(w), cy: Y + rr * Math.sin(w), r: 2.6, fill: C.M }));
      }
    }
  });
  if (o.punkte) txt(s, 320, Y + 4, 'gleicher Strom', { ...mitte, 'font-size': 15, fill: C.M });
  if (o.ergebnis) ergebnis(s, h - 22, o.ergebnis);
  return s;
}

/** Zwei Drähte übereinander: Länge und Dicke im Verhältnis. */
export function zweiDraehte(kl: number, kd: number, o: { stufe?: number; ergebnis?: string; r1?: string } = {}) {
  const h = o.ergebnis ? 330 : 290;
  const s = blatt(h, 'Alter und neuer Draht');
  const L = 130, D = 8, X = 120;
  const m = MAT.Cu;
  const zeile = (y: number, l: number, d: number, name: string) => {
    s.append(el('rect', { x: X, y: y - d / 2, width: l, height: d, fill: m.farbe, stroke: m.rand, 'stroke-width': 1.2 }));
    txt(s, X - 12, y + 5, name, { 'text-anchor': 'end', ...fett, 'font-size': 18 });
  };
  zeile(80, L, D, 'alt');
  zeile(170, L * kl, D * kd, 'neu');
  if (o.r1) txt(s, X + L + 14, 85, o.r1, { fill: C.R, ...fett, 'font-size': 18 });
  const st = o.stufe ?? 0;
  if (st >= 1) txt(s, X, 170 + (D * kd) / 2 + 30, `${kl} × so lang → R × ${kl}`, { fill: C.V, ...fett, 'font-size': 18 });
  if (st >= 2) txt(s, X, 170 + (D * kd) / 2 + 56, `${kd} × so dick → A × ${kd * kd} → R : ${kd * kd}`, { fill: C.V, ...fett, 'font-size': 18 });
  if (o.ergebnis) ergebnis(s, h - 22, o.ergebnis);
  return s;
}

// ------------------------------------------------------------------
// Stromkreis, Ladung, Einheiten, Netzteil, Leitwert
// ------------------------------------------------------------------

/**
 * Einfacher Stromkreis: Quelle links mit + oben und − unten, Verbraucher rechts.
 * zeige: 'tech' = technische Stromrichtung (grün), 'elek' = Elektronen (orange), 'beide'.
 */
export function kreis(o: { last?: string; zeige?: 'tech' | 'elek' | 'beide'; wirkung?: string; titel?: string } = {}) {
  const h = o.wirkung ? 300 : 250;
  const s = blatt(h, o.titel ?? 'Einfacher Stromkreis');
  const XL = 150, XR = 470, YT = 60, YB = 200;
  line(s, XL, YT, XR, YT, dr);
  line(s, XL, YB, XR, YB, dr);
  line(s, XL, YT, XL, 100, dr);
  line(s, XL, 160, XL, YB, dr);
  line(s, XR, YT, XR, 100, dr);
  line(s, XR, 160, XR, YB, dr);
  // Quelle (Batterie: langer Strich +, kurzer −)
  line(s, XL - 26, 115, XL + 26, 115, { 'stroke-width': 3 });
  line(s, XL - 14, 145, XL + 14, 145, { 'stroke-width': 6 });
  line(s, XL, 100, XL, 115, dr);
  line(s, XL, 145, XL, 160, dr);
  txt(s, XL - 40, 112, '+', { ...fett, 'font-size': 24, fill: '#c62828', ...mitte });
  txt(s, XL - 40, 155, '−', { ...fett, 'font-size': 26, fill: '#1565c0', ...mitte });
  // Verbraucher
  const name = o.last ?? 'Lampe';
  const bw = Math.max(90, name.length * 10 + 24);
  s.append(el('rect', { x: XR - bw / 2, y: 100, width: bw, height: 60, rx: 6, fill: '#fff6c8', stroke: C.INK, 'stroke-width': 1.5 }));
  txt(s, XR, 137, name, { ...mitte, 'font-size': 17, ...fett });
  const z = o.zeige;
  if (z === 'tech' || z === 'beide') {
    strom(s, XL + 40, YT - 14, XR - 60, YT - 14);
    txt(s, (XL + XR) / 2, YT - 24, 'technisch: + → Verbraucher → −', { ...mitte, fill: C.M, ...fett, 'font-size': 16 });
  }
  if (z === 'elek' || z === 'beide') {
    line(s, XR - 60, YB + 16, XL + 40, YB + 16, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    for (let x = XL + 70; x < XR - 70; x += 40) s.append(el('circle', { cx: x, cy: YB, r: 4, fill: C.V }));
    txt(s, (XL + XR) / 2, YB + 38, 'Elektronen: − → Verbraucher → +', { ...mitte, fill: C.V, ...fett, 'font-size': 16 });
  }
  if (o.wirkung) ergebnis(s, h - 22, o.wirkung);
  return s;
}

/** Akku mit Gerät: Ladung Q, Strom I, Zeit t. */
export function akku(o: { Q: string; I: string; t: string; ergebnis?: string }) {
  const h = o.ergebnis ? 280 : 240;
  const s = blatt(h, 'Akku und Gerät');
  s.append(el('rect', { x: 90, y: 70, width: 150, height: 90, rx: 10, fill: '#cfe3d4', stroke: '#2e6b40', 'stroke-width': 1.6 }));
  s.append(el('rect', { x: 240, y: 100, width: 12, height: 30, rx: 2, fill: '#2e6b40' }));
  txt(s, 165, 110, 'Akku', { ...mitte, ...fett, 'font-size': 19 });
  txt(s, 165, 135, o.Q, { ...mitte, fill: C.V, ...fett, 'font-size': 19 });
  s.append(el('rect', { x: 420, y: 70, width: 130, height: 90, rx: 10, fill: '#fff6c8', stroke: C.INK, 'stroke-width': 1.5 }));
  txt(s, 485, 120, 'Gerät', { ...mitte, ...fett, 'font-size': 19 });
  line(s, 252, 115, 420, 115, dr);
  strom(s, 275, 98, 395, 98, o.I, 290, 88);
  // Uhr
  s.append(el('circle', { cx: 335, cy: 180, r: 20, fill: '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
  line(s, 335, 180, 335, 166, { 'stroke-width': 2 });
  line(s, 335, 180, 346, 186, { 'stroke-width': 2 });
  txt(s, 365, 186, o.t, { fill: C.L, ...fett, 'font-size': 19 });
  if (o.ergebnis) ergebnis(s, h - 22, o.ergebnis);
  return s;
}

/** Einheitentreppe kA – A – mA – µA. hervor = Index der Stufen, die gerade gebraucht werden. */
export function einheiten(o: { hervor?: [number, number]; ergebnis?: string } = {}) {
  const h = o.ergebnis ? 260 : 220;
  const s = blatt(h, 'Einheiten der Stromstärke');
  const E = ['kA', 'A', 'mA', 'µA'];
  const xs = [110, 250, 390, 530];
  E.forEach((e, i) => {
    const an = o.hervor && i >= Math.min(...o.hervor) && i <= Math.max(...o.hervor);
    s.append(el('rect', { x: xs[i] - 45, y: 40 + i * 30, width: 90, height: 44, rx: 8, fill: an ? '#fdeadf' : '#f2f4f7', stroke: an ? C.V : '#9aa3ad', 'stroke-width': an ? 2.4 : 1.2 }));
    txt(s, xs[i], 68 + i * 30, e, { ...mitte, ...fett, 'font-size': 21 });
    if (i < 3) {
      line(s, xs[i] + 46, 62 + i * 30, xs[i + 1] - 48, 80 + i * 30, { stroke: C.L, 'stroke-width': 2, 'marker-end': ref(s, 'L') });
      txt(s, (xs[i] + xs[i + 1]) / 2 + 12, 59 + i * 30, '· 1000', { ...mitte, fill: C.L, 'font-size': 16, ...fett });
    }
  });
  txt(s, 110, 190, 'nach unten: mal 1000 · nach oben: durch 1000', { 'font-size': 16, fill: C.GRAU });
  if (o.ergebnis) ergebnis(s, h - 22, o.ergebnis);
  return s;
}

/** Netzteil: links Wechselspannung (Sinus), rechts Gleichspannung (gerade Linie). */
export function netzteil(o: { stufe?: number; ergebnis?: string } = {}) {
  const h = o.ergebnis ? 280 : 240;
  const s = blatt(h, 'Netzteil');
  const st = o.stufe ?? 0;
  s.append(el('rect', { x: 225, y: 60, width: 190, height: 100, rx: 10, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
  txt(s, 320, 105, 'Netzteil', { ...mitte, ...fett, 'font-size': 19 });
  txt(s, 320, 128, '230 V AC → 12 V DC', { ...mitte, 'font-size': 17 });
  line(s, 200, 110, 225, 110, dr);
  line(s, 415, 110, 440, 110, dr);
  txt(s, 140, 62, 'Input: 230 V AC', { ...mitte, ...fett, 'font-size': 17 });
  txt(s, 500, 62, 'Output: 12 V DC', { ...mitte, ...fett, 'font-size': 17 });
  // Achsen
  [[80, 'AC'], [440, 'DC']].forEach(([x0]) => {
    const x = x0 as number;
    line(s, x, 110, x + 120, 110, { stroke: '#9aa3ad' });
  });
  if (st >= 1) {
    let d = 'M80,110';
    for (let i = 1; i <= 120; i++) d += ` L${80 + i},${110 - 28 * Math.sin((i / 120) * 4 * Math.PI)}`;
    s.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 2.4 }));
    txt(s, 140, 184, 'wechselt die Richtung', { ...mitte, fill: C.V, 'font-size': 17, ...fett });
  }
  if (st >= 2) {
    line(s, 440, 84, 560, 84, { stroke: C.M, 'stroke-width': 2.4 });
    txt(s, 500, 184, 'immer gleiche Richtung', { ...mitte, fill: C.M, 'font-size': 17, ...fett });
  }
  if (o.ergebnis) ergebnis(s, h - 22, o.ergebnis);
  return s;
}

/** Widerstand R und Leitwert G als Kehrwert. */
export function kehrwert(o: { R: string; G: string; stufe?: number; ergebnis?: string }) {
  const h = o.ergebnis ? 260 : 220;
  const s = blatt(h, 'Widerstand und Leitwert');
  s.append(el('rect', { x: 110, y: 70, width: 120, height: 50, rx: 4, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, 170, 101, o.R, { ...mitte, ...fett, 'font-size': 19 });
  txt(s, 170, 58, 'Widerstand R in Ω', { ...mitte, 'font-size': 15, fill: C.GRAU });
  s.append(el('rect', { x: 410, y: 70, width: 120, height: 50, rx: 25, fill: '#e3f1e7', stroke: C.M, 'stroke-width': 1.6 }));
  txt(s, 470, 101, o.G, { ...mitte, ...fett, 'font-size': 19, fill: C.M });
  txt(s, 470, 58, 'Leitwert G in S', { ...mitte, 'font-size': 15, fill: C.GRAU });
  if ((o.stufe ?? 0) >= 1) {
    line(s, 236, 88, 404, 88, { stroke: C.V, 'stroke-width': 2.4, 'marker-end': ref(s, 'V') });
    line(s, 404, 104, 236, 104, { stroke: C.V, 'stroke-width': 2.4, 'marker-end': ref(s, 'V') });
    txt(s, 320, 80, 'G = 1 : R', { ...mitte, fill: C.V, ...fett, 'font-size': 16 });
    txt(s, 320, 124, 'R = 1 : G', { ...mitte, fill: C.V, ...fett, 'font-size': 16 });
  }
  txt(s, 320, 170, 'grosser Widerstand = kleiner Leitwert', { ...mitte, 'font-size': 16, fill: C.GRAU });
  if (o.ergebnis) ergebnis(s, h - 22, o.ergebnis);
  return s;
}

// ------------------------------------------------------------------
// Abgleich Tabellenbuch S. 53–55 und Rechenbuch S. 136–138 (10.12.): Schaubild, Stromarten, Temperatur, Tabelle
// ------------------------------------------------------------------

const t21 = (s: SVGSVGElement, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 21, ...o });

/** Spannungs-Strom-Schaubild mit zwei Widerstandsgeraden. */
export function uiSchaubild(R1: number, R2: number) {
  const s = blatt(350, 'Spannungs-Strom-Schaubild mit zwei Geraden');
  const X0 = 70, Y0 = 290, W = 430, H = 230;
  const X = (u: number) => X0 + (u / 100) * W, Y = (i: number) => Y0 - (i / 4) * H;
  for (let k = 1; k <= 10; k++) line(s, X(k * 10), Y0, X(k * 10), Y(4), { stroke: k % 2 ? '#e6e9ed' : '#c8ced6' });
  for (let k = 1; k <= 8; k++) line(s, X0, Y(k / 2), X(100), Y(k / 2), { stroke: k % 2 ? '#e6e9ed' : '#c8ced6' });
  for (let k = 1; k <= 5; k++) t21(s, X(k * 20), Y0 + 26, String(k * 20), mitte);
  for (let k = 1; k <= 4; k++) t21(s, X0 - 10, Y(k) + 7, String(k), { 'text-anchor': 'end' });
  ([[R1, 'R_1'], [R2, 'R_2']] as [number, string][]).forEach(([R, n]) => {
    const u = Math.min(100, 4 * R);
    line(s, X0, Y0, X(u), Y(u / R), { stroke: C.R, 'stroke-width': 3.2 });
    if (u < 100) t21(s, X(u), Y(4) - 10, n, { ...mitte, ...fett, fill: C.R });
    else t21(s, X(100) + 10, Y(u / R) + 7, n, { ...fett, fill: C.R });
  });
  line(s, X0, Y0, X(100) + 32, Y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, X0, Y0, X0, 26, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  t21(s, X(100) + 38, Y0 + 7, 'U in V', { fill: C.L, ...fett });
  t21(s, X0 + 12, 34, 'I in A', { fill: C.M, ...fett });
  return s;
}

/** Zwei Strom-Zeit-Diagramme 1 und 2. ersteAC: links die Sinuskurve. */
export function stromarten(ersteAC: boolean) {
  const s = blatt(290, 'Zwei Strom-Zeit-Diagramme');
  [0, 1].forEach((k) => {
    const X0 = 50 + k * 310, Y0 = 140, W = 200, ac = (k === 0) === ersteAC;
    if (ac) {
      let d = `M${X0},${Y0}`;
      for (let i = 1; i <= 100; i++) d += `L${X0 + (i / 100) * W},${(Y0 - 70 * Math.sin((i / 100) * 2 * Math.PI)).toFixed(1)}`;
      s.append(el('path', { d, fill: 'none', stroke: C.M, 'stroke-width': 3.2 }));
    } else line(s, X0, Y0 - 50, X0 + W, Y0 - 50, { stroke: C.M, 'stroke-width': 3.2 });
    line(s, X0, Y0, X0 + W + 22, Y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
    line(s, X0, Y0 + 82, X0, 42, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
    t21(s, X0 - 12, 56, 'I', { 'text-anchor': 'end', fill: C.M, ...fett });
    t21(s, X0 + W + 28, Y0 + 7, 't');
    t21(s, X0 + W / 2, 264, `Bild ${k + 1}`, { ...mitte, ...fett });
  });
  return s;
}

/** Spule (Kupferwicklung auf Spulenkörper) kalt und warm, mit Thermometer. */
export function spuleWarm(o: { R20: string; t: string; Rt: string }) {
  const s = blatt(280, 'Kupferspule kalt und warm');
  ([[130, '20 °C', o.R20, 0.22, '#e0915a'], [440, o.t, o.Rt, 0.72, '#d9632f']] as [number, string, string, number, string][]).forEach(([x, t, R, h, f]) => {
    for (let i = 0; i < 9; i++) line(s, x - 50 + i * 12.5, 78, x - 50 + i * 12.5, 172, { stroke: f, 'stroke-width': 10, 'stroke-linecap': 'round' });
    for (const fx of [-72, 60]) s.append(el('rect', { x: x + fx, y: 60, width: 12, height: 130, rx: 2, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.6 }));
    const tx = x + 104;
    s.append(el('rect', { x: tx - 7, y: 60, width: 14, height: 104, rx: 7, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
    s.append(el('circle', { cx: tx, cy: 174, r: 14, fill: '#c62828', stroke: C.INK, 'stroke-width': 1.6 }));
    s.append(el('rect', { x: tx - 3.5, y: 162 - 96 * h, width: 7, height: 96 * h + 4, fill: '#c62828' }));
    t21(s, x, 226, t, { ...mitte, ...fett }); t21(s, x, 256, R, { ...mitte, ...fett, fill: C.R });
  });
  return s;
}

/** Kennlinien: A = Widerstand sinkt mit der Temperatur, B = steigt ab einer Temperatur steil. */
export function kennlinien(o: { namen?: boolean } = {}) {
  const s = blatt(320, 'Zwei Kennlinien Widerstand über Temperatur');
  const X0 = 80, Y0 = 260;
  let a = '', b = '';
  for (let i = 0; i <= 100; i++) {
    const x = X0 + i * 4.4;
    a += `${i ? 'L' : 'M'}${x},${(Y0 - 24 - 170 * Math.exp(-i / 24)).toFixed(1)}`;
    b += `${i ? 'L' : 'M'}${x},${(Y0 - 34 - 150 / (1 + Math.exp((66 - i) / 5))).toFixed(1)}`;
  }
  s.append(el('path', { d: a, fill: 'none', stroke: C.L, 'stroke-width': 3.4 }), el('path', { d: b, fill: 'none', stroke: C.V, 'stroke-width': 3.4 }));
  line(s, X0, Y0, 560, Y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, X0, Y0, X0, 34, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  t21(s, X0 - 12, 48, 'R', { 'text-anchor': 'end', ...fett }); t21(s, 560, Y0 + 30, 'Temperatur t', { 'text-anchor': 'end' });
  t21(s, 112, 86, o.namen ? 'A: Heissleiter (NTC)' : 'A', { ...fett, fill: C.L });
  t21(s, 520, 62, o.namen ? 'B: Kaltleiter (PTC)' : 'B', { ...fett, fill: C.V, 'text-anchor': 'end' });
  return s;
}

/** Kleine Werkstofftabelle mit zwei Spalten. */
export function tabelle(kopf: [string, string], zeilen: [string, string][]) {
  const s = blatt(62 + zeilen.length * 36, 'Werkstofftabelle');
  s.append(el('rect', { x: 70, y: 12, width: 500, height: 40, fill: '#dfe8f2', stroke: C.INK, 'stroke-width': 1.4 }));
  t21(s, 86, 39, kopf[0], fett); t21(s, 554, 39, kopf[1], { ...fett, 'text-anchor': 'end' });
  zeilen.forEach(([a, b], i) => {
    const y = 52 + i * 36;
    s.append(el('rect', { x: 70, y, width: 500, height: 36, fill: i % 2 ? '#f5f7fa' : '#fff', stroke: '#9aa3ad', 'stroke-width': 1 }));
    t21(s, 86, y + 25, a); t21(s, 554, y + 25, b, { 'text-anchor': 'end' });
  });
  return s;
}

/** Zuleitung zum Verbraucher: Klemmenspannung U, Widerstände der zwei Leiter, Spannung am Verbraucher U_v. */
export function zuleitung(o: { U: string; I: string; Uv: string; last: string }) {
  const s = blatt(300, 'Verbraucher mit Hin- und Rückleitung');
  const YT = 80, YB = 240, X1 = 70, X2 = 470;
  line(s, X1, YT, X2, YT, { 'stroke-width': 2 }); line(s, X1, YB, X2, YB, { 'stroke-width': 2 });
  for (const y of [YT, YB]) {
    s.append(el('rect', { x: 230, y: y - 17, width: 84, height: 34, rx: 3, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
    t21(s, 272, y === YT ? y - 34 : y + 48, 'R_Ltg', { ...mitte, ...fett });
    s.append(el('circle', { cx: X1, cy: y, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  }
  line(s, X2, YT, X2, YB, { 'stroke-width': 2 });
  s.append(el('rect', { x: X2 - 20, y: 118, width: 40, height: 84, rx: 3, fill: '#fff6c8', stroke: C.INK, 'stroke-width': 2 }));
  t21(s, X2 - 30, 167, o.last, { 'text-anchor': 'end' });
  line(s, X1, YT + 16, X1, YB - 16, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
  t21(s, X1 + 12, 167, o.U, { fill: C.L, ...fett });
  line(s, X2 + 36, YT + 12, X2 + 36, YB - 12, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
  t21(s, X2 + 48, 167, o.Uv, { fill: C.F, ...fett });
  line(s, 100, YT - 16, 200, YT - 16, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
  t21(s, 100, YT - 30, o.I, { fill: C.M, ...fett });
  return s;
}

// ------------------------------------------------------------------
// Abgleich Rechenbuch Metall S. 136–140, 266–267, 293 und Fachkunde Metall S. 495–499 (P30, 11.12.2026)
// ------------------------------------------------------------------

/** Messgerät als Kreis mit Buchstabe oder Nummer. */
function messer(s: SVGSVGElement, x: number, y: number, t: string, farbe: string = C.INK) {
  s.append(el('circle', { cx: x, cy: y, r: 22, fill: '#fff', stroke: farbe, 'stroke-width': 2 }));
  txt(s, x, y + 8, t, { ...mitte, ...fett, 'font-size': 22, fill: farbe });
}

/**
 * Stromkreis mit zwei Messgeräten (Fachkunde Metall S. 496, Bild 1): eines in der Hinleitung, eines parallel zur Lampe.
 * reiheIst = Nummer des Geräts in der Leitung (1 oder 2). zeige: statt Nummern die Buchstaben A und V.
 */
export function messkreis(o: { reiheIst: 1 | 2; zeige?: boolean; ergebnis?: string }) {
  const h = o.ergebnis ? 300 : 260;
  const s = blatt(h, 'Stromkreis mit zwei Messgeräten');
  const XL = 110, XR = 380, YT = 50, YB = 210, XP = 530, XS = 245;
  // Hin- und Rückleitung
  line(s, XL, YT, XS - 22, YT, dr); line(s, XS + 22, YT, XR, YT, dr);
  line(s, XL, YB, XR, YB, dr);
  line(s, XL, YT, XL, 100, dr); line(s, XL, 160, XL, YB, dr);
  line(s, XR, YT, XR, 100, dr); line(s, XR, 160, XR, YB, dr);
  // Erzeuger
  line(s, XL - 26, 115, XL + 26, 115, { 'stroke-width': 3 });
  line(s, XL - 14, 145, XL + 14, 145, { 'stroke-width': 6 });
  line(s, XL, 100, XL, 115, dr); line(s, XL, 145, XL, 160, dr);
  txt(s, XL - 40, 112, '+', { ...fett, 'font-size': 24, fill: '#c62828', ...mitte });
  txt(s, XL - 40, 155, '−', { ...fett, 'font-size': 26, fill: '#1565c0', ...mitte });
  // Verbraucher (Lampe)
  s.append(el('circle', { cx: XR, cy: 130, r: 26, fill: '#fff6c8', stroke: C.INK, 'stroke-width': 1.6 }));
  line(s, XR - 18, 112, XR + 18, 148, { 'stroke-width': 1.4 }); line(s, XR - 18, 148, XR + 18, 112, { 'stroke-width': 1.4 });
  line(s, XR, 100, XR, 104, dr); line(s, XR, 156, XR, 160, dr);
  txt(s, XR - 36, 136, 'Lampe', { 'text-anchor': 'end', 'font-size': 17, ...fett });
  // Abzweig zum Gerät parallel zur Lampe
  line(s, XR, 80, XP, 80, dr); line(s, XP, 80, XP, 108, dr); line(s, XP, 152, XP, 180, dr); line(s, XR, 180, XP, 180, dr);
  [[XR, 80], [XR, 180]].forEach(([cx, cy]) => s.append(el('circle', { cx, cy, r: 4, fill: C.INK })));
  const nr = (reihe: boolean) => (reihe ? o.reiheIst : 3 - o.reiheIst);
  messer(s, XS, YT, o.zeige ? 'A' : String(nr(true)), o.zeige ? C.M : C.INK);
  messer(s, XP, 130, o.zeige ? 'V' : String(nr(false)), o.zeige ? C.L : C.INK);
  if (o.zeige) {
    txt(s, XS, YT + 44, 'in Reihe', { ...mitte, 'font-size': 16, fill: C.M, ...fett });
    txt(s, XP, 214, 'parallel', { ...mitte, 'font-size': 16, fill: C.L, ...fett });
  }
  txt(s, (XL + XR) / 2, YB + 30, 'Erzeuger, Verbraucher, Hin- und Rückleitung', { ...mitte, 'font-size': 15, fill: C.GRAU });
  if (o.ergebnis) ergebnis(s, h - 18, o.ergebnis);
  return s;
}

/** Messtabelle mit beliebig vielen Spalten. Zellen mit «?» sind orange und fett. */
export function versuchsTabelle(kopf: string[], zeilen: string[][], titel = 'Versuchsreihe') {
  const X0 = 20, B = 600, HK = 44, HZ = 42, n = kopf.length, w = B / n;
  const s = blatt(16 + HK + zeilen.length * HZ + 12, titel);
  const y0 = 12;
  s.append(el('rect', { x: X0, y: y0, width: B, height: HK, fill: '#dfe8f2', stroke: C.INK, 'stroke-width': 1.4 }));
  kopf.forEach((k, j) => t21(s, X0 + (j + 0.5) * w, y0 + 29, k, { ...mitte, ...fett, 'font-size': n > 4 ? 19 : 21 }));
  zeilen.forEach((z, i) => {
    const y = y0 + HK + i * HZ;
    s.append(el('rect', { x: X0, y, width: B, height: HZ, fill: i % 2 ? '#f5f7fa' : '#fff', stroke: '#9aa3ad', 'stroke-width': 1 }));
    z.forEach((c, j) => {
      const frage = c.trim() === '?';
      t21(s, X0 + (j + 0.5) * w, y + 28, c, { ...mitte, 'font-size': n > 4 || c.length > 17 ? 19 : 21, ...(frage ? { fill: C.V, 'font-weight': 700 } : {}) });
    });
  });
  for (let j = 1; j < n; j++) line(s, X0 + j * w, y0, X0 + j * w, y0 + HK + zeilen.length * HZ, { stroke: '#9aa3ad', 'stroke-width': 1 });
  return s;
}

/** Schaubild Widerstand über Länge eines Heizleiters (Rechenbuch Metall S. 137, Bild 2). k = Widerstand je Meter in Ω/m. */
export function rlSchaubild(k: number, o: { punkt?: number } = {}) {
  const s = blatt(350, 'Schaubild Widerstand über Länge');
  const X0 = 80, Y0 = 290, W = 450, H = 240, LM = 5, RM = 3;
  const X = (x: number) => X0 + (x / LM) * W, Y = (r: number) => Y0 - (r / RM) * H;
  for (let i = 1; i <= 10; i++) line(s, X(i / 2), Y0, X(i / 2), Y(RM), { stroke: i % 2 ? '#e6e9ed' : '#c8ced6' });
  for (let i = 1; i <= 12; i++) line(s, X0, Y(i / 4), X(LM), Y(i / 4), { stroke: i % 2 ? '#e6e9ed' : '#c8ced6' });
  for (let i = 1; i <= 5; i++) t21(s, X(i), Y0 + 26, String(i), mitte);
  for (let i = 1; i <= 3; i++) t21(s, X0 - 10, Y(i) + 7, String(i), { 'text-anchor': 'end' });
  t21(s, X0 - 10, Y0 + 7, '0', { 'text-anchor': 'end' });
  line(s, X0, Y0, X(LM), Y(k * LM), { stroke: C.R, 'stroke-width': 3.2 });
  if (o.punkt !== undefined) {
    const x = X(o.punkt), y = Y(k * o.punkt);
    line(s, x, Y0, x, y, { stroke: C.L, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    line(s, X0, y, x, y, { stroke: C.R, 'stroke-width': 2, 'stroke-dasharray': '6 4' });
    s.append(el('circle', { cx: x, cy: y, r: 5, fill: C.R }));
  }
  line(s, X0, Y0, X(LM) + 30, Y0, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, X0, Y0, X0, 26, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  t21(s, X(LM) + 4, Y0 - 12, 'l in m', { fill: C.L, ...fett });
  t21(s, X0 + 12, 34, 'R in Ω', { fill: C.R, ...fett });
  t21(s, X(2.5), Y(2.75) + 7, 'Heizleiter CrAl20 5', { ...mitte, 'font-size': 19, fill: C.GRAU, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 6 });
  return s;
}
