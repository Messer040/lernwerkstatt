// Kapitel «Fügen: Schweissen, Löten, Kleben» (Buchpaket P45, 11.12.2026).
// Quellen: Fachkunde Metall S. 235–260, Tabellenbuch Metall S. 397–412, Rechenbuch Metall S. 257–259 und 289, Normen-Auszug S. 192–197.
// Zeichnungsangaben (Schweisssymbole, Kleben, Falzen): Kapitel zeichnung/schweissen.
// P59 (13.12.2026): Machine World 3.3–3.5 in mw.ts (fg42–fg52); Naht-Formelzeichen nach TB S. 402 (t, b).
import type { Kapitel } from '../../../core/types';
import { eq, f, l } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { MW_AUFGABEN } from './mw';
import { PROBETEST } from './probetest';
import { BEGRIFFE, ERKLAERUNG } from './extra';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';

export const fuegen: Kapitel = {
  id: 'fuegen',
  title: 'Fügen: Schweissen, Löten, Kleben',
  kurz: 'Fügeverfahren, Schweissverfahren und Schutzgase, Nahtquerschnitt und Elektrodenbedarf, Gasflaschen, Löten, Kleben, Schnappverbindungen',
  formeln: [
    { name: 'Reibungskraft (Kraftschluss)', f: eq(`${f('F_R')} = μ · ${f('F_N')} · n`), g: 'n = Anzahl Reibflächen (Fachkunde S. 236)' },
    { name: 'Kehlnaht', f: eq(`A = ${l('a')}² · tan(α/2)`) + ' · bei 90°: ' + eq(`A = ${l('a')}²`), g: 'a = Nahtdicke (Höhe des Dreiecks), α = Öffnungswinkel (Rechenbuch S. 257)' },
    { name: 'V-Naht', f: eq(`A = ${l('t')}² · tan(α/2) + ${l('t')} · ${l('b')}`), g: 't = Nahtdicke ≈ Blechdicke, b = Spalt (Zeichen nach Tabellenbuch S. 402, dort auch Steg c). Das Rechenbuch S. 257 schreibt Nahtdicke a und Spalt s. I-Naht: A = b · t' },
    { name: 'Nahtvolumen, Nahtmasse', f: eq(`V_S = A · ${l('L')}`) + ' · ' + eq('m = V_S · ρ'), g: 'L = Schweissnahtlänge; Stahl ρ = 7,85 g/cm³ (1 cm³ = 1000 mm³)' },
    { name: 'Elektrodenbedarf aus Volumen', f: eq(`${l('ℓ_E')} = ${l('ℓ')} − 30 mm`) + ' · ' + eq(`V_E = π · ${l('d')}² : 4 · ${l('ℓ_E')}`) + ' · ' + eq('Z = V_S : V_E'), g: 'Stummelverlust 30 mm; Z immer aufrunden (Rechenbuch S. 257)' },
    { name: 'Elektrodenbedarf aus Tabelle', f: eq(`Z = ${l('L')} · z_s`), g: 'L in m, z_s = spezifischer Elektrodenbedarf in Stück/m pro Lagenart, für alle Lagen dieser Art zusammen (Rechenbuch S. 258)' },
    { name: 'Gasvorrat, Brenndauer', f: eq('V_Gas = V · p') + ' · ' + eq('t = V_Gas : Q'), g: 'V Flascheninhalt in l, p Druck in bar (Boyle-Mariotte, vereinfacht); Q Verbrauch in l/min. Nicht für Acetylen (gelöst).' },
    { name: 'Lötspalt', f: eq(`${l('s')} = (${l('D')} − ${l('d')}) : 2`), g: 'Richtwert 0,05 … 0,2 mm; über 0,25 mm Lötfuge (Fachkunde S. 242–243, Tabellenbuch S. 408)' },
    { name: 'Lötnaht, Klebung auf Abscherung', f: eq(`τ = ${f('F')} : (${l('b')} · ${l('l_ü')})`), g: 'Lötnaht: l_ü max ≈ 5 · s (Tabellenbuch S. 410); Rechenbuch S. 289 Nr. 4' },
    { name: 'Klebung: Bruchkraft', f: eq(`${f('F_B')} = τ_B · ${l('b')} · ${l('l_ü')}`) + ' · ' + eq(`${f('F_zul')} = ${f('F_B')} : ν`), g: 'τ_B = Zugscherfestigkeit (Tabellenbuch S. 411); Überlappung 5 … 20 · s (Fachkunde S. 240)' },
    { name: 'Klebung auf Zug (MW)', f: eq(`A = ${f('F_G')} : σ_zul`), g: 'Machine World Aufgabe 3.3.8. Besser: Klebung auf Abscherung oder Druck auslegen, Schälen vermeiden' },
    { name: 'Hartlot-Bezeichnung', f: 'B-Cu95Zn-850/885', g: 'B = Hartlot, 95 % Cu, Solidus 850 °C / Liquidus 885 °C (MW S. 86). Schmelzbereich = Liquidus − Solidus' },
    { name: 'Schutzgasverfahren (MW)', f: 'MIG inert · MAG aktiv · WIG inert, Wolfram', g: 'M = abschmelzender Draht, W = nicht abschmelzende Wolframelektrode. Inert: Argon, Helium. Aktiv: CO₂, Mischgas' },
    { name: 'Löten nach Temperatur', f: 'weich < 450 °C < hart · Hochtemperatur > 900 °C', g: 'Lote: S-… Weichlot, B-… Hartlot (Normen-Auszug S. 194)' },
    { name: 'Gasflaschen (Schulter)', f: 'O₂ weiss · C₂H₂ kastanienbraun · H₂ rot · Ar dunkelgrün · He braun · Ar-CO₂ leuchtend grün · CO₂ grau · N₂ schwarz', g: 'DIN EN 1089-3, Tabellenbuch S. 400 und 407' },
  ],
  karten: [
    { id: 'verfahren', title: 'Fügeverfahren', ziel: 'Du ordnest Verbindungen nach Form-, Kraft- und Stoffschluss, rechnest die Reibungskraft und erkennst lösbare und unlösbare Schnappverbindungen.' },
    { id: 'schweissen', title: 'Schweissverfahren', ziel: 'Du kennst Lichtbogenhand-, MIG-, MAG-, WIG-, Gas- und Pressschweissen mit Prozessnummer, wählst Schutzgas und Position und liest ein Elektroden-Kurzzeichen.' },
    { id: 'naht', title: 'Nahtquerschnitt und Elektrodenbedarf', ziel: 'Du rechnest Nahtquerschnitt, Volumen und Masse von Kehl-, V-, I- und X-Nähten und den Elektrodenbedarf aus dem Volumen und aus der Tabelle.', hilfreich: ['schweissen'] },
    { id: 'gas', title: 'Gasflaschen', ziel: 'Du erkennst Gase an der Schulterfarbe, rechnest Gasvorrat und Restdruck und kennst die Regeln im Umgang.' },
    { id: 'loeten', title: 'Löten', ziel: 'Du unterscheidest Weich-, Hart- und Hochtemperaturlöten, prüfst den Lötspalt, liest Lotbezeichnungen und rechnest die Scherspannung in der Lötnaht.' },
    { id: 'kleben', title: 'Kleben', ziel: 'Du rechnest Bruchkraft und Überlappung einer Klebung, wählst einen Klebstoff und kennst die Regeln für gute Klebeverbindungen.', hilfreich: ['loeten'] },
    { id: 'klausur', title: 'Probeklausur Kleben, Löten, Schweissen (30 P)', ziel: 'Du löst eine Klausur wie beim Lehrer: Klebeverbindungen, Löttemperatur, Kapillarwirkung, Schweissverfahren, Gasflaschen und Verzug nach Machine World 3.3 bis 3.5.' },
  ],
  erkl: ERKLAERUNG,
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN, ...MW_AUFGABEN, ...PROBETEST, ...KLAUSUR, ...ABWECHSLUNG],
};
