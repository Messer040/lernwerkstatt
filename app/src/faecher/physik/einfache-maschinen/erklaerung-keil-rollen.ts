// Bild-Erklärungen Einfache Maschinen, Keil und Rollen (m47–m49, m52, m57, kn-mas1). Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen as Z, nurBis, tausche, type Bild } from '../../../core/schritte';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { C, el, gross, kraft, line, txt } from '../../../core/draw/svg';
import { HALO, T, allein, darunter, vergleich, wort } from '../arbeit-energie/erklaerung-bilder';
import { flaschenzug } from '../knobel-rot/bilder';
import { schraubenflaschenzug, spaltkeil } from './bilder-abwechslung';
import { rolle } from './bilder';
import { seilWeg } from './schritte';

const g = 9.81;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** Krafteck am symmetrischen Keil: F senkrecht, zwei gleich grosse F_N. Die Mittellinie halbiert F und β. */
const krafteck = (be: number, o: { F: string; FN: string; be?: string; halb?: boolean }) => allein(270, 'Krafteck am Keil', (s) => {
  const h = 80, L = h / Math.tan(rad(Math.max(24, Math.min(60, be)) / 2)), x = 130, y = 135, xs = x + L;
  if (o.halb) {
    s.append(el('polygon', { points: `${x},${y - h} ${x},${y} ${xs},${y}`, fill: '#fbe3ec', stroke: 'none' }));
    line(s, x, y, xs, y, { stroke: C.INK, 'stroke-width': 2, 'stroke-dasharray': '8 5' });
  }
  kraft(s, x, y - h, x, y + h);
  txt(s, x - 12, o.halb ? y - h / 2 + 6 : y + 6, o.halb ? `${o.F} : 2` : o.F, { fill: C.F, 'font-weight': 700, 'font-size': T, 'text-anchor': 'end' });
  kraft(s, x, y + h, xs, y); kraft(s, xs, y, x, y - h);
  wort(s, x + L / 2 + 16, y - h / 2 - 22, o.FN, { fill: C.F, 'font-weight': 700, ...HALO });
  wort(s, x + L / 2 + 16, y + h / 2 + 34, o.FN, { fill: C.F, 'font-weight': 700, ...HALO });
  const r = 100, a = rad(Math.max(24, Math.min(60, be)) / 2);
  s.append(el('path', { d: `M${xs - r},${y} A${r},${r} 0 0 1 ${xs - r * Math.cos(a)},${y - r * Math.sin(a)}`, fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
  txt(s, xs + 10, y + 6, o.be ?? 'β : 2', { 'font-size': T, 'font-weight': 600 });
});

export const SCHRITTE_KEIL_ROLLEN: SchrittMap = {
  m47: (p) => {
    const sh = Math.sin(rad(p.be / 2)), q = 1 / (2 * sh), FN = p.F * q, h = deg(Math.asin(1 / (2 * p.v))), F = `F = ${fmt(p.F, 1)} kN`, be = `β = ${p.be}°`, x = fmt(p.v, 2), FNt = `${fmt(FN, 2)} kN`;
    const b = (FNx = 'F_N = ?'): Bild => () => spaltkeil({ be: p.be }, { F, FN: FNx, be });
    const e = (o = {}) => krafteck(p.be, { F: 'F', FN: 'F_N', be: `β : 2 = ${fmt(p.be / 2)}°`, halb: true, ...o });
    return E([
      [gegGes(`${f(F)}, ganzer Keilwinkel ${be}, ohne Reibung`, `a) ${f('F_N')} auf jede Wange, b) F_N : F, c) β, wenn F_N = ${x} · F`), nurBis(b(), 'bauteil')],
      [`Der Keil drückt nach unten, das Holz drückt von beiden Seiten zurück. ${f('F_N')} steht immer <b>rechtwinklig</b> auf der Wange. Beide Seiten sind gleich.`, b()],
      [`Häng die drei Kräfte zum Krafteck aneinander. Es schliesst sich, denn der Keil ist im Gleichgewicht. An der Spitze steht der Keilwinkel β.`, krafteck(p.be, { F: 'F', FN: 'F_N', be })],
      [`Die Mittellinie teilt das Krafteck in zwei gleiche rechtwinklige Dreiecke. Jedes hat die Seite ${f('F : 2')}, die lange Seite ${f('F_N')} und den Winkel ${eq('β : 2')}.`, e()],
      [`Gegenüber durch lange Seite ist der Sinus: ${eq('sin(β : 2) = (F : 2) : F_N')}. Umgestellt: ${eq(`${f('F_N')} = F : (2 · sin(β : 2))`)}`, Z(e(), ['sin(β : 2) = (F : 2) : F_N', 'F_N = F : (2 · sin(β : 2))'])],
      [`a) ${eq(`${f('F_N')} = ${fmt(p.F, 1)} kN : (2 · sin ${fmt(p.be / 2)}°) = ${fmt(p.F, 1)} kN : ${fmt(2 * sh, 4)} = ${f(FNt)}`)}`, Z(b(FNt), [`F_N = ${fmt(p.F, 1)} kN : (2 · sin ${fmt(p.be / 2)}°)`, `F_N = ${FNt}`], { resultat: true })],
      [`b) Durch F teilen: ${eq(`F_N : F = 1 : (2 · sin ${fmt(p.be / 2)}°) = <b>${fmt(q, 2)}</b>`)}. Der Keil verstärkt die Kraft.`, Z(b(FNt), [`F_N : F = 1 : ${fmt(2 * sh, 4)} = ${fmt(q, 2)}`], { resultat: true })],
      [`c) Jetzt rückwärts: ${eq(`sin(β : 2) = 1 : (2 · ${x}) = ${fmt(1 / (2 * p.v), 4)}`)}. Die Taste sin⁻¹ gibt β : 2 = ${fmt(h, 2)}°. Noch verdoppeln: ${eq(`β = <b>${fmt(2 * h, 1)}°</b>`)}`, Z(krafteck(2 * h, { F: 'F', FN: `${x} · F`, be: 'β : 2 = ?', halb: true }), [`β : 2 = ${fmt(h, 2)}°`, `β = 2 · ${fmt(h, 2)}° = ${fmt(2 * h, 1)}°`], { resultat: true })],
      [`Kontrolle: 2 · ${FNt} · sin ${fmt(p.be / 2)}° ≈ ${fmt(p.F, 1)} kN, das ist F. ${p.v < q ? `Der Meissel mit ${fmt(2 * h, 1)}° ist stumpfer als ${p.be}°, darum verstärkt er weniger.` : `Der Meissel mit ${fmt(2 * h, 1)}° ist nicht stumpfer als ${p.be}°, darum verstärkt er mindestens so stark.`}`, b(FNt)],
    ], { falle: 'Den ganzen Winkel β in den Sinus setzen, oder am Schluss das Verdoppeln vergessen.' });
  },

  m48: (p) => {
    const gr = (mu: number) => 2 * deg(Math.atan(mu)), t = gr(p.mu), n = gr(p.muG), paar = ['Stahl/Holz', 'Stahl/Stahl', 'Stahl/Gusseisen'][p.i];
    const b = (be = 'β : 2'): Bild => () => spaltkeil({ be: 40 }, { FN: 'F_N', FR: 'F_R', be, halb: true });
    const ja = (x: boolean) => (x ? 'ja' : 'nein'), max = Math.max(t, n, p.be);
    const bars = (zw: boolean) => vergleich([{ v: p.be / max, t: `dein Keil: ${p.be}°`, farbe: C.INK }, { v: t / max, t: `Grenze trocken: ${fmt(t, 1)}°`, farbe: C.L }, ...(zw ? [{ v: n / max, t: `Grenze gefettet: ${fmt(n, 1)}°`, farbe: C.L }] : [])]);
    // Dreieck aus F_N und F_R an einer Wange
    const eck = (mu: string, w0: string) => allein(230, 'Dreieck aus Normalkraft und Reibkraft', (s) => {
      kraft(s, 110, 170, 450, 170, 'F_N', 280, 200, { 'font-size': T });
      kraft(s, 452, 170, 452, 60, 'F_R', 466, 120, { 'font-size': T });
      line(s, 110, 170, 452, 60, { stroke: C.INK, 'stroke-width': 2, 'stroke-dasharray': '8 5' });
      s.append(el('path', { d: 'M220,170 A110,110 0 0 0 214.7,136.3', fill: 'none', stroke: C.INK, 'stroke-width': 1.5 }));
      txt(s, 230, 160, w0, { 'font-size': T, 'font-weight': 600 });
      txt(s, 60, 40, mu, { 'font-size': T });
    });
    return E([
      [gegGes(`symmetrischer Stahlkeil, ${paar}, dein Keil β = ${p.be}°`, 'a) μ_H, b) grösstes β trocken, c) grösstes β gefettet, d) bleibt er stecken?'), nurBis(b(), 'bauteil')],
      [`Skizze an einer Wange: ${f('F_N')} drückt schräg nach oben und will den Keil herausschieben. ${f('F_R')} läuft der Wange entlang nach unten und hält ihn fest.`, b()],
      [`a) Der Keil steht still, also Haftreibung. Tabellenbuch S. 38, ${paar}, trocken: <b>μ_H = ${fmt(p.mu, 2)}</b>. In der Spalte geschmiert steht ${fmt(p.muG, 2)}.`, Z(b(), [`μ_H = ${fmt(p.mu, 2)}`], { resultat: true })],
      [`Grenzfall: Beide Kräfte halten sich gerade die Waage. Dann ist ${eq('F_R : F_N = tan(β : 2)')}. Mehr als μ_H · F_N kann die Reibung nicht. Also ${eq('tan(β : 2) = μ_H')}.`, Z(eck('Grenzfall', 'β : 2'), ['tan(β : 2) = F_R : F_N = μ_H'])],
      [`b) ${eq(`β : 2 = tan⁻¹ ${fmt(p.mu, 2)} = ${fmt(t / 2, 2)}°`)}. Das ist erst der halbe Keil. Mal 2: ${eq(`β = <b>${fmt(t, 1)}°</b>`)}`, Z(b(`${fmt(t / 2, 2)}°`), [`β : 2 = ${fmt(t / 2, 2)}°`, `β = ${fmt(t, 1)}°`], { resultat: true })],
      [`c) Gefettet hält die Reibung viel weniger. Gleiche Rechnung mit ${fmt(p.muG, 2)}: ${eq(`β : 2 = ${fmt(n / 2, 2)}°`)}, ${eq(`β = <b>${fmt(n, 1)}°</b>`)}`, Z(eck(`gefettet: μ_H = ${fmt(p.muG, 2)}`, 'β : 2'), [`β : 2 = ${fmt(n / 2, 2)}°`, `β = ${fmt(n, 1)}°`], { resultat: true })],
      [`d) Vergleiche ${p.be}° mit beiden Grenzen. Kleiner als die Grenze heisst: Er bleibt stecken. Ergebnis: <b>trocken ${ja(p.be < t)}, gefettet ${ja(p.be < n)}</b>.`, darunter(b(`${fmt(p.be / 2)}°`), 210, bars(true))],
      [`Kontrolle: tan(${p.be}° : 2) = ${fmt(Math.tan(rad(p.be / 2)), 3)}. Das ist ${p.be < t ? 'kleiner' : 'grösser'} als ${fmt(p.mu, 2)} und ${p.be < n ? 'kleiner' : 'grösser'} als ${fmt(p.muG, 2)}. Passt zu d).`, Z(b(`${fmt(p.be / 2)}°`), [`tan ${fmt(p.be / 2)}° = ${fmt(Math.tan(rad(p.be / 2)), 3)}`])],
    ], { falle: 'Nach tan⁻¹ aufhören. Das ist nur der halbe Keilwinkel, gefragt ist der ganze.' });
  },

  m49: (p) => {
    const F2 = p.m * g, z = (2 * p.F * p.d1 * p.z2) / (F2 * p.d2), z1 = Math.floor(z), F1 = (F2 * p.d2 * z1) / (2 * p.d1 * p.z2), N = (x: number) => `${fmt(x, 0)} N`, d1 = `d_1 = ${p.d1}`, d2 = `d_2 = ${p.d2}`, z2 = `z_2 = ${p.z2}`;
    const b = (o = {}): Bild => () => schraubenflaschenzug({ F1: 'F_1', F2: 'F_2', d1, d2, z1: 'z_1 = ?', z2, ...o });
    const mitF = b({ F2: N(F2) });
    return E([
      [gegGes(`m = ${fmt(p.m / 1000, 1)} t, höchstens ${f(`F_1 = ${p.F} N`)}, ${l(`d_1 = ${p.d1} mm`)}, ${l(`d_2 = ${p.d2} mm`)}, z_2 = ${p.z2}`, `a) gleiche Welle, b) ${f('F_2')}, c) z_1 gerechnet, d) Gangzahl, e) ${f('F_1')} wirklich`), nurBis(b(), 'bauteil')],
      [`a) Folge der Welle im Bild. Drehst du am Haspelrad, dreht die Schnecke mit. <b>Haspelrad und Schnecke</b> sitzen also auf einer Welle. Schneckenrad und Kettennuss auf der anderen.`, hebe(b(), 'Haspelrad', 'Schnecke')],
      [`b) Die Last in Newton: ${eq(`${f('F_2')} = ${p.m} kg · 9,81 m/s² = ${f(N(F2))}`)}`, Z(mitF, [`F_2 = ${p.m} kg · 9,81 m/s²`, `F_2 = ${N(F2)}`], { resultat: true })],
      [`Geh mit der Kraft von unten nach oben. Die lose Rolle teilt die Last auf zwei Stränge. An der Kettennuss zieht nur noch ${eq(`${f('F_2 : 2')} = ${N(F2 / 2)}`)}.`, Z(hebe(mitF, 'lose Rolle', 'Kettennuss'), [`F_2 : 2 = ${N(F2 / 2)}`])],
      [`Dann verkleinern zwei Dinge die Kraft: der Schneckentrieb (z_2 : z_1) und das grosse Haspelrad (d_1 : d_2). Zusammen: ${eq(`${f('F_1')} = F_2 · d_2 · z_1 : (2 · d_1 · z_2)`)}`, Z(hebe(mitF, d1, d2, z2), ['F_1 = F_2 · d_2 · z_1 : (2 · d_1 · z_2)'])],
      [`c) Nach z_1 umstellen und einsetzen: ${eq(`z_1 = 2 · ${p.F} N · ${p.d1} mm · ${p.z2} : (${N(F2)} · ${p.d2} mm) = <b>${fmt(z, 2)}</b>`)}`, Z(hebe(b({ F1: `${p.F} N`, F2: N(F2) }), 'z_1 = ?'), ['z_1 = 2 · F_1 · d_1 · z_2 : (F_2 · d_2)', `z_1 = ${fmt(z, 2)}`], { resultat: true })],
      [`d) Gänge gibt es nur ganz. Mehr Gänge heisst mehr Kraft. ${z1 + 1} wäre schon zu schwer, also <b>abrunden auf ${z1}</b>.`, Z(b({ F2: N(F2), z1: `z_1 = ${z1}` }), [`z_1 = ${z1}`], { resultat: true })],
      [`e) Mit z_1 = ${z1}: ${eq(`${f('F_1')} = ${N(F2)} · ${p.d2} mm · ${z1} : (2 · ${p.d1} mm · ${p.z2}) = ${f(N(F1))}`)}`, Z(b({ F1: N(F1), F2: N(F2), z1: `z_1 = ${z1}` }), [`F_1 = ${fmt(F2, 0)} · ${p.d2} · ${z1} : (2 · ${p.d1} · ${p.z2})`, `F_1 = ${N(F1)}`], { resultat: true })],
      [`Kontrolle: ${N(F1)} ist weniger als ${p.F} N, erlaubt. Mit ${z1 + 1} ${z1 + 1 === 1 ? 'Gang' : 'Gängen'} wären es ${N((F1 / z1) * (z1 + 1))}, also zu viel.`, darunter(b({ F1: N(F1), F2: N(F2), z1: `z_1 = ${z1}` }), 150, vergleich([{ v: F1 / ((F1 / z1) * (z1 + 1)), t: `z_1 = ${z1}: ${N(F1)}`, farbe: C.F }, { v: 1, t: `z_1 = ${z1 + 1}: ${N((F1 / z1) * (z1 + 1))} (erlaubt ${p.F} N)`, farbe: '#8a93a0' }]))],
    ], { falle: 'Die lose Rolle vergessen, oder die Gangzahl aufrunden. Aufrunden macht das Ziehen schwerer.' });
  },

  m52: (p) => {
    const NN = [1, 2, 4, 6], r = NN.map((n) => { const F1 = Math.round(p.FG / (n * p.e ** n)), s = n * p.h; return { n, F1, s, eta: (p.FG * p.h) / (F1 * s) }; });
    const q = r[p.z], x = r[3], falsch = p.art === 'plus' ? (q.n + 1) * p.h : p.h / q.n, W1 = x.F1 * x.s, W2 = p.FG * p.h, hm = `${fmt(p.h, 2)} m`;
    const zug = (i: number, hl = false): Bild => () => gross(rolle({ typ: 'zug', n: r[i].n, F: `F_1 = ${r[i].F1} N`, FG: `F_G = ${p.FG} N`, h: `h = ${hm}`, hl }), T);
    const wege = (fertig: boolean) => vergleich(r.map((y, i) => { const v = i === p.z && !fertig ? falsch : y.s; return { v: v / (7 * p.h), t: `n = ${y.n}: s_1 = ${fmt(v, 2)} m${i === p.z && !fertig ? ' ?' : ''}`, farbe: i === p.z ? (fertig ? C.L : '#8a93a0') : C.L }; }));
    return E([
      [gegGes(`${f(`F_G = ${p.FG} N`)}, ${l(`h = ${fmt(p.h * 100, 0)} cm = ${hm}`)}, Messreihe mit n = 1, 2, 4, 6`, `a) falsche Zeile, b) ${l('s_1')} richtig, c) ${w('W_1')} bei n = 6, d) η bei n = 6, e) was zeigt die Tabelle?`), nurBis(zug(3), 'bauteil')],
      [`Der Seilweg ist leicht zu prüfen: Steigt die Last um h, wird <b>jeder</b> tragende Strang um h kürzer. Das alles ziehst du mit der Hand heraus: ${eq(`${l('s_1')} = n · ${l('h')}`)}`, () => seilWeg(q.n)],
      [`a) Prüfe jede Zeile mit n · ${hm}. Bei <b>n = ${q.n}</b> steht ${fmt(falsch, 2)} m. Dort passt es nicht. ${p.art === 'plus' ? 'Es wurde ein Strang zu viel gezählt.' : 'Es wurde geteilt statt malgenommen.'}`, allein(280, 'Seilwege aus dem Protokoll', wege(false))],
      [`b) Richtig: ${eq(`${l('s_1')} = ${q.n} · ${hm} = ${l(`${fmt(q.s, 2)} m`)}`)}. Jetzt wachsen die Balken gleichmässig mit n.`, Z(allein(280, 'Seilwege richtig', wege(true)), [`s_1 = ${q.n} · ${hm} = ${fmt(q.s, 2)} m`], { resultat: true })],
      [`c) Zugeführt wird die Arbeit der Hand, also Handkraft mal Seilweg. Bei n = 6: ${eq(`${w('W_1')} = ${x.F1} N · ${fmt(x.s, 2)} m = ${w(`${fmt(W1, 0)} J`)}`)}`, Z(zug(3, true), [`W_1 = ${x.F1} N · ${fmt(x.s, 2)} m`, `W_1 = ${fmt(W1, 0)} J`], { resultat: true })],
      [`d) Nützlich ist nur die Hubarbeit an der Last: ${p.FG} N · ${hm} = ${fmt(W2, 0)} J. Nutzen durch Aufwand: ${eq(`η = ${fmt(W2, 0)} J : ${fmt(W1, 0)} J = <b>${fmt(x.eta, 3)}</b>`)}`, Z(darunter(zug(3), 150, vergleich([{ v: 1, t: `Hand W_1: ${fmt(W1, 0)} J` }, { v: x.eta, t: `Last W_2: ${fmt(W2, 0)} J` }])), [`η = ${fmt(W2, 0)} : ${fmt(W1, 0)} = ${fmt(x.eta, 3)}`], { resultat: true })],
      [`e) Die Zugkraft sinkt von ${r[0].F1} N auf ${x.F1} N. Aber η sinkt auch, von ${fmt(r[0].eta, 3)} auf ${fmt(x.eta, 3)}. <b>Mehr Seile: weniger Zugkraft, aber auch weniger η</b>. Jede Rolle reibt.`, allein(280, 'Zugkraft je nach Anzahl Seile', vergleich(r.map((y) => ({ v: y.F1 / r[0].F1, t: `n = ${y.n}: F_1 = ${y.F1} N, η = ${fmt(y.eta, 3)}`, farbe: C.F }))))],
      [`Kontrolle: Ohne Reibung wären es bei n = 6 nur ${p.FG} N : 6 = ${fmt(p.FG / 6)} N. Geteilt durch ${x.F1} N gibt ${fmt(p.FG / 6 / x.F1, 3)}. Das ist wieder η.`, Z(zug(3), [`${fmt(p.FG / 6)} N : ${x.F1} N = ${fmt(p.FG / 6 / x.F1, 3)}`])],
    ], { falle: 'Den Seilweg mit h : n rechnen. Du sparst Kraft und bezahlst mit mehr Weg.' });
  },

  m57: (p) => {
    const n = (2 * p.d1 * p.z2) / p.d2, F2 = p.F2 * 1000, F1 = F2 / n, s1 = p.h * n, N = (x: number, d = 0) => `${fmt(x, d)} N`, d1 = `d_1 = ${p.d1}`, d2 = `d_2 = ${p.d2}`, z2 = `z_2 = ${p.z2}`;
    const b = (o = {}): Bild => () => schraubenflaschenzug({ F1: 'F_1', F2: N(F2), d1, d2, z1: 'z_1 = 1', z2, ...o });
    const ok = b({ F1: N(F1) });
    return E([
      [gegGes(`${f(`F_2 = ${fmt(p.F2, 1)} kN`)}, ${l(`h = ${fmt(p.h, 2)} m`)}, ${l(`d_1 = ${p.d1} mm`)}, ${l(`d_2 = ${p.d2} mm`)}, z_2 = ${p.z2}, z_1 = 1`, `a) ${f('F_1')} in N, b) ${l('s_1')} in m, c) was hält die Last? d) zweigängig?`), nurBis(b(), 'bauteil')],
      [`Skizziere den Kraftfluss von unten: Last, lose Rolle, Kettennuss, Schneckenrad, Schnecke, Haspelrad, Hand. An der losen Rolle halten zwei Stränge, also ${eq(`${f('F_2 : 2')} = ${N(F2 / 2)}`)}.`, Z(hebe(b(), 'lose Rolle', N(F2)), [`F_2 : 2 = ${N(F2 / 2)}`])],
      [`Danach wird die Kraft noch zweimal kleiner: Der Schneckentrieb teilt durch z_2 : z_1 = ${p.z2}. Das Haspelrad ist grösser als die Kettennuss und teilt durch d_1 : d_2 = ${fmt(p.d1 / p.d2, 2)}.`, hebe(b(), d1, d2, z2)],
      [`a) Alles zusammen: ${eq(`${f('F_1')} = ${N(F2)} · ${p.d2} mm · 1 : (2 · ${p.d1} mm · ${p.z2}) = ${f(N(F1))}`)}`, Z(ok, [`F_1 = ${fmt(F2, 0)} · ${p.d2} · 1 : (2 · ${p.d1} · ${p.z2})`, `F_1 = ${N(F1)}`], { resultat: true })],
      [`b) Goldene Regel ohne Reibung: ${eq(`${f('F_1')} · ${l('s_1')} = ${f('F_2')} · ${l('h')}`)}. Die Kraft ist ${fmt(n, 1)}-mal kleiner, also ist der Weg ${fmt(n, 1)}-mal länger.`, darunter(ok, 150, vergleich([{ v: 1 / n, t: `Last steigt ${fmt(p.h, 2)} m`, farbe: C.L }, { v: 1, t: 'Haspelkette s_1 = ?', farbe: C.L }]))],
      [`${eq(`${l('s_1')} = ${N(F2)} · ${fmt(p.h, 2)} m : ${N(F1, 1)} = ${l(`${fmt(s1, 1)} m`)}`)}`, Z(ok, [`s_1 = ${fmt(F2, 0)} · ${fmt(p.h, 2)} : ${fmt(F1, 1)}`, `s_1 = ${fmt(s1, 1)} m`], { resultat: true })],
      [`c) Die Last will das Schneckenrad drehen. Das Rad kann die Schnecke aber nicht zurückdrehen, die Gänge liegen zu flach. <b>Der Schneckentrieb</b> hält also die Last (selbsthemmend).`, hebe(ok, 'Schneckenrad', 'Schnecke')],
      [`d) Zweigängig dreht das Rad pro Umdrehung zwei Zähne weiter. Die Last steigt schneller: <b>doppelte Kraft (${N(2 * F1)}), halber Kettenweg (${fmt(s1 / 2, 1)} m)</b>.`, hebe(b({ F1: N(2 * F1), z1: 'z_1 = 2' }), 'z_1 = 2', N(2 * F1))],
      [`Kontrolle der Arbeit: ${N(F1, 1)} · ${fmt(s1, 1)} m ≈ ${fmt(F2 * p.h, 0)} N·m. Und ${N(F2)} · ${fmt(p.h, 2)} m = ${fmt(F2 * p.h, 0)} N·m. Du sparst nur Kraft, keine Arbeit.`, darunter(ok, 150, vergleich([{ v: 1, t: `Hand: ${fmt(F2 * p.h, 0)} N·m` }, { v: 1, t: `Last: ${fmt(F2 * p.h, 0)} N·m` }]))],
    ], { falle: 'Die Durchmesser vertauschen, oder den Faktor 2 der losen Rolle vergessen.' });
  },

  'kn-mas1': (p) => {
    const FG = p.F * p.n * p.eta, m = FG / g, V = m / 7.25, F = `F = ${p.F} N`, h = `h = ${fmt(p.h)} m`;
    const b = (hl = false): Bild => () => { const s = gross(flaschenzug({ n: p.n, mat: 'Grauguss', F, h }), T); if (hl) for (let i = 0; i < p.n; i++) { const x = 205 + (i * 110) / Math.max(1, p.n - 1); line(s, x, 72, x, 168, { stroke: C.L, 'stroke-width': 8, opacity: 0.45 }); } return s; };
    const last = (t: string): Bild => () => { const s = b()(); kraft(s, 290, 288, 290, 326, t, 302, 324, { 'font-size': T }); return s; };
    const block = (t: string) => allein(220, 'Graugussblock mit gesuchtem Volumen', (s) => {
      s.append(el('polygon', { points: '170,80 230,36 440,36 380,80', fill: '#a9adb3', stroke: '#444', 'stroke-width': 1.5 }));
      s.append(el('polygon', { points: '380,80 440,36 440,136 380,180', fill: '#7f848b', stroke: '#444', 'stroke-width': 1.5 }));
      s.append(el('rect', { x: 170, y: 80, width: 210, height: 100, fill: '#959aa1', stroke: '#444', 'stroke-width': 1.5 }));
      wort(s, 275, 138, t, { fill: '#fff', 'font-weight': 700 });
      txt(s, 460, 90, 'ρ = 7,25 kg/dm³', { 'font-size': T });
    });
    return E([
      [gegGes(`höchstens ${f(F)}, n = ${p.n} tragende Seile, η = ${fmt(p.eta)}, ${l(h)}, ρ = 7,25 kg/dm³`, `a) m_max in kg, b) V_max in dm³, c) ${l('Seilweg s')} in m`), nurBis(b(), 'bauteil')],
      [`Hier ist die Zugkraft bekannt und die Last gesucht. Zähl die tragenden Stränge: Es sind ${p.n}. Ohne Reibung würde jeder ${p.F} N tragen, zusammen ${p.n * p.F} N.`, Z(b(true), [`${p.n} · ${p.F} N = ${p.n * p.F} N`])],
      [`Die Rollen reiben, darum kommt nur ein Teil an. Mal η, denn die Last wird kleiner: ${eq(`${f('F_G')} = ${p.F} N · ${p.n} · ${fmt(p.eta)} = ${f(`${fmt(FG)} N`)}`)}`, Z(last('F_G'), [`F_G = ${p.F} · ${p.n} · ${fmt(p.eta)} = ${fmt(FG)} N`])],
      [`a) Von der Kraft zur Masse teilst du durch g: ${eq(`m = ${fmt(FG)} N : 9,81 m/s² = <b>${fmt(m)} kg</b>`)}`, Z(last('F_G'), [`m = ${fmt(FG)} N : 9,81 m/s²`, `m = ${fmt(m)} kg`], { resultat: true })],
      [`b) Aus m = V · ρ wird V = m : ρ. ${eq(`V = ${fmt(m)} kg : 7,25 kg/dm³ = <b>${fmt(V, 3)} dm³</b>`)}`, Z(tausche(block('V = ?'), ['V = ?', `${fmt(V, 3)} dm³`]), [`V = ${fmt(m)} kg : 7,25 kg/dm³`, `V = ${fmt(V, 3)} dm³`], { resultat: true })],
      [`c) Steigt die Last um ${fmt(p.h)} m, wird jeder der ${p.n} Stränge um ${fmt(p.h)} m kürzer. Du ziehst alles heraus: ${eq(`${l('s')} = ${p.n} · ${fmt(p.h)} m = ${l(`${fmt(p.n * p.h)} m`)}`)}`, Z(() => seilWeg(p.n, 's'), [`s = ${p.n} · ${fmt(p.h)} m = ${fmt(p.n * p.h)} m`], { resultat: true })],
      [`Kontrolle über die Arbeit: Hand ${p.F} N · ${fmt(p.n * p.h)} m = ${fmt(p.F * p.n * p.h)} J. Last ${fmt(FG)} N · ${fmt(p.h)} m = ${fmt(FG * p.h)} J. Geteilt gibt das ${fmt(p.eta)}, also genau η.`, darunter(b(), 150, vergleich([{ v: 1, t: `Hand: ${fmt(p.F * p.n * p.h)} J` }, { v: p.eta, t: `Last: ${fmt(FG * p.h)} J` }]))],
    ], { falle: 'Durch η teilen. Hier ist die Last gesucht, und Reibung macht sie kleiner, also mal η.' });
  },
};
