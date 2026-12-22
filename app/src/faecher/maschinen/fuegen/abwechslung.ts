// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Versuchstabelle, Richtwerte aus dem Tabellenbuch.
// Tabellenwerte im Seitenbild geprüft: TB S. 97 (a und z), S. 402 (MAG, Kehlnaht, Position PB), S. 411 (τ_B Epoxidharz).
import { task, type NumAsk, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../hilfe';
import * as B from './bilder';
import * as A from './bilder-abwechslung';
import { masse } from './rechnen';

const EIG = 'eigene Aufgabe';
const ex = (k: string, unit: string, v: number, d?: number): NumAsk => ({ k, unit, v, exakt: true, ...(d === undefined ? {} : { d }) });
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- fg56: z mit a verwechselt, nur Text ----------
type P56 = { z: number; L: number; o: number[][] };
const g56 = (p: P56) => { const a = p.z / Math.SQRT2, Az = (p.z * p.z) / 2, Aa = p.z * p.z; return { a, Az, Aa, m: masse((Aa - Az) * p.L * 1000) }; };
const F56: Task = task<P56>({
  id: 'fg56', karte: 'naht', stufe: 3, familie: 'fehler', title: 'Fehler finden: z gelesen, a geschweisst', src: `${EIG}, a und z nach TB S. 97`,
  gen: erst<P56>({ z: 6, L: 4, o: [[2, 0, 1]] }, () => ({ z: pick([4, 5, 6, 7, 8]), L: pick([2, 3, 4, 5, 6, 8]), o: ord(3) })),
  text: (p) => `Zwei Bleche stehen rechtwinklig aufeinander und werden mit einer Kehlnaht verbunden. Auf der Zeichnung steht beim Schweisssymbol z${p.z}. Der Schweisser liest a${p.z} und schweisst eine Naht mit der Nahtdicke ${p.z} mm. Mach zuerst eine Skizze: beide Nähte im Querschnitt, nebeneinander, mit den Massen a und z. Annahme: Der Querschnitt ist ein rechtwinkliges, gleichschenkliges Dreieck, ohne Überhöhung. a) Welche Nahtdicke a war bestellt? b) Wie gross ist der bestellte Querschnitt? c) Wie gross ist der geschweisste Querschnitt? d) Wie viel Schweissgut ist auf ${p.L} m Naht zu viel (ϱ = 7,85 g/cm³)? e) Was ist die Folge der zu dicken Naht?`,
  asks: (p) => {
    const w = g56(p);
    return [
      { k: 'a) a', unit: 'mm', v: w.a }, { k: 'b) A bestellt', unit: 'mm²', v: w.Az }, { k: 'c) A geschweisst', unit: 'mm²', v: w.Aa }, { k: 'd) zu viel', unit: 'g', v: w.m },
      W('e) Folge', p.o[0], 'mehr Wärme und mehr Verzug', [
        ['weniger Wärme und mehr Verzug', 'Mehr Schweissgut braucht mehr Energie. Es kommt mehr Wärme ins Blech.'],
        ['mehr Wärme und weniger Verzug', 'Die grössere Naht schrumpft beim Abkühlen stärker. Der Verzug wird grösser.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = g56(p);
    return [
      { ask: 0, v: p.z * Math.SQRT2, msg: 'Umgekehrt: a ist kürzer als z. a = z : √2.' },
      { ask: 0, v: p.z / 2, msg: 'a ist die Höhe auf der langen Seite des Dreiecks: z : √2, nicht z : 2.' },
      { ask: 1, v: w.Aa, msg: 'Das Dreieck ist nur das halbe Quadrat: z² : 2.' },
      { ask: 2, v: w.Az, msg: 'Jetzt ist a gegeben, nicht z. Bei 90° gilt A = a².' },
      { ask: 3, v: masse(w.Aa * p.L * 1000), msg: 'Das ist das ganze Schweissgut. Gefragt ist nur der Unterschied.' },
      { ask: 3, v: w.m / 1000, msg: 'Das sind kg. Gefragt sind Gramm.' },
    ];
  },
  tipps: () => ['z ist die Länge eines Schenkels am Blech. a ist die Höhe vom Eckpunkt senkrecht auf die lange Seite.', 'Rechtwinklig und gleichschenklig: a = z : √2. Querschnitt = z² : 2 oder a².', 'd) V = ΔA · L (L in mm). 1 cm³ = 1000 mm³. m = V · ϱ.'],
  loesung: (p) => {
    const w = g56(p), V = ((w.Aa - w.Az) * p.L * 1000) / 1000;
    return [
      `Formel ohne Zahlen: ${eq(`${l('a')} = ${l('z')} : √2`)}, ${eq(`A = ${l('z')}² : 2 = ${l('a')}²`)}, ${eq(`m = ΔA · ${l('L')} · ϱ`)}`,
      `a) ${eq(`${l('a')} = ${p.z} mm : √2 = <b>${fmt(w.a, 2)} mm</b>`)}`,
      `b) ${eq(`A = (${p.z} mm)² : 2 = <b>${fmt(w.Az, 1)} mm²</b>`)}`,
      `c) ${eq(`A = (${p.z} mm)² = <b>${w.Aa} mm²</b>`)}, also doppelt so viel`,
      `d) ${eq(`V = ${fmt(w.Aa - w.Az, 1)} mm² · ${fmt(p.L * 1000)} mm = ${fmt(V, 1)} cm³`)}, ${eq(`m = ${fmt(V, 1)} cm³ · 7,85 g/cm³ = <b>${fmt(w.m, 0)} g</b>`)}`,
      'e) <b>Mehr Wärme und mehr Verzug.</b> Dazu mehr Zeit und mehr Draht. Eine dickere Naht ist nicht einfach besser.',
    ];
  },
  loesungsbild: (p) => { const w = g56(p); return A.zUndA({ z: `z = ${p.z}`, a: `a = ${fmt(w.a, 2)}`, a2: `a = ${p.z}`, z2: `z = ${fmt(p.z * Math.SQRT2, 2)}` }); },
});

// ---------- fg57: MAG-Kehlnaht planen, Richtwerte aus dem TB ----------
/** TB S. 402, MAG für unlegierte Stähle, Kehlnaht, Position PB: Zusatz g/m, Hauptnutzungszeit min/m, Gas l/min. */
export const MAG: Record<number, { g: number; t: number; q: number }> = {
  3: { g: 90, t: 1.4, q: 10 }, 4: { g: 140, t: 2.1, q: 10 }, 5: { g: 215, t: 2.6, q: 15 }, 6: { g: 300, t: 3.5, q: 15 }, 7: { g: 390, t: 4.6, q: 15 }, 8: { g: 545, t: 6.4, q: 15 },
};
type P57 = { a: number; n: number; L: number };
const g57 = (p: P57) => { const z = MAG[p.a], Lg = (p.n * p.L) / 1000; return { ...z, Lg, m: z.g * Lg, th: z.t * Lg, V: z.t * Lg * z.q }; };
const F57: Task = task<P57>({
  id: 'fg57', karte: 'schweissen', stufe: 2, familie: 'kette', title: 'MAG-Naht planen: Draht, Zeit und Gas', src: `${EIG}, Richtwerte TB S. 402`,
  gen: erst<P57>({ a: 5, n: 8, L: 300 }, () => ({ a: pick([3, 4, 5, 6, 7, 8]), n: pick([4, 6, 8, 12]), L: pick([150, 200, 250, 300, 400]) })),
  text: (p) => `An einem Maschinengestell aus unlegiertem Stahl sind ${p.n} Kehlnähte zu schweissen. Jede ist ${p.L} mm lang und hat die Nahtdicke a = ${p.a} mm. Geschweisst wird mit MAG in der Position PB. Der Stundenlohn ist 75 Franken. Die Richtwerte fehlen: Tabellenbuch, «Nahtplanung, Einstell- und Leistungswerte beim Schweissen», Kehlnaht. a) Wie viel Schweisszusatz brauchst du pro Meter? b) Wie lang ist die Hauptnutzungszeit pro Meter? c) Wie viel Schweisszusatz brauchst du für alle Nähte? d) Wie lange brennt der Lichtbogen insgesamt? e) Wie viel Schutzgas strömt in dieser Zeit aus?`,
  asks: (p) => { const w = g57(p); return [ex('a) Zusatz pro Meter', 'g/m', w.g), ex('b) Zeit pro Meter', 'min/m', w.t, 1), { k: 'c) Zusatz', unit: 'g', v: w.m }, { k: 'd) Zeit', unit: 'min', v: w.th }, { k: 'e) Schutzgas', unit: 'l', v: w.V }]; },
  fehler: (p) => {
    const w = g57(p), n = MAG[p.a + 1] ?? MAG[p.a - 1];
    return [
      { ask: 0, v: n.g, msg: `Falsche Zeile. Suche a = ${p.a} mm.` },
      { ask: 1, v: n.t, msg: `Falsche Zeile. Suche a = ${p.a} mm.` },
      { ask: 2, v: (w.g * p.L) / 1000, msg: `Das reicht für eine Naht. Es sind ${p.n} Nähte.` },
      { ask: 3, v: w.th * 60, msg: 'Das sind Sekunden. Gefragt sind Minuten.' },
      { ask: 4, v: w.q * w.Lg, msg: 'Der Gasverbrauch gilt pro Minute, nicht pro Meter. Mal die Zeit rechnen.' },
      { ask: 4, v: w.V * (w.q === 15 ? 10 / 15 : 1.5), msg: `Falscher Gasverbrauch. In der Zeile a = ${p.a} mm steht ein anderer Wert.` },
    ];
  },
  tipps: () => ['Oberster Block der Tabelle: MAG, unlegierte Stähle, Position PB. Die Nahtdicke steht in der ersten Zahlenspalte.', 'Zuerst die ganze Nahtlänge in m ausrechnen.', 'Gas = Schutzgasverbrauch (l/min) · Zeit (min).'],
  loesung: (p) => {
    const w = g57(p);
    return [
      `Formel ohne Zahlen: ${eq(`m = m' · ${l('L')}`)}, ${eq(`t = t' · ${l('L')}`)}, ${eq('V = Q · t')} (m' und t' = Richtwerte pro Meter)`,
      `a) Zeile a = ${p.a} mm: <b>${w.g} g/m</b>`,
      `b) Gleiche Zeile: <b>${fmt(w.t, 1)} min/m</b>, Schutzgas ${w.q} l/min`,
      `c) ${eq(`${l('L')} = ${p.n} · ${fmt(p.L / 1000)} m = ${fmt(w.Lg)} m`)}, ${eq(`m = ${w.g} g/m · ${fmt(w.Lg)} m = <b>${fmt(w.m, 0)} g</b>`)}`,
      `d) ${eq(`t = ${fmt(w.t, 1)} min/m · ${fmt(w.Lg)} m = <b>${fmt(w.th, 2)} min</b>`)}`,
      `e) ${eq(`V = ${w.q} l/min · ${fmt(w.th, 2)} min = <b>${fmt(w.V, 1)} l</b>`)}`,
      'Den Stundenlohn brauchst du hier nicht. Warnung: Nur mit Schweisserschutzschild und Absaugung schweissen.',
    ];
  },
});

// ---------- fg58: Zugscherversuch, Tabelle ----------
/** Versuchsreihen (Werte der Aufgabe): Bruchkraft in kN bei l_ü = 10, 20, 30, 40 mm. */
export const VERSUCH = [
  { b: 25, F: [5, 8.5, 10.5, 11.5] }, { b: 20, F: [4.4, 7.2, 9, 10] }, { b: 30, F: [6.6, 11.1, 13.8, 15] },
];
const LU = [10, 20, 30, 40];
type P58 = { i: number; k: number; o: number[][] };
const g58 = (p: P58) => { const q = VERSUCH[p.i], F = p.k * q.F[1]; return { ...q, t1: (q.F[0] * 1000) / (q.b * 10), t4: (q.F[3] * 1000) / (q.b * 40), Fz: +F.toFixed(4), bn: p.k * q.b }; };
const F58: Task = task<P58>({
  id: 'fg58', karte: 'kleben', stufe: 3, familie: 'kette', title: 'Klebversuch auswerten: länger oder breiter kleben?', src: EIG,
  gen: erst<P58>({ i: 0, k: 2, o: [[1, 0, 2]] }, () => ({ i: pick([0, 1, 2]), k: pick([1.5, 2, 2.5, 3]), o: ord(3) })),
  text: (p) => { const w = g58(p); return `Zwei Bleche wurden überlappt geklebt und bis zum Bruch gezogen. Alle Proben waren b = ${w.b} mm breit und gleich geklebt. Nur die Überlappungslänge l_ü war verschieden: ${tab(['l_ü in mm', ...LU.map(String)], [['Bruchkraft F in kN', ...w.F.map((x) => fmt(x, 1))]])}a) Wie gross war die mittlere Scherspannung beim Bruch bei l_ü = 10 mm? b) Und bei l_ü = 40 mm? c) Was zeigt der Vergleich? d) Eine Verbindung muss ${fmt(w.Fz, 2)} kN bis zum Bruch halten. Die Überlappung bleibt 20 mm. Annahme: Die Bruchkraft wächst im gleichen Verhältnis wie die Breite. Wie breit müssen die Bleche sein?`; },
  asks: (p) => {
    const w = g58(p);
    return [
      { k: 'a) τ bei 10 mm', unit: 'N/mm²', v: w.t1 }, { k: 'b) τ bei 40 mm', unit: 'N/mm²', v: w.t4 },
      W('c) Lange Überlappung', p.o[0], 'trägt pro mm² schlechter', [
        ['trägt pro mm² gleich gut', 'Vergleiche a) und b). Dann wäre die Spannung beim Bruch gleich.'],
        ['trägt pro mm² besser', 'Vergleiche a) und b). Bei 40 mm ist die Spannung beim Bruch kleiner.'],
      ]),
      { k: 'd) Breite b', unit: 'mm', v: w.bn },
    ];
  },
  fehler: (p) => {
    const w = g58(p);
    return [
      { ask: 0, v: w.t1 / 1000, msg: 'F zuerst in N umrechnen: 1 kN = 1000 N.' },
      { ask: 1, v: (w.F[3] * 1000) / (w.b * 10), msg: 'Zu 40 mm Überlappung gehört auch die grössere Fläche b · 40 mm.' },
      { ask: 3, v: (w.Fz * 1000) / (w.t1 * 20), msg: 'Mit der Spannung von l_ü = 10 mm gerechnet. Bei 20 mm ist sie kleiner.' },
      { ask: 3, v: (w.Fz * 1000) / (w.t4 * 20), msg: 'Nimm die Spalte l_ü = 20 mm, nicht 40 mm.' },
    ];
  },
  tipps: () => ['Geklebte Fläche = b · l_ü. Die Bruchkraft steht in kN.', 'τ = F : (b · l_ü). Rechne beide Enden der Tabelle.', 'd) Spalte 20 mm nehmen und mit dem Verhältnis der Kräfte rechnen.'],
  loesung: (p) => {
    const w = g58(p);
    return [
      `Formel ohne Zahlen: ${eq(`τ = ${f('F')} : (${l('b')} · ${l('l_ü')})`)}`,
      `a) ${eq(`τ = ${fmt(w.F[0] * 1000)} N : (${w.b} · 10) mm² = <b>${fmt(w.t1, 1)} N/mm²</b>`)}`,
      `b) ${eq(`τ = ${fmt(w.F[3] * 1000)} N : (${w.b} · 40) mm² = <b>${fmt(w.t4, 1)} N/mm²</b>`)}`,
      'c) Die lange Überlappung <b>trägt pro mm² schlechter</b>. Die Spannung ist an den Enden der Klebfläche am grössten. Die Mitte hilft nur wenig mit.',
      `d) ${eq(`${l('b')} = ${w.b} mm · ${fmt(w.Fz, 2)} kN : ${fmt(w.F[1], 1)} kN = <b>${fmt(w.bn)} mm</b>`)}`,
      'Merke: Breiter kleben hilft voll. Länger kleben hilft immer weniger.',
    ];
  },
  loesungsbild: (p) => B.ueberlapp({ art: 'kleben', F: 'F', l: 'l_ü', b: `b = ${g58(p).b}` }),
});

// ---------- fg59: Kappe auf Rohr geklebt, nur Text, τ_B aus dem TB ----------
type P59 = { d: number; lk: number; p: number };
const g59 = (p: P59) => { const F = (p.p / 10) * ((Math.PI * p.d * p.d) / 4), A1 = Math.PI * p.d * p.lk, t = F / A1; return { F, A1, t, v: 10 / t }; };
const F59: Task = task<P59>({
  id: 'fg59', karte: 'kleben', stufe: 3, familie: 'kette', title: 'Geklebte Kappe unter Druck: Hält die Klebung?', src: `${EIG}, τ_B aus TB S. 411`,
  gen: erst<P59>({ d: 30, lk: 20, p: 60 }, () => { for (;;) { const p = { d: pick([20, 25, 30, 40, 50]), lk: pick([15, 20, 25, 30, 40]), p: pick([16, 25, 40, 60]) }; const v = g59(p).v; if (v > 1.8 && v < 9) return p; } }),
  text: (p) => `Ein Rohr mit dem Aussendurchmesser ${p.d} mm wird am Ende mit einer Kappe verschlossen. Die Kappe steckt ${p.lk} mm weit über dem Rohr und ist dort ringsum mit Epoxidharz aufgeklebt. Im Rohr ist Öl mit einem Überdruck von ${p.p} bar. Mach zuerst eine Skizze im Längsschnitt und markiere die Klebfläche. Annahme: Das Öl kommt bis zum Klebspalt, der Druck wirkt also auf die Kreisfläche mit ⌀${p.d} mm. Die Zugscherfestigkeit fehlt: Tabellenbuch, Tabelle «Klebstoffe», Spalte τ_B. Rechne mit dem kleinsten Wert für Epoxidharz. a) Mit welcher Kraft drückt das Öl die Kappe weg? b) Wie gross ist die Klebfläche? c) Wie gross ist die Scherspannung in der Klebschicht? d) Welchen Wert τ_B nimmst du? e) Wie gross ist die Sicherheit gegen Bruch?`,
  asks: (p) => { const w = g59(p); return [{ k: 'a) F', unit: 'N', v: w.F }, { k: 'b) Klebfläche', unit: 'mm²', v: w.A1 }, { k: 'c) τ', unit: 'N/mm²', v: w.t }, ex('d) τ_B', 'N/mm²', 10), { k: 'e) Sicherheit ν', unit: '', v: w.v }]; },
  fehler: (p) => {
    const w = g59(p);
    return [
      { ask: 0, v: w.F * 10, msg: '1 bar = 0,1 N/mm². Der Druck ist 10-mal kleiner.' },
      { ask: 0, v: (p.p / 10) * w.A1, msg: 'Der Druck schiebt auf den Boden der Kappe, also auf die Kreisfläche.' },
      { ask: 1, v: (Math.PI * p.d * p.d) / 4, msg: 'Geklebt ist der Mantel, nicht die Stirnfläche: π · d · l.' },
      { ask: 1, v: p.d * p.lk, msg: 'Die Klebung geht ringsum: Umfang π · d mal Länge.' },
      { ask: 3, v: 35, msg: 'Das ist der grösste Wert. Sicher rechnen heisst: den kleinsten nehmen.' },
      { ask: 3, v: 6, msg: 'Das ist der kleinste Wert von MMA. Suche die Zeile Epoxidharz.' },
      { ask: 4, v: w.t / 10, msg: 'Umgekehrt: Sicherheit = Festigkeit : vorhandene Spannung.' },
    ];
  },
  tipps: () => ['Zwei verschiedene Flächen: Der Druck wirkt auf den Kreis. Der Klebstoff sitzt auf dem Zylindermantel.', 'F = p · π · d² : 4 mit 1 bar = 0,1 N/mm². Klebfläche = π · d · l.', 'τ = F : A_Kleb. Dann ν = τ_B : τ.'],
  loesung: (p) => {
    const w = g59(p);
    return [
      `Formel ohne Zahlen: ${eq(`${f('F')} = p · π · ${l('d')}² : 4`)}, ${eq(`τ = ${f('F')} : (π · ${l('d')} · ${l('l')})`)}, ${eq('ν = τ_B : τ')}`,
      `a) ${eq(`${p.p} bar = ${fmt(p.p / 10)} N/mm²`)}, ${eq(`${f('F')} = ${fmt(p.p / 10)} N/mm² · π · (${p.d} mm)² : 4 = ${f(`<b>${fmt(w.F, 0)} N</b>`)}`)}`,
      `b) ${eq(`A = π · ${p.d} mm · ${p.lk} mm = <b>${fmt(w.A1, 0)} mm²</b>`)}`,
      `c) ${eq(`τ = ${fmt(w.F, 0)} N : ${fmt(w.A1, 0)} mm² = <b>${fmt(w.t, 2)} N/mm²</b>`)}`,
      `d) Epoxidharz: τ_B = 10 … 35 N/mm². Kleinster Wert: <b>10 N/mm²</b>`,
      `e) ${eq(`ν = 10 : ${fmt(w.t, 2)} = <b>${fmt(w.v, 1)}</b>`)}`,
      'Die Klebung hält rechnerisch. Bei Wärme und nach langer Zeit wird Klebstoff schwächer. Warnung: Nie selbst gebaute Druckteile ohne Druckprüfung benutzen.',
    ];
  },
  loesungsbild: (p) => { const w = g59(p); return A.kappe({ d: `⌀${p.d}`, l: `${p.lk}`, F: 'F', p: `p = ${p.p} bar`, unten: `Klebfläche = π · ${p.d} · ${p.lk} = ${fmt(w.A1, 0)} mm²` }); },
});

export const ABWECHSLUNG: Task[] = sauber([F56, F57, F58, F59]);
