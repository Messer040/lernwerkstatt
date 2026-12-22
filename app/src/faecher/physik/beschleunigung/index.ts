import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l, v as w } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { RB } from './rb';
import { AUFGABEN_FAHRWIDERSTAND } from './fahrwiderstand';
import { ABWECHSLUNG } from './abwechslung';
import { AP_ABGLEICH } from './ap';

// Formelzeichen und Namen wie Tabellenbuch Metall S. 34 (Kräftearten).
export const beschleunigungGewichtskraft: Kapitel = {
  id: 'beschleunigung',
  title: 'Beschleunigungs- und Gewichtskraft',
  kurz: 'F = m · a, F_G = m · g, v-t-Diagramm, Aufzug und Ladung, Zentripetalkraft',
  formeln: [
    { name: 'Beschleunigungskraft', f: eq(f('F') + ' = m · ' + w('a')), g: 'F in N, m in kg, a in m/s². 1 N = 1 kg · m/s²' },
    { name: 'Fahrwiderstand', f: eq(f('F_A') + ' − ' + f('F_R') + ' = m · ' + w('a')) + ' · ' + eq(f('F_R') + ' = μ_F · m · g'), g: 'F_A = Antriebskraft. μ_F = Fahrwiderstandszahl (steht in der Aufgabe). Gegenwind F_W auch abziehen' },
    { name: 'Reibgrenze', f: eq(w('a_max') + ' = μ_H · g'), g: 'grösste Verzögerung, ohne dass Ladung rutscht oder Räder blockieren. Die Masse kürzt sich' },
    { name: 'Weg aus Geschwindigkeit', f: eq('s = ' + w('v') + '² : (2 · ' + w('a') + ')'), g: 'Bremsweg bis zum Stillstand. Doppelte Geschwindigkeit → vierfacher Weg' },
    { name: 'Zwei Massen am Seil', f: eq(w('a') + ' = (m_H · g − μ · m_W · g) : (m_W + m_H)'), g: 'm_H hängt, m_W gleitet. Seilkraft F_S = m_H · (g − a)' },
    { name: 'Zwei Massen über einer Rolle', f: eq(w('a') + ' = (m_1 − m_2) · g : m_ges'), g: 'm_1 schwerer, m_2 leichter. m_ges = alles, was sich mitbewegt (auch Seil und Rolle). Auf der Rampe zieht statt m_2 · g die Hangabtriebskraft F_H = m · g · sin α' },
    { name: 'Beschleunigung', f: eq(w('a') + ' = Δv : Δt'), g: 'Δv in m/s, Δt in s. Im v-t-Diagramm ist a die Steigung der Linie' },
    { name: 'Gewichtskraft', f: eq(f('F_G') + ' = m · g'), g: 'g = 9,81 m/s² auf der Erde, 1,62 m/s² auf dem Mond. m in kg' },
    { name: 'Seilkraft beim Anheben', f: eq(f('F_S') + ' = m · (g + a)'), g: 'a nach oben: das Seil trägt mehr. a nach unten: F_S = m · (g − a)' },
    { name: 'Haltekraft der Ladung', f: eq(f('F_Gurt') + ' = m · a − μ_H · m · g'), g: 'Ladung beim Bremsen. Die Gurte halten, was die Haftreibung nicht schafft' },
    { name: 'Zentripetalkraft, Zentrifugalkraft', f: eq(f('F_z') + ' = m · ' + l('r') + ' · ω²') + ' &nbsp;·&nbsp; ' + eq(f('F_z') + ' = m · ' + w('v') + '² : ' + l('r')), g: 'm in kg, r = Radius in m, ω = Winkelgeschwindigkeit in 1/s (ω = 2 · π · n), v = Umfangsgeschwindigkeit in m/s' },
    { name: 'Kurve und Drehtisch', f: eq('μ_H · m · g = m · ' + w('v') + '² : ' + l('r')), g: 'Haftreibung hält auf der Kreisbahn. Die Masse kürzt sich. Kippen: F_z · h = F_G · b : 2' },
    { name: 'Umrechnen', f: eq('km/h : 3,6 = m/s'), g: '1 t = 1000 kg, 1 kN = 1000 N, g (Gramm) : 1000 = kg' },
  ],
  karten: [
    { id: 'kraftgesetz', title: 'Beschleunigungskraft F = m · a', ziel: 'Du rechnest F = m · a, stellst nach m und a um und rechnest t, g und km/h richtig in kg und m/s um.' },
    { id: 'gewicht', title: 'Gewichtskraft und Masse', ziel: 'Du unterscheidest die Masse in kg von der Gewichtskraft in N und rechnest F_G = m · g auf Erde und Mond.', hilfreich: ['kraftgesetz'] },
    { id: 'vt', title: 'Bewegung im v-t-Diagramm', ziel: 'Du liest die Beschleunigung als Steigung im v-t-Diagramm ab und rechnest daraus die Kraft.', hilfreich: ['kraftgesetz'] },
    { id: 'zentripetal', title: 'Zentripetalkraft auf der Kreisbahn', ziel: 'Du rechnest F_z = m · r · ω² und F_z = m · v² : r und erklärst, warum doppelte Drehzahl vierfache Kraft gibt. Du prüfst, ob die Haftreibung in der Kurve reicht.', hilfreich: ['kraftgesetz'] },
    { id: 'fahrwiderstand', title: 'Fahrwiderstand und Reibgrenze', ziel: 'Du rechnest mit F_A − F_R = m · a, bestimmst die grösste Verzögerung a = μ · g, schätzt Bremswege ab und rechnest zwei verbundene Massen.', hilfreich: ['kraftgesetz', 'gewicht'] },
    { id: 'kombi', title: 'Gewichtskraft und Beschleunigung zusammen', ziel: 'Du setzt F_G und F_a zusammen: Seilkraft beim Aufzug und Haltekraft der Ladung beim Bremsen.', hilfreich: ['kraftgesetz', 'gewicht'] },
  ],
  erkl: ERKL['beschleunigung'],
  aufgaben: [...AUFGABEN, ...RB, ...AUFGABEN_FAHRWIDERSTAND, ...ABWECHSLUNG, ...AP_ABGLEICH],
};
