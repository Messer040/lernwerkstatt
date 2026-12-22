// Bild-Erklärungen zu Mobile (x1–x4), Brücke (x5–x8) und Gabelstapler (x9–x12, kn-kno2).
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, E, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { C, el, txt } from '../../../core/draw/svg';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { kette, vergleich, type Glied } from '../kettenaufgaben/erklaerung-bild';
import { traeger } from '../lagerkraefte/bilder';
import { ersatz } from '../lagerkraefte/erklaerung-bild';
import * as B from './bilder';
import { blech, einGewicht, hebel2, kippt, punktMobile } from './erklaerung-bild';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type P = any;
const G9 = 9.81, ORANGE = '#f4b183', GRUEN = '#a9d3b5', GRAU = '#c9ced6';
const teil = (b: Bild) => nurBis(b, 'bauteil');
const res = (b: Bild, ...z: string[]) => mitZeilen(b, z, { resultat: true });

/** Oberer Stab des Mobiles als einfacher Hebel. */
const oben = (p: P, R: string, o: { L?: string; ml?: number; mr?: number; lb?: string; kippt?: 'L' | 'R' } = {}): Bild => () => hebel2({ a: p.c, b: p.d, la: `c = ${p.c}`, lb: o.lb ?? `d = ${p.d}`, L: o.L ?? `${p.m1} g`, R, gl: o.ml ?? p.m1, gr: o.mr ?? (p.m1 * p.c) / p.d, kippt: o.kippt });
/** Unterer Stab. */
const unten = (p: P, L: string, R: string, lb?: string): Bild => () => hebel2({ a: p.a, b: p.b, la: `a = ${p.a}`, lb: lb ?? `b = ${p.b}`, L, R, gl: p.b, gr: p.a });

/** Brücke mit Lastwagen (wie in aufgaben.ts). */
const bruecke = (p: P, x: number, seg: string, RA = 'F_A = ?', RB = 'F_B = ?'): Bild => () => traeger(
  { l: p.l, loads: [{ x, F: 1, lab: `F_G = ${p.FG} kN`, box: true }] }, { RA, RB, segs: [seg, ''], tot: `l = ${p.l} m` });
const tr = (p: P, x: number, A: string, B2: string, P2: 'A' | 'B' | null, arm = `${fmt(P2 === 'B' ? p.l - x : x)} m`): Bild => () => ersatz({
  l: p.l, lasten: [{ x, lab: `F_G = ${p.FG} kN` }], A, B: B2, P: P2 ?? undefined, sinn: true,
  arme: P2 ? [{ x, lab: arm }, { x: P2 === 'A' ? p.l : 0, lab: `l = ${p.l} m` }] : undefined,
});

/** Stapler als Hebel um die Kippkante. */
const wippeK = (p: P, L: string, o: { a?: number; lb?: string; gl?: number; kippt?: 'L' | 'R' } = {}): Bild => () => {
  const a = o.a ?? p.a;
  return hebel2({ a, b: p.b, la: `a = ${a}`, lb: o.lb ?? `b = ${p.b}`, L, R: `m_S = ${p.mS} kg`, gl: o.gl ?? (p.mS * p.b) / a, gr: p.mS, P: 'K', kippt: o.kippt });
};

export const S_HEBEL: SchrittMap = {
  x1: (p) => {
    const M = (p.m1 * p.c) / p.d, m2 = (M * p.b) / (p.a + p.b), m3 = M - m2, g: Glied[] = [['Summe', `${fmt(M)} g`], ['m_2', `${fmt(m2)} g`], ['m_3', `${fmt(m3)} g`]], b: Bild = () => B.mobile(p);
    return E([
      [gegGes(`${p.m1} g links, ${l(`c = ${p.c} cm`)}, ${l(`d = ${p.d} cm`)}, ${l(`a = ${p.a} cm`)}, ${l(`b = ${p.b} cm`)}`, 'a) m_2 + m_3, b) m_2, c) m_3 in g'), teil(b)],
      [`Zwei Stäbe heisst zwei Hebel. Unten kennst du noch keine Masse. Oben kennst du die Kugel. Also fängst du oben an.`, punktMobile(b, p, 'oben')],
      [`Trick: Der ganze untere Stab hängt an <b>einem</b> Faden. Der obere Stab spürt davon nur ein einziges Gewicht. Wie es sich unten verteilt, ist ihm egal.`, einGewicht(b, p, 'ein Gewicht')],
      [`a) Hebelgesetz am oberen Stab: ${eq(`m_1 · ${l('c')} = (m_2 + m_3) · ${l('d')}`)}. Mit Massen darfst du rechnen, weil g auf beiden Seiten steht.`, kette(oben(p, 'm_2 + m_3 = ?'), g, 0)],
      [`Durch ${l('d')} teilen: ${eq(`m_2 + m_3 = ${p.m1} g · ${p.c} cm : ${p.d} cm = <b>${fmt(M)} g</b>`)}. Kurzer Arm, grosse Masse: passt.`, kette(oben(p, `${fmt(M)} g`), g, 1, [`m_2 + m_3 = ${p.m1} g · ${p.c} cm : ${p.d} cm`])],
      [`b) Jetzt der untere Stab mit eigenem ${m('Drehpunkt')}: ${eq(`m_2 · ${l('a')} = m_3 · ${l('b')}`)}. ${p.a === p.b ? 'Beide Arme sind gleich lang. Die Summe teilt sich also in zwei Hälften.' : `Rechts ist der Arm ${fmt(p.b / p.a)}-mal so lang wie links. Darum hängt links mehr Masse.`}`, kette(unten(p, 'm_2 = ?', 'm_3 = ?'), g, 1)],
      [`Teile die Summe in ${eq(`${p.a} + ${p.b} = ${p.a + p.b}`)} Teile. m_2 bekommt den Arm der <b>anderen</b> Seite, also ${p.b} Teile: ${eq(`m_2 = ${fmt(M)} g · ${p.b} : ${p.a + p.b} = <b>${fmt(m2)} g</b>`)}`, kette(unten(p, `${fmt(m2)} g`, 'm_3 = ?'), g, 2, [`m_2 = ${fmt(M)} g · ${p.b} : (${p.a} + ${p.b})`])],
      [`c) Der Rest ist m_3: ${eq(`m_3 = ${fmt(M)} g − ${fmt(m2)} g = <b>${fmt(m3)} g</b>`)}`, kette(unten(p, `${fmt(m2)} g`, `${fmt(m3)} g`), g, 3, [`m_3 = ${fmt(M)} g − ${fmt(m2)} g`])],
      [`Kontrolle unten: ${eq(`${fmt(m2)} g · ${p.a} cm = ${fmt(m2 * p.a)}`)} und ${eq(`${fmt(m3)} g · ${p.b} cm = ${fmt(m3 * p.b)}`)} (g · cm). ${Math.abs(+(m2).toFixed(2) - m2) > 1e-6 ? 'Bis auf das Runden gleich.' : 'Beide gleich.'} Das Mobile hängt gerade.`, () => B.mobile(p, { m2: `${fmt(m2)} g`, m3: `${fmt(m3)} g` })],
    ], { falle: 'm_2 und m_3 einzeln an den Arm d setzen. Am oberen Stab zählt nur ihre Summe.' });
  },

  x2: (p) => {
    const M = (p.m1 * p.c) / p.d, no = (p.m1 * p.d) / p.c, b: Bild = () => B.mobile(p);
    return E([
      [`Die Frage: Noah bekommt rechts ${fmt(no)} g, also weniger als links (${p.m1} g). Kann das sein? Schau zuerst auf die Arme, noch nicht auf die Rechnung.`, hebe(b, `c = ${p.c}`, `d = ${p.d}`)],
      [`Der rechte Arm ${l(`d = ${p.d} cm`)} ist kürzer als ${l(`c = ${p.c} cm`)}. Ein kurzer Arm braucht eine <b>grössere</b> Masse. Rechts muss also mehr als ${p.m1} g hängen.`, oben(p, 'mehr als links')],
      [`Mit Noahs Masse wäre links das Moment ${m(`${fmt(p.m1 * p.c)} g·cm`)}, rechts nur ${m(`${fmt(no * p.d)} g·cm`)}. Das Mobile kippt nach links.`, oben(p, `Noah: ${fmt(no)} g`, { mr: no, kippt: 'L' })],
      [`Richtig: ${eq(`m_1 · ${l('c')} = (m_2 + m_3) · ${l('d')}`)}. Du teilst durch den Arm auf der <b>gesuchten</b> Seite, also durch ${l('d')}: ${eq(`${p.m1} g · ${p.c} : ${p.d} = <b>${fmt(M)} g</b>`)}. Noah hat die Arme vertauscht.`, res(oben(p, `${fmt(M)} g`), `m_2 + m_3 = ${p.m1} g · ${p.c} : ${p.d}`, `m_2 + m_3 = ${fmt(M)} g`)],
    ], { test: 'Schätze vor dem Rechnen, welche Seite schwerer sein muss. So findest du vertauschte Arme sofort.' });
  },

  x3: (p) => {
    const M = p.m2 + p.m3, b2 = (p.m2 * p.a) / p.m3, d = (p.m1 * p.c) / M, g: Glied[] = [['b', `${fmt(b2)} cm`], ['m_2 + m_3', `${M} g`], ['d', `${fmt(d)} cm`]];
    const b = (o: object = {}): Bild => () => B.mobile(p, { m2: `${p.m2} g`, m3: `${p.m3} g`, d: 'd = ?', b: 'b = ?', ...o });
    return E([
      [gegGes(`m_1 = ${p.m1} g, m_2 = ${p.m2} g, m_3 = ${p.m3} g, ${l(`a = ${p.a} cm`)}, ${l(`c = ${p.c} cm`)}`, `a) ${l('b')} und b) ${l('d')} in cm`), teil(b())],
      [`Diesmal kennst du alle Massen, aber nicht alle Arme. Du kannst bei jedem Stab anfangen. Die Aufgabe beginnt unten bei ${l('b')}, dort fehlt nur dieser eine Wert.`, punktMobile(b(), p, 'unten')],
      [`a) Unterer Stab: ${eq(`m_2 · ${l('a')} = m_3 · ${l('b')}`)}. Links hängt ${fmt(p.m2 / p.m3)}-mal so viel Masse. Also muss der Arm rechts ${fmt(p.m2 / p.m3)}-mal so lang sein.`, kette(unten(p, `${p.m2} g`, `${p.m3} g`, 'b = ?'), g, 0)],
      [`${eq(`${l('b')} = ${p.m2} g · ${p.a} cm : ${p.m3} g = ${l(`${fmt(b2)} cm`)}`)}`, kette(unten(p, `${p.m2} g`, `${p.m3} g`, `b = ${fmt(b2)}`), g, 1, [`b = ${p.m2} g · ${p.a} cm : ${p.m3} g`])],
      [`b) Am oberen Stab hängt rechts der <b>ganze</b> untere Stab: ${eq(`m_2 + m_3 = ${p.m2} g + ${p.m3} g = ${M} g`)}. Das ist der Punkt, den viele vergessen.`, kette(einGewicht(b({ b: `b = ${fmt(b2)}` }), p, `${M} g`), g, 2, [`m_2 + m_3 = ${p.m2} g + ${p.m3} g`])],
      [`Oberer Stab: ${eq(`m_1 · ${l('c')} = ${M} g · ${l('d')}`)}. Durch ${M} g teilen: ${eq(`${l('d')} = ${p.m1} g · ${p.c} cm : ${M} g = ${l(`${fmt(d)} cm`)}`)}`, kette(oben(p, `${M} g`, { mr: M, lb: `d = ${fmt(d)}` }), g, 3, [`d = ${p.m1} g · ${p.c} cm : ${M} g`])],
      [`Kontrolle: oben ${eq(`${p.m1} · ${p.c} = ${fmt(p.m1 * p.c)}`)} und ${eq(`${M} · ${fmt(d)} = ${fmt(M * d)}`)}. Unten ${eq(`${p.m2} · ${p.a} = ${fmt(p.m2 * p.a)}`)} und ${eq(`${p.m3} · ${fmt(b2)} = ${fmt(p.m3 * b2)}`)}. Beide Stäbe sind im Gleichgewicht.`, b({ b: `b = ${fmt(b2)}`, d: `d = ${fmt(d)}` })],
    ], { falle: 'Oben nur m_2 einsetzen. Am Faden hängen beide Figuren.' });
  },

  x4: (p) => {
    const M = (p.m1 * p.c) / p.d, zwei = dazu(() => B.mobile(p), (s) => {
      const x = 300 - p.c * 6;
      s.append(el('circle', { cx: x, cy: 197, r: 22, fill: C.HOLZ, stroke: C.V, 'stroke-width': 3 }));
      txt(s, x, 202, `${p.m1} g`, { 'text-anchor': 'middle', 'font-size': 15 });
      txt(s, x, 242, 'neu', { 'text-anchor': 'middle', 'font-size': 17, fill: C.V, 'font-weight': 600 });
    });
    return E([
      [gegGes(`links ${p.m1} g bei ${l(`c = ${p.c} cm`)}, dazu eine zweite Kugel mit ${p.m1} g, ${l(`d = ${p.d} cm`)}`, 'a) Was passiert? b) neue Masse rechts in g'), zwei],
      [`Vorher war es im Gleichgewicht: links ${m(`${fmt(p.m1 * p.c)} g·cm`)}, rechts gleich viel. Rechts hängen also ${eq(`${p.m1} g · ${p.c} : ${p.d} = ${fmt(M)} g`)}.`, oben(p, `${fmt(M)} g`)],
      [`a) Jetzt hängen links zwei Kugeln am gleichen Arm. Das linke Moment ist doppelt so gross. Rechts ist alles wie vorher. Die Seite mit mehr Moment gewinnt: <b>Die linke Seite sinkt.</b>`, oben(p, `${fmt(M)} g`, { L: `${2 * p.m1} g`, ml: 2 * p.m1, kippt: 'L' })],
      [`b) Neues Gleichgewicht: ${eq(`2 · m_1 · ${l('c')} = (m_2 + m_3) · ${l('d')}`)}. Wieder teilst du durch ${l('d')}.`, oben(p, '?', { L: `${2 * p.m1} g`, ml: 2 * p.m1, mr: 2 * M })],
      [`${eq(`m_2 + m_3 = 2 · ${p.m1} g · ${p.c} cm : ${p.d} cm = <b>${fmt(2 * M)} g</b>`)}`, res(oben(p, `${fmt(2 * M)} g`, { L: `${2 * p.m1} g`, ml: 2 * p.m1, mr: 2 * M }), `m_2 + m_3 = 2 · ${p.m1} g · ${p.c} : ${p.d}`, `m_2 + m_3 = ${fmt(2 * M)} g`)],
      [`Kontrolle: vorher ${fmt(M)} g, jetzt ${fmt(2 * M)} g. Das ist genau doppelt so viel. Logisch, denn die Arme sind gleich geblieben.`, () => vergleich([{ n: 'rechts vorher', v: M, t: `${fmt(M)} g`, farbe: GRAU }, { n: 'rechts neu', v: 2 * M, t: `${fmt(2 * M)} g`, farbe: GRUEN }], 'Masse rechts vorher und neu')],
    ]);
  },

  x5: (p) => {
    const FB = p.FG - p.FA, b = (o: { B?: string; x?: string } = {}) => bruecke(p, p.x, o.x ?? 'x = ?', `F_A = ${fmt(p.FA)} kN`, o.B ?? 'F_B = ?');
    return E([
      [gegGes(`${f(`F_G = ${p.FG} kN`)}, ${f(`F_A = ${fmt(p.FA)} kN`)}, ${l(`l = ${p.l} m`)}`, `a) ${f('F_B')} in kN, b) ${l('x')} in m`), teil(b())],
      [`Sonst kennst du den Ort und suchst die Lagerkraft. Hier ist es umgekehrt. Mit dem Hebelgesetz um A brauchst du ${f('F_B')}. Darum kommt a) zuerst.`, b()],
      [`a) Beide Lager tragen zusammen den Lastwagen. Was A nicht trägt, trägt B: ${eq(`${f('F_B')} = ${p.FG} kN − ${fmt(p.FA)} kN = ${f(`${fmt(FB)} kN`)}`)}`, res(tr(p, p.x, `F_A = ${fmt(p.FA)} kN`, `F_B = ${fmt(FB)} kN`, null), `F_B = ${p.FG} kN − ${fmt(p.FA)} kN`, `F_B = ${fmt(FB)} kN`)],
      [`b) ${m('Drehpunkt')} in A, denn ${l('x')} beginnt bei A. Der Lastwagen dreht ${m('↻')}, ${f('F_B')} dreht ${m('↺')}: ${eq(`${f('F_B')} · ${l('l')} = ${f('F_G')} · ${l('x')}`)}`, tr(p, p.x, 'F_A', `F_B = ${fmt(FB)} kN`, 'A', 'x = ?')],
      [`Durch ${f('F_G')} teilen: ${eq(`${l('x')} = ${fmt(FB)} kN · ${p.l} m : ${p.FG} kN = ${l(`${fmt(p.x)} m`)}`)}`, res(tr(p, p.x, 'F_A', `F_B = ${fmt(FB)} kN`, 'A', `x = ${fmt(p.x)} m`), `x = ${fmt(FB)} kN · ${p.l} m : ${p.FG} kN`, `x = ${fmt(p.x)} m`)],
      [`Kontrolle: A trägt mehr als B. Dann muss der Lastwagen näher bei A stehen als bei B. ${eq(`${l(`${fmt(p.x)} m`)}`)} ist weniger als die halbe Brücke (${fmt(p.l / 2)} m). Passt.`, b({ B: `F_B = ${fmt(FB)} kN`, x: `x = ${fmt(p.x)} m` })],
    ], { alltag: 'So findet eine Waage in der Strasse heraus, wo auf der Platte ein Lastwagen steht.' });
  },

  x6: (p) => {
    const x = p.l / 4;
    return E([
      [`Die Frage: Welches Lager trägt mehr? Der Lastwagen steht bei ${l(`${fmt(x)} m`)} von ${l(`${p.l} m`)}. Das ist genau ein Viertel, also nahe bei A.`, bruecke(p, x, `x = ${fmt(x)} m`)],
      [`Stell dir vor, er fährt auf der Brücke. Über A: A trägt alles. In der Mitte: jeder die Hälfte (${f(`${fmt(p.FG / 2)} kN`)}). Er steht dazwischen. ${f('F_A')} liegt also zwischen ${fmt(p.FG / 2)} und ${p.FG} kN.`, () => vergleich([{ n: 'A, wenn er über A steht', v: 1, t: `${p.FG} kN`, farbe: GRAU }, { n: 'A, wenn er in der Mitte steht', v: 0.5, t: `${fmt(p.FG / 2)} kN`, farbe: GRAU }], 'Grenzen für die Kraft in A')],
      [`Genauer: B ist mit ${l(`${p.l} m`)} viermal so weit von A weg wie der Lastwagen. B braucht darum nur ein Viertel der Last: ${eq(`${f('F_B')} = ${p.FG} kN : 4 = ${f(`${fmt(p.FG / 4)} kN`)}`)}`, tr(p, x, 'F_A', `F_B = ${fmt(p.FG / 4)} kN`, 'A')],
      [`A trägt die anderen drei Viertel: ${eq(`${f('F_A')} = ${p.FG} kN − ${fmt(p.FG / 4)} kN = ${f(`${fmt(p.FG * 0.75)} kN`)}`)}. Das ist die Antwort.`, res(tr(p, x, `F_A = ${fmt(p.FG * 0.75)} kN`, `F_B = ${fmt(p.FG / 4)} kN`, null), `F_A = ${p.FG} kN − ${fmt(p.FG / 4)} kN`, `F_A = ${fmt(p.FG * 0.75)} kN`)],
    ], { test: 'Anteil eines Lagers = Abstand zum anderen Lager, geteilt durch die ganze Länge.' });
  },

  x7: (p) => {
    const A1 = (p.FG * (p.l - p.x1)) / p.l, A2 = (p.FG * (p.l - p.x2)) / p.l, r = p.l - p.x2;
    return E([
      [gegGes(`${f(`F_G = ${p.FG} kN`)}, ${l(`l = ${p.l} m`)}, zuerst ${l(`x₁ = ${fmt(p.x1)} m`)}, dann ${l(`x₂ = ${fmt(p.x2)} m`)}`, `a) Was macht die Kraft in A? b) ${f('F_A')} am Ende in kN`), teil(bruecke(p, p.x1, ''))],
      [`Vorher: Der Lastwagen steht nahe bei A. Darum trägt A viel, nämlich ${eq(`${p.FG} kN · ${fmt(p.l - p.x1)} m : ${p.l} m = ${f(`${fmt(A1)} kN`)}`)}`, bruecke(p, p.x1, `x₁ = ${fmt(p.x1)} m`, `F_A = ${fmt(A1)} kN`)],
      [`a) Er fährt von A weg und auf B zu. B übernimmt immer mehr. Zusammen bleiben es ${f(`${p.FG} kN`)}. Die Kraft in A <b>wird kleiner</b>.`, bruecke(p, p.x2, `x₂ = ${fmt(p.x2)} m`)],
      [`b) Gesucht ist ${f('F_A')}. Leg den ${m('Drehpunkt')} nach B, dann fällt ${f('F_B')} weg. Der Lastwagen ist von B noch ${eq(`${p.l} m − ${fmt(p.x2)} m = ${l(`${fmt(r)} m`)}`)} entfernt.`, tr(p, p.x2, 'F_A', 'F_B', 'B')],
      [`${eq(`${f('F_A')} · ${l('l')} = ${f('F_G')} · ${l(`${fmt(r)} m`)}`)}, also ${eq(`${f('F_A')} = ${p.FG} kN · ${fmt(r)} m : ${p.l} m = ${f(`${fmt(A2)} kN`)}`)}`, res(tr(p, p.x2, `F_A = ${fmt(A2)} kN`, 'F_B', 'B'), `F_A = ${p.FG} kN · ${fmt(r)} m : ${p.l} m`, `F_A = ${fmt(A2)} kN`)],
      [`Kontrolle: vorher ${fmt(A1)} kN, jetzt ${fmt(A2)} kN. Kleiner, wie in a) vermutet. B trägt jetzt ${eq(`${p.FG} · ${fmt(p.x2)} : ${p.l} = ${f(`${fmt(p.FG - A2)} kN`)}`)}. Zusammen ${p.FG} kN.`, () => vergleich([{ n: 'F_A vorher', v: A1, t: `${fmt(A1)} kN`, farbe: GRAU }, { n: 'F_A am Ende', v: A2, t: `${fmt(A2)} kN`, farbe: ORANGE }, { n: 'F_B am Ende', v: p.FG - A2, t: `${fmt(p.FG - A2)} kN`, farbe: GRUEN }], 'Lagerkräfte vorher und nachher')],
    ], { falle: 'Mit x₂ statt mit dem Abstand zu B rechnen. Das gibt F_B.' });
  },

  x8: (p) => {
    const FB = (p.FG * p.x) / p.l, FA = p.FG - FB, r = p.l - p.x;
    return E([
      [`Die Frage: Mia sagt, A trägt nur ${f(`${fmt(FB)} kN`)} von ${p.FG} kN. Der Lastwagen steht aber nahe bei A. Dann müsste A mehr als die Hälfte tragen. Da stimmt etwas nicht.`, bruecke(p, p.x, `x = ${fmt(p.x)} m`, `F_A = ${fmt(FB)} kN ?`)],
      [`Welches Bild passt zu Mias Rechnung? ${l('x')} beginnt bei A. Dann ist der ${m('Drehpunkt')} A, und ${f('F_A')} fällt weg. Übrig bleibt ${f('F_B')}. Mia hat ${eq(`${f('F_B')} = ${f(`${fmt(FB)} kN`)}`)} gerechnet.`, tr(p, p.x, 'F_A', `F_B = ${fmt(FB)} kN`, 'A', `x = ${fmt(p.x)} m`)],
      [`Für ${f('F_A')} muss der ${m('Drehpunkt')} nach B. Der Hebelarm der Last ist dann der Abstand zu B: ${eq(`${l('l')} − ${l('x')} = ${p.l} m − ${fmt(p.x)} m = ${l(`${fmt(r)} m`)}`)}`, tr(p, p.x, 'F_A = ?', 'F_B', 'B', `l − x = ${fmt(r)} m`)],
      [`Richtig: ${eq(`${f('F_A')} = ${p.FG} kN · ${fmt(r)} m : ${p.l} m = ${f(`${fmt(FA)} kN`)}`)}. Mit Mias Wert zusammen gibt das ${eq(`${fmt(FA)} + ${fmt(FB)} = ${f(`${p.FG} kN`)}`)}. Stimmt.`, res(tr(p, p.x, `F_A = ${fmt(FA)} kN`, `F_B = ${fmt(FB)} kN`, null), `F_A = ${p.FG} kN · ${fmt(r)} m : ${p.l} m`, `F_A = ${fmt(FA)} kN`)],
    ], { test: 'Der Abstand in der Rechnung gehört immer zum anderen Lager.' });
  },

  x9: (p) => {
    const FG = p.mS * G9, M = (FG * p.b) / 1000, mk = (p.mS * p.b) / p.a, zul = mk / 1.5, g: Glied[] = [['M_S', `${fmt(M)} N·m`], ['m_L Grenze', `${fmt(mk)} kg`], ['m_L zul', `${fmt(zul)} kg`]];
    const b = (o: object = {}): Bild => () => B.stapler(p, o);
    return E([
      [gegGes(`m_S = ${p.mS} kg, ${l(`b = ${p.b} mm`)}, ${l(`a = ${p.a} mm`)}, Sicherheit 1,5, g = 9,81 m/s²`, `a) Standmoment in N·m, b) m_L an der Kippgrenze, c) m_L zulässig`), teil(b())],
      [`Denk an eine Wippe. Beim Kippen steht der Stapler nur noch auf den Vorderrädern. Dort ist der ${m('Drehpunkt')} K. Vorne kippt die Last ${m('↺')}, hinten hält das eigene Gewicht ${m('↻')}.`, kette(kippt(b(), p), g, 0)],
      [`a) Moment braucht eine Kraft, keine Masse: ${eq(`${f('F_G')} = ${p.mS} kg · 9,81 m/s² = ${f(`${fmt(FG)} N`)}`)}. Den Hebelarm in m einsetzen, weil N·m gefragt sind.`, hebe(kippt(b({ FG: `${fmt(FG)} N` }), p), `b = ${p.b}`)],
      [`${eq(`${m('M_S')} = ${fmt(FG)} N · ${fmt(p.b / 1000)} m = ${m(`${fmt(M)} N·m`)}`)}. Dieses Moment hält den Stapler am Boden.`, kette(kippt(b({ FG: `${fmt(FG)} N` }), p), g, 1, [`M_S = ${fmt(FG)} N · ${fmt(p.b / 1000)} m`])],
      [`b) An der Kippgrenze sind beide Momente gleich gross: ${eq(`m_L · g · ${l('a')} = m_S · g · ${l('b')}`)}. g steht auf beiden Seiten und fällt weg. Darum reichen die Massen.`, kette(wippeK(p, 'm_L = ?'), g, 1)],
      [`${eq(`m_L = ${p.mS} kg · ${p.b} mm : ${p.a} mm = <b>${fmt(mk)} kg</b>`)}`, kette(wippeK(p, `${fmt(mk)} kg`), g, 2, [`m_L = ${p.mS} kg · ${p.b} mm : ${p.a} mm`])],
      [`c) Bei der Grenzlast kippt er gerade. Sicher heisst weniger laden, also teilen: ${eq(`${fmt(mk)} kg : 1,5 = <b>${fmt(zul)} kg</b>`)}`, kette(() => vergleich([{ n: 'Kippgrenze', v: mk, t: `${fmt(mk)} kg`, farbe: ORANGE }, { n: 'zulässig', v: zul, t: `${fmt(zul)} kg`, farbe: GRUEN }], 'Kippgrenze und zulässige Last'), g, 3, [`m_L zul = ${fmt(mk)} kg : 1,5`])],
      [`Kontrolle mit Momenten: Die zulässige Last kippt mit ${eq(`${fmt(zul)} · 9,81 · ${fmt(p.a / 1000)} = ${m(`${fmt(zul * G9 * p.a / 1000, 0)} N·m`)}`)}. ${eq(`${fmt(M)} : ${fmt(zul * G9 * p.a / 1000, 0)} = ${fmt(1.5)}`)}. Das ist die verlangte Sicherheit.`, kippt(b({ mL: `${fmt(zul)} kg` }), p)],
    ], { falle: 'Mit 1,5 malnehmen. Mehr Sicherheit heisst weniger Last.', alltag: 'Warnung: Liegt die Last weiter vorn auf der Gabel, darf sie nur noch leichter sein.' });
  },

  x10: (p) => {
    const b = (t: string): Bild => () => B.stapler(p, { mL: `m_L = ${p.mL} kg`, b: t, FL: 'F_L' });
    return E([
      [gegGes(`m_S = ${p.mS} kg, m_L = ${p.mL} kg, ${l(`a = ${p.a} mm`)}`, `${l('b')} mindestens in mm`), teil(b('b = ?'))],
      [`Hier ist die Last fest. Du baust den Stapler so, dass er sie gerade noch hält. Frage: Wie weit hinten muss sein Schwerpunkt sein? ${m('Drehpunkt')} ist die Vorderachse K.`, kippt(b('b = ?'), p)],
      [`Vereinfacht zur Wippe: links die Last, rechts der Stapler. Kurz vor dem Kippen gilt: ${eq(`m_L · ${l('a')} = m_S · ${l('b')}`)}. g kürzt sich weg.`, wippeK(p, `m_L = ${p.mL} kg`, { lb: 'b = ?', gl: p.mL })],
      [`Schätzen: Die Last ist ${p.mL > p.mS ? 'schwerer' : 'leichter'} als der Stapler. Also muss ${l('b')} ${p.mL > p.mS ? 'länger' : 'kürzer'} sein als ${l(`a = ${p.a} mm`)}.`, hebe(b('b = ?'), `a = ${p.a}`, 'b = ?')],
      [`Durch m_S teilen: ${eq(`${l('b')} = ${p.mL} kg · ${p.a} mm : ${p.mS} kg = ${l(`${fmt(p.b)} mm`)}`)}. ${p.mL > p.mS ? 'Länger' : 'Kürzer'}, wie geschätzt.`, res(wippeK(p, `m_L = ${p.mL} kg`, { lb: `b = ${fmt(p.b)}`, gl: p.mL }), `b = ${p.mL} kg · ${p.a} mm : ${p.mS} kg`, `b = ${fmt(p.b)} mm`)],
      [`Kontrolle: vorne ${eq(`${p.mL} · ${p.a} = ${fmt(p.mL * p.a)}`)}, hinten ${eq(`${p.mS} · ${fmt(p.b)} ≈ ${fmt(p.mS * p.b)}`)} (kg·mm). Gleich. Darum sitzt hinten im Stapler ein schweres Gegengewicht.`, kippt(b(`b = ${fmt(p.b)}`), p)],
    ], { falle: 'Die Massen vertauschen. Durch die Masse teilen, die zum gesuchten Arm gehört.' });
  },

  x11: (p) => {
    const alt = (p.mS * p.b) / p.a, neu = (p.mS * p.b) / p.an, r = p.an / p.a;
    return E([
      [gegGes(`m_S = ${p.mS} kg, ${l(`b = ${p.b} mm`)}, ${l('a')} von ${l(`${p.a} mm`)} auf ${l(`${p.an} mm`)}`, 'a) Was macht die Kippgrenze? b) m_L neu in kg'), teil(() => B.stapler(p))],
      [`Vorher: Die Last liegt nahe an K. An der Kippgrenze gilt ${eq(`m_L = ${p.mS} kg · ${p.b} : ${p.a} = <b>${fmt(alt)} kg</b>`)}`, wippeK(p, `${fmt(alt)} kg`)],
      [`Jetzt schiebst du genau diese Last weiter nach vorn. Ihr Arm wird ${fmt(r)}-mal so lang. Hinten hat sich nichts geändert. Vorne ist das Moment zu gross: Der Stapler kippt.`, wippeK(p, `${fmt(alt)} kg`, { a: p.an, gl: alt, kippt: 'L' })],
      [`a) Damit er nicht kippt, darf nur eine leichtere Last vorne liegen. Die Kippgrenze <b>wird kleiner</b>.`, wippeK(p, 'leichter', { a: p.an })],
      [`b) Gleiche Formel, neuer Arm: ${eq(`m_L = ${p.mS} kg · ${p.b} mm : ${p.an} mm = <b>${fmt(neu)} kg</b>`)}`, res(wippeK(p, `${fmt(neu)} kg`, { a: p.an }), `m_L = ${p.mS} kg · ${p.b} mm : ${p.an} mm`, `m_L = ${fmt(neu)} kg`)],
      [`Kontrolle: Arm ${fmt(r)}-mal so lang, also Last durch ${fmt(r)}: ${eq(`${fmt(alt)} kg : ${fmt(r)} = ${fmt(alt / r)} kg`)}. Stimmt.`, () => vergleich([{ n: `a = ${p.a} mm`, v: alt, t: `${fmt(alt)} kg`, farbe: GRUEN }, { n: `a = ${p.an} mm`, v: neu, t: `${fmt(neu)} kg`, farbe: ORANGE }], 'Kippgrenze vorher und nachher')],
    ], { alltag: 'Darum die Palette immer bis zum Gabelrücken aufnehmen.' });
  },

  x12: (p) => {
    const mk = (p.mS * p.b) / p.a, zul = mk / 1.5, leo = mk * 1.5;
    return E([
      [`Die Frage: Darf Leo ${fmt(leo)} kg heben? Prüf zuerst den Anfang: ${eq(`${p.mS} kg · ${p.b} : ${p.a} = ${fmt(mk)} kg`)}. Das stimmt. Bei dieser Last kippt der Stapler gerade.`, wippeK(p, `${fmt(mk)} kg`)],
      [`Leo lädt noch mehr auf. Vorne ist das Moment dann ${m('1,5-mal')} so gross wie hinten. Der Stapler steht nicht sicherer, er kippt.`, wippeK(p, `Leo: ${fmt(leo)} kg`, { gl: leo, kippt: 'L' })],
      [`Sicherheit heisst Abstand zur Grenze, und zwar nach <b>unten</b>. Das Standmoment soll 1,5-mal so gross sein wie das Moment der Last. Also teilen: ${eq(`${fmt(mk)} kg : 1,5 = <b>${fmt(zul)} kg</b>`)}`, res(wippeK(p, `${fmt(zul)} kg`, { gl: zul }), `m_L = ${fmt(mk)} kg : 1,5`, `m_L = ${fmt(zul)} kg`)],
      [`Im Vergleich siehst du es: Leos Last liegt über der Kippgrenze, die richtige darunter. Warnung: Ein kippender Stapler ist lebensgefährlich.`, () => vergleich([{ n: 'richtig', v: zul, t: `${fmt(zul)} kg`, farbe: GRUEN }, { n: 'Kippgrenze', v: mk, t: `${fmt(mk)} kg`, farbe: GRAU }, { n: 'Leo', v: leo, t: `${fmt(leo)} kg`, farbe: ORANGE }], 'Drei Lasten im Vergleich')],
    ], { test: 'Nach jeder Sicherheitsrechnung fragen: Ist mein Wert kleiner als die Grenze?' });
  },

  'kn-kno2': (p) => {
    const mL = (p.mS * p.b) / p.a, V = (p.L * p.B * p.s) / 1e6, m1 = V * 7.85, n = Math.floor(mL / m1), g: Glied[] = [['m_L', `${fmt(mL)} kg`], ['V', `${fmt(V)} dm³`], ['m Blech', `${fmt(m1)} kg`], ['Anzahl', `${n}`]];
    const b = (t: string): Bild => () => B.stapler({ mS: p.mS, a: p.a, b: p.b }, { mL: t }), bl: Bild = () => blech({ L: `${p.L} mm`, B: `${p.B} mm`, s: `${p.s} mm` });
    return E([
      [gegGes(`m_S = ${p.mS} kg, ${l(`b = ${p.b} mm`)}, ${l(`a = ${p.a} mm`)}, Blech ${l(`${p.L} × ${p.B} × ${p.s} mm`)}, ρ = 7,85 kg/dm³`, 'a) m_L höchstens, b) Masse eines Blechs, c) Anzahl Bleche'), teil(b('Blechpaket'))],
      [`Zwei Rechnungen, die sich erst am Schluss treffen: Was hält der Stapler? Und was wiegt ein Blech? Dann schaust du, wie oft das Blech in die Last passt.`, kette(b('Blechpaket'), g, 0)],
      [`a) Der Stapler kippt um die Vorderachse K. Dort ist der ${m('Drehpunkt')}. An der Grenze gilt ${eq(`m_L · ${l('a')} = m_S · ${l('b')}`)}. Die Last liegt näher bei K, also darf sie schwerer sein als der Stapler.`, kette(kippt(b('m_L = ?'), p), g, 0)],
      [`${eq(`m_L = ${p.mS} kg · ${p.b} mm : ${p.a} mm = <b>${fmt(mL)} kg</b>`)}`, kette(wippeK(p, `${fmt(mL)} kg`), g, 1, [`m_L = ${p.mS} kg · ${p.b} mm : ${p.a} mm`])],
      [`b) Ein Blech ist ein flacher Quader. ρ steht in kg/dm³, also zuerst alles in dm (durch 100): ${eq(`V = ${fmt(p.L / 100)} · ${fmt(p.B / 100)} · ${fmt(p.s / 100)} dm = ${fmt(V)} dm³`)}`, kette(bl, g, 2, [`V = ${fmt(p.L / 100)} · ${fmt(p.B / 100)} · ${fmt(p.s / 100)} dm`])],
      [`Masse = Volumen mal Dichte: ${eq(`m = ${fmt(V)} dm³ · 7,85 kg/dm³ = <b>${fmt(m1)} kg</b>`)}`, kette(bl, g, 3, [`m = ${fmt(V)} dm³ · 7,85 kg/dm³`])],
      [`c) Wie oft passt das hinein? ${eq(`${fmt(mL)} kg : ${fmt(m1)} kg = ${fmt(mL / m1, 2)}`)}. Halbe Bleche gibt es nicht, und mehr geht nicht. Also <b>abrunden: ${n} Bleche</b>.`, kette(kippt(b(`${n} Bleche`), p), g, 4, [`${fmt(mL)} kg : ${fmt(m1)} kg = ${fmt(mL / m1, 2)}`])],
      [`Kontrolle: ${eq(`${n} · ${fmt(m1)} kg = ${fmt(n * m1)} kg`)}, das hält er. ${eq(`${n + 1} · ${fmt(m1)} kg = ${fmt((n + 1) * m1)} kg`)} ist ${(n + 1) * m1 > mL ? 'zu viel' : 'die Grenze'}. Warnung: Das ist die Kippgrenze. In der Praxis lädt man deutlich weniger.`, () => vergleich([{ n: `${n} Bleche`, v: n * m1, t: `${fmt(n * m1)} kg`, farbe: GRUEN }, { n: 'Kippgrenze', v: mL, t: `${fmt(mL)} kg`, farbe: GRAU }, { n: `${n + 1} Bleche`, v: (n + 1) * m1, t: `${fmt((n + 1) * m1)} kg`, farbe: ORANGE }], 'Blechpaket und Kippgrenze')],
    ], { falle: 'Normal runden. Bei «höchstens» wird immer abgerundet.' });
  },
};
