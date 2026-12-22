// Lernkarte «Elektromagnet» (Vertiefung, Abgleich mit dem Arbeitsbuch Physik, 22.12.2026): Pole einer Spule, Kraft auf einen Leiter.
// Aufgabenlogik nach Arbeitsbuch Physik 8.2 (160, 161/1–5). Eigene Texte, Werte und Bilder.
// Regeln: Spule = rechte Hand umfasst sie, Finger in Stromrichtung, Daumen zum Nordpol.
// Leiter = rechte Hand, Daumen Strom, Zeigefinger Magnetfeld, Mittelfinger Kraft (F = I × B).
// Referenz im Bildkatalog: K0708 (Stabmagnet), K0709 (Strom hinein/heraus), K0711 (Schwingspule).
import { task, type Task } from '../../../core/types';
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';
import { eq, f, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';

const AP = 'nach Arbeitsbuch Physik ';
const T = (s: SVGSVGElement, x: number, y: number, t: string, a: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 21, ...a });
const M = { 'text-anchor': 'middle', 'font-weight': 600 };
const NORD = '#f3b6a6', SUED = '#b5d5f0';

/** Nordpol links? Vorne aufwärts fliessender Strom gibt links den Nordpol (Achse = z × y = −x). */
export const nordLinks = (hinauf: boolean) => hinauf;
/** Kraft nach oben? F = I × B. hinein = Strom ins Bild, nordL = Nordpol links (Feld nach rechts). */
export const kraftOben = (hinein: boolean, nordL: boolean) => hinein !== nordL;
/** Kraft in N auf n Leiterstücke der Länge lm (in m). */
export const kraftLeiter = (B: number, I: number, lm: number, n = 1) => B * I * lm * n;

/** Spule mit Eisenkern von vorne. hinauf = Strom in den vorderen Drähten nach oben. pole = Pole und Feldlinien zeigen. */
export function spule(hinauf: boolean, pole = false) {
  const s = blatt(402, 'Spule mit Eisenkern, Stromrichtung in den vorderen Drähten');
  const y1 = 130, y2 = 200, n = 6;
  if (pole) {
    const nl = nordLinks(hinauf);
    for (const [ry, sg] of [[92, -1], [92, 1]] as const) {
      const y = sg < 0 ? y1 + 12 : y2 - 12, d = `M130,${y}C20,${y + sg * ry} 180,${y + sg * ry * 1.3} 320,${y + sg * ry * 1.3}S620,${y + sg * ry} 510,${y}`;
      s.append(el('path', { d, fill: 'none', stroke: C.V, 'stroke-width': 2 }));
      // Feldlinien laufen aussen vom Nordpol zum Südpol
      const yy = y + sg * ry * 1.3;
      line(s, nl ? 306 : 334, yy, nl ? 330 : 310, yy, { stroke: C.V, 'stroke-width': 3, 'marker-end': ref(s, 'V') });
    }
  }
  // Rechter Anschluss läuft hinten am Kern hinunter
  s.append(el('path', { d: `M432,${y1 - 12}q22,2 22,30V362`, fill: 'none', stroke: '#b4632a', 'stroke-width': 5 }));
  s.append(el('rect', { x: 130, y: y1, width: 380, height: y2 - y1, fill: '#d7dbe2', stroke: C.INK, 'stroke-width': 2 }));
  if (pole) {
    const nl = nordLinks(hinauf);
    s.append(el('rect', { x: 130, y: y1, width: 44, height: y2 - y1, fill: nl ? NORD : SUED, stroke: C.INK, 'stroke-width': 2 }), el('rect', { x: 466, y: y1, width: 44, height: y2 - y1, fill: nl ? SUED : NORD, stroke: C.INK, 'stroke-width': 2 }));
    T(s, 152, 172, nl ? 'N' : 'S', M); T(s, 488, 172, nl ? 'S' : 'N', M);
  }
  for (let i = 0; i < n; i++) {
    const x = 206 + i * 42;
    line(s, x, y2 + 12, x + 16, y1 - 12, { stroke: '#b4632a', 'stroke-width': 8, 'stroke-linecap': 'round' });
    const a = [x + 3.5, y2 - 14], b = [x + 12.5, y1 + 14];
    const [p, q] = hinauf ? [a, b] : [b, a];
    if (i % 2 === 0) line(s, p[0], p[1], q[0], q[1], { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
  }
  // Linker Anschluss
  line(s, 206, y2 + 12, 206, 362, { stroke: '#b4632a', 'stroke-width': 5 });
  const pf = (x: number, auf: boolean) => line(s, x, auf ? 366 : 318, x, auf ? 318 : 366, { stroke: C.M, 'stroke-width': 3, 'marker-end': ref(s, 'M') });
  pf(186, hinauf); pf(474, !hinauf);
  T(s, 170, 350, 'I', { fill: C.M, 'font-weight': 600, 'text-anchor': 'end' }); T(s, 490, 350, 'I', { fill: C.M, 'font-weight': 600 });
  T(s, 206, 390, hinauf ? '+' : '−', M); T(s, 454, 390, hinauf ? '−' : '+', M);
  if (!pole) { T(s, 100, 172, '1', M); T(s, 540, 172, '2', M); }
  return s;
}

/** Leiter (Kreis) zwischen zwei Magnetpolen. hinein: Kreuz, sonst Punkt. */
export function leiter(hinein: boolean, nordL: boolean, kraft = false) {
  const s = blatt(330, 'Stromdurchflossener Leiter zwischen zwei Magnetpolen');
  for (const [x, n] of [[40, nordL], [450, !nordL]] as const) {
    s.append(el('rect', { x, y: 80, width: 150, height: 170, fill: n ? NORD : SUED, stroke: C.INK, 'stroke-width': 2 }));
    T(s, x + 75, 174, n ? 'N' : 'S', { ...M, 'font-size': 30 });
  }
  for (const y of [105, 135, 195, 225]) line(s, nordL ? 200 : 440, y, nordL ? 440 : 200, y, { stroke: C.V, 'stroke-width': 2.4, 'marker-end': ref(s, 'V') });
  T(s, 214, 96, 'B', { fill: C.V, 'font-weight': 600 });
  s.append(el('circle', { cx: 320, cy: 165, r: 20, fill: '#fff', stroke: C.INK, 'stroke-width': 2.5 }));
  if (hinein) { line(s, 307, 152, 333, 178, { stroke: C.M, 'stroke-width': 4 }); line(s, 307, 178, 333, 152, { stroke: C.M, 'stroke-width': 4 }); } else s.append(el('circle', { cx: 320, cy: 165, r: 6, fill: C.M }));
  T(s, 348, 172, 'I', { fill: C.M, 'font-weight': 600 });
  if (kraft) {
    const o = kraftOben(hinein, nordL);
    line(s, 320, o ? 143 : 187, 320, o ? 44 : 286, { stroke: C.F, 'stroke-width': 4, 'marker-end': ref(s, 'F') });
    T(s, 336, o ? 58 : 284, 'F', { fill: C.F, 'font-weight': 600 });
  }
  T(s, 320, 318, hinein ? 'Kreuz: Strom fliesst ins Bild hinein' : 'Punkt: Strom fliesst aus dem Bild heraus', { 'text-anchor': 'middle', fill: C.GRAU });
  return s;
}

const RE19: Task = task({
  id: 're19', karte: 'magnet', stufe: 2, familie: 'bild', title: 'Spule: Wo ist der Nordpol?', src: `${AP}160 (Regel) und 161/4, nur qualitativ`,
  gen: () => ({ auf: pick([true, false]), o: ord(3, 3, 5) }),
  draw: (p) => spule(p.auf),
  text: () => 'Eine Spule mit Eisenkern wird von Gleichstrom durchflossen. Die grünen Pfeile zeigen den Strom in den vorderen Drähten. Regel: Umfasse die Spule mit der rechten Hand. Die Finger zeigen in Stromrichtung, der Daumen zeigt zum Nordpol. a) Wo ist der Nordpol? b) Du drehst die Batterie um. Was passiert mit den Polen und mit einem Eisenanker? c) Wie wird der Elektromagnet am stärksten?',
  asks: (p) => {
    const nl = nordLinks(p.auf), r = nl ? 'am Ende 1 (links)' : 'am Ende 2 (rechts)', x = nl ? 'am Ende 2 (rechts)' : 'am Ende 1 (links)';
    return [
      W('a) Nordpol', p.o[0], r, [[x, 'Dort ist der Südpol. Finger der rechten Hand vorne in Pfeilrichtung legen, dann auf den Daumen schauen.'], ['in der Mitte der Spule', 'Die Pole sind an den Enden, wo die Feldlinien aus dem Kern austreten und wieder eintreten.']]),
      W('b) Batterie umgedreht', p.o[1], 'Pole vertauscht, der Anker wird angezogen', [
        ['Pole vertauscht, der Anker wird abgestossen', 'Eisen ohne eigenen Magnetismus wird von beiden Polen angezogen.'],
        ['Pole bleiben gleich, der Anker wird angezogen', 'Fliesst der Strom andersherum, zeigt auch der Daumen andersherum.'],
      ]),
      W('c) Am stärksten', p.o[2], 'viele Windungen, grosser Strom, Eisenkern', [
        ['viele Windungen, grosser Strom, Kupferkern', 'Kupfer verstärkt das Magnetfeld nicht. Es braucht Eisen.'],
        ['viele Windungen, kleiner Strom, Eisenkern', 'Mehr Strom gibt ein stärkeres Feld, nicht weniger.'],
        ['wenige Windungen, grosser Strom, Eisenkern', 'Jede Windung verstärkt das Feld. Also viele Windungen.'],
        ['viele Windungen, grosser Strom, Luftkern', 'Ohne Eisenkern ist das Feld viel schwächer.'],
      ]),
    ];
  },
  tipps: (p) => [`In den vorderen Drähten fliesst der Strom nach ${p.auf ? 'oben' : 'unten'}. Lege die Finger der rechten Hand so um die Spule.`, 'Der Daumen zeigt entlang der Spule zu einem Ende. Dort ist N.', 'Denke bei b) an ein Relais: Zieht es auch an, wenn man A1 und A2 vertauscht?'],
  loesung: (p) => [
    `a) Vorne fliesst der Strom nach ${p.auf ? 'oben' : 'unten'}. Der Daumen der rechten Hand zeigt nach ${nordLinks(p.auf) ? 'links' : 'rechts'}. Dort ist der <b>Nordpol</b>. Aussen laufen die Feldlinien vom Nordpol zum Südpol.`,
    'b) Strom umgekehrt, also Pole vertauscht. Weiches Eisen wird aber immer angezogen. Darum zieht ein einfaches Relais bei beiden Stromrichtungen an.',
    'c) Viele Windungen, grosser Strom und ein Eisenkern. So arbeiten Relais, Magnetventil und Hubmagnet.',
  ],
  loesungsbild: (p) => spule(p.auf, true),
});

const RI = ['nach oben', 'nach unten', 'nach links zum Pol', 'nach rechts zum Pol'];
const RE20: Task = task({
  id: 're20', karte: 'magnet', stufe: 3, familie: 'bild', title: 'Motorprinzip: Wohin wird der Leiter gedrückt?', src: `${AP}161/2–5 (eigene Werte)`,
  gen: () => ({ rein: pick([true, false]), nl: pick([true, false]), B: pick([0.2, 0.4, 0.5, 0.8]), I: pick([2, 3, 5, 10]), l: pick([30, 40, 50, 80]), n: pick([50, 100, 200]), o: ord(4, 3) }),
  draw: (p) => leiter(p.rein, p.nl),
  text: (p) => `In einem Gleichstrommotor liegt ein Leiter zwischen zwei Magnetpolen. Das Feld läuft vom Nordpol zum Südpol. Regel mit der rechten Hand: Daumen = Strom I, Zeigefinger = Magnetfeld B, Mittelfinger = Kraft F. a) In welche Richtung zeigt die Kraft auf den Leiter? b) Die Flussdichte ist B = ${fmt(p.B)} T, der Strom ${m('I = ' + p.I + ' A')}. Im Feld liegen ${p.n} solche Leiterstücke mit je l = ${p.l} mm. Wie gross ist die Kraft zusammen (F = B · I · l pro Leiterstück)? c) Man vertauscht den Strom <b>und</b> die Magnetpole. Was macht die Kraft?`,
  asks: (p) => { const o = kraftOben(p.rein, p.nl); return [
    W('a) Kraft', p.o[0], RI[o ? 0 : 1], [[RI[o ? 1 : 0], 'Genau umgekehrt. Prüfe, ob du die rechte Hand nimmst und der Daumen in Stromrichtung zeigt.'], [RI[2], 'Die Kraft steht senkrecht auf dem Feld. Sie zeigt nie zu einem Pol.'], [RI[3], 'Die Kraft steht senkrecht auf dem Feld. Sie zeigt nie zu einem Pol.']]),
    { k: 'b) F', unit: 'N', v: kraftLeiter(p.B, p.I, p.l / 1000, p.n), d: 2 },
    W('c) Kraft', p.o[1], 'gleiche Richtung wie vorher', [['umgekehrte Richtung wie vorher', 'Das gilt, wenn man nur eines von beiden vertauscht. Zweimal umkehren hebt sich auf.'], ['die Kraft wird gleich null', 'Null ist die Kraft nur, wenn der Leiter parallel zum Feld liegt oder kein Strom fliesst.']]),
  ]; },
  fehler: (p) => [
    { ask: 1, v: kraftLeiter(p.B, p.I, p.l / 1000), msg: `Das ist die Kraft auf ein Leiterstück. Es sind ${p.n}.` },
    { ask: 1, v: kraftLeiter(p.B, p.I, p.l, p.n), msg: 'Die Länge in m einsetzen: 1 T = 1 N/(A · m).' },
  ],
  tipps: (p) => [`${p.rein ? 'Kreuz = Strom fliesst von dir weg ins Bild' : 'Punkt = Strom fliesst auf dich zu'}. Das ist die Richtung des Daumens.`, `Der Zeigefinger zeigt vom N zum S, hier nach ${p.nl ? 'rechts' : 'links'}.`, 'F = B · I · l · Anzahl, mit l in m.'],
  loesung: (p) => { const F = kraftLeiter(p.B, p.I, p.l / 1000, p.n); return [
    `a) Daumen ${p.rein ? 'ins Bild hinein' : 'aus dem Bild heraus'}, Zeigefinger nach ${p.nl ? 'rechts' : 'links'}. Der Mittelfinger zeigt ${kraftOben(p.rein, p.nl) ? '<b>nach oben</b>' : '<b>nach unten</b>'}.`,
    `b) ${eq(`${f('F')} = B · I · l · n = ${fmt(p.B)} N/(A · m) · ${p.I} A · ${fmt(p.l / 1000, 3)} m · ${p.n} = ${f(fmt(F, 2) + ' N')}`)}`,
    'c) Einmal umkehren dreht die Kraft um. Zweimal umkehren gibt wieder die gleiche Richtung.',
    'So dreht der Motor: Auf der anderen Seite der Spule fliesst der Strom zurück, dort wirkt die Kraft in die Gegenrichtung. Beide Kräfte zusammen geben ein Drehmoment.',
  ]; },
  loesungsbild: (p) => leiter(p.rein, p.nl, true),
});

export const AUFGABEN_MAGNET: Task[] = sauber([RE19, RE20]);
