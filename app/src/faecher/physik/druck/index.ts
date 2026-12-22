// Kapitel «Druck und Hydraulik» nach Tabellenbuch Metall S. 39–40 und Rechenbuch Metall S. 95–106.
import type { Begriff, Kapitel } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_N9 } from './kette-gas';
import { AUFGABEN_S6 } from './flasche-schwimmer';
import { AUFGABEN_S6_SCHWER } from './schwer-auftrieb';
import { AUFGABEN_FUELLEN } from './fuellen-schwimmen';
import * as B from './bilder';

const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const druckHydraulik: Kapitel = {
  id: 'druck',
  title: 'Druck und Hydraulik',
  kurz: 'Druckeinheiten, Überdruck, Schweredruck, Auftrieb, Kolbenkraft, hydraulische Presse, Druckübersetzer, Bremsanlage, Volumenstrom, Leistung, Gasgleichung',
  formeln: [
    { name: 'Druck', f: eq(`${v('p')} = ${f('F')} : A`), g: '1 bar = 10 N/cm² = 0,1 N/mm² = 10⁵ Pa. 1 Pa = 1 N/m²' },
    { name: 'Überdruck', f: eq(`${v('p_e')} = ${v('p_abs')} − ${v('p_amb')}`), g: 'p_abs = absoluter Druck, p_amb = Luftdruck, rund 1 bar. p_e negativ = Unterdruck' },
    { name: 'Schweredruck', f: eq(`${v('p_e')} = g · ρ · ${l('h')}`), g: 'ρ in kg/m³, h = Flüssigkeitstiefe in m, g = 9,81 m/s². Ergebnis in Pa' },
    { name: 'Auftriebskraft', f: eq(`${f('F_A')} = g · ρ · V`), g: 'ρ = Dichte der Flüssigkeit, V = Eintauchvolumen. Schwimmt der Körper, ist F_A = F_G, also V = m : ρ' },
    { name: 'Wirksame Kolbenkraft', f: eq(`${f('F')} = ${v('p_e')} · A · η`), g: 'Ausfahren: A = π · D² : 4. Einfahren: A = π · (D² − d²) : 4. p_e in N/mm², A in mm²' },
    { name: 'Hydraulische Presse: Kräfte', f: eq(`${f('F_1')} : ${f('F_2')} = A_1 : A_2`), g: 'gleicher Druck p_e unter beiden Kolben. Mit Durchmessern: d_1² : d_2². Übersetzungsverhältnis i = F_1 : F_2 = A_1 : A_2 = s_2 : s_1' },
    { name: 'Hydraulische Presse: Wege', f: eq(`A_1 · ${l('s_1')} = A_2 · ${l('s_2')}`), g: 'gleiches Ölvolumen. Arbeit: F_1 · s_1 = F_2 · s_2' },
    { name: 'Druckübersetzer', f: eq(`${v('p_e2')} = ${v('p_e1')} · A_1 : A_2 · η`), g: 'A_1 = grosse Kolbenfläche (Luft), A_2 = kleine Kolbenfläche (Öl)' },
    { name: 'Kette Pedal bis Radzylinder', f: eq(`${f('F')} · ${l('l_1')} = ${f('F_K')} · ${l('l_2')}`) + ' &nbsp;·&nbsp; ' + eq(`${v('p_e')} = ${f('F_K')} : A_K`) + ' &nbsp;·&nbsp; ' + eq(`${f('F_B')} = ${v('p_e')} · A_B`), g: 'Hebel, dann Hauptzylinder, dann Radzylinder. Der Druck ist im ganzen Öl gleich. Rückwärts: F = F_K · l_2 : l_1' },
    { name: 'Volumenstrom', f: eq(`${v('Q')} = A · ${v('v')}`), g: '1 l/min = 1 dm³/min. Pumpe: Q = n · V' },
    { name: 'Kontinuitätsgleichung', f: eq(`A_1 · ${v('v_1')} = A_2 · ${v('v_2')}`), g: 'Q_1 = Q_2: enges Rohr, grosse Geschwindigkeit' },
    { name: 'Massenstrom', f: eq(`ṁ = ρ · ${v('Q')}`), g: 'ṁ in kg/h, ρ in kg/dm³, Q in l/h (1 l = 1 dm³)' },
    { name: 'Hydraulische Leistung', f: eq(`${v('P')} = ${v('Q')} · ${v('p_e')} : 600`), g: 'P in kW, Q in l/min, p_e in bar. Zugeführt: P_1 = P_2 : η' },
    { name: 'Allgemeine Gasgleichung', f: eq(`${v('p_abs1')} · V_1 : T_1 = ${v('p_abs2')} · V_2 : T_2`), g: 'immer absoluter Druck und T in K, T = t + 273' },
    { name: 'Sonderfälle der Gasgleichung', f: eq(`${v('p_abs1')} · V_1 = ${v('p_abs2')} · V_2`) + ' &nbsp;·&nbsp; ' + eq('V_1 : T_1 = V_2 : T_2') + ' &nbsp;·&nbsp; ' + eq(`${v('p_abs1')} : T_1 = ${v('p_abs2')} : T_2`), g: 'gleiche Temperatur (isotherm), gleicher Druck (isobar), gleiches Volumen (isochor). Immer p_abs = p_e + p_amb und T = t + 273' },
    { name: 'Luftverbrauch', f: eq(`${v('Q')} = A · ${l('s')} · n · (${v('p_e')} + ${v('p_amb')}) : ${v('p_amb')}`), g: 'einfach wirkender Zylinder, n = Hubzahl. Doppelt wirkend: rund das Doppelte' },
  ],
  karten: [
    { id: 'druck', title: 'Druck und Druckarten', ziel: 'Du rechnest p = F : A, wechselst zwischen bar, Pa und N/mm² und unterscheidest absoluten Druck und Überdruck.' },
    { id: 'schwere', title: 'Schweredruck und Auftrieb', ziel: 'Du rechnest den Druck in einer Flüssigkeit aus der Tiefe und die Auftriebskraft aus dem Eintauchvolumen.', hilfreich: ['druck'] },
    { id: 'kolben', title: 'Kolbenkraft am Zylinder', ziel: 'Du rechnest die Kraft beim Ausfahren und Einfahren mit Ringfläche und Wirkungsgrad und wählst einen Zylinder aus.', hilfreich: ['druck'] },
    { id: 'presse', title: 'Presse und Druckübersetzer', ziel: 'Du rechnest Kräfte, Wege und Drücke an zwei Kolben aus dem Flächenverhältnis.', hilfreich: ['kolben'] },
    { id: 'bremse', title: 'Bremse und Kupplung als Kette', ziel: 'Du folgst der Kraft vom Pedal über Hebel, Hauptzylinder und Öl bis zum Kolben am Rad, vorwärts und rückwärts.', hilfreich: ['presse'] },
    { id: 'strom', title: 'Volumenstrom', ziel: 'Du rechnest Geschwindigkeiten in Rohren und am Kolben mit Q = A · v.', hilfreich: ['kolben'] },
    { id: 'leistung', title: 'Leistung der Hydraulik', ziel: 'Du rechnest die Leistung von Pumpe und Zylinder aus Volumenstrom und Druck.', hilfreich: ['strom'] },
    { id: 'gas', title: 'Gase und Druckluft', ziel: 'Du rechnest Druck, Volumen und Temperatur von Gasen und den Luftverbrauch eines Zylinders.', hilfreich: ['druck'] },
  ],
  erkl: {
    lesen: [
      'Du siehst die Teile aufgeschnitten. Schräge Schraffur heisst geschnittenes Metall, schwarze Punkte sind Dichtringe.',
      'Gelb ist Öl, hellblau ist Luft oder Wasser. <b>Kräftig</b> gefärbt heisst unter Druck, blass heisst drucklos.',
      '<span class="cF">Magenta</span> sind Kräfte, <span class="cV">orange</span> sind Druck, Strömung und Geschwindigkeit, <span class="cL">blau</span> sind Masse.',
      'Durchmesser und Wege stehen im richtigen Verhältnis zueinander.',
    ],
    alltag: 'Beim Auto trittst du mit dem Fuss auf einen kleinen Kolben. Das Öl drückt an jedem Rad auf grössere Kolben. Aus wenig Kraft wird viel Kraft. Dafür bewegt sich der Bremsklotz nur ganz wenig.',
    falle: 'bar direkt mit mm² verrechnen. Zuerst umrechnen: 10 bar = 1 N/mm². Und immer mit Flächen rechnen, nie mit Durchmessern.',
    test: 'Drei Fragen vor jeder Rechnung: Welche Fläche wirkt (Kreis oder Ring)? Passen die Einheiten? Macht der Wirkungsgrad das Resultat grösser oder kleiner? Bei Gasen: absoluter Druck und Kelvin.',
  },
  begriffe: [
    q('Wie heisst der Druck, den man ab dem luftleeren Raum zählt?', 'Absoluter Druck', 'Formelzeichen p_abs. Er ist nie negativ.', { merk: 'Absolut = ab null.', falle: 'Im Gasgesetz braucht es immer diesen Druck, nicht die Anzeige am Manometer.', bild: () => B.skala({ pabs: 3.2, tabs: 'p_abs = 3,2 bar', te: 'p_e = 2,2 bar' }) }),
    q('Wie heisst der Unterschied zwischen dem Druck im Behälter und dem Luftdruck?', 'Überdruck', 'Formelzeichen p_e. Ihn zeigt das Manometer an.', { merk: 'p_e = p_abs − p_amb.', bsp: 'Autoreifen: 2,2 bar am Manometer sind 3,2 bar absolut.' }),
    q('Wie nennt man es, wenn p_e negativ ist?', 'Unterdruck', 'Der absolute Druck liegt dann unter dem Luftdruck.', { bsp: 'Saugrohr am Motor, Vakuumsauger.', bild: () => B.skala({ pabs: 0.4, tabs: 'p_abs = 0,4 bar', te: 'p_e = −0,6 bar' }) }),
    q('Welcher Druck entsteht in einer Flüssigkeit nur durch ihr eigenes Gewicht?', 'Schweredruck', 'Er wächst mit der Tiefe und mit der Dichte. Die Form des Behälters ist egal.', { merk: '10 m Wasser: rund 1 bar.', bild: () => B.tank() }),
    q('Welche Kraft macht einen Körper im Wasser scheinbar leichter?', 'Auftriebskraft', 'Sie ist so gross wie das Gewicht der verdrängten Flüssigkeit und wirkt nach oben.', { falle: 'Man rechnet mit der Dichte der Flüssigkeit, nicht mit der des Körpers.', bild: () => B.auftrieb({ rho: 2.7, FG: 'F_G', FA: 'F_A', FS: 'F_S' }) }),
    q('Auf welche Fläche drückt das Öl beim Einfahren eines doppelt wirkenden Zylinders?', 'Ringfläche', 'A = π · (D² − d²) : 4. Die Kolbenstange deckt den Rest ab.', { merk: 'Weniger Fläche: weniger Kraft, aber mehr Geschwindigkeit.', falle: '(D − d)² rechnen. Richtig ist D² − d².', bild: () => B.zylinder({ D: 80, d: 45, ein: 'stange', masse: ['⌀D', '⌀d'] }) }),
    q('Welche Maschine macht mit zwei verschieden grossen Kolben und Öl aus einer kleinen Kraft eine grosse?', 'Hydraulische Presse', 'Der Druck ist unter beiden Kolben gleich. Die Kräfte verhalten sich wie die Flächen.', { merk: 'Mehr Kraft, dafür weniger Weg.', bsp: 'Wagenheber, Werkstattpresse, Bremse am Auto.', bild: () => B.presse({ A1: 1, A2: 5, s1: 's_1', s2: 's_2' }) }),
    q('Welches Gerät macht aus 6 bar Druckluft einen hohen Öldruck?', 'Druckübersetzer', 'Ein grosser Luftkolben schiebt einen kleinen Kolben ins Öl. Gleiche Kraft, kleinere Fläche, mehr Druck.', { falle: 'Nicht mit der Presse verwechseln: Dort ist der Druck gleich, hier die Kraft.', bild: () => B.uebersetzer({ d1: 160, d2: 50, p1: 'p_e1', p2: 'p_e2', m1: '⌀d_1', m2: '⌀d_2' }) }),
    q('Wie heisst die Ölmenge, die pro Minute durch eine Leitung fliesst?', 'Volumenstrom', 'Formelzeichen Q, meist in l/min. Q = A · v.', { merk: 'Q bestimmt die Geschwindigkeit, der Druck bestimmt die Kraft.' }),
    q('Welche Gleichung sagt, dass durch jeden Querschnitt einer Leitung gleich viel fliesst?', 'Kontinuitätsgleichung', 'A_1 · v_1 = A_2 · v_2. Im engen Rohr fliesst es schneller.', { merk: 'Halber Durchmesser, vierfache Geschwindigkeit.', bild: () => B.rohr({ d1: 50, d2: 30, m1: 'd_1', m2: 'd_2', v1: 'v_1', v2: 'v_2' }) }),
    q('Wie viel Öl fördert eine Pumpe pro Umdrehung? Wie heisst diese Grösse?', 'Verdrängungsvolumen', 'Formelzeichen V, in cm³. Man sagt auch Fördervolumen. Mit der Drehzahl gibt es Q = n · V.', { bsp: 'Zahnradpumpe mit 16 cm³ bei 1450 1/min: 23,2 l/min.' }),
    q('Wie heisst der Zylinder am Bremspedal, der aus der Fusskraft den Öldruck macht?', 'Hauptzylinder', 'Ein kleiner Kolben drückt ins Öl. Der Druck geht durch die Leitungen zu den grösseren Kolben an den Rädern.', { merk: 'Kleiner Kolben am Pedal, grosse Kolben am Rad: aus wenig Kraft wird viel Kraft.', bild: () => B.bremse({ l1: 324, l2: 60, dK: 22, dB: 40, F: 'F', FK: 'F_K', FB: 'F_B', p: 'p_e' }) }),
    q('Wie nennt man eine Zustandsänderung eines Gases bei gleichem Druck?', 'Isobar', 'Volumen und Temperatur in K ändern sich im gleichen Verhältnis: V_1 : T_1 = V_2 : T_2.', { bsp: 'Kolben, der sich frei bewegen kann. Ein Ballon im Warmen.', falle: 'Mit °C rechnen. Bei 0 °C wäre das Volumen sonst null.' }),
    q('Wie nennt man eine Zustandsänderung eines Gases bei gleichem Volumen?', 'Isochor', 'Druck und Temperatur in K ändern sich im gleichen Verhältnis: p_abs1 : T_1 = p_abs2 : T_2.', { bsp: 'Gasflasche in der Sonne, Autoreifen auf langer Fahrt.' }),
    q('Wie nennt man eine Zustandsänderung eines Gases bei gleicher Temperatur?', 'Isotherm', 'Druck und Volumen ändern sich umgekehrt: p_abs1 · V_1 = p_abs2 · V_2 (Boyle-Mariotte).', { bsp: 'Luft langsam zusammendrücken, so dass sie nicht warm wird.' }),
    q('Welche Temperatur braucht man im Gasgesetz, und was zählt man zu °C dazu?', 'Absolute Temperatur', 'Formelzeichen T, in Kelvin. T = t + 273.', { falle: 'Mit °C rechnen. 20 °C ist nicht doppelt so warm wie 10 °C.' }),
  ],
  aufgaben: [...AUFGABEN, ...AUFGABEN_N9, ...AUFGABEN_S6, ...AUFGABEN_S6_SCHWER, ...AUFGABEN_FUELLEN],
};
