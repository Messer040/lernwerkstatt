// Kapitel «Umformen und Schneiden» (Paket P47, 12.12.2026). Viertes Kapitel im Fach Fertigungstechnik.
// Quellen: Fachkunde Metall S. 111–130; Tabellenbuch Metall S. 379–391; Rechenbuch Metall S. 239–251; Normen-Auszug S. 199–204.
// Schnittqualität ISO 9013 / SN 214001 (Karte qualitaet, 17.12.2026): NA S. 199–204, TB S. 405.
// Vertiefung um60–um74 (22.12.2026): RB S. 288, 313–314, dazu FK S. 119–120 (Karte druck).
// Verwandt (nicht doppelt): gestreckte Länge und Ausgleichswert in Physik › Biegen; Werkstoffkennwerte R_e, R_m in Werkstofftechnik.
import type { Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../../mathe/formelsatz';
import { AUFGABEN } from './aufgaben';
import { VERTIEFEN } from './vertiefen';
import { ABWECHSLUNG } from './abwechslung';

const fo = (s: string) => eq(alsHtml(s));

export const umformen: Kapitel = {
  id: 'umformen',
  title: 'Umformen und Schneiden',
  kurz: 'Umformbereich, Kalt- und Warmumformen, Biegeverfahren, Mindestbiegeradius, Rückfederung, Biegefolge, Schmieden, Faserverlauf, Fliesspressen, Tiefziehen (Zuschnitt, Ziehverhältnis, Ziehspalt, Kräfte), Schneidkraft, Pressen, Schneidspalt, Schneidwerkzeuge, Streifenausnutzung, Strahlschneiden, Schnittqualität (ISO 9013, Wasserstrahl Q1–Q5)',
  formeln: [
    { name: 'Rückfederung', f: `${fo('α_1 = [α_2|k_R]')} &nbsp; ${fo('r_1 = k_R · (r_2 + 0,5 · s) − 0,5 · s')}`, g: 'α_1, r_1 am Werkzeug, α_2, r_2 am Werkstück, k_R = Rückfederungsfaktor aus der Tabelle (r_2 : s). Zuschnitt (gestreckte Länge): Physik › Biegen' },
    { name: 'Biegen mit verschiedenen Radien (90°)', f: fo('L = a + b + c − v_A − v_B'), g: 'a, b, c = Aussenmasse, v = Ausgleichswert für jeden Radius (Tabellenbuch S. 387). L auf ganze mm aufrunden. Biegewinkel α_2 = 180° − Öffnungswinkel β' },
    { name: 'Fliesspressen: Höhe der Hülse', f: fo('h_i = [D² · (h_0 − b)|D² − d²]'), g: 'Volumen bleibt gleich. D × h_0 = Platine, b = Bodendicke, d = D − 2 · w. Schmieden mit Grat: V_a = V_e · (1 + q)' },
    { name: 'Zuschnittdurchmesser (Zylinder ohne Rand)', f: fo('D = √(d² + 4 · d · h)'), g: 'Mit Rand: D = √(d_2² + 4 · d_1 · h), d_2 = Randdurchmesser. Fläche des Zuschnitts = Fläche des Ziehteils' },
    { name: 'Zuschnitt: Halbkugel und gestufter Zylinder', f: `${fo('D = √(d_1² + d_2²)')} &nbsp; ${fo('D = √(d_2² + 4 · (d_1 · h_1 + d_2 · h_2))')}`, g: 'Halbkugel mit Rand d_2 (ohne Rand: 1,414 · d_1). Gestufter Zylinder ohne Rand' },
    { name: 'Lage des Einspannzapfens', f: fo('x = [U_1 · a_1 + U_2 · a_2|U_1 + U_2]'), g: 'U = Umfang des Stempels, a = Abstand des Stempelschwerpunkts von der Bezugskante. Schwerpunkt unbekannt: x = Σ(ℓ · a) : Σℓ mit allen Schneidkanten' },
    { name: 'Presse mit einstellbarem Hub', f: fo('F_zul = [F_n · H|4 · √(H_e · h − h²)]'), g: 'H = grösster Hub, H_e = eingestellter Hub, h = Arbeitsweg (Blechdicke). Bedingungen: F ≤ F_zul und W ≤ W_D' },
    { name: 'Ziehverhältnis und Ziehstufen', f: `${fo('β_1 = [D|d_1]')} &nbsp; ${fo('β_2 = [d_1|d_2]')}`, g: 'd_1 = D : β_1, d_2 = d_1 : β_2 … bis d_n ≤ d. β_max aus der Tabelle (ohne Zwischenglühen)' },
    { name: 'Gesamtziehverhältnis', f: `${fo('β_ges = β_1 · β_2 · β_3')} &nbsp; ${fo('β_ges = [D|d_n]')}`, g: 'd_n = Stempeldurchmesser im letzten Zug. Jeder Zug muss unter seinem Höchstwert bleiben' },
    { name: 'Ziehspalt und Ziehring', f: `${fo('w = s + k · √(10 · s)')} &nbsp; ${fo('d_r = 2 · w + d_st')}`, g: 'k: Stahl 0,07, Aluminium 0,02, sonstige NE-Metalle 0,04. r_r = 0,035 · [50 + (D − d_st)] · √s, r_st = (4 … 5) · s' },
    { name: 'Tiefziehkraft', f: fo('F_Z = π · (d_1 + s) · s · R_m · 1,2 · [β − 1|β_max − 1]'), g: 'Niederhalterkraft F_N = π/4 · (D² − d_N²) · p, d_N = d_1 + 2 · (r_r + w); p: Stahl 2,5 N/mm²' },
    { name: 'Schneidkraft', f: `${fo('F = S · τ<sub>aB max</sub>')} &nbsp; ${fo('S = l · s')}`, g: 'τ_aB max ≈ 0,8 · R_m max, l = Länge der Schnittlinie, s = Blechdicke' },
    { name: 'Schneidarbeit und Arbeitsvermögen', f: `${fo('W = [2|3] · F · s')} &nbsp; ${fo('W_D = [F_n · H|15]')} &nbsp; ${fo('W_E = 2 · W_D')}`, g: 'F_n in kN, H und s in mm → N · m. Einsatz: F ≤ F_n und W ≤ W_D (Dauerhub) bzw. W ≤ W_E (Einzelhub)' },
    { name: 'Schneidspalt', f: `${fo('D = d + 2 · u')} &nbsp; ${fo('d = D − 2 · u')}`, g: 'Lochen: Stempel d = Sollmass, Schneidplatte D = d + 2 · u. Ausschneiden: Schneidplatte D = Sollmass, Stempel d = D − 2 · u. u aus der Tabelle (s, τ_aB)' },
    { name: 'Streifen', f: `${fo('B = b + 2 · a')} &nbsp; ${fo('V = ℓ + e')} &nbsp; ${fo('η = [R · A|V · B]')}`, g: 'a = Randbreite, e = Stegbreite, R = Anzahl Reihen, A = Fläche eines Teils. Rechenbuch: B = b + a_1 + a_2' },
  ],
  karten: [
    { id: 'grundlagen', title: 'Umformen: Grundlagen und Verfahren', ziel: 'Du erklärst, wo im Spannungs-Dehnungs-Diagramm umgeformt wird, unterscheidest Kalt- und Warmumformen und ordnest Verfahren und Maschinen zu.' },
    { id: 'biegen', title: 'Biegen: Verfahren, Mindestradius, Rückfederung', ziel: 'Du wählst das Biegeverfahren, liest den Mindestbiegeradius ab, rechnest Winkel und Radius am Werkzeug und planst ein Biegeteil.', hilfreich: ['grundlagen'] },
    { id: 'druck', title: 'Druckumformen: Schmieden und Fliesspressen', ziel: 'Du erkennst den Faserverlauf, liest den Schmiedebereich ab und rechnest Rohteil und Hülse mit gleichem Volumen.', hilfreich: ['grundlagen'] },
    { id: 'tiefziehen', title: 'Tiefziehen', ziel: 'Du rechnest Zuschnittdurchmesser, Ziehverhältnis und Ziehstufen, Ziehspalt, Tiefzieh- und Niederhalterkraft und erkennst Ziehfehler.', hilfreich: ['grundlagen'] },
    { id: 'schneidkraft', title: 'Schneidkraft und Pressen', ziel: 'Du rechnest Schneidkraft und Schneidarbeit und prüfst, ob eine Presse im Dauerhub reicht.' },
    { id: 'werkzeug', title: 'Schneidspalt und Schneidwerkzeuge', ziel: 'Du bestimmst den Schneidspalt, rechnest Stempel- und Plattenmasse und wählst Werkzeug und Führung.', hilfreich: ['schneidkraft'] },
    { id: 'streifen', title: 'Streifenmasse und Ausnutzung', ziel: 'Du rechnest Streifenbreite, Vorschub und Ausnutzungsgrad, ein- und zweireihig.' },
    { id: 'strahl', title: 'Strahlschneiden', ziel: 'Du unterscheidest Brenn-, Plasma-, Laser- und Wasserstrahlschneiden, wählst das passende Verfahren und rechnest die Schneidzeit.' },
    { id: 'qualitaet', title: 'Schnittqualität: ISO 9013 und Wasserstrahl', ziel: 'Du liest die Angabe ISO 9013-231 und «wasserstrahlgeschnitten Q3», rechnest u und Rz5, ordnest einen Messwert einem Bereich zu und liest Grenzabmasse ab.', hilfreich: ['strahl'] },
  ],
  erkl: {
    lesen: [
      'Werkzeuge im Schnitt sind schraffiert, das Blech ist stahlblau.',
      '<span class="cF">Magenta</span> sind Kräfte: Schneidkraft F, Tiefziehkraft F_Z, Niederhalterkraft F_N.',
      '<span class="cL">Blau</span> sind Längen: s, d, D, h, u, w, B, V.',
      '<span class="cV">Orange</span> sind Bewegungen und die Schneidarbeit.',
    ],
    alltag: 'Eine Getränkedose ist tiefgezogen, der Deckel einer Konservendose ist ausgeschnitten, ein Kleiderhaken ist gebogen.',
    falle: 'Beim Schneidspalt das Sollmass auf das falsche Werkzeug legen, R_m statt τ_aB max einsetzen, β falsch herum (d : D), Rückfederung falsch herum (α_2 · k_R statt α_2 : k_R), N · mm mit N · m verwechseln.',
    test: 'Zuerst klären: Biegen, Tiefziehen oder Schneiden? Dann Formel ohne Zahlen, Tabellenwert sauber ablesen, einsetzen, Einheit prüfen.',
  },
  aufgaben: [...AUFGABEN, ...VERTIEFEN, ...ABWECHSLUNG],
};
