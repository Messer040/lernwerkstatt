// Bild-Erklärung Probeklausur Kupplungen (kk1–kk3, kk7, kk8, kk10). kk4 steht bei 4.7.1, kk5/kk6/kk9 bei den Schaltkupplungen.
import type { SchrittMap } from '../../../core/erklaerung';
import type { ChoiceAsk } from '../../../core/types';
import { C } from '../../../core/draw/svg';
import { E, mitZeilen, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import type { Art, Versatz } from './bilder';
import { NAME } from './aufgaben';
import { frage, R } from './erklaerung-471';
import { SEH, achsen, stoesse, urteile, vergleich, zwang } from './erklaerung-grund';
import { PUMPE, TURBINE, fliehAussen, fliehInnen, gebrochen, rollen, rutschDruck, rutscht } from './erklaerung-selbst';
import { ROT, bogen, merk, pfeil, rahmen, ring, weg, wort } from './erklaerung-bilder';

const kb = (a: Art): Bild => () => B.kupplungsbild(a);
const st: Bild = () => B.stroemung({ nummern: true });
const vier = (id: string, p: unknown) => [0, 1, 2, 3].map((i) => frage(id, p, i)) as ChoiceAsk[];

const NICHT: [string, string, Bild][] = [
  ['zu unterteilen oder zu verlängern', 'Zwei kurze Wellen lassen sich leichter einbauen als eine lange. Fest verschraubt wirken sie wie eine einzige.', merk('flansch')],
  ['Starre Kupplungen gleichen', 'Starr heisst fest. Liegen die Wellen falsch, werden sie verbogen (Pfeile). Ausgleichen können nur nachgiebige Kupplungen.', zwang('radial')],
  ['Längenänderungen durch', 'Warme Wellen werden länger. Eine längsbewegliche, drehstarre Kupplung schiebt sich zusammen. So drückt nichts auf die Lager.', pfeil(kb('gelenkwelle'), 'L', [251, 90, 205, 81], [251, 90, 297, 99])],
  ['nicht fluchtende Wellen, z', 'Biegt sich eine Welle durch, stehen die Achsen schief. Ballige Zähne lassen dieses Kippen zu.', bogen(merk('bogenzahn'), 360, 165, 210, -10, 10, 'L', true)],
  ['Drehstarre Kupplungen dämpfen', 'Der Name sagt es: In Drehrichtung sind sie <b>starr</b>. Zahn liegt an Zahn, jeder Stoss geht voll weiter. Dämpfen ist die Aufgabe der elastischen.', weg('bogenzahn')],
  ['längsbeweglich, querbeweglich', 'Für jeden Lagefehler gibt es eine Bauart: längs das Schiebestück, quer die Kreuzscheibe, im Winkel die Bogenzähne.', merk('oldham')],
  ['Stösse und gleichen geringe', 'Gummi oder Federn geben nach. Das nimmt die Spitzen weg und lässt einen kleinen Versatz zu.', stoesse(true)],
  ['grosse Lagefehler ohne Folgen', 'Achte auf «grosse» und «ohne Folgen». Der Gummi wird bei jeder Umdrehung gewalkt, wird warm und reisst früher.', wort(merk('wulst'), 320, 322, 'nur kleine Lagefehler', ROT)],
  ['zwischen Elektromotor und Pumpe', 'Die Pumpe fördert stossweise. Der Gummi hält die Stösse vom Motor fern.', stoesse(true)],
  ['für hohe Temperaturen', 'Gummi wird bei Hitze hart und spröde. In 4.7.1 hat die Gummihülsenkupplung darum nur V und kein T.', wort(merk('huelse'), 320, 322, 'nur V, kein T', ROT)],
];
const SPEZ: [string, string, Bild][] = [
  ['Vorspannung der Anpressfeder', 'Die Feder presst das Rad an die Beläge. Mehr Vorspannung gibt mehr Reibung, also ein höheres erlaubtes Moment.', rutschDruck],
  ['rutscht die Rutschkupplung', 'Reibung hält nur bis zu einer Grenze. Darüber rutscht das Rad auf dem Belag. Nichts bricht.', rutscht],
  ['Abscherstifte oder Brechbolzen', 'Der Bolzen hat an der Kerbe den kleinsten Querschnitt. Dort bricht er zuerst. Danach braucht es einen neuen.', gebrochen],
  ['durch die Drehzahl betätigt', 'Sie sollen vor Überlast schützen. Überlast ist ein zu grosses <b>Drehmoment</b>. Darum heissen sie drehmomentbetätigt.', rahmen(() => B.baum(), 350, 206, 276, 62)],
  ['halten Zugfedern die Fliehgewichte', 'Die Federn ziehen nach innen (Pfeile). Erst bei hoher Drehzahl gewinnt die Fliehkraft.', fliehInnen],
  ['ziehen die Zugfedern', 'Hier sind Feder und Fliehkraft vertauscht. Nach aussen drückt die <b>Fliehkraft</b> (Pfeile). Die Federn ziehen immer nach innen.', fliehAussen],
  ['entkuppeln, wenn das getriebene', 'Das getriebene Teil ist schneller und schiebt die Rollen ins Weite. Dort klemmen sie nicht mehr.', rollen(false)],
  ['Freilaufkupplung ist eine drehmoment', 'Die Rollen klemmen nur in einer Drehrichtung. Die <b>Richtung</b> schaltet, nicht die Grösse des Moments.', rollen(true)],
  ['wie eine Pumpe', 'Links treibt der Motor das Rad an, es schleudert das Öl nach aussen: Pumpe. Rechts dreht das Öl das Rad: Turbine.', ring(st, PUMPE, TURBINE)],
  ['kleine Massen', 'Umgekehrt. Ihre Stärke ist das weiche Anfahren grosser Massen mit viel Leistung. Für kleine Antriebe wäre sie viel zu gross.', st],
];

export const KLAUSUR_SCHRITTE: SchrittMap = {
  kk1: (p) => E([
    ['a) fragt nach der Hauptaufgabe, b) nach Zusätzen. Denke dir bei a) die Kupplung weg: Was fehlt dann?', kb(p.a)],
    [`a) Rechts würde nichts mehr drehen. Kupplungen dienen ${R('kk1', p, 0)}. Schreib «Drehmoment» ins Prüfungsblatt, nicht nur «Kraft».`, p.a === 'kette' ? pfeil(merk('kette'), 'M', [110, 165, 300, 165], [340, 165, 540, 165]) : weg(p.a)],
    ['Nicht «Ändern von Drehzahl und Drehmoment»: Beide Seiten drehen gleich schnell. Ändern kann nur ein Getriebe.', wort(kb(p.a), 320, 322, 'links und rechts gleich: M und n', C.M)],
    [`b) Vier Wörter lernen: ${R('kk1', p, 1)}. Ausgleichen hilft bei Lagefehlern wie hier. Dämpfen hilft bei Stössen.`, achsen('radial')],
    ['Schalten heisst: ein- und auskuppeln, wenn man will. Unterbrechen heisst: bei Überlast trennen, wie hier der Brechbolzen. «Übersetzen» und «Lagern» gehören nicht dazu.', gebrochen],
  ]),
  kk2: (p) => { const x = p.leer as string, y = { starr: 130, drehstarr: 206, elastisch: 282 }[x]!; return E([
    ['Drei Teilfragen. Suche für a) das gelbe Feld und lies die grauen Beispiele darunter.', () => B.baum(x)],
    [`a) ${{ starr: 'Flansch und Schalen sind fest verschraubt. Nichts gibt nach', drehstarr: 'Bogenzahn und Gelenk dürfen kippen, sind aber in Drehrichtung fest', elastisch: 'Gummi und Metallfeder geben in Drehrichtung nach' }[x]}. Das Feld heisst ${R('kk2', p, 0)}.`, rahmen(() => B.baum(), 50, y, 236, 62)],
    [`b) Schau auf den linken Ast. Keine dieser Kupplungen kann trennen. Nicht schaltbar heisst: ${R('kk2', p, 1)}`, rahmen(() => B.baum(), 16, 82, 270, 262)],
    [`c) Beide lassen kleine Lagefehler zu, die starren nicht. Sie geben nach und gleichen aus: ${R('kk2', p, 2)}.`, rahmen(() => B.baum(), 50, 206, 236, 138)],
    ['Der rechte Ast ist hier falsch. Fremd-, drehmoment-, drehzahl- und richtungsbetätigt sind alle <b>schaltbar</b>. Lerne sie als eigene Vierergruppe.', rahmen(() => B.baum(), 316, 82, 310, 338)],
  ]); },
  kk3: (p) => E([
    [`Das Bild zeigt den Lagefehler «${{ axial: 'längs', radial: 'quer', winklig: 'winklig' }[p.v as 'axial' | 'radial' | 'winklig']}». Frage bei jeder Aussage: Kann diese Bauart nachgeben? In welche Richtung?`, achsen(p.v as Versatz)],
    ...urteile(vier('kk3', p), NICHT),
    ['Merkhilfe: Starr gibt nirgends nach. Drehstarr gibt längs, quer oder im Winkel nach. Elastisch gibt auch in Drehrichtung nach.', rahmen(() => B.baum(), 50, 130, 236, 214)],
  ]),
  kk7: (p) => E([
    ['Frage bei jeder Aussage: Was löst diese Kupplung aus? Drehmoment, Drehzahl oder Drehrichtung?', [() => B.rutsch(true), () => B.flieh(true, true), () => B.freilauf(true, true), st][p.b as number]],
    ...urteile(vier('kk7', p), SPEZ),
    ['Merkhilfe: <b>S</b>icherheit = Drehmoment, <b>F</b>liehkraft = Drehzahl, <b>F</b>reilauf = Richtung. Die Strömungskupplung überträgt mit Öl.', rahmen(() => B.baum(), 350, 206, 276, 214)],
  ]),
  kk8: (p) => E([
    ['a) bis c) fragen nach Beispielen. Überlege zuerst, was die Kupplung besonders gut kann. Suche dann eine Maschine, die genau das braucht. Das Bild gehört zu d).', () => B.freilauf(p.zu, true)],
    [`a) Die Sicherheitskupplung trennt bei zu grossem Moment. Es braucht eine Maschine, die plötzlich blockiert: ${R('kk8', p, 0)}.`, gebrochen],
    [`b) Die Fliehkraftkupplung greift erst bei hoher Drehzahl. Im Leerlauf ist sie offen. Das braucht die ${R('kk8', p, 1)}.`, fliehInnen],
    [`c) Öl gibt nach. So läuft eine schwere Masse weich an: ${R('kk8', p, 2)}.`, ring(st, PUMPE, TURBINE)],
    ['d) Beim Treten zieht das Ritzel die Rollen in den engen Teil. Sie klemmen und nehmen das Hinterrad mit.', wort(rollen(true), 230, 344, 'treten: klemmt', C.M)],
    ['Beim Rollen ist das Hinterrad schneller. Die Rollen gehen in den weiten Teil. Er trennt, die Pedale stehen still.', wort(rollen(false), 230, 344, 'rollen: trennt', ROT)],
    [`Zusammen: ${R('kk8', p, 3)} «Bei hoher Drehzahl kuppelt er ein» wäre die Fliehkraftkupplung.`, mitZeilen(rollen(p.zu), [p.zu ? 'Aufgabenbild: treten' : 'Aufgabenbild: rollen'])],
  ]),
  kk10: (p) => { const a = p.a as Art, f = p.f as Art[], nah: Partial<Record<Art, Art[]>> = { schalen: ['flansch'], flansch: ['schalen'], kette: ['stahlband'], stahlband: ['kette'], kegel: ['doppel', 'einscheiben'], doppel: ['kegel', 'einscheiben'], einscheiben: ['kegel', 'doppel'], wulst: ['stahlband', 'kette'], oldham: ['flansch', 'schalen'] };
    return E([
      ['a) hat ein Bild, b) nicht. Suche für a) das Teil zwischen Blau und Grün.', kb(a)],
      [SEH[a]!, merk(a)],
      [`a) Bezeichnung: ${R('kk10', p, 0)}. Merkmal: ${NAME[a][1]}.`, mitZeilen(merk(a), [NAME[a][0]], { resultat: true })],
      vergleich(nah[a]!.find((x) => f.includes(x)) ?? f[0]),
      ['b) Mach dir selbst eine Skizze: zwei Achsen, die sich in einem kleinen Winkel schneiden. Gesucht ist winkelbeweglich und nicht schaltbar.', achsen('winklig')],
      [`Ballige Zähne lassen die Welle kippen: ${R('kk10', p, 1)}. Schalen- und Flanschkupplung sind starr. Die Lamellenkupplung ist schaltbar und braucht fluchtende Wellen.`, wort(bogen(merk('bogenzahn'), 360, 165, 210, -10, 10, 'L', true), 545, 100, 'darf kippen', C.L)],
    ]); },
};
