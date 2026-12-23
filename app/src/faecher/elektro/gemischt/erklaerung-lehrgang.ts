// Bild-Erklärung zu al11–al13. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen } from '../../../core/schritte';
import { l, m, r } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import { al11, al12, al13, anz12, b13, FEHLER12, kO, STELLEN, tab12, V, type Al11, type Al12, type Al13 } from './lehrgang';
import { messpunkte } from './lehrgang-bilder';

export const LEHRGANG: SchrittMap = {
  al11: (p: Al11) => {
    const x = al11(p.R), [a, b, c] = p.R, R = p.R.map(kO), bild = (an?: [0 | 1 | 2, 0 | 1 | 2], anz?: string) => () => messpunkte({ R, an, anz });
    return E([
      [gegGes(`R_1 = ${R[0]}, R_2 = ${R[1]}, R_3 = ${R[2]}`, 'Anzeige zwischen A–B, B–C und A–C'), bild()],
      ['Ein Ohmmeter schickt einen kleinen Strom durch die Schaltung. Darum muss die Platine ausgeschaltet sein. Suche immer den Weg von Spitze zu Spitze.', bild([0, 1])],
      [`a) Von A nach B geht nur ein Weg: durch R_1. Der Rest hängt lose an B. Anzeige: ${kO(a)}.`, mitZeilen(hebe(bild([0, 1], kO(a)), 'R_1'), [`A–B: R_1 = ${kO(a)}`], { resultat: true })],
      ['b) Von B nach C gibt es zwei Wege nebeneinander: R_2 und R_3. Beide sind parallel, auch wenn du die Spitzen nur an R_2 hältst.', hebe(bild([1, 2]), 'R_2', 'R_3')],
      [`${r('R_23')} = ${kO(b)} · ${kO(c)} : ${kO(b + c)} = ${r(kO(x.bc))}.`, mitZeilen(bild([1, 2], kO(x.bc)), [`R_23 = ${fmt(b)} · ${fmt(c)} : ${fmt(b + c)} = ${kO(x.bc)}`], { resultat: true })],
      [`c) Von A nach C: zuerst R_1, dann die Gruppe. ${kO(a)} + ${kO(x.bc)} = ${r(kO(x.ac))}.`, mitZeilen(bild([0, 2], kO(x.ac)), [`R = ${kO(a)} + ${kO(x.bc)} = ${kO(x.ac)}`], { resultat: true })],
      [`Kontrolle: B–C ist kleiner als der kleinste Zweig (${kO(Math.min(b, c))}). A–C ist grösser als R_1. d) Für R_2 allein muss ein Bein gelöst sein.`, bild([0, 2], kO(x.ac))],
    ], { falle: 'Ohmmeter direkt an R_2 halten und glauben, man messe nur R_2. Alles, was parallel liegt, misst mit.' });
  },
  al12: (p: Al12) => {
    const R = p.R.map(kO);
    return E([
      [`<b>Gegeben:</b> R_1 = ${R[0]}, R_2 = ${R[1]}, R_3 = ${R[2]} und drei Anzeigen.<br><b>Gesucht:</b> der Zustand jeder Platine. Zuerst rechnest du den gesunden Wert.`, () => messpunkte({ R, an: [0, 2], anz: '?' })],
      [`Gesund: R_1 + R_2 parallel R_3 = ${kO(al12(p.R, 0))}.`, () => messpunkte({ R, an: [0, 2], anz: kO(al12(p.R, 0)) })],
      [`Fehlt ein paralleler Zweig, gibt es weniger Wege. Der Wert wird grösser: ohne R_2 ${kO(al12(p.R, 2))}, ohne R_3 ${kO(al12(p.R, 3))}.`, hebe(() => messpunkte({ R, an: [0, 2], anz: '?' }), 'R_2', 'R_3')],
      [`Ist R_2 kurzgeschlossen, liegen B und C auf demselben Punkt. Auch R_3 bekommt keinen Strom. Es bleibt nur R_1 = ${R[0]}. Ist R_1 unterbrochen, gibt es gar keinen Weg: OL.`, hebe(() => messpunkte({ R, an: [0, 2], anz: '?' }), 'R_1')],
      ...p.art.map((a, i): [string, () => SVGSVGElement] => [`Platine ${i + 1} zeigt ${anz12(p.R, a)}. Das passt zu: <b>${FEHLER12[a]}</b>.`, () => tab12(p, i + 1)]),
    ], { test: 'Wert zu gross: Ein paralleler Zweig fehlt. Wert zu klein: etwas ist überbrückt. OL: Der einzige Weg ist offen.' });
  },
  al13: (p: Al13) => {
    const x = al13(p), u = x.u.map((q) => V(q, 1)), b = (st?: number, I?: string) => () => b13(p, u, st, I), I = `I = ${fmt(1000 * x.I)} mA`, st = p.st;
    return E([
      [gegGes(`vier Messwerte gegen 0 V, Spule ${p.Rs} Ω, Leuchte ${p.Rl} Ω`, `Fehlerstelle, verlorene Spannung, ${m('I')}, R des Kontakts`), b()],
      ['Überlege zuerst, was gesund wäre. Drähte und geschlossene Kontakte brauchen keine Spannung. Die Punkte 1, 2 und 3 hätten 24 V, Punkt 4 hätte 0 V.', () => b13(p, ['24 V', '24 V', '24 V', '0 V'])],
      [`a) Vergleiche mit der Messung. ${st === 2 ? `Punkte 1 bis 3 sind gut. Punkt 4 zeigt ${u[3]} statt 0 V. Der Fehler liegt zwischen Punkt 4 und dem Minuspol.` : `Von Punkt ${st + 1} zu Punkt ${st + 2} fällt der Wert. Dazwischen liegt: ${STELLEN[st]}.`}`, b(st)],
      [`b) Verloren gehen ${l(V(x.dU, 1))}. Für Spule und Leuchte bleiben ${l(V(x.ohne, 1))}. Darum zieht das Ventil nicht an.`, mitZeilen(b(st), [`24 V − ${V(x.ohne, 1)} = ${V(x.dU, 1)}`], { resultat: true })],
      [`c) Spule und Leuchte sind parallel: ${r('R_12')} = ${p.Rs} · ${p.Rl} : ${p.Rs + p.Rl} = ${r(fmt(x.Rp) + ' Ω')}.`, mitZeilen(hebe(b(st), '–MB1', '–PF1'), [`R_12 = ${fmt(x.Rp)} Ω`])],
      [`An der Gruppe liegen ${V(x.ohne, 1)}. ${m('I')} = ${V(x.ohne, 1)} : ${fmt(x.Rp)} Ω = ${fmt(x.I, 3)} A = ${m(fmt(1000 * x.I) + ' mA')}.`, mitZeilen(b(st, I), [`I = ${V(x.ohne, 1)} : ${fmt(x.Rp)} Ω = ${fmt(1000 * x.I)} mA`], { resultat: true })],
      [`d) Derselbe Strom fliesst durch den schlechten Kontakt: R = ${V(x.dU, 1)} : ${fmt(x.I, 3)} A = ${fmt(p.Ru)} Ω.`, mitZeilen(b(st, I), [`R = ${V(x.dU, 1)} : ${fmt(x.I, 3)} A = ${fmt(p.Ru)} Ω`], { resultat: true })],
      [`Kontrolle: Der ganze Kreis hat ${fmt(p.Ru)} Ω + ${fmt(x.Rp)} Ω = ${fmt(p.Ru + x.Rp)} Ω. 24 V : ${fmt(p.Ru + x.Rp)} Ω = ${fmt(x.I, 3)} A. Stimmt.`, mitZeilen(b(st, I), [`24 V : ${fmt(p.Ru + x.Rp)} Ω = ${fmt(1000 * x.I)} mA`])],
    ], { alltag: 'Wie ein Gartenschlauch mit Knick: Vor dem Knick ist der Druck voll, danach kommt nur noch ein Teil an.', falle: 'Nur bis zum Verbraucher messen. Auch in der Rückleitung kann ein Kontakt schlecht sein.', test: 'Spannung vor und nach jeder Verbindung messen. Wo der Wert springt, ist der Fehler.' });
  },
};
