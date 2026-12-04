import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

export const lagerarten: Kapitel = {
  id: 'lagerarten',
  title: 'Lager: Gleit- und Wälzlager',
  kurz: 'Kraftrichtung, Gleitlagerwerkstoffe, Wälzlager im Schnitt, Fest- und Loslager, Schmierung',
  formeln: [
    { name: 'Radial / axial', f: 'radial = quer zur Achse · axial = längs zur Achse', g: 'Einteilung: Radiallager, Axiallager, Radial-Axiallager' },
    { name: 'Wälzkörper', f: 'Kugel · Zylinderrolle · Nadel · Kegelrolle · Tonnenrolle', g: 'Kugel: Punktberührung, schnell. Rolle: Linienberührung, mehr Last' },
    { name: 'Gleitlagerwerkstoff', f: 'weicher als die Welle', g: 'verschleissfest, gute Notlaufeigenschaften, korrosionsbeständig, schwingungsdämpfend. Bronze, Messing, Sintermetall, Grauguss, PTFE, PA' },
    { name: 'Gleit- vs. Wälzlager', f: 'Gleit: dämpft, hoher Anlaufwiderstand · Wälz: reibungsarm, wenig Wärme, drehzahlunempfindlich, wartungsfrei', g: 'Tabelle aus der Klausur «Lager»' },
    { name: 'Welche Kraft?', f: 'Zylinder-, Nadellager: nur radial · Axial-Rillenkugellager: nur axial', g: 'Kegelrollen-, Schrägkugellager: radial + axial in eine Richtung (paarweise einbauen). Rillenkugellager: radial + wenig axial in beide Richtungen' },
    { name: 'Bohrungskennzahl', f: 'd = Kennzahl · 5 (ab 04)', g: '00 = 10, 01 = 12, 02 = 15, 03 = 17 mm. Beispiel 6208: d = 40 mm' },
    { name: 'Fest-/Loslager', f: 'Festlager: radial + axial · Loslager: nur radial', g: 'Festlager: beide Ringe axial gesichert (Absatz, Nutmutter, Schulter, Deckel). Loslager: ein Ring verschiebbar' },
    { name: 'O- / X-Anordnung', f: 'O: Stützbasis H gross, kippsteif · X: H klein', g: 'Kegelrollenlager paarweise, Spiel mit Nutmutter + Sicherungsblech' },
    { name: 'Schmierung Wälzlager', f: 'Fett · Ölbad · Ölumlauf · Ölnebel', g: 'Fett: einfach. Ölnebel: sehr hohe Drehzahl. Ölumlauf: kühlen und filtern' },
  ],
  karten: [
    { id: 'einteilung', title: 'Einteilung und Vergleich', ziel: 'Du teilst Lager nach Kraftrichtung ein, kennst die Wälzkörper und wählst zwischen Gleit- und Wälzlager.' },
    { id: 'gleit', title: 'Gleitlager', ziel: 'Du nennst Gleitlagerwerkstoffe und ihre Eigenschaften und erklärst das Anfahren.', hilfreich: ['einteilung'] },
    { id: 'waelz', title: 'Wälzlager im Schnitt', ziel: 'Du erkennst Wälzlager im Schnitt und sagst, welche Kräfte sie aufnehmen.', hilfreich: ['einteilung'] },
    { id: 'lagerung', title: 'Lagerung und Schmierung', ziel: 'Du erkennst Fest- und Loslager, beschreibst die axiale Sicherung und wählst die Schmierart.', hilfreich: ['waelz'] },
  ],
  erkl: ERKL['lagerarten'],
  aufgaben: AUFGABEN,
};
