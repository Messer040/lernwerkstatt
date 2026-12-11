// Einträge für «Nachschlagen» und deren Bilder zum Kapitel «Stahl und Gusseisen: Bezeichnungen».
// Eigene Worte, kein Buchtext. Quellen: TB S. 128–147, 171–174; FK S. 349–361; NA S. 311–320, 344–345.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema: 'Stahl und Gusseisen: Bezeichnungen', art, titel, text, quelle: `${quelle}, 11.12.2026`, datum: '2026-12-11', kapitel: 'bezeichnung', ...extra,
});

export const WISSEN: Wissen[] = [
  w('bz-einteilung', 'bild', 'Einteilung der Stähle',
    'Nach der Zusammensetzung: unlegierte Stähle (kein Element erreicht den Grenzwert), andere legierte Stähle und nichtrostende Stähle (Cr ≥ 10,5 %, C ≤ 1,2 %). Nach der Güte: Qualitätsstähle und Edelstähle. Edelstähle sind reiner und genauer zusammengesetzt und sprechen sicher auf eine Wärmebehandlung an. «Edelstahl» heisst nicht «rostfrei».',
    'TB S. 128, FK S. 352, NA S. 311–312', { bild: 'bz-einteilung' }),
  w('bz-grenzwerte', 'merksatz', 'Grenzwerte unlegiert / legiert (Auswahl)',
    'Mn 1,65 %, Si 0,60 %, Cr, Ni, Co, W, Al je 0,30 %, Cu und Pb 0,40 %, V 0,10 %, Mo 0,08 %, Ti 0,05 %. Erreicht ein Element seinen Grenzwert, ist der Stahl legiert.', 'TB S. 128, FK S. 352, NA Tab. 311/1'),
  w('bz-verwendung', 'formel', 'Kurzname nach Verwendung',
    'Kennbuchstabe + Zahl + Zusatzsymbole. S Stahlbau, E Maschinenbau, P Druckbehälter, L Leitungsrohre, B Betonstahl (Zahl = R_e); R Schiene (Zahl = Härte HBW); Y Spannstahl (Zahl = R_m); D und H Flacherzeugnisse. Kerbschlagarbeit: J = 27 J, K = 40 J, L = 60 J; R = +20 °C, 0 = 0 °C, 2 = −20 °C.',
    'TB S. 131–132, FK S. 349, NA S. 314, 317', { formel: 'S235JR = Stahlbau, R_e = 235 N/mm², 27 J bei +20 °C', bild: 'bz-kerb' }),
  w('bz-chemie', 'formel', 'Kurzname nach Zusammensetzung: vier Gruppen',
    'Unlegiert mit Mn unter 1 %: C + Kennzahl (C45E). Niedriglegiert, Automatenstähle und unlegiert mit Mn ab 1 %: Kennzahl + Elemente + Zahlen mit Faktor (42CrMo4). Hochlegiert (ein Element ab 5 %): X + Kennzahl + Elemente + Gehalte in % (X5CrNi18-10). Schnellarbeitsstahl: HS + W-Mo-V-Co in % (HS6-5-2-5).',
    'TB S. 133–134, FK S. 350, NA S. 315–316', { formel: 'C-Gehalt = Kennzahl : 100', bild: 'bz-42crmo4' }),
  w('bz-faktoren', 'formel', 'Faktoren für Legierungsgehalte',
    'Nur bei niedriglegierten Stählen: Gehalt = Zahl : Faktor. 4: Cr, Co, Mn, Ni, Si, W. 10: Al, Be, Cu, Mo, Nb, Pb, Ta, Ti, V, Zr. 100: C, Ce, N, P, S. 1000: B. Die Fachkunde (S. 350) und der Normen-Auszug (S. 315) listen etwas weniger Elemente, die Faktoren sind gleich.',
    'TB S. 133', { formel: 'Gehalt = Zahl im Namen : Faktor', bild: 'bz-faktoren' }),
  w('bz-zusatz', 'merksatz', 'Zusatzsymbole mit Pluszeichen',
    'Für das Erzeugnis, mit + angehängt: +A weichgeglüht, +N normalgeglüht, +QT vergütet, +C kaltverfestigt, +AR wie gewalzt, +U unbehandelt, +Z feuerverzinkt. Sie gehen auch an die Werkstoffnummer: 42CrMo4+QT = 1.7225+QT. Bei C-Stählen ohne +: E max. S-Gehalt, R S-Bereich, U für Werkzeuge.',
    'TB S. 131–134, FK S. 351, NA Tab. 313/1'),
  w('bz-nummer', 'bild', 'Werkstoffnummer von Stahl',
    '1 = Stahl, dann zwei Ziffern Stahlgruppe, dann Zählnummer (ohne weitere Bedeutung). 00–07 und 90–97 unlegierte Qualitätsstähle, 10–18 unlegierte Edelstähle, 08/09/98/99 legierte Qualitätsstähle, 20–89 legierte Edelstähle. Beispiele: 07 Automatenstähle, 32 Schnellarbeitsstahl mit Co, 33 ohne Co, 40–45 nichtrostend, 85 Nitrierstähle. Achtung: Die Fachkunde S. 351 vertauscht 32 und 33.',
    'TB S. 130, FK S. 351, NA S. 319', { bild: 'bz-nummer', formel: '1.7225 = 42CrMo4' }),
  w('bz-guss', 'bild', 'Kurznamen von Gusseisen',
    'EN-GJ + Grafitform + Werte. L lamellar (Grauguss), S kugelig, M Temperkohle (MW entkohlend geglüht = weiss, MB nicht entkohlend = schwarz), V vermicular, N grafitfrei. Erste Zahl = R_m in N/mm², zweite = Bruchdehnung A in %. HB215 = Härte statt Festigkeit. C = Probe aus dem Gussstück, W = schweissgeeignet. Der Normen-Auszug schreibt «Graphit».',
    'TB S. 171, FK S. 358, NA S. 345', { formel: 'EN-GJS-400-18: R_m = 400 N/mm², A = 18 %', bild: 'bz-gjs' }),
  w('bz-gussnummer', 'formel', 'Werkstoffnummer von Gusseisen',
    '5. = Gusseisen, dann Grafit (1 lamellar, 2 vermicular, 3 kugelig, 4 Temperkohle, 5 grafitfrei), Matrix (1 Ferrit, 2 Ferrit/Perlit, 3 Perlit, 4 Ausferrit, 5 Austenit, 6 Ledeburit) und Kennziffer 00–99 (höher = fester). Beispiel 5.1305: lamellar, Perlit, 05.',
    'TB S. 171, FK S. 358', { formel: '5.3100 = Kugelgrafit, Ferrit, Kennziffer 00' }),
  w('bz-grafit', 'bild', 'Grafitform bestimmt die Eigenschaften',
    'Lamellen wirken wie innere Kerben: Grauguss ist spröde (A ≈ 1 %), dämpft aber Schwingungen, gleitet gut und ist gut zerspanbar. Seine Druckfestigkeit ist ein Mehrfaches der Zugfestigkeit (TB: etwa 3-fach, FK: etwa 4-fach). Kugelgrafit hat kaum Kerbwirkung: fest und zäh, fast wie Stahlguss. Temperguss ist ebenfalls zäh.',
    'TB S. 172–173, FK S. 359–360', { bild: 'bz-grafit' }),
  w('bz-stahlguss', 'merksatz', 'Stahlguss',
    'In Formen gegossener Stahl. Vor den Stahl-Kurznamen kommt ein G: GE240, G34CrMo4, GX4CrNiMo16-5-1. Die Werkstoffnummer bleibt im Stahl-System 1.xxxx. Für hoch belastete Gussteile wie Turbinengehäuse, Pressenständer, Kranhaken.',
    'TB S. 172, 174, FK S. 361, NA S. 344'),
  w('bz-sorten', 'begriff', 'Stahlsorten und Verwendung',
    'Baustahl (S235JR): Träger, Schweisskonstruktionen. Einsatzstahl (16MnCr5): Zahnräder, harter Rand. Vergütungsstahl (42CrMo4): Wellen, fest und zäh. Nitrierstahl (31CrMoV9): dünne harte Schicht. Automatenstahl (11SMnPb30): kurze Späne. Kaltarbeitsstahl bis 200 °C (X153CrMoV12), Warmarbeitsstahl bis 400 °C (X38CrMoV5-3), Schnellarbeitsstahl bis 600 °C (HS6-5-2-5). Nichtrostend (X5CrNi18-10): Lebensmittel.',
    'TB S. 136–147, FK S. 353–354', { bild: 'bz-bauteil' }),
];

/** Bildname (Feld `bild` im Wissen) → Funktion. */
export const BILDER: Record<string, () => SVGSVGElement> = {
  'bz-einteilung': () => B.einteilung(),
  'bz-kerb': () => B.kerbTafel(),
  'bz-42crmo4': () => B.kurzname('42CrMo4+QT'),
  'bz-faktoren': () => B.faktorTafel(),
  'bz-nummer': () => B.nummer('1.7225'),
  'bz-gjs': () => B.gussname('EN-GJS-400-18'),
  'bz-grafit': () => B.grafitTafel(['L', 'S', 'M'], { namen: true }),
  'bz-bauteil': () => B.bauteil('zahnrad', { werkstoff: '16MnCr5' }),
};
