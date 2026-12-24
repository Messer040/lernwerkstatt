// Bild-Erklärung d39–d42 (Abgleich Arbeitsbuch Physik). Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, dazu, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { eq, f, l, m, r } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { C, balken, blatt, boden, bolzen, drehbock, el, kiste, kraft, line, massH, ref, txt } from '../../../core/draw/svg';
import * as B from './bilder-ap';
import { HOF, arm, bogen, ergibt, rechne, ring } from './erklaerung-hilfe';

type S = SVGSVGElement;
const kl = (s: S, x: number, y: number, t: string, o: Record<string, string | number> = {}) => txt(s, x, y, t, { 'font-size': 18, 'font-weight': 600, 'text-anchor': 'middle', ...o });

/** Vier Alltagshebel schematisch: oben zweiseitig (Schranke), unten einseitig (Schubkarre-Prinzip). */
function hebelarten(unten: boolean) {
  const s = blatt(unten ? 350 : 190, 'Zweiseitiger und einseitiger Hebel');
  drehbock(s, 210, 97, 44);
  balken(s, 110, 590, 90);
  kiste(s, 96, 66, 48, 48);
  bolzen(s, 210, 90);
  kraft(s, 120, 118, 120, 160, 'F_1', 134, 154, { 'font-size': 18 });
  kraft(s, 400, 100, 400, 150, 'F_2', 414, 144, { 'font-size': 18 });
  kl(s, 210, 62, 'D');
  kl(s, 420, 62, 'Bahnschranke: zweiseitig', { fill: C.M });
  if (unten) {
    drehbock(s, 120, 267, 44);
    balken(s, 104, 590, 260);
    kiste(s, 220, 210, 60, 43);
    bolzen(s, 120, 260);
    kraft(s, 250, 270, 250, 322, 'Last', 264, 316, { 'font-size': 18 });
    kraft(s, 560, 330, 560, 272, 'Hand', 546, 320, { 'font-size': 18, 'text-anchor': 'end' });
    kl(s, 90, 244, 'D');
    kl(s, 440, 236, 'Schubkarre: einseitig', { fill: C.M });
  }
  return s;
}
/** Hebel im Gleichgewicht, rein mit Formelzeichen. */
function gleich() {
  const s = blatt(260, 'Hebel im Gleichgewicht');
  drehbock(s, 220, 137, 46);
  balken(s, 104, 580, 130);
  bolzen(s, 220, 130);
  kraft(s, 120, 140, 120, 222, 'F_1 gross', 132, 220, { 'font-size': 18 });
  kraft(s, 560, 140, 560, 176, 'F_2 klein', 546, 180, { 'font-size': 18, 'text-anchor': 'end' });
  massH(s, 120, 220, 52, 'l_1', 118);
  massH(s, 220, 560, 52, 'l_2', 118);
  s.querySelectorAll('text').forEach((t) => { if (Number(t.getAttribute('font-size')) < 18) t.setAttribute('font-size', '18'); });
  bogen(s, 220, 130, 36, -100, -165, 'M_1 ↺', 206, 82, { 'text-anchor': 'end' });
  bogen(s, 220, 130, 36, -80, -15, 'M_2 ↻', 234, 82);
  return s;
}
/** Hebelschere mit normalem Griff, optional mit aufgestecktem Rohr. */
function schere(rohr: boolean) {
  const s = blatt(280, 'Hebelschere mit und ohne Rohr');
  boden(s, 40, 236, 230, 14);
  s.append(el('rect', { x: 60, y: 176, width: 170, height: 60, fill: C.GESTELL, stroke: '#555', 'stroke-width': 2 }));
  s.append(el('rect', { x: 120, y: 166, width: 210, height: 7, fill: '#8f9aa6', stroke: '#444' })); // Blech
  if (rohr) balken(s, 330, 600, 120, 26);
  balken(s, 74, 420, 120, 16);
  s.append(el('polygon', { points: '110,128 220,128 220,150 110,164', fill: '#c9d6e6', stroke: C.STAHLRAND, 'stroke-width': 2 }));
  bolzen(s, 88, 120);
  kl(s, 60, 112, 'D');
  kl(s, 344, 190, 'Blech', { 'text-anchor': 'start', 'font-weight': 400 });
  const x = rohr ? 580 : 400;
  kraft(s, x, 50, x, 104, 'Hand', x - 12, 70, { 'font-size': 18, 'text-anchor': 'end' });
  kraft(s, 170, 64, 170, 158, rohr ? 'zu gross!' : 'F_S', 182, 88, { 'font-size': 18, ...HOF });
  if (rohr) { s.lastElementChild!.previousElementSibling!.setAttribute('stroke-width', '7'); kl(s, 470, 154, 'Rohr', { 'font-weight': 400 }); }
  massH(s, 88, x, 30, '', 110);
  kl(s, (88 + x) / 2 + 30, 24, rohr ? 'l viel länger' : 'l', { fill: C.L });
  return s;
}

export const SCHRITTE_AP: SchrittMap = {
  d39: (p) => {
    const a = (p.phi * Math.PI) / 180, F = (p.F2 * p.r2) / p.r1, r0 = p.r1 * Math.cos(a), Fs = F / Math.cos(a), z = (Fs / F - 1) * 100;
    const o = { r1: `r_1 = ${p.r1} mm`, r2: `r_2 = ${p.r2} mm`, F2: `F_2 = ${p.F2} N` };
    const g = (F1: string): Bild => () => B.fusspedal({ ...p, phi: 0 }, { ...o, F1, phi: '' });
    const s0 = (F1: string, r?: string): Bild => () => B.fusspedal(p, { ...o, F1, phi: `${p.phi}°`, r0: r });
    return E([
      [gegGes(`${f(`F_2 = ${p.F2} N`)}, ${l(`r_1 = ${p.r1} mm`)}, ${l(`r_2 = ${p.r2} mm`)}, Winkel ${p.phi}°`, `a) ${f('F_1')} senkrecht, b) ${f("F_1'")} schräg, c) Mehraufwand in %`), nurBis(g(''), 'bauteil')],
      [`Fuss und Druckstange liegen beide rechts von ${m('D')}: einseitiger Hebel. Der Fuss drückt nach unten ${m('↻')}, die Stange stemmt nach oben ${m('↺')}. Beide Arme beginnen bei D.`, dazu(g('F_1 = ?'), (s) => ring(s, 90, 200))],
      [`a) Der Fuss drückt senkrecht aufs waagrechte Pedal. Also ist ${l('r_1')} direkt der Hebelarm. Teile durch r_1: ${eq(`${f('F_1')} = ${f('F_2')} · ${l('r_2')} : ${l('r_1')}`)}`, mitZeilen(dazu(hebe(g('F_1 = ?'), o.r1), (s) => arm(s, 90, 200, 410, 200)), ['F_1 · r_1 = F_2 · r_2', 'F_1 = F_2 · r_2 : r_1'])],
      ergibt(g(`F_1 = ${fmt(F)} N`), 'a)', `${f('F_1')} = ${f(`${p.F2} N`)} · ${l(`${p.r2} mm`)} : ${l(`${p.r1} mm`)} = ${f(`${fmt(F)} N`)}`),
      [`b) Jetzt drückt der Fuss schräg. Verlängere die Kraft zur Wirkungslinie. Der wirksame Hebelarm steht rechtwinklig darauf und ist kürzer als r_1.`, hebe(s0("F_1' = ?", 'wirksamer Hebelarm'), 'wirksamer Hebelarm')],
      rechne(s0("F_1' = ?", `${fmt(r0, 1)} mm`), `Im rechtwinkligen Dreieck ist r_1 die lange Seite. Der Arm liegt am Winkel ${p.phi}° an, also Kosinus:`, l(`r_1 · cos ${p.phi}° = ${p.r1} mm · cos ${p.phi}° = ${fmt(r0, 1)} mm`)),
      ergibt(s0(`F_1' = ${fmt(Fs)} N`, `${fmt(r0, 1)} mm`), 'b) Gleiches Moment der Stange, aber kürzerer Arm:', `${f("F_1'")} = ${f(`${p.F2} N`)} · ${l(`${p.r2} mm`)} : ${l(`${fmt(r0, 1)} mm`)} = ${f(`${fmt(Fs)} N`)}`),
      ergibt(hebe(s0(`F_1' = ${fmt(Fs)} N`), `F_1' = ${fmt(Fs)} N`), `c) Vergleichswert ist F_1, das sind 100 %. Mehr sind ${fmt(Fs, 1)} N − ${fmt(F, 1)} N = ${fmt(Fs - F, 1)} N:`, `${fmt(Fs - F, 1)} N : ${fmt(F, 1)} N · 100 % = ${fmt(z, 1)} %`),
      [`Kontrolle: ${fmt(Fs, 1)} N · ${fmt(r0, 1)} mm ≈ ${fmt(Fs * r0)} N·mm und ${p.F2} N · ${p.r2} mm = ${fmt(p.F2 * p.r2)} N·mm. Gleich gross. Schräg treten kostet mehr Kraft, das passt.`, mitZeilen(s0(`F_1' = ${fmt(Fs)} N`, `${fmt(r0, 1)} mm`), [`Fuss: ${fmt(Fs * r0)} N·mm`, `Stange: ${fmt(p.F2 * p.r2)} N·mm`])],
    ]);
  },

  d40: (p) => {
    const M = p.F1 * p.a, Fe = M / p.l, l2 = M / p.F2, F1 = `F_1 = ${fmt(p.F1)} N`;
    const vor = (F2: string, unten = 'Hebelarm ab D'): Bild => () => B.endschalter({ a: p.a, l: p.l, l2: p.l }, { a: `${p.a}`, l: `${p.a} + ${fmt(p.l - p.a)} = ${p.l}`, l2: unten, F1, F2 });
    const nach = (t: string): Bild => () => B.endschalter({ a: p.a, l: p.l, l2 }, { a: `${p.a}`, l: `vorher ${p.l}`, l2: t, F1, F2: `F_2 = ${fmt(p.F2)} N` });
    const k = 420 / p.l, xD = 110;
    return E([
      [gegGes(`${f(F1)} am Stift, ${l(`${p.a} mm`)} bis zum Stift, ${l(`${fmt(p.l - p.a)} mm`)} weiter bis zum Ende, neu ${f(`F_2 = ${fmt(p.F2)} N`)}`, `a) ${f('Kraft am Ende')}, b) ${l('neue Länge ab D')}, c) ${l('Verkürzung')}`), nurBis(vor('F = ?'), 'bauteil')],
      [`Skizze: Drehpunkt ${m('D')} links. Der Stift drückt den Hebel nach oben ${m('↺')}. Der Schlitten drückt am Ende nach unten ${m('↻')}. Beide rechts von D: einseitiger Hebel.`, dazu(vor('F = ?'), (s) => ring(s, xD, 130))],
      rechne(hebe(vor('F = ?'), `${p.a} + ${fmt(p.l - p.a)} = ${p.l}`), `Falle: Die ${fmt(p.l - p.a)} mm sind ab dem Stift gemessen. Der Hebelarm beginnt aber bei D.`, l(`${p.a} mm + ${fmt(p.l - p.a)} mm = ${p.l} mm`)),
      rechne(dazu(hebe(vor('F = ?'), F1), (s) => arm(s, xD, 130, xD + p.a * k, 130)), 'Der Stift braucht immer das gleiche Moment, egal wie lang der Hebel ist:', m(`M = ${fmt(p.F1)} N · ${p.a} mm = ${fmt(M)} N·mm`)),
      ergibt(vor(`F = ${fmt(Fe)} N`), 'a) Moment durch den ganzen Hebelarm:', `${f('F')} = ${m(`${fmt(M)} N·mm`)} : ${l(`${p.l} mm`)} = ${f(`${fmt(Fe)} N`)}`),
      [`b) Er soll erst bei der grösseren Kraft ${f(`${fmt(p.F2)} N`)} schalten. Grössere Kraft heisst kürzerer Arm. Umstellen: ${eq(`${l('l_2')} = ${m('M')} : ${f('F_2')}`)}`, mitZeilen(hebe(nach('l_2 = ?'), `F_2 = ${fmt(p.F2)} N`, 'l_2 = ?'), ['F_2 · l_2 = M', 'l_2 = M : F_2'])],
      ergibt(nach(`nachher ${fmt(l2)}`), 'b)', `${l('l_2')} = ${m(`${fmt(M)} N·mm`)} : ${f(`${fmt(p.F2)} N`)} = ${l(`${fmt(l2)} mm`)}`),
      ergibt(dazu(nach(`nachher ${fmt(l2)}`), (s) => s.append(el('rect', { x: xD + l2 * k, y: 120, width: (p.l - l2) * k, height: 20, fill: 'none', stroke: '#e0b400', 'stroke-width': 4 }))), 'c) Abschneiden musst du den Unterschied, das gestrichelte Stück:', l(`${p.l} mm − ${fmt(l2)} mm = ${fmt(p.l - l2)} mm`)),
      [`Kontrolle: ${fmt(p.F2)} N · ${fmt(l2)} mm = ${fmt(p.F2 * l2)} N·mm. Das ist genau das Moment des Stifts. Kürzer und mehr Kraft: So schaltet er nicht mehr zu leicht.`, mitZeilen(nach(`nachher ${fmt(l2)}`), [`vorher: ${fmt(Fe)} N · ${p.l} mm = ${fmt(M)} N·mm`, `nachher: ${fmt(p.F2)} N · ${fmt(l2)} mm = ${fmt(p.F2 * l2)} N·mm`])],
    ]);
  },

  d41: () => E([
    [`a) Such bei jedem Gegenstand den Drehpunkt ${m('D')}. Liegt er zwischen den zwei Kräften, ist der Hebel zweiseitig. Bei der ${m('Bahnschranke')} hängt links das Gegengewicht, rechts der lange Baum.`, () => { const s = hebelarten(false); ring(s, 210, 90, 15); return s; }],
    [`Bei der Schubkarre ist das Rad der Drehpunkt. Last und Hand liegen auf der gleichen Seite: einseitig. Gleich ist es bei Nussknacker, Flaschenöffner und Tür. D liegt dort immer am Ende.`, () => { const s = hebelarten(true); ring(s, 120, 260, 15); return s; }],
    [`b) Der Hebel steht still. Also darf keine der zwei Drehungen gewinnen: ${m('Beide Momente sind gleich gross')} und drehen gegeneinander.`, gleich],
    [`Die Kräfte selbst sind meist verschieden. Am kurzen Arm ${l('l_1')} wirkt die grosse Kraft, am langen Arm ${l('l_2')} die kleine. Gleich ist nur das Produkt Kraft mal Hebelarm.`, mitZeilen(gleich, ['F_1 · l_1 = F_2 · l_2'])],
    [`c) Die Hebelschere ist für den normalen Griff gebaut. Handkraft mal ${l("Grifflänge l")} gibt das Moment. Daraus entsteht die Schneidkraft.`, () => schere(false)],
    [`Ein Rohr macht den Arm viel länger. Mit der gleichen Hand wird das Moment grösser. ${f('Die Schneidkraft wird zu gross')}, die Schneide kann ausbrechen. Warnung: Das Rohr kann auch abrutschen.`, () => schere(true)],
  ]),

  d42: (p) => {
    const c = (n: number) => fmt(n / 10), q = (D: number) => (Math.PI / 4) * (D ** 2 - p.d ** 2) / 1000, L2 = p.L - p.b;
    const V1 = q(p.D1) * p.b, V2 = q(p.D2) * L2, x1 = p.b / 2, x2 = p.b + L2 / 2, V = V1 + V2, xs = (V1 * x1 + V2 * x2) / V;
    const k = Math.min(330 / p.L, 230 / p.D1), X = (v: number) => 130 + v * k, cy = 180, H = (d: number) => (d * k) / 2;
    const b = () => B.bundbuchse(p), fertig = () => B.bundbuchse(p, { xs: `x_s = ${fmt(xs, 1)}` });
    const rahmen = (n: 1 | 2): Bild => dazu(b, (s) => s.append(el('rect', { x: X(n === 1 ? 0 : p.b), y: cy - H(n === 1 ? p.D1 : p.D2), width: (n === 1 ? p.b : L2) * k, height: 2 * H(n === 1 ? p.D1 : p.D2), fill: 'none', stroke: '#e0b400', 'stroke-width': 5 })));
    const pkt = (s: S, v: number, lab: string) => { s.append(el('circle', { cx: X(v), cy, r: 5, fill: C.L, stroke: '#fff', 'stroke-width': 1.5 })); txt(s, X(v), cy - 12, lab, { fill: C.L, 'font-weight': 700, 'font-size': 18, 'text-anchor': 'middle', ...HOF }); };
    return E([
      [gegGes(`Bund ${l(`⌀ ${p.D1} × ${p.b}`)}, Schaft ${l(`⌀ ${p.D2}`)}, Bohrung ${l(`⌀ ${p.d}`)}, Länge ${l(`${p.L} mm`)}`, `a) V_1, b) V_2, c) ${r('x_s')}, d) Wohin wandert S?`), nurBis(b, 'bauteil')],
      [`Teile die Buchse beim Absatz. Links ist der Bund V_1, rechts der Schaft V_2. Beide sind Hohlzylinder: Kreisring mal Länge. Die Bohrung geht durch beide Teile.`, b],
      ergibt(rahmen(1), `a) In cm rechnen, dann kommen direkt cm³ heraus. Zuerst quadrieren, dann abziehen:`, `V_1 = π : 4 · (${c(p.D1)}² − ${c(p.d)}²) cm² · ${c(p.b)} cm = ${fmt(V1)} cm³`),
      ergibt(rahmen(2), `b) Der Schaft ist nur ${l(`${p.L} − ${p.b} = ${L2} mm`)} lang:`, `V_2 = π : 4 · (${c(p.D2)}² − ${c(p.d)}²) cm² · ${c(L2)} cm = ${fmt(V2)} cm³`),
      [`Abstände ab der linken Stirnfläche bis zur Mitte jedes Teils: ${l(`x_1 = ${p.b} : 2 = ${fmt(x1)} mm`)}. Beim Schaft kommt der Bund dazu: ${l(`x_2 = ${p.b} + ${L2} : 2 = ${fmt(x2)} mm`)}.`, dazu(b, (s) => { pkt(s, x1, '1'); pkt(s, x2, '2'); arm(s, X(0), cy + 24, X(x2), cy + 24); })],
      [`c) Volumen mal Abstand, beide zusammenzählen und durch das ganze Volumen teilen. Der grössere Teil zieht den Schwerpunkt stärker zu sich.`, mitZeilen(dazu(b, (s) => { pkt(s, x1, '1'); pkt(s, x2, '2'); }), ['x_s = (V_1 · x_1 + V_2 · x_2) : (V_1 + V_2)', `V_1 + V_2 = ${fmt(V)} cm³`])],
      ergibt(fertig, 'c)', `${r('x_s')} = (${fmt(V1)} · ${fmt(x1)} + ${fmt(V2)} · ${fmt(x2)}) : ${fmt(V)} mm = ${r(`${fmt(xs, 1)} mm`)}`),
      [`Kontrolle: Ohne Bund läge S in der halben Länge, bei ${fmt(p.L / 2)} mm. Der schwere Bund zieht S nach links. ${fmt(xs, 1)} mm ist kleiner als ${fmt(p.L / 2)} mm, das passt.`, dazu(fertig, (s) => line(s, X(p.L / 2), cy + 8, X(p.L / 2), cy + H(p.D2) + 8, { stroke: C.L, 'stroke-width': 2.4, 'stroke-dasharray': '7 4' }))],
      [`d) Aufbohren nimmt ein dünnes Rohr weg. Dessen Mitte liegt bei ${fmt(p.L / 2)} mm, also rechts von S. Rechts fehlt danach mehr. S wandert ${r('nach links, zum Bund')}.`, dazu(fertig, (s) => { line(s, X(xs) - 10, cy, X(xs) - 52, cy, { stroke: C.R, 'stroke-width': 4, 'marker-end': ref(s, 'R') }); for (const z of [-1, 1]) s.append(el('rect', { x: X(0), y: z < 0 ? cy - H(p.d + 4) : cy + H(p.d), width: p.L * k, height: H(4), fill: '#ffd84d', opacity: 0.8 })); })],
    ]);
  },
};
