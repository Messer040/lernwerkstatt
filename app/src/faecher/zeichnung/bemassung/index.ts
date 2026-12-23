import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_MW } from './aufgaben-mw';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';

export const bemassung: Kapitel = {
  id: 'bemassung',
  title: 'Bemassung',
  kurz: 'Grundregeln, Masszahlen, Symbole, Funktionsmasse, besondere Masse, Bemassungsarten, Lochangaben, Teilungen, Bogen, Koordinaten, Konturpunkte, Blech',
  formeln: [
    { name: 'Hilfsmass', f: '(100)', g: 'in runden Klammern, nicht toleriert, nur zur Information' },
    { name: 'Fase 45°', f: '2 × 45°', g: '2 = Fasenbreite in mm; Kurzform nur bei 45°' },
    { name: 'Senkung', f: '⌀15 × 90°', g: '15 = Aussendurchmesser in mm, 90° = Senkwinkel' },
    { name: 'Teilung', f: 'n × a (= n · a)', g: 'n = Anzahl Teilungen, a = Abstand in mm; Bohrungen = n + 1' },
    { name: 'Lochkreis', f: 'α = 360° : n &nbsp;·&nbsp; s = d · sin(180° : n)', g: 'α = Teilungswinkel, s = Sehne in mm, d = Teilkreisdurchmesser in mm' },
    { name: 'Abstand aus Koordinaten', f: 'e = √(ΔX² + ΔY²)', g: 'ΔX, ΔY = Differenzen der Koordinaten in mm' },
    { name: 'Konturpunkte Fase 45°', f: 'P1 = (B − c / H) &nbsp;·&nbsp; P2 = (B / H − c)', g: 'Ecke oben rechts, Nullpunkt unten links; B, H = Aussenmasse, c = Fasenbreite in mm' },
    { name: 'Konturpunkte Radius', f: 'M = (B − R / H − R) &nbsp;·&nbsp; P1 = (B − R / H) &nbsp;·&nbsp; P2 = (B / H − R)', g: 'M = Mittelpunkt, P1, P2 = Übergangspunkte; R = Radius in mm' },
    { name: 'Punkt auf dem Bogen', f: 'X = X<sub>M</sub> + R · cos α &nbsp;·&nbsp; Y = Y<sub>M</sub> + R · sin α', g: 'α = Winkel ab der Waagrechten, immer vom Mittelpunkt M aus' },
    { name: 'Tangente an zwei Bogen', f: 'sin β = (R<sub>1</sub> − R<sub>2</sub>) : L', g: 'β = Neigung der Geraden, L = Abstand der Mitten in mm; T1 = (R<sub>1</sub> · sin β / R<sub>1</sub> · cos β)' },
    { name: 'Blechwinkel 90°', f: 'L = (a − t − R) + (b − t − R) + (R + t : 2) · π : 2', g: 'a, b = Aussenmasse, t = Blechdicke, R = Innenradius, alles in mm; neutrale Faser in der Mitte' },
    { name: 'Kette summiert', f: 'T<sub>ges</sub> = n · T', g: 'n Masse in einer Kette mit je ±T ergeben im ungünstigsten Fall ±n · T' },
    { name: 'Masslinienbegrenzung', f: 'Pfeil = h &nbsp;·&nbsp; Punkt ⌀ = 0,5 · h &nbsp;·&nbsp; Ursprung ⌀ = 0,8 · h', g: 'h = Schrifthöhe der Masszahl (mind. 3,5 mm); Pfeilwinkel 30°; Masshilfslinie ca. 8 · d über die Masslinie (d = Linienbreite)' },
    { name: 'Bogen und Sehne', f: 'b = π · R · α : 180° &nbsp;·&nbsp; s = 2 · R · sin(α : 2)', g: 'b = Bogenlänge, s = Sehne in mm, R = Radius in mm, α = Winkel des Bogens' },
    { name: 'Polarkoordinaten', f: 'X = r · cos φ &nbsp;·&nbsp; Y = r · sin φ', g: 'r = Abstand vom Ursprung in mm, φ = Winkel ab der X-Achse, gegen den Uhrzeigersinn' },
  ],
  karten: [
    { id: 'grundregeln', title: 'Grundregeln und Symbole', ziel: 'Du liest und schreibst Masszahlen, Masslinienbegrenzungen, Formsymbole, Fasen, Senkungen, Hinweislinien, vereinfachte Lochangaben und Kantenangaben richtig.' },
    { id: 'arten', title: 'Bemassungsarten', ziel: 'Du erkennst Ketten-, Parallel-, laufende und Koordinatenbemassung, Funktions- und Hilfsmasse und besondere Masse und wählst die passende Bemassung.', hilfreich: ['grundregeln'] },
    { id: 'rechnen', title: 'Masse ausrechnen', ziel: 'Du rechnest Teilungen, Lochkreise, Bogen und Sehnen, Abstände aus Koordinaten, Polarkoordinaten, Konturpunkte an Fasen und Radien und gestreckte Längen.', hilfreich: ['arten'] },
    { id: 'pruefen', title: 'Fehler finden', ziel: 'Du findest falsch eingetragene Masse, geschlossene Massketten und falsche Zuschnitte.', hilfreich: ['grundregeln', 'rechnen'] },
    { id: 'klausur', title: 'Probeklausur Bemassung (30 P)', ziel: 'Du findest Fehler und fehlende Masse, wählst die Bemassungsart und rechnest Abstände, Schrägen und Lochreihen.', hilfreich: ['grundregeln', 'arten', 'rechnen', 'pruefen'] },
  ],
  erkl: ERKL['bemassung'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_MW, ...KLAUSUR, ...ABWECHSLUNG],
};
