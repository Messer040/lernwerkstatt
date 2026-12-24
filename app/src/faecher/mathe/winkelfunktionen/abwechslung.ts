// Abwechslung Runde 2 (22.12.2026): Lochkoordinaten-Tabelle, V-Nut, Fase und Roboterarm aus dem Text, Morsekegel mit Tabellenbuch.
// Basis: Rechenbuch Metall S. 38–43, Tabellenbuch Metall S. 19 und S. 254 (Morsekegel, Seitenbild geprüft).
import { task, type Task } from '../../../core/types';
import { l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { sauber } from '../../maschinen/hilfe';
import { OHNE, RAD, SKIZZE, Z, bis, mm, tab } from '../laengen/abw-hilfe';
import * as A from './bilder-abwechslung';

const S = (w: number) => Math.sin(w * RAD), K = (w: number) => Math.cos(w * RAD), T = (w: number) => Math.tan(w * RAD);
const grad = (v: number, d = 2) => `${fmt(v, d)}°`;

// ---------- wf29: Lochkoordinaten-Tabelle ----------
type P29 = { n: number; R: number; st: number; k: number; f: number };
const w29 = (p: P29, i: number) => (p.st + ((i - 1) * 360) / p.n) % 360;
const xy = (p: P29, i: number): [number, number] => [p.R * K(w29(p, i)), p.R * S(w29(p, i))];
const klar29 = (p: P29, i: number) => { const [x, y] = xy(p, i).map((v) => Math.abs(v) / p.R); return x > 0.15 && y > 0.15 && Math.abs(x - y) > 0.12; };
const WF29: Task = task<P29>({
  id: 'wf29', karte: 'technik', stufe: 3, familie: 'fehler', title: 'Lochkoordinaten: Lücke und Fehler in der Tabelle', src: 'Kreativ · Tabelle prüfen',
  gen: erst<P29>({ n: 5, R: 80, st: 90, k: 3, f: 5 }, () => bis(() => { const n = pick([5, 6, 9, 10]); return { n, R: pick([40, 50, 60, 75, 90]), st: pick(n === 6 ? [15, 20] : [0, 90, 15]), k: pick([2, 3, 4, 5]), f: pick(Array.from({ length: n - 1 }, (_, i) => i + 2)) }; }, (p) => p.k !== p.f && klar29(p, p.k) && klar29(p, p.f))),
  text: (p) => { const z = Array.from({ length: p.n }, (_, i) => i + 1); return `Ein Flansch hat <b>${p.n} Bohrungen</b>, gleichmässig auf dem Lochkreis ${l(`⌀ ${2 * p.R} mm`)} verteilt. Der Nullpunkt liegt in der Mitte des Lochkreises. Loch 1 sitzt unter φ = ${p.st}°, gemessen von der positiven X-Achse aus im Gegenuhrzeigersinn. Die Tabelle für die Fräsmaschine hat eine Lücke. Und in einem anderen Loch sind X und Y vertauscht.${tab(['Loch', 'X in mm', 'Y in mm'], z.map((i) => { const [x, y] = xy(p, i); return [String(i), ...(i === p.k ? ['?', '?'] : (i === p.f ? [y, x] : [x, y]).map((v) => fmt(Math.abs(v) < 1e-6 ? 0 : v, 2)))]; }))}${SKIZZE} Zeichne den Lochkreis mit X- und Y-Achse und nummeriere die Löcher. a) Unter welchem Winkel φ sitzt Loch ${p.k}? b) X von Loch ${p.k}? c) Y von Loch ${p.k}? d) Bei welchem Loch sind X und Y vertauscht?`; },
  asks: (p) => { const [x, y] = xy(p, p.k); return [
    { k: `a) φ von Loch ${p.k}`, unit: '°', v: w29(p, p.k), exakt: true, d: 0 },
    { k: 'b) X', unit: 'mm', v: x, d: 2, tol: 0.004, neg: true },
    { k: 'c) Y', unit: 'mm', v: y, d: 2, tol: 0.004, neg: true },
    { k: 'd) Loch Nummer', unit: '', v: p.f, exakt: true, d: 0 },
  ]; },
  fehler: (p) => { const [x, y] = xy(p, p.k), w = p.st + (p.k * 360) / p.n; return [
    { ask: 0, v: w, msg: `Von Loch 1 bis Loch ${p.k} sind es nur ${p.k - 1} Schritte.` },
    { ask: 0, v: ((p.k - 1) * 360) / p.n || 1, msg: 'Der Startwinkel von Loch 1 fehlt.' },
    { ask: 1, v: y, msg: 'Sinus und Kosinus vertauscht. X liegt am Winkel φ: X = R · cos φ.' },
    { ask: 1, v: 2 * x, msg: 'Mit dem Radius rechnen, nicht mit dem Durchmesser.' },
    { ask: 1, v: -x, msg: 'Falsches Vorzeichen. Schau in der Skizze: links oder rechts von der Y-Achse?' },
    { ask: 2, v: x, msg: 'Sinus und Kosinus vertauscht. Y liegt φ gegenüber: Y = R · sin φ.' },
    { ask: 2, v: 2 * y, msg: 'Mit dem Radius rechnen, nicht mit dem Durchmesser.' },
    { ask: 2, v: -y, msg: 'Falsches Vorzeichen. Schau in der Skizze: über oder unter der X-Achse?' },
  ].filter((e) => !(e.ask === 0 && p.st === 0 && e.v === w29(p, p.k))); },
  tipps: (p) => [
    `Winkelschritt = 360° : ${p.n} = ${360 / p.n}°. Von Loch zu Loch kommt dieser Schritt dazu.`,
    'X = R · cos φ und Y = R · sin φ. Der Rechner gibt das Vorzeichen selbst richtig aus, auch bei Winkeln über 90°.',
    'Für d) reicht die Skizze: Liegt das Loch links, ist X negativ. Liegt es unten, ist Y negativ. Ist es näher an der X-Achse, ist X die grössere Zahl. Passt eine Zeile nicht, rechne sie nach.',
  ],
  loesung: (p) => { const [x, y] = xy(p, p.k), [u, v] = xy(p, p.f), wk = w29(p, p.k), wf = w29(p, p.f); return [
    OHNE('φ_k = φ_1 + (k − 1) · [360°|n]', 'X = R · cos φ', 'Y = R · sin φ'),
    Z('a)', `φ = ${p.st}° + ${p.k - 1} · ${360 / p.n}°${p.st + ((p.k - 1) * 360) / p.n >= 360 ? ' − 360°' : ''}`, grad(wk, 0)),
    Z('b)', `X = ${p.R} mm · cos ${wk}°`, mm(x)),
    Z('c)', `Y = ${p.R} mm · sin ${wk}°`, mm(y)),
    `d) <b>Loch ${p.f}</b>: φ = ${wf}°. Richtig ist X = ${p.R} mm · cos ${wf}° = ${mm(u)} und Y = ${mm(v)}.`,
    'Warnung: Den Tausch merkt man nicht am Radius. √(X² + Y²) gibt auch vertauscht genau R. Darum immer mit der Skizze prüfen.',
  ]; },
  loesungsbild: (p) => A.lochkreisXY(p.n, p.st, p.k),
});

// ---------- wf30: Welle in der V-Nut, nur Text ----------
type P30 = { al: number; w: number; d: number };
const r30 = (p: P30) => { const t = p.w / 2 / T(p.al / 2), z = p.d / 2 / S(p.al / 2); return { t, z, H: z + p.d / 2 - t }; };
const WF30: Task = task<P30>({
  id: 'wf30', karte: 'technik', stufe: 3, familie: 'kette', knobel: true, title: 'Welle im Prisma: Wie weit steht sie vor?', src: 'Kreativ · Skizze aus dem Text',
  gen: erst<P30>({ al: 90, w: 50, d: 40 }, () => bis(() => ({ al: pick([60, 90, 120]), w: pick([40, 50, 60, 70, 80]), d: pick([25, 30, 40, 50, 60, 70]) }), (p) => { const r = r30(p); return (p.d / 2) * K(p.al / 2) < 0.42 * p.w && r.H > p.d * 0.3 && r.H < p.d * 0.9; })),
  text: (p) => `Zum Anreissen liegt eine Welle ${l(`d = ${p.d} mm`)} in einem Prisma. Das Prisma ist ein Stahlblock mit einer V-förmigen Nut oben. Der Öffnungswinkel der Nut ist <b>α = ${p.al}°</b>, beide Flanken sind gleich schräg. An der Oberseite des Blocks ist die Nut ${l(`w = ${p.w} mm`)} breit. Unten läuft sie spitz zusammen. ${SKIZZE} Schau auf die Stirnseite. a) Wie tief ist die Nut (t)? b) Wie weit liegt die Wellenmitte über der Nutspitze (z)? c) Wie weit steht der höchste Punkt der Welle über der Oberseite des Blocks (H)?`,
  asks: (p) => { const r = r30(p); return [{ k: 'a) t', unit: 'mm', v: r.t, d: 2, tol: 0.005 }, { k: 'b) z', unit: 'mm', v: r.z, d: 2, tol: 0.005 }, { k: 'c) H', unit: 'mm', v: r.H, d: 2, tol: 0.012 }]; },
  fehler: (p) => { const r = r30(p); return [
    { ask: 0, v: p.w / T(p.al / 2), msg: 'Nur die halbe Breite w : 2 gehört zum rechtwinkligen Dreieck.' },
    { ask: 0, v: (p.w / 2) * T(p.al / 2), msg: 'tan = Gegenkathete : Ankathete. Hier ist t die Ankathete: durch tan teilen.' },
    { ask: 1, v: p.d / 2 / S(p.al), msg: 'Im Dreieck liegt nur der halbe Öffnungswinkel α : 2.' },
    { ask: 1, v: p.d / 2 / K(p.al / 2), msg: 'Der Radius liegt dem Winkel α : 2 gegenüber. Also Sinus.' },
    { ask: 1, v: p.d / S(p.al / 2), msg: 'Mit dem Radius rechnen, nicht mit dem Durchmesser.' },
    { ask: 2, v: r.z - r.t, msg: 'Das ist erst die Wellenmitte. Bis zum höchsten Punkt kommt der Radius dazu.' },
    { ask: 2, v: r.z + p.d / 2, msg: 'Das ist die Höhe ab der Nutspitze. Die Nuttiefe t abziehen.' },
  ]; },
  tipps: () => [
    'Die senkrechte Mittellinie teilt die Nut in zwei gleiche Hälften. In jeder Hälfte ist der Winkel α : 2.',
    'Für z: Zeichne den Radius von der Wellenmitte zum Berührpunkt. Dort ist ein rechter Winkel zur Flanke. Der Radius ist die Gegenkathete, z die Hypotenuse.',
    't = (w : 2) : tan(α : 2). z = r : sin(α : 2). H = z + r − t.',
  ],
  loesung: (p) => { const r = r30(p); return [
    OHNE('t = [w : 2|tan(α : 2)]', 'z = [d : 2|sin(α : 2)]', 'H = z + [d|2] − t'),
    Z('a)', `t = [${p.w / 2} mm|tan ${p.al / 2}°]`, mm(r.t)),
    Z('b)', `z = [${fmt(p.d / 2)} mm|sin ${p.al / 2}°]`, mm(r.z)),
    Z('c)', `H = ${mm(r.z)} + ${fmt(p.d / 2)} mm − ${mm(r.t)}`, mm(r.H)),
  ]; },
  loesungsbild: (p) => { const r = r30(p); return A.vNut({ ...p, t: r.t, z: r.z }); },
});

// ---------- wf31: Morsekegel, Werte aus dem Tabellenbuch, nur Text ----------
/** [Grösse, d_1, α/2 in °, Länge l der Aufgabe (kleiner als l_1)] Tabellenbuch Metall S. 254. */
export const MK254: [number, number, number, number][] = [[3, 23.825, 1.438, 80], [1, 12.065, 1.429, 50], [2, 17.780, 1.431, 60], [4, 31.267, 1.488, 100], [5, 44.399, 1.507, 120]];
type P31 = { i: number; s: number };
const r31 = (p: P31) => { const [mk, d1, w, L] = MK254[p.i]; return { mk, d1, w, L, d: d1 - 2 * L * T(w), a: p.s * T(w) }; };
const WF31: Task = task<P31>({
  id: 'wf31', karte: 'technik', stufe: 3, familie: 'kette', title: 'Morsekegel nachmessen', src: 'nach Tabellenbuch Metall, S. 254',
  gen: erst<P31>({ i: 0, s: 50 }, () => ({ i: pick([...MK254.keys()]), s: pick([25, 30, 40, 50]) })),
  text: (p) => { const r = r31(p); return `Du prüfst den Kegelschaft eines Fräsdorns mit <b>Morsekegel Grösse ${r.mk} (MK ${r.mk})</b>. Der Schaft ist aussen ein schlanker Kegel. Am dicken Ende hat er am Prüfort den Durchmesser d_1. Zum dünnen Ende hin wird er gleichmässig kleiner. ${SKIZZE} Zeichne den Kegel übertrieben schräg, liegend, mit Mittellinie. a) Hol d_1 aus dem Tabellenbuch (Stichwort: Morsekegel). b) Hol auch den halben Kegelwinkel α : 2. c) Der Schaft ist zwischen Spitzen gespannt. Du fährst mit der Messuhr ${l(`${p.s} mm`)} parallel zur Achse am Kegel entlang. Um wie viel ändert sich die Anzeige? d) Welchen Durchmesser d hat der Kegel ${l(`l = ${r.L} mm`)} hinter dem Prüfort?`; },
  asks: (p) => { const r = r31(p); return [
    { k: 'a) d_1', unit: 'mm', v: r.d1, exakt: true, d: 3 },
    { k: 'b) α : 2', unit: '°', v: r.w, exakt: true, d: 3 },
    { k: 'c) Anzeige', unit: 'mm', v: r.a, d: 3, tol: 0.01 },
    { k: 'd) d', unit: 'mm', v: r.d, d: 2, tol: 0.002 },
  ]; },
  fehler: (p) => { const r = r31(p); return [
    { ask: 1, v: 2 * r.w, msg: 'Das ist der ganze Kegelwinkel. Gefragt ist der halbe, zwischen Achse und Mantellinie.' },
    { ask: 2, v: 2 * r.a, msg: 'Die Messuhr misst nur eine Seite. Dort zählt der Winkel zur Achse, also α : 2.' },
    { ask: 3, v: r.d1 - r.L * T(r.w), msg: 'Der Kegel wird auf beiden Seiten kleiner. Den Unterschied zweimal abziehen.' },
    { ask: 3, v: r.d1 + 2 * r.L * T(r.w), msg: 'Zum dünnen Ende hin wird d kleiner.' },
  ]; },
  tipps: () => [
    'Die Tabelle hat für jede Grösse eine Zeile. α : 2 steht ganz rechts in der Spalte «Kegel».',
    'Dreieck: Weg an der Achse = Ankathete, Änderung am Radius = Gegenkathete. Also tan.',
    'Anzeige = Weg · tan(α : 2). Durchmesser: d = d_1 − 2 · l · tan(α : 2).',
  ],
  loesung: (p) => { const r = r31(p); return [
    OHNE('a = s · tan(α : 2)', 'd = d_1 − 2 · l · tan(α : 2)'),
    `a) und b) Tabellenbuch, MK ${r.mk}: <b>d_1 = ${fmt(r.d1, 3)} mm</b>, <b>α : 2 = ${fmt(r.w, 3)}°</b>`,
    Z('c)', `a = ${p.s} mm · tan ${fmt(r.w, 3)}°`, mm(r.a, 3)),
    Z('d)', `d = ${fmt(r.d1, 3)} mm − 2 · ${r.L} mm · tan ${fmt(r.w, 3)}°`, mm(r.d)),
    `Kontrolle mit der Verjüngung: Sie ist rund 1 : ${fmt(1 / (2 * T(r.w)), 1)}. Das heisst: Auf ${fmt(1 / (2 * T(r.w)), 1)} mm Länge wird d um 1 mm kleiner.`,
  ]; },
  loesungsbild: (p) => { const r = r31(p); return A.kegelschaft(r.mk, r.L); },
});

// ---------- wf32: Einführfase, nur Text ----------
type P32 = { D: number; f: number; be: number };
const r32 = (p: P32) => { const h = p.f * T(p.be); return { h, d: p.D - 2 * h, s: p.f / K(p.be), falsch: p.D - (2 * p.f) / T(p.be) }; };
const WF32: Task = task<P32>({
  id: 'wf32', karte: 'seite', stufe: 2, familie: 'waswaere', title: 'Einführfase: Winkel richtig lesen', src: 'Kreativ · Skizze aus dem Text',
  gen: erst<P32>({ D: 40, f: 5, be: 20 }, () => bis(() => ({ D: pick([30, 35, 50, 60, 80]), f: pick([3, 4, 5, 6, 8]), be: pick([15, 20, 25, 30]) }), (p) => { const q = r32(p); return q.falsch > 0.2 * p.D && q.d > 0.8 * p.D; })),
  text: (p) => `Ein Bolzen ${l(`⌀ ${p.D} mm`)} bekommt am Ende eine Einführfase, damit ein O-Ring nicht beschädigt wird. Die Fase ist entlang der Achse gemessen ${l(`f = ${p.f} mm`)} lang. Ihre schräge Linie bildet mit der <b>Achse</b> den Winkel <b>${p.be}°</b>. ${SKIZZE} Zeichne das Bolzenende von der Seite. a) Um wie viel wird der Radius kleiner (h)? b) Welchen Durchmesser d hat die Stirnfläche? c) Wie lang ist die schräge Linie der Fase? d) Was wäre, wenn man die ${p.be}° aus Versehen von der <b>Stirnfläche</b> aus misst? Welchen Durchmesser hätte die Stirnfläche dann?`,
  asks: (p) => { const r = r32(p); return [
    { k: 'a) h', unit: 'mm', v: r.h, d: 2, tol: 0.008 },
    { k: 'b) d', unit: 'mm', v: r.d, d: 2, tol: 0.003 },
    { k: 'c) schräge Linie', unit: 'mm', v: r.s, d: 2, tol: 0.006 },
    { k: 'd) d falsch gemessen', unit: 'mm', v: r.falsch, d: 2, tol: 0.01 },
  ]; },
  fehler: (p) => { const r = r32(p); return [
    { ask: 0, v: p.f / T(p.be), msg: 'Der Winkel liegt an der Achse. f ist die Ankathete: h = f · tan.' },
    { ask: 0, v: p.f * S(p.be), msg: 'f ist nicht die schräge Linie, sondern die Kathete an der Achse. Nimm tan.' },
    { ask: 1, v: p.D - r.h, msg: 'Der Bolzen wird rundherum kleiner. h zweimal abziehen.' },
    { ask: 2, v: p.f * K(p.be), msg: 'Die schräge Linie ist die Hypotenuse. Sie muss länger sein als f: durch cos teilen.' },
    { ask: 3, v: p.D - p.f / T(p.be), msg: 'Auch hier gilt: auf beiden Seiten abziehen.' },
  ]; },
  tipps: () => [
    'Das kleine Dreieck an der Ecke: waagrecht f, senkrecht h, schräg die Fase. Der Winkel liegt zwischen f und der schrägen Linie.',
    'tan = h : f und cos = f : schräge Linie.',
    'd = D − 2 · h. Für d) liegt der Winkel zwischen h und der schrägen Linie. Dann ist f die Gegenkathete: h = f : tan.',
  ],
  loesung: (p) => { const r = r32(p); return [
    OHNE('h = f · tan β', 'd = D − 2 · h', 's = [f|cos β]'),
    Z('a)', `h = ${p.f} mm · tan ${p.be}°`, mm(r.h)),
    Z('b)', `d = ${p.D} mm − 2 · ${mm(r.h)}`, mm(r.d)),
    Z('c)', `s = [${p.f} mm|cos ${p.be}°]`, mm(r.s)),
    Z('d)', `d = ${p.D} mm − 2 · [${p.f} mm|tan ${p.be}°]`, mm(r.falsch)),
    'Merke: Beim 45°-Winkel ist es gleich, von wo man misst. Bei allen anderen Winkeln muss klar sein, zu welcher Linie der Winkel gehört.',
  ]; },
  loesungsbild: (p) => A.fase(p),
});

// ---------- wf33: Roboterarm, Kosinussatz, nur Text ----------
type P33 = { L1: number; L2: number; ga: number; e2: number };
const r33 = (p: P33) => { const c = (p.L1 ** 2 + p.L2 ** 2 - p.e2 ** 2) / (2 * p.L1 * p.L2); return { e: Math.sqrt(p.L1 ** 2 + p.L2 ** 2 - 2 * p.L1 * p.L2 * K(p.ga)), c, g2: Math.acos(c) / RAD }; };
const WF33: Task = task<P33>({
  id: 'wf33', karte: 'schief', stufe: 3, familie: 'umgekehrt', title: 'Roboterarm: Reichweite und Winkel', src: 'Kreativ · Skizze aus dem Text',
  gen: erst<P33>({ L1: 600, L2: 450, ga: 110, e2: 700 }, () => bis(() => ({ L1: pick([500, 600, 650, 700]), L2: pick([350, 400, 450, 550]), ga: pick([70, 80, 100, 110, 120, 130]), e2: pick([500, 600, 650, 700, 750, 800, 900]) }), (p) => { const r = r33(p); return p.L1 !== p.L2 && r.g2 > 50 && r.g2 < 145 && Math.abs(r.g2 - p.ga) > 8 && Math.abs(r.g2 - 90) > 2 && Math.abs(180 - r.g2 - r.g2) > 6; })),
  text: (p) => `Ein Roboter hat zwei Arme. Der erste geht von der Schulter zum Ellbogen, ${l(`L_1 = ${p.L1} mm`)}. Der zweite geht vom Ellbogen zum Greifer, ${l(`L_2 = ${p.L2} mm`)}. Am Ellbogen schliessen die beiden Arme den Winkel <b>γ = ${p.ga}°</b> ein (Winkel zwischen den Armen). ${SKIZZE} Verbinde Schulter und Greifer mit einer geraden Linie. a) Wie weit ist der Greifer von der Schulter entfernt? b) Der Greifer soll genau ${l(`${p.e2} mm`)} von der Schulter entfernt sein. Auf welchen Winkel γ muss sich der Ellbogen stellen? c) Wie weit kommt der Greifer höchstens?`,
  asks: (p) => { const r = r33(p); return [{ k: 'a) Abstand e', unit: 'mm', v: r.e, d: 1, tol: 0.004 }, { k: 'b) γ', unit: '°', v: r.g2, d: 2, tol: 0.006 }, { k: 'c) grösster Abstand', unit: 'mm', v: p.L1 + p.L2, exakt: true, d: 0 }]; },
  fehler: (p) => { const r = r33(p); return [
    { ask: 0, v: Math.hypot(p.L1, p.L2), msg: 'Pythagoras gilt nur bei 90°. Hier braucht es den Kosinussatz.' },
    { ask: 0, v: Math.sqrt(p.L1 ** 2 + p.L2 ** 2 + 2 * p.L1 * p.L2 * K(p.ga)), msg: 'Vor 2 · a · b · cos γ steht ein Minus. Bei einem stumpfen Winkel ist cos γ negativ, dann wird daraus Plus.' },
    { ask: 0, v: r.e ** 2, msg: 'Zum Schluss die Wurzel ziehen.' },
    { ask: 1, v: 180 - r.g2, msg: 'Vorzeichen prüfen: Oben im Bruch steht L_1² + L_2² − e².' },
    { ask: 2, v: r.e, msg: 'Das gilt für den Winkel aus a). Am weitesten kommt der Arm, wenn er ganz gestreckt ist.' },
  ]; },
  tipps: () => [
    'Schulter, Ellbogen und Greifer bilden ein Dreieck ohne rechten Winkel. Du kennst zwei Seiten und den Winkel dazwischen.',
    'Kosinussatz: e² = L_1² + L_2² − 2 · L_1 · L_2 · cos γ.',
    'Für b) nach cos γ umstellen, dann cos⁻¹. Für c) an den gestreckten Arm denken: γ = 180°.',
  ],
  loesung: (p) => { const r = r33(p); return [
    OHNE('e = √[L_1² + L_2² − 2 · L_1 · L_2 · cos γ]', 'cos γ = [L_1² + L_2² − e²|2 · L_1 · L_2]'),
    Z('a)', `e = √[${p.L1}² + ${p.L2}² − 2 · ${p.L1} · ${p.L2} · cos ${p.ga}°] mm`, mm(r.e, 1)),
    Z('b)', `cos γ = [${p.L1}² + ${p.L2}² − ${p.e2}²|2 · ${p.L1} · ${p.L2}] = ${fmt(r.c, 4)}, also γ`, grad(r.g2)),
    Z('c)', `Gestreckt (γ = 180°): e_max = ${p.L1} mm + ${p.L2} mm`, `${p.L1 + p.L2} mm`),
    'Warnung: Im Arbeitsraum des Roboters darf sich niemand aufhalten. Der Schutzraum muss grösser sein als e_max.',
  ]; },
  loesungsbild: (p) => A.roboterarm(p),
});

export const ABWECHSLUNG: Task[] = sauber([WF29, WF30, WF31, WF32, WF33]);
