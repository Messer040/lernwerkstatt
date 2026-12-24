// Bild-Erklärung «Abwechslung» (w39–w43): Welle skizzieren, Seilrolle umgebaut, Messwerte, Ringnut, dickere Welle.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, el, gross, kraft, line, massH, massV, mittellinie, txt } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import type { ChoiceAsk } from '../../../core/types';
import { fmt, parseZahl } from '../../../core/zahl';
import { tafel } from '../getriebearten/erklaerung-bilder';
import { balken } from '../uebersetzung/erklaerung-bilder';
import { ABWECHSLUNG, TB_NUT } from './abwechslung';
import * as B from './bilder';
import * as A from './bilder-abwechslung';
import { baum, faser, feld, nutOrt, torsion, verlauf } from './erklaerung-bilder';

const PI = Math.PI, res = { resultat: true }, GELB = '#e0a800', M20 = { 'font-size': 20, 'text-anchor': 'middle' };
const ge = (x: number, d?: number) => (Math.abs(x - parseZahl(fmt(x, d))) < 1e-9 ? '=' : '≈');
/** Richtige Antwort der k-ten Frage im Wortlaut. */
const R = (id: string, p: unknown, k: number) => { const a = ABWECHSLUNG.find((t) => t.id === id)!.asks(p)[k] as ChoiceAsk; return `<b>«${a.opts[a.a].replace(/\.$/, '')}»</b>`; };

// ---------- w39: gleiche Wellen wie in abwechslung.ts ----------
const WELLEN: [number, number, string][][] = [
  [[30, 40, 'Lagersitz'], [40, 60, 'Sitz für ein Zahnrad'], [50, 15, 'Bund'], [35, 45, 'Lagersitz'], [25, 50, 'Wellenende mit Riemenscheibe']],
  [[25, 30, 'Lagersitz'], [45, 80, 'dicker Teil'], [35, 35, 'Lagersitz'], [28, 55, 'Wellenende mit Kupplung']],
  [[20, 25, 'Lagersitz'], [30, 45, 'Sitz für ein Zahnrad'], [42, 20, 'Bund'], [50, 80, 'dicker Teil'], [40, 40, 'Lagersitz'], [28, 60, 'Wellenende mit Kupplung']],
  [[35, 30, 'Lagersitz'], [48, 20, 'Bund'], [42, 70, 'Sitz für ein Zahnrad'], [35, 35, 'Lagersitz'], [30, 65, 'Wellenende mit Kettenrad']],
];
/** Welle in der Ansicht, die ersten bis Abschnitte. An jedem Absatz eine Volllinie über den ganzen grösseren Durchmesser. */
const ansicht = (w: [number, number, string][], o: { bis?: number; kanten?: boolean; laengen?: boolean; kante?: number; sitz?: number[] } = {}): Bild => () => {
  const s = blatt(o.laengen ? 260 : 232, 'Abgesetzte Welle in der Ansicht'), k = 540 / w.reduce((a, t) => a + t[1], 0), cy = 112, n = o.bis ?? w.length, xs = [50];
  w.forEach((t) => xs.push(xs[xs.length - 1] + t[1] * k));
  const r = (i: number) => w[i][0] * 1.7, t = w.slice(0, n);
  const oben = t.flatMap((_, i) => [[xs[i], cy - r(i)], [xs[i + 1], cy - r(i)]]), unten = t.flatMap((_, i) => [[xs[i], cy + r(i)], [xs[i + 1], cy + r(i)]]).reverse();
  s.append(el('polygon', { points: [...oben, ...unten].map((q) => q.map((c) => c.toFixed(1)).join(',')).join(' '), fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  for (const i of o.sitz ?? []) s.append(el('rect', { x: xs[i], y: cy - r(i), width: xs[i + 1] - xs[i], height: 2 * r(i), fill: '#ffe27a', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  for (let i = 1; i < n; i++) { const g = Math.max(r(i - 1), r(i)); line(s, xs[i], cy - g, xs[i], cy + g, { stroke: o.kanten || o.kante === i ? GELB : C.STAHLRAND, 'stroke-width': o.kanten || o.kante === i ? 6 : 2 }); }
  mittellinie(s, 26, cy, 614, cy);
  if (o.kanten) for (let i = 1; i < n; i++) txt(s, xs[i], 216, String(i), { ...M20, 'font-weight': 700 });
  if (o.laengen) { t.forEach((q, i) => massH(s, xs[i], xs[i + 1], 232, String(q[1]), cy + r(i))); }
  if (o.kante) { const g = Math.max(w[o.kante - 1][0], w[o.kante][0]) * 1.7; massV(s, cy - g, cy + g, xs[o.kante] < 320 ? 620 : 34, `⌀${fmt(g / 1.7)}`, xs[o.kante]); }
  return gross(s, 20);
};
/** Schulter: links von der Stirnseite als Ringfläche, rechts von der Seite als Linie. */
const schulter = (d1: number, d2: number): Bild => () => {
  const s = blatt(250, 'Eine Schulter von der Stirnseite und von der Seite'), g = 92, k = Math.max(46, (g * Math.min(d1, d2)) / Math.max(d1, d2)), cy = 112, li = d1 > d2;
  s.append(el('circle', { cx: 130, cy, r: g, fill: '#ffe27a', stroke: C.STAHLRAND, 'stroke-width': 2 }), el('circle', { cx: 130, cy, r: k, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  mittellinie(s, 26, cy, 234, cy); mittellinie(s, 130, 8, 130, 216);
  const a = li ? g : k, b = li ? k : g;
  s.append(el('polygon', { points: `330,${cy - a} 460,${cy - a} 460,${cy - b} 590,${cy - b} 590,${cy + b} 460,${cy + b} 460,${cy + a} 330,${cy + a}`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  line(s, 460, cy - g, 460, cy + g, { stroke: GELB, 'stroke-width': 6 }); mittellinie(s, 312, cy, 608, cy);
  txt(s, 130, 242, 'Stirnseite: Ring', M20); txt(s, 460, 242, 'Seite: eine Linie', M20);
  return s;
};

// ---------- w40 ----------
/** Achse als Balken auf zwei Stützen. mb = Biegemoment darunter. */
const stuetz = (o: { F?: string; halb?: string; L?: string; hebel?: string; mb?: string }): Bild => () => {
  const s = blatt(o.mb ? 330 : 220, 'Achse als Balken auf zwei Stützen'), y = 96, a = 110, b = 530, c = 320;
  s.append(el('rect', { x: a - 30, y: y - 9, width: b - a + 60, height: 18, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  if (o.F) kraft(s, c, 16, c, y - 10, o.F, c + 12, 36, { 'font-size': 20 });
  if (o.halb) for (const x of [a, b]) kraft(s, x, y + 82, x, y + 11, o.halb, x + 12, y + 66, { 'font-size': 20 });
  else for (const x of [a, b]) s.append(el('polygon', { points: `${x},${y + 10} ${x - 18},${y + 44} ${x + 18},${y + 44}`, fill: C.GESTELL, stroke: C.INK, 'stroke-width': 1.6 }));
  if (o.L) massH(s, a, b, y + 104, o.L, y + 12);
  if (o.hebel) { line(s, a, y, c, y, { stroke: GELB, 'stroke-width': 6 }); txt(s, (a + c) / 2, y - 18, o.hebel, { ...M20, fill: C.L, 'font-weight': 600 }); }
  if (o.mb) { s.append(el('polygon', { points: `${a},228 ${c},300 ${b},228`, fill: 'rgba(46,125,79,.18)', stroke: C.M, 'stroke-width': 2.5 })); txt(s, c, 256, o.mb, { ...M20, fill: C.M, 'font-weight': 600 }); txt(s, a - 14, 262, 'M_b', { ...M20, fill: C.M, 'font-weight': 600 }); }
  return gross(s, 20);
};

// ---------- w41 ----------
const FALL = ['', 'immer gleich', '0 bis +F', '+F bis −F'];
const WERT = (k: number): number[] => (k === 1 ? Array(9).fill(1) : k === 2 ? [0, 0.5, 1, 0.5, 0, 0.5, 1, 0.5, 0] : [0, 1, 0, -1, 0, 1, 0, -1, 0]);
/** Neun Messpunkte eines Teils über der Zeit, dazu ein ganzes Lastspiel. */
const messung = (k: number, dt: number, T?: string): Bild => () => {
  const s = blatt(300, 'Messpunkte über der Zeit'), x = (i: number) => 80 + i * 60, y0 = k === 2 ? 210 : 140, y = (q: number) => y0 - q * (k === 2 ? 140 : 80);
  line(s, 80, 40, 80, 236, { stroke: C.INK }); line(s, 80, y0, 600, y0, { stroke: C.INK });
  s.append(el('polyline', { points: WERT(k).map((q, i) => `${x(i)},${y(q).toFixed(1)}`).join(' '), fill: 'none', stroke: C.F, 'stroke-width': 2.4 }));
  WERT(k).forEach((q, i) => s.append(el('circle', { cx: x(i), cy: y(q), r: 6, fill: T && i <= 4 ? '#ffd21f' : '#fff', stroke: C.F, 'stroke-width': 2.4 })));
  txt(s, 66, 48, 'F', { 'font-size': 20, fill: C.F, 'text-anchor': 'end', 'font-weight': 600 }); txt(s, 612, y0 + 7, 't', { 'font-size': 20 });
  if (T) massH(s, x(0), x(4), 272, T, y0); else massH(s, x(0), x(1), 272, `${fmt(dt, 2)} s`, y0);
  return gross(s, 20);
};

// ---------- w42 ----------
const Wp = (d: number) => (PI * d ** 3) / 16 / 1000;

export const ABWECHSLUNG_SCHRITTE: SchrittMap = {
  w39: (p: { i: number; j: number }) => {
    const w = WELLEN[p.i], n = w.length, L = w.reduce((a, t) => a + t[1], 0), [d1] = w[p.j - 1], [d2] = w[p.j], g = Math.max(d1, d2), sitz = w[n - 2];
    return E([
      [gegGes(`${n} Abschnitte mit Durchmesser und Länge in mm`, `a) ganze Länge, b) Anzahl Volllinien zwischen den Stirnflächen, c) Länge der Linie am Übergang ⌀${d1} zu ⌀${d2}, d) Name des Zapfens rechts`), tafel([['Nr.', '⌀', 'Länge', 'wozu'], ...w.map(([d, len, t], i) => [String(i + 1), String(d), String(len), t])], [60, 90, 100, 340])],
      [`Beginne mit der Mittellinie. Trag jeden Durchmesser halb nach oben und halb nach unten ab. Bei ⌀${w[0][0]} sind das je ${fmt(w[0][0] / 2)} mm. Dann der nächste Abschnitt.`, ansicht(w, { bis: 2 })],
      [`a) Reihe alle Abschnitte aneinander: ${eq(`L = ${w.map((t) => t[1]).join(' + ')} = ${l(`${L} mm`)}`)}.`, mitZeilen(ansicht(w, { laengen: true }), [`L = ${L} mm`], res)],
      ['Wo der Durchmesser ändert, entsteht eine Schulter. Von der Stirnseite ist sie ein Ring. Von der Seite siehst du diesen Ring als gerade Linie, quer durch die ganze Welle.', schulter(d1, d2)],
      [`b) Zähle die Übergänge: Zwischen ${n} Abschnitten liegen ${eq(`${n} − 1 = ${n - 1}`)}. Jede Kante ist eine einzige Linie, von oben bis unten. Die zwei Stirnflächen gehören zum Umriss.`, ansicht(w, { kanten: true })],
      [`c) Der Ring reicht bis zum grösseren Durchmesser. Bei ⌀${d1} und ⌀${d2} ist das ⌀${g}. Im Massstab 1:1 ist die Linie also ${l(`${g} mm`)} lang.`, ansicht(w, { kante: p.j })],
      [`d) Rechts vom Lagersitz ⌀${sitz[0]} geht die Welle weiter. Der Zapfen sitzt also nicht am Ende. Er heisst ${R('w39', p, 3)}. Ein Stirnzapfen ist nur der Lagersitz ganz links.`, ansicht(w, { sitz: [n - 2] })],
      [`Kontrolle deiner Skizze: Zähle alle senkrechten Linien, auch die zwei Stirnflächen. Es müssen ${eq(`${n - 1} + 2 = ${n + 1}`)} sein. Und oben muss alles gleich hoch sein wie unten.`, () => A.stufenwelle(w.map(([d, len]) => [d, len]))],
    ], { falle: 'Nur den Umriss zeichnen. Ohne Kanten an den Absätzen ist die Ansicht falsch.' });
  },

  w40: (p: { F: number; L: number }) => {
    const F = `${p.F} kN`, H = `${fmt(p.F / 2, 1)} kN`, Mb = (p.F * p.L) / 4, S: Bild = () => A.seilrolle({ F: `F = ${F}`, l: `L = ${p.L}` });
    return E([
      [gegGes(`${f(`F = ${F}`)} in der Mitte, ${l(`L = ${p.L} mm`)}, zuerst Achse fest und Rolle drehbar, nachher Achse drehend`, 'a) Name des Bauteils, b) M_b max, c) Belastungsfall vorher, d) Belastungsfall nachher'), stuetz({ L: `L = ${p.L}` })],
      [`a) Zwei Fragen. Leitet das Teil ein Drehmoment weiter? Nein, es trägt nur die Rolle. Dreht es mit? Nein, es ist festgeschraubt. Also: ${R('w40', p, 0)}.`, baum({ weg: 'fest' })],
      [`b) Die Kraft sitzt genau in der Mitte. Jeder Bock trägt die Hälfte: ${eq(`${F} : 2 = ${f(H)}`)}.`, stuetz({ F, halb: H })],
      [`Vom Bock bis zur Mitte ist der Hebelarm ${eq(`${p.L} mm : 2 = ${l(`${fmt(p.L / 2)} mm`)}`)}. In der Mitte ist das Biegemoment am grössten: Dort ist der Weg bis zum nächsten Bock am längsten.`, stuetz({ halb: H, hebel: `${fmt(p.L / 2)} mm` })],
      [`Einheiten: ${eq(`${H} = ${fmt(p.F * 500)} N`)} und ${eq(`${fmt(p.L / 2)} mm = ${fmt(p.L / 2000, 2)} m`)}. ${eq(`M_b = ${fmt(p.F * 500)} N · ${fmt(p.L / 2000, 2)} m = ${m(`${fmt(Mb, 0)} N·m`)}`)}.`, mitZeilen(stuetz({ F, halb: H, mb: 'grösster Wert' }), [`M_b = ${fmt(p.F * 500)} N · ${fmt(p.L / 2000, 2)} m = ${fmt(Mb, 0)} N·m`], res)],
      [`c) Das Seil zieht immer gleich, und die Achse steht still. An jeder Stelle bleibt die Spannung gleich: ${R('w40', p, 2)}. Schwellend wäre es, wenn das Seil immer wieder ganz entlastet würde.`, verlauf(1, 'max')],
      ['d) Nach dem Umbau dreht die Achse. Verfolge einen Punkt am Rand. Unten wird er gezogen. Nach einer halben Umdrehung ist er oben und wird gedrückt.', faser(1)],
      [`Bei jeder Umdrehung wechselt er zwischen Zug und Druck, obwohl die Kraft gleich bleibt: ${R('w40', p, 3)}. Diesen Fall hält der Werkstoff am schlechtesten aus.`, faser(2)],
      [`Kontrolle zu b) mit der ganzen Kraft: ${eq(`F · L : 4 = ${fmt(p.F * 1000)} N · ${fmt(p.L / 1000, 2)} m : 4 = ${fmt(Mb, 0)} N·m`)}. Gleich gross wie vorher. Der Umbau ändert nur den Belastungsfall, nicht das Moment.`, S],
    ], { falle: 'Nur auf die Kraft schauen. Für den Belastungsfall zählt, was der Werkstoff an einer Stelle erlebt.' });
  },

  w41: (p: { r: (1 | 2 | 3)[]; F: number; dt: number; h: number }) => {
    const T = 4 * p.dt, N = +((p.h * 3600) / T).toFixed(6), k2 = p.r.indexOf(2), k3 = p.r.indexOf(3), k1 = p.r.indexOf(1), D: Bild = () => B.dreiLastfaelle(p.r), sp = (i: number): [number, number, number, number] => [14 + i * 210, 16, 200, 188];
    const w = (q: number) => (q > 0 ? `+${fmt(q)}` : q < 0 ? `−${fmt(-q)}` : '0');
    const tab = (g: number[] = []): Bild => tafel([['t in s', 'A in N', 'B in N', 'C in N'], ...[0, 1, 2, 3, 4, 5].map((i) => [fmt(i * p.dt, 2), ...p.r.map((k) => w(WERT(k)[i] * p.F))])], [130, 130, 130, 130], g);
    const was = (i: number) => ({ 1: `Alle Werte sind gleich: +${fmt(p.F)} N. Die Kurve läuft waagrecht.`, 2: `Die Werte gehen von 0 bis +${fmt(p.F)} N und zurück. Ein Minus kommt nie vor.`, 3: `Die Werte gehen auf +${fmt(p.F)} N und auf −${fmt(p.F)} N. Zug und Druck wechseln sich ab.` })[p.r[i]];
    const nicht = (i: number) => ({ 1: 'Es gibt keinen Wechsel, also auch kein Lastspiel.', 2: 'Wechselnd wäre es erst mit einem Minus.', 3: 'Schwellend würde bei 0 umkehren, nicht darunter.' })[p.r[i]];
    return E([
      [gegGes(`Kräfte an drei Teilen, alle ${fmt(p.dt, 2)} s gemessen, Plus heisst Zug, Minus heisst Druck, Laufzeit ${eq(`${p.h} h`)}`, 'a) bis c) Belastungsfall von A, B und C, d) Dauer T eines Lastspiels, e) Anzahl Lastspiele'), tab()],
      ['Zeichne für jedes Teil die Kraft nach oben und die Zeit nach rechts. Schau zuerst auf die Vorzeichen, dann auf die 0. Mehr brauchst du für den Fall nicht.', D],
      ...[0, 1, 2].map((i): [string, Bild] => [`${'abc'[i]}) Teil ${'ABC'[i]}: ${was(i)} Das ist ${R('w41', p, i)}. ${nicht(i)}`, feld(D, sp(i))]),
      [`d) Ein Lastspiel ist fertig, wenn alles wieder von vorne beginnt. Bei Teil ${'ABC'[k3]} sind das 4 Messschritte: ${eq(`T = 4 · ${fmt(p.dt, 2)} s = ${fmt(T, 1)} s`)}. Schon nach 2 Schritten ist die Kraft wieder 0, aber danach geht es ins Minus.`, mitZeilen(messung(3, p.dt, `T = ${fmt(T, 1)} s`), [`T = 4 · ${fmt(p.dt, 2)} s = ${fmt(T, 1)} s`], res)],
      [`e) Rechne die Laufzeit in Sekunden um: ${eq(`${p.h} h = ${p.h} · 3600 s = ${fmt(p.h * 3600)} s`)}. ${eq(`N = ${fmt(p.h * 3600)} s : ${fmt(T, 1)} s = ${fmt(N, 0)}`)} Lastspiele.`, mitZeilen(tafel([['Grösse', 'Wert'], ['Laufzeit', `${fmt(p.h * 3600)} s`], ['ein Lastspiel', `${fmt(T, 1)} s`]], [220, 220]), [`N = ${fmt(p.h * 3600)} : ${fmt(T, 1)} = ${fmt(N, 0)}`], res)],
      [`Kontrolle an Teil ${'ABC'[k2]}: Von 0 über ${FALL[2].replace('0 bis +F', 'den Höchstwert')} zurück auf 0 sind es auch 4 Schritte. Teil ${'ABC'[k1]} hat kein Lastspiel. In einer Minute gibt es ${eq(`60 s : ${fmt(T, 1)} s = ${fmt(60 / T)}`)}, mal 60 · ${p.h} wieder ${fmt(N, 0)}.`, messung(2, p.dt, `T = ${fmt(T, 1)} s`)],
    ]);
  },

  w42: (p: { i: number }) => {
    const [d1, d2, mb, n] = TB_NUT[p.i], W1 = Wp(d1), W2 = Wp(d2), ab = (1 - (d2 / d1) ** 3) * 100, abd = (1 - d2 / d1) * 100;
    const N = (o: { d2?: string; m?: string; n?: string } = {}): Bild => () => A.ringnut({ d1: `⌀d₁ = ${d1}`, d2: '⌀d₂', m: 'm', n: 'n', ...o });
    const bal = (hell?: number) => balken('Widerstandsmoment in cm³', [['ohne Nut', W1, fmt(W1, 2), C.L], ['im Nutgrund', W2, fmt(W2, 2), C.F]], hell);
    return E([
      [gegGes(`Vollwelle ${l(`⌀${d1} mm`)}, Nut für einen Sicherungsring, Regelausführung`, 'a) Nutgrund d₂, b) W_p ohne Nut, c) W_p im Nutgrund, d) Abnahme in %, e) Lage der Nut'), N({ d2: '⌀d₂ = ?' })],
      [`a) Tabellenbuch, «Sicherungsringe für Wellen», Zeile d₁ = ${d1} mm, Spalte Nut: ${l(`d₂ = ${fmt(d2, 1)} mm`)}. Bei der Welle ist der Nutgrund immer kleiner als d₁.`, N({ d2: `⌀d₂ = ${fmt(d2, 1)}`, m: `m = ${fmt(mb, 2)}`, n: `n ≥ ${fmt(n, 1)}` })],
      ['Ein Drehmoment verdreht die Welle. Gegen Torsion zählt das polare Widerstandsmoment W_p. An der dünnsten Stelle ist es am kleinsten. Dort wird die Spannung am grössten.', torsion(1, true)],
      [`b) Setze d in cm ein, dann kommt gleich cm³ heraus: ${eq(`${d1} mm = ${fmt(d1 / 10, 1)} cm`)}. ${eq(`W_p = π · (${fmt(d1 / 10, 1)} cm)³ : 16 ≈ ${fmt(W1, 2)} cm³`)}.`, mitZeilen(N(), [`W_p = π · ${fmt(d1 / 10, 1)}³ : 16 ≈ ${fmt(W1, 2)} cm³`], res)],
      [`c) Im Nutgrund trägt nur noch ⌀d₂: ${eq(`W_p = π · (${fmt(d2 / 10, 2)} cm)³ : 16 ≈ ${fmt(W2, 2)} cm³`)}.`, mitZeilen(N({ d2: `⌀d₂ = ${fmt(d2, 1)}` }), [`W_p = π · ${fmt(d2 / 10, 2)}³ : 16 ≈ ${fmt(W2, 2)} cm³`], res)],
      [`d) Vergleiche mit der Welle ohne Nut. π und 16 kürzen sich weg: ${eq(`(${fmt(d2, 1)} : ${d1})³ ≈ ${fmt((d2 / d1) ** 3, 3)}`)}. So viel bleibt übrig, also ${fmt(100 - ab, 1)} %. Die Abnahme ist ${eq(`100 % − ${fmt(100 - ab, 1)} % = ${fmt(ab, 1)} %`)}.`, mitZeilen(bal(1), [`(${fmt(d2, 1)} : ${d1})³ ≈ ${fmt((d2 / d1) ** 3, 3)}, also − ${fmt(ab, 1)} %`], res)],
      [`e) Die Nut macht die Welle dünner und ist eine scharfe Kerbe. Sie gehört dorthin, wo fast nichts wirkt: ${R('w42', p, 4)}. In der Mitte ist die Biegung am grössten.`, nutOrt({ verlauf: true, nut: ['ende'], urteil: true })],
      [`Kontrolle: Der Durchmesser nimmt um ${fmt(abd, 1)} % ab. In W_p steht d³, also etwa dreimal so viel: ${eq(`3 · ${fmt(abd, 1)} % ≈ ${fmt(3 * parseZahl(fmt(abd, 1)), 1)} %`)}. Das liegt nahe bei ${fmt(ab, 1)} %.`, balken('Abnahme in %', [['Durchmesser', abd, `${fmt(abd, 1)} %`, C.L], ['W_p', ab, `${fmt(ab, 1)} %`, C.F]])],
    ], { falle: 'Die Tabelle für Bohrungen nehmen. Dort ist der Nutgrund grösser als d₁.' });
  },

  w43: (p: { d: number; k: number; M: number; z: number }) => {
    const D = p.d * p.k, K = fmt(p.k, 1), k3 = p.k ** 3, k2 = p.k ** 2, q = 1 + p.z / 100, zu = (q ** 3 - 1) * 100;
    const W = (w = '', ma = ''): Bild => () => A.dickeWelle(p.k, { d1: `⌀${p.d}`, d2: `⌀${fmt(D, 0)}`, w, m: ma });
    return E([
      [gegGes(`${l(`⌀${p.d} mm`)} mit höchstens ${m(`${p.M} N·m`)}, neu ${l(`⌀${fmt(D, 0)} mm`)}, gleicher Werkstoff`, `a) Faktor für W_p, b) neues Drehmoment, c) Faktor für die Masse, d) Zunahme bei ${p.z} % mehr Durchmesser`), W()],
      [`Beim Vergleichen fällt alles weg, was gleich bleibt: π, 16 und die Spannung. Es bleibt nur der Durchmesser. Er wird ${eq(`${fmt(D, 0)} : ${p.d} = ${K}`)}-mal so gross.`, W(`⌀ · ${K}`)],
      [`a) In ${eq('W_p = π · d³ : 16')} steht d dreimal als Faktor. Also kommt auch der Faktor dreimal: ${eq(`${K} · ${K} · ${K} ${ge(k3, 2)} ${fmt(k3, 2)}`)}.`, mitZeilen(W(`W_p · ${fmt(k3, 2)}`), [`${K}³ ${ge(k3, 2)} ${fmt(k3, 2)}`], res)],
      [`b) Bei gleicher Spannung wächst das erlaubte Moment wie W_p: ${eq(`M_t = ${fmt(k3, 3)} · ${p.M} N·m ${ge(p.M * k3, 0)} ${m(`${fmt(p.M * k3, 0)} N·m`)}`)}.`, mitZeilen(balken('erlaubtes Drehmoment', [[`⌀${p.d}`, p.M, `${p.M} N·m`, C.M], [`⌀${fmt(D, 0)}`, p.M * k3, `${fmt(p.M * k3, 0)} N·m`, C.M]], 1), [`M_t = ${fmt(k3, 3)} · ${p.M} ${ge(p.M * k3, 0)} ${fmt(p.M * k3, 0)} N·m`], res)],
      [`c) Die Länge bleibt gleich. Nur die Kreisfläche wächst, und dort steht d²: ${eq(`${K}² = ${fmt(k2, 2)}`)}. Die Masse wächst also langsamer als das Moment.`, mitZeilen(W(`W_p · ${fmt(k3, 2)}`, `Masse · ${fmt(k2, 2)}`), [`${K}² = ${fmt(k2, 2)}`], res)],
      [`d) ${p.z} % mehr heisst Faktor ${fmt(q, 1)}. Wieder hoch 3: ${eq(`${fmt(q, 1)}³ = ${fmt(q ** 3, 3)}`)}. Die 1 ist das alte Moment. Dazu kommen ${eq(`${fmt(q ** 3 - 1, 3)} · 100 % = ${fmt(zu, 1)} %`)}.`, mitZeilen(balken('erlaubtes Drehmoment', [['vorher', 1, '100 %', C.M], [`⌀ ${p.z} % grösser`, q ** 3, `${fmt(q ** 3 * 100, 1)} %`, C.M]], 1), [`${fmt(q, 1)}³ = ${fmt(q ** 3, 3)}, also + ${fmt(zu, 1)} %`], res)],
      [`Kontrolle mit den echten Zahlen: ${eq(`W_p = π · ${p.d}³ : 16 ≈ ${fmt((PI * p.d ** 3) / 16, 0)} mm³`)} und ${eq(`π · ${fmt(D, 0)}³ : 16 ≈ ${fmt((PI * D ** 3) / 16, 0)} mm³`)}. Geteilt gibt das wieder ${fmt(k3, 2)}.`, balken('W_p in mm³', [[`⌀${p.d}`, p.d ** 3, fmt((PI * p.d ** 3) / 16, 0), C.L], [`⌀${fmt(D, 0)}`, D ** 3, fmt((PI * D ** 3) / 16, 0), C.L]])],
    ], { falle: 'Alles mit dem gleichen Faktor rechnen. Fläche und Masse gehen mit d², W_p geht mit d³.' });
  },
};
