// Kapitel «Normbezeichnungen: Schrauben, Muttern, Scheiben, Stifte, Niete» (P34, 11.12.2026).
// Nach Tabellenbuch S. 218–249 und Normen-Auszug S. 244–276. Rechnen mit Schraubenkräften: Kapitel maschinen/schrauben.
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import { KLAUSUR } from './klausur';
import { kopfStempel, senkungZyl, stifte } from './bilder';

export const normbezeichnungen: Kapitel = {
  id: 'normbezeichnungen',
  title: 'Normbezeichnungen: Schrauben, Muttern, Stifte',
  kurz: 'Bezeichnung lesen und schreiben, Festigkeitsklassen, Köpfe, Antriebe, Durchgangslöcher, Senkungen, Spannstifte, Blindniete',
  formeln: [
    { name: 'Bezeichnung Schraube (NA)', f: 'Sechskantschraube ISO 4017-M12×80-8.8', g: 'Benennung Norm-Nenndaten M d×l-Festigkeitsklasse, ohne Leerzeichen, mit ×. Kurz: 6kt-Schr ISO 4017-M12×80-8.8. TB schreibt: ISO 4017 – M12 x 80 – 8.8' },
    { name: 'Festigkeitsklasse a.b', f: 'R_m = a · 100 N/mm² · R_e = a · b · 10 N/mm²', g: '8.8: R_m = 800, R_e = 640 N/mm²; 10.9: 1000 und 900 N/mm²' },
    { name: 'Rostfrei A2-70', f: 'R_m = 70 · 10 N/mm² = 700 N/mm²', g: 'A2 rostbeständig, A4 rost- und säurebeständig; R_e aus Tabelle (A2-70: 450 N/mm²)' },
    { name: 'Mutter zur Schraube', f: 'Schraube 8.8 → Mutter 8 · 10.9 → 10', g: 'Prüfspannung = Kennzahl · 100 N/mm²; 04 = niedrige Mutter' },
    { name: 'Scheibe', f: 'Scheibe ISO 7089-12-200 HV', g: 'Nenngrösse = Gewinde-Nenn-Ø; 200 HV bis 8.8, 300 HV bis 10.9' },
    { name: 'ISO-Nummer', f: 'ISO-Nr. = DIN-EN-Nr. − 20000', g: 'DIN EN 24017 = ISO 4017' },
    { name: 'Durchgangsloch', f: 'fein H12 · mittel H13 · grob H14', g: 'M8: 8,4 / 9 / 10 mm, M10: 10,5 / 11 / 12 mm' },
    { name: 'Senktiefe', f: 't = k_max + h_max + Z', g: 'Z: über 1,4 bis 6 mm 0,4; über 6 bis 20 mm 0,6 (TB S. 237)' },
    { name: 'Kegelstift', f: 'D = d + l : 50', g: 'd = kleiner Ø, Kegel 1 : 50' },
    { name: 'Blindniet', f: 'x = s₁ + s₂ · Blindniet ISO 15973-3,2×12,5-AlA/St', g: 'L aus Klemmbereich (NA Tab. 275/2); h ≈ L − x − 1' },
  ],
  karten: [
    { id: 'lesen', title: 'Bezeichnung lesen und schreiben', ziel: 'Du liest und schreibst Schraubenbezeichnungen, wählst die Nennlänge und kennst die ISO-Nummern.' },
    { id: 'festigkeit', title: 'Festigkeitsklassen', ziel: 'Du rechnest R_m und R_e aus 8.8 oder 10.9, liest A2-70 und wählst Mutter und Scheibe passend.' },
    { id: 'kopf', title: 'Kopfformen und Antriebe', ziel: 'Du erkennst Antriebe, wählst Werkzeug und Kopfform und liest die Kopfmasse.' },
    { id: 'loecher', title: 'Durchgangslöcher und Senkungen', ziel: 'Du liest Durchgangslöcher und Senkungen aus dem Tabellenbuch und rechnest die Senktiefe.', hilfreich: ['kopf'] },
    { id: 'mutter', title: 'Muttern und Scheiben', ziel: 'Du liest Mutter- und Scheibenbezeichnungen und wählst die passende Mutter.', hilfreich: ['festigkeit'] },
    { id: 'stifte', title: 'Stifte und Blindniete', ziel: 'Du erkennst und bezeichnest Stifte, rechnest den Kegelstift und wählst den Blindniet nach der Klemmlänge.' },
    { id: 'klausur', title: 'Probeklausur Normbezeichnungen (30 P)', ziel: 'Du bestimmst Normteile aus Bild und Messwerten, schreibst Bezeichnungen, prüfst eine Stückliste und rechnest mit Tabellenwerten.', hilfreich: ['lesen', 'mutter', 'stifte'] },
  ],
  begriffe: [
    { wort: 'Festigkeitsklasse', erkl: 'Zwei Zahlen mit Punkt, z. B. 8.8. Erste Zahl · 100 = R_m, erste · zweite · 10 = R_e.', frage: 'Wie heisst die Angabe «10.9» auf einem Schraubenkopf?', merk: '8.8 → 800 und 640 N/mm².', bild: () => kopfStempel('10.9') },
    { wort: 'Nennlänge', erkl: 'Länge l in der Bezeichnung (M d×l). Bei Sechskant- und Zylinderschrauben ohne Kopf gemessen. Genormte Stufen: … 30, 35, 40 …', frage: 'Wie heisst die Zahl nach dem «×» in «M10×40»?' },
    { wort: 'Durchgangsloch', erkl: 'Bohrung, durch die die Schraube ohne Gewinde geht. Reihen fein (H12), mittel (H13), grob (H14).', frage: 'Wie heisst die Bohrung mit Spiel, durch die eine Schraube gesteckt wird?' },
    { wort: 'Senkung', erkl: 'Erweiterung eines Lochs, damit der Schraubenkopf versenkt ist: zylindrisch für Zylinderköpfe, kegelig 90° für Senkköpfe.', frage: 'Wie heisst die Erweiterung einer Bohrung, in der ein Schraubenkopf verschwindet?', bild: () => senkungZyl({ d1: 'd₁', t: 't' }) },
    { wort: 'Innensechsrund', erkl: 'Antrieb mit sechs runden Nasen (Torx, T30 …). Gute Kraftübertragung, wenig Ausrutschen.', frage: 'Welcher Antrieb hat ein Loch mit sechs runden Nasen?' },
    { wort: 'Spannstift', erkl: 'Geschlitzte Hülse aus Federstahl. Wird in eine Bohrung H12 eingepresst und klemmt durch Federkraft.', frage: 'Welcher geschlitzte Stift klemmt durch seine Federkraft in der Bohrung?', bild: () => stifte(['spann']) },
    { wort: 'Klemmlänge', erkl: 'Dicke aller Teile, die eine Schraube oder ein Niet zusammenhält (Summe der Blechdicken).', frage: 'Wie heisst die Gesamtdicke der Bleche, die ein Niet zusammenhält?' },
    { wort: 'Härteklasse', erkl: 'Angabe bei Scheiben, z. B. 200 HV oder 300 HV. 300 HV braucht man für Schrauben 10.9.', frage: 'Wie heisst die Angabe «300 HV» in einer Scheibenbezeichnung?' },
  ],
  erkl: {
    lesen: ['Breite Linie: sichtbare Kante. Schmale Linie: Gewinde-Kern, Mass- und Hilfslinien.', 'Strichlinie: verdeckte Kante (z. B. Innensechskant im Kopf).', 'Schraffur: geschnittenes Bauteil.', 'Blau: Masse und gesuchte Grössen.'],
    alltag: 'Wie eine Postadresse: Name, Strasse, Ort. Bei der Schraube: Benennung, Norm, Grösse, Festigkeit. Fehlt ein Teil, kommt das falsche Teil an.',
    falle: 'Bei der Scheibe den Loch-Ø statt der Gewindegrösse schreiben. R_e mit · 100 statt · 10 rechnen. Die Mutter zu schwach wählen.',
    test: 'Benennung Norm-M d×l-Klasse, z. B. ISO 4017-M12×80-8.8. R_m = a · 100, R_e = a · b · 10. Mutter = erste Zahl. Durchgangsloch mittel H13. Senktiefe t = k + h + Z.',
  },
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG, ...KLAUSUR],
};
