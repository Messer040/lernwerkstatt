// Bilder zur Probeklausur Sinnbilder und Normbezeichnungen (Stoff TopDesign Kap. 9). Eigene Zeichnungen, eigene Werte.
import { C, blatt, el, txt, strichpunkt } from '../../../core/draw/svg';
import { kantenSymbol, sammelangabe } from '../../../core/draw/werkstueck';
import { massW } from '../bemassung/bilder';
import { naht } from '../schweissen/bilder';

type S = SVGSVGElement;
const B = 2.5, N = 1;
const muster = (s: S, id: string, w: number, a = 12) => {
  const full = `${s.getAttribute('data-mid')}${id}`;
  s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: a, height: a, patternTransform: `rotate(${w})` },
    el('rect', { width: a, height: a, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: a, stroke: C.INK, 'stroke-width': 1.1 })));
  return `url(#${full})`;
};
const pfad = (s: S, d: string, fill = 'none', w = B) => s.append(el('path', { d, fill, stroke: w ? C.INK : 'none', 'stroke-width': w, 'stroke-linejoin': 'round' }));
const lin = (s: S, x1: number, y1: number, x2: number, y2: number, w = B) => s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w }));
/** Mittellinie mit Symmetriezeichen (zwei kurze Striche): gezeichnet ist nur die obere Hälfte. */
const achse = (s: S, x1: number, x2: number, y: number) => {
  s.append(el('line', { x1, y1: y, x2, y2: y, stroke: C.INK, 'stroke-width': N, 'stroke-dasharray': strichpunkt(Math.abs(x2 - x1)) }));
  for (const x of [x1 + 6, x1 + 12, x2 - 12, x2 - 6]) lin(s, x, y - 9, x, y + 9, N);
};
const name = (s: S, x: number, y: number, t: string, zx: number, zy: number) => {
  txt(s, x, y, t, { 'font-size': 19 });
  const links = zx < x;
  lin(s, links ? x - 5 : x + t.length * 10.5, y - 6, zx, zy, N);
  s.append(el('circle', { cx: zx, cy: zy, r: 3.5, fill: C.INK }));
};

export type LFehler = 'kugel' | 'ringe' | 'welle' | 'gehaeuse';
/** Wellenende mit Rillenkugellager und Sicherungsring, obere Hälfte. Mit Gehäuse oder mit Massen a, n, L. */
export function lager(o: { fehler?: LFehler; masse?: [string, string, string] } = {}): S {
  const s = blatt(o.masse ? 350 : 370, 'Wellenende mit Rillenkugellager und Sicherungsring, obere Hälfte');
  const f = o.fehler, dy = o.masse ? -10 : 0, cy = 335 + dy, yW = 225 + dy, yL = 115 + dy, x1 = 270, x2 = 370, xE = 190, xn = 258;
  const hl = muster(s, 'kl', 45), hr = muster(s, 'kr', -45), hf = muster(s, 'kf', 45, 8);
  // Welle: Ansicht, nicht geschnitten. Nut für den Ring, rechts die Schulter und eine Bruchlinie
  pfad(s, `M${xE},${cy} L${xE},${yW + 8} L${xE + 8},${yW} L${xn},${yW} L${xn},${yW + 9} L${x1},${yW + 9} L${x1},${yW} L${x2},${yW} L${x2},${yW - 32} L500,${yW - 32} C488,${yW} 512,${yW + 50} 500,${cy}`, f === 'welle' ? hf : '#fff', B);
  lin(s, xE + 8, yW, xE + 8, cy); lin(s, xn, yW + 9, xn, cy); lin(s, x1, yW + 9, x1, cy); lin(s, x2, yW, x2, cy);
  // Gehäuse: Sitz für den Aussenring, Schulter rechts
  if (!o.masse) {
    pfad(s, `M200,${yL - 62} L470,${yL - 62} L470,${yL + 18} L${x2},${yL + 18} L${x2},${yL} L200,${yL} Z`, f === 'gehaeuse' ? hl : hr);
    // Bohrungskante an beiden Stirnseiten bis zur Welle (TB S. 74)
    lin(s, 200, yL, 200, yW); lin(s, 470, yL + 18, 470, yW - 32);
  }
  // Lager: Innen- und Aussenring gleich schraffiert, Kugel weiss
  const rk = 31, ym = (yL + yW) / 2, ring = 35, xm = (x1 + x2) / 2;
  pfad(s, `M${x1},${yL} L${x2},${yL} L${x2},${yL + ring} L${x1},${yL + ring} Z`, hl);
  pfad(s, `M${x1},${yW - ring} L${x2},${yW - ring} L${x2},${yW} L${x1},${yW} Z`, f === 'ringe' ? hr : hl);
  s.append(el('circle', { cx: xm, cy: ym, r: rk, fill: f === 'kugel' ? hf : '#fff', stroke: C.INK, 'stroke-width': B }));
  // Sicherungsring: schmale Schnittfläche, geschwärzt
  pfad(s, `M${xn + 1},${yW + 9} L${x1},${yW + 9} L${x1},${yW - 24} L${xn + 1},${yW - 24} Z`, C.INK, 1);
  achse(s, 160, 535, cy);
  if (o.masse) {
    const [a, n, L] = o.masse;
    massW(s, xn, x2, 76, a, yW - 26, yL);
    massW(s, xE, xn, 76, n, yW, yW - 26);
    massW(s, xE, x2, 34, L, yW, yL);
  } else {
    name(s, 530, 100, 'Gehäuse', 455, 85); name(s, 530, 170, 'Aussenring', x2 - 8, yL + 26);
    name(s, 530, 290, 'Welle', 440, 265); name(s, 20, 195, 'Sicherungsring', xn + 6, yW - 14);
  }
  return s;
}

/** Wellendurchgang mit dem vereinfachten Sinnbild für den Radial-Wellendichtring. Öl links oder rechts. */
export function rwdrSinnbild(oel: 'links' | 'rechts'): S {
  const s = blatt(300, 'Welle mit Radial-Wellendichtring als Sinnbild, obere Hälfte');
  const h = muster(s, 'rw', 45), cy = 265, yW = 190, yB = 110, xa = 265, xb = 375;
  pfad(s, `M240,30 L400,30 L400,${yB} L240,${yB} Z`, h);
  pfad(s, `M70,${cy} L70,${yW} L570,${yW} L570,${cy}`, '#fff', 0);
  lin(s, 70, yW, 570, yW);
  for (const x of [240, 400]) lin(s, x, yB, x, yW); // Bohrungskante an beiden Stirnseiten des Gehäuses (TB S. 74)
  pfad(s, `M70,${yW} C58,${yW + 25} 82,${yW + 50} 70,${cy}`, 'none', N); pfad(s, `M570,${yW} C558,${yW + 25} 582,${yW + 50} 570,${cy}`, 'none', N);
  // Sinnbild: Rechteck breit, Diagonalkreuz schmal
  pfad(s, `M${xa},${yB} L${xb},${yB} L${xb},${yW} L${xa},${yW} Z`, '#fff');
  lin(s, xa + 14, yB + 10, xb - 14, yW - 10, N); lin(s, xa + 14, yW - 10, xb - 14, yB + 10, N);
  achse(s, 40, 600, cy);
  const m = { 'font-size': 22, 'text-anchor': 'middle', 'font-weight': 600 };
  txt(s, 150, 140, oel === 'links' ? 'Öl' : 'Luft', { ...m, fill: oel === 'links' ? C.V : C.GRAU });
  txt(s, 490, 140, oel === 'rechts' ? 'Öl' : 'Luft', { ...m, fill: oel === 'rechts' ? C.V : C.GRAU });
  return s;
}

/** Sammelangabe für Aussenkanten mit einer Ausnahme in Klammern und Sammelangabe für Innenkanten. */
export function kantenAngabe(a: string, b: string, i: string): S {
  const s = blatt(150, 'Sammelangaben für Werkstückkanten neben dem Schriftfeld');
  sammelangabe(s, 70, 95, 'aussen', a);
  kantenSymbol(s, 222, 70, { a1: b, klammer: true, ohnePfeil: true });
  sammelangabe(s, 430, 95, 'innen', i);
  return s;
}

/** T-Stoss mit Schweissangabe. Der Pfeil zeigt auf die rechte Seite. loes zeichnet die Naht. */
export function tAngabe(p: { a: number; n: number; l: number; e: number; nr: string; gegen: boolean }, loes = false): S {
  const s = blatt(300, 'T-Stoss mit Schweissangabe');
  const h1 = muster(s, 'ta', 45), h2 = muster(s, 'tb', -45);
  pfad(s, 'M60,220 L360,220 L360,262 L60,262 Z', h1);
  pfad(s, 'M170,60 L206,60 L206,220 L170,220 Z', h2);
  if (loes) pfad(s, p.gegen ? 'M170,220 L142,220 L170,192 Z' : 'M206,220 L234,220 L206,192 Z', C.INK, 1);
  naht(s, { x: 290, y: 110, ziel: [loes && !p.gegen ? 222 : 209, loes && !p.gegen ? 203 : 216], L: 270, sym: 'kehl', seite: p.gegen ? 'gegen' : 'pfeil', mass: `a${p.a}`, rechts: `${p.n}×${p.l} (${p.e})`, gabel: [p.nr], symX: 350, u: 3.4 });
  return s;
}
