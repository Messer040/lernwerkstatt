import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

export const bemassung: Kapitel = {
  id: 'bemassung',
  title: 'Bemassung',
  kurz: 'Grundregeln, Formsymbole, Bemassungsarten, Teilungen, Konturpunkte, Blech',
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
    { name: 'Reihe summiert', f: 'T<sub>ges</sub> = n · T', g: 'n Masse in Reihe mit je ±T ergeben im ungünstigsten Fall ±n · T' },
  ],
  karten: [
    { id: 'grundregeln', title: 'Grundregeln und Symbole', ziel: 'Du liest Masszahlen, Formsymbole, Fasen, Senkungen und Kantenangaben richtig.' },
    { id: 'arten', title: 'Bemassungsarten', ziel: 'Du erkennst Reihen-, Parallel-, steigende und Koordinatenbemassung und wählst die passende.', hilfreich: ['grundregeln'] },
    { id: 'rechnen', title: 'Masse ausrechnen', ziel: 'Du rechnest Teilungen, Lochkreise, Abstände aus Koordinaten, Konturpunkte an Fasen und Radien und gestreckte Längen.', hilfreich: ['arten'] },
    { id: 'pruefen', title: 'Fehler finden', ziel: 'Du findest falsch eingetragene Masse und falsche Zuschnitte.', hilfreich: ['grundregeln', 'rechnen'] },
  ],
  erkl: ERKL['bemassung'],
  aufgaben: AUFGABEN,
};
