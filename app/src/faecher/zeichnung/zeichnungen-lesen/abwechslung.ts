// Abwechslung Runde 2 (22.12.2026): Welle aus dem Text skizzieren, Prüfprotokoll auswerten, U-Profil aus Blech abwickeln.
// Tabellenwerte aus daten.ts (NA Tab. 106/1, ISO 2768-1), Ausgleichswerte im Seitenbild TB S. 387 geprüft.
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { allgemein, allgemeinBereich, ausgleich, grenzmasse } from './daten';
import { uBlech, welleSteigend } from './bilder-abwechslung';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th style="white-space:normal">${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td style="white-space:normal">${c}</td>`).join('')}</tr>`).join('')}</table>`;
const f3 = (x: number) => x.toFixed(3).replace('.', ',');

// ---------- zl12: Welle mit steigenden Massen aus dem Text ----------
type P12 = { x: number[]; d: number[]; o: number[][] };
const ZL12: Task = task<P12>({
  id: 'zl12', karte: 'welle', stufe: 2, familie: 'kette', src: 'eigene Aufgabe', title: 'Welle nach Ansage skizzieren',
  gen: erst<P12>({ x: [22, 48, 95, 130], d: [20, 30, 42, 25], o: ord(3) }, () => {
    const a = rng(20, 28, 2), b = a + rng(22, 30, 2), c = b + rng(38, 50, 2);
    return { x: [a, b, c, c + rng(24, 34, 2)], d: [pick([20, 22]), pick([28, 30, 32]), pick([42, 45]), pick([24, 25])], o: ord(3) };
  }),
  text: (p) => `Eine Welle hat vier Abschnitte. Von links nach rechts: ⌀${p.d.join(', ⌀')} mm. Alle Längen sind ab der linken Stirnfläche angegeben: Die Absätze liegen bei ${p.x[0]} mm, ${p.x[1]} mm und ${p.x[2]} mm. Die ganze Welle ist ${p.x[3]} mm lang. Fasen und Freistiche weglassen. Mach zuerst eine Skizze: Ansicht mit waagrechter Achse, mit Mittellinie und allen Körperkanten.`,
  asks: (p) => [
    { k: 'a) Länge des dicksten Abschnitts', unit: 'mm', v: p.x[2] - p.x[1], exakt: true },
    { k: 'b) Anzahl breite Volllinien quer zur Achse, mit beiden Stirnflächen', unit: '', v: 5, exakt: true },
    { k: 'c) Wie lang ist im Massstab 1 : 1 die Körperkante am ersten Absatz von links?', unit: 'mm', v: p.d[1], exakt: true },
    W('d) Warum gehen alle Längenmasse von der gleichen Fläche aus?', p.o[0], 'Die Toleranzen addieren sich nicht', [
      ['Die Toleranzen heben sich gegenseitig auf', 'Toleranzen heben sich nie auf. Bei einer Masskette addieren sie sich sogar.'],
      ['Die Längen brauchen keine Toleranz mehr', 'Jedes Mass hat eine Toleranz, zum Beispiel die Allgemeintoleranz.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: p.x[2], msg: 'Dieses Mass beginnt an der linken Stirnfläche. Den Anfang des Abschnitts abziehen.' },
    { ask: 0, v: p.x[3] - p.x[2], msg: 'Das ist der letzte Abschnitt. Der dickste ist der dritte.' },
    { ask: 1, v: 3, msg: 'Das sind nur die Absätze. Die beiden Stirnflächen zählen hier mit.' },
    { ask: 1, v: 2, msg: 'An jedem Absatz siehst du eine Körperkante, nicht nur an den Enden.' },
    { ask: 2, v: p.d[0], msg: 'Die Kante gehört zur Schulter. Sie geht über den ganzen grösseren Durchmesser.' },
    { ask: 2, v: (p.d[1] - p.d[0]) / 2, msg: 'Nicht nur das Stück am Umriss: Die Linie läuft ganz durch, von oben bis unten.' },
  ],
  tipps: () => [
    'Zeichne zuerst die Mittellinie. Trag dann alle Absätze ab der linken Stirnfläche ab.',
    'Länge eines Abschnitts = Ende minus Anfang.',
    'Jede ebene Ringfläche an einem Absatz siehst du von der Seite als Linie über den ganzen grösseren Durchmesser.',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('l Abschnitt = Ende − Anfang')}`,
    `a) ${eq(`${p.x[2]} mm − ${p.x[1]} mm = ${l(`<b>${p.x[2] - p.x[1]} mm</b>`)}`)}`,
    'b) 3 Absätze + 2 Stirnflächen = <b>5 breite Volllinien</b>.',
    `c) Die Schulter hat ⌀${p.d[1]}. Die Linie ist <b>${p.d[1]} mm</b> lang.`,
    'd) Jedes Mass hat nur seine eigene Toleranz. Bei einer <b>Masskette</b> kommen für den letzten Absatz alle Toleranzen zusammen.',
  ],
  loesungsbild: (p) => welleSteigend(p.x, p.d),
});

// ---------- zl13: Prüfprotokoll auswerten ----------
type P13 = { d: number[]; L: number; gross: number; klein: number; e: number };
const KL = ['k6', 'h6', 'f7'];
export const grenzen13 = (p: P13) => [...p.d.map((n, i) => { const g = grenzmasse(n, KL[i]); return { go: g.go, gu: g.gu }; }), { go: +(p.L + allgemein(p.L, 'm')).toFixed(2), gu: +(p.L - allgemein(p.L, 'm')).toFixed(2) }];
export const istmasse13 = (p: P13) => grenzen13(p).map((g, i) => { const st = i === 3 ? 0.05 : 0.001, n = i === 3 ? 1 : p.e; return +(i === p.gross ? g.go + n * st : i === p.klein ? g.gu - n * st : i === 3 ? p.L + 0.1 : g.gu + Math.round((g.go - g.gu) * 1000 * 0.6) / 1000).toFixed(3); });
const zahl13 = (x: number, i: number) => (i === 3 ? x.toFixed(2).replace('.', ',') : f3(x));
const ZL13: Task = task<P13>({
  id: 'zl13', karte: 'welle', stufe: 3, familie: 'fehler', src: 'NA Tab. 106/1 (Abmasse der Wellen), ISO 2768-1', title: 'Prüfprotokoll: gut, Nacharbeit oder Ausschuss?',
  gen: erst<P13>({ d: [30, 25, 40], L: 145, gross: 0, klein: 2, e: 4 }, () => { const gross = rng(0, 3, 1), klein = pick([0, 1, 2, 3].filter((x) => x !== gross)); return { d: [pick([25, 30, 35, 40]), pick([20, 25, 28]), pick([32, 40, 45])], L: pick([85, 110, 145, 180, 210]), gross, klein, e: rng(3, 7, 1) }; }),
  text: (p) => { const ist = istmasse13(p); return `Eine Welle wurde gedreht und geschliffen. Vier Masse sind gemessen:${tab(['Nr.', 'Mass auf der Zeichnung', 'Istmass in mm'], [...p.d.map((n, i) => [`${i + 1}`, `⌀${n} ${KL[i]}`, zahl13(ist[i], i)]), ['4', `Gesamtlänge ${p.L}`, zahl13(ist[3], 3)]])}Im Schriftfeld steht ISO 2768-m. Nicht gegeben: die Abmasse. Such sie im Normen-Auszug: Tabelle «Abmasse der Wellen» und Tabelle der Allgemeintoleranzen für Längen. Notiere für jede Zeile Höchstmass und Mindestmass.`; },
  asks: (p) => { const g = grenzen13(p); return [
    { k: `a) Höchstmass von ⌀${p.d[0]} k6`, unit: 'mm', v: g[0].go, exakt: true, d: 3 },
    { k: 'b) Mindestmass der Gesamtlänge', unit: 'mm', v: g[3].gu, exakt: true, d: 1 },
    { k: 'c) Nummer des Masses, das man noch nacharbeiten kann', unit: '', v: p.gross + 1, exakt: true },
    { k: 'd) Nummer des Masses, das die Welle zum Ausschuss macht', unit: '', v: p.klein + 1, exakt: true },
  ]; },
  fehler: (p) => { const g = grenzen13(p); return [
    { ask: 0, v: g[0].gu, msg: 'Das ist das Mindestmass. Fürs Höchstmass das obere Abmass addieren.' },
    { ask: 0, v: p.d[0], msg: 'Das ist das Nennmass. Bei k6 liegen beide Abmasse darüber.' },
    { ask: 1, v: g[3].go, msg: 'Das ist das Höchstmass. Gefragt ist die untere Grenze.' },
    { ask: 1, v: p.L - 0.1, msg: 'Die Allgemeintoleranz hängt von der Länge ab. Lies die Spalte mit dem richtigen Bereich.' },
    { ask: 2, v: p.klein + 1, msg: 'Dieses Mass ist zu klein. Man kann keinen Werkstoff mehr dazugeben.' },
    { ask: 3, v: p.gross + 1, msg: 'Dieses Mass ist zu gross. Hier kann man noch Werkstoff abtragen.' },
  ]; },
  tipps: () => [
    'Zeile: Nennmassbereich «über … bis». Spalte: Toleranzklasse. Die Werte stehen in µm: 1000 µm = 1 mm.',
    'Gut ist ein Mass, wenn es zwischen Mindestmass und Höchstmass liegt.',
    'Zu grosses Aussenmass: Man kann noch abtragen. Zu kleines Aussenmass: Ausschuss.',
  ],
  loesung: (p) => { const g = grenzen13(p), ist = istmasse13(p); return [
    `Formel ohne Zahlen: ${eq('Höchstmass = N + oberes Abmass')} ${eq('Mindestmass = N + unteres Abmass')}`,
    `Allgemeintoleranz m, ${allgemeinBereich(p.L)} mm: ± ${fmt(allgemein(p.L, 'm'), 1)} mm`,
    ...g.map((q, i) => `Nr. ${i + 1}: ${zahl13(q.gu, i)} bis ${zahl13(q.go, i)} mm. Ist ${zahl13(ist[i], i)} mm → ${i === p.gross ? '<b>zu gross</b>' : i === p.klein ? '<b>zu klein</b>' : 'gut'}`),
    `a) <b>${f3(g[0].go)} mm</b>. b) <b>${fmt(g[3].gu, 1)} mm</b>`,
    `c) Nr. ${p.gross + 1} ist zu gross: <b>Nacharbeit</b> möglich.`,
    `d) Nr. ${p.klein + 1} ist zu klein: <b>Ausschuss</b>. Darum lohnt sich die Nacharbeit an Nr. ${p.gross + 1} nicht mehr.`,
  ]; },
});

// ---------- zb6: U-Profil, zwei Biegungen, Ausgleichswert nachschlagen ----------
type P6 = { a: number; b: number; c: number; s: number; r: number; r2: number; o: number[][] };
export const zuschnitt = (p: Pick<P6, 'a' | 'b' | 'c' | 's'>, r: number) => +(p.a + p.b + p.c - 2 * ausgleich(r, p.s)).toFixed(1);
const ZB6: Task = task<P6>({
  id: 'zb6', karte: 'blech', stufe: 3, familie: 'waswaere', src: 'nach TB S. 386–387 (gestreckte Länge, Ausgleichswerte)', title: 'U-Profil: Blech richtig zuschneiden',
  gen: erst<P6>({ a: 40, b: 60, c: 30, s: 2, r: 2.5, r2: 4, o: ord(3) }, () => { const [s, r, r2] = pick([[1.5, 2.5, 4], [2, 2.5, 4], [2.5, 2.5, 4], [3, 4, 6]]); return { a: rng(35, 50, 5), b: rng(50, 80, 5), c: rng(25, 34, 1), s, r, r2, o: ord(3) }; }),
  text: (p) => `Ein Kabelkanal ist ein U-Profil aus Stahlblech, ${fmt(p.s, 1)} mm dick. Der linke Schenkel ist aussen ${p.a} mm hoch, der rechte ${p.c} mm. Unten ist das Profil aussen ${p.b} mm breit. Beide Ecken sind 90°, der innere Biegeradius ist ${fmt(p.r, 1)} mm. Nicht gegeben: der Ausgleichswert v. Such im Tabellenbuch «Ausgleichswerte v für Biegewinkel 90°». Mach zuerst eine Skizze vom Querschnitt mit allen Massen.`,
  asks: (p) => [
    { k: 'a) v pro Biegestelle', unit: 'mm', v: ausgleich(p.r, p.s), exakt: true, d: 1 },
    { k: 'b) Gestreckte Länge L (nicht gerundet)', unit: 'mm', v: zuschnitt(p, p.r), d: 1, tol: 0.001 },
    { k: `c) L mit Biegeradius ${fmt(p.r2, 1)} mm, auf volle mm aufgerundet`, unit: 'mm', v: Math.ceil(zuschnitt(p, p.r2) - 1e-9), exakt: true },
    W('d) Jemand schneidet das Blech auf a + b + c zu. Was passiert?', p.o[0], 'Die Schenkel werden zu lang', [
      ['Die Schenkel werden zu kurz', 'Der Zuschnitt ist zu lang, nicht zu kurz. An den Ecken wird sonst doppelt gezählt.'],
      ['Das Profil stimmt genau', 'Die Aussenmasse zählen jede Ecke zweimal. Darum zieht man v ab.'],
    ]),
  ],
  fehler: (p) => [
    { ask: 0, v: ausgleich(p.r2, p.s), msg: `Das ist die Zeile r = ${fmt(p.r2, 1)} mm. Zuerst gilt r = ${fmt(p.r, 1)} mm.` },
    { ask: 0, v: 2 * ausgleich(p.r, p.s), msg: 'Das ist v für beide Ecken. Gefragt ist der Wert pro Biegestelle.' },
    { ask: 1, v: p.a + p.b + p.c, msg: 'Der Ausgleichswert fehlt: für jede Biegestelle einmal v abziehen.' },
    { ask: 1, v: p.a + p.b + p.c - ausgleich(p.r, p.s), msg: 'Das U hat zwei Biegestellen: 2 · v abziehen.' },
    { ask: 2, v: Math.ceil(zuschnitt(p, p.r2) - 1e-9) - 1, msg: 'Das Tabellenbuch rundet die gestreckte Länge auf, nicht ab.' },
  ],
  tipps: () => [
    'Zeile: Biegeradius r. Spalte: Blechdicke s.',
    'L = Summe der Aussenmasse minus v für jede Biegestelle. Zähle die Ecken in deiner Skizze.',
    'Für c) in die andere Zeile gehen, die Spalte bleibt gleich.',
  ],
  loesung: (p) => { const v = ausgleich(p.r, p.s), v2 = ausgleich(p.r2, p.s), S = p.a + p.b + p.c; return [
    `Formel ohne Zahlen: ${eq('L = a + b + c − n · v')} (n = Anzahl Biegestellen)`,
    `a) Zeile r = ${fmt(p.r, 1)}, Spalte s = ${fmt(p.s, 1)}: ${eq(l(`<b>v = ${fmt(v, 1)} mm</b>`))}`,
    `b) ${eq(`L = (${p.a} + ${p.b} + ${p.c}) mm − 2 · ${fmt(v, 1)} mm = ${l(`<b>${fmt(S - 2 * v, 1)} mm</b>`)}`)}`,
    `c) v = ${fmt(v2, 1)} mm: ${eq(`L = ${S} mm − 2 · ${fmt(v2, 1)} mm = ${fmt(S - 2 * v2, 1)} mm → ${l(`<b>${Math.ceil(S - 2 * v2 - 1e-9)} mm</b>`)}`)} Grösserer Radius = kürzerer Weg um die Ecke.`,
    `d) a + b + c = ${S} mm ist ${fmt(2 * v, 1)} mm zu viel. Die <b>Schenkel werden zu lang</b>.`,
  ]; },
  loesungsbild: (p) => uBlech(p),
});

export const ABWECHSLUNG: Task[] = sauber([ZL12, ZL13, ZB6]);
