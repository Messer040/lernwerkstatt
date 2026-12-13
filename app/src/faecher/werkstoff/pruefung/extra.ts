// Einträge für «Nachschlagen» und deren Bilder zum Kapitel «Werkstoffprüfung».
// Eigene Worte, kein Buchtext. Quellen: FK S. 397–408; TB S. 203–209; RB S. 114–119; NA S. 328–331.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';
import { UMWERTUNG } from './rechnen';

const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema: 'Werkstoffprüfung', art, titel, text, quelle: `${quelle}, 12.12.2026`, datum: '2026-12-12', kapitel: 'werkstoffpruefung', ...extra,
});

export const WISSEN: Wissen[] = [
  w('wp-aufgaben', 'begriff', 'Wozu Werkstoffprüfung?',
    'Drei Aufgaben: Kennwerte bestimmen (Festigkeit, Härte, Eignung für die Fertigung), fertige Teile auf Fehler prüfen (Risse, falsche Wärmebehandlung) und Schadensursachen finden. Statische Prüfungen: Last langsam oder konstant (Zug, Druck, Scheren, Härte). Dynamische Prüfungen: Last schlagartig oder wechselnd (Kerbschlag, Dauerschwingversuch, Betriebslasten).',
    'FK S. 397–398'),
  w('wp-zug', 'bild', 'Zugversuch und Zugprobe',
    'Eine genormte Probe wird in der Universalprüfmaschine langsam bis zum Bruch gezogen. Gemessen: Kraft F und Verlängerung ΔL. Rundprobe als Proportionalstab L_0 = 5 · d_0, z. B. DIN 50125 – A10x50 (Form A, d_0 = 10 mm, L_0 = 50 mm). Bis zur Höchstkraft dehnt sich die Probe gleichmässig, dann schnürt sie sich ein und reisst.',
    'FK S. 398, TB S. 205, RB S. 114', { bild: 'wp-zugprobe', formel: 'R_m = F_m : S_0' }),
  w('wp-kennwerte', 'formel', 'Kennwerte des Zugversuchs',
    'S_0 = π · d_0² : 4. Streckgrenze R_e = F_e : S_0, Zugfestigkeit R_m = F_m : S_0, Bruchdehnung A = (L_u − L_0) : L_0 · 100 %, Brucheinschnürung Z = (S_0 − S_u) : S_0 · 100 %, Streckgrenzenverhältnis V_s = R_e : R_m (normalgeglüht 0,5 … 0,7, vergütet 0,7 … 0,95). Formelzeichen: FK σ_z und ε, TB/RB R und e (bisher σ_z und ε). Beispiel RB: d_0 = 8 mm, F_m = 22 620 N → R_m = 450 N/mm².',
    'FK S. 398–399, TB S. 205, RB S. 114–115'),
  w('wp-diagramm', 'bild', 'Spannungs-Dehnungs-Diagramm',
    'Gerader Anfang: elastisch (Hooke). Waagrechter Teil bei R_e: Die Probe streckt sich ohne mehr Kraft (nur bei Baustahl). Bis R_m: gleichmässige Dehnung mit Verfestigung. Danach Einschnürung bis zum Bruch. A ist die bleibende Dehnung: Parallele zur Anfangsgeraden vom Bruchpunkt auf die Dehnungsachse.',
    'FK S. 398–399, RB S. 115, 117', { bild: 'wp-diagramm' }),
  w('wp-rp02', 'bild', '0,2-%-Dehngrenze R_p0,2',
    'Ersatz für R_e bei Werkstoffen ohne ausgeprägte Streckgrenze (Al, Cu, vergüteter Stahl). Spannung, bei der nach Entlastung 0,2 % Dehnung bleiben. Vorgehen: ΔL_p0,2 = 0,2 % · L_0 : 100 % rechnen, Parallele zur Anfangsgeraden ab ΔL_p0,2 zeichnen, Schnittpunkt mit der Kurve gibt F_p0,2, dann R_p0,2 = F_p0,2 : S_0. RB-Beispiel: L_0 = 50 mm → 0,1 mm, F = 20 kN, R_p0,2 = 254,6 N/mm².',
    'FK S. 399, RB S. 115–116', { bild: 'wp-rp02' }),
  w('wp-hooke', 'formel', 'Hooke’sches Gesetz und E-Modul',
    'Im elastischen Bereich: R = E · e (e als Zahl; FK schreibt σ_z = E · ε). Daraus ΔL = F · L_0 : (S_0 · E). E ist die Steigung der Anfangsgeraden und ein Mass für die Steifigkeit. E in N/mm²: Stahl und Stahlguss 210 000, EN-GJL-150 85 000, EN-GJL-300 125 000, Ti-Legierung 120 000, Al 72 000, Al-Legierung 70 000, Cu 125 000, Cu-Legierung 90 000, Glas 56 000. Bei Federn gilt F = R · s (Federrate R).',
    'RB S. 117–118, FK S. 399', { bild: 'wp-zugstab' }),
  w('wp-kerb', 'bild', 'Kerbschlagbiegeversuch nach Charpy',
    'Pendelhammer schlägt eine gekerbte Probe (55 × 10 × 10 mm, U- oder V-Kerb) mit einem Schlag durch. Verbrauchte Arbeit = Mass für die Zähigkeit, auch bei tiefer Temperatur. Angabe: KV 2 150 = 71 J (V-Kerb, Finne R = 2 mm, Pendel 150 J, 71 J verbraucht); ohne Pendelangabe 300 J. Aus den Höhen: W = m · g · (h_1 − h_2).',
    'FK S. 400, TB S. 206', { bild: 'wp-pendel' }),
  w('wp-dauer', 'bild', 'Dauerfestigkeit und Wöhlerkurve',
    'Wechselnd belastete Teile können weit unter R_e brechen (Dauerbruch: Anriss, Rastlinien, Restbruch). Dauerschwingversuch: rund 10 Proben mit sinkendem Spannungsausschlag σ_A bis zum Bruch oder 10⁷ Lastwechsel. Die Wöhlerkurve wird ab etwa 10⁶ waagrecht: σ_D. Darunter dauerfest, darüber zeitfest. Umlaufbiegeversuch: W = π · d³ : 32, F = L_a · W : l. Gestaltfestigkeit = Dauerfestigkeit am echten Bauteil.',
    'FK S. 405–406, TB S. 206', { bild: 'wp-woehler' }),
  w('wp-brinell', 'formel', 'Härteprüfung nach Brinell',
    'Hartmetallkugel (D = 1, 2,5, 5, 10 mm) mit F eindrücken, Eindruck d = (d_1 + d_2) : 2 messen. HBW = 0,204 · F : (π · D · (D − √(D² − d²))). Bedingungen: 0,24 · D ≤ d ≤ 0,6 · D, Probendicke ≥ 8 · h, Randabstand ≥ 2,5 · d, metallisch blank. Beanspruchungsgrad 0,102 · F : D²: Stahl 30, Gusseisen 10/30, Cu 5/10/30, Leichtmetall 2,5 … 15. Nur für weiche bis mittelharte Werkstoffe (bis 650 HBW). Angabe 350 HBW 10/3000.',
    'TB S. 207, FK S. 402–403, NA S. 328', { bild: 'wp-brinell' }),
  w('wp-vickers', 'formel', 'Härteprüfung nach Vickers',
    'Diamantpyramide mit 136° Spitzenwinkel, Diagonalen d_1 und d_2 messen. HV = 0,1891 · F : d² (FK: 0,189). Prüfkraft = Kraftzahl · 9,80665 N: HV 100 = 980,7 N, HV 30 = 294,2 N, HV 10 = 98,07 N, HV 1 = 9,807 N. Kleinlast HV 0,2 … HV 5, Mikrohärte unter 2 N (Gefügeteile). Universell für weiche bis sehr harte Werkstoffe und dünne Schichten. Bis etwa 350 gleiche Zahl wie Brinell. Angabe 540 HV 1/20.',
    'TB S. 208, FK S. 401, NA S. 329', { bild: 'wp-vickers' }),
  w('wp-rockwell', 'formel', 'Härteprüfung nach Rockwell',
    'Ablauf: Prüfvorkraft F_0 = 98 N (Bezugsebene), Prüfzusatzkraft F_1 dazu, wieder weg; die bleibende Eindringtiefe h gibt den Wert. HRA, HRC = 100 − h : 0,002 mm (Diamantkegel 120°, HRC: F_1 = 1373 N, 20 … 70 HRC, gehärteter Stahl). HRBW, HRFW = 130 − h : 0,002 mm (Hartmetallkugel ⌀1,5875 mm, weicher Stahl, NE-Metalle). Wert direkt am Gerät. Angabe: 60 HRC.',
    'TB S. 208, FK S. 402, NA S. 329', { bild: 'wp-rockwell' }),
  w('wp-verfahren', 'merksatz', 'Härteprüfverfahren im Vergleich',
    'Brinell: Kugel, Eindruckdurchmesser, weich bis mittelhart, grobe Gefüge (Guss). Vickers: Pyramide, Diagonale, universell, dünne Schichten. Rockwell: Kegel oder Kugel, Eindringtiefe, schnell mit direkter Anzeige. Martens HM = F : (26,43 · h²): Kraft und Tiefe laufend, alle Werkstoffe. Mobile Geräte (UCI, Rückprall) für grosse Teile vor Ort. Shore: Gummi, Kunststoff.',
    'FK S. 403–404, TB S. 203–204, 209'),
  w('wp-umwertung', 'bild', 'Härte umwerten',
    'Nur wenn das verlangte Verfahren nicht geht. Die Werte sind Näherungen (DIN EN ISO 18265). Faustformel unlegierter Stahl: R_m ≈ 3,5 · HBW. Beispiele: 200 HV ≈ 190 HBW ≈ 640 N/mm²; 400 HV ≈ 40,8 HRC; 800 HV ≈ 64 HRC.',
    'TB S. 209, NA Tab. 330/1, FK S. 403–404', { bild: 'wp-umwertung' }),
  w('wp-zfp', 'bild', 'Zerstörungsfreie Prüfung',
    'Eindringverfahren (rot/weiss oder fluoreszierend unter UV): feinste Risse an der Oberfläche, alle Werkstoffe. Magnetpulver: Risse an und knapp unter der Oberfläche, nur magnetisierbare Teile. Ultraschall: Fehler im Innern, mit Lage und Grösse, auch Wanddicken. Röntgen: Stahl bis 80 mm, Al bis 400 mm, Fehler hell. Gamma (z. B. Cobalt 60): Stahl bis 200 mm. Strahlenprüfung nur durch Fachpersonal.',
    'FK S. 406–407, TB S. 204', { bild: 'wp-ultraschall' }),
  w('wp-techno', 'begriff', 'Technologische Prüfungen und Metallografie',
    'Biege- und Faltversuch (Umformvermögen, Schweissnähte), Hin- und Herbiegeversuch (Bleche, Bänder), Tiefungsversuch nach Erichsen (Tiefziehfähigkeit, Kennwert IE), Stauchversuch (Niete, Schrauben: bis 1/3 der Höhe ohne Riss), Ausbreitversuch (Schmiedbarkeit: 1,5-fache Breite). Metallografie: Schliffbild (Gefüge), Faserverlauf, Baumann-Abdruck (P und S, Seigerungen).',
    'FK S. 397, 407, TB S. 204'),
];

/** Bildname (Feld `bild` im Wissen) → Funktion. */
export const BILDER: Record<string, () => SVGSVGElement> = {
  'wp-zugprobe': () => B.zugprobe({ d0: 10, L0: 50, Lu: 63 }),
  'wp-diagramm': () => B.sigmaEps({ k: { Re: 260, Rm: 420, A: 27, eM: 16.7, E: 210000 }, xMax: 35, yMax: 500, zeigen: ['Re', 'Rm', 'A'], werte: true, name: 'S235JR', bereiche: false }),
  'wp-rp02': () => B.kvAusschnitt({ S0: Math.PI * 25, L0: 50, E: 205000, Rp: 20000 / (Math.PI * 25), n: 10, fMax: 25, xMax: 0.25, xStep: 0.05, fStep: 5, parallel: true, punkt: true }),
  'wp-zugstab': () => B.zugstab({ d: 'd', L0: 'L_0', dL: 'ΔL', F: 'F' }),
  'wp-pendel': () => B.pendel({ h1: 'h_1', h2: 'h_2', m: 'm', kerb: 'V' }),
  'wp-woehler': () => B.woehler({ Re: 600, sD: 180, ND: 1e6 }, { zeigeD: true }),
  'wp-brinell': () => B.brinell(),
  'wp-vickers': () => B.vickers(),
  'wp-rockwell': () => B.rockwell(),
  'wp-umwertung': () => B.umwertTabelle(UMWERTUNG.filter((z) => [200, 400, 600, 800].includes(z[1]))),
  'wp-ultraschall': () => B.ultraschall({ dicke: '50 mm', xRueck: 8, xFehler: 3, fehlerTiefe: 3 / 8 }),
};
