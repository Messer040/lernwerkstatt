// Bild-Erklärung Kegel, «Abwechslung» (kg37–kg40): Wellenende, Messreihe mit Ausreisser, unbekannter Morsekegel, Nabe zu weit aussen.
import { C, el, line, massH, mittellinie } from '../../../core/draw/svg';
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, nurBis, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { tabelle } from '../../zeichnung/passungen/bilder';
import { wort } from '../../zeichnung/bemassung/erklaerung-bilder';
import { MORSE_L1 } from './abwechslung';
import * as A from './bilder-abwechslung';
import * as B from './bilder';
import * as H from './erklaerung-bilder';
import { einstellwinkel, MORSE, MORSE_D1, morseX } from './rechnen';

const res = (b: Bild, ...z: string[]): Bild => mitZeilen(b, z, { resultat: true });
const rd = (x: number) => +x.toFixed(6), g3 = (x: number) => fmt(x, 3);
/** Gleich, wenn die gezeigte Zahl genau stimmt, sonst rund. */
const gl = (x: number, st: number) => (Math.abs(x - Number(x.toFixed(st))) < 1e-9 ? '=' : '≈');

// ---------- kg38 ----------
const XM = [10, 30, 50, 70];
/** Kegel mit vier Messstellen. diff = Zunahme über jedem Stück, rot = falsche Messung, gut = benutzte Messungen, dStirn = ⌀ der Stirnfläche. */
const messKegel = (o: { ist: number[]; diff?: boolean; schlecht?: number[]; rot?: number; gut?: number[]; stirn?: string; neu?: string }): Bild => H.bild(336, 'Kegel mit vier Messstellen', (s) => {
  const x0 = 70, k = 6.6, y = 150, X = (m: number) => x0 + m * k, r = (m: number) => 44 + m * 0.42, xe = X(80);
  s.append(el('polygon', { points: `${x0},${y - r(0)} ${xe},${y - r(80)} ${xe},${y + r(80)} ${x0},${y + r(0)}`, fill: C.STAHL, stroke: C.STAHLRAND, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }));
  mittellinie(s, x0 - 16, y, xe + 16, y);
  XM.forEach((m, i) => {
    const falsch = o.rot === i, f = falsch ? '#d32f2f' : o.gut?.includes(i) ? C.M : C.L;
    line(s, X(m), y - r(m), X(m), y + r(m), { stroke: f, 'stroke-width': falsch || o.gut?.includes(i) ? 4 : 2.2 });
    wort(s, X(m), y - 86, falsch && o.neu ? o.neu : fmt(o.ist[i], 2), { 'text-anchor': 'middle', 'font-size': 20, fill: falsch && o.neu ? C.M : f, 'font-weight': 600 });
    wort(s, X(m), y + 106, String(m), { 'text-anchor': 'middle', 'font-size': 20, fill: C.INK });
    if (o.diff && i) {
      const d = rd(o.ist[i] - o.ist[i - 1]), rot = o.schlecht?.includes(i - 1);
      wort(s, X(m - 10), y - 114, `${d < 0 ? '−' : '+'}${fmt(Math.abs(d), 2)}`, { 'text-anchor': 'middle', 'font-size': 20, fill: rot ? '#d32f2f' : C.M, 'font-weight': 700 });
    }
  });
  wort(s, 12, y - 86, '⌀', { 'font-size': 20, fill: C.INK }); wort(s, 12, y + 106, 's', { 'font-size': 20, fill: C.INK });
  if (o.stirn) { wort(s, x0 - 8, y - 14, o.stirn, { 'text-anchor': 'end', 'font-size': 20, fill: C.L, 'font-weight': 700 }); line(s, x0, y - r(0), x0, y + r(0), { stroke: '#f0b400', 'stroke-width': 6 }); }
  massH(s, X(10), X(30), y + 142, '', y + 114, y + 114); wort(s, X(20), y + 170, 'immer 20 mm', { 'text-anchor': 'middle', 'font-size': 20, fill: C.L });
});

export const ABWECHSLUNG_S: SchrittMap = {
  kg37: (p: { D: number; l1: number; x: number; L: number; M: number; l3: number }) => {
    const ab = rd(p.L / p.x), d = rd(p.D - ab), h = rd((d - p.M) / 2), ges = p.l1 + p.L + p.l3, w = einstellwinkel(1 / p.x), t = 1 / (2 * p.x), ws = fmt(w, 2), z = Number(w.toFixed(2));
    const b = (dd = '⌀ ?', gg = '?'): Bild => () => A.wellenende({ D: `⌀${p.D}`, d: dd, M: `M${p.M}`, C: `1 : ${p.x}`, l1: `${p.l1}`, L: `${p.L}`, l3: `${p.l3}`, ges: gg });
    const T = `⌀${g3(d)}`;
    return E([
      [gegGes(`${l(`D = ${p.D} mm`)}, C = 1 : ${p.x}, ${l(`L = ${p.L} mm`)}, Zylinder ${p.l1} mm, Zapfen M${p.M}, ${p.l3} mm lang`, `${l('d')}, Absatzhöhe, Gesamtlänge, α/2`), b()],
      ['Vergleiche mit deiner Skizze: links der Zylinder, dann der Kegel, dann der Absatz, rechts der Gewindezapfen. Am Übergang und am Absatz steht je eine Kante über den ganzen Durchmesser.', H.feld(b(), [236, 90, 178, 180])],
      [`a) 1 : ${p.x} heisst: Auf ${p.x} mm Länge wird der Durchmesser 1 mm kleiner. Hier sind es ${p.L} mm: ${eq(`${p.L} mm : ${p.x} = ${l(`${g3(ab)} mm`)}`)}. Das gilt schon für den ganzen Durchmesser.`, H.stueck({ L: `L = ${p.L}`, s: `${g3(ab / 2)}`, D: `⌀${p.D}` })],
      [`a) Zieh das vom grossen Durchmesser ab: ${eq(`${l('d')} = ${p.D} − ${g3(ab)} = ${l(`${g3(d)} mm`)}`)}.`, res(hebe(b(T), T), `d = ${p.D} − ${g3(ab)} = ${g3(d)} mm`)],
      [`b) Der Absatz geht von ⌀${g3(d)} auf M${p.M}. Oben und unten ist je die Hälfte: ${eq(`(${g3(d)} − ${p.M}) mm : 2 = ${l(`${g3(h)} mm`)}`)}.`, res(H.ring(b(T), 410, 132, 16, 20), `(${g3(d)} − ${p.M}) mm : 2 = ${g3(h)} mm`)],
      [`c) Zähl die drei Längen zusammen: ${eq(`${p.l1} + ${p.L} + ${p.l3} = ${l(`${ges} mm`)}`)}.`, hebe(b(T, `${ges}`), `${ges}`)],
      [`d) Zeichne das halbe Dreieck am Kegel. Auf ${p.x} mm Länge ändert eine Seite nur 0,5 mm. Das ist gleich viel wie 1 zu ${2 * p.x}: ${eq(`tan(α/2) = 1 : (2 · ${p.x}) ${gl(t, 4)} ${fmt(t, 4)}`)}.`, H.tanDreieck('0,5', `${p.x}`)],
      [`d) Mit der Taste tan⁻¹ wird daraus der Winkel: ${eq(`α/2 ≈ ${ws}°`)}. So stellst du den Oberschlitten ein. Der ganze Kegelwinkel α wäre doppelt so gross.`, res(H.tanDreieck('0,5', `${p.x}`, `${ws}°`), `α/2 ≈ ${ws}°`)],
      [`Kontrolle: Mit dem Winkel zurück zum Durchmesser. ${eq(`2 · ${p.L} mm · tan ${ws}° ≈ ${fmt(2 * p.L * Math.tan((z * Math.PI) / 180), 1)} mm`)}. So viel wird der Kegel dünner, das passt zu a).`, b(T, `${ges}`)],
    ]);
  },

  kg38: (p: { d0: number; x: number; i: number; e: number }) => {
    const soll = XM.map((m) => rd(p.d0 + m / p.x)), ist = soll.map((v, i) => rd(i === p.i ? v + p.e : v)), g = [0, 1, 2, 3].filter((i) => i !== p.i), a = g[0], c = g[2], n = XM[c] - XM[a], dd = rd(soll[c] - soll[a]);
    const z = (x: number) => fmt(x, 2), st = 20 / p.x, D = [0, 1, 2].map((i) => rd(ist[i + 1] - ist[i])), vz = (x: number) => `${x < 0 ? '−' : ''}${z(Math.abs(x))}`, schlecht = [p.i - 1, p.i].filter((i) => i >= 0 && i < 3), rand = p.i === 0 || p.i === 3, mm = Math.abs(XM[p.i] - XM[a]);
    const basis = { ist }, mit = { ist, diff: true, schlecht };
    return E([
      [gegGes('vier Messungen, der Kegel ist überall gleich steil', `falsche Messung, x in C = 1 : x, richtiger ${l('⌀')} dort, ${l('⌀')} der Stirnfläche`), messKegel(basis)],
      [`Die Messstellen liegen immer 20 mm auseinander. Dann muss der Durchmesser jedes Mal gleich viel wachsen. Rechne die drei Zunahmen aus: ${D.map(vz).join(' mm, ')} mm.`, messKegel({ ist, diff: true })],
      [rand
        ? `a) Zwei Zunahmen sind gleich. Nur die ${p.i ? 'letzte' : 'erste'} passt nicht. Die Messungen ${g.map((i) => i + 1).join(', ')} gehören zusammen. Falsch ist <b>Messung ${p.i + 1}</b> am Rand.`
        : `a) Zwei Zunahmen sind verschieden, beide neben Messung ${p.i + 1}. Lass sie weg: Von Messung ${p.i} zu ${p.i + 2} sind es ${z(2 * st)} mm auf 40 mm, also ${z(st)} mm auf 20 mm. Das passt zur dritten Zunahme. Falsch ist <b>Messung ${p.i + 1}</b>.`, messKegel({ ...mit, rot: p.i })],
      [`b) Nimm zwei richtige Messungen, die weit auseinander liegen: Messung ${a + 1} und ${c + 1}. Der Durchmesser wächst um ${eq(`${z(soll[c])} − ${z(soll[a])} = ${l(`${z(dd)} mm`)}`)}, die Länge ist ${eq(`${XM[c]} − ${XM[a]} = ${l(`${n} mm`)}`)}.`, messKegel({ ist, rot: p.i, gut: [a, c] })],
      [`b) Auf wie viel Länge wächst er genau 1 mm? ${eq(`x = ${n} : ${z(dd)} = ${p.x}`)}. Also C = 1 : <b>${p.x}</b>.`, res(messKegel({ ist, rot: p.i, gut: [a, c] }), `x = ${n} : ${z(dd)} = ${p.x}`)],
      [`c) Geh von Messung ${a + 1} zur falschen Stelle. Das sind ${mm} mm ${p.i < a ? 'zum dünnen' : 'zum dicken'} Ende hin: ${eq(`${z(soll[a])} ${p.i < a ? '−' : '+'} ${mm} : ${p.x} = ${l(`${z(soll[p.i])} mm`)}`)}. Gemessen waren ${z(ist[p.i])} mm.`, res(messKegel({ ist, rot: p.i, gut: [a], neu: z(soll[p.i]) }), `${z(soll[a])} ${p.i < a ? '−' : '+'} ${mm} : ${p.x} = ${z(soll[p.i])} mm`)],
      [`d) Die Stirnfläche liegt bei s = 0. Von Messung ${a + 1} geht es ${XM[a]} mm zurück: ${eq(`${z(soll[a])} − ${XM[a]} : ${p.x} = ${l(`${z(p.d0)} mm`)}`)}.`, res(messKegel({ ist: soll, gut: [a], stirn: z(p.d0) }), `${z(soll[a])} − ${XM[a]} : ${p.x} = ${z(p.d0)} mm`)],
      [`Kontrolle mit der Messung, die du noch nicht gebraucht hast: ${eq(`${z(p.d0)} + ${XM[g[1]]} : ${p.x} = ${z(soll[g[1]])} mm`)}. Genau das steht bei Messung ${g[1] + 1}.`, messKegel({ ist: soll, gut: [g[1]], stirn: z(p.d0) })],
    ]);
  },

  kg39: (p: { n: number }) => {
    const d1 = MORSE_D1[p.n], x = morseX(p.n), l1 = MORSE_L1[p.n], d = d1 - l1 / x, dr = Number(d.toFixed(2)), ab = l1 / x, L = fmt(l1, 1), ds = fmt(d, 2);
    const tab = (hl?: number): Bild => () => tabelle('Morsekegel, Form A', [['MK', 'd_1', 'l_1', 'Verjüngung'], ...MORSE.map((m, i) => [`${i}`, g3(MORSE_D1[i]), fmt(MORSE_L1[i], 1), `1 : ${m}`])], [90, 150, 150, 200], hl);
    const kg = (o: { D?: string; L?: string; d?: string; C?: string } = {}): Bild => () => B.kegel({ D: o.D ?? 'd_1', d: o.d ?? '⌀ ?', L: o.L ?? 'l_1', C: o.C ?? '1 : x', titel: 'Kegelschaft' });
    const alle = { D: `d_1 = ${g3(d1)}`, L: `l_1 = ${L}`, C: `1 : ${MORSE[p.n]}` };
    return E([
      [gegGes(`Morsekegel, am dicken Ende gemessen etwa ${l(`${fmt(d1, 1)} mm`)}`, `Grösse MK, x in 1 : x, ${l('l_1')}, ${l('⌀')} am dünnen Ende`), kg({ D: `≈ ${fmt(d1, 1)}` })],
      [`a) Vergleiche deinen Messwert mit der Spalte d_1. Die Werte liegen weit auseinander, darum genügt der Messschieber. Am nächsten liegt ${l(`d_1 = ${g3(d1)} mm`)}. Das ist <b>MK ${p.n}</b>.`, tab(p.n + 1)],
      [`b) und c) Bleib in dieser Zeile. Dort stehen ${l(`l_1 = ${L} mm`)} und die Verjüngung <b>1 : ${MORSE[p.n]}</b>. Jeder Morsekegel hat eine eigene Verjüngung. 1 : 20 gilt nur für metrische Kegel.`, hebe(kg(alle), alle.L, alle.C)],
      [`d) Auf ${MORSE[p.n]} mm Länge wird der Durchmesser 1 mm kleiner. Auf ${L} mm sind es ${eq(`${L} : ${MORSE[p.n]} ≈ ${l(`${g3(ab)} mm`)}`)}. Das gilt für den ganzen Durchmesser, also nicht halbieren.`, H.fehlt(kg(alle))],
      [`d) Zieh das vom dicken Ende ab: ${eq(`${l('d')} = ${g3(d1)} − ${g3(ab)} ≈ ${l(`${ds} mm`)}`)}.`, res(kg({ ...alle, d: `⌀${ds}` }), `d = ${g3(d1)} − ${g3(ab)} ≈ ${ds} mm`)],
      [`Kontrolle rückwärts: ${eq(`(${g3(d1)} − ${ds}) · ${MORSE[p.n]} ≈ ${fmt((d1 - dr) * x, 1)} mm`)}. Das ist fast genau l_1 = ${L} mm. Auch d_3 in der Tabelle liegt ganz nahe bei deinem Wert.`, kg({ ...alle, d: `⌀${ds}` })],
    ]);
  },

  kg40: (p: { x: number; ist: number; soll: number }) => {
    const ds = rd(p.ist - p.soll), dd = ds / p.x, ap = dd / 2, S = fmt(ds, 2), e = 0.1 * p.x, D3 = g3(dd), A4 = fmt(ap, 4);
    const b = (o: { weg?: string; unten?: string } = {}): Bild => () => A.nabeAmBund({ spalt: `Spalt ${fmt(p.ist)} (Soll ${fmt(p.soll)})`, C: `1 : ${p.x}`, weg: o.weg ?? '', unten: o.unten ?? '' });
    return E([
      [gegGes(`C = 1 : ${p.x}, Spalt ${l(`${fmt(p.ist)} mm`)}, verlangt ${l(`${fmt(p.soll)} mm`)}`, `Weg ${l('Δl')} der Nabe, das Teil zum Bearbeiten, ${l('Δd')}, Schnitttiefe, Folge von 0,1 mm zu viel`), nurBis(b(), 'mass')],
      [`a) Es soll noch ein Spalt bleiben. Die Nabe rutscht nur um den Unterschied: ${eq(`${l('Δl')} = ${fmt(p.ist)} − ${fmt(p.soll)} = ${l(`${S} mm`)}`)}.`, res(b({ weg: `${S} mm` }), `Δl = ${fmt(p.ist)} − ${fmt(p.soll)} = ${S} mm`)],
      ['b) Die Nabe klemmt, weil der Kegel dort zu dick ist. Du bearbeitest <b>den Aussenkegel der Welle</b>. Kürzest du die Stirnfläche der Nabe, wird der Spalt grösser. Der Sitz am Kegel bleibt gleich.', H.strich(b({ weg: `${S} mm` }), [170, 106, 500, 145.6], [170, 274, 500, 234.4])],
      [`c) 1 : ${p.x} heisst: Auf ${p.x} mm Länge ändert der Durchmesser 1 mm. Für ${S} mm Weg also: ${eq(`${l('Δd')} = ${S} mm : ${p.x} ${gl(dd, 3)} ${l(`${D3} mm`)}`)}.`, res(H.stueck({ L: `Δl = ${S}`, s: 'Δd : 2', titel: 'Kegelstück auf der Länge Δl' }), `Δd = ${S} mm : ${p.x} ${gl(dd, 3)} ${D3} mm`)],
      [`d) Der Drehmeissel nimmt auf beiden Seiten weg. Pro Seite ist es die Hälfte: ${eq(`${S} mm : ${p.x} : 2 ${gl(ap, 4)} ${l(`${A4} mm`)}`)}.`, res(H.stueck({ L: `Δl = ${S}`, s: `${A4}`, titel: 'Kegelstück auf der Länge Δl' }), `${S} mm : ${p.x} : 2 ${gl(ap, 4)} ${A4} mm`)],
      [`e) Jetzt umgekehrt: Aus dem Durchmesser wird Weg. Also mal ${p.x}: ${eq(`${l('Δl')} = 0,1 mm · ${p.x} = ${l(`${fmt(e)} mm`)}`)}. Ein kleiner Fehler im Durchmesser gibt einen grossen Weg. Darum in kleinen Schritten drehen.`, res(H.stueck({ L: `Δl = ${fmt(e)}`, s: '0,05', titel: 'Kegelstück: 0,1 mm im Durchmesser' }), `Δl = 0,1 mm · ${p.x} = ${fmt(e)} mm`)],
      [`Kontrolle: Gibt Δd wieder den Weg? ${eq(`${D3} mm · ${p.x} ≈ ${fmt(Number(dd.toFixed(3)) * p.x, 2)} mm`)}. Das passt zu a). Warnung: Zum Probieren die Drehmaschine ausschalten und warten, bis sie steht.`, b({ weg: `${S} mm`, unten: `Der Kegel wird im ⌀ um ${D3} mm kleiner` })],
    ]);
  },
};
