// Einträge für «Nachschlagen» und deren Bilder zum Kapitel «Werkstoffe: Übersicht und Eigenschaften».
// Eigene Worte, kein Buchtext. Quellen: FK S. 332–339, 345–348, 409–410; TB S. 124–127, 413–425.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';
import { SCHUTZ, ABFALL } from './daten';

const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema: 'Werkstoffe: Übersicht und Eigenschaften', art, titel, text, quelle: `${quelle}, 12.12.2026`, datum: '2026-12-12', kapitel: 'grundlagen', ...extra,
});

export const WISSEN: Wissen[] = [
  w('wg-einteilung', 'bild', 'Einteilung der Werkstoffe',
    'Drei Hauptgruppen: Metalle (Eisenwerkstoffe: Stähle unter 2 % C, Gusseisen über 2 % C; NE-Metalle: Schwermetalle über 5 kg/dm³ wie Cu, Zn, Ni, Pb und Leichtmetalle Al, Mg, Ti), Nichtmetalle (natürlich: Holz, Gestein; künstlich: Kunststoffe, Glas, Keramik) und Verbundwerkstoffe (GFK, Hartmetall). Werkstoffe werden aus Rohstoffen gewonnen, als Halbzeug gehandelt und zum Werkstück gefertigt. Hilfsstoffe (Kühlschmierstoff, Schmieröl) und Energie braucht man zum Fertigen.',
    'FK S. 332–333', { bild: 'wg-einteilung' }),
  w('wg-stoffwerte', 'formel', 'Stoffwerte (Auswahl)',
    'TB S. 124–125: Aluminium ρ 2,7, Schmelzen 659 °C, q 356 kJ/kg, λ 204, c 0,94, ρ_20 0,028, α 0,000 023 8. Kupfer 8,96, 1083 °C, 213, 384, 0,39, 0,0179, 0,000 016 8. Stahl unlegiert 7,85, ≈ 1500 °C, 205, 48 … 58, 0,49, 0,14 … 0,18, 0,000 011 9. Titan 4,5, 1670 °C, 88, 15,5, 0,52, 0,42, 0,000 009. FK S. 335 rundet: Stahl 7,8, Cu 8,9, Al 658 °C, W 3387 °C. Leitfähigkeit in % von Cu: Ag 106, Cu 100, Al 62, Zn 29, Stahl 17, Pb 8.',
    'TB S. 124–125, FK S. 335', { bild: 'wg-stoffwerte', formel: 'ρ = m : V · Δl = α · l_1 · Δt · Q = c · m · Δt' }),
  w('wg-mechanisch', 'formel', 'Mechanisch-technologische Eigenschaften',
    'Elastisch (federt zurück), plastisch (bleibt verformt), elastisch-plastisch (Baustahl bei starkem Biegen). Zäh (verformt sich, bevor er bricht, Mass: Kerbschlagarbeit in J), spröde (zerspringt), hart (Widerstand gegen Eindrücken). Beanspruchungen: Zug, Druck, Biegung, Scherung, Verdrehung (Torsion), Knickung. Zugversuch: R_e = F_e : S_0, R_m = F_m : S_0, Dehnung ε = ΔL : L_0 · 100 %, Bruchdehnung A = ΔL_Br : L_0 · 100 %.',
    'FK S. 336–337', { bild: 'wg-zugprobe', formel: 'R_m = F_m : S_0' }),
  w('wg-fertigung', 'begriff', 'Fertigungs- und chemisch-technologische Eigenschaften',
    'Giessbarkeit (Gusseisen, Al-Guss, CuZn, Zn-Guss), Umformbarkeit (kohlenstoffarmer Stahl, Al- und Cu-Knet; Guss nicht umformbar), Zerspanbarkeit (unlegierter Stahl, Gusseisen, Al gut; zähes Cu, nichtrostender Stahl, Ti, gehärteter Stahl schwierig), Schweissbarkeit (Stahl mit wenig C), Härtbarkeit (die meisten Stähle). Chemisch: Korrosionsverhalten, Zunderbeständigkeit, Brennbarkeit. Werkstoffwahl: Funktion, Kosten, Umwelt.',
    'FK S. 334, 338–339'),
  w('wg-hochofen', 'bild', 'Hochofen und Roheisen',
    'Der Hochofen wird schichtweise mit Erz, Zuschlägen und Koks beschickt. Heissluft lässt einen Teil des Kokses verbrennen (Wärme), der Rest reduziert das Erz zu Eisen. Zuschläge binden die erdigen Teile zu Schlacke. Unten sammelt sich flüssiges Roheisen (etwa 4 % C, dazu Si, Mn, S, P), darüber die Schlacke. Abstich in Abständen. Oben entweicht Gichtgas.',
    'FK S. 345–346', { bild: 'wg-hochofen' }),
  w('wg-stahl', 'bild', 'Stahlherstellung',
    'Frischen: C senken, Begleitstoffe entfernen. Sauerstoffaufblas-Verfahren im Konverter: Schrott und Roheisen einfüllen, Sauerstoff mit 8 bis 12 bar aufblasen, Kalk bildet Schlacke, Stahl abstechen, Schlacke abgiessen. Kombiniertes Verfahren: zusätzlich Gas durch den Boden (heute meist). Elektrostahl: Lichtbogenofen bis 3500 °C, vor allem Schrott. Nachbehandlung: Desoxidation (Si, Al), Vakuum-Entgasung, Spülgas (Argon), Umschmelzen. Vergiessen meist im Strangguss, dann Walzen zu Halbzeug.',
    'FK S. 346–348', { bild: 'wg-konverter' }),
  w('wg-ghs', 'bild', 'GHS-Piktogramme',
    'Rote Raute mit schwarzem Symbol. GHS01 explodierende Bombe (explosionsgefährlich), GHS02 Flamme (leicht-/hochentzündlich), GHS03 Flamme über einem Kreis (brandfördernd), GHS04 Gasflasche (komprimierte Gase), GHS05 Ätzwirkung (ätzend), GHS06 Totenkopf (giftig), GHS07 Ausrufezeichen (gesundheitsgefährdend, Reizung), GHS08 Gesundheitsgefahr (u. U. krebsauslösend), GHS09 Umwelt. Signalwort «Gefahr» bei gravierenden, «Achtung» bei geringeren Risiken.',
    'TB S. 415', { bild: 'wg-ghs' }),
  w('wg-hp', 'merksatz', 'H-Sätze und P-Sätze',
    'H-Sätze = Gefahrenhinweise: H2.. physikalisch (H220 extrem entzündbares Gas), H3.. Gesundheit (H314 schwere Verätzungen), H4.. Umwelt (H400). P-Sätze = Sicherheitshinweise: P1.. allgemein, P2.. Prävention (P280 Schutzhandschuhe …), P3.. Reaktion, P4.. Aufbewahrung (P403 gut belüfteter Ort), P5.. Entsorgung. Hersteller liefern das Sicherheitsdatenblatt, der Betrieb schreibt eine Betriebsanweisung.',
    'TB S. 414–418'),
  w('wg-schutz', 'bild', 'Rangfolge der Schutzmassnahmen',
    `GefStoffV: ${SCHUTZ.map((x, i) => `${i + 1}. ${x}`).join(', ')}. Vor jedem neuen Stoff prüfen, ob er durch einen weniger gefährlichen ersetzt werden kann. Sicherheitszeichen: Verbot rot rund, Gebot blau rund, Warnung gelb Dreieck, Rettung grün Rechteck, Brandschutz rot Rechteck.`,
    'TB S. 414, 421', { bild: 'wg-schutz' }),
  w('wg-umwelt', 'bild', 'Umwelt und Recycling',
    `Energie für 1 t aus Erz / aus Schrott (kWh): Stahl 4300 / 1670, Aluminium 16 000 / 2000, Kupfer 13 500 / 1730. Stahl wird fast zu 100 % recycelt, Cu und Al zu etwa 75 %. Sortenrein sammeln. Giftig: Blei und Cadmium (Löten, Feinstaub absaugen). Kühlschmierstoffe, Öle und Chemikalien nie in Kanalisation, Gewässer oder Boden. Abfall-Rangfolge: ${ABFALL.join(', ')}.`,
    'FK S. 339, 409–410, TB S. 420', { bild: 'wg-energie' }),
];

/** Bildname (Feld `bild` im Wissen) → Funktion. */
export const BILDER: Record<string, () => SVGSVGElement> = {
  'wg-einteilung': () => B.einteilung(),
  'wg-stoffwerte': () => B.stoffTabelle(['Al', 'Cu', 'St', 'Ti', 'PS'], ['rho', 'lambda', 'c', 'r20']),
  'wg-zugprobe': () => B.zugprobe(),
  'wg-hochofen': () => B.hochofen(),
  'wg-konverter': () => B.konverter(1),
  'wg-ghs': () => B.ghsReihe(['GHS01', 'GHS02', 'GHS03', 'GHS04']),
  'wg-schutz': () => B.rangfolge('Rangfolge der Schutzmassnahmen', SCHUTZ),
  'wg-energie': () => B.energie(),
};
