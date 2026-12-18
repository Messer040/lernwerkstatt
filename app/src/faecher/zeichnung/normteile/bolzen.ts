// Bolzenverbindung zeichnen (nach Machine World S. 41, Aufgabe 2.3.6). Eigenes Teil: Gabel (1), Stange (2), Bolzen (3), Scheibe (4), Splint (5).
// Masse: Bolzen mit Kopf ISO 2341 Form B TB S. 250, Scheibe ISO 8738 TB S. 247, Splint ISO 1234 NA S. 273 (Darstellung Fig. 273/4).
import { task, type Task } from '../../../core/types';
import { C, blatt, el, txt, strichpunkt } from '../../../core/draw/svg';
import { fmt, mischen, pick } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';

type S = SVGSVGElement;
export interface Bolzen { d: number; dl: number; dk: number; k: number; le: number; h: number; ds: number; W: number }
/** d Bolzen, dl Splintloch, dk × k Kopf, le Lochmitte bis Ende (TB S. 250); h × ds Scheibe (TB S. 247); W = Breite der Gabel (eigenes Mass). */
export const BOLZEN: Bolzen[] = [
  { d: 16, dl: 4, dk: 25, k: 4.5, le: 6, h: 3, ds: 24, W: 56 },
  { d: 10, dl: 3.2, dk: 18, k: 4, le: 4.5, h: 2.5, ds: 18, W: 40 },
  { d: 12, dl: 3.2, dk: 20, k: 4, le: 5.5, h: 3, ds: 20, W: 46 },
  { d: 20, dl: 5, dk: 30, k: 5, le: 8, h: 4, ds: 30, W: 60 },
  { d: 24, dl: 6.3, dk: 36, k: 6, le: 9, h: 4, ds: 37, W: 70 },
];
export const lMin = (b: Bolzen) => b.W + b.h + b.dl / 2 + b.le;
/** Nennlängen 40 … 95 in Schritten von 5 (TB S. 250). */
export const lNorm = (b: Bolzen) => Math.ceil(lMin(b) / 5) * 5;

export type BFehler = 'schraffiert' | 'gabel' | 'scheibe' | 'splint' | 'kanten' | 'gleich';
const B = 2.5, N = 1;

export function bolzenBild(b: Bolzen, o: { leer?: boolean; fehler?: BFehler; nummern?: boolean } = {}): S {
  const s = blatt(400, o.leer ? 'Gabel und Stange im Schnitt, ohne Bolzen' : 'Bolzenverbindung im Schnitt');
  const muster = (id: string, w: number, a: number) => {
    const full = `${s.getAttribute('data-mid')}${id}`;
    s.querySelector('defs')!.append(el('pattern', { id: full, patternUnits: 'userSpaceOnUse', width: a, height: a, patternTransform: `rotate(${w})` },
      el('rect', { width: a, height: a, fill: '#fff' }), el('line', { x1: 0, y1: 0, x2: 0, y2: a, stroke: C.INK, 'stroke-width': 1.1 })));
    return `url(#${full})`;
  };
  const f = o.fehler, h1 = muster('b1', 45, 13), h2 = muster('b2', f === 'gleich' ? 45 : -45, 13), h3 = muster('b3', 45, 7), h1b = muster('b4', -45, 8);
  const L = (x1: number, y1: number, x2: number, y2: number, w = B) => s.append(el('line', { x1, y1, x2, y2, stroke: C.INK, 'stroke-width': w }));
  const R = (x: number, y: number, w: number, h: number, fill: string, sw = B) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: sw ? C.INK : 'none', 'stroke-width': sw }));
  const P = (d: string, fill = 'none', sw = B) => s.append(el('path', { d, fill, stroke: sw ? C.INK : 'none', 'stroke-width': sw, 'stroke-linejoin': 'round' }));
  const l = lNorm(b), q = 330 / (l + b.k), x0 = 130 + b.k * q, cy = 190, r = (b.d / 2) * q;
  const X = (mm: number) => x0 + mm * q, w1 = b.W / 4, x1 = X(0), x2 = X(w1), x3 = X(b.W - w1), x4 = X(b.W);
  const yo = cy - r - 56, yi = cy + r + 60, yu = yi + 46;
  // Gabel (ein Teil: überall gleiche Schraffur) und Stange
  P(`M${x1},${yo} L${x2},${yo} L${x2},${yi} L${x3},${yi} L${x3},${yo} L${x4},${yo} L${x4},${yu} L${x1},${yu} Z`, h1);
  if (f === 'gabel') { P(`M${x3},${yo} L${x4},${yo} L${x4},${yu} L${x3},${yu} Z`, h1b, 0); P(`M${x3},${yo} L${x4},${yo} L${x4},${yu}`); L(x3, yi, x3, yo); }
  const ys1 = yo - 48, ys2 = yi - 16, fs = 14;
  P(`M${x2},${ys1 + fs} L${x2 + fs},${ys1} L${x3 - fs},${ys1} L${x3},${ys1 + fs} L${x3},${ys2 - fs} L${x3 - fs},${ys2} L${x2 + fs},${ys2} L${x2},${ys2 - fs} Z`, h2);
  const achse = () => s.append(el('line', { x1: X(-b.k) - 22, y1: cy, x2: X(l) + 22, y2: cy, stroke: C.INK, 'stroke-width': N, 'stroke-dasharray': strichpunkt(X(l) - X(-b.k) + 44) }));
  if (o.leer) {
    R(x1 + 1.2, cy - r, x4 - x1 - 2.4, 2 * r, '#fff', 0); L(x1, cy - r, x1, cy + r); L(x4, cy - r, x4, cy + r); L(x2, cy - r, x2, cy + r); L(x3, cy - r, x3, cy + r);
    L(x1, cy - r, x4, cy - r); L(x1, cy + r, x4, cy + r);
    achse();
  } else {
    // Bolzen mit Kopf: nicht geschnitten
    const fill = f === 'schraffiert' ? h3 : '#fff', c = Math.max(4, q * b.d * 0.09), rk = (b.dk / 2) * q;
    P(`M${x1},${cy - rk} L${X(-b.k) + 4},${cy - rk} L${X(-b.k)},${cy - rk + 4} L${X(-b.k)},${cy + rk - 4} L${X(-b.k) + 4},${cy + rk} L${x1},${cy + rk} Z`, fill);
    P(`M${x1},${cy - r} L${X(l) - c},${cy - r} L${X(l)},${cy - r + c} L${X(l)},${cy + r - c} L${X(l) - c},${cy + r} L${x1},${cy + r} Z`, fill);
    L(X(l) - c, cy - r, X(l) - c, cy + r);
    if (f === 'kanten') { L(x2, cy - r, x2, cy + r); L(x3, cy - r, x3, cy + r); L(x4, cy - r, x4, cy + r); }
    // Scheibe nur auf der Splintseite, nicht geschnitten
    const rs = (b.ds / 2) * q;
    if (f !== 'scheibe') for (const v of [-1, 1]) R(x4, v < 0 ? cy - rs : cy + r, b.h * q, rs - r, '#fff');
    // Splint von der Seite: ragt oben und unten vor (NA Fig. 273/4)
    if (f !== 'splint') {
      const xs = X(l - b.le), g = (b.dl / 2) * q, ueber = 9 * q;
      P(`M${xs - g},${cy - r} L${xs - g},${cy - r - ueber + g} A${g},${g} 0 0 1 ${xs + g},${cy - r - ueber + g} L${xs + g},${cy - r}`, '#fff', 2);
      P(`M${xs - g},${cy + r} L${xs - g},${cy + r + ueber} L${xs + g},${cy + r + ueber} L${xs + g},${cy + r}`, '#fff', 2);
      L(xs, cy + r, xs, cy + r + ueber, N);
    }
    achse();
  }
  if (o.nummern !== false) {
    const nr = (n: string, zx: number, zy: number, x: number, y: number) => {
      L(zx, zy, x, y, N); s.append(el('circle', { cx: zx, cy: zy, r: 3.5, fill: C.INK }));
      txt(s, x + (x < zx ? -10 : 10), y + 8, n, { 'font-size': 24, 'text-anchor': x < zx ? 'end' : 'start' });
    };
    nr('1', x1 + 20, yu - 22, 70, yu - 4); nr('2', (x2 + x3) / 2, ys1 + 22, x4 + 60, ys1 + 12);
    if (!o.leer) {
      nr('3', X(b.W * 0.12), cy - r * 0.45, 70, 70);
      if (f !== 'scheibe') nr('4', X(b.W + b.h / 2), cy + (r + (b.ds / 2) * q) / 2, 560, yu - 10);
      if (f !== 'splint') nr('5', X(l - b.le), cy - r - 5 * q, 570, 110);
    }
  }
  return s;
}

export const BFEHLER: Record<BFehler, [string, string]> = {
  schraffiert: ['Der Bolzen ist schraffiert.', 'Bolzen werden längs nicht geschnitten. Sie bleiben weiss.'],
  gabel: ['Die Gabel ist zweimal anders schraffiert.', 'Die Gabel ist ein einziges Teil. Alle ihre Schnittflächen haben die gleiche Schraffur.'],
  scheibe: ['Die Scheibe vor dem Splint fehlt.', 'Auf der Splintseite gehört eine Scheibe zwischen Gabel und Splint.'],
  splint: ['Der Splint am Bolzenende fehlt.', 'Ohne Splint rutscht der Bolzen heraus. Er steckt im Querloch am Bolzenende.'],
  kanten: ['Kanten der Gabel laufen durch den Bolzen.', 'Der Bolzen liegt vor diesen Kanten und verdeckt sie.'],
  gleich: ['Gabel und Stange sind gleich schraffiert.', 'Angrenzende Teile erhalten verschiedene Schraffuren (Richtung oder Abstand).'],
};
const ALLE = Object.keys(BFEHLER) as BFehler[];
const reihen = (n: number) => [...Array(n)].map(() => mische(6));

export const AUFGABEN_BOLZEN: Task[] = [
  task({
    id: 'nt18', karte: 'bolzen', stufe: 2, familie: 'bild', title: 'Bolzenverbindung zeichnen',
    src: 'nach Machine World S. 41 (2.3.6); TB S. 247, 250; NA S. 273',
    gen: () => ({ b: pick(BOLZEN), o: reihen(4) }),
    draw: (p) => bolzenBild(p.b, { leer: true }),
    loesungsbild: (p) => bolzenBild(p.b),
    text: (p) => `Die Stange (2) sitzt drehbar in der Gabel (1). Die Gabel ist ${p.b.W} mm breit. Verbinde beide mit einem Bolzen mit Kopf ⌀${p.b.d}, Form B mit Splintloch ⌀${fmt(p.b.dl)}. Dazu kommen eine Scheibe (${fmt(p.b.h)} mm dick) und ein Splint. Der Abstand von der Lochmitte bis zum Bolzenende ist l<sub>e</sub> = ${fmt(p.b.le)} mm. <b>Zeichne die Verbindung zuerst auf Papier.</b> Beantworte dann die Fragen und vergleiche mit dem Lösungsbild.`,
    asks: (p) => [
      { k: 'a) Mindestlänge des Bolzens, wenn der Splint an der Scheibe anliegt', unit: 'mm', v: lMin(p.b), d: 2, tol: 0.001 },
      { k: 'b) Nächste Nennlänge (Nennlängen 40, 45, 50 … 95 mm)', unit: 'mm', v: lNorm(p.b), d: 0, exakt: true },
      wahl('c) Wo sitzt die Scheibe?', p.o[0], 'nur auf der Splintseite', [
        ['nur auf der Kopfseite', 'Der Kopf liegt direkt an der Gabel an. Die Scheibe gehört vor den Splint.'],
        ['auf beiden Seiten', 'Der Kopf braucht keine Scheibe. Sie gehört nur vor den Splint.'],
        ['zwischen Gabel und Stange', 'Dort wäre sie ein Distanzring. Die Scheibe gehört vor den Splint.'],
      ]),
      wahl('d) Welche Teile schraffierst du im Längsschnitt?', p.o[1], 'nur Gabel und Stange', [
        ['Gabel, Stange und Bolzen', 'Bolzen werden längs nicht geschnitten.'],
        ['Gabel, Stange und Scheibe', 'Scheiben werden längs nicht geschnitten, wie Bolzen und Splinte.'],
        ['nur Bolzen und Splint', 'Genau umgekehrt: Normteile bleiben Ansicht, Gabel und Stange sind geschnitten.'],
      ]),
      wahl('e) Wie schraffierst du die zwei Schenkel der Gabel?', p.o[2], 'beide gleich, die Stange anders', [
        ['beide verschieden, die Stange leer', 'Die Gabel ist ein Teil: überall gleiche Schraffur. Die Stange ist auch geschnitten.'],
        ['beide verschieden, die Stange anders', 'Beide Schenkel gehören zum gleichen Teil. Sie haben die gleiche Schraffur.'],
        ['beide gleich, die Stange auch gleich', 'Angrenzende Teile müssen sich unterscheiden: Richtung oder Abstand ändern.'],
      ]),
      wahl('f) Was ist von der Trennfuge Gabel–Stange hinter dem Bolzen zu sehen?', p.o[3], 'nichts', [
        ['eine Strichlinie', 'Verdeckte Kanten lässt man hier weg. Der Bolzen verdeckt die Fuge.'],
        ['eine Volllinie', 'Der Bolzen liegt davor und verdeckt die Fuge.'],
        ['ein Spalt', 'Der Bolzen liegt davor und verdeckt die Fuge.'],
      ]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.b.W + p.b.h, msg: 'So endet der Bolzen bei der Scheibe. Das Splintloch und das Ende l_e fehlen noch.' },
      { ask: 0, v: p.b.W + p.b.h + p.b.le, msg: 'l_e geht nur bis zur Lochmitte. Das halbe Splintloch fehlt.' },
      { ask: 0, v: p.b.W + p.b.h + p.b.dl + p.b.le, msg: 'l_e beginnt in der Lochmitte. Nur das halbe Splintloch dazuzählen.' },
    ],
    tipps: () => ['Beginne mit der Mittellinie. Zeichne dann Bolzen, Scheibe und Splint.', 'Länge unter dem Kopf: Gabel + Scheibe + halbes Splintloch + l_e.', 'Der Bolzen verdeckt alles hinter sich. Bolzen, Scheibe und Splint schneidet man längs nicht.'],
    loesung: (p) => [
      'l = W + h + d_l : 2 + l_e',
      `a) l = ${p.b.W} + ${fmt(p.b.h)} + ${fmt(p.b.dl)} : 2 + ${fmt(p.b.le)} = ${fmt(lMin(p.b), 2)} mm.`,
      `b) Aufrunden auf die nächste Nennlänge: ${lNorm(p.b)} mm. Bezeichnung: Bolzen ISO 2341-B-${p.b.d}×${lNorm(p.b)}-St.`,
      'c) Die Scheibe sitzt nur auf der Splintseite.',
      'd) Bolzen, Scheibe und Splint bleiben weiss. e) Die Gabel ist ein Teil: beide Schenkel gleich. Die Stange bekommt eine andere Schraffur.',
      'f) Der Bolzen verdeckt die Trennfuge. Die Bohrung und der Bolzen haben den gleichen Nenndurchmesser: nur eine Linie, kein Spalt.',
    ],
  }),
  task({
    id: 'nt19', karte: 'bolzen', stufe: 2, familie: 'fehler', title: 'Bolzenverbindung: Fehler in der Skizze',
    src: 'nach Machine World S. 41 (2.3.6); NA S. 273',
    gen: () => {
      const f = pick(ALLE);
      return { b: pick(BOLZEN), f, w: mischen(ALLE.filter((x) => x !== f)).slice(0, 3), o: reihen(1) };
    },
    draw: (p) => bolzenBild(p.b, { fehler: p.f, nummern: false }),
    loesungsbild: (p) => bolzenBild(p.b),
    text: () => 'Ein Bolzen mit Kopf verbindet die Stange mit der Gabel. Scheibe und Splint sichern ihn. Die Skizze hat genau einen Fehler. Welchen?',
    asks: (p) => [wahl('Fehler', p.o[0], BFEHLER[p.f as BFehler][0], p.w.map((x: BFehler) => [BFEHLER[x][0], 'Diese Stelle ist hier richtig. Schau noch einmal genau hin.'] as [string, string]))],
    tipps: () => ['Prüfe zuerst die Schraffur: Was ist geschnitten, was nicht?', 'Prüfe dann, ob alle Teile da sind: Kopf, Bolzen, Scheibe, Splint.', 'Prüfe zuletzt die Kanten: Was verdeckt der Bolzen?'],
    loesung: (p) => [BFEHLER[p.f as BFehler][0], `Richtig: ${BFEHLER[p.f as BFehler][1]}`],
  }),
];
