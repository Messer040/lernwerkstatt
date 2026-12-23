// Bild-Erklärung Karte «Nur ein Bereich»: eb9–eb11.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, ref } from '../../../core/draw/svg';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { bild, kante, linie, ring } from '../bemassung/erklaerung-bilder';
import { band, gruen, punkt, wo } from '../bezuege/erklaerung-bilder';
import { fenster, imBereich, kufenLaenge, schiefMax } from './aufgaben';
import * as B from './bilder';
import { antwort, h, kasten, tab } from './erklaerung-bilder';

const zwei = (n: number) => (n / 100).toFixed(2).replace('.', ',');
const spann = (w: number[]) => Math.max(...w) - Math.min(...w);

/** Stücke der Kufe von K bis L nachfahren (Koordinaten wie kufe() in bilder.ts). */
const stuecke = (b: Bild, k: B.Kufe, welche: 'gerade' | 'rund' | 'alle', nummern = false): Bild => dazu(b, (s) => {
  const e = 4, xK = 100, yo = 120, r1 = k.R1 * e, r2 = k.R2 * e, xc = xK + k.l1 * e, xv = xc + r1, y1 = yo + r1, y2 = y1 + k.l2 * e, ys = y2 + r2, q = Math.SQRT1_2;
  const t: [boolean, string, number, number][] = [[false, `M${xK} ${yo}H${xc}`, xK + 14, yo + 24], [true, `M${xc} ${yo}A${r1} ${r1} 0 0 1 ${xv} ${y1}`, xc + r1 * q + 18, y1 - r1 * q - 8], [false, `M${xv} ${y1}V${y2}`, xv - 20, (y1 + y2) / 2]];
  if (k.R2) t.push([true, `M${xv} ${y2}A${r2} ${r2} 0 0 0 ${xv + r2} ${ys}`, xv + r2 * (1 - q) + 15, ys - r2 * (1 - q) - 13], [false, `M${xv + r2} ${ys}H${xv + r2 + k.l3 * e}`, xv + r2 + k.l3 * 2, ys + 24]);
  t.forEach(([rund, d]) => { if (welche === 'alle' || (welche === 'rund') === rund) s.append(el('path', { d, fill: 'none', stroke: rund ? C.R : C.V, 'stroke-width': 7, 'stroke-opacity': 0.8 })); });
  if (nummern) t.forEach(([, , x, y], i) => { s.append(el('circle', { cx: x, cy: y, r: 12, fill: C.V })); wo(s, x, y + 6, String(i + 1), '#fff', 'middle'); });
});

/** Messuhr-Kurve mit einem Band von Stelle i0 bis i1. */
const kurve = (w: number[], i0: number, i1: number, text: string): Bild => bild(300, 'Verlauf der Messwerte', (s) => {
  const dx = 480 / (w.length - 1), k = 170 / Math.max(...w), X = (i: number) => 80 + i * dx, Y = (v: number) => 220 - v * k, q = w.slice(i0, i1 + 1), a = Math.min(...q), b = Math.max(...q);
  band(s, X(i0), Y(b), X(i1) - X(i0), Y(a) - Y(b));
  linie(s, 80, 220, 575, 220, 1.6); w.forEach((_, i) => { linie(s, X(i), 220, X(i), 227, 1.4); if (i % 2 === 0) wo(s, X(i), 248, String(i * 100), C.GRAU, 'middle'); });
  s.append(el('polyline', { points: w.map((v, i) => `${X(i)},${Y(v)}`).join(' '), fill: 'none', stroke: C.L, 'stroke-width': 3 }));
  w.forEach((v, i) => punkt(s, X(i), Y(v), i >= i0 && i <= i1 && (v === a || v === b) ? C.V : C.L, i >= i0 && i <= i1 && (v === a || v === b) ? 7 : 4));
  wo(s, 320, 282, text, C.V, 'middle');
});
const rahmen = (o: string, u: string, gelb: 0 | 1 | 2): Bild => bild(210, 'Toleranzrahmen und Tisch', (s) => {
  B.kombiRahmen(s, 250, 14, o, u, 'A');
  if (gelb) s.append(el('rect', { x: 279, y: gelb === 1 ? 13 : 43, width: 86, height: 32, fill: 'none', stroke: '#e0b400', 'stroke-width': 4, rx: 4 }));
  kante(s, 'M90,120 H550 V160 H90 Z'); gruen(s, 94, 160, 546, 160); wo(s, 562, 166, 'A', C.M);
  if (gelb === 1) linie(s, 94, 120, 546, 120, 6, { stroke: C.V });
  if (gelb === 2) { linie(s, 94, 120, 246, 120, 6, { stroke: C.V }); linie(s, 260, 106, 360, 106, 2.4, { stroke: C.V, 'marker-end': ref(s, 'V') }); wo(s, 170, 192, '200 mm', C.V, 'middle'); wo(s, 372, 112, 'überall'); }
});
const schief = (L: number, tt: number, tg: number, welche: 0 | 1 | 2): Bild => bild(280, 'Schiefer Tisch', (s) => {
  const n = L / 200, dx = 440 / n, y = (q: number) => 220 - (150 * q) / Math.max(n * tt, tg), X = (i: number) => 80 + i * dx;
  linie(s, 80, 220, 540, 220, 1.6);
  for (let i = 0; i < n; i++) { if (welche !== 1) { s.append(el('path', { d: `M${X(i)},${y(i * tt)} H${X(i + 1)} V${y((i + 1) * tt)}`, fill: 'none', 'stroke-width': 1.6, stroke: C.GRAU })); wo(s, X(i + 1) + 7, (y(i * tt) + y((i + 1) * tt)) / 2 + 12, h(tt), C.V); } }
  for (let i = 0; i <= n; i++) wo(s, X(i), 248, String(i * 200), C.GRAU, 'middle');
  linie(s, 80, 220, 520, y(n * tt), 4, { stroke: C.L });
  if (welche) { linie(s, 80, y(tg), 540, y(tg), 2.4, { stroke: '#d32f2f', 'stroke-dasharray': '10 5' }); wo(s, 90, y(tg) - 8, `ganze Länge: ${h(tg)}`, '#d32f2f'); }
});

export const BEREICH: SchrittMap = {
  eb9: (p) => {
    const k = p as B.Kufe & { t: number }, b: Bild = () => B.kufe({ ...k, wert: h(k.t) }), lang = k.R2 > 0, ger = [k.l1, k.l2, k.l3].filter(Boolean), G = ger.reduce((a, c) => a + c, 0), bo = [k.R1, k.R2].filter(Boolean), z = (r: number) => fmt((Math.PI * r) / 2, 2);
    const BO = Math.round(bo.reduce((a, r) => a + Math.round(Math.PI * r * 50) / 100, 0) * 100) / 100, L = fmt(kufenLaenge(k), 1);
    return E([
      [gegGes(`${ger.map((x) => `${x} mm`).join(', ')} gerade; ${k.R1 === k.R2 ? `2× R${k.R1}` : bo.map((r) => `R${r}`).join(' und ')} als Viertelkreis`, 'Zahl der Stücke und Länge der Kontur von K bis L'), b],
      [`a) Leg den Finger auf K und fahr bis L. Jedes Mal, wenn gerade und rund wechseln, beginnt ein neues Stück. Es sind <b>${lang ? 5 : 3}</b> Stücke.`, stuecke(b, k, 'alle', true)],
      [`b) Zähl zuerst nur die geraden Stücke zusammen: ${eq(`${ger.join(' + ')} = ${G} mm`)}`, mitZeilen(stuecke(b, k, 'gerade'), [`${ger.join(' + ')} = ${G} mm`])],
      [`Jetzt die Rundungen. Ein ganzer Kreis ist 2 · π · R lang, ein Viertel davon also π · R : 2. ${k.R1 === k.R2 ? `Bei R${k.R1}: ${z(k.R1)} mm, und das zweimal.` : bo.map((r) => `Bei R${r}: ${z(r)} mm.`).join(' ')} Der Radius selber ist nicht die Länge des Bogens.`, mitZeilen(stuecke(b, k, 'rund'), bo.map((r) => `π · ${r} : 2 = ${z(r)} mm`))],
      [`Zähl beides zusammen: ${eq(`${G} + ${bo.map(z).join(' + ')} = <b>${L} mm</b>`)}. So lang muss das Dichtband sein.`, mitZeilen(stuecke(b, k, 'alle'), [`${G} + ${fmt(BO, 2)} = ${L} mm`], { resultat: true })],
      [`Kontrolle: Mit den Ecken statt der Rundungen wäre der Weg ${G + 2 * (k.R1 + k.R2)} mm lang. Der Bogen kürzt jede Ecke ab. ${L} ist etwas kleiner, das passt.`, dazu(stuecke(b, k, 'alle'), (s) => { const e = 4, xc = 100 + k.l1 * e, xv = xc + k.R1 * e, y1 = 120 + k.R1 * e, y2 = y1 + k.l2 * e; const w = `M${xc} 120H${xv}V${y1}${k.R2 ? `M${xv} ${y2}V${y2 + k.R2 * e}H${xv + k.R2 * e}` : ''}`; s.append(el('path', { d: w, fill: 'none', stroke: '#d32f2f', 'stroke-width': 3, 'stroke-dasharray': '8 5' })); })],
      [`c) UF macht aus den ${lang ? 'fünf' : 'drei'} Stücken eine einzige Fläche: <b>${antwort('eb9', p, 2)}</b> Mit getrennten Zonen (SZ) dürfte an jedem Übergang ein Absatz sein. Das Band läge nicht sauber.`, kasten(b, [426, 26, 104, 27])],
      [`d) K und L sind Anfang und Ende. Links von K hat der Bereich noch nicht begonnen: <b>${antwort('eb9', p, 3)}</b> Dort gelten die übrigen Angaben der Zeichnung.`, dazu(ring(b, 100, 120, 13), (s) => linie(s, 50, 120, 86, 120, 8, { stroke: C.GRAU }))],
    ]);
  },
  eb10: (p) => {
    const w = p.w as number[], s0 = spann(w), [f, i] = fenster(w), L = p.L as number, tg = p.tg as number, tt = p.tt as number, n = L / 200, q = w.slice(i, i + 3), voll = tt * n, m = schiefMax(L, tg, tt), mx = Math.max(...q), mn = Math.min(...q);
    const o = h(tg), u = `${h(tt)}/200`, lok = w.slice(0, -2).map((_, j) => zwei(spann(w.slice(j, j + 3))));
    return E([
      [gegGes(`Tisch ${L} mm lang; ganze Länge ${o} mm, je 200 mm nur ${h(tt)} mm; Tabelle mit ${w.length} Werten`, 'Eintrag im Rahmen, beide Abweichungen, Urteil, höchster Anstieg'), bild(120, 'Tisch', (s) => { kante(s, 'M90,30 H550 V70 H90 Z'); gruen(s, 94, 70, 546, 70); wo(s, 562, 76, 'A', C.M); wo(s, 320, 100, `${L} mm`, C.L, 'middle'); })],
      [`a) Das Grosse kommt zuerst: oben der Wert für die ganze Länge, <b>${o}</b>. Er hat keinen Zusatz.`, rahmen(o, '?', 1)],
      [`Darunter kommt der Wert für die Teillänge: <b>${u}</b>. Lies «${h(tt)} auf je 200». Im Wertfeld steht also: <b>${antwort('eb10', p, 0)}</b>.`, rahmen(o, u, 2)],
      [`b) Ganze Länge: Nimm aus allen Werten den grössten und den kleinsten. ${eq(`${zwei(Math.max(...w))} − ${zwei(Math.min(...w))} = <b>${zwei(s0)} mm</b>`)}`, mitZeilen(kurve(w, 0, w.length - 1, 'alle Werte'), [`${zwei(Math.max(...w))} − ${zwei(Math.min(...w))} = ${zwei(s0)} mm`], { resultat: true })],
      [`c) 200 mm sind drei Werte nebeneinander, nicht zwei. Schieb ein Fenster über die Kurve und rechne jedes Mal grösster minus kleinster: ${lok.join('; ')}.`, kurve(w, 0, 2, 'erstes Fenster: 0 bis 200')],
      [`Das schlechteste Fenster liegt bei ${i * 100} bis ${i * 100 + 200} mm: ${eq(`${zwei(mx)} − ${zwei(mn)} = <b>${zwei(f)} mm</b>`)}`, mitZeilen(kurve(w, i, i + 2, `Fenster ${i * 100} bis ${i * 100 + 200}`), [`${zwei(mx)} − ${zwei(mn)} = ${zwei(f)} mm`], { resultat: true })],
      [`d) Beide Grenzen müssen halten. Ganze Länge: ${zwei(s0)} ${s0 > tg ? '>' : '≤'} ${zwei(tg)}. Teillänge: ${zwei(f)} ${f > tt ? '>' : '≤'} ${zwei(tt)}. Urteil: <b>${antwort('eb10', p, 3)}</b>.`, tab([['', 'gemessen', 'erlaubt', 'Urteil'], ['ganze Länge', zwei(s0), zwei(tg), s0 > tg ? 'zu viel' : 'gut'], ['200 mm', zwei(f), zwei(tt), f > tt ? 'zu viel' : 'gut']], [140, 120, 110, 110], [s0 > tg ? '1,3' : '', f > tt ? '2,3' : ''])],
      [`e) Der schiefe Tisch steigt auf je 200 mm höchstens ${h(tt)} mm. In ${L} mm stecken ${n} solche Stücke: ${eq(`${n} · ${h(tt)} = ${h(voll)} mm`)}`, mitZeilen(schief(L, tt, tg, 0), [`${n} · ${h(tt)} = ${h(voll)} mm`])],
      [`Auch die ganze Länge hat eine Grenze: ${o} mm. Die kleinere Zahl gewinnt. Er darf höchstens <b>${h(m)} mm</b> ansteigen. ${voll > tg ? 'Die ganze Länge bremst zuerst.' : 'Die Teillänge bremst zuerst.'}`, mitZeilen(schief(L, tt, tg, 2), [`${h(voll)} oder ${o}: höchstens ${h(m)} mm`], { resultat: true })],
      [`Kontrolle: ${h(m)} : ${n} ergibt ${(m * 10) % n ? 'rund ' : ''}${fmt(m / n / 100, 3)} mm auf je 200 mm. Erlaubt sind ${h(tt)} mm. Und ${h(m)} ist nicht mehr als ${o}. Beide Grenzen halten.`, tab([['', 'Anstieg', 'erlaubt'], [`${L} mm`, h(m), o], ['200 mm', fmt(m / n / 100, 3), h(tt)]], [140, 130, 130])],
    ]);
  },
  eb11: (p) => {
    const { a, b: br, t } = p as { a: number; b: number; t: number }, w = p.w as number[], iw = imBereich(w, a, br), inn = spann(iw), mx = Math.max(...iw), mn = Math.min(...iw), ganz = spann(w.slice(1)), gut = inn <= t, e = a + br;
    const b: Bild = () => B.leisteBereich({ a, b: br, wert: h(t) }), X = (x: number) => 70 + 4.4 * x;
    const werte = (g: (x: number) => boolean): Bild => { const r = [1, 2, 3, 4, 5, 6, 7, 8, 9]; return tab([['x', ...r.map((x) => String(x * 10))], ['mm', ...r.map((x) => zwei(w[x]))]], [54, ...r.map(() => 62)], r.filter((x) => g(x * 10)).map((x) => `1,${x}`), r.filter((x) => x * 10 < a || x * 10 > e).map((x) => `1,${x}`)); };
    const drin = (x: number) => x >= a && x <= e;
    return E([
      [gegGes(`Bereich beginnt bei ${a} mm und ist ${br} mm lang; Toleranz ${h(t)} mm zu A; Tabelle`, 'Ende des Bereichs, Abweichung im Bereich, Urteil'), dazu(b, (s) => linie(s, X(a), 152, X(e), 152, 9, { stroke: '#e0b400', 'stroke-opacity': 0.55 }))],
      [`a) Geh von der linken Kante aus. Zuerst ${a} mm bis zum Anfang, dann ${br} mm Bereich: ${eq(`${a} + ${br} = <b>${e} mm</b>`)}`, mitZeilen(ring(ring(b, X(a / 2), 285, 24, 18), X(a + br / 2), 285, 24, 18), [`x = ${a} + ${br} = ${e} mm`], { resultat: true })],
      [`Such in der Tabelle nur die Werte von x = ${a} bis x = ${e}. Die anderen gehören nicht zur Laufbahn. Streiche sie durch.`, werte(drin)],
      [`b) Nimm davon den grössten und den kleinsten: ${eq(`${zwei(mx)} − ${zwei(mn)} = <b>${zwei(inn)} mm</b>`)}`, mitZeilen(werte((x) => drin(x) && (w[x / 10] === mx || w[x / 10] === mn)), [`${zwei(mx)} − ${zwei(mn)} = ${zwei(inn)} mm`], { resultat: true })],
      [`c) Vergleiche mit dem Rahmen: ${zwei(inn)} ${gut ? '≤' : '>'} ${zwei(t)}. Urteil: <b>${antwort('eb11', p, 2)}</b>.`, mitZeilen(b, [`${zwei(inn)} mm ${gut ? '≤' : '>'} ${zwei(t)} mm`], { resultat: true })],
      [`Kontrolle: Mit allen Werten kämen ${zwei(ganz)} mm heraus. Das ist mehr, weil die Ränder nicht so genau sind. Dort läuft der Schlitten nie, also zählt es nicht.`, dazu(b, (s) => { linie(s, X(3), 160, X(a), 160, 7, { stroke: C.GRAU, 'stroke-opacity': 0.8 }); linie(s, X(e), 160, X(97), 160, 7, { stroke: C.GRAU, 'stroke-opacity': 0.8 }); })],
      [`d) Schau die ${a} und die ${br} an: Beide stehen im Kästchen, ohne ±. Der Bereich ist nur ein Ort zum Messen, darum ist er genau festgelegt: <b>${antwort('eb11', p, 3)}</b>.`, ring(ring(b, X(a / 2), 285, 24, 18), X(a + br / 2), 285, 24, 18)],
      [`e) «${h(t)}/${br}» nennt eine Länge, aber keinen Anfang. Das Stück darf überall liegen: <b>${antwort('eb11', p, 4)}</b>. Du schiebst es über die ganze Leiste, und es muss immer stimmen.`, bild(190, 'Teillänge verschieben', (s) => { kante(s, 'M70,110 H510 V170 H70 Z'); for (const [x, y] of [[74, 98], [160, 66], [506 - 4.4 * br, 34]]) { linie(s, x, y, x + 4.4 * br, y, 6, { stroke: C.V }); wo(s, x + 2.2 * br, y - 7, `${br} mm`, C.V, 'middle'); } })],
    ]);
  },
};
