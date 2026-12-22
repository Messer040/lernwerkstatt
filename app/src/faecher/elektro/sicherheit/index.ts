// Kapitel «Elektrische Sicherheit» (Buchpaket P32, 11.12.2026): Fachkunde Metall S. 502–506, Tabellenbuch Metall S. 465–468.
import type { Kapitel } from '../../../core/types';
import { eq, l as sp, m as st } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import { BEGRIFFE, ERKLAERUNG } from './extra';

export const sicherheit: Kapitel = {
  id: 'sicherheit',
  title: 'Elektrische Sicherheit',
  kurz: 'Strom und Mensch, Fehlerarten, Sicherungen, FI, Schutzklassen, IP-Schutzarten, Sicherheitsregeln',
  formeln: [
    { name: 'Körperstrom', f: eq(`${st('I_K')} = ${sp('U_B')} : R_K`), g: 'I_K in A (mal 1000 = mA), U_B Berührungsspannung in V, R_K Körperwiderstand in Ω (Annahme z. B. 1000 Ω)' },
    { name: 'Lebensgefahr', f: `${st('I_K')} > 50 mA · ${sp('U')} > AC 50 V`, g: 'Schutzmassnahmen ab AC 50 V bzw. DC 120 V (Fachkunde S. 503–504)' },
    { name: 'Berührungsspannung mit PE', f: eq(`${sp('U_B')} = ${st('I_F')} · R_PE`), g: 'Fehlerstrom über den Schutzleiter. Kleines R_PE, kleine U_B (vereinfachtes Modell)' },
    { name: 'FI-Schutzschalter', f: eq(`${st('ΔI')} = ${st('I_zu')} − ${st('I_rück')}`), g: 'schaltet ab dem Bemessungsfehlerstrom (meist 30 mA) innerhalb 0,2 s ab' },
    { name: 'Sicherung prüfen', f: eq(`${st('I')} = P : ${sp('U')}`) + ' · ' + eq(`${st('I')} ≤ ${st('I_n')}`), g: 'Leistungen aller Geräte am Stromkreis addieren. I_n = Nennstrom der Sicherung' },
    { name: 'IP-Code', f: 'IP + 1. Ziffer (0–6) + 2. Ziffer (0–8)', g: '1. Ziffer Berührung und Fremdkörper, 2. Ziffer Wasser, fehlende Ziffer = X' },
    { name: 'Kleinspannung', f: 'Spielzeug, Klingel ≤ 25 V · Kessel ≤ 50 V · Schutzklasse III ≤ AC 50 V / DC 120 V', g: 'Fachkunde S. 504' },
  ],
  karten: [
    { id: 'mensch', title: 'Strom und Mensch', ziel: 'Du rechnest den Körperstrom mit I_K = U_B : R_K und beurteilst mit den Grenzen 50 mA und 50 V, ob es lebensgefährlich ist.' },
    { id: 'fehler', title: 'Fehlerarten', ziel: 'Du erkennst Kurzschluss, Erdschluss, Leiterschluss und Körperschluss im Bild und weisst, was dabei passiert.' },
    { id: 'sicherung', title: 'Überstrom-Schutzeinrichtungen', ziel: 'Du kennst Schmelzsicherung, Feinsicherung und LS-Schalter, liest Kennfarben und prüfst, ob eine Sicherung hält.', hilfreich: ['fehler'] },
    { id: 'schutz', title: 'Schutzmassnahmen und Schutzklassen', ziel: 'Du ordnest Schutzleiter, Schutzisolierung, Kleinspannung, Schutztrennung und FI-Schutzschalter zu und rechnest den Differenzstrom.', hilfreich: ['mensch', 'fehler'] },
    { id: 'ip', title: 'IP-Schutzarten', ziel: 'Du liest einen IP-Code und wählst den passenden Schutz für eine Situation.' },
    { id: 'umgang', title: 'Sicherheitsregeln und Umgang', ziel: 'Du kennst die fünf Sicherheitsregeln in der richtigen Reihenfolge und handelst richtig bei schadhaften Geräten.' },
  ],
  erkl: ERKLAERUNG,
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN, ...ABWECHSLUNG],
};
