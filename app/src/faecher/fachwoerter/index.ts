// Fach «Fachwörter»: alle Fachwörter aus den Büchern, ein Kapitel pro Gebiet.
import type { Kapitel } from '../../core/types';
import { fachwortKapitel, type Gruppe } from './bau';
import { GRUPPEN as G_WERKSTOFFE } from './werkstoffe';
import { GRUPPEN as G_PRUEFEN } from './pruefen';
import { GRUPPEN as G_SPANEN } from './spanen';
import { GRUPPEN as G_FORMEN } from './formen';
import { GRUPPEN as G_VERBINDUNGEN } from './verbindungen';
import { GRUPPEN as G_ANTRIEB } from './antrieb';
import { GRUPPEN as G_ZEICHNEN } from './zeichnen';
import { GRUPPEN as G_TOLERANZEN } from './toleranzen';
import { GRUPPEN as G_KONSTRUKTION } from './konstruktion';
import { GRUPPEN as G_PHYSIK } from './physik';
import { GRUPPEN as G_ELEKTRO } from './elektro';
import { GRUPPEN as G_STEUERUNG } from './steuerung';
import { GRUPPEN as G_BETRIEB } from './betrieb';
import { GRUPPEN as G_AUFGABEN } from './aufgaben';

const GEBIETE: [string, string, string, Gruppe[]][] = [
  ['werkstoffe', 'Werkstoffe und Wärmebehandlung', 'Stahl, Gusseisen, NE-Metalle, Kunststoffe, Verbundwerkstoffe, Gefüge, Legierungen, Wärmebehandlung, Korrosion, Werkstoffnormung', G_WERKSTOFFE],
  ['pruefen', 'Werkstoffprüfung, Messen und Qualität', 'Zugversuch, Härteprüfung, zerstörungsfreie Prüfung, Messmittel, Messfehler, Prüfen, Lehren, Qualitätsmanagement, Statistik', G_PRUEFEN],
  ['spanen', 'Spanende Fertigung', 'Drehen, Fräsen, Bohren, Senken, Reiben, Gewindeschneiden, Schleifen, Sägen, Feilen, Schneidstoffe, Schnittdaten, Kühlschmierstoffe, CNC-Grundbegriffe', G_SPANEN],
  ['formen', 'Urformen, Umformen, Trennen und Fügen', 'Giessen, Sintern, Spritzgiessen, Biegen, Tiefziehen, Schmieden, Scherschneiden, Schweissen, Löten, Kleben, Nieten, Pressverbände als Verfahren', G_FORMEN],
  ['verbindungen', 'Maschinenelemente: Verbindungen', 'Gewinde, Schrauben, Muttern, Scheiben, Schraubensicherungen, Stifte, Bolzen, Niete, Welle-Nabe-Verbindungen, Sicherungsringe, Normteile', G_VERBINDUNGEN],
  ['antrieb', 'Maschinenelemente: Lagerung und Antrieb', 'Achsen, Wellen, Gleit- und Wälzlager, Führungen, Dichtungen, Federn, Kupplungen, Bremsen, Zahnräder, Getriebe, Riemen- und Kettentriebe, Dämpfung', G_ANTRIEB],
  ['zeichnen', 'Technisches Zeichnen: Darstellung und Bemassung', 'Zeichnungsarten, Blattgrössen, Schriftfeld, Linienarten, Projektion, Ansichten, Schnitte, Schraffur, Massstab, Bemassung, Gewinde- und Normteildarstellung, Stückliste, Schweisssymbole', G_ZEICHNEN],
  ['toleranzen', 'Toleranzen, Passungen, GPS und Oberflächen', 'Masstoleranzen, Allgemeintoleranzen, ISO-Passungen, Form- und Lagetoleranzen (GPS), Bezüge, Oberflächenangaben, Rauheitskenngrössen, Kanten', G_TOLERANZEN],
  ['konstruktion', 'Konstruieren und Gestalten', 'Konstruktionsmethodik, Anforderungsliste, Lösungsfindung, Bewertung, fertigungs- und montagegerechtes Gestalten, CAD, Datenformate, Normung, Darstellende Geometrie, Projektarbeit', G_KONSTRUKTION],
  ['physik', 'Physik und Mechanik', 'Grössen und Einheiten, Kraft, Moment, Lagerkräfte, Reibung, Arbeit, Energie, Leistung, Wirkungsgrad, Bewegung, Druck, Wärme, Festigkeit (Spannung, Dehnung)', G_PHYSIK],
  ['elektro', 'Elektrotechnik', 'Spannung, Strom, Widerstand, Schaltungen, Leistung, Messgeräte, Spannungsquellen, Bauelemente, Elektromotoren, elektrische Sicherheit, Schutzmassnahmen', G_ELEKTRO],
  ['steuerung', 'Steuerungs- und Automatisierungstechnik', 'Steuern und Regeln, Pneumatik, Hydraulik, Ventile, Zylinder, Elektropneumatik, Sensoren, Logik, Grafcet, SPS, Antriebe, Handhabung', G_STEUERUNG],
  ['betrieb', 'Betrieb, Sicherheit und Umwelt', 'Arbeitssicherheit, Gefahrstoffe, Umweltschutz, Instandhaltung, Betriebsorganisation, Arbeitsplanung, Kosten, Fertigungsplanung, Logistik', G_BETRIEB],
  ['aufgaben', 'Aufgaben verstehen und Rechnen', 'Aufgabenwörter (berechne, bestimme, begründe, skizziere, erläutere …), Mathe-Fachwörter (Kehrwert, Hypotenuse, Proportion …), Wörter aus Tabellen und Aufgabentexten', G_AUFGABEN],
];

/** Kapitel-ID mit Vorsilbe fw-, damit sie mit keinem anderen Kapitel zusammenfällt. */
export const FACHWORT_KAPITEL: Kapitel[] = GEBIETE.filter(([, , , g]) => g.length > 0).map(([id, t, k, g]) => fachwortKapitel(`fw-${id}`, t, k, g));
