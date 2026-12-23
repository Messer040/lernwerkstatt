// Abwechslung Runde 2 (22.12.2026): Temperaturverlauf selbst skizzieren, Anlasskurven und Schaubild-Tabelle auswerten, Schleifaufmass.
// Basis: TB S. 142, 167, 168 (Seitenbilder angesehen), Vergütungsschaubilder FK S. 380 (daten.ts).
import { task, type Task } from '../../../core/types';
import { eq, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { diagramm, type Pkt } from '../fe-c/bilder-abwechslung';
import * as B from '../bilder';
import { wert, type Stahl } from '../daten';
import { randschicht } from './bilder-abwechslung';

const tab = (kopf: string[], z: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${z.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- v28: Einsatzhärten, Verlauf aus dem Text ----------
type V28A = 'direkt' | 'einfach' | 'doppel';
const EH: Record<V28A, { name: string; text: string; ueber: number; ab: number; wieso: string }> = {
  direkt: { name: 'Direkthärten', text: 'Es wird bei 900 °C aufgekohlt. Dann lässt man es auf die Härtetemperatur des Randes sinken und schreckt sofort in Öl ab. Zum Schluss wird bei 180 °C angelassen.', ueber: 1, ab: 1, wieso: 'Beim Direkthärten schreckt man direkt aus der Aufkohlungswärme ab, ohne neues Erwärmen.' },
  einfach: { name: 'Einfachhärten', text: 'Es wird bei 900 °C aufgekohlt und kühlt langsam auf 20 °C ab. Dann erwärmt man es auf die Härtetemperatur des Randes und schreckt in Öl ab. Zum Schluss wird bei 180 °C angelassen.', ueber: 2, ab: 1, wieso: 'Beim Einfachhärten kühlt das Teil nach dem Aufkohlen ab und wird dann einmal gehärtet.' },
  doppel: { name: 'Doppelhärten', text: 'Es wird bei 900 °C aufgekohlt und kühlt langsam auf 20 °C ab. Dann wird zuerst der Kern gehärtet und abgeschreckt, danach der Rand gehärtet und wieder abgeschreckt. Zum Schluss wird bei 180 °C angelassen.', ueber: 3, ab: 2, wieso: 'Beim Doppelhärten wird nach dem Aufkohlen zweimal gehärtet: zuerst der Kern, dann der Rand.' },
};
/** Härten von … nach TB S. 168 (Einsatzstähle). */
const RANDT: [number, number] = [780, 820];
/** Verlauf mit 723-°C-Linie: Punkte (Zeit frei gewählt, °C) und Texte. */
const VERLAUF28: Record<V28A, { pts: Pkt[]; t: [number, number, string][] }> = {
  direkt: { pts: [[0, 20], [1, 900], [4, 900], [4.6, 800], [5, 800], [5.2, 60], [5.9, 60], [6.4, 180], [8.4, 180], [9, 20]], t: [[2.5, 900, 'Aufkohlen'], [5.6, 800, 'Härten'], [7.4, 180, 'Anlassen']] },
  einfach: { pts: [[0, 20], [1, 900], [3.4, 900], [4.8, 20], [5.2, 20], [5.9, 800], [6.4, 800], [6.6, 60], [7, 60], [7.4, 180], [9, 180], [9.5, 20]], t: [[2.2, 900, 'Aufkohlen'], [6.15, 800, 'Rand härten'], [8.2, 180, 'Anlassen']] },
  doppel: { pts: [[0, 20], [0.8, 900], [2.4, 900], [3.5, 20], [3.8, 20], [4.4, 880], [4.8, 880], [5, 60], [5.3, 60], [5.9, 800], [6.4, 800], [6.6, 60], [7, 60], [7.4, 180], [9, 180], [9.5, 20]], t: [[1.6, 900, 'Aufkohlen'], [4.6, 880, 'Kern härten'], [6.8, 800, 'Rand härten'], [8.2, 180, 'Anlassen']] },
};
type P28 = { a: V28A; hoch: boolean; o: number[][] };
const V28: Task = task<P28>({
  id: 'v28', karte: 'rand', stufe: 2, familie: 'umgekehrt', title: 'Zahnrad härten: Verlauf selbst zeichnen', src: 'Werte nach TB S. 167–168',
  gen: erst<P28>({ a: 'einfach', hoch: false, o: [[1, 0, 2]] }, () => ({ a: pick(['direkt', 'einfach', 'doppel']), hoch: pick([true, false]), o: ord(3) })),
  text: (p) => `Ein Zahnrad aus 16MnCr5 bekommt harte Zahnflanken. ${EH[p.a].text} Skizziere den Temperaturverlauf über der Zeit. Zeichne auch die Linie bei 723 °C ein. a) Wie oft steigt deine Kurve über 723 °C? b) Wie oft wird abgeschreckt? c) Wie heisst dieses Verfahren? d) Die Randhärtetemperatur fehlt. Hol sie im Tabellenbuch (Tabelle «Wärmebehandlung von Einsatzstählen») und gib den <b>${p.hoch ? 'oberen' : 'unteren'}</b> Wert an.`,
  asks: (p) => [
    { k: 'a) über 723 °C', unit: 'mal', v: EH[p.a].ueber, exakt: true, d: 0 },
    { k: 'b) abgeschreckt', unit: 'mal', v: EH[p.a].ab, exakt: true, d: 0 },
    W('c) Verfahren', p.o[0], EH[p.a].name, (Object.keys(EH) as V28A[]).filter((x) => x !== p.a).map((x) => [EH[x].name, EH[x].wieso])),
    { k: 'd) ϑ Randhärten', unit: '°C', v: RANDT[p.hoch ? 1 : 0], exakt: true, d: 0 },
  ],
  fehler: (p) => [
    { ask: 0, v: EH[p.a].ueber + 1, msg: 'Zähle nur, was über 723 °C steigt. Das Anlassen bei 180 °C liegt weit darunter.' },
    { ask: 3, v: p.hoch ? 780 : 820, msg: 'Der Bereich ist 780 … 820 °C. Verlangt ist der andere Wert.' },
    { ask: 3, v: p.hoch ? 900 : 860, msg: 'Das ist die Kernhärtetemperatur. Der Rand hat mehr Kohlenstoff und braucht weniger.' },
  ],
  tipps: () => ['Zeichne Satz für Satz: Jeder Satz im Text ist ein Stück der Kurve.', 'Abschrecken ist ein fast senkrechter Abfall. Langsames Abkühlen ist flacher und zählt nicht.', 'Direkt, einfach, doppelt: Zähle, wie oft nach dem Aufkohlen neu auf Härtetemperatur erwärmt wird.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('Anzahl über 723 °C = Aufkohlen + neues Erwärmen zum Härten')}`,
    `a) <b>${EH[p.a].ueber}-mal</b>. Das Anlassen zählt nicht, es bleibt bei 180 °C.`,
    `b) <b>${EH[p.a].ab}-mal</b>. c) <b>${EH[p.a].name}</b>: ${EH[p.a].wieso}`,
    `d) Randhärtetemperatur 780 … 820 °C, ${p.hoch ? 'oberer' : 'unterer'} Wert <b>${RANDT[p.hoch ? 1 : 0]} °C</b>. Der Kern (860 … 900 °C) braucht mehr, weil er nur etwa 0,16 % C hat.`,
  ],
  loesungsbild: (p) => diagramm({
    titel: `Temperaturverlauf ${EH[p.a].name}`, x: { von: 0, bis: 10, schritt: 20, text: 'Zeit (nicht massstäblich)' }, y: { von: 0, bis: 1000, schritt: 200, text: 'ϑ in °C' },
    linien: [{ y: 723, t: '723 °C' }], serien: [{ pts: VERLAUF28[p.a].pts }],
    marken: VERLAUF28[p.a].t.map(([x, y, t]) => ({ x, y, t, dx: 0, dy: -12, anker: 'middle', punkt: false })),
  }),
});

// ---------- v29: Vergütungsschaubild als Tabelle, Forderung aus dem Tabellenbuch ----------
/** Mindestwerte +QT, Walzdurchmesser über 16 bis 40 mm, TB S. 142. */
export const V29D: { s: Stahl; T: number[]; re: number; a: number; opt: number }[] = [
  { s: '34Cr4', T: [500, 550, 600, 650], re: 590, a: 14, opt: 550 },
  { s: '30CrNiMo8', T: [550, 575, 600, 650], re: 850, a: 12, opt: 575 },
];
type P29 = { i: number; d: number; o: number[][] };
const V29: Task = task<P29>({
  id: 'v29', karte: 'schaubild', stufe: 3, familie: 'umgekehrt', title: 'Bolzen vergüten: fest und zäh zugleich', src: 'Mindestwerte nach TB S. 142, Kurven FK S. 380',
  gen: erst<P29>({ i: 0, d: 30, o: [[1, 0, 2, 3]] }, () => ({ i: pick([0, 1]), d: pick([20, 25, 30, 40]), o: ord(4) })),
  text: (p) => { const z = V29D[p.i]; return `Ein Bolzen ⌀ ${p.d} mm aus ${z.s} wird vergütet. Er muss die Mindestwerte aus dem Tabellenbuch erreichen (Tabelle «Vergütungsstähle», +QT). Aus dem Vergütungsschaubild sind diese Werte abgelesen (gerundet):${tab(['Anlassen', 'R_e in N/mm²', 'A in %'], z.T.map((T) => [`${T} °C`, String(wert(z.s, 're', T)), fmt(wert(z.s, 'a', T), 1)]))}Zeichne beide Kurven über der Anlasstemperatur. a) Mindest-Streckgrenze R_e nach Tabellenbuch? b) Mindest-Bruchdehnung A nach Tabellenbuch? c) Welche der vier Anlasstemperaturen erfüllt beides? d) Der Ofen ist aus Versehen 50 °C zu heiss. Was ist die Folge?`; },
  asks: (p) => {
    const z = V29D[p.i];
    return [
      { k: 'a) R_e min', unit: 'N/mm²', v: z.re, exakt: true, d: 0 },
      { k: 'b) A min', unit: '%', v: z.a, exakt: true, d: 0 },
      { k: 'c) ϑ Anlassen', unit: '°C', v: z.opt, exakt: true, d: 0 },
      W('d) Folge', p.o[0], 'Der Bolzen ist zäher, aber zu wenig fest.', [
        ['Der Bolzen ist fester, aber zu wenig zäh.', 'Das wäre bei zu tiefer Anlasstemperatur so. Höher anlassen senkt R_e und hebt A.'],
        ['Der Bolzen ist fester und zugleich zäher.', 'Beides zusammen geht nicht: Die Kurven laufen gegeneinander.'],
        ['Der Bolzen ist weniger fest und spröder.', 'R_e sinkt, aber A steigt. Er wird also nicht spröder.'],
      ]),
    ];
  },
  fehler: (p) => {
    const z = V29D[p.i], g = z.s === '34Cr4' ? [460, 15] : [800, 12];
    return [
      { ask: 0, v: g[0], msg: 'Das ist die Spalte für über 40 bis 100 mm Durchmesser.' },
      { ask: 0, v: z.s === '34Cr4' ? 800 : 1030, msg: 'Das ist die Zugfestigkeit R_m, eine Spalte weiter links.' },
      { ask: 2, v: z.T[0], msg: 'Die Streckgrenze reicht, aber die Bruchdehnung ist noch zu klein.' },
      { ask: 2, v: z.T[2], msg: 'Die Bruchdehnung reicht, aber die Streckgrenze ist schon zu klein.' },
      ...(g[1] !== z.a ? [{ ask: 1, v: g[1], msg: 'Das ist die Spalte für über 40 bis 100 mm Durchmesser.' }] : []),
    ];
  },
  tipps: () => ['Im Tabellenbuch die Spalten für «über 16 bis 40 mm» nehmen.', 'Streiche zuerst alle Zeilen mit zu kleinem R_e, dann alle mit zu kleinem A.', 'R_e fällt mit der Anlasstemperatur, A steigt. Nur dazwischen passt beides.'],
  loesung: (p) => {
    const z = V29D[p.i];
    return [
      `Formel ohne Zahlen: ${eq('R_e ≥ R_e,min')} und ${eq('A ≥ A_min')}`,
      `a) ${z.s} +QT, über 16 bis 40 mm: <b>R_e = ${z.re} N/mm²</b>. b) <b>A = ${z.a} %</b>.`,
      `c) ${z.T.map((T) => `${T} °C: R_e ${wert(z.s, 're', T) >= z.re ? 'ok' : 'zu klein'}, A ${wert(z.s, 'a', T) >= z.a ? 'ok' : 'zu klein'}`).join('; ')}. Nur <b>${z.opt} °C</b> passt.`,
      'd) <b>Zäher, aber zu wenig fest.</b> Zu weich geworden? Dann muss man nochmals ganz von vorne härten und anlassen.',
    ];
  },
  loesungsbild: (p) => B.schaubild(V29D[p.i].s, { t: V29D[p.i].opt }),
});

// ---------- v30: Anlasskurven Kaltarbeits- und Schnellarbeitsstahl ----------
/** Härte HRC nach dem Härten und nach Anlassen bei 200, 300, 400, 500, 550 °C, TB S. 168. */
export const ANLASSREIHE: Record<string, number[]> = { '90MnCrV8': [65, 62, 56, 50, 42, 40], '102Cr6': [65, 62, 57, 50, 43, 40], 'HS6-5-2C': [64, 62, 62, 62, 65, 65], 'HS2-9-1-8': [66, 62, 62, 61, 68, 69] };
const AT = [200, 300, 400, 500, 550];
type P30 = { k: string; h: string; j: 4 | 5; o: number[][] };
const V30: Task = task<P30>({
  id: 'v30', karte: 'tabelle', stufe: 2, familie: 'begruenden', title: 'Warum bleibt ein HSS-Bohrer hart?', src: 'Werte nach TB S. 168',
  gen: erst<P30>({ k: '90MnCrV8', h: 'HS6-5-2C', j: 5, o: [[1, 2, 0, 3]] }, () => ({ k: pick(['90MnCrV8', '102Cr6']), h: pick(['HS6-5-2C', 'HS2-9-1-8']), j: pick([4, 5] as const), o: ord(4) })),
  text: (p) => `Eine Bohrerschneide wird beim Bohren sehr heiss. Das wirkt wie Anlassen. Vergleiche den Kaltarbeitsstahl ${p.k} mit dem Schnellarbeitsstahl ${p.h}. Hol die Härte nach dem Anlassen im Tabellenbuch (Tabelle «Wärmebehandlung von legierten Kaltarbeits-, Warmarbeits- und Schnellarbeitsstählen»). Zeichne für beide eine Kurve: Anlasstemperatur 200 … 550 °C nach rechts, Härte nach oben. a) Härte von ${p.k} nach ${AT[p.j - 1]} °C? b) Härte von ${p.h} nach ${AT[p.j - 1]} °C? c) Wie viele HRC ist der Schnellarbeitsstahl dann härter? d) Wie verläuft die Kurve des Schnellarbeitsstahls?`,
  asks: (p) => {
    const a = ANLASSREIHE[p.k][p.j], b = ANLASSREIHE[p.h][p.j];
    return [
      { k: `a) ${p.k}`, unit: 'HRC', v: a, exakt: true, d: 0 },
      { k: `b) ${p.h}`, unit: 'HRC', v: b, exakt: true, d: 0 },
      { k: 'c) Unterschied', unit: 'HRC', v: b - a, exakt: true, d: 0 },
      W('d) Verlauf', p.o[0], 'bis 400 °C fast gleich, dann steigt sie', [
        ['bis 400 °C fast gleich, dann fällt sie', 'Schau die Spalten 500 und 550 °C an: Die Werte sind höher als bei 400 °C.'],
        ['bis 400 °C stark fallend, dann gleich', 'So ähnlich verläuft der Kaltarbeitsstahl, nicht der Schnellarbeitsstahl.'],
        ['bis 400 °C stark steigend, dann gleich', 'Bei 200, 300 und 400 °C steht fast derselbe Wert.'],
      ]),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: ANLASSREIHE[p.k][0], msg: 'Das ist die Härte direkt nach dem Härten, ohne Anlassen.' },
    { ask: 0, v: ANLASSREIHE[p.k][p.j === 5 ? 4 : 5], msg: 'Falsche Spalte: Prüfe die Anlasstemperatur im Tabellenkopf.' },
    { ask: 0, v: ANLASSREIHE[p.k][3], msg: 'Das ist der Wert nach 400 °C.' },
  ],
  tipps: () => ['Die ersten Härtewerte in der Tabelle gelten nach dem Härten. Danach kommen 200, 300, 400, 500 und 550 °C.', 'Trage pro Stahl fünf Punkte ein und verbinde sie.', 'Vergleiche beim Schnellarbeitsstahl den Wert bei 400 °C mit dem bei 550 °C.'],
  loesung: (p) => {
    const a = ANLASSREIHE[p.k][p.j], b = ANLASSREIHE[p.h][p.j];
    return [
      `Formel ohne Zahlen: ${eq('Unterschied = HRC_Schnellarbeitsstahl − HRC_Kaltarbeitsstahl')}`,
      `a) ${p.k}: <b>${a} HRC</b>. b) ${p.h}: <b>${b} HRC</b>.`,
      `c) ${eq(`${b} − ${a} = <b>${b - a} HRC</b>`)}`,
      'd) <b>Bis 400 °C fast gleich, dann steigt sie.</b> W, Mo und V bilden beim Anlassen feine, harte Karbide. Darum wird Schnellarbeitsstahl bei 540 … 570 °C angelassen und bleibt auch heiss hart.',
    ];
  },
  loesungsbild: (p) => {
    const z = (n: string): Pkt[] => AT.map((t, i) => [t, ANLASSREIHE[n][i + 1]]);
    return diagramm({ titel: 'Härte nach dem Anlassen', x: { von: 200, bis: 550, schritt: 50, text: 'Anlasstemperatur in °C' }, y: { von: 30, bis: 80, schritt: 10, text: 'Härte in HRC' }, serien: [{ pts: z(p.k), punkte: true, f: '#1d5a9e' }, { pts: z(p.h), punkte: true }], marken: [{ x: 300, y: ANLASSREIHE[p.k][2], t: p.k, f: '#1d5a9e', dx: -6, dy: 34, anker: 'end', punkt: false }, { x: 400, y: ANLASSREIHE[p.h][3], t: p.h, f: '#c2410c', dx: 0, dy: -24, anker: 'middle', punkt: false }] });
  },
});

// ---------- v31: Einsatzhärtung und Schleifaufmass ----------
type P31 = { d: number; e: number; z: number };
const V31: Task = task<P31>({
  id: 'v31', karte: 'rand', stufe: 2, familie: 'fehler', title: 'Erst härten, dann schleifen: Wie tief?',
  gen: erst<P31>({ d: 25, e: 0.8, z: 0.3 }, () => ({ d: pick([20, 25, 30, 40]), e: pick([0.6, 0.8, 1]), z: pick([0.2, 0.3, 0.4]) })),
  text: (p) => `Ein Bolzen soll am Schluss ${l(`⌀ ${p.d} mm`)} haben. Seine gehärtete Randschicht (Härtetiefe CHD) soll am fertigen Teil noch ${fmt(p.e, 1)} mm dick sein. Der Bolzen wird zuerst gedreht, dann einsatzgehärtet, dann geschliffen. Das Schleifaufmass ist ${fmt(p.z, 1)} mm, <b>auf den Durchmesser bezogen</b>. Mach eine Skizze der Randschicht vor und nach dem Schleifen. a) Auf welchen Durchmesser wird vor dem Härten gedreht? b) Wie tief muss die Härterei härten? c) Ein Kollege hat der Härterei nur ${fmt(p.e, 1)} mm angegeben. Wie dick ist die harte Schicht nach dem Schleifen?`,
  asks: (p) => [
    { k: 'a) Drehen auf ⌀', unit: 'mm', v: +(p.d + p.z).toFixed(3), tol: 0.0005, d: 1 },
    { k: 'b) Härtetiefe vor dem Schleifen', unit: 'mm', v: +(p.e + p.z / 2).toFixed(3), tol: 0.005, d: 2 },
    { k: 'c) Rest beim Kollegen', unit: 'mm', v: +(p.e - p.z / 2).toFixed(3), tol: 0.005, d: 2 },
  ],
  fehler: (p) => [
    { ask: 0, v: +(p.d + 2 * p.z).toFixed(3), msg: 'Das Aufmass ist schon auf den Durchmesser bezogen. Nicht verdoppeln.' },
    { ask: 0, v: +(p.d - p.z).toFixed(3), msg: 'Schleifen nimmt Werkstoff weg. Vorher muss der Bolzen dicker sein.' },
    { ask: 1, v: +(p.e + p.z).toFixed(3), msg: 'Auf jeder Seite fällt nur das halbe Aufmass weg.' },
    { ask: 1, v: p.e, msg: 'Beim Schleifen geht ein Teil der harten Schicht verloren. Gib mehr an.' },
    { ask: 2, v: +(p.e - p.z).toFixed(3), msg: 'Auf jeder Seite fällt nur das halbe Aufmass weg.' },
  ],
  tipps: () => ['Zeichne nur eine Seite des Bolzens, stark vergrössert: aussen das Aufmass, darunter die harte Schicht.', 'Das Aufmass auf den Durchmesser verteilt sich auf zwei Seiten.', 'Vor dem Schleifen: verlangte Schicht + halbes Aufmass.'],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq('CHD_vorher = CHD_fertig + Aufmass : 2')}`,
    `a) ${eq(`d = ${p.d} mm + ${fmt(p.z, 1)} mm = <b>${fmt(p.d + p.z, 1)} mm</b>`)}`,
    `b) ${eq(`CHD = ${fmt(p.e, 1)} mm + ${fmt(p.z, 1)} mm : 2 = <b>${fmt(p.e + p.z / 2, 2)} mm</b>`)}`,
    `c) ${eq(`${fmt(p.e, 1)} mm − ${fmt(p.z / 2, 2)} mm = <b>${fmt(p.e - p.z / 2, 2)} mm</b>`)}. Das ist zu wenig.`,
    'Darum muss auf der Zeichnung klar sein, ob die Härtetiefe vor oder nach dem Schleifen gilt.',
  ],
  loesungsbild: (p) => randschicht(p.e, p.z / 2, fmt(p.e, 1), `${fmt(p.z / 2, 2)} mm`, fmt(p.e + p.z / 2, 2)),
});

export const ABWECHSLUNG: Task[] = sauber([V28, V29, V30, V31]);
