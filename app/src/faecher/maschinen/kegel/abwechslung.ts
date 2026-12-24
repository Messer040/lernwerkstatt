// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Messwert-Tabelle, Morsekegel aus dem Tabellenbuch bestimmen.
// Tabellenwerte im Seitenbild geprüft: TB S. 254 (Morsekegel d_1, l_1, Verjüngung, d_3).
import { task, type NumAsk, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';
import { einstellwinkel, MORSE, MORSE_D1, morseX } from './rechnen';

const EIG = 'eigene Aufgabe';
const rd = (x: number) => +x.toFixed(6);
const ex = (k: string, unit: string, v: number, d?: number): NumAsk => ({ k, unit, v: rd(v), exakt: true, ...(d === undefined ? {} : { d }) });
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- kg37: Wellenende skizzieren ----------
type P37 = { D: number; l1: number; x: number; L: number; M: number; l3: number };
const g37 = (p: P37) => { const d = rd(p.D - p.L / p.x); return { d, abs: rd((d - p.M) / 2), ges: p.l1 + p.L + p.l3, w: einstellwinkel(1 / p.x) }; };
const K37: Task = task<P37>({
  id: 'kg37', karte: 'verjuengung', stufe: 2, familie: 'kette', title: 'Wellenende nach Beschreibung zeichnen', src: EIG,
  gen: erst<P37>({ D: 50, l1: 60, x: 10, L: 70, M: 30, l3: 35 }, () => { for (;;) { const p = { D: pick([40, 50, 60, 70]), l1: pick([40, 50, 60, 80]), x: pick([5, 8, 10]), L: pick([40, 50, 60, 80]), M: pick([20, 24, 30, 36]), l3: pick([25, 30, 35, 45]) }; const a = g37(p).abs; if (a >= 3 && a <= 10) return p; } }),
  text: (p) => `Mach zuerst eine Skizze mit Massen. Ein Wellenende sieht von links nach rechts so aus: Zylinder ⌀${p.D} mm, ${p.l1} mm lang. Direkt daran ein Kegel mit der Verjüngung C = 1 : ${p.x}, ${p.L} mm lang. Er beginnt mit ⌀${p.D} mm und wird nach rechts dünner. Dann ein Absatz und ein Gewindezapfen M${p.M}, ${p.l3} mm lang. a) Wie gross ist der kleine Kegeldurchmesser d? b) Wie hoch ist der Absatz zwischen Kegel und Gewindezapfen auf einer Seite? c) Wie lang ist das ganze Wellenende? d) Wie gross ist der Kegelerzeugungswinkel α/2 (Einstellwinkel)?`,
  asks: (p) => { const w = g37(p); return [{ k: 'a) d', unit: 'mm', v: w.d, tol: 0.003 }, { k: 'b) Absatzhöhe', unit: 'mm', v: w.abs }, ex('c) Gesamtlänge', 'mm', w.ges), { k: 'd) α/2', unit: '°', v: w.w }]; },
  fehler: (p) => {
    const w = g37(p);
    return [
      { ask: 0, v: p.D - (2 * p.L) / p.x, msg: 'Die Verjüngung gilt schon für den ganzen Durchmesser. Nicht doppelt abziehen.' },
      { ask: 0, v: p.D - p.L / p.x / 2, msg: 'L : x ist die Abnahme im Durchmesser, nicht pro Seite. Nicht halbieren.' },
      { ask: 1, v: 2 * w.abs, msg: 'Das ist der Unterschied der Durchmesser. Auf einer Seite ist es die Hälfte.' },
      { ask: 1, v: (p.D - p.M) / 2, msg: 'Am Absatz hat der Kegel schon den kleinen Durchmesser d.' },
      { ask: 3, v: 2 * w.w, msg: 'Das ist der Kegelwinkel α. Der Kegelerzeugungswinkel ist die Hälfte.' },
      { ask: 3, v: (Math.atan(1 / p.x) * 180) / Math.PI, msg: 'tan(α/2) = C : 2. Die 2 fehlt.' },
    ];
  },
  tipps: (p) => ['Zeichne zuerst die Mittellinie, dann die vier Durchmesser von links nach rechts.', `C = 1 : ${p.x} heisst: Auf ${p.x} mm Länge wird der Durchmesser 1 mm kleiner.`, 'd = D − C · L. Absatz = (d − Gewinde-Nenn-⌀) : 2. tan(α/2) = C : 2.'],
  loesung: (p) => {
    const w = g37(p);
    return [
      `Formel ohne Zahlen: ${eq(`${l('d')} = ${l('D')} − C · ${l('L')}`)} und ${eq('tan(α/2) = C : 2')}`,
      `a) ${eq(`${l('d')} = ${p.D} mm − ${p.L} mm : ${p.x} = <b>${fmt(w.d, 2)} mm</b>`)}`,
      `b) ${eq(`(${fmt(w.d, 2)} mm − ${p.M} mm) : 2 = <b>${fmt(w.abs)} mm</b>`)}`,
      `c) ${eq(`${p.l1} mm + ${p.L} mm + ${p.l3} mm = <b>${w.ges} mm</b>`)}`,
      `d) ${eq(`tan(α/2) = 1 : (2 · ${p.x}) = ${fmt(1 / (2 * p.x), 4)}`)} → <b>α/2 = ${fmt(w.w, 2)}°</b>`,
    ];
  },
  loesungsbild: (p) => { const w = g37(p); return A.wellenende({ D: `⌀${p.D}`, d: `⌀${fmt(w.d, 2)}`, M: `M${p.M}`, C: `1 : ${p.x}`, l1: `${p.l1}`, L: `${p.L}`, l3: `${p.l3}`, ges: `${w.ges}` }); },
});

// ---------- kg38: Messreihe mit Ausreisser ----------
/** d0 ist nie ganzzahlig, sonst fällt der falsche Messwert schon an der Kommastelle auf. */
type P38 = { d0: number; x: number; i: number; e: number; o: number[][] };
const XM = [10, 30, 50, 70];
const g38 = (p: P38) => { const soll = XM.map((x) => rd(p.d0 + x / p.x)), ist = soll.map((v, i) => rd(i === p.i ? v + p.e : v)); return { soll, ist }; };
const K38: Task = task<P38>({
  id: 'kg38', karte: 'verjuengung', stufe: 3, familie: 'fehler', title: 'Messreihe am Kegel: Eine Messung ist falsch', src: EIG,
  gen: erst<P38>({ d0: 24.2, x: 10, i: 2, e: 0.6, o: [[1, 3, 0, 2]] }, () => ({ d0: pick([18.3, 20.7, 24.2, 30.4, 32.6]), x: pick([4, 5, 8, 10, 20]), i: pick([0, 1, 2, 3]), e: pick([-0.6, -0.4, 0.4, 0.6]), o: ord(4) })),
  text: (p) => { const w = g38(p); return `Ein Kegel hat kein Mass mehr auf der Zeichnung. Du misst den Durchmesser an vier Stellen. s ist der Abstand von der kleinen Stirnfläche: ${tab(['Messung', '1', '2', '3', '4'], [['s in mm', ...XM.map(String)], ['⌀ in mm', ...w.ist.map((v) => v.toFixed(2).replace('.', ','))]])}Der Kegel ist gerade, seine Verjüngung ist überall gleich. Eine der vier Messungen ist falsch. a) Welche? b) Wie gross ist x in C = 1 : x? c) Welcher Durchmesser wäre an der falschen Stelle richtig? d) Welchen Durchmesser hat die kleine Stirnfläche?`; },
  asks: (p) => {
    const w = g38(p);
    return [
      W('a) falsch ist', p.o[0], `Messung ${p.i + 1}`, [0, 1, 2, 3].filter((i) => i !== p.i).map((i): [string, string] => [`Messung ${i + 1}`, `Messung ${i + 1} liegt mit zwei anderen auf einer Geraden. Rechne die Unterschiede pro 20 mm nochmals.`])),
      ex('b) x', '', p.x), ex('c) richtiger ⌀', 'mm', w.soll[p.i], 2), ex('d) ⌀ der Stirnfläche', 'mm', p.d0),
    ];
  },
  fehler: (p) => {
    const w = g38(p), alle = 60 / (w.ist[3] - w.ist[0]);
    return [
      { ask: 1, v: alle, msg: 'Du hast die falsche Messung mitgerechnet. Nimm zwei Messungen, die stimmen.' },
      { ask: 1, v: 2 * p.x, msg: 'Der Durchmesser zählt ganz, nicht nur eine Seite.' },
      { ask: 2, v: w.ist[p.i], msg: 'Das ist der falsche Messwert aus der Tabelle.' },
      { ask: 3, v: w.soll[0], msg: 'Das ist der ⌀ im Abstand 10 mm. Bis zur Stirnfläche sind es noch 10 mm.' },
    ];
  },
  tipps: () => ['Die Messstellen liegen immer 20 mm auseinander. Der Durchmesser muss jedes Mal gleich viel wachsen.', 'Suche drei Messungen, die zusammenpassen. Achtung: Von Messung 1 zu 3 sind es 40 mm.', 'C = (D − d) : L mit zwei richtigen Messungen. Dann vom bekannten ⌀ aus vor oder zurück rechnen.'],
  loesung: (p) => {
    const w = g38(p), g = [0, 1, 2, 3].filter((i) => i !== p.i), a = g[0], b = g[2], n = XM[b] - XM[a], dd = rd(w.soll[b] - w.soll[a]);
    return [
      `Formel ohne Zahlen: ${eq(`C = (${l('D')} − ${l('d')}) : ${l('L')}`)}`,
      `a) Die Messungen ${g.map((i) => i + 1).join(', ')} wachsen gleichmässig: ${fmt(20 / p.x, 2)} mm auf 20 mm. <b>Messung ${p.i + 1}</b> passt nicht dazu.`,
      `b) ${eq(`C = (${fmt(w.soll[b], 2)} − ${fmt(w.soll[a], 2)}) mm : ${n} mm = ${fmt(dd, 2)} : ${n} = 1 : <b>${p.x}</b>`)}`,
      `c) ${eq(`${fmt(w.soll[a], 2)} mm ${p.i < a ? '−' : '+'} ${Math.abs(XM[p.i] - XM[a])} mm : ${p.x} = <b>${fmt(w.soll[p.i], 2)} mm</b>`)}. Gemessen war ${fmt(w.ist[p.i], 2)} mm.`,
      `d) ${eq(`${fmt(w.soll[a], 2)} mm − ${XM[a]} mm : ${p.x} = <b>${fmt(p.d0)} mm</b>`)}`,
    ];
  },
});

// ---------- kg39: Unbekannter Morsekegel, TB rückwärts ----------
/** TB S. 254: Kegelschaft Form A, l_1 und d_3 in mm für MK 0 bis 6. */
export const MORSE_L1 = [50, 53.5, 64, 81, 102.5, 129.5, 182];
const g39 = (n: number) => ({ d1: MORSE_D1[n], x: morseX(n), l1: MORSE_L1[n], dk: MORSE_D1[n] - MORSE_L1[n] / morseX(n) });
const K39: Task = task<{ n: number }>({
  id: 'kg39', karte: 'werkzeug', stufe: 2, familie: 'umgekehrt', title: 'Fräser ohne Schild: Welcher Morsekegel ist das?', src: `${EIG}, Tabelle TB S. 254`,
  gen: erst({ n: 3 }, () => ({ n: pick([1, 2, 3, 4, 5]) })),
  text: (p) => `Auf einem alten Fräser mit Kegelschaft (Form A, mit Anzuggewinde) ist die Grösse nicht mehr lesbar. Mit dem Messschieber misst du am dicken Ende des Kegels (bei d_1) etwa ${fmt(MORSE_D1[p.n], 1)} mm. Es ist ein Morsekegel. Mach zuerst eine Skizze mit d_1, l_1 und dem kleinen Durchmesser. Die Masse fehlen: Tabellenbuch, Tabelle «Metrische Kegel, Morse-, Steilkegel». a) Welche Grösse hat der Morsekegel (MK …)? b) Wie gross ist x in der Verjüngung 1 : x? c) Wie lang ist der Kegel (l_1)? d) Berechne den Durchmesser am dünnen Ende im Abstand l_1 von d_1.`,
  asks: (p) => { const w = g39(p.n); return [ex('a) MK', '', p.n), ex('b) x', '', w.x, 3), ex('c) l_1', 'mm', w.l1, 1), { k: 'd) kleiner ⌀', unit: 'mm', v: w.dk, tol: 0.004 }]; },
  fehler: (p) => {
    const w = g39(p.n);
    return [
      { ask: 1, v: 20, msg: '1 : 20 gilt für die metrischen Kegel. Jeder Morsekegel hat einen eigenen Wert.' },
      { ask: 1, v: morseX(p.n + 1), msg: 'Das ist die nächste Zeile. Halte ein Lineal unter die Zeile.' },
      { ask: 3, v: w.d1 - w.l1 / w.x / 2, msg: 'C gilt für den ganzen Durchmesser. Nicht halbieren.' },
      { ask: 3, v: w.d1 - (2 * w.l1) / w.x, msg: 'C gilt für den ganzen Durchmesser. Nicht verdoppeln.' },
      { ask: 3, v: w.d1 + w.l1 / w.x, msg: 'Zum dünnen Ende hin wird der Durchmesser kleiner.' },
    ];
  },
  tipps: () => ['Vergleiche deinen Messwert mit der Spalte d_1. Die Grössen liegen weit auseinander.', 'Bleib in der gleichen Zeile: l_1 und ganz rechts die Verjüngung.', 'd = d_1 − l_1 : x'],
  loesung: (p) => {
    const w = g39(p.n);
    return [
      `Formel ohne Zahlen: ${eq(`${l('d')} = ${l('d_1')} − C · ${l('l_1')}`)}`,
      `a) Am nächsten liegt ${eq(`${l('d_1')} = ${fmt(w.d1, 3)} mm`)}. Es ist <b>MK ${p.n}</b>.`,
      `b) Verjüngung <b>1 : ${MORSE[p.n]}</b>`,
      `c) ${eq(`${l('l_1')} = <b>${fmt(w.l1, 1)} mm</b>`)}`,
      `d) ${eq(`${l('d')} = ${fmt(w.d1, 3)} mm − ${fmt(w.l1, 1)} mm : ${MORSE[p.n]} = <b>${fmt(w.dk, 2)} mm</b>`)}. Kontrolle: In der Tabelle steht d_3, fast der gleiche Wert.`,
    ];
  },
  loesungsbild: (p) => { const w = g39(p.n); return B.kegel({ D: `d_1 = ${fmt(w.d1, 3)}`, d: `⌀${fmt(w.dk, 2)}`, L: `l_1 = ${fmt(w.l1, 1)}`, C: `1 : ${MORSE[p.n]}`, titel: `Morsekegel MK ${p.n}` }); },
});

// ---------- kg40: Nabe steht zu weit aussen ----------
type P40 = { x: number; ist: number; soll: number; o: number[][] };
const g40 = (p: P40) => { const ds = rd(p.ist - p.soll), dd = ds / p.x; return { ds, dd, ap: dd / 2 }; };
const K40: Task = task<P40>({
  id: 'kg40', karte: 'pruefung', stufe: 3, familie: 'waswaere', title: 'Die Nabe sitzt zu weit aussen: Wie viel abdrehen?', src: EIG,
  gen: erst<P40>({ x: 10, ist: 4, soll: 1.5, o: [[1, 0, 2]] }, () => ({ x: pick([5, 10, 12, 20]), ist: pick([3, 3.5, 4, 4.5, 5]), soll: pick([1, 1.5, 2]), o: ord(3) })),
  text: (p) => `Eine Nabe mit Innenkegel wird auf den Kegel einer Welle gesteckt. Die Verjüngung ist C = 1 : ${p.x}. Am dicken Ende des Kegels hat die Welle einen Bund. Die Nabe klemmt schon fest, aber zwischen Nabe und Bund bleiben ${fmt(p.ist)} mm Spalt. Verlangt sind ${fmt(p.soll)} mm. Mach zuerst eine Skizze im Schnitt. a) Wie weit muss die Nabe noch in Achsrichtung rutschen? b) Welchen Teil bearbeitest du? c) Um wie viel mm muss der Durchmesser dort kleiner werden? d) Welche Schnitttiefe pro Seite stellst du ein? e) Du nimmst aus Versehen 0,1 mm im Durchmesser zu viel weg. Wie viel mm rutscht die Nabe dadurch zu weit?`,
  asks: (p) => {
    const w = g40(p);
    return [
      { k: 'a) Weg der Nabe', unit: 'mm', v: w.ds },
      W('b) bearbeiten', p.o[0], 'den Aussenkegel der Welle', [
        ['die Stirnfläche der Nabe', 'Dann wird nur die Nabe kürzer. Der Sitz auf dem Kegel bleibt gleich, die Nabe rutscht nicht weiter.'],
        ['den Aussen-⌀ der Nabe', 'Der Aussen-⌀ der Nabe hat keinen Einfluss auf den Sitz am Kegel.'],
      ]),
      { k: 'c) Δd', unit: 'mm', v: w.dd, d: 3 }, { k: 'd) Schnitttiefe pro Seite', unit: 'mm', v: w.ap, d: 4 }, { k: 'e) zu weit', unit: 'mm', v: 0.1 * p.x },
    ];
  },
  fehler: (p) => {
    const w = g40(p);
    return [
      { ask: 0, v: p.ist, msg: `Es soll noch ${fmt(p.soll)} mm Spalt bleiben.` },
      { ask: 2, v: w.ds * p.x, msg: `Umgekehrt: Auf ${p.x} mm Länge ändert der Durchmesser nur 1 mm. Also teilen.` },
      { ask: 2, v: p.ist / p.x, msg: 'Nimm den Weg aus a), nicht den ganzen Spalt.' },
      { ask: 3, v: w.dd, msg: 'Das ist die Änderung im Durchmesser. Pro Seite ist es die Hälfte.' },
      { ask: 4, v: 0.1 / p.x, msg: 'Umgekehrt: Kleiner Fehler im Durchmesser, grosser Weg in Achsrichtung.' },
    ];
  },
  tipps: () => ['Zeichne den Bund links und den Kegel nach rechts dünner. Die Nabe muss nach links.', 'C = Δd : Δl. Stelle nach Δd um.', 'Schnitttiefe pro Seite = Δd : 2. Für e): Δl = Δd · x.'],
  loesung: (p) => {
    const w = g40(p), z = (x: number, n: number) => (Math.abs(x - Number(x.toFixed(n))) < 1e-9 ? '=' : '≈');
    return [
      `Formel ohne Zahlen: ${eq(`C = ${l('Δd')} : ${l('Δl')}`)} → ${eq(`${l('Δd')} = C · ${l('Δl')}`)}`,
      `a) ${eq(`${l('Δl')} = ${fmt(p.ist)} mm − ${fmt(p.soll)} mm = <b>${fmt(w.ds)} mm</b>`)}`,
      'b) <b>Den Aussenkegel der Welle</b>. Wird er dünner, rutscht die Nabe weiter zum Bund. (Den Innenkegel der Nabe ausdrehen ginge auch.)',
      `c) ${eq(`${l('Δd')} = ${fmt(w.ds)} mm : ${p.x} ${z(w.dd, 3)} <b>${fmt(w.dd, 3)} mm</b>`)}`,
      `d) ${eq(`${fmt(w.ds)} mm : ${p.x} : 2 ${z(w.ap, 4)} <b>${fmt(w.ap, 4)} mm</b>`)}`,
      `e) ${eq(`${l('Δl')} = 0,1 mm · ${p.x} = <b>${fmt(0.1 * p.x)} mm</b>`)}. Darum am Kegel in kleinen Schritten drehen und oft probieren.`,
      'Warnung: Zum Probieren die Drehmaschine ausschalten und warten, bis sie steht.',
    ];
  },
  loesungsbild: (p) => { const w = g40(p); return A.nabeAmBund({ spalt: `Spalt ${fmt(p.ist)} (Soll ${fmt(p.soll)})`, C: `1 : ${p.x}`, weg: `${fmt(w.ds)} mm`, unten: `Der Kegel wird im ⌀ um ${fmt(w.dd, 3)} mm kleiner` }); },
});

export const ABWECHSLUNG: Task[] = sauber([K37, K38, K39, K40]);
