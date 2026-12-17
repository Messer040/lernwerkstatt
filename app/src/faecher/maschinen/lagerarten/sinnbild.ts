// Sinnbilder für Wälzlager (Tabellenbuch S. 124, DIN ISO 8826) und Eignungstabelle (S. 280).
// Heilige Bibliothek: Elemente, Bezeichnungen und Werte genau wie im Buch. Zeichnung eigen.
import { C, blatt, el, line, mittellinie, txt, strichpunkt } from '../../../core/draw/svg';

type S = SVGSVGElement;

/** Sinnbilder der detailliert vereinfachten Darstellung (S. 124). allg = vereinfachte Darstellung (Quadrat + freistehendes Kreuz). */
export type Sb =
  | 'allg' | 'rille1' | 'rille2' | 'pendel1' | 'pendel2' | 'schraeg1' | 'schraeg2'
  | 'nadel1' | 'nadel2' | 'axial1' | 'axial2' | 'axialpendel' | 'axialkug2';

/** Bezeichnung genau wie in der Spalte «Bezeichnung» im Buch. */
export const SB_NAME: Record<Sb, string> = {
  allg: 'Wälzlager allgemein',
  rille1: 'Radial-Rillenkugellager, Zylinderrollenlager',
  rille2: 'Radial-Rillenkugellager, Zylinderrollenlager',
  pendel1: 'Radial-Pendelrollenlager (Tonnenlager)',
  pendel2: 'Pendelkugellager, Radial-Pendelrollenlager',
  schraeg1: 'Schrägkugellager, Kegelrollenlager',
  schraeg2: 'Schrägkugellager',
  nadel1: 'Nadellager, Nadelkranz',
  nadel2: 'Nadellager, Nadelkranz',
  axial1: 'Axial-Rillenkugellager, Axial-Rollenlager',
  axial2: 'Axial-Rillenkugellager, zweiseitig wirkend',
  axialpendel: 'Axial-Pendelrollenlager',
  axialkug2: 'Axial-Rillenkugellager mit kugeligen Gehäusescheiben, zweiseitig wirkend',
};

/** Anzahl Reihen von Wälzelementen (= Anzahl kurze Striche). */
export const SB_REIHEN: Record<Sb, number> = {
  allg: 0, rille1: 1, rille2: 2, pendel1: 1, pendel2: 2, schraeg1: 1, schraeg2: 2,
  nadel1: 1, nadel2: 2, axial1: 1, axial2: 2, axialpendel: 1, axialkug2: 2,
};

/** Woran man das Sinnbild erkennt. */
export const SB_MERK: Record<Sb, string> = {
  allg: 'Quadrat mit freistehendem, aufrechtem Kreuz',
  rille1: 'lange gerade Linie waagrecht, ein kurzer Strich, Umriss fast quadratisch',
  rille2: 'lange gerade Linie waagrecht, zwei kurze Striche',
  pendel1: 'lange gebogene Linie, ein kurzer Strich: Lager kann sich einstellen',
  pendel2: 'lange gebogene Linie mit zwei kurzen Strichen: zwei Reihen, einstellbar',
  schraeg1: 'lange gerade Linie schräg: die Kraft geht schräg durchs Lager',
  schraeg2: 'zwei schräge Linien als flaches V, je ein kurzer Strich',
  nadel1: 'Umriss flach und breit: kleine Bauhöhe',
  nadel2: 'flacher, breiter Umriss mit zwei kurzen Strichen',
  axial1: 'lange gerade Linie senkrecht: Kraft längs zur Welle',
  axial2: 'zwei senkrechte Linien: zweiseitig wirkend',
  axialpendel: 'lange gebogene Linie von unten links nach oben rechts: axial und einstellbar',
  axialkug2: 'zwei senkrechte Linien, aussen je ein Bogen: kugelige Gehäusescheiben',
};

const ST = { stroke: C.INK, 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' };

/** Bezier-Punkt und Normale auf einer quadratischen Kurve p0-p1-p2 bei t. */
function qpt(p0: number[], p1: number[], p2: number[], t: number) {
  const u = 1 - t;
  const x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0];
  const y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1];
  const dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  const l = Math.hypot(dx, dy);
  return { x, y, nx: -dy / l, ny: dx / l };
}

/** Umrissbreite und -höhe je Sinnbild (Faktor auf k). */
const UMRISS = (a: Sb): [number, number] =>
  a === 'nadel1' || a === 'nadel2' ? [110, 34] : a === 'schraeg2' || a === 'axial2' || a === 'axialkug2' ? [100, 60] : [70, 60];

/** Zeichnet ein Sinnbild. cx = Mitte, top = Oberkante, k = Massstab. Gibt die Unterkante zurück. */
export function sinnbild(s: S, a: Sb, cx: number, top: number, k: number, o: { kreuzBeruehrt?: boolean; falsch?: 'gerade' | 'einStrich' | 'waagrecht' } = {}): number {
  const [w0, h0] = UMRISS(a);
  const W = w0 * k, H = h0 * k, D = 36 * k;
  const xl = cx - W / 2, xr = cx + W / 2;
  const g = el('g', {});
  s.append(g);
  const seg = (x1: number, y1: number, x2: number, y2: number) => g.append(el('line', { x1, y1, x2, y2, ...ST }));
  const kurz = (x: number, y: number, nx = 0, ny = 1, h = (a.startsWith('nadel') ? 8 : 11) * k) => seg(x - nx * h, y - ny * h, x + nx * h, y + ny * h);
  // Umriss: Rechteck, Seiten laufen nach unten weiter (offen)
  g.append(el('path', { d: `M${xl},${top + H + D} L${xl},${top} L${xr},${top} L${xr},${top + H + D} M${xl},${top + H} L${xr},${top + H}`, ...ST, 'stroke-width': 2 }));
  const L = 0.38 * W;
  const ym = top + (a.startsWith('nadel') ? 0.5 : 0.42) * H;
  const quer = (y: number, xs: number[]) => { seg(cx - L, y, cx + L, y); xs.forEach((x) => kurz(x, y)); };
  const senk = (x: number) => { seg(x, top + 0.12 * H, x, top + 0.86 * H); kurz(x, top + 0.49 * H, 1, 0); };
  const bogen = (p0: number[], p1: number[], p2: number[], ts: number[]) => {
    g.append(el('path', { d: `M${p0[0]},${p0[1]} Q${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`, ...ST }));
    ts.forEach((t) => { const q = qpt(p0, p1, p2, t); kurz(q.x, q.y, q.nx, q.ny); });
  };
  switch (a) {
    case 'allg': {
      const c = o.kreuzBeruehrt ? W / 2 : 0.27 * W, yc = top + H / 2;
      seg(cx - c, yc, cx + c, yc);
      seg(cx, yc - (o.kreuzBeruehrt ? H / 2 : c), cx, yc + (o.kreuzBeruehrt ? H / 2 : c));
      break;
    }
    case 'rille1': case 'nadel1':
      quer(ym, [cx]); break;
    case 'rille2': case 'nadel2':
      if (o.falsch === 'einStrich') { quer(ym, [cx]); break; }
      quer(ym, [cx - 0.15 * W, cx + 0.15 * W]); break;
    case 'pendel1': case 'pendel2': {
      const p0 = [cx - L, ym + 9 * k], p1 = [cx, ym - 13 * k], p2 = [cx + L, ym + 9 * k];
      const ts = a === 'pendel1' ? [0.5] : [0.3, 0.7];
      if (o.falsch === 'gerade') { quer(ym, a === 'pendel1' ? [cx] : [cx - 0.15 * W, cx + 0.15 * W]); break; }
      bogen(p0, p1, p2, ts); break;
    }
    case 'schraeg1': {
      const w = (30 * Math.PI) / 180, c = Math.cos(w), sn = Math.sin(w);
      seg(cx - L * c, ym + 4 * k + L * sn, cx + L * c, ym + 4 * k - L * sn);
      kurz(cx, ym + 4 * k, sn, c); break;
    }
    case 'schraeg2': {
      const p1 = [cx - 0.42 * W, top + 0.14 * H], p0 = [cx, top + 0.42 * H], p2 = [cx + 0.42 * W, top + 0.14 * H];
      seg(p1[0], p1[1], p0[0], p0[1]); seg(p0[0], p0[1], p2[0], p2[1]);
      for (const p of [p1, p2]) {
        const dx = p0[0] - p[0], dy = p0[1] - p[1], l = Math.hypot(dx, dy);
        kurz((p[0] + p0[0]) / 2, (p[1] + p0[1]) / 2, -dy / l, dx / l);
      }
      break;
    }
    case 'axial1':
      if (o.falsch === 'waagrecht') { quer(ym, [cx]); break; }
      senk(cx); break;
    case 'axial2': senk(cx - 0.2 * W); senk(cx + 0.2 * W); break;
    case 'axialkug2': {
      senk(cx - 0.18 * W); senk(cx + 0.18 * W);
      for (const sg of [-1, 1]) {
        const x0 = cx + sg * 0.32 * W;
        g.append(el('path', { d: `M${x0},${top + 0.14 * H} Q${x0 + sg * 0.14 * W},${top + 0.45 * H} ${x0},${top + 0.82 * H}`, ...ST }));
      }
      break;
    }
    case 'axialpendel':
      bogen([cx - 0.36 * W, top + 0.88 * H], [cx - 0.3 * W, top + 0.14 * H], [cx + 0.38 * W, top + 0.12 * H], [0.5]); break;
  }
  return top + H + D;
}

/** Ein Sinnbild gross. */
export function sinnbildGross(a: Sb, o: { kreuzBeruehrt?: boolean; falsch?: 'gerade' | 'einStrich' | 'waagrecht' } = {}): S {
  const k = a.startsWith('nadel') ? 2.6 : a === 'schraeg2' || a === 'axial2' || a === 'axialkug2' ? 2.4 : 2.6;
  const H = UMRISS(a)[1] * k + 36 * k;
  const s = blatt(Math.round(H + 50), 'Sinnbild eines Wälzlagers');
  sinnbild(s, a, 320, 25, k, o);
  return s;
}

/** Vier Sinnbilder A bis D, 2 × 2 (gross genug fürs Handy). */
export function sinnbildTafel(arten: Sb[]): S {
  const s = blatt(470, 'Vier Sinnbilder A bis D');
  arten.forEach((a, i) => {
    const x = 170 + (i % 2) * 300, top = 20 + Math.floor(i / 2) * 230;
    const k = a.startsWith('nadel') ? 1.75 : a === 'schraeg2' || a === 'axial2' || a === 'axialkug2' ? 1.9 : 2.1;
    sinnbild(s, a, x, top, k);
    txt(s, x - 135, top + 40, 'ABCD'[i], { 'text-anchor': 'middle', 'font-size': 34, 'font-weight': 700, fill: C.L });
  });
  return s;
}

export type Element = 'gerade' | 'gebogen' | 'kurz' | 'kreis';
export const ELEMENT_NAME: Record<Element, string> = {
  gerade: 'Lange, gerade Linie',
  gebogen: 'Lange, gebogene Linie',
  kurz: 'Kurze, gerade Linie',
  kreis: 'Kreis',
};
/** Erläuterung genau nach Buch (gekürzt, alle gleich lang). */
export const ELEMENT_SINN: Record<Element, string> = {
  gerade: 'Achse des Wälzelements bei Lagern ohne Einstellmöglichkeit',
  gebogen: 'Achse des Wälzelements bei Lagern mit Einstellmöglichkeit',
  kurz: 'Lage und Anzahl der Reihen von Wälzelementen',
  kreis: 'Wälzelement, rechtwinklig zu seiner Achse gezeichnet',
};

/** Ein Element der detailliert vereinfachten Darstellung, gross. */
export function elementBild(e: Element): S {
  const s = blatt(200, 'Element eines Sinnbilds');
  const st = { ...ST, 'stroke-width': 4 };
  if (e === 'gerade') s.append(el('line', { x1: 170, y1: 100, x2: 470, y2: 100, ...st }));
  if (e === 'gebogen') s.append(el('path', { d: 'M170,135 Q320,35 470,135', ...st }));
  if (e === 'kurz') s.append(el('line', { x1: 320, y1: 55, x2: 320, y2: 145, ...st }));
  if (e === 'kreis') s.append(el('circle', { cx: 320, cy: 100, r: 50, ...st }));
  return s;
}

/** Wälzlager rechtwinklig zur Wälzkörperachse (Vorderansicht) mit einem Wälzkörper als Kreis. */
export function vorderansicht(): S {
  const s = blatt(330, 'Wälzlager in der Vorderansicht');
  const cx = 320, cy = 165;
  s.append(el('circle', { cx, cy, r: 140, ...ST, 'stroke-width': 2.4 }));
  s.append(el('circle', { cx, cy, r: 82, ...ST, 'stroke-width': 2.4 }));
  s.append(el('circle', { cx, cy, r: 111, fill: 'none', stroke: C.GRAU, 'stroke-width': 1.2, 'stroke-dasharray': strichpunkt(2 * Math.PI * 111, { zu: true }) }));
  mittellinie(s, cx - 160, cy, cx + 160, cy);
  mittellinie(s, cx, cy - 160, cx, cy + 160);
  const w = (-50 * Math.PI) / 180, x = cx + 111 * Math.cos(w), y = cy + 111 * Math.sin(w);
  s.append(el('circle', { cx: x, cy: y, r: 16, ...ST, 'stroke-width': 2.6 }));
  line(s, x - 12, y + 12, x + 12, y - 12, { 'stroke-width': 2.2 });
  // Hinweispfeil
  line(s, x + 20, y - 12, x + 110, y - 34, { stroke: C.L, 'stroke-width': 2 });
  txt(s, x + 116, y - 24, '?', { 'font-size': 28, 'font-weight': 700, fill: C.L });
  return s;
}

// ======================= Eignungstabelle S. 280 =======================
/** Eignungsstufe 0 bis 4: ○ … ● (Kreis von oben im Uhrzeigersinn gefüllt). */
export type Stufe = 0 | 1 | 2 | 3 | 4;
export const SPALTEN = ['Radialbelastung', 'Axialbelastung', 'hohe Drehzahl', 'hohe Belastbarkeit', 'geräuscharmer Lauf'] as const;

export interface Zeile {
  id: string;
  name: string;
  kurz: string[]; // Name in 1–2 Zeilen fürs Bild
  kugel: boolean;
  d: [number, number]; // Innen-Ø von … bis in mm
  e: [Stufe, Stufe, Stufe, Stufe, Stufe];
  anw: string;
  /** Fussnoten 2) und 3) im Buch, je Spalte (null = keine). */
  fn?: (2 | 3 | null)[];
}
/** Werte genau aus dem Tabellenbuch S. 280 «Eigenschaften von Wälzlagern». */
export const TABELLE: Zeile[] = [
  { id: 'rille', name: 'Rillenkugellager', kurz: ['Rillenkugel-', 'lager'], kugel: true, d: [1.5, 600], e: [3, 2, 4, 2, 4], anw: 'Universallager im Maschinen- und Fahrzeugbau' },
  { id: 'pendelkugel', name: 'Pendelkugellager', kurz: ['Pendelkugel-', 'lager'], kugel: true, d: [5, 120], e: [3, 1, 3, 1, 1], anw: 'Ausgleich bei Fluchtungsfehlern' },
  { id: 'schraeg1', name: 'Schrägkugellager einreihig', kurz: ['Schrägkugel-', 'lager einr.'], kugel: true, d: [10, 170], e: [3, 3, 4, 3, 3], fn: [null, null, 2, 3, null], anw: 'werden nur paarweise verwendet, grosse Kräfte, Fahrzeugbau' },
  { id: 'schraeg2', name: 'Schrägkugellager zweireihig', kurz: ['Schrägkugel-', 'lager zweir.'], kugel: true, d: [10, 110], e: [3, 3, 2, 3, 1], anw: 'grosse Kräfte, Fahrzeugbau, bei geringem Platzbedarf' },
  { id: 'axialrille', name: 'Axial-Rillenkugellager', kurz: ['Axial-Rillen-', 'kugellager'], kugel: true, d: [8, 360], e: [0, 3, 2, 2, 1], anw: 'Aufnahme sehr hoher Axialkräfte, Bohrspindeln, Reitstockspitzen' },
  { id: 'vierpunkt', name: 'Vierpunktlager', kurz: ['Vierpunkt-', 'lager'], kugel: true, d: [20, 240], e: [1, 3, 1, 2, 1], anw: 'bei geringstem Platzbedarf, Spindellagerungen, Räder- und Rollenlagerung' },
  { id: 'zylN', name: 'Zylinderrollenlager (Form N)', kurz: ['Zylinderrollen-', 'lager Form N'], kugel: false, d: [17, 240], e: [4, 0, 4, 3, 2], anw: 'Aufnahme sehr grosser radialer Kräfte, Walzenlagerungen, Getriebe' },
  { id: 'zylNUP', name: 'Zylinderrollenlager (Form NUP)', kurz: ['Zylinderrollen-', 'lager Form NUP'], kugel: false, d: [15, 240], e: [4, 2, 3, 3, 1], anw: 'wie Form N, zusätzlich durch Bordscheibe Aufnahme von Axialkräften' },
  { id: 'nadel', name: 'Nadellager', kurz: ['Nadellager'], kugel: false, d: [90, 360], e: [4, 0, 1, 4, 2], anw: 'hohe Tragfähigkeit bei geringem Einbauraum' },
  { id: 'kegel', name: 'Kegelrollenlager', kurz: ['Kegelrollen-', 'lager'], kugel: false, d: [15, 360], e: [4, 4, 2, 4, 1], fn: [null, null, 2, 3, null], anw: 'in der Regel paarweiser Einbau, Radlager bei Kfz, Spindellager' },
  { id: 'axialzyl', name: 'Axial-Zylinderrollenlager', kurz: ['Axial-Zylinder-', 'rollenlager'], kugel: false, d: [15, 600], e: [0, 4, 1, 3, 0], anw: 'steife Lagerung bei geringem axialen Platzbedarf, hohe Reibung' },
  { id: 'axialpendel', name: 'Axial-Pendelrollenlager', kurz: ['Axial-Pendel-', 'rollenlager'], kugel: false, d: [60, 1060], e: [1, 4, 1, 3, 0], anw: 'winkelbewegliches Drucklager, Spurlager bei Kränen' },
];
export const ZEILE = (id: string) => TABELLE.find((z) => z.id === id)!;
/** Wörter der Eignungsstufen (TB S. 280, ◔ und ○ geklärt 11.12. mit TB-PDF S. 272). */
export const STUFE_WORT: Record<Stufe, string> = { 4: 'sehr gut', 3: 'gut', 2: 'normal', 1: 'eingeschränkt', 0: 'nicht geeignet' };
/** Fussnoten der Tabelle (TB S. 280). */
export const FUSSNOTE: Record<2 | 3, string> = { 2: 'verminderte Eignung bei paarweisem Einbau', 3: 'bei paarweisem Einbau' };

/** Kreis für eine Eignungsstufe. */
export function eignungKreis(s: S, x: number, y: number, st: Stufe, r = 12) {
  s.append(el('circle', { cx: x, cy: y, r, fill: st === 4 ? C.INK : '#fff', stroke: C.INK, 'stroke-width': 1.8 }));
  if (st > 0 && st < 4) {
    const w = (st * Math.PI) / 2, ex = x + r * Math.sin(w), ey = y - r * Math.cos(w);
    s.append(el('path', { d: `M${x},${y} L${x},${y - r} A${r},${r} 0 ${st > 2 ? 1 : 0} 1 ${ex.toFixed(2)},${ey.toFixed(2)} Z`, fill: C.INK }));
  }
}

/** Auszug aus der Eignungstabelle, hochkant fürs Handy: Eigenschaften untereinander, Lager nebeneinander (1–2). null = Feld leer. mark = Zeile hervorheben. */
export function eignungTabelle(zeilen: { name: string[]; e: (Stufe | null)[]; fn?: (2 | 3 | null)[] }[], o: { mark?: number; legende?: boolean } = {}): S {
  const x0 = 10, xn = zeilen.length === 1 ? 400 : 300, cw = (630 - xn) / zeilen.length;
  const kopf = 70, zh = 50, y0 = 8;
  const yb = y0 + kopf + SPALTEN.length * zh;
  const fns = [...new Set(zeilen.flatMap((z) => (z.fn ?? []).filter((x): x is 2 | 3 => x !== null)))].sort();
  const s = blatt(yb + (o.legende ? 100 : 12) + fns.length * 32, 'Auszug aus der Tabelle Eigenschaften von Wälzlagern');
  s.append(el('rect', { x: x0, y: y0, width: 620, height: kopf, fill: '#eef1f5' }));
  if (o.mark !== undefined) s.append(el('rect', { x: x0, y: y0 + kopf + o.mark * zh, width: 620, height: zh, fill: '#e3edf9' }));
  txt(s, x0 + 10, y0 + 44, 'Eigenschaft', { 'font-size': 22, 'font-weight': 600 });
  zeilen.forEach((z, i) => {
    const xm = xn + i * cw + cw / 2;
    z.name.forEach((n, j) => txt(s, xm, y0 + (z.name.length === 1 ? 44 : 30 + j * 26), n, { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 600 }));
    z.e.forEach((st, j) => {
      if (st === null) return;
      eignungKreis(s, xm, y0 + kopf + j * zh + zh / 2, st, 15);
      const n = z.fn?.[j];
      if (n) txt(s, xm + 19, y0 + kopf + j * zh + zh / 2 - 3, `${n})`, { 'font-size': 18 });
    });
  });
  SPALTEN.forEach((n, j) => {
    const y = y0 + kopf + j * zh;
    line(s, x0, y, 630, y, { 'stroke-width': 1.4 });
    txt(s, x0 + 10, y + 33, n, { 'font-size': 22 });
  });
  line(s, x0, yb, 630, yb, { 'stroke-width': 1.4 });
  for (let i = 0; i <= zeilen.length; i++) line(s, xn + i * cw, y0, xn + i * cw, yb, { 'stroke-width': 1 });
  let yl = yb;
  if (o.legende) {
    ([4, 3, 2, 1, 0] as Stufe[]).forEach((st, i) => {
      const x = 32 + (i % 3) * 205, y = yb + 30 + Math.floor(i / 3) * 42;
      eignungKreis(s, x, y, st, 13);
      txt(s, x + 22, y + 8, STUFE_WORT[st], { 'font-size': 22 });
    });
    yl = yb + 84;
  }
  fns.forEach((n, i) => txt(s, x0 + 10, yl + 26 + i * 32, `${n}) ${FUSSNOTE[n]}`, { 'font-size': 20 }));
  return s;
}

/** Welle mit Lagersitz und Durchmesser d (blau). */
export function wellenSitz(d: number): S {
  const s = blatt(230, 'Welle mit Lagersitz');
  const cy = 115, r = 55;
  s.append(el('rect', { x: 90, y: cy - r, width: 330, height: 2 * r, fill: '#dfe5ec', stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: 420, y: cy - 40, width: 130, height: 80, fill: '#dfe5ec', stroke: C.INK, 'stroke-width': 2 }));
  // Lagersitz markiert
  s.append(el('rect', { x: 300, y: cy - r - 22, width: 70, height: 22, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }));
  s.append(el('rect', { x: 300, y: cy + r, width: 70, height: 22, fill: '#fff', stroke: C.INK, 'stroke-width': 1.6, 'stroke-dasharray': '6 4' }));
  txt(s, 335, cy - r - 30, 'Lager ?', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 600 });
  mittellinie(s, 70, cy, 570, cy);
  // Mass d
  const xm = 200;
  const mk = { stroke: C.L, 'stroke-width': 2, 'marker-end': `url(#${s.getAttribute('data-mid')}L)` };
  line(s, xm, cy, xm, cy - r + 1, mk);
  line(s, xm, cy, xm, cy + r - 1, mk);
  txt(s, xm + 10, cy - 8, `Ø${String(d).replace('.', ',')}`, { 'font-size': 20, 'font-weight': 600, fill: C.L });
  return s;
}
