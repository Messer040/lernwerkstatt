// Bilder zum Kapitel «Schleifen» (22.12.2026). Eigene Zeichnungen, keine Buchbilder.
// Referenz im Bildkatalog: K0233 (Schleifkörper gepunktet, Haube, Schutz). Lage von L, B, l_u, b_u wie Tabellenbuch S. 355.
// Farben: Längen blau (C.L), Kräfte magenta (C.F), Geschwindigkeit, Vorschub und Drehsinn orange (C.V), Resultat violett (C.R).
import { blatt, C, drehsinn, el, geschw, gross, kraft, line, massH, massV, mittellinie, ref, resultierende, strichpunkt, txt } from '../../../core/draw/svg';
import { freistellen } from '../../mathe/lage';
import { STREIFEN } from './rechnen';

type S = SVGSVGElement;
type Pt = [number, number];
const RAND = '#6b3f2a'; // Kontur Schleifscheibe
const KORN = '#a8674a';
const BINDUNG = '#e0b23c';
const HALTER = '#c8ccd2';

const mitte = { 'text-anchor': 'middle' } as const;
const fett = { 'font-weight': 600 } as const;
const pfad = (s: S, d: string, a: Record<string, string | number> = {}) => s.append(el('path', { d, fill: 'none', ...a }));
const poly = (s: S, pts: Pt[], fill: string, a: Record<string, string | number> = {}) =>
  s.append(el('polygon', { points: pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': 2, ...a }));
const recht = (s: S, x: number, y: number, w: number, h: number, fill: string, a: Record<string, string | number> = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 2, ...a }));

/** Blatt mit Körnungsmuster für Schleifscheiben. */
function bogen(h: number, titel: string): { s: S; korn: string } {
  const s = blatt(h, titel), id = `${s.getAttribute('data-mid')}korn`;
  s.querySelector('defs')!.append(
    el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 14, height: 14 },
      el('rect', { width: 14, height: 14, fill: '#e2bfa8' }),
      el('circle', { cx: 3, cy: 4, r: 1.6, fill: KORN }), el('circle', { cx: 10, cy: 3, r: 1.2, fill: KORN }),
      el('circle', { cx: 7, cy: 9, r: 1.7, fill: KORN }), el('circle', { cx: 12, cy: 12, r: 1.3, fill: KORN }), el('circle', { cx: 2, cy: 12, r: 1.1, fill: KORN })),
  );
  return { s, korn: `url(#${id})` };
}
const geist = (len: number) => ({ stroke: C.GRAU, 'stroke-width': 1.4, 'stroke-dasharray': strichpunkt(len, { zu: true, punkte: 2 }) });

/** Drehsinn um eine waagrechte Achse (von der Seite gesehen): Bogen vor dem Teil. */
function rollen(s: S, x: number, y: number, ry: number, label?: string, lx = 14, ly = 6, a: Record<string, string | number> = {}) {
  pfad(s, `M ${x} ${y - ry} A 13 ${ry} 0 0 1 ${x} ${y + ry}`, { stroke: C.V, 'stroke-width': 2.8, 'marker-end': ref(s, 'V') });
  if (label) txt(s, x + lx, y + ly, label, { fill: C.V, ...fett, ...a });
}

/** Schleifscheibe von vorne (Kreis) mit Flansch und Achse. */
function scheibeVorn(s: S, korn: string, cx: number, cy: number, r: number, nabe = Math.max(9, r * 0.3)) {
  s.append(el('circle', { cx, cy, r, fill: korn, stroke: RAND, 'stroke-width': 2.4 }));
  s.append(el('circle', { cx, cy, r: nabe, fill: HALTER, stroke: C.INK, 'stroke-width': 1.6 }));
  mittellinie(s, cx - r - 8, cy, cx + r + 8, cy);
  mittellinie(s, cx, cy - r - 8, cx, cy + r + 8);
}
/** Nummer im Kreis mit Hinweislinie. */
function nummer(s: S, n: string, x: number, y: number, tx: number, ty: number) {
  line(s, tx, ty, x, y, { stroke: C.INK, 'stroke-width': 1.4 });
  s.append(el('circle', { cx: x, cy: y, r: 4, fill: C.INK }));
  s.append(el('circle', { cx: tx, cy: ty, r: 18, fill: '#fff', stroke: C.INK, 'stroke-width': 1.8 }));
  txt(s, tx, ty + 7, n, { ...mitte, 'font-weight': 700, 'font-size': 21 });
}
/** Zentrierspitze, dir = +1: Spitze zeigt nach rechts. */
const spitze = (s: S, x: number, y: number, dir: 1 | -1) =>
  poly(s, [[x, y], [x - dir * 20, y - 12], [x - dir * 44, y - 12], [x - dir * 44, y + 12], [x - dir * 20, y + 12]], HALTER, { 'stroke-width': 1.6 });

// ---------------------------------------------------------------- Aufbau der Scheibe

/** Kontaktzone vergrössert: Körner, Bindung, Poren, Span. nummern: 1 Schleifkorn, 2 Bindung, 3 Pore, 4 Span. */
export function gefuege(o: { nummern?: boolean } = {}): S {
  const s = blatt(400, 'Kontaktzone der Schleifscheibe, vergrössert');
  const Y = 290;
  recht(s, 40, 40, 560, 236, '#f4f1ea', { stroke: 'none' });
  recht(s, 40, Y, 560, 66, C.STAHL, { stroke: 'none' });
  // Körner in versetzten Reihen. Eine Stelle bleibt frei: grosse Pore.
  const K: { x: number; y: number; r: number }[] = [];
  for (let z = 0; z < 4; z++) for (let i = 0; i < 9; i++) {
    const x = 74 + i * 66 + (z % 2 ? 0 : 32), y = 72 + z * 60;
    if (x > 580 || (z === 1 && i === 5) || (z === 2 && i === 2)) continue;
    K.push({ x: x + ((i * 7 + z * 5) % 5) - 2, y: z === 3 ? 262 : y + ((i * 3 + z) % 5) - 2, r: 24 + ((i * 5 + z * 3) % 4) });
  }
  // Bindung: Brücken zwischen nahen Körnern
  K.forEach((a, i) => K.slice(i + 1).forEach((b) => { if (Math.hypot(a.x - b.x, a.y - b.y) < 80) line(s, a.x, a.y, b.x, b.y, { stroke: BINDUNG, 'stroke-width': 13 }); }));
  K.forEach((k, j) => {
    const n = 7, pts: Pt[] = [];
    for (let i = 0; i < n; i++) { const w = (2 * Math.PI * i) / n + j * 0.7, rr = k.r * (i % 2 ? 1 : 0.84); pts.push([k.x + rr * Math.cos(w), Math.min(k.y + rr * Math.sin(w), Y + 6)]); }
    poly(s, pts, KORN, { stroke: RAND, 'stroke-width': 1.6 });
  });
  line(s, 40, Y, 600, Y, { 'stroke-width': 2 });
  // Span vor einem Korn
  const g = K.filter((k) => k.y > 250)[4];
  pfad(s, `M ${g.x + 20} ${Y + 1} q 16 -4 15 -18 q -1 -11 -10 -8`, { stroke: C.STAHLRAND, 'stroke-width': 5, 'stroke-linecap': 'round' });
  geschw(s, 170, 24, 300, 24, 'v_c', 310, 30);
  geschw(s, 300, 334, 190, 334, 'v_w', 310, 341);
  if (o.nummern) {
    const k0 = K.find((k) => k.y < 80 && k.x > 90)!;
    nummer(s, '1', k0.x, k0.y, 24, 120);
    const a = K.filter((k) => k.y < 80).slice(-2);
    nummer(s, '2', (a[0].x + a[1].x) / 2, (a[0].y + a[1].y) / 2, 600, 30);
    nummer(s, '3', 74 + 5 * 66, 134, 612, 160);
    nummer(s, '4', g.x + 32, Y - 14, 470, 372);
  }
  return gross(s, 21);
}

/** Gerade Schleifscheibe im Schnitt mit D, T, H und Farbstreifen (Index in STREIFEN). */
export function scheibe(o: { D?: string; T?: string; H?: string; streifen?: number; frage?: boolean; n?: string; vc?: string } = {}): S {
  const { s, korn } = bogen(400, 'Gerade Schleifscheibe');
  // Schnitt links
  const x = 120, T = 60, cy = 195, R = 130, r = 34;
  recht(s, x, cy - R, T, R - r, korn, { stroke: RAND });
  recht(s, x, cy + r, T, R - r, korn, { stroke: RAND });
  line(s, x, cy - r, x, cy + r, { 'stroke-width': 2, stroke: RAND }); line(s, x + T, cy - r, x + T, cy + r, { 'stroke-width': 2, stroke: RAND });
  mittellinie(s, x - 16, cy, x + T + 16, cy);
  if (o.D) massV(s, cy - R, cy + R, x - 60, o.D, x);
  if (o.H) massV(s, cy - r, cy + r, x + T + 46, o.H, x + T);
  if (o.T) massH(s, x, x + T, cy + R + 44, o.T, cy + R);
  // Ansicht rechts
  const cx = 450;
  s.append(el('circle', { cx, cy, r: R, fill: korn, stroke: RAND, 'stroke-width': 2.4 }));
  s.append(el('circle', { cx, cy, r: 74, fill: '#fff', stroke: C.GRAU, 'stroke-width': 1.4 }));
  s.append(el('circle', { cx, cy, r, fill: '#fff', stroke: RAND, 'stroke-width': 2 }));
  if (o.streifen !== undefined) recht(s, cx - 60, cy - 62, 120, 18, STREIFEN[o.streifen].hex, { 'stroke-width': 1.2 });
  else if (o.frage) { recht(s, cx - 60, cy - 64, 120, 24, '#fff', { 'stroke-width': 1.4, 'stroke-dasharray': '5 4' }); txt(s, cx, cy - 45, '?', { ...mitte, 'font-weight': 700, 'font-size': 21 }); }
  mittellinie(s, cx - R - 12, cy, cx + R + 12, cy); mittellinie(s, cx, cy - r - 6, cx, cy + R + 12);
  if (o.n || o.vc) {
    drehsinn(s, cx, cy, R + 18, true, -60, 60);
    if (o.vc) txt(s, cx + 96, cy - R - 12, o.vc, { fill: C.V, ...fett });
    if (o.n) txt(s, cx, cy + R + 46, o.n, { fill: C.V, ...fett, ...mitte });
  }
  return gross(s, 21);
}

// ---------------------------------------------------------------- Verfahren

export type Verf = 'laengs' | 'einstech' | 'innen' | 'spitzenlos' | 'umfang' | 'seite';
export const VERFAHREN: Record<Verf, string> = {
  laengs: 'Längs-Rundschleifen', einstech: 'Einstechschleifen', innen: 'Innen-Rundschleifen', spitzenlos: 'Spitzenlosschleifen', umfang: 'Umfangs-Planschleifen', seite: 'Seiten-Planschleifen',
};

export function verfahren(art: Verf): S {
  if (art === 'laengs') return rund({ nurBewegung: true });
  const { s, korn } = bogen(340, 'Schleifverfahren');
  if (art === 'einstech') {
    const y = 235, x0 = 250, x1 = 420;
    recht(s, 90, y - 62, x0 - 90, 124, C.STAHL);
    recht(s, x0, y - 40, x1 - x0, 80, C.STAHL);
    spitze(s, 90, y, 1); spitze(s, x1, y, -1);
    mittellinie(s, 34, y, 480, y);
    recht(s, x0 + 2, 62, x1 - x0 + 14, y - 40 - 62, korn, { stroke: RAND });
    recht(s, x1 + 16, 106, 80, 26, HALTER);
    mittellinie(s, x0 - 12, 119, x1 + 110, 119);
    rollen(s, x1 + 70, 119, 30, 'v_c', 32, -12);
    rollen(s, 170, y, 74, 'v_w', -14, -14, { 'text-anchor': 'end' });
    geschw(s, 210, 60, 210, 130, 'a', 222, 104);
  } else if (art === 'innen') {
    const y = 180, rb = 62;
    // Futter links, Werkstück im Schnitt
    recht(s, 40, y - 120, 50, 240, HALTER); recht(s, 90, y - 120, 70, 24, HALTER); recht(s, 90, y + 96, 70, 24, HALTER);
    recht(s, 90, y - 96, 230, 96 - rb, ref(s, 'hat')); recht(s, 90, y + rb, 230, 96 - rb, ref(s, 'hat'));
    line(s, 320, y - rb, 320, y + rb, { 'stroke-width': 2 });
    recht(s, 180, y + rb - 78, 60, 78, korn, { stroke: RAND });
    recht(s, 240, y + rb - 52, 330, 26, HALTER);
    mittellinie(s, 30, y, 350, y); mittellinie(s, 168, y + rb - 39, 590, y + rb - 39);
    rollen(s, 420, y + rb - 39, 32, 'v_c', 18, -30);
    pfad(s, `M 345 ${y - 80} A 13 60 0 0 0 345 ${y - 10}`, { stroke: C.V, 'stroke-width': 2.8, 'marker-start': ref(s, 'V') });
    txt(s, 356, y - 50, 'v_w', { fill: C.V, ...fett });
    line(s, 470, 290, 570, 290, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') }); line(s, 520, 290, 440, 290, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    txt(s, 505, 322, 'v_f', { fill: C.V, ...fett, ...mitte });
  } else if (art === 'spitzenlos') {
    // Schleifscheibe rechts, Regelscheibe links; gleicher Drehsinn, Werkstück entgegengesetzt
    const y = 160, rs = 112, rr = 78, rw = 25, xw = 262;
    const dy = 12, xs = xw + Math.sqrt((rs + rw) ** 2 - dy * dy), xr = xw - Math.sqrt((rr + rw) ** 2 - dy * dy);
    poly(s, [[xw - 13, y - dy + rw + 8], [xw + 13, y - dy + rw - 7], [xw + 13, 300], [xw - 13, 300]], '#9aa1aa');
    recht(s, xw - 60, 300, 120, 18, HALTER);
    scheibeVorn(s, korn, xs, y, rs);
    s.append(el('circle', { cx: xr, cy: y, r: rr, fill: '#5d6670', stroke: C.INK, 'stroke-width': 2.4 }), el('circle', { cx: xr, cy: y, r: 22, fill: HALTER, stroke: C.INK, 'stroke-width': 1.6 }));
    s.append(el('circle', { cx: xw, cy: y - dy, r: rw, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2 }));
    drehsinn(s, xs, y, rs + 14, false, -30, 60); drehsinn(s, xr, y, rr + 14, false, 200, 60); drehsinn(s, xw, y - dy, rw + 10, true, -90, 100);
    txt(s, xs, 306, 'v_c = 35 m/s', { fill: C.V, ...fett, ...mitte }); txt(s, xr - 6, 270, 'langsam', { fill: C.V, ...fett, ...mitte });
  } else if (art === 'umfang') {
    recht(s, 110, 226, 420, 50, C.STAHL); recht(s, 60, 276, 520, 22, HALTER);
    scheibeVorn(s, korn, 320, 134, 92);
    drehsinn(s, 320, 134, 108, true, -40, 70); txt(s, 424, 50, 'v_c', { fill: C.V, ...fett });
    line(s, 330, 252, 480, 252, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') }); line(s, 330, 252, 190, 252, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    txt(s, 492, 258, 'v_w', { fill: C.V, ...fett });
  } else {
    recht(s, 90, 236, 460, 46, C.STAHL); recht(s, 50, 282, 540, 22, HALTER);
    // Topfscheibe im Schnitt: Boden oben, zwei Ränder unten
    recht(s, 296, 24, 48, 90, HALTER);
    poly(s, [[200, 114], [440, 114], [440, 236], [396, 236], [396, 156], [244, 156], [244, 236], [200, 236]], korn, { stroke: RAND });
    mittellinie(s, 320, 12, 320, 240);
    pfad(s, 'M 374 66 A 54 14 0 0 1 266 66', { stroke: C.V, 'stroke-width': 2.8, 'marker-end': ref(s, 'V') });
    txt(s, 386, 66, 'v_c', { fill: C.V, ...fett });
    line(s, 320, 260, 480, 260, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') }); line(s, 320, 260, 160, 260, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    txt(s, 492, 266, 'v_w', { fill: C.V, ...fett });
  }
  return gross(s, 21);
}

/** Schleifscheibe und Werkstück von vorne: v_c, v_w, d_s, d_1. */
export function paar(o: { vc?: string; vw?: string; ds?: string; d1?: string; ns?: string; n?: string } = {}): S {
  const { s, korn } = bogen(370, 'Schleifscheibe und Werkstück');
  const y = 170, R = 118, r = 54, xs = 220, xw = xs + R + r;
  scheibeVorn(s, korn, xs, y, R);
  s.append(el('circle', { cx: xw, cy: y, r, fill: C.STAHL, stroke: C.INK, 'stroke-width': 2.2 }));
  mittellinie(s, xw - r + 4, y, xw + r + 10, y); mittellinie(s, xw, y - r - 10, xw, y + r + 10);
  // Beide drehen gleich herum: An der Berührstelle laufen sie gegeneinander
  drehsinn(s, xs, y, R + 16, true, -120, 60); drehsinn(s, xw, y, r + 16, true, -50, 90);
  txt(s, 128, 34, o.vc ?? 'v_c', { fill: C.V, ...fett, 'text-anchor': 'end' });
  txt(s, xw + 56, y - 62, o.vw ?? 'v_w', { fill: C.V, ...fett });
  if (o.ns) txt(s, xs - R - 24, y + R - 4, o.ns, { fill: C.V, ...fett, 'text-anchor': 'middle' });
  if (o.n) txt(s, xw + r + 14, y + 40, o.n, { fill: C.V, ...fett });
  if (o.ds) massH(s, xs - R, xs + R, 342, o.ds, y, y);
  if (o.d1) massH(s, xw - r, xw + r, 292, o.d1, y, y);
  return gross(s, 21);
}

// ---------------------------------------------------------------- Vorschubweg und Schleifbreite

export interface RundOpt { ansatz?: boolean; L?: string; l?: string; bs?: string; lu?: string; d1?: string; d?: string; nurBewegung?: boolean }

/** Längs-Rundschleifen zwischen Spitzen mit Anfangs- und Endlage der Scheibe (Strich-Zweipunktlinie). */
export function rund(o: RundOpt = {}): S {
  const { s, korn } = bogen(o.nurBewegung ? 360 : 410, 'Längs-Rundschleifen');
  const y = 250, R = 50, r = 43, x0 = 170, x1 = 510, bs = 84, lu = bs / 3, xw = 316, ys = 112;
  const xl = o.ansatz ? x0 : x0 - lu, xr = x1 + lu - bs; // linke Kante der Scheibe in den Endlagen
  if (o.ansatz) recht(s, x0 - 66, y - 74, 66, 148, C.STAHL);
  recht(s, x0, y - R, xw - x0, 2 * R, C.STAHL);
  recht(s, xw, y - r, x1 - xw, 2 * r, '#c9e0f7');
  line(s, xw, y - R, xw, y + R, { 'stroke-width': 2 });
  spitze(s, o.ansatz ? x0 - 66 : x0, y, 1); spitze(s, x1, y, -1);
  mittellinie(s, (o.ansatz ? x0 - 66 : x0) - 54, y, x1 + 54, y);
  if (!o.nurBewegung) for (const x of [xl, xr]) recht(s, x, ys, bs, y - (x === xl ? R : r) - ys, 'none', geist(2 * (bs + y - R - ys)));
  recht(s, xw, ys, bs, y - r - ys, korn, { stroke: RAND });
  recht(s, xw + bs, 146, 44, 22, HALTER);
  mittellinie(s, xw - 10, 157, xw + bs + 56, 157);
  if (o.nurBewegung) {
    rollen(s, xw + bs + 30, 157, 28, 'v_c', 24);
    rollen(s, 440, y, 56, 'v_w', -8, -10, { 'text-anchor': 'end' });
    geschw(s, xw - 12, 146, xw - 96, 146, 'v_f', xw - 64, 132);
  } else {
    geschw(s, xw - 6, 178, xw - 56, 178, 'f', xw - 40, 166);
    rollen(s, 440, y, 56);
    txt(s, 432, y - 10, 'v_w', { fill: C.V, ...fett, 'text-anchor': 'end' });
  }
  if (o.L) massH(s, xl, xr, 40, o.L, ys);
  if (o.bs) massH(s, xw, xw + bs, 88, o.bs, ys);
  if (o.l) massH(s, x0, x1, 384, o.l, y + (o.ansatz ? 74 : R), y + r);
  if (o.lu) massH(s, x1, x1 + lu, 332, o.lu, y + r, y - r, { aussen: true });
  if (o.d1 && !o.ansatz) massV(s, y - R, y + R, 96, o.d1, x0);
  if (o.d) massV(s, y - r, y + r, 612, o.d, x1);
  return gross(s, 21);
}

export interface PlanOpt { ansatz?: boolean; L?: string; l?: string; la?: string; B?: string; b?: string; bs?: string; bu?: string }

/** Umfangs-Planschleifen: oben von der Seite (L, l, l_a), unten von vorne (B, b, b_s). */
export function plan(o: PlanOpt = {}): S {
  const { s, korn } = bogen(650, 'Umfangs-Planschleifen');
  // Seitenansicht
  const la = 66, x0 = 176, x1 = 464, yo = 196, r = 58, cy = yo - r;
  recht(s, x0, yo, x1 - x0, 50, C.STAHL);
  recht(s, x0, yo - 6, 320 - x0, 6, C.STAHL, { 'stroke-width': 1.2 });
  for (const x of [x0 - la, x1 + la]) { s.append(el('circle', { cx: x, cy, r, fill: 'none', ...geist(2 * Math.PI * r) })); mittellinie(s, x, cy - 14, x, cy + 14); mittellinie(s, x - 14, cy, x + 14, cy); }
  scheibeVorn(s, korn, 320, cy, r);
  drehsinn(s, 320, cy, r + 14, true, -40, 70); txt(s, 392, 84, 'v_c', { fill: C.V, ...fett });
  line(s, 320, yo + 26, 430, yo + 26, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') }); line(s, 320, yo + 26, 260, yo + 26, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  txt(s, 226, yo + 33, 'v_w', { fill: C.V, ...fett, ...mitte });
  if (o.l) massH(s, x0, x1, 286, o.l, yo + 50);
  if (o.la) { massH(s, x0 - la, x0, 286, o.la, cy + 18, yo + 50); massH(s, x1, x1 + la, 286, o.la, yo + 50, cy + 18); }
  if (o.L) massH(s, x0 - la, x1 + la, 324, o.L, cy + 18);
  // Vorderansicht
  const bs = 84, bu = bs / 3, b0 = 200, b1 = 440, yu = 540, ys = 432;
  const xl = o.ansatz ? b0 : b0 - bu, xr = b1 + bu - bs;
  recht(s, b0, yu, b1 - b0, 46, C.STAHL);
  if (o.ansatz) poly(s, [[b0 - 70, yu - 26], [b0, yu - 26], [b0, yu], [b1, yu], [b1, yu + 46], [b0 - 70, yu + 46]], C.STAHL);
  recht(s, xl, ys, bs, yu - ys, 'none', geist(2 * (bs + yu - ys)));
  recht(s, xr, ys, bs, yu - ys, korn, { stroke: RAND });
  recht(s, xr + bs, ys + 26, 50, 22, HALTER);
  mittellinie(s, xl - 10, ys + 37, xr + bs + 64, ys + 37);
  geschw(s, xr - 6, ys + 70, xr - 64, ys + 70, 'f', xr - 40, ys + 60);
  if (o.B) massH(s, xl, xr, 396, o.B, ys);
  if (o.bs) massH(s, xr, xr + bs, 396, o.bs, ys);
  if (o.b) massH(s, b0, b1, 628, o.b, yu + 46);
  if (o.bu) massH(s, b1, b1 + bu, 604, o.bu, yu + 46, yu, { aussen: true });
  return gross(s, 21);
}

/** Welle mit zwei geschliffenen Sitzen (Ansicht), links ein dicker Bund. Längen von rechts bemasst. */
export function ankerwelle(o: { l1: string; l2: string; d1: string; d2: string }): S {
  const s = blatt(340, 'Welle mit zwei Lagersitzen');
  const y = 160;
  recht(s, 70, y - 44, 60, 88, C.STAHL); recht(s, 130, y - 66, 90, 132, C.STAHL);
  recht(s, 220, y - 44, 190, 88, '#c9e0f7'); recht(s, 410, y - 32, 130, 64, '#c9e0f7');
  mittellinie(s, 54, y, 560, y);
  massH(s, 220, 540, 40, o.l1, y - 66, y - 32); massH(s, 410, 540, 82, o.l2, y - 44, y - 32);
  massV(s, y - 32, y + 32, 594, o.d2, 540);
  // d_1: Zahl waagrecht neben der Masslinie, damit sie die Mittellinie nicht kreuzt
  massV(s, y - 44, y + 44, 300, '', 300); txt(s, 312, y - 14, o.d1, { fill: C.L });
  txt(s, 320, 300, 'Hellblau: diese zwei Sitze werden geschliffen', { fill: C.GRAU, ...mitte });
  return gross(s, 21);
}

/** Nut in einer Grundplatte: Schleifscheibe schmaler als die Nut, Zustellung a zur Seite. */
export function nut(o: { b: string; a: string }): S {
  const { s, korn } = bogen(400, 'Nut schleifen');
  const x0 = 220, x1 = 420, y = 230, t = 64;
  s.append(el('path', { d: `M 60 ${y} L ${x0} ${y} L ${x0} ${y + t} L ${x1} ${y + t} L ${x1} ${y} L 580 ${y} L 580 340 L 60 340 Z`, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 2 }));
  recht(s, x0 + 16, 50, 120, y + t - 54, korn, { stroke: RAND });
  recht(s, x0 + 136, 116, 150, 26, HALTER);
  mittellinie(s, x0 - 6, 129, 520, 129);
  rollen(s, 460, 129, 32, 'v_c', 18, -20);
  line(s, x0 + 16, 50, x0 + 16, 30); line(s, x0, y, x0, 30);
  geschw(s, x0 + 90, 80, x0 + 24, 80);
  txt(s, x0 - 8, 48, o.a, { fill: C.L, 'text-anchor': 'end' });
  massH(s, x0, x1, 378, o.b, y + t);
  return gross(s, 21);
}

// ---------------------------------------------------------------- Sicherheit, Abrichten

/** Schleifbock von der Seite: Auflage, Schutzhaube, Abstände. */
export function schleifbock(o: { auflage?: string; haube?: string } = {}): S {
  const { s, korn } = bogen(400, 'Schleifbock');
  const cx = 370, cy = 200, R = 112;
  // Schutzhaube: Ring, links offen von der Auflage (waagrecht) bis 60° darüber
  const P = (w: number, rr: number): string => `${(cx + rr * Math.cos((w * Math.PI) / 180)).toFixed(1)} ${(cy - rr * Math.sin((w * Math.PI) / 180)).toFixed(1)}`;
  const Ri = R + 14, Ra = R + 36, w1 = 122, w2 = 200;
  s.append(el('path', { d: `M ${P(w1, Ra)} A ${Ra} ${Ra} 0 1 1 ${P(w2, Ra)} L ${P(w2, Ri)} A ${Ri} ${Ri} 0 1 0 ${P(w1, Ri)} Z`, fill: '#8f99a5', stroke: C.INK, 'stroke-width': 2 }));
  scheibeVorn(s, korn, cx, cy, R);
  // Auflage auf Achshöhe
  recht(s, 116, cy, 132, 22, '#9aa1aa'); recht(s, 150, cy + 22, 34, 90, HALTER);
  // verstellbare Zunge oben: schliesst den Spalt zwischen Haube und Scheibe
  poly(s, [[cx - 78, cy - 118], [cx - 66, cy - 126], [cx - 58, cy - 110], [cx - 66, cy - 102]], C.V, { 'stroke-width': 1.2 });
  recht(s, 230, 350, 280, 26, HALTER);
  drehsinn(s, cx, cy, 78, false, 10, 80);
  const hinw = (x: number, y: number, tx: number, ty: number, t: string, f: string) => { line(s, tx, ty + 8, x, y, { stroke: f, 'stroke-width': 1.8 }); s.append(el('circle', { cx: x, cy: y, r: 4, fill: f })); txt(s, tx, ty, t, { ...mitte, fill: f, ...fett }); };
  if (o.auflage) hinw(253, cy + 6, 130, 150, o.auflage, C.L);
  if (o.haube) hinw(cx - 68, cy - 112, 180, 52, o.haube, C.L);
  txt(s, 128, cy + 140, 'Auflage', { ...mitte, fill: C.GRAU }); txt(s, 560, 60, 'Schutzhaube', { ...mitte, fill: C.GRAU });
  return gross(s, 21);
}

/** Aufgespannte Scheibe im Schnitt: Flansche (hinterdreht), elastische Zwischenlagen, Mutter. */
export function flansch(o: { D?: string; df?: string } = {}): S {
  const { s, korn } = bogen(470, 'Schleifscheibe zwischen Spannflanschen');
  const cy = 235, R = 180, rf = 74, xs = 290, T = 60;
  recht(s, xs, cy - R, T, R - 26, korn, { stroke: RAND }); recht(s, xs, cy + 26, T, R - 26, korn, { stroke: RAND });
  recht(s, 222, cy - 26, 228, 52, HALTER); // Spindel
  // Flansche: aussen Kontakt (über die Zwischenlage), innen hinterdreht
  for (const [x, d] of [[xs, -1], [xs + T, 1]] as Pt[]) for (const v of [-1, 1]) {
    recht(s, Math.min(x, x + d * 8), v < 0 ? cy - rf : cy + rf - 26, 8, 26, '#2e7d4f', { 'stroke-width': 1 });
    poly(s, [[x + d * 8, cy + v * rf], [x + d * 40, cy + v * rf], [x + d * 40, cy + v * 26], [x + d * 16, cy + v * 26], [x + d * 16, cy + v * (rf - 26)], [x + d * 8, cy + v * (rf - 26)]], ref(s, 'hat'));
  }
  recht(s, xs + T + 40, cy - 40, 34, 80, '#9aa1aa'); // Mutter
  mittellinie(s, 206, cy, 490, cy);
  if (o.D) massV(s, cy - R, cy + R, 70, o.D, xs);
  if (o.df) massV(s, cy - rf, cy + rf, 176, o.df, xs - 40);
  line(s, xs + T + 4, cy - rf + 10, 470, 96, { stroke: C.GRAU }); txt(s, 474, 84, 'elastische', { fill: '#2e7d4f' }); txt(s, 474, 108, 'Zwischenlage', { fill: '#2e7d4f' });
  txt(s, 474, 330, 'Flansch', { fill: C.GRAU }); line(s, xs + T + 32, cy + rf - 10, 468, 324, { stroke: C.GRAU });
  return gross(s, 21);
}

/** Abrichten mit Einzeldiamant: Diamant fährt quer an der laufenden Scheibe vorbei. */
export function abrichten(): S {
  const { s, korn } = bogen(330, 'Abrichten');
  const cx = 200, cy = 160, R = 112;
  scheibeVorn(s, korn, cx, cy, R);
  drehsinn(s, cx, cy, R + 16, true, -100, 70); txt(s, 270, 40, 'v_c', { fill: C.V, ...fett });
  poly(s, [[cx + R - 1, cy + 6], [cx + R + 22, cy - 4], [cx + R + 22, cy + 16]], '#7fd0e6', { 'stroke-width': 1.4 });
  recht(s, cx + R + 22, cy - 9, 110, 30, HALTER);
  line(s, cx + R + 10, cy + 12, 380, 252, { stroke: C.GRAU }); txt(s, 330, 278, 'Einzeldiamant im Halter', { fill: C.GRAU });
  geschw(s, 520, cy + 6, 456, cy + 6, 'a', 484, cy - 8);
  return gross(s, 21);
}

// ---------------------------------------------------------------- Honen, Läppen

/** Spuren auf der Oberfläche: Honen gekreuzt, Läppen ungerichtet, Schleifen parallel. */
export function spuren(art: 'honen' | 'laeppen' | 'schleifen'): S {
  const s = blatt(300, 'Bearbeitungsspuren, vergrössert');
  const id = `${s.getAttribute('data-mid')}clip`;
  s.querySelector('defs')!.append(el('clipPath', { id }, el('rect', { x: 120, y: 24, width: 400, height: 230 })));
  recht(s, 120, 24, 400, 230, '#d9dee4');
  const g = el('g', { 'clip-path': `url(#${id})`, stroke: '#4b5663', 'stroke-width': 1.5, fill: 'none' });
  const L = (x1: number, y1: number, x2: number, y2: number) => g.append(el('line', { x1, y1, x2, y2 }));
  if (art === 'schleifen') for (let i = 0; i < 26; i++) L(120, 30 + i * 9, 520, 30 + i * 9 + (i % 3) - 1);
  if (art === 'honen') for (let i = -12; i < 10; i++) { // am Blattrand 120…520 abschneiden (nicht nur maskieren), sonst wird das Bild zu klein eingepasst
    const x = 120 + i * 40, a = Math.max(x, 120), b = Math.min(x + 480, 520), h = (q: number) => ((q - x) / 480) * 230;
    if (b > a) { L(a, 254 - h(a), b, 254 - h(b)); L(a, 24 + h(a), b, 24 + h(b)); }
  }
  if (art === 'laeppen') for (let i = 0; i < 230; i++) {
    // scheinbar zufällig, aber bei jedem Zeichnen gleich
    const z = (k: number) => { const q = Math.sin(i * k + k) * 43758.5453; return q - Math.floor(q); };
    const x = 128 + z(12.9898) * 384, y = 32 + z(78.233) * 214, w = z(37.719) * Math.PI;
    L(x - 7 * Math.cos(w), y - 7 * Math.sin(w), x + 7 * Math.cos(w), y + 7 * Math.sin(w));
  }
  s.append(g);
  recht(s, 120, 24, 400, 230, 'none');
  txt(s, 320, 286, 'Oberfläche, stark vergrössert', { ...mitte, fill: C.GRAU });
  return gross(s, 21);
}

/** Geschwindigkeiten beim Honen: v_u, ±v_a, v_c und der Überschneidungswinkel α. vu, va als Zahlen für die richtige Neigung. */
export function honen(vu: number, va: number, o: { vuT?: string; vaT?: string; vcT?: string; alphaT?: string } = {}): S {
  const s = blatt(360, 'Geschwindigkeiten beim Honen');
  const x0 = 170, y = 180, k = 300 / vu, h = Math.min(va * k, 145), X = x0 + (h / va) * vu;
  for (const v of [-1, 1]) {
    line(s, x0, y + v * h, X, y + v * h, { stroke: C.GRAU, 'stroke-dasharray': '6 5' }); line(s, X, y, X, y + v * h, { stroke: C.GRAU, 'stroke-dasharray': '6 5' });
    geschw(s, x0, y, x0, y + v * h);
    resultierende(s, x0, y, X, y + v * h);
  }
  geschw(s, x0, y, X, y);
  const w = Math.atan(h / (X - x0)), ra = 92;
  pfad(s, `M ${x0 + ra * Math.cos(w)} ${y - ra * Math.sin(w)} A ${ra} ${ra} 0 0 1 ${x0 + ra * Math.cos(w)} ${y + ra * Math.sin(w)}`, { stroke: C.INK, 'stroke-width': 1.6 });
  // so weit rechts, dass der Text zwischen den Pfeilen Platz hat
  txt(s, Math.min(Math.max(x0 + ra + 8, x0 + 36 / Math.tan(w)), X - 80), y - 10, o.alphaT ?? 'α', { 'font-weight': 700 });
  txt(s, X + 10, y + 7, o.vuT ?? 'v_u', { fill: C.V, ...fett });
  txt(s, x0 - 10, y - h / 2, o.vaT ?? 'v_a', { fill: C.V, ...fett, 'text-anchor': 'end' });
  txt(s, X + 10, y - h + 6, o.vcT ?? 'v_c', { fill: C.R, ...fett });
  return gross(s, 21);
}

/** Honahle in der Bohrung (Schnitt): Honsteine, Zustellkraft F_r, Dreh- und Hubbewegung. */
export function honahle(o: { l?: string; F?: string } = {}): S {
  const { s, korn } = bogen(430, 'Honahle in der Bohrung');
  const cx = 300, rb = 84, y0 = 120, y1 = 370;
  recht(s, cx - rb - 70, y0, 70, y1 - y0, ref(s, 'hat')); recht(s, cx + rb, y0, 70, y1 - y0, ref(s, 'hat'));
  line(s, cx - rb, y0, cx + rb, y0, { 'stroke-width': 2 }); line(s, cx - rb, y1, cx + rb, y1, { 'stroke-width': 2 });
  recht(s, cx - 24, 40, 48, 100, HALTER); recht(s, cx - 58, 140, 116, 170, HALTER);
  recht(s, cx - rb, 155, 26, 140, korn, { stroke: RAND }); recht(s, cx + rb - 26, 155, 26, 140, korn, { stroke: RAND });
  mittellinie(s, cx, 14, cx, 396);
  pfad(s, `M ${cx + 56} 74 A 56 14 0 0 1 ${cx - 56} 74`, { stroke: C.V, 'stroke-width': 2.8, 'marker-end': ref(s, 'V') }); txt(s, cx + 66, 76, 'v_u', { fill: C.V, ...fett });
  line(s, 180, 70, 180, 24, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') }); line(s, 180, 60, 180, 106, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') }); txt(s, 168, 72, 'v_a', { fill: C.V, ...fett, 'text-anchor': 'end' });
  kraft(s, cx + 20, 225, cx + rb - 30, 225); kraft(s, cx - 20, 225, cx - rb + 30, 225);
  txt(s, cx, 206, o.F ?? 'F_r', { fill: C.F, ...fett, ...mitte }); freistellen(s, HALTER);
  if (o.l) massV(s, 155, 295, 540, o.l, cx + rb);
  return gross(s, 21);
}
