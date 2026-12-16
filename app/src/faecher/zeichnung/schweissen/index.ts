import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { AUFGABEN } from './aufgaben';
import { AUFGABEN_MW } from './aufgaben-mw';
import { grundbegriffe, kehlnaht, symbolTafel, tstoss } from './bilder';

// Kapitel «Schweissnähte» nach Tabellenbuch S. 127–130 (Heilige Bibliothek, Buchtreue).
export const schweissen: Kapitel = {
  id: 'schweissen',
  title: 'Schweissnähte',
  kurz: 'Pfeillinie und Bezugslinie, Pfeilseite und Gegenseite, Grundsymbole, Zusatzsymbole, a und z, unterbrochene Nähte, Kleben, Falzen, Druckfügen',
  formeln: [
    { name: 'Lage des Symbols', f: 'Bezugs-Volllinie = «Pfeilseite» · Bezugs-Strichlinie = «Gegenseite»', g: 'symmetrische Naht: Symbol oben und unten, Strichlinie entfällt' },
    { name: 'Pfeillinie', f: 'zeigt auf den Stoss; bei HV, HY, HU auf das Teil mit der Nahtvorbereitung', g: 'Stoss = Lage der Teile zueinander' },
    { name: 'Gabel', f: 'Verfahren · Bewertungsgruppe · Arbeitsposition · Zusatzwerkstoff', g: 'z. B. 111/ISO 5817-C/ISO 6947-PA' },
    { name: 'Kehlnaht', f: 'z = a · √2 · a = z : √2 ≈ 0,7 · z', g: 'a = Nahtdicke (Höhe des Dreiecks), z = Schenkellänge, in mm' },
    { name: 'Unterbrochene Naht', f: 'a ◺ n × l (e)', g: 'n = Anzahl Einzelnähte, l = Einzelnahtlänge, e = Nahtabstand, v = Vormass' },
    { name: 'Länge bis Nahtende', f: 'L = v + n · l + (n − 1) · e', g: 'geschweisst nur n · l' },
    { name: 'Kleben, Falzen, Druckfügen', f: 'Flächennaht = · Schrägnaht // · Falznaht · Druckfügeverbindung', g: 'gleiche Angabe wie Schweissnähte: Pfeillinie, Bezugs-Volllinie, Masse × Masse + Symbol (Buch S. 130)' },
    { name: 'Zusatzsymbole', f: 'ringsum: Kreis am Knick · Baustelle: Fahne · flach, konvex, konkav über dem Symbol', g: 'Gegenlage: offener Halbkreis, Wurzelüberhöhung: gefüllter Halbkreis' },
  ],
  karten: [
    { id: 'begriffe', title: 'Grundbegriffe, Pfeil- und Gegenseite', ziel: 'Du benennst Pfeillinie, Bezugslinie, Gabel und Stoss und weisst, auf welcher Seite die Naht liegt.' },
    { id: 'symbole', title: 'Grundsymbole', ziel: 'Du erkennst die Grundsymbole, die kombinierten Symbole (DV, DHV, DU) und die Symbole für Kleben, Falzen, Druckfügen.', hilfreich: ['begriffe'] },
    { id: 'zusatz', title: 'Zusatzsymbole und Gabel', ziel: 'Du liest ringsum, Baustelle, Nahtoberfläche, Gegenlage und die Angaben in der Gabel.', hilfreich: ['symbole'] },
    { id: 'bemassung', title: 'Bemassung: a, z, unterbrochen', ziel: 'Du rechnest a und z um und liest unterbrochene Nähte n × l (e).', hilfreich: ['begriffe'] },
  ],
  begriffe: [
    { wort: 'Pfeilseite', erkl: 'Die Seite des Stosses, auf die die Pfeillinie hinweist. Symbol auf der Bezugs-Volllinie.', frage: 'Wie heisst die Seite des Stosses, auf die die Pfeillinie hinweist?', bild: () => tstoss({ pfeil: 'links', naht: 'links', seitenNamen: true }) },
    { wort: 'Gegenseite', erkl: 'Die Seite des Stosses, die der Pfeilseite gegenüberliegt. Symbol an der Bezugs-Strichlinie.', frage: 'Wie heisst die Seite des Stosses, die der Pfeilseite gegenüberliegt?' },
    { wort: 'Bezugs-Strichlinie', erkl: 'Gestrichelte Linie parallel zur Bezugs-Volllinie. Ein Symbol daran gilt für die Gegenseite. Entfällt bei symmetrischen Nähten.', frage: 'Welche Linie entfällt bei symmetrischen Nähten?' },
    { wort: 'Gabel', erkl: 'Ende der Bezugslinie. Darin stehen Verfahren, Bewertungsgruppe, Arbeitsposition und Zusatzwerkstoff.', frage: 'Wo stehen am Schweisssymbol das Verfahren und die Bewertungsgruppe?', bild: () => grundbegriffe() },
    { wort: 'Stoss', erkl: 'Lage der zu verbindenden Teile zueinander, z. B. Stumpfstoss oder T-Stoss.', frage: 'Wie heisst die Lage der zu verbindenden Teile zueinander?' },
    { wort: 'Nahtdicke a', erkl: 'Höhe des gleichschenkligen Dreiecks einer Kehlnaht. a ≈ 0,7 · z.', frage: 'Welches Mass einer Kehlnaht ist die Höhe des gleichschenkligen Dreiecks?', bild: () => kehlnaht({ a: 'a', z: 'z' }) },
    { wort: 'Kehlnaht', erkl: 'Naht in der Ecke zweier Teile, Symbol Dreieck.', frage: 'Welche Naht hat ein Dreieck als Symbol?', bild: () => symbolTafel([{ sym: 'kehl' }, { sym: 'V' }, { sym: 'HV' }, { sym: 'I' }]) },
  ],
  erkl: ERKL['schweissen'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_MW],
};
