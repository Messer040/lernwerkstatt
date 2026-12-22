// Kapitel «Schleifen», Karten Sicherheit (sf27–sf31) und Honen/Läppen (sf32–sf34).
// Quellen: Fachkunde Metall S. 203–205, 209–210, 214–219; Tabellenbuch Metall S. 354, 356.
import { task, type Task } from '../../../core/types';
import { eq, f as fk, l, r, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import { FK, TB, num, ohneGleiche } from './helfer';
import { alphaHonen, flaecheHonen, vcHonen } from './rechnen';

const SCHRITTE: { s: string; w: string }[] = [
  { s: 'Klangprobe: Scheibe leicht anklopfen', w: 'Eine rissfreie keramische Scheibe klingt klar. Klingt sie dumpf oder scheppernd, nie montieren.' },
  { s: 'Scheibe ohne Gewalt auf die Spindel schieben', w: 'Gewalt erzeugt Spannungen und Risse.' },
  { s: 'Gleich grosse Flansche mit elastischen Zwischenlagen anlegen', w: 'Die weichen Zwischenlagen verteilen den Druck. Die Scheibe wird nicht verspannt.' },
  { s: 'Probelauf: mindestens 5 min leer, Bereich abgesichert', w: 'Bei D über 80 mm Pflicht. Eine schadhafte Scheibe zerspringt so, bevor jemand davor steht.' },
];

const ABR: { t: string; a: string; w: string; f: [string, string][] }[] = [
  { t: 'Die Scheibe ist frisch aufgespannt und läuft noch nicht genau rund. Was ist zu tun?', a: 'Profilieren mit dem Abrichtdiamanten', w: 'Profilieren stellt Rundlauf, Planlauf und Form her.', f: [['Schärfen mit dem weichen Tuch', 'Schärfen trägt Bindung ab. Den Rundlauf stellt es nicht her.'], ['Reinigen mit viel Kühlschmierstoff', 'Reinigen entfernt nur Späne aus den Poren.'], ['Ausfeuern ohne weitere Zustellung', 'Ausfeuern macht das Werkstück genauer, nicht die Scheibe.']] },
  { t: 'Eine CBN-Scheibe hat das richtige Profil, aber die Körner stehen kaum vor. Was ist zu tun?', a: 'Schärfen: Bindung zurücksetzen', w: 'Beim Schärfen wird Bindung abgetragen, bis die Körner etwa ein Drittel ihrer Grösse vorstehen.', f: [['Profilieren: Rundlauf herstellen', 'Das Profil stimmt schon.'], ['Reinigen: Späne ausspülen', 'Reinigen ändert den Belag nicht. Die Körner stehen danach gleich wenig vor.'], ['Auswuchten: Gewichte verschieben', 'Auswuchten gleicht die Unwucht aus.']] },
  { t: 'Die Poren sind voll Späne. Profil und Schärfe sind noch gut. Was ist zu tun?', a: 'Reinigen: Späne aus den Poren holen', w: 'Reinigen verändert den Schleifbelag nicht. Es macht nur die Spanräume frei.', f: [['Profilieren: neue Form herstellen', 'Die Form ist gut. Profilieren kostet unnötig Scheibe.'], ['Schärfen: Bindung zurücksetzen', 'Die Körner sind noch scharf.'], ['Auswuchten: Gewichte verschieben', 'Auswuchten gleicht die Unwucht aus.']] },
  { t: 'Eine breite Scheibe vibriert bei hoher Umfangsgeschwindigkeit. Die Masse ist ungleich verteilt. Was ist zu tun?', a: 'Auswuchten: Gewichte verschieben', w: 'Die Ausgleichgewichte in der Ringnut verschieben, bis die Scheibe in jeder Lage ruhig bleibt.', f: [['Schärfen: Bindung zurücksetzen', 'Schärfen ändert die Verteilung der Masse nicht.'], ['Reinigen: Späne ausspülen', 'Die Späne in den Poren sind nicht der Grund.'], ['Ausfeuern: ohne Zustellung schleifen', 'Ausfeuern betrifft das Werkstück.']] },
];

const SCHADEN: { t: string; a: string; w: string; f: [string, string][] }[] = [
  { t: 'Auf der gehärteten Fläche sind braune Brandflecken', a: 'Zustellung kleiner, mehr Kühlschmierstoff', w: 'Brandflecken zeigen: Die Randzone war zu heiss, das Gefüge ist geschädigt.', f: [['Zustellung grösser, mehr Kühlschmierstoff', 'Mehr Zustellung heisst mehr Wärme.'], ['Zustellung kleiner, viel härtere Scheibe', 'Eine harte Scheibe hält stumpfe Körner fest. Sie reiben und heizen.'], ['Zustellung grösser, viel härtere Scheibe', 'Beides macht mehr Wärme.']] },
  { t: 'Das freie Wellenende ist nach dem Längsschleifen dicker', a: 'Scheibe am Hubende etwas überlaufen lassen', w: 'Ohne Überlauf schleift die Scheibe am Ende weniger lang. Der Durchmesser bleibt grösser.', f: [['Scheibe am Hubende früher anhalten lassen', 'Dann bleibt am Ende noch mehr stehen.'], ['Scheibe am Hubende rascher zustellen lassen', 'Mehr Zustellung drückt die Welle weg.'], ['Scheibe am Hubende langsamer drehen lassen', 'Das ändert v_c, nicht den fehlenden Überlauf.']] },
  { t: 'Eine lange, dünne Welle ist in der Mitte dicker als an den Enden', a: 'Welle mit Setzstöcken abstützen', w: 'Die Schleifkraft drückt die Welle in der Mitte weg. Dort wird zu wenig abgetragen.', f: [['Welle mit mehr Zustellung schleifen', 'Mehr Zustellung drückt die Welle noch stärker weg.'], ['Welle nur im Futter fliegend spannen', 'Fliegend spannt man nur kurze Teile.'], ['Welle mit härterer Scheibe schleifen', 'Die Kraft wird grösser, nicht kleiner.']] },
  { t: 'Mit Emulsion entstehen feine Schleifrisse', a: 'Schleiföl verwenden, weniger zustellen', w: 'Öl schmiert besser, es entsteht weniger Reibwärme. Mit Emulsion wird die Randzone wärmer und schroffer abgekühlt.', f: [['Trocken schleifen, weniger zustellen', 'Ohne Kühlschmierstoff wird die Randzone noch heisser.'], ['Schleiföl verwenden, mehr zustellen', 'Das Öl hilft. Mehr Zustellung macht aber wieder mehr Wärme.'], ['Trocken schleifen, mehr zustellen', 'Beides macht mehr Wärme.']] },
];

const SPUR: Record<'honen' | 'laeppen' | 'schleifen', { n: string; w: string; t: string }> = {
  honen: { n: 'Honen', t: 'Gebundene Körner drehen und fahren hin und her', w: 'Drehung und Hub überlagern sich. Das gibt gekreuzte Riefen, die Öl halten.' },
  laeppen: { n: 'Läppen', t: 'Lose Körner rollen zwischen Teil und Scheibe ab', w: 'Lose Körner haben keine feste Richtung. Die Spuren sind ungerichtet, die Fläche ist matt.' },
  schleifen: { n: 'Schleifen', t: 'Gebundene Körner laufen schnell in einer Richtung', w: 'Alle Körner laufen gleich. Das gibt parallele Riefen in Schnittrichtung.' },
};
const SP = Object.keys(SPUR) as (keyof typeof SPUR)[];

export const AUFGABEN_PRAXIS: Task[] = [
  // ================= Karte sicherheit =================
  task({
    id: 'sf27', karte: 'sicherheit', stufe: 1, familie: 'fehler', src: FK('203'),
    title: 'Scheibe wechseln: Welcher Schritt fehlt?',
    gen: () => ({ i: rng(0, 3, 1), o: mische(4) }),
    text: (p) => `Warnung: Eine gerissene oder verspannte Schleifscheibe zerspringt beim Anlaufen. Die Bruchstücke können Menschen töten.<br>Lea setzt eine keramisch gebundene Scheibe, D = 300 mm, neu ein. Ihre Liste:<ol>${SCHRITTE.filter((_, i) => i !== p.i).map((x) => `<li>${x.s}</li>`).join('')}</ol>Ein wichtiger Schritt fehlt. Welcher?`,
    asks: (p) => {
      const F: [string, string][][] = [
        [['Klangprobe: Scheibe mit dem Hammer kräftig schlagen', 'Kräftige Schläge machen erst Risse. Nur leicht und nichtmetallisch klopfen.']],
        [['Scheibe mit einer Presse auf die Spindel drücken', 'Sie muss ohne Gewalt passen. Sonst reisst sie.']],
        [['Zwei verschieden grosse Flansche ohne Zwischenlagen anlegen', 'Verschiedene Flansche verspannen die Scheibe.']],
        [['Probelauf: 10 s leer, Drehzahl langsam erhöhen', 'Zu kurz. Vorgeschrieben sind mindestens 5 min bei höchster zulässiger Drehzahl.']],
      ];
      const zus: [string, string][] = [['Schutzhaube bei laufender Scheibe nachstellen', 'Nur bei stillstehender Maschine nachstellen.'], ['Schleifscheibe vor dem Montieren mit Öl tränken', 'Das ist kein Schritt beim Aufspannen.']];
      return [wahl('Fehlender Schritt', p.o, SCHRITTE[p.i].s, [...F[p.i], ...zus])];
    },
    tipps: () => ['Reihenfolge: prüfen, aufschieben, spannen, probelaufen.', 'Welcher dieser vier Punkte steht nicht in der Liste?', 'Achte auf die Ausführung: leicht klopfen, ohne Gewalt, gleiche Flansche, 5 Minuten.'],
    loesung: (p) => [`Es fehlt: ${r(SCHRITTE[p.i].s)}. ${SCHRITTE[p.i].w}`, `Ganze Liste: ${SCHRITTE.map((x, i) => `${i + 1}. ${x.s}`).join('. ')}.`, 'Die Klangprobe gilt für keramische Scheiben.'],
  }),

  task({
    id: 'sf28', karte: 'sicherheit', stufe: 1, familie: 'bild', src: `${FK('203')}, Bild 5`,
    title: 'Schleifbock richtig einstellen',
    gen: () => ({ q: pick([0, 1]), o: mische(4), o2: mische(4) }),
    draw: (p) => B.schleifbock(p.q === 0 ? { auflage: 'Spalt = ?' } : { haube: 'Spalt = ?' }),
    text: (p) => `Warnung: Ist der Spalt zu gross, zieht die Scheibe das Werkstück oder den Finger hinein. Die Scheibe kann brechen und dich schwer verletzen. a) Wie gross darf der Spalt zwischen Scheibe und ${p.q === 0 ? 'Werkstückauflage' : 'verstellbarer Zunge der Schutzhaube'} höchstens sein? b) Wann darfst du ihn nachstellen?`,
    asks: (p) => {
      const G = ['3 mm', '5 mm', '10 mm', '15 mm'];
      return [wahl('a) Spalt', p.o, G[p.q], G.filter((_, i) => i !== p.q).map((x) => [x, 'Fachkunde: Auflage höchstens 3 mm, Schutzhaube höchstens 5 mm.'])),
        wahl('b) Nachstellen', p.o2, 'Nur wenn die Maschine stillsteht', [['Nur wenn die Scheibe leer läuft', 'Warnung: An der laufenden Scheibe verletzt du dich schwer an der Hand.'], ['Nur wenn die Scheibe langsam ausläuft', 'Auch die auslaufende Scheibe zieht den Finger ein. Warten, bis sie steht.'], ['Nur wenn die Schutzbrille aufgesetzt ist', 'Die Brille schützt die Augen, nicht die Hände.']])];
    },
    tipps: () => ['Die Scheibe wird mit der Zeit kleiner. Der Spalt wächst.', 'An der Auflage liegt das Werkstück. Dort muss der Spalt am kleinsten sein.', 'Einer der beiden Werte ist 3 mm, der andere 5 mm.'],
    loesung: (p) => [`a) ${r(`höchstens ${['3 mm', '5 mm'][p.q]}`)}. Auflage: 3 mm, Zunge der Schutzhaube: 5 mm.`, `b) ${r('Nur wenn die Maschine stillsteht.')} Schutzbrille immer tragen.`],
    loesungsbild: () => B.schleifbock({ auflage: 'max. 3 mm', haube: 'max. 5 mm' }),
  }),

  task({
    id: 'sf29', karte: 'sicherheit', stufe: 2, familie: 'rechnen', src: FK('203'),
    title: 'Spannflansch und Probelauf',
    gen: erst({ D: 450, kon: false, o: mische(3) }, () => ({ D: pick([60, 75, 125, 150, 200, 240, 300, 360, 450]), kon: pick([false, false, true]), o: mische(3) })),
    draw: (p) => B.flansch({ D: `⌀${p.D}`, df: 'd_f = ?' }),
    text: (p) => `Eine ${p.kon ? '<b>konische</b>' : '<b>gerade</b>'} Schleifscheibe mit ${l(`D = ${p.D} mm`)} wird aufgespannt.${p.kon ? ' (Das Bild zeigt eine gerade Scheibe.)' : ''} a) Wie gross muss der Spannflansch mindestens sein? b) Braucht es nach dem Aufspannen einen Probelauf?`,
    asks: (p) => [num('a) d_f', 'mm', p.D / (p.kon ? 2 : 3), 1), wahl('b) Probelauf', p.o, p.D > 80 ? 'Ja, mindestens 5 Minuten' : 'Nein, D ist höchstens 80 mm', p.D > 80 ? [['Ja, mindestens 30 Sekunden', 'Zu kurz: mindestens 5 Minuten bei der höchsten zulässigen Drehzahl.'], ['Nein, D ist höchstens 80 mm', `D = ${p.D} mm ist grösser als 80 mm.`]] : [['Ja, mindestens 5 Minuten', 'Diese Regel gilt für Scheiben über 80 mm.'], ['Ja, mindestens 30 Sekunden', 'Diese Zeit gibt es in der Regel nicht.']])],
    fehler: (p) => [{ ask: 0, v: p.D / (p.kon ? 3 : 2), msg: p.kon ? 'D : 3 gilt für gerade Scheiben. Konisch: D : 2.' : 'D : 2 gilt für konische Scheiben. Gerade: D : 3.' }],
    tipps: () => ['Der Flansch ist ein fester Teil des Aussendurchmessers D.', 'Gerade Scheibe: 1/3 · D. Konische Scheibe: 1/2 · D.', 'Probelauf: für alle Scheiben mit D über 80 mm.'],
    loesung: (p) => [`a) ${p.kon ? 'Konische' : 'Gerade'} Scheibe: ${eq(`d_f = ${p.D} mm : ${p.kon ? 2 : 3} = ${fmt(p.D / (p.kon ? 2 : 3), 1)} mm`)} mindestens`, `b) ${r(p.D > 80 ? 'Ja, mindestens 5 Minuten' : 'Nein')}${p.D > 80 ? ', leer, bei der höchsten zulässigen Drehzahl.' : '. Die Regel gilt für D über 80 mm.'}`, 'Warnung: Beim Probelauf den Bereich absichern. Eine schadhafte Scheibe zerspringt, die Bruchstücke können töten.', 'Beide Flansche: gleich gross, gleich geformt, hinterdreht, mit elastischen Zwischenlagen.'],
  }),

  task({
    id: 'sf30', karte: 'sicherheit', stufe: 2, familie: 'begruenden', src: `${FK('203')}, ${TB('354')}`,
    title: 'Profilieren, Schärfen, Reinigen oder Auswuchten',
    gen: () => ({ i: rng(0, ABR.length - 1, 1), o: mische(4) }),
    draw: (p) => (p.i === 1 || p.i === 2 ? B.gefuege() : B.scheibe()), // kein Diamant im Bild: verrät sonst die Lösung
    text: (p) => ABR[p.i].t,
    asks: (p) => [wahl('Massnahme', p.o, ABR[p.i].a, ABR[p.i].f)],
    tipps: () => ['Was stimmt nicht: Form, Kornüberstand, Poren oder Gewicht?', 'Abrichten = Profilieren und Schärfen.', 'Reinigen lässt den Belag, wie er ist.'],
    loesung: (p) => [`Richtig: ${r(ABR[p.i].a)}. ${ABR[p.i].w}`, 'Korund- und Siliziumkarbidscheiben sind nach dem Profilieren meist schon scharf. CBN- und Diamantscheiben muss man danach noch schärfen.', 'Warnung: Beim Abrichten Schutzbrille tragen. Abgesprengte Körner können die Augen verletzen.'],
  }),

  task({
    id: 'sf31', karte: 'sicherheit', stufe: 2, familie: 'fehler', src: `${FK('205, 209')}`,
    title: 'Schleiffehler beheben',
    gen: () => ({ i: rng(0, SCHADEN.length - 1, 1), o: mische(4) }),
    text: (p) => `${SCHADEN[p.i].t}. Welche Massnahme hilft?`,
    asks: (p) => [wahl('Abhilfe', p.o, SCHADEN[p.i].a, SCHADEN[p.i].f)],
    tipps: () => ['Suche zuerst die Ursache: Wärme, fehlender Weg oder Kraft?', 'Wärme: weniger zustellen, besser kühlen und schmieren, griffige Scheibe.', 'Formfehler: Überlauf am Ende, Stütze in der Mitte.'],
    loesung: (p) => [`Richtig: ${r(SCHADEN[p.i].a)}. ${SCHADEN[p.i].w}`, 'In der Randzone können über 1000 °C entstehen. Folgen: Massfehler, Risse, Brandflecken, weiche oder neu gehärtete Stellen.'],
  }),

  // ================= Karte honen =================
  task({
    id: 'sf32', karte: 'honen', stufe: 2, familie: 'rechnen', src: `${TB('356')}, Beispiel`,
    title: 'Honen: Schnittgeschwindigkeit und Winkel',
    gen: erst({ vu: 25, va: 12 }, () => ({ vu: rng(18, 40, 1), va: rng(8, 20, 1) })),
    draw: (p) => B.honen(p.vu, p.va, { vuT: `v_u = ${p.vu}`, vaT: `v_a = ${p.va}`, vcT: 'v_c = ?', alphaT: 'α = ?' }),
    text: (p) => `Eine Bohrung wird gehont. Umfangsgeschwindigkeit ${v(`v_u = ${p.vu} m/min`)}, Axialgeschwindigkeit ${v(`v_a = ${p.va} m/min`)}. Berechne a) die Schnittgeschwindigkeit v_c und b) den Überschneidungswinkel α der Spuren.`,
    asks: (p) => [num('a) v_c', 'm/min', vcHonen(p.vu, p.va), 1), num('b) α', '°', alphaHonen(p.vu, p.va), 1)],
    fehler: (p) => ohneGleiche([num('', '', vcHonen(p.vu, p.va)), num('', '', alphaHonen(p.vu, p.va))], [
      { ask: 0, v: p.vu + p.va, msg: 'v_u und v_a stehen rechtwinklig aufeinander: Pythagoras, nicht addieren.' },
      { ask: 1, v: alphaHonen(p.vu, p.va) / 2, msg: 'Das ist α : 2. Noch mal 2 rechnen.' },
      { ask: 1, v: 180 - alphaHonen(p.vu, p.va), msg: 'Bruch umgekehrt: tan (α : 2) = v_a : v_u.' }]),
    tipps: () => ['v_u, v_a und v_c bilden ein rechtwinkliges Dreieck.', 'v_c² = v_a² + v_u²', 'tan (α : 2) = v_a : v_u, am Schluss mal 2'],
    loesung: (p) => [eq('v_c = √(v_a² + v_u²)'), eq('tan (α : 2) = v_a : v_u'), `a) ${eq(`v_c = √(${p.va}² + ${p.vu}²) m/min = ${fmt(vcHonen(p.vu, p.va), 1)} m/min`)}`, `b) ${eq(`tan (α : 2) = ${p.va} : ${p.vu} = ${fmt(p.va / p.vu, 3)}`)} → ${eq(`α = 2 · ${fmt(alphaHonen(p.vu, p.va) / 2, 2)}° = ${fmt(alphaHonen(p.vu, p.va), 1)}°`)}`, 'Hier ist v_c in m/min. Beim Schleifen ist v_c in m/s, also viel grösser. Darum bleibt das Werkstück beim Honen kühl.'],
  }),

  task({
    id: 'sf33', karte: 'honen', stufe: 3, familie: 'umgekehrt', src: TB('356'),
    title: 'Zustellkraft der Honsteine',
    gen: () => { const vor = pick([true, false]); return { vor, n: pick([4, 6, 8]), b: pick([5, 6, 8, 10]), L: pick([50, 60, 80, 100]), p: vor ? pick([60, 80, 100, 150, 200]) : pick([20, 30, 40, 50]) }; },
    draw: (p) => B.honahle({ l: `l = ${p.L}`, F: 'F_r = ?' }),
    text: (p) => `Eine Honahle hat ${p.n} keramische Honsteine, jeder ${l(`b = ${p.b} mm`)} breit und ${l(`l = ${p.L} mm`)} lang. Beim ${p.vor ? 'Vorhonen' : 'Fertighonen'} soll der Anpressdruck p = ${p.p} N/cm² sein. Berechne a) die ganze Anlagefläche A und b) die radiale Zustellkraft F_r.`,
    asks: (p) => [num('a) A', 'cm²', flaecheHonen(p.n, p.b, p.L), 1), num('b) F_r', 'N', p.p * flaecheHonen(p.n, p.b, p.L), 0)],
    fehler: (p) => ohneGleiche([num('', '', flaecheHonen(p.n, p.b, p.L)), num('', '', p.p * flaecheHonen(p.n, p.b, p.L))], [
      { ask: 0, v: (p.b * p.L) / 100, msg: `Das ist ein Honstein. Es sind ${p.n}.` },
      { ask: 0, v: p.n * p.b * p.L, msg: 'Das sind mm². 1 cm² = 100 mm².' },
      { ask: 0, v: (p.n * p.b * p.L) / 10, msg: 'mm² in cm²: durch 100, nicht durch 10.' },
      { ask: 1, v: p.p * p.n * p.b * p.L, msg: 'p ist in N/cm². Die Fläche zuerst in cm² umrechnen.' },
      { ask: 1, v: p.p / flaecheHonen(p.n, p.b, p.L), msg: 'p = F_r : A, also F_r = p · A.' }]),
    tipps: () => ['A = n · b · l, alle Honsteine zusammen.', '1 cm² = 100 mm²', 'p = F_r : A nach F_r umstellen.'],
    loesung: (p) => { const A = flaecheHonen(p.n, p.b, p.L); return [eq('A = n · b · l'), eq('F_r = p · A'), `a) ${eq(`A = ${p.n} · ${p.b} mm · ${p.L} mm = ${p.n * p.b * p.L} mm² = ${fmt(A, 1)} cm²`)}`, `b) ${fk(eq(`F_r = ${p.p} N/cm² · ${fmt(A, 1)} cm² = ${fmt(p.p * A, 0)} N`))}`, 'Richtwerte keramische Honsteine: Vorhonen 50 … 250 N/cm², Fertighonen 20 … 100 N/cm².']; },
  }),

  task({
    id: 'sf34', karte: 'honen', stufe: 1, familie: 'bild', src: FK('215, 217'),
    title: 'Honen, Läppen oder Schleifen?',
    gen: () => ({ a: pick(SP), o: mische(3), o2: mische(3) }),
    draw: (p) => B.spuren(p.a),
    text: () => 'Das Bild zeigt die Spuren auf einer fertigen Oberfläche. a) Mit welchem Verfahren wurde sie bearbeitet? b) Wie entstehen diese Spuren?',
    asks: (p) => [wahl('a) Verfahren', p.o, SPUR[p.a].n, SP.filter((x) => x !== p.a).map((x) => [SPUR[x].n, SPUR[x].w])), wahl('b) Entstehung', p.o2, SPUR[p.a].t, SP.filter((x) => x !== p.a).map((x) => [SPUR[x].t, `So entstehen die Spuren beim ${SPUR[x].n}.`]))],
    tipps: () => ['Haben die Spuren eine Richtung, zwei Richtungen oder keine?', 'Zwei Bewegungen zusammen geben gekreuzte Spuren.', 'Lose Körner rollen und haben keine feste Richtung.'],
    loesung: (p) => [`a) ${r(SPUR[p.a].n)}`, `b) ${r(SPUR[p.a].t)}. ${SPUR[p.a].w}`, 'Honen: Zylinder, Pleuel, Hydraulikventile (Öl haftet in den Riefen). Läppen: sehr ebene und parallele Flächen, z. B. Teile von Zahnradpumpen.'],
  }),
];
