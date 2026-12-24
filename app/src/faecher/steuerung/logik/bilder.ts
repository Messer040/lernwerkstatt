// Bilder zum Kapitel «Steuern, Regeln, Logik» (Paket P51). Eigene Zeichnungen, keine Buchbilder.
// Logiksymbole als Rechtecke mit &, ≥1, 1, =1 (Funktionsplan wie Tabellenbuch S. 455 und Rechenbuch S. 108–112),
// Negation als kleiner Kreis am Ein- oder Ausgang. Stromlaufpläne mit Kontakten wie Rechenbuch S. 107–112.
// Farben: Signal 1 und Hervorhebung orange (C.V), Störgrösse magenta (C.F), Leitungen schwarz.
// Schrift mindestens 18 Einheiten (am Handy 390 px ≥ 11 px).
import { C, blatt, el, gross, line, ref, txt } from '../../../core/draw/svg';
import { NICHT, ODER, UND, E, type Ausdruck, type Bit, type Dominanz, type Gatter } from './logik';

type S = SVGSVGElement;
const fett = { 'font-weight': 600 };
const mitte = { 'text-anchor': 'middle' };
const DR = { 'stroke-width': 2 };
const HELL = '#fdf1e8';

const rechteck = (s: S, x: number, y: number, w: number, h: number, a: Record<string, string | number> = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: '#fff', stroke: C.INK, 'stroke-width': 2, ...a }));
const kreis = (s: S, x: number, y: number, r: number, a: Record<string, string | number> = {}) =>
  s.append(el('circle', { cx: x, cy: y, r, fill: '#fff', stroke: C.INK, 'stroke-width': 2, ...a }));
const punkt = (s: S, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 4, fill: C.INK }));
/** Text mit Überstrich (SVG): Linie über dem Text. */
function querTxt(s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) {
  const e = txt(s, x, y, t, o);
  const fs = Number(o['font-size'] ?? 15), w = t.length * fs * 0.58;
  const anchor = o['text-anchor'];
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  line(s, x0, y - fs * 0.82, x0 + w, y - fs * 0.82, { stroke: String(o.fill ?? C.INK), 'stroke-width': 1.6 });
  return e;
}
/** Wie txt, aber «A_n+1» mit ganzem Index n+1 (txt stellt nur Buchstaben und Ziffern tief). */
function txtN(s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) {
  if (!t.includes('_n+1')) return txt(s, x, y, t, o);
  const e = el('text', { x, y, 'font-size': 15, fill: C.INK, ...o });
  e.innerHTML = t.replace('_n+1', '<tspan dy="5" font-size="70%">n+1</tspan>');
  s.append(e);
  return e;
}
/** Signalwert neben einer Leitung (orange bei 1, grau bei 0). */
const wertTxt = (s: S, x: number, y: number, v: Bit) => txt(s, x, y, String(v), { fill: v ? C.V : C.GRAU, ...fett, 'font-size': 20, ...mitte });

export const SYMBOL: Record<Gatter, string> = { UND: '&', ODER: '≥1', NICHT: '1', NAND: '&', NOR: '≥1', XOR: '=1' };
export const NAME: Record<Gatter, string> = {
  UND: 'UND (AND)', ODER: 'ODER (OR)', NICHT: 'NICHT (NOT)', NAND: 'UND-NICHT (NAND)', NOR: 'ODER-NICHT (NOR)', XOR: 'Exklusiv-ODER (XOR)',
};
const NEG_AUS: Record<Gatter, boolean> = { UND: false, ODER: false, NICHT: true, NAND: true, NOR: true, XOR: false };

export interface Ein { n: string; neg?: boolean; v?: Bit }

/**
 * Ein Logiksymbol (Kasten) bei x, y mit Breite w und Höhe h. Eingänge gleichmässig links, Ausgang rechts Mitte.
 * Gibt die Punkte der Eingänge (vor dem Negationskreis) und des Ausgangs zurück.
 */
function kasten(s: S, x: number, y: number, w: number, h: number, sym: string, nIn: number, negIn: boolean[], negAus: boolean, hervor = false) {
  rechteck(s, x, y, w, h, hervor ? { stroke: C.V, 'stroke-width': 3, fill: HELL } : {});
  txt(s, x + w / 2, y + 34, sym, { ...mitte, 'font-size': 26, ...fett });
  const ins: [number, number][] = [];
  for (let i = 0; i < nIn; i++) {
    const yy = nIn === 1 ? y + h / 2 : y + (h * (i + 1)) / (nIn + 1);
    if (negIn[i]) { kreis(s, x - 7, yy, 6); ins.push([x - 13, yy]); } else ins.push([x, yy]);
  }
  let aus: [number, number] = [x + w, y + h / 2];
  if (negAus) { kreis(s, x + w + 7, y + h / 2, 6); aus = [x + w + 13, y + h / 2]; }
  return { ins, aus };
}

/** Einzelnes Logiksymbol mit Eingängen und Ausgang A (Funktionsplan). */
export function gatterBild(g: Gatter, o: { ein?: Ein[]; aus?: string; frage?: boolean; ohneSymbol?: boolean; titel?: string; ausWert?: Bit } = {}): S {
  const ein: Ein[] = o.ein ?? (g === 'NICHT' ? [{ n: 'E1' }] : [{ n: 'E1' }, { n: 'E2' }]);
  const h = Math.max(140, 50 * ein.length), H = Math.max(260, h + 50);
  const s = blatt(H, o.titel ?? 'Logiksymbol');
  const x = 260, y = H / 2 - h / 2;
  const { ins, aus } = kasten(s, x, y, 120, h, o.ohneSymbol ? '?' : SYMBOL[g], ein.length, ein.map((e) => !!e.neg), o.ohneSymbol ? false : NEG_AUS[g], !!o.frage);
  ein.forEach((e, i) => {
    const [xi, yi] = ins[i];
    line(s, 110, yi, xi, yi, DR);
    txt(s, 100, yi + 7, e.n, { 'text-anchor': 'end', 'font-size': 22, ...fett });
    if (e.v !== undefined) wertTxt(s, 170, yi - 10, e.v);
  });
  line(s, aus[0], aus[1], 520, aus[1], DR);
  txt(s, 530, aus[1] + 7, o.aus ?? 'A', { 'font-size': 22, ...fett, fill: o.aus?.includes('?') ? C.V : C.INK });
  if (o.ausWert !== undefined) wertTxt(s, 470, aus[1] - 10, o.ausWert);
  return gross(s, 18);
}

// ---------- Logikplan mit zwei Symbolen ----------
/** Netz: X = g1(a, b), A = g2(X, c). Eingänge dürfen negiert sein. */
export interface Netz { g1: 'UND' | 'ODER'; a: Ein; b: Ein; g2: 'UND' | 'ODER'; c: Ein; negX?: boolean }

const ein2a = (e: Ein): Ausdruck => (e.neg ? NICHT(E(e.n)) : E(e.n));
const verkn = (g: 'UND' | 'ODER', ...x: Ausdruck[]) => (g === 'UND' ? UND(...x) : ODER(...x));
export const netzX = (n: Netz): Ausdruck => verkn(n.g1, ein2a(n.a), ein2a(n.b));
export const netzAusdruck = (n: Netz): Ausdruck => verkn(n.g2, n.negX ? NICHT(netzX(n)) : netzX(n), ein2a(n.c));

export function logikplan(n: Netz, o: { werte?: Record<string, Bit>; xName?: string; aus?: string; frage?: boolean; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Logikplan');
  const k1 = kasten(s, 200, 40, 110, 140, SYMBOL[n.g1], 2, [!!n.a.neg, !!n.b.neg], false);
  const k2 = kasten(s, 400, 120, 110, 140, SYMBOL[n.g2], 2, [!!n.negX, !!n.c.neg], false, !!o.frage);
  [n.a, n.b].forEach((e, i) => {
    const [xi, yi] = k1.ins[i];
    line(s, 70, yi, xi, yi, DR);
    txt(s, 60, yi + 7, e.n, { 'text-anchor': 'end', 'font-size': 22, ...fett });
    if (o.werte) wertTxt(s, 120, yi - 10, o.werte[e.n]);
  });
  // X: Ausgang 1 → Eingang 1 von Symbol 2
  const [xo, yo] = k1.aus, [xi2, yi2] = k2.ins[0];
  line(s, xo, yo, 350, yo, DR); line(s, 350, yo, 350, yi2, DR); line(s, 350, yi2, xi2, yi2, DR);
  txt(s, 330, yo - 10, o.xName ?? 'X', { ...mitte, 'font-size': 20, fill: C.L, ...fett });
  const [xc, yc] = k2.ins[1];
  line(s, 70, yc, xc, yc, DR);
  txt(s, 60, yc + 7, n.c.n, { 'text-anchor': 'end', 'font-size': 22, ...fett });
  if (o.werte) wertTxt(s, 120, yc - 10, o.werte[n.c.n]);
  line(s, k2.aus[0], k2.aus[1], 580, k2.aus[1], DR);
  txt(s, 590, k2.aus[1] + 7, o.aus ?? 'A', { 'font-size': 22, ...fett, fill: o.aus?.includes('?') ? C.V : C.INK });
  return gross(s, 18);
}

// ---------- Funktionstabelle ----------
/** Funktionstabelle als Bild. kopf z. B. ['E1','E2','A']. A-Spalte hellblau wie im Tabellenbuch. */
export function tabelle(kopf: string[], zeilen: (string | number)[][], o: { hervor?: number; nr?: boolean; titel?: string; ausSpalten?: number } = {}): S {
  const nr = o.nr ?? false, cols = kopf.length + (nr ? 1 : 0), cw = Math.min(90, 560 / cols), rh = 34;
  const h = 30 + rh * (zeilen.length + 1);
  const s = blatt(h, o.titel ?? 'Funktionstabelle');
  const x0 = 320 - (cols * cw) / 2, y0 = 12, aus = o.ausSpalten ?? 1;
  const kopfAlle = nr ? ['Nr.', ...kopf] : kopf;
  kopfAlle.forEach((k, j) => {
    s.append(el('rect', { x: x0 + j * cw, y: y0, width: cw, height: rh, fill: '#e3e8f0', stroke: C.INK, 'stroke-width': 1.2 }));
    txtN(s, x0 + j * cw + cw / 2, y0 + 24, k, { ...mitte, 'font-size': 20, ...fett });
  });
  zeilen.forEach((z, i) => {
    const y = y0 + rh * (i + 1), werte = nr ? [i + 1, ...z] : z;
    werte.forEach((v, j) => {
      const istA = j >= cols - aus;
      const fill = o.hervor === i ? HELL : istA ? '#dcecfb' : '#fff';
      s.append(el('rect', { x: x0 + j * cw, y, width: cw, height: rh, fill, stroke: o.hervor === i ? C.V : C.INK, 'stroke-width': o.hervor === i ? 2 : 1.2 }));
      txt(s, x0 + j * cw + cw / 2, y + 24, String(v), { ...mitte, 'font-size': 20, ...(istA ? fett : {}), fill: String(v) === '?' ? C.V : C.INK });
    });
  });
  return gross(s, 18);
}

// ---------- Stromlaufplan ----------
/** Kontakt senkrecht zwischen y1 und y2 bei x. Schliesser offen, Öffner geschlossen (Ruhestellung). */
function kontakt(s: S, x: number, y1: number, y2: number, oeffner: boolean, name: string, o: { taster?: boolean; links?: boolean } = {}) {
  const hh = y2 - y1, ty = y1 + hh * 0.25, py = y2 - hh * 0.25;
  line(s, x, y1, x, ty, DR); line(s, x, py, x, y2, DR);
  let ex: number, ey: number;
  if (oeffner) { line(s, x, ty, x + 14, ty, DR); line(s, x + 14, ty, x + 14, ty + 6, DR); ex = x + 17; ey = ty + 3; }
  else { ex = x - 16; ey = ty + 2; }
  line(s, x, py, ex, ey, { 'stroke-width': 2.6 });
  if (o.taster !== false) {
    const my = (py + ey) / 2, mx = (x + ex) / 2;
    line(s, mx, my, x - 34, my, { 'stroke-dasharray': '5 4', 'stroke-width': 1.4 });
    line(s, x - 34, my - 9, x - 34, my + 9, DR);
  }
  txt(s, x - 40, (py + ty) / 2 + 7, name, { 'text-anchor': 'end', 'font-size': 20, ...fett });
}
/** Relaisspule (Rechteck) oder Leuchte (Kreis mit Kreuz) bei x zwischen y1 und y2. */
function verbraucher(s: S, x: number, y1: number, y2: number, art: 'spule' | 'leuchte', name: string) {
  const m = (y1 + y2) / 2;
  if (art === 'spule') { line(s, x, y1, x, m - 14, DR); rechteck(s, x - 22, m - 14, 44, 28); line(s, x, m + 14, x, y2, DR); }
  else {
    line(s, x, y1, x, m - 16, DR); kreis(s, x, m, 16); line(s, x, m + 16, x, y2, DR);
    const d = 16 / Math.SQRT2;
    line(s, x - d, m - d, x + d, m + d, DR); line(s, x - d, m + d, x + d, m - d, DR);
  }
  txt(s, x - 30, m + 7, name, { 'text-anchor': 'end', 'font-size': 20, ...fett });
}
function schienen(s: S, h: number, x1 = 40, x2 = 600) {
  line(s, x1, 40, x2, 40, DR); line(s, x1, h - 30, x2, h - 30, DR);
  txt(s, x1, 30, '+24 V', { 'font-size': 18 }); txt(s, x1, h - 8, '0 V', { 'font-size': 18 });
}

export type Kontaktschaltung = 'reihe' | 'parallel' | 'oeffner' | 'oeffnerParallel' | 'oeffnerReihe';
/** Grundverknüpfung als Stromlaufplan: Kontakte E1, E2 und Leuchte A. */
export function kontaktplan(art: Kontaktschaltung, o: { titel?: string } = {}): S {
  const h = 340, s = blatt(h, o.titel ?? 'Stromlaufplan');
  schienen(s, h, 60, 580);
  const oe = art === 'oeffner' || art === 'oeffnerParallel' || art === 'oeffnerReihe';
  if (art === 'reihe' || art === 'oeffnerReihe') {
    const x = 320; line(s, x, 40, x, 50, DR);
    kontakt(s, x, 50, 120, oe, 'E1'); kontakt(s, x, 120, 190, oe, 'E2');
    verbraucher(s, x, 190, h - 30, 'leuchte', 'A');
  } else if (art === 'parallel' || art === 'oeffnerParallel') {
    const xa = 250, xb = 400;
    punkt(s, xa, 40); punkt(s, xb, 40);
    kontakt(s, xa, 40, 150, oe, 'E1'); kontakt(s, xb, 40, 150, oe, 'E2');
    line(s, xa, 150, xa, 170, DR); line(s, xb, 150, xb, 170, DR); line(s, xa, 170, xb, 170, DR); punkt(s, 325, 170);
    verbraucher(s, 325, 170, h - 30, 'leuchte', 'A');
  } else {
    const x = 320;
    kontakt(s, x, 40, 160, true, 'E1');
    verbraucher(s, x, 160, h - 30, 'leuchte', 'A');
  }
  return gross(s, 18);
}

/**
 * Selbsthaltung als Stromlaufplan wie Rechenbuch S. 111–112.
 * löschdominant: (–SF1 ∥ –KF1) in Reihe mit –SF2 (Öffner) → Spule –KF1.
 * setzdominant: –SF1 ∥ (–KF1 in Reihe mit –SF2) → Spule –KF1.
 * Strompfad 3: –KF1 Schliesser → Leuchte –PF1.
 */
export function selbsthaltung(d: Dominanz, o: { titel?: string; ein?: string; aus?: string; k?: string; p?: string } = {}): S {
  const EIN = o.ein ?? '–SF1', AUS = o.aus ?? '–SF2', K = o.k ?? '–KF1', P = o.p ?? '–PF1';
  const h = 420, s = blatt(h, o.titel ?? 'Selbsthaltung');
  schienen(s, h, 60, 600);
  const x1 = 200, x2 = 340, x3 = 520, yb = h - 30;
  [x1, x2, x3].forEach((x, i) => { punkt(s, x, 40); txt(s, x + 10, 30, String(i + 1), { 'font-size': 18, fill: C.GRAU }); });
  if (d === 'loesch') {
    kontakt(s, x1, 40, 140, false, EIN);
    kontakt(s, x2, 40, 140, false, K, { taster: false });
    line(s, x1, 140, x1, 160, DR); line(s, x2, 140, x2, 160, DR); line(s, x1, 160, x2, 160, DR); punkt(s, x1, 160);
    kontakt(s, x1, 160, 250, true, AUS);
    verbraucher(s, x1, 250, yb, 'spule', K);
  } else {
    kontakt(s, x1, 40, 160, false, EIN);
    kontakt(s, x2, 40, 140, false, K, { taster: false });
    kontakt(s, x2, 140, 230, true, AUS);
    line(s, x1, 160, x1, 250, DR); line(s, x2, 230, x2, 250, DR); line(s, x1, 250, x2, 250, DR); punkt(s, x1, 250);
    verbraucher(s, x1, 250, yb, 'spule', K);
  }
  kontakt(s, x3, 40, 180, false, K, { taster: false });
  verbraucher(s, x3, 180, yb, 'leuchte', P);
  punkt(s, x1, yb); punkt(s, x3, yb);
  return gross(s, 18);
}

/** Selbsthaltung als Funktionsplan (Rechenbuch S. 111–112), Rückführung von A_n+1 auf A_n. */
export function speicherPlan(d: Dominanz, o: { titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Funktionsplan Selbsthaltung');
  const lab = (t: string, y: number, neg = false) => (neg ? querTxt : txt)(s, 70, y + 7, t, { 'text-anchor': 'end', 'font-size': 21, ...fett });
  if (d === 'loesch') {
    const k1 = kasten(s, 200, 50, 100, 130, '≥1', 2, [false, false], false);
    const k2 = kasten(s, 390, 120, 100, 130, '&', 2, [false, true], false);
    const [a, e1] = k1.ins;
    line(s, 80, a[1], a[0], a[1], DR); lab('A_n', a[1]);
    line(s, 80, e1[1], e1[0], e1[1], DR); lab('E1', e1[1]);
    line(s, k1.aus[0], k1.aus[1], 345, k1.aus[1], DR); line(s, 345, k1.aus[1], 345, k2.ins[0][1], DR); line(s, 345, k2.ins[0][1], k2.ins[0][0], k2.ins[0][1], DR);
    line(s, 80, k2.ins[1][1], k2.ins[1][0], k2.ins[1][1], DR); lab('E2', k2.ins[1][1]);
    const yo = k2.aus[1];
    line(s, k2.aus[0], yo, 590, yo, DR); punkt(s, 540, yo);
    line(s, 540, yo, 540, 20, DR); line(s, 540, 20, 150, 20, DR); line(s, 150, 20, 150, a[1], DR); punkt(s, 150, a[1]);
    txtN(s, 570, yo - 12, 'A_n+1', { ...mitte, 'font-size': 21, ...fett, fill: C.V });
  } else {
    const k1 = kasten(s, 200, 130, 100, 130, '&', 2, [true, false], false);
    const k2 = kasten(s, 390, 50, 100, 130, '≥1', 2, [false, false], false);
    line(s, 80, k2.ins[0][1], k2.ins[0][0], k2.ins[0][1], DR); lab('E1', k2.ins[0][1]);
    const [e2, an] = k1.ins;
    line(s, 80, e2[1], e2[0], e2[1], DR); lab('E2', e2[1]);
    line(s, 80, an[1], an[0], an[1], DR); lab('A_n', an[1]);
    line(s, k1.aus[0], k1.aus[1], 345, k1.aus[1], DR); line(s, 345, k1.aus[1], 345, k2.ins[1][1], DR); line(s, 345, k2.ins[1][1], k2.ins[1][0], k2.ins[1][1], DR);
    const yo = k2.aus[1];
    line(s, k2.aus[0], yo, 590, yo, DR); punkt(s, 540, yo);
    line(s, 540, yo, 540, 285, DR); line(s, 540, 285, 150, 285, DR); line(s, 150, 285, 150, an[1], DR); punkt(s, 150, an[1]);
    txtN(s, 570, yo - 12, 'A_n+1', { ...mitte, 'font-size': 21, ...fett, fill: C.V });
  }
  return gross(s, 18);
}

/** Speicherglied (Flipflop) als Kasten mit S, R und Q wie Tabellenbuch S. 452/455. */
export function flipflopBild(typ: 'SR' | 'RS', o: { titel?: string; ohneTyp?: boolean } = {}): S {
  const s = blatt(250, o.titel ?? 'Speicherglied');
  rechteck(s, 250, 50, 140, 160);
  txt(s, 320, 40, o.ohneTyp ? '?' : typ, { ...mitte, 'font-size': 22, ...fett, fill: o.ohneTyp ? C.V : C.INK });
  txt(s, 262, 100, 'S', { 'font-size': 24, ...fett }); txt(s, 262, 175, 'R', { 'font-size': 24, ...fett });
  txt(s, 378, 175, 'Q', { 'font-size': 24, ...fett, 'text-anchor': 'end' });
  line(s, 120, 92, 250, 92, DR); line(s, 120, 167, 250, 167, DR); line(s, 390, 167, 520, 167, DR);
  txt(s, 110, 99, 'E1 (EIN)', { 'text-anchor': 'end', 'font-size': 20, ...fett });
  txt(s, 110, 174, 'E2 (AUS)', { 'text-anchor': 'end', 'font-size': 20, ...fett });
  txt(s, 530, 174, 'A', { 'font-size': 22, ...fett });
  return gross(s, 18);
}

// ---------- Signalarten ----------
export type Signalart = 'analog' | 'digital' | 'binaer';
export const SIGNAL_NAME: Record<Signalart, string> = { analog: 'analoges Signal', digital: 'digitales Signal', binaer: 'binäres Signal' };
/** Verlauf eines Signals über der Zeit. */
export function signalBild(art: Signalart, o: { titel?: string; frage?: boolean } = {}): S {
  const s = blatt(270, o.titel ?? 'Signal über der Zeit');
  const x0 = 90, y0 = 220, w = 480, hh = 170;
  line(s, x0, y0, x0 + w + 20, y0, { ...DR, 'marker-end': ref(s, 'D'), stroke: C.INK });
  line(s, x0, y0, x0, y0 - hh - 20, { ...DR, 'marker-end': ref(s, 'D'), stroke: C.INK });
  txt(s, x0 + w + 10, y0 + 30, 't', { 'font-size': 20, ...fett });
  txt(s, x0 - 14, y0 - hh - 6, 'Signal', { 'font-size': 20, ...fett, 'text-anchor': 'end' });
  const st = { stroke: C.V, 'stroke-width': 3.2, fill: 'none' };
  if (art === 'analog') {
    let d = `M ${x0} ${y0 - 30}`;
    for (let i = 1; i <= 48; i++) { const x = x0 + (w * i) / 48, y = y0 - 85 - 55 * Math.sin(i / 7.5) + 15 * Math.sin(i / 2.6); d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`; }
    s.append(el('path', { d, ...st }));
  } else if (art === 'digital') {
    const stufen = [1, 2, 3, 3, 4, 5, 4, 3, 2, 2, 3, 4];
    let d = `M ${x0} ${y0}`;
    stufen.forEach((v, i) => { const x = x0 + (w * i) / stufen.length, y = y0 - v * 28; d += ` L ${x} ${y} L ${x + w / stufen.length} ${y}`; });
    s.append(el('path', { d, ...st }));
    for (let v = 1; v <= 5; v++) line(s, x0 - 6, y0 - v * 28, x0, y0 - v * 28, DR);
  } else {
    const fl = [0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0];
    let d = `M ${x0} ${y0 - 10}`;
    fl.forEach((v, i) => { const x = x0 + (w * i) / fl.length, y = v ? y0 - 130 : y0 - 10; d += ` L ${x} ${y} L ${x + w / fl.length} ${y}`; });
    s.append(el('path', { d, ...st }));
    txt(s, x0 - 12, y0 - 3, '0', { 'text-anchor': 'end', 'font-size': 20 }); txt(s, x0 - 12, y0 - 123, '1', { 'text-anchor': 'end', 'font-size': 20 });
  }
  if (o.frage) txt(s, x0 + w - 4, 40, '?', { 'font-size': 30, ...fett, fill: C.V, 'text-anchor': 'end' });
  return gross(s, 18);
}

// ---------- Steuerkette und Regelkreis (Tabellenbuch S. 458) ----------
export type Groesse = 'w' | 'x' | 'y' | 'z' | 'e';
function block(s: S, x: number, y: number, w: number, h: number, zeilen: string[], hervor = false) {
  s.append(el('rect', { x, y, width: w, height: h, rx: 8, fill: hervor ? HELL : '#eef2f7', stroke: hervor ? C.V : C.INK, 'stroke-width': hervor ? 3 : 2 }));
  zeilen.forEach((z, i) => txt(s, x + w / 2, y + h / 2 + 7 + (i - (zeilen.length - 1) / 2) * 24, z, { ...mitte, 'font-size': 20, ...fett }));
}
const pfeil = (s: S, x1: number, y1: number, x2: number, y2: number, farbe: string = C.INK) =>
  line(s, x1, y1, x2, y2, { stroke: farbe, 'stroke-width': 2.4, 'marker-end': ref(s, farbe === C.F ? 'F' : farbe === C.V ? 'V' : 'D') });
const gTxt = (s: S, x: number, y: number, g: string, frage: boolean, o: Record<string, string | number> = {}) =>
  txt(s, x, y, frage ? '?' : g, { 'font-size': 24, ...fett, 'font-style': frage ? 'normal' : 'italic', fill: frage ? C.V : C.INK, ...mitte, ...o });

/** Wirkungsplan der Steuerkette: Steuergerät → Stellglied → Steuerstrecke. Offener Wirkungsweg. */
export function steuerkette(o: { frage?: Groesse | 'block0' | 'block1' | 'block2'; namen?: [string, string, string]; titel?: string } = {}): S {
  const s = blatt(220, o.titel ?? 'Steuerkette');
  const nm = o.namen ?? ['Steuergerät', 'Stellglied', 'Steuerstrecke'];
  const bx = [52, 240, 428], bw = 156;
  bx.forEach((x, i) => block(s, x, 80, bw, 70, o.frage === `block${i}` ? ['?'] : nm[i].split(' '), o.frage === `block${i}`));
  pfeil(s, 6, 115, 50, 115); gTxt(s, 24, 104, 'w', o.frage === 'w');
  pfeil(s, 208, 115, 238, 115);
  pfeil(s, 396, 115, 426, 115); gTxt(s, 411, 104, 'y', o.frage === 'y');
  pfeil(s, 506, 20, 506, 78, C.F); gTxt(s, 526, 40, 'z', o.frage === 'z', { fill: o.frage === 'z' ? C.V : C.F });
  pfeil(s, 584, 115, 634, 115); gTxt(s, 610, 104, 'x', o.frage === 'x');
  txt(s, 320, 200, 'offener Wirkungsweg: x wirkt nicht zurück', { ...mitte, 'font-size': 19, fill: C.GRAU });
  return gross(s, 18);
}

/** Vereinfachter Wirkungsplan des Regelkreises: Vergleichsstelle, Regler, Stellglied/Regelstrecke, Rückführung von x. */
export function regelkreis(o: { frage?: Groesse | 'regler' | 'strecke' | 'vergleich'; regler?: string; strecke?: string; titel?: string } = {}): S {
  const s = blatt(300, o.titel ?? 'Regelkreis');
  const yl = 120, cx = 110;
  // Vergleichsstelle
  kreis(s, cx, yl, 18, o.frage === 'vergleich' ? { stroke: C.V, 'stroke-width': 3, fill: HELL } : {});
  if (o.frage === 'vergleich') txt(s, cx, yl + 8, '?', { ...mitte, 'font-size': 22, ...fett, fill: C.V });
  pfeil(s, 8, yl, cx - 20, yl); gTxt(s, 40, yl - 12, 'w', o.frage === 'w');
  // Regler
  const rx = 200, rw = 130, sx = 410, sw = 160;
  pfeil(s, cx + 18, yl, rx - 2, yl); gTxt(s, 160, yl - 12, 'e', o.frage === 'e');
  block(s, rx, yl - 40, rw, 80, o.frage === 'regler' ? ['?'] : (o.regler ?? 'Regler').split(' '), o.frage === 'regler');
  pfeil(s, rx + rw, yl, sx - 2, yl); gTxt(s, 370, yl - 12, 'y', o.frage === 'y');
  block(s, sx, yl - 40, sw, 80, o.frage === 'strecke' ? ['?'] : (o.strecke ?? 'Regelstrecke').replace('Drehzahlregelung', 'Drehzahl- regelung').split(' '), o.frage === 'strecke');
  pfeil(s, sx + 120, 22, sx + 120, yl - 42, C.F); gTxt(s, sx + 145, 44, 'z', o.frage === 'z', { fill: o.frage === 'z' ? C.V : C.F });
  pfeil(s, sx + sw, yl, 632, yl); gTxt(s, 604, yl - 12, 'x', o.frage === 'x');
  // Rückführung
  punkt(s, 595, yl);
  line(s, 595, yl, 595, 230, { 'stroke-width': 2.4 }); line(s, 595, 230, cx, 230, { 'stroke-width': 2.4 });
  pfeil(s, cx, 230, cx, yl + 20);
  txt(s, cx + 12, yl + 46, '−', { 'font-size': 26, ...fett });
  txt(s, 350, 270, 'geschlossener Wirkungskreis: x wird zurückgeführt', { ...mitte, 'font-size': 19, fill: C.GRAU });
  return gross(s, 18);
}

/** Zweipunktregler: Temperatur pendelt zwischen unterer und oberer Schaltgrenze (Heizung EIN/AUS). */
export function zweipunkt(o: { oben: string; unten: string; titel?: string }): S {
  const s = blatt(300, o.titel ?? 'Zweipunktregler');
  const x0 = 110, y0 = 250, w = 470, yo = 80, yu = 150;
  line(s, x0, y0, x0 + w + 20, y0, { ...DR, 'marker-end': ref(s, 'D'), stroke: C.INK });
  line(s, x0, y0, x0, 30, { ...DR, 'marker-end': ref(s, 'D'), stroke: C.INK });
  txt(s, x0 + w + 10, y0 + 28, 't', { 'font-size': 20, ...fett });
  txt(s, x0 - 10, 34, 'T', { 'font-size': 20, ...fett, 'text-anchor': 'end' });
  line(s, x0, yo, x0 + w, yo, { stroke: C.L, 'stroke-dasharray': '7 5', 'stroke-width': 1.6 });
  line(s, x0, yu, x0 + w, yu, { stroke: C.L, 'stroke-dasharray': '7 5', 'stroke-width': 1.6 });
  txt(s, x0 - 8, yo + 7, o.oben, { 'text-anchor': 'end', 'font-size': 19, fill: C.L, ...fett });
  txt(s, x0 - 8, yu + 7, o.unten, { 'text-anchor': 'end', 'font-size': 19, fill: C.L, ...fett });
  let d = `M ${x0} ${y0 - 10} Q ${x0 + 60} ${yo + 20} ${x0 + 100} ${yo}`;
  let x = x0 + 100;
  for (let i = 0; i < 4 && x < x0 + w - 150; i++) { d += ` Q ${x + 40} ${yu - 10} ${x + 75} ${yu} Q ${x + 100} ${yo + 10} ${x + 130} ${yo}`; x += 130; }
  s.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 3 }));
  // Schaltdifferenz
  line(s, x0 + w - 6, yo, x0 + w - 6, yu, { stroke: C.L, 'stroke-width': 1.6, 'marker-start': ref(s, 'L'), 'marker-end': ref(s, 'L') });
  txt(s, x0 + w + 4, yu + 32, 'Schaltdifferenz', { 'text-anchor': 'end', 'font-size': 18, fill: C.L, ...fett });
  return gross(s, 18);
}

/** EVA-Prinzip: Eingabe → Verarbeitung → Ausgabe. */
export function eva(o: { hervor?: 0 | 1 | 2; titel?: string } = {}): S {
  const s = blatt(200, o.titel ?? 'EVA-Prinzip');
  const t = [['Eingabe', 'Signalgeber'], ['Verarbeitung', 'Steuerelement'], ['Ausgabe', 'Antrieb']];
  t.forEach((z, i) => block(s, 20 + i * 210, 50, 180, 90, z, o.hervor === i));
  pfeil(s, 200, 95, 228, 95); pfeil(s, 410, 95, 438, 95);
  return gross(s, 18);
}

/** Schliessanlage (RB S. 110 Nr. 6): (E1 ≥1 E2) & (E3 ≥1 E4 ≥1 E5) → A. Symbole ohne Zeichen (Fragezeichen), damit die Lösung offen bleibt. */
export function logikplanZwei(o: { titel?: string; mitSymbol?: boolean } = {}): S {
  const s = blatt(360, o.titel ?? 'Logikplan Schliessanlage');
  const k1 = kasten(s, 190, 20, 100, 120, o.mitSymbol ? '≥1' : '?', 2, [false, false], false);
  const k2 = kasten(s, 190, 170, 100, 170, o.mitSymbol ? '≥1' : '?', 3, [false, false, false], false);
  const k3 = kasten(s, 400, 110, 100, 140, o.mitSymbol ? '&' : '?', 2, [false, false], false);
  const ein = (k: { ins: [number, number][] }, namen: string[]) => namen.forEach((n, i) => {
    const [x, y] = k.ins[i]; line(s, 80, y, x, y, DR); txt(s, 70, y + 7, n, { 'text-anchor': 'end', 'font-size': 22, ...fett });
  });
  ein(k1, ['E1', 'E2']); ein(k2, ['E3', 'E4', 'E5']);
  [k1, k2].forEach((k, i) => { const [xo, yo] = k.aus, [xi, yi] = k3.ins[i]; line(s, xo, yo, 345, yo, DR); line(s, 345, yo, 345, yi, DR); line(s, 345, yi, xi, yi, DR); });
  line(s, k3.aus[0], k3.aus[1], 580, k3.aus[1], DR);
  txt(s, 590, k3.aus[1] + 7, 'A', { 'font-size': 22, ...fett });
  return gross(s, 18);
}
