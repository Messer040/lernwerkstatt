// Kapitel «Gestaltungstechnik» (13.12.2026). Prüfungsblock «Gestaltungstechnik» der Teilprüfung:
// mit Form- und Maschinenelementen nach Funktionsvorgaben und Fertigungsrichtlinien gestalten.
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';
import { MOTIVE } from './bilder';
import { KLAUSUR } from './klausur';

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const BEGRIFFE_GT: Begriff[] = [
  q('Wie heissen die drei Grundregeln der Gestaltung?', 'einfach, eindeutig, sicher',
    'Einfach: wenige Teile, leicht herstellbar. Eindeutig: klare Funktion und klarer Kraftfluss. Sicher: hält und schützt.', { bild: () => B.grundregeln() }),
  q('Wie heisst ein Schwindungshohlraum in einer dicken Stelle eines Gussteils?', 'Lunker',
    'Entsteht, wenn beim Erstarren kein flüssiges Metall mehr nachfliessen kann. Gegenmittel: gleiche Wanddicken.', { bild: () => B.einzeln(MOTIVE.wanddicke, false, true), merk: 'Dicke Stelle = Lunkergefahr.' }),
  q('Wie heisst die Neigung an Gussmodellen, damit man sie aus dem Sand heben kann?', 'Formschräge',
    'Grösse T im Tabellenbuch S. 175, je nach Höhe H und Formverfahren.', { bild: () => B.einzeln(MOTIVE.formschraege, true) }),
  q('Wie heisst der kleinste Radius, mit dem man ein Blech ohne Risse biegen darf?', 'Mindestbiegeradius',
    'Hängt von Werkstoff und Blechdicke ab. Bleche möglichst quer zur Walzrichtung biegen.', { bild: () => B.einzeln(MOTIVE.biegeradius, true) }),
  q('Wie heisst die genormte Rille am Wellenabsatz, in die Drehmeissel oder Schleifscheibe auslaufen?', 'Freistich',
    'ISO 18388: Form E (nur Zylinder weiterbearbeitet) oder Form F (Zylinder und Planfläche).', { bild: () => B.freistichForm('E', false), falle: 'Mehrere Freistiche an einer Welle möglichst gleich gross.' }),
  q('Wie heisst die Erhöhung der Spannung an Absätzen, Nuten und Bohrungen?', 'Kerbwirkung',
    'Die Kraftlinien drängen sich an der Kerbe zusammen. Mass dafür: Kerbwirkungszahl β_k (Tabellenbuch S. 49).', { bild: () => B.einzeln(MOTIVE.absatzRadius, false, true), merk: 'Radius statt scharfe Ecke.' }),
  q('Wie heisst die Festigkeit eines Bauteils unter Berücksichtigung von Form, Oberfläche und Grösse?', 'Gestaltwechselfestigkeit',
    'σ_GW = σ_W · b₁ · b₂ : β_k (Tabellenbuch S. 49).'),
  q('Wie heisst die gezielte Kerbe vor einem Wellenabsatz, die die Spannungsspitze senkt?', 'Entlastungskerbe',
    'Sie lenkt die Kraftlinien früher und sanfter um (Fachkunde S. 544).', { bild: () => B.einzeln(MOTIVE.entlastungskerbe, true, true) }),
  q('Wie heisst der Weg, den eine Kraft durch ein Bauteil nimmt?', 'Kraftfluss',
    'Kurz und direkt führen, ohne scharfe Umlenkungen. Dreiecke (Rippen) statt lange Biegebalken.', { bild: () => B.einzeln(MOTIVE.rippe, true, true) }),
  q('Wie heisst es, wenn ein Teil an zwei Stellen gleichzeitig genau passen muss?', 'Doppelpassung',
    'Überbestimmung, z. B. drei Passstifte statt zwei. Teuer und verspannt die Teile. Gegen die Regel «eindeutig».', { bild: () => B.einzeln(MOTIVE.passstifte, false, true) }),
  q('Wie heisst die Schräge am Wellenende, damit der Radial-Wellendichtring nicht beschädigt wird?', 'Einführschräge',
    'Tabellenbuch S. 280: 15° bis 30° am Wellenende, Kanten gerundet.', { bild: () => B.einzeln(MOTIVE.rwdr, true) }),
  q('Wie heisst der Ausschnitt an einer Rippe, damit sich Schweissnähte nicht kreuzen?', 'Freischnitt',
    'Die Ecke der Rippe wird abgeschnitten. Die Halsnaht läuft durch, keine Nahtanhäufung.', { bild: () => B.einzeln(MOTIVE.nahtKreuzung, true, true) }),
  q('Wie heisst die Länge zwischen Schraubenkopf und erstem tragenden Gewindegang?', 'Klemmlänge',
    'Normen-Auszug S. 248: L_k ≥ 5d mit Hülse und zurückversetztem Gewindeloch ist am losdrehsichersten (Fall IV).', { bild: () => B.einzeln(MOTIVE.klemmlaenge, true) }),
];

export const gestaltungstechnik: Kapitel = {
  id: 'gestaltungstechnik',
  title: 'Gestaltungstechnik',
  kurz: 'Fertigungsgerecht gestalten (guss-, umform-, dreh-, fräs-, bohr-, schweiss-, montage- und prüfgerecht), Kerbwirkung und Kraftfluss, Freistich, Zentrierbohrung, Gewindeauslauf, Lagersitz, Dichtring, Klemmlänge, Grundregeln einfach – eindeutig – sicher, gut und schlecht vergleichen',
  formeln: [
    { name: 'Grundregeln', f: eq('einfach · eindeutig · sicher'), g: 'Anforderungen an Zeichnungen (Normen-Auszug S. 468): funktionsgerecht (wichtigste), fertigungsgerecht, prüfgerecht' },
    { name: 'Gussgerecht', f: eq('gleiche Wanddicken · Rundungen · Formschräge T'), g: 'Werkstoffanhäufungen vermeiden (Lunker), Rippen versetzen, Formschräge T nach Tabellenbuch S. 175' },
    { name: 'Spanungsgerecht', f: eq('Werkzeugauslauf · Freistich · Ansatzfläche ⊥ Bohrer'), g: 'Freistich ISO 18388 E/F, Gewindeauslauf, Zentrierbohrung, Taschenradius ≥ Fräserradius, gleiche Freistiche' },
    { name: 'Gestaltwechselfestigkeit', f: eq('σ_GW = σ_W · b_1 · b_2 : β_k'), g: 'σ_W Wechselfestigkeit, b₁ Oberflächenbeiwert, b₂ Grössenbeiwert, β_k Kerbwirkungszahl (Tabellenbuch S. 49)' },
    { name: 'Zulässige Spannung', f: eq('σ_zul = σ_GW : ν_D'), g: 'ν_D Sicherheit gegen Dauerbruch (Tabellenbuch S. 48/50)' },
    { name: 'Klemmlänge', f: eq('L_k ≥ 5 · d'), g: 'Fall IV, am losdrehsichersten (Normen-Auszug S. 248). Fall I: L_k < 2d' },
    { name: 'Formschräge als Winkel', f: eq('tan α = T : H'), g: 'T Formschräge in mm, H Höhe der Aushebefläche in mm' },
  ],
  karten: [
    { id: 'regeln', title: 'Grundregeln: einfach, eindeutig, sicher', ziel: 'Du ordnest Massnahmen den drei Grundregeln zu und kennst die Anforderungen funktions-, fertigungs- und prüfgerecht.' },
    { id: 'guss', title: 'Gussgerecht gestalten', ziel: 'Du erkennst Werkstoffanhäufungen, scharfe Ecken und fehlende Formschrägen und verbesserst Gussteile.', hilfreich: ['regeln'] },
    { id: 'umform', title: 'Umformgerecht gestalten', ziel: 'Du beachtest Mindestbiegeradius, Walzrichtung, Abstand zur Biegelinie und Faserverlauf.', hilfreich: ['regeln'] },
    { id: 'spanend', title: 'Dreh-, fräs- und bohrgerecht', ziel: 'Du setzt Freistiche, Gewindeausläufe, Zentrierbohrungen, Ansatzflächen und passende Radien richtig ein.', hilfreich: ['regeln'] },
    { id: 'kerb', title: 'Kerbwirkung und Kraftfluss', ziel: 'Du senkst Spannungsspitzen mit Radien und Entlastungskerben, setzt Nuten an schwach belastete Stellen und rechnest σ_GW.', hilfreich: ['spanend'] },
    { id: 'elemente', title: 'Maschinenelemente einbauen', ziel: 'Du gestaltest Lagersitz, Dichtringsitz und Schraubenverbindungsstelle nach Tabellenbuch und Normen-Auszug.', hilfreich: ['kerb'] },
    { id: 'fuegen', title: 'Schweiss-, Klebe- und Lötgerecht', ziel: 'Du legst Nähte nicht in Kerben, vermeidest Nahtanhäufungen und Spalte und belastest Kleb- und Lötstellen auf Abscherung.', hilfreich: ['kerb'] },
    { id: 'montage', title: 'Montage- und prüfgerecht', ziel: 'Du gestaltest kurze Passwege, Fasen, Schlüsselraum, verwechslungssichere Teile und messbare Masse.', hilfreich: ['regeln'] },
    { id: 'klausur', title: 'Probeklausur Gestaltungstechnik (30 P)', ziel: 'Du beurteilst Guss-, Dreh-, Blech- und Fügeteile, verbesserst sie und weist eine Achse auf Dauerbruch nach.', hilfreich: ['guss', 'spanend', 'kerb', 'fuegen', 'montage'] },
  ],
  erkl: {
    lesen: [
      'Meist stehen zwei Varianten untereinander: A oben, B unten. Eine ist besser.',
      'Schraffiert = Schnittfläche. Breite Linie = Körperkante. Strichpunkt = Mittellinie oder Teilungsebene.',
      'Im Lösungsbild: <span class="cV">Orange</span> = Schwachstelle, grün = gute Lösung. <span class="cF">Magenta</span> = Kraft, <span class="cL">Blau</span> = Masse und bearbeitete Flächen.',
    ],
    alltag: 'Ein Kuchen mit dickem Rand und dünner Mitte: Der Rand ist noch roh, die Mitte schon verbrannt. Gussteile brauchen darum gleichmässige Wanddicken.',
    falle: 'Nicht «möglichst dünn» oder «möglichst stark» ist gut, sondern passend zum Verfahren: gleich dick, gerundet, mit Auslauf, zugänglich.',
    test: 'Frage immer: Kann man es herstellen? Kann man es montieren und prüfen? Hält es (Kerben, Kraftfluss)? Einfach, eindeutig, sicher.',
  },
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG, ...KLAUSUR],
  begriffe: BEGRIFFE_GT,
};
