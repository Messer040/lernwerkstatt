// Bild-Erklärung: Probeklausur Niet- und Pressverbindung (pvk1–pvk10).
import type { SchrittMap } from '../../../core/erklaerung';
import { E, gegGes, hebe, mitZeilen, tausche, type Bild } from '../../../core/schritte';
import { eq, l, v } from '../../../core/text';
import { fmt } from '../../../core/zahl';
import * as B from './bilder';
import { WERKSTOFF, fuegen, su, uebermass } from './daten';
import { ablauf, einpr, fase, galvanik, gefuegt, nietZug, nut, projektion, reihe, ring, schnapp, skala, wn } from './erklaerung-bilder';
import { feld, panel } from './erklaerung-nieten';
import { H7, W6, aT, ddBalken, fe, g3 } from './erklaerung-rechnen';

const R = { resultat: true };
const UG = 'Ü<sub>g</sub>', UK = 'Ü<sub>k</sub>';
const ja = (b: boolean) => `<b>${b ? 'richtig' : 'falsch'}</b>`;
const loch = projektion({ d: 'd', s: 's', voll: false, satz: ['Im Loch fehlt Blech.', 'Hier drückt der Schaft.'] });
/** pvk1: Bild und Begründung je Aussage, gleiche Reihenfolge wie NIETEN in klausur.ts. */
const NIET: [string, boolean, string, Bild][] = [
  ['Verschiedene Werkstoffe verbinden?', true, 'Der Niet hält mit seinen Köpfen. Schmelzen muss dafür nichts. Metall und Kunststoff gehen auch zusammen.', ablauf('thermo', 3, 3)],
  ['Gefüge durch Hitze verändert?', false, 'Kalt genietet heisst ohne Wärme. Hitze gibt es beim Schweissen.', ablauf('hammer', 2, 2)],
  ['Lösen, ohne etwas zu zerstören?', false, 'Der Kopf ist breiter als das Loch. Er geht nicht zurück. Man muss den Niet ausbohren.', ring(ablauf('hammer', 3), 530, 176, 44, 26)],
  ['Schwächen die Bohrungen das Blech?', true, 'Im Loch fehlt Werkstoff. Der Rest muss die ganze Kraft tragen.', loch],
  ['Blindniete bei nur einer Seite?', true, 'Zange und Dorn arbeiten beide von vorne. Hinten braucht es niemanden.', ablauf('blind', 3, 2)],
  ['Im Flugzeugbau nicht mehr genietet?', false, 'Hochfeste Aluminiumlegierungen verlieren beim Schweissen Festigkeit. Darum nietet man dort noch viel.', galvanik('Aluminium', 'Aluminium')],
  ['Bleche für Stanzniete zuerst bohren?', false, 'Der Name sagt es: Der Niet stanzt selbst. Die Bleche sind am Anfang ganz.', ablauf('stanz', 2, 1)],
  ['Muss sich der Niet gut umformen lassen?', true, 'Aus dem geraden Schaft wird ein Kopf. Spröder Werkstoff würde dabei reissen.', ablauf('hammer', 3, 3)],
];
const SYS: [string, Bild, string][] = [
  ['Blindniet', ablauf('blind', 3), 'Das Rohr ist geschlossen. Innen kommt kein Werkzeug hin. Es geht nur von einer Seite'],
  ['Stanzniet', ablauf('stanz', 3), 'Kein Vorlochen, aber doch ein Niet. Und Stempel und Matrize haben Platz'],
  ['Clinchen', ablauf('clinch', 3), 'Kein zusätzliches Teil. Die Bleche müssen sich selbst festhalten'],
  ['Nietmutter', ablauf('mutter', 3), 'Das Wort Gewinde entscheidet. Dünnes Blech hat zu wenig Dicke für ein eigenes Gewinde'],
];
const vier = (i?: number) => reihe([{ v: 'blind', n: 'Blindniet', ph: 1 }, { v: 'stanz', n: 'Stanzniet', ph: 1 }, { v: 'clinch', n: 'Clinchen' }, { v: 'mutter', n: 'Nietmutter' }], i);
const ME = [['Aluminium', 'Kupfer', 'Kupfer'], ['Kupfer', 'Stahl', 'Aluminium'], ['Stahl', 'Kupfer', 'Aluminium']] as const;

export const KLAUSUR_S: SchrittMap = {
  pvk1: (p) => E([
    ['Stell dir den Ablauf vor: Loch, Niet einstecken, Kopf formen. Prüfe jede Aussage an diesem Bild. Achte auf Wörter wie «nicht mehr» oder «zuerst».', ablauf('hammer', 3)],
    ...(p.i as number[]).map((i, n): [string, Bild] => [`${'abcd'[n]}) ${NIET[i][0]} ${NIET[i][2]} Die Aussage ist ${ja(NIET[i][1])}.`, NIET[i][3]]),
  ]),

  pvk2: (p) => {
    const [b, x, y] = ME[p.i], EDEL = ['Aluminium', 'Stahl', 'Kupfer'], opf = (n: typeof x | typeof y) => (EDEL.indexOf(n) < EDEL.indexOf(b) ? 'niet' : 'blech');
    const satz = (n: typeof x | typeof y) => (opf(n) === 'niet' ? `Das Metall ${n} ist unedler als ${b}. Hier werden die Niete zerfressen.` : `Das Metall ${b} ist unedler als ${n}. Hier wird das Blech rund um den Niet zerfressen.`);
    return E([
      ['Im Freien heisst: Regen und wechselnde Temperatur. Überlege, was beides mit zwei verschiedenen Metallen macht.', galvanik(b, b, { nass: true })],
      [`Probiere Niete aus ${x}. ${satz(x)}`, galvanik(b, x, { nass: true, rost: opf(x) })],
      [`Probiere Niete aus ${y}. ${satz(y)}`, galvanik(b, y, { nass: true, rost: opf(y) })],
      [`a) Es bleibt der gleiche Werkstoff wie beim Blech: <b>Niete aus ${b}</b>. Ohne zweites Metall gibt es kein galvanisches Element.`, galvanik(b, b, { nass: true })],
      ['b) Der zweite Grund ist die Temperatur. Gleicher Werkstoff wächst gleich viel. Der Niet wird dann nicht locker und nicht überlastet.', mitZeilen(galvanik(b, b), [`α Blech = α Niet`])],
      ['b) Zusammen: <b>keine elektrochemische Korrosion, gleiche Wärmedehnung</b>. Mit der Kerbwirkung hat der Werkstoff nichts zu tun. Das Loch bleibt ein Loch.', mitZeilen(galvanik(b, b, { nass: true }), ['kein Element, gleiche Dehnung'])],
    ]);
  },

  pvk3: (p) => {
    const i = p.r.indexOf('warm'), b: Bild = () => B.kaltWarm(p.r), n: Bild = () => B.kaltWarm(p.r, { namen: true });
    return E([
      ['Ein heisser Niet wird beim Abkühlen kürzer. Suche das Bild, in dem der Schaft längs gezogen wird.', b],
      [`a) Die Temperaturangabe und die Pfeile längs im Schaft stehen in <b>Bild ${'AB'[i]}</b>. Das ist die Warmnietung.`, feld(b, 6 + i * 316, 312, 276)],
      ['b) Der Schaft will kürzer werden. Die Bleche lassen ihn nicht. Er bleibt gestreckt: <b>auf Zug</b>.', nietZug({ zug: true })],
      ['b) Gedrückt werden dabei die Bleche und nicht der Niet. Verwechsle die beiden Teile nicht.', nietZug({ druck: true })],
      [`c) Jetzt Bild ${'AB'[1 - i]}. Kalt schrumpft nichts. Die Bleche schieben quer gegen den Schaft.`, feld(b, 6 + (1 - i) * 316, 312, 276)],
      ['c) Der Schaft steht im Weg. Die Form hält: <b>vor allem durch Formschluss</b>. Kraftschluss wäre die Reibung der Warmnietung.', projektion({ d: 'd', s: 's', voll: false })],
      ['Zur Kontrolle beide Bilder mit Namen: Zug gehört zu warm, Abscherung zu kalt.', n],
    ]);
  },

  pvk4: (p) => {
    const k = p.s1 + p.s2, L = k + p.z, b: Bild = () => B.nietTeile(p.nr);
    return E([
      [gegGes(`Bleche ${l(`${fmt(p.s1)} mm`)} und ${l(`${fmt(p.s2)} mm`)}, Zugabe ${l(`z = ${p.z} mm`)}`, 'a) Nummer des Schliesskopfs, b) k, c) l'), b],
      ['Der Gegenhalter sitzt am Setzkopf. Geschlagen wird auf der anderen Seite. Dort entsteht der neue Kopf.', ablauf('hammer', 3, 2)],
      [`a) Der Kopf auf der geschlagenen Seite ist der Schliesskopf. Er trägt die <b>Nummer ${p.nr[2]}</b>. Der andere Kopf war schon vorher am Niet.`, ring(b, 270, 219, 50, 24)],
      [`b) Der Niet klemmt beide Bleche. Die Klemmlänge ist ihre Dicke zusammen: ${eq(`k = ${fmt(p.s1)} mm + ${fmt(p.s2)} mm = ${fmt(k)} mm`)}.`, hebe(tausche(b, ['Klemmlänge', `k = ${fmt(k)} mm`]), `k = ${fmt(k)} mm`)],
      ['c) Vor dem Schlagen muss der Schaft unten herausschauen. Aus diesem Stück wird der Kopf. Das ist die Zugabe z.', ring(ablauf('hammer', 1), 110, 173, 34, 24)],
      [`c) ${eq(`l = k + z = ${fmt(k)} mm + ${p.z} mm = ${fmt(L)} mm`)}`, mitZeilen(tausche(b, ['Klemmlänge', `k = ${fmt(k)} mm`]), [`l = ${fmt(L)} mm`], R)],
      [`Kontrolle: Steckt der Niet mit ${fmt(L)} mm in ${fmt(p.s1)} mm und ${fmt(p.s2)} mm Blech, schauen ${eq(`${fmt(L)} − ${fmt(p.s1)} − ${fmt(p.s2)} = ${p.z} mm`)} heraus. Das ist genau z.`, mitZeilen(ablauf('hammer', 1), [`unten bleiben ${p.z} mm`])],
    ]);
  },

  pvk5: (p) => E([
    ['Suche in jedem Satz das entscheidende Wort. Es geht um drei Dinge: Zugang, Vorlochen, zusätzliches Teil oder Gewinde.', vier()],
    ...(p.i as number[]).flatMap((i, n): [string, Bild][] => [[`${'abc'[n]}) ${SYS[i][2]}: <b>${SYS[i][0]}</b>.`, vier(i)]]),
    [`So arbeitet das System aus a), der ${SYS[p.i[0]][0] === 'Clinchen' ? 'Vorgang Clinchen' : SYS[p.i[0]][0]}, im Ablauf. ${['Alle Kräfte kommen von oben.', 'Stempel oben, Matrize unten.', 'Stempel oben, Matrize unten, kein Niet.', 'Am Schluss sitzt eine Schraube im Gewinde.'][p.i[0]]}`.replace('der Nietmutter', 'die Nietmutter'), SYS[p.i[0]][1]],
    ['Stanzniet und Clinchen verwechselt man leicht. Beide brauchen kein Loch. Nur beim Stanzniet bleibt ein Niet im Blech.', ablauf('stanz', 3, 3)],
  ]),

  pvk6: () => E([
    ['Die Welle ist dicker als die Bohrung. Überlege der Reihe nach: Was mache ich vorher? Was beim Pressen? Und was spare ich mir?', einpr(true)],
    ['a) Zuerst das Ende. Es muss flach anlaufen, damit es die Bohrung aufweitet: etwa 5° und 2 bis 3 mm lang.', fase('flach', { mass: true })],
    ['a) 45° wäre zu steil. Die Kante schabt Werkstoff ab.', fase('steil')],
    ['a) Dann die Flächen: sauber und mit Öl, sonst fressen sie. Zusammen: <b>Fase ca. 5°, 2 bis 3 mm lang, Flächen säubern und einölen</b>.', fase('flach', { oel: true })],
    ['b) Schief verkantet die Welle. Schläge treffen nie genau die Mitte. Darum: <b>Teile genau ausrichten und langsam pressen</b>, höchstens 2 mm/s.', einpr()],
    ['c) Eine Passfeder braucht eine Nut. An ihren Ecken staut sich die Spannung. Hier entfällt das: <b>Es gibt keine Nuten, also weniger Kerbwirkung.</b>', nut(2)],
    ['c) Leicht lösbar ist sie nicht. Das Übermass presst dauernd. Und ohne enge Toleranzen stimmt dieses Übermass nicht.', gefuegt({ druck: true })],
  ]),

  pvk7: (p) => {
    const b = H7(p.n), u = uebermass(b, [p.w, p.w]), G = g3(u.g / 1000), K = g3(u.k / 1000), w = g3(p.n + p.w / 1000), kl = g3(p.n + 0.01), ES = g3(p.n + b[1] / 1000);
    const q = { B: b, W: [p.w, p.w] as [number, number], n: p.n, mm: true, nameW: 'Welle', nameB: 'Bohrung H7' }, q2 = { ...q, W: [10, 10] as [number, number] };
    return E([
      [gegGes(`Welle ${l(`${w} mm`)}, Bohrung ${l(`⌀${p.n} H7`)} mit 0 / ${su(b[1])} µm`, `a) ${UG}, b) ${UK}, c) Welle ${kl} mm`), fe(q)],
      [`Die Welle ist fertig gemessen. Die Bohrung kann von ${g3(p.n)} mm bis ${ES} mm gehen. Rechne darum mit beiden Enden.`, fe(q, '', '', g3(p.n), ES)],
      [`a) Kleinstes Loch, grösstes Übermass: ${eq(`${w} mm − ${g3(p.n)} mm = ${G} mm`)}.`, fe(q, `Ü_g = ${G}`, '', g3(p.n))],
      [`b) Grösstes Loch, kleinstes Übermass: ${eq(`${w} mm − ${ES} mm = ${K} mm`)}.`, fe(q, `Ü_g = ${G}`, `Ü_k = ${K}`, ES)],
      [`Kontrolle: ${eq(`${G} mm − ${K} mm = ${g3(b[1] / 1000)} mm`)}. Das ist die Toleranz der Bohrung. Mehr kann das Übermass nicht schwanken.`, mitZeilen(fe(q, `Ü_g = ${G}`, `Ü_k = ${K}`), [`${G} − ${K} = ${g3(b[1] / 1000)} mm`])],
      [`c) Jetzt liegt der Strich der Welle bei ${kl} mm. Das ist mitten im Feld der Bohrung und nicht mehr darüber.`, fe(q2, '', '', kl)],
      [`c) Mit dem Loch ${ES} mm ist die Welle zu dünn: <b>Bei grossen Bohrungen entsteht Spiel. Die Nabe hält nicht sicher.</b> Mit dem kleinsten Loch bleiben noch 0,010 mm Übermass.`, fe(q2, '', '', ES)],
    ]);
  },

  pvk8: () => {
    const drei: Bild = () => B.dreiZustaende(['kalt', 'raum', 'warm'], { namen: true });
    return E([
      ['Unterstreiche drei Angaben: gross, Dichtungen aus Gummi, kleine Buchse. Welches Teil verträgt die Temperatur?', drei],
      ['a) Das Gehäuse zu erwärmen schadet dem Gummi. Es ist auch zu gross für den Ofen. Der Weg ganz rechts fällt weg.', panel(drei, 2)],
      ['a) Die Buchse ist klein und aussen am Umfang dicker als das Loch. Kälte macht sie kleiner: <b>Dehnverbindung: Die Buchse wird gekühlt.</b>', panel(drei, 0)],
      ['a) Die Buchse zu erwärmen wäre verkehrt. Sie würde noch grösser und passte erst recht nicht.', wn({ zustand: 'kuehlen', tW: 'gekühlt', tB: '20 °C', welle: 'Buchse (aussen)', nabe: 'Gehäuse (Schnitt)' })],
      ['b) Nach dem Fügen gleicht sich die Temperatur aus. Warm heisst grösser: <b>Die Buchse wird wieder warm, dehnt sich und sitzt fest.</b>', gefuegt({ druck: true, text: 'Die Buchse presst gegen das Gehäuse.', namen: ['Buchse', 'Gehäuse'] })],
      ['b) Schrumpfen würde sie nur beim Abkühlen. Merke: Der Name beschreibt immer, was nach dem Fügen passiert.', panel(drei, 0)],
    ]);
  },

  pvk9: (p) => {
    const b = H7(p.n), w = W6(p.n, 's6'), ug = w[1] / 1000, a = WERKSTOFF.stahl.a, r = fuegen({ d1: p.n, ug, spiel: p.sp / 1000, a, t1: p.t1, art: 'erwaermen' });
    const bild = (t: string) => wn({ zustand: 'erwaermen', dW: `⌀${p.n} s6`, dB: `⌀${p.n} H7`, tW: `${p.t1} °C`, tB: t });
    return E([
      [gegGes(`${l(`⌀${p.n} H7/s6`)}, H7 0/${su(b[1])}, s6 ${su(w[0])}/${su(w[1])} µm, Spiel ${l(`${p.sp} µm`)}, ${v(`${p.t1} °C`)}, α = ${aT(a)}`, 'a) Übermass, b) Δd, c) ΔT, d) t'), bild('t = ?')],
      ['Baue die Rechnung von hinten auf: Für t brauchst du ΔT. Für ΔT brauchst du Δd. Für Δd brauchst du das Übermass. Damit fängst du an.', hebe(bild('t = ?'), 't = ?')],
      [`a) Grösste Welle minus kleinste Bohrung: ${eq(`${g3(ug)} mm − 0 = ${g3(ug)} mm`)}. Nur so passt später jede Welle.`, fe({ B: b, W: w, n: p.n, nameB: 'H7', nameW: 's6' }, `Ü_g = ${w[1]} µm`)],
      [`b) Das Fügespiel in mm dazu: ${eq(`Δd = ${g3(ug)} mm + ${g3(p.sp / 1000)} mm = ${g3(r.dd)} mm`)}.`, ddBalken(ug, p.sp, `Δd = ${g3(r.dd)} mm`)],
      [`c) ${eq(`ΔT = ${g3(r.dd)} mm : (${aT(a)} · ${p.n} mm) = ${fmt(r.dt, 1)} K`)}. Setze d_0 in mm ein. Dann bleibt K übrig.`, mitZeilen(bild('t = ?'), [`ΔT = ${fmt(r.dt, 1)} K`], R)],
      [`d) Die Nabe hat schon ${p.t1} °C: ${eq(`t = ${p.t1} °C + ${fmt(r.dt, 1)} K = ${fmt(r.t2, 1)} °C`)}.`, skala({ von: p.t1, bis: r.t2, tv: `${p.t1} °C`, tb: `${fmt(r.t2, 1)} °C`, dt: `ΔT = ${fmt(r.dt, 1)} K` })],
      [`Kontrolle mit 1,2 µm je mm und 100 K: ${eq(`1,2 µm · ${p.n} · ${fmt(r.dt / 100, 2)} ≈ ${fmt((1.2 * p.n * r.dt) / 100, 0)} µm`)}. Verlangt sind ${w[1] + p.sp} µm.`, bild(`${fmt(r.t2, 0)} °C`)],
    ]);
  },

  pvk10: () => E([
    ['Drei kurze Fragen. Denk bei a) und b) an einen Deckel mit Haken. Bei c) denk an die Kälte und an die Luft im Raum.', schnapp(1)],
    ['a) Der Haken biegt sich und geht von selbst zurück. Das kann nur ein federnder Werkstoff: <b>die Elastizität, zum Beispiel von Kunststoff</b>.', schnapp(3, 2)],
    ['a) Harter, spröder Werkstoff würde hier brechen. Geschmolzen wird auch nichts.', schnapp(2, 2)],
    ['b) Es kommt auf die Rückseite des Hakens an. Schräg gleitet er wieder heraus. Steil hält er fest: <b>Es gibt lösbare und unlösbare Ausführungen.</b>', schnapp(3, 3)],
    ['b) Zwei Beispiele aus dem Alltag: Das Batteriefach geht wieder auf. Den Kabelbinder musst du abschneiden.', schnapp(3)],
    ['c) Flüssiger Stickstoff hat −196 °C. Haut erfriert sofort. Verdampft er, verdrängt er den Sauerstoff im Raum.', skala({ von: 20, bis: -196, tv: '20 °C', tb: '−196 °C', dt: 'Stickstoff', null0: true })],
    ['c) Darum <b>Handschuhe und Schutzbrille tragen, Raum gut lüften</b>. Das Gefäss nie dicht verschliessen. Der Druck könnte es sprengen.', wn({ zustand: 'kuehlen', tW: '−196 °C', tB: '20 °C', notiz: 'Welle nie mit blosser Hand anfassen.' })],
  ]),
};
