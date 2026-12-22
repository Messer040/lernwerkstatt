# Arbeitsliste: fehlende Kanten in offenen Bohrungen (Paket S8)

Gefunden 22.12.2026 beim Paket S1. `zeichnung/ansichten` und `passungen` sind korrigiert.

**Regel (TB S. 74, TopDesign S. 49, NA Fig. 50/1):** Schneidet man ein hohles Teil längs, sieht man hinter der Schnittebene die halbe Bohrungskante. An jeder Stirnseite und an jedem Absatz der Bohrung läuft darum eine **breite Volllinie quer über die offene Bohrung**. Im Halbschnitt läuft sie bis zur Mittellinie.

**Vorsicht:**
- Steckt eine Welle in der Bohrung, verdeckt sie die Kante. Linie vor der Welle zeichnen oder nur bei leerer Bohrung.
- Viele Funktionen bedienen mehrere Aufgaben: alle Varianten ansehen.
- `gewinde` gw48/gw49 nicht anfassen: Dort fehlen die Kanten absichtlich (Fehlerbild).
- Zeilennummern können sich verschieben. Vorher LAUFEND.md lesen: belegte Ordner auslassen.

Pfade ab `app/src/faecher/`.

## Sicher
- [x] `maschinen/kegel/bilder.ts`: `huelse` (kg15, kg24, kgk8), `morseRing` rechts (kg31)
- [x] `maschinen/pressverband/bilder.ts`: `welleNabe` (pv14–17, pv20, pv45), `dreiZustaende` (pv23, pv24), `einpressen` (pv22), Hohlniet `nietForm` (pv28, pv29, pv33)
- [x] `maschinen/lagerarten/bilder.ts`: `lagerSchnitt` (la1, la2, la11–13, la30, lak5), `zweiLager` (la80). Vorbild: la48
- [x] `maschinen/schrauben/bilder.ts`: `verbindung` (sv1 leer; Trennfuge im Spalt bei sv2, sv4, sv11, sv16, sv32, sv36)
- [x] `maschinen/dichtungen/bilder.ts`: `schnell` (di26, Wissen mw-dicht-kupplung), `nutInnen` (di24)
- [x] `maschinen/kupplungen/bilder.ts`: `lamellen` (ku12–15), `topfgelenk` (ku41)
- [x] `fertigung/bohren/bilder.ts`: `senken` (bo29, bo31, bo32, Wissen bo-senken) – 22.12.: Kanten an Öffnung, Absatz bzw. Kegelübergang und Austritt (alle drei Senkarten)
- [x] `zeichnung/bemassung/bilder.ts`: `faseSenkung` (bm3)
- [x] `zeichnung/gps-grundsaetze`: `welleAngabe` mit Bohrung (gps2 m12), `berechnet` (gps2 m14), `pruefmittel('bohrung')` rechts (gps g34)
- [x] `zeichnung/bezuege`: `nurRichtung` (b14), `lagerbock` (b4), `bohrPlatte` (b19)
- [x] `zeichnung/gps-werkstatt/aufgaben.ts`: Bohrung ⌀10 (w7, l3, s5)
- [x] `zeichnung/zahnrad-darstellung/bilder.ts`: `stirnrad` (zd1, zd3), `radpaar` (zd6–8), `bemassung` (zd17) – erledigt 22.12.
- [x] `zeichnung/gewinde`: `freistich('innen')` (gw12), `freistichDIN76` (gw22), `stutzen` (gw24, gw32) – 22.12. (dazu Absatzkante am Bund in `freistichDIN76` und `stutzen`)
- [x] `zeichnung/zeichnungen-lesen`: `gehaeuse` (zh4), `bohrvorrichtung` (zv1, zv4, zv5), `kupplungHalb` (zsb5, zsb6) – erledigt 22.12. (in kupplungHalb nur wo der Ventilstössel die Bohrung nicht füllt)
- [x] `zeichnung/normbezeichnungen/bilder.ts`: `senkungZyl` (nb11, nb16–18)
- [x] `zeichnung/gestaltungstechnik/bilder.ts`: `loeten` (gt31), `fase` (gt38, gtk7) – erledigt 22.12. (bei `fase` auch Fasenkante am Bolzen)

## Schnittpfeil verkehrt
- [x] `zeichnung/gewinde/bilder-na.ts`, Schnittverlauf A-A: Der Pfeil geht von der Schnittlinie weg. Die Spitze muss die Schnittlinie berühren, der Schaft liegt auf der Seite des Betrachters. Muster: `kennPfeil` in `ansichten/bilder-schnitt.ts`.

## Zuerst prüfen (Kante nur im schmalen Restspalt oder Schemabild)
- [x] lagerarten (22.12.): ergänzt la16, la61, la62, la78 (`lagerung`, dabei Deckelansatz beim Loslager auf die richtige Seite), la17, la81 (`festLosLagerung`), la43 (`zweiStellen`), la44 (`schwimmend`), la51 (`saegewelle`), la52 (`schneckenwelle`), la53 (`radwelle`), la56 (`kugelbrunnen`), la71 (`montage`), w26 (`axialFest`). Geprüft, ok: la19, la42, la82 (Schemabild, nur Lagerhälften)
- [x] kupplungen (22.12.): ergänzt ku10, ku11 (`einscheiben`), ku40 (`bogenzahn`), kk10 (`kegel`). Geprüft, ok: ku7 (Schemabild ohne Bohrung)
- [x] dichtungen (22.12.): ergänzt di12, di14, di17 (`rwdr`, `montage`), di16 (`lagerstelle`), di21 (`spritzkante`, `gewinderille`), di5 Variante Schneidring (`verschraubung`). Geprüft, ok: di5 Faltenbalg (Spalt 4 Einheiten) und Flansch (Rohre laufen weiter), di7 (Behälter unten abgeschnitten)
- [x] federn fe13 (22.12.): ergänzt beim offenen Ventil (`ventil`) · daempfung dk3, dm5: geprüft, ok (keine Bohrung) · schrauben sv33 (22.12.): Trennfuge im Spalt ergänzt (`fallBild`); sv7, sv39: geprüft, ok
- ~~gewinde gw17–19~~ (22.12.: Trennfuge im Spalt neben der Schraube ergänzt)
- normteile nt13, ntk7, ntk8 · ~~normbezeichnungen nb19, nb26~~ (22.12.: Kanten unten im Spalt ergänzt, nb26 auch Trennfuge) · gestaltungstechnik gt1, gt26, gt46, gt49, gt52, gtk5
- [x] umformen um16–18, um21–25, um27, um34, um35, um49, um50, um52 · urformen ur48 (22.12.): Kante an der Öffnung ergänzt bei `napf` (um16, um17), `ziehstufen` (um18), `ziehform` (um49 Öffnung, um50 Öffnung und Absatz), `kegeleinsatz` (um52 Öffnung und Übergang Zylinder–Kegel), `becher` (ur48). `ziehwerkzeug` (um21–25): Kanten im Spalt Stempel–Niederhalter und Unterseite Ziehring (Bohrung unter dem Napf offen). `schneidwerkzeug` (um27, um34, um35): Kanten im Schneidspalt und Unterseite der offenen Schneidplattenbohrung. · volumen vo11 siehe unten
- Linie da, aber schmal statt breit: gestaltungstechnik gt12–15, gtk8 (`bohrung`); physik/bewegungen v10
- [x] Nicht angesehen: Bilder ohne Schraffur in kupplungen, lagerarten, federn, daempfung, dichtungen, pressverband, welle-nabe – 22.12. alle angesehen (Seed 1). Ergänzt: ku21/ku22/kk7 (`stroemung`, offene Nabenbohrung zwischen den Wellen); dabei auch la84–la92 (`training-a-bilder`, `training-b-bilder`: Restspalt an Gehäuse, Deckel, Flansch, Topfrand). Rest ok: Ansichten, Querschnitte, Schemas, Tellerfedern (Kanten schon da), Bohrungen mit Stift/Bolzen gefüllt

## Ergebnis «Zuerst prüfen» (22.12., Teil zahnrad, zeichnungen-lesen, gestaltungstechnik, normteile, volumen)
- [x] normteile nt13 (`rwdrEinbau`): Kanten im Spalt fehlten (Fasenkanten, Absatz, Stirnseite rechts) – ergänzt, Beschriftung «Gehäuse» etwas nach links.
- [x] normteile ntk7 (`rwdrSinnbild`): Kanten an beiden Gehäuse-Stirnseiten fehlten – ergänzt.
- [x] normteile ntk8 (`lager`): Kanten an beiden Gehäuse-Stirnseiten bis zur Welle fehlten – ergänzt.
- [x] gestaltungstechnik gt52 (`kontakt`): Kante unten im Restspalt neben dem Schaft fehlte – ergänzt.
- [x] gestaltungstechnik gt1 (`wanddicke`), gt49 (`hinterschnitt`): geprüft, ok (Gussprofil im Schnitt, keine Bohrung).
- [x] gestaltungstechnik gt26, gt46, gtk5 (`klemm`): geprüft, ok (Schraube füllt die Bohrungen).
- [x] volumen vo11 (`trichter`): geprüft, ok (Rechenbild, Innenraum mit Granulat gefüllt, keine Normzeichnung).
- [x] gestaltungstechnik gt12–15, gtk8 (`bohrung`, `bohraustritt`, `sackgewinde`): Linie an der Öffnung (und am Austritt) jetzt breit; dazu Kante am Übergang zur Bohrspitze.
