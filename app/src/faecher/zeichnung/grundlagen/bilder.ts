// Zeichnungsgrundlagen: eigene Zeichnungen nach Normen-Auszug S. 40–44, 85 und Tabellenbuch S. 64–69 (Heilige Bibliothek).
// Linienmuster nach TB S. 68 (Strich 12 · d, Lücke 3 · d, langer Strich 24 · d, Punkt < 0,5 · d).
// Linienbreiten im Bauteil: LB.schmal und LB.breit (Verhältnis 1 : 2 wie NA Tab. 40/1).
import { C, LB, blatt, el, line, massH, massV, txt } from '../../../core/draw/svg';
import { nummer } from '../zahnrad-darstellung/bilder';
import { ELEMENT, FORMATE, LINIEN, LINIE_IDS, REIHE, mText, mWert, type FormatId, type LinieId, type Massstab, type Muster } from './daten';

type S = SVGSVGElement;
type Attr = Record<string, string | number>;

const HELL = '#e3eefa'; // hervorgehobene Fläche
const ORANGE = '#e8a33a'; // Rahmen um gefragtes Feld (keine Normlinie)

/** Masszahl grösser als MASS.schrift, damit sie am Handy (390 px) mindestens 9 px hat. */
const MZ = 17;
const groesser = (s: S) => { const t = s.lastElementChild; if (t?.tagName === 'text') t.setAttribute('font-size', String(MZ)); };
const mH = (s: S, x1: number, x2: number, y: number, label: string, ya: number) => { massH(s, x1, x2, y, label, ya); groesser(s); };
const mV = (s: S, y1: number, y2: number, x: number, label: string, xa: number) => { massV(s, y1, y2, x, label, xa); groesser(s); };

// ================================================================= Linien zeichnen

/**
 * Strichmuster als stroke-dasharray, alle Längen als Vielfaches der Linienbreite d (TB S. 68).
 * punktMin: Punkt am Bildschirm mindestens so lang (sonst unsichtbar). Buch: Punkt < 0,5 · d.
 */
export function strichmuster(m: Muster, d: number, punktMin = 0): string | undefined {
  const s = ELEMENT.strich * d, l = ELEMENT.langerStrich * d, g = ELEMENT.luecke * d, p = Math.max(ELEMENT.punkt * d, punktMin);
  const r = (x: number) => +x.toFixed(2);
  if (m === 'strich') return `${r(s)} ${r(g)}`;
  if (m === 'strichpunkt') return `${r(l)} ${r(g)} ${r(p)} ${r(g)}`;
  if (m === 'punkt') return `0.01 ${r(2 * g)}`; // runde Kappen machen daraus Punkte
  if (m === 'zweipunkt') return `${r(l)} ${r(g)} ${r(p)} ${r(g)} ${r(p)} ${r(g)}`;
  return undefined;
}

/** Strichstärke einer Linienart: schmal = ds, breit = 2 · ds. */
const staerke = (id: LinieId, ds: number) => (LINIEN[id].breit ? 2 * ds : ds);

/**
 * Gerade Linie einer Linienart von (x1,y1) nach (x2,y2). ds = Breite der schmalen Linie in Bildeinheiten.
 * Freihandlinie: unregelmässige Welle. Zickzacklinie: gerade mit Zacken.
 */
export function linie(s: S, id: LinieId, x1: number, y1: number, x2: number, y2: number, o: { ds?: number; farbe?: string; punktMin?: number } = {}) {
  const ds = o.ds ?? LB.schmal, d = staerke(id, ds), m = LINIEN[id].muster;
  const st: Attr = { stroke: o.farbe ?? C.INK, 'stroke-width': d, fill: 'none' };
  if (m === 'freihand' || m === 'zickzack') {
    const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, nx = -uy, ny = ux;
    const P = (t: number, q: number) => `${(x1 + ux * t + nx * q).toFixed(1)},${(y1 + uy * t + ny * q).toFixed(1)}`;
    const pts: string[] = [];
    if (m === 'freihand') {
      const a = 2.5 + 1.5 * ds;
      // Welle läuft an beiden Enden auf der Linie aus
      for (let t = 0; t <= len; t += 3) pts.push(P(t, Math.min(1, t / 25, (len - t) / 25) * (a * Math.sin(t * 0.05) + 0.6 * a * Math.sin(t * 0.13 + 1))));
      pts.push(P(len, 0));
    } else {
      const a = 4 + 2 * ds, z = 4 + ds;
      const n = Math.max(1, Math.round(len / 140));
      pts.push(P(0, 0));
      for (let i = 0; i < n; i++) {
        const c = (len * (i + 0.5)) / n;
        pts.push(P(c - 2 * z, 0), P(c - z, a), P(c + z, -a), P(c + 2 * z, 0));
      }
      pts.push(P(len, 0));
    }
    s.append(el('path', { d: 'M' + pts.join(' L'), ...st, 'stroke-linejoin': 'round' }));
    return;
  }
  const dash = strichmuster(m, d, o.punktMin);
  s.append(el('line', { x1, y1, x2, y2, ...st, ...(dash ? { 'stroke-dasharray': dash } : {}), ...(m === 'punkt' ? { 'stroke-linecap': 'round' } : {}) }));
}

// ================================================================= Linientafel

/**
 * Linienarten untereinander, gezeichnet nach TB S. 68 (vergrössert: schmale Linie 2,5 Einheiten, breite 5).
 * namen: ISO-Nummer und Benennung rechts. nummern: blaue Nummern 1, 2, 3 … links (für Fragen ohne Namen).
 */
export function linienTafel(o: { ids?: LinieId[]; namen?: boolean; nummern?: boolean; hervor?: LinieId } = {}): S {
  const ids = o.ids ?? LINIE_IDS, namen = o.namen ?? true;
  const zeile = namen ? 64 : 52, oben = 16;
  const s = blatt(oben + ids.length * zeile + 12, 'Linienarten nach Tabellenbuch S. 68');
  ids.forEach((id, i) => {
    const yc = oben + i * zeile + zeile / 2;
    const xa = o.nummern ? 72 : 24, xb = namen ? 300 : 610;
    if (o.hervor === id) s.append(el('rect', { x: 6, y: yc - zeile / 2 + 3, width: 628, height: zeile - 6, rx: 6, fill: HELL }));
    if (o.nummern) nummer(s, i + 1, 36, yc);
    linie(s, id, xa, yc, xb, yc, { ds: 2.5 });
    if (namen) {
      txt(s, 322, yc - 6, LINIEN[id].nr, { 'font-size': 17, 'font-weight': 700 });
      txt(s, 322, yc + 17, LINIEN[id].name, { 'font-size': 17 });
    }
  });
  return s;
}

// ================================================================= Formate

/** Teilung des Formats A0 in A1 … A6 (jeweils lange Seite halbiert), Masse in mm. */
export function formatTeilung() {
  const r: { f: FormatId; x: number; y: number; w: number; h: number }[] = [];
  let x = 0, y = 0, w = FORMATE.A0.l, h = FORMATE.A0.k;
  for (let n = 1; n <= 6; n++) {
    const f = `A${n}` as FormatId;
    if (w >= h) { r.push({ f, x, y, w: w / 2, h }); x += w / 2; w /= 2; }
    else { r.push({ f, x, y, w, h: h / 2 }); y += h / 2; h /= 2; }
  }
  r.push({ f: 'A6', x, y, w, h });
  return r;
}

/**
 * A0 quer, geteilt in A1 … A6. frage: dieses Format mit «?». nummern: diese Formate bekommen Nummern 1, 2, 3 … (sonst leer).
 * masse: Blattgrösse A0 841 × 1189 in Blau.
 */
export function formatTafel(o: { frage?: FormatId; nummern?: FormatId[]; masse?: boolean; hervor?: FormatId } = {}): S {
  const x0 = 60, y0 = o.masse ? 56 : 22, k = 540 / FORMATE.A0.l;
  const H = FORMATE.A0.k * k;
  const s = blatt(y0 + H + 20, 'Formate der Reihe A: A0 geteilt');
  const teile = formatTeilung();
  const gross: Record<string, number> = { A1: 34, A2: 30, A3: 26, A4: 22, A5: 19, A6: 17 };
  teile.forEach((t, i) => {
    const x = x0 + t.x * k, y = y0 + t.y * k, w = t.w * k, h = t.h * k;
    const markiert = o.frage === t.f && i < 6 || o.hervor === t.f && i < 6;
    s.append(el('rect', { x, y, width: w, height: h, fill: markiert ? HELL : '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
    const cx = x + w / 2, cy = y + h / 2;
    if (o.nummern) {
      const j = o.nummern.indexOf(t.f);
      if (j >= 0 && i < 6) nummer(s, j + 1, cx, cy);
      return;
    }
    const lab = o.frage === t.f && i < 6 ? '?' : t.f;
    txt(s, cx, cy + gross[t.f] * 0.36, lab, { 'font-size': gross[t.f], 'font-weight': 700, 'text-anchor': 'middle', fill: lab === '?' ? C.L : C.INK });
  });
  if (o.masse) {
    mH(s, x0, x0 + FORMATE.A0.l * k, y0 - 22, String(FORMATE.A0.l), y0);
    mV(s, y0, y0 + H, x0 - 22, String(FORMATE.A0.k), x0);
  }
  return s;
}

/**
 * Zeichenblatt mit Rand, Zeichenfläche und Schriftfeld. A3 quer oder A4 hoch (NA Fig. 44/2, 44/3).
 * Ränder links 20 mm, sonst 10 mm: Im Text stehen nur Blatt und Zeichenfläche (NA Tab. 44/1), die Aufteilung ist angenommen.
 * Schriftfeld 180 mm breit (TB S. 66), Höhe nur angedeutet. masse: Blatt (oben, links) und Zeichenfläche (unten, rechts) bemasst.
 */
export function blattBild(o: { f: 'A3' | 'A4'; masse?: boolean }): S {
  const F = FORMATE[o.f], quer = o.f === 'A3';
  const bw = quer ? F.l : F.k, bh = quer ? F.k : F.l, zw = quer ? F.zl! : F.zk!, zh = quer ? F.zk! : F.zl!;
  const k = 1.25; // Bildeinheiten pro mm
  const x0 = o.masse ? 70 : 40, y0 = o.masse ? 58 : 24;
  const s = blatt(y0 + bh * k + (o.masse ? 56 : 24), `Format ${o.f} ${quer ? 'quer' : 'hoch'}: Rand, Zeichenfläche und Schriftfeld`);
  const zx = x0 + 20 * k, zy = y0 + 10 * k;
  s.append(el('rect', { x: x0, y: y0, width: bw * k, height: bh * k, fill: '#fbfcfd', stroke: C.GRAU, 'stroke-width': LB.schmal }));
  s.append(el('rect', { x: zx, y: zy, width: zw * k, height: zh * k, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  // Schriftfeld rechts unten in der Zeichenfläche (Höhe nur angedeutet, ist nicht vorgeschrieben)
  const sw = 180 * k, sh = 27 * k, sx = zx + zw * k - sw, sy = zy + zh * k - sh;
  s.append(el('rect', { x: sx, y: sy, width: sw, height: sh, fill: '#f4f6f8', stroke: C.INK, 'stroke-width': LB.breit }));
  line(s, sx + 69 * k, sy, sx + 69 * k, sy + sh);
  line(s, sx + 129 * k, sy, sx + 129 * k, sy + sh);
  line(s, sx, sy + 9 * k, sx + sw, sy + 9 * k);
  txt(s, sx + sw / 2, sy - 10, 'Schriftfeld', { 'font-size': 17, 'text-anchor': 'middle', fill: C.GRAU });
  if (o.masse) {
    mH(s, x0, x0 + bw * k, y0 - 26, String(bw), y0);
    mV(s, y0, y0 + bh * k, x0 - 26, String(bh), x0);
    // Zeichenfläche unten und rechts, ausserhalb des Blattes (sonst kreuzt das Mass das Schriftfeld)
    mH(s, zx, zx + zw * k, y0 + bh * k + 30, String(zw), zy + zh * k);
    mV(s, zy, zy + zh * k, x0 + bw * k + 30, String(zh), zx + zw * k);
  }
  return s;
}

// ================================================================= Massstab

/**
 * Teil und Zeichnung nebeneinander: oben das Teil in wahrer Grösse (relativ), unten die Zeichnung im Massstab m.
 * L = wirkliche Länge in mm. Die Masszahl ist in beiden Bildern L. frage: welcher Wert ist gesucht.
 */
export function massstabBild(o: { m: Massstab; L: number; frage?: 'blatt' | 'teil' }): S {
  const mw = mWert(o.m), gross = Math.max(1, mw);
  // Das Grössere von Teil und Zeichnung ist 480 Einheiten breit. Höhe schematisch (Flachstahl).
  const wT = 480 / gross, wZ = (480 * mw) / gross;
  const hoehe = (w: number) => Math.max(12, w * 0.12);
  const hT = hoehe(wT), hZ = hoehe(wZ), x0 = 80;
  const yT = 46, yZt = yT + hT + 30 + 44, yZ = yZt + 16, yG = yZ + hZ + 62;
  const s = blatt(yG + 44, `Massstab ${mText(o.m)}: Teil und Zeichnung`);
  const zahl = o.frage === 'teil' ? '?' : String(o.L).replace('.', ',');
  // Teil
  txt(s, 20, 30, 'Teil (wirklich)', { 'font-size': 17, 'font-weight': 600 });
  s.append(el('rect', { x: x0, y: yT, width: wT, height: hT, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  mH(s, x0, x0 + wT, yT + hT + 30, zahl, yT + hT);
  // Zeichnung: Die Masszahl ist das wirkliche Mass
  txt(s, 20, yZt, `Zeichnung ${mText(o.m)}`, { 'font-size': 17, 'font-weight': 600 });
  s.append(el('rect', { x: x0, y: yZ, width: wZ, height: hZ, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  mH(s, x0, x0 + wZ, yZ + hZ + 30, zahl, yZ + hZ);
  // gemessene Länge auf dem Blatt (grau, keine Masslinie)
  line(s, x0, yG - 7, x0, yG + 7, { stroke: C.GRAU, 'stroke-width': 1.5 });
  line(s, x0 + wZ, yG - 7, x0 + wZ, yG + 7, { stroke: C.GRAU, 'stroke-width': 1.5 });
  line(s, x0, yG, x0 + wZ, yG, { stroke: C.GRAU, 'stroke-width': 1.5 });
  const gem = o.frage === 'blatt' ? 'auf dem Blatt gemessen: ?' : `auf dem Blatt gemessen: ${fmtMm(o.L * mw)} mm`;
  txt(s, x0, yG + 28, gem, { 'font-size': 17, fill: C.GRAU });
  return s;
}
const fmtMm = (x: number) => (Math.round(x * 100) / 100).toString().replace('.', ',');

// ================================================================= Bauteil mit Linienarten

export type BauFehler = 'umriss' | 'verdeckt' | 'mitte' | 'mass' | 'tisch';
/** Was im Bauteil welche Linienart hat (richtig). */
export const BAU_TEIL: Record<BauFehler, { was: string; l: LinieId; falsch: LinieId }> = {
  umriss: { was: 'Umriss des Lagerbocks', l: '01.2', falsch: '01.1' },
  verdeckt: { was: 'verdeckte Bohrung in der Grundplatte', l: '02.1', falsch: '01.1' },
  mitte: { was: 'Mittellinie der Lagerbohrung', l: '04.1', falsch: '02.1' },
  mass: { was: 'Masslinie', l: '01.1', falsch: '01.2' },
  tisch: { was: 'Maschinentisch (benachbartes Teil)', l: '05.1', falsch: '02.1' },
};
export const BAU_REIHE: BauFehler[] = ['umriss', 'verdeckt', 'mitte', 'mass', 'tisch'];

/**
 * Lagerbock in der Vorderansicht auf einem Maschinentisch. Links ein Teilschnitt durch die Befestigungsbohrung.
 * nummern: blaue Nummern 1–5 in der Reihenfolge BAU_REIHE, dazu 6 Freihandlinie und 7 Schraffur (mitFreihand).
 * fehler: dieses Element ist mit der falschen Linienart gezeichnet.
 */
export function bauteil(o: { nummern?: boolean; fehler?: BauFehler | null; mitFreihand?: boolean } = {}): S {
  const s = blatt(380, 'Lagerbock auf dem Maschinentisch: Linienarten');
  const art = (t: BauFehler) => (o.fehler === t ? BAU_TEIL[t].falsch : BAU_TEIL[t].l);
  const PM = 2.5; // Punkt am Handy sichtbar machen (Buch: < 0,5 · d, das wäre hier unsichtbar)
  const xa = 140, xb = 500, yo = 262, yu = 298, cx = 320, cy = 187, R = 75, rB = 36, sx1 = 245, sx2 = 395;
  // Maschinentisch (benachbartes Teil) zuerst, damit die sichtbare Kante darüber liegt (Rangordnung NA S. 41)
  const t = art('tisch');
  linie(s, t, 100, yu, 540, yu, { punktMin: PM });
  linie(s, t, 100, yu, 100, 330, { punktMin: PM });
  linie(s, t, 540, yu, 540, 330, { punktMin: PM });
  linie(s, t, 100, 330, 540, 330, { punktMin: PM });
  // Umriss
  const u = art('umriss'), du = staerke(u, LB.schmal);
  const dashU = strichmuster(LINIEN[u].muster, du);
  s.append(el('path', {
    d: `M${xa},${yu} L${xa},${yo} L${sx1},${yo} L${sx1},${cy} A${R},${R} 0 0 1 ${sx2},${cy} L${sx2},${yo} L${xb},${yo} L${xb},${yu} Z`,
    fill: '#fff', stroke: C.INK, 'stroke-width': du, 'stroke-linejoin': 'round', ...(dashU ? { 'stroke-dasharray': dashU } : {}),
  }));
  // Lagerbohrung (sichtbar) und Mittellinien
  s.append(el('circle', { cx, cy, r: rB, fill: '#fff', stroke: C.INK, 'stroke-width': staerke(u, LB.schmal) }));
  const mi = art('mitte');
  linie(s, mi, cx - rB - 14, cy, cx + rB + 14, cy, { punktMin: PM });
  linie(s, mi, cx, cy - rB - 14, cx, cy + rB + 14, { punktMin: PM });
  // Befestigungsbohrungen ⌀9 (r = 13,5): rechts verdeckt, links im Teilschnitt
  const ve = art('verdeckt'), hb = 13.5, xl = xa + 36, xr = xb - 36;
  linie(s, ve, xr - hb, yo, xr - hb, yu);
  linie(s, ve, xr + hb, yo, xr + hb, yu);
  linie(s, '04.1', xr, yo - 12, xr, yu + 12, { punktMin: PM });
  // Teilschnitt links: Schraffur (schmal), Freihandlinie als Grenze, Bohrung mit sichtbaren Kanten
  const xf = xa + 78;
  const id = `${s.getAttribute('data-mid')}gs`;
  s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 8, height: 8, patternTransform: 'rotate(45)' },
    el('rect', { width: 8, height: 8, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: C.INK, 'stroke-width': LB.schmal })));
  s.append(el('rect', { x: xa + 1, y: yo + 1, width: xl - hb - xa - 1, height: yu - yo - 2, fill: `url(#${id})` }));
  s.append(el('rect', { x: xl + hb, y: yo + 1, width: xf - xl - hb, height: yu - yo - 2, fill: `url(#${id})` }));
  linie(s, '01.2', xl - hb, yo, xl - hb, yu);
  linie(s, '01.2', xl + hb, yo, xl + hb, yu);
  linie(s, 'freihand', xf, yo, xf, yu);
  linie(s, '04.1', xl, yo - 12, xl, yu + 12, { punktMin: PM });
  // Masslinie: Breite des Ständers 50
  const ms = art('mass');
  mH(s, sx1, sx2, 72, '50', cy);
  if (ms !== '01.1') {
    // Fehler: Masslinie breit statt schmal (Pfeile bleiben)
    const ml = [...s.querySelectorAll(':scope > line')].pop()!;
    ml.setAttribute('stroke-width', String(staerke(ms, LB.schmal)));
  }
  if (o.nummern) {
    const a = Math.PI * 0.25;
    nummer(s, 1, 470, 150, cx + R * Math.cos(a), cy - R * Math.sin(a));
    nummer(s, 2, 560, 230, xr + hb, yo + 20);
    nummer(s, 3, 170, 150, cx - rB - 8, cy);
    nummer(s, 4, 150, 40, sx1 + 30, 72);
    nummer(s, 5, 580, 360, 540, 318);
    if (o.mitFreihand) {
      nummer(s, 6, 60, 230, xf - 3, yo + 6);
      nummer(s, 7, 60, 350, xa + 12, yu - 8);
    }
  }
  return s;
}

// ================================================================= Hinweislinien

export type Ende = 'punkt' | 'pfeil' | 'ohne';
/**
 * Hinweislinien nach NA S. 41: 1 endet in der Fläche (Punkt), 2 an der Umrisslinie (Pfeil), 3 an der Masslinie (ohne).
 * falsch: dieses Ende ist absichtlich falsch gezeichnet (Fehler finden). leer: alle Enden weggelassen (zum Fragen).
 */
export function hinweisBild(o: { falsch?: { nr: 1 | 2 | 3; ende: Ende } | null; nummern?: boolean; leer?: boolean } = {}): S {
  const s = blatt(360, 'Hinweislinien mit Bezugslinie');
  const xa = 170, xb = 430, ya = 110, yb = 230;
  s.append(el('rect', { x: xa, y: ya, width: xb - xa, height: yb - ya, fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }));
  mH(s, xa, xb, 300, '120', yb);
  const ende = (nr: 1 | 2 | 3, soll: Ende): Ende => (o.leer ? 'ohne' : o.falsch?.nr === nr ? o.falsch.ende : soll);
  const hinweis = (nr: 1 | 2 | 3, x1: number, y1: number, xk: number, yk: number, xe: number, e: Ende) => {
    // Bezugslinie waagrecht, Hinweislinie schräg zum Element
    line(s, xk, yk, xe, yk);
    line(s, xk, yk, x1, y1);
    if (e === 'punkt') s.append(el('circle', { cx: x1, cy: y1, r: 3.2, fill: C.INK }));
    if (e === 'pfeil') {
      const w = Math.atan2(y1 - yk, x1 - xk), L = 10.5, B = 2.8;
      const p = (q: number, r: number) => `${(x1 - L * Math.cos(w) + q * Math.sin(w) * r).toFixed(1)},${(y1 - L * Math.sin(w) - q * Math.cos(w) * r).toFixed(1)}`;
      s.append(el('path', { d: `M${x1},${y1} L${p(1, B)} L${p(-1, B)} Z`, fill: C.INK }));
    }
    const xt = xe < xk ? xe - 4 : xe + 4;
    if (o.nummern !== false) nummer(s, nr, xt + (xe < xk ? -14 : 14), yk);
  };
  hinweis(1, 260, 180, 130, 60, 76, ende(1, 'punkt'));
  hinweis(2, xb, 140, 520, 70, 576, ende(2, 'pfeil'));
  hinweis(3, 360, 300, 470, 340, 540, ende(3, 'ohne'));
  return s;
}

// ================================================================= Normschrift

/** Strichbuchstaben im Raster, Masse in Einheiten von h/10 (y nach oben). Eigene Formen mit den Verhältnissen der Schriftform B. */
const GLYPH: Record<string, { w: number; d: string }> = {
  H: { w: 6, d: 'M0,0 L0,10 M6,0 L6,10 M0,5 L6,5' },
  b: { w: 5, d: 'M0,10 L0,0 M0,3.5 A2.5,3.5 0 1 0 5,3.5 A2.5,3.5 0 1 0 0,3.5' },
  L: { w: 5, d: 'M0,10 L0,0 L5,0' },
  A: { w: 6, d: 'M0,0 L3,10 L6,0 M1.05,3.5 L4.95,3.5' },
};
const TAN15 = Math.tan((15 * Math.PI) / 180);

/**
 * Normschrift Form B im Raster (NA S. 42, TB S. 64): Grundlinie, Höhe c der Kleinbuchstaben (≈ 0,7 · h), Schrifthöhe h, Linienbreite d = h/10.
 * Links «Hb» mit Buchstabenabstand a = 2 · d, rechts «LA» mit halbiertem Abstand (= d).
 * schraeg: 15° nach rechts geneigt, mit Winkel (dann ohne Masse). masse: h, c, a in Blau. frage: dieses Mass heisst «?».
 */
export function schriftRaster(o: { schraeg?: boolean; masse?: boolean; frage?: 'h' | 'c' | 'a' } = {}): S {
  const masse = !!o.masse && !o.schraeg;
  const s = blatt(masse ? 290 : 250, `Normschrift Form B, ${o.schraeg ? 'schräg (15°)' : 'senkrecht'}`);
  const E = 12, yB = 190, d = E; // 1 Rastereinheit = h/10 = d
  // Hilfslinien: Grundlinie, Höhe c (7 Einheiten), Schrifthöhe h (10 Einheiten)
  for (const y of [0, 7, 10]) line(s, 40, yB - y * E, 620, yB - y * E, { stroke: C.GRAU, 'stroke-width': 0.8, ...(y ? { 'stroke-dasharray': '6 4' } : {}) });
  const g = el('g', {});
  const zeichne = (ch: string, x0: number) => {
    const gl = GLYPH[ch];
    const pfad = gl.d.replace(/([MLA])([^MLA]*)/g, (_, c: string, rest: string) => {
      const n = rest.trim().split(/[ ,]+/).map(Number);
      if (c === 'A') return `A${n[0] * E},${n[1] * E} ${n[2]} ${n[3]} ${n[4]} ${(x0 + n[5] * E).toFixed(1)},${(yB - n[6] * E).toFixed(1)} `;
      return `${c}${(x0 + n[0] * E).toFixed(1)},${(yB - n[1] * E).toFixed(1)} `;
    });
    g.append(el('path', { d: pfad, fill: 'none', stroke: C.INK, 'stroke-width': d, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    return x0 + gl.w * E;
  };
  // Abstand a = 2 · d zwischen den Strichrändern. Die Striche liegen mittig: darum + d für die halben Strichbreiten.
  const x0 = o.schraeg ? 150 : 110;
  const xHe = zeichne('H', x0), xb = xHe + 2 * d + d, xbe = zeichne('b', xb);
  const xL = xbe + 70, xLe = zeichne('L', xL), xA = xLe + d + d;
  zeichne('A', xA);
  // Schräg: um 15° nach rechts scheren (Grundlinie bleibt)
  if (o.schraeg) g.setAttribute('transform', `matrix(1 0 ${(-TAN15).toFixed(4)} 1 ${(yB * TAN15).toFixed(2)} 0)`);
  s.append(g);
  if (masse) {
    const lab = (k: 'h' | 'c' | 'a', t: string) => (o.frage === k ? '?' : t);
    mV(s, yB - 10 * E, yB, x0 - 44, lab('h', 'h'), x0 - 10);
    mV(s, yB - 7 * E, yB, xbe + 36, lab('c', 'c'), xbe + 10);
    // Buchstabenabstand a zwischen H und b, unter der Grundlinie
    const a1 = xHe + d / 2, a2 = xb - d / 2, ya = yB + 22;
    for (const x of [a1, a2]) line(s, x, yB + 12, x, ya + 8, { stroke: C.L, 'stroke-width': 1.2 });
    line(s, a1, ya, a2, ya, { stroke: C.L, 'stroke-width': 1.2 });
    txt(s, (a1 + a2) / 2, ya + 28, lab('a', 'a'), { 'font-size': 18, fill: C.L, 'text-anchor': 'middle', 'font-weight': 700 });
    // bei LA halbiert
    const l1 = xLe + d / 2, l2 = xA - d / 2;
    for (const x of [l1, l2]) line(s, x, yB + 12, x, ya + 8, { stroke: C.GRAU, 'stroke-width': 1.2 });
    txt(s, (l1 + l2) / 2, ya + 28, 'halbiert', { 'font-size': 17, fill: C.GRAU, 'text-anchor': 'middle' });
  }
  if (o.schraeg) {
    // 15° gegen die Senkrechte
    const px = 70, r = 96;
    line(s, px, yB, px, yB - 124, { stroke: C.GRAU, 'stroke-width': 1, 'stroke-dasharray': '4 3' });
    line(s, px, yB, px + 128 * TAN15, yB - 128, { stroke: C.L, 'stroke-width': 1.5 });
    const w = (15 * Math.PI) / 180;
    s.append(el('path', { d: `M${px},${yB - r} A${r},${r} 0 0 1 ${(px + r * Math.sin(w)).toFixed(1)},${(yB - r * Math.cos(w)).toFixed(1)}`, fill: 'none', stroke: C.L, 'stroke-width': 1.5 }));
    txt(s, px - 8, yB - r + 6, '15°', { 'font-size': 18, fill: C.L, 'font-weight': 700, 'text-anchor': 'end' });
  }
  return s;
}

// ================================================================= Schriftfeld

/** Felder im Beispiel-Schriftfeld (eigene Aufteilung, Feldmasse sind nicht vorgeschrieben, TB S. 66). x, w in mm; Zeile 0–3. */
export const SF_LAYOUT: { nr: number; x: number; w: number; z: number; zh?: number; inhalt: string; gross?: boolean }[] = [
  { nr: 11, x: 0, w: 26, z: 0, inhalt: 'KON' },
  { nr: 12, x: 26, w: 43, z: 0, inhalt: 'T. Roth' },
  { nr: 13, x: 0, w: 35, z: 1, inhalt: 'A. Beispiel' },
  { nr: 14, x: 35, w: 34, z: 1, inhalt: 'P. Meier' },
  { nr: 1, x: 0, w: 69, z: 2, zh: 2, inhalt: 'Muster AG', gross: true },
  { nr: 9, x: 69, w: 60, z: 0, inhalt: 'Einzelteilzeichnung' },
  { nr: 2, x: 69, w: 60, z: 1, zh: 2, inhalt: 'Lagerbock', gross: true },
  { nr: 3, x: 69, w: 60, z: 3, inhalt: 'für Förderband' },
  { nr: 10, x: 129, w: 51, z: 0, inhalt: 'freigegeben' },
  { nr: 4, x: 129, w: 42, z: 1, inhalt: 'LB-2041-07' },
  { nr: 5, x: 171, w: 9, z: 1, inhalt: 'B' },
  { nr: 6, x: 129, w: 33, z: 2, inhalt: '2026-12-05' },
  { nr: 7, x: 162, w: 9, z: 2, inhalt: 'de' },
  { nr: 8, x: 171, w: 9, z: 2, inhalt: '1/2' },
  { nr: 15, x: 129, w: 51, z: 3, inhalt: 'Lagerung' },
];

/**
 * Beispiel für ein Schriftfeld, 180 mm breit (TB S. 66, DIN EN ISO 7200). Höhe schematisch (Zeilen grösser gezeichnet, damit man es am Handy lesen kann).
 * hervor: Feld-Nr. mit orangem Rahmen. leer: Feld-Nr. ohne Inhalt («?»).
 */
export function schriftfeldBild(o: { hervor?: number; leer?: number } = {}): S {
  const k = 612 / 180, zh = 46, x0 = 14, y0 = 40;
  const s = blatt(y0 + 4 * zh + 52, 'Beispiel für ein Schriftfeld (eigene Aufteilung)');
  txt(s, x0, 26, 'Breite 180 mm', { 'font-size': 18, fill: C.GRAU });
  for (const f of SF_LAYOUT) {
    const x = x0 + f.x * k, y = y0 + f.z * zh, w = f.w * k, h = (f.zh ?? 1) * zh;
    s.append(el('rect', { x, y, width: w, height: h, fill: o.hervor === f.nr ? '#fdf1dc' : '#fff', stroke: C.INK, 'stroke-width': LB.schmal }));
    const t = o.leer === f.nr ? '?' : f.inhalt;
    const fs = f.gross ? 22 : 18;
    txt(s, x + w / 2, y + h / 2 + fs * 0.36, t, { 'font-size': fs, 'text-anchor': 'middle', 'font-weight': f.gross || t === '?' ? 700 : 400, fill: t === '?' ? C.L : C.INK });
  }
  // Aussenrahmen breit
  s.append(el('rect', { x: x0, y: y0, width: 180 * k, height: 4 * zh, fill: 'none', stroke: C.INK, 'stroke-width': LB.breit }));
  const h = SF_LAYOUT.find((f) => f.nr === o.hervor);
  if (h) s.append(el('rect', { x: x0 + h.x * k + 2, y: y0 + h.z * zh + 2, width: h.w * k - 4, height: (h.zh ?? 1) * zh - 4, fill: 'none', stroke: ORANGE, 'stroke-width': 3, rx: 3 }));
  txt(s, x0, y0 + 4 * zh + 30, 'Feldmasse frei wählbar', { 'font-size': 18, fill: C.GRAU });
  return s;
}

// ================================================================= Normzahlen

/** Logarithmische Leiter 1 … 10 mit den Grundreihen. Gleicher Abstand = gleicher Stufensprung. */
export function normzahlLeiter(o: { reihen?: (5 | 10 | 20)[]; hervor?: number; frage?: number } = {}): S {
  const reihen = o.reihen ?? [5, 10, 20];
  const x0 = 50, B = 540, zeile = 74, y0 = 50;
  const s = blatt(y0 + reihen.length * zeile + 10, 'Normzahlen auf einer logarithmischen Leiter');
  const X = (v: number) => x0 + B * Math.log10(v);
  reihen.forEach((r, i) => {
    const y = y0 + i * zeile;
    txt(s, 4, y + 6, `R${r}`, { 'font-size': 17, 'font-weight': 700 });
    line(s, x0, y, x0 + B, y, { 'stroke-width': LB.breit });
    REIHE[r].forEach((v, j) => {
      const x = X(v), mark = o.hervor === v || o.frage === v;
      line(s, x, y - 9, x, y + 9, { 'stroke-width': mark ? 3 : 1.5, stroke: mark ? C.L : C.INK });
      // Beschriftung: R5 und R10 alle, R20 nur jede zweite (sonst zu eng)
      const zeige = r !== 20 || j % 2 === 0 || mark;
      if (zeige) {
        const t = o.frage === v ? '?' : String(v).replace('.', ',');
        txt(s, x, y + 30, t, { 'font-size': 17, 'text-anchor': 'middle', fill: mark ? C.L : C.INK, 'font-weight': mark ? 700 : 400 });
      }
    });
  });
  return s;
}

/** Stifte, eigene Zeichnung zum Vergleich (NA S. 85): arithmetisch 10, 20 … 100 oder geometrisch nach R10 (Hauptwerte mal 10). */
export function stifte(art: 'arith' | 'geom'): S {
  const L = art === 'arith' ? [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] : [10, 12.5, 16, 20, 25, 31.5, 40, 50, 63, 80, 100];
  const s = blatt(70 + L.length * 26, art === 'arith' ? 'Stifte arithmetisch gestuft (gleiche Abstufung)' : 'Stifte geometrisch gestuft (gleicher Stufensprung, R10)');
  const k = 4.6;
  L.forEach((l, i) => {
    const y = 30 + i * 26;
    s.append(el('rect', { x: 90, y, width: l * k, height: 14, rx: 3, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 1.2 }));
    txt(s, 80, y + 13, String(l).replace('.', ','), { 'font-size': 17, 'text-anchor': 'end', fill: C.L });
  });
  txt(s, 90, 50 + L.length * 26, 'Länge in mm', { 'font-size': 17, fill: C.GRAU });
  return s;
}

/** Zylindrischer Behälter (Tab. 85/1): Durchmesser d und Höhe h in Blau. */
export function behaelter(o: { d: number; h: number; frage?: boolean }): S {
  const s = blatt(330, 'Zylindrischer Behälter');
  const k = 170 / Math.max(o.d, o.h), w = o.d * k, hh = o.h * k, cx = 300, yT = 60, ry = 18;
  s.append(el('path', { d: `M${cx - w / 2},${yT} L${cx - w / 2},${yT + hh} A${w / 2},${ry} 0 0 0 ${cx + w / 2},${yT + hh} L${cx + w / 2},${yT} Z`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  s.append(el('ellipse', { cx, cy: yT, rx: w / 2, ry, fill: '#cfe1f5', stroke: C.STAHLRAND, 'stroke-width': LB.breit }));
  mH(s, cx - w / 2, cx + w / 2, yT + hh + ry + 40, `⌀${o.d}`, yT + hh);
  mV(s, yT, yT + hh, cx + w / 2 + 40, String(o.h), cx + w / 2);
  if (o.frage) txt(s, cx, yT + hh / 2 + 8, 'V = ?', { 'font-size': 22, 'font-weight': 700, 'text-anchor': 'middle', fill: C.L });
  return s;
}

