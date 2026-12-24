// Bild-Erklärung Karte «Normzahlen»: zg41–zg46.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, line } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { behaelter, stifte } from './bilder';
import { BEHAELTER, RADIEN, RADIEN_BEVORZUGT, REIHE, STUFENSPRUNG } from './daten';
import { TON, TONRAND, bild, kasten, marke, massW, mitte, paar, tabelle, wort, type S } from './erklaerung-bilder';

type R = 5 | 10 | 20 | 40;
const z = (x: number) => fmt(x, 2);
/** Reihen übereinander auf gleich geteilter (logarithmischer) Leiter 1 … 10. an: Werte gelb. */
const leiter = (rs: R[], an: number[] = [], nur?: R): Bild => bild(24 + rs.length * 74, 'Normzahlen auf der Leiter', (s) => rs.forEach((r, i) => {
  const y = 34 + i * 74, X = (v: number) => 74 + 530 * Math.log10(v);
  if (nur === r) s.append(el('rect', { x: 6, y: y - 26, width: 628, height: 68, rx: 6, fill: TON, stroke: TONRAND, 'stroke-width': 1.5 }));
  mitte(s, 32, y + 7, `R${r}`, { 'font-weight': 700, 'font-size': 20 }); line(s, 74, y, 604, y, { 'stroke-width': 2 });
  let ende = -99; REIHE[r].forEach((v) => {
    const x = X(v), da = an.includes(v); line(s, x, y - 9, x, y + 9, { 'stroke-width': da ? 4 : 1.6, stroke: da ? C.L : C.INK });
    const b = z(v).length * 10 + 6; if (r <= 10 || da) { if (x - b / 2 > ende) { mitte(s, x, y + 32, z(v), { fill: da ? C.L : C.INK, 'font-weight': da ? 700 : 400 }); ende = x + b / 2; } }
  });
}));
/** Werte einer Reihe als Felder. an: Stellen gelb, frage: diese Stelle als «?». */
const werte = (r: R, an: number[] = [], frage = -1, titel = `R${r}`): Bild => {
  const W = REIHE[r], n = r === 5 ? 6 : r === 10 ? 6 : 7, b = 612 / n;
  return bild(46 + Math.ceil(W.length / n) * 44, `Werte der Reihe R${r}`, (s) => { wort(s, 14, 28, titel, { 'font-weight': 700 }); W.forEach((v, i) => { const x = 14 + (i % n) * b, y = 40 + Math.floor(i / n) * 44, da = an.includes(i); kasten(s, x, y, b - 6, 36, da ? TON : '#fff', { rx: 5, 'stroke-width': da ? 2 : 1.1, stroke: da ? TONRAND : C.GRAU }); mitte(s, x + b / 2 - 3, y + 25, i === frage ? '?' : z(v), { 'font-weight': da ? 700 : 400, ...(i === frage ? { fill: C.L } : {}) }); }); });
};
const spruenge = (an?: R): Bild => tabelle('Stufensprünge', ['Reihe', 'Stufensprung q', 'Stufen von 1 bis 10'], ([5, 10, 20, 40] as R[]).map((r) => [`R${r}`, `≈ ${fmt(STUFENSPRUNG[r], 2)}`, String(r)]), [24, 170, 400], an ? [[5, 10, 20, 40].indexOf(an)] : []);
/** Vier Grössen als Balken, dazwischen der Faktor. */
const groessen = (v: string[], h: number[], f: string, frage = ''): Bild => bild(236, 'Aufeinanderfolgende Grössen', (s) => {
  const n = v.length + (frage ? 1 : 0), b = 612 / n, m = Math.max(...h), H = [...h, ...(frage ? [m * 1.12] : [])];
  H.forEach((q, i) => { const hh = (140 * q) / Math.max(...H), x = 14 + i * b; kasten(s, x + b * 0.2, 186 - hh, b * 0.55, hh, i === v.length ? TON : C.STAHL, { 'stroke-width': 1.4 }); mitte(s, x + b * 0.475, 214, i === v.length ? frage : v[i], { 'font-weight': i === v.length ? 700 : 400, ...(i === v.length ? { fill: C.L } : {}) }); if (i && f) mitte(s, x - b * 0.02, 24, f, { fill: C.L }); });
});

/** Alle Radien als Felder. dick: bevorzugte hervorheben, an: diese gelb. */
const radien = (dick: boolean, an: number[] = []): Bild => bild(24 + 5 * 46, 'Radien nach Normzahlen', (s) => RADIEN.forEach((r, i) => {
  const x = 10 + (i % 9) * 69, y = 12 + Math.floor(i / 9) * 46, b = dick && RADIEN_BEVORZUGT.includes(r), da = an.includes(r);
  kasten(s, x, y, 64, 38, da ? TON : b ? '#dbeafa' : '#fff', { rx: 5, 'stroke-width': da ? 2.6 : 1.1, stroke: da ? TONRAND : C.GRAU }); mitte(s, x + 32, y + 26, fmt(r, 1), { 'font-weight': b ? 700 : 400 });
}));
/** Ecke mit Radius: Zahlengerade zwischen zwei Nachbarn. */
const luecke = (a: number, x: number, b: number): Bild => bild(170, 'Nachbarn in der Radienreihe', (s) => {
  line(s, 60, 80, 580, 80, { 'stroke-width': 2.4 }); const X = (v: number) => 130 + (380 * Math.log(v / a)) / Math.log(b / a);
  for (const v of [a, b]) { line(s, X(v), 64, X(v), 96, { 'stroke-width': 3 }); mitte(s, X(v), 126, `R ${fmt(v, 1)}`, { 'font-weight': 700, 'font-size': 20 }); marke(s, X(v), 44, true); }
  line(s, X(x), 70, X(x), 90, { 'stroke-width': 3, stroke: '#d32f2f' }); mitte(s, X(x), 126, `R ${fmt(x, 1)}`, { fill: '#d32f2f', 'font-size': 20 }); marke(s, X(x), 44, false); wort(s, 320, 158, 'Dazwischen gibt es keinen Normwert.', { 'text-anchor': 'middle' });
});
/** Zwei Stifte untereinander mit Zuwachs. */
const zuwachs = (a: number, b: number, t: string): Bild => bild(210, `Von ${a} auf ${b} mm`, (s) => {
  const k = 480 / b; kasten(s, 60, 50, a * k, 32, C.STAHL, { stroke: C.STAHLRAND }); kasten(s, 60, 130, a * k, 32, C.STAHL, { stroke: C.STAHLRAND }); kasten(s, 60 + a * k, 130, (b - a) * k, 32, TON, { stroke: TONRAND });
  massW(s, 60, 60 + a * k, 34, fmt(a, 1), 50); massW(s, 60, 60 + b * k, 114, fmt(b, 1), 130); mitte(s, Math.min(60 + ((a + b) / 2) * k, 560), 192, t, { 'font-weight': 700, 'font-size': 20 });
});
const stiftReihe = (n: number[]): Bild => dazu(() => stifte('arith'), (s) => n.forEach((q) => s.append(el('rect', { x: 40, y: 26 + (q / 10 - 1) * 26, width: 56 + q * 4.6, height: 22, rx: 4, fill: 'none', stroke: TONRAND, 'stroke-width': 3 }))));

/** «=» wenn die angezeigte Zahl genau stimmt, sonst «≈». */
const gl = (x: number): string => (Math.abs(parseFloat(z(x).replace(',', '.')) - x) < 1e-9 ? '=' : '≈');
export const NORMZAHLEN_S: SchrittMap = {
  zg41: () => E([
    ['Stell dir einen Hersteller vor, der Rohre anbietet. Er kann nicht jeden Durchmesser liefern. Welche Grössen soll er wählen?', groessen(['?', '?', '?', '?', '?'], [1, 1.6, 2.5, 4, 6.3], '')],
    ['a) Er nimmt Werte aus einer festen Reihe. Das sind Normzahlen: <b>Vorzugszahlen, z. B. für Längen und Radien</b>. «Nummern der Normen» klingt ähnlich, meint aber etwas anderes, zum Beispiel ISO 128.', groessen(['1', '1,6', '2,5', '4', '6,3'], [1, 1.6, 2.5, 4, 6.3], '')],
    ['b) Je gröber die Reihe, desto weniger verschiedene Grössen. Weniger Sorten sind einfacher und billiger. Darum zuerst <b>R5</b>. Erst wenn das nicht reicht: R10, dann R20, zuletzt R40.', leiter([5, 10, 20], [], 5)],
    ['c) Jede Stufe ist ungefähr gleich viele Male grösser. Niemand wählt einfach irgendeine Zahl: <b>Willkürliche Abstufungen werden vermieden</b>.', groessen(['1', '1,6', '2,5', '4', '6,3'], [1, 1.6, 2.5, 4, 6.3], '· 1,6')],
    ['Kontrolle: Normzahlen müssen keine ganzen Zahlen sein, zum Beispiel 1,6 oder 3,15. Sie machen ein Teil auch nicht genauer. Das regeln die Toleranzen.', leiter([5, 10], [1.6, 3.15])],
  ]),
  zg42: (p) => {
    const r = p.r as R, W = REIHE[r], a = W[p.i], b = W[p.i + 1], q = STUFENSPRUNG[r], g = 10 ** (1 / r), pr = a * q, ex = Math.abs(pr - b) < 1e-9;
    return E([
      [gegGes(`Grundreihe R${r}, Normzahl ${z(a)}`, 'a) Stufensprung q, b) Anzahl Stufen, c) nächste Normzahl'), leiter([r], [a])],
      [`a) Du startest bei 1 und nimmst ${r}-mal mal q. Am Schluss musst du bei 10 sein. Also q hoch ${r} = 10. Umgekehrt ist q die ${r}. Wurzel aus 10.`, leiter([r], [1, 10])],
      [`a) q = 10^(1/${r}) = ${fmt(g, 4)}, in der Tabelle steht <b>${fmt(q, 2)}</b>. Am Rechner: 10 hoch (1 : ${r}).`, mitZeilen(leiter([r], [1, 10]), [`q = ${fmt(g, 4)} ≈ ${fmt(q, 2)}`], { resultat: true })],
      [`b) Die Zahl im Namen sagt es direkt: R${r} macht <b>${r} Stufen</b> von 1 bis 10. Das ist dieselbe Zahl wie bei der Wurzel in a).`, spruenge(r)],
      [`c) Nimm den Wert mal q: ${z(a)} · ${fmt(q, 2)} = ${fmt(pr, 4)}. ${ex ? 'Das steht genau so in der Reihe' : 'In der Reihe steht der gerundete Wert'}: <b>${z(b)}</b>.`, werte(r, [p.i, p.i + 1])],
      [`Kontrolle mit dem genauen q: ${fmt(g, 4)} hoch ${r} ≈ ${fmt((+g.toFixed(4)) ** r, 1)}. Nach ${r} Stufen bist du also wirklich bei 10.`, leiter([r], [a, b])],
    ]);
  },
  zg43: (p) => {
    const r = p.r as R, k = 10 ** p.k, W = REIHE[r], v = W.slice(p.s, p.s + 5).map((x) => +(x * k).toFixed(4)), t = v.map(z), q = v[1] / v[0], n = v[3] * STUFENSPRUNG[r], and = ([5, 10, 20, 40] as R[])[r === 5 ? 1 : [5, 10, 20, 40].indexOf(r) - 1];
    const b4 = (f: string, fr = ''): Bild => groessen(t.slice(0, 4), v.slice(0, 4), f, fr);
    return E([
      [gegGes(`Grössen ${t.slice(0, 4).join(' · ')}`, 'a) Grundreihe, b) nächste Grösse'), b4('')],
      ['Jede Grundreihe hat ihren eigenen Stufensprung q. Du findest ihn, wenn du eine Grösse durch die vorige teilst.', b4('· q')],
      [`a) ${t[1]} : ${t[0]} ${gl(q)} ${fmt(q, 2)}. Vergleiche mit der Tabelle. Am nächsten liegt ${fmt(STUFENSPRUNG[r], 2)}. Also <b>R${r}</b>.`, spruenge(r)],
      [`a) R${and} hätte den Stufensprung ${fmt(STUFENSPRUNG[and], 2)}. Nach ${t[0]} käme dort schon ein anderer Wert, etwa ${z(v[0] * STUFENSPRUNG[and])}. Das passt nicht.`, tabelle('Vergleich', ['Reihe', 'nach dem ersten Wert'], [[`R${r}`, `${t[0]} · ${fmt(STUFENSPRUNG[r], 2)} ${gl(v[0] * STUFENSPRUNG[r])} ${z(v[0] * STUFENSPRUNG[r])}`], [`R${and}`, `${t[0]} · ${fmt(STUFENSPRUNG[and], 2)} ${gl(v[0] * STUFENSPRUNG[and])} ${z(v[0] * STUFENSPRUNG[and])}`]], [24, 200], [0], 50)],
      [`b) Nochmals mal q: ${t[3]} · ${fmt(STUFENSPRUNG[r], 2)} ${gl(n)} ${z(n)}. Die Normzahl dazu ist <b>${t[4]}</b>.`, b4(`· ${fmt(STUFENSPRUNG[r], 2)}`, t[4])],
      [p.k ? `Kontrolle: In der Reihe stehen ${z(W[p.s + 3])} und danach ${z(W[p.s + 4])}. Mal ${k} gibt das ${t[3]} und ${t[4]}. Normzahlen darf man mit 10 oder 100 malnehmen.` : `Kontrolle: In der Reihe R${r} folgt auf ${t[3]} wirklich ${t[4]}.`, werte(r, [p.s, p.s + 1, p.s + 2, p.s + 3, p.s + 4])],
    ]);
  },
  zg44: (p) => {
    const B = BEHAELTER[p.i], d = B.d / 10, h = B.h / 10, A = +((Math.PI / 4) * d * d).toFixed(2), V = +(A * h).toFixed(1), VL = (Math.PI / 4) * B.d ** 2 * B.h / 1e6, b: Bild = () => behaelter({ d: B.d, h: B.h, frage: true }), fertig = tausche(b, ['V = ?', `V = ${z(VL)} L`]);
    return E([
      [gegGes(`${l(`d = ${B.d} mm`)}, ${l(`h = ${B.h} mm`)}`, 'a) Inhalt V in Liter, b) Grundreihe von d und h, c) Reihe der Inhalte'), b],
      [`a) Ein Zylinder hat überall die gleiche Kreisfläche. Darum rechnest du Kreisfläche mal Höhe. Liter gehen leichter in Zentimetern: d = ${fmt(d, 1)} cm, h = ${fmt(h, 1)} cm.`, hebe(b, `⌀${B.d}`, String(B.h))],
      [`a) Kreisfläche: A = π · (${fmt(d, 1)} cm)² : 4 = ${z(A)} cm². Vergiss das «: 4» nicht, sonst wird der Inhalt viermal zu gross.`, mitZeilen(b, [`A = π · d² : 4 = ${z(A)} cm²`])],
      [`a) V = ${z(A)} cm² · ${fmt(h, 1)} cm = ${fmt(V, 1)} cm³. 1000 cm³ sind 1 Liter. Also <b>V = ${z(VL)} L</b>, rund ${B.V} L.`, mitZeilen(fertig, [`V = ${z(A)} · ${fmt(h, 1)} = ${fmt(V, 1)} cm³`, `V = ${z(VL)} L`], { resultat: true })],
      [`b) Teile beide Masse durch 100: ${z(B.d / 100)} und ${z(B.h / 100)}. Suche sie auf der Leiter. In R5 fehlt ${[B.d, B.h].filter((x) => !REIHE[5].includes(x / 100)).map((x) => z(x / 100)).join(' und ')}. In R10 stehen beide. Die gröbste passende Reihe ist <b>R10</b>.`, leiter([5, 10], [B.d / 100, B.h / 100], 10)],
      ['c) Geh auf R10 von der 1 aus immer drei Schritte weiter: 1, 2, 4, 8. Man nimmt also nur jedes dritte Glied. Das heisst <b>R10/3</b>. In R5 käme nach 1 schon 1,6.', leiter([10], [1, 2, 4, 8])],
      ['Kontrolle: Drei Stufen von R10 sind 1,25 · 1,25 · 1,25 ≈ 1,95, also rund 2. Darum verdoppelt sich der Inhalt von Behälter zu Behälter.', tabelle('Behälter nach Normzahlen', ['d in mm', 'h in mm', 'Inhalt'], BEHAELTER.map((x) => [String(x.d), String(x.h), `ca. ${x.V} L`]), [24, 220, 420], [p.i])],
    ]);
  },
  zg45: (p) => {
    const n = p.nein as number, u = Math.max(...RADIEN.filter((x) => x < n)), o = Math.min(...RADIEN.filter((x) => x > n)), i = RADIEN.indexOf(p.bev), w = p.zweit[0] as number;
    return E([
      ['Radien stehen im Tabellenbuch in einer festen Reihe. Frage a) sucht den Wert, der fehlt. Frage b) sucht einen fett gedruckten Wert.', radien(false)],
      [`a) Prüfe ${n < 1 ? 'den kleinen Wert' : 'den Wert'} R ${fmt(n, 1)}. In der Reihe folgt auf R ${fmt(u, 1)} gleich R ${fmt(o, 1)}. Dazwischen gibt es nichts.`, luecke(u, n, o)],
      [`a) Kein Normwert ist also <b>R ${fmt(n, 1)}</b>. Die anderen drei stehen in der Reihe: ${p.ja.map((x: number) => `R ${fmt(x, 1)}`).join(', ')}.`, radien(false, p.ja)],
      ['b) Die bevorzugten Werte sind hier blau und fett. In der Reihe ist es immer jeder zweite. Dazwischen liegen die Werte zweiter Wahl.', radien(true)],
      [`b) <b>R ${fmt(p.bev, 1)}</b> ist fett, also bevorzugt. R ${fmt(w, 1)} steht auch in der Reihe, aber nur als zweite Wahl.`, radien(true, [p.bev, w])],
      [`Kontrolle: ${i > 0 ? `Der Wert vor R ${fmt(p.bev, 1)} ist R ${fmt(RADIEN[i - 1], 1)}` : `Der Wert nach R ${fmt(p.bev, 1)} ist R ${fmt(RADIEN[i + 1], 1)}`}. Er ist nicht fett. Das passt zum Wechsel fett, normal, fett.`, radien(true, i > 0 ? [RADIEN[i - 1], p.bev] : [p.bev, RADIEN[i + 1]])],
    ]);
  },
  zg46: (p) => {
    const b = p.b1 as number, q = (10 / b) * 100;
    return E([
      [gegGes('Stifte 10, 20, 30 … 100 mm, jede Stufe 10 mm', `Zuwachs in Prozent a) von 10 auf 20, b) von ${b} auf ${b + 10}; c) Vorteil der Normzahlen`), () => stifte('arith')],
      ['Jede Stufe ist 10 mm. Aber 10 mm sind bei einem kurzen Stift viel und bei einem langen wenig. Prozent heisst: Vergleiche den Zuwachs mit der <b>alten</b> Länge.', stiftReihe([10, 20, b, b + 10])],
      ['a) Zuwachs 20 − 10 = 10 mm. Geteilt durch die alte Länge: 10 : 10 = 1 = <b>100 %</b>. Der Stift wird doppelt so lang.', zuwachs(10, 20, '+ 100 %')],
      [`b) Zuwachs ${b + 10} − ${b} = 10 mm. Geteilt durch die alte Länge: 10 : ${b} ${b === 80 ? '=' : '≈'} ${fmt(10 / b, 3)} = <b>${fmt(q, 1)} %</b>. Der gleiche Schritt bringt viel weniger.`, zuwachs(b, b + 10, `+ ${fmt(q, 1)} %`)],
      ['c) Bei Normzahlen ist nicht der Schritt in mm gleich, sondern der Faktor. Die kurzen Stifte unterscheiden sich nur um wenige mm, die langen um viele: <b>Kleine Längen sind feiner gestuft</b>.', () => stifte('geom')],
      ['Kontrolle: Von 10 auf 12,5 sind es 2,5 : 10 = 25 %. Von 80 auf 100 sind es 20 : 80 = 25 %. Kurze und lange Stifte wachsen gleich stark.', paar({ t: '10 auf 12,5', gut: true, z: (s) => klein(s, 0.8) }, { t: '80 auf 100', gut: true, z: (s) => klein(s, 0.8) }, 120)],
    ]);
  },
};
function klein(s: S, a: number) { kasten(s, 32, 24, 240 * a, 26, C.STAHL, { stroke: C.STAHLRAND }); kasten(s, 32, 64, 240 * a, 26, C.STAHL, { stroke: C.STAHLRAND }); kasten(s, 32 + 240 * a, 64, 240 * (1 - a), 26, TON, { stroke: TONRAND }); mitte(s, 152, 114, '+ 25 %', { 'font-weight': 700 }); }
