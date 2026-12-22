// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel Wärme.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';
import * as U from './bilder-uebertragen';

const MODELL = 'l_1 = l · 100 % : (100 % − S)';
export const FORMELN: Record<string, string[]> = {
  wa1: ['T = t + 273'],
  wa2: ['T = t + 273'],
  wa3: ['Δt = t_2 − t_1'],
  wa4: ['Δl = α_l · l_1 · Δt', 'l_2 = l_1 + Δl'],
  wa5: ['Δd = α_l · d_1 · Δt'],
  wa6: ['Δl = α_l · l_1 · Δt'],
  wa7: ['Δt = Δl : (α_l · l_1)'],
  wa8: ['Δd = α_l · d_1 · Δt', 'd_2 = d_1 + Δd'],
  wa9: ['ΔV = α_V · V_1 · Δt', 'V_2 = V_1 + ΔV'],
  wa10: ['α_V = 3 · α_l', 'ΔV = α_V · V_1 · Δt'],
  wa11: [MODELL],
  wa12: ['S = (l_1 − l) : l_1 · 100 %'],
  wa13: [MODELL],
  wa14: [MODELL],
  wa15: ['Q = c · m · Δt'],
  wa16: ['Q = c · m · Δt'],
  wa17: ['Δt = Q : (c · m)'],
  wa18: ['t_M = (m_1 · t_1 + m_2 · t_2) : (m_1 + m_2)'],
  wa19: ['t_M = (c_1 · m_1 · t_1 + c_2 · m_2 · t_2) : (c_1 · m_1 + c_2 · m_2)'],
  wa20: ['Q = c · m · Δt'],
  wa22: ['Q = c · m · Δt + q · m'],
  wa23: ['Q_1 = c · m · Δt', 'm_D = Q_2 : r'],
  wa24: ['Φ = k · A · Δt'],
  wa26: ['Φ = λ · A · Δt : s'],
  wa27: ['Q = H_i · m', 'Q = H_i · V'],
  wa28: ['Q = c · m · Δt', 'V = Q_1 : H_i'],
  wa30: ['Φ = λ · A · Δt : s', 'Q = Φ · t'],
  wa31: ['λ = Φ · s : (A · Δt)'],
  wa32: ['Φ = λ · A · Δt : s'],
  wa34: ['Φ = λ · A · Δt : s'],
  wa35: ['P = U · I', 'Δt = Φ · s : (λ · A)', 'Q = Φ · t'],
  wa37: ['Δl = α_l · l_1 · Δt'],
  wa38: ['t = t_V + Δt'],
  wa39: ['ΔV = α_V · V_1 · Δt', 'Δh = ΔV : A'],
  wa40: ['α_l = Δl : (l_1 · Δt)'],
  wa41: ['Q = c · m · Δt', 't_1 = t_M + Q : (c · m)'],
  wa42: ['m = π · d² : 4 · l · ρ', 'Q = c · m · Δt', 'n = Q_Öl : (η · c · m · Δt)'],
  wa43: ['Q = c · m · Δt', 'Q = q · m', 't = Q : P'],
  wa44: ['Q = P · t', 'V = Q : (η · H_i)'],
};

const w = (id: string, quelle: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `wa-${id}`, thema: 'Wärme', art, titel, text, kapitel: 'waerme', quelle: `nach ${quelle}`, datum: '2026-12-10', ...o,
});
const RB = 'Rechenbuch Metall, S. ', TB = 'Tabellenbuch Metall, S. ';

export const WISSEN: Wissen[] = [
  w('kelvin', RB + '130, Tabellenbuch Metall, S. 51', 'bild', 'Celsius und Kelvin', 'Kelvin beginnt beim absoluten Nullpunkt (−273 °C). 0 °C sind 273 K, 100 °C sind 373 K. Ein Unterschied ist in beiden Skalen gleich gross: 1 °C = 1 K. Das Tabellenbuch rechnet genauer mit 273,15. Fahrenheit: t_F = 1,8 · t + 32.', { formel: 'T = t + 273', bild: 'wa-skalen' }),
  w('laenge', RB + '130–131', 'formel', 'Längen- und Durchmesseränderung', 'α_l in 1/°C oder 1/K: Stahl unlegiert 0,000 0119, Gusseisen 0,000 0105, Aluminium 0,000 0238, CuZn-Legierung 0,000 0185. Für Durchmesser gilt dasselbe: Δd = α_l · d_1 · Δt. Die Länge in mm einsetzen, dann kommt Δl in mm heraus.', { formel: 'Δl = α_l · l_1 · Δt', bild: 'wa-stab' }),
  w('loch', TB + '51', 'merksatz', 'Ein Loch wird beim Erwärmen grösser', 'Eine Bohrung dehnt sich so, als wäre sie mit dem gleichen Werkstoff gefüllt. Damit kann man Teile warm aufziehen. Die Fügetemperatur steht im Kapitel «Pressverband und Nieten».', { formel: 'Δd = α_l · d_1 · Δt', bild: 'wa-loch' }),
  w('messen', RB + '132', 'merksatz', 'Warmes Werkstück messen', 'Masse gelten bei der Bezugstemperatur 20 °C. Ein warmes Teil ist zu gross. Drehst du es warm auf das genaue Mass, ist es nach dem Abkühlen zu klein. Bei engen Toleranzen zuerst abkühlen lassen.', { bild: 'wa-messen' }),
  w('volumen', RB + '131', 'formel', 'Volumenänderung', 'Für feste Stoffe gilt α_V = 3 · α_l, weil der Körper in drei Richtungen wächst. Flüssigkeiten haben ein eigenes α_V, zum Beispiel Benzin 0,001 1/°C. Endvolumen: V_2 = V_1 + ΔV.', { formel: 'ΔV = α_V · V_1 · Δt', bild: 'wa-tank' }),
  w('schwindung', RB + '131, Fachkunde Metall, S. 98', 'formel', 'Schwindung und Modelllänge', 'l_1 = Modelllänge (immer 100 %), l = Werkstücklänge. Schwindmass S: Gusseisen (EN-GJL) 1 %, Al- und Mg-Legierungen 1,2 %, Stahlguss 2 %. Auch Bohrungen schwinden mit. Bearbeitete Flächen bekommen zusätzlich eine Bearbeitungszugabe.', { formel: MODELL, bild: 'wa-modell' }),
  w('menge', RB + '133', 'formel', 'Wärmemenge beim Erwärmen und Abkühlen', 'c = spezifische Wärmekapazität in kJ/(kg · °C): Stahl unlegiert 0,49, Aluminium 0,94, Kupfer 0,39, Wasser 4,18. Q kommt in kJ heraus. 1 J = 1 W·s = 1 N·m, 1 kWh = 3600 kJ = 3,6 MJ.', { formel: 'Q = c · m · Δt', bild: 'wa-ofen' }),
  w('misch', RB + '135', 'merksatz', 'Mischungstemperatur', 'Ohne Verlust gilt: Wärme vom heissen Körper = Wärme in den kalten Körper. Am Schluss haben beide die Temperatur t_M. Beispiel: heisse Bolzen im Ölbad. Die Formel folgt aus Q = c · m · Δt auf beiden Seiten.', { formel: 't_M = (c_1 · m_1 · t_1 + c_2 · m_2 · t_2) : (c_1 · m_1 + c_2 · m_2)', bild: 'wa-misch' }),
  w('umwandlung', RB + '133–134', 'bild', 'Schmelz- und Verdampfungswärme', 'Beim Schmelzen und Verdampfen bleibt die Temperatur gleich. Schmelzen: Q = q · m, mit q in kJ/kg: Stahl 205, Gusseisen 125, Aluminium 356, CuZn 167, Kupfer 213, Eis 332. Verdampfen: Q = r · m, Wasser r = 2256 kJ/kg. Beim Erstarren und Kondensieren wird die Wärme wieder frei.', { formel: 'Q = q · m, Q = r · m', bild: 'wa-kurve' }),
  w('strom', TB + '52', 'formel', 'Wärmestrom durch eine Wand', 'Φ in W, immer von warm nach kalt. <b>Wärmeleitung</b> im Innern: Φ = λ · A · Δt : s, mit s in m. <b>Wärmedurchgang</b> mit den Übergängen an beiden Seiten: Φ = k · A · Δt. k in W/(m² · °C): Stahlblech lackiert 5,5, rostfrei 4,5, Aluminiumblech 12, Aluminium doppelwandig 4,5, Polyester 3,5.', { formel: 'Φ = k · A · Δt', bild: 'wa-wand' }),
  w('heizwert', RB + '134', 'formel', 'Verbrennungswärme', 'Spezifischer Heizwert H_i: Holz 16 MJ/kg, Heizöl EL 40 MJ/kg, Diesel 43 MJ/kg, Erdgas 36 MJ/m³. Feste und flüssige Stoffe rechnet man mit der Masse m, Gase mit dem Volumen V.', { formel: 'Q = H_i · m, Q = H_i · V', bild: 'wa-brenner' }),
  w('uebertragen', 'Tabellenbuch Metall, S. 52 und 124–125', 'bild', 'Wärme übertragen: Leitung, Konvektion, Strahlung', '<b>Wärmeleitung</b>: Wärme wandert im Stoff von Teilchen zu Teilchen (Metalle gut, Luft und Kork schlecht). <b>Konvektion</b> (Wärmeströmung): Luft oder Wasser strömt und nimmt die Wärme mit. <b>Wärmestrahlung</b>: geht auch durch das Vakuum; schwarze Flächen strahlen und schlucken viel, blanke werfen zurück. λ in W/(m · K): Kupfer 384, Aluminium 204, CuZn 105, Gusseisen 58, Stahl unlegiert 48 … 58, Stahl legiert 14, Glas 0,8 … 1,0, Kork 0,04 … 0,06, Wasser 0,60, Luft 0,026. Wärmeschutz bremst alle drei Wege (Thermoskanne: Vakuum, Spiegel, Stopfen).', { formel: 'Φ = λ · A · Δt : s', bild: 'wa-wege', datum: '2026-12-21' }),
  w('thermometer', 'Fachkunde Metall, S. 396 und 582, Tabellenbuch Metall, S. 125', 'bild', 'Temperatur messen', '<b>Flüssigkeitsthermometer</b>: Flüssigkeit dehnt sich aus und steigt in der Kapillare (Quecksilber −39 … 357 °C, Spiritus ab −114 °C). <b>Bimetall</b>: zwei verbundene Metalle dehnen sich verschieden, der Streifen biegt sich zur Seite mit der kleineren Ausdehnung (Zeigerthermometer, Regler). <b>Thermoelement</b>: zwei verschiedene Drähte erzeugen an der Messstelle eine Spannung in mV; es misst den Unterschied zur Vergleichsstelle, braucht keine Hilfsenergie, gut für hohe Temperaturen. <b>Widerstandsthermometer</b>: Widerstand eines Metalldrahts steigt mit der Temperatur, braucht einen Messstrom.', { bild: 'wa-messgeraete', datum: '2026-12-21' }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'wa-skalen': () => B.skalen(),
  'wa-stab': () => B.stab(),
  'wa-loch': () => B.loch({ d1: '', t1: 't_1', t2: 't_2', warm: true }),
  'wa-messen': () => B.messen({ welle: 'Welle warm', mess: '20 °C', d: 'Anzeige zu gross' }),
  'wa-tank': () => B.tank({ v1: 'V_1 kalt', v2: 'V_2 warm', dv: 'ΔV' }),
  'wa-modell': () => B.modell(),
  'wa-ofen': () => B.ofen({ teil: 'Masse m, Stoffwert c', t1: 't_1', t2: 't_2', Q: 'Q' }),
  'wa-misch': () => B.misch({ a: ['c_1, m_1', 't_1'], b: ['c_2, m_2', 't_2'], m: 't_M' }),
  'wa-kurve': () => B.kurve(),
  'wa-wand': () => B.wand({ th: 't_1', tn: 't_2', s: 's', phi: 'Φ' }),
  'wa-wege': () => U.wege(),
  'wa-messgeraete': () => U.messgeraete({ namen: true }),
  'wa-brenner': () => B.brenner({ stoff: 'm oder V', Q1: 'Q_1 = 100 %', Q2: 'Q_2', ver: 'Verlust' }),
};
