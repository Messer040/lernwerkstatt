// Ansichten und Schnitte: eigene Zeichnungen nach Tabellenbuch S. 70–76 und Normen-Auszug S. 45–54 (keine Buchbilder).
// Ansichten werden aus dem Körper gerechnet (koerper.ts), Drehteile aus dem Profil (drehteil.ts).
// Linien wie TB S. 68 (grundlagen/bilder.ts: linie), Breiten schmal : breit = 1 : 2 (NA Tab. 40/1). Blau = Buchstaben, Nummern, «?».
import { C, blatt, el, line, massH, massV, txt } from '../../../core/draw/svg';
import { linie } from '../grundlagen/bilder';
import { ANSICHT, AXO, LAGE, type AnsichtId, type AxoId } from './daten';
import { DREHTEILE, laenge, dMax, type DArt, type DFehler, type Drehteil } from './drehteil';
import {
  aussenmasse, ansicht, isometrie, isoRahmen, zeichne, type Ansicht, type Koerper, type Stil,
} from './koerper';

type S = SVGSVGElement;
const BL = C.L;
const HELL = '#eef4fb';

/** Grosser blauer Buchstabe (A, B, C …) über einer Antwort. */
export const buchstabe = (s: S, x: number, y: number, t: string, gr = 22) =>
  txt(s, x, y, t, { 'font-size': gr, 'font-weight': 700, fill: BL, 'text-anchor': 'middle' });

/** Masszahl in Bildern dieses Kapitels gross genug fürs Handy. */
const MZ = 17;
const gross = (s: S) => { const t = s.lastElementChild; if (t?.tagName === 'text') t.setAttribute('font-size', String(MZ)); };
const mH = (s: S, x1: number, x2: number, y: number, t: string, ya: number) => { massH(s, x1, x2, y, t, ya); gross(s); };
const mV = (s: S, y1: number, y2: number, x: number, t: string, xa: number) => { massV(s, y1, y2, x, t, xa); gross(s); };

/** Grösse einer Ansicht in Bildeinheiten. */
const groesse = (a: Ansicht, m: number) => ({ w: (a.box.u1 - a.box.u0) * m, h: (a.box.v1 - a.box.v0) * m });

// ================================================================= Blickrichtungen
/**
 * Körper isometrisch mit Blickpfeilen. pfeile: Ansicht → Beschriftung (z. B. NA-Buchstaben a–f oder Nummern).
 */
export function richtungen(k: Koerper, pfeile: Partial<Record<AnsichtId, string>>, titel = 'Blickrichtungen auf das Werkstück'): S {
  const m = 2.5, r = isoRahmen(k, m), rand = 22 * m;
  const hoch = r.y1 - r.y0 + 2 * rand + 30;
  const s = blatt(hoch, titel);
  const ox = 320 - (r.x0 + r.x1) / 2, oy = 15 + rand - r.y0;
  isometrie(s, k, ox, oy, m, { pfeile });
  return s;
}

// ================================================================= Anordnung der Ansichten
/** Lage der Ansichten nach Methode 1 oder 3 (TB S. 71). Gibt die linke obere Ecke jeder Ansicht zurück. */
export function anordnung(k: Koerper, methode: 1 | 3, ids: AnsichtId[], m: number, gap: number) {
  const [B, T, H] = aussenmasse(k);
  const lage = LAGE[methode];
  const hat = (l: string) => ids.some((id) => id !== 'V' && lage[id as Exclude<AnsichtId, 'V'>] === l);
  const wL = hat('links') ? T * m + gap : 0, hO = hat('oben') ? T * m + gap : 0;
  const xV = wL, yV = hO;
  const pos: Partial<Record<AnsichtId, { x: number; y: number }>> = { V: { x: xV, y: yV } };
  for (const id of ids) {
    if (id === 'V') continue;
    const l = lage[id as Exclude<AnsichtId, 'V'>];
    if (l === 'oben') pos[id] = { x: xV, y: 0 };
    if (l === 'unten') pos[id] = { x: xV, y: yV + H * m + gap };
    if (l === 'links') pos[id] = { x: 0, y: yV };
    if (l === 'rechts') pos[id] = { x: xV + B * m + gap, y: yV };
  }
  // Rückansicht rechts neben der rechten Seitenansicht
  if (ids.includes('R')) pos.R = { x: xV + B * m + gap + (hat('rechts') ? T * m + gap : 0), y: yV };
  const breite = Math.max(...ids.map((id) => pos[id]!.x + (['SL', 'SR'].includes(id) ? T : B) * m));
  const hoehe = Math.max(...ids.map((id) => pos[id]!.y + (['D', 'U'].includes(id) ? T : H) * m));
  return { pos, breite, hoehe };
}

/**
 * Ansichten in ihrer Lage (Methode 1 oder 3). V trägt den Buchstaben V, frage bekommt ein blaues «?».
 * namen: alle Ansichten mit Kurzzeichen beschriften.
 */
export function anordnungBild(k: Koerper, methode: 1 | 3, o: { ids?: AnsichtId[]; frage?: AnsichtId; namen?: boolean; titel?: string } = {}): S {
  const ids = o.ids ?? ['V', 'D', 'SL', 'SR', 'U'];
  const m = 2.1, gap = 34;
  const lay = anordnung(k, methode, ids, m, gap);
  const x0 = 320 - lay.breite / 2, y0 = 30;
  const s = blatt(y0 + lay.hoehe + 24, o.titel ?? `Ansichten nach Projektionsmethode ${methode}`);
  for (const id of ids) {
    const p = lay.pos[id]!;
    const a = ansicht(k, id);
    const g = zeichne(s, a, x0 + p.x, y0 + p.y, m, { ds: 1.1 });
    const beschr = o.namen ? id : id === 'V' ? 'V' : id === o.frage ? '?' : '';
    if (beschr) buchstabe(s, x0 + p.x + g.w / 2, y0 + p.y - 9, beschr, 19);
    if (id === o.frage) s.append(el('rect', { x: x0 + p.x - 7, y: y0 + p.y - 7, width: g.w + 14, height: g.h + 14, rx: 6, fill: 'none', stroke: BL, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }));
  }
  return s;
}

// ================================================================= Sinnbild
/**
 * Sinnbild der Projektionsmethode (Kegelstumpf mit Ansicht von der Seite). h = Schrifthöhe in Bildeinheiten.
 * TB S. 71 (Seitenbild verglichen 16.12.): H = 2 · h, Kegelstumpf H lang, Abstand zu den Kreisen 3 · d, Linienbreite d = 0,1 · h. Methode 1: schmales Ende des Kegelstumpfs zeigt von den Kreisen weg,
 * Methode 3: zu den Kreisen hin (Kreise = Ansicht von der schmalen Seite).
 */
export function sinnbild(s: S, methode: 1 | 3, x: number, cy: number, h: number, o: { masse?: boolean } = {}) {
  // TB S. 71: Methode 1 = Kegelstumpf links, Kreise rechts. Methode 3 = Kreise links, Kegelstumpf rechts.
  // In beiden Fällen ist das schmale Ende des Kegelstumpfs links.
  const H = 2 * h, d = Math.max(1.4, 0.1 * h), lang = H, luecke = 3 * 0.1 * h, kl = h / 2, gr = H / 2;
  const xf = methode === 1 ? x : x + H + luecke; // linkes Ende Kegelstumpf
  const xk = methode === 1 ? x + lang + luecke + gr : x + gr; // Mitte Kreise
  const ende = methode === 1 ? xk + gr : xf + lang;
  s.append(el('path', { d: `M${xf},${cy - kl} L${xf + lang},${cy - gr} L${xf + lang},${cy + gr} L${xf},${cy + kl} Z`, fill: 'none', stroke: C.INK, 'stroke-width': d, 'stroke-linejoin': 'round' }));
  s.append(el('circle', { cx: xk, cy, r: gr, fill: 'none', stroke: C.INK, 'stroke-width': d }));
  s.append(el('circle', { cx: xk, cy, r: kl, fill: 'none', stroke: C.INK, 'stroke-width': d }));
  linie(s, '04.1', x - 8, cy, ende + 8, cy, { ds: 1, punktMin: 2 });
  linie(s, '04.1', xk, cy - gr - 8, xk, cy + gr + 8, { ds: 1, punktMin: 2 });
  if (o.masse) mV(s, cy - gr, cy + gr, ende + 34, 'H', ende);
  return ende;
}

/** Zwei Sinnbilder A und B nebeneinander. reihe = Methode von A und B. masse: H eintragen. */
export function sinnbilder(reihe: [1 | 3, 1 | 3], o: { masse?: boolean } = {}): S {
  const s = blatt(o.masse ? 190 : 170, 'Sinnbilder für Projektionsmethoden');
  const h = 36;
  reihe.forEach((meth, i) => {
    const x = 50 + i * 300;
    buchstabe(s, x + 77, 30, 'AB'[i]);
    sinnbild(s, meth, x, 108, h, o);
  });
  return s;
}

// ================================================================= Pfeilmethode
/**
 * Pfeilmethode (NA S. 45, Fig. 45/1): Vorderansicht mit Bezugspfeil und Buchstabe, Ansicht beliebig angeordnet, Buchstabe darüber.
 * k: Körper, von: Blickrichtung des Pfeils (SL, SR oder D), name: Kennbuchstabe.
 */
export function pfeilmethode(k: Koerper, von: 'SL' | 'SR' | 'D', name: string, o: { fehler?: 'kein' | 'unten' } = {}): S {
  const m = 2.3, V = ansicht(k, 'V'), A = ansicht(k, von);
  const gv = groesse(V, m), ga = groesse(A, m);
  const s = blatt(Math.max(gv.h, ga.h) + 200, 'Pfeilmethode: Ansicht mit Bezugspfeil');
  const xV = 90, yV = 110;
  zeichne(s, V, xV, yV, m, { ds: 1.1 });
  // Bezugspfeil: Länge = Höhe der Kennbuchstaben (NA S. 45), breite Volllinie, Pfeilwinkel 30°
  const hb = 24, pl = hb; // Buchstabenhöhe und Pfeillänge in Bildeinheiten
  const pfeil = (x1: number, y1: number, x2: number, y2: number) => {
    const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, b = pl * Math.tan(Math.PI / 12);
    line(s, x1, y1, x2 - ux * pl, y2 - uy * pl, { 'stroke-width': 2.2 });
    s.append(el('path', { d: `M${x2},${y2} L${x2 - ux * pl - uy * b},${y2 - uy * pl + ux * b} L${x2 - ux * pl + uy * b},${y2 - uy * pl - ux * b} Z`, fill: C.INK }));
  };
  const cy = yV + gv.h / 2;
  if (von === 'SL') { pfeil(xV - 70, cy, xV - 12, cy); txt(s, xV - 52, cy - 10, name, { 'font-size': hb / 0.72, 'font-weight': 600 }); }
  if (von === 'SR') { pfeil(xV + gv.w + 70, cy, xV + gv.w + 12, cy); txt(s, xV + gv.w + 30, cy - 10, name, { 'font-size': hb / 0.72, 'font-weight': 600 }); }
  if (von === 'D') { pfeil(xV + gv.w / 2, yV - 70, xV + gv.w / 2, yV - 12); txt(s, xV + gv.w / 2 + 10, yV - 46, name, { 'font-size': hb / 0.72, 'font-weight': 600 }); }
  // Ansicht A frei angeordnet (rechts unten), Buchstabe unmittelbar darüber
  const xA = 640 - 50 - ga.w, yA = yV + 60;
  zeichne(s, A, xA, yA, m, { ds: 1.1 });
  if (o.fehler !== 'kein') {
    const yt = o.fehler === 'unten' ? yA + ga.h + 40 : yA - 14;
    txt(s, xA + ga.w / 2, yt, name, { 'font-size': hb / 0.72, 'font-weight': 600, 'text-anchor': 'middle' });
  }
  return s;
}

// ================================================================= Ansicht zum Körper wählen
/** Vier Ansichten A–D in einem Raster 2 × 2 ab y0. */
function vierAnsichten(s: S, opts: Ansicht[], y0: number, m: number, st: Stil = {}) {
  const zw = Math.max(...opts.map((a) => groesse(a, m).h));
  opts.forEach((a, i) => {
    const g = groesse(a, m);
    const cx = 170 + (i % 2) * 300, yo = y0 + Math.floor(i / 2) * (zw + 70);
    buchstabe(s, cx, yo + 20, 'ABCD'[i]);
    zeichne(s, a, cx - g.w / 2, yo + 40 + (zw - g.h) / 2, m, { ds: 1.2, ...st });
  });
  return y0 + 2 * (zw + 70);
}

/**
 * Körper isometrisch mit einem Blickpfeil (gefragt) und vier Ansichten A–D.
 */
export function waehleAnsicht(k: Koerper, gefragt: AnsichtId, opts: Ansicht[]): S {
  const mi = 2.2, r = isoRahmen(k, mi), rand = 22 * mi;
  const isoH = r.y1 - r.y0 + 2 * rand;
  const m = 2.4;
  const zw = Math.max(...opts.map((a) => groesse(a, m).h));
  const s = blatt(isoH + 30 + 2 * (zw + 70), `Körper und vier Ansichten: welche ist die ${ANSICHT[gefragt].name}?`);
  isometrie(s, k, 320 - (r.x0 + r.x1) / 2, 10 + rand - r.y0, mi, { pfeile: { [gefragt]: gefragt } });
  vierAnsichten(s, opts, isoH + 20, m);
  return s;
}

// ================================================================= Dritte Ansicht ergänzen
/** V und D nach Methode 1 gegeben, rechts neben V ein «?», darunter vier Seitenansichten A–D. */
export function ergaenzen(k: Koerper, opts: Ansicht[]): S {
  const m = 2.1, gap = 30;
  const V = ansicht(k, 'V'), D = ansicht(k, 'D');
  const gv = groesse(V, m), gd = groesse(D, m), go = opts.map((a) => groesse(a, m));
  const wO = Math.max(...go.map((g) => g.w)), hO = Math.max(...go.map((g) => g.h));
  const x0 = 320 - (gv.w + gap + wO) / 2, y0 = 34;
  const yOpt = y0 + gv.h + gap + gd.h + 60;
  const s = blatt(yOpt + hO + 50, 'Vorderansicht und Draufsicht gegeben: Seitenansicht von links ergänzen');
  zeichne(s, V, x0, y0, m, { ds: 1.1 });
  buchstabe(s, x0 + gv.w / 2, y0 - 10, 'V', 18);
  zeichne(s, D, x0, y0 + gv.h + gap, m, { ds: 1.1 });
  buchstabe(s, x0 - 22, y0 + gv.h + gap + gd.h / 2 + 7, 'D', 18); // links daneben: darunter stehen die Antworten A–D
  // Platz der gesuchten Ansicht
  const xq = x0 + gv.w + gap;
  s.append(el('rect', { x: xq, y: y0, width: wO, height: gv.h, rx: 6, fill: HELL, stroke: BL, 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }));
  buchstabe(s, xq + wO / 2, y0 + gv.h / 2 + 9, '?', 26);
  // Fluchtlinien (grau, keine Normlinien): Höhen von V hinüber
  for (const v of [V.box.v0, V.box.v1]) line(s, x0 + gv.w + 4, y0 + (V.box.v1 - v) * m, xq - 4, y0 + (V.box.v1 - v) * m, { stroke: C.GRAU, 'stroke-dasharray': '2 3' });
  const breite = 4 * wO + 3 * 46, xs = 320 - breite / 2;
  opts.forEach((a, i) => {
    const x = xs + i * (wO + 46) + (wO - go[i].w) / 2;
    buchstabe(s, xs + i * (wO + 46) + wO / 2, yOpt - 12, 'ABCD'[i]);
    zeichne(s, a, x, yOpt, m, { ds: 1.1 });
  });
  return s;
}

// ================================================================= Drei Ansichten
/**
 * Vorderansicht, Draufsicht und Seitenansicht von links nach Methode 1. ohne: in dieser Ansicht fehlt die Linie Nr. idx.
 * beschriften: V, D, SL über bzw. unter den Ansichten.
 */
export function dreiAnsichten(k: Koerper, o: { ohne?: { id: AnsichtId; idx: number } | null; hervor?: { id: AnsichtId; idx: number } | null; beschriften?: boolean; m?: number; ids?: AnsichtId[] } = {}): S {
  const ids = o.ids ?? ['V', 'D', 'SL'];
  const m = o.m ?? 2.3, gap = 40;
  const lay = anordnung(k, 1, ids, m, gap);
  const x0 = 320 - lay.breite / 2, y0 = 36;
  const s = blatt(y0 + lay.hoehe + 40, 'Drei Ansichten nach Projektionsmethode 1');
  for (const id of ids) {
    let a = ansicht(k, id);
    if (o.ohne?.id === id) a = { ...a, linien: a.linien.filter((_, i) => i !== o.ohne!.idx) };
    const p = lay.pos[id]!;
    const g = zeichne(s, a, x0 + p.x, y0 + p.y, m, { ds: 1.1 });
    if (o.hervor?.id === id) {
      // Lösung: die fehlende Linie blau
      const l = a.linien[o.hervor.idx], X = (u: number) => x0 + p.x + (u - a.box.u0) * m, Y = (v: number) => y0 + p.y + (a.box.v1 - v) * m;
      linie(s, l.art === 'sicht' ? '01.2' : '02.1', X(l.u1), Y(l.v1), X(l.u2), Y(l.v2), { ds: l.art === 'sicht' ? 1.6 : 1.1, farbe: BL }); // verdeckt: gleiche Striche wie die übrigen
    }
    if (o.beschriften ?? true) buchstabe(s, x0 + p.x + g.w / 2, id === 'D' ? y0 + p.y + g.h + 26 : y0 + p.y - 10, id, 18);
  }
  return s;
}

/** Quader b × h × t in drei Ansichten (Methode 1) mit Massen. frage: welche Masse der Seitenansicht gesucht sind. */
export function quaderMasse(b: number, h: number, t: number): S {
  const k: Koerper = { id: 'quader', name: 'Quader', plus: [[0, b, 0, t, 0, h]] };
  const m = Math.min(2.2, 150 / Math.max(b, h + t)), gap = 64;
  const lay = anordnung(k, 1, ['V', 'D', 'SL'], m, gap);
  const x0 = 320 - lay.breite / 2 + 10, y0 = 64;
  const s = blatt(y0 + lay.hoehe + 30, 'Masse übertragen: Vorderansicht, Draufsicht, Seitenansicht');
  const P = lay.pos;
  const V = ansicht(k, 'V'), D = ansicht(k, 'D'), SL = ansicht(k, 'SL');
  zeichne(s, V, x0 + P.V!.x, y0 + P.V!.y, m, { ds: 1.1 });
  zeichne(s, D, x0 + P.D!.x, y0 + P.D!.y, m, { ds: 1.1 });
  zeichne(s, SL, x0 + P.SL!.x, y0 + P.SL!.y, m, { ds: 1.1 });
  const xv = x0 + P.V!.x, yv = y0 + P.V!.y, xd = x0 + P.D!.x, yd = y0 + P.D!.y, xs = x0 + P.SL!.x;
  mH(s, xv, xv + b * m, yv - 24, String(b), yv);
  mV(s, yv, yv + h * m, xv - 24, String(h), xv);
  mV(s, yd, yd + t * m, xd - 24, String(t), xd);
  mH(s, xs, xs + t * m, yv - 24, '?', yv);
  mV(s, yv, yv + h * m, xs + t * m + 24, '?', xs + t * m);
  for (const [x, y, n] of [[xv + b * m / 2, yv + h * m / 2 + 7, 'V'], [xd + b * m / 2, yd + t * m / 2 + 7, 'D'], [xs + t * m / 2, yv + h * m / 2 + 7, 'SL']] as [number, number, string][])
    txt(s, x, y, n, { 'font-size': 18, 'font-weight': 700, fill: C.GRAU, 'text-anchor': 'middle' });
  return s;
}

// ================================================================= Welcher Körper?
/** Oben drei Ansichten (Methode 1), unten vier Körper A–D isometrisch. */
export function welcherKoerper(k: Koerper, opts: Koerper[]): S {
  const m = 1.6, gap = 26;
  const lay = anordnung(k, 1, ['V', 'D', 'SL'], m, gap);
  const x0 = 320 - lay.breite / 2, y0 = 30;
  const mi = 1.7;
  const rs = opts.map((o) => isoRahmen(o, mi));
  const zh = Math.max(...rs.map((r) => r.y1 - r.y0));
  const yO = y0 + lay.hoehe + 40;
  const s = blatt(yO + 2 * (zh + 56) + 6, 'Drei Ansichten und vier Körper: welcher passt?');
  for (const id of ['V', 'D', 'SL'] as AnsichtId[]) {
    const p = lay.pos[id]!;
    zeichne(s, ansicht(k, id), x0 + p.x, y0 + p.y, m, { ds: 1 });
  }
  line(s, 30, yO - 18, 610, yO - 18, { stroke: '#cfd6de' });
  opts.forEach((o, i) => {
    const r = rs[i], cx = 170 + (i % 2) * 300, yo = yO + Math.floor(i / 2) * (zh + 56);
    buchstabe(s, cx - 110, yo + 26, 'ABCD'[i]);
    isometrie(s, o, cx - (r.x0 + r.x1) / 2, yo + 16 - r.y0, mi);
  });
  return s;
}

// ================================================================= Axonometrie
/**
 * Würfel mit Kantenlänge a und einer Bohrung in der Vorderfläche, in der gewählten axonometrischen Projektion.
 * Projektion: Breite x, Tiefe y (verkürzt mit k), Höhe z. Winkel aus AXO (TB S. 70).
 */
function axoPunkt(art: AxoId, x: number, y: number, z: number, m: number): [number, number] {
  const A = AXO[art], r = (g: number) => (g * Math.PI) / 180;
  if (art === 'iso') return [m * (x - y) * Math.cos(r(30)), -m * ((x + y) * Math.sin(r(30)) + z)];
  if (art === 'di') return [m * (x * Math.cos(r(A.w1)) - A.k * y * Math.cos(r(A.w2))), -m * (x * Math.sin(r(A.w1)) + A.k * y * Math.sin(r(A.w2)) + z)];
  // Kavalier / Kabinett: Vorderfläche unverzerrt, Tiefe unter 45°
  return [m * (x + A.k * y * Math.cos(r(45))), -m * (A.k * y * Math.sin(r(45)) + z)];
}

/** Vier Würfel A–D in den Projektionen reihe. */
export function axoTafel(reihe: AxoId[]): S {
  const s = blatt(500, 'Würfel in vier axonometrischen Darstellungen');
  const a = 40, m = 2.3;
  reihe.forEach((art, i) => {
    const cx = 170 + (i % 2) * 300, cy = 40 + Math.floor(i / 2) * 220;
    const P = (x: number, y: number, z: number) => axoPunkt(art, x, y, z, m);
    const ecken: [number, number, number][] = [[0, 0, 0], [a, 0, 0], [a, a, 0], [0, a, 0], [0, 0, a], [a, 0, a], [a, a, a], [0, a, a]];
    const pts = ecken.map(([x, y, z]) => P(x, y, z));
    const minX = Math.min(...pts.map((p) => p[0])), maxX = Math.max(...pts.map((p) => p[0])), minY = Math.min(...pts.map((p) => p[1]));
    const ox = cx - (minX + maxX) / 2, oy = cy + 40 - minY;
    const Q = (x: number, y: number, z: number) => { const p = P(x, y, z); return `${(ox + p[0]).toFixed(1)},${(oy + p[1]).toFixed(1)}`; };
    const flaeche = (e: [number, number, number][], fill: string) => s.append(el('path', { d: 'M' + e.map((q) => Q(...q)).join(' L') + ' Z', fill, stroke: C.INK, 'stroke-width': 1.8, 'stroke-linejoin': 'round' }));
    // sichtbar: vorn (y = 0), oben (z = a) und die Seite, die zum Betrachter zeigt
    // Iso und dimetrisch: Tiefe nach links oben, man sieht die linke Seite. Kavalier und Kabinett: Tiefe nach rechts oben.
    const links = art === 'iso' || art === 'di';
    if (links) flaeche([[0, 0, 0], [0, a, 0], [0, a, a], [0, 0, a]], '#8eb2d9');
    else flaeche([[a, 0, 0], [a, a, 0], [a, a, a], [a, 0, a]], '#8eb2d9');
    flaeche([[0, 0, a], [a, 0, a], [a, a, a], [0, a, a]], '#e4edf7');
    flaeche([[0, 0, 0], [a, 0, 0], [a, 0, a], [0, 0, a]], '#b7d0ea');
    // Kreis in der Vorderfläche (Mitte, r = a/4)
    const kp: string[] = [];
    for (let t = 0; t < 48; t++) { const w = (t / 48) * 2 * Math.PI; kp.push(Q(a / 2 + (a / 4) * Math.cos(w), 0, a / 2 + (a / 4) * Math.sin(w))); }
    s.append(el('path', { d: 'M' + kp.join(' L') + ' Z', fill: '#3d4b5c', stroke: C.INK, 'stroke-width': 1.6 }));
    buchstabe(s, cx - 120, cy + 28, 'ABCD'[i]);
  });
  return s;
}

// ================================================================= Vorderansicht wählen
/** Körper mit drei nummerierten Blickpfeilen (von vorn, von links, von oben). nr = Nummern für V, SL, D. */
export function blickWahl(k: Koerper, nr: [string, string, string]): S {
  return richtungen(k, { V: nr[0], SL: nr[1], D: nr[2] }, 'Welche Blickrichtung ergibt die Vorderansicht?');
}

export { DREHTEILE, laenge, dMax };
export type { DArt, DFehler, Drehteil };
