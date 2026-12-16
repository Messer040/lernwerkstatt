// Ein Keilriemen, drei Scheiben: rechnen mit Wirkdurchmessern statt Aussendurchmessern.
// Aufgabenart nach Rechenbuch Metall S. 178 Nr. 3. Eigene Situation, Werte und Bilder. c: TB S. 264.
import { task, type Task } from '../../../core/types';
import { C, blatt, drehsinn, el, scheibe, txt } from '../../../core/draw/svg';
import { eq, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../hilfe';
import { SCHMAL, type SP } from './buch';

const FS = 20;
/** n_1 treibt Scheibe 2 (d_a2 bekannt) und Scheibe 3 (n_3 verlangt). */
export function dreiKeil(p: { n1: number; da1: number; da2: number; c: number; n3: number }) {
  const dw1 = p.da1 - 2 * p.c, dw2 = p.da2 - 2 * p.c, dw3 = (p.n1 * dw1) / p.n3;
  return { dw1, dw2, n2: (p.n1 * dw1) / dw2, dw3, da3: dw3 + 2 * p.c };
}

export function dreiKeilBild(p: { n1: number; da1: number; da2: number; n3: number }): SVGSVGElement {
  const s = blatt(390, 'Keilriementrieb mit drei Scheiben: Motor, Pumpe und Lüfter');
  const K = [{ x: 480, y: 250, r: 44 }, { x: 190, y: 290, r: 60 }, { x: 270, y: 100, r: 56 }]; // im Uhrzeigersinn
  const seg = K.map((a, i) => {
    const b = K[(i + 1) % 3], dx = b.x - a.x, dy = b.y - a.y, th = Math.atan2(dy, dx) + Math.asin((a.r - b.r) / Math.hypot(dx, dy)), w = [Math.sin(th), -Math.cos(th)];
    return { p: [a.x + a.r * w[0], a.y + a.r * w[1]], q: [b.x + b.r * w[0], b.y + b.r * w[1]] };
  });
  const t = (a: number[]) => a.map((x) => x.toFixed(1)).join(',');
  let d = `M${t(seg[0].p)}`;
  seg.forEach((g, i) => { const b = K[(i + 1) % 3]; d += ` L${t(g.q)} A${b.r},${b.r} 0 0 1 ${t(seg[(i + 1) % 3].p)}`; });
  K.forEach((k) => scheibe(s, k.x, k.y, k.r - 3));
  s.append(el('path', { d, fill: 'none', stroke: '#3b3f46', 'stroke-width': 8, 'stroke-linejoin': 'round' }));
  K.forEach((k, i) => { drehsinn(s, k.x, k.y, k.r - 18, true, -90, 110); txt(s, k.x, k.y + k.r - 12, String(i + 1), { 'font-size': 22, 'font-weight': 700, 'text-anchor': 'middle' }); });
  const z = (x: number, y: number, a: string, n: string, da: string) => { txt(s, x, y, a, { 'font-size': FS, 'font-weight': 600 }); txt(s, x, y + 26, n, { 'font-size': FS, fill: C.V }); txt(s, x, y + 52, da, { 'font-size': FS, fill: C.L }); };
  z(440, 324, 'Motor', `n_1 = ${fmt(p.n1)} /min`, `d_a1 = ${fmt(p.da1, 1)} mm`);
  z(8, 130, 'Pumpe', 'n_2 = ?', `d_a2 = ${fmt(p.da2, 1)} mm`);
  z(386, 34, 'Lüfter', `n_3 = ${fmt(p.n3)} /min`, 'd_w3 = ?');
  return s;
}

const MASSE: Record<'SPZ' | 'SPA', [number, number][]> = { SPZ: [[71, 112], [80, 125], [71, 125], [80, 140]], SPA: [[90, 140], [100, 160], [112, 180], [90, 160]] };

export const DREISCHEIBEN: Task[] = sauber([
  task({
    id: 'rk38', karte: 'rechnen', stufe: 3, familie: 'kette', src: 'Aufgabenart wie Rechenbuch Metall S. 178, Aufgabe 3; c: Tabellenbuch Metall S. 264',
    title: 'Ein Keilriemen treibt zwei Geräte',
    gen: () => {
      const prof = pick(['SPZ', 'SPA'] as SP[]) as 'SPZ' | 'SPA', [a, b] = pick(MASSE[prof]), c = SCHMAL[prof].c, n1 = pick([950, 1450, 2900]);
      return { prof, c, n1, da1: a + 2 * c, da2: b + 2 * c, n3: Math.round((n1 * pick([0.72, 0.8, 0.88])) / 50) * 50, o: ord(3) };
    },
    draw: (p) => dreiKeilBild(p),
    text: (p) => `Ein Motor treibt mit einem einzigen Schmalkeilriemen ${p.prof} eine Pumpe und einen Lüfter. Im Bild stehen die Aussendurchmesser der Scheiben. Der Korrekturwert ist ${l(`c = ${fmt(p.c)} mm`)}. a) Wie gross ist der Wirkdurchmesser der Motorscheibe? b) Mit welcher Drehzahl läuft die Pumpe? c) Welchen Wirkdurchmesser braucht die Scheibe des Lüfters, damit er mit ${v(`n_3 = ${fmt(p.n3)} /min`)} dreht? d) Wie gross ist dann ihr Aussendurchmesser? e) Was ist an allen drei Scheiben gleich?`,
    asks: (p) => {
      const r = dreiKeil(p);
      return [
        { k: 'a) d_w1', unit: 'mm', v: r.dw1, d: 1, tol: 0.003 }, { k: 'b) n_2', unit: '1/min', v: r.n2, tol: 0.004 }, { k: 'c) d_w3', unit: 'mm', v: r.dw3, d: 1, tol: 0.004 }, { k: 'd) d_a3', unit: 'mm', v: r.da3, d: 1, tol: 0.004 },
        W('e) Gleich ist', p.o[0], 'die Riemengeschwindigkeit', [
          ['die Drehzahl', 'Die grössere Scheibe dreht langsamer. Nur gleich grosse Scheiben drehen gleich schnell.'],
          ['der Umschlingungswinkel', 'Er hängt von der Lage und der Grösse der Scheiben ab.'],
        ]),
      ];
    },
    fehler: (p) => {
      const r = dreiKeil(p);
      return [
        { ask: 0, v: p.da1 - p.c, msg: 'c liegt auf beiden Seiten des Durchmessers: d_w = d_a − 2 · c.' },
        { ask: 1, v: (p.n1 * p.da1) / p.da2, msg: 'Das ist mit den Aussendurchmessern gerechnet. Keilriemen: immer d_w nehmen.' },
        { ask: 1, v: (p.n1 * r.dw2) / r.dw1, msg: 'Die grössere Scheibe dreht langsamer: n_2 = n_1 · d_w1 : d_w2.' },
        { ask: 2, v: (p.n1 * p.da1) / p.n3, msg: 'Nimm den Wirkdurchmesser d_w1, nicht den Aussendurchmesser.' },
        { ask: 3, v: r.dw3 - 2 * p.c, msg: 'Aussen ist die Scheibe grösser: d_a = d_w + 2 · c.' },
      ];
    },
    tipps: () => ['Der Riemen läuft nicht ganz aussen. Gerechnet wird mit d_w = d_a − 2 · c.', 'Jedes Gerät direkt mit dem Motor rechnen: n_1 · d_w1 = n_2 · d_w2 und n_1 · d_w1 = n_3 · d_w3.', 'd) ist die Umkehrung von a): 2 · c dazuzählen.'],
    loesung: (p) => {
      const r = dreiKeil(p);
      return [
        `a) ${eq(`${l('d_w1')} = ${l('d_a1')} − 2 · ${l('c')} = ${fmt(p.da1, 1)} mm − 2 · ${fmt(p.c)} mm = ${l(`${fmt(r.dw1, 1)} mm`)}`)}. Ebenso ${eq(`${l('d_w2')} = ${fmt(r.dw2, 1)} mm`)}.`,
        `b) ${eq(`${v('n_2')} = ${v('n_1')} · ${l('d_w1')} : ${l('d_w2')} = ${fmt(p.n1)} /min · ${fmt(r.dw1)} mm : ${fmt(r.dw2)} mm = ${v(`${fmt(r.n2, 1)} /min`)}`)}`,
        `c) ${eq(`${l('d_w3')} = ${v('n_1')} · ${l('d_w1')} : ${v('n_3')} = ${fmt(p.n1)} /min · ${fmt(r.dw1)} mm : ${fmt(p.n3)} /min = ${l(`${fmt(r.dw3, 1)} mm`)}`)}`,
        `d) ${eq(`${l('d_a3')} = ${l('d_w3')} + 2 · ${l('c')} = ${fmt(r.dw3, 1)} mm + ${fmt(2 * p.c, 1)} mm = ${l(`${fmt(r.da3, 1)} mm`)}`)}`,
        'e) Der Riemen läuft überall gleich schnell. Darum ist n · d_w an jeder Scheibe gleich gross. Welche Scheibe zuerst kommt, spielt keine Rolle.',
        `Mit den Aussendurchmessern käme für die Pumpe ${fmt((p.n1 * p.da1) / p.da2, 0)} /min heraus. Das ist falsch.`,
      ];
    },
  }),
]);
