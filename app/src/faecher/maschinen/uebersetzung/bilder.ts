// Bauteilbilder für das Kapitel Zahnräder: Übersetzung.
// Vorderansicht (Räder in einer Reihe mit Drehsinn) und Getriebeschema (Seitenansicht, mehrstufig).
import { C, blatt, drehsinn, el, line, txt } from '../../../core/draw/svg';
import { flussBand, gehaeuse, lagerX, radSchnitt, welleBalken } from '../../../core/draw/getriebe';
import { kranz } from '../zahnrad/bilder';

const FARBEN = ['#cfe0f3', C.STAHL, '#d9e8f7', '#bcd5ef'];

export interface Reihe {
  zs: number[];
  /** Drehsinn von Rad 1: true = im Uhrzeigersinn */
  cw: boolean;
  /** Beschriftung oben pro Rad (Standard «z_i = …») */
  oben?: string[];
  /** Beschriftung unten pro Rad (z. B. Drehzahl) */
  unten?: string[];
  /** Für diese Räder statt Pfeil ein «?» zeichnen */
  frage?: number[];
  /** Pfeil nur bei Rad 1 (und Fragen) zeichnen */
  nurErster?: boolean;
}

/** Räder in einer Reihe, jedes greift ins nächste. Drehsinn wechselt von Rad zu Rad. */
export function reihe(o: Reihe) {
  const s = blatt(300, 'Zahnräder in einer Reihe mit Drehsinn');
  const summe = o.zs.reduce((a, b) => a + b, 0);
  const k = Math.min(540 / (summe + 4), 170 / Math.max(...o.zs));
  const cy = 145;
  const start = s.childNodes.length;
  let yMin = Infinity, yMax = -Infinity;
  const belegt: { x0: number; x1: number; y: number }[] = [];
  let cx = 320 - (k * summe) / 2 + (k * o.zs[0]) / 2;
  const mitten: { cx: number; cy: number; r: number }[] = [];
  let ph = 0, cyAkt = cy;
  o.zs.forEach((z, i) => {
    const r = (z * k) / 2, ap = (2 * Math.PI) / z;
    if (i === 0) {
      ph = Math.PI / 2 - 0.25 * ap; // Zahnmitte zeigt nach rechts
    } else {
      // Zahnmitte des Vorgängers suchen, die am nächsten bei 0° liegt, und das Rad dort ansetzen
      const v = mitten[i - 1], zv = o.zs[i - 1], apv = (2 * Math.PI) / zv;
      const basis = -Math.PI / 2 + ph + 0.25 * apv;
      const j = Math.round(-basis / apv);
      const th = basis + j * apv;
      cx = v.cx + (v.r + r) * Math.cos(th);
      cyAkt = v.cy + (v.r + r) * Math.sin(th);
      ph = th + Math.PI + Math.PI / 2 - 0.75 * ap; // Lückenmitte zeigt zum Vorgänger
    }
    kranz(s, cx, cyAkt, r, z, FARBEN[i % FARBEN.length], { echt: true, phase: ph });
    mitten.push({ cx, cy: cyAkt, r });
  });
  mitten.forEach((g, i) => {
    const cw = i % 2 === 0 ? o.cw : !o.cw;
    const ra = g.r + k;
    const rp = Math.max(g.r * 0.62, 20);
    if (o.frage?.includes(i)) {
      txt(s, g.cx, g.cy + 8, '?', { fill: C.V, 'font-weight': 700, 'font-size': 22, 'text-anchor': 'middle' });
    } else if (!o.nurErster || i === 0) {
      drehsinn(s, g.cx, g.cy, rp, cw, -90, 110);
    }
    // Erstes Rad: Text nach links, letztes Rad: nach rechts, damit er nicht über das Nachbarrad läuft
    const letzt = i === mitten.length - 1;
    const [xt, anker] = i === 0 && g.r < 50 ? [g.cx + 12, 'end'] : letzt && i > 0 && g.r < 50 && g.cx < 540 ? [g.cx - 12, 'start'] : [g.cx, 'middle'];
    // Deckt die obere Beschriftung eine frühere (lange Texte wie «z_Z = 20 → 300»), kommt sie unter das Rad
    const oben = o.oben?.[i] ?? `z_${i + 1} = ${o.zs[i]}`;
    const w = oben.replace(/_/g, '').length * 7.8;
    const x0 = anker === 'end' ? xt - w : anker === 'middle' ? xt - w / 2 : xt;
    let yO = Math.min(g.cy - ra - 16, g.cy - rp - 12);
    const deckt = (y: number) => belegt.some((b) => x0 < b.x1 + 6 && x0 + w > b.x0 - 6 && Math.abs(b.y - y) < 17);
    let xO = xt;
    if (deckt(yO)) {
      if (o.unten?.[i]) yO -= 18;
      else {
        // unter das Rad, und nicht in das nächste Rad hinein
        yO = g.cy + ra + 22;
        const n = mitten[i + 1];
        if (n) xO -= Math.max(0, x0 + w - (n.cx - n.r - 8));
      }
    }
    while (deckt(yO)) yO -= 18;
    belegt.push({ x0: x0 + xO - xt, x1: x0 + xO - xt + w, y: yO });
    txt(s, xO, yO, oben, { 'text-anchor': anker, 'font-size': 14 });
    // Untere Beschriftung tiefer setzen, wenn sie der vorherigen zu nahe kommt
    const yU = g.cy + ra + 22 + (i > 0 && o.unten?.[i - 1] && g.cx - mitten[i - 1].cx < 110 ? 20 : 0);
    if (o.unten?.[i]) txt(s, xt, yU, o.unten[i], { 'text-anchor': anker, 'font-size': 14, fill: o.unten[i].startsWith('M') ? C.M : C.V, 'font-weight': 600 });
    yMin = Math.min(yMin, yO - 14, g.cy - ra);
    yMax = Math.max(yMax, g.cy + ra, yO + 4, o.unten?.[i] ? yU + 4 : -Infinity);
  });
  // Die Räder wandern je nach Zähnezahl nach oben oder unten: alles senkrecht ins Blatt schieben (Rand 6)
  const dy = yMin < 6 ? 6 - yMin : yMax > 294 ? Math.max(294 - yMax, 6 - yMin) : 0;
  if (dy) {
    const g = el('g', { transform: `translate(0 ${dy.toFixed(1)})` });
    g.append(...[...s.childNodes].slice(start));
    s.append(g);
  }
  return s;
}

export interface Schema {
  /** Stufen: [treibendes Rad, getriebenes Rad] */
  stufen: [number, number][];
  /** Beschriftung pro Rad, Reihenfolge z_1, z_2, z_3 … (Standard «z_i = …») */
  namen?: string[];
  an?: string;
  ab?: string;
  /** Seiltrommel an der Abtriebswelle */
  trommel?: string;
  /** Kraftfluss als Band zeigen (Standard: ja) */
  fluss?: boolean;
}

/**
 * Getriebeschema in der Seitenansicht (Stil wie Buch-Getriebeplan, 03.12.2026): Wellen waagrecht im Gehäuse-Rechteck, Lager als Striche,
 * Räder mit Kopf-, Teil- und Fusskreis. Teilkreise der kämmenden Räder berühren sich. Kraftfluss als magenta Linie.
 */
export function schema(o: Schema) {
  const n = o.stufen.length;
  const halb = o.stufen.flat().map((z) => z / 2);
  // Höhe in «Radien»: oberstes Rad oben, dann pro Stufe r_a + r_b, unterstes Rad unten
  const einheiten = halb[0] + o.stufen.reduce((a, [za, zb]) => a + za / 2 + zb / 2, 0) + halb[halb.length - 1];
  const k = Math.min(250 / einheiten, 3.4); // px pro Zahn = Modul im Bild
  const dx = n === 1 ? 0 : Math.min(130, 240 / (n - 1));
  const X = o.stufen.map((_, i) => 320 + i * dx - ((n - 1) * dx) / 2);
  const Y: number[] = [46 + halb[0] * k];
  o.stufen.forEach(([za, zb], i) => Y.push(Y[i] + ((za + zb) / 2) * k));
  // Unterkante: tiefster Kopfkreis + Rand
  const unten = Math.max(...o.stufen.flatMap(([za, zb], i) => [Y[i] + (za / 2 + 1) * k, Y[i + 1] + (zb / 2 + 1) * k]));
  const yG1 = 18, yG2 = Math.max(unten + 34, Y[n] + 40);
  const h = Math.round(yG2 + (o.ab && !o.trommel ? 36 : 14));
  const s = blatt(h, 'Getriebeschema mit Gehäuse, Lagern, Wellen und Zahnrädern');
  const FS = 20;
  // Gehäuse links vor dem ersten Rad, rechts nach dem letzten (Platz für die Beschriftung rechts der Räder)
  const xL = X[0] - 44, xR = X[n - 1] + 112;
  gehaeuse(s, xL, yG1, xR, yG2);
  const xEnde = o.trommel ? xR + 96 : 630;
  for (let w = 0; w <= n; w++) {
    welleBalken(s, w === 0 ? 6 : xL - 14, w === n ? xEnde : xR + 14, Y[w]);
    lagerX(s, xL, Y[w]);
    lagerX(s, xR, Y[w]);
  }
  const xT = xR + 30; // Seiltrommel
  if (o.fluss !== false) {
    const pts: [number, number][] = [[6, Y[0]]];
    X.forEach((x, i) => pts.push([x, Y[i]], [x, Y[i + 1]]));
    pts.push([o.trommel ? xT : 618, Y[n]]);
    flussBand(s, pts);
  }
  let nr = 0;
  o.stufen.forEach(([za, zb], i) => {
    radSchnitt(s, X[i], Y[i], (za / 2) * k, { mod: k, fill: FARBEN[0], b: 13 });
    radSchnitt(s, X[i], Y[i + 1], (zb / 2) * k, { mod: k, fill: C.STAHL, b: 13 });
    const na = o.namen?.[nr] ?? `z_${nr + 1} = ${za}`;
    const nb = o.namen?.[nr + 1] ?? `z_${nr + 2} = ${zb}`;
    nr += 2;
    // treibendes Rad: über seiner Welle, getriebenes Rad: unter seiner Welle (so überlappen sie nie)
    txt(s, X[i] + 24, Y[i] - 12, na, { 'font-size': FS });
    txt(s, X[i] + 24, Y[i + 1] + 26, nb, { 'font-size': FS });
  });
  const farbe = (t: string) => (t.startsWith('M') ? C.M : C.V);
  if (o.an) txt(s, 6, Y[0] - 14, o.an, { fill: farbe(o.an), 'font-weight': 600, 'font-size': FS });
  if (o.trommel) {
    const yT = Y[n], rT = 34;
    s.append(el('rect', { x: xT, y: yT - rT, width: 44, height: 2 * rT, fill: C.HOLZ, stroke: '#8a6d1f', 'stroke-width': 1.2 }));
    line(s, xT + 40, yT + rT, xT + 40, yT + rT + 30, { stroke: C.INK, 'stroke-width': 2 });
    txt(s, xT + 22, yT - rT - 10, o.trommel, { 'font-size': FS, 'text-anchor': 'middle', fill: C.L, 'font-weight': 600 });
    if (o.ab) txt(s, xT + 22, yT - rT - 34, o.ab, { fill: C.V, 'font-weight': 600, 'font-size': FS, 'text-anchor': 'middle' });
  } else if (o.ab) {
    txt(s, 634, yG2 + 26, o.ab, { fill: farbe(o.ab), 'font-weight': 600, 'font-size': FS, 'text-anchor': 'end' });
  }
  return s;
}
