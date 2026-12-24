// Schaltbare Getriebe: Schieberad-Getriebe und Kupplungs-Getriebe in der Seitenansicht.
// Eigene, vereinfachte Zeichnungen (keine Buchbilder).
// Oben die Antriebswelle mit z1, z3, z5. Unten die Abtriebswelle mit z2, z4, z6 (fest auf der Welle).
// Kraftfluss magenta wie im Buch. Schaltweg blau. Kupplungen braun.
import { C, blatt, el, ref, txt, strichpunkt } from '../../../core/draw/svg';
import { flussBand, radSchnitt } from '../../../core/draw/getriebe';

type S = SVGSVGElement;
export type Stufe3 = 1 | 2 | 3;

const YA = 175; // Antriebswelle
const YB = 305; // Abtriebswelle
const AB = YB - YA; // Achsabstand im Bild
const XS = [200, 330, 460]; // Lage der Räder auf der Abtriebswelle
const BLOCK = [0, 45, 90]; // Abstand der Räder im Schiebeblock
const KUPPL = '#b07a45', KUPPL_R = '#6e4a22';
const SUB = ['₁', '₂', '₃', '₄', '₅', '₆'];

/** Standard-Zähnezahlen: in jeder Stufe gleiche Summe, also gleicher Achsabstand. */
export const Z_STANDARD: [number, number][] = [[18, 72], [36, 54], [54, 36]];

const rect = (s: S, x: number, y: number, w: number, h: number, fill: string, stroke: string, sw = 1.3) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke, 'stroke-width': sw }));

/** Zahnrad in der Seitenansicht (Stil 02.12.2026): Kopfkreis-Umriss, Teilkreis strichpunktiert, Fusskreis dünn. r = Teilkreisradius. */
function rad(s: S, x: number, y: number, r: number, hell = false) {
  radSchnitt(s, x, y, r, { mod: 4, fill: hell ? '#d6e6f7' : C.STAHL });
}

function welle(s: S, x1: number, x2: number, y: number) {
  rect(s, x1, y - 9, x2 - x1, 18, '#cfd6de', '#59636e');
  s.append(el('line', { x1: x1 - 12, y1: y, x2: x2 + 12, y2: y, stroke: C.GRAU, 'stroke-width': 0.8, 'stroke-dasharray': strichpunkt(x2 - x1 + 24) }));
}

function rahmen(s: S, titel: string) {
  s.append(el('rect', { x: 120, y: 18, width: 470, height: 427, rx: 14, fill: 'none', stroke: '#9aa5b1', 'stroke-width': 3 }));
  // Motor links
  rect(s, 18, YA - 30, 84, 60, '#cfe3c8', '#4c7a3f', 1.5);
  for (let x = 26; x < 98; x += 8) s.append(el('line', { x1: x, y1: YA - 26, x2: x, y2: YA + 26, stroke: '#4c7a3f', 'stroke-width': 0.8 }));
  txt(s, 60, YA + 48, 'Motor', { 'font-size': 21, 'text-anchor': 'middle', fill: C.GRAU });
  txt(s, 582, YB - 20, 'Abtrieb', { 'font-size': 21, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, 20, 466, titel, { 'font-size': 21, fill: C.GRAU }); // links beginnen, lange Titel passen sonst nicht ins Blatt
}

function zLabel(s: S, n: number, x: number, y: number) {
  txt(s, x, y, 'z' + SUB[n - 1], { 'font-size': 21, 'text-anchor': 'middle', 'font-style': 'italic' });
}

function kraftfluss(s: S, xRad: number, xEin = 104) {
  flussBand(s, [[xEin, YA], [xRad, YA], [xRad, YB], [604, YB]]);
}

/** Radien aus den Zähnezahlen: r1 + r2 = Achsabstand. */
const radien = (zs: [number, number][]) => zs.map(([a, b]) => [AB * a / (a + b), AB * b / (a + b)] as [number, number]);

/**
 * Schieberad-Getriebe: Der Räderblock z1–z3–z5 sitzt verschiebbar auf der Antriebswelle.
 * stufe = welches Radpaar im Eingriff ist. fluss: Kraftfluss zeigen. zahlen: Zähnezahlen statt nur z1…z6 anschreiben.
 */
export function schieberad(stufe: Stufe3, o: { zs?: [number, number][]; fluss?: boolean; zahlen?: boolean; titel?: string } = {}): S {
  const s = blatt(475, o.titel ?? 'Schieberad-Getriebe');
  const zs = o.zs ?? Z_STANDARD;
  const R = radien(zs);
  rahmen(s, 'Räderblock wird axial verschoben');
  welle(s, 100, 560, YA);
  welle(s, 150, 610, YB);
  // Keilwelle andeuten (Block kann gleiten)
  rect(s, 180, YA - 11, 300, 22, '#bcd9f2', '#7aa6cf', 1);
  const B = XS[stufe - 1] - BLOCK[stufe - 1];
  // Nabe des Blocks
  rect(s, B - 12, YA - 22, BLOCK[2] + 34, 44, '#9fb8d4', C.STAHLRAND);
  // Abtriebsräder (fest)
  XS.forEach((x, i) => {
    rad(s, x, YB, R[i][1]);
    zLabel(s, 2 * i + 2, x, YB + R[i][1] + 26);
    if (o.zahlen) txt(s, x + 16, YB + R[i][1] - 4, String(zs[i][1]), { 'font-size': 21, fill: C.GRAU });
  });
  // Räder im Block
  BLOCK.forEach((d, i) => {
    rad(s, B + d, YA, R[i][0]);
    zLabel(s, 2 * i + 1, B + d, YA - R[i][0] - 14);
  });
  if (o.zahlen) BLOCK.forEach((d, i) => txt(s, B + d, YA - R[i][0] - 35, String(zs[i][0]), { 'font-size': 21, fill: C.GRAU, 'text-anchor': 'middle' }));
  // Schaltgabel und Schaltweg
  const xm = B + BLOCK[2] + 22;
  s.append(el('line', { x1: xm, y1: YA - 22, x2: xm, y2: 34, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('circle', { cx: xm, cy: 34, r: 6, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  [-1, 1].forEach((r) => s.append(el('line', { x1: xm + r * 8, y1: 34, x2: xm + r * 70, y2: 34, stroke: C.L, 'stroke-width': 4, 'marker-end': ref(s, 'L') })));
  if (o.fluss !== false) kraftfluss(s, XS[stufe - 1]);
  return s;
}

/**
 * Kupplungs-Getriebe: Alle Räder sind immer im Eingriff. z1, z3, z5 drehen lose auf der Antriebswelle.
 * Die geschlossene Kupplung (K1, K2 oder K3) verbindet ihr Rad mit der Welle.
 */
export function kupplung(zu: Stufe3 | null, o: { zs?: [number, number][]; fluss?: boolean; titel?: string } = {}): S {
  const s = blatt(475, o.titel ?? 'Kupplungs-Getriebe');
  const zs = o.zs ?? Z_STANDARD;
  const R = radien(zs);
  rahmen(s, 'Alle Räder im Eingriff · ' + (zu ? `K${zu} geschlossen` : 'alle Kupplungen offen'));
  welle(s, 100, 560, YA);
  welle(s, 150, 610, YB);
  XS.forEach((x, i) => {
    const k = i + 1, offen = zu !== k;
    // Losrad mit Lager (heller Ring auf der Welle)
    rect(s, x - 11, YA - 12, 22, 24, '#eef3f8', '#7aa6cf', 1);
    rad(s, x, YA, R[i][0], offen);
    rect(s, x - 11, YA - 12, 22, 24, '#eef3f8', '#7aa6cf', 1);
    zLabel(s, 2 * i + 1, x, YA - R[i][0] - 14);
    rad(s, x, YB, R[i][1]);
    zLabel(s, 2 * i + 2, x, YB + R[i][1] + 26);
    // Kupplung links vom Rad: Scheibe am Rad und Scheibe auf der Welle
    const xr = x - 11;
    rect(s, xr - 8, YA - 26, 8, 52, KUPPL, KUPPL_R);
    const spalt = offen ? 9 : 0;
    rect(s, xr - 16 - spalt, YA - 26, 8, 52, KUPPL, KUPPL_R);
    rect(s, xr - 26 - spalt, YA - 12, 10, 24, '#9fb8d4', C.STAHLRAND);
    txt(s, xr - 23, YA + 46, 'K' + k, { 'font-size': 21, 'text-anchor': 'middle', 'font-weight': 600, fill: offen ? C.GRAU : KUPPL_R });
  });
  if (zu && o.fluss !== false) kraftfluss(s, XS[zu - 1]);
  return s;
}

// ---------- Kombiniertes Kupplungs-Getriebe ----------
// Drehzahlgesteuerter Motor → Riemen → Antriebswelle (z1, z3 fest) → Zwischenwelle (z2, z4 lose, Kupplungen K1, K2; z5 fest)
// → z6 auf der Arbeitsspindel. Die Spindel hat eine Scheibenbremse.

export interface KombiZ { z1: number; z2: number; z3: number; z4: number; z5: number; z6: number }
export const KOMBI_STANDARD: KombiZ = { z1: 20, z2: 60, z3: 48, z4: 32, z5: 28, z6: 60 };

/** Kombiniertes Kupplungs-Getriebe. zu = geschlossene Kupplung (1 = K1, 2 = K2) oder null. */
export function kombiniert(zu: 1 | 2 | null, o: { z?: KombiZ; fluss?: boolean; zahlen?: boolean; titel?: string } = {}): S {
  const s = blatt(480, o.titel ?? 'Kombiniertes Kupplungs-Getriebe');
  const z = o.z ?? KOMBI_STANDARD;
  const YS = 100, YZ = 210, YAN = 310; // Spindel, Zwischenwelle, Antriebswelle
  const XA = 250, XB = 430, XC = 170; // Paar z3/z4, Paar z1/z2, Paar z5/z6
  const r12 = [(YAN - YZ) * z.z1 / (z.z1 + z.z2), (YAN - YZ) * z.z2 / (z.z1 + z.z2)];
  const r34 = [(YAN - YZ) * z.z3 / (z.z3 + z.z4), (YAN - YZ) * z.z4 / (z.z3 + z.z4)];
  const r56 = [(YZ - YS) * z.z5 / (z.z5 + z.z6), (YZ - YS) * z.z6 / (z.z5 + z.z6)];
  // Gehäuse
  s.append(el('rect', { x: 112, y: 14, width: 470, height: 372, rx: 12, fill: 'none', stroke: '#9aa5b1', 'stroke-width': 3 }));
  // Wellen
  welle(s, 60, 560, YS);
  rect(s, 560, YS - 34, 14, 68, '#cfd6de', '#59636e'); // Spindelflansch
  welle(s, 130, 540, YZ);
  welle(s, 60, 540, YAN);
  // Scheibenbremse
  rect(s, 84, YS - 46, 6, 92, '#bcd9f2', '#5a7fa8', 1);
  rect(s, 76, YS - 60, 22, 24, '#4a5560', '#2a3138');
  // Riementrieb und Motor
  rect(s, 50, YAN - 28, 30, 56, '#cfd6de', '#59636e');
  rect(s, 50, 422 - 28, 30, 56, '#cfd6de', '#59636e');
  rect(s, 54, YAN - 28, 22, 422 - YAN + 56, KUPPL, KUPPL_R, 1.2);
  rect(s, 80, 416, 70, 12, '#cfd6de', '#59636e');
  rect(s, 150, 392, 230, 60, '#cfe3c8', '#4c7a3f', 1.5);
  for (let x = 158; x < 200; x += 8) s.append(el('line', { x1: x, y1: 396, x2: x, y2: 448, stroke: '#4c7a3f', 'stroke-width': 0.8 }));
  txt(s, 290, 418, 'Motor,', { 'font-size': 17, 'text-anchor': 'middle', fill: '#2f5a24' });
  txt(s, 290, 436, 'drehzahlgesteuert', { 'font-size': 17, 'text-anchor': 'middle', fill: '#2f5a24' });
  txt(s, 14, 470, 'Riemen', { 'font-size': 17, fill: KUPPL_R });
  // Räder
  rad(s, XC, YS, r56[1]); rad(s, XC, YZ, r56[0]);
  rad(s, XA, YAN, r34[0]); rad(s, XA, YZ, r34[1], zu !== 2);
  rad(s, XB, YAN, r12[0]); rad(s, XB, YZ, r12[1], zu !== 1);
  // Kupplungen: K2 rechts von z4, K1 links von z2
  const kuppl = (xRad: number, seite: 1 | -1, k: 1 | 2) => {
    const offen = zu !== k, sp = offen ? 9 : 0, x0 = xRad + seite * 11;
    rect(s, seite > 0 ? x0 : x0 - 8, YZ - 26, 8, 52, KUPPL, KUPPL_R);
    rect(s, seite > 0 ? x0 + 8 + sp : x0 - 16 - sp, YZ - 26, 8, 52, KUPPL, KUPPL_R);
    txt(s, x0 + seite * 19, YZ + 44, 'K' + k, { 'font-size': 17, 'text-anchor': 'middle', 'font-weight': 600, fill: offen ? C.GRAU : KUPPL_R });
  };
  kuppl(XA, 1, 2);
  kuppl(XB, -1, 1);
  // Beschriftung
  const zt = (n: number, x: number, y: number, a: 'start' | 'middle' | 'end') =>
    txt(s, x, y, 'z' + SUB[n - 1] + (o.zahlen ? ' = ' + (z as unknown as Record<string, number>)['z' + n] : ''), { 'font-size': 17, 'font-style': 'italic', 'text-anchor': a });
  zt(6, XC + 22, YS - 14, 'start');
  zt(5, XC, YZ + r56[0] + 24, 'middle'); // mitten unter dem Rad: links daneben steht das Gehäuse
  zt(4, XA, YZ - r34[1] - 14, 'middle'); // mitten über dem Rad: links daneben steht z6
  zt(3, XA - 22, YAN + 28, 'end');
  zt(2, XB + 22, YZ - r12[1] - 10, 'start');
  zt(1, XB + 22, YAN + 28, 'start');
  txt(s, 576, YS - 44, 'Arbeitsspindel', { 'font-size': 17, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, 576, YZ - 16, 'Zwischenwelle', { 'font-size': 17, 'text-anchor': 'end', fill: C.GRAU });
  txt(s, 576, YAN - 16, 'Antriebswelle', { 'font-size': 17, 'text-anchor': 'end', fill: C.GRAU });
  // unter der Bremse, zweizeilig: oben kreuzte der Text Gehäuse und Rad z6
  txt(s, 16, YS + 72, 'Scheiben-', { 'font-size': 17, fill: C.GRAU });
  txt(s, 16, YS + 92, 'bremse', { 'font-size': 17, fill: C.GRAU });
  if (zu && o.fluss !== false) {
    const xr = zu === 1 ? XB : XA;
    flussBand(s, [[150, 425], [66, 425], [66, YAN], [xr, YAN], [xr, YZ], [XC, YZ], [XC, YS], [596, YS]]);
  }
  return s;
}

// ---------- Getriebeplan, Drehzahlbild, Kraftflussbild ----------
// Zweistufiges Getriebe, Welle I treibt, Welle II treibt ab. Paar 1 = z1/z2 (n1), Paar 2 = z3/z4 (n2).

export type PlanArt = 'schieberad' | 'kupplung';

/** Drehzahl auf Welle II pro Paar. */
export const nAus = (nA: number, zs: [number, number][]) => zs.map(([a, b]) => (nA * a) / b);

/** Alle drei Darstellungen in einem Bild. zeige: welche Teile gezeichnet werden. werte: Drehzahlen anschreiben. */
export function darstellung(art: PlanArt, zs: [number, number][], o: { nA?: number; zeige?: ('plan' | 'drehzahl' | 'kraft')[]; werte?: boolean; titel?: string } = {}): S {
  const zeige = o.zeige ?? ['plan', 'drehzahl', 'kraft'];
  // Am Handy: Teile untereinander statt nebeneinander, damit das Bild schmal bleibt und die Schrift gross
  const unten = zeige.includes('plan') && zeige.includes('drehzahl');
  const dK = unten ? 325 : 0; // Verschiebung Kraftflussbild nach unten
  const H = zeige.includes('kraft') ? 480 + dK : unten ? 650 : 480;
  const s = blatt(H, o.titel ?? 'Getriebeplan, Drehzahlbild und Kraftflussbild');
  /** Alles, was ab Knoten `ab` gezeichnet wurde, in eine verschobene Gruppe legen. */
  const schieben = (ab: number, dx: number, dy: number) => {
    if (!dx && !dy) return;
    const g = el('g', { transform: `translate(${dx} ${dy})` });
    g.append(...Array.from(s.childNodes).slice(ab));
    s.append(g);
  };
  const Y1 = 100, Y2 = 220, PX = [110, 260];
  // Radgrösse nur ungefähr (wie im Getriebeplan üblich): r1 + r2 = Achsabstand, grösseres Rad bleibt grösser
  const R = zs.map(([a, b]) => [30 + 60 * a / (a + b), 30 + 60 * b / (a + b)]);
  const ink = { stroke: C.INK, 'stroke-width': 1.6 };
  const titel = (x: number, y: number, t: string) => txt(s, x, y, t, { 'font-size': 15, 'font-weight': 600 });
  const pfeil = (x1: number, y: number, x2: number) => {
    s.append(el('line', { x1, y1: y, x2: x2 - 8, y2: y, stroke: C.L, 'stroke-width': 2.4 }));
    s.append(el('path', { d: `M${x2 - 10},${y - 5} L${x2},${y} L${x2 - 10},${y + 5}z`, fill: C.L }));
  };
  const rd = (x: number, y: number, r: number) => rect(s, x - 10, y - r, 20, 2 * r, C.STAHL, C.STAHLRAND);
  if (zeige.includes('plan')) {
    titel(55, 320, 'Getriebeplan');
    s.append(el('rect', { x: 55, y: 22, width: 260, height: 280, fill: 'none', ...ink }));
    s.append(el('line', { x1: 20, y1: Y1, x2: 315, y2: Y1, ...ink }));
    s.append(el('line', { x1: 55, y1: Y2, x2: 345, y2: Y2, ...ink }));
    txt(s, 28, Y1 + 24, 'I', { 'font-size': 18 });
    txt(s, 28, Y2 + 6, 'II', { 'font-size': 18 });
    pfeil(20, Y1 - 14, 50);
    pfeil(320, Y2 - 14, 350);
    if (art === 'schieberad') {
      // Räderblock auf Welle I, Stellung: Paar 1 im Eingriff
      rd(PX[0], Y1, R[0][0]);
      rd(PX[0] + 24, Y1, R[1][0]);
      rd(PX[0], Y2, R[0][1]);
      rd(PX[1], Y2, R[1][1]);
      const xm = PX[0] + 12;
      s.append(el('line', { x1: xm, y1: Y1 - Math.max(R[0][0], R[1][0]), x2: xm, y2: 10, ...ink }));
      [-1, 1].forEach((r) => s.append(el('line', { x1: xm + r * 6, y1: 10, x2: xm + r * 46, y2: 10, stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') })));
      s.append(el('circle', { cx: xm, cy: 10, r: 5, fill: '#fff', ...ink }));
    } else {
      // Räder fest auf Welle I, Losräder auf Welle II, Schaltmuffe dazwischen
      PX.forEach((x, i) => { rd(x, Y1, R[i][0]); rd(x, Y2, R[i][1]); });
      const xm = (PX[0] + PX[1]) / 2;
      rect(s, xm - 9, Y2 - 22, 18, 44, '#9fb8d4', C.STAHLRAND);
      [PX[0] + 14, PX[1] - 20].forEach((x) => rect(s, x, Y2 - 14, 6, 28, KUPPL, KUPPL_R, 1));
      s.append(el('line', { x1: xm, y1: Y2 - 22, x2: xm, y2: Y2 - 44, ...ink }));
      s.append(el('circle', { cx: xm, cy: Y2 - 44, r: 5, fill: '#fff', ...ink }));
      [-1, 1].forEach((r) => s.append(el('line', { x1: xm + r * 6, y1: Y2 - 44, x2: xm + r * 40, y2: Y2 - 44, stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') })));
    }
    zLabel(s, 1, PX[0] - 26, Y1 - 4);
    zLabel(s, 2, PX[0] - 26, Y2 + R[0][1] - 4);
    zLabel(s, 3, art === 'schieberad' ? PX[0] + 50 : PX[1] - 26, Y1 - 4);
    zLabel(s, 4, PX[1] + 26, Y2 + R[1][1] - 4);
  }
  if (zeige.includes('drehzahl')) {
    const ab = s.childNodes.length;
    const nA = o.nA ?? 1000;
    const ns = nAus(nA, zs);
    const cx = 505, k = 95 / Math.max(...ns.map((n) => Math.abs(Math.log(n / nA))), Math.log(2));
    const X = (n: number) => cx + k * Math.log(n / nA);
    titel(395, 30, 'Drehzahlbild');
    s.append(el('line', { x1: 380, y1: Y1, x2: 615, y2: Y1, stroke: C.GRAU, 'stroke-width': 1.4 }));
    s.append(el('line', { x1: 380, y1: Y2, x2: 615, y2: Y2, stroke: C.GRAU, 'stroke-width': 1.4 }));
    txt(s, 622, Y1 + 6, 'I', { 'font-size': 16 });
    txt(s, 622, Y2 + 6, 'II', { 'font-size': 16 });
    txt(s, 380, Y2 + 70, 'langsamer ←', { 'font-size': 15, fill: C.GRAU });
    txt(s, 615, Y2 + 70, '→ schneller', { 'font-size': 15, fill: C.GRAU, 'text-anchor': 'end' });
    ns.forEach((n, i) => {
      s.append(el('line', { x1: cx, y1: Y1, x2: X(n), y2: Y2, stroke: C.L, 'stroke-width': 3 }));
      s.append(el('circle', { cx: X(n), cy: Y2, r: 6, fill: C.L }));
      txt(s, X(n), Y2 + 24 + 18 * i, 'n' + SUB[i] + (o.werte ? ' = ' + Math.round(n) : ''), { 'font-size': 14, 'text-anchor': 'middle', 'font-style': 'italic' });
    });
    s.append(el('circle', { cx, cy: Y1, r: 6, fill: C.L }));
    txt(s, cx, Y1 - 14, 'nₐ' + (o.werte ? ' = ' + nA : ''), { 'font-size': 14, 'text-anchor': 'middle', 'font-style': 'italic' });
    if (unten) schieben(ab, -360, 345);
  }
  if (zeige.includes('kraft')) {
    const ab = s.childNodes.length;
    const KP = PX; // senkrechte Striche = Lage der Radpaare
    titel(30, 360, 'Kraftflussbild');
    KP.forEach((x) => s.append(el('line', { x1: x, y1: 368, x2: x, y2: 472, stroke: C.GRAU, 'stroke-width': 1 })));
    [0, 1].forEach((i) => {
      const y = 378 + i * 50;
      s.append(el('path', { d: `M40,${y} L${KP[i]},${y} L${KP[i]},${y + 24} L330,${y + 24}`, fill: 'none', stroke: C.L, 'stroke-width': 2.6 }));
      s.append(el('path', { d: `M330,${y + 19} L342,${y + 24} L330,${y + 29}z`, fill: C.L }));
      txt(s, 350, y + 30, 'n' + SUB[i], { 'font-size': 15, 'font-style': 'italic' });
    });
    schieben(ab, 0, dK);
  }
  return s;
}
