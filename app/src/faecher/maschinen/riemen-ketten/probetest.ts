// Probetest «Angewandte Fachkenntnisse»: eine Baugruppe, mehrere Teilfragen. Fragearten nach den Projekten in
// Machine World Kap. 5 und 9. Eigene Baugruppen, eigene Werte, eigene Bilder.
import { task, type ChoiceAsk, type Task } from '../../../core/types';
import { C, blatt, boden, drehsinn, el, kraefteplan, kraftWinkel, line, mittellinie, scheibe, txt } from '../../../core/draw/svg';
import { eq, f, r } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../hilfe';

const SRC = 'Probetest «Angewandte Fachkenntnisse» (Stil der Projekte in Machine World)';
type S = SVGSVGElement;
const FS = 20;
const RAD = Math.PI / 180;

/** Resultierende zweier Trumkräfte: F_1 um α nach rechts, F_2 um β nach links von der Senkrechten geneigt. */
export function lagerkraft(F1: number, al: number, F2: number, be: number) {
  const x = F1 * Math.sin(al * RAD) - F2 * Math.sin(be * RAD), y = F1 * Math.cos(al * RAD) + F2 * Math.cos(be * RAD);
  return { x, y, R: Math.hypot(x, y), w: Math.atan2(Math.abs(x), y) / RAD };
}

/** Drei Scheiben mit Doppelkeilriemen. B liegt am Rücken. cw = Drehsinn von A. */
export function dreiScheiben(cw: boolean, loesung = false): S {
  const s = blatt(400, 'Antrieb mit Doppelkeilriemen und drei Scheiben A, B, C');
  // Geometrie für A im Uhrzeigersinn. Der Riemenverlauf bleibt bei umgekehrtem Drehsinn gleich.
  const K = [{ x: 130, y: 240, r: 64, s: 1, n: 'A' }, { x: 320, y: 178, r: 50, s: -1, n: 'B' }, { x: 510, y: 240, r: 64, s: 1, n: 'C' }];
  const seg = K.map((a, i) => {
    const b = K[(i + 1) % 3], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
    const th = Math.atan2(dy, dx) + Math.asin((a.s * a.r - b.s * b.r) / L), w = [Math.sin(th), -Math.cos(th)];
    return { p: [a.x + a.s * a.r * w[0], a.y + a.s * a.r * w[1]], q: [b.x + b.s * b.r * w[0], b.y + b.s * b.r * w[1]] };
  });
  K.forEach((k) => scheibe(s, k.x, k.y, k.r - 6));
  let d = `M${seg[0].p.map((v) => v.toFixed(1)).join(',')}`;
  seg.forEach((g, i) => {
    const b = K[(i + 1) % 3], nx = seg[(i + 1) % 3].p, w1 = Math.atan2(g.q[1] - b.y, g.q[0] - b.x), w2 = Math.atan2(nx[1] - b.y, nx[0] - b.x);
    const bogen = (((w2 - w1) * b.s) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
    d += ` L${g.q.map((v) => v.toFixed(1)).join(',')} A${b.r},${b.r} 0 ${bogen > Math.PI ? 1 : 0} ${b.s > 0 ? 1 : 0} ${nx.map((v) => v.toFixed(1)).join(',')}`;
  });
  s.append(el('path', { d, fill: 'none', stroke: '#8a6431', 'stroke-width': 13, 'stroke-linejoin': 'round' }));
  s.append(el('path', { d, fill: 'none', stroke: '#e9d3b0', 'stroke-width': 2, 'stroke-dasharray': '8 6' }));
  K.forEach((k) => txt(s, k.x, k.y - 22, k.n, { 'font-size': 22, 'font-weight': 700, 'text-anchor': 'middle' }));
  drehsinn(s, 130, 240, 92, cw, 180, 80);
  if (loesung) { drehsinn(s, 320, 178, 72, !cw, -90, 80); drehsinn(s, 510, 240, 92, cw, 0, 80); }
  txt(s, 176, 150, 'Trum 1', { 'font-size': FS }); txt(s, 408, 150, 'Trum 2', { 'font-size': FS }); txt(s, 290, 342, 'Trum 3', { 'font-size': FS });
  txt(s, 20, 34, 'A treibt an', { 'font-size': FS }); txt(s, 20, 386, 'Orange: Drehsinn', { 'font-size': FS, fill: C.V });
  return s;
}

export function umlenkung(p: { F1: number; al: number; F2: number; be: number }): S {
  const s = blatt(420, 'Riemenscheibe am Stehlager, zwei Trume ziehen schräg nach oben'), x = 300, y = 270, rr = 62;
  s.append(el('polygon', { points: `${x - 22},${y} ${x + 22},${y} ${x + 60},366 ${x - 60},366`, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 2 }));
  boden(s, x - 110, 366, 220, 16);
  const trum = (v: number, g: number) => { const w = g * RAD, px = x + v * rr * Math.cos(w), py = y + rr * Math.sin(w); line(s, px, py, px + v * 150 * Math.sin(w), py - 150 * Math.cos(w), { stroke: '#3b3f46', 'stroke-width': 9 }); return [px + v * 150 * Math.sin(w), py - 150 * Math.cos(w)]; };
  const a = trum(1, p.al), b = trum(-1, p.be);
  s.append(el('path', { d: `M${x + rr * Math.cos(p.al * RAD)},${y + rr * Math.sin(p.al * RAD)} A${rr},${rr} 0 0 1 ${x - rr * Math.cos(p.be * RAD)},${y + rr * Math.sin(p.be * RAD)}`, fill: 'none', stroke: '#3b3f46', 'stroke-width': 9 }));
  scheibe(s, x, y, rr - 5);
  mittellinie(s, a[0], a[1] + 20, a[0], 40); mittellinie(s, b[0], b[1] + 20, b[0], 40);
  kraftWinkel(s, a[0], a[1], 90 - p.al, 92); kraftWinkel(s, b[0], b[1], 90 + p.be, 60);
  txt(s, a[0] + 46, a[1] - 20, `F_1 = ${fmt(p.F1)} N`, { 'font-size': FS, fill: C.F }); txt(s, b[0] - 190, b[1] - 20, `F_2 = ${fmt(p.F2)} N`, { 'font-size': FS, fill: C.F });
  txt(s, a[0] + 4, 34, `α = ${p.al}°`, { 'font-size': FS, fill: C.L }); txt(s, b[0] - 90, 34, `β = ${p.be}°`, { 'font-size': FS, fill: C.L });
  txt(s, 400, 350, 'Lager', { 'font-size': FS }); line(s, 394, 344, x + 10, y + 10);
  return s;
}

export const PROBETEST: Task[] = sauber([
  task({
    id: 'rk36', karte: 'probetest', stufe: 2, familie: 'bild', src: SRC,
    title: 'Doppelkeilriemen: Drehsinn, Trume und Aufbau',
    gen: () => ({ cw: pick([true, false]), o: ord(3, 4, 4) }),
    draw: (p) => dreiScheiben(p.cw),
    text: () => 'Scheibe A treibt mit einem Doppelkeilriemen die Scheiben B und C an. Der orange Pfeil zeigt den Drehsinn von A. a) Wie dreht B? b) Wie dreht C? c) In welchem Trum ist die Zugkraft am grössten? d) Warum nimmt man hier einen Doppelkeilriemen? e) Welches Teil des Riemens nimmt die Zugkraft auf?',
    asks: (p) => {
      const opts = ['im Uhrzeigersinn', 'im Gegenuhrzeigersinn'], iA = p.cw ? 0 : 1, gross = p.cw ? 'Trum 3' : 'Trum 1', klein = p.cw ? 'Trum 1' : 'Trum 3';
      const dr = (k: string, a: number, why: string): ChoiceAsk => ({ kind: 'choice', k, opts, a, why: opts.map((_, i) => (i === a ? undefined : why)) });
      return [
        dr('a) Scheibe B', 1 - iA, 'B berührt den Rücken des Riemens. Dann kehrt der Drehsinn um.'),
        dr('b) Scheibe C', iA, 'C liegt wie A auf der Innenseite des Riemens. Dann bleibt der Drehsinn gleich.'),
        W('c) Grösste Zugkraft', p.o[0], gross, [[klein, 'Dieses Trum läuft von A weg. Es ist das Leertrum.'], ['Trum 2', 'Trum 2 liegt zwischen den zwei getriebenen Scheiben. Dort fehlt die Kraft für eine der beiden.']]),
        W('d) Grund', p.o[1], 'Er hat auf beiden Seiten Keilflanken und treibt innen und aussen Scheiben an.', [
          ['Er hat die doppelte Breite und überträgt darum die doppelte Leistung.', '«Doppel» heisst: zwei Keilprofile, Rücken an Rücken. Er ist nicht doppelt so breit.'],
          ['Er hat auf beiden Seiten Zähne und läuft darum ohne Schlupf.', 'Das wäre ein doppelt verzahnter Zahnriemen. Der Keilriemen hält durch Reibung.'],
          ['Er hat zwei Riemen als Reserve, falls einer davon reisst.', 'Er ist ein einziger Riemen mit sechseckigem Querschnitt.'],
        ]),
        W('e) Zugkraft im Riemen', p.o[2], 'Die Zugstränge aus Polyesterfasern in der Mitte', [
          ['Der Kern aus synthetischem Gummi', 'Gummi dehnt sich zu stark. Er hält die Zugstränge in der Form und gibt Reibung.'],
          ['Die Umhüllung aus Baumwollgewebe', 'Das Gewebe schützt vor Verschleiss.'],
          ['Die Flanken des Riemens an der Scheibe', 'Die Flanken übertragen die Kraft auf die Scheibe. Im Riemen zieht der Strang.'],
        ]),
      ];
    },
    tipps: () => ['Fahre mit dem Finger in Laufrichtung den Riemen entlang.', 'Innen am Riemen: gleicher Drehsinn. Am Rücken: umgekehrt.', 'Das grösste Zugtrum läuft auf die treibende Scheibe zu.'],
    loesung: (p) => [
      `a) B dreht ${p.cw ? 'im Gegenuhrzeigersinn' : 'im Uhrzeigersinn'}, weil B am Riemenrücken liegt.`,
      `b) C dreht ${p.cw ? 'im Uhrzeigersinn' : 'im Gegenuhrzeigersinn'}, gleich wie A.`,
      `c) ${p.cw ? 'Trum 3' : 'Trum 1'} läuft auf A zu und zieht beide Scheiben: Lasttrum. ${p.cw ? 'Trum 1' : 'Trum 3'} läuft von A weg: Leertrum.`,
      'd) Sechseckiger Querschnitt mit Keilflanken innen und aussen. So kann auch eine Scheibe am Rücken Leistung übernehmen.',
      'e) Zugstränge (Polyester) in der Mitte, rundherum Gummi, aussen ein Gewebe gegen Verschleiss.',
    ],
    loesungsbild: (p) => dreiScheiben(p.cw, true),
  }),
  task({
    id: 'rk37', karte: 'probetest', stufe: 3, familie: 'kette', src: SRC,
    title: 'Lagerbelastung aus den zwei Riemenkräften',
    gen: () => ({ F1: pick([1200, 1500, 1800, 2400]), F2: pick([400, 500, 600]), al: pick([20, 25, 30]), be: pick([5, 10, 15]), o: ord(4) }),
    draw: (p) => umlenkung(p),
    text: (p) => `An einer Riemenscheibe ziehen zwei Trume: ${f(`F_1 = ${fmt(p.F1)} N`)} unter α = ${p.al}° und ${f(`F_2 = ${fmt(p.F2)} N`)} unter β = ${p.be}° zur Senkrechten. Bestimmen Sie a) den waagrechten Anteil F_x, b) den senkrechten Anteil F_y und c) die Lagerbelastung F_R. d) Welchen Winkel hat F_R zur Senkrechten? e) Was ändert sich am Lager, wenn man den Riemen stärker vorspannt? (Gewicht der Scheibe nicht beachten. Zeichnen mit Kräftemassstab ist auch erlaubt.)`,
    asks: (p) => {
      const q = lagerkraft(p.F1, p.al, p.F2, p.be);
      return [
        { k: 'a) F_x', unit: 'N', v: Math.abs(q.x), tol: 0.03 }, { k: 'b) F_y', unit: 'N', v: q.y, tol: 0.02 }, { k: 'c) F_R', unit: 'N', v: q.R, tol: 0.02 }, { k: 'd) Winkel', unit: '°', v: q.w, tol: 0.04 },
        W('e) Mehr Vorspannung', p.o[0], 'Beide Trumkräfte steigen. Das Lager trägt mehr und lebt weniger lang.', [
          ['Nur F_1 steigt. Das Lager trägt mehr und lebt weniger lang.', 'Vorspannen zieht an beiden Trumen, auch am Leertrum.'],
          ['Beide Trumkräfte steigen. Sie heben sich auf, das Lager merkt nichts.', 'Beide ziehen nach oben. Sie addieren sich fast ganz.'],
          ['Beide Trumkräfte sinken. Das Lager trägt weniger und lebt länger.', 'Stärker vorspannen heisst mehr Zug, nicht weniger.'],
        ]),
      ];
    },
    fehler: (p) => {
      const q = lagerkraft(p.F1, p.al, p.F2, p.be), g = lagerkraft(p.F1, p.al, p.F2, -p.be);
      return [
        { ask: 0, v: g.x, msg: 'F_1 zieht nach rechts, F_2 nach links. Die waagrechten Anteile abziehen.' },
        { ask: 0, v: p.F1 * Math.cos(p.al * RAD) - p.F2 * Math.cos(p.be * RAD), msg: 'Der Winkel ist zur Senkrechten gemessen. Waagrecht gilt der Sinus.' },
        { ask: 2, v: p.F1 + p.F2, msg: 'Die Kräfte haben verschiedene Richtungen. Man darf die Beträge nicht einfach addieren.' },
        { ask: 2, v: Math.abs(q.x) + q.y, msg: 'F_x und F_y stehen rechtwinklig. Mit Pythagoras rechnen.' },
      ];
    },
    tipps: () => ['Zerlege jede Kraft in waagrecht (sin) und senkrecht (cos).', 'F_x = F_1 · sin α − F_2 · sin β. F_y = F_1 · cos α + F_2 · cos β.', 'F_R = √(F_x² + F_y²), tan δ = F_x : F_y.'],
    loesung: (p) => {
      const q = lagerkraft(p.F1, p.al, p.F2, p.be);
      return [
        `a) ${eq(`${f('F_x')} = ${fmt(p.F1)} N · sin ${p.al}° − ${fmt(p.F2)} N · sin ${p.be}° = ${fmt(q.x, 0)} N`)} (nach rechts)`,
        `b) ${eq(`${f('F_y')} = ${fmt(p.F1)} N · cos ${p.al}° + ${fmt(p.F2)} N · cos ${p.be}° = ${fmt(q.y, 0)} N`)} (nach oben)`,
        `c) ${eq(`${r('F_R')} = √(F_x² + F_y²) = ${fmt(q.R, 0)} N`)}`,
        `d) ${eq(`tan δ = F_x : F_y = ${fmt(q.x / q.y, 3)}`)} → δ = ${fmt(q.w, 1)}° nach rechts`,
        'e) Darum spannt man einen Riemen nur so stark vor, wie es der Hersteller angibt.',
      ];
    },
    loesungsbild: (p) => kraefteplan([{ F: p.F1, a: 90 - p.al, lab: 'F_1' }, { F: p.F2, a: 90 + p.be, lab: 'F_2' }], { h: 340 }),
  }),
]);
