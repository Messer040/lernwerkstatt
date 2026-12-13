// Probeklausur «Getriebe» im Stil der Klausuren Maschinentechnik (3. Sem.). Der Lehrer baut die Tests aus Machine World
// (Elias 13.12.): darum Wissensfragen genau entlang MW 4.6.1 (S. 151–159) und Rechnen wie MW 4.6.2. Eigene Worte, eigene Werte.
// Punkte im Aufgabentitel, total 30 P.
import { task, type Task } from '../../../core/types';
import { eq, m, v } from '../../../core/text';
import { fmt, mischen, pick } from '../../../core/zahl';
import { ord, RF, W } from '../hilfe';
import { reihe } from '../uebersetzung/bilder';
import { getriebe } from './bilder';
import { differential, planet } from './planeten';
import * as B from './mw/bilder';

const SRC = 'Probeklausur Getriebe (Stil Klausur, nach Machine World 4.6)';
type A3 = [string, boolean, string][];

/** Vier zufällige Aussagen, mindestens eine richtige und eine falsche. */
const vierAus = (a: A3) => {
  for (;;) {
    const idx = mischen([...a.keys()]).slice(0, 4);
    const w = idx.filter((i) => a[i][1]).length;
    if (w > 0 && w < 4) return idx;
  }
};
const rfListe = (a: A3, idx: number[]) => idx.map((i, n) => RF(`${'abcd'[n]}) ${a[i][0]}`, a[i][1], a[i][2]));
const rfLoesung = (a: A3, idx: number[]) => idx.map((i) => `${a[i][1] ? 'Richtig' : 'Falsch'}: ${a[i][0]} ${a[i][2]}`);

/** Getriebe ohne Schaltung (MW S. 156). */
const OHNE: A3 = [
  ['Getriebe ohne Schaltung setzt man ein, wenn grosse Drehmomente bei kleinen Drehzahlen gefordert sind.', true, 'So steht es im Buch: grosse Drehmomente, kleine Drehzahlen.'],
  ['Ein Stirnradgetriebe schafft pro Zahnradstufe Übersetzungen bis etwa i = 6.', true, 'Für grössere Übersetzungen braucht es zusätzliche Stufen.'],
  ['Ein Stirnradgetriebe schafft pro Zahnradstufe Übersetzungen bis etwa i = 100.', false, 'Bis etwa i = 100 schafft das Schneckengetriebe. Stirnräder: bis etwa 6 pro Stufe.'],
  ['Schneckengetriebe übertragen Drehbewegungen bei sich kreuzenden Wellen und sind selbsthemmend.', true, 'Die Schnecke kann das Rad drehen, das Rad aber nicht die Schnecke.'],
  ['Bei einer Umdrehung dreht die Schnecke das Schneckenrad um einen ganzen Zahn pro Gang weiter.', true, 'Sie schiebt das Rad um ihre Steigung weiter. Darum sind Übersetzungen bis 1 : 100 möglich.'],
  ['Kegelradgetriebe verbinden Wellen, die normalerweise im Winkel von 90° zueinander stehen.', true, 'Die Achsen schneiden sich, meist unter 90°.'],
  ['Kegelradgetriebe verbinden parallele Wellen.', false, 'Parallele Wellen verbindet das Stirnradgetriebe. Kegelräder: Achsen schneiden sich.'],
  ['Harmonic-Drive-Getriebe schaffen Übersetzungen von etwa 30 : 1 bis 320 : 1.', true, 'Darum nimmt man sie für Roboterachsen und das Nachführen grosser Parabolantennen.'],
  ['Ein Getriebemotor ist ein Motor mit angeflanschtem Getriebe.', true, 'Meist ein Elektromotor. Motor und Getriebe bilden eine Einheit.'],
  ['Ein Getriebemotor ist ein Getriebe, das selbst Energie erzeugt.', false, 'Kein Getriebe erzeugt Energie. Getriebemotor = Motor + angeflanschtes Getriebe.'],
];

/** Planetengetriebe und Differential (MW S. 159). */
const PLAN: A3 = [
  ['Ein Planetengetriebe besteht aus Sonnenrad, Hohlrad und mehreren Planetenrädern.', true, 'Die Planetenräder rollen zwischen Sonnenrad und Hohlrad ab. Sie sitzen auf dem Steg (Planetenträger).'],
  ['Die Last verteilt sich auf mehrere Planetenräder. Darum überträgt es bei kompakter Bauweise hohe Drehmomente.', true, 'Das ist der Hauptvorteil nach Buch.'],
  ['Beim Planetengetriebe muss das Hohlrad immer feststehen.', false, 'Jeder der drei Teile kann Antrieb, Abtrieb oder Festglied sein.'],
  ['Planetengetriebe mit verschiedenen Übersetzungen findet man in Automatikgetrieben von Fahrzeugen.', true, 'Durch Festhalten verschiedener Teile entstehen verschiedene Gänge.'],
  ['Beim Differentialgetriebe können sich alle Getriebeteile gleichzeitig drehen.', true, 'Darum dürfen die zwei Abtriebswellen verschieden schnell drehen.'],
  ['Das Differential verteilt das Antriebsmoment gleichmässig auf zwei Abtriebswellen, unabhängig von ihrer Drehzahl.', true, 'Anwendung: Antriebsachse beim Auto. In der Kurve dreht das äussere Rad schneller.'],
  ['Das Differential sorgt dafür, dass beide Antriebsräder immer gleich schnell drehen.', false, 'Umgekehrt: Es lässt verschiedene Drehzahlen zu. Gleich ist das Drehmoment.'],
  ['Planetengetriebe sind einfach und billig herzustellen.', false, 'Viele genaue Teile: aufwendig und teuer. Das ist ein Nachteil.'],
];

export const KLAUSUR: Task[] = [
  // 1) Was ist ein Getriebe? (3 P)
  task({
    id: 'gk1', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 1: Was ist ein Getriebe? (3 P)',
    gen: () => ({ o: ord(4, 4, 4) }),
    draw: () => getriebe('stirn'),
    text: () => 'a) Wo sitzt ein Getriebe in einer Maschine? b) Was übertragen Getriebe? c) Welche Grundfunktionen passen Getriebe an?',
    asks: (p) => [
      W('a) Lage', p.o[0], 'zwischen Antriebseinheit (Motor) und Arbeitseinheit', [
        ['zwischen Netzanschluss und Antriebseinheit (Motor)', 'Dort sitzt die Steuerung oder der Schalter. Das Getriebe kommt nach dem Motor.'],
        ['zwischen Arbeitseinheit und Werkstück', 'Dort sitzt das Werkzeug.'],
        ['zwischen Gehäuse und Fundament', 'Dort sitzen Dämpfungselemente.'],
      ]),
      W('b) Getriebe übertragen', p.o[1], 'Kräfte, Bewegungen, Energie und Leistung', [
        ['Kräfte, Bewegungen, Strom und Spannung', 'Strom und Spannung überträgt ein Kabel. Ein mechanisches Getriebe überträgt Energie und Leistung.'],
        ['Kräfte, Wärme, Druck und Schall', 'Wärme und Schall sind Verluste, keine Aufgabe des Getriebes.'],
        ['nur Drehzahlen, aber keine Kräfte', 'Getriebe übertragen immer auch Kräfte und Drehmomente.'],
      ]),
      W('c) Grundfunktionen', p.o[2], 'Bewegungsrichtung, Achsrichtung, Achsdistanz', [
        ['Bewegungsrichtung, Achsrichtung, Werkstoff', 'Der Werkstoff ist keine Funktion des Getriebes.'],
        ['Schmierung, Kühlung, Dichtung', 'Das braucht ein Getriebe, es sind aber keine Grundfunktionen.'],
        ['Modul, Teilung, Zähnezahl', 'Das sind Masse der Zahnräder.'],
      ]),
    ],
    tipps: () => ['Antriebseinheit → Getriebe → Arbeitseinheit.', 'Merksatz MW: Getriebe ändern Drehzahlen, Drehmomente und Drehrichtungen.', 'Die drei Grundfunktionen sind drei Richtungen bzw. Abstände.'],
    loesung: () => [
      'a) Getriebe sind Baueinheiten zwischen Antriebseinheit (z. B. Motor) und Arbeitseinheit.',
      'b) Sie übertragen Kräfte, Bewegungen, Energie und Leistung.',
      'c) Sie passen Bewegungsrichtung, Achsrichtung und Achsdistanz an. Dabei ändern sie Drehzahlen, Drehmomente und Drehrichtungen.',
      'Beispiele aus dem Buch: Winkelschleifer, Schaltgetriebe mit 7-Gang-Handschaltung, Kleinstgetriebe in der Medizinaltechnik.',
    ],
  }),

  // 2) Zwischenrad (2 P), MW 4.6.1
  task({
    id: 'gk2', karte: 'klausur', stufe: 1, familie: 'begruenden', src: SRC,
    title: 'Klausur 2: Wirkung eines Zwischenrads (2 P)',
    gen: () => ({ z: pick([[18, 30, 36], [20, 26, 40], [16, 24, 48], [24, 30, 36]]), o: ord(4, 4) }),
    draw: (p) => reihe({ zs: p.z, cw: true, oben: ['z_1', 'Zwischenrad', 'z_2'], nurErster: true }),
    text: () => 'Welche Auswirkungen hat ein Zwischenrad bei einem Zahnradgetriebe a) auf das Übersetzungsverhältnis, b) auf die Drehrichtung?',
    asks: (p) => [
      W('a) Übersetzungsverhältnis', p.o[0], 'bleibt gleich, i = z_2 : z_1', [
        ['wird grösser, i = z_Zw : z_1 · z_2', 'Die Zähnezahl des Zwischenrads kürzt sich heraus. Es treibt und wird getrieben.'],
        ['wird kleiner, weil ein Rad mehr dreht', 'Ein Rad mehr ändert i nicht, nur den Achsabstand und die Drehrichtung.'],
        ['wird verdoppelt, weil es zwei Stufen sind', 'Die zwei Stufen heben sich auf: z_Zw : z_1 · z_2 : z_Zw = z_2 : z_1.'],
      ]),
      W('b) Drehrichtung', p.o[1], 'Der Abtrieb dreht gleich wie der Antrieb.', [
        ['Der Abtrieb dreht gegen den Antrieb.', 'Das gilt ohne Zwischenrad. Das Zwischenrad kehrt die Richtung noch einmal um.'],
        ['Der Abtrieb steht still.', 'Drei Räder in einer Reihe drehen frei.'],
        ['Die Drehrichtung hängt von der Grösse des Zwischenrads ab.', 'Die Grösse spielt keine Rolle. Nur die Anzahl der Räder zählt.'],
      ]),
    ],
    tipps: () => ['Schreibe i für beide Stufen auf und multipliziere.', 'Jedes Aussenrad kehrt die Drehrichtung um.'],
    loesung: (p) => [
      `a) ${eq('i = z_Zw : z_1 · z_2 : z_Zw = z_2 : z_1')}. Hier ${p.z[2]} : ${p.z[0]} = ${fmt(p.z[2] / p.z[0], 3)}, egal wie gross das Zwischenrad ist.`,
      'b) Ohne Zwischenrad dreht der Abtrieb gegen den Antrieb. Mit Zwischenrad dreht er gleich wie der Antrieb.',
      'Das Zwischenrad überbrückt zudem einen grösseren Achsabstand.',
    ],
  }),

  // 3) Systematik: Energieübertragung (3 P)
  task({
    id: 'gk3', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 3: Mechanisch, pneumatisch, hydraulisch (3 P)',
    gen: () => ({ o: ord(4, 4, 4) }),
    draw: () => B.energie('hydraulisch'),
    text: () => 'Energie wird in Getrieben mechanisch, pneumatisch oder hydraulisch übertragen. a) Wann eignet sich die pneumatische Übertragung? b) Wann die hydraulische? c) Was ist ein Vorteil der Pneumatik gegenüber der Hydraulik?',
    asks: (p) => [
      W('a) Pneumatisch, wenn …', p.o[0], 'schnelle Bewegungen ausgeführt werden müssen', [
        ['sehr hohe Kräfte nötig sind', 'Das ist die Stärke der Hydraulik.'],
        ['die Drehzahl stufenlos genau einstellbar sein muss', 'Luft lässt sich zusammendrücken. Genaue Drehzahlen sind schwierig.'],
        ['grosse Achsabstände überbrückt werden müssen', 'Das machen Riemen und Ketten.'],
      ]),
      W('b) Hydraulisch, wenn …', p.o[1], 'hohe Kräfte erforderlich sind', [
        ['schnelle Bewegungen ausgeführt werden müssen', 'Das ist die Stärke der Pneumatik.'],
        ['keine Rückleitung möglich ist', 'Öl muss immer zurück in den Behälter.'],
        ['Wellen sich unter 90° schneiden', 'Das löst ein Kegelradgetriebe.'],
      ]),
      W('c) Vorteil Pneumatik', p.o[2], 'Es ist keine Rückleitung erforderlich.', [
        ['Sie erzeugt höhere Kräfte als die Hydraulik.', 'Umgekehrt. Hohe Kräfte: Hydraulik.'],
        ['Luft lässt sich nicht zusammendrücken.', 'Doch, Luft ist zusammendrückbar. Öl fast nicht.'],
        ['Sie arbeitet ohne Druck.', 'Pneumatik arbeitet mit Druckluft.'],
      ]),
    ],
    tipps: () => ['Pneumatik = Druckluft, Hydraulik = Öl.', 'Luft entweicht ins Freie. Öl braucht einen Rücklauf.'],
    loesung: () => [
      'a) Pneumatisch: schnelle Bewegungen, keine Rückleitung nötig. Beispiel: automatische Spann- und Transporteinrichtungen an Werkzeugmaschinen.',
      'b) Hydraulisch: hohe Kräfte. Beispiel Fräsmaschine: Werkzeugspannung in der Arbeitsspindel und Tischklemmung werden hydraulisch gelöst.',
      'c) Die Druckluft geht nach der Arbeit ins Freie. Es braucht keine Rückleitung.',
    ],
  }),

  // 4) Systematik: Übersetzung, Einteilung (4 P)
  task({
    id: 'gk4', karte: 'klausur', stufe: 2, familie: 'bild', src: SRC,
    title: 'Klausur 4: Einteilung der mechanischen Getriebe (4 P)',
    gen: () => ({ o: ord(4, 4, 4, 4) }),
    draw: () => B.malteser(4),
    text: () => 'a) Nennen Sie ein ungleichförmig übersetzendes Getriebe aus dem Buch. b) Welche drei Gruppen von Rädergetrieben gibt es? c) Wie überträgt ein Reibradgetriebe das Drehmoment? d) Was ist beim stufenlosen Reibradgetriebe besonders?',
    asks: (p) => [
      W('a) Ungleichförmig', p.o[0], 'Malteserkreuzgetriebe', [
        ['Stirnradgetriebe', 'Ein Stirnradpaar übersetzt gleichförmig: konstanter Antrieb, konstanter Abtrieb.'],
        ['Kegelradgetriebe', 'Kegelräder übersetzen gleichförmig.'],
        ['Zahnriemengetriebe', 'Ein Zahnriemen übersetzt gleichförmig.'],
      ]),
      W('b) Rädergetriebe', p.o[1], 'Zahnradgetriebe, Hüllgetriebe, Reibradgetriebe', [
        ['Zahnradgetriebe, Kettengetriebe, Riemengetriebe', 'Ketten- und Riemengetriebe gehören beide zu den Hüllgetrieben. Es fehlt das Reibradgetriebe.'],
        ['Stirnradgetriebe, Kegelradgetriebe, Schneckengetriebe', 'Das sind Unterarten der Zahnradgetriebe.'],
        ['mechanische, pneumatische, hydraulische Getriebe', 'Das ist die Einteilung nach der Energieübertragung.'],
      ]),
      W('c) Reibradgetriebe überträgt', p.o[2], 'kraftschlüssig über Reibräder oder Wälzkörper', [
        ['formschlüssig über Zähne', 'Das macht ein Zahnradgetriebe.'],
        ['formschlüssig über eine Kette', 'Das macht ein Kettengetriebe (Hüllgetriebe).'],
        ['hydraulisch über Drucköl', 'Das ist eine hydraulische Energieübertragung.'],
      ]),
      W('d) Besonders', p.o[3], 'Die Drehzahl lässt sich stufenlos verstellen, auch bei laufender Maschine.', [
        ['Die Drehzahl lässt sich nur im Stillstand in Stufen schalten.', 'Das gilt für Schieberad-Getriebe. Reibradgetriebe verstellt man stufenlos, im Stillstand oder im Lauf.'],
        ['Die Übersetzung bleibt immer fest.', 'Gerade das nicht: Es ist ein stufenloses Getriebe.'],
        ['Es überträgt ganz ohne Schlupf.', 'Kraftschluss hat immer etwas Schlupf.'],
      ]),
    ],
    tipps: () => ['Ungleichförmig: Bügelsäge, Scheibenwischer, Nocken, Malteserkreuz.', 'Hüllgetriebe = Riemen und Ketten.', 'Reibung = kraftschlüssig.'],
    loesung: () => [
      'a) Ungleichförmig nach Buch: Maschinenbügelsäge, Scheibenwischergetriebe, Nockengetriebe zur Ventilsteuerung, Malteserkreuzgetriebe.',
      'b) Rädergetriebe: Zahnradgetriebe (Stirnrad-, Kegelrad-, Schnecken-, Schraubenrad-, Spezialgetriebe), Hüllgetriebe (Riemen, Ketten), Reibradgetriebe.',
      'c) Kraftschlüssig über Reibräder oder Wälzkörper (Kugeln, Rollen, Ringe, Kegel).',
      'd) Bei konstanter Antriebsdrehzahl stellt man die Abtriebsdrehzahl stufenlos zwischen kleinster und grösster Drehzahl ein, im Stillstand oder im Lauf.',
      'Gleichförmige Getriebe teilt man ein in einstufig, mehrstufig, stufenlos und in formschlüssig, kraftschlüssig.',
    ],
  }),

  // 5) Rechnen i, n2, M2 (4 P), Stil MW 4.6.2 / 4.6.7
  task({
    id: 'gk5', karte: 'klausur', stufe: 2, familie: 'rechnen', src: SRC,
    title: 'Klausur 5: Übersetzung, Drehzahl, Drehmoment (4 P)',
    gen: () => { const [z1, z2] = pick([[17, 51], [18, 54], [16, 56], [20, 50], [19, 76], [15, 45], [22, 66]]); return { z1, z2, n1: pick([1400, 1450, 2800, 2900]), M1: pick([12, 20, 25, 30, 40]), o: ord(3) }; },
    draw: (p) => reihe({ zs: [p.z1, p.z2], cw: true, unten: [`n_1 = ${p.n1}/min`, 'n_2 = ?'], nurErster: true }),
    text: (p) => `Ein einstufiges Zahnradgetriebe: ${v('n_1 = ' + p.n1 + '/min')}, z_1 = ${p.z1}, z_2 = ${p.z2}, ${m('M_1 = ' + p.M1 + ' Nm')}. Ohne Verluste. Berechnen Sie a) i, b) n_2, c) M_2. d) Ist das eine Übersetzung ins Langsame oder ins Schnelle?`,
    asks: (p) => {
      const i = p.z2 / p.z1;
      return [
        { k: 'a) i', unit: '', v: i, d: 3 },
        { k: 'b) n_2', unit: '1/min', v: p.n1 / i, d: 1 },
        { k: 'c) M_2', unit: 'Nm', v: p.M1 * i, d: 1 },
        W('d) Übersetzung', p.o[0], 'ins Langsame', [['ins Schnelle', 'i > 1: Der Abtrieb dreht langsamer als der Antrieb.'], ['weder noch, i = 1', `i = ${fmt(i, 2)}, nicht 1.`]]),
      ];
    },
    fehler: (p) => [
      { ask: 0, v: p.z1 / p.z2, msg: 'Verkehrt: i = n_1 : n_2 = z_2 : z_1.' },
      { ask: 1, v: (p.n1 * p.z2) / p.z1, msg: 'Das grosse Rad dreht langsamer: n_2 = n_1 : i.' },
      { ask: 2, v: (p.M1 * p.z1) / p.z2, msg: 'Ins Langsame steigt das Drehmoment: M_2 = M_1 · i.' },
    ],
    tipps: () => ['i = n_1 : n_2 = z_2 : z_1 = d_2 : d_1.', 'n_2 = n_1 : i.', 'M_2 = M_1 · i (ohne Verluste).'],
    loesung: (p) => {
      const i = p.z2 / p.z1;
      return [
        `geg: n_1 = ${p.n1}/min, z_1 = ${p.z1}, z_2 = ${p.z2}, M_1 = ${p.M1} Nm · ges: i, n_2, M_2`,
        `a) ${eq('i = z_2 : z_1')} = ${p.z2} : ${p.z1} = ${fmt(i, 3)}`,
        `b) ${eq(v('n_2') + ' = ' + v('n_1') + ' : i')} = ${p.n1}/min : ${fmt(i, 3)} = ${v(fmt(p.n1 / i, 1) + '/min')}`,
        `c) ${eq(m('M_2') + ' = ' + m('M_1') + ' · i')} = ${p.M1} Nm · ${fmt(i, 3)} = ${m(fmt(p.M1 * i, 1) + ' Nm')}`,
        'd) i > 1: ins Langsame. Drehzahl sinkt, Drehmoment steigt.',
      ];
    },
  }),

  // 6) Getriebe ohne Schaltung (4 P), MW S. 156
  task({
    id: 'gk6', karte: 'klausur', stufe: 1, familie: 'fehler', src: SRC,
    title: 'Klausur 6: Getriebe ohne Schaltung, richtig oder falsch (4 P)',
    gen: () => ({ i: vierAus(OHNE), a: pick(['stirn', 'kegel', 'schnecke'] as const) }),
    draw: (p) => getriebe(p.a),
    text: () => 'Beurteilen Sie die Aussagen zu Getrieben ohne Schaltung mit «richtig» oder «falsch».',
    asks: (p) => rfListe(OHNE, p.i),
    tipps: () => ['Stirnrad: parallel, bis i = 6 pro Stufe. Schnecke: kreuzend, selbsthemmend, bis 1 : 100.', 'Kegelrad: meist 90°. Harmonic Drive: 30 : 1 bis 320 : 1.'],
    loesung: (p) => rfLoesung(OHNE, p.i),
  }),

  // 7) Schaltbare Getriebe (3 P), MW S. 157–158
  task({
    id: 'gk7', karte: 'klausur', stufe: 2, familie: 'begruenden', src: SRC,
    title: 'Klausur 7: Schieberad- oder Kupplungs-Getriebe (3 P)',
    gen: () => ({ o: ord(4, 4, 4) }),
    draw: () => B.planBloecke([2, 3]),
    text: () => 'a) Wie kommt ein Zahnradpaar im Schieberad-Getriebe in Eingriff? b) Was ist beim Kupplungs-Getriebe anders? c) Welche Hilfsmittel benutzt man für die Getriebedarstellung?',
    asks: (p) => [
      W('a) Schieberad-Getriebe', p.o[0], 'Geradverzahnte Räder oder Blöcke werden axial verschoben.', [
        ['Schrägverzahnte Räder werden axial verschoben.', 'Schräge Zähne lassen sich schlecht einschieben. Im Buch: geradverzahnte Paare.'],
        ['Eine Kupplung verbindet das Rad mit der Welle.', 'Das ist das Kupplungs-Getriebe.'],
        ['Ein Reibring wird radial verstellt.', 'Das ist ein stufenloses Reibradgetriebe.'],
      ]),
      W('b) Kupplungs-Getriebe', p.o[1], 'Alle Zahnräder sind stets im Eingriff, eine Kupplung schaltet.', [
        ['Nur ein Zahnradpaar ist im Eingriff, die anderen sind ausgerückt.', 'Das beschreibt das Schieberad-Getriebe.'],
        ['Es gibt keine Zahnräder, nur Kupplungen.', 'Die Zahnräder übersetzen, die Kupplungen wählen das Paar.'],
        ['Die Räder werden von Hand verschoben.', 'Verschieben ist das Schieberad-Prinzip.'],
      ]),
      W('c) Hilfsmittel', p.o[2], 'Getriebeplan, Drehzahlbild, Kraftflussbild', [
        ['Getriebeplan, Stückliste, Schnittbild', 'Stückliste und Schnitt gehören zur Fertigungszeichnung.'],
        ['Drehzahlbild, Leistungsschild, Schaltplan', 'Leistungsschild und Schaltplan gehören zum Motor bzw. zur Elektrik.'],
        ['Kraftflussbild, Zahnradzeichnung, Explosionszeichnung', 'Im Buch stehen genau drei: Getriebeplan, Drehzahlbild, Kraftflussbild.'],
      ]),
    ],
    tipps: () => ['Schieberad: Räder werden verschoben. Kupplung: Räder bleiben im Eingriff.', 'Die Verschiebung kann von Hand, hydraulisch, pneumatisch oder elektrisch erfolgen.'],
    loesung: () => [
      'a) Geradverzahnte Zahnradpaare, Stirnradsätze oder Schiebeblöcke werden axial verschoben. Von Hand, hydraulisch, pneumatisch oder elektrisch.',
      'b) Alle Zahnräder sind stets im Eingriff. Eine elektrisch oder mechanisch betätigte Kupplung verbindet das gewünschte Rad mit der Welle.',
      'c) Getriebeplan, Drehzahlbild und Kraftflussbild.',
      'Schaltbare Getriebe vereinigen mehrere Rädergetriebe. Man stellt mehrere Drehzahlen, Drehmomente und Drehrichtungen ein.',
    ],
  }),

  // 8) Planeten und Differential (4 P), MW S. 159
  task({
    id: 'gk8', karte: 'klausur', stufe: 2, familie: 'fehler', src: SRC,
    title: 'Klausur 8: Planetengetriebe und Differential (4 P)',
    gen: () => ({ i: vierAus(PLAN), d: Math.random() < 0.5 }),
    draw: (p) => (p.d ? differential() : planet({ fest: null, legende: true })),
    text: () => 'Beurteilen Sie die Aussagen zu Planetengetriebe und Differentialgetriebe mit «richtig» oder «falsch».',
    asks: (p) => rfListe(PLAN, p.i),
    tipps: () => ['Teile: Sonnenrad, Hohlrad, Planetenräder auf dem Steg.', 'Jeder der drei Teile kann Antrieb, Abtrieb oder Festglied sein.', 'Differential: gleiches Moment, verschiedene Drehzahlen.'],
    loesung: (p) => [...rfLoesung(PLAN, p.i), 'Vorteile: hohe Drehmomente bei kompakter Bauweise, An- und Abtrieb auf einer Achse. Nachteile: viele genaue Teile, teuer, aufwendige Schmierung.'],
  }),

  // 9) Schneckengetriebe Vorschub (3 P), Stil MW 4.6.11 / 4.6.12
  task({
    id: 'gk9', karte: 'klausur', stufe: 3, familie: 'kette', src: SRC,
    title: 'Klausur 9: Vorschubgetriebe mit Schnecke (3 P)',
    gen: () => ({ z1: pick([1, 2]), n1: pick([30, 50, 60, 80]), z2: pick([40, 50, 60]), z3: pick([16, 18, 20]), m: pick([2, 2.5, 3]), o: ord(4) }),
    draw: (p) => B.vorschub(p),
    text: (p) => `Eine ${p.z1}-gängige Schnecke dreht mit ${v('n_1 = ' + p.n1 + '/min')} und treibt ein Schneckenrad mit z_2 = ${p.z2}. Auf derselben Welle sitzt ein Ritzel z_3 = ${p.z3}, m = ${fmt(p.m)} mm, das die Bohrspindel über eine Zahnstange bewegt. a) Berechnen Sie die Drehzahl des Schneckenrads. b) Berechnen Sie den Vorschub der Bohrspindel pro Minute. c) Wo werden Schneckengetriebe eingesetzt?`,
    asks: (p) => {
      const n2 = (p.n1 * p.z1) / p.z2;
      return [
        { k: 'a) n_2', unit: '1/min', v: n2, d: 3 },
        { k: 'b) v_f', unit: 'mm/min', v: Math.PI * p.m * p.z3 * n2, d: 1 },
        W('c) Einsatz', p.o[0], 'Hubwerke, Förderbänder, Teilapparate, Vorschubantriebe', [
          ['Schleifspindeln, Ventilatoren, Turbinen', 'Die drehen schnell. Die Schnecke übersetzt stark ins Langsame.'],
          ['Fahrradantriebe, Nockenwellen, Lichtmaschinen', 'Dort liegen die Wellen parallel. Kette oder Riemen passen besser.'],
          ['Uhren, Messuhren, Tachometer', 'Dort nimmt man kleine Stirnräder.'],
        ]),
      ];
    },
    fehler: (p) => { const n2 = (p.n1 * p.z1) / p.z2; return [
      { ask: 0, v: (p.n1 * p.z2) / p.z1, msg: 'Das Schneckenrad dreht viel langsamer: n_2 = n_1 · z_1 : z_2.' },
      { ask: 1, v: p.m * p.z3 * n2, msg: 'π fehlt: Pro Umdrehung rollt das Ritzel um π · d_3 ab.' },
    ]; },
    tipps: () => ['Die Gangzahl der Schnecke zählt wie eine Zähnezahl: i = z_2 : z_1.', 'd_3 = m · z_3. Vorschub v_f = π · d_3 · n_2.'],
    loesung: (p) => { const n2 = (p.n1 * p.z1) / p.z2; return [
      `a) ${eq(v('n_2') + ' = ' + v('n_1') + ' · z_1 : z_2')} = ${p.n1}/min · ${p.z1} : ${p.z2} = ${v(fmt(n2, 3) + '/min')}`,
      `b) d_3 = m · z_3 = ${fmt(p.m)} mm · ${p.z3} = ${fmt(p.m * p.z3)} mm. ${eq(v('v_f') + ' = π · d_3 · ' + v('n_2'))} = π · ${fmt(p.m * p.z3)} mm · ${fmt(n2, 3)}/min = ${v(fmt(Math.PI * p.m * p.z3 * n2, 1) + ' mm/min')}`,
      'c) Schneckengetriebe: Wellen kreuzen sich, grosse Übersetzung (bis 1 : 100), selbsthemmend. Einsatz: Hubwerke, Aufzüge, Förderbänder, Teilapparate, Vorschübe.',
    ]; },
  }),
];
