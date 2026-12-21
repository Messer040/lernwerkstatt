// Lernkarte «Abweichung in Prozent und Fehlerfortpflanzung» (Niveau-Check N1/N2, 21.12.2026).
// Basis: Tabellenbuch Metall S. 284 (Fehlergrenze G, Prüfmittel-Tabelle), TB S. 124 (Dichten), Fachkunde Metall S. 16–22
// (Messabweichung, richtiger Wert). Aufgabenlogik nach Arbeitsbuch Physik 2018, Kap. 12.1–12.3 (absolute und relative
// Abweichung, Toleranz in %, Auswirkung auf berechnete Grössen), aber ohne Ableitungen: Summe/Differenz → absolute
// Abweichungen addieren, Produkt/Quotient → relative Abweichungen addieren, Potenz → Hochzahl mal relative Abweichung.
// Eigene Aufgaben und Werte. Bewusst abwechslungsreich: mit und ohne Bild, Tabellenbuch-Wert holen, Fehler finden, Schätzen.
import { task, type Task } from '../../../core/types';
import { erst } from '../../../core/erst';
import { fmt, pick, rng } from '../../../core/zahl';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { schluessel } from '../../maschinen/schrauben/bilder';
import { absatzKette, manometer } from './bilder';

const pm = (a: number, b: number, st: number) => pick([-1, 1]) * rng(a, b, st);
const rd = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d;
/** Toleranz: die auf d Stellen gerundete Eingabe gilt als richtig. */
const auf = (v: number, d: number) => Math.max(1e-5, (0.51 * 10 ** -d) / Math.abs(v || 1));
const vz = (x: number, d: number) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${fmt(Math.abs(x), d)}`;
const reihen = (n = 3) => Array.from({ length: n }, () => mische(5));

// ---------------------------------------------------------------------------------------------
// Fehlergrenzen G aus dem Tabellenbuch Metall S. 284 (Prüfmittel, Auswahl). Werte in µm.
// ---------------------------------------------------------------------------------------------
export const TB_G: { geraet: string; skw: string; G: number }[] = [
  { geraet: 'analogen Messschieber (Skw 0,05 mm)', skw: '0,05', G: 20 },
  { geraet: 'digitalen Messschieber (Zw 0,01 mm)', skw: '0,01', G: 20 },
  { geraet: 'analogen Messschieber (Skw 0,1 mm)', skw: '0,1', G: 50 },
  { geraet: 'analoge Bügelmessschraube (Skw 0,01 mm)', skw: '0,01', G: 4 },
  { geraet: 'digitale Bügelmessschraube (Zw 0,001 mm)', skw: '0,001', G: 4 },
];

// ---------------------------------------------------------------------------------------------
// mp1: absolute und relative Messabweichung (verschiedene Messgeräte)
// ---------------------------------------------------------------------------------------------
type Fall = { geraet: string; einh: string; d: number; dp: number; xr: number; xa: number; satz: string };
function fall(): Fall {
  const art = rng(0, 4, 1);
  if (art === 0) {
    const xr = pick([20, 50, 100]), xa = rd(xr + pm(0.5, 4, 0.5), 1);
    return { geraet: 'Kraftmesser', einh: 'N', d: 1, dp: 1, xr, xa, satz: `An einem Kraftmesser hängt ein Prüfgewicht mit der genauen Gewichtskraft x_r = ${fmt(xr, 1)} N. Der Kraftmesser zeigt x_a = ${fmt(xa, 1)} N.` };
  }
  if (art === 1) {
    const xr = pick([500, 1000, 2000]), xa = xr + pm(2, 8, 1);
    return { geraet: 'Waage', einh: 'g', d: 0, dp: 2, xr, xa, satz: `Du legst ein Prüfgewicht von genau x_r = ${fmt(xr, 0)} g auf die Werkstattwaage. Sie zeigt x_a = ${fmt(xa, 0)} g.` };
  }
  if (art === 2) {
    const xa = pick([40, 60, 80, 100]), xr = rd(xa - pm(0.8, 3.2, 0.4), 1);
    return { geraet: 'Drehmomentschlüssel', einh: 'N·m', d: 1, dp: 1, xr, xa, satz: `Ein Drehmomentschlüssel ist auf x_a = ${fmt(xa, 0)} N·m eingestellt. Das Prüfgerät der Werkstatt (es gilt als richtig) misst beim Auslösen x_r = ${fmt(xr, 1)} N·m.` };
  }
  if (art === 3) {
    const xr = pick([4, 6, 8, 10]), xa = rd(xr + pm(0.05, 0.3, 0.05), 2);
    return { geraet: 'Manometer', einh: 'bar', d: 2, dp: 2, xr, xa, satz: `Ein Manometer hängt neben einem genauen Vergleichsmanometer. Das Vergleichsmanometer zeigt x_r = ${fmt(xr, 2)} bar, das geprüfte Manometer x_a = ${fmt(xa, 2)} bar.` };
  }
  const xr = pick([25, 50, 75, 100]), xa = rd(xr + pm(0.02, 0.06, 0.02), 2);
  return { geraet: 'Messschieber', einh: 'mm', d: 2, dp: 3, xr, xa, satz: `Du prüfst einen analogen Messschieber (Skw 0,02 mm) mit einem Parallelendmass x_r = ${fmt(xr, 0)} mm. Der Messschieber zeigt x_a = ${fmt(xa, 2)} mm.` };
}

const MP1: Task = task({
  id: 'mp1', karte: 'prozent', stufe: 1, familie: 'rechnen', title: 'Messabweichung absolut und in Prozent', src: 'FK S. 16; nach Arbeitsbuch Physik 205/1',
  gen: erst<Fall>({ geraet: 'Kraftmesser', einh: 'N', d: 1, dp: 1, xr: 50, xa: 52, satz: 'An einem Kraftmesser hängt ein Prüfgewicht mit der genauen Gewichtskraft x_r = 50,0 N. Der Kraftmesser zeigt x_a = 52,0 N.' }, fall),
  text: (p) => `${p.satz} a) Wie gross ist die Messabweichung A (mit Vorzeichen)? b) Wie gross ist die relative Messabweichung in Prozent?`,
  asks: (p) => {
    const A = rd(p.xa - p.xr, p.d), pr = rd((A / p.xr) * 100, p.dp);
    return [
      { k: 'a) A', unit: p.einh, v: A, d: p.d, tol: auf(A, p.d), neg: true },
      { k: 'b) A_rel', unit: '%', v: pr, d: p.dp, tol: auf(pr, p.dp), neg: true },
    ];
  },
  fehler: (p) => {
    const A = rd(p.xa - p.xr, p.d), pr = (A / p.xr) * 100;
    return [
      { ask: 0, v: -A, msg: 'Vorzeichen: A = x_a − x_r, angezeigter Wert minus richtiger Wert.' },
      { ask: 1, v: -pr, msg: 'Vorzeichen: Zeigt das Gerät zu viel, ist A positiv.' },
      { ask: 1, v: pr / 100, msg: 'Das ist der Anteil als Dezimalzahl. In Prozent: mal 100 %.' },
    ];
  },
  tipps: (p) => ['Der richtige Wert x_r kommt vom genaueren Normal (Prüfgewicht, Endmass, Prüfgerät).', 'A = x_a − x_r (mit Vorzeichen).', `A_rel = A : x_r · 100 % = ${fmt(p.xa - p.xr, p.d)} ${p.einh} : ${fmt(p.xr, p.d)} ${p.einh} · 100 %`],
  loesung: (p) => {
    const A = rd(p.xa - p.xr, p.d), pr = (A / p.xr) * 100;
    return [
      `a) A = x_a − x_r = ${fmt(p.xa, p.d)} ${p.einh} − ${fmt(p.xr, p.d)} ${p.einh} = <b>${vz(A, p.d)} ${p.einh}</b>`,
      `b) A_rel = A : x_r · 100 % = ${vz(A, p.d)} ${p.einh} : ${fmt(p.xr, p.d)} ${p.einh} · 100 % = <b>${vz(pr, p.dp)} %</b>`,
      `Das ${p.geraet === 'Waage' ? 'Gerät' : p.geraet} zeigt ${A > 0 ? 'zu viel' : 'zu wenig'}. Die Prozentangabe macht Geräte mit verschiedenen Messbereichen vergleichbar.`,
    ];
  },
});

// ---------------------------------------------------------------------------------------------
// mp2: Toleranz in % vom eingestellten Wert (Drehmomentschlüssel), umgekehrt
// ---------------------------------------------------------------------------------------------
const MP2: Task = task({
  id: 'mp2', karte: 'prozent', stufe: 2, familie: 'umgekehrt', title: 'Drehmomentschlüssel ± 4 %: reicht das?', src: 'nach Arbeitsbuch Physik 205/3',
  gen: erst({ M: 60, t: 4, erl: 5, o: reihen(1) }, () => ({ M: pick([25, 40, 60, 80, 120]), t: pick([3, 4, 6]), erl: pick([3, 5, 10]), o: reihen(1) })),
  draw: (p) => schluessel({ FH: 'F', MA: `M = ${fmt(p.M, 0)} N·m ± ${p.t} %`, titel: 'Drehmomentschlüssel' }),
  text: (p) => `Ein Drehmomentschlüssel hat laut Hersteller eine Abweichung von höchstens ± ${p.t} % vom eingestellten Wert. Du stellst M = ${fmt(p.M, 0)} N·m ein. a) Wie gross ist die grösste Abweichung in N·m? b) Kleinstes und c) grösstes Moment, das wirklich auftreten kann? d) Die Montageanleitung verlangt ${fmt(p.M, 0)} N·m ± ${p.erl} %. Reicht der Schlüssel?`,
  asks: (p) => {
    const G = (p.M * p.t) / 100;
    const ok = p.t <= p.erl;
    return [
      { k: 'a) ± Abweichung', unit: 'N·m', v: G, d: 1, tol: auf(G, 1) },
      { k: 'b) M_min', unit: 'N·m', v: p.M - G, d: 1, tol: auf(p.M - G, 1) },
      { k: 'c) M_max', unit: 'N·m', v: p.M + G, d: 1, tol: auf(p.M + G, 1) },
      ok
        ? wahl('d) Reicht der Schlüssel?', p.o[0], `Ja, ± ${p.t} % liegt innerhalb ± ${p.erl} %`, [
          [`Nein, ± ${p.t} % ist zu ungenau`, `Erlaubt sind ± ${p.erl} %. Der Schlüssel weicht höchstens ± ${p.t} % ab. Das reicht.`],
          ['Das kann man ohne Prüfgerät nicht sagen', 'Doch: Herstellerangabe ± ' + p.t + ' % mit der Vorgabe ± ' + p.erl + ' % vergleichen.'],
        ])
        : wahl('d) Reicht der Schlüssel?', p.o[0], `Nein, ± ${p.t} % ist grösser als ± ${p.erl} %`, [
          [`Ja, ± ${p.t} % liegt innerhalb ± ${p.erl} %`, `Der Schlüssel kann bis ${p.t} % abweichen, erlaubt sind nur ${p.erl} %.`],
          ['Das kann man ohne Prüfgerät nicht sagen', 'Doch: Herstellerangabe mit der Vorgabe vergleichen. Der Schlüssel ist zu ungenau.'],
        ]),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: p.t, msg: `${p.t} % ist ein Anteil, nicht N·m. Rechne ${p.t} % von ${p.M} N·m.` },
    { ask: 1, v: p.M - p.t, msg: `Nicht ${p.t} N·m abziehen, sondern ${p.t} % von ${p.M} N·m.` },
    { ask: 2, v: p.M + p.t, msg: `Nicht ${p.t} N·m addieren, sondern ${p.t} % von ${p.M} N·m.` },
  ],
  tipps: (p) => ['Die Prozente gelten vom eingestellten Wert.', `${p.t} % von ${p.M} N·m = ${p.M} · ${p.t} : 100`, 'M_min = M − Abweichung, M_max = M + Abweichung. Dann die Prozente vergleichen.'],
  loesung: (p) => {
    const G = (p.M * p.t) / 100;
    return [
      `a) Abweichung = ${p.t} % · ${fmt(p.M, 0)} N·m = ${fmt(p.t / 100, 2)} · ${fmt(p.M, 0)} N·m = <b>± ${fmt(G, 1)} N·m</b>`,
      `b) M_min = ${fmt(p.M, 0)} − ${fmt(G, 1)} = <b>${fmt(p.M - G, 1)} N·m</b>`,
      `c) M_max = ${fmt(p.M, 0)} + ${fmt(G, 1)} = <b>${fmt(p.M + G, 1)} N·m</b>`,
      `d) ${p.t <= p.erl ? `<b>Ja.</b> ± ${p.t} % ≤ ± ${p.erl} %.` : `<b>Nein.</b> ± ${p.t} % > ± ${p.erl} %. Ein genauerer Schlüssel ist nötig.`}`,
    ];
  },
});

// ---------------------------------------------------------------------------------------------
// mp3: Manometer Klasse (Prozent vom Skalenendwert), Fehler wird bei kleiner Anzeige gross
// ---------------------------------------------------------------------------------------------
const MANO = [
  { E: 6, k: 1.6, lo: 1, hi: 5 }, { E: 10, k: 1.6, lo: 2, hi: 8 }, { E: 16, k: 1.6, lo: 2, hi: 14 },
  { E: 10, k: 2.5, lo: 2, hi: 9 }, { E: 25, k: 1, lo: 5, hi: 20 }, { E: 16, k: 1, lo: 4, hi: 12 },
];
const kl = (k: number) => fmt(k, 1);
const MP3: Task = task({
  id: 'mp3', karte: 'prozent', stufe: 2, familie: 'kette', title: 'Manometer Klasse 1,6: unten ungenau', src: 'nach Arbeitsbuch Physik 12.1; Klassenzeichen auf dem Zifferblatt',
  gen: erst({ ...MANO[2], o: reihen(1) }, () => ({ ...pick(MANO), o: reihen(1) })),
  draw: (p) => manometer({ ende: p.E, klasse: kl(p.k), wert: p.lo }),
  text: (p) => `Auf dem Zifferblatt steht «Kl. ${kl(p.k)}». Das heisst: Die Fehlergrenze G ist ${kl(p.k)} % vom <b>Skalenendwert</b> (hier ${p.E} bar) und gilt überall auf der Skala. a) Wie gross ist G in bar? b) Das Manometer zeigt ${p.lo} bar (Bild). Wie gross ist die relative Abweichung höchstens? c) Wie gross ist sie bei der Anzeige ${p.hi} bar? d) Was folgt daraus?`,
  asks: (p) => {
    const G = (p.k * p.E) / 100, a = (G / p.lo) * 100, b = (G / p.hi) * 100;
    return [
      { k: 'a) G', unit: 'bar', v: G, d: 2, tol: auf(G, 2) },
      { k: `b) bei ${p.lo} bar`, unit: '%', v: rd(a, 1), d: 1, tol: auf(a, 1) },
      { k: `c) bei ${p.hi} bar`, unit: '%', v: rd(b, 1), d: 1, tol: auf(b, 1) },
      wahl('d) Folgerung', p.o[0], 'Messbereich so wählen, dass der Zeiger im oberen Teil steht', [
        ['Messbereich so wählen, dass der Zeiger im unteren Teil steht', 'Unten ist G im Verhältnis zum Messwert am grössten. Also ungenau.'],
        ['Die Klasse gilt nur beim Skalenendwert, sonst ist es genau', 'G gilt auf der ganzen Skala. Im Verhältnis zum kleinen Messwert ist G gross.'],
        ['Der Messbereich spielt keine Rolle, nur die Klasse zählt', 'Doch: G hängt vom Skalenendwert ab. Ein zu grosser Messbereich macht kleine Werte ungenau.'],
      ]),
    ];
  },
  fehler: (p) => {
    const G = (p.k * p.E) / 100;
    return [
      { ask: 0, v: p.k, msg: `${kl(p.k)} ist die Klasse in Prozent, nicht in bar. G = ${kl(p.k)} % von ${p.E} bar.` },
      { ask: 1, v: p.k, msg: 'Die Klasse gilt vom Skalenendwert, nicht vom Messwert. Rechne G : Anzeige · 100 %.' },
      { ask: 1, v: (G / p.E) * 100, msg: 'Durch die Anzeige teilen, nicht durch den Skalenendwert.' },
      { ask: 2, v: p.k, msg: 'Die Klasse gilt vom Skalenendwert, nicht vom Messwert. Rechne G : Anzeige · 100 %.' },
    ];
  },
  tipps: (p) => ['Klasse = Fehlergrenze in % vom Skalenendwert.', `G = ${kl(p.k)} % · ${p.E} bar`, 'Relative Abweichung = G : Anzeige · 100 %. Kleine Anzeige → grosser Anteil.'],
  loesung: (p) => {
    const G = (p.k * p.E) / 100;
    return [
      `a) G = ${kl(p.k)} % · ${p.E} bar = ${fmt(p.k / 100, 3)} · ${p.E} bar = <b>± ${fmt(G, 2)} bar</b>`,
      `b) ${fmt(G, 2)} bar : ${p.lo} bar · 100 % = <b>${fmt((G / p.lo) * 100, 1)} %</b>`,
      `c) ${fmt(G, 2)} bar : ${p.hi} bar · 100 % = <b>${fmt((G / p.hi) * 100, 1)} %</b>`,
      'd) <b>Den Messbereich so wählen, dass der Zeiger im oberen Teil der Skala steht.</b> Dort ist der Anteil von G am Messwert klein.',
    ];
  },
});

// ---------------------------------------------------------------------------------------------
// mp4: Fehlergrenze aus dem Tabellenbuch holen, kleines und grosses Teil vergleichen (ohne Bild)
// ---------------------------------------------------------------------------------------------
const MP4: Task = task({
  id: 'mp4', karte: 'prozent', stufe: 2, familie: 'rechnen', title: 'G aus dem Tabellenbuch: kleines und grosses Teil', src: 'TB S. 284 (Prüfmittel, Fehlergrenze G)',
  gen: erst({ i: 1, l1: 8.46, l2: 186.3, o: reihen(1) }, () => {
    const i = rng(0, TB_G.length - 1, 1);
    const schraube = TB_G[i].G === 4;
    return { i, l1: schraube ? rng(4, 9.99, 0.01) : rng(5, 12, 0.02), l2: schraube ? rng(60, 95, 0.01) : rng(120, 280, 0.02), o: reihen(1) };
  }),
  text: (p) => {
    const g = TB_G[p.i];
    return `Du misst zwei Teile mit einem ${g.geraet}. Hol die Fehlergrenze G aus dem Tabellenbuch (Prüfmittel). Teil 1: ${fmt(p.l1, 2)} mm, Teil 2: ${fmt(p.l2, 2)} mm. a) G in mm? b) Wie viel Prozent vom Messwert ist G bei Teil 1? c) bei Teil 2? d) Welche Aussage stimmt?`;
  },
  asks: (p) => {
    const G = TB_G[p.i].G / 1000, a = (G / p.l1) * 100, b = (G / p.l2) * 100;
    return [
      { k: 'a) G', unit: 'mm', v: G, d: 3, exakt: true },
      { k: 'b) Teil 1', unit: '%', v: rd(a, 2), d: 2, tol: auf(a, 2) },
      { k: 'c) Teil 2', unit: '%', v: rd(b, 3), d: 3, tol: auf(b, 3) },
      wahl('d) Aussage', p.o[0], 'Gleiches G, aber beim kleinen Teil ist der Anteil grösser', [
        ['Gleiches G, aber beim grossen Teil ist der Anteil grösser', 'Teilt man das gleiche G durch einen grösseren Wert, wird der Anteil kleiner.'],
        ['Beide Messungen sind gleich genau, G ist ja gleich', 'Absolut gleich, relativ nicht: Beim kleinen Teil ist G ein grösserer Anteil.'],
        ['G wächst mit der Länge, darum ist es gleich', 'G ist im Tabellenbuch für das ganze Gerät ein fester Wert.'],
      ]),
    ];
  },
  fehler: (p) => {
    const G = TB_G[p.i].G;
    return [
      { ask: 0, v: G, msg: 'Im Tabellenbuch steht G in µm. 1 µm = 0,001 mm.' },
      { ask: 0, v: Number(TB_G[p.i].skw.replace(',', '.')), msg: 'Das ist der Skalenteilungswert Skw, nicht die Fehlergrenze G. G steht in der Spalte rechts davon (in µm).' },
      { ask: 1, v: (G / p.l1) * 100, msg: 'G zuerst in mm umrechnen (µm : 1000), dann teilen.' },
    ];
  },
  tipps: (p) => ['Tabellenbuch, Kapitel Prüftechnik, Tabelle «Prüfmittel»: Spalte «Fehlergrenze G in µm».', `Für den ${TB_G[p.i].geraet}: G = ${TB_G[p.i].G} µm = ${fmt(TB_G[p.i].G / 1000, 3)} mm.`, 'Anteil = G : Messwert · 100 %.'],
  loesung: (p) => {
    const g = TB_G[p.i], G = g.G / 1000;
    return [
      `a) Tabellenbuch: ${g.geraet} → G = ${g.G} µm = <b>${fmt(G, 3)} mm</b>`,
      `b) ${fmt(G, 3)} mm : ${fmt(p.l1, 2)} mm · 100 % = <b>${fmt((G / p.l1) * 100, 2)} %</b>`,
      `c) ${fmt(G, 3)} mm : ${fmt(p.l2, 2)} mm · 100 % = <b>${fmt((G / p.l2) * 100, 3)} %</b>`,
      'd) Absolut gleich gross, relativ beim kleinen Teil viel grösser. Kleine Masse darum mit einem genaueren Gerät messen (Messschraube statt Messschieber).',
    ];
  },
});

// ---------------------------------------------------------------------------------------------
// mp5: Fehler finden im Lösungsweg (Manometer oder Drehmomentschlüssel)
// ---------------------------------------------------------------------------------------------
type Zeile = { t: string; ok: boolean };
const MP5: Task = task({
  id: 'mp5', karte: 'prozent', stufe: 2, familie: 'fehler', title: 'Fehler finden: Klasse vom Messwert?', src: 'eigene Aufgabe (Fehler aus Arbeitsbuch Physik 12.1)',
  gen: erst({ art: 0, E: 16, k: 1.6, x: 4, o: reihen(1) }, () => {
    const m = pick(MANO);
    return { art: rng(0, 2, 1), E: m.E, k: m.k, x: m.lo, o: reihen(1) };
  }),
  draw: (p) => manometer({ ende: p.E, klasse: kl(p.k), wert: p.x, titelText: 'Lisas Manometer' }),
  text: (p) => `Lisa soll ausrechnen, wie genau das Manometer bei der Anzeige ${p.x} bar ist (Skalenendwert ${p.E} bar, Kl. ${kl(p.k)}). Hier ihr Lösungsweg:<br>${zeilen(p).map((z, i) => `Zeile ${i + 1}: ${z.t}`).join('<br>')}<br>a) In welcher Zeile ist der Fehler? b) Wie gross ist die relative Abweichung richtig?`,
  asks: (p) => {
    const z = zeilen(p), f = z.findIndex((x) => !x.ok);
    const opts: [string, string][] = [0, 1, 2].filter((i) => i !== f).map((i) => [`Zeile ${i + 1}`, `Zeile ${i + 1} stimmt. Der Fehler steht in Zeile ${f + 1}.`]);
    const G = (p.k * p.E) / 100;
    return [
      wahl('a) Fehler in', p.o[0], `Zeile ${f + 1}`, opts),
      { k: 'b) richtig', unit: '%', v: rd((G / p.x) * 100, 1), d: 1, tol: auf((G / p.x) * 100, 1) },
    ];
  },
  fehler: (p) => [{ ask: 1, v: p.k, msg: 'Das ist Lisas Fehler: Die Klasse gilt vom Skalenendwert. G : Anzeige · 100 %.' }],
  tipps: () => ['Klasse = % vom Skalenendwert.', 'Zuerst G in bar, dann G durch die Anzeige teilen.', 'Prüfe jede Zeile: Welche Grösse wird wodurch geteilt?'],
  loesung: (p) => {
    const z = zeilen(p), f = z.findIndex((x) => !x.ok), G = (p.k * p.E) / 100;
    return [
      `a) <b>Zeile ${f + 1}</b>: ${['Die Klasse gilt vom Skalenendwert, nicht von der Anzeige.', 'Für die relative Abweichung durch die Anzeige teilen, nicht durch den Skalenendwert.', 'Der Anteil als Dezimalzahl muss noch mal 100 % genommen werden.'][p.art]}`,
      `b) G = ${kl(p.k)} % · ${p.E} bar = ${fmt(G, 2)} bar → ${fmt(G, 2)} : ${p.x} · 100 % = <b>${fmt((G / p.x) * 100, 1)} %</b>`,
    ];
  },
});
function zeilen(p: { art: number; E: number; k: number; x: number }): Zeile[] {
  const G = (p.k * p.E) / 100;
  if (p.art === 0) {
    const Gf = (p.k * p.x) / 100;
    return [
      { t: `G = ${kl(p.k)} % · ${p.x} bar = ${fmt(Gf, 3)} bar`, ok: false },
      { t: `relativ = ${fmt(Gf, 3)} bar : ${p.x} bar = ${fmt(Gf / p.x, 3)}`, ok: true },
      { t: `in Prozent: ${fmt(Gf / p.x, 3)} · 100 % = ${fmt((Gf / p.x) * 100, 1)} %`, ok: true },
    ];
  }
  if (p.art === 1) {
    return [
      { t: `G = ${kl(p.k)} % · ${p.E} bar = ${fmt(G, 2)} bar`, ok: true },
      { t: `relativ = ${fmt(G, 2)} bar : ${p.E} bar = ${fmt(G / p.E, 3)}`, ok: false },
      { t: `in Prozent: ${fmt(G / p.E, 3)} · 100 % = ${fmt((G / p.E) * 100, 1)} %`, ok: true },
    ];
  }
  return [
    { t: `G = ${kl(p.k)} % · ${p.E} bar = ${fmt(G, 2)} bar`, ok: true },
    { t: `relativ = ${fmt(G, 2)} bar : ${p.x} bar = ${fmt(G / p.x, 3)}`, ok: true },
    { t: `in Prozent: ${fmt(G / p.x, 3)} %`, ok: false },
  ];
}

// ---------------------------------------------------------------------------------------------
// mp6: Summe und Differenz → absolute Fehlergrenzen addieren (Absatzwelle)
// ---------------------------------------------------------------------------------------------
const MP6: Task = task({
  id: 'mp6', karte: 'prozent', stufe: 2, familie: 'bild', title: 'Kettenmass: Fehlergrenzen addieren', src: 'nach Arbeitsbuch Physik 12.3 (Summe); G nach TB S. 284',
  gen: erst({ diff: false, a: 64.36, b: 48.82, L: 113.18, o: reihen(1) }, () => {
    const a = rng(40, 90, 0.02), b = rng(30, 70, 0.02);
    return { diff: Math.random() < 0.5, a, b, L: rd(a + b, 2), o: reihen(1) };
  }),
  draw: (p) => absatzKette(p.diff ? { a: fmt(p.a, 2), b: '?', L: fmt(p.L, 2) } : { a: fmt(p.a, 2), b: fmt(p.b, 2), L: '?' }),
  text: (p) => `Du misst die Absatzwelle mit dem digitalen Messschieber (G = 0,02 mm, TB). ${p.diff ? `Gemessen: Gesamtlänge ${fmt(p.L, 2)} mm und Länge a = ${fmt(p.a, 2)} mm. Die Länge b rechnest du aus.` : `Gemessen: a = ${fmt(p.a, 2)} mm und b = ${fmt(p.b, 2)} mm. Die Gesamtlänge rechnest du aus.`} a) Gerechneter Wert? b) Grösste Abweichung des gerechneten Werts? c) Kleinster und d) grösster möglicher Wert?`,
  asks: (p) => {
    const w = p.diff ? p.b : p.L;
    return [
      { k: p.diff ? 'a) b' : 'a) L', unit: 'mm', v: w, d: 2, tol: auf(w, 2) },
      { k: 'b) ± G', unit: 'mm', v: 0.04, d: 2, exakt: true },
      { k: 'c) min', unit: 'mm', v: rd(w - 0.04, 2), d: 2, tol: auf(w, 2) },
      { k: 'd) max', unit: 'mm', v: rd(w + 0.04, 2), d: 2, tol: auf(w, 2) },
    ];
  },
  fehler: (p) => {
    const w = p.diff ? p.b : p.L;
    return [
      { ask: 1, v: 0, msg: 'Auch bei der Differenz heben sich die Abweichungen nicht auf. Im ungünstigsten Fall addieren sie sich: 0,02 + 0,02.' },
      { ask: 1, v: 0.02, msg: 'Zwei Messungen, zwei Fehlergrenzen: 0,02 mm + 0,02 mm.' },
      { ask: 2, v: rd(w - 0.02, 2), msg: 'Die Fehlergrenze des Resultats ist 0,04 mm, nicht 0,02 mm.' },
      { ask: 3, v: rd(w + 0.02, 2), msg: 'Die Fehlergrenze des Resultats ist 0,04 mm, nicht 0,02 mm.' },
    ];
  },
  tipps: () => ['Plus und minus: Die absoluten Fehlergrenzen addieren sich (ungünstigster Fall).', 'Auch bei einer Differenz addieren, nicht abziehen!', 'G_Resultat = 0,02 mm + 0,02 mm.'],
  loesung: (p) => {
    const w = p.diff ? p.b : p.L;
    return [
      p.diff ? `a) b = L − a = ${fmt(p.L, 2)} − ${fmt(p.a, 2)} = <b>${fmt(w, 2)} mm</b>` : `a) L = a + b = ${fmt(p.a, 2)} + ${fmt(p.b, 2)} = <b>${fmt(w, 2)} mm</b>`,
      'b) Summe oder Differenz: absolute Fehlergrenzen addieren. 0,02 + 0,02 = <b>± 0,04 mm</b>',
      `c) ${fmt(w, 2)} − 0,04 = <b>${fmt(w - 0.04, 2)} mm</b>, d) ${fmt(w, 2)} + 0,04 = <b>${fmt(w + 0.04, 2)} mm</b>`,
      p.diff ? 'Merke: Ein gerechnetes Mass ist ungenauer als jedes gemessene. Darum wichtige Masse direkt messen.' : 'Merke: Jede zusätzliche Messung in einer Kette vergrössert die Unsicherheit.',
    ];
  },
});

// ---------------------------------------------------------------------------------------------
// mp7: Produkt → relative Abweichungen addieren (M = F · r), Kontrolle mit Grenzwerten
// ---------------------------------------------------------------------------------------------
const MP7: Task = task({
  id: 'mp7', karte: 'prozent', stufe: 3, familie: 'kette', title: 'Fehlerfortpflanzung: M = F · r', src: 'nach Arbeitsbuch Physik 12.2–12.3 (ohne Ableitung)',
  gen: erst({ F: 120, dF: 3, r: 250, dr: 5 }, () => {
    for (;;) {
      const q = { F: rng(80, 200, 10), dF: pick([2, 3, 4]), r: pick([200, 250, 300, 400]), dr: pick([2, 4, 5]) };
      const eF = (q.dF / q.F) * 100, er = (q.dr / q.r) * 100, eM = eF + er;
      // falsche Wege (Prozente multiplizieren, N und mm addieren) dürfen nicht zufällig das richtige Resultat geben
      if (Math.abs(eF * er - eM) > 0.1 * eM && Math.abs(q.dF + q.dr - eM) > 0.1 * eM) return q;
    }
  }),
  draw: (p) => schluessel({ FH: 'F', l: `r = ${p.r} mm ± ${p.dr} mm`, MA: 'M = ?', titel: 'Moment am Schlüssel' }),
  text: (p) => `Ein Lernender misst die Handkraft F = ${p.F} N ± ${p.dF} N und den Hebelarm r = ${p.r} mm ± ${p.dr} mm. a) Wie gross ist M = F · r in N·m? b) Relative Abweichung von F in %? c) von r in %? d) Relative Abweichung von M in %? e) Grösste Abweichung von M in N·m? f) Kontrolle: Grösstes mögliches M mit den Grenzwerten?`,
  asks: (p) => {
    const M = (p.F * p.r) / 1000, eF = (p.dF / p.F) * 100, er = (p.dr / p.r) * 100, eM = eF + er;
    const Mmax = ((p.F + p.dF) * (p.r + p.dr)) / 1000;
    return [
      { k: 'a) M', unit: 'N·m', v: M, d: 1, tol: auf(M, 1) },
      { k: 'b) F', unit: '%', v: rd(eF, 2), d: 2, tol: auf(eF, 2) },
      { k: 'c) r', unit: '%', v: rd(er, 2), d: 2, tol: auf(er, 2) },
      { k: 'd) M', unit: '%', v: rd(eM, 2), d: 2, tol: Math.max(auf(eM, 2), 0.02) },
      { k: 'e) ± ΔM', unit: 'N·m', v: rd((M * eM) / 100, 2), d: 2, tol: 0.03 },
      { k: 'f) M_max', unit: 'N·m', v: rd(Mmax, 2), d: 2, tol: 0.006 },
    ];
  },
  fehler: (p) => {
    const eF = (p.dF / p.F) * 100, er = (p.dr / p.r) * 100, M = (p.F * p.r) / 1000;
    return [
      { ask: 0, v: p.F * p.r, msg: 'mm in m umrechnen: N · mm : 1000 = N·m.' },
      { ask: 3, v: eF * er, msg: 'Bei einem Produkt die relativen Abweichungen addieren, nicht multiplizieren.' },
      { ask: 3, v: p.dF + p.dr, msg: 'N und mm kann man nicht addieren. Zuerst beide in % umrechnen, dann addieren.' },
      { ask: 4, v: (p.dF * p.dr) / 1000, msg: 'ΔF · Δr ist viel zu klein. ΔM = relative Abweichung von M mal M.' },
      { ask: 5, v: M, msg: 'Grösstes M: beide Grenzwerte oben einsetzen, (F + ΔF) · (r + Δr).' },
    ];
  },
  tipps: () => ['Bei Mal und Geteilt: relative Abweichungen (in %) addieren.', 'Relativ = Abweichung : Wert · 100 %. Dann ΔM = M · (%-Summe) : 100.', 'Kontrolle: (F + ΔF) · (r + Δr) gibt das grösste M. Es liegt sehr nahe bei M + ΔM.'],
  loesung: (p) => {
    const M = (p.F * p.r) / 1000, eF = (p.dF / p.F) * 100, er = (p.dr / p.r) * 100, eM = eF + er;
    const Mmax = ((p.F + p.dF) * (p.r + p.dr)) / 1000;
    return [
      `a) M = F · r = ${p.F} N · ${fmt(p.r / 1000, 3)} m = <b>${fmt(M, 1)} N·m</b>`,
      `b) ${p.dF} N : ${p.F} N · 100 % = <b>${fmt(eF, 2)} %</b>`,
      `c) ${p.dr} mm : ${p.r} mm · 100 % = <b>${fmt(er, 2)} %</b>`,
      `d) Produkt → relative Abweichungen addieren: ${fmt(eF, 2)} % + ${fmt(er, 2)} % = <b>${fmt(eM, 2)} %</b>`,
      `e) ΔM = ${fmt(eM, 2)} % · ${fmt(M, 1)} N·m = <b>± ${fmt((M * eM) / 100, 2)} N·m</b>`,
      `f) M_max = ${p.F + p.dF} N · ${fmt((p.r + p.dr) / 1000, 3)} m = <b>${fmt(Mmax, 2)} N·m</b> (≈ M + ΔM = ${fmt(M + (M * eM) / 100, 2)} N·m; der kleine Rest ist ΔF · Δr)`,
    ];
  },
});

// ---------------------------------------------------------------------------------------------
// mp8: Potenz → Hochzahl mal relative Abweichung (Dichte eines Würfels), ohne Bild, Dichte aus TB
// ---------------------------------------------------------------------------------------------
const STOFF = [
  { n: 'Magnesium', r: 1.74 }, { n: 'Aluminium', r: 2.7 }, { n: 'Titan', r: 4.5 }, { n: 'Stahl, unlegiert', r: 7.85 }, { n: 'Kupfer', r: 8.96 },
];
const MP8: Task = task({
  id: 'mp8', karte: 'prozent', stufe: 3, familie: 'kette', title: 'Würfel: Welcher Werkstoff, wie genau?', src: 'nach Arbeitsbuch Physik 12.3; Dichten TB S. 124',
  gen: erst({ s: 1, a: 40, m: 173, o: reihen(1) }, () => {
    const s = rng(0, STOFF.length - 1, 1), a = pick([30, 40, 50]);
    const m = Math.round(STOFF[s].r * (a / 10) ** 3 * (1 + pm(0, 0.006, 0.002)));
    return { s, a, m, o: reihen(1) };
  }),
  text: (p) => `Ein Würfel aus unbekanntem Metall. Kante a = ${p.a},00 mm (Messschieber, G = 0,02 mm). Masse m = ${p.m} g (Waage, ± 1 g). Es gilt ρ = m : a³. a) Dichte ρ in g/cm³? b) Relative Abweichung von a in %? c) von a³ in %? d) von m in %? e) von ρ in %? f) Welcher Werkstoff ist es (Dichte im Tabellenbuch nachschlagen)?`,
  asks: (p) => {
    const V = (p.a / 10) ** 3, rho = p.m / V, ea = (0.02 / p.a) * 100, ea3 = 3 * ea, em = (1 / p.m) * 100;
    const rich = STOFF[p.s].n;
    return [
      { k: 'a) ρ', unit: 'g/cm³', v: rd(rho, 2), d: 2, tol: auf(rho, 2) },
      { k: 'b) a', unit: '%', v: rd(ea, 3), d: 3, tol: auf(ea, 3) },
      { k: 'c) a³', unit: '%', v: rd(ea3, 2), d: 2, tol: auf(ea3, 2) },
      { k: 'd) m', unit: '%', v: rd(em, 2), d: 2, tol: auf(em, 2) },
      { k: 'e) ρ', unit: '%', v: rd(ea3 + em, 2), d: 2, tol: Math.max(auf(ea3 + em, 2), 0.03) },
      wahl('f) Werkstoff', p.o[0], rich, mische(STOFF.length).map((i) => STOFF[i]).filter((x) => x.n !== rich).slice(0, 3).map((x) => [x.n, `${x.n} hat ρ = ${fmt(x.r, 2)} g/cm³ (TB). Gemessen: ${fmt(rho, 2)} g/cm³.`] as [string, string])),
    ];
  },
  fehler: (p) => {
    const ea = (0.02 / p.a) * 100, em = (1 / p.m) * 100;
    return [
      { ask: 0, v: p.m / p.a ** 3, msg: 'Kante in cm umrechnen: a = ' + p.a / 10 + ' cm, dann V = a³ in cm³.' },
      { ask: 2, v: ea, msg: 'Bei a³ ist die relative Abweichung dreimal so gross: 3 · ' + fmt(ea, 3) + ' %.' },
      { ask: 4, v: ea + em, msg: 'Für a³ die dreifache relative Abweichung von a nehmen.' },
    ];
  },
  tipps: () => ['Potenz: Hochzahl mal relative Abweichung. a³ → 3 · (Δa : a).', 'Quotient (m : a³): relative Abweichungen addieren.', 'V in cm³: a in cm einsetzen. Dichten im Tabellenbuch, Kapitel Werkstoffe (Stoffwerte).'],
  loesung: (p) => {
    const V = (p.a / 10) ** 3, rho = p.m / V, ea = (0.02 / p.a) * 100, em = (1 / p.m) * 100;
    return [
      `a) V = (${fmt(p.a / 10, 1)} cm)³ = ${fmt(V, 0)} cm³ → ρ = ${p.m} g : ${fmt(V, 0)} cm³ = <b>${fmt(rho, 2)} g/cm³</b>`,
      `b) 0,02 mm : ${p.a} mm · 100 % = <b>${fmt(ea, 3)} %</b>`,
      `c) a³: 3 · ${fmt(ea, 3)} % = <b>${fmt(3 * ea, 2)} %</b>`,
      `d) 1 g : ${p.m} g · 100 % = <b>${fmt(em, 2)} %</b>`,
      `e) Quotient → addieren: ${fmt(3 * ea, 2)} % + ${fmt(em, 2)} % = <b>${fmt(3 * ea + em, 2)} %</b> (± ${fmt((rho * (3 * ea + em)) / 100, 3)} g/cm³)`,
      `f) Tabellenbuch: <b>${STOFF[p.s].n}</b> hat ρ = ${fmt(STOFF[p.s].r, 2)} g/cm³. Die Messung ist genau genug, um den Werkstoff sicher zu erkennen.`,
    ];
  },
});

// ---------------------------------------------------------------------------------------------
// mp9: Schätzen ohne Rechner: welche Messung ist relativ genauer?
// ---------------------------------------------------------------------------------------------
const MP9: Task = task({
  id: 'mp9', karte: 'prozent', stufe: 1, familie: 'schaetzen', title: 'Kopfrechnen: Was ist genauer gemessen?', src: 'eigene Aufgabe (nach Arbeitsbuch Physik 205/3)',
  gen: erst({ k: 0, o: reihen(1) }, () => ({ k: rng(0, 2, 1), o: reihen(1) })),
  text: (p) => {
    const f = SCHAETZ[p.k];
    return `Ohne Rechner. Messung A: ${f.a}. Messung B: ${f.b}. a) Wie viel Prozent ist die Abweichung bei A? b) bei B? c) Welche Messung ist relativ genauer?`;
  },
  asks: (p) => {
    const f = SCHAETZ[p.k];
    return [
      { k: 'a) A', unit: '%', v: f.pa, exakt: true, d: 2 },
      { k: 'b) B', unit: '%', v: f.pb, exakt: true, d: 2 },
      wahl('c) genauer', p.o[0], f.pa < f.pb ? 'Messung A' : 'Messung B', [
        [f.pa < f.pb ? 'Messung B' : 'Messung A', 'Vergleiche die Prozente, nicht die absoluten Abweichungen.'],
        ['beide gleich genau', 'Die Prozente sind verschieden. Die kleinere Prozentzahl ist genauer.'],
      ]),
    ];
  },
  fehler: (p) => [{ ask: 0, v: SCHAETZ[p.k].pa / 100, msg: 'Das ist der Anteil. In Prozent: mal 100.' }],
  tipps: () => ['Abweichung : Messwert · 100 %.', 'Tipp: 1 von 100 = 1 %, 1 von 1000 = 0,1 %.', 'Kleinere Prozentzahl = genauer.'],
  loesung: (p) => {
    const f = SCHAETZ[p.k];
    return [`a) ${f.la} = <b>${fmt(f.pa, 2)} %</b>`, `b) ${f.lb} = <b>${fmt(f.pb, 2)} %</b>`, `c) <b>Messung ${f.pa < f.pb ? 'A' : 'B'}</b>. ${f.merk}`];
  },
});
const SCHAETZ = [
  { a: 'Welle ⌀ 20 mm, Abweichung 0,02 mm', b: 'Träger 2000 mm lang, Abweichung 1 mm', pa: 0.1, pb: 0.05, la: '0,02 : 20 · 100 %', lb: '1 : 2000 · 100 %', merk: 'Der Träger hat zwar 50-mal mehr Abweichung in mm, ist aber relativ doppelt so genau gemessen.' },
  { a: 'Schraube 50 N·m, Abweichung 2 N·m', b: 'Federwaage 200 N, Abweichung 2 N', pa: 4, pb: 1, la: '2 : 50 · 100 %', lb: '2 : 200 · 100 %', merk: 'Gleiche absolute Abweichung, aber verschiedene Messwerte. Der grössere Messwert ist relativ genauer.' },
  { a: 'Bohrung ⌀ 10 mm, Abweichung 0,005 mm', b: 'Platte 500 mm lang, Abweichung 0,5 mm', pa: 0.05, pb: 0.1, la: '0,005 : 10 · 100 %', lb: '0,5 : 500 · 100 %', merk: 'Die Bohrung hat die kleinere Prozentzahl und ist darum relativ genauer gemessen.' },
];

export const AUFGABEN_PROZENT: Task[] = [MP1, MP9, MP2, MP4, MP3, MP5, MP6, MP7, MP8];
