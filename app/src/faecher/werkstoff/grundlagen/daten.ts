// Daten zum Kapitel «Werkstoffe: Übersicht und Eigenschaften» (Buchpaket P55, 12.12.2026).
// Quellen: FK S. 332–339 (Einteilung, Eigenschaften), 345–348 (Roheisen, Stahl), 409–410 (Umwelt);
// TB S. 124–125 (Stoffwerte), 413–425 (Arbeits- und Umweltschutz, GHS). Eigene Auswahl und Worte, kein Buchtext.
// Dichte und Schmelztemperatur der Metalle kommen aus `ne-metalle/daten.ts` (STOFF), nicht doppelt geführt.
import { fmt } from '../../../core/zahl';
import { STOFF, type Metall } from '../ne-metalle/daten';

// ================================================================ Stoffwerte (TB S. 124–125)
export type StoffId = 'Al' | 'Pb' | 'Cu' | 'Fe' | 'GJ' | 'Mg' | 'Ni' | 'Ag' | 'Au' | 'St' | 'StL' | 'Ti' | 'W' | 'Zn' | 'Sn' | 'CuZn' | 'HM' | 'PS' | 'Glas' | 'Wasser';
export interface Stoffwert {
  name: string;
  /** Dichte ρ in kg/dm³ (Rechenwert) */
  rho: number;
  /** wie im TB geschrieben, wenn ein Bereich */
  rhoT?: string;
  /** Schmelztemperatur in °C (Rechenwert) */
  schmelz?: number;
  schmelzT?: string;
  /** spezifische Schmelzwärme q in kJ/kg */
  q?: number;
  /** Wärmeleitfähigkeit λ in W/(m · K) */
  lambda?: number;
  lambdaT?: string;
  /** mittlere spezifische Wärmekapazität c in kJ/(kg · K) */
  c: number;
  /** spezifischer Widerstand ρ_20 in Ω · mm²/m */
  r20?: number;
  r20T?: string;
  /** Längenausdehnungskoeffizient α in 1/°C */
  alpha?: number;
  gruppe: 'metall' | 'nichtmetall' | 'verbund';
}
const ausNe = (m: Metall) => ({ rho: STOFF[m].rho, schmelz: STOFF[m].schmelz });

/** Auswahl aus TB S. 124–125. Metalle: ρ und Schmelztemperatur aus ne-metalle/daten.ts (gleiche TB-Werte). */
export const SW: Record<StoffId, Stoffwert> = {
  Al: { name: 'Aluminium', ...ausNe('Al'), q: 356, lambda: 204, c: 0.94, r20: 0.028, alpha: 0.0000238, gruppe: 'metall' },
  Pb: { name: 'Blei', ...ausNe('Pb'), q: 24.3, lambda: 34.7, c: 0.13, r20: 0.208, alpha: 0.000029, gruppe: 'metall' },
  Cu: { name: 'Kupfer', ...ausNe('Cu'), q: 213, lambda: 384, c: 0.39, r20: 0.0179, alpha: 0.0000168, gruppe: 'metall' },
  Fe: { name: 'Eisen, rein', rho: 7.87, schmelz: 1536, q: 276, lambda: 81, c: 0.47, r20: 0.13, alpha: 0.000012, gruppe: 'metall' },
  GJ: { name: 'Gusseisen', rho: 7.25, schmelz: 1150, schmelzT: '1150 … 1200', q: 125, lambda: 58, c: 0.5, r20T: '0,6 … 1,6', alpha: 0.0000105, gruppe: 'metall' },
  Mg: { name: 'Magnesium', ...ausNe('Mg'), q: 195, lambda: 172, c: 1.04, r20: 0.044, alpha: 0.000026, gruppe: 'metall' },
  Ni: { name: 'Nickel', ...ausNe('Ni'), q: 306, lambda: 59, c: 0.45, r20: 0.095, alpha: 0.000013, gruppe: 'metall' },
  Ag: { name: 'Silber', ...ausNe('Ag'), q: 105, lambda: 407, c: 0.23, r20: 0.015, alpha: 0.0000193, gruppe: 'metall' },
  Au: { name: 'Gold', ...ausNe('Au'), q: 67, lambda: 310, c: 0.13, r20: 0.022, alpha: 0.0000142, gruppe: 'metall' },
  St: { name: 'Stahl, unlegiert', ...ausNe('St'), schmelzT: '≈ 1500', q: 205, lambda: 50, lambdaT: '48 … 58', c: 0.49, r20: 0.16, r20T: '0,14 … 0,18', alpha: 0.0000119, gruppe: 'metall' },
  StL: { name: 'Stahl, legiert', rho: 7.9, schmelz: 1500, schmelzT: '≈ 1500', lambda: 14, c: 0.51, r20: 0.7, alpha: 0.0000161, gruppe: 'metall' },
  Ti: { name: 'Titan', ...ausNe('Ti'), q: 88, lambda: 15.5, c: 0.52, r20: 0.42, alpha: 0.000009, gruppe: 'metall' },
  W: { name: 'Wolfram', ...ausNe('W'), q: 54, lambda: 130, c: 0.13, r20: 0.055, alpha: 0.0000045, gruppe: 'metall' },
  Zn: { name: 'Zink', ...ausNe('Zn'), q: 101, lambda: 113, c: 0.4, r20: 0.06, alpha: 0.000029, gruppe: 'metall' },
  Sn: { name: 'Zinn', ...ausNe('Sn'), q: 59, lambda: 65.7, c: 0.24, r20: 0.114, alpha: 0.000023, gruppe: 'metall' },
  CuZn: { name: 'CuZn-Legierungen', rho: STOFF.CuZn.rho, rhoT: '8,4 … 8,7', schmelz: 900, schmelzT: '900 … 1000', q: 167, lambda: 105, c: 0.39, r20T: '0,05 … 0,07', alpha: 0.0000185, gruppe: 'metall' },
  HM: { name: 'Hartmetall (K 20)', rho: 14.8, schmelzT: '> 2000', lambda: 81.4, c: 0.8, alpha: 0.000005, gruppe: 'verbund' },
  PS: { name: 'Polystyrol', rho: 1.05, lambda: 0.17, c: 1.3, r20T: '10¹⁰', alpha: 0.00007, gruppe: 'nichtmetall' },
  Glas: { name: 'Glas (Quarzglas)', rho: 2.5, rhoT: '2,4 … 2,7', lambdaT: '0,8 … 1,0', lambda: 0.9, c: 0.73, r20T: '10¹⁸', alpha: 0.0000005, gruppe: 'nichtmetall' },
  Wasser: { name: 'Wasser', rho: 1.0, schmelz: 0, lambda: 0.6, c: 4.18, gruppe: 'nichtmetall' },
};
export const SW_IDS = Object.keys(SW) as StoffId[];

/** FK S. 335 Tab. 1–3: Werte der Fachkunde (gerundet, teils anders als TB). */
export const FK_DICHTE: Partial<Record<StoffId, number>> = { Wasser: 1.0, Al: 2.7, St: 7.8, Cu: 8.9, Pb: 11.3, W: 19.3 };
export const FK_SCHMELZ: Partial<Record<StoffId, number>> = { Sn: 232, Pb: 327, Al: 658, Cu: 1083, Fe: 1536, W: 3387 };
/** FK S. 335 Tab. 3: elektrische Leitfähigkeit in Prozent von Kupfer. */
export const FK_LEIT: Partial<Record<StoffId, number>> = { Cu: 100, Ag: 106, Al: 62, Zn: 29, St: 17, Pb: 8 };
/** Luft bei 0 °C und 1,013 bar (FK S. 335, TB S. 125): 1,29 kg/m³ (TB 1,293). */
export const RHO_LUFT = 1.293;

// ================================================================ Rechnungen
/** ρ = m : V (m in kg, V in dm³ → kg/dm³) */
export const dichte = (m: number, V: number) => m / V;
/** Δl = α · l_1 · Δt (FK S. 335; TB S. 51). l in mm → Δl in mm. */
export const dl = (alpha: number, l1: number, dt: number) => alpha * l1 * dt;
/** Q = c · m · Δt (TB S. 51). c in kJ/(kg · K), m in kg → Q in kJ. */
export const waerme = (c: number, m: number, dt: number) => c * m * dt;
/** Q = q · m (Schmelzwärme, TB S. 52, q aus TB S. 124). */
export const schmelzQ = (q: number, m: number) => q * m;
/** R = ρ_20 · l : A (l in m, A in mm², ρ_20 in Ω · mm²/m). */
export const widerstand = (r20: number, l: number, A: number) => (r20 * l) / A;
/** Spannung = Kraft : Querschnitt (FK S. 337: σ_z = F : S_0, R_e = F_e : S_0, R_m = F_m : S_0). */
export const spannung = (F: number, S0: number) => F / S0;
/** Dehnung ε bzw. Bruchdehnung A in % (FK S. 337). */
export const dehnung = (dL: number, L0: number) => (dL / L0) * 100;
/** Kreisfläche in mm² */
export const kreis = (d: number) => (Math.PI * d * d) / 4;
/** Ersparnis in % (Energie beim Recycling, FK S. 409 Tab. 1) */
export const ersparnis = (primaer: number, rec: number) => ((primaer - rec) / primaer) * 100;

export const k = (x: number, d?: number) => fmt(x, d);
/** α als «0,000 011 9» wie im TB */
export const alphaTB = (a: number) => {
  const t = a.toFixed(7).replace(/0+$/, '').replace('.', ',');
  const [g, n] = t.split(',');
  return `${g},${(n ?? '').replace(/(\d{3})(?=\d)/g, '$1 ')}`;
};

// ================================================================ Einteilung (FK S. 332–333)
export type Gruppe = 'stahl' | 'guss' | 'schwer' | 'leicht' | 'natur' | 'kuenstlich' | 'verbund';
export const GRUPPE: Record<Gruppe, { name: string; haupt: 'Metalle' | 'Nichtmetalle' | 'Verbundwerkstoffe'; ober: string; bsp: string }> = {
  stahl: { name: 'Stähle', haupt: 'Metalle', ober: 'Eisenwerkstoffe', bsp: 'Welle, Schraube, Zahnrad, Bolzen' },
  guss: { name: 'Gusseisenwerkstoffe', haupt: 'Metalle', ober: 'Eisenwerkstoffe', bsp: 'Getriebegehäuse, Maschinenfuss' },
  schwer: { name: 'Schwermetalle', haupt: 'Metalle', ober: 'Nichteisenmetalle', bsp: 'Wicklungsdraht aus Kupfer' },
  leicht: { name: 'Leichtmetalle', haupt: 'Metalle', ober: 'Nichteisenmetalle', bsp: 'Felge aus Aluminium' },
  natur: { name: 'Natur-Werkstoffe', haupt: 'Nichtmetalle', ober: 'natürliche Nichtmetalle', bsp: 'Granitplatte eines Prüftischs, Holz' },
  kuenstlich: { name: 'Kunststoffe, Glas, Keramik', haupt: 'Nichtmetalle', ober: 'künstliche Nichtmetalle', bsp: 'Zahnrad aus Kunststoff, Schneidplatte aus Keramik' },
  verbund: { name: 'Verbundwerkstoffe', haupt: 'Verbundwerkstoffe', ober: 'Verbundwerkstoffe', bsp: 'GFK-Spoiler, Hartmetall-Schneidplatte' },
};
export const GRUPPEN = Object.keys(GRUPPE) as Gruppe[];

/** Bauteile und ihre Gruppe (FK S. 332–334, eigene Beispiele). */
export interface Teil { teil: string; gruppe: Gruppe; warum: string }
export const TEILE: Teil[] = [
  { teil: 'Antriebswelle', gruppe: 'stahl', warum: 'muss grosse Kräfte aufnehmen und übertragen' },
  { teil: 'Sechskantschraube', gruppe: 'stahl', warum: 'hohe Festigkeit, Massenteil' },
  { teil: 'Getriebegehäuse mit Rippen', gruppe: 'guss', warum: 'schwierige Form, am besten giessen' },
  { teil: 'Fuss einer Säulenbohrmaschine', gruppe: 'guss', warum: 'schwierige Form und dämpft Schwingungen' },
  { teil: 'Wicklungsdraht eines Motors', gruppe: 'schwer', warum: 'Kupfer leitet den Strom sehr gut' },
  { teil: 'Felge eines Rennrads', gruppe: 'leicht', warum: 'leicht und trotzdem fest' },
  { teil: 'Platte eines Messtischs aus Granit', gruppe: 'natur', warum: 'Gestein aus der Natur, formstabil' },
  { teil: 'Kleines Getriebezahnrad aus PA', gruppe: 'kuenstlich', warum: 'leicht, leise, isoliert' },
  { teil: 'Schneidplatte aus Oxidkeramik', gruppe: 'kuenstlich', warum: 'sehr hart und verschleissfest' },
  { teil: 'Spoiler aus GFK', gruppe: 'verbund', warum: 'Glasfasern in Kunststoff: fest und leicht' },
  { teil: 'Wendeschneidplatte aus Hartmetall', gruppe: 'verbund', warum: 'harte Körner in zähem Bindemetall' },
];

/** Hilfsstoffe und Energie (FK S. 333): Stoff → Zweck. */
export const HILFS: { stoff: string; zweck: string; art: 'Hilfsstoff' | 'Energie' }[] = [
  { stoff: 'Kühlschmierstoff', zweck: 'kühlt und schmiert die Schneide beim Drehen', art: 'Hilfsstoff' },
  { stoff: 'Schmieröl', zweck: 'schmiert die Lager und Führungen', art: 'Hilfsstoff' },
  { stoff: 'elektrische Energie', zweck: 'treibt die Werkzeugmaschine an', art: 'Energie' },
  { stoff: 'Kaltreiniger', zweck: 'entfettet die Teile vor dem Lackieren', art: 'Hilfsstoff' },
  { stoff: 'Schutzgas (Argon)', zweck: 'schützt das Schweissbad vor Luft', art: 'Hilfsstoff' },
];

// ================================================================ Eigenschaften (FK S. 334–339)
export type Gruppe5 = 'phys' | 'mech' | 'fert' | 'chem' | 'umwelt';
export const EIG_GRUPPE: Record<Gruppe5, string> = {
  phys: 'physikalisch',
  mech: 'mechanisch-technologisch',
  fert: 'fertigungstechnisch',
  chem: 'chemisch-technologisch',
  umwelt: 'Umwelt und Gesundheit',
};
export interface Eig { name: string; g: Gruppe5; frage: string; bsp: string }
/** Eigenschaft → Gruppe, Frage nach FK Tab. 1 S. 334, Beispiel. */
export const EIGEN: Eig[] = [
  { name: 'Dichte', g: 'phys', frage: 'Wie schwer ist das Bauteil?', bsp: 'Aluminium 2,7 kg/dm³' },
  { name: 'Schmelztemperatur', g: 'phys', frage: 'Bei welcher Temperatur wird der Stoff flüssig?', bsp: 'Zinn 232 °C' },
  { name: 'elektrische Leitfähigkeit', g: 'phys', frage: 'Leitet der Stoff den Strom gut?', bsp: 'Kupfer, Silber, Aluminium' },
  { name: 'Wärmeleitfähigkeit', g: 'phys', frage: 'Leitet der Stoff die Wärme gut?', bsp: 'Kupfer gut, Kunststoff schlecht' },
  { name: 'Längenausdehnung', g: 'phys', frage: 'Wie stark wird das Teil bei Wärme länger?', bsp: 'Alu etwa doppelt so viel wie Stahl' },
  { name: 'Festigkeit', g: 'mech', frage: 'Hält der Werkstoff die Kräfte aus?', bsp: 'S235JR: R_m ≈ 360 N/mm²' },
  { name: 'Härte', g: 'mech', frage: 'Wie stark wehrt er sich gegen Eindrücken?', bsp: 'gehärteter Stahl, Hartmetall' },
  { name: 'Elastizität', g: 'mech', frage: 'Federt er nach der Belastung zurück?', bsp: 'Sägeblatt, Feder' },
  { name: 'Zähigkeit', g: 'mech', frage: 'Verformt er sich, bevor er bricht?', bsp: 'Baustahl, nichtrostender Stahl' },
  { name: 'Verschleissfestigkeit', g: 'mech', frage: 'Nutzt er sich an Gleitflächen ab?', bsp: 'Bett und Schlitten der Drehmaschine' },
  { name: 'Giessbarkeit', g: 'fert', frage: 'Füllt die Schmelze die Form ohne Lunker?', bsp: 'Gusseisen, Al-Gusslegierungen' },
  { name: 'Umformbarkeit', g: 'fert', frage: 'Lässt er sich biegen, walzen, tiefziehen?', bsp: 'kohlenstoffarmer Stahl, Al-Knet' },
  { name: 'Zerspanbarkeit', g: 'fert', frage: 'Lässt er sich gut drehen und fräsen?', bsp: 'unlegierter Stahl, Aluminium' },
  { name: 'Schweissbarkeit', g: 'fert', frage: 'Lässt er sich gut schweissen?', bsp: 'Stahl mit wenig Kohlenstoff' },
  { name: 'Härtbarkeit', g: 'fert', frage: 'Wird er durch Wärmebehandlung härter?', bsp: 'die meisten Stähle' },
  { name: 'Korrosionsverhalten', g: 'chem', frage: 'Wird er von feuchter Luft angegriffen?', bsp: 'unlegierter Stahl rostet' },
  { name: 'Zunderbeständigkeit', g: 'chem', frage: 'Wie reagiert er bei hoher Temperatur?', bsp: 'Schmiedeteil verzundert' },
  { name: 'Brennbarkeit', g: 'chem', frage: 'Kann der Werkstoff brennen?', bsp: 'viele Kunststoffe' },
  { name: 'Recyclingfähigkeit', g: 'umwelt', frage: 'Kann er wieder eingeschmolzen werden?', bsp: 'Stahl, Aluminium, Kupfer' },
];
export const eig = (n: string) => EIGEN.find((e) => e.name === n)!;

/** Verformungsverhalten (FK S. 336) */
export type Verf = 'elastisch' | 'plastisch' | 'elastisch-plastisch';
export const VERFORMUNG: Record<Verf, { bsp: string; text: string }> = {
  elastisch: { bsp: 'Sägeblatt aus gehärtetem Werkzeugstahl', text: 'federt ganz in die alte Form zurück' },
  plastisch: { bsp: 'Stab aus Blei', text: 'bleibt fast ganz verbogen' },
  'elastisch-plastisch': { bsp: 'Vierkantstab aus Baustahl, stark gebogen', text: 'federt nur zum Teil zurück' },
};

/** Gut geeignete Werkstoffe je Fertigungseigenschaft (FK S. 338). */
export const FERT: Record<string, { gut: string[]; schlecht: string[] }> = {
  Giessbarkeit: { gut: ['Gusseisen', 'Al-Gusslegierung', 'CuZn-Legierung', 'Zink-Gusslegierung'], schlecht: [] },
  Umformbarkeit: { gut: ['kohlenstoffarmer Stahl', 'Weicheisen', 'Al-Knetlegierung', 'Cu-Knetlegierung'], schlecht: ['Gusseisen'] },
  Zerspanbarkeit: { gut: ['unlegierter Stahl', 'Gusseisen', 'Aluminium'], schlecht: ['weiches Kupfer', 'nichtrostender Stahl', 'Titan', 'gehärteter Stahl'] },
  Schweissbarkeit: { gut: ['unlegierter Stahl mit wenig C'], schlecht: [] },
  Härtbarkeit: { gut: ['die meisten Stähle', 'aushärtbare Al-Legierung'], schlecht: [] },
};

// ================================================================ Stahlherstellung (FK S. 345–348)
export const HOCHOFEN = {
  ein: ['Eisenerz', 'Koks', 'Zuschläge'],
  aus: ['Roheisen', 'Schlacke', 'Gichtgas'],
  wind: 'Heissluft (Heisswind)',
};
/** Aufgaben der Einsatzstoffe im Hochofen. */
export const HO_ROLLE: Record<string, string> = {
  Eisenerz: 'liefert das Eisen (als Eisenoxid)',
  Koks: 'liefert Wärme und reduziert das Erz',
  Zuschläge: 'binden die erdigen Teile des Erzes',
  Heissluft: 'lässt einen Teil des Kokses verbrennen',
};
/** Ablauf von Erz bis Halbzeug (FK S. 348 Bild 2, eigene Kurzform). */
export const WEG = ['Eisenerz', 'Hochofen', 'Roheisen', 'Frischen', 'Nachbehandeln', 'Strangguss', 'Walzen'] as const;
/** Sauerstoffaufblas-Verfahren: 4 Schritte (FK S. 346 Bild 1). */
export const KONV = [
  { t: 'Beschicken', d: 'Schrott und flüssiges Roheisen in den schräg gestellten Konverter' },
  { t: 'Blasen', d: 'Sauerstoff mit 8 bis 12 bar auf die Schmelze, Kalk dazu' },
  { t: 'Stahl abstechen', d: 'Stahl durch das Ausgussloch in die Giesspfanne' },
  { t: 'Schlacke abgiessen', d: 'Schlacke über den Rand des Konverters' },
] as const;
/** Zusammensetzung Roheisen (FK S. 346). */
export const ROHEISEN_C = 4;
export const GRENZE_STAHL_C = 2;
export type Frisch = 'aufblas' | 'kombi' | 'elektro';
export const FRISCH: Record<Frisch, { name: string; ofen: string; einsatz: string; merk: string }> = {
  aufblas: { name: 'Sauerstoffaufblas-Verfahren', ofen: 'Konverter', einsatz: 'Roheisen und Schrott', merk: 'Sauerstoff wird von oben auf die Schmelze geblasen.' },
  kombi: { name: 'kombiniertes Blasverfahren', ofen: 'Konverter', einsatz: 'Roheisen und mehr Schrott', merk: 'Zusätzlich Gas durch den Boden: bessere Durchmischung, kürzere Blaszeit.' },
  elektro: { name: 'Elektrostahl-Verfahren', ofen: 'Lichtbogenofen', einsatz: 'vor allem Stahlschrott', merk: 'Lichtbogen bis 3500 °C, auch W und Mo schmelzbar.' },
};
export type Nach = 'desox' | 'vakuum' | 'spuel' | 'umschm';
export const NACH: Record<Nach, { name: string; was: string }> = {
  desox: { name: 'Desoxidation', was: 'Si oder Al binden den Sauerstoff: keine Gasblasen im Block' },
  vakuum: { name: 'Vakuum-Entgasung', was: 'Gase wie Wasserstoff entweichen im Vakuumbehälter' },
  spuel: { name: 'Spülgasbehandlung', was: 'Argon von unten schwemmt Verunreinigungen hoch' },
  umschm: { name: 'Umschmelzverfahren', was: 'Block tropft durch Schlacke: sehr reiner Edelstahl' },
};

// ================================================================ Gefahrstoffe (TB S. 413–420)
export type Ghs = 'GHS01' | 'GHS02' | 'GHS03' | 'GHS04' | 'GHS05' | 'GHS06' | 'GHS07' | 'GHS08' | 'GHS09';
/** TB S. 415: Code, Symbol, Signalwort und Erläuterung genau wie im Buch. */
export const GHS: Record<Ghs, { symbol: string; wort: 'Gefahr' | 'Achtung'; erl: string }> = {
  GHS01: { symbol: 'explodierende Bombe', wort: 'Gefahr', erl: 'explosionsgefährlich' },
  GHS02: { symbol: 'Flamme', wort: 'Gefahr', erl: 'leicht-/hochentzündlich' },
  GHS03: { symbol: 'Flamme über einem Kreis', wort: 'Gefahr', erl: 'brandfördernd' },
  GHS04: { symbol: 'Gasflasche', wort: 'Achtung', erl: 'komprimierte Gase' },
  GHS05: { symbol: 'Ätzwirkung', wort: 'Gefahr', erl: 'ätzend (Zerstörung der Haut)' },
  GHS06: { symbol: 'Totenkopf mit gekreuzten Knochen', wort: 'Gefahr', erl: 'giftig/sehr giftig (u. U. tödlich)' },
  GHS07: { symbol: 'Ausrufezeichen', wort: 'Achtung', erl: 'gesundheitsgefährdend (Reizung, Allergie)' },
  GHS08: { symbol: 'Gesundheitsgefahr', wort: 'Gefahr', erl: 'gesundheitsschädlich (u. U. krebsauslösend)' },
  GHS09: { symbol: 'Umwelt', wort: 'Achtung', erl: 'umweltgefährdend' },
};
export const GHS_CODES = Object.keys(GHS) as Ghs[];
/** Nahe Verwandte für Falschantworten (gleiche Familie). */
export const GHS_NAH: Record<Ghs, Ghs[]> = {
  GHS01: ['GHS02', 'GHS03', 'GHS04'],
  GHS02: ['GHS03', 'GHS01', 'GHS04'],
  GHS03: ['GHS02', 'GHS01', 'GHS04'],
  GHS04: ['GHS01', 'GHS03', 'GHS02'],
  GHS05: ['GHS07', 'GHS06', 'GHS08'],
  GHS06: ['GHS08', 'GHS07', 'GHS05'],
  GHS07: ['GHS08', 'GHS06', 'GHS05'],
  GHS08: ['GHS07', 'GHS06', 'GHS09'],
  GHS09: ['GHS07', 'GHS06', 'GHS08'],
};

/** H-Sätze (Auswahl, TB S. 416). Bedeutung wie im Buch. */
export const H: Record<string, string> = {
  H220: 'extrem entzündbares Gas',
  H225: 'Flüssigkeit und Dampf leicht entzündbar',
  H226: 'Flüssigkeit und Dampf entzündbar',
  H270: 'kann Brand verursachen oder verstärken; Oxidationsmittel',
  H280: 'enthält Gas unter Druck; kann bei Erwärmung explodieren',
  H290: 'kann gegenüber Metallen korrosiv sein',
  H301: 'giftig bei Verschlucken',
  H304: 'kann bei Verschlucken und Eindringen in die Atemwege tödlich sein',
  H314: 'verursacht schwere Verätzungen der Haut und schwere Augenschäden',
  H315: 'verursacht Hautreizungen',
  H317: 'kann allergische Hautreaktionen verursachen',
  H319: 'verursacht schwere Augenreizung',
  H331: 'giftig bei Einatmen',
  H336: 'kann Schläfrigkeit und Benommenheit verursachen',
  H350: 'kann Krebs erzeugen',
  H360: 'kann die Fruchtbarkeit beeinträchtigen oder das Kind im Mutterleib schädigen',
  H372: 'schädigt die Organe bei längerer oder wiederholter Exposition',
  H400: 'sehr giftig für Wasserorganismen',
  H411: 'giftig für Wasserorganismen, mit langfristiger Wirkung',
};
/** Gruppe der H-Sätze nach der ersten Ziffer (TB S. 416). */
export const hGruppe = (code: string) => {
  const z = code[1];
  return z === '2' ? 'physikalische Gefahr' : z === '3' ? 'Gesundheitsgefahr' : 'Umweltgefahr';
};
/** P-Sätze (Auswahl, TB S. 417–418). */
export const P: Record<string, string> = {
  P102: 'darf nicht in die Hände von Kindern gelangen',
  P210: 'vor Hitze/Funken/offener Flamme/heissen Oberflächen fernhalten. Nicht rauchen',
  P233: 'Behälter dicht verschlossen halten',
  P260: 'Staub/Rauch/Gas/Nebel/Dampf/Aerosol nicht einatmen',
  P270: 'bei Gebrauch nicht essen, trinken oder rauchen',
  P271: 'nur im Freien oder in gut gelüfteten Räumen verwenden',
  P273: 'Freisetzung in die Umwelt vermeiden',
  P280: 'Schutzhandschuhe/Schutzkleidung/Augenschutz/Gesichtsschutz tragen',
  P284: 'Atemschutz tragen',
  P403: 'an einem gut belüfteten Ort aufbewahren',
  P405: 'unter Verschluss aufbewahren',
};
/** Gruppe der P-Sätze nach der ersten Ziffer (TB S. 417–418). */
export const pGruppe = (code: string) => ({ '1': 'Allgemein', '2': 'Prävention', '3': 'Reaktion', '4': 'Aufbewahrung', '5': 'Entsorgung' } as Record<string, string>)[code[1]];

export interface Gefstoff { name: string; ghs: Ghs[]; wort: 'Gefahr' | 'Achtung'; h: string[]; p: string[]; bem: string }
/** TB S. 419: Kennzeichnung gefährlicher Stoffe (Auswahl, Piktogramme und Signalwort wie im Buch). */
export const STOFFE: Gefstoff[] = [
  { name: 'Acetylen', ghs: ['GHS02', 'GHS04'], wort: 'Gefahr', h: ['H220', 'H280', 'H230'], p: ['P210', 'P377', 'P403'], bem: 'mit und ohne Luft explosionsfähig' },
  { name: 'Benzin', ghs: ['GHS02', 'GHS07', 'GHS08', 'GHS09'], wort: 'Gefahr', h: ['H225', 'H304', 'H336', 'H411'], p: ['P102', 'P210', 'P243', 'P273'], bem: 'nach Hautkontakt mit Wasser und Seife waschen' },
  { name: 'Kohlenmonoxid', ghs: ['GHS02', 'GHS04', 'GHS06', 'GHS08'], wort: 'Gefahr', h: ['H331', 'H220', 'H360', 'H372', 'H280'], p: ['P260', 'P210', 'P202'], bem: 'farb- und geruchlos, starkes Blutgift' },
  { name: 'Salzsäure 31 %', ghs: ['GHS05', 'GHS07'], wort: 'Gefahr', h: ['H314', 'H335', 'H290'], p: ['P102', 'P280', 'P406'], bem: 'schwere Verätzungen' },
  { name: 'Sauerstoff, verdichtet', ghs: ['GHS03', 'GHS04'], wort: 'Gefahr', h: ['H270', 'H280'], p: ['P244', 'P220', 'P403'], bem: 'kann Fette und Öle entzünden' },
  { name: 'Schwefelsäure 96 %', ghs: ['GHS05'], wort: 'Gefahr', h: ['H290', 'H314'], p: ['P102', 'P280', 'P406', 'P501'], bem: 'mit reichlich Wasser abwaschen' },
  { name: 'Trichlorethylen (Tri)', ghs: ['GHS07', 'GHS08'], wort: 'Gefahr', h: ['H319', 'H315', 'H317', 'H336', 'H341', 'H350', 'H412'], p: ['P201', 'P202', 'P261', 'P280'], bem: 'bei Beschwerden Arzt aufsuchen' },
  { name: 'Wasserstoff, verdichtet', ghs: ['GHS02', 'GHS04'], wort: 'Gefahr', h: ['H220', 'H280'], p: ['P210', 'P377', 'P381', 'P403'], bem: 'mit Luft Knallgas' },
  { name: 'Argon', ghs: ['GHS04'], wort: 'Achtung', h: ['H280'], p: ['P403'], bem: 'in hohen Konzentrationen erstickend' },
  { name: 'Propan', ghs: ['GHS02', 'GHS04'], wort: 'Gefahr', h: ['H220', 'H280'], p: ['P210', 'P377', 'P381', 'P403'], bem: 'schwerer als Luft, verdrängt sie' },
  { name: 'Stickstoff, verdichtet', ghs: ['GHS04'], wort: 'Achtung', h: ['H280'], p: ['P403'], bem: 'erstickend in hoher Konzentration' },
];
export const stoff = (n: string) => STOFFE.find((s) => s.name === n)!;

/** Rangfolge der Schutzmassnahmen (TB S. 414, GefStoffV § 8–11). */
export const SCHUTZ = [
  'Freisetzung verhindern (Kapselung)',
  'an der Entstehungsstelle abführen (Absaugung)',
  'Schutzmassnahmen im Raum (gute Belüftung)',
  'persönliche Schutzausrüstung (PSA)',
] as const;
/** Gefahrstoffe am Arbeitsplatz (TB S. 413, Auswahl, eigene Kurzform). */
export const ARBEIT: { taet: string; stoff: string; gef: string; schutz: string }[] = [
  { taet: 'Zerspanen', stoff: 'Kühlschmierstoff', gef: 'Nebel einatmen, Allergie an der Haut', schutz: 'Minimalmengenschmierung, Hautschutzmittel' },
  { taet: 'Reinigen', stoff: 'Aceton', gef: 'leicht entzündlich, reizt die Augen', schutz: 'Zündquellen fernhalten, Absaugung, Handschuhe' },
  { taet: 'Löten', stoff: 'Flussmittel mit Fluoriden', gef: 'sehr giftig, ätzend', schutz: 'Rauchabzug, Augenschutz, Handschuhe' },
  { taet: 'Schweissen', stoff: 'Schweissrauch', gef: 'Vergiftung, reizt die Atemwege, krebserregend', schutz: 'Rauch am Entstehungsort absaugen' },
  { taet: 'Kleben', stoff: 'Industrieklebstoff', gef: 'reizt Augen und Atemwege', schutz: 'Schutzbrille, Handschuhe, gut lüften' },
  { taet: 'Schleifen', stoff: 'Metallstaub', gef: 'krebserregend, Allergie', schutz: 'Schleifstaub nahe am Entstehungsort absaugen' },
];

/** Sicherheitszeichen (TB S. 421): Kategorie, Farbe, Form. */
export type Zeichen = 'E' | 'F' | 'M' | 'P' | 'W';
export const ZEICHEN: Record<Zeichen, { name: string; farbe: string; form: string; bsp: string }> = {
  E: { name: 'Rettungszeichen', farbe: 'grün', form: 'Rechteck', bsp: 'Notausgang, Erste Hilfe' },
  F: { name: 'Brandschutzzeichen', farbe: 'rot', form: 'Rechteck', bsp: 'Feuerlöscher' },
  M: { name: 'Gebotszeichen', farbe: 'blau', form: 'Kreis', bsp: 'Augenschutz benutzen' },
  P: { name: 'Verbotszeichen', farbe: 'rot', form: 'Kreis mit Balken', bsp: 'Rauchen verboten' },
  W: { name: 'Warnzeichen', farbe: 'gelb', form: 'Dreieck', bsp: 'Warnung vor ätzenden Stoffen' },
};
export const ZEICHEN_LISTE = Object.keys(ZEICHEN) as Zeichen[];

// ================================================================ Umwelt (FK S. 409–410, TB S. 420)
/** FK S. 409 Tab. 1: Energieverbrauch in kWh für 1 t Werkstoff. */
export const ENERGIE: { w: string; primaer: number; rec?: number }[] = [
  { w: 'Eisen/Stahl', primaer: 4300, rec: 1670 },
  { w: 'Aluminium', primaer: 16000, rec: 2000 },
  { w: 'Kupfer', primaer: 13500, rec: 1730 },
  { w: 'Polyethylen (PE)', primaer: 3500 },
  { w: 'Polyvinylchlorid (PVC)', primaer: 4000 },
];
export const ENERGIE_MET = ENERGIE.filter((e) => e.rec !== undefined) as { w: string; primaer: number; rec: number }[];
/** FK S. 410: Recyclingquoten. */
export const QUOTE = { stahl: 100, cuAl: 75 };
/** TB S. 420, Kreislaufwirtschaftsgesetz: Rangfolge. */
export const ABFALL = ['Vermeidung', 'Vorbereitung zur Wiederverwendung', 'Recycling', 'sonstige (energetische) Verwertung', 'Beseitigung'] as const;
