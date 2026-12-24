// Abwechslung Runde 2 (22.12.2026): Koordinatentabelle und NC-Programme lesen, Kontur selbst skizzieren, Nullpunkt wechseln, v_c aus dem Tabellenbuch.
// Wegbedingungen wie Tabellenbuch Metall S. 359, v_c S. 326 (Querplandrehen), am Seitenbild geprüft. Eigene Aufgaben.
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { VC_TB } from '../drehen/abwechslung';
import * as B from './bilder';
import * as A from './bilder-abwechslung';
import { drehzahl, type Pt } from './rechnen';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const prog = (z: string[]) => `<table class="tabelle"><tr><th>NC-Programm</th></tr>${z.map((t) => `<tr><td style="text-align:left"><code>${t}</code></td></tr>`).join('')}</table>`;
const vz = (x: number) => (x < 0 ? '−' : '') + fmt(Math.abs(x));
const ECKE = ['unten links', 'unten rechts', 'oben rechts', 'oben links'];

// ---------- cn45: Koordinatentabelle, Kontur skizzieren ----------
type P45 = { L: number; H: number; dx: number; dy: number; e: 1 | 2 | 3; o: number[][] };
export const pts45 = (p: P45): Pt[] => {
  const { L, H, dx, dy } = p;
  if (p.e === 1) return [[0, 0], [L - dx, 0], [L, dy], [L, H], [0, H]];
  if (p.e === 2) return [[0, 0], [L, 0], [L, H - dy], [L - dx, H], [0, H]];
  return [[0, 0], [L, 0], [L, H], [dx, H], [0, H - dy]];
};
const w45 = (p: P45) => { const P = pts45(p), i = p.e, a = P[i], b = P[i + 1]; return { P, i, a, b, kx: b[0] - a[0], ky: b[1] - a[1], s: Math.hypot(p.dx, p.dy) }; };
const C1: Task = task<P45>({
  id: 'cn45', karte: 'koordinaten', stufe: 2, familie: 'bild', title: 'Koordinatentabelle: Welche Form hat die Platte?',
  gen: erst<P45>({ L: 100, H: 60, dx: 40, dy: 30, e: 2, o: ord(4) }, () => { const [dx, dy] = pick([[40, 30], [30, 40], [24, 32], [32, 24], [20, 15], [15, 20]]); return { L: rng(80, 140, 10), H: rng(60, 90, 10), dx, dy, e: pick([1, 2, 3] as const), o: ord(4) }; }),
  text: (p) => { const w = w45(p); return `Eine Platte wird aussen gefräst. Die Konturpunkte stehen in einer Tabelle, absolut ab dem Werkstücknullpunkt W. Die Punkte sind der Reihe nach mit Geraden verbunden, P5 geht zurück zu P1.${tab(['Punkt', 'X', 'Y'], w.P.map((q, i) => [`P${i + 1}`, `${q[0]}`, `${q[1]}`]))}<b>Skizziere die Kontur</b> auf kariertem Papier (z. B. 10 mm = 1 Häuschen, X nach rechts, Y nach oben).<br>Gesucht: a) Welche Ecke ist abgeschrägt? b) Länge der schrägen Kante, c) und d) Der Weg von P${w.i + 1} nach P${w.i + 2} soll als Kettenmass (G91) programmiert werden. Wie gross sind X und Y, mit Vorzeichen?`; },
  asks: (p) => { const w = w45(p), rest = [0, 1, 2, 3].filter((j) => j !== p.e); return [
    W('a) Abgeschrägt ist die Ecke', p.o[0], ECKE[p.e], rest.map((j) => [ECKE[j], `${ECKE[j][0].toUpperCase()}${ECKE[j].slice(1)} liegt ein Konturpunkt genau in der Ecke. Dort ist der Winkel 90°.`])),
    { k: 'b) Länge', unit: 'mm', v: w.s, exakt: true },
    { k: 'c) X', unit: 'mm', v: w.kx, exakt: true, neg: w.kx < 0 },
    { k: 'd) Y', unit: 'mm', v: w.ky, exakt: true, neg: w.ky < 0 },
  ]; },
  fehler: (p) => { const w = w45(p); return [
    { ask: 1, v: p.dx + p.dy, msg: 'Das ist der Weg um die Ecke. Die schräge Kante rechnest du mit Pythagoras.' },
    { ask: 2, v: -w.kx, msg: 'Vorzeichen prüfen: Ziel minus Start.' },
    { ask: 2, v: w.b[0], msg: 'Das ist die absolute Koordinate. Kettenmass = Ziel minus Start.' },
    { ask: 3, v: -w.ky, msg: 'Vorzeichen prüfen: Ziel minus Start.' },
    { ask: 3, v: w.b[1], msg: 'Das ist die absolute Koordinate. Kettenmass = Ziel minus Start.' },
  ]; },
  tipps: () => [
    'Zeichne alle fünf Punkte ein und verbinde sie der Reihe nach. Eine Kante ist weder waagrecht noch senkrecht.',
    'Länge der schrägen Kante: Unterschied in X und Unterschied in Y sind die zwei Katheten.',
    'G91: X = X_Ziel − X_Start, Y = Y_Ziel − Y_Start. Nach links oder unten ist es negativ.',
  ],
  loesung: (p) => { const w = w45(p), n = `P${w.i + 1}`, m = `P${w.i + 2}`; return [
    `Formel ohne Zahlen: ${eq('l = √(ΔX² + ΔY²)')} und ${eq('ΔX = X_Ziel − X_Start')}`,
    `a) Von ${n} nach ${m} geht es schräg. Das ist die Ecke <b>${ECKE[p.e]}</b>.`,
    `b) ${eq(`l = √((${p.dx} mm)² + (${p.dy} mm)²) = <b>${fmt(w.s)} mm</b>`)}`,
    `c) ${eq(`X = ${w.b[0]} − ${w.a[0]} = <b>${vz(w.kx)}</b>`)}`,
    `d) ${eq(`Y = ${w.b[1]} − ${w.a[1]} = <b>${vz(w.ky)}</b>`)}. Satz: <code>G91 G01 X${w.kx} Y${w.ky}</code>`,
  ]; },
  loesungsbild: (p) => B.kontur(w45(p).P.map((q, i) => ({ p: q, name: `P${i + 1}` })), { h: 420, notiz: `Schräge Kante: ${fmt(w45(p).s)} mm` }),
});

// ---------- cn46: Fräsprogramm lesen, letzter Satz fehlt ----------
type P46 = { L: number; H: number; R: number; dx: number; dy: number; o: number[][] };
const C2: Task = task<P46>({
  id: 'cn46', karte: 'programm', stufe: 3, familie: 'umgekehrt', title: 'Fräsprogramm lesen und Kontur skizzieren',
  gen: erst<P46>({ L: 120, H: 70, R: 20, dx: 40, dy: 30, o: ord(4, 2) }, () => ({ L: rng(100, 150, 10), H: rng(60, 90, 10), R: pick([20, 25, 30]), dx: pick([20, 30, 40]), dy: pick([15, 20, 25, 30]), o: ord(4, 2) })),
  text: (p) => `Hier steht nur der Teil des Programms, der die Kontur beschreibt. Das Werkzeug steht am Anfang schon auf Tiefe bei X0 Y0. Der letzte Satz ist nicht mehr lesbar. Die Kontur soll geschlossen sein.${prog([
    'N10 G90', `N20 G01 X${p.L} Y0`, `N30 G01 X${p.L} Y${p.H - p.R}`, `N40 G03 X${p.L - p.R} Y${p.H} I-${p.R} J0`, `N50 G01 X${p.dx} Y${p.H}`, `N60 G01 X0 Y${p.H - p.dy}`, 'N70 …',
  ])}I und J geben den Kreismittelpunkt ab dem Anfangspunkt des Bogens an.<br><b>Skizziere die Kontur</b> Satz für Satz.<br>Gesucht: a) Höhe der Platte, b) Radius der Rundung, c) und d) Kreismittelpunkt absolut X und Y, e) Welche Ecke ist abgeschrägt? f) Wie heisst Satz N70?`,
  asks: (p) => [
    { k: 'a) Höhe', unit: 'mm', v: p.H, exakt: true },
    { k: 'b) Radius', unit: 'mm', v: p.R, exakt: true },
    { k: 'c) Mitte X', unit: 'mm', v: p.L - p.R, exakt: true },
    { k: 'd) Mitte Y', unit: 'mm', v: p.H - p.R, exakt: true },
    W('e) Abgeschrägt ist', p.o[0], ECKE[3], [
      [ECKE[2], 'Oben rechts ist die Rundung aus Satz N40.'],
      [ECKE[0], 'Unten links liegt der Startpunkt X0 Y0 genau in der Ecke.'],
      [ECKE[1], `Unten rechts liegt der Punkt X${p.L} Y0 genau in der Ecke.`],
    ]),
    W('f) N70', p.o[1], 'G01 X0 Y0', [
      [`G01 X0 Y${p.H}`, 'Dann fährt der Fräser wieder nach oben. Die Kontur bleibt offen.'],
      [`G01 X${p.L} Y0`, 'Dann schneidet der Fräser schräg durch das Teil.'],
      ['G00 X0 Y0', 'Die Richtung stimmt. Aber G00 ist Eilgang, im Werkstück darf man so nicht fahren.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.H - p.R, msg: 'Dort beginnt erst die Rundung. Suche den grössten Y-Wert.' },
    { ask: 2, v: p.L, msg: 'Das ist der Anfangspunkt des Bogens. I kommt noch dazu.' },
    { ask: 2, v: p.L + p.R, msg: 'I ist negativ. Der Mittelpunkt liegt links vom Anfangspunkt.' },
    { ask: 3, v: p.H, msg: 'J ist 0. Der Mittelpunkt liegt auf der Höhe des Anfangspunkts.' },
  ],
  tipps: () => [
    'Schreibe nach jedem Satz den Punkt auf und verbinde ihn mit dem vorigen. G01 = Gerade, G03 = Bogen im Gegenuhrzeigersinn.',
    'Mittelpunkt: X_M = X_Start + I, Y_M = Y_Start + J. Start ist der Punkt aus Satz N30.',
    'f) Vom letzten Punkt muss es im Vorschub zum Anfang zurückgehen.',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('X_M = X_Start + I')} und ${eq('Y_M = Y_Start + J')}`,
    `a) Grösster Y-Wert: <b>${p.H} mm</b>`,
    `b) ${eq(`R = √((−${p.R})² + 0²) mm = <b>${p.R} mm</b>`)}`,
    `c) ${eq(`X_M = ${p.L} + (−${p.R}) = <b>${p.L - p.R} mm</b>`)}`,
    `d) ${eq(`Y_M = ${p.H - p.R} + 0 = <b>${p.H - p.R} mm</b>`)}`,
    `e) Satz N60 geht von X${p.dx} Y${p.H} schräg nach X0 Y${p.H - p.dy}: <b>oben links</b>`,
    'f) <b>N70 G01 X0 Y0</b> schliesst die Kontur.',
    'Warnung: Mit G00 im Werkstück bricht der Fräser.',
  ],
  loesungsbild: (p) => B.kontur([{ p: [0, 0], name: 'P1' }, { p: [p.L, 0], name: 'P2' }, { p: [p.L, p.H - p.R], name: 'P3' }, { p: [p.L - p.R, p.H], M: [p.L - p.R, p.H - p.R], name: 'P4' }, { p: [p.dx, p.H], name: 'P5' }, { p: [0, p.H - p.dy], name: 'P6' }], { h: 430, masse: true, mitte: true, ohneY: [p.H - p.dy].filter((y) => y !== p.H - p.R) }),
});

// ---------- cn47: Drehprogramm lesen ----------
type P47 = { d1: number; f: number; l1: number; d2: number; d3: number; l2: number; l3: number };
const w47 = (p: P47) => { const lk = p.l2 - p.l1, r = (p.d3 - p.d2) / 2; return { lk, r, sch: (p.d2 - p.d1) / 2, w: (Math.atan(r / lk) * 180) / Math.PI }; };
const C3: Task = task<P47>({
  id: 'cn47', karte: 'programm', stufe: 3, familie: 'umgekehrt', title: 'Drehprogramm lesen und Werkstück skizzieren',
  gen: erst<P47>({ d1: 24, f: 2, l1: 30, d2: 40, d3: 50, l2: 55, l3: 80 }, () => {
    const d1 = pick([20, 24, 30]), d2 = d1 + pick([10, 12, 16]), l1 = pick([25, 30, 35]), l2 = l1 + pick([20, 25, 30]);
    return { d1, f: pick([1, 2]), l1, d2, d3: d2 + pick([8, 10, 12]), l2, l3: l2 + pick([20, 25]) };
  }),
  text: (p) => `Diese Sätze beschreiben die Fertigkontur eines Drehteils. X ist der Durchmesser, W liegt rechts auf der Drehachse in der Stirnfläche.${prog([
    'N10 G90', `N20 G01 X${p.d1 - 2 * p.f} Z0`, `N30 G01 X${p.d1} Z-${p.f}`, `N40 G01 X${p.d1} Z-${p.l1}`, `N50 G01 X${p.d2} Z-${p.l1}`, `N60 G01 X${p.d3} Z-${p.l2}`, `N70 G01 X${p.d3} Z-${p.l3}`,
  ])}<b>Skizziere das ganze Drehteil</b> von vorne, mit Mittellinie und mit allen Kanten.<br>Gesucht: a) Länge der Fase in Z, b) Höhe der Schulter bei Z−${p.l1} (im Radius), c) Länge des Kegels, d) Winkel zwischen Kegelmantel und Drehachse.`,
  asks: (p) => { const w = w47(p); return [
    { k: 'a) Fase', unit: 'mm', v: p.f, exakt: true },
    { k: 'b) Schulter', unit: 'mm', v: w.sch, exakt: true },
    { k: 'c) Kegellänge', unit: 'mm', v: w.lk, exakt: true },
    { k: 'd) Winkel', unit: '°', v: w.w, d: 1 },
  ]; },
  fehler: (p) => { const w = w47(p); return [
    { ask: 0, v: 2 * p.f, msg: 'Das ist der Unterschied der Durchmesser. Schau auf den Weg in Z.' },
    { ask: 1, v: p.d2 - p.d1, msg: 'X ist der Durchmesser. Die Höhe der Schulter ist die Hälfte vom Unterschied.' },
    { ask: 2, v: p.l2, msg: 'Der Kegel beginnt erst an der Schulter, nicht bei W.' },
    { ask: 3, v: (Math.atan((2 * w.r) / w.lk) * 180) / Math.PI, msg: 'Gegenkathete ist der Unterschied der Radien, nicht der Durchmesser.' },
    { ask: 3, v: 2 * w.w, msg: 'Das ist der ganze Kegelwinkel. Gefragt ist der Winkel zur Drehachse.' },
    { ask: 3, v: 90 - w.w, msg: 'Das ist der Winkel zur Stirnfläche. tan = Unterschied der Radien : Kegellänge.' },
  ]; },
  tipps: () => [
    'Beginne rechts bei W. Jeder X-Wert ist ein Durchmesser: Zeichne die Hälfte nach oben und die Hälfte nach unten.',
    'Bleibt Z gleich und nur X ändert, gibt es eine senkrechte Schulter. Ändern beide, gibt es eine Fase oder einen Kegel.',
    'd) tan α = (Unterschied der Durchmesser : 2) : Kegellänge',
  ],
  loesung: (p) => { const w = w47(p); return [
    `Formel ohne Zahlen: ${eq('tan α = (d_3 − d_2) : (2 · l_K)')}`,
    `a) Sätze N20 und N30: von Z0 nach Z−${p.f}, also <b>${p.f} mm</b> (${p.f} × 45°)`,
    `b) Sätze N40 und N50: ${eq(`(${p.d2} − ${p.d1}) mm : 2 = <b>${fmt(w.sch)} mm</b>`)}`,
    `c) Satz N60: ${eq(`${p.l2} mm − ${p.l1} mm = <b>${w.lk} mm</b>`)}`,
    `d) ${eq(`tan α = (${p.d3} − ${p.d2}) mm : (2 · ${w.lk} mm) = ${fmt(w.r / w.lk, 3)}`)}, ${eq(`α = <b>${fmt(w.w, 1)}°</b>`)}`,
  ]; },
  loesungsbild: (p) => A.drehteil({ pts: [[0, p.d1 - 2 * p.f], [-p.f, p.d1], [-p.l1, p.d1], [-p.l1, p.d2], [-p.l2, p.d3], [-p.l3, p.d3]], winkel: `${fmt(w47(p).w, 1)}°` }),
});

// ---------- cn48: Lochbild mit zwei Nullpunkten, nur Text ----------
type P48 = { L: number; B: number; a: number; d: number };
const w48 = (p: P48) => ({ x3: p.L - p.a, y3: p.B - p.a, x1: -(p.L / 2 - p.a), y1: -(p.B / 2 - p.a), e: Math.hypot(p.L - 2 * p.a, p.B - 2 * p.a) });
const C4: Task = task<P48>({
  id: 'cn48', karte: 'nullpunkte', stufe: 2, familie: 'waswaere', title: 'Gleiche Löcher, anderer Nullpunkt',
  gen: erst<P48>({ L: 120, B: 80, a: 15, d: 11 }, () => ({ L: rng(100, 200, 10), B: rng(60, 100, 10), a: pick([12, 15, 20]), d: pick([9, 11, 13]) })),
  text: (p) => `Eine rechteckige Platte ist in X ${l(`${p.L} mm`)} lang und in Y ${l(`${p.B} mm`)} breit. In jeder Ecke sitzt ein Durchgangsloch ${l(`⌀${p.d} mm`)}. Alle Lochmitten sind ${l(`${p.a} mm`)} von beiden nächsten Kanten entfernt.<br><b>Mach zuerst eine Skizze</b> von oben (X nach rechts, Y nach oben) und trage beide Nullpunkte ein.<br>Programm 1 hat den Nullpunkt W in der Ecke unten links. Gesucht: a) X und b) Y vom Loch oben <b>rechts</b>.<br>Programm 2 hat den Nullpunkt W in der Mitte der Platte. Gesucht: c) X und d) Y vom Loch unten <b>links</b>, mit Vorzeichen.<br>e) Zur Kontrolle misst du den Abstand dieser zwei Lochmitten schräg über die Platte. Wie gross muss er sein?`,
  asks: (p) => { const w = w48(p); return [
    { k: 'a) X', unit: 'mm', v: w.x3, exakt: true },
    { k: 'b) Y', unit: 'mm', v: w.y3, exakt: true },
    { k: 'c) X', unit: 'mm', v: w.x1, exakt: true, neg: true },
    { k: 'd) Y', unit: 'mm', v: w.y1, exakt: true, neg: true },
    { k: 'e) Abstand', unit: 'mm', v: w.e, tol: 0.003, d: 1 },
  ]; },
  fehler: (p) => { const w = w48(p); return [
    { ask: 0, v: p.L - 2 * p.a, msg: 'Das ist der Abstand von Loch zu Loch. Ab der Ecke fehlt nur der rechte Randabstand.' },
    { ask: 1, v: p.B - 2 * p.a, msg: 'Das ist der Abstand von Loch zu Loch. Ab der Ecke fehlt nur der obere Randabstand.' },
    { ask: 2, v: -w.x1, msg: 'Links von W ist X negativ.' },
    { ask: 2, v: p.a, msg: 'Das gilt für den Nullpunkt in der Ecke. Jetzt zählst du ab der Mitte.' },
    { ask: 3, v: -w.y1, msg: 'Unterhalb von W ist Y negativ.' },
    { ask: 4, v: Math.hypot(p.L, p.B), msg: 'Das ist die Diagonale der ganzen Platte. Gemessen wird von Lochmitte zu Lochmitte.' },
  ]; },
  tipps: () => [
    'Ab der Ecke: ganze Länge minus Randabstand.',
    'Ab der Mitte: halbe Länge minus Randabstand. Links und unten kommt ein Minus davor.',
    'e) Die zwei Lochabstände in X und Y sind die Katheten. Der Abstand hängt nicht vom Nullpunkt ab.',
  ],
  loesung: (p) => { const w = w48(p); return [
    `Formel ohne Zahlen: ${eq('X = L − a')} (Ecke), ${eq('X = −(L : 2 − a)')} (Mitte), ${eq('e = √(ΔX² + ΔY²)')}`,
    `a) ${eq(`X = ${p.L} mm − ${p.a} mm = <b>${w.x3} mm</b>`)}`,
    `b) ${eq(`Y = ${p.B} mm − ${p.a} mm = <b>${w.y3} mm</b>`)}`,
    `c) ${eq(`X = −(${p.L} mm : 2 − ${p.a} mm) = <b>${vz(w.x1)} mm</b>`)}`,
    `d) ${eq(`Y = −(${p.B} mm : 2 − ${p.a} mm) = <b>${vz(w.y1)} mm</b>`)}`,
    `e) ${eq(`e = √((${p.L - 2 * p.a} mm)² + (${p.B - 2 * p.a} mm)²) = <b>${fmt(w.e, 1)} mm</b>`)}`,
    'Der Nullpunkt in der Mitte passt gut zu symmetrischen Teilen: Alle vier Löcher haben die gleichen Zahlen, nur das Vorzeichen wechselt.',
  ]; },
  loesungsbild: (p) => A.lochbild(p),
});

// ---------- cn49: G96 mit v_c aus dem Tabellenbuch, Spindel am Anschlag ----------
type P49 = { i: number; D: number; d: number; n: number; f: number };
const w49 = (p: P49) => { const vc = VC_TB[p.i].plan; return { vc, nD: drehzahl(vc, p.D), dg: (vc * 1000) / (Math.PI * p.n), vd: (Math.PI * p.d * p.n) / 1000 }; };
const C5: Task = task<P49>({
  id: 'cn49', karte: 'programm', stufe: 3, familie: 'kette', title: 'Plandrehen mit G96: Wann ist die Spindel am Anschlag?', src: 'v_c: Tabellenbuch Metall S. 326',
  gen: erst<P49>({ i: 0, D: 60, d: 12, n: 4000, f: 0.15 }, () => {
    for (;;) { const q = { i: rng(0, VC_TB.length - 1, 1), D: pick([60, 70, 80, 90]), d: pick([8, 10, 12, 15]), n: pick([3000, 3500, 4000]), f: pick([0.1, 0.15, 0.2]) }, w = w49(q); if (w.dg < 0.85 * q.D && w.dg > 1.2 * q.d) return q; }
  }),
  text: (p) => `Eine Stirnfläche wird von ⌀${p.D} nach innen bis ⌀${p.d} fertig plangedreht (Querplandrehen). Werkstoff: <b>${VC_TB[p.i].n}</b>. Werkzeug: Hartmetall. Die Spindel dreht höchstens mit ${v(`${p.n} 1/min`)}. Im Programm fehlt eine Zahl:${prog([`N40 G96 S??? G95 F${p.f} M04`])}Hol v_c im Tabellenbuch: Schnittdaten beim Drehen, Richtwerte mit Hartmetall. Nimm den Startwert (fett) aus der richtigen Spalte.<br>Gesucht: a) Zahl unter S, b) Drehzahl bei ⌀${p.D}, c) Bis zu welchem kleinsten Durchmesser bleibt v_c gleich? d) Wie gross ist v_c noch bei ⌀${p.d}?`,
  asks: (p) => { const w = w49(p); return [
    { k: 'a) S', unit: '', v: w.vc, exakt: true, d: 0 },
    { k: 'b) n', unit: '1/min', v: w.nD, d: 0 },
    { k: 'c) kleinster ⌀', unit: 'mm', v: w.dg, d: 1 },
    { k: 'd) v_c innen', unit: 'm/min', v: w.vd, d: 0 },
  ]; },
  fehler: (p) => { const w = w49(p); return [
    { ask: 0, v: VC_TB[p.i].schr, msg: 'Das ist Längsrunddrehen, Schruppen. Hier wird eine Stirnfläche plangedreht.' },
    { ask: 0, v: VC_TB[p.i].schl, msg: 'Das ist Längsrunddrehen, Schlichten. Hier wird eine Stirnfläche plangedreht.' },
    { ask: 0, v: w.nD, msg: 'Bei G96 steht unter S die Schnittgeschwindigkeit, nicht die Drehzahl.' },
    { ask: 1, v: p.n, msg: 'Die Höchstdrehzahl braucht die Spindel erst weiter innen.' },
    { ask: 2, v: p.d, msg: `Bei ⌀${p.d} müsste die Spindel ${fmt(drehzahl(w.vc, p.d), 0)} 1/min drehen. Das kann sie nicht.` },
    { ask: 3, v: w.vc, msg: 'So weit innen ist die Spindel am Anschlag. v_c sinkt dann mit dem Durchmesser.' },
  ]; },
  tipps: () => [
    'G96 = konstante Schnittgeschwindigkeit. Unter S steht v_c in m/min.',
    'c) Setze die Höchstdrehzahl ein und stelle nach d um: d = v_c : (π · n).',
    'd) Weiter innen bleibt n auf dem Höchstwert: v_c = π · d · n.',
  ],
  loesung: (p) => { const w = w49(p); return [
    `Formel ohne Zahlen: ${eq('v_c = π · d · n')}`,
    `a) Tabellenbuch, ${VC_TB[p.i].n}, Querplandrehen: ${v(`<b>v_c = ${w.vc} m/min</b>`)}, also <b>S${w.vc}</b>`,
    `b) ${eq(`n = ${w.vc} m/min : (π · ${fmt(p.D / 1000, 3)} m) = <b>${fmt(w.nD, 0)} 1/min</b>`)}`,
    `c) ${eq(`d = ${w.vc} m/min : (π · ${p.n} 1/min) = ${fmt(w.dg / 1000, 4)} m = <b>${fmt(w.dg, 1)} mm</b>`)}`,
    `d) n bleibt bei ${p.n} 1/min: ${eq(`v_c = π · ${fmt(p.d / 1000, 3)} m · ${p.n} 1/min = <b>${fmt(w.vd, 0)} m/min</b>`)}`,
    'Darum wird die Fläche in der Mitte oft etwas rauer.',
    'Warnung: Bei hoher Drehzahl nimmt die Spannkraft im Futter ab. Die Höchstdrehzahl des Futters einhalten.',
  ]; },
});

export const ABWECHSLUNG: Task[] = sauber([C1, C2, C3, C4, C5]);
