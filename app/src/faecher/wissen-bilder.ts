// Bilder für die Seite «Nachschlagen». Ein Wissenseintrag nennt sein Bild mit `bild: '<name>'`.
// Jeder Name braucht hier eine Funktion. Der Test `tests/wissen-bilder.test.ts` prüft das.
import * as W from './werkstoff/bilder';
import * as K from './werkstoff/korrosion/bilder';
import * as BE from './werkstoff/beanspruchung/bilder';
import { hierarchie, massmerkmale } from './zeichnung/gps-grundsaetze/bilder';
import { tafel } from './englisch/fertigung/bilder';
import { formatTafel, linienTafel, normzahlLeiter, schriftfeldBild, schriftRaster } from './zeichnung/grundlagen/bilder';
import { einheitenTreppe, groesse } from './mathe/formeln/bilder';
import { fuegeBild, fuegeTafel } from './zeichnung/schweissen/fuegen';
import { dichtungRadialAxial, oringDruck, zylinderSchnitt } from './maschinen/zylinder';
import { breitkeil, kennlinieP, reibrad } from './maschinen/getriebearten/stufenlos';
import { endmassLicht, interferometer, luftmessung, messschraube, messuhrVergleich, schaltTaster } from './zeichnung/messtechnik';
import * as KU from './maschinen/kupplungen/extra';
import * as FE from './maschinen/federn/extra';
import * as DA from './maschinen/daempfung/extra';
import * as DI from './maschinen/dichtungen/extra';
import * as MW from './maschinen/getriebearten/mw/extra';
import * as RK from './maschinen/riemen-ketten/extra';
import * as ML from './maschinen/mw-lager/extra';
import * as ZM from './maschinen/zahnrad/mw/extra';
import * as PD from './physik/druck/extra';
import * as PW from './physik/waerme/extra';
import * as LA from './mathe/laengen/extra';
import * as EL from './elektro/leistung/extra';
import * as PK from './elektro/messprotokoll/extra';
import * as GM from './elektro/gemischt/extra';
import * as MQ from './elektro/messen-quelle';
import * as MI from './elektro/messgeraete/extra';
import * as SI from './elektro/sicherheit/extra';
import * as GLR from './elektro/gleichrichter/extra';
import * as FG from './maschinen/fuegen/extra';
import * as PY from './mathe/pythagoras/extra';
import * as WF from './mathe/winkelfunktionen/extra';
import * as FL from './mathe/flaechen/extra';
import * as VO from './mathe/volumen/extra';
import * as AG from './mathe/allgemein/extra';
import * as GR from './mathe/grundrechnen/extra';
import * as QM from './zeichnung/qualitaet/extra';
import * as DG from './mathe/diagramme/extra';
import * as BZ from './werkstoff/bezeichnung/extra';
import * as FC from './werkstoff/fe-c/extra';
import * as DR from './fertigung/drehen/extra';
import * as LO from './steuerung/logik/extra';
import * as PN from './steuerung/pneumatik/extra';
import * as GC from './steuerung/grafcet/extra';
import * as KM from './zeichnung/konstruktionsmethodik/extra';
import * as GT from './zeichnung/gestaltungstechnik/extra';
import * as NM from './werkstoff/ne-metalle/extra';
import * as WP from './werkstoff/pruefung/extra';
import * as BO from './fertigung/bohren/extra';
import * as WG from './werkstoff/grundlagen/extra';
import * as FR from './fertigung/fraesen/extra';
import * as KS from './werkstoff/kunststoffe/extra';
import * as UR from './fertigung/urformen/extra';
import * as UMF from './fertigung/umformen/extra';
import * as CNX from './fertigung/cnc/extra';
import * as SLF from './fertigung/schleifen/extra';
import * as PB from './steuerung/pneumatik-baukasten/extra';
import * as EP from './steuerung/elektropneumatik/extra';
import * as NV from './steuerung/niveausteuerung/extra';
import * as RS from './steuerung/relaissteuerung/extra';
import * as SB from './steuerung/stoerungssuche/extra';

export const WISSEN_BILDER: Record<string, () => SVGSVGElement> = {
  // Werkstoff: Wärmebehandlung
  fec: () => W.fec(),
  gefuege: () => W.gefuege(),
  'verlauf-haerten': () => W.verlauf('haerten'),
  'verlauf-vergueten': () => W.verlauf('vergueten'),
  'verlauf-einsatz': () => W.verlauf('direkt'),
  verzug: () => W.verzug(1),
  schaubild: () => W.schaubild('C45E'),
  tabelle: () => W.tabelle(),
  flamm: () => W.flamm(),
  // Werkstoff: Korrosion
  tropfen: () => K.tropfen(),
  element: () => K.element('Zn', 'Cu'),
  spannungsreihe: () => K.spannungsreihe(),
  korrArt: () => K.korrArt('kontakt'),
  bestaendigkeit: () => K.bestaendigkeit(),
  kathodisch: () => K.kathodisch('opfer'),
  // Werkstoff: Beanspruchung
  beanspruchung: () => BE.beanspruchung('zug'),
  belastungsfall: () => BE.belastungsfall('schwellend'),
  kerbe: () => BE.kerbe('eckig'),
  // Zeichnung
  hierarchie: () => hierarchie(),
  massmerkmale: () => massmerkmale(),
  // Maschinentechnik: stufenlose Getriebe, Hauptspindel
  breitkeil: () => breitkeil(80, 190),
  reibrad: () => reibrad(120, 180),
  'kennlinie-spindel': () => kennlinieP({ P: 25, nE: 500, nM: 2000, nX: 4000 }, { moment: true }),
  // Maschinentechnik: Dichtungen am Zylinder
  'zylinder-luft': () => zylinderSchnitt({ medium: 'luft', nummern: true }),
  'zylinder-oel': () => zylinderSchnitt({ medium: 'oel' }),
  'oring-druck': () => oringDruck(),
  'dichtung-radial-axial': () => dichtungRadialAxial(),
  // Zeichnung: Messtechnik (Stil Blueprint)
  messschraube: () => messschraube({ wert: 7.38, zeigeWert: true }),
  interferometer: () => interferometer(),
  'endmass-licht': () => endmassLicht(),
  luftmessung: () => luftmessung(),
  'messschraube-kraft': () => messschraube({ wert: 4.5, kraft: true }),
  'messuhr-vergleich': () => messuhrVergleich(),
  'schalt-taster': () => schaltTaster(),
  // Zeichnung: Klebe-, Falz-, Druckfügeverbindungen (Buch S. 130)
  'fuege-tafel': () => fuegeTafel(),
  'fuege-flaeche': () => fuegeBild('flaeche'),
  'fuege-schraeg': () => fuegeBild('schraeg'),
  'fuege-falz': () => fuegeBild('falz'),
  'fuege-druck': () => fuegeBild('druck'),
  // Zeichnung: Zeichnungsgrundlagen (Tabellenbuch S. 64–69, Normen-Auszug)
  'zg-formate': () => formatTafel({ masse: true }),
  'zg-schriftfeld': () => schriftfeldBild(),
  'zg-linien': () => linienTafel(),
  'zg-schrift': () => schriftRaster({ masse: true }),
  'zg-normzahlen': () => normzahlLeiter(),
  // Mathematik
  'mathe-groesse': () => groesse(),
  'mathe-treppe': () => einheitenTreppe(),
  // Englisch
  tafel: () => tafel(['facing', 'longitudinal', 'parting', 'internal']),
};

Object.assign(WISSEN_BILDER, KU.BILDER, MI.BILDER, FE.BILDER, DA.BILDER, DI.BILDER, MW.BILDER, RK.BILDER, ML.BILDER, ZM.BILDER, PD.BILDER, PW.BILDER, LA.BILDER, EL.BILDER, PK.BILDER, RS.BILDER, PY.BILDER, WF.BILDER, FL.BILDER, VO.BILDER, AG.BILDER, GR.BILDER, QM.BILDER, DG.BILDER, GM.BILDER, MQ.BILDER, BZ.BILDER, FC.BILDER, SI.BILDER, GLR.BILDER, DR.BILDER, FG.BILDER, NM.BILDER, LO.BILDER, PN.BILDER, GC.BILDER, EP.BILDER, SB.BILDER, NV.BILDER, PB.BILDER, BO.BILDER, WG.BILDER, FR.BILDER, KS.BILDER, UR.BILDER, WP.BILDER, UMF.BILDER, CNX.BILDER, KM.BILDER, GT.BILDER, SLF.BILDER);
