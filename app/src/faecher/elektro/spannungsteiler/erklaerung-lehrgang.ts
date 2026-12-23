// Bild-Erklärung zu al14–al19. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen } from '../../../core/schritte';
import { l, m, r } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { al15, al16, al17, al18, kO, LASTEN, mA, PKT, tab16, V, XS, type Al14, type Al15, type Al16, type Al17, type Al18 } from './lehrgang';
import { ntcKennlinie, ntcR, ntcTeiler, potiKennlinien, potiLast, potiU, vdrKennlinie, vdrSchutz, zweiTeiler } from './lehrgang-bilder';

export const LEHRGANG: SchrittMap = {
  al14: (p: Al14) => {
    const x = p.x / 100, a = potiU(12, x), b = potiU(12, x, 1), k = (o: Parameters<typeof potiKennlinien>[2] = {}) => () => potiKennlinien(12, LASTEN, o), par = x / (1 + x);
    return E([
      [gegGes(`${l('U = 12 V')}, R = 1 kΩ, Lasten 1 kΩ und 0,2 kΩ`, `Kennlinien zuordnen, Spannung bei X = ${p.x} %`), k()],
      ['Beginne mit dem einfachen Fall: ohne Last. Halbe Stellung gibt halbe Spannung. Das ist eine Gerade von 0 V bis 12 V, also Kennlinie 1.', k({ nur: 1, namen: ['ohne Last'] })],
      ['Eine Last zieht Strom durch den oberen Teil. Dort geht mehr Spannung verloren. Die Kurve hängt durch. An den Enden bleibt alles gleich.', k({ nur: 2, namen: ['ohne Last', '1 kΩ'] })],
      ['Kleinere Ohmzahl heisst mehr Strom. Darum hängt die Kurve für 0,2 kΩ am stärksten durch. Das ist Kennlinie 3.', k({ namen: ['ohne Last', '1 kΩ', '0,2 kΩ'] })],
      [`c) Gehe bei ${p.x} % senkrecht hinauf bis zur mittleren Kurve, dann nach links: ${l(V(b, 1))}.`, mitZeilen(k({ namen: ['ohne Last', '1 kΩ', '0,2 kΩ'], punkte: [{ x: p.x, y: b, lot: true }] }), [`U2 = ${V(b, 1)}`], { resultat: true })],
      [`d) Ohne Last wären es 12 V · ${fmt(x)} = ${V(a, 1)}. Unterschied: rund ${V(a - b, 1)} (genau gerechnet ${V(a - b, 2)}).`, mitZeilen(k({ namen: ['ohne Last', '1 kΩ', '0,2 kΩ'], punkte: [{ x: p.x, y: b, lot: true }, { x: p.x, y: a }] }), [`${V(a, 1)} − ${V(b, 1)} = ${V(a - b, 1)}`], { resultat: true })],
      [`Kontrolle durch Rechnen: R2 parallel RL = ${fmt(par, 3)} kΩ. U2 = 12 V · ${fmt(par, 3)} : ${fmt(1 - x + par, 3)} = ${V(b, 1)}. Das passt zum Ablesen.`, () => potiLast({ U: '12 V', R: '1 kΩ', x, last: 'R', RL: '1 kΩ', U2: V(b, 1) })],
    ], { lesen: ['Waagrecht: Stellung des Schleifers von unten (0 %) bis oben (100 %).', 'Senkrecht: Spannung am Schleifer.', 'Jede Kurve gehört zu einer anderen Last.'] });
  },
  al15: (p: Al15) => {
    const x = al15(p), g = { U: V(p.U), R: kO(p.R), x: p.x, last: 'V' as const, U2: V(p.Um) }, teile = { oben: kO(x.R1), unten: kO(x.R2) };
    return E([
      [gegGes(`${l('U = ' + V(p.U))}, R = ${kO(p.R)}, X = ${fmt(100 * p.x)} %, Messwert ${l(V(p.Um))}`, 'erwartete Spannung, Ströme, Innenwiderstand R_i'), () => potiLast(g)],
      [`a) Ohne Messgerät ist der Teiler unbelastet: ${V(p.U)} · ${fmt(p.x)} = ${l(V(x.leer, 2))}. Gemessen sind es nur ${V(p.Um)}.`, () => potiLast({ U: V(p.U), R: kO(p.R), x: p.x, U2: V(x.leer, 2) })],
      ['Das Messgerät hat selbst einen Widerstand. Es liegt parallel zum unteren Teil. Also ist es eine Last.', hebe(() => potiLast({ ...g, ...teile }), 'P1')],
      [`b) Oben liegen ${fmt(p.U)} − ${fmt(p.Um)} = ${V(p.U - p.Um)} an ${kO(x.R1)}. ${m('I')} = ${V(p.U - p.Um)} : ${kO(x.R1)} = ${m(mA(x.I, 2))}.`, mitZeilen(() => potiLast({ ...g, ...teile, I: `I = ${mA(x.I, 2)}` }), [`I = ${V(p.U - p.Um)} : ${kO(x.R1)} = ${mA(x.I, 2)}`], { resultat: true })],
      [`Am Schleifer verzweigt sich der Strom. Durch den unteren Teil fliessen ${V(p.Um)} : ${kO(x.R2)} = ${mA(x.I2, 2)}.`, mitZeilen(() => potiLast({ ...g, ...teile, I: `I = ${mA(x.I, 2)}`, I2: mA(x.I2, 2) }), [`I2 = ${V(p.Um)} : ${kO(x.R2)} = ${mA(x.I2, 2)}`])],
      [`c) Der Rest fliesst durch das Messgerät: ${mA(x.I, 2)} − ${mA(x.I2, 2)} = ${m(mA(x.IV, 2))}.`, mitZeilen(() => potiLast({ ...g, ...teile, I: `I = ${mA(x.I, 2)}`, I2: mA(x.I2, 2), IL: mA(x.IV, 2) }), [`${fmt(x.I, 2)} − ${fmt(x.I2, 2)} = ${mA(x.IV, 2)}`], { resultat: true })],
      [`d) R_i = ${V(p.Um)} : ${mA(x.IV, 2)} = ${kO(x.Ri)}.`, mitZeilen(() => potiLast({ ...g, ...teile, IL: mA(x.IV, 2) }), [`R_i = ${V(p.Um)} : ${mA(x.IV, 2)} = ${kO(x.Ri)}`], { resultat: true })],
      [`Kontrolle: ${kO(x.R2)} parallel ${kO(x.Ri)} = ${fmt((x.R2 * x.Ri) / (x.R2 + x.Ri), 3)} kΩ. Mal ${mA(x.I, 2)} gibt ${V(p.Um)}. e) Ein Gerät mit viel grösserem R_i zieht kaum Strom und misst richtig.`, () => potiLast({ ...g, ...teile })],
    ], { falle: 'Den Fehler beim Potentiometer suchen. Das Messgerät selbst verändert die Schaltung.', alltag: 'Ein kaltes, dickes Thermometer in einer kleinen Tasse Tee kühlt den Tee ab. Du misst weniger, als vorher da war.' });
  },
  al16: (p: Al16) => {
    const x = al16(p), t = (n: number) => () => tab16(p, n), b = (i: number) => () => potiLast({ U: V(p.U), R: kO(p.R), x: XS[i], last: 'R', RL: kO(p.RL), oben: `R1 = ${kO(x[i].R1)}`, unten: `R2 = ${kO(x[i].R2)}`, U2: V(x[i].U, 2) });
    return E([
      [gegGes(`${l('U = ' + V(p.U))}, R = ${kO(p.R)}, RL = ${kO(p.RL)}`, `${l('U2')} bei 25 %, 50 % und 75 %`), t(0)],
      ['Zeichne die Ersatzschaltung. Der Schleifer teilt das Potentiometer in R1 oben und R2 unten. RL liegt parallel zu R2.', () => potiLast({ U: V(p.U), R: kO(p.R), x: 0.5, last: 'R', RL: kO(p.RL), oben: 'R1', unten: 'R2' })],
      ...x.map((q, i): [string, () => SVGSVGElement] => [
        `${'abc'[i]}) ${100 * XS[i]} %: R2 = ${kO(q.R2)}, R1 = ${kO(q.R1)}. Mit RL parallel: R2L = ${fmt(q.R2L, 3)} kΩ. ${l('U2')} = ${V(p.U)} · ${fmt(q.R2L, 3)} : ${fmt(q.R1 + q.R2L, 3)} = ${l(V(q.U, 2))}.`,
        mitZeilen(b(i), [`R2L = ${fmt(q.R2, 2)} · ${fmt(p.RL)} : ${fmt(q.R2 + p.RL, 2)} = ${fmt(q.R2L, 3)} kΩ`, `U2 = ${V(p.U)} · ${fmt(q.R2L, 3)} : ${fmt(q.R1 + q.R2L, 3)} = ${V(q.U, 2)}`], { resultat: true })]),
      ['Trage die drei Werte in die Tabelle ein. Jeder ist kleiner als ohne Last. Das ist eine gute erste Kontrolle.', t(3)],
      [`d) Abweichungen: ${x.map((q) => V(q.leer - q.U, 2)).join(', ')}. Am grössten ist sie bei 75 %. An den Enden ist sie 0 V, weil dort kein Teiler wirkt.`, mitZeilen(t(3), [x.map((q, i) => `${100 * XS[i]} %: ${V(q.leer - q.U, 2)}`).join('   ')])],
    ], { falle: 'Oben das ganze R einsetzen. Oben liegt nur R · (1 − X).' });
  },
  al17: (p: Al17) => {
    const rA = (p.a === 'ptc') === p.warm, rB = (p.b === 'ptc') === p.warm, w = (h: boolean) => (h ? 'steigt' : 'sinkt'), z = (h: boolean) => (h ? '↑' : '↓'), T = p.warm ? 'wärmer' : 'kälter';
    const UA = `U_A ${z(al17(p.a, true, p.warm))}`, UB = `U_B ${z(al17(p.b, false, p.warm))}`;
    return E([
      [`Schau zuerst, wo der Fühler liegt und wo gemessen wird. In A misst du am Fühler selbst. In B misst du am festen Widerstand R2.`, () => zweiTeiler(p.a, p.b)],
      [`Teiler A: ${p.a.toUpperCase()} heisst ${p.a === 'ptc' ? 'positiv: wärmer gibt mehr Ohm' : 'negativ: wärmer gibt weniger Ohm'}. Es wird ${T}. a) Der Widerstand <b>${w(rA)}</b>.`, hebe(() => zweiTeiler(p.a, p.b), 'Teiler A')],
      [`Der Fühler hat jetzt einen ${rA ? 'grösseren' : 'kleineren'} Anteil am ganzen Widerstand. Er bekommt ${rA ? 'mehr' : 'weniger'} Spannung. b) U_A <b>${w(rA)}</b>.`, () => zweiTeiler(p.a, p.b, { ua: UA })],
      [`Teiler B: Der ${p.b.toUpperCase()} liegt oben. Sein Widerstand ${w(rB)}, also ${w(rB)} auch die Spannung an ihm.`, hebe(() => zweiTeiler(p.a, p.b, { ua: UA }), 'Teiler B')],
      [`Die Summe der beiden Spannungen ist fest. Für R2 bleibt ${rB ? 'weniger' : 'mehr'}. c) U_B <b>${w(!rB)}</b>.`, () => zweiTeiler(p.a, p.b, { ua: UA, ub: UB })],
    ], { test: 'Fühler unten: Spannung geht mit dem Widerstand. Fühler oben: Spannung geht gegen den Widerstand.', falle: 'Nur auf PTC oder NTC schauen und vergessen, an welchem Teil die Spannung abgegriffen wird.' });
  },
  al18: (p: Al18) => {
    const x = al18(p.U, p.R1, p.t), z = al18(p.U, p.R1, p.tz), I = (p.U - z.U2) / p.R1, A = { x: p.t, y: ntcR(p.t), n: 'a', lot: true }, D = { x: p.tz, y: ntcR(p.tz), n: 'd', lot: true }, te = (o: { Rt?: string; U2?: string }) => () => ntcTeiler({ U: V(p.U), R1: kO(p.R1), ...o });
    return E([
      [gegGes(`${l('U = ' + V(p.U))}, R1 = ${kO(p.R1)}, Kennlinie des NTC`, `U2 bei ${p.t} °C, später die Temperatur bei ${V(z.U2, 2)}`), () => ntcKennlinie()],
      ['So sieht die Schaltung aus: R1 oben, NTC unten, U2 am NTC. Wird es wärmer, sinkt R_NTC und damit auch U2.', te({})],
      [`a) Bei ${p.t} °C senkrecht hinauf bis zur Kurve, dann nach links: ${r(kO(x.Rt))}.`, () => ntcKennlinie([A])],
      [`b) ${l('U2')} = ${V(p.U)} · ${fmt(x.Rt)} : ${fmt(p.R1 + x.Rt)} = ${l(V(x.U2, 2))}.`, mitZeilen(te({ Rt: kO(x.Rt), U2: V(x.U2, 2) }), [`U2 = ${V(p.U)} · ${fmt(x.Rt)} : ${fmt(p.R1 + x.Rt)} = ${V(x.U2, 2)}`], { resultat: true })],
      [`c) Jetzt rückwärts. An R1 liegen ${fmt(p.U)} − ${fmt(z.U2, 2)} = ${V(p.U - z.U2, 2)}. ${m('I')} = ${V(p.U - z.U2, 2)} : ${kO(p.R1)} = ${m(mA(I, 2))}.`, mitZeilen(te({ Rt: '?', U2: V(z.U2, 2) }), [`I = ${V(p.U - z.U2, 2)} : ${kO(p.R1)} = ${mA(I, 2)}`])],
      [`Derselbe Strom fliesst durch den NTC: R_NTC = ${V(z.U2, 2)} : ${mA(I, 2)} = ${r(kO(z.Rt))}.`, mitZeilen(te({ Rt: kO(z.Rt), U2: V(z.U2, 2) }), [`R_NTC = ${V(z.U2, 2)} : ${mA(I, 2)} = ${kO(z.Rt)}`], { resultat: true })],
      [`d) Auf der Kennlinie von ${kO(z.Rt)} waagrecht zur Kurve und senkrecht hinunter: ${p.tz} °C. Kontrolle: Der Ofen ist ${p.tz > p.t ? 'wärmer' : 'kälter'} geworden, der NTC ${p.tz > p.t ? 'kleiner' : 'grösser'}. Das passt.`, () => ntcKennlinie([A, D])],
    ], { alltag: 'So misst fast jeder digitale Thermostat: Der Fühler macht aus der Temperatur eine Spannung.' });
  },
  al19: () => E([
    [gegGes('Kennlinie, P1 bei 48 V und 0,1 A', 'Widerstand in P1 und P2, Vielfaches des Stroms, Einbau'), () => vdrKennlinie(PKT)],
    [`a) In P1 gilt R = U : I = 48 V : 0,1 A = ${r('480 Ω')}.`, mitZeilen(() => vdrKennlinie([{ ...PKT[0], lot: true }]), ['R = 48 V : 0,1 A = 480 Ω'], { resultat: true })],
    [`b) P2 ablesen: 60 V und 1 A. R = 60 V : 1 A = ${r('60 Ω')}.`, mitZeilen(() => vdrKennlinie([PKT[0], { ...PKT[1], lot: true }]), ['R = 60 V : 1 A = 60 Ω'], { resultat: true })],
    ['c) Der Strom steigt von 0,1 A auf 1 A: 10-mal so viel. Die Spannung steigt nur von 48 V auf 60 V. Der Widerstand ist also nicht fest.', mitZeilen(() => vdrKennlinie(PKT), ['1 A : 0,1 A = 10'], { resultat: true })],
    ['d) Der Varistor liegt parallel zur Spule. Kommt beim Ausschalten eine Spannungsspitze, wird er leitend. Der Strom fliesst durch ihn statt über den Kontakt.', () => vdrSchutz()],
    ['e) Bei 24 V liegt die Kennlinie fast auf der Nulllinie. Es fliesst fast kein Strom. Im Normalbetrieb stört er nicht.', hebe(() => vdrSchutz(), 'VDR')],
    ['Kontrolle mit dem ohmschen Gesetz: Spannung mal 1,25 und Widerstand durch 8 gibt Strom mal 1,25 · 8 = 10. Alles passt zusammen.', mitZeilen(() => vdrKennlinie(PKT), ['1,25 · 8 = 10'])],
  ], { alltag: 'Wie ein Überdruckventil: Normal ist es zu. Wird der Druck zu hoch, geht es auf.', falle: 'Mit einem festen Widerstand rechnen. Beim VDR gilt R nur für einen Punkt der Kennlinie.' }),
};
