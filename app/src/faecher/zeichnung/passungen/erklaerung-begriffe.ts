// Bild-Erklärung Passungen, Karten «Abmasse», «Istmass beurteilen» und «ISO-Toleranzsystem» (pa1–pa10, pa22, pa23, pa26, pa31, pa32, pa35).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, blatt, el, txt } from '../../../core/draw/svg';
import { E, dazu, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, m } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as A from './aufgaben';
import * as B from './bilder';
import { passung, plan, ring, vz, z0, zelle, type Paar } from './erklaerung-bilder';

/** Zahl mit fester Stellenzahl und Komma. */
export const fx = (x: number, d = 3) => x.toFixed(d).replace('.', ',');
/** Nennmass + Abmass als Rechnung: «25 + 0,021» oder «25 − 0,007». */
export const plus = (n: number, a: number, d = 3) => `${n} ${a < -1e-9 ? '−' : '+'} ${Math.abs(a) < 1e-9 ? '0' : fx(Math.abs(a), d)}`;
/** Minus eine Zahl mit Vorzeichen: «21 − (−7)», «21 − 15». */
export const minus = (a: number, b: number, d = 0) => `${z0(a, d)} − ${b < 0 ? `(${z0(b, d)})` : z0(b, d)}`;
export const isoAb = (n: number, k: string): Paar => A.ISO[n <= 18 ? '10-18' : n <= 30 ? '18-30' : n <= 50 ? '30-50' : n <= 65 ? '50-65' : '65-80'][k];
export const berIso = (n: number) => (n <= 18 ? 'über 10 bis 18' : n <= 30 ? 'über 18 bis 30' : n <= 50 ? 'über 30 bis 50' : n <= 65 ? 'über 50 bis 65' : 'über 65 bis 80');
/** Bild der Aufgabe selbst. */
export const bildVon = (id: string, p: unknown): Bild => () => A.AUFGABEN.find((t) => t.id === id)!.draw!(p);
export const textVon = (id: string, p: unknown) => A.AUFGABEN.find((t) => t.id === id)!.text(p);

export type Einzel = { N: number; n: string; welle: boolean; ab: Paar; dez?: number; ein?: 'µm' | 'mm' };
/** Ein Toleranzfeld: 0 nur Nulllinie, 1 mit Abmassen, 2 Höchstmass, 3 beide Grenzmasse, 4 dazu T. ist = Istmass als Linie. */
export const einzel = (q: Einzel, st: 0 | 1 | 2 | 3 | 4, ist?: { v: number; t: string }[]): Bild => () => {
  const d = q.dez ?? 0, ein = q.ein ?? 'µm', [u, o] = q.ab, f0 = ein === 'µm' ? 1000 : 1, dg = ein === 'µm' ? 3 : d;
  const zo = `${q.welle ? 'es' : 'ES'} = ${vz(o, d)}`, zu = `${q.welle ? 'ei' : 'EI'} = ${vz(u, d)}`;
  return plan({
    N: `N = ${q.N}`, ein, sicht: st === 0 ? 0 : 1, ist, titel: 'Toleranzfeld an der Nulllinie',
    felder: [{ n: q.n, lo: u, hi: o, art: q.welle ? 'W' : 'B', o: st >= 2 ? `Höchstmass ${fx(q.N + o / f0, dg)}` : zo, u: st >= 3 ? `Mindestmass ${fx(q.N + u / f0, dg)}` : zu }],
    T: st >= 4 ? `T = ${fx(o - u, d)} ${ein}` : undefined,
  });
};

/** Bereich D1 bis D2 als Zahlenstrahl mit dem geometrischen Mittel D. */
const strahl = (D1: number, D2: number, D: number, mittel: boolean): Bild => () => {
  const s = blatt(180, 'Nennmassbereich mit geometrischem Mittel'), X = (v: number) => 90 + ((v - D1) / (D2 - D1)) * 460;
  s.append(el('line', { x1: 60, y1: 100, x2: 580, y2: 100, stroke: C.INK, 'stroke-width': 2.4 }), el('line', { x1: X(D1), y1: 100, x2: X(D2), y2: 100, stroke: C.L, 'stroke-width': 7, opacity: 0.45 }));
  const strich = (v: number, t: string, unten: boolean, farbe: string) => {
    s.append(el('line', { x1: X(v), y1: 84, x2: X(v), y2: 116, stroke: farbe, 'stroke-width': 3 }));
    txt(s, X(v), unten ? 144 : 70, t, { 'font-size': 20, 'text-anchor': 'middle', fill: farbe, 'font-weight': 600 });
  };
  strich(D1, `D_1 = ${D1}`, true, C.L); strich(D2, `D_2 = ${D2}`, true, C.L);
  if (mittel) strich(D, `D = ${fx(D, 1)} mm`, false, C.M);
  return s;
};

const IT: Record<string, [string, number, number, number]> = { // gleiche Werte wie die Tabelle in pa10 (Grundtoleranzen IT6–IT8)
  1: ['über 18 bis 30', 13, 21, 33], 2: ['über 30 bis 50', 16, 25, 39], 3: ['über 50 bis 80', 19, 30, 46], 4: ['über 80 bis 120', 22, 35, 54],
};

type P1 = { bo: boolean; n: number; ob: number; un: number };
type Fall = { welle: boolean; n: number; ob: number; un: number; ist: number; st: 'gut' | 'Nacharbeit' | 'Ausschuss' };

export const BEGRIFFE: SchrittMap = {
  pa1: (p: P1) => {
    const bild = bildVon('pa1', p), q: Einzel = { N: p.n, n: p.bo ? 'Bohrung' : 'Welle', welle: !p.bo, ab: [p.un, p.ob], dez: 2, ein: 'mm' };
    const o = p.bo ? 'ES' : 'es', u = p.bo ? 'EI' : 'ei', Go = fx(p.n + p.ob, 2), Gu = fx(p.n + p.un, 2), T = fx(p.ob - p.un, 2);
    return E([
      [gegGes(`${q.n} ${l(`⌀${p.n}`)}, oberes Abmass ${l(vz(p.ob, 2))}, unteres Abmass ${l(vz(p.un, 2))}`, 'Höchstmass, Mindestmass, Masstoleranz T'), bild],
      [`Zeichne zuerst die Nulllinie. Sie steht für die Zahl ohne Abmasse: ${l(`N = ${p.n}`)}. Darüber sind Abmasse positiv, darunter negativ.`, einzel(q, 0)],
      [`Trage beide Abmasse ab der Nulllinie ab. Der obere Wert heisst bei der ${q.n} ${l(o)}, der untere ${l(u)}. Dazwischen liegt das Toleranzfeld. Jedes Teil in diesem Feld ist gut.`, einzel(q, 1)],
      [`a) Das Höchstmass ist die Oberkante des Felds: ${eq(`${plus(p.n, p.ob, 2)} = ${l(`${Go} mm`)}`)}`, mitZeilen(einzel(q, 2), [`${plus(p.n, p.ob, 2)} = ${Go} mm`], { resultat: true })],
      [`b) Das Mindestmass ist die Unterkante. Nimm das Vorzeichen mit: ${eq(`${plus(p.n, p.un, 2)} = ${l(`${Gu} mm`)}`)}`, mitZeilen(einzel(q, 3), [`${plus(p.n, p.un, 2)} = ${Gu} mm`], { resultat: true })],
      [`c) Die Masstoleranz ist die Höhe des Felds, also der Unterschied der Grenzmasse: ${eq(`${m('T')} = ${Go} − ${Gu} = ${m(`${T} mm`)}`)}`, mitZeilen(einzel(q, 4), [`T = ${Go} − ${Gu} = ${T} mm`], { resultat: true })],
      [`d) ${p.n} ist das Nennmass. Es gibt nur die Lage der Nulllinie an. Gemessen wird es nicht, das wäre das Istmass.`, hebe(einzel(q, 4), `N = ${p.n}`)],
      [`Kontrolle nur mit den Abmassen: ${minus(p.ob, p.un, 2)} = ${T} mm. Das ist wieder T. Eine Toleranz ist immer positiv.`, mitZeilen(einzel(q, 4), [`${o} − ${u} = ${minus(p.ob, p.un, 2)} = ${T} mm`])],
    ]);
  },

  pa2: (p: { nr: number[] }) => {
    const NAMEN = ['ES', 'EI', 'es', 'ei'];
    const LANG = ['oberes Abmass der Bohrung', 'unteres Abmass der Bohrung', 'oberes Abmass der Welle', 'unteres Abmass der Welle'];
    const ORT = ['an der Oberkante des Felds «Bohrung»', 'an der Unterkante des Felds «Bohrung»', 'an der Oberkante des Felds «Welle»', 'an der Unterkante des Felds «Welle»'];
    const roh = bildVon('pa2', p), nr = (i: number) => String(p.nr[i] + 1);
    const bis = (n: number): Bild => tausche(roh, ...p.nr.map((x, j) => [x, j] as const).filter(([x]) => x < n).map(([x, j]) => [String(x + 1), NAMEN[j]] as [string, string]));
    const pf = (n: number): [string, Bild] => {
      const j = p.nr.indexOf(n);
      return [`${'abc'[n]}) Pfeil ${n + 1} startet an der Nulllinie und endet ${ORT[j]}. Also ist es ${l(NAMEN[j])}, ${LANG[j]}.`, hebe(bis(n + 1), NAMEN[j])];
    };
    const spiel = dazu(bis(4), (s) => {
      s.append(el('rect', { x: 230, y: 117, width: 180, height: 104, fill: C.M, 'fill-opacity': 0.14 }));
      txt(s, 320, 176, 'immer Spiel', { 'font-size': 21, 'text-anchor': 'middle', fill: C.M, 'font-weight': 700 });
    });
    return E([
      ['Zwei Fragen lösen jeden Pfeil. Gehört das Feld zur Bohrung oder zur Welle? Endet der Pfeil an der Ober- oder Unterkante?', roh],
      [`Merkregel: <b>Gross</b> geschrieben = Bohrung. <b>Klein</b> geschrieben = Welle. <b>S</b> oder s = oben, <b>I</b> oder i = unten.`, dazu(roh, (s) => {
        for (const [y, t] of [[148, 'E… (gross)'], [212, 'e… (klein)']] as const) txt(s, 320, y, t, { 'font-size': 20, 'text-anchor': 'middle', fill: C.R, 'font-weight': 700 });
      })],
      pf(0), pf(1), pf(2),
      [`Der letzte Pfeil (${nr(p.nr.indexOf(3))}) ist ${l(NAMEN[p.nr.indexOf(3)])}. d) Die Masstoleranz ist die Höhe eines Felds. Bei der Bohrung also ${eq('ES − EI')}, bei der Welle es − ei.`, hebe(bis(4), 'ES', 'EI')],
      ['e) Das ganze Bohrungsfeld liegt über dem Wellenfeld. Sogar die kleinste Bohrung ist grösser als die grösste Welle. Es bleibt immer Spiel: Spielpassung.', spiel],
    ]);
  },

  pa3: (p: { n: number; EI: number; ES: number; es: number; ei: number }) => {
    const q = passung({ N: `N = ${p.n}`, bn: 'Bohrung', B: [p.EI, p.ES], wn: 'Welle', W: [p.ei, p.es] });
    const Go = fx(p.n + p.ES / 1000), Gu = fx(p.n + p.ei / 1000), H = p.ES - p.ei, K = p.EI - p.es;
    return E([
      [gegGes(`${l(`N = ${p.n} mm`)}. Bohrung: ES = ${vz(p.ES)} µm, EI = ${vz(p.EI)} µm. Welle: es = ${vz(p.es)} µm, ei = ${vz(p.ei)} µm`, 'Höchstmass Bohrung, Mindestmass Welle, Höchst- und Mindestspiel'), bildVon('pa3', p)],
      [`Zeichne das Bohrungsfeld ab der Nulllinie: von ${vz(p.EI)} bis ${vz(p.ES)} µm. Es liegt oben, denn die Abmasse sind nicht negativ.`, q({ sicht: 1 })],
      [`a) Höchstmass der Bohrung = Oberkante. ${p.ES} µm sind ${fx(p.ES / 1000)} mm. ${eq(`${plus(p.n, p.ES / 1000)} = ${l(`${Go} mm`)}`)}`, mitZeilen(hebe(q({ sicht: 1 }), `ES = ${vz(p.ES)}`), [`${plus(p.n, p.ES / 1000)} = ${Go} mm`], { resultat: true })],
      [`Jetzt das Wellenfeld. Beide Abmasse sind negativ, also liegt es unter der Nulllinie. b) Mindestmass = Unterkante: ${eq(`${plus(p.n, p.ei / 1000)} = ${l(`${Gu} mm`)}`)}`, mitZeilen(hebe(q(), `ei = ${vz(p.ei)}`), [`${plus(p.n, p.ei / 1000)} = ${Gu} mm`], { resultat: true })],
      [`c) Am meisten Luft gibt es bei der grössten Bohrung und der kleinsten Welle. Das ist der Abstand von ES bis ei: ${eq(`${minus(p.ES, p.ei)} = ${m(`${H} µm`)}`)}`, mitZeilen(q({ g: 2 }), [`ES − ei = ${minus(p.ES, p.ei)} = ${H} µm`], { resultat: true })],
      [`d) Am wenigsten Luft gibt es bei der kleinsten Bohrung und der grössten Welle. Das ist der Abstand von EI bis es: ${eq(`${minus(p.EI, p.es)} = ${m(`${K} µm`)}`)}`, mitZeilen(q({ g: 2, k: 2 }), [`EI − es = ${minus(p.EI, p.es)} = ${K} µm`], { resultat: true })],
      [`Kontrolle: Der Unterschied der Spiele muss die Summe beider Toleranzen sein. ${H} − ${K} = ${H - K} µm und ${p.ES - p.EI} + ${p.es - p.ei} = ${H - K} µm. Stimmt.`, q({ g: 2, k: 2 })],
    ]);
  },

  pa4: (p: { n: number; ob: number; un: number }) => {
    const Go = fx(p.n + p.ob, 2), Gu = fx(p.n + p.un, 2);
    const q: Einzel = { N: p.n, n: 'Welle', welle: true, ab: [p.un, p.ob], dez: 2, ein: 'mm' };
    const teil = (o: string, u: string): Bild => () => plan({ N: `N = ${p.n}`, ein: 'mm', felder: [{ n: 'Welle', lo: p.un, hi: p.ob, art: 'W', o, u }] });
    return E([
      [gegGes(`Höchstmass ${l(`${Go} mm`)}, Mindestmass ${l(`${Gu} mm`)}, Nennmass ${l(`${p.n} mm`)}`, 'oberes und unteres Abmass, Eintrag in der Zeichnung'), bildVon('pa4', p)],
      ['Diesmal kennst du die Kanten des Felds und suchst ihren Abstand zur Nulllinie. Genau dieser Abstand ist das Abmass.', teil(`${Go}  (es = ?)`, `${Gu}  (ei = ?)`)],
      [`Umstellen: Aus «Grenzmass = Nennmass + Abmass» wird ${eq('Abmass = Grenzmass − Nennmass')}. Das Vorzeichen kommt dann von selbst.`, hebe(teil(`${Go}  (es = ?)`, `${Gu}  (ei = ?)`), `N = ${p.n}`)],
      [`a) Oberes Abmass: ${eq(`${Go} − ${p.n} = ${l(`${vz(p.ob, 2)} mm`)}`)} Die Oberkante liegt über der Nulllinie, also Plus.`, mitZeilen(teil(`es = ${vz(p.ob, 2)}`, `${Gu}  (ei = ?)`), [`es = ${Go} − ${p.n} = ${vz(p.ob, 2)} mm`], { resultat: true })],
      [`b) Unteres Abmass: ${eq(`${Gu} − ${p.n} = ${l(`${vz(p.un, 2)} mm`)}`)} Die Unterkante liegt unter der Nulllinie, also Minus.`, mitZeilen(einzel(q, 1), [`ei = ${Gu} − ${p.n} = ${vz(p.un, 2)} mm`], { resultat: true })],
      [`c) Schreibe die Abmasse so, wie sie im Bild liegen: das obere Abmass ${vz(p.ob, 2)} oben, das untere ${vz(p.un, 2)} unten.`, () => B.bohrungWelle(null, { n: String(p.n), o: vz(p.ob, 2), u: vz(p.un, 2) }, 'Welle mit richtig eingetragenen Abmassen')],
      [`Kontrolle rückwärts: ${plus(p.n, p.ob, 2)} = ${Go} mm und ${plus(p.n, p.un, 2)} = ${Gu} mm. Das sind wieder die gegebenen Grenzmasse.`, einzel(q, 3)],
    ]);
  },

  pa5: (p: { a: number; b: number; c: number }) => {
    const w = [140, 140, 140], t = bildVon('pa5', p), am = fx(p.a / 1000), bm = z0(p.b / 1000, 3), cu = Math.round(p.c * 1000);
    return E([
      [gegGes(`a) ${vz(p.a)} µm, b) ${vz(p.b)} µm, c) ${fx(p.c)} mm`, 'a) und b) in mm, c) in µm'), t],
      ['1 mm hat 1000 µm. Die Zahl in µm ist also immer die grössere Zahl. Drei Nullen heisst: Das Komma rückt um drei Stellen.', zelle(t, w, [1])],
      [`a) Von µm nach mm wird die Zahl kleiner: durch 1000. Fülle auf drei Stellen auf: ${p.a} wird ${String(p.a).padStart(3, '0')}. ${eq(`${p.a} : 1000 = ${l(`${am} mm`)}`)}`, mitZeilen(zelle(t, w, [2]), [`${p.a} µm : 1000 = ${am} mm`], { resultat: true })],
      [`b) Gleich rechnen, das Minus bleibt stehen: ${eq(`${z0(p.b)} : 1000 = ${l(`${bm} mm`)}`)}`, mitZeilen(zelle(t, w, [2]), [`${p.a} µm = ${am} mm`, `${z0(p.b)} µm : 1000 = ${bm} mm`], { resultat: true })],
      [`c) Von mm nach µm wird die Zahl grösser: mal 1000. Lies einfach die drei Stellen nach dem Komma. ${eq(`${fx(p.c)} · 1000 = ${l(`${cu} µm`)}`)}`, mitZeilen(zelle(t, w, [1]), [`${fx(p.c)} mm · 1000 = ${cu} µm`], { resultat: true })],
      [`Kontrolle: ${am} mm hat drei Stellen nach dem Komma. Die letzte Stelle sind ganze µm: ${p.a}. Üblich sind bei Passungen einige 10 µm, also Hundertstel-mm.`, mitZeilen(t, [`${am} mm · 1000 = ${p.a} µm`])],
    ]);
  },

  pa22: (p: { falsch: number; n: number[] }) => {
    const w = [80, 330], t = bildVon('pa22', p);
    const ab: Paar[] = [[0, 0.1], [-0.2, 0.2], [-0.05, -0.02], [0.1, 0.3]];
    const gut = [`⌀${p.n[0]} +0,1/0`, `${p.n[1]} ±0,2`, `⌀${p.n[2]} −0,02/−0,05`, `${p.n[3]} +0,3/+0,1`];
    const GUT = ['+0,1 ist grösser als 0 und steht oben. Richtig.', '± mit einem einzigen Wert. Richtig.', 'Beide sind negativ. −0,02 liegt höher als −0,05 und steht oben. Richtig.', '+0,3 ist grösser als +0,1 und steht oben. Richtig.'];
    const SCHLECHT = ['Hier steht 0 oben und +0,1 unten. +0,1 ist aber grösser. Falsch.', 'Nach ±0,2 steht noch eine 0. ± gilt schon für oben und unten. Falsch.', 'Hier steht −0,05 oben. −0,05 ist aber kleiner als −0,02. Falsch.', 'Hier steht +0,1 oben und +0,3 unten. +0,3 ist aber grösser. Falsch.'];
    const i = p.falsch, d = i === 2 ? 2 : 1;
    return E([
      ['Prüfe Zeile für Zeile. Die Regel: Oben steht das grössere Abmass, unten das kleinere. Sind beide gleich gross, schreibt man ± und nur einen Wert.', t],
      ...[0, 1, 2, 3].map((k): [string, Bild] => [`Nr. ${k + 1}: ${k === i ? SCHLECHT[k] : GUT[k]}`, zelle(t, w, [k + 1])]),
      [`Zeichne den Eintrag Nr. ${i + 1} an der Nulllinie. Was im Bild oben liegt, gehört auch im Eintrag nach oben.`, () => plan({ N: `N = ${p.n[i]}`, ein: 'mm', felder: [{ n: `Nr. ${i + 1}`, lo: ab[i][0], hi: ab[i][1], art: 'W', o: `oben: ${vz(ab[i][1], d)}`, u: `unten: ${vz(ab[i][0], d)}` }] })],
      [`a) Nr. ${i + 1} ist falsch. Richtig heisst es: ${l(gut[i])}. b) Regel: Das grössere Abmass steht oben. «Das positive steht oben» genügt nicht, denn beide können negativ sein.`, () => B.tabelle('Vier Masse, richtig eingetragen', [['Nr.', 'Eintrag in der Zeichnung'], ...gut.map((g, k) => [String(k + 1), g])], w, i + 1)],
    ]);
  },

  pa23: (p: { n: number; es: number; T: number }) => {
    const ei = p.es - p.T, a = p.es / 1000, b = ei / 1000, Go = fx(p.n + a, 2), Gu = fx(p.n + b, 2);
    const q: Einzel = { N: p.n, n: 'Welle', welle: true, ab: [b, a], dez: 2, ein: 'mm' };
    const oW = 'G<sub>oW</sub>', uW = 'G<sub>uW</sub>';
    const mitG = (o: string, u: string, T?: string): Bild => () => plan({ N: `N = ${p.n}`, ein: 'mm', felder: [{ n: 'Welle', lo: b, hi: a, art: 'W', o, u }], T });
    return E([
      [gegGes(`${l(`N = ${p.n} mm`)}, es = ${vz(p.es)} µm, ei = ${vz(ei)} µm`, `Höchstmass ${oW}, Mindestmass ${uW}, Toleranz T<sub>W</sub>`), bildVon('pa23', p)],
      [`Übersetze die Formelzeichen: G = Grenzmass, o = oben, u = unten, W = Welle, B = Bohrung. ${oW} ist also die Oberkante des Wellenfelds.`, mitG('G_oW', 'G_uW')],
      [`Einheiten anpassen: ${z0(p.es)} µm : 1000 = ${z0(a, 2)} mm und ${z0(ei)} µm : 1000 = ${z0(b, 2)} mm. Beide sind negativ. Das Feld liegt ganz unter der Nulllinie.`, einzel(q, 1)],
      [`a) ${eq(`${oW} = ${plus(p.n, a, 2)} = ${l(`${Go} mm`)}`)}`, mitZeilen(mitG(`G_oW = ${Go}`, 'G_uW'), [`G_oW = ${plus(p.n, a, 2)} = ${Go} mm`], { resultat: true })],
      [`b) ${eq(`${uW} = ${plus(p.n, b, 2)} = ${l(`${Gu} mm`)}`)}`, mitZeilen(mitG(`G_oW = ${Go}`, `G_uW = ${Gu}`), [`G_uW = ${plus(p.n, b, 2)} = ${Gu} mm`], { resultat: true })],
      [`c) Die Toleranz ist die Höhe des Felds. Minus mal Minus gibt Plus: ${eq(`T<sub>W</sub> = ${minus(a, b, 2)} = ${m(`${fx(p.T / 1000, 2)} mm`)}`)}`, mitZeilen(mitG(`G_oW = ${Go}`, `G_uW = ${Gu}`, `T_W = ${fx(p.T / 1000, 2)} mm`), [`T_W = ${minus(a, b, 2)} = ${fx(p.T / 1000, 2)} mm`], { resultat: true })],
      [`d) G<sub>uB</sub>: G = Grenzmass, u = unten, B = Bohrung. Das ist das Mindestmass der Bohrung. Das untere Abmass der Bohrung heisst dagegen EI.`, () => plan({ N: `N = ${p.n}`, ein: 'mm', felder: [{ n: 'Bohrung', lo: 0, hi: p.T / 1000, art: 'B', o: 'G_oB', u: 'G_uB: Mindestmass' }] })],
      [`Kontrolle: ${Go} − ${Gu} = ${fx(p.T / 1000, 2)} mm. Das ist wieder T<sub>W</sub>. Beide Grenzmasse sind kleiner als ${p.n}, passend zu den negativen Abmassen.`, einzel(q, 4)],
    ]);
  },

  pa6: (p: { f: Fall[] }) => {
    const w = [70, 300, 130], t = bildVon('pa6', p);
    const q = (x: Fall): Einzel => ({ N: x.n, n: x.welle ? 'Welle' : 'Bohrung', welle: x.welle, ab: [x.un, x.ob], dez: 2, ein: 'mm' });
    const urteil = (x: Fall, i: number): [string, Bild] => {
      const hi = fx(x.n + x.ob, 2), lo = fx(x.n + x.un, 2), ist = fx(x.ist, 2);
      const g = x.st === 'gut' ? 'Es liegt dazwischen: gut.'
        : x.st === 'Nacharbeit' ? (x.welle ? 'Die Welle ist zu dick. Man kann noch abdrehen: Nacharbeit.' : 'Die Bohrung ist zu klein. Man kann noch aufbohren: Nacharbeit.')
          : (x.welle ? 'Die Welle ist zu dünn. Material fehlt: Ausschuss.' : 'Die Bohrung ist zu gross. Material fehlt: Ausschuss.');
      return [`${'acde'[i]}) Nr. ${i + 1}: Erlaubt sind ${lo} bis ${hi} mm. Das Istmass ist ${f(ist)}. ${g}`, mitZeilen(einzel(q(x), 3, [{ v: x.ist - x.n, t: `Istmass ${ist}` }]), [`${lo} … ${hi}, Istmass ${ist}: ${x.st}`], { resultat: true })];
    };
    const x = p.f[0], grenze = x.welle ? x.n + x.ob : x.n + x.un, weg = Math.abs(x.ist - grenze);
    return E([
      [gegGes('vier Masse mit Abmassen und ihr gemessenes Istmass', 'gut, Nacharbeit oder Ausschuss?'), t],
      ['Merke dir nur eine Frage: Ist noch Material da? <b>Welle zu dick</b> oder <b>Bohrung zu klein</b>: ja, also Nacharbeit. Im anderen Fall fehlt Material: Ausschuss.', zelle(t, w, [1])],
      [`Nr. 1: Rechne zuerst die Grenzmasse. ${eq(`${plus(x.n, x.ob, 2)} = ${l(fx(x.n + x.ob, 2))}`)} und ${eq(`${plus(x.n, x.un, 2)} = ${l(fx(x.n + x.un, 2))}`)}`, einzel(q(x), 3)],
      urteil(x, 0),
      [`b) Es fehlt nur der Weg vom Istmass bis zur nächsten Grenze: ${eq(x.welle ? `${fx(x.ist, 2)} − ${fx(grenze, 2)} = ${m(`${fx(weg, 2)} mm`)}` : `${fx(grenze, 2)} − ${fx(x.ist, 2)} = ${m(`${fx(weg, 2)} mm`)}`)} am Durchmesser ${x.welle ? 'abnehmen' : 'aufbohren'}.`,
        mitZeilen(einzel(q(x), 3, [{ v: x.ist - x.n, t: `Istmass ${fx(x.ist, 2)}` }]), [`mindestens ${fx(weg, 2)} mm ${x.welle ? 'abnehmen' : 'aufbohren'}`], { resultat: true })],
      urteil(p.f[1], 1), urteil(p.f[2], 2), urteil(p.f[3], 3),
      [`Kontrolle zu b): ${fx(x.ist, 2)} ${x.welle ? '−' : '+'} ${fx(weg, 2)} = ${fx(grenze, 2)} mm. Das ist genau die Grenze, also gerade gut. Darum steht in der Frage «mindestens».`, zelle(t, w, [1])],
    ]);
  },

  pa7: (p: { n: number; T: number }) => {
    const Go = fx(p.n + p.T / 1000), q: Einzel = { N: p.n, n: 'H7', welle: false, ab: [0, p.T] }, falsch = bildVon('pa7', p);
    return E([
      [gegGes(`Bohrung ${l(`⌀${p.n} H7`)}, EI = 0, ES = ${vz(p.T)} µm`, 'Fehler des Kollegen, Mass der Gutseite und der Ausschussseite'), falsch],
      ['Überlege zuerst, was die Lehre tun soll. Die Gutseite muss in <b>jede</b> gute Bohrung gehen. Die Ausschussseite darf in <b>keine</b> gute Bohrung gehen.', ring(falsch, 145, 105, 88, 40)],
      [`Zeichne das Toleranzfeld. Die kleinste gute Bohrung hat ${l(`${p.n},000`)}, die grösste ${l(Go)}.`, einzel(q, 3)],
      [`a) Der Kollege gibt der Gutseite ${Go}. Dieser Dorn geht in keine kleinere gute Bohrung hinein. Er hat Gut- und Ausschussseite vertauscht.`, dazu(falsch, (s) => { for (const x of [145, 460]) s.append(el('path', { d: `M${x - 60},178 L${x + 60},158`, stroke: '#d32f2f', 'stroke-width': 4 })); })],
      [`b) Gutseite = Mindestmass der Bohrung: ${eq(`${p.n} + 0 = ${l(`${p.n},000 mm`)}`)}`, mitZeilen(() => B.lehrdorn(`Gut: ${p.n},000`, 'Ausschuss: ?'), [`Gutseite = ${p.n} + 0 = ${p.n},000 mm`], { resultat: true })],
      [`c) Ausschussseite = Höchstmass der Bohrung: ${eq(`${plus(p.n, p.T / 1000)} = ${l(`${Go} mm`)}`)}`, mitZeilen(() => B.lehrdorn(`Gut: ${p.n},000`, `Ausschuss: ${Go}`), [`${plus(p.n, p.T / 1000)} = ${Go} mm`], { resultat: true })],
      ['d) Bei der Welle ist es umgekehrt. Die Rachenlehre muss auch über die dickste gute Welle gehen. Ihre Gutseite hat darum das Höchstmass der Welle.', () => B.rachenlehre('Gut: Höchstmass', 'Ausschuss: Mindestm.')],
      [`Kontrolle mit einer guten Bohrung von ${fx(p.n + Math.round(p.T / 2) / 1000)} mm: Der Dorn ${p.n},000 geht hinein, der Dorn ${Go} nicht. So soll es sein.`, einzel(q, 3, [{ v: Math.round(p.T / 2), t: `Beispiel ${fx(p.n + Math.round(p.T / 2) / 1000)}` }])],
    ]);
  },

  pa35: (p: { n: number; kl: string }) => {
    const ab = isoAb(p.n, p.kl), Go = fx(p.n + ab[1] / 1000), Gu = fx(p.n + ab[0] / 1000), q: Einzel = { N: p.n, n: p.kl, welle: true, ab };
    const lehre = (a: string, b: string): Bild => () => B.rachenlehre(a, b);
    const welle = (b: Bild, wo: number[]): Bild => dazu(b, (s) => wo.forEach((x) => s.append(el('circle', { cx: x, cy: 115, r: 26, fill: B.FELD_W, stroke: C.INK, 'stroke-width': 2.4 }))));
    return E([
      [gegGes(`Welle ${l(`⌀${p.n} ${p.kl}`)}, es = ${vz(ab[1])} µm, ei = ${vz(ab[0])} µm`, 'Mass der Gut- und der Ausschussseite'), lehre('Gutseite', 'Ausschussseite')],
      ['Die Lehre umfasst die Welle von aussen. Die Gutseite muss über <b>jede</b> gute Welle gehen, auch über die dickste. Die Ausschussseite darf über keine gute Welle gleiten.', ring(lehre('Gutseite', 'Ausschussseite'), 120, 115, 40, 50)],
      [`Zeichne das Toleranzfeld der Welle. Die dickste gute Welle ist die Oberkante, die dünnste die Unterkante.`, einzel(q, 1)],
      [`a) Gutseite = Höchstmass. ${z0(ab[1])} µm sind ${z0(ab[1] / 1000, 3)} mm: ${eq(`${plus(p.n, ab[1] / 1000)} = ${l(`${Go} mm`)}`)}`, mitZeilen(einzel(q, 2), [`${plus(p.n, ab[1] / 1000)} = ${Go} mm`], { resultat: true })],
      [`b) Ausschussseite = Mindestmass: ${eq(`${plus(p.n, ab[0] / 1000)} = ${l(`${Gu} mm`)}`)}`, mitZeilen(lehre(`Gut: ${Go}`, `Ausschuss: ${Gu}`), [`${plus(p.n, ab[0] / 1000)} = ${Gu} mm`], { resultat: true })],
      [`c) Gleitet auch die enge Ausschussseite darüber, ist die Welle dünner als ${Gu} mm. Abdrehen hilft nicht mehr: Ausschuss, die Welle ist zu klein.`, welle(lehre(`Gut: ${Go}`, `Ausschuss: ${Gu}`), [120, 480])],
      ['d) Die Lehre sagt nur «geht» oder «geht nicht». Das genaue Istmass zeigt sie nicht. Dafür brauchst du zum Beispiel eine Messschraube.', einzel(q, 3)],
      [`Kontrolle: Gutseite − Ausschussseite = ${Go} − ${Gu} = ${fx((ab[1] - ab[0]) / 1000)} mm. Das ist die Toleranz ${ab[1] - ab[0]} µm. Die Gutseite ist bei der Welle immer das weitere Maul.`, einzel(q, 4)],
    ]);
  },

  pa31: (p: { n: number; x: number }) => {
    const T = isoAb(p.n, 'H7')[1], ist = fx(p.n + p.x / 1000), Go = fx(p.n + T / 1000);
    const q = passung({ N: `N = ${p.n}`, bn: 'H7', B: [0, T], wn: '', W: [p.x, p.x], wl: [`Welle +${p.x}`, ''] });
    return E([
      [gegGes(`Bohrung ${l(`⌀${p.n} H7`)}: ES = ${vz(T)} µm, EI = 0. Welle gemessen: ${l(`${ist} mm`)}`, 'Höchstmass der Bohrung, grösstes und kleinstes Übermass'), bildVon('pa31', p)],
      [`Die Bohrung kann überall im Feld liegen, von 0 bis ${vz(T)} µm. a) Höchstmass: ${eq(`${plus(p.n, T / 1000)} = ${l(`${Go} mm`)}`)}`, mitZeilen(q({ sicht: 1 }), [`G_oB = ${plus(p.n, T / 1000)} = ${Go} mm`], { resultat: true })],
      [`Die Welle ist schon gemessen. Darum hat sie kein Feld, sondern nur <b>eine</b> Linie: ${ist} − ${p.n} = ${vz(p.x / 1000, 3)} mm, also ${vz(p.x)} µm.`, q()],
      [`b) Am strengsten sitzt es bei der <b>kleinsten</b> Bohrung. Bohrung minus Welle: ${eq(`${p.n},000 − ${ist} = ${z0(-p.x / 1000, 3)} mm = ${f(`−${p.x} µm`)}`)}`, mitZeilen(q({ k: 2 }), [`${p.n},000 − ${ist} = −${fx(p.x / 1000)} mm`, `Höchstübermass = −${p.x} µm`], { resultat: true })],
      [`c) Am wenigsten streng sitzt es bei der <b>grössten</b> Bohrung: ${eq(`${Go} − ${ist} = ${z0((T - p.x) / 1000, 3)} mm = ${f(`−${p.x - T} µm`)}`)}`, mitZeilen(q({ g: 2, k: 2 }), [`${Go} − ${ist} = −${fx((p.x - T) / 1000)} mm`, `Mindestübermass = −${p.x - T} µm`], { resultat: true })],
      ['Warum negativ? Man rechnet immer Bohrung minus Welle. Ist die Welle grösser, kommt Minus heraus. Minus bedeutet Übermass.', q({ g: 1, k: 1 })],
      [`d) Ja, es gibt sicher Übermass. Die Linie der Welle liegt über dem ganzen Bohrungsfeld. Auch die grösste Bohrung ${Go} ist kleiner als die Welle ${ist}.`, q({ g: 2, k: 2 })],
      [`Kontrolle: Der Unterschied der beiden Werte ist die Toleranz der Bohrung: ${p.x} − ${p.x - T} = ${T} µm. Stimmt mit ES überein.`, mitZeilen(q({ g: 2, k: 2 }), [`${p.x} − ${p.x - T} = ${T} µm = T_B`])],
    ]);
  },

  pa8: (p: unknown) => {
    const [, ns, b, it] = textVon('pa8', p).match(/⌀(\d+) ([A-Za-z])(\d)/)!, n = Number(ns), bild = bildVon('pa8', p), gross = b === b.toUpperCase();
    const ab = isoAb(n, b + it), q: Einzel = { N: n, n: b + it, welle: !gross, ab };
    const lage = ab[0] >= 0 ? (ab[0] === 0 ? 'direkt auf der Nulllinie' : 'über der Nulllinie') : ab[1] === 0 ? 'direkt unter der Nulllinie' : 'unter der Nulllinie';
    const zwei = (): SVGSVGElement => plan({ N: `N = ${n}`, felder: ['6', String(gross ? 8 : 7)].map((g) => { const T = isoAb(n, gross ? `H${g}` : g === '6' ? 'g6' : 'f7'), h = T[1] - T[0]; return { n: `IT${g}`, lo: 0, hi: h, art: gross ? 'B' as const : 'W' as const, o: `${h} µm`, u: '' }; }) });
    return E([
      [`Zerlege die Angabe ⌀${n} ${b}${it} in drei Teile. Frage bei jedem Teil: Sagt er etwas über das Mass, die <b>Lage</b> oder die <b>Grösse</b> des Felds?`, bild],
      [`Teil 1 ist das Nennmass ${l(String(n))}. Es legt nur die Nulllinie fest.`, () => plan({ N: `N = ${n}`, felder: [{ n: '', lo: Math.min(ab[0], 0), hi: Math.max(ab[1], 0), art: 'B' }], sicht: 0 })],
      [`a) Teil 2 ist der Buchstabe ${b}. Er bestimmt die Lage: Das Feld ${b} liegt ${lage}. Über die Grösse sagt er nichts.`, einzel(q, 1)],
      [`b) «${b}» ist ein ${gross ? 'Grossbuchstabe' : 'Kleinbuchstabe'}. ${gross ? 'Gross = Innenmass, zum Beispiel eine Bohrung.' : 'Klein = Aussenmass, zum Beispiel eine Welle.'}`, hebe(bild, b)],
      [`c) Teil 3 ist die Zahl ${it}, der Toleranzgrad IT${it}. Er bestimmt die Höhe des Felds. Hier sind das ${m(`${ab[1] - ab[0]} µm`)}.`, () => plan({ N: `N = ${n}`, felder: [{ n: b + it, lo: ab[0], hi: ab[1], art: gross ? 'B' : 'W' }], T: `T = ${ab[1] - ab[0]} µm` })],
      ['Vergleiche zwei Grade beim gleichen Nennmass: Die grössere Zahl gibt das höhere Feld. Grössere Zahl heisst also grössere Toleranz, nicht feinere.', zwei],
    ]);
  },

  pa9: (p: { n1: number; h: string; n2: number; w: string; n3: number; k: string }) => {
    const w = [170, 130, 130], t = bildVon('pa9', p), h = isoAb(p.n1, p.h), we = isoAb(p.n2, p.w), k = isoAb(p.n3, p.k);
    const kB = p.k[0] === p.k[0].toUpperCase(), Go = fx(p.n1 + h[1] / 1000), Gu = fx(p.n2 + we[0] / 1000), T = k[1] - k[0];
    const qh: Einzel = { N: p.n1, n: p.h, welle: false, ab: h }, qw: Einzel = { N: p.n2, n: p.w, welle: true, ab: we }, qk: Einzel = { N: p.n3, n: p.k, welle: !kB, ab: k };
    return E([
      [gegGes(`${l(`⌀${p.n1} ${p.h}`)}, ${l(`⌀${p.n2} ${p.w}`)}, ${l(`⌀${p.n3} ${p.k}`)}, Abmasse aus der Tabelle in µm`, 'Höchstmass, Mindestmass, Masstoleranz'), t],
      [`a) Gefragt ist das Höchstmass. Also brauchst du in der Zeile ⌀${p.n1} ${p.h} das <b>obere</b> Abmass: ${vz(h[1])} µm.`, zelle(t, w, [1, 1])],
      [`${h[1]} µm : 1000 = ${fx(h[1] / 1000)} mm. ${eq(`${plus(p.n1, h[1] / 1000)} = ${l(`${Go} mm`)}`)}`, mitZeilen(einzel(qh, 2), [`${plus(p.n1, h[1] / 1000)} = ${Go} mm`], { resultat: true })],
      [`b) Für das Mindestmass zählt das <b>untere</b> Abmass: ${vz(we[0])} µm.${we[0] > 0 ? ' Es ist positiv. Die Welle ist also immer grösser als das Nennmass.' : ' Es ist negativ. Die Welle darf kleiner als das Nennmass sein.'}`, zelle(t, w, [2, 2])],
      [`${eq(`${plus(p.n2, we[0] / 1000)} = ${l(`${Gu} mm`)}`)}`, mitZeilen(einzel(qw, 3), [`${plus(p.n2, we[0] / 1000)} = ${Gu} mm`], { resultat: true })],
      [`c) Die Toleranz ist die Höhe des Felds. Das Nennmass brauchst du dafür nicht: ${eq(`${minus(k[1], k[0])} = ${m(`${T} µm`)}`)}`, mitZeilen(einzel(qk, 4), [`T = ${minus(k[1], k[0])} = ${T} µm`], { resultat: true })],
      [`Kontrolle: Zähle vom unteren Abmass die Toleranz nach oben. ${z0(k[0])} + ${T} = ${z0(k[1])} µm. Das ist wieder das obere Abmass.`, zelle(t, w, [3, 1], [3, 2])],
    ]);
  },

  pa10: (p: { z: number; n: number }) => {
    const w = [210, 90, 90, 90], t = bildVon('pa10', p), r = IT[p.z], g = IT[p.z + 1], r1 = p.z + 1;
    const zwei = (a: [string, number], b: [string, number], N = `N = ${p.n}`): Bild => () => plan({ N, felder: [a, b].map(([n, T]) => ({ n, lo: 0, hi: T, art: 'B' as const, o: `${T} µm`, u: '' })) });
    return E([
      [gegGes(`Bohrung ${l(`⌀${p.n} H7`)}`, 'Toleranz bei H7 und bei H8, Folgen von H6 und von einem grösseren Nennmass'), t],
      [`Suche zuerst die Zeile. ${p.n} mm liegt im Bereich ${r[0]} mm. «Bis» heisst: Der obere Wert gehört noch dazu.`, zelle(t, w, [r1])],
      [`a) Der Grad 7 führt in die Spalte IT7. Dort steht ${m(`${r[2]} µm`)}.`, mitZeilen(zelle(t, w, [r1, 2]), [`⌀${p.n} H7: T = ${r[2]} µm`], { resultat: true })],
      [`b) H8 heisst: gleiche Zeile, eine Spalte weiter. Dort steht ${m(`${r[3]} µm`)}. H beginnt in beiden Fällen an der Nulllinie. Nur das Feld wird höher.`, mitZeilen(zwei(['H7', r[2]], ['H8', r[3]]), [`⌀${p.n} H8: T = ${r[3]} µm`], { resultat: true })],
      [`c) H6 hat nur ${r[1]} µm. Das Feld ist enger. Man braucht genauere Maschinen und prüft mehr. Also kleinere Toleranz und teurere Fertigung.`, zwei(['H6', r[1]], ['H7', r[2]])],
      [`d) Bleibt der Grad 7 und das Nennmass wird grösser, gehst du in der Spalte nach unten: ${r[2]} wird ${g[2]} µm. Die Toleranz wird grösser.`, zelle(t, w, [r1, 2], [r1 + 1, 2])],
      [`Kontrolle: In jeder Zeile gilt IT6 kleiner als IT7 kleiner als IT8. Hier ${r[1]}, ${r[2]}, ${r[3]} µm. Die Reihenfolge stimmt.`, zelle(t, w, [r1, 1], [r1, 2], [r1, 3])],
    ]);
  },

  pa32: (p: { n: number; m: number }) => {
    const Z = [[30, 52, 210, 'über 18 bis 30'], [50, 62, 250, 'über 30 bis 50'], [80, 74, 300, 'über 50 bis 80'], [120, 87, 350, 'über 80 bis 120']] as const; // Tabelle aus pa32
    const i = Z.findIndex((x) => p.n <= x[0]), j = Z.findIndex((x) => p.m <= x[0]), T12 = Z[i][2], T9 = Z[j][1];
    const w = [220, 110, 110], t = bildVon('pa32', p), h = T12 / 2, Gu = fx(p.n - h / 1000), ei = fx(T9 / 1000);
    const js: Einzel = { N: p.n, n: 'js12', welle: true, ab: [-h, h] }, h9: Einzel = { N: p.m, n: 'h9', welle: true, ab: [-T9, 0] };
    return E([
      [gegGes(`${l(`⌀${p.n} js12`)} und ${l(`⌀${p.m} h9`)}, Grundtoleranzen aus der Tabelle`, 'Grenzabmass und Mindestmass bei js12, Abmass ei bei h9'), t],
      [`Die Zahl führt zur Spalte, das Nennmass zur Zeile. ⌀${p.n} liegt im Bereich ${Z[i][3]}: IT12 = ${T12} µm = ${fmt(T12 / 1000, 2)} mm.`, zelle(t, w, [i + 1, 2])],
      [`a) js liegt symmetrisch. Die Nulllinie teilt das Feld in zwei gleiche Hälften: ${eq(`${T12} : 2 = ${h} µm = ${l(`±${fx(h / 1000)} mm`)}`)}`, mitZeilen(einzel(js, 1), [`${fmt(T12 / 1000, 2)} mm : 2 = ±${fx(h / 1000)} mm`], { resultat: true })],
      [`b) Mindestmass = Unterkante: ${eq(`${plus(p.n, -h / 1000)} = ${l(`${Gu} mm`)}`)}`, mitZeilen(einzel(js, 3), [`${plus(p.n, -h / 1000)} = ${Gu} mm`], { resultat: true })],
      [`Jetzt h9. ⌀${p.m} liegt im Bereich ${Z[j][3]}: IT9 = ${T9} µm.`, zelle(t, w, [j + 1, 1])],
      [`c) h hängt an der Nulllinie: es = 0. Die ganze Toleranz geht nach unten: ${eq(`ei = 0 − ${ei} = ${l(`−${ei} mm`)}`)}`, mitZeilen(einzel(h9, 1), [`ei = 0 − ${ei} = −${ei} mm`], { resultat: true })],
      [`d) In der Zeichnung steht ${l(`⌀${p.m} 0/−${ei}`)}. Oben das obere Abmass 0, ohne Vorzeichen. Unten −${ei}. Mit ± wäre es js9.`, () => B.bohrungWelle(null, { n: String(p.m), o: '0', u: `−${ei}` }, 'Welle h9 mit Abmassen')],
      [`Kontrolle: Bei js12 geben beide Hälften zusammen wieder ${h} + ${h} = ${T12} µm. Bei h9 gilt 0 − (−${T9}) = ${T9} µm.`, einzel(js, 4)],
    ]);
  },

  pa26: (p: { b: number; g: number }) => {
    const [D1, D2] = ([[18, 30], [30, 50], [50, 80], [80, 120]] as const)[p.b], { D, i } = A.tolFaktor(D1, D2);
    const t = bildVon('pa26', p), w = [110, 90, 110, 90], [r, c, k] = ({ 6: [2, 1, 10], 7: [3, 1, 16], 8: [4, 1, 25], 9: [1, 3, 40] } as Record<number, [number, number, number]>)[p.g];
    const IT0 = k * i, G = Math.round(IT0), wu = fx(Math.cbrt(D)), z = fx(0.001 * D);
    const b = strahl(D1, D2, D, true);
    return E([
      [gegGes(`Bereich ${l(`D<sub>1</sub> = ${D1} mm`)} bis ${l(`D<sub>2</sub> = ${D2} mm`)}, Grad IT${p.g}`, `D, Toleranzfaktor i, Grundtoleranz IT${p.g}`), strahl(D1, D2, D, false)],
      ['Die Tabelle gilt für den ganzen Bereich. Man rechnet darum mit <b>einem</b> Durchmesser D, der dazwischen liegt: dem geometrischen Mittel.', b],
      [`a) ${eq(`${l('D')} = √(${D1} · ${D2}) = √${D1 * D2} = ${l(`${fx(D, 2)} mm`)}`)} Gerundet ${fx(D, 1)} mm. Rechne mit ${fx(D, 2)} weiter.`, mitZeilen(b, [`D = √(${D1} · ${D2}) = √${D1 * D2} = ${fx(D, 2)} mm`], { resultat: true })],
      [`b) Zuerst die dritte Wurzel: ∛${fx(D, 2)} = ${wu}. Am Rechner geht auch ${fx(D, 2)} hoch (1 : 3).`, mitZeilen(b, [`∛${fx(D, 2)} = ${wu}`, `0,001 · ${fx(D, 2)} = ${z}`])],
      [`Einsetzen: ${eq(`i = 0,45 · ${wu} + ${z} = ${m(`${fx(i)} µm`)}`)} Auf zwei Stellen: ${fx(i, 2)} µm. D setzt man in mm ein, i kommt in µm heraus.`, mitZeilen(b, [`i = 0,45 · ${wu} + ${z}`, `i = ${fx(i)} µm`], { resultat: true })],
      [`c) k holst du aus der Tabelle: IT${p.g} hat k = ${k}.`, zelle(t, w, [r, c - 1], [r, c])],
      [`${eq(`IT${p.g} = ${k} · ${fx(i)} = ${m(`${fx(IT0, 1)} µm`)}`)} d) Auf ganze µm gerundet: ${m(`${G} µm`)}.`, mitZeilen(() => plan({ N: `N: ${D1}–${D2}`, felder: [{ n: `IT${p.g}`, lo: 0, hi: G, art: 'B', o: '', u: '' }], T: `${G} µm` }), [`IT${p.g} = ${k} · ${fx(i)} = ${fx(IT0, 1)} µm`, `gerundet ${G} µm`], { resultat: true })],
      [`Kontrolle: D muss zwischen ${D1} und ${D2} liegen. ${fx(D, 1)} passt. Es ist etwas kleiner als die gewöhnliche Mitte ${(D1 + D2) / 2}. Das ist beim geometrischen Mittel immer so.`, b],
    ]);
  },
};
