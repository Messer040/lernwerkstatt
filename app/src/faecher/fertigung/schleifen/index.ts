// Kapitel «Schleifen» (22.12.2026). Quellen: Rechenbuch Metall S. 225–228, 286; Tabellenbuch Metall S. 351–356; Fachkunde Metall S. 200–219.
// Verwandt (nicht doppelt): Umfangsgeschwindigkeit und Höchstdrehzahl einer Schleifscheibe als Einstieg in Physik › Bewegungen.
import type { Kapitel } from '../../../core/types';
import { eq } from '../../../core/text';
import { alsHtml } from '../../mathe/formelsatz';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';

const fo = (s: string) => eq(alsHtml(s));

export const schleifen: Kapitel = {
  id: 'schleifen',
  title: 'Schleifen',
  kurz: 'Schleifscheibe, Körnung, Härte, Bindung, Schleifverfahren, Geschwindigkeitsverhältnis q, Farbstreifen, Hauptnutzungszeit, Sicherheit, Abrichten, Honen, Läppen',
  formeln: [
    { name: 'Schnittgeschwindigkeit der Scheibe', f: `${fo('v_c = π · d_s · n_s')} &nbsp; ${fo('n_s = [v_c|π · d_s]')}`, g: '<b>v_c in m/s!</b> d_s in m, n_s in 1/min. m/s · 60 = m/min' },
    { name: 'Werkstückgeschwindigkeit', f: `${fo('v_w = π · d_1 · n')} &nbsp; ${fo('v_w = L · n_H')}`, g: '<b>v_w in m/min!</b> Links Rundschleifen, rechts Planschleifen. d_1 = Ausgangsdurchmesser, n_H = Hubzahl je Minute' },
    { name: 'Geschwindigkeitsverhältnis', f: fo('q = [v_c|v_w]'), g: 'Beide in m/min einsetzen. Ohne Einheit, meist 30 bis 130. Grosses q: dünne Späne, mehr Wärme' },
    { name: 'Rundschleifen: Vorschubweg', f: `${fo('L = l − [1|3] · b_s')} &nbsp; ${fo('L = l − [2|3] · b_s')}`, g: 'Links ohne Ansatz, rechts mit Ansatz. b_s = Scheibenbreite, Überlauf l_u = b_s : 3' },
    { name: 'Rundschleifen: Anzahl Schnitte', f: fo('i = [d_1 − d|2 · a_p] + 2'), g: '2 Schnitte zum Ausfeuern (ohne Zustellung). Innen: d − d_1. Auf ganze Schnitte aufrunden' },
    { name: 'Rundschleifen: Hauptnutzungszeit', f: fo('t_h = [L · i|n · f]'), g: 'f = Vorschub je Umdrehung. Schruppen 2/3 bis 3/4 · b_s, Schlichten 1/4 bis 1/2 · b_s' },
    { name: 'Planschleifen: Wege', f: `${fo('L = l + 2 · l_a')} &nbsp; ${fo('B = b − [1|3] · b_s')} &nbsp; ${fo('B = b − [2|3] · b_s')}`, g: 'l_a ≈ 0,04 · l. B ohne Ansatz (1/3) und mit Ansatz (2/3)' },
    { name: 'Planschleifen: Schnitte und Hubzahl', f: `${fo('i = [t|a_p] + 2')} &nbsp; ${fo('n_H = [v_w|L]')}`, g: 't = Schleifzugabe, + 2 zum Ausfeuern. L in m, v_w in m/min' },
    { name: 'Planschleifen: Hauptnutzungszeit', f: fo('t_h = [i|n_H] · ([B|f] + 1)'), g: 'f = Quervorschub je Hub. Schruppen 2/3 bis 4/5 · b_s, Schlichten 1/2 bis 2/3 · b_s' },
    { name: 'Honen', f: `${fo('v_c = √[v_a² + v_u²]')} &nbsp; ${fo('tan [α|2] = [v_a|v_u]')} &nbsp; ${fo('p = [F_r|n · b · l]')}`, g: 'v_a axial, v_u am Umfang, α = Überschneidungswinkel. Hier v_c in m/min' },
  ],
  karten: [
    { id: 'scheibe', title: 'Die Schleifscheibe', ziel: 'Du kennst Korn, Bindung und Poren, liest die Bezeichnung und wählst Schleifmittel, Körnung und Härte.' },
    { id: 'verfahren', title: 'Schleifverfahren', ziel: 'Du erkennst sechs Schleifverfahren, wählst das passende und planst Vor-, Fertig- und Feinschleifen.' },
    { id: 'schnitt', title: 'Schnittdaten und Drehzahl', ziel: 'Du rechnest mit v_c in m/s und v_w in m/min, bestimmst q und prüfst die Scheibe mit dem Farbstreifen.', hilfreich: ['scheibe'] },
    { id: 'zeit', title: 'Hauptnutzungszeit', ziel: 'Du bestimmst L, B, die Schnitte mit Ausfeuern, die Hubzahl und t_h beim Rund- und Planschleifen.', hilfreich: ['verfahren', 'schnitt'] },
    { id: 'sicherheit', title: 'Sicherheit, Abrichten, Schleiffehler', ziel: 'Du spannst eine Scheibe sicher auf, richtest sie ab und behebst Schleiffehler.', hilfreich: ['scheibe'] },
    { id: 'honen', title: 'Honen und Läppen', ziel: 'Du unterscheidest Honen und Läppen an den Spuren und rechnest v_c, Winkel und Zustellkraft beim Honen.' },
  ],
  erkl: {
    lesen: [
      'Gepunktet ist die Schleifscheibe. Hellblau ist das Werkstück.',
      '<span class="cV">Orange</span>: Geschwindigkeiten, Drehsinn und Vorschub. v_c gehört zur Scheibe, v_w zum Werkstück.',
      '<span class="cL">Blau</span>: Längen wie L, B, b_s und l_u.',
      'Strich-Zweipunktlinie: Anfangs- und Endlage der Scheibe.',
    ],
    alltag: 'Wie Schleifpapier auf Holz: Grobes Papier trägt viel ab, feines macht glatt. Reibst du zu fest und zu lange an einer Stelle, wird das Holz heiss und braun.',
    falle: 'v_c steht in m/s, v_w in m/min. Zuerst v_c mal 60 rechnen, sonst ist q sechzigmal zu klein. Und: Beim Rundschleifen durch 2 · a_p teilen, beim Planschleifen nur durch a_p.',
    test: 'Zuerst: rund oder eben, mit oder ohne Ansatz? Dann L (und B), i aufrunden und + 2 zum Ausfeuern, n oder n_H, zuletzt t_h.',
  },
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
