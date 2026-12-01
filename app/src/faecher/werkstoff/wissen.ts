// Wissensspeicher Werkstofftechnik. Eigene Worte, nie Buchtext wörtlich.
// Quelle: Buchseiten Wärmebehandlung (Wiederholungsfragen und Antworten), 01.12.2026.
// Originale im privaten Repo: unterlagen/bilder/2026-12-01-waermebehandlung/.
import type { Wissen } from '../../core/types';

const D = '2026-12-01';
const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema, art, titel, text, quelle: `Buch Wärmebehandlung, ${quelle}, 01.12.2026`, datum: D, ...extra,
});

const GL = 'Glühen';
const HA = 'Härten';
const VE = 'Vergüten';
const OB = 'Oberflächenhärten';

export const WISSEN: Wissen[] = [
  // ---- Glühen ----
  w('gl-arten', GL, 'begriff', 'Die fünf Glühverfahren', 'Spannungsarmglühen, Rekristallisationsglühen, Weichglühen, Normalglühen und Diffusionsglühen. Sie unterscheiden sich durch Glühtemperatur und Glühdauer. Beim Glühen kühlt man langsam ab.', 'Antwort 1', { kapitel: 'haerten', bild: 'fec' }),
  w('gl-temp', GL, 'formel', 'Glühtemperaturen im Fe-C-Diagramm', 'Spannungsarm- und Rekristallisationsglühen tief unter PSK. Weichglühen knapp um PSK (723 °C). Normalglühen 30–50 °C über GSK. Diffusionsglühen ganz oben, über 1050 °C.', 'Antwort 1, Diagramm', { kapitel: 'haerten', formel: '550–650 °C · 680–750 °C · GSK + 30…50 °C · 1050–1250 °C', bild: 'fec' }),
  w('gl-normal', GL, 'merksatz', 'Grobkörniges Gefüge beseitigen', 'Man glüht über der Linie GSK mehrere Stunden und kühlt langsam ab. Aus groben Körnern wird ein feines, gleichmässiges Gefüge. Das ist Normalglühen, Fachwort «Rückfeinen».', 'Antwort 2', { kapitel: 'haerten', bild: 'gefuege' }),
  w('gl-zweck', GL, 'begriff', 'Wozu welches Glühen?', 'Spannungsarm: Eigenspannungen abbauen. Rekristallisation: kaltverformtes Gefüge wieder verformbar machen. Weich: gut spanbar, Zementit kugelig. Normal: feines Korn. Diffusion: Seigerungen ausgleichen.', 'eigene Zusammenfassung', { kapitel: 'haerten' }),
  w('gl-linien', GL, 'begriff', 'Linien GSK und PSK', 'GSK: über dieser Linie ist der Stahl ganz Austenit (G bei 911 °C, S bei 0,8 % C und 723 °C, K rechts). PSK: waagrechte Linie bei 723 °C. Darunter: Ferrit + Perlit (unter 0,8 % C), Perlit (0,8 %), Perlit + Zementit (über 0,8 %).', 'Diagramm Antwort 1', { bild: 'fec' }),

  // ---- Härten ----
  w('ha-ablauf', HA, 'merksatz', 'Arbeitsgänge beim Härten', 'Erwärmen, Halten auf Härtetemperatur, Abschrecken, Anlassen.', 'Antwort 3', { kapitel: 'haerten', bild: 'verlauf' }),
  w('ha-temp', HA, 'formel', 'Härtetemperatur unlegierter Stähle', 'Rund 40 °C über der Linie GSK. Unter 0,8 % C zählt die schräge Linie GS, ab 0,8 % C die Linie SK (723 °C). Legierte Stähle haben höhere Härtetemperaturen. Diese gibt der Stahlhersteller an.', 'Antwort 6', { kapitel: 'haerten', formel: 'ϑ_H ≈ ϑ_GSK + 40 °C', bild: 'fec' }),
  w('ha-martensit', HA, 'begriff', 'Martensit', 'Entsteht beim Abschrecken von der Härtetemperatur. Feinnadelig und sehr hart. Je mehr Martensit, desto härter der Stahl.', 'Antwort 4', { kapitel: 'haerten' }),
  w('ha-mittel', HA, 'merksatz', 'Abschreckmittel', 'Wasser, Öle, Wasser-Öl- und Wasser-Polymer-Emulsionen, Warmbäder (Salzschmelzen) und bewegte Luft. Wasser schreckt am stärksten ab, Luft am mildesten.', 'Antwort 5', { kapitel: 'haerten', formel: 'Wasser > Emulsion > Öl > Warmbad > Luft' }),
  w('ha-anlassen', HA, 'merksatz', 'Anlassen nach dem Härten', 'Nach dem Abschrecken ist der Stahl hart, aber spröde. Anlassen bei ca. 100–300 °C baut Spannungen ab und macht zäher. Die Härte sinkt etwas.', 'Antwort 3, Diagramm Antwort 6', { kapitel: 'haerten' }),
  w('ha-verzug', HA, 'merksatz', 'Härteverzug in zwei Phasen', 'Ursache: schroffes Abkühlen beim Abschrecken. Phase 1: Der Rand kühlt ab und will schrumpfen, der heisse Kern behindert ihn. Spannungen im Rand. Phase 2: Der Kern kühlt ab und will schrumpfen, der starre Rand behindert ihn. Folge: Verzug oder Härterisse.', 'Antwort 7', { kapitel: 'haerten', bild: 'verzug' }),

  // ---- Vergüten ----
  w('ve-ziel', VE, 'merksatz', 'Ziel des Vergütens', 'Hohe Festigkeit und hohe Streckgrenze, dazu genug Zähigkeit.', 'Vergüten, Antwort 1', { kapitel: 'vergueten' }),
  w('ve-ablauf', VE, 'merksatz', 'Vergüten = Härten + Anlassen', 'Wie beim Härten: erwärmen, halten, abschrecken. Dann anlassen bei viel höherer Temperatur als nach dem Härten (ca. 450–700 °C).', 'Vergüten, Antwort 2', { kapitel: 'vergueten', bild: 'verlauf' }),
  w('ve-schaubild', VE, 'bild', 'Vergütungsschaubild lesen', 'Zeigt Zugfestigkeit R_m, Streckgrenze R_e und Bruchdehnung A über der Anlasstemperatur. Höher anlassen: R_m und R_e sinken, A steigt. Buchbeispiel: 34Cr4 bei 550 °C angelassen hat R_e ≈ 620 N/mm².', 'Vergüten, Antworten 3 und 4', { kapitel: 'vergueten', bild: 'schaubild' }),
  w('ve-tabelle', VE, 'bild', 'Härtebedingungen aus der Tabelle', 'Im Tabellenbuch stehen pro Stahl Härtetemperatur, Abkühlmittel und die Härte nach dem Anlassen bei 100, 200, 300 °C. Man wählt die höchste Anlasstemperatur, die die geforderte Härte noch erreicht. Buchbeispiel Hammer C80U, mindestens 60 HRC: 780–820 °C, Wasser, anlassen auf 200 °C.', 'Vergüten, Antwort 11', { kapitel: 'vergueten', bild: 'tabelle' }),

  // ---- Oberflächenhärten ----
  w('ob-rand', OB, 'merksatz', 'Randschichthärten', 'Eine dünne Aussenschicht wird rasch stark erwärmt und sofort abgeschreckt. Tiefere Bereiche bleiben ungehärtet. Wärmequellen: Flamme, Induktion oder Tauchen ins Warmbad.', 'Vergüten, Antwort 5', { kapitel: 'vergueten', bild: 'flamm' }),
  w('ob-einsatz', OB, 'merksatz', 'Einsatzhärten', 'Einsatzstähle haben nur 0,1–0,2 % C und sind kaum härtbar. Beim Aufkohlen diffundiert Kohlenstoff in die Randzone. Danach härten: harte Randzone, zäher Kern.', 'Vergüten, Antwort 6', { kapitel: 'vergueten' }),
  w('ob-aufkohlen', OB, 'begriff', 'Aufkohlungsverfahren', 'Fest: Pulveraufkohlen in einer Koks-Kohle-Packung im Glühofen. Flüssig: Salzbadaufkohlen. Gasförmig: Gasaufkohlen im Ofen.', 'Vergüten, Antwort 7', { kapitel: 'vergueten' }),
  w('ob-einsatzarten', OB, 'begriff', 'Einsatz-Härteverfahren', 'Direkthärten: aus der Aufkohlungswärme abschrecken. Einfachhärten: abkühlen, wieder erwärmen, abschrecken. Härten nach isothermischer Umwandlung: im Warmbad (Salzbad) halten, dann härten. Danach immer anlassen.', 'Vergüten, Antwort 8', { kapitel: 'vergueten', bild: 'verlauf' }),
  w('ob-nitrieren', OB, 'merksatz', 'Nitrieren', 'Die Randzone wird mit Stickstoff angereichert. Er bildet sehr harte Nitride. Die Schicht ist verschleissfest, gleitet gut und bleibt bis ca. 500 °C hart. Nachteil: schlechte Verbindung zum Grundwerkstoff, bei hoher Flächenpressung kann sie abplatzen.', 'Vergüten, Antworten 9 und 10', { kapitel: 'vergueten' }),
];
