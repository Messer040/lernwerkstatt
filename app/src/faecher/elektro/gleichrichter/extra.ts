// Formeln ohne Zahlen, «Nachschlagen», Bild-Erklärung und Karteikarten zum Kapitel «Dioden und Gleichrichter».
// Quelle: Automatiker-Lehrgang B3 (Swissmem) S. 69–82. Eigene Worte.
import type { Begriff, ErklTexte, Wissen } from '../../../core/types';
import * as B from './bilder';

export const FORMELN: Record<string, string[]> = {
  gl4: ['P_V = U_F · I_F'],
  gl9: ['U_d = 0,45 · U_S (E1)', 'U_d = 0,9 · U_S (B2)', 'I = U_d : R_L'],
  gl10: ['U_S = U_d : 0,9', 'U_S = (U_d + 2 · U_F) : 0,9'],
  gl11: ['U_d = 0,9 · U_S'],
  gl13: ['ΔU = I_L · t : C', 'C = I_L · t : ΔU'],
  gl14: ['Û = √2 · U_S', 'U_C = Û − 2 · U_F'],
  gl15: ['I_L = U_L : R_L', 'R_i = ΔU : ΔI', 'P = U_L² : R_L'],
  gl18: ['I = U : R_Spule', 'U_PF = I · R_PF', 'U_SF = U + U_PF'],
  gl20: ['I = (U_E − U_Z) : R_V', 'P_Z = U_Z · I', 'I_L = U_Z : R_L', 'I_Z = I − I_L'],
  gl21: ['R_V = (U_E − U_Z) : (I_L + I_Z)', 'P = (U_E − U_Z)² : R_V'],
  gl22: ['R_V = U_E : I_K'],
  gl23: ['P_V = (U_E − U_A) · I_L', 'η = U_A : U_E'],
};

const w = (id: string, seite: string, art: Wissen['art'], titel: string, text: string, o: Partial<Wissen> = {}): Wissen => ({
  id: `gl-${id}`, thema: 'Dioden und Gleichrichter', art, titel, text, kapitel: 'gleichrichter', quelle: `Automatiker-Lehrgang (Swissmem) S. ${seite}, 23.12.2026`, datum: '2026-12-23', ...o,
});
export const WISSEN: Wissen[] = [
  w('diode', '69', 'bild', 'Diode', 'Ventil für den Strom: Er fliesst nur von der Anode (Dreieck) zur Kathode (Strich). Auf dem Bauteil markiert ein Ring die Kathode. Silizium leitet ab etwa 0,7 V.', { bild: 'gl-diode' }),
  w('kennlinie', '69', 'bild', 'Kennlinie der Diode', 'Rechts: Durchlassbereich ab der Schleusenspannung (Lehrgang: Schwellenspannung). Links: Sperrbereich mit winzigem Sperrstrom. Ist die Sperrspannung zu gross, bricht die Diode durch. Im Durchlass entsteht Wärme.', { formel: 'P_V = U_F · I_F', bild: 'gl-kennlinie' }),
  w('e1', '70', 'bild', 'Einwegschaltung E1', 'Eine Diode, nur jede zweite Halbwelle kommt durch. Grosse Welligkeit, der Transformator ist schlecht ausgenützt. U_d ist der Mittelwert, U_S der Effektivwert am Transformator. Diodenverluste vernachlässigt.', { formel: 'U_d = √2 : π · U_S = 0,45 · U_S', bild: 'gl-e1' }),
  w('b2', '70', 'bild', 'Brückenschaltung B2', 'Vier Dioden, beide Halbwellen werden genutzt. Es leiten immer zwei, die sich gegenüberliegen. Dabei gehen etwa 1,4 V verloren. Alle Spitzen zeigen zur Plus-Klemme.', { formel: 'U_d = 2 · √2 : π · U_S = 0,9 · U_S', bild: 'gl-b2' }),
  w('mittel', '70–71', 'merksatz', 'Mittelwert oder Effektivwert?', 'Die Faktoren 0,45 und 0,9 geben den arithmetischen Mittelwert. Das Messgerät zeigt ihn im Bereich V⎓. Der Lehrgang schreibt dafür «U_Leff». Der echte Effektivwert ist grösser: bei B2 gleich U_S, bei E1 0,71 · U_S.', { formel: 'B2: U_d = 0,9 · U_S, U_eff = U_S' }),
  w('kennzeichen', '69–77', 'begriff', 'Kennzeichen: –TA, –TB, –R', 'Im Tabellenbuch Metall steht der Buchstabe T für «umwandeln». Transformator: –TA (Energieform bleibt gleich, nur die Spannung ändert sich). Gleichrichter und Netzteil: –TB. Als ganzes Gerät heisst eine Brücke also –TB1. Die einzelne Diode heisst hier wie im Lehrgang –R1 (R = begrenzen oder stabilisieren).', { quelle: 'Tabellenbuch Metall 2022 S. 432 (DIN EN 81346-2), Automatiker-Lehrgang (Swissmem) S. 69–77' }),
  w('glaetten', '71', 'bild', 'Glättungskondensator', 'Er liegt parallel zur Last. Kurz vor jeder Spitze wird er geladen, danach gibt er Strom ab. Viel Kapazität: wenig Welligkeit. Viel Laststrom: viel Welligkeit. Zeit zwischen zwei Spitzen bei B2 und 50 Hz: 10 ms.', { formel: 'ΔU ≈ I_L · t : C, U_C = √2 · U_S − 2 · U_F', bild: 'gl-glaetten' }),
  w('spule', '77', 'bild', 'Spule beschalten: Diode oder Varistor', 'Beim Ausschalten treibt die Spule ihren Strom weiter. Ohne Weg entsteht eine hohe Spannung und am Kontakt ein Lichtbogen. Freilaufdiode: nur Gleichspannung, Kathode an plus. Varistor: Polung egal, auch für Wechselspannung.', { bild: 'gl-spule' }),
  w('zdiode', '78', 'bild', 'Z-Diode', 'Sie wird in Sperrrichtung betrieben und hält die Spannung U_Z fest. Immer mit Vorwiderstand. Sie regelt nur, solange noch Strom durch sie fliesst. Ohne Last wird sie am heissesten.', { formel: 'R_V = (U_E − U_Z) : (I_L + I_Z)', bild: 'gl-z' }),
  w('regler', '82', 'bild', 'Festspannungsregler', 'Fertiger Baustein mit drei Anschlüssen: IN, GND, OUT. 7805 gibt 5 V, 7812 gibt 12 V. Der Eingang muss etwa 2 V höher sein. Der Überschuss wird zu Wärme.', { formel: 'P_V = (U_E − U_A) · I_L', bild: 'gl-regler' }),
  w('netzteil', '70–82', 'bild', 'Aufbau eines Netzteils', 'Umspannen, gleichrichten, glätten, regeln. Am Spannungsverlauf hinter jedem Block siehst du, was er macht und welcher defekt ist. Warnung: Am Eingang liegen 230 V. Berühren kann tödlich sein.', { bild: 'gl-netzteil' }),
];
export const BILDER: Record<string, () => SVGSVGElement> = {
  'gl-diode': () => B.symbolBild({ weg: true }),
  'gl-kennlinie': () => B.bereiche(),
  'gl-e1': () => B.verlaufBild('E1', { mittel: '0,45 · U_S', dach: 'Û' }),
  'gl-b2': () => B.b2Bild({ weg: 1 }),
  'gl-glaetten': () => B.verlaufBild('C', { du: 'ΔU', phasen: 'name' }),
  'gl-spule': () => B.schutzReihe(['gut', 'varistor'], { zustand: 'aus', titel: ['Diode', 'Varistor'] }),
  'gl-z': () => B.zBild({ last: true, I: 'I', IZ: 'I_Z', IL: 'I_L' }),
  'gl-regler': () => B.reglerBild({ IL: 'I_L' }),
  'gl-netzteil': () => B.netzteilBild({ namen: true }),
};

export const ERKLAERUNG: ErklTexte = {
  lesen: ['Dreieck mit Strich: Diode. Die Spitze zeigt, wohin der Strom darf.', 'Orange Leitung: Hier fliesst gerade Strom.', 'Blau: Spannung. Grün: Strom. Strich mit Haken: Z-Diode.'],
  alltag: 'Eine Diode ist wie das Rückschlagventil in einer Pumpe: In eine Richtung öffnet es, in die andere hält es dicht.',
  falle: 'Bei der Brücke fliesst der Strom immer durch zwei Dioden. Es gehen also zweimal 0,7 V verloren.',
  test: 'Mittelwert: E1 0,45 · U_S, B2 0,9 · U_S. Mit Kondensator fast der Scheitelwert √2 · U_S.',
};

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });
export const BEGRIFFE: Begriff[] = [
  q('Welches Bauteil lässt den Strom nur in einer Richtung durch?', 'Diode', 'Von der Anode zur Kathode. Kennzeichen –R (Lehrgang), auf älteren Plänen auch V oder D.', { merk: 'Die Spitze zeigt, wohin der Strom darf.', bild: () => B.symbolBild({ weg: true }) }),
  q('Wie heisst der Anschluss der Diode, der im Schaltzeichen ein Strich und auf dem Bauteil ein Ring ist?', 'Kathode', 'Der andere Anschluss ist die Anode. In Durchlassrichtung liegt plus an der Anode.', { falle: 'Bei der Freilaufdiode liegt die Kathode an plus: Sie soll im Betrieb sperren.', bild: () => B.symbolBild() }),
  q('Ab welcher Spannung beginnt eine Diode zu leiten? Wie heisst dieser Wert?', 'Schleusenspannung', 'Bei Silizium etwa 0,7 V. Der Lehrgang sagt Schwellenspannung.', { bild: () => B.bereiche({ an: 2 }) }),
  q('Welche Schaltung macht mit vier Dioden aus beiden Halbwellen Gleichspannung?', 'Brückenschaltung B2', 'Es leiten immer zwei Dioden. Mittelwert 0,9 · U_S.', { bsp: 'Als fertiges Bauteil mit den Anschlüssen ~ ~ + −, Kennzeichen –TB1.', bild: () => B.b2Bild({ weg: 1 }) }),
  q('Welche Gleichrichterschaltung kommt mit einer einzigen Diode aus?', 'Einwegschaltung E1', 'Sie nutzt nur jede zweite Halbwelle. Mittelwert 0,45 · U_S.', { bild: () => B.e1Bild({ weg: true, pol: 1 }) }),
  q('Wie nennt man das Auf und Ab, das nach dem Gleichrichten in der Spannung übrig bleibt?', 'Welligkeit ΔU', 'Sie wird kleiner mit mehr Kapazität und grösser mit mehr Laststrom.', { bild: () => B.verlaufBild('C', { du: 'ΔU' }) }),
  q('Welches Bauteil füllt die Täler zwischen den Halbwellen?', 'Glättungskondensator', 'Er liegt parallel zur Last, wird kurz geladen und gibt dann langsam Strom ab.', { falle: 'Elkos sind gepolt. Verpolt können sie platzen.' }),
  q('Welche Diode gibt dem Strom einer Relaisspule nach dem Ausschalten einen Weg?', 'Freilaufdiode', 'Sie liegt parallel zur Spule, Kathode an plus. Nur für Gleichspannung.', { bild: () => B.schutzBild('gut', { zustand: 'aus' }) }),
  q('Welcher Widerstand wird bei hoher Spannung plötzlich klein und schützt so vor Spannungsspitzen?', 'Varistor', 'Spannungsabhängiger Widerstand. Die Polung ist egal, er geht auch bei Wechselspannung.', { bild: () => B.schutzBild('varistor', { zustand: 'aus' }) }),
  q('Welche Diode betreibt man in Sperrrichtung, um eine Spannung festzuhalten?', 'Z-Diode', 'Sie braucht immer einen Vorwiderstand. Schaltzeichen: Strich mit Haken.', { bild: () => B.zBild() }),
  q('Welcher Baustein mit IN, GND und OUT gibt immer die gleiche Ausgangsspannung?', 'Festspannungsregler', '7805: 5 V. Er verheizt den Überschuss: P_V = (U_E − U_A) · I_L.', { bild: () => B.reglerBild() }),
];
