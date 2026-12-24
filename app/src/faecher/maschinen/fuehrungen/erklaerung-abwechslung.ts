// Bild-Erklärung «Abwechslung» (fu34–fu38): Punktetabelle, Reibungszahlen, Messreihe, Schwalbenschwanz, Steigung.
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, drehsinn, el, gross, kraft, line, massH, massV, ref, txt } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, v } from '../../../core/text';
import { fmt, parseZahl } from '../../../core/zahl';
import { tafel } from '../getriebearten/erklaerung-bilder';
import { balken } from '../uebersetzung/erklaerung-bilder';
import { ABWECHSLUNG } from './abwechslung';
import * as A from './bilder-abwechslung';
import { feder, frage, hub, kante, kontakt, rahmen, ring } from './erklaerung-bilder';

const res = { resultat: true }, M20 = { 'font-size': 20, 'text-anchor': 'middle' };
const ge = (x: number, d?: number) => (Math.abs(x - parseZahl(fmt(x, d))) < 1e-9 ? '=' : '≈');
/** Richtige Antwort der k-ten Frage im Wortlaut. */
const R = (id: string, p: unknown, k: number) => { const a = frage(ABWECHSLUNG, id, p, k); return `<b>«${a.opts[a.a].replace(/\.$/, '')}»</b>`; };

// ---------- fu34: gleiche Werte wie in abwechslung.ts ----------
const KRIT: [string, number[]][] = [['wenig Reibung', [1, 5, 4]], ['dämpft Schwingungen', [4, 5, 2]], ['tiefe Kosten', [5, 1, 3]], ['wenig Aufwand', [3, 1, 5]]];
const GEW = [[5, 1, 2, 3], [4, 5, 1, 1], [1, 2, 5, 2]], KURZ = ['Gleit', 'Hydro', 'Profil'];
const GRUND34 = ['Wenig Reibung hat hier das grösste Gewicht. Der Roboter fährt schnell und muss genau anhalten.', 'Dämpfung hat hier das grösste Gewicht. Der Preis zählt fast nicht.', 'Tiefe Kosten haben hier das grösste Gewicht. Einmal pro Tag von Hand stört etwas Reibung nicht.'];

// ---------- fu35 ----------
/** Tisch auf der Führungsbahn mit den gewünschten Kräften. */
const tisch = (o: { G?: string; N?: string; F?: string; R?: boolean; art?: string }): Bild => () => {
  const s = blatt(270, 'Tisch auf der Führungsbahn mit Kräften'), y = 150;
  s.append(el('rect', { x: 60, y, width: 520, height: 30, fill: ref(s, 'hat'), stroke: C.INK, 'stroke-width': 1.6 }), el('rect', { x: 220, y: y - 70, width: 200, height: 70, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  const T = { 'font-size': 20 };
  if (o.G) kraft(s, 320, y - 35, 320, y + 76, o.G, 332, y + 72, T);
  if (o.N) kraft(s, 280, y + 76, 280, y + 4, o.N, 268, y + 72, { ...T, 'text-anchor': 'end' });
  if (o.F) kraft(s, 120, y - 44, 216, y - 44, o.F, 212, y - 58, { ...T, 'text-anchor': 'end' });
  if (o.R) kraft(s, 214, y - 7, 134, y - 7, 'F_R', 86, y - 6, T);
  if (o.art) txt(s, 320, 34, o.art, { ...M20, 'font-weight': 600 });
  return gross(s, 20);
};

// ---------- fu36 ----------
const V36 = [0, 50, 100, 200, 400, 600, 800, 1000];
const gleit36 = (p: { F: number; k: number }) => [[1, 0.8, 0.65, 0.5, 0.4, 0.45, 0.5, 0.55], [1, 0.75, 0.6, 0.45, 0.5, 0.55, 0.6, 0.65], [1, 0.9, 0.75, 0.6, 0.5, 0.4, 0.45, 0.5]][p.k].map((x) => Math.round(x * p.F));
const waelz36 = (p: { w: number }) => V36.map((_, i) => p.w + (i > 5 ? 2 : i > 3 ? 1 : 0));

// ---------- fu37 ----------
const EE = 100 / Math.tan(Math.PI / 3);
/** Seitliches Stück der Bahn als rechtwinkliges Dreieck, gross. */
const dreieck = (h: string, x: string): Bild => () => {
  const s = blatt(300, 'Rechtwinkliges Dreieck an der schrägen Seite'), yo = 60, yu = 240, xf = 400, e = 180 / Math.tan(Math.PI / 3);
  s.append(el('polygon', { points: `${xf - e},${yo} 580,${yo} 580,${yu} ${xf},${yu}`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 }));
  s.append(el('polygon', { points: `${xf - e},${yo} ${xf},${yo} ${xf},${yu}`, fill: '#ffe27a', 'fill-opacity': 0.6, stroke: '#a87800', 'stroke-width': 2.5 }));
  line(s, xf - e - 50, yu, xf, yu, { stroke: C.GRAU, 'stroke-dasharray': '7 5' });
  s.append(el('path', { d: `M${xf - 50},${yu} A50,50 0 0 1 ${xf - 25},${yu - 43.3}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.8 }));
  txt(s, xf - 72, yu - 18, '60°', M20); massH(s, xf - e, xf, 34, '', yo); txt(s, xf - e / 2, 24, x, { ...M20, fill: C.L, 'font-weight': 600 });
  massV(s, yo, yu, 240, h, xf - e); txt(s, 500, 156, 'Bahn', M20);
  return gross(s, 20);
};
/** Keilleiste mit übertriebener Neigung: vorher und verschoben. */
const keil = (weg: string, spiel: string): Bild => () => {
  const s = blatt(280, 'Keilleiste längs verschieben, Neigung übertrieben'), yb = 200;
  const leiste = (x: number, o: Record<string, string | number>) => s.append(el('polygon', { points: `${x},${yb} ${x + 400},${yb} ${x + 400},${yb - 90} ${x},${yb - 40}`, 'stroke-width': 2, ...o }));
  leiste(150, { fill: '#cfe0f3', stroke: C.STAHLRAND }); leiste(60, { fill: 'none', stroke: C.GRAU, 'stroke-dasharray': '8 5' });
  line(s, 30, yb, 610, yb, { stroke: C.INK, 'stroke-width': 2 }); massH(s, 60, 150, 244, '', yb); txt(s, 162, 250, weg, { 'font-size': 20, fill: C.L, 'font-weight': 600 });
  txt(s, 350, 180, 'Keilleiste', M20); txt(s, 320, 34, 'Neigung 1 : 100 (stark übertrieben)', { ...M20, 'font-weight': 600 }); txt(s, 320, 64, spiel, { ...M20, fill: C.L });
  return gross(s, 20);
};

// ---------- fu38 ----------
/** Geberscheibe: eine Umdrehung, viele Impulse, eine Steigung. */
const geber = (imp: number, P: number): Bild => () => {
  const s = blatt(240, 'Drehgeber: Impulse pro Umdrehung'), cx = 130, cy = 120;
  s.append(el('circle', { cx, cy, r: 90, fill: '#eef2f7', stroke: C.INK, 'stroke-width': 2 }));
  for (let i = 0; i < 48; i++) { const a = (i * Math.PI) / 24; line(s, cx + 72 * Math.cos(a), cy + 72 * Math.sin(a), cx + 86 * Math.cos(a), cy + 86 * Math.sin(a), { 'stroke-width': 3 }); }
  s.append(el('circle', { cx, cy, r: 16, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2 })); drehsinn(s, cx, cy, 46, true, -90, 240);
  txt(s, 260, 74, '1 Umdrehung', { 'font-size': 20, 'font-weight': 600 }); txt(s, 260, 114, `= ${imp} Impulse`, { 'font-size': 20 }); txt(s, 260, 154, `= ${P} mm Weg`, { 'font-size': 20, fill: C.L, 'font-weight': 600 });
  return s;
};

export const ABWECHSLUNG_SCHRITTE: SchrittMap = {
  fu34: (p: { i: number }) => {
    const g = GEW[p.i], S = [0, 1, 2].map((k) => KRIT.reduce((a, [, q], j) => a + g[j] * q[k], 0)), gm = g.indexOf(Math.max(...g)), zs = KRIT.map(([, q]) => q[0] + q[1] + q[2]);
    const alle = (h: number[] = []): Bild => tafel([['Kriterium', 'Gewicht', ...KURZ], ...KRIT.map(([t, q], j) => [t, String(g[j]), ...q.map(String)])], [240, 100, 90, 90, 90], h);
    return E([
      [gegGes('vier Kriterien mit Gewicht, Punkte für drei Führungen', 'a) bis c) Summe für jede Führung, d) beste Wahl, e) Grund gegen die hydrostatische Führung'), alle()],
      [`Das Gewicht sagt, wie wichtig etwas für diese Maschine ist. Am wichtigsten ist hier «${KRIT[gm][0]}» mit Gewicht ${g[gm]}. Darum zählt jeder Punkt in dieser Zeile ${g[gm]}-mal.`, alle([gm + 1])],
      ...[0, 1, 2].map((k): [string, Bild] => [`${'abc'[k]}) ${KURZ[k]}: Rechne Zeile für Zeile Gewicht mal Punkte. Dann alles zusammenzählen: ${eq(`${KRIT.map(([, q], j) => g[j] * q[k]).join(' + ')} = <b>${S[k]} Punkte</b>`)}.`, mitZeilen(tafel([['Kriterium', 'Gewicht · Punkte', 'ergibt'], ...KRIT.map(([t, q], j) => [t, `${g[j]} · ${q[k]}`, String(g[j] * q[k])])], [270, 200, 130]), [`${KURZ[k]}: ${S[k]} Punkte`], res)]),
      [`d) Am meisten Punkte hat ${R('fu34', p, 3)}. Das passt zum Fall: ${GRUND34[p.i]}`, () => A.punkteSaeulen(KURZ, S)],
      [`e) Bei der hydrostatischen Führung drückt eine Pumpe das Öl zwischen die Flächen. ${R('fu34', p, 4)}. Ruckeln ist kein Grund: Der Ölfilm trägt schon im Stillstand.`, kontakt('statisch')],
      [`Kontrolle: Zähle zuerst alle Punkte einer Zeile zusammen, dann mal Gewicht: ${eq(`${g.map((q, j) => `${q} · ${zs[j]}`).join(' + ')} = ${S[0] + S[1] + S[2]}`)}. Die drei Summen geben das gleiche: ${eq(`${S.join(' + ')} = ${S[0] + S[1] + S[2]}`)}.`, tafel([['Kriterium', 'Gewicht', 'alle Punkte', 'ergibt'], ...KRIT.map(([t], j) => [t, String(g[j]), String(zs[j]), String(g[j] * zs[j])])], [240, 110, 140, 110])],
    ], { falle: `Punkte ohne Gewicht zusammenzählen. Dann ist jedes Kriterium gleich wichtig, und die Reihenfolge kann falsch sein.` });
  },

  fu35: (p: { m: number }) => {
    const N = p.m * 9.81, n = `${fmt(N, 1)} N`, n1 = parseZahl(fmt(N, 1)), tab = (h: number[] = []): Bild => tafel([['Stahl / Gusseisen', 'trocken', 'geschmiert'], ['Haftreibung μ₀', '0,20', '0,10'], ['Gleitreibung μ', '0,18', '0,10 … 0,05']], [240, 160, 200], h);
    return E([
      [gegGes(`Tisch ${eq(`m = ${p.m} kg`)}, waagrechte Bahn, Stahl auf Gusseisen, ${eq('g = 9,81 m/s²')}`, 'a) und b) Haftreibungszahl trocken und geschmiert, c) bis e) Kraft trocken, geschmiert und mit Wälzführung'), tisch({})],
      ['Zeichne die Kräfte ein. Das Gewicht drückt nach unten, die Bahn drückt gleich stark zurück. Du schiebst nach rechts, die Reibung hält nach links dagegen.', tisch({ G: 'F_G', N: 'F_N', F: 'F', R: true })],
      ['a) und b) Der Tisch steht noch still. Also gilt die Zeile Haftreibung: trocken <b>0,20</b>, geschmiert <b>0,10</b>. Die Gleitreibung zählt erst, wenn er schon fährt.', tab([1])],
      [`Auf der waagrechten Bahn ist die Normalkraft so gross wie das Gewicht. kg ist noch keine Kraft, darum mal g: ${eq(`F_N = ${p.m} kg · 9,81 m/s² ${ge(N, 1)} ${f(n)}`)}.`, mitZeilen(tisch({ G: 'F_G', N: 'F_N' }), [`F_N = ${p.m} · 9,81 ${ge(N, 1)} ${n}`])],
      [`c) Trocken: ${eq(`F = 0,20 · ${n} ≈ ${f(`${fmt(N * 0.2, 1)} N`)}`)}. So stark musst du schieben, bis er sich löst.`, mitZeilen(tisch({ F: 'F', R: true, art: 'trocken' }), [`F = 0,20 · ${fmt(N, 1)} ≈ ${fmt(N * 0.2, 1)} N`], res)],
      [`d) Geschmiert: ${eq(`F = 0,10 · ${n} ≈ ${f(`${fmt(N * 0.1, 1)} N`)}`)}. Die Zahl μ₀ ist halb so gross, also auch die Kraft.`, mitZeilen(tisch({ F: 'F', R: true, art: 'geschmiert' }), [`F = 0,10 · ${fmt(N, 1)} ≈ ${fmt(N * 0.1, 1)} N`], res)],
      [`e) Jetzt rollt es, statt zu gleiten. Wälzkörper / Stahl: 0,003 … 0,001. Der grösste Wert ist die sichere Seite: ${eq(`F = 0,003 · ${n} ≈ ${f(`${fmt(N * 0.003, 2)} N`)}`)}.`, mitZeilen(kontakt('rollen'), [`F = 0,003 · ${fmt(N, 1)} ≈ ${fmt(N * 0.003, 2)} N`], res)],
      [`Kontrolle: 0,20 ist etwa 67-mal so gross wie 0,003. Die Kräfte müssen im gleichen Verhältnis stehen: ${eq(`${fmt(n1 * 0.2, 1)} N : ${fmt(N * 0.003, 2)} N ≈ ${fmt((N * 0.2) / (N * 0.003), 0)}`)}.`, () => A.kraftSaeulen(['trocken', 'geschmiert', 'Wälzführung'], [0.2, 0.1, 0.003].map((x) => x * N), [0.2, 0.1, 0.003].map((x) => `${fmt(x * N, x < 0.01 ? 2 : 1)} N`))],
    ]);
  },

  fu36: (p: { F: number; k: number; w: number }) => {
    const G = gleit36(p), K = waelz36(p), i = G.indexOf(Math.min(...G)), x = V36[i], ab = (1 - G[i] / G[0]) * 100, D: Bild = () => A.reibkurve(V36, G, K);
    const roh = G[0] * 1.1, st = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500].find((q) => roh / q <= 6) ?? 1000, ym = Math.ceil(roh / st) * st, X = (q: number) => 96 + (q / 1000) * 494, Y = (q: number) => 338 - (q / ym) * 280;
    const tab = (h: number[] = []): Bild => tafel([['v in mm/min', 'Gleit in N', 'Wälz in N'], ...V36.map((q, j) => [String(q), String(G[j]), String(K[j])])], [190, 180, 180], h);
    return E([
      [gegGes('Reibkraft beider Führungen bei acht Vorschüben', 'a) Vorschub mit der kleinsten Reibkraft (Gleit), b) Abnahme in %, c) Bereich mit Ruckeln, d) Führung für 50 mm/min'), tab()],
      ['Trag v nach rechts und die Reibkraft nach oben ab. Setze für jede Zeile einen Punkt und verbinde. Die Gleitführung fällt zuerst und steigt dann. Die Wälzführung bleibt fast flach.', D],
      [`a) Der tiefste Punkt der Gleitführung liegt bei ${eq(`F_R = ${f(`${G[i]} N`)}`)}. Darunter liest du ab: ${eq(v(`${x} mm/min`))}.`, ring(D, [X(x), Y(G[i]), 20])],
      [`b) Verglichen wird mit dem Wert bei v = 0. Die Abnahme ist ${eq(`${G[0]} N − ${G[i]} N = ${G[0] - G[i]} N`)}. In Prozent: ${eq(`${G[0] - G[i]} N : ${G[0]} N · 100 % = <b>${fmt(ab, 0)} %</b>`)}.`, mitZeilen(tab([1, i + 1]), [`${G[0] - G[i]} : ${G[0]} · 100 % = ${fmt(ab, 0)} %`], res)],
      ['Wie entsteht Ruckeln? Der Schlitten haftet, der Antrieb spannt sich wie eine Feder. Dann reisst er los. Wird die Reibung dabei kleiner, springt er vor und bleibt wieder hängen.', feder(2)],
      [`c) Das geht nur dort, wo die Kurve fällt: ${R('fu36', p, 2)}. Rechts davon steigt die Reibkraft. Wird der Schlitten schneller, bremst sie ihn mehr. Das ist stabil.`, rahmen(D, [X(0), 52, X(x) - X(0), 286])],
      [`d) 50 mm/min liegt ganz links, mitten im fallenden Teil. Die Gleitführung würde ruckeln. Passend ist ${R('fu36', p, 3)}: ${K[0]} N bis ${K[7]} N.`, ring(D, [X(50), Y(G[1]), 18], [X(50), Y(K[1]), 18])],
      [`Kontrolle zu b): Es bleiben ${eq(`100 % − ${fmt(ab, 0)} % = ${fmt(100 - ab, 0)} %`)} übrig. ${eq(`${G[0]} N · ${fmt((100 - ab) / 100, 2)} = ${G[i]} N`)}. Das ist wieder der kleinste Wert der Tabelle.`, balken('Reibkraft der Gleitführung', [['bei v = 0', G[0], `${G[0]} N`, C.F], [`bei ${x} mm/min`, G[i], `${G[i]} N`, C.F]], 1)],
    ], { falle: 'Die übrig gebliebenen Prozent angeben. Gefragt ist, wie viel es weniger ist.' });
  },

  fu37: (p: { b: number; h: number; s: number }) => {
    const x = p.h / Math.tan(Math.PI / 3), xs = fmt(x, 2), u = p.b - 2 * x, us = fmt(u, 1), S = (bu = '?'): Bild => () => A.schwalbe({ bo: String(p.b), bu, h: String(p.h) });
    return E([
      [gegGes(`Breite oben ${l(`${p.b} mm`)}, Höhe ${l(`${p.h} mm`)}, Winkel 60°, Keilleiste 1 : 100, Spiel ${l(`${fmt(p.s, 2)} mm`)}`, 'a) Breite unten, b) Flächen für das Gewicht, c) Flächen gegen Abheben, d) Verschiebung der Keilleiste'), tafel([['Angabe', 'Wert'], ['Breite oben', `${p.b} mm`], ['Höhe', `${p.h} mm`], ['Winkel zur Grundfläche', '60°'], ['Neigung der Keilleiste', '1 : 100'], ['Spiel', `${fmt(p.s, 2)} mm`]], [340, 220])],
      ['Zeichne zuerst die Bahn: oben breit, unten schmal, wie ein Trapez auf der kurzen Seite. Danach kommt der Schlitten von oben und greift auf beiden Seiten darunter.', S()],
      [`a) Zeichne an der schrägen Seite eine senkrechte Linie. Es entsteht ein rechtwinkliges Dreieck mit der Höhe h. ${eq('tan 60° = h : x')}, also ${eq(`x = ${p.h} mm : tan 60° ≈ ${l(`${xs} mm`)}`)}.`, mitZeilen(dreieck(`h = ${p.h}`, 'x'), [`x = ${p.h} : tan 60° ≈ ${xs} mm`])],
      [`Links und rechts fällt je ein x weg: ${eq(`${p.b} mm − 2 · ${xs} mm ≈ ${l(`${us} mm`)}`)}.`, mitZeilen(S(us), [`b_unten = ${p.b} − 2 · ${xs} ≈ ${us} mm`], res)],
      [`b) Das Gewicht drückt senkrecht nach unten. Es liegt dort auf, wo der Schlitten von oben ansteht: ${R('fu37', p, 1)}. Die schrägen Flächen zeigen nach unten, dort liegt nichts auf.`, kante(S(us), [170, 130, 470, 130])],
      [`c) Hebst du den Schlitten an, stösst er unter dem Überhang an: ${R('fu37', p, 2)} halten ihn. Von den waagrechten Flächen könnte man ihn einfach abheben.`, kante(S(us), [170, 130, 170 + EE, 230], [470, 130, 470 - EE, 230])],
      [`d) 1 : 100 heisst: Auf 100 mm Länge wird die Leiste 1 mm dicker. Für 1 mm Spiel brauchst du 100 mm Weg. Für ${fmt(p.s, 2)} mm sind es ${eq(`${fmt(p.s, 2)} mm · 100 = ${l(`${fmt(p.s * 100, 0)} mm`)}`)}.`, mitZeilen(keil('Weg', `gestrichelt: neue Lage, überall ${fmt(p.s, 2)} mm höher`), [`Weg = ${fmt(p.s, 2)} · 100 = ${fmt(p.s * 100, 0)} mm`], res)],
      [`Kontrolle: Rechne zurück. Seitlich fehlen ${eq(`(${p.b} − ${us}) mm : 2 ≈ ${fmt((p.b - parseZahl(us)) / 2, 2)} mm`)}. ${eq(`${p.h} : ${fmt((p.b - parseZahl(us)) / 2, 2)} ≈ ${fmt((p.h / (p.b - parseZahl(us))) * 2, 2)}`)}, und tan 60° ist 1,73. Bei d): ${eq(`${fmt(p.s * 100, 0)} mm : 100 = ${fmt(p.s, 2)} mm`)}.`, S(us)],
    ], { falle: 'Den Winkel an der falschen Seite ansetzen. 60° liegt an der Grundfläche, also Höhe durch tan 60°.' });
  },

  fu38: (p: { P: number; n: number; imp: number; s: number; m: number }) => {
    const V = p.P * p.n, U = p.s / p.P, t = (p.s / V) * 60, w = (p.P / p.imp) * 1000, u = fmt(U, 1);
    return E([
      [gegGes(`${v(`v = ${fmt(V / 1000, 1)} m/min`)}, ${eq(`n = ${p.n} 1/min`)}, Weg ${l(`${p.s} mm`)}, ${p.imp} Impulse pro Umdrehung`, 'a) Steigung P, b) Umdrehungen, c) Zeit, d) Weg pro Impuls'), tafel([['Angabe', 'Wert'], ['Eilgang', `${fmt(V / 1000, 1)} m/min`], ['Drehzahl', `${p.n} 1/min`], ['Tisch', `${p.m} kg`], ['Spindel', '⌀32 mm'], ['Drehgeber', `${p.imp} Impulse`]], [260, 260])],
      [`Dreht die Spindel einmal, rückt die Mutter um eine Steigung P weiter. Pro Minute macht sie ${p.n} Umdrehungen. Der Weg pro Minute ist also n · P. Masse und ⌀32 mm brauchst du dafür nicht.`, () => A.steigung({ P: 'P = ?', s: 'viele Umdrehungen' })],
      [`a) Die Steigung ist in mm gefragt: ${eq(`${fmt(V / 1000, 1)} m/min = ${fmt(V, 0)} mm/min`)}. Teile durch die Drehzahl: ${eq(`P = ${fmt(V, 0)} : ${p.n} = ${l(`${p.P} mm`)}`)}.`, mitZeilen(tafel([['in 1 Minute', 'Wert'], ['Weg', `${fmt(V, 0)} mm`], ['Umdrehungen', String(p.n)]], [240, 240]), [`P = ${fmt(V, 0)} : ${p.n} = ${p.P} mm`], res)],
      [`b) Wie oft passt P in den Weg? ${eq(`${p.s} mm : ${p.P} mm = <b>${u} Umdrehungen</b>`)}.`, mitZeilen(hub(p.P, `und so weiter bis ${p.s} mm`), [`${p.s} : ${p.P} = ${u} Umdrehungen`], res)],
      [`c) Weg durch Geschwindigkeit gibt die Zeit in Minuten. Mal 60 sind es Sekunden: ${eq(`t = ${p.s} mm : ${fmt(V, 0)} mm/min · 60 s/min ${ge(t, 2)} <b>${fmt(t, 2)} s</b>`)}.`, mitZeilen(balken('Weg im Eilgang', [['in 60 s', V, `${fmt(V, 0)} mm`, C.V], [`in ${fmt(t, 2)} s`, p.s, `${p.s} mm`, C.L]], 1), [`t = ${p.s} : ${fmt(V, 0)} · 60 ${ge(t, 2)} ${fmt(t, 2)} s`], res)],
      [`d) Eine Umdrehung sind ${p.imp} Impulse und ${p.P} mm Weg. Teile die ${p.P} mm auf: ${eq(`${p.P} mm : ${p.imp} = ${fmt(p.P / p.imp, 5)} mm`)}. Mal 1000 gibt µm: ${eq(l(`${fmt(w, 2)} µm`))}.`, mitZeilen(geber(p.imp, p.P), [`${p.P} mm : ${p.imp} · 1000 = ${fmt(w, 2)} µm`], res)],
      [`Kontrolle zu c) über die Drehzahl: ${eq(`${p.n} : 60 ${ge(p.n / 60, 2)} ${fmt(p.n / 60, 2)}`)} Umdrehungen pro Sekunde. ${eq(`${u} : ${fmt(p.n / 60, 2)} ${ge(t, 2)} ${fmt(t, 2)} s`)}. Zu d): ${eq(`${p.imp} · ${fmt(w, 2)} µm = ${fmt(p.P * 1000)} µm`)}, das ist wieder P.`, () => A.steigung({ P: `P = ${p.P}`, s: `${p.s} mm = ${u} Umdrehungen` })],
    ], { falle: 'Meter und Millimeter mischen, oder bei c) die Minuten stehen lassen.' });
  },
};
