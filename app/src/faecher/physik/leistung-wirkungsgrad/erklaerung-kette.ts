// Bild-Erklärungen zur Karte «Gesamtwirkungsgrad»: Verluste hintereinander, vorwärts und rückwärts.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, nurBis, tausche } from '../../../core/schritte';
import { eq, f, l, v as w } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { AUFGABEN_PUMPSPEICHER } from './pumpspeicher';
import { R, d2, d3, g, gl, kon, res, stufe, zei } from './erklaerung-hilfe';

type Block = [string, string];
const kette = (bl: Block[], loss?: string[]) => (...P: string[]) => () => B.fluss(bl, P, loss ? { loss } : {});
const P53 = AUFGABEN_PUMPSPEICHER.find((t) => t.id === 'p53')!;

export const KETTE: SchrittMap = {
  p6: (p) => {
    const e = p.e1 * p.e2, Pm = p.Pzu * p.e1, P2 = p.Pzu * e, z = `P_1 = ${fmt(p.Pzu, 1)} kW`;
    const k = kette([['Motor', `η_1 = ${d2(p.e1)}`], ['Getriebe', `η_2 = ${d2(p.e2)}`]]), b = k(z, '', 'P_2 = ?'), fertig = k(z, `${d2(Pm)} kW`, `P_2 = ${d2(P2)} kW`);
    return E([
      [gegGes(`${w(z)}, η_1 = ${d2(p.e1)}, η_2 = ${d2(p.e2)}`, `a) Gesamtwirkungsgrad η, b) ${w('Leistung P_2')} am Ausgang`), nurBis(b, 'mass')],
      [`Die Leistung fliesst zuerst durch den Motor, dann durch das Getriebe. Das Getriebe bekommt nur, was der Motor übrig lässt.`, stufe(b, 0, 2)],
      [`Nimm 1 kW am Eingang. Nach dem Motor sind es ${d2(p.e1)} kW. Davon lässt das Getriebe den Teil ${d2(p.e2)} übrig. Ein Teil von einem Teil heisst: multiplizieren.`, stufe(k('1 kW', `${d2(p.e1)} kW`, '?'), 1, 2)],
      [`a) ${eq(`η = η_1 · η_2 = ${d2(p.e1)} · ${d2(p.e2)} = ${d3(e)}`)}. Das ist kleiner als jeder Einzelwert.`, res(k('1 kW', `${d2(p.e1)} kW`, `${d3(e)} kW`), `η = ${d2(p.e1)} · ${d2(p.e2)}`, `η = ${d3(e)}`)],
      [`b) Jetzt behandelst du die Kette wie eine einzige Maschine mit η = ${d3(e)}. Vorwärts heisst mal η: ${eq(`${w('P_2')} = η · ${w('P_1')}`)}`, zei(hebe(b, z, 'P_2 = ?'), 'P_2 = η · P_1')],
      [`${eq(`${w('P_2')} = ${d3(e)} · ${fmt(p.Pzu, 1)} kW = ${w(`${d2(P2)} kW`)}`)}`, res(k(z, '', `P_2 = ${d2(P2)} kW`), `P_2 = ${d3(e)} · ${fmt(p.Pzu, 1)} kW`, `P_2 = ${d2(P2)} kW`)],
      [`Kontrolle Stufe für Stufe: Nach dem Motor ${d2(p.e1)} · ${fmt(p.Pzu, 1)} kW = ${d2(Pm)} kW. Nach dem Getriebe ${d2(p.e2)} · ${d2(Pm)} kW = ${kon(p.e2 * R(Pm, 2), P2, 'kW', 2)}.`, fertig],
    ]);
  },

  p15: (p) => {
    const e = p.e1 * p.e2 * p.e3, FG = p.m * g, P2 = (FG * p.v) / 1000, P1 = P2 / e, a = `P_2 = ${d2(P2)} kW`, b3 = P2 / p.e3, b2_ = b3 / p.e2;
    const k = kette([['Motor', `η_1 = ${d2(p.e1)}`], ['Getriebe', `η_2 = ${d2(p.e2)}`], ['Trommel', `η_3 = ${d2(p.e3)}`]]), vt = `v = ${d2(p.v)} m/s`;
    const b = k('P_1 = ?', '', '', vt), b2 = k('P_1 = ?', '', '', a), fertig = k(`P_1 = ${d2(P1)} kW`, `${d2(b2_)} kW`, `${d2(b3)} kW`, a);
    const last = (P: string, FGt?: string) => () => { const s = B.heben({ m: `m = ${p.m} kg`, lines: FGt ? [P, vt, FGt] : [P, vt], c0: true }); return s; };
    return E([
      [gegGes(`m = ${p.m} kg, ${w(vt)}, η_1 = ${d2(p.e1)}, η_2 = ${d2(p.e2)}, η_3 = ${d2(p.e3)}`, `a) Gesamtwirkungsgrad η, b) ${w('Hubleistung P_2')}, c) ${w('Motorleistung P_1')}`), nurBis(b, 'mass')],
      [`Drei Maschinen sitzen hintereinander. Jede gibt nur einen Teil weiter. Darum multiplizierst du alle drei Werte.`, zei(hebe(b, `η_1 = ${d2(p.e1)}`, `η_2 = ${d2(p.e2)}`, `η_3 = ${d2(p.e3)}`), 'η = η_1 · η_2 · η_3')],
      [`a) ${eq(`η = ${d2(p.e1)} · ${d2(p.e2)} · ${d2(p.e3)} = ${d3(e)}`)}`, res(b, `η = ${d2(p.e1)} · ${d2(p.e2)} · ${d2(p.e3)}`, `η = ${d3(e)}`)],
      [`b) Jetzt schaust du ganz rechts, auf die Last. Das Seil hält die ${f('Gewichtskraft')}: ${eq(`${f('F_G')} = ${p.m} kg · 9,81 m/s² = ${f(`${fmt(FG)} N`)}`)}`, zei(hebe(last('P_2 = ?'), 'F_G'), `F_G = m · g = ${fmt(FG)} N`)],
      [`Diese Kraft bewegt sich mit v nach oben: ${eq(`${w('P_2')} = ${fmt(FG)} N · ${d2(p.v)} m/s = ${fmt(P2 * 1000)} W = ${w(`${d2(P2)} kW`)}`)}`, res(last(a, `F_G = ${fmt(FG)} N`), `P_2 = F_G · v = ${fmt(FG)} N · ${d2(p.v)} m/s`, a)],
      [`c) Von rechts zurück nach links wird die Leistung grösser. Darum teilst du durch η: ${eq(`${w('P_1')} = ${w('P_2')} : η`)}`, zei(hebe(b2, a, 'P_1 = ?'), 'P_1 = P_2 : η')],
      [`${eq(`${w('P_1')} = ${d2(P2)} kW : ${d3(e)} = ${w(`${d2(P1)} kW`)}`)}`, res(k(`P_1 = ${d2(P1)} kW`, '', '', a), `P_1 = ${d2(P2)} kW : ${d3(e)}`, `P_1 = ${d2(P1)} kW`)],
      [`Kontrolle rückwärts durch jede Stufe: Trommel ${d2(P2)} : ${d2(p.e3)} = ${d2(b3)} kW. Getriebe : ${d2(p.e2)} = ${d2(b2_)} kW. Motor : ${d2(p.e1)} = ${kon(R(b2_, 2) / p.e1, P1, 'kW', 2)}.`, fertig],
    ]);
  },

  p16: (p) => {
    const e = p.e1 * p.e2, P2 = p.Pzu * e, PV = p.Pzu - P2, Pm = p.Pzu * p.e1, z = `P_1 = ${p.Pzu} kW`;
    const k = (e1: string, ab: string, mitte = '', loss?: string[]) => kette([['Motor', `η_1 = ${e1}`], ['Getriebe', `η_2 = ${d2(p.e2)}`]], loss)(z, mitte, ab);
    const b = k('?', `gesamt η = ${d3(e)}`), b2 = k(d2(p.e1), `gesamt η = ${d3(e)}`), fertig = k(d2(p.e1), `P_2 = ${d3(P2)} kW`, `${fmt(Pm, 2)} kW`, [`${d3(p.Pzu - Pm)} kW`, `${d3(Pm - P2)} kW`]);
    return E([
      [gegGes(`gesamt η = ${d3(e)}, η_2 = ${d2(p.e2)}, ${w(z)}`, 'a) η_1 des Motors, b) gesamte Verlustleistung P_V'), nurBis(b, 'mass')],
      [`Den Gesamtwert kennst du, ein Glied fehlt. Die Kette multipliziert: ${eq('η = η_1 · η_2')}. Du musst das Getriebe wieder herausrechnen.`, zei(hebe(b, 'η_1 = ?'), 'η = η_1 · η_2')],
      [`Umstellen: Beide Seiten durch η_2 teilen. Dann steht η_1 allein.`, zei(hebe(b, `η_2 = ${d2(p.e2)}`), 'η_1 = η : η_2')],
      [`a) ${eq(`η_1 = ${d3(e)} : ${d2(p.e2)} = ${d2(p.e1)}`)}. Das ist grösser als der Gesamtwert. So muss es sein.`, res(hebe(b2, `η_1 = ${d2(p.e1)}`), `η_1 = ${d3(e)} : ${d2(p.e2)}`, `η_1 = ${d2(p.e1)}`)],
      [`b) Für den Verlust brauchst du zuerst, was hinten herauskommt: ${eq(`${w('P_2')} = ${d3(e)} · ${p.Pzu} kW = ${w(`${d3(P2)} kW`)}`)}`, zei(k(d2(p.e1), `P_2 = ${d3(P2)} kW`), `P_2 = ${d3(e)} · ${p.Pzu} kW = ${d3(P2)} kW`)],
      [`Der Rest ist Wärme in Motor und Getriebe zusammen: ${eq(`P_V = ${p.Pzu} kW − ${d3(P2)} kW = ${d3(PV)} kW`)}`, res(k(d2(p.e1), `P_2 = ${d3(P2)} kW`), `P_V = ${p.Pzu} kW − ${d3(P2)} kW`, `P_V = ${d3(PV)} kW`)],
      [`Kontrolle mit den Pfeilen nach unten: Motor ${d3(p.Pzu - Pm)} kW und Getriebe ${d3(Pm - P2)} kW. Zusammen ${d3(PV)} kW. Das stimmt.`, fertig],
    ]);
  },

  p23: (p) => {
    const P2 = p.P1 * p.eta, e2 = p.eta / p.e1, e1p = fmt(p.e1 * 100, 0), z = `P_1 = ${fmt(p.P1, 1)} kW`, a = `P_2 = ${d2(P2)} kW`;
    const k = (e2t: string, m = '') => kette([['Motor', `η_1 = ${e1p} %`], ['Getriebe', `η_2 = ${e2t}`]])(z, m, a), b = k('?'), b2 = k(d3(e2)), Pm = p.P1 * p.e1;
    return E([
      [gegGes(`${w(z)}, ${w(a)}, η_1 = ${e1p} %`, 'a) Gesamtwirkungsgrad η, b) η_2 des Getriebes'), nurBis(b, 'mass')],
      [`a) Decke im Bild die beiden Maschinen ab. Dann siehst du nur noch: links hinein, rechts heraus. Mehr brauchst du für den Gesamtwert nicht.`, zei(hebe(b, z, a), 'η = P_2 : P_1')],
      [`${eq(`η = ${d2(P2)} kW : ${fmt(p.P1, 1)} kW = ${d2(p.eta)}`)}`, res(b, `η = ${d2(P2)} kW : ${fmt(p.P1, 1)} kW`, `η = ${d2(p.eta)}`)],
      [`b) Jetzt schaust du in die Kette hinein. Es gilt η = η_1 · η_2. Prozent zuerst als Zahl: ${e1p} % = ${d2(p.e1)}.`, zei(hebe(b, `η_1 = ${e1p} %`, 'η_2 = ?'), 'η = η_1 · η_2', 'η_2 = η : η_1')],
      [`${eq(`η_2 = ${d2(p.eta)} : ${d2(p.e1)} = ${d3(e2)}`)}. Das sind ${fmt(e2 * 100, 1)} %.`, res(b2, `η_2 = ${d2(p.eta)} : ${d2(p.e1)}`, `η_2 = ${d3(e2)}`)],
      [`Kontrolle Stufe für Stufe: Nach dem Motor ${fmt(p.P1, 1)} kW · ${d2(p.e1)} = ${d3(Pm)} kW. Nach dem Getriebe mal ${d3(e2)} = ${kon(R(Pm, 3) * R(e2, 3), P2, 'kW', 2)}. Das ist P_2.`, k(d3(e2), `${d3(Pm)} kW`)],
    ]);
  },

  p24: (p) => {
    const P1 = p.P2 / 0.65, a = `P_2 = ${fmt(p.P2, 1)} kW`;
    const k = (z: string, loss?: string) => () => B.fluss([['Schnecken-', 'getriebe i = 40']], [z, a], loss ? { loss: [loss] } : {}), b = k('P_1 = ?');
    const art = (n: string, e: string, ab: string, v: string) => () => B.fluss([[n, `η = ${e}`]], ['10 kW', ab], { loss: [v] });
    return E([
      [gegGes(`${w(a)}, Schneckengetriebe i = 40 mit η = 0,65`, `a) der Antrieb mit dem besten η, b) ${w('Motorleistung P_1')}`), nurBis(b, 'mass')],
      [`a) Schlag im Tabellenbuch die Richtwerte für Wirkungsgrade auf. Kettentrieb 0,90, Reibradgetriebe 0,80, Schneckengetriebe 0,65. Der beste Wert ist der grösste.`, art('Schnecke', '0,65', '6,5 kW', '3,5 kW Wärme')],
      [`Das <b>Zahnradgetriebe</b> hat 0,97. Seine Zähne rollen fast nur aufeinander ab. Die Schnecke gleitet, und Gleiten macht Wärme.`, art('Zahnräder', '0,97', '9,7 kW', '0,3 kW Wärme')],
      [`b) Rechts ist gegeben, links gesucht. Du gehst also gegen den Fluss. Aus η = P_2 : P_1 wird ${eq(`${w('P_1')} = ${w('P_2')} : η`)}.`, zei(hebe(b, 'P_1 = ?', a), 'P_1 = P_2 : η')],
      [`${eq(`${w('P_1')} = ${fmt(p.P2, 1)} kW : 0,65 = ${w(`${d2(P1)} kW`)}`)}`, res(k(`P_1 = ${d2(P1)} kW`), `P_1 = ${fmt(p.P2, 1)} kW : 0,65`, `P_1 = ${d2(P1)} kW`)],
      [`Kontrolle: ${d2(P1)} kW · 0,65 = ${kon(R(P1, 2) * 0.65, p.P2, 'kW', 2)}. Der Verlust ist ${d2(P1 - p.P2)} kW, also gut ein Drittel von P_1.`, k(`P_1 = ${d2(P1)} kW`, `P_V = ${d2(P1 - p.P2)} kW`)],
    ]);
  },

  p28: (p) => {
    const a = p.P / p.e3, b_ = a / p.e2, c = b_ / p.e1, e = p.e1 * p.e2 * p.e3, k = kette([['Motor', `η_1 = ${d2(p.e1)}`], ['Pumpe', `η_2 = ${d2(p.e2)}`], ['Zylinder', `η_3 = ${d2(p.e3)}`]]), z = `P_Z2 = ${fmt(p.P)} kW`;
    const A = `P_Z1 = ${d3(a)} kW`, Bt = `P_P1 = ${d3(b_)} kW`, Ct = `P_M1 = ${d2(c)} kW`, b = k('P_M1 = ?', 'P_P1 = ?', 'P_Z1 = ?', z), fertig = k(Ct, Bt, A, z);
    return E([
      [gegGes(`${w(z)}, η_1 = ${d2(p.e1)}, η_2 = ${d2(p.e2)}, η_3 = ${d2(p.e3)}`, `a) ${w('P_Z1')}, b) ${w('P_P1')}, c) ${w('P_M1')}, d) Gesamtwirkungsgrad η`), nurBis(b, 'mass')],
      [`Die Namen: Z = Zylinder, P = Pumpe, M = Motor. 1 = geht hinein, 2 = kommt heraus. Bekannt ist nur das Ende rechts. Du arbeitest dich Stufe für Stufe nach links.`, hebe(b, z)],
      [`a) Der Zylinder verliert etwas. Er muss mehr bekommen, als er abgibt: ${eq(`${w('P_Z1')} = ${fmt(p.P)} kW : ${d2(p.e3)} = ${w(`${d3(a)} kW`)}`)}`, res(stufe(k('P_M1 = ?', 'P_P1 = ?', A, z), 2, 3), 'P_Z1 = P_Z2 : η_3', A)],
      [`b) Was der Zylinder aufnimmt, muss die Pumpe abgeben. Es ist derselbe Pfeil. Also weiter mit diesem Wert: ${eq(`${w('P_P1')} = ${d3(a)} kW : ${d2(p.e2)} = ${w(`${d3(b_)} kW`)}`)}`, res(stufe(k('P_M1 = ?', Bt, A, z), 1, 3), `P_P1 = ${d3(a)} kW : ${d2(p.e2)}`, Bt)],
      [`c) Genauso beim Motor: ${eq(`${w('P_M1')} = ${d3(b_)} kW : ${d2(p.e1)} = ${w(`${d2(c)} kW`)}`)}. So viel holt er aus dem Netz.`, res(stufe(fertig, 0, 3), `P_M1 = ${d3(b_)} kW : ${d2(p.e1)}`, Ct)],
      [`d) Für die ganze Kette multiplizierst du: ${eq(`η = ${d2(p.e1)} · ${d2(p.e2)} · ${d2(p.e3)} = ${d3(e)}`)}`, res(hebe(fertig, `η_1 = ${d2(p.e1)}`, `η_2 = ${d2(p.e2)}`, `η_3 = ${d2(p.e3)}`), 'η = η_1 · η_2 · η_3', `η = ${d3(e)}`)],
      [`Kontrolle in einem Schritt: ${fmt(p.P)} kW : ${d3(e)} = ${kon(p.P / R(e, 3), c, 'kW', 2)}. Das ist P_M1. Die Pfeile werden von rechts nach links immer grösser.`, fertig],
    ]);
  },

  p39: (p) => {
    const FG = p.m * 1000 * g, v = p.v / 60, P2 = FG * v, Pm = P2 / p.eS, P1 = Pm / p.eM, e = p.eS * p.eM, k = kette([['Motor', `η = ${d2(p.eM)}`], ['Schnecke', `η = ${d2(p.eS)}`]]), a = `P_2 = ${fmt(P2, 1)} W`;
    const last = (P: string, vt: string, x?: string) => () => B.heben({ m: `m = ${p.m} t`, lines: x ? [P, vt, x] : [P, vt], c0: true });
    const b = k('P_1 = ?', '', `${p.m} t, ${fmt(p.v)} m/min`), F = `F_G = ${fmt(FG)} N`;
    return E([
      [gegGes(`m = ${p.m} t, ${w(`v = ${fmt(p.v)} m/min`)}, η_S = ${d2(p.eS)}, η_M = ${d2(p.eM)}`, `a) ${w('Hubleistung P_2')}, b) ${w('Leistung P_1')} des Motors, beide in W`), nurBis(b, 'mass')],
      [`a) Beginne bei der Last am Seil. Masse in kg: ${p.m} t = ${fmt(p.m * 1000)} kg. ${eq(`${f('F_G')} = ${fmt(p.m * 1000)} kg · 9,81 m/s² = ${f(`${fmt(FG)} N`)}`)}`, zei(hebe(last('P_2 = ?', `v = ${fmt(p.v)} m/min`), 'F_G', `m = ${p.m} t`), F)],
      [`Die Last steigt langsam. Für Watt brauchst du m/s: ${eq(`${w('v')} = ${fmt(p.v)} : 60 = ${fmt(v, 4)} m/s`)}`, zei(hebe(last('P_2 = ?', `v = ${fmt(v, 4)} m/s`, F), `v = ${fmt(v, 4)} m/s`), `v = ${fmt(p.v)} : 60 = ${fmt(v, 4)} m/s`)],
      [`${eq(`${w('P_2')} = ${fmt(FG)} N · ${fmt(v, 4)} m/s = ${w(`${fmt(P2, 1)} W`)}`)}. Das kommt am Seil an.`, res(last(a, `v = ${fmt(v, 4)} m/s`, F), 'P_2 = F_G · v', a)],
      [`b) Zurück durch die Schnecke <b>und</b> durch den Motor. Beide haben Verluste. Teile darum durch beide Wirkungsgrade.`, zei(stufe(stufe(k('P_1 = ?', '', a), 1, 2), 0, 2), 'P_1 = P_2 : (η_S · η_M)')],
      [`${eq(`${w('P_1')} = ${fmt(P2, 1)} W : (${d2(p.eS)} · ${d2(p.eM)}) = ${w(`${fmt(P1, 1)} W`)}`)}`, res(k(`P_1 = ${fmt(P1, 1)} W`, '', a), `P_1 = ${fmt(P2, 1)} W : ${fmt(e, 4)}`, `P_1 = ${fmt(P1, 1)} W`)],
      [`Kontrolle vorwärts: Nach dem Motor ${fmt(P1, 1)} · ${d2(p.eM)} = ${fmt(Pm, 1)} W. Nach der Schnecke mal ${d2(p.eS)} = ${kon(R(Pm, 1) * p.eS, P2, 'W', 1)}. Das ist P_2.`, k(`P_1 = ${fmt(P1, 1)} W`, `${fmt(Pm, 1)} W`, a)],
    ]);
  },

  p41: (p) => {
    const a = (p.q * g * p.h) / 1000, b_ = a / p.eP, c = b_ / p.eM, e = p.eP * p.eM, h = `h = ${p.h} m`, z = [`η_P = ${d2(p.eP)}`, `η_M = ${d2(p.eM)}`];
    const bild = (q: string, x: string[] = z) => () => B.wasser({ titel: 'Kreiselpumpe', masch: 'Motor + Pumpe', h, hoch: true, zeilen: [q, ...x] }), b = bild(`${p.q} l/s`);
    const k = kette([['Motor', `η_M = ${d2(p.eM)}`], ['Pumpe', `η_P = ${d2(p.eP)}`]]), A = `P_P2 = ${d2(a)} kW`, Bt = `P_M2 = ${d2(b_)} kW`, Ct = `P_M1 = ${d2(c)} kW`, fertig = k(Ct, Bt, A);
    return E([
      [gegGes(`${p.q} l Wasser pro s, ${l(h)}, ${z[0]}, ${z[1]}, g = 9,81 m/s²`, `a) ${w('P_P2')} am Wasser, b) ${w('P_M2')} Motor an Pumpe, c) ${w('P_M1')} aus dem Netz, d) η`), nurBis(b, 'bauteil')],
      [`a) Die Pumpe hebt jede Sekunde ${p.q} l Wasser. 1 l wiegt 1 kg, also ${p.q} kg pro Sekunde. Das ist Hubleistung: m · g · h : t.`, zei(hebe(b, `${p.q} l/s`, h), `m : t = ${p.q} kg/s`, 'P_P2 = m · g · h : t')],
      [`${eq(`${w('P_P2')} = ${p.q} kg/s · 9,81 m/s² · ${l(`${p.h} m`)} = ${fmt(a * 1000)} W = ${w(`${d2(a)} kW`)}`)}`, res(bild(A), `P_P2 = ${p.q} · 9,81 · ${p.h} = ${fmt(a * 1000)} W`, A)],
      [`Jetzt zeichnest du den Leistungsfluss: Netz, Motor, Pumpe, Wasser. Bekannt ist nur rechts. Rückwärts teilst du bei jeder Maschine durch ihr η.`, hebe(k('P_M1 = ?', 'P_M2 = ?', A), A)],
      [`b) Durch die Pumpe zurück: ${eq(`${w('P_M2')} = ${d2(a)} kW : ${d2(p.eP)} = ${w(`${d2(b_)} kW`)}`)}. Das muss der Motor abgeben.`, res(stufe(k('P_M1 = ?', Bt, A), 1, 2), `P_M2 = ${d2(a)} kW : ${d2(p.eP)}`, Bt)],
      [`c) Durch den Motor zurück: ${eq(`${w('P_M1')} = ${d2(b_)} kW : ${d2(p.eM)} = ${w(`${d2(c)} kW`)}`)}. Das kommt aus dem Netz.`, res(stufe(fertig, 0, 2), `P_M1 = ${d2(b_)} kW : ${d2(p.eM)}`, Ct)],
      [`d) Beide Maschinen hintereinander, also multiplizieren: ${eq(`η = ${d2(p.eP)} · ${d2(p.eM)} = ${fmt(e, 4)}`)}`, res(hebe(fertig, ...z), 'η = η_P · η_M', `η = ${fmt(e, 4)}`)],
      [`Kontrolle aussen herum: ${d2(a)} kW : ${d2(c)} kW = ${kon(R(a, 2) / R(c, 2), e, '', 3)}. Nutzen durch Aufwand gibt wieder η.`, fertig],
    ]);
  },

  p45: (p) => {
    const e = p.e1 * p.e2, m = (p.e1 + p.e2) / 2, k = kette([['Motor', `η_1 = ${fmt(p.e1, 1)}`], ['Getriebe', `η_2 = ${fmt(p.e2, 1)}`]]), n1 = fmt(100 * p.e1, 0), n2 = fmt(100 * e, 0);
    return E([
      [`Der Motor hat η_1 = ${fmt(p.e1, 1)}, das Getriebe η_2 = ${fmt(p.e2, 1)}. Gesucht ist ein einziger Wert für beide zusammen. Denk dir 100 W am Eingang.`, k('100 W', '?', '?')],
      [`Der Motor lässt ${fmt(p.e1, 1)} davon durch: ${fmt(p.e1, 1)} · 100 W = ${n1} W. Der Rest wird Wärme.`, stufe(k('100 W', `${n1} W`, '?'), 0, 2)],
      [`Das Getriebe bekommt nur noch ${n1} W, nicht 100 W. Davon bleiben ${fmt(p.e2, 1)} · ${n1} W = ${n2} W.`, stufe(k('100 W', `${n1} W`, `${n2} W`), 1, 2)],
      [`Von 100 W kommen ${n2} W an. Darum ist der Gesamtwirkungsgrad ${eq(`η = ${fmt(p.e1, 1)} · ${fmt(p.e2, 1)} = <b>${d2(e)}</b>`)}`, res(k('100 W', `${n1} W`, `${n2} W`), `η = ${fmt(p.e1, 1)} · ${fmt(p.e2, 1)}`, `η = ${d2(e)}`)],
      [`Warum nicht ${d2(m)}? Das ist der Mittelwert. Schon der kleinste Einzelwert ist ${fmt(Math.min(p.e1, p.e2), 1)}. Zusammen kann es nie besser sein. Und ${fmt(p.e1 + p.e2, 1)} wäre über 1, also unmöglich.`, k('100 W', `${n1} W`, `${n2} W`)],
    ]);
  },

  p53: (p) => {
    const k = p.e1 * p.e2 * p.e3, W1 = p.P * p.tP, WB = W1 * k, V = (WB * 3.6e6) / (1000 * g * p.h), W2 = WB * k, PG = W2 / p.tT, n = `${p.P} kW aus dem Netz`;
    const b = () => P53.draw!(p), wb = `W_B = ${fmt(WB, 0)} kWh`, b2 = tausche(b, ['W_B = ?', wb]), fertig = tausche(b2, ['P_G = ? ins Netz', `${fmt(PG, 0)} kW ins Netz`]);
    const weg = kette([['Motor', `η_3 = ${d2(p.e3)}`], ['Getriebe', `η_2 = ${d2(p.e2)}`], ['Pumpe', `η_1 = ${d2(p.e1)}`]]), zur = kette([['Turbine', `η_1 = ${d2(p.e1)}`], ['Getriebe', `η_2 = ${d2(p.e2)}`], ['Generator', `η_3 = ${d2(p.e3)}`]]);
    return E([
      [gegGes(`Nacht ${w(`${p.P} kW`)} für ${p.tP} h, Tag ${p.tT} h, ${l(`h = ${p.h} m`)}, η_1 = ${d2(p.e1)}, η_2 = ${d2(p.e2)}, η_3 = ${d2(p.e3)}`, `a) ${w('W_B')} im Wasser, b) Volumen V, c) ${w('W_2')} am Tag, d) ${w('P_G')}, e) η des Zyklus`), nurBis(b, 'mass')],
      [`Folge dem oberen Pfeil: In der Nacht kommt Strom aus dem Netz. ${eq(`${w('W_1')} = ${p.P} kW · ${p.tP} h = ${fmt(W1, 0)} kWh`)}. Das ist der Aufwand.`, zei(hebe(b, n), `W_1 = ${p.P} kW · ${p.tP} h = ${fmt(W1, 0)} kWh`)],
      [`Auf dem Weg nach oben liegen drei Maschinen. Für einen Weg gilt: ${eq(`η_W = ${d2(p.e1)} · ${d2(p.e2)} · ${d2(p.e3)} = ${d3(k)}`)}`, zei(weg(`${fmt(W1, 0)} kWh`, '', '', 'W_B = ?'), `η_W = ${d2(p.e3)} · ${d2(p.e2)} · ${d2(p.e1)} = ${d3(k)}`)],
      [`a) Im Wasser kommt also weniger an: ${eq(`${w('W_B')} = ${fmt(W1, 0)} kWh · ${d3(k)} = ${w(`${fmt(WB, 0)} kWh`)}`)}`, res(hebe(b2, wb), `W_B = ${fmt(W1, 0)} kWh · ${d3(k)}`, wb)],
      [`b) Das Wasser hat Lageenergie: W_B = m · g · h, und m = ρ · V. Nach V umstellen. Für die SI-Einheiten brauchst du Joule: 1 kWh = 3,6 MJ, also ${fmt(WB, 0)} · 3,6 = ${fmt(WB * 3.6, 0)} MJ.`, zei(hebe(b2, `h = ${p.h} m`), 'W_B = ρ · V · g · h', 'V = W_B : (ρ · g · h)')],
      [`${eq(`V = ${fmt(WB * 3.6, 0)} · 10⁶ J : (1000 kg/m³ · 9,81 m/s² · ${l(`${p.h} m`)}) = ${fmt(V, 0)} m³`)}`, res(b2, `V = ${fmt(WB * 3.6, 0)} · 10⁶ : (1000 · 9,81 · ${p.h})`, `V = ${fmt(V, 0)} m³`)],
      [`c) Am Tag geht es durch dieselben Maschinen zurück. Es geht nochmals etwas verloren: ${eq(`${w('W_2')} = ${fmt(WB, 0)} kWh · ${d3(k)} = ${w(`${fmt(W2, 0)} kWh`)}`)}`, res(zur(wb, '', '', `${fmt(W2, 0)} kWh`), `W_2 = ${fmt(WB, 0)} kWh · ${d3(k)}`, `W_2 = ${fmt(W2, 0)} kWh`)],
      [`d) Diese Energie wird in nur ${p.tT} h abgegeben, nicht in ${p.tP} h: ${eq(`${w('P_G')} = ${fmt(W2, 0)} kWh : ${p.tT} h = ${w(`${fmt(PG, 0)} kW`)}`)}`, res(hebe(fertig, `Tag: ${p.tT} h Turbine`), `P_G = ${fmt(W2, 0)} kWh : ${p.tT} h`, `P_G = ${fmt(PG, 0)} kW`)],
      [`e) Vergleiche am Netz: Was kommt zurück, was ging hinein? ${eq(`η = ${fmt(W2, 0)} kWh : ${fmt(W1, 0)} kWh = ${d3(W2 / W1)}`)}`, res(fertig, 'η = W_2 : W_1', `η = ${d3(W2 / W1)}`)],
      [`Kontrolle: Die Energie geht zweimal durch die Kette. ${d3(k)} · ${d3(k)} = ${kon(R(k, 3) ** 2, k * k, '', 3)}. Das ist derselbe Wert.`, fertig],
    ]);
  },

  p54: (p) => {
    const W2 = p.W * 3.6, WB = W2 / p.eT, V = (WB * 1e6) / (1000 * g * p.h), Wz = WB / p.eP, W1 = Wz / 3.6, h = `h = ${p.h} m`;
    const k = kette([['Motor,', `Pumpe ${d2(p.eP)}`], ['Turbine,', `Gen. ${d2(p.eT)}`]]), a = `W_2 = ${fmt(W2, 1)} MJ`, m = `W_B = ${fmt(WB, 1)} MJ`, b = k('W_1 = ?', 'W_B = ?', `W_2 = ${p.W} kWh`), fertig = k(`W_1 = ${fmt(W1, 1)} kWh`, m, a);
    const see = (x: string, y: string) => () => B.wasser({ titel: 'Weiher über dem Maschinenraum', masch: 'Turbine', h, hoch: false, zeilen: [x, y] });
    return E([
      [gegGes(`${w(`W_2 = ${p.W} kWh`)} pro Abend, ${l(h)}, η_T = ${d2(p.eT)}, η_P = ${d2(p.eP)}, ρ = 1,00 kg/dm³`, `a) ${w('W_2')} in MJ, b) ${w('W_B')} im Weiher, c) Volumen V, d) ${w('W_1')} Solarstrom in kWh`), nurBis(b, 'mass')],
      [`Links ist der Tag: Solarstrom pumpt. In der Mitte liegt der Weiher als Speicher. Rechts ist der Abend: Die Käserei braucht Strom. Nur rechts ist bekannt. Du gehst rückwärts.`, hebe(b, `W_2 = ${p.W} kWh`)],
      [`a) Nur die Einheit wechseln. 1 kWh = 3,6 MJ: ${eq(`${w('W_2')} = ${p.W} · 3,6 = ${w(`${fmt(W2, 1)} MJ`)}`)}`, res(k('W_1 = ?', 'W_B = ?', a), `W_2 = ${p.W} kWh · 3,6 MJ/kWh`, a)],
      [`b) Turbine und Generator haben Verluste. Der Weiher muss also mehr liefern. Rückwärts teilen: ${eq(`${w('W_B')} = ${fmt(W2, 1)} MJ : ${d2(p.eT)} = ${w(`${fmt(WB, 1)} MJ`)}`)}`, res(stufe(k('W_1 = ?', m, a), 1, 2), `W_B = ${fmt(W2, 1)} MJ : ${d2(p.eT)}`, m)],
      [`c) Wie viel Wasser trägt diese Energie? Es fällt um ${l('h')}. Aus W_B = ρ · V · g · h folgt ${eq(`V = ${w('W_B')} : (ρ · g · ${l('h')})`)}. Einheiten: 1 MJ = 10⁶ J, ρ = 1000 kg/m³.`, zei(hebe(see(m, 'V = ?'), h, 'V = ?'), 'V = W_B : (ρ · g · h)')],
      [`${eq(`V = ${fmt(WB, 1)} · 10⁶ J : (1000 kg/m³ · 9,81 m/s² · ${l(`${p.h} m`)}) = ${fmt(V, 0)} m³`)}`, res(see(m, `V = ${fmt(V, 0)} m³`), `V = ${fmt(WB, 1)} · 10⁶ : (1000 · 9,81 · ${p.h})`, `V = ${fmt(V, 0)} m³`)],
      [`d) Noch eine Stufe zurück, durch Pumpe und Motor: ${eq(`${w('W_1')} = ${fmt(WB, 1)} MJ : ${d2(p.eP)} = ${fmt(Wz, 1)} MJ`)}`, res(stufe(k(`W_1 = ${fmt(Wz, 1)} MJ`, m, a), 0, 2), `W_1 = ${fmt(WB, 1)} MJ : ${d2(p.eP)}`, `W_1 = ${fmt(Wz, 1)} MJ`)],
      [`Gefragt sind kWh, also durch 3,6: ${eq(`${w('W_1')} = ${fmt(Wz, 1)} : 3,6 ${gl(R(Wz, 1) / 3.6, W1, 1)} ${w(`${fmt(W1, 1)} kWh`)}`)}`, res(fertig, `W_1 = ${fmt(Wz, 1)} MJ : 3,6 MJ/kWh`, `W_1 = ${fmt(W1, 1)} kWh`)],
      [`Kontrolle vorwärts: ${fmt(W1, 1)} kWh · ${d2(p.eP)} · ${d2(p.eT)} = ${kon(R(W1, 1) * p.eP * p.eT, p.W, 'kWh', 1)}. Das ist der Verbrauch am Abend. Über die Hälfte geht verloren.`, fertig],
    ]);
  },
};
