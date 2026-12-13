// Daten zum Kapitel «Nichteisenmetalle und Sinterwerkstoffe» (Buchpaket P48, 11.12.2026).
// Werte aus TB S. 124–125 (Stoffwerte), 177–191; FK S. 362–368; NA S. 346–364. Eigene Auswahl, kein Buchtext.
import { fmt } from '../../../core/zahl';

// ---------------------------------------------------------------- Dichte und Einteilung
export type Metall = 'Mg' | 'Al' | 'Ti' | 'Zn' | 'Sn' | 'St' | 'CuZn' | 'Ni' | 'Cu' | 'Ag' | 'Pb' | 'Au' | 'W';
export interface Stoff { name: string; rho: number; schmelz?: number; quelle: string }
/** Dichte in kg/dm³, Schmelztemperatur in °C (TB S. 124–125; Messing Mittelwert aus 8,4 … 8,7). */
export const STOFF: Record<Metall, Stoff> = {
  Mg: { name: 'Magnesium', rho: 1.74, schmelz: 650, quelle: 'TB S. 124 (FK S. 362: 1,7)' },
  Al: { name: 'Aluminium', rho: 2.7, schmelz: 659, quelle: 'TB S. 124 (FK S. 362: 660 °C)' },
  Ti: { name: 'Titan', rho: 4.5, schmelz: 1670, quelle: 'TB S. 125, FK S. 362' },
  Zn: { name: 'Zink', rho: 7.13, schmelz: 419.5, quelle: 'TB S. 125' },
  Sn: { name: 'Zinn', rho: 7.29, schmelz: 231.9, quelle: 'TB S. 125' },
  St: { name: 'Stahl', rho: 7.85, schmelz: 1500, quelle: 'TB S. 125 (unlegiert)' },
  CuZn: { name: 'Messing (CuZn)', rho: 8.5, quelle: 'TB S. 124: 8,4 … 8,7' },
  Ni: { name: 'Nickel', rho: 8.91, schmelz: 1455, quelle: 'TB S. 124' },
  Cu: { name: 'Kupfer', rho: 8.96, schmelz: 1083, quelle: 'TB S. 124 (FK S. 364: 8,94)' },
  Ag: { name: 'Silber', rho: 10.5, schmelz: 961.5, quelle: 'TB S. 125' },
  Pb: { name: 'Blei', rho: 11.3, schmelz: 327.4, quelle: 'TB S. 124' },
  Au: { name: 'Gold', rho: 19.3, schmelz: 1064, quelle: 'TB S. 124' },
  W: { name: 'Wolfram', rho: 19.27, schmelz: 3390, quelle: 'TB S. 125' },
};
/** Grenze Leicht-/Schwermetall nach FK S. 362 und TB S. 186 (TB: in der Fachliteratur auch 4,5). */
export const GRENZE_RHO = 5;
export const istLeicht = (rho: number) => rho < GRENZE_RHO;
/** Dichte der Magnesium-Legierungen (FK S. 363: 1,8 … 2,0; TB S. 124: ≈ 1,8). Für Rechnungen 1,8. */
export const RHO_MG_LEG = 1.8;

/** m = ρ · V. V in cm³, ρ in kg/dm³ (= g/cm³) → m in g. */
export const masse = (rho: number, vCm3: number) => rho * vCm3;
/** Volumen eines Quaders in cm³ aus Massen in mm. */
export const vQuader = (l: number, b: number, h: number) => (l * b * h) / 1000;
/** Volumen eines Zylinders in cm³ aus Massen in mm. */
export const vZylinder = (d: number, l: number) => (Math.PI * d * d * l) / 4 / 1000;
/** Volumen eines Rohrs / einer Buchse in cm³ aus Massen in mm. */
export const vBuchse = (D: number, d: number, l: number) => (Math.PI * (D * D - d * d) * l) / 4 / 1000;
export const kom = (x: number, d = 2) => fmt(x, d);

// ---------------------------------------------------------------- Aluminium-Knetlegierungen
export interface Serie { gruppe: string; haupt: string; aush: 'nein' | 'ja' | 'teils'; rm: string }
/** Erste Ziffer der Werkstoffnummer EN AW-xxxx (TB S. 178, NA Tab. 354/1). */
export const SERIE: Record<number, Serie> = {
  1: { gruppe: 'Rein-Al', haupt: 'Aluminium mindestens 99,00 %', aush: 'nein', rm: '70 … 90' },
  2: { gruppe: 'AlCu', haupt: 'Kupfer', aush: 'ja', rm: '190 … 570' },
  3: { gruppe: 'AlMn', haupt: 'Mangan', aush: 'nein', rm: '100 … 350' },
  4: { gruppe: 'AlSi', haupt: 'Silicium', aush: 'teils', rm: '170 … 380' },
  5: { gruppe: 'AlMg', haupt: 'Magnesium', aush: 'nein', rm: '100 … 450' },
  6: { gruppe: 'AlMgSi', haupt: 'Magnesium und Silicium', aush: 'ja', rm: '100 … 450' },
  7: { gruppe: 'AlZn', haupt: 'Zink', aush: 'ja', rm: '220 … 700' },
  8: { gruppe: 'sonstige', haupt: 'sonstige Elemente', aush: 'nein', rm: '–' },
};

export interface AlKnet { k: string; nr: string; verw: string; rm?: string }
/** Auswahl nach TB S. 179–180 (ohne «EN AW-» geschrieben), FK S. 362–363, NA S. 354–356. */
export const AL_KNET: AlKnet[] = [
  { k: 'Al 99,5', nr: '1050A', verw: 'Apparatebau, Schilder, Verpackungen, Zierleisten', rm: '65 … 95 (O)' },
  { k: 'Al Mn1', nr: '3103', verw: 'Apparatebau, Fahrzeugaufbauten, Wärmetauscher' },
  { k: 'Al Mn1Cu', nr: '3003', verw: 'Dachdeckungen, Fassaden' },
  { k: 'Al Mg1', nr: '5005', verw: 'Fassaden, Fenster, Türen, Beschläge' },
  { k: 'Al Mg2Mn0,3', nr: '5251', verw: 'Geräte der Nahrungsmittelindustrie' },
  { k: 'Al Mg3', nr: '5754', verw: 'Apparatebau, Karosserieteile, Formenbau', rm: '180 … 250 (O)' },
  { k: 'Al Mg5', nr: '5019', verw: 'optische Geräte, Verpackungen' },
  { k: 'Al Mg4,5Mn0,7', nr: '5083', verw: 'Bootskörper, Formen- und Vorrichtungsbau, Maschinengestelle', rm: '270 … 350 (O)' },
  { k: 'Al Mg3Mn', nr: '5454', verw: 'Behälterbau, Tank- und Silofahrzeuge' },
  { k: 'Al Cu4PbMgMn', nr: '2007', verw: 'Automatenlegierung: Drehteile, Frästeile', rm: '≥ 370 (T4)' },
  { k: 'Al Cu4PbMg', nr: '2030', verw: 'Automatenlegierung: Drehteile', rm: '≥ 370 (T4)' },
  { k: 'Al MgSiPb', nr: '6012', verw: 'Automatenlegierung, Hydraulikteile' },
  { k: 'Al Cu4SiMg', nr: '2014', verw: 'Fahrzeug- und Flugzeugbau' },
  { k: 'Al Cu4Mg1', nr: '2024', verw: 'Fahrzeug- und Flugzeugbau', rm: '≥ 425 (T3)' },
  { k: 'Al MgSi', nr: '6060', verw: 'Fenster, Türen, Maschinentische, Profile', rm: '≥ 215 (T6)' },
  { k: 'Al Si1MgMn', nr: '6082', verw: 'Fahrzeug- und Flugzeugbau, Maschinentische', rm: '≥ 310 (T6)' },
  { k: 'Al Zn4,5Mg1', nr: '7020', verw: 'Aufbauten von Schienenfahrzeugen', rm: '≥ 350 (T6)' },
  { k: 'Al Zn5Mg3Cu', nr: '7022', verw: 'Hydraulik, Flugzeugbau, Schrauben', rm: '≥ 490 (T6)' },
  { k: 'Al Zn5,5MgCu', nr: '7075', verw: 'Flugzeug-, Formen- und Vorrichtungsbau', rm: '≥ 540 (T6)' },
];
export const alKnet = (k: string) => AL_KNET.find((a) => a.k === k || a.nr === k);

export interface Anteil { sym: string; gehalt?: number }
/** Elemente aus «Al Mg4,5Mn0,7», «CuZn38Mn1Al» usw. (Basismetall weglassen). */
export function elemente(rest: string): Anteil[] {
  const out: Anteil[] = [];
  for (const m of rest.matchAll(/([A-Z][a-z]?)(\d+(?:,\d+)?)?/g)) out.push({ sym: m[1], gehalt: m[2] ? Number(m[2].replace(',', '.')) : undefined });
  return out;
}

export interface AlLesung { art: 'knet' | 'guss'; rein?: number; anteile: Anteil[]; zustand?: string; verfahren?: string }
/** Liest «EN AW-Al Mg3-H111», «EN AW-Al 99,5», «EN AC-Al Si12», «Al Mg4,5Mn0,7». Abstand nach Al darf fehlen. */
export function liesAl(name: string): AlLesung {
  let t = name.trim();
  let art: 'knet' | 'guss' = 'knet';
  const pre = t.match(/^EN\s?A([WC])-/);
  if (pre) { art = pre[1] === 'C' ? 'guss' : 'knet'; t = t.slice(pre[0].length); }
  t = t.replace(/^Al\s?/, '');
  let zustand: string | undefined;
  const z = t.match(/-([A-Z]\d*)$/);
  if (z) { zustand = z[1]; t = t.slice(0, -z[0].length); }
  const r = t.match(/^(\d+,\d+)/);
  if (r) return { art, rein: Number(r[1].replace(',', '.')), anteile: elemente(t.slice(r[1].length)), zustand };
  return { art, anteile: elemente(t.replace(/\([^)]*\)/g, '')), zustand };
}
export const alGehalt = (k: string, sym: string) => liesAl(k).anteile.find((a) => a.sym === sym)?.gehalt;

/** Werkstoffzustände für Al-Halbzeuge (TB S. 178, NA Tab. 355/1). */
export const AL_ZUSTAND: Record<string, string> = {
  F: 'Herstellzustand, ohne festgelegte Grenzwerte',
  O: 'weichgeglüht, gut umformbar',
  H111: 'geglüht, danach wenig kaltverfestigt',
  H112: 'wenig kaltverfestigt',
  H12: 'kaltverfestigt, 1/4-hart',
  H14: 'kaltverfestigt, 1/2-hart',
  H16: 'kaltverfestigt, 3/4-hart',
  H18: 'kaltverfestigt, 4/4-hart',
  T3: 'lösungsgeglüht, kalt umgeformt, kalt ausgelagert',
  T4: 'lösungsgeglüht, kalt ausgelagert',
  T6: 'lösungsgeglüht, warm ausgelagert',
};
/** Grundbuchstaben (NA S. 355). */
export const AL_GRUND: Record<string, string> = { F: 'Herstellzustand', O: 'weichgeglüht', H: 'kaltverfestigt', W: 'lösungsgeglüht', T: 'wärmebehandelt' };

// ---------------------------------------------------------------- Aluminium-Gusslegierungen
/** Erste zwei Ziffern der Werkstoffnummer EN AC-xxxxx (TB S. 181, NA Tab. 357/1). */
export const AC_GRUPPE: Record<string, string> = {
  '21': 'Al Cu', '41': 'Al SiMgTi', '42': 'Al Si7Mg', '43': 'Al Si10Mg', '44': 'Al Si', '45': 'Al Si5Cu', '46': 'Al Si9Cu', '47': 'Al Si(Cu)', '48': 'Al SiCuNiMg', '51': 'Al Mg', '71': 'Al ZnMg',
};
export interface AlGuss { k: string; nr: string; verw: string }
export const AL_GUSS: AlGuss[] = [
  { k: 'Al Mg3', nr: '51100', verw: 'Beschlagteile, Haushaltsgeräte, Schiffbau' },
  { k: 'Al Mg5', nr: '51300', verw: 'korrosionsbeständige Teile, Schiffbau' },
  { k: 'Al Si12(b)', nr: '44100', verw: 'dünnwandige, druckdichte Teile, Pumpengehäuse' },
  { k: 'Al Si12(Cu)', nr: '47000', verw: 'komplizierte dünnwandige Gussteile' },
  { k: 'Al Si7Mg', nr: '42000', verw: 'Zylinderköpfe, Teile im Flugzeugbau' },
  { k: 'Al Si8Cu3', nr: '46200', verw: 'Motoren- und Getriebegehäuse' },
  { k: 'Al Cu4Ti', nr: '21100', verw: 'hoch beanspruchte, einfache Gussstücke' },
];
/** Giessverfahren bei Al- und Mg-Guss (TB S. 181, NA Tab. 358/1). */
export const AL_VERFAHREN: Record<string, string> = { S: 'Sandguss', K: 'Kokillenguss', D: 'Druckguss', L: 'Feinguss' };
/** Werkstoffzustand Al-Guss (TB S. 181, NA Tab. 358/2). */
export const AC_ZUSTAND: Record<string, string> = {
  F: 'Gusszustand', O: 'weichgeglüht', T1: 'kontrolliert abgekühlt, kalt ausgelagert', T4: 'lösungsgeglüht, kalt ausgelagert',
  T5: 'kontrolliert abgekühlt, warm ausgelagert', T6: 'lösungsgeglüht, warm ausgelagert',
};

// ---------------------------------------------------------------- Magnesium und Titan
/** Mg-Knetlegierungen (TB S. 185). Zustand F20 → R_m = 10 · 20 N/mm². */
export const MG_KNET: { k: string; nr: string; f: number[] }[] = [
  { k: 'MgMn2', nr: '3.3520', f: [20] },
  { k: 'MgAl3Zn', nr: '3.5312', f: [24] },
  { k: 'MgAl6Zn', nr: '3.5612', f: [27] },
  { k: 'MgAl8Zn', nr: '3.5812', f: [29, 31] },
];
/** R_m aus der Zahl nach F (Mg-Knet TB S. 185, alte DIN 1700 TB S. 187). */
export const rmAusF = (z: number) => 10 * z;
/** Mg-Gusslegierungen (TB S. 185, FK S. 363). TB schreibt ohne «EN-». */
export const MG_GUSS: { k: string; nr: string }[] = [
  { k: 'MgAl8Zn1', nr: 'MC21110' }, { k: 'MgAl9Zn1', nr: 'MC21120' }, { k: 'MgAl6Mn', nr: 'MC21230' }, { k: 'MgAl7Mn', nr: 'MC21240' }, { k: 'MgAl4Si', nr: 'MC21320' },
];
/** Titan (TB S. 185). rm = Mindest- bzw. Bereichswert in N/mm². */
export const TITAN: { k: string; nr: string; rm: string; was: string }[] = [
  { k: 'Ti1', nr: '3.7025', rm: '290 … 410', was: 'Reintitan' },
  { k: 'Ti2', nr: '3.7035', rm: '390 … 540', was: 'Reintitan' },
  { k: 'Ti3', nr: '3.7055', rm: '460 … 590', was: 'Reintitan' },
  { k: 'TiAl6V4', nr: '3.7165', rm: '≥ 900', was: 'Titanlegierung' },
  { k: 'TiAl4Mo4Sn2', nr: '3.7185', rm: '≥ 1050', was: 'Titanlegierung' },
];

// ---------------------------------------------------------------- Kupfer
/** Kennbuchstabe am Ende der Werkstoffnummer (TB S. 187, NA S. 347). */
export interface CuGruppe { b: string; name: string; von: number; bis: number }
export const CU_GRUPPEN: CuGruppe[] = [
  { b: 'A', name: 'Kupfer', von: 0, bis: 99 }, { b: 'B', name: 'Kupfer', von: 0, bis: 99 },
  { b: 'C', name: 'Kupferlegierungen unter 5 % Legierungselemente', von: 100, bis: 199 }, { b: 'D', name: 'Kupferlegierungen unter 5 % Legierungselemente', von: 100, bis: 199 },
  { b: 'E', name: 'Kupferlegierungen ab 5 % Legierungselemente', von: 200, bis: 299 }, { b: 'F', name: 'Kupferlegierungen ab 5 % Legierungselemente', von: 200, bis: 299 },
  { b: 'G', name: 'Kupfer-Aluminium-Legierungen', von: 300, bis: 349 },
  { b: 'H', name: 'Kupfer-Nickel-Legierungen', von: 350, bis: 399 },
  { b: 'J', name: 'Kupfer-Nickel-Zink-Legierungen', von: 400, bis: 449 },
  { b: 'K', name: 'Kupfer-Zinn-Legierungen', von: 450, bis: 499 },
  { b: 'L', name: 'Kupfer-Zink-Legierungen, Zweistoff', von: 500, bis: 599 }, { b: 'M', name: 'Kupfer-Zink-Legierungen, Zweistoff', von: 500, bis: 599 },
  { b: 'N', name: 'Kupfer-Zink-Blei-Legierungen', von: 600, bis: 699 }, { b: 'P', name: 'Kupfer-Zink-Blei-Legierungen', von: 600, bis: 699 },
  { b: 'R', name: 'Kupfer-Zink-Legierungen, Mehrstoff', von: 700, bis: 799 }, { b: 'S', name: 'Kupfer-Zink-Legierungen, Mehrstoff', von: 700, bis: 799 },
];
export const cuGruppe = (b: string) => CU_GRUPPEN.find((g) => g.b === b)!;
/** Zweiter Buchstabe der Werkstoffnummer (TB S. 187, NA S. 347, Auswahl). */
export const CU_FORM: Record<string, string> = { W: 'Knetwerkstoff', C: 'Gusswerkstoff', B: 'Werkstoff in Blockform', F: 'Schweisszusatz und Hartlot' };

/** Liest «CW508L» → Form, Zählnummer, Gruppe. */
export function liesCuNr(nr: string) {
  const m = nr.match(/^C([A-Z])(\d{3})([A-Z])$/);
  if (!m) throw new Error(`keine Cu-Nummer: ${nr}`);
  return { form: m[1], zahl: Number(m[2]), zaehl: m[2], b: m[3], gruppe: cuGruppe(m[3]) };
}

export interface CuSorte { k: string; nr: string; art: 'knet' | 'guss'; fam: CuFam; verw: string }
export type CuFam = 'cu' | 'cuzn' | 'cuznpb' | 'cuznmehr' | 'cusn' | 'cual' | 'cuni' | 'cunizn';
export const CU_FAM: Record<CuFam, string> = {
  cu: 'unlegiertes Kupfer', cuzn: 'Messing (Kupfer-Zink)', cuznpb: 'Messing mit Blei (Kupfer-Zink-Blei)', cuznmehr: 'Sondermessing (Kupfer-Zink-Mehrstoff)',
  cusn: 'Zinnbronze (Kupfer-Zinn)', cual: 'Aluminiumbronze (Kupfer-Aluminium)', cuni: 'Kupfer-Nickel', cunizn: 'Neusilber (Kupfer-Nickel-Zink)',
};
/** Auswahl nach TB S. 188–189, FK S. 364–365, NA S. 346–352. */
export const CU: CuSorte[] = [
  { k: 'Cu-OF', nr: 'CW008A', art: 'knet', fam: 'cu', verw: 'sauerstofffreies Kupfer, Bleche für die Elektrotechnik' },
  { k: 'CuZn30', nr: 'CW505L', art: 'knet', fam: 'cuzn', verw: 'Tiefziehteile, Hülsen, Instrumententeile' },
  { k: 'CuZn37', nr: 'CW508L', art: 'knet', fam: 'cuzn', verw: 'Tiefziehteile, Schrauben, Federn' },
  { k: 'CuZn40', nr: 'CW509L', art: 'knet', fam: 'cuzn', verw: 'Niete, Schrauben, Beschläge' },
  { k: 'CuZn36Pb3', nr: 'CW603N', art: 'knet', fam: 'cuznpb', verw: 'Automatendrehteile' },
  { k: 'CuZn38Pb2', nr: 'CW608N', art: 'knet', fam: 'cuznpb', verw: 'Automatenteile' },
  { k: 'CuZn40Pb2', nr: 'CW617N', art: 'knet', fam: 'cuznpb', verw: 'Platinen, Zahnräder, Drehteile' },
  { k: 'CuZn21Si3P', nr: 'CW724R', art: 'knet', fam: 'cuznmehr', verw: 'bleifreie Drehteile, Trinkwasser' },
  { k: 'CuZn31Si1', nr: 'CW708R', art: 'knet', fam: 'cuznmehr', verw: 'Gleitelemente, Lagerbuchsen, Führungen' },
  { k: 'CuZn40Mn1Pb1', nr: 'CW720R', art: 'knet', fam: 'cuznmehr', verw: 'Automatenteile, Ventile, Wälzlagerkäfige' },
  { k: 'CuSn5Pb1', nr: 'CW458K', art: 'knet', fam: 'cusn', verw: 'Schrauben, Zahnräder, Spindeln' },
  { k: 'CuSn6', nr: 'CW452K', art: 'knet', fam: 'cusn', verw: 'Federn, Metallschläuche, Pumpenteile' },
  { k: 'CuSn8P', nr: 'CW459K', art: 'knet', fam: 'cusn', verw: 'hoch belastete Gleitlager' },
  { k: 'CuAl10Ni5Fe4', nr: 'CW307G', art: 'knet', fam: 'cual', verw: 'Kondensatorböden, Hydraulik-Steuerteile' },
  { k: 'CuAl11Fe6Ni6', nr: 'CW308G', art: 'knet', fam: 'cual', verw: 'Schneckenräder, Gleitsteine, Schrauben' },
  { k: 'CuNi12Zn24', nr: 'CW403J', art: 'knet', fam: 'cunizn', verw: 'Bestecke, Tiefziehteile, Kontaktfedern' },
  { k: 'CuNi18Zn20', nr: 'CW409J', art: 'knet', fam: 'cunizn', verw: 'Membranen, Kontaktfedern, Steckverbinder' },
  { k: 'CuZn21Si3P-C', nr: 'CC768S', art: 'guss', fam: 'cuznmehr', verw: 'Trinkwasserarmaturen' },
  { k: 'CuZn33Pb2-C', nr: 'CC750S', art: 'guss', fam: 'cuznpb', verw: 'Gas- und Wasserarmaturen' },
  { k: 'CuSn12-C', nr: 'CC483K', art: 'guss', fam: 'cusn', verw: 'Spindelmuttern, Schneckenräder' },
  { k: 'CuSn11Pb2-C', nr: 'CC482K', art: 'guss', fam: 'cusn', verw: 'Gleitlager' },
  { k: 'CuSn5Zn5Pb5-C', nr: 'CC491K', art: 'guss', fam: 'cusn', verw: 'Armaturen, Gehäuse' },
  { k: 'CuSn7Pb15-C', nr: 'CC496K', art: 'guss', fam: 'cusn', verw: 'Gleitlager (Notlauf)' },
  { k: 'CuAl10Fe2-C', nr: 'CC331G', art: 'guss', fam: 'cual', verw: 'Hebel, Gehäuse, Kegelräder' },
  { k: 'CuAl10Fe5Ni5-C', nr: 'CC333G', art: 'guss', fam: 'cual', verw: 'Pumpen, Meerwasser' },
];
export const cu = (k: string) => CU.find((c) => c.k === k || c.nr === k)!;

export interface CuLesung { unlegiert?: string; anteile: Anteil[]; guss: boolean; rest?: number }
/** Liest «CuZn36Pb3», «CuSn11Pb2-C», «Cu-ETP». rest = Cu-Gehalt, wenn alle anderen Gehalte bekannt sind. */
export function liesCu(k: string): CuLesung {
  const guss = /-C$/.test(k);
  const t = k.replace(/-C$/, '');
  const u = t.match(/^Cu-([A-Z]+)/);
  if (u) return { unlegiert: u[1], anteile: [], guss };
  const anteile = elemente(t.replace(/^Cu/, ''));
  const alle = anteile.every((a) => a.gehalt !== undefined);
  const rest = alle ? Math.round((100 - anteile.reduce((s, a) => s + a.gehalt!, 0)) * 100) / 100 : undefined;
  return { anteile, guss, rest };
}
/** Familie aus dem Kurznamen (für Knetlegierungen nach TB S. 187). */
export function cuFamAus(k: string): CuFam {
  const L = liesCu(k);
  if (L.unlegiert) return 'cu';
  const s = L.anteile.map((a) => a.sym);
  if (s[0] === 'Zn') return s.length === 1 ? 'cuzn' : s.length === 2 && s[1] === 'Pb' ? 'cuznpb' : 'cuznmehr';
  if (s[0] === 'Sn') return 'cusn';
  if (s[0] === 'Al') return 'cual';
  if (s[0] === 'Ni') return s.includes('Zn') ? 'cunizn' : 'cuni';
  return 'cu';
}
/** Gruppenbuchstaben je Familie (TB S. 187). */
export const FAM_BUCHST: Record<CuFam, string[]> = {
  cu: ['A', 'B'], cuzn: ['L', 'M'], cuznpb: ['N', 'P'], cuznmehr: ['R', 'S'], cusn: ['K'], cual: ['G'], cuni: ['H'], cunizn: ['J'],
};

/** Zustandsbezeichnung Kupfer (TB S. 187, NA Tab. 348/1). */
export const CU_ZUSTAND: Record<string, { was: string; zeichen: string; unit: string }> = {
  A: { was: 'Bruchdehnung', zeichen: 'A', unit: '%' },
  H: { was: 'Härte (Brinell oder Vickers)', zeichen: 'HV oder HB', unit: '' },
  R: { was: 'Mindestzugfestigkeit', zeichen: 'R_m', unit: 'N/mm²' },
  Y: { was: '0,2-%-Dehngrenze', zeichen: 'R_p0,2', unit: 'N/mm²' },
};
export function liesCuZustand(z: string) {
  const m = z.match(/^([AHRY])(\d{3})$/);
  if (!m) throw new Error(`kein Cu-Zustand: ${z}`);
  return { b: m[1], wert: Number(m[2]), ...CU_ZUSTAND[m[1]] };
}
/** Giessverfahren Kupfer (TB S. 187, NA S. 346) – andere Buchstaben als bei Aluminium! */
export const CU_VERFAHREN: Record<string, string> = { GS: 'Sandguss', GM: 'Kokillenguss', GZ: 'Schleuderguss', GC: 'Strangguss', GP: 'Druckguss' };

// ---------------------------------------------------------------- Sinterwerkstoffe
export type SKlasse = 'AF' | 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
/** Raumerfüllung R_x in % (TB S. 191), Porenraum in % (NA Tab. 363/1), Einsatz. */
export const S_KLASSE: Record<SKlasse, { rx: number; rxText: string; poren: string; verw: string }> = {
  AF: { rx: 70, rxText: 'unter 73', poren: 'über 27', verw: 'Filter, Flammenrückschlagsperren' },
  A: { rx: 75, rxText: '75 ± 2,5', poren: '25', verw: 'Gleitlager' },
  B: { rx: 80, rxText: '80 ± 2,5', poren: '20', verw: 'Gleitlager, Formteile mit Gleiteigenschaften' },
  C: { rx: 85, rxText: '85 ± 2,5', poren: '15', verw: 'Gleitlager, Formteile mittlerer Festigkeit' },
  D: { rx: 90, rxText: '90 ± 2,5', poren: '10', verw: 'Formteile hoher Festigkeit' },
  E: { rx: 94, rxText: '94 ± 1,5', poren: '6', verw: 'Formteile sehr hoher Festigkeit' },
  F: { rx: 96, rxText: 'über 95,5', poren: 'unter 4,5', verw: 'sintergeschmiedete Formteile' },
};
export const S_KLASSEN = Object.keys(S_KLASSE) as SKlasse[];
/** 1. Kennziffer: chemische Zusammensetzung (TB S. 191, NA Tab. 364/1). */
export const S_ZIFFER: string[] = [
  'Sintereisen, Sinterstahl, Cu bis 1 %',
  'Sinterstahl, 1 bis 5 % Cu',
  'Sinterstahl, über 5 % Cu',
  'Sinterstahl, andere Legierungselemente bis 6 %',
  'Sinterstahl, andere Legierungselemente über 6 %',
  'Sinterlegierung, über 60 % Cu (Sinterbronze)',
  'Sinterbuntmetall (ausser Ziffer 5)',
  'Sinterleichtmetall (Sinteraluminium)',
];
export interface Sint { k: string; rm?: number; hb: number; was: string }
/** Auswahl TB S. 191 (R_m Mindestwert, HB Mindesthärte). Kurzname in der Schreibweise des Normen-Auszugs (NA geht vor, A5). */
export const SINT: Sint[] = [
  { k: 'SINT-AF40', hb: 0, was: 'rostfreier Sinterstahl, Filter' },
  { k: 'SINT-AF50', hb: 0, was: 'Sinterbronze, Filter' },
  { k: 'SINT-A00', rm: 60, hb: 25, was: 'Sintereisen' },
  { k: 'SINT-A50', rm: 70, hb: 25, was: 'Sinterbronze' },
  { k: 'SINT-B00', rm: 80, hb: 30, was: 'Sintereisen' },
  { k: 'SINT-B10', rm: 150, hb: 40, was: 'Sinterstahl mit Cu' },
  { k: 'SINT-C00', rm: 120, hb: 40, was: 'Sintereisen' },
  { k: 'SINT-C10', rm: 200, hb: 55, was: 'Sinterstahl mit Cu' },
  { k: 'SINT-C40', rm: 300, hb: 100, was: 'rostfreier Sinterstahl (Cr, Ni, Mo)' },
  { k: 'SINT-C50', rm: 140, hb: 35, was: 'Sinterbronze' },
  { k: 'SINT-D10', rm: 250, hb: 60, was: 'Sinterstahl mit Cu' },
  { k: 'SINT-D30', rm: 460, hb: 80, was: 'Sinterstahl mit Cu und Ni' },
  { k: 'SINT-D40', rm: 400, hb: 130, was: 'rostfreier Sinterstahl (Cr, Ni, Mo)' },
  { k: 'SINT-E10', rm: 340, hb: 100, was: 'Sinterstahl mit Cu' },
  { k: 'SINT-E73', rm: 200, hb: 55, was: 'Sinteraluminium' },
  { k: 'SINT-F00', rm: 600, hb: 140, was: 'Sinterschmiedestahl' },
  { k: 'SINT-F31', rm: 770, hb: 180, was: 'Sinterschmiedestahl (Ni, Mn, Mo)' },
];
/** Liest «SINT-D10» (NA, Hauptform), «Sint-D 10» (TB) und «SINT D 10». */
export function liesSint(k: string) {
  const m = k.match(/^SINT[-\s]?(AF|[A-F])\s?(\d)(\d)$/i);
  if (!m) throw new Error(`kein Sinter-Kurzname: ${k}`);
  const kl = m[1].toUpperCase() as SKlasse;
  return { klasse: kl, z1: Number(m[2]), z2: Number(m[3]), ...S_KLASSE[kl], gruppe: S_ZIFFER[Number(m[2])] };
}
/** Dichte eines Sinterteils: ρ = R_x · ρ_voll. */
export const rhoSinter = (rx: number, rhoVoll: number) => (rx / 100) * rhoVoll;
/** Porenraum in % = 100 % − R_x. */
export const porenraum = (rx: number) => 100 - rx;
/** Sinterfertigung (FK S. 367). */
export const SINTER_SCHRITTE = ['Pulver mischen', 'Pressen', 'Sintern', 'Nachbehandeln'] as const;
