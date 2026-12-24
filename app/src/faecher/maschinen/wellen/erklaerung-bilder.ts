// Bausteine und eigene Bilder für die Bild-Erklärungen «Wellen und Achsen» (Kraftfluss, Biegung, Torsion, Dauerbruch, Wellenarten).
// Drehteile: an jedem Absatz eine Volllinie über den ganzen grösseren Durchmesser. Bilder sind Prinzipbilder, nicht massstäblich.
import { C, boden, drehsinn, el, kraft, line, massH, mittellinie, moment, ref, txt } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import { GELB, bild, nr, ring, strich, wort, type S } from '../../zeichnung/bemassung/erklaerung-bilder';
import * as MW from '../mw-lager/bilder';
import * as B from './bilder';
import { drehmaschine } from './aufgaben-buch';

export { GELB, bild, nr, ring, strich, wort, type S };
export type Szene = B.Szene;
type A = Record<string, string | number>;
const STAHL = C.STAHL, RAND = C.STAHLRAND, ROT = '#d32f2f';
/** Felder gelb umranden (ohne Füllung: Gelb auf Stahlblau gäbe Grün). */
export const feld = (b: Bild, ...r: [number, number, number, number][]): Bild =>
  dazu(b, (s) => r.forEach(([x, y, width, height]) => s.append(el('rect', { x, y, width, height, rx: 6, fill: 'none', stroke: '#f0b400', 'stroke-width': 5 }))));
export const R1 = { resultat: true };
export const rect = (s: S, x: number, y: number, w: number, h: number, fill: string = STAHL, rx = 0, o: A = {}) =>
  s.append(el('rect', { x, y, width: w, height: h, rx, fill, stroke: RAND, 'stroke-width': 1.6, ...o }));
const pfad = (s: S, d: string, o: A = {}) => s.append(el('path', { d, fill: STAHL, stroke: RAND, 'stroke-width': 1.6, 'stroke-linejoin': 'round', ...o }));
export const mitte = (s: S, x: number, y: number, t: string, o: A = {}) => wort(s, x, y, t, { 'text-anchor': 'middle', 'font-size': 20, fill: C.INK, ...o });
export const lager = (s: S, x: number, y: number, h = 40, w = 28) => {
  rect(s, x - w / 2, y - h / 2, w, h, '#e6e9ee', 3);
  line(s, x - w / 2, y - h / 2, x + w / 2, y + h / 2, { stroke: '#888' }); line(s, x + w / 2, y - h / 2, x - w / 2, y + h / 2, { stroke: '#888' });
};
/** Drehpfeil um die waagrechte Längsachse (Bogen vor der Welle). */
export const dreht = (s: S, x: number, y: number, r: number, o: { m?: boolean; hoch?: boolean } = {}) => {
  const c = o.m ? C.M : C.V, [a, b] = o.hoch ? [y + r, y - r] : [y - r, y + r];
  s.append(el('path', { d: `M${x},${a} A${r * 0.45},${r} 0 0 ${o.hoch ? 0 : 1} ${x},${b}`, fill: 'none', stroke: c, 'stroke-width': 3, 'marker-end': ref(s, o.m ? 'M' : 'V') }));
};
const haken = (s: S, x: number, y: number, gut: boolean) => s.append(el('path', { d: gut ? `M${x - 10},${y} L${x - 3},${y + 8} L${x + 12},${y - 10}` : `M${x - 9},${y - 9} L${x + 9},${y + 9} M${x + 9},${y - 9} L${x - 9},${y + 9}`, fill: 'none', stroke: gut ? C.M : ROT, 'stroke-width': 4.5, 'stroke-linecap': 'round' }));
/** Haken oder Kreuz an einer Stelle im Bild. */
export const urteil = (b: Bild, x: number, y: number, gut: boolean): Bild => dazu(b, (s) => haken(s, x, y, gut));
/** Wort ins Bild schreiben. */
export const dazuWort = (b: Bild, ...w: [number, number, string, A?][]): Bild => dazu(b, (s) => w.forEach(([x, y, t, o]) => mitte(s, x, y, t, o)));

// ================= Welle oder Achse =================
const KASTEN: Record<Szene, [number, number, number, string]> = {
  welle: [20, 112, 170, 'Welle'], fest: [196, 212, 212, 'feststehende Achse'], umlauf: [420, 212, 206, 'umlaufende Achse'],
};
/** Zwei Fragen führen zum Namen. weg = gelber Weg zum Ergebnis, frage = nur diese Frage gelb. */
export const baum = (o: { weg?: Szene; frage?: 1 | 2 } = {}): Bild => bild(268, 'Zwei Fragen: Welle, feststehende oder umlaufende Achse', (s) => {
  const g = o.weg, kast = (x: number, y: number, w: number, t: string, an: boolean) => {
    s.append(el('rect', { x, y, width: w, height: 46, rx: 8, fill: an ? '#fff3bf' : '#fafbfc', stroke: an ? '#e0b400' : '#b9c1ca', 'stroke-width': an ? 3 : 1.6 }));
    mitte(s, x + w / 2, y + 30, t);
  };
  const ast = (x1: number, y1: number, x2: number, y2: number, t: string, tx: number, ty: number, an: boolean) => {
    line(s, x1, y1, x2, y2, { stroke: an ? '#e0b400' : C.GRAU, 'stroke-width': an ? 5 : 1.8 }); mitte(s, tx, ty, t, { 'font-weight': 600 });
  };
  ast(200, 60, 105, 112, 'ja', 126, 88, g === 'welle'); ast(430, 60, 470, 112, 'nein', 484, 88, g === 'fest' || g === 'umlauf');
  ast(400, 158, 302, 212, 'nein', 318, 190, g === 'fest'); ast(500, 158, 523, 212, 'ja', 536, 190, g === 'umlauf');
  kast(120, 14, 400, 'Leitet es ein Drehmoment weiter?', !!g || o.frage === 1);
  kast(320, 112, 250, 'Dreht das Teil mit?', g === 'fest' || g === 'umlauf' || o.frage === 2);
  (Object.keys(KASTEN) as Szene[]).forEach((k) => { const [x, y, w, t] = KASTEN[k]; kast(x, y, w, t, g === k); });
});
/** Aufgabenbild (B.szene) mit dem Merkmal: Weg des Drehmoments, stillstehend oder mitdrehend. */
export const merkmal = (t: Szene, was: 'moment' | 'dreht'): Bild => dazu(() => B.szene(t), (s) => {
  if (t === 'welle') {
    if (was === 'moment') { line(s, 160, 120, 512, 120, { stroke: C.M, 'stroke-width': 5, 'marker-end': ref(s, 'M') }); mitte(s, 360, 172, 'Drehmoment geht durch', { fill: C.M }); }
    else dreht(s, 390, 120, 26);
  } else if (t === 'fest') {
    if (was === 'dreht') { [215, 425].forEach((x) => s.append(el('rect', { x: x - 21, y: 98, width: 42, height: 44, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 }))); mitte(s, 100, 170, 'geklemmt', { fill: '#8a6d00' }); dreht(s, 356, 120, 70); mitte(s, 420, 200, 'dreht', { fill: C.V }); }
    else mitte(s, 100, 70, 'kein Antrieb', { fill: C.M });
  } else if (was === 'dreht') { dreht(s, 320, 120, 26); mitte(s, 320, 80, 'dreht mit', { fill: C.V }); [150, 490].forEach((x) => dreht(s, x + 14, 120, 58)); }
  else mitte(s, 320, 60, 'kein Motor, keine Riemenscheibe', { fill: C.M });
});

// ================= Biegung, Torsion, Abscherung =================
/** Biegung stark übertrieben: Welle auf zwei Stützen, F in der Mitte. zonen = Druck oben, Zug unten. */
export const biegung = (o: { zonen?: boolean; moment?: boolean; titel?: string } = {}): Bild => bild(232, o.titel ?? 'Biegung, stark übertrieben', (s) => {
  const y = 112, h = 17, q = 52;
  for (const x of [110, 530]) s.append(el('polygon', { points: `${x},${y + 22} ${x - 20},${y + 58} ${x + 20},${y + 58}`, fill: C.GESTELL, stroke: '#555', 'stroke-width': 2 }));
  pfad(s, `M60,${y - h} Q320,${y - h + q} 580,${y - h} L580,${y + h} Q320,${y + h + q} 60,${y + h} Z`);
  if (o.zonen) {
    pfad(s, `M150,${y - h + 15} Q320,${y - h + 37} 490,${y - h + 15}`, { fill: 'none', stroke: '#1769aa', 'stroke-width': 6 });
    pfad(s, `M150,${y + h + 15} Q320,${y + h + 37} 490,${y + h + 15}`, { fill: 'none', stroke: ROT, 'stroke-width': 6 });
    mitte(s, 180, 84, 'oben Druck', { fill: '#1769aa' }); mitte(s, 320, 200, 'unten Zug', { fill: ROT });
  }
  kraft(s, 320, 24, 320, y + 6, 'F', 334, 48, { 'font-size': 22 });
  if (o.moment) { dreht(s, 566, y + 2, 42, { m: true }); txt(s, 598, y + 6, 'M', { fill: C.M, 'font-size': 22, 'font-weight': 600 }); }
});
/** Torsion: Eine gerade Linie auf dem Mantel wird schräg. */
export const torsion = (n = 1, frage = false): Bild => bild(210, 'Torsion: Die Welle wird verdreht', (s) => {
  const y = 105, r = 38;
  rect(s, 110, y - r, 420, 2 * r); mittellinie(s, 60, y, 580, y);
  line(s, 110, y - 14, 530, y - 14, { stroke: C.GRAU, 'stroke-width': 2, 'stroke-dasharray': n ? '7 6' : 'none' });
  if (n) {
    pfad(s, `M110,${y - 14} Q320,${y - 10} 530,${y + 24}`, { fill: 'none', stroke: '#e0b400', 'stroke-width': 5 });
    dreht(s, 544, y, 54, { m: true }); dreht(s, 82, y, 54, { m: true, hoch: true });
    txt(s, 578, y - 22, 'M', { fill: C.M, 'font-size': 22, 'font-weight': 600 }); txt(s, 26, y - 22, 'M', { fill: C.M, 'font-size': 22, 'font-weight': 600 });
    mitte(s, 320, 190, frage ? 'die Linie wird schräg' : 'verdreht = Torsion');
  } else mitte(s, 320, 190, 'gerade Linie auf dem Mantel');
});
/** Bolzen durch zwei Laschen. n = 0 Teile, 1 Kräfte, 2 Scherebene, 3 Bolzen gebogen (übertrieben). */
export const laschen = (n: 0 | 1 | 2 | 3): Bild => bild(262, 'Bolzen durch zwei Laschen', (s) => {
  const y = 130;
  rect(s, 236, 34, 74, 140, '#dbe1ea'); rect(s, 314, 86, 74, 140, '#c9d3df');
  if (n === 3) pfad(s, `M186,${y - 24} C236,${y - 34} 280,${y - 34} 312,${y - 18} C344,${y - 2} 388,${y - 2} 438,${y - 12} L438,${y + 24} C388,${y + 34} 344,${y + 34} 312,${y + 18} C280,${y + 2} 236,${y + 2} 186,${y + 12} Z`);
  else rect(s, 186, y - 18, 252, 36);
  if (n !== 3) mittellinie(s, 170, y, 454, y);
  if (n) { kraft(s, 273, 98, 273, 12, 'F', 288, 30, { 'font-size': 22 }); kraft(s, 351, 162, 351, 250, 'F', 366, 246, { 'font-size': 22 }); }
  if (n === 2) { line(s, 312, y - 40, 312, y + 40, { stroke: ROT, 'stroke-width': 5 }); mitte(s, 520, y - 34, 'Scherfläche', { fill: ROT }); line(s, 456, y - 38, 316, y - 14, { stroke: ROT }); }
  if (n === 3) mitte(s, 536, y + 8, 'Bolzen biegt sich');
  if (n < 2) { mitte(s, 110, y + 7, 'Bolzen'); line(s, 146, y, 184, y); mitte(s, 156, 64, 'Lasche 1'); line(s, 200, 58, 234, 58); mitte(s, 474, 214, 'Lasche 2'); line(s, 428, 208, 390, 208); }
});

// ================= Belastungsfälle =================
/** Kraft-Zeit-Bild mit Hilfslinien. zeig: 'null' = Nulllinie, 'max' = Höchstwert, 'beide' = Plus- und Minusseite. */
export const verlauf = (fall: 1 | 2 | 3, zeig?: 'null' | 'max' | 'beide'): Bild => {
  let b: Bild = () => B.lastfall(fall);
  if (zeig === 'null') b = dazuWort(strich(b, [60, 120, 580, 120]), [330, 152, 'Nulllinie', { fill: '#8a6d00', stroke: '#fff', 'stroke-width': 7, 'paint-order': 'stroke' }]);
  if (zeig === 'max') b = dazu(b, (s) => { line(s, 60, 50, 580, 50, { stroke: C.F, 'stroke-dasharray': '7 5' }); mitte(s, 330, 38, 'Höchstwert', { fill: C.F }); });
  if (zeig === 'beide') b = dazu(b, (s) => { for (const y of [50, 190]) line(s, 60, y, 580, y, { stroke: C.F, 'stroke-dasharray': '7 5' }); mitte(s, 598, 57, '+F', { fill: C.F }); mitte(s, 598, 197, '−F', { fill: C.F }); });
  return b;
};
/** Eine Randstelle einer drehenden Welle: links Querschnitt, rechts Spannung über der Zeit. n = 0 Start, 1 halbe Umdrehung, 2 viele Umdrehungen. zugOben für den Radsatz. */
export const faser = (n: 0 | 1 | 2, zugOben = false): Bild => bild(250, 'Randstelle einer umlaufenden, gebogenen Achse', (s) => {
  const cx = 130, cy = 124, r = 62, x0 = 290, W = 300, H = 68, u = n === 0 ? 0 : n === 1 ? 0.5 : 3;
  const halb = (oben: boolean) => s.append(el('path', { d: `M${cx - r},${cy} A${r},${r} 0 0 ${oben ? 1 : 0} ${cx + r},${cy} Z`, fill: oben === zugOben ? '#f7cfd3' : '#cfe3f7' }));
  halb(true); halb(false);
  s.append(el('circle', { cx, cy, r, fill: 'none', stroke: RAND, 'stroke-width': 2 }));
  mittellinie(s, cx - r - 10, cy, cx + r + 10, cy); drehsinn(s, cx, cy, r + 15, true, 0, 70);
  mitte(s, cx, cy - r - 24, zugOben ? 'Zugseite' : 'Druckseite', { fill: zugOben ? ROT : '#1769aa' }); mitte(s, cx, cy + r + 36, zugOben ? 'Druckseite' : 'Zugseite', { fill: zugOben ? '#1769aa' : ROT });
  // Start auf der Zugseite
  const oben = zugOben !== (n === 1);
  s.append(el('circle', { cx, cy: cy + (oben ? -r : r), r: 10, fill: GELB, stroke: C.INK, 'stroke-width': 2 }));
  line(s, x0, 30, x0, 220); line(s, x0, cy, x0 + W + 24, cy);
  txt(s, x0 + 10, 38, 'σ', { 'font-size': 21, fill: C.F }); txt(s, x0 + W + 14, cy + 24, 't', { 'font-size': 21 });
  mitte(s, x0 - 34, cy - H + 7, 'Zug', { fill: ROT }); mitte(s, x0 - 34, cy + H + 7, 'Druck', { fill: '#1769aa' });
  const p: string[] = [], X = (t: number) => x0 + (t / 3) * W, Y = (t: number) => cy - H * Math.cos(t * 2 * Math.PI);
  for (let t = 0; t <= u + 1e-9; t += 1 / 48) p.push(`${X(t).toFixed(1)},${Y(t).toFixed(1)}`);
  if (n) s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: C.F, 'stroke-width': 3 }));
  s.append(el('circle', { cx: X(u), cy: Y(u), r: 8, fill: GELB, stroke: C.INK, 'stroke-width': 2 }));
});
/** Zulässige Spannung in den drei Fällen, nur als Vergleich (ohne Zahlen). */
export const zulaessig = (an?: 1 | 2 | 3): Bild => bild(250, 'Zulässige Spannung im Vergleich', (s) => {
  mitte(s, 320, 28, 'zulässige Spannung (Prinzip)');
  ([[1, 140, 'Fall I'], [2, 92, 'Fall II'], [3, 64, 'Fall III']] as [number, number, string][]).forEach(([k, h, t], i) => {
    s.append(el('rect', { x: 110 + i * 150, y: 206 - h, width: 110, height: h, fill: k === an ? '#fff3bf' : '#f3c6d8', stroke: k === an ? '#e0b400' : C.F, 'stroke-width': k === an ? 4 : 2 }));
    mitte(s, 165 + i * 150, 236, t, { 'font-weight': k === an ? 700 : 500 });
  });
  line(s, 90, 206, 550, 206, { 'stroke-width': 2 });
});

// ================= Kerben und Kraftfluss =================
export type Form = B.Kerbe | 'eckig' | 'radius';
/** [Mitte flach, Auslauf, Bündelung am Rand]: je spitzer, desto enger liegen die Linien am Rand. */
const FLUSS: Record<Form, [number, number, number]> = { glatt: [0, 1, 1], rund: [8, 40, 1.05], scharf: [12, 24, 1.8], rille: [2, 20, 2.1], riss: [0, 14, 2.5], eckig: [0, 22, 2], radius: [0, 60, 1.05] };
/** Wellenstück mit Kraftlinien. eckig/radius = Absatz ohne/mit Radius, sonst Einstich. Breite w ab x0, Mitte cy, Rand R, Tiefe T. */
export function kraftlinien(s: S, form: Form, x0: number, w: number, cy: number, o: { linien?: boolean; spitze?: boolean; R?: number; T?: number } = {}) {
  const R = o.R ?? 56, T = o.T ?? 20, m = x0 + w * 0.5, xe = x0 + w, absatz = form === 'eckig' || form === 'radius', [hw, aus, kk] = FLUSS[form], rad = 18;
  const halb = (v: 1 | -1): string => {
    const y = (r: number) => (cy - v * r).toFixed(1), g = v === 1;
    if (form === 'glatt') return `L${x0},${y(R)} L${xe},${y(R)}`;
    if (form === 'rille') return `L${x0},${y(R)} L${m - 13},${y(R)} L${m},${y(R - T)} L${m + 13},${y(R)} L${xe},${y(R)}`;
    if (form === 'scharf') return `L${x0},${y(R)} L${m - 13},${y(R)} L${m - 13},${y(R - T)} L${m + 13},${y(R - T)} L${m + 13},${y(R)} L${xe},${y(R)}`;
    if (form === 'rund') return `L${x0},${y(R)} L${m - T},${y(R)} A${T},${T} 0 0 ${g ? 0 : 1} ${m + T},${y(R)} L${xe},${y(R)}`;
    if (form === 'riss') return `L${x0},${y(R)} L${m - 2.5},${y(R)} L${m + 1},${y(R - T / 2)} L${m},${y(R - T)} L${m + 3},${y(R - T / 2)} L${m + 2.5},${y(R)} L${xe},${y(R)}`;
    return form === 'eckig' ? `L${x0},${y(R)} L${m},${y(R)} L${m},${y(R - T)} L${xe},${y(R - T)}`
      : `L${x0},${y(R)} L${m},${y(R)} L${m},${y(R - T + rad)} A${rad},${rad} 0 0 ${g ? 0 : 1} ${m + rad},${y(R - T)} L${xe},${y(R - T)}`;
  };
  for (const v of [1, -1] as const) pfad(s, `M${halb(v).slice(1)} L${xe},${cy} L${x0},${cy} Z`, { stroke: 'none' });
  for (const v of [1, -1] as const) pfad(s, `M${halb(v).slice(1)}`, { fill: 'none', 'stroke-width': 2.2 });
  // Umlaufkanten: Absatz und Einstich
  const kant = (x: number, r: number) => line(s, x, cy - r, x, cy + r, { stroke: RAND, 'stroke-width': 1.8 });
  if (absatz) kant(m, form === 'radius' ? R : R);
  if (form === 'scharf') [m - 13, m + 13].forEach((x) => kant(x, R));
  if (form === 'rille') { [m - 13, m + 13].forEach((x) => kant(x, R)); kant(m, R - T); }
  if (form === 'rund') [m - T, m + T].forEach((x) => kant(x, R));
  for (const x of [x0, xe]) { const r = absatz && x === xe ? R - T : R; pfad(s, `M${x},${cy - r} q5,${r / 2} 0,${r} q-5,${r / 2} 0,${r}`, { fill: 'none', 'stroke-width': 1.2 }); }
  mittellinie(s, x0 - 6, cy, xe + 6, cy);
  if (o.linien !== false) for (const v of [1, -1]) for (const u of [0.18, 0.36, 0.54, 0.72, 0.9]) {
    const p: string[] = [];
    for (let x = x0 + 5; x <= xe - 5; x += 3) {
      let r: number;
      if (absatz) {
        const d = Math.max(0, m + (form === 'radius' ? rad * 0.6 : 0) - x), g = Math.exp(-((d / aus) ** 2)), k = 1 + (kk - 1) * Math.exp(-(((x - m) / 34) ** 2));
        r = u * R - T * u ** k * g;
      } else { const d = Math.max(0, Math.abs(x - m) - hw); r = u * R - (form === 'glatt' ? 0 : T * u ** kk * Math.exp(-((d / aus) ** 2))); }
      p.push(`${x.toFixed(1)},${(cy - v * r).toFixed(1)}`);
    }
    s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: C.F, 'stroke-width': 1.7 }));
  }
  if (o.spitze) for (const v of [1, -1]) s.append(el('circle', { cx: m, cy: cy - v * (R - T), r: 12, fill: 'none', stroke: '#e0b400', 'stroke-width': 4.5 }));
}
/** Ein grosses Wellenstück mit Kraftlinien. */
export const fluss = (form: Form, o: { linien?: boolean; spitze?: boolean; wort?: string } = {}): Bild => bild(o.wort ? 226 : 190, 'Kraftlinien in der Welle', (s) => {
  kraftlinien(s, form, 90, 460, 92, { ...o, R: 74, T: 28 });
  if (o.wort) mitte(s, 320, 208, o.wort);
});
export type Stueck = { f: Form; t: string; gut?: boolean; an?: boolean; linien?: boolean; spitze?: boolean };
/** Mehrere Wellenstücke nebeneinander mit Text darunter. */
export const reiheFluss = (st: Stueck[]): Bild => bild(210, 'Wellenstücke im Vergleich', (s) => {
  const b = 640 / st.length;
  st.forEach((q, i) => {
    if (q.an) s.append(el('rect', { x: i * b + 4, y: 6, width: b - 8, height: 196, rx: 8, fill: '#fff9e0', stroke: '#e0b400', 'stroke-width': 3 }));
    kraftlinien(s, q.f, i * b + 14, b - 28, 84, { linien: q.linien, spitze: q.spitze });
    mitte(s, i * b + b / 2 + (q.gut === undefined ? 0 : 14), 184, q.t, st.length > 3 ? { 'font-size': 18 } : {});
    if (q.gut !== undefined) haken(s, i * b + b / 2 - q.t.length * 5 - 12, 177, q.gut);
  });
});
/** Bruchfläche eines Dauerbruchs. n = 1 Anriss, 2 Rastlinien, 3 Restbruch. */
export const dauerbruch = (n: 1 | 2 | 3): Bild => bild(240, 'Bruchfläche eines Dauerbruchs', (s) => {
  const cx = 230, cy = 120, R = 92, py = cy - R;
  s.append(el('circle', { cx, cy, r: R, fill: STAHL, stroke: RAND, 'stroke-width': 2.4 }));
  const bogen = (q: number) => { const a = Math.acos(q / (2 * R)), x = q * Math.sin(a), y = q * Math.cos(a); return { q, x, y }; };
  const letzte = bogen([0, 34, 122, 122][n]);
  if (n === 3) { // Rest rau
    for (let i = 0; i < 60; i++) { const a = i * 2.4, r = R * Math.sqrt((i + 0.5) / 60) * 0.94, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); if (Math.hypot(x - cx, y - py) > letzte.q + 6) line(s, x - 5, y + 3, x + 4, y - 4, { stroke: RAND, 'stroke-width': 2 }); }
  }
  s.append(el('path', { d: `M${cx - letzte.x},${py + letzte.y} A${letzte.q},${letzte.q} 0 0 0 ${cx + letzte.x},${py + letzte.y} A${R},${R} 0 0 0 ${cx - letzte.x},${py + letzte.y} Z`, fill: '#eef2f7', stroke: RAND, 'stroke-width': 2 }));
  if (n > 1) for (const q of [34, 52, 70, 88, 105]) { const b = bogen(q); s.append(el('path', { d: `M${cx - b.x},${py + b.y} A${q},${q} 0 0 0 ${cx + b.x},${py + b.y}`, fill: 'none', stroke: RAND, 'stroke-width': 1.4 })); }
  s.append(el('circle', { cx, cy: py + 2, r: 7, fill: ROT }));
  const w = (y: number, t: string, zx: number, zy: number, c: string = C.INK) => { txt(s, 392, y, t, { 'font-size': 20, fill: c }); line(s, 386, y - 6, zx, zy, { 'stroke-width': 1.2, stroke: c }); };
  w(40, 'Anriss an der Kerbe', cx + 8, py + 4, ROT);
  if (n > 1) w(100, 'Riss wächst langsam', cx + 38, py + 84);
  if (n > 2) w(190, 'Rest bricht plötzlich', cx + 44, cy + 62);
});
/** Welle mit Biegemoment-Verlauf und Nut. nut: 'mitte' oder 'ende'. */
export const nutOrt = (o: { verlauf?: boolean; nut?: ('mitte' | 'ende')[]; urteil?: boolean } = {}): Bild => bild(262, 'Biegemoment entlang der Welle', (s) => {
  const y = 86, y0 = 172;
  rect(s, 60, y - 18, 530, 36);
  for (const x of [120, 500]) lager(s, x, y, 66);
  mittellinie(s, 44, y, 606, y);
  kraft(s, 310, 14, 310, y - 20, 'F', 322, 34, { 'font-size': 22 });
  if (o.verlauf) {
    s.append(el('polygon', { points: `120,${y0} 310,${y0 + 62} 500,${y0}`, fill: 'rgba(46,125,79,.18)', stroke: C.M, 'stroke-width': 2.5 }));
    line(s, 60, y0, 590, y0, { 'stroke-width': 1.6 }); for (const x of [120, 310, 500]) line(s, x, y + 34, x, y0, { stroke: C.GRAU, 'stroke-dasharray': '4 5' });
    txt(s, 66, y0 + 26, 'M_b', { 'font-size': 21, fill: C.M, 'font-weight': 600 }); mitte(s, 310, y0 + 84, 'hier am grössten', { fill: C.M, 'font-size': 19 });
  }
  for (const n of o.nut ?? []) {
    const x = n === 'mitte' ? 340 : 552;
    for (const v of [-1, 1]) s.append(el('rect', { x: x - 5, y: v < 0 ? y - 19 : y + 9, width: 10, height: 10, fill: '#fff', stroke: 'none' }));
    s.append(el('path', { d: `M${x - 5},${y - 18} v36 M${x + 5},${y - 18} v36 M${x - 5},${y - 9} h10 M${x - 5},${y + 9} h10`, fill: 'none', stroke: RAND, 'stroke-width': 1.6 }));
    s.append(el('ellipse', { cx: x, cy: y, rx: 19, ry: 31, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 }));
    if (o.urteil) haken(s, x + (n === 'mitte' ? 36 : 0), y - (n === 'mitte' ? 34 : 48), n === 'ende');
  }
});

// ================= Hohlwelle =================
/** Balken: was bleibt von Masse und W der Vollwelle (in %). */
export const bleibt = (masse: number, w: number, t1: string, t2: string): Bild => bild(214, 'Hohlwelle verglichen mit der Vollwelle', (s) => {
  ([['Masse', masse, t1], ['W', w, t2]] as [string, number, string][]).forEach(([n, a, t], i) => {
    const y = 52 + i * 78, L = 380;
    mitte(s, 74, y + 28, n);
    s.append(el('rect', { x: 130, y, width: L, height: 42, fill: '#fff', stroke: C.GRAU, 'stroke-dasharray': '6 4', 'stroke-width': 1.5 }), el('rect', { x: 130, y, width: (L * a) / 100, height: 42, fill: i ? '#f3c6d8' : STAHL, stroke: i ? C.F : RAND, 'stroke-width': 2 }));
    mitte(s, 146, y + 28, t, { 'text-anchor': 'start' });
  });
  mitte(s, 510, 38, 'Vollwelle = 100 %', { 'font-size': 19, 'text-anchor': 'end', fill: C.GRAU });
});

// ================= Wellenarten =================
/** Kolben, Pleuel und Kurbel von der Stirnseite. gelb = Pleuel am Kurbelzapfen. */
export const kurbeltrieb = (o: { hub?: boolean; dreh?: boolean; zapfen?: boolean } = {}): Bild => bild(230, 'Kolben, Pleuelstange und Kurbel', (s) => {
  const mx = 460, my = 116, r = 58, a = -0.95, kx = mx + r * Math.cos(Math.PI + a), ky = my + r * Math.sin(Math.PI + a), px = 150;
  for (const y of [my - 46, my + 36]) rect(s, 40, y, 220, 10, '#c9ced6');
  rect(s, 100, my - 36, 76, 72, '#dfe6ee', 4);
  s.append(el('circle', { cx: mx, cy: my, r, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': '6 5', 'stroke-width': 1.4 }));
  line(s, px, my, kx, ky, { stroke: RAND, 'stroke-width': 18, 'stroke-linecap': 'round' }); line(s, px, my, kx, ky, { stroke: '#e6c79a', 'stroke-width': 14, 'stroke-linecap': 'round' });
  line(s, mx, my, kx, ky, { stroke: RAND, 'stroke-width': 30, 'stroke-linecap': 'round' }); line(s, mx, my, kx, ky, { stroke: STAHL, 'stroke-width': 26, 'stroke-linecap': 'round' });
  for (const [x, y] of [[mx, my], [kx, ky], [px, my]]) s.append(el('circle', { cx: x, cy: y, r: 9, fill: '#fff', stroke: C.INK, 'stroke-width': 2 }));
  if (o.zapfen) s.append(el('circle', { cx: kx, cy: ky, r: 18, fill: 'none', stroke: '#e0b400', 'stroke-width': 5 }));
  if (o.hub) for (const x of [84, 204]) line(s, 144, 206, x, 206, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
  if (o.dreh) drehsinn(s, mx, my, r + 28, true, 0, 110);
  mitte(s, 138, my - 58, 'Kolben'); mitte(s, 318, my - 58, 'Pleuel'); mitte(s, 460, 222, 'Kurbel');
});
/** Nocke schliesst und öffnet ein Ventil. */
export const nocken = (offen = true): Bild => bild(290, 'Nocke und Ventil', (s) => {
  [0, 1].slice(0, offen ? 2 : 1).forEach((i) => {
    const cx = offen ? 180 + i * 280 : 320, cy = 66, k = i ? 1 : -1, hub = i ? 26 : 0;
    // Grundkreis 30, Spitze 56 vom Drehpunkt
    s.append(el('path', { d: `M${cx - 30},${cy} C${cx - 28},${cy + k * 36} ${cx - 10},${cy + k * 56} ${cx},${cy + k * 56} C${cx + 10},${cy + k * 56} ${cx + 28},${cy + k * 36} ${cx + 30},${cy} A30,30 0 0 ${i ? 0 : 1} ${cx - 30},${cy} Z`, fill: STAHL, stroke: RAND, 'stroke-width': 2 }));
    s.append(el('circle', { cx, cy, r: 5, fill: C.INK })); drehsinn(s, cx, cy, i ? 46 : 44, true, i ? -90 : 0, 90);
    const y = cy + 30 + hub;
    rect(s, cx - 22, y, 44, 12, '#e6c79a', 2); rect(s, cx - 5, y + 12, 10, 96, '#e6c79a'); s.append(el('path', { d: `M${cx - 5},${y + 100} L${cx - 34},${y + 118} L${cx + 34},${y + 118} L${cx + 5},${y + 100} Z`, fill: '#e6c79a', stroke: RAND, 'stroke-width': 1.6 }));
    for (const v of [-1, 1]) s.append(el('path', { d: `M${cx + v * 26},${cy + 128} L${cx + v * 40},${cy + 148} L${cx + v * 110},${cy + 148} L${cx + v * 110},${cy + 128} Z`, fill: '#c9ced6', stroke: '#777', 'stroke-width': 1.4 }));
    mitte(s, cx, 280, i ? 'Nocke drückt: offen' : 'Ventil zu');
  });
});
/** Zahnrad auf Keilwelle, längs verschiebbar. */
export const keilSchieb = (): Bild => bild(230, 'Zahnrad verschiebt sich auf der Keilwelle', (s) => {
  const y = 116;
  rect(s, 60, y - 30, 520, 60); for (const v of [-16, -5, 5, 16]) line(s, 60, y + v, 580, y + v, { stroke: RAND, 'stroke-width': 1.4 });
  mittellinie(s, 44, y, 596, y);
  s.append(el('rect', { x: 400, y: y - 76, width: 60, height: 152, fill: 'none', stroke: C.GRAU, 'stroke-dasharray': '7 5', 'stroke-width': 1.6 }));
  rect(s, 200, y - 76, 60, 152, '#c8d3df', 3);
  line(s, 274, y - 54, 388, y - 54, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') }); mitte(s, 330, y - 68, 'verschieben', { fill: C.V });
  mitte(s, 230, 222, 'Zahnrad'); mitte(s, 520, 178, 'Keilwelle');
});
/** Motor steht, biegsame Welle führt zum Handschleifer. */
export const schlauch = (): Bild => bild(220, 'Biegsame Welle zum Handschleifer', (s) => {
  rect(s, 30, 120, 110, 70, '#d5dbe3', 6); mitte(s, 85, 162, 'Motor');
  const d = 'M140,154 C230,154 210,50 310,56 C410,62 380,170 470,120';
  s.append(el('path', { d, fill: 'none', stroke: C.INK, 'stroke-width': 17 }), el('path', { d, fill: 'none', stroke: '#8c96a3', 'stroke-width': 13 }), el('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '7 6' }));
  const g = el('g', { transform: 'rotate(-29 470 120)' }); g.append(el('rect', { x: 466, y: 104, width: 84, height: 32, rx: 6, fill: '#e6c79a', stroke: RAND, 'stroke-width': 1.6 }), el('rect', { x: 550, y: 114, width: 18, height: 12, fill: STAHL, stroke: RAND }), el('rect', { x: 568, y: 90, width: 14, height: 60, rx: 2, fill: '#777', stroke: C.INK })); s.append(g);
  mitte(s, 320, 36, 'biegsame Welle'); mitte(s, 530, 160, 'Handschleifer');
});
/** Hohlwelle im Schnitt, innen läuft ein Kabel. */
export const kabel = (): Bild => bild(190, 'Hohlwelle mit Kabel', (s) => {
  const h = `url(#${s.getAttribute('data-mid')}hat)`, y = 92;
  rect(s, 90, y - 50, 440, 26, h); rect(s, 90, y + 24, 440, 26, h); for (const x of [90, 530]) line(s, x, y - 24, x, y + 24, { stroke: RAND, 'stroke-width': 1.8 });
  mittellinie(s, 60, y, 580, y);
  line(s, 40, y + 4, 600, y + 4, { stroke: C.INK, 'stroke-width': 13, 'stroke-linecap': 'round' }); line(s, 40, y + 4, 600, y + 4, { stroke: '#e08a3c', 'stroke-width': 9, 'stroke-linecap': 'round' });
  mitte(s, 320, 176, 'Platz für Kabel, Öl oder Kühlmittel');
});
/** Traktor von der Seite: Zapfwelle hinten treibt ein Gerät. */
export const zapfwelle = (): Bild => bild(230, 'Traktor mit Zapfwelle', (s) => {
  rect(s, 330, 84, 200, 56, '#7fae8c', 6); rect(s, 266, 28, 84, 112, '#dbe9df', 6);
  for (const [x, y, r] of [[300, 146, 58], [494, 166, 38]]) { s.append(el('circle', { cx: x, cy: y, r, fill: '#4b5563', stroke: C.INK, 'stroke-width': 2 }), el('circle', { cx: x, cy: y, r: r * 0.5, fill: '#e6c79a', stroke: C.INK })); }
  rect(s, 40, 100, 110, 80, '#d5dbe3', 6); mitte(s, 95, 146, 'Gerät');
  rect(s, 150, 133, 92, 16); dreht(s, 196, 141, 24, { m: true });
  mitte(s, 176, 92, 'Zapfwelle', { fill: C.M }); mitte(s, 436, 74, 'Motor');
});
/** Welle mit zwei Zahnrädern in einem Gehäuse, dazu die Antriebswelle. */
export const getriebewelle = (): Bild => bild(256, 'Getriebewelle mit zwei Zahnrädern', (s) => {
  s.append(el('rect', { x: 90, y: 12, width: 440, height: 210, rx: 8, fill: '#f4f5f8', stroke: '#777', 'stroke-width': 7 }));
  const w = (x1: number, x2: number, y: number) => { rect(s, x1, y - 11, x2 - x1, 22); mittellinie(s, x1 - 10, y, x2 + 10, y); };
  w(30, 330, 66); w(104, 516, 158);
  rect(s, 180, 40, 44, 52, '#c8d3df', 2); rect(s, 180, 92, 44, 132 - 0, '#e6c79a', 2, { height: 132 - 8 }); rect(s, 380, 128, 44, 60, '#e6c79a', 2);
  for (const [x, y] of [[90, 66], [316, 66], [112, 158], [506, 158]]) lager(s, x, y, 46, 24);
  mitte(s, 320, 250, 'orange: Räder auf der Getriebewelle');
});

// ================= Zapfen =================
/** Links Tragzapfen (Kraft quer), rechts Stützzapfen (Kraft längs). */
export const tragStuetz = (o: { kraft?: boolean; an?: 0 | 1; namen?: boolean } = {}): Bild => bild(262, 'Zwei Zapfen mit verschiedener Kraftrichtung', (s) => {
  if (o.an !== undefined) s.append(el('rect', { x: o.an ? 334 : 8, y: 4, width: 298, height: 252, rx: 8, fill: '#fff9e0', stroke: '#e0b400', 'stroke-width': 3 }));
  // Tragzapfen: Absatz, liegt im Lager
  const y = 124; rect(s, 24, y - 34, 126, 68); rect(s, 150, y - 21, 110, 42); boden(s, 170, y + 21, 76, 30); mittellinie(s, 14, y, 280, y);
  // Stützzapfen: senkrechte Welle steht im Lager
  const x = 484; rect(s, x - 34, 60, 68, 78); rect(s, x - 21, 138, 42, 56); boden(s, x - 48, 194, 96, 20);
  for (const v of [-1, 1]) boden(s, v < 0 ? x - 48 : x + 21, 150, 27, 44);
  mittellinie(s, x, 46, x, 226);
  if (o.kraft) { kraft(s, 208, 30, 208, y - 24, 'F', 222, 54, { 'font-size': 22 }); kraft(s, x, 8, x, 58, 'F', x + 14, 36, { 'font-size': 22 }); mitte(s, 208 - 90, 40, 'quer', { fill: C.F }); mitte(s, x - 74, 40, 'längs', { fill: C.F }); }
  if (o.namen) { mitte(s, 156, 244, 'Tragzapfen', { 'font-weight': 600 }); mitte(s, x, 244, 'Stützzapfen', { 'font-weight': 600 }); }
});
/** Drei Zapfenformen: Zylinder im Gleitlager, Kegel mit Nabe, Kugel in der Pfanne. */
export const formen = (o: { an?: number; teile?: boolean; namen?: boolean } = {}): Bild => bild(246, 'Zapfenformen', (s) => {
  const h = `url(#${s.getAttribute('data-mid')}hat)`, y = 112;
  if (o.an !== undefined) s.append(el('rect', { x: 6 + o.an * 212, y: 4, width: 204, height: 238, rx: 8, fill: '#fff9e0', stroke: '#e0b400', 'stroke-width': 3 }));
  rect(s, 18, y - 36, 66, 72); rect(s, 84, y - 22, 100, 44); mittellinie(s, 10, y, 206, y);
  rect(s, 230, y - 36, 60, 72); pfad(s, `M290,${y - 32} L392,${y - 18} L392,${y + 18} L290,${y + 32} Z`); line(s, 290, y - 36, 290, y + 36, { stroke: RAND, 'stroke-width': 1.8 }); mittellinie(s, 222, y, 414, y);
  rect(s, 442, y - 18, 62, 36); s.append(el('circle', { cx: 540, cy: y, r: 40, fill: STAHL, stroke: RAND, 'stroke-width': 1.8 })); mittellinie(s, 434, y, 604, y);
  if (o.teile !== false) {
    rect(s, 104, y - 46, 62, 24, h); rect(s, 104, y + 22, 62, 24, h); dreht(s, 178, y, 34);
    for (const v of [-1, 1]) pfad(s, `M302,${y + v * 30.4} L382,${y + v * 19.4} L382,${y + v * 62} L302,${y + v * 62} Z`, { fill: h });
    for (const v of [-1, 1]) s.append(el('path', { d: `M524,${y + v * 40.6} A43,43 0 0 ${v < 0 ? 1 : 0} 582,${y + v * 12} L604,${y + v * 12} L604,${y + v * 62} L524,${y + v * 62} Z`, fill: h, stroke: RAND, 'stroke-width': 1.6 }));
    drehsinn(s, 540, y, 86, false, 180, 34); drehsinn(s, 540, y, 86, true, 180, 34);
  }
  if (o.namen) ['zylindrisch', 'kegelig', 'Kugel'].forEach((t, i) => mitte(s, 108 + i * 212, 224, t, { 'font-weight': 600 }));
});

// ================= Fest- und Loslager =================
/** Warme Welle: übertriebene Verlängerung orange. Bei zwei Festlagern statt dessen die Axialkräfte auf die Lager. */
export const warm = (o: Parameters<typeof B.festLos>[0], n: 'laenger' | 'druck' = 'laenger'): Bild => dazu(() => B.festLos(o), (s) => {
  if (n === 'laenger') { s.append(el('rect', { x: 580, y: 96, width: 26, height: 28, fill: '#fbd5bd', stroke: C.V, 'stroke-width': 2, 'stroke-dasharray': '5 3' })); }
  else { kraft(s, 210, 110, 146, 110); kraft(s, 410, 110, 474, 110); mitte(s, 310, 80, 'Welle drückt auf beide Lager', { fill: C.F }); }
});
/** Rad rollt ab: eine Umdrehung = Umfang. */
export const abrollen = (D: string, U: string): Bild => bild(232, 'Rad rollt eine Umdrehung ab', (s) => {
  const r = 58, y = 122, x1 = 90, x2 = 90 + 2 * Math.PI * r, yb = y + r;
  line(s, 20, yb, 620, yb, { 'stroke-width': 2.4 });
  [x1, x2].forEach((x, i) => {
    s.append(el('circle', { cx: x, cy: y, r, fill: i ? '#eef2f7' : '#d5dbe3', stroke: C.INK, 'stroke-width': 2, ...(i ? { 'stroke-dasharray': '7 5' } : {}) }), el('circle', { cx: x, cy: y, r: 5, fill: C.INK }), el('circle', { cx: x, cy: yb, r: 7, fill: GELB, stroke: C.INK, 'stroke-width': 2 }));
  });
  drehsinn(s, x1, y, 34, true, -90, 140); line(s, 170, y, 370, y, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') });
  massH(s, x1, x2, yb + 40, '', yb); txt(s, (x1 + x2) / 2, yb + 34, U, { 'text-anchor': 'middle', 'font-size': 21, fill: C.L });
  txt(s, x1 - 44, 44, D, { 'font-size': 21, fill: C.L });
});
/** Passfeder: Welle und Nabe, das Drehmoment geht über die Feder, längs rutscht die Nabe. */
export const passfeder = (): Bild => bild(236, 'Passfeder: Drehmoment ja, axial nein', (s) => {
  const h = `url(#${s.getAttribute('data-mid')}hat)`, cx = 150, cy = 118;
  s.append(el('circle', { cx, cy, r: 92, fill: h, stroke: C.INK, 'stroke-width': 2 }), el('circle', { cx, cy, r: 52, fill: STAHL, stroke: C.INK, 'stroke-width': 2 }));
  s.append(el('rect', { x: cx - 13, y: cy - 66, width: 26, height: 30, fill: GELB, stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, cx - 102, cy, cx + 102, cy); mittellinie(s, cx, cy - 102, cx, cy + 102); moment(s, cx, cy, 30, true);
  const y = 118; rect(s, 320, y - 30, 280, 60); for (const v of [-1, 1]) rect(s, 390, v < 0 ? y - 76 : y + 30, 90, 46, h); rect(s, 398, y - 42, 74, 22, GELB);
  mittellinie(s, 306, y, 614, y);
  line(s, 490, y - 60, 580, y - 60, { stroke: C.V, 'stroke-width': 4, 'marker-end': ref(s, 'V') }); mitte(s, 546, y - 74, 'rutscht', { fill: C.V });
});
/** Schraubenwicklung der äusseren Lage: zu = zieht sich zu, sonst geht sie auf. */
export const wicklung = (): Bild => bild(232, 'Äussere Drahtlage in beiden Drehrichtungen', (s) => {
  [true, false].forEach((zu, i) => {
    const x = 24 + i * 320, y = 100, r = zu ? 36 : 52;
    rect(s, x, y - 30, 270, 60, '#dbe6f2');
    for (let k = 0; k < (zu ? 13 : 9); k++) { const a = x + 14 + k * (zu ? 19 : 27); line(s, a, y + r, a + 14, y - r, { stroke: RAND, 'stroke-width': 8, 'stroke-linecap': 'round' }); line(s, a, y + r, a + 14, y - r, { stroke: STAHL, 'stroke-width': 5, 'stroke-linecap': 'round' }); }
    for (const px of [x + 80, x + 190]) for (const v of [-1, 1]) line(s, px, y + v * (zu ? 82 : 58), px, y + v * (zu ? 46 : 88), { stroke: C.F, 'stroke-width': 3.2, 'marker-end': ref(s, 'F') });
    mitte(s, x + 135, 216, zu ? 'zieht sich zu: presst' : 'geht auf: lose'); 
  });
});
/** Wellenstück i gelb unterlegen: Bild B.kerben bzw. MW.kerben mit n Stücken. */
export const kerbKasten = (b: Bild, i: number): Bild => feld(b, [23 + i * 152, 60, 144, 132]);
export const kerbKastenMw = (b: Bild, i: number, n: number): Bild => feld(b, [(i * 640) / n + 3, 26, 640 / n - 6, 196]);

/** Sicherung am rechten Bolzenende gelb zeigen (Bild MW.bolzen). */
const SITZ: Record<MW.BolzenArt, [number, number, number, number]> = { splint: [424, 80, 52, 140], ring: [422, 92, 26, 116], mutter: [428, 84, 86, 132], halter: [388, 56, 76, 90] };
export const bolzenTeil = Object.assign((b: Bild, a: MW.BolzenArt): Bild => feld(b, SITZ[a]), {
  /** Bild zu Zapfwelle, Spindel, Kardanwelle, Getriebewelle (Reihenfolge der Aufgabe w30). */
  wellen: (i: number, an: boolean): Bild => {
    const b: Bild = [zapfwelle(), (() => drehmaschine()) as Bild, (() => B.gelenkwelle({ teleskop: true })) as Bild, getriebewelle()][i];
    return an ? [feld(b, [148, 108, 96, 66]), feld(b, [100, 86, 114, 60]), ring(ring(b, 150, 83, 26), 470, 160, 26), feld(b, [98, 142, 424, 32])][i] : b;
  },
});

/** Torsionsspannung in der Vollwelle: 0 in der Mitte, grösste am Rand. */
export const tauVoll = (): Bild => bild(222, 'Torsionsspannung in der Vollwelle', (s) => {
  const cx = 210, cy = 112, r = 84, ax = cx + r + 24;
  s.append(el('circle', { cx, cy, r, fill: STAHL, stroke: RAND, 'stroke-width': 1.8 })); mittellinie(s, cx - r - 10, cy, cx + r + 10, cy); mittellinie(s, cx, cy - r - 10, cx, cy + r + 10);
  line(s, ax, cy - r, ax, cy + r, { 'stroke-width': 1.4 });
  for (const v of [-1, 1]) { s.append(el('polygon', { points: `${ax},${cy} ${ax},${cy + v * r} ${ax + 80},${cy + v * r}`, fill: 'rgba(194,24,91,.18)', stroke: C.F, 'stroke-width': 2 })); line(s, cx, cy + v * r, ax, cy + v * r, { stroke: C.GRAU, 'stroke-dasharray': '4 4' }); }
  mitte(s, ax + 92, cy - r + 14, 'τ_t am Rand', { fill: C.F, 'text-anchor': 'start' }); mitte(s, ax + 26, cy + 7, '0 in der Mitte', { 'text-anchor': 'start', fill: C.GRAU });
});
