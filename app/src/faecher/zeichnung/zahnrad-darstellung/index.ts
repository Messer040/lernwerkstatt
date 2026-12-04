import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';

export const zahnradDarstellung: Kapitel = {
  id: 'zahnraeder',
  title: 'Zahnräder darstellen und bemassen',
  kurz: 'Stirnrad, Radpaar, Schrägverzahnung, Kegelrad, Schnecke, Zahnstange, Kette, Zahnriemen; Angaben 1–7, Verzahnungstabelle, Qualität',
  formeln: [
    { name: 'Kopfkreis', f: 'breite Volllinie', g: 'in Ansicht und Schnitt' },
    { name: 'Teilkreis', f: 'schmale Strichpunktlinie', g: 'ragt in der Seitenansicht etwas über den Umriss hinaus' },
    { name: 'Fusskreis', f: 'Ansicht: weglassen · Schnitt: breite Volllinie', g: 'Zähne im Schnitt nicht schraffieren' },
    { name: 'Radpaar im Eingriff', f: 'Teilkreise berühren sich', g: 'im Schnitt: Kopf des einen Rades verdeckt (schmale Strichlinie)' },
    { name: 'Schrägverzahnung', f: 'drei schmale Volllinien', g: 'Achse waagrecht: «/» links steigend, «\\» rechts steigend; aussenliegendes Gegenrad gegensinnig' },
    { name: 'Kette', f: 'schmale Strichpunktlinie', g: 'tangential an die Teilkreise der Kettenräder' },
    { name: 'Geometrische Angaben am Stirnrad', f: '1 d_a mit Abmassen · 2 d_f · 3 b · 4 Bezug · 5 Planlauf · 6 Rundlauf · 7 Oberfläche', g: 'd_f nur, wenn die Angabe der Zahnhöhe fehlt' },
    { name: 'Verzahnungstabelle', f: 'm<sub>n</sub> · z · Bezugsprofil · 8 d 25 · a · Gegenrad', g: 'auf der Zeichnung oder einem besonderen Blatt' },
    { name: '8 d 25', f: 'Qualität (1 … 12) · Zahndickenabmassreihe (a … h) · Zahndickentoleranz (21 … 30)', g: 'Qualität 1 = am genauesten' },
    { name: 'Durchmesser und Achsabstand', f: 'd = m · z · d_a = m · (z + 2) · a = m · (z_1 + z_2) : 2', g: 'aus Kapitel «Zahnräder: Masse berechnen»' },
  ],
  karten: [
    { id: 'stirnrad', title: 'Stirnrad zeichnen', ziel: 'Du zeichnest Kopf-, Teil- und Fusskreis in Ansicht und Schnitt mit der richtigen Linie.' },
    { id: 'paar', title: 'Radpaar und Schrägverzahnung', ziel: 'Du zeichnest zwei Räder im Eingriff und erkennst links und rechts steigend.', hilfreich: ['stirnrad'] },
    { id: 'arten', title: 'Andere Verzahnungen', ziel: 'Du erkennst Kegelrad, Schnecke, Schneckenrad, Zahnstange, Innenrad, Kette und Zahnriemen.', hilfreich: ['stirnrad'] },
    { id: 'bemassen', title: 'Stirnrad bemassen', ziel: 'Du kennst die geometrischen Angaben 1–7 am Stirnrad.', hilfreich: ['stirnrad'] },
    { id: 'angaben', title: 'Verzahnungstabelle und Qualität', ziel: 'Du liest die Tabelle, «8 d 25» und wählst Qualität und Herstellverfahren.', hilfreich: ['bemassen'] },
  ],
  begriffe: [
    { wort: 'Teilkreis', erkl: 'Gedachter Kreis, auf dem die Räder abrollen. Gezeichnet als schmale Strichpunktlinie.', frage: 'Welcher Kreis am Zahnrad wird als schmale Strichpunktlinie gezeichnet?', merk: 'Gedachte Linie = Strichpunkt.' },
    { wort: 'Kopfkreis', erkl: 'Äusserer Kreis über die Zahnköpfe. Breite Volllinie, wird mit Abmassen bemasst (d_a).', frage: 'Welcher Kreis am Zahnrad ist breit gezeichnet und wird mit Abmassen bemasst?' },
    { wort: 'Fusskreis', erkl: 'Kreis am Grund der Zahnlücken. In der Ansicht weggelassen, im Schnitt breit.', frage: 'Welcher Kreis fehlt in der Vorderansicht eines Zahnrades?', falle: 'Nicht als breiten Kreis in die Ansicht zeichnen.' },
    { wort: 'Verzahnungsqualität', erkl: 'Genauigkeit der Verzahnung von 1 (am genauesten) bis 12. Steht vorne in «8 d 25».', frage: 'Wie heisst die Zahl 8 in der Angabe «8 d 25»?' },
    { wort: 'Zahndickenabmassreihe', erkl: 'Buchstabe a … h in «8 d 25». Legt fest, wie viel dünner die Zähne sind (Flankenspiel).', frage: 'Wofür steht der Buchstabe in «8 d 25»?' },
    { wort: 'Schrägverzahnung', erkl: 'Zähne schräg zur Achse. In der Ansicht drei schmale Volllinien; links oder rechts steigend.', frage: 'Welche Verzahnung zeigt man mit drei schmalen Volllinien?' },
  ],
  erkl: ERKL['zahnraeder'],
  aufgaben: AUFGABEN,
};
