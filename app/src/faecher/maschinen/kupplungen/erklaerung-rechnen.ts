// Bild-Erklärung: Kupplungen rechnen (Reibmoment, Brechbolzen, Fliehkraft, Schlupf, Auslegung, Anpresskraft).
import type { SchrittMap } from '../../../core/erklaerung';
import { C, el, line } from '../../../core/draw/svg';
import { E, dazu, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { PUMPE, TURBINE, fliehAussen, fliehInnen, gebrochen } from './erklaerung-selbst';
import { bogen, fluss, merk, pfeil, ring, wort } from './erklaerung-bilder';

const PI = Math.PI;
/** Zwischenwert mit so vielen Stellen, dass die gezeigte Rechnung beim Nachrechnen genau aufgeht. */
export const genug = (x: number, rechne: (x: number) => number, ab = 0): string => {
  const z = fmt(rechne(x));
  for (let d = ab; d < 6; d++) if (fmt(rechne(+x.toFixed(d))) === z) return fmt(x, d);
  return fmt(x, 6);
};
/** «= 109,4 N·m ≈ 109 N·m», nur wenn der genaue Wert mehr Stellen hat. */
const dann = (genau: string, rund: string, einheit: string): string => (genau === rund ? '' : `${genau} ${einheit} ≈ `);
/** Reibflächen der Innenlamellen als magenta Striche (oben und unten). nur1: erst eine Lamelle. */
const reibflaechen = (n: number, nur1 = false): Bild => dazu(() => B.lamellen({ n }), (s) => {
  for (let i = 0; i < (nur1 ? 1 : n); i++) for (const x of [271 + i * 18, 280 + i * 18]) for (const q of [-1, 1]) line(s, x, 185 + q * 58, x, 185 + q * 112, { stroke: C.F, 'stroke-width': 4 });
});
/** Mittlerer Reibradius ab der Achse. */
const radius = (b: Bild, x: number, r: number, t: string, cy = 185): Bild => wort(pfeil(b, 'L', [x, cy, x, cy - r]), x + 12, cy - r - 8, t, C.L, 'start');
/** Radius bei der Lamellenkupplung, angeschrieben auf der Welle. */
const hebel = (b: Bild): Bild => wort(pfeil(b, 'L', [275, 185, 275, 100]), 286, 181, 'r_m', C.L, 'start');
const einscheiben: Bild = () => B.einscheiben();
/** Beide Reibflächen der Kupplungsscheibe. */
const zwei: Bild = dazu(einscheiben, (s) => { for (const x of [232, 254]) for (const q of [-1, 1]) line(s, x, 185 + q * 78, x, 185 + q * 126, { stroke: C.F, 'stroke-width': 4.5 }); });
const bolzen: Bild = () => B.kupplungsbild('brechbolzen');
/** Umfangskräfte am Bolzen. Sie stehen senkrecht zum Blatt: Punkt = zu dir hin, Kreuz = von dir weg. */
const scher: Bild = dazu(ring(bolzen, [320, 80, 18, 16]), (s) => {
  for (const x of [299, 341]) s.append(el('circle', { cx: x, cy: 47, r: 12, fill: '#fff', stroke: C.F, 'stroke-width': 3.4 }));
  s.append(el('circle', { cx: 299, cy: 47, r: 4.5, fill: C.F }));
  for (const q of [-1, 1]) line(s, 333, 47 - q * 8, 349, 47 + q * 8, { stroke: C.F, 'stroke-width': 3.4 });
});
const st: Bild = () => B.stroemung({ nummern: true });

export const RECHNEN: SchrittMap = {
  ku14: (p) => { const z = 2 * p.n, rm = p.d / 2000, FR = p.mu * p.FN, M = FR * rm * z; return E([
    [gegGes(`${p.n} Innenlamellen, ${f(`F_N = ${p.FN} N`)}, µ = ${fmt(p.mu)}, ${l(`d_m = ${p.d} mm`)}`, `a) Anzahl Reibflächen z, b) ${m('M')} in N·m`), () => B.lamellen({ n: p.n })],
    ['a) Nimm eine einzige grüne Lamelle. Links liegt eine blaue an, rechts auch. Sie reibt also auf <b>zwei</b> Seiten (magenta).', reibflaechen(p.n, true)],
    [`Das gilt für jede der ${p.n} grünen Lamellen: ${eq(`z = 2 · ${p.n} = ${z}`)}`, mitZeilen(reibflaechen(p.n), [`z = 2 · ${p.n} = ${z}`], { resultat: true })],
    [`b) Die Kraft ${f('F_N')} geht durch das ganze Paket. Sie presst jede Fläche gleich stark. Pro Fläche entsteht ${eq(`${f('F_R')} = µ · ${f('F_N')} = ${fmt(p.mu)} · ${p.FN} N = ${f(`${fmt(FR)} N`)}`)}`, wort(reibflaechen(p.n), 426, 106, 'F_N', C.F, 'start')],
    [`Die Reibkraft wirkt im Mittel auf dem Radius. Der Hebelarm geht von der Achse bis dorthin: ${eq(`${l('r_m')} = ${l('d_m')} : 2 = ${p.d} mm : 2 = ${l(`${fmt(p.d / 2)} mm`)} = ${l(`${fmt(rm, 3)} m`)}`)}`, hebel(reibflaechen(p.n))],
    [`Einsetzen: ${eq(`${m('M')} = ${fmt(p.mu)} · ${p.FN} N · ${fmt(rm, 3)} m · ${z} = ${m(`${fmt(M)} N·m`)}`)}`, mitZeilen(hebel(reibflaechen(p.n)), [`M = ${fmt(p.mu)} · ${p.FN} N · ${fmt(rm, 3)} m · ${z}`, `M = ${fmt(M)} N·m`], { resultat: true })],
    [`Kontrolle mit einer Fläche: ${eq(`${f(`${fmt(FR)} N`)} · ${l(`${fmt(rm, 3)} m`)} = ${m(`${fmt(FR * rm)} N·m`)}`)} Mal ${z} Flächen gibt ${m(`${fmt(M)} N·m`)}. Das stimmt überein.`, mitZeilen(reibflaechen(p.n, true), [`1 Fläche: ${fmt(FR * rm)} N·m`, `${z} Flächen: ${fmt(M)} N·m`], { resultat: true })],
  ], { falle: 'Nur eine Seite pro Lamelle zählen. Oder den Durchmesser statt den Radius einsetzen: Dann ist das Moment doppelt so gross.' }); },
  ku17: (p) => { const S = (PI * p.d * p.d) / 4, F = p.tau * S, M = (F * p.r) / 1000; return E([
    [gegGes(`1 Bolzen, ${l(`d = ${p.d} mm`)}, τ_aB = ${p.tau} N/mm², ${l(`r = ${p.r} mm`)}`, `a) Kraft ${f('F')} beim Abscheren, b) Moment ${m('M')}`), bolzen],
    ['Blau schiebt den Bolzen zu dir hin (Punkt), Grün hält dagegen (Kreuz). Die Kräfte wirken in Drehrichtung, quer zum Bolzen. Er wird an <b>einer</b> Stelle durchgeschnitten: an der Kerbe.', scher],
    [`a) Zuerst die Fläche, die durchgeschnitten wird. Es ist ein Kreis mit ${l(`d = ${p.d} mm`)}: ${eq(`S = π · (${p.d} mm)² : 4 = ${fmt(S, 2)} mm²`)}`, mitZeilen(ring(bolzen, [320, 80, 18, 16]), [`S = π · ${p.d}² : 4 = ${fmt(S, 2)} mm²`])],
    [`Jeder mm² hält ${p.tau} N aus. Lass die Fläche ungerundet im Rechner: ${eq(`${f('F')} = ${p.tau} N/mm² · π · (${p.d} mm)² : 4 = ${f(`${fmt(F)} N`)}`)}`, mitZeilen(scher, [`F = ${p.tau} · π · ${p.d}² : 4 = ${fmt(F)} N`], { resultat: true })],
    [`b) Der Bolzen sitzt auf dem Radius ${l('r')}. Das ist der Hebelarm der Kraft bis zur Achse. In Metern: ${eq(`${l('r')} = ${p.r} mm = ${l(`${fmt(p.r / 1000, 3)} m`)}`)}`, wort(pfeil(scher, 'L', [420, 165, 420, 86]), 432, 104, `r = ${p.r} mm`, C.L, 'start')],
    [eq(`${m('M')} = ${f('F')} · ${l('r')} = ${fmt(F)} N · ${fmt(p.r / 1000, 3)} m = ${m(`${fmt(M)} N·m`)}`), mitZeilen(gebrochen, [`M = ${fmt(F)} N · ${fmt(p.r / 1000, 3)} m`, `M = ${fmt(M)} N·m`], { resultat: true })],
    [`Kontrolle rückwärts: ${eq(`${m(`${fmt(M)} N·m`)} : ${l(`${fmt(p.r / 1000, 3)} m`)} ≈ ${f(`${fmt((+(M.toFixed(M >= 100 ? 0 : M >= 10 ? 1 : 2)) * 1000) / p.r)} N`)}`)} Das passt zu a), der Rest ist Rundung.`, mitZeilen(gebrochen, ['M : r = F'])],
  ], { falle: 'Den Durchmesser als Hebelarm nehmen. Der Hebelarm geht von der Achse bis zum Bolzen, also r.' }); },
  ku19: (p) => { const mk = p.m / 1000, rm = p.r / 1000, w = Math.sqrt(p.F / (mk * rm)), n = (w * 60) / (2 * PI), wg = +w.toFixed(w >= 100 ? 0 : 1), sw = genug(w, (x) => (x * 60) / (2 * PI), w >= 100 ? 0 : 1); return E([
    [gegGes(`m = ${p.m} g, ${l(`r = ${p.r} mm`)}, Federkraft ${f(`F = ${p.F} N`)}`, `a) Winkelgeschwindigkeit ${v('ω')}, b) Drehzahl ${v('n')}`), () => B.flieh(false, true)],
    [`Zwei Kräfte kämpfen. Die Federn ziehen mit ${f(`${p.F} N`)} nach innen. Diese Kraft bleibt gleich.`, fliehInnen],
    [`Die Fliehkraft ${f('F_z')} drückt nach aussen. Sie wächst mit der Drehzahl. Gesucht ist der Moment, wo beide <b>gleich gross</b> sind: ${eq(`${f('F_z')} = ${f('F')}`)}`, fliehAussen],
    [`Umstellen: ${eq(`m · ${l('r')} · ω² = ${f('F')}`)} Durch m · r teilen, dann die Wurzel ziehen: ${eq(`ω = √(${f('F')} : (m · ${l('r')}))`)}`, mitZeilen(fliehAussen, ['m · r · ω² = F', 'ω = √(F : (m · r))'])],
    [`Einheiten: Die Formel verlangt kg und m. ${eq(`m = ${p.m} g = ${fmt(mk, 3)} kg`)}, ${eq(`${l('r')} = ${p.r} mm = ${l(`${fmt(rm, 3)} m`)}`)}`, wort(pfeil(() => B.flieh(false, true), 'L', [230, 175, 312, 175]), 270, 162, 'r', C.L)],
    [`a) ${eq(`ω = √(${p.F} N : (${fmt(mk, 3)} kg · ${fmt(rm, 3)} m)) = ${dann(sw, fmt(w), '1/s')}${v(`${fmt(w)} 1/s`)}`)}`, mitZeilen(fliehAussen, [`ω = √(${p.F} : (${fmt(mk, 3)} · ${fmt(rm, 3)}))`, `ω = ${fmt(w)} 1/s`], { resultat: true })],
    [`b) Eine Umdrehung ist 2 · π. Mal 60 gibt Umdrehungen pro Minute: ${eq(`${v('n')} = ${sw} 1/s : (2 · π) · 60 = ${v(`${fmt(n)} /min`)}`)}`, mitZeilen(bogen(fliehAussen, 230, 175, 148, -150, -60, 'V'), [`n = ${sw} : (2 · π) · 60`, `n = ${fmt(n)} /min`], { resultat: true })],
    [`Kontrolle: Fliehkraft bei dieser Drehzahl: ${eq(`${fmt(mk, 3)} kg · ${fmt(rm, 3)} m · (${fmt(w)} 1/s)² ≈ ${f(`${fmt(mk * rm * wg * wg)} N`)}`)} Das ist die Federkraft. Schneller als so liegt der Belag an.`, mitZeilen(fliehAussen, [`F_z ≈ ${fmt(mk * rm * wg * wg)} N`, `F = ${p.F} N`])],
  ], { falle: 'g und mm nicht umrechnen. Oder die Wurzel vergessen: Dann hast du ω² statt ω.' }); },
  ku22: (p) => { const s = p.s / 100, n2 = p.n1 * (1 - s), PV = p.P * s; return E([
    [gegGes(`${v(`P_1 = ${p.P} kW`)}, ${v(`n_1 = ${p.n1} /min`)}, Schlupf s = ${p.s} %`, `a) ${v('n_2')} der getriebenen Welle, b) Verlust ${v('P_V')}`), st],
    ['Links treibt der Motor das Pumpenrad (1). Nur Öl verbindet es mit dem Turbinenrad (2). Darum bleibt Rad 2 immer etwas zurück. Das heisst Schlupf.', ring(st, PUMPE, TURBINE)],
    [`Prozent in eine Zahl umwandeln: ${eq(`s = ${p.s} % = ${p.s} : 100 = ${fmt(s, 2)}`)} Es bleiben ${100 - p.s} % der Drehzahl übrig.`, mitZeilen(ring(st, TURBINE), [`s = ${fmt(s, 2)}`, `1 − s = ${fmt(1 - s, 2)}`])],
    [`a) ${eq(`${v('n_2')} = ${p.n1} /min · (1 − ${fmt(s, 2)}) = ${v(`${fmt(n2)} /min`)}`)}`, mitZeilen(ring(st, TURBINE), [`n_2 = ${p.n1} · ${fmt(1 - s, 2)}`, `n_2 = ${fmt(n2)} /min`], { resultat: true })],
    [`b) Das Moment ist auf beiden Seiten gleich. Nur die Drehzahl sinkt um ${p.s} %. Darum sinkt auch die Leistung um ${p.s} %. Dieser Teil wärmt das Öl.`, mitZeilen(st, ['Schlupf: Öl wird warm'])],
    [eq(`${v('P_V')} = ${v('P_1')} · s = ${p.P} kW · ${fmt(s, 2)} = ${v(`${fmt(PV, 2)} kW`)}`), mitZeilen(st, [`P_V = ${p.P} kW · ${fmt(s, 2)}`, `P_V = ${fmt(PV, 2)} kW`], { resultat: true })],
    [`Kontrolle über den Drehzahlunterschied: ${eq(`${p.n1} /min − ${fmt(n2)} /min = ${fmt(p.n1 - +n2.toFixed(0))} /min`)} Geteilt durch ${p.n1} /min gibt rund ${fmt(((p.n1 - +n2.toFixed(0)) / p.n1) * 100, 1)} %. Das ist der Schlupf.`, mitZeilen(st, [`(n_1 − n_2) : n_1 ≈ ${fmt(((p.n1 - +n2.toFixed(0)) / p.n1) * 100, 1)} %`])],
  ], { falle: 'Nur n_1 · s rechnen. Das ist der Unterschied, nicht die Drehzahl der getriebenen Welle.' }); },
  ku23: (p) => { const M = (p.P * 60000) / (2 * PI * p.n), n1 = p.n / 60, MK = M * p.k, sM = genug(M, (x) => x * p.k, M >= 100 ? 0 : M >= 10 ? 1 : 2), sn = genug(n1, (x) => (p.P * 1000) / (2 * PI * x), 2); return E([
    [gegGes(`${v(`P = ${fmt(p.P)} kW`)}, ${v(`n = ${p.n} /min`)}, K = ${fmt(p.k)}`, `a) Motormoment ${m('M')}, b) Moment ${m('M_K')} für die Kupplung`), () => B.kupplungsbild('wulst')],
    [`Leistung ist Moment mal Drehgeschwindigkeit: ${eq(`${v('P')} = ${m('M')} · 2 · π · ${v('n')}`)} Durch 2 · π · n teilen, dann steht M allein.`, weg2],
    [`Einheiten: Leistung in W, Drehzahl pro <b>Sekunde</b>. ${eq(`${v('P')} = ${fmt(p.P * 1000)} W`)}, ${eq(`${v('n')} = ${p.n} /min : 60 = ${v(`${sn} 1/s`)}`)}`, mitZeilen(weg2, [`P = ${fmt(p.P * 1000)} W`, `n = ${sn} 1/s`])],
    [`a) ${eq(`${m('M')} = ${fmt(p.P * 1000)} W : (2 · π · ${sn} 1/s) = ${dann(sM, fmt(M), 'N·m')}${m(`${fmt(M)} N·m`)}`)}`, mitZeilen(weg2, [`M = ${fmt(p.P * 1000)} : (2 · π · ${sn})`, `M = ${fmt(M)} N·m`], { resultat: true })],
    [`b) Das ist nur der Mittelwert. Die Pumpe stösst, kurz ist das Moment höher. Darum rechnet man mit dem Faktor K = ${fmt(p.k)} dazu.`, wort(merk('wulst'), 320, 322, 'muss auch Stösse aushalten', C.M)],
    [eq(`${m('M_K')} = K · ${m('M')} = ${fmt(p.k)} · ${sM} N·m = ${m(`${fmt(MK)} N·m`)}`), mitZeilen(merk('wulst'), [`M_K = ${fmt(p.k)} · ${sM} N·m`, `M_K = ${fmt(MK)} N·m`], { resultat: true })],
    [`Kontrolle: ${eq(`${sM} N·m · 2 · π · ${sn} 1/s ≈ ${fmt((M * 2 * PI * n1) / 1000, 1)} kW`)} Das ist die Motorleistung. Und M_K ist grösser als M, wie es sein muss.`, mitZeilen(weg2, ['M · 2 · π · n = P'])],
  ], { falle: 'Die Drehzahl in /min einsetzen. Dann ist das Moment 60-mal zu klein.' }); },
  ku24: (p) => { const rm = p.d / 2000, MS = p.S * p.M, F = MS / (p.mu * rm * 2); return E([
    [gegGes(`${m(`M = ${p.M} N·m`)}, Sicherheit S = ${fmt(p.S)}, ${l(`d_m = ${p.d} mm`)}, µ = ${fmt(p.mu)}`, `Anpresskraft ${f('F_N')} der Membranfeder`), einscheiben],
    ['Die Scheibe reibt links am Schwungrad und rechts an der Druckplatte (magenta). Das sind zwei Reibflächen: z = 2.', zwei],
    [`Die Kupplung soll mehr halten, als der Motor gibt: ${eq(`S · ${m('M')} = ${fmt(p.S)} · ${p.M} N·m = ${m(`${fmt(MS)} N·m`)}`)}`, mitZeilen(fluss(einscheiben, [[80, 185], [200, 185], [211, 100], [243, 84], [252, 150], [262, 185], [560, 185]]), [`S · M = ${fmt(MS)} N·m`])],
    [`Der Hebelarm der Reibkraft ist der Radius: ${eq(`${l('r_m')} = ${p.d} mm : 2 = ${l(`${fmt(p.d / 2)} mm`)} = ${l(`${fmt(rm, 3)} m`)}`)}`, radius(zwei, 292, 102, 'r_m')],
    [`Umstellen: ${eq(`S · ${m('M')} = µ · ${f('F_N')} · ${l('r_m')} · z`)} Beide Seiten durch µ · r_m · z teilen. Dann steht ${f('F_N')} allein.`, pfeil(zwei, 'F', [350, 72, 284, 72], [350, 298, 284, 298])],
    [eq(`${f('F_N')} = ${fmt(MS)} N·m : (${fmt(p.mu)} · ${fmt(rm, 3)} m · 2) = ${f(`${fmt(F)} N`)}`), mitZeilen(pfeil(zwei, 'F', [350, 72, 284, 72], [350, 298, 284, 298]), [`F_N = ${fmt(MS)} : (${fmt(p.mu)} · ${fmt(rm, 3)} · 2)`, `F_N = ${fmt(F)} N`], { resultat: true })],
    [`Kontrolle: ${eq(`${fmt(p.mu)} · ${fmt(F)} N · ${fmt(rm, 3)} m · 2 ≈ ${m(`${fmt(p.mu * F * rm * 2)} N·m`)}`)} Das ist S · M. Die Kraft ist etwa ${fmt(F / 1000, 1)} kN. Darum braucht das Pedal eine Übersetzung.`, mitZeilen(zwei, [`µ · F_N · r_m · z ≈ ${fmt(p.mu * F * rm * 2)} N·m`])],
  ], { falle: 'Nur eine Reibfläche rechnen oder den Durchmesser einsetzen. Beides ändert das Resultat um den Faktor 2.' }); },
};
function weg2() { return fluss(() => B.kupplungsbild('wulst'), [[100, 165], [225, 165], [225, 130], [290, 110], [290, 92], [268, 62], [320, 46], [372, 62], [350, 92], [350, 110], [415, 130], [415, 165], [540, 165]])(); }
