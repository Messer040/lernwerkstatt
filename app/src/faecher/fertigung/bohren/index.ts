// Kapitel «Bohren, Senken, Reiben» (Paket P43, 11.12.2026). Zweites Kapitel im Fach Fertigungstechnik.
// Quellen: Rechenbuch Metall S. 220–224, 284; Tabellenbuch Metall S. 343–350; Fachkunde Metall S. 144–155.
// Gemeinsame Rechenfunktionen (n, v_c, Drehzahlstufe, t_h, k_c) kommen aus dem Kapitel «Drehen».
// Aufgaben bo45–bo58 (Gewinde, Gewindefräsen, Tieflochbohren, Aufbohren, 22.12.2026): gewinde.ts.
// Verwandt (nicht doppelt): Gewindekernloch in Zeichnungstechnik › Gewinde, Zentrierbohrungen in Zeichnungstechnik › Werkstückelemente.
import type { Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../../mathe/formelsatz';
import { AUFGABEN } from './aufgaben';
import { GEWINDE_AUFGABEN } from './gewinde';
import { ABWECHSLUNG } from './abwechslung';

const fo = (s: string) => eq(alsHtml(s));

export const bohren: Kapitel = {
  id: 'bohren',
  title: 'Bohren, Senken, Reiben',
  kurz: 'Spiralbohrer Typ N, H, W, Spitzenwinkel, Schnittdaten, Drehzahl, Schnittkraft und Leistung, Anschnitt, Hauptnutzungszeit, Senker, Reibahle, Gewinde bohren, formen und fräsen, Tieflochbohren, Aufbohren',
  formeln: [
    { name: 'Drehzahl und Vorschubgeschwindigkeit', f: `${fo('n = [v_c|π · d]')} &nbsp; ${fo('v_f = n · f')}`, g: 'n in 1/min, v_c in m/min, d in m (Werkzeugdurchmesser), f in mm je Umdrehung, v_f in mm/min' },
    { name: 'Spanungsdicke beim Bohren', f: `${fo('h = [f|2] · sin [σ|2]')} &nbsp; ${fo('f_z = [f|2]')}`, g: 'σ = Spitzenwinkel (sigma), f_z = Vorschub je Schneide (Spiralbohrer: 2 Schneiden)' },
    { name: 'Spanungsquerschnitt je Schneide', f: fo('A = [d · f|4]'), g: 'A in mm², d in mm, f in mm' },
    { name: 'Spezifische Schnittkraft', f: fo('k_c = [k<sub>c1.1</sub>|h<sup>m<sub>c</sub></sup>]'), g: 'Oder k_c direkt aus der Tabelle bei der Spanungsdicke h (Rechenbuch)' },
    { name: 'Schnittkraft je Schneide', f: fo('F_c = A · k_c · C_1 · C_2'), g: 'C_1 Schneidstoff: HSS 1,2, HM 1,0. C_2: mit Abstumpfung 1,3, ohne 1,0' },
    { name: 'Schnittleistung und Antriebsleistung', f: `${fo('P_c = [z · F_c · v_c|2]')} &nbsp; ${fo('P_1 = [P_c|η]')}`, g: 'z = 2 Schneiden. F_c wirkt in der Mitte der Schneide, darum v_c : 2. v_c in m/s einsetzen' },
    { name: 'Anschnitt', f: `${fo('l_s = [d|2 · tan (σ : 2)]')}`, g: 'Tabellenbuch: 80° → 0,6 · d; 118° → 0,3 · d; 130° → 0,23 · d; 140° → 0,18 · d. In der Schule auch «Anschnittlänge l_a»' },
    { name: 'Vorschubweg', f: `${fo('L = l + l_s + l_a + l_u')}`, g: 'Durchgangsbohrung (Bohren, Reiben). Grundloch: L = l + l_s + l_a. Senken: L = l + l_a. l_a = Anlauf, l_u = Überlauf' },
    { name: 'Hauptnutzungszeit', f: fo('t_h = [L · i|n · f]'), g: 't_h in min, i = Anzahl der Bohrungen' },
    { name: 'Reibzugabe (am Durchmesser)', f: fo('d_Vorbohren = d − Reibzugabe'), g: 'Tabellenbuch: Stahl 0,2 mm (bis 20 mm), 0,3 mm (über 20 mm); NE-Metalle 0,3 bzw. 0,4 mm' },
    { name: 'Gewindebohren', f: `${fo('d_Kernloch = d − P')} &nbsp; ${fo('v_f = n · P')}`, g: 'P = Steigung. Zum Gewindeformen grösser vorbohren (Tabellenbuch S. 344), z. B. M8: 7,45 statt 6,8 mm' },
    { name: 'Grundloch mit Gewinde', f: `${fo('t = b + e_1')} &nbsp; ${fo('e_2 = 0,625 · e_1')}`, g: 't = Tiefe der Kernlochbohrung ohne Spitze, b = nutzbare Gewindelänge, e_1 = Gewindeauslauf (Tabellenbuch S. 90), e_2 = kurzer Auslauf. Bohrspitze: 0,3 · d_k' },
    { name: 'Gewindefräsen', f: `${fo('n = [v_c|π · d]')} &nbsp; ${fo('v_f = n · f_z · z')}`, g: 'd = Fräserdurchmesser, z = Anzahl Schneiden. Ein Umlauf auf der Helix = eine Steigung P in Achsrichtung' },
    { name: 'Aufbohren', f: fo('d_vor ≥ 0,7 · D'), g: 'D = Durchmesser des Aufbohrers, d_vor = vorhandenes Loch (Fachkunde S. 149)' },
  ],
  karten: [
    { id: 'bohrer', title: 'Spiralbohrer und Bohrerwahl', ziel: 'Du benennst die Teile des Spiralbohrers, wählst Typ N, H oder W und den Spitzenwinkel und erkennst Schleiffehler.' },
    { id: 'schnittdaten', title: 'Schnittdaten und Drehzahl', ziel: 'Du liest v_c und f aus der Tabelle, rechnest n und v_f und wählst die Drehzahlstufe.', hilfreich: ['bohrer'] },
    { id: 'kraft', title: 'Schnittkraft und Leistung', ziel: 'Du rechnest h, A, k_c, F_c je Schneide, P_c und P_1 und prüfst, ob die Maschine reicht.', hilfreich: ['schnittdaten'] },
    { id: 'zeit', title: 'Anschnitt und Hauptnutzungszeit', ziel: 'Du rechnest den Anschnitt l_s, den Vorschubweg L für Durchgang und Grundloch und die Hauptnutzungszeit t_h.', hilfreich: ['schnittdaten'] },
    { id: 'senken', title: 'Senken', ziel: 'Du unterscheidest Planansenken, Planeinsenken und Profilsenken, kennst die Senkwinkel und rechnest t_h beim Senken.' },
    { id: 'reiben', title: 'Reiben', ziel: 'Du kennst Aufbau und Arten der Reibahle, bestimmst Reibzugabe und Vorbohrdurchmesser und planst die Arbeitsfolge einer Passbohrung.' },
    { id: 'gewinde', title: 'Gewinde bohren und formen', ziel: 'Du bestimmst Kernloch und Lochtiefe, wählst Gewindebohrer oder Gewindeformer, rechnest n, v_f und Zeit und findest Fehler im Arbeitsplan.', hilfreich: ['schnittdaten'] },
    { id: 'tief', title: 'Gewindefräsen, Tieflochbohren, Aufbohren', ziel: 'Du kennst den Ablauf beim Gewindefräsen, unterscheidest die Tiefbohrverfahren, planst eine Pilotbohrung und prüfst die Vorbohrung zum Aufbohren.', hilfreich: ['gewinde'] },
  ],
  erkl: {
    lesen: [
      'Der Bohrer dreht (orange Bogen) und fährt mit dem Vorschub f nach unten (oranger Pfeil).',
      '<span class="cL">Blau</span> sind Längen: d, l, l_s, l_a, l_u und der Vorschubweg L.',
      '<span class="cF">Magenta</span> ist die Schnittkraft F_c an jeder Schneide.',
      'Schraffiert ist das Werkstück im Schnitt. Gestrichelt: Endlage des Bohrers.',
    ],
    alltag: 'Wie mit dem Akkubohrer zu Hause: Ein dicker Bohrer muss langsamer drehen als ein dünner, sonst wird er heiss und stumpf.',
    falle: 'd in mm in n = v_c : (π · d) einsetzen, den Anschnitt l_s vergessen, beim Grundloch einen Überlauf dazuzählen, A = d · f : 2 statt : 4, bei P_c das «: 2» vergessen.',
    test: 'Zuerst Werkzeug und Bohrungsart klären (Durchgang, Grundloch, Senken). Dann Formel ohne Zahlen, einsetzen, Resultat mit Einheit.',
  },
  aufgaben: [...AUFGABEN, ...GEWINDE_AUFGABEN, ...ABWECHSLUNG],
};
