// Kapitel «CAD-Systemtechnik und Arbeitsplanung (CAP)» (TopDesign Kap. 11 und 12, Buchseiten 189–211; 22.12.2026).
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import * as B from './bilder';
import { KLAUSUR } from './klausur';

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });

export const BEGRIFFE_CC: Begriff[] = [
  q('Wie heisst das computerunterstützte Konstruieren mit drei Buchstaben?', 'CAD', 'Computer Aided Design: Zeichnungen und Modelle entstehen am Computer (TopDesign S. 190).',
    { merk: 'D = Design = Konstruieren.', falle: 'CAD ist nur ein Hilfsmittel. Das Fachwissen ersetzt es nicht.', bild: () => B.verbund({ marken: { 'cad-cap': '1' } }) }),
  q('Welches Teilsystem erstellt Arbeitspläne, Prüfpläne, Montagepläne und NC-Programme?', 'CAP', 'Computer Aided Planning: computerunterstützte Arbeitsplanung in der Arbeitsvorbereitung (S. 206).',
    { merk: 'P = Planning. CAP liegt zwischen CAD und CAM.', bild: () => B.verbund({ leer: 'CAP' }) }),
  q('Welches Teilsystem umfasst NC-Maschinen, Roboter und die Erfassung der Betriebsdaten?', 'CAM', 'Computer Aided Manufacturing: computerunterstützte Fertigung (S. 201).', { merk: 'M = Manufacturing = Fertigen.', bild: () => B.verbund({ leer: 'CAM' }) }),
  q('Welches Teilsystem plant und wertet die Prüfungen aus?', 'CAQ', 'Computerunterstützte Qualitätssicherung (S. 192–193).', { merk: 'Q = Quality.', falle: 'TopDesign schreibt es englisch auf zwei Arten aus: «Quality Assurance» (S. 192) und «Quality Control» (S. 193).' }),
  q('Welches System bekommt die Stücklisten und plant Mengen, Termine und Aufträge?', 'PPS', 'Produktionsplanung und -steuerung. Es gehört zu den betriebswirtschaftlichen Funktionen (S. 192–193).', { falle: 'PPS konstruiert und fertigt nichts. Es steuert die Aufträge.', bild: () => B.verbund({ leer: 'PPS' }) }),
  q('Wie heisst die ganze integrierte rechnerunterstützte Fertigung, von der Konstruktion bis zur Qualitätskontrolle?', 'CIM', 'Computer Integrated Manufacturing. CAD-CAP-CAM ist oft der erste Schritt dazu (S. 206).', { merk: 'I = Integrated = alles verbunden.' }),
  q('Mit welcher Technik zeichnet man Kanten, Masse und Schraffur getrennt, wie auf durchsichtigen Folien?', 'Ebenentechnik (Layertechnik)', 'Jede Ebene hat einen bestimmten Inhalt. Man kann sie einzeln ein- und ausschalten (S. 196).',
    { merk: '5 Ebenen im Buch: Körperkanten, Mittellinie, Bemassung, Schraffur, Zeichnungsrahmen.', falle: 'Liegt die Kontur nicht auf einer eigenen Ebene, gelangen auch Masslinien zur Maschine.', bild: () => B.ebenen([0, 1, 2, 3, 4]) }),
  q('Wie heisst ein häufig gebrauchtes Zeichnungselement, das man fertig aus einer Bibliothek holt?', 'Makro', 'Zum Beispiel eine Normschraube. Man setzt den Basispunkt auf den Einfügepunkt und passt an (S. 197).',
    { bsp: 'Sechskantschraube aus der Normteilbibliothek.', falle: 'Ein falscher Basispunkt verschiebt das ganze Element.', bild: () => B.makro({ x: 25, y: 25, w: 45, l: 40 }, true) }),
  q('Wie heisst die Technik, bei der man eine Grundform wählt und nur noch die Masse eintippt?', 'Variantentechnik', 'Teile mit gleicher Struktur sind Varianten derselben Grundform. Das System berechnet den Körper aus den Variablen (S. 197).',
    { merk: 'Makro = fertiges Element. Variante = Grundform mit neuen Massen.', bild: () => B.bolzen() }),
  q('Welches Modell entspricht dem Arbeiten auf Papier und hat keinen Zusammenhang zwischen den Ansichten?', '2D-Kantenmodell', 'Änderungen muss man in jeder Ansicht einzeln machen (S. 199).', { bild: () => B.modell('2D') }),
  q('Welches räumliche Modell zeigt nur Kanten, auch die verdeckten?', '3D-Kantenmodell (Drahtmodell)', 'Es ist das Grundgeflecht und dient der Bewegungsanalyse. Man kann es in ein anderes 3D-Modell umwandeln (S. 199).', { bild: () => B.modell('draht') }),
  q('Welches räumliche Modell hat eine Haut, aber kein Material? Schnitte haben keine Schraffur.', '3D-Flächenmodell', 'Verdeckte Kanten lassen sich ausblenden. Gut für Durchdringungskurven und Abwicklungen, die Daten gehen direkt an die NC-Fertigung (S. 200).', { bild: () => B.modell('flaeche') }),
  q('Welches Modell weiss, wo Material vorhanden ist und wo nicht?', '3D-Volumenmodell', 'Es enthält die vollständige Geometrie. Daraus entstehen Zusammenstellungen, Explosionszeichnungen und Montageanleitungen (S. 200).',
    { merk: 'Kanten → Flächen → Volumen: Das Modell weiss immer mehr.', bild: () => B.modell('volumen') }),
  q('Wie heisst die Methode, bei der man von einem Grundkörper andere Körper abzieht?', 'Subtraktionsmethode', 'Zum Beispiel Quader minus Zylinder gibt einen Klotz mit Bohrung. Das Gegenstück ist die Additionsmethode (S. 200).',
    { falle: 'Die Reihenfolge zählt: Wer nach der Bohrung Material anfügt, kann das Loch wieder zudecken.', bild: () => B.subtraktion({ L: 80, T: 40, H: 50, a: 40, c: 20, d: 20 }) }),
  q('Wie heisst die direkte Verbindung von CAD-Geometriedaten und NC-Programmierung?', 'CAD/NC-Koppelung', 'Die Geometrie wird nur einmal erfasst. So gibt es keine Fehler beim Eintippen (S. 202).', { merk: 'Voraussetzung: exakte und vollständige Daten.', falle: 'Die Kontur liegt in der Mitte der Toleranzwerte, nicht auf dem Nennmass.' }),
  q('Welches Austauschformat nennt das Buch, um Zeichnungen von einem CAD in ein anderes zu bringen?', 'DXF', 'Zeichnungsdatei → Umwandlung in DXF → Einlesen der DXF-Datei → Zeichnung auf neuem System (S. 203).', { bild: () => B.konvert([]) }),
  q('Welches Dokument nennt für ein Einzelteil die Schritte der Reihe nach, mit Werkzeugen und Einstellwerten?', 'Arbeitsplan', 'Inhalt: Benennung, Werkstoff, Rohteil, Reihenfolge der Schritte, Arbeitsmittel, Einstellwerte, Sicherheit und Umweltschutz (S. 207).', { bild: () => B.ablauf() }),
  q('Womit weist man bei einer Reklamation nach, dass die Werkstücke in Ordnung waren?', 'Prüfprotokoll', 'Darin stehen die gemessenen Werte. Auch der Aufbau von Mess- und Spannvorrichtungen wird dokumentiert (S. 210).', { falle: 'Der Arbeitsplan zeigt nur, was geplant war. Er beweist nichts.' }),
];

export const cadCap: Kapitel = {
  id: 'cadcap',
  title: 'CAD-Systemtechnik und Arbeitsplanung (CAP)',
  kurz: 'CAD-System aus Hardware und Software, CAD CAP CAM CAQ PPS CIM, Ebenen (Layer), Makro, Variante, 2D- und 3D-Modelle, Addition und Subtraktion von Volumenkörpern, Datentransfer, DXF, Arbeitsplan, Montageplan, Prüfprotokoll, Auftragszeit',
  formeln: [
    { name: 'CAD-System', f: eq('Hardware (Rechner, Peripheriegeräte) + Software (Betriebssysteme, Anwendersoftware)'), g: 'TopDesign S. 191. CAD ist nur ein Hilfsmittel zum Zeichnen' },
    { name: 'Teilsysteme', f: eq('CAD → CAP → CAM'), g: 'CAD konstruieren, CAP Arbeit planen, CAM fertigen. Dazu CAQ (Qualität) und PPS (Aufträge). Alles verbunden: CIM (S. 192, 206)' },
    { name: 'Arbeitstechniken', f: eq('Ebene · Makro · Variante'), g: 'Ebene: Inhalte trennen. Makro: fertiges Element aus der Bibliothek. Variante: Grundform mit neuen Massen (S. 196–197)' },
    { name: 'Rechnermodelle', f: eq('2D-Kanten → 3D-Kanten → 3D-Flächen → 3D-Volumen'), g: 'Von links nach rechts weiss das Modell immer mehr. Nur das Volumenmodell kennt das Material (S. 199–200)' },
    { name: 'Volumenkörper', f: eq('V = V_1 + V_2 − V_3'), g: '+ Additionsmethode, − Subtraktionsmethode. Die Reihenfolge zählt (S. 200)' },
    { name: 'Mitte der Toleranzwerte', f: eq('M = (G_o + G_u) : 2'), g: 'G_o Höchstmass, G_u Mindestmass. So liegt die Kontur für die NC-Maschine richtig (S. 202)' },
    { name: 'Einstellwerte', f: eq('n = v_c : (π · d) &nbsp; v_f = n · z · f_z'), g: 'v_c Schnittgeschwindigkeit, z Anzahl Schneiden, f_z Vorschub je Schneide. Beim Drehen v_f = n · f' },
    { name: 'Auftragszeit', f: eq('T = t_r + m · t_e'), g: 't_r Rüstzeit (einmal), m Auftragsmenge, t_e Zeit je Einheit (Tabellenbuch S. 302)' },
  ],
  karten: [
    { id: 'system', title: 'CAD-System: Aufbau, Ebenen, Makros, Varianten', ziel: 'Du unterscheidest Hardware und Software, kennst CAD, CAP, CAM, CAQ und PPS und arbeitest mit Ebenen, Makros und Varianten.' },
    { id: 'modelle', title: '2D- und 3D-Modelle, Datentransfer', ziel: 'Du erkennst die vier Modellarten, baust Volumenkörper mit Plus und Minus und übergibst eine Kontur richtig an die NC-Maschine.', hilfreich: ['system'] },
    { id: 'cap', title: 'Arbeitsplanung (CAP)', ziel: 'Du kennst den Ablauf der Arbeitsplanung, findest Fehler im Arbeitsplan und rechnest Einstellwerte und Auftragszeit.', hilfreich: ['system'] },
    { id: 'klausur', title: 'Probeklausur CAD und Arbeitsplanung (30 P)', ziel: 'Du beantwortest zehn Aufgaben zu CAD-System, Modellen, Datentransfer, Arbeitsplan, Montageplan und Dokumentation.', hilfreich: ['system', 'modelle', 'cap'] },
  ],
  erkl: {
    lesen: [
      '<span class="cV">Orange</span> zeigt das Gesuchte: verdeckte Felder, markierte Pfeile, Einfügepunkt, fehlende Angaben.',
      '<span class="cL">Blau</span> sind Masse und Achsen.',
      'Bei den räumlichen Modellen schaust du von vorne links oben. Dunkle runde Flächen sind Bohrungen.',
    ],
    alltag: 'Ein Kuchen nach Rezept: Zuerst planst du, wie er aussieht (CAD). Dann schreibst du Zutaten und Schritte auf (CAP, Arbeitsplan). Dann backst du (CAM). Am Schluss probierst du, ob er gut ist (CAQ).',
    falle: 'CAP und CAM verwechseln: CAP plant, CAM fertigt. Beim Flächenmodell an volles Material denken. Beim Auftrag die Rüstzeit für jedes Stück rechnen statt nur einmal.',
    test: 'D-P-M: Design, Planning, Manufacturing. Vier Modelle: 2D-Kanten, 3D-Kanten, Flächen, Volumen. Fünf Ebenen: Kanten, Mittellinie, Bemassung, Schraffur, Rahmen.',
  },
  aufgaben: [...AUFGABEN, ...KLAUSUR],
  begriffe: BEGRIFFE_CC,
};
