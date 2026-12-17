// Doppeltwirkender Zylinder im Längsschnitt mit O-Ringen als Kolben- und Stangendichtung.
// Eigene Zeichnung nach zwei Bildern (Luft / Öl), die Elias am 03.12.2026 geschickt hat.
import { C, blatt, el, ref, txt, strichpunkt } from '../../core/draw/svg';
import { BP, bpBlatt, e, medium, metall, oring, titel } from '../../core/draw/blueprint';

type S = SVGSVGElement;

export type Medium = 'luft' | 'oel';

/** Name, Farbe und Fachgebiet des Druckmittels. */
export const MEDIUM: Record<Medium, { name: string; gebiet: string; fill: string; rand: string }> = {
  luft: { name: 'Druckluft', gebiet: 'Pneumatik', fill: '#e6edf5', rand: '#9fb3c8' },
  oel: { name: 'Hydrauliköl', gebiet: 'Hydraulik', fill: '#e8c56a', rand: '#b8902e' },
};

/** Teile mit Nummer, wie im Bild beschriftet. */
export const TEILE = [
  'Zylinderrohr',
  'Kolben',
  'Kolbenstange',
  'Kolbendichtung (O-Ring)',
  'Stangendichtung (O-Ring)',
  'Zylinderdeckel',
] as const;

/**
 * Zylinder im Schnitt.
 * - medium: Luft (Pneumatik) oder Öl (Hydraulik), färbt den Zylinderraum
 * - nummern: Positionsnummern 1–6 (siehe TEILE)
 * - frage: eine Nummer mit «?» statt Zahl (für Auswahlfragen)
 */
export function zylinderSchnitt(o: { medium?: Medium; nummern?: boolean; frage?: number; ohneText?: boolean } = {}): S {
  const m = MEDIUM[o.medium ?? 'luft'];
  const s = blatt(360, `Doppeltwirkender Zylinder im Schnitt, ${m.gebiet}`);
  const stahl = ref(s, 'hat');
  const R = (x: number, y: number, w: number, h: number, fill: string, extra: Record<string, string | number> = {}) =>
    s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 2, ...extra }));

  // Masse
  const xL = 40, xRohr = 60, xD = 470, xD2 = 530; // Boden, Rohr, Deckel
  const yo = 60, yu = 300, wand = 20; // Rohr aussen oben/unten, Wandstärke
  const yA = (yo + yu) / 2; // Achse
  const rS = 26; // Stangenradius
  const xK = 190, kB = 44; // Kolben links, Kolbenbreite
  const rO = 10; // O-Ring-Schnurradius

  // Druckmittel im Zylinderraum
  R(xRohr, yo + wand, xD - xRohr, yu - yo - 2 * wand, m.fill, { stroke: 'none' });

  // Boden, Rohr oben und unten, Deckel mit Bohrung für die Stange
  R(xL, yo, xRohr - xL, yu - yo, stahl);
  R(xRohr, yo, xD - xRohr, wand, stahl);
  R(xRohr, yu - wand, xD - xRohr, wand, stahl);
  R(xD, yo, xD2 - xD, yA - rS - yo, stahl);
  R(xD, yA + rS, xD2 - xD, yu - yA - rS, stahl);

  // Nut im Deckel (zur Stange hin offen) mit O-Ring
  const xN = (xD + xD2) / 2;
  for (const sg of [-1, 1]) {
    const yN = sg < 0 ? yA - rS - 2 * rO - 2 : yA + rS;
    R(xN - rO - 3, yN, 2 * rO + 6, 2 * rO + 2, '#fff', { 'stroke-width': 1.5 });
    s.append(el('circle', { cx: xN, cy: yA + sg * (rS + rO), r: rO, fill: C.INK }));
  }

  // Kolbenstange (Ansicht, nicht geschnitten)
  R(xK + kB, yA - rS, 620 - xK - kB, 2 * rS, C.STAHL, { stroke: C.STAHLRAND });
  s.append(el('line', { x1: xK + kB - 6, y1: yA, x2: 630, y2: yA, stroke: C.INK, 'stroke-width': 0.8, 'stroke-dasharray': strichpunkt(630 - (xK + kB - 6)) }));

  // Kolben mit zwei Nuten (zum Rohr hin offen) und O-Ringen
  R(xK, yo + wand + 2, kB, yu - yo - 2 * wand - 4, stahl);
  const xKM = xK + kB / 2;
  for (const sg of [-1, 1]) {
    const yN = sg < 0 ? yo + wand + 2 : yu - wand - 2 * rO - 4;
    R(xKM - rO - 3, yN, 2 * rO + 6, 2 * rO + 2, m.fill, { 'stroke-width': 1.5 });
    s.append(el('circle', { cx: xKM, cy: sg < 0 ? yo + wand + rO : yu - wand - rO, r: rO, fill: C.INK }));
  }

  // Beschriftung Druckmittel (in beiden Räumen)
  if (!o.ohneText) {
    txt(s, (xRohr + xK) / 2, yA - 6, m.name, { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 600 });
    txt(s, (xRohr + xK) / 2, yA + 20, `(${m.gebiet})`, { 'text-anchor': 'middle', 'font-size': 20, fill: C.INK });
  }

  // Positionsnummern mit Hinweislinie: [Nummer, Ziel x, Ziel y, Kreis x, Kreis y]
  if (o.nummern) {
    const pos: [number, number, number, number, number][] = [
      [1, 330, yo + 10, 330, 24],
      [2, xK + 8, yA + 60, 120, 336],
      [3, 590, yA, 602, 124],
      [4, xKM, yo + wand + rO, 230, 24],
      [5, xN, yA + rS + rO, 590, 336],
      [6, xD2 - 10, yo + 20, 570, 24],
    ];
    for (const [n, x, y, cx, cy] of pos) {
      s.append(el('line', { x1: cx, y1: cy, x2: x, y2: y, stroke: C.INK, 'stroke-width': 1 }));
      s.append(el('circle', { cx: x, cy: y, r: 2.5, fill: C.INK }));
      const frage = o.frage === n;
      s.append(el('circle', { cx, cy, r: 16, fill: frage ? '#fff3cd' : '#fff', stroke: C.INK, 'stroke-width': 1.5 }));
      txt(s, cx, cy + 7, frage ? '?' : String(n), { 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 700 });
    }
  }
  return s;
}

/**
 * O-Ring in der Nut, gross. Links ohne Druck (nur Vorspannung), rechts mit Druck p von links:
 * Der Druck schiebt den Ring an die Nutflanke und in den Spalt. Eigene Zeichnung nach dem Video «The Art of the Seal».
 * nur: nur eine Hälfte zeichnen.
 */
export function oringDruck(o: { medium?: Medium; nur?: 'ohne' | 'mit' } = {}): S {
  const m = MEDIUM[o.medium ?? 'oel'];
  const s = blatt(290, 'O-Ring in der Nut ohne und mit Druck');
  const stahl = ref(s, 'hat');
  const seiten = o.nur ? [o.nur] : (['ohne', 'mit'] as const);
  seiten.forEach((art, i) => {
    const x0 = o.nur ? 180 : 20 + i * 320, w = 280;
    const yO = 30, yN = 100, yS = 170, sp = 10; // Teil oben, Nutgrund, Unterkante Teil oben, Spalt
    const xN = x0 + 106, nB = 78; // Nut
    // Druckmittel, Teil oben mit Nut (nach unten offen), Teil unten
    s.append(el('rect', { x: x0, y: yS, width: w, height: sp, fill: m.fill }));
    s.append(el('path', { d: `M${x0},${yO} L${x0 + w},${yO} L${x0 + w},${yS} L${xN + nB},${yS} L${xN + nB},${yN} L${xN},${yN} L${xN},${yS} L${x0},${yS} Z`, fill: stahl, stroke: C.INK, 'stroke-width': 2 }));
    s.append(el('rect', { x: x0, y: yS + sp, width: w, height: 60, fill: stahl, stroke: C.INK, 'stroke-width': 2 }));
    const h = yS + sp - yN; // Raum zwischen Nutgrund und Gegenfläche
    if (art === 'ohne') {
      s.append(el('rect', { x: xN, y: yN, width: nB, height: yS - yN, fill: m.fill }));
      s.append(el('ellipse', { cx: xN + nB / 2, cy: yN + h / 2, rx: 27, ry: h / 2, fill: C.INK }));
      txt(s, x0 + w / 2, 272, 'ohne Druck: nur Vorspannung', { 'text-anchor': 'middle', 'font-size': 20 });
    } else {
      // Druckmittel dringt links in die Nut, Ring liegt rechts an und füllt den Spalt
      s.append(el('rect', { x: xN, y: yN, width: nB, height: yS - yN, fill: m.fill }));
      const a = xN + 24, b = xN + nB;
      s.append(el('path', { d: `M${a + 18},${yN} L${b},${yN} L${b},${yS} L${b + 5},${yS + 2} L${b},${yS + sp} L${a + 18},${yS + sp} Q${a},${yS + sp} ${a},${yS + sp - 18} L${a},${yN + 18} Q${a},${yN} ${a + 18},${yN} Z`, fill: C.INK }));
      for (const y of [yS + sp / 2, yN + h / 2]) {
        const x1 = y > yS ? x0 + 20 : xN - 0, x2 = y > yS ? xN + 4 : a - 2;
        if (y > yS) s.append(el('line', { x1, y1: y, x2, y2: y, stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') }));
        else s.append(el('line', { x1: xN + 1, y1: y, x2: x2, y2: y, stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') }));
      }
      txt(s, x0 + 30, yS - 8, 'p', { fill: C.F, 'font-size': 24, 'font-weight': 700, 'font-style': 'italic' });
      txt(s, x0 + w / 2, 272, 'mit Druck p von links', { 'text-anchor': 'middle', 'font-size': 20 });
    }
  });
  return s;
}

/**
 * Stil Blueprint: Einsatz in einer Bohrung im Schnitt. Zwei O-Ringe dichten radial (am Umfang),
 * ein Ring in der Stirnfläche dichtet axial gegen den Deckel. Druckmittel kommt von unten durch die Mittelbohrung.
 */
export function dichtungRadialAxial(o: { beschriften?: boolean } = {}): S {
  const s = bpBlatt(400, 'Einsatz mit radialer und axialer Dichtung im Schnitt');
  const xa = 200, xb = 440, yT = 130, yB = 350, mx = (xa + xb) / 2;
  // Druckmittel: in der Mittelbohrung und unter dem Einsatz
  medium(s, xa, yB, xb - xa, 30, 'oel');
  medium(s, mx - 16, yT, 32, yB - yT, 'oel');
  // Gehäuse links und rechts, Deckel oben
  metall(s, 110, yT - 6, xa - 110, 270, 'metall');
  metall(s, xb, yT - 6, 530 - xb, 270, 'metall');
  metall(s, 150, 92, 340, 32, 'platte');
  // Einsatz (zwei Hälften wegen Mittelbohrung)
  metall(s, xa + 3, yT, mx - 16 - xa - 3, yB - yT, 'silber', { rx: 0 });
  metall(s, mx + 16, yT, xb - 3 - mx - 16, yB - yT, 'silber', { rx: 0 });
  // Radiale Nuten mit O-Ringen (je Seite zwei)
  for (const y of [190, 260]) {
    oring(s, xa + 15, y, 11, true);
    oring(s, xb - 15, y, 11, true);
  }
  // Axiale Nut in der Stirnfläche mit Ring
  for (const x of [mx - 70, mx + 70]) {
    s.append(e('rect', { x: x - 14, y: yT, width: 28, height: 18, fill: '#070809' }));
    s.append(e('rect', { x: x - 12, y: yT, width: 24, height: 15, rx: 4, fill: '#e2c27a' }));
  }
  // Druck von unten
  for (const x of [mx - 60, mx, mx + 60]) {
    s.append(e('line', { x1: x, y1: 396, x2: x, y2: 362, stroke: '#fff', 'stroke-width': 3 }));
    s.append(e('path', { d: `M${x - 7},366 L${x},354 L${x + 7},366 Z`, fill: '#fff' }));
  }
  if (o.beschriften !== false) {
    titel(s, 58, 222, 'radial', { 'font-size': 20 });
    titel(s, 58, 246, '2 O-Ringe', { 'font-size': 20, roh: 1, fill: BP.TEXT2 });
    s.append(e('line', { x1: 112, y1: 226, x2: xa + 2, y2: 192, stroke: '#fff', 'stroke-width': 1 }));
    s.append(e('line', { x1: 112, y1: 236, x2: xa + 2, y2: 258, stroke: '#fff', 'stroke-width': 1 }));
    titel(s, 560, 42, 'axial', { 'font-size': 20 });
    titel(s, 560, 66, 'Stirnfläche', { 'font-size': 20, roh: 1, fill: BP.TEXT2 });
    s.append(e('line', { x1: 520, y1: 76, x2: mx + 82, y2: yT + 6, stroke: '#fff', 'stroke-width': 1 }));
    titel(s, 68, 56, 'Deckel', { 'font-size': 20 });
    s.append(e('line', { x1: 100, y1: 66, x2: 160, y2: 100, stroke: '#fff', 'stroke-width': 1 }));
    titel(s, 582, 380, 'Druck p', { 'font-size': 20, roh: 1, fill: BP.TEXT });
  }
  return s;
}
