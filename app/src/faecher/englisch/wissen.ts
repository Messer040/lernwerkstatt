// Wissensspeicher Englisch. Eigene Worte, nie Buchtext wörtlich.
// Quelle: Übungsseite «Test unit for Production engineering» S. 45, Foto von Elias, 02.12.2026
// (Original im privaten Repo, unterlagen/bilder/2026-12-02-englisch-fertigung/).
import type { Wissen } from '../../core/types';
import { VOKABELN } from './fertigung/aufgaben';

const D = '2026-12-02';
const Q = 'Test unit Production engineering S. 45, Foto Elias, 02.12.2026';
const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema, art, titel, text, quelle: Q, datum: D, kapitel: 'fertigung', ...extra,
});
const liste = (g: string) => VOKABELN.filter((x) => x.g === g).map((x) => `<b>${x.en}</b> = ${x.de}`).join('<br>');

export const WISSEN: Wissen[] = [
  w('en-niveau', 'Prüfungsniveau', 'lehrer', 'So sieht ein Englisch-Test aus',
    'Fachfragen zur Fertigungstechnik auf Englisch: Verfahren und Halbzeuge zu Bauteilen nennen, Bohrertyp und Schnittdaten im Tabellenbuch bestimmen, gestreckte Länge berechnen, Drehverfahren Bildern zuordnen, Arbeitsplan als Tabelle erstellen. Englisch allein reicht nicht: Du musst auch das Fachwissen haben.'),
  w('en-fragen', 'Aufgabenstellung', 'begriff', 'Verben in der Aufgabe', liste('fragen')),
  w('en-verfahren', 'Wortschatz', 'begriff', 'Fertigungsverfahren', liste('verfahren')),
  w('en-halbzeug', 'Wortschatz', 'begriff', 'Halbzeuge', liste('halbzeug')),
  w('en-drehen', 'Wortschatz', 'begriff', 'Drehen', liste('drehen'), { bild: 'tafel' }),
  w('en-daten', 'Wortschatz', 'begriff', 'Werkstoff, Schnittdaten, Teile', liste('daten')),
  w('en-n', 'Formeln', 'formel', 'Spindle speed', 'Drehzahl aus Schnittgeschwindigkeit und Durchmesser. v_c und f liest du im Tabellenbuch ab.', { formel: 'n = v_c · 1000 : (π · d)' }),
  w('en-arbeitsplan', 'Arbeitsplan', 'merksatz', 'Working plan für ein Drehteil',
    'Spalten: No., working process, cutting data, tools. Typische Reihenfolge: sawing → facing → drilling → internal turning → longitudinal turning (roughing, finishing) → chamfering → parting off → umspannen und auf Länge plandrehen.'),
];
