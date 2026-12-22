// Bild-Erklärungen zur Karte «Arbeit = Kraft mal Weg». Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { dazu, E, gegGes, hebe, mitZeilen as Z, nurBis, tausche } from '../../../core/schritte';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { kraft } from '../../../core/draw/svg';
import * as B from './bilder';
import { FL, HALO, darunter, flaeche, schlepp, schnittweg, vergleich, zylinder } from './erklaerung-bilder';

const g = 9.81;
const rad = (d: number) => (d * Math.PI) / 180;
const G981 = 'g = 9,81 m/s²';

export const SCHRITTE_ARBEIT: SchrittMap = {
  a1: (p) => {
    const W = fmt(p.F * p.s), F = `F = ${p.F} N`, s = `s = ${p.s} m`;
    const b = () => B.schieben({ F, s, W: 'W = ?' });
    const fertig = tausche(b, ['W = ?', `W = ${W} J`]);
    const fl = flaeche({ F: `${p.F} N`, s: `${p.s} m` });
    return E([
      [gegGes(`${f(F)}, ${l(s)}`, `${w('Arbeit W')} in J`), nurBis(b, 'bauteil')],
      [`Die Kraft zeigt nach rechts. Die Kiste bewegt sich auch nach rechts. Beide haben die ${f('gleiche Richtung')}. Darum zählt die ganze Kraft.`, hebe(nurBis(b, 'kraft'), F, s)],
      [`Im Kraft-Weg-Diagramm siehst du die Arbeit als Fläche. Die Kraft bleibt immer gleich, also ist es ein Rechteck: Höhe ${f('F')} mal Breite ${l('s')}.`, darunter(b, FL, fl)],
      [`Einsetzen: ${eq(`${w('W')} = ${f(`${p.F} N`)} · ${l(`${p.s} m`)}`)}. N und m passen schon, du musst nichts umrechnen.`, Z(darunter(b, FL, fl), [`W = F · s = ${p.F} N · ${p.s} m`])],
      [`Resultat: ${eq(w(`W = ${W} N·m = ${W} J`))}`, Z(darunter(fertig, FL, flaeche({ F: `${p.F} N`, s: `${p.s} m`, W: `${W} J` })), [`W = ${W} N·m = ${W} J`], { resultat: true })],
      [`Kontrolle rückwärts: ${W} J : ${p.s} m = ${p.F} N. Das ist wieder die Kraft F. Und 1 N · 1 m ist genau 1 J.`, fertig],
    ]);
  },

  a2: (p) => {
    const FG = p.m * g, W = FG * p.h, h = `h = ${p.h} m`;
    const b = () => B.heben({ h, m: `m = ${p.m} kg`, lines: ['W = ?'], c0: true });
    const fertig = tausche(b, ['W = ?', `W = ${fmt(W)} J`]);
    const fl = (t?: string) => flaeche({ F: `${fmt(FG)} N`, s: `${p.h} m`, weg: 'h', W: t });
    return E([
      [gegGes(`m = ${p.m} kg, ${l(h)}, ${G981}`, `a) ${f('F_G')} in N, b) ${w('W')} in J`), nurBis(b, 'bauteil')],
      [`Der Kran zieht nach oben. Er muss gegen die ${f('Gewichtskraft F_G')} arbeiten. Der Weg in Kraftrichtung ist die Höhe ${l('h')}.`, hebe(nurBis(b, 'kraft'), 'F_G', h)],
      [`Zuerst a), denn ${p.m} kg ist eine Masse, keine Kraft. Mal g wird daraus eine Kraft: ${eq(`${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(FG)} N`)}`)}`, Z(hebe(nurBis(b, 'kraft'), `m = ${p.m} kg`), [`F_G = ${p.m} kg · 9,81 m/s²`, `F_G = ${fmt(FG)} N`], { resultat: true })],
      [`Jetzt b). Beim gleichmässigen Heben bleibt die Kraft gleich. Die Arbeit ist die Rechteckfläche ${f('F_G')} mal ${l('h')}.`, darunter(b, FL, fl())],
      [`Einsetzen: ${eq(`${w('W')} = ${f(`${fmt(FG)} N`)} · ${l(`${p.h} m`)}`)}`, Z(darunter(b, FL, fl()), [`W = F_G · h = ${fmt(FG)} N · ${p.h} m`])],
      [`Resultat: ${eq(w(`W = ${fmt(W)} J = ${fmt(W / 1000)} kJ`))}`, Z(darunter(fertig, FL, fl(`${fmt(W)} J`)), [`W = ${fmt(W)} J`], { resultat: true })],
      [`Kontrolle im Kopf mit g ≈ 10: ${p.m} · 10 · ${p.h} = ${fmt(p.m * 10 * p.h)} J. Dein Resultat liegt knapp darunter. Das passt, denn 9,81 ist etwas kleiner als 10.`, Z(fertig, [`${p.m} · 10 · ${p.h} = ${fmt(p.m * 10 * p.h)} (grob)`])],
    ]);
  },

  abx1: (p) => {
    const F = `F_G = ${p.FG} N`, h = `h = ${fmt(p.h)} m`, W = fmt(p.FG * p.h);
    const b = () => B.lift(p, { lab: 'Gussstück', FG: F });
    const fl = (t?: string) => flaeche({ F: `${p.FG} N`, s: `${fmt(p.h)} m`, weg: 'h', W: t });
    return E([
      [gegGes(`${f(F)}, ${l(h)}`, `${w('Hubarbeit W')} in N·m`), nurBis(b, 'bauteil')],
      [`Das Gussstück bewegt sich nach oben. ${f('F_G')} zeigt nach unten. Der Kran muss also mit genau dieser Kraft dagegen halten.`, hebe(nurBis(b, 'kraft'), F)],
      [`Achtung: Hier steht schon N, nicht kg. ${f('F_G')} ist bereits eine Kraft. Du brauchst g nicht mehr.`, hebe(b, F, h)],
      [`Die Arbeit ist die Fläche im Kraft-Weg-Diagramm: Kraft mal Höhe. Einsetzen: ${eq(`${w('W')} = ${f(`${p.FG} N`)} · ${l(`${fmt(p.h)} m`)}`)}`, Z(darunter(b, FL, fl()), [`W = F_G · h = ${p.FG} N · ${fmt(p.h)} m`])],
      [`Resultat: ${eq(w(`W = ${W} N·m`))}`, Z(darunter(b, FL, fl(`${W} N·m`)), [`W = ${W} N·m`], { resultat: true })],
      [`Kontrolle: Für den ersten Meter brauchst du ${p.FG} N·m. Bei ${fmt(p.h)} m ist es ${fmt(p.h)}-mal so viel, also ${W} N·m.`, Z(b, [`1 m: ${p.FG} N·m`, `${fmt(p.h)} m: ${W} N·m`])],
    ], { falle: 'Mit g multiplizieren, obwohl schon eine Kraft in N gegeben ist.' });
  },

  abx2: (p) => {
    const FN = p.m * g, FR = p.mu * FN, sm = fmt(p.s / 1000), W = (FR * p.s) / 1000, s = `s = ${sm} m`, mu = `μ = ${fmt(p.mu)}`;
    const b = () => B.schieb2({ s: p.s }, { FG: `m = ${p.m} kg`, s, mu });
    const fl = (t?: string) => flaeche({ F: `F_R = ${fmt(FR)} N`, s: `${sm} m`, W: t });
    return E([
      [gegGes(`m = ${p.m} kg, ${l(s)}, ${mu}, ${G981}`, `a) ${f('F_N')} in N, b) ${w('W')} in N·m`), nurBis(b, 'bauteil')],
      [`Der Tisch wird nicht gehoben. Er gleitet nur zur Seite. Darum zählt nicht das Gewicht, sondern die ${f('Reibungskraft F_R')}. Sie bremst entlang des Wegs.`, hebe(nurBis(b, 'kraft'), 'F_R')],
      [`F_R hängt davon ab, wie stark der Tisch auf die Führung drückt. Das ist die ${f('Normalkraft F_N')}. Die Führung ist waagrecht, also F_N = F_G.`, hebe(nurBis(b, 'kraft'), 'F_N')],
      [`a) ${eq(`${f('F_N')} = m · g = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(FN)} N`)}`)}`, Z(hebe(b, 'F_N'), [`F_N = ${p.m} kg · 9,81 m/s²`, `F_N = ${fmt(FN)} N`], { resultat: true })],
      [`Nur ein kleiner Teil davon bremst, nämlich der Anteil μ: ${eq(`${f('F_R')} = ${fmt(p.mu)} · ${fmt(FN)} N = ${f(`${fmt(FR)} N`)}`)}`, Z(hebe(b, 'F_R', mu), [`F_R = μ · F_N = ${fmt(p.mu)} · ${fmt(FN)} N`, `F_R = ${fmt(FR)} N`])],
      [`b) F_R bleibt auf dem ganzen Weg gleich. Die Arbeit ist wieder ein Rechteck: ${eq(`${w('W')} = ${f(`${fmt(FR)} N`)} · ${l(`${sm} m`)}`)}`, Z(darunter(b, FL, fl()), [`W = F_R · s = ${fmt(FR)} N · ${sm} m`])],
      [`Resultat: ${eq(w(`W = ${fmt(W)} N·m`))}. Diese Arbeit wird zu Wärme in der Führung.`, Z(darunter(b, FL, fl(`${fmt(W)} N·m`)), [`W = ${fmt(W)} N·m`], { resultat: true })],
      [`Kontrolle: Heben um ${sm} m würde ${fmt((FN * p.s) / 1000)} N·m brauchen. Mal ${mu.slice(4)} gibt ${fmt(W)} N·m. Schieben ist also viel leichter als Heben.`, darunter(b, 150, vergleich([{ v: 1, t: `heben: ${fmt((FN * p.s) / 1000)} N·m` }, { v: p.mu, t: `schieben: ${fmt(W)} N·m` }]))],
    ]);
  },

  ab1: (p) => {
    const F = `F_G = ${p.FG} N`, h = `h = ${fmt(p.h)} m`, W = p.FG * p.h;
    const b = () => B.lift(p, { lab: 'Maschine', FG: F });
    const fl = (t?: string) => flaeche({ F: `${p.FG} N`, s: `${fmt(p.h)} m`, weg: 'h', W: t });
    return E([
      [gegGes(`${f(F)}, ${l(h)}`, `${w('Hubarbeit W')} in kN·m`), nurBis(b, 'bauteil')],
      [`Der Aufzug hebt die Maschine gegen ihre ${f('Gewichtskraft')}. Der Weg ist die Höhe ${l('h')}. Beide Werte stehen im Bild.`, hebe(nurBis(b, 'kraft'), F, h)],
      [`Einsetzen: ${eq(`${w('W')} = ${f(`${p.FG} N`)} · ${l(`${fmt(p.h)} m`)} = ${fmt(W)} N·m`)}`, Z(darunter(b, FL, fl()), [`W = F_G · h = ${p.FG} N · ${fmt(p.h)} m`, `W = ${fmt(W)} N·m`])],
      [`Einheit anpassen: Gefragt ist kN·m. Kilo heisst tausend, also teilst du durch 1000: ${fmt(W)} : 1000.`, Z(darunter(b, FL, fl(`${fmt(W)} N·m`)), [`1000 N·m = 1 kN·m`, `${fmt(W)} N·m : 1000`])],
      [`Resultat: ${eq(w(`W = ${fmt(W / 1000)} kN·m`))}`, Z(darunter(b, FL, fl(`${fmt(W / 1000)} kN·m`)), [`W = ${fmt(W / 1000)} kN·m`], { resultat: true })],
      [`Kontrolle auf dem anderen Weg: zuerst die Kraft in kN. ${fmt(p.FG / 1000)} kN · ${fmt(p.h)} m = ${fmt(W / 1000)} kN·m. Gleiches Resultat.`, Z(b, [`${fmt(p.FG / 1000)} kN · ${fmt(p.h)} m = ${fmt(W / 1000)} kN·m`])],
    ]);
  },

  ab2: (p) => {
    const mm = p.V * p.rho * 1000, FG = mm * g, W = (FG * p.h) / 1000, h = `h = ${fmt(p.h)} m`, Vt = `V = ${p.V} m³ Beton, ρ = ${fmt(p.rho)} kg/dm³`;
    const b = () => B.beton({ h, V: Vt });
    const fl = (t?: string) => flaeche({ F: `${fmt(FG)} N`, s: `${fmt(p.h)} m`, weg: 'h', W: t });
    return E([
      [gegGes(`V = ${p.V} m³, ρ = ${fmt(p.rho)} kg/dm³, ${l(h)}, ${G981}`, `a) m in kg, b) ${w('W')} in kN·m`), nurBis(b, 'bauteil')],
      [`Für die Hubarbeit brauchst du eine Kraft. Gegeben sind aber nur Volumen und Dichte. Der Weg geht also so: V → m → ${f('F_G')} → ${w('W')}.`, Z(hebe(b, Vt), ['V → m → F_G → W'])],
      [`Einheit anpassen: Die Dichte gilt pro dm³. 1 m³ hat 1000 dm³, also V = ${p.V * 1000} dm³.`, Z(hebe(b, Vt), [`V = ${p.V} m³ = ${p.V * 1000} dm³`])],
      [`a) ${eq(`m = V · ρ = ${p.V * 1000} dm³ · ${fmt(p.rho)} kg/dm³ = <b>${fmt(mm)} kg</b>`)}`, Z(b, [`m = ${p.V * 1000} dm³ · ${fmt(p.rho)} kg/dm³`, `m = ${fmt(mm)} kg`], { resultat: true })],
      [`Der ganze Beton drückt mit seiner Gewichtskraft nach unten: ${eq(`${f('F_G')} = ${fmt(mm)} kg · 9,81 m/s² = ${f(`${fmt(FG)} N`)}`)}`, Z(b, [`F_G = ${fmt(mm)} kg · 9,81 m/s²`, `F_G = ${fmt(FG)} N`])],
      [`b) Die Pumpe hebt ihn um ${l(h)}. Einsetzen: ${eq(`${w('W')} = ${f(`${fmt(FG)} N`)} · ${l(`${fmt(p.h)} m`)}`)}`, Z(darunter(hebe(b, h), FL, fl()), [`W = ${fmt(FG)} N · ${fmt(p.h)} m`])],
      [`Resultat: ${eq(w(`W = ${fmt(W * 1000)} N·m = ${fmt(W)} kN·m`))}`, Z(darunter(b, FL, fl(`${fmt(W)} kN·m`)), [`W = ${fmt(W)} kN·m`], { resultat: true })],
      [`Kontrolle grob: ${fmt(mm / 1000)} t Beton wiegen mit g ≈ 10 rund ${fmt(mm / 100)} kN. Mal ${fmt(p.h)} m gibt etwa ${fmt((mm / 100) * p.h)} kN·m. Das passt.`, Z(b, [`${fmt(mm / 100)} kN · ${fmt(p.h)} m ≈ ${fmt((mm / 100) * p.h)} kN·m`])],
    ]);
  },

  ab3: (p) => {
    const V = (Math.PI / 4) * (p.d / 100) ** 2 * p.L * 10, mm = V * p.rho, FG = mm * g, W = (FG * p.h) / 1000, h = `h = ${fmt(p.h)} m`;
    const d = fmt(p.d / 100, 2), L = fmt(p.L * 10);
    const b = () => B.lift({ h: p.h }, { cyl: true, lab: `ø${p.d} × ${fmt(p.L)} m`, FG: 'F_G = ?' });
    const zyl = zylinder(`d = ${d} dm`, `l = ${L} dm`), mitF = tausche(b, ['F_G = ?', `F_G = ${fmt(FG)} N`]);
    return E([
      [gegGes(`${l(`d = ${p.d} mm`)}, ${l(`l = ${fmt(p.L)} m`)}, ρ = ${fmt(p.rho)} kg/dm³, ${l(h)}, ${G981}`, `a) V in dm³, b) m in kg, c) ${w('W')} in kN·m`), nurBis(b, 'bauteil')],
      [`Der Kran braucht die ${f('Gewichtskraft')}. Die kennst du noch nicht. Du bekommst sie über Volumen und Dichte.`, hebe(nurBis(b, 'kraft'), 'F_G = ?')],
      [`Einheiten zuerst: Die Dichte steht in kg/dm³. Rechne darum die Masse in dm um. 100 mm = 1 dm und 1 m = 10 dm.`, Z(zyl, [`d = ${p.d} mm = ${d} dm`, `l = ${fmt(p.L)} m = ${L} dm`])],
      [`a) Zylinder = Kreisfläche mal Länge: ${eq(`V = π/4 · (${d} dm)² · ${L} dm = <b>${fmt(V)} dm³</b>`)}`, Z(zyl, [`V = π/4 · (${d} dm)² · ${L} dm`, `V = ${fmt(V)} dm³`], { resultat: true })],
      [`b) Jeder dm³ wiegt ${fmt(p.rho)} kg: ${eq(`m = ${fmt(V)} dm³ · ${fmt(p.rho)} kg/dm³ = <b>${fmt(mm)} kg</b>`)}`, Z(zyl, [`m = ${fmt(V)} dm³ · ${fmt(p.rho)} kg/dm³`, `m = ${fmt(mm)} kg`], { resultat: true })],
      [`c) Jetzt am Kran: ${eq(`${f('F_G')} = ${fmt(mm)} kg · 9,81 m/s² = ${f(`${fmt(FG)} N`)}`)}. Mit dieser Kraft zieht das Seil nach oben.`, hebe(mitF, `F_G = ${fmt(FG)} N`)],
      [`Mal die Höhe: ${eq(`${w('W')} = ${f(`${fmt(FG)} N`)} · ${l(`${fmt(p.h)} m`)} = ${w(`${fmt(W)} kN·m`)}`)}`, Z(darunter(mitF, FL, flaeche({ F: `${fmt(FG)} N`, s: `${fmt(p.h)} m`, weg: 'h', W: `${fmt(W)} kN·m` })), [`W = ${fmt(W)} kN·m`], { resultat: true })],
      [`Kontrolle: Ein Quader ${d} · ${d} · ${L} dm hätte ${fmt((p.d / 100) ** 2 * p.L * 10)} dm³. Der Zylinder füllt davon rund 79 %, also ${fmt(V)} dm³. Das stimmt.`, Z(zyl, [`${fmt((p.d / 100) ** 2 * p.L * 10)} dm³ · 0,785 = ${fmt(V)} dm³`])],
    ]);
  },

  ab4: (p) => {
    const FR = p.mu * p.FG, sm = fmt(p.s / 1000, 3), W = (FR * p.s) / 1000, F = `F_G = ${p.FG} N`, mu = `μ = ${fmt(p.mu)}`, s = `s = ${p.s} mm`;
    const b = () => B.schieb2({ s: p.s }, { FG: F, mu });
    const fertig = tausche(b, ['F_R', `${fmt(FR)} N`]);
    const fl = (t?: string) => flaeche({ F: `${fmt(FR)} N`, s: `${sm} m`, W: t });
    return E([
      [gegGes(`${f(F)}, ${l(s)}, ${mu}`, `a) ${f('F_R')} in N, b) ${w('W')} in N·m`), nurBis(b, 'bauteil')],
      [`Die Einheit drückt mit ${f('F_G')} auf die Führung. Die Führung drückt mit ${f('F_N')} zurück. Sie ist waagrecht, also sind beide gleich gross.`, hebe(nurBis(b, 'kraft'), F, 'F_N')],
      [`a) Der Anteil μ davon bremst: ${eq(`${f('F_R')} = ${fmt(p.mu)} · ${p.FG} N = ${f(`${fmt(FR)} N`)}`)}`, Z(hebe(fertig, `${fmt(FR)} N`), [`F_R = μ · F_G = ${fmt(p.mu)} · ${p.FG} N`, `F_R = ${fmt(FR)} N`], { resultat: true })],
      [`b) Der Antrieb schiebt gegen diese Kraft an. Für N·m muss der Weg in m stehen: ${l(`${p.s} mm : 1000 = ${sm} m`)}.`, Z(hebe(b, s), [`s = ${p.s} mm : 1000 = ${sm} m`])],
      [`Einsetzen: ${eq(`${w('W')} = ${f(`${fmt(FR)} N`)} · ${l(`${sm} m`)}`)}. Das ist die Fläche im Diagramm.`, Z(darunter(fertig, FL, fl()), [`W = F_R · s = ${fmt(FR)} N · ${sm} m`])],
      [`Resultat: ${eq(w(`W = ${fmt(W)} N·m`))}`, Z(darunter(fertig, FL, fl(`${fmt(W)} N·m`)), [`W = ${fmt(W)} N·m`], { resultat: true })],
      [`Kontrolle: Für einen ganzen Meter wären es ${fmt(FR)} N·m. Der Weg ist nur ${sm} m, also muss das Resultat kleiner sein. ${fmt(W)} N·m passt.`, Z(fertig, [`1 m: ${fmt(FR)} N·m`, `${sm} m: ${fmt(W)} N·m`])],
    ]);
  },

  ab6: (p) => {
    const U = p.l / p.f, um = (Math.PI * p.d) / 1000, s = um * U, W = p.Fc * s, F = `F_c = ${p.Fc} N`, dm = fmt(p.d / 1000, 3);
    const b = () => B.drehV(p);
    const sw = (st: string) => schnittweg({ u: `Umfang = π · d = ${fmt(um, 3)} m`, n: `${fmt(U)} Umdrehungen`, s: st });
    return E([
      [gegGes(`${f(F)}, ${l(`l = ${p.l} mm`)}, ${l(`d = ${p.d} mm`)}, f = ${fmt(p.f)} mm pro Umdrehung`, `a) Umdrehungen, b) ${l('Schnittweg s')} in m, c) ${w('W')} in W·h`), nurBis(b, 'bauteil')],
      [`Die ${f('Schnittkraft F_c')} wirkt am Umfang der Welle. Arbeit ist Kraft mal Weg in Kraftrichtung. Du brauchst also den Weg am Umfang, nicht die Länge der Welle.`, hebe(nurBis(b, 'kraft'), F)],
      [`a) Pro Umdrehung rückt der Meissel nur ${fmt(p.f)} mm vor. Wie oft passt das in die Länge? ${eq(`${l(`${p.l} mm`)} : ${fmt(p.f)} mm = <b>${fmt(U)} Umdrehungen</b>`)}`, Z(hebe(b, `l = ${p.l} mm`), [`${p.l} mm : ${fmt(p.f)} mm = ${fmt(U)}`], { resultat: true })],
      [`b) Eine Umdrehung ist ein Umfang: ${eq(`π · ${dm} m = ${l(`${fmt(um, 3)} m`)}`)}. Lege alle Umfänge aneinander, dann hast du den Schnittweg.`, sw('s = ?')],
      [`${eq(`${l('s')} = π · ${dm} m · ${fmt(U)} = ${l(`${fmt(s)} m`)}`)}`, Z(sw(`s = ${fmt(s)} m`), [`s = π · ${dm} m · ${fmt(U)}`, `s = ${fmt(s)} m`], { resultat: true })],
      [`c) Jetzt Kraft mal Weg: ${eq(`${w('W')} = ${f(`${p.Fc} N`)} · ${l(`${fmt(s)} m`)} = ${fmt(W)} N·m`)}`, Z(darunter(b, FL, flaeche({ F: `${p.Fc} N`, s: `${fmt(s)} m` })), [`W = F_c · s = ${p.Fc} N · ${fmt(s)} m`, `W = ${fmt(W)} N·m`])],
      [`Einheit: 1 N·m = 1 W·s. Eine Stunde hat 3600 s, also ${eq(`${w('W')} = ${fmt(W)} : 3600 = ${w(`${fmt(W / 3600)} W·h`)}`)}`, Z(darunter(b, FL, flaeche({ F: `${p.Fc} N`, s: `${fmt(s)} m`, W: `${fmt(W / 3600)} W·h` })), [`${fmt(W)} W·s : 3600`, `W = ${fmt(W / 3600)} W·h`], { resultat: true })],
      [`Kontrolle: Der Umfang ist gut 3-mal so lang wie d. 3 · ${dm} m · ${fmt(U)} = ${fmt((3 * p.d * U) / 1000)} m. Das liegt knapp unter ${fmt(s)} m, also stimmt der Weg.`, Z(sw(`s = ${fmt(s)} m`), [`3 · ${dm} m · ${fmt(U)} ≈ ${fmt((3 * p.d * U) / 1000)} m`])],
    ], { falle: 'Die Länge der Welle als Weg nehmen. Die Schneide läuft aber bei jeder Umdrehung einmal um den ganzen Umfang.' });
  },

  ca1: (p) => {
    const H = p.n * p.hs, W = p.m * g * H, kWh = W / 3.6e6, N = 1 / (kWh * p.pr), h = `h = ${H} m`, m = `m = ${p.m} kg`;
    const b = () => B.lift({ h: H }, { lab: 'du', FG: m, h });
    const fl = (t?: string) => flaeche({ F: `${fmt(p.m * g)} N`, s: `${H} m`, weg: 'h', W: t });
    return E([
      [gegGes(`${m}, ${p.n} Stockwerke zu ${l(`${p.hs} m`)}, Strom ${fmt(p.pr, 2)} Fr. pro kW·h, ${G981}`, `a) ${w('W')} in kJ, b) ${w('W')} in W·h, c) Anzahl für 1 Fr.`), nurBis(b, 'bauteil')],
      [`Du hebst dich selbst. Darum zählt nur die Höhe, nicht die Länge der Treppe: ${eq(`${l('h')} = ${p.n} · ${p.hs} m = ${l(`${H} m`)}`)}`, hebe(nurBis(b, 'kraft'), h)],
      [`a) ${eq(`${w('W')} = m · g · h = ${p.m} kg · 9,81 m/s² · ${H} m = ${fmt(W)} N·m = ${w(`${fmt(W / 1000)} kJ`)}`)}`, Z(darunter(b, FL, fl(`${fmt(W / 1000)} kJ`)), [`W = ${p.m} kg · 9,81 m/s² · ${H} m`, `W = ${fmt(W / 1000)} kJ`], { resultat: true })],
      [`b) Eine Stunde hat 3600 Sekunden. Darum ist 1 W·h = 3600 W·s = 3600 N·m: ${eq(`${fmt(W)} : 3600 = ${w(`${fmt(W / 3600, 2)} W·h`)}`)}`, Z(darunter(b, FL, fl(`${fmt(W / 3600, 2)} W·h`)), [`${fmt(W)} N·m : 3600`, `W = ${fmt(W / 3600, 2)} W·h`], { resultat: true })],
      [`c) Der Preis gilt für 1 kW·h = 1000 W·h. Also umrechnen: ${fmt(W / 3600, 2)} W·h = ${fmt(kWh, 4)} kW·h.`, Z(b, [`${fmt(W / 3600, 2)} W·h : 1000 = ${fmt(kWh, 4)} kW·h`])],
      [`Eine Treppe ist als Strom wert: ${eq(`${fmt(kWh, 4)} kW·h · ${fmt(p.pr, 2)} Fr. = ${fmt(kWh * p.pr, 5)} Fr.`)}`, Z(b, [`${fmt(kWh, 4)} · ${fmt(p.pr, 2)} Fr. = ${fmt(kWh * p.pr, 5)} Fr.`])],
      [`Wie oft passt das in 1 Fr.? ${eq(`1 Fr. : ${fmt(kWh * p.pr, 5)} Fr. = <b>${fmt(N)} Mal</b>`)} (mit den genauen Werten im Rechner)`, Z(darunter(b, 150, vergleich([{ v: 1, t: `1 Fr. Strom = ${fmt(1 / p.pr)} kW·h` }, { v: 0.002, t: `einmal hinauf = ${fmt(kWh, 4)} kW·h` }])), [`1 Fr. : ${fmt(kWh * p.pr, 5)} Fr. = ${fmt(N)}`], { resultat: true })],
      [`Kontrolle auf dem anderen Weg: 1 Fr. kauft 1 : ${fmt(p.pr, 2)} = ${fmt(1 / p.pr)} kW·h, das sind ${fmt(1000 / p.pr)} W·h. Geteilt durch ${fmt(W / 3600, 2)} W·h gibt wieder rund ${fmt(N)} Mal.`, darunter(b, 150, vergleich([{ v: 1, t: `1 Fr. Strom = ${fmt(1 / p.pr)} kW·h` }, { v: 0.002, t: `einmal hinauf = ${fmt(kWh, 4)} kW·h` }]))],
    ]);
  },

  a7: (p) => {
    const FG = p.m * g, W = FG * p.h, h = `h = ${p.h} m`, m = `m = ${p.m} kg`;
    const b = () => B.heben({ h, m, lines: ['W = ?'], c0: true });
    return E([
      [gegGes(`${m}, ${l(h)}, ${G981}. Noah rechnet W = m · h = ${p.m * p.h} N·m`, `a) der Fehler, b) ${w('W')} richtig`), nurBis(b, 'bauteil')],
      [`Prüfe zuerst die Einheit von Noah: kg mal m gibt kg·m. Er schreibt aber N·m. Das passt nicht zusammen. In seiner Rechnung fehlt die Kraft.`, Z(hebe(nurBis(b, 'mass'), m), [`kg · m ist nicht N·m`])],
      [`Beim Heben ist die Kraft die ${f('Gewichtskraft F_G')}, also m · g. a) Noah hat <b>g vergessen</b> und die Masse als Kraft genommen.`, hebe(nurBis(b, 'kraft'), 'F_G')],
      [`Die Höhe hat er richtig in m eingesetzt. Auch «mal» ist richtig. Nur die Kraft muss er zuerst rechnen: ${eq(`${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(FG)} N`)}`)}`, Z(hebe(b, 'F_G'), [`F_G = ${p.m} kg · 9,81 m/s²`, `F_G = ${fmt(FG)} N`])],
      [`b) Einsetzen: ${eq(`${w('W')} = ${f(`${fmt(FG)} N`)} · ${l(`${p.h} m`)} = ${w(`${fmt(W)} N·m`)}`)}`, Z(darunter(tausche(b, ['W = ?', `W = ${fmt(W)} N·m`]), FL, flaeche({ F: `${fmt(FG)} N`, s: `${p.h} m`, weg: 'h', W: `${fmt(W)} N·m` })), [`W = ${fmt(FG)} N · ${p.h} m`, `W = ${fmt(W)} N·m`], { resultat: true })],
      [`Kontrolle: ${fmt(W)} : ${p.m * p.h} = 9,81. Genau dieser Faktor g fehlte bei Noah. Sein Wert war fast 10-mal zu klein.`, darunter(tausche(b, ['W = ?', `W = ${fmt(W)} N·m`]), 150, vergleich([{ v: 1, t: `richtig: ${fmt(W)} N·m` }, { v: 1 / g, t: `Noah: ${p.m * p.h}`, farbe: '#8a93a0' }]))],
    ]);
  },

  as1: (p) => {
    const Fs = p.F * Math.cos(rad(p.al)), W = Fs * p.s, F = `F = ${p.F} N`, al = `α = ${p.al}°`, s = `s = ${p.s} m`;
    const b = () => B.deichsel({ al: p.al }, { F, Fs: 'F_s = ?', s, al });
    const nurF = dazu(b, (q) => { // ohne Teilkraft: erst die ganze Zugkraft zeigen
      Array.from(q.children).filter((e) => e.textContent?.startsWith('F') && /=\s?\?/.test(e.textContent)).forEach((e) => { e.previousElementSibling?.remove(); e.remove(); });
    });
    const fertig = tausche(b, ['F_s = ?', `F_s = ${fmt(Fs, 1)} N`]);
    const senkrecht = dazu(fertig, (q) => { const h = 140 * Math.sin(rad(p.al)); kraft(q, 310, 194, 310, 194 - h, 'F · sin α', 304, Math.min(186 - h, 106), { 'font-size': 17, 'text-anchor': 'end', ...HALO }); });
    return E([
      [gegGes(`${f(F)}, ${al}, ${l(s)}`, `a) ${f('F_s')} in N, b) ${w('W')} in kJ, c) die Teilkraft ohne Arbeit`), nurBis(b, 'bauteil')],
      [`Die Zugkraft zeigt schräg nach oben, der Wagen rollt aber waagrecht. Darum darfst du hier nicht einfach F · s rechnen.`, hebe(nurF, F)],
      [`Zerlege F. Der Schatten von F auf den Weg ist die ${f('Teilkraft F_s')}. Sie liegt direkt am Winkel α an. Zur anliegenden Seite gehört der Cosinus.`, hebe(b, 'F_s = ?', al)],
      [`a) ${eq(`${f('F_s')} = ${p.F} N · cos ${p.al}° = ${f(`${fmt(Fs, 1)} N`)}`)}`, Z(fertig, [`F_s = F · cos α = ${p.F} N · cos ${p.al}°`, `F_s = ${fmt(Fs, 1)} N`], { resultat: true })],
      [`b) F_s und der Weg haben jetzt die gleiche Richtung. Also normal rechnen: ${eq(`${w('W')} = ${f(`${fmt(Fs, 1)} N`)} · ${l(`${p.s} m`)} = ${fmt(W, 0)} J`)}`, Z(darunter(hebe(fertig, s), FL, flaeche({ F: `${fmt(Fs, 1)} N`, s: `${p.s} m` })), [`W = F_s · s = ${fmt(Fs, 1)} N · ${p.s} m`])],
      [`J : 1000 = kJ. Resultat: ${eq(w(`W = ${fmt(W / 1000, 2)} kJ`))}`, Z(darunter(fertig, FL, flaeche({ F: `${fmt(Fs, 1)} N`, s: `${p.s} m`, W: `${fmt(W / 1000, 2)} kJ` })), [`W = ${fmt(W / 1000, 2)} kJ`], { resultat: true })],
      [`c) Die <b>Teilkraft senkrecht zum Weg</b> zieht nur nach oben. In dieser Richtung bewegt sich der Wagen nicht. Kein Weg heisst keine Arbeit.`, senkrecht],
      [`Kontrolle: F_s muss kleiner als F sein, denn F ist die schräge, längste Seite. ${fmt(Fs, 1)} N ist kleiner als ${p.F} N. Das stimmt.`, senkrecht],
    ], { falle: 'F · s rechnen, obwohl die Kraft schräg zieht. Nur der Anteil in Wegrichtung zählt.' });
  },

  as2: (p) => {
    const Fs = (p.W * 1000) / p.s, F = Fs / Math.cos(rad(p.al)), al = `α = ${p.al}°`, s = `s = ${p.s} m`;
    const b = schlepp(p.al, { F: 'F = ?', Fs: 'F_s = ?', al, s });
    const c = schlepp(p.al, { F: 'F = ?', Fs: `F_s = ${fmt(Fs, 1)} N`, al, s }), d = schlepp(p.al, { F: `F = ${fmt(F, 1)} N`, Fs: `F_s = ${fmt(Fs, 1)} N`, al, s });
    return E([
      [gegGes(`${w(`W = ${fmt(p.W, 1)} kW·s`)}, ${l(s)}, ${al}`, `a) ${f('F_s')} in N, b) ${f('F')} im Seil in N`), schlepp(p.al, { s })],
      [`Deine Skizze: Das Seil zieht schräg nach vorne oben. Die Fahrerin fährt aber dem Hang entlang. Zwischen Seil und Hang liegt α.`, schlepp(p.al, { F: 'F = ?', al, s })],
      [`Nur die ${f('Teilkraft F_s')} zeigt in Fahrtrichtung. Nur sie verrichtet Arbeit. Darum kommst du von der Arbeit zuerst auf F_s, erst danach auf F.`, hebe(b, 'F_s = ?')],
      [`Einheit anpassen: 1 W·s = 1 J = 1 N·m. Also ${eq(`${w('W')} = ${fmt(p.W, 1)} kW·s = ${fmt(p.W * 1000, 0)} N·m`)}`, Z(b, [`W = ${fmt(p.W, 1)} kW·s = ${fmt(p.W * 1000, 0)} N·m`])],
      [`a) W = F_s · s umstellen, beide Seiten durch s: ${eq(`${f('F_s')} = ${fmt(p.W * 1000, 0)} N·m : ${p.s} m = ${f(`${fmt(Fs, 1)} N`)}`)}`, Z(c, [`F_s = W : s = ${fmt(p.W * 1000, 0)} N·m : ${p.s} m`, `F_s = ${fmt(Fs, 1)} N`], { resultat: true })],
      [`b) F_s liegt am Winkel α an, F ist die lange Seite: F_s = F · cos α. Teile durch cos α: ${eq(`${f('F')} = ${fmt(Fs, 1)} N : cos ${p.al}°`)}`, Z(hebe(c, al), [`F = F_s : cos α = ${fmt(Fs, 1)} N : cos ${p.al}°`])],
      [`Resultat: ${eq(f(`F = ${fmt(F, 1)} N`))}`, Z(d, [`F = ${fmt(F, 1)} N`], { resultat: true })],
      [`Kontrolle rückwärts: ${fmt(F, 1)} N · cos ${p.al}° · ${p.s} m = ${fmt(p.W * 1000, 0)} N·m. Und die Seilkraft ist grösser als F_s, wie im Bild.`, Z(d, [`${fmt(F, 1)} N · cos ${p.al}° = ${fmt(Fs, 1)} N`])],
    ]);
  },
};
