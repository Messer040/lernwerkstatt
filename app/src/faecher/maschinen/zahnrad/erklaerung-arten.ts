// Bild-Erklärung: Eigenschaften, Formeltabelle, Verzahnungsarten, Flanken, Hohlrad (z20–z34).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, tausche, type Bild } from '../../../core/schritte';
import type { ChoiceAsk } from '../../../core/types';
import { eq, f, l, r } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './mw/bilder';
import type { Kegel, Kurve, Verz } from './mw/bilder';
import { AUFGABEN_MW } from './mw/aufgaben';
import {
  X, achsenKraft, antwort, eingriffsfeld, grundlinie, innenkreise, liste, mm2, mmr, mmx, modulStrahl, rz, schnitt, stuecke, teilkreise, zahnBiegung, zahnTeil, zahnlinie, zahnreihen, zl,
} from './erklaerung-bilder';

const PI = Math.PI;
const R = (id: string, p: unknown, i = 0) => antwort(AUFGABEN_MW, id)(p, i);
const N = (x: number) => `${fmt(x, 0)} N`;

// ---------- Vor- und Nachteile ----------
export const VOR_ZEILEN: [string, string][] = [['kein Schlupf', 'Zähne greifen formschlüssig'], ['grosse Drehmomente', 'Kraft geht von Zahn zu Zahn'], ['wenig Platz', 'Wellen liegen nahe beieinander'], ['hoher Wirkungsgrad', 'Flanken wälzen, wenig Reibung']];
export const NACH_ZEILEN: [string, string][] = [['laut', 'jeder Eingriff ist ein kleiner Stoss'], ['braucht Schmierung', 'Metall läuft auf Metall'], ['Stösse gehen hart durch', 'Stahl federt fast nicht'], ['teure Fertigung', 'Form und Teilung genau']];
const VG = ['Ein Riemen kann etwas rutschen, ein Zahn nicht. Darum bleibt die Übersetzung genau.', 'Beim Riemen begrenzt die Reibung die Kraft. Beim Zahnrad drückt Zahn auf Zahn, das trägt viel mehr.', 'Ein Riemen braucht Abstand, damit er die Scheiben genug umschlingt. Zahnräder liegen direkt aneinander.', 'Die Flanken wälzen sich ab und gleiten nur wenig. Mit Öl geht fast keine Energie verloren.'];
const NG = ['Jeder neue Zahn schlägt leicht an. Der Riemen aus Gummi läuft dagegen fast lautlos.', 'Auf den Flanken läuft Stahl auf Stahl. Ohne Öl fressen sie. Der Riemen läuft trocken.', 'Der Riemen federt einen Stoss ab. Stahlzähne geben ihn direkt an die Welle weiter.', 'Flanken, Teilung und Achsabstand müssen genau stimmen. Eine Riemenscheibe ist viel einfacher.'];
const stelle = (t: string, k: string[]) => k.findIndex((x) => t.includes(x));
const VK = ['kein Schlupf', 'grosse Drehmomente', 'wenig Platz', 'Wirkungsgrad'], NK = ['lauter', 'Schmierung', 'Stösse hart', 'Fertigung'];

// ---------- Formeltabelle ----------
/** Beschriftung im grossen Eingriffsbild gelb. */
const ein = (t: Parameters<typeof B.eingriff>[0], ...h: string[]): Bild => hebe(() => B.eingriff(t), ...h);
const T1 = { ha: 'h_a', hf: 'h_f', h: 'h', p: 'p', c: 'c' }, T2 = { d: 'd', da: 'd_a', df: 'd_f', c: 'c' };

// ---------- Verzahnungsarten ----------
const NAME: Record<Verz, string> = { gerade: 'geradverzahnt', schraeg: 'schrägverzahnt', pfeil: 'pfeilverzahnt', doppel: 'doppelschrägverzahnt' };
const LINIE: Record<Verz, string> = {
  gerade: 'Hier laufen die Zahnlinien genau parallel zur Mittellinie der Welle.',
  schraeg: 'Hier laufen alle Zahnlinien schräg zur Mittellinie, und zwar alle in die gleiche Richtung.',
  pfeil: 'Hier knicken die Zahnlinien in der Mitte. Links und rechts sind sie entgegengesetzt geneigt, ohne Lücke dazwischen.',
  doppel: 'Hier sind die Zahnlinien links und rechts entgegengesetzt geneigt. In der Mitte trennt eine Rille die Hälften.',
};
const SCHUB: Record<Verz, string> = {
  gerade: 'Die Zahnkraft steht senkrecht auf der Flanke. Bei geraden Zähnen zeigt sie nur in Umfangsrichtung.',
  schraeg: 'Die Zahnkraft steht senkrecht auf der schrägen Flanke. Ein Teil davon zeigt darum längs der Welle.',
  pfeil: 'Die linke Hälfte schiebt nach rechts, die rechte gleich stark nach links. Im Rad heben sich die Kräfte auf.',
  doppel: 'Die linke Hälfte schiebt nach rechts, die rechte gleich stark nach links. Im Rad heben sich die Kräfte auf.',
};
const NAHE: Record<Verz, [Verz, string]> = {
  gerade: ['schraeg', 'So sähe ein schrägverzahntes Rad aus. Die Zahnlinien wären zur Mittellinie geneigt, und es gäbe eine Axialkraft.'],
  schraeg: ['pfeil', 'So sähe ein pfeilverzahntes Rad aus. Es hat zwei Neigungen. Erst dann heben sich die Axialkräfte auf.'],
  pfeil: ['doppel', 'So sähe ein doppelschrägverzahntes Rad aus. Der Unterschied ist die Rille in der Mitte. Sie fehlt bei der Pfeilverzahnung.'],
  doppel: ['pfeil', 'So sähe ein pfeilverzahntes Rad aus. Dort stossen die Hälften direkt zusammen. Die Rille fehlt.'],
};
const kr = (a: Verz, o: Parameters<typeof B.verzahnung>[1] = {}): Bild => () => B.verzahnung(a, { kraefte: true, fu: 'F_u', fa: 'F_a', ...o });

// ---------- Kegelräder ----------
const KG: Record<Kegel, string> = {
  gerade: 'Diese Zahnlinie trifft genau die Kegelspitze. Das ist die Geradverzahnung.',
  schraeg: 'Diese Zahnlinie ist gerade, läuft aber an der Spitze vorbei. Das ist die Schrägverzahnung.',
  bogen: 'Diese Zahnlinie ist gekrümmt. Das ist die Bogenverzahnung.',
};

// ---------- Flankenkurven ----------
const KU: Record<Kurve, { name: string; wer: string; nahe: Kurve; warum: string; merk: string }> = {
  evolvente: { name: 'Evolvente', wer: 'Die dünnen Linien sind gerade und berühren den Kreis. Der Kreis steht still, die Gerade rollt darauf ab.', nahe: 'ortho', warum: 'Bei der Orthozykloide ist es umgekehrt: Dort rollt ein Kreis auf einer Geraden.', merk: 'Denk an einen gespannten Faden, der von einer Rolle abgewickelt wird. Sein Ende zeichnet die Evolvente.' },
  ortho: { name: 'Orthozykloide', wer: 'Die graue Form, die sich bewegt, ist ein Kreis. Die Bahn darunter ist eine Gerade.', nahe: 'epi', warum: 'Bei der Epizykloide ist die Bahn selbst ein Kreis. Hier ist sie flach.', merk: 'Denk an einen Reflektor am Veloreifen. Er zeichnet auf der flachen Strasse genau diese Bogen.' },
  epi: { name: 'Epizykloide', wer: 'Die graue Form, die sich bewegt, ist ein Kreis. Er rollt aussen auf einem grösseren Kreis.', nahe: 'hypo', warum: 'Bei der Hypozykloide rollt der Kreis innen. Dann hängt die Kurve im grossen Kreis.', merk: '«Epi» heisst darauf. Die Kurve liegt aussen auf dem Kreis. Sie bildet den Zahnkopf.' },
  hypo: { name: 'Hypozykloide', wer: 'Die graue Form, die sich bewegt, ist ein Kreis. Er rollt innen in einem grösseren Kreis.', nahe: 'epi', warum: 'Bei der Epizykloide rollt der Kreis aussen. Dann steht die Kurve auf dem grossen Kreis.', merk: '«Hypo» heisst darunter. Die Kurve liegt innen im Kreis. Sie bildet den Zahnfuss.' },
};

// ---------- Aussagen zu Zahn und Flanke ----------
const hart = () => B.zahnHart();
const AUS: [string, string, Bild][] = [
  ['Schicht 1', 'Schicht 1 ist die Flanke. Dort drückt und reibt das Gegenrad. Eine harte Oberfläche verschleisst wenig.', zahnTeil(hart, 1)],
  ['Teil 2', 'Die Kraft F biegt den Zahn bei jedem Eingriff. Der Kern muss nachgeben können, ohne zu brechen. Darum zäh.', zahnTeil(zahnBiegung(hart), 2)],
  ['Am besten härtet', 'Durchgehärteter Stahl ist spröd. Bei einem Stoss bricht der Zahn am Fuss ab. Hart soll nur die Randschicht sein.', zahnBiegung(hart)],
  ['Die Zahnflanken sollen vor allem', 'Gleiten heisst reiben: Wärme und Verschleiss. Die Flankenform ist so gewählt, dass sich die Zähne vor allem <b>abwälzen</b>.', () => B.eingriff()],
  ['Evolventenzähne', 'Das Werkzeug für Evolventen hat fast gerade Flanken. Es ist einfach und günstig herzustellen. Darum sieht man im Maschinenbau fast nur Evolventen.', grundlinie(() => B.kurve('evolvente'), 'evolvente')],
  ['Räder mit verschiedenem', 'Die Kurvenform allein genügt nicht. Bei verschiedenem Modul sind die Zahnabstände verschieden. Zahn trifft auf Zahn.', zahnreihen(2, 2.5, 'p bei m = 2 mm', 'p bei m = 2,5 mm')],
  ['Evolvente und Gegenevolvente', 'Ein Zahn ist symmetrisch. Die rechte Flanke ist das Spiegelbild der linken. Eine heisst Evolvente, die andere Gegenevolvente.', () => B.zahnHart()],
  ['Öl ist nur', 'Bei beiden Arten berühren sich Metallflanken unter Druck. Ohne Öl verschleissen auch gerade Zähne schnell.', () => B.zweiRaeder(['gerade', 'schraeg'])],
];

export const ARTEN_SCHRITTE: SchrittMap = {
  z20: (p) => {
    const i = stelle(R('z20', p, 0), VK), j = stelle(R('z20', p, 1), NK);
    return E([
      ['Beide verbinden zwei Wellen. Der Unterschied: Der Keilriemen hält durch Reibung. Beim Zahnradpaar greifen Zähne ineinander.', () => B.eingriff()],
      ['Zahn in Lücke heisst <b>Formschluss</b>. Daraus folgt fast alles: Es rutscht nichts, es trägt viel, aber es ist auch hart und laut.', liste('Übertragung', [['Zahnrad', 'Formschluss: kein Rutschen'], ['Keilriemen', 'Kraftschluss: Reibung, federt']], 0)],
      [`a) Ein Vorteil nützt dir. Hier: ${R('z20', p, 0)}. ${VG[i]}`, liste('Vorteile Zahnrad', VOR_ZEILEN, i)],
      [`b) Ein Nachteil kostet Geld, Lärm oder Wartung. Hier: ${R('z20', p, 1)}. ${NG[j]}`, liste('Nachteile Zahnrad', NACH_ZEILEN, j, 280)],
      [`c) Blockiert die Maschine, drückt der Motor weiter. ${R('z20', p, 2)} Durchrutschen kann nur der Riemen. Bei Gefahr baut man eine Rutschkupplung ein.`, zahnBiegung(hart)],
    ], { falle: 'Eine wahre Aussage am falschen Ort. «Braucht Schmierung» stimmt, ist aber kein Vorteil.' });
  },
  z21: (p) => E([
    ['Alles am Zahn hängt am Modul m. Geh vom Teilkreis (Strichpunktlinie) aus und schau, was nach oben und was nach unten geht.', () => B.eingriff(T1)],
    [`a) p misst man auf dem Teilkreis von Zahn zu Zahn. Umfang: ${eq('π · ' + l('d') + ' = z · ' + l('p'))}. Mit d = m · z bleibt ${R('z21', p, 0)}. m : π wäre kleiner als der Modul.`, ein(T1, 'p')],
    [`b) Der Modul ist Teilkreisdurchmesser pro Zahn, also durch z geteilt: ${R('z21', p, 1)}.`, stuecke({ n: 20, d: 'd', m: 'm = d : z', unten: 'z Stücke' })],
    [`c) Vom Teilkreis bis zur Spitze ist es genau ein Modul: ${R('z21', p, 2)}. Am Kopf gibt es kein Kopfspiel.`, ein(T1, 'h_a')],
    [`d) Nach unten braucht es Platz für den fremden Kopf (m) und dazu Luft (c). Darum ${R('z21', p, 3)}. Mit Minus würde der Kopf anstehen.`, ein(T1, 'h_f', 'c')],
    [`e) Kopf plus Fuss: m + m + 0,25 · m. Also ${R('z21', p, 4)}. 1,25 · m wäre nur der Fuss.`, ein(T1, 'h')],
  ], { falle: 'Das Kopfspiel am Zahnkopf dazuzählen. Es liegt immer am Zahngrund.' }),
  z22: (p) => E([
    ['Diese Masse gehen über das ganze Rad. Was am Zahn einmal vorkommt, zählt am Durchmesser zweimal: oben und unten.', () => B.eingriff(T2)],
    [`a) z Zähne zu je einem Modul: ${R('z22', p, 0)}. π · m wäre nur die Teilung.`, ein(T2, 'd')],
    [`b) Aussen kommen zwei Kopfhöhen dazu: ${R('z22', p, 1)}.`, schnitt({ da: 'd_a', d: 'd', ha: 'h_a = m', hi: 'a' })],
    [`c) Das Kopfspiel ist nur ein kleiner Spalt am Zahngrund: ${R('z22', p, 2)}. Üblich ist 0,25 · m.`, ein(T2, 'c')],
    [`d) Innen fallen zwei Fusshöhen weg. Jede ist m + c: ${R('z22', p, 3)}.`, schnitt({ df: 'd_f', d: 'd', hf: 'h_f = m + c', hi: 'f' })],
    [`e) Die Teilkreise berühren sich. Von Mitte zu Mitte sind es zwei Radien: ${R('z22', p, 4)}. Die Kopfkreise gelten nicht, sie überdecken sich.`, teilkreise(18, 24, { r1: 'd_1 : 2', r2: 'd_2 : 2', a: 'a', kopf: true })],
  ]),
  z23: (p) => {
    const m = p.m, d = m * p.z, da = d + 2 * m, df = d - 2.5 * m, w = PI * m;
    const t = (o: object = {}) => ({ d: 'd = ?', da: 'd_a', df: 'd_f = ?', p: 'p = ?', ...o });
    return E([
      [gegGes(`z = ${p.z}, gemessen ${l('d_a = ' + mmx(da))}, Kopfspiel c = 0,25 · m`, `${l('m')}, ${l('d')}, ${l('p')} und ${l('d_f')}`), ein(t(), 'd_a')],
      [`Beginne mit dem Modul, er steckt in jeder anderen Formel. Gemessen ist der Kopfkreis: ${eq(l('d_a') + ' = m · z + 2 · m = m · (z + 2)')}`, schnitt({ da: `d_a = ${mmx(da)}`, d: 'd = m · z', ha: 'h_a = m', hi: 'a' })],
      [`a) ${eq(`m = ${l('d_a')} : (z + 2) = ${mmx(da)} : ${p.z + 2} = ${mmx(m)}`)}. Ein genormter Wert, also ist richtig gemessen und gezählt.`, rz(ein(t(), 'd_a'), 'm = d_a : (z + 2)', `m = ${mmx(da)} : ${p.z + 2} = ${mmx(m)}`)],
      [`b) Teilkreis: ${eq(l('d') + ` = m · z = ${mmx(m)} · ${p.z} = ${mmx(d)}`)}`, rz(ein(t({ d: 'd' }), 'd'), `d = ${mmx(m)} · ${p.z} = ${mmx(d)}`)],
      [`c) Teilung: ${eq(l('p') + ` = π · m = π · ${mmx(m)} = ${mm2(w)}`)}`, rz(ein(t({ d: 'd', p: 'p' }), 'p'), `p = π · ${mmx(m)} = ${mm2(w)}`)],
      [`d) Vom Teilkreis zwei Fusshöhen weg: ${eq(l('d_f') + ` = d − 2 · 1,25 · m = ${mmx(d)} − ${mmx(2.5 * m)} = ${mmr(df)}`)}`, rz(schnitt({ df: mm2(df), d: mmx(d), hf: '1,25 · m', hi: 'f' }), `d_f = ${mmx(d)} − ${mmx(2.5 * m)} = ${mmx(df)}`)],
      [`Kontrolle: Von d_a bis d_f sind es zwei Zahnhöhen, also 4,5 · m. ${eq(`${mmx(da)} − ${mmx(df)} = ${mmx(4.5 * m)} = 4,5 · ${mmx(m)}`)}`, zl(schnitt({ df: mm2(df), da: mmx(da), ha: 'h_a', hf: 'h_f', hi: 'af' }), `d_a − d_f = ${mmx(4.5 * m)}`)],
    ]);
  },
  z24: (p) => E([
    ['Schau auf die Lage der Zähne: Sie liegen parallel zur Welle. Überlege, wie ein solcher Zahn auf den Zahn des Gegenrads trifft.', () => B.verzahnung('gerade')],
    ['Rolle den Zahnkranz ab. Der gerade Zahn kommt auf der ganzen Breite im gleichen Augenblick in die Eingriffszone. Das ist ein kleiner Schlag.', eingriffsfeld('gerade', 'gerade')],
    [`b) Der Grund ist also: ${R('z24', p, 1)} Viele Schläge pro Sekunde hörst du als Ton.`, eingriffsfeld('gerade', 'gerade')],
    [`a) Darum merkst du: ${R('z24', p, 0)} Rutschen kann es nicht, Zähne sind formschlüssig.`, zl(() => B.verzahnung('gerade'), 'viele kleine Schläge = Heulton')],
    ['Zum Vergleich ein schräger Zahn. Er kommt von einer Seite her nach und nach in Eingriff. Mehrere Zähne tragen zugleich, das ist leise.', eingriffsfeld('schraeg', 'schräg')],
    [`c) ${R('z24', p, 2)} Zum Schalten schiebt man das Rad längs der Welle ein. Rückwärts fährt man nur kurz und langsam, da stört der Lärm wenig.`, achsenKraft(() => B.verzahnung('gerade'), 'einschieben')],
  ]),
  z25: (p) => {
    const i = p.r.indexOf('schraeg'), b = () => B.zweiRaeder(p.r);
    return E([
      ['Zähnezahl und Drehzahl sind gleich. Der einzige Unterschied ist die Richtung der Zahnlinien. Suche das Rad mit den schrägen Zähnen.', b],
      ['Gerade Zähne: Die ganze Zahnbreite trifft auf einmal auf. In der Eingriffszone trägt zeitweise nur ein Zahn. Die Last springt von Zahn zu Zahn.', eingriffsfeld('gerade', 'gerade')],
      ['Schräge Zähne: Jeder Zahn gleitet von einer Seite her in die Zone. Bevor einer austritt, tragen schon die nächsten.', eingriffsfeld('schraeg', 'schräg')],
      [`a) Ruhiger läuft das schräg verzahnte Rad, also Rad ${'AB'[i]}. b) Der Grund: ${R('z25', p, 1)}`, hebe(b, 'AB'[i])],
      [`c) Umsonst ist das nicht. Die schräge Flanke drückt auch längs der Welle: ${R('z25', p, 2)}`, kr('schraeg')],
      ['Ein Schlupf ist nicht der Preis. Auch schräge Zähne greifen formschlüssig, die Drehzahl bleibt genau. Mehr Last bekommt nur das Lager.', zl(kr('schraeg'), 'F_a: Axialkraft auf das Lager')],
    ]);
  },
  z26: (p) => {
    const a = p.a as Verz, [n, nt] = NAHE[a];
    return E([
      ['Vergleiche die Zahnlinien mit der Mittellinie der Welle. Sind sie parallel oder geneigt? Gibt es eine Richtung oder zwei?', () => B.verzahnung(a)],
      [LINIE[a], a === 'doppel' ? zl(() => B.verzahnung(a), 'zwei Neigungen, Rille in der Mitte') : eingriffsfeld(a)],
      [`a) Das Rad ist ${R('z26', p, 0)}.`, zl(() => B.verzahnung(a), NAME[a])],
      [`b) ${SCHUB[a]} Darum: ${R('z26', p, 1)}`, kr(a)],
      [nt, zl(() => B.verzahnung(n), `zum Vergleich: ${NAME[n]}`)],
    ]);
  },
  z27: (p) => {
    const Fa = p.F * Math.tan((p.b * PI) / 180), o = { b: `β = ${p.b}°`, fa: 'F_a = ?', fu: `F_u = ${N(p.F)}` }, b = () => B.zahnkraft(p.b, o), e = () => B.zahnkraft(p.b, { ...o, fa: `F_a = ${N(Fa)}` });
    return E([
      [gegGes(`Umfangskraft ${f('F_u = ' + N(p.F))}, Schrägungswinkel β = ${p.b}°`, `Axialkraft ${f('F_a')} und das Lager, das sie aufnimmt`), hebe(b, o.fu, o.b)],
      [`Die Zahnkraft ${r('F')} steht senkrecht auf dem schrägen Zahn. Sie hat zwei Anteile: ${f('F_u')} dreht das Rad, ${f('F_a')} schiebt es längs der Achse.`, hebe(b, 'F', 'F_u = ' + N(p.F), 'F_a = ?')],
      [`Der Zahn ist um β zur Achse geneigt. Um genau diesen Winkel ist auch ${r('F')} gegen ${f('F_u')} gekippt. Im Kraftdreieck liegt ${f('F_u')} an β an, ${f('F_a')} liegt gegenüber.`, hebe(b, o.b, 'F_a = ?')],
      [`Gegenkathete durch Ankathete ist der Tangens: ${eq('tan β = ' + f('F_a') + ' : ' + f('F_u'))}. Mal ${f('F_u')}: ${eq(f('F_a') + ' = ' + f('F_u') + ' · tan β')}`, zl(b, 'tan β = F_a : F_u      | · F_u', 'F_a = F_u · tan β')],
      [`a) ${eq(f('F_a') + ` = ${N(p.F)} · tan ${p.b}° = ${N(Fa)}`)}`, rz(e, `F_a = ${N(p.F)} · tan ${p.b}°`, `F_a = ${N(Fa)}`)],
      [`Kontrolle: Der Winkel ist klein, also muss ${f('F_a')} viel kleiner sein als ${f('F_u')}. ${eq(`${N(Fa)} : ${N(p.F)} = ${fmt(Fa / p.F, 2)}`)}, also rund ${fmt((Fa / p.F) * 100, 0)} %. Passt zum Bild.`, zl(e, `F_a : F_u = ${fmt(Fa / p.F, 2)}`)],
      [`b) Diese Kraft will die Welle verschieben. Halten kann nur ${R('z27', p, 1)}. Das Loslager lässt die Welle ja absichtlich gleiten.`, liste('Wer nimmt was auf?', [['Festlager', 'radial und axial'], ['Loslager', 'nur radial, verschiebbar'], ['Passfeder', 'Drehmoment, also F_u']], 0)],
    ]);
  },
  z28: (p) => E([
    ['Der senkrechte Pfeil ist die Umfangskraft, der waagrechte die Axialkraft. Beide kommen von derselben Flanke. Ändere in Gedanken immer nur eine Sache.', kr('schraeg')],
    [`Merke dir den Zusammenhang: ${eq(f('F_a') + ' = ' + f('F_u') + ' · tan β')}. Und: Die Zahnkraft steht senkrecht auf der Flanke, die gerade drückt.`, () => B.zahnkraft(20)],
    [`a) Jetzt drückt die andere Flanke. Die Zahnkraft zeigt genau umgekehrt, also kehren beide Anteile um. ${R('z28', p, 0)} Darum hält das Festlager oft in beide Richtungen.`, kr('schraeg', { um: true })],
    [`b) Zwei Hälften mit entgegengesetzter Neigung drücken gegeneinander. Im Rad bleibt nichts übrig. ${R('z28', p, 1)}`, kr('pfeil')],
    [`c) Mehr Schräge heisst: noch mehr Zähne zugleich im Eingriff. Aber tan β wächst auch. Darum ${R('z28', p, 2)}.`, () => B.zahnkraft(32)],
    ['«Kleinere Axialkraft» passt nicht zur Formel. Bei β = 0° gäbe es gar keine. Je grösser β, desto mehr Schub. Vergleiche mit diesem kleinen Winkel.', () => B.zahnkraft(10)],
  ]),
  z29: (p) => {
    const b = () => B.kegelraeder(p.r), z = (a: Kegel) => { const i = p.r.indexOf(a); return zahnlinie(b, i, a); }, n = (a: Kegel) => 'ABC'[p.r.indexOf(a)];
    return E([
      ['Verlängere bei jedem Rad einen Zahn bis zur Mitte. Trifft die Linie die Kegelspitze? Ist sie gerade oder gekrümmt?', b],
      [`Rad ${n('gerade')}: ${KG.gerade}`, z('gerade')],
      [`Rad ${n('schraeg')}: ${KG.schraeg}`, z('schraeg')],
      [`Rad ${n('bogen')}: ${KG.bogen}`, z('bogen')],
      [`a) Geradverzahnt ist ${R('z29', p, 0)}. b) Am ruhigsten läuft ${R('z29', p, 1)}: Gekrümmte Zähne kommen am weichsten in Eingriff, mehrere tragen zugleich.`, liste('Laufruhe', [['gerade', 'laut'], ['schräg', 'ruhiger'], ['bogenförmig', 'am ruhigsten']], 2)],
      [`c) Bogenverzahnte Räder dürfen etwas versetzt stehen, dann heissen sie Hypoidräder. ${R('z29', p, 2)} Normale Kegelräder treffen sich in einem Punkt.`, liste('Lage der Achsen', [['Stirnräder', 'parallel'], ['Kegelräder', 'schneiden sich'], ['Hypoidräder', 'gehen knapp aneinander vorbei']], 2)],
    ]);
  },
  z30: (p) => {
    const d = p.m * p.z, i = B.REIHE.findIndex((q) => q[0] === p.a), h = `${p.a} … ${p.b}`, b = () => B.modulTabelle(), u = p.m - p.sp;
    return E([
      [gegGes(`Mindestmodul ${l(mm2(p.min))}, z = ${p.z}, Tabelle mit den Sprüngen`, `genormter Modul ${l('m')} und ${l('d')}`), b],
      [`Suche die Spalte, in der ${mm2(p.min)} liegt. Das ist der Bereich ${fmt(p.a)} bis ${fmt(p.b)} mm. Der Sprung ist hier ${fmt(p.sp)} mm.`, hebe(b, h, String(B.REIHE[i][2]).replace('.', ','))],
      [`Zähle von ${fmt(p.a)} aus in Sprüngen von ${fmt(p.sp)}. ${u - p.a < 1e-9 ? `Schon der erste Sprung führt auf ${fmt(p.m, 2)}.` : `So kommst du auf ${fmt(u, 2)} und dann auf ${fmt(p.m, 2)}.`} Der verlangte Wert liegt zwischen ${fmt(u, 2)} und ${fmt(p.m, 2)}.`, modulStrahl({ min: p.min, m: p.m, sp: p.sp, von: p.a, bis: p.b })],
      [`a) «Mindestens» heisst: nach oben gehen. Also ${eq(l(`m = ${mm2(p.m)}`))}. ${fmt(u, 2)} mm wäre zu schwach. Für ${fmt(p.min, 2)} mm gibt es keinen Fräser.`, modulStrahl({ min: p.min, m: p.m, sp: p.sp, von: p.a, bis: p.b, wahl: true })],
      [`b) Rechne mit dem gewählten Modul weiter: ${eq(l('d') + ` = m · z = ${mmx(p.m)} · ${p.z} = ${mmx(d)}`)}`, rz(stuecke({ n: p.z, d: 'd = ?', m: `m = ${mmx(p.m)}`, unten: `${p.z} Stücke` }), `d = ${mmx(p.m)} · ${p.z}`, `d = ${mmx(d)}`)],
      [`Kontrolle: Mit dem Mindestmodul wären es ${eq(`${mmx(p.min)} · ${p.z} = ${mmx(p.min * p.z)}`)}. Das Rad wird etwas grösser als nötig, also auch stärker. So soll es sein.`, stuecke({ n: p.z, d: `d = ${mmx(d)}`, m: `m = ${mmx(p.m)}`, unten: `nötig: ${mmx(p.min * p.z)}` })],
    ]);
  },
  z31: (p) => {
    const m = p.m, d = m * p.z, hf = +(m * (1 + p.q)).toFixed(6), df = d - 2 * hf, c = hf - m, t = { hf: 'h_f', c: 'c = ?', d: 'd', df: 'd_f' };
    const ur = p.q < 0.1 ? 'Der Spalt ist zu eng. Öl und Schmutz haben keinen Platz, der Kopf kann aufsitzen.' : p.q > 0.3 ? 'Die Lücke ist unnötig tief. Der Zahn wird lang und am Fuss schwächer.' : 'Genug Luft für Öl, und der Zahn bleibt kräftig.';
    return E([
      [gegGes(`z = ${p.z}, ${l('m = ' + mmx(m))}, gemessen ${l('d_f = ' + mmx(df))}`, `${l('h_f')}, ${l('c')} und ein Urteil`), ein(t, 'd_f', 'c = ?')],
      [`Vom Teilkreis zum Fusskreis geht es um die Fusshöhe. Der Teilkreis: ${eq(l('d') + ` = m · z = ${mmx(m)} · ${p.z} = ${mmx(d)}`)}`, zl(ein(t, 'd'), `d = ${mmx(m)} · ${p.z} = ${mmx(d)}`)],
      ['Der Unterschied d − d_f enthält die Fusshöhe zweimal, oben und unten. Darum durch 2 teilen.', schnitt({ df: 'd_f', d: 'd', hf: 'h_f', hi: 'f' })],
      [`a) ${eq(l('h_f') + ` = (d − d_f) : 2 = (${mmx(d)} − ${mmx(df)}) : 2 = ${mmx(hf)}`)}`, rz(ein(t, 'h_f'), `h_f = ${mmx(d - df)} : 2 = ${mmx(hf)}`)],
      [`b) In der Fusshöhe steckt der fremde Zahnkopf (m) und die Luft (c). Zieh den Kopf ab: ${eq(l('c') + ` = h_f − m = ${mmx(hf)} − ${mmx(m)} = ${mmx(c)}`)}`, rz(tausche(() => B.eingriff(t), ['c = ?', `c = ${mmx(c)}`]), `c = ${mmx(hf)} − ${mmx(m)} = ${mmx(c)}`)],
      [`c) Vergleiche mit dem Modul: ${eq(`c : m = ${X(c)} : ${X(m)} = ${fmt(p.q, 2)}`)}. Üblich sind 0,1 bis 0,3. Das Kopfspiel ist ${R('z31', p, 2)}. ${ur}`, liste('Kopfspiel c : m', [['unter 0,1', 'zu klein'], ['0,1 bis 0,3', 'im üblichen Bereich'], ['über 0,3', 'zu gross']], p.q < 0.1 ? 0 : p.q > 0.3 ? 2 : 1)],
      [`Kontrolle rückwärts: ${eq(l('d_f') + ` = d − 2 · (m + c) = ${mmx(d)} − 2 · ${mmx(hf)} = ${mmx(df)}`)}. Das ist der gemessene Wert.`, schnitt({ df: mmx(df), d: mmx(d), hf: mmx(hf), hi: 'f' })],
    ]);
  },
  z32: (p) => {
    const r1 = (p.m * p.z1) / 2, r2 = (p.m * p.z2) / 2, a = r2 - r1, b = () => B.hohlrad(p, { a: 'a = ?' });
    return E([
      [gegGes(`Ritzel z_1 = ${p.z1}, Hohlrad z_2 = ${p.z2}, ${l('m = ' + mmx(p.m))}`, `Achsabstand ${l('a')} und der Drehsinn`), hebe(b, 'a = ?')],
      ['Das Ritzel liegt <b>im</b> Hohlrad. Die Teilkreise berühren sich unten. Vom Berührpunkt aus liegen beide Mitten auf der gleichen Seite.', innenkreise({ r1: 'r_1', r2: 'r_2' })],
      [`Darum zählt man die Radien nicht zusammen. Der Achsabstand ist, was vom grossen Radius übrig bleibt: ${eq(l('a') + ' = r_2 − r_1')}`, innenkreise({ r1: 'r_1', r2: 'r_2', a: 'a' })],
      [`Einsetzen: ${eq(l('a') + ` = m · (z_2 − z_1) : 2 = ${mmx(p.m)} · (${p.z2} − ${p.z1}) : 2`)}`, zl(b, 'a = m · (z_2 − z_1) : 2', `a = ${mmx(p.m)} · ${p.z2 - p.z1} : 2`)],
      [`a) Resultat: ${eq(l(`a = ${mmr(a)}`))}`, rz(() => B.hohlrad(p, { a: 'a' }), `a = ${mmx(p.m * (p.z2 - p.z1))} : 2`, `a = ${mmr(a)}`)],
      [`Kontrolle mit den Radien: ${eq(`${mmx(r2)} − ${mmx(r1)} = ${mmx(a)}`)}. Und a ist kleiner als der grosse Radius. Sonst läge das Ritzel ausserhalb.`, zl(innenkreise({ r1: 'r_1', r2: 'r_2', a: 'a' }), `r_2 = ${mmx(r2)}`, `r_1 = ${mmx(r1)}`)],
      [`b) Unten schiebt der Ritzelzahn das Hohlrad in seine eigene Richtung mit. Das Hohlrad dreht ${R('z32', p, 1)}. Nur zwei Aussenräder drehen gegeneinander.`, () => B.hohlrad(p, { a: 'a', beide: true })],
    ]);
  },
  z33: (p) => {
    const a = p.a as Kurve, k = KU[a], b = () => B.kurve(a);
    return E([
      ['Es braucht zwei Dinge: eine Bahn, die stillsteht, und etwas, das darauf abrollt. Finde beides im Bild.', b],
      [`${k.wer} Die Bahn ist gelb.`, grundlinie(b, a)],
      [`a) So entsteht sie: ${R('z33', p, 0)} b) Diese Kurve heisst ${R('z33', p, 1)}.`, zl(grundlinie(b, a), k.name)],
      [`Zum Vergleich die ${KU[k.nahe].name}. ${k.warum}`, zl(grundlinie(() => B.kurve(k.nahe), k.nahe), `zum Vergleich: ${KU[k.nahe].name}`)],
      [a === 'evolvente' ? `c) Das Werkzeug für die Evolvente ist einfach, und ein kleiner Fehler im Achsabstand stört kaum. Einsatz: ${R('z33', p, 2)}.` : `c) Zykloidenzähne findest du in der Feinwerktechnik. Einsatz: ${R('z33', p, 2)}. In Maschinen nimmt man fast immer die Evolvente.`, liste('Einsatz', [['Evolvente', 'Getriebe in Maschinen und Autos'], ['Zykloide', 'mechanische Uhren']], a === 'evolvente' ? 0 : 1)],
      [k.merk, b],
    ]);
  },
  z34: (p) => {
    const Q = AUFGABEN_MW.find((t) => t.id === 'z34')!.asks(p) as ChoiceAsk[];
    return E([
      ['Zwei Stellen am Zahn werden verschieden belastet: Die Flanke wird gerieben und gedrückt, der Zahnfuss wird gebogen. Prüfe jede Aussage daran.', zahnBiegung(hart)],
      ...Q.map((a): [string, Bild] => {
        const u = AUS.find(([t]) => a.k.slice(3).startsWith(t))!;
        return [`${a.k}<br><b>${a.a === 0 ? 'Richtig' : 'Falsch'}.</b> ${u[1]}`, u[2]];
      }),
      ['Merke: aussen hart gegen Verschleiss, innen zäh gegen Bruch. Und im Eingriff immer gleicher Modul und Schmierung.', liste('Zahn', [['Randschicht (1)', 'hart: wenig Verschleiss'], ['Kern (2)', 'zäh: bricht nicht']], [0, 1])],
    ]);
  },
};
