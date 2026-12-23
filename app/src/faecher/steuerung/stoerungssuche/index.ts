// Kapitel «Störungssuche in Schaltungen» (23.12.2026), nach Automatiker-Lehrgang S. 114–128.
// Verwandt (nicht doppelt): Fehler im Plan reparieren in Steuerung › Elektropneumatik (ep39–ep44), Körperschluss und fünf Sicherheitsregeln in Elektro › Sicherheit.
import type { Kapitel } from '../../../core/types';
import { ARTEN } from './arten';
import { RECHNEN } from './rechnen';
import { MESSEN } from './messen';
import { PRUEFEN } from './pruefen';
import { ABL } from './ablauf';
import { BEGRIFFE, ERKLAERUNG } from './extra';

export const stoerungssuche: Kapitel = {
  id: 'stoerungssuche',
  title: 'Störungssuche in Schaltungen',
  kurz: 'Fehlerarten im Schema erkennen, Kurzschlussstrom und Windungsschluss rechnen, Unterbruch mit dem Voltmeter und Kurzschluss mit dem Ohmmeter finden, Spule, Sensor und Trafo prüfen, Ablauf und Protokoll',
  formeln: [
    { name: 'Kurzschlussstrom', f: 'I_K = U_0 : (R_i + R_L + R_F)', g: 'R_i Innenwiderstand, R_L Leitung, R_F Fehlerstelle (satt: 0 Ω)' },
    { name: 'Windungsschluss (satt)', f: 'I = U : R_h', g: 'R_h = Widerstand der heilen Windungen' },
    { name: 'Wärme am schlechten Kontakt', f: 'P_K = I² · R_K = U_K · I', g: 'R_K Übergangswiderstand in Ω, 1 mΩ = 0,001 Ω' },
    { name: 'Sollwiderstand einer Spule', f: 'R = U² : P', g: 'U und P vom Typenschild' },
    { name: 'Spannung über einem Kontakt', f: '0 V = gut · 24 V = offen', g: 'dazwischen: schlechter Kontakt' },
    { name: 'Erwartete Ausfälle', f: 'n = N · λ · t', g: 'N Anzahl Teile, λ Ausfallrate pro Jahr, t Jahre' },
  ],
  karten: [
    { id: 'arten', title: 'Fehlerarten erkennen', ziel: 'Du erkennst Kurzschluss, Leiterschluss, Erdschluss, Unterbruch und Windungsschluss und weisst, ob die Sicherung auslöst.' },
    { id: 'rechnen', title: 'Fehlerstrom rechnen', ziel: 'Du rechnest Kurzschlussstrom, Strom bei Windungsschluss und Wärme an einer schlechten Klemme.', hilfreich: ['arten'] },
    { id: 'spannung', title: 'Unterbruch finden mit dem Voltmeter', ziel: 'Du verfolgst die Spannung von Punkt zu Punkt und findest die offene Stelle.', hilfreich: ['arten'] },
    { id: 'pruefen', title: 'Kurzschluss eingrenzen, Bauteil prüfen', ziel: 'Du misst spannungsfrei mit dem Ohmmeter und beurteilst Spule, Sensor und Transformator.', hilfreich: ['spannung'] },
    { id: 'ablauf', title: 'Ablauf, Ausfallrate, Protokoll', ziel: 'Du gehst in der richtigen Reihenfolge vor und schreibst ein brauchbares Protokoll.' },
  ],
  aufgaben: [...ARTEN, ...RECHNEN, ...MESSEN, ...PRUEFEN, ...ABL],
  erkl: ERKLAERUNG,
  begriffe: BEGRIFFE,
};
