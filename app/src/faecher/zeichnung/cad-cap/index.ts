// Kapitel «CAD-Systemtechnik und Arbeitsplanung (CAP)» (TopDesign Kap. 11 und 12, Buchseiten 189–211; 22.12.2026).
// Veraltetes im Buch ist auf den heutigen Stand gebracht. Buchbegriffe stehen dabei («im Buch»).
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';
import { KLAUSUR } from './klausur';
import { mitStart } from './start';

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const BEGRIFFE_CC: Begriff[] = [
  q('Wie heisst das computerunterstützte Konstruieren mit drei Buchstaben?', 'CAD', 'Computer Aided Design: Zeichnungen und Modelle entstehen am Computer (TopDesign S. 190).',
    { merk: 'D = Design = Konstruieren.', falle: 'CAD ist nur ein Hilfsmittel. Das Fachwissen ersetzt es nicht.', bild: () => B.verbund({ marken: { 'cad-cap': '1' } }) }),
  q('Welches Teilsystem erstellt Arbeitspläne, Prüfpläne und Montagepläne?', 'CAP', 'Computer Aided Planning: computerunterstützte Arbeitsplanung in der Arbeitsvorbereitung (S. 206).',
    { merk: 'P = Planning. CAP liegt zwischen CAD und CAM.', falle: 'Im Buch gehören auch die NC-Programme zu CAP. Heute macht man sie meist mit CAM-Software.', bild: () => B.verbund({ leer: 'CAP' }) }),
  q('Welches Teilsystem umfasst NC-Maschinen, Roboter und die Erfassung der Betriebsdaten?', 'CAM', 'Computer Aided Manufacturing: computerunterstützte Fertigung (S. 201).', { merk: 'M = Manufacturing = Fertigen.', falle: 'In der Werkstatt meint «CAM» heute oft nur die Software, die aus dem 3D-Modell das NC-Programm macht.', bild: () => B.verbund({ leer: 'CAM' }) }),
  q('Welches Teilsystem plant und wertet die Prüfungen aus?', 'CAQ', 'Computerunterstützte Qualitätssicherung (S. 192–193).', { merk: 'Q = Quality.', falle: 'TopDesign schreibt es englisch auf zwei Arten aus: «Quality Assurance» (S. 192) und «Quality Control» (S. 193).' }),
  q('Welches System bekommt die Stücklisten und plant Mengen, Termine und Aufträge?', 'PPS', 'Produktionsplanung und -steuerung. Es gehört zu den betriebswirtschaftlichen Funktionen (S. 192–193).', { bsp: 'Heute ist PPS oft ein Teil vom ERP-System. ERP plant alle Mittel der Firma, auch Personal und Lager (Tabellenbuch S. 297).', falle: 'PPS konstruiert und fertigt nichts. Es steuert die Aufträge.', bild: () => B.verbund({ leer: 'PPS' }) }),
  q('Welchen Begriff braucht das Buch für die ganze integrierte rechnerunterstützte Fertigung, von der Konstruktion bis zur Qualitätskontrolle?', 'CIM', 'Buchbegriff: Computer Integrated Manufacturing. CAD-CAP-CAM ist oft der erste Schritt dazu (S. 206).', { merk: 'I = Integrated = alles verbunden.', falle: 'Der Begriff ist älter. Heute spricht man eher von Industrie 4.0 und Smart Factory (Tabellenbuch S. 297).' }),
  q('Mit welcher Technik zeichnet man in 2D Kanten, Masse und Schraffur getrennt, wie auf durchsichtigen Folien?', 'Ebenentechnik (Layertechnik)', 'Jede Ebene hat einen bestimmten Inhalt. Man kann sie einzeln ein- und ausschalten (S. 196). Heute wichtig für 2D-Zeichnungen und DXF-Dateien.',
    { merk: '5 Ebenen im Buch: Körperkanten, Mittellinie, Bemassung, Schraffur, Zeichnungsrahmen.', falle: 'Liegt die Kontur nicht auf einer eigenen Ebene, gelangen auch Masslinien zur Maschine.', bild: () => B.ebenen([0, 1, 2, 3, 4]) }),
  q('Wie heisst im Buch ein häufig gebrauchtes Zeichnungselement, das man fertig aus einer Bibliothek holt?', 'Makro', 'Zum Beispiel eine Normschraube. In 2D setzt man ihren Basispunkt auf den Einfügepunkt (S. 197).',
    { bsp: 'Heute im 3D-CAD: Normteil aus der Bibliothek holen und in der Baugruppe verknüpfen.', falle: 'Heute heissen auch kleine Programme «Makro», die Arbeitsschritte im CAD automatisch ausführen.', bild: () => B.makro({ x: 25, y: 25, w: 45, l: 40 }, true) }),
  q('Wie legt man im 3D-CAD fest, wo ein Teil in der Baugruppe sitzt?', 'mit Verknüpfungen', 'Zum Beispiel konzentrisch (gleiche Achse) und deckungsgleich (Flächen liegen aufeinander). Heutiger Stand, nicht im Buch.',
    { bsp: 'Schraube: Achse auf Lochachse, Kopfauflage auf die Platte. Nur das Drehen bleibt frei.', falle: 'Die Namen sind je nach CAD anders, zum Beispiel «Abhängigkeiten».', bild: () => B.einbau({ l: 50, t: 20, namen: ['A', 'B', 'C', 'D'] }) }),
  q('Wie heisst im Buch die Technik, bei der man eine Grundform wählt und nur noch die Masse eintippt?', 'Variantentechnik', 'Teile mit gleicher Struktur sind Varianten derselben Grundform. Das System berechnet den Körper aus den Variablen (S. 197).',
    { merk: 'Heute macht man das mit einem parametrischen Modell.', bild: () => B.bolzen() }),
  q('Wie heisst ein 3D-Modell, das sich neu aufbaut, wenn du ein Mass änderst?', 'parametrisches Modell', 'Die Masse sind Parameter. Das Modell besteht aus Skizzen und Features. Heutiger Stand, nicht im Buch.',
    { merk: 'Skizze (flach) → Feature (Körper) → fertiges Teil.', bild: () => B.bolzen({ D1: 40, D2: 30, D3: 16, L1: 40, L2: 25, L3: 25, F: 2 }) }),
  q('Wie heisst ein einzelner Bauschritt im 3D-Modell, zum Beispiel eine Bohrung oder ein Zapfen?', 'Feature', 'Ein Feature fügt Material an oder nimmt es weg. Das CAD arbeitet die Features der Reihe nach ab. Heutiger Stand, nicht im Buch.',
    { bsp: 'Rechteck skizzieren und zum Quader aufziehen: ein Feature.', falle: 'Die Reihenfolge zählt. Eine Bohrung vor dem Zapfen geht nicht durch den Zapfen.', bild: () => B.zapfenplatte({ l: 60, t: 12, D: 30, h: 25, d: 16 }) }),
  q('Welches Modell entspricht dem Arbeiten auf Papier und hat keinen Zusammenhang zwischen den Ansichten?', '2D-Kantenmodell', 'Änderungen muss man in jeder Ansicht einzeln machen (S. 199).', { bsp: 'Heute noch für Schemas, einfache Bleche und alte Zeichnungen.', bild: () => B.modell('2D') }),
  q('Welches räumliche Modell zeigt nur Kanten, auch die verdeckten?', '3D-Kantenmodell (Drahtmodell)', 'Es ist ein Gerüst aus Kanten. Man kann es in ein anderes 3D-Modell umwandeln (S. 199).', { falle: 'Im Buch dient es der Bewegungsanalyse. Heute prüft man Bewegungen meist direkt an der Baugruppe aus Volumenmodellen.', bild: () => B.modell('draht') }),
  q('Welches räumliche Modell hat eine Haut, aber kein Material? Schnitte haben keine Schraffur.', '3D-Flächenmodell', 'Verdeckte Kanten lassen sich ausblenden. Durchdringungskurven und Abwicklungen sind möglich (S. 200).', { bsp: 'Heute vor allem für freie Formen, zum Beispiel Hauben und Gehäuse. Bleche wickelt man meist aus einem Volumenmodell ab.', bild: () => B.modell('flaeche') }),
  q('Welches Modell weiss, wo Material vorhanden ist und wo nicht?', '3D-Volumenmodell', 'Es enthält die vollständige Geometrie (S. 200). Heute der Normalfall: Zeichnungen, Stücklisten und Fertigungsdaten leitet man daraus ab (Fachkunde Metall S. 644).',
    { merk: 'Kanten → Flächen → Volumen: Das Modell weiss immer mehr.', bsp: 'Mit der Dichte rechnet das CAD auch die Masse.', bild: () => B.modell('volumen') }),
  q('Was machen Zeichnung und Baugruppe, wenn du das verknüpfte 3D-Modell änderst?', 'Sie passen sich an', 'Zeichnung und Baugruppe holen die Form aus dem Modell. Nach dem Aktualisieren stimmen sie wieder. Heutiger Stand, nicht im Buch.',
    { falle: 'STEP- und PDF-Dateien sind Kopien. Sie bleiben alt, bis du sie neu exportierst.', bild: () => B.verknuepft(20, 22, true) }),
  q('Wie heisst die Datenverwaltung für CAD-Dateien mit Versionen und Freigabe?', 'PDM', 'Produktdatenmanagement: Alle arbeiten mit der gültigen Version. Freigegebene Zeichnungen ändert man nur über eine neue Version. Heutiger Stand, nicht im Buch.',
    { merk: 'PLM geht weiter: alle Daten über das ganze Leben vom Produkt (Tabellenbuch S. 298).' }),
  q('Wie heisst die Methode, bei der man von einem Grundkörper andere Körper abzieht?', 'Subtraktionsmethode', 'Zum Beispiel Quader minus Zylinder gibt einen Klotz mit Bohrung. Das Gegenstück ist die Additionsmethode (S. 200).',
    { falle: 'Die Reihenfolge zählt: Wer nach der Bohrung Material anfügt, kann das Loch wieder zudecken.', bild: () => B.subtraktion({ L: 80, T: 40, H: 50, a: 40, c: 20, d: 20 }) }),
  q('Wie heisst im Buch die direkte Verbindung von CAD-Geometriedaten und NC-Programmierung?', 'CAD/NC-Koppelung', 'Die Geometrie wird nur einmal erfasst. So gibt es keine Fehler beim Eintippen (S. 202).', { bsp: 'Heute: CAM-Software liest das 3D-Modell und plant die Werkzeugwege. Der Postprozessor übersetzt sie für die Maschine (Fachkunde Metall S. 305).', merk: 'Voraussetzung: exakte und vollständige Daten.' }),
  q('Welches neutrale Format nimmt man heute, um ein exaktes 3D-Modell in ein anderes CAD zu bringen?', 'STEP', 'Fast jedes 3D-CAD kann STEP schreiben und lesen. Die Form kommt exakt an. Heutiger Stand, nicht im Buch.', { falle: 'Skizzen und Features gehen normalerweise nicht mit. IGES ist älter und wird kaum mehr neu verwendet.', bild: () => B.konvert([]) }),
  q('Welches Austauschformat nennt das Buch als Beispiel, um Zeichnungen von einem CAD in ein anderes zu bringen?', 'DXF', 'Weg im Buch: Zeichnungsdatei → Umwandlung in DXF → Einlesen der DXF-Datei → Zeichnung auf neuem System (S. 203).', { bsp: 'Heute vor allem für 2D: Kontur für den Laser, Zeichnung für ein 2D-CAD. DWG ist das Format von AutoCAD.', falle: 'Für 3D-Körper nimmt man STEP.' }),
  q('Welche zwei Formate sind für den 3D-Druck üblich?', 'STL und 3MF', 'Beide beschreiben die Oberfläche als Netz aus Dreiecken. Die Druck-Software zerlegt das Modell in Schichten (STL: Fachkunde Metall S. 261).', { falle: 'STL kennt keine Einheit. In 3MF ist die Einheit dabei.', bild: () => B.formate(['netz', 'koerper', 'kontur', 'blatt'], { netz: 'STL / 3MF', koerper: 'STEP', kontur: 'DXF', blatt: 'PDF' }) }),
  q('Welches Dokument nennt für ein Einzelteil die Schritte der Reihe nach, mit Werkzeugen und Einstellwerten?', 'Arbeitsplan', 'Inhalt: Benennung, Werkstoff, Rohteil, Reihenfolge der Schritte, Arbeitsmittel, Einstellwerte, Sicherheit und Umweltschutz (S. 207).', { bild: () => B.ablauf() }),
  q('Womit weist man bei einer Reklamation nach, dass die Werkstücke in Ordnung waren?', 'Prüfprotokoll', 'Darin stehen die gemessenen Werte. Auch der Aufbau von Mess- und Spannvorrichtungen wird dokumentiert (S. 210).', { falle: 'Der Arbeitsplan zeigt nur, was geplant war. Er beweist nichts.' }),
];

export const cadCap: Kapitel = {
  id: 'cadcap',
  title: 'CAD-Systemtechnik und Arbeitsplanung (CAP)',
  kurz: 'CAD-System aus Hardware und Software, CAD CAP CAM CAQ PPS CIM, parametrisches 3D-Modell, Feature, Baugruppe mit Verknüpfungen, Ebenen (Layer), Makro, Variante, 2D- und 3D-Modelle, Addition und Subtraktion von Volumenkörpern, PDM, Datentransfer, STEP, DXF, STL, PDF, Arbeitsplan, Montageplan, Prüfprotokoll, Auftragszeit',
  formeln: [
    { name: 'CAD-System', f: eq('Hardware (Rechner, Peripheriegeräte) + Software (Betriebssysteme, Anwendersoftware)'), g: 'TopDesign S. 191. CAD ist nur ein Hilfsmittel zum Zeichnen' },
    { name: 'Teilsysteme', f: eq('CAD → CAP → CAM'), g: 'CAD konstruieren, CAP Arbeit planen, CAM fertigen. Dazu CAQ (Qualität) und PPS (Aufträge, heute oft im ERP). Alles verbunden heisst im Buch CIM, heute eher Industrie 4.0 (S. 192, 206)' },
    { name: '3D-CAD heute', f: eq('Skizze → Feature → Teil → Baugruppe → Zeichnung'), g: 'Parametrisch: Mass ändern, alles Verknüpfte passt sich an. Exportierte Dateien (STEP, PDF) bleiben alt. Heutiger Stand, ergänzt zum Buch' },
    { name: 'Arbeitstechniken im Buch', f: eq('Ebene · Makro · Variante'), g: 'Ebene: Inhalte trennen (2D). Makro: fertiges Element, heute Normteil aus der Bibliothek. Variante: Grundform mit neuen Massen, heute parametrisches Modell (S. 196–197)' },
    { name: 'Austauschformate', f: eq('STEP · DXF · STL / 3MF · PDF'), g: 'STEP: exakter 3D-Körper. DXF: 2D-Kontur, Laser. STL und 3MF: 3D-Druck. PDF: ansehen, drucken. Das Buch nennt nur DXF (S. 203)' },
    { name: 'Rechnermodelle', f: eq('2D-Kanten → 3D-Kanten → 3D-Flächen → 3D-Volumen'), g: 'Von links nach rechts weiss das Modell immer mehr. Nur das Volumenmodell kennt das Material (S. 199–200)' },
    { name: 'Volumenkörper', f: eq('V = V_1 + V_2 − V_3'), g: '+ Additionsmethode, − Subtraktionsmethode. Die Reihenfolge zählt (S. 200)' },
    { name: 'Mitte der Toleranzwerte', f: eq('M = (G_o + G_u) : 2'), g: 'G_o Höchstmass, G_u Mindestmass. So liegt die Kontur für die NC-Maschine richtig (S. 202)' },
    { name: 'Einstellwerte', f: eq('n = v_c : (π · d) &nbsp; v_f = n · z · f_z'), g: 'v_c Schnittgeschwindigkeit, z Anzahl Schneiden, f_z Vorschub je Schneide. Beim Drehen v_f = n · f' },
    { name: 'Auftragszeit', f: eq('T = t_r + m · t_e'), g: 't_r Rüstzeit (einmal), m Auftragsmenge, t_e Zeit je Einheit (Tabellenbuch S. 302)' },
  ],
  karten: [
    { id: 'system', title: 'CAD-System: Aufbau, Ebenen, Parameter, Baugruppe', ziel: 'Du unterscheidest Hardware und Software, kennst CAD, CAP, CAM, CAQ und PPS, liest Ebenen und verstehst parametrische Teile und Baugruppen.' },
    { id: 'modelle', title: '2D- und 3D-Modelle, Datenaustausch', ziel: 'Du erkennst die vier Modellarten, baust Volumenkörper mit Plus und Minus, weisst, was bei einer Änderung nachzieht, und wählst das richtige Austauschformat.', hilfreich: ['system'] },
    { id: 'cap', title: 'Arbeitsplanung (CAP)', ziel: 'Du kennst den Ablauf der Arbeitsplanung, findest Fehler im Arbeitsplan und rechnest Einstellwerte und Auftragszeit.', hilfreich: ['system'] },
    { id: 'klausur', title: 'Probeklausur CAD und Arbeitsplanung (30 P)', ziel: 'Du beantwortest zehn Aufgaben zu CAD-System, Modellen, Datentransfer, Arbeitsplan, Montageplan und Dokumentation.', hilfreich: ['system', 'modelle', 'cap'] },
  ],
  erkl: {
    lesen: [
      '<span class="cV">Orange</span> zeigt das Gesuchte: verdeckte Felder, markierte Pfeile, Buchstaben am Teil, fehlende Angaben.',
      '<span class="cL">Blau</span> sind Masse und Achsen.',
      'Bei den räumlichen Modellen schaust du von vorne links oben. Dunkle runde Flächen sind Bohrungen.',
    ],
    alltag: 'Ein Kuchen nach Rezept: Zuerst planst du, wie er aussieht (CAD). Dann schreibst du Zutaten und Schritte auf (CAP, Arbeitsplan). Dann backst du (CAM). Am Schluss probierst du, ob er gut ist (CAQ).',
    falle: 'CAP und CAM verwechseln: CAP plant, CAM fertigt. Beim Flächenmodell an volles Material denken. Eine alte STEP- oder PDF-Datei weitergeben, obwohl das Modell geändert wurde. Beim Auftrag die Rüstzeit für jedes Stück rechnen statt nur einmal.',
    test: 'D-P-M: Design, Planning, Manufacturing. Vier Modelle: 2D-Kanten, 3D-Kanten, Flächen, Volumen. Fünf Ebenen: Kanten, Mittellinie, Bemassung, Schraffur, Rahmen. Formate: STEP für 3D, DXF für 2D, STL für den Druck, PDF zum Ansehen.',
  },
  aufgaben: [...AUFGABEN, ...KLAUSUR].map(mitStart),
  begriffe: BEGRIFFE_CC,
};
