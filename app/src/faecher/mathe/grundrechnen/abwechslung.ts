// Abwechslung Runde 2 (22.12.2026): Bestellliste mit Lücken, Normzahlen aus dem Tabellenbuch Metall S. 65, Brüche nur aus dem Text.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { alsHtml, bruch } from '../formelsatz';
import * as L from '../laengen/bilder';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const fr = (rp: number) => (rp / 100).toFixed(2).replace('.', ',');

// ---------- gr31: Bestellliste mit fehlenden Werten ----------
/** Preise sind frei gewählt (in Rappen). */
const TEILE: [string, number][] = [
  ['Schraube M8', 35], ['Scheibe 8', 8], ['Passfeder', 185], ['Kugellager', 1240], ['O-Ring', 60], ['Dichtring', 480], ['Stift', 25],
];
type P31 = { z: [number, number][]; m: number; q: number; v: number };
const w31 = (p: P31) => { const b = p.z.map(([i, n]) => TEILE[i][1] * n); return { b, sum: b.reduce((a, x) => a + x, 0), tot: b.reduce((a, x) => a + x, 0) + p.v }; };
const GR31: Task = task<P31>({
  id: 'gr31', karte: 'grund', stufe: 1, familie: 'umgekehrt', title: 'Bestellliste mit Lücken', src: 'Eigene Aufgabe, Preise frei gewählt',
  gen: erst<P31>({ z: [[0, 48], [3, 6], [2, 12], [4, 25]], m: 0, q: 2, v: 950 }, () => {
    const i: number[] = [];
    while (i.length < 4) { const k = pick(TEILE.map((_, n) => n)); if (!i.includes(k)) i.push(k); }
    const m = pick([0, 1, 2, 3]);
    return { z: i.map((k) => [k, k === 3 || k === 5 ? pick([2, 4, 6, 8]) : pick([12, 15, 24, 25, 36, 48])] as [number, number]), m, q: pick([0, 1, 2, 3].filter((n) => n !== m)), v: pick([850, 950, 1200]) };
  }),
  text: (p) => {
    const w = w31(p);
    return 'Auf einer Bestellliste sind zwei Zahlen nicht mehr lesbar. «Preis» gilt pro Stück, alles in CHF.' +
      tab(['Teil', 'Menge', 'Preis', 'Betrag'], p.z.map(([i, n], r) => [TEILE[i][0], r === p.m ? 'a) ?' : String(n), r === p.q ? 'b) ?' : fr(TEILE[i][1]), fr(w.b[r])])) +
      `Dazu kommen ${fr(p.v)} CHF für den Versand. a) Welche Menge fehlt? b) Welcher Preis pro Stück fehlt? c) Was kostet die ganze Bestellung mit Versand?`;
  },
  asks: (p) => [
    { k: 'a) Menge', unit: 'Stück', v: p.z[p.m][1], exakt: true, d: 0 },
    { k: 'b) Preis pro Stück', unit: 'CHF', v: TEILE[p.z[p.q][0]][1] / 100, exakt: true, d: 2 },
    { k: 'c) Total', unit: 'CHF', v: w31(p).tot / 100, exakt: true, d: 2 },
  ],
  fehler: (p) => {
    const w = w31(p);
    return [
      { ask: 0, v: +((w.b[p.m] * TEILE[p.z[p.m][0]][1]) / 10000).toFixed(4), msg: 'Betrag und Preis nicht malnehmen. Menge = Betrag : Preis pro Stück.' },
      { ask: 1, v: +((w.b[p.q] * p.z[p.q][1]) / 100).toFixed(2), msg: 'Betrag und Menge nicht malnehmen. Preis pro Stück = Betrag : Menge.' },
      { ask: 2, v: w.sum / 100, msg: 'Der Versand fehlt noch.' },
    ];
  },
  tipps: () => [
    'In jeder Zeile gilt: Menge · Preis pro Stück = Betrag.',
    'Fehlt ein Faktor, rechnest du rückwärts: Betrag durch den bekannten Faktor.',
    'Total = alle vier Beträge + Versand. Die Beträge stehen schon in der Liste.',
  ],
  loesung: (p) => {
    const w = w31(p), a = p.z[p.m], b = p.z[p.q];
    return [
      `Formel ohne Zahlen: ${eq('Betrag = Menge · Preis pro Stück')}`,
      `a) ${eq(`Menge = ${fr(w.b[p.m])} CHF : ${fr(TEILE[a[0]][1])} CHF = <b>${a[1]} Stück</b>`)}`,
      `b) ${eq(`Preis = ${fr(w.b[p.q])} CHF : ${b[1]} = <b>${fr(TEILE[b[0]][1])} CHF</b>`)}`,
      `c) ${eq(`${w.b.map(fr).join(' + ')} + ${fr(p.v)} = <b>${fr(w.tot)} CHF</b>`)}`,
      'Kontrolle: Setz die gefundenen Zahlen in die Liste ein und rechne jede Zeile vorwärts.',
    ];
  },
});

// ---------- gr32: Baureihe mit Normzahlen, q als 5. oder 10. Wurzel ----------
/** Grundreihen der Normzahlen (TB S. 65) */
const REIHE: Record<number, number[]> = { 5: [1, 1.6, 2.5, 4, 6.3], 10: [1, 1.25, 1.6, 2, 2.5, 3.15, 4, 5, 6.3, 8] };
type P32 = { R: 5 | 10; i: number; k: number };
const w32 = (p: P32) => {
  const r = REIHE[p.R], q = 10 ** (1 / p.R), z = p.i + p.k, V1 = +(r[p.i] * 10).toFixed(1), soll = +(r[z % p.R] * 10 * (z >= p.R ? 10 : 1)).toFixed(1);
  return { q, V1, roh: V1 * q ** p.k, soll };
};
const GR32: Task = task<P32>({
  id: 'gr32', karte: 'wurzeln', stufe: 3, familie: 'kette', title: 'Baureihe mit Normzahlen', src: 'Eigene Aufgabe, Normzahlen nach Tabellenbuch S. 65',
  gen: erst<P32>({ R: 10, i: 6, k: 3 }, () => { const R = pick([5, 10] as const); return R === 5 ? { R, i: pick([0, 1, 2, 3]), k: pick([2, 3]) } : { R, i: pick([0, 2, 3, 4, 6, 7]), k: pick([2, 3, 4]) }; }),
  text: (p) => {
    const w = w32(p);
    return `Du planst eine Baureihe von Ölbehältern. Der kleinste hat ${fmt(w.V1)} l Inhalt. Jeder nächste ist um den gleichen Faktor q grösser. Die Stufung folgt der Normzahlreihe R ${p.R}: Nach ${p.R} Stufen ist der Behälter genau 10-mal so gross. Darum gilt ${eq(`q<sup>${p.R}</sup> = 10`)}. a) Rechne q mit dem Taschenrechner auf 3 Stellen nach dem Komma. b) Wie viele Liter gibt die Rechnung nach ${p.k} Stufen? c) Welche Normzahl steht dafür im Tabellenbuch (Stichwort «Normzahlen», Spalte R ${p.R})? Gib den Inhalt in Litern an.`;
  },
  asks: (p) => {
    const w = w32(p);
    return [
      { k: 'a) q', unit: '', v: w.q, tol: 0.0006, d: 3 },
      { k: `b) nach ${p.k} Stufen`, unit: 'l', v: w.roh, tol: 0.006, d: 1 },
      { k: 'c) Normzahl', unit: 'l', v: w.soll, exakt: true, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w32(p);
    return [
      { ask: 0, v: 10 / p.R, msg: `Nicht teilen. Gesucht ist die Zahl, die ${p.R}-mal mit sich selbst malgenommen 10 gibt: die ${p.R}. Wurzel.` },
      { ask: 1, v: w.V1 * w.q * p.k, msg: `Nach ${p.k} Stufen steht q hoch ${p.k}, nicht q mal ${p.k}.` },
      { ask: 1, v: w.V1 * w.q, msg: 'Das ist erst eine Stufe weiter.' },
      { ask: 2, v: w.soll / 10, msg: 'Die Tabelle geht von 1 bis 10. Verschieb das Komma so, dass die Grösse passt.' },
    ];
  },
  tipps: (p) => [
    `Die Umkehrung von «hoch ${p.R}» ist die ${p.R}. Wurzel.`,
    `Am Taschenrechner: Taste für die n-te Wurzel oder 10 hoch (1 : ${p.R}).`,
    `Nach ${p.k} Stufen: Inhalt mal q hoch ${p.k}. Im Tabellenbuch den nächsten Wert der Spalte suchen und das Komma verschieben.`,
  ],
  loesung: (p) => {
    const w = w32(p);
    return [
      `Formel ohne Zahlen: ${eq('V_n = V_1 · q<sup>n</sup>')}`,
      `a) ${eq(`q = <sup>${p.R}</sup>${alsHtml('√[10]')} = <b>${fmt(w.q, 3)}</b>`)} (im Tabellenbuch gerundet: ${p.R === 5 ? '1,6' : '1,25'})`,
      `b) ${eq(`V = ${fmt(w.V1)} l · ${fmt(w.q, 3)}<sup>${p.k}</sup> = <b>${fmt(w.roh, 1)} l</b>`)}`,
      `c) Tabelle, Spalte R ${p.R}: nächster Wert <b>${fmt(w.soll)} l</b>`,
      'Normzahlen sind gerundete Werte dieser Rechnung. So bleibt der Sprung von Grösse zu Grösse immer etwa gleich.',
    ];
  },
});

// ---------- gr33: Stange teilen, nur Text ----------
/** [a, b, c, d, Länge, e, f]: zuerst a/b der Stange, dann c/d vom Rest; zweites Stück = e/f der Stange */
const STANGE: [number, number, number, number, number, number, number][] = [
  [2, 5, 1, 3, 3000, 1, 5], [1, 4, 2, 3, 2400, 1, 2], [3, 8, 2, 5, 4000, 1, 4], [1, 3, 1, 4, 3600, 1, 6], [3, 10, 2, 7, 5000, 1, 5],
];
const ggt = (a: number, b: number): number => (b ? ggt(b, a % b) : a);
const kz = (z: number, n: number) => { const t = ggt(z, n); return `${z / t}/${n / t}`; };
type P33 = { i: number; o: number[][] };
const w33 = (p: P33) => { const [a, b, c, d, Lg, e, g] = STANGE[p.i]; const l1 = (Lg * a) / b, l2 = (Lg * e) / g; return { a, b, c, d, Lg, e, g, l1, l2, R: Lg - l1 - l2 }; };
const GR33: Task = task<P33>({
  id: 'gr33', karte: 'brueche', stufe: 2, familie: 'kette', title: 'Stange in zwei Schritten teilen', src: 'Eigene Aufgabe',
  gen: erst<P33>({ i: 0, o: ord(4) }, () => ({ i: pick([0, 1, 2, 3, 4]), o: ord(4) })),
  text: (p) => {
    const w = w33(p);
    return `Von einer ${fmt(w.Lg / 1000)} m langen Stange sägst du zuerst ${bruch(String(w.a), String(w.b))} ab. <b>Vom Rest</b> sägst du danach ${bruch(String(w.c), String(w.d))} ab. Der Sägeschnitt zählt nicht. <b>Mach zuerst eine Skizze:</b> ein langer Balken, dann die Teile einzeichnen. a) Welcher Bruchteil der ganzen Stange ist das zweite Stück? b) Wie lang ist das zweite Stück? c) Wie lang ist der Rest am Schluss?`;
  },
  asks: (p) => {
    const w = w33(p);
    return [
      W('a) zweites Stück', p.o[0], `${kz(w.e, w.g)} der Stange`, [
        [`${kz(w.c, w.d)} der Stange`, 'Dieser Bruch gilt nur für den Rest, nicht für die ganze Stange.'],
        [`${kz(w.b * w.d - w.a * w.d - w.c * w.b, w.b * w.d)} der Stange`, 'Hier sind beide Brüche von 1 abgezogen. Der zweite gilt aber nur für den Rest.'],
        [`${kz(w.b - w.a, w.b)} der Stange`, 'So viel bleibt nach dem ersten Schnitt. Davon nimmst du nur einen Teil.'],
      ]),
      { k: 'b) zweites Stück', unit: 'mm', v: w.l2, exakt: true, d: 0 },
      { k: 'c) Rest', unit: 'mm', v: w.R, exakt: true, d: 0 },
    ];
  },
  fehler: (p) => {
    const w = w33(p);
    return [
      { ask: 1, v: (w.Lg * w.c) / w.d, msg: 'Du hast den Bruch von der ganzen Stange genommen. Er gilt nur für den Rest nach dem ersten Schnitt.' },
      { ask: 1, v: w.l1, msg: 'Das ist das erste Stück.' },
      { ask: 2, v: w.Lg - w.l1 - (w.Lg * w.c) / w.d, msg: 'Das zweite Stück ist ein Teil vom Rest, nicht von der ganzen Stange.' },
      { ask: 2, v: w.Lg - w.l1, msg: 'Das ist der Rest nach dem ersten Schnitt. Das zweite Stück fehlt noch.' },
    ];
  },
  tipps: () => [
    'Zeichne den Balken und teile ihn in so viele gleiche Teile, wie der erste Nenner sagt.',
    'Rest nach dem ersten Schnitt = 1 − erster Bruch. «Von» heisst bei Brüchen: malnehmen.',
    'Zweites Stück = Rest · zweiter Bruch. Dann mit der Stangenlänge in mm rechnen.',
  ],
  loesung: (p) => {
    const w = w33(p), B = (z: number, n: number) => bruch(String(z), String(n)), r = kz(w.b - w.a, w.b).split('/').map(Number);
    return [
      `Formel ohne Zahlen: ${eq(`zweites Stück = (1 − ${bruch('a', 'b')}) · ${bruch('c', 'd')} · L`)}`,
      `a) ${eq(`1 − ${B(w.a, w.b)} = ${B(r[0], r[1])}`)}, ${eq(`${B(r[0], r[1])} · ${B(w.c, w.d)} = <b>${B(w.e, w.g)}</b>`)} der Stange`,
      `b) ${eq(`${w.Lg} mm · ${B(w.e, w.g)} = <b>${w.l2} mm</b>`)}`,
      `c) Erstes Stück: ${eq(`${w.Lg} mm · ${B(w.a, w.b)} = ${w.l1} mm`)}. Rest: ${eq(`${w.Lg} mm − ${w.l1} mm − ${w.l2} mm = <b>${w.R} mm</b>`)}`,
      'Frag dich bei jedem Bruch: Bruchteil wovon? Vom Ganzen oder vom Rest?',
    ];
  },
  loesungsbild: (p) => { const w = w33(p); return L.stuecke([w.l1, w.l2, w.R], { l: `${w.Lg}`, namen: [`${w.l1}`, `${w.l2}`, `${w.R}`] }); },
});

export const ABWECHSLUNG: Task[] = sauber([GR31, GR32, GR33]);
