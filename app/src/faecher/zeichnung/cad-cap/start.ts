// Erster Satz der Bild-Erklärung. Der automatische Aufbau nach Farben (Bauteil, Masse, Kräfte) passt zu Schemas und Tabellen nicht.
import type { Task } from '../../../core/types';

const START: Record<string, string> = {
  cc1: 'Das Bild teilt das CAD-System in vier Zweige. Lies zuerst, ob ein Zweig zur Hardware oder zur Software gehört.',
  cc2: 'Jedes Feld ist ein Teilsystem. Ein Name fehlt. Folge den Pfeilen, die dort beginnen und enden.',
  cc3: 'Nur eine Ebene ist eingeschaltet. Überlege, was du siehst und was fehlt.',
  cc4: 'Der Bolzen hat statt Zahlen Namen für die Masse. Suche jeden Namen im Bild.',
  cc5: 'Suche zuerst die Achse der Schraube und die Achse vom Loch. Danach die Flächen, die sich berühren sollen.',
  cc6: 'Schau, was du siehst: nur Kanten, eine Haut oder einen vollen Körper.',
  cc7: 'Das Teil ist die Quelle. Folge den Pfeilen: Dort wird die Form weiterverwendet.',
  cc8: 'Beginne mit dem vollen Quader. Suche danach die Körper, die wegfallen.',
  cc9: 'Das ist das fertige Teil. Stell dir vor, wie es Schritt für Schritt entsteht.',
  cc10: 'An der Kontur stehen drei Masse mit Toleranz. Lies bei jedem das obere und das untere Abmass.',
  cc11: 'Lies in der Tabelle, was auf jeder Ebene liegt. Der Laser fährt jede Linie ab, die er bekommt.',
  cc16: 'Schau bei jeder Datei, was darin steckt: Körper, flache Linien, Dreiecke oder ein fertiges Blatt.',
  cc12: 'Folge den Pfeilen vom Auftrag bis zur Fertigung. Ein Schritt ist verdeckt.',
  cc13: 'Lies den Arbeitsplan von oben nach unten. Frage dich bei jeder Zeile, ob der Schritt schon möglich ist.',
  cc14: 'Lies in der Tabelle zuerst Werkzeug und Werkstoff. Danach die Einstellwerte.',
  cc15: 'Das Band zeigt die Zeit. Das Rüsten kommt einmal, danach kommt jedes Stück.',
  cck1: 'Geh Zweig für Zweig durch. Frage bei jedem Beispiel, ob es dorthin gehört.',
  cck2: 'Jedes Feld ist ein Teilsystem. Bei den Namen mit CA sagt der letzte Buchstabe, was es tut.',
  cck3: 'Suche zuerst, wo jeder Pfeil beginnt. Danach, wo die Spitze ist.',
  cck4: 'Vergleiche das Bild mit einer fertigen Zeichnung. Was fehlt?',
  cck5: 'Suche jeden Namen aus der Tabelle am Bolzen.',
  cck6: 'Vergleiche die drei Modelle: nur Kanten, eine Haut oder ein voller Körper.',
  cck7: 'Zerlege den Winkel in Grundkörper. Hier kommt jeder Körper dazu, nichts fällt weg.',
  cck8: 'Links steht System A, rechts System B. Folge der Datei von links nach rechts.',
  cck9: 'Oben siehst du den Zapfen, unten den Arbeitsplan. Vergleiche Schritt für Schritt.',
  cck10: 'Schau, welche Teile übereinander liegen. Die Montage beginnt unten bei der Grundplatte.',
};

/** Bild-Erklärung mit eigenem ersten Satz, danach der Lösungsweg. Das Lösungsbild kommt am Schluss. */
export const mitStart = (t: Task): Task => (START[t.id] && t.draw ? {
  ...t,
  erklaerung: (p: unknown) => {
    const bild = () => t.draw!(p), L = t.loesung(p);
    return { schritte: [{ cap: START[t.id], bild }, ...L.map((cap, i) => ({ cap, bild: i === L.length - 1 && t.loesungsbild ? () => t.loesungsbild!(p) : bild }))] };
  },
} : t);
