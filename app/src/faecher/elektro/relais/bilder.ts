// Bilder für das Kapitel «Relais und Selbsthaltung».
// Farben: Strom grün (C.M), Gesamtspannung blau (C.L), Teilspannung magenta (C.F),
// Ergebnis violett (C.R), Hervorhebung und Magnetfeld orange (C.V).
// Schrift 15–21 px, damit das Bild am Handy lesbar bleibt.
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';

const dr = { 'stroke-width': 1.8 };
const fett = { 'font-weight': 600 };
const mitte = { 'text-anchor': 'middle' };
const AN = { stroke: C.M, 'stroke-width': 4 };

/** Kasten mit Ergebnis (violett) unten im Bild. */
function ergebnis(s: SVGSVGElement, y: number, t: string) {
  const w = Math.min(620, 28 + t.length * 10.4);
  s.append(el('rect', { x: 320 - w / 2, y: y - 24, width: w, height: 36, rx: 6, fill: '#f1ecfa', stroke: C.R, 'stroke-width': 1.4 }));
  txt(s, 320, y + 1, t, { ...mitte, fill: C.R, ...fett, 'font-size': 19 });
}

/** Oranger Rahmen um ein Element. */
function rahmen(s: SVGSVGElement, x: number, y: number, w: number, h: number) {
  s.append(el('rect', { x, y, width: w, height: h, rx: 6, fill: 'none', stroke: C.V, 'stroke-width': 3 }));
}

export type KontaktArt = 'schliesser' | 'oeffner';

/**
 * Kontakt senkrecht zwischen y1 (oben) und y2 (unten) bei x.
 * zu = Kontakt geschlossen. taster: Betätigung links (Druckknopf), Name daneben.
 */
function kontakt(s: SVGSVGElement, x: number, y1: number, y2: number, art: KontaktArt, zu: boolean, o: { taster?: boolean; name?: string; sub?: string; an?: boolean } = {}) {
  const st = o.an ? AN : dr;
  const h = y2 - y1;
  // Anschlüsse
  line(s, x, y1, x, y1 + h * 0.18, st);
  line(s, x, y2, x, y2 - h * 0.18, st);
  const py = y2 - h * 0.18; // Drehpunkt unten
  const ty = y1 + h * 0.18; // fester Kontakt oben
  if (art === 'oeffner') {
    // Haken am festen Kontakt
    line(s, x, ty, x + 14, ty, dr);
    line(s, x + 14, ty, x + 14, ty + 6, dr);
  }
  // Hebel
  let ex: number, ey: number;
  if (art === 'schliesser') {
    if (zu) { ex = x + 3; ey = ty; } else { ex = x - 18; ey = ty + 4; }
  } else {
    if (zu) { ex = x + 18; ey = ty + 2; } else { ex = x - 16; ey = ty + 6; }
  }
  line(s, x, py, ex, ey, { 'stroke-width': 2.4, stroke: o.an ? C.M : C.INK });
  s.append(el('circle', { cx: x, cy: py, r: 2.6, fill: C.INK }));
  // Taster: gestrichelte Wirklinie und Druckknopf links
  if (o.taster) {
    const my = (py + ey) / 2, mx = (x + ex) / 2;
    line(s, mx - 2, my, x - 42, my, { 'stroke-dasharray': '5 4', 'stroke-width': 1.4 });
    line(s, x - 42, my - 10, x - 42, my + 10, { 'stroke-width': 2 });
    line(s, x - 42, my - 10, x - 48, my - 10, { 'stroke-width': 2 });
    line(s, x - 42, my + 10, x - 48, my + 10, { 'stroke-width': 2 });
    if (o.name) txt(s, x - 56, my - 4, o.name, { 'text-anchor': 'end', ...fett, 'font-size': 18 });
    if (o.sub) txt(s, x - 56, my + 16, o.sub, { 'text-anchor': 'end', 'font-size': 17, fill: C.GRAU });
  } else if (o.name) {
    txt(s, x + 24, (y1 + y2) / 2 + 2, o.name, { ...fett, 'font-size': 18 });
    if (o.sub) txt(s, x + 24, (y1 + y2) / 2 + 20, o.sub, { 'font-size': 17, fill: C.GRAU });
  }
}

export interface SH {
  /** Taster S1 (Aus, Öffner) gedrückt */
  s1?: boolean;
  /** Taster S2 (Ein, Schliesser) gedrückt */
  s2?: boolean;
  /** Relais angezogen: Kontakt K1 geschlossen */
  k1?: boolean;
  U?: string;
  Rv?: string;
  I?: string;
  Usp?: string;
  Urv?: string;
  /** Stromweg grün zeigen (Standard: ja) */
  strom?: boolean;
  hervor?: 'S1' | 'S2' | 'K1' | 'Rv' | 'Spule';
  ergebnis?: string;
  titel?: string;
  /** Zeile oben rechts, z. B. «S2 gedrückt» */
  zustand?: string;
}

/** Fliesst Strom? Und über welchen Zweig? */
export function stromweg(o: { s1?: boolean; s2?: boolean; k1?: boolean }): 'aus' | 'S2' | 'Rv' {
  if (o.s1) return 'aus';
  if (o.s2) return 'S2';
  if (o.k1) return 'Rv';
  return 'aus';
}

/**
 * Selbsthaltung als senkrechter Stromlaufplan (wie im Buch, Bild 4):
 * + → S1 (Aus, Öffner) → [S2 (Ein, Schliesser) parallel zu K1-Kontakt + Rv] → Spule K1 → −.
 */
export function selbsthaltung(o: SH = {}) {
  const H = o.ergebnis ? 500 : 455;
  const s = blatt(H, o.titel ?? 'Selbsthaltung mit Sparwiderstand');
  const X = 230, XL = 150, XR = 310, YT = 40, YB = 425;
  const weg = o.strom === false ? 'aus' : stromweg(o);
  const fl = weg !== 'aus';
  const w = (a: boolean) => (a ? AN : dr);

  // Schienen
  line(s, 70, YT, 470, YT, { 'stroke-width': 2.4 });
  line(s, 70, YB, 470, YB, { 'stroke-width': 2.4 });
  txt(s, 56, YT + 7, '+', { ...mitte, ...fett, 'font-size': 22 });
  txt(s, 56, YB + 7, '−', { ...mitte, ...fett, 'font-size': 22 });
  // Gesamtspannung
  if (o.U) {
    line(s, 455, YT + 8, 455, YB - 8, { stroke: C.L, 'stroke-width': 3, 'marker-end': ref(s, 'L') });
    txt(s, 447, 150, o.U, { 'text-anchor': 'end', fill: C.L, ...fett, 'font-size': 19 });
  }
  if (o.zustand) txt(s, 470, YT - 12, o.zustand, { 'text-anchor': 'end', 'font-size': 17, fill: C.GRAU });

  // Hauptleitung oben bis S1
  line(s, X, YT, X, 85, w(fl));
  s.append(el('circle', { cx: X, cy: YT, r: 3.5, fill: C.INK }));
  // S1 Öffner (Aus)
  kontakt(s, X, 85, 145, 'oeffner', !o.s1, { taster: true, name: 'S1', sub: 'Aus', an: fl });
  line(s, X, 145, X, 175, w(fl));
  // Knoten A
  line(s, XL, 175, XR, 175, dr);
  if (weg === 'S2') line(s, XL, 175, X, 175, AN);
  if (weg === 'Rv') line(s, X, 175, XR, 175, AN);
  s.append(el('circle', { cx: X, cy: 175, r: 3.5, fill: C.INK }));
  // Zweig links: S2 Schliesser (Ein)
  const l = weg === 'S2';
  line(s, XL, 175, XL, 215, w(l));
  kontakt(s, XL, 215, 275, 'schliesser', !!o.s2, { taster: true, name: 'S2', sub: 'Ein', an: l });
  line(s, XL, 275, XL, 335, w(l));
  // Zweig rechts: Kontakt K1 + Rv
  const r = weg === 'Rv';
  line(s, XR, 175, XR, 190, w(r));
  kontakt(s, XR, 190, 245, 'schliesser', !!o.k1, { name: 'K1', an: r });
  line(s, XR, 245, XR, 260, w(r));
  s.append(el('rect', { x: XR - 15, y: 260, width: 30, height: 56, fill: '#fff', stroke: r ? C.M : C.INK, 'stroke-width': r ? 2.6 : 1.6 }));
  txt(s, XR + 28, 284, 'Rv', { ...fett, 'font-size': 18 });
  if (o.Rv) txt(s, XR + 28, 305, o.Rv, { 'font-size': 16, fill: C.L, ...fett });
  if (o.Urv) {
    const q = o.hervor === 'Rv' ? 10 : 0; // Platz für den Rahmen
    line(s, XR - 26 - q, 262, XR - 26 - q, 314, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    txt(s, XR - 34 - q, 294, o.Urv, { 'text-anchor': 'end', fill: C.F, ...fett, 'font-size': 16 });
  }
  line(s, XR, 316, XR, 335, w(r));
  // Knoten B
  line(s, XL, 335, XR, 335, dr);
  if (l) line(s, XL, 335, X, 335, AN);
  if (r) line(s, X, 335, XR, 335, AN);
  s.append(el('circle', { cx: X, cy: 335, r: 3.5, fill: C.INK }));
  // Spule K1
  line(s, X, 335, X, 355, w(fl));
  s.append(el('rect', { x: X - 32, y: 355, width: 64, height: 36, fill: o.k1 || fl ? '#fde7d6' : '#d7dbe2', stroke: fl ? C.M : C.INK, 'stroke-width': fl ? 2.6 : 1.6 }));
  txt(s, X - 48, 378, 'K1', { 'text-anchor': 'end', ...fett, 'font-size': 18 });
  txt(s, X + 4, 370, 'A1', { 'font-size': 16, fill: C.GRAU });
  txt(s, X + 4, 387, 'A2', { 'font-size': 16, fill: C.GRAU });
  line(s, X, 391, X, YB, w(fl));
  s.append(el('circle', { cx: X, cy: YB, r: 3.5, fill: C.INK }));
  if (o.Usp) {
    const q = o.hervor === 'Spule' ? 10 : 0;
    line(s, X + 44 + q, 355, X + 44 + q, 391, { stroke: C.F, 'stroke-width': 3, 'marker-end': ref(s, 'F') });
    txt(s, X + 54 + q, 380, o.Usp, { fill: C.F, ...fett, 'font-size': 17 });
  }
  // Strom
  if (o.I) {
    line(s, X + 16, YT + 10, X + 16, YT + 38, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
    txt(s, X + 28, YT + 32, o.I, { fill: C.M, ...fett, 'font-size': 18 });
  }

  // Hervorhebung
  if (o.hervor === 'S1') rahmen(s, X - 100, 80, 126, 70);
  if (o.hervor === 'S2') rahmen(s, XL - 100, 210, 126, 70);
  if (o.hervor === 'K1') rahmen(s, XR - 24, 186, 76, 64);
  if (o.hervor === 'Rv') rahmen(s, XR - 21, 254, 42, 68);
  if (o.hervor === 'Spule') rahmen(s, X - 40, 348, 80, 50);

  if (o.ergebnis) ergebnis(s, H - 20, o.ergebnis);
  return s;
}

/**
 * Aufbau eines Relais (eigene Zeichnung, schematisch).
 * an: Spule bestromt, Anker angezogen. nummern: Teile 1–5 mit Nummern statt Namen.
 */
export function aufbau(o: { an?: boolean; nummern?: boolean; hervor?: number; titel?: string } = {}) {
  const s = blatt(330, o.titel ?? (o.an ? 'Relais: Spule bestromt' : 'Relais: Ruhelage'));
  const an = !!o.an;
  // Joch (L-Form)
  s.append(el('path', { d: 'M150 250 L330 250 L330 112 L316 112 L316 236 L150 236 Z', fill: '#c3c8cf', stroke: C.INK, 'stroke-width': 1.4 }));
  // Eisenkern
  s.append(el('rect', { x: 160, y: 108, width: 30, height: 130, fill: '#c3c8cf', stroke: C.INK, 'stroke-width': 1.4 }));
  // Spule (Wicklung)
  s.append(el('rect', { x: 140, y: 128, width: 70, height: 100, rx: 4, fill: '#e0915a', stroke: '#9a5426', 'stroke-width': 1.4 }));
  for (let y = 136; y < 226; y += 10) line(s, 142, y, 208, y, { stroke: '#9a5426', 'stroke-width': 1 });
  // Spulenanschlüsse
  line(s, 140, 140, 90, 140, dr);
  line(s, 140, 216, 90, 216, dr);
  txt(s, 82, 145, 'A1', { 'text-anchor': 'end', 'font-size': 17 });
  txt(s, 82, 221, 'A2', { 'text-anchor': 'end', 'font-size': 17 });
  if (an) {
    line(s, 40, 140, 40, 216, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
    txt(s, 30, 184, 'I', { 'text-anchor': 'end', fill: C.M, ...fett, 'font-size': 18 });
  }
  // Magnetfeld
  if (an) {
    s.append(el('path', { d: 'M175 100 C 175 70, 300 70, 323 104', fill: 'none', stroke: C.V, 'stroke-width': 2.2, 'stroke-dasharray': '6 4' }));
    s.append(el('path', { d: 'M175 250 C 175 285, 300 285, 323 254', fill: 'none', stroke: C.V, 'stroke-width': 2.2, 'stroke-dasharray': '6 4' }));
    txt(s, 250, 300, 'Magnetfeld', { ...mitte, fill: C.V, ...fett, 'font-size': 17 });
  }
  // Anker: Drehpunkt (323, 104), links über dem Kern, rechts zum Kontakt
  const P = { x: 323, y: 104 };
  const ang = an ? 0 : (7 * Math.PI) / 180; // Ruhelage: linkes Ende oben, rechtes unten
  const pt = (dx: number) => ({ x: P.x + dx * Math.cos(ang), y: P.y + dx * Math.sin(ang) });
  const L1 = pt(-178), R1 = pt(112);
  line(s, L1.x, L1.y, R1.x, R1.y, { stroke: '#7d858e', 'stroke-width': 9, 'stroke-linecap': 'round' });
  s.append(el('circle', { cx: P.x, cy: P.y, r: 4, fill: C.INK }));
  // Rückstellfeder: vom Anker (x ≈ 230) nach oben zur festen Halterung
  const F = pt(-93);
  const top = 30;
  let d = `M${F.x} ${F.y - 5}`;
  const n = 8, hh = (F.y - 5 - top) / n;
  for (let i = 1; i <= n; i++) d += ` L${F.x + (i % 2 ? 9 : -9)} ${F.y - 5 - i * hh}`;
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
  line(s, F.x - 22, top, F.x + 22, top, { 'stroke-width': 2.4 });
  // Kontakte rechts: fester Schliesser oben, fester Öffner unten, beweglicher Kontakt am Anker
  const E = R1;
  const yNO = P.y, yNC = P.y + 112 * Math.sin((7 * Math.PI) / 180);
  s.append(el('rect', { x: 425, y: yNO - 16, width: 34, height: 10, fill: '#e2b45a', stroke: C.INK, 'stroke-width': 1.2 }));
  s.append(el('rect', { x: 425, y: yNC + 6, width: 34, height: 10, fill: '#e2b45a', stroke: C.INK, 'stroke-width': 1.2 }));
  s.append(el('rect', { x: E.x - 10, y: E.y - 6, width: 20, height: 12, fill: '#e2b45a', stroke: C.INK, 'stroke-width': 1.2 }));
  line(s, 459, yNO - 11, 514, yNO - 11, dr);
  line(s, 459, yNC + 11, 514, yNC + 11, dr);
  // Zweizeilig, damit die Schrift am Handy gross genug bleibt und das Bild nicht breiter wird
  const kz = { 'font-size': 18 };
  txt(s, 520, yNO - 26, 'Schliesser:', kz);
  txt(s, 520, yNO - 6, an ? 'zu' : 'offen', kz);
  txt(s, 520, yNC + 18, 'Öffner:', kz);
  txt(s, 520, yNC + 38, an ? 'offen' : 'zu', kz);
  // Teile benennen
  const teile: [number, string, number, number, number, number][] = [
    // nr, name, Punkt am Teil (x, y), Beschriftung (x, y)
    [1, 'Spule', 175, 205, 250, 210],
    [2, 'Eisenkern', 175, 112, 100, 95],
    [3, 'Anker', L1.x + 40, (L1.y + P.y) / 2 + (an ? 0 : -3), 60, 50],
    [4, 'Rückstellfeder', F.x + 9, (F.y + top) / 2, 390, 45],
    [5, 'Kontakt', 442, yNC + 16, 470, 200],
  ];
  teile.forEach(([nr, name, px, py, lx, ly]) => {
    const her = o.hervor === nr;
    line(s, px, py, lx, ly - 5, { stroke: her ? C.V : '#8a939d', 'stroke-width': her ? 2 : 1 });
    if (o.nummern) {
      s.append(el('circle', { cx: lx, cy: ly - 5, r: 13, fill: her ? '#fde7d6' : '#fff', stroke: her ? C.V : C.INK, 'stroke-width': her ? 2.4 : 1.4 }));
      txt(s, lx, ly + 1, String(nr), { ...mitte, ...fett, 'font-size': 16 });
    } else {
      txt(s, lx + (lx < 200 ? -4 : 4), ly, name, { 'text-anchor': lx < 200 ? 'end' : 'start', 'font-size': 17, ...fett, fill: her ? C.V : C.INK });
    }
  });
  return s;
}

/** Ein Kontakt gross mit Klemmennummern. frage: Art nicht beschriften. */
export function kontaktBild(o: { art: KontaktArt; zu?: boolean; frage?: boolean; spule?: boolean; titel?: string; zustand?: string }) {
  const s = blatt(300, o.titel ?? 'Kontakt im Schaltplan');
  const X = 200;
  // Spule links daneben
  if (o.spule !== false) {
    const bestromt = o.zustand === 'an';
    s.append(el('rect', { x: 60, y: 120, width: 60, height: 40, fill: bestromt ? '#fde7d6' : '#d7dbe2', stroke: C.INK, 'stroke-width': 1.6 }));
    txt(s, 90, 108, 'K1', { ...mitte, ...fett, 'font-size': 18 });
    txt(s, 90, 186, bestromt ? 'Spule an' : 'Spule aus', { ...mitte, 'font-size': 17, fill: C.GRAU });
    line(s, 120, 140, X - 14, 140, { 'stroke-dasharray': '5 4', 'stroke-width': 1.2, stroke: C.GRAU });
  }
  // Kontakt gross (Faktor 2)
  const y1 = 60, y2 = 230, h = y2 - y1, ty = y1 + h * 0.2, py = y2 - h * 0.2;
  line(s, X, y1, X, ty, { 'stroke-width': 2.4 });
  line(s, X, y2, X, py, { 'stroke-width': 2.4 });
  if (o.art === 'oeffner') {
    line(s, X, ty, X + 30, ty, { 'stroke-width': 2.4 });
    line(s, X + 30, ty, X + 30, ty + 12, { 'stroke-width': 2.4 });
  }
  const zu = !!o.zu;
  let ex: number, ey: number;
  if (o.art === 'schliesser') { if (zu) { ex = X + 4; ey = ty; } else { ex = X - 40; ey = ty + 10; } }
  else if (zu) { ex = X + 38; ey = ty + 5; } else { ex = X - 36; ey = ty + 14; }
  line(s, X, py, ex, ey, { 'stroke-width': 3.4 });
  s.append(el('circle', { cx: X, cy: py, r: 4, fill: C.INK }));
  const k = o.art === 'schliesser' ? ['13', '14'] : ['11', '12'];
  if (!o.frage) {
    txt(s, X + 14, y1 + 10, k[0], { 'font-size': 17, fill: C.L, ...fett });
    txt(s, X + 14, y2 - 2, k[1], { 'font-size': 17, fill: C.L, ...fett });
  }
  // Beschriftung rechts
  if (!o.frage) txt(s, 330, 130, o.art === 'schliesser' ? 'Schliesser' : 'Öffner', { ...fett, 'font-size': 20 });
  else txt(s, 330, 130, 'Schliesser oder Öffner?', { ...fett, 'font-size': 18, fill: C.GRAU });
  txt(s, 330, 158, zu ? 'gezeichnet: geschlossen' : 'gezeichnet: offen', { 'font-size': 16 });
  if (!o.frage) txt(s, 330, 182, 'Klemmen ' + k.join('–'), { 'font-size': 16, fill: C.L });
  return s;
}

/**
 * Strom über der Zeit: aus → S2 drücken (Anzugstrom) → S2 los (Haltestrom) → S1 drücken (aus).
 * Werte als Text (z. B. «29 mA»), «?» bei frage. hervor = Phase 1–3.
 */
export function zeitbild(o: { Ian: string; Ih: string; frage?: boolean; hervor?: number; ergebnis?: string; titel?: string; abfall?: string }) {
  const H = o.ergebnis ? 340 : 300;
  const s = blatt(H, o.titel ?? 'Spulenstrom über der Zeit');
  const X0 = 110, X1 = 600, Y0 = 220, YA = 70, YH = 125;
  // Achsen
  line(s, X0, Y0, X1, Y0, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  line(s, X0, Y0, X0, 40, { 'stroke-width': 1.6, 'marker-end': ref(s, 'D') });
  txt(s, X0 - 10, 46, 'I', { 'text-anchor': 'end', ...fett, 'font-size': 18, fill: C.M });
  txt(s, X1, Y0 + 24, 't', { 'text-anchor': 'end', ...fett, 'font-size': 18 });
  // Phasengrenzen
  const xs = [X0, 170, 290, 470, 560];
  // Hilfslinien
  line(s, X0, YA, xs[2], YA, { stroke: '#9aa3ad', 'stroke-dasharray': '4 4' });
  line(s, X0, YH, xs[3], YH, { stroke: '#9aa3ad', 'stroke-dasharray': '4 4' });
  txt(s, X0 - 8, YA + 6, o.frage ? '?' : o.Ian, { 'text-anchor': 'end', fill: C.M, ...fett, 'font-size': 17 });
  txt(s, X0 - 8, YH + 6, o.frage ? '?' : o.Ih, { 'text-anchor': 'end', fill: C.M, ...fett, 'font-size': 17 });
  if (o.abfall) {
    const yAb = 160;
    line(s, X0, yAb, X1 - 20, yAb, { stroke: C.F, 'stroke-dasharray': '7 4', 'stroke-width': 1.6 });
    txt(s, X1 - 20, yAb - 8, o.abfall, { 'text-anchor': 'end', fill: C.F, ...fett, 'font-size': 17 });
  }
  // Hervorhebung einer Phase
  if (o.hervor) {
    const a = xs[o.hervor], b = xs[o.hervor + 1];
    s.append(el('rect', { x: a + 2, y: 50, width: b - a - 4, height: Y0 - 50, fill: '#fde7d6', opacity: 0.7 }));
  }
  // Stromverlauf
  const d = `M${xs[0]} ${Y0} L${xs[1]} ${Y0} L${xs[1]} ${YA} L${xs[2]} ${YA} L${xs[2]} ${YH} L${xs[3]} ${YH} L${xs[3]} ${Y0} L${xs[4]} ${Y0}`;
  s.append(el('path', { d, fill: 'none', stroke: C.M, 'stroke-width': 3.4 }));
  // Phasen beschriften
  const lab: [number, string, string][] = [
    [1, 'S2 drücken', 'anziehen'],
    [2, 'S2 loslassen', 'halten'],
    [3, 'S1 drücken', 'abfallen'],
  ];
  lab.forEach(([i, a, b]) => {
    const x = (xs[i] + xs[i + 1]) / 2;
    txt(s, x, Y0 + 26, a, { ...mitte, 'font-size': 17 });
    txt(s, x, Y0 + 46, b, { ...mitte, 'font-size': 17, fill: C.GRAU });
  });
  if (o.ergebnis) ergebnis(s, H - 20, o.ergebnis);
  return s;
}
