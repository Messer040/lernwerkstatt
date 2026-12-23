// Abwechslung Runde 2 (22.12.2026): Messmittel mit Endmassen prüfen (Tabelle + TB), Nullpunktfehler, Bohrungen über Umwege messen, Welle an drei Stellen.
// Fehlergrenzen G: «Prüfmittel (Auswahl)» TB S. 284 (Seitenbild geprüft). Messabweichung A_s = Anzeige − richtiger Wert, K = −A_s wie im Kapitel.
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { mm, um } from '../passungen/aufgaben';
import { strahl, wellenForm, zweiBohrungen, type Form } from './bilder-abwechslung';

const o5 = (n = 1) => [...Array(n)].map(() => mische(5));
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const fx = (x: number, d = 2) => x.toFixed(d).replace('.', ',');
const vz = (x: number) => (x > 0 ? '+' : x < 0 ? '−' : '') + String(Math.abs(x)).replace('.', ',');
const rd = (x: number, d = 3) => +x.toFixed(d);

// ---------- ma7: Messmittel mit Endmassen prüfen (Tabelle, Tabellenbuch) ----------
type P7 = { g: 0 | 1; i: number; o: number[][] };
const GERAET = [
  { n: 'digitaler Messschieber', zw: '0,01 mm', G: 20, d: 2, em: [5, 20, 50, 100, 150], A: [[0, 10, 10, 30, 20], [0, 10, 20, 10, 10], [0, -10, -10, -20, -10], [10, 10, 20, 40, 30]] },
  { n: 'digitale Bügelmessschraube 0–25 mm', zw: '0,001 mm', G: 4, d: 3, em: [5, 10, 15, 20, 25], A: [[0, 1, 2, 5, 3], [0, -1, -2, -3, -2], [1, 2, 3, 6, 4], [0, 1, 3, 2, 1]] },
];
export const w7 = (p: { g: 0 | 1; i: number }) => {
  const q = GERAET[p.g], A = q.A[p.i], m = A.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
  return { q, A, m, j: A.indexOf(m), ok: Math.abs(m) <= q.G };
};
const a7 = task<P7>({
  id: 'ma7', karte: 'abweichung', stufe: 2, familie: 'umgekehrt', title: 'Darf dieses Messmittel in der Werkstatt bleiben?',
  gen: erst<P7>({ g: 0, i: 0, o: [[1, 0, 2, 3, 4]] }, () => ({ g: pick([0, 1] as const), i: pick([0, 1, 2, 3]), o: o5() })),
  text: (p) => { const { q, A } = w7(p); return `Einmal im Jahr wird jedes Messmittel geprüft. Du misst fünf Parallelendmasse mit einem Gerät: ${q.n}, Zw = ${q.zw}. Die Aufschrift der Endmasse gilt als richtiger Wert.${tab(['Endmass in mm', 'Anzeige in mm'], q.em.map((e, i) => [String(e), fx(e + A[i] / 1000, q.d)]))}Wie viel Abweichung erlaubt ist, steht nicht hier. Hol die Fehlergrenze G im Tabellenbuch, Stichwort «Prüfmittel (Auswahl)».`; },
  asks: (p) => { const { q, m, ok, j } = w7(p); return [
    um('a) Grösste Messabweichung A_s (mit Vorzeichen)', m),
    { k: 'b) Fehlergrenze G aus der Tabelle', unit: 'µm', v: q.G, exakt: true, d: 0 },
    wahl('c) Wie geht es weiter?', p.o[0], ok ? 'Weiter benutzen, G ist eingehalten' : 'Nicht mehr benutzen, G ist überschritten', ok ? [
      ['Nicht mehr benutzen, G ist überschritten', `Der grösste Betrag ist ${Math.abs(m)} µm. Erlaubt sind ${q.G} µm.`],
      ['Nicht mehr benutzen, weil nicht alles 0 ist', 'Kein Messmittel misst ganz ohne Abweichung. Es muss nur innerhalb von G bleiben.'],
    ] : [
      ['Weiter benutzen, G ist eingehalten', `Der grösste Betrag ist ${Math.abs(m)} µm. Erlaubt sind nur ${q.G} µm.`],
      ['Weiter benutzen, der Mittelwert ist klein genug', 'Es zählt jede einzelne Messstelle, nicht der Durchschnitt.'],
    ]),
    um(`d) Korrektionswert K beim Endmass ${q.em[j]} mm`, -m),
  ]; },
  fehler: (p) => { const { q, A, m } = w7(p), S = A.reduce((a, b) => a + b, 0) / 5; return [
    { ask: 0, v: -m, msg: 'Vorzeichen: A_s = Anzeige − richtiger Wert.' },
    { ask: 0, v: rd(m / 1000), msg: 'Das ist in mm. Gefragt ist µm: mal 1000.' },
    { ask: 0, v: S, msg: 'Das ist der Durchschnitt. Gefragt ist die grösste einzelne Abweichung.' },
    { ask: 1, v: q.G === 20 ? 50 : 2, msg: 'Falsche Zeile: Achte auf digital oder analog und auf den Ziffernschrittwert Zw.' },
    { ask: 3, v: m, msg: 'K hat das umgekehrte Vorzeichen von A_s.' },
  ]; },
  tipps: () => ['Mach eine dritte Spalte: Anzeige minus Endmass, in µm.', 'Im Tabellenbuch: Prüfmittel suchen, dann «Digital», dann die Spalte Fehlergrenze G.', 'G steht ohne Vorzeichen. Verglichen wird der Betrag.'],
  loesung: (p) => { const { q, A, m, j, ok } = w7(p); return [
    'Formel ohne Zahlen: A<sub>s</sub> = x<sub>a</sub> − x<sub>r</sub>, gut wenn |A<sub>s</sub>| ≤ G',
    `Alle Abweichungen: ${A.map((a) => vz(a) || '0').map((a) => `${a}`).join(', ')} µm.`,
    `a) ${eq(`${fx(q.em[j] + m / 1000, q.d)} mm − ${q.em[j]} mm = <b>${vz(m)} µm</b>`)}`,
    `b) ${q.n[0].toUpperCase()}${q.n.slice(1)}, Zw ${q.zw}: <b>G = ${q.G} µm</b>`,
    `c) ${Math.abs(m)} µm ist ${ok ? 'nicht grösser als' : 'grösser als'} ${q.G} µm: <b>${ok ? 'weiter benutzen' : 'nicht mehr benutzen'}</b>.${ok ? '' : ' Gerät kennzeichnen und zur Reparatur geben.'}`,
    `d) K = −A<sub>s</sub> = <b>${vz(-m)} µm</b>`,
  ]; },
});

// ---------- ma8: Messschraube steht nicht auf null (nur Text) ----------
type P8 = { i: number; o: number[][] };
/** [Nennmass, oberes, unteres Abmass, Anzeige geschlossen, Anzeige am Teil] in mm */
const F8: [number, number, number, number, number][] = [
  [12, 0, -0.05, 0.02, 12.01], [16, 0.03, -0.03, 0.02, 15.98], [20, -0.02, -0.07, -0.02, 19.92], [18, 0, -0.04, 0.03, 17.98], [10, 0.05, 0, -0.03, 10.03], [22, 0, -0.05, -0.02, 21.99],
];
export const w8 = (i: number) => {
  const [N, o, u, e, x] = F8[i], y = rd(x - e, 2), go = rd(N + o, 2), gu = rd(N + u, 2);
  const urteil = (v: number) => (v > go + 1e-9 ? 1 : v < gu - 1e-9 ? 2 : 0);
  return { N, o, u, e, x, y, go, gu, mit: urteil(y), ohne: urteil(x) };
};
const URTEIL = ['Gut, der Bolzen passt', 'Zu dick, Nacharbeit möglich', 'Zu dünn, Ausschuss'];
const a8 = task<P8>({
  id: 'ma8', karte: 'abweichung', stufe: 3, familie: 'waswaere', title: 'Die Messschraube steht nicht auf null',
  gen: erst<P8>({ i: 0, o: [[1, 2, 0, 3, 4], [2, 0, 1, 3, 4]] }, () => ({ i: pick([0, 1, 2, 3, 4, 5]), o: o5(2) })),
  text: (p) => { const w = w8(p.i); return `Du schliesst eine Bügelmessschraube (0–25 mm) mit der Ratsche ganz. Sie sollte 0,00 mm zeigen. Sie zeigt aber ${vz(w.e)} mm. Du hast keine Zeit zum Einstellen und misst trotzdem einen Bolzen ⌀${w.N} ${w.o ? vz(w.o) : '0'}/${w.u ? vz(w.u) : '0'}. Die Anzeige am Bolzen ist ${fx(w.x)} mm. Nimm an: Die Abweichung ist überall gleich.<br><b>Zeichne einen Zahlenstrahl</b> mit Mindestmass, Höchstmass, Anzeige und berichtigtem Wert.`; },
  asks: (p) => { const w = w8(p.i), ur = w.mit === w.ohne ? 0 : w.mit === 0 ? 1 : 2; return [
    mm('a) Höchstmass', w.go, 2), mm('b) Mindestmass', w.gu, 2), mm('c) Berichtigter Messwert', w.y, 2),
    wahl('d) Urteil mit dem berichtigten Wert', p.o[0], URTEIL[w.mit], URTEIL.map((t, j) => [t, `Vergleiche ${fx(w.y)} mm mit ${fx(w.gu)} mm und ${fx(w.go)} mm.`] as [string, string]).filter((_, j) => j !== w.mit)),
    wahl('e) Was wäre ohne Berichtigung passiert?', p.o[1], WAERE[ur], WAERE.map((t) => [t, `Ohne Berichtigung gilt ${fx(w.x)} mm: ${URTEIL[w.ohne]}. Mit Berichtigung: ${URTEIL[w.mit]}.`] as [string, string]).filter((_, j) => j !== ur)),
  ]; },
  fehler: (p) => { const w = w8(p.i); return [
    { ask: 2, v: rd(w.x + w.e, 2), msg: `Falsche Richtung. Geschlossen zeigt sie ${vz(w.e)} mm statt 0. Diesen Wert musst du abziehen.` },
    { ask: 2, v: w.x, msg: 'Das ist noch die Anzeige. Der Fehler am Nullpunkt steckt noch drin.' },
    { ask: 0, v: w.gu, msg: 'Vertauscht: Das Höchstmass gehört zum oberen Abmass.' },
    { ask: 1, v: w.go, msg: 'Vertauscht: Das Mindestmass gehört zum unteren Abmass.' },
  ]; },
  tipps: () => ['Geschlossen ist der richtige Wert 0. Die Anzeige sagt dir direkt die Messabweichung.', 'Zeigt sie zu viel, ist jeder Messwert zu gross. Zeigt sie zu wenig, ist jeder zu klein.', 'Richtiger Wert = Anzeige minus Abweichung. Minus mal minus gibt plus.'],
  loesung: (p) => { const w = w8(p.i), ur = w.mit === w.ohne ? 0 : w.mit === 0 ? 1 : 2; return [
    'Formel ohne Zahlen: y = x − A<sub>s</sub>',
    `a) ${eq(`${w.N} mm ${w.o < 0 ? '−' : '+'} ${fx(Math.abs(w.o))} mm = <b>${fx(w.go)} mm</b>`)} b) ${eq(`${w.N} mm ${w.u < 0 ? '−' : '+'} ${fx(Math.abs(w.u))} mm = <b>${fx(w.gu)} mm</b>`)}`,
    `c) ${eq(`${fx(w.x)} mm − (${vz(w.e)} mm) = <b>${fx(w.y)} mm</b>`)}`,
    `d) <b>${URTEIL[w.mit]}.</b>`,
    `e) Mit ${fx(w.x)} mm hättest du geurteilt: ${URTEIL[w.ohne]}. <b>${WAERE[ur]}.</b>`,
    'Merke: Vor dem Messen immer den Nullpunkt prüfen. Die Berichtigung ist nur eine Notlösung.',
  ]; },
  loesungsbild: (p) => { const w = w8(p.i); return strahl(w); },
});
const WAERE = ['Nichts, das Urteil wäre gleich', 'Ein gutes Teil wäre beanstandet', 'Ein schlechtes Teil ginge durch'];

// ---------- mn6: Achsmasse über Umwege messen (nur Text) ----------
type P6 = { w: number; d1: number; s: number; d2: number; A: number; o: number[][] };
const a6 = task<P6>({
  id: 'mn6', karte: 'schieber', stufe: 2, familie: 'kette', title: 'Bohrungsmitte messen: Da ist aber nichts!',
  gen: erst<P6>({ w: 15.04, d1: 10.02, s: 36.95, d2: 16.04, A: 50, o: [[1, 0, 2, 3, 4]] }, () => {
    const d1 = pick([8.02, 10.02, 12.04]), d2 = pick([14.02, 16.04, 20.02]), A = pick([45, 50, 60]);
    const ab = pick([-0.14, -0.06, -0.02, 0.04, 0.08, 0.16]);
    return { w: pick([12.02, 15.04, 17.96]), d1, d2, A, s: rd(A + ab - (d1 + d2) / 2, 2), o: o5() };
  }),
  text: (p) => `Eine Leiste hat zwei durchgehende Bohrungen nebeneinander. Du willst die Lage der Bohrungsmitten prüfen. In der Mitte ist aber Luft, dort kannst du den Messschieber nicht ansetzen. Darum misst du:<br>linke Kante bis zum nächsten Rand der ersten Bohrung: ${fx(p.w)} mm<br>⌀ der ersten Bohrung: ${fx(p.d1)} mm<br>Steg zwischen den Bohrungen (Rand zu Rand): ${fx(p.s)} mm<br>⌀ der zweiten Bohrung: ${fx(p.d2)} mm<br><b>Mach zuerst eine Skizze.</b> Auf der Zeichnung steht für den Achsabstand ${p.A} ±0,1.`,
  asks: (p) => { const A = rd(p.s + (p.d1 + p.d2) / 2, 2), gut = Math.abs(A - p.A) <= 0.1 + 1e-9; return [
    mm('a) Abstand linke Kante bis erste Bohrungsmitte', rd(p.w + p.d1 / 2, 2), 2),
    mm('b) Achsabstand der beiden Bohrungen', A, 2),
    mm('c) Kontrolle: Was misst du über beide Bohrungen, von ganz aussen bis ganz aussen?', rd(p.s + p.d1 + p.d2, 2), 2),
    wahl('d) Ist der Achsabstand in Ordnung?', p.o[0], gut ? 'Ja, er liegt in der Toleranz' : A > p.A ? 'Nein, er ist zu gross' : 'Nein, er ist zu klein',
      ['Ja, er liegt in der Toleranz', 'Nein, er ist zu gross', 'Nein, er ist zu klein'].filter((t) => t !== (gut ? 'Ja, er liegt in der Toleranz' : A > p.A ? 'Nein, er ist zu gross' : 'Nein, er ist zu klein')).map((t) => [t, `Erlaubt sind ${fx(p.A - 0.1)} bis ${fx(p.A + 0.1)} mm.`] as [string, string])),
  ]; },
  fehler: (p) => [
    { ask: 0, v: rd(p.w + p.d1, 2), msg: 'Bis zur Mitte fehlt nur der halbe ⌀.' },
    { ask: 0, v: rd(p.w - p.d1 / 2, 2), msg: 'Die Mitte liegt weiter von der Kante weg als der Rand. Also plus.' },
    { ask: 1, v: rd(p.s + p.d1 + p.d2, 2), msg: 'Das ist von ganz aussen bis ganz aussen. Zur Mitte zählt je nur der halbe ⌀.' },
    { ask: 1, v: rd(p.s + p.d1, 2), msg: 'Die Bohrungen sind verschieden gross. Nimm von jeder den halben ⌀.' },
    { ask: 2, v: rd(p.s + (p.d1 + p.d2) / 2, 2), msg: 'Das ist der Achsabstand. Bis ganz aussen kommen beide ganzen ⌀ dazu.' },
  ],
  tipps: () => ['Zeichne die Mittellinien ein. Dann siehst du, welche halben ⌀ fehlen.', 'Vom Rand bis zur Mitte ist es der halbe ⌀.', 'Achsabstand = Steg + halber erster ⌀ + halber zweiter ⌀.'],
  loesung: (p) => { const A = rd(p.s + (p.d1 + p.d2) / 2, 2); return [
    'Formel ohne Zahlen: A = s + d₁ : 2 + d₂ : 2',
    `a) ${eq(`${fx(p.w)} mm + ${fx(p.d1)} mm : 2 = <b>${fx(p.w + p.d1 / 2)} mm</b>`)}`,
    `b) ${eq(`${fx(p.s)} mm + ${fx(p.d1 / 2)} mm + ${fx(p.d2 / 2)} mm = <b>${fx(A)} mm</b>`)}`,
    `c) ${eq(`${fx(p.s)} mm + ${fx(p.d1)} mm + ${fx(p.d2)} mm = <b>${fx(p.s + p.d1 + p.d2)} mm</b>`)}`,
    `d) Erlaubt: ${fx(p.A - 0.1)} bis ${fx(p.A + 0.1)} mm. <b>${Math.abs(A - p.A) <= 0.1 + 1e-9 ? 'In Ordnung' : A > p.A ? 'Zu gross' : 'Zu klein'}.</b>`,
  ]; },
  loesungsbild: (p) => zweiBohrungen(p),
});

// ---------- ms8: Welle an drei Stellen gemessen (Tabelle) ----------
type P9 = { N: number; f: Form; links: boolean; ov: number[]; o: number[][] };
/** Lage unter dem Nennmass in 0,01 mm (links, Mitte, rechts) */
const LAGE: Record<Form, number[]> = { kegelig: [0, 3, 5], tonnenförmig: [5, 1, 5], sattelförmig: [1, 5, 1] };
export const w9 = (p: P9) => {
  const L = p.f === 'kegelig' && !p.links ? [...LAGE.kegelig].reverse() : LAGE[p.f];
  const a = L.map((x) => rd(p.N - x / 100, 2)), b = L.map((x, i) => rd(p.N - (x + p.ov[i]) / 100, 2)), alle = [...a, ...b];
  return { a, b, aus: alle.filter((x) => x < p.N - 0.05 - 1e-9).length, rund: Math.max(...p.ov) * 5, spanne: rd(Math.max(...alle) - Math.min(...alle), 2) };
};
const a9 = task<P9>({
  id: 'ms8', karte: 'schraube', stufe: 3, familie: 'begruenden', title: 'Welle an drei Stellen gemessen: Welche Form hat sie?',
  gen: erst<P9>({ N: 30, f: 'kegelig', links: true, ov: [1, 1, 2], o: [[2, 0, 1, 3, 4], [1, 2, 0, 3, 4]] }, () => ({ N: pick([20, 24, 25, 30, 35, 40]), f: pick(['kegelig', 'tonnenförmig', 'sattelförmig'] as const), links: pick([true, false]), ov: pick([[1, 1, 2], [2, 1, 1], [1, 2, 1], [1, 1, 3], [3, 1, 1]]), o: o5(2) })),
  text: (p) => { const w = w9(p); return `Eine geschliffene Welle ⌀${p.N} 0/−0,05 wird mit der Bügelmessschraube geprüft. An drei Stellen misst du je zweimal. Beim zweiten Mal drehst du die Welle um 90°.${tab(['Stelle', '0° in mm', '90° in mm'], ['links', 'Mitte', 'rechts'].map((n, i) => [n, fx(w.a[i]), fx(w.b[i])]))}<b>Skizziere die Welle stark übertrieben</b>, so wie die Zahlen sie beschreiben.`; },
  asks: (p) => { const w = w9(p); return [
    { k: 'a) Wie viele Messwerte liegen ausserhalb der Toleranz?', unit: 'Werte', v: w.aus, exakt: true, d: 0 },
    um('b) Grösste Rundheitsabweichung (halber Unterschied an einer Stelle)', w.rund),
    mm('c) Unterschied zwischen dem grössten und dem kleinsten Messwert', w.spanne, 2),
    wahl('d) Welche Form hat die Welle der Länge nach?', p.o[0], p.f, (['kegelig', 'tonnenförmig', 'sattelförmig'] as Form[]).filter((t) => t !== p.f).map((t) => [t, { kegelig: 'Kegelig heisst: von einem Ende zum anderen immer dünner.', tonnenförmig: 'Tonnenförmig heisst: in der Mitte am dicksten.', sattelförmig: 'Sattelförmig heisst: in der Mitte am dünnsten.' }[t]] as [string, string])),
    wahl('e) Reicht eine Messung in der Mitte, um diese Welle zu beurteilen?', p.o[1], 'Nein, Form und Rundheit bleiben unbekannt', [
      ['Ja, die Mitte zeigt den Durchschnitt der Welle', 'Schau die Tabelle an: Die Enden weichen von der Mitte ab.'],
      ['Ja, wenn die Messschraube genau genug ist', 'Auch die genauste Messschraube misst nur an der Stelle, wo du sie ansetzt.'],
      ['Nein, zuerst muss die Welle nachgeschliffen werden', 'Zuerst messen, dann entscheiden. Zu dünne Stellen rettet Schleifen nicht.'],
    ]),
  ]; },
  fehler: (p) => { const w = w9(p); return [
    { ask: 1, v: 2 * w.rund, msg: 'Das ist der ganze Unterschied der Durchmesser. Die Rundheitsabweichung ist die Hälfte.' },
    { ask: 1, v: rd(w.spanne * 500, 1), msg: 'Vergleiche nur die zwei Werte an der gleichen Stelle, nicht über die ganze Länge.' },
    { ask: 0, v: [...w.a, ...w.b].filter((x) => x <= p.N - 0.05 + 1e-9).length, msg: `Genau ${fx(p.N - 0.05)} mm ist noch gut.` },
  ].filter((e) => e.v !== [w.aus, w.rund][e.ask]); },
  tipps: (p) => [`Erlaubt sind ${fx(p.N - 0.05)} bis ${fx(p.N)} mm. Prüfe alle sechs Werte.`, 'Rundheit: Vergleiche nur 0° und 90° derselben Zeile. Den Unterschied durch 2 teilen.', 'Form: Lies eine Spalte von links nach rechts. Wird es dünner, oder ist die Mitte besonders?'],
  loesung: (p) => { const w = w9(p), i = p.ov.indexOf(Math.max(...p.ov)); return [
    'Formel ohne Zahlen: Rundheitsabweichung = (d<sub>max</sub> − d<sub>min</sub>) : 2 an einer Stelle',
    `a) Unter ${fx(p.N - 0.05)} mm ${w.aus === 1 ? 'liegt <b>1 Wert</b>' : `liegen <b>${w.aus} Werte</b>`}. Diese Welle ist Ausschuss.`,
    `b) Grösster Unterschied ${['links', 'in der Mitte', 'rechts'][i]}: ${eq(`(${fx(w.a[i])} mm − ${fx(w.b[i])} mm) : 2 = ${fx(w.rund / 1000, 3)} mm = <b>${w.rund} µm</b>`)}`,
    `c) ${eq(`${fx(Math.max(...w.a, ...w.b))} mm − ${fx(Math.min(...w.a, ...w.b))} mm = <b>${fx(w.spanne)} mm</b>`)}`,
    `d) <b>${p.f}</b>. ${{ kegelig: 'Der ⌀ nimmt von einem Ende zum anderen ab.', tonnenförmig: 'Die Mitte ist dicker als beide Enden.', sattelförmig: 'Die Mitte ist dünner als beide Enden.' }[p.f]}`,
    'e) <b>Nein.</b> Eine Welle misst man an mehreren Stellen und in zwei Richtungen.',
  ]; },
  loesungsbild: (p) => wellenForm(p.f, p.links),
});

export const ABWECHSLUNG: Task[] = [a7, a8, a6, a9];
