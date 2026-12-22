// Bild-Erklärungen zur Karte «Leistung bei Drehbewegung» (P = F · v, P = M · 2 · π · n, P = M · n : 9550).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, nurBis } from '../../../core/schritte';
import { eq, f, l, m as mo, v as w } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { R, d2, d3, kon, reifen, res, saege, stufe, umdrehung, unter, zei } from './erklaerung-hilfe';

/** Antriebsbild mit wechselnden Beschriftungen. */
const an = (o: Parameters<typeof B.antrieb>[0]) => () => B.antrieb(o);
const M_FARBE = '#2e7d4f';

export const KREIS: SchrittMap = {
  p18: (p) => {
    const v = (Math.PI * (p.d / 1000) * p.n) / 60, P = p.F * v, d = `d = ${p.d} mm`, F = `F = ${fmt(p.F, 1)} kN`, n = `n = ${p.n}/min`, vt = `v = ${d2(v)} m/s`;
    const b = an({ d, F, zeilen: [n, 'v = ?', 'P = ?'] }), b2 = an({ d, F, zeilen: [n, vt, 'P = ?'] }), fertig = an({ d, F, zeilen: [n, vt, `P = ${d2(P)} kW`] });
    return E([
      [gegGes(`${f(F)}, ${l(d)}, ${n}`, `a) ${w('Umfangsgeschwindigkeit v')} in m/s, b) ${w('Leistung P')} in kW`), nurBis(b, 'mass')],
      [`Der Riemen zieht mit der ${f('Umfangskraft F')} am Rand der Scheibe. Er läuft so schnell wie der Rand. Dieses Tempo ist die Umfangsgeschwindigkeit ${w('v')}.`, hebe(nurBis(b, 'kraft'), F)],
      [`Bei einer Umdrehung läuft der Rand einmal rundum. Dieser Weg ist der Umfang π · ${l('d')}. Mal Anzahl Umdrehungen pro Sekunde gibt ${w('v')}.`, zei(hebe(b, d, n), 'v = π · d · n')],
      [`Einheiten anpassen: ${l(`d = ${p.d} mm = ${d3(p.d / 1000)} m`)}. Die Drehzahl gilt pro Minute, also durch 60: n = ${d2(p.n / 60)} 1/s.`, zei(b, `d = ${d3(p.d / 1000)} m`, `n = ${p.n} : 60 = ${d2(p.n / 60)} 1/s`)],
      [`a) ${eq(`${w('v')} = π · ${l(`${d3(p.d / 1000)} m`)} · ${d2(p.n / 60)} 1/s = ${w(`${d2(v)} m/s`)}`)}`, res(b2, `v = π · ${d3(p.d / 1000)} m · ${d2(p.n / 60)} 1/s`, vt)],
      [`b) Jetzt gilt wie auf der geraden Strecke: ${eq(`${w('P')} = ${f('F')} · ${w('v')}`)}. Für Watt die Kraft in N einsetzen: ${fmt(p.F, 1)} kN = ${fmt(p.F * 1000)} N.`, zei(hebe(b2, F, vt), `P = F · v = ${fmt(p.F * 1000)} N · ${d2(v)} m/s`)],
      [`Resultat: ${eq(`${w('P')} = ${fmt(P * 1000)} W = ${w(`${d2(P)} kW`)}`)}`, res(fertig, `P = ${fmt(P * 1000)} W : 1000`, `P = ${d2(P)} kW`)],
      [`Kontrolle rückwärts: ${d2(P)} kW : ${fmt(p.F, 1)} kN = ${kon(R(P, 2) / p.F, v, 'm/s', 2)}. Das ist wieder v.`, fertig],
    ]);
  },

  p19: (p) => {
    const n1 = p.n / 60, om = 2 * Math.PI * n1, P = (p.M * om) / 1000, M = `M = ${p.M} N·m`, n = `n = ${p.n}/min`, ot = `ω = ${fmt(om, 1)} 1/s`, t = 'Motorwelle mit Riemenscheibe';
    const b = an({ M, zeilen: [n, 'ω = ?', 'P = ?'], titel: t }), b2 = an({ M, zeilen: [n, ot, 'P = ?'], titel: t }), fertig = an({ M, zeilen: [n, ot, `P = ${d2(P)} kW`], titel: t });
    return E([
      [gegGes(`${mo(M)}, ${n}`, `a) ${w('Winkelgeschwindigkeit ω')} in 1/s, b) ${w('Leistung P')} in kW`), nurBis(b, 'bauteil')],
      [`Die Welle dreht mit dem ${mo('Drehmoment M')} an der Scheibe. Beim Drehen nimmt M den Platz der Kraft ein. Die ${w('Winkelgeschwindigkeit ω')} nimmt den Platz der Geschwindigkeit ein.`, zei(hebe(b, M), 'gerade: P = F · v', 'Drehung: P = M · ω')],
      [`ω sagt: So viel Winkel dreht die Welle pro Sekunde. Eine Umdrehung ist der Winkel 2 · π. Darum gilt ${eq('ω = 2 · π · n')}.`, () => umdrehung({ winkel: 'Winkel 2 · π', zeilen: [n, 'ω = 2 · π · n'] })],
      [`Einheit anpassen: Die Drehzahl gilt pro Minute. ${eq(`n = ${p.n} : 60 = ${d2(n1)} 1/s`)}`, zei(hebe(b, n), `n = ${p.n} : 60 = ${d2(n1)} 1/s`)],
      [`a) ${eq(`ω = 2 · π · ${d2(n1)} 1/s = ${w(`${fmt(om, 1)} 1/s`)}`)}`, res(b2, `ω = 2 · π · ${d2(n1)} 1/s`, ot)],
      [`b) ${eq(`${w('P')} = ${mo(`${p.M} N·m`)} · ${w(`${fmt(om, 1)} 1/s`)} = ${fmt(P * 1000)} W`)}`, zei(hebe(b2, M, ot), `P = M · ω = ${p.M} N·m · ${fmt(om, 1)} 1/s`, `P = ${fmt(P * 1000)} W`)],
      [`Durch 1000 gibt kW. Resultat: ${eq(w(`P = ${d2(P)} kW`))}`, res(fertig, `P = ${fmt(P * 1000)} W : 1000`, `P = ${d2(P)} kW`)],
      [`Kontrolle mit der Zahlenwertgleichung: ${p.M} · ${p.n} : 9550 = ${kon((p.M * p.n) / 9550, P, 'kW', 2)}. Hier bleibt n in 1/min.`, fertig],
    ]);
  },

  p20: (p) => {
    const M = (9550 * p.P) / p.n, n1 = p.n / 60, P = `P = ${fmt(p.P, 1)} kW`, n = `n = ${p.n}/min`, t = 'Elektromotor nach Typenschild', Mt = `M = ${fmt(M, 1)} N·m`;
    const b = an({ M: 'M = ?', zeilen: [P, n], titel: t }), fertig = an({ M: Mt, zeilen: [P, n], titel: t });
    return E([
      [gegGes(`${w(P)}, ${n}`, `${mo('Drehmoment M')} in N·m`), nurBis(b, 'bauteil')],
      [`Auf dem Typenschild stehen Leistung und Drehzahl. Das ${mo('Drehmoment')} steht nicht dort. Die drei Grössen hängen aber zusammen. Darum kannst du M ausrechnen.`, hebe(b, 'M = ?')],
      [`In der Zahl 9550 stecken alle Umrechnungen schon drin. Darum setzt du kW und 1/min direkt ein, genau wie auf dem Schild.`, zei(hebe(b, P, n), 'P = M · n : 9550')],
      [`Umstellen in zwei Schritten: Zuerst beide Seiten mal 9550. Dann beide Seiten durch n. So bleibt ${eq(`${mo('M')} = 9550 · ${w('P')} : n`)}.`, zei(b, '9550 · P = M · n', 'M = 9550 · P : n')],
      [`Einsetzen: ${eq(`${mo('M')} = 9550 · ${w(fmt(p.P, 1))} : ${p.n}`)}`, zei(b, `M = 9550 · ${fmt(p.P, 1)} : ${p.n}`)],
      [`Resultat: ${eq(mo(Mt))}`, res(fertig, `M = 9550 · ${fmt(p.P, 1)} : ${p.n}`, Mt)],
      [`Kontrolle mit SI-Einheiten: n = ${d2(n1)} 1/s und P = ${fmt(p.P * 1000)} W. ${eq(`${mo('M')} = ${fmt(p.P * 1000)} W : (2 · π · ${d2(n1)} 1/s) = ${kon((p.P * 1000) / (2 * Math.PI * R(n1, 2)), M, 'N·m', 1)}`)}`, fertig],
    ]);
  },

  p21: (p) => {
    const n1 = p.n / 60, P = (p.M * 2 * Math.PI * n1) / 1000, M = `M = ${p.M} N·m`, n = `n = ${p.n}/min`, t = 'Welle mit Riemenscheibe', falsch = P * 60;
    const b = an({ M, zeilen: [n, 'P = ?'], titel: t }), fertig = an({ M, zeilen: [n, `P = ${d2(P)} kW`], titel: t });
    return E([
      [gegGes(`${mo(M)}, ${n}, die Rechnung von Jan`, `a) sein Fehler, b) die richtige ${w('Leistung P')} in kW`), nurBis(b, 'bauteil')],
      [`Erster Verdacht: Jan bekommt ${fmt(falsch)} kW. Ein Automotor hat etwa 100 kW. Für eine einfache Welle ist das viel zu gross. Es riecht nach einem Einheitenfehler.`, zei(b, `Jan: P = ${fmt(falsch)} kW ?`)],
      [`Prüfe Jans Formel: P = M · 2 · π · n stimmt. N·m stimmt auch. Bleibt die Drehzahl. Watt ist N·m pro <b>Sekunde</b>. Jan hat aber Umdrehungen pro <b>Minute</b> eingesetzt.`, zei(hebe(b, n), 'W = N·m : s', 'n muss in 1/s stehen')],
      [`a) Das ist der Fehler: Die Drehzahl muss in 1/s stehen. Weil 1 min = 60 s ist, wird sein Resultat 60-mal zu gross.`, zei(hebe(b, n), `n = ${p.n} : 60 = ${d2(n1)} 1/s`)],
      [`b) Richtig einsetzen: ${eq(`${w('P')} = ${mo(`${p.M} N·m`)} · 2 · π · ${d2(n1)} 1/s = ${fmt(P * 1000)} W`)}`, zei(b, `P = ${p.M} N·m · 2 · π · ${d2(n1)} 1/s`, `P = ${fmt(P * 1000)} W`)],
      [`Resultat: ${eq(w(`P = ${d2(P)} kW`))}`, res(fertig, `P = ${fmt(P * 1000)} W : 1000`, `P = ${d2(P)} kW`)],
      [`Kontrolle: Jans Wert durch 60 muss dasselbe geben. ${fmt(falsch)} kW : 60 = ${kon(R(falsch) / 60, P, 'kW', 2)}. Auch ${p.M} · ${p.n} : 9550 gibt ${d2((p.M * p.n) / 9550)} kW.`, fertig],
    ]);
  },

  p22: (p) => {
    const P2 = p.P1 * 0.97, n2 = p.n1 / p.i, M2 = (9550 * P2) / n2, M1 = (9550 * p.P1) / p.n1, bl: [string, string][] = [['Getriebe', `i = ${fmt(p.i, 1)}, η = 0,97`]];
    const P1t = `P_1 = ${fmt(p.P1, 1)} kW`, n1t = `n_1 = ${p.n1}/min`, P2t = `P_2 = ${d3(P2)} kW`, n2t = `n_2 = ${fmt(n2, 1)}/min`;
    const b = unter(() => B.fluss(bl, [P1t, 'P_2 = ?']), 0, 1, n1t), b2 = unter(() => B.fluss(bl, [P1t, P2t]), 0, 1, n1t), b3 = unter(b2, 1, 1, n2t);
    const fertig = unter(unter(unter(() => B.fluss(bl, [P1t, P2t]), 0, 1, n1t), 1, 1, n2t), 1, 1, '');
    const mitM = () => { const s = fertig(); const t = Array.from(s.querySelectorAll('text')).at(-1)!; t.setAttribute('y', '196'); t.setAttribute('fill', M_FARBE); t.innerHTML = `M<tspan dy="4" font-size="70%">2</tspan><tspan dy="-4"> = ${fmt(M2, 1)} N·m</tspan>`; return s; };
    return E([
      [gegGes(`${w(P1t)}, ${n1t}, i = ${fmt(p.i, 1)}, η = 0,97`, `a) ${w('P_2')}, b) n_2, c) ${mo('M_2')} am Abtrieb`), nurBis(b, 'mass')],
      [`Links kommt die Leistung vom Motor hinein. Rechts geht sie an die Maschine. Das Getriebe ändert die Drehzahl und macht etwas Wärme.`, stufe(b, 0, 1)],
      [`a) Von der ${w('Leistung')} kommen 97 % an. ${eq(`${w('P_2')} = η · ${w('P_1')} = 0,97 · ${fmt(p.P1, 1)} kW = ${w(`${d3(P2)} kW`)}`)}`, res(hebe(b2, P2t), `P_2 = 0,97 · ${fmt(p.P1, 1)} kW`, P2t)],
      [`b) Die Übersetzung i sagt: Der Motor dreht ${fmt(p.i, 1)}-mal so schnell wie der Abtrieb. Darum teilst du: ${eq(`n_2 = ${p.n1} : ${fmt(p.i, 1)} = ${fmt(n2, 1)}/min`)}. Der Wirkungsgrad ändert die Drehzahl nicht.`, res(hebe(b3, n2t), 'n_2 = n_1 : i', `n_2 = ${p.n1} : ${fmt(p.i, 1)} = ${fmt(n2, 1)}/min`)],
      [`c) Für das ${mo('Drehmoment')} am Abtrieb brauchst du beide Werte vom Abtrieb: P_2 und n_2. Nie die Motorwerte mischen.`, zei(hebe(b3, P2t, n2t), 'M_2 = 9550 · P_2 : n_2')],
      [`${eq(`${mo('M_2')} = 9550 · ${d3(P2)} : ${fmt(n2, 1)} = ${mo(`${fmt(M2, 1)} N·m`)}`)}`, res(mitM, `M_2 = 9550 · ${d3(P2)} : ${fmt(n2, 1)}`, `M_2 = ${fmt(M2, 1)} N·m`)],
      [`Kontrolle über das Moment: Motor ${eq(`${mo('M_1')} = 9550 · ${fmt(p.P1, 1)} : ${p.n1} = ${d2(M1)} N·m`)}. Mal i und mal η: ${d2(M1)} · ${fmt(p.i, 1)} · 0,97 = ${kon(R(M1, 2) * p.i * 0.97, M2, 'N·m', 1)}.`, mitM],
    ]);
  },

  p27: (p) => {
    const n1 = p.n / 60, P = 2 * Math.PI * n1 * p.M, Pk = (p.M * p.n) / 9550, M = `M = ${p.M} N·m`, n = `n = ${p.n} 1/min`, t = 'Motor auf dem Prüfstand';
    const b = an({ titel: t, M, zeilen: [n, 'P = ?'] }), b2 = an({ titel: t, M, zeilen: [n, `P = ${fmt(P, 1)} W`] }), fertig = an({ titel: t, M, zeilen: [n, `P = ${fmt(Pk, 1)} kW`] });
    return E([
      [gegGes(`${mo(M)}, ${n}`, `${w('Leistung P')}: a) Grössengleichung in W, b) Zahlenwertgleichung in kW`), nurBis(b, 'bauteil')],
      [`Der Prüfstand misst am drehenden Motor zwei Werte: das ${mo('Drehmoment')} und die Drehzahl. Aus beiden zusammen folgt die Leistung. Du rechnest sie auf zwei Wegen.`, hebe(b, M, n)],
      [`a) In der Grössengleichung rechnen die Einheiten mit. W heisst N·m pro Sekunde. Darum muss n in 1/s stehen: ${eq(`n = ${p.n} : 60 = ${d2(n1)} 1/s`)}`, zei(hebe(b, n), `n = ${p.n} : 60 = ${d2(n1)} 1/s`)],
      [`Einsetzen: ${eq(`${w('P')} = 2 · π · ${p.n} : 60 s · ${mo(`${p.M} N·m`)} = ${w(`${fmt(P, 1)} W`)}`)}`, res(b2, `P = 2 · π · ${p.n} : 60 s · ${p.M} N·m`, `P = ${fmt(P, 1)} W`)],
      [`b) In der Zahlenwertgleichung setzt du nur Zahlen ein. Die 60 und die 1000 stecken schon in der 9550. Darum bleibt n in 1/min.`, zei(hebe(b, M, n), 'P = M · n : 9550')],
      [`Einsetzen: ${eq(`${w('P')} = ${p.M} · ${p.n} : 9550 = ${w(`${fmt(Pk, 1)} kW`)}`)}`, res(fertig, `P = ${p.M} · ${p.n} : 9550`, `P = ${fmt(Pk, 1)} kW`)],
      [`Kontrolle: Beide Wege müssen gleich sein. ${fmt(P, 1)} W : 1000 = ${fmt(P / 1000, 1)} kW. Das passt zu ${fmt(Pk, 1)} kW.`, fertig],
    ]);
  },

  p31: (p) => {
    const v = Math.PI * (p.d / 1000) * (p.n / 60), F = (p.P * 1000) / v, d = `d = ${p.d}`, P = `P = ${fmt(p.P)} kW`, n = `n = ${p.n} 1/min`, vt = `v = ${d2(v)} m/s`;
    const b = an({ d, F: 'F = ?', zeilen: [P, n] }), b2 = an({ d, F: 'F = ?', zeilen: [P, n, vt] }), fertig = an({ d, F: `F = ${fmt(F, 1)} N`, zeilen: [P, n, vt] });
    return E([
      [gegGes(`${w(P)}, ${n}, ${l(`d = ${p.d} mm`)}`, `a) ${w('Riemengeschwindigkeit v')}, b) ${f('Zugkraft F')}`), nurBis(b, 'mass')],
      [`Der Riemen liegt auf der Scheibe und rutscht nicht. Er ist also so schnell wie der Rand der Scheibe. Pro Umdrehung läuft er um den Umfang π · ${l('d')} weiter.`, zei(hebe(b, d, n), 'v = π · d · n')],
      [`a) d in m und n in 1/s: ${eq(`${w('v')} = π · ${l(`${d3(p.d / 1000)} m`)} · ${p.n} : 60 s = ${w(`${d2(v)} m/s`)}`)}`, res(b2, `v = π · ${d3(p.d / 1000)} m · ${p.n} : 60 s`, vt)],
      [`b) Der Riemen überträgt die ganze Leistung mit seiner ${f('Zugkraft')}. Es gilt ${eq(`${w('P')} = ${f('F')} · ${w('v')}`)}. Jetzt kennst du P und v.`, hebe(b2, 'F = ?', P, vt)],
      [`Umstellen: Beide Seiten durch ${w('v')} teilen. Einheit: ${fmt(p.P)} kW = ${fmt(p.P * 1000)} W.`, zei(b2, 'P = F · v', 'F = P : v')],
      [`${eq(`${f('F')} = ${fmt(p.P * 1000)} W : ${d3(v)} m/s = ${f(`${fmt(F, 1)} N`)}`)}`, res(fertig, `F = ${fmt(p.P * 1000)} W : ${d3(v)} m/s`, `F = ${fmt(F, 1)} N`)],
      [`Kontrolle rückwärts: ${fmt(F, 1)} N · ${d2(v)} m/s = ${kon(R(F, 1) * R(v, 2), p.P * 1000, 'W')}. Das ist die Motorleistung.`, fertig],
    ]);
  },

  p32: (p) => {
    const P = (p.M * p.n) / 9550, M = `M = ${fmt(p.M)} N·m`, n = `n = ${p.n} 1/min`, t = 'Hydraulikmotor', PW = 2 * Math.PI * (p.n / 60) * p.M;
    const b = an({ titel: t, M, zeilen: [n, 'P = ?'] }), fertig = an({ titel: t, M, zeilen: [n, `P = ${d2(P)} kW`] });
    return E([
      [gegGes(`${n}, ${mo(M)}`, `${w('Leistung P')} in kW`), nurBis(b, 'bauteil')],
      [`Ob Öl, Strom oder Luft den Motor treibt, ist egal. An der Welle zählen nur das ${mo('Drehmoment')} und die Drehzahl.`, hebe(b, M)],
      [`Die Einheiten passen schon: M in N·m und n in 1/min. Genau so braucht es die Zahlenwertgleichung. Du rechnest nichts um.`, zei(hebe(b, M, n), 'P = M · n : 9550')],
      [`Einsetzen: ${eq(`${w('P')} = ${mo(fmt(p.M))} · ${p.n} : 9550`)}`, zei(b, `P = ${fmt(p.M)} · ${p.n} : 9550`)],
      [`Resultat: ${eq(w(`P = ${d2(P)} kW`))}. Die Gleichung liefert direkt kW.`, res(fertig, `P = ${fmt(p.M)} · ${p.n} : 9550`, `P = ${d2(P)} kW`)],
      [`Kontrolle mit Einheiten: 2 · π · ${p.n} : 60 s · ${fmt(p.M)} N·m = ${fmt(PW)} W. Das sind ${d2(PW / 1000)} kW.`, fertig],
    ]);
  },

  p34: (p) => {
    const F = p.Fmax - p.Fg, P = F * p.v, M = F * 1000 * (p.d / 2000), v = `v = ${fmt(p.v)} m/s`, d = `d = ${p.d} mm`, k = `F_G,max = ${p.Fmax} kN`, gg = `F_G = ${p.Fg} kN`;
    const bild = (Mt?: string) => () => B.aufzug({ korb: k, gegen: gg, v, d, M: Mt }), b = bild('M = ?'), fertig = bild(`M = ${fmt(M)} N·m`);
    return E([
      [gegGes(`Fahrkorb ${f(`${p.Fmax} kN`)}, Gegengewicht ${f(`${p.Fg} kN`)}, ${w(v)}, ${l(d)}`, `a) ${w('Leistung P')} in kW, b) ${mo('Drehmoment M')} in N·m`), nurBis(b, 'bauteil')],
      [`Links zieht der Fahrkorb nach unten. Rechts zieht das Gegengewicht auch nach unten. Über die Rolle hilft es, den Korb zu heben.`, hebe(nurBis(b, 'kraft'), k, gg)],
      [`Der Antrieb muss nur noch den Unterschied halten: ${eq(`${f('F')} = ${p.Fmax} kN − ${p.Fg} kN = ${f(`${F} kN`)}`)}`, res(nurBis(b, 'kraft'), `F = ${p.Fmax} kN − ${p.Fg} kN = ${F} kN`)],
      [`a) Diese Kraft bewegt sich mit ${w('v')}. ${eq(`${w('P')} = ${f(`${F} kN`)} · ${w(`${fmt(p.v)} m/s`)} = ${w(`${fmt(P, 1)} kW`)}`)}. kN mal m/s gibt direkt kW.`, res(hebe(b, v), `P = F · v = ${F} kN · ${fmt(p.v)} m/s`, `P = ${fmt(P, 1)} kW`)],
      [`b) Das Seil liegt aussen auf der Rolle. Der Hebelarm ist darum der <b>Radius</b>: ${l(`d : 2 = ${fmt(p.d / 2)} mm = ${d3(p.d / 2000)} m`)}.`, zei(hebe(b, d, 'M = ?'), 'M = F · d : 2', `d : 2 = ${d3(p.d / 2000)} m`)],
      [`${eq(`${mo('M')} = ${f(`${fmt(F * 1000)} N`)} · ${l(`${d3(p.d / 2000)} m`)} = ${mo(`${fmt(M)} N·m`)}`)}. Für N·m die Kraft in N einsetzen.`, res(fertig, `M = ${fmt(F * 1000)} N · ${d3(p.d / 2000)} m`, `M = ${fmt(M)} N·m`)],
      [`Kontrolle über die Drehung: ω = v : r = ${fmt(p.v)} : ${d3(p.d / 2000)} = ${d2(p.v / (p.d / 2000))} 1/s. P = M · ω = ${fmt(M)} N·m · ${d2(p.v / (p.d / 2000))} 1/s = ${kon((M * R(p.v / (p.d / 2000), 2)) / 1000, P, 'kW', 1)}.`, fertig],
      [`Ohne Gegengewicht bräuchte es ${p.Fmax} kN · ${fmt(p.v)} m/s = ${fmt(p.Fmax * p.v, 1)} kW. Das Gegengewicht spart also viel Leistung.`, fertig],
    ]);
  },

  p37: (p) => {
    const P2 = p.P1 * 1000 * p.eta, M = P2 / (2 * Math.PI * (p.n / 60)), r = p.d / 2000, F = M / r, n = `n = ${p.n} 1/min`, rt = `r = ${d3(r)} m`;
    const b0 = an({ titel: 'Sägeblatt der Kaltkreissäge', d: `⌀${p.d}`, F: 'F = ?', M: 'M = ?', zeilen: [n, `P_1 = ${fmt(p.P1)} kW`, `η = ${d2(p.eta)}`] });
    const fl = (z: string) => () => B.fluss([['Motor und', 'Getriebe']], [`P_1 = ${fmt(p.P1)} kW`, z], { loss: [`Verluste, η = ${d2(p.eta)}`] });
    const P2t = `P_2 = ${d3(P2 / 1000)} kW`, Mt = `M = ${fmt(M, 1)} N·m`, s1 = () => saege({ M: 'M = ?', zeilen: [P2t, n] }), s2 = () => saege({ M: Mt, zeilen: [P2t, n] }), s3 = () => saege({ M: Mt, r: rt, F: 'F = ?', zeilen: [P2t, n] }), fertig = () => saege({ M: Mt, r: rt, F: `F = ${fmt(F)} N`, zeilen: [P2t, n] });
    return E([
      [gegGes(`${n}, ${l(`d = ${p.d} mm`)}, ${w(`P_1 = ${fmt(p.P1)} kW`)}, η = ${d2(p.eta)}`, `a) ${w('P_2')} am Blatt, b) ${mo('M')} am Blatt, c) ${f('Schnittkraft F')}`), b0],
      [`a) Zwischen Netz und Sägeblatt geht Leistung verloren. Am Blatt kommt nur der Teil η an. ${eq(`${w('P_2')} = ${fmt(p.P1)} kW · ${d2(p.eta)} = ${w(`${d3(P2 / 1000)} kW`)}`)}`, res(fl(P2t), `P_2 = ${fmt(p.P1)} kW · ${d2(p.eta)}`, P2t)],
      [`b) Jetzt schaust du nur noch das Sägeblatt an. Dort wirkt P_2, nicht P_1. Aus Leistung und Drehzahl folgt das ${mo('Drehmoment')}.`, zei(hebe(s1, P2t, n), 'P_2 = M · 2 · π · n', 'M = P_2 : (2 · π · n)')],
      [`Mit P_2 in W und n : 60: ${eq(`${mo('M')} = ${fmt(P2)} W : (2 · π · ${p.n} : 60 s) = ${mo(`${fmt(M, 1)} N·m`)}`)}`, res(s2, `M = ${fmt(P2)} W : (2 · π · ${p.n} : 60 s)`, Mt)],
      [`c) Die Zähne schneiden ganz aussen. Der Hebelarm der ${f('Schnittkraft')} ist der Radius: ${l(`r = ${p.d} mm : 2 = ${d3(r)} m`)}.`, zei(hebe(s3, 'F = ?', rt), 'M = F · r', 'F = M : r')],
      [`${eq(`${f('F')} = ${fmt(M, 1)} N·m : ${l(`${d3(r)} m`)} = ${f(`${fmt(F)} N`)}`)}`, res(fertig, `F = ${fmt(M, 1)} N·m : ${d3(r)} m`, `F = ${fmt(F)} N`)],
      [`Kontrolle mit P = F · v: ${eq(`${w('v')} = 2 · π · ${d3(r)} m · ${p.n} : 60 s = ${d3((2 * Math.PI * r * p.n) / 60)} m/s`)}. ${fmt(F)} N · ${d3((2 * Math.PI * r * p.n) / 60)} m/s = ${kon((R(F) * R((2 * Math.PI * r * p.n) / 60, 3)) / 1000, P2 / 1000, 'kW', 3)}.`, fertig],
      [`Merke: Das Blatt dreht sehr langsam. Darum wird das Moment so gross, obwohl der Motor klein ist.`, fertig],
    ]);
  },

  p42: (p) => {
    const n1 = p.n / 60, v = Math.PI * p.d * n1, M = (p.P * 1e6) / (2 * Math.PI * n1), nG = p.n * p.i, d = `d = ${p.d} m`, P = `P = ${fmt(p.P)} MW`, n = `n = ${fmt(p.n)} 1/min`, i = `i = ${p.i} : 1`;
    const bild = (...x: string[]) => () => B.windrad({ d, zeilen: [P, n, i, ...x] }), vt = `v = ${fmt(v * 3.6, 1)} km/h`, Mt = `M = ${fmt(M / 1000)} kN·m`, nt = `n_Gen = ${fmt(nG)} 1/min`;
    const b = bild(), b1 = bild(vt), b2 = bild(vt, Mt), fertig = bild(vt, Mt, nt);
    return E([
      [gegGes(`${l(d)}, ${n}, ${w(P)}, ${i}`, `a) ${w('v')} der Blattspitze in km/h, b) ${mo('Drehmoment M')} in kN·m, c) Drehzahl des Generators`), nurBis(b, 'bauteil')],
      [`a) Die Blattspitze läuft auf dem gestrichelten Kreis. Pro Umdrehung legt sie den Umfang π · ${l('d')} zurück. Der Rotor macht ${fmt(p.n)} : 60 = ${d3(n1)} Umdrehungen pro Sekunde.`, zei(hebe(nurBis(b, 'mass'), d), 'v = π · d · n')],
      [`${eq(`${w('v')} = π · ${l(`${p.d} m`)} · ${fmt(p.n)} : 60 s = ${d2(v)} m/s`)}. Für km/h mal 3,6: ${eq(w(`${fmt(v * 3.6, 1)} km/h`))}`, res(b1, `v = π · ${p.d} m · ${fmt(p.n)} : 60 s = ${d2(v)} m/s`, vt)],
      [`b) Die Leistung liegt an der Rotorwelle an. Sie dreht langsam. Darum muss das ${mo('Drehmoment')} riesig sein. Umstellen: ${eq(`${mo('M')} = ${w('P')} : (2 · π · n)`)}`, zei(hebe(b1, P, n), 'P = M · 2 · π · n', 'M = P : (2 · π · n)')],
      [`Mega heisst Million: ${fmt(p.P)} MW = ${fmt(p.P * 1e6)} W. ${eq(`${mo('M')} = ${fmt(p.P * 1e6)} W : (2 · π · ${fmt(p.n)} : 60 s) = ${mo(`${fmt(M / 1000)} kN·m`)}`)}`, res(b2, `M = ${fmt(p.P * 1e6)} W : (2 · π · ${fmt(p.n)} : 60 s)`, Mt)],
      [`c) Das Getriebe übersetzt ins Schnelle. Dreht der Rotor einmal, dreht der Generator ${p.i}-mal. Also mal i: ${eq(`n_Gen = ${p.i} · ${fmt(p.n)} 1/min = ${fmt(nG)} 1/min`)}`, res(hebe(fertig, i), `n_Gen = ${p.i} · ${fmt(p.n)} 1/min`, nt)],
      [`Kontrolle von b) mit 9550: M = 9550 · ${fmt(p.P * 1000)} : ${fmt(p.n)} = ${fmt((9550 * p.P * 1000) / p.n / 1000)} kN·m. Das passt. Am Generator ist das Moment ${p.i}-mal kleiner.`, fertig],
    ]);
  },

  p43: (p) => {
    const M1 = (9550 * p.P) / p.n1, P2 = (p.M2 * p.n2) / 9550, MR = p.M * p.i * p.eta, r = p.d / 2000, F = MR / r, t = 'Kurbelwelle des Dieselmotors', rt = `r = ${d3(r)} m`;
    const a = an({ titel: t, M: 'M = ?', zeilen: [`P = ${p.P} kW`, `n = ${p.n1} 1/min`] }), a2 = an({ titel: t, M: `M = ${d2(M1)} N·m`, zeilen: [`P = ${p.P} kW`, `n = ${p.n1} 1/min`] });
    const b2 = an({ titel: t, M: `M = ${p.M2} N·m`, zeilen: [`P = ${d2(P2)} kW`, `n = ${p.n2} 1/min`] });
    const c1 = () => reifen({ M: `M_Rad = ${fmt(MR, 1)} N·m` }), c2 = () => reifen({ M: `M_Rad = ${fmt(MR, 1)} N·m`, r: rt, F: 'F = ?' }), fertig = () => reifen({ M: `M_Rad = ${fmt(MR, 1)} N·m`, r: rt, F: `F = ${fmt(F)} N` });
    return E([
      [gegGes(`a) ${w(`P = ${p.P} kW`)}, n = ${p.n1} 1/min. b) ${mo(`M = ${p.M2} N·m`)}, n = ${p.n2} 1/min. c) ${mo(`M = ${p.M} N·m`)}, i = ${d3(p.i)}, ${l(`d = ${p.d} mm`)}, η = ${d2(p.eta)}`, `a) ${mo('M')}, b) ${w('P')}, c) ${f('Antriebskraft F')}`), nurBis(a, 'bauteil')],
      [`a) Leistung und Drehzahl sind da, das Moment fehlt. Aus P = M · n : 9550 wird ${eq(`${mo('M')} = 9550 · ${w('P')} : n`)}.`, zei(hebe(a, 'M = ?'), 'P = M · n : 9550', 'M = 9550 · P : n')],
      [`${eq(`${mo('M')} = 9550 · ${p.P} : ${p.n1} = ${mo(`${d2(M1)} N·m`)}`)}`, res(a2, `M = 9550 · ${p.P} : ${p.n1}`, `M = ${d2(M1)} N·m`)],
      [`b) Jetzt ein anderer Betriebspunkt mit neuem M und neuem n. Die Formel brauchst du direkt: ${eq(`${w('P')} = ${p.M2} · ${p.n2} : 9550 = ${w(`${d2(P2)} kW`)}`)}`, res(hebe(b2, `M = ${p.M2} N·m`), `P = ${p.M2} · ${p.n2} : 9550`, `P = ${d2(P2)} kW`)],
      [`c) Im ersten Gang dreht das Rad ${d3(p.i)}-mal langsamer als der Motor. Das Moment wird dafür grösser: mal i. Verluste kosten etwas: mal η.`, zei(b2, 'M_Rad = M · i · η')],
      [`${eq(`${mo('M_Rad')} = ${p.M} N·m · ${d3(p.i)} · ${d2(p.eta)} = ${mo(`${fmt(MR, 1)} N·m`)}`)}`, res(c1, `M_Rad = ${p.M} N·m · ${d3(p.i)} · ${d2(p.eta)}`, `M_Rad = ${fmt(MR, 1)} N·m`)],
      [`Die ${f('Antriebskraft')} wirkt am Boden. Der Hebelarm ist der Radius: ${l(`${p.d} mm : 2 = ${d3(r)} m`)}. Kraft = Moment : Radius.`, zei(hebe(c2, rt), 'F = M_Rad : r')],
      [`${eq(`${f('F')} = ${fmt(MR, 1)} N·m : ${l(`${d3(r)} m`)} = ${f(`${fmt(F)} N`)}`)}`, res(fertig, `F = ${fmt(MR, 1)} N·m : ${d3(r)} m`, `F = ${fmt(F)} N`)],
      [`Kontrolle rückwärts: ${fmt(F)} N · ${d3(r)} m : ${d3(p.i)} : ${d2(p.eta)} = ${kon((R(F) * r) / p.i / p.eta, p.M, 'N·m', 0)}. Das ist das Moment an der Kurbelwelle.`, fertig],
    ]);
  },

  p44: (p) => {
    const n1 = p.n / 60, P = (p.M * p.n) / 9550, fa = P / 60, M = `M = ${p.M} N·m`, n = `n = ${p.n} 1/min`, t = 'Motorwelle', PW = 2 * Math.PI * n1 * p.M;
    const b = an({ titel: t, M, zeilen: [n, 'P = ?'] }), fertig = an({ titel: t, M, zeilen: [n, `P = ${d2(P)} kW`] });
    return E([
      [gegGes(`${mo(M)}, ${n}, die drei Zeilen von Jan`, `a) wo der Fehler steckt, b) die richtige ${w('Leistung P')}`), nurBis(b, 'bauteil')],
      [`Schau zuerst auf Jans Resultat: ${d3(fa)} kW, also nur ${fmt(fa * 1000)} W. Das ist wenig für eine Welle mit ${p.M} N·m. Prüfe darum jede Zeile.`, zei(b, `Jan: P = ${d3(fa)} kW ?`)],
      [`Zeile 2 benutzt die Zahlenwertgleichung. Dort sind die Einheiten fest: M in N·m, n in 1/min, P in kW. Die Zahl 9550 enthält die 60 schon.`, zei(hebe(b, n), 'P = M · n : 9550', 'n in 1/min')],
      [`a) Der Fehler steckt in Zeile 1: Jan teilt n durch 60. So wird zweimal durch 60 geteilt. Hier muss n in 1/min bleiben.`, zei(hebe(b, n), `nicht ${fmt(n1, 1)}, sondern ${p.n}`)],
      [`b) Einsetzen: ${eq(`${w('P')} = ${mo(String(p.M))} · ${p.n} : 9550`)}`, zei(b, `P = ${p.M} · ${p.n} : 9550`)],
      [`Resultat: ${eq(w(`P = ${d2(P)} kW`))}. Das ist 60-mal so viel wie bei Jan.`, res(fertig, `P = ${p.M} · ${p.n} : 9550`, `P = ${d2(P)} kW`)],
      [`Kontrolle mit 1/s, aber in der richtigen Formel: 2 · π · ${fmt(n1, 1)} 1/s · ${p.M} N·m = ${fmt(PW)} W. Das sind ${d2(PW / 1000)} kW.`, fertig],
    ]);
  },

  p55: (p) => {
    const k = (60 * (p.kW ? 1000 : 1)) / (2 * Math.PI), kt = p.kW ? fmt(k, 1) : d2(k), E_ = p.kW ? 'kW' : 'W';
    const u = (...zeilen: string[]) => () => umdrehung({ winkel: 'Winkel 2 · π', M: 'M', zeilen });
    return E([
      [gegGes(`${eq(`${w('P')} = ${mo('M')} · ω`)}, n in 1/min`, `a) ω aus n, b) die Zahl k für P in ${E_}, c) die Leistung bei ${p.x}-mal so viel Drehzahl`), () => umdrehung({ M: 'M' })],
      [`a) Verfolge die Nut im Bild. Bei einer Umdrehung dreht sie um den Winkel 2 · π. Bei n Umdrehungen sind es 2 · π · n.`, u('n Umdrehungen:', '2 · π · n')],
      [`Diese n Umdrehungen dauern eine Minute, also 60 s. Pro Sekunde ist es 60-mal weniger. Darum: ${eq('ω = 2 · π · n : 60')}`, res(u('n in 1/min', 'ω in 1/s'), 'ω = 2 · π · n : 60')],
      [`b) Setze dieses ω in P = M · ω ein. Es gibt ${eq(`${w('P')} = ${mo('M')} · 2 · π · n : 60`)}. So kommt P in W heraus.`, zei(u('ω = 2 · π · n : 60'), 'P = M · ω', 'P = M · 2 · π · n : 60')],
      p.kW
        ? [`Du willst aber kW. Teile nochmals durch 1000. M und n lässt du stehen. Alle festen Zahlen kommen zusammen in k: ${eq('k = 60 · 1000 : (2 · π)')}`, zei(u('P in kW'), 'P = M · n · 2 · π : (60 · 1000)', 'P = M · n : k')]
        : [`M und n lässt du stehen. Alle festen Zahlen kommen zusammen in k. Mal 2 · π und durch 60 ist dasselbe wie durch ${eq('k = 60 : (2 · π)')}`, zei(u('P in W'), 'P = M · n · 2 · π : 60', 'P = M · n : k')],
      [`${eq(`k = ${p.kW ? '60 000' : '60'} : 6,283 = ${kt}`)}${p.kW ? '. Gerundet 9550. Das ist die Zahl aus dem Tabellenbuch.' : '. In kW wäre k 1000-mal so gross, also rund 9550.'}`, res(u(`P in ${E_}`), `k = ${p.kW ? '60 · 1000' : '60'} : (2 · π)`, p.kW ? `k = ${kt} ≈ 9550` : `k = ${kt}`)],
      [`c) In P = M · n : k steht n oben und nur einmal. M und k bleiben gleich. Wird n ${p.x}-mal so gross, wird auch P <b>${p.x}-mal so gross</b>.`, zei(u(`n · ${p.x}`, `P · ${p.x}`), `P = M · (${p.x} · n) : k = ${p.x} · P`)],
      [`Kontrolle mit Zahlen: M = 10 N·m, n = 1000/min. Lang: 10 · 2 · π · 1000 : 60 = 1047 W. Kurz: 10 · 1000 : ${kt} = ${p.kW ? `${d3(10000 / k)} kW` : `${fmt(10000 / R(k, 2))} W`}. Beides ist gleich.`, u(`P = M · n : ${p.kW ? '9550' : kt}`, `P in ${E_}`)],
    ]);
  },
};
