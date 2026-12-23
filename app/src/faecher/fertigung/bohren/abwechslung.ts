// Abwechslung Runde 2 (22.12.2026): eigene Skizze aus dem Text, Drehzahltafel mit Fehler, Schnittdaten mit Fussnote aus dem Tabellenbuch.
// Tabellenbuch Metall S. 345 (v_c und f für Spiralbohrer, Fussnote 4), am Seitenbild geprüft. Eigene Aufgaben.
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as A from './bilder-abwechslung';
import { TB_BOHREN, TB_D, anschnitt, drehzahl, schnittgeschw } from './rechnen';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- bo59: quer durch ein Rechteckrohr, nur Text ----------
type P59 = { d: number; H: number; s: number; n: number; f: number };
const w59 = (p: P59) => { const ls = anschnitt(p.d, 118), L = p.H + ls + 4, vf = p.n * p.f, luft = p.H - 2 * p.s - ls; return { ls, L, vf, t: (L / vf) * 60, luft, ant: (luft / L) * 100 }; };
const B59: Task = task<P59>({
  id: 'bo59', karte: 'zeit', stufe: 3, familie: 'kette', title: 'Quer durch ein Rechteckrohr bohren',
  gen: erst<P59>({ d: 10, H: 40, s: 4, n: 1200, f: 0.2 }, () => ({ d: pick([8, 9, 10, 11, 12]), H: pick([40, 50, 60, 80]), s: pick([3, 4, 5]), n: pick([800, 1000, 1200]), f: pick([0.15, 0.2, 0.25]) })),
  text: (p) => `Ein Rechteckrohr aus Stahl ist auf zwei Unterlagen gespannt. So bleibt unter dem Rohr Platz für den Überlauf. Es ist aussen ${l(`${p.H} mm`)} hoch und hat ${l(`${p.s} mm`)} Wanddicke. Du bohrst von oben mit einem Spiralbohrer ${l(`⌀${p.d} mm`)} (σ = 118°) in einem Zug durch <b>beide</b> Wände. ${l('l_a = l_u = 2 mm')}, ${v(`n = ${p.n} 1/min`)}, ${l(`f = ${fmt(p.f)} mm`)}.<br><b>Mach zuerst eine Skizze:</b> Rohr im Schnitt, Bohrerspitze am Start und am Ende.<br>Gesucht: a) Anschnitt l_s, b) Vorschubweg L, c) Hauptnutzungszeit t_h in s, d) Auf welchem Weg schneidet der Bohrer gar nichts, weil er zwischen den Wänden ist? e) Wie viel Prozent von L sind das?`,
  asks: (p) => { const w = w59(p); return [
    { k: 'a) l_s', unit: 'mm', v: w.ls, d: 1, tol: 0.025 },
    { k: 'b) L', unit: 'mm', v: w.L, d: 1 },
    { k: 'c) t_h', unit: 's', v: w.t, d: 1 },
    { k: 'd) Weg ohne Schnitt', unit: 'mm', v: w.luft, d: 1 },
    { k: 'e) Anteil', unit: '%', v: w.ant, tol: 0.02, d: 0 },
  ]; },
  fehler: (p) => { const w = w59(p); return [
    { ask: 0, v: p.d * Math.tan((59 * Math.PI) / 180) / 2, msg: 'Umgekehrt: l_s = d : (2 · tan 59°).' },
    { ask: 1, v: 2 * p.s + w.ls + 4, msg: 'Der Bohrer fährt auch durch den Hohlraum. Zähle die ganze Rohrhöhe.' },
    { ask: 1, v: p.H + 4, msg: 'Der Anschnitt l_s fehlt. Die Ecken müssen unten ganz austreten.' },
    { ask: 2, v: w.L / w.vf, msg: 'Das sind Minuten. Mal 60 gibt Sekunden.' },
    { ask: 3, v: p.H - 2 * p.s, msg: 'Das ist die lichte Höhe. Wenn die Spitze durch ist, schneiden die Ecken noch l_s lang weiter.' },
  ]; },
  tipps: () => [
    'Zeichne zwei waagrechte Wände mit Hohlraum dazwischen. Zeichne die Spitze 2 mm über dem Rohr und die Bohrerecken 2 mm unter dem Rohr.',
    'l_s = d : (2 · tan (σ : 2)). L = Rohrhöhe + l_s + l_a + l_u. t_h = L : (n · f).',
    'd) Der Schnitt endet, wenn die Ecken aus der oberen Wand sind. Die Spitze ist dann schon l_s weiter. Er beginnt wieder, wenn die Spitze unten anstösst.',
  ],
  loesung: (p) => { const w = w59(p); return [
    `Formel ohne Zahlen: ${eq('l_s = d : (2 · tan (σ : 2))')}, ${eq('L = l + l_s + l_a + l_u')}, ${eq('t_h = L : (n · f)')}`,
    `a) ${eq(`l_s = ${p.d} mm : (2 · tan 59°) = <b>${fmt(w.ls, 1)} mm</b>`)}`,
    `b) ${eq(`L = (${p.H} + ${fmt(w.ls, 1)} + 2 + 2) mm = <b>${fmt(w.L, 1)} mm</b>`)}`,
    `c) ${eq(`t_h = ${fmt(w.L, 1)} mm : (${p.n} 1/min · ${fmt(p.f)} mm) = ${fmt(w.L / w.vf, 3)} min = <b>${fmt(w.t, 1)} s</b>`)}`,
    `d) Lichte Höhe minus Anschnitt: ${eq(`(${p.H} − 2 · ${p.s} − ${fmt(w.ls, 1)}) mm = ${v(`<b>${fmt(w.luft, 1)} mm</b>`)}`)}`,
    `e) ${eq(`${fmt(w.luft, 1)} mm : ${fmt(w.L, 1)} mm · 100 % = <b>${fmt(w.ant, 0)} %</b>`)}. Auf einer CNC-Maschine kann man dieses Stück im Eilgang fahren.`,
  ]; },
  loesungsbild: (p) => { const w = w59(p); return A.rohrBohren({ d: `⌀${p.d}`, H: `${p.H}`, s: `Wand ${p.s}`, ls: `l_s = ${fmt(w.ls, 1)}`, la: 'l_a = 2', lu: 'l_u = 2', L: `L = ${fmt(w.L, 1)}`, luft: `Luft ${fmt(w.luft, 1)}` }); },
});

// ---------- bo60: Drehzahltafel, eine Zeile falsch ----------
const D60 = [5, 8, 10, 12, 16, 20];
const FAKT = [0.5, 0.7, 1.5, 2];
type P60 = { vc: number; x: number; fa: number; o: number[][] };
export const tafel60 = (p: { vc: number; x: number; fa: number }) => D60.map((d, i) => Math.round((drehzahl(p.vc, d) * (i === p.x ? FAKT[p.fa] : 1)) / 10) * 10);
const B60: Task = task<P60>({
  id: 'bo60', karte: 'schnittdaten', stufe: 2, familie: 'fehler', title: 'Drehzahltafel: eine Zeile ist falsch',
  gen: erst<P60>({ vc: 30, x: 3, fa: 2, o: ord(4) }, () => ({ vc: pick([20, 25, 30, 35, 40]), x: rng(1, 4, 1), fa: rng(0, 3, 1), o: ord(4) })),
  text: (p) => { const n = tafel60(p); return `An der Bohrmaschine hängt eine Drehzahltafel für <b>einen</b> Werkstoff. Alle Zeilen gelten für die gleiche Schnittgeschwindigkeit. Die Werte sind auf 10 gerundet. Eine Zeile wurde falsch abgeschrieben.${tab(['d in mm', 'n in 1/min'], D60.map((d, i) => [`${d}`, fmt(n[i], 0)]))}Du musst nicht jede Zeile mit π rechnen. Überlege: Was passiert mit n, wenn d doppelt so gross wird?<br>Gesucht: a) falsche Zeile, b) Schnittgeschwindigkeit der Tafel, c) richtige Drehzahl für die falsche Zeile.`; },
  asks: (p) => { const nah = [p.x - 1, p.x + 1, ...[0, 1, 2, 3, 4, 5].filter((i) => Math.abs(i - p.x) > 1)].slice(0, 3); return [
    W('a) Falsch ist die Zeile', p.o[0], `d = ${D60[p.x]} mm`, nah.map((i) => [`d = ${D60[i]} mm`, `Rechne n · d. Bei d = ${D60[i]} mm kommt das Gleiche heraus wie bei den meisten Zeilen.`])),
    { k: 'b) v_c', unit: 'm/min', v: p.vc },
    { k: 'c) n richtig', unit: '1/min', v: drehzahl(p.vc, D60[p.x]), d: 0 },
  ]; },
  fehler: (p) => { const n = tafel60(p); return [
    { ask: 1, v: schnittgeschw(D60[p.x], n[p.x]), msg: 'Das ist v_c aus der falschen Zeile. Nimm eine andere Zeile.' },
    { ask: 1, v: (n[0] * D60[0]) / 1000, msg: 'π fehlt: v_c = π · d · n.' },
    { ask: 2, v: n[p.x], msg: 'Das ist der falsche Wert aus der Tafel.' },
  ]; },
  tipps: () => [
    'Bei gleichem v_c gilt: doppelter Durchmesser, halbe Drehzahl.',
    'Rechne für jede Zeile n · d. Das Produkt muss immer fast gleich sein.',
    'v_c = π · d · n mit d in m, aus einer guten Zeile. Dann n = v_c : (π · d).',
  ],
  loesung: (p) => { const n = tafel60(p), d = D60[p.x]; return [
    `Formel ohne Zahlen: ${eq('v_c = π · d · n')}, also ist ${eq('n · d')} bei gleichem v_c immer gleich`,
    `a) n · d: ${D60.map((q, i) => (i === p.x ? `<b>${fmt(n[i] * q, 0)}</b>` : fmt(n[i] * q, 0))).join(' / ')}. Die Zeile <b>d = ${d} mm</b> passt nicht.`,
    `b) Aus d = 5 mm: ${eq(`v_c = π · 0,005 m · ${n[0]} 1/min = ${v(`<b>${fmt(schnittgeschw(5, n[0]), 1)} m/min</b>`)}`)}, also ${p.vc} m/min`,
    `c) ${eq(`n = ${p.vc} m/min : (π · ${fmt(d / 1000, 3)} m) = <b>${fmt(drehzahl(p.vc, d), 0)} 1/min</b>`)}`,
    n[p.x] > drehzahl(p.vc, d) ? 'Mit der falschen Drehzahl wäre v_c zu gross. Der Bohrer wird heiss und stumpf.' : 'Mit der falschen Drehzahl wäre v_c zu klein. Das Bohren dauert unnötig lange.',
  ]; },
});

// ---------- bo61: unbeschichteter Bohrer, Fussnote im Tabellenbuch ----------
type P61 = { i: number; di: number };
const w61 = (p: P61) => { const Z = TB_BOHREN[p.i], d = TB_D[p.di], vb = Z.hss[1], vu = 0.7 * vb, n = drehzahl(vu, d), fv = Z.f[p.di]; return { Z, d, vb, vu, n, fv, vf: n * fv }; };
const B61: Task = task<P61>({
  id: 'bo61', karte: 'schnittdaten', stufe: 2, familie: 'rechnen', title: 'Unbeschichteter Bohrer: Lies auch die Fussnote', src: 'Werte: Tabellenbuch Metall S. 345',
  gen: erst<P61>({ i: 0, di: 2 }, () => ({ i: rng(0, TB_BOHREN.length - 1, 1), di: rng(1, 4, 1) })),
  text: (p) => { const w = w61(p); return `Du bohrst ${l(`⌀${w.d} mm`)} mit einem Spiralbohrer aus HSS. Der Bohrer ist blank, also <b>nicht beschichtet</b>. Werkstoff: ${w.Z.name}. Normale Bedingungen.<br>Alle Schnittdaten fehlen. Hol sie im Tabellenbuch: Schnittdaten beim Bohren, Richtwerte für Spiralbohrer aus HSS und Hartmetall. Lies auch die Fussnoten unter der Tabelle.<br>Gesucht: a) Startwert v_c für beschichtetes HSS, b) v_c für deinen Bohrer, c) Vorschub f, d) Drehzahl n, e) Vorschubgeschwindigkeit v_f.`; },
  asks: (p) => { const w = w61(p); return [
    { k: 'a) v_c beschichtet', unit: 'm/min', v: w.vb, exakt: true, d: 0 },
    { k: 'b) v_c blank', unit: 'm/min', v: w.vu, d: 1 },
    { k: 'c) f', unit: 'mm', v: w.fv, exakt: true, d: 2 },
    { k: 'd) n', unit: '1/min', v: w.n, d: 0 },
    { k: 'e) v_f', unit: 'mm/min', v: w.vf, d: 0 },
  ]; },
  fehler: (p) => { const w = w61(p); return [
    { ask: 0, v: w.Z.hm[1], msg: 'Das ist die Spalte Hartmetall. Dein Bohrer ist aus HSS.' },
    { ask: 0, v: w.Z.hss[0], msg: 'Das ist der untere Grenzwert. Der Startwert ist die fette Zahl in der Mitte.' },
    { ask: 1, v: 0.3 * w.vb, msg: 'Die Fussnote sagt: 70 % vom Tabellenwert, nicht 70 % weniger.' },
    { ask: 1, v: w.vb, msg: 'Der Tabellenwert gilt für beschichtete Bohrer. Such die Fussnote für unbeschichtete Werkzeuge.' },
    { ask: 2, v: w.Z.f[p.di - 1], msg: 'Spalte verrutscht. Prüfe den Bohrerdurchmesser im Tabellenkopf.' },
    { ask: 3, v: drehzahl(w.vb, w.d), msg: 'Rechne mit dem kleineren v_c für den blanken Bohrer.' },
  ]; },
  tipps: () => [
    'Such die Zeile mit Werkstoffgruppe und Zugfestigkeit (oder Härte). Bei v_c gilt die Spalte HSS beschichtet, fette Zahl.',
    'Eine Fussnote sagt, wie viel Prozent bei unbeschichteten Werkzeugen gelten.',
    'n = v_c : (π · d) mit dem neuen v_c. v_f = n · f.',
  ],
  loesung: (p) => { const w = w61(p); return [
    `Formel ohne Zahlen: ${eq('n = v_c : (π · d)')} und ${eq('v_f = n · f')}`,
    `a) Tabellenbuch, ${w.Z.name}, HSS beschichtet: ${v(`<b>v_c = ${w.vb} m/min</b>`)}`,
    `b) Fussnote: unbeschichtet 70 %. ${eq(`v_c = 0,7 · ${w.vb} m/min = ${v(`<b>${fmt(w.vu, 1)} m/min</b>`)}`)}`,
    `c) Gleiche Zeile, Spalte ${w.d} mm: ${l(`<b>f = ${fmt(w.fv)} mm</b>`)}`,
    `d) ${eq(`n = ${fmt(w.vu, 1)} m/min : (π · ${fmt(w.d / 1000, 3)} m) = <b>${fmt(w.n, 0)} 1/min</b>`)}`,
    `e) ${eq(`v_f = ${fmt(w.n, 0)} 1/min · ${fmt(w.fv)} mm = <b>${fmt(w.vf, 0)} mm/min</b>`)}`,
  ]; },
});

export const ABWECHSLUNG: Task[] = sauber([B59, B60, B61]);
