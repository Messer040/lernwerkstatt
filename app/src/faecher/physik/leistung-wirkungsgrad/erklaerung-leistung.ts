// Bild-Erklärungen zur Karte «Leistung = Arbeit pro Zeit» (P = W : t, P = F · v).
import type { SchrittMap } from '../../../core/erklaerung';
import { C } from '../../../core/draw/svg';
import { E, gegGes, hebe, nurBis, tausche } from '../../../core/schritte';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { R, d2, d3, g, kon, res, schrift, zei } from './erklaerung-hilfe';

/** Hubbild: h, Masse, Zeilen rechts. FG = Wert der Gewichtskraft als magenta Zeile (am Pfeil hätte er keinen Platz). */
const hub = (h: string, lines: string[], o: { m?: string; FG?: string } = {}) => () => {
  const s = B.heben({ h, m: o.m, lines: o.FG ? [...lines, o.FG] : lines, c0: true });
  if (o.FG) { s.lastElementChild!.setAttribute('fill', C.F); s.lastElementChild!.setAttribute('font-weight', '600'); }
  return s;
};

export const LEISTUNG: SchrittMap = {
  p1: (p) => {
    const P = p.W / p.t, W = fmt(p.W);
    const b = hub('h', [`W = ${W} J`, `t = ${p.t} s`, 'P = ?']), fertig = hub('h', [`W = ${W} J`, `t = ${p.t} s`, `P = ${fmt(P)} W`]);
    return E([
      [gegGes(`${w(`W = ${W} J`)}, t = ${p.t} s`, `${w('Leistung P')} in W`), nurBis(b, 'mass')],
      [`Das Hubwerk zieht die Last um ${l('h')} nach oben. Dabei verrichtet es die ${w('Arbeit W')}. Diese Arbeit ist schon gegeben. Du musst sie nicht mehr berechnen.`, hebe(b, `W = ${W} J`)],
      [`Leistung heisst: Wie viel Arbeit schafft das Hubwerk in jeder Sekunde? Darum teilst du die Arbeit durch die Zeit.`, hebe(b, `t = ${p.t} s`)],
      [`Einheiten prüfen: Die Arbeit steht in J, die Zeit in s. J : s = W (Watt). Du musst nichts umrechnen.`, zei(b, 'J : s = W')],
      [`Einsetzen: ${eq(`${w('P')} = ${w(`${W} J`)} : ${p.t} s`)}`, zei(b, `P = W : t = ${W} J : ${p.t} s`)],
      [`Resultat: ${eq(w(`P = ${fmt(P)} W`))}`, res(fertig, `P = ${W} J : ${p.t} s`, `P = ${fmt(P)} W`)],
      [`Kontrolle rückwärts: ${fmt(P)} W · ${p.t} s = ${kon(R(P) * p.t, p.W, 'J')}. Das ist wieder die Arbeit W.`, fertig],
    ], { falle: 'Zweimal der Buchstabe W: Vor dem Gleichheitszeichen ist W die Arbeit. Hinter der Zahl ist W die Einheit Watt.' });
  },

  p2: (p) => {
    const W = p.m * g * p.h, P = W / p.t, m = `m = ${p.m} kg`, h = `h = ${p.h} m`;
    const b = hub(h, ['P = ?', `t = ${p.t} s`], { m }), b2 = hub(h, ['P = ?', `t = ${p.t} s`, `W = ${fmt(W)} J`], { m });
    const fertig = hub(h, [`P = ${d2(P / 1000)} kW`, `t = ${p.t} s`, `W = ${fmt(W)} J`], { m });
    return E([
      [gegGes(`${m}, ${l(h)}, t = ${p.t} s, g = 9,81 m/s²`, `a) ${w('Hubarbeit W')} in J, b) ${w('Leistung P')} in kW`), nurBis(b, 'mass')],
      [`Der Kran zieht gegen die ${f('Gewichtskraft F_G')}. Sie ist ${eq(`${f('F_G')} = m · g`)}. Der Weg ist die Höhe ${l('h')}. Kraft mal Weg gibt die Arbeit.`, hebe(nurBis(b, 'kraft'), 'F_G', h)],
      [`a) Einsetzen: ${eq(`${w('W')} = ${p.m} kg · 9,81 m/s² · ${l(`${p.h} m`)} = ${w(`${fmt(W)} J`)}`)}`, res(b2, 'W = m · g · h', `W = ${p.m} kg · 9,81 m/s² · ${p.h} m`, `W = ${fmt(W)} J`)],
      [`Für die Arbeit war die Zeit egal. Für die Leistung zählt sie: Der Kran schafft diese Arbeit in ${p.t} s. Also teilst du durch t.`, hebe(b2, `t = ${p.t} s`)],
      [`b) Einsetzen: ${eq(`${w('P')} = ${fmt(W)} J : ${p.t} s = ${fmt(P)} W`)}`, zei(b2, `P = W : t = ${fmt(W)} J : ${p.t} s`, `P = ${fmt(P)} W`)],
      [`Einheit anpassen: Gefragt sind kW. 1 kW = 1000 W, also durch 1000 teilen. ${eq(w(`P = ${d2(P / 1000)} kW`))}`, res(fertig, `P = ${fmt(P)} W : 1000`, `P = ${d2(P / 1000)} kW`)],
      [`Kontrolle mit dem zweiten Weg P = F · v: ${f(`F_G = ${fmt(p.m * g)} N`)}, v = ${p.h} m : ${p.t} s = ${d3(p.h / p.t)} m/s. Das gibt ${kon(R(p.m * g) * R(p.h / p.t, 3), P, 'W')}.`, fertig],
    ]);
  },

  p3: (p) => {
    const F = `F = ${p.F} N`, v = `v = ${fmt(p.v, 1)} m/s`, P = p.F * p.v;
    const b0 = () => B.band({ F, v }), b = schrift(b0, 505, 170, 'P = ?'), fertig = schrift(b0, 505, 170, `P = ${fmt(P)} W`);
    return E([
      [gegGes(`${f(F)}, ${w(v)}`, `${w('Leistung P')} in W`), nurBis(b0, 'bauteil')],
      [`Das Band zieht die Kiste mit der ${f('Kraft F')} nach rechts. Die Kiste bewegt sich auch nach rechts. Kraft und Weg haben die gleiche Richtung.`, hebe(b0, F)],
      [`Eine Zeit ist nicht gegeben, aber die ${w('Geschwindigkeit v')}. Sie sagt: So viele Meter in jeder Sekunde. In 1 s ist der Weg hier ${fmt(p.v, 1)} m.`, hebe(b, v)],
      [`Aus ${eq(`${w('P')} = ${f('F')} · ${l('s')} : t`)} wird so ${eq(`${w('P')} = ${f('F')} · ${w('v')}`)}. Denn s : t ist die Geschwindigkeit.`, zei(b, 'P = F · s : t = F · v')],
      [`Einsetzen: ${eq(`${w('P')} = ${f(`${p.F} N`)} · ${w(`${fmt(p.v, 1)} m/s`)}`)}. N · m/s = J/s = W.`, zei(b, `P = ${p.F} N · ${fmt(p.v, 1)} m/s`)],
      [`Resultat: ${eq(w(`P = ${fmt(P)} W`))}`, res(fertig, `P = ${p.F} N · ${fmt(p.v, 1)} m/s`, `P = ${fmt(P)} W`)],
      [`Kontrolle über die Arbeit in 1 s: ${p.F} N · ${fmt(p.v, 1)} m = ${fmt(P)} J. ${fmt(P)} J in 1 s sind ${fmt(P)} W.`, fertig],
    ]);
  },

  p7: (p) => {
    const P = p.W / p.t, W = fmt(p.W), z = [`W = ${W} J`, `t = ${p.t} s`];
    const b = hub('h', [...z, 'P = ?']), fertig = hub('h', [...z, `P = ${fmt(P)} W`]);
    return E([
      [`${gegGes(`${w(`W = ${W} J`)}, t = ${p.t} s`, `a) der Fehler von Mia, b) die richtige ${w('Leistung P')}`)}`, nurBis(b, 'mass')],
      [`Prüfe zuerst die Einheit. Mia rechnet J · s. Eine Leistung hat aber die Einheit J/s = W. Das passt nicht zusammen.`, zei(hebe(b, z[0]), 'Mia: J · s', 'richtig: J : s = W')],
      [`Denke auch mit: Braucht das Hubwerk länger, leistet es weniger. Bei Mia würde P mit mehr Zeit grösser. Das kann nicht stimmen.`, hebe(b, z[1])],
      [`a) Der Fehler: Mia hat multipliziert. Leistung ist Arbeit <b>durch</b> Zeit. Minuten oder kJ ändern daran nichts.`, zei(b, 'P = W : t')],
      [`b) Einsetzen: ${eq(`${w('P')} = ${w(`${W} J`)} : ${p.t} s`)}`, zei(b, `P = W : t = ${W} J : ${p.t} s`)],
      [`Resultat: ${eq(w(`P = ${fmt(P)} W`))}`, res(fertig, `P = ${W} J : ${p.t} s`, `P = ${fmt(P)} W`)],
      [`Kontrolle rückwärts: ${fmt(P)} J pro Sekunde · ${p.t} s = ${kon(R(P) * p.t, p.W, 'J')}. Das ist die gegebene Arbeit.`, fertig],
    ]);
  },

  p8: (p) => {
    const W = p.m * 10 * p.h, P = W / p.t, G = (p.m * g * p.h) / p.t, tx = { m: `m = ${p.m} kg`, h: `h = ${p.h} m`, t: `t = ${p.t} s` };
    const b = () => B.treppe(tx), fertig = tausche(b, ['P = ?', `P ≈ ${fmt(P)} W`]);
    return E([
      [gegGes(`${tx.m}, ${l(tx.h)}, ${tx.t}, g ≈ 10 m/s²`, `${w('Leistung P')} geschätzt, in W`), nurBis(b, 'bauteil')],
      [`Die Person hebt ihr eigenes Gewicht. Es zählt nur die ${l('Höhe h')}. Wie schräg die Treppe ist, spielt keine Rolle.`, hebe(b, tx.h)],
      [`Zuerst das Gewicht im Kopf: ${p.m} kg · 10 m/s² = ${f(`${p.m * 10} N`)}. Mit g ≈ 10 hängst du nur eine Null an.`, zei(hebe(b, tx.m), `F_G ≈ ${p.m} · 10 = ${p.m * 10} N`)],
      [`Dann die Hubarbeit: ${eq(`${w('W')} ≈ ${p.m * 10} N · ${l(`${p.h} m`)} = ${w(`${W} J`)}`)}`, zei(b, `W ≈ ${p.m * 10} N · ${p.h} m = ${W} J`)],
      [`Jetzt durch die Zeit: ${eq(`${w('P')} ≈ ${W} J : ${p.t} s ≈ ${w(`${fmt(P)} W`)}`)}`, res(fertig, `P ≈ ${W} J : ${p.t} s`, `P ≈ ${fmt(P)} W`)],
      [`Kontrolle mit g = 9,81 m/s²: ${eq(`${w('P')} = ${p.m} · 9,81 · ${p.h} : ${p.t} = ${fmt(G)} W`)}. Deine Schätzung liegt nur 2 % höher. Das reicht.`, res(fertig, 'geschätzt mit g ≈ 10 m/s²', `genau: P = ${fmt(G)} W`)],
    ], { alltag: 'Ein Wasserkocher hat etwa 2000 W. Auf der Treppe leistest du nur einen Teil davon, und das nur kurze Zeit.' });
  },

  p10: (p) => {
    const ms = p.kmh / 3.6, P = p.P * 1000, F = P / ms;
    const b = () => B.auto({ v: `v = ${p.kmh} km/h`, m: `P = ${p.P} kW`, W: 'F = ?' });
    const b2 = tausche(b, [`v = ${p.kmh} km/h`, `v = ${fmt(ms)} m/s`]), fertig = tausche(b2, ['F = ?', `F = ${fmt(F)} N`]);
    return E([
      [gegGes(`${w(`P = ${p.P} kW`)}, ${w(`v = ${p.kmh} km/h`)}`, `a) ${w('v')} in m/s, b) ${f('Antriebskraft F')} in N`), nurBis(b, 'bauteil')],
      [`a) Zuerst die ${w('Geschwindigkeit')}. 1 km sind 1000 m, 1 h sind 3600 s. Darum teilst du km/h durch 3,6. ${eq(`${w('v')} = ${p.kmh} : 3,6 = ${w(`${fmt(ms)} m/s`)}`)}`, zei(hebe(b2, `v = ${fmt(ms)} m/s`), `v = ${p.kmh} : 3,6 = ${fmt(ms)} m/s`)],
      [`b) Das Auto fährt gleichmässig. Dann gilt ${eq(`${w('P')} = ${f('F')} · ${w('v')}`)}. Leistung und Tempo kennst du, die Kraft fehlt.`, hebe(b2, 'F = ?')],
      [`Umstellen: Beide Seiten durch ${w('v')} teilen. Dann steht F allein: ${eq(`${f('F')} = ${w('P')} : ${w('v')}`)}`, zei(b2, 'P = F · v', 'F = P : v')],
      [`Einheit anpassen: Für N brauchst du die Leistung in W. ${eq(`${p.P} kW · 1000 = ${fmt(P)} W`)}`, zei(hebe(b2, `P = ${p.P} kW`), `P = ${p.P} kW = ${fmt(P)} W`)],
      [`Einsetzen: ${eq(`${f('F')} = ${fmt(P)} W : ${fmt(ms)} m/s = ${f(`${fmt(F)} N`)}`)}`, res(fertig, `F = ${fmt(P)} W : ${fmt(ms)} m/s`, `F = ${fmt(F)} N`)],
      [`Kontrolle rückwärts: ${fmt(F)} N · ${fmt(ms)} m/s = ${kon(R(F) * ms, P, 'W')}. Fährt das Auto bei gleicher Leistung schneller, wird F kleiner.`, fertig],
    ]);
  },

  p25: (p) => {
    const FG = p.m * 1000 * g, v = p.s / p.t, P = FG * v, s = `s = ${fmt(p.s)} m`, t = `t = ${fmt(p.t)} s`, m = `m = ${fmt(p.m)} t`, P2 = p.m * 1000 * 9.81 * p.s;
    const b = hub(s, ['P = ?', t], { m }), b1 = hub(s, ['P = ?', t], { m, FG: `F_G = ${fmt(FG)} N` });
    const b2 = hub(s, ['P = ?', t, `v = ${d3(v)} m/s`], { m, FG: `F_G = ${fmt(FG)} N` }), fertig = hub(s, [`P = ${fmt(P)} W`, t, `v = ${d3(v)} m/s`], { m, FG: `F_G = ${fmt(FG)} N` });
    return E([
      [gegGes(`${m}, ${l(s)}, ${t}, g = 9,81 m/s²`, `a) ${f('F_G')}, b) ${w('v')}, c) ${w('P')}`), nurBis(b, 'mass')],
      [`a) Der Kran muss die ${f('Gewichtskraft')} halten. Die Masse steht in t. Für N brauchst du kg: ${fmt(p.m)} t = ${fmt(p.m * 1000)} kg.`, zei(hebe(nurBis(b, 'kraft'), m), `m = ${fmt(p.m)} t = ${fmt(p.m * 1000)} kg`)],
      [`${eq(`${f('F_G')} = m · g = ${fmt(p.m * 1000)} kg · 9,81 m/s² = ${f(`${fmt(FG)} N`)}`)}`, res(b1, `F_G = ${fmt(p.m * 1000)} kg · 9,81 m/s²`, `F_G = ${fmt(FG)} N`)],
      [`b) Die Last steigt gleichmässig. Darum ist ${w('v')} einfach Weg durch Zeit: ${eq(`${w('v')} = ${l(`${fmt(p.s)} m`)} : ${fmt(p.t)} s = ${w(`${d3(v)} m/s`)}`)}`, res(hebe(b2, s, t), `v = s : t = ${fmt(p.s)} m : ${fmt(p.t)} s`, `v = ${d3(v)} m/s`)],
      [`c) Jetzt hast du Kraft und Geschwindigkeit. Beide zeigen auf derselben Linie. Also gilt ${eq(`${w('P')} = ${f('F')} · ${w('v')}`)}.`, hebe(b2, `F_G = ${fmt(FG)} N`, `v = ${d3(v)} m/s`)],
      [`Einsetzen: ${eq(`${w('P')} = ${f(`${fmt(FG)} N`)} · ${w(`${fmt(v, 4)} m/s`)} = ${w(`${fmt(P)} W`)}`)}. Das sind ${d2(P / 1000)} kW.`, res(fertig, `P = ${fmt(FG)} N · ${fmt(v, 4)} m/s`, `P = ${fmt(P)} W`)],
      [`Kontrolle über die Arbeit: ${eq(`${w('W')} = ${fmt(FG)} N · ${fmt(p.s)} m = ${fmt(P2)} J`)}. Durch ${fmt(p.t)} s sind das ${kon(R(P2) / p.t, P, 'W')}.`, fertig],
    ]);
  },

  p26: (p) => {
    const v = p.v / 60, P = p.F * v, F = `F = ${p.F} kN`, vm = `v = ${p.v} m/min`;
    const b = () => B.stapler({ F, v: vm, zeilen: ['P = ?'] }), b2 = () => B.stapler({ F, v: `v = ${d3(v)} m/s`, zeilen: ['P = ?'] }), fertig = () => B.stapler({ F, v: `v = ${d3(v)} m/s`, zeilen: [`P = ${d2(P)} kW`] });
    return E([
      [gegGes(`${f(F)}, ${w(vm)}`, `${w('Leistung P')} in kW`), nurBis(b, 'bauteil')],
      [`Die ${f('Hubkraft F')} zeigt nach oben. Die Last bewegt sich auch nach oben. Darum gilt direkt ${eq(`${w('P')} = ${f('F')} · ${w('v')}`)}.`, hebe(b, F)],
      [`Achtung bei der Einheit: ${w('v')} steht in m/min. Für Watt brauchst du m/s. 1 min = 60 s, also durch 60 teilen.`, hebe(b, vm)],
      [`Umrechnen: ${eq(`${w('v')} = ${p.v} m/min : 60 = ${w(`${d3(v)} m/s`)}`)}`, zei(hebe(b2, `v = ${d3(v)} m/s`), `v = ${p.v} : 60 = ${d3(v)} m/s`)],
      [`Einsetzen: ${eq(`${w('P')} = ${f(`${fmt(p.F * 1000)} N`)} · ${w(`${fmt(v, 4)} m/s`)} = ${fmt(P * 1000)} W`)}`, zei(b2, `P = ${fmt(p.F * 1000)} N · ${fmt(v, 4)} m/s`, `P = ${fmt(P * 1000)} W`)],
      [`Resultat: ${eq(w(`P = ${d2(P)} kW`))}`, res(fertig, `P = ${fmt(P * 1000)} W : 1000`, `P = ${d2(P)} kW`)],
      [`Kontrolle mit einer ganzen Minute: ${p.F} kN · ${p.v} m = ${fmt(p.F * p.v)} kJ. Durch 60 s sind das ${d2(P)} kJ/s = ${d2(P)} kW.`, fertig],
    ]);
  },

  p29: (p) => {
    const ts = p.t * 60, Pa = p.W / ts, Pb = (p.FG * p.h) / p.t2, W2 = p.FG * p.h, FG = `F_G = ${fmt(p.FG)} N`, h = `h = ${fmt(p.h)} m`, t2 = `t = ${fmt(p.t2)} s`;
    const a = hub('h', [`W = ${p.W} kN·m`, `t = ${fmt(p.t)} min`, 'P = ?']), a2 = hub('h', [`W = ${p.W} kN·m`, `t = ${fmt(ts)} s`, 'P = ?']), a3 = hub('h', [`W = ${p.W} kN·m`, `t = ${fmt(ts)} s`, `P = ${d3(Pa)} kW`]);
    const b = hub(h, ['P = ?', t2], { FG }), fertig = hub(h, [`P = ${fmt(Pb, 1)} W`, t2], { FG });
    return E([
      [gegGes(`a) ${w(`W = ${p.W} kN·m`)}, t = ${fmt(p.t)} min. b) ${f(FG)}, ${l(h)}, ${t2}`, `${w('Leistung P')}: a) in kW, b) in W`), nurBis(a, 'mass')],
      [`a) Beim Kran ist die Arbeit schon gegeben. Nur die Zeit passt nicht: Leistung rechnet man pro Sekunde. ${fmt(p.t)} min · 60 = ${fmt(ts)} s.`, zei(hebe(a2, `t = ${fmt(ts)} s`), `t = ${fmt(p.t)} min · 60 = ${fmt(ts)} s`)],
      [`${eq(`${w('P')} = ${w('W')} : t = ${p.W} kN·m : ${fmt(ts)} s = ${w(`${d3(Pa)} kW`)}`)}. Denn 1 kN·m = 1 kJ, und 1 kJ/s = 1 kW.`, res(a3, `P = ${p.W} kN·m : ${fmt(ts)} s`, `P = ${d3(Pa)} kW`)],
      [`b) Bei der Hebebühne fehlt die Arbeit. Du kennst aber ${f('Kraft')} und ${l('Höhe')}. Kraft mal Höhe gibt die Hubarbeit.`, hebe(b, FG, h)],
      [`${eq(`${w('W')} = ${f(`${fmt(p.FG)} N`)} · ${l(`${fmt(p.h)} m`)} = ${fmt(W2)} J`)}. Das Gewicht ist schon in N. Also hier nicht nochmals mal g.`, zei(b, `W = ${fmt(p.FG)} N · ${fmt(p.h)} m = ${fmt(W2)} J`)],
      [`Durch die Zeit teilen: ${eq(`${w('P')} = ${fmt(W2)} J : ${fmt(p.t2)} s = ${w(`${fmt(Pb, 1)} W`)}`)}`, res(fertig, `P = ${fmt(W2)} J : ${fmt(p.t2)} s`, `P = ${fmt(Pb, 1)} W`)],
      [`Kontrolle rückwärts: ${fmt(Pb, 1)} W · ${fmt(p.t2)} s = ${kon(R(Pb, 1) * p.t2, W2, 'J')}. Das ist wieder die Hubarbeit.`, fertig],
    ]);
  },

  p30: (p) => {
    const v = p.h / p.t, P = p.FG * v, F = `F_G = ${fmt(p.FG)} N`, h = `h = ${fmt(p.h)} m`, t = `t = ${fmt(p.t)} s`;
    const st = (vv: string, P_: string) => () => B.stapler({ F, v: vv, zeilen: [P_, h, t] });
    const b = st('v', 'P = ?'), b2 = st(`v = ${d3(v)} m/s`, 'P = ?'), fertig = st(`v = ${d3(v)} m/s`, `P = ${fmt(P)} W`);
    return E([
      [gegGes(`${f(F)}, ${l(h)}, ${t}`, `a) ${w('Hubgeschwindigkeit v')}, b) ${w('Leistung P')}`), nurBis(b, 'bauteil')],
      [`a) Der orange Pfeil ist die Geschwindigkeit der Gabel. Sie steigt in ${fmt(p.t)} s um ${l(`${fmt(p.h)} m`)}. Weg durch Zeit gibt v.`, hebe(b, h, t, 'v')],
      [`${eq(`${w('v')} = ${l(`${fmt(p.h)} m`)} : ${fmt(p.t)} s = ${w(`${d3(v)} m/s`)}`)}`, res(b2, `v = s : t = ${fmt(p.h)} m : ${fmt(p.t)} s`, `v = ${d3(v)} m/s`)],
      [`b) Die Gabel drückt mit der ${f('Kraft F')} nach oben. Sie ist so gross wie das Gewicht. Kraft mal Geschwindigkeit gibt die Leistung.`, hebe(b2, F, `v = ${d3(v)} m/s`)],
      [`Einsetzen: ${eq(`${w('P')} = ${f(`${fmt(p.FG)} N`)} · ${w(`${d3(v)} m/s`)}`)}`, zei(b2, `P = F · v = ${fmt(p.FG)} N · ${d3(v)} m/s`)],
      [`Resultat: ${eq(w(`P = ${fmt(P)} W`))} = ${d2(P / 1000)} kW`, res(fertig, `P = ${fmt(p.FG)} N · ${d3(v)} m/s`, `P = ${fmt(P)} W = ${d2(P / 1000)} kW`)],
      [`Kontrolle über die Arbeit: ${fmt(p.FG)} N · ${fmt(p.h)} m = ${fmt(p.FG * p.h)} J. Durch ${fmt(p.t)} s sind das ${kon(R(p.FG * p.h) / p.t, P, 'W')}.`, fertig],
    ]);
  },

  p33: (p) => {
    const P = p.P * 1e6, mt = P / (g * p.h), h = `h = ${p.h} m`;
    const bild = (z: string) => () => B.wasser({ titel: 'Pumpspeicherwerk', masch: 'Pumpe', h, hoch: true, zeilen: [`P = ${p.P} MW`, z] });
    const b = bild('Wasser pro s = ?'), b2 = bild(`${fmt(mt)} kg pro s`), fertig = bild(`${d2(mt / 1000)} m³ pro s`);
    return E([
      [gegGes(`${w(`P = ${p.P} MW`)}, ${l(h)}, g = 9,81 m/s²`, 'Wasser pro Sekunde: a) m : t in kg/s, b) V : t in m³/s'), nurBis(b, 'bauteil')],
      [`Die Pumpe hebt jede Sekunde eine Portion Wasser um ${l('h')} nach oben. Das ist Hubarbeit, einfach mit Wasser statt mit einer Kiste.`, hebe(b, h)],
      [`Darum gilt die Hubleistung ${eq(`${w('P')} = m · g · ${l('h')} : t`)}. Gesucht ist m : t, also die Masse pro Sekunde.`, zei(hebe(b, 'Wasser pro s = ?'), 'P = (m : t) · g · h')],
      [`Umstellen: Beide Seiten durch g und durch h teilen. Dann bleibt ${eq(`m : t = ${w('P')} : (g · ${l('h')})`)}.`, zei(b, 'm : t = P : (g · h)')],
      [`Einheit anpassen: Mega heisst eine Million. ${p.P} MW = ${fmt(P)} W.`, zei(hebe(b, `P = ${p.P} MW`), `P = ${p.P} MW = ${fmt(P)} W`)],
      [`a) ${eq(`m : t = ${fmt(P)} W : (9,81 m/s² · ${l(`${p.h} m`)}) = ${fmt(mt)} kg/s`)}`, res(b2, `m : t = ${fmt(P)} W : (9,81 · ${p.h})`, `m : t = ${fmt(mt)} kg/s`)],
      [`b) 1 m³ Wasser hat 1000 kg. Also ${eq(`V : t = ${fmt(mt)} : 1000 = ${d2(mt / 1000)} m³/s`)}`, res(fertig, `V : t = ${fmt(mt)} kg/s : 1000 kg/m³`, `V : t = ${d2(mt / 1000)} m³/s`)],
      [`Kontrolle in zwei Schritten: ${fmt(mt)} kg · 9,81 = ${fmt(R(mt) * g)} N pro Sekunde. Mal ${p.h} m sind das ${d2((R(mt) * g * p.h) / 1e6)} MW${Math.abs(R(mt) * g * p.h - P) / P < 1e-4 ? '' : ' (gerundet)'}.`, fertig],
    ]);
  },

  p46: (p) => {
    const n = p.z * p.m, FG = n * g, a = (p.al * Math.PI) / 180, F = FG * Math.sin(a), P2 = F * p.v, P1 = P2 / p.eta, Fs = `F = ${fmt(F, 1)} N`;
    const bild = (Ft: string) => () => B.ebene({ al: p.al }, { FG: `je ${p.m} kg`, F: Ft, comp: [60, 0], compN: false, FH: 'F_H', al: `α = ${p.al}°` });
    const b = bild('F'), b2 = bild(Fs);
    const kette = (P1t: string, P2t: string) => () => B.fluss([['Motor und', 'Getriebe']], [P1t, P2t], { loss: [`Verluste, η = ${d2(p.eta)}`] });
    return E([
      [gegGes(`${p.z} Pakete zu je ${p.m} kg, α = ${p.al}°, ${w(`v = ${fmt(p.v, 1)} m/s`)}, η = ${d2(p.eta)}`, `a) ${f('Zugkraft F')}, b) ${w('P_2')} am Band, c) ${w('P_1')} des Motors`), nurBis(b, 'bauteil')],
      [`Zuerst alle Pakete zusammen: ${p.z} · ${p.m} kg = ${n} kg. ${eq(`${f('F_G')} = ${n} kg · 9,81 m/s² = ${f(`${fmt(FG, 1)} N`)}`)}. Diese Kraft zeigt senkrecht nach unten.`, zei(hebe(nurBis(b, 'kraft'), `je ${p.m} kg`), `F_G = ${p.z} · ${p.m} kg · 9,81 m/s² = ${fmt(FG, 1)} N`)],
      [`Das Band zieht aber schräg. Gegen das Band wirkt nur der Teil von F_G entlang der Schräge. Das ist die ${f('Hangabtriebskraft F_H')}. Sie liegt dem Winkel α gegenüber, darum sin α.`, zei(hebe(b, 'F_H', `α = ${p.al}°`), 'F = F_H = F_G · sin α')],
      [`a) ${eq(`${f('F')} = ${fmt(FG, 1)} N · sin ${p.al}° = ${f(`${fmt(F, 1)} N`)}`)}`, res(b2, `F = ${fmt(FG, 1)} N · sin ${p.al}°`, Fs)],
      [`b) Das Band zieht mit F und läuft mit v. Beide Pfeile zeigen entlang der Schräge. ${eq(`${w('P_2')} = ${f(`${fmt(F, 1)} N`)} · ${fmt(p.v, 1)} m/s = ${w(`${fmt(P2, 1)} W`)}`)}`, res(hebe(b2, Fs), `P_2 = F · v = ${fmt(F, 1)} N · ${fmt(p.v, 1)} m/s`, `P_2 = ${fmt(P2, 1)} W`)],
      [`c) Zwischen Netz und Band sitzen Motor und Getriebe. Dort geht Wärme weg. Vorne muss also mehr hinein: ${eq(`${w('P_1')} = ${w('P_2')} : η`)}`, kette('P_1 = ?', `P_2 = ${fmt(P2, 1)} W`)],
      [`${eq(`${w('P_1')} = ${fmt(P2, 1)} W : ${d2(p.eta)} = ${w(`${fmt(P1, 1)} W`)}`)}`, res(kette(`P_1 = ${fmt(P1, 1)} W`, `P_2 = ${fmt(P2, 1)} W`), `P_1 = ${fmt(P2, 1)} W : ${d2(p.eta)}`, `P_1 = ${fmt(P1, 1)} W`)],
      [`Kontrolle: F ist kleiner als F_G, das passt zur Schräge. Vorwärts: ${fmt(P1, 1)} W · ${d2(p.eta)} = ${kon(R(P1, 1) * p.eta, P2, 'W', 1)}. Das ist P_2.`, kette(`P_1 = ${fmt(P1, 1)} W`, `P_2 = ${fmt(P2, 1)} W`)],
    ]);
  },
};
