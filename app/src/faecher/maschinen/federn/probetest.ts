// Probetest «Angewandte Fachkenntnisse»: eine Baugruppe, mehrere Teilfragen. Fragearten nach den Projekten in
// Machine World Kap. 5 und 9. Eigene Baugruppen, eigene Werte, eigene Bilder. Tellerfedern: TB S. 257, Reihe A.
import { task, type Task } from '../../../core/types';
import { C, blatt, bolzen, boden, el, kraft, line, massH, massV, mittellinie, txt } from '../../../core/draw/svg';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { ord, sauber, W } from '../hilfe';

const SRC = 'Probetest «Angewandte Fachkenntnisse» (Stil der Projekte in Machine World)';
type S = SVGSVGElement;
const FS = 20;

// ---------- Rechnen (getestet mit den Buchwerten in tests/mw-projekte-buch.test.ts) ----------
export const rate = (F: number, L0: number, L: number) => F / (L0 - L);
export const kraftBei = (R: number, L0: number, L: number) => R * (L0 - L);
/** Zweiarmiger oder einarmiger Hebel: F_1 · l_1 = F_2 · l_2 */
export const hebel = (F1: number, l1: number, l2: number) => (F1 * l1) / l2;
export const hang = (FG: number, grad: number) => FG * Math.sin((grad * Math.PI) / 180);
/** Druck in N/mm² aus Kolbenkraft in N, Durchmesser in mm und Wirkungsgrad. */
export const druckMit = (F: number, d: number, eta: number) => F / ((Math.PI / 4) * d * d * eta);
/** Tellerfedern Reihe A nach TB S. 257: D_e, t, l_0 in mm, F in kN und s in mm bei s = 0,75 · h_0. */
export const TELLER_A = [
  { De: 40, t: 2.2, l0: 3.15, F: 6.5, s: 0.68 },
  { De: 50, t: 3, l0: 4.1, F: 12, s: 0.83 },
  { De: 63, t: 3.5, l0: 4.9, F: 15, s: 1.05 },
  { De: 71, t: 4, l0: 5.6, F: 20.5, s: 1.2 },
  { De: 80, t: 5, l0: 6.7, F: 33.6, s: 1.28 },
  { De: 90, t: 5, l0: 7, F: 31.4, s: 1.5 },
  { De: 100, t: 6, l0: 8.2, F: 48, s: 1.65 },
];
export const saeule = (z: { l0: number; F: number; s: number }, i: number) => ({ L0: i * z.l0, s: i * z.s, F: z.F });

// ---------- Bilder ----------
/** Druckfeder von der Seite zwischen (x1) und (x2), waagrecht auf Höhe y. */
function federH(s: S, x1: number, x2: number, y: number, rr: number, n = 8) {
  const t = (x2 - x1) / n, p: string[] = [];
  for (let i = 0; i < n; i++) line(s, x1 + i * t + t * 0.5, y + rr, x1 + (i + 1) * t, y - rr, { stroke: '#7f93aa', 'stroke-width': 5, 'stroke-linecap': 'round' });
  for (let i = 0; i < n; i++) p.push(`M${(x1 + i * t).toFixed(1)},${y - rr} L${(x1 + i * t + t * 0.5).toFixed(1)},${y + rr}`);
  s.append(el('path', { d: p.join(' '), fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 7, 'stroke-linecap': 'round' }));
}
function federV(s: S, y1: number, y2: number, x: number, rr: number, n = 6) {
  const t = (y2 - y1) / n, p: string[] = [];
  for (let i = 0; i < n; i++) line(s, x + rr, y1 + i * t + t * 0.5, x - rr, y1 + (i + 1) * t, { stroke: '#7f93aa', 'stroke-width': 5, 'stroke-linecap': 'round' });
  for (let i = 0; i < n; i++) p.push(`M${x - rr},${(y1 + i * t).toFixed(1)} L${x + rr},${(y1 + i * t + t * 0.5).toFixed(1)}`);
  s.append(el('path', { d: p.join(' '), fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 7, 'stroke-linecap': 'round' }));
}
const teil = (s: S, x: number, y: number, w: number, h: number, fill: string = C.STAHL) => s.append(el('rect', { x, y, width: w, height: h, fill, stroke: C.INK, 'stroke-width': 2 }));

/** Dieselbe Feder unbelastet, geprüft und eingebaut. */
export function dreiLaengen(L0: number, zeilen: { name: string; L: number; zeichen: string; F?: string }[]): S {
  const s = blatt(80 + zeilen.length * 118, 'Dieselbe Druckfeder in mehreren Längen'), x0 = 150, k = 330 / L0;
  zeilen.forEach((z, i) => {
    const y = 62 + i * 118, x2 = x0 + z.L * k;
    txt(s, 14, y + 6, z.name, { 'font-size': FS });
    teil(s, x0 - 12, y - 34, 12, 68, C.GESTELL);
    federH(s, x0 + 5, x2 - 5, y, 22);
    teil(s, x2, y - 34, 12, 68, C.GESTELL);
    if (z.F) kraft(s, x2 + 88, y, x2 + 16, y, z.F, x2 + 96, y + 7, { 'font-size': FS });
    massH(s, x0, x2, y + 60, z.zeichen, y + 36);
  });
  s.querySelectorAll('text').forEach((t) => { if (Number(t.getAttribute('font-size')) < FS) t.setAttribute('font-size', String(FS)); });
  return s;
}

/** Klemmhebel: Feder links drückt nach oben, Backe rechts drückt auf die Stange. */
export function klemmhebel(a: string, b: string, kraefte = false): S {
  const s = blatt(390, 'Klemmhebel mit Druckfeder, Drehpunkt und Stange im Schnitt');
  const xF = 120, xD = 380, xS = 520, yH = 130;
  teil(s, 60, 290, 530, 34, C.GESTELL); // Grundplatte
  s.append(el('polygon', { points: `${xD},${yH} ${xD - 26},290 ${xD + 26},290`, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 2 }));
  teil(s, 70, yH - 16, 500, 32); // Hebel
  bolzen(s, xD, yH);
  teil(s, xF - 34, yH + 16, 68, 10, C.GESTELL);
  federV(s, yH + 32, 284, xF, 24);
  teil(s, xS - 34, yH + 16, 68, 46, '#d7b98f'); // Backe oben
  teil(s, xS - 34, 252, 68, 38, '#d7b98f'); // Backe unten
  s.append(el('circle', { cx: xS, cy: 222, r: 30, fill: '#d5dbe3', stroke: C.INK, 'stroke-width': 2 }));
  mittellinie(s, xS - 38, 222, xS + 38, 222); mittellinie(s, xS, 176, xS, 268);
  txt(s, 160, 235, '2 Federn parallel,', { 'font-size': FS }); txt(s, 160, 259, 'eine ist verdeckt', { 'font-size': FS });
  txt(s, xS + 46, 228, 'Stange', { 'font-size': FS });
  txt(s, 418, 278, 'Backe', { 'font-size': FS });
  massH(s, xF, xD, kraefte ? 30 : 56, a, yH - 20); massH(s, xD, xS, kraefte ? 30 : 56, b, kraefte ? yH - 86 : yH - 20);
  if (kraefte) {
    kraft(s, xF, yH + 92, xF, yH + 20, '2 · F_F', 34, yH + 66, { 'font-size': FS });
    kraft(s, xS, yH - 84, xS, yH - 20, 'F_K', xS + 14, yH - 88, { 'font-size': FS });
  }
  txt(s, 60, 360, 'Schnitt quer zur Stange. Die Stange steht schräg im Raum.', { 'font-size': FS, fill: C.GRAU });
  s.querySelectorAll('text').forEach((t) => { if (Number(t.getAttribute('font-size')) < FS) t.setAttribute('font-size', String(FS)); });
  return s;
}

/** Tellerpaket auf einer Zugstange (wechselsinnig, einzeln) mit Auszug aus der Tabelle. */
export function tellerpaket(zeilen: typeof TELLER_A, o: { i: number; d: number }): S {
  const s = blatt(470, 'Tellerfedersäule auf einer Zugstange und Tabelle'), y = 118, n = 10, b = 24, x0 = 150;
  // Zugstange mit Kopf links und Mutter rechts
  teil(s, 92, y - 15, 440, 30);
  teil(s, 92, y - 44, 26, 88);
  teil(s, 118, y - 60, 32, 120, C.GESTELL);
  for (let i = 0; i < n; i++) {
    const xa = x0 + i * b, li = i % 2 === 0;
    for (const v of [-1, 1]) {
      const yi = y + v * 19, ya = y + v * 56, xi = li ? xa : xa + b - 9, xo = li ? xa + b - 9 : xa;
      s.append(el('polygon', { points: `${xi},${yi} ${xi + 9},${yi} ${xo + 9},${ya} ${xo},${ya}`, fill: '#9fc3e8', stroke: C.INK, 'stroke-width': 1.6 }));
    }
  }
  const xe = x0 + n * b;
  teil(s, xe, y - 60, 32, 120, C.GESTELL);
  mittellinie(s, 70, y, 560, y);
  kraft(s, 532, y, 604, y, 'F', 586, y - 14, { 'font-size': FS });
  txt(s, 92, 34, `${o.i} Teller A, wechselsinnig, einzeln`, { 'font-size': FS });
  line(s, 470, y + 15, 490, y + 62); txt(s, 440, y + 82, `Zugstange ⌀${o.d}`, { 'font-size': FS });
  txt(s, 92, y + 92, 'gezeichnet: 10 Teller', { 'font-size': FS, fill: C.GRAU });
  // Tabelle
  const X = [40, 170, 280, 390, 510, 620], Y0 = 240, zh = 36;
  ['D_e mm', 't mm', 'l_0 mm', 'F kN', 's mm'].forEach((t, i) => txt(s, (X[i] + X[i + 1]) / 2, Y0 + 25, t, { 'font-size': FS, 'text-anchor': 'middle', 'font-weight': 600 }));
  zeilen.forEach((z, r) => [z.De, z.t, z.l0, z.F, z.s].forEach((w, i) => txt(s, (X[i] + X[i + 1]) / 2, Y0 + 25 + (r + 1) * zh, fmt(w, i === 4 || i === 2 ? 2 : i === 0 ? 0 : 1), { 'font-size': FS, 'text-anchor': 'middle' })));
  for (let r = 0; r <= zeilen.length + 1; r++) line(s, X[0], Y0 + r * zh, X[5], Y0 + r * zh, { 'stroke-width': r < 2 ? 2 : 1 });
  X.forEach((x) => line(s, x, Y0, x, Y0 + (zeilen.length + 1) * zh));
  txt(s, X[0], Y0 + (zeilen.length + 1) * zh + 30, 'Reihe A. F und s gelten für einen Teller.', { 'font-size': FS, fill: C.GRAU });
  return s;
}

/** Bremshebel: Drehpunkt unten, Federpaket drückt zur Scheibe, Zylinder hält dagegen. */
export function bremshebel(a: string, b: string, kraefte = false): S {
  const s = blatt(420, 'Sicherheitsbremse: Hebel mit Federpaket und Hydraulikzylinder');
  const xH = 330, yD = 340, yF = 210, yZ = 90;
  boden(s, 270, 366, 120, 16);
  s.append(el('polygon', { points: `${xH},${yD} ${xH - 30},366 ${xH + 30},366`, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 2 }));
  // Bremsscheibe und Belag
  teil(s, 440, 226, 24, 150, '#cfd6de'); txt(s, 474, 320, 'Scheibe', { 'font-size': FS });
  teil(s, xH + 15, 262, 60, 26); teil(s, xH + 75, 252, 20, 46, '#d7b98f');
  // Hebel
  teil(s, xH - 15, 60, 30, yD - 60 + 14); bolzen(s, xH, yD);
  // Federpaket links, drückt nach rechts
  boden(s, 168, yF - 44, 16, 88);
  federH(s, 190, xH - 22, yF, 24, 6);
  line(s, 205, 48, 250, yF - 30); txt(s, 110, 40, 'Federpaket', { 'font-size': FS });
  // Zylinder rechts, drückt nach links
  teil(s, xH + 16, yZ - 9, 90, 18); teil(s, xH + 100, yZ - 30, 110, 60, '#dfe7f1'); teil(s, xH + 106, yZ - 24, 18, 48);
  boden(s, xH + 210, yZ - 44, 16, 88);
  txt(s, 420, 40, 'Hydraulikzylinder', { 'font-size': FS });
  massV(s, yF, yD, 236, '', xH - 20); txt(s, 228, 286, a, { fill: C.L, 'text-anchor': 'middle', transform: 'rotate(-90 228 286)' }); // unter der Feder
  massV(s, yZ, yD, 92, b, xH - 20);
  if (kraefte) {
    kraft(s, 246, yF - 40, xH - 18, yF - 40, 'F_S', 284, yF - 58, { 'font-size': FS });
    kraft(s, xH + 90, yZ + 34, xH + 18, yZ + 34, 'F_Z', xH + 98, yZ + 62, { 'font-size': FS });
  }
  s.querySelectorAll('text').forEach((t) => { if (Number(t.getAttribute('font-size')) < FS) t.setAttribute('font-size', String(FS)); });
  return s;
}

// ---------- Aufgaben ----------
export const PROBETEST: Task[] = sauber([
  task({
    id: 'fe25', karte: 'probetest', stufe: 2, familie: 'kette', src: SRC,
    title: 'Klemme: Federkraft bei dickem und dünnem Rohr',
    gen: () => {
      const L0 = pick([180, 200, 220]), R = pick([12, 15, 18, 20, 25]), sP = pick([75, 80, 90]), s1 = pick([40, 45, 50, 55, 60]);
      return { L0, R, LP: L0 - sP, FP: R * sP, L1: L0 - s1, ds: pick([5, 8, 10]), o: ord(4) };
    },
    draw: (p) => dreiLaengen(p.L0, [{ name: 'unbelastet', L: p.L0, zeichen: `L_0 = ${p.L0}` }, { name: 'Prüfung', L: p.LP, zeichen: `L_P = ${p.LP}`, F: `F_P = ${p.FP} N` }, { name: 'dickes Rohr', L: p.L1, zeichen: `L_1 = ${p.L1}`, F: 'F_1 = ?' }]),
    text: (p) => `Eine Druckfeder schliesst eine Rohrklemme. Die Prüfung der Feder steht im Bild. Beim dicken Rohr ist die Feder ${l(`L_1 = ${p.L1} mm`)} lang. Beim dünnen Rohr schliesst die Klemme weiter und die Feder wird ${p.ds} mm länger: ${l(`L_2 = ${p.L1 + p.ds} mm`)}. Berechnen Sie a) die Federrate R, b) die Federkraft F_1 und c) wie viel Prozent die Kraft beim dünnen Rohr abnimmt. d) Was lernt man daraus?`,
    asks: (p) => [
      { k: 'a) Federrate R', unit: 'N/mm', v: rate(p.FP, p.L0, p.LP) },
      { k: 'b) Federkraft F_1', unit: 'N', v: kraftBei(p.R, p.L0, p.L1) },
      { k: 'c) Abnahme', unit: '%', v: (p.ds / (p.L0 - p.L1)) * 100, tol: 0.03 },
      W('d) Folge', p.o[0], 'Die Klemme hält das dünne Rohr weniger fest, weil der Federweg kleiner ist.', [
        ['Die Klemme hält das dünne Rohr weniger fest, weil die Federrate kleiner ist.', 'Die Federrate bleibt gleich. Nur der Federweg ändert sich.'],
        ['Die Klemme hält das dünne Rohr gleich fest, weil die Federrate gleich bleibt.', 'R bleibt gleich, aber F = R · s wird mit s kleiner.'],
        ['Die Klemme hält das dünne Rohr fester, weil die Feder länger ist.', 'Eine längere Druckfeder ist weniger gespannt.'],
      ]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.FP / p.LP, msg: 'Durch den Federweg s = L_0 − L_P teilen, nicht durch die Länge L_P.' },
      { ask: 1, v: p.R * p.L1, msg: 'L_1 ist eine Länge, kein Federweg. Rechne s_1 = L_0 − L_1.' },
      { ask: 2, v: (p.ds / p.L1) * 100, msg: 'Vergleiche die Federwege s_1 und s_2, nicht die Längen.' },
    ],
    tipps: () => ['Im Bild stehen Längen. Für die Kraft brauchst du den Federweg s = L_0 − L.', 'R = F_P : s_P. Dann F_1 = R · s_1.', 'Abnahme in % = (F_1 − F_2) : F_1 · 100.'],
    loesung: (p) => {
      const s1 = p.L0 - p.L1, s2 = s1 - p.ds, F1 = p.R * s1, F2 = p.R * s2;
      return [
        eq(`R = ${f('F')} : ${l('s')}`), eq(`${l('s')} = ${l('L_0')} − ${l('L')}`),
        `a) ${eq(`${l('s_P')} = ${p.L0} mm − ${p.LP} mm = ${p.L0 - p.LP} mm`)}, ${eq(`R = ${f('F_P')} : ${l('s_P')} = ${p.FP} N : ${p.L0 - p.LP} mm = ${fmt(p.R)} N/mm`)}`,
        `b) ${eq(`${l('s_1')} = ${p.L0} mm − ${p.L1} mm = ${s1} mm`)}, ${eq(`${f('F_1')} = R · ${l('s_1')} = ${fmt(p.R)} N/mm · ${s1} mm = ${fmt(F1)} N`)}`,
        `c) ${eq(`${l('s_2')} = ${s2} mm`)}, ${eq(`${f('F_2')} = ${fmt(F2)} N`)}, ${eq(`(${fmt(F1)} N − ${fmt(F2)} N) : ${fmt(F1)} N · 100 % = ${fmt((p.ds / s1) * 100, 1)} %`)}`,
        'd) Kleinerer Federweg heisst kleinere Kraft. Die Klemme muss darum beim dünnsten erlaubten Rohr geprüft werden.',
      ];
    },
  }),
  task({
    id: 'fe26', karte: 'probetest', stufe: 3, familie: 'kette', knobel: true, src: SRC,
    title: 'Klemmhebel: Rutscht die Last auf der Stange?',
    gen: () => ({ F: pick([400, 500, 600, 800]), a: pick([120, 130, 140, 150]), b: pick([40, 50, 60]), mu: pick([0.12, 0.15, 0.2]), al: pick([20, 25, 30]), FG: pick([500, 600, 700]), o: ord(4) }),
    draw: (p) => klemmhebel(`a = ${p.a}`, `b = ${p.b}`),
    text: (p) => `Zwei gleiche Druckfedern nebeneinander schliessen den Klemmhebel. Jede Feder drückt mit ${f(`F_F = ${p.F} N`)}. Die Klemme hält eine Last von ${f(`F_G = ${p.FG} N`)} an einer Stange, die ${p.al}° zur Waagrechten geneigt ist. Reibungszahl μ = ${fmt(p.mu)}. Berechnen Sie a) die Klemmkraft F_K, b) die Reibungskraft F_R an beiden Backen zusammen und c) die Sicherheit gegen Rutschen. d) Eine Feder bricht: Was ändert sich?`,
    asks: (p) => {
      const FK = hebel(2 * p.F, p.a, p.b), FR = 2 * p.mu * FK;
      return [
        { k: 'a) F_K', unit: 'N', v: FK }, { k: 'b) F_R', unit: 'N', v: FR }, { k: 'c) Sicherheit ν', unit: '', v: FR / hang(p.FG, p.al), tol: 0.03 },
        W('d) Eine Feder bricht', p.o[0], 'Klemmkraft, Reibungskraft und Sicherheit sind halb so gross.', [
          ['Die Klemmkraft ist halb so gross, die Sicherheit bleibt gleich.', 'Die Sicherheit hängt von der Reibungskraft ab, und diese von der Klemmkraft.'],
          ['Klemmkraft, Reibungskraft und Sicherheit sind ein Viertel so gross.', 'Alle drei hängen linear von der Federkraft ab: halbe Kraft, halbe Werte.'],
          ['Nichts, die zweite Feder übernimmt die ganze Kraft.', 'Parallele Federn teilen sich die Kraft. Die zweite drückt nur mit ihrer eigenen Kraft.'],
        ]),
      ];
    },
    fehler: (p) => {
      const FK = hebel(2 * p.F, p.a, p.b);
      return [
        { ask: 0, v: FK / 2, msg: 'Es sind zwei Federn nebeneinander. Die Kräfte addieren sich.' },
        { ask: 0, v: (2 * p.F * p.b) / p.a, msg: 'Hebelarme vertauscht. Der kurze Arm liefert die grosse Kraft.' },
        { ask: 1, v: p.mu * FK, msg: 'Die Stange wird oben und unten gehalten: zwei Reibflächen.' },
        { ask: 2, v: (2 * p.mu * FK) / p.FG, msg: 'Längs der Stange zieht nur der Anteil F_H = F_G · sin α.' },
      ];
    },
    tipps: () => ['Drehpunkt ist der Bolzen. Federn links, Stange rechts.', '2 · F_F · a = F_K · b.', 'Oben und unten reibt es: F_R = 2 · μ · F_K. Die Last zieht mit F_H = F_G · sin α.'],
    loesung: (p) => {
      const FK = hebel(2 * p.F, p.a, p.b), FR = 2 * p.mu * FK, FH = hang(p.FG, p.al);
      return [
        `a) ${eq(`${f('F_K')} = 2 · ${f('F_F')} · ${l('a')} : ${l('b')} = 2 · ${p.F} N · ${p.a} mm : ${p.b} mm = ${fmt(FK)} N`)}`,
        `b) Zwei Reibflächen: ${eq(`${f('F_R')} = 2 · μ · ${f('F_K')} = 2 · ${fmt(p.mu)} · ${fmt(FK)} N = ${fmt(FR)} N`)}`,
        `c) Längs der Stange: ${eq(`${f('F_H')} = ${f('F_G')} · sin α = ${p.FG} N · sin ${p.al}° = ${fmt(FH)} N`)}, ${eq(`ν = ${f('F_R')} : ${f('F_H')} = ${fmt(FR / FH, 2)}`)}`,
        `d) Mit einer Feder sinkt ν auf ${fmt(FR / FH / 2, 2)}. ${FR / FH / 2 > 1 ? 'Die Last hält noch, aber mit weniger Reserve.' : 'Die Last rutscht.'}`,
      ];
    },
    loesungsbild: (p) => klemmhebel(`a = ${p.a}`, `b = ${p.b}`, true),
  }),
  task({
    id: 'fe27', karte: 'probetest', stufe: 2, familie: 'kette', src: SRC,
    title: 'Federspeicher: Tellerfedern aus der Tabelle',
    gen: () => {
      const k = pick([0, 1, 2, 3]), zeilen = TELLER_A.slice(k, k + 4), z = pick(zeilen);
      // Zugstange: Innendurchmesser ist rund D_e : 2, die Stange etwas dünner
      return { zeilen, z, i: pick([12, 16, 20, 24, 28]), d: Math.floor(z.De / 2) - 2, o: ord(4) };
    },
    draw: (p) => tellerpaket(p.zeilen, p),
    text: (p) => `Ein Federspeicher braucht ${p.i} Tellerfedern der Reihe A mit ${l(`D_e = ${p.z.De} mm`)}. Sie liegen wechselsinnig, jede Schicht hat einen Teller. Lesen Sie die Tabelle und berechnen Sie a) die Länge L_0 der unbelasteten Säule, b) den Federweg der Säule, c) die Kraft der Säule und d) die Zugspannung in der Zugstange. e) Was ändert sich, wenn jede Schicht zwei Teller gleichsinnig hat und gleich viele Schichten bleiben?`,
    asks: (p) => {
      const q = saeule(p.z, p.i);
      return [
        { k: 'a) L_0', unit: 'mm', v: q.L0 }, { k: 'b) Federweg s_S', unit: 'mm', v: q.s }, { k: 'c) Kraft F_S', unit: 'kN', v: q.F },
        { k: 'd) σ_z', unit: 'N/mm²', v: (q.F * 1000) / ((Math.PI / 4) * p.d ** 2) },
        W('e) Zwei Teller gleichsinnig', p.o[0], 'Die Kraft verdoppelt sich, der Federweg bleibt gleich.', [
          ['Der Federweg verdoppelt sich, die Kraft bleibt gleich.', 'Das gilt für doppelt so viele Schichten wechselsinnig.'],
          ['Kraft und Federweg verdoppeln sich.', 'Ineinander liegende Teller machen denselben Weg.'],
          ['Die Kraft halbiert sich, der Federweg bleibt gleich.', 'Zwei Teller drücken zusammen stärker als einer, nicht schwächer.'],
        ]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.i * p.z.t, msg: 'Unbelastet zählt die Höhe l_0 eines Tellers, nicht die Dicke t.' },
      { ask: 1, v: p.z.s, msg: 'Das ist der Weg eines Tellers. Wechselsinnig addieren sich die Wege.' },
      { ask: 2, v: p.i * p.z.F, msg: 'Wechselsinnig trägt jeder Teller dieselbe Kraft. Sie addiert sich nicht.' },
    ],
    tipps: () => ['Suche zuerst die richtige Zeile in der Tabelle.', 'Wechselsinnig ist eine Reihenschaltung: L_0 = i · l_0 und s_S = i · s, aber F_S = F.', 'σ_z = F : S mit S = π · d² : 4. Die Kraft in N einsetzen.'],
    loesung: (p) => {
      const q = saeule(p.z, p.i), A = (Math.PI / 4) * p.d ** 2;
      return [
        `Tabelle, Zeile D_e = ${p.z.De} mm: ${l(`l_0 = ${fmt(p.z.l0, 2)} mm`)}, ${f(`F = ${fmt(p.z.F, 1)} kN`)}, ${l(`s = ${fmt(p.z.s, 2)} mm`)}.`,
        `a) ${eq(`${l('L_0')} = i · ${l('l_0')} = ${p.i} · ${fmt(p.z.l0, 2)} mm = ${fmt(q.L0, 1)} mm`)}`,
        `b) ${eq(`${l('s_S')} = i · ${l('s')} = ${p.i} · ${fmt(p.z.s, 2)} mm = ${fmt(q.s, 1)} mm`)}`,
        `c) ${eq(`${f('F_S')} = ${f('F')} = ${fmt(q.F, 1)} kN`)}`,
        `d) ${eq(`S = π · ${p.d}² mm² : 4 = ${fmt(A, 0)} mm²`)}, ${eq(`σ_z = ${fmt(q.F * 1000, 0)} N : ${fmt(A, 0)} mm² = ${fmt((q.F * 1000) / A, 1)} N/mm²`)}`,
        'e) Gleichsinnig = parallel: doppelte Kraft bei gleichem Weg (ohne Reibung).',
      ];
    },
  }),
  task({
    id: 'fe28', karte: 'probetest', stufe: 3, familie: 'kette', src: SRC,
    title: 'Sicherheitsbremse: Welcher Druck hält sie offen?',
    gen: () => ({ F: pick([12, 15, 18, 20, 24]), a: pick([160, 180, 200]), b: pick([280, 300, 320, 360]), d: pick([50, 63, 80]), eta: pick([0.85, 0.9]), o: ord(4, 4) }),
    draw: (p) => bremshebel(`a = ${p.a}`, `b = ${p.b}`),
    text: (p) => `Das Federpaket einer Sicherheitsbremse drückt mit ${f(`F_S = ${p.F} kN`)} auf den Hebel. Der Hydraulikzylinder hält die Bremse im Betrieb offen. Kolben ⌀${p.d} mm, Wirkungsgrad η = ${fmt(p.eta)}. a) Welche Kraft F_Z braucht der Zylinder mindestens? b) Welcher Druck ist dafür nötig? c) Ein Hydraulikschlauch platzt: Was geschieht? d) Warum baut man die Bremse so?`,
    asks: (p) => {
      const FZ = hebel(p.F, p.a, p.b);
      return [
        { k: 'a) F_Z', unit: 'kN', v: FZ }, { k: 'b) Druck p', unit: 'bar', v: druckMit(FZ * 1000, p.d, p.eta) * 10 },
        W('c) Schlauch platzt', p.o[0], 'Der Druck fällt weg, die Federn schliessen die Bremse.', [
          ['Der Druck fällt weg, die Federn öffnen die Bremse.', 'Die Federn drücken den Belag an die Scheibe. Sie schliessen.'],
          ['Der Druck steigt an, der Zylinder schliesst die Bremse.', 'Bei einem Leck fällt der Druck. Und der Zylinder öffnet, er schliesst nicht.'],
          ['Der Druck bleibt stehen, die Bremse bleibt offen.', 'Das Öl läuft aus. Der Zylinder kann keine Kraft mehr halten.'],
        ]),
        W('d) Grund', p.o[1], 'Bei einer Störung geht die Anlage von selbst in den sicheren Zustand.', [
          ['Bei einer Störung bleibt die Anlage ohne Unterbruch in Betrieb.', 'Im Gegenteil: Sie soll bei einer Störung anhalten.'],
          ['Im Betrieb braucht die Anlage so überhaupt keine Hydraulik.', 'Doch: Der Zylinder muss die Bremse dauernd offen halten.'],
          ['Im Betrieb wird so die Bremsscheibe dauernd leicht gebremst.', 'Offen heisst: Der Belag berührt die Scheibe nicht.'],
        ]),
      ];
    },
    fehler: (p) => {
      const FZ = hebel(p.F, p.a, p.b);
      return [
        { ask: 0, v: (p.F * p.b) / p.a, msg: 'Hebelarme vertauscht. Der Zylinder hat den längeren Arm, darum braucht er weniger Kraft.' },
        { ask: 0, v: (p.F * p.a) / (p.b - p.a), msg: 'Beide Arme ab dem Drehpunkt messen, nicht von der Feder aus.' },
        { ask: 1, v: druckMit(FZ * 1000, p.d, 1) * 10 * p.eta, msg: 'Durch den Wirkungsgrad teilen. Mit Reibung braucht es mehr Druck, nicht weniger.' },
        { ask: 1, v: druckMit(FZ * 1000, p.d, p.eta), msg: 'Das ist N/mm². 1 N/mm² = 10 bar.' },
      ];
    },
    tipps: () => ['Drehpunkt ist der Bolzen unten. Beide Hebelarme beginnen dort.', 'F_Z · b = F_S · a.', 'p = F_Z : (A · η). 1 N/mm² = 10 bar.'],
    loesung: (p) => {
      const FZ = hebel(p.F, p.a, p.b), A = Math.round((Math.PI / 4) * p.d ** 2), pr = (FZ * 1000) / (A * p.eta);
      return [
        `a) ${eq(`${f('F_Z')} = ${f('F_S')} · ${l('a')} : ${l('b')} = ${p.F} kN · ${p.a} mm : ${p.b} mm = ${fmt(FZ, 2)} kN`)}`,
        `b) ${eq(`A = π · ${p.d}² mm² : 4 = ${fmt(A, 0)} mm²`)}, ${eq(`p = ${f('F_Z')} : (A · η) = ${fmt(FZ * 1000, 0)} N : (${fmt(A, 0)} mm² · ${fmt(p.eta)}) = ${fmt(pr, 2)} N/mm² = ${fmt(pr * 10, 1)} bar`)}`,
        'c) Ohne Druck fehlt die Gegenkraft. Die vorgespannten Federn drücken den Belag an die Scheibe.',
        'd) Federkraft schliesst, Hydraulik öffnet: Fällt Druck oder Strom aus, hält die Anlage an.',
      ];
    },
    loesungsbild: (p) => bremshebel(`a = ${p.a}`, `b = ${p.b}`, true),
  }),
]);
