// Sammelstelle: eigene Schritte der Bild-Erklärung je Kapitel (Schlüssel fach/kapitel wie in formeln.ts).
// Neues Kapitel: Datei <kapitel>/erklaerung.ts anlegen und hier eintragen. Anleitung: docs/BILD_ERKLAERUNG.md
import type { SchrittMap } from '../core/erklaerung';
import { SCHRITTE as S_PHYSIK_DREH } from './physik/drehmoment/erklaerung';
import { SCHRITTE as S_PHYSIK_WAND } from './physik/an-der-wand/erklaerung';
import { SCHRITTE as S_PHYSIK_UMFANG } from './physik/umfangskraft/erklaerung';
import { SCHRITTE as S_PHYSIK_LAGER } from './physik/lagerkraefte/erklaerung';
import { SCHRITTE as S_PHYSIK_KETTE } from './physik/kettenaufgaben/erklaerung';
import { SCHRITTE as S_PHYSIK_KNOBEL } from './physik/knobelaufgaben/erklaerung';
import { SCHRITTE as S_PHYSIK_ADDIEREN } from './physik/kraefte-addieren/erklaerung2';
import { SCHRITTE as S_PHYSIK_ZERLEGEN } from './physik/kraefte-zerlegen/erklaerung2';
import { SCHRITTE as S_PHYSIK_REIBUNG } from './physik/reibung/erklaerung';
import { SCHRITTE as S_PHYSIK_ARBEIT } from './physik/arbeit-energie/erklaerung';
import { SCHRITTE as S_PHYSIK_MASCHINEN } from './physik/einfache-maschinen/erklaerung';
import { SCHRITTE as S_PHYSIK_LEISTUNG } from './physik/leistung-wirkungsgrad/erklaerung';
import { SCHRITTE as S_ELEKTRO_REIHE } from './elektro/reihenschaltung/erklaerung';
import { SCHRITTE as S_ELEKTRO_TEILER } from './elektro/spannungsteiler/erklaerung';
import { SCHRITTE as S_ELEKTRO_MASCHE } from './elektro/masche/erklaerung';
import { SCHRITTE as S_ELEKTRO_PARALLEL } from './elektro/parallelschaltung/erklaerung';
import { SCHRITTE as S_ELEKTRO_GEMISCHT } from './elektro/gemischt/erklaerung';
import { LEHRGANG as S_ELEKTRO_MESSENQUELLE } from './elektro/messen-quelle/erklaerung-lehrgang';
import { SCHRITTE as S_ELEKTRO_MESSGERAETE } from './elektro/messgeraete/erklaerung';
import { SCHRITTE as S_ELEKTRO_GLEICHRICHTER } from './elektro/gleichrichter/erklaerung';
import { SCHRITTE as S_ELEKTRO_GRUNDGROESSEN } from './elektro/grundgroessen/erklaerung';
import { SCHRITTE as S_STEUERUNG_RELAIS } from './steuerung/relaissteuerung/erklaerung';
import { SCHRITTE as S_ELEKTRO_MESSPROTOKOLL } from './elektro/messprotokoll/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_PASSUNGEN } from './zeichnung/passungen/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_BEMASSUNG } from './zeichnung/bemassung/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_GPS } from './zeichnung/gps-grundsaetze/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_GPS2 } from './zeichnung/gps-grundsaetze/erklaerung2';
import { SCHRITTE as S_ZEICHNUNG_EBENEN } from './zeichnung/gps-ebenen/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_GPSMATERIAL } from './zeichnung/gps-material/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_POSITION } from './zeichnung/gps-position/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_RICHTUNGORT } from './zeichnung/gps-richtung-ort/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_WERKSTATT } from './zeichnung/gps-werkstatt/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_GPSLESEN } from './zeichnung/gps-zeichnung-lesen/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_GEOTOL } from './zeichnung/geometrische-tolerierung/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_FLZEICHNUNG } from './zeichnung/form-lage-zeichnungen/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_BEZUEGE } from './zeichnung/bezuege/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_GEWINDE } from './zeichnung/gewinde/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_OBERFLAECHE } from './zeichnung/oberflaeche/erklaerung';
import { SCHRITTE as S_STEUERUNG_STOERUNGSSUCHE } from './steuerung/stoerungssuche/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_KONSTRUKTIONSMETHODIK } from './zeichnung/konstruktionsmethodik/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_GESTALTUNGSTECHNIK } from './zeichnung/gestaltungstechnik/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_MUSTER } from './zeichnung/musterzeichnungen/erklaerung';
import { SCHRITTE as S_STEUERUNG_NIVEAU } from './steuerung/niveausteuerung/erklaerung';

export const SCHRITTE: Record<string, SchrittMap> = {
  'physik/dreh': S_PHYSIK_DREH,
  'physik/wand': S_PHYSIK_WAND,
  'physik/umfang': S_PHYSIK_UMFANG,
  'physik/lager': S_PHYSIK_LAGER,
  'physik/kette': S_PHYSIK_KETTE,
  'physik/knobel': S_PHYSIK_KNOBEL,
  'physik/addieren': S_PHYSIK_ADDIEREN,
  'physik/zerlegen': S_PHYSIK_ZERLEGEN,
  'physik/reibung': S_PHYSIK_REIBUNG,
  'physik/arbeit': S_PHYSIK_ARBEIT,
  'physik/maschinen': S_PHYSIK_MASCHINEN,
  'physik/leistung': S_PHYSIK_LEISTUNG,
  'elektro/reihe': S_ELEKTRO_REIHE,
  'elektro/teiler': S_ELEKTRO_TEILER,
  'elektro/masche': S_ELEKTRO_MASCHE,
  'elektro/parallel': S_ELEKTRO_PARALLEL,
  'elektro/gemischt': S_ELEKTRO_GEMISCHT,
  'elektro/messenquelle': S_ELEKTRO_MESSENQUELLE,
  'elektro/messgeraete': S_ELEKTRO_MESSGERAETE,
  'elektro/grundgroessen': S_ELEKTRO_GRUNDGROESSEN,
  'steuerung/niveausteuerung': S_STEUERUNG_NIVEAU,
  'steuerung/relaissteuerung': S_STEUERUNG_RELAIS,
  'elektro/gleichrichter': S_ELEKTRO_GLEICHRICHTER,
  'elektro/messprotokoll': S_ELEKTRO_MESSPROTOKOLL,
  'zeichnung/passungen': S_ZEICHNUNG_PASSUNGEN,
  'zeichnung/bemassung': S_ZEICHNUNG_BEMASSUNG,
  'zeichnung/gps': S_ZEICHNUNG_GPS,
  'zeichnung/gps2': S_ZEICHNUNG_GPS2,
  'zeichnung/ebenen': S_ZEICHNUNG_EBENEN,
  'zeichnung/gpsmaterial': S_ZEICHNUNG_GPSMATERIAL,
  'zeichnung/position': S_ZEICHNUNG_POSITION,
  'zeichnung/richtungort': S_ZEICHNUNG_RICHTUNGORT,
  'zeichnung/werkstatt': S_ZEICHNUNG_WERKSTATT,
  'zeichnung/gpslesen': S_ZEICHNUNG_GPSLESEN,
  'zeichnung/geotol': S_ZEICHNUNG_GEOTOL,
  'zeichnung/flzeichnung': S_ZEICHNUNG_FLZEICHNUNG,
  'zeichnung/bezuege': S_ZEICHNUNG_BEZUEGE,
  'zeichnung/gewinde': S_ZEICHNUNG_GEWINDE,
  'zeichnung/oberflaeche': S_ZEICHNUNG_OBERFLAECHE,
  'zeichnung/konstruktionsmethodik': S_ZEICHNUNG_KONSTRUKTIONSMETHODIK,
  'zeichnung/muster': S_ZEICHNUNG_MUSTER,
  'zeichnung/gestaltungstechnik': S_ZEICHNUNG_GESTALTUNGSTECHNIK,
  'steuerung/stoerungssuche': S_STEUERUNG_STOERUNGSSUCHE,
};
