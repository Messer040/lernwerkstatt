// Kapitel «Wärme» nach Tabellenbuch Metall S. 51–52 und Rechenbuch Metall S. 130–135.
import type { Begriff, Kapitel } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';

const q = (frage: string, wort: string, erkl: string, o: Omit<Begriff, 'wort' | 'erkl' | 'frage'> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const waerme: Kapitel = {
  id: 'waerme',
  title: 'Wärme',
  kurz: 'Celsius und Kelvin, Längen- und Volumenänderung, Schwindung, Wärmemenge, Schmelzen und Verdampfen, Wärmestrom, Verbrennungswärme',
  formeln: [
    { name: 'Temperatur in Kelvin', f: eq('T = t + 273'), g: 'T in K, t in °C. Genau: 273,15. Bei Unterschieden gilt 1 °C = 1 K' },
    { name: 'Längenänderung', f: eq(`${l('Δl')} = α_l · ${l('l_1')} · Δt`), g: 'α_l = Längenausdehnungskoeffizient in 1/°C, Δt = t_2 − t_1. Endlänge: l_2 = l_1 + Δl' },
    { name: 'Durchmesseränderung', f: eq(`${l('Δd')} = α_l · ${l('d_1')} · Δt`), g: 'gilt für Wellen und für Bohrungen. d_2 = d_1 + Δd' },
    { name: 'Volumenänderung', f: eq('ΔV = α_V · V_1 · Δt'), g: 'feste Stoffe: α_V = 3 · α_l. Endvolumen: V_2 = V_1 + ΔV' },
    { name: 'Modelllänge (Schwindung)', f: eq(`${l('l_1')} = ${l('l')} · 100 % : (100 % − S)`), g: 'l = Werkstücklänge, S = Schwindmass in %. Das Modell ist 100 %' },
    { name: 'Wärmemenge bei Temperaturänderung', f: eq(`${v('Q')} = c · m · Δt`), g: 'Q in kJ, c = spezifische Wärmekapazität in kJ/(kg · °C), m in kg' },
    { name: 'Mischungstemperatur', f: eq('t_M = (c_1 · m_1 · t_1 + c_2 · m_2 · t_2) : (c_1 · m_1 + c_2 · m_2)'), g: 'ohne Verlust: abgegebene Wärme = aufgenommene Wärme' },
    { name: 'Schmelzwärme', f: eq(`${v('Q')} = q · m`), g: 'q = spezifische Schmelzwärme in kJ/kg. Die Temperatur bleibt gleich' },
    { name: 'Verdampfungswärme', f: eq(`${v('Q')} = r · m`), g: 'r = spezifische Verdampfungswärme in kJ/kg, Wasser: 2256 kJ/kg' },
    { name: 'Wärmestrom bei Wärmeleitung', f: eq(`${v('Φ')} = λ · A · Δt : ${l('s')}`), g: 'Φ in W, λ = Wärmeleitfähigkeit in W/(m · °C), A in m², s = Bauteildicke in m' },
    { name: 'Wärmestrom bei Wärmedurchgang', f: eq(`${v('Φ')} = k · A · Δt`), g: 'k = Wärmedurchgangskoeffizient in W/(m² · °C)' },
    { name: 'Verbrennungswärme', f: eq(`${v('Q')} = H_i · m`) + ' &nbsp; ' + eq(`${v('Q')} = H_i · V`), g: 'H_i = spezifischer Heizwert. Feste und flüssige Stoffe in MJ/kg, Gase in MJ/m³' },
  ],
  karten: [
    { id: 'temperatur', title: 'Celsius und Kelvin', ziel: 'Du rechnest Temperaturen um und weisst, dass Unterschiede in °C und K gleich sind.' },
    { id: 'dehnung', title: 'Längen- und Volumenänderung', ziel: 'Du rechnest die Dehnung von Schienen, Bohrungen, Wellen und Flüssigkeiten.', hilfreich: ['temperatur'] },
    { id: 'schwindung', title: 'Schwindung beim Giessen', ziel: 'Du rechnest Werkstückmasse in Modellmasse um und beziehst das Schwindmass richtig.' },
    { id: 'menge', title: 'Wärmemenge und Mischung', ziel: 'Du rechnest die Wärme beim Erwärmen und Abkühlen und findest die Mischungstemperatur.', hilfreich: ['temperatur'] },
    { id: 'umwandlung', title: 'Schmelzen und Verdampfen', ziel: 'Du liest das Temperatur-Wärme-Diagramm und rechnest Schmelz- und Verdampfungswärme.', hilfreich: ['menge'] },
    { id: 'strom', title: 'Wärmestrom durch eine Wand', ziel: 'Du rechnest, wie viel Wärme durch eine Wand fliesst, und planst eine Dämmung.' },
    { id: 'heizwert', title: 'Verbrennungswärme', ziel: 'Du rechnest mit dem Heizwert und mit Wärmeverlusten.', hilfreich: ['menge'] },
  ],
  erkl: {
    lesen: [
      '<b>Hellblau</b> heisst kalt, <b>orange gefüllt</b> heisst warm. Dehnung und Schwindung sind stark vergrössert gezeichnet.',
      `${v('Orange Pfeile und Wellen')}: Wärme, die hinein oder hinaus fliesst.`,
      `${l('Blau beschriftet')}: Längen, Durchmesser und Fugen.`,
      'Rote Linie: Temperatur, zum Beispiel in einer Wand oder im Diagramm.',
    ],
    alltag: 'Im Sommer schliesst das Gartentor plötzlich schlecht: Das Metall ist länger geworden. Und beim Teekochen bleibt das siedende Wasser bei 100 °C, auch wenn du den Herd höher stellst. Es verdampft nur schneller.',
    falle: 'Die Endtemperatur statt den Unterschied Δt einsetzen. Und beim Schwindmass die Prozente vom Werkstück nehmen: Das Modell ist 100 %.',
    test: 'Zuerst Δt = t_2 − t_1 rechnen, nie 273 dazuzählen. Dann fragen: Ändert sich die Temperatur (Q = c · m · Δt) oder der Zustand (Q = q · m, Q = r · m)? Oft braucht es beides nacheinander.',
  },
  begriffe: [
    q('Wie heisst die tiefste mögliche Temperatur, −273 °C?', 'absoluter Nullpunkt', 'Dort beginnt die Kelvin-Skala mit 0 K. Die Teilchen ruhen.', { merk: 'T = t + 273', bild: () => B.skalen() }),
    q('Welcher Stoffwert sagt, um wie viel sich 1 m eines Stoffes bei 1 °C Erwärmung dehnt?', 'Längenausdehnungskoeffizient', 'Formelzeichen α_l, Einheit 1/°C oder 1/K. Aluminium hat etwa den doppelten Wert von Stahl.', { bsp: 'Stahl unlegiert: 0,0000119 1/°C. 1 m Stahl dehnt sich bei 100 °C Unterschied um rund 1,2 mm.', bild: () => B.stab() }),
    q('Wie heissen die 20 °C, bei denen alle Masse der Zeichnung gelten?', 'Bezugstemperatur', 'Werkstück und Messmittel sollen beim Messen 20 °C haben.', { falle: 'Warm auf Mass gedreht heisst nach dem Abkühlen zu klein.', bild: () => B.messen({ welle: 'Welle warm', mess: '20 °C' }) }),
    q('Wie heisst der Spalt, der Schienen oder Bauteilen Platz zum Ausdehnen gibt?', 'Dehnfuge', 'Ohne sie drücken die Teile gegeneinander und verbiegen sich.', { bsp: 'Schienen, Brücken, Geländer, Fassaden.', bild: () => B.fuge({ a: 'a', l: 'l_1', t: 'kalt eingebaut' }) }),
    q('Was passiert mit dem Durchmesser einer Bohrung, wenn die Platte warm wird?', 'Er wird grösser', 'Die Bohrung dehnt sich, als wäre sie mit dem gleichen Werkstoff gefüllt.', { falle: 'Viele denken, das Metall wachse ins Loch hinein.', bild: () => B.loch({ d1: '', t1: 't_1', t2: 't_2', warm: true }) }),
    q('Welcher Faktor liegt bei festen Stoffen zwischen α_V und α_l?', '3', 'α_V = 3 · α_l, weil der Körper in Länge, Breite und Höhe wächst.', { bild: () => B.wuerfel({ a: 'V_1', t1: 't_1', t2: 't_2' }) }),
    q('Wie heisst die Prozentzahl, um die ein Gusswerkstoff beim Abkühlen in der Länge kleiner wird?', 'Schwindmass', 'Formelzeichen S. Es bezieht sich auf die Modelllänge.', { merk: 'Das Modell ist 100 %.', falle: 'Einfach S Prozent zum Werkstück dazuzählen gibt ein zu kurzes Modell.', bild: () => B.modell() }),
    q('Welcher Stoffwert sagt, wie viel Wärme 1 kg für 1 °C Erwärmung braucht?', 'spezifische Wärmekapazität', 'Formelzeichen c, Einheit kJ/(kg · °C).', { bsp: 'Wasser 4,18, Stahl 0,49. Wasser nimmt viel Wärme auf und kühlt darum gut.' }),
    q('Welche Wärme braucht ein Stoff bei der Schmelztemperatur, um flüssig zu werden?', 'Schmelzwärme', 'Q = q · m. Die Temperatur bleibt dabei gleich. Beim Erstarren wird sie wieder frei.', { bild: () => B.kurve() }),
    q('Welche Wärme braucht Wasser bei 100 °C, um zu Dampf zu werden?', 'Verdampfungswärme', 'Q = r · m. Für Wasser ist r = 2256 kJ/kg.', { merk: 'Verdampfen braucht etwa 7-mal so viel wie Erwärmen von 20 °C auf 100 °C.', bild: () => B.kurve() }),
    q('Wie heisst die Wärme, die pro Sekunde durch eine Wand fliesst?', 'Wärmestrom', 'Formelzeichen Φ, Einheit W. Er fliesst immer von der höheren zur tieferen Temperatur.', { bild: () => B.wand({ th: 't_1', tn: 't_2', s: 's', phi: 'Φ' }) }),
    q('Welcher Wert k fasst die Leitung in der Wand und die Übergänge an beiden Seiten zusammen?', 'Wärmedurchgangskoeffizient', 'Einheit W/(m² · °C). Kleines k heisst gute Dämmung.', { bsp: 'Stahlblech lackiert 5,5, Polyester 3,5.' }),
    q('Welcher Wert sagt, wie viel Wärme beim Verbrennen von 1 kg oder 1 m³ frei wird?', 'spezifischer Heizwert', 'Formelzeichen H_i. Einheit MJ/kg oder bei Gasen MJ/m³.', { bsp: 'Heizöl EL 40 MJ/kg, Erdgas 36 MJ/m³, Holz 16 MJ/kg.' }),
  ],
  aufgaben: AUFGABEN,
};
