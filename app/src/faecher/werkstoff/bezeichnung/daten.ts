// Daten und Rechnungen zum Kapitel «Stahl und Gusseisen: Bezeichnungen».
// Quellen (eigene Zusammenfassung, kein Buchtext):
//   Tabellenbuch Metall (TB) S. 128–147 (Einteilung, Werkstoffnummern, Kurznamen, Stahlsorten), S. 171–174 (Gusseisen, Stahlguss)
//   Fachkunde Metall (FK) S. 349–361 (Bezeichnungssystem, Stahlsorten, Gusseisen)
//   Normen-Auszug SNV 2018 (NA) S. 311–320, 344–345
// Werkstoffnummern und Festigkeitswerte aus den TB-Tabellen. Für Übungen, nicht für die Konstruktion.
import { fmt } from '../../../core/zahl';

// ---------------------------------------------------------------- Legierungsfaktoren (TB S. 133)
/** Multiplikationsfaktoren für niedriglegierte Stähle nach TB S. 133. FK S. 350 und NA S. 315 nennen weniger Elemente. */
export const FAKTOR: Record<string, number> = {
  Cr: 4, Co: 4, Mn: 4, Ni: 4, Si: 4, W: 4,
  Al: 10, Be: 10, Cu: 10, Mo: 10, Nb: 10, Pb: 10, Ta: 10, Ti: 10, V: 10, Zr: 10,
  C: 100, Ce: 100, N: 100, P: 100, S: 100,
  B: 1000,
};
export const FAKTOR_REIHEN: [number, string[]][] = [
  [4, ['Cr', 'Co', 'Mn', 'Ni', 'Si', 'W']],
  [10, ['Al', 'Be', 'Cu', 'Mo', 'Nb', 'Pb', 'Ta', 'Ti', 'V', 'Zr']],
  [100, ['C', 'Ce', 'N', 'P', 'S']],
  [1000, ['B']],
];

export const ELEMENT: Record<string, string> = {
  Al: 'Aluminium', B: 'Bor', Be: 'Beryllium', C: 'Kohlenstoff', Ce: 'Cer', Co: 'Cobalt', Cr: 'Chrom', Cu: 'Kupfer',
  Mn: 'Mangan', Mo: 'Molybdän', N: 'Stickstoff', Nb: 'Niob', Ni: 'Nickel', P: 'Phosphor', Pb: 'Blei', S: 'Schwefel',
  Si: 'Silizium', Ta: 'Tantal', Ti: 'Titan', V: 'Vanadium', W: 'Wolfram', Zr: 'Zirkonium',
};

/** Grenzwerte für unlegierte Stähle in % (TB S. 128, FK S. 352, NA Tab. 311/1, Auswahl). */
export const GRENZE: Record<string, number> = {
  Al: 0.3, Co: 0.3, Cr: 0.3, Cu: 0.4, Mn: 1.65, Mo: 0.08, Ni: 0.3, Pb: 0.4, Si: 0.6, V: 0.1, W: 0.3, Ti: 0.05,
};

/** Prozentangabe ohne überflüssige Nullen. */
export const pz = (x: number) => fmt(x, 3);

// ---------------------------------------------------------------- Kurznamen lesen
export type Gruppe = 'verwendung' | 'unlegiert' | 'niedrig' | 'hoch' | 'hs';
export const GRUPPE_NAME: Record<Gruppe, string> = {
  verwendung: 'nach Verwendung und Eigenschaften',
  unlegiert: 'unlegiert, Mn unter 1 %',
  niedrig: 'niedriglegiert (jedes Element unter 5 %)',
  hoch: 'hochlegiert (mindestens ein Element ab 5 %)',
  hs: 'Schnellarbeitsstahl',
};

export interface Anteil { sym: string; zahl?: number; faktor?: number; gehalt?: number }
export interface Lesung {
  kurz: string;
  gruppe: Gruppe;
  /** Stahlguss: G vorangestellt */
  guss: boolean;
  /** Kennbuchstabe (S, E, P …, C, X, HS) oder '' */
  kenn: string;
  /** Kohlenstoff in % (nur chemische Bezeichnung, nicht bei HS) */
  c?: number;
  /** Kennzahl für C (vor der Division) */
  cZahl?: number;
  anteile: Anteil[];
  /** Zahl der Eigenschaft (Streckgrenze usw.) bei Bezeichnung nach Verwendung */
  wert?: number;
  /** Zusatzsymbole am Hauptsymbol (ohne +) */
  zusatz: string;
  /** Zusatzsymbole für Stahlerzeugnisse (nach +) */
  plus: string[];
}

const ELEMENTE = (s: string) => s.match(/[A-Z][a-z]?/g) ?? [];

/** Kurzname eines Stahls (oder Stahlgusses) zerlegen und die Gehalte rechnen. */
export function lies(kurzname: string): Lesung {
  const [haupt, ...plus] = kurzname.replace(/\s/g, '').split('+');
  let k = haupt;
  const guss = /^G(?=[SEPX\d]|C\d)/.test(k);
  if (guss) k = k.slice(1);
  const basis = { kurz: kurzname, guss, plus, zusatz: '', anteile: [] as Anteil[] };
  let m: RegExpMatchArray | null;
  if ((m = k.match(/^HS(\d+(?:-\d+)*)([A-Z]*)$/))) {
    const z = m[1].split('-').map(Number);
    const anteile = ['W', 'Mo', 'V', 'Co'].slice(0, z.length).map((sym, i) => ({ sym, zahl: z[i], faktor: 1, gehalt: z[i] }));
    return { ...basis, gruppe: 'hs', kenn: 'HS', anteile, zusatz: m[2] };
  }
  if ((m = k.match(/^X(\d+)([A-Z][A-Za-z]*?)(\d+(?:-\d+)*)?([A-Z]*)$/))) {
    const sy = ELEMENTE(m[2]);
    const z = m[3] ? m[3].split('-').map(Number) : [];
    const anteile = sy.map((sym, i) => (i < z.length ? { sym, zahl: z[i], faktor: 1, gehalt: z[i] } : { sym }));
    return { ...basis, gruppe: 'hoch', kenn: 'X', cZahl: Number(m[1]), c: Number(m[1]) / 100, anteile, zusatz: m[4] };
  }
  if ((m = k.match(/^C(\d+)([A-Z]*)$/))) {
    return { ...basis, gruppe: 'unlegiert', kenn: 'C', cZahl: Number(m[1]), c: Number(m[1]) / 100, zusatz: m[2] };
  }
  if ((m = k.match(/^(\d+)([A-Z][A-Za-z]*?)(\d+(?:-\d+)*)$/))) {
    const sy = ELEMENTE(m[2]);
    const z = m[3].split('-').map(Number);
    const anteile = sy.map((sym, i) => (i < z.length ? { sym, zahl: z[i], faktor: FAKTOR[sym], gehalt: z[i] / FAKTOR[sym] } : { sym }));
    return { ...basis, gruppe: 'niedrig', kenn: '', cZahl: Number(m[1]), c: Number(m[1]) / 100, anteile };
  }
  if ((m = k.match(/^([SEPBLRTYMDH])([A-Z]?)(\d+)(.*)$/))) {
    return { ...basis, gruppe: 'verwendung', kenn: m[1] + m[2], wert: Number(m[3]), zusatz: m[4] };
  }
  throw new Error(`Kurzname nicht lesbar: ${kurzname}`);
}

/** Gehalt eines Elements in % (undefined = nur «geringer Gehalt», nicht angegeben). */
export const gehalt = (kurz: string, sym: string) => lies(kurz).anteile.find((a) => a.sym === sym)?.gehalt;

// ---------------------------------------------------------------- Kennbuchstaben nach Verwendung (TB S. 131, FK S. 349)
export const KENN: Record<string, { name: string; zahl: string }> = {
  S: { name: 'Stähle für den Stahlbau', zahl: 'Mindeststreckgrenze R_e in N/mm²' },
  E: { name: 'Stähle für den Maschinenbau', zahl: 'Mindeststreckgrenze R_e in N/mm²' },
  P: { name: 'Stähle für den Druckbehälterbau', zahl: 'Mindeststreckgrenze R_e in N/mm²' },
  L: { name: 'Stähle für Leitungsrohre', zahl: 'Mindeststreckgrenze R_e in N/mm²' },
  B: { name: 'Betonstähle', zahl: 'Streckgrenze R_e in N/mm²' },
  R: { name: 'Schienenstähle', zahl: 'Mindesthärte nach Brinell HBW' },
  Y: { name: 'Spannstähle', zahl: 'Mindestzugfestigkeit R_m in N/mm²' },
  D: { name: 'Flacherzeugnisse zum Kaltumformen', zahl: 'Walzzustand und Kennzahl der Sorte' },
  H: { name: 'Flacherzeugnisse aus höherfesten Stählen', zahl: 'Walzzustand und Mindeststreckgrenze' },
  M: { name: 'Elektroblech und -band', zahl: 'Ummagnetisierungsverlust und Dicke' },
};

/** Kerbschlagarbeit nach TB S. 131, FK S. 349, NA Tab. 317/1. */
export const KERB_ARBEIT: Record<string, number> = { J: 27, K: 40, L: 60 };
export const KERB_TEMP: Record<string, number> = { R: 20, '0': 0, '2': -20, '3': -30, '4': -40, '5': -50, '6': -60 };
/** Kerbschlag-Zusatzsymbol (JR, J0, J2, K2 …) lesen. */
export function kerb(z: string): { arbeit: number; temp: number } | null {
  const m = z.match(/^([JKL])([R0-6])/);
  return m ? { arbeit: KERB_ARBEIT[m[1]], temp: KERB_TEMP[m[2]] } : null;
}
export const grad = (t: number) => `${t > 0 ? '+' : t < 0 ? '−' : ''}${Math.abs(t)} °C`;

/** Zusatzsymbole für Stahlerzeugnisse (nach +), Auswahl TB S. 131–134, FK S. 351, NA Tab. 313/1. */
export const PLUS: Record<string, string> = {
  A: 'weichgeglüht', AR: 'wie gewalzt', C: 'kaltverfestigt (kaltgezogen)', N: 'normalgeglüht', QT: 'vergütet',
  U: 'unbehandelt', Z: 'feuerverzinkt', S: 'behandelt auf Scherbarkeit', TH: 'behandelt auf Härtespanne', BC: 'warmgeformt und gestrahlt',
  AT: 'lösungsgeglüht', SR: 'spannungsarmgeglüht', H: 'mit Härtbarkeit', SH: 'gewalzt und geschält', G: 'geschliffen',
};

/** Zusatzsymbole bei unlegierten C-Stählen (TB S. 133–134, FK S. 350, NA Tab. 315/1). */
export const C_ZUSATZ: Record<string, string> = {
  E: 'vorgeschriebener max. Schwefelgehalt',
  R: 'vorgeschriebener Bereich des Schwefelgehalts',
  U: 'für Werkzeuge',
  D: 'zum Drahtziehen',
  S: 'für Federn',
  W: 'für Schweissdraht',
  C: 'besondere Eignung zum Kaltumformen',
};

/** Zusatzsymbole bei S-Stählen (Auswahl TB S. 131, FK S. 349). */
export const S_ZUSATZ: Record<string, string> = {
  C: 'besondere Kaltumformbarkeit', N: 'normalgeglüht oder normalisierend gewalzt', M: 'thermomechanisch gewalzt',
  Q: 'vergütet', L: 'für tiefe Temperaturen', W: 'wetterfest', H: 'Hohlprofil',
};

// ---------------------------------------------------------------- Stahlsorten (TB S. 136–147, FK S. 353–354)
export type Sorte = 'baustahl' | 'feinkorn' | 'einsatz' | 'verguetung' | 'nitrier' | 'automaten' | 'kaltarbeit' | 'warmarbeit' | 'schnell' | 'nichtrostend' | 'feder';
export const SORTE: Record<Sorte, { name: string; eig: string; bsp: string }> = {
  baustahl: { name: 'unlegierter Baustahl', eig: 'preiswert, ohne Wärmebehandlung, gut schweissbar (ausser S185, E-Stähle)', bsp: 'Schweisskonstruktionen, Träger, einfache Maschinenteile' },
  feinkorn: { name: 'Feinkornbaustahl', eig: 'wenig C, sehr gut schweissbar, zäh, sprödbruchunempfindlich', bsp: 'hoch belastete Schweisskonstruktionen, Pressengestelle' },
  einsatz: { name: 'Einsatzstahl', eig: 'wenig C (etwa 0,1–0,2 %), Rand aufkohlen und härten: harter Rand, zäher Kern', bsp: 'Zahnräder, Ritzelwellen, Gelenkwellen' },
  verguetung: { name: 'Vergütungsstahl', eig: 'C etwa 0,2–0,65 %, durch Vergüten fest und zäh', bsp: 'Getriebewellen, Achsen, Schrauben' },
  nitrier: { name: 'Nitrierstahl', eig: 'durch Nitrieren dünne, sehr harte Randschicht, geringster Verzug', bsp: 'Ventile, Spindeln, Kolbenstangen' },
  automaten: { name: 'Automatenstahl', eig: 'mehr Schwefel, zum Teil Blei: kurze Späne', bsp: 'Massendrehteile auf Drehautomaten' },
  kaltarbeit: { name: 'Kaltarbeitsstahl', eig: 'Werkzeuge bis etwa 200 °C', bsp: 'Schneidstempel, Meissel, Spritzgiessformen' },
  warmarbeit: { name: 'Warmarbeitsstahl', eig: 'Werkzeuge bis etwa 400 °C', bsp: 'Druckgiessformen, Schmiedegesenke' },
  schnell: { name: 'Schnellarbeitsstahl', eig: 'Schneidstoff bis etwa 600 °C', bsp: 'Bohrer, Fräser, Gewindebohrer' },
  nichtrostend: { name: 'nichtrostender Stahl', eig: 'mindestens 10,5 % Cr, höchstens 1,2 % C', bsp: 'Lebensmittelindustrie, Behälter, Armaturen' },
  feder: { name: 'Federstahl', eig: 'grosses elastisches Formänderungsvermögen, hohe Dauerfestigkeit', bsp: 'Blattfedern, Schraubenfedern, Tellerfedern' },
};
export const SORTEN = Object.keys(SORTE) as Sorte[];

export interface Stahl { k: string; nr: string; sorte: Sorte; re?: number }
const st = (sorte: Sorte, ...l: [string, string, number?][]): Stahl[] => l.map(([k, nr, re]) => ({ k, nr, sorte, re }));

/** Stahlsorten mit Werkstoffnummer (TB S. 139–147). re = Mindeststreckgrenze bis 16 mm (nur Baustähle). */
export const STAEHLE: Stahl[] = [
  ...st('baustahl', ['S235JR', '1.0038', 235], ['S235J0', '1.0114', 235], ['S235J2', '1.0117', 235], ['S275JR', '1.0044', 275], ['S275J0', '1.0143', 275],
    ['S275J2', '1.0145', 275], ['S355JR', '1.0045', 355], ['S355J0', '1.0553', 355], ['S355J2', '1.0577', 355], ['S355K2', '1.0596', 355],
    ['S450J0', '1.0590', 450], ['E295', '1.0050', 295], ['E335', '1.0060', 335], ['E360', '1.0070', 360]),
  ...st('feinkorn', ['S275N', '1.0490', 275], ['S355N', '1.0545', 355], ['S275M', '1.8818', 275], ['S355M', '1.8823', 355], ['S460N', '1.8901', 460]),
  ...st('einsatz', ['C10E', '1.1121'], ['C15E', '1.1141'], ['17Cr3', '1.7016'], ['28Cr4', '1.7030'], ['20MoCr4', '1.7321'], ['16MnCr5', '1.7131'],
    ['20MnCr5', '1.7147'], ['16NiCr4', '1.5714'], ['15NiCr13', '1.5752'], ['18CrMo4', '1.7243'], ['17CrNi6-6', '1.5918'], ['18CrNiMo7-6', '1.6587']),
  ...st('verguetung', ['C35E', '1.1181'], ['C45E', '1.1191'], ['C55E', '1.1203'], ['C60E', '1.1221'], ['28Mn6', '1.1170'], ['34Cr4', '1.7033'],
    ['41Cr4', '1.7035'], ['25CrMo4', '1.7218'], ['34CrMo4', '1.7220'], ['42CrMo4', '1.7225'], ['50CrMo4', '1.7228'], ['36CrNiMo4', '1.6511'],
    ['30CrNiMo8', '1.6580'], ['34CrNiMo6', '1.6582']),
  ...st('nitrier', ['31CrMo12', '1.8515'], ['31CrMoV9', '1.8519'], ['34CrAlMo5-10', '1.8507'], ['41CrAlMo7-10', '1.8509'], ['34CrAlNi7-10', '1.8550']),
  ...st('automaten', ['11SMn30', '1.0715'], ['11SMnPb30', '1.0718'], ['10S20', '1.0721'], ['10SPb20', '1.0722'], ['35S20', '1.0726'], ['46S20', '1.0727'], ['44SMn28', '1.0762']),
  ...st('kaltarbeit', ['C45U', '1.1730'], ['C70U', '1.1520'], ['C80U', '1.1525'], ['C105U', '1.1545'], ['102Cr6', '1.2067'], ['90MnCrV8', '1.2842'],
    ['60WCrV8', '1.2550'], ['X153CrMoV12', '1.2379'], ['X210CrW12', '1.2436']),
  ...st('warmarbeit', ['55NiCrMoV7', '1.2714'], ['X37CrMoV5-1', '1.2343'], ['X38CrMoV5-3', '1.2367'], ['32CrMoV12-28', '1.2365']),
  ...st('schnell', ['HS6-5-2-5', '1.3243'], ['HS10-4-3-10', '1.3207'], ['HS2-9-2', '1.3348']),
  ...st('nichtrostend', ['X5CrNi18-10', '1.4301'], ['X2CrNi18-9', '1.4307'], ['X4CrNi18-12', '1.4303'], ['X5CrNiMo17-12-2', '1.4401'],
    ['X6CrNiMoTi17-12-2', '1.4571'], ['X8CrNiS18-9', '1.4305'], ['X6Cr17', '1.4016'], ['X20Cr13', '1.4021'], ['X30Cr13', '1.4028'], ['X46Cr13', '1.4034']),
  ...st('feder', ['38Si7', '1.5023'], ['55Cr3', '1.7176'], ['61SiCr7', '1.7108'], ['51CrV4', '1.8159']),
];
export const stahl = (k: string) => STAEHLE.find((s) => s.k === k)!;

// ---------------------------------------------------------------- Werkstoffnummern (TB S. 130, FK S. 351, NA S. 319)
export type Klasse = 'uq' | 'ue' | 'lq' | 'le';
export const KLASSE: Record<Klasse, string> = {
  uq: 'unlegierter Qualitätsstahl', ue: 'unlegierter Edelstahl', lq: 'legierter Qualitätsstahl', le: 'legierter Edelstahl',
};
/** Hauptgüteklasse aus der Stahlgruppennummer (zwei Ziffern nach «1.»). */
export function klasse(g: number): Klasse {
  if ([8, 9, 98, 99].includes(g)) return 'lq';
  if (g <= 7 || (g >= 90 && g <= 97)) return 'uq';
  if (g >= 10 && g <= 19) return 'ue';
  return 'le';
}
/** Stahlgruppen nach TB S. 130 (Auswahl). */
export function stahlgruppe(g: number): string {
  const t: [number[], string][] = [
    [[0, 1, 91], 'allgemeine Baustähle, R_m < 500 N/mm²'],
    [[2, 92], 'sonstige Baustähle, nicht zur Wärmebehandlung, R_m < 500 N/mm²'],
    [[3, 93], 'Stähle mit C < 0,12 % oder R_m < 400 N/mm²'],
    [[4, 94], 'Stähle mit 0,12 % ≤ C < 0,25 % oder 400 ≤ R_m < 500 N/mm²'],
    [[5, 95], 'Stähle mit 0,25 % ≤ C < 0,55 % oder 500 ≤ R_m < 700 N/mm²'],
    [[6, 96], 'Stähle mit C ≥ 0,55 % oder R_m ≥ 700 N/mm²'],
    [[7, 97], 'Stähle mit höherem Phosphor- oder Schwefelgehalt'],
    [[8, 98, 10], 'Stähle mit besonderen physikalischen Eigenschaften'],
    [[9, 99], 'Stähle für verschiedene Anwendungsbereiche'],
    [[11], 'Bau-, Maschinenbau- und Druckbehälterstähle mit C < 0,5 %'],
    [[12], 'Bau-, Maschinenbau- und Druckbehälterstähle mit C ≥ 0,5 %'],
    [[13], 'Bau-, Maschinenbau- und Behälterstähle mit besonderen Anforderungen'],
    [[15, 16, 17, 18], 'unlegierte Werkzeugstähle'],
    [[20, 21, 22, 23, 24, 25, 26, 27, 28], 'legierte Werkzeugstähle'],
    [[32], 'Schnellarbeitsstähle mit Cobalt'],
    [[33], 'Schnellarbeitsstähle ohne Cobalt'],
    [[34], 'verschleissfeste Stähle'],
    [[35], 'Wälzlagerstähle'],
    [[40, 41, 42, 43, 44, 45], 'nichtrostende Stähle'],
    [[47, 48], 'hitzebeständige Stähle'],
    [[85], 'Nitrierstähle'],
    [[87, 88, 89], 'hochfeste schweissgeeignete Stähle'],
  ];
  const e = t.find(([n]) => n.includes(g));
  if (e) return e[1];
  if (g >= 50 && g <= 84) return 'Bau-, Maschinenbau- und Behälterstähle mit Legierungen';
  return 'andere Stahlgruppe';
}
/** «1.7225» → Hauptgruppe, Stahlgruppe, Zählnummer */
export function nummer(nr: string): { haupt: number; gruppe: number; zaehl: string } {
  const m = nr.match(/^(\d)\.(\d\d)(\d\d(?:\d\d)?)$/);
  if (!m) throw new Error(`Werkstoffnummer nicht lesbar: ${nr}`);
  return { haupt: Number(m[1]), gruppe: Number(m[2]), zaehl: m[3] };
}

// ---------------------------------------------------------------- Gusseisen (TB S. 171–174, FK S. 358–360, NA S. 345)
export type Grafit = 'L' | 'S' | 'M' | 'V' | 'N';
export const GRAFIT: Record<Grafit, { name: string; form: string; nr: number }> = {
  L: { name: 'Gusseisen mit Lamellengrafit', form: 'lamellar (Blättchen)', nr: 1 },
  V: { name: 'Gusseisen mit Vermiculargrafit', form: 'vermicular (wurmförmig)', nr: 2 },
  S: { name: 'Gusseisen mit Kugelgrafit', form: 'kugelig', nr: 3 },
  M: { name: 'Temperguss', form: 'Temperkohle (Flocken)', nr: 4 },
  N: { name: 'grafitfreies Gusseisen (Hartguss)', form: 'grafitfrei', nr: 5 },
};
export const GRAFIT_NR = ['', 'lamellar', 'vermicular', 'kugelig', 'Temperkohle', 'grafitfrei'];
export const MATRIX_NR = ['', 'Ferrit', 'Ferrit/Perlit', 'Perlit', 'Ausferrit', 'Austenit', 'Ledeburit'];

export interface Guss { k: string; nr: string; rm?: number; a?: number; hb?: number }
/** Gusseisensorten mit Werkstoffnummer (TB S. 172–174). */
export const GUSS: Guss[] = [
  { k: 'EN-GJL-100', nr: '5.1100', rm: 100 }, { k: 'EN-GJL-150', nr: '5.1200', rm: 150 }, { k: 'EN-GJL-200', nr: '5.1300', rm: 200 },
  { k: 'EN-GJL-250', nr: '5.1301', rm: 250 }, { k: 'EN-GJL-300', nr: '5.1302', rm: 300 }, { k: 'EN-GJL-350', nr: '5.1303', rm: 350 },
  { k: 'EN-GJL-HB155', nr: '5.1101', hb: 155 }, { k: 'EN-GJL-HB175', nr: '5.1201', hb: 175 }, { k: 'EN-GJL-HB195', nr: '5.1304', hb: 195 },
  { k: 'EN-GJL-HB215', nr: '5.1305', hb: 215 }, { k: 'EN-GJL-HB235', nr: '5.1306', hb: 235 }, { k: 'EN-GJL-HB255', nr: '5.1307', hb: 255 },
  { k: 'EN-GJS-350-22', nr: '5.3102', rm: 350, a: 22 }, { k: 'EN-GJS-400-18', nr: '5.3105', rm: 400, a: 18 }, { k: 'EN-GJS-400-15', nr: '5.3106', rm: 400, a: 15 },
  { k: 'EN-GJS-450-10', nr: '5.3107', rm: 450, a: 10 }, { k: 'EN-GJS-500-7', nr: '5.3200', rm: 500, a: 7 }, { k: 'EN-GJS-600-3', nr: '5.3201', rm: 600, a: 3 },
  { k: 'EN-GJS-700-2', nr: '5.3300', rm: 700, a: 2 }, { k: 'EN-GJS-800-2', nr: '5.3301', rm: 800, a: 2 }, { k: 'EN-GJS-900-2', nr: '5.3302', rm: 900, a: 2 },
  { k: 'EN-GJMW-350-4', nr: '5.4200', rm: 350, a: 4 }, { k: 'EN-GJMW-400-5', nr: '5.4202', rm: 400, a: 5 }, { k: 'EN-GJMW-450-7', nr: '5.4203', rm: 450, a: 7 },
  { k: 'EN-GJMW-360-12', nr: '5.4201', rm: 360, a: 12 },
  { k: 'EN-GJMB-350-10', nr: '5.4101', rm: 350, a: 10 }, { k: 'EN-GJMB-450-6', nr: '5.4205', rm: 450, a: 6 }, { k: 'EN-GJMB-550-4', nr: '5.4207', rm: 550, a: 4 },
  { k: 'EN-GJMB-650-2', nr: '5.4300', rm: 650, a: 2 }, { k: 'EN-GJMB-700-2', nr: '5.4301', rm: 700, a: 2 },
];

export interface GussLesung { grafit: Grafit; mikro: string; rm?: number; a?: number; hb?: number; probe: boolean; zusatz: string[] }
/** Gusseisen-Kurzname zerlegen (EN-GJL-200, EN-GJS-400-18C, EN-GJMW-360-12C-W, EN-GJL-HB215). */
export function liesGuss(k: string): GussLesung {
  const m = k.match(/^EN-GJ([LSMVNY])([A-Z]?)-(.+)$/);
  if (!m) throw new Error(`Gusseisen-Kurzname nicht lesbar: ${k}`);
  const teile = m[3].split('-');
  const o: GussLesung = { grafit: m[1] as Grafit, mikro: m[2], probe: false, zusatz: [] };
  const t0 = teile.shift()!;
  const hb = t0.match(/^HB(\d+)$/);
  if (hb) o.hb = Number(hb[1]); else o.rm = Number(t0);
  if (teile.length && /^\d+C?$/.test(teile[0])) {
    const t1 = teile.shift()!;
    o.a = parseInt(t1, 10);
    o.probe = t1.endsWith('C');
  }
  o.zusatz = teile;
  return o;
}
export const MIKRO: Record<string, string> = { W: 'entkohlend geglüht (weiss)', B: 'nicht entkohlend geglüht (schwarz)', A: 'Austenit', F: 'Ferrit', P: 'Perlit' };

/** «5.1305» → Grafitform, Matrix, Kennziffer */
export function gussNummer(nr: string): { grafit: string; matrix: string; kenn: string } {
  const m = nr.match(/^5\.(\d)(\d)(\d\d)$/);
  if (!m) throw new Error(`Gusseisen-Nummer nicht lesbar: ${nr}`);
  return { grafit: GRAFIT_NR[Number(m[1])], matrix: MATRIX_NR[Number(m[2])], kenn: m[3] };
}

// ---------------------------------------------------------------- Stahlguss (TB S. 172–174, FK S. 361, NA S. 344)
export const STAHLGUSS: { k: string; nr: string; rm: string; was: string }[] = [
  { k: 'GE200', nr: '1.0420', rm: '380 … 530', was: 'Stahlguss für allgemeine Verwendung' },
  { k: 'GE240', nr: '1.0446', rm: '450 … 600', was: 'Stahlguss für allgemeine Verwendung' },
  { k: 'G20Mn5', nr: '1.6220', rm: '480 … 620', was: 'Stahlguss mit verbesserter Schweisseignung' },
  { k: 'G34CrMo4', nr: '1.7230', rm: '700 … 850', was: 'Vergütungsstahlguss' },
  { k: 'GX4CrNiMo16-5-1', nr: '1.4405', rm: '760 … 960', was: 'nichtrostender Stahlguss' },
  { k: 'GP240GH', nr: '1.0619', rm: '420 … 600', was: 'Stahlguss für Druckbehälter' },
];

/** Kurzname in Worten (eine Zeile). */
export function inWorten(kurz: string): string {
  const L = lies(kurz);
  const vor = L.guss ? 'Stahlguss, ' : '';
  const rest = L.anteile.filter((a) => a.gehalt === undefined).map((a) => a.sym);
  const wenig = rest.length ? `, wenig ${rest.join(' und ')}` : '';
  const pl = L.plus.length ? `, ${L.plus.map((p) => PLUS[p] ?? `+${p}`).join(', ')}` : '';
  switch (L.gruppe) {
    case 'hs':
      return `${vor}Schnellarbeitsstahl: ${L.anteile.map((a) => `${a.gehalt} % ${a.sym}`).join(', ')}${pl}`;
    case 'hoch':
      return `${vor}hochlegierter Stahl: ${pz(L.c!)} % C, ${L.anteile.filter((a) => a.gehalt !== undefined).map((a) => `${a.gehalt} % ${a.sym}`).join(', ')}${wenig}${pl}`;
    case 'unlegiert':
      return `${vor}unlegierter Stahl: ${pz(L.c!)} % C${L.zusatz ? `, ${L.zusatz.split('').map((z) => C_ZUSATZ[z] ?? z).join(', ')}` : ''}${pl}`;
    case 'niedrig':
      return `${vor}niedriglegierter Stahl: ${pz(L.c!)} % C, ${L.anteile.filter((a) => a.gehalt !== undefined).map((a) => `${pz(a.gehalt!)} % ${a.sym}`).join(', ')}${wenig}${pl}`;
    default: {
      const kb = KENN[L.kenn[0]];
      const ke = kerb(L.zusatz);
      return `${vor}${kb.name}, ${L.wert}${['S', 'E', 'P', 'L', 'B'].includes(L.kenn[0]) ? ' N/mm² Mindeststreckgrenze' : ''}${ke ? `, ${ke.arbeit} J bei ${grad(ke.temp)}` : ''}${pl}`;
    }
  }
}
