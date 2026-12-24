// Bild-Erklärung: Aufgabe und Einteilung, nicht schaltbare Kupplungen am Bild, Kupplung auswählen.
import type { SchrittMap } from '../../../core/erklaerung';
import type { ChoiceAsk } from '../../../core/types';
import { C, blatt, el, line, ref, txt } from '../../../core/draw/svg';
import { E, dazu, mitZeilen, type Bild } from '../../../core/schritte';
import * as B from './bilder';
import type { Art, Versatz } from './bilder';
import { NAME } from './aufgaben';
import { durchrast } from './aufgaben-buch';
import { frage, R } from './erklaerung-471';
import { ROT, bogen, marke, merk, pfeil, rahmen, ring, weg, wort } from './erklaerung-bilder';

type Paar = [string, Bild];
const kb = (a: Art): Bild => () => B.kupplungsbild(a);
const vs = (a: Versatz): Bild => () => B.versatz(a);

/** Lage der Wellen mit den zwei Achsen als kräftige Linien (blau links, grün rechts). */
export const achsen = (a: Versatz): Bild => dazu(vs(a), (s) => {
  const o = { 'stroke-width': 4 };
  line(s, 40, 125, a === 'axial' ? 312 : 320, 125, { ...o, stroke: C.L });
  const w = (10 * Math.PI) / 180, x = a === 'axial' ? 368 : 320, y = a === 'radial' ? 155 : 125;
  if (a === 'winklig') line(s, 320, 125, 320 + 270 * Math.cos(w), 125 + 270 * Math.sin(w), { ...o, stroke: C.M });
  else line(s, x, y, 600, y, { ...o, stroke: C.M });
});
/** Kräfte auf die Wellen, wenn eine Kupplung den Lagefehler nicht frei zulässt. */
const zwang = (a: Versatz): Bild => pfeil(vs(a), 'F', ...(a === 'axial' ? [[250, 60, 180, 60], [430, 60, 500, 60]] : [[280, 210, 280, 158], [380, 50, 380, 94]]) as [number, number, number, number][]);

/** Drehmoment vor und nach einer elastischen Kupplung (Prinzip, ohne Werte). */
const stoesse = (nach: boolean): Bild => () => {
  const s = blatt(270, 'Drehmoment über der Zeit, vor und nach dem Gummi');
  const kurve = (y0: number, h: number, farbe: string, t: string) => {
    line(s, 60, y0, 600, y0, { 'marker-end': ref(s, 'D') }); line(s, 60, y0, 60, y0 - 88, { 'marker-end': ref(s, 'D') });
    txt(s, 50, y0 - 70, 'M', { 'font-size': 21, 'text-anchor': 'end' }); txt(s, 606, y0 + 7, 't', { 'font-size': 21 });
    const p: string[] = [];
    for (let x = 60; x <= 585; x += 3) { const q = Math.sin(((x - 60) / 88) * Math.PI) ** 2; p.push(`${x},${(y0 - 34 - h * (q ** 3 - 0.31)).toFixed(1)}`); }
    s.append(el('polyline', { points: p.join(' '), fill: 'none', stroke: farbe, 'stroke-width': 3.4 }));
    txt(s, 70, y0 + 26, t, { 'font-size': 21, fill: farbe, 'font-weight': 700 });
  };
  kurve(105, 58, C.F, 'Pumpe: starke Stösse');
  if (nach) kurve(235, 10, C.M, 'Motor hinter dem Gummi: fast ruhig');
  return s;
};

// ---------- Baum ----------
const FELD: Record<string, [number, number, number]> = {
  starr: [50, 130, 236], drehstarr: [50, 206, 236], elastisch: [50, 282, 236],
  fremdbetätigt: [350, 130, 276], drehmomentbetätigt: [350, 206, 276], drehzahlbetätigt: [350, 282, 276], richtungsbetätigt: [350, 358, 276],
};
const feld = (b: Bild, x: string): Bild => rahmen(b, FELD[x][0], FELD[x][1], FELD[x][2], 62);
const AST: Record<string, [string, string, string, string]> = {
  starr: ['Flansch, Schalen', 'Zwei Scheiben oder Schalen sind fest verschraubt. Nichts gibt nach. Die Wellen müssen fluchten.', 'Nicht «drehstarr»: Dort dürfen die Wellen etwas schief oder verschoben liegen. Fest ist nur die Drehrichtung.', 'drehstarr'],
  drehstarr: ['Bogenzahn, Gelenk', 'Zähne und Gelenke lassen kippen und schieben zu. In Drehrichtung nehmen sie sofort mit.', 'Nicht «starr»: Bei starren Kupplungen darf gar nichts kippen. Beispiel dort: verschraubte Flansche.', 'starr'],
  elastisch: ['Gummi, Metallfeder', 'Gummi und Federn geben in Drehrichtung nach und dämpfen Stösse.', 'Nicht «drehstarr»: Dort gibt es keine Federung in Drehrichtung. Beispiel dort: Zähne.', 'drehstarr'],
  fremdbetätigt: ['Schaltkupplung', 'Jemand schaltet von aussen: mit Pedal, Öl oder Strom. Die Kraft kommt von «fremd».', 'Nicht «drehmomentbetätigt»: Diese Kupplung löst von selbst aus, wenn das Moment zu gross wird.', 'drehmomentbetätigt'],
  drehmomentbetätigt: ['Sicherheitskupplung', 'Eine Sicherheitskupplung schützt vor Überlast. Überlast heisst: Das Drehmoment ist zu gross. Genau das löst sie aus.', 'Nicht «fremdbetätigt»: Bei Überlast ist keine Zeit für einen Bediener. Sie muss selbst auslösen.', 'fremdbetätigt'],
  drehzahlbetätigt: ['Fliehkraftkupplung', 'Fliehkraft entsteht durch Drehung. Je schneller die Welle dreht, desto grösser wird sie. Die Drehzahl löst also aus.', 'Nicht «drehmomentbetätigt»: Das Drehmoment löst bei der Sicherheitskupplung aus.', 'drehmomentbetätigt'],
  richtungsbetätigt: ['Freilaufkupplung', 'Ein Freilauf nimmt nur in einer Drehrichtung mit. In der anderen läuft er frei. Die Richtung löst also aus.', 'Nicht «drehzahlbetätigt»: Die Drehzahl löst bei der Fliehkraftkupplung aus.', 'drehzahlbetätigt'],
};
const LINKS = ['starr', 'drehstarr', 'elastisch'];
const ast = (x: string): [number, number, number, number] => (LINKS.includes(x) ? [16, 82, 270, 42] : [316, 82, 310, 42]);

// ---------- Erkennungsmerkmale ohne Namen (ku8, kk10) ----------
export const SEH: Partial<Record<Art, string>> = {
  schalen: 'Zwei halbe Teile liegen über beiden Wellenenden. Die Fuge läuft längs auf der Achse. Schrauben ziehen die Hälften quer zur Achse zusammen.',
  kette: 'Zwei gleiche Räder stehen nebeneinander. Um beide liegt eine Kette aus Rollen und Laschen.',
  stahlband: 'Zwei gleiche Naben stehen nebeneinander. In ihren Nuten liegt ein Band aus Federstahl (orange). Es verbindet beide.',
  einscheiben: 'Braun ist der Reibbelag. Er sitzt auf <b>einer</b> grünen Scheibe. Sie steckt zwischen Schwungrad und Druckplatte.',
  kegel: 'Braun ist der Reibbelag. Er liegt schräg, wie auf einem Trichter. Blau und Grün werden ineinander gedrückt.',
  wulst: 'Dunkel heisst Gummi. Ein dicker Reifen liegt aussen und verbindet beide Naben.',
  flansch: 'Zwei Scheiben liegen direkt aufeinander. Schrauben ziehen sie zusammen. Dazwischen ist kein anderes Teil.',
  doppel: 'Der braune Reibbelag hat die Form eines Keils. Zwei grüne Kegelscheiben pressen von links <b>und</b> rechts dagegen.',
  oldham: 'Zwischen den Hälften liegt eine gelbe Scheibe. Sie hat vorne und hinten je eine Leiste. Die Leisten stehen im Kreuz.',
};
export const vergleich = (n: Art): Paar => [`Zum Vergleich eine falsche Antwort: <b>${NAME[n][0]}</b>. Merkmal dort: ${NAME[n][1]}. Das fehlt im Aufgabenbild.`, merk(n)];

// ---------- Aussagen ku26 ----------
const AUS: [string, string, Bild][] = [
  ['wie ein Getriebe', 'Der Weg des Moments geht einmal durch. Es gibt keine Zahnräder und keinen anderen Hebelarm. Was links hineingeht, kommt rechts heraus.', weg('flansch')],
  ['im Betrieb unter Last', 'Reibbeläge dürfen kurz rutschen. So gleichen sich die Drehzahlen langsam an. Nichts schlägt aufeinander.', merk('einscheiben')],
  ['Klauenkupplung rutscht', 'Die Klauen greifen ineinander. Das ist Formschluss, es gibt keine Reibfläche. Statt zu rutschen bricht bei Überlast ein Teil.', merk('klauen')],
  ['drehstarre Kupplung kann', '«Drehstarr» sagt nur etwas über die Drehrichtung. Die ballige Form der Zähne lässt die Welle kippen.', wort(bogen(merk('bogenzahn'), 360, 165, 210, -10, 10, 'L', true), 545, 100, 'darf kippen', C.L)],
  ['Elastische Kupplungen dämpfen', 'Der Gummi wird bei einem Stoss zusammengedrückt und gibt ihn weicher weiter.', stoesse(true)],
  ['braucht ein Pedal', 'Die Gewichte gehen von selbst nach aussen, sobald die Nabe schnell dreht. Niemand muss drücken.', pfeil(() => B.flieh(true, true), 'F', [285, 175, 350, 175], [175, 175, 110, 175])],
  ['in beide Drehrichtungen', 'Die Taschen sind nur auf einer Seite eng. Nur dort klemmen die Rollen. In der anderen Richtung liegen sie locker.', ring(() => B.freilauf(true, true), [267, 270, 26, 26])],
  ['genau fluchten', 'Nichts kann nachgeben. Liegt eine Welle versetzt, biegt die Kupplung die Wellen. Die Lager bekommen zusätzliche Kräfte.', zwang('radial')],
];
/** Schritte zu Richtig/Falsch-Fragen: Aussage nennen, Urteil, Grund mit Bild. */
export const urteile = (asks: ChoiceAsk[], liste: [string, string, Bild][]): Paar[] => asks.map((a) => {
  const x = liste.find(([t]) => a.k.includes(t));
  if (!x) throw new Error(`Aussage ohne Erklärung: ${a.k}`);
  return [`${a.k} <b>${a.a === 0 ? 'Richtig' : 'Falsch'}.</b> ${x[1]}`, marke(x[2], 612, 26, a.a === 0)];
});

/** Einteilung nach Fachkunde (drei Gruppen), die passende gelb. */
const gruppenFK = (an: string): Bild => () => {
  const s = blatt(110, 'Einteilung der Kupplungen nach Fachkunde');
  ['nicht schaltbar', 'schaltbar', 'für Sonderzwecke'].forEach((t, i) => {
    const x = 12 + i * 210;
    s.append(el('rect', { x, y: 26, width: 196, height: 56, rx: 6, fill: an.includes(`>${t}<`) || an === t ? '#fff3bf' : '#eef1f5', stroke: C.INK, 'stroke-width': 1.6 }));
    txt(s, x + 98, 61, t, { 'font-size': 21, 'text-anchor': 'middle', 'font-weight': 700 });
  });
  return s;
};
// ---------- ku29: Reihenfolge wie WAHL in aufgaben-buch.ts ----------
const W29: { s: string; g: string; b: Bild; gr: string; n: string; nb: Bild }[] = [
  { s: '«kein Spiel» und «kleiner Versatz». Gesucht ist also spielfrei <b>und</b> etwas beweglich.', g: 'Der Metallbalg ist in einem Stück. Es gibt keine Lücke zwischen Zähnen oder Bolzen. Kleiner Versatz verformt nur den Balg.', b: merk('balg'), gr: 'Sie ist im Betrieb immer verbunden.', n: 'Gummi verdreht sich unter Last. Der Schlitten stünde dann nicht genau dort, wo er soll.', nb: merk('wulst') },
  { s: '«stark schwankendes Drehmoment» und «Stösse». Gesucht ist etwas, das dämpft.', g: 'Gummi oder Federn schlucken die Stösse. Hinter der Kupplung läuft es ruhiger.', b: stoesse(true), gr: 'Sie ist im Betrieb immer verbunden.', n: 'Feste Schrauben geben jeden Stoss voll an den Motor weiter.', nb: merk('flansch') },
  { s: '«genau fluchtend», «ohne Passfeder», «günstig». Ausgleichen und Dämpfen braucht es nicht.', g: 'Die geschlitzte Hülse klemmt nur mit Reibung. Darum braucht die Welle keine Nut.', b: merk('kegelhuelse'), gr: 'Sie ist im Betrieb immer verbunden.', n: 'Sie ist auch starr. Ihre Scheiben sitzen aber mit Passfedern auf den Wellen. Verlangt ist: ohne Passfeder.', nb: ring(kb('scheibe'), [247, 145, 54, 18], [393, 145, 54, 18]) },
  { s: '«grosses Drehmoment», «Platz knapp», «leicht schräg». Gesucht ist kräftig und winkelbeweglich.', g: 'Viele Zähne aus Stahl tragen gemeinsam. Weil sie ballig sind, darf die Welle leicht schräg stehen.', b: merk('bogenzahn'), gr: 'Sie ist im Betrieb immer verbunden.', n: 'Sie ist starr. Bei schrägen Wellen würde sie Wellen und Lager verbiegen.', nb: merk('schalen') },
  { s: '«bis 20° abknicken», «längs verschieben», «gleichförmig drehen». Der Winkel ist gross.', g: 'Die Kugeln rollen in geraden Bahnen. So geht Winkel und Längsweg. Das Rad dreht trotzdem gleichförmig.', b: merk('topfgelenk'), gr: 'Sie ist im Betrieb immer verbunden.', n: 'Ein einzelnes Kreuzgelenk knickt auch ab. Der Abtrieb dreht dabei aber ungleichförmig, mal schneller, mal langsamer.', nb: merk('kreuzgelenk') },
  { s: '«Kollision», «sofort abschalten», «ohne Ersatzteil». Es geht um Schutz vor Überlast.', g: 'Beim Grenzdrehmoment rasten Kugeln aus. Ein Sensor schaltet den Antrieb ab. Danach rastet sie wieder ein.', b: () => durchrast({ zeigen: true }), gr: 'Sie ist eine Sicherheitskupplung.', n: 'Auch sie schützt. Der Bolzen ist danach aber gebrochen und muss ersetzt werden.', nb: () => B.gebrochen() },
  { s: '«ohne Last hochdrehen», «bei höherer Drehzahl», «selbst». Die Drehzahl soll auslösen.', g: 'Bei hoher Drehzahl drückt die Fliehkraft die Gewichte an die Glocke. Vorher dreht der Motor frei.', b: pfeil(() => B.flieh(true, true), 'F', [285, 175, 350, 175], [175, 175, 110, 175]), gr: 'Sie ist eine Anlaufkupplung.', n: 'Sie schaltet auch selbst. Bei ihr löst aber die Drehrichtung aus, nicht die Drehzahl.', nb: merk('freilauf') },
  { s: '«unter Last» und «bei hoher Drehzahl geschaltet». Gesucht ist schaltbar mit Reibung.', g: 'Viele Reibflächen werden zusammengepresst. Sie dürfen kurz rutschen. Darum schaltet sie auch unter Last.', b: merk('lamellen'), gr: 'Man trennt und verbindet sie von aussen.', n: 'Sie ist auch schaltbar. Die Klauen würden bei verschiedener Drehzahl aber aufeinander schlagen.', nb: merk('klauen') },
];

const VTEXT: Record<Versatz, string> = {
  axial: 'Beide Linien liegen auf einer Geraden. Zwischen den Enden ist aber eine Lücke. Eine Welle ist <b>längs</b> weggerückt.',
  radial: 'Beide Linien laufen parallel, aber nicht auf gleicher Höhe. Eine Welle ist <b>quer</b> verschoben.',
  winklig: 'Beide Linien schneiden sich. Eine Welle steht <b>schräg</b> zur anderen.',
  fluchtend: 'Beide Linien liegen auf einer Geraden.',
};
const NAH3: Record<string, string> = {
  axial: '«quer (radial)» wäre es, wenn die Linien auf verschiedener Höhe lägen.', radial: '«winklig» wäre es, wenn sich die Linien schneiden würden. Hier bleiben sie überall gleich weit auseinander.',
  winklig: '«quer (radial)» wäre es, wenn die Linien parallel lägen. Hier wird der Abstand nach rechts immer grösser.',
};

export const GRUND_SCHRITTE: SchrittMap = {
  ku1: (p) => E([
    ['Stell dir vor, du nimmst die Kupplung weg. Was macht die rechte Welle dann noch? So findest du ihre Hauptaufgabe.', kb('flansch')],
    [`a) Der Motor dreht links. Die grüne Linie zeigt den Weg durch die Kupplung nach rechts. Hauptaufgabe: ${R('ku1', p, 0)}.`, weg('flansch')],
    ['Nicht «Drehzahl erhöhen»: Beide Scheiben sind verbunden und drehen gleich schnell. Drehzahl und Moment ändert nur ein Getriebe.', wort(wort(weg('flansch'), 150, 250, 'M, n', C.M), 490, 250, 'M, n gleich', C.M)],
    [`b) Wellen liegen selten perfekt. Eine bewegliche Kupplung kann ${R('ku1', p, 1)}.`, achsen('radial')],
    ['Einen grossen <b>Achsabstand</b> überbrückt sie nicht. Dafür nimmt man Riemen, Kette oder Zahnräder. Weitere Aufgaben von Kupplungen: dämpfen, schalten, bei Überlast trennen.', merk('wulst')],
  ]),
  ku2: (p) => { const x = p.x as string, [bsp, grund, nicht, n] = AST[x], li = LINKS.includes(x); return E([
    ['Suche das gelbe Feld. In welchem der zwei Äste liegt es? Und welches Beispiel steht grau darunter?', () => B.baum(x)],
    [li ? 'Das Feld hängt links unter «nicht schaltbar». Diese Kupplungen sind immer verbunden. Man teilt sie danach ein, ob etwas nachgibt.' : 'Das Feld hängt rechts unter «schaltbar». Diese Kupplungen können trennen. Man teilt sie danach ein, <b>was</b> das Schalten auslöst.', rahmen(() => B.baum(x), ...ast(x))],
    [`Das Beispiel darunter heisst «${bsp}». ${grund}`, feld(() => B.baum(x), x)],
    [`Das Feld heisst ${R('ku2', p)}.`, feld(() => B.baum(), x)],
    [nicht, feld(() => B.baum(), n)],
  ]); },
  ku3: (p) => { const a = p.a as Versatz; return E([
    ['Schau nicht auf die Wellen, sondern auf ihre Achsen (Strichpunktlinien). Wie liegen die zwei Linien zueinander?', vs(a)],
    [`${VTEXT[a]}`, achsen(a)],
    [`a) Der Lagefehler heisst: ${R('ku3', p, 0)}. ${NAH3[a]}`, wort(achsen(a), 320, 40, a === 'axial' ? 'längs' : a === 'radial' ? 'quer' : 'schräg')],
    [`b) Ungeeignet ist ${R('ku3', p, 1)}. Sie ist starr. ${a === 'axial' ? 'Dehnt sich eine Welle durch Wärme, drückt sie auf die Lager.' : 'Sie zwingt beide Wellen auf eine Gerade. Wellen und Lager bekommen Kräfte (Pfeile).'}`, zwang(a)],
    ['Die Gummiwulstkupplung passt dagegen: Der Gummi verformt sich. Er lässt den kleinen Lagefehler zu.', merk('wulst')],
  ]); },
  ku5: (p) => E([
    ['Dunkel ist Gummi. Überlege zuerst, was Gummi gut kann und was er schlecht verträgt.', kb('wulst')],
    ['Gummi gibt in Drehrichtung nach. Eine Kolbenpumpe fördert stossweise. Bei jedem Hub schwankt das Drehmoment.', stoesse(false)],
    [`Der Gummi nimmt die Spitzen weg. Der Motor spürt kaum etwas davon. Einsatz: ${R('ku5', p)}.`, stoesse(true)],
    ['Beim Messgerät wäre das Nachgeben schlecht: Der Winkel stimmt nicht mehr genau. Dort nimmt man eine Metallbalgkupplung.', merk('balg')],
    ['Beim Ofen ist es zu heiss: Gummi wird hart und spröde. Beim Schaltgetriebe fehlt das Trennen: Diese Kupplung ist nicht schaltbar.', wort(merk('wulst'), 320, 322, 'keine Hitze, nicht schaltbar', ROT)],
  ]),
  ku6: (p) => { const a = p.a as Versatz; return E([
    [`Die Wellen drehen, die Achsen bleiben ${a === 'radial' ? 'nebeneinander' : 'schief zueinander'}. Verfolge in Gedanken eine Stelle am Gummi bei einer Umdrehung.`, achsen(a)],
    a === 'radial'
      ? ['Die rechte Welle liegt tiefer. Oben zieht sie den Gummi nach innen, unten drückt sie ihn nach aussen. Eine Stelle am Gummi ist einmal oben und einmal unten. Er wird also bei jeder Umdrehung durchgewalkt.', wort(wort(pfeil(kb('wulst'), 'F', [420, 34, 420, 74], [420, 262, 420, 302]), 440, 62, 'nach innen', C.F, 'start'), 440, 290, 'nach aussen', C.F, 'start')]
      : ['Die rechte Welle kippt nach unten. Oben wird der Gummi gezogen, unten gedrückt. Nach einer halben Umdrehung ist es umgekehrt. Er wird also bei jeder Umdrehung einmal durchgewalkt.', wort(wort(pfeil(kb('wulst'), 'F', [250, 60, 208, 60], [390, 60, 432, 60], [225, 292, 262, 292], [415, 292, 378, 292]), 120, 66, 'gezogen', C.F), 120, 299, 'gedrückt', C.F)],
    [`a) Walken macht Wärme, wie wenn du einen Radiergummi oft biegst. Folge: ${R('ku6', p, 0)}.`, wort(merk('wulst'), 320, 322, 'wird warm und reisst früher', ROT)],
    [`b) Verformter Gummi drückt zurück, wie eine Feder. Die Kräfte gehen über die Wellen in die Lager: ${R('ku6', p, 1)}.`, zwang(a)],
    ['«Der Gummi gleicht alles aus und hält gleich lang» stimmt nur halb. Er gleicht aus, bezahlt das aber mit Lebensdauer. Darum auch elastische Kupplungen genau ausrichten.', vs('fluchtend')],
  ]); },
  ku7: (p) => E([
    ['Schreib die Forderungen auf: Was muss die Kupplung können? Was muss sie <b>nicht</b> können?', vs('winklig')],
    ['Die Achsen schneiden sich. Gesucht ist also eine <b>winkelbewegliche</b> Kupplung. «Muss nicht schalten» heisst: Schaltkupplungen braucht es nicht.', achsen('winklig')],
    [`a) Ballige Zähne lassen die Nabe im Gehäuse leicht kippen. In Drehrichtung bleibt sie fest. Vorschlag: ${R('ku7', p, 0)}.`, wort(bogen(merk('bogenzahn'), 360, 165, 210, -10, 10, 'L', true), 545, 100, 'darf kippen', C.L)],
    [`b) Auch Gummi lässt einen kleinen Winkel zu. Möglich ist ${R('ku7', p, 1)}. Sie dämpft zusätzlich.`, merk('wulst')],
    ['Die Flanschkupplung geht nicht. Sie ist starr. Die Schrauben würden die schiefen Wellen geradebiegen und die Lager belasten.', marke(merk('flansch'), 612, 26, false)],
  ]),
  ku8: (p) => { const a = p.a as Art, n = (({ schalen: 'flansch', kette: 'stahlband', stahlband: 'kette', einscheiben: 'lamellen', kegel: 'einscheiben', wulst: 'huelse', flansch: 'schalen', doppel: 'kegel', oldham: 'kreuzgelenk' }) as Partial<Record<Art, Art>>)[a]!; return E([
    ['Blau treibt, Grün wird getrieben. Suche das Teil, das die Kraft von Blau nach Grün bringt.', kb(a)],
    [SEH[a]!, merk(a)],
    [`Der Name beschreibt genau dieses Merkmal: ${NAME[a][1]}. Das ist die ${R('ku8', p)}.`, mitZeilen(merk(a), [NAME[a][0]], { resultat: true })],
    vergleich(n),
  ]); },
  ku26: (p) => E([
    ['Prüfe bei jeder Aussage zuerst: Um welche Kupplung geht es? Überträgt sie mit Formschluss oder mit Reibung? Dann urteile.', () => B.baum()],
    ...urteile([0, 1, 2].map((i) => frage('ku26', p, i)), AUS),
  ]),
  ku29: (p) => { const w = W29[p.i]; return E([
    ['Lies die Lage zweimal. Unterstreiche, was die Kupplung können muss. Das Bild zeigt nur, wie die Wellen liegen.', () => B.versatz((['radial', 'fluchtend', 'fluchtend', 'winklig', 'winklig', 'fluchtend', 'fluchtend', 'fluchtend'] as Versatz[])[p.i])],
    [`Schlüsselwörter: ${w.s}`, achsen((['radial', 'fluchtend', 'fluchtend', 'winklig', 'winklig', 'fluchtend', 'fluchtend', 'fluchtend'] as Versatz[])[p.i])],
    [`a) ${w.g} Passend: ${R('ku29', p, 0)}.`, w.b],
    [`b) ${w.gr} Gruppe nach Fachkunde: ${R('ku29', p, 1)}.`, gruppenFK(R('ku29', p, 1))],
    [`Nicht passend: <b>${(() => { const a = frage('ku29', p, 0), t = ['Gummiwulstkupplung', 'starre Kupplung', 'Scheibenkupplung mit Zentrierring', 'Schalenkupplung', 'Kreuzgelenk (Kardangelenk)', 'Brechbolzenkupplung', 'Freilaufkupplung', 'Klauenkupplung'][p.i]; if (!a.opts.includes(t)) throw new Error(t); return t; })()}</b>. ${w.n}`, w.nb],
  ]); },
};
export { stoesse, zwang };
