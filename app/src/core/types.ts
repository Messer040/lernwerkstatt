// Gemeinsames Datenmodell für alle Fächer.
import type { GtHilfe, GtZeile, Ort } from './gps';
import type { ZeichnenAsk } from './zeichnen';
// Ein Fach hat Kapitel, ein Kapitel hat Lernkarten, eine Lernkarte hat Aufgaben.

/** 1 = Verstehen, 2 = Anwenden, 3 = Meistern */
export type Stufe = 1 | 2 | 3;

export const STUFEN: Record<Stufe, string> = { 1: 'Verstehen', 2: 'Anwenden', 3: 'Meistern' };

/** Fragefamilie. Jede Lernkarte soll Aufgaben aus mehreren Familien haben. */
export type Familie =
  | 'rechnen'
  | 'umgekehrt'
  | 'schaetzen'
  | 'fehler'
  | 'bild'
  | 'waswaere'
  | 'begruenden'
  | 'kette';

export const FAMILIEN: Record<Familie, string> = {
  rechnen: 'Rechnen',
  umgekehrt: 'Umgekehrt',
  schaetzen: 'Schätzen',
  fehler: 'Fehler finden',
  bild: 'Bild deuten',
  waswaere: 'Was wäre wenn',
  begruenden: 'Begründen',
  kette: 'Kette',
};

/** Zahlenantwort mit fester Einheit. */
export interface NumAsk {
  kind?: 'num';
  /** Bezeichnung, z. B. «a) F_G» */
  k: string;
  unit: string;
  v: number;
  /** relative Toleranz, Standard 0.015 */
  tol?: number;
  /** true: nur der genaue Wert gilt (Anzahl, Zähnezahl, Koordinate aus Bemassung, Umwandlung, Kürzen, Normwert). Überschreibt tol. */
  exakt?: boolean;
  /** Nachkommastellen der Musterlösung (z. B. 3 für 30,021 mm). Ohne Angabe: je nach Grösse 0 bis 2. */
  d?: number;
  /** true: negative Lösung ist erlaubt (z. B. unteres Abmass −0,04) */
  neg?: boolean;
}

/** Auswahlantwort. a = Index der richtigen Option. */
export interface ChoiceAsk {
  kind: 'choice';
  k: string;
  opts: string[];
  a: number;
  /** Erklärung pro falscher Option (gleicher Index wie opts) */
  why?: (string | undefined)[];
  /** Optionen enthalten HTML (z. B. Überstrich für NICHT als <span>), sonst reiner Text. */
  html?: boolean;
}

/** Toleranzindikator ausfüllen (Dialog wie in SolidWorks). */
export interface RahmenAsk {
  kind: 'rahmen';
  k: string;
  /** richtige Zeilen, von oben nach unten */
  soll: GtZeile[];
  /** Startwerte im Dialog (z. B. bei «Fehler finden») */
  start?: GtZeile[];
  /** eigene Rückmeldungen pro Feld */
  hilfe?: GtHilfe;
}

/** Ein Bezugsdreieck, das gesetzt werden muss. */
export interface SetzenBezug {
  /** Buchstabe, z. B. A */
  name: string;
  orte: Ort[];
  /** id des richtigen Orts */
  richtig: string;
}

/** Pfeil der Hinweislinie und Bezugsdreiecke im Bild setzen (Orte antippen). */
export interface SetzenAsk {
  kind: 'setzen';
  k: string;
  /** Bild ohne Pfeil und Bezug */
  basis: () => SVGSVGElement;
  /** zeichnet die gewählten Orte in die Gruppe g (bezuege in derselben Reihenfolge wie `bezuege`) */
  vorschau: (g: SVGGElement, pfeil: Ort | null, bezuege: (Ort | null)[]) => void;
  pfeilOrte: Ort[];
  /** id des richtigen Orts */
  pfeil: string;
  bezuege: SetzenBezug[];
  /** wird nach dem Abschluss gezeichnet (z. B. ausgefüllter Rahmen statt Platzhalter) */
  fertig?: (g: SVGGElement) => void;
}

/** Eine Auswahl an einer Stelle, z. B. «Radialpfeil»: kein, klein, gross. Option 0 heisst immer «kein Pfeil». */
export interface PfeilGruppe {
  k: string;
  opts: string[];
  /** Index der richtigen Option */
  richtig: number;
  /** Rückmeldung pro falscher Option (gleicher Index wie opts) */
  msg?: (string | undefined)[];
  /** Index einer anderen Gruppe derselben Stelle: Diese Gruppe gilt nur, wenn dort nicht Option 0 gewählt ist (z. B. Grösse nur bei Axialpfeil). */
  nurWenn?: number;
}

/** Stelle im Bild, an der Pfeile gesetzt werden (z. B. ein Lager). */
export interface PfeilStelle {
  id: string;
  /** z. B. «Lager A» */
  name: string;
  /** Ort zum Antippen im Bild */
  x: number;
  y: number;
  gruppen: PfeilGruppe[];
}

/** Kraftpfeile setzen: Stelle im Bild antippen, dann Richtung und Grösse wählen. */
export interface PfeileAsk {
  kind: 'pfeile';
  k: string;
  /** Bild ohne Pfeile */
  basis: () => SVGSVGElement;
  stellen: PfeilStelle[];
  /** zeichnet die gewählten Pfeile in g; wahl[stelle][gruppe] = Index der Option oder null */
  vorschau: (g: SVGGElement, wahl: (number | null)[][]) => void;
}

// ---------- Zeichnungs-Baukasten (22.12.2026): Masse setzen, Fehler antippen, Kanten ergänzen ----------

/** Lage einer Masslinie. h = waagrecht, v = senkrecht (wie massH/massV in svg.ts), frei = eigene Zeichnung (Radius, ⌀ mit Hinweislinie, Winkel). */
export type MassLage =
  | { art: 'h'; x1: number; x2: number; y: number; ya: number; yb?: number; aussen?: boolean }
  | { art: 'v'; y1: number; y2: number; x: number; xa: number }
  | { art: 'frei'; x: number; y: number; zeichne: (s: SVGSVGElement, label: string) => void };

/** Möglicher Ort für ein Mass. Die leere Masslinie ist blass sichtbar, der Kreis zum Antippen sitzt darauf. */
export interface MassOrt {
  id: string;
  lage: MassLage;
  /** Kreis zum Antippen, Standard: Mitte der Masslinie */
  tipp?: [number, number];
  /** Rückmeldung, wenn hier ein falsches Mass sitzt (warum der Ort nicht passt) */
  msg?: string;
}

/** Ein Mass, das gesetzt werden muss. */
export interface MassDef {
  id: string;
  /** Text auf dem Knopf und an der Masslinie, z. B. «⌀30h6» */
  label: string;
  /** Zusatz auf dem Knopf, z. B. «Tiefe der Bohrung» (nur wenn der Text allein nicht eindeutig ist) */
  name?: string;
  /** ids aller Orte, die richtig sind. Leer = Mass gehört nicht in die Zeichnung (doppelt, Hilfsmass). */
  richtig: string[];
  /** Eigene Rückmeldung pro falschem Ort (geht vor MassOrt.msg) */
  msg?: Record<string, string>;
  /** Warum das Mass dort sitzt oder warum es überflüssig ist (steht in der Punkteliste) */
  warum: string;
}

/** Masse setzen: Mass wählen, dann den Ort im Bild antippen. */
export interface MasseAsk {
  kind: 'masse';
  k: string;
  basis: () => SVGSVGElement;
  masse: MassDef[];
  orte: MassOrt[];
  /** Punkte der Teilfrage, Standard: 1 P pro Mass */
  punkte?: number;
}

/** Stelle in der Zeichnung, die man antippen kann. Punkt (x, y) oder Strecke bis (x2, y2). */
export interface TippStelle {
  id: string;
  /** neutral, verrät nichts: «Mass 40», «Mittellinie der Bohrung» */
  name: string;
  x: number;
  y: number;
  x2?: number;
  y2?: number;
  /** weitere Orte für dieselbe Stelle, [x, y] oder [x1, y1, x2, y2] (z. B. beide Lochränder, ganze Welle) */
  auch?: ([number, number] | [number, number, number, number])[];
  /** Fangradius in Bildeinheiten, Standard 26 */
  r?: number;
  /** true: hier steckt ein Fehler */
  fehler?: boolean;
  /** Index in `gruende` (nur bei Fehlern) */
  grund?: number;
  /** Fehler: was falsch ist und wie es richtig heisst. Sonst: warum die Stelle stimmt. */
  msg: string;
}

/** Fehler in der Zeichnung antippen. */
export interface FehlerbildAsk {
  kind: 'fehlerbild';
  k: string;
  /** fehlerhafte Zeichnung */
  basis: () => SVGSVGElement;
  stellen: TippStelle[];
  /** Gründe zur Auswahl (gleiche Liste für jede markierte Stelle). Ohne: nur antippen. */
  gruende?: string[];
  /** Zeichnung ohne Fehler, erscheint in der Lösung */
  korrigiert?: () => SVGSVGElement;
  /** Punkte der Teilfrage, Standard: 1 P pro Fehler und 1 P pro Grund */
  punkte?: number;
}

/** breit = sichtbare Kante, strich = verdeckte Kante, mitte = Mittellinie */
export type KantenArt = 'breit' | 'strich' | 'mitte';

/** Kante, die ergänzt werden muss: Strecke von–bis. kreis: von = Mittelpunkt, bis = Punkt auf dem Kreis. */
export interface Kante {
  /** z. B. «Absatzkante bei ⌀40» */
  name: string;
  von: [number, number];
  bis: [number, number];
  art?: KantenArt;
  kreis?: boolean;
  /** Warum die Kante nötig ist */
  warum: string;
}

/** Fehlende Kanten ergänzen: zwei Punkte antippen, die Linie entsteht. */
export interface KantenAsk {
  kind: 'kanten';
  k: string;
  basis: () => SVGSVGElement;
  /** Punkte zum Antippen. Müssen alle Endpunkte von `soll` enthalten und dazu falsche Punkte. */
  punkte: [number, number][];
  soll: Kante[];
  /** Linienarten zur Auswahl, Standard nur ['breit'] */
  arten?: KantenArt[];
  /** true: Werkzeug «Kreis» anbieten (Mittelpunkt, dann Punkt auf dem Kreis) */
  kreis?: boolean;
  /** Strecken, die schon gezeichnet sind: Nachziehen ist kein Fehler */
  vorhanden?: [number, number, number, number][];
  /** Punkte der Teilfrage, Standard: 1 P pro Kante */
  punkteTotal?: number;
}

// ---------- Schaltplan verbinden (22.12.2026): Anschlüsse antippen, Leitungen entstehen ----------

/** Anschluss zum Antippen. Mit x2 ist es eine waagrechte Schiene (24 V, 0 V, Druckluft) von x bis x2. */
export interface Klemme {
  id: string;
  /** für Hinweis und Vorlesen, z. B. «–QM1 Anschluss 14» */
  name: string;
  x: number;
  y: number;
  x2?: number;
  /** Richtung, in der die Leitung den Anschluss verlässt: oben, unten, links, rechts */
  ri: 'o' | 'u' | 'l' | 'r';
  /** steuer = Leitung wird gestrichelt, druck = Versorgung (Leitung bleibt Volllinie) */
  art?: 'steuer' | 'druck';
}

/** Leitung zwischen zwei Anschlüssen (ids). */
export type Leitung = [string, string];

/** Leerer Platz im Plan: Das Bauteil wird aus einer Liste gewählt. */
export interface Platz {
  id: string;
  /** z. B. «Verknüpfung –KH1» */
  name: string;
  optionen: { id: string; label: string; msg?: string }[];
  richtig: string[];
  warum: string;
}

/** Ergebnis der Simulation: jede Zeile ist ein durchgespielter Fall. */
export interface Probelauf { ok: boolean; zeilen: { text: string; ok: boolean }[] }

/** Schaltplan selbst verbinden: zwei Anschlüsse antippen, die Leitung entsteht. */
export interface SchaltplanAsk {
  kind: 'schaltplan';
  k: string;
  /** Bauteile (mit gewählten Plätzen) und feste Leitungen. Ohne wahl: leere Plätze. */
  basis: (wahl?: Record<string, string>) => SVGSVGElement;
  klemmen: Klemme[];
  plaetze?: Platz[];
  /** schon gezeichnete Leitungen */
  fest?: Leitung[];
  /** Musterlösung. warum[i] gehört zu soll[i]. */
  soll: Leitung[];
  warum?: string[];
  /** Bauteilflächen [x, y, b, h], durch die keine Leitung gehen darf */
  sperr: [number, number, number, number][];
  /** Beschriftungen, die Leitungen wenn möglich meiden */
  weich?: [number, number, number, number][];
  /** Spielt den Plan durch. Damit gilt jede Lösung, die richtig funktioniert. Ohne: Vergleich mit soll. */
  probe?: (leitungen: Leitung[], wahl: Record<string, string>) => Probelauf;
  /** Punkte der Teilfrage, Standard: 1 P pro Leitung und Platz */
  punkte?: number;
}

export type Ask = NumAsk | ChoiceAsk | RahmenAsk | SetzenAsk | PfeileAsk | MasseAsk | FehlerbildAsk | KantenAsk | SchaltplanAsk | ZeichnenAsk;

/** Typischer Fehlerwert: Wer genau diesen Wert eingibt, bekommt diese Meldung. */
export interface Fehler {
  /** Index in asks() */
  ask: number;
  v: number;
  msg: string;
}

export interface Task<P = any> {
  id: string;
  karte: string;
  stufe: Stufe;
  familie: Familie;
  /** Knobelaufgabe (roter Punkt wie im Rechenbuch Metall): schwierig, verbindet mehrere Themen */
  knobel?: boolean;
  title: string;
  /** Herkunft, z. B. «nach Buch S. 42» (optional) */
  src?: string;
  gen(): P;
  draw?(p: P): SVGSVGElement;
  /** HTML-Text der Aufgabe */
  text(p: P): string;
  asks(p: P): Ask[];
  fehler?(p: P): Fehler[];
  /** Tipps in steigender Hilfe: Prinzip, erster Schritt, ganzer Weg */
  tipps(p: P): string[];
  /** Lösungsschritte als HTML */
  loesung(p: P): string[];
  loesungsbild?(p: P): SVGSVGElement;
  /** Bild-Erklärung in Schritten. Fehlt sie, baut erklaerung.ts eine aus Bild, Lösungsweg und Kapiteltexten. */
  erklaerung?(p: P): ErklEigen;
  /** Setzt mitErklaerung(): true = eigene Schritte, false = Standard-Erklärung. */
  erklEigen?: boolean;
}

/** Ein Schritt der Bild-Erklärung: Bild (optional) und ein kurzer Satz dazu. */
export interface Schritt {
  /** HTML, ein bis zwei kurze Sätze */
  cap: string;
  bild?: () => SVGSVGElement;
}

/** Texte rund um das Bild, gleich aufgebaut wie im alten Trainer. */
export interface ErklTexte {
  /** «So liest du das Bild»: was jede Farbe und jedes Element bedeutet */
  lesen: string[];
  /** «Ein Bild aus dem Alltag» */
  alltag: string;
  /** «Typische Falle» (optional) */
  falle?: string;
  /** «Für den Test»: Merksatz in ein bis zwei Sätzen */
  test: string;
}

export interface Erklaerung extends ErklTexte {
  schritte: Schritt[];
}

/** Eigene Erklärung einer Aufgabe: Schritte Pflicht, fehlende Texte kommen vom Kapitel. */
export type ErklEigen = Partial<ErklTexte> & { schritte: Schritt[] };

/** Hilfsfunktion: hält den Typ von P innerhalb einer Aufgabe fest. */
export function task<P>(t: Task<P>): Task<P> {
  return t;
}

export interface Karte {
  id: string;
  title: string;
  /** Lernziel in einem Satz */
  ziel: string;
  /** Hinweis, welche Karten hilfreich sind (keine Sperre) */
  hilfreich?: string[];
}

export interface Formel {
  name: string;
  /** HTML der Formel */
  f: string;
  /** Grössen mit Einheit */
  g?: string;
}

export interface Kapitel {
  id: string;
  title: string;
  kurz: string;
  formeln: Formel[];
  karten: Karte[];
  aufgaben: Task[];
  /** Standardtexte der Bild-Erklärung für alle Aufgaben ohne eigene Erklärung */
  erkl: ErklTexte;
  /** Fachwörter für die Karteikarten (Wort vorne, Erklärung hinten) */
  begriffe?: Begriff[];
}

/** Fachwort mit kurzer Erklärung in eigenen Worten (Begriffe wie in den Lehrmitteln). */
export interface Begriff {
  wort: string;
  /** HTML, ein bis zwei kurze Sätze */
  erkl: string;
  /** Prüfungsfrage, deren Antwort das Fachwort ist (Vorderseite). Ohne: «Was bedeutet …?» */
  frage?: string;
  /** Merksatz für den Test */
  merk?: string;
  /** Typischer Fehler / Falle */
  falle?: string;
  /** Beispiel aus Werkstatt oder Alltag */
  bsp?: string;
  /** Bild auf der Rückseite */
  bild?: () => SVGSVGElement;
}

/** Eintrag im Wissensspeicher («Nachschlagen»). Eigene Worte, nie Buchtext wörtlich. */
export interface Wissen {
  id: string;
  thema: string;
  art: 'formel' | 'begriff' | 'merksatz' | 'lehrer' | 'bild';
  titel: string;
  /** HTML */
  text: string;
  formel?: string;
  /** Name einer Bildfunktion, falls vorhanden */
  bild?: string;
  /** Kapitel-ID, auf das der Eintrag verweist */
  kapitel?: string;
  /** Unterlage, z. B. «Swissmem ISO-GPS-Guide S. 8, 25.11.2026» */
  quelle: string;
  /** ISO-Datum */
  datum: string;
}

export interface Fach {
  id: string;
  title: string;
  kurz: string;
  kapitel: Kapitel[];
  /** Kapitel, die noch im alten Trainer liegen und folgen */
  geplant?: string[];
  /** Wissensspeicher: Seite «Nachschlagen» */
  wissen?: Wissen[];
}
