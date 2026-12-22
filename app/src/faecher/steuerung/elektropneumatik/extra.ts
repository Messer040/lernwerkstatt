// Einträge für «Nachschlagen» zum Kapitel «elektropneumatik». Eigene Worte, keine Buchtexte. ids beginnen mit «ep-».
import type { Wissen } from '../../../core/types';
import * as K from './kontakte';

const w = (id: string, thema: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `ep-${id}`, thema, art, titel, text, kapitel: 'elektropneumatik', quelle: `${quelle}, 22.12.2026`, datum: '2026-12-22', ...o,
});
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const T1 = 'Elektropneumatik: Kontakte und Relais', T2 = 'Elektropneumatik: Stromlaufplan', T3 = 'Elektropneumatik: Magnetventile';

export const WISSEN: Wissen[] = [
  w('kontakte', T1, 'merksatz', 'Schliesser, Öffner, Wechsler', 'Schliesser (NO): in Ruhe offen, betätigt geschlossen. Öffner (NC): in Ruhe geschlossen, betätigt offen. Wechsler: Ein gemeinsamer Anschluss 1 schaltet von 2 auf 4 um. Ein Halbkreis am Zeichen (Fallschirm) bedeutet: Der Kontakt schaltet verzögert.', `${TB('446')}, ${FK('579')}`, { bild: 'ep-kontakte' }),
  w('betaetigung', T1, 'begriff', 'Betätigung am Kontakt', 'Links am Kontakt steht, wer ihn betätigt. Taster: E-förmiges Zeichen, federt zurück. Schalter: Kerbe in der gestrichelten Linie, rastet ein. Endschalter mit Rolle: Kreis, ein Maschinenteil drückt. Sensor (Näherungsschalter): Raute, ohne Berührung. NOT-AUS: Öffner mit Raste. Ohne Zeichen: Kontakt eines Relais.', `${TB('446')}, ${FK('579')}`, { bild: 'ep-betaetigung' }),
  w('doppelpfeil', T1, 'merksatz', 'Doppelpfeil: in Grundstellung betätigt', 'Steht der Kolben in der Grundstellung auf einem Endschalter, zeichnet man diesen Kontakt betätigt und setzt einen Doppelpfeil dazu. Ein betätigter Schliesser ist dann geschlossen gezeichnet, ein betätigter Öffner offen. Die Art erkennst du an den Zahlen: 3–4 Schliesser, 1–2 Öffner.', `${TB('446–447')}, ${FK('579')}`, { bild: 'ep-doppelpfeil' }),
  w('ziffern', T1, 'formel', 'Anschlusszahlen am Relais', 'Spule: A1 und A2. Kontakt: Die erste Ziffer zählt die Kontakte (Ordnungsziffer), die zweite nennt die Funktion (Funktionsziffer). 1–2 Öffner, 3–4 Schliesser, 5–6 Öffner verzögert, 7–8 Schliesser verzögert. Wechsler: 1 gemeinsam, 2 Öffnerseite, 4 Schliesserseite. Beispiel 57–58: 5. Kontakt, Schliesser, verzögert.', `${TB('447')}, ${FK('580–581')}`, { formel: '23–24: 2. Kontakt, Schliesser', bild: 'ep-ziffern' }),
  w('relais', T1, 'merksatz', 'Wozu ein Relais?', 'Strom durch die Spule zieht den Anker an. Er betätigt alle Kontakte gleichzeitig. Spule und Kontakte sind elektrisch getrennt: 24 V schalten zum Beispiel einen Stromkreis mit 230 V. Aufgaben: fernbetätigen, verstärken, vervielfachen, umkehren, verknüpfen, speichern (Selbsthaltung). Für grosse Leistungen nimmt man ein Schütz.', FK('580'), { bild: 'ep-relais' }),
  w('zeitrelais', T1, 'begriff', 'Zeitrelais', 'Einschaltverzögert: Die Kontakte schalten erst nach der eingestellten Zeit. Fällt die Spannung weg, gehen sie sofort zurück. Ausschaltverzögert: Die Kontakte schalten sofort. Fällt die Spannung weg, gehen sie erst nach der Zeit zurück. Spule im Plan: gekreuztes Feld = einschaltverzögert, schwarzes Feld = ausschaltverzögert.', `${FK('581')}, ${TB('446')}`),
  w('drahtbruch', T1, 'merksatz', 'Abschalten mit Öffner', 'STOPP, NOT-AUS und Endschalter zum Abschalten sind Öffner in Reihe zur Spule. Bricht ein Draht, fehlt der Strom, das Relais fällt ab und die Maschine hält. Mit einem Schliesser würde man den Fehler erst merken, wenn das Abschalten nicht mehr geht. Warnung: NOT-AUS nie als Schliesser bauen.', `${FK('619')}, Rechenbuch Metall S. 111`),
  w('stromlaufplan', T2, 'merksatz', 'Regeln für den Stromlaufplan', 'Oben +24 V, unten 0 V. Jeder Verbraucher hat einen eigenen senkrechten Strompfad. Pfade von links nach rechts nummerieren. Alles in Ruhestellung zeichnen. Wo die Teile in der Maschine sitzen, spielt keine Rolle. Spule und Kontakte eines Relais heissen gleich, z. B. –KF1. Steuerstromkreis: Signale eingeben und verarbeiten. Hauptstromkreis: Stellglieder betätigen.', TB('447')),
  w('kontakttabelle', T2, 'begriff', 'Kontakttabelle', 'Sie steht unter der Relaisspule. Links stehen die Strompfade der Öffner, rechts die Strompfade der Schliesser. So findest du im grossen Plan schnell alle Kontakte dieses Relais.', TB('447'), { bild: 'ep-tabelle' }),
  w('kennbuchstaben', T2, 'begriff', 'Kennbuchstaben', '–SF Taster, Wahlschalter · –BG Näherungsschalter, Endschalter · –BP Druckschalter · –KF Relais, Zeitrelais · –MB Ventilmagnet · –PF Meldeleuchte · –QM Wegeventil · –MM Zylinder · –MA Elektromotor. –SF gibt ein elektrisches Signal, –SJ ist ein handbetätigtes Ventil.', `${TB('432–433, 448')}`),
  w('magnetventil', T3, 'merksatz', 'Monostabil und bistabil', 'Magnet und Feder = monostabil: Ohne Strom schaltet die Feder in die Grundstellung zurück. Für ein kurzes Signal braucht es darum eine Selbsthaltung. Zwei Magnete = bistabil (Impulsventil): Ein kurzer Impuls genügt, das Ventil behält die letzte Stellung auch bei Stromausfall. Nie beide Magnete gleichzeitig einschalten.', FK('581'), { bild: 'ep-ventil' }),
  w('vorsteuerung', T3, 'begriff', 'Vorsteuerung und Handhilfsbetätigung', 'Direkt gesteuert: Der Magnet bewegt den Ventilkolben selbst. Vorgesteuert (Dreieck neben dem Magneten): Der kleine Magnet öffnet nur ein Vorsteuerventil, die Druckluft bewegt den Kolben. Vorteil: kleine Spule, wenig Strom. Handhilfsbetätigung: Ventil beim Einrichten ohne Strom schalten. Warnung: Der Zylinder bewegt sich sofort.', `${FK('581')}, ${TB('429')}`),
];

export const BILDER: Record<string, () => SVGSVGElement> = {
  'ep-kontakte': K.bildKontakte, 'ep-betaetigung': K.bildBetaetigung, 'ep-doppelpfeil': K.bildDoppelpfeil, 'ep-ziffern': K.bildKlemmen,
  'ep-relais': K.bildKreise, 'ep-tabelle': K.bildTabelle, 'ep-ventil': K.bildVentil,
};
