// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel Druck und Hydraulik.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

export const FORMELN: Record<string, string[]> = {
  dr1: ['p = F : A'],
  dr2: ['1 bar = 10⁵ Pa = 10 N/cm²', '1 N/mm² = 10 bar'],
  dr3: ['p_e = p_abs − p_amb'],
  dr4: ['A = π · d² : 4', 'p = F : A'],
  dr5: ['p_abs = p_amb + p_e', 'F = p · A', 'm = F_G : g'],
  dr6: ['p_e = g · ρ · h'],
  dr7: ['F_A = g · ρ · V', 'F_S = F_G − F_A'],
  dr10: ['F = p_e · A · η', 'A_1 = π · D² : 4', 'A_2 = π · (D² − d²) : 4'],
  dr11: ['A = π · (D² − d²) : 4', 'p_e = F : (A · η)'],
  dr12: ['A = F : (p_e · η)', 'D = √(4 · A : π)'],
  dr13: ['F = F_1 − F_2', 'F = p_e · π · d² : 4'],
  dr14: ['F_1 : A_1 = F_2 : A_2', 'A_1 · s_1 = A_2 · s_2'],
  dr15: ['F_2 = F_1 · d_2² : d_1²', 'n = (A_2 · s_2) : (A_1 · s_1)'],
  dr16: ['F_H · l_1 = F_1 · l_2', 'p_e = F_1 : A_1', 'F_2 = p_e · A_2'],
  dr17: ['p_e2 = p_e1 · A_1 : A_2 · η'],
  dr19: ['Q = A · v', 'd = √(4 · A : π)'],
  dr20: ['Q = A · v', 'A_1 · v_1 = A_2 · v_2'],
  dr21: ['v = Q : A', 't = s : v'],
  dr23: ['Q = n · V', 'P_2 = Q · p_e : 600', 'P_1 = P_2 : η'],
  dr24: ['Q = A · v', 'p_e = F : (A · η)', 'P = Q · p_e : 600'],
  dr25: ['P_2 = P_1 · η', 'p_e = 600 · P_2 : Q'],
  dr26: ['p_abs1 · V_1 = p_abs2 · V_2'],
  dr27: ['p_abs1 : T_1 = p_abs2 : T_2', 'T = t + 273'],
  dr28: ['Q = A · s · n · (p_e + p_amb) : p_amb'],
  dr29: ['F · l_1 = F_K · l_2', 'p_e = F_K : A_K', 'F_B = p_e · A_B'],
  dr30: ['F_K = p_e · A', 'F = F_K · l_2 : l_1'],
  dr31: ['F · l_1 = F_2 · l_2', 'p_2 = F_2 : A_2', 'p_1 = p_2 · A_D : A_1'],
  dr32: ['V_1 : T_1 = V_2 : T_2', 'T = t + 273'],
  dr33: ['p_abs1 : T_1 = p_abs2 : T_2', 'T_2 = T_1 · p_abs2 : p_abs1'],
  dr34: ['p_1 · V_1 : T_1 = p_2 · V_2 : T_2', 'V_2 = V_1 · p_1 : p_2 · T_2 : T_1'],
  dr35: ['p_e = g · ρ · h', 'p_abs = p_e + p_amb', 'V_2 = V_1 · p_abs1 : p_abs2 · T_2 : T_1'],
  dr36: ['p_abs1 · V_1 : T_1 = p_abs2 · V_2 : T_2', 'p_abs = p_e + p_amb', 'T = t + 273'],
  dr41: ['p_e = g · ρ_1 · h_1 + g · ρ_2 · h_2', 'p_abs = p_e + p_amb', 'F = p_e · A'],
  dr42: ['F_A = F_1 − F_2', 'V = F_A : (g · ρ)', 'V_H = V − m : ρ_M'],
  dr43: ['F_A = F_G', 'V = m : ρ', 'h = V : (l · b)'],
  dr44: ['F_A = F_G', 'm = ρ · l · b · h'],
  dr45: ['p_e = g · ρ · h', 'h = p_e : (g · ρ)', 'F = p_e · A'],
  dr46: ['p_e = p_abs − p_amb', 'h = p_e : (g · ρ)', 'p_abs1 · V_1 = p_abs2 · V_2'],
  dr47: ['ṁ = ρ · Q', 't = V : Q'],
  dr48: ['Q = A_1 · v_1', 'v_2 = Q : A_2', 't = h : v_2'],
  dr49: ['p_abs = p_amb + p_e', 'p_abs1 · l_1 = p_abs2 · l_2'],
  dr50: ['V_1 : T_1 = V_2 : T_2', 'T = t + 273'],
  dr51: ['A_1 · s_1 = A_2 · s_2'],
};

const TB = 'Tabellenbuch Metall, S. ', RB = 'Rechenbuch Metall, S. ';
const w = (id: string, quelle: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `dr-${id}`, thema: 'Druck und Hydraulik', art, titel, text, kapitel: 'druck', quelle, datum: '2026-12-10', ...o,
});

export const WISSEN: Wissen[] = [
  w('einheiten', RB + '95', 'formel', 'Druck und Druckeinheiten', 'F in N, A in cm² gibt N/cm². <b>1 bar = 10 N/cm² = 0,1 N/mm² = 100 000 Pa.</b> 1 Pa = 1 N/m². 1 mbar = 100 Pa = 1 hPa. In Formeln mit mm rechnet man den Druck zuerst in N/mm² um: bar durch 10.', { formel: 'p = F : A', bild: 'dr-stempel' }),
  w('druckarten', TB + '39', 'bild', 'Absoluter Druck, Luftdruck, Überdruck', 'p_abs zählt ab dem Vakuum. p_amb ist der Luftdruck, normal 1,013 bar, gerechnet wird mit 1 bar. p_e ist der Unterschied. Über dem Luftdruck ist p_e positiv, darunter negativ (Unterdruck). Manometer zeigen p_e.', { formel: 'p_e = p_abs − p_amb', bild: 'dr-skala' }),
  w('schweredruck', TB + '39', 'formel', 'Schweredruck', 'So drückt eine Flüssigkeit durch ihr eigenes Gewicht. ρ in kg/m³ und h in m geben Pa. Nur Tiefe und Dichte zählen, nicht die Form des Behälters. 10 m Wasser geben rund 1 bar.', { formel: 'p_e = g · ρ · h', bild: 'dr-tank' }),
  w('auftrieb', TB + '39', 'formel', 'Auftriebskraft', 'V ist das Volumen, das eintaucht. ρ ist die Dichte der <b>Flüssigkeit</b>, nicht die des Körpers. Der Auftrieb ist so gross wie das Gewicht der verdrängten Flüssigkeit und wirkt nach oben.', { formel: 'F_A = g · ρ · V', bild: 'dr-auftrieb' }),
  w('kolbenkraft', RB + '96', 'formel', 'Wirksame Kolbenkraft', 'η berücksichtigt die Reibung am Kolben und an der Stange. Ausfahren: A = π · D² : 4. Einfahren: Die Stange deckt Fläche ab, also Kreisring A = π · (D² − d²) : 4. Darum ist die Kraft beim Einfahren kleiner.', { formel: 'F = p_e · A · η', bild: 'dr-zylinder' }),
  w('presse', TB + '39', 'formel', 'Hydraulische Presse', 'Der Druck ist unter beiden Kolben gleich. Grosse Fläche heisst grosse Kraft, aber kleiner Weg. Die Arbeit ist an beiden Kolben gleich (ohne Reibung).', { formel: 'F_1 : F_2 = A_1 : A_2 = s_2 : s_1 ; F_1 · s_1 = F_2 · s_2', bild: 'dr-presse' }),
  w('uebersetzer', TB + '40', 'formel', 'Druckübersetzer', 'Ein grosser Kolben (meist Druckluft) schiebt einen kleinen Kolben ins Öl. Die Kraft ist gleich, die Fläche kleiner, also steigt der Druck. So bekommt man aus dem Druckluftnetz hohen Öldruck.', { formel: 'p_e2 = p_e1 · A_1 : A_2 · η', bild: 'dr-uebersetzer' }),
  w('kontinuitaet', TB + '40', 'formel', 'Volumenstrom und Kontinuitätsgleichung', 'Durch jeden Querschnitt einer Leitung fliesst pro Zeit gleich viel: Q_1 = Q_2. Wird das Rohr enger, fliesst das Öl schneller. Halber Durchmesser heisst vierfache Geschwindigkeit.', { formel: 'Q = A · v ; A_1 · v_1 = A_2 · v_2', bild: 'dr-rohr' }),
  w('kolbengeschw', RB + '103', 'merksatz', 'Kolbengeschwindigkeit', 'v = Q : A mit A in dm² und Q in l/min gibt dm/min, durch 10 gibt m/min. Im Rücklauf füllt das Öl nur den Ring: Der Kolben fährt schneller, aber mit weniger Kraft.', { formel: 'v = Q : A' }),
  w('leistung', RB + '103 und 105', 'formel', 'Leistung von Pumpe und Zylinder', 'Zahlenwertgleichung: Q in l/min, p_e in bar, P in kW. Volumenstrom der Pumpe: Q = n · V (V = Fördervolumen pro Umdrehung). Zugeführt wird mehr als abgegeben: P_1 = P_2 : η. Am Zylinder gilt auch P = F · v.', { formel: 'P = Q · p_e : 600', bild: 'dr-aggregat' }),
  w('gas', TB + '40', 'formel', 'Allgemeine Gasgleichung', 'Immer mit <b>absolutem Druck</b> und <b>absoluter Temperatur</b> in K (T = t + 273). Gleiche Temperatur: p_abs1 · V_1 = p_abs2 · V_2. Gleiches Volumen: p_abs1 : T_1 = p_abs2 : T_2. Gleicher Druck: V_1 : T_1 = V_2 : T_2.', { formel: 'p_abs1 · V_1 : T_1 = p_abs2 · V_2 : T_2', bild: 'dr-gas' }),
  w('luftverbrauch', RB + '99', 'formel', 'Luftverbrauch von Druckluftzylindern', 'Gezählt wird die angesaugte, unverdichtete Luft. Darum kommt der Faktor (p_e + p_amb) : p_amb dazu. Ein doppelt wirkender Zylinder braucht rund doppelt so viel.', { formel: 'Q = A · s · n · (p_e + p_amb) : p_amb' }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'dr-stempel': () => B.stempel({ A: 'A' }),
  'dr-skala': () => B.skala({ pabs: 3.2, tabs: 'p_abs = 3,2 bar', te: 'p_e = 2,2 bar' }),
  'dr-tank': () => B.tank(),
  'dr-auftrieb': () => B.auftrieb({ rho: 2.7, FG: 'F_G', FA: 'F_A', FS: 'F_S' }),
  'dr-zylinder': () => B.zylinder({ D: 80, d: 45, masse: ['⌀D', '⌀d'], tl: 'p_e', aus: ['F_1', 80 ** 2], zurueck: ['F_2', 80 ** 2 - 45 ** 2] }),
  'dr-presse': () => B.presse({ A1: 1, A2: 5 }),
  'dr-uebersetzer': () => B.uebersetzer({ d1: 160, d2: 50, p1: 'p_e1', p2: 'p_e2', m1: '⌀d_1', m2: '⌀d_2' }),
  'dr-rohr': () => B.rohr({ d1: 50, d2: 30, m1: 'd_1', m2: 'd_2', v1: 'v_1', v2: 'v_2' }),
  'dr-aggregat': () => B.aggregat({ mot: 'n', P1: 'P_1', nP: 'η', P2: 'P_2' }),
  'dr-gas': () => B.verdichten({ V1: 12, V2: 4, a: ['V_1', 'p_abs1'], b: ['V_2', 'p_abs2'] }),
};
