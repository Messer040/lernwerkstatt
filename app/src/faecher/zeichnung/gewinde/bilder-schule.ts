// Bilder zu zwei Unterrichtsaufgaben (Elias, 16.12.2026): «Gewinde richtig oder falsch?» und «Schraubenverbindung im Schnitt skizzieren».
// Eigene Motive (Zapfen links, Bund rechts; Klemmleiste auf Platte), keine Buchbilder.
import { C, blatt, el, massH, massV, strichpunkt, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
const B = 2.4, N = 1, STRICH = '7 4';

function schraffur(s: S, id: string, winkel: number, abstand: number): string {
  const full = `${s.getAttribute('data-mid')}${id}`;
  s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: abstand, height: abstand, patternTransform: `rotate(${winkel})` },
    el('rect', { width: abstand, height: abstand, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: abstand, stroke: C.INK, 'stroke-width': 1.2 })));
  return `url(#${full})`;
}

// ============================================================ Bolzen mit Aussen- und Innengewinde
/** 'ansicht' und 'teilschnitt' sind richtig, alle anderen haben genau einen Fehler (Arten wie in der Lösung des Lehrers). */
export type BolzenArt = 'ansicht' | 'teilschnitt' | 'vertauscht' | 'kernStrich' | 'oeffnungOffen' | 'oeffnungStrich' | 'vollschnitt' | 'kanteDurch' | 'verdecktEnde';

/** Bolzen: links Aussengewinde, rechts Bund mit Innengewinde (Grundloch). (ox, oy) = linkes Ende auf der Achse, k = Massstab. */
function bolzen(s: S, art: BolzenArt, ox: number, oy: number, k: number, hatch: string) {
  const X = (x: number) => ox + k * x, Y = (y: number) => oy + k * y;
  const L = (x1: number, y1: number, x2: number, y2: number, w = B, dash?: string) =>
    s.append(el('line', { x1: X(x1), y1: Y(y1), x2: X(x2), y2: Y(y2), stroke: C.INK, 'stroke-width': w, ...(dash ? { 'stroke-dasharray': dash } : {}) }));
  const P = (d: (string | number)[][], o: Record<string, unknown>) =>
    s.append(el('path', { d: d.map(([c, ...z]) => c + z.map((v, i) => (i % 2 ? Y(+v) : X(+v))).join(',')).join(' '), fill: 'none', ...o }));
  const ra = 42, rk = 34, xg = 88, xs = 172, xe = 222, rb = 74, ia = 23, ik = 17, xn = 156, xl = 132, xt = xl - ik / Math.sqrt(3);
  const voll = art === 'vollschnitt';
  const schnitt = voll || art === 'teilschnitt' || art === 'oeffnungOffen' || art === 'oeffnungStrich' || art === 'kanteDurch';
  const umriss = [['M', 0, -ra + 8], ['L', 8, -ra], ['L', xs, -ra], ['L', xs, -rb], ['L', xe, -rb], ['L', xe, rb], ['L', xs, rb], ['L', xs, ra], ['L', 8, ra], ['L', 0, ra - 8], ['Z']];
  const welle = [['M', 108, -ra], ['C', 100, -22, 116, -14, 108, 4], ['C', 101, 20, 114, 30, 108, ra]];
  if (voll) P(umriss, { fill: hatch });
  else if (schnitt) P([...welle, ['L', xs, ra], ['L', xs, rb], ['L', xe, rb], ['L', xe, -rb], ['L', xs, -rb], ['L', xs, -ra], ['Z']], { fill: hatch });
  if (schnitt) P([['M', xe, -ik], ['L', xl, -ik], ['L', xt, 0], ['L', xl, ik], ['L', xe, ik], ['Z']], { fill: '#fff' });
  // Umriss
  const offen = art === 'oeffnungOffen' || art === 'oeffnungStrich';
  const va = art === 'vertauscht';
  // Aussenkontur ohne Gewindezapfen
  P([['M', xg, -ra], ['L', xs, -ra], ['L', xs, -rb], ['L', xe, -rb], ['L', xe, offen ? -ik : rb], ...(offen ? [['M', xe, ik], ['L', xe, rb]] : []), ['L', xs, rb], ['L', xs, ra], ['L', xg, ra]], { stroke: C.INK, 'stroke-width': B, 'stroke-linejoin': 'round' });
  if (art === 'oeffnungStrich') L(xe, -ik, xe, ik, N, STRICH);
  // Gewindezapfen: Aussen-Ø breit, Kern-Ø schmal, Fase
  const wa = va ? N : B, wk = va ? B : N;
  P([['M', xg, -ra], ['L', 8, -ra], ['L', 0, -rk]], { stroke: C.INK, 'stroke-width': wa });
  P([['M', xg, ra], ['L', 8, ra], ['L', 0, rk]], { stroke: C.INK, 'stroke-width': wa });
  L(0, -rk, 0, rk, B);
  L(8, va ? -rk : -ra, 8, va ? rk : ra, va || voll ? N : B, voll ? STRICH : undefined);
  L(0, -rk, xg, -rk, wk, art === 'kernStrich' ? STRICH : undefined); L(0, rk, xg, rk, wk, art === 'kernStrich' ? STRICH : undefined);
  L(xg, -ra, xg, ra, voll ? N : B, voll ? STRICH : undefined);
  // Kante Bund/Schaft: in der Ansicht sichtbar, im Schnitt nicht
  if (!schnitt || art === 'kanteDurch') L(xs, -ra, xs, ra, B);
  // Innengewinde
  if (schnitt) {
    if (!voll) P(welle, { stroke: C.INK, 'stroke-width': N });
    P([['M', xe, -ik], ['L', xl, -ik], ['L', xt, 0], ['L', xl, ik], ['L', xe, ik], ['M', xl, -ik], ['L', xl, ik]], { stroke: C.INK, 'stroke-width': B });
    L(xe, -ia, xn, -ia, N); L(xe, ia, xn, ia, N);
    L(xn, -ia, xn, ia, B);
  } else {
    L(xe, -ia, xn, -ia, N, STRICH); L(xe, ia, xn, ia, N, STRICH);
    L(xe, -ik, xl, -ik, N, STRICH); L(xe, ik, xl, ik, N, STRICH);
    if (art === 'verdecktEnde') { L(xn, -ia, xn, -ik, N); L(xn, ik, xn, ia, N); } else { L(xn, -ia, xn, ia, N, STRICH); L(xl, -ik, xl, ik, N, STRICH); }
    P([['M', xl, -ik], ['L', xt, 0], ['L', xl, ik]], { stroke: C.INK, 'stroke-width': N, 'stroke-dasharray': '5 3' });
  }
  s.append(el('line', { x1: X(-12), y1: oy, x2: X(xe + 12), y2: oy, stroke: C.INK, 'stroke-width': 0.9, 'stroke-dasharray': strichpunkt(X(xe + 12) - X(-12)) }));
}

/** Vier Bolzen A–D im Raster 2 × 2. */
export function vierBolzen(arten: BolzenArt[], titel = 'Bolzen mit Aussen- und Innengewinde, vier Zeichnungen'): S {
  const s = blatt(456, titel);
  const h = schraffur(s, 'vb', 45, 10);
  arten.forEach((a, i) => {
    const x = (i % 2) * 320, y = Math.floor(i / 2) * 228;
    bolzen(s, a, x + 46, y + 102, 1.15, h);
    txt(s, x + 22, y + 34, 'ABCD'[i], { 'font-size': 24, 'text-anchor': 'middle', 'font-weight': 700, fill: C.L });
  });
  return s;
}

/** Ein Bolzen gross. */
export function einBolzen(a: BolzenArt): S {
  const s = blatt(330, 'Bolzen mit Aussen- und Innengewinde');
  bolzen(s, a, 90, 165, 2, schraffur(s, 'eb', 45, 13));
  return s;
}

// ============================================================ Schraubenverbindung im Schnitt
export type VerbindungFehler = 'geschnitten' | 'innen' | 'fuge' | 'spalt' | 'schraffur';

/** Zylinderschraube im Schnitt: Kopf versenkt in Teil 2, Durchgangsgewinde in Teil 1, keine Scheibe (Regeln NA S. 83, Lösung Lehrer 16.12.). */
export function verbindung(o: { fehler?: VerbindungFehler } = {}): S {
  const s = blatt(400, 'Schraubenverbindung im Schnitt');
  const f = o.fehler;
  const h1 = schraffur(s, 'v1', f === 'schraffur' ? 45 : -45, 15), h2 = schraffur(s, 'v2', 45, 15), h7 = schraffur(s, 'v7', 45, 7);
  const L = (x1: number, y1: number, x2: number, y2: number, w = B) => s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w }));
  const P = (d: string, fill: string, w = 0) => s.append(el('path', { d, fill, stroke: w ? C.INK : 'none', 'stroke-width': w, 'stroke-linejoin': 'round' }));
  const X = 320, yo = 36, yf = 190, yu = 356; // Achse, Oberkante Teil 2, Trennfuge, Unterkante Teil 1
  const ra = 32, rk = 26, rd = f === 'spalt' ? ra : 41, rs = 64, ySitz = 106, rKopf = 52, yKopf = 43, yEnde = 326;
  const xl1 = 90, xl2 = 180, xr = 500;
  const bruch = (y1: number, y2: number) => { const d = (y2 - y1) / 4; return `C${xr - 9},${y1 + d} ${xr + 9},${y1 + d} ${xr},${y1 + 2 * d} C${xr - 9},${y1 + 3 * d} ${xr + 9},${y1 + 3 * d} ${xr},${y2}`; };
  // Schraffierte Teile
  P(`M${xl2},${yo} L${xr},${yo} ${bruch(yo, yf)} L${xl2},${yf} Z`, h2);
  P(`M${xl1},${yf} L${xr},${yf} ${bruch(yf, yu)} L${xl1},${yu} Z`, h1);
  // Senkung, Durchgangsbohrung, Kernloch frei
  P(`M${X - rs},${yo} L${X + rs},${yo} L${X + rs},${ySitz} L${X + rd},${ySitz} L${X + rd},${yf} L${X - rd},${yf} L${X - rd},${ySitz} L${X - rs},${ySitz} Z`, '#fff');
  P(`M${X - rk},${yf} L${X + rk},${yf} L${X + rk},${yu} L${X - rk},${yu} Z`, '#fff');
  // Kanten
  L(xl2, yo, xr, yo); L(xl2, yo, xl2, yf); L(xl1, yf, xl1, yu); L(xl1, yu, xr, yu);
  P(`M${xr},${yo} ${bruch(yo, yf)} ${bruch(yf, yu)}`, 'none', N);
  for (const v of [-1, 1]) {
    L(X + v * rs, yo, X + v * rs, ySitz); L(X + v * rs, ySitz, X + v * rd, ySitz); L(X + v * rd, ySitz, X + v * rd, yf);
    L(X + v * rk, yEnde, X + v * rk, yu); L(X + v * ra, yEnde, X + v * ra, yu, N); // freies Innengewinde unter der Schraube
  }
  const bis = f === 'fuge' ? rd : ra;
  L(xl1, yf, X - bis, yf); L(X + bis, yf, xr, yf);
  // Schraube (nicht geschnitten)
  const fs = f === 'geschnitten' ? h7 : '#fff';
  P(`M${X - rKopf},${ySitz} L${X - rKopf},${yKopf + 9} Q${X - rKopf},${yKopf} ${X - rKopf + 9},${yKopf} L${X + rKopf - 9},${yKopf} Q${X + rKopf},${yKopf} ${X + rKopf},${yKopf + 9} L${X + rKopf},${ySitz} Z`, fs, B);
  P(`M${X - ra},${ySitz} L${X - ra},${yEnde - 6} L${X - rk},${yEnde} L${X + rk},${yEnde} L${X + ra},${yEnde - 6} L${X + ra},${ySitz}`, fs, B);
  L(X - ra, yEnde - 6, X + ra, yEnde - 6);
  L(X - rk, ySitz, X - rk, yEnde, N); L(X + rk, ySitz, X + rk, yEnde, N);
  if (f === 'innen') { L(X - rk, yf, X - rk, yu); L(X + rk, yf, X + rk, yu); }
  s.append(el('line', { x1: X, y1: 16, x2: X, y2: 378, stroke: C.INK, 'stroke-width': 0.9, 'stroke-dasharray': strichpunkt(378 - 16) }));
  const nr = (n: string, zx: number, zy: number, x: number, y: number) => {
    L(zx, zy, x, y, 1); s.append(el('circle', { cx: zx, cy: zy, r: 3.5, fill: C.INK }));
    txt(s, x + (x < zx ? -10 : 10), y + 8, n, { 'font-size': 24, 'text-anchor': x < zx ? 'end' : 'start' });
  };
  nr('1', 130, 270, 60, 240); nr('2', 210, 80, 130, 60); nr('3', X + 12, 150, 560, 110);
  return s;
}

// ============================================================ Verschraubte Teile von vorne, Stehbolzen
/** Draufsicht A–D: 'bolzen' = Bolzen steht vor, 'mutter' = Bolzenende liegt tiefer als die Fläche, die anderen sind falsch. */
export type StirnArt = 'bolzen' | 'mutter' | 'beideBreit' | 'kernStrich';
/** Oben zwei Schnitte (1: Bolzen steht vor, 2: Bolzen liegt zurück), unten vier Draufsichten A–D (Regel NA S. 83). */
export function stirnansicht(arten: StirnArt[]): S {
  const s = blatt(400, 'Bolzen in einem Gewindeloch: zwei Schnitte und vier Draufsichten');
  const h = schraffur(s, 'sa', 45, 10), ra = 28, rk = 23;
  const L = (x1: number, y1: number, x2: number, y2: number, w = B) => s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w }));
  const achse = (x1: number, y1: number, x2: number, y2: number) => s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': 0.9, 'stroke-dasharray': strichpunkt(Math.hypot(x2 - x1, y2 - y1)) }));
  const schnitt = (x: number, vor: boolean, nr: string) => {
    const yo = 70, yu = 130, ye = vor ? 36 : 94, yb = 196;
    s.append(el('rect', { x: x - 90, y: yo, width: 180, height: yu - yo, fill: h, stroke: C.INK, 'stroke-width': B }));
    if (!vor) { // freies Innengewinde über dem Bolzen
      s.append(el('rect', { x: x - rk, y: yo, width: 2 * rk, height: ye - yo, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
      for (const v of [-1, 1]) L(x + v * ra, yo, x + v * ra, ye, N);
    }
    s.append(el('path', { d: `M${x - ra},${yb} V${ye + 5} L${x - rk},${ye} H${x + rk} L${x + ra},${ye + 5} V${yb} C${x + 10},${yb + 10} ${x - 10},${yb - 10} ${x - ra},${yb} Z`, fill: '#fff', stroke: C.INK, 'stroke-width': B, 'stroke-linejoin': 'round' }));
    L(x - ra, ye + 5, x + ra, ye + 5);
    for (const v of [-1, 1]) L(x + v * rk, ye, x + v * rk, yb - 2, N);
    achse(x, 20, x, yb + 14);
    txt(s, x - 112, 106, nr, { 'font-size': 24, 'text-anchor': 'middle', 'font-weight': 700, fill: C.L });
  };
  schnitt(190, true, '1'); schnitt(470, false, '2');
  const bogen = (x: number, y: number, r: number) => s.append(el('path', { d: `M${x + r * 0.17},${y - r * 0.985} A${r},${r} 0 1 0 ${x + r * 0.985},${y + r * 0.17}`, fill: 'none', stroke: C.INK, 'stroke-width': N }));
  const kreis = (x: number, y: number, r: number, w: number, dash?: string) => s.append(el('circle', { cx: x, cy: y, r, fill: 'none', stroke: C.INK, 'stroke-width': w, ...(dash ? { 'stroke-dasharray': dash } : {}) }));
  arten.forEach((a, i) => {
    const x = 95 + i * 150, y = 310;
    s.append(el('rect', { x: x - 62, y: y - 46, width: 124, height: 92, fill: '#fff', stroke: C.INK, 'stroke-width': B }));
    if (a === 'bolzen') { kreis(x, y, ra, B); bogen(x, y, rk - 1); }
    if (a === 'mutter') { kreis(x, y, rk, B); bogen(x, y, ra + 1); }
    if (a === 'beideBreit') { kreis(x, y, ra, B); kreis(x, y, rk - 1, B); }
    if (a === 'kernStrich') { kreis(x, y, ra, B); kreis(x, y, rk - 1, N, STRICH); }
    achse(x - ra - 10, y, x + ra + 10, y); achse(x, y - ra - 10, x, y + ra + 10);
    txt(s, x, 386, 'ABCD'[i], { 'font-size': 24, 'text-anchor': 'middle', 'font-weight': 700, fill: C.L });
  });
  return s;
}

/** Stehbolzen mit Linksgewinde links und Rechtsgewinde rechts, bemasst (Längen in mm). */
export function stehbolzen(p: { d: number; l1: number; l2: number; L: number }): S {
  const s = blatt(260, 'Stehbolzen mit zwei Gewinden');
  const k = 400 / p.L, x0 = 120, x1 = 520, ya = 110, ra = 34, rk = 28, g1 = x0 + p.l1 * k, g2 = x1 - p.l2 * k;
  const L = (a: number, b: number, c: number, d: number, w = B) => s.append(el('line', { x1: a, y1: b, x2: c, y2: d, stroke: C.INK, 'stroke-width': w }));
  s.append(el('path', { d: `M${x0},${ya - rk} L${x0 + 6},${ya - ra} H${x1 - 6} L${x1},${ya - rk} V${ya + rk} L${x1 - 6},${ya + ra} H${x0 + 6} L${x0},${ya + rk} Z`, fill: '#eef2f7', stroke: C.INK, 'stroke-width': B, 'stroke-linejoin': 'round' }));
  for (const x of [x0 + 6, g1, g2, x1 - 6]) L(x, ya - ra, x, ya + ra);
  for (const v of [-1, 1]) { L(x0, ya + v * rk, g1, ya + v * rk, N); L(g2, ya + v * rk, x1, ya + v * rk, N); }
  s.append(el('line', { x1: x0 - 14, y1: ya, x2: x1 + 14, y2: ya, stroke: C.INK, 'stroke-width': 0.9, 'stroke-dasharray': strichpunkt(x1 - x0 + 28) }));
  massH(s, x0, g1, ya + ra + 34, String(p.l1), ya + ra); massH(s, g2, x1, ya + ra + 34, String(p.l2), ya + ra);
  massH(s, x0, x1, ya + ra + 84, String(p.L), ya + ra);
  massV(s, ya - ra, ya + ra, x0 - 44, `M${p.d}-LH`, x0 + 6); massV(s, ya - ra, ya + ra, x1 + 50, `M${p.d}`, x1 - 6);
  return s;
}

/** Raumbild: Leiste (2) liegt auf der Platte (1), Zylinderschraube versenkt. Isometrisch. */
export function vorrichtung(): S {
  const s = blatt(330, 'Vorrichtung im Raumbild');
  const p = (x: number, y: number, z: number) => [300 + (x - y) * 0.866, 116 + (x + y) * 0.5 - z];
  const fl = (pts: number[][], fill: string) => s.append(el('polygon', { points: pts.map((q) => p(q[0], q[1], q[2]).map((v) => v.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  const quader = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, f: string[]) => {
    fl([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], f[0]);
    fl([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], f[1]);
    fl([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], f[2]);
  };
  quader(0, 250, 0, 150, -10, 40, ['#e3ebf2', '#c9d6e2', '#b4c4d3']);
  quader(0, 130, 0, 150, 40, 95, ['#f4ead7', '#e5d5b5', '#d6c39c']);
  const ell = (x: number, y: number, z: number, r: number, fill: string) => { const [cx, cy] = p(x, y, z); s.append(el('ellipse', { cx, cy, rx: r * 1.2247, ry: r * 0.7071, fill, stroke: C.INK, 'stroke-width': 1.8 })); };
  ell(65, 75, 95, 30, '#8f8468'); ell(65, 75, 93, 24, '#eef1f4');
  // Innensechskant
  const [cx, cy] = p(65, 75, 93);
  s.append(el('polygon', { points: [0, 1, 2, 3, 4, 5].map((i) => { const a = (i * Math.PI) / 3, u = 11 * Math.cos(a), v = 11 * Math.sin(a); return `${(cx + (u - v) * 0.866).toFixed(1)},${(cy + (u + v) * 0.5).toFixed(1)}`; }).join(' '), fill: '#59636e', stroke: C.INK, 'stroke-width': 1.2 }));
  const nr = (n: string, q: number[], x: number, y: number) => {
    s.append(el('line', { x1: q[0], y1: q[1], x2: x, y2: y, stroke: C.INK, 'stroke-width': 1 }), el('circle', { cx: q[0], cy: q[1], r: 3.5, fill: C.INK }));
    txt(s, x + (x < q[0] ? -10 : 10), y + 8, n, { 'font-size': 24, 'text-anchor': x < q[0] ? 'end' : 'start' });
  };
  nr('1', p(170, 150, 15), 150, 290); nr('2', p(30, 150, 70), 120, 130); nr('3', [cx + 20, cy], 430, 50);
  return s;
}
