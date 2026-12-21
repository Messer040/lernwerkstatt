// Kapitel «Fall-Aufgaben: Baugruppen durchrechnen» (A13, 21.12.2026).
// Eine Baugruppe durch mehrere Kapitel: Drehmoment, Umfangskraft, Passfeder, Lager, Passung, Übersetzung, Leistung.
// Die Einzelthemen stehen in den Kapiteln «Welle-Nabe», «Lagerarten», «Übersetzung» und «Passungen».
import type { Kapitel } from '../../../core/types';
import { eq, f, l, m, v } from '../../../core/text';
import { AUFGABEN } from './aufgaben';

export const fallAufgaben: Kapitel = {
  id: 'fall-aufgaben',
  title: 'Fall-Aufgaben: Baugruppen durchrechnen',
  kurz: 'Eine Baugruppe vom Motor bis zum Lager: Drehmoment, Umfangskraft, Passfeder, Lager, Passung, Übersetzung, Leistung. Jede Antwort braucht man im nächsten Schritt.',
  formeln: [
    { name: 'Drehmoment aus Leistung', f: eq(`${m('M')} = 9550 · P : ${v('n')}`), g: 'M in N·m, P in kW, n in 1/min' },
    { name: 'Umfangskraft', f: eq(`${f('F_u')} = 2 · ${m('M')} : ${l('d')}`), g: 'M in N·mm, d in mm → F_u in N' },
    { name: 'Passfeder: tragende Länge', f: eq(`${l('l_tr')} = ${f('F_u')} : (p_zul · (h − t_1))`), g: 'Form A: l = l_tr + b, dann nächste Nennlänge (Tabellenbuch)' },
    { name: 'Zulässige Flächenpressung', f: eq('p_zul = R_e : v'), g: 'v Sicherheitszahl' },
    { name: 'Lager Reihe 62', f: '62xx: d = xx · 5', g: 'ab Kennzahl 04, z. B. 6208 → d = 40 mm' },
    { name: 'Lagersitz', f: 'Umfangslast → fester Sitz (z. B. k6) · Punktlast → loser Sitz (z. B. H7)', g: 'Dreht die Welle und steht die Last, hat der Innenring Umfangslast' },
    { name: 'Übersetzung und Drehmoment', f: eq(`i = z_2 : z_1 · ${m('M_2')} = ${m('M_1')} · i · η`), g: 'n_1 = n_2 · i' },
    { name: 'Trommel', f: eq(`${m('M_T')} = ${f('F_G')} · d_T : 2 · ${v('n_T')} = ${v('v')} : (π · d_T)`), g: 'v in m/min, d_T in m' },
    { name: 'Zahnnormalkraft', f: eq(`${f('F_n')} = ${f('F_u')} : cos 20°`), g: 'Eingriffswinkel 20°. F_n belastet die Welle quer' },
    { name: 'Lagerkräfte', f: `${eq('ΣM↻ = ΣM↺')} · ${eq('↑F = ↓F')}`, g: 'Drehpunkt in einem Lager, z. B. A: F_B · l = F_n · a, dann F_A = F_n − F_B' },
    { name: 'Biegemoment unter dem Rad', f: eq(`${m('M_b')} = ${f('F_A')} · ${l('a')}`), g: 'Kontrolle: F_B · (l − a)' },
    { name: 'Reibschluss (Kupplung)', f: eq(`${f('F_V erf')} = ν · ${f('F_Q')} : μ`), g: 'F_Q = 2 · M : D_L am Lochkreis. Dann durch die Anzahl Schrauben teilen (Tabellenbuch S. 230)' },
    { name: 'Leistung', f: eq(`P = ${m('M')} · 2 · π · ${v('n')} : 60 = ${f('F')} · ${v('v')}`), g: 'P in W, M in N·m, n in 1/min, v in m/s' },
  ],
  karten: [
    { id: 'antrieb', title: 'Antriebswelle: Motor, Passfeder, Lager, Passung', ziel: 'Du rechnest eine Antriebswelle vom Motor bis zum Lagersitz durch und wählst Passfeder, Lager und Toleranz aus dem Tabellenbuch.' },
    { id: 'getriebe', title: 'Getriebewelle: Zahnkraft, Lagerkräfte, Biegemoment', ziel: 'Du rechnest vom Drehmoment über die Zahnkraft zu den Lagerkräften und zum grössten Biegemoment.', hilfreich: ['antrieb'] },
    { id: 'kupplung', title: 'Scheibenkupplung: Reibung und Schrauben', ziel: 'Du bestimmst aus dem Drehmoment die nötige Vorspannkraft und wählst Schraube und Anziehdrehmoment aus dem Tabellenbuch.', hilfreich: ['antrieb'] },
    { id: 'winde', title: 'Hubwerk: Last, Trommel, Getriebe, Motor', ziel: 'Du gehst von der Last über Trommel und Zahnradstufe bis zur Motorleistung und wählst den Normmotor.' },
  ],
  begriffe: [
    { wort: 'Kraftfluss', erkl: 'Weg des Drehmoments durch die Bauteile: Motor → Kupplung → Welle → Passfeder → Nabe → Kettenrad.', frage: 'Wie heisst der Weg, den das Drehmoment vom Motor bis zum Abtrieb durch die Bauteile nimmt?' },
    { wort: 'Normmotor', erkl: 'Elektromotor mit genormter Leistung (z. B. 1,1 – 1,5 – 2,2 – 3 – 4 kW). Man wählt die nächste Normleistung über dem Bedarf.', frage: 'Wie heisst ein Elektromotor mit genormter Leistungsstufe, aus der man die nächstgrössere wählt?' },
  ],
  erkl: {
    lesen: [
      'Grün: Drehmomente. Magenta: Kräfte. Blau: Längen und Durchmesser. Orange: Drehzahlen, Leistung und Geschwindigkeit.',
      'Schraffiert: geschnittene Teile (Nabe, Lagerringe). Die Welle ist nicht geschnitten.',
      'Getriebeschema: Zahnrad als Rechteck, Teilkreis als Strichpunktlinie, Lager als Kasten mit Kreuz.',
    ],
    alltag: 'Ein Velo ist eine Fall-Aufgabe: Deine Kraft am Pedal wird zum Drehmoment, die Kette überträgt es, das Ritzel übersetzt, das Hinterrad wandelt es wieder in eine Kraft auf der Strasse.',
    falle: 'Einen Zwischenwert falsch übernehmen: Ein Fehler in a) zieht sich durch die ganze Kette. Prüfe jeden Zwischenwert grob, bevor du weiterrechnest.',
    test: 'Immer in der Reihenfolge des Kraftflusses rechnen. Jede Grösse mit Formel, Zahlen und Einheit. Am Schluss eine Kontrolle (z. B. P = F · v : η).',
  },
  aufgaben: AUFGABEN,
};
