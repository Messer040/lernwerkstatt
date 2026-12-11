// Einträge für «Nachschlagen» und deren Bilder zum Kapitel «Eisen-Kohlenstoff-Diagramm und Gefüge».
// Eigene Worte, kein Buchtext. Quellen: FK S. 340–344, 371–373, 376; TB S. 164–166.
import type { Wissen } from '../../../core/types';
import * as B from './bilder';

const w = (id: string, art: Wissen['art'], titel: string, text: string, quelle: string, extra: Partial<Wissen> = {}): Wissen => ({
  id, thema: 'Eisen-Kohlenstoff-Diagramm und Gefüge', art, titel, text, quelle: `${quelle}, 11.12.2026`, datum: '2026-12-11', kapitel: 'fe-c', ...extra,
});

export const WISSEN: Wissen[] = [
  w('fc-gitter', 'bild', 'Kristallgitter der Metalle',
    'krz (kubisch-raumzentriert): Atome in den Ecken und in der Würfelmitte. Ferrit (Eisen unter 911 °C), Cr, W, V, Mo. Gut verformbar. kfz (kubisch-flächenzentriert): Atome in den Ecken und in den Flächenmitten. Austenit (Eisen über 911 °C), Al, Cu, Ni. Sehr gut verformbar. hex (hexagonal): Mg, Zn, Ti. Schlecht verformbar.',
    'FK S. 341, TB S. 164', { bild: 'fc-gitter' }),
  w('fc-erstarren', 'merksatz', 'Wie das Gefüge entsteht',
    'Reines Eisen erstarrt bei 1536 °C. An Keimen bilden sich Kristalle, die wachsen, bis sie aneinanderstossen: Körner mit Korngrenzen. Dabei wird Kristallisationswärme frei, die Temperatur bleibt gleich (Haltepunkt). Schnelleres Abkühlen gibt feineres Korn. Feines Korn: höhere Festigkeit und bessere Dehnbarkeit.',
    'FK S. 342–344, TB S. 164', { bild: 'fc-kurve' }),
  w('fc-gefuege', 'begriff', 'Gefügearten der Stähle',
    'Ferrit (α-Eisen, krz): weich, magnetisierbar. Zementit (Fe₃C, 6,67 % C): sehr hart, spröde. Perlit: Ferrit mit Streifenzementit, rein bei 0,8 % C. Austenit (γ-Eisen, kfz): über 723 °C, zäh, nicht magnetisierbar. Ledeburit: bei 4,3 % C aus der Schmelze, nur im Gusseisen. Martensit: beim Abschrecken, sehr hart. Je mehr Zementit, desto härter und spröder.',
    'FK S. 371–373, TB S. 166', { bild: 'fc-schliff' }),
  w('fc-punkte', 'formel', 'Punkte im Fe-C-Diagramm',
    'A 1536 °C (Schmelzpunkt Eisen), G 911 °C (krz ↔ kfz), P, S, K bei 723 °C, S bei 0,8 % C (Perlit), E bei 2,06 % C (Grenze Stahl / Gusseisen), C bei 4,3 % C (Ledeburit), E und C liegen auf rund 1150 °C (genau 1147 °C, im Buch nicht angeschrieben), K bei 6,67 % C (Zementit).',
    'FK S. 372–373, TB S. 165', { formel: 'S = 0,8 % C / 723 °C · E = 2,06 % C', bild: 'fc-ganz' }),
  w('fc-lesen', 'merksatz', 'Fe-C-Diagramm lesen in drei Schritten',
    '1. Über oder unter 723 °C? 2. Links oder rechts von 0,8 % C? 3. Über 723 °C: Liegt der Punkt über G–S (unter 0,8 %) bzw. über S–E (über 0,8 %), ist es nur Austenit. Dazwischen Austenit + Ferrit bzw. Austenit + Korngrenzenzementit. Rechts von 2,06 % kommt Ledeburit dazu. Das Diagramm gilt für langsames Abkühlen.',
    'FK S. 372–373', { bild: 'fc-stahlecke' }),
  w('fc-umwandlung', 'merksatz', 'Umwandlung bei 723 °C',
    'Beim Erwärmen über 723 °C klappt das krz-Ferritgitter in das kfz-Austenitgitter um. Ein C-Atom aus dem Streifenzementit lagert sich in der Würfelmitte ein: Mischkristall (Austenit). Unter 0,8 % C wandelt der Ferrit bis G–S, über 0,8 % löst sich der Korngrenzenzementit bis S–E. Beim langsamen Abkühlen läuft alles umgekehrt.',
    'FK S. 373', { bild: 'fc-kfz' }),
  w('fc-haerte', 'formel', 'Härtetemperatur aus dem Diagramm',
    'Unlegierte Stähle: etwa 40 °C über der Linie G–S–K. Unter 0,8 % C zählt G–S, ab 0,8 % C S–K (723 °C). Zu tief: Weichfleckigkeit. Zu hoch: grobnadeliges, sprödes Härtegefüge. Legierte Stähle: höhere Temperaturen nach Herstellerangabe.',
    'FK S. 376, TB S. 166', { formel: 'ϑ_H ≈ ϑ_GSK + 40 °C', bild: 'fc-haerte' }),
];

/** Bildname (Feld `bild` im Wissen) → Funktion. */
export const BILDER: Record<string, () => SVGSVGElement> = {
  'fc-gitter': () => B.gitterBild('krz', { name: true }),
  'fc-kfz': () => B.gitterBild('kfz', { name: true }),
  'fc-kurve': () => B.abkuehlkurve(),
  'fc-schliff': () => B.schliff('ferritPerlit', { titel: 'Ferrit + Perlit' }),
  'fc-ganz': () => B.fecGanz(),
  'fc-stahlecke': () => B.stahlecke(),
  'fc-haerte': () => B.stahlecke({ haerte: { c: 0.45, zeige: true }, felder: false }),
};
