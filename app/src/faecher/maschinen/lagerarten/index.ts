import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_BUCH } from './aufgaben-buch';
import { AUFGABEN_MW_LAGER } from '../mw-lager/aufgaben';

export const lagerarten: Kapitel = {
  id: 'lagerarten',
  title: 'Lager: Gleit- und Wälzlager',
  kurz: 'Kraftrichtung, Gleitlagerwerkstoffe, Wälzlager im Schnitt, Fest- und Loslager, Schmierung, Sinnbilder (S. 124), Auswahl mit Tabelle (S. 280), Luft- und Magnetlager',
  formeln: [
    { name: 'Radial / axial', f: 'radial = quer zur Achse · axial = längs zur Achse', g: 'Einteilung: Radiallager, Axiallager, Radial-Axiallager' },
    { name: 'Wälzkörper', f: 'Kugel · Zylinderrolle · Nadel · Kegelrolle · Tonnenrolle', g: 'Kugel: Punktberührung, schnell. Rolle: Linienberührung, mehr Last' },
    { name: 'Gleitlagerwerkstoff', f: 'weicher als die Welle', g: 'verschleissfest, gute Notlaufeigenschaften, korrosionsbeständig, schwingungsdämpfend. Bronze, Messing, Sintermetall, Grauguss, PTFE, PA' },
    { name: 'Gleit- vs. Wälzlager', f: 'Gleit: dämpft, hoher Anlaufwiderstand · Wälz: reibungsarm, wenig Wärme, drehzahlunempfindlich, wartungsfrei', g: 'Tabelle aus der Klausur «Lager»' },
    { name: 'Welche Kraft?', f: 'Zylinder-, Nadellager: nur radial · Axial-Rillenkugellager: nur axial', g: 'Kegelrollen-, Schrägkugellager: radial + axial in eine Richtung (paarweise einbauen). Rillenkugellager: radial + wenig axial in beide Richtungen' },
    { name: 'Bohrungskennzahl', f: 'd = Kennzahl · 5 (ab 04)', g: '00 = 10, 01 = 12, 02 = 15, 03 = 17 mm. Beispiel 6208: d = 40 mm' },
    { name: 'Fest-/Loslager', f: 'Festlager: radial + axial · Loslager: nur radial', g: 'Festlager: beide Ringe axial gesichert (Absatz, Nutmutter, Schulter, Deckel). Loslager: ein Ring verschiebbar' },
    { name: 'Umfangslast / Punktlast', f: 'Umfangslast: fester Sitz · Punktlast: leicht verschiebbar', g: 'Umfangslast hat der Ring, der gegenüber der Kraft dreht. Übergangs- bis Übermasspassung. Punktlast: Übergangs- bis Spielpassung' },
    { name: 'Kurzzeichen', f: 'Lagerreihe + Bohrungskennzahl', g: '6310 = Reihe 63, Kennzahl 10: d = 50 mm. NU2212 = Zylinderrollenlager, Massreihe 22, d = 60 mm' },
    { name: 'O- / X-Anordnung', f: 'O: Stützbasis H gross, kippsteif · X: H klein', g: 'Kegelrollenlager paarweise, Spiel mit Nutmutter + Sicherungsblech' },
    { name: 'Sinnbild: Elemente (S. 124)', f: 'lange gerade Linie · lange gebogene Linie · kurze Linie · Kreis', g: 'Lange Linie = Achse des Wälzelements (gerade: ohne, gebogen: mit Einstellmöglichkeit). Kurze Linie = Lage und Anzahl der Reihen. Kreis = Wälzelement rechtwinklig zu seiner Achse' },
    { name: 'Sinnbild: Richtung der langen Linie', f: 'waagrecht = Radiallager · schräg = Schrägkugel-, Kegelrollenlager · senkrecht = Axiallager', g: 'Flacher, breiter Umriss = Nadellager. Vereinfacht: Quadrat/Rechteck mit freistehendem, aufrechtem Kreuz' },
    { name: 'Einteilung nach Belastungsart (S. 280)', f: 'radial · axial und radial · axial', g: 'Radial: Rillenkugel-, Pendelkugel-, Zylinderrollen-, Nadellager. Axial und radial: Schrägkugel-, Kegelrollen-, Zylinderrollenlager DIN 5412. Axial: Axial-Rillenkugel-, Vierpunkt-, Axial-Zylinderrollen-, Axial-Pendelrollenlager' },
    { name: 'Eignungsstufen (S. 280)', f: '● sehr gut · ◕ gut · ◑ normal', g: 'Je mehr vom Kreis schwarz ist, desto besser. Leerer Kreis ○: am schlechtesten' },
    { name: 'Lager ohne Berührung', f: 'Luftlager: aerodynamisch, aerostatisch · Magnetlager', g: 'Aerodynamisch: Bewegung baut den Film auf. Aerostatisch: Druckluft trägt schon im Stillstand. Magnetlager: Sensor, Regler, Elektromagnete' },
    { name: 'Schmierung Wälzlager', f: 'Fett · Ölbad · Ölumlauf · Ölnebel', g: 'Fett: einfach. Ölnebel: sehr hohe Drehzahl. Ölumlauf: kühlen und filtern' },
  ],
  karten: [
    { id: 'einteilung', title: 'Einteilung und Vergleich', ziel: 'Du teilst Lager nach Kraftrichtung ein, kennst die Wälzkörper und wählst zwischen Gleit- und Wälzlager.' },
    { id: 'gleit', title: 'Gleitlager', ziel: 'Du nennst Gleitlagerwerkstoffe und ihre Eigenschaften und erklärst das Anfahren.', hilfreich: ['einteilung'] },
    { id: 'waelz', title: 'Wälzlager im Schnitt', ziel: 'Du erkennst Wälzlager im Schnitt und sagst, welche Kräfte sie aufnehmen.', hilfreich: ['einteilung'] },
    { id: 'darstellung', title: 'Wälzlager darstellen (S. 124)', ziel: 'Du liest und zeichnest Sinnbilder von Wälzlagern nach DIN ISO 8826 wie im Tabellenbuch.', hilfreich: ['waelz'] },
    { id: 'auswahl', title: 'Wälzlager auswählen (S. 280)', ziel: 'Du liest die Eignungstabelle und wählst das passende Wälzlager für eine Anforderung.', hilfreich: ['waelz'] },
    { id: 'lagerung', title: 'Lagerung und Schmierung', ziel: 'Du erkennst Fest- und Loslager, beschreibst die axiale Sicherung und wählst die Schmierart.', hilfreich: ['waelz'] },
    { id: 'spezial', title: 'Spezielle Lager', ziel: 'Du erklärst Mehrflächenlager, Luftlager und Magnetlager und nennst Anwendungen.', hilfreich: ['gleit'] },
  ],
  erkl: ERKL['lagerarten'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_BUCH, ...AUFGABEN_MW_LAGER],
};
