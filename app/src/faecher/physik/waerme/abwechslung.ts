// «Abwechslung Runde 1» Wärme (22.12.2026): bewusst andere Aufgabenformen (Versuchstabelle, nur Text mit eigener Skizze,
// Werte selbst aus dem Tabellenbuch holen, Anzahl gesucht, Einheiten zuordnen).
// Aufgabenlogik nach Arbeitsbuch Physik 2018, 5.1, 5.2 und 5.4. Eigene Texte und Bilder.
// Stoffwerte: Tabellenbuch Metall S. 124–125 (fest, flüssig), Heizwert S. 52. Das Arbeitsbuch rechnet teils mit anderen
// Stoffwerten (Stahl c = 0,46 statt 0,49, Erdgas 38 statt 36 MJ/m³), darum weichen die Resultate etwas ab (Test: abwechslung-waerme-buch).
import { task, type Task } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { CW, QS } from './aufgaben';
import * as B from './bilder';
import * as A from './bilder-abwechslung';

const AP = 'nach Arbeitsbuch Physik ', TB = 'Tabellenbuch Metall, S. ';
const u = (x: number, e: string, d?: number) => `${fmt(x, d).replace('-', '−')} ${e}`;
const C = (x: number, d?: number) => u(x, '°C', d);
const cE = 'kJ/(kg · K)';
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

/** Tabellenbuch S. 124: Eis, mittlere spezifische Wärmekapazität in kJ/(kg · K) */
const C_EIS = 2.09;
/** Tabellenbuch S. 125: Dichte Stahl, unlegiert in kg/dm³ */
const RHO_STAHL = 7.85;
/** Härteöl: Buchwerte Rechenbuch S. 135 Nr. 3 und Arbeitsbuch Physik S. 111 (Dichte in kg/dm³, c in kJ/(kg · K)); stehen im Aufgabentext */
const OEL = { rho: 0.91, c: 1.8 };
/** Tabellenbuch S. 52: spezifischer Heizwert Erdgas 34 … 36 MJ/m³, oberer Wert */
const HI_ERDGAS = 36;
/** Tabellenbuch S. 124–125: Längenausdehnungskoeffizient α_l in 10⁻⁶ 1/K */
const STAEBE = [{ n: 'Titan', a: 9 }, { n: 'Stahl, unlegiert', a: 11.9 }, { n: 'Kupfer', a: 16.8 }, { n: 'CuZn-Legierung', a: 18.5 }, { n: 'Aluminium', a: 23.8 }] as const;

// ---------- wa40: Versuchstabelle ----------
interface P40 { L: number; t1: number; t2: number; w: number[]; dl: number[]; o: number[][] }
const alpha = (p: P40, i: number) => (p.dl[i] / (p.L * (p.t2 - p.t1))) * 1e6;
const zuord = (p: P40, i: number, k: string) =>
  W(k, p.o[i], STAEBE[p.w[i]].n, STAEBE.filter((_, j) => j !== p.w[i]).map((x) => [x.n, `${x.n} hat im Tabellenbuch α_l = ${fmt(x.a)} · 10⁻⁶ 1/K. Das liegt weiter weg von deinem Wert.`]));
const WA40 = task<P40>({
  id: 'wa40', karte: 'dehnung', stufe: 2, familie: 'umgekehrt', title: 'Versuch: Drei Stäbe, drei Werkstoffe', src: `${AP}108/3; Werte: ${TB}124–125`,
  gen: erst<P40>({ L: 720, t1: 24, t2: 98, w: [0, 1, 2], dl: [0.48, 0.64, 0.89], o: ord(5, 5, 5) }, () => {
    const L = pick([600, 750, 800, 1000]), t1 = pick([18, 20, 22]), t2 = pick([90, 95, 98]), w = mischen([0, 1, 2, 3, 4]).slice(0, 3);
    return { L, t1, t2, w, dl: w.map((i) => Math.round(STAEBE[i].a * 1e-6 * L * (t2 - t1) * 100) / 100), o: ord(5, 5, 5) };
  }),
  text: (p) => `Im Labor liegen drei Stäbe ohne Beschriftung. Jeder ist bei ${C(p.t1)} genau ${l(u(p.L, 'mm'))} lang. Alle werden auf ${C(p.t2)} erwärmt. Die Messuhr zeigt:${
    tab(['Stab', 'Δl in mm'], p.dl.map((d, i) => [String(i + 1), d.toFixed(2).replace('.', ',')]))}a) bis c) Rechne für jeden Stab den Längenausdehnungskoeffizienten α_l in 10⁻⁶ 1/K. d) und e) Suche im Tabellenbuch (Stoffwerte von festen Stoffen) den Werkstoff, der am besten passt.`,
  asks: (p) => [
    ...[0, 1, 2].map((i) => ({ k: `${'abc'[i]}) α_l Stab ${i + 1}`, unit: '10⁻⁶ 1/K', v: alpha(p, i), d: 1 })),
    zuord(p, 0, 'd) Stab 1 ist aus'), zuord(p, 2, 'e) Stab 3 ist aus'),
  ],
  fehler: (p) => [0, 1, 2].flatMap((i) => [
    { ask: i, v: (p.dl[i] / (p.L * p.t2)) * 1e6, msg: `Δt ist der Unterschied: ${p.t2} − ${p.t1} = ${p.t2 - p.t1} K.` },
    { ask: i, v: p.dl[i] / (p.L * (p.t2 - p.t1)), msg: 'Richtig gerechnet, aber die Antwort soll in 10⁻⁶ 1/K stehen: mal 1 000 000.' },
    { ask: i, v: (p.L * (p.t2 - p.t1)) / p.dl[i], msg: 'Kehrwert: α_l = Δl : (l_1 · Δt).' },
  ]),
  tipps: (p) => ['Je mehr sich der Stab dehnt, desto grösser ist α_l. Alle anderen Werte sind gleich.', `Umstellen: α_l = Δl : (l_1 · Δt). Δt = ${p.t2 - p.t1} K, beide Längen in mm.`, 'Tabellenbuch: 0,000 0119 1/K ist dasselbe wie 11,9 · 10⁻⁶ 1/K. Kleine Abweichungen kommen vom Messen.'],
  loesung: (p) => [
    `${eq(`${l('Δl')} = α_l · ${l('l_1')} · Δt`)} umgestellt ${eq(`α_l = ${l('Δl')} : (${l('l_1')} · Δt)`)}`,
    eq(`Δt = ${p.t2} °C − ${p.t1} °C = ${p.t2 - p.t1} K`),
    ...[0, 1, 2].map((i) => `${'abc'[i]}) ${eq(`α_l = ${u(p.dl[i], 'mm')} : (${p.L} mm · ${p.t2 - p.t1} K) = <b>${fmt(alpha(p, i), 1)} · 10⁻⁶ 1/K</b>`)}`),
    tab(['Stab', 'Tabellenbuch'], p.w.map((w, i) => [String(i + 1), `${STAEBE[w].n}: ${fmt(STAEBE[w].a)}`])),
    `d) Stab 1: <b>${STAEBE[p.w[0]].n}</b>. e) Stab 3: <b>${STAEBE[p.w[2]].n}</b>. So kann man einen Werkstoff erkennen, ohne ihn zu zerstören.`,
  ],
});

// ---------- wa41: Meissel, umgekehrte Mischung, nur Text ----------
interface P41 { V: number; m: number; t1: number; t2: number; o: number[][] }
const q41 = (p: P41) => CW.wasser * p.V * (p.t2 - p.t1);
const t41 = (p: P41) => p.t2 + q41(p) / (CW.stahl * p.m);
const WA41 = task<P41>({
  id: 'wa41', karte: 'menge', stufe: 3, familie: 'umgekehrt', knobel: true, title: 'Wie heiss war der Meissel?', src: `${AP}111/13; c: ${TB}125`,
  gen: erst<P41>({ V: 8, m: 1, t1: 18, t2: 29, o: ord(3) }, () => {
    for (;;) {
      const p: P41 = { V: pick([4, 5, 6, 10, 12]), m: pick([0.5, 0.6, 0.8, 1.2, 1.5]), t1: pick([15, 16, 20]), t2: 0, o: ord(3) };
      p.t2 = p.t1 + pick([6, 7, 8, 9, 10, 12, 14]);
      if (t41(p) >= 770 && t41(p) <= 880) return p;
    }
  }),
  text: (p) => `Ein glühender Meissel aus unlegiertem Stahl ist 200 mm lang und wiegt ${u(p.m, 'kg')}. Er wird zum Härten in ${u(p.V, 'l')} Wasser getaucht. Das Wasser wird dabei von ${C(p.t1)} auf ${C(p.t2)} warm. Der Meissel hat am Schluss die gleiche Temperatur wie das Wasser. Mach zuerst eine Skizze und schreib alle Werte hinein. Die Werte c stehen im Tabellenbuch. a) Hol c für den Stahl. b) Welche Wärme nimmt das Wasser auf? c) Wie heiss war der Meissel vor dem Abschrecken (ohne Verlust gerechnet)?`,
  asks: (p) => [
    { k: 'a) c Stahl', unit: cE, v: CW.stahl }, { k: 'b) Q ins Wasser', unit: 'kJ', v: q41(p) }, { k: 'c) t des Meissels', unit: '°C', v: t41(p) },
    W('d) Beim Eintauchen verdampft etwas Wasser. In Wirklichkeit war der Meissel', p.o[0], 'noch heisser', [['weniger heiss', 'Der Dampf nimmt zusätzlich Wärme mit. Diese Wärme kam auch vom Meissel.'], ['genau so heiss', 'Verdampfen braucht Wärme. Sie fehlt in der Rechnung von b).']]),
  ],
  fehler: (p) => [
    { ask: 1, v: CW.wasser * p.V * p.t2, msg: `Δt des Wassers ist ${p.t2} − ${p.t1} = ${p.t2 - p.t1} K.` },
    { ask: 1, v: CW.stahl * p.V * (p.t2 - p.t1), msg: 'Für das Wasser brauchst du c von Wasser: 4,18 kJ/(kg · K).' },
    { ask: 2, v: t41(p) - p.t2, msg: `Das ist nur Δt des Stahls. Er kühlt bis ${C(p.t2)} ab, also noch ${p.t2} dazuzählen.` },
    { ask: 2, v: t41(p) - p.t2 + p.t1, msg: `Der Meissel endet bei ${C(p.t2)}, nicht bei ${C(p.t1)}.` },
  ],
  tipps: () => ['Skizze: Gefäss mit Wasser, darin der Meissel, Pfeil Q vom Meissel ins Wasser. Eine Angabe im Text brauchst du nicht.', 'Was der Stahl abgibt, nimmt das Wasser auf. Vom Wasser weisst du alles: Fang dort an. Q = c · m · Δt, 1 l = 1 kg.', 'Für den Stahl umstellen: Δt = Q : (c · m). Das ist die Abkühlung. Ihr Ende ist die Wassertemperatur am Schluss.'],
  loesung: (p) => {
    const Q = q41(p), dt = Q / (CW.stahl * p.m);
    return [
      `Abgegebene Wärme = aufgenommene Wärme: ${eq('c_S · m_S · (t_S − t_M) = c_W · m_W · (t_M − t_W)')}`,
      `a) Tabellenbuch: Stahl unlegiert ${eq(`c = <b>0,49 ${cE}</b>`)}, Wasser ${eq(`c = 4,18 ${cE}`)}`,
      `b) ${eq(`${v('Q')} = 4,18 · ${p.V} kg · (${p.t2} − ${p.t1}) K = ${v(`<b>${u(Q, 'kJ')}</b>`)}`)}`,
      `c) Abkühlung des Meissels: ${eq(`Δt = ${v('Q')} : (c · m) = ${u(Q, 'kJ')} : (0,49 · ${fmt(p.m)}) = ${u(dt, 'K', 0)}`)}`,
      eq(`t = ${p.t2} °C + ${u(dt, 'K', 0)} = <b>${C(dt + p.t2, 0)}</b>`),
      'd) Dampf und Gefäss nehmen auch Wärme mit. Der Meissel war in Wirklichkeit <b>noch heisser</b>. Die Länge 200 mm braucht man nicht.',
    ];
  },
  loesungsbild: (p) => A.meissel({ wasser: `${u(p.V, 'l')} Wasser`, tw: `${p.t1} °C → ${p.t2} °C`, teil: `Stahl, ${u(p.m, 'kg')}`, t1: `${C(t41(p), 0)} → ${p.t2} °C` }),
});

// ---------- wa42: Anzahl Bolzen im Härtebad ----------
interface P42 { V: number; t1: number; tm: number; d: number; l: number; t2: number; ver: number; o: number[][] }
const m42 = (p: P42) => ((Math.PI / 4) * (p.d / 100) ** 2 * (p.l / 100)) * RHO_STAHL;
const q42 = (p: P42) => OEL.c * OEL.rho * p.V * 1000 * (p.tm - p.t1);
const n42 = (p: P42, e = 1 - p.ver / 100) => q42(p) / (e * CW.stahl * m42(p) * (p.t2 - p.tm));
const WA42 = task<P42>({
  id: 'wa42', karte: 'menge', stufe: 3, familie: 'kette', knobel: true, title: 'Wie viele Bolzen dürfen ins Härtebad?', src: `${AP}112/21; ρ und c Stahl: ${TB}125`,
  // Buch: Masse 0,85 kg gegeben. Hier kommt sie aus der Zeichnung (Ø40 × 86 gibt 0,848 kg).
  gen: erst<P42>({ V: 0.8, t1: 19.5, tm: 32, d: 40, l: 86, t2: 825, ver: 11, o: ord(3) }, () => {
    for (;;) {
      const p: P42 = { V: pick([0.3, 0.4, 0.5, 0.6]), t1: pick([18, 20, 22]), tm: pick([30, 32, 35]), d: pick([30, 40, 50]), l: pick([80, 90, 100, 120]), t2: pick([800, 820, 840]), ver: pick([5, 8, 10]), o: ord(3) };
      const n = n42(p), r = n - Math.floor(n);
      if (n > 8 && n < 70 && r > 0.2 && r < 0.8) return p; // Runden darf die Anzahl nicht ändern
    }
  }),
  draw: (p) => A.haertebad({ oel: `${u(p.V, 'm³')} Härteöl`, t: C(p.t1), tm: `höchstens ${C(p.tm)}`, d: p.d, l: p.l, teil: `Stahl, ${C(p.t2)}` }),
  text: (p) => `Bolzen aus unlegiertem Stahl werden mit ${C(p.t2)} in ein Härtebad geworfen. Das Öl darf höchstens ${C(p.tm)} warm werden. Härteöl: Dichte 0,91 kg/dm³, ${eq(`c = 1,8 ${cE}`)}. ${p.ver} % der Wärme aus dem Stahl gehen verloren (Luft und Behälter), nur der Rest geht ins Öl. Weitere Werte: Bild und Tabellenbuch. a) Welche Masse hat ein Bolzen? b) Wie viel Wärme darf das Öl aufnehmen? c) Wie viele Bolzen dürfen höchstens hinein?`,
  asks: (p) => [
    { k: 'a) Masse m', unit: 'kg', v: m42(p), d: 3 }, { k: 'b) Q ins Öl', unit: 'MJ', v: q42(p) / 1000, d: 2 }, { k: 'c) Anzahl', unit: 'Bolzen', v: Math.floor(n42(p)), exakt: true, tol: 0.001, d: 0 },
    W('d) Das Resultat ist keine ganze Zahl. Du musst', p.o[0], 'immer abrunden', [['immer aufrunden', 'Ein Bolzen mehr macht das Öl zu heiss. Aufrunden gilt bei «mindestens», zum Beispiel bei der Anzahl Schrauben.'], ['normal runden', `Auch bei ,8 wäre ein ganzer Bolzen mehr zu viel. Das Öl würde wärmer als ${C(p.tm)}.`]]),
  ],
  fehler: (p) => [
    { ask: 0, v: m42(p) * 4, msg: 'Kreisfläche: A = π · d² : 4. Du hast d wie einen Radius eingesetzt.' },
    { ask: 1, v: (OEL.c * p.V * 1000 * (p.tm - p.t1)) / 1000, msg: '1 dm³ Öl wiegt nur 0,91 kg. Rechne zuerst die Masse des Öls.' },
    { ask: 2, v: Math.ceil(n42(p)), msg: `Mit diesem Bolzen wird das Öl wärmer als ${C(p.tm)}. Abrunden.` },
    { ask: 2, v: Math.floor(n42(p, 1)), msg: `Der Verlust fehlt: Nur ${100 - p.ver} % der Wärme gehen ins Öl.` },
    { ask: 2, v: Math.floor(n42(p, 1 / (1 - p.ver / 100))), msg: 'Verlust falsch herum. Ein Bolzen heizt das Öl weniger, also dürfen mehr hinein als ohne Verlust.' },
  ],
  tipps: () => ['Drei Schritte: Masse eines Bolzens, erlaubte Wärme im Öl, dann teilen.', 'Rechne in dm: V = π · d² : 4 · l, m = V · ρ (Tabellenbuch: Stahl 7,85 kg/dm³). 1 m³ Öl = 1000 dm³.', 'Ein Bolzen gibt c · m · Δt ab, aber nur ein Teil geht ins Öl. Er kühlt nur bis zur Badtemperatur ab.'],
  loesung: (p) => {
    const m = m42(p), Q = q42(p), e = 1 - p.ver / 100, q1 = e * CW.stahl * m * (p.t2 - p.tm), n = n42(p);
    return [
      `${eq(`${v('Q')} = c · m · Δt`)} und ${eq(`n = ${v('Q_Öl')} : ${v('Q_Bolzen')}`)}`,
      `a) ${eq(`m = π · (${fmt(p.d / 100, 2)} dm)² : 4 · ${fmt(p.l / 100, 2)} dm · 7,85 kg/dm³ = <b>${u(m, 'kg', 3)}</b>`)}`,
      `b) Masse Öl: ${eq(`${fmt(p.V * 1000)} dm³ · 0,91 kg/dm³ = ${u(p.V * 910, 'kg')}`)}. ${eq(`${v('Q_Öl')} = 1,8 · ${fmt(p.V * 910)} · (${p.tm} − ${fmt(p.t1)}) = ${u(Q, 'kJ', 0)} = ${v(`<b>${u(Q / 1000, 'MJ', 2)}</b>`)}`)}`,
      `c) Ein Bolzen gibt ins Öl: ${eq(`${v('Q_Bolzen')} = ${fmt(e)} · 0,49 · ${fmt(m, 3)} · (${p.t2} − ${p.tm}) = ${u(q1, 'kJ', 1)}`)}`,
      eq(`n = ${fmt(Q, 0)} : ${fmt(q1, 1)} = ${fmt(n, 1)}`) + ` → höchstens <b>${Math.floor(n)} Bolzen</b>`,
      'd) Immer abrunden, denn die Grenze darf nicht überschritten werden.',
    ];
  },
});

// ---------- wa43: Eis herstellen, drei Phasen, nur Text ----------
interface P43 { m: number; t1: number; tE: number; P: number }
const q43 = (p: P43): [number, number, number] => [CW.wasser * p.m * p.t1, QS.eis * p.m, C_EIS * p.m * -p.tE];
const WA43 = task<P43>({
  id: 'wa43', karte: 'umwandlung', stufe: 3, familie: 'kette', title: 'Eis machen: Drei Schritte beim Abkühlen', src: `${AP}116/24; c, q: ${TB}124–125`,
  gen: erst<P43>({ m: 0.25, t1: 18, tE: -10, P: 60 }, () => ({ m: pick([0.3, 0.4, 0.5, 0.6, 0.8]), t1: pick([12, 15, 16, 20, 22]), tE: pick([-8, -12, -15, -18]), P: pick([50, 60, 80, 100]) })),
  text: (p) => `Du stellst ${u(p.m * 1000, 'g')} Wasser mit ${C(p.t1)} ins Gefrierfach. Am Schluss ist es Eis mit ${C(p.tE)}. Das Gefrierfach entzieht dem Wasser im Mittel ${v(u(p.P, 'W'))}. Das Gefäss zählt nicht. Mach zuerst eine Skizze: Temperatur über der entzogenen Wärme. Hol die Stoffwerte von Wasser und Eis aus dem Tabellenbuch. Welche Wärme muss man entziehen a) bis 0 °C, b) beim Gefrieren, c) beim weiteren Abkühlen? d) Wie lange dauert alles zusammen?`,
  asks: (p) => {
    const [a, b, c] = q43(p);
    return [{ k: 'a) Q_1', unit: 'kJ', v: a }, { k: 'b) Q_2', unit: 'kJ', v: b }, { k: 'c) Q_3', unit: 'kJ', v: c }, { k: 'd) Zeit', unit: 'min', v: ((a + b + c) * 1000) / p.P / 60 }];
  },
  fehler: (p) => {
    const [a, b, c] = q43(p);
    return [
      { ask: 1, v: b * p.t1, msg: 'Beim Gefrieren bleibt die Temperatur bei 0 °C. Es gibt kein Δt: Q = q · m.' },
      { ask: 2, v: (c / C_EIS) * CW.wasser, msg: 'Eis hat ein anderes c als Wasser: 2,09 kJ/(kg · K) im Tabellenbuch bei den festen Stoffen.' },
      { ask: 2, v: C_EIS * p.m * (p.t1 - p.tE), msg: 'Das Eis kühlt erst ab 0 °C weiter ab. Darüber ist es noch Wasser.' },
      { ask: 3, v: ((a + c) * 1000) / p.P / 60, msg: 'Die Erstarrungswärme Q_2 fehlt. Sie ist der grösste Teil.' },
      { ask: 3, v: ((a + b + c) * 1000) / p.P, msg: 'Das sind Sekunden. Für Minuten durch 60.' },
      { ask: 3, v: ((a + b + c) * 1000) / p.P / 3600, msg: 'Das sind Stunden. Mal 60 gibt Minuten.' },
    ];
  },
  tipps: () => ['Die Skizze hat drei Stücke: hinunter bis 0 °C, waagrecht (Wasser wird Eis), wieder hinunter.', 'Schräge Stücke: Q = c · m · Δt, mit c von Wasser oder von Eis. Waagrechtes Stück: Q = q · m.', 'Erstarrungswärme = Schmelzwärme, Tabellenbuch: Eis q = 332 kJ/kg. Zeit = Wärme : Leistung, 1 W = 1 J/s.'],
  loesung: (p) => {
    const [a, b, c] = q43(p), s = a + b + c;
    return [
      `${eq(`${v('Q')} = c_W · m · Δt_1 + q · m + c_E · m · Δt_3`)} und ${eq(`t = ${v('Q')} : ${v('P')}`)}`,
      `Tabellenbuch: Wasser ${eq(`c = 4,18 ${cE}`)}, Eis ${eq(`c = 2,09 ${cE}`)} und ${eq('q = 332 kJ/kg')}`,
      `a) ${eq(`${v('Q_1')} = 4,18 · ${fmt(p.m)} kg · ${p.t1} K = ${v(`<b>${u(a, 'kJ')}</b>`)}`)}`,
      `b) ${eq(`${v('Q_2')} = 332 kJ/kg · ${fmt(p.m)} kg = ${v(`<b>${u(b, 'kJ')}</b>`)}`)}`,
      `c) ${eq(`${v('Q_3')} = 2,09 · ${fmt(p.m)} kg · ${-p.tE} K = ${v(`<b>${u(c, 'kJ')}</b>`)}`)}`,
      `d) ${eq(`${v('Q')} = ${u(s, 'kJ', 1)}`)}, ${eq(`t = ${fmt(s * 1000, 0)} J : ${p.P} J/s = ${fmt((s * 1000) / p.P, 0)} s = <b>${u((s * 1000) / p.P / 60, 'min')}</b>`)}`,
      `Das Gefrieren allein braucht ${fmt((b / s) * 100, 0)} % der Wärme, obwohl das Thermometer dabei stillsteht.`,
    ];
  },
  loesungsbild: (p) => { const q = q43(p); return A.abkuehlen({ t1: p.t1, tE: p.tE, Q: q, namen: [u(q[0], 'kJ'), `${u(q[1], 'kJ')} (Gefrieren)`, u(q[2], 'kJ')] }); },
});

// ---------- wa44: Schwimmbad, Leistung statt Wärmemenge, nur Text ----------
interface P44 { P: number; e: number; B: number }
const v44 = (p: P44, h = 1) => (p.P * 3.6 * h) / (p.e / 100) / HI_ERDGAS;
const WA44 = task<P44>({
  id: 'wa44', karte: 'heizwert', stufe: 2, familie: 'kette', title: 'Schwimmbad warm halten: Wie viel Erdgas?', src: `${AP}112/31; Heizwert: ${TB}52`,
  gen: erst<P44>({ P: 5, e: 88, B: 10 }, () => ({ P: pick([4, 6, 8, 12, 15]), e: pick([82, 85, 90, 92]), B: pick([8, 10, 12]) })),
  text: (p) => `Ein Schwimmbecken (25 m lang, ${p.B} m breit) verliert dauernd ${v(u(p.P, 'kW'))} Wärme an die Luft. Ein Gaskessel ersetzt diese Wärme. Sein Wirkungsgrad ist ${p.e} %. Mach zuerst eine Skizze: Kessel, Becken und Pfeile für die Wärme. a) Hol den spezifischen Heizwert von Erdgas aus dem Tabellenbuch. Nimm den oberen Wert. b) Welche Wärme verliert das Becken in einer Stunde? c) Wie viel Erdgas braucht der Kessel in einer Stunde? d) Und in einer Woche?`,
  asks: (p) => [
    { k: 'a) H_i', unit: 'MJ/m³', v: HI_ERDGAS }, { k: 'b) Q in 1 h', unit: 'MJ', v: p.P * 3.6 }, { k: 'c) V in 1 h', unit: 'm³', v: v44(p), d: 3 }, { k: 'd) V in 1 Woche', unit: 'm³', v: v44(p, 168), d: 1 },
  ],
  fehler: (p) => [
    { ask: 0, v: 34, msg: 'Das ist der untere Wert. Gefragt ist der obere.' },
    { ask: 1, v: p.P, msg: `${p.P} kW ist eine Leistung: ${p.P} kJ in jeder Sekunde. Eine Stunde hat 3600 s.` },
    { ask: 1, v: (p.P * 60) / 1000, msg: 'Das ist die Wärme in einer Minute.' },
    { ask: 2, v: (p.P * 3.6) / HI_ERDGAS, msg: 'Der Wirkungsgrad fehlt. Der Kessel braucht mehr Gas.' },
    { ask: 2, v: (p.P * 3.6 * p.e) / 100 / HI_ERDGAS, msg: 'Wirkungsgrad falsch herum. Der Kessel braucht mehr Gas, nicht weniger: durch η teilen.' },
    { ask: 3, v: v44(p, 24), msg: 'Das reicht für einen Tag. Eine Woche hat 7 Tage.' },
  ],
  tipps: () => ['Skizze: Gas → Kessel → Becken → Luft. Neben dem Kessel ein kleiner Pfeil für den Verlust. Nicht alle Angaben im Text braucht es.', '1 kW = 1 kJ/s. Wärme = Leistung · Zeit: Q = P · t, mit t in s.', 'Aus dem Gas muss mehr Wärme kommen: Q_1 = Q : η. Dann V = Q_1 : H_i.'],
  loesung: (p) => {
    const Q = p.P * 3.6, Q1 = Q / (p.e / 100);
    return [
      `${eq(`${v('Q')} = ${v('P')} · t`)}, ${eq(`${v('Q_1')} = ${v('Q')} : η`)} und ${eq(`V = ${v('Q_1')} : H_i`)}`,
      `a) Tabellenbuch: Erdgas 34 … 36 MJ/m³, oberer Wert ${eq('H_i = <b>36 MJ/m³</b>')}`,
      `b) ${eq(`${v('Q')} = ${p.P} kJ/s · 3600 s = ${u(Q * 1000, 'kJ', 0)} = ${v(`<b>${u(Q, 'MJ')}</b>`)}`)}`,
      `c) ${eq(`${v('Q_1')} = ${u(Q, 'MJ')} : ${fmt(p.e / 100)} = ${u(Q1, 'MJ')}`)} ${eq(`V = ${u(Q1, 'MJ')} : 36 MJ/m³ = <b>${u(v44(p), 'm³', 3)}</b>`)}`,
      `d) 1 Woche = 7 · 24 h = 168 h: ${eq(`V = 168 · ${u(v44(p), 'm³', 3)} = <b>${u(v44(p, 168), 'm³', 1)}</b>`)}`,
      'Länge und Breite des Beckens braucht man nicht. Der Verlust ist schon als Leistung gegeben.',
    ];
  },
  loesungsbild: (p) => B.brenner({ stoff: `${u(v44(p), 'm³', 3)}`, Q1: `Q_1 = ${u((p.P * 3.6) / (p.e / 100), 'MJ')}`, Q2: `Q = ${u(p.P * 3.6, 'MJ')}`, ver: `Verlust ${100 - p.e} %` }),
});

// ---------- wa45: Werte ohne Namen, Einheiten zuordnen ----------
/** Wert mit Einheit, Name der Grösse, nahe verwandte Grössen (Index). Zahlen: Tabellenbuch S. 52 (k Stahlblech lackiert, H_i Erdgas) und 124–125; Wärmestrom und Wärmemenge sind freie Beispiele. */
const WERTE = [
  { w: '0,49 kJ/(kg · K)', n: 'spezifische Wärmekapazität', e: 'kJ/(kg · K)', nah: [1, 2, 4], m: 'Wärme pro kg und pro Grad.' },
  { w: '205 kJ/kg', n: 'spezifische Schmelzwärme', e: 'kJ/kg', nah: [0, 5, 7], m: 'Wärme pro kg, ohne Grad: Beim Schmelzen bleibt die Temperatur gleich.' },
  { w: '58 W/(m · K)', n: 'Wärmeleitfähigkeit', e: 'W/(m · K)', nah: [4, 6, 0], m: 'Watt pro Meter und Grad: Wärmeleitung im Innern eines Stoffs.' },
  { w: '0,000 0105 1/K', n: 'Längenausdehnungskoeffizient', e: '1/K', nah: [2, 4, 0], m: 'Dehnung pro Grad. mm : mm kürzt sich weg, es bleibt 1/K.' },
  { w: '5,5 W/(m² · K)', n: 'Wärmedurchgangskoeffizient', e: 'W/(m² · K)', nah: [2, 6, 0], m: 'Watt pro Quadratmeter und Grad: durch eine ganze Wand.' },
  { w: '36 MJ/m³', n: 'spezifischer Heizwert', e: 'MJ/m³ oder MJ/kg', nah: [1, 7, 0], m: 'Wärme pro m³ Gas beim Verbrennen.' },
  { w: '600 W', n: 'Wärmestrom', e: 'W', nah: [7, 2, 4], m: 'Watt = Joule pro Sekunde. Es fliesst Wärme.' },
  { w: '90 kJ', n: 'Wärmemenge', e: 'kJ', nah: [6, 1, 5], m: 'Kilojoule allein: eine Menge Wärme, wie eine Energie.' },
];
const WA45 = task<{ z: number[]; o: number[][] }>({
  id: 'wa45', karte: 'menge', stufe: 1, familie: 'begruenden', title: 'Notizzettel: Welche Grösse ist das?', src: `${AP}112/p1–p2, 114/p1–p2, 116/p2; Werte: ${TB}52 und 124–125`,
  gen: () => ({ z: mischen([0, 1, 2, 3, 4, 5, 6, 7]).slice(0, 4), o: ord(4, 4, 4, 4, 4) }),
  text: (p) => `Auf einem Notizzettel stehen vier Werte aus der Wärmetechnik, aber die Namen fehlen. Die Einheit verrät dir, was gemeint ist.${tab(['Zeile', 'Wert'], p.z.map((i, n) => [String(n + 1), WERTE[i].w]))}Ordne jeder Zeile die richtige Grösse zu.`,
  asks: (p) => [
    ...p.z.map((i, n) => W(`${'abcd'[n]}) Zeile ${n + 1}`, p.o[n], WERTE[i].n, WERTE[i].nah.map((j) => [WERTE[j].n, `${WERTE[j].n}: Einheit ${WERTE[j].e}. Das passt nicht zu Zeile ${n + 1}.`]))),
    W('e) Gleich viel wie 1 kWh sind', p.o[4], '3,6 MJ', [['3,6 kJ', 'Zu wenig: 1 kW = 1000 J/s und 1 h = 3600 s. Zusammen 3 600 000 J.'], ['3,6 W', 'Watt ist eine Leistung. kWh ist eine Energie, also eine Wärmemenge.'], ['60 kJ', '1 kW während einer Minute sind 60 kJ. Eine Stunde hat 60 Minuten.']]),
  ],
  tipps: () => ['Lies die Einheit laut: «Kilojoule pro Kilogramm und Kelvin».', 'J heisst Menge, W heisst Menge pro Sekunde. Steht K im Nenner, geht es um einen Temperaturunterschied.', 'Schau dir die Formel an: Q = c · m · Δt, also hat c die Einheit kJ : (kg · K).'],
  loesung: (p) => [
    ...p.z.map((i, n) => `${'abcd'[n]}) ${WERTE[i].w}: <b>${WERTE[i].n}</b>. ${WERTE[i].m}`),
    `e) ${eq('1 kWh = 1 kJ/s · 3600 s = 3600 kJ = <b>3,6 MJ</b>')}`,
  ],
});

export const ABWECHSLUNG: Task[] = sauber([WA40, WA45, WA41, WA42, WA43, WA44]);
