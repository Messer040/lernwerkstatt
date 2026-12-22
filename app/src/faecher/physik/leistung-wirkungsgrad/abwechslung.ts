// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Richtwerte η und Umrechnung PS aus dem Tabellenbuch Metall S. 37.
import { task, type Task } from '../../../core/types';
import { eq, l, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';

const g = 9.81;

// ---------- p62: Hebebühne mit Spindel, drei Richtwerte aus dem Tabellenbuch, Skizze als Leistungsfluss ----------
const MITTE = [
  { n: 'ein Zahnradgetriebe', kurz: 'Zahnräder', e: 0.97 },
  { n: 'einen Kettentrieb', kurz: 'Kette', e: 0.9 },
  { n: 'ein Breitkeilriemengetriebe', kurz: 'Riemen', e: 0.85 },
];
type P62 = { i: number; m: number; v: number };
const w62 = (p: P62) => { const e2 = MITTE[p.i].e, eta = 0.85 * e2 * 0.3, P2 = p.m * g * p.v; return { e2, eta, P2, P1: P2 / eta }; };
const L62: Task = task<P62>({
  id: 'p62', karte: 'kette', stufe: 3, familie: 'kette', title: 'Hebebühne mit Spindel: Wohin geht die Leistung?', src: 'Eigene Aufgabe, Richtwerte η nach Tabellenbuch S. 37',
  gen: erst<P62>({ i: 0, m: 1200, v: 0.03 }, () => ({ i: pick([0, 1, 2]), m: pick([800, 1000, 1500, 1800]), v: pick([0.02, 0.025, 0.03, 0.04]) })),
  text: (p) => `Eine Hebebühne hebt ${fmt(p.m / 1000, 1)} t gleichmässig mit ${w(`v = ${fmt(p.v * 1000)} mm/s`)}. Ein Drehstrom-Motor treibt über ${MITTE[p.i].n} eine Gewindespindel an (Bewegungsgewinde). Die Spindel hebt die Bühne. g = 9,81 m/s². Die Wirkungsgrade fehlen: Such die Richtwerte im Tabellenbuch («Wirkungsgrade η»). <b>Mach zuerst eine Skizze:</b> ein Kasten für jedes Bauteil, dazwischen Pfeile für die Leistung. a) η_1 vom Motor? b) η_2 vom Teil in der Mitte? c) η_3 der Spindel? d) Gesamtwirkungsgrad η? e) Welche Leistung P_1 nimmt der Motor auf?`,
  asks: (p) => {
    const x = w62(p);
    return [
      { k: 'a) η_1 Motor', unit: '', v: 0.85, exakt: true, d: 2 },
      { k: 'b) η_2 Mitte', unit: '', v: x.e2, exakt: true, d: 2 },
      { k: 'c) η_3 Spindel', unit: '', v: 0.3, exakt: true, d: 2 },
      { k: 'd) η gesamt', unit: '', v: x.eta, tol: 0.02, d: 3 },
      { k: 'e) P_1', unit: 'kW', v: x.P1 / 1000, tol: 0.02, d: 2 },
    ];
  },
  fehler: (p) => {
    const x = w62(p);
    return [
      { ask: 3, v: (0.85 + x.e2 + 0.3) / 3, msg: 'Wirkungsgrade nicht mitteln. Hintereinander heisst: multiplizieren.' },
      { ask: 4, v: x.P2 / 1000, msg: 'Das ist die Leistung an der Bühne (P_2). Der Motor nimmt viel mehr auf.' },
      { ask: 4, v: (x.P2 * x.eta) / 1000, msg: 'P_1 ist grösser als P_2. Also teilen: P_1 = P_2 : η.' },
      { ask: 4, v: (p.m * p.v) / x.eta / 1000, msg: 'Du hast mit der Masse gerechnet. Zuerst die Gewichtskraft F_G = m · g.' },
    ];
  },
  tipps: () => [
    'Reihenfolge der Leistung: Netz → Motor → Teil in der Mitte → Spindel → Bühne.',
    'Tabelle «Wirkungsgrade η (Richtwerte)»: Drehstrom-Motor, Teil in der Mitte, Bewegungsgewinde.',
    'P_2 = m · g · v an der Bühne. η = η_1 · η_2 · η_3. Dann P_1 = P_2 : η.',
  ],
  loesung: (p) => {
    const x = w62(p);
    return [
      `Formel ohne Zahlen: ${eq(w('P_1') + ' = m · g · v : (η_1 · η_2 · η_3)')}`,
      'a) Drehstrom-Motor: <b>η_1 = 0,85</b>',
      `b) ${MITTE[p.i].kurz}: <b>η_2 = ${fmt(x.e2, 2)}</b>`,
      'c) Bewegungsgewinde: <b>η_3 = 0,30</b>',
      `d) ${eq(`η = 0,85 · ${fmt(x.e2, 2)} · 0,30 = <b>${fmt(x.eta, 3)}</b>`)}`,
      `e) ${eq(`P_2 = ${p.m} kg · 9,81 m/s² · ${fmt(p.v, 3)} m/s = ${fmt(x.P2)} W`)}, ${eq(`P_1 = ${fmt(x.P2)} W : ${fmt(x.eta, 3)} = ${fmt(x.P1)} W = <b>${fmt(x.P1 / 1000, 2)} kW</b>`)}`,
      `Die Spindel macht den grössten Teil als Reibungswärme: 70 % von dem, was bei ihr ankommt. Dafür bremst sie sich meist selbst, die Bühne sinkt nicht von allein.`,
    ];
  },
  loesungsbild: (p) => { const x = w62(p); return B.fluss([['Motor', '0,85'], [MITTE[p.i].kurz, fmt(x.e2, 2)], ['Spindel', '0,30']], [`${fmt(x.P1)} W`, `${fmt(x.P1 * 0.85)} W`, `${fmt(x.P1 * 0.85 * x.e2)} W`, `${fmt(x.P2)} W`]); },
});

// ---------- p63: Schrägaufzug nur aus dem Text, überflüssige Angaben ----------
type P63 = { m: number; al: number; s: number; t: number; b: number; o: number[][] };
const w63 = (p: P63) => { const h = p.s * Math.sin((p.al * Math.PI) / 180), WH = p.m * g * h; return { h, WH, P: WH / p.t }; };
const L63: Task = task<P63>({
  id: 'p63', karte: 'leistung', stufe: 2, familie: 'kette', title: 'Bauaufzug an der Fassade', src: 'Eigene Aufgabe, Formeln nach Tabellenbuch S. 35 und 37',
  gen: erst<P63>({ m: 250, al: 60, s: 12, t: 24, b: 80, o: ord(3) }, () => ({ m: pick([150, 180, 200, 250]), al: pick([50, 60, 70]), s: pick([8, 10, 12, 15]), t: pick([20, 24, 30]), b: pick([60, 70, 80]), o: ord(3) })),
  text: (p) => `Ein Schrägaufzug zieht Ziegel auf ein Dach. Die Schiene ist ${l(fmt(p.s) + ' m')} lang und steht unter ${p.al}° zum Boden. Der ${p.b} cm breite Schlitten hat mit Ladung ${p.m} kg. Er fährt gleichmässig in ${p.t} s von ganz unten nach ganz oben. Rechne ohne Reibung und mit g = 9,81 m/s². <b>Mach zuerst eine Skizze.</b> a) Um welche Höhe h wird der Schlitten gehoben? b) Hubarbeit W? c) Leistung P am Schlitten? d) Ein Kran hebt die gleiche Last in der gleichen Zeit senkrecht auf die gleiche Höhe. Wie gross ist seine Leistung?`,
  asks: (p) => {
    const x = w63(p);
    return [
      { k: 'a) h', unit: 'm', v: x.h, d: 2 },
      { k: 'b) W', unit: 'kJ', v: x.WH / 1000, d: 1 },
      { k: 'c) P', unit: 'kW', v: x.P / 1000, d: 2 },
      W('d) Leistung des Krans', p.o[0], 'gleich gross wie beim Aufzug', [
        ['kleiner als beim Aufzug', 'Der Weg ist zwar kürzer, aber die Kraft ist grösser. Die Arbeit bleibt gleich, die Zeit auch.'],
        ['grösser als beim Aufzug', 'Die Kraft ist zwar grösser, aber der Weg ist kürzer. Die Arbeit bleibt gleich, die Zeit auch.'],
      ]),
    ];
  },
  fehler: (p) => {
    const x = w63(p), c = Math.cos((p.al * Math.PI) / 180);
    return [
      { ask: 0, v: p.s * c, msg: 'Das ist die Strecke am Boden. Die Höhe liegt dem Winkel gegenüber: sin.' },
      { ask: 1, v: (p.m * g * p.s) / 1000, msg: 'Für die Hubarbeit zählt nur die Höhe, nicht die Länge der Schiene.' },
      { ask: 1, v: (p.m * x.h) / 1000, msg: 'g fehlt: W = m · g · h.' },
      { ask: 2, v: (p.m * g * p.s) / p.t / 1000, msg: 'Du hast mit der Schienenlänge gerechnet. Nimm die Höhe aus a).' },
      { ask: 2, v: (x.WH * p.t) / 1000, msg: 'Leistung ist Arbeit pro Zeit: durch t teilen.' },
    ];
  },
  tipps: () => [
    'Skizze: rechtwinkliges Dreieck. Die Schiene ist die lange schräge Seite. Eine Angabe brauchst du nicht.',
    'h = s · sin α. Für die Hubarbeit zählt nur h.',
    'W = m · g · h, dann P = W : t.',
  ],
  loesung: (p) => {
    const x = w63(p);
    return [
      `Formel ohne Zahlen: ${eq(l('h') + ' = s · sin α')} und ${eq(w('P') + ' = m · g · ' + l('h') + ' : t')}`,
      `a) ${eq(`h = ${fmt(p.s)} m · sin ${p.al}° = <b>${fmt(x.h, 2)} m</b>`)}`,
      `b) ${eq(`W = ${p.m} kg · 9,81 m/s² · ${fmt(x.h, 2)} m = ${fmt(x.WH, 0)} J = <b>${fmt(x.WH / 1000, 1)} kJ</b>`)}`,
      `c) ${eq(`P = ${fmt(x.WH, 0)} J : ${p.t} s = ${fmt(x.P, 0)} W = <b>${fmt(x.P / 1000, 2)} kW</b>`)}`,
      'd) Gleiche Last, gleiche Höhe, gleiche Zeit: Die Leistung ist <b>gleich gross wie beim Aufzug</b>.',
      `Die Schräge spart Kraft, aber nicht Arbeit. Die Breite von ${p.b} cm war nicht nötig.`,
    ];
  },
  loesungsbild: (p) => A.bauaufzug({ al: p.al, s: `s = ${fmt(p.s)} m`, h: `h = ${fmt(w63(p).h, 2)} m` }),
});

// ---------- p64: altes Typenschild in PS, Umrechnung und η aus dem Tabellenbuch ----------
type P64 = { ps: number };
const w64 = (p: P64) => { const P1 = p.ps / 1.36, P2 = P1 * 0.75; return { P1, P2, neu: P2 / 0.85 }; };
const L64: Task = task<P64>({
  id: 'p64', karte: 'wirkungsgrad', stufe: 2, familie: 'waswaere', title: 'Alte Drehmaschine: Typenschild in PS', src: 'Eigene Aufgabe, Umrechnung und Richtwerte nach Tabellenbuch S. 37',
  gen: erst<P64>({ ps: 7.5 }, () => ({ ps: pick([4, 5.5, 7.5, 10, 12, 15]) })),
  text: (p) => `In der Werkstatt steht eine alte konventionelle Drehmaschine. Auf dem Typenschild steht ${w(fmt(p.ps) + ' PS')}. Rechne damit als aufgenommene Leistung P_1. Der Betrieb will eine CNC-Drehmaschine kaufen. Sie soll an der Schneide gleich viel leisten. Such im Tabellenbuch bei «Leistung und Wirkungsgrad», was fehlt. a) Wie viele PS sind 1 kW? b) P_1 der alten Maschine in kW? c) Wirkungsgrad η der alten Maschine (konventionelle Werkzeugmaschine, Richtwert)? d) Leistung P_2 an der Schneide? e) Welche Leistung P_1 nimmt die CNC-Maschine für das gleiche P_2 auf?`,
  asks: (p) => {
    const x = w64(p);
    return [
      { k: 'a) 1 kW =', unit: 'PS', v: 1.36, exakt: true, d: 2 },
      { k: 'b) P_1 alt', unit: 'kW', v: x.P1, d: 2 },
      { k: 'c) η alt', unit: '', v: 0.75, exakt: true, d: 2 },
      { k: 'd) P_2', unit: 'kW', v: x.P2, d: 2 },
      { k: 'e) P_1 neu', unit: 'kW', v: x.neu, d: 2 },
    ];
  },
  fehler: (p) => {
    const x = w64(p);
    return [
      { ask: 1, v: p.ps * 1.36, msg: 'Falsche Richtung. 1 kW ist mehr als 1 PS, also kommt eine kleinere Zahl heraus.' },
      { ask: 2, v: 0.85, msg: '0,85 gehört zur CNC-Werkzeugmaschine. Gefragt ist die alte, konventionelle.' },
      { ask: 3, v: x.P1 / 0.75, msg: 'P_2 ist kleiner als P_1: mal η, nicht durch η.' },
      { ask: 4, v: x.P2 * 0.85, msg: 'Die aufgenommene Leistung ist grösser als P_2: durch η teilen.' },
      { ask: 4, v: x.P1 * 0.85, msg: 'Zuerst P_2 rechnen. Dieser Wert muss gleich bleiben. Dann P_1 = P_2 : 0,85.' },
    ];
  },
  tipps: () => [
    'Die Umrechnung steht am Rand neben den Formeln zur Leistung. Die Richtwerte η stehen unten auf der Seite.',
    'PS in kW: durch 1,36 teilen. P_2 = η · P_1.',
    'P_2 bleibt gleich. Für die neue Maschine mit ihrem eigenen η zurückrechnen: P_1 = P_2 : η.',
  ],
  loesung: (p) => {
    const x = w64(p);
    return [
      `Formel ohne Zahlen: ${eq(w('P_2') + ' = η · ' + w('P_1'))} und ${eq(w('P_1') + ' = ' + w('P_2') + ' : η')}`,
      'a) Tabellenbuch: <b>1 kW = 1,36 PS</b>',
      `b) ${eq(`P_1 = ${fmt(p.ps)} PS : 1,36 PS/kW = <b>${fmt(x.P1, 2)} kW</b>`)}`,
      'c) Konventionelle Werkzeugmaschine: <b>η = 0,75</b>',
      `d) ${eq(`P_2 = 0,75 · ${fmt(x.P1, 2)} kW = <b>${fmt(x.P2, 2)} kW</b>`)}`,
      `e) CNC-Werkzeugmaschine: η = 0,85. ${eq(`P_1 = ${fmt(x.P2, 2)} kW : 0,85 = <b>${fmt(x.neu, 2)} kW</b>`)}`,
      `Die neue Maschine braucht ${fmt((1 - 0.75 / 0.85) * 100, 0)} % weniger Leistung für die gleiche Arbeit an der Schneide.`,
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([L62, L63, L64]);
