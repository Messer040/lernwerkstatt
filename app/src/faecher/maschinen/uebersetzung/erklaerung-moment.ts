// Bild-Erklärung Übersetzung, Karte «Drehmoment und Leistung» (u17–u21, u30, u36–u38).
import type { SchrittMap } from '../../../core/erklaerung';
import { C } from '../../../core/draw/svg';
import { E, gegGes, mitZeilen, type Bild } from '../../../core/schritte';
import { eq, f, l, m, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { MW_UEBERSETZUNG } from '../getriebearten/mw/aufgaben';
import { paarKraft } from '../getriebearten/mw/bilder';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';
import { abrollen, balken, eingriff, gl, radHell, radien, rpm, wHell, wort, zeig, zHell } from './erklaerung-bilder';

const PI = Math.PI, N1 = v('n_1'), M1 = m('M_1');
const nm = (x: number, d?: number) => `${fmt(x, d)} Nm`;
const R = (t: boolean) => (t ? '<b>richtig</b>' : '<b>falsch</b>');

export const MOMENT: SchrittMap = {
  u17: (p) => {
    const i = p.z2 / p.z1, n2 = p.n1 / i, Mo = p.M1 * i, M2 = Mo * p.eta, b = (u: string, q = ''): Bild => () => B.reihe({ zs: [p.z1, p.z2], cw: true, unten: [`M_1 = ${p.M1} Nm`, u], ...(q ? { oben: [`z_1 = ${p.z1}`, q] } : {}) });
    const M0 = p.M1 * zeig(i);
    return E([
      [gegGes(`z_1 = ${p.z1}, z_2 = ${p.z2}, ${v('n_1 = ' + rpm(p.n1))}, ${m(`M_1 = ${p.M1} Nm`)}, η = ${fmt(p.eta)}`, `${v('n_2')} und ${m('M_2')}`), b('M_2 = ?')],
      [`Beide Fragen brauchen i: ${eq(`i = ${p.z2} : ${p.z1} = ${fmt(i)}`)}. Das grosse Rad dreht langsamer.`, mitZeilen(radHell(b('M_2 = ?'), 0, 1), [`i = ${p.z2} : ${p.z1} = ${fmt(i)}`])],
      [`a) Drehzahl ins Langsame, also teilen: ${eq(`${v('n_2')} = ${fmt(p.n1)} : ${fmt(i)} ${gl(p.n1 / zeig(i), n2)} ${v(rpm(n2))}`)}`, balken('Drehzahl', [['Ritzel', p.n1, rpm(p.n1), C.V], ['Rad', n2, rpm(n2), C.V]])],
      ['Warum wird das Moment grösser? Am Eingriff drückt auf beide Räder dieselbe Kraft. Beim grossen Rad liegt sie weiter weg von der Mitte. Der Hebelarm ist länger.', radien(b('M_2 = ?'), 'r_1', 'r_2')],
      [`Ohne Verluste wären es ${eq(`${p.M1} Nm · ${fmt(i)} ${gl(M0, Mo)} ${m(nm(Mo))}`)}. η = ${fmt(p.eta)} heisst: Davon kommen nur ${Math.round(p.eta * 100)} % an.`, balken('Drehmoment', [['am Ritzel', p.M1, `${p.M1} Nm`, C.M], ['am Rad, ohne Verluste', Mo, nm(Mo), C.M]])],
      [`b) Mit Verlusten: ${eq(`${m('M_2')} = ${p.M1} Nm · ${fmt(i)} · ${fmt(p.eta)} ${gl(M0 * p.eta, M2)} ${m(nm(M2))}`)}`, mitZeilen(b(`M_2 = ${nm(M2)}`), [`M_2 = ${p.M1} · ${fmt(i)} · ${fmt(p.eta)} ${gl(M0 * p.eta, M2)} ${nm(M2)}`], { resultat: true })],
      [`Kontrolle mit M · n: Motor ${p.M1} · ${fmt(p.n1)} = ${fmt(p.M1 * p.n1)}, Rad ${fmt(M2)} · ${fmt(n2)} = ${fmt(zeig(M2) * zeig(n2))}. Verhältnis ${fmt((zeig(M2) * zeig(n2)) / (p.M1 * p.n1))}, also genau η (bis auf die Rundung).`, balken('M · n', [['am Ritzel', p.M1 * p.n1, fmt(p.M1 * p.n1), C.GRAU], ['am Rad', M2 * n2, fmt(zeig(M2) * zeig(n2)), C.GRAU]])],
    ]);
  },

  u18: (p) => {
    const w = (2 * PI * p.n1) / 60, W = p.P * 1000, Mm = W / w, i = p.z2 / p.z1, M2 = Mm * i * p.eta, b = (ab: string): Bild => () => B.schema({ stufen: [[p.z1, p.z2]], an: `P = ${fmt(p.P)} kW`, ab });
    const roh = zeig(Mm) * zeig(i) * p.eta;
    return E([
      [gegGes(`${v(`P = ${fmt(p.P)} kW`)}, ${v('n_1 = ' + rpm(p.n1))}, z_1 = ${p.z1}, z_2 = ${p.z2}, η = ${fmt(p.eta)}`, `${M1} und ${m('M_2')}`), b('M_2 = ?')],
      ['Der Motor gibt Leistung ab: Drehmoment mal Drehgeschwindigkeit. Leistung und Drehzahl kennst du. Also findest du zuerst M_1 an der gelben Motorwelle.', wHell(b('M_2 = ?'), 0)],
      [`P rechnet mit ω, nicht mit n. Eine Umdrehung ist 2 · π. Pro Sekunde sind es n : 60 Umdrehungen: ${eq(`ω = 2 · π · ${fmt(p.n1)} : 60 = ${fmt(w)} 1/s`)}`, mitZeilen(wHell(b('M_2 = ?'), 0), [`ω = 2 · π · ${fmt(p.n1)} : 60 = ${fmt(w)} 1/s`])],
      [`a) Leistung in Watt einsetzen: ${fmt(p.P)} kW = ${fmt(W)} W. ${eq(`${M1} = ${fmt(W)} W : ${fmt(w)} 1/s ${gl(W / zeig(w), Mm)} ${m(nm(Mm))}`)}`, mitZeilen(wHell(b('M_2 = ?'), 0), [`M_1 = ${fmt(W)} : ${fmt(w)} ${gl(W / zeig(w), Mm)} ${nm(Mm)}`], { resultat: true })],
      [`Das Radpaar: ${eq(`i = ${p.z2} : ${p.z1} = ${fmt(i)}`)}. Die Drehzahl sinkt, das Moment steigt um diesen Faktor.`, mitZeilen(zHell(b('M_2 = ?'), 1, 2), [`i = ${p.z2} : ${p.z1} = ${fmt(i)}`])],
      [`b) ${eq(`${m('M_2')} = ${fmt(Mm)} Nm · ${fmt(i)} · ${fmt(p.eta)} ${gl(roh, M2)} ${m(nm(M2))}`)}. η macht das Resultat etwas kleiner.`, mitZeilen(wHell(b(`M_2 = ${nm(M2)}`), 1), [`M_2 = ${fmt(Mm)} · ${fmt(i)} · ${fmt(p.eta)} ${gl(roh, M2)} ${nm(M2)}`], { resultat: true })],
      [`Kontrolle über die Leistung am Rad: ω_2 = ${fmt(w)} : ${fmt(i)} ${gl(zeig(w) / zeig(i), w / i)} ${fmt(w / i)} 1/s. P_2 = ${fmt(M2)} · ${fmt(w / i)} ≈ ${fmt((zeig(M2) * zeig(w / i)) / 1000)} kW. Das ist ${fmt(p.P)} kW · ${fmt(p.eta)} = ${fmt(p.P * p.eta)} kW. Passt.`, balken('Leistung', [['Motor', p.P, `${fmt(p.P)} kW`, C.V], ['am Rad', p.P * p.eta, `${fmt(p.P * p.eta)} kW`, C.V]])],
    ]);
  },

  u19: (p) => {
    const ig = p.i1 * p.i2, eg = p.eta * p.eta, X = p.M2 / (ig * eg), o = p.M2 / ig, b = (an: string): Bild => () => B.schema({ stufen: [[18, Math.round(18 * p.i1)], [16, Math.round(16 * p.i2)]], namen: ['', `i_1 = ${fmt(p.i1)}`, '', `i_2 = ${fmt(p.i2)}`], an, ab: `M_ab = ${p.M2} Nm` });
    const Mz = X * p.i1 * p.eta;
    return E([
      [gegGes(`${m(`M_ab = ${p.M2} Nm`)}, i_1 = ${fmt(p.i1)}, i_2 = ${fmt(p.i2)}, η = ${fmt(p.eta)} pro Stufe`, `Motormoment ${M1}`), b('M_1 = ?')],
      ['Du kennst das Ende und suchst den Anfang. Überlege darum zuerst vorwärts: Jede Stufe macht das Moment grösser, die Reibung nimmt etwas weg.', wHell(b('M_1 = ?'), 2)],
      [`Die Übersetzungen malnehmen: ${eq(`i_ges = ${fmt(p.i1)} · ${fmt(p.i2)} = ${fmt(ig, 3)}`)}`, mitZeilen(zHell(b('M_1 = ?'), 2, 4), [`i_ges = ${fmt(p.i1)} · ${fmt(p.i2)} = ${fmt(ig, 3)}`])],
      [`Die Verluste auch: Stufe 2 bekommt nur noch, was Stufe 1 durchlässt. ${eq(`η_ges = ${fmt(p.eta)} · ${fmt(p.eta)} = ${fmt(eg, 4)}`)}`, mitZeilen(zHell(b('M_1 = ?'), 1, 2, 3, 4), [`η_ges = ${fmt(p.eta)} · ${fmt(p.eta)} = ${fmt(eg, 4)}`])],
      [`Umstellen: Vorwärts wird mit i_ges und η_ges malgenommen. Rückwärts teilst du durch beide. ${eq(`${M1} = ${p.M2} Nm : (${fmt(ig, 3)} · ${fmt(eg, 4)}) = ${m(nm(X))}`)}`, mitZeilen(wHell(b(`M_1 = ${nm(X)}`), 0), [`M_1 = ${p.M2} : (${fmt(ig, 3)} · ${fmt(eg, 4)}) = ${nm(X)}`], { resultat: true })],
      [`Ohne Verluste reichten ${p.M2} : ${fmt(ig, 3)} = ${nm(o)}. Der Motor muss etwas mehr geben, weil er die Reibung mitbezahlt. Kommt bei dir weniger heraus, hast du mit η malgenommen.`, balken('Motormoment', [['ohne Verluste', o, nm(o), C.M], ['mit Verlusten', X, nm(X), C.M]], 1)],
      [`Kontrolle vorwärts: Nach Stufe 1 sind es ${fmt(X)} · ${fmt(p.i1)} · ${fmt(p.eta)} = ${nm(zeig(X) * p.i1 * p.eta)}. Nach Stufe 2: ${fmt(zeig(X) * p.i1 * p.eta)} · ${fmt(p.i2)} · ${fmt(p.eta)} = ${nm(zeig(zeig(X) * p.i1 * p.eta) * p.i2 * p.eta)}. Verlangt sind ${p.M2} Nm (Rest ist Rundung).`, balken('Drehmoment von Welle zu Welle', [['Motor', X, nm(X), C.M], ['Zwischenwelle', Mz, nm(Mz), C.M], ['Abtrieb', p.M2, `${p.M2} Nm`, C.M]])],
    ]);
  },

  u20: (p) => {
    const b = (ab: string): Bild => () => B.schema({ stufen: [[18, 18 * p.i1], [16, 16 * p.i2]], namen: ['', `i_1 = ${p.i1}`, '', `i_2 = ${p.i2}`], an: `M_1 = ${p.M1} Nm`, ab }), z = p.M1 * p.i1, r = z * p.i2;
    return E([
      ['Entscheide zuerst die Richtung. Beide getriebenen Räder (gelb) sind grösser. Es geht ins Langsame. Also muss das Drehmoment am Abtrieb <b>grösser</b> sein als am Motor.', zHell(b('M_ab ≈ ?'), 2, 4)],
      [`Rechne im Kopf Stufe um Stufe. Nach Stufe 1: ${eq(`${p.M1} · ${p.i1} = ${m(z + ' Nm')}`)}. Das ist das Moment an der Zwischenwelle.`, mitZeilen(wHell(b('M_ab ≈ ?'), 1), [`${p.M1} · ${p.i1} = ${z} Nm`])],
      [`Stufe 2 vergrössert diesen Wert nochmals: ${eq(`${z} · ${p.i2} = ${m(r + ' Nm')}`)}. Richtig ist ${wort(AUFGABEN, 'u20', p)}.`, mitZeilen(wHell(b(`M_ab ≈ ${r} Nm`), 2), [`${z} · ${p.i2} = ${r} Nm`], { resultat: true })],
      [`«etwa ${p.M1 * (p.i1 + p.i2)} Nm» entsteht mit ${p.i1} + ${p.i2}. Stufe 2 legt aber nicht einfach etwas dazu. Sie vervielfacht, was schon da ist.`, balken('Drehmoment', [['Motor', p.M1, `${p.M1} Nm`, C.M], ['nach Stufe 1', z, `${z} Nm`, C.M], ['nach Stufe 2', r, `${r} Nm`, C.M]])],
    ]);
  },

  u21: (p) => {
    const b = (oben: string[], unten?: string[]): Bild => () => B.reihe({ zs: [20, 20 * Math.min(p.i, 4)], cw: true, oben, unten });
    return E([
      ['Leistung hat zwei Zutaten: Drehmoment und Drehzahl. Prüfe beide einzeln. Erst dann kannst du etwas über die Leistung sagen.', b(['Motor', `i = ${p.i}`])],
      [`Drehmoment: Es wird am Abtrieb ${p.i}-mal grösser. Das hat der Kollege wohl gespürt.`, balken('Drehmoment (Beispiel)', [['Motor', 10, '10 Nm', C.M], ['Abtrieb', 10 * p.i, `10 · ${p.i} = ${10 * p.i} Nm`, C.M]])],
      [`Drehzahl: Sie wird ${p.i}-mal kleiner. Das hat er vergessen.`, balken('Drehzahl (Beispiel)', [['Motor', 1200, '1200 /min', C.V], ['Abtrieb', 1200 / p.i, `1200 : ${p.i} = ${fmt(1200 / p.i)} /min`, C.V]])],
      [`Beides zusammen: mal ${p.i} und durch ${p.i} hebt sich auf. Richtig ist: ${wort(AUFGABEN, 'u21', p)}.`, balken('M · n (Beispiel)', [['Motor', 12000, '10 · 1200 = 12\'000', C.GRAU], ['Abtrieb', 12000, `${10 * p.i} · ${fmt(1200 / p.i)} = 12'000`, C.GRAU]])],
      ['«Richtig, aber nur ohne Verluste» klingt vorsichtig, ist aber auch falsch. Ohne Verluste bleibt die Leistung gerade gleich. Mit Verlusten kommt sogar etwas weniger heraus. Mehr wird es nie.', b(['Motor: P_1', 'P_2 = P_1 · η'])],
    ]);
  },

  u30: (p) => {
    const i = p.i1 * p.i2, w = (2 * PI * p.n1) / 60, W = p.P * 1000, Mm = W / w, eg = p.eta * p.eta, MT = Mm * i * eg, r = p.dT / 2000, F = MT / r, nT = p.n1 / i, vh = (PI * p.dT * nT) / 60000;
    const b = (ab?: string): Bild => () => B.schema({ stufen: [[p.z1, p.z2], [p.z3, p.z4]], an: 'n_1 = ' + rpm(p.n1), trommel: 'ø' + p.dT + ' mm', ab: ab as string }), q = b('v = ?'), Z = (x: Bild, ...t: string[]) => mitZeilen(x, t, { resultat: true });
    const rT = zeig(Mm) * zeig(i) * zeig(eg, 4), rF = zeig(MT) / r, rm = zeig(F) / 9.81, U = (PI * p.dT) / 1000, rv = (PI * p.dT * zeig(nT)) / 60000;
    return E([
      [gegGes(`${v(`P_1 = ${fmt(p.P)} kW`)}, ${v('n_1 = ' + rpm(p.n1))}, z_1 bis z_4 = ${p.z1}, ${p.z2}, ${p.z3}, ${p.z4}, η = ${fmt(p.eta)} pro Stufe, ${l(`d = ${p.dT} mm`)}`, `${M1}, i_ges, ${v('n_T')}, P_T, ${m('M_T')}, ${f('F')}, m und ${v('v')}`), q],
      [`a) Beginne an der Motorwelle. Leistung durch Winkelgeschwindigkeit: ${eq(`ω = 2 · π · ${fmt(p.n1)} : 60 = ${fmt(w)} 1/s`)}, ${eq(`${M1} = ${fmt(W)} W : ${fmt(w)} 1/s ${gl(W / zeig(w), Mm)} ${m(nm(Mm))}`)}`, Z(wHell(q, 0), `M_1 = ${fmt(W)} : ${fmt(w)} ${gl(W / zeig(w), Mm)} ${nm(Mm)}`)],
      [`b) ${eq(`i_ges = (${p.z2} : ${p.z1}) · (${p.z4} : ${p.z3}) = ${fmt(p.i1)} · ${fmt(p.i2)} = <b>${fmt(i)}</b>`)}`, Z(zHell(q, 1, 2, 3, 4), `i_ges = ${fmt(p.i1)} · ${fmt(p.i2)} = ${fmt(i)}`)],
      [`c) Die Trommel dreht mit der letzten Welle: ${eq(`${v('n_T')} = ${fmt(p.n1)} : ${fmt(i)} = ${v(rpm(nT))}`)}`, Z(wHell(q, 2), `n_T = ${fmt(p.n1)} : ${fmt(i)} = ${rpm(nT)}`)],
      [`d) Die Leistung verliert in jeder Stufe etwas. i spielt hier keine Rolle. ${eq(`η_ges = ${fmt(p.eta)} · ${fmt(p.eta)} = ${fmt(eg, 4)}`)}, ${eq(`${v('P_T')} = ${fmt(p.P)} · ${fmt(eg, 4)} = ${v(fmt(p.P * eg) + ' kW')}`)}`, balken('Leistung', [['Motor', p.P, `${fmt(p.P)} kW`, C.V], ['nach Stufe 1', p.P * p.eta, `${fmt(p.P * p.eta)} kW`, C.V], ['Trommel', p.P * eg, `${fmt(p.P * eg)} kW`, C.V]])],
      [`e) Beim Moment zählen beide: ${eq(`${m('M_T')} = ${fmt(Mm)} · ${fmt(i)} · ${fmt(eg, 4)} ${gl(rT, MT)} ${m(nm(MT))}`)}`, balken('Drehmoment', [['Motor', Mm, nm(Mm), C.M], ['Trommel', MT, nm(MT), C.M]])],
      [`f) Das Seil zieht am Rand der Trommel. Der Hebelarm ist der Radius: ${eq(`${l('r')} = ${p.dT} mm : 2 = ${l(fmt(r, 3) + ' m')}`)}. ${eq(`${f('F')} = ${fmt(MT)} Nm : ${fmt(r, 3)} m ${gl(rF, F)} ${f(fmt(F) + ' N')}`)}`, Z(wHell(b(), 2), `F = ${fmt(MT)} : ${fmt(r, 3)} ${gl(rF, F)} ${fmt(F)} N`)],
      [`g) Diese Kraft trägt das Gewicht der Last: ${eq(`m = ${fmt(F)} N : 9,81 m/s² ${gl(rm, F / 9.81)} <b>${fmt(F / 9.81)} kg</b>`)}`, Z(b(), `m = ${fmt(F)} : 9,81 ${gl(rm, F / 9.81)} ${fmt(F / 9.81)} kg`)],
      [`h) Pro Umdrehung wickelt die Trommel ${eq(`π · ${fmt(p.dT / 1000, 3)} m = ${fmt(U, 3)} m`)} auf. ${eq(`${v('v')} = π · ${fmt(p.dT / 1000, 3)} m · ${fmt(nT)} : 60 s ${gl(rv, vh)} ${v(fmt(vh) + ' m/s')}`)}`, mitZeilen(abrollen(1, { u: `Umfang = ${fmt(U, 3)} m`, a: '1 Umdrehung der Trommel' }), [`v = π · ${fmt(p.dT / 1000, 3)} · ${fmt(nT)} : 60 ${gl(rv, vh)} ${fmt(vh)} m/s`], { resultat: true })],
      [`Kontrolle über den anderen Weg: Hubleistung ist F · v = ${fmt(F)} N · ${fmt(vh, 3)} m/s = ${fmt((zeig(F) * zeig(vh, 3)) / 1000)} kW. Bei d) waren es ${fmt(p.P * eg)} kW. Damit sind M_T, F und v geprüft.`, balken('Leistung an der Trommel', [['aus P_1 · η_ges', p.P * eg, `${fmt(p.P * eg)} kW`, C.V], ['aus F · v', (F * vh) / 1000, `${fmt((zeig(F) * zeig(vh, 3)) / 1000)} kW`, C.V]])],
    ]);
  },

  u36: (p) => {
    const i = p.z2 / p.z1, ls = i > 1, M2 = p.M * i, n2 = p.n / i, b = (u: string): Bild => () => B.reihe({ zs: [p.z1, p.z2], cw: true, unten: [`M_1 = ${p.M} Nm`, u] }), a: Bild = () => B.schema({ stufen: [[p.z1, p.z2]], an: `M_1 = ${p.M} Nm`, ab: 'M_2 = ?', fluss: false }), I = fmt(i, 3);
    return E([
      [gegGes(`${m(`M_1 = ${p.M} Nm`)}, ${v(`n_1 = ${rpm(p.n)}`)}, z_1 = ${p.z1}, z_2 = ${p.z2}, keine Verluste`, `i, ${m('M_2')}, ${v('n_2')} und die Regel`), a],
      [`Schau zuerst, welches Rad grösser ist. Das getriebene Rad z_2 (gelb) ist hier ${ls ? 'grösser' : 'kleiner'}. Es geht also ins ${ls ? 'Langsame' : 'Schnelle'}. Du erwartest i ${ls ? 'grösser' : 'kleiner'} als 1.`, radHell(b('M_2 = ?'), 1)],
      [`a) ${eq(`i = ${p.z2} : ${p.z1} = <b>${I}</b>`)}`, mitZeilen(zHell(a, 1, 2), [`i = ${p.z2} : ${p.z1} = ${I}`], { resultat: true })],
      [`b) Gleiche Kraft am Zahn, aber der Hebelarm von Rad 2 ist ${I}-mal so lang. Darum: ${eq(`${m('M_2')} = ${p.M} Nm · ${I} = ${m(nm(M2))}`)}`, mitZeilen(radien(b(`M_2 = ${nm(M2)}`)), [`M_2 = ${p.M} · ${I} = ${nm(M2)}`], { resultat: true })],
      [`c) Die Drehzahl macht das Gegenteil: ${eq(`${v('n_2')} = ${p.n} : ${I} = ${v(rpm(n2))}`)}`, balken('Drehzahl', [['Motor', p.n, rpm(p.n), C.V], ['Rad 2', n2, rpm(n2), C.V]])],
      [`d) Bei z_1 ${ls ? '<' : '>'} z_2 gilt immer: ${wort(MW_UEBERSETZUNG, 'u36', p, 3)}. «M_2 grösser, n_2 grösser als am Motor» geht nie. Dann käme mehr Leistung heraus als hinein.`, balken('Drehmoment', [['Motor', p.M, `${p.M} Nm`, C.M], ['Rad 2', M2, nm(M2), C.M]])],
      [`Kontrolle: M · n muss gleich bleiben. ${p.M} · ${p.n} = ${fmt(p.M * p.n)} und ${fmt(M2)} · ${fmt(n2)} ${gl(zeig(M2) * zeig(n2), p.M * p.n)} ${fmt(zeig(M2) * zeig(n2))}. Kein Verlust, also gleiche Leistung.`, balken('M · n', [['Motor', p.M * p.n, fmt(p.M * p.n), C.GRAU], ['Rad 2', M2 * n2, fmt(zeig(M2) * zeig(n2)), C.GRAU]])],
    ]);
  },

  u37: (p) => {
    const k = p.z1 < p.z2, b: Bild = () => paarKraft(p.z1, p.z2), r: Bild = () => B.reihe({ zs: [p.z1, p.z2], cw: true }), g = k ? 'kleiner' : 'grösser';
    return E([
      ['Trenne zwei Orte. <b>Am Eingriff</b> berühren sich die Räder. Dort müssen Kraft und Geschwindigkeit zusammenpassen. <b>An den Wellen</b> kommt der Radius dazu. Dort darf es verschieden sein.', b],
      [`a) F_1 > F_2 ist ${R(false)}. Zahn drückt auf Zahn, der andere drückt gleich stark zurück. Die Pfeile sind gleich lang und zeigen gegeneinander.`, mitZeilen(b, ['F_1 = F_2'], { resultat: true })],
      [`b) M_1 < M_2 ist ${R(k)}. Moment ist Kraft mal Radius. Die Kraft ist gleich, Rad 1 hat aber den ${k ? 'kleineren' : 'grösseren'} Radius. Also ist M_1 ${g}.`, balken('Drehmoment', [['M_1 = F · r_1', p.z1, `${p.z1} Teile`, C.M], ['M_2 = F · r_2', p.z2, `${p.z2} Teile`, C.M]])],
      [`c) v_u1 > v_u2 ist ${R(false)}. Am Berührpunkt laufen beide Zähne zusammen weiter. Wäre einer schneller, würde er durch den anderen hindurchgehen.`, eingriff(r, 0, true)],
      [`d) F_1 · r_1 = F_2 · r_2 ist ${R(false)}. Das hiesse M_1 = M_2. Das ginge nur bei gleich grossen Rädern. Hier sind es ${p.z1} und ${p.z2} Zähne.`, radien(r)],
      [`e) n_1 > n_2 ist ${R(k)}. Beide schieben gleich viele Zähne weiter. Rad 1 hat ${k ? 'weniger' : 'mehr'} Zähne, also dreht es ${k ? 'öfter' : 'weniger oft'}.`, balken('Drehzahl', [['Rad 1', p.z2, `${p.z2} Teile`, C.V], ['Rad 2', p.z1, `${p.z1} Teile`, C.V]])],
      [`f) n_1 · z_1 = n_2 · z_2 ist ${R(true)}. Umdrehungen mal Zähne gibt die Zähne pro Minute. Beispiel: Macht Rad 1 ${p.z2} Umdrehungen, macht Rad 2 genau ${p.z1}. Beide Male sind es ${p.z1 * p.z2} Zähne.`, mitZeilen(radHell(r, 0, 1), [`${p.z2} · ${p.z1} = ${p.z1} · ${p.z2} = ${p.z1 * p.z2} Zähne`])],
    ]);
  },

  u38: (p) => {
    const pr = Math.round(p.eta * 100), ganz = Number.isInteger(p.i), I = fmt(p.i), b: Bild = () => B.schema({ stufen: [[24, 24], [16, 16 * p.i]], namen: ['z_1', 'z_2', 'z_3', 'z_4'], an: 'M_1, n_1', ab: 'M_2, n_2' }), x = p.i * p.eta;
    return E([
      ['Merke dir vor dem Lesen eine Trennung: Die Zähne bestimmen die <b>Drehzahl</b>. Die Reibung bestimmt, wie viel <b>Moment und Leistung</b> verloren geht. Prüfe jede Aussage damit.', b],
      [`a) ist ${R(ganz)}. Probiere es mit z_3 = 17: ${eq(`z_4 = 17 · ${I} = ${fmt(17 * p.i)}`)}. ${ganz ? 'Eine ganze Zahl mal eine ganze Zahl bleibt ganz.' : 'Halbe Zähne gibt es nicht. Schon ein Gegenbeispiel genügt, weil dort «zu jedem Ritzel» steht.'}`, mitZeilen(zHell(b, 3, 4), [`z_4 = 17 · ${I} = ${fmt(17 * p.i)}`])],
      [`b) ist ${R(true)}. ${eq(`${m('M_2')} = ${M1} · ${I} · ${fmt(p.eta)} = ${fmt(x)} · ${M1}`)}. Die Reibung nimmt nur wenig weg. Die Übersetzung bringt viel mehr dazu.`, balken('Drehmoment', [['M_1', 1, '1-mal M_1', C.M], ['M_2', x, `${fmt(x)}-mal M_1`, C.M]])],
      [`c) ist ${R(false)}. Hier ist η in die Drehzahl gerutscht. Ein Zahn kann nicht verloren gehen: ${eq(`${N1} = ${I} · ${v('n_2')}`)}, mit oder ohne Reibung.`, balken('Drehzahl', [['n_1', p.i, `${I}-mal n_2`, C.V], ['n_2', 1, '1-mal n_2', C.V]])],
      [`d) ist ${R(true)}. η = ${fmt(p.eta)} heisst: Von 100 % kommen ${pr} % an. ${eq(`100 % − ${pr} % = ${100 - pr} %`)} werden Wärme.`, balken('Drehmoment am Abtrieb', [['ohne Reibung', 100, '100 %', C.M], ['mit Reibung', pr, `${pr} %`, C.M]])],
      [`e) ist ${R(p.la)}. Ist das getriebene Rad z_2 grösser, wird i = z_2 : z_1 grösser als 1. Das Rad dreht langsamer, also geht es ins Langsame. Das zeigt hier auch das Paar z_3 und z_4.`, zHell(b, 4)],
    ]);
  },
};
