// Kapitel «Werkstoffe: Übersicht und Eigenschaften» (Buchpaket P55, 12.12.2026).
// Quellen: FK S. 332–339, 345–348, 409–410; TB S. 51, 124–127, 413–425. Eigene Worte, kein Buchtext.
// Vertiefung an anderer Stelle: Physik › Wärme (Dehnung, Wärmemenge), Elektro › Grundgrössen (R = ρ · l : A),
// Werkstoff › Festigkeitslehre (Spannung, Sicherheit), Werkstoff › NE-Metalle (Dichte, Masse).
import type { Begriff, Kapitel } from '../../../core/types';
import { eq, l, v } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';
import { SCHUTZ } from './daten';

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });

const BEGRIFFE: Begriff[] = [
  q('Wie heissen die drei Hauptgruppen der Werkstoffe?', 'Metalle, Nichtmetalle, Verbundwerkstoffe', 'Metalle: Eisenwerkstoffe und NE-Metalle. Nichtmetalle: natürliche (Holz, Gestein) und künstliche (Kunststoffe, Glas, Keramik).',
    { bild: () => B.einteilung() }),
  q('Wie heissen Stoffe wie Kühlschmierstoff, Schmieröl oder Schutzgas, die beim Fertigen helfen, aber nicht im Werkstück bleiben?', 'Hilfsstoffe', 'Dazu kommt Energie, z. B. Strom für den Antrieb der Maschine.', { bild: () => B.rohstoffKette() }),
  q('Wie heisst der Quotient aus Masse und Volumen?', 'Dichte ρ', 'ρ = m : V in kg/dm³ (= g/cm³ = t/m³), Gase in kg/m³. Anschaulich: Masse eines Würfels mit 1 dm Kante.',
    { bsp: 'Wasser 1,0, Aluminium 2,7, Stahl 7,85, Kupfer 8,96, Blei 11,3 kg/dm³ (TB).', falle: 'Die FK rundet: Stahl 7,8, Kupfer 8,9.' }),
  q('Welcher Stoffwert gibt die Längenänderung eines 1 m langen Körpers bei 1 °C Temperaturänderung an?', 'Längenausdehnungskoeffizient α', 'Δl = α · l_1 · Δt. Einheit 1/°C oder 1/K.', { bsp: 'Stahl 0,000 011 9, Aluminium 0,000 023 8 1/°C (TB S. 124–125).', bild: () => B.dehnStab() }),
  q('Wie heisst die Fähigkeit eines Stoffes, Wärmeenergie in sich zu leiten?', 'Wärmeleitfähigkeit', 'Formelzeichen λ in W/(m · K). Hoch bei Kupfer und Aluminium, niedrig bei Kunststoff, Glas, Luft (Wärmedämmung).'),
  q('Wie nennt man Stoffe, die den elektrischen Strom nicht leiten?', 'Isolierwerkstoffe', 'Kunststoffe, Keramik, Glas. Gute Leiter: Silber, Kupfer, Aluminium.'),
  q('Wie heisst eine Verformung, die nach dem Entlasten ganz zurückgeht?', 'elastische Verformung', 'Beispiel: Sägeblatt, Feder. Bleibt die Verformung: plastisch (Blei). Beides: elastisch-plastisch (Baustahl).',
    { bild: () => B.verformung('elastisch') }),
  q('Wie heisst die Zugspannung, bei der ein Probestab sich stark zu verlängern beginnt?', 'Streckgrenze R_e', 'R_e = F_e : S_0 in N/mm². Grenze der Belastung ohne wesentliche bleibende Verformung.', { bsp: 'S235JR: R_e ≈ 235 N/mm².', bild: () => B.zugprobe() }),
  q('Wie heisst die Spannung bei der grössten Zugkraft im Zugversuch?', 'Zugfestigkeit R_m', 'R_m = F_m : S_0 in N/mm². Höchste Zugspannung, die im Werkstoff herrschen kann.', { bsp: 'S235JR: R_m ≈ 360 N/mm².' }),
  q('Wie heisst die bleibende Dehnung eines Probestabs nach dem Bruch?', 'Bruchdehnung A', 'A = ΔL_Br : L_0 · 100 %. Mass für die grösstmögliche Dehnung.', { bild: () => B.zugprobe({ bruch: true, dL: 'ΔL_Br' }) }),
  q('Wie nennt man Werkstoffe, die bei schlagartiger Belastung in Bruchstücke zerspringen?', 'spröde', 'Keramik, Glas, einige Gusseisen, falsch gehärteter Stahl. Gegenteil: zäh (Baustahl).', { falle: 'Hart heisst nicht spröde: Hartmetall ist hart, aber durch das Bindemetall zäh.' }),
  q('Wie heissen Eigenschaften wie Giessbarkeit, Umformbarkeit, Zerspanbarkeit und Schweissbarkeit?', 'fertigungstechnische Eigenschaften', 'Sie sagen, wie gut sich ein Werkstoff mit einem Verfahren bearbeiten lässt.'),
  q('Wie heisst die Zerstörung eines Werkstoffs von der Oberfläche aus durch chemische oder elektrochemische Vorgänge?', 'Korrosion', 'Unlegierter Stahl rostet an feuchter Luft. Schutz: Anstrich, Beschichtung, nichtrostender Stahl.'),
  q('Wie heisst der Ofen, in dem Eisenerz mit Koks zu Roheisen reduziert wird?', 'Hochofen', 'Schichtweise beschickt mit Erz, Koks und Zuschlägen. Unten Heissluft, Abstich von Roheisen und Schlacke.', { bild: () => B.hochofen() }),
  q('Wie heisst das Senken des Kohlenstoffgehalts und Entfernen der Begleitstoffe beim Weg vom Roheisen zum Stahl?', 'Frischen', 'Roheisen hat etwa 4 % C, Stahl unter 2 %. Verfahren: Sauerstoffaufblas-, kombiniertes Blas-, Elektrostahl-Verfahren.', { bild: () => B.konverter(1) }),
  q('Wie heisst das Gefäss, in dem Sauerstoff auf flüssiges Roheisen geblasen wird?', 'Konverter', 'Umwandlungsgefäss: beschicken, aufrichten und blasen, Stahl abstechen, Schlacke abgiessen.', { bild: () => B.konverter(0) }),
  q('Wie heisst das Vergiessen von flüssigem Stahl zu einem endlosen Strang in einer gekühlten Kupferkokille?', 'Strangguss', 'Stränge nahe am Fertigprofil, wenig Walzgänge, feines Gefüge. Hat den Blockguss weitgehend verdrängt.', { bild: () => B.stahlweg({ frage: undefined }) }),
  q('Wie heisst das weltweit einheitliche System zur Kennzeichnung von Gefahrstoffen mit roter Raute?', 'GHS (Global Harmonisiertes System)', 'Neun Piktogramme GHS01 bis GHS09, Signalwort, H-Sätze, P-Sätze. In Europa: CLP-Verordnung.', { bild: () => B.ghsTafel() }),
  q('Welches Signalwort steht auf einem Etikett für die schweren Risiken?', 'Gefahr', '«Achtung» weist auf geringere Risiken hin.', { falle: 'Gasflasche allein (Argon, Stickstoff): «Achtung». Acetylen mit Flamme und Gasflasche: «Gefahr».' }),
  q('Wie heissen die Hinweise mit H und drei Ziffern auf einem Gefahrstoff-Etikett?', 'Gefahrenhinweise (H-Sätze)', 'H2.. physikalische Gefahren, H3.. Gesundheitsgefahren, H4.. Umweltgefahren. P-Sätze = Sicherheitshinweise.', { bsp: 'H225: Flüssigkeit und Dampf leicht entzündbar.' }),
  q('Was steht in der Rangfolge der Schutzmassnahmen ganz zuletzt?', 'persönliche Schutzausrüstung (PSA)', 'Vorher: Freisetzung verhindern, an der Entstehungsstelle absaugen, Raum belüften.', { bild: () => B.rangfolge('Rangfolge der Schutzmassnahmen', SCHUTZ) }),
  q('Wie heisst das Aufarbeiten und Wiederverwenden von Werkstoffabfällen?', 'Recycling', 'Stahl fast 100 %, Kupfer und Aluminium etwa 75 %. Aluminium aus Schrott braucht nur etwa 1/8 der Energie.', { bild: () => B.energie() }),
];

export const wsGrundlagen: Kapitel = {
  id: 'grundlagen',
  title: 'Werkstoffe: Übersicht und Eigenschaften',
  kurz: 'Werk- und Hilfsstoffe, physikalische, mechanische, fertigungs- und chemisch-technologische Eigenschaften, Stoffwerte, Hochofen und Stahlherstellung, Gefahrstoffe (GHS, H- und P-Sätze), Umwelt und Recycling',
  formeln: [
    { name: 'Dichte', f: eq(`ρ = m : ${v('V')}`), g: 'ρ in kg/dm³ = g/cm³ = t/m³; Gase in kg/m³ (Luft 1,29). FK S. 335, Werte TB S. 124–125' },
    { name: 'Thermische Längenausdehnung', f: eq(`${l('Δl')} = α · ${l('l_1')} · Δt`), g: 'FK schreibt Δl = l_1 · α · Δt, TB α_1 · l_1 · Δt. α in 1/°C, Stahl 0,000 011 9. Mehr: Physik › Wärme' },
    { name: 'Wärmemenge', f: eq(`${v('Q')} = c · m · Δt`), g: 'c in kJ/(kg · K) aus TB S. 124–125 (Stahl 0,49, Al 0,94, Wasser 4,18). TB S. 51' },
    { name: 'Schmelzwärme', f: eq(`${v('Q')} = q · m`), g: 'q in kJ/kg (Al 356, Cu 213, Pb 24,3). Temperatur bleibt beim Schmelzen gleich' },
    { name: 'Leiterwiderstand', f: eq('R = ρ_20 · l : A'), g: 'ρ_20 in Ω · mm²/m (Cu 0,0179, Al 0,028), l in m, A in mm². FK: Leitfähigkeit Ag 106 %, Cu 100 %, Al 62 %' },
    { name: 'Zugspannung', f: eq('σ_z = F : S_0'), g: 'N/mm². S_0 = Anfangsquerschnitt. FK S. 337' },
    { name: 'Streckgrenze, Zugfestigkeit', f: eq('R_e = F_e : S_0') + ' · ' + eq('R_m = F_m : S_0'), g: 'S235JR: R_e ≈ 235, R_m ≈ 360 N/mm²' },
    { name: 'Dehnung, Bruchdehnung', f: eq('e = ΔL : L_0 · 100 %') + ' · ' + eq('A = ΔL_Br : L_0 · 100 %'), g: 'immer auf die Anfangslänge L_0 bezogen. e nach TB S. 205, FK schreibt ε (bisheriges Zeichen)' },
    { name: 'Roheisen → Stahl', f: eq('Roheisen ≈ 4 % C → Stahl < 2 % C'), g: 'Frischen: C senken, Si, Mn, S, P entfernen (FK S. 345–346)' },
    { name: 'Energie beim Recycling', f: eq('Ersparnis = (W_primär − W_Rec) : W_primär · 100 %'), g: 'kWh je t (FK S. 409): Stahl 4300/1670, Al 16 000/2000, Cu 13 500/1730' },
  ],
  karten: [
    { id: 'einteilung', title: 'Werkstoffe und Hilfsstoffe einteilen', ziel: 'Du ordnest Werkstoffe in Gruppen und unterscheidest Werkstoff, Hilfsstoff und Energie.' },
    { id: 'physik', title: 'Physikalische Eigenschaften und Stoffwerte', ziel: 'Du liest Stoffwerte aus der Tabelle und rechnest mit Dichte, Ausdehnung, Wärme und Widerstand.', hilfreich: ['einteilung'] },
    { id: 'mechanik', title: 'Mechanisch-technologische Eigenschaften', ziel: 'Du unterscheidest elastisch, plastisch, zäh, spröde, hart und rechnest R_e, R_m und A.' },
    { id: 'fertigung', title: 'Fertigung, Korrosion und Werkstoffwahl', ziel: 'Du kennst Giess-, Umform-, Span-, Schweiss- und Härtbarkeit und wählst den passenden Werkstoff.', hilfreich: ['physik', 'mechanik'] },
    { id: 'stahl', title: 'Roheisen und Stahlherstellung', ziel: 'Du beschreibst Hochofen, Frischen im Konverter und Elektroofen, Nachbehandlung und Strangguss.' },
    { id: 'gefahr', title: 'Gefahrstoffe und Kennzeichnung', ziel: 'Du deutest GHS-Piktogramme, Signalwörter, H- und P-Sätze und kennst die Rangfolge der Schutzmassnahmen.' },
    { id: 'umwelt', title: 'Umwelt und Recycling', ziel: 'Du rechnest die Energieersparnis beim Recycling und entsorgst Werk- und Hilfsstoffe richtig.', hilfreich: ['gefahr'] },
  ],
  erkl: {
    lesen: [
      'Weisse Blätter: Rechen- und Übersichtsbilder. Blau = Längen und Werte, Magenta = Kräfte und das gesuchte «?».',
      'Dunkelblaue Blätter (Blueprint): Hochofen und Konverter. Leuchtende Strahlen = Stoffströme (Roheisen, Gas, Sauerstoff).',
      'GHS-Piktogramme: rote Raute, schwarzes Symbol. Darunter Code oder Buchstabe.',
      'Etikett: Name, Piktogramme, Signalwort (rot), H-Sätze, P-Sätze (grau).',
    ],
    alltag: 'Eine Pfanne hat einen Boden aus Stahl oder Alu (leitet Wärme) und einen Griff aus Kunststoff (dämmt). Jeder Werkstoff wurde wegen einer Eigenschaft gewählt.',
    falle: 'Brennbar (Flamme, GHS02) und brandfördernd (Flamme über Kreis, GHS03) verwechseln. Und R_e mit R_m: R_e = Beginn des Streckens, R_m = grösste Kraft.',
    test: 'ρ = m : V. Δl = α · l_1 · Δt. R_e = F_e : S_0, R_m = F_m : S_0. Hochofen = Reduktion, Konverter = Frischen. GHS: neun Piktogramme, Signalwort Gefahr oder Achtung.',
  },
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
