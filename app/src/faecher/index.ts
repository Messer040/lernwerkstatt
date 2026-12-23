// Alle Fächer. Ein neues Fach = ein neuer Ordner + ein Eintrag hier.
import type { Fach } from '../core/types';
import { mitErklaerung } from '../core/erklaerung';
import { SCHRITTE } from './schritte';
import { exaktBei } from '../core/pruefen';
import { EXAKT } from './exakt';
import { FORMELN } from './formeln';
import { BEGRIFFE } from './begriffe';
import { KNOBEL_ROT } from './physik/knobel-rot/aufgaben';
import { drehmoment } from './physik/drehmoment';
import { kraefteAddieren } from './physik/kraefte-addieren';
import { kraefteZerlegen } from './physik/kraefte-zerlegen';
import { anDerWand } from './physik/an-der-wand';
import { lagerkraefte } from './physik/lagerkraefte';
import { kettenaufgaben } from './physik/kettenaufgaben';
import { umfangskraft } from './physik/umfangskraft';
import { reibung } from './physik/reibung';
import { arbeitEnergie } from './physik/arbeit-energie';
import { leistungWirkungsgrad } from './physik/leistung-wirkungsgrad';
import { einfacheMaschinen } from './physik/einfache-maschinen';
import { beschleunigungGewichtskraft } from './physik/beschleunigung';
import { bewegungen } from './physik/bewegungen';
import { biegen } from './physik/biegen';
import { knobelaufgaben } from './physik/knobelaufgaben';
import { einheiten } from './physik/einheiten';
import { masche } from './elektro/masche';
import { grundgroessen } from './elektro/grundgroessen';
import { reihenschaltung } from './elektro/reihenschaltung';
import { parallelschaltung } from './elektro/parallelschaltung';
import { relais } from './elektro/relais';
import { spannungsteiler } from './elektro/spannungsteiler';
import { zahnrad } from './maschinen/zahnrad';
import { getriebearten } from './maschinen/getriebearten';
import { kupplungen } from './maschinen/kupplungen';
import { federn } from './maschinen/federn';
import { daempfung } from './maschinen/daempfung';
import { dichtungen } from './maschinen/dichtungen';
import { riemenKetten } from './maschinen/riemen-ketten';
import { druckHydraulik } from './physik/druck';
import { waerme } from './physik/waerme';
import { laengen } from './mathe/laengen';
import { elektroLeistung } from './elektro/leistung';
import { gemischt } from './elektro/gemischt';
import { messenQuelle } from './elektro/messen-quelle';
import { messgeraete } from './elektro/messgeraete';
import { WISSEN as W_MI } from './elektro/messgeraete/extra';
import { WISSEN as W_GM } from './elektro/gemischt/extra';
import { gleichrichter } from './elektro/gleichrichter';
import { WISSEN as W_GL } from './elektro/gleichrichter/extra';
import { sicherheit } from './elektro/sicherheit';
import { WISSEN as W_SI } from './elektro/sicherheit/extra';
import { WISSEN as W_PD } from './physik/druck/extra';
import { WISSEN as W_PW } from './physik/waerme/extra';
import { WISSEN as W_LA } from './mathe/laengen/extra';
import { WISSEN as W_EL } from './elektro/leistung/extra';
import { messprotokoll } from './elektro/messprotokoll';
import { WISSEN as W_PK } from './elektro/messprotokoll/extra';
import { pythagoras } from './mathe/pythagoras';
import { WISSEN as W_PY } from './mathe/pythagoras/extra';
import { winkelfunktionen } from './mathe/winkelfunktionen';
import { WISSEN as W_WF } from './mathe/winkelfunktionen/extra';
import { flaechen } from './mathe/flaechen';
import { WISSEN as W_FL } from './mathe/flaechen/extra';
import { volumen } from './mathe/volumen';
import { WISSEN as W_VO } from './mathe/volumen/extra';
import { allgemein } from './mathe/allgemein';
import { WISSEN as W_AG } from './mathe/allgemein/extra';
import { grundrechnen } from './mathe/grundrechnen';
import { WISSEN as W_GR } from './mathe/grundrechnen/extra';
import { diagramme } from './mathe/diagramme';
import { WISSEN as W_DG } from './mathe/diagramme/extra';
import { uebersetzung } from './maschinen/uebersetzung';
import { wellen } from './maschinen/wellen';
import { lagerarten } from './maschinen/lagerarten';
import { fuehrungen } from './maschinen/fuehrungen';
import { kegel } from './maschinen/kegel';
import { pressverband } from './maschinen/pressverband';
import { schrauben } from './maschinen/schrauben';
import { welleNabe } from './maschinen/welle-nabe';
import { fallAufgaben } from './maschinen/fall-aufgaben';
import { fuegen } from './maschinen/fuegen';
import { WISSEN as W_FG } from './maschinen/fuegen/extra';
import { gpsGrundsaetze, gpsVertieft } from './zeichnung/gps-grundsaetze';
import { gpsWerkstatt } from './zeichnung/gps-werkstatt';
import { geometrischeTolerierung } from './zeichnung/geometrische-tolerierung';
import { gpsPosition } from './zeichnung/gps-position';
import { darstellendeGeometrie } from './zeichnung/darstellende-geometrie';
import { zeichnungsBaukasten } from './zeichnung/baukasten';
import { zeichenTrainer } from './zeichnung/zeichen-trainer';
import { gpsZeichnungLesen } from './zeichnung/gps-zeichnung-lesen';
import { gpsMaterial } from './zeichnung/gps-material';
import { gpsRichtungOrt } from './zeichnung/gps-richtung-ort';
import { gpsEbenen } from './zeichnung/gps-ebenen';
import { bezuege } from './zeichnung/bezuege';
import { bemassung } from './zeichnung/bemassung';
import { grundlagen } from './zeichnung/grundlagen';
import { ansichten } from './zeichnung/ansichten';
import { passungen } from './zeichnung/passungen';
import { zusammenstellung } from './zeichnung/zusammenstellung';
import { gewinde } from './zeichnung/gewinde';
import { messen } from './zeichnung/messen';
import { qualitaet } from './zeichnung/qualitaet';
import { WISSEN as W_QM } from './zeichnung/qualitaet/extra';
import { oberflaeche } from './zeichnung/oberflaeche';
import { schweissen } from './zeichnung/schweissen';
import { federnKeilwellen } from './zeichnung/federn-keilwellen';
import { stueckliste } from './zeichnung/stueckliste';
import { formLageZeichnungen } from './zeichnung/form-lage-zeichnungen';
import { normteile } from './zeichnung/normteile';
import { normbezeichnungen } from './zeichnung/normbezeichnungen';
import { zahnradDarstellung } from './zeichnung/zahnrad-darstellung';
import { musterzeichnungen } from './zeichnung/musterzeichnungen';
import { zeichnungenLesen } from './zeichnung/zeichnungen-lesen';
import { werkstueckelemente } from './zeichnung/werkstueckelemente';
import { konstruktionsmethodik } from './zeichnung/konstruktionsmethodik';
import { cadCap } from './zeichnung/cad-cap';
import { WISSEN as W_KM } from './zeichnung/konstruktionsmethodik/extra';
import { gestaltungstechnik } from './zeichnung/gestaltungstechnik';
import { WISSEN as W_GT } from './zeichnung/gestaltungstechnik/extra';
import { gluehenHaerten } from './werkstoff/gluehen-haerten';
import { vergueten } from './werkstoff/vergueten';
import { korrosion } from './werkstoff/korrosion';
import { beanspruchung } from './werkstoff/beanspruchung';
import { festigkeit } from './werkstoff/festigkeit';
import { WISSEN as WISSEN_WERKSTOFF } from './werkstoff/wissen';
import { bezeichnung } from './werkstoff/bezeichnung';
import { feC } from './werkstoff/fe-c';
import { WISSEN as W_FC } from './werkstoff/fe-c/extra';
import { neMetalle } from './werkstoff/ne-metalle';
import { WISSEN as W_NM } from './werkstoff/ne-metalle/extra';
import { kunststoffe } from './werkstoff/kunststoffe';
import { WISSEN as W_KS } from './werkstoff/kunststoffe/extra';
import { WISSEN as W_BZ } from './werkstoff/bezeichnung/extra';
import { wsGrundlagen } from './werkstoff/grundlagen';
import { WISSEN as W_WG } from './werkstoff/grundlagen/extra';
import { werkstoffpruefung } from './werkstoff/pruefung';
import { WISSEN as W_WP } from './werkstoff/pruefung/extra';
import { WISSEN as WISSEN_ZEICHNUNG } from './zeichnung/wissen';
import { WISSEN as WISSEN_ELEKTRO } from './elektro/wissen';
import { WISSEN as WISSEN_PHYSIK } from './physik/wissen';
import { WISSEN as WISSEN_MASCHINEN } from './maschinen/wissen';
import { fertigungEn } from './englisch/fertigung';
import { FACHWORT_KAPITEL } from './fachwoerter';
import { WISSEN as WISSEN_ENGLISCH } from './englisch/wissen';
import { formeln as matheFormeln } from './mathe/formeln';
import { WISSEN as WISSEN_MATHE } from './mathe/wissen';
import { drehen } from './fertigung/drehen';
import { bohren } from './fertigung/bohren';
import { fraesen } from './fertigung/fraesen';
import { urformen } from './fertigung/urformen';
import { umformen } from './fertigung/umformen';
import { cnc } from './fertigung/cnc';
import { schleifen } from './fertigung/schleifen';
import { WISSEN as WISSEN_FERTIGUNG } from './fertigung/wissen';
import { logik } from './steuerung/logik';
import { pneumatik } from './steuerung/pneumatik';
import { grafcet } from './steuerung/grafcet';
import { pneumatikBaukasten } from './steuerung/pneumatik-baukasten';
import { elektropneumatik } from './steuerung/elektropneumatik';
import { niveausteuerung } from './steuerung/niveausteuerung';
import { relaissteuerung } from './steuerung/relaissteuerung';
import { stoerungssuche } from './steuerung/stoerungssuche';
import { WISSEN as WISSEN_STEUERUNG } from './steuerung/wissen';

export const FAECHER: Fach[] = [
  {
    id: 'physik',
    title: 'Physik',
    kurz: 'Kräfte, Momente, Lager, Reibung, Arbeit',
    kapitel: [kraefteAddieren, kraefteZerlegen, drehmoment, anDerWand, lagerkraefte, kettenaufgaben, umfangskraft, reibung, arbeitEnergie, leistungWirkungsgrad, einfacheMaschinen, beschleunigungGewichtskraft, bewegungen, biegen, druckHydraulik, waerme, knobelaufgaben, einheiten],
    wissen: [...WISSEN_PHYSIK, ...W_PD, ...W_PW],
  },
  {
    id: 'mathe',
    title: 'Mathematik',
    kurz: 'Gleichungen, Formeln umstellen, Grössen und Einheiten, Dreisatz, Prozente, Zeit, Winkel, Koordinaten, Brüche, Potenzen, Wurzeln, Zahlensysteme, Diagramme und Funktionen',
    kapitel: [grundrechnen, matheFormeln, allgemein, pythagoras, winkelfunktionen, laengen, flaechen, volumen, diagramme],
    wissen: [...WISSEN_MATHE, ...W_AG, ...W_DG, ...W_LA, ...W_PY, ...W_WF, ...W_FL, ...W_VO, ...W_GR],
  },
  {
    id: 'elektro',
    title: 'Elektrotechnik',
    kurz: 'Grundgrössen, Reihe, Parallel, Spannungsteiler, Masche mit mehreren Quellen, Brücke, Widerstand messen, Spannungsquelle, Messgeräte, Messprotokoll und Kennlinien, Dioden und Gleichrichter, Relais und Selbsthaltung',
    kapitel: [grundgroessen, reihenschaltung, parallelschaltung, gemischt, spannungsteiler, masche, messenQuelle, messprotokoll, messgeraete, elektroLeistung, relais, gleichrichter, sicherheit],
    wissen: [...WISSEN_ELEKTRO, ...W_PK, ...W_MI, ...W_EL, ...W_GM, ...W_GL, ...W_SI],
  },
  {
    id: 'maschinen',
    title: 'Maschinentechnik',
    kurz: 'Zahnräder, Getriebearten, Übersetzung, Riemen und Ketten, Kupplungen, Wellen, Lager, Führungen, Federn, Dämpfung, Dichtungen, Kegel, Pressverband und Nieten, Schraubenverbindungen, Welle-Nabe-Verbindungen und Stifte, Fügen (Schweissen, Löten, Kleben), Fall-Aufgaben (Baugruppen durchrechnen)',
    kapitel: [getriebearten, zahnrad, uebersetzung, riemenKetten, kupplungen, wellen, lagerarten, fuehrungen, federn, daempfung, dichtungen, kegel, pressverband, schrauben, welleNabe, fuegen, fallAufgaben],
    wissen: [...WISSEN_MASCHINEN, ...W_FG],
  },
  {
    id: 'werkstoff',
    title: 'Werkstofftechnik',
    kurz: 'Werkstoffe und Eigenschaften, Stahlherstellung, Gefahrstoffe, Stahl- und Gussbezeichnungen, Fe-C-Diagramm und Gefüge, Wärmebehandlung, NE-Metalle und Sinterwerkstoffe, Kunststoffe und Verbundwerkstoffe, Korrosion, Beanspruchung, Festigkeitslehre rechnen, Werkstoffprüfung und Härteprüfung',
    kapitel: [wsGrundlagen, bezeichnung, feC, gluehenHaerten, vergueten, neMetalle, kunststoffe, korrosion, beanspruchung, festigkeit, werkstoffpruefung],
    wissen: [...WISSEN_WERKSTOFF, ...W_WG, ...W_BZ, ...W_FC, ...W_NM, ...W_KS, ...W_WP],
  },
  {
    id: 'zeichnung',
    title: 'Zeichnungstechnik',
    kurz: 'Bemassung, Passungen, ISO GPS, geometrische Tolerierung, Bezüge, Rahmen ausfüllen, Messen und Prüfen, Konstruktionsmethodik, CAD und Arbeitsplanung',
<<<<<<< HEAD
    kapitel: [grundlagen, ansichten, darstellendeGeometrie, bemassung, zeichnungsBaukasten, passungen, gpsGrundsaetze, gpsVertieft, geometrischeTolerierung, bezuege, gpsWerkstatt, gpsPosition, gpsZeichnungLesen, gpsMaterial, gpsRichtungOrt, gpsEbenen, formLageZeichnungen, zusammenstellung, stueckliste, zeichnungenLesen, musterzeichnungen, normteile, normbezeichnungen, werkstueckelemente, gewinde, federnKeilwellen, zahnradDarstellung, schweissen, oberflaeche, messen, qualitaet, konstruktionsmethodik, cadCap, gestaltungstechnik],
=======
    kapitel: [grundlagen, ansichten, darstellendeGeometrie, bemassung, zeichenTrainer, zeichnungsBaukasten, passungen, gpsGrundsaetze, gpsVertieft, geometrischeTolerierung, bezuege, gpsWerkstatt, gpsPosition, gpsZeichnungLesen, gpsMaterial, gpsRichtungOrt, gpsEbenen, formLageZeichnungen, zusammenstellung, stueckliste, zeichnungenLesen, normteile, normbezeichnungen, werkstueckelemente, gewinde, federnKeilwellen, zahnradDarstellung, schweissen, oberflaeche, messen, qualitaet, konstruktionsmethodik, cadCap, gestaltungstechnik],
>>>>>>> origin/main
    geplant: ['Dimensionelle Tolerierung: Winkelgrössenmass (ISO 14405-3)'],
    wissen: [...WISSEN_ZEICHNUNG, ...W_QM, ...W_KM, ...W_GT],
  },
  {
    id: 'fertigung',
    title: 'Fertigungstechnik',
    kurz: 'Drehen, Bohren, Fräsen, Giessen, Spritzgiessen, 3D-Druck: Verfahren, Schnittdaten, Drehzahl, Vorschub, Schnittkraft und Leistung, Hauptnutzungszeit, Werkzeuge, Kühlschmierung, Gussfehler, Zuhaltekraft, Biegen, Tiefziehen, Scherschneiden, Strahlschneiden, CNC: Achsen, Nullpunkte, Koordinaten, G- und M-Funktionen, Schleifen: Scheibe, q, Sicherheit, Honen',
    kapitel: [drehen, bohren, fraesen, schleifen, urformen, umformen, cnc],
    wissen: WISSEN_FERTIGUNG,
  },
  {
    id: 'steuerung',
    title: 'Steuerungstechnik',
    kurz: 'Steuern und Regeln, Relais- und Schützsteuerungen, Schaltschrank-Schemas, Störungssuche, Signalarten, Logik UND/ODER/NICHT, Funktionstabelle und -gleichung, Selbsthaltung, Regelkreis, Pneumatik: Zylinder, Wegeventile, Schaltplan, Kolbenkraft, Luftverbrauch, Grafcet: Schritte, Transitionen, Aktionen, Verzweigungen, Weg-Schritt-Diagramm',
    kapitel: [logik, pneumatik, pneumatikBaukasten, elektropneumatik, relaissteuerung, niveausteuerung, stoerungssuche, grafcet],
    wissen: WISSEN_STEUERUNG,
  },
  {
    id: 'fachwoerter',
    title: 'Fachwörter',
    kurz: 'Alle Fachwörter aus den Büchern abfragen: Bedeutung, Wort, Satz ergänzen',
    kapitel: FACHWORT_KAPITEL,
  },
  {
    id: 'englisch',
    title: 'Englisch',
    kurz: 'Fachenglisch: Production engineering',
    kapitel: [fertigungEn],
    wissen: WISSEN_ENGLISCH,
  },
];

// Jede Aufgabe bekommt eine Bild-Erklärung (eigene oder Standard aus Bild, Lösungsweg und Kapiteltexten).
// Knobelaufgaben mit rotem Punkt in die Physik-Kapitel einreihen (vor der Bild-Erklärung)
FAECHER.find((f) => f.id === 'physik')?.kapitel.forEach((k) => { if (KNOBEL_ROT[k.id]) k.aufgaben = [...k.aufgaben, ...KNOBEL_ROT[k.id]]; });
// Zahlenantworten, die nur genau gelten (Anzahl, Zähnezahl, Koordinate, Umwandlung, Normwert): faecher/exakt.ts
FAECHER.forEach((f) => f.kapitel.forEach((k) => {
  const wo = EXAKT[`${f.id}/${k.id}`];
  if (wo) k.aufgaben = k.aufgaben.map((t) => (wo[t.id] ? exaktBei(t, wo[t.id]) : t));
}));
FAECHER.forEach((f) => f.kapitel.forEach((k) => mitErklaerung(k, FORMELN[`${f.id}/${k.id}`], SCHRITTE[`${f.id}/${k.id}`])));
// Fachwörter für die Karteikarten
FAECHER.forEach((f) => f.kapitel.forEach((k) => { k.begriffe ??= BEGRIFFE[k.id]; }));

export const findeFach = (id: string) => FAECHER.find((f) => f.id === id);
export const findeKapitel = (fach: string, kap: string) => findeFach(fach)?.kapitel.find((k) => k.id === kap);
