// Abwechslung Runde 2 (22.12.2026): Gewichtung ändern, Kasten aus dem Text selbst zeichnen, S-Diagramm skizzieren, Kundenmail auswerten.
// Regeln nach TopDesign Kap. 13, S. 217–229 (Muss-/Wunschziele, Kombinationen, Punkteskala 1–5, Wertigkeit, Grenze 0,7). Eigene Beispiele.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, mischen, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';

const TD = (s: string) => `TopDesign Kap. 13, S. ${s}`;
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th style="white-space:normal;padding:5px 4px;font-size:14px">${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td style="white-space:normal;padding:5px 4px;font-size:14px">${c}</td>`).join('')}</tr>`).join('')}</table>`;
const z2 = (x: number) => x.toFixed(2).replace('.', ',');
const z3 = (x: number) => x.toFixed(3).replace('.', ',');
const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

// ---------- km45: Ab welcher Gewichtung gewinnt die andere Variante? ----------
type P45 = { g: number[]; a: number[]; b: number[] };
const KRIT = ['läuft leise', 'schnell montiert', 'lange Lebensdauer', 'braucht wenig Platz'];
const wert45 = (g: number[], n: number[]) => sum(g.map((x, i) => x * n[i])) / (5 * sum(g));
/** Kleinste ganze Gewichtung der Lebensdauer, bei der B vorn liegt. */
export function umschlag(p: P45): number {
  for (let g = 1; g <= 5; g++) { const G = p.g.map((x, i) => (i === 2 ? g : x)); if (wert45(G, p.b) > wert45(G, p.a) + 1e-9) return g; }
  return 99;
}
const KM45: Task = task<P45>({
  id: 'km45', karte: 'bewerten', stufe: 3, familie: 'waswaere', src: TD('228–229'), title: 'Der Kunde ändert die Gewichtung',
  gen: erst<P45>({ g: [4, 3, 2, 1], a: [4, 5, 2, 3], b: [3, 4, 4, 3] }, () => {
    for (;;) {
      const r = () => rng(2, 5, 1), p: P45 = { g: [rng(3, 5, 1), rng(2, 4, 1), rng(1, 3, 1), rng(1, 2, 1)], a: [r(), r(), r(), r()], b: [r(), r(), r(), r()] };
      const u = umschlag(p);
      if (p.b[2] > p.a[2] && u > p.g[2] + 1 && u <= 5 && wert45(p.g, p.a) - wert45(p.g, p.b) > 0.03) return p;
    }
  }),
  text: (p) => `Zwei Antriebe für ein Rolltor sind technisch bewertet. Skala: 1 Punkt = unbefriedigend, 5 Punkte = sehr gut. g ist der Gewichtungsfaktor (1 bis 5).${tab(['Kriterium', 'g', 'Antrieb A', 'Antrieb B'], KRIT.map((k, i) => [k, `${p.g[i]}`, `${p.a[i]}`, `${p.b[i]}`]))}Nach der Bewertung ruft der Kunde an: Die Lebensdauer ist ihm wichtiger als gedacht. Alle anderen Gewichte bleiben gleich.`,
  asks: (p) => [
    { k: 'a) Technische Wertigkeit x von A', unit: '', v: wert45(p.g, p.a), d: 3, tol: 0.008 },
    { k: 'b) Technische Wertigkeit x von B', unit: '', v: wert45(p.g, p.b), d: 3, tol: 0.008 },
    { k: 'c) Ab welchem ganzen Gewicht g der Lebensdauer liegt B vorn?', unit: '', v: umschlag(p), exakt: true },
  ],
  fehler: (p) => [
    { ask: 0, v: sum(p.a) / 20, msg: 'Du hast ohne Gewichtung gerechnet. Jede Punktzahl zuerst mit g multiplizieren.' },
    { ask: 0, v: 5 * wert45(p.g, p.a), msg: 'Das ist der gewichtete Mittelwert in Punkten. Für die Wertigkeit noch durch 5 teilen.' },
    { ask: 1, v: 5 * wert45(p.g, p.b), msg: 'Das ist der gewichtete Mittelwert in Punkten. Für die Wertigkeit noch durch 5 teilen.' },
    { ask: 2, v: umschlag(p) - 1, msg: 'Bei diesem Gewicht liegt B noch nicht vorn. Rechne beide Summen nach.' },
  ],
  tipps: () => [
    'x = Summe aller g · n, geteilt durch 5 · Summe aller g.',
    'Für c) reicht der Vergleich der Summen g · n. Der Teiler ist für A und B gleich.',
    'Rechne den Vorsprung von A ohne die Lebensdauer. B holt pro Gewichtspunkt die Differenz der Punkte bei der Lebensdauer auf.',
  ],
  loesung: (p) => {
    const sa = sum(p.g.map((x, i) => x * p.a[i])), sb = sum(p.g.map((x, i) => x * p.b[i])), ideal = 5 * sum(p.g);
    const vor = sa - sb + p.g[2] * (p.b[2] - p.a[2]), di = p.b[2] - p.a[2], u = umschlag(p);
    return [
      `Formel ohne Zahlen: ${eq('x = Σ(g · n) : (5 · Σg)')}`,
      `Idealwert: ${eq(`5 · ${sum(p.g)} = ${ideal}`)}`,
      `a) ${eq(`x_A = (${p.g.map((x, i) => `${x} · ${p.a[i]}`).join(' + ')}) : ${ideal} = ${sa} : ${ideal} = <b>${z3(sa / ideal)}</b>`)}`,
      `b) ${eq(`x_B = (${p.g.map((x, i) => `${x} · ${p.b[i]}`).join(' + ')}) : ${ideal} = ${sb} : ${ideal} = <b>${z3(sb / ideal)}</b>`)}`,
      `c) Ohne die Lebensdauer hat A ${vor} Punkte Vorsprung. Bei der Lebensdauer ist B um ${di} ${di === 1 ? 'Punkt' : 'Punkte'} besser. ${eq(`g · ${di} &gt; ${vor} → g &gt; ${z2(vor / di)} → <b>g = ${u}</b>`)}`,
      'Die Gewichtung entscheidet mit. Darum legt man sie vor dem Bewerten fest, am besten mit dem Kunden.',
    ];
  },
  loesungsbild: (p) => B.bewertung(`Antrieb B, Lebensdauer mit g = ${umschlag(p)}`, KRIT.map((k, i) => ({ krit: k, g: i === 2 ? umschlag(p) : p.g[i], n: p.b[i] })), { summe: true, produkt: true }),
});

// ---------- km46: Morphologischen Kasten aus dem Text zeichnen ----------
type P46 = { e: number; u: number; h: number; a: number; o: number[][] };
const KR = ['Handhebel', 'Fusspedal'], KX = ['Druckluft', 'Motor'], UE = ['Schraube', 'Kniehebel', 'Exzenter', 'Zahnstange'], HA = ['Mulde', 'Anschlag', 'Klemmbacke'], AU = ['Rutsche', 'Feder', 'von Hand'];
const kasten = (p: P46) => [[...KR, ...KX.slice(0, p.e)], UE.slice(0, p.u), HA.slice(0, p.h), AU.slice(0, p.a)];
const FKT = ['Kraft erzeugen', 'Kraft übertragen', 'Dose halten', 'Dose auswerfen'];
const liste = (a: string[]) => `${a.slice(0, -1).join(', ')} oder ${a[a.length - 1]}`;
export const kombis46 = (p: Omit<P46, 'o'>) => ({ alle: (2 + p.e) * p.u * p.h * p.a, muss: 2 * p.u * p.h * p.a, ok: (2 * p.u - 1) * p.h * p.a });
const KM46: Task = task<P46>({
  id: 'km46', karte: 'system', stufe: 2, familie: 'kette', src: TD('222–226'), title: 'Dosenpresse: Kasten aus dem Protokoll zeichnen',
  gen: erst<P46>({ e: 2, u: 3, h: 2, a: 3, o: ord(4) }, () => ({ e: pick([1, 2]), u: pick([3, 4]), h: pick([2, 3]), a: pick([2, 3]), o: ord(4) })),
  text: (p) => {
    const k = kasten(p);
    return `Aus einem Sitzungsprotokoll: «Wir entwickeln eine Presse für leere Getränkedosen. Die Kraft kann von Handhebel, ${liste(k[0].slice(1))} kommen. Übertragen wird sie mit ${liste(k[1])}. Die Dose liegt in Mulde${p.h === 3 ? ', Anschlag oder Klemmbacke' : ' oder Anschlag'}. Nach dem Pressen kommt sie heraus: mit ${liste(k[3])}. Der Preis soll unter 60 Franken liegen. Farbe: egal.» Mach zuerst eine Skizze: Zeichne den morphologischen Kasten. Dann gelten zwei Regeln. Regel 1 (Mussziel): Die Presse läuft ohne Strom und ohne Druckluft. Regel 2: Fusspedal und Schraube passen nicht zusammen, weil das Pedal keine ganzen Umdrehungen macht.`;
  },
  asks: (p) => {
    const n = kombis46(p);
    return [
      { k: 'a) Anzahl Zeilen (Teilfunktionen)', unit: '', v: 4, exakt: true },
      { k: 'b) Mögliche Kombinationen ohne Regeln', unit: '', v: n.alle, exakt: true },
      { k: 'c) Kombinationen mit Regel 1', unit: '', v: n.muss, exakt: true },
      { k: 'd) Kombinationen mit Regel 1 und 2', unit: '', v: n.ok, exakt: true },
      W('e) Warum steht der Preis nicht im Kasten?', p.o[0], 'Er ist eine Anforderung, keine Teilfunktion', [
        ['Er ist eine Teilfunktion, aber ohne Lösung', 'Eine Teilfunktion sagt, was das Gerät tut. Der Preis tut nichts.'],
        ['Er ist eine Teillösung, aber zu ungenau', 'Eine Teillösung erfüllt eine Funktion. Der Preis erfüllt keine.'],
        ['Er ist ein Wunschziel und darum ungültig', 'Auch Wunschziele zählen, aber erst beim Bewerten der Varianten.'],
      ]),
    ];
  },
  fehler: (p) => {
    const n = kombis46(p), k = kasten(p).map((x) => x.length);
    return [
      { ask: 0, v: 5, msg: 'Der Preis ist keine Teilfunktion. Er gehört ins Pflichtenheft.' },
      { ask: 0, v: 6, msg: 'Preis und Farbe sind keine Teilfunktionen. Frage dich: Was muss die Presse tun?' },
      { ask: 1, v: sum(k), msg: 'Du hast die Teillösungen zusammengezählt. Jede lässt sich mit jeder verbinden: multiplizieren.' },
      { ask: 2, v: n.alle - (p.u * p.h * p.a), msg: 'Prüfe die erste Zeile: Welche Teillösungen brauchen Strom oder Druckluft?' },
      { ask: 3, v: n.muss - 1, msg: 'Nicht nur eine Kombination fällt weg. Fusspedal + Schraube gibt es mit jeder Halterung und jedem Auswerfer.' },
    ].filter((e) => !(e.ask === 2 && e.v === n.muss));
  },
  tipps: () => [
    'Links stehen die Teilfunktionen: Was muss die Presse tun? Rechts daneben die Teillösungen.',
    'Anzahl Kombinationen = Produkt der Anzahl Teillösungen aller Zeilen.',
    'd) Zähle, wie viele Kombinationen Fusspedal und Schraube enthalten. Zieh sie von c) ab.',
  ],
  loesung: (p) => {
    const n = kombis46(p), k = kasten(p).map((x) => x.length);
    return [
      `Formel ohne Zahlen: ${eq('N = n_1 · n_2 · n_3 · n_4')}`,
      `a) Kraft erzeugen, Kraft übertragen, Dose halten, Dose auswerfen: <b>4 Zeilen</b>`,
      `b) ${eq(`N = ${k.join(' · ')} = <b>${n.alle}</b>`)}`,
      `c) Es bleiben Handhebel und Fusspedal: ${eq(`N = 2 · ${k.slice(1).join(' · ')} = <b>${n.muss}</b>`)}`,
      `d) Mit Fusspedal und Schraube: ${eq(`1 · 1 · ${p.h} · ${p.a} = ${p.h * p.a}`)} Diese fallen weg: ${eq(`${n.muss} − ${p.h * p.a} = <b>${n.ok}</b>`)}`,
      'e) In den Kasten kommen nur Teilfunktionen. Der Preis ist eine <b>Anforderung</b>: Er zählt später bei der Bewertung.',
      'Im Bild: eine erlaubte Kombination.',
    ];
  },
  loesungsbild: (p) => B.morphKasten(FKT, kasten(p), { weg: [0, 1, 0, 1] }),
});

// ---------- km47: S-Diagramm aus der Tabelle selbst zeichnen ----------
type P47 = { T: number; Wi: number; t: number[]; w: number[]; o: number[] };
const feld = (x: number, y: number) => (x >= 0.7 ? (y >= 0.7 ? 1 : 2) : y >= 0.7 ? 3 : 4);
export const felder47 = (p: Pick<P47, 'T' | 'Wi' | 't' | 'w'>) => p.t.map((t, i) => feld(t / p.T, p.w[i] / p.Wi));
const KM47: Task = task<P47>({
  id: 'km47', karte: 'bewerten', stufe: 2, familie: 'kette', src: TD('227–229'), title: 'S-Diagramm aus der Tabelle zeichnen',
  gen: erst<P47>({ T: 85, Wi: 60, t: [66, 76, 72, 46], w: [45, 49, 30, 50], o: [2, 0, 3, 1] }, () => {
    const T = pick([75, 85, 95]), Wi = pick([50, 60]), r = (a: number, b: number, m: number) => Math.round(m * (a + Math.random() * (b - a)));
    const eins = Math.random() < 0.6;
    return {
      T, Wi, o: mischen([0, 1, 2, 3]),
      t: [r(0.74, 0.79, T), r(0.88, 0.94, T), r(0.8, 0.9, T), r(0.45, 0.6, T)],
      w: [eins ? r(0.72, 0.75, Wi) : r(0.3, 0.38, Wi), r(0.8, 0.82, Wi), r(0.48, 0.58, Wi), r(0.78, 0.88, Wi)],
    };
  }),
  text: (p) => `Vier Lösungen für ein Drehgelenk sind bewertet. Die Punkte sind schon mit der Gewichtung gerechnet und zusammengezählt.${tab(['Lösung', 'Punkte technisch', 'Punkte wirtschaftlich'], [...p.o.map((i, n) => ['ABCD'[n], `${p.t[i]}`, `${p.w[i]}`]), ['Idealwert', `${p.T}`, `${p.Wi}`]])}Skizziere das S-Diagramm: x-Achse technisch, y-Achse wirtschaftlich, beide von 0 bis 1. Zeichne die Grenzlinien bei 0,7 ein und trage die vier Punkte ein.`,
  asks: (p) => {
    const f = felder47(p), best = p.o.indexOf(1), F = 'ABCD';
    const grund = (n: number) => { const i = p.o[n]; return f[i] === 1 ? 'Diese Lösung ist brauchbar. Eine andere hat aber technisch und wirtschaftlich höhere Werte.' : f[i] === 2 ? 'Technisch gut, aber wirtschaftlich unter 0,7.' : f[i] === 3 ? 'Wirtschaftlich gut, aber technisch unter 0,7.' : 'Beide Werte liegen unter 0,7.'; };
    const falsch = [0, 1, 2, 3].filter((n) => n !== best);
    return [
      { k: 'a) x der Lösung B', unit: '', v: p.t[p.o[1]] / p.T, d: 2, tol: 0.012 },
      { k: 'b) y der Lösung B', unit: '', v: p.w[p.o[1]] / p.Wi, d: 2, tol: 0.012 },
      { k: 'c) Anzahl Lösungen im Feld «technisch und wirtschaftlich gut»', unit: '', v: f.filter((x) => x === 1).length, exakt: true },
      W('d) Welche Lösung arbeitest du aus?', [0, 1, 2, 3].map((n) => [best, ...falsch].indexOf(n)), `Lösung ${F[best]}`, falsch.map((n) => [`Lösung ${F[n]}`, grund(n)] as [string, string])),
      { k: 'e) Wie viele technische Punkte braucht eine Lösung mindestens, damit x ≥ 0,7 ist?', unit: 'Punkte', v: Math.ceil(0.7 * p.T - 1e-9), exakt: true },
    ];
  },
  fehler: (p) => [
    { ask: 0, v: p.t[p.o[1]] / p.Wi, msg: 'Falscher Idealwert: Technische Punkte durch den technischen Idealwert teilen.' },
    { ask: 1, v: p.w[p.o[1]] / p.T, msg: 'Falscher Idealwert: Wirtschaftliche Punkte durch den wirtschaftlichen Idealwert teilen.' },
    { ask: 4, v: Math.ceil(0.7 * p.T - 1e-9) - 1, msg: 'Abrunden geht nicht: Damit liegt x noch unter 0,7.' },
    { ask: 4, v: Math.ceil(0.7 * p.Wi - 1e-9), msg: 'Das wäre die Grenze für y. Gefragt sind technische Punkte.' },
  ],
  tipps: () => [
    'Wertigkeit = erreichte Punkte : Idealwert. Rechne für jede Lösung x und y.',
    'Das gute Feld liegt oben rechts: x und y mindestens 0,7.',
    'e) 0,7 · Idealwert rechnen, dann auf ganze Punkte aufrunden.',
  ],
  loesung: (p) => {
    const f = felder47(p), best = p.o.indexOf(1);
    return [
      `Formel ohne Zahlen: ${eq('x = Punkte technisch : Idealwert')} und ${eq('y = Punkte wirtschaftlich : Idealwert')}`,
      ...p.o.map((i, n) => `${'ABCD'[n]}: ${eq(`x = ${p.t[i]} : ${p.T} = ${z2(p.t[i] / p.T)}`)} ${eq(`y = ${p.w[i]} : ${p.Wi} = ${z2(p.w[i] / p.Wi)}`)} → Feld ${f[i]}`),
      `c) Im Feld 1 (oben rechts): <b>${f.filter((x) => x === 1).length}</b>`,
      `d) Am nächsten beim Ideal (1 | 1) liegt <b>Lösung ${'ABCD'[best]}</b>. Lösungen unter 0,7 verwirft oder überarbeitet man.`,
      `e) ${eq(`0,7 · ${p.T} = ${fmt(0.7 * p.T, 1)} → aufrunden → <b>${Math.ceil(0.7 * p.T - 1e-9)} Punkte</b>`)}`,
    ];
  },
  loesungsbild: (p) => B.sDiagramm(p.o.map((i, n) => ({ x: p.t[i] / p.T, y: p.w[i] / p.Wi, name: 'ABCD'[n] }))),
});

// ---------- km48: Kundenmail → Mussziele, Wunschziele, Auswahl ----------
type P48 = { m: number; mm: number; b: number; pr: number; d: number[]; o: number[]; o2: number[][] };
const KM48: Task = task<P48>({
  id: 'km48', karte: 'planen', stufe: 2, familie: 'begruenden', src: TD('217'), title: 'Kundenmail: Was ist Muss, was ist Wunsch?',
  gen: erst<P48>({ m: 150, mm: 12, b: 620, pr: 400, d: [2, 1, 3], o: [3, 1, 0, 2], o2: ord(4, 4) }, () => ({ m: pick([120, 150, 180, 200]), mm: pick([10, 12, 14]), b: pick([600, 620, 700]), pr: pick([350, 400, 450]), d: [rng(1, 3, 1), rng(1, 2, 1), rng(2, 4, 1)], o: mischen([0, 1, 2, 3]), o2: ord(4, 4) })),
  text: (p) => {
    const [x, y, w] = p.d, kN = (kg: number) => fmt((kg * 9.81) / 1000, 2);
    // 0 = beste (alle Muss, 1 Wunsch), 1 = alle Muss, kein Wunsch, 2 = Tragkraft zu klein, sonst alles gut, 3 = zu breit
    const v = [[kN(p.m + 10 * x), `${p.mm - 1}`, `${(p.b - 20) / 10}`, `${p.pr - 20 * y}`, 'grau'], [kN(p.m + 20 + 10 * x), `${p.mm}`, `${(p.b - 10) / 10}`, `${p.pr + 20 * w}`, 'grau'], [kN(p.m - 10), `${p.mm - 2}`, `${(p.b - 30) / 10}`, `${p.pr - 40 * y}`, 'blau'], [kN(p.m + 30), `${p.mm - 1}`, `${(p.b + 10 * w) / 10}`, `${p.pr - 30}`, 'blau']];
    return `Eine Kundin schreibt: «Wir brauchen eine Montageplattform. Sie muss eine Person mit Werkzeug tragen, zusammen ${p.m} kg. Eine Person hebt sie allein ins Auto, darum darf sie höchstens ${p.mm} kg wiegen. Sie muss durch unsere Türe passen, lichte Breite ${p.b} mm. Schön wäre ein Preis unter ${p.pr} Franken. Blau würde uns gefallen. Unsere Firma hat 35 Mitarbeitende.» Vier Entwürfe liegen vor:${tab(['Entwurf', 'Trag­kraft in kN', 'Masse in kg', 'Breite in cm', 'Preis in Fr.', 'Farbe'], p.o.map((i, n) => ['ABCD'[n], ...v[i]]))}Rechne mit g = 9,81 m/s².`;
  },
  asks: (p) => {
    const best = p.o.indexOf(0), F = 'ABCD', falsch = [0, 1, 2, 3].filter((n) => n !== best);
    const g: Record<number, string> = { 1: 'Alle Mussziele sind erfüllt, aber kein Wunschziel. Es gibt einen besseren Entwurf.', 2: 'Die Tragkraft ist zu klein. Ein Mussziel kann man nicht mit Wunschzielen ausgleichen.', 3: 'Zu breit für die Türe. Ein Mussziel kann man nicht mit Wunschzielen ausgleichen.' };
    return [
      { k: 'a) Anzahl Mussziele in der Mail', unit: '', v: 3, exakt: true },
      { k: 'b) Verlangte Tragkraft', unit: 'kN', v: (p.m * 9.81) / 1000 },
      { k: 'c) Wie viele Entwürfe erfüllen alle Mussziele?', unit: '', v: 2, exakt: true },
      W('d) Welchen Entwurf schlägst du vor?', [0, 1, 2, 3].map((n) => [best, ...falsch].indexOf(n)), `Entwurf ${F[best]}`, falsch.map((n) => [`Entwurf ${F[n]}`, g[p.o[n]]] as [string, string])),
      W('e) Wohin gehört die Zahl der Mitarbeitenden?', p.o2[0], 'in keine der beiden Listen', [
        ['zu den Musszielen der Kundin', 'Sie sagt nichts über die Plattform aus. Kein Entwurf kann sie erfüllen.'],
        ['zu den Wunschzielen der Kundin', 'Ein Wunschziel beschreibt eine Eigenschaft des Produkts. Das ist hier nicht so.'],
        ['zu den technischen Kriterien', 'Man kann keinen Entwurf danach bewerten. Die Angabe ist überflüssig.'],
      ]),
    ];
  },
  fehler: (p) => [
    { ask: 0, v: 5, msg: '«Schön wäre» und «würde uns gefallen» sind Wunschziele. Zähle nur, was sein muss.' },
    { ask: 0, v: 4, msg: 'Der Preis ist hier nur ein Wunsch («schön wäre»).' },
    { ask: 1, v: p.m / 1000, msg: 'Das sind Tonnen. Für die Kraft noch mal 9,81 m/s² rechnen.' },
    { ask: 1, v: p.m * 9.81, msg: 'Das sind Newton. Gefragt sind Kilonewton: durch 1000.' },
    { ask: 2, v: 4, msg: 'Vergleiche Zeile für Zeile. Achte auf cm und mm und auf kN.' },
    { ask: 2, v: 1, msg: 'Preis und Farbe sind nur Wünsche. Für diese Frage zählen sie nicht.' },
  ],
  tipps: () => [
    'Signalwörter für Mussziele: muss, darf höchstens. Für Wunschziele: schön wäre, würde gefallen.',
    'Rechne die Grenzen in die Einheiten der Tabelle um: kg in kN, mm in cm.',
    'Streiche zuerst jeden Entwurf, der ein Mussziel verletzt. Erst dann vergleichst du die Wünsche.',
  ],
  loesung: (p) => {
    const F = 'ABCD', n = (i: number) => F[p.o.indexOf(i)];
    return [
      `Formel ohne Zahlen: ${eq('F = m · g')} Reihenfolge: zuerst Mussziele, dann Wunschziele.`,
      'a) Mussziele: Tragkraft, Masse, Breite: <b>3</b>. Wunschziele: Preis, Farbe.',
      `b) ${eq(`F = ${p.m} kg · 9,81 m/s² = ${fmt(p.m * 9.81, 0)} N = <b>${fmt((p.m * 9.81) / 1000, 2)} kN</b>`)}`,
      `c) ${n(2)} trägt zu wenig. ${n(3)} ist breiter als ${fmt(p.b / 10, 1)} cm. Es bleiben <b>2</b>: ${[n(0), n(1)].sort().join(' und ')}.`,
      `d) ${n(1)} erfüllt keinen Wunsch. ${n(0)} liegt unter ${p.pr} Franken: <b>Entwurf ${n(0)}</b>. Blau kann man später noch lackieren.`,
      'e) Die Mitarbeitenden sind für das Produkt nicht wichtig. Im Pflichtenheft filtert man solche Angaben heraus.',
    ];
  },
});

export const ABWECHSLUNG: Task[] = sauber([KM45, KM46, KM47, KM48]);
