// Aufgaben wp59 und wp60: Lücken aus dem Abgleich mit dem Arbeitsbuch Physik 2018 (Niveau-Check, 22.12.2026).
// Basis: Tabellenbuch S. 42 (E-Modul), S. 205 (R, e). Zahlen beim ersten Aufruf wie im Arbeitsbuch, Test: tests/festigkeit-ap-buch.test.ts.
import { task, type Task } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import { s0, spannung } from './rechnen';
import { messpunkte } from './bilder-ap';

const AP = 'nach Arbeitsbuch Physik ';
const FOZ = 'Formel ohne Zahlen: ';

// ---------- wp59: Messwert-Tabelle Zugversuch (78/3, 78/4) ----------
/** Verlauf als Vielfache von [ΔL-Schritt, Kraftschritt]. n = letzte Zeile auf der Geraden (Zeile 0 = unbelastet). */
const FORM: { n: number; z: [number, number][] }[] = [
  { n: 4, z: [[0, 0], [1, 1], [2, 2], [3, 3], [3.5, 3.5], [4.5, 4], [6.5, 4.5], [7.5, 4.6875]] },
  { n: 3, z: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 3.5], [5.5, 4], [7, 4.25], [9, 4.5]] },
  { n: 5, z: [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [4.5, 4.5], [6, 5], [8.5, 5.5]] },
];
/** Probe d_0 = 10 mm, L_0 = 100 mm. c = F : ΔL in kN/mm, u = ΔL-Schritt in mm. E im Tabellenbuch S. 42 in kN/mm². */
const STOFF = [
  { w: 'Stahl', E: 210, c: 160, u: 0.04 },
  { w: 'Titan-Legierung', E: 120, c: 94, u: 0.1 },
  { w: 'Kupfer-Zink-Legierung CuZn40', E: 90, c: 70, u: 0.06 },
  { w: 'Aluminium-Legierung', E: 70, c: 56, u: 0.1 },
];
const D0 = 10, L0 = 100;
type P59 = { w: number; fo: number; o: number[][] };
export const messreihe = (p: { w: number; fo: number }) => {
  const st = STOFF[p.w], fo = FORM[p.fo];
  return { n: fo.n, pkt: fo.z.map(([a, b]) => [+(a * st.u).toFixed(4), +(b * st.u * st.c).toFixed(2)] as [number, number]) };
};
const WP59: Task = task<P59>({
  id: 'wp59', karte: 'hooke', stufe: 3, familie: 'bild', title: 'Messwerte im Zugversuch auswerten', src: `${AP}78/3, 78/4`,
  gen: erst<P59>({ w: 0, fo: 0, o: ord(4, 4) }, () => ({ w: pick([0, 1, 2, 3]), fo: pick([0, 1, 2]), o: ord(4, 4) })),
  text: (p) => {
    const { pkt } = messreihe(p);
    return `Eine Zugprobe (${l(`d_0 = ${D0} mm`)}, ${l(`L_0 = ${L0} mm`)}) wird Schritt für Schritt belastet. Die Maschine schreibt diese Werte auf:`
      + `<table class="tabelle"><tr><th>Zeile</th><th>F in kN</th><th>ΔL in mm</th></tr>${pkt.map(([a, b], i) => `<tr><td>${i}</td><td>${fmt(b, 2)}</td><td>${fmt(a, 3)}</td></tr>`).join('')}</table>`
      + 'Zeichne die Punkte in ein Diagramm (F nach oben, ΔL nach rechts). a) Spannung R in Zeile 2? b) Dehnung e in Zeile 2? c) E-Modul aus Zeile 2? d) Welcher Werkstoff ist es (Tabellenbuch S. 42)? e) Bis zu welcher Zeile gilt das Gesetz von Hooke?';
  },
  asks: (p) => {
    const { pkt, n } = messreihe(p), [dL, F] = pkt[2], R = spannung(F * 1000, s0(D0)), e = dL / L0;
    const andere = STOFF.filter((_, i) => i !== p.w);
    const zeile = (i: number) => `bis und mit Zeile ${i}`;
    const zu = [n - 1, n + 1, n + 2];
    return [
      { k: 'a) R', unit: 'N/mm²', v: R, d: 1 },
      { k: 'b) e', unit: '%', v: e * 100, d: 3 },
      { k: 'c) E', unit: 'N/mm²', v: R / e, tol: 0.02, d: 0 },
      W('d) Werkstoff', p.o[0], STOFF[p.w].w, andere.map((x) => [x.w, `Im Tabellenbuch steht dort E = ${x.E} kN/mm² = ${fmt(x.E * 1000)} N/mm². Das passt nicht zu deinem Wert.`])),
      W('e) Hooke gilt', p.o[1], zeile(n), zu.map((i) => [zeile(i), i < n
        ? `Rechne F : ΔL auch in Zeile ${n}. Der Wert ist noch gleich.`
        : `In Zeile ${i} ist F : ΔL schon kleiner als vorher. Die Probe dehnt sich dort stärker.`])),
    ];
  },
  fehler: (p) => {
    const [dL, F] = messreihe(p).pkt[2], R = spannung(F * 1000, s0(D0)), e = dL / L0;
    return [
      { ask: 0, v: R / 1000, msg: 'F in N einsetzen: 1 kN = 1000 N.' },
      { ask: 0, v: (F * 1000) / (Math.PI * D0 * D0), msg: 'Du hast S_0 = π · d² genommen. Es fehlt : 4.' },
      { ask: 1, v: e, msg: 'Das ist die Dehnung als Zahl. In Prozent: mal 100.' },
      { ask: 2, v: R / (e * 100), msg: 'e als Zahl einsetzen, nicht in Prozent.' },
      { ask: 2, v: R / dL, msg: 'Durch die Dehnung e teilen, nicht durch ΔL. e = ΔL : L_0.' },
    ];
  },
  tipps: () => ['R = F : S_0 und e = ΔL : L_0, für jede Zeile gleich.', 'E = R : e, e als Zahl. Zum Vergleich: 1 kN/mm² = 1000 N/mm².', 'Hooke gilt, solange F : ΔL immer gleich gross ist. Rechne F : ΔL Zeile für Zeile.'],
  loesung: (p) => {
    const { pkt, n } = messreihe(p), [dL, F] = pkt[2], S = s0(D0), R = spannung(F * 1000, S), e = dL / L0;
    const q = (i: number) => fmt(pkt[i][1] / pkt[i][0], 0);
    return [
      `${FOZ}${eq('R = ' + f('F') + ' : S_0')}, ${eq('e = ' + l('ΔL') + ' : ' + l('L_0'))}, ${eq('E = R : e')}`,
      `a) ${eq(`S_0 = π · (${D0} mm)² : 4 = ${fmt(S, 2)} mm²`)}, ${eq(`R = ${fmt(F * 1000)} N : ${fmt(S, 2)} mm² = <b>${fmt(R, 1)} N/mm²</b>`)}`,
      `b) ${eq(`e = ${fmt(dL, 3)} mm : ${L0} mm = ${fmt(e, 5)} = <b>${fmt(e * 100, 3)} %</b>`)}`,
      `c) ${eq(`E = ${fmt(R, 1)} N/mm² : ${fmt(e, 5)} = <b>${fmt(R / e, 0)} N/mm²</b>`)}`,
      `d) Am nächsten liegt im Tabellenbuch E = ${STOFF[p.w].E} kN/mm²: <b>${STOFF[p.w].w}</b>. Messwerte weichen immer etwas ab.`,
      `e) F : ΔL = ${q(1)} kN/mm in den Zeilen 1 bis ${n}. In Zeile ${n + 1} sind es nur noch ${q(n + 1)} kN/mm. Hooke gilt <b>bis und mit Zeile ${n}</b>. Danach ist die Verformung nicht mehr rein elastisch.`,
    ];
  },
  loesungsbild: (p) => messpunkte(messreihe(p)),
});

// ---------- wp60: Gummiseil mit grosser Dehnung (78/5, 78/6), nur Text ----------
const WP60: Task = task({
  id: 'wp60', karte: 'hooke', stufe: 2, familie: 'kette', title: 'Gummiseil: Dehnung über 100 %?', src: `${AP}78/5, 78/6`,
  gen: erst({ L0: 10, L: 16, F: 90, E: 3, o: ord(3) }, () => { const L0 = pick([2, 4, 5, 8]); return { L0, L: +(L0 * pick([1.5, 1.8, 2.2, 2.5])).toFixed(1), F: pick([40, 60, 90, 120]), E: pick([2, 3, 4]), o: ord(3) }; }),
  text: (p) => `Ein Gummiseil ist ohne Last ${l(`${fmt(p.L0)} m`)} lang. Mit ${f(`F = ${p.F} N`)} wird es auf ${l(`${fmt(p.L)} m`)} gezogen. Rechne vereinfacht mit einem festen E-Modul von ${p.E} N/mm² (Wert der Aufgabe). a) Dehnung e in Prozent? b) Zugspannung R? c) Welchen Durchmesser d_0 hat das Seil ohne Last? d) Kann eine Dehnung grösser als 100 % sein?`,
  asks: (p) => {
    const e = (p.L - p.L0) / p.L0, R = p.E * e;
    return [
      { k: 'a) e', unit: '%', v: e * 100, d: 0 }, { k: 'b) R', unit: 'N/mm²', v: R, d: 2 }, { k: 'c) d_0', unit: 'mm', v: Math.sqrt((4 * p.F) / (R * Math.PI)), d: 1 },
      W('d) Über 100 %', p.o[0], 'Ja, dann ist die Verlängerung grösser als L_0', [
        ['Nein, bei 100 % reisst jeder Werkstoff', 'Stahl reisst viel früher. Gummi hält aber mehr aus: Bei 100 % ist es erst doppelt so lang.'],
        ['Nein, das Seil wäre sonst länger als L', '100 % heisst nur: Die Verlängerung ist so gross wie L_0. Mehr ist möglich.'],
      ]),
    ];
  },
  fehler: (p) => {
    const e = (p.L - p.L0) / p.L0, R = p.E * e;
    return [
      { ask: 0, v: (p.L / p.L0) * 100, msg: 'Zuerst die Verlängerung rechnen: ΔL = L − L_0. Dann e = ΔL : L_0.' },
      { ask: 0, v: ((p.L - p.L0) / p.L) * 100, msg: 'Durch die Anfangslänge L_0 teilen, nicht durch L.' },
      { ask: 0, v: e, msg: 'Das ist e als Zahl. In Prozent: mal 100.' },
      { ask: 1, v: R * 100, msg: 'e als Zahl einsetzen, nicht in Prozent.' },
      { ask: 2, v: p.F / R, msg: 'Das ist die Querschnittsfläche S_0 in mm². Rechne noch den Durchmesser.' },
      { ask: 2, v: Math.sqrt(p.F / R), msg: 'Das wäre die Seite eines Quadrats. Beim Kreis gilt d_0 = √(4 · S_0 : π).' },
    ];
  },
  tipps: () => ['ΔL = L − L_0. Das ist nicht die ganze Länge.', 'R = E · e, e als Zahl einsetzen.', 'S_0 = F : R, dann d_0 = √(4 · S_0 : π).'],
  loesung: (p) => {
    const e = (p.L - p.L0) / p.L0, R = p.E * e, S = p.F / R;
    return [
      `${FOZ}${eq('e = (' + l('L') + ' − ' + l('L_0') + ') : ' + l('L_0'))}, ${eq('R = E · e')}, ${eq('S_0 = ' + f('F') + ' : R')}`,
      `a) ${eq(`e = (${fmt(p.L)} m − ${fmt(p.L0)} m) : ${fmt(p.L0)} m = ${fmt(e, 2)} = <b>${fmt(e * 100, 0)} %</b>`)}`,
      `b) ${eq(`R = ${p.E} N/mm² · ${fmt(e, 2)} = <b>${fmt(R, 2)} N/mm²</b>`)}`,
      `c) ${eq(`S_0 = ${p.F} N : ${fmt(R, 2)} N/mm² = ${fmt(S, 1)} mm²`)}, ${eq(`d_0 = √(4 · ${fmt(S, 1)} mm² : π) = <b>${fmt(Math.sqrt((4 * S) / Math.PI), 1)} mm</b>`)}`,
      'd) <b>Ja.</b> 100 % heisst doppelt so lang, 200 % heisst dreimal so lang. Bei Stahl liegt die elastische Dehnung nur bei etwa 0,1 bis 0,2 %.',
    ];
  },
});

export const AUFGABEN_AP: Task[] = sauber([WP60, WP59]);
