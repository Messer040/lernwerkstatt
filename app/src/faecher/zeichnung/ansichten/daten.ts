// Buchdaten für das Kapitel «Ansichten und Schnitte» (Heilige Bibliothek: Begriffe und Regeln wie im Buch).
// TB = Tabellenbuch Metall (48. Aufl.) S. 70–76, NA = Normen-Auszug SNV/Swissmem 2018 (16. Aufl.) S. 45–54.
// Seite = gedruckte Buchseite. Nur Werte, die im Buchtext stehen. Gerechnetes rechnen die Aufgaben selbst.
import { SCHRIFT_H } from '../grundlagen/daten';

// ---------------------------------------------------------------- Ansichten
/** Kurzzeichen der Ansichten wie TB S. 71 (V, D, SL, SR, U, R). */
export type AnsichtId = 'V' | 'D' | 'SL' | 'SR' | 'U' | 'R';
export const ANSICHT_IDS: AnsichtId[] = ['V', 'D', 'SL', 'SR', 'U', 'R'];

/**
 * Benennung wie TB S. 71. NA S. 45 sagt «Unteransicht» statt «Untersicht».
 * von: Blickrichtung auf das Werkstück (NA Fig. 45/2: a von vorn, b von oben, c von links, d von rechts, e von unten, f von hinten).
 */
export const ANSICHT: Record<AnsichtId, { name: string; von: string; na: string }> = {
  V: { name: 'Vorderansicht', von: 'von vorn', na: 'a' },
  D: { name: 'Draufsicht', von: 'von oben', na: 'b' },
  SL: { name: 'Seitenansicht von links', von: 'von links', na: 'c' },
  SR: { name: 'Seitenansicht von rechts', von: 'von rechts', na: 'd' },
  U: { name: 'Untersicht', von: 'von unten', na: 'e' },
  R: { name: 'Rückansicht', von: 'von hinten', na: 'f' },
};

export type Lage = 'oben' | 'unten' | 'links' | 'rechts' | 'beliebig';
export const LAGE_TEXT: Record<Lage, string> = {
  oben: 'oberhalb von V',
  unten: 'unterhalb von V',
  links: 'links von V',
  rechts: 'rechts von V',
  beliebig: 'links oder rechts',
};

/**
 * Lage der Ansichten bezogen auf die Vorderansicht V.
 * Methode 1: TB S. 71 und NA S. 45 (2.4.1.1.2, bisher E). Methode 3: TB S. 71 (NA S. 46: «in Europa wenig gebräuchlich», bisher A).
 * Rückansicht: TB «links oder rechts von V», NA «darf beliebig links oder rechts liegen».
 */
export const LAGE: Record<1 | 3, Record<Exclude<AnsichtId, 'V'>, Lage>> = {
  1: { D: 'unten', SL: 'rechts', SR: 'links', U: 'oben', R: 'beliebig' },
  3: { D: 'oben', SL: 'links', SR: 'rechts', U: 'unten', R: 'beliebig' },
};

/** Anwendung der Methoden, TB S. 71. Eine Methode 2 ist nicht vorgesehen (TB S. 71, Fussnote 1). */
export const METHODE_LAND: Record<1 | 3, string> = {
  1: 'Deutschland und die meisten europäischen Länder',
  3: 'englischsprachige Länder, z. B. USA',
};

/**
 * Sinnbild für die Projektionsmethode, TB S. 71: H = 2 · h, Linienbreite d = 0,1 · h (h = Schrifthöhe in mm).
 * Das Sinnbild steht im Schriftfeld oder in dessen Nähe (NA S. 46, 2.4.1.1.4; TB S. 70: «im Schriftfeld», Fussnote S. 71: «auf dem Zeichnungsvordruck»).
 */
export const SINNBILD = { H: 2, d: 0.1 } as const;
export const sinnbildH = (h: number) => SINNBILD.H * h;
export const sinnbildD = (h: number) => SINNBILD.d * h;

/**
 * Kennzeichnung von Ansichten und Schnitten (Pfeilmethode), NA S. 45, 46 und 50:
 * Grossbuchstaben mindestens um den Faktor √2 grösser als die normale Schrift (im Textauszug fehlt das Wurzelzeichen: «–/2»),
 * Bezugspfeil mit 30° Pfeilwinkel, Pfeillänge = Höhe der Kennbuchstaben. TB S. 71: Schenkelwinkel 30°.
 */
export const KENN_FAKTOR = Math.SQRT2;
export const PFEIL_WINKEL = 30;
/** Schrifthöhen h (TB S. 64), Stufen im Verhältnis ≈ √2. */
export const SCHRIFTHOEHEN = SCHRIFT_H;
/** Nächste Stufe der Schrifthöhen-Reihe (eine Stufe grösser = Faktor ≈ √2). */
export const naechsteStufe = (h: number) => SCHRIFTHOEHEN[SCHRIFTHOEHEN.indexOf(h) + 1];

// ---------------------------------------------------------------- Axonometrie
/**
 * Axonometrische Darstellungen, TB S. 70 (DIN ISO 5456-3). Namen aus dem Buchtext.
 * Winkel und Verkürzungen stehen im Buch nur im Bild (nicht im Textauszug). Werte nach DIN ISO 5456-3,
 * im Buchbild zu prüfen (siehe docs/VERBESSERUNGEN.md). w1, w2 = Winkel der Achsen zur Waagrechten, k = Verkürzung der Tiefe.
 */
export const AXO = {
  iso: { name: 'Isometrische Projektion', w1: 30, w2: 30, k: 1 },
  di: { name: 'Dimetrische Projektion', w1: 7, w2: 42, k: 0.5 },
  kav: { name: 'Kavalier-Projektion', w1: 0, w2: 45, k: 1 },
  kab: { name: 'Kabinett-Projektion', w1: 0, w2: 45, k: 0.5 },
} as const;
export type AxoId = keyof typeof AXO;

// ---------------------------------------------------------------- Schnitte
/** Schnittarten, NA S. 50 (2.4.3.1) und TB S. 74. */
export const SCHNITTART = {
  voll: { name: 'Vollschnitt', erkl: 'Das ganze Werkstück ist in der Schnittebene geschnitten.' },
  halb: { name: 'Halbschnitt', erkl: 'Ein symmetrisches Teil ist zur Hälfte als Ansicht und zur Hälfte als Schnitt gezeichnet.' },
  teil: { name: 'Teilschnitt', erkl: 'Nur ein Teil des Werkstücks ist geschnitten, begrenzt durch eine schmale Freihand- oder Zickzacklinie.' },
} as const;
export type SchnittArt = keyof typeof SCHNITTART;

/** Halbschnitt: Lage der Schnitthälfte, TB S. 74 und 75 («bevorzugt»). */
export const HALBSCHNITT_LAGE = { waagrecht: 'unterhalb', senkrecht: 'rechts' } as const;

/**
 * Schraffur, NA S. 53 (2.4.5.2) und TB S. 74: schmale Volllinie, vorzugsweise 45° zum Hauptumriss oder zu den Symmetrielinien.
 * Mindestabstand der Schraffurlinien: NA 2.3.2.1 (Linienabstand mindestens 0,7 mm, NA S. 40).
 * Schmale, aneinander grenzende geschwärzte Schnittflächen: Abstand mindestens 0,7 mm (NA S. 54, 2.4.5.3).
 */
export const SCHRAFFUR = { winkel: 45, abstandMin: 0.7, schwarzAbstand: 0.7 } as const;
