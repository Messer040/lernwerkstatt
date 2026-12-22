// Bild-Erklärungen zu «Wirkungsgrad und Verlust» und «Energie und Stromkosten».
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, nurBis, tausche } from '../../../core/schritte';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as K from '../knobel-rot/bilder';
import * as B from './bilder';
import { R, balkenBild, d2, d3, g, gl, kon, presse, res, solar, stufe, wuerfel, zei } from './erklaerung-hilfe';

/** Leistungsfluss mit einer Maschine: links hinein, rechts hinaus, unten der Verlust. */
const ein = (name: string, eta: string, zu: string, ab: string, verlust?: string) => () => B.fluss([[name, eta]], [zu, ab], verlust ? { loss: [verlust] } : {});
const hub = (h: string, m: string, lines: string[]) => () => B.heben({ h, m, lines, c0: true });

export const ETA: SchrittMap = {
  p4: (p) => {
    const P2 = p.Pzu * p.eta, PV = p.Pzu - P2, e = `η = ${d2(p.eta)}`, z = `P_1 = ${fmt(p.Pzu, 1)} kW`, a = `P_2 = ${d3(P2)} kW`;
    const b = ein('Motor', e, z, 'P_2 = ?'), b2 = ein('Motor', e, z, a), fertig = ein('Motor', e, z, a, `P_V = ${d3(PV)} kW`);
    return E([
      [gegGes(`${w(z)}, ${e}`, `a) ${w('abgegebene Leistung P_2')}, b) Verlustleistung P_V`), nurBis(b, 'mass')],
      [`Lies das Bild von links nach rechts. Links kommt Strom hinein. Rechts treibt die Welle etwas an. Nach unten geht Wärme weg.`, stufe(b, 0, 1)],
      [`η sagt: Von jedem kW, das hineingeht, kommen ${d2(p.eta)} kW an der Welle an. Also ist ${w('P_2')} kleiner als ${w('P_1')}.`, hebe(b, e, z)],
      [`Umstellen: η = P_2 : P_1. Beide Seiten mal P_1 nehmen. Dann bleibt ${eq(`${w('P_2')} = η · ${w('P_1')}`)}.`, zei(b, 'η = P_2 : P_1', 'P_2 = η · P_1')],
      [`a) ${eq(`${w('P_2')} = ${d2(p.eta)} · ${fmt(p.Pzu, 1)} kW = ${w(`${d3(P2)} kW`)}`)}`, res(b2, `P_2 = ${d2(p.eta)} · ${fmt(p.Pzu, 1)} kW`, a)],
      [`b) Energie verschwindet nicht. Was nicht an der Welle ankommt, wird Wärme: ${eq(`P_V = ${w('P_1')} − ${w('P_2')} = ${d3(PV)} kW`)}`, res(fertig, `P_V = ${fmt(p.Pzu, 1)} kW − ${d3(P2)} kW`, `P_V = ${d3(PV)} kW`)],
      [`Kontrolle: Der Verlust muss ${fmt((1 - p.eta) * 100, 0)} % von P_1 sein. ${d2(1 - p.eta)} · ${fmt(p.Pzu, 1)} kW = ${d3(PV)} kW. Das stimmt überein.`, fertig],
    ]);
  },

  p14: (p) => {
    const P2 = p.Pzu * p.eta, z = `P_1 = ${p.Pzu} kW`, a = `P_2 = ${fmt(P2, 1)} kW`;
    const pros = ein('Prospekt', 'η = 1,05', '10 kW', '10,5 kW', '−0,5 kW ?'), b = ein('Motor', 'η = ?', z, a), fertig = ein('Motor', `η = ${d2(p.eta)}`, z, a, `P_V = ${fmt(p.Pzu - P2, 1)} kW`);
    return E([
      [gegGes(`Prospekt: η = 1,05. Anderer Motor: ${w(z)}, ${w(a)}`, 'a) warum 1,05 nicht geht, b) η des anderen Motors'), nurBis(b, 'mass')],
      [`a) Mach die Probe mit 10 kW. Bei η = 1,05 kämen 1,05 · 10 kW = 10,5 kW heraus. Also mehr, als hineingeht.`, pros],
      [`Woher sollen die 0,5 kW kommen? Energie entsteht nie aus dem Nichts. Im Gegenteil: Lager reiben und Wicklungen werden warm. Darum liegt η immer unter 1.`, zei(pros, 'P_2 > P_1: unmöglich')],
      [`b) Beim anderen Motor sind beide Leistungen bekannt. Oben im Bruch steht der Nutzen ${w('P_2')}, unten der Aufwand ${w('P_1')}.`, zei(hebe(b, z, a), 'η = P_2 : P_1')],
      [`Einsetzen: ${eq(`η = ${fmt(P2, 1)} kW : ${p.Pzu} kW = ${d2(p.eta)}`)}. Die Einheit kW kürzt sich weg.`, res(ein('Motor', `η = ${d2(p.eta)}`, z, a), `η = ${fmt(P2, 1)} kW : ${p.Pzu} kW`, `η = ${d2(p.eta)} = ${fmt(p.eta * 100, 0)} %`)],
      [`Kontrolle: ${d2(p.eta)} ist kleiner als 1, das ist möglich. Rückwärts: ${d2(p.eta)} · ${p.Pzu} kW = ${fmt(P2, 1)} kW. Der Rest wird Wärme.`, fertig],
    ]);
  },

  p12: (p) => {
    const P1 = p.Pab / p.eta, L = p.Pab * p.eta, e = `η = ${d2(p.eta)}`, a = `P_2 = ${fmt(p.Pab, 1)} kW`;
    const b = ein('Hubwerk', e, 'P_1 = ?', a), lisa = ein('Hubwerk', e, `Lisa: ${d2(L)} kW`, a), fertig = ein('Hubwerk', e, `P_1 = ${d2(P1)} kW`, a, `P_V = ${d2(P1 - p.Pab)} kW`);
    return E([
      [gegGes(`${w(a)}, ${e}, die Rechnung von Lisa`, `a) ihr Fehler, b) die richtige ${w('Motorleistung P_1')}`), nurBis(b, 'mass')],
      [`Setze Lisas Resultat ins Bild ein. Links gingen nur ${d2(L)} kW hinein, rechts kämen ${fmt(p.Pab, 1)} kW heraus. Das ist unmöglich.`, lisa],
      [`Der linke Pfeil muss immer der grössere sein. Er muss den Nutzen <b>und</b> die Wärme decken.`, stufe(b, 0, 1)],
      [`a) Der Fehler: Lisa hat mal η gerechnet. Von rechts nach links musst du teilen. Aus η = P_2 : P_1 folgt ${eq(`${w('P_1')} = ${w('P_2')} : η`)}.`, zei(b, 'η = P_2 : P_1', 'P_1 = P_2 : η')],
      [`b) ${eq(`${w('P_1')} = ${fmt(p.Pab, 1)} kW : ${d2(p.eta)} = ${w(`${d2(P1)} kW`)}`)}`, res(ein('Hubwerk', e, `P_1 = ${d2(P1)} kW`, a), `P_1 = ${fmt(p.Pab, 1)} kW : ${d2(p.eta)}`, `P_1 = ${d2(P1)} kW`)],
      [`Kontrolle: P_1 ist grösser als P_2, gut. Vorwärts: ${d2(p.eta)} · ${d2(P1)} kW = ${kon(p.eta * R(P1, 2), p.Pab, 'kW', 2)}. Das ist P_2.`, fertig],
    ]);
  },

  p5: (p) => {
    const P2 = (p.m * g * p.h) / p.t, P1 = P2 / p.eta, h = `h = ${p.h} m`, m = `m = ${p.m} kg`, t = `t = ${p.t} s`, e = `η = ${d2(p.eta)}`;
    const b = hub(h, m, ['P_1 = ?', t, e]), b2 = hub(h, m, [`P_2 = ${d2(P2 / 1000)} kW`, t, e]), a = `P_2 = ${d2(P2 / 1000)} kW`;
    const fl = ein('Hubwerk', e, 'P_1 = ?', a), fertig = ein('Hubwerk', e, `P_1 = ${d2(P1 / 1000)} kW`, a, `P_V = ${d2((P1 - P2) / 1000)} kW`);
    return E([
      [gegGes(`${m}, ${l(h)}, ${t}, ${e}, g = 9,81 m/s²`, `a) ${w('Hubleistung P_2')}, b) ${w('Motorleistung P_1')}, beide in kW`), nurBis(b, 'mass')],
      [`a) Fang bei der Last an. Sie braucht die Hubarbeit m · g · ${l('h')} in der Zeit t. Das ist die Leistung am Seil, also die abgegebene Leistung ${w('P_2')}.`, zei(hebe(b, m, h, t), 'P_2 = m · g · h : t')],
      [`${eq(`${w('P_2')} = ${p.m} kg · 9,81 m/s² · ${l(`${p.h} m`)} : ${p.t} s = ${fmt(P2)} W = ${w(`${d2(P2 / 1000)} kW`)}`)}`, res(b2, `P_2 = ${p.m} · 9,81 · ${p.h} : ${p.t} = ${fmt(P2)} W`, a)],
      [`b) Jetzt der Weg zurück zum Motor. Das Hubwerk reibt und wird warm. Der Motor muss die Last heben <b>und</b> diese Wärme liefern.`, stufe(fl, 0, 1)],
      [`Umstellen: Aus η = P_2 : P_1 wird ${eq(`${w('P_1')} = ${w('P_2')} : η`)}. Durch eine Zahl kleiner als 1 teilen macht grösser. Das passt.`, zei(hebe(fl, e, a), 'η = P_2 : P_1', 'P_1 = P_2 : η')],
      [`${eq(`${w('P_1')} = ${d2(P2 / 1000)} kW : ${d2(p.eta)} = ${w(`${d2(P1 / 1000)} kW`)}`)}`, res(ein('Hubwerk', e, `P_1 = ${d2(P1 / 1000)} kW`, a), `P_1 = ${d2(P2 / 1000)} kW : ${d2(p.eta)}`, `P_1 = ${d2(P1 / 1000)} kW`)],
      [`Kontrolle vorwärts: ${d2(P1 / 1000)} kW · ${d2(p.eta)} = ${kon(R(P1 / 1000, 2) * p.eta, P2 / 1000, 'kW', 2)}. Das ist die Hubleistung.`, fertig],
    ]);
  },

  p9: (p) => {
    const W = p.m * g * p.h, P2 = p.Pzu * p.eta, t = W / (P2 * 1000), h = `h = ${p.h} m`, m = `m = ${p.m} kg`, e = `η = ${d2(p.eta)}`, z = `P_1 = ${fmt(p.Pzu, 1)} kW`, a = `P_2 = ${d2(P2)} kW`;
    const b = hub(h, m, ['t = ?', z, e]), b2 = hub(h, m, ['t = ?', a, `W = ${fmt(W)} J`]), fertig = hub(h, m, [`t = ${fmt(t)} s`, a, `W = ${fmt(W)} J`]);
    return E([
      [gegGes(`${w(z)}, ${e}, ${m}, ${l(h)}, g = 9,81 m/s²`, `a) ${w('P_2')}, b) ${w('Hubarbeit W')}, c) Hubzeit t`), nurBis(b, 'mass')],
      [`Frage dich: Welche Leistung zieht wirklich am Seil? Nicht P_1. Ein Teil davon wird im Hubwerk zu Wärme.`, stufe(ein('Hubwerk', e, z, 'P_2 = ?'), 0, 1)],
      [`a) ${eq(`${w('P_2')} = η · ${w('P_1')} = ${d2(p.eta)} · ${fmt(p.Pzu, 1)} kW = ${w(`${d2(P2)} kW`)}`)}`, res(ein('Hubwerk', e, z, a), `P_2 = ${d2(p.eta)} · ${fmt(p.Pzu, 1)} kW`, a)],
      [`b) Die Last braucht eine feste Menge Arbeit, egal wie schnell: ${eq(`${w('W')} = ${p.m} kg · 9,81 m/s² · ${l(`${p.h} m`)} = ${w(`${fmt(W)} J`)}`)}`, res(hebe(b2, m, h), `W = m · g · h = ${p.m} · 9,81 · ${p.h}`, `W = ${fmt(W)} J`)],
      [`c) P_2 schafft pro Sekunde eine Portion Arbeit. Wie viele Sekunden braucht es für alles? Aus P = W : t folgt ${eq(`t = ${w('W')} : ${w('P_2')}`)}.`, zei(hebe(b2, a, `W = ${fmt(W)} J`), 'P_2 = W : t', 't = W : P_2')],
      [`P_2 in W einsetzen: ${eq(`t = ${fmt(W)} J : ${fmt(P2 * 1000)} W = ${fmt(t)} s`)}. J geteilt durch J/s gibt s.`, res(fertig, `t = ${fmt(W)} J : ${fmt(P2 * 1000)} W`, `t = ${fmt(t)} s`)],
      [`Kontrolle rückwärts: ${fmt(P2 * 1000)} W · ${fmt(t)} s = ${kon(R(P2 * 1000) * R(t), W, 'J')}. Kleine Abweichungen kommen vom Runden.`, fertig],
    ]);
  },

  p11: (p) => {
    const A = p.Pab / p.e1, N = p.Pab / p.e2, a = `P_2 = ${p.Pab} kW`;
    const neu = (z: string, v?: string) => ein('Hubwerk neu', `η = ${d2(p.e1)}`, z, a, v), alt = (z: string, v?: string) => ein('abgenutzt', `η = ${d2(p.e2)}`, z, a, v);
    const vgl = (zeig: boolean) => () => balkenBild('Vergleich der zugeführten Leistung', [
      { name: `neu: P_1 = ${d2(A)} kW`, teile: [{ v: p.Pab, t: a, art: 'nutz' }, { v: A - p.Pab, art: 'verlust' }] },
      { name: `abgenutzt: P_1 = ${d2(N)} kW`, teile: [{ v: p.Pab, t: a, art: 'nutz' }, { v: N - p.Pab, art: 'verlust', t: zeig ? 'Wärme' : undefined }] },
    ], N * 1.02);
    return E([
      [gegGes(`${w(a)} (bleibt gleich), η neu = ${d2(p.e1)}, η abgenutzt = ${d2(p.e2)}`, `a) ${w('P_1')} abgenutzt, b) Mehrleistung, c) wohin sie geht`), nurBis(neu('P_1 = ?'), 'mass')],
      [`Die Last ist dieselbe. Darum bleibt ${w('P_2')} gleich. Es ändert sich nur, wie viel links hineinmuss. Umstellen: ${eq(`${w('P_1')} = ${w('P_2')} : η`)}.`, zei(hebe(neu('P_1 = ?'), a), 'P_1 = P_2 : η')],
      [`Zuerst der neue Zustand: ${eq(`${w('P_1')} = ${p.Pab} kW : ${d2(p.e1)} = ${d2(A)} kW`)}`, res(neu(`P_1 = ${d2(A)} kW`), `P_1 = ${p.Pab} kW : ${d2(p.e1)}`, `P_1 = ${d2(A)} kW`)],
      [`a) Jetzt ohne Schmierung: ${eq(`${w('P_1')} = ${p.Pab} kW : ${d2(p.e2)} = ${w(`${d2(N)} kW`)}`)}. Das ist mehr als vorher.`, res(alt(`P_1 = ${d2(N)} kW`), `P_1 = ${p.Pab} kW : ${d2(p.e2)}`, `P_1 = ${d2(N)} kW`)],
      [`b) Lege beide Balken untereinander. Der orange Teil ist gleich lang. Der Unterschied ist die Mehrleistung: ${eq(`${d2(N)} kW − ${d2(A)} kW ${gl(R(N, 2) - R(A, 2), N - A, 2)} ${w(`${d2(N - A)} kW`)}`)}`, res(vgl(false), `${d2(N)} kW − ${d2(A)} kW ${gl(R(N, 2) - R(A, 2), N - A, 2)} ${d2(N - A)} kW`)],
      [`c) Die Last bekommt nicht mehr. Nur der graue Teil ist gewachsen. Die Mehrleistung wird also Wärme in Getriebe und Umgebung.`, vgl(true)],
      [`Kontrolle über die Verluste: neu ${d2(A - p.Pab)} kW, abgenutzt ${d2(N - p.Pab)} kW. Der Unterschied ist ${kon(R(N - p.Pab, 2) - R(A - p.Pab, 2), N - A, 'kW', 2)}.`, vgl(true)],
    ]);
  },

  p35: (p) => {
    const e = p.P2 / p.P1, ge = p.e1 * p.e2 * p.e3, e12 = p.e1 * p.e2, z = `P_1 = ${fmt(p.P1)} kW`, a = `P_2 = ${fmt(p.P2)} kW`, bl: [string, string][] = [['Elektro', `η_1 = ${d2(p.e1)}`], ['Pumpe', `η_2 = ${d2(p.e2)}`], ['Hydromotor', `η_3 = ${d2(p.e3)}`]];
    const m1 = ein('E-Motor', 'η = ?', z, a), kette = (...P: string[]) => () => B.fluss(bl, P);
    return E([
      [gegGes(`a) ${w(z)}, ${w(a)}. b) η_1 = ${d2(p.e1)}, η_2 = ${d2(p.e2)}, η_3 = ${d2(p.e3)}`, 'a) η des Elektromotors, b) η der ganzen Einheit'), nurBis(m1, 'mass')],
      [`a) Nur der Motor allein. Der Nutzen kommt rechts heraus, der Aufwand geht links hinein. Nutzen durch Aufwand gibt η.`, zei(hebe(m1, z, a), 'η = P_2 : P_1')],
      [`${eq(`η = ${fmt(p.P2)} kW : ${fmt(p.P1)} kW = ${d3(e)}`)}. Das sind ${fmt(e * 100, 1)} %.`, res(ein('E-Motor', `η = ${d3(e)}`, z, a), `η = ${fmt(p.P2)} kW : ${fmt(p.P1)} kW`, `η = ${d3(e)} = ${fmt(e * 100, 1)} %`)],
      [`b) Jetzt sind drei Maschinen hintereinander. Denk dir 1 kW am Eingang. Nach dem Elektromotor sind es noch ${d2(p.e1)} kW.`, stufe(kette('1 kW', `${d2(p.e1)} kW`, '', ''), 0, 3)],
      [`Die Pumpe bekommt nur diesen Rest und verliert davon wieder etwas: ${d2(p.e1)} · ${d2(p.e2)} = ${d3(e12)}. Darum multipliziert man.`, stufe(kette('1 kW', `${d2(p.e1)} kW`, `${d3(e12)} kW`, ''), 1, 3)],
      [`Der Hydraulikmotor nochmals: ${eq(`η = ${d2(p.e1)} · ${d2(p.e2)} · ${d2(p.e3)} = ${d3(ge)}`)}`, res(stufe(kette('1 kW', `${d2(p.e1)} kW`, `${d3(e12)} kW`, `${d3(ge)} kW`), 2, 3), `η = ${d2(p.e1)} · ${d2(p.e2)} · ${d2(p.e3)}`, `η = ${d3(ge)}`)],
      [`Kontrolle: Der Gesamtwert muss kleiner sein als der kleinste Einzelwert. ${d3(ge)} ist kleiner als ${d2(Math.min(p.e1, p.e2, p.e3))}. Das passt.`, kette('1 kW', `${d2(p.e1)} kW`, `${d3(e12)} kW`, `${d3(ge)} kW`)],
    ]);
  },

  p36: (p) => {
    const W = p.V * 37000, s = p.t * 3600, P1 = W / s, e = p.P2 / P1, a = `P_2 = ${p.P2} kW`, D = 'Dieselmotor', V = 'Abgas, Kühlung';
    const b = ein(D, 'η = ?', `${fmt(p.V)} l in ${fmt(p.t)} h`, a, V), b2 = ein(D, 'η = ?', `W_1 = ${fmt(W)} kJ`, a, V), b3 = ein(D, 'η = ?', `P_1 = ${fmt(P1, 1)} kW`, a, V), fertig = ein(D, `η = ${d3(e)}`, `P_1 = ${fmt(P1, 1)} kW`, a, V);
    return E([
      [gegGes(`${w(a)}, ${fmt(p.V)} l Diesel in ${fmt(p.t)} h, 1 l enthält 37 000 kJ`, `a) ${w('Energie W_1')}, b) ${w('Leistung P_1')}, c) η`), nurBis(b, 'mass')],
      [`Links fliesst kein Strom hinein, sondern Diesel. Im Diesel steckt Energie. Um η zu rechnen, brauchst du diese Zufuhr als Leistung in kW.`, hebe(b, `${fmt(p.V)} l in ${fmt(p.t)} h`)],
      [`a) Jeder Liter bringt 37 000 kJ. ${eq(`${w('W_1')} = ${fmt(p.V)} · 37 000 kJ = ${w(`${fmt(W)} kJ`)}`)}`, res(b2, `W_1 = ${fmt(p.V)} l · 37 000 kJ/l`, `W_1 = ${fmt(W)} kJ`)],
      [`b) Leistung ist Energie pro Sekunde. Zeit umrechnen: ${fmt(p.t)} h · 3600 = ${fmt(s)} s. kJ durch s gibt direkt kW.`, zei(b2, 'P_1 = W_1 : t', `t = ${fmt(p.t)} · 3600 s = ${fmt(s)} s`)],
      [`${eq(`${w('P_1')} = ${fmt(W)} kJ : ${fmt(s)} s = ${w(`${fmt(P1, 1)} kW`)}`)}`, res(b3, `P_1 = ${fmt(W)} kJ : ${fmt(s)} s`, `P_1 = ${fmt(P1, 1)} kW`)],
      [`c) Jetzt stehen links und rechts zwei Leistungen in kW: ${eq(`η = ${w('P_2')} : ${w('P_1')} = ${p.P2} kW : ${fmt(P1, 1)} kW = ${d3(e)}`)}`, res(hebe(fertig, a, `P_1 = ${fmt(P1, 1)} kW`), `η = ${p.P2} kW : ${fmt(P1, 1)} kW`, `η = ${d3(e)}`)],
      [`Kontrolle über die Arbeit: An der Welle sind es ${p.P2} kW · ${fmt(s)} s = ${fmt(p.P2 * s)} kJ. ${fmt(p.P2 * s)} : ${fmt(W)} = ${d3((p.P2 * s) / W)}. Gleiches η.`, fertig],
    ].concat(e > 0.55 || e < 0.2 ? [[e > 1
      ? `Achtung: η = ${d3(e)} ist über 1. Das gibt es in Wirklichkeit nicht. Die Übungswerte passen nicht zu einem echten Motor. Der Rechenweg ist trotzdem richtig.`
      : `Hinweis: Echte Dieselmotoren erreichen etwa η = 0,4. Mit diesen Übungswerten weicht das Resultat davon ab. Der Rechenweg ist gleich.`, fertig]] : []) as Parameters<typeof E>[0]);
  },

  p38: (p) => {
    const v = p.v / 60, P2 = p.F * v, P1 = P2 / p.eta, F = `F = ${p.F} kN`, vt = `v = ${fmt(p.v)} m/min`, e = `η = ${d2(p.eta)}`, a = `P_2 = ${d2(P2)} kW`;
    const b = () => presse({ F, v: vt, P2: 'P_2 = ?' }), b2 = () => presse({ F, v: `v = ${fmt(v, 4)} m/s`, P2: 'P_2 = ?' }), b3 = () => presse({ F, v: `v = ${fmt(v, 4)} m/s`, P2: a });
    const fl = ein('Pumpe und', 'Zylinder', 'P_1 = ?', a, `Verluste, ${e}`), fertig = ein('Pumpe und', 'Zylinder', `P_1 = ${d2(P1)} kW`, a, `P_V = ${d2(P1 - P2)} kW`);
    return E([
      [gegGes(`${f(F)}, ${w(vt)}, ${e}`, `a) ${w('P_2')} des Zylinders, b) ${w('P_1')} an der Pumpe`), nurBis(b, 'bauteil')],
      [`Das Öl drückt den Kolben nach rechts. Die Kolbenstange presst den Block durch das Werkzeug. ${f('Kraft')} und ${w('Bewegung')} zeigen beide nach rechts. Also gilt P = F · v.`, zei(hebe(b, F, vt), 'P_2 = F · v')],
      [`Einheit anpassen: m/min durch 60 gibt m/s. ${eq(`${w('v')} = ${fmt(p.v)} : 60 = ${fmt(v, 4)} m/s`)}. Die Kraft darf in kN bleiben, denn kN · m/s = kW.`, zei(hebe(b2, `v = ${fmt(v, 4)} m/s`), `v = ${fmt(p.v)} : 60 = ${fmt(v, 4)} m/s`)],
      [`a) ${eq(`${w('P_2')} = ${f(`${p.F} kN`)} · ${fmt(v, 4)} m/s = ${w(`${d2(P2)} kW`)}`)}`, res(b3, `P_2 = ${p.F} kN · ${fmt(v, 4)} m/s`, a)],
      [`b) Vor dem Zylinder kommt die Pumpe. In beiden geht Leistung verloren: Öl reibt in den Leitungen, Dichtungen reiben. Rückwärts heisst durch η teilen.`, zei(stufe(fl, 0, 1), 'P_1 = P_2 : η')],
      [`${eq(`${w('P_1')} = ${d2(P2)} kW : ${d2(p.eta)} = ${w(`${d2(P1)} kW`)}`)}`, res(fertig, `P_1 = ${d2(P2)} kW : ${d2(p.eta)}`, `P_1 = ${d2(P1)} kW`)],
      [`Kontrolle: P_1 ist grösser als P_2. Vorwärts: ${d2(P1)} kW · ${d2(p.eta)} = ${kon(R(P1, 2) * p.eta, P2, 'kW', 2)}.`, fertig],
    ]);
  },

  p40: (p) => {
    const mt = (p.V * 1000) / 60, P1 = (mt * g * p.h) / 1000, P2 = P1 * p.eta, h = `h = ${p.h} m`, e = `η = ${d2(p.eta)}`;
    const bild = (...z: string[]) => () => B.wasser({ titel: 'Wasserturbine', masch: 'Turbine', h, hoch: false, zeilen: z });
    const b = bild('P_2 = ?', `${p.V} m³/min`, e), b2 = bild('P_2 = ?', `${fmt(mt)} kg/s`, e), b3 = bild(`P_1 = ${fmt(P1, 1)} kW`, `${fmt(mt)} kg/s`, e), fertig = bild(`P_2 = ${fmt(P2, 1)} kW`, `P_1 = ${fmt(P1, 1)} kW`, e);
    return E([
      [gegGes(`${p.V} m³ Wasser pro Minute, ${l(h)}, ${e}, g = 9,81 m/s²`, `a) zugeführte Leistung ${w('P_1')}, b) abgegebene Leistung ${w('P_2')}`), nurBis(b, 'bauteil')],
      [`Oben hat das Wasser Lageenergie. Es fällt um ${l('h')} und gibt diese Energie der Turbine. Das ist wie Heben, nur umgekehrt.`, zei(hebe(b, h), 'P_1 = m · g · h : t')],
      [`Du brauchst die Masse pro Sekunde. 1 m³ hat 1000 kg, 1 min hat 60 s: ${eq(`m : t = ${p.V} · 1000 kg : 60 s = ${fmt(mt)} kg/s`)}`, res(b2, `m : t = ${p.V} · 1000 kg : 60 s`, `m : t = ${fmt(mt)} kg/s`)],
      [`a) ${eq(`${w('P_1')} = ${fmt(mt)} kg/s · 9,81 m/s² · ${l(`${p.h} m`)} = ${w(`${fmt(P1, 1)} kW`)}`)}. Zuerst kommen W heraus, dann durch 1000.`, res(b3, `P_1 = ${fmt(mt)} · 9,81 · ${p.h} : 1000`, `P_1 = ${fmt(P1, 1)} kW`)],
      [`b) Das Wasser wirbelt und reibt. Die Turbine gibt nur den Teil η weiter. Hier geht es vorwärts, also mal η.`, zei(stufe(ein('Turbine', e, `P_1 = ${fmt(P1, 1)} kW`, 'P_2 = ?'), 0, 1), 'P_2 = η · P_1')],
      [`${eq(`${w('P_2')} = ${fmt(P1, 1)} kW · ${d2(p.eta)} = ${w(`${fmt(P2, 1)} kW`)}`)}`, res(fertig, `P_2 = ${fmt(P1, 1)} kW · ${d2(p.eta)}`, `P_2 = ${fmt(P2, 1)} kW`)],
      [`Kontrolle: P_2 : P_1 = ${fmt(P2, 1)} : ${fmt(P1, 1)} = ${kon(R(P2, 1) / R(P1, 1), p.eta, '', 3)}. Das ist wieder η. Und P_2 ist kleiner als P_1.`, fertig],
    ]);
  },

  p58: (p) => {
    const mark = () => B.windkurve({ ...p, marke: true }), b = () => B.windkurve(p), k = (n: number, r: string) => () => wuerfel({ links: `v = ${p.va} m/s`, rechts: r, kasten: `${p.Pa} kW`, n });
    return E([
      [gegGes(`Diagramm, ${w('P')} ~ v³`, `a) ${w('P_2')} bei ${p.va} m/s, b) ${w('P_2')} bei ${2 * p.va} m/s, c) Gewinn bei 10 % mehr Wind`), b],
      [`a) Geh auf der unteren Achse zu v = ${p.va} m/s. Dann senkrecht hoch bis zur Kurve. Von dort waagrecht nach links zur Leistung.`, mark],
      [`Abgelesen: ${eq(w(`P_2 = ${p.Pa} kW`))}`, res(mark, `P_2 = ${p.Pa} kW`)],
      [`b) ${2 * p.va} m/s liegt ausserhalb des Diagramms. Du brauchst die Regel. v³ heisst v · v · v. Verdoppelst du v, kommt dreimal der Faktor 2 dazu.`, zei(k(2, 'erster Faktor: mal 2'), '2 · v heisst 2³ = 2 · 2 · 2')],
      [`2 · 2 · 2 = 8. Es sind acht gleiche Kästchen: ${eq(`${w('P_2')} = 8 · ${p.Pa} kW = ${w(`${fmt(8 * p.Pa)} kW`)}`)}`, res(k(8, `v = ${2 * p.va} m/s`), `P_2 = 8 · ${p.Pa} kW`, `P_2 = ${fmt(8 * p.Pa)} kW`)],
      [`c) 10 % schneller heisst mal 1,1. Auch dieser Faktor zählt dreimal: 1,1 · 1,1 · 1,1 = 1,331. Das sind rund <b>33 % mehr</b> Leistung.`, res(mark, '1,1³ = 1,331', 'rund 33 % mehr Leistung')],
      [`Kontrolle am Diagramm: Bei halbem Wind muss ein Achtel stehen. Bei v = ${fmt(p.va / 2)} m/s wären das ${fmt(p.Pa / 8)} kW. Die Kurve liegt dort fast auf der Achse. Das passt.`, mark],
    ]);
  },

  p59: (p) => {
    const e = p.eta / 100, P1 = p.P / e, q = (1.23 * p.v ** 3) / 2, A = (P1 * 1000) / q, D = Math.sqrt((4 * A) / Math.PI), v = `v = ${fmt(p.v)} m/s`;
    const bild = (d: string, ...z: string[]) => () => B.windrad({ d, zeilen: z }), P2t = `P_2 = ${p.P} kW`;
    const b = bild('d = ?', P2t, v, `η = ${p.eta} %`), b2 = bild('d = ?', P2t, v, `P_1 = ${fmt(P1, 0)} kW`), b3 = bild('d = ?', P2t, `P_1 = ${fmt(P1, 0)} kW`, `${fmt(q, 1)} W pro m²`), fertig = bild(`d = ${fmt(D, 1)} m`, P2t, `P_1 = ${fmt(P1, 0)} kW`, `A = ${fmt(A, 0)} m²`);
    return E([
      [gegGes(`${w(P2t)}, ${w(v)}, η = ${p.eta} %, ρ = 1,23 kg/m³`, `a) ${w('P_1')} im Wind, b) Leistung pro m², c) ${l('Durchmesser d')}`), nurBis(b, 'bauteil')],
      [`a) Der Wind strömt durch den gestrichelten Kreis. Nur ${p.eta} % seiner Leistung kommen als Strom heraus. Im Wind muss also mehr stecken: durch η teilen.`, zei(hebe(b, `η = ${p.eta} %`), 'P_1 = P_2 : η')],
      [`${eq(`${w('P_1')} = ${p.P} kW : ${fmt(e)} = ${w(`${fmt(P1, 0)} kW`)}`)}`, res(b2, `P_1 = ${p.P} kW : ${fmt(e)}`, `P_1 = ${fmt(P1, 0)} kW`)],
      [`b) Schau nur 1 m² vom Kreis an. In P_1 = ρ · A · v³ : 2 setzt du A = 1 m². Zuerst v³: ${fmt(p.v)}³ = ${fmt(p.v ** 3, 1)}.`, zei(hebe(b2, v), 'P_1 : A = ρ · v³ : 2')],
      [`${eq(`${w('P_1')} : A = 1,23 · ${fmt(p.v ** 3, 1)} : 2 = ${w(`${fmt(q, 1)} W/m²`)}`)}`, res(b3, `P_1 : A = 1,23 · ${fmt(p.v)}³ : 2`, `P_1 : A = ${fmt(q, 1)} W/m²`)],
      [`c) Wie viele solche m² braucht es? Gesamtleistung in W durch Leistung pro m²: ${eq(`A = ${fmt(P1 * 1000, 0)} W : ${fmt(q, 1)} W/m² = ${fmt(A, 0)} m²`)}`, res(b3, `A = ${fmt(P1 * 1000, 0)} W : ${fmt(q, 1)} W/m²`, `A = ${fmt(A, 0)} m²`)],
      [`Der Kreis hat die Fläche A = π · d² : 4. Umstellen: mal 4, durch π, dann Wurzel. ${eq(`${l('d')} = √(4 · ${fmt(A, 0)} m² : π) = ${l(`${fmt(D, 1)} m`)}`)}`, res(fertig, 'd = √(4 · A : π)', `d = √(4 · ${fmt(A, 0)} m² : π)`, `d = ${fmt(D, 1)} m`)],
      [`Kontrolle: π · (${fmt(D, 1)} m)² : 4 = ${kon((Math.PI * R(D, 1) ** 2) / 4, A, 'm²', 0)}. Mal ${fmt(q, 1)} W/m² und mal ${fmt(e)} sind das rund ${fmt((((Math.PI * R(D, 1) ** 2) / 4) * R(q, 1) * e) / 1000, 0)} kW. Das ist P_2.`, fertig],
    ]);
  },

  p60: (p) => {
    const Pv = 1000 * p.A, e = p.Wp / Pv, P = (p.Wp * p.E) / 1000, I = P / p.U, n = Math.ceil(p.S / P), A = `A = ${d3(p.A)} m²`;
    const b1 = () => solar({ P1: `P_1 = ${fmt(Pv)} W`, E: 'E = 1000 W/m²', A, P2: `${p.Wp} W` });
    const h = (z: string) => () => solar({ P1: `P_1 = ${fmt(p.E * p.A)} W`, E: `E = ${p.E} W/m²`, A, P2: z }), Pt = `${fmt(P, 1)} W`;
    return E([
      [gegGes(`Datenblatt: ${w(`${p.Wp} W`)} bei 1000 W/m², ${l(A)}, U = ${fmt(p.U)} V. Heute ${w(`E = ${p.E} W/m²`)}`, `a) η in %, b) ${w('P_2')} heute, c) Strom I, d) Anzahl Module für ${p.S} W`), () => solar({ A })],
      [`a) Die Sonne ist hier der Aufwand. Auf jeden m² bringt sie 1000 W. Mal Fläche: ${eq(`${w('P_1')} = 1000 W/m² · ${l(`${d3(p.A)} m²`)} = ${fmt(Pv)} W`)}`, zei(hebe(b1, 'E = 1000 W/m²', A), `P_1 = E · A = ${fmt(Pv)} W`)],
      [`Das Modul macht daraus ${p.Wp} W Strom. Nutzen durch Aufwand: ${eq(`η = ${p.Wp} W : ${fmt(Pv)} W = ${d3(e)} = ${fmt(e * 100, 1)} %`)}`, res(hebe(b1, `${p.Wp} W`), `η = ${p.Wp} W : ${fmt(Pv)} W`, `η = ${fmt(e * 100, 1)} %`)],
      [`b) Heute ist die Sonne schwächer: ${p.E} statt 1000 W/m². Fläche und η bleiben gleich. Darum sinkt P_2 im gleichen Verhältnis wie E.`, hebe(h('P_2 = ?'), `E = ${p.E} W/m²`)],
      [`${eq(`${w('P_2')} = ${p.Wp} W · ${p.E} : 1000 = ${w(Pt)}`)}`, res(h(Pt), `P_2 = ${p.Wp} W · ${p.E} : 1000`, `P_2 = ${Pt}`)],
      [`c) Elektrische Leistung ist P = U · I. Beide Seiten durch U: ${eq(`I = ${fmt(P, 1)} W : ${fmt(p.U)} V = ${d2(I)} A`)}`, res(h(Pt), 'I = P : U', `I = ${fmt(P, 1)} W : ${fmt(p.U)} V = ${d2(I)} A`)],
      [`d) Wie oft passt ein Modul in ${p.S} W? ${eq(`${p.S} W : ${fmt(P, 1)} W = ${d2(p.S / P)}`)}. Halbe Module gibt es nicht. Abrunden reicht nicht, also aufrunden: <b>${n} Module</b>.`, res(h(`${n} × ${Pt}`), `${p.S} W : ${fmt(P, 1)} W = ${d2(p.S / P)}`, `${n} Module`)],
      [`Kontrolle: ${n} · ${fmt(P, 1)} W = ${fmt(n * R(P, 1))} W, das reicht. Mit ${n - 1} Modulen wären es nur ${fmt((n - 1) * R(P, 1))} W, zu wenig.`, h(`${n} × ${Pt}`)],
    ]);
  },

  p61: (p) => {
    const e = p.eta / 100, P1 = p.P / e, mi = P1 / (g * p.h), h = P1 / (g * p.m), ja = mi < p.m, kann = e * p.m * g * p.h;
    const bild = (ht: string, mt: string, Pt = `P_2 = ${p.P} W`) => () => B.bachturbine({ h: ht, m: mt, P: Pt }), hh = `h = ${p.h} m`, b = bild(hh, 'Bach: m : t = ?'), b2 = bild(hh, `nötig: ${d2(mi)} kg/s`);
    return E([
      [gegGes(`${w(`P_2 = ${p.P} W`)}, Bach ${p.m} l/s = ${p.m} kg/s, ${l(hh)}, η = ${p.eta} %`, `a) nötiges Wasser m : t, b) reicht der Bach?, c) nötige ${l('Fallhöhe')} mit dem ganzen Bach`), nurBis(b, 'bauteil')],
      [`Zeichne zuerst so eine Skizze: Bach oben, Rohr, Turbine T unten, Hütte. Rechts steht fest, was gebraucht wird. Darum rechnest du rückwärts zum Wasser.`, hebe(b, `P_2 = ${p.P} W`)],
      [`Turbine und Generator haben Verluste. Das Wasser muss mehr liefern: ${eq(`${w('P_1')} = ${p.P} W : ${fmt(e)} = ${w(`${fmt(P1)} W`)}`)}`, res(ein('Turbine und', 'Generator', `P_1 = ${fmt(P1)} W`, `P_2 = ${p.P} W`, `η = ${p.eta} %`), 'P_1 = P_2 : η', `P_1 = ${fmt(P1)} W`)],
      [`a) Fallendes Wasser liefert P_1 = m · g · h : t. Gesucht ist m : t. Beide Seiten durch g und h teilen.`, zei(hebe(b, hh), 'm : t = P_1 : (g · h)')],
      [`${eq(`m : t = ${fmt(P1)} W : (9,81 m/s² · ${l(`${p.h} m`)}) = ${d2(mi)} kg/s`)}`, res(b2, `m : t = ${fmt(P1)} W : (9,81 · ${p.h})`, `m : t = ${d2(mi)} kg/s`)],
      [`b) Vergleiche: Nötig sind ${d2(mi)} kg/s, der Bach bringt ${p.m} kg/s. Der Bach <b>${ja ? 'reicht aus' : 'reicht nicht aus'}</b>.`, res(bild(hh, `Bach: ${p.m} kg/s`), `nötig ${d2(mi)} kg/s, da sind ${p.m} kg/s`, ja ? 'Der Bach reicht aus.' : 'Der Bach reicht nicht aus.')],
      [`c) Jetzt ist das Wasser fest und die ${l('Höhe')} gesucht. Gleiche Formel, nach h umgestellt: ${eq(`${l('h')} = ${fmt(P1)} W : (9,81 m/s² · ${p.m} kg/s) = ${l(`${fmt(h, 1)} m`)}`)}`, res(bild(`h = ${fmt(h, 1)} m`, `Bach: ${p.m} kg/s`), 'h = P_1 : (g · m : t)', `h = ${fmt(h, 1)} m`)],
      [`Kontrolle: Der ganze Bach gibt bei ${p.h} m: ${fmt(e)} · ${p.m} · 9,81 · ${p.h} = ${fmt(kann, 0)} W. Das ist ${ja ? 'mehr' : 'weniger'} als ${p.P} W. Es passt zu b). Die nötige Höhe ist darum ${ja ? 'kleiner' : 'grösser'} als ${p.h} m.`, bild(hh, `Bach: ${p.m} kg/s`, `P_2 = ${fmt(kann, 0)} W`)],
    ]);
  },

  'kn-lei1': (p) => {
    const s = p.t * 60, W = p.V * g * p.h, P2 = W / s, P1 = P2 / p.eta, h = `h = ${p.h} m`, t = `in ${p.t} min`, V = `V = ${p.V} Liter`, e = `η = ${fmt(p.eta)}`;
    const b = () => K.pumpe({ h, V, t }), b2 = tausche(b, [V, `m = ${p.V} kg`]), b3 = tausche(b2, [t, `in ${s} s`]), fl = (z: string) => ein('Pumpe', e, z, `P_2 = ${fmt(P2)} W`);
    return E([
      [gegGes(`${V}, ρ = 1 kg/dm³, ${t}, ${l(h)}, ${e}`, `a) Masse m, b) ${w('P_2')}, c) ${w('P_1')}`), nurBis(b, 'bauteil')],
      [`Die Pumpe bringt das Wasser vom unteren Becken in den Tank. Nur der Höhenunterschied ${l('h')} zählt. Der waagrechte Teil vom Rohr zählt nicht.`, hebe(b, h)],
      [`a) 1 Liter ist 1 dm³ und wiegt 1 kg: ${eq(`m = ${p.V} dm³ · 1 kg/dm³ = ${p.V} kg`)}`, res(hebe(b2, `m = ${p.V} kg`), 'm = V · ρ', `m = ${p.V} kg`)],
      [`b) Zuerst die Hubarbeit für das ganze Wasser: ${eq(`${w('W')} = ${p.V} kg · 9,81 m/s² · ${l(`${p.h} m`)} = ${w(`${fmt(W)} J`)}`)}`, zei(b2, `W = m · g · h = ${p.V} · 9,81 · ${p.h}`, `W = ${fmt(W)} J`)],
      [`Dann durch die Zeit in Sekunden. ${p.t} min · 60 = ${s} s. ${eq(`${w('P_2')} = ${fmt(W)} J : ${s} s = ${w(`${fmt(P2)} W`)}`)}`, res(b3, `P_2 = ${fmt(W)} J : ${s} s`, `P_2 = ${fmt(P2)} W`)],
      [`c) Das ist nur der Nutzen im Wasser. Die Pumpe selbst braucht mehr, weil sie reibt und warm wird. Rückwärts teilst du durch η.`, zei(stufe(fl('P_1 = ?'), 0, 1), 'P_1 = P_2 : η')],
      [`${eq(`${w('P_1')} = ${fmt(P2)} W : ${fmt(p.eta)} = ${w(`${fmt(P1)} W`)}`)}`, res(fl(`P_1 = ${fmt(P1)} W`), `P_1 = ${fmt(P2)} W : ${fmt(p.eta)}`, `P_1 = ${fmt(P1)} W`)],
      [`Kontrolle: P_1 ist grösser als P_2. Vorwärts: ${fmt(P1)} W · ${fmt(p.eta)} · ${s} s = ${kon(R(P1) * p.eta * s, W, 'J')}. Das ist die Hubarbeit, bis aufs Runden.`, fl(`P_1 = ${fmt(P1)} W`)],
    ]);
  },

  'kn-lei2': (p) => {
    const V = (p.L * p.b * p.s) / 1e6, m = V * 7.85, W2 = p.n * m * g * p.h, W1 = W2 / p.eta, k = W1 / 3.6e6, Ko = k * 250 * p.preis, e = `η = ${fmt(p.eta)}`;
    const bild = (...info: string[]) => () => K.trommelHub({ d: '', mat: 'Stahl', motor: e, info }), i1 = `${p.n} Stück pro Tag`, i2 = `h = ${p.h} m`;
    const b = bild(i1, i2), b2 = bild(i1, i2, `m = ${fmt(m, 1)} kg`), fl = (z: string) => ein('Kran', e, z, `W_2 = ${fmt(W2)} J`);
    return E([
      [gegGes(`${l(`${p.L} × ${p.b} × ${p.s} mm`)}, ρ = 7,85 kg/dm³, ${i1}, ${l(i2)}, ${e}, ${fmt(p.preis)} Fr./kWh, 250 Tage`, `a) Masse m, b) ${w('Energie pro Tag')} in kWh, c) Kosten pro Jahr`), b],
      [`a) Die Dichte gilt pro dm³. Rechne die Masse zuerst in dm: durch 100. ${eq(`V = ${fmt(p.L / 100)} · ${fmt(p.b / 100)} · ${fmt(p.s / 100)} = ${fmt(V)} dm³`)}`, zei(b, `V = ${fmt(p.L / 100)} · ${fmt(p.b / 100)} · ${fmt(p.s / 100)} = ${fmt(V)} dm³`)],
      [`${eq(`m = ${fmt(V)} dm³ · 7,85 kg/dm³ = ${fmt(m, 1)} kg`)}`, res(b2, `m = V · ρ = ${fmt(V)} · 7,85`, `m = ${fmt(m, 1)} kg`)],
      [`b) Jedes Stück braucht m · g · ${l('h')}. Der Kran hebt ${p.n} Stück am Tag. ${eq(`${w('W_2')} = ${p.n} · ${fmt(m, 1)} · 9,81 · ${p.h} = ${fmt(W2)} J`)}`, zei(hebe(b2, i1, i2), `W_2 = ${p.n} · ${fmt(m, 1)} · 9,81 · ${p.h}`, `W_2 = ${fmt(W2)} J`)],
      [`Bezahlt wird, was aus dem Netz kommt. Das ist mehr als der Nutzen: ${eq(`${w('W_1')} = ${w('W_2')} : η = ${fmt(W2)} J : ${fmt(p.eta)} = ${fmt(W1)} J`)}`, zei(stufe(fl(`W_1 = ${fmt(W1)} J`), 0, 1), 'W_1 = W_2 : η')],
      [`Der Zähler misst kWh. 1 kWh = 1000 W · 3600 s = 3 600 000 J. ${eq(`${w('W_1')} = ${fmt(W1)} : 3 600 000 = ${w(`${d3(k)} kWh`)}`)}`, res(fl(`W_1 = ${d3(k)} kWh`), `W_1 = ${fmt(W1)} J : 3 600 000`, `W_1 = ${d3(k)} kWh pro Tag`)],
      [`c) Mal 250 Tage, mal Preis: ${eq(`${d3(k)} kWh · 250 · ${fmt(p.preis)} Fr. = ${d2(Ko)} Fr.`)}`, res(fl(`${d2(Ko)} Fr. im Jahr`), `Kosten = ${d3(k)} · 250 · ${fmt(p.preis)}`, `Kosten = ${d2(Ko)} Fr.`)],
      [`Kontrolle: Pro Tag kostet es ${d3(k)} · ${fmt(p.preis)} = ${d2(k * p.preis)} Fr. Das ist wenig. Heben braucht wenig Energie, darum ist auch der Jahresbetrag klein.`, fl(`${d2(k * p.preis)} Fr. pro Tag`)],
    ]);
  },

  // ---------- Energie und Kosten ----------
  p17: (p) => {
    const W = p.P * p.t, P = `P = ${fmt(p.P, 1)} kW`, o = 'kein Verlust';
    const b = ein('Heizofen', 'η = 1', P, 'Wärme', o), b2 = ein('Heizofen', 'η = 1', P, `${fmt(W)} kWh`, o), fertig = ein('Heizofen', 'η = 1', P, `${fmt(W * 3.6)} MJ`, o);
    const st = (n: number) => () => balkenBild('Energie Stunde für Stunde', [{ name: `${n} h Betrieb`, teile: Array.from({ length: p.t }, (_, i) => (i < n ? { v: 1, t: `${fmt(p.P, 1)} kWh`, art: 'nutz' as const } : { v: 1, art: 'leer' as const })) }], p.t);
    return E([
      [gegGes(`${w(P)}, t = ${p.t} h, 1 kWh = 3,6 MJ`, `${w('Energie W')}: a) in kWh, b) in MJ`), nurBis(b, 'mass')],
      [`Beim Heizofen ist Wärme kein Verlust, sondern der Nutzen. Darum ist η = 1. Alles, was der Ofen aus dem Netz nimmt, heizt das Zimmer.`, hebe(b, 'η = 1')],
      [`Leistung sagt, wie viel Energie pro Zeit fliesst. In einer Stunde liefert der Ofen ${fmt(p.P, 1)} kWh.`, zei(st(1), `1 h: ${fmt(p.P, 1)} kW · 1 h = ${fmt(p.P, 1)} kWh`)],
      [`Er läuft aber ${p.t} Stunden. Aus P = W : t folgt ${eq(`${w('W')} = ${w('P')} · t`)}. kW mal h gibt direkt kWh. Nichts umrechnen.`, zei(st(p.t), 'W = P · t')],
      [`a) ${eq(`${w('W')} = ${fmt(p.P, 1)} kW · ${p.t} h = ${w(`${fmt(W)} kWh`)}`)}`, res(b2, `W = ${fmt(p.P, 1)} kW · ${p.t} h`, `W = ${fmt(W)} kWh`)],
      [`b) Jede kWh sind 3,6 MJ. MJ ist die kleinere Einheit, also wird die Zahl grösser: ${eq(`${fmt(W)} · 3,6 = ${w(`${fmt(W * 3.6)} MJ`)}`)}`, res(fertig, `W = ${fmt(W)} kWh · 3,6`, `W = ${fmt(W * 3.6)} MJ`)],
      [`Kontrolle in Grundeinheiten: ${fmt(p.P * 1000)} W · ${fmt(p.t * 3600)} s = ${fmt(p.P * p.t * 3.6e6)} J. Das sind ${fmt(W * 3.6, 1)} MJ.`, fertig],
    ]);
  },

  p13: (p) => {
    const P1 = p.Pab / p.eta, W1 = P1 * p.t, Ko = W1 * p.pr, e = `η = ${d2(p.eta)}`, a = `P_2 = ${fmt(p.Pab, 1)} kW`, o = p.Pab * p.t * p.pr;
    const b = ein('Motor', e, 'P_1 = ?', a), b2 = ein('Motor', e, `P_1 = ${d2(P1)} kW`, a), b3 = ein('Motor', e, `W_1 = ${fmt(W1)} kWh`, a), fertig = ein('Motor', e, `${d2(Ko)} Fr. pro Tag`, a);
    return E([
      [gegGes(`${w(a)}, ${e}, t = ${p.t} h pro Tag, ${d2(p.pr)} Fr./kWh`, `a) ${w('P_1')}, b) ${w('Energie W_1')}, c) Kosten pro Tag`), nurBis(b, 'mass')],
      [`Wo sitzt der Stromzähler? Links, vor dem Motor. Er misst alles, was hineingeht, auch die spätere Wärme. Darum brauchst du ${w('P_1')}.`, hebe(b, 'P_1 = ?')],
      [`a) Rückwärts durch den Motor heisst durch η teilen: ${eq(`${w('P_1')} = ${fmt(p.Pab, 1)} kW : ${d2(p.eta)} = ${w(`${d2(P1)} kW`)}`)}`, res(stufe(b2, 0, 1), 'P_1 = P_2 : η', `P_1 = ${fmt(p.Pab, 1)} kW : ${d2(p.eta)} = ${d2(P1)} kW`)],
      [`b) Diese Leistung fliesst ${p.t} Stunden lang. Leistung mal Zeit gibt Energie: ${eq(`${w('W_1')} = ${d2(P1)} kW · ${p.t} h = ${w(`${fmt(W1)} kWh`)}`)}`, res(b3, `W_1 = P_1 · t = ${d2(P1)} kW · ${p.t} h`, `W_1 = ${fmt(W1)} kWh`)],
      [`c) Der Preis gilt pro kWh. Also Anzahl kWh mal Preis: ${eq(`${fmt(W1)} kWh · ${d2(p.pr)} Fr./kWh = ${w(`${d2(Ko)} Fr.`)}`)}`, res(fertig, `Kosten = ${fmt(W1)} kWh · ${d2(p.pr)} Fr./kWh`, `Kosten = ${d2(Ko)} Fr.`)],
      [`Kontrolle: Ohne Verluste wären es ${fmt(p.Pab, 1)} · ${p.t} · ${d2(p.pr)} = ${d2(o)} Fr. Durch η geteilt: ${d2(o)} : ${d2(p.eta)} = ${kon(R(o, 2) / p.eta, Ko, 'Fr.', 2)}`, fertig],
    ]);
  },
};
