// Aufgaben zum Kapitel Druck und Hydraulik: Druckarten, Schweredruck, Kolbenkraft, Presse, Volumenstrom, Leistung, Gase.
// Formelzeichen wie Tabellenbuch Metall S. 39–40, Aufgabentypen nach Rechenbuch Metall S. 95–106, 265, 291–292. Eigene Zahlenwerte.
import { task, type Task } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { buch, ord, RF, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';

const PI = Math.PI, g = 9.81;
const RB = 'nach Rechenbuch Metall, S. ', TB = 'nach Tabellenbuch Metall, S. ';
/** Zahl mit Einheit und geschütztem Leerzeichen */
const u = (x: number, e: string, d?: number) => `${fmt(x, d)} ${e}`;
/** Kreisfläche in der Einheit von d² */
const kreis = (d: number) => (PI * d * d) / 4;
const ring = (D: number, d: number) => kreis(D) - kreis(d);
const Z = (n: number) => ['', '', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht'][n] ?? String(n);
/** Normzylinder nach Rechenbuch S. 98 */
const NORM = [40, 50, 65, 80, 100, 125, 160, 200];
/** Rohrauswahl der Aufgabe dr19 (eigene Lagerliste) */
const ROHRE = [10, 12, 16, 20, 25, 32, 40];

/** Grössen der Zylinder: Kolben D, Stange d */
const ZYL = [{ D: 50, d: 28 }, { D: 63, d: 36 }, { D: 80, d: 45 }, { D: 100, d: 56 }];

const LISTE: Task[] = [
  // ---------- Druck und Druckarten ----------
  task({
    id: 'dr1', karte: 'druck', stufe: 1, familie: 'rechnen', title: 'Kolben drückt auf Öl', src: RB + '95',
    gen: buch({ F: 1200, A: 4 }, () => ({ F: pick([600, 900, 1500, 1800, 2400]), A: pick([2, 4, 5, 6, 8]) })),
    draw: (p) => B.stempel({ F: `F = ${p.F} N`, A: `A = ${p.A} cm²`, p: 'p = ?' }),
    text: (p) => `Ein Kolben drückt mit ${f('F = ' + u(p.F, 'N'))} auf eine Flüssigkeit. Die Kolbenfläche ist A = ${u(p.A, 'cm²')}. Wie gross ist der Druck? Gib ihn in zwei Einheiten an.`,
    asks: (p) => [{ k: 'a) p', unit: 'bar', v: p.F / p.A / 10 }, { k: 'b) p', unit: 'N/mm²', v: p.F / p.A / 100 }],
    fehler: (p) => [
      { ask: 0, v: p.F / p.A, msg: 'Das sind N/cm². 10 N/cm² sind 1 bar, also noch durch 10.' },
      { ask: 0, v: (p.F * p.A) / 10, msg: 'Du hast multipliziert. Druck ist Kraft durch Fläche.' },
      { ask: 1, v: p.F / p.A, msg: 'Das sind N/cm². 1 cm² sind 100 mm², also noch durch 100.' },
      { ask: 1, v: p.F / p.A / 10, msg: 'Das ist der Wert in bar. 10 bar sind 1 N/mm².' },
    ],
    tipps: () => ['Druck ist Kraft durch Fläche: p = F : A.', 'Rechne zuerst in N/cm². 10 N/cm² sind 1 bar.', 'Für N/mm² den Wert in bar durch 10 teilen.'],
    loesung: (p) => [
      eq(`${v('p')} = ${f('F')} : A`),
      `${eq(`${v('p')} = ${u(p.F, 'N')} : ${u(p.A, 'cm²')} = ${u(p.F / p.A, 'N/cm²')}`)}`,
      `a) 10 N/cm² = 1 bar: ${eq(v(`p = ${u(p.F / p.A / 10, 'bar')}`))}`,
      `b) 10 bar = 1 N/mm²: ${eq(v(`p = ${u(p.F / p.A / 100, 'N/mm²')}`))}`,
      'Der Druck wirkt überall in der Flüssigkeit gleich, auf den Boden und auf die Wände.',
    ],
  }),
  task({
    id: 'dr2', karte: 'druck', stufe: 1, familie: 'rechnen', title: 'Druckeinheiten umrechnen', src: RB + '95 und 97',
    gen: buch({ a: 63, b: 250000, c: 800, d: 120 }, () => ({ a: pick([16, 25, 40, 80, 160]), b: pick([50000, 120000, 400000, 630000]), c: pick([250, 400, 950, 1300, 2500]), d: pick([45, 60, 75, 90, 150]) })),
    draw: (p) => B.manometer(p.a, p.a <= 40 ? 50 : p.a <= 80 ? 100 : 200),
    text: (p) => `Das Manometer zeigt ${v(u(p.a, 'bar'))}. Rechne diesen Wert in N/mm² um. Rechne danach drei andere Drücke in bar um: ${v(u(p.b, 'Pa'))}, ${v(u(p.c, 'mbar'))} und ${v(u(p.d, 'N/cm²'))}.`,
    asks: (p) => [
      { k: `a) ${p.a} bar`, unit: 'N/mm²', v: p.a / 10 }, { k: `b) ${fmt(p.b)} Pa`, unit: 'bar', v: p.b / 1e5 },
      { k: `c) ${p.c} mbar`, unit: 'bar', v: p.c / 1000 }, { k: `d) ${p.d} N/cm²`, unit: 'bar', v: p.d / 10 },
    ],
    fehler: (p) => [
      { ask: 0, v: p.a * 10, msg: 'Falsche Richtung. 1 N/mm² ist viel: Es sind 10 bar.' },
      { ask: 0, v: p.a / 100, msg: '10 bar sind 1 N/mm². Du hast durch 100 statt durch 10 geteilt.' },
      { ask: 1, v: p.b / 1e4, msg: '1 bar sind 100 000 Pa. Du hast eine Null zu wenig.' },
      { ask: 2, v: p.c / 100, msg: '1 bar sind 1000 mbar. (100 Pa sind 1 mbar.)' },
      { ask: 3, v: p.d / 100, msg: '10 N/cm² sind 1 bar. Teile nur durch 10.' },
      { ask: 3, v: p.d, msg: '1 N/cm² ist nicht 1 bar, sondern 0,1 bar.' },
    ],
    tipps: () => ['Merke dir drei Sätze: 1 bar = 100 000 Pa, 1 bar = 10 N/cm², 10 bar = 1 N/mm².', 'Grosse Einheit, kleine Zahl. N/mm² ist die grösste dieser Einheiten.', 'a) durch 10, b) durch 100 000, c) durch 1000, d) durch 10.'],
    loesung: (p) => [
      `a) 10 bar = 1 N/mm²: ${eq(`${p.a} : 10 = ${v(u(p.a / 10, 'N/mm²'))}`)}`,
      `b) 1 bar = 10⁵ Pa: ${eq(`${fmt(p.b)} : 100'000 = ${v(u(p.b / 1e5, 'bar'))}`)}`,
      `c) 1 bar = 1000 mbar: ${eq(`${p.c} : 1000 = ${v(u(p.c / 1000, 'bar'))}`)}`,
      `d) 1 bar = 10 N/cm²: ${eq(`${p.d} : 10 = ${v(u(p.d / 10, 'bar'))}`)}`,
      'Dazu: 1 Pa = 1 N/m² und 1 mbar = 100 Pa = 1 hPa.',
    ],
  }),
  task({
    id: 'dr3', karte: 'druck', stufe: 1, familie: 'rechnen', title: 'Absoluter Druck und Überdruck', src: TB + '39, und Rechenbuch S. 95',
    gen: buch({ a: 2.4, b: 0.7, o: ord(3) }, () => ({ a: rng(1.6, 2.8, 0.2), b: pick([0.3, 0.4, 0.5, 0.6]), o: ord(3) })),
    draw: (p) => B.skala({ pabs: p.b, tabs: `p_abs = ${fmt(p.b)} bar`, te: 'p_e = ?' }),
    text: (p) => `Der Luftdruck ist ${v('p_amb = ' + u(1, 'bar'))}. a) Ein Reifen hat den Überdruck ${v('p_e = ' + u(p.a, 'bar'))}. Wie gross ist der absolute Druck? b) In einem Saugrohr ist der absolute Druck ${v('p_abs = ' + u(p.b, 'bar'))} (Bild). Wie gross ist der Überdruck? Achte auf das Vorzeichen.`,
    asks: (p) => [
      { k: 'a) p_abs im Reifen', unit: 'bar', v: p.a + 1 }, { k: 'b) p_e im Saugrohr', unit: 'bar', v: p.b - 1, neg: true },
      W('c) Ein Manometer am Reifen zeigt', p.o[0], 'den Überdruck', [['den absoluten Druck', 'Ohne Anschluss steht der Zeiger auf 0, obwohl Luftdruck herrscht. Er zeigt also nur, was über dem Luftdruck liegt.'], ['den Luftdruck', 'Den Luftdruck zeigt ein Barometer.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: p.a, msg: 'Das ist noch der Überdruck. Der Luftdruck kommt dazu.' },
      { ask: 0, v: p.a - 1, msg: 'Der absolute Druck ist grösser als der Überdruck. Zähle 1 bar dazu.' },
      { ask: 1, v: p.b + 1, msg: 'Du hast addiert. p_e = p_abs − p_amb.' },
    ],
    tipps: () => ['Der absolute Druck zählt ab dem Vakuum. Der Überdruck zählt ab dem Luftdruck.', 'p_e = p_abs − p_amb. Umgestellt: p_abs = p_e + p_amb.', 'Liegt p_abs unter dem Luftdruck, wird p_e negativ. Das heisst Unterdruck.'],
    loesung: (p) => [
      `Formel: ${eq(`${v('p_e')} = ${v('p_abs')} − ${v('p_amb')}`)}`,
      `a) ${eq(`${v('p_abs')} = ${v('p_e')} + ${v('p_amb')} = ${fmt(p.a)} bar + 1 bar = ${v(u(p.a + 1, 'bar'))}`)}`,
      `b) ${eq(`${v('p_e')} = ${fmt(p.b)} bar − 1 bar = ${v('−' + u(1 - p.b, 'bar'))}`)}. Das ist Unterdruck.`,
      'c) Manometer an Maschinen und Reifen zeigen den Überdruck.',
    ],
    loesungsbild: (p) => B.skala({ pabs: p.b, tabs: `p_abs = ${fmt(p.b)} bar`, te: `p_e = −${fmt(1 - p.b)} bar` }),
  }),
  task({
    id: 'dr4', karte: 'druck', stufe: 2, familie: 'fehler', title: 'Finde den Rechenfehler', src: 'Kreativ · Fehler finden',
    gen: () => ({ d: pick([20, 30, 40]), F: pick([2000, 3000, 5000]), w: pick([0, 1, 2]) }),
    draw: (p) => B.stempel({ F: `F = ${p.F} N`, A: `d = ${p.d} mm`, p: 'p = ?' }),
    text: (p) => {
      const A = p.w === 0 ? (PI * p.d) / 4 : kreis(p.d), q = p.w === 1 ? A / p.F : p.F / A, e = p.w === 2 ? q / 10 : q * 10;
      return `Jemand rechnet den Druck unter einem Kolben (${l('d = ' + u(p.d, 'mm'))}, ${f('F = ' + u(p.F, 'N'))}). Genau eine Zeile hat einen Fehler. Die anderen rechnen mit dem Wert davor richtig weiter.<br>Zeile 1: ${eq(`A = ${p.w === 0 ? 'π · d : 4' : 'π · d² : 4'} = ${u(A, 'mm²', 1)}`)}<br>Zeile 2: ${eq(`p = ${p.w === 1 ? 'A : F' : 'F : A'} = ${u(q, 'N/mm²', 3)}`)}<br>Zeile 3: ${eq(`p = ${u(e, 'bar', 3)}`)}`;
    },
    asks: (p) => {
      const why = ['Zeile 1 stimmt: Die Kreisfläche ist π · d² : 4.', 'Zeile 2 stimmt: Druck ist Kraft durch Fläche.', 'Zeile 3 stimmt: 1 N/mm² sind 10 bar, also mal 10.'];
      return [
        { kind: 'choice', k: 'a) Der Fehler ist in', opts: ['Zeile 1', 'Zeile 2', 'Zeile 3'], a: p.w, why: why.map((x, i) => (i === p.w ? undefined : x)) },
        { k: 'b) Richtiger Druck p', unit: 'bar', v: (10 * p.F) / kreis(p.d) },
      ];
    },
    fehler: (p) => [
      { ask: 1, v: p.F / kreis(p.d), msg: 'Das ist der Wert in N/mm². 1 N/mm² sind 10 bar.' },
      { ask: 1, v: p.F / kreis(p.d) / 10, msg: 'Falsche Richtung: 1 N/mm² sind 10 bar, also mal 10.' },
      { ask: 1, v: (40 * p.F) / (PI * p.d), msg: 'Der Durchmesser muss im Quadrat stehen: A = π · d² : 4.' },
    ],
    tipps: () => ['Prüfe Zeile für Zeile: Fläche, Druck, Einheit.', 'Schau auf die Einheit: mm² gibt es nur, wenn ein Mass im Quadrat steht.', 'A = π · d² : 4, dann p = F : A, dann 1 N/mm² = 10 bar.'],
    loesung: (p) => [
      ['Fehler in Zeile 1: Das Quadrat fehlt. Mit d allein kommt mm heraus, nicht mm².', 'Fehler in Zeile 2: Der Bruch steht auf dem Kopf. Druck ist Kraft durch Fläche.', 'Fehler in Zeile 3: 1 N/mm² sind 10 bar. Man muss mal 10 rechnen, nicht durch 10.'][p.w],
      `Richtig: ${eq(`A = π · ${l('d')}² : 4`)} &nbsp; ${eq(`${v('p')} = ${f('F')} : A`)}`,
      eq(`A = π · (${u(p.d, 'mm')})² : 4 = ${u(kreis(p.d), 'mm²', 1)}`),
      eq(`${v('p')} = ${u(p.F, 'N')} : ${u(kreis(p.d), 'mm²', 1)} = ${u(p.F / kreis(p.d), 'N/mm²')} = ${v(u((10 * p.F) / kreis(p.d), 'bar'))}`),
    ],
  }),
  task({
    id: 'dr5', karte: 'druck', stufe: 3, familie: 'kette', title: 'Vakuumsauger hält ein Blech', src: 'Kreativ · Unterdruck nutzen',
    gen: () => ({ d: pick([60, 80, 100, 120]), p: pick([0.5, 0.6, 0.7]) }),
    draw: (p) => B.sauger({ d: `d = ${p.d}`, p: `p_e = −${fmt(p.p)} bar` }),
    text: (p) => `Ein Sauger mit dem wirksamen Durchmesser ${l('d = ' + u(p.d, 'mm'))} hält ein Blech. Im Sauger ist ${v('p_e = −' + u(p.p, 'bar'))}. Der Luftdruck ist 1 bar. Wie gross darf die Masse des Blechs sein, wenn man mit zweifacher Sicherheit rechnet? (g = 9,81 m/s²)`,
    asks: (p) => { const F = p.p * 10 * kreis(p.d / 10); return [{ k: 'a) p_abs im Sauger', unit: 'bar', v: 1 - p.p }, { k: 'b) Haltekraft F', unit: 'N', v: F }, { k: 'c) Masse m', unit: 'kg', v: F / 2 / g }]; },
    fehler: (p) => { const F = p.p * 10 * kreis(p.d / 10); return [
      { ask: 0, v: 1 + p.p, msg: 'Der Überdruck ist negativ. Im Sauger ist weniger Druck als aussen.' },
      { ask: 1, v: F / 10, msg: '1 bar sind 10 N/cm². Der Faktor 10 fehlt.' },
      { ask: 1, v: (1 - p.p) * 10 * kreis(p.d / 10), msg: 'Es zählt der Unterschied zwischen aussen und innen, nicht der absolute Druck im Sauger.' },
      { ask: 1, v: 4 * F, msg: 'Die Kreisfläche ist π · d² : 4. Du hast nicht durch 4 geteilt (oder den Durchmesser als Radius genommen).' },
      { ask: 2, v: F / g, msg: 'Die Sicherheit 2 fehlt. Nutze nur die halbe Haltekraft.' },
      { ask: 2, v: F / 2, msg: 'Das ist noch eine Kraft in N. Für die Masse durch g teilen.' },
    ]; },
    tipps: () => ['Nicht der Sauger zieht. Der Luftdruck drückt das Blech von unten an.', 'Wirksam ist der Druckunterschied: F = |p_e| · A, mit 1 bar = 10 N/cm².', 'Zweifache Sicherheit: F_G = F : 2, dann m = F_G : g.'],
    loesung: (p) => { const A = kreis(p.d / 10), F = p.p * 10 * A; return [
      `Formeln: ${eq(`${f('F')} = ${v('p')} · A`)} &nbsp; ${eq('m = ' + f('F_G') + ' : g')}`,
      `a) ${eq(`${v('p_abs')} = ${v('p_amb')} + ${v('p_e')} = 1 bar − ${fmt(p.p)} bar = ${v(u(1 - p.p, 'bar'))}`)}`,
      `b) ${eq(`A = π · (${u(p.d / 10, 'cm')})² : 4 = ${u(A, 'cm²', 1)}`)}. Druckunterschied ${fmt(p.p)} bar = ${u(p.p * 10, 'N/cm²')}.`,
      eq(`${f('F')} = ${u(p.p * 10, 'N/cm²')} · ${u(A, 'cm²', 1)} = ${f(u(F, 'N'))}`),
      `c) ${eq(`${f('F_G')} = ${f('F')} : 2 = ${u(F / 2, 'N')}`)} &nbsp; ${eq(`m = ${u(F / 2, 'N')} : 9,81 m/s² = ${u(F / 2 / g, 'kg')}`)}`,
    ]; },
  }),

  // ---------- Schweredruck und Auftrieb ----------
  task({
    id: 'dr6', karte: 'schwere', stufe: 1, familie: 'rechnen', title: 'Schweredruck im Wassertank', src: TB + '39',
    gen: buch({ h: 6, q: 0.4 }, () => ({ h: pick([2, 3, 4, 5, 8]), q: pick([0.15, 0.25, 0.35, 0.7]) })),
    draw: (p) => B.tank({ h: `h = ${p.h} m`, p: 'p_e = ?', zeiger: p.h / 10 }),
    text: (p) => `Ein offener Tank ist ${l('h = ' + u(p.h, 'm'))} hoch mit Wasser gefüllt (ρ = 1000 kg/m³, g = 9,81 m/s²). a) Welchen Überdruck zeigt das Manometer unten? b) Später zeigt es ${v(u(p.q, 'bar'))}. Wie hoch steht das Wasser dann?`,
    asks: (p) => [{ k: 'a) p_e', unit: 'bar', v: (g * 1000 * p.h) / 1e5, d: 3 }, { k: 'b) h', unit: 'm', v: (p.q * 1e5) / (g * 1000) }],
    fehler: (p) => [
      { ask: 0, v: g * 1000 * p.h, msg: 'Das sind Pa (N/m²). Für bar noch durch 100 000.' },
      { ask: 0, v: (g * 1000 * p.h) / 1e5 + 1, msg: 'Das ist der absolute Druck. Das Manometer zeigt nur den Überdruck.' },
      { ask: 0, v: p.h / 100, msg: 'Du hast g vergessen: p_e = g · ρ · h.' },
      { ask: 1, v: (p.q * 1e5) / 1000, msg: 'Du hast g vergessen: h = p_e : (g · ρ).' },
      { ask: 1, v: ((p.q + 1) * 1e5) / (g * 1000), msg: 'Der Luftdruck gehört nicht dazu. Das Manometer zeigt schon den Überdruck.' },
    ],
    tipps: () => ['Das Wasser drückt mit seinem eigenen Gewicht. Je tiefer, desto grösser der Druck.', 'p_e = g · ρ · h. Mit kg, m und s kommt Pa heraus. 1 bar = 100 000 Pa.', 'Für b) umstellen: h = p_e : (g · ρ). Zuerst bar in Pa umrechnen.'],
    loesung: (p) => { const x = g * 1000 * p.h; return [
      `Formel: ${eq(`${v('p_e')} = g · ρ · ${l('h')}`)}`,
      `a) ${eq(`${v('p_e')} = 9,81 m/s² · 1000 kg/m³ · ${u(p.h, 'm')} = ${u(x, 'Pa')} = ${v(u(x / 1e5, 'bar', 3))}`)}`,
      `b) ${eq(`${l('h')} = ${v('p_e')} : (g · ρ) = ${fmt(p.q * 1e5)} Pa : 9810 N/m³ = ${l(u((p.q * 1e5) / 9810, 'm'))}`)}`,
      'Faustregel: 10 m Wasser geben rund 1 bar.',
    ]; },
  }),
  task({
    id: 'dr7', karte: 'schwere', stufe: 2, familie: 'rechnen', title: 'Auftrieb am Kranseil', src: TB + '39',
    gen: buch({ a: 2, m: 0 }, () => ({ a: pick([1, 2, 3, 4]), m: pick([0, 1]) })),
    draw: (p) => B.auftrieb({ rho: [7.85, 2.7][p.m], FG: 'F_G', FA: 'F_A', FS: 'F_S' }),
    text: (p) => `Ein Würfel aus ${['Stahl (ρ = 7,85 kg/dm³)', 'Aluminium (ρ = 2,7 kg/dm³)'][p.m]} mit der Kantenlänge ${l(u(p.a, 'dm'))} hängt ganz im Wasser (ρ = 1 kg/dm³). Wie gross sind die Auftriebskraft F_A und die Seilkraft F_S? (g = 9,81 m/s²)`,
    asks: (p) => { const V = p.a ** 3, r = [7.85, 2.7][p.m]; return [{ k: 'a) F_A', unit: 'N', v: g * V }, { k: 'b) F_S', unit: 'N', v: g * V * (r - 1) }]; },
    fehler: (p) => { const V = p.a ** 3, r = [7.85, 2.7][p.m]; return [
      { ask: 0, v: g * V * r, msg: 'Das ist die Gewichtskraft des Würfels. Für den Auftrieb zählt die Dichte der Flüssigkeit.' },
      { ask: 0, v: V, msg: 'Das ist die Masse des verdrängten Wassers in kg. Es fehlt noch mal g.' },
      { ask: 0, v: g * p.a ** 2, msg: 'Du hast eine Fläche gerechnet. Das Volumen ist a³.' },
      { ask: 1, v: g * V * r, msg: 'So viel zieht das Seil in der Luft. Im Wasser hilft der Auftrieb mit.' },
      { ask: 1, v: g * V * (r + 1), msg: 'Der Auftrieb wirkt nach oben. Er entlastet das Seil: abziehen.' },
    ]; },
    tipps: () => ['Der Auftrieb ist so gross wie das Gewicht des verdrängten Wassers.', 'F_A = g · ρ · V mit der Dichte der Flüssigkeit. V = a³ in dm³ und ρ in kg/dm³ geben kg.', 'Am Seil: F_S = F_G − F_A. Die Gewichtskraft rechnest du mit der Dichte des Würfels.'],
    loesung: (p) => { const V = p.a ** 3, r = [7.85, 2.7][p.m]; return [
      `Formel: ${eq(`${f('F_A')} = g · ρ · V`)}`,
      `a) ${eq(`V = (${u(p.a, 'dm')})³ = ${u(V, 'dm³')}`)} &nbsp; ${eq(`${f('F_A')} = 9,81 m/s² · 1 kg/dm³ · ${u(V, 'dm³')} = ${f(u(g * V, 'N'))}`)}`,
      `Gewichtskraft: ${eq(`${f('F_G')} = 9,81 m/s² · ${fmt(r)} kg/dm³ · ${u(V, 'dm³')} = ${f(u(g * V * r, 'N'))}`)}`,
      `b) ${eq(`${f('F_S')} = ${f('F_G')} − ${f('F_A')} = ${u(g * V * r, 'N')} − ${u(g * V, 'N')} = ${f(u(g * V * (r - 1), 'N'))}`)}`,
      'Für den Auftrieb ist egal, aus welchem Werkstoff der Würfel ist. Nur sein Volumen zählt.',
    ]; },
  }),
  task({
    id: 'dr8', karte: 'schwere', stufe: 2, familie: 'waswaere', title: 'Drei Gefässe, ein Boden', src: 'Kreativ · Was wäre wenn',
    gen: () => ({ o: ord(4, 3), w: pick([0, 1]) }),
    draw: () => B.gefaesse(),
    text: () => 'Drei Gefässe haben die gleiche Bodenfläche und sind gleich hoch mit Wasser gefüllt. Oben sind sie verschieden weit.',
    asks: (p) => [
      W('a) Am Boden ist der Druck', p.o[0], 'überall gleich gross', [
        ['bei Gefäss 1 am grössten', 'Nur Höhe und Dichte zählen. Beide sind überall gleich.'],
        ['bei Gefäss 2 am grössten', 'In Gefäss 2 ist zwar mehr Wasser. Die schrägen Wände tragen aber einen Teil davon.'],
        ['bei Gefäss 3 am grössten', 'Die enge Öffnung ändert nichts. In p_e = g · ρ · h kommt keine Breite vor.'],
      ]),
      p.w ? W('b) Statt Wasser füllt man Maschinenöl ein (ρ = 910 kg/m³), gleich hoch. Der Bodendruck wird', p.o[1], 'kleiner', [['grösser', 'Öl ist leichter als Wasser. ρ sinkt, also sinkt der Druck.'], ['nicht anders', 'Die Dichte ρ steht in der Formel p_e = g · ρ · h.']])
        : W('b) Man füllt doppelt so hoch. Der Überdruck am Boden wird', p.o[1], 'doppelt so gross', [['viermal so gross', 'Die Höhe steht ohne Quadrat in der Formel p_e = g · ρ · h.'], ['nicht anders', 'Mehr Höhe heisst mehr Gewicht über jedem cm² Boden.']]),
      RF('c) «Die Kraft auf den Boden ist bei allen drei gleich gross.»', true, 'Doch: gleicher Druck mal gleiche Bodenfläche gibt die gleiche Kraft.'),
    ],
    tipps: () => ['Welche Grössen stehen in der Formel für den Schweredruck?', 'p_e = g · ρ · h. Suche, was sich zwischen den Gefässen ändert und ob es in der Formel steht.', 'Die Kraft auf den Boden ist F = p · A.'],
    loesung: (p) => [
      `Formel: ${eq(`${v('p_e')} = g · ρ · ${l('h')}`)}. Die Form des Gefässes kommt nicht vor.`,
      'a) Höhe und Flüssigkeit sind gleich, also ist der Druck am Boden gleich.',
      p.w ? 'b) ρ sinkt von 1000 auf 910 kg/m³ (Tabellenbuch). Der Druck sinkt auf 91 %.' : 'b) Doppelte Höhe gibt doppelten Überdruck.',
      `c) Richtig: ${eq(`${f('F')} = ${v('p_e')} · A`)}. Beides ist gleich. Den Rest des Gewichts tragen die schrägen Wände.`,
    ],
  }),

  // ---------- Kolbenkraft ----------
  task({
    id: 'dr9', karte: 'kolben', stufe: 1, familie: 'bild', title: 'Welche Fläche wirkt?', src: RB + '96',
    gen: buch({ s: 1, o: ord(3, 2, 3) }, () => ({ s: pick([0, 1]), o: ord(3, 2, 3) })),
    draw: (p) => B.zylinder({ D: 80, d: 45, ein: p.s ? 'stange' : 'kolben', masse: ['⌀D', '⌀d'] }),
    text: () => 'Der Zylinder ist doppelt wirkend. Die orangen Pfeile zeigen, wo das Öl ein- und austritt.',
    asks: (p) => [
      W('a) Wirksame Kolbenfläche', p.o[0], p.s ? 'π · (D² − d²) : 4' : 'π · D² : 4', p.s
        ? [['π · D² : 4', 'So gross ist die Fläche nur auf der Seite ohne Stange. Hier deckt die Stange einen Teil ab.'], ['π · (D − d)² : 4', 'Zuerst quadrieren, dann abziehen. (D − d)² ist etwas anderes als D² − d².']]
        : [['π · (D² − d²) : 4', 'Das ist die Ringfläche auf der Stangenseite. Hier drückt das Öl auf die volle Fläche.'], ['π · d² : 4', 'Das ist die Fläche der Kolbenstange.']]),
      W('b) Die Stange', p.o[1], p.s ? 'fährt ein' : 'fährt aus', [p.s ? ['fährt aus', 'Das Öl drückt rechts auf den Kolben, also nach links.'] : ['fährt ein', 'Das Öl drückt links auf den Kolben, also nach rechts.']]),
      W('c) Der schwarze Ring im Deckel dichtet', p.o[2], 'zwischen Stange und Deckel', [['zwischen Kolben und Rohr', 'Das macht der Ring in der Nut des Kolbens.'], ['zwischen Rohr und Boden', 'Dort ist im Bild kein Ring gezeichnet.']]),
    ],
    tipps: () => ['Suche die Seite, auf der das Öl unter Druck steht (dunkler gefärbt).', 'Auf welcher Fläche des Kolbens liegt das Öl an? Ist dort die Stange im Weg?', 'Stangenseite heisst Kreisring: grosser Kreis minus kleiner Kreis.'],
    loesung: (p) => [
      p.s ? 'a) Das Öl ist auf der Stangenseite. Die Stange deckt einen Teil ab. Es bleibt ein Kreisring: A = π · (D² − d²) : 4.' : 'a) Das Öl ist auf der Kolbenseite. Es drückt auf den vollen Kreis: A = π · D² : 4.',
      p.s ? 'b) Das Öl schiebt den Kolben nach links: Die Stange fährt ein.' : 'b) Das Öl schiebt den Kolben nach rechts: Die Stange fährt aus.',
      'c) Der Ring im Deckel ist die Stangendichtung. Er hält das Öl innen. Mehr dazu steht bei den Dichtungen im Fach Maschinentechnik.',
    ],
  }),
  task({
    id: 'dr10', karte: 'kolben', stufe: 2, familie: 'rechnen', title: 'Kraft beim Ausfahren und Einfahren', src: RB + '96 bis 98',
    gen: buch({ ...ZYL[2], p: 120, n: 0.9 }, () => ({ ...pick(ZYL), p: pick([60, 80, 100, 160]), n: pick([0.85, 0.88, 0.9]) })),
    draw: (p) => B.zylinder({ D: p.D, d: p.d, ein: 'kolben', masse: [`⌀${p.D}`, `⌀${p.d}`], tl: `p_e = ${p.p} bar`, aus: ['F_1 = ?', kreis(p.D)], zurueck: ['F_2 = ?', ring(p.D, p.d)] }),
    text: (p) => `Ein Hydraulikzylinder hat ${l('D = ' + u(p.D, 'mm'))} und ${l('d = ' + u(p.d, 'mm'))}. Der Druck ist ${v('p_e = ' + u(p.p, 'bar'))}, der Wirkungsgrad η = ${fmt(p.n)}. Wie gross ist die wirksame Kolbenkraft a) beim Ausfahren und b) beim Einfahren (Öl dann auf der Stangenseite)?`,
    asks: (p) => [{ k: 'a) F_1 ausfahren', unit: 'kN', v: (p.p / 10) * kreis(p.D) * p.n / 1000 }, { k: 'b) F_2 einfahren', unit: 'kN', v: (p.p / 10) * ring(p.D, p.d) * p.n / 1000 }],
    fehler: (p) => { const k = ((p.p / 10) * p.n) / 1000; return [
      { ask: 0, v: k * kreis(p.D) * 10, msg: 'Du hast bar wie N/mm² eingesetzt. 10 bar sind 1 N/mm².' },
      { ask: 0, v: k * p.D, msg: 'Du hast mit dem Durchmesser statt mit der Fläche gerechnet: A = π · D² : 4.' },
      { ask: 0, v: 4 * k * kreis(p.D), msg: 'Du hast den Durchmesser als Radius genommen. A = π · D² : 4.' },
      { ask: 0, v: (k * kreis(p.D)) / p.n, msg: 'Der Wirkungsgrad fehlt. Reibung macht die Kraft kleiner.' },
      { ask: 1, v: k * kreis(p.D), msg: 'Ringfläche vergessen: Auf der Stangenseite fehlt die Fläche der Stange.' },
      { ask: 1, v: k * kreis(p.D - p.d), msg: 'Zuerst quadrieren, dann abziehen: D² − d², nicht (D − d)².' },
      { ask: 1, v: k * kreis(p.d), msg: 'Das ist die Fläche der Stange. Du brauchst den Ring darum herum.' },
      { ask: 1, v: (k * ring(p.D, p.d)) / p.n, msg: 'Der Wirkungsgrad fehlt. Reibung macht die Kraft kleiner.' },
    ]; },
    tipps: () => ['F = p_e · A · η. Rechne den Druck zuerst in N/mm² um: bar durch 10.', 'Ausfahren: voller Kreis. Einfahren: Kreisring.', 'A_1 = π · D² : 4 und A_2 = π · (D² − d²) : 4. Am Schluss N durch 1000 für kN.'],
    loesung: (p) => { const q = p.p / 10, A1 = kreis(p.D), A2 = ring(p.D, p.d); return [
      `Formel: ${eq(`${f('F')} = ${v('p_e')} · A · η`)}`,
      `Druck: ${eq(`${v('p_e')} = ${u(p.p, 'bar')} = ${u(q, 'N/mm²')}`)}`,
      `a) ${eq(`A_1 = π · ${l('D')}² : 4 = ${u(A1, 'mm²')}`)} &nbsp; ${eq(`${f('F_1')} = ${u(q, 'N/mm²')} · ${u(A1, 'mm²')} · ${fmt(p.n)} = ${f(u(q * A1 * p.n / 1000, 'kN'))}`)}`,
      `b) ${eq(`A_2 = π · (${l('D')}² − ${l('d')}²) : 4 = ${u(A2, 'mm²')}`)} &nbsp; ${eq(`${f('F_2')} = ${u(q, 'N/mm²')} · ${u(A2, 'mm²')} · ${fmt(p.n)} = ${f(u(q * A2 * p.n / 1000, 'kN'))}`)}`,
      'Beim Einfahren ist die Kraft immer kleiner, weil die Stange Fläche wegnimmt.',
    ]; },
  }),
  task({
    id: 'dr11', karte: 'kolben', stufe: 2, familie: 'umgekehrt', title: 'Welcher Druck zieht die Last?', src: RB + '96 (Beispiel 2)',
    gen: buch({ ...ZYL[1], F: 20, n: 0.85 }, () => ({ ...pick(ZYL), F: pick([10, 15, 25]), n: pick([0.85, 0.9]) })),
    draw: (p) => B.zylinder({ D: p.D, d: p.d, ein: 'stange', masse: [`⌀${p.D}`, `⌀${p.d}`], tr: 'p_e = ?', zurueck: [`F = ${p.F} kN`, 1] }),
    text: (p) => `Ein Zylinder (${l('D = ' + u(p.D, 'mm'))}, ${l('d = ' + u(p.d, 'mm'))}) soll beim Einfahren mit ${f('F = ' + u(p.F, 'kN'))} ziehen. Der Wirkungsgrad ist η = ${fmt(p.n)}. Welcher Druck ist nötig?`,
    asks: (p) => [{ k: 'a) wirksame Fläche A', unit: 'mm²', v: ring(p.D, p.d) }, { k: 'b) p_e', unit: 'bar', v: (p.F * 1e4) / (ring(p.D, p.d) * p.n) }],
    fehler: (p) => { const x = (p.F * 1e4) / (ring(p.D, p.d) * p.n); return [
      { ask: 0, v: kreis(p.D), msg: 'Ringfläche vergessen: Das Öl ist auf der Stangenseite.' },
      { ask: 0, v: kreis(p.D - p.d), msg: 'Zuerst quadrieren, dann abziehen: D² − d².' },
      { ask: 0, v: ring(p.D, p.d) / 100, msg: 'Das ist die Fläche in cm². Gefragt sind mm².' },
      { ask: 1, v: x / 10, msg: 'Das sind N/mm². 1 N/mm² sind 10 bar.' },
      { ask: 1, v: x * p.n, msg: 'Der Wirkungsgrad fehlt. Wegen der Reibung braucht es mehr Druck.' },
      { ask: 1, v: x * p.n * p.n, msg: 'Du hast mit η multipliziert. Beim Druck musst du durch η teilen.' },
      { ask: 1, v: (p.F * 1e4) / (kreis(p.D) * p.n), msg: 'Du hast die volle Kolbenfläche genommen. Beim Einfahren wirkt nur der Ring.' },
    ]; },
    tipps: () => ['Stelle F = p_e · A · η nach p_e um.', 'p_e = F : (A · η). Die Fläche ist der Kreisring.', 'F in N und A in mm² einsetzen gibt N/mm². Mal 10 gibt bar.'],
    loesung: (p) => { const A = ring(p.D, p.d), x = (p.F * 1000) / (A * p.n); return [
      `Formeln: ${eq(`A = π · (${l('D')}² − ${l('d')}²) : 4`)} &nbsp; ${eq(`${v('p_e')} = ${f('F')} : (A · η)`)}`,
      `a) ${eq(`A = π · (${p.D}² − ${p.d}²) mm² : 4 = ${u(A, 'mm²')}`)}`,
      `b) ${eq(`${v('p_e')} = ${u(p.F * 1000, 'N')} : (${u(A, 'mm²')} · ${fmt(p.n)}) = ${u(x, 'N/mm²')} = ${v(u(x * 10, 'bar'))}`)}`,
    ]; },
  }),
  task({
    id: 'dr12', karte: 'kolben', stufe: 3, familie: 'umgekehrt', title: 'Normzylinder auswählen', src: RB + '98',
    gen: buch({ F: 32, p: 63, n: 0.9 }, () => ({ F: pick([15, 24, 45, 60]), p: pick([50, 80, 100]), n: pick([0.85, 0.9]) })),
    draw: (p) => B.zylinder({ D: 100, d: 56, ein: 'kolben', masse: ['⌀D = ?'], tl: `p_e = ${p.p} bar`, aus: [`F = ${p.F} kN`, 1] }),
    text: (p) => `Ein Spannzylinder soll beim Ausfahren mindestens ${f('F = ' + u(p.F, 'kN'))} drücken. Die Pumpe liefert ${v('p_e = ' + u(p.p, 'bar'))}, der Wirkungsgrad ist η = ${fmt(p.n)}. Es gibt die Kolbendurchmesser ${NORM.join(', ')} mm. Welcher ist der kleinste, der reicht?`,
    asks: (p) => { const D = Math.sqrt((4 * p.F * 1e4) / (PI * p.p * p.n)); return [{ k: 'a) D gerechnet', unit: 'mm', v: D }, { k: 'b) D gewählt', unit: 'mm', v: NORM.find((x) => x >= D)! }]; },
    fehler: (p) => { const A = (p.F * 1e4) / (p.p * p.n), D = Math.sqrt((4 * A) / PI), i = NORM.findIndex((x) => x >= D); return [
      { ask: 0, v: A, msg: 'Das ist die Fläche in mm². Für den Durchmesser: D = √(4 · A : π).' },
      { ask: 0, v: D / 2, msg: 'Das ist der Radius. Gefragt ist der Durchmesser.' },
      { ask: 0, v: D * Math.sqrt(p.n), msg: 'Der Wirkungsgrad fehlt. Wegen der Reibung braucht es mehr Fläche.' },
      { ask: 0, v: D / Math.sqrt(10), msg: 'Du hast bar wie N/mm² eingesetzt. Zuerst durch 10 teilen.' },
      ...(i > 0 ? [{ ask: 1, v: NORM[i - 1], msg: 'Dieser Zylinder ist zu klein. Er erreicht die Kraft nicht. Nimm den nächstgrösseren.' }] : []),
      ...(i < NORM.length - 1 ? [{ ask: 1, v: NORM[i + 1], msg: 'Er reicht, aber ein kleinerer reicht auch.' }] : []),
    ]; },
    tipps: () => ['Rechne zuerst die nötige Fläche: A = F : (p_e · η).', 'Aus der Fläche den Durchmesser: D = √(4 · A : π).', 'Dann aus der Reihe den nächstgrösseren Durchmesser nehmen, nie den kleineren.'],
    loesung: (p) => { const A = (p.F * 1e4) / (p.p * p.n), D = Math.sqrt((4 * A) / PI), N = NORM.find((x) => x >= D)!; return [
      `Formeln: ${eq(`A = ${f('F')} : (${v('p_e')} · η)`)} &nbsp; ${eq(`${l('D')} = √(4 · A : π)`)}`,
      eq(`A = ${u(p.F * 1000, 'N')} : (${u(p.p / 10, 'N/mm²')} · ${fmt(p.n)}) = ${u(A, 'mm²')}`),
      `a) ${eq(`${l('D')} = √(4 · ${u(A, 'mm²')} : π) = ${l(u(D, 'mm'))}`)}`,
      `b) Nächstgrösser in der Reihe: ${eq(l(`D = ${u(N, 'mm')}`))}`,
      `Kontrolle: ${eq(`${f('F')} = ${u(p.p / 10, 'N/mm²')} · ${u(kreis(N), 'mm²')} · ${fmt(p.n)} = ${f(u((p.p / 10) * kreis(N) * p.n / 1000, 'kN'))}`)}. Das reicht.`,
    ]; },
  }),
  task({
    id: 'dr13', karte: 'kolben', stufe: 3, familie: 'waswaere', title: 'Druck auf beiden Seiten', src: 'Kreativ · Was wäre wenn',
    gen: () => ({ ...pick(ZYL), p: pick([50, 80, 100]), o: ord(3) }),
    draw: (p) => B.zylinder({ D: p.D, d: p.d, ein: 'beide', masse: [`⌀${p.D}`, `⌀${p.d}`], tl: `${p.p} bar`, tr: `${p.p} bar` }),
    text: (p) => `Beide Anschlüsse eines Zylinders (${l('D = ' + u(p.D, 'mm'))}, ${l('d = ' + u(p.d, 'mm'))}) bekommen gleichzeitig ${v('p_e = ' + u(p.p, 'bar'))}. Reibung und Last lassen wir weg. Was passiert, und wie gross ist die Kraft an der Stange?`,
    asks: (p) => [
      W('a) Der Kolben', p.o[0], 'fährt aus', [['bleibt stehen', 'Der Druck ist gleich, aber die Flächen sind verschieden gross.'], ['fährt ein', 'Auf der Stangenseite ist die Fläche kleiner, also auch die Kraft.']]),
      { k: 'b) Kraft an der Stange', unit: 'kN', v: ((p.p / 10) * kreis(p.d)) / 1000 },
    ],
    fehler: (p) => { const q = p.p / 1e4; return [
      { ask: 1, v: q * kreis(p.D), msg: 'Das ist nur die Kraft von links. Von rechts drückt das Öl auf den Ring zurück.' },
      { ask: 1, v: q * ring(p.D, p.d), msg: 'Das ist nur die Kraft von rechts auf den Ring. Gefragt ist der Unterschied.' },
      { ask: 1, v: q * kreis(p.d) * 10, msg: 'Du hast bar wie N/mm² eingesetzt. 10 bar sind 1 N/mm².' },
    ]; },
    tipps: () => ['Vergleiche die zwei Flächen, auf die das Öl drückt.', 'Links: π · D² : 4. Rechts: π · (D² − d²) : 4. Die Kraft ist der Unterschied.', 'Zieh die Flächen voneinander ab: Es bleibt genau die Fläche der Stange.'],
    loesung: (p) => { const q = p.p / 10; return [
      `Formeln: ${eq(`${f('F_1')} = ${v('p_e')} · A_1`)} &nbsp; ${eq(`${f('F_2')} = ${v('p_e')} · A_2`)} &nbsp; ${eq(`${f('F')} = ${f('F_1')} − ${f('F_2')}`)}`,
      'a) Links wirkt der volle Kreis, rechts nur der Ring. Links ist die Kraft grösser: Der Kolben fährt aus.',
      eq(`${f('F_1')} = ${u(q, 'N/mm²')} · ${u(kreis(p.D), 'mm²')} = ${u(q * kreis(p.D) / 1000, 'kN')}`),
      eq(`${f('F_2')} = ${u(q, 'N/mm²')} · ${u(ring(p.D, p.d), 'mm²')} = ${u(q * ring(p.D, p.d) / 1000, 'kN')}`),
      `b) ${eq(`${f('F')} = ${f('F_1')} − ${f('F_2')} = ${f(u(q * kreis(p.d) / 1000, 'kN'))}`)}. Kürzer: ${eq(`${f('F')} = ${v('p_e')} · π · ${l('d')}² : 4`)}`,
      'Das Öl von der Stangenseite fliesst dabei mit auf die Kolbenseite. So fährt der Zylinder schneller aus, aber mit weniger Kraft.',
    ]; },
  }),

  // ---------- Hydraulische Presse und Druckübersetzer ----------
  task({
    id: 'dr14', karte: 'presse', stufe: 1, familie: 'rechnen', title: 'Presse: Kräfte und Wege', src: TB + '39, und Rechenbuch S. 101',
    gen: buch({ F1: 300, A1: 5, k: 6, s1: 90 }, () => ({ F1: pick([150, 200, 250, 400]), A1: pick([4, 5, 8, 10]), k: pick([4, 5, 8]), s1: pick([40, 60, 80, 120]) })),
    draw: (p) => B.presse({ A1: p.A1, A2: p.A1 * p.k, F1: `F_1 = ${p.F1} N`, F2: 'F_2 = ?', t1: `A_1 = ${p.A1} cm²`, t2: `A_2 = ${p.A1 * p.k} cm²` }),
    text: (p) => `Eine hydraulische Presse hat ${'A_1 = ' + u(p.A1, 'cm²')} und ${'A_2 = ' + u(p.A1 * p.k, 'cm²')}. Auf den kleinen Kolben wirkt ${f('F_1 = ' + u(p.F1, 'N'))}, er fährt ${l('s_1 = ' + u(p.s1, 'mm'))} nach unten. Wie gross sind F_2 und der Weg s_2? (ohne Reibung)`,
    asks: (p) => [{ k: 'a) F_2', unit: 'N', v: p.F1 * p.k }, { k: 'b) s_2', unit: 'mm', v: p.s1 / p.k }],
    fehler: (p) => [
      { ask: 0, v: p.F1 / p.k, msg: 'Umgekehrt: Am grossen Kolben ist die Kraft grösser.' },
      { ask: 0, v: p.F1 * p.k * p.k, msg: 'A_1 und A_2 sind schon Flächen. Das Verhältnis nicht quadrieren.' },
      { ask: 1, v: p.s1 * p.k, msg: 'Umgekehrt: Der grosse Kolben fährt weniger weit.' },
      { ask: 1, v: p.s1, msg: 'Das Ölvolumen ist gleich, nicht der Weg: A_1 · s_1 = A_2 · s_2.' },
    ],
    tipps: () => ['Der Druck ist unter beiden Kolben gleich gross.', 'F_1 : A_1 = F_2 : A_2. Das verdrängte Öl: A_1 · s_1 = A_2 · s_2.', 'Rechne A_2 : A_1. Die Kraft wird so viel mal grösser, der Weg so viel mal kleiner.'],
    loesung: (p) => [
      `Formeln: ${eq(`${f('F_1')} : A_1 = ${f('F_2')} : A_2`)} &nbsp; ${eq(`A_1 · ${l('s_1')} = A_2 · ${l('s_2')}`)}`,
      `a) ${eq(`${f('F_2')} = ${f('F_1')} · A_2 : A_1 = ${u(p.F1, 'N')} · ${p.A1 * p.k} : ${p.A1} = ${f(u(p.F1 * p.k, 'N'))}`)}`,
      `b) ${eq(`${l('s_2')} = ${l('s_1')} · A_1 : A_2 = ${u(p.s1, 'mm')} · ${p.A1} : ${p.A1 * p.k} = ${l(u(p.s1 / p.k, 'mm'))}`)}`,
      `Übersetzungsverhältnis: ${eq(`i = ${f('F_1')} : ${f('F_2')} = A_1 : A_2 = ${l('s_2')} : ${l('s_1')} = 1 : ${p.k}`)}`,
      `Kontrolle Arbeit: ${eq(`${p.F1} N · ${p.s1} mm = ${p.F1 * p.k} N · ${fmt(p.s1 / p.k)} mm`)}`,
    ],
    loesungsbild: (p) => B.presse({ A1: p.A1, A2: p.A1 * p.k, s1: `s_1 = ${p.s1}`, s2: `s_2 = ${fmt(p.s1 / p.k)}`, t1: `A_1 = ${p.A1} cm²`, t2: `A_2 = ${p.A1 * p.k} cm²` }),
  }),
  task({
    id: 'dr15', karte: 'presse', stufe: 2, familie: 'rechnen', title: 'Durchmesser und Hübe', src: RB + '101 und 102',
    gen: buch({ d1: 16, d2: 80, F1: 400, s1: 40, s2: 30 }, () => ({ d1: pick([20, 25]), d2: pick([80, 100]), F1: pick([250, 300, 500]), s1: pick([30, 40, 50]), s2: pick([20, 25, 35]) })),
    draw: (p) => B.presse({ A1: p.d1 ** 2, A2: p.d2 ** 2, F1: `F_1 = ${p.F1} N`, F2: 'F_2 = ?', t1: `⌀${p.d1}`, t2: `⌀${p.d2}` }),
    text: (p) => `Eine Handpumpe drückt mit ${f('F_1 = ' + u(p.F1, 'N'))} auf einen Kolben mit ${l('d_1 = ' + u(p.d1, 'mm'))}. Der Arbeitskolben hat ${l('d_2 = ' + u(p.d2, 'mm'))}. a) Wie gross ist F_2 ohne Reibung? b) Wie viele ganze Hübe von je ${l(u(p.s1, 'mm'))} braucht es, bis der Arbeitskolben ${l(u(p.s2, 'mm'))} gefahren ist? (Ventile und Ölbehälter fehlen im Bild.)`,
    asks: (p) => { const k = (p.d2 / p.d1) ** 2; return [{ k: 'a) F_2', unit: 'kN', v: (p.F1 * k) / 1000 }, { k: 'b) Anzahl Hübe', unit: 'Hübe', v: Math.ceil((p.s2 * k) / p.s1 - 1e-9), tol: 0.001 }]; },
    fehler: (p) => { const q = p.d2 / p.d1, n = (p.s2 * q * q) / p.s1; return [
      { ask: 0, v: (p.F1 * q) / 1000, msg: 'Du hast die Durchmesser verglichen. Es zählen die Flächen, also d_2² : d_1².' },
      { ask: 0, v: p.F1 / q / q / 1000, msg: 'Umgekehrt: Am grossen Kolben ist die Kraft grösser.' },
      { ask: 1, v: Math.ceil((p.s2 * q) / p.s1), msg: 'Auch hier zählen die Flächen: A_2 : A_1 = d_2² : d_1².' },
      { ask: 1, v: Math.floor(n), msg: 'Das reicht knapp nicht. Runde auf ganze Hübe auf.' },
    ].filter((e) => e.v > 0 && !(e.ask === 1 && e.v === Math.ceil(n - 1e-9))); },
    tipps: () => ['Vergleiche die Flächen, nicht die Durchmesser. Das π : 4 kürzt sich weg.', 'F_2 = F_1 · d_2² : d_1².', 'Ein Hub schiebt A_1 · s_1 Öl. Nötig sind A_2 · s_2. Teile und runde auf.'],
    loesung: (p) => { const k = (p.d2 / p.d1) ** 2, n = (p.s2 * k) / p.s1; return [
      `Formeln: ${eq(`${f('F_2')} = ${f('F_1')} · ${l('d_2')}² : ${l('d_1')}²`)} &nbsp; ${eq(`n = (A_2 · ${l('s_2')}) : (A_1 · ${l('s_1')})`)}`,
      `Flächenverhältnis: ${eq(`${p.d2}² : ${p.d1}² = ${fmt(k)}`)}`,
      `a) ${eq(`${f('F_2')} = ${u(p.F1, 'N')} · ${fmt(k)} = ${f(u((p.F1 * k) / 1000, 'kN'))}`)}`,
      `b) ${eq(`n = ${fmt(k)} · ${u(p.s2, 'mm')} : ${u(p.s1, 'mm')} = ${fmt(n)}`)}, also ${Math.ceil(n - 1e-9)} Hübe.`,
    ]; },
  }),
  task({
    id: 'dr16', karte: 'presse', stufe: 3, familie: 'kette', title: 'Presse mit Handhebel', src: RB + '102',
    gen: buch({ FH: 120, l1: 500, l2: 80, A1: 4, A2: 20 }, () => ({ FH: pick([80, 100, 150]), l1: pick([480, 600]), l2: pick([100, 120]), A1: pick([4, 5]), A2: pick([20, 25, 30]) })),
    draw: (p) => B.handpresse({ ...p, FH: `F_H = ${p.FH} N`, F2: 'F_2 = ?' }),
    text: (p) => `Am Hebel ziehst du mit ${f('F_H = ' + u(p.FH, 'N'))}. Die Hebelarme sind ${l('l_1 = ' + u(p.l1, 'mm'))} und ${l('l_2 = ' + u(p.l2, 'mm'))}. Die Kolbenflächen sind ${'A_1 = ' + u(p.A1, 'cm²')} und ${'A_2 = ' + u(p.A2, 'cm²')}. Rechne ohne Reibung.`,
    asks: (p) => { const F1 = (p.FH * p.l1) / p.l2; return [{ k: 'a) F_1 am kleinen Kolben', unit: 'N', v: F1 }, { k: 'b) Druck p_e', unit: 'bar', v: F1 / p.A1 / 10 }, { k: 'c) F_2', unit: 'kN', v: (F1 * p.A2) / p.A1 / 1000 }]; },
    fehler: (p) => { const F1 = (p.FH * p.l1) / p.l2; return [
      { ask: 0, v: (p.FH * p.l2) / p.l1, msg: 'Umgekehrt: Der lange Hebelarm macht die Kraft grösser.' },
      { ask: 0, v: (p.FH * (p.l1 - p.l2)) / p.l2, msg: 'l_1 zählt vom Drehpunkt bis zur Hand, also ganz.' },
      { ask: 1, v: F1 / p.A1, msg: 'Das sind N/cm². 10 N/cm² sind 1 bar.' },
      { ask: 1, v: p.FH / p.A1 / 10, msg: 'Du hast die Handkraft genommen. Auf den Kolben wirkt F_1.' },
      { ask: 2, v: (p.FH * p.A2) / p.A1 / 1000, msg: 'Der Hebel fehlt. Rechne mit F_1 statt mit F_H.' },
      { ask: 2, v: (F1 * p.A1) / p.A2 / 1000, msg: 'Umgekehrt: Am grossen Kolben ist die Kraft grösser.' },
    ]; },
    tipps: () => ['Geh der Kraft nach: Hand, Hebel, kleiner Kolben, Öl, grosser Kolben.', 'Hebelgesetz um den Drehpunkt: F_H · l_1 = F_1 · l_2.', 'Dann p_e = F_1 : A_1 und F_2 = p_e · A_2.'],
    loesung: (p) => { const F1 = (p.FH * p.l1) / p.l2; return [
      `Formeln: ${eq(`${f('F_H')} · ${l('l_1')} = ${f('F_1')} · ${l('l_2')}`)} &nbsp; ${eq(`${v('p_e')} = ${f('F_1')} : A_1`)} &nbsp; ${eq(`${f('F_2')} = ${v('p_e')} · A_2`)}`,
      `a) ${eq(`${f('F_1')} = ${u(p.FH, 'N')} · ${u(p.l1, 'mm')} : ${u(p.l2, 'mm')} = ${f(u(F1, 'N'))}`)}`,
      `b) ${eq(`${v('p_e')} = ${u(F1, 'N')} : ${u(p.A1, 'cm²')} = ${u(F1 / p.A1, 'N/cm²')} = ${v(u(F1 / p.A1 / 10, 'bar'))}`)}`,
      `c) ${eq(`${f('F_2')} = ${u(F1 / p.A1, 'N/cm²')} · ${u(p.A2, 'cm²')} = ${f(u((F1 * p.A2) / p.A1 / 1000, 'kN'))}`)}`,
      `Aus ${p.FH} N werden ${fmt((F1 * p.A2) / p.A1)} N: zuerst durch den Hebel, dann durch die Flächen.`,
    ]; },
  }),
  task({
    id: 'dr17', karte: 'presse', stufe: 2, familie: 'rechnen', title: 'Druckübersetzer: Luft drückt Öl', src: TB + '40, und Rechenbuch S. 101',
    gen: buch({ d1: 160, d2: 40, p: 6, n: 0.85 }, () => ({ d1: pick([140, 160, 200]), d2: pick([50, 60, 70]), p: pick([4, 5, 7, 8]), n: pick([0.8, 0.88, 0.9]) })),
    draw: (p) => B.uebersetzer({ d1: p.d1, d2: p.d2, p1: `p_e1 = ${p.p} bar`, p2: 'p_e2 = ?', m1: `⌀${p.d1}`, m2: `⌀${p.d2}` }),
    text: (p) => `Druckluft mit ${v('p_e1 = ' + u(p.p, 'bar'))} drückt auf den grossen Kolben (${l('d_1 = ' + u(p.d1, 'mm'))}). Er schiebt einen kleinen Kolben (${l('d_2 = ' + u(p.d2, 'mm'))}) ins Öl. Der Wirkungsgrad ist η = ${fmt(p.n)}. Wie gross ist der Öldruck p_e2?`,
    asks: (p) => { const k = (p.d1 / p.d2) ** 2; return [{ k: 'a) A_1 : A_2', unit: '(ohne Einheit)', v: k }, { k: 'b) p_e2', unit: 'bar', v: p.p * k * p.n }]; },
    fehler: (p) => { const k = (p.d1 / p.d2) ** 2; return [
      { ask: 0, v: p.d1 / p.d2, msg: 'Das sind die Durchmesser. Flächen verhalten sich wie d².' },
      { ask: 0, v: 1 / k, msg: 'Umgekehrt: grosse Fläche durch kleine Fläche.' },
      { ask: 1, v: (p.p * p.d1 * p.n) / p.d2, msg: 'Du hast die Durchmesser statt der Flächen verglichen.' },
      { ask: 1, v: p.p * k, msg: 'Der Wirkungsgrad fehlt. Reibung macht den Druck kleiner.' },
      { ask: 1, v: (p.p / k) * p.n, msg: 'Umgekehrt: Die gleiche Kraft auf der kleinen Fläche gibt mehr Druck.' },
      { ask: 1, v: (p.p * k) / p.n, msg: 'Mit η multiplizieren, nicht teilen. Der Öldruck wird durch Reibung kleiner.' },
    ]; },
    tipps: () => ['Beide Kolben sitzen auf derselben Stange: Die Kraft ist gleich, die Fläche nicht.', 'p_e2 = p_e1 · A_1 : A_2 · η.', 'A_1 : A_2 = d_1² : d_2². Der Druck kann in bar bleiben.'],
    loesung: (p) => { const k = (p.d1 / p.d2) ** 2; return [
      `Formel: ${eq(`${v('p_e2')} = ${v('p_e1')} · A_1 : A_2 · η`)}`,
      `a) ${eq(`A_1 : A_2 = ${l('d_1')}² : ${l('d_2')}² = ${p.d1}² : ${p.d2}² = ${fmt(k)}`)}`,
      `b) ${eq(`${v('p_e2')} = ${u(p.p, 'bar')} · ${fmt(k)} · ${fmt(p.n)} = ${v(u(p.p * k * p.n, 'bar'))}`)}`,
      'Bei der Presse ist der Druck gleich und die Kraft verschieden. Beim Druckübersetzer ist die Kraft gleich und der Druck verschieden.',
    ]; },
  }),
  task({
    id: 'dr18', karte: 'presse', stufe: 2, familie: 'waswaere', title: 'Gratis mehr Kraft?', src: 'Kreativ · Was wäre wenn',
    gen: () => ({ k: pick([4, 5, 6]), o: ord(3, 3, 3) }),
    draw: (p) => B.presse({ A1: 1, A2: p.k, s1: 's_1', s2: 's_2' }),
    text: (p) => `Bei dieser Presse ist A_2 ${Z(p.k)}mal so gross wie A_1. F_1 und s_1 bleiben gleich. Jetzt ersetzt man den grossen Kolben durch einen mit doppelter Fläche. Reibung lassen wir weg.`,
    asks: (p) => [
      W('a) Die Kraft F_2', p.o[0], 'wird doppelt so gross', [['wird viermal so gross', 'Viermal gilt beim doppelten Durchmesser. Hier ist die Fläche doppelt.'], ['bleibt gleich gross', 'Der Druck bleibt gleich, aber er wirkt auf mehr Fläche.']]),
      W('b) Der Weg s_2', p.o[1], 'wird halb so gross', [['wird doppelt so gross', 'Das gleiche Öl verteilt sich auf mehr Fläche. Es steigt weniger hoch.'], ['bleibt gleich gross', 'Das Ölvolumen bleibt gleich. Bei mehr Fläche ändert sich die Höhe.']]),
      W('c) Die Arbeit am grossen Kolben', p.o[2], 'bleibt gleich gross', [['wird doppelt so gross', 'Die Kraft ist doppelt, der Weg aber nur halb. Das hebt sich auf.'], ['wird halb so gross', 'Der Weg ist halb, die Kraft aber doppelt. Das hebt sich auf.']]),
    ],
    tipps: () => ['Was bleibt gleich? F_1 und A_1, also auch der Druck im Öl.', 'F_2 = p_e · A_2 und s_2 = A_1 · s_1 : A_2.', 'Arbeit ist Kraft mal Weg. Was passiert, wenn eines doppelt und das andere halb wird?'],
    loesung: () => [
      `a) ${eq(`${f('F_2')} = ${v('p_e')} · A_2`)}: gleicher Druck, doppelte Fläche, doppelte Kraft.`,
      `b) ${eq(`${l('s_2')} = A_1 · ${l('s_1')} : A_2`)}: gleiches Öl, doppelte Fläche, halber Weg.`,
      `c) ${eq(`${f('F_1')} · ${l('s_1')} = ${f('F_2')} · ${l('s_2')}`)}: Die Arbeit bleibt gleich.`,
      'Das ist wie beim Hebel: Was man an Kraft gewinnt, verliert man an Weg. Energie gibt es nie gratis.',
    ],
  }),

  // ---------- Volumenstrom und Geschwindigkeit ----------
  task({
    id: 'dr19', karte: 'strom', stufe: 2, familie: 'umgekehrt', title: 'Ist das Rohr gross genug?', src: RB + '103 und 104',
    gen: buch({ Q: 60, d: 16 }, () => pick([{ Q: 40, d: 12 }, { Q: 100, d: 20 }, { Q: 120, d: 25 }, { Q: 30, d: 10 }])),
    draw: (p) => B.rohr({ d1: p.d, m1: `⌀${p.d}`, v1: 'v = ?', Q: `Q = ${p.Q} l/min` }),
    text: (p) => `Durch ein Rohr mit dem Innendurchmesser ${l('d = ' + u(p.d, 'mm'))} fliessen ${v('Q = ' + u(p.Q, 'l/min'))} Öl. Erlaubt sind höchstens ${v(u(3, 'm/s'))}. Im Lager gibt es Rohre mit ${ROHRE.join(', ')} mm Innendurchmesser. Welches Rohr nimmst du?`,
    asks: (p) => { const q = p.Q / 6e4, dm = 1000 * Math.sqrt((4 * q) / (PI * 3)); return [{ k: 'a) v im Rohr', unit: 'm/s', v: q / (kreis(p.d) / 1e6) }, { k: 'b) d mindestens', unit: 'mm', v: dm }, { k: 'c) d gewählt', unit: 'mm', v: ROHRE.find((x) => x >= dm)! }]; },
    fehler: (p) => { const q = p.Q / 6e4, vv = q / (kreis(p.d) / 1e6), dm = 1000 * Math.sqrt((4 * q) / (PI * 3)), i = ROHRE.findIndex((x) => x >= dm); return [
      { ask: 0, v: vv * 60, msg: 'Das sind m/min. Für m/s noch durch 60: l/min zuerst in l/s umrechnen.' },
      { ask: 0, v: vv / 4, msg: 'Du hast den Durchmesser als Radius genommen. A = π · d² : 4.' },
      { ask: 0, v: vv / 10, msg: 'Prüfe die Einheiten: 1 l = 1 dm³ = 1000 cm³, und 1 m = 100 cm.' },
      { ask: 1, v: dm / 2, msg: 'Das ist der Radius. Gefragt ist der Durchmesser.' },
      { ask: 1, v: dm * Math.sqrt(60), msg: 'l/min nicht umgerechnet: Teile Q zuerst durch 60.' },
      ...(i > 0 ? [{ ask: 2, v: ROHRE[i - 1], msg: 'Dieses Rohr ist zu eng. Das Öl fliesst schneller als 3 m/s.' }] : []),
    ]; },
    tipps: () => ['Q = A · v, also v = Q : A.', 'Rechne in cm: Q in cm³/s ist (l/min) · 1000 : 60. A in cm². Das gibt cm/s.', 'Für b): A = Q : v mit v = 300 cm/s, dann d = √(4 · A : π). Danach das nächstgrössere Rohr.'],
    loesung: (p) => { const q = (p.Q * 1000) / 60, A = kreis(p.d / 10), vv = q / A, Am = q / 300, dm = 10 * Math.sqrt((4 * Am) / PI); return [
      `Formeln: ${eq(`${v('Q')} = A · ${v('v')}`)} &nbsp; ${eq(`${l('d')} = √(4 · A : π)`)}`,
      `Volumenstrom: ${eq(`${v('Q')} = ${u(p.Q, 'l/min')} = ${fmt(p.Q * 1000)} cm³ : 60 s = ${u(q, 'cm³/s')}`)}`,
      `a) ${eq(`${v('v')} = ${v('Q')} : A = ${u(q, 'cm³/s')} : ${u(A, 'cm²')} = ${u(vv, 'cm/s')} = ${v(u(vv / 100, 'm/s'))}`)}. Das ist zu schnell.`,
      `b) ${eq(`A = ${u(q, 'cm³/s')} : 300 cm/s = ${u(Am, 'cm²')}`)} &nbsp; ${eq(`${l('d')} = √(4 · ${u(Am, 'cm²')} : π) = ${l(u(dm, 'mm'))}`)}`,
      `c) Nächstgrösseres Rohr: ${eq(l(`d = ${u(ROHRE.find((x) => x >= dm)!, 'mm')}`))}`,
    ]; },
  }),
  task({
    id: 'dr20', karte: 'strom', stufe: 2, familie: 'rechnen', title: 'Das Rohr wird enger', src: TB + '40',
    gen: buch({ Q: 90, d1: 40, d2: 25 }, () => ({ Q: pick([60, 75, 100]), ...pick([{ d1: 50, d2: 32 }, { d1: 40, d2: 28 }, { d1: 50, d2: 30 }]) })),
    draw: (p) => B.rohr({ d1: p.d1, d2: p.d2, m1: `⌀${p.d1}`, m2: `⌀${p.d2}`, v1: 'v_1 = ?', v2: 'v_2 = ?', Q: `Q = ${p.Q} l/min` }),
    text: (p) => `Durch ein Rohr fliessen ${v('Q = ' + u(p.Q, 'l/min'))}. Der Innendurchmesser wechselt von ${l('d_1 = ' + u(p.d1, 'mm'))} auf ${l('d_2 = ' + u(p.d2, 'mm'))}. Wie schnell fliesst das Öl in beiden Teilen?`,
    asks: (p) => { const q = p.Q / 6e4; return [{ k: 'a) v_1', unit: 'm/s', v: (q * 1e6) / kreis(p.d1) }, { k: 'b) v_2', unit: 'm/s', v: (q * 1e6) / kreis(p.d2) }]; },
    fehler: (p) => { const q = p.Q / 6e4, v1 = (q * 1e6) / kreis(p.d1), v2 = (q * 1e6) / kreis(p.d2); return [
      { ask: 0, v: v1 * 60, msg: 'l/min nicht umgerechnet. Das sind m/min. Für m/s durch 60 teilen.' },
      { ask: 0, v: v1 / 4, msg: 'Du hast den Durchmesser als Radius genommen. A = π · d² : 4.' },
      { ask: 1, v: v2 * 60, msg: 'l/min nicht umgerechnet. Das sind m/min. Für m/s durch 60 teilen.' },
      { ask: 1, v: (v1 * p.d1) / p.d2, msg: 'Du hast die Durchmesser verglichen. Es zählen die Flächen, also d_1² : d_2².' },
      { ask: 1, v: v1, msg: 'Nur Q bleibt gleich. Im engen Teil fliesst das Öl schneller.' },
      { ask: 1, v: (v1 * v1) / v2, msg: 'Umgekehrt: Im engen Teil fliesst das Öl schneller.' },
    ]; },
    tipps: () => ['In jedem Teil fliesst pro Minute gleich viel Öl: Q_1 = Q_2.', 'v = Q : A. Rechne Q in cm³/s und A in cm². Das gibt cm/s.', 'Kontinuitätsgleichung: A_1 · v_1 = A_2 · v_2.'],
    loesung: (p) => { const q = (p.Q * 1000) / 60, A1 = kreis(p.d1 / 10), A2 = kreis(p.d2 / 10); return [
      `Formeln: ${eq(`${v('Q')} = A · ${v('v')}`)} &nbsp; ${eq(`A_1 · ${v('v_1')} = A_2 · ${v('v_2')}`)}`,
      `Volumenstrom: ${eq(`${v('Q')} = ${fmt(p.Q * 1000)} cm³ : 60 s = ${u(q, 'cm³/s')}`)}`,
      `a) ${eq(`${v('v_1')} = ${u(q, 'cm³/s')} : ${u(A1, 'cm²')} = ${u(q / A1, 'cm/s')} = ${v(u(q / A1 / 100, 'm/s'))}`)}`,
      `b) ${eq(`${v('v_2')} = ${u(q, 'cm³/s')} : ${u(A2, 'cm²')} = ${u(q / A2, 'cm/s')} = ${v(u(q / A2 / 100, 'm/s'))}`)}`,
      `Kontrolle: ${eq(`${v('v_2')} : ${v('v_1')} = ${l('d_1')}² : ${l('d_2')}² = ${fmt((p.d1 / p.d2) ** 2)}`)}`,
    ]; },
  }),
  task({
    id: 'dr21', karte: 'strom', stufe: 2, familie: 'rechnen', title: 'Vorlauf und Rücklauf', src: RB + '103 und 104',
    gen: buch({ ...ZYL[2], Q: 25, s: 400 }, () => ({ ...pick(ZYL), Q: pick([10, 15, 20, 30]), s: pick([200, 300, 500]) })),
    draw: (p) => B.zylinder({ D: p.D, d: p.d, masse: [`⌀${p.D}`, `⌀${p.d}`], tl: `Q = ${p.Q} l/min`, aus: ['v_V = ?', ring(p.D, p.d)], zurueck: ['v_R = ?', kreis(p.D)], alsV: true }),
    text: (p) => `Eine Pumpe liefert ${v('Q = ' + u(p.Q, 'l/min'))} an einen Zylinder (${l('D = ' + u(p.D, 'mm'))}, ${l('d = ' + u(p.d, 'mm'))}, Hub ${l('s = ' + u(p.s, 'mm'))}). Im Vorlauf fliesst das Öl auf die Kolbenseite, im Rücklauf auf die Stangenseite.`,
    asks: (p) => { const a = (p.Q * 1000) / kreis(p.D), b = (p.Q * 1000) / ring(p.D, p.d); return [{ k: 'a) v_V Vorlauf', unit: 'm/min', v: a }, { k: 'b) v_R Rücklauf', unit: 'm/min', v: b }, { k: 'c) Zeit Vorlauf', unit: 's', v: ((p.s / 1000) * 60) / a }]; },
    fehler: (p) => { const a = (p.Q * 1000) / kreis(p.D), b = (p.Q * 1000) / ring(p.D, p.d); return [
      { ask: 0, v: a * 10, msg: 'Das sind dm/min. Für m/min noch durch 10.' },
      { ask: 0, v: a * 100, msg: 'Das sind cm/min. Für m/min noch durch 100.' },
      { ask: 0, v: a / 4, msg: 'Du hast den Durchmesser als Radius genommen. A = π · D² : 4.' },
      { ask: 1, v: a, msg: 'Ringfläche vergessen: Auf der Stangenseite hat weniger Öl Platz.' },
      { ask: 1, v: (p.Q * 1000) / kreis(p.D - p.d), msg: 'Zuerst quadrieren, dann abziehen: D² − d².' },
      { ask: 1, v: (a * a) / b, msg: 'Umgekehrt: Die kleinere Fläche gibt die grössere Geschwindigkeit.' },
      { ask: 2, v: p.s / 1000 / a, msg: 'Das sind Minuten. Für Sekunden mal 60.' },
    ]; },
    tipps: () => ['v = Q : A. Der Kolben ist so schnell, wie das Öl den Raum füllt.', 'Rechne in dm: 1 l = 1 dm³, A in dm², v in dm/min. Dann durch 10 für m/min.', 'Rücklauf: Ringfläche. Zeit: t = s : v, dann Minuten mal 60.'],
    loesung: (p) => { const A1 = kreis(p.D / 100), A2 = ring(p.D / 100, p.d / 100), a = p.Q / A1, b = p.Q / A2; return [
      `Formeln: ${eq(`${v('v')} = ${v('Q')} : A`)} &nbsp; ${eq(`t = ${l('s')} : ${v('v')}`)}`,
      `a) ${eq(`A_1 = π · ${l('D')}² : 4 = ${u(A1, 'dm²', 3)}`)} &nbsp; ${eq(`${v('v_V')} = ${u(p.Q, 'dm³/min')} : ${u(A1, 'dm²', 3)} = ${u(a, 'dm/min')} = ${v(u(a / 10, 'm/min'))}`)}`,
      `b) ${eq(`A_2 = π · (${l('D')}² − ${l('d')}²) : 4 = ${u(A2, 'dm²', 3)}`)} &nbsp; ${eq(`${v('v_R')} = ${u(p.Q, 'dm³/min')} : ${u(A2, 'dm²', 3)} = ${v(u(b / 10, 'm/min'))}`)}`,
      `c) ${eq(`t = ${u(p.s / 1000, 'm')} : ${u(a / 10, 'm/min')} · 60 s/min = ${u(((p.s / 1000) * 600) / a, 's')}`)}`,
      'Der Rücklauf ist schneller, dafür ist die Kraft kleiner.',
    ]; },
  }),
  task({
    id: 'dr22', karte: 'strom', stufe: 1, familie: 'waswaere', title: 'Halber Durchmesser', src: 'Kreativ · Was wäre wenn',
    gen: () => ({ o: ord(3, 3), w: pick([0, 1]) }),
    draw: () => B.rohr({ d1: 40, d2: 20, m1: 'd', m2: 'd : 2', v1: 'v_1', v2: 'v_2', pfeile: false }),
    text: () => 'Durch dieses Rohr fliesst Öl. Rechts ist der Innendurchmesser halb so gross wie links. Antworte ohne Taschenrechner.',
    asks: (p) => [
      W('a) v_2 ist', p.o[0], 'viermal so gross wie v_1', [['doppelt so gross wie v_1', 'Die Fläche hängt vom Quadrat ab: Halber Durchmesser gibt einen Viertel der Fläche.'], ['halb so gross wie v_1', 'Im engen Teil muss das Öl schneller fliessen, nicht langsamer.']]),
      W('b) Der Volumenstrom Q rechts ist', p.o[1], 'gleich gross wie links', [['viermal so klein wie links', 'Öl verschwindet nicht. Was links hineinfliesst, kommt rechts heraus.'], ['viermal so gross wie links', 'Nur die Geschwindigkeit wächst. Die Menge pro Minute bleibt gleich.']]),
      p.w ? RF('c) «Für die halbe Geschwindigkeit braucht man den doppelten Durchmesser.»', false, 'Für die halbe Geschwindigkeit braucht es die doppelte Fläche. Der Durchmesser wächst nur mit √2, also etwa 1,41-mal.')
        : RF('c) «Drückt man den Gartenschlauch vorne zu, spritzt das Wasser schneller heraus.»', true, 'Doch: Der Querschnitt wird kleiner, also wird das Wasser dort schneller.'),
    ],
    tipps: () => ['In jedem Querschnitt fliesst gleich viel Öl pro Sekunde.', 'A_1 · v_1 = A_2 · v_2. Wie viel kleiner ist A_2?', 'A = π · d² : 4. Halber Durchmesser: (1/2)² = 1/4 der Fläche.'],
    loesung: (p) => [
      `Formel: ${eq(`A_1 · ${v('v_1')} = A_2 · ${v('v_2')}`)}`,
      'a) Halber Durchmesser gibt einen Viertel der Fläche. Also ist v_2 viermal so gross.',
      'b) Q ist in jedem Querschnitt gleich. Das sagt die Kontinuitätsgleichung.',
      p.w ? 'c) Falsch: Doppelter Durchmesser gäbe die vierfache Fläche und nur noch einen Viertel der Geschwindigkeit.' : 'c) Richtig: kleinere Öffnung, grössere Geschwindigkeit.',
    ],
    loesungsbild: () => B.rohr({ d1: 40, d2: 20, m1: 'd', m2: 'd : 2', v1: 'v_1', v2: 'v_2 = 4 · v_1' }),
  }),

  // ---------- Leistung ----------
  task({
    id: 'dr23', karte: 'leistung', stufe: 2, familie: 'rechnen', title: 'Pumpe und Motor', src: RB + '103 und 105',
    gen: buch({ n: 1450, V: 16, p: 100, e: 0.82 }, () => ({ n: pick([950, 1450, 2900]), V: pick([8, 11, 14, 19]), p: pick([60, 80, 120, 150]), e: pick([0.75, 0.8, 0.85]) })),
    draw: (p) => B.aggregat({ mot: `n = ${p.n}/min`, P1: 'P_1 = ?', nP: `η = ${fmt(p.e)}`, Q: 'Q = ?', p: `p_e = ${p.p} bar`, P2: 'P_2 = ?' }),
    text: (p) => `Eine Pumpe fördert pro Umdrehung V = ${u(p.V, 'cm³')} Öl und dreht mit ${v('n = ' + u(p.n, '1/min'))}. Der Druck ist ${v('p_e = ' + u(p.p, 'bar'))}, der Wirkungsgrad η = ${fmt(p.e)}. Berechne den Volumenstrom, die abgegebene Leistung P_2 und die zugeführte Leistung P_1.`,
    asks: (p) => { const Q = (p.n * p.V) / 1000, P = (Q * p.p) / 600; return [{ k: 'a) Q', unit: 'l/min', v: Q }, { k: 'b) P_2', unit: 'kW', v: P }, { k: 'c) P_1', unit: 'kW', v: P / p.e }]; },
    fehler: (p) => { const Q = (p.n * p.V) / 1000, P = (Q * p.p) / 600; return [
      { ask: 0, v: Q * 10, msg: '1 l sind 1000 cm³. Du hast durch 100 geteilt.' },
      { ask: 1, v: P * 10, msg: 'Die Zahl im Nenner ist 600, nicht 60.' },
      { ask: 1, v: Q * p.p, msg: 'l/min mal bar gibt noch keine kW. Teile durch 600.' },
      { ask: 2, v: P * p.e, msg: 'Die Pumpe hat Verluste. Man muss mehr hineinstecken: durch η teilen.' },
      { ask: 2, v: P, msg: 'Das ist die abgegebene Leistung. Es fehlt der Wirkungsgrad.' },
    ]; },
    tipps: () => ['Pro Umdrehung fliesst V. Pro Minute also Q = n · V.', 'P = Q · p_e : 600 mit Q in l/min und p_e in bar. Das Resultat ist in kW.', 'Zugeführt ist mehr als abgegeben: P_1 = P_2 : η.'],
    loesung: (p) => { const Q = (p.n * p.V) / 1000, P = (Q * p.p) / 600; return [
      `Formeln: ${eq(`${v('Q')} = n · V`)} &nbsp; ${eq(`${v('P_2')} = ${v('Q')} · ${v('p_e')} : 600`)} &nbsp; ${eq(`${v('P_1')} = ${v('P_2')} : η`)}`,
      `a) ${eq(`${v('Q')} = ${u(p.n, '1/min')} · ${u(p.V, 'cm³')} = ${u(p.n * p.V, 'cm³/min')} = ${v(u(Q, 'l/min'))}`)}`,
      `b) ${eq(`${v('P_2')} = ${fmt(Q)} · ${p.p} : 600 = ${v(u(P, 'kW'))}`)}`,
      `c) ${eq(`${v('P_1')} = ${u(P, 'kW')} : ${fmt(p.e)} = ${v(u(P / p.e, 'kW'))}`)}`,
      'Die 600 steckt in den Einheiten: 1 l/min · 1 bar = 1/600 kW.',
    ]; },
  }),
  task({
    id: 'dr24', karte: 'leistung', stufe: 3, familie: 'kette', title: 'Vom Zylinder zur Pumpe', src: RB + '292',
    gen: buch({ ...ZYL[3], F: 70, vv: 5, n: 0.88 }, () => ({ ...pick([ZYL[2], ZYL[3]]), F: pick([30, 40, 50]), vv: pick([3, 4, 6]), n: pick([0.85, 0.9]) })),
    draw: (p) => B.zylinder({ D: p.D, d: p.d, masse: [`⌀${p.D}`, `⌀${p.d}`], tl: 'Q = ?, p_e = ?', aus: [`F = ${p.F} kN`, 1] }),
    text: (p) => `Ein Vorschubzylinder (${l('D = ' + u(p.D, 'mm'))}) soll mit ${v('v = ' + u(p.vv, 'm/min'))} ausfahren und dabei ${f('F = ' + u(p.F, 'kN'))} drücken. Sein Wirkungsgrad ist η = ${fmt(p.n)}. Welchen Volumenstrom, welchen Druck und welche Leistung muss die Pumpe abgeben?`,
    asks: (p) => { const A = kreis(p.D), Q = (A * p.vv) / 1000, q = (p.F * 1e4) / (A * p.n); return [{ k: 'a) Q', unit: 'l/min', v: Q }, { k: 'b) p_e', unit: 'bar', v: q }, { k: 'c) P', unit: 'kW', v: (Q * q) / 600 }]; },
    fehler: (p) => { const A = kreis(p.D), Q = (A * p.vv) / 1000, q = (p.F * 1e4) / (A * p.n); return [
      { ask: 0, v: Q / 10, msg: 'v muss in dm/min stehen: 1 m/min = 10 dm/min.' },
      { ask: 0, v: (ring(p.D, p.d) * p.vv) / 1000, msg: 'Beim Ausfahren zählt die volle Kolbenfläche, nicht der Ring.' },
      { ask: 1, v: q / 10, msg: 'Das sind N/mm². 1 N/mm² sind 10 bar.' },
      { ask: 1, v: q * p.n, msg: 'Der Wirkungsgrad fehlt. Wegen der Reibung braucht es mehr Druck.' },
      { ask: 2, v: (p.F * p.vv) / 60, msg: 'Das ist die Leistung an der Stange (F · v). Die Pumpe muss wegen der Reibung mehr leisten.' },
      { ask: 2, v: (Q * q) / 60, msg: 'Die Zahl im Nenner ist 600, nicht 60.' },
    ]; },
    tipps: () => ['Geschwindigkeit bestimmt den Volumenstrom. Kraft bestimmt den Druck.', 'Q = A · v (A in dm², v in dm/min) und p_e = F : (A · η).', 'P = Q · p_e : 600. Kontrolle: F · v : η gibt dasselbe.'],
    loesung: (p) => { const A = kreis(p.D), Q = (A * p.vv) / 1000, q = (p.F * 1e4) / (A * p.n); return [
      `Formeln: ${eq(`${v('Q')} = A · ${v('v')}`)} &nbsp; ${eq(`${v('p_e')} = ${f('F')} : (A · η)`)} &nbsp; ${eq(`${v('P')} = ${v('Q')} · ${v('p_e')} : 600`)}`,
      `Fläche: ${eq(`A = π · ${l('D')}² : 4 = ${u(A, 'mm²')} = ${u(A / 1e4, 'dm²', 3)}`)}`,
      `a) ${eq(`${v('Q')} = ${u(A / 1e4, 'dm²', 3)} · ${u(p.vv * 10, 'dm/min')} = ${v(u(Q, 'l/min'))}`)}`,
      `b) ${eq(`${v('p_e')} = ${u(p.F * 1000, 'N')} : (${u(A, 'mm²')} · ${fmt(p.n)}) = ${u(q / 10, 'N/mm²')} = ${v(u(q, 'bar'))}`)}`,
      `c) ${eq(`${v('P')} = ${fmt(Q)} · ${fmt(q)} : 600 = ${v(u((Q * q) / 600, 'kW'))}`)}`,
      `Kontrolle: ${eq(`${f('F')} · ${v('v')} : η = ${p.F} kN · ${p.vv} m : 60 s : ${fmt(p.n)} = ${u((p.F * p.vv) / 60 / p.n, 'kW')}`)}`,
    ]; },
  }),
  task({
    id: 'dr25', karte: 'leistung', stufe: 2, familie: 'umgekehrt', title: 'Schafft das der Motor?', src: 'Kreativ · Umgekehrt',
    gen: () => ({ P: pick([2.2, 3, 4, 5.5]), Q: pick([12, 16, 20, 25]), e: pick([0.75, 0.8, 0.85]), o: ord(3) }),
    draw: (p) => B.aggregat({ P1: `${fmt(p.P)} kW`, nP: `η = ${fmt(p.e)}`, Q: `Q = ${p.Q} l/min`, p: 'p_e = ?' }),
    text: (p) => `Ein Motor gibt höchstens ${v(u(p.P, 'kW'))} an die Pumpe ab. Die Pumpe fördert ${v('Q = ' + u(p.Q, 'l/min'))} und hat den Wirkungsgrad η = ${fmt(p.e)}. Bis zu welchem Druck reicht der Motor?`,
    asks: (p) => [
      { k: 'a) p_e höchstens', unit: 'bar', v: (600 * p.P * p.e) / p.Q },
      W('b) Man will den doppelten Volumenstrom mit dem gleichen Motor. Der erreichbare Druck wird', p.o[0], 'halb so gross', [['doppelt so gross', 'Die Leistung ist begrenzt. Q mal p_e muss gleich bleiben.'], ['nicht anders', 'Mehr Q braucht mehr Leistung. Die hat der Motor nicht, also muss der Druck sinken.']]),
    ],
    fehler: (p) => [
      { ask: 0, v: (600 * p.P) / p.Q, msg: 'Der Wirkungsgrad fehlt. Nur ein Teil der Leistung kommt im Öl an.' },
      { ask: 0, v: (600 * p.P) / p.e / p.Q, msg: 'Du hast durch η geteilt. Das Öl bekommt weniger Leistung, nicht mehr: mal η.' },
      { ask: 0, v: (60 * p.P * p.e) / p.Q, msg: 'Die Zahl in der Formel ist 600, nicht 60.' },
    ],
    tipps: () => ['Zuerst: Wie viel Leistung kommt im Öl an? P_2 = P_1 · η.', 'Stelle P_2 = Q · p_e : 600 nach p_e um.', 'p_e = 600 · P_2 : Q.'],
    loesung: (p) => [
      `Formeln: ${eq(`${v('P_2')} = ${v('P_1')} · η`)} &nbsp; ${eq(`${v('p_e')} = 600 · ${v('P_2')} : ${v('Q')}`)}`,
      eq(`${v('P_2')} = ${u(p.P, 'kW')} · ${fmt(p.e)} = ${u(p.P * p.e, 'kW')}`),
      `a) ${eq(`${v('p_e')} = 600 · ${fmt(p.P * p.e)} : ${p.Q} = ${v(u((600 * p.P * p.e) / p.Q, 'bar'))}`)}`,
      'b) Bei gleicher Leistung gilt: doppelter Volumenstrom, halber Druck. Darum schaltet man an Pressen für den Eilgang viel Öl mit wenig Druck, zum Pressen wenig Öl mit viel Druck.',
    ],
  }),

  // ---------- Gase ----------
  task({
    id: 'dr26', karte: 'gas', stufe: 2, familie: 'rechnen', title: 'Luft zusammendrücken', src: TB + '40',
    gen: buch({ V1: 12, V2: 4, p: 2 }, () => pick([{ V1: 10, V2: 4, p: 1 }, { V1: 15, V2: 5, p: 3 }, { V1: 8, V2: 2, p: 1 }, { V1: 12, V2: 6, p: 4 }])),
    draw: (p) => B.verdichten({ V1: p.V1, V2: p.V2, a: [`V_1 = ${p.V1} dm³`, `p_e1 = ${p.p} bar`], b: [`V_2 = ${p.V2} dm³`, 'p_e2 = ?'] }),
    text: (p) => `In einem Zylinder sind ${'V_1 = ' + u(p.V1, 'dm³')} Luft mit ${v('p_e1 = ' + u(p.p, 'bar'))} Überdruck. Der Kolben drückt sie langsam auf ${'V_2 = ' + u(p.V2, 'dm³')} zusammen. Die Temperatur bleibt gleich, der Luftdruck ist 1 bar. Wie gross ist der Druck danach?`,
    asks: (p) => { const a = ((p.p + 1) * p.V1) / p.V2; return [{ k: 'a) p_abs2', unit: 'bar', v: a }, { k: 'b) p_e2', unit: 'bar', v: a - 1 }]; },
    fehler: (p) => { const a = ((p.p + 1) * p.V1) / p.V2; return [
      { ask: 0, v: (p.p * p.V1) / p.V2, msg: 'Du hast mit dem Überdruck gerechnet. Im Gasgesetz steht immer der absolute Druck.' },
      { ask: 0, v: ((p.p + 1) * p.V2) / p.V1, msg: 'Umgekehrt: Weniger Platz heisst mehr Druck.' },
      { ask: 1, v: a, msg: 'Das ist der absolute Druck. Für den Überdruck 1 bar abziehen.' },
      { ask: 1, v: (p.p * p.V1) / p.V2, msg: 'Du hast mit dem Überdruck gerechnet. Zuerst in den absoluten Druck umrechnen.' },
    ]; },
    tipps: () => ['Im Gasgesetz gilt nur der absolute Druck. Rechne p_e1 zuerst um.', 'Bei gleicher Temperatur: p_abs1 · V_1 = p_abs2 · V_2.', 'Am Schluss wieder 1 bar abziehen für den Überdruck.'],
    loesung: (p) => { const a = ((p.p + 1) * p.V1) / p.V2; return [
      `Formel: ${eq(`${v('p_abs1')} · V_1 = ${v('p_abs2')} · V_2`)}`,
      eq(`${v('p_abs1')} = ${v('p_e1')} + ${v('p_amb')} = ${p.p} bar + 1 bar = ${u(p.p + 1, 'bar')}`),
      `a) ${eq(`${v('p_abs2')} = ${v('p_abs1')} · V_1 : V_2 = ${u(p.p + 1, 'bar')} · ${p.V1} : ${p.V2} = ${v(u(a, 'bar'))}`)}`,
      `b) ${eq(`${v('p_e2')} = ${u(a, 'bar')} − 1 bar = ${v(u(a - 1, 'bar'))}`)}`,
      'Im Bild sind beide Male gleich viele Teilchen. Sie stossen auf kleinem Raum öfter an die Wand.',
    ]; },
  }),
  task({
    id: 'dr27', karte: 'gas', stufe: 2, familie: 'rechnen', title: 'Gasflasche in der Sonne', src: TB + '40',
    gen: buch({ p: 200, t1: 10, t2: 50 }, () => ({ p: pick([120, 150, 180]), t1: pick([5, 15, 20]), t2: pick([45, 55, 60]) })),
    draw: (p) => B.flaschen({ p1: p.p, p2: ((p.p + 1) * (p.t2 + 273)) / (p.t1 + 273) - 1, a: [`t_1 = ${p.t1} °C`, `p_e1 = ${p.p} bar`], b: [`t_2 = ${p.t2} °C`, 'p_e2 = ?'] }),
    text: (p) => `Das Manometer einer Gasflasche zeigt bei ${p.t1} °C ${v('p_e1 = ' + u(p.p, 'bar'))}. In der Sonne wird die Flasche ${p.t2} °C warm. Das Volumen bleibt gleich, der Luftdruck ist 1 bar. Was zeigt das Manometer jetzt?`,
    asks: (p) => { const q = (p.t2 + 273) / (p.t1 + 273), a = (p.p + 1) * q; return [{ k: 'a) T_2', unit: 'K', v: p.t2 + 273, tol: 0.002 }, { k: 'b) p_e2', unit: 'bar', v: a - 1 }, { k: 'c) Druckanstieg Δp', unit: 'bar', v: a - 1 - p.p, tol: 0.03 }]; },
    fehler: (p) => { const a = (p.p + 1) * ((p.t2 + 273) / (p.t1 + 273)); return [
      { ask: 0, v: p.t2, msg: 'Das ist die Temperatur in °C. Für K zählst du 273 dazu.' },
      { ask: 1, v: (p.p + 1) * (p.t2 / p.t1) - 1, msg: 'Du hast mit °C gerechnet. Im Gasgesetz steht die absolute Temperatur in K.' },
      { ask: 1, v: (p.p + 1) * ((p.t1 + 273) / (p.t2 + 273)) - 1, msg: 'Umgekehrt: Wärmeres Gas hat mehr Druck.' },
      { ask: 2, v: a - 1, msg: 'Das ist der neue Druck. Gefragt ist nur der Anstieg.' },
    ]; },
    tipps: () => ['Rechne beide Temperaturen in Kelvin um: T = t + 273.', 'Gleiches Volumen: p_abs2 = p_abs1 · T_2 : T_1.', 'Druck zuerst absolut (+ 1 bar), am Schluss wieder als Überdruck (− 1 bar).'],
    loesung: (p) => { const T1 = p.t1 + 273, T2 = p.t2 + 273, a = ((p.p + 1) * T2) / T1; return [
      `Formel: ${eq(`${v('p_abs1')} : T_1 = ${v('p_abs2')} : T_2`)}`,
      `a) ${eq(`T_1 = (${p.t1} + 273) K = ${T1} K`)} &nbsp; ${eq(`T_2 = (${p.t2} + 273) K = ${T2} K`)}`,
      eq(`${v('p_abs2')} = ${v('p_abs1')} · T_2 : T_1 = ${p.p + 1} bar · ${T2} K : ${T1} K = ${u(a, 'bar')}`),
      `b) ${eq(`${v('p_e2')} = ${u(a, 'bar')} − 1 bar = ${v(u(a - 1, 'bar'))}`)}`,
      `c) ${eq(`Δp = ${u(a - 1, 'bar')} − ${u(p.p, 'bar')} = ${v(u(a - 1 - p.p, 'bar'))}`)}`,
      'Warnung: Gasflaschen nie in der Sonne oder neben Heizungen stehen lassen.',
    ]; },
  }),
  task({
    id: 'dr28', karte: 'gas', stufe: 3, familie: 'kette', title: 'Luftverbrauch eines Zylinders', src: RB + '99',
    gen: buch({ D: 63, s: 100, n: 30, p: 6 }, () => ({ D: pick([40, 50, 80]), s: pick([80, 150, 200]), n: pick([20, 40, 50]), p: pick([4, 5, 6]) })),
    draw: (p) => B.zylinder({ D: p.D, d: p.D * 0.32, medium: 'luft', feder: true, masse: [`⌀${p.D}`], tl: `p_e = ${p.p} bar`, h: 290 }),
    text: (p) => `Ein einfach wirkender Druckluftzylinder mit Rückstellfeder (${l('D = ' + u(p.D, 'mm'))}, Hub ${l('s = ' + u(p.s, 'mm'))}) macht ${v('n = ' + u(p.n, 'Hübe'))} pro Minute bei ${v('p_e = ' + u(p.p, 'bar'))}. Wie viel Luft saugt der Verdichter dafür an? Der Luftdruck ist 1 bar.`,
    asks: (p) => { const V = (kreis(p.D / 10) * p.s) / 1e4; return [{ k: 'a) Füllung V pro Hub', unit: 'l', v: V, d: 3 }, { k: 'b) Luftverbrauch Q', unit: 'l/min', v: V * p.n * (p.p + 1) }]; },
    fehler: (p) => { const V = (kreis(p.D / 10) * p.s) / 1e4, Q = V * p.n * (p.p + 1); return [
      { ask: 0, v: 4 * V, msg: 'Du hast den Durchmesser als Radius genommen. A = π · D² : 4.' },
      { ask: 0, v: V * 1000, msg: 'Das sind cm³. 1000 cm³ sind 1 l.' },
      { ask: 1, v: V * p.n, msg: 'Das ist die verdichtete Luft. Angesaugt wird mehr: mal (p_e + p_amb) : p_amb.' },
      { ask: 1, v: V * p.n * p.p, msg: 'Nimm den absoluten Druck: p_e + p_amb, nicht nur p_e.' },
      { ask: 1, v: Q * 2, msg: 'Verdoppeln muss man nur beim doppelt wirkenden Zylinder.' },
    ]; },
    tipps: () => ['Rechne zuerst das Volumen eines Hubs: A · s in cm³, dann durch 1000 für l.', 'Im Zylinder ist die Luft verdichtet. Entspannt braucht sie (p_e + p_amb) : p_amb mal so viel Platz.', 'Q = A · s · n · (p_e + p_amb) : p_amb.'],
    loesung: (p) => { const A = kreis(p.D / 10), V = (A * p.s) / 1e4; return [
      `Formel: ${eq(`${v('Q')} = A · ${l('s')} · n · (${v('p_e')} + ${v('p_amb')}) : ${v('p_amb')}`)}`,
      `a) ${eq(`V = A · ${l('s')} = ${u(A, 'cm²')} · ${u(p.s / 10, 'cm')} = ${u(V * 1000, 'cm³')} = ${u(V, 'l', 3)}`)}`,
      `b) ${eq(`${v('Q')} = ${u(V, 'l', 3)} · ${p.n}/min · (${p.p} + 1) bar : 1 bar = ${v(u(V * p.n * (p.p + 1), 'l/min'))}`)}`,
      'Ein doppelt wirkender Zylinder braucht rund doppelt so viel, weil auch der Rückweg Luft kostet.',
    ]; },
  }),
];

export const AUFGABEN: Task[] = sauber(LISTE);
