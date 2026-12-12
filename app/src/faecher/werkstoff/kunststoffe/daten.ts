// Daten zum Kapitel «Kunststoffe und Verbundwerkstoffe» (Buchpaket P49, 12.12.2026).
// Jeder Wert mit Quelle. Eigene Worte, kein Buchtext.
//   FK = Fachkunde Metall, 58. Aufl.: S. 369–370 (Keramik), 384–391 (Kunststoffe), 392–396 (Verbundwerkstoffe)
//   TB = Tabellenbuch Metall, 48. Aufl.: S. 124 (Stoffwerte), 192–202 (Kunststoffe)
//   NA = Normen-Auszug SNV 2018: S. 365–370 (Kunststoffe)
//   RB = Rechenbuch Metall, 33. Aufl.: S. 131 (α_l Stahl)

// ---------------------------------------------------------------- Gruppen
export type Gruppe = 'T' | 'D' | 'E';
export const GRUPPEN: Gruppe[] = ['T', 'D', 'E'];
/** Drei Gruppen nach FK S. 386 und TB S. 192. NA S. 365 nennt vier: Thermoplaste, thermoplastische Elastomere, Elastomere, Duromere. */
export const GRUPPE: Record<Gruppe, { name: string; mehr: string; aufbau: string; waerme: string; bearb: string; recycling: string; verarb: string }> = {
  T: {
    name: 'Thermoplast', mehr: 'Thermoplaste',
    aufbau: 'fadenförmige Makromoleküle ohne Vernetzung',
    waerme: 'wird beim Erwärmen weich, plastisch und flüssig',
    bearb: 'warm umformbar und schweissbar',
    recycling: 'gut recycelbar',
    verarb: 'Spritzgiessen, Spritzblasen, Extrudieren',
  },
  D: {
    name: 'Duroplast', mehr: 'Duroplaste',
    aufbau: 'engmaschig vernetzte Makromoleküle',
    waerme: 'bleibt beim Erwärmen hart und zersetzt sich',
    bearb: 'nicht umformbar und nicht schweissbar',
    recycling: 'nicht recycelbar, evtl. als Füllstoff',
    verarb: 'Pressen, Spritzpressen, Spritzgiessen, Giessen',
  },
  E: {
    name: 'Elastomer', mehr: 'Elastomere',
    aufbau: 'verknäulte, weitmaschig vernetzte Makromoleküle',
    waerme: 'bleibt gummielastisch, wird nur etwas weicher',
    bearb: 'gummielastisch, nicht umformbar und nicht schweissbar',
    recycling: 'nicht recycelbar',
    verarb: 'Pressen, Spritzgiessen, Extrudieren',
  },
};

// ---------------------------------------------------------------- Kunststoffsorten
export interface Sorte {
  kz: string;
  name: string;
  gruppe: Gruppe;
  /** Dichte in g/cm³ = kg/dm³: Bereich nach TB S. 195/196/199 */
  rho: [number, number];
  /** Festigkeit in N/mm²: Streckspannung (TB S. 197), Bruchspannung (Duroplaste TB S. 195), Zugfestigkeit (Elastomere TB S. 199, PTFE) */
  sig?: [number, number];
  sigArt?: 'Streckspannung' | 'Zugfestigkeit' | 'Bruchspannung';
  /** Gebrauchstemperatur in °C (TB S. 195/196, Elastomere TB S. 199 Anwendungstemperatur) */
  t?: [number, number];
  eig: string;
  verw: string;
}

/** Thermoplaste nach TB S. 196–197 (Dichte, Gebrauchstemperatur, Streckspannung, Eigenschaften, Beispiele). */
export const THERMO: Sorte[] = [
  { kz: 'PC', name: 'Polycarbonat', gruppe: 'T', rho: [1.2, 1.24], sig: [65, 65], sigArt: 'Streckspannung', t: [-100, 115], eig: 'glasklar, hart, schlagzäh', verw: 'Schutzbrillen, Helme, Kfz-Leuchten' },
  { kz: 'PET', name: 'Polyethylenterephthalat', gruppe: 'T', rho: [1.33, 1.38], sig: [90, 90], sigArt: 'Streckspannung', t: [-20, 115], eig: 'hart, verschleiss- und druckfest', verw: 'Verpackungen, Kurvenscheiben, Gleitlager' },
  { kz: 'PMMA', name: 'Polymethylmethacrylat', gruppe: 'T', rho: [1.19, 1.19], sig: [60, 80], sigArt: 'Streckspannung', t: [-40, 80], eig: 'glasklar, hart, spröde, kratzfest', verw: 'Rückleuchten, Skalen, Brillengläser' },
  { kz: 'PS', name: 'Polystyrol', gruppe: 'T', rho: [1.05, 1.05], sig: [50, 50], sigArt: 'Streckspannung', t: [-20, 70], eig: 'hart, spröde, kerbempfindlich', verw: 'Leuchten, Spulenkörper, Verpackungen' },
  { kz: 'ABS', name: 'Acrylnitril-Butadien-Styrol', gruppe: 'T', rho: [1.02, 1.07], sig: [37, 37], sigArt: 'Streckspannung', t: [-30, 80], eig: 'sehr schlagzäh, auch bei −40 °C', verw: 'Gerätegehäuse, Kühlerblenden, Spielzeug' },
  { kz: 'PA 6', name: 'Polyamid 6', gruppe: 'T', rho: [1.12, 1.15], sig: [45, 45], sigArt: 'Streckspannung', t: [-40, 85], eig: 'abriebfest, sehr gute Gleiteigenschaften', verw: 'Zahnräder, Gleitlager, Nockenscheiben' },
  { kz: 'PA 66', name: 'Polyamid 66', gruppe: 'T', rho: [1.12, 1.14], sig: [55, 55], sigArt: 'Streckspannung', t: [-30, 95], eig: 'härter als PA 6, weniger Wasseraufnahme', verw: 'Wälzlagerkäfige, Lagerbuchsen, Schrauben' },
  { kz: 'PE-HD', name: 'Polyethylen hoher Dichte', gruppe: 'T', rho: [0.94, 0.96], sig: [20, 30], sigArt: 'Streckspannung', t: [-50, 80], eig: 'bruchsicher auch bei Frost, nicht kratzfest', verw: 'Kraftstoffbehälter, Wasserrohre, Griffe' },
  { kz: 'POM', name: 'Polyoxymethylen', gruppe: 'T', rho: [1.41, 1.43], sig: [65, 70], sigArt: 'Streckspannung', t: [-50, 110], eig: 'sehr fest, formbeständig, zäh, abriebfest', verw: 'Zahnräder, Präzisionsteile, Gleitelemente' },
  { kz: 'PP', name: 'Polypropylen', gruppe: 'T', rho: [0.9, 0.92], sig: [30, 30], sigArt: 'Streckspannung', t: [0, 110], eig: 'wie PE-HD, aber bei Frost nicht beständig', verw: 'Lüfterflügel, Pumpengehäuse, Kofferschalen' },
  { kz: 'PVC-P', name: 'Polyvinylchlorid, weich', gruppe: 'T', rho: [1.2, 1.35], sig: [17, 29], sigArt: 'Streckspannung', t: [-20, 60], eig: 'weich, flexibel, abriebfest', verw: 'Schläuche, Dichtungen, Kabelisolierungen' },
  { kz: 'PVC-U', name: 'Polyvinylchlorid, hart', gruppe: 'T', rho: [1.37, 1.44], sig: [50, 60], sigArt: 'Streckspannung', t: [-5, 60], eig: 'hart, fest, kerbempfindlich', verw: 'Rohre, Dachrinnen, Kabelkanäle' },
  { kz: 'PEEK', name: 'Polyetheretherketon', gruppe: 'T', rho: [1.27, 1.32], sig: [110, 110], sigArt: 'Streckspannung', t: [-80, 250], eig: 'hohe Zug- und Biegefestigkeit, schlagzäh', verw: 'Implantate, Ventile, Ersatz für Metall' },
  { kz: 'PTFE', name: 'Polytetrafluorethylen', gruppe: 'T', rho: [2.14, 2.2], sig: [20, 40], sigArt: 'Zugfestigkeit', t: [-200, 260], eig: 'fast allen Stoffen gegenüber beständig, gleitet', verw: 'wartungsfreie Lager, Dichtungen, Kolbenringe' },
];

/** Duroplaste nach TB S. 195 (Dichte ungefüllt, Bruchspannung, Gebrauchstemperatur); PUR nach FK S. 389. */
export const DURO: Sorte[] = [
  { kz: 'PF', name: 'Phenol-Formaldehyd', gruppe: 'D', rho: [1.25, 1.25], sig: [40, 90], sigArt: 'Bruchspannung', t: [140, 150], eig: 'hart, spröde, gelbbraun', verw: 'Griffe, Gehäuse, Topf- und Pfannengriffe' },
  { kz: 'MF', name: 'Melamin-Formaldehyd', gruppe: 'D', rho: [1.45, 1.45], sig: [30, 30], sigArt: 'Bruchspannung', t: [100, 130], eig: 'hart, kratzfest, hellfarbig', verw: 'Schalter, Stecker, Klemmen, Geschirr' },
  { kz: 'UF', name: 'Urea-Formaldehyd', gruppe: 'D', rho: [1.5, 1.5], sig: [35, 55], sigArt: 'Bruchspannung', t: [80, 80], eig: 'hart, spröde, kerbempfindlich', verw: 'Installationsmaterial, Sanitärartikel' },
  { kz: 'UP', name: 'Ungesättigtes Polyesterharz', gruppe: 'D', rho: [1.12, 1.27], sig: [50, 80], sigArt: 'Bruchspannung', t: [50, 50], eig: 'glasklar, gute Haftung, giessbar', verw: 'Bindeharz für GFK, Lackharz, Giessharz' },
  { kz: 'EP', name: 'Epoxidharz', gruppe: 'D', rho: [1.15, 1.25], sig: [55, 80], sigArt: 'Bruchspannung', t: [80, 100], eig: 'schlagzäh, klebt gut auf Metall', verw: 'Klebeharz, Giessharz, Bindeharz für GFK und CFK' },
];

/** Elastomere nach TB S. 199 (Dichte, Zugfestigkeit unverstärkt, Bruchdehnung, Anwendungstemperatur). */
export const ELAST: (Sorte & { dehn: number })[] = [
  { kz: 'NR', name: 'Naturkautschuk', gruppe: 'E', rho: [0.93, 0.93], sig: [22, 22], sigArt: 'Zugfestigkeit', dehn: 600, t: [-60, 70], eig: 'sehr elastisch, wenig ölbeständig', verw: 'Lkw-Reifen, Federelemente' },
  { kz: 'SBR', name: 'Styrol-Butadien-Kautschuk', gruppe: 'E', rho: [0.94, 0.94], sig: [5, 5], sigArt: 'Zugfestigkeit', dehn: 500, t: [-30, 80], eig: 'abriebfest, wenig öl- und benzinbeständig', verw: 'Pkw-Reifen, Schläuche, Kabelmäntel' },
  { kz: 'NBR', name: 'Acrylnitril-Butadien-Kautschuk', gruppe: 'E', rho: [1.0, 1.0], sig: [6, 6], sigArt: 'Zugfestigkeit', dehn: 450, t: [-20, 110], eig: 'abriebfest, öl- und benzinbeständig', verw: 'O-Ringe, Hydraulikschläuche, Wellendichtringe' },
  { kz: 'EPDM', name: 'Ethylen-Propylen-Kautschuk', gruppe: 'E', rho: [0.86, 0.86], sig: [4, 4], sigArt: 'Zugfestigkeit', dehn: 500, t: [-50, 120], eig: 'wetterbeständig, gegen Öl und Benzin unbeständig', verw: 'Kühlwasserschläuche, Profile, Dichtungen' },
  { kz: 'FKM', name: 'Fluor-Kautschuk', gruppe: 'E', rho: [1.85, 1.85], sig: [2, 2], sigArt: 'Zugfestigkeit', dehn: 450, t: [-10, 190], eig: 'abriebfest, beste Wärmebeständigkeit', verw: 'Radialwellendichtringe, O-Ringe bei Hitze' },
  { kz: 'CR', name: 'Chloropren-Kautschuk', gruppe: 'E', rho: [1.25, 1.25], sig: [11, 11], sigArt: 'Zugfestigkeit', dehn: 400, t: [-30, 110], eig: 'öl- und säurebeständig, schwer entflammbar', verw: 'Dichtungen, Schläuche, Keilriemen' },
];

export const ALLE: Sorte[] = [...THERMO, ...DURO, ...ELAST];
export const sorte = (kz: string): Sorte => {
  const s = ALLE.find((x) => x.kz === kz);
  if (!s) throw new Error(`Sorte ${kz}`);
  return s;
};

/** Dichte aus der Tabelle «Unterscheidungsmerkmale» TB S. 194 (ein Wert je Sorte). PUR-Schaum ≈ 0,05. */
export const RHO_TB194: Record<string, number> = {
  ABS: 1.05, CA: 1.31, MF: 1.5, PA: 1.1, PC: 1.2, PE: 0.92, PF: 1.4, PMMA: 1.18, POM: 1.42, PP: 0.91, PS: 1.05, PTFE: 2.2, PUR: 1.26,
  'PVC-U': 1.38, SAN: 1.08, SB: 1.05, UF: 1.5, UP: 2.0,
};

/** Schwebeprobe TB S. 194: Kunststoffe schweben in einer Lösung gleicher Dichte. */
export const SCHWEBE: { von: number; bis: number; kz: string }[] = [
  { von: 0.9, bis: 1.0, kz: 'PB, PE, PIB, PP' },
  { von: 1.0, bis: 1.2, kz: 'ABS, ASA, CAB, CP, PA, PC, PMMA, PS, SAN, SB' },
  { von: 1.2, bis: 1.5, kz: 'CA, PBT, PET, POM, PSU, PUR' },
  { von: 1.5, bis: 1.8, kz: 'organisch gefüllte Pressmassen' },
  { von: 1.8, bis: 2.2, kz: 'PTFE' },
];

/** Brennprobe TB S. 194 (gekürzt, eigene Worte). */
export const BRENN: [string, string][] = [
  ['PVC-U', 'schwer entflammbar, erlischt ausserhalb der Flamme, riecht nach Salzsäure'],
  ['PE', 'helle Flamme mit blauem Kern, tropft brennend ab, riecht nach Paraffin (Kerze)'],
  ['PA', 'blaue Flamme mit gelbem Rand, zieht Fäden, riecht nach verbranntem Horn'],
  ['PMMA', 'leuchtende Flamme, knistert, tropft, riecht fruchtig'],
  ['POM', 'bläuliche Flamme, tropft, riecht nach Formaldehyd'],
  ['PS', 'gelbe Flamme, russt stark, riecht süsslich nach Leuchtgas'],
  ['PTFE', 'brennt nicht, bei Rotglut stechender Geruch'],
  ['PC', 'gelbe Flamme, erlischt ausserhalb der Flamme, russt, riecht nach Phenol'],
];

// ---------------------------------------------------------------- Kurzzeichen
/** Kennbuchstaben für besondere Eigenschaften (TB S. 193, DIN EN ISO 1043-1), Auswahl. */
export const KENN: Record<string, string> = {
  C: 'chloriert', D: 'Dichte', E: 'verschäumt', H: 'hoch', I: 'schlagzäh', L: 'linear, niedrig', P: 'weichmacherhaltig', U: 'weichmacherfrei', X: 'vernetzt',
};
/** Kurzzeichen mit Kennbuchstaben: Bedeutung in eigenen Worten (TB S. 193, 196). */
export const MIT_KENN: { k: string; basis: string; zusatz: string; heisst: string }[] = [
  { k: 'PVC-U', basis: 'PVC', zusatz: 'U', heisst: 'Hart-PVC, ohne Weichmacher' },
  { k: 'PVC-P', basis: 'PVC', zusatz: 'P', heisst: 'Weich-PVC, mit Weichmacher' },
  { k: 'PE-HD', basis: 'PE', zusatz: 'HD', heisst: 'Polyethylen hoher Dichte' },
  { k: 'PE-LD', basis: 'PE', zusatz: 'LD', heisst: 'Polyethylen niedriger Dichte' },
  { k: 'PS-E', basis: 'PS', zusatz: 'E', heisst: 'Polystyrol, verschäumt' },
  { k: 'PS-I', basis: 'PS', zusatz: 'I', heisst: 'Polystyrol, schlagzäh' },
  { k: 'PE-X', basis: 'PE', zusatz: 'X', heisst: 'Polyethylen, vernetzt' },
];
/** Füll- und Verstärkungsstoffe: 1. Buchstabe Material, 2. Buchstabe Form (TB S. 193, DIN EN ISO 1043-2). */
export const MATERIAL: Record<string, string> = { A: 'Aramid', C: 'Kohlenstoff', G: 'Glas', K: 'Calciumcarbonat', M: 'Mineral', Q: 'Silikat', T: 'Talk', W: 'Holz' };
export const FORM: Record<string, string> = { B: 'Kugeln', D: 'Pulver', F: 'Fasern', M: 'Matte', R: 'Roving', W: 'Gewebe' };
/** Kurzname eines gefüllten Kunststoffs, Schreibweise NA S. 367 (PA 66-GF30). TB S. 198 schreibt «PA 66 GF 30». */
export interface Gefuellt { basis: string; mat: string; form: string; anteil: number }
export const GEFUELLT: Gefuellt[] = [
  { basis: 'PA 66', mat: 'G', form: 'F', anteil: 30 },
  { basis: 'PA 6', mat: 'G', form: 'F', anteil: 30 },
  { basis: 'POM', mat: 'G', form: 'F', anteil: 25 },
  { basis: 'PP', mat: 'T', form: 'D', anteil: 20 },
  { basis: 'EP', mat: 'G', form: 'F', anteil: 30 },
  { basis: 'PA 66', mat: 'C', form: 'F', anteil: 20 },
  { basis: 'PP', mat: 'G', form: 'B', anteil: 20 },
  { basis: 'UP', mat: 'Q', form: 'D', anteil: 60 },
  { basis: 'PA 6', mat: 'M', form: 'D', anteil: 40 },
];
export const gefuelltName = (g: Gefuellt) => `${g.basis}-${g.mat}${g.form}${g.anteil}`;
/** Liest «PA 66-GF30» oder «PA 66 GF 30» (TB-Schreibweise). */
export function liesGefuellt(k: string): Gefuellt {
  const m = k.match(/^(.+?)[- ]([A-Z])([A-Z])\s?(\d+)$/);
  if (!m) throw new Error(`Kurzzeichen ${k}`);
  return { basis: m[1].trim(), mat: m[2], form: m[3], anteil: Number(m[4]) };
}
/** Masse des Füllstoffs: Anteil ist ein Massenanteil in % (NA S. 368, Fussnote 2). */
export const fuellMasse = (mTeil: number, anteil: number) => (mTeil * anteil) / 100;

// ---------------------------------------------------------------- Rechnen
/** Masse in g aus ρ in g/cm³ und V in cm³. */
export const masse = (rho: number, vCm3: number) => rho * vCm3;
/** Quader in cm³ aus mm. */
export const vQuader = (l: number, b: number, h: number) => (l * b * h) / 1000;
/** Zylinder in cm³ aus mm. */
export const vZylinder = (d: number, l: number) => (Math.PI * d * d * l) / 4 / 1000;

/** Zugversuch TB S. 202: σ = F / S₀ in N/mm², ε = ΔL / L₀ · 100 %. */
export const spannung = (F: number, S0: number) => F / S0;
export const dehnung = (dL: number, L0: number) => (dL / L0) * 100;
/** Probenkörper Typ 1A und 1B nach DIN EN ISO 527-2 (TB S. 202): L₀, h, b in mm. */
export const PROBE = { '1A': { L0: 75, h: 4, b: 10 }, '1B': { L0: 50, h: 4, b: 10 } } as const;

/** Kugeldruckhärte TB S. 202: H in N/mm² bei Prüfkraft F_m (N) und Eindrucktiefe h (mm). */
export const KD_TIEFEN = [0.16, 0.18, 0.2, 0.22, 0.24, 0.26, 0.28, 0.3, 0.32, 0.34];
export const KD_TAB: Record<number, number[]> = {
  49: [22, 19, 16, 15, 13, 12, 11, 10, 9, 9],
  132: [59, 51, 44, 39, 35, 32, 30, 27, 25, 24],
  358: [160, 137, 120, 106, 96, 87, 80, 74, 68, 64],
  961: [430, 370, 320, 290, 260, 234, 214, 198, 184, 171],
};
export const KD_KRAEFTE = [49, 132, 358, 961];
export const kugeldruck = (F: number, h: number) => {
  const i = KD_TIEFEN.findIndex((x) => Math.abs(x - h) < 1e-9);
  if (i < 0 || !KD_TAB[F]) throw new Error('Tabellenwert fehlt');
  return KD_TAB[F][i];
};
/** Shore-Härte TB S. 202: Shore D, wenn Shore A über 90; Shore A, wenn Shore D unter 20. */
export const SHORE = { A: { fmax: 7.3, fa: 10 }, D: { fmax: 40.05, fa: 50 } };

/** Längenausdehnung: α_l in 1/K. PS TB S. 124, Stahl RB S. 131, Porzellan und Korund TB S. 124. */
export const ALPHA = { PS: 0.00007, Stahl: 0.0000119, Porzellan: 0.000004, Korund: 0.0000065, Al: 0.0000238 } as const;
export const laengenaenderung = (a: number, l: number, dt: number) => a * l * dt;

/** E-Modul in N/mm²: Kunststoffe 500 … 3500 (FK S. 391), Stahl 210'000, GFK bis 30'000, CFK bis 160'000, Al rund 70'000 (FK S. 393). */
export const E = { kunststoffVon: 500, kunststoffBis: 3500, Stahl: 210000, GFK: 30000, CFK: 160000, Al: 70000 } as const;

// ---------------------------------------------------------------- Verbundwerkstoffe
/** FK S. 393, Tabellen 1 und 2: Höchstwerte der Zugfestigkeit, E-Modul, Dichte. */
export const VERBUND: Record<'GFK' | 'CFK' | 'Stahl' | 'Al', { name: string; rm: number; e: number; rho: number }> = {
  GFK: { name: 'GFK', rm: 1000, e: 30000, rho: 2.0 },
  CFK: { name: 'CFK', rm: 1500, e: 160000, rho: 1.5 },
  Stahl: { name: 'Vergütungsstahl', rm: 1500, e: 210000, rho: 7.8 },
  Al: { name: 'Al-Legierung', rm: 500, e: 70000, rho: 2.7 },
};
export type VKey = keyof typeof VERBUND;
/** Verstärkungsfasern TB S. 201 (Dichte in kg/dm³, Zugfestigkeit in N/mm²). */
export const FASER: Record<'GF' | 'AF' | 'CF', { name: string; rho: [number, number]; rm: [number, number]; iso: string }> = {
  GF: { name: 'Glasfaser', rho: [2.52, 2.52], rm: [3400, 3400], iso: 'isotrop' },
  AF: { name: 'Aramidfaser', rho: [1.45, 1.45], rm: [3400, 3800], iso: 'stark anisotrop' },
  CF: { name: 'Kohlenstofffaser', rho: [1.6, 2.0], rm: [1750, 5000], iso: 'stark anisotrop' },
};
/** Dichte eines Faserverbunds aus dem Faser-Volumenanteil φ (0 … 1). Folgt aus m = ρ · V für Fasern und Harz (eigene Herleitung, nicht im Buch). */
export const rhoVerbund = (phi: number, rhoF: number, rhoM: number) => phi * rhoF + (1 - phi) * rhoM;

/** Verbundwerkstoffarten FK S. 392 mit Beispielen FK S. 393–396. */
export type VArt = 'faser' | 'teilchen' | 'durch' | 'schicht' | 'struktur';
export const VARTEN: Record<VArt, { name: string; bsp: string[] }> = {
  faser: { name: 'faserverstärkt', bsp: ['GFK-Motorhaube', 'CFK-Rotorflügel', 'Bootskörper aus GFK'] },
  teilchen: { name: 'teilchenverstärkt', bsp: ['Hartmetall-Wendeschneidplatte', 'Maschinengestell aus Polymerbeton', 'Schleifscheibe'] },
  durch: { name: 'Durchdringungsverbund', bsp: ['ölgetränktes Sinterlager'] },
  schicht: { name: 'Schichtverbund', bsp: ['Bimetallstreifen', 'plattiertes Blech', 'Hartgewebe-Platte'] },
  struktur: { name: 'Strukturverbund', bsp: ['Pkw-Stossfänger', 'Pkw-Karosserie'] },
};
export const V_ARTEN = Object.keys(VARTEN) as VArt[];

/** Herstellverfahren für Faserverbund FK S. 394: Bauteil → Verfahren. */
export const VERFAHREN: [string, string][] = [
  ['kleines Zahnrad mit Kurzfasern, grosse Serie', 'Spritzgiessen'],
  ['Druckbehälter, Rohr oder Tank (rund)', 'Nasswickeln'],
  ['Bootsrumpf, sehr gross, kleine Stückzahl', 'Laminieren'],
  ['Motorhaube in grosser Stückzahl', 'Warm-Formpressen'],
];
export const VERFAHREN_NAMEN = ['Spritzgiessen', 'Nasswickeln', 'Laminieren', 'Warm-Formpressen', 'Faserharzspritzen'];

// ---------------------------------------------------------------- Keramik
/** FK S. 369–370. */
export const KERAMIK: { name: string; stoff: string; verw: string }[] = [
  { name: 'Silikatkeramik', stoff: 'technisches Porzellan', verw: 'Isolierteile in Heizgeräten, Schaltern, Lampen' },
  { name: 'Oxidkeramik', stoff: 'Aluminiumoxid Al₂O₃', verw: 'Schneidplatten, Fadenführer, Dichtscheiben' },
  { name: 'Nichtoxidkeramik', stoff: 'Siliciumcarbid SiC', verw: 'Schutzrohre für Thermometer, Gleitringe' },
  { name: 'Nichtoxidkeramik', stoff: 'Siliciumnitrid Si₃N₄', verw: 'Wälzlagerkugeln, schnell bewegte Teile' },
  { name: 'Kohlenstoff-Keramik', stoff: 'Kohlenstoff mit SiC', verw: 'Bremsscheiben für Sportwagen' },
];
export const KERAMIK_SCHRITTE = ['Mahlen und Mischen', 'Formgebung (Grünling)', 'Brennen (Sintern)', 'Endbearbeitung'] as const;
/** Brenntemperatur 1400 … 2500 °C, Dichte 2 … 4 kg/dm³, temperaturbeständig bis etwa 1500 °C (FK S. 369). */
export const KERAMIK_WERTE = { brennVon: 1400, brennBis: 2500, rhoVon: 2, rhoBis: 4, tMax: 1500 };
