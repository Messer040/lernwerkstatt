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
import { SCHRITTE as S_ELEKTRO_GRUNDGROESSEN } from './elektro/grundgroessen/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_PASSUNGEN } from './zeichnung/passungen/erklaerung';
import { SCHRITTE as S_ZEICHNUNG_BEMASSUNG } from './zeichnung/bemassung/erklaerung';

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
  'elektro/grundgroessen': S_ELEKTRO_GRUNDGROESSEN,
  'zeichnung/passungen': S_ZEICHNUNG_PASSUNGEN,
  'zeichnung/bemassung': S_ZEICHNUNG_BEMASSUNG,
};
