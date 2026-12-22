// Abgleich mit dem Arbeitsbuch Physik 2018, S. 211–213 (22.12.2026): Wind (P ~ v³), Photovoltaik, kleine Wasserkraft umgekehrt.
// Eigene Situationen und Texte. η = P_2 : P_1 nach Tabellenbuch Metall S. 37.
// Dichte der Luft 1,23 kg/m³ (rund 15 °C) ist ein Buchwert. Im Tabellenbuch steht 1,293 kg/m³ bei 0 °C.
import { task, type Task } from '../../../core/types';
import { eq, l, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';

const AP = 'nach Arbeitsbuch Physik ', g = 9.81, RHO_L = 1.23;
/** Leistung im Wind in W durch die Rotorfläche */
export const windP1 = (d: number, v: number, rho = RHO_L) => (rho * ((Math.PI * d * d) / 4) * v ** 3) / 2;
export const rotorD = (P2: number, eta: number, v: number, rho = RHO_L) => Math.sqrt((4 * P2) / (eta * 0.5 * rho * v ** 3 * Math.PI));

// ---------- p58: Wind, Diagramm ----------
const P58 = task({
  id: 'p58', karte: 'wirkungsgrad', stufe: 2, familie: 'waswaere', title: 'Windturbine: doppelter Wind, wie viel Leistung?', src: AP + '212/7–8 (Was wäre wenn)',
  gen: () => ({ va: pick([4, 5]), Pa: pick([40, 60, 100, 200]), o: ord(4) }),
  draw: (p) => B.windkurve(p),
  text: (p) => `Das Diagramm zeigt die abgegebene Leistung P_2 einer Windturbine. Sie wächst mit der dritten Potenz der Windgeschwindigkeit: ${eq(`${w('P')} ~ v³`)}. a) Lies die Leistung bei ${w(`v = ${p.va} m/s`)} ab. b) Wie gross ist die Leistung bei ${w(`v = ${2 * p.va} m/s`)}? Das Diagramm reicht dafür nicht, der Wirkungsgrad bleibt gleich. c) Auf einem Hügel ist der Wind 10 % schneller als im Tal. Wie viel mehr Leistung gibt das dort ungefähr?`,
  asks: (p) => [
    { k: 'a) P_2', unit: 'kW', v: p.Pa, tol: 0.05 },
    { k: 'b) P_2', unit: 'kW', v: 8 * p.Pa, d: 0, tol: 0.05 },
    W('c) Mehr Leistung', p.o[0], 'rund 33 %', [
      ['rund 10 %', 'So wäre es, wenn P gleich stark wachsen würde wie v. Hier zählt v³.'],
      ['rund 21 %', '1,1² = 1,21. Es ist aber die dritte Potenz: 1,1³.'],
      ['rund 100 %', '1,1³ ist viel kleiner als 2. Doppelte Leistung gibt es erst bei rund 26 % mehr Wind.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 1, v: 2 * p.Pa, msg: 'Doppelter Wind gibt nicht doppelte Leistung. P wächst mit v³.' },
    { ask: 1, v: 4 * p.Pa, msg: 'Du hast mit v² gerechnet. Es ist die dritte Potenz: 2³ = 8.' },
    { ask: 1, v: 6 * p.Pa, msg: '2³ heisst 2 · 2 · 2 = 8, nicht 2 · 3.' },
  ],
  tipps: () => ['Geh bei a) von der v-Achse senkrecht hoch bis zur Kurve, dann waagrecht zur P-Achse.', 'Doppeltes v heisst: 2³-mal so viel Leistung.', 'c) 10 % schneller heisst mal 1,1. Rechne 1,1³.'],
  loesung: (p) => [
    `Formel: ${eq(`${w('P_2')} ~ v³`)}. Bei gleicher Turbine: ${eq(`${w('P_2b')} = ${w('P_2a')} · (v_b : v_a)³`)}`,
    `a) Abgelesen: ${eq(w(`P_2 = ${p.Pa} kW`))}`,
    `b) ${eq(`(2 · v)³ = 8 · v³`)}, also ${eq(`${w('P_2')} = 8 · ${p.Pa} kW = ${w(fmt(8 * p.Pa) + ' kW')}`)}`,
    `c) ${eq('1,1³ = 1,331')}: rund <b>33 % mehr</b>. Darum stehen Windturbinen auf Hügeln, am Meer und auf hohen Türmen.`,
    'Warum v³? Bei schnellerem Wind kommt mehr Luft pro Sekunde (v), und jedes kg Luft hat mehr Energie (v²).',
    'Eine echte Turbine regelt bei starkem Wind ab. Sie gibt dann nicht mehr als ihre Nennleistung ab.',
  ],
  loesungsbild: (p) => B.windkurve({ ...p, marke: true }),
});

// ---------- p59: Rotordurchmesser gesucht ----------
const P59 = task({
  id: 'p59', karte: 'wirkungsgrad', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Windturbine: Wie gross muss der Rotor sein?', src: AP + '212/10',
  gen: erst({ P: 800, v: 6, eta: 47 }, () => ({ P: pick([500, 1000, 1500, 2000]), v: pick([6.5, 7, 7.5, 8]), eta: pick([42, 44, 45, 48]) })),
  text: (p) => `Eine Gemeinde plant eine Windturbine. Gegeben sind:<table class="tabelle"><tr><th>Grösse</th><th>Wert</th></tr><tr><td>abgegebene Leistung P_2</td><td>${p.P} kW</td></tr><tr><td>mittlere Windgeschwindigkeit v</td><td>${fmt(p.v)} m/s</td></tr><tr><td>Wirkungsgrad η</td><td>${p.eta} %</td></tr><tr><td>Dichte der Luft ρ</td><td>1,23 kg/m³</td></tr></table>`
    + `Im Wind steckt die Leistung ${eq(`${w('P_1')} = ρ · A · v³ : 2`)}. A ist die Kreisfläche des Rotors. Gesucht: a) die Leistung P_1, die im Wind stecken muss, b) die Leistung des Windes pro m² Rotorfläche, c) der Durchmesser des Rotors.`,
  asks: (p) => [
    { k: 'a) P_1', unit: 'kW', v: p.P / (p.eta / 100), d: 0 },
    { k: 'b) P_1 pro m²', unit: 'W/m²', v: (RHO_L * p.v ** 3) / 2, d: 1 },
    { k: 'c) d', unit: 'm', v: rotorD(p.P * 1000, p.eta / 100, p.v), d: 1 },
  ],
  fehler: (p) => [
    { ask: 0, v: (p.P * p.eta) / 100, msg: 'Im Wind muss mehr stecken, als herauskommt: P_1 = P_2 : η.' },
    { ask: 1, v: RHO_L * p.v ** 3, msg: 'Geteilt durch 2 fehlt.' },
    { ask: 1, v: (RHO_L * p.v ** 2) / 2, msg: 'Die Geschwindigkeit steht in der dritten Potenz.' },
    { ask: 2, v: rotorD(p.P * 1000, p.eta / 100, p.v) / 2, msg: 'Das ist der Radius. Gefragt ist der Durchmesser.' },
    { ask: 2, v: rotorD(p.P * 1000, 1, p.v), msg: 'Du hast mit P_2 gerechnet. Der Rotor muss P_1 einfangen.' },
  ],
  tipps: () => ['η = P_2 : P_1 nach P_1 umstellen. Danach in W rechnen.', 'Leistung pro m²: Setze A = 1 m² in die Formel ein.', 'A = P_1 : (Leistung pro m²). Dann aus A = π · d² : 4 den Durchmesser: d = √(4 · A : π).'],
  loesung: (p) => { const P1 = p.P / (p.eta / 100), q = (RHO_L * p.v ** 3) / 2, A = (P1 * 1000) / q; return [
    `a) ${eq(`${w('P_1')} = ${w('P_2')} : η = ${p.P} kW : ${fmt(p.eta / 100)} = ${w(fmt(P1, 0) + ' kW')}`)}`,
    `b) ${eq(`${w('P_1')} : A = ρ · v³ : 2 = 1,23 kg/m³ · (${fmt(p.v)} m/s)³ : 2 = ${w(fmt(q, 1) + ' W/m²')}`)}`,
    `c) ${eq(`A = ${fmt(P1 * 1000, 0)} W : ${fmt(q, 1)} W/m² = ${fmt(A, 0)} m²`)} &nbsp; ${eq(`${l('d')} = √(4 · A : π) = √(4 · ${fmt(A, 0)} m² : π) = ${l(fmt(Math.sqrt((4 * A) / Math.PI), 1) + ' m')}`)}`,
    'Merke: Bei schwachem Wind braucht es einen sehr grossen Rotor. Halbe Windgeschwindigkeit heisst nur noch ein Achtel der Leistung.',
  ]; },
  loesungsbild: (p) => B.windrad({ d: `d = ${fmt(rotorD(p.P * 1000, p.eta / 100, p.v), 1)} m`, zeilen: [`P_2 = ${p.P} kW`, `v = ${fmt(p.v)} m/s`, `η = ${p.eta} %`] }),
});

// ---------- p60: Photovoltaik ----------
const P60 = task({
  id: 'p60', karte: 'wirkungsgrad', stufe: 2, familie: 'kette', title: 'Solarmodul: Vom Datenblatt zum Strom', src: AP + '213/13–14 und 213/17',
  gen: erst({ Wp: 150, A: 0.888, U: 18.5, E: 850, S: 600 }, () => { const [Wp, A, U] = pick([[195, 1.31, 37], [400, 1.95, 31], [430, 2, 33], [100, 0.65, 17.2]] as number[][]); return { Wp, A, U, E: pick([600, 700, 800]), S: pick([1000, 1500, 2000]) }; }),
  text: (p) => `Ein Solarmodul hat dieses Datenblatt:<table class="tabelle"><tr><th>Angabe</th><th>Wert</th></tr><tr><td>Nennleistung bei E = 1000 W/m²</td><td>${p.Wp} W</td></tr><tr><td>Fläche A</td><td>${fmt(p.A, 3)} m²</td></tr><tr><td>Spannung U bei Betrieb</td><td>${fmt(p.U)} V</td></tr></table>`
    + `E ist die Bestrahlungsstärke. Sie sagt, wie viel Leistung die Sonne pro m² bringt: ${eq(`${w('P_1')} = E · A`)}. a) Wie gross ist der Wirkungsgrad? b) Heute sind es nur ${w(`E = ${p.E} W/m²`)}. Wie viel Leistung gibt das Modul ab, wenn η gleich bleibt? c) Welcher Strom fliesst dann, wenn die Spannung gleich bleibt? d) Man will bei diesem Wetter mindestens ${p.S} W. Wie viele Module braucht es?`,
  asks: (p) => { const P = (p.Wp * p.E) / 1000; return [
    { k: 'a) η', unit: '%', v: (p.Wp / (1000 * p.A)) * 100, d: 1 },
    { k: 'b) P_2', unit: 'W', v: P, d: 1 },
    { k: 'c) I', unit: 'A', v: P / p.U, d: 2 },
    { k: 'd) Anzahl Module', unit: '', v: Math.ceil(p.S / P), d: 0, tol: 0.001 },
  ]; },
  fehler: (p) => { const P = (p.Wp * p.E) / 1000; return [
    { ask: 0, v: p.Wp / (1000 * p.A), msg: 'Das ist η als Zahl. Gefragt ist Prozent: mal 100.' },
    { ask: 0, v: p.Wp / 10, msg: 'Die Fläche fehlt. Zugeführt wird P_1 = E · A.' },
    { ask: 1, v: p.E * p.A, msg: 'Das ist die Leistung der Sonne auf das Modul. Noch mal η.' },
    { ask: 1, v: p.Wp, msg: 'Die Nennleistung gilt nur bei 1000 W/m². Heute scheint die Sonne schwächer.' },
    { ask: 2, v: p.Wp / p.U, msg: 'Nimm die Leistung aus b), nicht die Nennleistung.' },
    { ask: 3, v: p.S / P, msg: 'Es gibt nur ganze Module. Aufrunden.' },
    { ask: 3, v: Math.floor(p.S / P), msg: 'Abgerundet reicht die Leistung nicht. Aufrunden.' },
    { ask: 3, v: Math.ceil(p.S / p.Wp), msg: 'So viele reichen nur bei voller Sonne. Rechne mit der Leistung aus b).' },
  ]; },
  tipps: () => ['η = P_2 : P_1. P_1 bringt die Sonne: E · A mit E = 1000 W/m² aus dem Datenblatt.', 'b) Bei gleichem η ändert sich P_2 gleich stark wie E.', 'c) P = U · I nach I umstellen. d) Teilen und auf ganze Module aufrunden.'],
  loesung: (p) => { const P = (p.Wp * p.E) / 1000; return [
    `a) ${eq(`${w('P_1')} = E · A = 1000 W/m² · ${fmt(p.A, 3)} m² = ${fmt(1000 * p.A)} W`)} &nbsp; ${eq(`η = ${w('P_2')} : ${w('P_1')} = ${p.Wp} W : ${fmt(1000 * p.A)} W = ${fmt(p.Wp / (1000 * p.A), 3)} = ${fmt((p.Wp / (10 * p.A)), 1)} %`)}`,
    `b) ${eq(`${w('P_2')} = ${p.Wp} W · ${p.E} : 1000 = ${w(fmt(P, 1) + ' W')}`)}`,
    `c) ${eq(`I = ${w('P')} : U = ${fmt(P, 1)} W : ${fmt(p.U)} V = ${fmt(P / p.U, 2)} A`)}`,
    `d) ${eq(`${p.S} W : ${fmt(P, 1)} W = ${fmt(p.S / P, 2)}`)}, also <b>${Math.ceil(p.S / P)} Module</b>.`,
    'Merke: Die Leistung auf dem Datenblatt gibt es nur bei voller Sonne (1000 W/m²). Bei Wolken ist es viel weniger.',
  ]; },
});

// ---------- p61: Reicht der Bach? ----------
export const bachM = (P: number, h: number, eta: number) => P / (eta * g * h);
const P61 = task({
  id: 'p61', karte: 'wirkungsgrad', stufe: 2, familie: 'umgekehrt', title: 'Reicht der Bach für die Alphütte? (ohne Bild)', src: AP + '212/5 und 212/6',
  gen: erst({ P: 500, m: 5, h: 30, eta: 50, o: ord(2) }, () => ({ P: pick([600, 800, 1000]), m: pick([4, 5, 6]), h: pick([18, 25, 35]), eta: pick([50, 55, 60]), o: ord(2) })),
  text: (p) => `Ohne Bild: Mach eine Skizze. Eine Alphütte braucht ${w(p.P + ' W')} elektrische Leistung. Ein Bach neben der Hütte führt im trockenen Sommer noch ${p.m} l Wasser pro Sekunde. Das Wasser fällt in einem Rohr ${l(p.h + ' m')} tief auf eine kleine Turbine mit Generator. Beide zusammen haben η = ${p.eta} %. g = 9,81 m/s², 1 l Wasser = 1 kg.<br>a) Wie viel Wasser pro Sekunde braucht es mindestens? b) Reicht der Bach? c) Man nimmt das ganze Wasser des Baches. Welche Fallhöhe wäre dann mindestens nötig?`,
  asks: (p) => { const mi = bachM(p.P, p.h, p.eta / 100), ja = mi < p.m; return [
    { k: 'a) m : t', unit: 'kg/s', v: mi },
    W('b) Der Bach', p.o[0], ja ? 'reicht aus' : 'reicht nicht aus', [[ja ? 'reicht nicht aus' : 'reicht aus', `Vergleiche dein Resultat aus a) mit ${p.m} kg/s.`]]),
    { k: 'c) h', unit: 'm', v: p.P / ((p.eta / 100) * g * p.m), d: 1 },
  ]; },
  fehler: (p) => [
    { ask: 0, v: p.P / (g * p.h), msg: 'Der Wirkungsgrad fehlt. Das Wasser muss mehr liefern, als die Hütte braucht.' },
    { ask: 0, v: (p.P * p.eta) / 100 / (g * p.h), msg: 'Verkehrt herum: P_1 = P_2 : η. Das Wasser muss mehr liefern, als die Hütte braucht.' },
    { ask: 0, v: p.P / ((p.eta / 100) * p.h), msg: 'g fehlt. Hubleistung ist m · g · h : t.' },
    { ask: 2, v: p.P / (g * p.m), msg: 'Der Wirkungsgrad fehlt: P_1 = P_2 : η.' },
  ],
  tipps: () => ['Rechne rückwärts: Was die Hütte braucht, ist P_2. Das Wasser muss P_1 = P_2 : η liefern.', 'P_1 = m · g · h : t. Stelle nach m : t um.', 'c) Gleiche Formel, jetzt nach h umgestellt.'],
  loesung: (p) => { const P1 = p.P / (p.eta / 100), mi = P1 / (g * p.h), h = P1 / (g * p.m); return [
    `Zugeführt: ${eq(`${w('P_1')} = ${w('P_2')} : η = ${p.P} W : ${fmt(p.eta / 100)} = ${w(fmt(P1) + ' W')}`)}`,
    `a) ${eq(`m : t = ${w('P_1')} : (g · ${l('h')}) = ${fmt(P1)} W : (9,81 m/s² · ${p.h} m) = ${fmt(mi, 2)} kg/s`)}`,
    `b) Der Bach bringt ${p.m} kg/s. Das <b>${mi < p.m ? 'reicht aus' : 'reicht nicht aus'}</b>.`,
    `c) ${eq(`${l('h')} = ${w('P_1')} : (g · m : t) = ${fmt(P1)} W : (9,81 m/s² · ${p.m} kg/s) = ${l(fmt(h, 1) + ' m')}`)}`,
    `Kontrolle: Der ganze Bach gibt bei ${p.h} m ${eq(`${w('P_2')} = ${fmt(p.eta / 100)} · ${p.m} kg/s · 9,81 m/s² · ${p.h} m = ${fmt((p.eta / 100) * p.m * g * p.h, 0)} W`)}`,
  ]; },
  loesungsbild: (p) => B.bachturbine({ h: `h = ${p.h} m`, m: `Bach: ${p.m} kg/s`, P: `P_2 = ${p.P} W` }),
});

export const AUFGABEN_ERNEUERBAR: Task[] = sauber([P58, P59, P60, P61] as Task[]);
