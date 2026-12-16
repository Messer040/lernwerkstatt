import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN, NORMTEILE } from './aufgaben';
import { AUFGABEN_RK } from './rutschkupplung';

export const zusammenstellung: Kapitel = {
  id: 'zusammen',
  title: 'Zusammenstellung lesen',
  kurz: 'Maschinenelemente im Schnitt erkennen, Normteile in der Stückliste benennen',
  formeln: [
    { name: 'Wälzlager', f: 'Kugeln oder Rollen zwischen zwei Ringen', g: 'führt die Welle drehbar und nimmt Kräfte auf. Kegelrollenlager auch für grosse Axialkräfte (Kegelrad)' },
    { name: 'Dichtungsring', f: 'Radial-Wellendichtring mit Dichtlippe', g: 'sitzt im Deckel, hält Öl drin und Schmutz draussen' },
    { name: 'Passfeder', f: 'formschlüssige Welle-Nabe-Verbindung', g: 'überträgt das Drehmoment, liegt längs in der Passfedernut' },
    { name: 'Sicherungsring', f: 'dünner Ring in einer Nut quer zur Welle', g: 'hält Lager oder Rad axial fest' },
    { name: 'Zylinderschraube', f: 'Schraube mit zylindrischem Kopf (Innensechskant)', g: 'befestigt Deckel lösbar' },
    { name: 'Welle: Formelemente', f: 'Absatz · Freistich · Passfedernut · Zentrierbohrung', g: 'Freistich = Werkzeugauslauf, Lager liegt plan an. Zentrierbohrung = Aufnahme für die Spitze' },
    { name: 'Sechskantschraube', f: 'ISO 4017-M10×60-8.8', g: 'M10 = Gewinde, 60 = Länge ohne Kopf, 8.8 = Festigkeitsklasse; abgekürzt 6kt-Schr' },
    { name: 'Sechskantmutter', f: 'ISO 4032-M10-8', g: 'abgekürzt 6kt-Mu; Festigkeitsklasse 8 passt zur Schraube 8.8' },
    { name: 'Sicherungsringe', f: 'DIN 471-25×1,2 (Welle) · DIN 472-50×2 (Bohrung)', g: 'Durchmesser × Dicke s; Sicherungsscheibe DIN 6799-9; abgekürzt Si-Ring, Si-Sch' },
    { name: 'Passfeder / Keil', f: 'DIN 6885-A 5×5×18 · DIN 6886-A 14×9×50', g: 'b × h × L; A = rundstirnig. Keil mit Anzug 1:100. Keine Abkürzung' },
    { name: 'Radial-Wellendichtring', f: 'DIN 3760-A 30×47×7-NBR', g: 'Welle × Aussendurchmesser × Breite, NBR = Werkstoff; abgekürzt RWDR. Symbol: Rechteck mit Diagonalkreuz, Pfeil = Dichtrichtung' },
    { name: 'O-Ring', f: 'ISO 3601-1-016B-15,60x1,78-N-NBR70', g: 'Innendurchmesser × Schnurstärke; statisch oder dynamisch; Kunststoff-Schraffur; keine Abkürzung' },
    { name: 'Hauptfunktionen (TopDesign S. 177)', f: 'Energie bereitstellen · Energie übertragen · stützen und tragen · Teile verbinden · Sicherheit · Umweltschutz', g: 'Zeichnungslesen: jedes Teil einer Hauptfunktion zuordnen, dann den Kraftfluss verfolgen' },
    { name: 'Schnittregel', f: 'volle Teile längs nicht schneiden', g: 'Wellen, Bolzen, Schrauben, Stifte, Passfedern, Kugeln, Rollen bleiben ungeschnitten' },
    { name: 'Schraffur', f: 'angrenzende Teile: andere Richtung oder anderer Abstand', g: 'ein Teil hat überall dieselbe Schraffur' },
  ],
  karten: [
    { id: 'teile', title: 'Teile erkennen', ziel: 'Du benennst die Maschinenelemente in der Schnittzeichnung und kennst ihre Aufgabe.' },
    { id: 'welle', title: 'Formelemente der Welle', ziel: 'Du erkennst Absatz, Freistich, Passfedernut und Zentrierbohrung und weisst, wozu sie dienen.' },
    { id: 'stueckliste', title: 'Normteile in der Stückliste', ziel: 'Du liest Normbezeichnungen von Schraube, Mutter, Sicherungsring, Passfeder, Keil, Wellendichtring und O-Ring und kennst die Abkürzungen.', hilfreich: ['teile'] },
    { id: 'schnitt', title: 'Schnittregeln', ziel: 'Du weisst, was ungeschnitten bleibt und wie angrenzende Teile schraffiert werden.', hilfreich: ['teile'] },
  ],
  erkl: ERKL['zusammen'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_RK, ...NORMTEILE],
};
