import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_MW_WELLEN } from '../mw-lager/aufgaben';
import { AUFGABEN_BUCH } from './aufgaben-buch';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN_MW41 } from './aufgaben-mw41';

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
    { name: 'Bauarten (FK S. 465–466)', f: 'Antriebs- und Getriebewellen · Spindeln · Gelenkwellen · Kurbel- und Nockenwellen', g: 'Spindeln der Drehmaschine: Hauptspindel, Leitspindel (Gewinde), Zugspindel (Vorschub). Achsen: feststehend oder umlaufend, kleine feststehende Achse = Gelenkbolzen' },
    { name: 'Torsion (TB S. 43)', f: 'τ_t = M_t : W_p · W_p = π · d³ : 16', g: 'M_t = P : (2 · π · n). τ_t darf τ_t zul nicht überschreiten. Lange Wellen, Kurbel- und Nockenwellen: mehr als zwei Lager' },
    { name: 'Hohlwelle (TB S. 46)', f: 'W = π · (D⁴ − d⁴) : (32 · D) · W_p = π · (D⁴ − d⁴) : (16 · D)', g: 'Vollwelle: W = π · D³ : 32, W_p = π · D³ : 16. Die Hohlwelle ist viel leichter und fast gleich fest (MW 4.1.1)' },
    { name: 'Axial sichern', f: 'Wellenschulter · Distanzhülse · Sicherungsring · Nutmutter', g: 'Bolzen: Kopf, Splint, Sicherungsring, Mutter, Achshalter. Ringnuten sind scharfe Kerben, nur am wenig belasteten Wellenende' },
    { name: 'Zapfen', f: 'Stirnzapfen · Halszapfen · Kurbelzapfen', g: 'Tragzapfen radial, Stützzapfen axial. Zylindrisch (Laufzapfen), kegelig (Ruhezapfen), Kugelzapfen' },
    { name: 'Fest-/Loslager', f: 'Δl = α_l · l₁ · Δt (TB S. 51)', g: 'α_l Stahl, unlegiert = 0,0000119 1/°C (TB S. 125). Festlager: radial + ganze Axialkraft. Loslager: nur radial, lässt Δl zu' },
  ],
  karten: [
    { id: 'grund', title: 'Welle oder Achse', ziel: 'Du unterscheidest Welle, feststehende und umlaufende Achse und nennst ihre Beanspruchung.' },
    { id: 'belastung', title: 'Belastungsfälle und Kerbwirkung', ziel: 'Du erkennst die Belastungsfälle I–III und ordnest Kerben nach ihrer Gefahr.', hilfreich: ['grund'] },
    { id: 'arten', title: 'Wellenarten', ziel: 'Du wählst die passende Wellenart und rechnest den Vorteil der Hohlwelle.', hilfreich: ['grund'] },
    { id: 'zapfen', title: 'Zapfen und Lagerung', ziel: 'Du benennst Zapfen, wählst die Zapfenform und begründest Fest- und Loslager.', hilfreich: ['grund'] },
    { id: 'klausur', title: 'Probeklausur Wellen und Achsen (30 P)', ziel: 'Du löst eine Klausur wie beim Lehrer: Welle oder Achse, Belastungsfälle, Kerbwirkung, Zapfen, Wellenarten, Hohlwelle und Kurbelwelle nach Machine World 4.1.' },
  ],
  erkl: ERKL['wellen'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_MW_WELLEN, ...AUFGABEN_MW41, ...AUFGABEN_BUCH, ...KLAUSUR, ...ABWECHSLUNG],
};
