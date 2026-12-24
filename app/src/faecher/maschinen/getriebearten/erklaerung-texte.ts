// Kästchen «So liest du das Bild», Alltag, Falle und Test nach Thema. Sonst stünden bei Planeten- oder Schaltgetrieben
// die allgemeinen Kapiteltexte über Kegelrad und Schnecke. Eigene Texte einer Aufgabe gehen vor.
import type { SchrittMap } from '../../../core/erklaerung';
import type { ErklTexte } from '../../../core/types';

const HARMONIC: ErklTexte = {
  lesen: ['Grün: Antrieb mit Wave Generator.', 'Rot: Flexspline und Abtrieb.', 'Blau: Circular Spline, steht fest.'],
  alltag: 'Wie ein Gummiring, den du mit zwei Fingern in einem Becher herumdrückst: Der Ring rollt langsam in die Gegenrichtung.',
  falle: 'Flexspline und Circular Spline verwechseln. Der Flexspline ist dünn und verformt sich, der Circular Spline ist starr.',
  test: 'Drei Teile: Wave Generator, Flexspline, Circular Spline. Grosse Übersetzung in einer Stufe, fast ohne Spiel.',
};
const SCHALTEN: ErklTexte = {
  lesen: ['Blau: Zahnräder von der Seite, z ist die Zähnezahl.', 'Braun: Kupplungen. Offen siehst du einen Spalt.', 'Magenta: Weg der Kraft vom Motor zum Abtrieb.'],
  alltag: 'Am Velo legst du die Kette auf ein anderes Ritzel. Hier schiebst du ein anderes Radpaar in den Eingriff oder schliesst eine Kupplung.',
  falle: 'Alle Zähnezahlen verrechnen. Es zählt nur das Radpaar, über das die Kraft läuft.',
  test: 'Schieberad-Getriebe: Räder axial verschieben. Kupplungs-Getriebe: alle Räder im Eingriff, eine Kupplung schaltet.',
};
const KOMBI: ErklTexte = {
  lesen: ['Unten: Motor und Riemen. Oben: Arbeitsspindel.', 'Braun: Riemen und Kupplungen K1, K2.', 'Hellblau: Rad läuft lose mit. Magenta: Weg der Kraft.'],
  alltag: 'Wie ein Akkubohrer mit Schalter 1 und 2: Stufe 1 langsam und stark, Stufe 2 schnell. Der Drücker regelt dazwischen.',
  falle: 'Eine Übersetzung vergessen. Vom Motor zur Spindel liegen Riemen, eine geschaltete Stufe und z_5/z_6.',
  test: 'n_S = n_M : i_ges, i_ges ist das Produkt aller Übersetzungen auf dem Weg.',
};
const HAUPT: ErklTexte = {
  lesen: ['Orange: Leistung P.', 'Grün: Drehmoment M.', 'Knickstelle: Ab hier bleibt die Leistung gleich.'],
  alltag: 'Beim Velofahren trittst du mit gleicher Leistung entweder langsam und kräftig oder schnell und leicht.',
  falle: 'n in 1/min in die Formel einsetzen. Zuerst durch 60 teilen, P in W.',
  test: 'Vor der Knickstelle bleibt M gleich, danach P. Doppelte Drehzahl heisst dort halbes Drehmoment.',
};
const STUFENLOS: ErklTexte = {
  lesen: ['Blauer Doppelpfeil: Hier wird verstellt.', 'Braun: Riemen oder Reibbelag, dort geht die Kraft über.', 'd: Durchmesser, auf dem Riemen oder Rad läuft.'],
  alltag: 'Wie ein Rädchen auf einem drehenden Plattenteller: Aussen dreht es schnell, nahe der Mitte langsam.',
  falle: 'Die Aussengrösse der Scheibe nehmen. Es zählt der Durchmesser an der Berührstelle.',
  test: 'n_1 · d_1 = n_2 · d_2. Kraftschlüssig, rutscht bei Überlast.',
};
const DARST: ErklTexte = {
  lesen: ['Getriebeplan: Wo sitzt welches Rad?', 'Drehzahlbild: rechts schneller, links langsamer.', 'Kraftflussbild: Eine Stufe ist der Wechsel auf die nächste Welle.'],
  alltag: 'Wie ein Netzplan der Bahn: Er zeigt Linien und Umsteigeorte, nicht die echte Form der Strecke.',
  falle: 'Die Anzahl Drehzahlen addieren. Jede Drehzahl verzweigt sich in der nächsten Stufe, also multiplizieren.',
  test: 'Drei Bilder: Getriebeplan, Drehzahlbild, Kraftflussbild. Linie nach links heisst ins Langsame.',
};
const PLANET: ErklTexte = {
  lesen: ['Mitte: Sonnenrad. Darum: Planetenräder. Aussen: Hohlrad.', 'Der Steg verbindet die Achsen der Planetenräder.', 'Farben: grau ist fest, grün ist angetrieben.'],
  alltag: 'Wie im Sonnensystem: Die Planeten kreisen um die Sonne und drehen sich dabei selbst.',
  falle: 'Immer mit z_H : z_S rechnen. Das gilt nur bei festem Steg. Dreht der Steg mit, kommt 1 dazu.',
  test: 'Hohlrad fest, Sonne treibt: i = 1 + z_H : z_S. Steg fest: i = z_H : z_S, Gegenrichtung. Zwei Teile verbunden: i = 1.',
};
const DIFF: ErklTexte = {
  lesen: ['Links: Antriebswelle mit Kegelrad.', 'Braun: Käfig, er dreht mit dem Tellerrad.', 'Oben und unten: die zwei Abtriebe zu den Rädern.'],
  alltag: 'Zwei Leute laufen nebeneinander um eine Kurve. Wer aussen geht, muss schneller laufen.',
  falle: 'Drehzahl und Drehmoment verwechseln. Gleich verteilt wird das Drehmoment, die Drehzahlen dürfen verschieden sein.',
  test: 'n_2 + n_3 = 2 · n_K. Der Käfig hat immer den Mittelwert der zwei Raddrehzahlen.',
};
const GRUND: ErklTexte = {
  lesen: ['Verfolge den Weg vom Antrieb zum Abtrieb.', 'Vergleiche Bewegung, Drehzahl und Lage der Achsen.'],
  alltag: 'Beim Winkelschleifer dreht der Motor schnell. Das Getriebe lenkt um die Ecke und macht die Scheibe langsamer.',
  falle: 'Pneumatik und Hydraulik verwechseln. Luft ist schnell und braucht keine Rückleitung, Öl ist stark und muss zurück.',
  test: 'Ein Getriebe sitzt zwischen Motor und Arbeitseinheit. Es passt Bewegungsrichtung, Achsrichtung und Achsdistanz an.',
};
const UNGLEICH: ErklTexte = {
  lesen: ['Orange Pfeile: Bewegung von Antrieb und Abtrieb.', 'Der Antrieb dreht gleichmässig. Schau, was der Abtrieb macht.'],
  alltag: 'Der Scheibenwischer geht hin und her, obwohl sein Motor immer gleich herum dreht.',
  falle: 'Endlage und Stillstand verwechseln. Der Kurbeltrieb kehrt nur kurz um, das Malteserkreuz steht länger still.',
  test: 'Ungleichförmig: Malteserkreuz, Kurbeltrieb, Nocken. Gleichförmig: Zahnräder, Riemen, Ketten.',
};
const STUFEN: ErklTexte = {
  lesen: ['Links: Motor. Rechts: langsame Abtriebswelle.', 'Magenta: Weg der Kraft durch die Stufen.'],
  alltag: 'Wie eine Treppe: Statt eines grossen Sprungs machst du mehrere kleine Tritte.',
  falle: 'Die Übersetzungen der Stufen addieren. Stufen hintereinander werden multipliziert.',
  test: 'Stirnräder schaffen etwa i = 6 pro Stufe. i_ges = i_1 · i_2 · i_3.',
};
const ZWISCHENRAD: ErklTexte = {
  lesen: ['Kreise: Zahnräder von vorne.', 'Orange Pfeile: Drehrichtung.'],
  alltag: 'Drei Leute in einer Reihe, jeder dreht den nächsten an: Der erste und der dritte drehen gleich herum.',
  falle: 'Das Zwischenrad in i einrechnen. Es ist einmal getrieben und einmal treibend und kürzt sich weg.',
  test: 'Zwischenrad: i bleibt gleich. Mit einem Zwischenrad dreht der Abtrieb wie der Antrieb.',
};
const PAAR: ErklTexte = {
  lesen: ['Kreise: Zahnräder, z ist die Zähnezahl.', 'Orange: Drehzahl und Drehrichtung.'],
  alltag: 'Am Velo im kleinen Gang: Du trittst schnell und leicht, das Hinterrad dreht langsam und zieht stark.',
  falle: 'Treibend und getrieben vertauschen. i ist getrieben durch treibend.',
  test: 'i = z_2 : z_1, n_2 = n_1 : i, ohne Verluste M_2 = M_1 · i.',
};
const EINTEILUNG: ErklTexte = {
  lesen: ['Pfeile: Bewegung von Antrieb und Abtrieb.', 'Suche die Stelle, an der die Kraft übergeht: Zähne, Riemen oder Reibung.'],
  alltag: 'Uhrwerk: Zähne. Velo: Kette, also Hüllgetriebe. Dynamo am Reifen: Reibung.',
  falle: 'Riemen und Kette trennen. Beide sind Hüllgetriebe, sie umhüllen die Räder.',
  test: 'Drei Gruppen: Zahnradgetriebe, Hüllgetriebe, Reibradgetriebe.',
};
const OHNE_SCHALTUNG: ErklTexte = {
  lesen: ['Strichpunktlinien: Wellenachsen.', 'Suche in jeder Aussage die Zahl oder das Wort, das du prüfen kannst.'],
  alltag: 'Bei einer Gitarre hält die Stimmmechanik von selbst: Die Schnecke dreht das Rad, das Rad aber nicht die Schnecke.',
  falle: 'Die Bereiche der Übersetzung vertauschen. Etwa 6 gilt für Stirnräder, etwa 100 für Schnecken.',
  test: 'Pro Stufe: Stirnrad bis etwa 6, Schnecke bis etwa 100, Harmonic Drive etwa 30 bis 320.',
};
const VORSCHUB: ErklTexte = {
  lesen: ['Gelb: Schnecke. Blau: Schneckenrad und Ritzel.', 'Orange Pfeile: Drehrichtung und Vorschub.'],
  alltag: 'An der Säulenbohrmaschine drehst du am Griff, und die Spindel fährt gerade nach unten.',
  falle: 'Für den Vorschub das grosse Schneckenrad nehmen. Die Zahnstange läuft am kleinen Ritzel, also zählt d_3 = m · z_3.',
  test: 'n_2 = n_1 · z_1 : z_2, v_f = π · d_3 · n_2. z_1 ist die Gangzahl der Schnecke.',
};

const WIRKUNG: ErklTexte = {
  lesen: ['Orange: Leistung, die am Abtrieb ankommt.', 'Magenta: Verlust, er wird zu Wärme.', 'η ist der Anteil, der ankommt.'],
  alltag: 'Reibst du die Hände fest, werden sie warm. Bei der Schnecke gleiten die Flächen aufeinander, darum wird das Öl warm.',
  falle: 'Wirkungsgrade addieren. Stufen hintereinander werden multipliziert, η_ges ist immer kleiner als 1.',
  test: 'P_2 = P_1 · η, M_2 = M_1 · i · η. Der Rest von P_1 ist der Verlust.',
};
const SAEGEZAHN: ErklTexte = {
  lesen: ['Nach rechts: Fahrgeschwindigkeit. Nach oben: Motordrehzahl.', 'Jede schräge Linie ist ein Gang.', 'Gestrichelt: Schalten bei gleicher Geschwindigkeit.'],
  alltag: 'Im Auto hörst du es: Der Motor wird immer höher, dann schaltet der Fahrer, und der Ton fällt.',
  falle: 'Die Spitze des falschen Gangs ablesen. Zuerst die richtige Linie suchen.',
  test: 'Gleiches v: i_a : i_b = n_a : n_b. Höherer Gang heisst kleineres i und weniger Moment am Rad.',
};
const WAHL: ErklTexte = {
  lesen: ['Blau: Durchmesser D der Trommel.', 'Magenta: Zugkraft F am Band.', 'Gelbe Zeile in der Liste: Dieses Angebot wird gerade geprüft.'],
  alltag: 'Wie beim Velokauf: zuerst Grösse und Einsatz festlegen, dann alles streichen, was nicht passt.',
  falle: 'Nur die Leistung vergleichen. Drehzahl, Drehmoment und Lage der Wellen müssen auch stimmen.',
  test: 'n = v : (π · D), M = F · D : 2. Schnecke und Kegelrad geben 90°, Stirnräder liegen parallel.',
};

const GRUPPEN: [ErklTexte, string][] = [
  [HARMONIC, 'g9 g11'], [SCHALTEN, 'g60 g12 g13 g14 g15 g16 g17 g18 g42 g43 gk7'], [KOMBI, 'g19 g20 g21 g22'], [HAUPT, 'g44 g45 g46'],
  [STUFENLOS, 'g37 g39 g40 g41 g58 g59'], [DARST, 'g23 g24 g25 g26 g27 g56 g57'], [PLANET, 'g28 g29 g30 g31 g32 g55 gk8'], [DIFF, 'g33 g34 g35'],
  [GRUND, 'g48 g49 gk1 gk3'], [UNGLEICH, 'g50 g51 g52 g53 g54'], [STUFEN, 'g47'], [ZWISCHENRAD, 'gk2'], [PAAR, 'gk5'], [EINTEILUNG, 'gk4'], [OHNE_SCHALTUNG, 'gk6'], [VORSCHUB, 'gk9'],
  [WIRKUNG, 'g62'], [SAEGEZAHN, 'g63'], [WAHL, 'g64'],
];

/** Setzt die Texte des Themas ein, wo die Aufgabe keine eigenen hat. g1 bis g8 und g61 behalten die Kapiteltexte (Lage der Wellen). */
export function mitThemenTexten(map: SchrittMap): SchrittMap {
  const aus: SchrittMap = { ...map };
  for (const [texte, ids] of GRUPPEN) for (const id of ids.split(' ')) {
    const alt = map[id];
    aus[id] = (p) => { const e = alt(p); return { ...texte, ...e, lesen: e.lesen?.length ? e.lesen : texte.lesen }; };
  }
  return aus;
}
