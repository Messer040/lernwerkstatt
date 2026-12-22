// Bild-Erklärungen Einfache Maschinen, schiefe Ebene (m43–m46, m50, m51, m53–m56, kn-mas2). Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen as Z, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { C, boden, el, gross, kraft, line, massH, massV, mittellinie, txt } from '../../../core/draw/svg';
import { HALO, T, allein, darunter, vergleich, wort } from '../arbeit-energie/erklaerung-bilder';
import { rampe } from '../knobel-rot/bilder';
import { abwaerts, ebene, kwDiagramm } from './bilder';
import { ebeneKurven, passstrasse } from './bilder-abwechslung';

const g = 9.81;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const G981 = 'g = 9,81 m/s²';
const KN = (x: number, d = 2) => `${fmt(x, d)} kN`;
const eb = (al: number, o: Parameters<typeof ebene>[1]): Bild => () => gross(ebene({ al }, o), T);
const ab = (al: number, o: Parameters<typeof abwaerts>[1]): Bild => () => abwaerts({ al }, o);

/** Kräfte entlang der Ebene als zwei gegenüberliegende Balken: hangabwärts gegen hangaufwärts. Höhe 170. */
const waage = (unten: { v: number; t: string }[], oben: { v: number; t: string }[]) => (s: SVGSVGElement, y: number) => {
  [['hangabwärts', unten], ['hangaufwärts', oben]].forEach(([n, teile], i) => {
    const yy = y + 34 + i * 70;
    let x = 40;
    txt(s, 40, yy - 8, n as string, { 'font-size': T, 'font-weight': 600 });
    (teile as { v: number; t: string }[]).forEach((q, j) => {
      const b = Math.max(6, q.v * 520);
      s.append(el('rect', { x, y: yy, width: b, height: 30, fill: j ? '#f4c6d8' : C.F, stroke: C.F, 'stroke-width': 1.5 }));
      if (b > q.t.length * 11 + 8) wort(s, x + b / 2, yy + 21, q.t, { fill: j ? C.F : '#fff', 'font-weight': 700 });
      else txt(s, x + b + 8, yy + 21, q.t, { fill: C.F, 'font-weight': 700, 'font-size': T });
      x += b;
    });
  });
};
const WH = 170;

/** Kraft-Weg-Diagramm nur mit dem ersten Rechteck (zugeführte Arbeit). */
const nurErstes = (bild: Bild, F2: string): Bild => () => {
  const s = bild();
  Array.from(s.querySelectorAll('rect')).find((e) => e.getAttribute('fill') === '#f4d4e2')?.remove();
  Array.from(s.querySelectorAll('text')).filter((e) => { const t = (e.textContent ?? '').replace(/[^\w]/g, ''); return /^(W_?2|s_?2)/.test(t) || (e.textContent ?? '').trim() === F2; }).forEach((e) => e.remove());
  return s;
};

/** Grenzfall 0°: Kiste auf flachem Boden wird gezogen. */
const flach = allein(230, 'Kiste auf ebenem Boden, α = 0°', (s) => {
  boden(s, 60, 170, 520, 16);
  s.append(el('rect', { x: 240, y: 106, width: 100, height: 64, rx: 3, fill: C.HOLZ, stroke: '#555', 'stroke-width': 1.5 }));
  kraft(s, 290, 138, 290, 216, 'F_G', 302, 214, { 'font-size': T, ...HALO });
  kraft(s, 342, 130, 430, 130, 'F_Z', 400, 112, { 'font-size': T });
  kraft(s, 238, 164, 160, 164, 'F_R', 160, 148, { 'font-size': T });
  txt(s, 60, 40, 'α = 0°', { 'font-size': 20, 'font-weight': 600 });
});
/** Grenzfall 90°: Kiste hängt senkrecht an der Wand. */
const senkrecht = allein(290, 'Kiste an senkrechter Wand, α = 90°', (s) => {
  s.append(el('rect', { x: 360, y: 20, width: 18, height: 250, fill: '#c9ced6', stroke: '#555' }));
  s.append(el('rect', { x: 292, y: 110, width: 64, height: 80, rx: 3, fill: C.HOLZ, stroke: '#555', 'stroke-width': 1.5 }));
  kraft(s, 324, 150, 324, 240, 'F_G', 336, 238, { 'font-size': T });
  kraft(s, 324, 108, 324, 30, 'F_Z', 312, 50, { 'font-size': T, 'text-anchor': 'end' });
  txt(s, 60, 40, 'α = 90°', { 'font-size': 20, 'font-weight': 600 });
  txt(s, 60, 160, 'F_N = 0', { 'font-size': T, 'font-weight': 600, fill: C.F });
});

/** Zahlenstrahl: Wo liegt tan α im Vergleich zu μ_G und μ_H? */
const strahl = (n: string, mH: number, mG: number, t: number) => (s: SVGSVGElement, y: number) => {
  const X = (v: number) => 50 + v * 780, yy = y + 92, xe = 600;
  const zone = (a: number, b: number, farbe: string) => s.append(el('rect', { x: a, y: yy - 14, width: b - a, height: 28, fill: farbe, stroke: '#777' }));
  zone(X(0), X(mG), '#d5e8d4');
  if (mH > mG) zone(X(mG), X(mH), '#fbe9b7');
  zone(X(mH), xe, '#f3c4c0');
  txt(s, 50, y + 26, `${n} auf Stahl`, { 'font-size': T, 'font-weight': 700 });
  if (mH > mG) { wort(s, X(mG), yy + 38, `μ_G = ${fmt(mG, 2)}`); wort(s, X(mH), yy + 38, `μ_H = ${fmt(mH, 2)}`); }
  else wort(s, X(mH), yy + 38, `μ_G = μ_H = ${fmt(mH, 2)}`);
  line(s, X(t), yy - 24, X(t), yy + 16, { stroke: C.L, 'stroke-width': 5 });
  wort(s, Math.max(X(t), 130), yy - 32, `tan α = ${fmt(t, 3)}`, { fill: C.L, 'font-weight': 700, ...HALO });
};
const legende = (s: SVGSVGElement, y: number) => [['#d5e8d4', 'bremst wieder'], ['#fbe9b7', 'gleitet weiter'], ['#f3c4c0', 'rutscht los']].forEach(([c, t], i) => {
  s.append(el('rect', { x: 40 + i * 196, y: y + 4, width: 22, height: 18, fill: c, stroke: '#777' }));
  txt(s, 68 + i * 196, y + 20, t, { 'font-size': T });
});

/** Betonring: vorne der Kreisring, dahinter die Länge. */
const ring = (D: number, di: number, L: number) => allein(250, 'Betonring mit Massen in dm', (s) => {
  const R = 90, r = (R * di) / D;
  s.append(el('path', { d: `M180,30 H440 A34,${R} 0 0 1 440,${30 + 2 * R} H180 Z`, fill: '#c9c9c4', stroke: '#555', 'stroke-width': 2 }));
  s.append(el('circle', { cx: 180, cy: 30 + R, r: R, fill: '#dcdcd6', stroke: '#555', 'stroke-width': 2 }));
  s.append(el('circle', { cx: 180, cy: 30 + R, r, fill: '#fff', stroke: '#555', 'stroke-width': 2 }));
  mittellinie(s, 78, 30 + R, 282, 30 + R); mittellinie(s, 180, 18, 180, 222);
  massV(s, 30, 30 + 2 * R, 56, `D = ${fmt(D / 100)}`, 180);
  massH(s, 180, 440, 238, `L = ${fmt(L / 100)}`, 30 + 2 * R);
  wort(s, 180, 30 + R - 14, `d_i = ${fmt(di / 100)}`, { fill: C.L, 'font-weight': 600, ...HALO });
  txt(s, 500, 60, 'Masse in dm', { 'font-size': T });
});

export const SCHRITTE_EBENE: SchrittMap = {
  m43: (p) => {
    const W = p.F1 * p.s1, s2 = W / p.F2, d = { F1: p.F1, s1: p.s1, F2: p.F2, s2 }, Wt = `${fmt(W)} N·m`;
    const b = (o: Parameters<typeof kwDiagramm>[1]): Bild => () => gross(kwDiagramm(d, o), 17);
    const q = b({ s2: 's_2 = ?' });
    const eins = (o = {}) => nurErstes(b({ s2: 's_2 = ?', ...o }), `${fmt(p.F2)} N`);
    return E([
      [gegGes(`${f(`F_1 = ${p.F1} N`)}, ${l(`s_1 = ${fmt(p.s1)} m`)}, ${f(`F_2 = ${p.F2} N`)}, ohne Reibung`, `a) ${w('W_1')} in N·m, b) ${l('s_2')} in m`), eins()],
      [`Lies die Achsen: nach rechts der Weg, nach oben die Kraft. Kraft mal Weg ist Breite mal Höhe. Die <b>Fläche</b> eines Rechtecks ist also eine Arbeit.`, hebe(eins(), `${fmt(p.F1)} N`, `${fmt(p.s1)} m`)],
      [`a) Blaues Rechteck, deine Arbeit: ${eq(`${w('W_1')} = ${p.F1} N · ${fmt(p.s1)} m = ${w(Wt)}`)}`, Z(eins({ W1: `W_1 = ${Wt}` }), [`W_1 = ${p.F1} N · ${fmt(p.s1)} m`, `W_1 = ${Wt}`], { resultat: true })],
      [`b) Ohne Reibung geht nichts verloren. Das rote Rechteck hat die gleiche Fläche. Es ist aber höher, also muss es schmaler sein.`, q],
      [`Fläche und Höhe sind bekannt. Breite = Fläche durch Höhe: ${eq(`${l('s_2')} = ${w('W_1')} : ${f('F_2')}`)}`, Z(hebe(q, `${fmt(p.F2)} N`, 's_2 = ?'), ['F_2 · s_2 = W_1', 's_2 = W_1 : F_2'])],
      [`${eq(`${l('s_2')} = ${Wt} : ${p.F2} N = ${l(`${fmt(s2, 2)} m`)}`)}`, Z(b({ s2: `${fmt(s2, 2)} m` }), [`s_2 = ${Wt} : ${p.F2} N`, `s_2 = ${fmt(s2, 2)} m`], { resultat: true })],
      [`Kontrolle mit der goldenen Regel: Die Kraft ist ${fmt(p.F2 / p.F1, 2)}-mal grösser, der Weg ${fmt(p.s1 / s2, 2)}-mal kürzer. Gleicher Faktor, also stimmt es.`, b({ s2: `${fmt(s2, 2)} m`, W1: Wt, W2: Wt })],
    ], { falle: 'Den Weg mit der Kraft vergrössern. Mehr Kraft heisst immer weniger Weg.' });
  },

  m44: (p) => {
    const S = Math.sin(rad(p.al)), K = Math.cos(rad(p.al)), FH = p.FG * S, FN = p.FG * K, FR = p.mu * FN, FZ = FR - FH, al = `α = ${p.al}°`, mu = `μ = ${fmt(p.mu, 2)}`, v = 'v = konst.', FG = `F_G = ${p.FG} N`;
    const N = (x: number) => `${fmt(x, 1)} N`;
    const b = (o = {}) => ab(p.al, { FG, FR: 'F_R', FZ: 'F_Z = ?', v, al, mu, ...o });
    return E([
      [gegGes(`${f(FG)}, ${al}, ${mu}, v = konst.`, `a) ${f('F_H')}, b) ${f('F_R')}, c) ${f('Zugkraft F_Z')} in N`), nurBis(b(), 'bauteil')],
      [`Wohin zeigt welche Kraft? Die Kiste gleitet hinunter. ${f('F_R')} bremst immer gegen die Bewegung, also zeigt sie hinauf. ${f('F_Z')} und der Hangabtrieb ziehen hinunter.`, b()],
      [`a) Der Teil des Gewichts entlang der Rampe: ${eq(`${f('F_H')} = ${p.FG} N · sin ${p.al}° = ${f(N(FH))}`)}`, Z(ab(p.al, { FG, FH: 'F_H', al, mu }), [`F_H = ${p.FG} N · sin ${p.al}° = ${N(FH)}`], { resultat: true })],
      [`b) Auf die Schienen drückt nur der Teil quer zur Rampe: ${eq(`F_N = ${p.FG} N · cos ${p.al}° = ${N(FN)}`)}. Davon der Anteil μ: ${eq(`${f('F_R')} = ${fmt(p.mu, 2)} · ${N(FN)} = ${f(N(FR))}`)}`, Z(ab(p.al, { FG, FR: 'F_R', v, al, mu }), [`F_N = ${N(FN)}`, `F_R = ${fmt(p.mu, 2)} · ${fmt(FN, 1)} = ${N(FR)}`], { resultat: true })],
      [`c) v = konst. heisst Gleichgewicht: hinunter und hinauf gleich viel. ${f('F_H')} hilft schon mit. Dein Seil muss nur noch den Rest ziehen.`, darunter(b(), WH, waage([{ v: FH / FR, t: 'F_H' }, { v: FZ / FR, t: 'F_Z = ?' }], [{ v: 1, t: 'F_R' }]))],
      [`${eq(`${f('F_Z')} = ${f('F_R')} − ${f('F_H')} = ${N(FR)} − ${N(FH)} = ${f(N(FZ))}`)}`, Z(b({ FZ: N(FZ) }), [`F_Z = ${N(FR)} − ${N(FH)}`, `F_Z = ${N(FZ)}`], { resultat: true })],
      [`Kontrolle: Hinauf müsstest du beides überwinden, ${N(FR + FH)}. Abwärts ist es viel weniger. Und weil μ grösser als tan ${p.al}° = ${fmt(Math.tan(rad(p.al)), 2)} ist, bleibt die Kiste ohne Zug liegen.`, darunter(b({ FZ: N(FZ) }), WH, waage([{ v: FH / FR, t: 'F_H' }, { v: FZ / FR, t: N(FZ) }], [{ v: 1, t: `F_R = ${N(FR)}` }]))],
    ], { falle: 'F_R + F_H rechnen. Das ist die Formel für hinauf.' });
  },

  m45: (p) => {
    const G = p.FG * 1000, FH = G * Math.sin(rad(p.al)), FR = p.mu * G * Math.cos(rad(p.al)), FB = FH - FR, N = (x: number) => `${fmt(x, 0)} N`, a = fmt(p.al, 1), al = `α = ${a}°`, v = 'v = konst.', mu = `μ = ${fmt(p.mu, 3)}`;
    const b = (o = {}) => ab(p.al, { FG: 'F_G', FB: 'F_B', FR: 'F_R', FH: 'F_H', v, al, mu, ...o });
    return E([
      [gegGes(`${f(`F_G = ${p.FG} kN`)}, ${al}, ${mu}, v = konst.`, `a) ${f('F_H')}, b) ${f('F_R')}, c) ${f('Bremskraft F_B')} in N, d) ohne Bremse?`), nurBis(b({ FB: undefined }), 'bauteil')],
      [`Mach die Skizze (steiler gezeichnet, damit man etwas sieht). Hinunter zieht nur ${f('F_H')}. Hinauf zeigen ${f('F_R')} und ${f('F_B')}, denn beide bremsen.`, b()],
      [`Einheit: ${p.FG} kN = ${N(G)}. a) ${eq(`${f('F_H')} = ${N(G)} · sin ${a}° = ${f(N(FH))}`)}`, Z(ab(p.al, { FG: `F_G = ${N(G)}`, FH: 'F_H', al, mu }), [`F_H = ${N(G)} · sin ${a}°`, `F_H = ${N(FH)}`], { resultat: true })],
      [`b) Der Fahrwiderstand hängt von der Normalkraft F_G · cos α ab: ${eq(`${f('F_R')} = ${fmt(p.mu, 3)} · ${N(G)} · cos ${a}° = ${f(N(FR))}`)}`, Z(ab(p.al, { FG: 'F_G', FR: 'F_R', v, al, mu }), [`F_R = ${fmt(p.mu, 3)} · ${N(G)} · cos ${a}°`, `F_R = ${N(FR)}`], { resultat: true })],
      [`c) Gleichbleibendes Tempo heisst Gleichgewicht: ${eq(`${f('F_B')} + ${f('F_R')} = ${f('F_H')}`)}. Der Fahrwiderstand bremst schon mit, die Bremse muss nur den Rest halten.`, darunter(b(), WH, waage([{ v: 1, t: 'F_H' }], [{ v: FR / FH, t: 'F_R' }, { v: FB / FH, t: 'F_B = ?' }]))],
      [`${eq(`${f('F_B')} = ${N(FH)} − ${N(FR)} = ${f(N(FB))}`)}`, Z(b({ FB: `F_B = ${N(FB)}` }), [`F_B = ${N(FH)} − ${N(FR)}`, `F_B = ${N(FB)}`], { resultat: true })],
      [`d) Ohne Bremse fehlt F_B. Dann ist F_H grösser als F_R. Das Fahrzeug <b>wird immer schneller</b>.`, darunter(ab(p.al, { FG: 'F_G', FR: 'F_R', FH: 'F_H', v: 'v wächst', al }), WH, waage([{ v: 1, t: 'F_H' }], [{ v: FR / FH, t: 'F_R' }]))],
      [`Kontrolle: F_B + F_R = ${N(FB)} + ${N(FR)} ≈ ${N(FH)}. Das ist genau der Hangabtrieb.`, Z(b({ FB: `F_B = ${N(FB)}` }), [`${N(FB)} + ${N(FR)} ≈ ${N(FH)}`])],
    ], { falle: 'F_H + F_R rechnen. Beim Hinunterfahren hilft der Fahrwiderstand der Bremse.' });
  },

  m46: (p) => {
    const G = p.FG * 1000, S = Math.sin(rad(p.al)), K = Math.cos(rad(p.al)), FH = G * S, FR = p.mu * G * K, FB = FH - FR, a0 = deg(Math.atan(p.mu)), N = (x: number) => `${fmt(x, 0)} N`, al = `α = ${p.al}°`, mu = `μ = ${fmt(p.mu, 3)}`, v = 'v = konst.', FG = `F_G = ${p.FG} kN`;
    const b = (o = {}) => ab(p.al, { FG, FB: 'F_B = ?', FR: 'F_R', v, al, mu, ...o });
    return E([
      [gegGes(`${f(FG)}, ${al}, ${mu}, Noah: F_B = ${N(FH + FR)}`, `a) der Fehler, b) ${f('F_B')} richtig, c) α bei F_B = 0`), nurBis(b({ FB: undefined }), 'bauteil')],
      [`Zeichne zuerst selbst die Pfeile. Das Auto fährt hinunter. ${f('F_R')} zeigt gegen die Fahrt, also hinauf. Sie bremst mit, genau wie ${f('F_B')}.`, b({ FH: 'F_H' })],
      [`a) In Noahs <b>Zeile 1</b> steht ein Plus vor sin α. Damit addiert er F_R und F_H. Das ist die <b>Formel für hinauf</b>. Dort müsste man beides überwinden.`, darunter(b({ FH: 'F_H' }), WH, waage([{ v: 1, t: 'F_H' }], [{ v: FR / FH, t: 'F_R' }, { v: FB / FH, t: 'F_B' }]))],
      [`b) Einzeln rechnen: ${eq(`${f('F_H')} = ${N(G)} · sin ${p.al}° = ${N(FH)}`)}, ${eq(`${f('F_R')} = ${fmt(p.mu, 3)} · ${N(G)} · cos ${p.al}° = ${N(FR)}`)}`, Z(b({ FH: 'F_H' }), [`F_H = ${N(G)} · sin ${p.al}° = ${N(FH)}`, `F_R = ${fmt(p.mu, 3)} · ${N(G)} · cos ${p.al}° = ${N(FR)}`])],
      [`Abwärts hält die Bremse nur den Rest: ${eq(`${f('F_B')} = ${N(FH)} − ${N(FR)} = ${f(N(FB))}`)}`, Z(b({ FH: 'F_H', FB: `F_B = ${N(FB)}` }), [`F_B = ${N(FH)} − ${N(FR)}`, `F_B = ${N(FB)}`], { resultat: true })],
      [`c) Leerlauf, F_B = 0: Dann müssen sich F_H und F_R genau aufheben. ${eq('sin α = μ · cos α')}. Durch cos α teilen gibt ${eq('tan α = μ')}.`, darunter(ab(p.al, { FG: 'F_G', FR: 'F_R', FH: 'F_H', v, al: 'α = ?' }), WH, waage([{ v: 0.7, t: 'F_H' }], [{ v: 0.7, t: 'F_R' }]))],
      [`${eq(`tan α = ${fmt(p.mu, 3)}`)}. Mit der Taste tan⁻¹: ${eq(`α = <b>${fmt(a0, 2)}°</b>`)}`, Z(ab(p.al, { FG: 'F_G', FR: 'F_R', FH: 'F_H', v, al: `α = ${fmt(a0, 2)}°` }), [`tan α = μ = ${fmt(p.mu, 3)}`, `α = ${fmt(a0, 2)}°`], { resultat: true })],
      [`Kontrolle: Die Strasse hat ${p.al}°, viel mehr als ${fmt(a0, 2)}°. Also braucht es dort eine Bremse. Und F_B + F_R = ${N(FB)} + ${N(FR)} ≈ ${N(FH)} = F_H.`, Z(b({ FH: 'F_H', FB: `F_B = ${N(FB)}` }), [`${N(FB)} + ${N(FR)} ≈ ${N(FH)}`])],
    ], { falle: 'Die Formel nehmen, ohne die Bewegungsrichtung zu prüfen. Hinauf Plus, hinunter Minus.' });
  },

  m50: (p) => {
    const a = deg(Math.atan(1 / p.n)), q = () => gross(ebeneKurven(p, { namen: false }), 17), r: Bild = () => gross(ebeneKurven(p, { namen: true }), 17);
    const kraefte = eb(45, { FH: 'F_H', FN: 'F_N', comp: [70, 70], al: 'α = 45°' });
    return E([
      [gegGes(`${f(`F_G = ${p.FG} N`)}, α von 0° bis 90°, Diagramm mit zwei Kurven`, `a) Kurve 1, b) F_Z bei 0°, c) F_Z bei 90°, d) F_H : F_N, e) α bei F_N = ${p.n} · F_H`), q],
      [`a) Schau auf den Anfang bei 0°. Auf flachem Boden zieht nichts seitwärts: sin 0° = 0. Kurve 1 beginnt bei 0. Sie zeigt <b>die Hangabtriebskraft F_H</b>.`, r],
      [`b) Bei 0° hebst du nichts, du ziehst nur gegen die Reibung. cos 0° = 1, die ganze Kiste drückt: ${eq(`${f('F_Z')} = <b>μ · F_G</b>`)}`, Z(flach, ['F_Z = F_G · (μ · 1 + 0) = μ · F_G'], { resultat: true })],
      [`c) Bei 90° hängt die Kiste. Sie drückt nicht mehr auf die Wand: cos 90° = 0, also keine Reibung. Du hebst alles: ${eq(`${f('F_Z')} = <b>F_G</b>`)}`, Z(senkrecht, ['F_Z = F_G · (μ · 0 + 1) = F_G'], { resultat: true })],
      [`d) Teile die beiden Formeln durcheinander. F_G kürzt sich: ${eq('F_H : F_N = sin α : cos α = <b>tan α</b>')}. Bei 45° sind beide gleich gross, dort kreuzen sich die Kurven.`, Z(kraefte, ['F_H : F_N = sin α : cos α = tan α'], { resultat: true })],
      [`e) F_N ist ${p.n}-mal so gross wie F_H. Also ist ${eq(`tan α = F_H : F_N = 1 : ${p.n} = ${fmt(1 / p.n, 4)}`)}. Die Taste tan⁻¹ gibt ${eq(`α = <b>${fmt(a, 2)}°</b>`)}`, Z(eb(Math.max(a, 8), { FH: 'F_H', FN: 'F_N', comp: [Math.max(18, 74 / p.n), 74], al: `α = ${fmt(a, 2)}°` }), [`tan α = 1 : ${p.n} = ${fmt(1 / p.n, 4)}`, `α = ${fmt(a, 2)}°`], { resultat: true })],
      [`Kontrolle: ${eq(`F_H = ${p.FG} N · sin ${fmt(a, 2)}° = ${fmt(p.FG * Math.sin(Math.atan(1 / p.n)))} N`)}. Mal ${p.n} gibt ${fmt(p.FG * Math.cos(Math.atan(1 / p.n)))} N. Das ist genau F_N = F_G · cos α.`, r],
    ], { falle: 'Den Bruch verkehren. Bei kleinem Winkel ist F_N gross und F_H klein, also ist tan α kleiner als 1.' });
  },

  m51: (p) => {
    const al = Math.atan(p.st / 100), s = (p.v * p.t) / 60, h = s * 1000 * Math.sin(al), FH = p.m * g * Math.sin(al), a = fmt(deg(al), 2), st = `${fmt(p.st, 1)} %`;
    const b = (alt: string, ht: string): Bild => () => gross(passstrasse({ al: alt, st: ht }), 17);
    const q = b('α = ?', `h: ${st}`), r = b(`α = ${a}°`, 'h = ?');
    return E([
      [gegGes(`m = ${fmt(p.m / 1000, 1)} t, Steigung ${st}, ${w(`v = ${p.v} km/h`)}, t = ${p.t} min, ${G981}`, `a) α, b) ${l('s')} in km, c) ${l('h')} in m, d) ${f('F_H')} in kN`), nurBis(q, 'bauteil')],
      [`Prozent sind keine Grad. ${st} heisst: Auf 100 m waagrecht geht es ${fmt(p.st, 1)} m hinauf. Das sind die zwei kurzen Seiten im Dreieck. (Das Bild ist steiler gezeichnet.)`, hebe(nurBis(q, 'mass'), 'waagrecht 100 %')],
      [`a) Gegenüberliegende Seite durch anliegende Seite ist der Tangens: ${eq(`tan α = ${fmt(p.st, 1)} : 100 = ${fmt(p.st / 100, 4)}`)}, also ${eq(`α = <b>${a}°</b>`)}`, Z(b(`α = ${a}°`, `h: ${st}`), [`tan α = ${fmt(p.st, 1)} : 100 = ${fmt(p.st / 100, 4)}`, `α = ${a}°`], { resultat: true })],
      [`b) Das Tacho misst entlang der Strasse, also die schräge Seite s. Minuten in Stunden: ${eq(`${l('s')} = ${p.v} km/h · ${p.t} : 60 h = ${l(`${fmt(s, 2)} km`)}`)}`, Z(hebe(r, 's'), [`s = ${p.v} km/h · ${p.t} min : 60 min/h`, `s = ${fmt(s, 2)} km`], { resultat: true })],
      [`c) h liegt dem Winkel gegenüber, s ist die lange Seite. Also Sinus: ${eq(`${l('h')} = ${fmt(s * 1000, 0)} m · sin ${a}° = ${l(`${fmt(h, 0)} m`)}`)}`, Z(b(`α = ${a}°`, `h = ${fmt(h, 0)} m`), [`h = ${fmt(s * 1000, 0)} m · sin ${a}°`, `h = ${fmt(h, 0)} m`], { resultat: true })],
      [`d) Gleicher Winkel, jetzt mit den Kräften: ${eq(`${f('F_H')} = ${p.m} kg · 9,81 m/s² · sin ${a}° = ${fmt(FH, 0)} N = ${f(KN(FH / 1000))}`)}`, Z(hebe(b(`α = ${a}°`, `h = ${fmt(h, 0)} m`), 'F_H'), [`F_H = ${p.m} · 9,81 · sin ${a}° = ${fmt(FH, 0)} N`, `F_H = ${KN(FH / 1000)}`], { resultat: true })],
      [`e) Kehren machen den <b>Weg länger und F_H kleiner</b>. Gleiche Höhe auf längerem Weg gibt einen flacheren Winkel. Die Hubarbeit bleibt gleich.`, darunter(eb(12, { FH: 'F_H', FN: 'F_N', comp: [22, 74], h: 'h', l: 's' }), 150, vergleich([{ v: 0.5, t: 'gerade hinauf: kurzer Weg, viel Kraft', farbe: C.L }, { v: 1, t: 'mit Kehren: langer Weg, wenig Kraft', farbe: C.L }]))],
      [`Kontrolle mit der goldenen Regel: ${fmt(FH, 0)} N · ${fmt(s * 1000, 0)} m ≈ ${fmt((FH * s) / 1000, 3)} MJ. Und m · g · h = ${fmt((p.m * g * h) / 1e6, 3)} MJ. Gleich viel. Die Strassenbreite brauchst du nicht.`, b(`α = ${a}°`, `h = ${fmt(h, 0)} m`)],
    ], { falle: 'Prozent als Grad einsetzen. 100 % sind 45°, nicht 100°.' });
  },

  m53: (p) => {
    const al = Math.asin(p.h / p.s), G = (p.m * g) / 1000, FH = (G * p.h) / p.s, FR = p.mu * G * Math.cos(al), FZ = FH + FR, W = FZ * p.s, WR = FR * p.s, W2 = G * p.h, eta = W2 / W, a = fmt(deg(al), 2), a1 = fmt(deg(al), 1), k = (x: number) => fmt(x, 3);
    const b = (o = {}) => eb(deg(al), { F: 'F_Z = ?', FR: 'F_R', h: `h = ${fmt(p.h)} m`, l: `${fmt(p.s)} m`, al: 'α = ?', m: `m = ${p.m} kg`, mu: `μ = ${fmt(p.mu, 2)}`, ...o });
    const mitA = b({ al: `α = ${a1}°` }), fertig = b({ al: `α = ${a1}°`, F: `F_Z = ${KN(FZ)}` });
    const W3 = vergleich([{ v: 1, t: `W der Winde: ${fmt(W, 2)} kJ` }, { v: eta, t: `Hubarbeit W_2: ${fmt(W2, 2)} kJ` }, { v: 1 - eta, t: `Reibarbeit W_R: ${fmt(WR, 2)} kJ`, farbe: '#8a93a0' }]);
    return E([
      [gegGes(`m = ${p.m} kg, ${l(`s = ${fmt(p.s)} m`)}, ${l(`h = ${fmt(p.h)} m`)}, μ = ${fmt(p.mu, 2)}, ${G981}`, `a) α, b) ${f('F_Z')}, c) ${w('W')}, d) ${w('W_R')}, e) η`), nurBis(b(), 'bauteil')],
      [`a) Die Balken sind die schräge, lange Seite. h liegt dem Winkel gegenüber. Also Sinus: ${eq(`sin α = ${fmt(p.h)} m : ${fmt(p.s)} m = ${fmt(p.h / p.s, 4)}`)}, ${eq(`α = <b>${a1}°</b>`)}`, Z(hebe(mitA, `h = ${fmt(p.h)} m`, `${fmt(p.s)} m`), [`sin α = ${fmt(p.h)} : ${fmt(p.s)} = ${fmt(p.h / p.s, 4)}`, `α = ${a1}°`], { resultat: true })],
      [`b) Was muss die Winde überwinden? Zwei Dinge: den Hangabtrieb ${f('F_H')} und die Reibung ${f('F_R')}. Beide zeigen hinunter. Zuerst das Gewicht: ${eq(`F_G = ${p.m} kg · 9,81 m/s² = ${k(G)} kN`)}`, eb(deg(al), { F: 'F_Z = ?', FR: 'F_R', FH: 'F_H', comp: [44, 74], al: `α = ${a1}°` })],
      [`${eq(`${f('F_H')} = ${k(G)} kN · sin ${a}° = ${f(`${k(FH)} kN`)}`)}, ${eq(`${f('F_R')} = ${fmt(p.mu, 2)} · ${k(G)} kN · cos ${a}° = ${f(`${k(FR)} kN`)}`)}`, Z(eb(deg(al), { F: 'F_Z = ?', FR: 'F_R', FH: 'F_H', comp: [44, 74], al: `α = ${a1}°` }), [`F_H = ${k(FH)} kN`, `F_R = ${k(FR)} kN`])],
      [`Beides zusammen: ${eq(`${f('F_Z')} = ${k(FH)} kN + ${k(FR)} kN = ${f(KN(FZ))}`)}`, Z(fertig, [`F_Z = ${k(FH)} + ${k(FR)}`, `F_Z = ${KN(FZ)}`], { resultat: true })],
      [`c) Die Winde zieht entlang der Balken. Ihr Weg ist darum ${l('s')}, nicht h: ${eq(`${w('W')} = ${k(FZ)} kN · ${fmt(p.s)} m = ${w(`${fmt(W, 2)} kJ`)}`)}`, Z(hebe(fertig, `${fmt(p.s)} m`), [`W = ${k(FZ)} kN · ${fmt(p.s)} m`, `W = ${fmt(W, 2)} kJ`], { resultat: true })],
      [`d) Auch die Reibung wirkt auf dem ganzen Weg s: ${eq(`${w('W_R')} = ${k(FR)} kN · ${fmt(p.s)} m = ${w(`${fmt(WR, 2)} kJ`)}`)}. Das wird Wärme.`, Z(hebe(fertig, 'F_R'), [`W_R = ${k(FR)} kN · ${fmt(p.s)} m`, `W_R = ${fmt(WR, 2)} kJ`], { resultat: true })],
      [`e) Nützlich ist nur das Heben: ${eq(`W_2 = ${k(G)} kN · ${fmt(p.h)} m = ${fmt(W2, 2)} kJ`)}. Nutzen durch Aufwand: ${eq(`η = ${fmt(W2, 2)} : ${fmt(W, 2)} = <b>${fmt(eta, 3)}</b>`)}`, Z(darunter(mitA, 210, W3), [`η = ${fmt(W2, 2)} : ${fmt(W, 2)} = ${fmt(eta, 3)}`], { resultat: true })],
      [`Kontrolle: Hubarbeit + Reibarbeit = ${fmt(W2, 2)} kJ + ${fmt(WR, 2)} kJ ≈ ${fmt(W, 2)} kJ. Das ist genau die Arbeit der Winde.`, darunter(fertig, 210, W3)],
    ], { falle: 'Für die Arbeit der Winde den Weg h nehmen. h gehört nur zur Hubarbeit.' });
  },

  m54: (p) => {
    const G = (p.m * g) / 1000, FH = G * Math.sin(rad(p.al)), FN = G * Math.cos(rad(p.al)), FR = p.FZ - FH, mu = FR / FN, vs = p.v / 3.6, P = p.FZ * vs, Pe = mu * G * vs, Fz = `F_Z = ${KN(p.FZ)}`;
    const b = (o = {}) => eb(16, { F: Fz, FR: 'F_R', FH: 'F_H', FN: 'F_N', comp: [44, 74], al: `α = ${p.al}°`, ...o });
    return E([
      [gegGes(`m = ${fmt(p.m / 1000)} t, α = ${p.al}°, ${w(`v = ${p.v} km/h`)}, ${f(Fz)}, ${G981}`, `a) ${f('F_H')}, b) ${f('F_R')}, c) μ, d) P_Z, e) P auf ebener Strasse`), nurBis(b(), 'bauteil')],
      [`Skizziere die Kräfte (steiler gezeichnet). Der Lkw fährt hinauf. Gegen ihn wirken ${f('F_H')} und der Fahrwiderstand ${f('F_R')}. v ist konstant, also ${eq(`${f('F_Z')} = ${f('F_H')} + ${f('F_R')}`)}`, darunter(b(), WH, waage([{ v: FH / p.FZ, t: 'F_H' }, { v: FR / p.FZ, t: 'F_R' }], [{ v: 1, t: Fz }]))],
      [`a) Zuerst das Gewicht: ${eq(`F_G = ${p.m} kg · 9,81 m/s² = ${KN(G)}`)}. Davon der Teil entlang der Strasse: ${eq(`${f('F_H')} = ${KN(G)} · sin ${p.al}° = ${f(KN(FH))}`)}`, Z(hebe(b(), 'F_H'), [`F_H = ${KN(G)} · sin ${p.al}°`, `F_H = ${KN(FH)}`], { resultat: true })],
      [`b) Was von der Zugkraft übrig bleibt, geht für den Fahrwiderstand drauf: ${eq(`${f('F_R')} = ${KN(p.FZ)} − ${KN(FH, 3)} = ${f(KN(FR))}`)}`, Z(hebe(b(), 'F_R'), [`F_R = ${KN(p.FZ)} − ${KN(FH, 3)}`, `F_R = ${KN(FR)}`], { resultat: true })],
      [`c) μ vergleicht den Widerstand mit der Kraft auf die Strasse: ${eq(`F_N = ${KN(G)} · cos ${p.al}° = ${KN(FN)}`)}, ${eq(`μ = ${KN(FR, 3)} : ${KN(FN)} = <b>${fmt(mu, 4)}</b>`)}`, Z(hebe(b(), 'F_R', 'F_N'), [`F_N = ${KN(FN)}`, `μ = ${fmt(FR, 3)} : ${fmt(FN, 2)} = ${fmt(mu, 4)}`], { resultat: true })],
      [`d) Leistung ist Kraft mal Tempo, v in m/s: ${p.v} : 3,6 = ${fmt(vs, 2)} m/s. ${eq(`P_Z = ${KN(p.FZ)} · ${fmt(vs, 2)} m/s = <b>${fmt(P, 1)} kW</b>`)}`, Z(hebe(b(), Fz), [`P_Z = ${KN(p.FZ)} · ${fmt(vs, 2)} m/s`, `P_Z = ${fmt(P, 1)} kW`], { resultat: true })],
      [`e) Eben fällt F_H weg und das ganze Gewicht drückt auf die Strasse. Es bleibt nur μ · F_G: ${eq(`P = ${fmt(mu, 4)} · ${KN(G)} · ${fmt(vs, 2)} m/s = <b>${fmt(Pe, 1)} kW</b>`)}`, Z(flach, [`P = ${fmt(mu, 4)} · ${fmt(G, 2)} · ${fmt(vs, 2)}`, `P = ${fmt(Pe, 1)} kW`], { resultat: true })],
      [`Kontrolle: F_H macht den Unterschied: ${KN(FH)} · ${fmt(vs, 2)} m/s = ${fmt(FH * vs, 1)} kW. Plus ${fmt(Pe, 1)} kW gibt rund ${fmt(P, 1)} kW. Die Länge ${p.l} m brauchst du nicht.`, darunter(flach, 150, vergleich([{ v: 1, t: `am Berg: ${fmt(P, 1)} kW` }, { v: Pe / P, t: `eben: ${fmt(Pe, 1)} kW` }]))],
    ], { falle: 'μ direkt aus der Zugkraft rechnen. In F_Z steckt auch F_H, das musst du zuerst abziehen.' });
  },

  m55: (p) => {
    const t = Math.tan(rad(p.al)), M = [['Stahl', 0.25, 0.15], ['Polyamid', 0.3, 0.3], ['Holz', 0.55, 0.35]] as const, aG = deg(Math.atan(0.55));
    // Rutsche: Die Reibkraft hält das Teil fest, sie zeigt also hangaufwärts.
    const b = (al = `α = ${p.al}°`, w0 = p.al) => eb(w0, { F: 'F_R', FH: 'F_H', FN: 'F_N', comp: [Math.max(22, 74 * Math.tan(rad(w0))), 74], al });
    const teil = (i: number): [string, Bild] => {
      const [n, H, G] = M[i], u = t > H ? `tan α = ${fmt(t, 3)} ist grösser als μ_H = ${fmt(H, 2)}. Der Hangabtrieb gewinnt sofort: Es <b>rutscht von selbst los</b>.`
        : t > G ? `tan α = ${fmt(t, 3)} liegt zwischen μ_G = ${fmt(G, 2)} und μ_H = ${fmt(H, 2)}. Es <b>bleibt liegen, gleitet nach einem Stoss aber weiter</b>.`
          : `tan α = ${fmt(t, 3)} ist kleiner als μ_G = ${fmt(G, 2)}. Es <b>bleibt liegen und stoppt nach einem Stoss wieder</b>.`;
      return [`${'bcd'[i]}) ${n}, trocken auf Stahl. ${u}`, allein(200, `${n}: tan α und Reibungszahlen`, (s, y) => { strahl(n, H, G, t)(s, y); legende(s, y + 160); })];
    };
    return E([
      [gegGes(`α = ${p.al}°, Stahlblech, Teile aus Stahl, Polyamid und Holz, trocken`, 'a) F_H : F_N, b) bis d) was macht jedes Teil? e) Winkel, ab dem alle rutschen'), nurBis(b(), 'bauteil')],
      [`Zwei Kräfte kämpfen: ${f('F_H')} zieht hinunter, ${f('F_R')} hält dagegen und zeigt hinauf. Die Masse steckt in beiden und kürzt sich. Darum reicht der Winkel.`, b()],
      [`a) ${eq(`F_H : F_N = sin α : cos α = tan α = tan ${p.al}° = <b>${fmt(t, 3)}</b>`)}. Diese Zahl vergleichst du jetzt mit den Reibungszahlen.`, Z(b(), [`tan ${p.al}° = ${fmt(t, 3)}`], { resultat: true })],
      teil(0), teil(1), teil(2),
      [`e) Alle rutschen erst, wenn auch das griffigste Teil rutscht. Das ist Holz mit μ_H = 0,55. Grenzfall: ${eq(`tan α = 0,55`)}, also ${eq(`α = <b>${fmt(aG, 1)}°</b>`)}`, Z(b(`α = ${fmt(aG, 1)}°`, aG), ['tan α = μ_H = 0,55', `α = ${fmt(aG, 1)}°`], { resultat: true })],
      [`Kontrolle: tan ${fmt(aG, 1)}° = ${fmt(Math.tan(rad(+aG.toFixed(1))), 2)}. Das ist grösser als 0,25 und 0,30, also rutschen Stahl und Polyamid dann schon lange.`, b(`α = ${fmt(aG, 1)}°`, aG)],
    ], { falle: 'Haft- und Gleitreibung verwechseln. Zum Losrutschen zählt μ_H, zum Weitergleiten μ_G.' });
  },

  m56: (p) => {
    const a = Math.acos(p.q / 100), S = Math.sin(a), at = `${fmt(deg(a), 2)}°`;
    const b = (al: string | undefined = 'α') => eb(25, { FH: 'F_H', FN: 'F_N', comp: [60, 74], h: 'h', l: 's', al });
    return E([
      [gegGes(`ohne Reibung, Weg ${l('s')} auf der Ebene, Höhe ${l('h')}. Beispiel: F_N = ${p.q} % von F_G`, 'a) W entlang der Ebene, b) s durch h ersetzen, c) was bleibt? d) α, e) F_H in %'), nurBis(b(), 'mass')],
      [`a) Arbeit zählt nur mit der Kraft <b>in Wegrichtung</b>. Entlang der Ebene wirkt ${f('F_H')}, der Weg ist ${l('s')}. Also ${eq(`W = <b>F_H · s</b>`)}. F_N steht quer und verrichtet keine Arbeit.`, Z(hebe(b(), 'F_H', 's'), ['W = F_H · s'], { resultat: true })],
      [`b) h liegt gegenüber von α, s ist die lange Seite: sin α = h : s. Mal s, dann durch sin α: ${eq(`${l('s')} = <b>h : sin α</b>`)}`, Z(hebe(b(), 'h', 's'), ['sin α = h : s', 's = h : sin α'], { resultat: true })],
      [`c) Setz F_H = F_G · sin α und s ein. sin α steht einmal oben und einmal unten, es kürzt sich: ${eq('W = F_G · sin α · h : sin α = <b>F_G · h</b>')}`, Z(b(), ['W = F_G · sin α · h : sin α', 'W = F_G · h'], { resultat: true })],
      [`Das ist genau die Hubarbeit beim senkrechten Heben. Die Rampe spart Kraft, aber keine Arbeit. Der Winkel spielt keine Rolle.`, darunter(b(), 150, vergleich([{ v: 1, t: 'Rampe: kleine Kraft · langer Weg' }, { v: 1, t: 'Heben: grosse Kraft · kurzer Weg' }]))],
      [`d) F_N ist der Teil quer zur Ebene, dazu gehört der Cosinus: ${eq(`cos α = F_N : F_G = ${fmt(p.q / 100, 2)}`)}, also ${eq(`α = <b>${at}</b>`)}`, Z(hebe(b(`α = ${at}`), 'F_N', 'F_G'), [`cos α = ${fmt(p.q / 100, 2)}`, `α = ${at}`], { resultat: true })],
      [`e) ${eq(`F_H : F_G = sin ${at} = ${fmt(S, 3)} = <b>${fmt(S * 100, 1)} %</b>`)}`, Z(hebe(b(`α = ${at}`), 'F_H'), [`sin ${at} = ${fmt(S, 3)}`, `F_H = ${fmt(S * 100, 1)} % von F_G`], { resultat: true })],
      [`Kontrolle mit Pythagoras: ${fmt(p.q / 100, 2)}² + ${fmt(S, 3)}² = ${fmt((p.q / 100) ** 2 + S ** 2, 2)}. F_N und F_H stehen rechtwinklig, darum sind es zusammen mehr als 100 %, wenn man nur addiert.`, darunter(b(`α = ${at}`), 150, vergleich([{ v: p.q / 100, t: `F_N: ${p.q} %`, farbe: C.F }, { v: S, t: `F_H: ${fmt(S * 100, 1)} %`, farbe: C.F }]))],
    ], { falle: `100 % − ${p.q} % rechnen. Kräfte mit verschiedener Richtung darf man nicht einfach abziehen.` });
  },

  'kn-mas2': (p) => {
    const di = Math.min(p.di, p.D - 100), V = (Math.PI * (p.D ** 2 - di ** 2) * p.L) / 4e6, m = V * 2.4, FG = m * g, F = (FG * p.h) / p.l, W = FG * p.h, info = `h = ${fmt(p.h)} m, l = ${p.l} m`;
    const al = Math.round(deg(Math.asin(p.h / p.l)));
    const b = (Ft = 'F = ?', Gt = 'F_G'): Bild => () => gross(rampe({ al, mat: 'Beton', F: Ft, FG: Gt, info }), T);
    const r = ring(p.D, di, p.L), dm = (x: number) => fmt(x / 100), ok = b(`F = ${fmt(F)} N`, `F_G = ${fmt(FG)} N`);
    const gold = vergleich([{ v: 1, t: `Rampe: ${fmt(F)} N · ${p.l} m = ${fmt(W)} J` }, { v: 1, t: `Heben: ${fmt(FG)} N · ${fmt(p.h)} m = ${fmt(W)} J` }]);
    return E([
      [gegGes(`Ring ${l(`⌀${p.D} / ⌀${di} × ${p.L} mm`)}, ρ = 2,4 kg/dm³, Rampe ${l(`l = ${p.l} m`)}, ${l(`h = ${fmt(p.h)} m`)}`, `a) m in kg, b) ${f('F')} in N, c) ${w('W')} in J`), nurBis(b(), 'bauteil')],
      [`a) Ohne Masse kein Gewicht. Schau zuerst den Ring allein an. Rechne alle Masse in dm, dann passt es zur Dichte in kg/dm³: 100 mm = 1 dm.`, r],
      [`Grosser Kreis minus Loch, mal Länge: ${eq(`V = π · (${dm(p.D)}² − ${dm(di)}²) : 4 · ${dm(p.L)} dm³ = ${fmt(V, 3)} dm³`)}`, Z(r, [`V = π · (${dm(p.D)}² − ${dm(di)}²) : 4 · ${dm(p.L)}`, `V = ${fmt(V, 3)} dm³`])],
      [`${eq(`m = V · ρ = ${fmt(V, 3)} dm³ · 2,4 kg/dm³ = <b>${fmt(m)} kg</b>`)}`, Z(r, [`m = ${fmt(V, 3)} dm³ · 2,4 kg/dm³`, `m = ${fmt(m)} kg`], { resultat: true })],
      [`Jetzt auf die Rampe. Nach unten zieht das Gewicht: ${eq(`${f('F_G')} = ${fmt(m)} kg · 9,81 m/s² = ${f(`${fmt(FG)} N`)}`)}`, Z(b('F = ?', `F_G = ${fmt(FG)} N`), [`F_G = ${fmt(m)} · 9,81 = ${fmt(FG)} N`])],
      [`b) Goldene Regel ohne Reibung: ${eq(`${f('F')} · ${l('l')} = ${f('F_G')} · ${l('h')}`)}. Der Weg l ist ${fmt(p.l / p.h)}-mal so lang wie h, also ist F ${fmt(p.l / p.h)}-mal kleiner als F_G.`, hebe(b('F = ?', `F_G = ${fmt(FG)} N`), info)],
      [`${eq(`${f('F')} = ${fmt(FG)} N · ${fmt(p.h)} m : ${p.l} m = ${f(`${fmt(F)} N`)}`)}`, Z(ok, [`F = ${fmt(FG)} · ${fmt(p.h)} : ${p.l}`, `F = ${fmt(F)} N`], { resultat: true })],
      [`c) ${eq(`${w('W')} = ${f('F_G')} · ${l('h')} = ${fmt(FG)} N · ${fmt(p.h)} m = ${w(`${fmt(W)} J`)}`)}`, Z(ok, [`W = ${fmt(FG)} N · ${fmt(p.h)} m`, `W = ${fmt(W)} J`], { resultat: true })],
      [`Kontrolle: Entlang der Rampe ist es gleich viel: ${fmt(F)} N · ${p.l} m ≈ ${fmt(W)} J. Die Rampe spart Kraft, keine Arbeit.`, darunter(ok, 150, gold)],
    ], { falle: 'Den Ring wie einen vollen Zylinder rechnen, oder mm nicht in dm umrechnen.' });
  },
};
