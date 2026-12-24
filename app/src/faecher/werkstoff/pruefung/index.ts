// Kapitel «Werkstoffprüfung» (Buchpaket P56, 12.12.2026).
// Quellen: FK S. 397–408; TB S. 203–209; RB S. 114–119; NA S. 328–331. Eigene Worte, kein Buchtext.
// Verweise statt Doppelung: σ_zul und Sicherheit → Kapitel «Festigkeitslehre rechnen», Belastungsfälle und Kerbwirkung → «Beanspruchung»,
// Federn (F = R · s) → Physik «Arbeit, Energie» und Maschinen «Federn», Kerbschlag-Symbole (J2, K2) → «Stahl und Gusseisen: Bezeichnungen».
import type { Begriff, Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN_AP } from './ap';
import * as B from './bilder';

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
const BS = { Re: 300, Rm: 480, A: 25, eM: 15.5, E: 210000 };

const BEGRIFFE: Begriff[] = [
  q('Wie heisst die Spannung, bei der sich eine Zugprobe ohne Anstieg der Kraft verlängert?', 'Streckgrenze R<sub>e</sub>', 'R<sub>e</sub> = F<sub>e</sub> : S<sub>0</sub>. Nur bei Werkstoffen mit ausgeprägtem Fliessbereich, z. B. Baustahl.',
    { bild: () => B.sigmaEps({ k: BS, xMax: 35, yMax: 600, zeigen: ['Re'] }), merk: 'Wichtigster Wert für die Festigkeitsrechnung zäher Werkstoffe.' }),
  q('Wie heisst die grösste Spannung im Zugversuch, berechnet mit der Höchstkraft und dem Anfangsquerschnitt?', 'Zugfestigkeit R<sub>m</sub>', 'R<sub>m</sub> = F<sub>m</sub> : S<sub>0</sub>. Höchster Punkt der Spannungs-Dehnungs-Kurve.',
    { falle: 'Immer mit S<sub>0</sub> rechnen, nicht mit dem eingeschnürten Querschnitt.' }),
  q('Wie heisst die bleibende Verlängerung nach dem Bruch in Prozent der Anfangsmesslänge?', 'Bruchdehnung A', 'A = (L<sub>u</sub> − L<sub>0</sub>) : L<sub>0</sub> · 100 %. Mass für die Zähigkeit.',
    { bild: () => B.zugprobe({ d0: 10, L0: 50, Lu: 62, kraefte: false }), falle: 'Kleinere L<sub>0</sub> gibt grössere A. Darum L<sub>0</sub> = 5 · d<sub>0</sub>.' }),
  q('Welcher Kennwert ersetzt die Streckgrenze bei Werkstoffen ohne ausgeprägte Streckgrenze?', '0,2-%-Dehngrenze R<sub>p0,2</sub>', 'Spannung, bei der nach dem Entlasten 0,2 % Dehnung bleiben. Bestimmt mit der Parallelen zur Anfangsgeraden.',
    { bsp: 'Aluminium, Kupfer, vergüteter Stahl' }),
  q('Wie heisst die Querschnittsabnahme an der Bruchstelle in Prozent?', 'Brucheinschnürung Z', 'Z = (S<sub>0</sub> − S<sub>u</sub>) : S<sub>0</sub> · 100 %.'),
  q('Wie heisst das Gesetz R = E · e im geraden Anfangsteil der Kurve?', 'Hooke’sches Gesetz', 'Spannung und Dehnung wachsen im gleichen Verhältnis. Die Verformung ist elastisch und geht ganz zurück.',
    { merk: 'ΔL = F · L<sub>0</sub> : (S<sub>0</sub> · E)' }),
  q('Wie heisst der Kennwert für die Steifigkeit eines Werkstoffs, die Steigung der Hooke-Geraden?', 'Elastizitätsmodul E', 'Stahl 210 000 N/mm², Aluminium 72 000 N/mm², Kupfer 125 000 N/mm² (RB S. 117).',
    { falle: 'E sagt nichts über die Festigkeit: Ein vergüteter und ein weicher Stahl haben fast den gleichen E-Modul.' }),
  q('Wie heisst der Versuch, bei dem ein Pendelhammer eine gekerbte Probe mit einem Schlag durchschlägt?', 'Kerbschlagbiegeversuch (Charpy)', 'Gemessen wird die verbrauchte Schlagenergie in J, z. B. KV 2 = 71 J. Mass für die Zähigkeit.',
    { bild: () => B.pendel({ h1: 'h_1', h2: 'h_2', kerb: 'V' }) }),
  q('Wie heisst die Spannung, unter der ein Werkstoff beliebig viele Lastwechsel ohne Bruch erträgt?', 'Dauerschwingfestigkeit σ<sub>D</sub>', 'Waagrechter Teil der Wöhlerkurve, bei Stahl ab etwa 10⁶ Schwingspielen.',
    { bild: () => B.woehler({ Re: 600, sD: 180, ND: 1e6 }, { zeigeD: true }) }),
  q('Wie heisst die Kurve aus vielen Dauerschwingversuchen, Spannungsausschlag über Schwingspielzahl?', 'Wöhlerkurve', 'Über σ<sub>D</sub>: zeitfest (Bruch nach N Schwingspielen). Darunter: dauerfest.'),
  q('Wie heisst der Bruch nach vielen Lastwechseln weit unter der Streckgrenze, mit Rastlinien?', 'Dauerbruch (Ermüdungsbruch)', 'Anriss, Dauerbruchfläche mit Rastlinien, Gewaltbruch-Restfläche.'),
  q('Wie nennt man den Widerstand eines Werkstoffs gegen das Eindringen eines Prüfkörpers?', 'Härte', 'Prüfungen nach Brinell (Kugel), Vickers (Pyramide), Rockwell (Kegel/Kugel, Tiefe), Martens.'),
  q('Bei welchem Härteprüfverfahren drückt eine Hartmetallkugel ein und man misst den Eindruckdurchmesser?', 'Brinell (HBW)', 'HBW = 0,204 · F : (π · D · (D − √(D² − d²))). Für weiche bis mittelharte Werkstoffe.',
    { bild: () => B.brinell(), bsp: '350 HBW 10/3000' }),
  q('Bei welchem Härteprüfverfahren drückt eine Diamantpyramide mit 136° ein und man misst die Diagonalen?', 'Vickers (HV)', 'HV = 0,1891 · F : d². Universell, auch dünne Schichten (Kleinlast, Mikrohärte).',
    { bild: () => B.vickers(), bsp: '540 HV 1/20' }),
  q('Bei welchem Härteprüfverfahren wird die bleibende Eindringtiefe gemessen und der Wert direkt angezeigt?', 'Rockwell (HRC, HRBW)', 'HRC = 100 − h : 0,002 mm mit Diamantkegel 120°, HRBW = 130 − h : 0,002 mm mit Kugel.',
    { bild: () => B.rockwell() }),
  q('Wie heisst die Grösse 0,102 · F : D², die bei Brinell für jede Werkstoffgruppe gleich sein muss?', 'Beanspruchungsgrad', 'Stahl 30, Gusseisen 10 oder 30, Leichtmetall 2,5 bis 15 (TB S. 207). Nur bei gleichem Grad sind die Werte vergleichbar.'),
  q('Wie heissen Prüfungen, bei denen das Bauteil nicht beschädigt wird und keine Probe nötig ist?', 'zerstörungsfreie Werkstoffprüfung', 'Eindringverfahren, Magnetpulver, Ultraschall, Röntgen- und Gammastrahlen.',
    { bild: () => B.zfp('magnet', { name: true }) }),
  q('Mit welchem Verfahren findet man Fehler im Innern und erkennt ihre Lage über Echos auf dem Bildschirm?', 'Ultraschallprüfung', 'Der Schallkopf sendet Wellen. Vorderwand, Rückwand und Fehler werfen Echos zurück.',
    { bild: () => B.ultraschall({ dicke: '50 mm', xRueck: 8, xFehler: 3, fehlerTiefe: 3 / 8 }) }),
];

export const werkstoffpruefung: Kapitel = {
  id: 'werkstoffpruefung',
  title: 'Werkstoffprüfung',
  kurz: 'Zugversuch (R_e, R_m, A, Z, R_p0,2), Spannungs-Dehnungs-Diagramm, E-Modul und Hooke, Kerbschlag, Dauerfestigkeit, Härteprüfung HB/HV/HRC, zerstörungsfreie Prüfung',
  formeln: [
    { name: 'Anfangsquerschnitt', f: eq('S_0 = π · d_0² : 4'), g: 'Proportionalstab L_0 = 5 · d_0 (TB S. 205). Zugprobe DIN 50125 – A10x50: Form A, d_0 = 10 mm, L_0 = 50 mm' },
    { name: 'Zugspannung', f: eq('R = F : S_0'), g: 'R nach TB S. 205 und RB S. 115. Bisheriges Zeichen (FK): σ_z. Immer mit dem Anfangsquerschnitt S_0' },
    { name: 'Streckgrenze, Zugfestigkeit', f: eq('R_e = F_e : S_0') + ' · ' + eq('R_m = F_m : S_0'), g: 'R_e nur bei ausgeprägter Streckgrenze (Baustahl), R_m = höchster Punkt der Kurve' },
    { name: '0,2-%-Dehngrenze', f: eq('R<sub>p0,2</sub> = F<sub>p0,2</sub> : S_0') + ' · ' + eq('ΔL<sub>p0,2</sub> = 0,2 % · L_0 : 100 %'), g: 'Parallele zur Anfangsgeraden im Abstand ΔL_p0,2, Schnittpunkt mit der Kurve = F_p0,2' },
    { name: 'Dehnung', f: eq('e = ΔL : L_0 · 100 %'), g: 'ΔL = L − L_0. e nach TB S. 205 und RB. Bisheriges Zeichen (FK): ε. In Hooke als Zahl einsetzen (0,1 % = 0,001)' },
    { name: 'Bruchdehnung', f: eq('A = (L_u − L_0) : L_0 · 100 %'), g: 'bleibende Dehnung nach dem Bruch. Kleinere L_0 → grössere A' },
    { name: 'Brucheinschnürung', f: eq('Z = (S_0 − S_u) : S_0 · 100 %'), g: 'S_u = kleinster Querschnitt nach dem Bruch' },
    { name: 'Streckgrenzenverhältnis', f: eq('V_s = R_e : R_m'), g: 'normalgeglüht 0,5 … 0,7, vergütet 0,7 … 0,95 (TB S. 205)' },
    { name: 'Hooke’sches Gesetz', f: eq('R = E · e') + ' · ' + eq('ΔL = F · L_0 : (S_0 · E)'), g: 'FK: σ_z = E · ε. E in N/mm²: Stahl 210 000, Al 72 000 (Al-Leg. 70 000), Cu 125 000, GJL-150 85 000, Ti-Leg. 120 000 (RB S. 117). Achtung: Bei Federn heisst R die Federrate (F = R · s)' },
    { name: 'Kerbschlagarbeit', f: eq('KV 2 150 = 71 J'), g: 'K = Kerbschlag, V/U = Kerbform, 2 = Finnenradius in mm, 150 = Arbeitsvermögen in J (ohne Angabe 300 J), 71 J verbraucht. Pendel: W = m · g · (h_1 − h_2)' },
    { name: 'Umlaufbiegeversuch', f: eq('W = π · d³ : 32') + ' · ' + eq('F = L_a · W : l'), g: 'L_a = Lastamplitude. Wöhlerkurve: Dauerschwingfestigkeit σ_D ab ca. 10⁶ … 10⁷ Lastwechseln' },
    { name: 'Brinellhärte', f: eq('HBW = 0,204 · F : (π · D · (D − √(D² − d²)))'), g: 'd = (d_1 + d_2) : 2. TB schreibt 0,204, FK 0,102 · 2 F. Gültig 0,24 · D ≤ d ≤ 0,6 · D, Dicke s ≥ 8 · h' },
    { name: 'Beanspruchungsgrad (Brinell)', f: eq('Grad = 0,102 · F : D²'), g: 'Stahl 30, Gusseisen < 140 HBW 10 / ≥ 140 HBW 30, Cu 5 / 10 / 30, Leichtmetall 2,5 … 15. F = Grad · D² · 9,80665 N' },
    { name: 'Vickershärte', f: eq('HV = 0,1891 · F : d²'), g: 'd = (d_1 + d_2) : 2, Pyramide 136°. FK rechnet mit 0,189. HV 30 → F = 30 · 9,80665 N = 294,2 N' },
    { name: 'Rockwellhärte', f: eq('HRC = 100 − h : 0,002 mm') + ' · ' + eq('HRBW = 130 − h : 0,002 mm'), g: 'h = bleibende Eindringtiefe. HRC: Diamantkegel 120°, F_0 = 98 N, F_1 = 1373 N. HRBW: Kugel ⌀1,5875 mm' },
    { name: 'Härteangabe', f: eq('350 HBW 10/3000') + ' · ' + eq('540 HV 1/20') + ' · ' + eq('60 HRC'), g: 'Wert, Verfahren, (Kugel-⌀), Kraftzahl in kgf (· 9,80665 = N), Einwirkdauer nur wenn nicht 10 … 15 s' },
    { name: 'Härte und Festigkeit', f: eq('R_m ≈ 3,5 · HBW'), g: 'unlegierter Stahl (FK S. 403). Genauer: Umwertungstabelle TB S. 209 / NA Tab. 330/1, z. B. 800 HV ≈ 64 HRC' },
    { name: 'Ultraschall: Fehlertiefe', f: eq('Tiefe = Dicke · x_F : x_R'), g: 'x_F, x_R = Lage von Fehler- und Rückwandecho auf dem Bildschirm' },
  ],
  karten: [
    { id: 'zug', title: 'Zugversuch', ziel: 'Du kennst Ablauf und Probe und rechnest S_0, R_e, R_m, A, Z und V_s aus Messwerten.' },
    { id: 'diagramm', title: 'Spannungs-Dehnungs-Diagramm', ziel: 'Du liest R_e, R_m und A ab, bestimmst R_p0,2 mit der Parallelen und erkennst Werkstoffe an ihrer Kurve.', hilfreich: ['zug'] },
    { id: 'hooke', title: 'E-Modul und Hooke', ziel: 'Du rechnest mit R = E · e Spannung, Dehnung, E-Modul und elastische Verlängerung.', hilfreich: ['zug'] },
    { id: 'kerb', title: 'Kerbschlag und Dauerfestigkeit', ziel: 'Du liest Kerbschlag-Angaben, rechnest die Schlagarbeit und deutest die Wöhlerkurve und Dauerbrüche.' },
    { id: 'haerte', title: 'Härteprüfung rechnen', ziel: 'Du rechnest Brinell-, Vickers- und Rockwellhärte und prüfst, ob eine Brinellprüfung gültig ist.' },
    { id: 'angabe', title: 'Härteangabe, Verfahren, Umwertung', ziel: 'Du liest Härteangaben, wählst das passende Verfahren und wertest mit der Tabelle um.', hilfreich: ['haerte'] },
    { id: 'zfp', title: 'Zerstörungsfreie und technologische Prüfung', ziel: 'Du wählst Eindring-, Magnetpulver-, Ultraschall- oder Strahlenprüfung und kennst technologische Prüfungen und Metallografie.' },
  ],
  erkl: {
    lesen: [
      'Kräfte sind magenta, Längen und Durchmesser blau, Spannungskurven violett.',
      'Im Diagramm: waagrechte Achse Dehnung oder Verlängerung, senkrechte Achse Spannung oder Kraft.',
      'Gestrichelte Linien zeigen, wo ein Kennwert abgelesen wird.',
      'Bei Härtebildern: links der Schnitt mit Prüfkörper, rechts der Eindruck von oben.',
    ],
    alltag: 'Bevor ein Kranhaken oder eine Schraube eingebaut wird, prüft das Labor Proben aus derselben Charge: Zugversuch für die Festigkeit, Härteprüfung für die Wärmebehandlung, Ultraschall für innere Fehler.',
    falle: 'Spannungen immer mit dem Anfangsquerschnitt S₀ rechnen. Dehnung im Hooke’schen Gesetz als Zahl einsetzen, nicht in %. Bei der Härte die Diagonale bzw. den Durchmesser als Mittelwert bilden.',
    test: 'R_e = F_e : S_0, R_m = F_m : S_0, A = (L_u − L_0) : L_0 · 100 %, R = E · e (FK: σ_z = E · ε), HBW mit 0,204 · F, HV = 0,1891 · F : d², HRC = 100 − h : 0,002.',
  },
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN, ...AUFGABEN_AP, ...ABWECHSLUNG],
};
