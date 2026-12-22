// Bild-Erklärungen zur Karte «Federkraft und Federenergie». Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, E, gegGes, hebe, mitZeilen as Z, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { C, el, gross, line, txt } from '../../../core/draw/svg';
import * as B from './bilder';
import * as BA from './bilder-abwechslung';
import * as BP from './bilder-ap';
import { HALO, T, darunter, vergleich, wort } from './erklaerung-bilder';

const g = 9.81;
type FederO = NonNullable<Parameters<typeof B.feder>[1]>;

/** Nur die Druckfeder ohne das Kraft-Weg-Diagramm darunter. */
export const nurFeder = (bild: Bild): Bild => () => {
  const s = bild(), kids = Array.from(s.children), i = kids.findIndex((e) => (e.tagName === 'polygon' || e.tagName === 'line') && /420/.test(`${e.getAttribute('y1')}${e.getAttribute('points')}`));
  kids.slice(i).forEach((e) => e.remove());
  s.setAttribute('viewBox', '0 0 640 200');
  s.dataset.blatt = '640 200';
  s.querySelector(':scope > rect')?.setAttribute('height', '200');
  return s;
};
const feder = (s: number, o: FederO): Bild => () => B.feder({ s }, o);

/** Zugfeder immer blattbreit zeichnen (nur das Verhältnis L_0 : s zählt), sonst stossen kurze Masse an die Beschriftung. */
const zugfeder = (p: { L0: number; s: number }, o: Parameters<typeof BA.federLaenge>[1]) => { const q = 331 / (p.L0 + p.s); return BA.federLaenge({ L0: p.L0 * q, s: p.s * q }, o); };

/** Punkt in B.kennlinie (gleicher Massstab wie dort). */
const kp = (p: { R: number; smax: number }, s: number): [number, number] => [100 + (s / p.smax) * 420, 220 - ((p.R * s) / (p.R * p.smax)) * 175];
/** Dreieck unter der Kennlinie bis s füllen (Federenergie), hinter den Linien. */
const dreieck = (bild: Bild, p: { R: number; smax: number }, s: number, t: string): Bild => dazu(bild, (q) => {
  const [x, y] = kp(p, s);
  q.insertBefore(el('polygon', { points: `100,220 ${x},220 ${x},${y}`, fill: '#fbd9c4', stroke: C.V, 'stroke-width': 1.5 }), q.children[2]);
  txt(q, 100 + (x - 100) * 0.66, 206, t, { fill: C.V, 'font-weight': 700, 'font-size': T, 'text-anchor': 'middle', ...HALO });
});
/** Steigungsdreieck zwischen zwei Punkten der Kennlinie. */
const steigung = (bild: Bild, p: { R: number; smax: number }, a: number, b: number, ds: string, dF: string): Bild => dazu(bild, (q) => {
  const [xa, ya] = kp(p, a), [xb, yb] = kp(p, b);
  line(q, xa, ya, xb, ya, { stroke: C.L, 'stroke-width': 4 });
  line(q, xb, ya, xb, yb, { stroke: C.F, 'stroke-width': 4 });
  txt(q, xb + 10, ya + 20, ds, { fill: C.L, 'font-weight': 700, 'font-size': 16, ...HALO });
  txt(q, xb + 10, (ya + yb) / 2 + 2, dF, { fill: C.F, 'font-weight': 700, 'font-size': 16, ...HALO });
});

const DREIECK = 'Rechteck statt Dreieck nehmen: Das «: 2» vergessen. Die Federkraft wächst erst von 0 an.';

export const SCHRITTE_FEDER: SchrittMap = {
  abx3: (p) => {
    const F = p.R * p.s, W = (F * p.s) / 2, R = `R = ${fmt(p.R)} N/mm`, s = `s = ${p.s} mm`;
    const a = feder(p.s, { R, F: 'F', Fw: 'F = ?', linie: true, W: '' }), b = feder(p.s, { R, F: 'F', Fw: fmt(F), linie: true, W: '' });
    const c = feder(p.s, { R, F: 'F', Fw: fmt(F), W: 'W_p = ?' });
    return E([
      [gegGes(`${R}, ${l(s)}`, `${w('Federarbeit W_p')} in N·m`), nurFeder(a)],
      [`Am Anfang ist die Feder entspannt. Die Kraft ist 0. Mit jedem Millimeter wächst sie. Im Diagramm gibt das eine schräge Gerade.`, a],
      [`Wie gross ist die Kraft am Ende? Jeder mm braucht ${fmt(p.R)} N. Bei ${p.s} mm also ${eq(`${f('F')} = ${fmt(p.R)} N/mm · ${p.s} mm = ${f(`${fmt(F)} N`)}`)}`, Z(b, [`F = R · s = ${fmt(p.R)} · ${p.s} = ${fmt(F)} N`])],
      [`Die Arbeit ist die Fläche unter der Geraden. Das ist ein ${w('Dreieck')}, also das halbe Rechteck. Darum steht «: 2» in der Formel.`, c],
      [`Einsetzen: ${eq(`${w('W_p')} = ${fmt(p.R)} N/mm · (${p.s} mm)² : 2 = ${fmt(W)} N·mm`)}`, Z(c, [`W_p = ${fmt(p.R)} N/mm · (${p.s} mm)² : 2`, `W_p = ${fmt(W)} N·mm`])],
      [`Einheit anpassen: 1000 mm sind 1 m. ${fmt(W)} N·mm : 1000. Resultat: ${eq(w(`W_p = ${fmt(W / 1000, 3)} N·m`))}`, Z(tausche(c, ['W_p = ?', `${fmt(W / 1000, 3)} N·m`]), [`W_p = ${fmt(W / 1000, 3)} N·m`], { resultat: true })],
      [`Kontrolle mit der mittleren Kraft: ${fmt(F)} N : 2 = ${fmt(F / 2)} N. Mal ${fmt(p.s / 1000, 3)} m gibt wieder rund ${fmt(W / 1000, 3)} N·m.`, Z(tausche(c, ['W_p = ?', `${fmt(W / 1000, 3)} N·m`]), [`${fmt(F / 2)} N · ${fmt(p.s / 1000, 3)} m ≈ ${fmt(W / 1000, 3)} N·m`])],
    ], { falle: DREIECK });
  },

  ab5: (p) => {
    const F = p.R * p.s, W = (F * p.s) / 2, R = `R = ${fmt(p.R)} N/mm`, s = `s = ${p.s} mm`;
    const a = feder(p.s, { R, F: 'F = ?', Fw: 'F = ?', linie: true, W: '' }), b = feder(p.s, { R, F: `F = ${fmt(F)} N`, Fw: fmt(F), linie: true, W: '' });
    const c = feder(p.s, { R, F: `F = ${fmt(F)} N`, Fw: fmt(F), W: 'W_p = ?' }), d = tausche(c, ['W_p = ?', `${fmt(W / 1000, 3)} N·m`]);
    return E([
      [gegGes(`${R}, ${l(s)}, ohne Vorspannung`, `a) ${f('F')} in N, b) ${w('W_p')} in N·m`), nurFeder(nurBis(a, 'mass'))],
      [`«Ohne Vorspannung» heisst: Am Anfang ist die Kraft 0. Die Gerade beginnt also genau im Nullpunkt.`, a],
      [`a) Die Federrate sagt, wie viel Kraft 1 mm braucht. Das nimmst du ${p.s}-mal: ${eq(`${f('F')} = ${fmt(p.R)} N/mm · ${p.s} mm = ${f(`${fmt(F)} N`)}`)}`, Z(hebe(b, R), [`F = R · s = ${fmt(p.R)} N/mm · ${p.s} mm`, `F = ${fmt(F)} N`], { resultat: true })],
      [`b) Die Energie ist die Fläche unter der Geraden. Es ist ein Dreieck mit Breite ${l('s')} und Höhe ${f('F')}. Also Breite mal Höhe durch 2.`, c],
      [`Einsetzen: ${eq(`${w('W_p')} = ${f(`${fmt(F)} N`)} · ${l(`${p.s} mm`)} : 2 = ${fmt(W)} N·mm`)}`, Z(c, [`W_p = ${fmt(F)} N · ${p.s} mm : 2`, `W_p = ${fmt(W)} N·mm`])],
      [`Durch 1000 gibt N·m: ${eq(w(`W_p = ${fmt(W / 1000, 3)} N·m`))}`, Z(d, [`W_p = ${fmt(W / 1000, 3)} N·m`], { resultat: true })],
      [`Kontrolle mit der anderen Formel: R · s² : 2 = ${fmt(p.R)} · ${p.s}² : 2 = ${fmt((p.R * p.s * p.s) / 2)} N·mm. Beide Wege geben das Gleiche.`, Z(d, [`${fmt(p.R)} · ${p.s}² : 2 = ${fmt(W)} N·mm`])],
    ], { falle: DREIECK });
  },

  a6: (p) => {
    const s2 = p.k * p.s, q = p.k * p.k, W1 = (p.R * p.s * p.s) / 2000, W2 = (p.R * s2 * s2) / 2000, R = `R = ${fmt(p.R)} N/mm`;
    const a = feder(p.s, { R, F: 'F', Fw: fmt(p.R * p.s), W: 'W_p' });
    const b = feder(s2, { R, F: 'F', Fw: fmt(p.R * s2), s1: p.s, F1w: fmt(p.R * p.s), W: 'W_p = ?', sLab: `s = ${s2} mm` });
    // kleine Dreiecke zeigen: gx = 150, gy = 420, Endpunkt bei 80 % der Achsen (wie in B.feder)
    const kachel = dazu(tausche(b, ['W_p = ?', '']), (sv) => {
      const X = 320, Y = 152, n = p.k, P = (i: number, j: number) => `${150 + (X * i) / n},${420 - (Y * j) / n}`;
      for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
        sv.append(el('polygon', { points: `${P(i, j)} ${P(i + 1, j)} ${P(i + 1, j + 1)}`, fill: 'none', stroke: C.V, 'stroke-width': 2.5 }));
        if (j < i) sv.append(el('polygon', { points: `${P(i, j)} ${P(i, j + 1)} ${P(i + 1, j + 1)}`, fill: 'none', stroke: C.V, 'stroke-width': 2.5 }));
      }
    });
    return E([
      [gegGes(`${R}, zuerst ${l(`s_1 = ${p.s} mm`)}, dann ${l(`s = ${s2} mm`)}`, `a) wie ändert sich ${w('W_p')}? b) ${w('W_p')} bei ${s2} mm`), nurFeder(a)],
      [`Vorher: Bei ${l(`${p.s} mm`)} ist die Energie das orange Dreieck. Seine Höhe ist die Kraft ${f(`${fmt(p.R * p.s)} N`)}.`, a],
      [`Nachher: Der Weg ist ${p.k}-mal so lang. Die Kraft wächst mit und ist auch ${p.k}-mal so gross. Das Dreieck wird also breiter <b>und</b> höher.`, b],
      [`a) In das neue Dreieck passen ${q} alte Dreiecke. Die Energie ist darum <b>${q}-mal so gross</b> (${p.k} · ${p.k} = ${q}), nicht nur ${p.k}-mal.`, kachel],
      [`b) Einsetzen mit dem neuen Weg: ${eq(`${w('W_p')} = R · s² : 2 = ${fmt(p.R)} N/mm · (${s2} mm)² : 2 = ${fmt(W2 * 1000)} N·mm`)}`, Z(b, [`W_p = ${fmt(p.R)} N/mm · (${s2} mm)² : 2`, `W_p = ${fmt(W2 * 1000)} N·mm`])],
      [`Durch 1000: ${eq(w(`W_p = ${fmt(W2, 3)} N·m`))}`, Z(tausche(b, ['W_p = ?', `${fmt(W2, 3)} N·m`]), [`W_p = ${fmt(W2, 3)} N·m`], { resultat: true })],
      [`Kontrolle: Vorher waren es ${fmt(W1, 3)} N·m. Mal ${q} gibt ${fmt(q * W1, 3)} N·m. Das passt zu a).`, Z(kachel, [`${q} · ${fmt(W1, 3)} N·m = ${fmt(q * W1, 3)} N·m`])],
    ], { falle: `Die Energie auch nur mal ${p.k} rechnen. Der Weg steht im Quadrat.` });
  },

  af1: (p) => {
    const F1 = p.R * p.s, dF = p.R * p.ds, F2 = F1 + dF, s2 = p.s + p.ds, R = `R = ${fmt(p.R)} N/mm`;
    const a = feder(p.s, { R, F: 'F = ?', Fw: 'F = ?', linie: true, W: '' }), b = tausche(feder(p.s, { R, F: 'F', Fw: fmt(F1), linie: true, W: '' }), ['F', `F = ${fmt(F1)} N`]);
    const c = feder(s2, { R, F: 'F', sLab: `s = ${s2} mm`, s1: p.s, F1w: fmt(F1), Fw: '?', linie: true, W: '' });
    const X = (x: number) => 150 + (320 * x) / s2, Y = (x: number) => 420 - (152 * x) / s2;
    const stufe = (t: string, bild: Bild) => dazu(bild, (q) => {
      line(q, X(p.s), Y(p.s), X(s2), Y(p.s), { stroke: C.L, 'stroke-width': 4 });
      line(q, X(s2), Y(p.s), X(s2), Y(s2), { stroke: C.F, 'stroke-width': 4 });
      txt(q, X(s2) + 10, Y(p.s) + 18, `Δs = ${p.ds} mm`, { fill: C.L, 'font-weight': 700, 'font-size': 17, ...HALO });
      txt(q, X(s2) + 10, (Y(p.s) + Y(s2)) / 2 - 4, t, { fill: C.F, 'font-weight': 700, 'font-size': 17, ...HALO });
    });
    return E([
      [gegGes(`${R}, ${l(`s = ${p.s} mm`)}, danach ${l(`Δs = ${p.ds} mm`)} weiter`, `a) ${f('F')}, b) ${f('ΔF')}, c) ${f('F')} am Schluss, alles in N`), nurFeder(nurBis(a, 'mass'))],
      [`Die Kennlinie ist eine Gerade durch 0: gleich viel Weg, gleich viel Kraft dazu. ${R} heisst, jeder Millimeter braucht ${fmt(p.R)} N.`, hebe(a, R)],
      [`a) ${eq(`${f('F')} = R · s = ${fmt(p.R)} N/mm · ${l(`${p.s} mm`)} = ${f(`${fmt(F1)} N`)}`)}`, Z(b, [`F = ${fmt(p.R)} N/mm · ${p.s} mm`, `F = ${fmt(F1)} N`], { resultat: true })],
      [`b) Jetzt drückst du weiter. Gefragt ist nur, was <b>dazukommt</b>. Also nimmst du nur das zusätzliche Wegstück ${l('Δs')}, nicht den ganzen Weg.`, stufe('ΔF = ?', c)],
      [`${eq(`${f('ΔF')} = R · Δs = ${fmt(p.R)} N/mm · ${l(`${p.ds} mm`)} = ${f(`${fmt(dF)} N`)}`)}`, Z(stufe(`ΔF = ${fmt(dF)} N`, c), [`ΔF = ${fmt(p.R)} N/mm · ${p.ds} mm`, `ΔF = ${fmt(dF)} N`], { resultat: true })],
      [`c) Am Schluss wirken beide Teile zusammen: ${eq(`${f('F')} = ${fmt(F1)} N + ${fmt(dF)} N = ${f(`${fmt(F2)} N`)}`)}`, Z(stufe(`ΔF = ${fmt(dF)} N`, tausche(c, ['?', fmt(F2)])), [`F = ${fmt(F1)} N + ${fmt(dF)} N`, `F = ${fmt(F2)} N`], { resultat: true })],
      [`Kontrolle mit dem ganzen Weg: ${p.s} mm + ${p.ds} mm = ${s2} mm. ${fmt(p.R)} N/mm · ${s2} mm = ${fmt(F2)} N. Gleiches Resultat.`, Z(tausche(c, ['?', fmt(F2)]), [`${fmt(p.R)} N/mm · ${s2} mm = ${fmt(F2)} N`])],
    ]);
  },

  af2: (p) => {
    const s2 = p.s1 + p.ds, F1 = p.R * p.s1, F2 = p.R * s2, dF = F2 - F1, F3 = p.R * p.s3, k = { R: p.R, smax: p.s3 + 5 };
    const a = () => B.kennlinie({ R: p.R, s1: p.s1, s2, smax: k.smax }, { F1: fmt(F1), F2: fmt(F2) });
    const b = () => B.kennlinie({ R: p.R, s1: s2, s2: p.s3, smax: k.smax }, { F1: fmt(F2), F2: fmt(F3) });
    return E([
      [gegGes(`${f(`F_1 = ${fmt(F1)} N`)} bei ${l(`s_1 = ${p.s1} mm`)}, ${f(`F_2 = ${fmt(F2)} N`)} bei ${l(`s_2 = ${s2} mm`)}`, `a) Federrate R in N/mm, b) ${l('s')} bei ${f(`${fmt(F3)} N`)}`), a],
      [`Die Federrate ist die Steigung der Geraden: Wie viele Newton kommen pro Millimeter dazu? Dafür nimmst du die Unterschiede zwischen den zwei Punkten.`, steigung(a, k, p.s1, s2, 'Δs', 'ΔF')],
      [`Unterschiede rechnen: ${eq(`${f('ΔF')} = ${fmt(F2)} N − ${fmt(F1)} N = ${f(`${fmt(dF)} N`)}`)} und ${eq(`${l('Δs')} = ${s2} mm − ${p.s1} mm = ${l(`${p.ds} mm`)}`)}`, steigung(a, k, p.s1, s2, `${p.ds} mm`, `${fmt(dF)} N`)],
      [`a) ΔF = R · Δs umstellen, beide Seiten durch Δs: ${eq(`R = ${f(`${fmt(dF)} N`)} : ${l(`${p.ds} mm`)} = <b>${fmt(p.R)} N/mm</b>`)}`, Z(steigung(a, k, p.s1, s2, `${p.ds} mm`, `${fmt(dF)} N`), [`R = ΔF : Δs = ${fmt(dF)} N : ${p.ds} mm`, `R = ${fmt(p.R)} N/mm`], { resultat: true })],
      [`b) Jetzt umgekehrt: Die Kraft ${f(`${fmt(F3)} N`)} ist bekannt, der Weg gesucht. Geh im Diagramm von der Kraft waagrecht zur Geraden und dann nach unten.`, hebe(b, fmt(F3))],
      [`F = R · s umstellen, beide Seiten durch R: ${eq(`${l('s')} = ${f(`${fmt(F3)} N`)} : ${fmt(p.R)} N/mm = ${l(`${p.s3} mm`)}`)}`, Z(hebe(b, fmt(F3), String(p.s3)), [`s = F : R = ${fmt(F3)} N : ${fmt(p.R)} N/mm`, `s = ${p.s3} mm`], { resultat: true })],
      [`Kontrolle am ersten Punkt: ${fmt(F1)} N : ${p.s1} mm = ${fmt(p.R)} N/mm. Gleiche Federrate, also liegen beide Punkte auf der Geraden durch 0.`, Z(a, [`${fmt(F1)} N : ${p.s1} mm = ${fmt(p.R)} N/mm`])],
    ], { falle: 'Den Bruch verkehren. R steht in N/mm, also Newton durch Millimeter.' });
  },

  af3: (p) => {
    const s2 = p.s1 + p.ds, F1 = p.R * p.s1, F2 = p.R * s2, dF = p.R * p.ds, R = `R = ${p.R} N/mm`;
    const a = feder(s2, { R, F: 'F_2', sLab: `s_2 = ${s2} mm`, s1: p.s1, F1w: 'F_1', Fw: 'F_2', linie: true, W: '' });
    const X = (x: number) => 150 + (320 * x) / s2, Y = (x: number) => 420 - (152 * x) / s2;
    const strich = (von: number, t: string, farbe: string) => dazu(a, (q) => {
      line(q, X(s2), Y(von), X(s2), Y(s2), { stroke: farbe, 'stroke-width': 6 });
      txt(q, X(s2) + 12, (Y(von) + Y(s2)) / 2 + 6, t, { fill: farbe, 'font-weight': 700, 'font-size': 17, ...HALO });
      if (von) txt(q, (X(von) + X(s2)) / 2, Y(von) + 22, `Δs = ${p.ds} mm`, { fill: C.L, 'font-weight': 700, 'font-size': 17, 'text-anchor': 'middle', ...HALO });
      if (von) line(q, X(von), Y(von), X(s2), Y(von), { stroke: C.L, 'stroke-width': 4 });
    });
    return E([
      [gegGes(`${R}, ${l(`s_1 = ${p.s1} mm`)}, ${l(`Δs = ${p.ds} mm`)}, ${l(`s_2 = ${s2} mm`)}. Mia rechnet ΔF = ${F2} N`, `a) der Fehler, b) ${f('ΔF')} richtig`), nurFeder(a)],
      [`Lies zwei Zustände ab. Ventil geschlossen: ${l(`s_1`)} und ${f('F_1')}. Ventil offen: ${l('s_2')} und ${f('F_2')}. Gefragt ist, wie viel Kraft <b>dazukommt</b>.`, hebe(a, 'F_1')],
      [`Mia nimmt den ganzen Weg s_2. Das gibt die ganze Kraft von 0 bis oben: ${p.R} · ${s2} = ${F2} N. Das ist ${f('F_2')}, nicht die Änderung.`, strich(0, `Mia: ${F2} N`, '#8a93a0')],
      [`a) Der Fehler: Sie hat den <b>ganzen Federweg statt der Änderung</b> genommen. Schon im geschlossenen Ventil drückt die Feder mit F_1. Das kommt nicht neu dazu.`, strich(p.s1, 'ΔF = ?', C.F)],
      [`b) Nur das neue Wegstück zählt: ${eq(`${f('ΔF')} = R · Δs = ${p.R} N/mm · ${l(`${p.ds} mm`)} = ${f(`${dF} N`)}`)}`, Z(strich(p.s1, `ΔF = ${dF} N`, C.F), [`ΔF = ${p.R} N/mm · ${p.ds} mm`, `ΔF = ${dF} N`], { resultat: true })],
      [`Kontrolle: ${eq(`${f('F_2')} − ${f('F_1')} = ${F2} N − ${F1} N = ${dF} N`)}. Das ist genau ΔF.`, Z(strich(p.s1, `ΔF = ${dF} N`, C.F), [`F_1 = ${p.R} · ${p.s1} = ${F1} N`, `${F2} N − ${F1} N = ${dF} N`])],
    ], { falle: 'Bei einer Änderung mit dem ganzen Weg rechnen. Δ heisst immer: nur der Unterschied.' });
  },

  af4: (p) => {
    const s2 = p.s1 + p.ds, F1 = p.R * p.s1, F2 = p.R * s2, W = (F2 * s2) / 2, k = { R: p.R, smax: s2 + 10 };
    const b = () => B.kennlinie({ R: p.R, s1: p.s1, s2, smax: k.smax });
    return E([
      [gegGes(`die Kennlinie im Bild, zusammengedrückt um ${l(`${s2} mm`)}`, `a) Federrate R in N/mm, b) ${w('W_p')} in N·m`), b],
      [`Achsen lesen: Unten steht der Weg ${l('s in mm')}, links die Kraft ${f('F in N')}. Geh von ${l(`${s2} mm`)} hoch zur Geraden und dann nach links. Du liest ${f(`${fmt(F2)} N`)} ab.`, hebe(b, String(s2), fmt(F2))],
      [`a) Die Gerade geht durch 0. Darum reicht ein Punkt für die Steigung: ${eq(`R = ${f(`${fmt(F2)} N`)} : ${l(`${s2} mm`)} = <b>${fmt(p.R)} N/mm</b>`)}`, Z(steigung(b, k, 0, s2, '', ''), [`R = F : s = ${fmt(F2)} N : ${s2} mm`, `R = ${fmt(p.R)} N/mm`], { resultat: true })],
      [`b) Die Energie ist die Fläche unter der Geraden bis ${s2} mm. Das ist ein Dreieck: Breite mal Höhe durch 2.`, dreieck(b, k, s2, 'W_p')],
      [`Einsetzen: ${eq(`${w('W_p')} = ${f(`${fmt(F2)} N`)} · ${l(`${s2} mm`)} : 2 = ${fmt(W)} N·mm`)}`, Z(dreieck(b, k, s2, 'W_p'), [`W_p = ${fmt(F2)} N · ${s2} mm : 2`, `W_p = ${fmt(W)} N·mm`])],
      [`Durch 1000: ${eq(w(`W_p = ${fmt(W / 1000, 3)} N·m`))}`, Z(dreieck(b, k, s2, `${fmt(W / 1000, 3)} N·m`), [`W_p = ${fmt(W / 1000, 3)} N·m`], { resultat: true })],
      [`Kontrolle mit dem zweiten Punkt: ${fmt(F1)} N : ${p.s1} mm = ${fmt(p.R)} N/mm. Gleiches R, also richtig abgelesen.`, Z(hebe(b, String(p.s1), fmt(F1)), [`${fmt(F1)} N : ${p.s1} mm = ${fmt(p.R)} N/mm`])],
    ], { falle: DREIECK });
  },

  as6: (p) => {
    const s = p.F / p.R, L = p.L0 + s, s2 = p.L2 - p.L0, F2 = p.R * s2;
    const b = (o: { s?: string; L?: string; F?: string }) => () => zugfeder({ L0: p.L0, s }, { L0: `L_0 = ${p.L0} mm`, s: o.s ?? 's = ?', L: o.L ?? 'L = ?', F: o.F ?? `F = ${p.F} N` });
    const c = (o: { s?: string; F?: string }) => () => zugfeder({ L0: p.L0, s: s2 }, { L0: `L_0 = ${p.L0} mm`, s: o.s ?? 's = ?', L: `L = ${p.L2} mm`, F: o.F ?? 'F = ?' });
    return E([
      [gegGes(`${l(`L_0 = ${p.L0} mm`)}, R = ${p.R} kN/m, ${f(`F = ${p.F} N`)}, bei c) ${l(`L = ${p.L2} mm`)}`, `a) ${l('Federweg s')}, b) ${l('Länge L')}, c) ${f('F')}`), nurBis(b({}), 'bauteil')],
      [`Deine Skizze: oben die Feder ohne Kraft, unten mit Kraft. ${l('L_0')} und ${l('L')} sind ganze Längen. ${l('s')} ist nur das Stück, um das sie länger wird.`, hebe(b({}), 's = ?')],
      [`Einheit zuerst: 1 kN/m = 1000 N : 1000 mm = 1 N/mm. Also ist ${eq(`R = ${p.R} N/mm`)}. Für jeden Millimeter braucht es ${p.R} N.`, Z(b({}), [`R = ${p.R} kN/m = ${p.R} N/mm`])],
      [`a) F = R · s umstellen, beide Seiten durch R: ${eq(`${l('s')} = ${f(`${p.F} N`)} : ${p.R} N/mm = ${l(`${fmt(s)} mm`)}`)}`, Z(b({ s: `s = ${fmt(s)} mm` }), [`s = F : R = ${p.F} N : ${p.R} N/mm`, `s = ${fmt(s)} mm`], { resultat: true })],
      [`b) Eine Zugfeder wird länger, also addieren: ${eq(`${l('L')} = ${l('L_0')} + ${l('s')} = ${p.L0} mm + ${fmt(s)} mm = ${l(`${fmt(L)} mm`)}`)}`, Z(b({ s: `s = ${fmt(s)} mm`, L: `L = ${fmt(L)} mm` }), [`L = ${p.L0} mm + ${fmt(s)} mm = ${fmt(L)} mm`], { resultat: true })],
      [`c) Jetzt kennst du die ganze Länge. In F = R · s gehört aber der ${l('Federweg')}. Zieh L_0 ab: ${eq(`${l('s')} = ${p.L2} mm − ${p.L0} mm = ${l(`${s2} mm`)}`)}`, Z(c({ s: `s = ${s2} mm` }), [`s = L − L_0 = ${p.L2} − ${p.L0} = ${s2} mm`])],
      [`${eq(`${f('F')} = R · s = ${p.R} N/mm · ${s2} mm = ${f(`${fmt(F2)} N`)}`)}`, Z(c({ s: `s = ${s2} mm`, F: `F = ${fmt(F2)} N` }), [`F = ${p.R} N/mm · ${s2} mm`, `F = ${fmt(F2)} N`], { resultat: true })],
      [`Kontrolle: Bei c) ist die Feder um ${fmt(s2 - s)} mm länger als bei b). Das sind ${fmt((s2 - s) * p.R)} N mehr. ${p.F} N + ${fmt((s2 - s) * p.R)} N = ${fmt(F2)} N. Passt.`, c({ s: `s = ${s2} mm`, F: `F = ${fmt(F2)} N` })],
    ], { falle: 'Die ganze Länge L in F = R · s einsetzen. Dort gehört nur der Federweg s hinein.' });
  },

  as7: (p) => {
    const s = (p.F / p.R) * 1000, Ft = `F = ${fmt(p.F)} N`, R = `R = ${p.R} N/m`;
    const b = () => BA.anordnungen({ F: 'F', R });
    const an = (bild: Bild, texte: [number, number, string, string][]) => dazu(bild, (q) => texte.forEach(([x, y, t, c]) => wort(q, x, y, t, { fill: c, 'font-weight': 700, ...HALO })));
    // Rahmen um die Anordnung, um die es gerade geht (Mitte x)
    const rahmen = (bild: Bild, x: number, b0 = 92) => dazu(bild, (q) => q.append(el('rect', { x: x - b0, y: 12, width: 2 * b0, height: 286, rx: 10, fill: 'none', stroke: '#e0b400', 'stroke-width': 3 })));
    const eine = darunter(b, 90, vergleich([{ v: 0.4, t: `eine Feder allein: s = ${fmt(s)} mm`, farbe: C.L }]));
    const wege = darunter(b, 210, vergleich([{ v: 0.25, t: `1 (parallel): ${fmt(s / 2)} mm`, farbe: C.L }, { v: 1, t: `2 (Reihe): ${fmt(2 * s)} mm`, farbe: C.L }, { v: 0.75, t: `3 (gemischt): ${fmt(1.5 * s)} mm`, farbe: C.L }]));
    return E([
      [gegGes(`jede Feder ${R}, ${f(Ft)}`, `a) ${l('s_1')}, b) ${l('s_2')}, c) ${l('s_3')} in mm, d) Ersatz-Federrate für Anordnung 2`), nurBis(b, 'bauteil')],
      [`Frag bei jeder Feder: Welche Kraft trägt sie? Rechne darum zuerst eine Feder allein: ${eq(`${l('s')} = ${fmt(p.F)} N : ${p.R} N/m = ${fmt(p.F / p.R, 3)} m = ${l(`${fmt(s)} mm`)}`)}`, eine],
      [`a) Zwei Federn nebeneinander teilen sich die Last. Jede trägt nur ${f('F : 2')}. Halbe Kraft gibt halben Weg: ${eq(`${l('s_1')} = ${fmt(s)} mm : 2 = ${l(`${fmt(s / 2)} mm`)}`)}`, Z(rahmen(an(b, [[50, 108, 'F:2', C.F], [190, 108, 'F:2', C.F]]), 120), [`s_1 = ${fmt(s)} mm : 2 = ${fmt(s / 2)} mm`], { resultat: true })],
      [`b) Hintereinander geht die ganze Kraft durch beide Federn. Jede dehnt sich um ${fmt(s)} mm. Die Wege addieren sich: ${eq(`${l('s_2')} = ${fmt(s)} mm + ${fmt(s)} mm = ${l(`${fmt(2 * s)} mm`)}`)}`, Z(rahmen(an(b, [[348, 108, 'F', C.F], [348, 188, 'F', C.F]]), 320), [`s_2 = ${fmt(s)} mm + ${fmt(s)} mm = ${fmt(2 * s)} mm`], { resultat: true })],
      [`c) Oben ist es wie bei 1, unten hängt eine einzelne Feder. Also beide Wege zusammenzählen: ${eq(`${l('s_3')} = ${fmt(s / 2)} mm + ${fmt(s)} mm = ${l(`${fmt(1.5 * s)} mm`)}`)}`, Z(rahmen(an(b, [[440, 108, 'F:2', C.F], [580, 108, 'F:2', C.F], [538, 196, 'F', C.F]]), 510), [`s_3 = ${fmt(s / 2)} mm + ${fmt(s)} mm = ${fmt(1.5 * s)} mm`], { resultat: true })],
      [`d) Anordnung 2 gibt bei gleicher Kraft den doppelten Weg. Sie ist also halb so hart: ${eq(`R_ges = <b>R : 2</b> = ${fmt(p.R / 2)} N/m`)}`, Z(rahmen(b, 320), [`R_ges = F : (2 · s) = R : 2`, `R_ges = ${fmt(p.R / 2)} N/m`], { resultat: true })],
      [`Kontrolle: ${fmt(p.F)} N : ${fmt(p.R / 2)} N/m = ${fmt((2 * s) / 1000, 3)} m = ${fmt(2 * s)} mm. Das ist genau s_2. Und die Reihenfolge stimmt: parallel ist hart, Reihe ist weich.`, wege],
    ], { falle: 'In Reihe die Kraft teilen. Sie geht aber ganz durch jede Feder. Nur nebeneinander teilt sie sich.' });
  },

  as8: (p) => {
    const M = [100, 200, 300, 400, 500, 600], weg = (i: number) => p.c * (i + 1) + (i >= p.z ? 0.5 * p.c * (i - p.z + 1) : 0);
    const F3 = 0.3 * g, s3 = 3 * p.c, R = F3 / s3, sx = (p.mx / 100) * p.c, Lx = p.L0 + sx;
    const laenge = (o: { s: string; L: string; F: string }, st = s3) => () => zugfeder({ L0: p.L0, s: st }, { L0: `L_0 = ${p.L0} mm`, ...o });
    const punkte = (bis: 'gerade' | 'alle'): Bild => () => {
      const s = BA.messpunkte([[0, 0], ...M.map((m, i) => [weg(i), (m / 1000) * g] as [number, number])], p.z + 1);
      if (bis === 'gerade') Array.from(s.children).forEach((e) => { if ((e.tagName === 'circle' && e.getAttribute('fill') === C.F) || (e.tagName === 'polyline') || e.textContent === 'überdehnt') e.remove(); });
      return s;
    };
    return E([
      [gegGes(`die Messreihe, ${l(`L_0 = ${p.L0} mm`)} (bei 0 g), g = 9,81 m/s²`, `a) ${l('s')} bei 300 g, b) R, c) ab wann überdehnt, d) Masse bei ${l(`L = ${fmt(Lx, 1)} mm`)}`), nurBis(laenge({ s: '', L: '', F: '' }), 'bauteil')],
      [`Achtung: In der Tabelle steht die ganze Länge ${l('L')}. Für die Federrate brauchst du den Federweg ${l('s')}, also nur die Verlängerung.`, hebe(laenge({ s: 's = ?', L: `L = ${p.L0 + s3} mm`, F: '300 g' }), 's = ?')],
      [`a) Zieh die Länge ohne Masse ab: ${eq(`${l('s')} = ${p.L0 + s3} mm − ${p.L0} mm = ${l(`${s3} mm`)}`)}`, Z(laenge({ s: `s = ${s3} mm`, L: `L = ${p.L0 + s3} mm`, F: '300 g' }), [`s = ${p.L0 + s3} − ${p.L0} = ${s3} mm`], { resultat: true })],
      [`b) Gramm sind keine Kraft. Zuerst in kg, dann mal g: ${eq(`${f('F')} = 0,3 kg · 9,81 m/s² = ${f(`${fmt(F3, 3)} N`)}`)}`, Z(laenge({ s: `s = ${s3} mm`, L: `L = ${p.L0 + s3} mm`, F: `F = ${fmt(F3, 3)} N` }), [`F = 0,3 kg · 9,81 m/s² = ${fmt(F3, 3)} N`])],
      [`Kraft durch Weg gibt die Steigung der Geraden: ${eq(`R = ${f(`${fmt(F3, 3)} N`)} : ${l(`${s3} mm`)} = <b>${fmt(R, 3)} N/mm</b>`)}`, Z(punkte('gerade'), [`R = F : s = ${fmt(F3, 3)} N : ${s3} mm`, `R = ${fmt(R, 3)} N/mm`], { resultat: true })],
      [`c) Bis ${M[p.z - 1]} g kommen pro 100 g immer ${p.c} mm dazu. Bei <b>${M[p.z]} g</b> sind es plötzlich ${fmt(weg(p.z) - weg(p.z - 1), 1)} mm. Der Punkt verlässt die Gerade, die Feder ist überdehnt.`, punkte('alle')],
      [`d) Wieder zuerst der Federweg: ${eq(`${l('s')} = ${fmt(Lx, 1)} mm − ${p.L0} mm = ${l(`${fmt(sx, 1)} mm`)}`)}. Das liegt noch auf der Geraden.`, Z(laenge({ s: `s = ${fmt(sx, 1)} mm`, L: `L = ${fmt(Lx, 1)} mm`, F: 'm = ?' }, sx), [`s = ${fmt(Lx, 1)} − ${p.L0} = ${fmt(sx, 1)} mm`])],
      [`${p.c} mm gehören zu 100 g: ${eq(`m = ${fmt(sx, 1)} mm : ${p.c} mm · 100 g = <b>${p.mx} g</b>`)}`, Z(laenge({ s: `s = ${fmt(sx, 1)} mm`, L: `L = ${fmt(Lx, 1)} mm`, F: `m = ${p.mx} g` }, sx), [`m = ${fmt(sx, 1)} mm : ${p.c} mm · 100 g`, `m = ${p.mx} g`], { resultat: true })],
      [`Kontrolle mit R: ${fmt(R, 3)} N/mm · ${fmt(sx, 1)} mm = ${fmt(R * sx)} N. Und ${fmt(p.mx / 1000, 3)} kg · 9,81 m/s² = ${fmt((p.mx / 1000) * g)} N. Das passt.`, Z(punkte('alle'), [`R · s = ${fmt(R * sx)} N`, `m · g = ${fmt((p.mx / 1000) * g)} N`])],
    ], { falle: 'Mit der ganzen Länge L statt mit dem Federweg s rechnen, oder Gramm als Kraft einsetzen.' });
  },

  as12: (p) => {
    const F1 = (p.F * 1000) / p.n, R = F1 / p.s, Fr = (F1 * (p.n - 1)) / 1000, Ft = `F = ${fmt(p.F)} kN`, st = `s = ${p.s} mm`;
    const b = (Fe: string, F = Ft): Bild => () => {
      const s = BP.federnGemeinsam(p.n, { F, Fe, s: st });
      Array.from(s.querySelectorAll('text')).find((e) => e.textContent?.startsWith('jede Feder'))?.remove();
      return s;
    };
    const kaputt = (F: string) => dazu(b(`${fmt(F1)} N`, F), (q) => {
      const x = 90 + (420 / p.n) * (p.n - 0.5);
      [[-20, 78, 20, 152], [20, 78, -20, 152]].forEach(([a, y1, c, y2]) => line(q, x + a, y1, x + c, y2, { stroke: '#c62828', 'stroke-width': 5 }));
    });
    return E([
      [gegGes(`${p.n} gleiche Federn, zusammen ${f(Ft)}, ${l(st)}`, `a) Kraft einer Feder in N, b) R einer Feder in N/mm, c) Andruckkraft mit ${p.n - 1} Federn in kN`), nurBis(b('F_1 = ?'), 'mass')],
      [`Alle Federn stehen <b>nebeneinander</b> zwischen Deckel und Platte. Der Weg ist bei allen gleich. Die Kraft teilen sie sich.`, hebe(b('F_1 = ?'), 'F_1 = ?', st)],
      [`a) Zuerst kN in N: ${fmt(p.F)} kN = ${fmt(p.F * 1000)} N. Dann gleichmässig verteilen: ${eq(`${f('F_1')} = ${fmt(p.F * 1000)} N : ${p.n} = ${f(`${fmt(F1)} N`)}`)}`, Z(b(`F_1 = ${fmt(F1)} N`), [`F_1 = ${fmt(p.F * 1000)} N : ${p.n}`, `F_1 = ${fmt(F1)} N`], { resultat: true })],
      [`b) Jetzt schaust du nur noch <b>eine</b> Feder an. Diese ${fmt(F1)} N drücken sie um ${p.s} mm zusammen. F_1 = R · s, also R = F_1 : s.`, hebe(b(`F_1 = ${fmt(F1)} N`), `F_1 = ${fmt(F1)} N`, st)],
      [`${eq(`R = ${f(`${fmt(F1)} N`)} : ${l(`${p.s} mm`)} = <b>${fmt(R)} N/mm</b>`)}`, Z(b(`F_1 = ${fmt(F1)} N`), [`R = ${fmt(F1)} N : ${p.s} mm`, `R = ${fmt(R)} N/mm`], { resultat: true })],
      [`c) Eine Feder bricht. Die Platte bleibt am gleichen Ort, also bleibt s gleich. Darum drückt jede andere Feder genau gleich stark wie vorher.`, kaputt('F = ?')],
      [`Es fehlt nur ein Teil: ${eq(`${f('F')} = ${p.n - 1} · ${fmt(F1)} N = ${f(`${fmt(Fr)} kN`)}`)}`, Z(kaputt(`F = ${fmt(Fr)} kN`), [`F = ${p.n - 1} · ${fmt(F1)} N = ${fmt(Fr)} kN`], { resultat: true })],
      [`Kontrolle: ${fmt(p.F)} kN − ${fmt(F1 / 1000)} kN = ${fmt(Fr)} kN. Es fehlt genau die Kraft einer Feder.`, Z(kaputt(`F = ${fmt(Fr)} kN`), [`${fmt(p.F)} kN − ${fmt(F1 / 1000)} kN = ${fmt(Fr)} kN`])],
    ]);
  },

  as13: (p) => {
    const F = (p.R * p.L0) / 10, m = F / g, sc = fmt(p.L0 / 10);
    const b = (s: string, Ft: string): Bild => () => zugfeder({ L0: p.L0, s: p.L0 }, { L0: `L_0 = ${p.L0} mm`, s, L: `L = ${2 * p.L0} mm`, F: Ft });
    const zu = b(`s = ${p.L0} mm`, `F = ${fmt(F, 1)} N`);
    return E([
      [gegGes(`${l(`L_0 = ${p.L0} mm`)}, R = ${p.R} N/cm, Feder doppelt so lang, g = 9,81 m/s²`, `a) ${f('F')} in N, b) m in kg, c) Folge der Überlast`), nurBis(b('s = ?', 'F = ?'), 'bauteil')],
      [`«Doppelt so lang» heisst: ${l(`L = 2 · ${p.L0} mm = ${2 * p.L0} mm`)}. Skizziere die Feder vorher und nachher untereinander.`, nurBis(b('s = ?', 'F = ?'), 'mass')],
      [`Für die Kraft zählt nur, um wie viel sie länger wurde: ${eq(`${l('s')} = ${2 * p.L0} mm − ${p.L0} mm = ${l(`${p.L0} mm`)}`)}. Der Federweg ist also gleich L_0.`, hebe(b(`s = ${p.L0} mm`, 'F = ?'), `s = ${p.L0} mm`)],
      [`Einheit anpassen: R steht in N pro <b>cm</b>. Darum muss auch s in cm stehen: ${l(`${p.L0} mm = ${sc} cm`)}.`, Z(b(`s = ${p.L0} mm`, 'F = ?'), [`s = ${p.L0} mm : 10 = ${sc} cm`])],
      [`a) ${eq(`${f('F')} = R · s = ${p.R} N/cm · ${sc} cm = ${f(`${fmt(F, 1)} N`)}`)}`, Z(zu, [`F = ${p.R} N/cm · ${sc} cm`, `F = ${fmt(F, 1)} N`], { resultat: true })],
      [`b) Der Sack zieht mit seiner Gewichtskraft F = m · g. Beide Seiten durch g: ${eq(`m = ${fmt(F, 1)} N : 9,81 m/s² = <b>${fmt(m)} kg</b>`)}`, Z(zu, [`m = F : g = ${fmt(F, 1)} N : 9,81 m/s²`, `m = ${fmt(m)} kg`], { resultat: true })],
      [`c) F = R · s gilt nur im elastischen Bereich. Darüber hinaus <b>bleibt die Feder länger</b>. Ohne Last zeigt der Zeiger nicht mehr 0 an, die Waage zeigt immer falsch.`, () => gross(BA.messpunkte([[0, 0], [10, 10], [20, 20], [30, 30], [45, 38], [70, 44]], 4), T)],
      [`Kontrolle mit g ≈ 10: ${fmt(m)} kg wiegen rund ${fmt(m * 10)} N. Das liegt nahe bei ${fmt(F, 1)} N. Die Masse stimmt.`, Z(zu, [`${fmt(m)} kg · 10 m/s² ≈ ${fmt(m * 10)} N`])],
    ], { falle: 'N/cm mit mm mischen, oder als Federweg 2 · L_0 nehmen.' });
  },
};
