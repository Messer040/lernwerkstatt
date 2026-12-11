// Karteikarten Fertigungstechnik als Prüfungsfragen (Paket P42, 11.12.2026).
// Vorderseite = Frage (verrät das Wort nicht), Antwort = Fachwort. Eigene Worte, keine Buchtexte.
// Schlüssel = Kapitel-ID. Spätere Kapitel (bohren, fraesen, urformen, umformen, cnc) ergänzen hier ihren Schlüssel.
import type { Begriff } from '../../core/types';
import * as D from './drehen/bilder';

type Opt = Omit<Begriff, 'wort' | 'erkl' | 'frage'>;
const q = (frage: string, wort: string, erkl: string, o: Opt = {}): Begriff => ({ frage, wort, erkl, ...o });

export const BEGRIFFE_FERTIGUNG: Record<string, Begriff[]> = {
  drehen: [
    q('Wie heisst das Drehverfahren, bei dem eine ebene Fläche senkrecht zur Drehachse entsteht?', 'Quer-Plandrehen',
      'Der Meissel fährt quer zur Achse über die Stirnfläche. Die Drehzahl rechnet man mit dem mittleren Durchmesser d_m.', { bild: () => D.verfahren('plan') }),
    q('Wie heisst das Drehverfahren, bei dem der Meissel parallel zur Achse fährt und ein Zylinder entsteht?', 'Längs-Runddrehen',
      'Typisch zum Schruppen. Die Drehzahl rechnet man mit dem Anfangsdurchmesser d.', { bild: () => D.verfahren('laengs') }),
    q('Wie heisst das Drehen der fertigen Form mit Absätzen, Fasen und Radien in einem Zug?', 'Konturdrehen',
      'Schlichten mit spitzer Platte (ε = 55° oder 35°). Der Eckenradius muss kleiner sein als der kleinste Innenradius am Werkstück.'),
    q('Wie heisst das Drehverfahren, bei dem der Meissel bis zur Drehmitte fährt und das Teil trennt?', 'Abstechdrehen',
      'Mit schmalem Stechmeissel und kleinem Vorschub (etwa 0,05 bis 0,15 mm).', { falle: 'Nicht mit Einstechdrehen verwechseln: Dort entsteht nur eine Nut.' }),
    q('Wie heisst die Geschwindigkeit am Umfang des Werkstücks in m/min, die man aus der Tabelle wählt?', 'Schnittgeschwindigkeit v_c',
      'v_c = π · d · n. Sie hängt vom Werkstoff, vom Schneidstoff und von der Bearbeitung ab.', { merk: 'Schruppen: kleineres v_c. Schlichten: grösseres v_c.' }),
    q('Wie heisst der Weg, den der Drehmeissel bei einer Umdrehung des Werkstücks zurücklegt?', 'Vorschub f',
      'Einheit mm (pro Umdrehung). Grosser Vorschub beim Schruppen, kleiner beim Schlichten.', { falle: 'Nicht mit der Vorschubgeschwindigkeit v_f = n · f in mm/min verwechseln.' }),
    q('Wie heisst die Zustellung des Meissels, um die der Radius pro Schnitt kleiner wird?', 'Schnitttiefe a_p',
      'Der Durchmesser wird pro Schnitt um 2 · a_p kleiner. Anzahl Schnitte i = (d − d_1) : (2 · a_p), aufrunden.', { bild: () => D.laengs({ ap: 'a_p', f: 'f', vc: 'v_c' }) }),
    q('Wie heisst die Fläche des Spans, die aus Schnitttiefe mal Vorschub entsteht?', 'Spanungsquerschnitt A',
      'A = a_p · f = b · h in mm². Er bestimmt zusammen mit k_c die Schnittkraft.', { bild: () => D.span({ kappa: 60, ap: 'a_p', f: 'f', h: 'h', k: 'κ' }) }),
    q('Wie heisst die Kraft pro mm² Spanungsquerschnitt, die man aus der Tabelle oder mit dem Basiswert rechnet?', 'Spezifische Schnittkraft k_c',
      'k_c in N/mm². Dünne Späne brauchen pro mm² mehr Kraft als dicke.', { merk: 'k_c = k<sub>c1.1</sub> : h<sup>m<sub>c</sub></sup>' }),
    q('Wie heisst der Winkel zwischen der Hauptschneide und der gedrehten Oberfläche?', 'Einstellwinkel κ',
      'κ (kappa) beeinflusst Spanungsdicke h = f · sin κ, Spanbruch und Passivkraft. Nahe 90°: kleine Passivkraft, gut für dünne Wellen.'),
    q('Wie heisst die Kraft, die den Drehmeissel vom Werkstück wegdrückt und lange Wellen durchbiegt?', 'Passivkraft F_p',
      'Zusammen mit Schnittkraft F_c und Vorschubkraft F_f ergibt sie die Zerspankraft.', { bild: () => D.kraefte() }),
    q('Wie heisst die Rautiefe, die man aus Vorschub und Eckenradius berechnet?', 'Theoretische Rautiefe R_th',
      'R_th ≈ f² : (8 · r_ε). Sie entspricht etwa der gemittelten Rautiefe Rz.', { falle: 'f steht im Quadrat: doppelter Vorschub, vierfache Rautiefe.', bild: () => D.rautiefe({ f: 'f', r: 'r_ε', rth: 'R_th' }) }),
    q('Wie heisst die Zeit, in der das Werkzeug wirklich im Eingriff ist und Späne abnimmt?', 'Hauptnutzungszeit t_h',
      't_h = L · i : (n · f). L = Vorschubweg mit Anlauf und Überlauf.'),
    q('Wie heisst der Schneidstoff mit der grössten Zähigkeit, aber nur bis etwa 600 °C warmfest?', 'Schnellarbeitsstahl',
      'Kurzzeichen HS (HSS). Für Spiralbohrer, Formdrehmeissel, Gewindebohrer und stark wechselnde Schnittkräfte.', { bild: () => D.schneidstoffe('Schnellarbeitsstahl') }),
    q('Wie heisst der gesinterte Schneidstoff aus Wolframkarbid und Kobalt, der am häufigsten eingesetzt wird?', 'Hartmetall',
      'Kurzzeichen HW (unbeschichtet), HC (beschichtet). Warmhart bis etwa 1000 °C. Einteilung in P, M, K, N, S, H.', { bild: () => D.hauptgruppen() }),
    q('Wie heisst der Schneidstoff, der nach Diamant am härtesten ist und gehärteten Stahl schlichtet?', 'Kubisches Bornitrid',
      'Kurzzeichen CBN oder BN. Warmhart bis etwa 2000 °C. Hartdrehen statt Schleifen.'),
    q('Wie heisst die Schneide aus festgeschweissten Werkstoffteilchen, die bei kleiner Schnittgeschwindigkeit entsteht?', 'Aufbauschneide',
      'Sie verändert die Schneidengeometrie, erhöht die Schnittkraft und verschlechtert die Oberfläche. Abhilfe: v_c erhöhen, beschichtete Platten.'),
    q('Wie heisst der wassermischbare Kühlschmierstoff aus fein verteiltem Öl in Wasser?', 'Emulsion',
      'Gute Kühlwirkung, mittlere Schmierwirkung. Enthält immer Zusätze (Emulgatoren, Korrosionsschutz, Konservierung).', { falle: 'Schneidöl schmiert besser, kühlt aber weniger.' }),
    q('Wie heisst das Verfahren, bei dem nur wenige Milliliter Öl pro Stunde als Öl-Luft-Gemisch an die Schneide kommen?', 'Minimalmengenschmierung',
      'Abkürzung MMS (Tabellenbuch: MMKS). Werkstück, Späne und Maschine bleiben trocken, keine Entsorgung von Emulsion.'),
  ],
};
