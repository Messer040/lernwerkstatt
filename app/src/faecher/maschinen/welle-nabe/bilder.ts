// Bilder für das Kapitel «Welle-Nabe-Verbindungen und Stifte» (eigene Zeichnungen, nicht massstäblich).
// Farben: Längen blau, Kräfte magenta, Momente grün, Scherflächen orange (wie Werkstoff «Festigkeit»).
// Welle stahlblau, Nabe im Schnitt schraffiert, Passfeder, Keil und Stift gelb (Normteil).
// Darstellung der Passfederverbindung nach Rechenbuch Metall S. 181 (Bild 1 und 2) und Tabellenbuch S. 233/253.
// Im Querschnitt sind Welle, Passfeder und Nabe geschnitten und alle schraffiert (Tabellenbuch S. 253, Normen-Auszug S. 277, Fig. 277/3).
import { C, LB, blatt, el, gross, kraft, line, massH, massV, mittellinie, ref, txt } from '../../../core/draw/svg';

type S = SVGSVGElement;
type Attrs = Record<string, string | number>;
const STAHL = { fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': LB.breit };
const TEIL = { fill: '#f3d98b', stroke: C.INK, 'stroke-width': LB.breit };
const mitte = { 'text-anchor': 'middle' } as const;
const fett = { 'font-weight': 600 } as const;
const notiz = (s: S, x: number, y: number, t: string, o: Attrs = {}) => txt(s, x, y, t, { 'font-size': 18, fill: C.GRAU, ...o });
const pfad = (s: S, d: string, o: Attrs) => s.append(el('path', { d, ...o }));
const rect = (s: S, x: number, y: number, w: number, h: number, o: Attrs) => s.append(el('rect', { x, y, width: w, height: h, ...o }));
const kreisEl = (s: S, cx: number, cy: number, r: number, o: Attrs) => s.append(el('circle', { cx, cy, r, ...o }));
const n1 = (v: number) => v.toFixed(1);
const HOF = { stroke: '#fff', 'stroke-width': 5, 'paint-order': 'stroke', 'stroke-linejoin': 'round' } as const;

/**
 * Kleines senkrechtes Mass bei x, Masszahl abgesetzt an einer Hinweislinie ab der Mitte der Masslinie
 * (Hinweislinie an der Masslinie ohne Endzeichen: Normen-Auszug S. 41; Masszahl nicht durch Linien kreuzen: S. 60).
 * Text beginnt bei tx (anchor start) über dem waagrechten Teil der Hinweislinie.
 */
function massHinweis(s: S, y1: number, y2: number, x: number, xa: number, t: string, tx: number, ty: number, hof: string = HOF.stroke) {
  const u = x < xa ? -6 : 6, w = Math.max(24, t.replace(/[_{}]/g, '').length * 9.5), my = (y1 + y2) / 2;
  line(s, xa, y1, x + u, y1);
  line(s, xa, y2, x + u, y2);
  line(s, x, y1, x, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  line(s, x, my, x < tx ? tx : tx + w, ty + 7);
  line(s, tx, ty + 7, tx + w, ty + 7);
  txt(s, tx + 2, ty, t, { fill: C.L, 'font-size': 19, ...HOF, stroke: hof });
}
/** Kleines senkrechtes Mass, Masszahl in der Verlängerung der Masslinie nach oben (Platzmangel, Normen-Auszug S. 60). */
function massOben(s: S, y1: number, y2: number, x: number, xa: number, t: string) {
  const u = x < xa ? -6 : 6, w = t.replace(/[_{}]/g, '').length * 9.5, y = y1 - 10 - w / 2;
  line(s, xa, y1, x + u, y1);
  line(s, xa, y2, x + u, y2);
  line(s, x, y1, x, y2, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  line(s, x, y1, x, y1 - 10 - w);
  txt(s, x - 7, y, t, { ...mitte, fill: C.L, 'font-size': 19, transform: `rotate(-90 ${x - 7} ${y})` });
}

/** Kreisring als Pfad (für die geschnittene Nabe). */
const ring = (cx: number, cy: number, ra: number, ri: number) =>
  `M${cx - ra},${cy} a${ra},${ra} 0 1,0 ${2 * ra},0 a${ra},${ra} 0 1,0 ${-2 * ra},0 Z M${cx - ri},${cy} a${ri},${ri} 0 1,0 ${2 * ri},0 a${ri},${ri} 0 1,0 ${-2 * ri},0 Z`;

/** Schraffur für ein weiteres geschnittenes Teil: Grundfarbe, Winkel und Abstand anders als beim Nachbarteil. */
function schraffur(s: S, name: string, grund: string, strich: string, winkel: number, abstand: number) {
  s.querySelector('defs')!.append(el('pattern', { id: `${s.getAttribute('data-mid')}${name}`, patternUnits: 'userSpaceOnUse', width: abstand, height: abstand, patternTransform: `rotate(${winkel})` },
    el('rect', { width: abstand, height: abstand, fill: grund }),
    el('line', { x1: 0, y1: 0, x2: 0, y2: abstand, stroke: strich, 'stroke-width': 1.3 })));
  return ref(s, name);
}

/** Moment als grüner Bogenpfeil um (cx, cy), mit Text. */
function drehmoment(s: S, cx: number, cy: number, r: number, label: string, a0 = 200, a1 = 320) {
  const p = (a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  pfad(s, `M${n1(x0)},${n1(y0)} A${r},${r} 0 0 1 ${n1(x1)},${n1(y1)}`, { fill: 'none', stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
  if (!label) return;
  const [tx, ty] = p((a0 + a1) / 2);
  txt(s, tx, ty + (ty > cy ? 26 : -10), label, { ...mitte, fill: C.M, ...fett, 'font-size': 19 });
}

// ---------------- Passfederverbindung ----------------

export interface VerbindungOpt {
  /** Masszahlen als Text, z. B. 'b = 12'. Fehlt eine, wird sie nicht bemasst. */
  b?: string; h?: string; t1?: string; t2?: string; d1?: string;
  /** Passfeder von oben mit Länge l und tragender Länge l_tr */
  l?: string; ltr?: string; form?: 'A' | 'B' | 'C';
  /** Drehmoment (grün) und Umfangskraft (magenta) */
  Mt?: string; Fu?: string;
  /** Tragende Fläche in der Nabe orange hervorheben (h_tr) */
  tragend?: string;
  titel?: string;
}

/** Querschnitt Welle–Passfeder–Nabe (oben), darunter die Passfeder von oben (wenn l, ltr oder form). */
export function verbindung(o: VerbindungOpt = {}): S {
  const laengs = o.l !== undefined || o.ltr !== undefined || o.form !== undefined;
  const H = laengs ? 690 : 460;
  const s = blatt(H, o.titel ?? 'Passfederverbindung');
  const cx = 320, cy = 235, RW = 110, RN = 172;
  const bw = 60, hk = 48, t1 = 30, t2 = 24; // Bildmasse: t1 + t2 > h (Spiel am Rücken)
  const yW = cy - RW; // Wellenoberkante (Scheitel)
  // Nabe geschnitten, Nabennut ausgespart
  pfad(s, ring(cx, cy, RN, RW), { fill: ref(s, 'hat'), 'fill-rule': 'evenodd', stroke: C.INK, 'stroke-width': LB.breit });
  rect(s, cx - bw / 2, yW - t2, bw, t2 + 2, { fill: '#fff', stroke: 'none' });
  pfad(s, `M${cx - bw / 2},${yW + 1} V${yW - t2} H${cx + bw / 2} V${yW + 1}`, { fill: 'none', stroke: C.INK, 'stroke-width': LB.breit });
  // Welle mit Wellennut, quer geschnitten: Schraffur gegen die der Nabe
  kreisEl(s, cx, cy, RW, { ...STAHL, fill: schraffur(s, 'hatW', C.STAHL, C.STAHLRAND, -45, 11) });
  // Passfeder: unten in der Wellennut, oben Spiel zum Nutgrund der Nabe
  const yo = yW + t1 - hk;
  rect(s, cx - bw / 2, yo, bw, hk, { ...TEIL, fill: schraffur(s, 'hatP', TEIL.fill, '#8a6a1f', 45, 8) });
  mittellinie(s, cx - RN - 14, cy, cx + RN + 14, cy);
  mittellinie(s, cx, cy - RN - 14, cx, cy + RN + 14);
  if (o.tragend) {
    // rechte Flanke oben (dort drückt die Nabe, wie in der Erklärung), Name aussen rechts oben über dem Mass h
    const w = o.tragend.replace(/[_{}]/g, '').length * 11;
    line(s, cx + bw / 2 + 3, yo, cx + bw / 2 + 3, yW, { stroke: C.V, 'stroke-width': 6 });
    line(s, cx + bw / 2 + 5, yo + 2, cx + 150, 53, { stroke: C.V });
    line(s, cx + 150, 53, cx + 152 + w, 53, { stroke: C.V });
    txt(s, cx + 153, 46, o.tragend, { fill: C.V, ...fett, 'font-size': 19, ...HOF });
  }
  if (o.b) massH(s, cx - bw / 2, cx + bw / 2, cy - RN - 20, o.b, yo, yo);
  // Kleine Masse: Zahl abgesetzt (t_1 in der Welle, t_2 und h aussen rechts oben), damit keine Linie durch die Zahl geht
  if (o.t1) massHinweis(s, yW, yW + t1, cx - bw / 2 - 50, cx - bw / 2, o.t1, cx - bw / 2 - 42, yW + 62, STAHL.fill);
  if (o.t2) massHinweis(s, yW - t2, yW, cx + bw / 2 + 40, cx + bw / 2, o.t2, cx + 150, 52);
  if (o.h) massHinweis(s, yo, yo + hk, cx + bw / 2 + 84, cx + bw / 2, o.h, cx + 178, 92);
  if (o.d1) massV(s, cy - RW, cy + RW, cx - RN - 30, o.d1, cx - 30);
  if (o.Mt) drehmoment(s, cx, cy - 8, 52, o.Mt, 30, 150);
  if (o.Fu) kraft(s, cx - bw / 2 - 120, yo + 8, cx - bw / 2 - 3, yo + 8, o.Fu, cx - bw / 2 - 124, yo + 2, { 'font-size': 20, 'text-anchor': 'end' });
  // Schraffur hinter Masszahlen und Moment unterbrechen (heller Rand um die Schrift)
  s.querySelectorAll('text').forEach((t) => {
    if (t.getAttribute('stroke')) return; // hat schon einen passenden Rand (t_1 in der Welle)
    const mt = t.getAttribute('fill') === C.M, x = Number(t.getAttribute('x'));
    if (mt || (Math.abs(x - cx) < 130 && Number(t.getAttribute('y')) > cy - RN)) for (const [k, v] of Object.entries({ stroke: mt ? C.STAHL : '#fff', 'stroke-width': mt ? 8 : 3, 'stroke-linejoin': 'round', 'paint-order': 'stroke' })) t.setAttribute(k, String(v));
  });
  if (laengs) {
    notiz(s, 40, cy + RN + 4, 'Querschnitt');
    federOben(s, 205, 490, o.form ?? 'A', o.l, o.ltr);
  } else notiz(s, cx, cy + RN + 36, 'Querschnitt', mitte);
  return gross(s, 19);
}

/** Passfeder von oben: Länge l unten, tragende Länge l_tr oben. */
function federOben(s: S, x: number, y: number, form: 'A' | 'B' | 'C', l?: string, lt?: string) {
  const L = 230, B = 56;
  rect(s, x, y, L, B, { ...TEIL, rx: form === 'B' ? 2 : B / 2 });
  if (form === 'C') {
    kreisEl(s, x + L / 2, y + B / 2, 9, { fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit });
  }
  const a = form === 'B' ? 0 : B / 2;
  if (lt) {
    if (a) { line(s, x + a, y, x + a, y + B, { stroke: C.GRAU, 'stroke-dasharray': '5 4' }); line(s, x + L - a, y, x + L - a, y + B, { stroke: C.GRAU, 'stroke-dasharray': '5 4' }); }
    massH(s, x + a, x + L - a, y - 34, lt, y, y);
  }
  if (l) massH(s, x, x + L, y + B + 40, l, y + B / 2, y + B / 2);
  notiz(s, x + L / 2, y + B + 100, `Passfeder Form ${form}`, mitte);
}

/** Passfederformen nebeneinander (von oben) in der gegebenen Reihenfolge. `ohneNamen`: Nummern 1–3 statt Form A/B/C. */
export function formen(reihe: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'], o: { ohneNamen?: boolean } = {}): S {
  const s = blatt(260, 'Formen von Passfedern');
  reihe.forEach((f, i) => {
    const x = 40 + i * 200, y = 90, L = 160, B = 50;
    rect(s, x, y, L, B, { ...TEIL, rx: f === 'B' ? 2 : B / 2 });
    if (f === 'C') kreisEl(s, x + L / 2, y + B / 2, 9, { fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit });
    const name = o.ohneNamen ? `${i + 1}` : `Form ${f}`;
    txt(s, x + L / 2, y + B + 56, name, { ...mitte, ...fett, 'font-size': 20, fill: C.INK });
  });
  return s;
}

// ---------------- Profile ----------------

export type Profil = 'passfeder' | 'keil' | 'scheibenfeder' | 'keilwelle' | 'zahnwelle' | 'polygon' | 'klemm';
export const PROFIL_NAME: Record<Profil, string> = {
  passfeder: 'Passfeder', keil: 'Keil (Nasenkeil)', scheibenfeder: 'Scheibenfeder', keilwelle: 'Keilwelle',
  zahnwelle: 'Zahnwelle (Kerbverzahnung)', polygon: 'Polygonwelle', klemm: 'Klemmnabe (geschlitzt)',
};

/** Querschnitt einer Profilwelle aus einer Radiusfunktion r(φ). */
function profilPfad(cx: number, cy: number, r: (phi: number) => number, n = 1440) {
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI, rr = r(a);
    pts.push(`${n1(cx + rr * Math.cos(a))},${n1(cy + rr * Math.sin(a))}`);
  }
  return `M${pts.join(' L')} Z`;
}

/** Radius einer Keilwelle mit N Keilen, Innen-Ø 2·ri, Aussen-Ø 2·ra, Keilbreite B (parallele Flanken). */
const keilR = (N: number, ri: number, ra: number, B: number) => (phi: number) => {
  let best = ri;
  for (let k = 0; k < N; k++) {
    const d = phi - (k * 2 * Math.PI) / N - Math.PI / 2;
    const c = Math.cos(d), sn = Math.abs(Math.sin(d));
    if (c <= 0) continue;
    const rr = sn < 1e-9 ? ra : Math.min(ra, B / 2 / sn);
    best = Math.max(best, rr);
  }
  return best;
};

/** Ein Profil im kennzeichnenden Bild: Querschnitt oder Längsschnitt. Mit `name` darunter beschriftet. */
export function profil(art: Profil, o: { name?: boolean; titel?: string; vier?: boolean } = {}): S {
  const s = blatt(400, o.titel ?? 'Welle-Nabe-Verbindung');
  const cx = 320, cy = 190;
  const nabeQuer = (ri: number, ra = 150) => pfad(s, ring(cx, cy, ra, ri), { fill: ref(s, 'hat'), 'fill-rule': 'evenodd', stroke: C.INK, 'stroke-width': LB.breit });
  if (art === 'passfeder') {
    nabeQuer(100);
    rect(s, cx - 22, cy - 100 - 18, 44, 20, { fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit });
    kreisEl(s, cx, cy, 100, STAHL);
    rect(s, cx - 22, cy - 100 - 14, 44, 38, TEIL);
  } else if (art === 'keilwelle' || art === 'zahnwelle' || art === 'polygon') {
    const r = art === 'keilwelle' ? keilR(6, 86, 104, 30)
      : art === 'zahnwelle' ? (a: number) => { const z = 28, t = ((a * z) / (2 * Math.PI)) % 1; return 92 + 14 * (1 - Math.abs(2 * t - 1)); }
      : o.vier ? (a: number) => Math.min(106, 88 / Math.cos(((a + Math.PI / 4) % (Math.PI / 2)) - Math.PI / 4) ** 0.85) // P4C: vier leicht gewölbte Seiten, Ecken rund überdreht
      : (a: number) => 96 + 10 * Math.cos(3 * a); // P3G: gerundetes Dreieck
    pfad(s, `M${cx - 150},${cy} a150,150 0 1,0 300,0 a150,150 0 1,0 -300,0 Z ${profilPfad(cx, cy, r)}`, { fill: ref(s, 'hat'), 'fill-rule': 'evenodd', stroke: C.INK, 'stroke-width': LB.breit });
    pfad(s, profilPfad(cx, cy, r), STAHL);
  } else if (art === 'klemm') {
    // geschlitzte Klemmnabe: Schlitz unten, Schraube quer darüber
    pfad(s, ring(cx, cy, 150, 92), { fill: ref(s, 'hat'), 'fill-rule': 'evenodd', stroke: C.INK, 'stroke-width': LB.breit });
    rect(s, cx - 7, cy + 90, 14, 64, { fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit });
    kreisEl(s, cx, cy, 92, STAHL);
    rect(s, cx - 90, cy + 112, 180, 18, TEIL);
    rect(s, cx - 112, cy + 100, 22, 42, TEIL);
    kraft(s, cx - 150, cy + 121, cx - 116, cy + 121, 'F', cx - 196, cy + 128, { 'font-size': 19 });
    kraft(s, cx + 150, cy + 121, cx + 94, cy + 121, '', 0, 0);
  } else if (art === 'scheibenfeder') {
    // Längsansicht: Welle, Scheibenfeder als Kreisabschnitt in der Welle (Welle aufgebrochen)
    const yT = 170, yB = 290, x0 = 110, x1 = 530;
    rect(s, x0, yT, x1 - x0, yB - yT, STAHL);
    mittellinie(s, x0 - 14, (yT + yB) / 2, x1 + 14, (yT + yB) / 2);
    // Kreisabschnitt: Sehne 28 über der Welle, Mittelpunkt 30 unter der Sehne, Bogen nach unten in die Welle
    const xm = 320, R = 70, ys = yT - 28, dx = Math.sqrt(R * R - 30 * 30);
    pfad(s, `M${n1(xm - dx)},${ys} A${R},${R} 0 1,0 ${n1(xm + dx)},${ys} Z`, TEIL);
    notiz(s, xm, yT - 44, 'Scheibenfeder', mitte);
  } else {
    // Keil (Nasenkeil): Längsschnitt, Rücken geneigt 1 : 100, Nase links (Darstellung nach Tabellenbuch S. 252)
    const yA = 210, x0 = 80, x1 = 560;
    const nut = 26, xn = 494; // Wellennut: vom Wellenende links bis xn, der Keil steckt darin (Tabellenbuch S. 252: t_1 > t_2)
    rect(s, x0, yA, x1 - x0, 110, STAHL);
    // Teilschnitt der Welle um die Nut: Schraffur gegen die Nabe gewechselt, Bruchlinie schmal
    const bruch = `C420,${yA + 36} 380,${yA + 56} 300,${yA + 44} S150,${yA + 54} ${x0},${yA + 42}`;
    pfad(s, `M${x0},${yA + nut} H${xn} V${yA} H532 C520,${yA + 22} 500,${yA + 46} 460,${yA + 42} ${bruch} Z`, { fill: schraffur2(s), stroke: 'none' });
    pfad(s, `M532,${yA} C520,${yA + 22} 500,${yA + 46} 460,${yA + 42} ${bruch}`, { fill: 'none', stroke: C.INK, 'stroke-width': LB.schmal });
    rect(s, x0, yA, xn - x0, nut, { fill: '#e4edf7', stroke: C.INK, 'stroke-width': LB.breit });
    rect(s, 250, yA - 70, 220, 70, { fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit });
    pfad(s, `M176,${yA + nut} H476 V${yA - 19.8} L206,${yA - 30} V${yA - 46} L198,${yA - 60} H176 Z`, TEIL);
    notiz(s, 360, yA - 86, 'Neigung 1 : 100', mitte);
    mittellinie(s, x0 - 14, yA + 55, x1 + 14, yA + 55);
  }
  if (art !== 'scheibenfeder' && art !== 'keil') { // Querschnitt: Mittellinienkreuz
    mittellinie(s, cx - 162, cy, cx + 162, cy);
    mittellinie(s, cx, cy - 162, cx, cy + 162);
  }
  if (o.name) notiz(s, cx, 380, PROFIL_NAME[art], { ...mitte, fill: C.INK, ...fett });
  return s;
}

// ---------------- Stifte ----------------

export type Stift = 'zylinder' | 'kegel' | 'kerb' | 'spann';
export const STIFT_NAME: Record<Stift, string> = { zylinder: 'Zylinderstift', kegel: 'Kegelstift', kerb: 'Kerbstift', spann: 'Spannstift' };

function stiftZeichnen(s: S, art: Stift, x: number, y: number, L: number, D: number) {
  if (art === 'zylinder') {
    pfad(s, `M${x + 4},${y - D / 2} H${x + L - 4} L${x + L},${y - D / 2 + 4} V${y + D / 2 - 4} L${x + L - 4},${y + D / 2} H${x + 4} L${x},${y + D / 2 - 4} V${y - D / 2 + 4} Z`, TEIL);
  } else if (art === 'kegel') {
    const d2 = D * 0.72;
    pfad(s, `M${x},${y - D / 2} Q${x - 8},${y} ${x},${y + D / 2} L${x + L},${y + d2 / 2} Q${x + L + 7},${y} ${x + L},${y - d2 / 2} Z`, TEIL);
  } else if (art === 'kerb') {
    pfad(s, `M${x + 4},${y - D / 2} H${x + L - 4} L${x + L},${y - D / 2 + 4} V${y + D / 2 - 4} L${x + L - 4},${y + D / 2} H${x + 4} L${x},${y + D / 2 - 4} V${y - D / 2 + 4} Z`, TEIL);
    // drei Längskerben (zwei sichtbar), die Kerben reichen über die ganze Länge
    [-0.18, 0.28].forEach((f) => line(s, x + 8, y + f * D, x + L - 8, y + f * D, { stroke: C.INK, 'stroke-width': 2.2 }));
  } else {
    pfad(s, `M${x + 6},${y - D / 2} H${x + L - 6} L${x + L},${y - D / 2 + 6} V${y + D / 2 - 6} L${x + L - 6},${y + D / 2} H${x + 6} L${x},${y + D / 2 - 6} V${y - D / 2 + 6} Z`, TEIL);
    // Längsschlitz
    rect(s, x + 4, y - 3, L - 8, 6, { fill: '#fff', stroke: C.INK, 'stroke-width': LB.schmal });
  }
}

/** Vier Stifte A–D in der gegebenen Reihenfolge (für «Welcher Stift ist das?»). */
export function stifte(reihe: Stift[], o: { namen?: boolean; hervor?: number } = {}): S {
  const s = blatt(330, 'Stiftarten');
  reihe.forEach((art, i) => {
    const x = 60 + (i % 2) * 290, y = 90 + Math.floor(i / 2) * 140;
    if (o.hervor === i) rect(s, x - 20, y - 50, 250, 118, { fill: 'none', stroke: C.V, 'stroke-width': 3, rx: 10 });
    stiftZeichnen(s, art, x + 30, y, 170, 40);
    const t = o.namen ? STIFT_NAME[art] : String.fromCharCode(65 + i);
    txt(s, x + 115, y + 54, t, { ...mitte, ...fett, 'font-size': 20 });
  });
  return s;
}

/** Ein Kegelstift mit d (klein), l und d_gross. */
export function kegelstift(o: { d: string; l: string; D?: string }): S {
  const s = blatt(300, 'Kegelstift 1 : 50');
  const x = 140, y = 140, L = 360, D = 90, d2 = 70;
  pfad(s, `M${x},${y - D / 2} Q${x - 10},${y} ${x},${y + D / 2} L${x + L},${y + d2 / 2} Q${x + L + 9},${y} ${x + L},${y - d2 / 2} Z`, TEIL);
  mittellinie(s, x - 20, y, x + L + 24, y);
  if (o.D) massV(s, y - D / 2, y + D / 2, x - 40, o.D, x);
  massV(s, y - d2 / 2, y + d2 / 2, x + L + 52, o.d, x + L);
  massH(s, x, x + L, y + D / 2 + 44, o.l, y + D / 2, y + d2 / 2);
  return gross(s, 20);
}

// ---------------- Querstift (Scherung) ----------------

export interface QuerOpt {
  dW?: string; d?: string; M?: string; F?: string;
  /** Scherflächen orange markieren */
  schnitte?: boolean;
  /** Handrad mit Handkraft am Radius r */
  hand?: { F: string; r: string };
  titel?: string;
}

/** Querstift durch Nabe und Welle (Stirnansicht): zwei Scherflächen an der Wellenoberfläche, Kräftepaar F. */
export function querstift(o: QuerOpt = {}): S {
  const H = o.hand ? 450 : 420;
  const s = blatt(H, o.titel ?? (o.hand ? 'Handrad mit Querstift' : 'Querstift in Welle und Nabe'));
  const cx = o.hand ? 230 : 320, cy = o.hand ? 235 : 215, RW = 70, RN = 125, d = 24;
  if (o.hand) {
    kreisEl(s, cx, cy, 165, { fill: '#e6ebf1', stroke: C.INK, 'stroke-width': LB.breit });
    rect(s, cx + 150, cy - 14, 120, 28, { fill: '#d7dbe2', stroke: C.INK, 'stroke-width': LB.breit, rx: 12 });
  }
  pfad(s, ring(cx, cy, RN, RW), { fill: ref(s, 'hat'), 'fill-rule': 'evenodd', stroke: C.INK, 'stroke-width': LB.breit });
  kreisEl(s, cx, cy, RW, STAHL);
  rect(s, cx - RN, cy - d / 2, 2 * RN, d, TEIL);
  mittellinie(s, cx - RN - 16, cy, cx + RN + 16, cy);
  mittellinie(s, cx, cy - RN - 16, cx, cy + RN + 16);
  if (o.schnitte) {
    [-1, 1].forEach((k) => line(s, cx + k * RW, cy - d / 2 - 12, cx + k * RW, cy + d / 2 + 12, { stroke: C.V, 'stroke-width': 4, 'stroke-dasharray': '7 4' }));
    txt(s, cx, o.hand ? cy + 192 : cy - RN - 22, '2 Scherflächen', { ...mitte, ...fett, fill: C.V, 'font-size': 18 });
  }
  if (o.F) {
    // Kräftepaar im Drehsinn des Moments (Uhrzeigersinn). Pfeilspitze und Zahl liegen ausserhalb der Nabe.
    const w = o.hand ? 116 : 122;
    kraft(s, cx + RW, cy + d / 2 + 2, cx + RW, cy + w, o.F, cx + RW + 10, cy + w + 6, { 'font-size': 19, ...HOF });
    kraft(s, cx - RW, cy - d / 2 - 2, cx - RW, cy - w, o.F, cx - RW - 10, cy - w + 6, { 'font-size': 19, 'text-anchor': 'end', ...HOF });
  }
  if (o.M) {
    drehmoment(s, cx, cy, RN + 22, '', 302, 345);
    txt(s, cx + RN + 12, cy - RN + 16, o.M, { fill: C.M, ...fett, 'font-size': 19 });
  }
  // d_W als Durchmesser in der Welle, unter dem Stift (Pfeile an den Umriss, keine Masshilfslinien)
  if (o.dW) {
    const yy = cy + d / 2 + 18, w = Math.sqrt(RW * RW - (yy - cy) ** 2);
    line(s, cx - w, yy, cx + w, yy, { 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    txt(s, cx, yy + 22, o.dW, { ...mitte, fill: C.L, 'font-size': 18, ...HOF, stroke: STAHL.fill });
  }
  if (o.d) massOben(s, cy - d / 2, cy + d / 2, o.hand ? cx - 186 : cx - RN - 40, cx - RN, o.d);
  if (o.hand) {
    kraft(s, cx + 250, cy + 18, cx + 250, cy + 84, o.hand.F, cx + 262, cy + 74, { 'font-size': 19 });
    massH(s, cx, cx + 250, cy - 190, o.hand.r, cy - 20, cy - 20);
  }
  return gross(s, 19);
}

/** Zylinderstift in zwei Platten (Schnitt): Bohrung H7, Stift m6 oder h8. */
export function stiftLoch(o: { bohrung: string; stift: string }): S {
  const s = blatt(330, 'Zylinderstift in zwei Platten');
  const x0 = 90, x1 = 550, y0 = 90, ym = 165, y1 = 240, sx = 320, d = 48;
  // Platten geschnitten, Bohrung ausgespart
  [[y0, ym], [ym, y1]].forEach(([a, b]) => {
    rect(s, x0, a, sx - d / 2 - x0, b - a, { fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit });
    rect(s, sx + d / 2, a, x1 - sx - d / 2, b - a, { fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit });
  });
  // Stift (nicht geschnitten, angefast)
  pfad(s, `M${sx - d / 2 + 4},${y0 - 6} H${sx + d / 2 - 4} L${sx + d / 2},${y0 - 2} V${y1 + 2} L${sx + d / 2 - 4},${y1 + 6} H${sx - d / 2 + 4} L${sx - d / 2},${y1 + 2} V${y0 - 2} Z`, TEIL);
  mittellinie(s, sx, y0 - 22, sx, y1 + 22);
  txt(s, sx + d / 2 + 18, y0 - 14, o.bohrung, { fill: C.L, 'font-size': 20 });
  line(s, sx + d / 2 + 14, y0 - 10, sx + d / 2, y0 + 12, { 'stroke-width': LB.schmal, 'marker-end': ref(s, 'D') });
  massH(s, sx - d / 2, sx + d / 2, y1 + 50, o.stift, y1 + 6, y1 + 6, { aussen: true });
  notiz(s, x0, y1 + 34, 'Platten im Schnitt');
  return gross(s, 19);
}

// ---------------- Bolzen (Machine World Kap. 2.3.6, Tabellenbuch S. 250) ----------------

/** Zweite Schraffur (Gegenrichtung) für ein anliegendes Teil im Schnitt. */
function schraffur2(s: S): string {
  const id = `${s.getAttribute('data-mid')}hat2`;
  if (!s.querySelector(`#${id}`)) {
    s.querySelector('defs')!.append(el('pattern', { id, patternUnits: 'userSpaceOnUse', width: 7, height: 7, patternTransform: 'rotate(-45)' },
      el('rect', { width: 7, height: 7, fill: '#d6dde6' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 7, stroke: '#7c8796', 'stroke-width': 1.2 })));
  }
  return `url(#${id})`;
}

/** Beschriftung mit Hinweislinie (schmal, Punkt am Teil). */
function hinweis(s: S, x: number, y: number, tx: number, ty: number, t: string, anchor: 'start' | 'end' | 'middle' = 'start') {
  // Hinweislinie beginnt am Ende der unterstrichenen Beschriftung (Unterstrich = Bezugslinie), nicht im Text
  const w = t.length * 10.5 + 6;
  const x0 = anchor === 'start' ? tx : anchor === 'end' ? tx - w : tx - w / 2;
  line(s, x0, ty + 5, x0 + w, ty + 5, { 'stroke-width': LB.schmal });
  const xa = x < x0 ? x0 : x > x0 + w ? x0 + w : x0 + w / 2;
  line(s, xa, ty + 5, x, y, { 'stroke-width': LB.schmal });
  kreisEl(s, x, y, 3, { fill: C.INK });
  txt(s, x0 + 3, ty, t, { 'font-size': 19 });
}

/**
 * Bolzenverbindung als Gelenk (Schnitt durch die Bolzenachse): Gabel unten, Lasche dazwischen,
 * Bolzen mit Kopf (ISO 2341), Scheibe und Splint auf der Splintseite.
 * fehlt: ein Teil weglassen (für «Was fehlt?»). namen: Teile beschriften.
 */
export function bolzenVerbindung(o: { namen?: boolean; fehlt?: 'scheibe' | 'splint'; d?: string; titel?: string } = {}): S {
  const s = blatt(430, o.titel ?? 'Bolzenverbindung (Gelenk)');
  const cy = 190, d = 46, x0 = 150, xe = 488;
  const gL = [210, 262], gR = [372, 424], la = [270, 364];
  // Gabel: zwei Arme und Grund, geschnitten
  [gL, gR].forEach(([a, b]) => rect(s, a, cy - 80, b - a, 200, { fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit }));
  rect(s, gL[0], cy + 120, gR[1] - gL[0], 44, { fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit });
  // Lasche (anderes Teil, Gegenschraffur), oben aus der Gabel heraus
  rect(s, la[0], cy - 150, la[1] - la[0], 230, { fill: schraffur2(s), stroke: C.INK, 'stroke-width': LB.breit });
  // Bolzen mit Kopf (nicht geschnitten)
  pfad(s, `M${x0},${cy - 44} H${gL[0] - 2} V${cy - d / 2} H${xe - 4} L${xe},${cy - d / 2 + 4} V${cy + d / 2 - 4} L${xe - 4},${cy + d / 2} H${gL[0] - 2} V${cy + 44} H${x0} Z`, TEIL);
  mittellinie(s, x0 - 16, cy, xe + 18, cy);
  // Scheibe
  if (o.fehlt !== 'scheibe') rect(s, gR[1], cy - 40, 12, 80, { fill: '#e9eef4', stroke: C.INK, 'stroke-width': LB.breit });
  // Splint durch das Splintloch (Öse oben, Schenkel unten aufgebogen)
  const xs = 455;
  if (o.fehlt !== 'splint') {
    rect(s, xs - 6, cy - d / 2 - 6, 12, d + 12, { fill: '#c9ced6', stroke: C.INK, 'stroke-width': LB.breit });
    kreisEl(s, xs, cy - d / 2 - 16, 10, { fill: 'none', stroke: C.INK, 'stroke-width': LB.breit });
    pfad(s, `M${xs - 4},${cy + d / 2 + 6} L${xs - 22},${cy + d / 2 + 30} M${xs + 4},${cy + d / 2 + 6} L${xs + 22},${cy + d / 2 + 30}`, { fill: 'none', stroke: C.INK, 'stroke-width': 3 });
  } else {
    kreisEl(s, xs, cy, 6, { fill: '#fff', stroke: C.INK, 'stroke-width': LB.schmal });
  }
  if (o.d) massV(s, cy - d / 2, cy + d / 2, 318, o.d, 318);
  if (o.namen) {
    hinweis(s, 180, cy - 30, 40, 70, 'Bolzen');
    hinweis(s, 236, cy + 90, 40, 330, 'Gabel');
    hinweis(s, 300, cy - 120, 380, 40, 'Lasche');
    if (o.fehlt !== 'scheibe') hinweis(s, gR[1] + 6, cy + 34, 520, 330, 'Scheibe');
    if (o.fehlt !== 'splint') hinweis(s, xs + 8, cy - d / 2 - 22, 520, 80, 'Splint');
  }
  notiz(s, 40, 405, 'Schnitt durch die Bolzenachse, nicht massstäblich');
  return gross(s, 19);
}

/** Bolzen ohne Kopf (ISO 2340) oder mit Kopf (ISO 2341), Form B mit Splintloch, bemasst wie im Tabellenbuch. */
export function bolzenMasse(o: { kopf: boolean; d?: string; d1?: string; dk?: string; k?: string; le?: string; l?: string; titel?: string }): S {
  const s = blatt(360, o.titel ?? (o.kopf ? 'Bolzen mit Kopf, Form B' : 'Bolzen ohne Kopf, Form B'));
  const cy = 170, h = 80, xa = 170, xe = 500, kw = 40, hk = 130, ri = 9, le = 46;
  if (o.kopf) pfad(s, `M${xa - kw + 4},${cy - hk / 2} H${xa} V${cy + hk / 2} H${xa - kw + 4} L${xa - kw},${cy + hk / 2 - 4} V${cy - hk / 2 + 4} Z`, TEIL);
  pfad(s, `M${xa + (o.kopf ? 0 : 5)},${cy - h / 2} H${xe - 5} L${xe},${cy - h / 2 + 5} V${cy + h / 2 - 5} L${xe - 5},${cy + h / 2} H${xa + (o.kopf ? 0 : 5)} ${o.kopf ? '' : `L${xa},${cy + h / 2 - 5} V${cy - h / 2 + 5}`} Z`, TEIL);
  // Splintlöcher (Seitenansicht: Kreis mit Mittellinien)
  const loecher = o.kopf ? [xe - le] : [xa + le, xe - le];
  loecher.forEach((x) => { kreisEl(s, x, cy, ri, { fill: '#fff', stroke: C.INK, 'stroke-width': LB.breit }); mittellinie(s, x, cy - ri - 12, x, cy + ri + 12); });
  mittellinie(s, xa - (o.kopf ? kw : 0) - 16, cy, xe + 16, cy);
  const yU = cy + (o.kopf ? hk / 2 : h / 2);
  if (o.l) massH(s, xa, xe, yU + 50, o.l, o.kopf ? cy + hk / 2 : cy + h / 2, cy + h / 2);
  if (o.k && o.kopf) massH(s, xa - kw, xa, cy - hk / 2 - 30, o.k, cy - hk / 2, cy - hk / 2, { aussen: true });
  if (o.le) massH(s, xe - le, xe, cy - h / 2 - 34, o.le, cy - ri, cy - h / 2);
  if (o.d) massV(s, cy - h / 2, cy + h / 2, xe + 50, o.d, xe);
  if (o.dk && o.kopf) massV(s, cy - hk / 2, cy + hk / 2, xa - kw - 46, o.dk, xa - kw);
  if (o.d1) {
    const x = loecher[loecher.length - 1];
    line(s, x - 6, cy + 7, x - 60, yU + 18, { 'stroke-width': LB.schmal, 'marker-start': ref(s, 'D') });
    txt(s, x - 64, yU + 26, o.d1, { 'font-size': 20, 'text-anchor': 'end', fill: C.L });
  }
  return gross(s, 19);
}

/** Zylinderstift im Sackloch (Machine World Aufgabe 2.3.3): eingeschlossene Luft, Demontage schwierig. Lösungen zeigen. */
export function sackloch(o: { art: 'problem' | 'durch' | 'innen' }): S {
  const s = blatt(360, o.art === 'problem' ? 'Zylinderstift im Sackloch' : o.art === 'durch' ? 'Lösung: Durchgangsloch' : 'Lösung: Stift mit Innengewinde');
  const x0 = 90, x1 = 550, y0 = 70, ym = 150, y1 = 290, sx = 320, d = 50;
  const tief = o.art === 'durch' ? y1 : 250;
  // Platte oben (Durchgangsbohrung) und Grundplatte (Sackloch bis «tief»)
  rect(s, x0, y0, sx - d / 2 - x0, ym - y0, { fill: schraffur2(s), stroke: C.INK, 'stroke-width': LB.breit });
  rect(s, sx + d / 2, y0, x1 - sx - d / 2, ym - y0, { fill: schraffur2(s), stroke: C.INK, 'stroke-width': LB.breit });
  if (o.art === 'durch') {
    rect(s, x0, ym, sx - d / 2 - x0, y1 - ym, { fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit });
    rect(s, sx + d / 2, ym, x1 - sx - d / 2, y1 - ym, { fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit });
  } else {
    // Sackloch: Grundplatte in einem Stück, unter dem Bohrungsgrund keine Kanten
    pfad(s, `M${x0},${ym} H${sx - d / 2} V${tief} L${sx},${tief + 14} L${sx + d / 2},${tief} V${ym} H${x1} V${y1} H${x0} Z`, { fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': LB.breit });
    line(s, sx - d / 2, tief, sx + d / 2, tief, { 'stroke-width': LB.breit });
  }
  // Stift von y0 + 10 bis 220 (unten bleibt ein Hohlraum)
  const ys = y0 + 4, yu = 220;
  pfad(s, `M${sx - d / 2 + 4},${ys} H${sx + d / 2 - 4} L${sx + d / 2},${ys + 4} V${yu - 4} L${sx + d / 2 - 4},${yu} H${sx - d / 2 + 4} L${sx - d / 2},${yu - 4} V${ys + 4} Z`, TEIL);
  if (o.art === 'innen') {
    // Innengewinde im Stift: verdeckt (Strichlinie), Abziehschraube angedeutet
    [-1, 1].forEach((k) => line(s, sx + k * 12, ys, sx + k * 12, ys + 56, { 'stroke-dasharray': '8 4', 'stroke-width': LB.breit }));
    [-1, 1].forEach((k) => line(s, sx + k * 15, ys, sx + k * 15, ys + 50, { 'stroke-dasharray': '8 4', 'stroke-width': LB.schmal }));
    notiz(s, sx + d / 2 + 14, ys - 12, 'Innengewinde zum Abziehen', { fill: C.INK });
  }
  mittellinie(s, sx, y0 - 22, sx, y1 + 22);
  if (o.art === 'problem') {
    rect(s, sx - d / 2 + 2, yu + 2, d - 4, tief - yu - 2, { fill: '#fde7d6', stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '5 3' });
    txt(s, sx + d / 2 + 14, yu + 22, 'Luft eingeschlossen', { fill: C.V, 'font-weight': 600, 'font-size': 19 });
    txt(s, sx - d / 2 - 14, yu + 22, '?', { fill: C.V, 'font-weight': 700, 'font-size': 26, 'text-anchor': 'end' });
  }
  if (o.art === 'durch') txt(s, sx + d / 2 + 14, y1 - 14, 'von unten austreiben', { fill: C.M, 'font-weight': 600, 'font-size': 19 });
  notiz(s, x0, y1 + 40, 'Teile im Schnitt, Stift ungeschnitten');
  return gross(s, 19);
}
