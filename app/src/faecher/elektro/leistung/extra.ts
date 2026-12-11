// Formeln ohne Zahlen, «Nachschlagen», Bild-Erklärung und Karteikarten zum Kapitel «Elektrische Leistung und Arbeit».
// Quellen: Tabellenbuch Metall S. 54–56, Rechenbuch Metall S. 143–151 und 293–295. Eigene Worte.
import type { Begriff, ErklTexte, Wissen } from '../../../core/types';
import * as B from './bilder';

export const FORMELN: Record<string, string[]> = {
  el1: ['P = U · I', 'R = U : I'],
  el2: ['I = P : U', 'R = U : I'],
  el3: ['I = U : R', 'P = I² · R', 'P = U² : R'],
  el4: ['U = √(P · R)', 'I = √(P : R)'],
  el5: ['P = U² : R'],
  el6: ['R = U² : P', 'A = π · d² : 4', 'l = R · A : ρ'],
  el7: ['I = U : (R_1 + R_2)', 'P_1 = I² · R_1', 'P = P_1 + P_2'],
  el8: ['P_1 = U² : R_1', 'P = P_1 + P_2', 'I = P : U'],
  el10: ['P = U² : R', 'R_Reihe = 2 · R', 'R_parallel = R : 2'],
  el11: ['U_4 = R_4 · I_4', 'I = I_3 + I_4', 'U = I · (R_1 + R_2) + U_4', 'P = U · I'],
  el12: ['W = P · t', 'K = W · K_p'],
  el13: ['t = W : P'],
  el14: ['W = P · t', 'K = W · K_p'],
  el15: ['P_1 = U · I · cos φ', 'W = P_1 · t', 'K = W · K_p'],
  el16: ['Q = c · m · Δt', 'W = Q : η', 't = W : P'],
  el17: ['W = P · t'],
  el18: ['T = 1 : f', 'ω = 2 · π · f'],
  el19: ['U_max = √2 · U_eff'],
  el20: ['f = 1 : T', 'U_eff = U_max : √2'],
  el21: ['u = U_max · sin(ω · t)', 'ω = 2 · π · f'],
  el22: ['P_1 = √3 · U · I · cos φ', 'η = P_2 : P_1', 'M = 9550 · P_2 : n'],
  el23: ['P_1 = P_2 : η', 'I = P_1 : (√3 · U · cos φ)'],
  el24: ['P = U · I · cos φ', 'cos φ = P : (U · I)'],
  el25: ['P_1 = √3 · U · I · cos φ', 'η = P_2 : P_1'],
  el26: ['P = √3 · U · I', 'I = P : (√3 · U)'],
  el28: ['P_3 = F · h : t', 'P_2 = P_3 : η_A', 'P_1 = P_2 : η_M', 'I = P_1 : (√3 · U · cos φ)'],
  el29: ['ü = U_1 : U_2 = N_1 : N_2', 'N_1 = ü · N_2'],
  el30: ['P_2 = U_2 · I_2', 'I_1 = U_2 · I_2 : U_1'],
  el32: ['P_1 = U · I', 'η = P_2 : P_1'],
  el33: ['P_2 = η · P_1', 'P_1 = P_2 : η', 'K = W · K_p'],
  el34: ['t_1 = sin⁻¹(u : U_max) : ω', 't_2 = T : 2 − t_1'],
  el35: ['I_max = i : sin(ω · t)', 'I_eff = I_max : √2', 't = sin⁻¹(i : I_max) : ω'],
  el36: ['P_3 = P_1 · η_M · η_G', 'U = P_3 : I'],
  el37: ['P = U · I', 'P = √3 · U · I'],
};

const w = (id: string, buch: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `el-${id}`, thema: 'Elektrische Leistung und Arbeit', art, titel, text, kapitel: 'eleistung', quelle: `${buch}, 10.12.2026`, datum: '2026-12-10', ...o,
});
const TB = 'Tabellenbuch Metall S. ', RB = 'Rechenbuch Metall S. ';

export const WISSEN: Wissen[] = [
  w('leistung', TB + '56, Rechenbuch Metall S. 143', 'formel', 'Elektrische Leistung', 'Gilt für Gleichstrom, und bei Wechselstrom für ohmsche Belastung (Wärmegeräte). Nimm die Formel mit den zwei Grössen, die du kennst. 1 W = 1 V · 1 A.', { formel: 'P = U · I = I² · R = U² : R' }),
  w('hyperbel', RB + '143', 'bild', 'Leistungshyperbel', 'Im U-I-Schaubild liegen alle Punkte mit der gleichen Leistung auf einer Hyperbel. Ein Widerstand darf nur links unterhalb betrieben werden. Der Schnittpunkt mit seiner Geraden zeigt die höchste Spannung und den höchsten Strom.', { formel: 'U = √(P · R), I = √(P : R)', bild: 'el-hyperbel' }),
  w('reihe-parallel', TB + '54 und 56', 'merksatz', 'Leistung in Reihe und parallel', 'Reihe: gleicher Strom, also hat der grössere Widerstand mehr Leistung. Parallel: gleiche Spannung, also hat der kleinere Widerstand mehr Leistung. Die Einzelleistungen addierst du in beiden Fällen.', { formel: 'P = P_1 + P_2 + …' }),
  w('arbeit', TB + '56, Rechenbuch Metall S. 150', 'formel', 'Elektrische Arbeit und Kosten', '1 W · s = 1 J. 1 W · h = 3600 J. 1 kW · h = 3,6 MJ = 3 600 000 W · s. Die Kosten K sind Arbeit mal Verbrauchspreis K_p. Beim Motor zählt die zugeführte Leistung P_1.', { formel: 'W = P · t, K = W · K_p', bild: 'el-arbeit' }),
  w('stromarten', TB + '55', 'begriff', 'Gleichstrom und Wechselstrom', 'DC (Zeichen –): Richtung und Stärke bleiben gleich. AC (Zeichen ~): Spannung und Strom ändern sich nach einer Sinuskurve und wechseln ständig die Richtung. Unser Netz hat 50 Hz, also T = 20 ms.', { formel: 'f = 1 : T, ω = 2 · π · f' }),
  w('effektiv', TB + '55', 'bild', 'Effektivwert und Maximalwert', 'Der Effektivwert einer Wechselspannung heizt einen Widerstand gleich stark wie eine ebenso grosse Gleichspannung. Messgeräte und Schilder nennen den Effektivwert. 230 V effektiv sind 325 V maximal.', { formel: 'U_max = √2 · U_eff, I_max = √2 · I_eff', bild: 'el-sinus' }),
  w('drehstrom', TB + '55', 'bild', 'Drehstrom', 'Drei Wechselspannungen, um je 120° versetzt: L1, L2, L3. Tabellenbuch: Phasen oder Phasenleiter, Fachkunde: Aussenleiter. Zwischen einer Phase und dem Neutralleiter (Tabellenbuch: Nullleiter) liegen 230 V, zwischen zwei Phasenleitern 400 V. Dazu kommt der Schutzleiter PE.', { bild: 'el-drehstrom' }),
  w('wirk', TB + '56, Rechenbuch Metall S. 148', 'formel', 'Wirkleistung von Motoren', 'Spulen verschieben Strom und Spannung zeitlich (Phasenverschiebung φ). Die Leistung wird kleiner, der Leistungsfaktor cos φ berücksichtigt das. Bei ohmscher Last ist cos φ = 1, bei Motoren liegt er etwa zwischen 0,5 und 1. Der Faktor √3 (Verkettungsfaktor) gehört nur zum Drehstrom, U ist dort die Spannung zwischen zwei Leitern (400 V).', { formel: 'Wechselstrom: P = U · I · cos φ. Drehstrom: P = √3 · U · I · cos φ', bild: 'el-motor' }),
  w('momentan', RB + '145 und 147', 'formel', 'Momentanwert', 'Der Wert der Spannung oder des Stroms in einem bestimmten Augenblick, kleine Buchstaben u und i. Rechner auf RAD stellen. Rückwärts: sin⁻¹ gibt den ersten Zeitpunkt t_1, der zweite in der gleichen Halbwelle ist T : 2 − t_1.', { formel: 'u = U_max · sin(ω · t), i = I_max · sin(ω · t)', bild: 'el-sinus' }),
  w('schild', RB + '143, 148 und 294', 'merksatz', 'Leistungsschild lesen', 'Beim Motor steht die <b>abgegebene</b> Leistung P_2 an der Welle auf dem Schild. Bei Wärmegeräten (Heizofen, Tauchsieder) ist es die <b>zugeführte</b> Leistung. Strom und cos φ gelten für den Nennbetrieb.', { formel: 'η = P_2 : P_1, P_2 = η · P_1' }),
  w('automat', RB + '294, Aufgabe 2', 'bild', 'Sicherungsautomat', '1 Bimetallstreifen: wird bei Überlast langsam warm, biegt sich und löst aus. 2 Elektromagnet: löst bei einem Kurzschluss sofort aus. 3 Schaltkontakt: unterbricht den Strom.', { bild: 'el-automat' }),
  w('trafo', TB + '56, Rechenbuch Metall S. 151', 'bild', 'Transformator', 'Zwei Spulen auf einem geschlossenen Eisenkern. Er funktioniert nur mit Wechselspannung. Spannungen verhalten sich wie die Windungszahlen, Ströme umgekehrt. Ohne Verluste ist die Leistung auf beiden Seiten gleich.', { formel: 'U_1 : U_2 = N_1 : N_2 = I_2 : I_1 = ü', bild: 'el-trafo' }),
];

const sinusBild = () => B.sinus({ max: 'U_max = 325 V', eff: 'U_eff = 230 V', T: 'T = 20 ms' });
const motorBild = () => B.motor({ phasen: 3, schild: ['P_1 = √3 · U · I · cos φ', 'P_2 = η · P_1'], P: 'P_2 an der Welle' });
const trafoBild = () => B.trafo({ I1: 'I_1', I2: 'I_2' });
export const BILDER: Record<string, () => SVGSVGElement> = {
  'el-hyperbel': () => B.hyperbel({ P: 1, R: 2200, rName: '2,2 kΩ', zeige: true }),
  'el-arbeit': () => B.flaeche({ P: '2 kW', t: '4 h', W: 'W = 8 kW·h' }),
  'el-sinus': sinusBild,
  'el-drehstrom': () => B.drehstrom(),
  'el-motor': motorBild,
  'el-automat': () => B.automat(),
  'el-trafo': trafoBild,
};

export const ERKLAERUNG: ErklTexte = {
  lesen: ['Grün: Strom. Blau: Spannung. Orange: Leistung und Arbeit.', 'Rechteck: Widerstand. Kreis mit M: Motor. G oder Wellenlinie: Quelle.', 'L1, L2, L3: Phasenleiter. N: Neutralleiter.'],
  alltag: 'Wie Wasser auf ein Wasserrad: Die Spannung ist die Fallhöhe, der Strom ist die Wassermenge pro Sekunde. Erst beides zusammen gibt Leistung. Wie lange das Rad läuft, bestimmt die Arbeit.',
  falle: 'Beim Motor die Zahl vom Schild als zugeführte Leistung nehmen. Auf dem Schild steht P_2 an der Welle. Aus dem Netz kommt mehr.',
  test: 'Zuerst fragen: Heizgerät oder Motor? Wechselstrom oder Drehstrom? Motor: cos φ und η. Drehstrom: √3. Danach erst rechnen.',
};

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE: Begriff[] = [
  q('Welche Grösse ist das Produkt aus Spannung und Strom?', 'Elektrische Leistung P', 'P = U · I. Einheit Watt: 1 W = 1 V · 1 A. Weitere Formen: I² · R und U² : R.', { bsp: '230 V und 10 A geben 2,3 kW.', merk: 'Halbe Spannung am gleichen Widerstand: nur noch ein Viertel der Leistung.' }),
  q('Welche Grösse misst der Stromzähler, und in welcher Einheit?', 'Elektrische Arbeit W', 'W = P · t, in kW · h. 1 kW · h = 3,6 MJ.', { falle: 'kW ist eine Leistung, kW · h eine Arbeit.', bild: () => B.flaeche({ P: '2 kW', t: '4 h', W: 'W = 8 kW·h' }) }),
  q('Wie heisst im Rechenbuch der Preis pro kW · h?', 'Verbrauchspreis K_p', 'Kosten K = W · K_p.', { bsp: '8 kW · h zu 0,30 Fr. kosten 2,40 Fr.' }),
  q('Wie nennt man die Kurve im U-I-Schaubild, auf der alle Punkte mit gleicher Leistung liegen?', 'Leistungshyperbel', 'Rechts oberhalb ist der verbotene Bereich: Dort wird das Bauteil zu heiss.', { bild: () => B.hyperbel({ P: 1, R: 2200, rName: '2,2 kΩ' }) }),
  q('Welcher Wert einer Wechselspannung heizt einen Widerstand gleich stark wie eine gleich grosse Gleichspannung?', 'Effektivwert', 'Diesen Wert zeigt das Messgerät, zum Beispiel 230 V. Der Maximalwert ist √2-mal so gross.', { bild: sinusBild }),
  q('Wie heisst die Zeit, die eine Sinuswelle für einen ganzen Durchlauf braucht?', 'Periodendauer T', 'T = 1 : f. Bei 50 Hz sind es 20 ms.', { falle: 'Zu einem Durchlauf gehören der Bogen oben und der Bogen unten.' }),
  q('Welche Stromart besteht aus drei um 120° versetzten Wechselspannungen?', 'Drehstrom', 'Leiter L1, L2, L3. 400 V zwischen zwei Phasen, 230 V zwischen Phase und Neutralleiter.', { merk: 'In der Formel für die Leistung kommt √3 dazu.', bild: () => B.drehstrom() }),
  q('Welcher Faktor berücksichtigt, dass beim Motor Strom und Spannung zeitlich verschoben sind?', 'Leistungsfaktor cos φ', 'Zahl zwischen 0 und 1, bei Motoren etwa 0,5 bis 1. Bei reinen Heizwiderständen ist er 1.', { bsp: 'Motoren liegen oft bei 0,8 bis 0,9.', falle: 'Nicht mit dem Wirkungsgrad η verwechseln.' }),
  q('Wie heisst die Leistung, die ein Motor wirklich aus dem Netz aufnimmt und umsetzt?', 'Wirkleistung P_1', 'Wechselstrom: U · I · cos φ. Drehstrom: √3 · U · I · cos φ.', { merk: 'P_1 ist zugeführt, P_2 abgegeben. η = P_2 : P_1.', bild: motorBild }),
  q('Wie heisst der Wert einer Wechselspannung in einem bestimmten Augenblick?', 'Momentanwert u', 'u = U_max · sin(ω · t). Kleiner Buchstabe: u für die Spannung, i für den Strom.', { falle: 'Den Rechner auf RAD stellen, ω · t ist im Bogenmass.', bild: sinusBild }),
  q('Wie heisst der höchste Wert einer Sinuskurve, gemessen von der Mittellinie?', 'Maximalwert U_max', 'Im Rechenbuch auch Scheitelwert. U_max = √2 · U_eff. Bei 230 V sind es 325 V.', { falle: 'Nicht von ganz unten bis ganz oben messen. Das wäre das Doppelte.' }),
  q('Wie heisst die Grösse ω = 2 · π · f?', 'Kreisfrequenz ω', 'Einheit 1/s. Bei 50 Hz ist ω = 314 1/s.'),
  q('Wie heisst die zeitliche Verschiebung zwischen Strom und Spannung bei Spulen oder Kondensatoren?', 'Phasenverschiebung φ', 'Bei rein ohmscher Last sind Strom und Spannung phasengleich, dann ist φ = 0 und cos φ = 1.', { merk: 'Je grösser die Verschiebung, desto kleiner die Wirkleistung.' }),
  q('Wie heisst der Faktor √3 in der Leistungsformel für Drehstrom?', 'Verkettungsfaktor', 'Er fasst die drei Einzelleistungen zusammen: P = √3 · U · I · cos φ.', { bsp: 'Bei gleichem U und I gibt Drehstrom etwa 73 % mehr Leistung als Wechselstrom.' }),
  q('Wie nennt die Fachkunde die Leiter L1, L2 und L3?', 'Aussenleiter', 'Im Tabellenbuch heissen sie Phasen oder Phasenleiter. Dazu kommen der Neutralleiter N und der Schutzleiter PE.', { bild: () => B.drehstrom() }),
  q('Welches Teil im Sicherungsautomat löst bei längerer Überlast aus?', 'Bimetallstreifen', 'Zwei verschiedene Metalle dehnen sich bei Wärme verschieden stark. Der Streifen biegt sich.', { falle: 'Beim Kurzschluss löst der Elektromagnet aus, weil er sofort reagiert.', bild: () => B.automat() }),
  q('Welches Gerät wandelt eine Wechselspannung mit zwei Spulen auf einem Eisenkern in eine andere um?', 'Transformator', 'U_1 : U_2 = N_1 : N_2. Die Ströme verhalten sich umgekehrt.', { falle: 'Mit Gleichspannung funktioniert er nicht.', bild: trafoBild }),
  q('Wie heisst das Verhältnis U_1 : U_2 beim Transformator?', 'Übersetzungsverhältnis ü', 'ü = U_1 : U_2 = N_1 : N_2 = I_2 : I_1.', { bsp: '230 V auf 23 V: ü = 10.' }),
];
