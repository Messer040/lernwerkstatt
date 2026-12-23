// Kapitel «Werkstückelemente» (P50, 11.12.2026): Werkstückkanten, Zentrierbohrungen, Freistiche, Rändel, Butzen, Neigung.
// Nach Normen-Auszug S. 221–232 und Tabellenbuch S. 89–93. Zeichenbausteine für alle Kapitel: core/draw/werkstueck.ts.
// Gewindefreistiche DIN 76: Kapitel zeichnung/gewinde. Kegel: Maschinentechnik › Kegel.
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import { butzenBild, fsDetailBild, kanteBild, neigungBild, raendelBild, sammelBild, zbAngabeBild, zbSchnittBild, zustandBild } from './bilder';
import { FS_TAB, ZB_6411 } from './tabellen';

export const werkstueckelemente: Kapitel = {
  id: 'werkstueckelemente',
  title: 'Werkstückelemente',
  kurz: 'Werkstückkanten (Grat, Übergang, Abtragung), Zentrierbohrungen, Freistiche, Rändel, Butzen, Neigung: Bezeichnung lesen und eintragen',
  formeln: [
    { name: 'Kantenzustand (ISO 13715)', f: '+ Grat / Übergang · − Abtragung · ± beides', g: 'Mass = Grösstmass. Feld a₁: Richtung beliebig, a₂ waagrecht, a₃ senkrecht. Scharfkantig: höchstens ±0,05 mm' },
    { name: 'Zentrierbohrung', f: 'ISO 6411-A4/8,5', g: 'Schreibweise nach Normen-Auszug (ISO 6411, gilt). Form A ohne, B mit Schutzsenkung, R Radiusform; d₁/d₂ aus NA Tab. 224/1. TB (DIN 332-1) kennt zusätzlich Form C: nur zum Erkennen' },
    { name: 'Rohteil bei «darf nicht verbleiben»', f: 'L_Roh = L + 2 · a', g: 'a₁ (Form A, R) oder a₂ (Form B), NA Tab. 224/1' },
    { name: 'Freistich', f: 'Freistich ISO 18388-E 0,8 × 0,3', g: 'Form – r × t₁. E: Zylinderfläche bearbeitet, F: Plan- und Zylinderfläche. Reihe 1 bevorzugen. TB: noch DIN 509 (frühere Norm)' },
    { name: 'Grund-Ø Freistich', f: 'Welle d₁ − 2 · t₁ · Bohrung d₁ + 2 · t₁', g: 't₁ +0,1/0, r ±0,1, f +0,2/0' },
    { name: 'Rändel (NA, ISO 13444, gilt)', f: 'Typ A: d = d₁ − 0,5 · p · Typ B: d = d₁ − 0,67 · p', g: 'd₁ = Aussen-Ø fertig (wird bemasst), d = Ausgangs-Ø, p = Teilung. Fase c = p bei b ≥ 6 mm' },
    { name: 'Rändel (TB, DIN 82, nur zum Erkennen)', f: 'd₂ = d₁ − 0,5 · t (RAA, RBR, RBL) · − 0,67 · t (erhöht) · − 0,33 · t (vertieft)', g: 'DIN 82-RGE 0,8: Links-Rechtsrändel, Spitzen erhöht, t = 0,8 mm' },
    { name: 'Butzen (TB, DIN 6785)', f: '▷ ⌀d₂ × l', g: 'd₂ max und l max nach Grösstdurchmesser, z. B. über 3 bis 5 mm: ⌀0,5 × 0,3' },
    { name: 'Neigung (ISO 2538)', f: 'S = (H − h) : L = tan β', g: 'In %: S · 100. 1 : 20 = 5 % = 2° 51\' 45"' },
    { name: 'Kegel und Neigung', f: 'C = (D − d) : L · S = C : 2', g: 'Kegel 1 : 10 → eine Mantellinie 1 : 20' },
  ],
  karten: [
    { id: 'kanten', title: 'Werkstückkanten', ziel: 'Du liest das Kantensymbol (+, −, ±, Felder a₁–a₃), erkennst Grat, Übergang und Abtragung und trägst Sammelangaben ein.' },
    { id: 'zentrier', title: 'Zentrierbohrungen', ziel: 'Du liest ISO 6411-A4/8,5, wählst d₁ und d₂ zum Wellen-Ø und deutest «muss / darf / darf nicht verbleiben».' },
    { id: 'freistich', title: 'Freistiche', ziel: 'Du liest ISO 18388-E 0,8 × 0,3, unterscheidest Form E und F und wählst den Freistich aus der Tabelle.' },
    { id: 'raendel', title: 'Rändel und Butzen', ziel: 'Du liest Rändelangaben nach ISO 13444 und DIN 82, rechnest den Ausgangs-Ø und liest Butzenmasse.' },
    { id: 'neigung', title: 'Neigung', ziel: 'Du rechnest die Neigung S = (H − h) : L als Verhältnis, in % und als Winkel und unterscheidest sie vom Kegel.' },
    { id: 'kombi', title: 'Bezeichnung lesen und eintragen', ziel: 'Du erkennst die Elemente an einer Welle und wählst die richtige Zeichnungsangabe.', hilfreich: ['kanten', 'zentrier', 'freistich', 'raendel'] },
  ],
  begriffe: [
    { wort: 'Grat', erkl: 'Werkstoff, der an einer Aussenkante über die ideale Form hinaussteht. Symbolelement +.', frage: 'Wie heisst der Werkstoff, der an einer Aussenkante über die ideale Form hinaussteht?', merk: 'Aussen: + = Grat zugelassen.', bild: () => zustandBild('aussen', 'grat') },
    { wort: 'Übergang', erkl: 'Werkstoff, der in einer Innenkante stehen bleibt (wie eine kleine Rundung). Symbolelement +.', frage: 'Wie heisst der Werkstoff, der in einer Innenkante über die ideale Form hinaussteht?', falle: 'Innen heisst es nicht Grat.', bild: () => zustandBild('innen', 'uebergang') },
    { wort: 'Abtragung', erkl: 'Werkstoff fehlt an der Kante gegenüber der idealen Form (aussen oder innen). Symbolelement −.', frage: 'Wie heisst es, wenn an einer Kante Werkstoff gegenüber der idealen Form fehlt?', bild: () => zustandBild('aussen', 'abtrag') },
    { wort: 'scharfkantig', erkl: 'Kante weicht höchstens ±0,05 mm von der idealen Form ab. Die Werte werden angegeben.', frage: 'Wie heisst eine Kante, die höchstens ±0,05 mm von der idealen Form abweicht?' },
    { wort: 'Sammelangabe', erkl: 'Kantenangabe einmal beim Schriftfeld. Gilt für alle Kanten ohne eigene Angabe. Mit Bildzeichen nur für Aussen- oder Innenkanten.', frage: 'Wie heisst die Kantenangabe beim Schriftfeld, die für alle Kanten ohne eigene Angabe gilt?', bild: () => sammelBild('aussen', '−0,3') },
    { wort: 'Kantensymbol', erkl: 'Grundsymbol mit senkrechtem und waagrechtem Schenkel auf einer Bezugslinie. Felder a₁ (Richtung beliebig), a₂ (waagrecht), a₃ (senkrecht).', frage: 'Welches Symbol mit zwei Schenkeln legt den Zustand einer Werkstückkante fest?', bild: () => kanteBild('aussen', { a1: '−0,3' }) },
    { wort: 'Zentrierbohrung', erkl: 'Kegelige Bohrung 60° in der Stirnfläche. Die Drehmaschinenspitze greift dort. Bezeichnung z. B. ISO 6411-A4/8,5.', frage: 'Wie heisst die 60°-Bohrung in der Stirnfläche, in die die Spitze der Drehmaschine greift?', bild: () => zbSchnittBild('A', ZB_6411[5], { zeigeForm: true }) },
    { wort: 'Schutzsenkung', erkl: 'Zusätzliche Senkung 120° vor der Zentrierbohrung (Form B). Schützt den 60°-Kegel vor Beschädigung.', frage: 'Wie heisst die 120°-Senkung vor einer Zentrierbohrung Form B?', bild: () => zbSchnittBild('B', ZB_6411[5], { zeigeForm: true }) },
    { wort: 'Abstechmass', erkl: 'Zugabe a₁ oder a₂ am Rohteil, wenn die Zentrierbohrung am fertigen Teil nicht verbleiben darf.', frage: 'Wie heisst die Zugabe am Rohteil, wenn die Zentrierbohrung abgestochen wird?', bild: () => zbAngabeBild('darfNicht', 'ISO 6411-A4/8,5') },
    { wort: 'Freistich', erkl: 'Einstich am Absatz einer Welle oder Bohrung. Gibt der Schleifscheibe Auslauf und vermindert die Kerbwirkung. ISO 18388 (früher DIN 509), Form E und F.', frage: 'Wie heisst der Einstich am Absatz, damit die Schleifscheibe bis an den Bund schleifen kann?', bild: () => fsDetailBild('E', FS_TAB[4], { zeigeForm: true }) },
    { wort: 'Rändel', erkl: 'Geriffelte Griff-Fläche. Typ A achsparallel, Typ B gekreuzt. Bezeichnung nach Normen-Auszug: ISO 13444-A p0,8 (gilt). Das TB schreibt DIN 82-RGE 0,8.', frage: 'Wie heisst die geriffelte Griff-Fläche an einem Drehteil?', bild: () => raendelBild('B', { bez: 'ISO 13444-B p0,8' }) },
    { wort: 'Teilung', erkl: 'Abstand von Riefe zu Riefe beim Rändel. NA: p, TB: t.', frage: 'Wie heisst der Abstand von Riefe zu Riefe beim Rändel?' },
    { wort: 'Butzen', erkl: 'Kleiner Zapfen, der beim Abstechen in der Mitte stehen bleibt. Eintrag ▷ ⌀d₂ × l (TB S. 89).', frage: 'Wie heisst der kleine Rest, der beim Abstechen in der Mitte der Stirnfläche stehen bleibt?', bild: () => butzenBild('', { gezeichnet: true }) },
    { wort: 'Neigung', erkl: 'Verhältnis der Höhendifferenz zur Länge: S = (H − h) : L = tan β. Symbol: liegendes Dreieck.', frage: 'Wie heisst das Verhältnis (H − h) : L an einem Keil?', bild: () => neigungBild({ H: 'H', h: 'h', L: 'L', angabe: '1:20' }) },
  ],
  erkl: {
    lesen: ['Breite Linie: sichtbare Kante. Schmale Linie: Hinweis-, Mass- und Bezugslinien.', 'Schraffur: geschnittenes Material.', 'Gestrichelt (grau) bei Kantenzuständen: ideale Form.', 'Blau: Masse und gesuchte Grössen.'],
    alltag: 'Wie Etiketten an einem Paket: Ein kurzes Zeichen sagt dem Dreher, was an dieser Stelle zu tun ist, ohne dass alles ausgezeichnet werden muss.',
    falle: 'Grat und Übergang verwechseln (aussen/innen). Bei Zentrierbohrung und Freistich die Werte verwechseln (d₁/d₂, r/t₁). Den Ausgangs-Ø beim Rändel grösser statt kleiner rechnen.',
    test: 'Kante: + Grat/Übergang, − Abtragung, Mass = Grösstmass. Zentrierbohrung: Form – d₁/d₂, < muss, Hinweislinie darf, < mit Strich darf nicht. Freistich: Form – r × t₁. Rändel: d = d₁ − 0,5 p (A) oder 0,67 p (B). Neigung S = (H − h) : L.',
  },
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
