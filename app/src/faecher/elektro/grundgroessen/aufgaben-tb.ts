// Abgleich mit Tabellenbuch Metall S. 53–55 und Rechenbuch Metall S. 136–138 (10.12.2026): Aufgaben g22 bis g34.
// Formelzeichen wie im Tabellenbuch: ρ, γ, α, R_20, R_t, U_a, U_v, R_Ltg. Farben: Strom grün (m), Länge und Spannung blau (l).
import { task, type Task } from '../../../core/types';
import { eq, f as te, l, m } from '../../../core/text';
import { fmt, pick } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { ord, sauber, W } from '../../maschinen/hilfe';
import * as B from './bilder';
import { RHO_CU, RHO_TB } from './stoffwerte';

const QN = 'nach QN Stromstärke, Stromdichte, Leitwert, Widerstand';
const RB = 'nach Rechenbuch Metall, S. ';
const TB = 'nach Tabellenbuch Metall, S. ';
const d3 = (x: number) => fmt(x, 3);

/** Spezifischer Widerstand in Ω · mm²/m, Tabellenbuch Metall (Ausgabe 2022: S. 124). */
const RHO: [string, number][] = [['Silber', 0.015], ['Kupfer', RHO_TB.Cu], ['Gold', 0.022], ['Aluminium', RHO_TB.Al]];
/** Temperaturkoeffizient α in 1/K, Tabellenbuch Metall S. 53. */
const ALPHA: [string, number][] = [['Gold', 0.0037], ['Kupfer', 0.0039], ['Aluminium', 0.004], ['Wolfram', 0.0044]];
const vier = (x: number) => x.toFixed(4).replace('.', ',');

export const AUFGABEN_TB: Task[] = sauber([
  task({
    id: 'g22', karte: 'dichte', stufe: 1, familie: 'begruenden', src: QN,
    title: 'Was sagen Stromstärke und Stromdichte aus?',
    gen: () => ({ o: ord(4, 4) }),
    draw: () => B.zweiQuerschnitte({ r: 60, name: 'Leiter A' }, { r: 30, name: 'Leiter B' }, { punkte: 24 }),
    text: () => 'Durch beide Leiter fliesst der gleiche Strom (gleich viele Punkte). a) Worüber gibt die Stromstärke I Auskunft? b) Was ist die Stromdichte J?',
    asks: (p) => [
      W('a) Stromstärke', p.o[0], 'Ladung, die pro Sekunde durch den Leiterquerschnitt fliesst', [
        ['Ladung, die insgesamt im Stromkreis vorhanden ist', 'Die Menge allein genügt nicht. Es zählt, wie viel Ladung pro Sekunde fliesst.'],
        ['Ladung, die pro Sekunde im Verbraucher verschwindet', 'Im Verbraucher geht keine Ladung verloren. Hinein und hinaus fliesst gleich viel.'],
        ['Ladung, die auf einem Quadratmillimeter Platz hat', 'Das hat mit dem Querschnitt zu tun, aber nicht mit der Zeit. Beim Strom geht es um Ladung pro Sekunde.'],
      ]),
      W('b) Stromdichte', p.o[1], 'Stromstärke je mm² Leiterquerschnitt', [
        ['Stromstärke je mm Leiterdurchmesser', 'Geteilt wird durch die Fläche in mm², nicht durch den Durchmesser.'],
        ['Stromstärke je m Leiterlänge', 'Die Länge spielt für die Stromdichte keine Rolle.'],
        ['Widerstand je mm² Leiterquerschnitt', 'Die Stromdichte hat die Einheit A/mm². Es geht um den Strom.'],
      ]),
    ],
    tipps: () => ['Schau auf die Einheiten: 1 A = 1 As pro s, J in A/mm².', 'I = Q : t', 'J = I : A, und A ist eine Fläche.'],
    loesung: () => [
      `a) ${eq(`${m('I')} = Q : t`)}. Die Stromstärke sagt, wie viel Ladung pro Sekunde durch den Querschnitt fliesst.`,
      `b) ${eq(`J = ${m('I')} : A`)}. Die Stromdichte ist die Stromstärke je mm² Querschnitt. Im Bild ist sie in B viermal so gross. Darum erwärmt sich B mehr.`,
    ],
  }),

  task({
    id: 'g23', karte: 'strom', stufe: 1, familie: 'bild', src: QN,
    title: 'Stromarten im Diagramm',
    gen: () => ({ ac: pick([true, false]), o: ord(3, 3) }),
    draw: (p) => B.stromarten(p.ac),
    text: () => 'Die zwei Diagramme zeigen den Strom über der Zeit. a) Welche Stromarten sind es? b) Wie bewegen sich die Elektronen bei Wechselstrom?',
    asks: (p) => {
      const t = (a: string, b: string) => `Bild 1: ${a}, Bild 2: ${b}`;
      const G = 'Gleichstrom', X = 'Wechselstrom', D = 'Drehstrom';
      return [
        W('a) Stromarten', p.o[0], p.ac ? t(X, G) : t(G, X), [
          [p.ac ? t(G, X) : t(X, G), 'Vertauscht. Gleichstrom bleibt immer gleich, das ist eine waagrechte Linie.'],
          [p.ac ? t(D, G) : t(G, D), 'Drehstrom besteht aus drei versetzten Sinuskurven. Hier ist nur eine gezeichnet.'],
        ]),
        W('b) Elektronen', p.o[1], 'Sie wechseln ständig die Richtung.', [
          ['Sie fliessen immer in die gleiche Richtung.', 'Das gilt für Gleichstrom. Unter der Zeitachse fliesst der Strom rückwärts.'],
          ['Sie fliessen im Kreis und werden schneller.', 'Die Geschwindigkeit nimmt zu und wieder ab. Bei jedem Nulldurchgang dreht die Richtung.'],
        ]),
      ];
    },
    tipps: () => ['Gleich = der Strom ändert sich nicht.', 'Was bedeutet es, wenn die Kurve unter die Zeitachse geht?', 'Unter der Achse ist der Strom negativ: Er fliesst in die andere Richtung.'],
    loesung: (p) => [
      `a) Bild ${p.ac ? 1 : 2} mit der Sinuskurve ist Wechselstrom (AC). Bild ${p.ac ? 2 : 1} mit der waagrechten Linie ist Gleichstrom (DC).`,
      'b) Bei Wechselstrom bewegen sich die Elektronen hin und her. Bei Gleichstrom fliessen sie immer in die gleiche Richtung.',
    ],
  }),

  task({
    id: 'g24', karte: 'ohm', stufe: 1, familie: 'rechnen', src: RB + '136, Aufgabe 3',
    title: 'Ohmsches Gesetz: halber Widerstand',
    gen: erst({ U: 24, R: 8 }, () => pick([{ U: 12, R: 6 }, { U: 230, R: 46 }, { U: 24, R: 9.6 }, { U: 48, R: 32 }, { U: 18, R: 4 }])),
    draw: () => B.kreis({ last: 'R' }),
    text: (p) => `Ein Widerstand R = ${fmt(p.R)} Ω liegt an ${l('U = ' + p.U + ' V')}. a) Wie gross ist der Strom I? b) Du ersetzt ihn bei gleicher Spannung durch einen halb so grossen Widerstand. Wie gross ist der Strom jetzt?`,
    asks: (p) => [{ k: 'a) I', unit: 'A', v: p.U / p.R }, { k: 'b) I neu', unit: 'A', v: (2 * p.U) / p.R }],
    fehler: (p) => [
      { ask: 0, v: p.U * p.R, msg: 'Geteilt, nicht mal: I = U : R.' },
      { ask: 0, v: p.R / p.U, msg: 'Umgekehrt geteilt. I = U : R.' },
      { ask: 1, v: p.U / p.R / 2, msg: 'Weniger Widerstand lässt mehr Strom durch, nicht weniger.' },
    ],
    tipps: () => ['Der Strom wird grösser, wenn U grösser oder R kleiner wird.', 'I = U : R', 'b) Halber Widerstand gibt den doppelten Strom.'],
    loesung: (p) => [
      `a) ${eq(`${m('I')} = ${l('U')} : R = ${p.U} V : ${fmt(p.R)} Ω = ${m(fmt(p.U / p.R) + ' A')}`)}`,
      `b) ${eq(`${m('I')} = ${l('U')} : R = ${p.U} V : ${fmt(p.R / 2)} Ω = ${m(fmt((2 * p.U) / p.R) + ' A')}`)}. I und R sind umgekehrt proportional.`,
    ],
  }),

  task({
    id: 'g25', karte: 'ohm', stufe: 2, familie: 'bild', src: RB + '136, Aufgabe 4',
    title: 'Widerstand aus dem Schaubild ablesen',
    gen: erst({ a: 20, b: 50 }, () => pick([{ a: 12.5, b: 40 }, { a: 10, b: 50 }, { a: 20, b: 40 }, { a: 12.5, b: 50 }])),
    draw: (p) => B.uiSchaubild(p.a, p.b),
    text: () => 'Das Schaubild zeigt den Strom durch zwei Widerstände bei verschiedenen Spannungen. Berechne a) R_1 und b) R_2. c) Wie gross ist der Strom durch R_2 bei U = 60 V?',
    asks: (p) => [{ k: 'a) R_1', unit: 'Ω', v: p.a, tol: 0.04 }, { k: 'b) R_2', unit: 'Ω', v: p.b, tol: 0.04 }, { k: 'c) I_2', unit: 'A', v: 60 / p.b, tol: 0.04 }],
    fehler: (p) => [
      { ask: 0, v: 1 / p.a, msg: 'Du hast I durch U geteilt. Das ist der Leitwert. R = U : I.' },
      { ask: 1, v: 1 / p.b, msg: 'Du hast I durch U geteilt. Das ist der Leitwert. R = U : I.' },
      { ask: 0, v: p.b, msg: 'Geraden vertauscht. Lies die Beschriftung am Ende der Linie.' },
      { ask: 2, v: 60 / p.a, msg: 'Das ist der Strom durch R_1. Gefragt ist R_2.' },
    ],
    tipps: () => ['Such auf jeder Geraden einen Punkt, den du gut ablesen kannst, möglichst weit oben.', 'Lies U und I an diesem Punkt ab. Dann R = U : I.', 'Steile Gerade: viel Strom, kleiner Widerstand. Flache Gerade: grosser Widerstand.'],
    loesung: (p) => {
      const P = (R: number) => { const u = Math.min(100, 4 * R); return [u, u / R]; };
      const [u1, i1] = P(p.a), [u2, i2] = P(p.b);
      return [
        `a) Punkt bei ${fmt(u1)} V und ${fmt(i1)} A: ${eq(`R_1 = ${l('U')} : ${m('I')} = ${fmt(u1)} V : ${fmt(i1)} A = ${fmt(p.a)} Ω`)}`,
        `b) Punkt bei ${fmt(u2)} V und ${fmt(i2)} A: ${eq(`R_2 = ${l('U')} : ${m('I')} = ${fmt(u2)} V : ${fmt(i2)} A = ${fmt(p.b)} Ω`)}`,
        `c) ${eq(`${m('I_2')} = ${l('U')} : R_2 = 60 V : ${fmt(p.b)} Ω = ${m(fmt(60 / p.b) + ' A')}`)}`,
      ];
    },
  }),

  task({
    id: 'g26', karte: 'widerstand', stufe: 2, familie: 'rechnen', src: RB + '137, Aufgabe 2',
    title: 'Freileitung: elektrische Leitfähigkeit γ',
    gen: erst({ L: 12, A: 120 }, () => ({ L: pick([4, 8, 15, 20]), A: pick([50, 70, 95, 150]) })),
    draw: (p) => B.draht({ mat: 'Al', l: `l = ${p.L} km`, d: `A = ${p.A} mm²` }),
    text: (p) => `Eine Freileitung aus Aluminium ist ${l('l = ' + p.L + ' km')} lang und hat A = ${p.A} mm². ρ = 0,028 Ω · mm²/m. Berechne a) die elektrische Leitfähigkeit γ und b) den Widerstand R eines Leiters.`,
    asks: (p) => [{ k: 'a) γ', unit: 'm/(Ω · mm²)', v: 1 / 0.028 }, { k: 'b) R', unit: 'Ω', v: (0.028 * p.L * 1000) / p.A }],
    fehler: (p) => [
      { ask: 1, v: (p.L * 1000) / (0.028 * p.A), msg: 'ρ gehört über den Bruchstrich. Unter dem Bruchstrich steht γ.' },
      { ask: 1, v: (0.028 * p.L) / p.A, msg: 'Rechne die Länge zuerst in m um: 1 km = 1000 m.' },
    ],
    tipps: () => ['γ ist der Kehrwert von ρ.', 'γ = 1 : ρ. Rechne die Länge in m um.', 'R = ρ · l : A oder R = l : (γ · A). Beides gibt das Gleiche.'],
    loesung: (p) => [
      `a) ${eq(`γ = 1 : ρ = 1 : 0,028 Ω · mm²/m = ${fmt(1 / 0.028)} m/(Ω · mm²)`)}. So viele Meter mit 1 mm² haben zusammen 1 Ω.`,
      `b) ${eq(`R = ρ · ${l('l')} : A = 0,028 Ω · mm²/m · ${fmt(p.L * 1000)} m : ${p.A} mm² = ${fmt((28 * p.L) / p.A)} Ω`)}`,
      `Kontrolle mit γ: ${eq(`R = l : (γ · A) = ${fmt(p.L * 1000)} m : (${fmt(1 / 0.028)} m/(Ω · mm²) · ${p.A} mm²) ≈ ${fmt((28 * p.L) / p.A)} Ω`)}`,
    ],
  }),

  task({
    id: 'g27', karte: 'widerstand', stufe: 1, familie: 'begruenden', src: QN + '; Werte: Tabellenbuch Metall, Stoffwerte',
    title: 'Wovon hängt der Widerstand ab?',
    gen: () => ({ best: pick([true, false]), o: ord(4, 4) }),
    draw: () => B.tabelle(['Werkstoff', 'ρ in Ω · mm²/m'], RHO.map(([n, r]) => [n, String(r).replace('.', ',')])),
    text: (p) => `a) Von welchen Grössen hängt der Widerstand eines metallischen Leiters bei 20 °C ab? b) Vier Drähte sind gleich lang und gleich dick. Welcher hat den ${p.best ? 'kleinsten' : 'grössten'} Widerstand?`,
    asks: (p) => {
      const r = p.best ? 'Silber' : 'Aluminium';
      return [
        W('a) Grössen', p.o[0], 'Länge, Querschnitt und Werkstoff', [
          ['Länge, Querschnitt und Spannung', 'Die Spannung ändert den Strom, nicht den Widerstand.'],
          ['Länge, Stromstärke und Werkstoff', 'Die Stromstärke ist eine Folge von U und R. Es fehlt der Querschnitt.'],
          ['Masse, Querschnitt und Werkstoff', 'Die Masse kommt in der Formel nicht vor. Es fehlt die Länge.'],
        ]),
        W('b) Werkstoff', p.o[1], r, RHO.filter(([n]) => n !== r).map(([n, x]) => [n, `${n} hat ρ = ${String(x).replace('.', ',')}. ${p.best ? 'Silber hat einen kleineren Wert.' : 'Aluminium hat einen grösseren Wert.'}`] as [string, string])),
      ];
    },
    tipps: () => ['Denk an die Formel für den Leiterwiderstand.', 'R = ρ · l : A. ρ steht für den Werkstoff.', 'Bei gleichem l und A entscheidet nur ρ.'],
    loesung: (p) => [
      `a) ${eq(`R = ρ · ${l('l')} : A`)}: Werkstoff (ρ), Länge (l) und Querschnitt (A).`,
      p.best ? 'b) Silber hat das kleinste ρ, also den kleinsten Widerstand. Wegen des Preises nimmt man trotzdem meistens Kupfer.' : 'b) Aluminium hat in der Tabelle das grösste ρ, also den grössten Widerstand. Dafür ist es leicht, darum nimmt man es für Freileitungen.',
    ],
  }),

  task({
    id: 'g28', karte: 'dichte', stufe: 2, familie: 'umgekehrt', src: QN,
    title: 'Spulendraht: Durchmesser bei kleinem Strom',
    gen: erst({ i: 90, j: 1.5 }, () => ({ i: pick([45, 60, 80, 120, 150]), j: pick([1.2, 1.6, 2, 2.5]) })),
    draw: (p) => B.draht({ mat: 'Cu', l: 'Spulendraht, abgewickelt', d: 'd = ?', I: `I = ${p.i} mA` }),
    text: (p) => `Durch die Spule eines Relais fliessen ${m('I = ' + p.i + ' mA')}. Der Kupferdraht darf höchstens mit J = ${fmt(p.j)} A/mm² belastet werden. Berechne a) den kleinsten Querschnitt A und b) den Durchmesser d.`,
    asks: (p) => { const A = p.i / 1000 / p.j; return [{ k: 'a) A', unit: 'mm²', v: A, d: 4 }, { k: 'b) d', unit: 'mm', v: Math.sqrt((4 * A) / Math.PI), d: 3 }]; },
    fehler: (p) => {
      const A = p.i / 1000 / p.j;
      return [
        { ask: 0, v: p.i / p.j, msg: 'Du hast mit mA gerechnet. J steht in A/mm², also zuerst I in A umrechnen.' },
        { ask: 1, v: Math.sqrt(A), msg: '√A wäre ein Quadrat. Beim runden Draht: d = √(4 · A : π).' },
        { ask: 1, v: (4 * A) / Math.PI, msg: 'Das ist d². Ziehe noch die Wurzel.' },
      ];
    },
    tipps: () => ['Zuerst I in A umrechnen: durch 1000.', 'A = I : J', 'd = √(4 · A : π)'],
    loesung: (p) => {
      const A = p.i / 1000 / p.j;
      return [
        `a) ${eq(`A = ${m('I')} : J = ${fmt(p.i / 1000, 3)} A : ${fmt(p.j)} A/mm² = ${fmt(A, 4)} mm²`)}`,
        `b) ${eq(`${l('d')} = √(4 · A : π) = √(4 · ${fmt(A, 4)} mm² : π) = ${l(d3(Math.sqrt((4 * A) / Math.PI)) + ' mm')}`)}`,
      ];
    },
  }),

  task({
    id: 'g29', karte: 'widerstand', stufe: 3, familie: 'kette', src: TB + '54 (Spannungsabfall in Leitern)',
    title: 'Wie viel Spannung kommt am Verbraucher an?',
    gen: erst({ L: 35, A: 1.5, I: 9, U: 230 }, () => pick([{ L: 60, A: 2.5, I: 12, U: 230 }, { L: 45, A: 1.5, I: 8, U: 230 }, { L: 10, A: 1.5, I: 4, U: 24 }, { L: 15, A: 2.5, I: 5, U: 24 }])),
    draw: (p) => B.zuleitung({ U: `U = ${p.U} V`, I: `I = ${p.I} A`, Uv: 'U_v = ?', last: p.U === 24 ? 'Ventil' : 'Heizung' }),
    text: (p) => `Eine Kupferleitung (ρ = ${RHO_CU} Ω · mm²/m) mit A = ${fmt(p.A)} mm² ist ${l(p.L + ' m')} lang. Die Klemmenspannung ist ${l('U = ' + p.U + ' V')}, es fliessen ${m('I = ' + p.I + ' A')}. Berechne a) den Widerstand R_Ltg der Hinleitung, b) den Spannungsabfall U_a in Hin- und Rückleitung und c) die Spannung U_v am Verbraucher.`,
    asks: (p) => { const R = (RHO_TB.Cu * p.L) / p.A, Ua = 2 * p.I * R; return [{ k: 'a) R_Ltg', unit: 'Ω', v: R, d: 3 }, { k: 'b) U_a', unit: 'V', v: Ua }, { k: 'c) U_v', unit: 'V', v: p.U - Ua, d: 1, tol: 0.003 }]; },
    fehler: (p) => {
      const R = (RHO_TB.Cu * p.L) / p.A;
      return [
        { ask: 0, v: 2 * R, msg: 'Gefragt ist nur ein Leiter. Der Faktor 2 kommt erst bei U_a.' },
        { ask: 1, v: p.I * R, msg: 'Der Strom fliesst auch zurück: U_a = 2 · I · R_Ltg.' },
        { ask: 2, v: p.U + 2 * p.I * R, msg: 'Die Spannung geht in der Leitung verloren. Zieh U_a ab.' },
      ];
    },
    tipps: () => ['Hin- und Rückleitung liegen in Reihe mit dem Verbraucher.', 'R_Ltg = ρ · l : A und U_a = 2 · I · R_Ltg', 'U_v = U − U_a'],
    loesung: (p) => {
      const R = (RHO_TB.Cu * p.L) / p.A, Ua = 2 * p.I * R;
      return [
        `a) ${eq(`R_Ltg = ρ · ${l('l')} : A = ${RHO_CU} Ω · mm²/m · ${p.L} m : ${fmt(p.A)} mm² = ${d3(R)} Ω`)}`,
        `b) ${eq(`${te('U_a')} = 2 · ${m('I')} · R_Ltg = 2 · ${p.I} A · ${d3(R)} Ω = ${te(fmt(Ua) + ' V')}`)}`,
        `c) ${eq(`${te('U_v')} = ${l('U')} − ${te('U_a')} = ${p.U} V − ${fmt(Ua)} V = ${te(fmt(p.U - Ua, 1) + ' V')}`)}`,
        `Das sind ${fmt((Ua / p.U) * 100, 1)} % Verlust. Abhilfe: grösserer Querschnitt oder kürzere Leitung.`,
      ];
    },
  }),

  // ================= Widerstand und Temperatur =================
  task({
    id: 'g30', karte: 'temp', stufe: 1, familie: 'rechnen', src: RB + '138, Aufgabe 1; Formel: Tabellenbuch Metall, S. 53',
    title: 'Kupferspule wird warm',
    gen: erst({ R: 120, t: 65 }, () => ({ R: pick([40, 60, 90, 180, 250]), t: pick([45, 50, 70, 80]) })),
    draw: (p) => B.spuleWarm({ R20: `R_20 = ${p.R} Ω`, t: `${p.t} °C`, Rt: 'R_t = ?' }),
    text: (p) => `Eine Kupferspule hat bei 20 °C den Widerstand R_20 = ${p.R} Ω. Im Betrieb wird sie ${p.t} °C warm. Für Kupfer ist α = 0,0039 1/K. Berechne a) die Widerstandsänderung ΔR und b) den Widerstand R_t bei ${p.t} °C.`,
    asks: (p) => { const d = 0.0039 * p.R * (p.t - 20); return [{ k: 'a) ΔR', unit: 'Ω', v: d }, { k: 'b) R_t', unit: 'Ω', v: p.R + d, d: 1, tol: 0.005 }]; },
    fehler: (p) => [
      { ask: 0, v: 0.0039 * p.R * p.t, msg: 'Nimm die Temperaturdifferenz: Δt = t − 20 °C.' },
      { ask: 1, v: 0.0039 * p.R * (p.t - 20), msg: 'Das ist nur die Änderung ΔR. Zähle R_20 dazu.' },
      { ask: 1, v: p.R * (1 - 0.0039 * (p.t - 20)), msg: 'Bei Kupfer nimmt der Widerstand beim Erwärmen zu.' },
    ],
    tipps: () => ['Zuerst die Temperaturdifferenz Δt = t − 20 °C. Sie hat die Einheit K.', 'ΔR = α · R_20 · Δt', 'R_t = R_20 + ΔR'],
    loesung: (p) => {
      const D = p.t - 20, d = 0.0039 * p.R * D;
      return [
        `${eq(`Δt = ${p.t} °C − 20 °C = ${D} K`)}`,
        `a) ${eq(`ΔR = α · R_20 · Δt = 0,0039 1/K · ${p.R} Ω · ${D} K = ${fmt(d)} Ω`)}`,
        `b) ${eq(`R_t = R_20 + ΔR = ${p.R} Ω + ${fmt(d)} Ω = ${fmt(p.R + d, 1)} Ω`)}`,
        `In einem Schritt: ${eq(`R_t = R_20 · (1 + α · Δt) = ${p.R} Ω · (1 + 0,0039 1/K · ${D} K) = ${fmt(p.R + d, 1)} Ω`)}`,
      ];
    },
  }),

  task({
    id: 'g31', karte: 'temp', stufe: 2, familie: 'umgekehrt', src: RB + '138, Aufgabe 3',
    title: 'Wie warm ist die Motorwicklung?',
    gen: erst({ R: 25, pr: 20 }, () => ({ R: pick([8, 16, 40, 50]), pr: pick([10, 15, 25, 30]) })),
    draw: (p) => B.spuleWarm({ R20: `R_20 = ${p.R} Ω`, t: 't = ?', Rt: `R_t = ${fmt(p.R * (1 + p.pr / 100))} Ω` }),
    text: (p) => `In eine Motorwicklung passt kein Thermometer. Darum misst du ihren Widerstand. Kalt (20 °C): R_20 = ${p.R} Ω. Nach dem Betrieb: R_t = ${fmt(p.R * (1 + p.pr / 100))} Ω. Für Kupfer ist α = 0,0039 1/K. Berechne a) die Temperaturdifferenz Δt und b) die Temperatur t der Wicklung.`,
    asks: (p) => { const D = p.pr / 100 / 0.0039; return [{ k: 'a) Δt', unit: 'K', v: D }, { k: 'b) t', unit: '°C', v: 20 + D }]; },
    fehler: (p) => [
      { ask: 0, v: (p.R * p.pr) / 100 / 0.0039, msg: 'Teile noch durch R_20: Δt = ΔR : (α · R_20).' },
      { ask: 1, v: p.pr / 100 / 0.0039, msg: 'Das ist die Differenz Δt. Die Wicklung war am Anfang schon 20 °C warm.' },
    ],
    tipps: () => ['Zuerst ΔR = R_t − R_20.', 'ΔR = α · R_20 · Δt nach Δt umstellen.', 'Δt = ΔR : (α · R_20) und t = 20 °C + Δt'],
    loesung: (p) => {
      const d = (p.R * p.pr) / 100, D = p.pr / 100 / 0.0039;
      return [
        `${eq(`ΔR = R_t − R_20 = ${fmt(p.R + d)} Ω − ${p.R} Ω = ${fmt(d)} Ω`)}`,
        `a) ${eq(`Δt = ΔR : (α · R_20) = ${fmt(d)} Ω : (0,0039 1/K · ${p.R} Ω) = ${fmt(D)} K`)}`,
        `b) ${eq(`t = 20 °C + ${fmt(D)} K = ${fmt(20 + D)} °C`)}`,
      ];
    },
  }),

  task({
    id: 'g32', karte: 'temp', stufe: 3, familie: 'umgekehrt', src: RB + '138, Aufgabe 2',
    title: 'Unbekannter Draht: Welcher Werkstoff ist es?',
    gen: erst({ w: 3, R: 50, t: 70 }, () => ({ w: pick([0, 1, 2, 3]), R: pick([50, 80, 100]), t: pick([60, 70, 80]) })),
    draw: () => B.tabelle(['Werkstoff', 'α in 1/K'], ALPHA.map(([n, a]) => [n, vier(a)])),
    text: (p) => { const a = ALPHA[p.w][1]; return `Ein Messdraht hat bei 20 °C den Widerstand R_20 = ${p.R} Ω und bei ${p.t} °C den Widerstand R_t = ${fmt(p.R * (1 + a * (p.t - 20)), 2)} Ω. a) Wie gross ist sein Temperaturkoeffizient α? b) Aus welchem Werkstoff der Tabelle ist er?`; },
    asks: (p) => [
      { k: 'a) α', unit: '1/K', v: ALPHA[p.w][1], d: 4, tol: 0.01 },
      { kind: 'choice', k: 'b) Werkstoff', opts: ALPHA.map((x) => x[0]), a: p.w, why: ALPHA.map(([n, a], i) => (i === p.w ? undefined : `${n} hat α = ${vier(a)} 1/K. Vergleiche mit deinem Resultat.`)) },
    ],
    fehler: (p) => {
      const a = ALPHA[p.w][1], D = p.t - 20;
      return [
        { ask: 0, v: (a * D) / p.t, msg: 'Nimm die Temperaturdifferenz Δt = t − 20 °C, nicht t.' },
        { ask: 0, v: a * p.R, msg: 'Teile noch durch R_20.' },
      ];
    },
    tipps: () => ['ΔR = R_t − R_20 und Δt = t − 20 °C', 'ΔR = α · R_20 · Δt nach α umstellen.', 'α = ΔR : (R_20 · Δt)'],
    loesung: (p) => {
      const [n, a] = ALPHA[p.w], D = p.t - 20, d = a * p.R * D;
      return [
        `${eq(`ΔR = R_t − R_20 = ${fmt(p.R + d, 2)} Ω − ${p.R} Ω = ${fmt(d, 2)} Ω`)}`,
        `a) ${eq(`α = ΔR : (R_20 · Δt) = ${fmt(d, 2)} Ω : (${p.R} Ω · ${D} K) = ${vier(a)} 1/K`)}`,
        `b) Das passt zu ${n}. Die Werte liegen nahe beieinander. Darum muss man sehr genau messen.`,
      ];
    },
  }),

  task({
    id: 'g33', karte: 'temp', stufe: 1, familie: 'bild', src: RB + '138, Aufgaben 4 und 5',
    title: 'Kaltleiter und Heissleiter',
    gen: () => ({ o: ord(2, 3) }),
    draw: () => B.kennlinien(),
    text: () => 'Das Bild zeigt den Widerstand von zwei temperaturabhängigen Bauteilen. a) Was sind A und B? b) In einer Motorwicklung sitzt ein Kaltleiter als Schutz. Was passiert, wenn die Wicklung zu heiss wird?',
    asks: (p) => [
      W('a) Bauteile', p.o[0], 'A ist ein Heissleiter (NTC), B ist ein Kaltleiter (PTC)', [
        ['A ist ein Kaltleiter (PTC), B ist ein Heissleiter (NTC)', 'Vertauscht. Der Name sagt, wann das Bauteil gut leitet: Ein Heissleiter leitet heiss gut, sein Widerstand sinkt.'],
      ]),
      W('b) Motorschutz', p.o[1], 'Sein Widerstand steigt stark, der Schutz schaltet ab', [
        ['Sein Widerstand sinkt stark, der Schutz schaltet ab', 'Das wäre ein Heissleiter. Beim Kaltleiter steigt der Widerstand.'],
        ['Sein Widerstand bleibt gleich, die Sicherung löst aus', 'Dann wäre das Bauteil als Fühler nutzlos. Beim Kaltleiter steigt der Widerstand ab einer bestimmten Temperatur steil.'],
      ]),
    ],
    tipps: () => ['Der Name sagt, in welchem Zustand das Bauteil gut leitet.', 'P wie positiv: Widerstand steigt. N wie negativ: Widerstand sinkt.', 'Gut leiten = kleiner Widerstand.'],
    loesung: () => [
      'a) Bei A sinkt der Widerstand mit der Temperatur: Heissleiter, NTC (Negative Temperature Coefficient). Bei B steigt er: Kaltleiter, PTC (Positive Temperature Coefficient).',
      'b) Ab einer bestimmten Temperatur steigt der Widerstand des Kaltleiters steil an. Das Auslösegerät erkennt das und schaltet den Motor ab.',
    ],
  }),

  task({
    id: 'g34', karte: 'temp', stufe: 2, familie: 'waswaere', src: 'Kreativ · Was wäre wenn, Werte aus Tabellenbuch Metall, S. 53',
    title: 'Drei Werkstoffe werden 50 K wärmer',
    gen: () => ({ o: ord(3, 3) }),
    draw: () => B.tabelle(['Werkstoff', 'α in 1/K'], [['Kupfer', '0,0039'], ['Grafit', '−0,0013'], ['Konstantan', '±0,00001']]),
    text: () => 'Drei Widerstände haben bei 20 °C je genau 100 Ω. Alle werden auf 70 °C erwärmt. a) Wie gross ist der Widerstand aus Grafit? b) Was passiert bei Konstantan? c) Du baust einen genauen Messwiderstand. Welchen Werkstoff nimmst du?',
    asks: (p) => [
      { k: 'a) R_t Grafit', unit: 'Ω', v: 100 * (1 - 0.0013 * 50), d: 1 },
      W('b) Konstantan', p.o[0], 'Er bleibt praktisch bei 100 Ω.', [
        ['Er steigt auf etwa 120 Ω.', 'Das wäre Kupfer: 100 Ω · 0,0039 1/K · 50 K = 19,5 Ω mehr.'],
        ['Er sinkt auf etwa 50 Ω.', 'Der Koeffizient ist fast null. Es ändert sich höchstens um 0,05 Ω.'],
      ]),
      W('c) Messwiderstand', p.o[1], 'Konstantan', [
        ['Kupfer', 'Kupfer ändert sich bei 50 K schon um fast 20 %. Für genaue Messungen ist das zu viel.'],
        ['Grafit', 'Grafit ändert sich bei 50 K um 6,5 %. Das stört beim genauen Messen.'],
      ]),
    ],
    fehler: () => [
      { ask: 0, v: 106.5, msg: 'Achte auf das Minus: Bei Grafit wird der Widerstand beim Erwärmen kleiner.' },
      { ask: 0, v: 100 * (1 - 0.0013 * 70), msg: 'Nimm die Temperaturdifferenz: 70 °C − 20 °C = 50 K.' },
    ],
    tipps: () => ['Das Vorzeichen von α sagt, ob R steigt oder sinkt.', 'ΔR = α · R_20 · Δt mit Δt = 50 K, dann R_t = R_20 + ΔR', 'Fast null bedeutet: fast keine Änderung.'],
    loesung: () => [
      `a) ${eq('ΔR = α · R_20 · Δt = −0,0013 1/K · 100 Ω · 50 K = −6,5 Ω')}`,
      `${eq('R_t = R_20 + ΔR = 100 Ω − 6,5 Ω = 93,5 Ω')}`,
      'b) Bei Konstantan ändert sich der Widerstand höchstens um 0,05 Ω. Er bleibt konstant, daher der Name.',
      'c) Konstantan. Die Temperatur verfälscht die Messung kaum. Kupfer hätte schon 119,5 Ω.',
    ],
  }),
]);
