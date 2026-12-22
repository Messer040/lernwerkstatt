// Paket S6 (22.12.2026): Gasverbrauch aus dem Flaschendruck, Velopumpe, Schwimmerventil mit Hebel.
// Aufgabenlogik nach Arbeitsbuch Physik 2018, S. 65 (2.9.3 Auftriebskraft) und S. 69–70 (2.9.4 Boyle-Mariotte).
// Formelzeichen und Wasser ρ = 1000 kg/m³ nach Tabellenbuch Metall S. 39–40. Bildreferenz: K0533 (Schwimmerventil).
// Buch rechnet mit g ≈ 10 N/kg, wir mit 9,81 m/s² wie in der QN.
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';

const AP = 'nach Arbeitsbuch Physik ', g = 9.81, RHO = 1000;
const u = (x: number, e: string, d?: number) => `${fmt(x, d)} ${e}`;

// ---------- Gasflasche: Verbrauch aus dem Manometer ----------
const DR38 = task({
  id: 'dr38', karte: 'gas', stufe: 2, familie: 'kette', title: 'Wie viel Sauerstoff ist verbraucht?', src: AP + '69/11',
  gen: erst({ V: 40, p1: 57, p2: 51, V3: 300 }, () => { const p1 = pick([60, 72, 84, 90]); return { V: pick([10, 20, 50]), p1, p2: p1 - pick([5, 8, 12]), V3: pick([100, 150, 200]) }; }),
  text: (p) => `Eine Schweisserin schreibt den Druck an der Sauerstoffflasche auf. Die Flasche hat ein Volumen von ${'V = ' + u(p.V, 'l')}. Die Temperatur bleibt gleich, der Luftdruck ist ${v('p_amb = 1 bar')}.`
    + `<table class="tabelle"><tr><th>Zeitpunkt</th><th>Manometer</th></tr><tr><td>vor dem Schweissen</td><td>${u(p.p1, 'bar')}</td></tr><tr><td>nach dem Schweissen</td><td>${u(p.p2, 'bar')}</td></tr><tr><td>nach dem nächsten Auftrag</td><td>?</td></tr></table>`
    + `Alle Gasmengen in Liter bei 1 bar absolut (also so, wie das Gas draussen Platz braucht).<br>a) Wie viel Sauerstoff ist verbraucht? b) Wie viel Sauerstoff kann nach dem Schweissen noch ausströmen, bis das Manometer 0 zeigt? c) Der nächste Auftrag braucht ${u(p.V3, 'l')}. Was zeigt das Manometer danach?`,
  asks: (p) => [
    { k: 'a) Verbrauch', unit: 'l', v: (p.p1 - p.p2) * p.V },
    { k: 'b) Rest', unit: 'l', v: p.p2 * p.V, tol: 0.004 },
    { k: 'c) p_e3', unit: 'bar', v: p.p2 - p.V3 / p.V, tol: 0.004 },
  ],
  fehler: (p) => [
    { ask: 0, v: (p.V * (p.p1 + 1)) / (p.p2 + 1) - p.V, msg: 'Die Flasche wird nicht grösser. Rechne das Gas beide Male auf 1 bar um und nimm den Unterschied.' },
    { ask: 0, v: (p.p1 + 1 - p.p2) * p.V, msg: 'Einmal absolut, einmal Überdruck: Das geht nicht zusammen. Bei beiden Drücken 1 bar dazuzählen.' },
    { ask: 0, v: (p.p1 + 1) * p.V, msg: 'Das ist das ganze Gas vor dem Schweissen. Zieh ab, was noch in der Flasche ist.' },
    { ask: 0, v: p.p1 - p.p2, msg: 'Das ist nur der Druckabfall in bar. Noch mal das Flaschenvolumen.' },
    { ask: 1, v: (p.p2 + 1) * p.V, msg: `Das ist alles Gas in der Flasche. Bei Manometer 0 herrscht innen 1 bar absolut: ${u(p.V, 'l')} bleiben drin.` },
    { ask: 1, v: (p.p2 - 1) * p.V, msg: '1 bar dazuzählen, nicht abziehen: p_abs = p_e + p_amb.' },
    { ask: 2, v: p.p2 + 1 - p.V3 / p.V, msg: 'Das ist der absolute Druck. Das Manometer zeigt den Überdruck: 1 bar weniger.' },
    { ask: 2, v: p.V3 / p.V, msg: 'Das ist nur der Druckabfall. Zieh ihn vom Druck nach dem Schweissen ab.' },
    { ask: 2, v: p.p1 - p.V3 / p.V, msg: 'Der nächste Auftrag beginnt mit dem Druck nach dem Schweissen.' },
  ],
  tipps: () => [
    'Stell dir vor, das ganze Gas strömt aus der Flasche und hat dann 1 bar absolut. Wie viel Platz braucht es?',
    'Gleiche Temperatur: p_abs · V = p_amb · V_0. Das Manometer zeigt den Überdruck: p_abs = p_e + 1 bar.',
    'Verbrauch = V_0 vorher − V_0 nachher. Für c) umgekehrt: Druckabfall = verbrauchte Liter · 1 bar : Flaschenvolumen.',
  ],
  loesung: (p) => { const a = p.p1 + 1, b = p.p2 + 1, d = p.V3 / p.V; return [
    `Formeln: ${eq(`${v('p_abs')} = ${v('p_e')} + ${v('p_amb')}`)} &nbsp; ${eq(`V_0 = ${v('p_abs')} · V : ${v('p_amb')}`)}`,
    `Vorher: ${eq(`${v('p_abs1')} = ${p.p1} bar + 1 bar = ${v(u(a, 'bar'))}`)} &nbsp; ${eq(`V_01 = ${a} bar · ${p.V} l : 1 bar = ${u(a * p.V, 'l')}`)}`,
    `Nachher: ${eq(`${v('p_abs2')} = ${p.p2} bar + 1 bar = ${v(u(b, 'bar'))}`)} &nbsp; ${eq(`V_02 = ${b} bar · ${p.V} l : 1 bar = ${u(b * p.V, 'l')}`)}`,
    `a) ${eq(`${u(a * p.V, 'l')} − ${u(b * p.V, 'l')} = ${u((a - b) * p.V, 'l')}`)}`,
    `b) Bei Manometer 0 ist innen noch 1 bar absolut, das sind ${p.V} l. ${eq(`${u(b * p.V, 'l')} − ${p.V} l = ${u(p.p2 * p.V, 'l')}`)}`,
    `c) Druckabfall: ${eq(`${u(p.V3, 'l')} · 1 bar : ${p.V} l = ${v(u(d, 'bar'))}`)} &nbsp; ${eq(`${v('p_e3')} = ${p.p2} bar − ${u(d, 'bar')} = ${v(u(p.p2 - d, 'bar'))}`)}`,
    `Merke: Beim Unterschied fällt der Luftdruck weg. ${eq(`(${p.p1} − ${p.p2}) · ${p.V} l = ${u((p.p1 - p.p2) * p.V, 'l')}`)} geht darum auch direkt mit dem Überdruck.`,
  ]; },
});

// ---------- Velopumpe ----------
const TEIL = (ps: number[], n: (p: number) => number) => ps.map((p) => `1/${n(p)}`).join(', ');
const DR39 = task({
  id: 'dr39', karte: 'gas', stufe: 2, familie: 'begruenden', title: 'Velopumpe mit zugehaltener Öffnung (ohne Bild)', src: AP + '70/p1',
  gen: erst({ ps: [1, 2, 3], L: 240, r: 40, o: [[2, 0, 3, 1, 4], [1, 0, 2]] }, () => { const n = pick([3, 4, 5, 6]), r = pick([40, 50, 60]); return { ps: pick([[1, 2, 3], [1, 3, 5], [2, 3, 4]]), L: n * r, r, o: ord(5, 3) }; }),
  text: (p) => `Ohne Bild: Skizziere eine Velopumpe. Der Kolben ist ganz herausgezogen, im Rohr ist Luft mit ${v('p_abs = 1 bar')}. Du hältst die Öffnung vorne dicht zu und schiebst den Kolben langsam hinein. Die Temperatur bleibt gleich, der Luftdruck ist 1 bar.<br>`
    + `a) Du willst nacheinander ${v(`${p.ps[0]} bar, ${p.ps[1]} bar und ${p.ps[2]} bar`)} Überdruck. Auf welchen Teil der Anfangslänge muss die Luftsäule jeweils zusammengedrückt sein?<br>b) Die Luftsäule war am Anfang ${l(u(p.L, 'mm'))} lang. Jetzt ist der Kolben ${l(u(p.L - p.r, 'mm'))} weit hineingeschoben. Wie gross ist der Überdruck?<br>c) Du schiebst den Kolben gleich weit hinein, aber sehr schnell. Vergleiche den Druck direkt danach mit b).`,
  asks: (p) => [
    W('a) Länge der Luftsäule', p.o[0], TEIL(p.ps, (x) => x + 1), [
      [TEIL(p.ps, (x) => x), 'Hier steht der Überdruck im Nenner. Boyle-Mariotte braucht den absoluten Druck: p_e + 1 bar.'],
      [TEIL(p.ps, (x) => 2 ** x), 'Die Länge halbiert sich nicht bei jedem Bar. Sie hängt vom absoluten Druck ab: 1 bar : p_abs.'],
      [TEIL(p.ps, (x) => 2 * x), 'Der absolute Druck ist nicht das Doppelte vom Überdruck, sondern 1 bar mehr.'],
      [TEIL(p.ps, (x) => x + 2), 'Ein Bar zu viel: Der Luftdruck zählt nur einmal dazu.'],
    ]),
    { k: 'b) p_e', unit: 'bar', v: p.L / p.r - 1 },
    W('c) Direkt danach ist der Druck', p.o[1], 'höher als in b)', [
      ['tiefer als in b)', 'Schnell zusammengedrückte Luft wird warm. Warme Luft drückt stärker, nicht schwächer.'],
      ['gleich wie in b)', 'Das gilt nur bei gleicher Temperatur. Beim schnellen Pumpen wird die Luft warm.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: p.L / p.r, msg: 'Das ist der absolute Druck. Für den Überdruck noch 1 bar abziehen.' },
    { ask: 1, v: p.L / (p.L - p.r), msg: 'Es zählt die Länge der Luftsäule, die noch übrig ist, nicht der Weg des Kolbens.' },
    { ask: 1, v: p.L / (p.L - p.r) - 1, msg: 'Es zählt die Länge der Luftsäule, die noch übrig ist, nicht der Weg des Kolbens.' },
    { ask: 1, v: p.L / p.r + 1, msg: 'Umgekehrt: p_e = p_abs − 1 bar.' },
  ],
  tipps: () => [
    'Der Querschnitt im Rohr ist überall gleich. Darum verhält sich das Volumen wie die Länge der Luftsäule.',
    'Gleiche Temperatur: p_abs1 · l_1 = p_abs2 · l_2. Zuerst jeden Überdruck in den absoluten Druck umrechnen: + 1 bar.',
    'b) Zuerst die Restlänge: Anfangslänge minus Kolbenweg. c) Denk daran, wie warm eine Velopumpe beim Pumpen wird.',
  ],
  loesung: (p) => [
    `Formel: ${eq(`${v('p_abs1')} · V_1 = ${v('p_abs2')} · V_2`)}. Mit V = A · l kürzt sich A weg: ${eq(`${l('l_2')} : ${l('l_1')} = ${v('p_abs1')} : ${v('p_abs2')}`)}`,
    'a) ' + p.ps.map((x) => eq(`${v('p_e')} = ${x} bar → ${v('p_abs')} = ${x + 1} bar → ${l('l_2')} : ${l('l_1')} = 1/${x + 1}`)).join('<br>'),
    `b) Restlänge: ${eq(`${l('l_2')} = ${p.L} mm − ${p.L - p.r} mm = ${l(u(p.r, 'mm'))}`)} &nbsp; ${eq(`${v('p_abs2')} = 1 bar · ${p.L} mm : ${p.r} mm = ${v(u(p.L / p.r, 'bar'))}`)}`,
    eq(`${v('p_e')} = ${u(p.L / p.r, 'bar')} − 1 bar = ${v(u(p.L / p.r - 1, 'bar'))}`),
    'c) Beim schnellen Drücken kann die Wärme nicht weg. Die Luft wird warm, der Druck wird höher als in b). Kühlt sie ab, sinkt er auf den Wert von b).',
  ],
});

// ---------- Schwimmerventil ----------
interface SV { p: number; A: number; AS: number; FG: number; l1: number; lS: number; l2: number; o: number[][] }
const SV = (p: SV) => {
  const F1 = 10 * p.p * p.A, FA = (F1 * p.l1 + p.FG * p.lS) / p.l2;
  return { F1, FA, h: (FA / (g * RHO * p.AS * 1e-4)) * 100 }; // h in cm
};
const DR40 = task({
  id: 'dr40', karte: 'schwere', stufe: 3, familie: 'kette', knobel: true, title: 'Schwimmerventil: Wann ist es zu?', src: AP + '65/11',
  gen: erst<SV>({ p: 3, A: 0.8, AS: 50, FG: 1.5, l1: 70, lS: 105, l2: 280, o: [[1, 0, 2]] }, () => ({ p: pick([2, 2.5, 3, 4]), A: pick([0.5, 0.6, 0.8]), AS: pick([60, 70, 80]), FG: pick([1.5, 2, 2.5]), l1: pick([70, 75, 80]), lS: pick([120, 140, 160]), l2: pick([260, 280, 300]), o: ord(3) })),
  draw: (p) => B.schwimmerventil({ ...p, m1: `l_1 = ${p.l1}`, mS: `l_S = ${p.lS}`, m2: `l_2 = ${p.l2}`, h: 'h = ?', p: 'p_e', F1: 'F_1', FG: 'F_G', FA: 'F_A' }),
  text: (p) => `Ein Wassertank füllt sich von oben. Steigt das Wasser, hebt der Schwimmer den Hebel. Die Dichtplatte schliesst dann das Rohr. Der Hebel dreht um D (Masse in mm, Höhen nicht massstäblich). Im Rohr ist ${v('p_e = ' + u(p.p, 'bar'))} Überdruck. Die Rohröffnung hat A = ${u(p.A, 'cm²')}, der zylindrische Schwimmer die Grundfläche A_S = ${u(p.AS, 'cm²')}. Hebel und Schwimmer zusammen haben die Gewichtskraft ${f('F_G = ' + u(p.FG, 'N'))} im Punkt S. Wasser: ρ = 1000 kg/m³, g = 9,81 m/s². Das Ventil ist gerade dicht.<br>Berechne a) die Druckkraft F_1 auf die Dichtplatte, b) die nötige Auftriebskraft F_A, c) die Eintauchtiefe h des Schwimmers. d) Wie ändert sich h, wenn der Druck im Rohr steigt?`,
  asks: (p) => { const k = SV(p); return [
    { k: 'a) F_1', unit: 'N', v: k.F1 },
    { k: 'b) F_A', unit: 'N', v: k.FA },
    { k: 'c) h', unit: 'cm', v: k.h },
    W('d) Die Eintauchtiefe h', p.o[0], 'wird grösser', [
      ['wird kleiner', 'Mehr Druck drückt stärker auf die Platte. Der Schwimmer muss mehr heben, also tiefer eintauchen.'],
      ['bleibt gleich', 'Der Druck steckt in F_1 = p_e · A. Grösseres F_1 braucht mehr Auftrieb, also mehr Tiefe.'],
    ]),
  ]; },
  fehler: (p) => { const k = SV(p), h = (F: number) => (F / (g * RHO * p.AS * 1e-4)) * 100; return [
    { ask: 0, v: p.p * p.A, msg: 'bar und cm² passen nicht direkt zusammen. 1 bar = 10 N/cm².' },
    { ask: 0, v: 10 * (p.p + 1) * p.A, msg: 'Der Luftdruck drückt auch von unten auf die Platte. Es zählt nur der Überdruck.' },
    { ask: 1, v: (k.F1 * p.l1) / p.l2, msg: 'Die Gewichtskraft F_G fehlt. Sie drückt den Hebel auch nach unten.' },
    { ask: 1, v: (k.F1 * p.l1 - p.FG * p.lS) / p.l2, msg: 'F_G hilft nicht beim Schliessen. F_1 und F_G drehen beide nach unten, also zusammenzählen.' },
    { ask: 1, v: k.F1 + p.FG, msg: 'Am Hebel zählen die Momente, nicht die Kräfte allein. Jede Kraft mal ihren Hebelarm.' },
    { ask: 1, v: (k.F1 * p.l1 + p.FG * p.lS) / (p.l2 - p.l1), msg: 'Alle Hebelarme gehen vom Drehpunkt D aus, auch l_2.' },
    { ask: 2, v: k.h * g, msg: 'g fehlt: F_A = g · ρ · V.' },
    { ask: 2, v: h(k.F1), msg: 'Für die Tiefe zählt der Auftrieb am Schwimmer F_A, nicht F_1.' },
    { ask: 2, v: (k.FA / (g * RHO * p.A * 1e-4)) * 100, msg: 'Du hast die Rohröffnung genommen. Der Schwimmer hat die Fläche A_S.' },
    { ask: 2, v: h(k.FA + p.FG), msg: 'Das Gewicht ist im Moment schon drin. Nicht noch einmal dazuzählen.' },
  ]; },
  tipps: () => [
    'Geh der Reihe nach: Druck gibt Kraft auf die Platte, der Hebel gibt den nötigen Auftrieb, der Auftrieb gibt die Tiefe.',
    'Momente um D: F_1 und F_G drehen nach unten, F_A dreht nach oben. F_1 · l_1 + F_G · l_S = F_A · l_2.',
    'F_A = g · ρ · V mit V = A_S · h. Umgestellt h = F_A : (g · ρ · A_S). Rechne A_S in m² um: 1 cm² = 0,0001 m².',
  ],
  loesung: (p) => { const k = SV(p), M1 = k.F1 * p.l1, MG = p.FG * p.lS, A = p.AS * 1e-4; return [
    `Formeln: ${eq(`${f('F_1')} = ${v('p_e')} · A`)} &nbsp; ${eq(`${f('F_1')} · ${l('l_1')} + ${f('F_G')} · ${l('l_S')} = ${f('F_A')} · ${l('l_2')}`)} &nbsp; ${eq(`${f('F_A')} = g · ρ · A_S · ${l('h')}`)}`,
    `a) ${eq(`${v('p_e')} = ${u(p.p, 'bar')} = ${u(10 * p.p, 'N/cm²')}`)} &nbsp; ${eq(`${f('F_1')} = ${u(10 * p.p, 'N/cm²')} · ${u(p.A, 'cm²')} = ${f(u(k.F1, 'N'))}`)}`,
    `b) ${eq(`${f('F_A')} = (${u(k.F1, 'N')} · ${p.l1} mm + ${u(p.FG, 'N')} · ${p.lS} mm) : ${p.l2} mm`)} ${eq(`= ${u(M1 + MG, 'N·mm')} : ${p.l2} mm = ${f(u(k.FA, 'N', 2))}`)}`,
    `c) ${eq(`A_S = ${u(p.AS, 'cm²')} = ${fmt(A, 4)} m²`)} &nbsp; ${eq(`${l('h')} = ${u(k.FA, 'N', 2)} : (9,81 m/s² · 1000 kg/m³ · ${fmt(A, 4)} m²) = ${u(k.h / 100, 'm', 3)} = ${l(u(k.h, 'cm', 1))}`)}`,
    'd) Mehr Druck gibt mehr F_1. Dann braucht es mehr Auftrieb. Der Schwimmer taucht tiefer ein, das Wasser steht beim Schliessen höher.',
    `Der Hebel hilft: ${u(k.F1, 'N')} am Ventil hält der Schwimmer mit nur ${u(k.FA, 'N', 1)}, weil ${l('l_2')} viel länger ist als ${l('l_1')}.`,
  ]; },
});

export const AUFGABEN_S6: Task[] = sauber([DR38, DR39, DR40]);
