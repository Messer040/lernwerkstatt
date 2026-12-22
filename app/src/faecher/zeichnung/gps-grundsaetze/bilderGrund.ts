// Bilder zu den GPS-Grundsätzen (ISO 8015) und Grössenmassen (eigene Zeichnungen, keine Buchbilder).
// Weisser Stil. Die Bilder zeigen die Situation, nie die Antwort.
// zeichnungsblatt: Blatt mit Teil, Schriftfeld, Zusatzzeilen und Sprechblase.
// welleAngabe: Welle (oder Bohrung) mit Mass-Spezifikation, Toleranzindikator, Formfehler, Messstellen.
// parteien: zwei Beteiligte mit Gegenstand dazwischen. hierarchieRegel, datensatz, grenzeTeile, pruefraum, blech.
import { C, LB, blatt, el, line, massH, mittellinie, ref, txt } from '../../../core/draw/svg';
import { hinweislinie, indikator, indikatorBreite, stellenKreuz, tedMass } from '../../../core/draw/gps';
import type { GtZeile } from '../../../core/gps';
import { spez } from './bilder14405';

type S = SVGSVGElement;
const FILL = '#eef2f7';
const BOX = '#dbe8f6';
const FS = 18;

export const rect = (s: S, x: number, y: number, w: number, h: number, fill = FILL, sw: number = LB.breit, o: Record<string, string | number> = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': sw, ...o }));
export const poly = (s: S, pts: number[][], fill = FILL, sw: number = LB.breit) =>
  s.append(el('polygon', { points: pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': sw, 'stroke-linejoin': 'round' }));
export const schraffur = (s: S, x: number, y: number, w: number, h: number) => {
  rect(s, x, y, w, h, FILL);
  s.append(el('rect', { x, y, width: w, height: h, fill: ref(s, 'hat'), opacity: 0.55, stroke: C.INK, 'stroke-width': LB.breit }));
};
/** Kasten mit runden Ecken und zentriertem Text (eine oder zwei Zeilen). */
export const kasten = (s: S, x: number, y: number, w: number, h: number, zeilen: string[], o: { fill?: string; farbe?: string; fett?: boolean; fs?: number } = {}) => {
  s.append(el('rect', { x, y, width: w, height: h, rx: 6, fill: o.fill ?? BOX, stroke: C.STAHLRAND, 'stroke-width': 1.4 }));
  const fs = o.fs ?? FS, z0 = y + h / 2 - ((zeilen.length - 1) * fs * 1.25) / 2 + fs * 0.35;
  zeilen.forEach((t, i) => txt(s, x + w / 2, z0 + i * fs * 1.25, t, { 'text-anchor': 'middle', 'font-size': fs, fill: o.farbe ?? C.INK, 'font-weight': o.fett ? 600 : 400 }));
};
/** Sprechblase mit Spitze nach links unten (zu einer Person oder einem Teil). */
export const blase = (s: S, x: number, y: number, w: number, zeilen: string[], spitze: [number, number]) => {
  const h = 22 + zeilen.length * 24;
  const bx = Math.min(Math.max(spitze[0] - 40, x + 16), x + w - 44);
  s.append(el('path', { d: `M${bx},${y + h} L${spitze[0]},${spitze[1]} L${bx + 26},${y + h}`, fill: '#fff8e1', stroke: C.V, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));
  s.append(el('rect', { x, y, width: w, height: h, rx: 12, fill: '#fff8e1', stroke: C.V, 'stroke-width': 1.6 }));
  s.append(el('line', { x1: bx + 2, y1: y + h, x2: bx + 24, y2: y + h, stroke: '#fff8e1', 'stroke-width': 3 }));
  zeilen.forEach((t, i) => txt(s, x + w / 2, y + 30 + i * 24, t, { 'text-anchor': 'middle', 'font-size': FS, fill: C.INK }));
  return h;
};
/** Einfache Person (Kopf und Rumpf). */
export const person = (s: S, x: number, y: number, farbe: string = C.GRAU) => {
  s.append(el('circle', { cx: x, cy: y, r: 13, fill: '#fff', stroke: farbe, 'stroke-width': 2 }));
  s.append(el('path', { d: `M${x - 22},${y + 52} Q${x - 22},${y + 18} ${x},${y + 18} Q${x + 22},${y + 18} ${x + 22},${y + 52} Z`, fill: '#fff', stroke: farbe, 'stroke-width': 2 }));
};
/** Kleines Zeichnungsblatt als Symbol (mit Schriftfeld und einem Teil). */
export const blattSymbol = (s: S, x: number, y: number, w = 90, h = 64) => {
  rect(s, x, y, w, h, '#fff', 1.4);
  rect(s, x + w * 0.55, y + h * 0.7, w * 0.4, h * 0.25, '#fff', 1);
  rect(s, x + w * 0.12, y + h * 0.18, w * 0.38, h * 0.36, FILL, 1.4);
  s.append(el('circle', { cx: x + w * 0.31, cy: y + h * 0.36, r: h * 0.09, fill: '#fff', stroke: C.INK, 'stroke-width': 1 }));
};
/** Messuhr als Symbol. */
export const messuhr = (s: S, cx: number, cy: number, r = 30) => {
  s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    line(s, cx + (r - 7) * Math.cos(a), cy + (r - 7) * Math.sin(a), cx + (r - 2) * Math.cos(a), cy + (r - 2) * Math.sin(a), { stroke: C.GRAU });
  }
  line(s, cx, cy, cx + r * 0.55, cy - r * 0.55, { stroke: C.V, 'stroke-width': 2.4 });
  rect(s, cx - 5, cy + r, 10, 18, '#d8dde3', 1.2);
  line(s, cx, cy + r + 18, cx, cy + r + 34, { 'stroke-width': 3 });
};

// ---------------------------------------------------------------- Zeichnungsblatt

export type Teil = 'welle' | 'platte' | 'quader' | 'kegel' | 'teile';

/** Teil im Feld x 40 … 320, y 30 … 200, Spezifikation darüber oder daran. */
function teilZeichnen(s: S, teil: Teil, sp: string[]) {
  if (teil === 'welle') {
    rect(s, 70, 100, 230, 60);
    mittellinie(s, 58, 130, 312, 130);
    if (sp.length) { spez(s, 185, 80, sp, { fs: 20 }); line(s, 185, 100, 185, 160, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); line(s, 185, 85, 185, 100); }
  } else if (teil === 'platte') {
    rect(s, 70, 90, 230, 120);
    s.append(el('circle', { cx: 185, cy: 150, r: 30, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
    mittellinie(s, 145, 150, 225, 150); mittellinie(s, 185, 110, 185, 190);
    if (sp.length) {
      // Hinweislinie radial, Masszahl direkt über dem Absatz
      const a = (-3 * Math.PI) / 4, hx = 185 + 30 * Math.cos(a), hy = 150 + 30 * Math.sin(a), x0 = hx - (hy - 62), w = sp.join(' ').length * 12 + 16;
      s.append(el('polyline', { points: `${hx},${hy} ${x0},62 ${x0 + w},62`, fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal, 'marker-start': ref(s, 'D') }));
      spez(s, x0 + w / 2 + 4, 54, sp, { fs: 20 });
    }
  } else if (teil === 'quader') {
    rect(s, 80, 90, 200, 90);
    massH(s, 80, 280, 222, '', 182);
    if (sp.length) spez(s, 180, 214, sp, { fs: 20 });
  } else if (teil === 'kegel') {
    poly(s, [[80, 80], [290, 115], [290, 175], [80, 210]]);
    mittellinie(s, 66, 145, 304, 145);
    if (sp.length) { spez(s, 185, 62, sp, { fs: 20 }); line(s, 185, 97.5, 185, 192.5, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') }); line(s, 185, 67, 185, 97.5); }
  } else {
    // Zylinder und Platte mit zwei parallelen Flächen
    rect(s, 60, 110, 120, 50);
    mittellinie(s, 50, 135, 190, 135);
    rect(s, 210, 80, 100, 110);
  }
}

/**
 * Zeichnungsblatt mit Teil und Schriftfeld (rechts unten).
 * zeilen: Angaben links unten (z. B. Allgemeintoleranzen). kopf: Angabe direkt über dem Schriftfeld.
 * blase: Sprechblase einer Person rechts oben.
 */
export function zeichnungsblatt(o: { teil: Teil; spez?: string[]; zeilen?: string[]; kopf?: string[][]; blase?: string[]; benennung?: string; markKopf?: boolean }): S {
  const s = blatt(360, 'Zeichnungsblatt mit Schriftfeld');
  s.append(el('rect', { x: 14, y: 14, width: 612, height: 332, fill: 'none', stroke: C.INK, 'stroke-width': 1.4 }));
  teilZeichnen(s, o.teil, o.spez ?? []);
  // Schriftfeld
  const fx = 390, fy = 268, fw = 236, fh = 78;
  rect(s, fx, fy, fw, fh, '#fff', 1.4);
  line(s, fx, fy + 39, fx + fw, fy + 39);
  txt(s, fx + 10, fy + 27, o.benennung ?? 'Benennung: Welle', { 'font-size': 18, fill: C.INK });
  txt(s, fx + 10, fy + 66, 'Massstab 1 : 1', { 'font-size': 18, fill: C.GRAU });
  (o.kopf ?? []).forEach((k, i, a) => spez(s, 410, fy - 16 - (a.length - 1 - i) * 30, k, { fs: 20 }));
  (o.zeilen ?? []).forEach((z, i) => txt(s, 34, 280 + i * 28, z, { 'font-size': 17, fill: C.L }));
  if (o.blase) {
    person(s, 590, 150);
    blase(s, 340, 40, 270, o.blase, [578, 140]);
  }
  return s;
}

// ---------------------------------------------------------------- Welle mit Angaben

/**
 * Welle (Achse waagrecht) mit Spezifikation oben. Optional:
 * stufen = Bund in der Mitte, ind = Toleranzindikator unten mit Hinweislinie, krumm = Formfehler übertrieben,
 * lp = Zweipunktmasse an zwei Stellen, notiz = Zeile unten, bohrung = Bohrung im Schnitt statt Welle.
 */
export function welleAngabe(o: { spez: string[]; ind?: GtZeile[]; stufen?: boolean; krumm?: boolean; lp?: boolean; notiz?: string[]; bohrung?: boolean; titel?: string; ted?: string; achse?: boolean }): S {
  const unten = (o.ind || o.ted ? 70 : 0) + (o.notiz?.length ?? 0) * 28;
  const s = blatt(200 + unten, o.titel ?? (o.bohrung ? 'Bohrung mit Mass-Spezifikation' : 'Welle mit Mass-Spezifikation'));
  spez(s, 320, 46, o.spez, { fs: 21 });
  const xa = 130, xb = 510, cy = 115, r = 34;
  let yU = cy + r;
  if (o.bohrung) {
    schraffur(s, xa, cy - r - 26, xb - xa, 26);
    schraffur(s, xa, cy + r, xb - xa, 26);
    // Kanten der leeren Bohrung an beiden Stirnseiten (TB S. 74)
    line(s, xa, cy - r, xa, cy + r, { 'stroke-width': LB.breit });
    line(s, xb, cy - r, xb, cy + r, { 'stroke-width': LB.breit });
    mittellinie(s, xa - 14, cy, xb + 14, cy);
    yU = cy + r + 26;
  } else if (o.krumm) {
    const b = 16, n = 40, ob: number[][] = [], un: number[][] = [], cx = (xa + xb) / 2, hl = (xb - xa) / 2;
    for (let i = 0; i <= n; i++) { const u = -1 + (2 * i) / n, d = b * (1 - u * u); ob.push([cx + u * hl, cy - r + d]); un.push([cx + u * hl, cy + r + d]); }
    poly(s, [...ob, ...un.reverse()]);
    mittellinie(s, xa - 14, cy, xb + 14, cy);
    yU = cy + r + b;
    if (o.lp) for (const u of [-0.6, 0.35]) {
      const x = cx + u * hl, d = b * (1 - u * u);
      line(s, x, cy - r + d, x, cy + r + d, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D'), stroke: C.L });
      txt(s, x + 8, cy + d + 7, 'LP', { 'font-size': FS, fill: C.L, 'font-weight': 600 });
    }
  } else if (o.stufen) {
    rect(s, xa, cy - r + 10, 110, 2 * r - 20);
    rect(s, xb - 110, cy - r + 10, 110, 2 * r - 20);
    rect(s, xa + 110, cy - r, xb - xa - 220, 2 * r);
    mittellinie(s, xa - 14, cy, xb + 14, cy);
  } else {
    rect(s, xa, cy - r, xb - xa, 2 * r);
    mittellinie(s, xa - 14, cy, xb + 14, cy);
    if (o.lp) for (const x of [200, 430]) {
      line(s, x, cy - r, x, cy + r, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D'), stroke: C.L });
      txt(s, x + 8, cy + 7, 'LP', { 'font-size': FS, fill: C.L, 'font-weight': 600 });
    }
  }
  // Masslinie des Durchmessers (Bezug der Spezifikation)
  // Masslinie des Durchmessers mit Pfeilen innen, Masszahl in der Verlängerung (NA S. 60)
  const kx = 320, kr = o.krumm ? 16 : 0, yt = cy - r + kr, yb = cy + r + kr;
  line(s, kx, yt, kx, yb, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  line(s, kx, 56, kx, yt);
  let y = yU + 24;
  if (o.ted) {
    // Bestimmter Querschnitt: Schnittlinie bei xs, Lage mit TED-Mass ab der linken Stirnfläche
    const xs = 250;
    line(s, xs, cy - r - 12, xs, cy + r + 12, { stroke: C.V, 'stroke-width': 2.2 });
    line(s, xa, yU + 2, xa, yU + 44); line(s, xs, cy + r + 12, xs, yU + 44);
    line(s, xa, yU + 38, xs, yU + 38, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    tedMass(s, (xa + xs) / 2, yU + 22, o.ted);
    y += 70;
  }
  if (o.ind) {
    const w = indikatorBreite(o.ind);
    if (o.achse) {
      // Abgeleitetes Element (Achse): Hinweislinie in der Verlängerung der Masslinie
      const x = 360, m = indikator(s, x, y + 8, o.ind);
      hinweislinie(s, [[x, m.ym], [320, m.ym], [320, yU + (o.bohrung ? -26 : 0)]]);
    } else {
      const x = 320 - w / 2, m = indikator(s, x, y + 8, o.ind);
      hinweislinie(s, [[x + w, m.ym], [x + w + 30, m.ym], [x + w + 30, yU]]);
    }
    y += 70;
  }
  (o.notiz ?? []).forEach((t, i) => txt(s, 320, y + 8 + i * 28, t, { 'font-size': FS, 'text-anchor': 'middle', fill: C.INK }));
  return s;
}

// ---------------------------------------------------------------- Übrige Bilder

/** Zwei Beteiligte mit dem Gegenstand dazwischen (Zeichnung, Werkstück). Unter jedem: Rolle und Aufgabe. */
export function parteien(o: { links: string[]; rechts: string[]; mitte: string; rechtsUhr?: boolean }): S {
  const s = blatt(260, 'Zwei Beteiligte');
  person(s, 90, 50);
  person(s, 550, 50);
  o.links.forEach((t, i) => txt(s, 90, 140 + i * 26, t, { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': i === 0 ? 600 : 400, fill: i === 0 ? C.INK : C.GRAU }));
  o.rechts.forEach((t, i) => txt(s, 550, 140 + i * 26, t, { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': i === 0 ? 600 : 400, fill: i === 0 ? C.INK : C.GRAU }));
  blattSymbol(s, 270, 40, 100, 70);
  if (o.rechtsUhr) messuhr(s, 450, 56, 24);
  line(s, 170, 80, 255, 80, { stroke: C.L, 'stroke-width': 2.4, 'marker-end': ref(s, 'L') });
  line(s, 385, 80, o.rechtsUhr ? 415 : 470, 80, { stroke: C.L, 'stroke-width': 2.4, 'marker-end': ref(s, 'L') });
  txt(s, 320, 140, o.mitte, { 'font-size': FS, 'text-anchor': 'middle', fill: C.L });
  return s;
}

/** Drei Stufen der GPS-Normen. Regel R steht oben, die unterste Norm sagt nichts dazu. */
export function hierarchieRegel(): S {
  const s = blatt(260, 'Regel in der obersten Stufe');
  const namen = ['Fundamentale GPS-Normen', 'Allgemeine GPS-Normen', 'Komplementäre GPS-Normen'];
  namen.forEach((n, i) => {
    const y = 18 + i * 78;
    kasten(s, 40, y, 400, 58, [n], { fill: i === 0 ? BOX : '#f2f4f7', fett: true });
    if (i < 2) line(s, 240, y + 58, 240, y + 76, { 'stroke-width': 1.4, 'marker-end': ref(s, 'D') });
  });
  kasten(s, 470, 22, 150, 50, ['Regel R'], { fill: '#fff', farbe: C.L, fett: true });
  kasten(s, 470, 178, 150, 50, ['zu R: nichts'], { fill: '#fff', farbe: C.GRAU });
  txt(s, 545, 140, 'R gilt?', { 'font-size': 20, 'text-anchor': 'middle', fill: C.V, 'font-weight': 700 });
  return s;
}

/** Produktdefinitionsdaten mit Klassifizierungscode 3: Modell und vereinfachte Zeichnung. */
export function datensatz(): S {
  const s = blatt(270, 'Datensatz mit Modell und vereinfachter Zeichnung');
  kasten(s, 200, 10, 240, 40, ['Klassifizierungscode 3'], { fill: '#fff', fett: true });
  // Modell: Quader isometrisch mit Bohrung
  const x = 90, y = 110;
  poly(s, [[x, y], [x + 120, y - 40], [x + 200, y], [x + 80, y + 40]], '#dbe8f6');
  poly(s, [[x, y], [x + 80, y + 40], [x + 80, y + 110], [x, y + 70]], '#c5d6ea');
  poly(s, [[x + 80, y + 40], [x + 200, y], [x + 200, y + 70], [x + 80, y + 110]], '#eef2f7');
  s.append(el('ellipse', { cx: x + 100, cy: y, rx: 26, ry: 13, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  txt(s, 150, 252, 'Entwurfsmodell (3D)', { 'font-size': FS, 'text-anchor': 'middle' });
  // vereinfachte Zeichnung
  blattSymbol(s, 400, 80, 160, 120);
  txt(s, 480, 252, 'vereinfachte Zeichnung', { 'font-size': FS, 'text-anchor': 'middle' });
  txt(s, 336, 150, '+', { 'font-size': 34, 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

/** Zahlengerade mit Höchstmass und zwei gemessenen Teilen. */
export function grenzeTeile(grenze: string, a: string, b: string): S {
  const s = blatt(200, 'Zwei Teile an der Grenze');
  line(s, 40, 120, 600, 120, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  txt(s, 600, 150, 'mm', { 'font-size': FS, 'text-anchor': 'end', fill: C.GRAU });
  const xg = 320;
  line(s, xg, 50, xg, 150, { stroke: C.L, 'stroke-width': 3 });
  txt(s, xg, 40, `Höchstmass ${grenze}`, { 'font-size': FS, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
  for (const [x, t, n] of [[230, b, '2'], [410, a, '1']] as [number, string, string][]) {
    s.append(el('circle', { cx: x, cy: 120, r: 8, fill: C.V }));
    txt(s, x, 180, `Teil ${n}: ${t}`, { 'font-size': FS, 'text-anchor': 'middle', fill: C.V, 'font-weight': 600 });
  }
  return s;
}

/** Messraum: Teil auf der Messplatte, Thermometer mit unbekannter Temperatur. */
export function pruefraum(): S {
  const s = blatt(260, 'Teil im Messraum');
  s.append(el('rect', { x: 60, y: 190, width: 360, height: 26, fill: '#c9ced6', stroke: C.INK, 'stroke-width': 1.4 }));
  rect(s, 120, 130, 160, 60);
  mittellinie(s, 108, 160, 292, 160);
  messuhr(s, 200, 70, 26);
  // Thermometer
  const tx = 520;
  s.append(el('rect', { x: tx - 10, y: 40, width: 20, height: 150, rx: 10, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6 }));
  s.append(el('circle', { cx: tx, cy: 200, r: 18, fill: C.V, stroke: C.INK, 'stroke-width': 1.6 }));
  s.append(el('rect', { x: tx - 5, y: 110, width: 10, height: 90, fill: C.V }));
  for (let i = 0; i < 6; i++) line(s, tx + 10, 60 + i * 22, tx + 20, 60 + i * 22);
  txt(s, tx + 30, 115, '? °C', { 'font-size': 22, fill: C.V, 'font-weight': 700 });
  txt(s, 240, 248, 'Messplatte', { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

/** Dünnes Blech: frei aufgelegt (biegt sich durch) oder eingespannt mit Bezugsstellen und Anzugsmoment. */
export function blech(spann: boolean): S {
  const s = blatt(260, spann ? 'Dünnes Blech in der Einspannung' : 'Dünnes Blech biegt sich durch');
  const xa = 90, xb = 550, y = 120, d = 8;
  if (!spann) {
    // Zwei Auflagen, Blech hängt durch
    const pts: number[][] = [], un: number[][] = [];
    for (let i = 0; i <= 40; i++) { const u = i / 40, x = xa + u * (xb - xa), f = 40 * Math.sin(Math.PI * u); pts.push([x, y + f]); un.push([x, y + f + d]); }
    poly(s, [...pts, ...un.reverse()]);
    for (const x of [xa + 30, xb - 30]) s.append(el('polygon', { points: `${x},${y + d + 2} ${x - 16},${y + 36} ${x + 16},${y + 36}`, fill: '#c9ced6', stroke: C.INK, 'stroke-width': 1.4 }));
    line(s, 320, 60, 320, 104, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    txt(s, 332, 70, 'Eigengewicht', { 'font-size': FS, fill: C.F });
    line(s, xa, y - 4, xb, y - 4, { stroke: C.GRAU, 'stroke-dasharray': '6 5' });
    txt(s, 320, 222, 'Blech 1 mm dick, aufgelegt', { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  } else {
    rect(s, xa, y, xb - xa, d);
    for (const x of [140, 320, 500]) {
      s.append(el('rect', { x: x - 18, y: y + d, width: 36, height: 36, fill: '#c9ced6', stroke: C.INK, 'stroke-width': 1.4 }));
      s.append(el('rect', { x: x - 6, y: y - 46, width: 12, height: 46, fill: '#d8dde3', stroke: C.INK, 'stroke-width': 1.2 }));
      s.append(el('rect', { x: x - 16, y: y - 60, width: 32, height: 16, fill: '#d8dde3', stroke: C.INK, 'stroke-width': 1.2 }));
      stellenKreuz(s, x, y + d + 52, C.INK);
    }
    txt(s, 320, 40, 'Anzugsmoment je Schraube 5 N·m', { 'font-size': FS, 'text-anchor': 'middle', fill: C.M });
    txt(s, 320, 222, 'aufgespannt an den Bezugsstellen', { 'font-size': FS, 'text-anchor': 'middle', fill: C.GRAU });
  }
  return s;
}
