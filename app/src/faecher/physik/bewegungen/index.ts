import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l, v as w } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { RB } from './rb';
import { AUFGABEN_ANHALTEWEG } from './anhalteweg';
import { ST_DIAGRAMM } from './st-diagramm';
import { ABWECHSLUNG } from './abwechslung';
import { BOGENMASS } from './bogenmass';
import { AP_REST } from './ap-rest';

// Formelzeichen und Namen wie Tabellenbuch Metall S. 30 (Bewegungen) und S. 31 (Geschwindigkeiten an Maschinen).
export const bewegungen: Kapitel = {
  id: 'bewegungen',
  title: 'Bewegungen',
  kurz: 'v = s : t, beschleunigte Bewegung, Vorschub, Umfangs- und Winkelgeschwindigkeit, Gewindetrieb, Kurbeltrieb',
  formeln: [
    { name: 'Konstante geradlinige Bewegung', f: eq(w('v') + ' = ' + l('s') + ' : t'), g: 's in m, t in s, v in m/s. Umgestellt: s = v · t und t = s : v' },
    { name: 'Beschleunigte Bewegung (aus dem Stand oder bis zum Stand)', f: eq(w('v') + ' = ' + w('a') + ' · t') + ' &nbsp;·&nbsp; ' + eq(l('s') + ' = ' + w('v') + ' · t : 2 = ' + w('a') + ' · t² : 2'), g: 'v = End- oder Anfangsgeschwindigkeit in m/s, a = Beschleunigung oder Verzögerung in m/s²' },
    { name: 'Bremsen von v₀ auf v₁ (Trapezfläche)', f: eq('t = (v₀ − v₁) : ' + w('a')) + ' &nbsp;·&nbsp; ' + eq(l('s') + ' = (v₀ + v₁) : 2 · t'), g: 'Weg = Fläche unter der Linie im v-t-Diagramm (Tabellenbuch S. 30). Ohne t: v₁² = v₀² − 2 · a · s' },
    { name: 'Anhalteweg', f: eq('s_A = ' + w('v') + ' · t_R + ' + w('v') + '² : (2 · ' + w('a') + ')'), g: 'Reaktionsweg (ungebremst) plus Bremsweg. t_R = Reaktionszeit' },
    { name: 'End- oder Anfangsgeschwindigkeit', f: eq(w('v') + ' = √(2 · ' + w('a') + ' · ' + l('s') + ')'), g: 'umgestellt: s = v² : (2 · a). Freier Fall: a = g = 9,81 m/s²' },
    { name: 'Weg-Zeit-Diagramm (s-t-Diagramm)', f: eq(w('v') + ' = Δ' + l('s') + ' : Δt'), g: 'Steigung des Graphen = Geschwindigkeit. Geneigte Gerade = gleichförmig, waagrecht = Stillstand, gekrümmt = ungleichförmig. Mittlere Geschwindigkeit v_m = ganzer Weg : ganze Zeit (Pausen zählen mit)' },
    { name: 'Begegnung zweier Bewegungen', f: eq(l('s_1') + ' = ' + l('s_2')), g: 'Schnittpunkt der Graphen im s-t-Diagramm = Begegnungszeit und Begegnungsort. Gegenverkehr: s_1 = v_1 · t und s_2 = d − v_2 · (t − t_0)' },
    { name: 'Umfangsgeschwindigkeit, Schnittgeschwindigkeit', f: eq(w('v') + ' = π · ' + l('d') + ' · n') + ' &nbsp;·&nbsp; ' + eq(w('v_c') + ' = π · ' + l('d') + ' · n'), g: 'd in m, n in 1/min gibt m/min. Umgestellt: n = v : (π · d) und d = v : (π · n)' },
    { name: 'Winkelgeschwindigkeit', f: eq('ω = 2 · π · n') + ' &nbsp;·&nbsp; ' + eq(w('v') + ' = ω · ' + l('r')), g: 'n in 1/s, ω in 1/s, r = Radius in m' },
    { name: 'Umlaufzeit', f: eq('T = 1 : n'), g: 'n in 1/s, T in s. Dauer einer Umdrehung. Aus ω: T = 2 · π : ω' },
    { name: 'Winkel im Bogenmass', f: eq('α = ' + l('b') + ' : ' + l('r')) + ' &nbsp;·&nbsp; ' + eq(l('b') + ' = α · ' + l('r')), g: 'b = Bogenlänge, r = Radius, α in Radiant (rad). 360° = 2 · π rad, also Grad = rad · 180° : π. 1 rad ist rund 57,3°' },
    { name: 'Drehwinkel', f: eq('φ = ω · t') + ' &nbsp;·&nbsp; ' + eq('t = T · φ : (2 · π)'), g: 'φ in rad, t = Zeit für den Drehwinkel φ, T = Umlaufzeit' },
    { name: 'Vorschubgeschwindigkeit beim Bohren, Drehen', f: eq(w('v_f') + ' = n · f'), g: 'f = Vorschub je Umdrehung in mm, n in 1/min, v_f in mm/min' },
    { name: 'Vorschubgeschwindigkeit beim Fräsen', f: eq(w('v_f') + ' = n · f_z · z'), g: 'f_z = Vorschub je Schneide in mm, z = Anzahl der Schneiden' },
    { name: 'Vorschubgeschwindigkeit beim Gewindetrieb', f: eq(w('v_f') + ' = n · ' + l('P')), g: 'P = Gewindesteigung in mm' },
    { name: 'Vorschubgeschwindigkeit beim Zahnstangentrieb', f: eq(w('v_f') + ' = n · z · ' + l('p') + ' = π · ' + l('d') + ' · n'), g: 'z = Zähnezahl des Ritzels, p = Teilung der Zahnstange, d = Teilkreisdurchmesser des Ritzels' },
    { name: 'Mittlere Geschwindigkeit bei Kurbeltrieben', f: eq(w('v_m') + ' = 2 · ' + l('s') + ' · n'), g: 's = Hublänge, n = Anzahl der Doppelhübe pro min' },
    { name: 'Zwei Bewegungen im rechten Winkel', f: eq(w('v') + ' = √(v_1² + v_2²)'), g: 'Winkel: tan α = v_H : v_W. Wie beim Zusammensetzen von Kräften' },
    { name: 'Anzeigefehler (Tacho)', f: eq('Fehler = (' + w('v_Anzeige') + ' − ' + w('v') + ') : ' + w('v') + ' · 100 %'), g: 'v = tatsächliche Geschwindigkeit aus s : t, sie ist 100 %. Plus = zeigt zu viel, Minus = zeigt zu wenig' },
    { name: 'Umrechnen', f: eq('m/min : 60 = m/s'), g: 'mm : 1000 = m, s : 60 = min, km/h : 3,6 = m/s, Knoten · 1,852 = km/h. ' + f('Warnung:') + ' Einheiten zuerst angleichen, sonst ist das Resultat 60- oder 1000-mal falsch' },
  ],
  karten: [
    { id: 'gerade', title: 'Geradlinige Bewegung v = s : t', ziel: 'Du rechnest Weg, Zeit und Geschwindigkeit und gleichst m/s, m/min und km/h richtig an.' },
    { id: 'beschleunigt', title: 'Beschleunigte und verzögerte Bewegung', ziel: 'Du rechnest v = a · t, s = v · t : 2 und v = √(2 · a · s) für Anfahren, Bremsen und freien Fall, bremst von v₀ auf v₁, rechnest den Anhalteweg und liest Fahrten im v-t-Diagramm.', hilfreich: ['gerade'] },
    { id: 'diagramm', title: 'Weg-Zeit-Diagramm und Begegnung', ziel: 'Du liest Geschwindigkeiten aus dem s-t-Diagramm (Steigung), erkennst Stillstand und ungleichförmige Bewegung und bestimmst Zeit und Ort einer Begegnung: ablesen und nachrechnen.', hilfreich: ['gerade'] },
    { id: 'vorschub', title: 'Vorschub beim Drehen, Bohren und Fräsen', ziel: 'Du rechnest v_f = n · f und v_f = n · f_z · z und bestimmst daraus Zeiten und Drehzahlen.', hilfreich: ['gerade'] },
    { id: 'umfang', title: 'Umfangsgeschwindigkeit v = π · d · n', ziel: 'Du rechnest die Geschwindigkeit am Umfang einer drehenden Scheibe, eines Rads oder Werkzeugs und die Winkelgeschwindigkeit ω = 2 · π · n.', hilfreich: ['gerade'] },
    { id: 'bogen', title: 'Winkel im Bogenmass, ω und Umlaufzeit', ziel: 'Du rechnest Winkel aus Bogen und Radius in Radiant und Grad um, bestimmst Umlaufzeit T, Drehzahl n und Winkelgeschwindigkeit ω und leitest die Zeit für einen Drehwinkel her.', hilfreich: ['umfang'] },
    { id: 'drehzahl', title: 'Drehzahl und Durchmesser bestimmen', ziel: 'Du stellst die Formel nach n oder d um und kennst die Höchstdrehzahl einer Schleifscheibe.', hilfreich: ['umfang'] },
    { id: 'maschinen', title: 'Gewindetrieb, Zahnstange, Kurbeltrieb', ziel: 'Du rechnest v_f = n · P, v_f = n · z · p = π · d · n und v_m = 2 · s · n.', hilfreich: ['vorschub', 'umfang'] },
    { id: 'zusammen', title: 'Zwei Bewegungen zusammen', ziel: 'Du setzt zwei Geschwindigkeiten im rechten Winkel zusammen: Kran und Boot im Fluss.', hilfreich: ['gerade'] },
  ],
  erkl: ERKL['bewegungen'],
  aufgaben: [...AUFGABEN, ...RB, ...AUFGABEN_ANHALTEWEG, ...ST_DIAGRAMM, ...ABWECHSLUNG, ...BOGENMASS, ...AP_REST],
};
