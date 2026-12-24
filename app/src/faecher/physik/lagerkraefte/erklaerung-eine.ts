// Bild-Erklärungen zu «Bauteil mit einer Lagerstelle» (l24–l29, l46).
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, E, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { C, el } from '../../../core/draw/svg';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import * as BA from './bilder-ap';
import { eck, ersatz, knoten, sinnPfeil } from './erklaerung-bild';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any;
const deg = (r: number) => (r * 180) / Math.PI;
const ring = (s: SVGSVGElement, x: number, y: number) => s.append(el('circle', { cx: x, cy: y, r: 13, fill: 'none', stroke: C.M, 'stroke-width': 3 }));

/** Winkelhebel mit Drehpunkt-Ring und Drehsinn (Lage wie in bilder.ts, winkelhebel). */
const hebelM = (p: P, o: { F?: string; F1?: string } = {}): Bild => dazu(() => B.winkelhebel(p, o), (s) => {
  const k = Math.min(1.5, 150 / p.h, 190 / p.c), ax = 250, ay = 205, ty = ay - p.h * k, rx = ax + p.c * k;
  ring(s, ax, ay);
  sinnPfeil(s, ax - 32, ty + 26, false);
  sinnPfeil(s, rx - 24, ay + 44, true);
});

/** l27 und l28: Kraft F waagrecht, F_1 senkrecht, danach Krafteck. */
function winkel(p: P, w: { was: string; stange: string; mitWinkel?: boolean; extra?: object }) {
  const F1 = (p.F * p.h) / p.c, FA = Math.hypot(p.F, F1), al = deg(Math.atan2(F1, p.F)), z = (x: number) => fmt(x, 3), Fl = `F = ${fmt(p.F)} kN`;
  const b = () => B.winkelhebel(p, { F: Fl });
  const kn = (st: number) => () => knoten({ X: Fl, Y: `F_1 = ${z(F1)} kN`, hoch: true, AX: `F_Ax = ${fmt(p.F)} kN`, AY: `F_Ay = ${z(F1)} kN`, st });
  const ek = (st: number, R = 'F_A', a?: string) => () => eck({ x: p.F, y: F1, hoch: true, X: `F_Ax = ${fmt(p.F)} kN`, Y: `F_Ay = ${z(F1)} kN`, R, st, al: a });
  const s: [string, Bild?][] = [
    [gegGes(`${f(Fl)}, ${l(`${p.h} mm`)} und ${l(`${p.c} mm`)}`, `a) ${f('F_1')}, b) ${f('F_A')} in kN${w.mitWinkel ? ', c) α' : ''}`), nurBis(b, 'bauteil')],
    [`a) ${w.was} dreht nur um das Lager A. ${f('F')} dreht ihn ${m('↺')}, ${f('F_1')} dreht ${m('↻')}. ${w.stange}`, hebelM(p, { F: Fl })],
    [`Suche die Hebelarme: ${f('F')} zieht waagrecht, also ist ihr Arm senkrecht (${l(`${p.h} mm`)}). ${f('F_1')} wirkt senkrecht, ihr Arm ist waagrecht (${l(`${p.c} mm`)}).`, hebe(hebelM(p, { F: Fl }), `${p.h}`, `${p.c}`)],
    [`ΣM↻ = ΣM↺: ${eq(`${f('F_1')} · ${l(`${p.c} mm`)} = ${f('F')} · ${l(`${p.h} mm`)}`)}. Durch ${l(`${p.c} mm`)} teilen: ${eq(`${f('F_1')} = ${fmt(p.F)} kN · ${p.h} : ${p.c} = ${f(`${z(F1)} kN`)}`)}`, mitZeilen(hebelM(p, { F: Fl, F1: `F_1 = ${z(F1)} kN` }), [`F_1 = ${fmt(p.F)} kN · ${p.h} mm : ${p.c} mm`, `F_1 = ${z(F1)} kN`], { resultat: true })],
    [`b) Jetzt das Lager A. Es muss beide Kräfte aufheben: ${f('F_Ax')} hält gegen ${f('F')}, ${f('F_Ay')} hält gegen ${f('F_1')}. Die Beträge sind gleich gross.`, kn(3)],
    [`Hänge die zwei Teilkräfte aneinander. Sie stehen rechtwinklig. ${f('F_A')} ist die Diagonale. Darum gilt Pythagoras, nicht zusammenzählen.`, ek(3)],
    [`Einsetzen: ${eq(`${f('F_A')} = √(${fmt(p.F)}² + ${z(F1)}²) kN = ${f(`${z(FA)} kN`)}`)}`, mitZeilen(ek(3, `F_A = ${z(FA)} kN`), [`F_A = √(${fmt(p.F)}² + ${z(F1)}²) kN`, `F_A = ${z(FA)} kN`], { resultat: true })],
  ];
  if (w.mitWinkel) s.push([`c) Der Winkel α liegt zwischen ${f('F_A')} und der Waagrechten. ${eq(`tan α = ${f('F_Ay')} : ${f('F_Ax')} = ${z(F1)} : ${fmt(p.F)} = ${z(F1 / p.F)}`)}. Mit tan⁻¹: ${eq(`α = ${fmt(al, 1)}°`)}`, mitZeilen(ek(3, `F_A = ${z(FA)} kN`, `α = ${fmt(al, 1)}°`), [`tan α = ${z(F1)} : ${fmt(p.F)} = ${z(F1 / p.F)}`, `α = ${fmt(al, 1)}°`], { resultat: true })]);
  s.push([`Kontrolle: ${f('F_A')} muss grösser sein als ${fmt(Math.max(p.F, F1), 3)} kN (grösste Seite) und kleiner als ${z(p.F + F1)} kN (Summe). ${z(FA)} kN liegt dazwischen. Und die Momente: ${eq(`${z(F1)} · ${p.c} ≈ ${fmt(p.F)} · ${p.h}`)}`, ek(3, `F_A = ${z(FA)} kN`, w.mitWinkel ? `α = ${fmt(al, 1)}°` : undefined)]);
  return E(s, w.extra);
}

export const S_EINE: SchrittMap = {
  l24: (p) => {
    const FA = Math.hypot(p.F1, p.F2), al = deg(Math.atan2(p.F2, p.F1)), X = `F_Ax = ${fmt(p.F1)} kN`, Y = `F_Ay = ${fmt(p.F2)} kN`;
    const kn = (st: number) => () => knoten({ X: `F_1 = ${fmt(p.F1)} kN`, Y: `F_2 = ${fmt(p.F2)} kN`, AX: X, AY: Y, st });
    const ek = (st: number, R = 'F_A', a?: string) => () => eck({ x: p.F1, y: p.F2, X, Y, R, st, al: a });
    return E([
      [gegGes(`${f(`F_1 = ${fmt(p.F1)} kN`)} waagrecht, ${f(`F_2 = ${fmt(p.F2)} kN`)} senkrecht`, `a) ${f('F_A')} in kN, b) Winkel α zur Waagrechten`), kn(1)],
      [`Der Hebel hat nur ein Lager. Also muss A alles allein halten. Gegen ${f('F_1')} wirkt ${f('F_Ax')}, gegen ${f('F_2')} wirkt ${f('F_Ay')}. Jeweils gleich gross, Richtung umgekehrt.`, kn(3)],
      [`Zeichne das Krafteck: zuerst ${f('F_Ax')}. An die Spitze hängst du ${f('F_Ay')}, rechtwinklig dazu.`, ek(2)],
      [`Die Diagonale vom Anfang bis zum Ende ist die ganze Lagerkraft ${f('F_A')}. Rechtwinkliges Dreieck, also Pythagoras.`, ek(3)],
      [`a) Einsetzen: ${eq(`${f('F_A')} = √(${fmt(p.F1)}² + ${fmt(p.F2)}²) kN = ${f(`${fmt(FA, 3)} kN`)}`)}`, mitZeilen(ek(3, `F_A = ${fmt(FA, 3)} kN`), [`F_A = √(${fmt(p.F1)}² + ${fmt(p.F2)}²) kN`, `F_A = ${fmt(FA, 3)} kN`], { resultat: true })],
      [`b) Vom Winkel α aus liegt ${f('F_Ay')} gegenüber und ${f('F_Ax')} daneben. Also ${eq(`tan α = ${fmt(p.F2)} : ${fmt(p.F1)} = ${fmt(p.F2 / p.F1, 3)}`)} und ${eq(`α = ${fmt(al, 1)}°`)}`, mitZeilen(ek(3, `F_A = ${fmt(FA, 3)} kN`, `α = ${fmt(al, 1)}°`), [`tan α = ${fmt(p.F2)} : ${fmt(p.F1)}`, `α = ${fmt(al, 1)}°`], { resultat: true })],
      [`Kontrolle: ${eq(`${f('F_A')} · cos α = ${fmt(FA, 3)} kN · cos ${fmt(al, 1)}° = ${fmt(FA * Math.cos((+al.toFixed(1) * Math.PI) / 180))} kN`)}. Das ist wieder ${f('F_Ax')}. ${p.F2 > p.F1 ? 'F_Ay ist grösser, darum ist α über 45°.' : 'F_Ax ist grösser, darum ist α unter 45°.'}`, ek(3, `F_A = ${fmt(FA, 3)} kN`, `α = ${fmt(al, 1)}°`)],
    ]);
  },

  l25: (p) => {
    const FA = p.F * Math.SQRT2, X = `F_x = ${p.F} N`, Y = `F_y = ${p.F} N`;
    const b = () => B.umlenk(p), ek = (st: number, R = 'F_A') => () => eck({ x: p.F, y: p.F, X, Y, R, st });
    return E([
      [gegGes(`Seil um 90° umgelenkt, beide Enden ${f(`F = ${p.F} N`)}`, `a) Achskraft ${f('F_A')} in N, b) Winkel α der Pendelstange zur Senkrechten`), nurBis(b, 'bauteil')],
      [`Schau auf die Seilenden: Eines zieht nach links, das andere nach oben. Überall im Seil ist die Kraft gleich gross. Die Achse A spürt <b>beide</b>.`, b],
      [`Die Stange hält dagegen: gleich viel nach rechts (${f('F_x')}) und gleich viel nach unten (${f('F_y')}).`, () => knoten({ X: `F = ${p.F} N`, Y: `F = ${p.F} N`, AX: X, AY: Y })],
      [`Hänge die zwei Teilkräfte aneinander. Sie stehen rechtwinklig. Die Diagonale ist ${f('F_A')}. Es gilt Pythagoras.`, ek(3)],
      [`a) Einsetzen: ${eq(`${f('F_A')} = √(${p.F}² + ${p.F}²) N = ${f(`${fmt(FA)} N`)}`)}`, mitZeilen(ek(3, `F_A = ${fmt(FA)} N`), [`F_A = √(${p.F}² + ${p.F}²) N`, `F_A = ${fmt(FA)} N`], { resultat: true })],
      [`b) Eine Pendelstange hält nur längs. Sie dreht sich, bis sie genau in Richtung von ${f('F_A')} steht. ${eq(`tan α = ${f('F_x')} : ${f('F_y')} = ${p.F} : ${p.F} = 1`)}, also ${eq('α = 45°')}`, mitZeilen(() => B.umlenk(p, { res: `F_A = ${fmt(FA)} N`, al: 'α = 45°' }), ['tan α = 1', 'α = 45°'], { resultat: true })],
      [`Kontrolle: Bei zwei gleichen Kräften im rechten Winkel ist die Diagonale 1,41-mal so lang: ${eq(`1,41 · ${p.F} N = ${fmt(1.41 * p.F)} N`)}. Passt. Die Stange liegt genau in der Mitte zwischen den Seilen.`, () => B.umlenk(p, { res: `F_A = ${fmt(FA)} N`, al: 'α = 45°' })],
    ], { falle: '2 · F rechnen. Das gilt nur, wenn beide Seilenden in dieselbe Richtung ziehen.', alltag: 'Zwei Kinder ziehen an deinen Armen, eines nach links, eines nach vorn. Du lehnst dich schräg dagegen.' });
  },

  l26: (p) => {
    const R = p.F1 - p.F3, F2 = (R * p.b) / p.a, FA = F2 + R;
    const b = (o: object = {}): Bild => () => B.hebelFeder(p, o);
    const mM = (o: object = {}): Bild => dazu(b(o), (s) => {
      const k = Math.min(1.5, 400 / (p.a + p.b)), xA = 90 + p.a * k; // wie hebelFeder()
      ring(s, xA, 150);
      sinnPfeil(s, xA - p.a * k + 26, 180, false);
      sinnPfeil(s, xA + p.b * k - 26, 180, true);
    });
    const e = (A: string, F2l: string, arme = false): Bild => () => ersatz2({ a: p.a, b: p.b, L: F2l, R: `F_1 − F_3 = ${R} N`, A, arme });
    return E([
      [gegGes(`${f(`F_1 = ${fmt(p.F1 / 1000, 2)} kN`)}, ${f(`F_3 = ${p.F3} N`)}, ${l(`${p.a} mm`)} links, ${l(`${p.b} mm`)} rechts`, `a) ${f('F_2')} und b) ${f('F_A')} in N`), nurBis(b(), 'bauteil')],
      [`Einheiten zuerst: ${eq(`${f('F_1')} = ${fmt(p.F1 / 1000, 2)} kN = ${f(`${p.F1} N`)}`)}. Jetzt sind beide Kräfte in N.`, hebe(b({ F1: `F_1 = ${p.F1} N` }), `F_1 = ${p.F1} N`)],
      [`Rechts wirken zwei Kräfte: Der Bolzen drückt nach unten, die Feder nach oben. Übrig bleibt der Unterschied: ${eq(`${p.F1} N − ${p.F3} N = ${f(`${R} N`)}`)}`, hebe(b({ F1: `F_1 = ${p.F1} N` }), `F_1 = ${p.F1} N`, `F_3 = ${p.F3} N`)],
      [`Der Hebel dreht um A. Links dreht ${f('F_2')} ${m('↺')}, rechts dreht der Unterschied ${m('↻')}. Also ${eq(`${f('F_2')} · ${l(`${p.a} mm`)} = ${f(`${R} N`)} · ${l(`${p.b} mm`)}`)}`, mM({ F1: `F_1 = ${p.F1} N` })],
      [`a) Durch ${l(`${p.a} mm`)} teilen: ${eq(`${f('F_2')} = ${R} N · ${p.b} mm : ${p.a} mm = ${f(`${fmt(F2)} N`)}`)}`, mitZeilen(mM({ F1: `F_1 = ${p.F1} N`, F2: `F_2 = ${fmt(F2)} N` }), [`F_2 = ${R} N · ${p.b} mm : ${p.a} mm`, `F_2 = ${fmt(F2)} N`], { resultat: true })],
      [`b) Vereinfacht drücken links und rechts zwei Kräfte nach unten. Nur A hält nach oben: ${eq(`${f('F_A')} = ${fmt(F2)} N + ${R} N = ${f(`${fmt(FA)} N`)}`)}`, mitZeilen(e(`F_A = ${fmt(FA)} N`, `F_2 = ${fmt(F2)} N`), [`F_A = ${fmt(F2)} N + ${R} N`, `F_A = ${fmt(FA)} N`], { resultat: true })],
      [`Kontrolle mit Drehpunkt links: ${eq(`${fmt(FA)} N · ${p.a} mm = ${m(`${fmt(Math.round(FA) * p.a)} N·mm`)}`)} und ${eq(`${R} N · ${p.a + p.b} mm = ${m(`${fmt(R * (p.a + p.b))} N·mm`)}`)}. Das ist gleich, bis auf die Rundung.`, e(`F_A = ${fmt(FA)} N`, `F_2 = ${fmt(F2)} N`, true)],
    ], { falle: 'Die Feder vergessen oder dazuzählen. Sie drückt gegen den Bolzen, also abziehen.' });
  },

  l27: (p) => winkel(p, { was: 'Der Winkelhebel', stange: 'Er bleibt in Ruhe, wenn beide Momente gleich gross sind.' }),
  l28: (p) => winkel(p, { was: 'Der Umlenkhebel', stange: 'So wird aus dem waagrechten Seilzug eine senkrechte Bremskraft.', mitWinkel: true, extra: { alltag: 'Am Velo sitzt so ein Umlenkhebel bei der V-Bremse: Der Zug geht zur Seite, der Belag drückt nach innen.' } }),

  l29: (p) => {
    const F1 = (p.F * p.h) / p.c, FA = Math.hypot(p.F, F1), z = (x: number) => fmt(x, 3), X = `F_Ax = ${p.F} kN`, Y = `F_Ay = ${z(F1)} kN`;
    const ek = (R: string, st = 3) => () => eck({ x: p.F, y: F1, hoch: true, X, Y, R, st });
    return E([
      [`Die Frage: Darf Ben ${f(`${p.F} kN`)} und ${f(`${z(F1)} kN`)} einfach zusammenzählen? Schau zuerst auf die Richtungen im Bild.`, () => B.winkelhebel(p, { F1: `F_1 = ${z(F1)} kN` })],
      [`${f('F')} zieht waagrecht, ${f('F_1')} zieht senkrecht. Das Lager muss in beide Richtungen halten: mit ${f('F_Ax')} und mit ${f('F_Ay')}.`, () => knoten({ X: `F = ${p.F} kN`, Y: `F_1 = ${z(F1)} kN`, hoch: true, AX: X, AY: Y })],
      [`Hänge die Teilkräfte aneinander. Du gehst zuerst nach rechts und dann nach oben. Bens Summe wäre der ganze Weg um die Ecke.`, ek('', 2)],
      [`${f('F_A')} ist aber der direkte Weg, die Diagonale. Bei einem rechten Winkel gilt Pythagoras: ${eq(`${f('F_A')} = √(${p.F}² + ${z(F1)}²) kN = ${f(`${z(FA)} kN`)}`)}`, mitZeilen(ek(`F_A = ${z(FA)} kN`), [`F_A = √(F² + F_1²) = ${z(FA)} kN`], { resultat: true })],
      [`Bens Fehler: Er zählt rechtwinklige Kräfte zusammen. Seine ${z(p.F + F1)} kN sind zu viel. Abziehen wäre auch falsch, denn die Kräfte liegen nicht auf derselben Linie.`, ek(`F_A = ${z(FA)} kN`)],
    ], { test: 'Gleiche Linie: addieren oder abziehen. Rechter Winkel: Pythagoras.' });
  },

  l46: (p) => {
    const t = (p.al * Math.PI) / 180, Fx = p.F * Math.cos(t), Fy = p.F * Math.sin(t), FB = (Fy * p.a) / p.l, Ay = Fy - FB, FA = Math.hypot(Fx, Ay), z = (x: number) => fmt(x, 2);
    const b = (o: object = {}): Bild => () => BA.schraeglast(p, { F: `F = ${p.F} kN`, ...o });
    const sen = (B2: string, A = 'F_Ay'): Bild => () => ersatz({ l: p.l, lasten: [{ x: p.a, lab: `F_y = ${z(Fy)} kN` }], A, B: B2, P: 'A', sinn: true, arme: [{ x: p.a, lab: `a = ${p.a} mm` }, { x: p.l, lab: `l = ${p.l} mm` }] });
    const ek = (R: string): Bild => () => eck({ x: Fx, y: Ay, hoch: true, X: `F_Ax = ${z(Fx)} kN`, Y: `F_Ay = ${z(Ay)} kN`, R });
    return E([
      [gegGes(`${f(`F = ${p.F} kN`)} unter ${p.al}°, ${l(`a = ${p.a} mm`)}, ${l(`l = ${p.l} mm`)}`, `a) Was hält B? b) ${f('F_B')}, c) ${f('F_Ay')}, d) ${f('F_A')} in kN`), nurBis(b(), 'bauteil')],
      [`a) Lager B steht auf Rollen. Längs rollt es weg. Es kann <b>nur senkrecht zur Rollbahn</b> drücken. Alles Waagrechte muss darum das Festlager A halten.`, b({ B: 'F_B' })],
      [`Zerlege ${f('F')}. ${f('F_y')} liegt dem Winkel gegenüber: ${eq(`${f('F_y')} = ${p.F} kN · sin ${p.al}° = ${f(`${z(Fy)} kN`)}`)}. ${f('F_x')} liegt am Winkel: ${eq(`${f('F_x')} = ${p.F} kN · cos ${p.al}° = ${f(`${z(Fx)} kN`)}`)}`, b({ F: 'F', Fx: `${z(Fx)} kN`, Fy: `F_y = ${z(Fy)} kN` })],
      [`Jetzt nur das Senkrechte. Das ist ein gewöhnlicher Träger. ${m('Drehpunkt')} in A: ${eq(`${f('F_B')} · ${l('l')} = ${f('F_y')} · ${l('a')}`)}. ${f('F_x')} geht durch A und dreht nichts.`, sen('F_B')],
      [`b) Einsetzen: ${eq(`${f('F_B')} = ${z(Fy)} kN · ${p.a} mm : ${p.l} mm = ${f(`${z(FB)} kN`)}`)}`, mitZeilen(sen(`F_B = ${z(FB)} kN`), [`F_B = ${z(Fy)} kN · ${p.a} mm : ${p.l} mm`, `F_B = ${z(FB)} kN`], { resultat: true })],
      [`c) ↑F = ↓F: ${eq(`${f('F_Ay')} = ${z(Fy)} kN − ${z(FB)} kN = ${f(`${z(Ay)} kN`)}`)}`, mitZeilen(sen(`F_B = ${z(FB)} kN`, `F_Ay = ${z(Ay)} kN`), [`F_Ay = ${z(Fy)} kN − ${z(FB)} kN`, `F_Ay = ${z(Ay)} kN`], { resultat: true })],
      [`d) A hält waagrecht ${f(`F_Ax = ${z(Fx)} kN`)} und senkrecht ${f(`${z(Ay)} kN`)}. Rechter Winkel, also ${eq(`${f('F_A')} = √(${z(Fx)}² + ${z(Ay)}²) kN = ${f(`${z(FA)} kN`)}`)}`, mitZeilen(ek(`F_A = ${z(FA)} kN`), [`F_A = √(${z(Fx)}² + ${z(Ay)}²) kN`, `F_A = ${z(FA)} kN`], { resultat: true })],
      [`Kontrolle: Zerlegt richtig? ${eq(`√(${z(Fx)}² + ${z(Fy)}²) = ${fmt(p.F)} kN`)}. Das ist wieder ${f('F')}. Senkrecht: ${eq(`${z(Ay)} + ${z(FB)} = ${z(Fy)} kN`)}. Stimmt.`, b({ F: 'F', Fx: `${z(Fx)} kN`, Fy: `${z(Fy)} kN`, Ax: `${z(Fx)} kN`, Ay: `F_Ay = ${z(Ay)} kN`, B: `${z(FB)} kN` })],
    ], { falle: 'Die ganze schräge Kraft F in die Momentenrechnung einsetzen. Nur F_y biegt den Träger durch.' });
  },
};

/** Hebel mit Lager A in der Mitte und je einer Kraft links und rechts nach unten. */
function ersatz2(o: { a: number; b: number; L: string; R: string; A: string; arme: boolean }) {
  const s = ersatz({ l: o.a + o.b, lasten: [{ x: 0, lab: o.L }, { x: o.a + o.b, lab: o.R }], A: '', B: '', ohneA: true, namen: ['', ''], ohneB: true, mitte: { x: o.a, lab: o.A }, arme: o.arme ? [{ x: o.a, lab: `${o.a} mm` }, { x: o.a + o.b, lab: `${o.a + o.b} mm` }] : undefined });
  return s;
}
