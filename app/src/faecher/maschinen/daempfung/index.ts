// Kapitel «Dämpfungselemente» nach Machine World Kap. 4.9 (Seiten von Elias, 10.12.2026).
import type { Begriff, Kapitel } from '../../../core/types';
import { eq, f, l, v } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { KLAUSUR } from './klausur';
import { ABWECHSLUNG } from './abwechslung';
import * as B from './bilder';

const q = (frage: string, wort: string, erkl: string, o: Partial<Begriff> = {}): Begriff => ({ frage, wort, erkl, ...o });

const BEGRIFFE: Begriff[] = [
  q('Was macht aus der Energie einer Schwingung Wärme, so dass die Ausschläge schnell kleiner werden?', 'Dämpfung', 'Reibung nimmt der Schwingung bei jeder Bewegung Energie weg.', { falle: 'Eine Feder speichert Energie und gibt sie zurück. Sie allein dämpft kaum.', bsp: 'A Stahlfeder: schwingt lange. B Gummi: kommt schnell zur Ruhe.', bild: () => B.schwingungen(0.89, 0.48) }),
  q('Welche Dämpfungsart nutzt die innere Reibung in einem Elastomer?', 'Gummielastische Dämpfung', 'Der Werkstoff wird verformt und reibt innen. Er dämpft Schwingungen und Schall.', { bsp: 'Motorlager, Maschinenfuss, Gummipuffer.', bild: () => B.arten('gummi') }),
  q('Welche Dämpfungsart arbeitet mit einem verdichteten Gaspolster?', 'Pneumatische Dämpfung', 'Luft oder Stickstoff wird zusammengedrückt. Die Kraft steigt gegen das Ende stark an.', { falle: 'Das Gas speichert die Energie. Darum federt das Teil zurück.', bild: () => B.arten('luft') }),
  q('Welche Dämpfungsart presst eine Flüssigkeit durch enge Bohrungen?', 'Hydraulische Dämpfung', 'Der Strömungswiderstand bremst. Die Energie wird zu Wärme im Öl.', { merk: 'Schneller Kolben = grosse Kraft. Darum bremst sie am Anfang am stärksten.', bild: () => B.arten('oel') }),
  q('Wie heisst eine Federkennlinie, die mit dem Weg immer steiler wird?', 'Progressiv', 'Je weiter man drückt, desto mehr zusätzliche Kraft braucht jeder Millimeter.', { bsp: 'Gummi und Luftpolster.' }),
  q('Welche Beanspruchung soll man bei Gummi vermeiden, weil er sonst einreisst?', 'Zug', 'Gummi gehört auf Druck oder Schub. Wird er in die Länge gezogen, öffnen sich Risse, und er löst sich vom Metall.', { merk: 'Drücken oder schieben, nicht ziehen.', bsp: 'Bild 1 ist falsch (Zug), Bild 2 ist gut (Schub).', bild: () => B.einbau('zug', 'schub') }),
  q('Warum wird Gummi hart, wenn man ihn ganz einschliesst? Nenne die Eigenschaft.', 'Inkompressibel', 'Das heisst: nicht zusammendrückbar. Das Volumen bleibt gleich. Gummi braucht freie Seiten zum Ausweichen.', { bsp: 'Bild 1 ist falsch: Der Gummi ist eingeschlossen. Bild 2 ist gut: Zwischen den Klötzen ist Platz.', bild: () => B.einbau('topf', 'kloetze') }),
  q('Welcher schlauchförmige Gummikörper speichert die Luft in der Federung von Bussen und rollt sich beim Einfedern ab?', 'Rollbalg', 'Er ist oben und unten eingespannt und luftdicht. Der Luftdruck trägt die Last.', { bsp: 'Im Bild der dunkle Schlauch. Darin sitzt ein Dämpfer mit Öl (1), Gas (2) und Gummilager (3).', bild: () => B.federbein() }),
  q('Wie heisst es, wenn der Luftdruck an die Last angepasst wird, damit ein Fahrzeug immer gleich hoch steht?', 'Niveauregelung', 'Mehr Last braucht mehr Druck: F = p · A. Dazu braucht es einen Kompressor und Ventile.', { bsp: 'Bus an der Haltestelle, Ladehöhe beim Lastwagen.' }),
  q('Welches schwimmende Teil hält im hydropneumatischen Stossdämpfer Öl und Gas auseinander?', 'Trennkolben', 'Er verschiebt sich und gleicht Druck- und Volumenunterschiede aus. Der Gasdruck beträgt 20 bis 30 bar.', { bsp: 'Im Bild Teil 3. Links davon ist Öl, rechts Gas (4).', bild: () => B.hydropneu() }),
  q('Welches Bauteil bremst eine Masse über den ganzen Hub mit fast gleicher Kraft?', 'Industrie-Stossdämpfer', 'Beim Einfahren überfährt der Kolben eine Drosselbohrung nach der anderen. So bleibt der Druck fast gleich.', { merk: 'Kleinste Höchstkraft bei gleicher Energie und gleichem Hub.', bsp: 'Im Bild drückt der Kolben (5) das Öl durch die Drosselbohrungen (6). Die Feder (1) stellt ihn zurück.', bild: () => B.industrie('nummern') }),
  q('Welches Teil im Industrie-Stossdämpfer ist beim Bremsen zu und lässt das Öl beim Zurückfahren schnell durch?', 'Rückschlagventil', 'Eine Kugel schliesst beim Einfahren. Beim Rückzug drückt das Öl sie auf.', { bild: () => B.industrie('fluss') }),
  q('In welchen Raum fliesst beim Zweirohr-Dämpfer das Öl, das die Kolbenstange verdrängt?', 'Ausgleichsraum', 'Er liegt zwischen innerem und äusserem Rohr. Das Öl fliesst durch das Bodenventil hinein und wieder zurück. Oben ist Luft.', { bild: () => B.zweirohr('ein', false) }),
];

export const daempfung: Kapitel = {
  id: 'daempfung',
  title: 'Dämpfungselemente',
  kurz: 'Gummielastische, pneumatische und hydraulische Dämpfung, Einbauregeln für Gummi, Luftfeder, Industrie-Stossdämpfer, Zweirohr-Dämpfer, Bremskraft',
  formeln: [
    { name: 'Aufgabe', f: 'Schwingungen und Stösse schnell abbauen', g: 'Schwingungen dämpfen, Teile elastisch verbinden, Anschläge federn' },
    { name: 'Dämpfungsarten', f: 'gummielastisch (GE) · pneumatisch (P) · hydraulisch (H)', g: 'Innere Reibung im Gummi, verdichtetes Gas, Öl durch Bohrungen. Kombinieren ist möglich' },
    { name: 'Gummi einbauen', f: 'Druck oder Schub, Platz zum Ausweichen', g: 'Nicht auf Zug, nicht einschliessen, nicht mit einer Schraube überbrücken' },
    { name: 'Ausschlag nach n Schwingungen', f: eq(`${l('A_n')} = ${l('A_0')} · qⁿ`), g: 'q = Verhältnis von einem Ausschlag zum nächsten. Kleines q = gute Dämpfung' },
    { name: 'Luftfeder', f: eq(`${f('F')} = ${v('p')} · A`), g: 'p = Überdruck, A = wirksame Fläche. 1 bar = 10 N/cm²' },
    { name: 'Bewegungsenergie', f: eq(`${v('W')} = m · ${v('v')}² : 2`), g: 'm in kg, v in m/s, W in J (= N·m)' },
    { name: 'Mittlere Bremskraft', f: eq(`${f('F')} = ${v('W')} : ${l('s')}`), g: 's = Bremsweg (Hub) in m. Doppelter Weg = halbe Kraft' },
    { name: 'Geschwindigkeit im Hub', f: eq(`${v('v')} = ${v('v_0')} · √(1 − ${l('s')} : ${l('s_H')})`), g: 'Nur bei gleichbleibender Bremskraft. s_H = ganzer Hub' },
    { name: 'Wärme im Dämpfer', f: eq(`${v('Q')} = ${v('W')} · n`), g: 'n = Anzahl Hübe. Leistung P = Q : t' },
  ],
  karten: [
    { id: 'grund', title: 'Grundlagen der Dämpfung', ziel: 'Du nennst die drei Dämpfungsarten und ihre Aufgaben und liest Schwingungsdiagramme.' },
    { id: 'gummi', title: 'Gummielemente', ziel: 'Du beurteilst, ob Gummi richtig eingebaut ist, und ordnest Bauteilen Funktion und Prinzip zu.', hilfreich: ['grund'] },
    { id: 'fluid', title: 'Dämpfen mit Luft und Öl', ziel: 'Du unterscheidest die Kennlinien und erklärst Luftfeder und hydropneumatischen Stossdämpfer.', hilfreich: ['grund'] },
    { id: 'stoss', title: 'Stossdämpfer im Schnitt', ziel: 'Du benennst die Teile von Industrie-Stossdämpfer und Zweirohr-Dämpfer und erklärst den Weg des Öls.', hilfreich: ['fluid'] },
    { id: 'rechnen', title: 'Bremsen rechnen', ziel: 'Du rechnest Energie, Bremskraft, Wärme und die Geschwindigkeit im Hub.', hilfreich: ['stoss'] },
    { id: 'klausur', title: 'Probeklausur Dämpfungselemente (30 P)', ziel: 'Du löst eine Klausur wie beim Lehrer: Aufgabe und Einteilung, Gummi, Luft und Öl, Kennlinien, Stossdämpfer und die Buchaufgaben nach Machine World 4.9.' },
  ],
  erkl: {
    lesen: ['Dunkel mit Kreuzschraffur ist Gummi.', 'Gelb ist Öl, hellblau ist Luft oder Gas.', 'Schraffiert ist geschnittenes Metall. Kolbenstangen und Schrauben sind nicht schraffiert.', 'Magenta sind Kräfte, blau Längen, orange Bewegung, Schwingung und Ölfluss.'],
    alltag: 'Spring von einem Stuhl. Mit steifen Beinen tut es weh, mit gebeugten Knien nicht. Die Energie ist gleich, aber der Bremsweg ist länger. Genau das macht ein Dämpfer.',
    falle: 'Federn und Dämpfen sind nicht dasselbe. Eine Feder speichert Energie und gibt sie zurück. Ein Dämpfer macht daraus Wärme.',
    test: 'Gummi auf Druck oder Schub beanspruchen und Platz lassen. Luft: Kraft steigt am Ende. Öl: Kraft gross am Anfang. Industrie-Stossdämpfer: Kraft fast konstant.',
  },
  begriffe: BEGRIFFE,
  aufgaben: [...AUFGABEN, ...KLAUSUR, ...ABWECHSLUNG],
};
