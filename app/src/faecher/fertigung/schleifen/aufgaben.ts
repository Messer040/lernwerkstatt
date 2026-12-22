// Kapitel «Schleifen» (22.12.2026), Karten Schleifscheibe, Verfahren und Schnittdaten. Zeit, Sicherheit und Honen: aufgaben-zeit.ts, aufgaben-praxis.ts.
// Quellen: Rechenbuch Metall S. 225–228, Tabellenbuch Metall S. 351–354, Fachkunde Metall S. 200–211.
// Alle Resultate kommen aus rechnen.ts. Beim ersten Aufruf zeigen die Buchaufgaben die Buchwerte.
import { task, type Task } from '../../../core/types';
import { eq, l, r, v } from '../../../core/text';
import { fmt, pick, rng } from '../../../core/zahl';
import { erst } from '../../../core/erst';
import { mische, wahl } from '../../zeichnung/gps-grundsaetze/aufgaben';
import * as B from './bilder';
import { FK, RB, TB, fz, ganz, m, mm, n0, num, ohneGleiche, tab } from './helfer';
import { STREIFEN, STUFEN_SCHLEIFEN, WAHL_RUND, auf, haertebereich, koernungsbereich, nScheibe, nWerk, qVon, streifenFuer, vcScheibe, vwAus } from './rechnen';
import { AUFGABEN_ZEIT } from './aufgaben-zeit';
import { AUFGABEN_PRAXIS } from './aufgaben-praxis';

const TEILE: [string, string][] = [
  ['Schleifkorn', 'Das Schleifkorn ist die Schneide. Lage und Winkel sind bei jedem Korn anders.'],
  ['Bindung', 'Die Bindung hält die Körner fest, bis sie stumpf sind. Sie bestimmt die Härte der Scheibe.'],
  ['Pore', 'Die Pore ist der Spanraum. Sie nimmt Späne auf und bringt Kühlmittel in die Kontaktzone.'],
  ['Span', 'Der Span ist sehr klein. Er wird vom Korn abgetrennt und in der Pore weggetragen.'],
];

const MITTEL: { fall: string; a: string; w: string; f: [string, string][] }[] = [
  { fall: 'eine Welle aus ungehärtetem Baustahl', a: 'Normalkorund (A)', w: 'Korund ist das Schleifmittel für Stahl. Normalkorund für ungehärteten, Edelkorund für gehärteten Stahl.', f: [['Siliziumkarbid (C)', 'C ist für Hartmetall, Gusseisen und weiche NE-Metalle.'], ['Diamant (D)', 'Diamant ist nicht für Stahl geeignet.'], ['Borkarbid (BK)', 'BK ist zum Läppen und Polieren.']] },
  { fall: 'eine Wendeschneidplatte aus Hartmetall', a: 'Diamant (D)', w: 'Hartmetall ist sehr hart. Diamant ist noch härter und passt für Hartmetall, Glas und Keramik.', f: [['Bornitrid (CBN)', 'CBN ist für Schnellarbeitsstahl und Werkzeugstähle.'], ['Normalkorund (A)', 'Korund ist zu wenig hart für Hartmetall. Er ist für Stahl.'], ['Zirkonkorund (Z)', 'Z ist für nichtrostende Stähle.']] },
  { fall: 'einen Fräser aus Schnellarbeitsstahl', a: 'Bornitrid (CBN)', w: 'CBN ist fast so hart wie Diamant und passt für Schnellarbeitsstahl und Werkzeugstähle.', f: [['Diamant (D)', 'Diamant ist nicht für Stahl, auch nicht für Schnellarbeitsstahl.'], ['Zirkonkorund (Z)', 'Z ist für nichtrostende Stähle.'], ['Borkarbid (BK)', 'BK ist zum Läppen und Polieren.']] },
  { fall: 'eine Führungsleiste aus Kupfer', a: 'Siliziumkarbid (C)', w: 'C ist für harte, spröde Werkstoffe und für weiche NE-Metalle wie Kupfer und Aluminium.', f: [['Normalkorund (A)', 'Normalkorund ist für ungehärteten Stahl.'], ['Bornitrid (CBN)', 'CBN ist für Schnellarbeitsstahl und Werkzeugstähle.'], ['Zirkonkorund (Z)', 'Z ist für nichtrostende Stähle.']] },
  { fall: 'eine Achse aus nichtrostendem Stahl', a: 'Zirkonkorund (Z)', w: 'Zirkonkorund steht im Tabellenbuch für nichtrostende Stähle.', f: [['Diamant (D)', 'Diamant ist nicht für Stahl geeignet.'], ['Siliziumkarbid (C)', 'C ist für Hartmetall, Gusseisen und weiche NE-Metalle.'], ['Borkarbid (BK)', 'BK ist zum Läppen und Polieren.']] },
];

const HAERTE: { text: string; a: string; w: string; f: [string, string][] }[] = [
  { text: 'Du schleifst gehärteten Stahl. Welche Scheibe schärft sich dabei selbst?', a: 'Weiche Scheibe: stumpfe Körner brechen aus', w: 'Harter Werkstoff macht die Körner schnell stumpf. Eine weiche Bindung lässt sie los, neue scharfe Körner kommen.', f: [['Harte Scheibe: stumpfe Körner bleiben drin', 'Stumpfe Körner reiben nur. Das Werkstück wird heiss.'], ['Harte Scheibe: scharfe Körner brechen aus', 'Eine harte Scheibe hält die Körner gerade fest.'], ['Weiche Scheibe: ihre Körner sind weicher', 'Härte meint die Bindung, nicht das Korn.']] },
  { text: 'Die Scheibe glänzt, «schmiert» und das Werkstück wird heiss. Was ist die Ursache?', a: 'Scheibe zu hart, stumpfe Körner bleiben', w: 'Die Bindung hält das Korn zu lange fest. Druck und Temperatur steigen.', f: [['Scheibe zu weich, Körner fallen früh aus', 'Dann verliert die Scheibe ihre Form. Sie glänzt nicht.'], ['Scheibe zu grob, Poren sind viel zu gross', 'Grosse Poren kühlen gut. Sie verstopfen weniger.'], ['Scheibe zu offen, Bindung ist zu schwach', 'Eine schwache Bindung lässt die Körner los.']] },
  { text: 'Die Scheibe verliert rasch ihr Profil und wird schnell kleiner. Was ist die Ursache?', a: 'Scheibe zu weich, Körner fallen früh aus', w: 'Die Körner brechen aus, bevor sie stumpf sind. Das ist unwirtschaftlich.', f: [['Scheibe zu hart, stumpfe Körner bleiben', 'Dann glänzt die Scheibe und wird heiss. Sie bleibt aber in Form.'], ['Scheibe zu fein, Körner sind viel zu klein', 'Feine Körnung wirkt härter, nicht weicher.'], ['Scheibe zu dicht, Poren sind viel zu klein', 'Kleine Poren verstopfen. Das Profil bleibt länger.']] },
  { text: 'Du schleifst weichen, ungehärteten Stahl. Die Späne sind dick. Welche Scheibe passt?', a: 'Harte Scheibe: sie hält das Korn fester', w: 'Dicke Späne ziehen stark am Korn. Die Bindung muss es länger halten.', f: [['Weiche Scheibe: sie hält das Korn fester', 'Weich heisst: Die Bindung lässt das Korn leicht los.'], ['Weiche Scheibe: sie lässt das Korn früh los', 'Dann fallen noch scharfe Körner aus. Das ist unwirtschaftlich.'], ['Harte Scheibe: sie lässt das Korn früh los', 'Hart heisst: Die Bindung hält das Korn lange fest.']] },
];

const VERF_WAHL: { fall: string; a: B.Verf; w: string; f: [B.Verf, string][] }[] = [
  { fall: '20 000 Zylinderstifte ⌀8 × 30 aus gehärtetem Stahl, ohne Ansatz', a: 'spitzenlos', w: 'Die Stifte laufen ohne Einspannen zwischen Schleifscheibe und Regelscheibe durch. Ideal für zylindrische Teile ohne Ansatz.', f: [['laengs', 'Geht, aber jeder Stift müsste einzeln zwischen Spitzen gespannt werden.'], ['innen', 'Innen-Rundschleifen ist für Bohrungen.'], ['umfang', 'Damit entstehen ebene Flächen.']] },
  { fall: 'eine glatte Welle ⌀40, 700 mm lang, zwischen Spitzen gespannt', a: 'laengs', w: 'Die Welle ist viel länger als die Scheibe breit. Darum fährt das Werkstück längs an der Scheibe vorbei.', f: [['einstech', 'Die Scheibe müsste so breit sein wie die Welle lang ist.'], ['innen', 'Innen-Rundschleifen ist für Bohrungen.'], ['seite', 'Damit entstehen ebene Flächen.']] },
  { fall: 'einen 25 mm breiten Lagersitz am Wellenende, grosse Serie, Scheibe 32 mm breit', a: 'einstech', w: 'Die Scheibe ist breiter als der Sitz. Sie fährt nur quer hinein, der Längsvorschub entfällt. Das ist schnell.', f: [['laengs', 'Ein Längsvorschub ist nicht nötig: Die Scheibe deckt den Sitz ganz.'], ['spitzenlos', 'Spitzenlos im Durchlauf geht nur ohne Ansatz.'], ['umfang', 'Damit entstehen ebene Flächen.']] },
  { fall: 'die Bohrung ⌀50 H6 in einer gehärteten Buchse', a: 'innen', w: 'Eine kleine Scheibe an einer dünnen Spindel arbeitet in der Bohrung.', f: [['laengs', 'Längs-Rundschleifen aussen bearbeitet den Mantel, nicht die Bohrung.'], ['spitzenlos', 'Spitzenlosschleifen bearbeitet hier den Aussendurchmesser.'], ['seite', 'Damit entstehen ebene Flächen.']] },
  { fall: 'eine ebene Platte 300 × 150 mm, kühler Schliff mit kleiner Kontaktlänge', a: 'umfang', w: 'Am Umfang ist die Kontaktlänge klein. Die Poren bleiben frei, das Werkstück bleibt kühler.', f: [['seite', 'Auch eben, aber die Kontaktfläche ist gross. Druck und Wärme steigen.'], ['laengs', 'Rundschleifen macht zylindrische Flächen.'], ['einstech', 'Einstechschleifen macht hier zylindrische Sitze.']] },
];

const buch = { D: 300, T: 50, H: 76.2, mit: 'A', F: 36, b: 'L', g: 5, bind: 'V', v: 50 };
const zuf = () => ({ D: pick([200, 250, 300, 350, 400, 450]), T: pick([20, 25, 32, 40, 50, 63]), H: pick([32, 50.8, 76.2, 127]), mit: pick(['A', 'C']), F: pick([24, 36, 46, 54, 60, 80, 120]), b: pick(['G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'R']), g: rng(4, 12, 1), bind: pick(['V', 'B', 'R']), v: pick([40, 50]) });
const BIND: Record<string, string> = { V: 'Keramikbindung', B: 'Kunstharzbindung', R: 'Gummibindung', M: 'Metallbindung' };
const MIT: Record<string, string> = { A: 'Korund', C: 'Siliziumkarbid', D: 'Diamant', CBN: 'Bornitrid' };
const rest = (alle: string[], a: string, w: string): [string, string][] => alle.filter((x) => x !== a).map((x) => [x, w]);

export const AUFGABEN: Task[] = [
  // ================= Karte scheibe =================
  task({
    id: 'sf1', karte: 'scheibe', stufe: 1, familie: 'bild', src: FK('200–202'),
    title: 'So ist eine Schleifscheibe aufgebaut',
    gen: () => ({ nr: rng(0, 3, 1), o: mische(4), o2: mische(4) }),
    draw: () => B.gefuege({ nummern: true }),
    text: (p) => `Das Bild zeigt die Kontaktzone stark vergrössert. a) Was zeigt die Nummer ${p.nr + 1}? b) Warum heisst Schleifen «Spanen mit geometrisch unbestimmten Schneiden»?`,
    asks: (p) => [
      wahl('a) Teil', p.o, TEILE[p.nr][0], TEILE.filter((_, i) => i !== p.nr)),
      wahl('b) Grund', p.o2, 'Jedes Korn steht anders und hat eigene Winkel', [
        ['Jedes Korn ist genau gleich gross und spitz', 'Die Körner sind verschieden geformt.'],
        ['Jedes Korn hat einen Spanwinkel von genau 0°', 'Die Spanwinkel sind meist negativ und bei jedem Korn anders.'],
        ['Jedes Korn schneidet nur einmal pro Schicht', 'Ein Korn schneidet viele Male, bis es stumpf ist.']]),
    ],
    tipps: () => ['Eine Schleifscheibe besteht aus Körnern, Bindung und Poren.', 'Gelb verbindet die braunen Teile. Hell ist leer.', 'Beim Drehmeissel kennst du Freiwinkel und Spanwinkel. Kennst du sie auch bei jedem Korn?'],
    loesung: (p) => [`a) ${r(TEILE[p.nr][0])}. ${TEILE[p.nr][1]}`, `b) ${r('Jedes Korn steht anders und hat eigene Winkel.')} Darum ist die Schneide geometrisch unbestimmt.`, '1 Schleifkorn, 2 Bindung, 3 Pore (Spanraum), 4 Span'],
  }),

  task({
    id: 'sf2', karte: 'scheibe', stufe: 2, familie: 'bild', src: `${TB('352')}, Beispiel; ${FK('202')}`,
    title: 'Bezeichnung einer Schleifscheibe lesen',
    gen: erst({ ...buch, o: mische(4), o2: mische(4), o3: mische(4) }, () => ({ ...zuf(), o: mische(4), o2: mische(4), o3: mische(4) })),
    draw: () => B.scheibe({ D: 'D', T: 'T', H: 'H' }),
    text: (p) => `Auf der Scheibe steht: <b>1 N-${p.D} x ${p.T} x ${fmt(p.H, 1)} – ${p.mit}/F ${p.F} ${p.b} ${p.g} ${p.bind} – ${p.v}</b>. Bestimme a) die Breite T, b) das Schleifmittel, c) den Härtegrad, d) die Bindung und e) die höchste Umfangsgeschwindigkeit.`,
    asks: (p) => [
      ganz('a) T', p.T, 'mm'),
      wahl('b) Schleifmittel', p.o, MIT[p.mit], rest(Object.values(MIT), MIT[p.mit], 'A = Korund, C = Siliziumkarbid, CBN = Bornitrid, D = Diamant.')),
      wahl('c) Härtegrad', p.o2, haertebereich(p.b), rest(['sehr weich', 'weich', 'mittel', 'hart'], haertebereich(p.b), 'E–G sehr weich, H–K weich, L–O mittel, P–S hart.')),
      wahl('d) Bindung', p.o3, BIND[p.bind], rest(Object.values(BIND), BIND[p.bind], 'V = Keramik, B = Kunstharz, R = Gummi, M = Metall.')),
      ganz('e) v_c max', p.v, 'm/s'),
    ],
    fehler: (p) => [
      ...(p.D !== p.T ? [{ ask: 0, v: p.D, msg: 'Das ist der Aussendurchmesser D. Die Reihenfolge ist D x T x H.' }] : []),
      ...(p.H !== p.T ? [{ ask: 0, v: p.H, msg: 'Das ist die Bohrung H. Die Reihenfolge ist D x T x H.' }] : []),
    ],
    tipps: () => ['Reihenfolge: Form – Masse D x T x H – Werkstoff – höchste Geschwindigkeit.', 'Werkstoff: Schleifmittel / Körnung, Härtegrad, Gefüge, Bindung.', 'Härtegrad: A am weichsten, Z am härtesten. Mittel ist L bis O.'],
    loesung: (p) => [
      `a) D x T x H = ${p.D} x ${p.T} x ${fmt(p.H, 1)}: ${r(`T = ${p.T} mm`)}`,
      `b) ${p.mit}: ${r(MIT[p.mit])}, Körnung F ${p.F} (${koernungsbereich(p.F)})`,
      `c) ${p.b}: ${r(haertebereich(p.b))}, Gefüge ${p.g} (kleine Zahl dicht, grosse Zahl offen)`,
      `d) ${p.bind}: ${r(BIND[p.bind])}`,
      `e) ${r(`${p.v} m/s`)}. Warnung: Nie schneller drehen. Die Scheibe kann zerspringen, die Bruchstücke können töten.`,
    ],
  }),

  task({
    id: 'sf3', karte: 'scheibe', stufe: 1, familie: 'begruenden', src: TB('352'),
    title: 'Welches Schleifmittel passt?',
    gen: () => ({ i: rng(0, MITTEL.length - 1, 1), o: mische(4) }),
    text: (p) => `Du schleifst ${MITTEL[p.i].fall}. Welches Schleifmittel passt nach dem Tabellenbuch?`,
    asks: (p) => [wahl('Schleifmittel', p.o, MITTEL[p.i].a, MITTEL[p.i].f)],
    tipps: () => ['Ist es Stahl, ein sehr harter Werkstoff oder ein weiches NE-Metall?', 'Diamant ist nie für Stahl.', 'Merke: A Stahl, Z nichtrostend, C Gusseisen und NE, CBN Schnellarbeitsstahl, D Hartmetall, BK Läppen.'],
    loesung: (p) => [`Richtig: ${r(MITTEL[p.i].a)}. ${MITTEL[p.i].w}`, 'Knoop-Härte steigend: Normalkorund 18 000, Edelkorund 21 000, Siliziumkarbid 24 800, Borkarbid 47 000, Bornitrid 60 000, Diamant 70 000.'],
  }),

  task({
    id: 'sf4', karte: 'scheibe', stufe: 2, familie: 'waswaere', src: FK('202'),
    title: 'Härte der Scheibe und Selbstschärfung',
    gen: () => ({ i: rng(0, HAERTE.length - 1, 1), o: mische(4) }),
    draw: () => B.gefuege(),
    text: (p) => HAERTE[p.i].text,
    asks: (p) => [wahl('Antwort', p.o, HAERTE[p.i].a, HAERTE[p.i].f)],
    tipps: () => ['Härte der Scheibe = wie fest die Bindung das Korn hält. Nicht die Härte des Korns.', 'Selbstschärfung: Stumpfe Körner splittern oder brechen aus, scharfe kommen nach.', 'Merke: harter Werkstoff → weiche Scheibe, weicher Werkstoff → harte Scheibe.'],
    loesung: (p) => [`Richtig: ${r(HAERTE[p.i].a)}. ${HAERTE[p.i].w}`, 'Merke: harter Werkstoff → weiche Scheibe. Weicher Werkstoff → harte Scheibe.'],
  }),

  task({
    id: 'sf5', karte: 'scheibe', stufe: 2, familie: 'begruenden', src: TB('353'),
    title: 'Scheibe aus der Tabelle wählen',
    gen: () => ({ z: rng(0, WAHL_RUND.length - 1, 1), s: pick([0, 1, 1, 2]), D: pick([350, 400, 450]), Dg: pick([600, 750]), o: mische(4) }),
    text: (p) => {
      const D = p.s === 2 ? p.Dg : p.D;
      return `Eine Welle aus «${WAHL_RUND[p.z].stoff}» wird längsrundgeschliffen: <b>${p.s === 0 ? 'Schruppen' : 'Schlichten'}</b>, Scheibe ${l(`D = ${D} mm`)}. Lies a) die Körnung und b) den Härtegrad ab.`
        + tab(['Werkstoff', 'Mittel', 'Schruppen', 'Schlichten D ≤ 500', 'Schlichten D > 500'], WAHL_RUND.map((z) => [z.stoff, z.mittel, z.schruppen.join(' '), z.bis500.join(' '), z.ueber500.join(' ')]));
    },
    asks: (p) => {
      const z = WAHL_RUND[p.z], [F, h] = [z.schruppen, z.bis500, z.ueber500][p.s];
      return [ganz('a) Körnung F', F), wahl('b) Härtegrad', p.o, h, ['M…N', 'L…M', 'K…L', 'J…K', 'K', 'L'].filter((x) => x !== h).slice(0, 3).map((x) => [x, 'Zeile (Werkstoff) und Spalte (Arbeit, Scheiben-⌀) nochmals prüfen.'] as [string, string]))];
    },
    fehler: (p) => {
      const z = WAHL_RUND[p.z], F = [z.schruppen, z.bis500, z.ueber500][p.s][0];
      return [z.schruppen, z.bis500, z.ueber500].map((x) => x[0]).filter((x, i, a) => x !== F && a.indexOf(x) === i).map((x) => ({ ask: 0, v: x, msg: 'Falsche Spalte: Schruppen oder Schlichten? Scheibe bis oder über 500 mm?' }));
    },
    tipps: () => ['Zuerst die Zeile mit dem Werkstoff suchen.', 'Dann die Spalte: Schruppen oder Schlichten, und beim Schlichten den Scheibendurchmesser.', 'Die Zahl ist die Körnung, der Buchstabe der Härtegrad.'],
    loesung: (p) => {
      const z = WAHL_RUND[p.z], [F, h] = [z.schruppen, z.bis500, z.ueber500][p.s];
      return [`a) ${r(`Körnung ${F}`)} (${koernungsbereich(F)})`, `b) ${r(`Härtegrad ${h}`)}, Schleifmittel ${z.mittel}`, 'Gehärteter Stahl hat weichere Scheiben als ungehärteter: Stumpfe Körner müssen ausbrechen können.'];
    },
  }),

  task({
    id: 'sf6', karte: 'scheibe', stufe: 2, familie: 'schaetzen', src: `${FK('201')}, ${TB('352')}`,
    title: 'Körnung: Was bedeutet die Zahl?',
    gen: erst({ F: 60, o: mische(3) }, () => ({ F: pick([14, 24, 36, 46, 60, 80, 120, 180, 220]), o: mische(3) })),
    text: (p) => `Die Körnung F ${p.F} heisst: Das Sieb hat ${p.F} Maschen auf 1 inch (25,4 mm). a) Wie gross ist die Teilung der Maschen (Masche und Draht zusammen)? b) Zu welchem Bereich gehört F ${p.F}?`,
    asks: (p) => [num('a) Teilung', 'mm', 25.4 / p.F, 3, 0.03), wahl('b) Bereich', p.o, koernungsbereich(p.F), rest(['grob', 'mittel', 'fein'], koernungsbereich(p.F), 'Grob F 4 bis F 24, mittel F 30 bis F 60, fein F 70 bis F 220.'))],
    fehler: (p) => [{ ask: 0, v: p.F / 25.4, msg: 'Umgekehrt teilen: 25,4 mm verteilt auf die Anzahl Maschen.' }],
    tipps: () => ['25,4 mm werden auf alle Maschen verteilt.', 'Kopfrechnen: 25 : 50 = 0,5. Jetzt anpassen.', 'Teilung = 25,4 mm : Körnung'],
    loesung: (p) => [eq('Teilung = Zoll : Maschenzahl'), `a) ${eq(`25,4 mm : ${p.F} = ${mm(25.4 / p.F, 3)}`)} Das Korn ist etwas kleiner, weil auch der Draht Platz braucht.`, `b) ${r(koernungsbereich(p.F))}`, 'Merke: Grosse Zahl = feines Korn = glatte Oberfläche.'],
  }),

  // ================= Karte verfahren =================
  task({
    id: 'sf7', karte: 'verfahren', stufe: 1, familie: 'bild', src: FK('205–209'),
    title: 'Schleifverfahren erkennen',
    gen: () => ({ a: pick(Object.keys(B.VERFAHREN) as B.Verf[]), o: mische(4) }),
    draw: (p) => B.verfahren(p.a),
    text: () => 'Welches Schleifverfahren zeigt das Bild?',
    asks: (p) => {
      const nah: Record<B.Verf, B.Verf[]> = { laengs: ['einstech', 'spitzenlos', 'umfang'], einstech: ['laengs', 'innen', 'umfang'], innen: ['laengs', 'einstech', 'spitzenlos'], spitzenlos: ['laengs', 'einstech', 'innen'], umfang: ['seite', 'laengs', 'einstech'], seite: ['umfang', 'innen', 'einstech'] };
      return [wahl('Verfahren', p.o, B.VERFAHREN[p.a], nah[p.a].map((x) => [B.VERFAHREN[x], VERF_TEXT[x]]))];
    },
    tipps: () => ['Welche Fläche entsteht: eben, aussen rund oder innen rund?', 'Arbeitet der Umfang oder die Seite der Scheibe?', 'Bewegt sich das Werkstück längs, oder fährt nur die Scheibe hinein?'],
    loesung: (p) => [`Richtig: ${r(B.VERFAHREN[p.a])}. ${VERF_TEXT[p.a]}`],
  }),

  task({
    id: 'sf8', karte: 'verfahren', stufe: 2, familie: 'begruenden', src: FK('206–209'),
    title: 'Welches Verfahren für welches Teil?',
    gen: () => ({ i: rng(0, VERF_WAHL.length - 1, 1), o: mische(4) }),
    text: (p) => `Du planst die Bearbeitung: ${VERF_WAHL[p.i].fall}. Welches Schleifverfahren wählst du?`,
    asks: (p) => { const c = VERF_WAHL[p.i]; return [wahl('Verfahren', p.o, B.VERFAHREN[c.a], c.f.map(([x, w]) => [B.VERFAHREN[x], w]))]; },
    tipps: () => ['Zuerst: eben oder rund, aussen oder innen?', 'Dann: Ist die Scheibe breiter als die Fläche? Hat das Teil einen Ansatz?', 'Zuletzt die Stückzahl: Was muss man nicht einzeln einspannen?'],
    loesung: (p) => [`Richtig: ${r(B.VERFAHREN[VERF_WAHL[p.i].a])}. ${VERF_WAHL[p.i].w}`],
    loesungsbild: (p) => B.verfahren(VERF_WAHL[p.i].a),
  }),

  task({
    id: 'sf9', karte: 'verfahren', stufe: 3, familie: 'kette', src: `${FK('207')}, Tabelle 1`,
    title: 'Pendelschleifen oder Tiefschleifen',
    gen: erst({ T: 8, a: 0.02, vp: 250, vt: 1, L: 200, o: mische(4) }, () => ({ T: pick([4, 5, 6, 8, 10]), a: pick([0.02, 0.025, 0.04, 0.05]), vp: pick([200, 250, 300, 400]), vt: pick([1, 1.5, 2]), L: pick([120, 150, 200, 240]), o: mische(4) })),
    text: (p) => `Eine Nut wird ${l(`${p.T} mm`)} tief geschliffen. Vorschubweg pro Überschliff ${l(`L = ${p.L} mm`)}. Annahme: ohne Umkehrzeit, ohne Ausfeuern.`
      + tab(['', 'Pendelschleifen', 'Tiefschleifen'], [['Zustellung', `${fmt(p.a, 3)} mm`, `${p.T} mm`], ['Vorschubgeschwindigkeit', `${p.vp} mm/s`, `${fmt(p.vt)} mm/s`]])
      + 'Berechne a) die Überschliffe beim Pendelschleifen, b) die Zeit Pendelschleifen, c) die Zeit Tiefschleifen. d) Welcher Vorteil gilt für das Tiefschleifen?',
    asks: (p) => [ganz('a) Überschliffe', auf(p.T / p.a)), num('b) t Pendel', 's', (auf(p.T / p.a) * p.L) / p.vp, 0), num('c) t Tief', 's', p.L / p.vt, 0),
      wahl('d) Vorteil', p.o, 'Das Profil der Scheibe hält länger', [
        ['Die Schleifwärme ist viel kleiner', 'Umgekehrt: Es entsteht mehr Wärme. Man braucht mehr Kühlmittel.'],
        ['Die Späne sind viel dicker und kurz', 'Beim Tiefschleifen sind die Späne dünn und lang.'],
        ['Die Scheibe darf härter und dichter sein', 'Man braucht weiche, sehr poröse Scheiben für die langen Späne.']])],
    fehler: (p) => ohneGleiche([ganz('', auf(p.T / p.a)), num('', 's', (auf(p.T / p.a) * p.L) / p.vp)], [{ ask: 1, v: p.L / p.vp, msg: 'Das ist nur ein Überschliff. Mal die Anzahl Überschliffe rechnen.' }, { ask: 0, v: auf(p.T / (2 * p.a)), msg: 'Durch 2 · a teilt man nur beim Rundschleifen (Durchmesser).' }]),
    tipps: () => ['Überschliffe = Tiefe : Zustellung', 't = Überschliffe · L : v_f', 'Beim Pendelschleifen fährt die Kante bei jedem Überschliff neu ins Werkstück. Was passiert mit ihr?'],
    loesung: (p) => {
      const i = auf(p.T / p.a);
      return [eq('i = T : a'), eq('t = i · L : v_f'), `a) ${eq(`i = ${p.T} mm : ${fmt(p.a, 3)} mm = ${i}`)}`, `b) ${eq(`t = ${i} · ${p.L} mm : ${p.vp} mm/s = ${fmt((i * p.L) / p.vp, 0)} s`)}`, `c) ${eq(`t = 1 · ${p.L} mm : ${fmt(p.vt)} mm/s = ${fmt(p.L / p.vt, 0)} s`)}`,
        `d) ${r('Das Profil der Scheibe hält länger.')} Die Kante fährt nur einmal ins Werkstück. Beim Planschleifen mit kleinem Aufmass (unter 1 mm) ist Pendelschleifen besser.`];
    },
  }),

  task({
    id: 'sf10', karte: 'verfahren', stufe: 3, familie: 'kette', src: `${TB('351')}, ${FK('208')}`,
    title: 'Vorschleifen, Fertigschleifen, Feinschleifen planen',
    gen: erst({ rz: 4, t: 0.5, av: 0.05, r1: 0.1, ae: 0.01, o: mische(4) }, () => {
      const fein = Math.random() < 0.5;
      return { rz: fein ? pick([1.5, 2]) : pick([3, 4, 5]), t: pick([0.3, 0.4, 0.5]), av: pick([0.02, 0.04, 0.05, 0.1]), r1: 0.1, ae: fein ? pick([0.004, 0.005]) : pick([0.01, 0.02]), o: mische(4) };
    }),
    text: (p) => `Eine Platte aus Stahl braucht eine Rautiefe von höchstens ${v(`Rz = ${fmt(p.rz)} µm`)}. Aufmass ${l(`t = ${fmt(p.t)} mm`)} auf einer Seite.`
      + tab(['Verfahren', 'Aufmass mm', 'Zustellung mm', 'Rz µm'], STUFEN_SCHLEIFEN.map((x) => [x.name, x.aufmass, x.a, x.rz]))
      + `a) Welches Verfahren macht den letzten Schritt? b) Vorschleifen mit ${l(`a_p = ${fmt(p.av)} mm`)}, bis noch ${fmt(p.r1)} mm übrig sind: Wie viele Schnitte (ohne Ausfeuern)? c) Letzter Schritt: noch ${fmt(p.rz < 2.5 ? 0.02 : p.r1)} mm mit ${l(`a_p = ${fmt(p.ae, 3)} mm`)}. Wie viele Schnitte mit 2 Schnitten Ausfeuern?`,
    asks: (p) => {
      const k = STUFEN_SCHLEIFEN.findIndex((x) => p.rz >= x.rzVon && p.rz <= x.rzBis), re = p.rz < 2.5 ? 0.02 : p.r1;
      return [wahl('a) letzter Schritt', p.o, STUFEN_SCHLEIFEN[k].name, STUFEN_SCHLEIFEN.filter((_, i) => i !== k).map((x) => [x.name, `Damit erreicht man Rz ${x.rz} µm.`])), ganz('b) i Vorschleifen', auf((p.t - p.r1) / p.av)), ganz('c) i letzter Schritt', auf(re / p.ae) + 2)];
    },
    fehler: (p) => { const re = p.rz < 2.5 ? 0.02 : p.r1, b = auf((p.t - p.r1) / p.av), c = auf(re / p.ae) + 2; return ohneGleiche([ganz('', 1), ganz('', b), ganz('', c)], [{ ask: 1, v: auf(p.t / p.av), msg: `Es bleiben ${fmt(p.r1)} mm für später stehen. Diese abziehen.` }, { ask: 2, v: c - 2, msg: 'Die 2 Schnitte zum Ausfeuern fehlen.' }, { ask: 1, v: b + 2, msg: 'Beim Vorschleifen wird hier nicht ausgefeuert.' }]); },
    tipps: () => ['In der Tabelle die Zeile suchen, in deren Rz-Bereich die Forderung liegt.', 'Vorschleifen: i = (t − Rest) : a_p', 'Letzter Schritt: i = Rest : a_p + 2'],
    loesung: (p) => {
      const k = STUFEN_SCHLEIFEN.findIndex((x) => p.rz >= x.rzVon && p.rz <= x.rzBis), re = p.rz < 2.5 ? 0.02 : p.r1;
      return [eq('i = t : a_p + 2'), `a) ${r(STUFEN_SCHLEIFEN[k].name)}: Rz ${STUFEN_SCHLEIFEN[k].rz} µm`, `b) ${eq(`i = (${fmt(p.t)} − ${fmt(p.r1)}) mm : ${fmt(p.av)} mm = ${auf((p.t - p.r1) / p.av)}`)}`, `c) ${eq(`i = ${fmt(re)} mm : ${fmt(p.ae, 3)} mm + 2 = ${auf(re / p.ae) + 2}`)}`,
        ...(k === 2 ? ['Dazwischen kommt das Fertigschleifen: von 0,1 mm auf 0,02 mm Rest.'] : []), 'Ausfeuern = Schnitte ohne Zustellung. Sie machen das Teil genauer und glatter.'];
    },
  }),

  // ================= Karte schnitt =================
  task({
    id: 'sf11', karte: 'schnitt', stufe: 1, familie: 'rechnen', src: `${TB('351')}, Beispiel`,
    title: 'Geschwindigkeitsverhältnis q',
    gen: erst({ vc: 30, vw: 20, rund: false }, () => ({ vc: pick([20, 25, 30, 35]), vw: rng(10, 30, 1), rund: pick([true, false]) })),
    draw: (p) => p.rund ? B.paar({ vc: `v_c = ${p.vc} m/s`, vw: `v_w = ${p.vw} m/min` }) : B.verfahren('umfang'),
    text: (p) => `Eine Schleifscheibe läuft mit ${v(`v_c = ${p.vc} m/s`)}. Das Werkstück bewegt sich mit ${v(`v_w = ${p.vw} m/min`)}. a) Rechne v_c in m/min um. b) Wie gross ist das Geschwindigkeitsverhältnis q?`,
    asks: (p) => [num('a) v_c', 'm/min', p.vc * 60, 0), num('b) q', '', qVon(p.vc, p.vw), 1)],
    fehler: (p) => ohneGleiche([num('', '', p.vc * 60), num('', '', qVon(p.vc, p.vw))], [
      { ask: 1, v: p.vc / p.vw, msg: 'Einheiten! v_c ist in m/s, v_w in m/min. Zuerst v_c mal 60 rechnen.' },
      { ask: 1, v: p.vc / 60 / p.vw, msg: 'm/s in m/min: mal 60, nicht durch 60.' },
      { ask: 1, v: p.vw / p.vc, msg: 'q = v_c : v_w, und beide in m/min.' },
      { ask: 0, v: p.vc / 60, msg: 'In einer Minute kommt die Scheibe weiter als in einer Sekunde: mal 60.' },
      { ask: 0, v: p.vc * 3.6, msg: 'Mal 3,6 gibt km/h. Gesucht ist m/min.' }]),
    tipps: () => ['v_c ist in m/s, v_w in m/min. Zuerst gleiche Einheiten machen.', '1 m/s = 60 m/min', 'q = v_c · 60 : v_w'],
    loesung: (p) => [eq('q = v_c : v_w'), `a) ${eq(`v_c = ${p.vc} m/s · 60 s/min = ${p.vc * 60} m/min`)}`, `b) ${eq(`q = ${p.vc * 60} m/min : ${p.vw} m/min = ${fmt(qVon(p.vc, p.vw), 1)}`)}`, 'q hat keine Einheit. Die Scheibe ist q-mal so schnell wie das Werkstück.'],
  }),

  task({
    id: 'sf12', karte: 'schnitt', stufe: 2, familie: 'umgekehrt', src: `${FK('204')}, Beispiel`,
    title: 'Drehzahl für neue und abgenützte Scheibe',
    gen: erst({ D: 450, d: 250, vc: 35 }, () => { const D = pick([200, 250, 300, 350, 400, 450, 500]); return { D, d: Math.round((D * pick([0.55, 0.6, 0.7, 0.75])) / 5) * 5, vc: pick([25, 30, 35]) }; }),
    draw: (p) => B.scheibe({ D: `⌀${p.D} neu`, n: 'n_s = ?', vc: `${p.vc} m/s` }),
    text: (p) => `Eine Schleifscheibe hat neu ${l(`D = ${p.D} mm`)}. Durch Abrichten wird sie kleiner, bis ${l(`d = ${p.d} mm`)}. Sie soll immer mit ${v(`v_c = ${p.vc} m/s`)} laufen. Welche Drehzahl braucht a) die neue und b) die abgenützte Scheibe?`,
    asks: (p) => [num('a) n_s neu', '1/min', nScheibe(p.vc, p.D), 0), num('b) n_s abgenützt', '1/min', nScheibe(p.vc, p.d), 0)],
    fehler: (p) => [
      { ask: 0, v: nScheibe(p.vc, p.D) / 60, msg: 'Das ist die Drehzahl pro Sekunde. v_c in m/min einsetzen: mal 60.' },
      { ask: 0, v: (p.vc * 60) / (Math.PI * p.D), msg: 'D in Meter einsetzen (mm : 1000).' },
      { ask: 0, v: nScheibe(p.vc, p.d), msg: 'Das gehört zur kleinen Scheibe. Sie muss schneller drehen.' },
      { ask: 1, v: nScheibe(p.vc, p.D), msg: 'Das gehört zur grossen Scheibe.' }],
    tipps: () => ['v_c = π · D · n_s nach n_s umstellen.', 'v_c in m/min (mal 60), D in m.', 'n_s = v_c · 60 : (π · D)'],
    loesung: (p) => [eq('n_s = v_c : (π · d_s)'), `a) ${eq(`n_s = ${p.vc} · 60 m/min : (π · ${m(p.D)} m) = ${n0(nScheibe(p.vc, p.D))} 1/min`)}`, `b) ${eq(`n_s = ${p.vc} · 60 m/min : (π · ${m(p.d)} m) = ${n0(nScheibe(p.vc, p.d))} 1/min`)}`,
      'Warnung: Nach dem Wechsel auf eine neue, grosse Scheibe die Drehzahl zuerst senken. Sonst ist die Umfangsgeschwindigkeit zu hoch, die Scheibe kann zerspringen und Menschen schwer verletzen.'],
  }),

  task({
    id: 'sf13', karte: 'schnitt', stufe: 3, familie: 'umgekehrt', src: TB('351'),
    title: 'Farbstreifen: Darf diese Scheibe auf die Maschine?',
    gen: erst({ d: 230, n: 6500, o: mische(4) }, () => {
      for (;;) {
        const d = pick([115, 125, 150, 180, 230, 300]), n = rng(3000, 13000, 250), x = vcScheibe(d, n);
        if (x > 42 && x < 98 && STREIFEN.every((s) => Math.abs(x - s.v) > s.v * 0.02)) return { d, n, o: mische(4) };
      }
    }),
    draw: (p) => B.scheibe({ frage: true, D: `⌀${p.d}`, n: `n = ${p.n}/min` }),
    text: (p) => `Eine Handschleifmaschine dreht mit ${v(`n = ${p.n} 1/min`)}. Du willst eine Scheibe mit ${l(`d = ${p.d} mm`)} montieren. a) Berechne die Umfangsgeschwindigkeit in m/s. b) Welchen Farbstreifen muss die Scheibe mindestens haben?`,
    asks: (p) => { const x = vcScheibe(p.d, p.n), k = streifenFuer(x); return [num('a) v_c', 'm/s', x, 1), wahl('b) Streifen', p.o, STREIFEN[k].farbe, STREIFEN.filter((_, i) => i !== k).map((s) => [s.farbe, s.v < x ? `${s.farbe} erlaubt nur ${s.v} m/s. Das ist zu wenig.` : `${s.farbe} (${s.v} m/s) ginge auch, ist aber nicht das Mindeste.`]))]; },
    fehler: (p) => [{ ask: 0, v: vcScheibe(p.d, p.n) * 60, msg: 'Das sind m/min. Durch 60 teilen gibt m/s.' }, { ask: 0, v: vcScheibe(p.d, p.n) * 2, msg: 'In die Formel gehört d, nicht 2 · d.' }, { ask: 0, v: vcScheibe(p.d, p.n) / 2, msg: 'Du hast mit dem Radius gerechnet. In die Formel gehört d.' }],
    tipps: () => ['v_c = π · d · n, d in m.', 'Das gibt m/min. Durch 60 teilen gibt m/s.', 'Streifen: blau 50, gelb 63, rot 80, grün 100 m/s. Der Wert muss mindestens so gross sein wie v_c.'],
    loesung: (p) => { const x = vcScheibe(p.d, p.n), k = streifenFuer(x); return [eq('v_c = π · d_s · n_s'), `a) ${eq(`v_c = π · ${m(p.d)} m · ${p.n} 1/min : 60 s/min = ${fmt(x, 1)} m/s`)}`, `b) ${r(STREIFEN[k].farbe)}: bis ${STREIFEN[k].v} m/s`, 'Warnung: Ist die Scheibe für weniger zugelassen, zerspringt sie wegen der Fliehkraft. Die Bruchstücke können dich töten. Darum vor dem Montieren Streifen und Etikett mit der Maschine vergleichen.']; },
    loesungsbild: (p) => B.scheibe({ streifen: streifenFuer(vcScheibe(p.d, p.n)), D: `⌀${p.d}`, n: `n = ${p.n}/min` }),
  }),

  task({
    id: 'sf14', karte: 'schnitt', stufe: 2, familie: 'fehler', src: `${RB('226')}, ${TB('351')}`,
    title: 'Fehler finden: q ist viel zu klein',
    gen: () => { const i = pick([0, 1, 2]), vc = pick([25, 30, 35]); return { i, vc, vw: Math.round((vc * 60) / 130) + pick([-1, 0, 1, 2]), o: mische(4) }; },
    text: (p) => {
      const Z = [`q = ${p.vc} : ${p.vw} = ${fmt(p.vc / p.vw, 2)}`, `q = ${p.vc} : (${p.vw} · 60) = ${fmt(p.vc / p.vw / 60, 4)}`, `q = ${p.vc} · 3,6 : ${p.vw} = ${fmt((p.vc * 3.6) / p.vw, 2)}`];
      return `Eine Stahlwelle wird mit ${v(`v_c = ${p.vc} m/s`)} und ${v(`v_w = ${p.vw} m/min`)} geschliffen. Der Richtwert im Tabellenbuch ist etwa q = 130. Mia rechnet: ${eq(Z[p.i])}. a) Was ist falsch? b) Wie gross ist q richtig?`;
    },
    asks: (p) => {
      const F: [string, string][] = [['v_c wurde nicht in m/min umgerechnet', 'Mia hat mit einer Umrechnung gerechnet, aber mit der falschen.'], ['v_w wurde mal 60 statt v_c mal 60 gerechnet', 'v_w steht in ihrer Rechnung ohne «· 60».'], ['v_c wurde in km/h statt in m/min umgerechnet', 'Der Faktor 3,6 steht nicht in ihrer Rechnung.'], ['v_c und v_w wurden im Bruch vertauscht', 'v_c steht richtig vorne: q = v_c : v_w.']];
      return [wahl('a) Fehler', p.o, F[p.i][0], F.filter((_, i) => i !== p.i)), num('b) q', '', qVon(p.vc, p.vw), 0)];
    },
    fehler: (p) => [{ ask: 1, v: p.vc / p.vw, msg: 'Zuerst v_c in m/min: mal 60.' }, { ask: 1, v: (p.vc * 3.6) / p.vw, msg: 'Mal 3,6 gibt km/h. Du brauchst m/min: mal 60.' }],
    tipps: () => ['Schreibe die Einheiten in die Rechnung. Kürzen sie sich weg?', 'm/s mal 60 gibt m/min. m/s mal 3,6 gibt km/h.', 'q = v_c · 60 : v_w'],
    loesung: (p) => [eq('q = v_c : v_w'), `a) ${r(['v_c ist noch in m/s, v_w in m/min.', 'Die 60 gehört zu v_c, nicht zu v_w.', 'Mal 3,6 gibt km/h, nicht m/min.'][p.i])}`, `b) ${eq(`q = ${p.vc} · 60 m/min : ${p.vw} m/min = ${fmt(qVon(p.vc, p.vw), 0)}`)}`, 'Kontrolle: q liegt beim Schleifen meist zwischen 30 und 130. Ein q unter 10 ist fast sicher ein Einheitenfehler.'],
  }),

  task({
    id: 'sf15', karte: 'schnitt', stufe: 2, familie: 'waswaere', src: FK('205'),
    title: 'Was wäre wenn: v_w oder d_s ändert',
    gen: () => ({ q: pick([0, 1, 2]), o: mische(4) }),
    draw: () => B.paar({ ds: 'd_s', d1: 'd_1', ns: 'n_s', n: 'n' }),
    text: (p) => ['Du erhöhst nur die Werkstückgeschwindigkeit v_w. v_c bleibt gleich. Was passiert?', 'Die Scheibe ist abgenützt, d_s ist kleiner. Die Drehzahl n_s bleibt gleich, v_w auch. Was passiert?', 'Auf dem Werkstück sind Brandflecken. Du willst weniger Wärme in der Randzone. Was hilft?'][p.q],
    asks: (p) => [[
      wahl('Folge', p.o, 'q wird kleiner, die Oberfläche rauer', [['q wird kleiner, die Oberfläche feiner', 'q stimmt. Die Späne werden aber dicker, die Oberfläche rauer.'], ['q wird grösser, die Oberfläche rauer', 'v_w steht unten im Bruch. Grösseres v_w gibt kleineres q.'], ['q bleibt gleich, die Oberfläche feiner', 'q = v_c : v_w hängt von v_w ab.']]),
      wahl('Folge', p.o, 'v_c wird kleiner, q wird kleiner', [['v_c wird grösser, q wird grösser', 'v_c = π · d_s · n_s: Kleineres d_s gibt kleineres v_c.'], ['v_c bleibt gleich, q bleibt gleich', 'v_c bleibt nur gleich, wenn man n_s erhöht.'], ['v_c wird kleiner, q wird grösser', 'v_c stimmt. v_c steht aber oben im Bruch, q sinkt mit.']]),
      wahl('Massnahme', p.o, 'Zustellung kleiner, v_w grösser', [['Zustellung grösser, v_w grösser', 'Grosse Zustellung gibt eine lange Kontaktzone und mehr Wärme.'], ['Zustellung kleiner, v_w kleiner', 'Kleineres v_w gibt grösseres q. Die Scheibe reibt länger an der gleichen Stelle.'], ['Zustellung grösser, v_w kleiner', 'Beides gibt mehr Wärme in der Randzone.']]),
    ][p.q]],
    tipps: () => ['q = v_c : v_w. Was steht oben, was unten?', 'v_c = π · d_s · n_s', 'Kleines q: dicke Späne, rauer, mehr Scheibenverschleiss, aber kühler.'],
    loesung: (p) => [[eq('q = v_c : v_w'), `${r('q wird kleiner, die Oberfläche rauer.')} Die Späne sind dicker, die Scheibe verschleisst schneller. Dafür bleibt die Randzone kühler.`], [eq('v_c = π · d_s · n_s'), `${r('v_c und q werden kleiner.')} Darum bei stufenlosen Maschinen n_s nachstellen, aber nie über die zulässige Drehzahl.`], [eq('q = v_c : v_w'), `${r('Zustellung kleiner, v_w grösser.')} Dazu viel Kühlschmierstoff und eine griffige, weichere Scheibe.`]][p.q],
  }),

  task({
    id: 'sf16', karte: 'schnitt', stufe: 3, familie: 'kette', src: `${FK('209, 211')}, Beispiel 2`,
    title: 'Bohrung schleifen: Scheibe und Drehzahlen',
    gen: erst({ D: 40, vc: 25, q: 80, k: 0.7 }, () => ({ D: pick([30, 40, 50, 60, 80, 100]), vc: 25, q: pick([65, 80]), k: pick([0.6, 0.7, 0.8]) })),
    draw: () => B.verfahren('innen'),
    text: (p) => `Die Bohrung ${l(`⌀${p.D} mm`)} eines Lagerrings wird geschliffen. ${v(`v_c = ${p.vc} m/s`)}, gewähltes Geschwindigkeitsverhältnis ${v(`q = ${p.q}`)}. Die Scheibe hat ${fmt(p.k)} · D der Bohrung. Berechne a) v_w, b) die Drehzahl n des Rings, c) den Scheibendurchmesser d_s und d) die Drehzahl n_s der Scheibe.`,
    asks: (p) => [num('a) v_w', 'm/min', vwAus(p.vc, p.q), 2), num('b) n Ring', '1/min', nWerk(vwAus(p.vc, p.q), p.D), 0), num('c) d_s', 'mm', p.k * p.D, 1), num('d) n_s', '1/min', nScheibe(p.vc, p.k * p.D), 0)],
    fehler: (p) => [{ ask: 0, v: p.vc / p.q, msg: 'Das sind m/s. Für m/min mal 60 rechnen.' }, { ask: 1, v: nWerk(vwAus(p.vc, p.q), p.k * p.D), msg: 'Für den Ring gilt der Bohrungsdurchmesser, nicht die Scheibe.' }, { ask: 3, v: nScheibe(p.vc, p.D), msg: 'Für die Scheibe gilt d_s, nicht die Bohrung.' }, { ask: 3, v: nScheibe(p.vc, p.k * p.D) / 60, msg: 'v_c in m/min einsetzen: mal 60.' }],
    tipps: () => ['q = v_c : v_w nach v_w umstellen und v_c in m/min einsetzen.', 'n = v_w : (π · D), D in m', 'n_s = v_c · 60 : (π · d_s), d_s in m'],
    loesung: (p) => {
      const vw = vwAus(p.vc, p.q), ds = p.k * p.D;
      return [eq('v_w = v_c : q'), eq('n = v_w : (π · D)'), eq('n_s = v_c : (π · d_s)'), `a) ${eq(`v_w = ${p.vc} · 60 m/min : ${p.q} = ${fmt(vw, 2)} m/min`)}`, `b) ${eq(`n = ${fmt(vw, 2)} m/min : (π · ${m(p.D)} m) = ${n0(nWerk(vw, p.D))} 1/min`)}`, `c) ${eq(`d_s = ${fmt(p.k)} · ${p.D} mm = ${mm(ds, 1)}`)} (Fachkunde: 6/10 bis 8/10 der Bohrung)`, `d) ${eq(`n_s = ${p.vc} · 60 m/min : (π · ${m(ds)} m) = ${n0(nScheibe(p.vc, ds))} 1/min`)}`,
        'Kleine Scheiben brauchen sehr hohe Drehzahlen. Darum haben Innenschleifspindeln einen eigenen, schnellen Antrieb.'];
    },
  }),

  task({
    id: 'sf17', karte: 'schnitt', stufe: 1, familie: 'schaetzen', src: FK('203'),
    title: 'Kopfrechnen: Wie schnell fliegen Bruchstücke?',
    gen: erst({ v: 80, t: 0.5 }, () => ({ v: pick([25, 30, 35, 50, 63, 80, 100]), t: pick([0.1, 0.2, 0.5]) })),
    text: (p) => `Warnung: Zerspringt eine Schleifscheibe, fliegen die Bruchstücke mit der Umfangsgeschwindigkeit weg. Sie können tödlich verletzen. Eine Scheibe läuft mit ${v(`${p.v} m/s`)}. a) Wie viele km/h sind das? b) Wie weit fliegt ein Stück in ${fmt(p.t)} s?`,
    asks: (p) => [num('a) v', 'km/h', p.v * 3.6, 0), num('b) s', 'm', p.v * p.t, 1)],
    fehler: (p) => ohneGleiche([num('', '', p.v * 3.6), num('', '', p.v * p.t)], [{ ask: 0, v: p.v / 3.6, msg: 'm/s in km/h: mal 3,6.' }, { ask: 0, v: p.v * 60, msg: 'Mal 60 gibt m/min. Für km/h mal 3,6.' }, { ask: 1, v: p.v / p.t, msg: 's = v · t, also mal.' }]),
    tipps: () => ['1 m/s = 3,6 km/h', 'Im Kopf: mal 4, dann 10 % weg.', 's = v · t'],
    loesung: (p) => [eq('s = v · t'), `a) ${eq(`${p.v} · 3,6 = ${fmt(p.v * 3.6, 0)} km/h`)} (Kopf: ${p.v} · 4 = ${p.v * 4}, minus 10 % = ${fmt(p.v * 3.6, 0)})`, `b) ${eq(`s = ${p.v} m/s · ${fmt(p.t)} s = ${fz(p.v * p.t, 1)} m`)}`, 'So schnell kannst du nicht ausweichen. Darum: Schutzhaube zu, Schutzbrille auf, beim Anlaufen nicht vor die Scheibe stehen.'],
  }),

  ...AUFGABEN_ZEIT,
  ...AUFGABEN_PRAXIS,
];

const VERF_TEXT: Record<B.Verf, string> = {
  laengs: 'Das drehende Werkstück fährt längs an der Scheibe vorbei.',
  einstech: 'Die Scheibe ist breiter als der Sitz und fährt nur quer hinein.',
  innen: 'Eine kleine Scheibe arbeitet in der drehenden Bohrung.',
  spitzenlos: 'Das Teil liegt auf einer Auflage zwischen Schleifscheibe und Regelscheibe, ohne Einspannen.',
  umfang: 'Der Umfang der Scheibe schleift eine ebene Fläche. Kleine Kontaktlänge.',
  seite: 'Die Seite einer Topfscheibe schleift eine ebene Fläche. Grosse Kontaktfläche.',
};
