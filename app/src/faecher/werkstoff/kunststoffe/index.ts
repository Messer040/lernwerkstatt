// Kapitel «Kunststoffe und Verbundwerkstoffe» (Buchpaket P49, 12.12.2026).
// Quellen: FK S. 369–370, 384–396; TB S. 124, 192–202; NA S. 365–370. Eigene Worte, kein Buchtext.
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });

const BEGRIFFE: Begriff[] = [
  q('Wie heissen Kunststoffe aus fadenförmigen, unvernetzten Makromolekülen, die beim Erwärmen weich werden?', 'Thermoplaste', 'Warm umformbar, schweissbar, gut recycelbar. Amorph oder teilkristallin. Beispiele: PE, PP, PVC, PA, POM, PC.',
    { bild: () => B.molekuele('amorph'), merk: 'thermo = Wärme: wird warm weich.' }),
  q('Wie heissen Kunststoffe aus engmaschig vernetzten Makromolekülen, die bei Wärme hart bleiben?', 'Duroplaste', 'Nicht umformbar, nicht schweissbar. Zersetzen sich, ohne weich zu werden. Auch «Harze» oder aushärtbare Kunststoffe. NA: Duromere.',
    { bild: () => B.molekuele('duro'), bsp: 'EP, UP, PF, MF' }),
  q('Wie heissen gummielastische Kunststoffe aus weitmaschig vernetzten Makromolekülen?', 'Elastomere', 'Lassen sich mehrere hundert Prozent elastisch dehnen. Nicht schweissbar. Umgangssprache: Gummi.',
    { bild: () => B.molekuele('elast'), bsp: 'NR, SBR, NBR, EPDM, FKM' }),
  q('Wie heissen die Riesenmoleküle, aus denen Kunststoffe bestehen?', 'Makromoleküle (Polymere)', 'Tausende Einzelmoleküle (Monomere) werden verknüpft: durch Polymerisation, Polykondensation oder Polyaddition.'),
  q('Wie heisst die Reaktion, bei der sich Moleküle unter Abspaltung von Wasser zu Makromolekülen verbinden?', 'Polykondensation', 'Abgespalten wird z. B. Wasser oder Ammoniak. Polymerisation und Polyaddition spalten nichts ab.'),
  q('Wie heisst der Kennbuchstabe für «weichmacherhaltig», z. B. bei Weich-PVC?', 'P (PVC-P)', 'U = weichmacherfrei (PVC-U, Hart-PVC). H = hoch, D = Dichte (PE-HD), E = verschäumt, I = schlagzäh.',
    { bild: () => B.kurz('PVC-P', { PVC: 'Polyvinylchlorid' }) }),
  q('Was bedeutet «GF30» in PA 66-GF30?', 'Glasfasern, Massenanteil 30 %', '1. Buchstabe Material (G Glas, C Kohlenstoff, T Talk), 2. Buchstabe Form (F Fasern, D Pulver, B Kugeln), Zahl = Massenanteil in %.',
    { bild: () => B.kurz('PA 66-GF30', { 'PA 66': 'Polyamid 66' }), falle: 'TB schreibt auch «PA 66 GF 30» ohne Bindestrich.' }),
  q('Welcher Thermoplast ist glasklar, schlagzäh und unzerbrechlich (Schutzbrillen, Helme)?', 'PC (Polycarbonat)', 'Dichte 1,2 g/cm³, halb so schwer wie Glas. PMMA ist auch glasklar, aber spröder und kratzfester.'),
  q('Welcher Kunststoff ist fast gegen alle Chemikalien beständig und gleitet sehr gut?', 'PTFE (Polytetrafluorethylen)', 'Dichte 2,2 g/cm³ (schwerster Kunststoff). TB: −200 … +260 °C, FK: −150 … +280 °C. Gleitbahnen, Dichtungen.'),
  q('Welches Elastomer nimmt man für O-Ringe in Hydrauliköl?', 'NBR', 'Acrylnitril-Butadien-Kautschuk: öl- und benzinbeständig, −20 … +110 °C. Heisser: FKM bis 190 °C. EPDM ist gegen Öl unbeständig.'),
  q('Wie heisst ein Werkstoff aus mehreren Einzelstoffen, die unverändert nebeneinander vorliegen?', 'Verbundwerkstoff', 'Gute Eigenschaften werden vereint, schlechte überdeckt. Arten: faser-, teilchenverstärkt, Durchdringungs-, Schicht-, Strukturverbund.',
    { falle: 'Legierungen sind keine Verbundwerkstoffe: Dort sind die Elemente gelöst.' }),
  q('Wie heisst im Verbund der Stoff, der alles zusammenhält?', 'Matrix (Bindung)', 'Der Stoff, der die Festigkeit erhöht, ist das Verstärkungsmaterial (z. B. Fasern).', { bild: () => B.fasern('ud') }),
  q('Wie heisst der kohlenstofffaserverstärkte Kunststoff?', 'CFK', 'Bis 1500 N/mm², E-Modul bis 160 000 N/mm², ρ rund 1,5 kg/dm³. GFK: bis 1000 N/mm², bis 30 000 N/mm², ρ rund 2,0.',
    { bild: () => B.vergleich('rho') }),
  q('Was gilt für einen Verbund, dessen Fasern alle in einer Richtung liegen?', 'anisotrop', 'Längs der Fasern sehr fest, quer dazu schwach. Isotrop = in allen Richtungen gleich (TB S. 201).', { bild: () => B.fasern('ud', { kraft: true }) }),
  q('Wie heissen nichtmetallische, anorganische Werkstoffe, die aus Pulver gebrannt werden?', 'Keramische Werkstoffe', 'Hart, druckfest, verschleissfest, bis 1500 °C, 2 … 4 kg/dm³. Aber spröde und schlagempfindlich.',
    { bild: () => B.ablauf('Herstellung keramischer Bauteile', ['Mahlen und Mischen', 'Formgebung (Grünling)', 'Brennen (Sintern)', 'Endbearbeitung'], ['Pulver + Wasser', 'Pressen, Spritzgiessen', '1400 … 2500 °C', 'Schleifen']) }),
  q('Welche Oxidkeramik nimmt man für Schneidplatten?', 'Aluminiumoxid Al₂O₃', 'Hart, druck- und verschleissfest, warmfest. Si₃N₄ für Wälzlagerkugeln, SiC für Gleitringe, Porzellan für Isolatoren.'),
  q('Wie heisst ein Streifen aus zwei verschweissten Blechen mit verschiedener Wärmeausdehnung?', 'Bimetall', 'Biegt sich beim Erwärmen zur Seite mit der kleineren Ausdehnung. Für Thermometer und Thermoschalter.',
    { bild: () => B.bimetall('Messing (α gross)', 'Stahl (α klein)', { nachOben: false }) }),
];

export const kunststoffe: Kapitel = {
  id: 'kunststoffe',
  title: 'Kunststoffe und Verbundwerkstoffe',
  kurz: 'Thermoplaste, Duroplaste, Elastomere, Kurzzeichen (PE, PP, PVC, PA, POM, PC, PMMA, PTFE, EP, UP …), Eigenschaften und Kennwerte, Faserverbund (GFK, CFK), Keramik',
  formeln: [
    { name: 'Drei Gruppen', f: eq('Thermoplast · Duroplast · Elastomer'), g: 'unvernetzt (weich bei Wärme) · eng vernetzt (bleibt hart) · weit vernetzt (gummielastisch). FK S. 386, TB S. 192. NA S. 365: vier Gruppen, auch thermoplastische Elastomere; Duroplaste heissen dort Duromere' },
    { name: 'Masse aus Dichte', f: eq('m = ρ · V'), g: 'Kunststoffe 0,9 … 1,4 kg/dm³, PTFE 2,2 (FK S. 384). PE 0,92 · PP 0,91 · PA ≈ 1,10 · PC 1,20 · PVC-U 1,38 · POM 1,42 (TB S. 194)' },
    { name: 'Gleiches Teil, anderer Werkstoff', f: eq('m_2 = m_1 · ρ_2 : ρ_1'), g: 'Stahl 7,85 → Kunststoff 1,1: rund 1/7 der Masse' },
    { name: 'Kurzzeichen', f: eq('PVC-U · PE-HD · PA 66-GF30'), g: 'Basis-Polymer, Kennbuchstaben (U weichmacherfrei, P weichmacherhaltig, H hoch, D Dichte, E verschäumt), Füllstoff: Material + Form + Massenanteil in % (TB S. 193, NA S. 367)' },
    { name: 'Zugversuch Kunststoff', f: eq('σ_y = F_y : S₀ · σ_m = F_m : S₀'), g: 'Streckspannung, Zugfestigkeit in N/mm². Probe Typ 1A: L₀ = 75 mm, b = 10 mm, h = 4 mm → S₀ = 40 mm² (TB S. 202)' },
    { name: 'Dehnung', f: eq('ε_y = ΔL_Fy : L₀ · 100 %'), g: 'Streckdehnung in %, ebenso Höchstdehnung ε_m mit ΔL_Fm' },
    { name: 'Wärmedehnung', f: eq('Δl = α · l · Δt'), g: 'PS: α = 0,000 07 1/K (TB S. 124), Stahl 0,000 0119 1/K (RB S. 131): Kunststoff dehnt sich rund 6-mal mehr' },
    { name: 'Steifigkeit (E-Modul)', f: eq('E_Kunststoff = 500 … 3500 N/mm²'), g: 'Stahl 210 000 N/mm²: Kunststoff 60- bis 400-mal weniger steif (FK S. 391)' },
    { name: 'Härte', f: eq('Kugeldruckhärte H 132: H in N/mm² aus Tabelle'), g: 'Zeile F_m, Spalte Eindrucktiefe h (TB S. 202). Shore A (weich), Shore D (hart): D wenn Shore A > 90' },
    { name: 'GFK und CFK (FK S. 393)', f: eq('GFK: R_m ≤ 1000 · CFK: R_m ≤ 1500 N/mm²'), g: 'E bis 30 000 bzw. 160 000 N/mm², ρ rund 2,0 bzw. 1,5 kg/dm³. Vergütungsstahl: bis 1500, 210 000, 7,8. Al: bis 500, 70 000, 2,7' },
    { name: 'Dichte eines Faserverbunds', f: eq('ρ = φ · ρ_F + (1 − φ) · ρ_M'), g: 'φ = Faser-Volumenanteil. Folgt aus m = ρ · V (eigene Herleitung). Fasern TB S. 201: GF 2,52, CF 1,6 … 2,0, AF 1,45 kg/dm³' },
    { name: 'Keramik (FK S. 369)', f: eq('Mahlen → Formen → Brennen → Endbearbeiten'), g: 'Brennen 1400 … 2500 °C. Hart, druckfest, bis 1500 °C, 2 … 4 kg/dm³, spröde' },
  ],
  karten: [
    { id: 'gruppen', title: 'Thermoplaste, Duroplaste, Elastomere', ziel: 'Du erkennst die drei Gruppen am inneren Aufbau und am Verhalten bei Wärme.' },
    { id: 'kurzzeichen', title: 'Kurzzeichen lesen', ziel: 'Du liest Kurzzeichen wie PE-HD, PVC-U und PA 66-GF30 und ordnest sie einer Gruppe zu.', hilfreich: ['gruppen'] },
    { id: 'sorten', title: 'Kunststoffsorten und Verwendung', ziel: 'Du kennst wichtige Thermoplaste, Duroplaste und Elastomere mit Eigenschaften und Verwendung.', hilfreich: ['kurzzeichen'] },
    { id: 'kennwerte', title: 'Kennwerte und Prüfung', ziel: 'Du rechnest Masse, Spannung, Dehnung und Wärmedehnung und liest Kennwerte aus Tabellen.' },
    { id: 'verbund', title: 'Verbundwerkstoffe (GFK, CFK)', ziel: 'Du kennst die Verbundarten, Matrix und Verstärkung, die Faserrichtung und rechnest Leichtbau-Vergleiche.' },
    { id: 'keramik', title: 'Keramische Werkstoffe', ziel: 'Du kennst Eigenschaften, Herstellung und Sorten der technischen Keramik.' },
    { id: 'wahl', title: 'Werkstoff wählen', ziel: 'Du wählst zum Bauteil den passenden Kunststoff, Verbund oder Keramik und findest falsche Werkstoffe.', hilfreich: ['sorten', 'verbund', 'keramik'] },
  ],
  erkl: {
    lesen: [
      'Molekülbilder: violette Fäden sind Makromoleküle, grüne Punkte sind Vernetzungsstellen.',
      'Kurzzeichen: Violett das Basis-Polymer, Magenta die Kennbuchstaben, Grün und Orange Material und Form des Füllstoffs, Blau der Anteil.',
      'Faserbilder: Gelb ist das Harz (Matrix), Blau sind die Fasern, Magenta die Kraft.',
      'Ein «?» zeigt, was gefragt ist. Bei Bauteilen steht der Werkstoff im Schild unten.',
    ],
    alltag: 'Eine PET-Flasche (Thermoplast), ein Pfannengriff (Duroplast), ein Velopneu (Elastomer) und ein Velorahmen aus Carbon (CFK): Jeder Werkstoff wurde wegen einer Eigenschaft gewählt.',
    falle: 'Kunststoffe sind leicht, aber viel weniger fest und steif als Stahl. Und sie dehnen sich bei Wärme stark aus. Nur Thermoplaste sind schweissbar.',
    test: 'Thermoplast = unvernetzt, wird weich. Duroplast = eng vernetzt, bleibt hart. Elastomer = weit vernetzt, gummielastisch. GFK/CFK: Fasern tragen in ihrer Richtung.',
  },
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
