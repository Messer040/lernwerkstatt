// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder (Getriebe nach Machine World 4.6).
import type { Wissen } from '../../../../core/types';
import * as B from './bilder';

/** Schlüssel = Aufgaben-ID (g48…), Wert = Formeln ohne Zahlen. */
export const FORMELN_GETRIEBE: Record<string, string[]> = {
  g51: ['β = 360° : z', 'n_2 = n_1 : z', 't = z : n_1'],
  g52: ['s = 2 · r', 'v_m = 2 · s · n'],
  g54: ['α = 180° − 360° : z', 't_s = T · α : 360°', 't_r = T − t_s'],
  g56: ['n_II = n_a · z_1 : z_2', 'n_III = n_II · z_5 : z_6'],
  g57: ['Z = Z_1 · Z_2 · Z_3'],
  g59: ['d_2 = 2 · x', 'n_2 = n_1 · d_1 : d_2'],
};
/** Schlüssel = Aufgaben-ID (u36…) */
export const FORMELN_UEBERSETZUNG: Record<string, string[]> = {
  u36: ['i = z_2 : z_1', 'M_2 = M_1 · i', 'n_2 = n_1 : i'],
  u40: ['n_2 = n_1 · z_1 : z_2', 'd_3 = m · z_3', 'v_f = π · d_3 · n_2'],
  u41: ['v_f = h : t', 'n_2 = v_f : (π · m · z_3)', 'n_1 = n_2 · z_2 : z_1'],
};

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id, thema, art, titel, text, kapitel: 'getriebe', quelle: 'Machine World Kap. 4.6, Seiten von Elias, 10.12.2026', datum: '2026-12-10', ...o,
});
const T1 = 'Getriebe: Aufgaben und Einteilung', T2 = 'Ungleichförmige Getriebe';
export const WISSEN: Wissen[] = [
  w('mw-getriebe-aufgaben', T1, 'merksatz', 'Was ein Getriebe anpasst',
    'Getriebe sitzen zwischen Antrieb und Arbeitsmaschine. Sie ändern Drehzahl, Drehmoment, Drehrichtung, Bewegungsart (Drehen wird Schieben) oder Achsrichtung. Oder sie überbrücken einen Achsabstand. Leistung gewinnen sie nie.'),
  w('mw-einteilung', T1, 'merksatz', 'Einteilung der Rädergetriebe', '<b>Zahnradgetriebe:</b> Stirnrad, Kegelrad, Schnecke, Schraubenrad, Spezialgetriebe. <b>Hüllgetriebe:</b> Riemen oder Kette läuft um die Räder. <b>Reibradgetriebe:</b> Räder werden aneinandergepresst, die Reibung überträgt die Kraft.'),
  w('mw-energieuebertragung', T1, 'begriff', 'Mechanisch, pneumatisch, hydraulisch',
    '<b>Mechanisch:</b> über feste Teile wie Räder, Spindeln, Riemen. <b>Pneumatisch:</b> mit Druckluft, schnell, keine Rückleitung. Für Spann- und Transporteinrichtungen. <b>Hydraulisch:</b> mit Drucköl, sehr grosse Kräfte, Öl fliesst zurück. Für Werkzeugspannung und Tischklemmung.', { bild: 'mw-hydraulisch' }),
  w('mw-gleichfoermig', T2, 'begriff', 'Gleichförmig und ungleichförmig',
    'Der Antrieb dreht konstant. Gleichförmig: Der Abtrieb ist auch konstant (Zahnräder, Riemen, Ritzel mit Zahnstange). Ungleichförmig: Er wird schneller und langsamer oder steht kurz still (Bügelsäge, Scheibenwischer, Nocken, Malteserkreuz).', { bild: 'mw-verlauf' }),
  w('mw-malteserkreuz', T2, 'formel', 'Malteserkreuz',
    'Pro Umdrehung des Treibers dreht das Kreuz um einen Schlitz weiter. Der Zapfen tritt tangential in den Schlitz ein, darum gibt es keinen Schlag. Dazwischen sperrt die runde Scheibe das Kreuz. Der Treiber dreht während des Schaltens um 180° − 360° : z.', { formel: 'β = 360° : z', bild: 'mw-malteser' }),
  w('mw-kurbeltrieb', T2, 'formel', 'Kurbeltrieb: Hub und mittlere Geschwindigkeit',
    'Der Hub ist doppelt so gross wie der Kurbelradius. Pro Umdrehung fährt der Kolben hin und zurück, also zweimal den Hub. In den Endlagen ist v = 0. Einheiten: s in m und n in 1/min gibt m/min.', { formel: 's = 2 · r; v_m = 2 · s · n', bild: 'mw-kurbel' }),
  w('mw-drehzahlbild', 'Getriebedarstellung', 'bild', 'Drehzahlbild mit drei Wellen',
    'Wellen waagrecht, Drehzahl nach rechts. Jeder Strich ist ein Radpaar. Senkrecht: i = 1. Nach rechts: ins Schnelle. Nach links: ins Langsame. Beispiel: n_a = 100/min gibt auf Welle III 100, 140, 200 und 280/min.', { bild: 'mw-drehzahlbild' }),
  w('mw-drehzahlen-zaehlen', 'Getriebedarstellung', 'formel', 'Anzahl schaltbarer Drehzahlen',
    'Zähle zwischen zwei Wellen die möglichen Radpaare und multipliziere. Beispiel mit fünf Wellen: 3 · 2 · 1 · 2 = 12 Drehzahlen. Ein einzelnes Paar zählt als 1.', { formel: 'Z = Z_1 · Z_2 · Z_3', bild: 'mw-zwoelf' }),
  w('mw-reibrad-arten', 'Stufenlose Getriebe', 'bild', 'Bauarten von Reibradgetrieben',
    'A: Rad läuft auf einer Scheibe. B: Rolle zwischen zwei Kegeln. C: Kugel zwischen zwei Scheiben. D: Motor mit kegeliger Reibscheibe, ohne Zähne. Immer wird ein wirksamer Durchmesser verstellt, auch im Lauf. Kraftschlüssig: Bei Überlast rutscht es.', { bild: 'mw-reibarten' }),
  w('mw-planeten-vorteile', 'Planetengetriebe', 'merksatz', 'Planetengetriebe: Vor- und Nachteile',
    'Vorteile: grosses Drehmoment bei wenig Platz und Gewicht, weil mehrere Planetenräder tragen. An- und Abtrieb liegen auf einer Achse. Nachteile: viele genaue Teile, darum teuer.'),
  w('mw-vorschub', 'Übersetzung und Getriebe', 'formel', 'Vorschub mit Ritzel und Zahnstange',
    'Pro Umdrehung schiebt das Ritzel die Zahnstange um seinen Teilkreisumfang weiter. Beispiel: m = 4 mm, z = 20, n = 0,5/min gibt 125,7 mm/min.', { formel: 'v_f = π · m · z · n', bild: 'mw-vorschub', kapitel: 'uebersetzung' }),
];
export const BILDER: Record<string, () => SVGSVGElement> = {
  'mw-hydraulisch': () => B.energie('hydraulisch'),
  'mw-verlauf': () => B.verlauf(['konstant', 'kurbel', 'malteser'], ['Zahnstange', 'Bügelsäge', 'Malteserkreuz']),
  'mw-malteser': () => B.malteser(6),
  'mw-kurbel': () => B.kurbel({ r: 'r', s: 'Hub s' }),
  'mw-drehzahlbild': () => B.drehzahlbild(100, [[[45, 45], [60, 30]], [[48, 48], [56, 40]]]),
  'mw-zwoelf': () => B.drehzahlStufen([3, 2, 1, 2]),
  'mw-reibarten': () => B.reibArten(['scheibe', 'kegel', 'kugel', 'kegelrad'], { pfeil: true }),
  'mw-vorschub': () => B.vorschub({ z1: 1, n1: 40, z2: 80, z3: 20, m: 4 }),
};
