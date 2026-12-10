import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_MW_WELLEN } from '../mw-lager/aufgaben';

export const wellen: Kapitel = {
  id: 'wellen',
  title: 'Wellen und Achsen',
  kurz: 'Welle oder Achse, Belastungsfälle, Kerbwirkung, Wellenarten, Zapfen, Fest- und Loslager',
  formeln: [
    { name: 'Welle', f: 'dreht und leitet ein Drehmoment weiter', g: 'Beanspruchung: Torsion und Biegung' },
    { name: 'Achse', f: 'trägt, leitet kein Drehmoment weiter', g: 'Beanspruchung: vor allem Biegung. Feststehend (Rad dreht auf der Achse) oder umlaufend (Räder fest auf der Achse)' },
    { name: 'Belastungsfall I', f: 'statisch (ruhend)', g: 'Kraft bleibt gleich gross' },
    { name: 'Belastungsfall II', f: 'dynamisch schwellend', g: 'Kraft schwankt zwischen null und Höchstwert, gleiche Richtung' },
    { name: 'Belastungsfall III', f: 'dynamisch wechselnd', g: 'Kraft wechselt die Richtung (+F / −F). Am gefährlichsten. Umlaufende Biegung = Fall III' },
    { name: 'Kerbwirkung', f: 'Spannungsspitze an Absätzen, Nuten, Bohrungen, Rissen', g: 'Abhilfe: grosse Radien, feine Oberfläche, Kerben dorthin, wo das Moment klein ist' },
    { name: 'Hohlwelle', f: 'Masse ~ D² − d² · Festigkeit ~ (D⁴ − d⁴) : D', g: 'Viel leichter, fast gleich fest' },
    { name: 'Axial sichern', f: 'Wellenschulter · Distanzhülse · Sicherungsring · Nutmutter', g: 'Bolzen: Kopf, Splint, Sicherungsring, Mutter, Achshalter. Ringnuten sind scharfe Kerben, nur am wenig belasteten Wellenende' },
    { name: 'Zapfen', f: 'Stirnzapfen · Halszapfen · Kurbelzapfen', g: 'Tragzapfen radial, Stützzapfen axial. Zylindrisch (Laufzapfen), kegelig (Ruhezapfen), Kugelzapfen' },
    { name: 'Fest-/Loslager', f: 'Δl = α · l · ΔT', g: 'α Stahl ≈ 0,000012 1/K. Festlager: radial + ganze Axialkraft. Loslager: nur radial, lässt Δl zu' },
  ],
  karten: [
    { id: 'grund', title: 'Welle oder Achse', ziel: 'Du unterscheidest Welle, feststehende und umlaufende Achse und nennst ihre Beanspruchung.' },
    { id: 'belastung', title: 'Belastungsfälle und Kerbwirkung', ziel: 'Du erkennst die Belastungsfälle I–III und ordnest Kerben nach ihrer Gefahr.', hilfreich: ['grund'] },
    { id: 'arten', title: 'Wellenarten', ziel: 'Du wählst die passende Wellenart und rechnest den Vorteil der Hohlwelle.', hilfreich: ['grund'] },
    { id: 'zapfen', title: 'Zapfen und Lagerung', ziel: 'Du benennst Zapfen, wählst die Zapfenform und begründest Fest- und Loslager.', hilfreich: ['grund'] },
  ],
  erkl: ERKL['wellen'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_MW_WELLEN],
};
