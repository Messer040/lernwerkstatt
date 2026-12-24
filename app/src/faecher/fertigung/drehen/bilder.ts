// Bilder zum Kapitel «Drehen» (Paket P42). Eigene Zeichnungen, keine Buchbilder.
// Farben: Längen blau (C.L), Kräfte magenta (C.F), Geschwindigkeit und Vorschub orange (C.V), Resultat violett (C.R).
import { blatt, C, el, geschw, gross, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';
import { freistellen } from '../../mathe/lage';
import { STUFEN } from './rechnen';

type S = SVGSVGElement;
const WS = '#dfe4ea'; // Werkstück
const WZ = '#7d8794'; // Werkzeug
const NEU = '#f4d9b0'; // Span / abgetragener Werkstoff

export const rect = (s: S, x: number, y: number, w: number, h: number, a: Record<string, string | number> = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, fill: WS, stroke: C.INK, 'stroke-width': 2, ...a }));
export const poly = (s: S, pts: [number, number][], fill: string, a: Record<string, string | number> = {}) =>
  s.append(el('polygon', { points: pts.map((p) => p.join(',')).join(' '), fill, stroke: C.INK, 'stroke-width': 1.6, ...a }));
export const pfad = (s: S, d: string, a: Record<string, string | number> = {}) => s.append(el('path', { d, fill: 'none', ...a }));

/** Senkrechtes Durchmessermass auf dem Werkstück: Die Mittellinie wird bei der Masszahl unterbrochen. */
const massD = (s: S, y1: number, y2: number, x: number, t: string, xa: number, grund = WS) => { massV(s, y1, y2, x, t, xa); freistellen(s, grund); };

/** Drehsinn als oranger Bogen auf der sichtbaren Vorderseite. Meissel oben mit sichtbarer Spanfläche: vorne nach oben, zur Schneide hin (FK S. 156). abwaerts: Rechtsgewinde mit Vorschub zum Futter. */
function drehpfeil(s: S, x: number, y: number, ry: number, label?: string, unten = false, abwaerts = false, yt = y + ry + 58) {
  pfad(s, abwaerts ? `M ${x} ${y - ry} A 14 ${ry} 0 0 0 ${x} ${y + ry}` : `M ${x} ${y + ry} A 14 ${ry} 0 0 1 ${x} ${y - ry}`, { stroke: C.V, 'stroke-width': 2.6, 'marker-end': ref(s, 'V') });
  if (label && unten) txt(s, x + 30, yt, label, { fill: C.V, 'font-weight': 600, 'text-anchor': 'end' });
  else if (label) txt(s, x + 22, y + 6, label, { fill: C.V, 'font-weight': 600 });
}

/** Spannfutter mit zwei Backen links. */
export function futter(s: S, x: number, y: number, r: number) {
  rect(s, x - 34, y - r - 40, 34, r * 2 + 80, { fill: '#b8c0ca' });
  rect(s, x, y - r - 22, 26, 22, { fill: C.INK });
  rect(s, x, y + r, 26, 22, { fill: C.INK });
}

export interface LaengsOpt {
  d?: string; d1?: string; ap?: string; f?: string; vc?: string;
  /** Vorschubweg mit Anlauf und Überlauf */
  l?: string; la?: string; lu?: string;
  /** mit Ansatz (Absatz am Ende): kein Überlauf */
  ansatz?: boolean;
  titel?: string;
}

/** Längs-Runddrehen: Futter links, Werkstück, Drehmeissel oben, Vorschub nach links. */
export function laengs(o: LaengsOpt = {}): S {
  const s = blatt(o.l ? 360 : 300, o.titel ?? 'Längs-Runddrehen');
  const y = 150, R = 72, r1 = 50, x0 = 90, x1 = 530, xt = 320;
  futter(s, x0, y, R);
  // Rohteil links vom Werkzeug, fertiger Durchmesser rechts (Vorschub zum Futter hin)
  const xa = x1;
  rect(s, x0 + 26, y - R, xt - x0 - 26, 2 * R);
  rect(s, xt, y - r1, xa - xt, 2 * r1);
  // abgetragener Werkstoff (gestrichelt) rechts vom Werkzeug
  s.append(el('rect', { x: xt, y: y - R, width: xa - xt, height: R - r1, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': '6 4', 'stroke-width': 1.2 }));
  s.append(el('rect', { x: xt, y: y + r1, width: xa - xt, height: R - r1, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': '6 4', 'stroke-width': 1.2 }));
  mittellinie(s, x0 - 10, y, x1 + 30, y);
  // Drehmeissel: Spitze bei (xt, y − r1)
  poly(s, [[xt, y - r1], [xt + 26, y - r1 - 30], [xt + 26, y - r1 - 90], [xt + 56, y - r1 - 90], [xt + 56, y - r1 - 34], [xt + 14, y - r1 - 8]], WZ);
  // Drehsinn und Vorschub
  drehpfeil(s, x1 + 50, y, 38, o.vc, true, false, o.l ? 44 : undefined); // mit Weg l steht unten die Hilfslinie von l_a
  geschw(s, xt - 8, y - R - 18, xt - 78, y - R - 18, o.f, xt - 66, y - R - 28);
  // a_p
  if (o.ap) {
    line(s, xt + 60, y - R, xt + 120, y - R, { stroke: C.L, 'stroke-width': 1 });
    line(s, xt + 60, y - r1, xt + 120, y - r1, { stroke: C.L, 'stroke-width': 1 });
    line(s, xt + 110, y - R - 26, xt + 110, y - R, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'L') });
    line(s, xt + 110, y - r1 + 26, xt + 110, y - r1, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'L') });
    txt(s, xt + 120, y - R - 8, o.ap, { fill: C.L, 'font-weight': 600 });
  }
  if (o.d) massD(s, y - R, y + R, x0 + 60, o.d, x0 + 70);
  if (o.d1) massD(s, y - r1, y + r1, xa - 30, o.d1, xa - 20);
  if (o.l) {
    const ym = y + R + 52, xs = o.ansatz ? 190 : x0 + 26;
    if (o.ansatz) {
      line(s, xs, y - R, xs, y - r1, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
      line(s, xs, y + r1, xs, y + R, { stroke: C.GRAU, 'stroke-dasharray': '5 4' });
      txt(s, xs + 6, y + R - 6, 'Ansatz', { fill: C.GRAU, 'font-size': 15 });
    }
    massH(s, xs, xa, ym, o.l, o.ansatz ? y + R + 4 : y + R + 4, y + r1 + 4);
    if (o.la) {
      line(s, xa + 30, y + r1 + 4, xa + 30, ym + 8);
      line(s, xa, ym, xa + 30, ym, { stroke: C.L, 'stroke-width': 1.4 });
      txt(s, xa + 40, ym + 30, o.la, { fill: C.L, 'text-anchor': 'end' });
    }
    if (o.lu && !o.ansatz) {
      line(s, xs - 26, y + R + 4, xs - 26, ym + 8);
      line(s, xs - 26, ym, xs, ym, { stroke: C.L, 'stroke-width': 1.4 });
      txt(s, xs - 30, ym + 30, o.lu, { fill: C.L });
    }
  }
  return gross(s, 17);
}

/** Welle mit zwei Ansätzen: Rohkontur gestrichelt, Schruppwege L_1 und L_2 (rechts mit Anlauf). */
export function ansaetze(o: { d: string; d1: string; d2: string; L1: string; L2: string }): S {
  const s = blatt(400, 'Welle mit zwei Ansätzen schruppen');
  const y = 150, R = 92, r1 = 66, r2 = 40, x0 = 120, xa = 230, xb = 370, xe = 500;
  futter(s, x0 - 26, y, R);
  rect(s, x0, y - R, xa - x0, 2 * R);
  rect(s, xa, y - r1, xb - xa, 2 * r1);
  rect(s, xb, y - r2, xe - xb, 2 * r2);
  for (const sg of [-1, 1]) {
    line(s, xa, y + sg * R, xe, y + sg * R, { stroke: C.GRAU, 'stroke-dasharray': '7 5', 'stroke-width': 1.4 });
    line(s, xe, y + sg * R, xe, y + sg * r2, { stroke: C.GRAU, 'stroke-dasharray': '7 5', 'stroke-width': 1.4 });
  }
  mittellinie(s, x0 - 50, y, xe + 40, y);
  massD(s, y - R, y + R, x0 + 62, o.d, x0 + 70);
  massD(s, y - r1, y + r1, xa + 72, o.d1, xa + 80);
  massD(s, y - r2, y + r2, xb + 66, o.d2, xb + 74);
  poly(s, [[xe + 24, y - R + 8], [xe + 50, y - R - 14], [xe + 50, y - R - 50], [xe + 80, y - R - 50], [xe + 80, y - R - 16], [xe + 38, y - R]], WZ);
  geschw(s, xe + 10, y - R - 20, xe - 70, y - R - 20, 'f', xe - 50, y - R - 30);
  massH(s, xb, xe + 24, y + R + 46, o.L2, y + r2 + 4, y - R + 12);
  massH(s, xa, xe + 24, y + R + 100, o.L1, y + r1 + 4, y - R + 12);
  return gross(s, 17);
}

export interface PlanOpt { d?: string; d1?: string; dm?: string; f?: string; vc?: string; hohl?: boolean; titel?: string }

/** Quer-Plandrehen: Scheibe (auch mit Bohrung), Drehmeissel an der Stirnseite, Vorschub zur Mitte. */
export function plan(o: PlanOpt = {}): S {
  const s = blatt(330, o.titel ?? 'Quer-Plandrehen');
  const y = 165, R = 130, r1 = o.hohl ? 50 : 0, x0 = 150, xw = 120;
  futter(s, x0, y, R - 40);
  rect(s, x0 + 26, y - R, xw, 2 * R);
  if (o.hohl) rect(s, x0 + 26, y - r1, xw, 2 * r1, { fill: 'white' });
  const xf = x0 + 26 + xw; // Stirnfläche
  mittellinie(s, x0 - 50, y, xf + 220, y);
  // Werkzeug an der Stirnseite, auf halbem Weg
  const yt = y - (R + r1) / 2 - 20;
  poly(s, [[xf, yt], [xf + 26, yt - 18], [xf + 90, yt - 18], [xf + 90, yt + 14], [xf + 30, yt + 14]], WZ);
  geschw(s, xf + 110, yt - 30, xf + 110, yt + 50, o.f, xf + 120, yt + 30);
  drehpfeil(s, x0 - 70, y, 50, o.vc, true);
  // Durchmesser rechts
  if (o.d) massD(s, y - R, y + R, xf + 200, o.d, xf + 4, '#fff');
  if (o.d1 && o.hohl) massD(s, y - r1, y + r1, xf + 150, o.d1, xf + 4, '#fff');
  if (o.dm) {
    const rm = (R + r1) / 2;
    line(s, x0 + 26, y + rm, xf + 60, y + rm, { stroke: C.L, 'stroke-dasharray': '8 5', 'stroke-width': 1.6 });
    txt(s, xf + 14, y + rm - 8, o.dm, { fill: C.L, 'font-weight': 600 });
  }
  return gross(s, 17);
}

export interface SpanOpt { kappa: number; ap?: string; f?: string; h?: string; b?: string; fc?: string; k?: string }

/** Spanungsquerschnitt: Parallelogramm aus a_p und f, Seiten unter dem Einstellwinkel κ. */
export function span(o: SpanOpt): S {
  const s = blatt(330, 'Spanungsquerschnitt');
  const AP = 150, F = 150, y0 = 260, k = (o.kappa * Math.PI) / 180;
  const dx = AP / Math.tan(k), x0 = 220 - dx / 2;
  const B1: [number, number] = [x0, y0], B2: [number, number] = [x0 + F, y0], T2: [number, number] = [x0 + F + dx, y0 - AP], T1: [number, number] = [x0 + dx, y0 - AP];
  // Werkstück: fertige Oberfläche unten, Rohteiloberfläche oben
  line(s, 30, y0, 600, y0, { 'stroke-width': 2 });
  line(s, 30, y0 - AP, 600, y0 - AP, { 'stroke-width': 1.4, stroke: C.GRAU, 'stroke-dasharray': '6 4' });
  poly(s, [B1, B2, T2, T1], NEU, { 'stroke-width': 2 });
  // Schneide (rechte Seite) dick
  line(s, B2[0], B2[1], T2[0], T2[1], { stroke: WZ, 'stroke-width': 6 });
  txt(s, T2[0] + 14, T2[1] + 30, 'Hauptschneide', { fill: C.INK, 'font-size': 15 });
  // f unten
  if (o.f) {
    line(s, B1[0], y0 + 6, B1[0], y0 + 40); line(s, B2[0], y0 + 6, B2[0], y0 + 40);
    line(s, B1[0], y0 + 32, B2[0], y0 + 32, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, (B1[0] + B2[0]) / 2, y0 + 58, o.f, { fill: C.L, 'text-anchor': 'middle', 'font-weight': 600 });
  }
  // a_p links
  if (o.ap) massV(s, y0 - AP, y0, Math.min(B1[0], T1[0]) - 40, o.ap, Math.min(B1[0], T1[0]) - 4);
  // h senkrecht zu den Seiten
  if (o.h) {
    const hh = F * Math.sin(k), nx = Math.sin(k), ny = Math.cos(k); // Normale zur Seite (nach rechts unten)
    const M: [number, number] = [(B1[0] + T1[0]) / 2, (B1[1] + T1[1]) / 2];
    const E: [number, number] = [M[0] + nx * hh, M[1] + ny * hh];
    line(s, M[0], M[1], E[0], E[1], { stroke: C.L, 'stroke-width': 1.4, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, (M[0] + E[0]) / 2 - 6, (M[1] + E[1]) / 2 - 10, o.h, { fill: C.L, 'font-weight': 600, 'text-anchor': 'middle' });
  }
  if (o.b) txt(s, (B2[0] + T2[0]) / 2 + 18, (B2[1] + T2[1]) / 2 + 30, o.b, { fill: C.L, 'font-weight': 600 });
  // κ am Fusspunkt der Schneide
  if (o.k) {
    const r = 46;
    pfad(s, `M ${B2[0] + r} ${y0} A ${r} ${r} 0 0 0 ${B2[0] + r * Math.cos(k)} ${y0 - r * Math.sin(k)}`, { stroke: C.INK, 'stroke-width': 1.4 });
    txt(s, B2[0] + r + 8, y0 - 12, o.k, { fill: C.INK, 'font-weight': 600 });
  }
  if (o.fc) {
    const cx = (B1[0] + B2[0] + T1[0] + T2[0]) / 4, cy = y0 - AP / 2;
    insBlatt(s, cx, cy);
    txt(s, cx - 10, cy - 18, o.fc, { fill: C.F, 'font-weight': 600, 'text-anchor': 'end' });
  }
  return gross(s, 17);
}

export interface RauOpt { f?: string; r?: string; rth?: string; rz?: string }

/** Rautiefe: Die runde Schneidenecke hinterlässt Rillen im Abstand f. Stark vergrössert. */
export function rautiefe(o: RauOpt = {}): S {
  const s = blatt(300, 'Theoretische Rautiefe');
  const F = 140, Rr = 110, yb = 220; // Bogenradius Rr, Rillenabstand F
  const h = Rr - Math.sqrt(Rr * Rr - (F / 2) ** 2); // Höhe der Spitzen
  // Werkstückoberfläche aus Bögen
  let d = `M 40 ${yb - h}`;
  for (let i = 0; i < 4; i++) {
    const xs = 40 + i * F;
    d += ` A ${Rr} ${Rr} 0 0 0 ${xs + F} ${yb - h}`;
  }
  s.append(el('path', { d: `${d} L ${40 + 4 * F} 290 L 40 290 Z`, fill: WS, stroke: C.INK, 'stroke-width': 2 }));
  // Schneidenecke (Kreis) über der dritten Rille
  const cx = 40 + 2.5 * F, cy = yb - Rr;
  s.append(el('circle', { cx, cy, r: Rr, fill: 'none', stroke: WZ, 'stroke-width': 2, 'stroke-dasharray': '7 5' }));
  if (o.r) {
    line(s, cx, cy, cx - Rr * Math.sin(0.5), cy + Rr * Math.cos(0.5), { stroke: C.L, 'stroke-width': 1.6, 'marker-end': ref(s, 'L') });
    txt(s, cx + 14, cy + 34, o.r, { fill: C.L, 'font-weight': 600 });
  }
  if (o.f) {
    const xa = 40 + F, xb = 40 + 2 * F;
    line(s, xa, yb - h - 6, xa, yb - h - 46); line(s, xb, yb - h - 6, xb, yb - h - 46);
    line(s, xa, yb - h - 38, xb, yb - h - 38, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, (xa + xb) / 2, yb - h - 46, o.f, { fill: C.L, 'text-anchor': 'middle', 'font-weight': 600 });
  }
  if (o.rth) {
    const xr = 40 + 4 * F + 6;
    line(s, 40 + 3.5 * F, yb, xr + 30, yb, { stroke: C.L, 'stroke-width': 1 });
    line(s, 40 + 4 * F, yb - h, xr + 30, yb - h, { stroke: C.L, 'stroke-width': 1 });
    line(s, xr + 20, yb - h - 30, xr + 20, yb - h, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'L') });
    line(s, xr + 20, yb + 30, xr + 20, yb, { stroke: C.L, 'stroke-width': 1.4, 'marker-end': ref(s, 'L') });
    txt(s, xr - 16, yb + 54, o.rth, { fill: C.L, 'font-weight': 600, 'text-anchor': 'end' });
  }
  if (o.rz) txt(s, 50, 30, o.rz, { fill: C.INK, 'font-weight': 600 });
  return gross(s, 18);
}

/** Kraft senkrecht zum Blatt: Kreis mit Kreuz = vom Betrachter weg. */
function insBlatt(s: S, x: number, y: number) {
  s.append(el('circle', { cx: x, cy: y, r: 10, fill: 'white', stroke: C.F, 'stroke-width': 2.4 }));
  for (const k of [-1, 1]) line(s, x - 6.5, y - 6.5 * k, x + 6.5, y + 6.5 * k, { stroke: C.F, 'stroke-width': 2.4 });
}

/** Kräfte auf den Meissel beim Längsdrehen: Schnittkraft (tangential, hier ins Blatt hinein), Vorschubkraft, Passivkraft. */
export function kraefte(): S {
  const s = blatt(300, 'Kräfte beim Drehen');
  const y = 170;
  rect(s, 40, y - 80, 360, 160);
  mittellinie(s, 20, y, 460, y);
  const T: [number, number] = [300, y - 80];
  poly(s, [T, [326, T[1] - 30], [326, T[1] - 80], [362, T[1] - 80], [362, T[1] - 30], [314, T[1] - 6]], WZ);
  kraft(s, T[0], T[1], T[0] + 90, T[1], 'F_f', T[0] + 52, T[1] + 26);
  kraft(s, T[0], T[1], T[0], T[1] - 70, 'F_p', T[0] - 44, T[1] - 40);
  insBlatt(s, T[0], T[1]);
  txt(s, T[0] - 44, T[1] + 26, 'F_c', { fill: C.F, 'font-weight': 600 });
  txt(s, 420, 60, 'F_c Schnittkraft', { fill: C.F });
  txt(s, 420, 86, 'F_f Vorschubkraft', { fill: C.F });
  txt(s, 420, 112, 'F_p Passivkraft', { fill: C.F });
  insBlatt(s, 434, 136);
  txt(s, 452, 142, 'ins Blatt hinein', { fill: C.F });
  return gross(s, 17);
}

export type Verfahren = 'plan' | 'laengs' | 'kontur' | 'gewinde' | 'einstechen' | 'abstechen';
export const VERFAHREN: Record<Verfahren, string> = {
  plan: 'Quer-Plandrehen',
  laengs: 'Längs-Runddrehen',
  kontur: 'Konturdrehen',
  gewinde: 'Gewindedrehen',
  einstechen: 'Einstechdrehen',
  abstechen: 'Abstechdrehen',
};

/** Ein Drehverfahren in der Seitenansicht (nur obere Hälfte gezeichnet ist zu wenig: ganzes Werkstück). */
export function verfahren(art: Verfahren, nr?: string): S {
  const s = blatt(280, 'Drehverfahren');
  const y = 165, R = 70, x0 = 110, x1 = 480;
  futter(s, x0, y, R - 20);
  if (art === 'kontur') {
    // Absatz, Fase und Radius: Kontur
    s.append(el('path', { d: `M ${x0 + 26} ${y - R} L 300 ${y - R} Q 320 ${y - R} 320 ${y - 50} L 420 ${y - 50} L 440 ${y - 30} L ${x1} ${y - 30} L ${x1} ${y + 30} L 440 ${y + 30} L 420 ${y + 50} L 320 ${y + 50} Q 320 ${y + R} 300 ${y + R} L ${x0 + 26} ${y + R} Z`, fill: WS, stroke: C.INK, 'stroke-width': 2 }));
  } else if (art === 'gewinde') {
    rect(s, x0 + 26, y - R, x1 - x0 - 26, 2 * R);
    let d = `M 300 ${y - R}`;
    for (let x = 300; x < x1; x += 20) d += ` L ${x + 10} ${y - R + 12} L ${x + 20} ${y - R}`;
    s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 1.6 }));
  } else {
    rect(s, x0 + 26, y - R, x1 - x0 - 26, 2 * R);
    if (art === 'einstechen') { rect(s, 330, y - R, 24, 22, { fill: 'white', stroke: C.INK }); rect(s, 330, y + R - 22, 24, 22, { fill: 'white', stroke: C.INK }); }
    if (art === 'abstechen') { rect(s, 380, y - R, 14, 50, { fill: 'white', stroke: C.INK }); rect(s, 380, y + R - 50, 14, 50, { fill: 'white', stroke: C.INK }); }
  }
  mittellinie(s, x0 - 20, y, x1 + 105, y);
  drehpfeil(s, x1 + 90, y, 34, undefined, false, art === 'gewinde');
  const v = (a: number, b: number, c: number, d: number) => geschw(s, a, b, c, d);
  if (art === 'plan') {
    poly(s, [[x1 + 2, y - 30], [x1 + 22, y - 48], [x1 + 22, y - 120], [x1 + 52, y - 120], [x1 + 52, y - 44]], WZ);
    v(x1 + 70, y - 110, x1 + 70, y - 50);
  } else if (art === 'laengs') {
    poly(s, [[380, y - R], [400, y - R - 26], [400, y - R - 80], [430, y - R - 80], [430, y - R - 30]], WZ);
    v(370, y - R - 40, 300, y - R - 40);
  } else if (art === 'kontur') {
    poly(s, [[440, y - 30], [452, y - 60], [452, y - 120], [480, y - 120], [480, y - 70]], WZ);
    pfad(s, `M 470 ${y - 128} L 445 ${y - 128} L 425 ${y - 108}`, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
  } else if (art === 'gewinde') {
    poly(s, [[380, y - R + 12], [370, y - R - 6], [370, y - R - 80], [390, y - R - 80], [390, y - R - 6]], WZ);
    v(360, y - R - 40, 300, y - R - 40);
  } else if (art === 'einstechen') {
    poly(s, [[330, y - R + 22], [354, y - R + 22], [354, y - R - 80], [330, y - R - 80]], WZ);
    v(370, y - R - 70, 370, y - R - 20);
  } else {
    poly(s, [[380, y - R + 50], [394, y - R + 50], [394, y - R - 70], [380, y - R - 70]], WZ);
    v(410, y - R - 60, 410, y - R - 10);
  }
  if (nr) {
    s.append(el('circle', { cx: 40, cy: 30, r: 16, fill: 'white', stroke: C.INK, 'stroke-width': 1.6 }));
    txt(s, 40, 37, nr, { 'text-anchor': 'middle', 'font-weight': 600 });
  }
  return gross(s, 17);
}

/** Drehzahlstufen einer Maschine (log. Skala), berechnete Drehzahl orange, gewählte Stufe violett. */
export function stufen(o: { stufen?: number[]; n?: number; nText?: string; wahl?: number }): S {
  const st = o.stufen ?? STUFEN;
  const s = blatt(200, 'Drehzahlstufen');
  const lo = Math.log(st[0] * 0.85), hi = Math.log(st[st.length - 1] * 1.15);
  const X = (n: number) => 40 + ((Math.log(n) - lo) / (hi - lo)) * 560;
  line(s, 30, 110, 610, 110, { 'stroke-width': 2 });
  st.forEach((n, i) => {
    const x = X(n), w = o.wahl === n;
    line(s, x, 100, x, 120, { 'stroke-width': w ? 3 : 1.6, stroke: w ? C.R : C.INK });
    txt(s, x, i % 2 ? 160 : 140, String(n), { 'text-anchor': 'middle', fill: w ? C.R : C.INK, 'font-weight': w ? 700 : 400, 'font-size': 15 });
  });
  txt(s, 610, 190, 'n in 1/min', { 'text-anchor': 'end', 'font-size': 15, fill: C.GRAU });
  if (o.n) {
    const x = X(o.n);
    line(s, x, 50, x, 104, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    txt(s, Math.min(Math.max(x, 110), 530), 40, o.nText ?? `n = ${Math.round(o.n)}`, { 'text-anchor': 'middle', fill: C.V, 'font-weight': 600 });
  }
  return gross(s, 17);
}

/** Schneidstoffe: Verschleissfestigkeit gegen Zähigkeit (qualitativ, eigene Darstellung). */
export function schneidstoffe(hervor?: string): S {
  const s = blatt(380, 'Schneidstoffe');
  line(s, 70, 330, 600, 330, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  line(s, 70, 330, 70, 30, { 'stroke-width': 2, 'marker-end': ref(s, 'D') });
  txt(s, 600, 362, 'Zähigkeit →', { 'text-anchor': 'end' });
  txt(s, 52, 330, 'Verschleissfestigkeit, Warmhärte →', { transform: 'rotate(-90 52 330)' });
  const P: [string, number, number][] = [
    ['Diamant (PKD)', 140, 60], ['Bornitrid (CBN)', 190, 100], ['Schneidkeramik', 240, 150], ['Cermet', 330, 190],
    ['Hartmetall beschichtet', 380, 220], ['Hartmetall', 410, 260], ['Schnellarbeitsstahl', 440, 300],
  ];
  for (const [t, x, y] of P) {
    const h = t === hervor;
    s.append(el('circle', { cx: x, cy: y, r: h ? 10 : 7, fill: h ? C.R : C.L }));
    txt(s, x + 16, y + 6, t, { fill: h ? C.R : C.INK, 'font-weight': h ? 700 : 400 });
  }
  return gross(s, 18);
}

/** Zerspanungs-Hauptgruppen nach DIN ISO 513 mit Kennfarbe. */
export const HAUPTGRUPPEN: { k: string; farbe: string; hex: string; werkstoff: string }[] = [
  { k: 'P', farbe: 'blau', hex: '#2f6fd0', werkstoff: 'Stahl, Stahlguss' },
  { k: 'M', farbe: 'gelb', hex: '#e8c21b', werkstoff: 'nichtrostender Stahl' },
  { k: 'K', farbe: 'rot', hex: '#d0342c', werkstoff: 'Gusseisen' },
  { k: 'N', farbe: 'grün', hex: '#2e9a4b', werkstoff: 'Aluminium, Kupfer, Kunststoff' },
  { k: 'S', farbe: 'braun', hex: '#8a5a2b', werkstoff: 'Speziallegierungen, Titan' },
  { k: 'H', farbe: 'grau', hex: '#8c939b', werkstoff: 'gehärteter Stahl' },
];
export function hauptgruppen(ohneText = false): S {
  const s = blatt(330, 'Zerspanungs-Hauptgruppen');
  HAUPTGRUPPEN.forEach((g, i) => {
    const y = 20 + i * 50;
    s.append(el('rect', { x: 30, y, width: 60, height: 40, rx: 6, fill: g.hex }));
    txt(s, 60, y + 29, g.k, { 'text-anchor': 'middle', fill: 'white', 'font-weight': 700, 'font-size': 24 });
    txt(s, 110, y + 27, ohneText ? '?' : `${g.farbe}: ${g.werkstoff}`, { 'font-size': 18 });
  });
  return gross(s, 17);
}
