// Fachwörter: Werkstoffe und Wärmebehandlung.
// Umfang: Stahl, Gusseisen, NE-Metalle, Kunststoffe, Verbundwerkstoffe, Gefüge, Legierungen, Wärmebehandlung, Korrosion, Werkstoffnormung.
// Bedeutungen in eigenen Worten, Begriffe nach den Büchern. Anleitung: docs/FACHWOERTER.md
import type { Gruppe } from './bau';

export const GRUPPEN: Gruppe[] = [
  {
    id: 'waermebehandlung', titel: 'Wärmebehandlung',
    woerter: [
      { w: 'Härten', e: 'Stahl über die Umwandlungstemperatur erwärmen und rasch abkühlen, damit ein sehr hartes Gefüge entsteht.', q: 'FK Wärmebehandlung', s: 'Nach dem ___ ist der Meissel hart, aber auch spröde.', nah: ['Vergüten', 'Anlassen'], falle: 'Vergüten = Härten und danach hohes Anlassen.' },
      { w: 'Anlassen', e: 'Gehärteten Stahl nochmals mässig erwärmen, damit Sprödigkeit und Spannungen abnehmen.', q: 'FK Wärmebehandlung', s: 'Damit der gehärtete Meissel nicht bricht, folgt sofort das ___.', nah: ['Härten', 'Spannungsarmglühen'] },
      { w: 'Vergüten', e: 'Härten und danach bei hoher Temperatur anlassen, damit der Stahl fest und zugleich zäh wird.', q: 'FK Wärmebehandlung', s: 'Die Welle aus 42CrMo4 wird durch ___ fest und zäh.', nah: ['Härten', 'Normalglühen'] },
      { w: 'Normalglühen', e: 'Stahl knapp über die Umwandlungstemperatur erwärmen und an ruhender Luft abkühlen, damit ein feines, gleichmässiges Gefüge entsteht.', q: 'FK Wärmebehandlung', s: 'Das grobkörnige Schmiedeteil bekommt durch ___ wieder ein feines Korn.', nah: ['Weichglühen', 'Rekristallisationsglühen'] },
      { w: 'Weichglühen', e: 'Stahl lange knapp unter der Umwandlungstemperatur halten, damit er weich und gut spanbar wird.', q: 'FK Wärmebehandlung', s: 'Vor dem Fräsen wird der harte Werkzeugstahl durch ___ besser bearbeitbar.', nah: ['Normalglühen', 'Spannungsarmglühen'] },
      { w: 'Spannungsarmglühen', e: 'Werkstück unterhalb der Umwandlungstemperatur erwärmen und langsam abkühlen, damit innere Spannungen abgebaut werden.', q: 'FK Wärmebehandlung', s: 'Nach dem Schweissen verzieht sich der Rahmen weniger, wenn man ihn durch ___ entlastet.', nah: ['Weichglühen', 'Anlassen'] },
      { w: 'Einsatzhärten', e: 'Die Randschicht eines kohlenstoffarmen Stahls mit Kohlenstoff anreichern und dann härten; der Kern bleibt zäh.', q: 'FK Wärmebehandlung', s: 'Das Zahnrad aus 16MnCr5 bekommt durch ___ eine harte Oberfläche und einen zähen Kern.', nah: ['Nitrieren', 'Flammhärten'] },
      { w: 'Nitrieren', e: 'Stickstoff in die Randschicht eindiffundieren lassen, damit eine sehr harte, verschleissfeste Schicht entsteht, ohne Abschrecken.', q: 'FK Wärmebehandlung', s: 'Beim ___ verzieht sich das Teil kaum, weil nicht abgeschreckt wird.', nah: ['Einsatzhärten', 'Aufkohlen'] },
    ],
  },
];
