// «Messen», Abgleich mit dem Arbeitsbuch Physik 2018 (22.12.2026): S. 10–12 (Endmasse, Flächenfehler) und Kap. 12.2–12.3
// (Fehlerfortpflanzung, hier ohne Ableitung: Prozente addieren oder Grenzwerte einsetzen). Eigene Texte und Bilder.
// Buchwerte beim ersten Aufruf, Test: tests/messen-ap-buch.test.ts. Endmasse: 46-teiliger Satz (FK S. 25).
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { eq, l } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { endmassKombination } from './rechnen';
import { exzenter, grenzRechteck } from './bilder-ap';

const AP = 'nach Arbeitsbuch Physik ';
const rd = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;
/** Toleranz: ± abs gilt als richtig. */
const um = (abs: number, v: number) => Math.max(1e-6, abs / Math.abs(v));
const vz = (x: number, d?: number) => `${x > 0 ? '+' : '−'}${fmt(Math.abs(x), d)}`;
const zwei = (x: number) => x.toFixed(2).replace('.', ',');
const tan = (g: number) => Math.tan((g * Math.PI) / 180);
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- mp10: Flächenfehler in % (ohne Bild) ----------
interface P10 { s: number; d1: number; d2: number; o: number[][] }
const MP10 = task<P10>({
  id: 'mp10', karte: 'prozent', stufe: 2, familie: 'rechnen', title: 'Abdeckblech nicht quadratisch: Flächenfehler', src: `${AP}11/3`,
  gen: erst<P10>({ s: 600, d1: -1, d2: 3, o: ord(4) }, () => {
    for (;;) {
      const v = pick([-1, 1]), p = { s: pick([400, 500, 600, 800]), d1: -v * rng(1, 3, 1), d2: v * rng(2, 5, 1), o: ord(4) };
      if (Math.abs(p.d1 + p.d2) >= 1 && Math.abs(p.d1) !== Math.abs(p.d2)) return p;
    }
  }),
  text: (p) => `Ein quadratisches Abdeckblech soll ${p.s} mm Kantenlänge haben. Beim Nachmessen ist eine Seite ${p.s + p.d1} mm und die andere ${p.s + p.d2} mm lang. Mach eine Skizze. a) Wie gross ist die Sollfläche in cm²? b) Wie gross ist die Istfläche in cm² (auf 0,1 cm² genau)? c) Wie gross ist der Flächenfehler in cm² (mit Vorzeichen)? d) Wie viel Prozent der Sollfläche sind das? e) Warum ist dieser Fehler so klein?`,
  asks: (p) => {
    const A = p.s ** 2 / 100, I = ((p.s + p.d1) * (p.s + p.d2)) / 100, d = I - A;
    return [
      { k: 'a) A_soll', unit: 'cm²', v: A, d: 0, tol: 0.0001 },
      { k: 'b) A_ist', unit: 'cm²', v: I, d: 1, tol: um(0.06, I) },
      { k: 'c) ΔA', unit: 'cm²', v: d, d: 2, tol: Math.max(0.015, um(0.08, d)), neg: true },
      { k: 'd) relativ', unit: '%', v: (d / A) * 100, d: 2, tol: Math.max(0.03, um(0.0052, (d / A) * 100)), neg: true },
      W('e) Weil', p.o[0], 'eine Seite zu lang und eine zu kurz ist', [
        ['eine Fläche immer genauer ist als eine Länge', 'Nein. Sind beide Seiten zu lang, addieren sich die Prozente und der Flächenfehler wird grösser.'],
        ['ein Millimeter bei einem Blech wenig zählt', 'Wie viel ein Millimeter zählt, sagt erst der Anteil in Prozent. Hier heben sich zwei Fehler teilweise auf.'],
        ['bei einem Quadrat nur eine Seite zählt', 'Für A = l · b zählen beide Seiten.'],
      ]),
    ];
  },
  fehler: (p) => {
    const A = p.s ** 2, d = (p.s + p.d1) * (p.s + p.d2) - A, r1 = Math.abs(p.d1 / p.s) * 100, r2 = Math.abs(p.d2 / p.s) * 100;
    return [
      { ask: 0, v: A, msg: 'Das sind mm². 1 cm² = 100 mm².' },
      { ask: 0, v: A / 10, msg: 'Bei Flächen ist die Umrechnungszahl 100: 1 cm² = 10 mm · 10 mm.' },
      { ask: 2, v: -d / 100, msg: 'Vorzeichen: Istfläche minus Sollfläche.' },
      { ask: 2, v: (p.d1 * p.d2) / 100, msg: 'Nicht die beiden Längenfehler malnehmen. Rechne Istfläche minus Sollfläche.' },
      { ask: 3, v: d / A, msg: 'Das ist der Anteil. In Prozent: mal 100.' },
      { ask: 3, v: r1 + r2, msg: 'Die Seiten weichen in verschiedene Richtungen ab. Darum mit Vorzeichen addieren.' },
    ];
  },
  tipps: (p) => ['Fehler = Istwert minus Sollwert, auch bei einer Fläche.', `A_soll = ${p.s} mm · ${p.s} mm, A_ist = ${p.s + p.d1} mm · ${p.s + p.d2} mm. Dann durch 100 für cm².`, 'In Prozent: ΔA : A_soll · 100 %.'],
  loesung: (p) => {
    const A = p.s ** 2, I = (p.s + p.d1) * (p.s + p.d2), d = I - A, r1 = (p.d1 / p.s) * 100, r2 = (p.d2 / p.s) * 100;
    return [
      eq('ΔA = A_ist − A_soll'),
      `a) A_soll = ${p.s} mm · ${p.s} mm = ${fmt(A, 0)} mm² = <b>${fmt(A / 100, 0)} cm²</b>`,
      `b) A_ist = ${p.s + p.d1} mm · ${p.s + p.d2} mm = ${fmt(I, 0)} mm² = <b>${fmt(I / 100, 1)} cm²</b>`,
      `c) ΔA = ${fmt(I / 100, 2)} − ${fmt(A / 100, 0)} = <b>${vz(d / 100, 2)} cm²</b>`,
      `d) ${vz(d / 100, 2)} cm² : ${fmt(A / 100, 0)} cm² · 100 % = <b>${vz((d / A) * 100, 2)} %</b>`,
      `e) <b>Eine Seite ist zu lang, die andere zu kurz.</b> Kontrolle mit den Prozenten der Seiten: ${vz(r1, 2)} % ${r2 > 0 ? '+' : '−'} ${fmt(Math.abs(r2), 2)} % ≈ ${vz(r1 + r2, 2)} %.`,
      'Achtung: Die Fläche passt fast, das Blech aber nicht. Die Fläche allein sagt nichts über die Masse der Seiten.',
    ];
  },
});

// ---------- mp11: Grenzwerte einer Fläche ----------
interface P11 { l: number; b: number; u: number; o: number[][] }
const f11 = (p: P11) => {
  const min = p.l * p.b, max = (p.l + p.u) * (p.b + p.u), lm = p.l + p.u / 2, bm = p.b + p.u / 2;
  return { min, max, lm, bm, mitte: lm * bm, halb: (max - min) / 2, pl: (p.u / 2 / lm) * 100, pb: (p.u / 2 / bm) * 100 };
};
const MP11 = task<P11>({
  id: 'mp11', karte: 'prozent', stufe: 2, familie: 'bild', title: 'Zwischen welchen Werten liegt die Fläche?', src: `${AP}11/4`,
  gen: erst<P11>({ l: 144, b: 86, u: 1, o: ord(3) }, () => ({ l: rng(120, 240, 1), b: rng(40, 95, 1), u: pick([1, 2]), o: ord(3) })),
  draw: (p) => grenzRechteck({ l: `l = ${p.l} … ${p.l + p.u}`, b: `b = ${p.b} … ${p.b + p.u}` }),
  text: (p) => `Du misst eine Platte mit einem Massband. Sicher ist nur: Die Länge liegt zwischen ${p.l} mm und ${p.l + p.u} mm, die Breite zwischen ${p.b} mm und ${p.b + p.u} mm. a) Kleinste mögliche Fläche? b) Grösste mögliche Fläche? c) Du gibst die Fläche als «Mittelwert ± ΔA» an. Wie gross ist ΔA? d) Wie viel Prozent vom Mittelwert ist ΔA? e) Du darfst nur eine Seite mit dem Messschieber genauer messen. Welche?`,
  asks: (p) => {
    const w = f11(p);
    return [
      { k: 'a) A_min', unit: 'mm²', v: w.min, d: 0, exakt: true },
      { k: 'b) A_max', unit: 'mm²', v: w.max, d: 0, exakt: true },
      { k: 'c) ± ΔA', unit: 'mm²', v: w.halb, d: 1, tol: 0.005 },
      { k: 'd) relativ', unit: '%', v: (w.halb / w.mitte) * 100, d: 2, tol: 0.012 },
      W('e) Genauer messen:', p.o[0], 'die Breite b, die kurze Seite', [
        ['die Länge l, die lange Seite', 'Bei der langen Seite ist die gleiche Abweichung in mm der kleinere Anteil.'],
        ['egal, beide sind gleich unsicher', 'In mm gleich, in Prozent nicht. Für die Fläche zählen die Prozente.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = f11(p);
    return [
      { ask: 0, v: p.l * (p.b + p.u), msg: 'Für die kleinste Fläche beide kleinsten Masse nehmen.' },
      { ask: 1, v: (p.l + p.u) * p.b, msg: 'Für die grösste Fläche beide grössten Masse nehmen.' },
      { ask: 2, v: w.max - w.min, msg: 'Das ist der ganze Bereich. ± ΔA ist die Hälfte davon.' },
      { ask: 2, v: p.u * p.u, msg: 'Nicht die Unsicherheiten malnehmen. ΔA = (A_max − A_min) : 2.' },
      { ask: 3, v: ((w.max - w.min) / w.mitte) * 100, msg: 'Nimm ± ΔA, also die Hälfte des ganzen Bereichs.' },
    ];
  },
  tipps: () => ['Grenzwerte einsetzen: klein mal klein, gross mal gross.', 'ΔA = (A_max − A_min) : 2. Der Mittelwert liegt genau dazwischen.', 'Anteil = ΔA : Mittelwert · 100 %. Kontrolle: Prozente der beiden Seiten addieren.'],
  loesung: (p) => {
    const w = f11(p);
    return [
      eq('A = l · b'),
      `a) A_min = ${p.l} mm · ${p.b} mm = <b>${fmt(w.min, 0)} mm²</b>`,
      `b) A_max = ${p.l + p.u} mm · ${p.b + p.u} mm = <b>${fmt(w.max, 0)} mm²</b>`,
      `c) ΔA = (${fmt(w.max, 0)} − ${fmt(w.min, 0)}) mm² : 2 = <b>± ${fmt(w.halb, 1)} mm²</b>`,
      `d) Mittelwert = (${fmt(w.min, 0)} + ${fmt(w.max, 0)}) mm² : 2 ≈ ${fmt(w.mitte, 0)} mm². ${fmt(w.halb, 1)} : ${fmt(w.mitte, 0)} · 100 % = <b>${fmt((w.halb / w.mitte) * 100, 2)} %</b>`,
      `Kontrolle mit der Regel «Produkt: Prozente addieren»: l ± ${fmt(w.pl, 2)} %, b ± ${fmt(w.pb, 2)} %, zusammen ${fmt(w.pl + w.pb, 2)} %.`,
      `e) <b>Die Breite.</b> Sie bringt ${fmt(w.pb, 2)} % der Unsicherheit, die Länge nur ${fmt(w.pl, 2)} %.`,
    ];
  },
  loesungsbild: (p) => grenzRechteck({ l: `l = ${p.l} … ${p.l + p.u}`, b: `b = ${p.b} … ${p.b + p.u}`, loesung: { min: `${fmt(f11(p).min, 0)} mm²`, max: `${fmt(f11(p).max, 0)} mm²` } }),
});

// ---------- mp12: Quadrat verdoppelt (P = R · I²), vorwärts und umgekehrt ----------
interface P12 { R: number; I: number; e: number; z: number; o: number[][] }
const MP12 = task<P12>({
  id: 'mp12', karte: 'prozent', stufe: 3, familie: 'umgekehrt', title: 'Quadrat in der Formel: Wie genau muss ich messen?', src: `${AP}207/3 (Frage e eigene)`,
  gen: erst<P12>({ R: 12, I: 10, e: 5, z: 6, o: ord(4) }, () => ({ R: pick([15, 22, 33, 47, 68]), I: pick([20, 25, 40, 50, 80]), e: pick([2, 2.5, 3, 4]), z: pick([1, 3, 7]), o: ord(4) })),
  text: (p) => `Die Leistung in einem Widerstand wird aus dem gemessenen Strom gerechnet: P = R · I².${
    tab(['Grösse', 'Wert', 'Abweichung'], [['R', `${p.R} Ω`, 'keine (genau bekannt)'], ['I', `${p.I} mA`, `± ${fmt(p.e, 1)} %`]])}a) Wie viele mA kann der Strom abweichen? b) Leistung P in mW? c) Relative Abweichung von P in % (mit der Regel für Potenzen)? d) Abweichung von P in mW? e) Umgekehrt: P soll auf ± ${p.z} % genau sein. Auf wie viel Prozent genau musst du I höchstens messen?`,
  asks: (p) => {
    const P = (p.R * p.I ** 2) / 1000;
    return [
      { k: 'a) ± ΔI', unit: 'mA', v: (p.I * p.e) / 100, d: 2 },
      { k: 'b) P', unit: 'mW', v: P },
      { k: 'c) P relativ', unit: '%', v: 2 * p.e, d: 1 },
      { k: 'd) ± ΔP', unit: 'mW', v: (P * 2 * p.e) / 100, d: 3 },
      { k: 'e) I auf ±', unit: '%', v: p.z / 2, d: 1 },
    ];
  },
  fehler: (p) => {
    const P = (p.R * p.I ** 2) / 1000;
    return [
      { ask: 0, v: p.e, msg: `Das sind Prozent. Rechne ${fmt(p.e, 1)} % von ${p.I} mA.` },
      { ask: 1, v: p.R * p.I, msg: 'Das ist die Spannung U = R · I in mV. In der Formel steht I².' },
      { ask: 1, v: P / 1000, msg: 'Das sind W. 1 W = 1000 mW.' },
      { ask: 1, v: P * 1000, msg: 'Ω · mA² gibt µW. Für mW noch durch 1000 teilen (oder I in A einsetzen).' },
      { ask: 2, v: p.e, msg: 'I kommt zweimal vor (I · I). Darum zählt seine Abweichung doppelt.' },
      { ask: 2, v: p.e ** 2, msg: 'Nicht die Prozente quadrieren, sondern mal die Hochzahl 2.' },
      { ask: 3, v: (P * p.e) / 100, msg: 'Nimm die Prozente von P (doppelt), nicht die von I.' },
      { ask: 4, v: 2 * p.z, msg: 'Umgekehrt: Der Strom muss genauer sein als die Leistung, also halbieren.' },
      { ask: 4, v: p.z, msg: 'Dann wäre P doppelt so ungenau. I² verdoppelt die Prozente.' },
    ];
  },
  tipps: () => ['I² heisst I · I. Bei einem Produkt addieren sich die Prozente.', 'Relative Abweichung von P = 2 · relative Abweichung von I. R ist genau und bringt nichts dazu.', 'Bei e) den gleichen Zusammenhang umstellen: Prozente von I = Prozente von P : 2.'],
  loesung: (p) => {
    const P = (p.R * p.I ** 2) / 1000, g = (1 + p.e / 100) ** 2;
    return [
      eq('P = R · I²'), eq('ΔP/P = 2 · ΔI/I'),
      `a) ΔI = ${fmt(p.e, 1)} % · ${p.I} mA = <b>± ${fmt((p.I * p.e) / 100, 2)} mA</b>`,
      `b) P = ${p.R} Ω · (${fmt(p.I / 1000, 3)} A)² = ${fmt(P / 1000, 4)} W = <b>${fmt(P)} mW</b>`,
      `c) 2 · ${fmt(p.e, 1)} % = <b>± ${fmt(2 * p.e, 1)} %</b>. Kontrolle mit dem Grenzwert: ${fmt(1 + p.e / 100, 3)}² = ${fmt(g, 4)}, also ${fmt((g - 1) * 100, 1)} % mehr. Die Regel stimmt fast genau.`,
      `d) ΔP = ${fmt(2 * p.e, 1)} % · ${fmt(P)} mW = <b>± ${fmt((P * 2 * p.e) / 100, 3)} mW</b>`,
      `e) ${p.z} % : 2 = <b>± ${fmt(p.z / 2, 1)} %</b>. Grössen im Quadrat muss man besonders genau messen, z. B. den Durchmesser bei der Kreisfläche.`,
    ];
  },
});

// ---------- mp13: Quotient, Fehler finden ----------
interface P13 { s: number; ds: number; t: number; dt: number; o: number[][] }
const MP13 = task<P13>({
  id: 'mp13', karte: 'prozent', stufe: 2, familie: 'fehler', title: 'Fehler finden: Jonas und die grösste Geschwindigkeit', src: `${AP}208/3 (Werte), Fehler eigen`,
  gen: erst<P13>({ s: 50, ds: 1, t: 2.5, dt: 0.1, o: ord(4) }, () => ({ s: pick([20, 30, 40, 80]), ds: pick([0.2, 0.5, 1]), t: pick([2, 4, 5, 8]), dt: pick([0.1, 0.2]), o: ord(4) })),
  text: (p) => {
    const a = (x: number) => fmt(x, 1);
    return `Ein Wagen fährt gleichmässig eine Messstrecke. Gemessen: s = ${a(p.s)} m ± ${a(p.ds)} m und t = ${a(p.t)} s ± ${a(p.dt)} s. Jonas rechnet so:<br>Zeile 1: v = ${a(p.s)} m : ${a(p.t)} s = ${fmt(p.s / p.t, 2)} m/s<br>Zeile 2: v_max = ${a(p.s + p.ds)} m : ${a(p.t + p.dt)} s = ${fmt((p.s + p.ds) / (p.t + p.dt), 2)} m/s<br>Zeile 3: v_min = ${a(p.s - p.ds)} m : ${a(p.t - p.dt)} s = ${fmt((p.s - p.ds) / (p.t - p.dt), 2)} m/s<br>a) Was hat er falsch gemacht? b) Wie gross ist v_max wirklich? c) Wie gross ist v_min wirklich? d) Rechne die relative Abweichung von v mit der Regel für Quotienten. e) Wie gross ist damit ± Δv?`;
  },
  asks: (p) => {
    const v = p.s / p.t, r = (p.ds / p.s + p.dt / p.t) * 100;
    return [
      W('a) Fehler', p.o[0], 'Er hat Weg und Zeit gleichzeitig grösser gemacht', [
        ['Er hat die Zeit durch den Weg geteilt', 'Nein, v = s : t stimmt. Schau, welche Zeit zur grössten Geschwindigkeit gehört.'],
        ['Er hat m/s und km/h durcheinandergebracht', 'Alle Werte sind in m und s. Schau, welche Zeit zur grössten Geschwindigkeit gehört.'],
        ['Er hat die Abweichungen in m statt in Prozent genommen', 'Bei Grenzwerten setzt man die Abweichungen in m und s ein. Das ist richtig.'],
      ]),
      { k: 'b) v_max', unit: 'm/s', v: (p.s + p.ds) / (p.t - p.dt), d: 2, tol: 0.003 },
      { k: 'c) v_min', unit: 'm/s', v: (p.s - p.ds) / (p.t + p.dt), d: 2, tol: 0.003 },
      { k: 'd) v relativ', unit: '%', v: r, d: 2 },
      { k: 'e) ± Δv', unit: 'm/s', v: (v * r) / 100, d: 3, tol: 0.04 },
    ];
  },
  fehler: (p) => {
    const rs = (p.ds / p.s) * 100, rt = (p.dt / p.t) * 100;
    return [
      { ask: 1, v: (p.s + p.ds) / (p.t + p.dt), msg: 'Das ist der Wert von Jonas. Schnell heisst: viel Weg in wenig Zeit.' },
      { ask: 2, v: (p.s - p.ds) / (p.t - p.dt), msg: 'Das ist der Wert von Jonas. Langsam heisst: wenig Weg in viel Zeit.' },
      { ask: 3, v: Math.abs(rs - rt), msg: 'Auch beim Teilen werden die Prozente addiert, nicht abgezogen.' },
      { ask: 3, v: rs / rt, msg: 'Die Prozente nicht teilen, sondern addieren.' },
      { ask: 3, v: (p.ds + p.dt) * 100, msg: 'Meter und Sekunden kann man nicht addieren. Zuerst beide in Prozent umrechnen.' },
    ];
  },
  tipps: () => ['Kann v_max kleiner sein als v? Prüfe die Resultate von Jonas.', 'Ein Bruch wird am grössten, wenn oben viel und unten wenig steht.', 'Quotient: relative Abweichungen addieren. Δv = Prozentsatz · v.'],
  loesung: (p) => {
    const v = p.s / p.t, rs = (p.ds / p.s) * 100, rt = (p.dt / p.t) * 100, r = rs + rt, a = (x: number) => fmt(x, 1);
    return [
      eq('v = s : t'),
      `a) <b>Er hat Weg und Zeit gleichzeitig grösser gemacht.</b> Das hebt sich teilweise auf.`,
      `b) v_max = ${eq('s_max : t_min')} = ${a(p.s + p.ds)} m : ${a(p.t - p.dt)} s = <b>${fmt((p.s + p.ds) / (p.t - p.dt), 2)} m/s</b>`,
      `c) v_min = ${eq('s_min : t_max')} = ${a(p.s - p.ds)} m : ${a(p.t + p.dt)} s = <b>${fmt((p.s - p.ds) / (p.t + p.dt), 2)} m/s</b>`,
      `d) s: ${a(p.ds)} : ${a(p.s)} = ${fmt(rs, 2)} %, t: ${a(p.dt)} : ${a(p.t)} = ${fmt(rt, 2)} %. Zusammen <b>${fmt(r, 2)} %</b>`,
      `e) Δv = ${fmt(r, 2)} % · ${fmt(v, 2)} m/s = <b>± ${fmt((v * r) / 100, 3)} m/s</b>. Das passt gut zu den Grenzwerten aus b) und c).`,
      `Am meisten bringt es, ${rt > rs ? 'die Zeit' : rt < rs ? 'den Weg' : 'beides'} genauer zu messen.`,
    ];
  },
});

// ---------- mp14: Winkelfunktion, nur mit Grenzwerten (ohne Bild) ----------
interface P14 { a: number; d: number; o: number[][] }
const MP14 = task<P14>({
  id: 'mp14', karte: 'prozent', stufe: 3, familie: 'kette', title: 'Haftreibungszahl aus dem Winkel: Wie sicher?', src: `${AP}207/11 (mit Grenzwerten statt Ableitung)`,
  gen: erst<P14>({ a: 14, d: 1, o: ord(4) }, () => ({ a: rng(10, 32, 1), d: pick([0.5, 1, 1.5]), o: ord(4) })),
  text: (p) => `Ein Klotz liegt auf einer Platte. Du kippst die Platte langsam, bis er gerade zu rutschen beginnt. Der Winkelmesser zeigt α = ${p.a}°, die Messunsicherheit ist ± ${fmt(p.d, 1)}°. Es gilt μ_0 = tan α. a) Wie gross ist μ_0? b) Wie gross ist μ_0 mindestens? c) höchstens? d) Um wie viel Prozent kann μ_0 nach oben abweichen? e) Warum rechnest du hier mit Grenzwerten?`,
  asks: (p) => [
    { k: 'a) μ_0', unit: '', v: tan(p.a), d: 3, tol: um(0.0011, tan(p.a)) },
    { k: 'b) μ_0 min', unit: '', v: tan(p.a - p.d), d: 3, tol: um(0.0011, tan(p.a - p.d)) },
    { k: 'c) μ_0 max', unit: '', v: tan(p.a + p.d), d: 3, tol: um(0.0011, tan(p.a + p.d)) },
    { k: 'd) relativ', unit: '%', v: (tan(p.a + p.d) / tan(p.a) - 1) * 100, d: 1, tol: 0.06 },
    W('e) Weil', p.o[0], 'die Prozentregel nur für Mal, Geteilt und Hoch gilt', [
      ['die Prozentregel nur für Kräfte und Längen gilt', 'Sie gilt für alle Grössen, aber nur bei Mal, Geteilt und Hoch. Hier steht ein Tangens.'],
      ['ein Winkel in Grad keine Messunsicherheit hat', 'Doch, sie steht im Text. Der Tangens ist der Grund.'],
      ['eine Reibungszahl keine Einheit in Prozent haben darf', 'Eine Abweichung in Prozent geht immer. Der Tangens ist der Grund.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: Math.sin((p.a * Math.PI) / 180), msg: 'Das ist sin α. Beim Rutschbeginn gilt μ_0 = tan α.' },
    { ask: 0, v: Math.abs(Math.tan(p.a)), msg: 'Der Taschenrechner steht auf Bogenmass. Stelle ihn auf DEG.' },
    { ask: 1, v: tan(p.a) - tan(p.d), msg: 'Zuerst den kleinsten Winkel bilden, dann den Tangens nehmen.' },
    { ask: 2, v: tan(p.a) + tan(p.d), msg: 'Zuerst den grössten Winkel bilden, dann den Tangens nehmen.' },
    { ask: 3, v: tan(p.a + p.d) / tan(p.a) - 1, msg: 'Das ist der Anteil. In Prozent: mal 100.' },
  ],
  tipps: (p) => ['Die Formel ist einfach. Setze drei Winkel ein: gemessen, kleinster, grösster.', `Kleinster Winkel ${fmt(p.a - p.d, 1)}°, grösster ${fmt(p.a + p.d, 1)}°. Taschenrechner auf DEG.`, 'Abweichung in Prozent = (μ_0max − μ_0) : μ_0 · 100 %. Rechne mit den nicht gerundeten Werten.'],
  loesung: (p) => {
    const m = tan(p.a), x = tan(p.a + p.d);
    return [
      eq('μ_0 = tan α'),
      `a) μ_0 = tan ${p.a}° = <b>${fmt(m, 3)}</b>`,
      `b) kleinster Winkel: tan ${fmt(p.a - p.d, 1)}° = <b>${fmt(tan(p.a - p.d), 3)}</b>`,
      `c) grösster Winkel: tan ${fmt(p.a + p.d, 1)}° = <b>${fmt(x, 3)}</b>`,
      `d) (${fmt(x, 4)} − ${fmt(m, 4)}) : ${fmt(m, 4)} · 100 % = <b>${fmt((x / m - 1) * 100, 1)} %</b>`,
      'e) <b>Die Prozentregel gilt nur für Mal, Geteilt und Hoch.</b> Grenzwerte einsetzen geht dagegen bei jeder Formel.',
      'Merke: Ein kleiner Fehler beim Winkel gibt hier schnell mehrere Prozent. Darum mehrmals messen.',
    ];
  },
});

// ---------- ml4, ml5: Aussermittigkeit mit Endmassen ----------
interface PE { D: number; d: number; x: number; st: number[] }
const summe = (a: number[]) => rd(a.reduce((s, b) => s + b, 0), 3);
const hoehe = (D: number, d: number, x: number) => rd(D / 2 - d / 2 + x, 3);
const masse = () => ({ D: rng(48, 64, 0.02), d: rng(18, 28, 0.02), x: rng(3, 8, 0.01) });
const ML4 = task<PE>({
  id: 'ml4', karte: 'lehren', stufe: 2, familie: 'bild', title: 'Exzenterbolzen: Aussermittigkeit messen', src: `${AP}10/4`,
  gen: erst<PE>({ D: 55.74, d: 24.06, x: 4.64, st: [10, 8, 1.4, 1.08] }, () => {
    const p = masse(); return { ...p, st: [...endmassKombination(hoehe(p.D, p.d, p.x))].reverse() };
  }),
  draw: (p) => exzenter({ D: p.D, d: p.d, x: p.x, teile: p.st, tD: `⌀${zwei(p.D)}`, td: `⌀${zwei(p.d)}`, tx: 'x = ?' }),
  text: (p) => `Ein Exzenterbolzen liegt mit dem dicken Teil auf der Messplatte. Unter den Zapfen passt genau ein Stapel Endmasse: ${p.st.map((v) => `${fmt(v, 3)} mm`).join(' + ')}. Gesucht ist die Aussermittigkeit x (Abstand der beiden Achsen). a) Wie hoch ist der Stapel? b) Wie hoch über der Platte liegt die Achse des Zapfens? c) Wie hoch liegt die Achse des dicken Teils? d) Wie gross ist x?`,
  asks: (p) => {
    const h = summe(p.st);
    return [
      { k: 'a) Stapel h', unit: 'mm', v: h, d: 2, tol: um(0.0011, h) },
      { k: 'b) Achse Zapfen', unit: 'mm', v: rd(h + p.d / 2, 3), d: 2, tol: um(0.0011, h + p.d / 2) },
      { k: 'c) Achse dicker Teil', unit: 'mm', v: rd(p.D / 2, 3), d: 2, tol: um(0.0011, p.D / 2) },
      { k: 'd) x', unit: 'mm', v: rd(h + p.d / 2 - p.D / 2, 3), d: 2, tol: um(0.0051, p.x) },
    ];
  },
  fehler: (p) => {
    const h = summe(p.st);
    return [
      { ask: 1, v: h + p.d, msg: 'Das ist die Oberkante des Zapfens. Bis zur Achse zählt nur der Radius d : 2.' },
      { ask: 2, v: p.D, msg: 'Das ist die Oberkante. Die Achse liegt auf halber Höhe: D : 2.' },
      { ask: 3, v: p.D / 2 + p.d / 2 - h, msg: 'Der Stapel ist eine Höhe. Zähle von der Platte nach oben: h + d : 2.' },
      { ask: 3, v: p.D / 2 - h, msg: 'Der halbe Zapfen fehlt. Die Endmasse berühren ihn unten, nicht in der Achse.' },
    ];
  },
  tipps: () => ['Zähle beide Achsen von der Messplatte aus nach oben.', 'Achse Zapfen = Stapel + d : 2. Achse dicker Teil = D : 2.', 'x = Unterschied der beiden Höhen.'],
  loesung: (p) => {
    const h = summe(p.st);
    return [
      eq(`${l('x')} = ${l('h')} + ${l('d')} : 2 − ${l('D')} : 2`),
      `a) h = ${p.st.map((v) => fmt(v, 3)).join(' + ')} = <b>${zwei(h)} mm</b>`,
      `b) h + d : 2 = ${zwei(h)} + ${zwei(p.d / 2)} = <b>${zwei(h + p.d / 2)} mm</b>`,
      `c) D : 2 = ${zwei(p.D)} : 2 = <b>${zwei(p.D / 2)} mm</b>`,
      `d) x = ${zwei(h + p.d / 2)} − ${zwei(p.D / 2)} = <b>${zwei(h + p.d / 2 - p.D / 2)} mm</b>`,
      'Endmasse sind auf wenige µm genau. So misst man einen Achsabstand, den man mit dem Messschieber nicht direkt erreicht.',
    ];
  },
  loesungsbild: (p) => exzenter({ D: p.D, d: p.d, x: p.x, teile: p.st, tD: `⌀${zwei(p.D)}`, td: `⌀${zwei(p.d)}`, tx: `x = ${zwei(p.x)}`, th: `h = ${zwei(summe(p.st))}` }),
});

interface PF { D: number; d: number; x: number; t: number; ab: number; o: number[][] }
const ML5 = task<PF>({
  id: 'ml5', karte: 'lehren', stufe: 3, familie: 'umgekehrt', title: 'Exzenter prüfen: Welcher Stapel gehört darunter?', src: `${AP}10/4 (umgekehrt)`,
  gen: erst<PF>({ D: 50, d: 24, x: 5, t: 0.05, ab: 0.03, o: ord(3) }, () => {
    const p = { D: 2 * rng(23, 32, 1), d: 2 * rng(9, 13, 1), x: rng(3, 8, 0.25) };
    const t = pick([0.02, 0.05, 0.1]);
    return { ...p, t, ab: pick([-1, 1]) * pick(t === 0.02 ? [0.01, 0.03, 0.04] : t === 0.05 ? [0.03, 0.04, 0.06, 0.08] : [0.06, 0.09, 0.12]), o: ord(3) };
  }),
  text: (p) => `Ein Exzenterbolzen hat einen dicken Teil ⌀${p.D} mm und einen Zapfen ⌀${p.d} mm. Die Zapfenachse soll x = ${fmt(p.x, 2)} mm ± ${fmt(p.t, 2)} mm über der Achse des dicken Teils liegen. Der dicke Teil liegt auf der Messplatte. Mach eine Skizze. a) Welche Höhe h muss der Endmass-Stapel unter dem Zapfen haben? b) Aus wie vielen Endmassen besteht er mindestens (Satz: 1,01 … 1,09 · 1,1 … 1,9 · 1 … 9 · 10 … 100 mm)? c) In Wirklichkeit passt erst ein Stapel, der ${fmt(Math.abs(p.ab), 2)} mm ${p.ab > 0 ? 'höher' : 'niedriger'} ist. Wie gross ist das Istmass von x? d) Gut oder Ausschuss?`,
  asks: (p) => {
    const h = hoehe(p.D, p.d, p.x), ist = rd(p.x + p.ab, 3), gut = Math.abs(p.ab) <= p.t + 1e-9;
    const g = 'gut, x liegt innerhalb der Toleranz', gr = 'Ausschuss, x ist zu gross', kl = 'Ausschuss, x ist zu klein';
    const richtig = gut ? g : p.ab > 0 ? gr : kl;
    return [
      { k: 'a) Stapel h', unit: 'mm', v: h, d: 2, tol: um(0.0011, h) },
      { k: 'b) Anzahl', unit: 'Stück', v: endmassKombination(h).length, d: 0, exakt: true },
      { k: 'c) x ist', unit: 'mm', v: ist, d: 2, tol: um(0.0011, ist) },
      W('d) Urteil', p.o[0], richtig, [g, gr, kl].filter((z) => z !== richtig).map((z) => [z, `Erlaubt ist ${fmt(p.x - p.t, 2)} mm bis ${fmt(p.x + p.t, 2)} mm. Das Istmass ist ${fmt(ist, 2)} mm.`] as [string, string])),
    ];
  },
  fehler: (p) => {
    const h = hoehe(p.D, p.d, p.x);
    return [
      { ask: 0, v: p.D - p.d + p.x, msg: 'Von der Platte bis zur Achse zählt der Radius, nicht der Durchmesser.' },
      { ask: 0, v: p.D / 2 + p.x, msg: 'Das ist die Höhe der Zapfenachse. Der Stapel endet schon an der Unterkante des Zapfens: noch d : 2 abziehen.' },
      { ask: 0, v: p.D / 2 - p.d / 2 - p.x, msg: 'Der Zapfen sitzt höher als die Mitte, darum + x.' },
      { ask: 2, v: rd(p.x - p.ab, 3), msg: `Ein ${p.ab > 0 ? 'höherer' : 'niedrigerer'} Stapel heisst: Der Zapfen liegt ${p.ab > 0 ? 'höher' : 'tiefer'}, x ist also ${p.ab > 0 ? 'grösser' : 'kleiner'}.` },
      { ask: 2, v: rd(h + p.ab, 3), msg: 'Das ist die Höhe des neuen Stapels. Gefragt ist x.' },
    ];
  },
  tipps: () => ['Skizze von der Seite: Platte, dicker Teil liegt auf, Zapfen links weiter oben. Zeichne beide Achsen ein.', 'Unterkante Zapfen = D : 2 + x − d : 2. Das ist die Höhe des Stapels.', 'Endmasse: mit der letzten Kommastelle beginnen. Der Stapel und x ändern sich um gleich viel.'],
  loesung: (p) => {
    const h = hoehe(p.D, p.d, p.x), k = endmassKombination(h), gut = Math.abs(p.ab) <= p.t + 1e-9;
    return [
      eq(`${l('h')} = ${l('D')} : 2 + ${l('x')} − ${l('d')} : 2`),
      `a) h = ${fmt(p.D / 2, 1)} + ${fmt(p.x, 2)} − ${fmt(p.d / 2, 1)} = <b>${fmt(h, 2)} mm</b>`,
      `b) ${k.map((v) => fmt(v, 3)).join(' + ')} = ${fmt(h, 2)} mm, also <b>${k.length} Endmass${k.length > 1 ? 'e' : ''}</b>`,
      `c) x = ${fmt(p.x, 2)} ${p.ab > 0 ? '+' : '−'} ${fmt(Math.abs(p.ab), 2)} = <b>${fmt(p.x + p.ab, 2)} mm</b>`,
      `d) Erlaubt: ${fmt(p.x - p.t, 2)} mm bis ${fmt(p.x + p.t, 2)} mm. Das Teil ist <b>${gut ? 'gut' : 'Ausschuss'}</b>.`,
    ];
  },
  loesungsbild: (p) => {
    const h = hoehe(p.D, p.d, p.x);
    return exzenter({ D: p.D, d: p.d, x: p.x, teile: [...endmassKombination(h)].reverse(), tD: `⌀${p.D}`, td: `⌀${p.d}`, tx: `x = ${fmt(p.x, 2)}`, th: `h = ${fmt(h, 2)}` });
  },
});

export const AUFGABEN_AP: Task[] = sauber([ML4, ML5, MP10, MP11, MP13, MP12, MP14]);
