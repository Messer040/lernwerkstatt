// Einträge für «Nachschlagen» und deren Bilder zum Kapitel «Schleifen» (22.12.2026). Eigene Worte, nur Zahlenwerte aus den Büchern.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';
import { FK, RB, TB } from './helfer';

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `sf-${id}`, thema, art, titel, text, kapitel: 'schleifen', quelle: `${quelle}, 22.12.2026`, datum: '2026-12-22', ...o,
});
const T1 = 'Schleifen: Scheibe und Verfahren', T2 = 'Schleifen: Rechnen', T3 = 'Schleifen: Sicherheit', T4 = 'Honen und Läppen';

export const WISSEN: Wissen[] = [
  w('bezeichnung', T1, 'merksatz', 'Schleifscheibe: Bezeichnung lesen', 'Reihenfolge: Form und Randform – D x T x H – Schleifmittel / Körnung, Härtegrad, Gefüge, Bindung – höchste Geschwindigkeit. Beispiel 1 N-300 x 50 x 76,2 – A/F 36 L 5 V – 50: gerade Scheibe, ⌀300, 50 breit, Bohrung 76,2, Korund, Körnung 36, Härte L (mittel), Gefüge 5, Keramikbindung, 50 m/s. Härte: A bis G sehr weich, H bis K weich, L bis O mittel, P bis S hart, ab T sehr hart. Körnung: bis F 24 grob, bis F 60 mittel, bis F 220 fein.', TB('352'), { bild: 'sf-scheibe' }),
  w('haerte', T1, 'merksatz', 'Härte der Scheibe', 'Härte = Widerstand der Bindung gegen das Ausbrechen der Körner. Harter Werkstoff → weiche Scheibe (Selbstschärfung). Weicher Werkstoff → harte Scheibe. Zu hart: Scheibe glänzt, schmiert, wird heiss. Zu weich: verliert ihre Form. Bild: 1 Schleifkorn, 2 Bindung, 3 Pore, 4 Span.', FK('202'), { bild: 'sf-gefuege' }),
  w('mittel', T1, 'begriff', 'Schleifmittel und Bindung', 'A Korund: Stahl. Z Zirkonkorund: nichtrostender Stahl. C Siliziumkarbid: Hartmetall, Gusseisen, Kupfer, Aluminium. CBN Bornitrid: Schnellarbeitsstahl. D Diamant: Hartmetall, Glas, Keramik, nie Stahl. BK Borkarbid: Läppen. Bindung: V Keramik, B Kunstharz (BF mit Fasern), R Gummi, M Metall, G galvanisch.', TB('352')),
  w('verfahren', T1, 'begriff', 'Schleifverfahren', 'Längs-Rundschleifen: lange Wellen. Einstechschleifen: Scheibe breiter als der Sitz. Innen-Rundschleifen: Scheibe 6/10 bis 8/10 der Bohrung. Spitzenlosschleifen: glatte Stifte in grosser Zahl. Umfangs-Planschleifen: kleine Kontaktlänge, kühl. Seiten-Planschleifen: grosse Kontaktfläche, mehr Wärme.', FK('206–209'), { bild: 'sf-spitzenlos' }),
  w('q', T2, 'formel', 'Schnittdaten beim Schleifen', '<b>v_c in m/s, v_w in m/min.</b> q = v_c · 60 : v_w. Richtwerte Stahl: Umfangs-Planschleifen v_c 30 m/s, v_w 10 … 35 m/min, q 80. Aussenrundschleifen v_c 35 m/s, v_w 12 … 20 m/min, q 130. Innen v_c 25 m/s, v_w 16 … 22 m/min, q 80.', TB('351'), { formel: 'q = v_c : v_w', bild: 'sf-paar' }),
  w('zeit-rund', T2, 'formel', 'Hauptnutzungszeit Längs-Rundschleifen', 't_h = L · i : (n · f). L = l − 1/3 · b_s ohne Ansatz, l − 2/3 · b_s mit Ansatz. i = (d_1 − d) : (2 · a_p) + 2 (Ausfeuern). n = v_w : (π · d_1).', `${RB('225–226')}, ${TB('355')}`, { formel: 't_h = L · i : (n · f)', bild: 'sf-rund' }),
  w('zeit-plan', T2, 'formel', 'Hauptnutzungszeit Umfangs-Planschleifen', 't_h = i : n_H · (B : f + 1). L = l + 2 · l_a, B = b − 1/3 · b_s ohne Ansatz, b − 2/3 · b_s mit Ansatz. i = t : a_p + 2. n_H = v_w : L.', `${RB('227–228')}, ${TB('355')}`, { formel: 't_h = i : n_H · (B : f + 1)', bild: 'sf-plan' }),
  w('sicherheit', T3, 'merksatz', 'Schleifscheibe sicher aufspannen', 'Warnung: Eine gerissene oder zu schnell laufende Scheibe zerspringt. Die Bruchstücke können töten. Vorher Klangprobe (klarer Klang = keine Risse), ohne Gewalt aufschieben, gleiche Flansche mindestens D : 3 mit elastischen Zwischenlagen, Probelauf mindestens 5 min bei D über 80 mm. Spalt zur Auflage höchstens 3 mm, zur Schutzhaube höchstens 5 mm, nur im Stillstand nachstellen. Schutzbrille tragen. Farbstreifen: blau 50, gelb 63, rot 80, grün 100 m/s.', `${FK('203–204')}, ${TB('351')}`, { bild: 'sf-bock' }),
  w('honen', T4, 'begriff', 'Honen und Läppen', 'Honen: gebundenes Korn, Drehung und Hub zusammen, gekreuzte Spuren halten Öl (Zylinder, Hydraulikventile). v_c = √(v_a² + v_u²), tan (α : 2) = v_a : v_u. Läppen: loses Korn rollt zwischen Werkstück und Läppscheibe, ungerichtete Spuren, sehr ebene Flächen.', `${TB('356')}, ${FK('215–218')}`, { formel: 'v_c = √(v_a² + v_u²)', bild: 'sf-honen' }),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'sf-scheibe': () => B.scheibe({ D: 'D', T: 'T', H: 'H', streifen: 0 }),
  'sf-gefuege': () => B.gefuege({ nummern: true }),
  'sf-spitzenlos': () => B.verfahren('spitzenlos'),
  'sf-paar': () => B.paar({ vc: 'v_c in m/s', vw: 'v_w in m/min', ds: 'd_s', d1: 'd_1' }),
  'sf-rund': () => B.rund({ L: 'L', l: 'l', bs: 'b_s', lu: 'l_u', d1: 'd_1', d: 'd' }),
  'sf-plan': () => B.plan({ L: 'L', l: 'l', la: 'l_a', B: 'B', b: 'b', bs: 'b_s', bu: 'b_u' }),
  'sf-bock': () => B.schleifbock({ auflage: 'max. 3 mm', haube: 'max. 5 mm' }),
  'sf-honen': () => B.honen(25, 12),
};
