// Pumpspeicher-Zyklus: p53 (vorwärts, mit Bild) und p54 (umgekehrt, nur Text). Paket S6, 22.12.2026.
// Aufgabenlogik nach Arbeitsbuch Physik 48/13 und 48/14 (Wirkungsgrade 0,8 / 0,96 / 0,9 aus Bild 49/1 = Buchwerte).
// Begriffe nach Tabellenbuch Metall S. 37, Dichte Wasser 1,00 kg/dm³ nach Tabellenbuch S. 125.
// Bildreferenz: K0491 (Fallhöhe zwischen zwei Wasserspiegeln), K0496 (Turbine – Getriebe – Generator). Eigenes Motiv.
import { C, blatt, el, gross, line, massV, ref, txt } from '../../../core/draw/svg';
import { task, type Task } from '../../../core/types';
import { eq, l, v as w } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { sauber } from '../../maschinen/hilfe';

const g = 9.81;
/** Dichte Wasser in kg/m³ (Tabellenbuch S. 125: 1,00 kg/dm³). */
const RHO = 1000;
const J = 3.6e6; // 1 kWh = 3,6 MJ = 3 600 000 J
const e2 = (x: number) => fmt(x, 2);
const e3 = (x: number) => fmt(x, 3);

// ---------- Bild ----------
interface Bild { h: string; eta: [string, string, string]; nacht: [string, string]; tag: [string, string]; wasser: string[] }
/** Schnitt durch das Gelände: Oberbecken mit Mauer, Druckleitung, Maschinensatz, Unterbecken, Netz. Orange Pfeile = Energiefluss. */
function zyklus(o: Bild) {
  const s = blatt(410, 'Pumpspeicherwerk: Nacht und Tag'), yO = 66, yU = 352, W = '#8ec5ee', ROHR = '#5aa0d8';
  // Gelände mit Oberbecken und Unterbecken
  s.append(el('path', { d: 'M62,398 L62,54 L84,54 L96,112 L176,112 L196,112 L236,322 L640,322 L640,398 Z', fill: '#e2d8c3', stroke: '#7a6a4a', 'stroke-width': 1.2 }));
  s.append(el('path', { d: `M86.5,${yO} L96,112 L176,112 L176,${yO} Z`, fill: W, stroke: C.STAHLRAND }));
  s.append(el('path', { d: 'M176,112 L176,52 L186,52 L204,112 Z', fill: '#b9bdc4', stroke: '#555', 'stroke-width': 1.4 }));
  s.append(el('rect', { x: 236, y: yU, width: 144, height: 34, fill: W, stroke: C.STAHLRAND }));
  // Druckleitung vom Oberbecken zur Maschine, Rohr zum Unterbecken
  const rohr = (d: string) => {
    s.append(el('path', { d, fill: 'none', stroke: C.STAHLRAND, 'stroke-width': 13, 'stroke-linejoin': 'round' }));
    s.append(el('path', { d, fill: 'none', stroke: ROHR, 'stroke-width': 9, 'stroke-linejoin': 'round' }));
  };
  rohr('M170,102 L208,102 L236,262 L262,262');
  rohr('M300,306 L300,356');
  // Maschinensatz auf einer Welle
  line(s, 340, 262, 500, 262, { stroke: C.STAHLRAND, 'stroke-width': 9 });
  const masch = (x: number, zeilen: string[]) => {
    s.append(el('rect', { x, y: 216, width: 100, height: 92, rx: 8, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
    zeilen.forEach((z, i) => txt(s, x + 50, 241 + i * 28, z, { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': i ? 400 : 600 }));
  };
  masch(252, ['Turbine', '(Pumpe)', o.eta[0]]);
  masch(372, ['Getriebe', '', o.eta[1]]);
  masch(492, ['Generator', '(Motor)', o.eta[2]]);
  // Netz: Mast
  const M = { stroke: '#444', 'stroke-width': 2 };
  line(s, 610, 322, 619, 190, M); line(s, 628, 322, 619, 190, M);
  line(s, 601, 212, 637, 212, M); line(s, 604, 232, 634, 232, M);
  line(s, 612.5, 285, 623.5, 260, M); line(s, 625.5, 285, 614.7, 260, M);
  line(s, 592, 240, 604, 232, { stroke: '#444', 'stroke-width': 1.5 });
  // Energiefluss
  const pfeil = (y: number, x1: number, x2: number, z: [string, string]) => {
    txt(s, 280, y - 14, z[0], { 'font-size': 19, 'font-weight': 600 });
    line(s, x1, y, x2, y, { stroke: C.V, 'stroke-width': 5, 'marker-end': ref(s, 'V') });
    txt(s, 280, y + 28, z[1], { 'font-size': 19, 'font-weight': 600, fill: C.V });
  };
  pfeil(48, 612, 284, o.nacht);
  pfeil(134, 280, 608, o.tag);
  // Wasser im Oberbecken, Fallhöhe zwischen den Wasserspiegeln
  o.wasser.forEach((z, i) => txt(s, 72, 24 + i * 22, z, { 'font-size': 18, 'font-weight': 600, fill: i ? C.L : C.V }));
  txt(s, 74, 142, 'Oberbecken', { 'font-size': 18 });
  txt(s, 392, 376, 'Unterbecken', { 'font-size': 18 });
  massV(s, yO, yU, 36, o.h, 60);
  line(s, 60, yO, 86, yO);
  line(s, 60, yU, 236, yU);
  return gross(s, 18); // auch die Masszahl h am Handy lesbar
}

// ---------- p53: ganzer Zyklus (rot) ----------
type P53 = { P: number; tP: number; tT: number; h: number; e1: number; e2: number; e3: number };
const r53 = (p: P53) => {
  const k = p.e1 * p.e2 * p.e3, W1 = p.P * p.tP, WB = W1 * k, V = (WB * J) / (RHO * g * p.h), W2 = WB * k;
  return { k, W1, WB, V, W2, PG: W2 / p.tT, eta: W2 / W1 };
};
const bild53 = (p: P53, r?: ReturnType<typeof r53>) => zyklus({
  h: `h = ${p.h} m`, eta: [`η_1 = ${e2(p.e1)}`, `η_2 = ${e2(p.e2)}`, `η_3 = ${e2(p.e3)}`],
  nacht: [`Nacht: ${p.tP} h pumpen`, `${p.P} kW aus dem Netz`],
  tag: [`Tag: ${p.tT} h Turbine`, r ? `${fmt(r.PG, 0)} kW ins Netz` : 'P_G = ? ins Netz'],
  wasser: r ? [`W_B = ${fmt(r.WB, 0)} kWh`] : ['W_B = ?'],
});
const P53: Task = task<P53>({
  id: 'p53', karte: 'kette', stufe: 3, familie: 'kette', knobel: true, title: 'Pumpspeicherwerk: Nacht und Tag', src: 'nach Arbeitsbuch Physik 48/14 (Buchwerte beim ersten Mal)',
  gen: erst<P53>({ P: 500, tP: 8, tT: 4, h: 60, e1: 0.8, e2: 0.96, e3: 0.9 }, () => ({
    P: pick([300, 400, 600, 800]), tP: pick([6, 7, 8]), tT: pick([3, 4, 5]), h: pick([45, 80, 120, 150]),
    e1: pick([0.8, 0.85, 0.88]), e2: pick([0.96, 0.97, 0.98]), e3: pick([0.9, 0.93, 0.95]),
  })),
  draw: (p) => bild53(p),
  text: (p) => `Ein Pumpspeicherwerk braucht für beide Richtungen dieselben Maschinen. In der Nacht läuft der Generator als Motor und die Turbine als Pumpe. Der Motor nimmt dann ${p.tP} h lang ${w('P = ' + p.P + ' kW')} aus dem Netz auf. Am Tag fliesst das ganze Wasser in ${p.tT} h durch die Turbine zurück. ` +
    'Annahme: Die Wirkungsgrade im Bild gelten in beide Richtungen, in der Leitung geht nichts verloren. ' +
    `a) Welche Energie ${w('W_B')} steckt am Morgen im hochgepumpten Wasser? b) Welches Volumen V hat dieses Wasser? c) Welche elektrische Energie ${w('W_2')} gibt der Generator am Tag ab? d) Wie gross ist dabei seine Leistung ${w('P_G')}? e) Wie gross ist der Wirkungsgrad η des ganzen Zyklus? (Wasser: ρ = 1,00 kg/dm³ nach Tabellenbuch, g = 9,81 m/s²)`,
  asks: (p) => {
    const r = r53(p);
    return [
      { k: 'a) W_B', unit: 'kWh', v: r.WB, d: 0 },
      { k: 'b) V', unit: 'm³', v: r.V, d: 0 },
      { k: 'c) W_2', unit: 'kWh', v: r.W2, d: 0 },
      { k: 'd) P_G', unit: 'kW', v: r.PG, d: 0 },
      { k: 'e) η', unit: '', v: r.eta, d: 3 },
    ];
  },
  fehler: (p) => {
    const r = r53(p);
    return [
      { ask: 0, v: r.W1 / r.k, msg: 'Du hast durch η geteilt. Im Wasser kommt weniger an, als der Motor aufnimmt: W_B = W_1 · η.' },
      { ask: 0, v: r.W1, msg: 'Das ist die Energie aus dem Netz. Motor, Getriebe und Pumpe haben Verluste: noch mal η_1 · η_2 · η_3.' },
      { ask: 1, v: (r.WB * 1000) / (RHO * g * p.h), msg: 'Du hast mit Wh statt mit J gerechnet. 1 kWh = 3 600 000 J.' },
      { ask: 1, v: r.V * RHO, msg: 'Das ist die Masse in kg. 1 m³ Wasser hat 1000 kg.' },
      { ask: 1, v: r.V * g, msg: 'Du hast g vergessen. Es gilt W_B = m · g · h.' },
      { ask: 2, v: r.WB / r.k, msg: 'Du hast durch η geteilt. Auch am Tag geht Energie verloren: W_2 = W_B · η.' },
      { ask: 2, v: r.WB, msg: 'Das ist die Energie im Wasser. Turbine, Getriebe und Generator haben am Tag nochmals Verluste.' },
      { ask: 3, v: r.W2 / p.tP, msg: `Du hast mit der Pumpzeit gerechnet. Die Turbine läuft nur ${p.tT} h.` },
      { ask: 3, v: r.W2 * p.tT, msg: 'Leistung ist Energie durch Zeit: P_G = W_2 : t (teilen).' },
      { ask: 4, v: r.k, msg: 'Das ist nur ein Weg. Die Energie geht zweimal durch die Maschinen: hinauf und hinunter.' },
      { ask: 4, v: 2 * r.k, msg: 'Wirkungsgrade nie addieren, η ist immer kleiner als 1. Hinauf und hinunter multiplizieren.' },
    ];
  },
  tipps: () => [
    'Folge der Energie: Netz → Motor → Getriebe → Pumpe → Wasser → Turbine → Getriebe → Generator → Netz. In jeder Maschine geht etwas verloren.',
    'Für einen Weg gilt η_W = η_1 · η_2 · η_3. a) W_B = P · t · η_W. b) W_B in J umrechnen, dann V = W_B : (ρ · g · h).',
    'c) W_2 = W_B · η_W. d) P_G = W_2 : Turbinenzeit. e) η = W_2 : W_1, mit W_1 = P · t aus der Nacht.',
  ],
  loesung: (p) => {
    const r = r53(p);
    return [
      `Formel ohne Zahlen: ${eq(w('W_B') + ' = ' + w('P') + ' · t · η_W')}, ${eq('V = ' + w('W_B') + ' : (ρ · g · ' + l('h') + ')')}, ${eq('η = ' + w('W_2') + ' : ' + w('W_1'))}`,
      `Wirkungsgrad für einen Weg: ${eq(`η_W = ${e2(p.e1)} · ${e2(p.e2)} · ${e2(p.e3)} = ${e3(r.k)}`)}`,
      `a) ${eq(`${w('W_1')} = ${p.P} kW · ${p.tP} h = ${fmt(r.W1, 0)} kWh`)}, ${eq(`${w('W_B')} = ${fmt(r.W1, 0)} kWh · ${e3(r.k)} = ${fmt(r.WB, 0)} kWh`)}`,
      `b) ${eq(`${w('W_B')} = ${fmt(r.WB, 0)} kWh · 3,6 MJ/kWh = ${fmt(r.WB * 3.6, 0)} MJ`)}, ${eq(`V = ${fmt(r.WB * 3.6, 0)} · 10⁶ J : (1000 kg/m³ · 9,81 m/s² · ${l(p.h + ' m')}) = ${fmt(r.V, 0)} m³`)}`,
      `c) ${eq(`${w('W_2')} = ${fmt(r.WB, 0)} kWh · ${e3(r.k)} = ${fmt(r.W2, 0)} kWh`)}`,
      `d) ${eq(`${w('P_G')} = ${fmt(r.W2, 0)} kWh : ${p.tT} h = ${fmt(r.PG, 0)} kW`)}`,
      `e) ${eq(`η = ${fmt(r.W2, 0)} kWh : ${fmt(r.W1, 0)} kWh = ${e3(r.eta)}`)}. Kontrolle: ${eq(`η = ${e3(r.k)} · ${e3(r.k)} = ${e3(r.k * r.k)}`)}`,
      'Die Fallhöhe braucht es nur für das Volumen. Für die Energie zählen nur die Wirkungsgrade.',
    ];
  },
  loesungsbild: (p) => bild53(p, r53(p)),
});

// ---------- p54: umgekehrt, vom Verbrauch zurück zum Solarstrom ----------
type P54 = { W: number; h: number; eT: number; eP: number };
const r54 = (p: P54) => {
  const W2 = p.W * 3.6, WB = W2 / p.eT, V = (WB * 1e6) / (RHO * g * p.h), Wzu = WB / p.eP, W1 = Wzu / 3.6;
  return { W2, WB, V, Wzu, W1 };
};
const P54: Task = task<P54>({
  id: 'p54', karte: 'kette', stufe: 3, familie: 'umgekehrt', title: 'Alpkäserei: Strom im Weiher speichern', src: 'umgekehrt gefragt, Idee nach Arbeitsbuch Physik 48/13 (eigene Werte)',
  gen: () => ({ W: pick([18, 24, 30, 36, 45]), h: pick([65, 90, 110, 140]), eT: pick([0.68, 0.7, 0.72, 0.75]), eP: pick([0.6, 0.62, 0.65]) }),
  text: (p) => `Eine Alpkäserei hat kein Stromnetz. Am Tag pumpt Solarstrom Wasser in einen Weiher. Er liegt ${l('h = ' + p.h + ' m')} über dem Maschinenraum. Am Abend treibt dieses Wasser eine kleine Turbine mit Generator an. Die Käserei braucht jeden Abend ${w(p.W + ' kWh')} Strom. ` +
    `Annahmen: Turbine und Generator haben zusammen η_T = ${e2(p.eT)}, Motor und Pumpe zusammen η_P = ${e2(p.eP)}. Rechne vom Verbrauch rückwärts. ` +
    'a) Wie viele MJ Strom braucht die Käserei pro Abend? b) Wie viele MJ muss das Wasser im Weiher dafür liefern? c) Wie viele m³ Wasser sind das? d) Wie viele kWh Solarstrom braucht die Pumpe, um dieses Wasser hochzupumpen? (Dichte von Wasser aus dem Tabellenbuch, g = 9,81 m/s²)',
  asks: (p) => {
    const r = r54(p);
    return [
      { k: 'a) W_2', unit: 'MJ', v: r.W2, d: 1 },
      { k: 'b) W_B', unit: 'MJ', v: r.WB, d: 1 },
      { k: 'c) V', unit: 'm³', v: r.V, d: 0 },
      { k: 'd) W_1', unit: 'kWh', v: r.W1, d: 1 },
    ];
  },
  fehler: (p) => {
    const r = r54(p);
    return [
      { ask: 0, v: p.W / 3.6, msg: 'Falsche Richtung: 1 kWh = 3,6 MJ. Von kWh nach MJ mal 3,6 rechnen.' },
      { ask: 0, v: r.W2 * 1e6, msg: 'Das sind J. Gefragt sind MJ: durch 1 000 000 teilen.' },
      { ask: 1, v: r.W2 * p.eT, msg: 'Du hast mit η multipliziert. Das Wasser muss mehr liefern, als die Käserei braucht: W_B = W_2 : η_T.' },
      { ask: 1, v: r.WB / 3.6, msg: 'Das sind kWh. Gefragt sind MJ: 1 kWh = 3,6 MJ.' },
      { ask: 2, v: r.V / 3.6, msg: 'Du hast kWh wie MJ eingesetzt. Zuerst umrechnen: 1 kWh = 3,6 MJ.' },
      { ask: 2, v: r.V * p.eT, msg: 'Du hast den Verlust der Turbine vergessen. Rechne mit W_B aus b), nicht mit W_2.' },
      { ask: 2, v: r.V * p.eT * p.eT, msg: 'In b) hast du mit η multipliziert statt geteilt. Darum ist es zu wenig Wasser.' },
      { ask: 2, v: r.V * g, msg: 'Du hast g vergessen. Es gilt W_B = m · g · h.' },
      { ask: 2, v: r.V * RHO, msg: 'Das ist die Masse in kg. 1 m³ Wasser hat 1000 kg.' },
      { ask: 3, v: (r.WB * p.eP) / 3.6, msg: 'Du hast mit η multipliziert. Die Pumpe braucht mehr, als im Wasser ankommt: W_1 = W_B : η_P.' },
      { ask: 3, v: r.Wzu, msg: 'Das sind MJ. Für kWh durch 3,6 teilen.' },
      { ask: 3, v: p.W / p.eP, msg: 'Du hast den Verlust von Turbine und Generator vergessen. Rechne mit W_B aus b).' },
    ];
  },
  tipps: () => [
    'Rückwärts gegen den Energiefluss: Strom am Abend ← Wasser im Weiher ← Solarstrom. Bei jedem Schritt zurück wird die Energie grösser.',
    'Zurück heisst teilen: W_B = W_2 : η_T. Umrechnen: 1 kWh = 3,6 MJ.',
    'V = W_B : (ρ · g · h), W_B in J. Dann W_1 = W_B : η_P und MJ : 3,6 = kWh.',
  ],
  loesung: (p) => {
    const r = r54(p);
    return [
      `Formel ohne Zahlen: ${eq(w('W_B') + ' = ' + w('W_2') + ' : η_T')}, ${eq('V = ' + w('W_B') + ' : (ρ · g · ' + l('h') + ')')}, ${eq(w('W_1') + ' = ' + w('W_B') + ' : η_P')}`,
      `a) ${eq(`${w('W_2')} = ${p.W} kWh · 3,6 MJ/kWh = ${fmt(r.W2, 1)} MJ`)}`,
      `b) ${eq(`${w('W_B')} = ${fmt(r.W2, 1)} MJ : ${e2(p.eT)} = ${fmt(r.WB, 1)} MJ`)}`,
      `c) Wasser nach Tabellenbuch: ρ = 1,00 kg/dm³ = 1000 kg/m³. ${eq(`V = ${fmt(r.WB, 1)} · 10⁶ J : (1000 kg/m³ · 9,81 m/s² · ${l(p.h + ' m')}) = ${fmt(r.V, 0)} m³`)}`,
      `d) ${eq(`${w('W_1')} = ${fmt(r.WB, 1)} MJ : ${e2(p.eP)} = ${fmt(r.Wzu, 1)} MJ`)}, ${eq(`${fmt(r.Wzu, 1)} MJ : 3,6 MJ/kWh = ${fmt(r.W1, 1)} kWh`)}`,
      `Kontrolle vorwärts: ${eq(`${fmt(r.W1, 1)} kWh · ${e2(p.eP)} · ${e2(p.eT)} = ${fmt(r.W1 * p.eP * p.eT, 1)} kWh`)}. Das ist genau der Verbrauch am Abend.`,
    ];
  },
});

export const AUFGABEN_PUMPSPEICHER: Task[] = sauber([P53, P54]);
