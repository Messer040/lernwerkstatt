// Bild-Erklärungen zur Karte «Energie wandelt sich um» (Fallhammer, Bremsen, Feder, Pendel). Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, E, gegGes, hebe, mitZeilen as Z, nurBis, tausche } from '../../../core/schritte';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { kraft } from '../../../core/draw/svg';
import { ebene } from '../einfache-maschinen/bilder';
import * as B from './bilder';
import { nurFeder } from './erklaerung-feder';
import { FL, HALO, SH, T, auslauf, darunter, flaeche, puck, saeulen, vergleich, type Saeule } from './erklaerung-bilder';

const g = 9.81;
const rad = (d: number) => (d * Math.PI) / 180;
const kin = (m: number, kmh: number) => (m * (kmh / 3.6) ** 2) / 2;
const G981 = 'g = 9,81 m/s²';
const J = (x: number, d?: number) => `${fmt(x, d)} J`;

export const SCHRITTE_ERHALTUNG: SchrittMap = {
  a5: (p) => {
    const W = p.m * g * p.h, v = Math.sqrt(2 * g * p.h), hz = fmt(p.h, 2), h = `h = ${hz} m`;
    const b = () => B.fall({ h, m: `m = ${p.m} kg`, v: 'v = ?' }), c = tausche(b, ['v = ?', `v = ${fmt(v)} m/s`]);
    const oben: Saeule = { name: 'oben', teile: [{ v: 1, t: `W_p = ${J(W)}`, art: 'p' }] }, unten = (t: string): Saeule => ({ name: 'beim Aufprall', teile: [{ v: 1, t, art: 'k' }] });
    return E([
      [gegGes(`m = ${p.m} kg, ${l(h)}, ohne Reibung, ${G981}`, `a) ${w('W_p')} am Start in J, b) ${w('v')} beim Aufprall in m/s`), nurBis(b, 'bauteil')],
      [`Oben steht der Bär still, aber er liegt hoch. Er hat nur ${w('Lageenergie W_p')}. Sie hängt von Gewicht und Höhe ab.`, hebe(nurBis(b, 'mass'), h)],
      [`a) ${eq(`${w('W_p')} = ${p.m} kg · 9,81 m/s² · ${hz} m = ${w(J(W))}`)}`, Z(darunter(b, SH, saeulen([oben])), [`W_p = ${p.m} kg · 9,81 m/s² · ${hz} m`, `W_p = ${J(W)}`], { resultat: true })],
      [`b) Beim Fallen wird Höhe zu Tempo. Unten ist h = 0, also ist alles ${w('Bewegungsenergie W_k')}. Ohne Reibung geht nichts verloren: Beide Säulen sind gleich hoch.`, darunter(b, SH, saeulen([oben, unten('W_k = W_p')]))],
      [`Gleichsetzen: m · g · h = m · v² : 2. Die Masse steht auf beiden Seiten und kürzt sich. Dann mal 2 und die Wurzel ziehen: ${eq('v = √(2 · g · h)')}`, Z(b, ['m · g · h = m · v² : 2', 'v² = 2 · g · h', 'v = √(2 · g · h)'])],
      [`Einsetzen: ${eq(`${w('v')} = √(2 · 9,81 m/s² · ${hz} m) = ${w(`${fmt(v)} m/s`)}`)}`, Z(c, [`v = √(2 · 9,81 · ${hz})`, `v = ${fmt(v)} m/s`], { resultat: true })],
      [`Kontrolle über die Energie: ${p.m} kg · (${fmt(v)} m/s)² : 2 ≈ ${J((p.m * v * v) / 2)}. Das ist gleich viel wie W_p oben.`, darunter(c, SH, saeulen([oben, unten(`W_k = ${J(W)}`)]))],
    ], { falle: 'Am Schluss die Wurzel vergessen. 2 · g · h ist erst v².' });
  },

  a8: (p) => {
    const v1 = Math.sqrt(2 * g * p.h), v2 = Math.sqrt(4 * g * p.h), h1 = fmt(p.h, 2), h2 = fmt(2 * p.h, 2), W1 = p.m * g * p.h;
    const b = (h: string, v: string) => () => B.fall({ h, m: `m = ${p.m} kg`, v });
    const s1: Saeule = { name: `h = ${h1} m`, teile: [{ v: 0.5, t: J(W1), art: 'p' }] }, s2: Saeule = { name: `2 · h = ${h2} m`, teile: [{ v: 1, t: J(2 * W1), art: 'p' }] };
    return E([
      [gegGes(`m = ${p.m} kg, zuerst ${l(`h = ${h1} m`)}, dann ${l(`2 · h = ${h2} m`)}, ${G981}`, `a) wie ändert sich ${w('v')}? b) ${w('v')} aus ${h2} m`), nurBis(b(`h = ${h1} m`, ''), 'bauteil')],
      [`Doppelte Höhe heisst doppelte Lageenergie: W_p = m · g · h. Das ist noch nicht die Geschwindigkeit.`, darunter(b(`2 · h = ${h2} m`, 'v = ?'), SH, saeulen([s1, s2]))],
      [`Unten ist alles Bewegungsenergie: m · g · h = m · v² : 2. Also ist v² doppelt so gross. Das Tempo selbst ist die Wurzel davon.`, Z(b(`2 · h = ${h2} m`, 'v = ?'), ['v² = 2 · g · h', 'v = √(2 · g · h)'])],
      [`a) √2 ist etwa 1,41. Der Bär ist also nur <b>etwa 1,4-mal so schnell</b>, nicht doppelt so schnell.`, Z(b(`2 · h = ${h2} m`, 'v = ?'), ['doppelte Energie, √2 ≈ 1,41'])],
      [`b) Setze die neue Höhe ein: ${eq(`${w('v')} = √(2 · 9,81 m/s² · ${h2} m) = ${w(`${fmt(v2)} m/s`)}`)}`, Z(b(`2 · h = ${h2} m`, `v = ${fmt(v2)} m/s`), [`v = √(2 · 9,81 · ${h2})`, `v = ${fmt(v2)} m/s`], { resultat: true })],
      [`Kontrolle: Aus ${h1} m wären es ${fmt(v1)} m/s. Mal 1,414 gibt ${fmt(v1 * Math.SQRT2)} m/s. Das passt.`, darunter(b(`2 · h = ${h2} m`, `v = ${fmt(v2)} m/s`), 150, vergleich([{ v: 1 / Math.SQRT2, t: `aus ${h1} m: ${fmt(v1)} m/s` }, { v: 1, t: `aus ${h2} m: ${fmt(v2)} m/s` }]))],
    ], { falle: 'Doppelte Höhe gleich doppeltes Tempo. Verdoppelt wird nur die Energie.' });
  },

  abx5: (p) => {
    const W = (p.m * p.v * p.v) / 2, F = W / p.s, v = `v = ${p.v} m/s`, sm = fmt(p.s / 1000, 3);
    const b = () => B.hammer(p, { v });
    const fl = (Ft: string) => darunter(b, FL, flaeche({ F: Ft, s: `${sm} m`, W: `W_k = ${fmt(W)} N·m` }));
    return E([
      [gegGes(`m = ${p.m} kg, ${w(v)}, Verformungsweg ${l(`s = ${p.s} mm`)}`, `a) ${w('W_k')} in N·m, b) mittlere ${f('Verformungskraft F')} in kN`), nurBis(b, 'bauteil')],
      [`Kurz vor dem Schlag ist der Bär schnell. Seine ganze Energie steckt in der Bewegung. Masse und Tempo stehen im Bild.`, hebe(b, v, `m = ${p.m} kg`)],
      [`a) ${eq(`${w('W_k')} = ${p.m} kg · (${p.v} m/s)² : 2 = ${w(`${fmt(W)} N·m`)}`)}`, Z(b, [`W_k = ${p.m} kg · (${p.v} m/s)² : 2`, `W_k = ${fmt(W)} N·m`], { resultat: true })],
      [`b) Beim Schlag drückt der Bär das Werkstück um ${l(`${p.s} mm`)} zusammen. Danach steht er still. Die ganze Energie ist jetzt Verformungsarbeit: ${eq('F · s = W_k')}`, hebe(b, `Verformungsweg ${p.s} mm`)],
      [`Im Diagramm: Die Fläche ist bekannt, die Breite s auch. Gesucht ist die Höhe. Also teilen: ${eq(`${f('F')} = ${w('W_k')} : ${l('s')}`)}`, fl('F = ?')],
      [`Weg in m einsetzen: ${p.s} mm = ${sm} m. ${eq(`${f('F')} = ${fmt(W)} N·m : ${sm} m = ${fmt(F * 1000)} N = ${f(`${fmt(F)} kN`)}`)}`, Z(fl(`${fmt(F)} kN`), [`F = ${fmt(W)} N·m : ${sm} m`, `F = ${fmt(F)} kN`], { resultat: true })],
      [`Kontrolle: Der Bär wiegt nur rund ${fmt((p.m * g) / 1000)} kN. Die Kraft beim Schlag ist etwa ${fmt((F * 1000) / (p.m * g))}-mal so gross, weil der Weg so kurz ist. Darum kann man so schmieden.`, Z(fl(`${fmt(F)} kN`), [`${fmt(F * 1000)} N · ${sm} m ≈ ${fmt(W)} N·m`])],
    ], { falle: 'mm nicht in m umrechnen, oder am Schluss N statt kN angeben.' });
  },

  ab10: (p) => {
    const W = (p.m * g * p.h) / 1000, W2 = (p.m * g * p.h2) / 1000, WS = W - W2, v = Math.sqrt((2 * g * p.h) / 1000), h = `h = ${p.h} mm`, s2 = `s_2 = ${p.h2} mm`, m = fmt(p.m, 3), hm = fmt(p.h / 1000, 3), h2m = fmt(p.h2 / 1000, 3);
    const b = () => B.pendel(p), N = (x: number) => `${fmt(x)} N·m`;
    const a: Saeule = { name: 'Start', teile: [{ v: 1, t: N(W), art: 'p' }] }, u: Saeule = { name: 'vor der Probe', teile: [{ v: 1, t: N(W), art: 'k' }] };
    const n = (t: string): Saeule => ({ name: 'nach dem Schlag', teile: [{ v: p.h2 / p.h, t: `Rest ${N(W2)}`, art: 'p' }, { v: 1 - p.h2 / p.h, t, art: 'r' }] });
    return E([
      [gegGes(`m = ${m} kg, ${l(h)}, ${l(s2)}, ${G981}`, `a) ${w('W_p')} in N·m, b) ${w('v')} in m/s, c) Schlagarbeit ${w('W')} in N·m`), nurBis(b, 'bauteil')],
      [`Drei Zustände: Rechts oben startet der Hammer. Unten trifft er die Probe. Links schwingt er noch bis ${l(s2)} hoch. Rechne bei jedem Zustand die Energie.`, hebe(b, h, s2)],
      [`a) Am Start hat er nur Lageenergie. Höhe in m: ${p.h} mm = ${hm} m. ${eq(`${w('W_p')} = ${m} kg · 9,81 m/s² · ${hm} m = ${w(N(W))}`)}`, Z(darunter(b, SH, saeulen([a])), [`W_p = ${m} kg · 9,81 m/s² · ${hm} m`, `W_p = ${N(W)}`], { resultat: true })],
      [`b) Unten ist alles in Bewegung umgewandelt, bevor er die Probe trifft. Aus m · g · h = m · v² : 2 kürzt sich die Masse: ${eq('v = √(2 · g · h)')}`, darunter(b, SH, saeulen([a, u]))],
      [`${eq(`${w('v')} = √(2 · 9,81 m/s² · ${hm} m) = ${w(`${fmt(v, 3)} m/s`)}`)}`, Z(darunter(b, SH, saeulen([a, u])), [`v = √(2 · 9,81 · ${hm})`, `v = ${fmt(v, 3)} m/s`], { resultat: true })],
      [`c) Danach kommt er nicht mehr so hoch. Es bleibt nur ein Rest an Lageenergie. Was fehlt, hat die Probe beim Zerschlagen verbraucht.`, darunter(b, SH, saeulen([a, n('Schlag = ?')]))],
      [`Verbraucht = vorher minus nachher: ${eq(`${w('W')} = ${m} kg · 9,81 m/s² · (${hm} − ${h2m}) m = ${w(N(WS))}`)}`, Z(darunter(b, SH, saeulen([a, n(`Schlag ${N(WS)}`)])), [`W = ${m} · 9,81 · (${hm} − ${h2m})`, `W = ${N(WS)}`], { resultat: true })],
      [`Kontrolle: Rest ${N(W2)} + Schlagarbeit ${N(WS)} ≈ ${N(W)}. Zusammen ist es wieder die Energie vom Start.`, darunter(b, SH, saeulen([a, n(`Schlag ${N(WS)}`)]))],
    ], { falle: 'Bei c) nur mit s_2 rechnen. Das ist die Energie, die übrig bleibt, nicht die verbrauchte.' });
  },

  ca2: (p) => {
    const W = (p.m * p.v * p.v) / 2, R = (2 * W * 1000) / (p.s * p.s), F = R * p.s, wagen = `Wagen m = ${p.m} kg, v = ${fmt(p.v)} m/s`;
    const b = (F0: string, W0: string) => () => B.feder({ s: p.s }, { R: wagen, F: 'F_max', Fw: F0, W: W0 });
    const q = b('F_max = ?', 'W_p = W_k');
    const sl = saeulen([{ name: 'vor dem Puffer', teile: [{ v: 1, t: `W_k = ${fmt(W)} N·m`, art: 'k' }] }, { name: 'Feder ganz gedrückt', teile: [{ v: 1, t: `W_p = ${fmt(W)} N·m`, art: 'f' }] }]);
    return E([
      [gegGes(`m = ${p.m} kg, ${w(`v = ${fmt(p.v)} m/s`)}, höchstens ${l(`s = ${p.s} mm`)}`, `a) ${w('W_k')} in N·m, b) R in N/mm, c) ${f('F_max')} in N`), nurFeder(nurBis(b('', ''), 'mass'))],
      [`Der Wagen fährt, prallt auf die Feder und steht am Schluss still. Seine Bewegungsenergie ist dann ganz in der Feder. So kommst du von der Bewegung zur Federrate.`, hebe(q, wagen)],
      [`a) ${eq(`${w('W_k')} = ${p.m} kg · (${fmt(p.v)} m/s)² : 2 = ${w(`${fmt(W)} N·m`)}`)}`, Z(q, [`W_k = ${p.m} kg · (${fmt(p.v)} m/s)² : 2`, `W_k = ${fmt(W)} N·m`], { resultat: true })],
      [`Ohne Verluste sind beide Energien gleich gross: ${eq(`${w('W_k')} = R · s² : 2`)}. Das Dreieck im Diagramm muss also genau ${fmt(W)} N·m fassen.`, darunter(q, SH, sl)],
      [`b) Umstellen: beide Seiten mal 2, dann durch s²: ${eq('R = 2 · W : s²')}. Einheit: s steht in mm, also auch W in N·mm: ${fmt(W)} N·m = ${fmt(W * 1000)} N·mm.`, Z(q, ['R = 2 · W : s²', `W = ${fmt(W * 1000)} N·mm`])],
      [`${eq(`R = 2 · ${fmt(W * 1000)} N·mm : (${p.s} mm)² = <b>${fmt(R)} N/mm</b>`)}`, Z(q, [`R = 2 · ${fmt(W * 1000)} : ${p.s}²`, `R = ${fmt(R)} N/mm`], { resultat: true })],
      [`c) Am stärksten drückt die Feder ganz am Schluss: ${eq(`${f('F_max')} = R · s = ${fmt(R)} N/mm · ${p.s} mm = ${f(`${fmt(F)} N`)}`)}`, Z(b(`${fmt(F)} N`, `${fmt(W)} N·m`), [`F_max = ${fmt(R)} N/mm · ${p.s} mm`, `F_max = ${fmt(F)} N`], { resultat: true })],
      [`Kontrolle mit der Dreieckfläche: ${fmt(F)} N · ${fmt(p.s / 1000, 3)} m : 2 = ${fmt(W)} N·m. Das ist wieder die Energie des Wagens.`, Z(b(`${fmt(F)} N`, `${fmt(W)} N·m`), [`${fmt(F)} · ${fmt(p.s / 1000, 3)} : 2 = ${fmt(W)} N·m`])],
    ], { falle: 'W : s rechnen. Das gibt nur die mittlere Kraft. Die grösste Kraft am Schluss ist doppelt so gross.' });
  },

  ca4: (p) => {
    const v = p.v / 3.6, W = kin(p.m, p.v), FR = p.mu * p.m * g, s = W / FR, m = `m = ${p.m} kg, μ = ${fmt(p.mu)}`, vt = `v = ${p.v} km/h`;
    const b = () => B.wagen({ m, v: vt });
    const c = (t: string) => dazu(b, (q) => kraft(q, 178, 166, 96, 166, t, 40, 150, { 'font-size': T, ...HALO }));
    const fl = (o: { s: string; F?: string; W?: string }) => darunter(c('F_R'), FL, flaeche({ F: o.F ?? `${fmt(FR)} N`, s: o.s, W: o.W ?? `W_k = ${fmt(W / 1000)} kN·m` }));
    return E([
      [gegGes(`m = ${p.m} kg, ${w(vt)}, μ = ${fmt(p.mu)}, ${G981}`, `a) ${w('W_k')} in kN·m, b) ${f('F_R')} in N, c) ${l('Bremsweg s')} in m`), nurBis(b, 'bauteil')],
      [`Das Auto rutscht mit blockierten Rädern. Nur die ${f('Reibungskraft F_R')} bremst. Sie zeigt gegen die Fahrt und macht aus der Bewegung Wärme.`, c('F_R')],
      [`a) Zuerst m/s: ${eq(`${p.v} km/h : 3,6 = ${fmt(v, 3)} m/s`)}. Dann ${eq(`${w('W_k')} = ${p.m} kg · (${fmt(v, 3)} m/s)² : 2 = ${w(`${fmt(W / 1000)} kN·m`)}`)}`, Z(hebe(b, vt), [`W_k = ${p.m} kg · (${fmt(v, 3)} m/s)² : 2`, `W_k = ${fmt(W / 1000)} kN·m`], { resultat: true })],
      [`b) Die Strasse ist waagrecht, also F_N = m · g: ${eq(`${f('F_R')} = μ · m · g = ${fmt(p.mu)} · ${p.m} kg · 9,81 m/s² = ${f(`${fmt(FR)} N`)}`)}`, Z(c(`${fmt(FR)} N`), [`F_R = ${fmt(p.mu)} · ${p.m} kg · 9,81 m/s²`, `F_R = ${fmt(FR)} N`], { resultat: true })],
      [`c) Das Auto steht, wenn die Reibung alle Energie aufgebraucht hat: ${eq(`${f('F_R')} · ${l('s')} = ${w('W_k')}`)}. Fläche und Höhe sind bekannt, die Breite s ist gesucht.`, fl({ s: 's = ?' })],
      [`Umstellen: beide Seiten durch F_R. W_k in N·m einsetzen: ${eq(`${l('s')} = ${fmt(W)} N·m : ${fmt(FR)} N = ${l(`${fmt(s)} m`)}`)}`, Z(fl({ s: `${fmt(s)} m` }), [`s = ${fmt(W)} N·m : ${fmt(FR)} N`, `s = ${fmt(s)} m`], { resultat: true })],
      [`Kontrolle ohne Masse: s = v² : (2 · μ · g) = ${fmt(v, 3)}² : (2 · ${fmt(p.mu)} · 9,81) = ${fmt((v * v) / (2 * p.mu * g))} m. Gleiches Resultat.`, Z(fl({ s: `${fmt(s)} m` }), [`${fmt(v, 3)}² : (2 · ${fmt(p.mu)} · 9,81) = ${fmt(s)} m`])],
    ], { falle: 'W_k in kN·m durch F_R in N teilen. Beide brauchen die gleiche Einheit.' });
  },

  as3: (p) => {
    const Wp = p.m * g * p.h, Wk = (p.m * p.v ** 2) / 2, WR = Wp - Wk, s = p.h / Math.sin(rad(p.al)), FR = WR / s, FN = p.m * g * Math.cos(rad(p.al)), h = `h = ${fmt(p.h, 1)} m`, al = `α = ${p.al}°`, m = `m = ${p.m} kg`, v = `v = ${fmt(p.v, 1)} m/s`;
    const b = (sl?: string) => () => B.rutsche({ al: p.al }, { h, al, m, v, l: sl });
    const oben: Saeule = { name: 'oben (B)', teile: [{ v: 1, t: `W_p = ${J(Wp, 0)}`, art: 'p' }] };
    const unten = (r: string): Saeule => ({ name: 'unten (A)', teile: [{ v: Wk / Wp, t: `W_k = ${J(Wk, 0)}`, art: 'k' }, { v: WR / Wp, t: r, art: 'r' }] });
    const eb = () => ebene({ al: p.al }, { F: 'F_R', FN: 'F_N', FH: 'F_H', comp: [44, 74], al });
    return E([
      [gegGes(`${m}, ${l(h)}, ${al}, unten ${w(v)}, ${G981}`, `a) ${w('W_p')}, b) ${w('W_k')}, c) ${w('W_R')} in J, d) ${f('F_R')} in N, e) μ`), nurBis(b(), 'bauteil')],
      [`Oben ruht die Kiste, unten bewegt sie sich. Dazwischen reibt sie auf der ganzen Rutsche. Darum kommt unten weniger Bewegungsenergie an.`, hebe(b(), h, 'A: ' + v)],
      [`a) Oben: ${eq(`${w('W_p')} = m · g · h = ${p.m} kg · 9,81 m/s² · ${fmt(p.h, 1)} m = ${w(J(Wp, 0))}`)}`, Z(darunter(b(), SH, saeulen([oben])), [`W_p = ${p.m} · 9,81 · ${fmt(p.h, 1)} = ${J(Wp, 0)}`], { resultat: true })],
      [`b) Unten: ${eq(`${w('W_k')} = m · v² : 2 = ${p.m} kg · (${fmt(p.v, 1)} m/s)² : 2 = ${w(J(Wk, 0))}`)}. Die Säule ist viel kürzer als oben.`, Z(darunter(b(), SH, saeulen([oben, { name: 'unten (A)', teile: [{ v: Wk / Wp, t: `W_k = ${J(Wk, 0)}`, art: 'k' }] }])), [`W_k = ${p.m} · ${fmt(p.v, 1)}² : 2 = ${J(Wk, 0)}`], { resultat: true })],
      [`c) Was fehlt, wurde durch Reibung zu Wärme: ${eq(`${w('W_R')} = ${J(Wp, 0)} − ${J(Wk, 0)} = ${w(J(WR, 0))}`)}`, Z(darunter(b(), SH, saeulen([oben, unten(`W_R = ${J(WR, 0)}`)])), [`W_R = ${fmt(Wp, 0)} − ${fmt(Wk, 0)} = ${J(WR, 0)}`], { resultat: true })],
      [`d) Die Reibkraft wirkt entlang der Rutsche. Ihr Weg ist also die schräge Länge, nicht h: ${eq(`${l('s')} = h : sin α = ${fmt(p.h, 1)} m : sin ${p.al}° = ${l(`${fmt(s, 2)} m`)}`)}`, Z(hebe(b(`s = ${fmt(s, 2)} m`), `s = ${fmt(s, 2)} m`), [`s = ${fmt(p.h, 1)} m : sin ${p.al}° = ${fmt(s, 2)} m`])],
      [`W_R = F_R · s umstellen, durch s teilen: ${eq(`${f('F_R')} = ${J(WR, 0)} : ${fmt(s, 2)} m = ${f(`${fmt(FR, 1)} N`)}`)}`, Z(b(`s = ${fmt(s, 2)} m`), [`F_R = ${J(WR, 0)} : ${fmt(s, 2)} m`, `F_R = ${fmt(FR, 1)} N`], { resultat: true })],
      [`e) μ = F_R : F_N. Auf der Schräge drückt nur ein Teil des Gewichts auf die Bahn: ${eq(`${f('F_N')} = ${p.m} kg · 9,81 m/s² · cos ${p.al}° = ${f(`${fmt(FN, 1)} N`)}`)}`, Z(eb, [`F_N = ${p.m} · 9,81 · cos ${p.al}° = ${fmt(FN, 1)} N`])],
      [`${eq(`μ = ${fmt(FR, 1)} N : ${fmt(FN, 1)} N = <b>${fmt(FR / FN, 3)}</b>`)}`, Z(eb, [`μ = ${fmt(FR, 1)} N : ${fmt(FN, 1)} N`, `μ = ${fmt(FR / FN, 3)}`], { resultat: true })],
      [`Kontrolle: Ohne Reibung wäre v = √(2 · 9,81 · ${fmt(p.h, 1)}) = ${fmt(Math.sqrt(2 * g * p.h), 1)} m/s. Gemessen sind nur ${fmt(p.v, 1)} m/s. Und μ ist kleiner als tan ${p.al}° = ${fmt(Math.tan(rad(p.al)), 2)}, sonst würde sie nicht schneller.`, darunter(b(), SH, saeulen([oben, unten(`W_R = ${J(WR, 0)}`)]))],
    ], { falle: 'Für die Reibarbeit die Höhe h statt der Länge s nehmen, oder auf der Schräge F_N = F_G setzen.' });
  },

  as4: (p) => {
    const mu = 0.15, S = Math.sin(rad(p.al)), K = Math.cos(rad(p.al)), v = Math.sqrt(2 * g * p.l * (S - mu * K)), s = (v * v) / (2 * mu * g), h = p.l * S, W = p.m * g * h, W1 = mu * p.m * g * K * p.l, Wk = W - W1;
    const L = `l = ${fmt(p.l, 1)} m`, al = `α = ${p.al}°`, o = { l: L, al };
    const start: Saeule = { name: 'Start', teile: [{ v: 1, t: 'W_p', art: 'p' }] }, ende: Saeule = { name: 'Rutsche unten', teile: [{ v: W1 / W, t: 'W_R1', art: 'r' }, { v: Wk / W, t: 'W_k', art: 'k' }] }, still: Saeule = { name: 'Stillstand', teile: [{ v: W1 / W, t: 'W_R1', art: 'r' }, { v: Wk / W, t: 'W_R2', art: 'r' }] };
    const eb = () => ebene({ al: p.al }, { F: 'F_R', FN: 'F_N', FH: 'F_H', comp: [44, 74], al });
    return E([
      [gegGes(`m = ${fmt(p.m, 1)} kg, ${l(L)}, ${al}, Stahl auf Stahl trocken, ${G981}`, `a) ${w('v')} unten, b) Gleitstrecke ${l('s')}, c) ganze Reibarbeit ${w('W_R')}`), auslauf(p.al, o)],
      [`Tabellenbuch, Reibungszahlen: Stahl auf Stahl, Gleitreibung, trocken. Du liest <b>μ = 0,15</b> ab. Gleitreibung, weil das Teil rutscht.`, Z(auslauf(p.al, o), ['μ = 0,15'])],
      [`Skizziere den Weg mit drei Zuständen: Start (v = 0), Ende der Rutsche (schnell), Stillstand (v = 0). Bei jedem ist die Summe der Energien gleich. Reibung frisst unterwegs auf.`, darunter(auslauf(p.al, { ...o, v: 'v = ?', s: 's = ?' }), SH, saeulen([start, ende, still]))],
      [`a) Reibung auf der Rutsche: Dort drückt nur ${f('F_N = m · g · cos α')} auf das Blech. Also ist ${w('W_R1 = μ · m · g · cos α · l')}. Und die Höhe ist ${l('h = l · sin α')}.`, eb],
      [`Einsetzen in W_p = W_k + W_R1. In jedem Teil steht die Masse m. Sie kürzt sich weg: ${eq('v = √(2 · g · l · (sin α − μ · cos α))')}`, Z(darunter(auslauf(p.al, { ...o, v: 'v = ?' }), SH, saeulen([start, ende])), ['v = √(2 · g · l · (sin α − μ · cos α))'])],
      [`${eq(`${w('v')} = √(2 · 9,81 · ${fmt(p.l, 1)} · (sin ${p.al}° − 0,15 · cos ${p.al}°)) = ${w(`${fmt(v, 2)} m/s`)}`)}`, Z(auslauf(p.al, { ...o, v: `v = ${fmt(v, 2)} m/s` }), [`sin ${p.al}° − 0,15 · cos ${p.al}° = ${fmt(S - mu * K, 3)}`, `v = ${fmt(v, 2)} m/s`], { resultat: true })],
      [`b) Auf dem waagrechten Blech ist F_N = m · g. Die Reibung braucht die ganze Bewegungsenergie auf: m · v² : 2 = μ · m · g · s. Wieder kürzt sich m: ${eq('s = v² : (2 · μ · g)')}`, Z(auslauf(p.al, { v: `v = ${fmt(v, 2)} m/s`, s: 's = ?' }), ['s = v² : (2 · μ · g)'])],
      [`${eq(`${l('s')} = (${fmt(v, 2)} m/s)² : (2 · 0,15 · 9,81 m/s²) = ${l(`${fmt(s, 2)} m`)}`)}`, Z(auslauf(p.al, { v: `v = ${fmt(v, 2)} m/s`, s: `s = ${fmt(s, 2)} m` }), [`s = ${fmt(v, 2)}² : (2 · 0,15 · 9,81)`, `s = ${fmt(s, 2)} m`], { resultat: true })],
      [`c) Am Schluss liegt das Teil still und unten. Die ganze Lageenergie ist Wärme geworden. Höhe: ${eq(`${l('h')} = ${fmt(p.l, 1)} m · sin ${p.al}° = ${l(`${fmt(h, 3)} m`)}`)}`, darunter(auslauf(p.al, { h: `h = ${fmt(h, 3)} m`, s: `s = ${fmt(s, 2)} m` }), SH, saeulen([start, still]))],
      [`${eq(`${w('W_R')} = m · g · h = ${fmt(p.m, 1)} kg · 9,81 m/s² · ${fmt(h, 3)} m = ${w(J(W, 2))}`)}`, Z(auslauf(p.al, { h: `h = ${fmt(h, 3)} m`, s: `s = ${fmt(s, 2)} m` }), [`W_R = ${fmt(p.m, 1)} · 9,81 · ${fmt(h, 3)}`, `W_R = ${J(W, 2)}`], { resultat: true })],
      [`Kontrolle mit beiden Teilen: Rutsche ${J(W1, 2)} + Blech ${J(mu * p.m * g * s, 2)} = ${J(W, 2)}. Das ist genau die Lageenergie vom Start.`, darunter(auslauf(p.al, { h: `h = ${fmt(h, 3)} m`, s: `s = ${fmt(s, 2)} m` }), SH, saeulen([start, still]))],
    ], { falle: 'Auf der Schräge das cos α vergessen, oder es unten auf dem waagrechten Blech stehen lassen.' });
  },

  as5: (p) => {
    const m = p.m / 1000, v = p.v / 3.6, Wk = (m * v * v) / 2, FR = Wk / p.s, mu = FR / (m * g), muf = (p.v ** 2) / 2 / p.s / g, vn = v / Math.SQRT2, s = `s = ${p.s} m`;
    const a: Saeule = { name: 'Start', teile: [{ v: 1, t: 'W_k', art: 'k' }] }, h: Saeule = { name: 'halbe Strecke', teile: [{ v: 0.5, t: 'Wärme', art: 'r' }, { v: 0.5, t: 'W_k : 2', art: 'k' }] }, e: Saeule = { name: 'Ziel', teile: [{ v: 1, t: 'Wärme', art: 'r' }] };
    const b = puck({ v: `v = ${fmt(v, 2)} m/s`, s, FR: 'F_R' });
    return E([
      [gegGes(`m = ${p.m} g, ${w(`v = ${p.v} km/h`)}, ${l(s)}, ${G981}, Leas Rechnung mit μ = ${fmt(muf, 2)}`, `a) der Fehler, b) μ richtig, c) ${w('v')} nach der halben Strecke`), puck({ s })],
      [`Zuerst abschätzen: Eis ist sehr glatt, μ muss klein sein. Lea hat ${fmt(muf, 2)}. Das wäre ${muf > 1 ? 'griffiger als Gummi auf Asphalt' : 'viel zu griffig für Eis'}. Also steckt ein Fehler drin.`, puck({ v: `v = ${p.v} km/h`, s, FR: 'F_R' })],
      [`Prüfe jede Zeile auf Einheiten. Zeile 2 und 3 sind richtig aufgestellt, die Masse steht in kg. a) In <b>Zeile 1</b> steht v aber in km/h. Für J braucht es m/s.`, Z(hebe(puck({ v: `v = ${p.v} km/h`, s, FR: 'F_R' }), `v = ${p.v} km/h`), ['1 J = 1 kg · m²/s²'])],
      [`Richtig: ${eq(`${w('v')} = ${p.v} km/h : 3,6 = ${w(`${fmt(v, 2)} m/s`)}`)}`, Z(b, [`v = ${p.v} : 3,6 = ${fmt(v, 2)} m/s`])],
      [`b) ${eq(`${w('W_k')} = ${fmt(m, 3)} kg · (${fmt(v, 2)} m/s)² : 2 = ${w(J(Wk, 2))}`)}. Diese Energie braucht die Reibung auf ${p.s} m auf.`, Z(darunter(b, SH, saeulen([a, e])), [`W_k = ${fmt(m, 3)} · ${fmt(v, 2)}² : 2`, `W_k = ${J(Wk, 2)}`])],
      [`Durch den Weg teilen gibt die Reibkraft: ${eq(`${f('F_R')} = ${J(Wk, 2)} : ${p.s} m = ${f(`${fmt(FR, 3)} N`)}`)}`, Z(b, [`F_R = ${J(Wk, 2)} : ${p.s} m = ${fmt(FR, 3)} N`])],
      [`Das Eis ist waagrecht, also F_N = m · g: ${eq(`μ = ${fmt(FR, 3)} N : (${fmt(m, 3)} kg · 9,81 m/s²) = <b>${fmt(mu, 3)}</b>`)}`, Z(b, [`μ = F_R : (m · g) = ${fmt(mu, 3)}`], { resultat: true })],
      [`c) F_R bleibt gleich. Nach dem halben Weg ist die halbe Energie weg, die andere Hälfte ist noch Bewegung. v steht im Quadrat, also teilst du durch √2, nicht durch 2.`, darunter(puck({ v: `v = ${fmt(v, 2)} m/s`, s, vm: 'v_neu = ?' }), SH, saeulen([a, h, e]))],
      [`${eq(`${w('v_neu')} = ${fmt(v, 2)} m/s : √2 = ${w(`${fmt(vn, 2)} m/s`)}`)}`, Z(puck({ v: `v = ${fmt(v, 2)} m/s`, s, vm: `v_neu = ${fmt(vn, 2)} m/s` }), [`v_neu = ${fmt(v, 2)} m/s : √2`, `v_neu = ${fmt(vn, 2)} m/s`], { resultat: true })],
      [`Kontrolle: Lea hatte v 3,6-mal zu gross, im Quadrat also 12,96-mal. ${fmt(muf, 3)} : 12,96 = ${fmt(muf / 12.96, 3)}. Das ist dein μ.`, Z(b, [`${fmt(muf, 3)} : 12,96 = ${fmt(muf / 12.96, 3)}`])],
    ], { falle: 'km/h einsetzen. Und bei c) das Tempo halbieren statt die Energie.' });
  },
};
