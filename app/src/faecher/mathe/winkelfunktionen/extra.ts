// Formeln ohne Zahlen, Einträge für «Nachschlagen» und deren Bilder zum Kapitel Winkelfunktionen (Rechenbuch Metall S. 38–43).
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

export const FORMELN: Record<string, string[]> = {
  wf6: ['cos α = b : c', 'c = b : cos α'],
  wf8: ['Dezimalgrad = Grad + Minuten : 60'],
  wf9: ['h = l · sin α'],
  wf10: ['tan α = h : l', 'h = l · tan α'],
  wf11: ['sin α = h : l'],
  wf12: ['sin α = b : s'],
  wf13: ['l = A : cos β'],
  wf14: ['x = (D : 2) · tan α'],
  wf15: ['y = L · sin α', 'h = e + y − k'],
  wf16: ['a = s · cos α', 'b = s · sin α', 'l = √((u + a)² + b²)'],
  wf17: ['X_1 = x_M + R · cos φ', 'Y_1 = y_M + R · sin φ'],
  wf18: ['sin α = E : L'],
  wf19: ['b = w + 2 · (h − n) : tan α', 'x = b − 2 · m − d'],
  wf20: ['tan (α : 2) = (D − d) : (2 · l)'],
  wf21: ['m_t = m_n : cos β', 'd = m_t · z'],
  wf22: ['F_x = F · cos α', 'F_y = F · sin α'],
  wf24: ['x = h · sin β : sin γ', 'l = x · sin α'],
  wf25: ['a² = s² + i² − 2 · s · i · cos δ'],
  wf26: ['cos β = (e² + g² − f²) : (2 · e · g)'],
  wf27: ['sin β = b · sin α : a'],
  wf28: ['sin β = r · sin φ : L', 'x = r + L − (r · cos φ + L · cos β)'],
};

const w = (id: string, seiten: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `wf-${id}`, thema: 'Winkelfunktionen', art, titel, text, kapitel: 'winkelfunktionen', quelle: `nach Rechenbuch Metall, S. ${seiten}`, datum: '2026-12-10', ...o,
});

export const WISSEN: Wissen[] = [
  w('seiten', '38', 'bild', 'Gegenkathete, Ankathete, Hypotenuse', 'Die Hypotenuse liegt dem rechten Winkel gegenüber und ist die längste Seite. Die Gegenkathete liegt dem betrachteten Winkel gegenüber. Die Ankathete liegt am Winkel. Nimmst du den anderen spitzen Winkel, tauschen Gegenkathete und Ankathete die Namen.', { bild: 'wf-dreieck' }),
  w('definition', '39', 'formel', 'Sinus, Kosinus, Tangens', 'Jede Winkelfunktion ist ein Verhältnis von zwei Seiten. Zwei Grössen müssen bekannt sein, die dritte rechnest du aus. An der Prüfung schreibt man kurz G, A und H an die Seiten.', { formel: 'sin α = Gegenkathete : Hypotenuse · cos α = Ankathete : Hypotenuse · tan α = Gegenkathete : Ankathete', bild: 'wf-dreieck' }),
  w('umkehr', '39', 'merksatz', 'Vom Verhältnis zum Winkel', 'Ist der Winkel gesucht, brauchst du die Umkehrfunktion: SHIFT sin, SHIFT cos oder SHIFT tan. Auf dem Papier steht sin⁻¹ oder arcsin. Den Funktionswert mit mindestens vier Stellen nach dem Komma notieren, sonst wird der Winkel ungenau.', { formel: 'sin α = a : c → α = sin⁻¹(a : c)' }),
  w('modus', '33 und 39', 'merksatz', 'Rechner auf Grad stellen', 'In der Anzeige muss D oder DEG stehen. Steht dort R oder RAD, rechnet er im Bogenmass und alle Werte sind falsch. Probe vor jeder Prüfung: sin 30° muss 0,5 geben.', { bild: 'wf-rechner' }),
  w('format', '39', 'merksatz', 'Grad und Minuten', '1° = 60′ und 1′ = 60″. Minuten durch 60 teilen gibt die Dezimalstellen: 12°45′ = 12,75°. Zurück: 0,75 · 60′ = 45′. Der Rechner macht das mit der Taste ° ′ ″.', { formel: '1° = 60′ = 3600″' }),
  w('grenze', '38–39', 'merksatz', 'Schnelle Kontrolle', 'Sinus und Kosinus eines spitzen Winkels liegen zwischen 0 und 1, weil die Hypotenuse die längste Seite ist. Meldet der Rechner bei sin⁻¹ einen Fehler, steht der Bruch verkehrt herum. Der Tangens kann grösser als 1 sein: Bei 45° ist er genau 1.'),
  w('lochkreis', '40', 'bild', 'Koordinaten auf dem Lochkreis', 'Der Radius R ist die Hypotenuse. Waagrecht R · cos φ, senkrecht R · sin φ. Dann die Koordinaten der Mitte dazuzählen. Links von der Mitte wird der Kosinus negativ, unterhalb der Sinus.', { formel: 'X = x_M + R · cos φ · Y = y_M + R · sin φ', bild: 'wf-lochkreis' }),
  w('sinuslineal', '40', 'bild', 'Sinuslineal', 'Lineal auf zwei gleichen Zylindern mit genauem Abstand L. Unter einen Zylinder legt man Endmasse E, bis der Winkel stimmt. L ist die Hypotenuse, darum rechnet man mit dem Sinus.', { formel: 'E = L · sin α', bild: 'wf-sinuslineal' }),
  w('schwalbe', '274', 'bild', 'Schwalbenschwanz über Prüfzylinder', 'Die schrägen Flächen lassen sich nicht direkt messen. Man legt zwei Prüfzylinder ein und misst x dazwischen. Die Zylindermitte liegt auf der Winkelhalbierenden, darum rechnet man mit α : 2.', { formel: 'x = b − d : tan (α : 2) − d', bild: 'wf-schwalbe' }),
  w('sinussatz', '42', 'formel', 'Sinussatz', 'Für Dreiecke ohne rechten Winkel. Du brauchst ein bekanntes Paar: eine Seite und den Winkel, der ihr gegenüberliegt. Dazu noch eine Seite oder einen Winkel.', { formel: 'a : sin α = b : sin β = c : sin γ', bild: 'wf-schief' }),
  w('kosinussatz', '42', 'formel', 'Kosinussatz', 'Für Dreiecke ohne rechten Winkel, wenn drei Seiten bekannt sind oder zwei Seiten mit dem Winkel dazwischen. Bei 90° ist der Kosinus null: Dann bleibt der Lehrsatz des Pythagoras übrig.', { formel: 'c² = a² + b² − 2 · a · b · cos γ', bild: 'wf-schief' }),
  w('zweiter', '42–43', 'merksatz', 'Falle: zweiter Winkel beim Sinussatz', 'sin β und sin (180° − β) sind gleich gross. Der Rechner zeigt nur den spitzen Winkel. Ist der Winkel in der Zeichnung stumpf, gilt 180° minus Rechnerwert. Mit dem Kosinussatz gibt es diese Falle nicht.', { formel: 'sin β = sin (180° − β)', bild: 'wf-stumpf' }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'wf-dreieck': () => B.dreieck({ alpha: 32, a: 'Gegenkathete', b: 'Ankathete', c: 'Hypotenuse', A: 'α' }),
  'wf-rechner': () => B.rechner('sin(30)', '0,5', 'D'),
  'wf-lochkreis': () => B.lochkreis({ xm: 80, ym: 60, R: 42, phi: 22 }),
  'wf-sinuslineal': () => B.sinuslineal({ L: 100, w: 20 }, { L: 'L', w: 'α', E: 'E', ges: 'E' }),
  'wf-schwalbe': () => B.schwalbe({ w: 34, h: 20, n: 2, d: 10, alpha: 60 }),
  'wf-schief': () => B.schief({ b: 70, c: 110, alpha: 52, la: 'a', lb: 'b', lc: 'c', wa: 'α', wb: 'β', wg: 'γ' }),
  'wf-stumpf': () => B.schief({ b: 95, c: 42, alpha: 36, la: 'a', lb: 'b', wa: 'α', wb: 'β' }),
};
