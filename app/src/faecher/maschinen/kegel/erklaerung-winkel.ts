// Bild-Erklärungen «Kegel»: α/2 und α, Umrechnung in Grad, Minuten, Sekunden, Oberschlitten.
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { fehlt, laenge, leiste, R1, reibwinkel, stueck, tanDreieck, urteil, vergleich, winkel, zeile } from './erklaerung-bilder';
import { MORSE, cAusWinkel, dezimal, einsZu, einstellwinkel, gms, gmsRund, gmsText, kegelwinkel, morseX } from './rechnen';

type Paar = [string, Bild];
const tan = (g: number) => Math.tan((g * Math.PI) / 180), rund = (v: number, d: number) => +v.toFixed(d);
/** Zwei Schritte: Grad und Minuten, dann Sekunden. Gerechnet mit den angezeigten Stellen, das Ergebnis mit allen. */
export const gmsSchritte = (name: string, grad: number, st = 5, vor = '', halb = true): Paar[] => {
  const { g, m, s } = gms(grad), k = rund((halb ? 2 * rund(grad / 2, st) : grad) - g, st), mr = rund(k * 60, 3), rest = rund(mr - m, 3), t = gmsText(grad);
  return [
    [`${vor}Vor dem Komma stehen ${g}°. Die Kommastellen sind Teile von 60 Minuten: ${eq(`${fmt(k, st)} · 60 = ${fmt(mr, 3)}′`)}, also ${m} ganze Minuten.`, mitZeilen(leiste({ g, m, s, teil: 1 }), [`${fmt(k, st)} · 60 = ${fmt(mr, 3)}′`])],
    [`Der Rest sind Teile von 60 Sekunden: ${eq(`${fmt(rest, 3)} · 60 = ${fmt(rest * 60, 1)}″`)}. Zusammen: ${eq(`${name} = <b>${t}</b>`)}`, mitZeilen(leiste({ g, m, s, teil: 2 }), [`${fmt(rest, 3)} · 60 = ${fmt(rest * 60, 1)}″`, `${name} = ${t}`], R1)],
  ];
};
/** α/2 mit 5 Stellen (für das Verdoppeln) und mit 3 Stellen (Resultat). */
const halb5 = (vor: string, bruch: string, wert: number): Paar => {
  const h = (Math.atan(wert) * 180) / Math.PI, [a, b] = bruch.split(' : ');
  return [`${vor}${eq(`tan(α/2) = ${bruch} = ${fmt(wert, 5)}`)}. Mit tan⁻¹: ${eq(`α/2 = ${fmt(h, 5)}° ≈ <b>${fmt(h, 3)}°</b>`)}`, mitZeilen(tanDreieck(a, b), [`tan(α/2) = ${bruch} = ${fmt(wert, 5)}`, `α/2 = ${fmt(h, 5)}° ≈ ${fmt(h, 3)}°`], R1)];
};
const doppelt = (vor: string, h: number, st = 5): Paar => [`${vor}${eq(`α = 2 · ${fmt(h, st)}° = ${fmt(2 * rund(h, st), st)}°`)}. Rechne mit allen Stellen weiter.`, mitZeilen(winkel({ teil: 'beide' }), [`α = 2 · ${fmt(h, st)}°`, `α = ${fmt(2 * rund(h, st), st)}°`], R1)];

export const WINKEL: SchrittMap = {
  kg8: (p) => { const C = 1 / p.x, h = einstellwinkel(C), a = 2 * h, b: Bild = () => B.kegel({ C: einsZu(p.x), halb: 'α/2 = ?', spitze: 'α = ?' }); return E([
    [gegGes(`C = ${einsZu(p.x)}`, 'α/2 in Grad, α in ° ′ ″'), b],
    [`Der Winkel α/2 gehört zu einer Seite. Auf ${p.x} mm Länge sind das 0,5 mm, auf ${2 * p.x} mm also 1 mm. Darum steht ${2 * p.x} im Nenner.`, stueck({ L: `${2 * p.x} mm`, s: '1 mm' })],
    halb5('a) ', `1 : ${2 * p.x}`, C / 2),
    doppelt('b) Der ganze Winkel liegt an der Spitze: ', h),
    ...gmsSchritte('α', a),
    [`Kontrolle: ${fmt(a, 3)}° liegt zwischen ${Math.floor(a)}° und ${Math.floor(a) + 1}°, das passt zu ${gmsText(a)}. Die Kommastellen selbst sind keine Minuten.`, tausche(b, ['α/2 = ?', `α/2 = ${fmt(h, 3)}°`], ['α = ?', `α = ${gmsText(a)}`])],
  ]); },
  kg9: (p) => { const v = dezimal(p.g, p.m, p.s), mg = p.m / 60, sg = p.s / 3600, b: Bild = () => B.kegel({ spitze: `α = ${p.g}° ${p.m}′ ${p.s}″` }), L1 = leiste({ g: p.g, m: p.m, s: p.s, teil: 1 }), L2 = leiste({ g: p.g, m: p.m, s: p.s, teil: 2 }); return E([
    [gegGes(l(`α = ${p.g}° ${p.m}′ ${p.s}″`), 'α als Dezimalzahl in Grad'), b],
    [`1 Grad hat 60 Minuten. ${p.m}′ sind also ${p.m} von 60 Teilen: ${eq(`${p.m} : 60 = ${fmt(mg, 5)}°`)}`, mitZeilen(L1, [`${p.m}′ = ${p.m} : 60 = ${fmt(mg, 5)}°`])],
    [`1 Minute hat 60 Sekunden, 1 Grad also 60 · 60 = 3600. ${eq(`${p.s} : 3600 = ${fmt(sg, 5)}°`)}`, mitZeilen(L2, [`${p.s}″ = ${p.s} : 3600 = ${fmt(sg, 5)}°`])],
    [`Zusammenzählen: ${eq(`α = ${p.g}° + ${fmt(mg, 5)}° + ${fmt(sg, 5)}° = <b>${fmt(v, 3)}°</b>`)}`, mitZeilen(tausche(b, [/^α = /, `α = ${fmt(v, 3)}°`]), [`${p.g}° + ${fmt(mg, 5)}° + ${fmt(sg, 5)}°`, `α = ${fmt(v, 3)}°`], R1)],
    [`Kontrolle: ${p.m}′ sind ${p.m < 30 ? 'weniger' : p.m === 30 ? 'genau' : 'mehr'} ${p.m === 30 ? 'ein halber Grad' : 'als ein halber Grad'}. Also ${p.m < 30 && p.m + p.s / 60 < 30 ? `unter ${p.g},5°` : p.m === 30 ? `knapp über ${p.g},5°` : `über ${p.g},5°`}. Das passt zu ${fmt(v, 3)}°. Die Sekunden ändern fast nichts.`, L1],
  ]); },
  kg10: (p) => { const { g, m, s } = gms(p.a), b: Bild = () => B.kegel({ spitze: `α = ${fmt(p.a, 3)}°` }), r = p.a - g; return E([
    [gegGes(l(`α = ${fmt(p.a, 3)}°`), 'α in Grad, Minuten, Sekunden'), b],
    [`Trenne am Komma: ${g} ganze Grad und ${fmt(r, 3)} Grad Rest. Nur der Rest wird umgerechnet.`, mitZeilen(b, [`${fmt(p.a, 3)}° = ${g}° + ${fmt(r, 3)}°`])],
    ...gmsSchritte('α', p.a, 3, '', false),
    [`Kontrolle rückwärts: ${eq(`${m} : 60 + ${fmt(Math.round(s), 0)} : 3600 = ${fmt(m / 60 + Math.round(s) / 3600, 3)}`)}. Das ist wieder der Rest von oben.`, tausche(b, [/^α = /, `α = ${gmsText(p.a)}`])],
  ]); },
  kg11: (p) => { const dd = p.D - p.d, h = einstellwinkel(1 / p.x), b: Bild = () => B.kegel({ D: `D = ${p.D}`, d: `d = ${p.d}`, L: `L = ${p.L}`, halb: 'α/2 = ?' }), O: Bild = () => B.oberschlitten({ halb: `α/2 = ${fmt(h, 3)}°` }); return E([
    [gegGes(`${l(`D = ${p.D} mm`)}, ${l(`d = ${p.d} mm`)}, ${l(`L = ${p.L} mm`)}`, 'C, C/2, α/2 und Einstellung'), b],
    [`a) ${eq(`C = (${p.D} − ${p.d}) : ${p.L} = ${dd} : ${p.L}`)}. Beide Zahlen durch ${dd} teilen: ${eq(`C = <b>${einsZu(p.x)}</b>`)}`, mitZeilen(laenge(fehlt(b)), [`C = ${dd} : ${p.L}`, `C = ${einsZu(p.x)}`], R1)],
    [`b) Der Meissel bearbeitet nur eine Seite. Dort zählt die halbe Änderung: ${eq(`C/2 = <b>${einsZu(2 * p.x)}</b>`)}`, mitZeilen(stueck({ L: `${2 * p.x} mm`, s: '1 mm' }), [`C/2 = 1 : (2 · ${p.x})`, `C/2 = ${einsZu(2 * p.x)}`], R1)],
    (() => { const w = 1 / (2 * p.x); return [`c) Diese Neigung ist der Tangens: ${eq(`tan(α/2) = 1 : ${2 * p.x} = ${fmt(w, 5)}`)}, also ${eq(`α/2 = <b>${fmt(h, 3)}°</b>`)}`, mitZeilen(tanDreieck('1', String(2 * p.x)), [`tan(α/2) = 1 : ${2 * p.x} = ${fmt(w, 5)}`, `α/2 = ${fmt(h, 3)}°`], R1)] as Paar; })(),
    ['d) Der Meissel fährt längs der Mantellinie. Sie steht um <b>α/2</b> schräg zur Drehachse. Genau so weit schwenkst du den Oberschlitten.', O],
    [`Warum nicht α? Das Werkstück dreht sich. Eine Fahrt des Meissels gibt beide Seiten. Mit α = ${fmt(2 * h, 3)}° wäre der Kegel etwa ${einsZu(p.x / 2)}.`, vergleich([[p.x, `mit α/2: ${einsZu(p.x)}`], [p.x / 2, `mit α: etwa ${einsZu(p.x / 2)}`]], 0)],
  ]); },
  kg12: (p) => { const r = gmsRund(einstellwinkel(1 / p.x)), h = dezimal(r.g, r.m, r.s), t = tan(rund(h, 5)), O: Bild = () => B.oberschlitten({ halb: `α/2 = ${gmsText(h)}` }); return E([
    [gegGes(l(`α/2 = ${gmsText(h)}`), 'C = 1 : x, x ganzzahlig'), hebe(O, /^α\/2/)],
    [`Der Rechner braucht Grad als Dezimalzahl: ${eq(`${r.g} + ${r.m} : 60 + ${r.s} : 3600 = ${fmt(h, 5)}°`)}`, mitZeilen(leiste({ g: r.g, m: r.m, s: r.s, teil: 2 }), [`α/2 = ${fmt(h, 5)}°`])],
    [`Der Tangens gibt die Neigung einer Seite: ${eq(`tan ${fmt(h, 5)}° = ${fmt(t, 5)}`)}. Den Winkel nicht verdoppeln, er ist schon α/2.`, mitZeilen(tanDreieck(fmt(t, 5), '1', gmsText(h)), [`tan(α/2) = ${fmt(t, 5)}`])],
    [`C gilt für den Durchmesser, also für beide Seiten: ${eq(`C = 2 · ${fmt(t, 5)} = ${fmt(2 * rund(t, 5), 5)}`)}`, mitZeilen(() => B.kegel({ dreieck: true, D: 'D', d: 'd', L: 'L' }), [`C = 2 · ${fmt(t, 5)} = ${fmt(2 * rund(t, 5), 5)}`])],
    [`Als 1 : x schreiben: ${eq(`x = 1 : ${fmt(2 * rund(t, 5), 5)} = ${fmt(1 / (2 * rund(t, 5)), 2)}`)}. Gerundet: ${eq(`C = <b>${einsZu(p.x)}</b>`)}`, mitZeilen(() => B.kegel({ C: einsZu(p.x), D: 'D', d: 'd', L: 'L' }), [`x = 1 : ${fmt(2 * rund(t, 5), 5)} = ${fmt(1 / (2 * rund(t, 5)), 2)}`, `C = ${einsZu(p.x)}`], R1)],
    [`Kontrolle vorwärts: ${eq(`1 : ${2 * p.x} = ${fmt(1 / (2 * p.x), 5)}`)}. Das ist der Tangens von oben${Math.abs(t - 1 / (2 * p.x)) > 5e-6 ? ', bis auf die gerundeten Sekunden' : ''}. Der flache Kegel passt zum kleinen Winkel.`, vergleich([[p.x, einsZu(p.x)], [2, '1 : 2']], 0)],
  ]); },
  kg13: (p) => { const a = kegelwinkel(1 / p.x), h = a / 2, t = rund(tan(rund(a, 5)), 5), x2 = 1 / cAusWinkel(a), O = (t2: string): Bild => () => B.oberschlitten({ halb: t2 }); return E([
    [gegGes(`Soll ${einsZu(p.x)}, eingestellt ${l(gmsText(a))}`, 'a) wirkliches C, b) richtiger Winkel'), O(gmsText(a))],
    ['Der Oberschlitten weiss nicht, was du meinst. Der eingestellte Winkel ist immer der Winkel zwischen Achse und Mantellinie. Er wirkt als α/2.', winkel({ teil: 'halb', halb: 'eingestellt' })],
    [`In Grad: ${gmsText(a)} = ${fmt(a, 5)}°. ${eq(`tan ${fmt(a, 5)}° = ${fmt(t, 5)}`)}`, mitZeilen(tanDreieck(fmt(t, 5), '1', gmsText(a)), [`tan ${fmt(a, 5)}° = ${fmt(t, 5)}`])],
    [`a) ${eq(`C = 2 · ${fmt(t, 5)} = ${fmt(2 * t, 5)}`)}. ${eq(`x = 1 : ${fmt(2 * t, 5)} = ${fmt(x2, 2)}`)}. Er wird <b>1 : ${fmt(x2, 2)}</b> statt ${einsZu(p.x)}.`, mitZeilen(vergleich([[p.x, `Soll ${einsZu(p.x)}`], [x2, `Ist 1 : ${fmt(x2, 2)}`]], 1), [`C = 2 · ${fmt(t, 5)} = ${fmt(2 * t, 5)}`, `C = 1 : ${fmt(x2, 2)}`], R1)],
    [`b) Richtig wäre der halbe Winkel gewesen: ${eq(`tan(α/2) = 1 : ${2 * p.x}`)}, also ${eq(`α/2 = <b>${fmt(h, 3)}°</b>`)}`, mitZeilen(O(`α/2 = ${fmt(h, 3)}°`), [`tan(α/2) = 1 : ${2 * p.x}`, `α/2 = ${fmt(h, 3)}°`], R1)],
    [`Kontrolle: Doppelter Winkel heisst fast doppelt so steil. ${p.x} : 2 = ${fmt(p.x / 2)}, und ${fmt(x2, 2)} liegt knapp darunter. Die kleine Abweichung kommt vom Tangens.`, winkel({ teil: 'beide' })],
  ]); },
  kg16: (p) => { const hb = p.welcher === 'halb', b: Bild = hb ? () => B.kegel({ halb: '?', dreieck: true, D: 'D', L: 'L' }) : () => B.kegel({ spitze: '?', D: 'D', L: 'L' }); return E([
    ['Ein Winkel liegt immer zwischen zwei Linien. Suche beide Linien beim Fragezeichen.', hebe(b, '?')],
    [hb ? 'Eine Linie ist die schräge Mantellinie. Die andere ist gestrichelt und läuft parallel zur Achse.' : 'Beide Linien sind Mantellinien: eine von oben, eine von unten. Sie treffen sich an der Spitze.', hb ? winkel({ teil: 'halb', halb: '?' }) : winkel({ teil: 'ganz', ganz: '?' })],
    [hb ? 'Zwischen Mantellinie und Achse liegt nur der halbe Winkel. Er heisst <b>Kegelerzeugungswinkel α/2</b>. An der Spitze wäre er gleich gross.' : 'Von Mantellinie zu Mantellinie ist es der ganze Winkel. Er heisst <b>Kegelwinkel α</b>.', winkel({ teil: hb ? 'halb' : 'ganz' })],
    [hb ? 'Der Kegelwinkel α ist doppelt so gross. Er geht über die Achse hinweg bis zur anderen Seite.' : 'Der Kegelerzeugungswinkel α/2 endet schon an der Achse. Zwei davon ergeben α.', winkel({ teil: 'beide' })],
    ['Kegelverhältnis und Neigung sind keine Winkel. Sie stehen als 1 : x da, nicht in Grad.', () => B.kegel({ C: '1 : x', D: 'D', d: 'd', L: 'L' })],
  ]); },
  kg18: (p) => { const x = morseX(p.n), h = einstellwinkel(1 / x), a = 2 * h, T: Bild = () => B.kegelTabelle({ hervor: p.n }); return E([
    [gegGes(`Morsekegel ${p.n}`, 'α/2, α und α in ° ′ ″'), T],
    [`Zeile Morsekegel ${p.n}: C = 1 : ${MORSE[p.n]}. Nimm alle drei Stellen, nicht einfach 1 : 20.`, zeile(T, p.n)],
    halb5(`a) Nenner verdoppeln: 2 · ${MORSE[p.n]} = ${fmt(2 * x, 3)}. `, `1 : ${fmt(2 * x, 3)}`, 1 / (2 * x)),
    [`b) ${eq(`α = 2 · ${fmt(h, 5)}° = ${fmt(2 * rund(h, 5), 5)}° ≈ <b>${fmt(a, 3)}°</b>`)}`, mitZeilen(winkel({ teil: 'beide' }), [`α = ${fmt(2 * rund(h, 5), 5)}°`, `α = ${fmt(a, 3)}°`], R1)],
    ...gmsSchritte('α', a, 5, 'c) '),
    [`${gmsText(h)} ist nur α/2. Kommt etwas wie 0° 03′ heraus, steht der Rechner auf RAD. Kontrolle: Alle Morsekegel haben rund 3°.`, vergleich([[x, `Morsekegel ${p.n}`], [24 / 7, 'Steilkegel']], 0)],
  ]); },
  kg34: () => { const h = einstellwinkel(1 / 9.98), b: Bild = () => B.kegel({ C: '1 : 9,98', halb: 'α/2', dreieck: true, titel: 'Hohlschaftkegel HSK (Kegelteil)' }); return E([
    [gegGes('C = 1 : 9,98', 'α/2 in Grad und in ° ′ ″'), b],
    ['Im hellen Dreieck steht die halbe Differenz (D − d)/2. Darum wird aus 9,98 der Nenner 2 · 9,98 = 19,96.', hebe(b, '(D − d)/2')],
    halb5('a) ', '1 : 19,96', 1 / 19.96),
    ...gmsSchritte('α/2', h, 5, 'b) ', false),
    ['Vergleich: Im Normen-Auszug steht 2° 52′ 05″. Der Unterschied ist höchstens ein paar Sekunden. Das kommt vom Runden, gerechnet ist richtig.', leiste({ g: 2, m: 52, s: 5, teil: 2 })],
    ['Kontrolle: 1 : 9,98 ist fast 1 : 10. Der HSK liegt damit zwischen Morsekegel und Steilkegel.', vergleich([[20, 'Morse 1 : 20'], [9.98, 'HSK 1 : 9,98'], [24 / 7, 'Steil 7 : 24']], 1)],
  ]); },
  kg36: (p) => { const mu = p.mu, a = einstellwinkel(1 / p.x), rho = (Math.atan(mu) * 180) / Math.PI, ja = 1 / (2 * p.x) < mu; return E([
    [gegGes(`C = 1 : ${p.x}, μ = ${fmt(mu)}`, 'α/2, ρ, Selbsthemmung und Begründung'), () => B.kegelsitz({ reihe: ['steil', 'flach'] })],
    halb5('a) ', `1 : ${2 * p.x}`, 1 / (2 * p.x)),
    [`b) Der Reibungswinkel sagt, bis zu welcher Schräge die Reibung hält: ${eq(`tan ρ = ${fmt(mu)}`)}, also ${eq(`ρ = <b>${fmt(rho, 2)}°</b>`)}`, mitZeilen(reibwinkel(a, rho, { a: false }), [`ρ = arctan ${fmt(mu)}`, `ρ = ${fmt(rho, 2)}°`], R1)],
    [`c) Zeichne beide Winkel aufeinander. ${fmt(a, 2)}° ${ja ? 'liegt unter' : 'liegt über'} ${fmt(rho, 2)}°. <b>${ja ? 'Ja, α/2 ist kleiner als ρ.' : 'Nein, α/2 ist grösser als ρ.'}</b>`, reibwinkel(a, rho)],
    [ja ? 'Die Nabe bleibt sitzen, auch ohne Axialkraft. Zum Lösen braucht es einen Abzieher.' : 'Die Nabe rutscht ab, sobald die Axialkraft fehlt. Eine Schraube muss sie halten.', vergleich([[p.x, `hier 1 : ${p.x}`], [1 / (2 * mu), `Grenze 1 : ${fmt(1 / (2 * mu))}`]], 0)],
    ['d) <b>So ist man auf der sicheren Seite: Mit weniger Reibung löst sich der Kegel früher.</b> Öl macht μ kleiner, also auch ρ.', reibwinkel(a, rho, { a: false })],
    [`Kontrolle ohne Winkel: Vergleiche direkt C : 2 mit μ. ${eq(`1 : ${2 * p.x} = ${fmt(1 / (2 * p.x), 3)}`)} ist ${ja ? 'kleiner' : 'grösser'} als ${fmt(mu)}. Gleiches Ergebnis.`, tanDreieck(`${fmt(1 / (2 * p.x), 3)}`, '1')],
  ]); },
  kgk5: (p) => { const C = 1 / p.x, h = einstellwinkel(C), a = 2 * h, b: Bild = () => B.kegel({ C: einsZu(p.x), spitze: 'α' }); return E([
    [gegGes(`C = ${einsZu(p.x)}`, 'α/2 dezimal, α in ° ′ ″'), b],
    [`Im Dreieck zählt nur eine Seite des Kegels. Aus ${einsZu(p.x)} wird darum 1 : ${2 * p.x}. Nicht vergessen: verdoppeln, nicht halbieren.`, stueck({ L: `${2 * p.x} mm`, s: '1 mm' })],
    halb5('a) ', `1 : ${2 * p.x}`, C / 2),
    doppelt('b) bis d) Zuerst verdoppeln, dann umrechnen: ', h),
    ...gmsSchritte('α', a),
    [`Kontrolle mit dem Rechner: ${fmt(2 * rund(h, 5), 5)} eintippen und die Taste ° ′ ″ drücken. Es muss ${gmsText(a)} erscheinen.`, urteil(tausche(b, ['α', `α = ${gmsText(a)}`]), 575, 60, true)],
  ]); },
};
