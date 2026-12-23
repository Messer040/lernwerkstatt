// Einträge für «Nachschlagen» zum Kapitel «pneumatik-baukasten» (22.12.2026). Eigene Worte, keine Buchtexte. ids beginnen mit «pb-».
// Bauteile, Schaltzeichen und Rechnen stehen in pneumatik/extra.ts (pn-…). Hier nur: Pläne selbst entwerfen.
import type { Wissen } from '../../../core/types';
import { zweiStellen } from './einstieg';
import { zustandsbild } from '../schaltung/plan';
import { drossel, klappe, magazin, spanner } from './fehler';

const T = 'Pneumatik: Schaltpläne entwerfen';
const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `pb-${id}`, thema: T, art, titel, text, kapitel: 'pneumatik-baukasten', quelle: `${quelle}, 22.12.2026`, datum: '2026-12-22', ...o,
});
const FK = (s: string) => `Fachkunde Metall S. ${s}`;
const RB = (s: string) => `Rechenbuch Metall S. ${s}`;
const TB = (s: string) => `Tabellenbuch Metall S. ${s}`;

export const WISSEN: Wissen[] = [
  w('entwerfen', 'merksatz', 'Schaltplan entwerfen in 6 Schritten',
    '1. Ablauf in einem Satz aufschreiben: Wann ausfahren, wann einfahren, was gilt beim Loslassen?<br>2. Zylinder zeichnen, einfach- oder doppeltwirkend.<br>3. Stellglied wählen: Feder oder Impulsventil.<br>4. Bedingungen für 14 (ausfahren) und 12 (einfahren) mit UND, ODER, NICHT aufschreiben.<br>5. Signalventile und Verknüpfung zeichnen, dann verbinden. Druckluft zuletzt.<br>6. Probelauf mit dem Finger: Grundstellung, drücken, loslassen, Endlage.', FK('573–574'), { bild: 'pb-entwerfen' }),
  w('stellglied', 'begriff', 'Monostabil oder bistabil?',
    'Monostabil = Ventil mit Rückstellfeder. Nur eine Stellung hält von selbst. Fällt das Signal weg, schaltet die Feder zurück. Bistabil = Impulsventil ohne Feder. Beide Stellungen halten von selbst, ein kurzes Signal genügt. Das Ventil ist also ein Speicher. Wahl: Soll der Zylinder bei Ausfall des Signals in die Grundstellung? Dann mit Feder. Soll er nach kurzem Antippen dort bleiben? Dann Impulsventil oder Feder mit Selbsthaltung.', `${FK('590')}, ${RB('112')}`, { bild: 'pb-stellglied' }),
  w('selbsthaltung', 'formel', 'Selbsthaltung mit Druckluft',
    'Ein Ventil mit Feder vergisst das Signal beim Loslassen. Darum führt man seinen Ausgang über ein Wechselventil auf seinen eigenen Steueranschluss zurück. EIN gibt den ersten Druck, danach hält sich das Ventil selbst. AUS unterbricht den Haltekreis: ein 3/2-Wegeventil mit Durchfluss-Ruhestellung in Reihe. Fällt die Druckluft aus, ist der Speicher gelöscht.', `${FK('590')}, ${RB('111')}`, { formel: 'Q = (EIN ∨ Q) ∧ ¬AUS' }),
  w('dominanz', 'merksatz', 'EIN und AUS gleichzeitig: Was gewinnt?',
    'Löschdominant: AUS liegt in Reihe zu EIN und Haltesignal. Drückt man beide, bleibt es aus. Das ist die übliche, sichere Lösung. Setzdominant: AUS liegt nur im Haltezweig, EIN geht daran vorbei. Drückt man beide, ist es ein. Ein Impulsventil hat keine Dominanz: Stehen 14 und 12 zusammen an, bleibt es in seiner alten Stellung.', `${FK('576, 590')}, ${RB('111–112')}`),
  w('oder', 'merksatz', 'ODER nie ohne Wechselventil',
    'Zwei 3/2-Wegeventile nie direkt zusammenschliessen. Das Ventil in Ruhe verbindet 2 mit 3. Die Luft vom gedrückten Ventil strömt dort ins Freie, es zischt und das Stellglied schaltet nicht sicher. Das Wechselventil verschliesst den Eingang ohne Druck. UND braucht dagegen kein eigenes Bauteil: Zwei 3/2-Wegeventile in Reihe genügen, 2 des ersten führt auf 1 des zweiten.', FK('565–566, 574'), { bild: 'pb-oder' }),
  w('endlagen', 'formel', 'Endlagen richtig anschliessen',
    '–BG1 = eingefahren, –BG2 = ausgefahren (übliche Reihenfolge, im Plan am Zylinder nachsehen). Ausfahren darf er nur aus der hinteren Endlage: 14 = Start UND –BG1. Die vordere Endlage holt ihn zurück: 12 = –BG2. Merksatz: Jede Endlage löst den nächsten Hub aus, nie den, der zu ihr geführt hat. Die Rollenventile stehen im Plan unten bei den Signalgliedern, am Zylinder steht nur ein Strich mit dem Namen. Der Doppelpfeil ⇑ bei –BG1 heisst: Das Ventil ist in der Grundstellung schon betätigt, denn der Zylinder ist eingefahren. Darum sitzen seine Leitungen am linken Rechteck.', FK('574'), { formel: '14 = Start ∧ –BG1; 12 = –BG2', bild: 'pb-endlagen' }),
  w('ueberschneidung', 'begriff', 'Signalüberschneidung',
    'An einem Impulsventil stehen 14 und 12 gleichzeitig an. Das neue Signal wirkt nicht, der Zylinder bleibt stehen. Häufige Ursachen: Eine Endlage bleibt betätigt, ein Taster wird zu lange gehalten, ein Signalventil hat die falsche Ruhestellung. Abhilfe: das alte Signal wegnehmen, zum Beispiel mit einer Endlage in Reihe oder mit einem Zeitglied, das nach kurzer Zeit abschaltet.', FK('576')),
  w('drossel', 'merksatz', 'Wohin mit dem Drosselrückschlagventil?',
    'Man drosselt die Abluft, dann fährt der Kolben gleichmässig gegen ein Luftpolster. Langsam ausfahren: Drossel in die Leitung der Stangenseite. Langsam einfahren: Drossel in die Leitung der Kolbenseite. Einbaurichtung: frei zum Zylinder, gedrosselt zum Ventil. Kontrolle: Ist der falsche Hub langsam, sitzt das Bauteil verkehrt herum oder in der falschen Leitung.', `${FK('566')}, ${TB('428')}`, { bild: 'pb-drossel' }),
  w('fehlersuche', 'merksatz', 'Fehler im Plan suchen',
    'Vom Verhalten auf die Ursache schliessen. Zylinder fährt in Ruhe aus: 2 und 4 vertauscht oder Signalventil mit Durchfluss-Ruhestellung. Es zischt beim Drücken: Wechselventil fehlt. Fährt schon bei einem von zwei Signalen: Wechselventil statt Zweidruckventil. Nichts passiert beim Start: Endlagen vertauscht oder Gegensignal steht noch an. Der falsche Hub ist langsam: Drossel verkehrt herum oder in der falschen Leitung. Immer zuerst die Grundstellung prüfen, dann Signal für Signal.', FK('565–566, 574–576')),
];

/** Bilder zu den Einträgen (faecher/wissen-bilder.ts). */
export const BILDER: Record<string, () => SVGSVGElement> = {
  'pb-entwerfen': () => zustandsbild(zweiStellen(true), [{ druecke: ['–SJ1', '–SJ2'] }], { titel: 'Fertiger Plan, betätigt: orange = unter Druck' }),
  'pb-stellglied': () => zustandsbild(spanner(12), [{ tippe: ['–SJ1'] }], { titel: 'Impulsventil: –SJ1 ist losgelassen, die Stellung bleibt' }),
  'pb-oder': () => zustandsbild(klappe, [{ druecke: ['–SJ2'] }], { titel: 'Wechselventil: Die Luft entweicht nicht über –SJ1' }),
  'pb-endlagen': () => zustandsbild(magazin, [], { titel: 'Grundstellung: –BG1 ist betätigt (Doppelpfeil)' }),
  'pb-drossel': () => zustandsbild(drossel(true), [{ druecke: ['–SJ1'] }], { titel: 'Langsam ausfahren: Abluft der Stangenseite gedrosselt' }),
};
