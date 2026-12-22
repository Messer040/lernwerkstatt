// Abwechslung Runde 2 (22.12.2026): Spannstift und Zylinderstift aus dem Text, gemessene Ringnuten gegen die Tabelle.
// Werte: Spannstifte und Zylinderstifte TB S. 249, Sicherungsringe TB S. 279 (Tabelle des Kapitels), Grundtoleranzen IT TB S. 105 (Seitenbilder geprüft).
import { task, type Task } from '../../../core/types';
import { eq } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../gps-grundsaetze/aufgaben';
import { mm } from '../passungen/aufgaben';
import { DIN471 } from './tabellen';
import { spannstift, stiftBild } from './bilder-abwechslung';

const o5 = (n = 1) => [...Array(n)].map(() => mische(5));
const tab = (kopf: string[], zeilen: string[][]) =>
  `<table class="tabelle"><tr>${kopf.map((k) => `<th>${k}</th>`).join('')}</tr>${zeilen.map((z) => `<tr>${z.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
const f2 = (x: number) => x.toFixed(2).replace('.', ',');
const rd = (x: number, d = 2) => +x.toFixed(d);
const wert = (k: string, v: number, d = 1) => ({ k, unit: 'mm', v, exakt: true, d });

// ---------- nt20: Spannstift ist dicker als sein Loch (nur Text, Tabellenbuch) ----------
type P20 = { i: number; o: number[][] };
/** [Nenn-⌀ d₁, d₁ max., Wanddicke s ISO 8752 (schwer), s ISO 13337 (leicht)], TB S. 249. */
const F20: [number, number, number, number][] = [[8, 8.8, 1.5, 0.75], [4, 4.6, 0.8, 0.5], [5, 5.6, 1, 0.5], [6, 6.7, 1.2, 0.75], [10, 10.8, 2, 1]];
const a20 = task<P20>({
  id: 'nt20', karte: 'elemente', stufe: 2, familie: 'begruenden', title: 'Spannstift: Welches Loch bohrst du?',
  gen: erst<P20>({ i: 0, o: [[1, 2, 0, 3, 4], [2, 0, 1, 3, 4]] }, () => ({ i: pick([0, 1, 2, 3, 4]), o: o5(2) })),
  text: (p) => `Ein Hebel wird mit einem geschlitzten Spannstift auf einer Welle gesichert. Nenn-⌀ ${F20[p.i][0]} mm, schwere Ausführung. Vor dem Einbau misst du den Stift mit dem Messschieber und wunderst dich: Er ist dicker als ${F20[p.i][0]} mm.<br><b>Skizziere den Stift von der Stirnseite</b>: einmal frei, einmal im Loch.<br>Hol die Masse im Tabellenbuch, Stichwort «Spannstifte (Spannhülsen)».`,
  asks: (p) => { const [d, m, s] = F20[p.i]; return [
    wert('a) Grösster ⌀ im freien Zustand (d₁ max.)', m), wert('b) ⌀ der Aufnahmebohrung (Nennmass)', d),
    wert('c) Um wie viel wird der Stift höchstens zusammengedrückt?', rd(m - d)), wert('d) Wanddicke s, schwere Ausführung', s),
    wahl('e) Warum ist der Stift dicker als das Loch?', p.o[0], 'Er federt und spannt sich im Loch fest', [
      ['Er schmilzt beim Einschlagen am Rand fest', 'Beim Einschlagen schmilzt nichts. Der Stift ist aus Federstahl und bleibt elastisch.'],
      ['Er wird nach dem Einbau noch geschliffen', 'Er wird fertig gekauft und nur eingeschlagen.'],
      ['Er weitet das Loch auf sein Mass auf', 'Das Loch bleibt. Der Schlitz gibt nach, der Stift wird enger.'],
    ]),
    wahl('f) Welche Bedingung gilt nach dem Einbau für den Schlitz?', p.o[1], 'Er darf nicht ganz geschlossen sein', [
      ['Er muss ganz geschlossen sein', 'Ganz geschlossen kann der Stift nicht mehr federn. Er wäre fast wie ein voller Stift.'],
      ['Er muss breiter sein als vorher', 'Der Stift wird zusammengedrückt. Der Schlitz wird schmaler.'],
      ['Er darf nicht mehr sichtbar sein', 'Der Schlitz bleibt sichtbar. Er wird nur schmaler.'],
    ]),
  ]; },
  fehler: (p) => { const [d, m, s, sl] = F20[p.i]; return [
    { ask: 0, v: d, msg: 'Das ist der Nenn-⌀. Die Zeile darunter heisst «d₁ max.».' },
    { ask: 1, v: m, msg: 'Dann sitzt der Stift lose. Die Bohrung hat genau den Nenn-⌀.' },
    { ask: 3, v: sl, msg: 'Das ist die leichte Ausführung. Gefragt ist die schwere.' },
    { ask: 3, v: 2 * s, msg: 'Die Tabelle gibt die einfache Wanddicke an.' },
  ]; },
  tipps: () => ['Ein Spannstift ist eine geschlitzte Hülse aus Federstahl.', 'Im Tabellenbuch: Spalte mit dem Nenn-⌀, dann Zeile d₁ max. und Zeile s. Es gibt zwei Ausführungen.', 'Unter «Anwendung» steht, wie gross die Aufnahmebohrung sein muss.'],
  loesung: (p) => { const [d, m, s] = F20[p.i]; return [
    'Formel ohne Zahlen: Zusammendrücken = d₁ max. − Nenn-⌀',
    `a) <b>d₁ max. = ${fmt(m)} mm</b>. b) Bohrung = Nenn-⌀: <b>⌀${d} H12</b>.`,
    `c) ${eq(`${fmt(m)} mm − ${d} mm = <b>${fmt(m - d)} mm</b>`)}`,
    `d) <b>s = ${fmt(s)} mm</b>`,
    'e) Der Schlitz lässt den Stift <b>federn</b>. Er drückt von innen gegen das Loch und hält ohne Sicherung.',
    'f) Der Schlitz darf auch in der kleinsten Bohrung <b>nicht ganz geschlossen</b> sein. Vorteil: Ein gebohrtes Loch genügt, Reiben ist nicht nötig.',
  ]; },
  loesungsbild: (p) => { const [d, m, s] = F20[p.i]; return spannstift({ d, max: m, s }); },
});

// ---------- nt21: Länge des Zylinderstifts (nur Text, Tabellenbuch) ----------
type P21 = { i: number; o: number[][] };
/** [d, Deckeldicke, Lochtiefe in der Platte, Luft] */
const F21: [number, number, number, number][] = [[8, 12, 22, 2], [10, 15, 26, 3], [6, 10, 19, 2], [12, 20, 32, 3], [8, 14, 20, 2]];
const NENN = [12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 35, 40, 45, 50, 55, 60];
export const w21 = (i: number) => { const [d, h, t, luft] = F21[i], max = h + t - luft; return { d, h, t, luft, max, l: Math.max(...NENN.filter((n) => n <= max)) }; };
const a21 = task<P21>({
  id: 'nt21', karte: 'elemente', stufe: 2, familie: 'kette', title: 'Zylinderstift: Wie lang darf er sein?',
  gen: erst<P21>({ i: 1, o: [[1, 0, 2, 3, 4]] }, () => ({ i: pick([0, 1, 2, 3, 4]), o: o5() })),
  text: (p) => { const w = w21(p.i); return `Ein Deckel ist ${w.h} mm dick. Er wird mit einem Zylinderstift ⌀${w.d} m6 aus Stahl (ungehärtet) auf einer Grundplatte fixiert. Das Loch geht ganz durch den Deckel und dann noch ${w.t} mm tief in die Platte (ohne Bohrspitze gemessen). Der Stift schliesst oben bündig mit dem Deckel ab. Unten müssen mindestens ${w.luft} mm Luft bleiben.<br><b>Mach zuerst eine Skizze im Schnitt.</b> Die lieferbaren Nennlängen stehen im Tabellenbuch, Stichwort «Zylinderstifte». Nimm den längsten Stift, der passt.`; },
  asks: (p) => { const w = w21(p.i); return [
    { k: 'a) Grösste mögliche Stiftlänge', unit: 'mm', v: w.max, exakt: true, d: 0 },
    { k: 'b) Gewählte Nennlänge l', unit: 'mm', v: w.l, exakt: true, d: 0 },
    { k: 'c) So tief steckt der Stift in der Platte', unit: 'mm', v: w.l - w.h, exakt: true, d: 0 },
    wahl('d) Welche Angabe kommt in die Stückliste?', p.o[0], `Zylinderstift ISO 2338 – ${w.d} m6 × ${w.l} – St`, [
      [`Zylinderstift ISO 2338 – ${w.l} m6 × ${w.d} – St`, 'Zuerst kommt der ⌀ mit der Toleranzklasse, dann die Länge.'],
      [`Zylinderstift ISO 2338 – ${w.d} H7 × ${w.l} – St`, 'H7 ist die Bohrung. Der Stift hat eine Klasse mit Kleinbuchstaben.'],
      [`Zylinderstift ISO 2338 – ${w.d} m6 × ${w.h + w.t} – St`, `${w.h + w.t} mm sind Deckel und Lochtiefe zusammen. Dann bleibt keine Luft.`],
    ]),
  ]; },
  fehler: (p) => { const w = w21(p.i), hoch = NENN.find((n) => n > w.max)!; return [
    { ask: 0, v: w.h + w.t, msg: `Unten müssen noch ${w.luft} mm Luft bleiben.` },
    { ask: 0, v: w.t - w.luft, msg: 'Der Stift steckt auch noch im Deckel.' },
    { ask: 1, v: hoch, msg: 'Aufgerundet stösst der Stift unten an oder steht oben vor. Hier muss man abrunden.' },
    { ask: 1, v: w.max, msg: 'Diese Länge gibt es nicht als Nennlänge. Nimm die nächstkleinere aus der Tabelle.' },
    { ask: 2, v: w.l, msg: 'Das ist die ganze Stiftlänge. Zieh die Dicke des Deckels ab.' },
  ].filter((e) => e.v !== [w.max, w.l, w.l - w.h][e.ask]); },
  tipps: () => ['Zeichne Deckel, Platte und Loch. Trage von oben nach unten alle Masse ein.', 'Platz für den Stift = Deckel + Lochtiefe − Luft.', 'Nennlängen gibt es nur in Stufen. Nimm die grösste Stufe, die noch passt.'],
  loesung: (p) => { const w = w21(p.i); return [
    'Formel ohne Zahlen: l<sub>max</sub> = Deckeldicke + Lochtiefe − Luft',
    `a) ${eq(`${w.h} mm + ${w.t} mm − ${w.luft} mm = <b>${w.max} mm</b>`)}`,
    `b) Nächste Nennlänge nach unten: <b>${w.l} mm</b>`,
    `c) ${eq(`${w.l} mm − ${w.h} mm = <b>${w.l - w.h} mm</b>`)}`,
    `d) <b>Zylinderstift ISO 2338 – ${w.d} m6 × ${w.l} – St</b>: ⌀ mit Toleranzklasse, Länge, Werkstoff Stahl.`,
    'Ohne Luft unten würde der Stift anstehen, bevor er oben bündig ist.',
  ]; },
  loesungsbild: (p) => stiftBild(w21(p.i)),
});

// ---------- nt22: Gemessene Ringnuten (Tabelle, Tabellenbuch) ----------
type P22 = { d1: number; r: [number, number][]; o: number[][] };
/** IT12 zu d₂ und IT13 zu m in mm (TB S. 105): d₂ 18…30: 0,21; 30…50: 0,25; 50…80: 0,3; m bis 3: 0,14. */
export const it12 = (d: number) => (d <= 30 ? 0.21 : d <= 50 ? 0.25 : 0.3);
/** [Abweichung d₂ in Teilen von IT12 (−1 = Mindestmass), Abweichung m in mm] */
const R22: [number, number][] = [[-0.4, 0.05], [-1.3, 0.08], [-0.6, 0.2], [-1, 0.14], [-0.2, -0.04], [0, 0.1]];
const RING = (d: number) => DIN471.find((r) => r.d1 === d)!;
export const w22 = (p: P22) => {
  const r = RING(p.d1), T = it12(r.d2), z = p.r.map(([a, m]) => [rd(r.d2 + a * T), rd(r.m + m)] as [number, number]);
  const ok2 = (x: number) => x <= r.d2 + 1e-9 && x >= r.d2 - T - 1e-9, okm = (x: number) => x >= r.m - 1e-9 && x <= r.m + 0.14 + 1e-9;
  return { r, T, z, gut: z.filter(([x, m]) => ok2(x) && okm(m)).length, ok2, okm, eng: z.findIndex(([, m]) => m < r.m - 1e-9) };
};
const a22 = task<P22>({
  id: 'nt22', karte: 'ringe', stufe: 3, familie: 'fehler', title: 'Sechs Ringnuten gemessen: Welche sind gut?',
  gen: erst<P22>({ d1: 40, r: R22, o: [[1, 0, 2, 3, 4]] }, () => ({ d1: pick([30, 40, 45, 50, 60]), r: mischen(R22), o: o5() })),
  text: (p) => { const w = w22(p); return `Sechs Wellen ⌀${p.d1} mm haben eine Nut für einen Sicherungsring (für Wellen, Regelausführung). Gemessen sind der Nut-⌀ d₂ und die Nutbreite m, in mm.${tab(['Welle', 'd₂', 'm'], w.z.map(([a, m], i) => [String(i + 1), f2(a), f2(m)]))}Die Sollwerte stehen nicht hier. Hol im Tabellenbuch d₂ und m mit ihren Toleranzklassen («Sicherungsringe») und dazu die Grundtoleranzen («ISO-Toleranzgrade»: IT12 für d₂, IT13 für m).`; },
  asks: (p) => { const w = w22(p); return [
    wert('a) Nennmass d₂ der Nut', w.r.d2),
    mm('b) Kleinstes erlaubtes d₂ (Klasse h12)', rd(w.r.d2 - w.T), 2),
    mm('c) Grösste erlaubte Nutbreite m (Klasse H13)', rd(w.r.m + 0.14), 2),
    { k: 'd) Wie viele Wellen sind gut?', unit: 'Wellen', v: w.gut, exakt: true, d: 0 },
    wahl(`e) Bei Welle ${w.eng + 1} ist m zu klein. Was heisst das?`, p.o[0], 'Die Nut ist zu schmal, Nacharbeit ist möglich', [
      ['Die Nut ist zu breit, die Welle ist Ausschuss', 'm ist kleiner als das Mindestmass. Die Nut ist also zu schmal.'],
      ['Die Nut ist zu tief, die Welle ist Ausschuss', 'Die Tiefe steckt in d₂, nicht in m.'],
      ['Die Nut ist zu flach, Nacharbeit ist möglich', 'Die Tiefe steckt in d₂, nicht in m.'],
    ]),
  ]; },
  fehler: (p) => { const w = w22(p); return [
    { ask: 0, v: w.r.d3, msg: 'Das ist d₃, der ⌀ des Rings. Der Nut-⌀ heisst d₂.' },
    { ask: 1, v: rd(w.r.d2 + w.T), msg: 'Bei h liegt die Toleranz unter dem Nennmass: oberes Abmass 0.' },
    { ask: 1, v: rd(w.r.d2 - w.T / 2), msg: 'Bei h liegt die ganze Toleranz unter dem Nennmass, nicht nur die Hälfte.' },
    { ask: 2, v: rd(w.r.m - 0.14), msg: 'Bei H liegt die Toleranz über dem Nennmass: unteres Abmass 0.' },
    { ask: 2, v: rd(w.r.s + 0.14), msg: 'Das ist die Ringdicke s mit der Toleranz. Die Nutbreite heisst m.' },
    { ask: 3, v: w.gut - 1, msg: 'Genau auf der Grenze ist noch gut.' },
    { ask: 3, v: w.z.filter(([a]) => w.ok2(a)).length, msg: 'Du hast nur d₂ geprüft. Auch m muss stimmen.' },
  ]; },
  tipps: (p) => { const w = w22(p); return ['h bei einer Welle: oberes Abmass 0, unteres Abmass minus IT. H bei einer Nut: unteres Abmass 0, oberes plus IT.', `IT12 suchst du in der Zeile mit ${fmt(w.r.d2)} mm, IT13 in der Zeile mit ${fmt(w.r.m)} mm.`, 'Prüfe zuerst alle d₂, dann alle m. Gut ist nur, wo beide stimmen.']; },
  loesung: (p) => { const w = w22(p), nr = w.z.map(([a, m], i) => (w.ok2(a) && w.okm(m) ? i + 1 : 0)).filter(Boolean).join(', '); return [
    'Formel ohne Zahlen: d<sub>2 min</sub> = d₂ − IT12, m<sub>max</sub> = m + IT13',
    `a) Wellen-⌀ ${p.d1}: <b>d₂ = ${fmt(w.r.d2)} mm</b> h12, m = ${fmt(w.r.m)} mm H13.`,
    `b) ${eq(`${fmt(w.r.d2)} mm − ${fmt(w.T)} mm = <b>${f2(w.r.d2 - w.T)} mm</b>`)}`,
    `c) ${eq(`${fmt(w.r.m)} mm + 0,14 mm = <b>${f2(w.r.m + 0.14)} mm</b>`)}`,
    `d) Gut sind die Wellen ${nr}: <b>${w.gut} Stück</b>.`,
    `e) Welle ${w.eng + 1}: Die Nut ist <b>zu schmal</b>. Es ist noch Werkstoff da, man kann sie nachdrehen.`,
  ]; },
});

export const ABWECHSLUNG: Task[] = [a20, a21, a22];
