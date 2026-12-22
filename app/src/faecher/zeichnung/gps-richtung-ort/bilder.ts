// Bilder für das Kapitel «Richtung und Ort mit Bezugssystem» (GPS-Paket G6, 22.12.2026). Eigene Motive.
// Referenzen (privat): K0884 (s074-2), K0888 (s076-1), K0901 (s082-2), K0906 (s085-1), K0907/K0908 (s086-1…2),
// K0922 (s095-1), K0927 (s099-1); Normen-Auszug S. 139–142 (Tab. 139/1, 140/1, 141/1).
import { C, blatt, el, ref, strichpunkt, txt } from '../../../core/draw/svg';
import { bezug, hinweislinie, indikator, indikatorBreite, tedMass } from '../../../core/draw/gps';
import { z, type GtZeile, type Ort } from '../../../core/gps';
import { Zeichnung } from '../gps-werkstatt/bilder';

type S = SVGSVGElement;
type P2 = [number, number];
const BREIT = 2.4;
const FUELL = '#eef2f7';
const ZONE = '#fde7d9';

const poly = (s: SVGElement, p: number[][], o: Record<string, string | number> = {}) =>
  s.append(el('polygon', { points: p.map((q) => q.join(',')).join(' '), fill: FUELL, stroke: C.INK, 'stroke-width': BREIT, 'stroke-linejoin': 'round', ...o }));
const linie = (s: SVGElement, a: number[], b: number[], o: Record<string, string | number> = {}) =>
  s.append(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.INK, 'stroke-width': 1, ...o }));
const mitte = (s: SVGElement, a: number[], b: number[], farbe: string = C.GRAU, w = 1) =>
  linie(s, a, b, { stroke: farbe, 'stroke-width': w, 'stroke-dasharray': strichpunkt(Math.hypot(b[0] - a[0], b[1] - a[1])) });
const pfad = (s: SVGElement, d: string, o: Record<string, string | number> = {}) => s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': BREIT, ...o }));
const massL = (s: S, a: number[], b: number[], farbe: string = C.INK) =>
  linie(s, a, b, { stroke: farbe, 'marker-start': ref(s, farbe === C.L ? 'L' : 'D'), 'marker-end': ref(s, farbe === C.L ? 'L' : 'D') });

// ---------- ro1: Gelenkbock mit zwei Bohrungen (Vollschnitt) ----------
export function gelenkbock(zeilen?: GtZeile[]): S {
  const d = new Zeichnung(98, 'Gelenkbock mit zwei Bohrungen im Schnitt');
  d.teil([[28, 28], [108, 28], [108, 80], [28, 80]]);
  // weisse Bohrungen: die Kanten an den Enden bleiben sichtbar
  d.s.append(el('rect', { x: 112, y: 112, width: 320, height: 208, fill: '#fff', stroke: C.INK, 'stroke-width': BREIT }));
  d.schnitt([[28, 28], [108, 28], [108, 36], [28, 36]]);
  d.schnitt([[28, 46], [108, 46], [108, 56], [28, 56]]);
  d.schnitt([[28, 70], [108, 70], [108, 80], [28, 80]]);
  d.mitte(24, 41, 112, 41);
  d.mitte(24, 63, 112, 63);
  d.markiere(26, 41, 110, 41, true);
  d.hilf(109, 36, 118, 36); d.hilf(109, 46, 118, 46);
  d.mass(116, 36, 116, 46, '');
  txt(d.s, 480, 170, '⌀12', { 'font-size': 17, fill: C.L });
  d.hilf(27, 56, 18, 56); d.hilf(27, 70, 18, 70);
  d.mass(20, 56, 20, 70, '⌀16');
  d.bezug(20, 70, 'A', 'down', 6);
  d.bezug(80, 80, 'B', 'down', 10);
  if (zeilen) d.rahmen(122, 8, zeilen, [[[116, 0], [116, 36]]]);
  return d.s;
}

// ---------- ro2: Platte in der Draufsicht, schräge Stirnfläche ----------
/** Draufsicht: Stirnfläche vorne (unten im Bild) schief, stark übertrieben. */
export function platteDraufsicht(o: { b: number }): S {
  const s = blatt(400, 'Platte in der Draufsicht, Stirnfläche schief');
  const x0 = 120, x1 = 460, y0 = 80, yl = 250, yr = 276;
  poly(s, [[x0, y0], [x1, y0], [x1, yr], [x0, yl]]);
  linie(s, [x0, yl], [x1, yr], { stroke: C.V, 'stroke-width': 6, 'stroke-opacity': 0.75, 'stroke-linecap': 'round' });
  linie(s, [x0, yl], [x1 + 40, yl], { stroke: C.GRAU, 'stroke-width': 1.2, 'stroke-dasharray': '7 5' });
  // Abweichung zwischen idealer und wirklicher Kante
  txt(s, x1 + 12, yl + 21, '?', { 'font-size': 21, fill: C.V, 'font-weight': 700 });
  s.append(el('circle', { cx: 230, cy: 160, r: 26, fill: '#fff', stroke: C.INK, 'stroke-width': BREIT }));
  mitte(s, [194, 160], [266, 160]); mitte(s, [230, 124], [230, 196]);
  bezug(s, x1, 150, 'B', 'right', 16);
  linie(s, [x0, yl + 6], [x0, 326]); linie(s, [x1, yr + 6], [x1, 326]);
  massL(s, [x0, 318], [x1, 318]);
  txt(s, (x0 + x1) / 2, 311, String(o.b), { 'font-size': 18, 'text-anchor': 'middle', fill: C.L });
  txt(s, 120, 60, 'Draufsicht (Schiefe stark übertrieben)', { 'font-size': 17, fill: C.GRAU });
  txt(s, 120, 372, 'A = Unterseite (Auflagefläche)', { 'font-size': 17, fill: C.GRAU });
  return s;
}

/** Lösung zu ro2: links Zone nur zu A (dreht mit), rechts Zone zu A|B (Richtung fest). */
export function zonenDrehung(t: string, gut: boolean): S {
  const s = blatt(540, 'Zone nur zu A und Zone zu A und B');
  const teil = (y0: number, fest: boolean) => {
    const x0 = 60, x1 = 330, yl = y0 + 95, yr = yl + 26, w = 9;
    const eng = fest && gut;
    const yR = eng ? yl + 5 : yr;
    poly(s, [[x0, y0 + 20], [x1, y0 + 20], [x1, yR], [x0, yl]]);
    const zl = yl - w, zr = (fest ? yl : yr) - w;
    const p: number[][] = [[x0 - 24, zl - (fest ? 0 : 2)], [x1 + 24, zr + (fest ? 0 : 2)], [x1 + 24, zr + 2 * w + (fest ? 0 : 2)], [x0 - 24, zl + 2 * w - (fest ? 0 : 2)]];
    poly(s, p, { fill: ZONE, 'fill-opacity': 0.85, stroke: C.V, 'stroke-width': 1.4 });
    linie(s, [x0, yl], [x1, yR], { 'stroke-width': 3 });
    if (fest) bezug(s, x1, y0 + 50, 'B', 'right', 10);
    indikator(s, 420, y0 + 20, [z('rechtwinkligkeit', t, fest ? ['A', 'B'] : ['A'])]);
    (fest
      ? ['Zone steht fest,', 'rechtwinklig zu B:', gut ? 'Fläche liegt drin.' : 'Fläche ragt heraus.']
      : ['Zone darf mitdrehen', '(um die Senkrechte', 'zu A): gut.']
    ).forEach((q, i) => txt(s, 420, y0 + 80 + i * 24, q, { 'font-size': 18 }));
  };
  teil(20, false);
  teil(270, true);
  txt(s, 60, 500, `Orange = Toleranzzone, Abstand ${t} (Draufsicht)`, { 'font-size': 17, fill: C.GRAU });
  return s;
}

// ---------- ro3: Keilstück mit theoretisch genauem Winkel ----------
export function keilstueck(o: { w: number; L: number; t: string; zone?: string }): S {
  const s = blatt(390, 'Keilstück mit Neigungswinkel');
  const x0 = 110, yb = 280, l = 290, a = (o.w * Math.PI) / 180;
  const cx = x0 + l * Math.cos(a), cy = yb - l * Math.sin(a);
  const u: P2 = [Math.cos(a), -Math.sin(a)], n: P2 = [-Math.sin(a), -Math.cos(a)]; // längs, nach aussen
  const auf = (k: number, q = 0): P2 => [x0 + u[0] * k + n[0] * q, yb + u[1] * k + n[1] * q];
  poly(s, [[x0, yb], [530, yb], [530, cy], [cx, cy]]);
  if (o.zone) poly(s, [auf(-14, 9), auf(l + 14, 9), auf(l + 14, -9), auf(-14, -9)], { fill: ZONE, 'fill-opacity': 0.8, stroke: C.V, 'stroke-width': 1.4 });
  linie(s, auf(0), auf(l), { stroke: C.V, 'stroke-width': 6, 'stroke-opacity': 0.75, 'stroke-linecap': 'round' });
  // Winkel als TED
  const r = 200;
  pfad(s, `M${x0 + r},${yb} A${r} ${r} 0 0 0 ${x0 + r * Math.cos(a)},${yb - r * Math.sin(a)}`, { 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  tedMass(s, x0 + r * Math.cos(a / 2) + 34, yb - r * Math.sin(a / 2) + 6, `${o.w}°`);
  // Länge der Fläche, Masslinie aussen parallel zur Schräge
  linie(s, auf(0, 5), auf(0, 42)); linie(s, auf(l, 5), auf(l, 42));
  massL(s, auf(0, 34), auf(l, 34));
  const [tx, ty] = auf(l * 0.4, 41);
  txt(s, tx, ty, `L = ${o.L}`, { 'font-size': 18, 'text-anchor': 'middle', fill: C.L, transform: `rotate(${-o.w} ${tx} ${ty})` });
  bezug(s, 440, yb, 'A', 'down', 16);
  // Hinweislinie auf die Verlängerung der Fläche (dünne Linie über die obere Kante hinaus)
  linie(s, auf(l + 3), auf(l + 72));
  const ziel = auf(l + 48), iy = 24;
  const k = (ziel[1] - (iy + 15)) / -n[1];
  const knie: P2 = [ziel[0] + n[0] * k, iy + 15];
  const zl = [z('neigung', o.t, ['A'])];
  const ix = Math.max(knie[0] + 24, 440);
  hinweislinie(s, [[ix, iy + 15], knie, ziel]);
  indikator(s, ix, iy, zl);
  if (o.zone) txt(s, 110, 372, `Orange = Zone, Abstand ${o.zone}, unter ${o.w}° zu A`, { 'font-size': 18, fill: C.V });
  return s;
}

// ---------- ro4: schräge Bohrung (Vollschnitt) ----------
const SB = { x0: 120, x1: 500, y0: 150, y1: 320, fx: 240, w: 17, s: 34 };
/** Einheitsvektoren und Punkte der schrägen Bohrung für den Winkel w (Grad zur Unterseite). */
function schraeg(w: number) {
  const a = (w * Math.PI) / 180;
  const u: P2 = [Math.cos(a), -Math.sin(a)], n: P2 = [Math.sin(a), Math.cos(a)]; // Achse nach oben rechts, quer nach rechts unten
  const lang = (SB.y1 - SB.y0) / Math.sin(a);
  const auf = (k: number, q = 0): P2 => [SB.fx + u[0] * k + n[0] * q, SB.y1 + u[1] * k + n[1] * q];
  return { a, u, n, lang, auf, halb: SB.w / Math.sin(a), oben: SB.fx + lang * Math.cos(a) };
}
export function schraegBohrung(w: number, d: number): S {
  const s = blatt(410, 'Block mit schräger Bohrung im Schnitt');
  const { a, lang, auf, halb, oben } = schraeg(w);
  const { x0, x1, y0, y1, fx } = SB;
  const hat = ref(s, 'hat');
  poly(s, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { fill: '#fff' });
  poly(s, [[x0, y0], [oben - halb, y0], [fx - halb, y1], [x0, y1]], { fill: hat });
  poly(s, [[oben + halb, y0], [x1, y0], [x1, y1], [fx + halb, y1]], { fill: hat });
  mitte(s, auf(-24), auf(lang + 56));
  mitte(s, auf(-10), auf(lang + 12), C.V, 2.6);
  // Durchmessermass quer zur Achse, oberhalb des Teils
  const k = lang + SB.s;
  linie(s, auf(lang + 14, -SB.w), auf(k + 8, -SB.w)); linie(s, auf(lang - 6 + 14, SB.w), auf(k + 8, SB.w));
  const r = auf(k, SB.w), aus = auf(k, SB.w + 22);
  massL(s, auf(k, -SB.w), r);
  linie(s, r, aus);
  linie(s, aus, [aus[0] + 44, aus[1]]);
  txt(s, aus[0] + 6, aus[1] - 6, `⌀${d}`, { 'font-size': 18, fill: C.L });
  // Winkel (TED) zwischen Achse und Unterseite
  const R = 105;
  pfad(s, `M${fx + R},${y1} A${R} ${R} 0 0 0 ${fx + R * Math.cos(a)},${y1 - R * Math.sin(a)}`, { 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
  tedMass(s, fx + R * Math.cos(a / 2) + 14, y1 - R * Math.sin(a / 2), `${w}°`);
  return s;
}
export const SB_RAHMEN: P2 = [40, 28];
export function sbOrte(w: number): { pfeil: Ort[]; a: Ort[]; b: Ort[] } {
  const { auf, lang } = schraeg(w);
  const [mx, my] = auf(lang + SB.s, -SB.w);
  const [wx, wy] = auf(lang * 0.62, -SB.w);
  return {
    pfeil: [
      { id: 'oben', x: 170, y: SB.y0, dir: 'up', msg: 'Das ist die Oberseite des Blocks, eine Fläche. Toleriert ist die Achse der Bohrung.' },
      { id: 'mass', x: mx, y: my, dir: 'left' },
      { id: 'wand', x: wx, y: wy, dir: 'left', msg: 'So zeigt der Pfeil auf die Wand der Bohrung. Für die Achse gehört er in Verlängerung der Masslinie.' },
    ],
    a: [
      { id: 'rechts', x: SB.x1, y: 270, dir: 'right', msg: 'Das ist die rechte Seitenfläche. Der Primärbezug A ist die Unterseite.' },
      { id: 'unten', x: 420, y: SB.y1, dir: 'down' },
      { id: 'oben', x: 460, y: SB.y0, dir: 'up', msg: 'Das ist die Oberseite. Der Winkel wird zur Unterseite gemessen.' },
    ],
    b: [
      { id: 'links', x: SB.x0, y: 250, dir: 'left', msg: 'Das ist die linke Seitenfläche. Im Text steht die rechte.' },
      { id: 'unten', x: 160, y: SB.y1, dir: 'down', msg: 'Das ist die Unterseite, also A.' },
      { id: 'rechts', x: SB.x1, y: 215, dir: 'right' },
    ],
  };
}
/** Zeichnet Hinweislinie und Bezugsdreiecke der schrägen Bohrung. */
export function sbSetzen(g: SVGElement, w: number, zeilen: GtZeile[], p: Ort | null, bs: (Ort | null)[]) {
  const [fx, fy] = SB_RAHMEN, ym = fy + 15, rechts = fx + indikatorBreite(zeilen);
  if (p?.id === 'mass') {
    const { n } = schraeg(w);
    const k = (p.y - ym) / n[1];
    hinweislinie(g, [[rechts, ym], [p.x - n[0] * k, ym], [p.x, p.y]]);
  } else if (p?.id === 'oben') hinweislinie(g, [[p.x, fy + 30], [p.x, p.y]]);
  else if (p) hinweislinie(g, [[rechts, ym], [rechts + 14, ym], [p.x, p.y]]);
  bs.forEach((b, i) => b && bezug(g, b.x, b.y, 'AB'[i], b.dir, 12));
}
export function sbRahmen(s: SVGElement, zeilen: GtZeile[], farbe: string = C.INK) {
  indikator(s, SB_RAHMEN[0], SB_RAHMEN[1], zeilen, farbe);
}

/** Platzhalter, bis der Indikator richtig ausgefüllt ist. */
export function sbRahmenLeer(s: S, zeilen: GtZeile[]) {
  const [x, y] = SB_RAHMEN, w = indikatorBreite(zeilen);
  s.append(el('rect', { x, y, width: w, height: 30, fill: '#fff', stroke: C.GRAU, 'stroke-width': 1.3, 'stroke-dasharray': '5 3' }));
  txt(s, x + w / 2, y + 21, '?', { 'text-anchor': 'middle', fill: C.GRAU, 'font-size': 18 });
}

// ---------- ro5: Toleranzzonen räumlich ----------
export type ZonenArt = 'achseEbene' | 'achseAchse' | 'achseSenkrecht' | 'flaecheSchraeg' | 'flaecheAchse';
/** Schiefe Projektion: x nach rechts, y nach hinten, z nach oben. */
const R3 = (x: number, y: number, zz: number): P2 => [150 + x + y * 0.55, 300 - zz - y * 0.38];
const welligL = (a: P2, b: P2, h: number) => {
  const p: string[] = [];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, q = h * Math.sin(t * 7.5) * (0.5 + 0.5 * t) * Math.min(1, 6 * (1 - t));
    p.push(`${(a[0] + (b[0] - a[0]) * t + nx * q).toFixed(1)},${(a[1] + (b[1] - a[1]) * t + ny * q).toFixed(1)}`);
  }
  return `M${p.join('L')}`;
};
function rohr(s: S, a: P2, b: P2, r: number) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), w = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const g = el('g', { transform: `translate(${a[0]} ${a[1]}) rotate(${w})` });
  g.append(
    el('path', { d: `M0,${-r} L${L},${-r} A${r * 0.4} ${r} 0 0 1 ${L},${r} L0,${r} A${r * 0.4} ${r} 0 0 1 0,${-r}`, fill: ZONE, stroke: C.V, 'stroke-width': 1.8 }),
    el('ellipse', { cx: 0, cy: 0, rx: r * 0.4, ry: r, fill: '#fbd3bb', stroke: C.V, 'stroke-width': 1.8 }),
  );
  s.append(g);
}
export function zone3d(o: { art: ZonenArt; t: string; w: number }): S {
  const s = blatt(390, 'Toleranzzone räumlich');
  const zp = { fill: ZONE, 'fill-opacity': 0.75, stroke: C.V, 'stroke-width': 1.8 };
  const ebeneA = () => {
    poly(s, [R3(0, 0, 0), R3(260, 0, 0), R3(260, 150, 0), R3(0, 150, 0)], { fill: '#f1ecf9', stroke: C.R, 'stroke-width': 1.6, 'stroke-dasharray': '16 4 2 4 2 4' });
    txt(s, 500, 262, 'Bezug A', { 'font-size': 19, fill: C.R });
  };
  const achseA = (a: P2, b: P2, tx: number, ty: number) => {
    linie(s, a, b, { stroke: C.R, 'stroke-width': 2.2, 'stroke-dasharray': '16 4 2 4' });
    txt(s, tx, ty, 'Bezug A (Achse)', { 'font-size': 19, fill: C.R });
  };
  const wert = (x: number, y: number, mitD: boolean) => txt(s, x, y, `${mitD ? '⌀' : ''}${o.t}`, { 'font-size': 21, fill: C.V, 'font-weight': 600 });
  const abstand = (a: P2, b: P2) => linie(s, a, b, { stroke: C.V, 'stroke-width': 1.4, 'marker-start': ref(s, 'V'), 'marker-end': ref(s, 'V') });
  if (o.art === 'achseEbene') {
    ebeneA();
    poly(s, [R3(20, 10, 120), R3(240, 10, 120), R3(240, 130, 120), R3(20, 130, 120)], zp);
    pfad(s, welligL(R3(-10, 70, 148), R3(275, 70, 148), 8), { 'stroke-width': 3 });
    poly(s, [R3(20, 10, 176), R3(240, 10, 176), R3(240, 130, 176), R3(20, 130, 176)], { ...zp, 'fill-opacity': 0.45 });
    const q = R3(8, 10, 120);
    linie(s, [q[0] - 8, q[1]], [q[0] + 12, q[1]], { stroke: C.V }); linie(s, [q[0] - 8, q[1] - 56], [q[0] + 12, q[1] - 56], { stroke: C.V });
    abstand([q[0], q[1]], [q[0], q[1] - 56]);
    wert(q[0] - 58, q[1] - 21, false);
  } else if (o.art === 'achseAchse') {
    achseA(R3(-20, 20, 20), R3(330, 20, 20), 250, 322);
    rohr(s, R3(10, 60, 130), R3(270, 60, 130), 26);
    pfad(s, welligL(R3(10, 60, 130), R3(300, 60, 130), 9), { 'stroke-width': 3 });
    const q = R3(-12, 60, 130);
    linie(s, [q[0] - 8, q[1] - 26], [q[0] + 20, q[1] - 26], { stroke: C.V }); linie(s, [q[0] - 8, q[1] + 26], [q[0] + 20, q[1] + 26], { stroke: C.V });
    abstand([q[0], q[1] - 26], [q[0], q[1] + 26]);
    wert(q[0] - 68, q[1] + 7, true);
  } else if (o.art === 'achseSenkrecht') {
    ebeneA();
    const u = R3(130, 75, 0), ob: P2 = [u[0], u[1] - 190];
    s.append(el('rect', { x: u[0] - 24, y: ob[1], width: 48, height: 190, fill: ZONE, 'fill-opacity': 0.9 }));
    s.append(el('ellipse', { cx: u[0], cy: u[1], rx: 24, ry: 9, fill: ZONE, stroke: C.V, 'stroke-width': 1.8 }));
    linie(s, [u[0] - 24, u[1]], [u[0] - 24, ob[1]], { stroke: C.V, 'stroke-width': 1.8 }); linie(s, [u[0] + 24, u[1]], [u[0] + 24, ob[1]], { stroke: C.V, 'stroke-width': 1.8 });
    s.append(el('ellipse', { cx: u[0], cy: ob[1], rx: 24, ry: 9, fill: '#fbd3bb', stroke: C.V, 'stroke-width': 1.8 }));
    pfad(s, welligL(u, [ob[0], ob[1] - 16], 8), { 'stroke-width': 3 });
    linie(s, [u[0] - 24, ob[1] - 6], [u[0] - 24, ob[1] - 40], { stroke: C.V }); linie(s, [u[0] + 24, ob[1] - 6], [u[0] + 24, ob[1] - 40], { stroke: C.V });
    abstand([u[0] - 24, ob[1] - 32], [u[0] + 24, ob[1] - 32]);
    wert(u[0] + 34, ob[1] - 25, true);
  } else if (o.art === 'flaecheSchraeg') {
    ebeneA();
    // steigt nach links, so liegt die Tiefe quer zur Schräge
    const a = (o.w * Math.PI) / 180, l = 180, d = 34, x = 200;
    const E = (off: number) => {
      const ox = x + Math.sin(a) * off, oz = 14 + Math.cos(a) * off;
      return [R3(ox, 10, oz), R3(ox - l * Math.cos(a), 10, oz + l * Math.sin(a)), R3(ox - l * Math.cos(a), 130, oz + l * Math.sin(a)), R3(ox, 130, oz)];
    };
    const u = E(0), ob = E(d), m = E(d / 2);
    poly(s, u, zp);
    // wirkliche Fläche: unruhiger Umriss
    pfad(s, `${welligL(m[0], m[1], 5)}${welligL(m[1], m[2], 4).replace('M', 'L')}${welligL(m[2], m[3], 5).replace('M', 'L')}Z`, { 'stroke-width': 2.6, fill: '#d6dde6', 'fill-opacity': 0.8 });
    poly(s, ob, { ...zp, 'fill-opacity': 0.4 });
    abstand([u[0][0] + (u[1][0] - u[0][0]) * 1.05, u[0][1] + (u[1][1] - u[0][1]) * 1.05], [ob[0][0] + (ob[1][0] - ob[0][0]) * 1.05, ob[0][1] + (ob[1][1] - ob[0][1]) * 1.05]);
    wert(ob[1][0] - 60, ob[1][1] + 6, false);
    // Winkel an der vorderen Kante
    const f = R3(x + 14 / Math.tan(a), 10, 0), rr = 110;
    linie(s, f, u[0], { stroke: C.INK }); linie(s, f, [f[0] - 160, f[1]]);
    pfad(s, `M${f[0] - rr},${f[1]} A${rr} ${rr} 0 0 1 ${f[0] - rr * Math.cos(a)},${f[1] - rr * Math.sin(a)}`, { 'stroke-width': 1, 'marker-start': ref(s, 'D'), 'marker-end': ref(s, 'D') });
    tedMass(s, f[0] - rr * Math.cos(a / 2) - 26, f[1] - rr * Math.sin(a / 2) + 2, `${o.w}°`);
  } else {
    achseA([90, 210], [560, 210], 410, 240);
    const E = (x: number) => [[x, 130], [x + 70, 60], [x + 70, 290], [x, 360]].map((p) => p as P2);
    poly(s, E(250), zp);
    pfad(s, `M285,150 Q300,110 334,118 Q352,160 340,220 Q330,290 300,290 Q276,240 285,150Z`, { fill: '#d6dde6', 'fill-opacity': 0.85, 'stroke-width': 2.6 });
    poly(s, E(296), { ...zp, 'fill-opacity': 0.4 });
    linie(s, [250, 360], [250, 384], { stroke: C.V }); linie(s, [296, 360], [296, 384], { stroke: C.V });
    abstand([250, 376], [296, 376]);
    wert(306, 383, false);
  }
  return s;
}

// ---------- ro6: Geradheit, zwei Bolzen ----------
export function zweiBolzen(t: string): S {
  const d = new Zeichnung(118, 'Zwei Bolzen mit Geradheit');
  const einer = (y: number, nr: string, achse: boolean) => {
    d.teil([[30, y], [126, y], [126, y + 16], [30, y + 16]]);
    d.mitte(24, y + 8, 132, y + 8);
    d.hilf(127, y, 142, y); d.hilf(127, y + 16, 142, y + 16);
    d.mass(140, y, 140, y + 16, '⌀12');
    d.stelle(14, y + 8, nr);
    const zl = [z('geradheit', t, [], { zone: achse ? '⌀' : '' })];
    if (achse) d.rahmen(100, y - 20, zl, [[[140, 0], [140, y]]]);
    else d.rahmen(76, y - 20, zl, [[[62, 0], [62, y]]]);
  };
  einer(28, '1', false);
  einer(86, '2', true);
  return d.s;
}
/** Lösung: Tonne (Achse gerade) und krummer Bolzen, stark übertrieben. */
export function tonneKrumm(): S {
  const s = blatt(430, 'Tonnenform und krummer Bolzen');
  // Tonne
  linie(s, [70, 68], [570, 68], { stroke: C.V, 'stroke-width': 1.6 }); linie(s, [70, 92], [570, 92], { stroke: C.V, 'stroke-width': 1.6 });
  s.append(el('rect', { x: 70, y: 68, width: 500, height: 24, fill: ZONE }));
  pfad(s, 'M100,92 Q320,44 540,92 L540,150 Q320,198 100,150Z', { fill: FUELL, 'fill-opacity': 0.8 });
  mitte(s, [80, 121], [560, 121], C.V, 2.6);
  txt(s, 70, 40, 'Tonne: Mantellinie krumm, Achse gerade', { 'font-size': 19 });
  // Krumm: Achse mit gleichem Bogen
  s.append(el('rect', { x: 90, y: 307, width: 460, height: 26, fill: ZONE, stroke: C.V, 'stroke-width': 1.6 }));
  pfad(s, 'M110,304 Q320,256 530,304 L530,362 Q320,314 110,362Z', { fill: FUELL, 'fill-opacity': 0.65 });
  pfad(s, 'M110,333 Q320,285 530,333', { stroke: C.V, 'stroke-width': 2.6, 'stroke-dasharray': '16 4 2 4' });
  txt(s, 70, 246, 'Krumm: Mantellinie und Achse krumm', { 'font-size': 19 });
  txt(s, 70, 404, 'Orange = Zone und Achse (stark übertrieben)', { 'font-size': 17, fill: C.GRAU });
  return s;
}

// ---------- ro7: Druckstück mit gewölbter Oberseite ----------
const DS = { x0: 150, x1: 430, yb: 310, yt: 130, r: 260 };
const bogenPfad = (dy: number, dr = 0, ueber = 0) => {
  const m = (DS.x0 + DS.x1) / 2, R = DS.r + dr, my = DS.yt + DS.r - dy, h = (DS.x1 - DS.x0) / 2 + ueber;
  const y = my - Math.sqrt(R * R - h * h);
  return { a: [m - h, y] as P2, b: [m + h, y] as P2, R };
};
export function druckstueck(o: { R: number; H: number; zeilen?: GtZeile[]; zone?: { ist: number; fest: boolean } }): S {
  const s = blatt(400, 'Druckstück mit gewölbter Oberseite');
  const { a, b, R } = bogenPfad(0), { x0, x1, yb, yt } = DS, m = (x0 + x1) / 2;
  pfad(s, `M${x0},${yb} L${a.join(',')} A${R} ${R} 0 0 1 ${b.join(',')} L${x1},${yb}Z`, { fill: FUELL, 'stroke-linejoin': 'round' });
  mitte(s, [m, yt - 16], [m, yb + 12]);
  if (o.zone) {
    const v = o.zone.fest ? 0 : o.zone.ist;
    const i = bogenPfad(v, -11, 6), q = bogenPfad(v, 11, 6);
    pfad(s, `M${q.a.join(',')} A${q.R} ${q.R} 0 0 1 ${q.b.join(',')} L${i.b.join(',')} A${i.R} ${i.R} 0 0 0 ${i.a.join(',')}Z`, { fill: ZONE, stroke: C.V, 'stroke-width': 1.5 });
    pfad(s, `M${a.join(',')} A${R} ${R} 0 0 1 ${b.join(',')}`, { stroke: C.V, 'stroke-width': 1.2, 'stroke-dasharray': '7 4' });
    const w = bogenPfad(o.zone.ist);
    pfad(s, `M${w.a.join(',')} A${w.R} ${w.R} 0 0 1 ${w.b.join(',')}`, { 'stroke-width': 3 });
  } else pfad(s, `M${a.join(',')} A${R} ${R} 0 0 1 ${b.join(',')}`, { stroke: C.V, 'stroke-width': 6, 'stroke-opacity': 0.75 });
  // Radius (TED)
  const w = (-76 * Math.PI) / 180, my = yt + R;
  const px = m + R * Math.cos(w), py = my + R * Math.sin(w);
  const k: P2 = [m + (R - 105) * Math.cos(w), my + (R - 105) * Math.sin(w)];
  linie(s, k, [px, py], { 'marker-end': ref(s, 'D') });
  tedMass(s, k[0], k[1] + 8, `R${o.R}`);
  // Höhe bis zum Scheitel (TED)
  linie(s, [m + 4, yt], [x1 + 58, yt]); linie(s, [x1 + 3, yb], [x1 + 58, yb]);
  massL(s, [x1 + 50, yt], [x1 + 50, yb]);
  tedMass(s, x1 + 50, (yt + yb) / 2, String(o.H));
  // Lage der Mittellinie (TED)
  linie(s, [x0, yb + 3], [x0, yb + 40]); linie(s, [m, yb + 12], [m, yb + 40]);
  massL(s, [x0, yb + 32], [m, yb + 32]);
  tedMass(s, (x0 + m) / 2, yb + 32, '25');
  bezug(s, 380, yb, 'A', 'down', 14);
  bezug(s, x0, 240, 'B', 'left', 14);
  if (o.zeilen) {
    const ziel = bogenPfad(0), zx = m - 62, zy = my - Math.sqrt(ziel.R ** 2 - 62 ** 2);
    const n: P2 = [(zx - m) / R, (zy - my) / R], iy = 24;
    const kk = (zy - iy - 15) / -n[1];
    const knie: P2 = [zx + n[0] * kk, iy + 15];
    hinweislinie(s, [[m, iy + 15], knie, [zx, zy]]);
    indikator(s, m, iy, o.zeilen);
  }
  return s;
}

// ---------- ro8: Welle mit Bund zwischen zwei Lagersitzen ----------
export function bundwelle(o: { axial: boolean; zeilen?: GtZeile[] }): S {
  const d = new Zeichnung(100, 'Welle mit Bund zwischen zwei Lagersitzen');
  d.welle([[22, 46], [48, 46], [48, 42], [76, 42], [76, 28], [92, 28], [92, 42], [112, 42], [112, 46], [138, 46], [138, 60], [112, 60], [112, 64], [92, 64], [92, 78], [76, 78], [76, 64], [48, 64], [48, 60], [22, 60]]);
  d.mitte(16, 53, 144, 53);
  d.mass(34, 46, 34, 60, '⌀20'); d.bezug(34, 60, 'A', 'down', 6);
  d.mass(126, 46, 126, 60, '⌀20'); d.bezug(126, 60, 'B', 'down', 6);
  if (o.axial) { d.markiere(76, 28, 76, 42); d.markiere(76, 64, 76, 78); } else { d.markiere(76, 28, 92, 28); d.markiere(76, 78, 92, 78); }
  if (o.zeilen) {
    if (o.axial) d.rahmen(16, 8, o.zeilen, [[[60, 0], [60, 35], [76, 35]]]);
    else d.rahmen(100, 8, o.zeilen, [[[84, 0], [84, 28]]]);
  }
  return d.s;
}

// ---------- ro9: Planfläche mit der Messuhr ----------
export function planPruefen(anzeige: number): S {
  const d = new Zeichnung(108, 'Planfläche mit der Messuhr prüfen');
  d.messtisch(8, 152, 96);
  d.prisma(20, 36, 65, 96);
  d.prisma(54, 70, 65, 96);
  d.welle([[14, 43], [80, 43], [80, 24], [92, 24], [92, 84], [80, 84], [80, 65], [14, 65]]);
  d.mitte(8, 54, 98, 54);
  d.mass(28, 43, 28, 65, '⌀22', { dx: 0 });
  d.markiere(92, 24, 92, 84);
  d.bezug(28, 43, 'A', 'up', 8);
  d.messuhrSeite(92, 27, anzeige, 96, 132);
  // Messstellen auf der unteren Hälfte: r = 27, 20, 13 (Achse bei y = 54)
  d.stelle(96, 81, 1); d.stelle(96, 74, 2); d.stelle(96, 67, 3);
  d.weg(103, 82, 103, 64);
  return d.s;
}

// ---------- ro10: Querschnitt mit Achsversatz ----------
export function versatzBild(o: { ex: number; ey: number; e: string; exT: string; eyT: string }): S {
  const s = blatt(440, 'Querschnitt mit Achsversatz');
  const cx = 270, cy = 220, k = 70 / Math.hypot(o.ex, o.ey), r = 120;
  const mx = cx + o.ex * k, my = cy - o.ey * k;
  s.append(el('circle', { cx: mx, cy: my, r, fill: FUELL, stroke: C.INK, 'stroke-width': BREIT }));
  s.append(el('circle', { cx, cy, r: 70, fill: 'none', stroke: C.V, 'stroke-width': 1.8, 'stroke-dasharray': '7 4' }));
  mitte(s, [cx - 205, cy], [cx + 205, cy]); mitte(s, [cx, cy - 200], [cx, cy + 200]);
  linie(s, [cx, cy], [mx, cy], { stroke: C.L, 'stroke-width': 3 });
  linie(s, [mx, cy], [mx, my], { stroke: C.L, 'stroke-width': 3 });
  linie(s, [cx, cy], [mx, my], { stroke: C.R, 'stroke-width': 3 });
  s.append(el('circle', { cx: mx, cy: my, r: 5, fill: C.R }), el('circle', { cx, cy, r: 5, fill: C.INK }));
  txt(s, cx + 212, cy + 6, '0°', { 'font-size': 18 }); txt(s, cx + 8, 20, '90°', { 'font-size': 18 });
  txt(s, cx - 250, cy + 6, '180°', { 'font-size': 18 }); txt(s, cx + 8, 432, '270°', { 'font-size': 18 });
  ([[`e = ${o.e}`, C.R], [`e_x = ${o.exT}`, C.L], [`e_y = ${o.eyT}`, C.L]] as const).forEach(([t, f], i) => txt(s, 490, 50 + i * 28, t, { 'font-size': 19, fill: f }));
  txt(s, 490, 380, 'Kreis der', { 'font-size': 17, fill: C.V }); txt(s, 490, 402, 'Achse: ⌀ 2 · e', { 'font-size': 17, fill: C.V });
  return s;
}
