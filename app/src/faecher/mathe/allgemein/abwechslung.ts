// Abwechslung Runde 2 (22.12.2026): Bohrplatte nur aus dem Text, Zeittabelle mit Lücke, Materialkosten mit m′ aus dem Tabellenbuch Metall S. 163.
import { task, type Task } from '../../../core/types';
import { C, txt } from '../../../core/draw/svg';
import { eq } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { sauber } from '../../maschinen/hilfe';
import * as B from './bilder';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- ag31: Koordinaten aus einer Beschreibung, Skizze selbst machen ----------
type P31 = { W: number; H: number; ax: number; ay: number; br: number; bo: number };
const w31 = (p: P31) => { const bx = p.W - p.br, by = p.H - p.bo; return { bx, by, cx: (p.ax + bx) / 2, cy: (p.ay + by) / 2 }; };
const AG31: Task = task<P31>({
  id: 'ag31', karte: 'koord', stufe: 2, familie: 'kette', title: 'Grundplatte am Telefon beschrieben', src: 'Eigene Aufgabe',
  gen: erst<P31>({ W: 120, H: 80, ax: 20, ay: 15, br: 30, bo: 25 }, () => ({ W: pick([120, 130, 140, 160]), H: pick([80, 90, 100]), ax: pick([15, 20, 25]), ay: pick([15, 20, 25]), br: pick([20, 30, 35]), bo: pick([15, 20, 25]) })),
  text: (p) => `Ein Kunde beschreibt dir am Telefon eine Platte: «Sie ist ${p.W} mm breit und ${p.H} mm hoch. Bohrung A sitzt ${p.ax} mm vom linken Rand und ${p.ay} mm vom unteren Rand. Bohrung B sitzt ${p.br} mm vom rechten Rand und ${p.bo} mm vom oberen Rand. Bohrung C liegt genau in der Mitte zwischen A und B.» Der Nullpunkt ist die Ecke unten links, x zeigt nach rechts, y nach oben. <b>Mach zuerst eine Skizze.</b> Gib die Koordinaten für die CNC-Maschine an: a) B? b) C?`,
  asks: (p) => {
    const w = w31(p);
    return [
      { k: 'a) x von B', unit: 'mm', v: w.bx, exakt: true, d: 1 },
      { k: 'a) y von B', unit: 'mm', v: w.by, exakt: true, d: 1 },
      { k: 'b) x von C', unit: 'mm', v: w.cx, exakt: true, d: 1 },
      { k: 'b) y von C', unit: 'mm', v: w.cy, exakt: true, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w31(p);
    return [
      { ask: 0, v: p.br, msg: 'Das ist der Abstand vom rechten Rand. x zählt vom Nullpunkt links.' },
      { ask: 1, v: p.bo, msg: 'Das ist der Abstand vom oberen Rand. y zählt vom Nullpunkt unten.' },
      { ask: 2, v: p.W / 2, msg: 'Das ist die Mitte der Platte. C liegt in der Mitte zwischen A und B.' },
      { ask: 3, v: p.H / 2, msg: 'Das ist die Mitte der Platte. C liegt in der Mitte zwischen A und B.' },
      { ask: 2, v: (w.bx - p.ax) / 2, msg: 'Das ist der Abstand von A bis C. Den x-Wert von A musst du noch dazuzählen.' },
      { ask: 3, v: (w.by - p.ay) / 2, msg: 'Das ist der Abstand von A bis C. Den y-Wert von A musst du noch dazuzählen.' },
    ];
  },
  tipps: () => [
    'Zeichne das Rechteck, dann den Nullpunkt unten links. Trag jedes Mass dort ein, wo der Kunde es nennt.',
    'Vom rechten Rand gemessen: x = Breite − Abstand. Vom oberen Rand: y = Höhe − Abstand.',
    'Mitte zwischen zwei Punkten: die zwei x-Werte zusammenzählen und durch 2 teilen. Bei y gleich.',
  ],
  loesung: (p) => {
    const w = w31(p);
    return [
      `Formel ohne Zahlen: ${eq('x_C = (x_A + x_B) : 2')} und ${eq('y_C = (y_A + y_B) : 2')}`,
      `a) ${eq(`x_B = ${p.W} − ${p.br} = <b>${w.bx} mm</b>`)}, ${eq(`y_B = ${p.H} − ${p.bo} = <b>${w.by} mm</b>`)}`,
      `b) ${eq(`x_C = (${p.ax} + ${w.bx}) : 2 = <b>${fmt(w.cx, 1)} mm</b>`)}, ${eq(`y_C = (${p.ay} + ${w.by}) : 2 = <b>${fmt(w.cy, 1)} mm</b>`)}`,
      'Alle Masse einer CNC-Zeichnung gehen am besten vom gleichen Nullpunkt aus. Dann muss an der Maschine niemand umrechnen.',
    ];
  },
  loesungsbild: (p) => {
    const w = w31(p), s = B.bohrplan({ W: p.W, H: p.H, pts: [[p.ax, p.ay], [w.bx, w.by], [w.cx, w.cy]], namen: ['A', 'B', 'C'] });
    txt(s, 300, 370, `A (${p.ax}｜${p.ay})   B (${w.bx}｜${w.by})   C (${fmt(w.cx, 1)}｜${fmt(w.cy, 1)})`, { 'font-size': 20, 'text-anchor': 'middle', fill: C.R });
    return s;
  },
});

// ---------- ag32: Arbeitsplan mit Rüstzeit und Stückzeit, eine Lücke ----------
type P32 = { n: number; r: number[]; s: number[] };
/** r = Rüstzeit in min, s = Zeit pro Stück in s */
const w32 = (p: P32) => { const t = p.r.map((x, i) => x + (p.n * p.s[i]) / 60); return { t, sum: t[0] + t[1] + t[2] }; };
const ms = (s: number) => s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`;
const hm = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);
const AG32: Task = task<P32>({
  id: 'ag32', karte: 'zeit', stufe: 3, familie: 'umgekehrt', title: 'Arbeitsplan: Rüsten und Stückzeit', src: 'Eigene Aufgabe',
  gen: erst<P32>({ n: 20, r: [15, 20, 10], s: [270, 360, 105] }, () => ({ n: pick([20, 40, 60]), r: [pick([15, 20, 25]), pick([20, 30, 40]), pick([5, 10])], s: [pick([150, 210, 270]), pick([180, 270, 360]), pick([45, 75, 105])] })),
  text: (p) => {
    const w = w32(p);
    return `Ein Auftrag hat ${p.n} Stück. Die Rüstzeit fällt pro Arbeitsgang nur einmal an.` +
      tab(['Arbeitsgang', 'Rüsten', 'pro Stück', 'zusammen'], [['Drehen', `${p.r[0]} min`, ms(p.s[0]), 'a) ?'], ['Fräsen', `${p.r[1]} min`, 'b) ?', hm(w.t[1])], ['Entgraten', `${p.r[2]} min`, ms(p.s[2]), '–']]) +
      'a) Wie viele Minuten dauert das Drehen mit Rüsten? b) Wie viele Minuten braucht das Fräsen pro Stück? c) Wie viele Stunden dauert der ganze Auftrag, wenn alles nacheinander läuft? Gib die Stunden dezimal an.';
  },
  asks: (p) => {
    const w = w32(p);
    return [
      { k: 'a) Drehen', unit: 'min', v: w.t[0], exakt: true, d: 1 },
      { k: 'b) Fräsen pro Stück', unit: 'min', v: p.s[1] / 60, exakt: true, d: 1 },
      { k: 'c) Auftrag', unit: 'h', v: w.sum / 60, d: 2, tol: 0.005 },
    ];
  },
  fehler: (p) => {
    const w = w32(p), falsch = Math.floor(p.s[0] / 60) + (p.s[0] % 60) / 100;
    return [
      { ask: 0, v: (p.n * p.s[0]) / 60, msg: 'Die Rüstzeit fehlt noch.' },
      { ask: 0, v: p.n * (p.r[0] + p.s[0] / 60), msg: 'Gerüstet wird nur einmal, nicht für jedes Stück.' },
      { ask: 0, v: p.r[0] + p.n * falsch, msg: 'Zeit falsch umgerechnet: 30 s sind 0,5 min, nicht 0,30 min.' },
      { ask: 1, v: w.t[1] / p.n, msg: 'Zieh zuerst die Rüstzeit ab. Dann durch die Stückzahl teilen.' },
      { ask: 2, v: w.sum, msg: 'Das sind Minuten. Für Stunden durch 60 teilen.' },
      { ask: 2, v: (w.sum - p.r[0] - p.r[1] - p.r[2]) / 60, msg: 'Die drei Rüstzeiten fehlen.' },
    ];
  },
  tipps: () => [
    'Zusammen = Rüsten + Stückzahl · Zeit pro Stück. Alles in Minuten rechnen.',
    'Sekunden durch 60 teilen: 30 s = 0,5 min.',
    'Für das Fräsen rückwärts: Zuerst die Rüstzeit weg, dann durch die Stückzahl.',
  ],
  loesung: (p) => {
    const w = w32(p), m = (s: number) => fmt(s / 60, 2);
    return [
      `Formel ohne Zahlen: ${eq('t = t_Rüsten + n · t_Stück')} und ${eq('t_Stück = (t − t_Rüsten) : n')}`,
      `a) ${eq(`${ms(p.s[0])} = ${m(p.s[0])} min`)}, ${eq(`t = ${p.r[0]} min + ${p.n} · ${m(p.s[0])} min = <b>${fmt(w.t[0], 1)} min</b>`)}`,
      `b) ${eq(`${hm(w.t[1])} = ${fmt(w.t[1])} min`)}, ${eq(`(${fmt(w.t[1])} min − ${p.r[1]} min) : ${p.n} = <b>${m(p.s[1])} min</b>`)}`,
      `Entgraten: ${eq(`${p.r[2]} min + ${p.n} · ${m(p.s[2])} min = ${fmt(w.t[2], 1)} min`)}`,
      `c) ${eq(`${fmt(w.t[0], 1)} + ${fmt(w.t[1], 1)} + ${fmt(w.t[2], 1)} = ${fmt(w.sum, 1)} min`)}, ${eq(`${fmt(w.sum, 1)} min : 60 = <b>${fmt(w.sum / 60, 2)} h</b>`)}`,
      'Bei grossen Serien zählt die Rüstzeit wenig. Bei Einzelstücken kann sie länger sein als die Bearbeitung.',
    ];
  },
});

// ---------- ag33: Materialkosten Bolzen, m′ aus dem Tabellenbuch ----------
/** Beträge immer mit zwei Stellen nach dem Komma */
const chf = (x: number) => x.toFixed(2).replace('.', ',');
/** Rundstab aus Stahl: d in mm → m′ in kg/m (TB S. 163) */
const RUND: Record<number, number> = { 16: 1.58, 20: 2.47, 25: 3.85, 30: 5.55, 40: 9.86 };
type P33 = { d: number; n: number; l: number; z: number; pr: number };
const w33 = (p: P33) => { const L = (p.n * (p.l + p.z)) / 1000, m = L * RUND[p.d], ne = m * p.pr; return { L, m, ne, br: ne * 1.081 }; };
const AG33: Task = task<P33>({
  id: 'ag33', karte: 'prozent', stufe: 2, familie: 'kette', title: 'Was kostet das Material für die Bolzen?', src: 'Eigene Aufgabe, längenbezogene Masse nach Tabellenbuch S. 163',
  gen: erst<P33>({ d: 25, n: 24, l: 140, z: 5, pr: 3.2 }, () => ({ d: pick([16, 20, 25, 30, 40]), n: pick([12, 18, 24, 30]), l: pick([85, 110, 140, 160]), z: pick([4, 5]), pr: pick([2.8, 3.2, 3.6]) })),
  text: (p) => `Für ${p.n} Bolzen braucht es blanken Rundstahl ⌀${p.d} mm. Jeder Bolzen ist fertig ${p.l} mm lang. Pro Bolzen rechnest du ${p.z} mm Zugabe für Sägen und Plandrehen. Der Händler verlangt ${chf(p.pr)} CHF pro kg ohne Mehrwertsteuer (Preis frei gewählt). a) Such die längenbezogene Masse m′ für diesen Rundstab im Tabellenbuch. b) Wie viele Meter Stahl brauchst du? c) Welche Masse hat er? d) Was kostet er mit 8,1 % Mehrwertsteuer?`,
  asks: (p) => {
    const w = w33(p);
    return [
      { k: 'a) m′', unit: 'kg/m', v: RUND[p.d], exakt: true, d: 2 },
      { k: 'b) Länge', unit: 'm', v: w.L, d: 2 },
      { k: 'c) Masse', unit: 'kg', v: w.m, d: 2 },
      { k: 'd) Preis', unit: 'CHF', v: w.br, d: 2 },
    ];
  },
  fehler: (p) => {
    const w = w33(p);
    return [
      { ask: 1, v: (p.n * p.l) / 1000, msg: 'Die Zugabe pro Bolzen fehlt.' },
      { ask: 1, v: (p.n * p.l + p.z) / 1000, msg: 'Die Zugabe braucht es für jeden Bolzen, nicht nur einmal.' },
      { ask: 3, v: w.ne, msg: 'Die Mehrwertsteuer fehlt noch.' },
      { ask: 3, v: w.ne * 0.081, msg: 'Das ist nur die Mehrwertsteuer. Dazu kommt der Preis selbst.' },
    ];
  },
  tipps: () => [
    'Stichwort «Längenbezogene Masse», Tabelle Rundstab. Einheit kg/m beachten.',
    'Länge = Stückzahl · (Bolzenlänge + Zugabe). In Meter umrechnen. Masse = m′ · Länge.',
    'Mit Mehrwertsteuer sind es 108,1 % vom Preis ohne: mal 1,081.',
  ],
  loesung: (p) => {
    const w = w33(p);
    return [
      `Formel ohne Zahlen: ${eq('m = m′ · n · (l + z)')} und ${eq('Preis = m · Preis pro kg · 108,1 % : 100 %')}`,
      `a) Tabelle Rundstab, d = ${p.d} mm: <b>m′ = ${fmt(RUND[p.d], 2)} kg/m</b>`,
      `b) ${eq(`L = ${p.n} · (${p.l} + ${p.z}) mm = ${fmt(w.L * 1000)} mm = <b>${fmt(w.L, 3)} m</b>`)}`,
      `c) ${eq(`m = ${fmt(RUND[p.d], 2)} kg/m · ${fmt(w.L, 3)} m = <b>${fmt(w.m, 2)} kg</b>`)}`,
      `d) ${eq(`${fmt(w.m, 2)} kg · ${chf(p.pr)} CHF/kg = ${chf(w.ne)} CHF`)}, ${eq(`${chf(w.ne)} CHF · 1,081 = <b>${chf(w.br)} CHF</b>`)}`,
      'Stahl bezahlt man nach Masse. Mit m′ aus der Tabelle sparst du das Volumen und die Dichte.',
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([AG31, AG32, AG33]);
