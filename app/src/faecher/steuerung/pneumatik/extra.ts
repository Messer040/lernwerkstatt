// Einträge für «Nachschlagen» zum Kapitel «Pneumatik» (Paket P52, 12.12.2026). Eigene Worte, keine Buchtexte.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `pn-${id}`, thema, art, titel, text, kapitel: 'pneumatik', quelle: `${quelle}, 12.12.2026`, datum: '2026-12-12', ...o,
});
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const NA = (s: string) => `Normen-Auszug S. ${s}`;
const T1 = 'Pneumatik: Bauteile', T2 = 'Pneumatik: Schaltzeichen und Schaltplan', T3 = 'Pneumatik: Rechnen';

export const WISSEN: Wissen[] = [
  w('baugruppen', T1, 'merksatz', 'Baugruppen und Druckluftnetz', 'Drei Baugruppen: Drucklufterzeugung (Verdichter, Kühler, Trockner, Behälter), Druckluftaufbereitung (Wartungseinheit: Filter, Druckregelventil, Öler) und pneumatische Steuerung (Ventile, Zylinder, Motoren). Netz als Ringleitung, mit Gefälle für das Kondenswasser, höchstens 0,2 bar Druckverlust. Der Behälter speichert, kühlt, scheidet Wasser ab und gleicht Druckschwankungen aus.', FK('559–561'), { bild: 'pn-baugruppen' }),
  w('wartung', T1, 'begriff', 'Wartungseinheit', 'Filter reinigt, Druckregelventil hält den Arbeitsdruck konstant (Manometer zeigt ihn), Öler gibt fein zerstäubtes Öl zum Schmieren und gegen Korrosion. Bei ölfreier Druckluft (Lebensmittel, Elektronik) fehlt der Öler. Kennzeichen –AZ1, vereinfachtes Zeichen: Kasten mit Manometer.', `${FK('561')}, ${TB('428, 433')}`, { bild: 'pn-wartung' }),
  w('zylinder', T1, 'merksatz', 'Zylinder und Motoren', 'Einfachwirkend: Luft schiebt in eine Richtung, Feder holt zurück (ein Anschluss). Doppeltwirkend: Luft in beide Richtungen (zwei Anschlüsse). Endlagendämpfung: Zapfen sperrt die Mittelbohrung, Luft muss durch den einstellbaren Drosselspalt. Kolbenstangenlos: wenig Platz. Endlagen auch berührungslos mit Magnetkolben und Sensor auf dem Rohr. Druckluft-Lamellenmotor für Schrauber und Schleifer. Zylinder im Schnitt: Maschinenelemente › Dichtungen.', FK('561–563'), { bild: 'pn-zyl' }),
  w('vorteile', T1, 'merksatz', 'Vor- und Nachteile der Pneumatik', 'Vorteile: Kraft und Geschwindigkeit stufenlos einstellbar, hohe Geschwindigkeiten, überlastsicher bis zum Stillstand, Druckluft speicherbar. Nachteile: kleine Kräfte (meist unter 10 bar), keine gleichförmige Geschwindigkeit (Luft ist zusammendrückbar), genaue Stellungen nur mit Anschlägen, Lärm der Abluft.', FK('568')),
  w('wegeventil', T2, 'merksatz', 'Wegeventile lesen', 'Bezeichnung n/m: n Anschlüsse, m Schaltstellungen (Rechtecke). Pfeil = Durchflussweg, Querstrich = gesperrt. Die Anschlussleitungen sitzen am Rechteck der Ruhestellung. Linke Betätigung → linkes Rechteck. 3/2 mit Sperr-Ruhestellung: in Ruhe 1 gesperrt, 2 → 3. Mit Durchfluss-Ruhestellung: in Ruhe 1 → 2 (NICHT). 5/2: Signal 14 → 1 → 4 und 2 → 3, Signal 12 → 1 → 2 und 4 → 5.', `${TB('429')}, ${FK('564')}`, { bild: 'pn-52' }),
  w('anschluesse', T2, 'formel', 'Anschlussbezeichnung', 'Pneumatik mit Zahlen, Hydraulik mit Buchstaben: 1 (P) Druckanschluss, 2, 4, 6 (A, B, C) Arbeitsanschlüsse, 3, 5, 7 (R, S, T) Entlüftung, 12, 14 (X, Y, Z) Steueranschlüsse, Hydraulik zusätzlich L Lecköl. Ein Signal an 12 verbindet 1 mit 2, an 14 verbindet 1 mit 4.', TB('429'), { formel: '14: 1 → 4' }),
  w('betaetigung', T2, 'begriff', 'Betätigungsarten', 'Muskelkraft: Druckknopf, Hebel, Pedal. Mechanisch: Stössel, Rollenstössel, Rollenhebel, Feder. Druck: pneumatisch (offenes Dreieck), hydraulisch (gefülltes Dreieck). Elektrisch: Elektromagnet (Kasten mit Schrägstrich). Kombiniert: Elektromagnet mit Vorsteuerung.', `${TB('429')}, ${NA('386–387')}`, { bild: 'pn-betaetigung' }),
  w('sperrventile', T2, 'merksatz', 'Sperr-, Strom-, Druck- und Zeitventile', 'Rückschlagventil sperrt eine Richtung. Wechselventil = ODER, Zweidruckventil = UND (Zweihand, Schutzgitter). Schnellentlüftung: Abluft direkt ins Freie, schneller Rückhub. Drosselrückschlagventil: eine Richtung frei, die andere gedrosselt; für gleichmässiges Ausfahren in die Abluft auf der Stangenseite. Druckbegrenzung: in Ruhe zu, sichert. Druckregelung: in Ruhe offen, hält konstant. Zeitverzögerung: 3/2-Ventil + Drosselrückschlag + Speicher, Einschalt- oder Ausschaltverzögerung.', `${FK('565–568')}, ${TB('428')}`, { bild: 'pn-wechsel' }),
  w('schaltplan', T2, 'merksatz', 'Schaltplan lesen', 'Von unten nach oben in Signalflussrichtung: Versorgung (–GQ1, –AZ1), Signalglieder (–SJ, –BG), Steuerglied (–KH), Stellglied (–QM), Antrieb (–MM). Arbeitsleitung voll, Steuerleitung gestrichelt. Alle Bauteile in Ruhestellung und Grundstellung gezeichnet. Direkte Steuerung: Handventil schaltet den Zylinder selbst. Indirekte Steuerung: Signalventile schalten ein Stellglied.', `${FK('565, 569, 573')}, ${TB('433')}`, { bild: 'pn-plan' }),
  w('kennzeichnung', T2, 'begriff', 'Kennzeichnung im Schaltplan', 'DIN EN 81346: Minus = Produkt, zwei Kennbuchstaben, Zählnummer. AZ Wartungseinheit, BG Endschalter/Sensor, BP Druckschalter, GQ Kompressor, KH UND/ODER/Zeitglied, MM Zylinder/Motor, PG Manometer, QM Wegeventil, QN Druckregelventil, RP Schalldämpfer, RZ Drosselrückschlagventil, SJ handbetätigtes Ventil. Ältere Kennzeichnung ISO 1219-2: Anlage – Medium Schaltkreis . Bauteil, z. B. 1.3 (Schaltkreis 0 = Versorgung).', `${TB('431–434')}, ${FK('569')}`),
  w('kolbenkraft', T3, 'formel', 'Kolbenkraft', 'Wirksame Kolbenkraft F = p_e · A · η (Fachkunde: F = F_th · η, F_th = p_e · A). Ausfahren A = π · D² : 4, Einfahren Ringfläche A = π · (D² − d²) : 4 (Tabellenbuch: d_1 Kolben, d_2 Stange). 1 bar = 10 N/cm². Tabellenbuch S. 436: Kräfte der Normzylinder bei 6 bar und η = 0,88, z. B. d = 50 mm: 1040 N Druck, 870 N Zug.', `${RB('96')}, ${TB('436–437')}, ${FK('562')}`, { formel: 'F = p_e · A · η' }),
  w('luftverbrauch', T3, 'formel', 'Luftverbrauch', 'Q = A · s · n · (p_e + p_amb) : p_amb, angesaugte Luft in l/min (A in cm², s in cm, Ergebnis cm³ : 1000). Doppeltwirkend Q ≈ 2 · A · s · n · (p_e + p_amb) : p_amb. Mit Tabelle oder Diagramm: Q = q · s · n, q in l je cm Hub. Beispiel: d = 50 mm, s = 100 mm, 6 bar, 120 Hübe/min → 165 l/min. Toträume bis 25 % mehr.', `${RB('99')}, ${TB('436')}`, { formel: 'Q = A · s · n · (p_e + p_amb) : p_amb' }),
  w('verweis', T3, 'merksatz', 'Mehr zu Druck und Logik', 'Druckeinheiten, Überdruck, hydraulische Presse, Druckübersetzer, Gasgesetz: Physik › Druck und Hydraulik. UND, ODER, NICHT, Funktionstabelle, Selbsthaltung: Steuerungstechnik › Steuern, Regeln, Logik.', 'Lernwerkstatt'),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'pn-baugruppen': () => B.baugruppen(),
  'pn-wartung': () => B.wartungAusfuehrlich({ namen: true }),
  'pn-zyl': () => B.zeichenBild('zylDaempf'),
  'pn-52': () => B.ventilSchnitt({ stellung: 'a' }),
  'pn-betaetigung': () => B.ventilBild({ art: '3/2', links: 'rollhebel', rechts: 'feder', nummern: true }),
  'pn-wechsel': () => B.zeichenBild('wechsel'),
  'pn-plan': () => B.planBild({ zyl: 'dw', stell: '52f', logik: 'UND', signale: [{ name: '–SJ1', bet: 'druckknopf' }, { name: '–BG1', bet: 'rolle' }] }, { ebenen: true }),
};

/** Formel ohne Zahlen (faecher/formeln.ts). Leer = Aufgabe ohne passende Formel (Zählen, Ablesen, Umrechnen). */
export const FORMELN: Record<string, string[]> = { pn6: [], pn11: [], pn33: [], pn34: [], pn38: [] };
