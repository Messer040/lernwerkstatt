// Abwechslung Runde 2 (22.12.2026): Text mit eigener Skizze, Versuchstabelle, Werte aus dem Tabellenbuch.
// Basis: Tabellenbuch Metall S. 386 (kleinster zulässiger Biegeradius, L = a + b + c + … − n · v, aufrunden) und S. 387 (v, k_R).
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as A from './bilder-abwechslung';
import { auf, bogen, v90, V90 } from './rechnen';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const r1 = (x: number) => +x.toFixed(1);
// L ist exakt. tol dort nur, damit `sauber` die Hinweise zum Abrunden (1 mm daneben) nicht als «zu nah» streicht.

// ---------- b27: Hutprofil nur aus dem Text, v aus der Tabelle, ganze Breite aus der eigenen Skizze ----------
type P27 = { f: number; h: number; t: number; r: number; s: number };
const w27 = (p: P27) => {
  const v = v90(p.r, p.s), roh = r1(2 * p.f + 2 * p.h + p.t - 4 * v);
  return { v, roh, L: auf(roh), b: r1(2 * p.f + p.t - 2 * p.s) };
};
const B27: Task = task<P27>({
  id: 'b27', karte: 'profile', stufe: 2, familie: 'kette', title: 'Kabelabdeckung: zuerst skizzieren', src: 'Eigene Aufgabe, v nach Tabellenbuch S. 387',
  gen: erst<P27>({ f: 20, h: 25, t: 50, r: 6, s: 2 }, () => ({ f: pick([20, 22, 25]), h: pick([25, 30, 35]), t: pick([40, 50, 60, 70]), r: pick([4, 6]), s: pick([1.5, 2, 3]) })),
  text: (p) => `Eine Kabelabdeckung wird aus einem Blechstreifen gebogen (Blechdicke s = ${fmt(p.s)} mm, alle Innenradien r = ${p.r} mm, alle Biegungen 90°). Von links nach rechts: ein waagrechter Flansch, eine Seitenwand nach oben, ein waagrechter Deckel, eine Seitenwand nach unten, wieder ein waagrechter Flansch nach aussen. Aussenmasse: Flansche je ${l(p.f + ' mm')}, Höhe ${l(p.h + ' mm')}, Deckel ${l(p.t + ' mm')}. Aussenmass heisst: An jeder Biegung zählt die Blechdicke mit. <b>Mach zuerst eine Skizze von der Seite.</b> a) Wie viele Biegestellen hat das Teil? b) Such den Ausgleichswert v im Tabellenbuch (Stichwort «Ausgleichswerte»). c) Gestreckte Länge L, auf ganze mm aufgerundet? d) Wie breit ist das fertige Teil über alles?`,
  asks: (p) => {
    const w = w27(p);
    return [
      { k: 'a) Biegestellen n', unit: '', v: 4, exakt: true, d: 0 },
      { k: 'b) v', unit: 'mm', v: w.v, exakt: true, d: 1 },
      { k: 'c) L', unit: 'mm', v: w.L, exakt: true, tol: 0.0005, d: 0 },
      { k: 'd) ganze Breite', unit: 'mm', v: w.b, exakt: true, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w27(p);
    return [
      { ask: 0, v: 5, msg: '5 ist die Anzahl der Schenkel. Biegestellen gibt es eine weniger.' },
      { ask: 2, v: auf(w.roh + 3 * w.v), msg: 'Du hast v nur einmal abgezogen. Für jede der 4 Biegestellen ein v abziehen.' },
      { ask: 2, v: Math.floor(w.roh), msg: 'Gestreckte Längen rundet man auf volle mm auf, nicht ab.' },
      { ask: 3, v: 2 * p.f + p.t, msg: 'Die zwei Seitenwände sind doppelt gezählt: Sie stecken im Flanschmass und im Deckelmass. Zweimal s abziehen.' },
      { ask: 3, v: r1(2 * p.f + p.t - 4 * p.s), msg: 'Zu viel abgezogen. Es sind nur zwei Seitenwände, jede ist einmal zu viel gezählt.' },
    ];
  },
  tipps: () => [
    'Zeichne das Blech von der Seite mit zwei Linien (Blechdicke), wie ein Hut mit Krempe.',
    'Zähle die Ecken in der Skizze. In der Tabelle: Zeile r, Spalte s.',
    'L = Summe aller 5 Schenkel − n · v. Für d): Trag Flansch- und Deckelmass ein. Welche Fläche der Seitenwand ist die Grenze?',
  ],
  loesung: (p) => {
    const w = w27(p);
    return [
      `Formel ohne Zahlen: ${eq(l('L') + ' = ' + l('a') + ' + ' + l('b') + ' + ' + l('c') + ' + … − n · v')}`,
      'a) Skizze: 5 Schenkel, dazwischen <b>4 Biegestellen</b>.',
      `b) Tabelle «Ausgleichswerte v für 90°», Zeile r = ${p.r}, Spalte s = ${fmt(p.s)}: <b>v = ${fmt(w.v, 1)} mm</b>`,
      `c) ${eq(`L = ${p.f} + ${p.h} + ${p.t} + ${p.h} + ${p.f} − 4 · ${fmt(w.v, 1)} = ${fmt(w.roh, 1)} mm`)}, aufgerundet <b>L = ${w.L} mm</b>`,
      `d) Beide Seitenwände stecken im Flanschmass und im Deckelmass: ${eq(`2 · ${p.f} mm + ${p.t} mm − 2 · ${fmt(p.s)} mm = <b>${fmt(w.b, 1)} mm</b>`)}`,
      'Merke: Aussenmasse darf man nicht einfach zusammenzählen. Die Skizze mit Blechdicke zeigt, was doppelt ist.',
    ];
  },
  loesungsbild: (p) => A.hut({ ...p, b: `${fmt(w27(p).b, 1)}` }),
});

// ---------- b28: kleinster zulässiger Biegeradius je nach Walzrichtung, dann v ----------
/** Kleinster zulässiger Biegehalbmesser in mm, Kaltbiegen von Stahl (TB S. 386): Blechdicke s → r */
const RMIN: Record<string, { quer: Record<number, number>; längs: Record<number, number> }> = {
  S235JR: { quer: { 3: 3, 4: 5, 5: 6, 6: 8, 8: 12 }, längs: { 3: 3, 4: 6, 5: 8, 6: 10, 8: 16 } },
  S275JR: { quer: { 3: 4, 4: 5, 5: 8, 6: 10, 8: 16 }, längs: { 3: 4, 4: 6, 5: 10, 6: 12, 8: 20 } },
  S355JR: { quer: { 3: 5, 4: 6, 5: 8, 6: 10, 8: 16 }, längs: { 3: 5, 4: 8, 5: 10, 6: 12, 8: 20 } },
};
type R28 = 'quer' | 'längs';
type P28 = { st: string; s: number; ri: R28; a: number; b: number; o: number[][] };
const RV = Object.keys(V90).map(Number).sort((x, y) => x - y);
const w28 = (p: P28) => {
  const rm = RMIN[p.st][p.ri][p.s], r = RV.find((x) => x >= rm)!, v = v90(r, p.s);
  return { rm, r, v, roh: r1(p.a + p.b - v), L: auf(p.a + p.b - v), falsch: RMIN[p.st][p.ri === 'quer' ? 'längs' : 'quer'][p.s] };
};
const B28: Task = task<P28>({
  id: 'b28', karte: 'grund', stufe: 2, familie: 'kette', title: 'Wie klein darf der Biegeradius sein?', src: 'Eigene Aufgabe, Werte nach Tabellenbuch S. 386–387',
  gen: erst<P28>({ st: 'S235JR', s: 5, ri: 'längs', a: 80, b: 60, o: ord(4) }, () => ({ st: pick(Object.keys(RMIN)), s: pick([4, 5, 6, 8]), ri: pick(['quer', 'längs'] as const), a: pick([70, 80, 90, 100]), b: pick([50, 60, 65]), o: ord(4) })),
  text: (p) => `Du konstruierst einen Haltewinkel aus ${p.st}, Blechdicke s = ${p.s} mm, Biegewinkel 90°. Er wird kalt und <b>${p.ri} zur Walzrichtung</b> gebogen. Aussenmasse: ${l(`a = ${p.a} mm`)}, ${l(`b = ${p.b} mm`)}. Den Radius musst du selbst festlegen. a) Wie gross ist der kleinste zulässige Biegeradius? Such im Tabellenbuch «Kleinster zulässiger Biegeradius für das Kaltbiegen von Stahl». b) Du nimmst den nächsten Radius, der auch in der Tabelle «Ausgleichswerte v» steht (gleich gross oder grösser). Welcher ist das? c) Ausgleichswert v? d) Gestreckte Länge L, auf ganze mm aufgerundet? e) Was passiert, wenn der Radius zu klein ist?`,
  asks: (p) => {
    const w = w28(p);
    return [
      { k: 'a) r min', unit: 'mm', v: w.rm, exakt: true, d: 0 },
      { k: 'b) r gewählt', unit: 'mm', v: w.r, exakt: true, d: 0 },
      { k: 'c) v', unit: 'mm', v: w.v, exakt: true, d: 1 },
      { k: 'd) L', unit: 'mm', v: w.L, exakt: true, tol: 0.0005, d: 0 },
      W('e) Zu kleiner Radius', p.o[0], 'Das Blech reisst an der Aussenseite', [
        ['Das Blech reisst an der Innenseite', 'Innen wird das Blech gestaucht. Risse entstehen dort, wo es gestreckt wird.'],
        ['Das Blech reisst in der Blechmitte', 'In der Nähe der Mitte liegt die neutrale Faser. Dort ist die Dehnung null.'],
        ['Das Blech federt nicht mehr zurück', 'Ein wenig federt jedes Blech zurück, auch bei kleinem Radius.'],
      ]),
    ];
  },
  fehler: (p) => {
    const w = w28(p);
    return [
      { ask: 0, v: w.falsch, msg: `Das ist der Wert für die andere Walzrichtung. Hier wird ${p.ri} gebogen.` },
      { ask: 3, v: p.a + p.b, msg: 'Der Ausgleichswert v fehlt noch: L = a + b − v.' },
      { ask: 3, v: auf(p.a + p.b + w.v), msg: 'v wird abgezogen, nicht dazugezählt.' },
      { ask: 3, v: Math.floor(w.roh), msg: 'Gestreckte Längen rundet man auf volle mm auf, nicht ab.' },
    ];
  },
  tipps: (p) => [
    `Erste Tabelle: Zeile ${p.st}, dann «${p.ri}». Spalte: In welchem Bereich liegt s = ${p.s} mm?`,
    'Zweite Tabelle: linke Spalte mit den Biegeradien. Nie kleiner wählen als erlaubt.',
    'L = a + b − v, dann aufrunden. Zu e): Welche Seite des Blechs wird beim Biegen länger?',
  ],
  loesung: (p) => {
    const w = w28(p);
    return [
      `Formel ohne Zahlen: ${eq(l('L') + ' = ' + l('a') + ' + ' + l('b') + ' − v')}`,
      `a) Tabelle: ${p.st}, ${p.ri}, s = ${p.s} mm (Bereich «über ${p.s === 8 ? 7 : p.s - 1} bis ${p.s}»): <b>r = ${w.rm} mm</b>`,
      `b) ${w.r === w.rm ? `r = ${w.rm} mm steht auch in der v-Tabelle` : `r = ${w.rm} mm steht nicht in der v-Tabelle, der nächste grössere ist ${w.r} mm`}: <b>r = ${w.r} mm</b>`,
      `c) Zeile r = ${w.r}, Spalte s = ${p.s}: <b>v = ${fmt(w.v, 1)} mm</b>`,
      `d) ${eq(`L = ${p.a} mm + ${p.b} mm − ${fmt(w.v, 1)} mm = ${fmt(w.roh, 1)} mm`)}, aufgerundet <b>L = ${w.L} mm</b>`,
      'e) Aussen wird das Blech gestreckt. Je kleiner der Radius, desto grösser die Dehnung. <b>Das Blech reisst an der Aussenseite.</b>',
      'Längs zur Walzrichtung braucht es bei dickerem Blech einen grösseren Radius als quer dazu.',
    ];
  },
  loesungsbild: (p) => { const w = w28(p); return A.winkel({ a: p.a, b: p.b, s: p.s, r: w.r, info: [`v = ${fmt(w.v, 1)} mm`, `L = ${w.L} mm`] }); },
});

// ---------- b29: Probestreifen biegen, v aus Messwerten, Messfehler finden ----------
/** a nie 50: Sonst gibt auch der falsche Weg b − a den richtigen Wert v. */
type P29 = { s: number; r: number[]; a: number; z: number; q: number; d: number; A: number; B: number; o: number };
const w29 = (p: P29) => {
  const v = p.r.map((r) => v90(r, p.s));
  const b = v.map((x, i) => r1(100 - p.a + x + (i === p.z ? p.d : 0)));
  return { v, b, L: auf(p.A + p.B - v[p.o]), roh: r1(p.A + p.B - v[p.o]) };
};
const B29: Task = task<P29>({
  id: 'b29', karte: 'grund', stufe: 2, familie: 'fehler', title: 'Probestreifen biegen und messen', src: 'Eigene Aufgabe, Vergleich mit Tabellenbuch S. 387',
  gen: erst<P29>({ s: 2, r: [2.5, 4, 6, 10], a: 40, z: 2, q: 1, d: 2, A: 60, B: 45, o: 3 }, () => {
    const s = pick([1, 1.5, 2, 3]), z = pick([0, 1, 2, 3]), rest = [0, 1, 2, 3].filter((i) => i !== z), q = pick(rest);
    return { s, r: s === 3 ? [4, 6, 10, 16] : [2.5, 4, 6, 10], a: pick([40, 45, 60]), z, q, d: pick([-2, 2]), A: pick([60, 70, 80]), B: pick([35, 45, 55]), o: pick(rest.filter((i) => i !== q)) };
  }),
  text: (p) => {
    const w = w29(p);
    return `In der Werkstatt biegst du vier Probestreifen aus Blech (s = ${fmt(p.s)} mm) auf 90°. Jeder Streifen ist flach genau ${l('L = 100 mm')} lang. Nach dem Biegen misst du beide Schenkel aussen.` +
      tab(['r in mm', 'a in mm', 'b in mm'], p.r.map((r, i) => [fmt(r, 1), fmt(p.a, 1), fmt(w.b[i], 1)])) +
      `a) Wie gross ist v beim Streifen mit r = ${fmt(p.r[p.q], 1)} mm? Rechne aus den Messwerten. b) Vergleiche alle vier Streifen mit der Tabelle «Ausgleichswerte» im Tabellenbuch. Bei welchem Radius ist b falsch gemessen? c) Welches b müsste dort stehen? d) Wie lang ist der Zuschnitt für einen Winkel mit den Aussenmassen ${p.A} mm und ${p.B} mm bei r = ${fmt(p.r[p.o], 1)} mm (auf ganze mm aufgerundet)?`;
  },
  asks: (p) => {
    const w = w29(p);
    return [
      { k: `a) v bei r = ${fmt(p.r[p.q], 1)}`, unit: 'mm', v: w.v[p.q], exakt: true, d: 1 },
      { kind: 'choice', k: 'b) falsch gemessen bei', opts: p.r.map((r) => `r = ${fmt(r, 1)} mm`), a: p.z, why: p.r.map((_, i) => (i === p.z ? undefined : `Dort ist v = ${fmt(p.a, 1)} + ${fmt(w.b[i], 1)} − 100 = ${fmt(w.v[i], 1)} mm. Das stimmt mit der Tabelle überein.`)) },
      { k: 'c) b richtig', unit: 'mm', v: r1(100 - p.a + w.v[p.z]), exakt: true, d: 1 },
      { k: 'd) L', unit: 'mm', v: w.L, exakt: true, tol: 0.0005, d: 0 },
    ];
  },
  fehler: (p) => {
    const w = w29(p);
    return [
      { ask: 0, v: w.b[p.q] - p.a, msg: 'v ist nicht der Unterschied der Schenkel. Stell L = a + b − v nach v um.' },
      { ask: 2, v: r1(100 - p.a), msg: 'So wäre v = 0. Nach dem Biegen sind die Aussenmasse zusammen länger als der flache Streifen.' },
      { ask: 2, v: r1(100 - p.a - w.v[p.z]), msg: 'Vorzeichen: b = L − a + v.' },
      { ask: 3, v: p.A + p.B, msg: 'Der Ausgleichswert fehlt: L = a + b − v.' },
      { ask: 3, v: Math.floor(w.roh), msg: 'Gestreckte Längen rundet man auf volle mm auf, nicht ab.' },
    ];
  },
  tipps: () => [
    'Alle Streifen waren vor dem Biegen gleich lang. L = a + b − v gilt für jede Zeile.',
    'Umstellen nach v: v = a + b − L. Rechne es für alle vier Zeilen.',
    'In der Tabelle: Spalte mit deiner Blechdicke s, dann die vier Radien vergleichen.',
  ],
  loesung: (p) => {
    const w = w29(p);
    return [
      `Formel ohne Zahlen: ${eq('v = ' + l('a') + ' + ' + l('b') + ' − ' + l('L'))}`,
      tab(['r in mm', 'v gemessen', 'v Tabelle'], p.r.map((r, i) => [fmt(r, 1), i === p.z ? `<b>${fmt(p.a + w.b[i] - 100, 1)}</b>` : fmt(p.a + w.b[i] - 100, 1), fmt(w.v[i], 1)])),
      `a) ${eq(`v = ${p.a} mm + ${fmt(w.b[p.q], 1)} mm − 100 mm = <b>${fmt(w.v[p.q], 1)} mm</b>`)}`,
      `b) Nur bei <b>r = ${fmt(p.r[p.z], 1)} mm</b> stimmen Messung und Tabelle nicht überein.`,
      `c) ${eq(`b = L − a + v = 100 mm − ${p.a} mm + ${fmt(w.v[p.z], 1)} mm = <b>${fmt(100 - p.a + w.v[p.z], 1)} mm</b>`)}`,
      `d) ${eq(`L = ${p.A} mm + ${p.B} mm − ${fmt(w.v[p.o], 1)} mm = ${fmt(w.roh, 1)} mm`)}, aufgerundet <b>L = ${w.L} mm</b>`,
      'So prüft man in der Werkstatt den Tabellenwert für das eigene Blech und die eigene Maschine.',
    ];
  },
});

// ---------- b30: Versatzbügel mit grossem Radius, nur Text ----------
type P30 = { l1: number; l2: number; l3: number; al: number; r: number; s: number; o: number[][] };
const w30 = (p: P30) => { const bo = bogen(p.r, p.s, p.al), roh = p.l1 + p.l2 + p.l3 + 2 * bo; return { dm: 2 * p.r + p.s, bo, roh, L: auf(roh) }; };
const B30: Task = task<P30>({
  id: 'b30', karte: 'gross', stufe: 3, familie: 'kette', title: 'Versatzbügel: Skizze aus dem Text', src: 'Eigene Aufgabe, Rechenweg nach Tabellenbuch S. 386 (r : s über 5)',
  gen: erst<P30>({ l1: 60, l2: 40, l3: 50, al: 45, r: 30, s: 5, o: ord(4) }, () => {
    const s = pick([4, 5, 6]);
    return { l1: pick([50, 60, 70]), l2: pick([30, 40, 50]), l3: pick([40, 50, 65]), al: pick([30, 45, 60]), r: s === 6 ? pick([35, 40]) : pick([30, 35, 40]), s, o: ord(4) };
  }),
  text: (p) => `Ein Flachstahl (s = ${p.s} mm) wird zu einem Versatzbügel gebogen. Von links: ${l(p.l1 + ' mm')} gerade und waagrecht, dann ein Bogen von ${p.al}° nach oben, dann ${l(p.l2 + ' mm')} gerade, dann ein Bogen von ${p.al}° zurück, zuletzt ${l(p.l3 + ' mm')} gerade. Beide Bogen haben den Innenradius ${l(`r = ${p.r} mm`)}. r : s ist grösser als 5, also liegt die neutrale Faser in der Blechmitte. <b>Mach zuerst eine Skizze.</b> a) Wie liegen die beiden Endstücke zueinander? b) Mittlerer Durchmesser d_m der Bogen? c) Länge von einem Bogen auf der neutralen Faser? d) Gestreckte Länge L, auf ganze mm aufgerundet? Rechne bei d) mit dem ungerundeten Bogen weiter.`,
  asks: (p) => {
    const w = w30(p);
    return [
      W('a) Die Endstücke liegen', p.o[0], 'parallel, in der Höhe versetzt', [
        ['parallel, auf gleicher Höhe', 'Das mittlere Stück geht schräg nach oben. Darum liegt das rechte Ende höher.'],
        [`unter ${p.al}° zueinander`, `Der zweite Bogen dreht die ${p.al}° wieder zurück.`],
        [`unter ${2 * p.al}° zueinander`, 'Das wäre so, wenn beide Bogen in die gleiche Richtung drehen. Hier dreht der zweite zurück.'],
      ]),
      { k: 'b) d_m', unit: 'mm', v: w.dm, exakt: true, d: 0 },
      { k: 'c) ein Bogen', unit: 'mm', v: w.bo, d: 1 },
      { k: 'd) L', unit: 'mm', v: w.L, exakt: true, tol: 0.0005, d: 0 },
    ];
  },
  fehler: (p) => {
    const w = w30(p);
    return [
      { ask: 1, v: 2 * p.r, msg: 'Das ist der innere Durchmesser. Bis zur Blechmitte kommt auf jeder Seite s : 2 dazu.' },
      { ask: 1, v: 2 * p.r + 2 * p.s, msg: 'Das ist der äussere Durchmesser. Die neutrale Faser liegt in der Mitte.' },
      { ask: 2, v: 2 * w.bo, msg: 'Zu lang, Faktor 2. Bogen = π · d_m · α : 360°, mit dem Durchmesser, nicht 2 · d_m.' },
      { ask: 2, v: bogen(p.r, 0, p.al), msg: 'Du hast mit dem Innenradius gerechnet. Nimm d_m aus b).' },
      { ask: 3, v: auf(p.l1 + p.l2 + p.l3 + w.bo), msg: 'Es sind zwei Bogen.' },
      { ask: 3, v: p.l1 + p.l2 + p.l3, msg: 'Die zwei Bogen fehlen noch.' },
      { ask: 3, v: w.L - 1, msg: 'Knapp daneben. Nimm den ungerundeten Bogen und runde L erst am Schluss auf, nicht ab.' },
    ];
  },
  tipps: () => [
    'Die Skizze sieht aus wie eine flache Stufe: waagrecht, schräg nach oben, wieder waagrecht.',
    'd_m = 2 · r + s. Ein Bogen = π · d_m · α : 360°.',
    'L = drei gerade Stücke + zwei Bogen. Hier gibt es keinen Ausgleichswert v.',
  ],
  loesung: (p) => {
    const w = w30(p);
    return [
      `Formel ohne Zahlen: ${eq(l('L') + ' = l_1 + l_2 + l_3 + 2 · π · d_m · α : 360°')}`,
      `a) Zuerst ${p.al}° nach oben, dann ${p.al}° zurück: Die Endstücke liegen <b>parallel, in der Höhe versetzt</b>.`,
      `b) ${eq(`d_m = 2 · ${p.r} mm + ${p.s} mm = <b>${w.dm} mm</b>`)}`,
      `c) ${eq(`Bogen = π · ${w.dm} mm · ${p.al}° : 360° = <b>${fmt(w.bo, 1)} mm</b>`)}`,
      `d) ${eq(`L = ${p.l1} mm + ${p.l2} mm + ${p.l3} mm + 2 · ${fmt(w.bo, 2)} mm = ${fmt(w.roh, 1)} mm`)}, aufgerundet <b>L = ${w.L} mm</b>`,
      'Merke: Mit Aussenmassen rechnet man über v. Sind die geraden Stücke und der Bogen bekannt, zählt man direkt zusammen.',
    ];
  },
  loesungsbild: (p) => A.versatz({ ...p, tb: fmt(w30(p).bo, 1) }),
});

// ---------- b31: Rückfederung, gleicher Radius, anderer Werkstoff (k_R aus dem Tabellenbuch) ----------
/** Rückfederungsfaktor k_R (TB S. 387), Spalten r_2/s = 2,5 / 4 / 10 / 16 */
const VH = [2.5, 4, 10, 16];
const KR: Record<string, number[]> = {
  DC04: [0.99, 0.98, 0.97, 0.96],
  'X12CrNi18-8': [0.97, 0.95, 0.89, 0.84],
  AlSiMgMn: [0.97, 0.96, 0.93, 0.9],
  'CuZn33-R290': [0.96, 0.95, 0.93, 0.89],
};
type P31 = { neu: string; i: number; s: number; a2: number };
const w31 = (p: P31) => { const kA = KR.DC04[p.i], kN = KR[p.neu][p.i]; return { r2: VH[p.i] * p.s, vh: VH[p.i], kA, kN, a1A: p.a2 / kA, a1N: p.a2 / kN }; };
const B31: Task = task<P31>({
  id: 'b31', karte: 'rueck', stufe: 2, familie: 'waswaere', title: 'Anderes Blech: Winkel neu einstellen', src: 'Eigene Aufgabe, k_R nach Tabellenbuch S. 387',
  gen: erst<P31>({ neu: 'X12CrNi18-8', i: 2, s: 2, a2: 90 }, () => ({ neu: pick(['X12CrNi18-8', 'AlSiMgMn', 'CuZn33-R290']), i: pick([1, 2, 3]), s: pick([1, 1.5, 2]), a2: pick([60, 90, 120]) })),
  text: (p) => {
    const w = w31(p);
    return `Ein Deckel aus DC04 hat nach dem Biegen den Winkel α_2 = ${p.a2}° und den Innenradius r_2 = ${fmt(w.r2)} mm (Blechdicke s = ${fmt(p.s)} mm). Die Maschine ist dafür richtig eingestellt. Neu soll der gleiche Deckel aus ${p.neu} sein, mit gleicher Dicke, gleichem Winkel und gleichem Radius am fertigen Teil. Die Rückfederungsfaktoren fehlen: Such sie im Tabellenbuch («Rückfederung beim Biegen»). a) Verhältnis r_2 : s? b) k_R für DC04? c) k_R für ${p.neu}? d) Auf welchen Winkel α_1 muss man das Werkzeug neu einstellen? e) Um wie viele Grad mehr als bei DC04 ist das?`;
  },
  asks: (p) => {
    const w = w31(p);
    return [
      { k: 'a) r_2 : s', unit: '', v: w.vh, exakt: true, d: 1 },
      { k: 'b) k_R DC04', unit: '', v: w.kA, exakt: true, d: 2 },
      { k: `c) k_R ${p.neu}`, unit: '', v: w.kN, exakt: true, d: 2 },
      { k: 'd) α_1 neu', unit: '°', v: w.a1N, tol: 0.005, d: 1 },
      { k: 'e) Unterschied', unit: '°', v: w.a1N - w.a1A, tol: 0.06, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w31(p);
    return [
      { ask: 0, v: 1 / w.vh, msg: 'Umgekehrt geteilt. Gefragt ist Radius durch Blechdicke.' },
      { ask: 3, v: p.a2 * w.kN, msg: 'Du musst überbiegen. α_1 ist grösser als α_2: teilen, nicht malnehmen.' },
      { ask: 3, v: w.a1A, msg: 'Das ist der Winkel für DC04. Gefragt ist der neue Werkstoff.' },
      { ask: 4, v: w.a1N - p.a2, msg: 'Das ist die ganze Überbiegung. Gefragt ist nur der Unterschied zu DC04.' },
    ];
  },
  tipps: () => [
    'Die Spalte in der Tabelle findest du mit r_2 : s. Also zuerst dieses Verhältnis rechnen.',
    'Zeile = Werkstoff. Kleineres k_R heisst: Das Blech federt stärker zurück.',
    'α_1 = α_2 : k_R, einmal für DC04 und einmal für den neuen Werkstoff. Dann abziehen.',
  ],
  loesung: (p) => {
    const w = w31(p);
    return [
      `Formel ohne Zahlen: ${eq('α_1 = α_2 : k_R')}`,
      `a) ${eq(`r_2 : s = ${fmt(w.r2)} mm : ${fmt(p.s)} mm = <b>${fmt(w.vh)}</b>`)}`,
      `b) Tabelle, Zeile DC04, Spalte ${fmt(w.vh)}: <b>k_R = ${fmt(w.kA, 2)}</b>`,
      `c) Tabelle, Zeile ${p.neu}, Spalte ${fmt(w.vh)}: <b>k_R = ${fmt(w.kN, 2)}</b>`,
      `d) ${eq(`α_1 = ${p.a2}° : ${fmt(w.kN, 2)} = <b>${fmt(w.a1N, 1)}°</b>`)}`,
      `e) DC04: ${eq(`α_1 = ${p.a2}° : ${fmt(w.kA, 2)} = ${fmt(w.a1A, 1)}°`)}. Unterschied: ${eq(`${fmt(w.a1N, 1)}° − ${fmt(w.a1A, 1)}° = <b>${fmt(w.a1N - w.a1A, 1)}°</b>`)}`,
      'Wird der Werkstoff geändert, muss man die Biegemaschine neu einstellen. Sonst stimmt der Winkel nicht. Auch der Radius am Werkzeug muss passen: Kleineres k_R verlangt ein kleineres r_1.',
    ];
  },
  loesungsbild: (p) => { const w = w31(p); return A.rueckfederung({ a2: p.a2, a1: w.a1N, vh: w.vh, k: w.kN, t1: `α_1 = ${fmt(w.a1N, 1)}°`, t2: `α_2 = ${p.a2}°`, stoff: p.neu }); },
});

export const ABWECHSLUNG: Task[] = sauber([B27, B28, B29, B30, B31]);
