// Abwechslung Runde 2 (22.12.2026): aus einer Wertetabelle oder einem Text selbst ein Diagramm zeichnen, dann ablesen.
// Werte: Zugfedern Tabellenbuch Metall S. 255, längenbezogene Masse S. 163. Regeln für Diagramme TB S. 58–59.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { alsHtml } from '../formelsatz';
import * as B from './bilder';
import { kennlinie } from './rechnen';

const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// ---------- dg28: Zugfeder, Messwerte selbst auftragen, Feder im Tabellenbuch finden ----------
/** Zugfedern aus unlegiertem Federstahldraht (TB S. 255): [d in mm, F_0 in N, R in N/mm] */
const FEDER: [number, number, number][] = [[1.25, 2.77, 0.533], [1.6, 3.99, 0.726], [1.8, 6.88, 1.819], [2, 6.88, 0.907], [2.2, 9.81, 2.425], [2.5, 9.88, 1.056]];
const S28 = [10, 20, 30, 40, 50];
type P28 = { i: number; s: number };
const w28 = (p: P28) => {
  const [d, F0, R] = FEDER[p.i], F = S28.map((s) => +(F0 + R * s + 1e-6).toFixed(1)), r = +((F[4] - F[0]) / 40).toFixed(3), st = F[4] > 100 ? 20 : F[4] > 40 ? 10 : 5;
  return { d, F0, R, F, r, b: +(F[0] - r * 10).toFixed(2), Fs: F0 + R * p.s, st, max: Math.ceil((F[4] + st * 0.3) / st) * st };
};
const DG28: Task = task<P28>({
  id: 'dg28', karte: 'linear', stufe: 3, familie: 'kette', title: 'Zugfeder: selbst zeichnen und bestimmen', src: 'Eigene Aufgabe, Federn nach Tabellenbuch S. 255',
  gen: erst<P28>({ i: 3, s: 35 }, () => ({ i: pick([0, 1, 2, 3, 4, 5]), s: pick([15, 25, 35, 45]) })),
  text: (p) => {
    const w = w28(p);
    return 'Eine Zugfeder ohne Beschriftung liegt in der Schublade. Du hängst Gewichte daran und misst den Federweg s.' +
      tab(['s in mm', ...S28.map(String)], [['F in N', ...w.F.map((x) => fmt(x, 1))]]) +
      `<b>Zeichne das Diagramm auf Häuschenpapier:</b> s waagrecht (1 cm für 10 mm), F senkrecht (1 cm für ${w.st} N). Verbinde die Punkte mit einer Geraden und verlängere sie bis zur F-Achse. a) Lies die Kraft bei s = ${p.s} mm ab. b) Bei welcher Kraft schneidet die Gerade die F-Achse (s = 0)? c) Steigung der Geraden, also die Federrate R? d) Such im Tabellenbuch die Tabelle «Zugfedern» (unlegierter Federstahldraht). Welchen Drahtdurchmesser d hat die Feder?`;
  },
  asks: (p) => {
    const w = w28(p);
    return [
      { k: `a) F bei ${p.s} mm`, unit: 'N', v: w.Fs, d: 1, tol: 0.06 },
      { k: 'b) F bei s = 0', unit: 'N', v: w.F0, d: 1, tol: 0.2 },
      { k: 'c) R', unit: 'N/mm', v: w.R, d: 2, tol: 0.03 },
      { k: 'd) Draht d', unit: 'mm', v: w.d, exakt: true, d: 2 },
    ];
  },
  fehler: (p) => {
    const w = w28(p);
    return [
      { ask: 0, v: w.R * p.s, msg: 'Die Gerade geht nicht durch null. Auch bei s = 0 ist schon eine Kraft da.' },
      { ask: 1, v: w.F[0], msg: 'Das ist der erste Messpunkt (s = 10 mm). Verlängere die Gerade nach links bis s = 0.' },
      { ask: 2, v: 1 / w.R, msg: 'Umgekehrt geteilt. R = ΔF : Δs, also hoch durch weit.' },
      { ask: 2, v: w.F[4] / 50, msg: 'F : s geht nur, wenn die Gerade durch null geht. Nimm ΔF : Δs aus zwei Punkten.' },
    ];
  },
  tipps: () => [
    'Zuerst die Achsen mit Grösse und Einheit beschriften, dann die fünf Punkte eintragen.',
    'Steigung: zwei weit entfernte Punkte wählen. R = ΔF : Δs.',
    'In der Tabelle zuerst R suchen (Spalte R), dann mit der inneren Vorspannkraft F_0 kontrollieren.',
  ],
  loesung: (p) => {
    const w = w28(p);
    return [
      `Formel ohne Zahlen: ${eq('F = R · s + F_0')} und ${eq(alsHtml('R = [ΔF|Δs]'))}`,
      `a) Senkrecht hoch bei s = ${p.s} mm, dann waagrecht zur F-Achse: <b>F ≈ ${fmt(w.Fs, 1)} N</b>`,
      `b) Gerade nach links verlängern: <b>F_0 ≈ ${fmt(w.F0, 1)} N</b>. So stark sind die Windungen schon vorgespannt.`,
      `c) ${eq(alsHtml(`R = [${fmt(w.F[4], 1)} N − ${fmt(w.F[0], 1)} N|50 mm − 10 mm]`) + ` = <b>${fmt(w.r, 3)} N/mm</b>`)}`,
      `d) Tabelle: R = ${fmt(w.R, 3)} N/mm und F_0 = ${fmt(w.F0, 2)} N gehören zu <b>d = ${fmt(w.d, 2)} mm</b>.`,
      'Bei der Zugfeder beginnt die Kennlinie nicht bei null. Zuerst muss die Vorspannung überwunden sein.',
    ];
  },
  loesungsbild: (p) => {
    const w = w28(p);
    return B.linien({
      titel: 'Kennlinie der Zugfeder', x: { max: 60, schritt: 10, zeichen: 's', einheit: 'mm' }, y: { max: w.max, schritt: w.st, zeichen: 'F', einheit: 'N' },
      kurven: [{ pts: [[0, w.F0], ...S28.map((s, i) => [s, w.F[i]] as B.P)], marken: true }],
      punkte: [{ x: p.s, y: w.Fs, ablesen: true, tx: `${p.s}`, ty: `*${fmt(w.Fs, 1)}` }, { x: 0, y: w.F0, ablesen: true, tx: '', ty: `*${fmt(w.F0, 1)}` }],
    });
  },
});

// ---------- dg29: m′ von Rundstahl, Werte selbst holen, Parabel ----------
/** Rundstab aus Stahl: d in mm → m′ in kg/m (TB S. 163) */
const RUND: Record<number, number> = { 10: 0.617, 15: 1.39, 20: 2.47, 25: 3.85, 30: 5.55, 35: 7.55, 40: 9.86, 45: 12.5, 50: 15.4, 60: 22.2 };
type P29 = { d: number; x: number; o: number[][] };
const DG29: Task = task<P29>({
  id: 'dg29', karte: 'kurven', stufe: 2, familie: 'kette', title: 'Rundstahl: aus der Tabelle wird eine Kurve', src: 'Eigene Aufgabe, längenbezogene Masse nach Tabellenbuch S. 163',
  gen: erst<P29>({ d: 20, x: 45, o: ord(4) }, () => ({ d: pick([15, 20, 25, 30]), x: pick([35, 45]), o: ord(4) })),
  text: (p) => `Such im Tabellenbuch die längenbezogene Masse m′ von Rundstäben aus Stahl. Schreib die Werte für d = 10, 20, 30, 40, 50 und 60 mm in eine eigene Tabelle. <b>Zeichne daraus ein Diagramm:</b> d waagrecht (2 cm für 10 mm), m′ senkrecht (1 cm für 2 kg/m). Verbinde die Punkte mit einer glatten Kurve, die bei null beginnt. a) Tabellenwert m′ für d = ${p.d} mm? b) Tabellenwert für den doppelten Durchmesser d = ${2 * p.d} mm? c) Wie viel mal so gross ist b) wie a)? d) Welche Form hat die Kurve? e) Lies m′ für d = ${p.x} mm in deinem Diagramm ab.`,
  asks: (p) => [
    { k: `a) m′ bei ⌀${p.d}`, unit: 'kg/m', v: RUND[p.d], exakt: true, d: 2 },
    { k: `b) m′ bei ⌀${2 * p.d}`, unit: 'kg/m', v: RUND[2 * p.d], exakt: true, d: 2 },
    { k: 'c) Faktor', unit: '', v: RUND[2 * p.d] / RUND[p.d], d: 1, tol: 0.03 },
    W('d) Form der Kurve', p.o[0], 'Parabel', [
      ['Gerade', 'Bei einer Geraden durch null wäre der doppelte Durchmesser auch doppelt so schwer.'],
      ['Hyperbel', 'Eine Hyperbel fällt. Hier wird m′ mit d immer grösser.'],
      ['Treppe', 'Dazwischen gibt es keine Sprünge. Zu jedem Durchmesser gehört ein eigener Wert.'],
    ]),
    { k: `e) m′ bei ⌀${p.x} (ablesen)`, unit: 'kg/m', v: RUND[p.x], d: 1, tol: 0.06 },
  ],
  fehler: (p) => [
    { ask: 2, v: 2, msg: 'Teile die zwei Tabellenwerte. Der Durchmesser ist doppelt, aber m′ wächst stärker.' },
    { ask: 4, v: (RUND[p.x < 40 ? 30 : 40] + RUND[p.x < 40 ? 40 : 50]) / 2 * 1.12, msg: 'Zu hoch abgelesen. Zeichne die Kurve glatt durch die Punkte.' },
    { ask: 4, v: RUND[p.x < 40 ? 40 : 50], msg: `Das ist der nächste Messpunkt. d = ${p.x} mm liegt dazwischen.` },
  ],
  tipps: () => [
    'Stichwort «Längenbezogene Masse», Tabelle Rundstab, Werte in kg/m.',
    'Faktor = grosser Wert : kleiner Wert.',
    'm′ hängt von der Kreisfläche ab, und die hängt von d² ab. Welche Kurve gehört zu «hoch 2»?',
  ],
  loesung: (p) => [
    `Formel ohne Zahlen: ${eq(alsHtml('m′ = ρ · [π · d²|4]'))}`,
    tab(['d', '10', '20', '30', '40', '50', '60'], [['m′', ...[10, 20, 30, 40, 50, 60].map((d) => fmt(RUND[d], 3))]]),
    `a) <b>${fmt(RUND[p.d], 2)} kg/m</b> &nbsp; b) <b>${fmt(RUND[2 * p.d], 2)} kg/m</b>`,
    `c) ${eq(`${fmt(RUND[2 * p.d], 2)} : ${fmt(RUND[p.d], 2)} = <b>${fmt(RUND[2 * p.d] / RUND[p.d], 1)}</b>`)}. Doppelter Durchmesser, vierfache Masse.`,
    'd) d steht im Quadrat: Die Kurve ist eine <b>Parabel</b>.',
    `e) Bei d = ${p.x} mm senkrecht hoch, dann waagrecht: <b>m′ ≈ ${fmt(RUND[p.x], 1)} kg/m</b>. Kontrolle: Im Tabellenbuch steht ${fmt(RUND[p.x], 2)} kg/m.`,
  ],
  loesungsbild: (p) => B.linien({
    titel: 'Längenbezogene Masse von Rundstahl', x: { max: 60, schritt: 10, zeichen: 'd', einheit: 'mm' }, y: { max: 24, schritt: 4, zeichen: 'm′', einheit: 'kg/m', teil: 2 },
    kurven: [{ f: (d) => (Math.PI * d * d * 7.85) / 4000 }],
    punkte: [...[10, 20, 30, 40, 50, 60].map((d) => ({ x: d, y: RUND[d] })), { x: p.x, y: RUND[p.x], ablesen: true, tx: `${p.x}`, ty: `*${fmt(RUND[p.x], 1)}` }],
  }),
});

// ---------- dg30: Transportroboter hin und zurück, nur Text, s-t-Diagramm selbst zeichnen ----------
type P30 = { s: number; t1: number; tw: number; t3: number; o: number[][] };
const w30 = (p: P30) => { const T = p.t1 + p.tw + p.t3, t = p.t1 + p.tw + p.t3 / 2; return { v1: p.s / p.t1, v3: p.s / p.t3, T, t, x: p.s / 2, vm: (2 * p.s) / T }; };
const DG30: Task = task<P30>({
  id: 'dg30', karte: 'linear', stufe: 2, familie: 'kette', title: 'Transportroboter: Fahrt als Diagramm', src: 'Eigene Aufgabe',
  gen: erst<P30>({ s: 48, t1: 40, tw: 20, t3: 30, o: ord(4) }, () => ({ s: pick([36, 48, 54, 60]), t1: pick([40, 50, 60]), tw: pick([10, 20, 30]), t3: pick([30, 40]), o: ord(4) })),
  text: (p) => `Ein Transportroboter fährt vom Lager zur Montage. Die Strecke ist ${p.s} m lang. Er braucht dafür ${p.t1} s. An der Montage steht er ${p.tw} s still. Dann fährt er leer in ${p.t3} s zum Lager zurück. Er fährt immer gleichmässig. <b>Zeichne das Weg-Zeit-Diagramm:</b> t waagrecht (1 cm für 10 s), s = Abstand vom Lager senkrecht (1 cm für 10 m). a) Geschwindigkeit auf dem Hinweg? b) Geschwindigkeit auf dem Rückweg (nur der Betrag)? c) Wie sieht die Linie auf dem Rückweg aus? d) Wie weit vom Lager ist er nach ${w30(p).t} s? e) Mittlere Geschwindigkeit über die ganze Zeit mit Pause (gefahrener Weg : Zeit)?`,
  asks: (p) => {
    const w = w30(p);
    return [
      { k: 'a) v hin', unit: 'm/s', v: w.v1, d: 2 },
      { k: 'b) v zurück', unit: 'm/s', v: w.v3, d: 2 },
      W('c) Linie auf dem Rückweg', p.o[0], 'gerade, sie fällt bis zur t-Achse', [
        ['gerade, sie steigt weiter an', 'Steigen heisst: Er entfernt sich vom Lager. Er kommt aber zurück.'],
        ['gerade, sie läuft waagrecht', 'Waagrecht heisst: Er steht still. Das ist die Pause.'],
        ['gekrümmt, sie fällt immer steiler', 'Gleichmässig fahren gibt eine Gerade. Gekrümmt wäre sie beim Beschleunigen.'],
      ]),
      { k: `d) Abstand nach ${w.t} s`, unit: 'm', v: w.x, d: 1, tol: 0.03 },
      { k: 'e) v mittel', unit: 'm/s', v: w.vm, d: 2 },
    ];
  },
  fehler: (p) => {
    const w = w30(p);
    return [
      { ask: 0, v: 1 / w.v1, msg: 'Umgekehrt geteilt. v = Δs : Δt, also hoch durch weit.' },
      { ask: 1, v: p.s / w.T, msg: 'Nimm nur die Zeit für den Rückweg, nicht die Zeit vom Start an.' },
      { ask: 4, v: (w.v1 + w.v3) / 2, msg: 'Geschwindigkeiten nicht mitteln. Ganzer Weg durch ganze Zeit, die Pause zählt mit.' },
      { ask: 4, v: (2 * p.s) / (p.t1 + p.t3), msg: 'Die Pause fehlt in der Zeit.' },
      { ask: 4, v: p.s / w.T, msg: 'Der Roboter fährt den Weg zweimal: hin und zurück.' },
    ];
  },
  tipps: () => [
    'Das Diagramm hat drei Teile: hinfahren, warten, zurückfahren. Am Schluss ist der Abstand wieder null.',
    'Geschwindigkeit = Steigung = Δs : Δt im jeweiligen Teil.',
    'Für e): Hinweg + Rückweg, geteilt durch die ganze Zeit mit Pause.',
  ],
  loesung: (p) => {
    const w = w30(p);
    return [
      `Formel ohne Zahlen: ${eq(alsHtml('v = [Δs|Δt]'))}`,
      `a) ${eq(alsHtml(`v = [${p.s} m|${p.t1} s]`) + ` = <b>${fmt(w.v1, 2)} m/s</b>`)}`,
      `b) ${eq(alsHtml(`v = [${p.s} m|${p.t3} s]`) + ` = <b>${fmt(w.v3, 2)} m/s</b>`)}${w.v3 > w.v1 ? '. Die Linie ist steiler als beim Hinweg.' : ''}`,
      'c) Der Abstand zum Lager wird gleichmässig kleiner: <b>gerade, sie fällt bis zur t-Achse</b>.',
      `d) ${w.t} s liegt genau in der Mitte vom Rückweg: <b>${fmt(w.x, 1)} m</b>`,
      `e) ${eq(alsHtml(`v = [2 · ${p.s} m|${w.T} s]`) + ` = <b>${fmt(w.vm, 2)} m/s</b>`)}`,
    ];
  },
  loesungsbild: (p) => {
    const w = w30(p);
    return B.linien({
      titel: 'Weg-Zeit-Diagramm des Transportroboters', x: { max: Math.ceil(w.T / 20) * 20, schritt: 20, zeichen: 't', einheit: 's', teil: 2 }, y: { max: 70, schritt: 10, zeichen: 's', einheit: 'm' },
      kurven: [{ pts: [[0, 0], [p.t1, p.s], [p.t1 + p.tw, p.s], [w.T, 0]] }], punkte: [{ x: w.t, y: w.x, ablesen: true, tx: `${w.t}`, ty: `*${fmt(w.x, 1)}` }],
    });
  },
});

// ---------- dg31: Abkühlkurve aus Messwerten ----------
type P31 = { T0: number; tau: number; t: number; Tz: number; o: number[][] };
const Z31 = [0, 2, 4, 6, 8, 10, 12];
const w31 = (p: P31) => {
  const T = (t: number) => 20 + (p.T0 - 20) * Math.exp(-t / p.tau), M = Z31.map((t) => Math.round(T(t)));
  const f = kennlinie(Z31.map((t, i) => [t, M[i]] as [number, number]));
  let a = 0, b = 12;
  for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (f(m) > p.Tz) a = m; else b = m; }
  return { M, f, Tt: f(p.t), tz: (a + b) / 2, rate: (M[0] - M[2]) / 4 };
};
const DG31: Task = task<P31>({
  id: 'dg31', karte: 'lesen', stufe: 2, familie: 'bild', title: 'Abkühlkurve selbst zeichnen', src: 'Eigene Aufgabe, eigene Messwerte',
  gen: erst<P31>({ T0: 180, tau: 6, t: 5, Tz: 60, o: ord(4) }, () => {
    // Die zwei Ablesungen nicht zu nah beieinander, sonst decken sich die Zahlen an den Achsen
    for (;;) { const p = { T0: pick([150, 180, 200]), tau: pick([5, 6, 7]), t: pick([3, 5]), Tz: pick([60, 70]), o: ord(4) }, w = w31(p); if (Math.abs(w.Tt - p.Tz) >= 15 && Math.abs(w.tz - p.t) >= 1.2) return p; }
  }),
  text: (p) => {
    const w = w31(p);
    return 'Ein geschweisstes Teil kühlt an der Luft ab. Alle 2 Minuten misst du die Temperatur ϑ.' +
      tab(['t in min', ...Z31.map(String)], [['ϑ in °C', ...w.M.map(String)]]) +
      `<b>Zeichne das Diagramm auf Häuschenpapier:</b> t waagrecht (1 cm für 1 min), ϑ senkrecht (1 cm für 20 °C). Verbinde die Punkte mit einer glatten Kurve, nicht mit dem Lineal. a) Wie warm war das Teil nach ${p.t} min? b) Nach wie vielen Minuten war es noch ${p.Tz} °C warm? c) In welchem Abschnitt kühlt es am schnellsten ab? d) Um wie viele °C pro Minute kühlt es in den ersten 4 Minuten im Mittel ab?`;
  },
  asks: (p) => {
    const w = w31(p);
    return [
      { k: `a) ϑ bei ${p.t} min`, unit: '°C', v: w.Tt, d: 0, tol: 0.05 },
      { k: `b) t bei ${p.Tz} °C`, unit: 'min', v: w.tz, d: 1, tol: 0.06 },
      W('c) Am schnellsten', p.o[0], 'zwischen 0 und 2 min', [
        ['zwischen 4 und 6 min', 'Dort ist die Kurve schon flacher als am Anfang.'],
        ['zwischen 10 und 12 min', 'Dort ist die Kurve am flachsten. Flach heisst langsam.'],
        ['überall gleich schnell', 'Dann wäre die Kurve eine Gerade.'],
      ]),
      { k: 'd) Abkühlung', unit: '°C/min', v: w.rate, d: 1 },
    ];
  },
  fehler: (p) => {
    const w = w31(p), i = (p.t - 1) / 2;
    return [
      { ask: 0, v: w.M[i], msg: `Das ist der Messwert bei ${p.t - 1} min. ${p.t} min liegt zwischen zwei Messpunkten.` },
      { ask: 0, v: w.M[i + 1], msg: `Das ist der Messwert bei ${p.t + 1} min. ${p.t} min liegt zwischen zwei Messpunkten.` },
      { ask: 3, v: w.M[2] / 4, msg: 'Nicht die Temperatur, sondern den Unterschied nehmen: ϑ am Anfang minus ϑ nach 4 min.' },
      { ask: 3, v: w.M[0] - w.M[2], msg: 'Das ist der Unterschied in 4 Minuten. Gefragt ist pro Minute.' },
    ];
  },
  tipps: () => [
    'Für a) bei der Zeit senkrecht hoch zur Kurve, dann waagrecht zur ϑ-Achse.',
    'Für b) umgekehrt: bei der Temperatur waagrecht zur Kurve, dann senkrecht hinunter.',
    'Steile Kurve = schnelle Änderung. Mittlere Steigung = Δϑ : Δt.',
  ],
  loesung: (p) => {
    const w = w31(p);
    return [
      `Formel ohne Zahlen: ${eq(alsHtml('Abkühlung pro Minute = [Δϑ|Δt]'))}`,
      `a) Ablesen bei ${p.t} min: <b>ϑ ≈ ${fmt(w.Tt, 0)} °C</b>`,
      `b) Ablesen bei ${p.Tz} °C: <b>t ≈ ${fmt(w.tz, 1)} min</b>`,
      'c) Am Anfang ist die Kurve am steilsten: <b>zwischen 0 und 2 min</b>.',
      `d) ${eq(alsHtml(`[${w.M[0]} °C − ${w.M[2]} °C|4 min]`) + ` = <b>${fmt(w.rate, 1)} °C/min</b>`)}`,
      'Je heisser das Teil gegenüber der Luft ist, desto schneller kühlt es ab. Darum ist es keine Gerade.',
    ];
  },
  loesungsbild: (p) => {
    const w = w31(p);
    return B.linien({
      titel: 'Abkühlkurve', x: { max: 12, schritt: 2, zeichen: 't', einheit: 'min', teil: 2 }, y: { max: 200, schritt: 40, zeichen: 'ϑ', einheit: '°C', teil: 2 },
      kurven: [{ f: w.f }],
      punkte: [...Z31.map((t, i) => ({ x: t, y: w.M[i] })), { x: p.t, y: w.Tt, ablesen: true, tx: `${p.t}`, ty: `*${fmt(w.Tt, 0)}` }, { x: w.tz, y: p.Tz, ablesen: true, tx: `*${fmt(w.tz, 1)}`, ty: `${p.Tz}` }],
    });
  },
});

export const ABWECHSLUNG: Task[] = sauber([DG28, DG29, DG30, DG31]);
