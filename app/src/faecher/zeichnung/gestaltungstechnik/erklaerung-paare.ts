// Kleine Bildpaare «ohne / mit» zu den Grundregeln einfach, eindeutig, sicher. Für gt39, gtk9 und gtk10.
import { C, el } from '../../../core/draw/svg';
import { dazu, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import { FARBE, M, WERKZEUG, achse, linie, oval, paar, pf, pfBogen, ring, riss, schraffur, strich, weg, wort, type S } from './erklaerung-bilder';

const teil = (g: S, d: string) => weg(g, d, { fill: '#fff' }), teilH = (g: S, d: string) => weg(g, d, { fill: schraffur(g) });
const u = (g: S, t: string, art: 'weg' | 'gut', y = 184) => wort(g, 152, y, t, art, M);
/** Schlecht links, gut rechts. nur = true: rechts bleibt noch leer. */
const zwei = (a: string, s: (g: S) => void, b: string, g: (g: S) => void) => (nur = false): Bild => paar({ t: a, gut: false, z: s }, { t: b, gut: true, z: nur ? (q) => wort(q, 152, 118, '?', 'grau', { ...M, 'font-size': 44 }) : g }, 200);

const schraube = (g: S, t: string, art: 'weg' | 'gut', kopf: number) => { teil(g, `M50,${104 - kopf} H78 V${104 + kopf} H50 Z M78,92 H236 V116 H78 Z`); linie(g, 150, 96, 236, 96, 1.2); linie(g, 150, 112, 236, 112, 1.2); linie(g, 150, 92, 150, 116, 2.4); wort(g, 160, 76, t, art, M); };
const trieb = (g: S) => { teil(g, 'M96,78 L214,88 M96,142 L214,132'); oval(g, 92, 110, 32, 32, WERKZEUG, 1, { stroke: C.INK, 'stroke-width': 2.4 }); oval(g, 214, 110, 22, 22, WERKZEUG, 1, { stroke: C.INK, 'stroke-width': 2.4 }); pfBogen(g, 'M74,118 A20,20 0 1 1 108,120', 'blau', 2.4); };
const mutter = (g: S, y: number) => { teilH(g, 'M40,116 H264 V150 H40 Z'); teil(g, `M136,44 H168 V116 H136 Z`); linie(g, 141, 44, 141, y - 36, 1.2); linie(g, 163, 44, 163, y - 36, 1.2); teil(g, `M112,${y - 36} H192 V${y} H112 Z`); linie(g, 132, y - 36, 132, y, 2.4); linie(g, 172, y - 36, 172, y, 2.4); };
const lager = (g: S, x: number, los: boolean) => { for (const y of [66, 130]) { g.append(el('rect', { x: x - 14, y, width: 28, height: 24, fill: '#fff', stroke: C.INK, 'stroke-width': 2 })); linie(g, x - 9, y + 5, x + 9, y + 19, 1.6); linie(g, x + 9, y + 5, x - 9, y + 19, 1.6); if (!los) { linie(g, x - 18, y - 4, x - 18, y + 24, 5); linie(g, x + 18, y - 4, x + 18, y + 24, 5); } } };
const nabe = (g: S, stift: boolean) => {
  g.append(el('circle', { cx: 152, cy: 112, r: 62, fill: schraffur(g), stroke: C.INK, 'stroke-width': 2.4 }), el('circle', { cx: 152, cy: 112, r: 34, fill: '#fff', stroke: C.INK, 'stroke-width': 2.4 }));
  g.append(el('rect', { x: 142, y: 68, width: 20, height: 22, fill: C.L, stroke: C.INK, 'stroke-width': 2 }));
  if (stift) g.append(el('rect', { x: 90, y: 107, width: 124, height: 10, fill: C.V, stroke: C.INK, 'stroke-width': 1.6 }));
};
const scher = (g: S, bruch: boolean) => {
  achse(g, 24, 112, 284, 112); teilH(g, 'M100,60 H204 V94 H100 Z'); teilH(g, 'M100,130 H204 V164 H100 Z'); teil(g, 'M36,94 H268 V130 H36 Z');
  if (bruch) { g.append(el('rect', { x: 146, y: 56, width: 12, height: 36, fill: C.V, stroke: C.INK, 'stroke-width': 1.6 }), el('rect', { x: 154, y: 96, width: 12, height: 32, fill: C.V, stroke: C.INK, 'stroke-width': 1.6 })); }
};

export const PAAR = {
  normteil: zwei('Sonderteil', (g) => { schraube(g, 'M10 × 47', 'weg', 22); u(g, 'zeichnen und drehen', 'weg', 160); }, 'Normteil', (g) => { schraube(g, 'M10 × 45', 'gut', 24); u(g, 'einfach bestellen', 'gut', 160); }),
  einzelteile: zwei('drei Teile', (g) => { teilH(g, 'M50,56 H62 V140 H50 Z'); teilH(g, 'M242,56 H254 V140 H242 Z'); teilH(g, 'M50,142 H254 V154 H50 Z'); for (const d of ['M62,126 L78,142 H62 Z', 'M242,126 L226,142 H242 Z']) weg(g, d, { fill: C.INK }); ring(g, 68, 134, 17, 'weg'); ring(g, 236, 134, 17, 'weg'); u(g, 'zuschneiden, schweissen', 'weg'); }, 'ein Teil', (g) => { teilH(g, 'M50,56 H62 V128 Q62,142 76,142 H228 Q242,142 242,128 V56 H254 V130 Q254,154 230,154 H74 Q50,154 50,130 Z'); u(g, 'nur biegen', 'gut'); }),
  schutz: zwei('offen', (g) => { trieb(g); ring(g, 196, 90, 18, 'weg'); u(g, 'zieht Finger hinein', 'weg'); }, 'mit Gitter', (g) => { trieb(g); for (let x = 48; x <= 256; x += 16) linie(g, x, 60, x, 158, 1.4, { stroke: C.M }); g.append(el('rect', { x: 44, y: 60, width: 216, height: 98, fill: 'none', stroke: C.M, 'stroke-width': 4 })); u(g, 'niemand kommt hin', 'gut'); }),
  losdrehen: zwei('ungesichert', (g) => { mutter(g, 116); pfBogen(g, 'M206,110 Q234,92 206,72', 'weg'); u(g, 'dreht sich los', 'weg'); }, 'gesichert', (g) => { mutter(g, 104); g.append(el('rect', { x: 104, y: 104, width: 96, height: 12, fill: C.M, stroke: C.INK, 'stroke-width': 1.6 })); linie(g, 104, 112, 200, 108, 1.6); u(g, 'Keilscheiben sperren', 'gut'); }),
  kante: zwei('scharf', (g) => { teilH(g, 'M40,154 V70 H200 V154 Z'); riss(g, 'M200,70 l16,-12 M204,78 l20,-2 M192,64 l2,-18'); u(g, 'schneidet in die Hand', 'weg'); }, 'gebrochen', (g) => { teilH(g, 'M40,154 V70 H176 L200,94 V154 Z'); strich(g, 'M176,70 L200,94', 'gut', 6); u(g, 'keine Schneide', 'gut'); }),
  halter: zwei('links und rechts', (g) => { teil(g, 'M50,60 H66 V134 H124 V150 H50 Z'); teil(g, 'M254,60 H238 V134 H180 V150 H254 Z'); u(g, 'zwei Zeichnungen', 'weg'); }, 'zweimal gleich', (g) => { teil(g, 'M76,60 H92 V134 H126 V150 H42 V134 H76 Z'); teil(g, 'M212,60 H228 V134 H262 V150 H178 V134 H212 Z'); u(g, 'eine Zeichnung', 'gut'); }),
  festlos: zwei('beide fest', (g) => { teil(g, 'M30,92 H274 V128 H30 Z'); lager(g, 80, false); lager(g, 224, false); pf(g, 152, 110, 200, 110, 'weg'); pf(g, 152, 110, 104, 110, 'weg'); u(g, 'warme Welle klemmt', 'weg'); }, 'fest und los', (g) => { teil(g, 'M30,92 H274 V128 H30 Z'); lager(g, 80, false); lager(g, 224, true); pf(g, 170, 110, 262, 110, 'gut'); u(g, 'Welle kann wachsen', 'gut'); }),
  passfeder: zwei('Feder und Stift', (g) => { nabe(g, true); u(g, 'wer trägt wie viel?', 'weg', 194); }, 'nur Passfeder', (g) => { nabe(g, false); u(g, 'ein klarer Weg', 'gut', 194); }),
  scherstift: zwei('ohne Sollbruch', (g) => { scher(g, false); riss(g, 'M210,92 L218,104 L210,114 L219,124 L212,134'); u(g, 'Welle bricht', 'weg', 188); }, 'mit Scherstift', (g) => { scher(g, true); u(g, 'nur der Stift bricht', 'gut', 188); }),
  bezug: zwei('kaum zugänglich', (g) => { linie(g, 30, 160, 274, 160, 4); teil(g, 'M60,60 H244 V120 H166 V136 H138 V120 H60 Z'); strich(g, 'M138,136 H166', 'weg', 6); pf(g, 152, 158, 152, 140, 'weg', 2); u(g, 'liegt nicht sicher auf', 'weg', 186); }, 'gut zugänglich', (g) => { linie(g, 30, 144, 274, 144, 4); teil(g, 'M60,60 H244 V142 H60 Z'); strich(g, 'M60,141 H244', 'gut', 6); u(g, 'liegt auf der Messplatte', 'gut', 176); }),
} as const;
export type PaarName = keyof typeof PAAR;

/** Drei Grundregeln, eine davon markiert. */
export const regel = (i: number | null): Bild => dazu(() => B.grundregeln(), (s) => { if (i !== null) s.append(el('rect', { x: 35 + i * 195, y: 70, width: 180, height: 120, fill: 'none', stroke: FARBE.gut, 'stroke-width': 6 })); });
