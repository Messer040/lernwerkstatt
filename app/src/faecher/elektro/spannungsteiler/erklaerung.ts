// Bild-Erklärung im Prüfungsstil, Schritt für Schritt. Anleitung: docs/BILD_ERKLAERUNG.md
// Referenz für die Darstellung: wie bilder.ts (K0679 unbelastet, K0680 belastet).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, el, line, txt } from '../../../core/draw/svg';
import { dazu, E, gegGes, hebe, mitZeilen, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { versuchsTabelle } from '../grundgroessen/bilder';
import { bruecke } from '../messen-quelle/bilder';
import { balken, kO, licht, O_, produkt, quotient, summe, V } from '../reihenschaltung/erklaerung-bild';
import { brueckenStrom, lastAus, u2 } from './abwechslung';
import { teiler } from './bilder';
import { LEHRGANG } from './erklaerung-lehrgang';

type O = Parameters<typeof teiler>[0];
const T = (o: O): Bild => () => teiler(o);
const par = (a: number, b: number) => (a * b) / (a + b);
const mA = (x: number) => `${fmt(x, 3)} mA`;
/** RL steht je nach Bildart etwas weiter rechts (mit Polzeichen). */
const lastLicht = (b: Bild): Bild => () => { const pol = Array.from(b().querySelectorAll('text')).some((t) => t.textContent === '+'); return licht(b, pol ? 534 : 520, 228, 46, 82)(); };
/** Widerstände gelb hinterlegen. */
const an = (bild: Bild, ...w: ('R1' | 'R2' | 'RL' | 'unten')[]): Bild => w.reduce<Bild>((b, k) => (k === 'R1' ? licht(b, 260, 102, 46, 82) : k === 'R2' ? licht(b, 260, 228, 46, 82) : k === 'RL' ? lastLicht(b) : licht(b, 392, 228, 330, 104)), bild);
/** Name R2 im Bild durch R2L ersetzen: unterer Teil als ein Widerstand. */
const mitR2L = (o: O): Bild => tausche(T(o), ['R2', 'R2L']);
/** Skizze im Aufbau: nur Quelle, R1 und R2, noch ohne Abgriff. */
const ohneAbgriff = (bild: Bild): Bild => dazu(bild, (s) => {
  for (const e of Array.from(s.children)) {
    if (e.tagName === 'defs' || e.getAttribute('width') === '640') continue;
    const z = (a: string) => Number(e.getAttribute(a) ?? 0);
    if (e.tagName === 'line') { if (z('x1') >= 259 && z('x2') > 300) e.remove(); else if (z('x1') < 259 && z('x2') > 300) e.setAttribute('x2', '260'); }
    else if ((z('x') || z('cx')) > 330) e.remove();
  }
});
/** Diagramm U2 über R2 am Stellwiderstand. n = Anzahl der eingetragenen Punkte, gerade = Linie zeichnen. */
const diagramm = (U: number, R: number, pkt: [number, number][], n: number, gerade: boolean): Bild => () => {
  const s = blatt(330, 'Diagramm U_2 über R_2'), x0 = 90, y0 = 280, B = 440, H = 220, X = (r: number) => x0 + (r / R) * B, Y = (u: number) => y0 - (u / U) * H, d = { 'font-size': 18 };
  for (let i = 1; i <= 5; i++) { line(s, x0 + (i * B) / 5, y0, x0 + (i * B) / 5, y0 - H, { stroke: '#dfe3e8' }); line(s, x0, y0 - (i * H) / 5, x0 + B, y0 - (i * H) / 5, { stroke: '#dfe3e8' }); }
  line(s, x0, y0, x0 + B + 24, y0, { 'stroke-width': 2 }); line(s, x0, y0, x0, y0 - H - 24, { 'stroke-width': 2 });
  txt(s, x0 + B + 30, y0 + 6, 'R_2', { ...d, 'font-weight': 600 }); txt(s, x0 - 8, y0 - H - 30, 'U_2', { ...d, 'font-weight': 600, fill: C.F, 'text-anchor': 'middle' });
  txt(s, x0 - 8, y0 + 22, '0', { ...d, 'text-anchor': 'end' }); txt(s, X(R), y0 + 26, kO(R), { ...d, 'text-anchor': 'middle' }); txt(s, x0 - 10, Y(U) + 6, `${U} V`, { ...d, 'text-anchor': 'end' });
  if (gerade) line(s, x0, y0, X(R), Y(U), { stroke: C.F, 'stroke-width': 3 });
  pkt.slice(0, n).forEach(([r, u]) => { line(s, X(r), y0, X(r), Y(u), { stroke: C.GRAU, 'stroke-dasharray': '4 4' }); line(s, x0, Y(u), X(r), Y(u), { stroke: C.GRAU, 'stroke-dasharray': '4 4' }); s.append(el('circle', { cx: X(r), cy: Y(u), r: 6, fill: C.F })); });
  return s;
};

export const SCHRITTE: SchrittMap = {
  st1: (p) => {
    const R = p.r1 + p.r2, x = (p.U * p.r2) / R, U = `U = ${p.U} V`, o = { U, R1: kO(p.r1), R2: kO(p.r2) }, b = T({ ...o, U2: 'U2 = ?' }), fertig = T({ ...o, U2: `U2 = ${V(x)}` });
    return E([
      [gegGes(`R1 = ${kO(p.r1)}, R2 = ${kO(p.r2)}, ${l(U)}, unbelastet`, `${f('U2')} in V`), nurBis(b, 'bauteil')],
      ['«Unbelastet» heisst: Am Abgriff fliesst nichts weg. Der ganze Strom geht durch R1 <b>und</b> R2. Es ist eine gewöhnliche Reihenschaltung.', an(nurBis(b, 'bauteil'), 'R1', 'R2')],
      [`Gleicher Strom in beiden, also teilt sich ${l('U')} im Verhältnis der Widerstände. ${f('U2')} liegt nur am unteren Teil R2.`, an(b, 'R2')],
      [`R2 ist ein Teil vom Ganzen. Das Ganze ist ${eq(`R1 + R2 = ${fmt(p.r1)} + ${fmt(p.r2)} = ${kO(R)}`)}. Unter dem Bruchstrich steht immer die Summe.`, balken(b, [{ a: p.r1, oben: 'R1', unten: 'U1' }, { a: p.r2, oben: 'R2', unten: 'U2 = ?', hell: true }], `${U}  auf  ${kO(R)}`)],
      [`Einsetzen, kΩ kürzt sich weg: ${eq(`${f('U2')} = ${p.U} V · ${kO(p.r2)} : ${kO(R)} = ${f(V(x))}`)}`, mitZeilen(fertig, [`U2 = ${p.U} V · ${kO(p.r2)} : ${kO(R)}`, `U2 = ${V(x)}`], { resultat: true })],
      [`Kontrolle: U1 rechnest du gleich mit R1 und bekommst ${V(p.U - x)}. ${summe([V(p.U - x), V(x)], `${p.U} V`)}. Stimmt.`, balken(T({ ...o, U1: `U1 = ${V(p.U - x)}`, U2: `U2 = ${V(x)}` }), [{ a: p.r1, oben: 'R1', unten: V(p.U - x) }, { a: p.r2, oben: 'R2', unten: V(x), hell: true }], U)],
    ]);
  },

  st2: (p) => {
    const n = p.a + p.b, t = p.U / n, x = t * p.b, U = `U = ${p.U} V`, o = { U, R1: kO(p.a), R2: kO(p.b) }, b = T({ ...o, U2: 'U2 = ?' });
    const S = (w: string, h: boolean) => Array.from({ length: n }, (_, i) => ({ a: 1, oben: i < p.a ? 'R1' : 'R2', unten: w, hell: h && i >= p.a }));
    return E([
      [gegGes(`R1 : R2 = ${p.a} : ${p.b}, ${l(U)}`, `${f('U2')} im Kopf`), nurBis(b, 'bauteil')],
      [`Beide haben denselben Strom. Darum verhalten sich die Spannungen gleich wie die Widerstände: ${eq(`${f('U1')} : ${f('U2')} = ${p.a} : ${p.b}`)}`, an(b, 'R1', 'R2')],
      [`Zähle die Teile: ${p.a} für R1 und ${p.b} für R2. Das sind ${n} gleiche Teile.`, balken(b, S('', false), `${p.U} V in ${n} Teilen`)],
      [`Ein Teil: ${eq(`${p.U} V : ${n} = ${V(t)}`)}`, mitZeilen(balken(b, S(V(t), false), `${p.U} V in ${n} Teilen`), [`${p.U} V : ${n} = ${V(t)}`])],
      [`R2 hat ${p.b} ${p.b === 1 ? 'Teil' : 'Teile'}: ${eq(`${f('U2')} = ${p.b} · ${V(t)} = ${f(V(x))}`)}`, mitZeilen(balken(T({ ...o, U2: `U2 = ${V(x)}` }), S(V(t), true), U), [`U2 = ${p.b} · ${V(t)} = ${V(x)}`], { resultat: true })],
      [`Kontrolle: U1 = ${p.a} · ${V(t)} = ${V(p.a * t)}. ${summe([V(p.a * t), V(x)], `${p.U} V`)}. Der grössere Widerstand hat die grössere Spannung.`, T({ ...o, U1: `U1 = ${V(p.a * t)}`, U2: `U2 = ${V(x)}` })],
    ]);
  },

  st3: (p) => {
    const u1 = p.U - p.U2, r = (1000 * p.r1 * p.U2) / u1, U = `U = ${p.U} V`, o = { U, R1: kO(p.r1), U2: `U2 = ${p.U2} V` }, b = T({ ...o, R2: 'R2 = ?' }), b1 = T({ ...o, R2: 'R2 = ?', U1: `U1 = ${u1} V` });
    return E([
      [gegGes(`${l(U)}, ${f(`U2 = ${p.U2} V`)}, R1 = ${kO(p.r1)}, unbelastet`, 'R2 in Ω'), nurBis(b, 'bauteil')],
      [`Bei R1 kennst du den Widerstand, aber welche Spannung liegt an ihm? Nicht ${l(`${p.U} V`)}. Ein Teil davon ist ja schon unten.`, an(b, 'R1')],
      [`An R1 liegt der Rest: ${eq(`${f('U1')} = ${p.U} V − ${p.U2} V = ${f(`${u1} V`)}`)}`, mitZeilen(an(b1, 'R1'), [`U1 = ${p.U} V − ${p.U2} V = ${u1} V`])],
      [`Der Strom ist oben und unten gleich. Also ist das Verhältnis der Widerstände gleich dem der Spannungen: ${eq(`R2 : R1 = ${f('U2')} : ${f('U1')}`)}`, balken(b1, [{ a: u1, oben: 'R1', unten: `${u1} V` }, { a: p.U2, oben: 'R2', unten: `${p.U2} V`, hell: true }], U)],
      [`Umstellen: Beide Seiten mal R1. Dann ${eq(`R2 = R1 · ${f('U2')} : ${f('U1')} = ${kO(p.r1)} · ${p.U2} V : ${u1} V = ${O_(r)}`)}`, mitZeilen(an(T({ ...o, R2: O_(r), U1: `U1 = ${u1} V` }), 'R2'), [`R2 = ${kO(p.r1)} · ${p.U2} V : ${u1} V`, `R2 = ${O_(r)}`], { resultat: true })],
      [`Kontrolle: Strom in R1: ${u1} V : ${kO(p.r1)} = ${mA(u1 / p.r1)}. In R2: ${p.U2} V : ${fmt(r / 1000, 3)} kΩ ${Math.abs(p.U2 / +(r / 1000).toFixed(3) - u1 / p.r1) < 1e-6 ? '=' : '≈'} ${mA(u1 / p.r1)}. Gleich, wie es in Reihe sein muss.`, T({ ...o, R2: O_(r), U1: `U1 = ${u1} V`, I: `I = ${mA(u1 / p.r1)}` })],
    ]);
  },

  st4: (p) => {
    const U = `U = ${p.U} V`, x = p.U * p.x, pr = Math.round(p.x * 100), b = T({ poti: p.x, U, U2: 'U2 = ?' });
    const farbig = (bild: Bild) => licht(bild, 260, 260 - (p.x * 190) / 2, 52, p.x * 190);
    return E([
      [gegGes(`${l(U)}, Schleifer bei ${pr} % von unten`, `${f('U2')} ohne Last`), nurBis(b, 'bauteil')],
      ['Ein Potentiometer ist ein einziger langer Widerstand. Der Schleifer greift irgendwo dazwischen ab. So entstehen zwei Teile: einer oben, einer unten.', b],
      [`${f('U2')} misst man vom Schleifer bis <b>unten</b>. Wichtig ist also nur der untere Teil. Er hat ${pr} % vom ganzen Widerstand.`, farbig(b)],
      [`Gleicher Strom, also hat er auch ${pr} % der Spannung: ${eq(`${f('U2')} = ${fmt(p.x)} · ${p.U} V = ${f(V(x))}`)}`, mitZeilen(farbig(T({ poti: p.x, U, U2: `U2 = ${V(x)}` })), [`U2 = ${fmt(p.x)} · ${p.U} V`, `U2 = ${V(x)}`], { resultat: true })],
      [`Kontrolle: Oben bleiben ${100 - pr} %, das sind ${V(p.U - x)}. ${summe([V(p.U - x), V(x)], `${p.U} V`)}. Ganz oben wären es ${p.U} V, ganz unten 0 V.`, balken(T({ poti: p.x, U, U2: `U2 = ${V(x)}` }), [{ a: 1 - p.x, oben: `${100 - pr} %`, unten: V(p.U - x) }, { a: p.x, oben: `${pr} %`, unten: V(x), hell: true }], U)],
    ]);
  },

  st5: (p) => {
    const r = par(p.r2, p.rl), R = p.r1 + r, x = (p.U * r) / R, leer = (p.U * p.r2) / (p.r1 + p.r2), U = `U = ${p.U} V`, o = { U, R1: kO(p.r1), R2: kO(p.r2), RL: kO(p.rl) }, b = T({ ...o, U2: 'U2L = ?' });
    return E([
      [gegGes(`R1 = ${kO(p.r1)}, R2 = ${kO(p.r2)}, RL = ${kO(p.rl)}, ${l(U)}`, `a) R2L in kΩ, b) ${f('U2L')} in V`), nurBis(b, 'bauteil')],
      ['Wo liegt die Last? RL hängt oben am Abgriff und unten am gleichen Draht wie R2. R2 und RL liegen also <b>parallel</b>. Der Strom teilt sich dort.', an(b, 'R2', 'RL')],
      [`a) Fasse die zwei zu einem Widerstand zusammen: ${eq(`R2L = ${fmt(p.r2)} · ${fmt(p.rl)} : (${fmt(p.r2)} + ${fmt(p.rl)}) = ${kO(r)}`)}. Rechne mit dem genauen Wert ${fmt(r, 3)} kΩ weiter.`, mitZeilen(an(b, 'R2', 'RL'), [`R2L = ${fmt(p.r2)} · ${fmt(p.rl)} : ${fmt(p.r2 + p.rl)}`, `R2L = ${kO(r)}`], { resultat: true })],
      ['Zeichne neu: Statt R2 und RL steht unten nur noch R2L. Jetzt ist es wieder eine einfache Reihenschaltung.', an(mitR2L({ U, R1: kO(p.r1), R2: kO(r), U2: 'U2L = ?' }), 'R2')],
      [`Der Gesamtwiderstand ist neu: ${eq(`R1 + R2L = ${fmt(p.r1)} + ${fmt(r, 3)} = ${fmt(R, 3)} kΩ`)}`, mitZeilen(mitR2L({ U, R1: kO(p.r1), R2: kO(r), U2: 'U2L = ?' }), [`R1 + R2L = ${fmt(R, 3)} kΩ`])],
      [`b) Wie ohne Last teilen: ${eq(`${f('U2L')} = ${p.U} V · ${fmt(r, 3)} : ${fmt(R, 3)} = ${f(V(x))}`)}`, mitZeilen(mitR2L({ U, R1: kO(p.r1), R2: kO(r), U2: V(x) }), [`U2L = ${p.U} V · ${fmt(r, 3)} : ${fmt(R, 3)}`, `U2L = ${V(x)}`], { resultat: true })],
      [`Kontrolle: R2L ist kleiner als R2 und kleiner als RL. So muss es parallel sein. Und U2L muss kleiner sein als ohne Last: ${V(x)} statt ${V(leer)}. Passt.`, balken(T({ ...o, U1: `U1 = ${V(p.U - x)}`, U2: V(x) }), [{ a: p.r1, oben: 'R1', unten: V(p.U - x) }, { a: r, oben: 'R2L', unten: V(x), hell: true }], U)],
    ]);
  },

  st6: () => {
    const b = T({ U: 'U', R1: '', R2: '', RL: '', U2: 'U2L' });
    const Z = (r: string, u: string, i: string) => T({ U: 'U = 12 V', R1: '1 kΩ', R2: '1 kΩ', RL: r, U2: `U2L = ${u}`, IL: i });
    return E([
      [gegGes('Spannungsteiler mit Last RL, dann eine Last mit kleinerem Widerstand', `a) was mit ${f('U2L')} passiert, b) wie man U2L stabil hält`), b],
      ['Schau auf den unteren Teil. R2 und RL liegen parallel. Zusammen wirken sie wie ein Widerstand R2L.', an(b, 'R2', 'RL')],
      ['a) RL wird kleiner. Dann wird auch R2L kleiner. Ein kleinerer unterer Teil bekommt weniger Spannung. <b>U2L sinkt.</b>', mitZeilen(an(b, 'RL'), ['RL kleiner → R2L kleiner → U2L kleiner'])],
      ['Probe mit Zahlen: 12 V, R1 = R2 = 1 kΩ, RL = 1 kΩ. R2L = 0,5 kΩ. U2L = 12 V · 0,5 : 1,5 = 4 V.', Z('1 kΩ', '4 V', '4 mA')],
      ['Jetzt RL = 0,5 kΩ: R2L = 0,333 kΩ und U2L = 12 V · 0,333 : 1,333 = 3 V. Wirklich weniger. Die Last zieht mehr Strom.', Z('0,5 kΩ', '3 V', '6 mA')],
      [`b) Der Laststrom soll kaum auffallen. Dazu muss durch R2 schon viel ${m('Querstrom Iq')} fliessen. Das geht nur mit <b>kleinen R1 und R2</b>.`, an(T({ U: 'U', R1: 'klein', R2: 'klein', RL: '', U2: 'U2L', Iq: 'Iq gross', IL: 'IL klein' }), 'R1', 'R2')],
      ['Warum nicht gross? Bei grossen R1 und R2 ist Iq klein. Dann verändert die Last fast alles. Faustregel: Iq etwa 10-mal so gross wie IL.', mitZeilen(T({ U: 'U', R1: 'klein', R2: 'klein', RL: '', U2: 'U2L', Iq: 'Iq', IL: 'IL' }), ['Iq ≈ 10 · IL'], { resultat: true })],
    ]);
  },

  st7: (p) => {
    const q = 10 * p.IL, I = q + p.IL, u1 = p.U - p.U2, r2 = O_((1000 * p.U2) / q), r1 = O_((1000 * u1) / I), U = `U = ${p.U} V`, L = `IL = ${p.IL} mA`;
    const mk = (R1: string, R2: string, o: Partial<O> = {}) => T({ U, R1, R2, RL: 'Last', U2: `U2 = ${p.U2} V`, Iq: 'Iq', IL: L, ...o });
    const qq = { Iq: `${q} mA` };
    return E([
      [gegGes(`${f(`U2 = ${p.U2} V`)}, ${m(L)}, ${l(U)}, ${m('Iq = 10 · IL')}`, 'a) R2, b) R1 in Ω'), nurBis(mk('R1 = ?', 'R2 = ?'), 'bauteil')],
      [`Zuerst die Ströme. Der Querstrom fliesst durch R2: ${eq(`${m('Iq')} = 10 · ${p.IL} mA = ${m(`${q} mA`)}`)}`, mitZeilen(an(mk('R1 = ?', 'R2 = ?', qq), 'R2'), [`Iq = 10 · ${p.IL} mA = ${q} mA`])],
      [`a) An R2 kennst du jetzt Spannung und Strom: ${eq(`R2 = ${p.U2} V : ${q} mA = ${fmt(p.U2 / q, 3)} kΩ = ${r2}`)}. V durch mA gibt kΩ, mal 1000 gibt Ω.`, mitZeilen(an(mk('R1 = ?', r2, qq), 'R2'), [`R2 = ${p.U2} V : ${q} mA = ${fmt(p.U2 / q, 3)} kΩ`, `R2 = ${r2}`], { resultat: true })],
      [`b) Was fliesst durch R1? Schau auf den Punkt am Abgriff. Dort gehen Iq und IL weg. Beide müssen vorher durch R1: ${eq(`${m('I')} = ${q} mA + ${p.IL} mA = ${m(`${I} mA`)}`)}`, mitZeilen(an(mk('R1 = ?', r2, { ...qq, I: `I = ${I} mA` }), 'R1'), [`I = Iq + IL = ${I} mA`])],
      [`Die Spannung an R1 ist der Rest: ${eq(`${f('U1')} = ${p.U} V − ${p.U2} V = ${f(`${u1} V`)}`)}`, mitZeilen(mk('R1 = ?', r2, { ...qq, I: `I = ${I} mA`, U1: `U1 = ${u1} V` }), [`U1 = ${p.U} V − ${p.U2} V = ${u1} V`])],
      [`${eq(`R1 = ${u1} V : ${I} mA = ${fmt(u1 / I, 3)} kΩ = ${r1}`)}`, mitZeilen(an(mk(r1, r2, { ...qq, I: `I = ${I} mA`, U1: `U1 = ${u1} V` }), 'R1'), [`R1 = ${u1} V : ${I} mA = ${fmt(u1 / I, 3)} kΩ`, `R1 = ${r1}`], { resultat: true })],
      [`Kontrolle: Die Last hat ${p.U2} V : ${p.IL} mA = ${kO(p.U2 / p.IL)}, also 10-mal R2. Darum fliesst durch R2 auch 10-mal mehr Strom. ${summe([`${u1} V`, `${p.U2} V`], `${p.U} V`)}. Passt.`, mk(r1, r2, { ...qq, I: `I = ${I} mA`, U1: `U1 = ${u1} V`, RL: kO(p.U2 / p.IL) })],
    ]);
  },

  st8: (p) => {
    const r = par(p.r2, p.rl), x = (p.U * r) / (p.r1 + r), U = `U = ${p.U} V`, o = { U, R1: kO(p.r1), R2: kO(p.r2) }, b = T({ ...o, RL: kO(p.rl), U2: 'U2L' });
    return E([
      [gegGes(`R1 = R2 = ${kO(p.r1)}, RL = ${kO(p.rl)}, ${l(U)}. Nico: U2L = 6 V`, 'der Fehler'), b],
      ['Wann hätte Nico recht? Ohne Last. Dann sind oben und unten gleich gross, und die Spannung halbiert sich.', an(T({ ...o, U2: 'U2 = 6 V' }), 'R1', 'R2')],
      ['Die Last ist aber angeschlossen. RL liegt <b>parallel zu R2</b>. Genau das hat Nico nicht berücksichtigt.', an(b, 'R2', 'RL')],
      [`Der untere Teil wird dadurch kleiner: ${eq(`R2L = ${fmt(p.r2)} · ${fmt(p.rl)} : ${fmt(p.r2 + p.rl)} = ${kO(r)}`)}. Das ist nicht mehr gleich viel wie R1.`, mitZeilen(an(mitR2L({ ...o, R2: kO(r), U2: 'U2L = ?' }), 'R2'), [`R2L = ${kO(r)} < R1 = ${kO(p.r1)}`])],
      [`Richtig: ${eq(`${f('U2L')} = ${p.U} V · ${fmt(r, 3)} : ${fmt(p.r1 + r, 3)} = ${f(V(x))}`)}. Weniger als 6 V.`, mitZeilen(T({ ...o, RL: kO(p.rl), U2: V(x) }), [`U2L = ${p.U} V · ${fmt(r, 3)} : ${fmt(p.r1 + r, 3)}`, `U2L = ${V(x)}`], { resultat: true })],
      ['Merke: Zuerst schauen, ob am Abgriff etwas hängt. Erst dann rechnen. R1 und R2 liegen zwar hintereinander, haben mit Last aber nicht mehr denselben Strom.', balken(T({ ...o, RL: kO(p.rl), U2: V(x) }), [{ a: p.r1, oben: 'R1', unten: V(p.U - x) }, { a: r, oben: 'R2L', unten: V(x), hell: true }], U)],
    ]);
  },

  st9: (p) => {
    const I = p.U / (p.r1 + p.r2), a = I * p.r1, x = I * p.r2, ok = x <= 3.3, U = `U = ${V(p.U)}`, o = { pol: true, U, R1: kO(p.r1), R2: kO(p.r2) };
    return E([
      [`${gegGes(`${l(U)}, R1 = ${kO(p.r1)}, R2 = ${kO(p.r2)}, Eingang höchstens 3,3 V`, `a) ${m('I')} in mA, b) ${f('U2')}, c) erlaubt?`)}<br>Skizze: Akku links, R1 oben, R2 unten am Minuspol.`, ohneAbgriff(T({ pol: true, R1: kO(p.r1), R2: kO(p.r2), U2: '' }))],
      [`Vom Punkt zwischen R1 und R2 geht der Abgriff nach rechts zum Messeingang. ${f('U2')} zeigt vom Abgriff hinunter zum Minuspol.`, T({ ...o, U1: 'U1', U2: 'U2', I: 'I' })],
      ['«Praktisch kein Strom» am Eingang heisst: unbelastet. Der ganze Strom geht durch R1 und R2. Die 5 A·h brauchst du nicht.', an(T({ ...o, U1: 'U1', U2: 'U2', I: 'I = ?' }), 'R1', 'R2')],
      [`a) Beide zusammen: ${kO(p.r1 + p.r2)}. ${eq(`${m('I')} = ${V(p.U)} : ${kO(p.r1 + p.r2)} = ${m(mA(I))}`)}. V durch kΩ gibt mA.`, mitZeilen(T({ ...o, U1: 'U1', U2: 'U2 = ?', I: `I = ${mA(I)}` }), [`I = ${V(p.U)} : ${kO(p.r1 + p.r2)}`, `I = ${mA(I)}`], { resultat: true })],
      [`b) Der Eingang hängt nur an R2. Sein Anteil: ${eq(`${f('U2')} = ${V(p.U)} · ${fmt(p.r2)} : ${fmt(p.r1 + p.r2)} = ${f(V(x))}`)}`, mitZeilen(an(T({ ...o, U1: 'U1', U2: `U2 = ${V(x)}`, I: `I = ${mA(I)}` }), 'R2'), [`U2 = ${V(p.U)} · ${fmt(p.r2)} : ${fmt(p.r1 + p.r2)}`, `U2 = ${V(x)}`], { resultat: true })],
      [`c) Vergleiche mit der Grenze: ${V(x)} ${ok ? 'liegt unter 3,3 V. <b>Ja, erlaubt.</b>' : 'liegt über 3,3 V. <b>Nein, nicht erlaubt.</b> R1 müsste grösser sein, damit er mehr Spannung übernimmt.'}`, mitZeilen(hebe(T({ ...o, U1: 'U1', U2: `U2 = ${V(x)}`, I: `I = ${mA(I)}` }), `U2 = ${V(x)}`), [`${V(x)} ${ok ? '<' : '>'} 3,3 V`], { resultat: true })],
      [`Kontrolle: ${eq(`${f('U1')} = ${produkt(kO(p.r1), mA(I), V(a))}`)}. ${summe([V(a), V(x)], V(p.U))}. Stimmt.`, T({ ...o, U1: `U1 = ${V(a)}`, U2: `U2 = ${V(x)}`, I: `I = ${mA(I)}` })],
    ]);
  },

  st10: (p) => {
    const u1 = p.U - p.UL, I = u1 / p.r1, L = p.UL / p.rl, q = I - L, r2 = p.UL / q, x = (p.U * r2) / (p.r1 + r2), U = `U = ${V(p.U)}`, UL = `U2L = ${V(p.UL)}`;
    const mk = (o: Partial<O> = {}) => T({ pol: true, U, R1: kO(p.r1), R2: 'R2 = ?', RL: kO(p.rl), U1: 'U1', U2: UL, I: 'I', Iq: 'Iq', IL: 'IL', ...o });
    const w1 = { IL: `IL = ${mA(L)}` }, w2 = { ...w1, U1: `U1 = ${V(u1)}`, I: `I = ${mA(I)}` }, w3 = { ...w2, Iq: `Iq = ${mA(q)}` };
    return E([
      [`${gegGes(`${l(U)}, ${f(UL)}, R1 = ${kO(p.r1)}, RL = ${kO(p.rl)}`, `a) ${m('IL')}, b) ${m('I')}, c) ${m('Iq')}, d) R2, e) ${f('U2')} ohne Sensor`)}<br>Skizze: Quelle, R1 oben, R2 unten.`, ohneAbgriff(T({ pol: true, R1: kO(p.r1), R2: 'R2 = ?', U2: '' }))],
      [`Rechts neben R2 kommt der Sensor RL, oben am Abgriff und unten an Minus. Ströme: ${m('I')} kommt durch R1. Am Abgriff teilt er sich in ${m('Iq')} und ${m('IL')}.`, mk()],
      [`a) Beginne beim Sensor. Dort kennst du Spannung und Widerstand: ${eq(`${m('IL')} = ${V(p.UL)} : ${kO(p.rl)} = ${m(mA(L))}`)}`, mitZeilen(an(mk(w1), 'RL'), [`IL = ${V(p.UL)} : ${kO(p.rl)} = ${mA(L)}`], { resultat: true })],
      [`b) Dann R1. An ihm liegt der Rest: ${eq(`${f('U1')} = ${fmt(p.U)} − ${fmt(p.UL)} = ${f(V(u1))}`)}. Also ${eq(`${m('I')} = ${V(u1)} : ${kO(p.r1)} = ${m(mA(I))}`)}`, mitZeilen(an(mk(w2), 'R1'), [`U1 = ${V(p.U)} − ${V(p.UL)} = ${V(u1)}`, `I = ${V(u1)} : ${kO(p.r1)} = ${mA(I)}`], { resultat: true })],
      [`c) Am Abgriff: Was hineinfliesst, fliesst auch heraus. ${eq(`${m('Iq')} = ${mA(I)} − ${mA(L)} = ${m(mA(q))}`)}`, mitZeilen(mk(w3), [`Iq = I − IL = ${mA(q)}`], { resultat: true })],
      [`d) R2 liegt parallel zum Sensor, hat also dieselbe Spannung: ${eq(`R2 = ${V(p.UL)} : ${mA(q)} = ${kO(r2)}`)}`, mitZeilen(an(mk({ ...w3, R2: kO(r2) }), 'R2'), [`R2 = ${V(p.UL)} : ${mA(q)}`, `R2 = ${kO(r2)}`], { resultat: true })],
      ['e) Stecker raus: Der Sensor fehlt. Jetzt fliesst durch R1 und R2 derselbe Strom. Es ist ein einfacher Teiler ohne Last.', T({ pol: true, U, R1: kO(p.r1), R2: kO(r2), U1: 'U1', U2: 'U2 = ?', I: 'I' })],
      [`${eq(`${f('U2')} = ${V(p.U)} · ${fmt(r2)} : ${fmt(p.r1 + r2)} = ${f(V(x))}`)}. Die Spannung steigt um ${V(x - p.UL)}.`, mitZeilen(an(T({ pol: true, U, R1: kO(p.r1), R2: kO(r2), U1: `U1 = ${V(p.U - x)}`, U2: `U2 = ${V(x)}`, I: 'I' }), 'R2'), [`U2 = ${V(p.U)} · ${fmt(r2)} : ${fmt(p.r1 + r2)}`, `U2 = ${V(x)}`], { resultat: true })],
      [`Kontrolle mit Sensor: R2 parallel RL gibt ${kO(par(r2, p.rl))}. Mal I: ${produkt(kO(par(r2, p.rl)), mA(I), V(p.UL))}. Das ist die Sensorspannung.`, mk({ ...w3, R2: kO(r2) })],
    ]);
  },

  st11: (p) => {
    const r2 = p.R * p.x, r1 = p.R - r2, rp = par(r2, p.rl), Rn = r1 + rp, ul = (p.U * rp) / Rn, x = p.U * p.x, U = `U = ${V(p.U)}`, pr = Math.round(100 * p.x), o = { pol: true, U, R1: kO(r1), R2: kO(r2) };
    return E([
      [`${gegGes(`R = ${kO(p.R)}, Schleifer ${pr} % ab Minus, ${l(U)}, RL = ${kO(p.rl)}`, `a) R2, b) ${f('U2')} leer, c) R2L, d) ${f('U2L')} mit Last`)}`, T({ poti: p.x, U, U2: 'U2' })],
      [`a) Der Schleifer schneidet das Potentiometer in zwei Teile. Unten liegen ${pr} %: ${eq(`R2 = ${fmt(p.x)} · ${kO(p.R)} = ${kO(r2)}`)}`, mitZeilen(licht(T({ poti: p.x, U, U2: 'U2' }), 260, 260 - (p.x * 190) / 2, 52, p.x * 190), [`R2 = ${fmt(p.x)} · ${kO(p.R)} = ${kO(r2)}`], { resultat: true })],
      [`Zeichne es als zwei Widerstände. Oben bleibt der Rest: ${eq(`R1 = ${kO(p.R)} − ${kO(r2)} = ${kO(r1)}`)}. Der Schleifer ist der Abgriff.`, mitZeilen(an(T({ ...o, U2: 'U2 = ?', U1: 'U1' }), 'R1'), [`R1 = ${kO(p.R)} − ${kO(r2)} = ${kO(r1)}`])],
      [`b) Ohne Last: ${eq(`${f('U2')} = ${V(p.U)} · ${fmt(r2)} : ${fmt(p.R)} = ${f(V(x))}`)}`, mitZeilen(an(T({ ...o, U2: `U2 = ${V(x)}`, U1: `U1 = ${V(p.U - x)}` }), 'R2'), [`U2 = ${V(p.U)} · ${fmt(r2)} : ${fmt(p.R)} = ${V(x)}`], { resultat: true })],
      ['Jetzt die Last anschliessen: vom Schleifer zum Minuspol. RL liegt parallel zu R2, <b>nicht</b> zum ganzen Potentiometer.', an(T({ ...o, RL: kO(p.rl), U2: 'U2L = ?', U1: 'U1', I: 'I', Iq: 'Iq', IL: 'IL' }), 'R2', 'RL')],
      [`c) ${eq(`R2L = ${fmt(r2)} · ${fmt(p.rl)} : (${fmt(r2)} + ${fmt(p.rl)}) = ${kO(rp)}`)}`, mitZeilen(an(mitR2L({ pol: true, U, R1: kO(r1), R2: kO(rp), U2: 'U2L = ?', U1: 'U1' }), 'R2'), [`R2L = ${fmt(r2)} · ${fmt(p.rl)} : ${fmt(r2 + p.rl)}`, `R2L = ${kO(rp)}`], { resultat: true })],
      [`d) Der Gesamtwiderstand ist jetzt ${eq(`R1 + R2L = ${kO(Rn)}`)}, nicht mehr ${kO(p.R)}. ${eq(`${f('U2L')} = ${V(p.U)} · ${fmt(rp)} : ${fmt(Rn)} = ${f(V(ul))}`)}`, mitZeilen(T({ ...o, RL: kO(p.rl), U2: `U2L = ${V(ul)}`, U1: `U1 = ${V(p.U - ul)}`, I: 'I', Iq: 'Iq', IL: 'IL' }), [`U2L = ${V(p.U)} · ${fmt(rp)} : ${fmt(Rn)}`, `U2L = ${V(ul)}`], { resultat: true })],
      [`Kontrolle: Mit Last muss die Spannung kleiner sein. ${V(ul)} statt ${V(x)}, das sind ${V(x - ul)} weniger. Und ${summe([V(p.U - ul), V(ul)], V(p.U))}.`, balken(T({ ...o, RL: kO(p.rl), U2: `U2L = ${V(ul)}`, U1: `U1 = ${V(p.U - ul)}` }), [{ a: r1, oben: 'R1', unten: V(p.U - ul) }, { a: rp, oben: 'R2L', unten: V(ul), hell: true }], U)],
    ]);
  },

  st12: (p) => {
    const a = `${fmt(u2(p.U, p.R, p.a), 2)} V`, b = `${fmt(u2(p.U, p.R, p.b), 2)} V`, r = (p.R * p.z) / p.U, c = `${fmt(r, 2)} kΩ`, pkt: [number, number][] = [[p.a, u2(p.U, p.R, p.a)], [p.b, u2(p.U, p.R, p.b)], [r, p.z]];
    const tab = (n: number, z = -1): Bild => () => {
      const s = versuchsTabelle(['Stellung', 'R_2', 'U_2'], [['unten', '0 kΩ', '0 V'], ['1', kO(p.a), n > 0 ? a : '?'], ['2', kO(p.b), n > 1 ? b : '?'], ['3', n > 2 ? c : '?', `${fmt(p.z)} V`], ['oben', kO(p.R), `${p.U} V`]], 'Versuch am Stellwiderstand');
      if (z >= 0) Array.from(s.querySelectorAll('rect')).filter((e) => e.getAttribute('height') === '42')[z].setAttribute('fill', '#fff3bf');
      return s;
    };
    const poti = (x: number, t: string): Bild => licht(T({ poti: x, U: `U = ${p.U} V`, U2: t }), 260, 260 - (x * 190) / 2, 52, x * 190);
    return E([
      [gegGes(`Stellwiderstand ${kO(p.R)} an ${l(`U = ${p.U} V`)}, ohne Last`, `a) und b) ${f('U_2')}, c) R_2, d) Form des Diagramms`), tab(0)],
      [`R_2 ist das Stück vom Schleifer bis unten. Schiebst du den Schleifer, ändert sich nur die Aufteilung. Der ganze Widerstand bleibt immer ${kO(p.R)}.`, poti(p.b / p.R, 'U2')],
      [`a) Stellung 1: Das Stück ist ${kO(p.a)} von ${kO(p.R)}. ${eq(`${f('U_2')} = ${p.U} V · ${fmt(p.a)} : ${fmt(p.R)} = ${f(a)}`)}`, mitZeilen(poti(p.a / p.R, `U2 = ${a}`), [`U_2 = ${p.U} V · ${kO(p.a)} : ${kO(p.R)} = ${a}`], { resultat: true })],
      [`b) Stellung 2, genau gleich: ${eq(`${f('U_2')} = ${p.U} V · ${fmt(p.b)} : ${fmt(p.R)} = ${f(b)}`)}`, mitZeilen(tab(2, 2), [`U_2 = ${p.U} V · ${kO(p.b)} : ${kO(p.R)} = ${b}`], { resultat: true })],
      [`c) Stellung 3 ist umgekehrt. Du kennst die Spannung: ${fmt(p.z)} V von ${p.U} V. Auch hier gilt: Spannung zu Spannung wie Widerstand zu Widerstand. Rechne beide Seiten mal den ganzen Widerstand.`, mitZeilen(tab(2, 3), ['U_2 : U = R_2 : R_gesamt'])],
      [`${eq(`R_2 = ${kO(p.R)} · ${fmt(p.z)} V : ${p.U} V = ${c}`)}`, mitZeilen(tab(3, 3), [`R_2 = ${kO(p.R)} · ${fmt(p.z)} V : ${p.U} V`, `R_2 = ${c}`], { resultat: true })],
      ['d) Trage die drei Punkte ein. Zusätzlich weisst du: Ganz unten sind es 0 V, ganz oben die volle Spannung.', diagramm(p.U, p.R, pkt, 3, false)],
      ['Verbinde die Punkte. Doppeltes R_2 gibt doppeltes U_2. Das ist <b>eine steigende Gerade durch den Nullpunkt</b>. Krumm wird sie erst mit einer Last.', diagramm(p.U, p.R, pkt, 3, true)],
      [`Kontrolle: ${f('U_2')} : R_2 muss überall gleich sein. ${quotient(`${p.U} V`, kO(p.R), mA(p.U / p.R))}, und ${quotient(a, kO(p.a), mA(p.U / p.R))}. Das ist der Strom im Stellwiderstand.`, mitZeilen(diagramm(p.U, p.R, pkt, 3, true), [`I = ${mA(p.U / p.R)} in jeder Stellung`])],
    ]);
  },

  st13: (p) => {
    const [x, y, z] = p.r as [number, number, number], s = brueckenStrom(p.U, x, y, z), us = (p.U * y) / (x + y), r4 = O_(s.r4), Il = `${fmt(1000 * s.Il)} mA`, Ir = `${fmt(1000 * s.Ir)} mA`, I = `${fmt(1000 * s.I)} mA`, U2 = `${fmt(us, 2)} V`;
    const mk = (r: string): Bild => () => bruecke({ r: [`${x} Ω`, `${y} Ω`, `${z} Ω`, r], U: `${p.U} V`, uab: 'U_AB = 0', teil: false });
    const li = (b: Bild) => licht(b, 218, 185, 130, 300), re = (b: Bild) => licht(b, 438, 185, 130, 300);
    return E([
      [gegGes(`R_1 = ${x} Ω, R_2 = ${y} Ω, R_3 = ${z} Ω, ${l(`U = ${p.U} V`)}, U_AB = 0 V`, `a) ${f('U_2')} an R_2, b) R_4, c) ${m('I')} in der Zuleitung in mA`), mk('?')],
      ['Decke die rechte Seite ab. Links bleibt ein gewöhnlicher Spannungsteiler aus R_1 und R_2. Zwischen A und B fliesst nichts, er ist also unbelastet.', li(mk('?'))],
      [`a) ${eq(`${f('U_2')} = ${p.U} V · ${y} Ω : (${x} + ${y}) Ω = ${f(U2)}`)}`, mitZeilen(an(T({ U: `U = ${p.U} V`, R1: `${x} Ω`, R2: `${y} Ω`, U2: `U2 = ${U2}`, I: 'I_l' }), 'R2'), [`U_2 = ${p.U} V · ${y} Ω : ${x + y} Ω`, `U_2 = ${U2}`], { resultat: true })],
      [`b) 0 V zwischen A und B heisst: A und B haben dieselbe Spannung nach unten. Also teilt auch die rechte Seite im gleichen Verhältnis: ${eq('R_4 : R_3 = R_2 : R_1')}`, re(mk('?'))],
      [`Umstellen, beide Seiten mal R_3: ${eq(`R_4 = ${z} Ω · ${y} Ω : ${x} Ω = ${r4}`)}`, mitZeilen(re(mk(r4)), [`R_4 = ${z} Ω · ${y} Ω : ${x} Ω`, `R_4 = ${r4}`], { resultat: true })],
      [`c) Jeder Zweig ist eine Reihenschaltung an ${l(`${p.U} V`)}. Links: ${eq(`${m('I_l')} = ${p.U} V : ${x + y} Ω = ${Il}`)}`, mitZeilen(li(mk(r4)), [`I_l = ${p.U} V : ${x + y} Ω = ${Il}`])],
      [`Rechts: ${eq(`${m('I_r')} = ${p.U} V : (${z} + ${fmt(s.r4)}) Ω = ${Ir}`)}`, mitZeilen(re(mk(r4)), [`I_r = ${p.U} V : ${O_(z + s.r4)} = ${Ir}`])],
      [`In der Zuleitung kommen beide zusammen: ${eq(`${m('I')} = ${Il} + ${Ir} = ${m(I)}`)}`, mitZeilen(re(li(mk(r4))), [`I = ${summe([Il, Ir], I)}`], { resultat: true })],
      [`Kontrolle rechts: An R_4 müssen auch ${U2} liegen. ${p.U} V · ${fmt(s.r4)} : ${fmt(z + s.r4)} = ${fmt((p.U * s.r4) / (z + s.r4), 2)} V. A und B sind gleich, also U_AB = 0.`, mitZeilen(mk(r4), [`U_2 = U_4 = ${U2}`])],
    ]);
  },

  st14: (p) => {
    const x = lastAus(p.U, p.R1, p.R2, p.I), u1 = p.I * p.R1, UL = `${fmt(x.UL, 1)} V`, I2 = `${fmt(x.I2, 3)} A`, IL = `${fmt(x.IL, 3)} A`, RL = `${fmt(x.RL, 0)} Ω`;
    const mk = (o: Partial<O> = {}) => T({ U: `${p.U} V`, R1: `${p.R1} Ω`, R2: `${p.R2} Ω`, RL: '?', U2: 'UL = ?', I: `I = ${fmt(p.I)} A`, ...o });
    const g = { U1: `U1 = ${fmt(u1, 1)} V`, U2: `UL = ${UL}` };
    return E([
      [gegGes(`${l(`U = ${p.U} V`)}, R_1 = ${p.R1} Ω, R_2 = ${p.R2} Ω, ${m(`I = ${fmt(p.I)} A`)}`, `${f('U_L')} und R_L`), nurBis(mk(), 'bauteil')],
      [`Wo fliesst der ganze gemessene Strom? Nur durch R_1. Erst danach teilt er sich. Bei R_1 kennst du also zwei Grössen.`, an(mk(), 'R1')],
      [`${eq(`${f('U_1')} = ${fmt(p.I)} A · ${p.R1} Ω = ${f(`${fmt(u1, 1)} V`)}`)}. Der Rest liegt unten: ${eq(`${f('U_L')} = ${p.U} V − ${fmt(u1, 1)} V = ${f(UL)}`)}`, mitZeilen(an(mk(g), 'R1'), [`U_1 = ${fmt(p.I)} A · ${p.R1} Ω = ${fmt(u1, 1)} V`, `U_L = ${p.U} V − ${fmt(u1, 1)} V = ${UL}`], { resultat: true })],
      [`U_L liegt an R_2 und an der Last. Damit bekommst du den Strom in R_2: ${eq(`${m('I_2')} = ${UL} : ${p.R2} Ω = ${m(I2)}`)}`, mitZeilen(an(mk({ ...g, Iq: I2 }), 'R2'), [`I_2 = ${UL} : ${p.R2} Ω = ${I2}`])],
      [`Durch die Last fliesst nur der Rest, nicht der ganze Strom: ${eq(`${m('I_L')} = ${fmt(p.I)} A − ${I2} = ${m(IL)}`)}`, mitZeilen(mk({ ...g, Iq: I2, IL }), [`I_L = ${fmt(p.I)} A − ${I2} = ${IL}`])],
      [`${eq(`R_L = ${f('U_L')} : ${m('I_L')} = ${UL} : ${IL} = ${RL}`)}. Das richtige Paar ist also U_L = ${UL} und R_L = ${RL}.`, mitZeilen(an(mk({ ...g, Iq: I2, IL, RL }), 'RL'), [`R_L = ${UL} : ${IL}`, `R_L = ${RL}`], { resultat: true })],
      [`Kontrolle: Ohne Last wären es ${fmt((p.U * p.R2) / (p.R1 + p.R2), 1)} V. Mit Last muss U_L kleiner sein: ${UL}. Und ${summe([I2, IL], `${fmt(p.I)} A`)}. Passt.`, mk({ ...g, Iq: I2, IL, RL })],
    ]);
  },
  ...LEHRGANG,
};
